import { useEffect, useRef, useState } from 'react';
import { fetchGithubDownloads, getLocalStorage, readLocalCount } from '../downloads.js';

const idle = { status: 'ready', count: null, requestId: 0 };

export function beginDownloadRequest(_state, requestId) {
  return { status: 'loading', count: null, requestId };
}

export function applyDownloadResult(state, requestId, result) {
  if (state.requestId !== requestId || requestId === 0) return state;
  return { status: result.status, count: result.count, requestId: 0 };
}

export function useDownloadCount(config, { fetcher = fetch, storage, demo } = {}) {
  const [state, setState] = useState(idle);
  const latestRequest = useRef(0);
  const currentDemo = demo ?? (
    config.preview || new URLSearchParams(window.location.search).get('demo') === '1'
  );
  const localStorage = storage ?? getLocalStorage();
  const refresh = (next) => setState({ status: next === null ? 'unavailable' : 'ready', count: next, requestId: 0 });

  useEffect(() => {
    if (currentDemo) {
      latestRequest.current += 1;
      refresh(readLocalCount(localStorage));
      return undefined;
    }

    const { owner, repo } = config.github || {};
    if (!owner || !repo) {
      latestRequest.current += 1;
      setState({ status: 'unconfigured', count: null, requestId: 0 });
      return undefined;
    }

    const controller = new AbortController();
    const requestId = ++latestRequest.current;
    let active = true;
    setState((previous) => beginDownloadRequest(previous, requestId));
    fetchGithubDownloads(
      { owner, repo, assetName: config.pakAssetName },
      fetcher,
      { signal: controller.signal },
    ).then((result) => {
      if (active) setState((previous) => applyDownloadResult(previous, requestId, result));
    });

    return () => {
      active = false;
      latestRequest.current += 1;
      controller.abort();
    };
  }, [config.github?.owner, config.github?.repo, config.pakAssetName, currentDemo, fetcher, localStorage]);

  return { status: state.status, count: state.count, isDemo: currentDemo, refresh };
}
