// Provas: sempre 10 questões, 5 de múltipla escolha e 5 dissertativas, sem repetição,
// distribuídas entre os temas escolhidos pelo professor.
import { levels, aulasDaTurma } from '../content/levels.js';
import { plain } from '../core/dom.js';
import { SKILLS, TONES, PRIOR, askable, taughtSkills, skillsOf } from './conteudos.js';
import { generate } from './montar.js';
import { toOral } from './oral.js';
import { makeRng } from './sorteio.js';
import { CONTEUDO } from '../apoio/montar.js';
import { OFICIAL } from '../content/oficial/temas.js';

// Perguntas da apostila oficial, por tema (as aulas oficiais usam só estas).
const DA_APOSTILA = {};
for (const [aulaId, t] of Object.entries(OFICIAL)) for (const s of skillsOf(aulaId)) (DA_APOSTILA[s] ??= []).push(...t.perguntas);

export const POR_TIPO = 5;
const TENTATIVAS = 10; // sorteios por questão antes de desistir de um tema

/** Aulas da categoria e as complementares que a turma marcou como dadas. */
const aulasDe = (yearId, taught = []) => {
  const comp = levels.find(l => l.complementar).aulas.map(a => a.id).filter(id => taught.includes(id));
  return [...aulasDaTurma(yearId).map(a => a.id), ...comp];
};

/** Temas que podem entrar em provas da categoria (todos os das aulas dela). */
export function provaThemes(yearId, taught) {
  const ids = aulasDe(yearId, taught);
  return askable(yearId, ids).list;
}

const envOf = (yearId, rng, taught) => {
  const ids = aulasDe(yearId, taught);
  return { rng, tone: TONES[yearId], known: new Set([...taughtSkills(ids), ...(PRIOR[yearId] ?? [])]) };
};
const enunciado = ex => [ex.title, ex.text].filter(Boolean).map(t => plain(t).trim()).map(t => (/[.?!:]$/.test(t) ? t : `${t}.`)).join(' ');
const desenho = ex => ({ marks: ex.marks ?? null, labels: ex.labels ?? null, arrows: ex.arrows ?? null, flip: ex.orientation === 'b', plain: ex.coords === false });

/** Questões dissertativas escritas do tema: situações práticas e perguntas da base de estudo. */
function textQuestions(skill) {
  if (DA_APOSTILA[skill]) return DA_APOSTILA[skill].map(([q, a]) => ({ enunciado: plain(q), resposta: plain(a), tipo: 'dissertativa', tema: skill, fen: null, desenho: null, alternativas: null }));
  const k = CONTEUDO[skill];
  const cases = (k?.cases ?? []).map(([sit, ans]) => ({ enunciado: `${plain(sit)} O que acontece nessa situação? Explique.`, resposta: plain(ans) }));
  const asks = (k?.ask ?? []).map(([q, a]) => ({ enunciado: `${plain(q)} Explique sua resposta.`, resposta: plain(a) }));
  return [...cases, ...asks].map(q => ({ ...q, tipo: 'dissertativa', tema: skill, fen: null, desenho: null, alternativas: null }));
}

/** Só as questões de mate em 1 e mate em 2 levam diagrama; as outras são só texto. */
const COM_DIAGRAMA = new Set(['mate1', 'mate2']);

/** Múltipla escolha só de texto: a resposta certa e, como erradas, respostas de outras perguntas do tema. */
function multiplaTexto(skill, env, seen) {
  const bank = env.rng.shuffle(textQuestions(skill));
  for (const q of bank) {
    const key = q.enunciado; // mesma chave das dissertativas: a pergunta não se repete na prova
    if (seen.has(key)) continue;
    const wrongs = [...new Set(bank.map(x => x.resposta))].filter(r => r && r !== q.resposta).slice(0, 3);
    if (wrongs.length < 2) return null;
    seen.add(key);
    const opcoes = env.rng.shuffle([q.resposta, ...wrongs]);
    const certa = opcoes.indexOf(q.resposta);
    return { tipo: 'multipla', tema: skill, enunciado: q.enunciado.replace(/ Explique( sua resposta)?\.$/, ''), fen: null, desenho: null, alternativas: { opcoes, certa }, resposta: `${'ABCD'[certa]}) ${q.resposta}` };
  }
  return null;
}

/** Uma questão de múltipla escolha do tema, ou null. */
function multipla(skill, env, seen) {
  for (let i = 0; i < TENTATIVAS; i++) {
    const raw = generate(skill, env.rng.int(0, 2), env);
    const ex = raw && toOral(raw, env.rng);
    if (!ex) continue;
    if (ex.fen && !COM_DIAGRAMA.has(skill)) continue;
    const q = {
      tipo: 'multipla', tema: skill, enunciado: enunciado(ex), fen: ex.fen ?? null, desenho: desenho(ex),
      alternativas: { opcoes: ex.options.map(o => plain(o.label)), certa: ex.options.findIndex(o => o.right) },
    };
    q.resposta = `${'ABCD'[q.alternativas.certa]}) ${q.alternativas.opcoes[q.alternativas.certa]}`;
    const key = `${q.enunciado}|${q.fen}|${q.alternativas.opcoes.join()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    return q;
  }
  return multiplaTexto(skill, env, seen);
}

/** Uma dissertativa de lance (escrever o lance e justificar), ou null. */
function lanceEscrito(skill, env, seen) {
  if (!COM_DIAGRAMA.has(skill)) return null;
  for (let i = 0; i < TENTATIVAS; i++) {
    const ex = generate(skill, env.rng.int(0, 2), env);
    if (!ex || ex.kind !== 'move') continue;
    const turn = /vez das/i.test(ex.text ?? '') ? '' : ` (Vez das ${ex.fen.split(' ')[1] === 'w' ? 'brancas' : 'pretas'}.)`;
    const q = { tipo: 'dissertativa', tema: skill, enunciado: `${enunciado(ex)}${turn} Escreva o lance e explique por que ele funciona.`, fen: ex.fen, desenho: desenho(ex), alternativas: null, resposta: [plain(ex.key ?? ''), ex.explain && plain(ex.explain)].filter(Boolean).join(' ') };
    const key = `${q.enunciado}|${q.fen}`;
    if (seen.has(key)) continue;
    seen.add(key);
    return q;
  }
  return null;
}

/**
 * Monta a prova. Devolve { ok, questoes } ou { ok: false, faltam, porTema } quando os temas
 * não têm questões suficientes. A distribuição alterna entre os temas, sem repetir questões.
 */
export function buildProva(yearId, skills, seed = Date.now(), taught = []) {
  const rng = makeRng(seed);
  const env = envOf(yearId, rng, taught);
  const seen = new Set();
  const order = rng.shuffle(skills);
  const textBank = new Map(order.map(s => [s, rng.shuffle(textQuestions(s))]));
  const dead = { multipla: new Set(), dissertativa: new Set() };

  const take = (tipo, skill) => {
    if (tipo === 'multipla') return multipla(skill, env, seen);
    // dissertativa: alterna entre lance escrito e pergunta da base, conforme o que houver
    const bank = textBank.get(skill);
    const lance = rng.chance(.5) ? lanceEscrito(skill, env, seen) : null;
    if (lance) return lance;
    while (bank.length) { const q = bank.pop(); const key = q.enunciado; if (!seen.has(key)) { seen.add(key); return q; } }
    return lanceEscrito(skill, env, seen);
  };
  // as dissertativas continuam o rodízio de onde as de múltipla escolha pararam: mais temas cobertos
  let next = 0;
  const fillType = tipo => {
    const out = [];
    let i = next;
    while (out.length < POR_TIPO && dead[tipo].size < order.length) {
      const skill = order[i++ % order.length];
      if (dead[tipo].has(skill)) continue;
      const q = take(tipo, skill);
      if (q) out.push(q); else dead[tipo].add(skill);
    }
    next = i;
    return out;
  };
  const mult = fillType('multipla');
  const diss = fillType('dissertativa');
  const porTema = Object.fromEntries(skills.map(s => [SKILLS[s], [...mult, ...diss].filter(q => q.tema === s).length]));
  if (mult.length < POR_TIPO || diss.length < POR_TIPO) {
    return { ok: false, faltam: { multipla: POR_TIPO - mult.length, dissertativa: POR_TIPO - diss.length }, porTema };
  }
  return { ok: true, questoes: [...mult, ...diss].map((q, i) => ({ ...q, ordem: i + 1 })), porTema };
}
