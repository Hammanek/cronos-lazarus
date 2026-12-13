import test from 'node:test';
import assert from 'node:assert/strict';

import { CONTENT, LOCAL_COUNTER_LABEL } from '../src/content.js';
import { PREVIEW_MODES, SITE_CONFIG, normalizeMotion } from '../src/siteConfig.js';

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

test('three exact motion names are the only alternatives and input falls back safely', () => {
  assert.deepEqual(PREVIEW_MODES, ['quiet', 'portal', 'signal']);
  assert.equal(normalizeMotion('quiet'), 'quiet');
  assert.equal(normalizeMotion('portal'), 'portal');
  assert.equal(normalizeMotion('signal'), 'signal');
  assert.equal(normalizeMotion('QUIET'), 'quiet');
  assert.equal(normalizeMotion('unexpected'), 'quiet');
  assert.equal(normalizeMotion('Portal'), 'quiet');
  assert.equal(normalizeMotion(null), 'quiet');
});

test('default configuration does not relabel local demo downloads as total public downloads', () => {
  assert.equal(SITE_CONFIG.pakAssetName, 'Cronos-Windows_P.pak');
  assert.equal(SITE_CONFIG.preview, false);
  assert.deepEqual(SITE_CONFIG.github, { owner: '', repo: '' });
  assert.equal(LOCAL_COUNTER_LABEL, 'Stažení v tomto prohlížeči');
  assert.doesNotMatch(LOCAL_COUNTER_LABEL, /globálně|celkem stažení z GitHubu/i);
});
