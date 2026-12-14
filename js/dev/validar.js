// Confere o conteúdo com o chess.js. No console do navegador:
//   (await import('/js/dev/validar.js')).validar()
import { levels, complementares } from '../content/levels.js';
import { NUMEROS } from '../content/numeros.js';
import { Game } from '../core/game.js';
import { validateFen } from '../../vendor/chess.js';
import { activities } from '../activities/index.js';
import { tapAnswer } from '../activities/squares.js';
import { classifyAnswer } from '../activities/choices.js';
import { solutions } from '../activities/moves.js';
import { splitLesson } from '../core/lesson.js';
import { sheetKey } from '../views/sheet.js';

/** Procura, em largura, se dá para pegar todas as estrelas / capturar tudo. */
function reachable(step) {
  const start = new Game(step.fen);
  const targets = step.targets ?? [];
  const done = s => (step.type === 'goal' ? s.left.length === 0 : !/[kqrbnp]/.test(s.fen.split(' ')[0]));
  let queue = [{ fen: start.fen, left: targets, n: 0 }];
  const seen = new Set();
  while (queue.length && seen.size < 60000) {
    const next = [];
    for (const s of queue) {
      if (done(s)) return s.n;
      for (const m of new Game(s.fen).allMoves()) {
        if (step.only && m.piece !== step.only) continue;
        const g = new Game(s.fen);
        g.move(m.from, m.to, m.promotion);
        const left = s.left.filter(t => t !== m.to);
        const key = g.fen.split(' ')[0] + left;
        if (seen.has(key)) continue;
        seen.add(key);
        next.push({ fen: g.fen, left, n: s.n + 1 });
      }
    }
    queue = next;
  }
  return -1;
}

export async function validar() {
  const problems = [];
  const notes = [];
  let steps = 0;
  for (const y of levels.filter(l => l.modules)) for (const m of y.modules) for (const l of m.lessons) l.steps.forEach((s, i) => {
    steps++;
    const id = `${m.id}/${l.id}#${i + 1} ${s.type}`;
    const bad = t => problems.push(`${id}: ${t}`);
    try {
      if (!activities[s.type]) bad('tipo desconhecido');
      const matchFen = s.type === 'solve' || s.type === 'classify' || s.mode === 'match' ? s.fen : s.board?.mode === 'match' ? s.board.fen : null;
      if (matchFen) { const v = validateFen(matchFen); if (!v.ok) bad(v.error); }
      if (matchFen) {
        // o rei de quem NÃO joga não pode estar em xeque
        const p = matchFen.split(' ');
        const other = p[1] === 'w' ? 'b' : 'w';
        const g = new Game(matchFen, 'match');
        if (g.chess.isAttacked(g.kingSquare(other), p[1])) bad('posição impossível');
      }
      if (s.type === 'solve') {
        const list = solutions(s);
        if (!list.length) bad('sem solução');
        notes.push(`${id} [${s.goal}] ${list.map(x => x.san).join(' ')}`);
      }
      if (s.type === 'classify') {
        const a = classifyAnswer(s);
        if (s.ask !== 'moves' && !s.options.includes(a)) bad(`resposta ${a} fora das opções`);
        notes.push(`${id} => ${a}`);
      }
      if (s.type === 'tap' && !s.countAll) {
        const a = tapAnswer(s);
        if (!a?.length || (s.count && s.count > a.length)) bad('casas insuficientes');
        if (s.movesOf) notes.push(`${id} => ${a.join(' ')}`);
      }
      if (s.type === 'goal' || s.type === 'capture') {
        const n = reachable(s);
        if (n < 0) bad('impossível');
        notes.push(`${id} em ${n}`);
      }
      if (s.type === 'quiz' && !s.options[s.answer]) bad('resposta inexistente');
      if (s.type === 'demo') {
        for (const r of s.choices ?? [{ frames: s.frames }]) {
          let g = new Game(s.fen, s.mode ?? 'training');
          for (const f of r.frames) {
            if (f.fen) g = new Game(f.fen, s.mode ?? 'training');
            if (f.move && !g.move(f.move.slice(0, 2), f.move.slice(2, 4), f.move[4])) bad(`lance ilegal ${f.move}${r.label ? ` (${r.label})` : ''}`);
          }
          notes.push(`${id}${r.label ? ` [${r.label}]` : ''} final ${g.status()}`);
        }
      }
    } catch (e) { bad(e.message); }
  });
  // Toda lição precisa de explicação antes das perguntas
  for (const y of levels.filter(l => l.modules)) for (const m of y.modules) for (const l of m.lessons) {
    if (!splitLesson(l).explain.length) problems.push(`${m.id}/${l.id}: sem explicação`);
  }
  // Material do professor: tempos, lições citadas e gabaritos
  for (const y of levels.filter(l => l.aulas)) for (const a of y.aulas) {
    const mod = y.modules.find(m => m.id === a.mod);
    if (!mod) { problems.push(`${a.id}: módulo inexistente`); continue; }
    const min = a.plan.reduce((n, p) => n + p.min, 0);
    if (min !== 50) problems.push(`${a.id}: roteiro soma ${min} minutos`);
    a.lessons.forEach(l => { if (!mod.lessons.some(x => x.id === l)) problems.push(`${a.id}: lição ${l} inexistente`); });
    a.sheet.forEach((q, i) => {
      const key = sheetKey(q);
      if (!key) problems.push(`${a.id} ficha ${i + 1}: sem gabarito`);
      notes.push(`${a.id} ficha ${i + 1}: ${key}`);
    });
  }
  // os números da página inicial (js/content/numeros.js) precisam bater com as aulas de verdade
  const conta = {
    iniciantes: levels.find(l => l.id === 'em1')?.aulas.length,
    intermediarios: levels.find(l => l.id === 'em2')?.aulas.length,
    complementares: complementares.length,
    total: new Set(levels.flatMap(l => l.aulas.map(a => a.id))).size,
  };
  for (const [k, v] of Object.entries(conta)) if (NUMEROS[k] !== v) problems.push(`numeros.js: ${k} diz ${NUMEROS[k]}, mas o conteúdo tem ${v}`);
  // toda aula que a turma pode marcar precisa estar no catálogo do banco (supabase/02-aulas.sql),
  // senão o banco recusa a marcação ("Não foi possível salvar")
  try {
    const sql = await fetch('/supabase/02-aulas.sql').then(r => r.ok ? r.text() : Promise.reject());
    for (const id of new Set(levels.flatMap(l => l.aulas.map(a => a.id))))
      if (!sql.includes(`('${id}',`)) problems.push(`supabase/02-aulas.sql: falta a aula ${id} (a turma não consegue marcá-la)`);
  } catch { notes.push('supabase/02-aulas.sql não foi lido; catálogo do banco não conferido'); }
  return { steps, problems, notes };
}
