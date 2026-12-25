/**
 * The write path of the content import. Order matters and is fixed:
 *
 *   authenticated read -> plan -> verified backup -> receipt -> uploads -> second read -> one transaction -> verify
 *
 * All document changes are one atomic transaction, so documents are never half imported. An upload that
 * is followed by a failure leaves an unused image in Sanity; the next run finds it by hash and reuses it.
 */
import * as fs from 'node:fs/promises';
import {createHash, randomUUID} from 'node:crypto';
import {dirname, join, resolve} from 'node:path';
import {createPlan, formatPlan, insertedFields, readSnapshot, unpublishedVariants} from './content-migration.mjs';
import {assertSafeMutations, assertTarget} from './sanity-http.mjs';

const exists = (io, path) => io.stat(path).then(() => true, (error) => {
  if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return false;
  throw error;
});

/** Creates the private backup directory. Refuses any location inside a git repository. */
async function prepareDirectory(io, path) {
  const directory = resolve(path);
  let ancestor = directory;
  while (!(await exists(io, ancestor))) ancestor = dirname(ancestor);
  // Resolve symlinks first, so a link into a repository is recognised too.
  for (let current = await io.realpath(ancestor); ; current = dirname(current)) {
    if (await exists(io, join(current, '.git'))) throw new Error('the directory is inside a git repository; choose another with --backup-dir=PATH');
    if (current === dirname(current)) break;
  }
  await io.mkdir(directory, {recursive: true, mode: 0o700});
  return directory;
}

/** Writes the backup, syncs it to disk, reads it back and compares it. Throws unless it is identical. */
async function writeBackup(io, file, content) {
  const text = JSON.stringify(content, null, 2);
  const handle = await io.open(file, 'wx', 0o600);
  try { await handle.writeFile(text); await handle.sync(); } finally { await handle.close(); }
  const stored = await io.readFile(file, 'utf8');
  const hash = (value) => createHash('sha256').update(value).digest('hex');
  if (hash(stored) !== hash(text)) throw new Error('the file on disk differs from what was written');
  return hash(text);
}

/** Replaces the receipt in one step, so a crash never leaves half a file. */
async function writeReceipt(io, file, receipt, redact) {
  await io.writeFile(`${file}.tmp`, redact(JSON.stringify(receipt, null, 2)), {mode: 0o600});
  await io.rename(`${file}.tmp`, file);
}

const isWrite = (item) => item.action === 'create' || item.action === 'patch';
const withRefs = (value, refs) => JSON.parse(JSON.stringify(value), (key, child) => (key === '_ref' ? refs.get(child) ?? child : child));

export function buildMutations(plan, refs = new Map()) {
  return plan.plans.filter(isWrite).map((item) => item.action === 'create'
    ? {createIfNotExists: withRefs(item.document, refs)}
    : {patch: {id: item.id, ifRevisionID: item.revision, setIfMissing: withRefs(item.setIfMissing, refs)}});
}

/** Published revision plus all unpublished variants of a document, to detect any change between reads. */
const fingerprint = ({documents}, id) => JSON.stringify([
  documents.find((doc) => doc._id === id)?._rev ?? null,
  unpublishedVariants(documents, id).map((doc) => `${doc._id}@${doc._rev}`).sort(),
]);

export async function applyImport({client, sources, backupDir, log, redact = String, io = fs}) {
  assertTarget(client);
  if (!client.authenticated) throw new Error('Refused: --apply must read with a token, otherwise drafts are invisible.');
  const before = await readSnapshot(client, sources);
  if (!before.authenticated) throw new Error('Refused: --apply must read with a token, otherwise drafts are invisible.');
  const plan = await createPlan(before, sources);
  log(formatPlan(plan));
  const writes = plan.plans.filter(isWrite);
  if (!writes.length) { log('\nNothing to import. Nothing was written.'); return {ok: true, plan}; }
  assertSafeMutations(buildMutations(plan));

  const runId = `${new Date().toISOString().replace(/[:.]/g, '-')}-${randomUUID().slice(0, 8)}`;
  const transactionId = `bkimport${randomUUID().replaceAll('-', '')}`;
  let backupFile, receiptFile;
  const receipt = {
    runId, status: 'started', projectId: client.projectId, dataset: client.dataset, transactionId,
    uploads: [], documents: writes.map((item) => ({
      id: item.id, action: item.action, revisionBefore: item.revision ?? null, insertedPaths: insertedFields(item).map(([path]) => path),
    })),
    skipped: plan.plans.filter((item) => item.conflicts.length).map(({id, conflicts}) => ({id, conflicts})),
  };
  try {
    const directory = await prepareDirectory(io, backupDir);
    backupFile = join(directory, `${runId}-backup.json`);
    receiptFile = join(directory, `${runId}-receipt.json`);
    const targets = before.targetIds.map((id) => ({
      id, documents: before.documents.filter((doc) => doc._id === id || unpublishedVariants([doc], id).length),
    }));
    const sha256 = await writeBackup(io, backupFile, {
      runId, projectId: client.projectId, dataset: client.dataset,
      absent: targets.filter((target) => !target.documents.length).map((target) => target.id),
      documents: targets.flatMap((target) => target.documents),
    });
    receipt.backup = {file: backupFile, sha256};
    await writeReceipt(io, receiptFile, receipt, redact);
  } catch (error) {
    throw new Error(`Backup failed, nothing was written to Sanity: ${error.message}`);
  }
  log(`\nBackup verified: ${backupFile}\nReceipt: ${receiptFile}`);

  const save = async (status) => { receipt.status = status; await writeReceipt(io, receiptFile, receipt, redact); };
  /** Records why the run stopped. A receipt that cannot be saved must not hide the real reason. */
  const stop = async (status, message) => {
    receipt.error = message; // writeReceipt and log remove the token
    await save(status).catch((error) => log(`The receipt could not be updated: ${error.message}\n${JSON.stringify(receipt, null, 2)}`));
    return new Error(message);
  };

  const refs = new Map();
  try {
    for (const asset of plan.assets.filter((item) => item.action === 'upload')) {
      const document = await client.uploadImage(asset.file);
      if (!/^image-[A-Za-z0-9]+-\d+x\d+-[a-z0-9]+$/.test(document?._id ?? '')) throw new Error(`Upload of ${asset.path} returned no usable image ID`);
      refs.set(asset.ref, document._id);
      receipt.uploads.push({path: asset.path, sha1: asset.sha1, assetId: document._id});
      await save('uploading');
    }
  } catch (error) {
    throw await stop('failed-upload', `${error.message}. No document was changed. ${receipt.uploads.length} image(s) were uploaded and will be reused by the next run.`);
  }

  // Editors may have worked during the uploads. Any change to a planned document stops everything.
  try {
    const recheck = await readSnapshot(client, sources);
    const changed = writes.filter((item) => fingerprint(before, item.id) !== fingerprint(recheck, item.id));
    if (changed.length) throw new Error(`Changed in Sanity since the plan was made: ${changed.map((item) => item.id).join(', ')}`);
    await save('committing');
  } catch (error) {
    throw await stop('aborted', `${error.message}. No document was changed. Run the dry-run again.`);
  }

  let response;
  try {
    response = await client.mutate(buildMutations(plan, refs), transactionId);
  } catch (error) {
    // A lost response does not mean a lost write. The revision tells whether our transaction landed.
    const after = await readSnapshot(client, sources).catch(() => undefined);
    const landed = after && writes.some((item) => after.documents.find((doc) => doc._id === item.id)?._rev === transactionId);
    if (landed) log(`\n${error.message}. The transaction did reach Sanity; continuing with verification.`);
    else if (error.status >= 400 && error.status < 500 && error.status !== 408) {
      throw await stop('rejected', `${error.message}. ${error.status === 409 ? 'A document changed at the last moment. ' : ''}The transaction was rejected as a whole, so no document was changed. Uploaded images are reused by the next run.`);
    } else {
      throw await stop('unknown', `${error.message}. It is not certain whether the transaction was applied. Run the dry-run: it shows what is still missing, and running --apply again is safe.`);
    }
  }

  let after, remaining;
  try {
    after = await readSnapshot(client, sources);
    remaining = (await createPlan(after, sources)).plans.filter((item) => writes.some((write) => write.id === item.id) && item.action !== 'unchanged');
  } catch (error) {
    throw await stop('committed-unverified', `The transaction was applied, but verification failed: ${error.message}. Run the dry-run to verify.`);
  }
  for (const entry of receipt.documents) {
    entry.revisionAfter = after.documents.find((doc) => doc._id === entry.id)?._rev ?? null;
    const operation = response?.results?.find((result) => result.id === entry.id)?.operation;
    // createIfNotExists does nothing when somebody else created the document first.
    const created = operation ? operation === 'create' : entry.revisionAfter === transactionId;
    if (entry.action === 'create' && !created) Object.assign(entry, {action: 'already existed', insertedPaths: []});
  }
  // Fields that were kept on purpose were conflicts before as well; only new differences are a problem.
  const known = new Map(plan.plans.map((item) => [item.id, new Set(item.conflicts)]));
  const problems = remaining.flatMap((item) => [
    ...Object.keys(item.setIfMissing ?? {}).map((path) => `${item.id}.${path} is still missing`),
    ...(item.action === 'create' ? [`${item.id} does not exist`] : []),
    ...item.conflicts.filter((path) => !known.get(item.id)?.has(path)).map((path) => `${item.id}: ${path} differs`),
  ]);
  receipt.differences = problems;
  try {
    await save(problems.length ? 'committed-with-differences' : 'committed');
  } catch (error) {
    log(`The import was applied, but the receipt could not be saved. Keep this copy:\n${JSON.stringify(receipt, null, 2)}`);
    throw new Error(`Receipt not saved: ${error.message}`);
  }
  log(problems.length
    ? `\nApplied, with differences to check:\n${problems.map((problem) => `  ${problem}`).join('\n')}`
    : '\nApplied and verified. A new dry-run plans nothing more.');
  return {ok: problems.length === 0, plan, receipt, receiptFile, backupFile};
}
