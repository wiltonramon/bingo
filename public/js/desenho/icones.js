/*
  Desenhos da casa do meio. Cada chave é um valor do campo "icone" do index.html.
  Para criar um desenho: acrescente a função aqui e a opção na lista do index.html.
  (x, y) é o centro da casa, que mede 50 x 50 pontos.
*/
import {BRANCO, LADO_IMAGEM, PRETO} from '../configuracao.js';
import {intervalo} from '../utilitarios.js';
import {barra, caixa, elipse, espelhar, estrela, girar, mover, pontoNoCirculo, simetrico, suavizar} from './contornos.js';
import {circulo, imagem, linha, poligono, texto} from './formas.js';

/** Monta um desenho a partir de contornos: [[contorno, cor], ...]; a cor padrão é preto. */
const montar = (x, y, partes) => partes.map(([contorno, cor]) => poligono(mover(contorno, x, y), cor));

/** Encaixa a imagem escolhida na casa, sem deformar. */
function imagemNaCasa(x, y, dados) {
  const escala = LADO_IMAGEM / Math.max(dados.largura, dados.altura);
  const larg = dados.largura * escala, alt = dados.altura * escala;
  return imagem(x - larg / 2, y - alt / 2, larg, alt, dados);
}

export const ICONES = {
  indio(x, y) {
    const escala = LADO_IMAGEM / 1780;
    return [{forma: 'indio', x: x - 680 * escala, y: y - LADO_IMAGEM / 2, escala}];
  },
  vazio: () => [],
  livre: (x, y) => [texto('LIVRE', x, y + 5, 14)],
  estrela: (x, y) => montar(x, y, [[estrela(0, 1.5, 19)]]),
  ferradura(x, y) {
    const cy = y - 1, arco = intervalo(0, 72).map(i => 32 + i * 296 / 72);     // aberta para cima
    return [
      poligono([
        ...arco.map(g => pontoNoCirculo(x, cy, 19, g)),
        ...arco.toReversed().map(g => pontoNoCirculo(x, cy, 10.5, g))
      ]),
      ...[65, 100, 135, 225, 260, 295].map(g => circulo(...pontoNoCirculo(x, cy, 14.8, g), 1.3, .3, BRANCO))
    ];
  },
  chapeu(x, y) {                            // chapéu de couro, com a aba virada
    const arco = (raioX, raioY) => intervalo(0, 24).map(i => {
      const [px, py] = pontoNoCirculo(0, 0, 1, -90 + i * 7.5);
      return [px * raioX, 7 + py * raioY];
    });
    const base = altura => [[13, 7 - altura * .55], [0, 7 - altura], [-13, 7 - altura * .55]];
    return montar(x, y, [
      [[...arco(22, 24), ...base(6)]],
      [[...arco(19.6, 21.2), ...arco(18.6, 20).reverse()], BRANCO],     // costura da aba
      [estrela(0, -6.3, 5.4), BRANCO],
      [estrela(-11, -2.5, 3.6), BRANCO],
      [estrela(11, -2.5, 3.6), BRANCO],
      [suavizar(simetrico([[2, 3.1], [8, 4.6], [14, 7.6], [13.5, 13.5], [7, 11.4], [2, 10.7]]))],   // testeira
      ...[-9, -4.5, 0, 4.5, 9].map(px => [elipse(px, 7 + px * px * .032, 1.2, 1.2), BRANCO])
    ]);
  },
  mandacaru(x, y) {
    const braco = (lado, inicio, fora, topo) => [
      [barra(0, inicio, lado * fora, inicio, 2.7)],
      [barra(lado * fora, inicio, lado * fora, topo, 2.7)]
    ];
    const gomo = (px, y1, y2) => [barra(px, y1, px, y2, .4), BRANCO];
    return montar(x, y, [
      [barra(0, 17, 0, -17, 3.8)],
      ...braco(-1, 6, 10, -9), ...braco(1, 1, 10, -13),
      ...braco(1, 10, 17, -2), ...braco(-1, 11, 17, 0),
      gomo(-1.3, 16, -16), gomo(1.3, 16, -16),
      gomo(-10, 5, -8), gomo(10, 0, -12), gomo(17, 9, -1), gomo(-17, 10, 1),
      [elipse(0, 19.5, 15, 1.8)]                                       // chão
    ]);
  },
  sanfona(x, y) {
    const dobras = intervalo(0, 5).map(i => -9.5 + i * 3);
    const zigue = dobras.flatMap(px => [[px, -13], [px + 1.5, -16]]).concat([[8.5, -13]]);
    return montar(x, y, [
      [[...zigue, ...zigue.map(([px, py]) => [px, -py]).reverse()]],   // fole
      ...dobras.map(px => [caixa(px + 1.1, -12.5, .8, 25), BRANCO]),
      [caixa(-21, -17, 10.5, 34)],                                     // baixos
      ...[-11, -5.5, 0, 5.5, 11].flatMap(py => [-18, -13.5].map(px => [elipse(px, py, 1.3, 1.3), BRANCO])),
      [caixa(9.5, -17, 11.5, 34)],                                     // teclado
      [caixa(13.5, -15, 6, 30), BRANCO],
      ...intervalo(1, 6).map(i => [caixa(13.5, -15 + i * 30 / 7 - .3, 6, .6)]),
      ...[1, 2, 4, 5, 6].map(i => [caixa(13.5, -15 + i * 30 / 7 - 1.1, 3.4, 2.2)])
    ]);
  },
  boi(x, y) {
    const chifre = suavizar([[4, -12], [11, -12], [16, -15], [18, -21], [21.5, -16], [19.5, -9.5], [13, -6.5], [5, -6]]);
    const orelha = suavizar([[7, -5], [13, -6], [19, -3], [14, .5], [7, 0]]);
    const olho = elipse(4.6, -1, 1.5, 1.8), narina = elipse(2.6, 14.5, 1.1, 1.5);
    return montar(x, y, [
      [chifre], [espelhar(chifre)], [orelha], [espelhar(orelha)],
      [suavizar(simetrico([[2, -13], [7, -10], [9, -4], [8, 3], [6, 9], [7.5, 14], [5.5, 19.5], [2, 21]]))],
      [[[0, -9], [2.6, -3], [0, 5], [-2.6, -3]], BRANCO],              // mancha da testa
      [olho, BRANCO], [espelhar(olho), BRANCO],
      [elipse(0, 15, 5.6, 4.2), BRANCO], [narina], [espelhar(narina)]
    ]);
  },
  trevo(x, y) {
    const folha = suavizar(simetrico([[.4, -.8], [6, -6.5], [8.3, -11.5], [6.6, -16.4], [3, -17], [.3, -14.2]]));
    const nervura = barra(0, -4, 0, -10.5, .4);
    return montar(x, y - 3, [
      [suavizar([[-.8, 0], [.8, 0], [2.2, 12], [6, 22.5], [3.6, 23.5], [.4, 13]])],                 // cabo
      ...[45, 135, 225, 315].flatMap(g => [[girar(folha, g)], [girar(nervura, g), BRANCO]])
    ]);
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
