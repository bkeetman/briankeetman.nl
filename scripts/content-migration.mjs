/**
 * Imports the released fallback content into Sanity.
 *
 *   node scripts/content-migration.mjs            dry-run (default): prints the plan, writes nothing
 *   node scripts/content-migration.mjs --json     the same plan as JSON
 *   node scripts/content-migration.mjs --apply    writes; see docs/sanity-content-cutover.md first
 *
 * The planner lives here, the write path in content-apply.mjs, all network access in sanity-http.mjs.
 */
import {readFile} from 'node:fs/promises';
import {realpathSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {homedir} from 'node:os';
import {basename, extname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {isDeepStrictEqual} from 'node:util';
import {applyImport} from './content-apply.mjs';
import {SINGLETONS, TARGET, assertTarget, createRedactor, createSanityClient} from './sanity-http.mjs';

const require = createRequire(new URL('../web/package.json', import.meta.url));
const root = new URL('../', import.meta.url);
export const TOKEN_ENV = 'SANITY_IMPORT_TOKEN';
const PROJECT_ENV = ['NEXT_PUBLIC_SANITY_PROJECT_ID', 'SANITY_STUDIO_SANITY_PROJECT_ID', 'SANITY_STUDIO_PROJECT_ID', 'SANITY_PROJECT_ID'];
const DATASET_ENV = ['NEXT_PUBLIC_SANITY_DATASET', 'SANITY_STUDIO_SANITY_DATASET', 'SANITY_STUDIO_DATASET', 'SANITY_DATASET'];
const CONTENT_TYPES = {'.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml'};
const APP_SLUGS = ['oddfellows', 'sitehome', 'folio', 'dingetje'];

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

/**
 * Only undefined and null count as missing. Everything else, including "", false and [], is kept and
 * reported when it differs. An image is one value: another (or a removed) file is an editor's choice.
 */
export function planMissing(existing, seed, path = '') {
  const setIfMissing = {}, kept = [];
  for (const [key, value] of Object.entries(seed)) {
    if (key.startsWith('_')) continue;
    const field = path ? `${path}.${key}` : key;
    const current = existing?.[key];
    if (current === undefined || current === null) setIfMissing[field] = value;
    else if (isObject(value) && isObject(current)) {
      if (value._type === 'image') {
        if (current.asset?._ref !== value.asset._ref) { kept.push({path: field, current, planned: value}); continue; }
        const {asset, ...rest} = value;
        const nested = planMissing(current, rest, field);
        Object.assign(setIfMissing, nested.setIfMissing); kept.push(...nested.kept);
      } else {
        const nested = planMissing(current, value, field);
        Object.assign(setIfMissing, nested.setIfMissing); kept.push(...nested.kept);
      }
    } else if (!isDeepStrictEqual(current, value)) kept.push({path: field, current, planned: value});
  }
  return {setIfMissing, kept, conflicts: kept.map((item) => item.path)};
}

export async function loadSources() {
  const json = async (path) => JSON.parse(await readFile(new URL(path, root), 'utf8'));
  return {
    defaults: await json('web/src/sanity/template-defaults.json'),
    clientCards: await json('scripts/client-cards-seed.json'),
    projects: await json('scripts/project-media-seed.json'),
  };
}

const isPublished = (doc) => !/^(drafts|versions)\./.test(doc._id);
/** Unpublished variants of a document: its draft and any copy inside a content release. */
export const unpublishedVariants = (documents, id) => documents.filter((doc) =>
  doc._id === `drafts.${id}` || (doc._id.startsWith('versions.') && doc._id.split('.').slice(2).join('.') === id));

/**
 * Reads everything the plan needs. With a token the target documents come from the document endpoint,
 * which states per ID whether it does not exist or may not be read. Any unreadable ID stops the run.
 */
export async function readSnapshot(client, sources) {
  assertTarget(client);
  const listed = await client.query('*[_type in ["homePage","siteSettings","servicesPage","project","portfolio","sanity.imageAsset"]]');
  if (!Array.isArray(listed)) throw new Error('Refused: unexpected response from the Sanity query.');
  const projectIds = listed.filter((doc) => doc._type === 'project' && isPublished(doc) && Object.hasOwn(sources.projects, doc.slug?.current)).map((doc) => doc._id);
  const targetIds = [...SINGLETONS, ...projectIds];
  if (!client.authenticated) return {authenticated: false, targetIds, documents: listed};

  const {documents, omitted} = await client.getDocuments(targetIds);
  if (omitted.some((item) => item.reason !== 'existence')) {
    throw new Error('Refused: the token cannot read every document or draft this import targets.');
  }
  const accounted = new Set([...documents.map((doc) => doc._id), ...omitted.map((item) => item.id)]);
  if (targetIds.some((id) => !accounted.has(id) || !accounted.has(`drafts.${id}`))) {
    throw new Error('Refused: could not establish whether every target document has a draft.');
  }
  const exact = [...new Map(documents.map((doc) => [doc._id, doc])).values()];
  const isTarget = (doc) => targetIds.some((id) => doc._id === id || unpublishedVariants([doc], id).length);
  // Keep variants only the query saw, so an unpublished copy seen by either read blocks its document.
  const seen = new Set(exact.map((doc) => doc._id));
  const others = listed.filter((doc) => !seen.has(doc._id) && (!isTarget(doc) || !isPublished(doc)));
  return {authenticated: true, targetIds, documents: [...others, ...exact]};
}

/** Compares the released content with a snapshot. Pure apart from reading the local image files. */
export async function createPlan(snapshot, sources) {
  const {documents} = snapshot;
  const sharp = require('sharp');
  const assets = new Map(), plans = [], notes = [];

  async function image(path, alt) {
    const bytes = await readFile(new URL('web/public' + path, root));
    const sha1 = createHash('sha1').update(bytes).digest('hex');
    let asset = assets.get(sha1);
    if (!asset) {
      const existing = documents.find((doc) => doc._type === 'sanity.imageAsset' && doc.sha1hash === sha1);
      const {width, height, format} = await sharp(bytes).metadata();
      asset = {
        path, sha1, action: existing ? 'reuse' : 'upload',
        // The expected ID. --apply replaces it with the ID Sanity returns for the upload.
        ref: existing?._id ?? `image-${sha1}-${width}x${height}-${format === 'jpeg' ? 'jpg' : format}`,
      };
      Object.defineProperty(asset, 'file', {value: {bytes, filename: basename(path), contentType: CONTENT_TYPES[extname(path)]}});
      assets.set(sha1, asset);
    }
    return {_type: 'image', asset: {_type: 'reference', _ref: asset.ref}, ...(alt ? {alt} : {})};
  }

  function plan(seed) {
    const base = {id: seed._id, type: seed._type};
    const variants = unpublishedVariants(documents, seed._id);
    if (variants.length) {
      plans.push({...base, action: 'conflict', skipped: true, conflicts: [`Unpublished changes (${variants.map((doc) => doc._id).join(', ')}): publish or discard first`]});
      return;
    }
    const existing = documents.find((doc) => doc._id === seed._id);
    if (existing && existing._type !== seed._type) {
      plans.push({...base, action: 'conflict', skipped: true, conflicts: [`Existing document has type ${existing._type}`]});
      return;
    }
    if (!existing) { plans.push({...base, action: 'create', conflicts: [], document: seed}); return; }
    const {setIfMissing, kept, conflicts} = planMissing(existing, seed);
    const action = Object.keys(setIfMissing).length ? 'patch' : kept.length ? 'conflict' : 'unchanged';
    plans.push({...base, action, revision: existing._rev, setIfMissing, conflicts, kept});
  }

  const published = documents.filter(isPublished);
  for (const [id, value] of Object.entries(sources.defaults)) {
    const seed = {_id: id, _type: id, copy: value.copy, images: {}};
    for (const [slot, path] of Object.entries(value.images)) seed.images[slot] = await image(path);
    if (id === 'homePage') {
      // Only the four approved cards. A portfolio reference is context for a card, and needs one exact match.
      seed.clientCards = [];
      for (const card of sources.clientCards) {
        const matches = published.filter((doc) => doc._type === 'portfolio' && doc.title === card.title && doc.website === card.href);
        seed.clientCards.push({...card, image: await image(card.image), ...(matches.length === 1 ? {portfolio: {_type: 'reference', _ref: matches[0]._id}} : {})});
      }
      const refs = APP_SLUGS.map((slug) => published.filter((doc) => doc._type === 'project' && doc.slug?.current === slug));
      if (refs.every((matches) => matches.length === 1)) {
        seed.appProjects = refs.map(([doc], index) => ({_key: `app${index}`, _type: 'reference', _ref: doc._id}));
      } else notes.push('homePage.appProjects is left out: not every app has exactly one published project document.');
    }
    plan(seed);
  }
  for (const [slug, media] of Object.entries(sources.projects)) {
    const matches = published.filter((doc) => doc._type === 'project' && doc.slug?.current === slug);
    if (matches.length !== 1) {
      plans.push({id: slug, type: 'project', action: 'conflict', skipped: true, conflicts: [`Expected exactly one published project with slug "${slug}", found ${matches.length}; projects are never created`]});
      continue;
    }
    const seed = {screenshots: []};
    for (const name of ['logo', 'preview', 'thumbnail']) if (media[name]) seed[name] = await image(media[name], name === 'logo' ? media.logoAlt : undefined);
    for (const [index, shot] of media.screenshots.entries()) {
      // No _type: the Studio stores members of this anonymous object array without one.
      seed.screenshots.push({_key: `shot${index}`, image: await image(shot.src), alt: shot.alt, device: shot.device, hero: shot.hero});
    }
    plan({_id: matches[0]._id, _type: 'project', media: seed});
  }

  // An upload is only planned for a file that a planned write really uses.
  const written = JSON.stringify(plans.map((item) => item.document ?? item.setIfMissing ?? null));
  for (const asset of assets.values()) if (asset.action === 'upload' && !written.includes(asset.ref)) asset.action = 'not needed';
  const counts = {create: 0, patch: 0, unchanged: 0, conflict: 0, skipped: 0, conflictingFields: 0, uploads: 0};
  for (const item of plans) {
    counts[item.action]++;
    if (item.skipped) counts.skipped++; else counts.conflictingFields += item.conflicts.length;
  }
  counts.uploads = [...assets.values()].filter((asset) => asset.action === 'upload').length;
  return {projectId: TARGET.projectId, dataset: TARGET.dataset, authenticated: snapshot.authenticated, counts, notes, assets: [...assets.values()], plans};
}

/** Every field a planned write inserts, as [path, value]. Arrays and images are one value. */
export function insertedFields(item) {
  const leaves = (value, path) => isObject(value) && !value._type
    ? Object.entries(value).flatMap(([key, child]) => leaves(child, path ? `${path}.${key}` : key))
    : [[path, value]];
  if (item.document) {
    const {_id, _type, ...fields} = item.document;
    return leaves(fields, '');
  }
  return Object.entries(item.setIfMissing ?? {}).flatMap(([path, value]) => leaves(value, path));
}

export function formatPlan(plan) {
  const byRef = new Map(plan.assets.map((asset) => [asset.ref, asset]));
  const show = (value) => JSON.stringify(value, (key, child) => {
    const asset = child?._type === 'image' && byRef.get(child.asset?._ref);
    return asset ? {[asset.action === 'reuse' ? 'existing image' : 'image to upload']: asset.path, ...(child.alt ? {alt: child.alt} : {})} : child;
  });
  const lines = [
    `Target: project ${plan.projectId}, dataset ${plan.dataset}`,
    plan.authenticated ? 'Read: authenticated, drafts and release versions included' : 'Read: public. Drafts are NOT visible; set the token to include them.',
  ];
  for (const item of plan.plans) {
    lines.push('', `${item.action.toUpperCase()} ${item.id} (${item.type})${item.revision ? ` revision ${item.revision}` : ''}`);
    if (item.skipped) lines.push(...item.conflicts.map((reason) => `  ! skipped: ${reason}`));
    for (const [path, value] of insertedFields(item)) {
      if (Array.isArray(value)) lines.push(`  + ${path}: ${value.length} items`, ...value.map((entry) => `      ${show(entry)}`));
      else lines.push(`  + ${path}: ${show(value)}`);
    }
    for (const {path, current, planned} of item.kept ?? []) lines.push(`  = ${path}: kept ${show(current)}`, `      conflicts with ${show(planned)}`);
  }
  lines.push('', 'Images:', ...plan.assets.map((asset) => `  ${asset.action}: ${asset.path} (${asset.sha1})`));
  if (plan.notes.length) lines.push('', ...plan.notes.map((note) => `Note: ${note}`));
  lines.push('', `Summary: ${Object.entries(plan.counts).map(([key, value]) => `${key} ${value}`).join(', ')}`);
  return lines.join('\n');
}

/** Never repeats an argument in an error: somebody may paste a token there. */
export function parseArguments(argv) {
  const options = {apply: false, json: false, ...TARGET};
  let dryRun = false;
  argv.forEach((argument, index) => {
    const [name, ...rest] = argument.split('=');
    const value = rest.join('=');
    if (argument === '--dry-run') dryRun = true;
    else if (argument === '--apply') options.apply = true;
    else if (argument === '--json') options.json = true;
    else if (name === '--project' && value) options.projectId = value;
    else if (name === '--dataset' && value) options.dataset = value;
    else if (name === '--backup-dir' && value) options.backupDir = value;
    else throw new Error(`Unknown argument at position ${index + 1}. Use --dry-run, --apply, --json, --backup-dir=PATH, --project=ID or --dataset=NAME.`);
  });
  if (dryRun && options.apply) throw new Error('Choose either --dry-run or --apply.');
  return options;
}

export async function main(argv, env, {createClient = createSanityClient, out = console.log, error = console.error, io} = {}) {
  const token = env[TOKEN_ENV]?.trim() || undefined;
  const redact = createRedactor(token);
  const log = (text) => out(redact(text));
  try {
    const options = parseArguments(argv);
    assertTarget(options);
    for (const name of PROJECT_ENV) if (env[name]) assertTarget({projectId: env[name], dataset: TARGET.dataset});
    for (const name of DATASET_ENV) if (env[name]) assertTarget({projectId: TARGET.projectId, dataset: env[name]});
    if (options.apply && !token) throw new Error(`Refused: --apply needs a write token in ${TOKEN_ENV}.`);
    if (token && !/^[\w.-]+$/.test(token)) throw new Error(`Refused: ${TOKEN_ENV} does not look like a Sanity token.`);
    const client = createClient({...TARGET, token, allowWrites: options.apply});
    const sources = await loadSources();
    if (!options.apply) {
      const plan = await createPlan(await readSnapshot(client, sources), sources);
      log(options.json ? JSON.stringify({dryRun: true, ...plan}, null, 2) : `DRY RUN, nothing is written\n${formatPlan(plan)}`);
      return 0;
    }
    const backupDir = options.backupDir ?? join(env.HOME || homedir(), 'sanity-backups', 'briankeetman.nl');
    const result = await applyImport({client, sources, backupDir, log, redact, io});
    return result.ok ? 0 : 1;
  } catch (failure) {
    error(redact(failure?.message ?? 'Unknown error'));
    return 1;
  }
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = await main(process.argv.slice(2), process.env);
}
