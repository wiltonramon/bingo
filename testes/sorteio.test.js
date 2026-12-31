import assert from 'node:assert/strict';
import {test} from 'node:test';
import {faixas, gerarLote, maximoDeCartelas} from '../public/js/sorteio.js';

const numeros = cartela => cartela.flat().filter(v => v !== null);
const crescente = lista => lista.every((v, i) => i === 0 || v > lista[i - 1]);
const BASE = {total: 75, qtd: 200, modo: 'faixa', meioLivre: true, equilibrar: true};

for (const modo of ['faixa', 'livre']) for (const meioLivre of [true, false]) for (const equilibrar of [true, false]) {
  test(`cartelas válidas: ${modo}, meio livre ${meioLivre}, equilíbrio ${equilibrar}`, () => {
    const {cartelas, usos} = gerarLote({...BASE, modo, meioLivre, equilibrar});
    assert.equal(cartelas.length, 200);
    for (const c of cartelas) {
      const n = numeros(c);
      assert.equal(new Set(n).size, meioLivre ? 24 : 25);
      assert.ok(n.every(v => v >= 1 && v <= 75));
      assert.ok(c.every(coluna => coluna.length === 5 && crescente(coluna.filter(v => v !== null))));
      assert.equal(c[2][2] === null, meioLivre);
    }
    assert.equal(new Set(cartelas.map(c => numeros(c).sort((a, b) => a - b).join())).size, 200);
    if (equilibrar) for (const [a, b] of modo === 'faixa' ? faixas(75) : [[1, 75]]) {
      const u = usos.slice(a, b + 1);
      assert.ok(Math.max(...u) - Math.min(...u) <= 1);
    }
  });
}

test('gera todas as combinações quando a quantidade é a máxima', () => {
  const regras = {...BASE, total: 26, meioLivre: false};
  const qtd = maximoDeCartelas(regras);
  assert.equal(qtd, 6);
  assert.equal(gerarLote({...regras, qtd}).cartelas.length, 6);
});

test('as faixas cobrem todos os números, sem falha nem repetição', () => {
  for (const total of [25, 75, 77, 90, 999]) {
    const f = faixas(total);
    assert.equal(f[0][0], 1);
    assert.equal(f[4][1], total);
    for (let i = 1; i < 5; i++) assert.equal(f[i][0], f[i - 1][1] + 1);
  }
});
