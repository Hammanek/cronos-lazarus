import { motion, useReducedMotion } from 'motion/react';
import { CONTENT } from '../content.js';
import { SITE_CONFIG } from '../siteConfig.js';
import { useDownloadCount } from '../hooks/useDownloadCount.js';
import { MOTION_VARIANTS, getMotionProps } from '../motion/variants.js';
import DownloadCounter from './DownloadCounter.jsx';
import DownloadLink from './DownloadLink.jsx';

const MOTION_NAMES = {
  quiet: 'quietFade',
  portal: 'portalApproach',
  signal: 'signalReveal',
};

export default function Hero({ motionMode, replayKey = 0 }) {
  const reducedMotion = useReducedMotion();
  const composition = MOTION_VARIANTS[MOTION_NAMES[motionMode]];
  const downloads = useDownloadCount(SITE_CONFIG);
  const textMotion = getMotionProps(composition.title, reducedMotion);

  return (
    <>
      <header className="site-header">
        <a className="site-header__brand" href="#main">CRONOS<span>LAZARUS / ČESKY</span></a>
        <a className="site-header__install" href="#instalace">Instalace</a>
      </header>
      <section className={`hero hero--${motionMode}`} aria-labelledby="hero-title">
        <motion.img
          key={`${motionMode}-${replayKey}-scene`}
          className="hero__scene"
          src="./media/lazarus-rift.webp"
          alt="Zasněžená průmyslová krajina pod časovou anomálií"
          {...getMotionProps(composition.scene, reducedMotion)}
        />
        <div className="hero__shade" aria-hidden="true" />
        <div className="hero__copy">
          <div className="hero__title-mask">
            <motion.h1
              key={`${motionMode}-${replayKey}-title`}
              id="hero-title"
              {...textMotion}
            >
              {CONTENT.title}
            </motion.h1>
          </div>
          <motion.div
            key={`${motionMode}-${replayKey}-line`}
            className="hero__line"
            aria-hidden="true"
            {...getMotionProps(composition.line, reducedMotion)}
          />
          <motion.div
            key={`${motionMode}-${replayKey}-description`}
            className="hero__details"
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.22, ease: [0.23, 1, 0.32, 1] }}
          >
            <h2>{CONTENT.subtitle}</h2>
            <p>{CONTENT.description}</p>
            <DownloadLink
              config={SITE_CONFIG}
              isDemo={downloads.isDemo}
              onRegisteredDownload={downloads.refresh}
            />
          </motion.div>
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
