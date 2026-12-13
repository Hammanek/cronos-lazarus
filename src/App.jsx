import { useState } from 'react';
import { MotionConfig } from 'motion/react';
import { normalizeMotion } from './siteConfig.js';
import Hero from './components/Hero.jsx';
import Installation from './components/Installation.jsx';
import PreviewSwitcher from './components/PreviewSwitcher.jsx';

export default function App() {
  const [motionMode, setMotionMode] = useState(() => (
    normalizeMotion(new URLSearchParams(window.location.search).get('motion'))
  ));
  const [replayKey, setReplayKey] = useState(0);

  const selectMotion = (next) => {
    setMotionMode(next);
    const url = new URL(window.location.href);
    url.searchParams.set('motion', next);
    window.history.replaceState(null, '', url);
  };

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#main">Přejít na obsah</a>
      <PreviewSwitcher selected={motionMode} onSelect={selectMotion} onReplay={() => setReplayKey((value) => value + 1)} />
      <main id="main">
        <Hero motionMode={motionMode} replayKey={replayKey} />
        <Installation />
      </main>
    </MotionConfig>
  );
}
