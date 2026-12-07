// Escolha da categoria (Iniciantes, Intermediários), lembrada neste aparelho.
import { h } from '../core/dom.js';
import { levels } from '../content/levels.js';
import { store } from '../core/store.js';
import { rerender } from '../router.js';

const ready = () => levels.filter(y => y.aulas);

export const currentYear = () => ready().find(y => y.id === store.settings.year) ?? ready()[0];

export function yearTabs() {
  const now = currentYear();
  return h('div', { class: 'pick-group', role: 'group', 'aria-label': 'Escolha a categoria' }, ready().map(y =>
    h('button', { type: 'button', class: 'pick', 'aria-pressed': y === now ? 'true' : 'false', onclick: () => { store.setSetting('year', y.id); rerender(); } },
      h('strong', {}, y.title), h('small', {}, `${y.aulas.length} aulas`))));
}
