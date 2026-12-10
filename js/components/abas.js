import { h, icon } from '../core/dom.js';
import { temPlano } from '../core/planos.js';

// Jogar contra o computador (IA) e Aberturas não fazem parte da apostila: ficam marcados como complementares.
// Aberturas é do plano Essencial: no Gratuito a aba mostra um cadeado.
const TABULEIRO = [
  ['tabuleiro', 'Tabuleiro livre'],
  ['tabuleiro/computador', 'Jogar contra o computador (complementar)'],
  ['tabuleiro/aberturas', 'Aberturas (complementar)', 'essencial'],
];

/** Abas internas da página Tabuleiro. */
export const abasTabuleiro = here => h('nav', { class: 'cluster', 'aria-label': 'Seções do tabuleiro' },
  TABULEIRO.map(([href, label, min]) => h('a', { class: 'tool', href: `#/${href}`, 'aria-current': href === here ? 'page' : null, 'aria-pressed': String(href === here) },
    min && !temPlano(min) && icon('lock'), label)));
