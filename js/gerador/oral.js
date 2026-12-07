// Revisão oral: transforma qualquer exercício em pergunta com alternativas A, B, C, D.
// O professor lê, o aluno fala a letra; ninguém precisa tocar no tabuleiro.
import { SQUARES, isDark, mapFromFen } from '../core/game.js';
import { art, cap, col, row, at, dist, say, gameOf, moved, mates, ray } from './sorteio.js';

const LETTERS = ['A', 'B', 'C', 'D'];
const pieces = (fen, test) => Object.entries(mapFromFen(fen)).filter(([, p]) => test(p)).map(([s]) => s);
const isBlack = p => p !== p.toUpperCase();
const ringOf = ex => ex.marks?.ring?.[0];
const typeAt = (fen, sq) => mapFromFen(fen)[sq].toLowerCase();
const empty = fen => SQUARES.filter(s => !mapFromFen(fen)[s]);
const FACES = { p: 'o peão', r: 'a torre', b: 'o bispo', q: 'a dama', n: 'o cavalo', k: 'o rei' };

const walk = {
  0: ex => {
    const sq = ringOf(ex);
    const t = typeAt(ex.fen, sq);
    const near = empty(ex.fen).filter(s => !ex.answer.includes(s) && dist(s, sq) <= 3);
    return { text: `Para qual destas casas ${art(t)} pode ir?`, wrong: near };
  },
  1: ex => {
    const t = typeAt(ex.fen, ringOf(ex));
    const [a, b] = pieces(ex.fen, p => isBlack(p) && p !== 'k');
    const name = s => `Só ${FACES[typeAt(ex.fen, s)]} de ${s}`;
    const all = [name(a), name(b), 'As duas peças', 'Nenhuma delas'];
    const right = ex.answer.length === 2 ? 'As duas peças' : name(ex.answer[0]);
    return { text: `O que ${art(t)} branc${'qr'.includes(t) ? 'a' : 'o'} de ${ringOf(ex)} pode capturar?`, sets: all, right };
  },
};

/** Pergunta falada de cada exercício de marcar casas. */
const ORAL = {
  cores: { 0: ex => ({ text: `Qual destas casas é **${isDark(ex.answer[0]) ? 'escura' : 'clara'}**?`, wrong: SQUARES.filter(s => !ex.answer.includes(s)) }) },
  linhas: {
    1: ex => ({ text: `Qual destas casas está na mesma **${ex.answer[0][0] === ex.answer[1][0] ? 'vertical' : 'horizontal'}** da estrela?`, wrong: SQUARES.filter(s => !ex.answer.includes(s)) }),
    2: ex => ({ text: 'Qual destas casas está na **diagonal** entre as duas estrelas?', wrong: SQUARES.filter(s => !ex.answer.includes(s)) }),
  },
  enderecos: Object.fromEntries([0, 2].map(n => [n, ex => {
    const sq = ex.answer[0];
    const near = SQUARES.filter(s => s !== sq && (s[0] === sq[0] || s[1] === sq[1] || dist(s, sq) <= 2));
    return { text: `Qual letra está na casa **${sq}**?${n === 2 && ex.orientation ? ` Você vê pelo lado das **${ex.orientation === 'b' ? 'pretas' : 'brancas'}**.` : ''}`, wrong: near };
  }])),
  peao: walk, torre: walk, bispo: walk, dama: walk, cavalo: walk,
  rei: { 0: walk[0], 1: ex => ({ text: 'Para qual destas casas o rei branco pode ir?', wrong: empty(ex.fen).filter(s => dist(s, ringOf(ex)) === 1 && !ex.answer.includes(s)) }) },
  promocao: { 0: ex => ({ text: 'Qual destes peões pode promover **neste lance**?', wrong: pieces(ex.fen, p => p === 'P').filter(s => !ex.answer.includes(s)) }) },
  xeque: { 1: ex => ({ text: 'Qual destas peças pretas dá xeque no rei branco?', wrong: pieces(ex.fen, p => isBlack(p) && p !== 'k').filter(s => !ex.answer.includes(s)) }) },
  pastor: { 0: () => ({ text: 'Qual destas casas das pretas o Pastorzinho ataca?', wrong: ['d7', 'e7', 'g7', 'h7', 'c7'] }) },
  enpassant: { 0: ex => {
    const to = ex.answer[0];
    const side = at(col(to), 5);
    return { text: ex.text.replace(/Marque.*$/, 'Em qual destas casas **chega** o peão branco que captura en passant?'), wrong: [side, at(col(to), 7), ...pieces(ex.fen, p => p === 'P').map(s => at(col(s), 6))] };
  } },
  descoberto: { 0: ex => ({ text: `Se a peça de **${ringOf(ex)}** sair da linha, qual peça fica descoberta e dá xeque?`, wrong: pieces(ex.fen, p => !isBlack(p)).filter(s => !ex.answer.includes(s)) }) },
  fpeoes: { 2: ex => {
    const r = row(ex.answer[0]);
    const text = list => list.join(', ');
    const shift = (dr, dc = 0) => ex.answer.map(s => at(col(s) + dc, r + dr));
    const right = text(ex.answer);
    const others = [shift(-1), shift(1), shift(0, 1), shift(0, -1)].filter(l => l.every(Boolean)).slice(0, 3).map(text);
    return { text: `Quais são as três casas-chave do peão de ${ringOf(ex)}?`, sets: [right, ...others], right };
  } },
};

// ---------- lances ----------
const linesTo = (m, g) => {
  const dirs = m.piece === 'r' ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : m.piece === 'b' ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : [];
  return dirs.map(([dc, dr]) => ray(m.to, dc, dr).filter(s => g.piece(s)).slice(0, 2).map(s => g.piece(s)));
};
/** Lances que também seriam defensáveis não podem aparecer como alternativa errada. */
const CLEAR = {
  pastor: (m, g, ex) => (/h5/.test(ex.text) ? gameOf(g.fen).allMoves().some(x => x.from === 'd1' && x.to === 'h5') && !g.chess.attackers('h5', 'b').length : mates(g.fen).length > 0),
  taticas: (m, g) => !m.captured && pieces(g.fen, isBlack).filter(s => g.chess.attackers(s, 'w').includes(m.to)).length < 2 && !linesTo(m, g).some(([a, b]) => a?.color === 'b' && (b?.color === 'b')) && !(m.piece === 'n' && g.chess.isCheck()),
  ftorres: (m, g, ex) => (/Philidor/.test(ex.title) ? m.piece === 'r' && !(ex.title.includes('mude') && m.to[0] === 'h') : !(ex.title.includes('passo 2') && m.to[0] === 'd')),
};

function moveOptions(ex, rng) {
  const g = gameOf(ex.fen);
  const ok = ex.accept.map(say);
  const pool = g.allMoves().filter(m => !ok.includes(say(m)) && (!/mate em|Mate/.test(ex.title) || !m.san.endsWith('#')));
  const clear = ex.skill === 'pastor' && ex.level === 1 ? null : CLEAR[ex.skill];
  const good = pool.filter(m => !clear || clear(m, moved(ex.fen, m), ex));
  // primeiro os lances que confundem: xeques, capturas e os da mesma peça
  const best = ex.accept[0];
  const tempting = rng.shuffle(good.filter(m => /[+x]/.test(m.san) || m.from === best.from || m.piece === best.piece));
  const rest = rng.shuffle(good.filter(m => !tempting.includes(m)));
  const seen = new Set();
  return [...tempting, ...rest].filter(m => !seen.has(say(m)) && seen.add(say(m))).slice(0, 3)
    .map(m => [cap(say(m)), ex.why?.(m, moved(ex.fen, m)).replace('Você jogou', 'Esse lance é') ?? 'Não é o lance pedido.']);
}

// ---------- conversão ----------
export function toOral(ex, rng) {
  const finish = (options, extra) => {
    const right = options.findIndex(o => o.right);
    return { ...ex, kind: 'quiz', mode: undefined, accept: undefined, answer: undefined, need: undefined, why: undefined, ...extra, options, lettered: true, key: extra?.labels ? `letra ${LETTERS[right]} (${Object.keys(extra.labels)[right]})` : `letra ${LETTERS[right]}: ${options[right].label}` };
  };
  if (ex.kind === 'quiz') return finish(ex.options, { text: ex.text?.replace('Escreva o endereço da casa marcada.', 'Qual é o endereço da casa marcada?') });

  if (ex.kind === 'move') {
    const wrong = moveOptions(ex, rng);
    if (wrong.length < 2) return null;
    const turn = /vez das/i.test(`${ex.text}`) ? '' : `Vez das **${ex.fen.split(' ')[1] === 'w' ? 'brancas' : 'pretas'}**.`;
    const read = ex.title.match(/^Jogue (.+)$/);
    const options = rng.shuffle([{ label: cap(say(ex.accept[0])), right: true }, ...wrong.map(([label, why]) => ({ label, why }))]);
    const text = read ? `Que lance é **${read[1]}**?` : [ex.text.replace('um(a) **cravada', 'uma **cravada').replace('um(a)', 'um').replace(/ (Justifique|Apresente o cálculo|Conte como pensou|Explique como pensou|Explique por que as outras opções não servem|Compare com outra possibilidade e justifique)\.$/, ''), turn, !/\?/.test(ex.text) && 'Qual destes lances?'].filter(Boolean).join(' ');
    return finish(options, { title: read ? `Leia: ${read[1]}` : ex.title, text });
  }

  const o = ORAL[ex.skill][ex.level](ex);
  if (o.sets) return finish((ex.skill === 'fpeoes' ? rng.shuffle(o.sets) : o.sets).map(label => (label === o.right ? { label, right: true } : { label, why: 'Confira casa por casa.' })), { text: o.text });
  const hidden = new Set([...(ex.marks?.target ?? [])]);
  const right = rng.pick(ex.answer.filter(s => !hidden.has(s)));
  const wrong = rng.shuffle([...new Set(o.wrong)].filter(s => s && s !== right && !ex.answer.includes(s) && !hidden.has(s))).slice(0, 3);
  if (!right || !wrong.length) return null;
  const order = rng.shuffle([right, ...wrong]);
  const labels = Object.fromEntries(order.map((s, i) => [s, LETTERS[i]]));
  return finish(order.map((s, i) => (s === right ? { label: `Letra ${LETTERS[i]}`, right: true } : { label: `Letra ${LETTERS[i]}`, why: ex.skill === 'descoberto' && s === ringOf(ex) ? 'Essa é a peça que sai da linha.' : ex.why(s) })), { title: ex.title.replace(/^Encontre .+/, 'Qual letra?').replace(/^Complete a (.)/, (m, l) => `A ${l}`), text: o.text, labels });
}

export { LETTERS };
