import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { seoTagsForSite } from '../scripts/site-metadata.mjs';

const entry = readFileSync(resolve('index.html'), 'utf8');
const content = readFileSync(resolve('src/content.js'), 'utf8');
const hero = readFileSync(resolve('src/components/Hero.jsx'), 'utf8');

test('visible copy answers the Cronos cestina and Lazarus cestina search intent honestly', () => {
  assert.match(entry, /<title>Cronos: The New Dawn – Lazarus čeština \| Ke stažení<\/title>/);
  assert.match(entry, /<html lang="cs">/);
  assert.match(entry, /<meta name="description" content="[^"]*Komunitní čeština pro Cronos: The New Dawn – Lazarus[^"]*"/);
  assert.match(entry, /<meta name="robots" content="index,follow,max-image-preview:large"/);
  assert.match(content, /subtitle: 'Čeština pro Cronos: Lazarus'/);
  assert.match(content, /Komunitní čeština pro hru Cronos: The New Dawn – Lazarus/);
  assert.doesNotMatch(entry, /<h[1-6][^>]*>[^<]*(?:cronos cestina|lazarus cestina)[^<]*cronos cestina/i);
});

test('the original local artwork is used for the page and optional social sharing', () => {
  const image = resolve('public/media/lazarus-rift.webp');
  assert.equal(statSync(image).isFile(), true);
  assert.equal(statSync(image).size < 500_000, true);
  assert.match(entry, /\.\/media\/lazarus-rift\.webp/);
  assert.match(hero, /src="\.\/media\/lazarus-rift\.webp"/);
  assert.match(readFileSync(resolve('public/robots.txt'), 'utf8'), /User-agent:\s*\*\s*Allow:\s*\//);
});

test('canonical and social image URLs are emitted only for a real supplied site address', () => {
  const tags = seoTagsForSite('https://example.github.io/cronos-lazarus');
  assert.match(tags, /rel="canonical" href="https:\/\/example\.github\.io\/cronos-lazarus\/"/);
  assert.match(tags, /property="og:url" content="https:\/\/example\.github\.io\/cronos-lazarus\/"/);
  assert.match(tags, /property="og:image" content="https:\/\/example\.github\.io\/cronos-lazarus\/media\/lazarus-rift\.webp"/);
  assert.match(tags, /property="og:title" content="Cronos: The New Dawn – Lazarus čeština \| Ke stažení"/);
  assert.throws(() => seoTagsForSite('javascript:alert(1)'), /valid HTTP/);
});
