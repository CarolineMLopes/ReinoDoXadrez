// Atividades de mover peças: chegar às estrelas, capturar e resolver posições.
import { h } from '../core/dom.js';
import { Game } from '../core/game.js';
import { Board } from '../components/board.js';

/** targets: [casas com estrela]  only: peça que pode mover  promo: peça exigida na promoção */
export function goal(step, ctx) {
  let left = [...step.targets];
  const counter = h('div', { class: 'counter', 'aria-live': 'polite' });
  const show = () => { counter.textContent = `Estrelas: ${step.targets.length - left.length} de ${step.targets.length}`; };
  const board = new Board({
    fen: step.fen, interact: 'move', only: step.only, controls: ['reset'],
    onReset: () => { if (!ctx.finished) { left = [...step.targets]; board.mark('target', left); show(); } },
    onIllegal: () => ctx.note(ctx.byBand(step.hint) ?? 'Siga as bolinhas do tabuleiro.'),
    onMove(mv) {
      if (!left.includes(mv.to)) return;
      left = left.filter(s => s !== mv.to);
      board.mark('target', left);
      show();
      if (!left.length) { board.lock(); board.tools.reset.disabled = true; ctx.correct(step.explain); }
    },
  });
  board.mark('target', left);
  show();
  return [board.el, counter];
}

/** Capturar todas as peças pretas (elas ficam paradas). */
export function capture(step, ctx) {
  const total = new Game(step.fen).pieces().filter(p => p.color === 'b').length;
  const counter = h('div', { class: 'counter', 'aria-live': 'polite' });
  const left = () => board.game.pieces().filter(p => p.color === 'b').length;
  const show = () => { counter.textContent = `Capturas: ${total - left()} de ${total}`; };
  const board = new Board({
    fen: step.fen, interact: 'move', only: step.only, controls: ['undo', 'reset'],
    onReset: () => show(),
    onIllegal: () => ctx.note(ctx.byBand(step.hint) ?? 'Siga as bolinhas do tabuleiro.'),
    onMove() {
      show();
      if (left() === 0) { board.lock(); Object.values(board.tools).forEach(t => { t.disabled = true; }); ctx.correct(step.explain); }
    },
  });
  // ao desfazer, o contador acompanha
  board.tools.undo.addEventListener('click', show);
  show();
  return [board.el, counter];
}

/** Cada objetivo recebe o lance e o jogo já com o lance feito. */
const GOALS = {
  mate: (mv, g) => g.status() === 'mate',
  stalemate: (mv, g) => g.status() === 'stalemate',
  escape: () => true, // qualquer lance legal tira o rei do xeque
  flee: mv => mv.piece === 'k' && !mv.captured,
  block: mv => mv.piece !== 'k' && !mv.captured,
  capture: mv => Boolean(mv.captured),
  castleK: mv => mv.flags.includes('k'),
  castleQ: mv => mv.flags.includes('q'),
  enPassant: mv => mv.flags.includes('e'),
  // lance exato da sequência estudada: accept ['e2e4']
  play: (mv, g, step) => step.accept.includes(mv.from + mv.to),
  promote: (mv, g, step) => Boolean(mv.promotion) && (!step.promo || mv.promotion === step.promo),
};

/** Lances que cumprem o objetivo do passo. */
export function solutions(step) {
  const game = new Game(step.fen, 'match');
  return game.allMoves().filter(m => {
    const g = new Game(step.fen, 'match');
    return GOALS[step.goal](g.move(m.from, m.to, m.promotion), g, step);
  });
}

/** Um lance que cumpre o objetivo. Lance errado volta sozinho. */
export function solve(step, ctx) {
  const answers = solutions(step);
  const feedback = {
    stalemate: 'Cuidado: esse lance afoga o rei e a partida empata!',
    check: 'É xeque, mas o rei ainda escapa.',
  };
  const board = new Board({
    fen: step.fen, mode: 'match', interact: 'move', showStatus: true,
    side: step.fen.split(' ')[1], orientation: step.orientation,
    onIllegal(from, to, reason) {
      ctx.note(reason === 'king' ? 'Esse lance não vale: seu rei ficaria em xeque.' : 'Essa peça não chega lá. Siga as bolinhas.');
    },
    onMove(mv, b) {
      if (GOALS[step.goal](mv, b.game, step)) { b.lock(); ctx.correct(step.explain); return; }
      const st = b.game.status();
      b.lock();
      setTimeout(() => {
        if (!ctx.finished) b.lock(false);
        if (b.game.history.length) b.undo();
      }, 900);
      ctx.wrong(step.goal === 'mate' ? feedback[st] ?? null : null, {
        highlight: () => b.mark('hint', [answers[0].from]),
        solution: () => setTimeout(show, 1000),
      });
    },
  });
  function show() {
    board.mark('hint');
    board.load(step.fen);
    board.play(answers[0].from, answers[0].to, answers[0].promotion);
    board.lock();
  }
  ctx.onReveal(show);
  return board.el;
}
