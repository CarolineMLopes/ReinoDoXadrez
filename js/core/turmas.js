// Turmas, aulas dadas, quantidade de alunos e registro de respostas.
// Tudo fica no banco (Supabase), separado por professor; aqui há uma cópia em memória
// para as telas lerem sem esperar. Cada mudança é gravada no banco na hora.
import { LEVELS, SKILLS, TONES, askable } from '../gerador/conteudos.js';
import { db } from './supa.js';
import { toast } from '../components/ui.js';
import { rerender } from '../router.js';

const OLD_KEY = 'reino-xadrez-turmas'; // turmas da versão sem login, guardadas neste navegador
let data = { turmas: [] };
const uid = () => crypto.randomUUID();
const live = t => t.year in TONES;

/** Alunos numerados de 1 até a quantidade informada; o nome cadastrado (opcional) substitui "Aluno N". */
const numbered = (n, nomes = []) => Array.from({ length: n }, (_, i) => {
  const nome = (nomes[i] ?? '').trim();
  return { id: String(i + 1), name: nome || `Aluno ${i + 1}`, nome, num: i + 1 };
});
function shape(row) {
  const t = { id: row.id, name: row.nome, year: row.categoria, serie: row.serie ?? '', alunos: row.alunos, nomes: row.nomes ?? [], encontros: row.encontros ?? null, created: row.criada_em, taught: [], log: [], sheets: [] };
  Object.defineProperty(t, 'students', { get: () => numbered(t.alunos, t.nomes), enumerable: false });
  return t;
}
/** A turma tem pelo menos um nome cadastrado? */
export const hasNames = t => t.nomes.some(n => (n ?? '').trim());
const entryOf = r => ({ id: r.id, who: r.aluno ? String(r.aluno) : null, skill: r.skill, level: r.nivel, ok: r.acertou, tries: r.tentativas, set: r.conjunto, t: Date.parse(r.criada_em), review: r.revisao });
const rowOf = (t, e) => ({ turma_id: t.id, aluno: e.who ? Number(e.who) : null, conjunto: e.set, skill: e.skill, nivel: e.level, acertou: Boolean(e.ok), tentativas: e.tries ?? 1, revisao: Boolean(e.review), ...(e.act && { atividade_id: e.act }) });

/** Grava no banco; se falhar, avisa e recarrega o que está salvo. */
function save(promise, ok) {
  return promise.then(r => { if (ok) toast(ok); return r; }).catch(async e => {
    // aula nova que ainda não está no catálogo do banco: rodar supabase/02-aulas.sql no Supabase
    toast(/aulas_dadas_aula_id_fkey/.test(e.message)
      ? 'Esta aula ainda não pode ser marcada: a lista de aulas do banco precisa ser atualizada (supabase/02-aulas.sql).'
      : `Não foi possível salvar: ${e.message}`);
    await turmas.load().catch(() => {});
    rerender({ manter: true }); // mostra o que ficou salvo, sem levar a página de volta ao topo
    throw e;
  });
}

export const turmas = {
  loaded: false,
  /** Carrega as turmas do professor logado. */
  async load() {
    const [rows, dadas, resp, folhas] = await Promise.all([
      db.select('turmas', { order: 'criada_em' }),
      db.select('aulas_dadas', { select: 'turma_id,aula_id' }),
      db.select('respostas', { order: 'id' }),
      db.select('atividades', { tipo: 'eq.folha', order: 'criada_em' }),
    ]);
    const list = rows.map(shape);
    const byId = new Map(list.map(t => [t.id, t]));
    for (const d of dadas) byId.get(d.turma_id)?.taught.push(d.aula_id);
    for (const r of resp) byId.get(r.turma_id)?.log.push(entryOf(r));
    for (const f of folhas) byId.get(f.turma_id)?.sheets.push({ id: f.id, t: Date.parse(f.criada_em), items: f.itens });
    data = { turmas: list };
    this.loaded = true;
  },
  clear() { data = { turmas: [] }; this.loaded = false; },
  /** Cópia simples das turmas, para guardar no aparelho e abrir sem internet. */
  copia: () => data.turmas,
  restaurar(list) {
    for (const t of list) Object.defineProperty(t, 'students', { get: () => numbered(t.alunos, t.nomes), enumerable: false });
    data = { turmas: list };
    this.loaded = true;
  },
  all: () => data.turmas.filter(live),
  get: id => data.turmas.find(t => t.id === id && live(t)) ?? null,

  add(name, year, { serie = '', alunos = 0 } = {}) {
    const t = shape({ id: uid(), nome: name, categoria: year, serie, alunos, criada_em: new Date().toISOString() });
    data.turmas.push(t);
    save(db.insert('turmas', { id: t.id, nome: name, categoria: year, serie: serie || null, alunos }), 'Turma criada.');
    return t;
  },
  /** Muda nome, série (com o nível), categoria das aulas ou quantidade de alunos. */
  update(t, { name = t.name, serie = t.serie, alunos = t.alunos, year = t.year }) {
    const removed = alunos < t.alunos;
    const cutNames = removed && t.nomes.length > alunos;
    Object.assign(t, { name, serie, alunos, year });
    if (cutNames) t.nomes = t.nomes.slice(0, alunos);
    const jobs = [db.update('turmas', { id: `eq.${t.id}` }, { nome: name, serie: serie || null, alunos, categoria: year, ...(cutNames && { nomes: t.nomes }) })];
    if (removed) { // respostas de alunos que deixaram de existir
      t.log = t.log.filter(l => !l.who || Number(l.who) <= alunos);
      jobs.push(db.remove('respostas', { turma_id: `eq.${t.id}`, aluno: `gt.${alunos}` }));
      jobs.push(db.remove('prova_notas', { turma_id: `eq.${t.id}`, aluno: `gt.${alunos}` }).catch(() => { /* sem a tabela de notas ainda */ }));
    }
    return save(Promise.all(jobs), 'Turma atualizada.');
  },
  /**
   * Grava os nomes dos alunos (opcional). nomes[i] é o Aluno i+1; vazio continua "Aluno N".
   * Se houver mais nomes que alunos, a turma cresce.
   */
  setNames(t, nomes, ok = 'Nomes salvos.') {
    const limpos = nomes.map(n => (n ?? '').trim().slice(0, 40));
    while (limpos.length && !limpos.at(-1) && limpos.length > t.alunos) limpos.pop();
    const alunos = Math.min(80, Math.max(t.alunos, limpos.length));
    const antes = { nomes: t.nomes, alunos: t.alunos };
    Object.assign(t, { nomes: limpos.slice(0, alunos), alunos });
    return save(db.update('turmas', { id: `eq.${t.id}` }, { nomes: t.nomes, alunos }), ok)
      .catch(e => { Object.assign(t, antes); throw e; });
  },
  /** Acrescenta um aluno com nome no fim da lista e devolve o id dele. */
  addStudent(t, nome) {
    if (t.alunos >= 80) throw new Error('A turma já tem 80 alunos.');
    const nomes = [...Array.from({ length: t.alunos }, (_, i) => t.nomes[i] ?? ''), nome];
    const job = this.setNames(t, nomes, `${nome.trim()} entrou na turma.`);
    return { id: String(t.alunos), job };
  },
  remove(id) {
    data.turmas = data.turmas.filter(t => t.id !== id);
    return save(db.remove('turmas', { id: `eq.${id}` }), 'Turma apagada.');
  },
  setTaught(t, aulaId, on) {
    t.taught = on ? [...new Set([...t.taught, aulaId])] : t.taught.filter(x => x !== aulaId);
    return save(on ? db.insert('aulas_dadas', { turma_id: t.id, aula_id: aulaId }, { upsert: true }) : db.remove('aulas_dadas', { turma_id: `eq.${t.id}`, aula_id: `eq.${aulaId}` }));
  },
  /** Marca ou desmarca várias aulas de uma vez (Selecionar tudo / Desmarcar tudo). */
  setAllTaught(t, aulaIds, on) {
    const before = new Set(t.taught);
    t.taught = on ? [...new Set([...t.taught, ...aulaIds])] : t.taught.filter(x => !aulaIds.includes(x));
    const job = on
      ? db.insert('aulas_dadas', aulaIds.filter(a => !before.has(a)).map(aula_id => ({ turma_id: t.id, aula_id })), { upsert: true })
      : db.remove('aulas_dadas', { turma_id: `eq.${t.id}`, aula_id: `in.(${aulaIds.join(',')})` });
    return save(job, on ? 'Todas as aulas marcadas.' : 'Todas as aulas desmarcadas.');
  },
  /** entry: {who, skill, level, ok, tries, set, t} — ok = acertou na primeira tentativa */
  record(t, entry) {
    t.log.push(entry);
    return save(db.insert('respostas', rowOf(t, entry)));
  },
  /** Registra no banco uma atividade gerada (na tela ou impressa), com os temas escolhidos. */
  addActivity(t, { tipo = 'exercicios', temas, items }) {
    const id = uid();
    save(db.insert('atividades', { id, turma_id: t.id, tipo, temas, itens: items.map(({ skill, level, title }) => ({ skill, level, title })) }));
    return id;
  },
  /** Guarda quais perguntas saíram em uma folha impressa da revisão. */
  addSheet(t, items) {
    const s = { id: uid(), t: Date.now(), items: items.map(({ skill, level, title }) => ({ skill, level, title })) };
    t.sheets = [...t.sheets, s];
    save(db.insert('atividades', { id: s.id, turma_id: t.id, tipo: 'folha', temas: [...new Set(s.items.map(i => i.skill))], itens: s.items }));
    return s;
  },
  recentSheets: t => t.sheets.slice(-6),
  sheetEntries: (t, sheetId, who) => t.log.filter(l => l.set === `folha-${sheetId}` && l.who === who),
  clearSheet(t, sheetId, who) {
    t.log = t.log.filter(l => l.set !== `folha-${sheetId}` || l.who !== who);
    return save(db.remove('respostas', { turma_id: `eq.${t.id}`, conjunto: `eq.folha-${sheetId}`, aluno: who ? `eq.${who}` : 'is.null' }));
  },
  /** right: acerto de cada pergunta, na ordem da folha. Lançar de novo substitui o anterior. */
  recordSheet(t, sheet, who, right) {
    t.log = t.log.filter(l => l.set !== `folha-${sheet.id}` || l.who !== who);
    const entries = sheet.items.map((q, i) => ({ who, skill: q.skill, level: q.level, ok: right[i], tries: 1, set: `folha-${sheet.id}`, t: Date.now(), review: true }));
    t.log.push(...entries);
    const match = { turma_id: `eq.${t.id}`, conjunto: `eq.folha-${sheet.id}`, aluno: who ? `eq.${who}` : 'is.null' };
    return save(db.remove('respostas', match).then(() => db.insert('respostas', entries.map(e => ({ ...rowOf(t, e), atividade_id: sheet.id })))));
  },

  // ---------- turmas da versão sem login ----------
  localOnes() {
    try { return (JSON.parse(localStorage.getItem(OLD_KEY))?.turmas ?? []).filter(live); } catch { return []; }
  },
  /** Copia para a conta as turmas guardadas neste navegador. Nada é apagado do navegador. */
  async importLocal(validAulas) {
    for (const o of this.localOnes()) {
      const id = uid();
      const who = w => (w ? String(o.students.findIndex(s => s.id === w) + 1 || '') || null : null);
      await db.insert('turmas', { id, nome: o.name, categoria: o.year, alunos: Math.min(o.students.length, 80) });
      const taught = o.taught.filter(a => validAulas.includes(a));
      if (taught.length) await db.insert('aulas_dadas', taught.map(aula_id => ({ turma_id: id, aula_id })), { upsert: true });
      for (const s of o.sheets ?? []) {
        const sid = uid();
        await db.insert('atividades', { id: sid, turma_id: id, tipo: 'folha', itens: s.items, criada_em: new Date(s.t).toISOString() });
        for (const l of o.log) if (l.set === `folha-${s.id}`) l.set = `folha-${sid}`;
      }
      const rows = o.log.filter(l => !l.who || who(l.who)).map(l => ({ turma_id: id, aluno: l.who ? Number(who(l.who)) : null, conjunto: l.set, skill: l.skill, nivel: l.level, acertou: Boolean(l.ok), tentativas: l.tries ?? 1, revisao: Boolean(l.review), criada_em: new Date(l.t).toISOString() }));
      for (let i = 0; i < rows.length; i += 500) await db.insert('respostas', rows.slice(i, i + 500));
    }
    await this.load();
  },
};

export const MASTER = .7;      // aproveitamento que indica domínio
export const MIN = 3;          // respostas mínimas para tirar conclusão (usado também no Acompanhamento)

const pct = list => (list.length ? list.filter(l => l.ok).length / list.length : null);

/** Situação de um conteúdo: aproveitamento, nível alcançado e se precisa de revisão. */
export function skillStats(log, skill) {
  const mine = log.filter(l => l.skill === skill);
  const perLevel = [0, 1, 2].map(n => mine.filter(l => l.level === n));
  let reached = -1;
  for (let n = 0; n < 3; n++) {
    const last = perLevel[n].slice(-6);
    if (last.length >= 2 && pct(last) >= MASTER) reached = n; else break;
  }
  const recent = mine.slice(-8);
  return {
    skill, name: SKILLS[skill], total: mine.length, ok: mine.filter(l => l.ok).length, pct: pct(mine),
    reached, reachedName: reached < 0 ? '—' : LEVELS[reached],
    review: recent.length >= MIN && pct(recent) < MASTER,
    unseen: mine.length === 0,
  };
}

/** Última revisão geral de um aluno (ou da turma, who = null), matéria por matéria. */
export function reviewResults(t, who, skills) {
  return skills.map(skill => {
    const mine = t.log.filter(l => l.review && l.who === who && l.skill === skill);
    const last = mine.filter(l => l.set === mine.at(-1)?.set);
    return { skill, total: last.length, state: !last.length ? 'falta' : pct(last) >= MASTER ? 'sabe' : 'rever' };
  });
}

/** Resumo de uma turma (who = null) ou de um aluno. */
export function summary(t, who = null) {
  const log = who ? t.log.filter(l => l.who === who) : t.log;
  const { list } = askable(t.year, t.taught);
  const skills = list.map(s => skillStats(log, s));
  return {
    log, skills,
    sets: new Set(log.map(l => l.set)).size, total: log.length,
    ok: log.filter(l => l.ok).length, wrong: log.filter(l => !l.ok).length, pct: pct(log),
    levels: [0, 1, 2].map(n => { const l = log.filter(x => x.level === n); return { name: LEVELS[n], total: l.length, pct: pct(l) }; }),
    reached: Math.max(-1, ...skills.map(s => s.reached)),
    review: skills.filter(s => s.review), unseen: skills.filter(s => s.unseen),
  };
}
