/*
  Converte public/indigena-cocar.svg em comandos PDF e grava public/js/saida/indio.js.
  Rode "npm run gerar-indio" sempre que trocar o SVG.
  O SVG deve ter viewBox "0 0 1024 1024" e só caminhos preenchidos, com comandos M, L, C e Z.
*/
import {readFileSync, writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

const ORIGEM = new URL('../public/indigena-cocar.svg', import.meta.url);
const DESTINO = new URL('../public/js/saida/indio.js', import.meta.url);
const LADO = 1024;
const COMANDOS = {M: ['m', 2], L: ['l', 2], C: ['c', 6], Z: ['h', 0]};    // SVG -> [PDF, quantidade de números]

function converterCaminho(d) {
  return [...d.matchAll(/([A-Za-z])([^A-Za-z]*)/g)].map(([, letra, resto]) => {
    if (!COMANDOS[letra]) throw new Error(`Comando "${letra}" não é aceito; use só M, L, C e Z.`);
    const [comando, quantos] = COMANDOS[letra], nums = resto.match(/-?[\d.]+/g) ?? [];
    if (nums.length !== quantos) throw new Error(`O comando "${letra}" deve ter ${quantos} números.`);
    // No PDF o y cresce para cima.
    return [...nums.map((n, i) => +(i % 2 ? LADO - n : +n).toFixed(1)), comando].join(' ');
  }).join('\n');
}
function converterCor(hex) {
  const [r, g, b] = hex.slice(1).match(hex.length === 4 ? /./g : /../g).map(c => parseInt(c.length === 1 ? c + c : c, 16) / 255);
  return `${+r.toFixed(3)} ${+g.toFixed(3)} ${+b.toFixed(3)} rg`;
}

export function gerar() {
  const svg = readFileSync(ORIGEM, 'utf8');
  if (!svg.includes(`viewBox="0 0 ${LADO} ${LADO}"`)) throw new Error(`O viewBox deve ser "0 0 ${LADO} ${LADO}".`);
  const partes = [...svg.matchAll(/<path\b[^>]*>/g)].map(([tag]) => {
    const atributo = nome => tag.match(new RegExp(`\\s${nome}="([^"]*)"`))?.[1];
    const preencher = atributo('fill-rule') === 'evenodd' ? 'f*' : 'f';
    return `${converterCor(atributo('fill') ?? '#000')}\n${converterCaminho(atributo('d'))}\n${preencher}`;
  });
  return `// Arquivo gerado por ferramentas/gerar-indio.js a partir de indigena-cocar.svg. Não edite à mão.\n` +
    `export const INDIO_LADO = ${LADO};\nexport const INDIO_PDF = \`${partes.join('\n')}\`;\n`;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) writeFileSync(DESTINO, gerar());
