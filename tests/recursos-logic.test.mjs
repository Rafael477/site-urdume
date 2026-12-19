import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveTabIndex, resolveGalleryIndex } from '../js/recursos.js';

test('alterna abas da central com clique e setas do teclado', () => {
  assert.equal(resolveTabIndex(0, 'ArrowRight', 4), 1);
  assert.equal(resolveTabIndex(3, 'ArrowRight', 4), 0);
  assert.equal(resolveTabIndex(0, 'ArrowDown', 4), 1);
  assert.equal(resolveTabIndex(0, 'ArrowLeft', 4), 3);
  assert.equal(resolveTabIndex(2, 'ArrowLeft', 4), 1);
  assert.equal(resolveTabIndex(0, 'ArrowUp', 4), 3);
  assert.equal(resolveTabIndex(2, 'Home', 4), 0);
  assert.equal(resolveTabIndex(1, 'End', 4), 3);
  assert.equal(resolveTabIndex(2, 'Enter', 4), 2);
  assert.equal(resolveTabIndex(0, 'ArrowRight', 0), 0);
});

test('navega circularmente entre as capturas da galeria', () => {
  assert.equal(resolveGalleryIndex(0, 1, 4), 1);
  assert.equal(resolveGalleryIndex(3, 1, 4), 0);
  assert.equal(resolveGalleryIndex(0, -1, 4), 3);
  assert.equal(resolveGalleryIndex(2, -1, 4), 1);
  assert.equal(resolveGalleryIndex(0, 1, 0), 0);
});
