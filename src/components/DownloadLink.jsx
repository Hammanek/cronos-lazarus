import { useState } from 'react';
import { CONTENT } from '../content.js';
import { releaseUrl } from '../downloads.js';
import { shouldInterceptDownload, startLocalDownload } from '../hooks/localDownload.js';

export default function DownloadLink({ config, isDemo, onRegisteredDownload, className = '' }) {
  const [downloading, setDownloading] = useState(false);
  const [failed, setFailed] = useState(false);
  let url = new URL(`downloads/${config.pakAssetName}`, document.baseURI).href;
  let hasRepository = false;
  if (!isDemo) {
    try {
      url = releaseUrl({ owner: config.github.owner, repo: config.github.repo, assetName: config.pakAssetName });
      hasRepository = true;
    } catch {
      // An incomplete or invalid GitHub configuration leaves the local package URL intact.
    }
  }
  const locallyAvailable = isDemo || !hasRepository;

  const onClick = async (event) => {
    if (!shouldInterceptDownload(event) || downloading) return;
    if (!isDemo && hasRepository) return;
    if (!locallyAvailable || !onRegisteredDownload) return;
    event.preventDefault();
    setDownloading(true);
    setFailed(false);
    const result = await startLocalDownload({ url, assetName: config.pakAssetName });
    if (result.ok) onRegisteredDownload(result.count);
    else setFailed(true);
    setDownloading(false);
  };

  return (
    <div className="download-action">
      <a className={`download-link ${className}`} href={url} download={config.pakAssetName} aria-disabled={downloading} onClick={onClick}>
        <span aria-hidden="true">↓</span>
        {downloading ? 'Stahuji…' : CONTENT.downloadLabel}
      </a>
      {failed && (
        <p className="download-error" role="status">Stažení se nepodařilo spustit. Zkuste ho prosím znovu.</p>
      )}
    </div>
  );
}
