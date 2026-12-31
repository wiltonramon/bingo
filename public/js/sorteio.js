// Sorteio das cartelas. Não depende da tela.

import {CENTRO, LADO, LETRAS, TENTATIVAS_EQUILIBRIO} from './configuracao.js';
import {crescente, intervalo} from './utilitarios.js';

/*
  Uma cartela é uma lista de 5 colunas; cada coluna, uma lista de 5 valores.
  A casa do meio livre é representada por null.

  regras = {total, qtd, modo: 'faixa' | 'livre', meioLivre, equilibrar}
*/

/** Inteiro de 0 a n-1, com a mesma chance para todos. */
function aleatorio(n) {
  const limite = Math.floor(2 ** 32 / n) * n, b = new Uint32Array(1);
  do crypto.getRandomValues(b); while (b[0] >= limite);
  return b[0] % n;
}

/** Sorteia k itens diferentes da lista (Fisher-Yates). Com k = tamanho, embaralha. */
function sortear(lista, k = lista.length) {
  const a = lista.slice();
  for (let i = 0; i < k; i++) {
    const j = i + aleatorio(a.length - i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, k);
}

/** Sorteia k itens começando pelos menos usados; o empate é decidido por sorteio. */
function sortearMenosUsados(lista, k, usos) {
  const grupos = new Map();                 // quantidade de usos -> números
  for (const v of lista) {
    if (!grupos.has(usos[v])) grupos.set(usos[v], []);
    grupos.get(usos[v]).push(v);
  }
  const escolhidos = [];
  for (const u of [...grupos.keys()].sort(crescente)) {
    const grupo = grupos.get(u);
    escolhidos.push(...sortear(grupo, Math.min(grupo.length, k - escolhidos.length)));
    if (escolhidos.length === k) break;
  }
  return sortear(escolhidos);               // sem isto, os menos usados cairiam sempre nas primeiras colunas
}

/** Divide 1..total em 5 faixas quase iguais: [[início, fim], ...]. */
export function faixas(total) {
  const base = Math.floor(total / LADO), sobra = total % LADO;
  let ini = 1;
  return LETRAS.map((_, i) => {
    const fim = ini + base + (i < sobra ? 1 : 0) - 1, faixa = [ini, fim];
    ini = fim + 1;
    return faixa;
  });
}

/** Quantos números cada coluna recebe: com o meio livre, a coluna N recebe um a menos. */
const numerosPorColuna = meioLivre => LETRAS.map((_, i) => meioLivre && i === CENTRO ? LADO - 1 : LADO);
const numerosPorCartela = meioLivre => LADO * LADO - (meioLivre ? 1 : 0);

/** Cria uma cartela. Se receber `usos`, dá preferência aos números menos usados. */
export function novaCartela({total, modo, meioLivre}, usos) {
  const tirar = (lista, k) => usos ? sortearMenosUsados(lista, k, usos) : sortear(lista, k);
  const quantos = numerosPorColuna(meioLivre);
  let colunas;
  if (modo === 'faixa') {
    colunas = faixas(total).map(([a, b], i) => tirar(intervalo(a, b), quantos[i]));
  } else {
    const nums = tirar(intervalo(1, total), numerosPorCartela(meioLivre));
    colunas = quantos.map(n => nums.splice(0, n));
  }
  colunas.forEach(c => c.sort(crescente));
  if (meioLivre) colunas[CENTRO].splice(CENTRO, 0, null);
  return colunas;
}

/** Cria todas as cartelas, sem repetir. Devolve também quantas vezes cada número foi usado. */
export function gerarLote(regras) {
  const {total, qtd, equilibrar} = regras;
  const cartelas = [], vistas = new Set(), usos = Array(total + 1).fill(0);
  let repetidas = 0;
  while (cartelas.length < qtd) {
    // Perto do máximo de combinações, o equilíbrio pode só produzir repetidas; aí sorteia livremente.
    const comEquilibrio = equilibrar && repetidas < TENTATIVAS_EQUILIBRIO;
    const cartela = novaCartela(regras, comEquilibrio ? usos : null);
    const nums = cartela.flat().filter(v => v !== null).sort(crescente), chave = nums.join();
    if (vistas.has(chave)) { repetidas++; continue; }
    repetidas = 0;
    vistas.add(chave);
    cartelas.push(cartela);
    for (const v of nums) usos[v]++;
  }
  // O equilíbrio deixa cartelas seguidas complementares; embaralhar desfaz esse padrão.
  return {cartelas: equilibrar ? sortear(cartelas) : cartelas, usos};
}

/** Combinações de n elementos, k a k. */
function combinacoes(n, k) {
  let r = 1;
  for (let i = 1; i <= k; i++) r = r * (n - k + i) / i;
  return Math.round(r);
}

/** Quantas cartelas diferentes existem com estas regras. */
export function maximoDeCartelas({total, modo, meioLivre}) {
  if (modo === 'livre') return combinacoes(total, numerosPorCartela(meioLivre));
  const quantos = numerosPorColuna(meioLivre);
  return faixas(total).reduce((p, [a, b], i) => p * combinacoes(b - a + 1, quantos[i]), 1);
}
