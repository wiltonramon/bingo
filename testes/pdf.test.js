import {montarPrevia} from '../public/js/saida/svg.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {gerar} from '../ferramentas/gerar-indio.js';
import {ICONES} from '../public/js/desenho/icones.js';
import {INDIO_PDF} from '../public/js/saida/indio.js';
import {montarPDF} from '../public/js/saida/pdf.js';
import {gerarLote} from '../public/js/sorteio.js';

const REGRAS = {total: 75, qtd: 6, modo: 'faixa', meioLivre: true, equilibrar: true};

for (const icone of Object.keys(ICONES)) {
  test(`o índice do PDF aponta para cada objeto: ${icone}`, async () => {
    const {cartelas} = gerarLote(REGRAS);
    const pdf = montarPDF(cartelas, REGRAS, {titulo: 'Olá (1)', rodape: '', cor: '#b5172b', icone});
    const s = Buffer.from(await pdf.arrayBuffer()).toString('latin1');
    const inicio = Number(s.match(/startxref\n(\d+)/)[1]);
    const posicoes = [...s.slice(inicio).matchAll(/^(\d{10}) 00000 n/gm)].map(m => Number(m[1]));
    assert.ok(posicoes.length >= 8);
    posicoes.forEach((p, i) => assert.ok(s.startsWith(`${i + 1} 0 obj`, p)));
    assert.match(s, /\/Count 2\//);
  });
}

test('a lista do formulário tem exatamente os desenhos disponíveis', () => {
  const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
  const opcoes = [...html.match(/<select id="icone">[^]*?<\/select>/)[0].matchAll(/value="(\w+)"/g)].map(m => m[1]);
  assert.ok(!opcoes.includes('imagem'));
  assert.deepEqual(opcoes.sort(), Object.keys(ICONES).sort());
});

test('os desenhos prontos cabem na casa do meio', () => {
  for (const [nome, desenhar] of Object.entries(ICONES)) for (const f of desenhar(0, 0))
    for (const [x, y] of f.pontos ?? []) assert.ok(Math.abs(x) <= 24 && Math.abs(y) <= 24, `${nome}: ${x}, ${y}`);
});

test('o índio é o padrão e aparece em vetor apenas com a casa livre', async () => {
  const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
  assert.match(html, /<option value="indio" selected>/);
  const visual = {titulo: '', rodape: '', cor: '#000000', icone: 'indio'};
  for (const meioLivre of [true, false]) {
    const regras = {...REGRAS, meioLivre};
    const {cartelas} = gerarLote(regras);
    const previa = montarPrevia(cartelas, 0, regras, visual);
    assert.equal(previa.split('indigena-cocar.svg').length - 1, meioLivre ? 4 : 0);
    const pdf = await montarPDF(cartelas, regras, visual).text();
    assert.equal(pdf.includes(INDIO_PDF), meioLivre);
    assert.doesNotMatch(pdf, /Subtype\/Image/);
  }
});

test('o traçado do índio no PDF corresponde ao SVG da prévia', () => {
  const atual = readFileSync(new URL('../public/js/saida/indio.js', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
  assert.equal(atual, gerar(), 'Rode "npm run gerar-indio".');
});
