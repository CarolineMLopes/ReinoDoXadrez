// Gabarito das fichas dos planos de aula. Quando a questão não traz a resposta escrita (key),
// ela é calculada no motor de xadrez a partir da posição: casas possíveis, lance pedido ou
// classificação (xeque, xeque-mate ou afogamento). Assim o professor vê a resposta no plano.
import { Game } from '../core/game.js';

const PT = { K: 'R', Q: 'D', R: 'T', B: 'B', N: 'C' };
const pt = san => san.replace(/[KQRBN]/g, c => PT[c]);
const ordem = (a, b) => a.localeCompare(b);

// lances que resolvem cada tipo de questão "Desenhe uma seta"
const RESOLVE = {
  mate: m => m.san.endsWith('#'),
  block: m => m.piece !== 'k' && !m.captured,
  promote: m => m.promotion === 'q',
  castleK: m => m.flags.includes('k'),
  enPassant: m => m.flags.includes('e'),
};
const STATUS = { mate: 'Xeque-mate', stalemate: 'Afogamento (empate)', check: 'Xeque' };

/** Resposta da questão da ficha, em texto; '' se não der para calcular. */
export function gabarito(q) {
  if (q.key) return q.key;
  if (!q.fen) return '';
  try {
    if (q.movesOf) {
      const g = new Game(q.fen, q.mode ?? 'training');
      const casas = [...new Map(g.movesFrom(q.movesOf).map(m => [m.to, m])).values()]
        .sort((a, b) => ordem(a.to, b.to))
        .map(m => (m.captured ? `${m.to} (captura)` : m.to));
      return casas.length ? `${casas.length} ${casas.length === 1 ? 'casa' : 'casas'}: ${casas.join(', ')}` : 'Nenhuma casa';
    }
    const g = new Game(q.fen, 'match');
    if (q.classify) return STATUS[g.status()] ?? '';
    const ok = RESOLVE[q.solve];
    if (ok) {
      const lances = [...new Set(g.allMoves().filter(ok).map(m => pt(m.san)))];
      return lances.join(' ou ');
    }
  } catch { /* posição que o motor não aceita: fica sem gabarito */ }
  return '';
}
