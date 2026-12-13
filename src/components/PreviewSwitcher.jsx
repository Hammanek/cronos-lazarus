const OPTIONS = [
  ['quiet', 'Tichá anomálie'],
  ['portal', 'Průchod portálem'],
  ['signal', 'Signál'],
];

export default function PreviewSwitcher({ selected, onSelect }) {
  return (
    <nav className="preview-switcher" aria-label="Varianty animace">
      <span>Varianta animace:</span>
      <div className="preview-switcher__buttons">
        {OPTIONS.map(([id, label], index) => (
          <button
            key={id}
            type="button"
            aria-pressed={selected === id}
            onClick={() => onSelect(id)}
          >
            <small aria-hidden="true">0{index + 1}</small> {label}
          </button>
        ))}
      </div>
    </nav>
  );
}
