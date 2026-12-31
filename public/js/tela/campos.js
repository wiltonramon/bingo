// Lê e valida os campos do formulário.

import {LIMITES} from '../configuracao.js';
import {maximoDeCartelas} from '../sorteio.js';
import {$, milhar} from '../utilitarios.js';
import {imagemEscolhida} from './imagem.js';

/** Deixa só os caracteres que a fonte do PDF consegue escrever. */
const limparTexto = t => t.trim().replace(/[–—]/g, '-').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/[^\x20-\x7e\xa1-\xff]/g, '');

export const lerRegras = () => ({
  total: $('total').valueAsNumber,
  qtd: $('qtd').valueAsNumber,
  modo: $('livre').checked ? 'livre' : 'faixa',
  meioLivre: $('meio').checked,
  equilibrar: $('equil').checked
});
export const lerVisual = () => ({
  titulo: limparTexto($('titulo').value),
  rodape: limparTexto($('rodape').value),
  cor: $('cor').value,
  icone: $('icone').value,
  imagem: imagemEscolhida()
});

export const dentroDoLimite = (valor, {min, max}) => Number.isInteger(valor) && valor >= min && valor <= max;
export const textoDoLimite = ({min, max}) => `de ${milhar(min)} a ${milhar(max)}`;

/** Devolve a mensagem de erro, ou '' se estiver tudo certo. */
export function validar(regras) {
  if (!dentroDoLimite(regras.total, LIMITES.total)) return `O total de números deve ser inteiro, ${textoDoLimite(LIMITES.total)}.`;
  if (!dentroDoLimite(regras.qtd, LIMITES.qtd)) return `A quantidade de cartelas deve ser inteira, ${textoDoLimite(LIMITES.qtd)}.`;
  const maximo = maximoDeCartelas(regras);
  if (regras.qtd > maximo) return `Com ${regras.total} números só existem ${milhar(maximo)} cartela(s) diferente(s) nesta distribuição. Aumente o total ou reduza a quantidade.`;
  return '';
}
