import test from 'node:test';
import assert from 'node:assert/strict';
import { computeLogoTilt, MAX_TILT_DEG } from '../js/hero-logo-3d.js';

const rect = { left: 100, top: 50, width: 200, height: 200 };

test('centraliza inclinacao e brilho no meio da logo', () => {
  const result = computeLogoTilt({ clientX: 200, clientY: 150, rect });
  assert.deepEqual(result, { tiltX: 0, tiltY: 0, glowX: 50, glowY: 50 });
});

test('inclina em 3D e acompanha o brilho nos cantos', () => {
  const topLeft = computeLogoTilt({ clientX: 100, clientY: 50, rect });
  assert.equal(topLeft.tiltX, MAX_TILT_DEG);
  assert.equal(topLeft.tiltY, -MAX_TILT_DEG);
  assert.equal(topLeft.glowX, 0);
  assert.equal(topLeft.glowY, 0);

  const bottomRight = computeLogoTilt({ clientX: 300, clientY: 250, rect });
  assert.equal(bottomRight.tiltX, -MAX_TILT_DEG);
  assert.equal(bottomRight.tiltY, MAX_TILT_DEG);
  assert.equal(bottomRight.glowX, 100);
  assert.equal(bottomRight.glowY, 100);
});

test('limita valores fora da area da logo e protege retangulo vazio', () => {
  const clamped = computeLogoTilt({ clientX: 999, clientY: -50, rect });
  assert.equal(clamped.tiltX, MAX_TILT_DEG);
  assert.equal(clamped.tiltY, MAX_TILT_DEG);
  assert.equal(clamped.glowX, 100);
  assert.equal(clamped.glowY, 0);

  const empty = computeLogoTilt({
    clientX: 10,
    clientY: 10,
    rect: { left: 0, top: 0, width: 0, height: 0 },
  });
  assert.deepEqual(empty, { tiltX: 0, tiltY: 0, glowX: 50, glowY: 50 });
});
