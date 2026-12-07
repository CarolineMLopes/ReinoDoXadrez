// Teste em massa do gerador de atividades. No console do navegador:
//   await (await import('/js/dev/validar-atividades.js')).validarAtividades()
import { levels } from '../content/levels.js';
import { askable } from '../gerador/conteudos.js';
import { buildReview, REVIEW_SIZES, buildSet, buildExam, hasExams, GENERATORS } from '../gerador/montar.js';
import { legal, gameOf, mapFromFen } from '../gerador/sorteio.js';
import { validateFen } from '../../vendor/chess.js';

const SKILL_OF = { p: 'peao', n: 'cavalo', b: 'bispo', r: 'torre', q: 'dama', k: 'rei' };

export function check(ex, known, list) {
  const bad = [];
  if (!list.includes(ex.skill)) bad.push('conteúdo não ensinado');
  if (!ex.hint) bad.push('sem dica');
  if (!ex.explain) bad.push('sem explicação');
  if (!ex.key || /undefined|null/.test(ex.key + ex.text + ex.hint + ex.explain)) bad.push('texto incompleto');
  if (ex.fen) {
    const map = mapFromFen(ex.fen);
    // nomes e valores mostram uma peça isolada como ilustração
    if (!['valor', 'montagem'].includes(ex.skill)) for (const p of Object.values(map)) if (!known.has(SKILL_OF[p.toLowerCase()])) bad.push(`peça não ensinada: ${p}`);
    const kings = Object.values(map).filter(p => p === 'K').length + Object.values(map).filter(p => p === 'k').length;
    if (kings === 2 && ex.skill !== 'montagem') { if (!validateFen(ex.fen).ok || !legal(ex.fen)) bad.push('posição ilegal'); }
    else if (!['valor', 'montagem', 'guerra'].includes(ex.skill) && known.has('rei') && Object.keys(map).length && !(ex.skill === 'fpeoes' && ex.level === 2)) bad.push('sem os dois reis');
    if (ex.kind === 'move' && kings !== 2) bad.push('lance sem reis');
  }
  if (ex.kind === 'quiz') {
    if (ex.options.filter(o => o.right).length !== 1) bad.push('resposta certa não é única');
    if (new Set(ex.options.map(o => o.label)).size !== ex.options.length) bad.push('opções repetidas');
    if (ex.options.some(o => !o.right && !o.why)) bad.push('erro sem indicação');
    if (ex.options.length < 2) bad.push('poucas opções');
  }
  if (ex.kind === 'squares') {
    if (!ex.answer.length || ex.need > ex.answer.length || new Set(ex.answer).size !== ex.answer.length) bad.push('resposta inválida');
    if (!ex.why?.('a1')) bad.push('erro sem indicação');
  }
  if (ex.kind === 'move') {
    const all = gameOf(ex.fen).allMoves();
    if (!ex.accept.length) bad.push('sem solução');
    for (const a of ex.accept) if (!all.some(m => m.from === a.from && m.to === a.to && m.promotion === a.promotion)) bad.push('solução ilegal');
    if (/mate em um|xeque-mate em um|Mate em \*\*1/i.test(ex.text + ex.title) || ex.title === 'Último degrau') {
      const m = all.filter(x => x.san.endsWith('#'));
      if (m.length !== ex.accept.length) bad.push(`mates: ${m.length}, aceitos: ${ex.accept.length}`);
    }
    if (!ex.why) bad.push('erro sem indicação');
  }
  return bad;
}

export async function validarAtividades(rounds = 2, only = null) {
  const problems = [];
  let total = 0;
  const short = [];
  for (const y of levels.filter(l => !only || l.id === only)) {
    for (let n = 1; n <= y.aulas.length; n++) {
      const turma = { year: y.id, taught: y.aulas.slice(0, n).map(a => a.id), log: [] };
      const { known, list } = askable(y.id, turma.taught);
      for (let r = 0; r < rounds; r++) {
        const items = buildSet(turma, { focus: r % 2 ? 'auto' : turma.taught.at(-1), size: 8, seed: n * 1000 + r });
        if (items.length < 8) short.push(`${y.id} até a aula ${n}: ${items.length}`);
        if (new Set(items.map(i => i.level)).size < 3) problems.push(`${y.id} aula ${n}: faltam níveis`);
        for (const ex of items) { total++; check(ex, known, list).forEach(b => problems.push(`${y.id} aula ${n} ${ex.skill}/${ex.level} “${ex.title}”: ${b} ${ex.fen ?? ''}`)); }
        await new Promise(s => setTimeout(s));
      }
      // revisão geral: toda matéria aparece, com a quantidade pedida
      REVIEW_SIZES.forEach(([per], size) => {
        const items = buildReview(turma, { size, seed: n });
        for (const s of list) if (items.filter(i => i.skill === s).length !== per.length) problems.push(`${y.id} aula ${n}: revisão sem ${s} (tamanho ${size})`);
        for (const ex of items) if (ex.kind !== 'quiz' || !ex.lettered || /\b(Marque|Mostre|Jogue|Toque|faça o lance)\b/i.test(`${ex.title} ${ex.text}`)) problems.push(`revisão com interação: ${ex.skill}/${ex.level} ${ex.title} ${ex.text}`);
        for (const ex of items) { const os = ex.options.map(o => o.label); if (ex.options.filter(o => o.right).length !== 1 || os.length < 2 || os.length > 4 || new Set(os).size !== os.length || (ex.labels && Object.keys(ex.labels).length !== os.length)) problems.push(`alternativas: ${ex.skill}/${ex.level} ${os.join(" | ")}`); total++; check(ex, known, list).forEach(b => problems.push(`revisão ${y.id} aula ${n} ${ex.skill}/${ex.level}: ${b}`)); }
      });
      await new Promise(s => setTimeout(s));
    }
    if (hasExams(y.id)) for (const sem of [1, 2]) {
      const a = buildExam(y.id, 2027, sem);
      const b = buildExam(y.id, 2027, sem);
      if (JSON.stringify(a.items.map(i => i.key)) !== JSON.stringify(b.items.map(i => i.key))) problems.push(`prova ${y.id} ${sem}: não se repete igual`);
      if (a.items.length !== 10) problems.push(`prova ${y.id} ${sem}: ${a.items.length} questões`);
      const ids = new Set(a.aulas.map(x => x.id));
      const allowed = askable(y.id, sem === 1 ? [...ids] : y.aulas.map(x => x.id));
      a.items.forEach(ex => { total++; check(ex, allowed.known, allowed.list).forEach(x => problems.push(`prova ${y.id} ${sem} ${ex.skill}: ${x}`)); });
    }
  }
  return { total, problems: [...new Set(problems)], short, generators: Object.keys(GENERATORS).length };
}
