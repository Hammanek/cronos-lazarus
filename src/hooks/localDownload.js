import { incrementLocalCount } from '../downloads.js';

export function shouldInterceptDownload(event, isDemo) {
  return isDemo === true
    && !event.defaultPrevented
    && event.button === 0
    && !event.ctrlKey
    && !event.metaKey
    && !event.shiftKey
    && !event.altKey;
}

export function triggerBlobDownload(blob, assetName) {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = assetName;
  anchor.hidden = true;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

export async function startLocalDownload({
  url,
  assetName = 'Cronos-Windows_P.pak',
  storage,
  fetcher = globalThis.fetch,
  triggerBlobDownload: trigger = triggerBlobDownload,
}) {
  try {
    const response = await fetcher(url);
    if (!response?.ok) return { ok: false, count: null };
    const blob = await response.blob();
    trigger(blob, assetName);
    return { ok: true, count: incrementLocalCount(storage) };
  } catch {
    return { ok: false, count: null };
  }
}
