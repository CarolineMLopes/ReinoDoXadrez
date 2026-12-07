// Gabarito das questões de cada aula (aula.sheet). A ficha impressa foi retirada do site;
// o cálculo continua sendo usado pela conferência em js/dev/validar.js.
import { Game, pieceName } from '../core/game.js';
import { CLASSES, classifyAnswer } from '../activities/choices.js';
import { solutions } from '../activities/moves.js';

const classStep = q => (q.classify === 'moves' ? { fen: q.fen, ask: 'moves' } : { fen: q.fen, options: q.classify });

/** Texto do gabarito; calculado pelas regras sempre que possível. */
export function sheetKey(q) {
  if (q.solve) {
    const list = solutions({ fen: q.fen, goal: q.solve });
    return list.map(m => `${pieceName(m.piece)} de ${m.from} para ${m.to}${m.promotion ? `, virando ${pieceName(m.promotion)}` : ''}`).join('; ou ');
  }
  if (q.classify) return CLASSES[classifyAnswer(classStep(q))];
  if (q.movesOf) return new Game(q.fen, q.mode).movesFrom(q.movesOf).map(m => m.to).sort().join(', ');
  return q.key;
}
