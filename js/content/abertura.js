// Fábrica de lições de abertura e leitura de lances em português.
import { Game, START } from '../core/game.js';
import { demo, solve } from './ano2/passos.js';

const PT = { K: 'R', Q: 'D', R: 'T', B: 'B', N: 'C' };
/** Notação em português: Nf3 → Cf3, exd8=Q+ → exd8=D+ */
export const pt = san => san.replace(/[KQRBN]/g, c => PT[c]);

/** Posição depois de uma lista de lances como 'e2e4'. */
export function pos(moves, start = START) {
  const g = new Game(start, 'match');
  moves.forEach(m => { if (!g.move(m.slice(0, 2), m.slice(2, 4), m[4])) throw new Error(`lance ilegal ${m}`); });
  return g.fen;
}

/** Notação, em português, de um lance em uma posição. */
export function notation(fen, move) {
  const g = new Game(fen, 'match');
  return pt(g.move(move.slice(0, 2), move.slice(2, 4), move[4]).san);
}

/**
 * line: [[lance, explicação]]; cor: lado que escolhe a abertura ('w' ou 'b'). Devolve:
 *  show  passo de demonstração com a notação escrita automaticamente, virado para quem usa a abertura
 *  after posição depois de n lances
 *  next  pergunta sobre o lance n (a partir de 0)
 */
export function opening(line, { cor = 'w' } = {}) {
  const moves = line.map(([m]) => m);
  const after = n => pos(moves.slice(0, n));
  const label = n => `${Math.floor(n / 2) + 1}${n % 2 ? '…' : '.'} ${notation(after(n), moves[n])}`;
  return {
    after,
    label,
    cor,
    show: (title, text) => ({ ...demo(title, text, START, [{ text: 'Posição inicial.' }, ...line.map(([move, why], n) => ({ move, text: `**${label(n)}**: ${why}` }))]), orientation: cor }),
    next: (n, hint) => solve('play', after(n), `Lance ${Math.floor(n / 2) + 1} das ${n % 2 ? 'pretas' : 'brancas'}`, 'Qual é o lance da linha estudada? Justifiquem.', hint, { accept: [moves[n]], explain: `**${label(n)}**`, orientation: n % 2 ? 'b' : undefined }),
  };
}
