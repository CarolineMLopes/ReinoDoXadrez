// Folha de anotação de partidas: A5, 60 lances (nº, brancas, pretas) e resultado.
// Na impressão, duas folhas A5 saem lado a lado em uma folha A4 deitada, com linha de corte no meio.
import { h, icon } from '../core/dom.js';
import { turmas } from '../core/turmas.js';
import { serieName } from '../core/series.js';
import { rodapeFolha } from '../materiais/papel.js';

const LANCES = 60;
const COLS = 2; // dois blocos de 30 lances lado a lado

const line = (label, value = '') => h('div', { class: 'an-field' }, h('span', {}, label), h('span', { class: 'an-fill' }, value));

function sheet({ turma, escola }) {
  const per = LANCES / COLS;
  return h('section', { class: 'paper an-paper' },
    h('h2', { class: 'an-title' }, 'Folha de anotação de partida'),
    h('div', { class: 'an-head' },
      line('Jogador de brancas:'), line('Jogador de pretas:'),
      line('Escola:', escola), line('Turma:', turma),
      line('Data:'), line('Rodada / mesa:')),
    h('div', { class: 'an-grid' }, Array.from({ length: COLS }, (_, c) =>
      h('table', { class: 'an-table' },
        h('thead', {}, h('tr', {}, h('th', {}, 'Nº'), h('th', {}, 'Brancas'), h('th', {}, 'Pretas'))),
        h('tbody', {}, Array.from({ length: per }, (_, i) =>
          h('tr', {}, h('td', {}, String(c * per + i + 1)), h('td'), h('td'))))))),
    h('div', { class: 'an-foot' },
      h('span', { class: 'an-res-label' }, 'Resultado da partida:'),
      ['Vitória das brancas (1-0)', 'Empate (½-½)', 'Vitória das pretas (0-1)'].map(r => h('span', { class: 'an-res' }, h('i'), r)),
      h('div', { class: 'an-signs' }, line('Assinatura das brancas:'), line('Assinatura das pretas:'))),
    rodapeFolha('an-marca'));
}

export function anotacaoView({ turma } = {}) {
  const list = turmas.all();
  const from = turma ? turmas.get(turma) : null;
  if (turma && !from) return null;
  const turmaSel = h('select', {}, h('option', { value: '' }, 'Deixar em branco'),
    list.map(t => h('option', { value: t.id, selected: t.id === from?.id }, t.serie ? `${t.name} (${serieName(t.serie)})` : t.name)));
  const escola = h('input', { type: 'text', maxlength: 60, placeholder: 'Deixe vazio para escrever à mão', autocomplete: 'organization' });
  const copies = h('input', { type: 'number', min: 1, max: 40, value: 1 });
  const holder = h('div');
  const draw = () => {
    const t = list.find(x => x.id === turmaSel.value);
    const n = Math.min(40, Math.max(1, Number(copies.value) || 1));
    const one = () => sheet({ turma: t ? t.name : '', escola: escola.value.trim() });
    // cada folha A4 leva duas folhas A5 iguais
    holder.replaceChildren(...Array.from({ length: n }, () => h('div', { class: 'an-a4' }, one(), one())));
  };
  [turmaSel, escola, copies].forEach(el => el.addEventListener('input', draw));
  draw();
  // montada com os componentes do design system (css/ds.css); na impressão só sai a folha
  return h('div', { class: 'wrap enter stack' },
    h('a', { class: 'back no-print', href: from ? `#/atividades/${from.id}` : '#/atividades' }, icon('back'), from ? from.name : 'Atividades'),
    h('div', { class: 'page-header no-print' }, h('div', {}, h('h1', {}, 'Folha de anotação de partidas'),
      h('p', {}, 'Folha A5 com 60 lances, para os alunos anotarem as partidas. Cada folha A4 sai com 2 cópias lado a lado: é só cortar na linha tracejada. Escola e turma podem sair preenchidas ou em branco.'))),
    h('section', { class: 'panel no-print' },
      h('div', { class: 'grid-auto', style: '--min: 200px; --gap: var(--sp-3) var(--sp-4)' },
        h('label', { class: 'field' }, 'Turma', turmaSel),
        h('label', { class: 'field' }, 'Escola', escola),
        h('label', { class: 'field' }, 'Folhas A4 (2 cópias em cada)', copies)),
      h('div', { class: 'cluster end' }, h('button', { class: 'btn', type: 'button', onclick: () => window.print() }, icon('print'), 'Imprimir'))),
    holder);
}
