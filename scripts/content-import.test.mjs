/** Import tool tests. Everything runs against an in-memory dataset or a recording fetch; never the network. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createPlan, loadSources, main, planMissing, readSnapshot, TOKEN_ENV} from './content-migration.mjs';
import {buildMutations} from './content-apply.mjs';
import {assertSafeMutations, createSanityClient, SanityRequestError, TARGET} from './sanity-http.mjs';

globalThis.fetch = () => { throw new Error('Tests must not use the network'); };
const TOKEN = 'skFakeTokenForTests123';
const SLUGS = ['oddfellows', 'sitehome', 'folio', 'dingetje'];
const sources = await loadSources();
const clone = (value) => structuredClone(value);

/** Behaves like the dataset: atomic transactions, revision guards, setIfMissing, hashes and hidden drafts. */
class FakeSanity {
  constructor(documents = []) {
    this.documents = new Map();
    this.calls = [];
    this.mutations = [];
    this.hooks = {};
    for (const slug of SLUGS) this.put({_id: `project-${slug}`, _type: 'project', slug: {current: slug}, title: slug});
    for (const document of documents) this.put(document);
  }
  put(document) { this.documents.set(document._id, {_rev: `rev-${document._id}`, ...clone(document)}); }
  get(id) { return this.documents.get(id); }
  get writes() { return this.calls.filter((call) => call === 'upload' || call === 'mutate'); }
  createClient = ({projectId, dataset, token, allowWrites}) => ({
    projectId, dataset, authenticated: Boolean(token),
    query: async () => {
      this.calls.push('query');
      return clone([...this.documents.values()].filter((doc) => token || !doc._id.includes('.')));
    },
    getDocuments: async (ids) => {
      this.calls.push('doc');
      const all = ids.flatMap((id) => [id, `drafts.${id}`]);
      const versions = [...this.documents.keys()].filter((id) => id.startsWith('versions.') && ids.includes(id.split('.').slice(2).join('.')));
      return {
        documents: clone([...all, ...versions].map((id) => this.get(id)).filter(Boolean)),
        omitted: all.filter((id) => !this.get(id)).map((id) => ({id, reason: this.hooks.omittedReason ?? 'existence'})),
      };
    },
    uploadImage: async (file) => {
      assert.ok(allowWrites);
      this.calls.push('upload');
      await this.hooks.upload?.(this.calls.filter((call) => call === 'upload').length);
      const sha1hash = createHash('sha1').update(file.bytes).digest('hex');
      // Deliberately another size than the planner expects: the returned ID is the one that counts.
      const document = {_id: `image-${sha1hash}-1x1-${file.filename.split('.').pop()}`, _type: 'sanity.imageAsset', sha1hash};
      this.put(document);
      return clone(document);
    },
    mutate: async (mutations, transactionId) => {
      assert.ok(allowWrites);
      assertSafeMutations(mutations);
      this.calls.push('mutate');
      this.mutations.push(...clone(mutations));
      await this.hooks.beforeMutate?.();
      const next = clone(this.documents), results = [];
      for (const {createIfNotExists, patch} of mutations) {
        if (createIfNotExists) {
          const present = next.has(createIfNotExists._id);
          if (!present) next.set(createIfNotExists._id, {...clone(createIfNotExists), _rev: transactionId});
          results.push({id: createIfNotExists._id, operation: present ? 'none' : 'create'});
        } else {
          const document = next.get(patch.id);
          if (document?._rev !== patch.ifRevisionID) throw new SanityRequestError('Sanity transaction failed: HTTP 409', 409);
          for (const [path, value] of Object.entries(patch.setIfMissing)) {
            const keys = path.split('.'), last = keys.pop();
            const parent = keys.reduce((target, key) => target[key], document);
            if (!Object.hasOwn(parent, last)) parent[last] = clone(value);
          }
          document._rev = transactionId;
          results.push({id: patch.id, operation: 'update'});
        }
      }
      this.documents = next;
      await this.hooks.afterMutate?.();
      return {transactionId, results};
    },
  });
}

async function run(fake, args, {env = {[TOKEN_ENV]: TOKEN}, io} = {}) {
  const output = [];
  const code = await main(args, env, {createClient: fake.createClient, out: (text) => output.push(text), error: (text) => output.push(text), io});
  const text = output.join('\n');
  assert.ok(!text.includes(TOKEN), 'the token must never be printed');
  return {code, text};
}
async function apply(fake, t, options = {}) {
  const dir = options.dir ?? await fs.mkdtemp(join(tmpdir(), 'bk-import-'));
  if (!options.dir) t.after(() => fs.rm(dir, {recursive: true, force: true}));
  const result = await run(fake, ['--apply', `--backup-dir=${dir}`], options);
  const files = await fs.readdir(dir).catch(() => []);
  const read = async (suffix) => {
    const names = files.filter((name) => name.endsWith(suffix)).sort();
    return names.length ? JSON.parse(await fs.readFile(join(dir, names.at(-1)), 'utf8')) : undefined;
  };
  return {...result, dir, files, backup: await read('-backup.json'), receipt: await read('-receipt.json')};
}
const planFor = async (fake, token = TOKEN) => createPlan(await readSnapshot(fake.createClient({...TARGET, token}), sources), sources);
const actions = (plan) => Object.fromEntries(plan.plans.map((item) => [item.id, item.action]));

test('dry-run is the default, prints a diff per document and performs no write call', async () => {
  for (const args of [[], ['--dry-run'], ['--json']]) for (const env of [{}, {[TOKEN_ENV]: TOKEN}]) {
    const fake = new FakeSanity();
    const {code, text} = await run(fake, args, {env});
    assert.equal(code, 0, text);
    assert.deepEqual(fake.writes, []);
    if (!args.includes('--json')) {
      assert.match(text, /CREATE homePage/);
      assert.match(text, /PATCH project-folio .*\n {2}\+ media\.screenshots: 2 items/);
      assert.match(text, /create 3, patch 4, unchanged 0, conflict 0/);
    } else assert.equal(JSON.parse(text).counts.create, 3);
  }
});

test('the real client only sends GET requests in a dry-run, with or without a token', async () => {
  for (const env of [{}, {[TOKEN_ENV]: TOKEN}]) {
    const requests = [];
    const fetchImpl = async (url, init) => {
      requests.push({url, method: init.method ?? 'GET', authorization: init.headers.Authorization});
      const ids = url.includes('/data/doc/') ? decodeURIComponent(new URL(url).pathname.split('/').pop()).split(',') : undefined;
      return new Response(JSON.stringify(ids ? {documents: [], omitted: ids.map((id) => ({id, reason: 'existence'}))} : {result: []}));
    };
    const output = [];
    const code = await main([], env, {createClient: (options) => createSanityClient({...options, fetchImpl}), out: (text) => output.push(text), error: (text) => output.push(text)});
    assert.equal(code, 0, output.join('\n'));
    assert.ok(requests.length && requests.every(({method}) => method === 'GET'));
    assert.ok(requests.every(({url}) => url.startsWith('https://fzn0qzqj.api.sanity.io/') && !url.includes(TOKEN)));
    assert.ok(requests.every(({authorization}) => authorization === (env[TOKEN_ENV] ? `Bearer ${TOKEN}` : undefined)));
    assert.ok(requests[0].url.includes('perspective=raw'), 'drafts are hidden in the default perspective');
  }
});

test('apply imports once; a second dry-run and a second apply plan nothing', async (t) => {
  const fake = new FakeSanity();
  const first = await apply(fake, t);
  assert.equal(first.code, 0, first.text);
  assert.equal(first.receipt.status, 'committed');
  assert.deepEqual(first.receipt.differences, []);
  assert.equal(first.receipt.uploads.length, 24);
  assert.equal(fake.calls.filter((call) => call === 'mutate').length, 1, 'one atomic transaction');
  // Every stored reference points at an existing document, using the IDs the upload returned.
  for (const [, ref] of JSON.stringify([...fake.documents.values()]).matchAll(/"_ref":"([^"]+)"/g)) assert.ok(fake.get(ref), ref);

  const plan = await planFor(fake);
  assert.deepEqual([...new Set(Object.values(actions(plan)))], ['unchanged']);
  assert.equal(plan.counts.uploads, 0);
  const writes = fake.writes.length;
  const second = await apply(fake, t);
  assert.equal(second.code, 0, second.text);
  assert.match(second.text, /Nothing to import/);
  assert.equal(fake.writes.length, writes);
  assert.deepEqual(second.files, []);
});

test('a different key order in Sanity is not a difference', async (t) => {
  const fake = new FakeSanity();
  await apply(fake, t);
  const reverse = (value) => Array.isArray(value) ? value.map(reverse)
    : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).reverse().map(([key, child]) => [key, reverse(child)])) : value;
  for (const [id, document] of fake.documents) fake.documents.set(id, reverse(document));
  assert.equal((await planFor(fake)).counts.unchanged, 7);
});

test('existing values are never overwritten, including "", false and []', async (t) => {
  const [first, second, third] = Object.keys(sources.defaults.siteSettings.copy);
  const image = {_type: 'image', asset: {_type: 'reference', _ref: 'image-own-1x1-png'}, hotspot: {x: 0.1, y: 0.2}};
  const fake = new FakeSanity([
    {_id: 'siteSettings', _type: 'siteSettings', copy: {[first]: '', [second]: 'Edited'}, images: {logo: image}},
    {_id: 'homePage', _type: 'homePage', clientCards: [], appProjects: [], images: {sunset: {_type: 'image', alt: 'No file'}}},
    {_id: 'project-folio', _type: 'project', slug: {current: 'folio'}, media: {screenshots: [], logo: false}},
  ]);
  const before = clone(fake.documents);
  const {code, text, receipt} = await apply(fake, t);
  assert.equal(code, 0, text);
  const settings = fake.get('siteSettings'), home = fake.get('homePage'), folio = fake.get('project-folio');
  assert.equal(settings.copy[first], '');
  assert.equal(settings.copy[second], 'Edited');
  assert.equal(settings.copy[third], sources.defaults.siteSettings.copy[third], 'missing neighbours are filled in');
  assert.deepEqual(settings.images.logo, image);
  assert.deepEqual([home.clientCards, home.appProjects], [[], []]);
  assert.deepEqual(home.images.sunset, before.get('homePage').images.sunset, 'an image without a file is left alone');
  assert.deepEqual(folio.media.screenshots, []);
  assert.equal(folio.media.logo, false);
  assert.ok(folio.media.thumbnail);
  const skipped = Object.fromEntries(receipt.skipped.map((item) => [item.id, item.conflicts]));
  assert.deepEqual(skipped.siteSettings.sort(), [`copy.${first}`, `copy.${second}`, 'images.logo'].sort());
  assert.deepEqual(skipped.homePage.sort(), ['appProjects', 'clientCards', 'images.sunset']);
  assert.match(text, /= images\.logo: kept/);
  // Kept fields stay reported, but are never planned as a write.
  assert.equal((await planFor(fake)).counts.patch, 0);
});

test('planner: a replaced image is a conflict and a missing alt text is filled in', () => {
  const seed = {logo: {_type: 'image', asset: {_type: 'reference', _ref: 'a'}, alt: 'Logo'}};
  const existing = (ref) => ({logo: {_type: 'image', asset: {_type: 'reference', _ref: ref}}});
  assert.deepEqual(planMissing(existing('b'), seed).conflicts, ['logo']);
  assert.deepEqual(planMissing(existing('b'), seed).setIfMissing, {});
  assert.deepEqual(planMissing(existing('a'), seed).setIfMissing, {'logo.alt': 'Logo'});
});

test('documents with a draft or a copy in a release are skipped and reported', async (t) => {
  const fake = new FakeSanity([
    {_id: 'drafts.homePage', _type: 'homePage'},
    {_id: 'drafts.project-folio', _type: 'project', slug: {current: 'folio'}},
    {_id: 'versions.r1.siteSettings', _type: 'siteSettings'},
  ]);
  const {code, text, backup} = await apply(fake, t);
  assert.equal(code, 0, text);
  for (const id of ['homePage', 'siteSettings']) assert.equal(fake.get(id), undefined);
  assert.equal(fake.get('project-folio').media, undefined);
  assert.ok(fake.get('servicesPage') && fake.get('project-sitehome').media, 'other documents are imported');
  assert.match(text, /skipped: Unpublished changes \(drafts\.homePage\)/);
  assert.match(text, /skipped: Unpublished changes \(versions\.r1\.siteSettings\)/);
  assert.ok(backup.documents.some((doc) => doc._id === 'drafts.homePage'), 'drafts are in the backup');
});

test('apply refuses without a token, before any request', async () => {
  for (const env of [{}, {[TOKEN_ENV]: ''}, {[TOKEN_ENV]: '  '}]) {
    const fake = new FakeSanity();
    const {code, text} = await run(fake, ['--apply'], {env});
    assert.equal(code, 1);
    assert.match(text, /needs a write token in SANITY_IMPORT_TOKEN/);
    assert.deepEqual(fake.calls, []);
  }
});

test('apply refuses when the token cannot see every draft', async (t) => {
  const fake = new FakeSanity();
  fake.hooks.omittedReason = 'permission';
  const {code, text, files} = await apply(fake, t);
  assert.equal(code, 1);
  assert.match(text, /cannot read every document or draft/);
  assert.deepEqual([fake.writes, files], [[], []]);
});

test('any other project or dataset is refused, from arguments, environment and client', async () => {
  const cases = [
    [['--project=other'], {}], [['--dataset=staging'], {}], [['--apply', '--dataset=staging'], {}],
    [[], {NEXT_PUBLIC_SANITY_PROJECT_ID: 'other'}], [['--apply'], {SANITY_STUDIO_SANITY_DATASET: 'staging'}],
  ];
  for (const [args, env] of cases) {
    const fake = new FakeSanity();
    const {code, text} = await run(fake, args, {env: {[TOKEN_ENV]: TOKEN, ...env}});
    assert.equal(code, 1);
    assert.match(text, /only targets project fzn0qzqj, dataset production/);
    assert.deepEqual(fake.calls, []);
  }
  assert.throws(() => createSanityClient({projectId: 'other', dataset: 'production'}), /only targets/);
  assert.throws(() => createSanityClient({projectId: 'fzn0qzqj', dataset: 'staging'}), /only targets/);
});

test('the backup holds the original documents, is private, and exists before the first write', async (t) => {
  const fake = new FakeSanity();
  const original = clone(fake.get('project-folio'));
  const dir = await fs.mkdtemp(join(tmpdir(), 'bk-import-'));
  t.after(() => fs.rm(dir, {recursive: true, force: true}));
  let seen;
  fake.hooks.upload = async (count) => { if (count === 1) seen = await fs.readdir(dir); };
  const {code, text, files, backup, receipt} = await apply(fake, t, {dir});
  assert.equal(code, 0, text);
  assert.ok(seen.some((name) => name.endsWith('-backup.json')) && seen.some((name) => name.endsWith('-receipt.json')));
  assert.deepEqual(backup.documents.find((doc) => doc._id === 'project-folio'), original);
  assert.deepEqual(backup.absent, ['homePage', 'siteSettings', 'servicesPage']);
  for (const name of files) assert.equal((await fs.stat(join(dir, name))).mode & 0o777, 0o600);
  const folio = receipt.documents.find((item) => item.id === 'project-folio');
  assert.equal(folio.revisionBefore, original._rev);
  assert.equal(folio.revisionAfter, fake.get('project-folio')._rev);
  assert.deepEqual(folio.insertedPaths.sort(), ['media.logo', 'media.screenshots', 'media.thumbnail']);
  assert.ok(!JSON.stringify([backup, receipt]).includes(TOKEN));
});

test('a failed or unverifiable backup, or one inside a git repository, blocks every write', async (t) => {
  const dir = await fs.mkdtemp(join(tmpdir(), 'bk-import-'));
  t.after(() => fs.rm(dir, {recursive: true, force: true}));
  await fs.writeFile(join(dir, 'file'), 'not a directory');
  await fs.mkdir(join(dir, 'repo', '.git'), {recursive: true});
  await fs.symlink(join(dir, 'repo'), join(dir, 'link'));
  const cases = [
    {dir: join(dir, 'file', 'backups')},
    {dir: join(dir, 'repo', 'deep', 'backups')},
    {dir: join(dir, 'link', 'backups')},
    {dir: join(dir, 'corrupt'), io: {...fs, readFile: async () => '{}'}},
    {dir: join(dir, 'full'), io: {...fs, open: async () => { throw new Error('ENOSPC'); }}},
    {dir: join(dir, 'receipt'), io: {...fs, rename: async () => { throw new Error('EIO'); }}},
  ];
  for (const options of cases) {
    const fake = new FakeSanity();
    const {code, text} = await apply(fake, t, options);
    assert.equal(code, 1, options.dir);
    assert.match(text, /Backup failed, nothing was written to Sanity/);
    assert.deepEqual(fake.writes, [], options.dir);
  }
});

test('a change during the uploads aborts before any document is written', async (t) => {
  const changes = [
    (fake) => { fake.get('project-folio')._rev = 'edited'; },
    (fake) => fake.put({_id: 'drafts.project-folio', _type: 'project'}),
    (fake) => fake.put({_id: 'homePage', _type: 'homePage'}),
  ];
  for (const change of changes) {
    const fake = new FakeSanity();
    fake.hooks.upload = (count) => { if (count === 3) change(fake); };
    const {code, text, receipt} = await apply(fake, t);
    assert.equal(code, 1);
    assert.match(text, /Changed in Sanity since the plan was made/);
    assert.equal(receipt.status, 'aborted');
    assert.ok(!fake.calls.includes('mutate'));
  }
});

test('a revision conflict at the last moment rejects the whole transaction', async (t) => {
  const fake = new FakeSanity();
  fake.hooks.beforeMutate = () => { fake.get('project-sitehome')._rev = 'edited'; };
  const {code, text, receipt} = await apply(fake, t);
  assert.equal(code, 1);
  assert.match(text, /no document was changed/);
  assert.equal(receipt.status, 'rejected');
  assert.equal(fake.get('homePage'), undefined);
  for (const slug of SLUGS) assert.equal(fake.get(`project-${slug}`).media, undefined);
});

test('a singleton created by somebody else at the last moment is kept and not claimed', async (t) => {
  const fake = new FakeSanity();
  fake.hooks.beforeMutate = () => fake.put({_id: 'homePage', _type: 'homePage', copy: {Brian_75c450: 'Theirs'}});
  const {code, receipt} = await apply(fake, t);
  assert.equal(code, 1);
  assert.equal(fake.get('homePage').copy.Brian_75c450, 'Theirs');
  assert.equal(receipt.status, 'committed-with-differences');
  assert.deepEqual(receipt.documents.find((item) => item.id === 'homePage').insertedPaths, []);
});

test('upload succeeds, then a later step fails: a rerun reuses the images and finishes', async (t) => {
  const failures = [
    (fake) => { fake.hooks.upload = (count) => { if (count === 5) throw new Error(`socket closed ${TOKEN}`); }; return [4, 'failed-upload']; },
    (fake) => { fake.hooks.beforeMutate = () => { throw new SanityRequestError('HTTP 403', 403); }; return [24, 'rejected']; },
    (fake) => { fake.hooks.beforeMutate = () => { throw new SanityRequestError('timeout'); }; return [24, 'unknown']; },
  ];
  for (const failure of failures) {
    const fake = new FakeSanity();
    const [uploaded, status] = failure(fake);
    const first = await apply(fake, t);
    assert.equal(first.code, 1);
    assert.equal(first.receipt.status, status);
    assert.equal(first.receipt.uploads.length, uploaded);
    assert.ok(!JSON.stringify(first.receipt).includes(TOKEN));
    assert.equal(fake.get('homePage'), undefined);
    fake.hooks = {};
    const second = await apply(fake, t);
    assert.equal(second.code, 0, second.text);
    assert.equal(second.receipt.uploads.length, 24 - uploaded);
    assert.equal((await planFor(fake)).counts.unchanged, 7);
  }
});

test('a lost response after a committed transaction is recognised as applied', async (t) => {
  const fake = new FakeSanity();
  fake.hooks.afterMutate = () => { throw new SanityRequestError('Sanity transaction failed: timeout'); };
  const {code, text, receipt} = await apply(fake, t);
  assert.equal(code, 0, text);
  assert.equal(receipt.status, 'committed');
  assert.equal(receipt.documents.find((item) => item.id === 'homePage').action, 'create');
});

test('only safe mutations exist: no delete, overwrite, unguarded patch or portfolio document', async (t) => {
  const fake = new FakeSanity([{_id: 'farm', _type: 'portfolio', title: 'Farmtrade', website: 'https://farmtrade.app'}]);
  const portfolio = clone(fake.get('farm'));
  await apply(fake, t);
  for (const mutation of [...fake.mutations, ...buildMutations(await planFor(new FakeSanity()))]) {
    const [kind] = Object.keys(mutation);
    assert.ok(['createIfNotExists', 'patch'].includes(kind));
    if (kind === 'patch') assert.deepEqual(Object.keys(mutation.patch).sort(), ['id', 'ifRevisionID', 'setIfMissing']);
  }
  assert.deepEqual([...fake.documents.values()].filter((doc) => doc._type === 'portfolio'), [portfolio]);
  assert.ok(!JSON.stringify(fake.get('homePage')).includes('farm'), 'no portfolio item is featured');
  assert.equal(fake.get('homePage').clientCards.length, 4);

  const guard = {id: 'homePage', ifRevisionID: 'r'};
  for (const mutation of [
    {delete: {id: 'homePage'}}, {create: {_id: 'homePage', _type: 'homePage'}}, {createOrReplace: {_id: 'homePage', _type: 'homePage'}},
    {createIfNotExists: {_id: 'x', _type: 'portfolio'}}, {createIfNotExists: {_id: 'homePage', _type: 'portfolio'}},
    {patch: {...guard, set: {title: 'x'}}}, {patch: {...guard, unset: ['copy']}}, {patch: {...guard, setIfMissing: {}}},
    {patch: {id: 'homePage', setIfMissing: {copy: {}}}}, {patch: {...guard, id: 'drafts.homePage', setIfMissing: {copy: {}}}},
    {patch: {...guard, id: 'project-folio', setIfMissing: {title: 'x'}}}, {patch: {query: '*', ...guard, setIfMissing: {copy: {}}}},
    {patch: {...guard, setIfMissing: {copy: {}}}, delete: {id: 'homePage'}},
  ]) assert.throws(() => assertSafeMutations([mutation]), /Refused/, JSON.stringify(mutation));
});

test('no script contains a delete, unset or replace call', async () => {
  for (const name of ['content-migration.mjs', 'content-apply.mjs', 'sanity-http.mjs']) {
    const code = await fs.readFile(new URL(name, import.meta.url), 'utf8');
    assert.ok(!/['"]DELETE['"]|\bdelete\s*:|\bunset\s*:|createOrReplace|\.delete\(/.test(code), name);
  }
});

test('missing or duplicate projects are reported and never created', async () => {
  const fake = new FakeSanity([{_id: 'copy', _type: 'project', slug: {current: 'folio'}}]);
  fake.documents.delete('project-dingetje');
  const plan = await planFor(fake);
  assert.deepEqual([actions(plan).folio, actions(plan).dingetje], ['conflict', 'conflict']);
  assert.equal(plan.plans.find((item) => item.id === 'homePage').document.appProjects, undefined);
  assert.equal(plan.notes.length, 1);
});

test('the token never appears in errors from the server, the network or the arguments', async () => {
  const failures = [
    async () => new Response(JSON.stringify({message: `bad token ${TOKEN}`}), {status: 401}),
    async () => { throw new TypeError(`invalid header Bearer ${TOKEN}`); },
    async () => new Response(`not json ${TOKEN}`),
  ];
  for (const fetchImpl of failures) for (const args of [[], ['--apply']]) {
    const output = [];
    const write = (text) => output.push(text);
    const code = await main(args, {[TOKEN_ENV]: TOKEN}, {createClient: (options) => createSanityClient({...options, fetchImpl}), out: write, error: write});
    assert.equal(code, 1);
    assert.ok(output.length && !output.join('\n').includes(TOKEN));
  }
  const pasted = await run(new FakeSanity(), [`--token=${TOKEN}`], {env: {}});
  assert.equal(pasted.code, 1);
  const malformed = await run(new FakeSanity(), ['--apply'], {env: {[TOKEN_ENV]: `${TOKEN}\n${TOKEN}`}});
  assert.match(malformed.text, /does not look like a Sanity token/);
});

test('a read-only client refuses writes, and writes need a token', async () => {
  const client = createSanityClient({...TARGET, token: TOKEN, fetchImpl: () => assert.fail('no request expected')});
  await assert.rejects(client.uploadImage({}), /read-only/);
  await assert.rejects(client.mutate([]), /read-only/);
  assert.throws(() => createSanityClient({...TARGET, allowWrites: true}), /needs a token/);
});

test('the real client sends one guarded transaction and raw image bytes', async () => {
  const requests = [];
  const fetchImpl = async (url, init) => { requests.push({url, ...init}); return new Response(JSON.stringify({document: {_id: 'image-a-1x1-png'}, results: []})); };
  const client = createSanityClient({...TARGET, token: TOKEN, allowWrites: true, fetchImpl});
  const bytes = Buffer.from('image');
  assert.equal((await client.uploadImage({bytes, contentType: 'image/png', filename: 'a b.png'}))._id, 'image-a-1x1-png');
  const mutations = [{patch: {id: 'homePage', ifRevisionID: 'r', setIfMissing: {copy: {}}}}];
  await client.mutate(mutations, 'tx1');
  await assert.rejects(client.mutate([{delete: {id: 'homePage'}}], 'tx2'), /Refused/);
  assert.equal(requests.length, 2);
  assert.match(requests[0].url, /\/assets\/images\/production\?filename=a\+b\.png$/);
  assert.equal(requests[0].body, bytes);
  assert.match(requests[1].url, /\/data\/mutate\/production\?.*transactionId=tx1/);
  assert.deepEqual(JSON.parse(requests[1].body), {mutations});
  assert.ok(requests.every(({redirect}) => redirect === 'error'));
});
