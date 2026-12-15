// Séries das turmas, por etapa de ensino, e a turma mista (idades diferentes), que guarda o nível.
import { h } from './dom.js';

export const ETAPAS = [
  ['Ensino Fundamental I', [['ef1-1', '1º ano'], ['ef1-2', '2º ano'], ['ef1-3', '3º ano'], ['ef1-4', '4º ano'], ['ef1-5', '5º ano']]],
  ['Ensino Fundamental II', [['ef2-6', '6º ano'], ['ef2-7', '7º ano'], ['ef2-8', '8º ano'], ['ef2-9', '9º ano']]],
  ['Ensino Médio', [['em-1', '1º ano'], ['em-2', '2º ano'], ['em-3', '3º ano']]],
];

/** Turma mista: alunos de idades diferentes, numa série própria. */
export const MISTA = 'mista';
/**
 * Nível da turma (o mesmo dos Planos de aula): vale para toda série, inclusive a turma mista.
 * O Avançado volta quando os conteúdos dele estiverem prontos: ['avancado', 'Avançado', 'Táticas, aberturas e relógio'].
 */
export const NIVEIS_TURMA = [
  ['iniciante', 'Iniciantes', 'Aulas 1 a 9'],
  ['intermediario', 'Intermediário', 'Aulas 10 a 18'],
];
/** Categoria das aulas que o nível usa: Iniciantes = em1; os outros = em2. */
export const categoriaDoNivel = nivel => (nivel === 'iniciante' ? 'em1' : 'em2');

/**
 * A série guardada traz o nível depois de ":" ('ef1-3:intermediario', 'mista:iniciante').
 * Turmas antigas não têm o nível: ele sai da categoria (em1 = Iniciantes, em2 = Intermediário).
 */
export function partesSerie(code = '', categoria = '') {
  const antiga = /^mista-(iniciante|intermediario|avancado)$/.exec(code ?? ''); // formato da primeira versão da turma mista
  const [serie, nivel] = antiga ? [MISTA, antiga[1]] : (code ?? '').split(':');
  const valido = NIVEIS_TURMA.some(([id]) => id === nivel);
  return { serie: serie ?? '', nivel: valido ? nivel : categoria ? (categoria === 'em1' ? 'iniciante' : 'intermediario') : '' };
}
export const juntarSerie = (serie, nivel) => (serie && nivel ? `${serie}:${nivel}` : '');
/** Nome do nível: "Iniciantes" ou "Intermediário". */
export const nivelNome = id => NIVEIS_TURMA.find(([n]) => n === id)?.[1] ?? '';
/** Nível de uma turma (com o mesmo jeito de ler as antigas). */
export const nivelDaTurma = t => partesSerie(t?.serie, t?.year).nivel;

/** Nome completo da série, ex.: "6º ano · Ensino Fundamental II" ou "Turma mista · idades diferentes". */
export function serieName(code) {
  const { serie } = partesSerie(code);
  if (serie === MISTA) return 'Turma mista · idades diferentes';
  for (const [etapa, list] of ETAPAS) {
    const hit = list.find(([c]) => c === serie);
    if (hit) return `${hit[1]} · ${etapa}`;
  }
  return '';
}

/** Lista de seleção com as séries agrupadas por etapa e a turma mista no fim. */
export function serieSelect(value = '', { required = true } = {}) {
  const atual = partesSerie(value).serie;
  return h('select', { required },
    h('option', { value: '', disabled: required, selected: !atual }, 'Escolha a série'),
    ETAPAS.map(([etapa, list]) => h('optgroup', { label: etapa },
      list.map(([code, label]) => h('option', { value: code, selected: code === atual }, `${label} (${etapa.replace('Ensino ', '')})`)))),
    h('optgroup', { label: 'Idades diferentes' }, h('option', { value: MISTA, selected: atual === MISTA }, 'Turma mista')));
}

/**
 * Série e nível da turma: a lista de séries e, logo abaixo, a escolha do nível (Iniciantes ou
 * Intermediário), que vale para qualquer série e define as aulas da turma.
 * `value` devolve 'ef1-3:intermediario' (vazio enquanto falta escolher); `categoria` devolve em1 ou em2.
 */
export function serieCampos(value = '', { categoria = '' } = {}) {
  let { nivel } = partesSerie(value, categoria);
  const select = serieSelect(value);
  const botoes = NIVEIS_TURMA.map(([id, rotulo, resumo]) => h('button', {
    type: 'button', class: 'pick', 'aria-pressed': String(id === nivel),
    onclick: () => { nivel = id; botoes.forEach((b, i) => b.setAttribute('aria-pressed', String(NIVEIS_TURMA[i][0] === id))); },
  }, h('strong', {}, rotulo), h('small', {}, resumo)));
  const texto = h('p', { class: 'muted small' });
  const explica = () => {
    texto.textContent = select.value === MISTA
      ? 'Os alunos têm idades diferentes: escolha o nível em que a turma está. Ele define as aulas da turma.'
      : 'Em que ponto a turma está? O nível define as aulas da turma e pode ser mudado depois.';
  };
  explica();
  select.addEventListener('change', explica);
  const nivelBox = h('fieldset', { class: 'serie-nivel' },
    h('legend', {}, 'Nível da turma'), texto,
    h('div', { class: 'pick-group', role: 'group', 'aria-label': 'Nível da turma' }, botoes));
  return {
    select, nivelBox,
    get serie() { return select.value; },
    get nivel() { return nivel; },
    get categoria() { return categoriaDoNivel(nivel); },
    get value() { return juntarSerie(select.value, nivel); },
    /** Mensagem do que falta (ou '') e põe o foco no campo. */
    falta() {
      if (!select.value) { select.focus(); return 'Escolha a série da turma.'; }
      if (!nivel) { botoes[0].focus(); return 'Escolha o nível da turma.'; }
      return '';
    },
  };
}
