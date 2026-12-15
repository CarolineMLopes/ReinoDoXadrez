// Séries das turmas, por etapa de ensino, e a turma mista (idades diferentes), que guarda o nível.
import { h } from './dom.js';

export const ETAPAS = [
  ['Ensino Fundamental I', [['ef1-1', '1º ano'], ['ef1-2', '2º ano'], ['ef1-3', '3º ano'], ['ef1-4', '4º ano'], ['ef1-5', '5º ano']]],
  ['Ensino Fundamental II', [['ef2-6', '6º ano'], ['ef2-7', '7º ano'], ['ef2-8', '8º ano'], ['ef2-9', '9º ano']]],
  ['Ensino Médio', [['em-1', '1º ano'], ['em-2', '2º ano'], ['em-3', '3º ano']]],
];

/** Turma mista: alunos de idades diferentes, organizados pelo nível (o mesmo dos Planos de aula). */
export const MISTA = 'mista';
export const NIVEIS_MISTA = [
  ['iniciante', 'Iniciantes', 'Aulas 1 a 9'],
  ['intermediario', 'Intermediário', 'Aulas 10 a 18'],
  ['avancado', 'Avançado', 'Táticas, aberturas e relógio'],
];
/** Nível de uma série mista ('mista-avancado' → 'avancado'); '' quando não é mista. */
export const nivelMista = code => (code?.startsWith(`${MISTA}-`) ? code.slice(MISTA.length + 1) : '');

/** Nome completo da série, ex.: "6º ano · Ensino Fundamental II" ou "Turma mista · Avançado". */
export function serieName(code) {
  const nivel = NIVEIS_MISTA.find(([id]) => id === nivelMista(code));
  if (nivel) return `Turma mista · ${nivel[1]}`;
  for (const [etapa, list] of ETAPAS) {
    const hit = list.find(([c]) => c === code);
    if (hit) return `${hit[1]} · ${etapa}`;
  }
  return '';
}

/** Lista de seleção com as séries agrupadas por etapa (e a turma mista no fim). */
export function serieSelect(value = '', { required = true, mista = false } = {}) {
  const atual = nivelMista(value) ? MISTA : value;
  return h('select', { required },
    h('option', { value: '', disabled: required, selected: !atual }, 'Escolha a série'),
    ETAPAS.map(([etapa, list]) => h('optgroup', { label: etapa },
      list.map(([code, label]) => h('option', { value: code, selected: code === atual }, `${label} (${etapa.replace('Ensino ', '')})`)))),
    mista && h('optgroup', { label: 'Idades diferentes' }, h('option', { value: MISTA, selected: atual === MISTA }, 'Turma mista')));
}

/**
 * Série com a turma mista: a lista de séries e, quando "Turma mista" é escolhida, a segunda
 * escolha (Iniciantes, Intermediário ou Avançado). `value` devolve 'ef1-3' ou 'mista-avancado';
 * vazio enquanto falta escolher. `aoMudar(nivel)` avisa quando o nível muda.
 */
export function serieCampos(value = '', { aoMudar } = {}) {
  let nivel = nivelMista(value);
  const select = serieSelect(value, { mista: true });
  const botoes = NIVEIS_MISTA.map(([id, rotulo, resumo]) => h('button', {
    type: 'button', class: 'pick', 'aria-pressed': String(id === nivel),
    onclick: () => { nivel = id; botoes.forEach((b, i) => b.setAttribute('aria-pressed', String(NIVEIS_MISTA[i][0] === id))); aoMudar?.(id); },
  }, h('strong', {}, rotulo), h('small', {}, resumo)));
  const nivelBox = h('fieldset', { class: 'serie-nivel', hidden: select.value !== MISTA },
    h('legend', {}, 'Nível da turma mista'),
    h('p', { class: 'muted small' }, 'Os alunos têm idades diferentes: escolha o nível em que a turma está.'),
    h('div', { class: 'pick-group', role: 'group', 'aria-label': 'Nível da turma mista' }, botoes));
  select.addEventListener('change', () => {
    nivelBox.hidden = select.value !== MISTA;
    if (!nivelBox.hidden) requestAnimationFrame(() => nivelBox.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
  });
  return {
    select, nivelBox,
    get mista() { return select.value === MISTA; },
    get value() { return select.value === MISTA ? (nivel ? `${MISTA}-${nivel}` : '') : select.value; },
    focar() { (select.value === MISTA ? botoes[0] : select).focus(); },
  };
}
