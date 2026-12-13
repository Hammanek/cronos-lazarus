import { LOCAL_COUNTER_LABEL } from '../content.js';

export default function DownloadCounter({ status, count, isDemo = false }) {
  if (isDemo) {
    if (status === 'unavailable' || count === null) {
      return <p className="download-counter__unavailable">Lokální počet stažení nelze v tomto prohlížeči uložit.</p>;
    }
    return (
      <p className="download-counter download-counter--local">
        <span className="download-counter__value">{count ?? 0}</span>
        <span>{LOCAL_COUNTER_LABEL}</span>
      </p>
    );
  }

  if (status === 'unconfigured') {
    return <p className="download-counter__unavailable">Statistika stažení není k dispozici.</p>;
  }
  if (status === 'unavailable') {
    return <p className="download-counter__unavailable">Statistika stažení je dočasně nedostupná.</p>;
  }

  return (
    <p className="download-counter" aria-live="polite">
      <span className="download-counter__value">{count === null ? '…' : count.toLocaleString('cs-CZ')}</span>
      <span>stažení z GitHubu</span>
    </p>
  );
}
