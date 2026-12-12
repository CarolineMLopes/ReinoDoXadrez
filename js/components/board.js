// Tabuleiro interativo único, usado em todo o site.
import { h, icon } from '../core/dom.js';
import { Game, EMPTY, FILES, isDark, pieceLabel, pieceName } from '../core/game.js';
import { pieceSvg, pieceEl } from './pieces.js';
import { play } from '../core/audio.js';

const STATUS_TEXT = {
  check: side => `Xeque! O rei das ${side} está ameaçado.`,
  mate: side => `Xeque-mate! Vitória das ${side === 'brancas' ? 'pretas' : 'brancas'}.`,
  stalemate: () => 'Afogamento! A partida termina empatada.',
  draw: () => 'Empate! Não há peças suficientes para dar mate.',
};

export class Board {
  /**
   * @param {object} o
   * fen, mode ('training'|'match'), interact ('move'|'tap'|'none'), orientation ('w'|'b'),
   * coords, only (tipo de peça que pode mover), side ('w'|'b'), promos (['q',...]),
   * controls (['undo','reset','flip']), showStatus,
   * onMove(move, board), onTap(square, board), onIllegal(from, to, reason), onReset()
   */
  constructor(o = {}) {
    // opção não informada (undefined) não pode apagar o valor padrão
    o = Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
    this.o = { fen: EMPTY, mode: 'training', interact: 'none', orientation: 'w', coords: true, controls: [], showStatus: false, ...o };
    this.game = new Game(this.o.fen, this.o.mode);
    this.orientation = this.o.orientation;
    this.pieceEls = []; // {el, code, square}
    this.squares = {};
    this.selected = null;
    this.locked = false;
    this.#build();
    this.sync(false);
  }

  // ---------- montagem ----------
  #build() {
    this.root = h('div', { class: `board ${this.o.interact === 'move' ? 'can-move' : ''} ${this.o.interact === 'tap' ? 'can-tap' : ''}`, role: 'group', 'aria-label': 'Tabuleiro de xadrez' });
    this.sqLayer = h('div', { class: 'squares' });
    this.pieceLayer = h('div', { class: 'pieces' });
    this.arrowLayer = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.arrowLayer.setAttribute('class', 'arrows');
    this.arrowLayer.setAttribute('viewBox', '0 0 8 8');
    this.root.append(this.sqLayer, this.pieceLayer, this.arrowLayer);
    this.#buildSquares();

    this.root.addEventListener('click', e => {
      if (this.suppressClick) return;
      const sq = e.target.closest?.('.sq')?.dataset.sq;
      if (sq) this.#onSquare(sq);
    });
    this.root.addEventListener('keydown', e => this.#onKey(e));
    this.root.addEventListener('pointerdown', e => this.#dragStart(e));
    this.root.addEventListener('pointermove', e => this.#dragMove(e));
    this.root.addEventListener('pointerup', e => this.#dragEnd(e));
    this.root.addEventListener('pointercancel', () => this.#dragCancel());

    this.el = h('div', { class: 'board-wrap' }, this.root);
    this.statusEl = h('div', { class: 'board-status', 'aria-live': 'polite' });
    this.tools = {};
    if (this.o.showStatus || this.o.controls.length) {
      const defs = {
        undo: ['Desfazer', () => this.undo()],
        reset: ['Reiniciar', () => this.reset()],
        flip: ['Girar', () => this.flip()],
      };
      const bar = h('div', { class: 'board-tools' }, this.o.controls.map(c =>
        (this.tools[c] = h('button', { class: 'tool', type: 'button', onclick: defs[c][1] }, icon(c), defs[c][0]))));
      this.el.append(h('div', { class: 'board-bar' }, this.statusEl, bar));
    }
  }

  #buildSquares() {
    this.sqLayer.replaceChildren();
    const ranks = this.orientation === 'w' ? [8, 7, 6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6, 7, 8];
    const files = this.orientation === 'w' ? FILES : [...FILES].reverse();
    ranks.forEach((r, y) => files.forEach((f, x) => {
      const sq = f + r;
      const el = h('button', { type: 'button', class: `sq ${isDark(sq) ? 'dark' : ''}`, 'data-sq': sq, tabindex: -1 });
      if (this.o.coords && y === 7) el.append(h('span', { class: 'co file', 'aria-hidden': 'true' }, f));
      if (this.o.coords && x === 0) el.append(h('span', { class: 'co rank', 'aria-hidden': 'true' }, r));
      if (this.o.interact === 'none') { el.disabled = true; el.setAttribute('aria-hidden', 'true'); }
      this.squares[sq] = el;
      this.sqLayer.append(el);
    }));
    this.squares[this.orientation === 'w' ? 'a1' : 'h8'].tabIndex = this.o.interact === 'none' ? -1 : 0;
  }

  // ---------- geometria ----------
  #xy(sq) {
    const f = FILES.indexOf(sq[0]);
    const r = Number(sq[1]) - 1;
    return this.orientation === 'w' ? [f, 7 - r] : [7 - f, r];
  }
  #at(clientX, clientY) {
    const b = this.root.getBoundingClientRect();
    const x = Math.floor((clientX - b.left) / b.width * 8);
    const y = Math.floor((clientY - b.top) / b.height * 8);
    if (x < 0 || y < 0 || x > 7 || y > 7) return null;
    return this.orientation === 'w' ? FILES[x] + (8 - y) : FILES[7 - x] + (y + 1);
  }
  #place(p) {
    const [x, y] = this.#xy(p.square);
    p.el.style.transform = `translate(${x * 100}%, ${y * 100}%)`;
  }

  // ---------- desenho ----------
  /** Ajusta as peças à posição do jogo, animando o que mudou de casa. */
  sync(animate = true) {
    const want = new Map(this.game.pieces().map(p => [p.square, p.color + p.type.toUpperCase()]));
    const loose = [];
    const keep = [];
    for (const p of this.pieceEls) {
      if (want.get(p.square) === p.code) { want.delete(p.square); keep.push(p); } else loose.push(p);
    }
    for (const [square, code] of want) {
      // a casa de destino do último lance recebe a peça que saiu da origem
      const from = this.game.last?.to === square ? this.game.last.from : null;
      let i = loose.findIndex(p => p.code === code && p.square === from);
      if (i < 0) i = loose.findIndex(p => p.code === code);
      if (i >= 0) {
        const [p] = loose.splice(i, 1);
        p.square = square;
        keep.push(p);
      } else {
        const p = { code, square, el: h('div', { class: 'piece', html: pieceSvg(code) }) };
        this.pieceLayer.append(p.el);
        keep.push(p);
      }
    }
    for (const p of loose) {
      p.el.classList.add('gone');
      setTimeout(() => p.el.remove(), animate ? 220 : 0);
    }
    this.pieceEls = keep;
    keep.forEach(p => this.#place(p));
    this.#refresh();
    this.o.onSync?.(this);
  }

  /** Tabuleiro livre: escolhe uma peça (ex.: 'bQ') para pôr na próxima casa tocada; null cancela. */
  armar(code) {
    this.armado = code || null;
    this.root.classList.toggle('armado', Boolean(this.armado));
    this.#deselect();
  }

  #refresh() {
    this.mark('last', this.game.last && this.o.interact !== 'tap' ? [this.game.last.from, this.game.last.to] : []);
    const st = this.game.status();
    this.mark('check', st === 'check' || st === 'mate' ? [this.game.kingSquare()] : []);
    if (this.o.interact !== 'none') {
      for (const [sq, el] of Object.entries(this.squares)) {
        const p = this.game.piece(sq);
        el.setAttribute('aria-label', p ? `${sq}, ${pieceLabel(p)}` : `${sq}, vazia`);
        el.classList.toggle('movable', this.o.interact === 'move' && this.#canPick(sq));
      }
    }
    if (this.o.showStatus) {
      const side = this.game.turn === 'w' ? 'brancas' : 'pretas';
      this.statusEl.textContent = this.o.free ? 'Movimento livre: qualquer peça, qualquer casa.'
        : STATUS_TEXT[st]?.(side) ?? (this.o.mode === 'match' || this.o.mode === 'guerra' ? `Vez das ${side}` : '');
    }
    if (this.tools.undo) this.tools.undo.disabled = this.game.history.length === 0;
  }

  mark(cls, squares = []) {
    for (const el of Object.values(this.squares)) el.classList.remove(cls);
    squares.forEach(sq => sq && this.squares[sq].classList.add(cls));
  }
  /** Aplica { classe: [casas] } */
  marks(map = {}) { for (const [cls, list] of Object.entries(map)) this.mark(cls, list); }
  flash(cls, sq, ms = 700) {
    this.squares[sq].classList.add(cls);
    setTimeout(() => this.squares[sq].classList.remove(cls), ms);
  }

  arrows(list = []) {
    // [de, para] ou com curva [de, canto, para]: a seta em “L” do cavalo
    this.arrowLayer.replaceChildren(...list.map(pts => {
      const ps = pts.map(s => this.#xy(s).map(n => n + .5));
      const unit = ([ax, ay], [cx, cy]) => { const l = Math.hypot(cx - ax, cy - ay); return [(cx - ax) / l, (cy - ay) / l]; };
      const [x1, y1] = ps[0];
      const [x2, y2] = ps.at(-1);
      const [sx, sy] = unit(ps[0], ps[1]);
      const [ux, uy] = unit(ps.at(-2), ps.at(-1));
      const [bx, by] = [x2 - ux * .42, y2 - uy * .42];
      const line = [[x1 + sx * .25, y1 + sy * .25], ...ps.slice(1, -1), [bx, by]].map(p => p.join(',')).join(' ');
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.innerHTML = `<polyline points="${line}" fill="none" stroke-linejoin="round"/><polygon points="${x2 - ux * .05},${y2 - uy * .05} ${bx - uy * .27},${by + ux * .27} ${bx + uy * .27},${by - ux * .27}"/>`;
      return g;
    }));
  }

  /** Selo animado que sobe da casa e some (ex.: “+1” na Guerra dos Peões). */
  pop(sq, text = '+1') {
    const [x, y] = this.#xy(sq);
    const el = h('div', { class: 'pop-badge', 'aria-hidden': 'true' }, h('span', {}, text));
    el.style.transform = `translate(${x * 100}%, ${y * 100}%)`;
    this.pieceLayer.append(el);
    setTimeout(() => el.remove(), 2200);
  }

  /** Letras sobre as casas: {e4: 'A'}. Chame depois de arrows(). */
  labels(map = {}) {
    for (const [sq, letter] of Object.entries(map)) {
      const [x, y] = this.#xy(sq);
      const [cx, cy, r] = this.game.piece(sq) ? [x + .78, y + .22, .21] : [x + .5, y + .5, .34];
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('class', 'sq-letter');
      g.innerHTML = `<circle cx="${cx}" cy="${cy}" r="${r}"/><text x="${cx}" y="${cy}" font-size="${r * 1.35}">${letter}</text>`;
      this.arrowLayer.append(g);
    }
  }

  // ---------- ações ----------
  /** mode opcional: 'training' permite posições sem reis (ex.: Guerra dos Peões). */
  load(fen, mode) {
    this.#dragCancel();
    if (mode && mode !== this.o.mode) { this.o.mode = mode; this.game = new Game(fen, mode); } else this.game.load(fen);
    this.#deselect();
    this.sync();
  }
  lock(v = true) { this.locked = v; if (v) { this.#dragCancel(); this.#deselect(); } this.#refresh(); }
  undo() { this.#closePromo(); this.#deselect(); if (this.game.undo()) { this.sync(); play('move'); } }
  reset() { this.#closePromo(); this.#deselect(); this.game.reset(); this.sync(); this.o.onReset?.(this); }
  flip() {
    this.orientation = this.orientation === 'w' ? 'b' : 'w';
    this.#deselect();
    this.#buildSquares();
    this.pieceEls.forEach(p => this.#place(p));
    this.#refresh();
  }
  /** Joga um lance por programa (demonstrações). */
  play(from, to, promo) {
    const mv = this.game.move(from, to, promo);
    if (mv) { play(mv.captured ? 'capture' : 'move'); this.sync(); }
    return mv;
  }

  /** Movimento livre: qualquer peça, das duas cores, para qualquer casa, sem regras nem vez. */
  setFree(on) {
    this.o.free = Boolean(on);
    this.#closePromo();
    this.#deselect();
    this.#refresh();
  }

  #canPick(sq) {
    const p = this.game.piece(sq);
    if (this.o.free) return Boolean(p) && !this.locked;
    return Boolean(p) && !this.locked && p.color === this.game.turn
      && (!this.o.side || p.color === this.o.side)
      && (!this.o.only || this.o.only.includes(p.type));
  }

  #onSquare(sq) {
    if (this.locked) return;
    if (this.armado) {
      const code = this.armado;
      this.armar(null);
      this.game.add(sq, { color: code[0], type: code[1].toLowerCase() });
      this.sync();
      play('move');
      this.o.onArmado?.(null, this);
      return;
    }
    if (this.o.interact === 'tap') { this.o.onTap?.(sq, this); return; }
    if (this.o.interact !== 'move' || this.promoEl) return;
    if (this.selected === sq) return this.#deselect();
    if (this.o.free && this.selected) {
      // tocar numa peça da mesma cor troca a escolha; nas outras casas, a peça vai para lá
      const a = this.game.piece(this.selected);
      const b = this.game.piece(sq);
      return b && b.color === a.color ? this.#select(sq) : this.#try(this.selected, sq);
    }
    if (this.#canPick(sq)) return this.#select(sq);
    if (this.selected) this.#try(this.selected, sq);
  }

  #select(sq) {
    this.#deselect();
    this.selected = sq;
    this.mark('selected', [sq]);
    if (this.o.free) return play('tap');
    const moves = this.game.movesFrom(sq);
    this.mark('legal', moves.filter(m => !m.captured).map(m => m.to));
    this.mark('legal-cap', moves.filter(m => m.captured).map(m => m.to));
    play('tap');
  }
  #deselect() {
    this.selected = null;
    ['selected', 'legal', 'legal-cap'].forEach(c => this.mark(c));
  }

  #try(from, to) {
    this.#deselect();
    if (this.o.free) {
      const mv = this.game.place(from, to);
      this.sync();
      if (mv) { play(mv.captured ? 'capture' : 'move'); this.o.onMove?.(mv, this); }
      return;
    }
    const options = this.game.movesFrom(from).filter(m => m.to === to);
    if (!options.length) {
      const reason = this.game.leavesKingInCheck(from, to) ? 'king' : 'rule';
      this.flash('bad', to);
      if (reason === 'king' && this.o.showStatus) this.statusEl.textContent = 'Esse lance deixaria o seu rei em xeque!';
      this.o.onIllegal?.(from, to, reason);
      this.sync();
      return;
    }
    if (options[0].promotion) this.#askPromotion(from, to);
    else this.#commit(from, to);
  }

  #commit(from, to, promo) {
    const mv = this.game.move(from, to, promo);
    if (!mv) return this.sync();
    this.sync();
    const st = this.game.status();
    play(st === 'mate' ? 'win' : st === 'check' ? 'check' : mv.captured ? 'capture' : 'move');
    this.o.onMove?.(mv, this);
  }

  #askPromotion(from, to) {
    const color = this.game.turn;
    const choices = this.o.promos ?? ['q', 'r', 'b', 'n'];
    const close = () => { this.#closePromo(); this.sync(); };
    this.promoEl = h('div', { class: 'promo', role: 'dialog', 'aria-label': 'Escolha a promoção', onkeydown: e => { e.stopPropagation(); if (e.key === 'Escape') close(); }, onpointerdown: e => e.stopPropagation() },
      h('div', {}, 'Promoção! Seu peão vira…'),
      h('div', { class: 'promo-row' }, choices.map(t => {
        const name = pieceName(t);
        return h('button', { type: 'button', onclick: e => { e.stopPropagation(); this.#closePromo(); this.#commit(from, to, t); } },
          pieceEl(color + t.toUpperCase()), name[0].toUpperCase() + name.slice(1));
      })));
    this.root.append(this.promoEl);
    this.promoEl.querySelector('button').focus();
  }
  #closePromo() { this.promoEl?.remove(); this.promoEl = null; }

  // ---------- teclado ----------
  #onKey(e) {
    const sq = e.target.dataset?.sq;
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (e.key === 'Escape') this.#deselect();
    if (!sq || !step) return;
    e.preventDefault();
    const list = [...this.sqLayer.children];
    const i = list.indexOf(e.target);
    const x = (i % 8) + step[0];
    const y = Math.floor(i / 8) + step[1];
    if (x < 0 || y < 0 || x > 7 || y > 7) return;
    e.target.tabIndex = -1;
    const next = list[y * 8 + x];
    next.tabIndex = 0;
    next.focus();
  }

  // ---------- arrastar ----------
  #dragStart(e) {
    if (this.o.interact !== 'move' || this.locked || this.promoEl || e.button > 0) return;
    const sq = this.#at(e.clientX, e.clientY);
    if (!sq || this.armado || !this.#canPick(sq)) return;
    this.drag = { sq, x: e.clientX, y: e.clientY, id: e.pointerId, p: this.pieceEls.find(p => p.square === sq), on: false };
  }
  #dragMove(e) {
    const d = this.drag;
    if (!d || e.pointerId !== d.id) return;
    if (!d.on) {
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) return;
      d.on = true;
      this.root.setPointerCapture(d.id);
      this.#select(d.sq);
      d.p.el.classList.add('drag');
    }
    const b = this.root.getBoundingClientRect();
    // no slide 16:9 o tabuleiro é ampliado: converte os pixels da tela
    const zoom = b.width / this.root.offsetWidth;
    const half = b.width / 16;
    d.p.el.style.transform = `translate(${(e.clientX - b.left - half) / zoom}px, ${(e.clientY - b.top - half) / zoom}px)`;
  }
  #dragEnd(e) {
    const d = this.drag;
    if (!d || e.pointerId !== d.id) return;
    this.drag = null;
    if (!d.on) return;
    // o clique que o navegador dispara após soltar não deve contar
    this.suppressClick = true;
    setTimeout(() => { this.suppressClick = false; }, 0);
    d.p.el.classList.remove('drag');
    const to = this.#at(e.clientX, e.clientY);
    // movimento livre: soltar fora do tabuleiro tira a peça
    if (!to && this.o.free) { this.#deselect(); this.game.place(d.sq, null); this.sync(); play('capture'); this.o.onMove?.(null, this); return; }
    if (!to || to === d.sq) { this.#deselect(); this.#place(d.p); return; }
    this.#try(d.sq, to);
    if (this.promoEl) this.#place(d.p);
  }
  #dragCancel() {
    const d = this.drag;
    this.drag = null;
    if (!d?.on) return;
    d.p.el.classList.remove('drag');
    this.#place(d.p);
    this.#deselect();
  }
}
