export const LOCAL_STORAGE_KEY = 'cronos-cz-demo-downloads-v1';

function validSegment(value) {
  return typeof value === 'string' && /^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/.test(value);
}

function validConfiguration({ owner, repo, assetName } = {}) {
  return validSegment(owner) && validSegment(repo) && validSegment(assetName);
}

export function releaseUrl({ owner, repo, assetName } = {}) {
  if (!validConfiguration({ owner, repo, assetName })) {
    throw new TypeError('A valid GitHub repository and asset name are required.');
  }
  return `https://github.com/${owner}/${repo}/releases/latest/download/${assetName}`;
}

export function assetDownloads(payload, assetName) {
  if (!validSegment(assetName) || !payload || !Array.isArray(payload.assets)) {
    throw new TypeError('The release payload has no valid asset list.');
  }
  const matches = payload.assets.filter((asset) => (
    asset && asset.name === assetName
  ));
  if (matches.length !== 1 || !Number.isSafeInteger(matches[0].download_count) || matches[0].download_count < 0) {
    throw new TypeError('The release must have exactly one known PAK with a valid count.');
  }
  return matches[0].download_count;
}

export async function fetchGithubDownloads(config, fetcher = fetch, { signal } = {}) {
  if (!validConfiguration(config)) {
    return { status: 'unconfigured', count: null };
  }
  try {
    const response = await fetcher(
      `https://api.github.com/repos/${config.owner}/${config.repo}/releases/latest`,
      { headers: { Accept: 'application/vnd.github+json' }, signal },
    );
    if (!response.ok) {
      return { status: 'unavailable', count: null };
    }
    return {
      status: 'success',
      count: assetDownloads(await response.json(), config.assetName),
    };
  } catch {
    return { status: 'unavailable', count: null };
  }
}

function validCount(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

export function getLocalStorage(scope = globalThis) {
  try {
    return scope.localStorage || null;
  } catch {
    return null;
  }
}

export function readLocalCount(storage = getLocalStorage(), key = LOCAL_STORAGE_KEY) {
  try {
    if (!storage) return null;
    const raw = storage.getItem(key);
    if (raw === null || raw === undefined || String(raw).trim() === '') return 0;
    const count = Number(raw);
    return validCount(count) ? count : 0;
  } catch {
    return null;
  }
}

export function incrementLocalCount(storage = getLocalStorage(), key = LOCAL_STORAGE_KEY) {
  const current = readLocalCount(storage, key);
  if (current === null) return null;
  const next = current + 1;
  if (!validCount(next)) return null;
  try {
    storage.setItem(key, String(next));
    return next;
  } catch {
    return null;
  }
}
