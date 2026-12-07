// Passos de explicação: teoria, demonstração animada e exploração livre.
import { h, icon, rich } from '../core/dom.js';
import { Board } from '../components/board.js';
import { pieceEl } from '../components/pieces.js';
import { relogio } from '../components/relogio.js';

/** board: {fen, marks, arrows, mode} — ou roster: [[código, nome, quantidade]] */
export function theory(step, ctx) {
  ctx.ready();
  if (step.clock) return relogio(step.clock);
  if (step.roster) {
    return h('div', { class: 'roster' }, step.roster.map(([code, name, qty]) =>
      h('div', {}, pieceEl(code), name, qty && h('small', {}, qty))));
  }
  const board = new Board({ interact: 'none', ...step.board });
  board.marks(step.board?.marks);
  board.arrows(step.board?.arrows);
  return board.el;
}

/** frames: [{move:'e2e4' | fen, text, marks, arrows}] */
export function demo(step, ctx) {
  const board = new Board({ fen: step.fen, mode: step.mode ?? 'training', interact: 'none', coords: step.coords, showStatus: step.mode === 'match', orientation: step.orientation ?? 'w' });
  const text = h('p', { class: 'frame-text', 'aria-live': 'polite' });
  let i = -1;
  const clear = () => { ['hl', 'ring', 'danger', 'good', 'target'].forEach(c => board.mark(c)); board.arrows(); };

  function advance() {
    i++;
    const f = step.frames[i];
    clear();
    if (f.fen) board.load(f.fen);
    if (f.move) board.play(f.move.slice(0, 2), f.move.slice(2, 4), f.move[4]);
    board.marks(f.marks);
    board.arrows(f.arrows);
    text.replaceChildren(...rich(ctx.byBand(f.text)));
    const end = i === step.frames.length - 1;
    nextBtn.disabled = end;
    if (end) ctx.ready();
  }
  const nextBtn = h('button', { class: 'btn petrol small', type: 'button', onclick: advance }, step.nextLabel ?? 'Mostrar o próximo passo');
  const again = h('button', { class: 'tool', type: 'button', onclick: () => { i = -1; clear(); board.load(step.fen); advance(); } }, icon('repeat'), 'Ver de novo');
  advance();
  return [board.el, text, h('div', { class: 'demo-bar' }, again, nextBtn)];
}

/** moves: quantos lances livres até liberar o Continuar */
export function explore(step, ctx) {
  const need = step.moves ?? 3;
  let n = 0;
  const counter = h('div', { class: 'counter', 'aria-live': 'polite' });
  const show = () => { counter.textContent = n < need ? `Lances: ${n} de ${need}` : 'Muito bem! Pode seguir ou brincar mais.'; };
  const board = new Board({
    fen: step.fen, interact: 'move', only: step.only, mode: step.mode, controls: ['undo', 'reset'],
    onMove: () => { n++; show(); if (n >= need) ctx.ready(); },
    onIllegal: () => ctx.note(step.hint ? ctx.byBand(step.hint) : 'Essa casa não vale. Siga as bolinhas!'),
  });
  show();
  return [board.el, counter];
}
