// Monta conjuntos de atividades e provas a partir do que a turma já estudou.
import { levels } from '../content/levels.js';
import { SKILLS, TONES, askable, skillsOf, taughtSkills, NEEDS, PRIOR } from './conteudos.js';
import { BASIC } from './basicos.js';
import { ADVANCED } from './avancados.js';
import { OFICIAIS } from './oficiais.js';
import { makeRng, hash } from './sorteio.js';
import { toOral } from './oral.js';
import { skillStats, MASTER } from '../core/turmas.js';

export const GENERATORS = { ...BASIC, ...ADVANCED, ...OFICIAIS };
const PIECE_SKILL = { p: 'peao', r: 'torre', b: 'bispo', q: 'dama', n: 'cavalo', k: 'rei' };

/** Fecho do enunciado, conforme a idade e o nível. */
const ASK_WHY = {
  k: ['', '', ''], p: ['', '', 'Conte como pensou.'], x: ['', 'Explique como pensou.', 'Explique por que as outras opções não servem.'],
  g: ['', 'Justifique.', 'Compare com outra possibilidade e justifique.'], t: ['', 'Justifique.', 'Apresente o cálculo.'],
};
const LEAD = { k: ['Vamos brincar!', 'Agora pense um pouquinho!', 'Desafio de campeão!'], p: ['', '', 'Desafio!'] };

// tela: o aluno só toca no tabuleiro ou na alternativa, então não há onde "justificar" nem "apresentar o cálculo"
function dress(ex, tone, level, tela = false) {
  const lead = LEAD[tone]?.[level];
  const tail = tela ? '' : ASK_WHY[tone][level];
  return { ...ex, text: [lead, ex.text, tail].filter(Boolean).join(' ') };
}

const keyOf = ex => `${ex.title}|${ex.fen ?? ''}|${ex.text}|${ex.key}`;

/** Um exercício de um conteúdo e nível; null se o sorteio não encontrou posição válida. */
export function generate(skill, level, { rng, tone, known, tela = false }) {
  const types = new Set(Object.keys(PIECE_SKILL).filter(t => known.has(PIECE_SKILL[t])));
  const ex = GENERATORS[skill][level]({ rng, tone, known, types });
  return ex && { ...dress(ex, tone, level, tela), skill, level };
}

/** Quantos de cada nível. Só há mais difíceis quando a turma já mostrou domínio. */
function distribution(size, mastery) {
  const [e, m] = mastery >= 1 ? [.2, .4] : mastery === 0 ? [.4, .35] : [.5, .3];
  const easy = Math.max(1, Math.round(size * e));
  const medium = Math.max(1, Math.round(size * m));
  return [easy, medium, Math.max(1, size - easy - medium)];
}

function fill(counts, pickSkill, env) {
  const seen = new Set();
  const out = [];
  counts.forEach((n, level) => {
    for (let i = 0; i < n; i++) {
      for (let tries = 0; tries < 12; tries++) {
        const ex = generate(pickSkill(level, tries), level, env);
        if (!ex || seen.has(keyOf(ex))) continue;
        seen.add(keyOf(ex));
        out.push(ex);
        break;
      }
    }
  });
  return out;
}

/**
 * Conjunto de atividades para a turma.
 * focus: id de uma aula dada, 'auto' ou 'revisao'.
 * skills: temas escolhidos pelo professor; só eles entram na atividade.
 */
export function buildSet(turma, { who = null, focus = 'auto', size = 8, seed = Date.now(), skills = null } = {}) {
  const all = askable(turma.year, turma.taught);
  const known = all.known;
  const list = skills ? all.list.filter(s => skills.includes(s)) : all.list;
  if (!list.length) return [];
  const log = who ? turma.log.filter(l => l.who === who) : turma.log;
  const stats = new Map(list.map(s => [s, skillStats(log, s)]));
  const rng = makeRng(seed);
  // "Fazer na tela": respondido tocando na tela
  const env = { rng, tone: TONES[turma.year], known, tela: true };
  const lesson = skillsOf(focus).filter(s => list.includes(s));
  const weak = list.filter(s => stats.get(s).review);
  const main = lesson.length ? lesson : focus === 'revisao' && weak.length ? weak : list;
  const mastery = Math.min(...main.map(s => stats.get(s).reached));

  // conteúdos fracos e novos aparecem mais; no difícil, só o que já tem base, quando houver
  const weight = s => (stats.get(s).review ? 3 : stats.get(s).unseen ? 2 : 1);
  const pickSkill = (level, tries) => {
    let pool = lesson.length && rng.chance(tries > 6 ? .3 : .65) ? lesson : focus === 'revisao' && weak.length ? weak : list;
    if (level === 2 && tries < 6) {
      const ready = pool.filter(s => stats.get(s).reached >= 0);
      if (ready.length) pool = ready;
    }
    const bag = pool.flatMap(s => Array(weight(s)).fill(s));
    return rng.pick(bag);
  };
  return fill(distribution(size, mastery), pickSkill, env);
}

// ---------- revisão geral ----------
/** Níveis das perguntas de cada matéria, conforme o tamanho escolhido. */
export const REVIEW_SIZES = [[[1], 'Rápida: 1 por matéria'], [[0, 1], 'Completa: 2 por matéria'], [[0, 1, 2], 'Aprofundada: 3 por matéria']];

/** Matérias dadas escolhidas pelo professor (todas, se não escolher), na ordem do ano, sem deixar nenhuma de fora. */
export function buildReview(turma, { size = 1, seed = Date.now(), skills = null } = {}) {
  const { known, list: all } = askable(turma.year, turma.taught);
  const list = skills ? all.filter(s => skills.includes(s)) : all;
  const env = { rng: makeRng(seed), tone: TONES[turma.year], known };
  const seen = new Set();
  const out = [];
  for (const skill of list) for (const level of REVIEW_SIZES[size][0]) {
    // tenta o nível pedido; se não houver posição nova, usa outro nível da mesma matéria
    search: for (const n of [level, ...[0, 1, 2].filter(x => x !== level)]) {
      for (let tries = 0; tries < 8; tries++) {
        const raw = generate(skill, n, env);
        // a revisão é falada: toda pergunta vira alternativas
        const ex = raw && toOral(raw, env.rng);
        if (!ex || seen.has(keyOf(ex))) continue;
        seen.add(keyOf(ex));
        out.push(ex);
        break search;
      }
    }
  }
  return out;
}

// ---------- provas ----------
/** Opções do 6º ao EM têm duas provas por ano letivo. */
export const hasExams = yearId => yearId === 'em1' || yearId === 'em2';

/** Aulas de cada semestre: a primeira e a segunda metade do ano. */
export function semesterAulas(yearId, semester) {
  const aulas = levels.find(l => l.id === yearId).aulas;
  const half = Math.ceil(aulas.length / 2);
  return semester === 1 ? aulas.slice(0, half) : aulas.slice(half);
}

/** Prova oficial: a mesma para o mesmo ano letivo e semestre. 4 fáceis, 3 médias e 3 difíceis. */
export function buildExam(yearId, school, semester) {
  const now = semesterAulas(yearId, semester).map(a => a.id);
  const before = semester === 2 ? semesterAulas(yearId, 1).map(a => a.id) : [];
  const known = new Set([...taughtSkills([...before, ...now]), ...(PRIOR[yearId] ?? [])]);
  const list = taughtSkills(now).filter(s => (NEEDS[s] ?? []).every(n => known.has(n)));
  const rng = makeRng(hash(`${yearId}-${school}-${semester}`));
  // percorre todos os conteúdos do semestre antes de repetir
  let bag = [];
  const pickSkill = () => { if (!bag.length) bag = rng.shuffle(list); return bag.pop(); };
  const items = fill([4, 3, 3], pickSkill, { rng, tone: TONES[yearId], known });
  return { items, skills: list.map(s => SKILLS[s]), aulas: semesterAulas(yearId, semester) };
}

export { MASTER };
