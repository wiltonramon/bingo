// Prévia: transforma as formas em SVG.

import {A4, PRETO, QUADRO} from '../configuracao.js';
import {cartelasDaFolha, desenharModelo, desenharNumeros} from '../desenho/cartela.js';

const escaparXML = t => t.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const SVG = {
  indio: f => `<image x="${f.x}" y="${f.y}" width="${1360 * f.escala}" height="${1780 * f.escala}" href="desenho_indio_vetorial.svg"/>`,
  texto: f => `<text x="${f.x}" y="${f.y}" font-size="${f.tam}" fill="${f.cor}" text-anchor="middle">${escaparXML(f.t)}</text>`,
  retangulo: f => `<rect x="${f.x}" y="${f.y}" width="${f.larg}" height="${f.alt}" fill="${f.cor}"/>`,
  poligono: f => `<polygon points="${f.pontos.join(' ')}" fill="${f.cor}"/>`,
  circulo: f => `<circle cx="${f.x}" cy="${f.y}" r="${f.raio}" fill="${f.cor}" stroke="${PRETO}" stroke-width="${f.traco}"/>`,
  linha: f => `<line x1="${f.x1}" y1="${f.y1}" x2="${f.x2}" y2="${f.y2}" stroke="${PRETO}" stroke-width="${f.traco}" stroke-linecap="square"/>`,
  imagem: f => `<image x="${f.x}" y="${f.y}" width="${f.larg}" height="${f.alt}" href="${f.dados.url}"/>`
};
const paraSVG = formas => formas.map(f => SVG[f.forma](f)).join('');

export function montarPrevia(cartelas, folha, regras, visual) {
  const modelo = paraSVG(desenharModelo(regras, visual));
  const corte = `<path d="M${QUADRO.larg} 0V${A4.alt}M0 ${QUADRO.alt}H${A4.larg}" stroke="#8c8c8c" stroke-width=".5" stroke-dasharray="4 4"/>`;
  const quadros = cartelasDaFolha(cartelas, folha).map(({cartela, numero, x, y}) =>
    `<g transform="translate(${x},${y})">${modelo}${paraSVG(desenharNumeros(cartela, numero, regras))}</g>`);
  return `<svg viewBox="0 0 ${A4.larg} ${A4.alt}" font-family="Helvetica,Arial,sans-serif" font-weight="700" role="img" aria-label="Prévia da folha A4">${corte}${quadros.join('')}</svg>`;
}
