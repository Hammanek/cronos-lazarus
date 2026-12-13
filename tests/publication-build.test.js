import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (path) => readFileSync(resolve(path), 'utf8');

test('production build uses the authenticated owner repository and real project-page address', () => {
  execFileSync(process.execPath, [resolve('scripts/build-production.mjs')], { stdio: 'pipe' });
  const entry = read('dist/index.html');
  assert.match(entry, /rel="canonical" href="https:\/\/hammanek\.github\.io\/cronos-lazarus\/"/);
  assert.match(entry, /property="og:image" content="https:\/\/hammanek\.github\.io\/cronos-lazarus\/media\/lazarus-rift\.webp"/);
  assert.match(entry, /<title>Cronos: Lazarus čeština \| Ke stažení<\/title>/);
  assert.doesNotMatch(entry, /cronos-test|%PUBLIC_URL%/);
  const sitemap = read('dist/sitemap.xml');
  assert.match(sitemap, /<loc>https:\/\/hammanek\.github\.io\/cronos-lazarus\/<\/loc>/);
  assert.match(read('dist/robots.txt'), /Sitemap: https:\/\/hammanek\.github\.io\/cronos-lazarus\/sitemap\.xml/);
});

test('GitHub Pages workflow verifies before deployment and has only the required permissions', () => {
  const workflow = read('.github/workflows/deploy-pages.yml');
  assert.match(workflow, /npm ci/);
  assert.match(workflow, /npm run verify:all/);
  assert.match(workflow, /npm run build:production/);
  assert.match(workflow, /path: dist/);
  assert.match(workflow, /contents: read/);
  assert.match(workflow, /pages: write/);
  assert.match(workflow, /id-token: write/);
  assert.match(workflow, /name: github-pages/);
});
