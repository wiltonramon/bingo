/*
  Desenhos da casa do meio. Cada chave é um valor do campo "icone" do index.html.
  Para criar um desenho: acrescente a função aqui e a opção na lista do index.html.
  (x, y) é o centro da casa, que mede 50 x 50 pontos.
*/
import {BRANCO, LADO_IMAGEM, PRETO} from '../configuracao.js';
import {intervalo} from '../utilitarios.js';
import {circulo, imagem, linha, poligono, texto} from './formas.js';

/** Ponto a `graus` do topo, no sentido horário. */
function pontoNoCirculo(x, y, raio, graus) {
  const a = graus * Math.PI / 180;
  return [x + raio * Math.sin(a), y - raio * Math.cos(a)];
}

/** Encaixa a imagem escolhida na casa, sem deformar. */
function imagemNaCasa(x, y, dados) {
  const escala = LADO_IMAGEM / Math.max(dados.largura, dados.altura);
  const larg = dados.largura * escala, alt = dados.altura * escala;
  return imagem(x - larg / 2, y - alt / 2, larg, alt, dados);
}

export const ICONES = {
  vazio: () => [],
  livre: (x, y) => [texto('LIVRE', x, y + 5, 14)],
  estrela: (x, y) => [poligono(intervalo(0, 9).map(i => pontoNoCirculo(x, y + 1.5, i % 2 ? 7.6 : 19, i * 36)))],
  ferradura(x, y) {
    const cy = y - 1, arco = intervalo(0, 24).map(i => 32 + i * 296 / 24);     // aberta para cima
    return [
      poligono([
        ...arco.map(g => pontoNoCirculo(x, cy, 19, g)),
        ...arco.toReversed().map(g => pontoNoCirculo(x, cy, 10.5, g))
      ]),
      ...[65, 100, 135, 225, 260, 295].map(g => circulo(...pontoNoCirculo(x, cy, 14.8, g), 1.3, .3, BRANCO))
    ];
  },
  imagem: (x, y, dados) => dados ? [imagemNaCasa(x, y, dados)] : [],
  roleta(x, y) {
    const eixo = y - 1;
    return [
      poligono([[x - 5, eixo + 13], [x + 5, eixo + 13], [x + 13, y + 21], [x - 13, y + 21]]),       // base
      circulo(x, eixo, 16, 2.2, BRANCO),                                                             // aro
      ...intervalo(0, 7).map(i => linha(x, eixo, ...pontoNoCirculo(x, eixo, 14, i * 45 + 22.5), 1.1)), // raios
      circulo(x, eixo, 3, 1, PRETO),                                                                 // miolo
      poligono([[x - 5, y - 23], [x + 5, y - 23], [x, y - 12]])                                      // ponteiro
    ];
  }
};
