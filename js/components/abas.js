import { h } from '../core/dom.js';

// Jogar contra o computador (IA) e Aberturas não fazem parte da apostila: ficam marcados como complementares.
const TABULEIRO = [
  ['tabuleiro', 'Tabuleiro livre'],
  ['tabuleiro/computador', 'Jogar contra o computador (complementar)'],
  ['tabuleiro/aberturas', 'Aberturas (complementar)'],
];

/** Abas internas da página Tabuleiro. */
export const abasTabuleiro = here => h('nav', { class: 'cluster', 'aria-label': 'Seções do tabuleiro' },
  TABULEIRO.map(([href, label]) => h('a', { class: 'tool', href: `#/${href}`, 'aria-current': href === here ? 'page' : null, 'aria-pressed': String(href === here) }, label)));
