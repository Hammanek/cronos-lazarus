import { createRoot } from 'react-dom/client';
import { CONTENT } from './content.js';

createRoot(document.getElementById('root')).render(
  <main>
    <h1>{CONTENT.title}</h1>
    <p>{CONTENT.subtitle}</p>
  </main>,
);
