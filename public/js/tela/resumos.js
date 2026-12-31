// Textos de apoio mostrados abaixo dos campos.

import {LETRAS, POR_FOLHA} from '../configuracao.js';
import {faixas} from '../sorteio.js';

/** Ex.: "B 1–15, I 16–30, ..." */
export const porLetra = (total, descrever) => faixas(total).map(([a, b], i) => `${LETRAS[i]} ${descrever(a, b)}`).join(', ');

export function resumoFolhas(qtd) {
  const resto = qtd % POR_FOLHA;
  return `${Math.ceil(qtd / POR_FOLHA)} folha(s) A4, ${POR_FOLHA} cartelas em cada.` + (resto ? ` A última terá só ${resto}.` : '');
}
export function resumoFrequencia(usos, {total, modo}) {
  const vezes = (a, b) => {
    const u = usos.slice(a, b + 1), min = Math.min(...u), max = Math.max(...u);
    return min === max ? `${min}` : `${min} a ${max}`;
  };
  return `Vezes que cada número aparece: ${modo === 'faixa' ? porLetra(total, vezes) : vezes(1, total)}.`;
}
