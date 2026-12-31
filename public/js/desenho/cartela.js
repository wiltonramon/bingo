/*
  Descreve a cartela como lista de formas. Mudou aqui, muda na prévia e no PDF.
  visual = {titulo, rodape, cor, icone, imagem}
*/
import {BRANCO, CASA, CENTRO, FOLHA, LADO, LETRAS, POR_FOLHA, PRETO, QUADRO, TABELA, TRACO} from '../configuracao.js';
import {canaisRGB, intervalo} from '../utilitarios.js';
import {ajustarTamanho} from './fonte.js';
import {linha, retangulo, texto} from './formas.js';
import {ICONES} from './icones.js';

const corDeContraste = cor => {
  const [r, g, b] = canaisRGB(cor);
  return r * .299 + g * .587 + b * .114 > 150 ? PRETO : BRANCO;
};

const centroColuna = i => TABELA.x + CASA * (i + .5);
const topoLinha = i => TABELA.y + CASA * (i + 1);    // a linha 0 vem logo abaixo do cabeçalho

function desenharGrade() {
  const {x, y, larg, alt} = TABELA, direita = x + larg, baixo = y + alt, topo = topoLinha(0);
  const divisoes = intervalo(0, LADO), traco = i => i % LADO ? TRACO.fino : TRACO.grosso;
  return [
    ...divisoes.map(i => linha(x + i * CASA, topo, x + i * CASA, baixo, traco(i))),
    ...divisoes.map(i => linha(x, topoLinha(i), direita, topoLinha(i), traco(i))),
    linha(x, y, direita, y, TRACO.grosso),           // contorno do cabeçalho
    linha(x, y, x, topo, TRACO.grosso),
    linha(direita, y, direita, topo, TRACO.grosso)
  ];
}

/** Parte igual em todas as cartelas: título, cabeçalho, grade, casa do meio e rodapé. */
export function desenharModelo({meioLivre}, {titulo, rodape, cor, icone, imagem}) {
  const meio = QUADRO.larg / 2, corLetra = corDeContraste(cor), formas = [];
  if (titulo) formas.push(texto(titulo, meio, 52, ajustarTamanho(titulo, 20)));
  formas.push(retangulo(TABELA.x, TABELA.y, TABELA.larg, CASA, cor));
  formas.push(...LETRAS.map((l, i) => texto(l, centroColuna(i), TABELA.y + 37, 33, corLetra)));
  formas.push(...desenharGrade());
  if (meioLivre) formas.push(...ICONES[icone](centroColuna(CENTRO), topoLinha(CENTRO) + CASA / 2, imagem));
  if (rodape) formas.push(texto(rodape, meio, TABELA.y + TABELA.alt + 34, ajustarTamanho(rodape, 10.5)));
  return formas;
}

/** Parte própria de cada cartela: os números sorteados e o número da cartela. */
export function desenharNumeros(cartela, numero, {total, qtd}) {
  const tam = total > 99 ? 23 : 28, formas = [];     // números de 3 dígitos usam letra menor
  cartela.forEach((coluna, c) => coluna.forEach((valor, l) => {
    if (valor !== null) formas.push(texto(String(valor), centroColuna(c), topoLinha(l) + CASA / 2 + tam * .36, tam));
  }));
  const digitos = Math.max(3, String(qtd).length);
  formas.push(texto('Cartela ' + String(numero).padStart(digitos, '0'), QUADRO.larg / 2, TABELA.y + TABELA.alt + 17, 10.5));
  return formas;
}

export const totalDeFolhas = cartelas => Math.ceil(cartelas.length / POR_FOLHA);

/** Cartelas de uma folha (a primeira é 0), com o número e a posição de cada uma. */
export function cartelasDaFolha(cartelas, folha) {
  const ini = folha * POR_FOLHA;
  return cartelas.slice(ini, ini + POR_FOLHA).map((cartela, i) => ({
    cartela, numero: ini + i + 1,
    x: i % FOLHA.colunas * QUADRO.larg, y: Math.floor(i / FOLHA.colunas) * QUADRO.alt
  }));
}
