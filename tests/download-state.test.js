import test from 'node:test';
import assert from 'node:assert/strict';
import { applyDownloadResult, beginDownloadRequest } from '../src/hooks/useDownloadCount.js';
import {
  shouldInterceptDownload,
  startLocalDownload,
} from '../src/hooks/localDownload.js';
import { LOCAL_COUNTER_LABEL } from '../src/content.js';

const idle = { status: 'ready', count: null, requestId: 0 };

test('a valid request moves ready through loading to a useful count', () => {
  const loading = beginDownloadRequest(idle, 4);
  assert.deepEqual(loading, { status: 'loading', count: null, requestId: 4 });
  assert.deepEqual(applyDownloadResult(loading, 4, { status: 'success', count: 137 }), {
    status: 'success', count: 137, requestId: 0,
  });
});

test('a delayed result from an earlier request is discarded', () => {
  const current = beginDownloadRequest(idle, 2);
  const stale = applyDownloadResult(current, 1, { status: 'success', count: 999 });
  assert.equal(stale, current);
  assert.equal(current.count, null);
});

test('API failures remain unavailable, not a fabricated successful count', () => {
  const current = beginDownloadRequest(idle, 9);
  assert.deepEqual(applyDownloadResult(current, 9, { status: 'unavailable', count: null }), {
    status: 'unavailable', count: null, requestId: 0,
  });
  assert.deepEqual(applyDownloadResult(current, 9, { status: 'unconfigured', count: null }), {
    status: 'unconfigured', count: null, requestId: 0,
  });
});

test('only a plain primary-button click can initiate local demo download', () => {
  const event = { button: 0, defaultPrevented: false, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false };
  assert.equal(shouldInterceptDownload(event, true), true);
  for (const change of [
    { button: 1 },
    { ctrlKey: true },
    { metaKey: true },
    { shiftKey: true },
    { altKey: true },
    { defaultPrevented: true },
  ]) {
    assert.equal(shouldInterceptDownload({ ...event, ...change }, true), false);
  }
});

test('successful local PAK fetch increments once, then supplies a Blob download', async () => {
  const values = new Map();
  const storage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  const events = [];
  const result = await startLocalDownload({
    url: 'downloads/Cronos-Windows_P.pak',
    assetName: 'Cronos-Windows_P.pak',
    storage,
    fetcher: async () => ({ ok: true, blob: async () => new Blob(['real PAK payload']) }),
    triggerBlobDownload: (blob, name) => events.push([blob.size, name]),
  });
  assert.equal(result.ok, true);
  assert.equal(result.count, 1);
  assert.deepEqual(events, [[16, 'Cronos-Windows_P.pak']]);
  assert.equal(LOCAL_COUNTER_LABEL, 'Stažení v tomto prohlížeči');
});

test('missing repository does not reinterpret local fallback as a public GitHub count', () => {
  const event = { button: 0, defaultPrevented: false, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false };
  assert.equal(shouldInterceptDownload(event, false), false);
  assert.equal(shouldInterceptDownload(event, true), true);
});

test('404 and blocked local fetch cannot increment or claim a download', async () => {
  let writes = 0;
  let triggers = 0;
  const storage = { getItem: () => '0', setItem: () => { writes += 1; } };
  const triggerBlobDownload = () => { triggers += 1; };
  for (const fetcher of [
    async () => ({ ok: false, status: 404 }),
    async () => { throw new Error('blocked offline'); },
  ]) {
    const result = await startLocalDownload({ url: 'downloads/missing.pak', storage, fetcher, triggerBlobDownload });
    assert.equal(result.ok, false);
    assert.equal(result.count, null);
  }
  assert.equal(writes, 0);
  assert.equal(triggers, 0);
});

test('a throwing Blob trigger cannot create a phantom persisted download', async () => {
  const values = new Map();
  const storage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  const events = [];
  const result = await startLocalDownload({
    url: 'downloads/Cronos-Windows_P.pak', storage,
    fetcher: async () => ({ ok: true, blob: async () => new Blob(['payload']) }),
    triggerBlobDownload: () => { events.push('trigger'); throw new Error('Blob URL denied'); },
  });
  assert.equal(result.ok, false);
  assert.equal(result.count, null);
  assert.equal(values.size, 0);
  assert.deepEqual(events, ['trigger']);
});

test('successful download with denied storage never reports a count of zero', async () => {
  let triggered = 0;
  const blocked = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } };
  const result = await startLocalDownload({
    url: 'downloads/Cronos-Windows_P.pak', storage: blocked,
    fetcher: async () => ({ ok: true, blob: async () => new Blob(['payload']) }),
    triggerBlobDownload: () => { triggered += 1; },
  });
  assert.equal(result.ok, true);
  assert.equal(result.count, null);
  assert.equal(triggered, 1);
});

test('a browser that denies the localStorage property getter does not abort the download', async () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw new Error('Storage getter denied'); } });
  try {
    const result = await startLocalDownload({
      url: 'downloads/Cronos-Windows_P.pak',
      fetcher: async () => ({ ok: true, blob: async () => new Blob(['payload']) }),
      triggerBlobDownload: () => {},
    });
    assert.equal(result.ok, true);
    assert.equal(result.count, null);
  } finally {
    if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor);
    else delete globalThis.localStorage;
  }
});
