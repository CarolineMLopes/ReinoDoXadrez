// Camada fina sobre o chess.js. Dois modos:
//  - 'match'    regras completas (turnos, xeque, mate, afogamento)
//  - 'training' só a movimentação: o mesmo lado joga sempre e não precisa haver rei
import { Chess } from '../../vendor/chess.js';

export const EMPTY = '8/8/8/8/8/8/8/8';
export const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
export const FILES = [...'abcdefgh'];
export const SQUARES = [8, 7, 6, 5, 4, 3, 2, 1].flatMap(r => FILES.map(f => f + r));
export const isDark = sq => (FILES.indexOf(sq[0]) + Number(sq[1])) % 2 === 1;

const PIECE_NAMES = { k: 'rei', q: 'dama', r: 'torre', b: 'bispo', n: 'cavalo', p: 'peão' };
const FEMININE = new Set(['q', 'r']);
export const pieceName = type => PIECE_NAMES[type];
export const pieceLabel = ({ type, color }) => {
  const f = FEMININE.has(type);
  return `${PIECE_NAMES[type]} ${color === 'w' ? (f ? 'branca' : 'branco') : (f ? 'preta' : 'preto')}`;
};

const complete = fen => (fen.includes(' ') ? fen : `${fen} w - - 0 1`);

export class Game {
  constructor(fen = EMPTY, mode = 'training') {
    this.mode = mode;
    this.startFen = complete(fen);
    this.reset();
  }

  #load(fen) { this.chess = new Chess(fen, { skipValidation: true }); }

  reset() { this.#load(this.startFen); this.history = []; this.last = null; }
  load(fen) { this.startFen = complete(fen); this.reset(); }

  get fen() { return this.chess.fen(); }
  get turn() { return this.chess.turn(); }
  piece(sq) { return this.chess.get(sq) || null; }

  /** [{square, type, color}] */
  pieces() { return this.chess.board().flat().filter(Boolean); }

  movesFrom(square) { return this.chess.moves({ square, verbose: true }); }
  allMoves() { return this.chess.moves({ verbose: true }); }

  move(from, to, promotion) {
    const before = this.fen;
    let mv;
    try { mv = this.chess.move({ from, to, promotion }); } catch { return null; }
    this.history.push({ fen: before, last: this.last });
    this.last = { from, to };
    // 'guerra': como o treino (não precisa de rei), mas brancas e pretas jogam alternadamente
    if (this.mode === 'training') {
      // devolve a vez para o mesmo lado
      const parts = this.fen.split(' ');
      parts[1] = mv.color;
      parts[3] = '-';
      this.#load(parts.join(' '));
    }
    return mv;
  }

  /**
   * Movimento livre (Tabuleiro livre): leva a peça para qualquer casa, sem conferir regras,
   * capturando o que estiver lá. to = null tira a peça do tabuleiro. A vez passa para a outra cor.
   */
  place(from, to) {
    const p = this.piece(from);
    if (!p || from === to) return null;
    const captured = to ? this.piece(to) : null;
    this.history.push({ fen: this.fen, last: this.last });
    this.chess.remove(from);
    if (to) { this.chess.remove(to); this.chess.put(p, to); }
    const parts = this.fen.split(' ');
    parts[1] = p.color === 'w' ? 'b' : 'w';
    parts[3] = '-';
    this.#load(parts.join(' '));
    this.last = to ? { from, to } : null;
    return { from, to, color: p.color, piece: p.type, captured: captured?.type, free: true };
  }

  /** Põe uma peça ({type, color}) numa casa (Tabuleiro livre: devolver peça tirada). Não muda a vez. */
  add(sq, p) {
    this.history.push({ fen: this.fen, last: this.last });
    this.chess.remove(sq);
    this.chess.put(p, sq);
    const parts = this.fen.split(' ');
    parts[3] = '-';
    this.#load(parts.join(' '));
    this.last = null;
    return true;
  }

  undo() {
    const prev = this.history.pop();
    if (!prev) return false;
    this.#load(prev.fen);
    this.last = prev.last;
    return true;
  }

  kingSquare(color = this.turn) {
    return this.pieces().find(p => p.type === 'k' && p.color === color)?.square ?? null;
  }

  /** 'check' | 'mate' | 'stalemate' | 'draw' | 'none' */
  status() {
    if (this.mode === 'training' || !this.kingSquare()) return 'none';
    if (this.chess.isCheckmate()) return 'mate';
    if (this.chess.isStalemate()) return 'stalemate';
    if (this.chess.isCheck()) return 'check';
    if (this.chess.isInsufficientMaterial()) return 'draw';
    return 'none';
  }

  /** O lance seria normal para a peça, mas deixaria o próprio rei em xeque? */
  leavesKingInCheck(from, to) {
    const p = this.piece(from);
    const king = this.kingSquare();
    if (!p || p.color !== this.turn || !king || this.mode !== 'match') return false;
    if (p.type === 'k') {
      const df = Math.abs(from.charCodeAt(0) - to.charCodeAt(0));
      const dr = Math.abs(from[1] - to[1]);
      return Math.max(df, dr) === 1 && this.piece(to)?.color !== p.color;
    }
    // sem o rei (trocado por um peão parado), o chess.js não filtra lances por xeque
    const probe = new Chess(this.fen, { skipValidation: true });
    probe.remove(king);
    probe.put({ type: 'p', color: p.color }, king);
    return probe.moves({ square: from, verbose: true }).some(m => m.to === to);
  }
}

/** Converte {e4:'P', ...} em FEN (só a parte das peças). */
export function fenFromMap(map) {
  return [8, 7, 6, 5, 4, 3, 2, 1].map(r => {
    let row = '', gap = 0;
    for (const f of FILES) {
      const c = map[f + r];
      if (!c) { gap++; continue; }
      if (gap) row += gap;
      gap = 0;
      row += c;
    }
    return row + (gap || '');
  }).join('/');
}

export function mapFromFen(fen) {
  const map = {};
  fen.split(' ')[0].split('/').forEach((row, i) => {
    let f = 0;
    for (const c of row) {
      if (/\d/.test(c)) f += Number(c);
      else map[FILES[f++] + (8 - i)] = c;
    }
  });
  return map;
}
