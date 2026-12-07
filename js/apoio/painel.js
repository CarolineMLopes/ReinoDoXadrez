// Área “Material de Apoio ao Professor” na página da aula: só leitura na tela (sem PDF nem impressão).
import { h, icon } from '../core/dom.js';

export function apoioButtons(id, { showView = true } = {}) {
  return [
    showView && h('div', { class: 'cluster' },
      h('a', { class: 'btn petrol', href: `#/aulas/${id}/apoio` }, icon('screen'), 'Visualizar material')),
    h('p', { class: 'callout plain' }, 'Material para leitura no site; não é possível baixar nem imprimir.'),
  ];
}
