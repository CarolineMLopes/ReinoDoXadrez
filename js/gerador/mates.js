// Exercícios de xeque-mate: validação exata dos lances (busca completa com o chess.js)
// e geração de posições novas, conferidas pela busca e pelo motor Stockfish.
import { Chess } from '../../vendor/chess.js';
import { FILES, fenFromMap } from '../core/game.js';
import { motor } from '../core/motor.js';

export const uciOf = m => m.from + m.to + (m.promotion ?? '');
const mv = m => ({ from: m.from, to: m.to, promotion: m.promotion });

/** Lances que dão mate imediato. */
export function matesEm1(g) {
  return g.moves({ verbose: true }).filter(m => { g.move(mv(m)); const x = g.isCheckmate(); g.undo(); return x; });
}

/**
 * O lance força mate em até `n` lances (n = 1 ou 2)? Busca completa: depois do lance,
 * toda defesa possível precisa permitir mate imediato.
 */
export function forcaMate(fen, lance, n) {
  const g = new Chess(fen);
  try { g.move(mv(lance)); } catch { return false; }
  if (g.isCheckmate()) return true;
  if (n < 2) return false;
  const defesas = g.moves({ verbose: true });
  if (!defesas.length) return false; // afogamento
  return defesas.every(d => { g.move(mv(d)); const ok = matesEm1(g).length > 0; g.undo(); return ok; });
}

const PT = { K: 'R', Q: 'D', R: 'T', B: 'B', N: 'C' };
/** Lance em notação algébrica com as letras em português (D = dama, T = torre, C = cavalo...). */
export const sanPt = san => san.replace(/[KQRBN]/g, c => PT[c]);

/** Sequência de lances (UCI) a partir da posição, em notação portuguesa: "1. Tb8+ Rh7 2. Th8#". */
export function linha(fen, lances) {
  const g = new Chess(fen);
  let n = 1; // numeração do exercício, não a da partida original
  const out = [];
  lances.forEach((u, i) => {
    const preta = g.turn() === 'b';
    const m = g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    out.push(`${!preta ? `${n}. ` : i === 0 ? `${n}... ` : ''}${sanPt(m.san)}`);
    if (preta) n++;
  });
  return out.join(' ');
}

// ---------- geração ----------
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const adj = (a, b) => Math.abs(a.charCodeAt(0) - b.charCodeAt(0)) <= 1 && Math.abs(a[1] - b[1]) <= 1;

/** Posição de ataque ao rei: rei preto abrigado atrás de peões, peças brancas espalhadas. */
function sortear() {
  const map = {};
  const put = (sq, p) => { if (!map[sq]) map[sq] = p; };
  const kf = rnd(8);
  const kr = Math.random() < .8 ? 8 : 7;
  const bk = FILES[kf] + kr;
  put(bk, 'k');
  for (const df of [-1, 0, 1]) {
    const f = FILES[kf + df];
    if (f && Math.random() < .65) put(f + (kr === 8 && Math.random() < .75 ? 7 : 6), 'p');
  }
  for (let i = rnd(3); i > 0; i--) { const t = pick(['r', 'n', 'b', 'q', 'p']); put(FILES[rnd(8)] + (t === 'p' ? 4 + rnd(3) : 4 + rnd(5)), t); }
  const wk = FILES[rnd(8)] + (1 + rnd(3));
  put(wk, 'K');
  for (let i = 1 + rnd(3); i > 0; i--) put(FILES[rnd(8)] + (1 + rnd(8)), pick(['Q', 'R', 'R', 'B', 'N', 'B', 'N']));
  for (let i = rnd(3); i > 0; i--) put(FILES[rnd(8)] + (2 + rnd(4)), 'P');
  if (map[wk] !== 'K' || map[bk] !== 'k' || adj(wk, bk)) return null;
  const fen = `${fenFromMap(map)} w - - 0 1`;
  let g;
  try { g = new Chess(fen); } catch { return null; }
  if (g.isAttacked(bk, 'w') || g.isCheck() || g.moves().length < 3) return null;
  return fen;
}

/** Troca as cores e espelha as fileiras: o exercício passa a ser das pretas. */
function espelhar(fen) {
  const [board] = fen.split(' ');
  const rows = board.split('/').reverse().map(r => [...r].map(c => (/[a-z]/.test(c) ? c.toUpperCase() : c.toLowerCase())).join(''));
  return `${rows.join('/')} b - - 0 1`;
}
const espelharLance = u => u.replace(/[1-8]/g, d => String(9 - d));

/**
 * Gera um exercício novo de mate em `n` (1 ou 2). Devolve { fen, solucao } ou null se o tempo acabar.
 * Cada posição aceita passa por duas conferências independentes: a busca completa do chess.js
 * e a análise do Stockfish, que precisa encontrar exatamente o mesmo número de lances.
 */
export async function gerarMate(n, { limite = 15000 } = {}) {
  const fim = Date.now() + limite;
  while (Date.now() < fim) {
    // vários sorteios rápidos por rodada sem travar a página
    for (let i = 0; i < 60; i++) {
      const fen = sortear();
      if (!fen) continue;
      const g = new Chess(fen);
      const m1 = matesEm1(g);
      if (n === 1) {
        if (m1.length < 1 || m1.length > 2) continue;
        const sf = await motor.analisar(fen, { depth: 6 });
        if (sf.mate !== 1) continue;
        return montar(fen, [uciOf(m1[0])]);
      }
      if (m1.length) continue;
      // candidatos a mate em 2 são conferidos primeiro pelo motor (rápido) e depois pela busca completa
      if (!g.moves({ verbose: true }).some(m => m.san.includes('+') || m.captured || m.promotion)) continue;
      const sf = await motor.analisar(fen, { depth: 8 });
      if (sf.mate !== 2 || sf.pv.length < 3) continue;
      const [a, b, c] = sf.pv;
      if (!forcaMate(fen, { from: a.slice(0, 2), to: a.slice(2, 4), promotion: a[4] }, 2)) continue;
      return montar(fen, [a, b, c]);
    }
    await new Promise(r => setTimeout(r, 0));
  }
  return null;
}

// metade dos exercícios gerados fica para as pretas
const montar = (fen, solucao) => (Math.random() < .5 ? { fen, solucao } : { fen: espelhar(fen), solucao: solucao.map(espelharLance) });
