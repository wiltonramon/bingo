// Limites, medidas e cores usados no sistema inteiro.

export const LETRAS = [...'BINGO'];
export const LADO = 5;                             // a cartela tem 5 colunas e 5 linhas
export const CENTRO = 2;                           // índice da coluna e da linha do meio
export const LIMITES = {total: {min: 25, max: 999}, qtd: {min: 1, max: 10000}};
export const TENTATIVAS_EQUILIBRIO = 20;           // cartelas repetidas seguidas antes de sortear sem equilíbrio
export const ESPERA_DIGITACAO = 250;               // milissegundos

// Medidas em pontos (1 pt = 1/72 pol.). Cada cartela ocupa um quarto da folha.
export const A4 = {larg: 595.28, alt: 841.89};
export const FOLHA = {colunas: 2, linhas: 2};
export const POR_FOLHA = FOLHA.colunas * FOLHA.linhas;
export const QUADRO = {larg: A4.larg / FOLHA.colunas, alt: A4.alt / FOLHA.linhas};
export const CASA = 50;                            // lado de cada casa da tabela
export const TABELA = {x: (QUADRO.larg - LADO * CASA) / 2, y: 66, larg: LADO * CASA, alt: (LADO + 1) * CASA};
export const TRACO = {fino: .8, grosso: 1.8};

/** Lado do desenho do índio, que é quadrado e já tem margem própria; a casa mede 50. */
export const LADO_IMAGEM = 49;

export const PRETO = '#000000', BRANCO = '#ffffff';
