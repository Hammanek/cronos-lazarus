import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync('src/App.jsx', 'utf8');
const hero = readFileSync('src/components/Hero.jsx', 'utf8');
const installation = readFileSync('src/components/Installation.jsx', 'utf8');

test('selected final site uses one static hero without preview/replay or motion runtime', () => {
  assert.doesNotMatch(app, /PreviewSwitcher|MotionConfig|motionMode|replayKey/);
  assert.doesNotMatch(hero, /motion\/react|useReducedMotion|getMotionProps|replayKey|motionMode/);
});

test('obsolete visible image-review note is removed while attribution is retained', () => {
  assert.doesNotMatch(installation, /Ilustrativní filmové pozadí/);
  assert.match(installation, /CONTENT\.attribution/);
});
