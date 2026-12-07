// Sorteio com semente (a mesma semente gera a mesma prova) e ajudantes de posição.
import { Game, FILES, SQUARES, fenFromMap, mapFromFen, pieceName } from '../core/game.js';
import { validateFen } from '../../vendor/chess.js';

export function makeRng(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (min, max) => min + Math.floor(next() * (max - min + 1)),
    pick: list => list[Math.floor(next() * list.length)],
    chance: p => next() < p,
    shuffle(list) {
      const r = [...list];
      for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
      return r;
    },
  };
}

export function hash(text) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

// ---------- geometria ----------
export const col = sq => FILES.indexOf(sq[0]);
export const row = sq => Number(sq[1]);
export const at = (c, r) => (c >= 0 && c < 8 && r >= 1 && r <= 8 ? FILES[c] + r : null);
export const dist = (a, b) => Math.max(Math.abs(col(a) - col(b)), Math.abs(row(a) - row(b)));
export const EDGE = SQUARES.filter(s => 'ah'.includes(s[0]) || '18'.includes(s[1]));
/** Casas em linha reta a partir de sq. */
export function ray(sq, dc, dr) {
  const out = [];
  for (let c = col(sq) + dc, r = row(sq) + dr; at(c, r); c += dc, r += dr) out.push(at(c, r));
  return out;
}

// ---------- posições ----------
export const fenOf = (map, turn = 'w', rest = '- - 0 1') => `${fenFromMap(map)} ${turn} ${rest}`;
export { mapFromFen };

/** Posição legal: um rei de cada lado, peões fora das pontas e quem não joga não está em xeque. */
export function legal(fen) {
  if (!validateFen(fen).ok) return false;
  const g = new Game(fen, 'match');
  const other = g.turn === 'w' ? 'b' : 'w';
  const [a, b] = [g.kingSquare('w'), g.kingSquare('b')];
  return dist(a, b) > 1 && !g.chess.isAttacked(g.kingSquare(other), g.turn);
}

/** Coloca peças em casas livres. spec: [['K', casas?], ...] */
export function scatter(rng, spec) {
  const map = {};
  for (const [piece, squares] of spec) {
    const pool = (squares ?? SQUARES).filter(s => !map[s] && !('Pp'.includes(piece) && '18'.includes(s[1])));
    if (!pool.length) return null;
    map[rng.pick(pool)] = piece;
  }
  return map;
}

/** Repete uma tentativa até dar certo. */
export function attempt(fn, times = 300) {
  for (let i = 0; i < times; i++) { const r = fn(); if (r) return r; }
  return null;
}

export const gameOf = fen => new Game(fen, 'match');
export const moved = (fen, m) => { const g = gameOf(fen); g.move(m.from, m.to, m.promotion); return g; };
export const mates = fen => gameOf(fen).allMoves().filter(m => m.san.endsWith('#'));

const ART = { k: 'o rei', q: 'a dama', r: 'a torre', b: 'o bispo', n: 'o cavalo', p: 'o peão' };
export const art = t => ART[t];
export const cap = s => s[0].toUpperCase() + s.slice(1);
export const say = m => `${pieceName(m.piece)} de ${m.from} para ${m.to}${m.promotion ? `, virando ${pieceName(m.promotion)}` : ''}`;

/** Mate em dois: primeiro lance que força o mate contra qualquer resposta. */
export function matesInTwo(fen) {
  return gameOf(fen).allMoves().filter(m => {
    const g = moved(fen, m);
    const replies = g.allMoves();
    if (!replies.length) return false;
    const base = g.fen;
    return replies.every(r => moved(base, r).allMoves().some(x => x.san.endsWith('#')));
  });
}
