import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LOCAL_STORAGE_KEY,
  assetDownloads,
  fetchGithubDownloads,
  incrementLocalCount,
  readLocalCount,
  releaseUrl,
} from '../src/downloads.js';

const PAK = 'Cronos-Windows_P.pak';
const validConfig = { owner: 'cronos-test', repo: 'cronos-test-lazarus', assetName: PAK };
const response = (body, ok = true, status = 200) => ({ ok, status, json: async () => body });

test('selects only the exact PAK asset from a valid GitHub release payload', () => {
  assert.equal(assetDownloads({ assets: [
    { name: 'README.md', download_count: 9900 },
    { name: PAK, download_count: 137 },
    { name: 'Cronos-Windows_P.pak.zip', download_count: 20000 },
  ] }, PAK), 137);
});

test('builds a latest-release download link for legitimate configuration', () => {
  assert.equal(releaseUrl(validConfig), 'https://github.com/cronos-test/cronos-test-lazarus/releases/latest/download/Cronos-Windows_P.pak');
});

test('rejects incorrect or duplicated asset counts rather than estimating', () => {
  const invalidPayloads = [
    null,
    {},
    { assets: 'not-an-array' },
    { assets: [{ name: PAK }] },
    { assets: [{ name: PAK, download_count: '137' }] },
    { assets: [{ name: PAK, download_count: -1 }] },
    { assets: [{ name: PAK, download_count: 1.5 }] },
    { assets: [{ name: PAK, download_count: Infinity }] },
    { assets: [{ name: PAK, download_count: Number.MAX_SAFE_INTEGER + 1 }] },
    { assets: [{ name: PAK, download_count: 1 }, { name: PAK, download_count: 2 }] },
    { assets: [{ name: 'other.pak', download_count: 137 }] },
  ];
  for (const payload of invalidPayloads) {
    assert.throws(() => assetDownloads(payload, PAK), TypeError);
  }
});

test('fetches GitHub once without an auth token and returns the known PAK count', async () => {
  let calls = 0;
  const fetcher = async (url, options) => {
    calls += 1;
    assert.equal(url, 'https://api.github.com/repos/cronos-test/cronos-test-lazarus/releases/latest');
    assert.equal(options.headers.Accept, 'application/vnd.github+json');
    assert.equal('Authorization' in options.headers, false);
    return response({ assets: [{ name: PAK, download_count: 137 }] });
  };
  assert.deepEqual(await fetchGithubDownloads(validConfig, fetcher), { status: 'success', count: 137 });
  assert.equal(calls, 1);
});

test('unconfigured or invalid GitHub metadata never calls a remote endpoint', async () => {
  let calls = 0;
  const fetcher = async () => { calls += 1; return response({}); };
  for (const github of [
    { owner: '', repo: '', assetName: PAK },
    { owner: 'cronos-test', repo: '', assetName: PAK },
    { owner: 'https://invalid.example', repo: 'cronos', assetName: PAK },
    { owner: 'owner', repo: '../another', assetName: PAK },
  ]) {
    assert.deepEqual(await fetchGithubDownloads(github, fetcher), { status: 'unconfigured', count: null });
  }
  assert.equal(calls, 0);
});

test('HTTP, malformed payload and network errors are unavailable, never zero', async () => {
  for (const fetcher of [
    async () => response({}, false, 404),
    async () => response({}, false, 403),
    async () => response({ bad: true }),
    async () => { throw new TypeError('Network unavailable'); },
    async () => ({ ok: true, json: async () => { throw new SyntaxError('Not JSON'); } }),
  ]) {
    assert.deepEqual(await fetchGithubDownloads(validConfig, fetcher), { status: 'unavailable', count: null });
  }
});

test('invalid repository parameters cannot be turned into a different release URL', () => {
  assert.throws(() => releaseUrl({ ...validConfig, owner: 'bad/owner' }), TypeError);
  assert.throws(() => releaseUrl({ ...validConfig, assetName: '../private' }), TypeError);
});

test('local download counter has its own versioned, non-global storage key', () => {
  assert.equal(LOCAL_STORAGE_KEY, 'cronos-cz-demo-downloads-v1');
  assert.equal(readLocalCount(null), null);
  assert.equal(readLocalCount({ getItem: () => '4' }), 3 + 1);
});

test('local counter handles malformed and blocked storage without NaN', () => {
  for (const raw of ['garbage', '-10', '1.5', 'Infinity', String(Number.MAX_SAFE_INTEGER + 1)]) {
    const storage = { getItem: () => raw, setItem: () => {} };
    assert.equal(readLocalCount(storage), 0, raw);
    assert.equal(incrementLocalCount(storage), 1, raw);
  }
  const blocked = { getItem() { throw new Error('Storage denied'); }, setItem() { throw new Error('Storage denied'); } };
  assert.equal(readLocalCount(blocked), null);
  assert.equal(incrementLocalCount(blocked), null);
});

test('unavailable storage is not reported as zero or NaN after a real download', () => {
  assert.equal(readLocalCount(null), null);
  assert.equal(incrementLocalCount(null), null);
});
