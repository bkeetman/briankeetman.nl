/**
 * Minimal Sanity HTTP client for the content import. Locked to one project and dataset.
 *
 * - Reads are GET requests. Without a token this is the same public read the site uses.
 * - Writes only exist when `allowWrites` is set, and only accept the two mutation shapes in
 *   assertSafeMutations. There is no delete, set, unset or replace anywhere.
 * - The token is sent as a header only and is removed from every error message.
 */
export const TARGET = Object.freeze({projectId: 'fzn0qzqj', dataset: 'production'});
export const SINGLETONS = Object.freeze(['homePage', 'siteSettings', 'servicesPage']);
const API_VERSION = 'v2025-02-19';
const TIMEOUT = 60_000;

export function assertTarget({projectId, dataset}) {
  if (projectId !== TARGET.projectId || dataset !== TARGET.dataset) {
    throw new Error(`Refused: this tool only targets project ${TARGET.projectId}, dataset ${TARGET.dataset}.`);
  }
}

/** Returns a function that removes the token from any text before it is shown or stored. */
export function createRedactor(token) {
  return (text) => (token ? String(text).split(token).join('[redacted]') : String(text));
}

const onlyKeys = (value, keys) => Object.keys(value).every((key) => keys.includes(key));

/** Allow-list: createIfNotExists for the singletons, and revision-guarded setIfMissing patches. */
export function assertSafeMutations(mutations) {
  if (!Array.isArray(mutations) || mutations.length === 0) throw new Error('Refused: no mutations.');
  for (const mutation of mutations) {
    const [kind, ...rest] = Object.keys(mutation);
    const body = mutation[kind];
    if (rest.length) throw new Error('Refused: one operation per mutation.');
    if (kind === 'createIfNotExists') {
      if (!SINGLETONS.includes(body._id) || body._type !== body._id) {
        throw new Error('Refused: only the fixed singleton documents may be created.');
      }
    } else if (kind === 'patch') {
      if (!onlyKeys(body, ['id', 'ifRevisionID', 'setIfMissing'])) throw new Error('Refused: patches may only use setIfMissing.');
      if (!body.id || !body.ifRevisionID) throw new Error('Refused: patches need an id and a revision guard.');
      if (/^(drafts|versions)\./.test(body.id)) throw new Error('Refused: drafts and release versions are never patched.');
      const paths = Object.keys(body.setIfMissing ?? {});
      if (!paths.length || !paths.every((path) => /^[A-Za-z]\w*(\.[A-Za-z]\w*)*$/.test(path))) {
        throw new Error('Refused: unexpected patch path.');
      }
      if (!SINGLETONS.includes(body.id) && !paths.every((path) => path.split('.')[0] === 'media')) {
        throw new Error('Refused: on project documents only media may be filled in.');
      }
    } else throw new Error(`Refused: mutation type "${kind}" is not allowed.`);
  }
}

export class SanityRequestError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'SanityRequestError';
    /** HTTP status, or undefined when no response was received. */
    this.status = status;
  }
}

export function createSanityClient({projectId, dataset, token, allowWrites = false, fetchImpl = fetch}) {
  assertTarget({projectId, dataset});
  if (allowWrites && !token) throw new Error('Refused: writing needs a token.');
  const redact = createRedactor(token);
  const base = `https://${projectId}.api.sanity.io/${API_VERSION}`;

  async function request(label, path, init = {}) {
    let response, text;
    try {
      response = await fetchImpl(base + path, {
        ...init,
        redirect: 'error',
        signal: AbortSignal.timeout(TIMEOUT),
        headers: {...init.headers, ...(token ? {Authorization: `Bearer ${token}`} : {})},
      });
      text = await response.text();
    } catch (error) {
      throw new SanityRequestError(redact(`${label} failed: ${error.message}`), undefined);
    }
    let body;
    try { body = JSON.parse(text); } catch { /* handled below */ }
    if (!response.ok) {
      const detail = body?.error?.description ?? body?.message ?? (typeof body?.error === 'string' ? body.error : '');
      throw new SanityRequestError(redact(`${label} failed: HTTP ${response.status} ${detail}`).trim().slice(0, 500), response.status);
    }
    if (!body) throw new SanityRequestError(`${label} failed: response was not JSON`, undefined);
    return body;
  }
  const assertWritable = () => {
    if (!allowWrites) throw new Error('Refused: this client is read-only.');
  };

  return {
    projectId,
    dataset,
    authenticated: Boolean(token),
    /** `raw` returns drafts and release versions as separate documents, when the token may read them. */
    async query(groq) {
      const params = new URLSearchParams({query: groq, perspective: 'raw'});
      return (await request('Read-only Sanity query', `/data/query/${dataset}?${params}`)).result;
    },
    /** Documents, drafts and release versions by published ID, straight from the document store. */
    async getDocuments(ids) {
      const all = ids.flatMap((id) => [id, `drafts.${id}`]).map(encodeURIComponent).join(',');
      const body = await request('Sanity document read', `/data/doc/${dataset}/${all}?includeAllVersions=true`);
      return {documents: body.documents ?? [], omitted: body.omitted ?? []};
    },
    async uploadImage({bytes, contentType, filename}) {
      assertWritable();
      const params = new URLSearchParams({filename});
      const body = await request(`Upload of ${filename}`, `/assets/images/${dataset}?${params}`, {
        method: 'POST', headers: {'Content-Type': contentType}, body: bytes,
      });
      return body.document;
    },
    /** One atomic transaction: either every mutation is applied or none is. */
    async mutate(mutations, transactionId) {
      assertWritable();
      assertSafeMutations(mutations);
      const params = new URLSearchParams({returnIds: 'true', visibility: 'sync', transactionId});
      return request('Sanity transaction', `/data/mutate/${dataset}?${params}`, {
        method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({mutations}),
      });
    },
  };
}
