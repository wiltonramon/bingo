// Ponto de entrada: reage aos cliques e mantém a tela atualizada.

import {ESPERA_DIGITACAO, LIMITES, POR_FOLHA} from './configuracao.js';
import {totalDeFolhas} from './desenho/cartela.js';
import {montarPDF} from './saida/pdf.js';
import {montarPrevia} from './saida/svg.js';
import {gerarLote} from './sorteio.js';
import {dentroDoLimite, lerRegras, lerVisual, textoDoLimite, validar} from './tela/campos.js';
import {atualizarCampoImagem, ligarCampoImagem} from './tela/imagem.js';
import {porLetra, resumoFolhas, resumoFrequencia} from './tela/resumos.js';
import {$} from './utilitarios.js';

let lote = {cartelas: [], usos: []};        // último sorteio
let folhaAtual = 0;
let sorteioPendente = null;                 // temporizador que espera a digitação terminar

function mostrarMensagem(msg, erro = false) {
  $('msg').textContent = msg;
  $('msg').className = erro ? 'erro' : '';
}

/** Redesenha a prévia sem sortear de novo. */
function mostrarPrevia() {
  const visual = lerVisual(), ultima = totalDeFolhas(lote.cartelas) - 1;
  folhaAtual = Math.max(0, Math.min(folhaAtual, ultima));
  $('pag').textContent = ultima < 0 ? 'Sem prévia' : `Folha ${folhaAtual + 1} de ${ultima + 1}`;
  $('ant').disabled = folhaAtual <= 0;
  $('prox').disabled = folhaAtual >= ultima;
  $('folha').innerHTML = montarPrevia(lote.cartelas, folhaAtual, lerRegras(), visual);
  atualizarCampoImagem(!$('icone').disabled && visual.icone === 'imagem');
}

/** Valida os campos, sorteia tudo outra vez e atualiza a tela. */
function sortearTudo() {
  clearTimeout(sorteioPendente);
  sorteioPendente = null;
  const regras = lerRegras(), erro = validar(regras);
  lote = erro ? {cartelas: [], usos: []} : gerarLote(regras);
  folhaAtual = 0;

  mostrarMensagem(erro, !!erro);
  for (const id of ['baixar', 'abrir', 'novo']) $(id).disabled = !!erro;
  $('icone').disabled = !regras.meioLivre;
  $('folhas').textContent = erro ? `${POR_FOLHA} cartelas por folha A4.` : resumoFolhas(regras.qtd);
  $('freq').textContent = erro ? '' : resumoFrequencia(lote.usos, regras);
  if (dentroDoLimite(regras.total, LIMITES.total)) $('faixas').textContent = porLetra(regras.total, (a, b) => `${a}–${b}`);
  mostrarPrevia();
}
function sortearDepois() {
  clearTimeout(sorteioPendente);
  sorteioPendente = setTimeout(sortearTudo, ESPERA_DIGITACAO);
}
function mudarFolha(passo) {
  folhaAtual += passo;
  mostrarPrevia();
}

/** Endereço do PDF com as cartelas da prévia, ou null se os campos tiverem erro. */
function criarEnderecoPDF() {
  if (sorteioPendente) sortearTudo();       // clicou antes de a digitação ser processada
  if (!lote.cartelas.length) return null;
  return URL.createObjectURL(montarPDF(lote.cartelas, lerRegras(), lerVisual()));
}
function baixarPDF() {
  const url = criarEnderecoPDF();
  if (!url) return;
  const link = document.createElement('a');
  link.href = url;
  link.download = `cartelas-bingo-${lote.cartelas.length}.pdf`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  mostrarMensagem(`PDF gerado com ${lote.cartelas.length} cartela(s).`);
}
function abrirPDF() {
  const url = criarEnderecoPDF();
  if (!url || window.open(url, '_blank')) return;    // o endereço continua válido enquanto a aba usar o PDF
  URL.revokeObjectURL(url);
  mostrarMensagem('O navegador bloqueou a nova aba. Use "Baixar PDF".', true);
}

function iniciar() {
  for (const [id, {min, max}] of Object.entries(LIMITES)) Object.assign($(id), {min, max});
  $('limiteTotal').textContent = textoDoLimite(LIMITES.total);

  const ligar = (ids, evento, acao) => ids.forEach(id => $(id).addEventListener(evento, acao));
  ligar(['total', 'qtd'], 'input', sortearDepois);
  ligar(['faixa', 'livre', 'meio', 'equil'], 'change', sortearTudo);
  ligar(['titulo', 'rodape', 'cor', 'icone'], 'input', mostrarPrevia);
  ligarCampoImagem(mostrarPrevia);
  ligar(['novo'], 'click', sortearTudo);
  ligar(['abrir'], 'click', abrirPDF);
  ligar(['ant'], 'click', () => mudarFolha(-1));
  ligar(['prox'], 'click', () => mudarFolha(1));
  ligar(['f'], 'submit', e => { e.preventDefault(); baixarPDF(); });
  document.querySelectorAll('[data-total]').forEach(b => b.addEventListener('click', () => {
    $('total').value = b.dataset.total;
    sortearTudo();
  }));
  sortearTudo();
}
iniciar();
