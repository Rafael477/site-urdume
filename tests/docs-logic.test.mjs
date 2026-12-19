import test from 'node:test';
import assert from 'node:assert/strict';

import { isValidPackageUrl, copyAddress } from '../js/docs.js';

test('valida apenas url oficial de pacote zip', () => {
  assert.equal(
    isValidPackageUrl(
      'https://github.com/gustavoguanabara/urdume/releases/download/v6.1.0/urdume-v6_1_0.zip'
    ),
    true
  );
  assert.equal(
    isValidPackageUrl(
      'https://github.com/gustavoguanabara/urdume/archive/refs/tags/v6.1.0.zip'
    ),
    false
  );
  assert.equal(
    isValidPackageUrl('https://example.com/releases/download/v6.1.0/urdume-v6_1_0.zip'),
    false
  );
  assert.equal(isValidPackageUrl('https://github.com/gustavoguanabara/urdume'), false);
});

test('usa copia automatica quando clipboard responde com sucesso', async () => {
  let copied = '';
  const result = await copyAddress({
    text: 'https://github.com/gustavoguanabara/urdume/releases/download/v6.1.0/urdume-v6_1_0.zip',
    clipboard: {
      async writeText(val) {
        copied = val;
      },
    },
    inputEl: null,
  });
  assert.equal(result.ok, true);
  assert.equal(result.mode, 'clipboard');
  assert.match(copied, /urdume-v6_1_0\.zip$/);
});

test('usa fallback selecionavel quando copia automatica falha', async () => {
  let focused = false;
  let selected = false;
  const result = await copyAddress({
    text: 'https://github.com/gustavoguanabara/urdume/releases/download/v6.1.0/urdume-v6_1_0.zip',
    clipboard: {
      async writeText() {
        throw new Error('permission denied');
      },
    },
    inputEl: {
      focus() {
        focused = true;
      },
      select() {
        selected = true;
      },
    },
  });
  assert.equal(result.ok, false);
  assert.equal(result.mode, 'manual');
  assert.equal(focused, true);
  assert.equal(selected, true);
});
