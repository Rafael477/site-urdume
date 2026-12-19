import test from 'node:test';
import assert from 'node:assert/strict';

import {
  THEME_KEY,
  resolveInitialTheme,
  toggleTheme,
  readSavedTheme,
  saveTheme,
} from '../js/theme.js';
import {
  CONVERSATION_STEPS,
  CONVERSATION_MAX_MS,
  TOTAL_CONVERSATION_MS,
  shouldReduceMotion,
  getConversationVisibility,
  nextConversationState,
  computeReadingScale,
} from '../js/motion.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      map.set(key, String(value));
    },
    keys() {
      return Array.from(map.keys());
    },
  };
}

test('adota preferencia inicial de tema do aparelho', () => {
  assert.equal(resolveInitialTheme({ savedTheme: null, prefersDark: true }), 'dark');
  assert.equal(resolveInitialTheme({ savedTheme: null, prefersDark: false }), 'light');
  assert.equal(resolveInitialTheme({ savedTheme: 'light', prefersDark: true }), 'light');
  assert.equal(resolveInitialTheme({ savedTheme: 'dark', prefersDark: false }), 'dark');
});

test('salva e restaura alternancia de tema apenas no localStorage', () => {
  const storage = createMemoryStorage();
  assert.equal(readSavedTheme(storage), null);
  assert.equal(saveTheme(storage, toggleTheme('light')), true);
  assert.equal(readSavedTheme(storage), 'dark');
  assert.deepEqual(storage.keys(), [THEME_KEY]);
  assert.equal(saveTheme(storage, 'invalido'), false);
  assert.equal(readSavedTheme(storage), 'dark');
});

test('lida com localStorage indisponivel sem lancar erro', () => {
  const broken = {
    getItem() {
      throw new Error('blocked');
    },
    setItem() {
      throw new Error('blocked');
    },
  };
  assert.equal(readSavedTheme(broken), null);
  assert.equal(saveTheme(broken, 'dark'), false);
});

test('conversa demonstrativa conclui em ate 20 segundos', () => {
  assert.ok(TOTAL_CONVERSATION_MS <= CONVERSATION_MAX_MS);
  assert.equal(CONVERSATION_STEPS, 3);
});

test('respeita prefers-reduced-motion desde a abertura', () => {
  assert.equal(shouldReduceMotion({ prefersReduced: true, manualPaused: false }), true);
  assert.equal(shouldReduceMotion({ prefersReduced: false, manualPaused: true }), true);
  assert.equal(shouldReduceMotion({ prefersReduced: false, manualPaused: false }), false);
  assert.deepEqual(
    getConversationVisibility({ activeStep: 1, reduced: true, showFull: false }),
    [true, true, true]
  );
});

test('permite pausar, retomar e repetir animacao global e local', () => {
  const start = nextConversationState(
    { activeStep: 3, paused: true, showFull: true },
    'REPLAY'
  );
  assert.deepEqual(start, { activeStep: 1, paused: false, showFull: false });
  assert.deepEqual(
    getConversationVisibility({ activeStep: 1, reduced: false, showFull: false }),
    [true, false, false]
  );

  const paused = nextConversationState(start, 'PAUSE');
  assert.equal(paused.paused, true);
  assert.deepEqual(nextConversationState(paused, 'TICK'), paused);

  const resumed = nextConversationState(paused, 'RESUME');
  const step2 = nextConversationState(resumed, 'TICK');
  assert.equal(step2.activeStep, 2);
  const step3 = nextConversationState(step2, 'TICK');
  assert.equal(step3.activeStep, 3);
  const done = nextConversationState(step3, 'TICK');
  assert.equal(done.showFull, true);
  assert.equal(done.paused, true);

  assert.equal(computeReadingScale(0, 1000), 0.05);
  assert.equal(computeReadingScale(1000, 1000), 1);
  assert.equal(computeReadingScale(500, 1000), 0.5);
});
