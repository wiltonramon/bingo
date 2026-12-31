// Funções pequenas usadas em vários módulos.

export const $ = id => document.getElementById(id);
export const intervalo = (ini, fim) => Array.from({length: fim - ini + 1}, (_, i) => ini + i);
export const crescente = (a, b) => a - b;          // sem isto, sort() compara como texto (12 antes de 3)
export const milhar = n => n.toLocaleString('pt-BR');
export const canaisRGB = cor => [1, 3, 5].map(i => parseInt(cor.slice(i, i + 2), 16));   // '#rrggbb' -> [r, g, b]
