// Editor "Encontros por aula": o professor diz quantos encontros dá de cada aula, com uma
// barra que mostra o peso de cada conteúdo no período. Usado no Cronograma (Planos de aula)
// e na Sequência didática (Ferramentas).
import { h, icon } from '../core/dom.js';
import { findAula, aulaNumero } from '../content/levels.js';
import { encontrosDe, salvarEncontros, vezes, MAX_ENCONTROS } from '../core/encontros.js';

const titulo = id => findAula(id)?.aula.title ?? id;
const rotulo = id => { const n = aulaNumero(id); return n ? `Aula ${n}` : 'Complementar'; };
const ONDE = { turma: 'Salvo na turma', aparelho: 'Salvo neste aparelho', padrao: 'Salvo como padrão' };

/**
 * aulas: ids na ordem; turmaId: turma dona dos encontros (ou null = padrão do professor);
 * aoMudar(mapa): chamado a cada mudança, para refazer o cronograma.
 */
export function encontrosEditor({ aulas, turmaId = null, nomeTurma = '', aoMudar = () => {} }) {
  const mapa = encontrosDe(turmaId);
  const total = h('strong', { class: 'enc-total-n' });
  const totalTxt = h('span', {});
  const estado = h('span', { class: 'enc-estado', role: 'status' });
  const barra = h('div', { class: 'enc-barra', 'aria-hidden': 'true' });
  const linhas = new Map();

  const soma = () => aulas.reduce((s, id) => s + vezes(mapa, id), 0);
  function atualizar(id, salvar = true) {
    const n = soma();
    total.textContent = String(n);
    totalTxt.textContent = n === 1 ? 'encontro' : 'encontros';
    barra.replaceChildren(...aulas.filter(a => vezes(mapa, a) > 0).map(a => h('span', {
      class: `enc-seg${a === id ? ' vivo' : ''}`, style: `flex-grow: ${vezes(mapa, a)}`, 'data-aula': a, title: `${titulo(a)}: ${vezes(mapa, a)}`,
    })));
    if (!salvar) return;
    estado.textContent = 'Salvando…';
    salvarEncontros(turmaId, mapa).then(onde => { estado.textContent = ONDE[onde]; });
    aoMudar({ ...mapa });
  }
  function mudar(id, n) {
    const v = Math.max(0, Math.min(MAX_ENCONTROS, n));
    if (v === vezes(mapa, id)) return;
    mapa[id] = v;
    const l = linhas.get(id);
    l.num.textContent = String(v);
    l.li.classList.toggle('pulada', v === 0);
    l.li.classList.toggle('mudada', v !== 1);
    l.menos.disabled = v === 0;
    l.mais.disabled = v === MAX_ENCONTROS;
    l.unid.textContent = v === 0 ? 'pular' : v === 1 ? 'encontro' : 'encontros';
    l.num.classList.remove('pulso'); void l.num.offsetWidth; l.num.classList.add('pulso');
    atualizar(id);
  }

  const lista = h('ol', { class: 'enc-lista' }, aulas.map(id => {
    const v = vezes(mapa, id);
    const num = h('output', { class: 'enc-num', 'aria-live': 'polite' }, String(v));
    const unid = h('small', { class: 'enc-unid' }, v === 0 ? 'pular' : v === 1 ? 'encontro' : 'encontros');
    const menos = h('button', { type: 'button', class: 'enc-btn', 'aria-label': `Um encontro a menos de ${titulo(id)}`, disabled: v === 0, onclick: () => mudar(id, vezes(mapa, id) - 1) }, '−');
    const mais = h('button', { type: 'button', class: 'enc-btn', 'aria-label': `Um encontro a mais de ${titulo(id)}`, disabled: v === MAX_ENCONTROS, onclick: () => mudar(id, vezes(mapa, id) + 1) }, '+');
    const li = h('li', { class: `enc-item${v === 0 ? ' pulada' : ''}${v !== 1 ? ' mudada' : ''}` },
      h('span', { class: 'enc-aula' }, h('small', {}, rotulo(id)), h('strong', {}, titulo(id))),
      h('span', { class: 'enc-passo', role: 'group', 'aria-label': `Encontros de ${titulo(id)}` }, menos, h('span', { class: 'enc-valor' }, num, unid), mais));
    // passar o mouse ou focar na aula acende o pedaço dela na barra
    const acende = on => barra.querySelector(`[data-aula="${id}"]`)?.classList.toggle('foco', on);
    li.addEventListener('mouseenter', () => acende(true));
    li.addEventListener('mouseleave', () => acende(false));
    li.addEventListener('focusin', () => acende(true));
    li.addEventListener('focusout', () => acende(false));
    linhas.set(id, { li, num, unid, menos, mais });
    return li;
  }));

  const restaurar = h('button', { type: 'button', class: 'btn plain small', onclick: () => {
    for (const id of aulas) if (vezes(mapa, id) !== 1) mudar(id, 1);
  } }, icon('reset'), '1 por aula');

  atualizar(null, false);
  return h('details', { class: 'enc', open: true },
    h('summary', { class: 'enc-cab' },
      h('span', { class: 'enc-cab-txt' },
        h('span', { class: 'enc-sobre' }, nomeTurma ? `Turma ${nomeTurma}` : 'Padrão, sem turma'),
        h('span', { class: 'enc-titulo' }, 'Encontros por aula')),
      h('span', { class: 'enc-total' }, total, totalTxt)),
    h('div', { class: 'enc-corpo stack sm' },
      h('p', { class: 'muted small' }, 'Quantos encontros você dá de cada aula? Use + e −. Com 0, a aula fica de fora.'),
      barra,
      lista,
      h('div', { class: 'enc-rodape' }, estado, restaurar)));
}
