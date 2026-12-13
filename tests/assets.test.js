import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const local = (...parts) => join(root, ...parts);
const expectedPakHash = 'ea3f19cf8db035694a57f364d766da030a2149530fee1fbfea85d33cbfdca92c';

async function hashFile(path) {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  return hash.digest('hex');
}

test('the original local scene stays compressed without rescaling', async (t) => {
  const path = local('public', 'media', 'lazarus-rift.webp');
  const source = 'C:\\Users\\Jirka\\AppData\\Local\\Temp\\opencode\\Cronos-github-visuals\\.superpowers\\brainstorm\\824-1797172438\\content\\lazarus-return-clean-local.png';
  if (existsSync(source)) {
    assert.equal(statSync(path).size < statSync(source).size / 2, true);
  } else {
    t.diagnostic('The optional source PNG remains on the authoring workstation; the deployed WebP is checked independently.');
  }
  assert.equal(statSync(path).size < 500_000, true);
});

test('Michroma fonts have local Latin files and the upstream OFL', () => {
  for (const name of ['Michroma-Regular-Latin.woff2', 'Michroma-Regular-LatinExt.woff2', 'OFL.txt']) {
    assert.equal(statSync(local('public', 'fonts', 'Michroma', name)).isFile(), true);
  }
  assert.match(readFileSync(local('public', 'fonts', 'Michroma', 'OFL.txt'), 'utf8'), /SIL OPEN FONT LICENSE/i);
});

test('demo PAK preserves the exact current Czech package and records its hash', async () => {
  const manifest = JSON.parse(readFileSync(local('public', 'downloads', 'manifest.json'), 'utf8'));
  const path = local('public', 'downloads', 'Cronos-Windows_P.pak');
  assert.equal(await hashFile(path), expectedPakHash);
  assert.equal(manifest.sourceSha256, expectedPakHash);
  assert.equal(manifest.artifactSha256, expectedPakHash);
  assert.equal(manifest.assetName, 'Cronos-Windows_P.pak');
});

test('the actual original game PAKs remain at their recorded hashes when installed locally', async (t) => {
  const paks = [
    { path: 'D:\\Games\\Cronos The New Dawn Lazarus\\Cronos\\Content\\Paks\\Cronos-Windows.pak', hash: 'c544efd624f04769b0dad715749738c6435600bff73f450f7e35731f6921cb67' },
    { path: 'D:\\Games\\Cronos The New Dawn Lazarus\\Cronos\\Content\\Paks\\Cronos-Windows_P.pak', hash: expectedPakHash },
  ];
  if (paks.some((pak) => !existsSync(pak.path))) {
    t.skip('Source-game verification requires the user workstation; CI does not contain game files.');
    return;
  }
  for (const pak of paks) assert.equal(await hashFile(pak.path), pak.hash);
});

test('production entry and stylesheet resolve assets relative to the project page', () => {
  const entry = readFileSync(local('index.html'), 'utf8');
  const fonts = readFileSync(local('public', 'fonts.css'), 'utf8');
  const hero = readFileSync(local('src', 'components', 'Hero.jsx'), 'utf8');
  assert.match(entry, /href="\.\/fonts\.css"/);
  assert.match(entry, /href="\.\/media\/lazarus-rift\.webp"/);
  assert.doesNotMatch(entry, /%PUBLIC_URL%/);
  assert.match(fonts, /font-family:\s*Michroma/);
  assert.match(hero, /src="\.\/media\/lazarus-rift\.webp"/);
  assert.doesNotMatch(entry, /(?:src|href)="\/(media|fonts|downloads)\//);
});
