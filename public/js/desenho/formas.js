/*
  Formas simples que a prévia (SVG) e o PDF sabem desenhar.
  A origem é o canto superior esquerdo do quadro da cartela, com y para baixo.
  Para criar uma forma nova, acrescente-a aqui, em saida/svg.js e em saida/pdf.js.
*/
import {PRETO} from '../configuracao.js';

export const texto = (t, x, y, tam, cor = PRETO) => ({forma: 'texto', t, x, y, tam, cor});   // x é o centro
export const retangulo = (x, y, larg, alt, cor) => ({forma: 'retangulo', x, y, larg, alt, cor});
export const poligono = (pontos, cor = PRETO) => ({forma: 'poligono', pontos, cor});
export const circulo = (x, y, raio, traco, cor) => ({forma: 'circulo', x, y, raio, traco, cor});
export const linha = (x1, y1, x2, y2, traco) => ({forma: 'linha', x1, y1, x2, y2, traco});

/** dados = {url, largura, altura}: JPEG em data URL e seu tamanho em pixels. */
export const imagem = (x, y, larg, alt, dados) => ({forma: 'imagem', x, y, larg, alt, dados});
