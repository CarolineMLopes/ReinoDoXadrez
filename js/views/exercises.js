// Aba Perguntas: as perguntas dos slides das aulas, para projetar de novo com a turma.
// Montada com os componentes do design system (css/ds.css).
import { h, icon } from '../core/dom.js';
import { KINDS } from '../content/levels.js';
import { splitLesson } from '../core/lesson.js';
import { pieceEl } from '../components/pieces.js';
import { currentYear, yearTabs } from '../components/yeartabs.js';
import { categoriaLiberada, etiquetaPlano } from '../core/planos.js';

export function exercisesView() {
  const y = currentYear();
  const total = y.modules.flatMap(m => m.lessons).reduce((n, l) => n + splitLesson(l).questions.length, 0);
  return h('div', { class: 'wrap enter stack' },
    h('div', { class: 'page-header' }, h('div', {}, h('h1', {}, 'Perguntas'),
      h('p', {}, 'As perguntas que aparecem nos slides das aulas, sem as telas de explicação. Escolha um assunto para refazer com a turma.'))),
    yearTabs(),
    h('section', { class: 'panel' },
      h('div', { class: 'section-head' }, h('h2', {}, y.title), h('p', {}, `${y.resumo} ${total} perguntas ao todo.`)),
      y.modules.map(m => h('section', { class: 'stack sm', style: `--accent:${m.color}` },
        h('h3', { class: 'group-title' }, m.title),
        h('div', { class: 'grid-auto', style: '--min: 260px; --gap: var(--sp-3)' }, m.lessons.map(l =>
          h('a', { class: 'card card-link card-row', href: `#/projetar/${y.id}/${m.id}/${l.id}` },
            h('span', { class: 'card-icon' }, l.piece ? pieceEl(l.piece) : icon(KINDS[l.kind].icon)),
            h('span', { class: 'stack', style: '--gap: 2px' }, h('strong', {}, l.title), h('small', { class: 'muted' }, `${splitLesson(l).questions.length} perguntas`), !categoriaLiberada(y.id) && etiquetaPlano('essencial')),
            h('span', { class: 'card-go' }, icon('screen')))))))));
}
