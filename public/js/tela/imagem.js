/*
  Imagem escolhida para a casa do meio.
  Ela é convertida para JPEG e guardada só neste navegador; nada é enviado à internet.
*/
import {$} from '../utilitarios.js';

const CHAVE = 'bingo.imagemMeio';
const LADO_MAXIMO = 600;                    // pixels; cerca de 1000 dpi no tamanho impresso
const TAMANHO_MAXIMO = 10 * 1024 * 1024;    // bytes
const URL_VALIDA = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/;

let atual = ler();

export const imagemEscolhida = () => atual;

function ler() {
  try {
    const d = JSON.parse(localStorage.getItem(CHAVE));
    return d && URL_VALIDA.test(d.url) && d.largura > 0 && d.altura > 0
      ? {url: d.url, largura: Number(d.largura), altura: Number(d.altura)} : null;
  } catch { return null; }
}
function guardar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(atual)); } catch { /* sem armazenamento, vale só até fechar a página */ }
}

/** Converte SVG, PNG, JPG ou WebP em JPEG com fundo branco. */
async function converter(arquivo) {
  const url = URL.createObjectURL(arquivo);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const w = img.naturalWidth || LADO_MAXIMO, h = img.naturalHeight || LADO_MAXIMO;   // SVG pode não ter tamanho
    const escala = LADO_MAXIMO / Math.max(w, h), tela = document.createElement('canvas');
    tela.width = Math.max(1, Math.round(w * escala));
    tela.height = Math.max(1, Math.round(h * escala));
    const ctx = tela.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, tela.width, tela.height);
    ctx.drawImage(img, 0, 0, tela.width, tela.height);
    return {url: tela.toDataURL('image/jpeg', .92), largura: tela.width, altura: tela.height};
  } finally { URL.revokeObjectURL(url); }
}

/** Mostra o campo de arquivo só quando a opção "Minha imagem" está em uso. */
export function atualizarCampoImagem(emUso) {
  $('campoImagem').hidden = !emUso;
  $('estadoImagem').textContent = atual
    ? 'Imagem pronta. Ela fica guardada só neste navegador.'
    : 'Escolha um arquivo SVG, PNG, JPG ou WebP de até 10 MB.';
}

/** Liga o campo de arquivo; `aoMudar` é chamada quando a imagem muda. */
export function ligarCampoImagem(aoMudar) {
  $('arquivoImagem').addEventListener('change', async e => {
    const [arquivo] = e.target.files;
    e.target.value = '';                    // permite escolher o mesmo arquivo de novo
    if (!arquivo) return;
    if (arquivo.size > TAMANHO_MAXIMO) { $('estadoImagem').textContent = 'A imagem passa de 10 MB. Escolha uma menor.'; return; }
    try {
      atual = await converter(arquivo);
    } catch {
      $('estadoImagem').textContent = 'Não foi possível abrir este arquivo como imagem.';
      return;
    }
    guardar();
    aoMudar();
  });
}
