// Atividades de tocar em casas, girar o tabuleiro e montar posições.
import { h, icon, shuffle } from '../core/dom.js';
import { Game, SQUARES, FILES, EMPTY, fenFromMap, mapFromFen, pieceLabel } from '../core/game.js';
import { Board } from '../components/board.js';
import { pieceEl, codeOf } from '../components/pieces.js';
import { play } from '../core/audio.js';

const lineOf = (sq, group) => (group === 'rank' ? FILES.map(f => f + sq[1]) : [1, 2, 3, 4, 5, 6, 7, 8].map(r => sq[0] + r));

/** Todas as casas da vertical, da horizontal ou das diagonais que passam por sq. */
export function linesThrough(sq, kind) {
  if (kind !== 'diagonal') return lineOf(sq, kind === 'horizontal' ? 'rank' : 'file');
  const f = FILES.indexOf(sq[0]);
  return SQUARES.filter(s => Math.abs(FILES.indexOf(s[0]) - f) === Math.abs(s[1] - sq[1]));
}

/** Casas corretas de um passo 'tap': lista fixa ou calculada pelas regras (movesOf). */
export function tapAnswer(step) {
  if (step.movesOf) return new Game(step.fen, step.mode ?? 'training').movesFrom(step.movesOf).map(m => m.to);
  if (step.line) return step.line;
  if (step.group) return lineOf(step.target ?? 'a1', step.group);
  return step.answer;
}

/**
 * answer: [casas]   count: quantas bastam   movesOf: casa da peça (destinos legais)
 * group: 'rank'|'file' + target: tocar numa linha inteira   countAll: somar as 8 fileiras
 * line: [casas] que acendem juntas ao tocar em qualquer uma delas
 */
export function tap(step, ctx) {
  if (step.countAll) return countRanks(step, ctx);
  const answer = new Set(tapAnswer(step));
  const need = step.count ?? answer.size;
  let picked = new Set();
  const counter = h('div', { class: 'counter', 'aria-live': 'polite' });
  // tocar numa casa pode marcar a linha inteira
  const unit = sq => {
    if (step.line) return step.line.includes(sq) ? step.line : [sq];
    return step.group ? lineOf(sq, step.group) : [sq];
  };
  const board = new Board({
    fen: step.fen ?? EMPTY, interact: 'tap', coords: step.coords ?? true, orientation: step.orientation,
    onTap(sq) {
      if (ctx.finished) return;
      const list = unit(sq);
      if (picked.has(sq)) list.forEach(s => picked.delete(s));
      else {
        if (need === 1 || step.line || step.group) picked = new Set(); // uma resposta só: troca
        list.forEach(s => picked.add(s));
      }
      play('tap');
      paint();
    },
  });
  const check = h('button', { class: 'btn petrol small', type: 'button', onclick: verify }, 'Conferir');
  const clear = h('button', { class: 'tool', type: 'button', onclick: () => { picked = new Set(); paint(); } }, icon('reset'), 'Limpar');

  function paint() {
    board.mark('bad');
    board.mark('answer', [...picked]);
    counter.textContent = need > 1 && !step.line && !step.group ? `${picked.size} de ${need}` : '';
    check.disabled = clear.disabled = !picked.size || ctx.finished;
  }
  function showAll() {
    ['answer', 'hint', 'bad'].forEach(c => board.mark(c));
    board.mark('good', [...answer]);
    board.lock();
    check.disabled = clear.disabled = true;
  }
  function verify() {
    const wrong = [...picked].filter(s => !answer.has(s));
    if (!wrong.length && picked.size >= need) {
      ctx.correct(step.explain);
      const said = [...picked];
      showAll();
      board.mark('good', said);
      return;
    }
    // o que está certo continua marcado; o errado sai
    const rest = [...answer].filter(s => !picked.has(s));
    picked = new Set([...picked].filter(s => answer.has(s)));
    paint();
    board.mark('bad', wrong);
    const few = !wrong.length && picked.size < need ? `Está certo até aqui, mas faltam ${need - picked.size}.` : null;
    ctx.wrong(few, {
      highlight: () => board.mark('hint', step.line || step.group ? rest : rest.slice(0, 3)),
      solution: showAll,
    });
  }
  ctx.onReveal(showAll);
  board.mark('hl', step.hl ?? []);
  paint();
  return [board.el, counter, h('div', { class: 'demo-bar' }, check, clear)];
}

/** Contar as 64 casas, uma fileira por toque. */
function countRanks(step, ctx) {
  const found = new Set();
  const counter = h('div', { class: 'counter', 'aria-live': 'polite' }, '0 casas');
  const board = new Board({
    fen: EMPTY, interact: 'tap',
    onTap(sq) {
      if (ctx.finished) return;
      lineOf(sq, 'rank').forEach(s => found.add(s));
      board.mark('good', [...found]);
      counter.textContent = `${found.size} casas`;
      play('tap');
      if (found.size === SQUARES.length) { board.lock(); ctx.correct(step.explain); }
    },
  });
  ctx.onReveal(() => { board.mark('good', SQUARES); counter.textContent = '64 casas'; board.lock(); });
  return [board.el, counter];
}

/** Tela que passa da explicação para as perguntas. */
export function turma(step) {
  return h('div', { class: 'turma' }, icon('hand'), h('strong', {}, step.total), h('span', {}, step.total === 1 ? 'pergunta para vocês' : 'perguntas para vocês'));
}
/** Explorar: escolher vertical, horizontal ou diagonal e tocar em qualquer casa. */
export function lines(step, ctx) {
  ctx.ready();
  let kind = 'vertical';
  let sq = step.square ?? 'd4';
  const text = h('p', { class: 'frame-text', 'aria-live': 'polite' });
  const board = new Board({ fen: EMPTY, interact: 'tap', coords: step.coords, onTap(s) { sq = s; play('tap'); paint(); } });
  const buttons = ['vertical', 'horizontal', 'diagonal'].map(k => h('button', { class: 'tool', type: 'button', onclick: () => { kind = k; paint(); } }, k[0].toUpperCase() + k.slice(1)));
  function paint() {
    const list = linesThrough(sq, kind);
    board.mark('hl', list);
    board.mark('good', [sq]);
    buttons.forEach(b => b.setAttribute('aria-pressed', b.textContent.toLowerCase() === kind));
    text.textContent = { vertical: 'Vertical: de baixo para cima', horizontal: 'Horizontal: de um lado ao outro', diagonal: 'Diagonal: inclinada, para os dois lados' }[kind];
  }
  paint();
  return [h('div', { class: 'demo-bar' }, buttons), board.el, text];
}

/** Girar o tabuleiro até a casa clara ficar no canto direito. */
export function orient(step, ctx) {
  let turns = step.start ?? 1;
  const board = new Board({ fen: EMPTY, interact: 'none', coords: false });
  const paint = () => { board.el.style.transform = `rotate(${turns * 90}deg)`; };
  paint();
  // girar 90° (ou 270°) troca as cores dos cantos
  const ok = () => turns % 2 === 0;
  const spin = h('button', { class: 'tool', type: 'button', onclick: () => { if (!ctx.finished) { turns++; paint(); play('move'); } } }, icon('repeat'), 'Girar');
  const check = h('button', { class: 'btn petrol small', type: 'button', onclick: () => {
    if (ok()) ctx.correct(step.explain);
    else ctx.wrong(null, { solution: () => { turns++; paint(); } });
  } }, 'Está pronto!');
  ctx.onReveal(() => { if (!ok()) { turns++; paint(); } });
  return [h('div', { class: 'spin' }, board.el, h('div', { class: 'spin-corner', 'aria-hidden': 'true' })), h('div', { class: 'demo-bar' }, spin, check)];
}

/** fen: posição final; given: posição já montada. A criança coloca o que falta. */
export function setup(step, ctx) {
  const target = mapFromFen(step.fen);
  const now = mapFromFen(step.given ?? EMPTY);
  let chosen = null;
  const tray = h('div', { class: 'tray' });
  const board = new Board({ fen: fenFromMap(now), interact: 'tap', onTap: place });
  const left = () => Object.keys(target).filter(sq => !now[sq]);
  const order = shuffle(left().map(sq => target[sq]));

  const solution = () => { board.mark('hint'); board.lock(); board.load(step.fen); order.length = 0; drawTray(); };
  ctx.onReveal(solution);

  function drawTray() {
    tray.replaceChildren(...order.map((c, i) => h('button', {
      type: 'button', class: chosen === i ? 'sel' : '', 'aria-pressed': chosen === i,
      'aria-label': pieceLabel({ type: c.toLowerCase(), color: c === c.toUpperCase() ? 'w' : 'b' }),
      onclick: () => { chosen = i; drawTray(); play('tap'); },
    }, pieceEl(codeOf(c)))));
  }
  function place(sq) {
    if (ctx.finished) return;
    if (chosen === null) return ctx.note('Primeiro escolha uma peça aqui embaixo.');
    const c = order[chosen];
    if (target[sq] !== c || now[sq]) {
      board.flash('bad', sq);
      return ctx.wrong(null, {
        highlight: () => board.mark('hint', left().filter(s => target[s] === c)),
        solution,
      });
    }
    now[sq] = c;
    order.splice(chosen, 1);
    chosen = null;
    board.mark('hint');
    board.load(fenFromMap(now));
    board.flash('good', sq);
    play('move');
    drawTray();
    if (!order.length) { board.lock(); ctx.correct(step.explain); }
  }
  drawTray();
  return [board.el, tray];
}
