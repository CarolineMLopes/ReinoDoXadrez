// Editor "Prática e revisão": cada aula é um encontro; o professor escolhe quantos encontros de
// prática e revisão vêm depois dela. A barra mostra o período: aula (verde) e práticas (dourado).
// Usado no Cronograma (Planos de aula) e na Sequência didática (Ferramentas).
import { h, icon } from '../core/dom.js';
import { findAula, aulaNumero } from '../content/levels.js';
import { praticasDe, salvarPraticas, praticas, MAX_PRATICAS } from '../core/encontros.js';

const titulo = id => findAula(id)?.aula.title ?? id;
const rotulo = id => { const n = aulaNumero(id); return n ? `Aula ${n}` : 'Complementar'; };
const ONDE = { turma: 'Salvo na turma', aparelho: 'Salvo neste aparelho', padrao: 'Salvo como padrão' };
const unidade = n => (n === 0 ? 'nenhuma' : n === 1 ? 'prática' : 'práticas');

/**
 * aulas: ids na ordem; turmaId: turma dona das práticas (ou null = padrão do professor);
 * aoMudar(mapa): chamado a cada mudança, para refazer o cronograma.
 */
export function encontrosEditor({ aulas, turmaId = null, nomeTurma = '', aoMudar = () => {} }) {
  const mapa = praticasDe(turmaId);
  const total = h('strong', { class: 'enc-total-n' });
  const conta = h('span', { class: 'enc-conta' });
  const estado = h('span', { class: 'enc-estado', role: 'status' });
  const barra = h('div', { class: 'enc-barra', 'aria-hidden': 'true' });
  const linhas = new Map();

  const somaPraticas = () => aulas.reduce((s, id) => s + praticas(mapa, id), 0);
  function atualizar(id, salvar = true) {
    const p = somaPraticas();
    total.textContent = String(aulas.length + p);
    conta.textContent = `${aulas.length} ${aulas.length === 1 ? 'aula' : 'aulas'} + ${p} ${p === 1 ? 'prática' : 'práticas'}`;
    // cada aula: um pedaço verde (a aula) e um dourado do tamanho das práticas
    barra.replaceChildren(...aulas.map(a => h('span', {
      class: `enc-seg${a === id ? ' vivo' : ''}`, style: `flex-grow: ${1 + praticas(mapa, a)}`, 'data-aula': a,
    }, h('i', { class: 'enc-seg-aula' }), praticas(mapa, a) ? h('i', { class: 'enc-seg-pratica', style: `flex-grow: ${praticas(mapa, a)}` }) : null)));
    if (!salvar) return;
    estado.textContent = 'Salvando…';
    salvarPraticas(turmaId, mapa).then(onde => { estado.textContent = ONDE[onde]; });
    aoMudar({ ...mapa });
  }
  function mudar(id, n) {
    const v = Math.max(0, Math.min(MAX_PRATICAS, n));
    if (v === praticas(mapa, id)) return;
    mapa[id] = v;
    const l = linhas.get(id);
    l.num.textContent = String(v);
    l.unid.textContent = unidade(v);
    l.li.classList.toggle('mudada', v > 0);
    l.menos.disabled = v === 0;
    l.mais.disabled = v === MAX_PRATICAS;
    l.num.classList.remove('pulso'); void l.num.offsetWidth; l.num.classList.add('pulso');
    atualizar(id);
  }

  const lista = h('ol', { class: 'enc-lista' }, aulas.map(id => {
    const v = praticas(mapa, id);
    const num = h('output', { class: 'enc-num', 'aria-live': 'polite' }, String(v));
    const unid = h('small', { class: 'enc-unid' }, unidade(v));
    const menos = h('button', { type: 'button', class: 'enc-btn', 'aria-label': `Uma prática a menos depois de ${titulo(id)}`, disabled: v === 0, onclick: () => mudar(id, praticas(mapa, id) - 1) }, '−');
    const mais = h('button', { type: 'button', class: 'enc-btn', 'aria-label': `Uma prática a mais depois de ${titulo(id)}`, disabled: v === MAX_PRATICAS, onclick: () => mudar(id, praticas(mapa, id) + 1) }, '+');
    const li = h('li', { class: `enc-item${v > 0 ? ' mudada' : ''}` },
      h('span', { class: 'enc-aula' }, h('small', {}, rotulo(id)), h('strong', {}, titulo(id))),
      h('span', { class: 'enc-passo', role: 'group', 'aria-label': `Práticas e revisões depois de ${titulo(id)}` }, menos, h('span', { class: 'enc-valor' }, num, unid), mais));
    // passar o mouse ou focar na aula acende o pedaço dela na barra
    const acende = on => barra.querySelector(`[data-aula="${id}"]`)?.classList.toggle('foco', on);
    li.addEventListener('mouseenter', () => acende(true));
    li.addEventListener('mouseleave', () => acende(false));
    li.addEventListener('focusin', () => acende(true));
    li.addEventListener('focusout', () => acende(false));
    linhas.set(id, { li, num, unid, menos, mais });
    return li;
  }));

  const zerar = h('button', { type: 'button', class: 'btn plain small', onclick: () => {
    for (const id of aulas) if (praticas(mapa, id)) mudar(id, 0);
  } }, icon('reset'), 'Zerar práticas');

  atualizar(null, false);
  return h('details', { class: 'enc', open: true },
    h('summary', { class: 'enc-cab' },
      h('span', { class: 'enc-cab-txt' },
        h('span', { class: 'enc-sobre' }, nomeTurma ? `Turma ${nomeTurma}` : 'Padrão, sem turma'),
        h('span', { class: 'enc-titulo' }, 'Prática e revisão'),
        conta),
      h('span', { class: 'enc-total' }, total, h('span', {}, 'encontros'))),
    h('div', { class: 'enc-corpo stack sm' },
      h('p', { class: 'muted small' }, 'Cada aula é um encontro. Quantos encontros de prática e revisão você faz depois dela? Use + e −.'),
      barra,
      h('p', { class: 'enc-legenda', 'aria-hidden': 'true' }, h('span', { class: 'l-aula' }, 'Aula'), h('span', { class: 'l-pratica' }, 'Prática e revisão')),
      lista,
      h('div', { class: 'enc-rodape' }, estado, zerar)));
}
