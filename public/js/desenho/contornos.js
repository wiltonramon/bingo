/*
  Contornos usados nos desenhos da casa do meio.
  Cada contorno é uma lista de pontos [x, y], em que (0, 0) é o centro da casa.
*/
import {intervalo} from '../utilitarios.js';

/** Ponto a `graus` do topo, no sentido horário. */
export function pontoNoCirculo(x, y, raio, graus) {
  const a = graus * Math.PI / 180;
  return [x + raio * Math.sin(a), y - raio * Math.cos(a)];
}

export const mover = (pontos, dx, dy) => pontos.map(([x, y]) => [x + dx, y + dy]);
export const girar = (pontos, graus) => {
  const s = Math.sin(graus * Math.PI / 180), c = Math.cos(graus * Math.PI / 180);
  return pontos.map(([x, y]) => [x * c - y * s, x * s + y * c]);
};
export const espelhar = pontos => pontos.map(([x, y]) => [-x, y]);
/** Fecha um contorno simétrico a partir da metade direita, de cima para baixo. */
export const simetrico = direita => [...direita, ...espelhar(direita).reverse()];

export const caixa = (x, y, larg, alt) => [[x, y], [x + larg, y], [x + larg, y + alt], [x, y + alt]];
export const elipse = (x, y, rx, ry) => intervalo(0, 23).map(i => {
  const [px, py] = pontoNoCirculo(0, 0, 1, i * 15);
  return [x + px * rx, y + py * ry];
});
export const estrela = (x, y, raio) => intervalo(0, 9).map(i => pontoNoCirculo(x, y, i % 2 ? raio * .4 : raio, i * 36));

/** Barra de pontas redondas, de (x1, y1) a (x2, y2). */
export function barra(x1, y1, x2, y2, raio) {
  const direcao = Math.atan2(x2 - x1, y1 - y2) * 180 / Math.PI;
  const ponta = (x, y, ini) => intervalo(0, 8).map(i => pontoNoCirculo(x, y, raio, ini + i * 22.5));
  return [...ponta(x2, y2, direcao - 90), ...ponta(x1, y1, direcao + 90)];
}

/** Curva suave e fechada que passa por todos os pontos (Catmull-Rom). */
export function suavizar(pontos, passos = 6) {
  const n = pontos.length;
  return pontos.flatMap((b, i) => {
    const a = pontos[(i + n - 1) % n], c = pontos[(i + 1) % n], d = pontos[(i + 2) % n];
    return intervalo(0, passos - 1).map(p => {
      const t = p / passos;
      return [0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t
        + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t ** 2
        + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3));
    });
  });
}
