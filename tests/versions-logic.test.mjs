import test from 'node:test';
import assert from 'node:assert/strict';

import {
  compareSemverDesc,
  filterAndSortVersions,
  searchVersions,
  formatDatePtBr,
  getHighlights,
} from '../js/versions-core.js';

test('ordena versoes numericamente da mais nova para a mais antiga', () => {
  assert.ok(compareSemverDesc('5.0.0', '4.10.0') < 0);
  assert.ok(compareSemverDesc('4.10.0', '4.9.0') < 0);

  const sorted = filterAndSortVersions([
    {
      numero: '4.9.0',
      data: '2026-09-01',
      pacote: 'https://github.com/gustavoguanabara/urdume/releases/download/v4.9.0/urdume-v4_9_0.zip',
      mudancas: { adicionado: ['Base inicial'] },
    },
    {
      numero: '5.0.0',
      data: '2026-11-01',
      pacote: 'https://github.com/gustavoguanabara/urdume/releases/download/v5.0.0/urdume-v5_0_0.zip',
      mudancas: { alterado: ['Novo fluxo'] },
    },
    {
      numero: '4.10.0',
      data: '2026-10-01',
      pacote: 'https://github.com/gustavoguanabara/urdume/releases/download/v4.10.0/urdume-v4_10_0.zip',
      mudancas: { corrigido: ['Ajuste de busca'] },
    },
  ]);

  assert.deepEqual(
    sorted.map((v) => v.numero),
    ['5.0.0', '4.10.0', '4.9.0']
  );
});

test('descarta nao lancado e versoes incompletas', () => {
  const valid = filterAndSortVersions([
    {
      numero: 'Não lançado',
      data: '2026-12-20',
      pacote: 'https://github.com/gustavoguanabara/urdume/releases/download/v6.2.0/urdume-v6_2_0.zip',
    },
    {
      numero: '6.1.0',
      data: '',
      pacote: 'https://github.com/gustavoguanabara/urdume/releases/download/v6.1.0/urdume-v6_1_0.zip',
    },
    {
      numero: '6.0.0',
      data: '2026-12-10',
      pacote: 'https://github.com/gustavoguanabara/urdume/archive/refs/tags/v6.0.0.zip',
    },
    {
      numero: '6.1.0',
      data: '2026-12-18',
      pacote: 'https://github.com/gustavoguanabara/urdume/releases/download/v6.1.0/urdume-v6_1_0.zip',
      mudancas: { adicionado: ['Recurso real'] },
    },
  ]);
  assert.equal(valid.length, 1);
  assert.equal(valid[0].numero, '6.1.0');
});

test('permite versao sem manual proprio', () => {
  const list = filterAndSortVersions([
    {
      numero: '6.1.0',
      data: '2026-12-18',
      pacote: 'https://github.com/gustavoguanabara/urdume/releases/download/v6.1.0/urdume-v6_1_0.zip',
      manual: null,
      mudancas: { adicionado: ['Pacote sem manual'] },
    },
  ]);
  assert.equal(list.length, 1);
  assert.equal(list[0].manual, null);
});

test('mantem historico quando os downloads oficiais nao estao disponiveis', () => {
  const list = filterAndSortVersions([
    {
      numero: '6.1.0',
      data: '2026-12-18',
      pacote: null,
      manual: null,
      mudancas: { adicionado: ['Historico preservado'] },
    },
  ]);
  assert.equal(list.length, 1);
  assert.equal(list[0].pacote, null);
  assert.equal(list[0].manual, null);
  assert.equal(list[0].mudancas.adicionado[0], 'Historico preservado');
});

test('filtra versoes por palavra nas mudancas e numero', () => {
  const list = filterAndSortVersions([
    {
      numero: '6.1.0',
      data: '2026-12-18',
      pacote: 'https://github.com/gustavoguanabara/urdume/releases/download/v6.1.0/urdume-v6_1_0.zip',
      mudancas: { adicionado: ['Revisão de código antes do teste'] },
    },
    {
      numero: '6.0.0',
      data: '2026-12-10',
      pacote: 'https://github.com/gustavoguanabara/urdume/releases/download/v6.0.0/urdume-v6_0_0.zip',
      mudancas: { alterado: ['Nova paleta editorial'] },
    },
  ]);

  assert.equal(searchVersions(list, 'revisão').length, 1);
  assert.equal(searchVersions(list, '6.0.0')[0].numero, '6.0.0');
  assert.equal(searchVersions(list, 'inexistente').length, 0);
  assert.equal(formatDatePtBr('2026-12-18'), '18/12/2026');
  assert.equal(getHighlights(list[0], 2).length, 1);
});
