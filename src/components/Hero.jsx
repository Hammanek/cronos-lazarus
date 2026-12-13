import { CONTENT } from '../content.js';
import { SITE_CONFIG } from '../siteConfig.js';
import { useDownloadCount } from '../hooks/useDownloadCount.js';
import DownloadCounter from './DownloadCounter.jsx';
import DownloadLink from './DownloadLink.jsx';

export default function Hero() {
  const downloads = useDownloadCount(SITE_CONFIG);

  return (
    <>
      <header className="site-header">
        <a className="site-header__brand" href="#main">CRONOS<span>LAZARUS / ČESKY</span></a>
        <a className="site-header__install" href="#instalace">Instalace</a>
      </header>
      <section className="hero" aria-labelledby="hero-title">
        <img
          className="hero__scene"
          src="./media/lazarus-rift.webp"
          alt="Zasněžená průmyslová krajina pod časovou anomálií"
        />
        <div className="hero__shade" aria-hidden="true" />
        <div className="hero__copy">
          <div className="hero__title-mask">
            <h1 id="hero-title">{CONTENT.title}</h1>
          </div>
          <div className="hero__line" aria-hidden="true" />
          <div className="hero__details">
            <h2>{CONTENT.subtitle}</h2>
            <p>{CONTENT.description}</p>
            <DownloadLink
              config={SITE_CONFIG}
              isDemo={downloads.isDemo}
              onRegisteredDownload={downloads.refresh}
            />
          </div>
        </div>
        <div className="hero__facts" aria-label="Rozsah překladu">
          {CONTENT.facts.map((fact) => (
            <div className="hero-fact" key={fact.value}>
              <strong>{fact.value}</strong>
              <span>{fact.label}</span>
            </div>
          ))}
          <DownloadCounter {...downloads} />
        </div>
      </section>
    </>
  );
}
