import test from 'node:test';
import assert from 'node:assert/strict';

import { CONTENT, LOCAL_COUNTER_LABEL } from '../src/content.js';
import { SITE_CONFIG } from '../src/siteConfig.js';

test('canonical content identifies Lazarus and tells the visitor what to do', () => {
  assert.equal(CONTENT.title, 'LAZARUS');
  assert.equal(CONTENT.subtitle, 'Čeština pro Cronos: Lazarus');
  assert.equal(CONTENT.description, 'Komunitní čeština pro hru Cronos: Lazarus. Stáhněte český PAK a nainstalujte ho ve třech jednoduchých krocích.');
});

test('canonical content contains the three recorded figures without inflating them', () => {
  assert.deepEqual(CONTENT.facts, [
    { value: '239', label: 'podstatných oprav' },
    { value: '672', label: 'vlastních úprav' },
    { value: '1 902', label: 'nových textů' },
  ]);
});

test('installation stays three short steps with a real PAK filename', () => {
  assert.equal(CONTENT.installation.length, 3);
  assert.match(CONTENT.installation.join(' '), /Cronos\/Content\/Paks\//);
  assert.match(CONTENT.installation.join(' '), /záloh/i);
  assert.match(CONTENT.installation.join(' '), /českým jazykem/i);
  for (const forbidden of ['Kimi', 'tokenů', 'LOKALIZACE / DLC']) {
    assert.equal(JSON.stringify(CONTENT).includes(forbidden), false);
  }
  assert.equal(CONTENT.hero.includes('Kubinx'), false);
});

test('default configuration does not relabel local demo downloads as total public downloads', () => {
  assert.equal(SITE_CONFIG.pakAssetName, 'Cronos-Windows_P.pak');
  assert.equal(SITE_CONFIG.preview, false);
  assert.deepEqual(SITE_CONFIG.github, { owner: '', repo: '' });
  assert.equal(LOCAL_COUNTER_LABEL, 'Stažení v tomto prohlížeči');
  assert.doesNotMatch(LOCAL_COUNTER_LABEL, /globálně|celkem stažení z GitHubu/i);
});
