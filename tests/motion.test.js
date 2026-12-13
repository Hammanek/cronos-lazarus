import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  MOTION_DURATIONS,
  MOTION_VARIANTS,
  getMotionProps,
} from '../src/motion/variants.js';

test('the three exact Framer Motion compositions exist', () => {
  assert.deepEqual(Object.keys(MOTION_VARIANTS), ['quietFade', 'portalApproach', 'signalReveal']);
  for (const name of ['quietFade', 'portalApproach', 'signalReveal']) {
    assert.equal(typeof MOTION_VARIANTS[name], 'object');
    for (const part of ['scene', 'title', 'line']) {
      assert.ok(MOTION_VARIANTS[name][part].initial);
      assert.ok(MOTION_VARIANTS[name][part].animate);
      assert.ok(MOTION_VARIANTS[name][part].transition);
      assert.deepEqual(MOTION_VARIANTS[name][part].reduced, { duration: 0 });
    }
  }
});

test('every entrance is bounded, finite and once-only', () => {
  for (const [name, composition] of Object.entries(MOTION_VARIANTS)) {
    assert.ok(MOTION_DURATIONS[name] > 0);
    assert.ok(MOTION_DURATIONS[name] < 1.5);
    for (const { transition } of Object.values(composition)) {
      assert.ok(transition.duration <= MOTION_DURATIONS[name]);
      assert.notEqual(transition.repeat, Infinity);
    }
  }
});

test('reduced-motion variants do not hide or displace content on mount', () => {
  const composition = MOTION_VARIANTS.quietFade;
  assert.deepEqual(getMotionProps(composition.scene, true).initial, false);
  assert.deepEqual(getMotionProps(composition.title, true).transition, { duration: 0 });
  assert.deepEqual(getMotionProps(composition.line, true).initial, false);
});

test('animated source does not run an interval animation loop', () => {
  const sourceDir = fileURLToPath(new URL('../src', import.meta.url));
  for (const path of readdirSync(sourceDir, { recursive: true })) {
    if (!/\.(js|jsx|css)$/.test(path)) continue;
    const full = join(sourceDir, path);
    assert.doesNotMatch(readFileSync(full, 'utf8'), /setInterval\s*\(/);
  }
});
