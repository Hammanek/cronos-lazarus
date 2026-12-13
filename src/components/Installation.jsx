import { CONTENT } from '../content.js';

export default function Installation() {
  return (
    <section className="installation" id="instalace" aria-labelledby="installation-title">
      <div className="installation__inner">
        <h2 id="installation-title">Instalace ve třech krocích</h2>
        <ol className="installation__steps">
          {CONTENT.installation.map((step, index) => (
            <li key={step}>
              <span aria-hidden="true">0{index + 1}</span>
              <p>{step}</p>
            </li>
          ))}
        </ol>
        <p className="installation__attribution">{CONTENT.attribution}</p>
        <p className="installation__visual-note">Ilustrativní filmové pozadí. Hra ani DLC nebyly spuštěny.</p>
      </div>
    </section>
  );
}
