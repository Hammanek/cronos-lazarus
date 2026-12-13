import Hero from './components/Hero.jsx';
import Installation from './components/Installation.jsx';

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main">Přejít na obsah</a>
      <main id="main">
        <Hero />
        <Installation />
      </main>
    </>
  );
}
