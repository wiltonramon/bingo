/*
  PDF: transforma as formas em um arquivo PDF 1.4, sem biblioteca.
  No PDF o y cresce para cima; por isso as formas usam QUADRO.alt - y.
*/
import {INDIO_PDF} from './indio.js';
import {A4, QUADRO} from '../configuracao.js';
import {cartelasDaFolha, desenharModelo, desenharNumeros, totalDeFolhas} from '../desenho/cartela.js';
import {larguraTexto} from '../desenho/fonte.js';
import {canaisRGB, intervalo} from '../utilitarios.js';

const pts = (...ns) => ns.map(n => String(+n.toFixed(2))).join(' ');
const inverter = y => QUADRO.alt - y;
const preencher = cor => pts(...canaisRGB(cor).map(v => v / 255)) + ' rg';
const escaparPDF = t => t.replace(/[\\()]/g, '\\$&');

function curvasDoCirculo(x, y, r) {         // 4 curvas de Bézier
  const k = r * .5523;
  return `${pts(x + r, y)} m ${pts(x + r, y + k, x + k, y + r, x, y + r)} c ${pts(x - k, y + r, x - r, y + k, x - r, y)} c ` +
    `${pts(x - r, y - k, x - k, y - r, x, y - r)} c ${pts(x + k, y - r, x + r, y - k, x + r, y)} c h`;
}
const PDF = {
  indio: f => {
    const escala = f.escala.toFixed(8);
    return `q ${escala} 0 0 ${escala} ${pts(f.x, inverter(f.y + 1780 * f.escala))} cm 0 0 1360 1780 re W n ${INDIO_PDF} Q`;
  },
  texto: f => `BT ${preencher(f.cor)} /F ${pts(f.tam)} Tf ${pts(f.x - larguraTexto(f.t, f.tam) / 2, inverter(f.y))} Td (${escaparPDF(f.t)}) Tj ET`,
  retangulo: f => `${preencher(f.cor)} ${pts(f.x, inverter(f.y + f.alt), f.larg, f.alt)} re f`,
  poligono: f => `${preencher(f.cor)} ${f.pontos.map(([x, y], i) => `${pts(x, inverter(y))} ${i ? 'l' : 'm'}`).join(' ')} h f`,
  circulo: f => `${preencher(f.cor)} ${f.traco} w ${curvasDoCirculo(f.x, inverter(f.y), f.raio)} B`,
  linha: f => `${f.traco} w ${pts(f.x1, inverter(f.y1))} m ${pts(f.x2, inverter(f.y2))} l S`,
  imagem: f => `q ${pts(f.larg)} 0 0 ${pts(f.alt)} ${pts(f.x, inverter(f.y + f.alt))} cm /I Do Q`
};
const paraPDF = formas => formas.map(f => PDF[f.forma](f)).join('\n');

/** Guarda os objetos do PDF e monta o arquivo com o índice (xref) no final. */
class EscritorPDF {
  partes = [];
  tamanho = 0;
  posicoes = [];                            // número do objeto -> posição no arquivo

  constructor() { this.escrever('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'); }
  escrever(s) { this.partes.push(s); this.tamanho += s.length; }
  objeto(n, conteudo) {
    this.posicoes[n] = this.tamanho;
    this.escrever(`${n} 0 obj\n${conteudo}\nendobj\n`);
  }
  fluxo(n, dados, atributos = '') {
    this.objeto(n, `<<${atributos}/Length ${dados.length}>>\nstream\n${dados}\nendstream`);
  }
  finalizar() {
    const inicio = this.tamanho, total = this.posicoes.length;
    const indice = this.posicoes.slice(1).map(p => `${String(p).padStart(10, '0')} 00000 n \n`).join('');
    this.escrever(`xref\n0 ${total}\n0000000000 65535 f \n${indice}`);
    this.escrever(`trailer\n<</Size ${total}/Root 1 0 R>>\nstartxref\n${inicio}\n%%EOF`);
    const bytes = new Uint8Array(this.tamanho);   // cada caractere vale um byte
    let k = 0;
    for (const s of this.partes) for (let i = 0; i < s.length; i++) bytes[k++] = s.charCodeAt(i);
    return new Blob([bytes], {type: 'application/pdf'});
  }
}

export function montarPDF(cartelas, regras, visual) {
  const CATALOGO = 1, PAGINAS = 2, FONTE = 3, MODELO = 4, IMAGEM = 5;     // números dos objetos
  const modelo = desenharModelo(regras, visual), foto = modelo.find(f => f.forma === 'imagem')?.dados;
  const primeira = foto ? IMAGEM + 1 : IMAGEM;
  const objPagina = folha => primeira + 2 * folha, objConteudo = folha => objPagina(folha) + 1;
  const recursoFonte = `/Font<</F ${FONTE} 0 R>>`;
  const folhas = intervalo(0, totalDeFolhas(cartelas) - 1);
  const corte = `q .5 w .55 G [4 4] 0 d ${pts(QUADRO.larg, 0)} m ${pts(QUADRO.larg, A4.alt)} l S ${pts(0, QUADRO.alt)} m ${pts(A4.larg, QUADRO.alt)} l S Q\n`;

  const pdf = new EscritorPDF();
  pdf.objeto(CATALOGO, `<</Type/Catalog/Pages ${PAGINAS} 0 R/ViewerPreferences<</PrintScaling/None>>>>`);
  pdf.objeto(PAGINAS, `<</Type/Pages/Count ${folhas.length}/Kids[${folhas.map(p => `${objPagina(p)} 0 R`).join(' ')}]>>`);
  pdf.objeto(FONTE, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>');
  // O modelo é gravado uma vez e reaproveitado em todas as cartelas, o que mantém o arquivo leve.
  pdf.fluxo(MODELO, '2 J\n' + paraPDF(modelo),
    `/Type/XObject/Subtype/Form/BBox[0 0 ${pts(QUADRO.larg, QUADRO.alt)}]/Resources<<${recursoFonte}${foto ? `/XObject<</I ${IMAGEM} 0 R>>` : ''}>>`);
  if (foto) pdf.fluxo(IMAGEM, atob(foto.url.split(',')[1]),
    `/Type/XObject/Subtype/Image/Width ${foto.largura}/Height ${foto.altura}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode`);

  for (const p of folhas) {
    const quadros = cartelasDaFolha(cartelas, p).map(({cartela, numero, x, y}) =>
      `q 1 0 0 1 ${pts(x, inverter(y))} cm /M Do\n${paraPDF(desenharNumeros(cartela, numero, regras))}\nQ`);
    pdf.objeto(objPagina(p), `<</Type/Page/Parent ${PAGINAS} 0 R/MediaBox[0 0 ${A4.larg} ${A4.alt}]/Resources<<${recursoFonte}/XObject<</M ${MODELO} 0 R>>>>/Contents ${objConteudo(p)} 0 R>>`);
    pdf.fluxo(objConteudo(p), corte + quadros.join('\n'));
  }
  return pdf.finalizar();
}
