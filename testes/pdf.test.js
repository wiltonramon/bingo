import assert from 'node:assert/strict';
import {test} from 'node:test';
import {ICONES} from '../public/js/desenho/icones.js';
import {montarPDF} from '../public/js/saida/pdf.js';
import {gerarLote} from '../public/js/sorteio.js';

const REGRAS = {total: 75, qtd: 6, modo: 'faixa', meioLivre: true, equilibrar: true};
const imagem = {url: 'data:image/jpeg;base64,/9j/2Q==', largura: 30, altura: 40};

for (const icone of Object.keys(ICONES)) {
  test(`o índice do PDF aponta para cada objeto: ${icone}`, async () => {
    const {cartelas} = gerarLote(REGRAS);
    const pdf = montarPDF(cartelas, REGRAS, {titulo: 'Olá (1)', rodape: '', cor: '#b5172b', icone, imagem});
    const s = Buffer.from(await pdf.arrayBuffer()).toString('latin1');
    const inicio = Number(s.match(/startxref\n(\d+)/)[1]);
    const posicoes = [...s.slice(inicio).matchAll(/^(\d{10}) 00000 n/gm)].map(m => Number(m[1]));
    assert.ok(posicoes.length >= 8);
    posicoes.forEach((p, i) => assert.ok(s.startsWith(`${i + 1} 0 obj`, p)));
    assert.match(s, /\/Count 2\//);
  });
}
