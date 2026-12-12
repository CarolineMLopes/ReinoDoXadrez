// Atividades de escolher: pergunta, ligar pares e classificar posições.
import { h, icon, shuffle } from '../core/dom.js';
import { Game, pieceName } from '../core/game.js';
import { Board } from '../components/board.js';
import { pieceEl } from '../components/pieces.js';
import { relogio } from '../components/relogio.js';
import { play } from '../core/audio.js';

/**
 * Opções com contagem: cada toque registra a resposta de um aluno.
 * Conferir compara a opção mais votada com a correta.
 */
function optionList(options, correct, step, ctx, { grid } = {}) {
  const votes = options.map(() => 0);
  const right = options.findIndex(o => o.id === correct);
  const els = options.map((o, i) => h('button', { type: 'button', class: 'option', onclick: () => vote(i, 1) },
    o.piece && pieceEl(o.piece), o.label, h('span', { class: 'votes', 'aria-live': 'polite' })));
  const minus = options.map((o, i) => h('button', { type: 'button', class: 'minus', 'aria-label': `Retirar uma resposta de ${o.label}`, onclick: () => vote(i, -1) }, '−'));
  const check = h('button', { class: 'btn petrol small', type: 'button', onclick: verify }, 'Conferir');
  const clear = h('button', { class: 'tool', type: 'button', onclick: reset }, icon('reset'), 'Limpar');

  function vote(i, d) {
    if (ctx.finished) return;
    votes[i] = Math.max(0, votes[i] + d);
    play('tap');
    paint();
  }
  function reset() { votes.fill(0); els.forEach(el => el.classList.remove('bad')); paint(); }
  function paint() {
    const any = votes.some(Boolean);
    votes.forEach((n, i) => {
      els[i].classList.toggle('sel', n > 0);
      els[i].querySelector('.votes').textContent = n || '';
      minus[i].hidden = !n || ctx.finished;
    });
    check.disabled = !any || ctx.finished;
    clear.disabled = !any || ctx.finished;
  }
  function showRight() {
    els[right].classList.remove('hint');
    els[right].classList.add('good');
    els[right].append(icon('check'));
    paint();
  }
  function verify() {
    const total = votes.reduce((a, b) => a + b, 0);
    const top = Math.max(...votes);
    if (votes[right] === top && votes.filter(n => n === top).length === 1) {
      ctx.correct([total > 1 && `${votes[right]} de ${total} respostas certas.`, ctx.byBand(step.explain)].filter(Boolean).join(' '));
      showRight();
      return;
    }
    els.forEach((el, i) => { el.classList.toggle('bad', votes[i] > 0 && i !== right); });
    ctx.wrong(null, { highlight: () => els[right].classList.add('hint'), solution: showRight });
    if (!ctx.finished) { votes.fill(0); paint(); }
  }
  ctx.onReveal(showRight);
  paint();
  return [
    h('div', { class: `options ${grid ? 'grid' : ''}` }, els.map((el, i) => h('div', { class: 'vote-row' }, el, minus[i]))),
    h('div', { class: 'demo-bar' }, check, clear),
  ];
}
/** options: [texto | {label, piece}], answer: índice da correta; board opcional; keep: não embaralhar */
export function quiz(step, ctx) {
  const list = step.options.map((o, id) => (typeof o === 'string' ? { id, label: o } : { id, ...o }));
  const out = [];
  if (step.board) {
    const b = new Board({ interact: 'none', ...step.board });
    b.marks(step.board.marks);
    b.arrows(step.board.arrows);
    b.labels(step.board.labels);
    out.push(b.el);
  } else if (step.clock) {
    out.push(relogio(step.clock));
  }
  out.push(optionList(step.keep ? list : shuffle(list), step.answer, step, ctx, { grid: Boolean(step.board || step.clock) || list.some(o => o.piece) }));
  return out;
}

/** pieces: ['wK', ...] — liga cada peça ao seu nome */
export function match(step, ctx) {
  let a = null;
  let b = null;
  let done = 0;
  const cap = t => t[0].toUpperCase() + t.slice(1);
  const make = (code, side) => {
    const name = cap(pieceName(code[1].toLowerCase()));
    const el = h('button', { type: 'button', class: 'option', 'aria-label': side === 'a' ? `Peça desenhada` : null, onclick: () => choose(el, side) }, side === 'a' ? pieceEl(code) : name);
    el.code = code;
    return el;
  };
  ctx.onReveal(() => showAll());
  const showAll = () => right.concat(left).forEach(x => { x.classList.add('good'); x.disabled = true; x.classList.remove('hint'); if (right.includes(x)) x.prepend(pieceEl(x.code)); });
  const left = shuffle(step.pieces).map(c => make(c, 'a'));
  const right = shuffle(step.pieces).map(c => make(c, 'b'));
  left.forEach((el, i) => el.setAttribute('aria-label', `Desenho ${i + 1}`));

  function choose(el, side) {
    if (ctx.finished || el.disabled) return;
    (side === 'a' ? left : right).forEach(x => x.classList.remove('sel'));
    el.classList.add('sel');
    play('tap');
    if (side === 'a') a = el; else b = el;
    if (!a || !b) return;
    const pair = [a, b];
    a = b = null;
    pair.forEach(x => x.classList.remove('sel'));
    if (pair[0].code === pair[1].code) {
      pair.forEach(x => { x.classList.add('good'); x.disabled = true; });
      if (++done === step.pieces.length) ctx.correct(step.explain);
      return;
    }
    pair.forEach(x => { x.classList.remove('bad'); void x.offsetWidth; x.classList.add('bad'); setTimeout(() => x.classList.remove('bad'), 700); });
    ctx.wrong(null, {
      highlight: () => right.find(x => x.code === pair[0].code).classList.add('hint'),
      solution: showAll,
    });
  }
  return h('div', { class: 'match' }, h('div', {}, left), h('div', {}, right));
}

export const CLASSES = {
  check: 'Xeque', mate: 'Xeque-mate', stalemate: 'Afogamento', none: 'Nenhum deles',
  safe: 'Não está em xeque', moves: 'Tem lance legal', stuck: 'Não tem nenhum lance',
};

/** A resposta vem sempre das regras, nunca escrita à mão. */
export function classifyAnswer(step) {
  const game = new Game(step.fen, 'match');
  if (step.ask === 'moves') return game.allMoves().length ? 'moves' : 'stuck';
  const st = game.status();
  if (step.options.includes('safe')) return st === 'check' || st === 'mate' ? 'check' : 'safe';
  return st === 'draw' ? 'none' : st;
}

/** fen + options: ['check','mate','stalemate','none'] ou ask:'moves' */
export function classify(step, ctx) {
  const game = new Game(step.fen, 'match');
  const ids = step.ask === 'moves' ? ['moves', 'stuck'] : step.options;
  // mode 'training' no desenho para não acender o rei e entregar a resposta
  const board = new Board({ fen: step.fen, interact: 'none' });
  const turn = h('div', { class: `turn ${game.turn}` }, h('i'), `Vez das ${game.turn === 'w' ? 'brancas' : 'pretas'}`);
  return [board.el, turn, optionList(ids.map(id => ({ id, label: CLASSES[id] })), classifyAnswer(step), step, ctx, { grid: true })];
}
