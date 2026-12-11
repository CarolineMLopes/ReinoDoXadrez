// Material de apoio do professor: só leitura na tela.
import { h, icon, rich } from '../core/dom.js';
import { diagram } from '../components/diagram.js';
import { montarApostila } from '../apoio/montar.js';
import { apoioButtons } from '../apoio/painel.js';
import { sumarioAtivo } from '../components/sumario-ativo.js';

const cells = (tag, row) => row.map(c => h(tag, {}, rich(c)));
const tableEl = (head, rows) => h('div', { class: 'table-scroll' }, h('table', { class: 'table' },
  head && h('thead', {}, h('tr', {}, cells('th', head))),
  h('tbody', {}, rows.map(r => h('tr', {}, head ? cells('td', r) : [h('th', { scope: 'row' }, r[0]), h('td', {}, rich(r[1]))])))));

// tom das caixas → variações do callout do design system (amarelo = ajustes/dicas da aula)
const TOM = { rule: '', info: ' plain', plain: ' plain', mine: ' tip', warn: ' danger' };

const BLOCK = {
  p: b => h('p', {}, rich(b.text)),
  h: b => h('h3', {}, b.text),
  h4: b => h('h4', {}, b.text),
  ul: b => h('ul', { class: 't-bullets' }, b.items.map(x => h('li', {}, h('span', {}, rich(x))))),
  box: b => h('div', { class: `callout ap-callout${TOM[b.tone] ?? ''}` }, h('h4', {}, b.title), b.items.length > 1 ? h('ul', { class: 't-bullets' }, b.items.map(x => h('li', {}, rich(x)))) : h('p', {}, rich(b.items[0]))),
  table: b => tableEl(b.head, b.rows),
  gl: b => h('dl', { class: 'ap-gloss' }, b.rows.map(([t, d]) => [h('dt', {}, t), h('dd', {}, d)])),
  dia: b => h('div', { class: 'ap-figs' }, b.items.map(f => h('figure', { class: f.ok === true ? 'ok' : f.ok === false ? 'no' : '' },
    f.title && h('strong', {}, f.title),
    diagram(f.fen, Object.fromEntries(Object.entries(f.opts).filter(([, v]) => v))),
    f.text && h('figcaption', {}, rich(f.text))))),
};

export function apoioView({ aula: id }) {
  const doc = montarApostila(id);
  if (!doc) return null;
  const jump = n => () => document.getElementById(`ap-${n}`).scrollIntoView({ behavior: 'smooth' });
  const page = h('article', { class: 'wrap ap enter' },
    h('a', { class: 'back no-print', href: '#/' }, icon('back'), 'Todas as aulas'),
    h('header', { class: 'page-header' }, h('div', {}, h('h1', {}, doc.title), h('p', {}, `Material de apoio ao professor. ${doc.subtitle}.`))),
    h('div', { class: 'no-print' }, apoioButtons(id, { showView: false })),
    h('nav', { class: 'panel apo-sumario no-print', 'aria-label': 'Seções' },
      h('h2', { class: 'group-title' }, 'Seções'),
      h('div', { class: 'cluster' }, doc.sections.map(s => h('button', { class: 'tool', type: 'button', 'data-alvo': `ap-${s.n}`, onclick: jump(s.n) }, `${s.n}. ${s.title}`)))),
    doc.sections.map(s => h('section', { id: `ap-${s.n}` }, h('h2', {}, `${s.n}. ${s.title}`), s.blocks.map(b => BLOCK[b.k](b)))));
  sumarioAtivo(page);
  return page;
}
