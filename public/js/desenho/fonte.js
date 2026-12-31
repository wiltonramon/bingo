// Medidas da fonte Helvetica-Bold, que todo leitor de PDF já tem.

import {TABELA} from '../configuracao.js';

// Larguras da fonte Helvetica-Bold (milésimos do tamanho), do espaço (32) até o til (126).
const LARGURAS = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];
const LARGURAS_EXTRAS = {'ª': 370, 'º': 365, '°': 400, '§': 556};
const LARGURA_PADRAO = 600;

/** Largura do texto em pontos. A letra acentuada tem a largura da letra sem acento. */
export function larguraTexto(t, tam) {
  const soma = [...t].reduce((s, c) =>
    s + (LARGURAS_EXTRAS[c] ?? LARGURAS[c.normalize('NFD').charCodeAt(0) - 32] ?? LARGURA_PADRAO), 0);
  return soma * tam / 1000;
}
/** Reduz o tamanho da letra até o texto caber na largura da tabela. */
export const ajustarTamanho = (t, tam) => Math.min(tam, tam * TABELA.larg / Math.max(1, larguraTexto(t, tam)));
