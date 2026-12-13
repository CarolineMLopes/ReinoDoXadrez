// Passos de explicação: teoria, demonstração animada e exploração livre.
import { h, icon, rich } from '../core/dom.js';
import { Board } from '../components/board.js';
import { pieceEl } from '../components/pieces.js';
import { relogio } from '../components/relogio.js';
import { figuraMedieval } from '../components/medieval.js';
import { desenhoVariacao } from '../components/variacoes.js';

/** board: {fen, marks, arrows, labels, mode} — ou roster: [[código, nome, quantidade]] */
export function theory(step, ctx) {
  ctx.ready();
  if (step.clock) return relogio(step.clock);
  // vídeo do YouTube (modo sem cookies), com link para abrir no próprio YouTube
  // embed: false quando o dono do vídeo não deixa tocar fora do YouTube: aí a capa abre o vídeo lá
  if (step.video) {
    const url = `https://www.youtube.com/watch?v=${step.video}`;
    const frame = step.embed === false
      ? h('a', { class: 'video-frame video-capa', href: url, target: '_blank', rel: 'noopener', 'aria-label': `Assistir no YouTube: ${step.videoTitle ?? 'vídeo'}` },
        h('img', { src: `https://i.ytimg.com/vi/${step.video}/hqdefault.jpg`, alt: '' }),
        h('span', { class: 'video-play', 'aria-hidden': 'true' }, '▶'))
      : h('div', { class: 'video-frame' }, h('iframe', {
        src: `https://www.youtube-nocookie.com/embed/${step.video}?rel=0`, title: step.videoTitle ?? 'Vídeo',
        allow: 'accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen', allowfullscreen: '',
        referrerpolicy: 'strict-origin-when-cross-origin', loading: 'lazy',
      }));
    return h('div', { class: 'video-box' }, frame,
      h('a', { class: step.embed === false ? 'btn petrol small' : 'tool', href: url, target: '_blank', rel: 'noopener' }, icon('screen'), 'Assistir no YouTube'));
  }
  // desenho de uma variação do xadrez, com link opcional: link: [url, texto]
  if (step.variacao) {
    return h('div', { class: 'video-box' }, desenhoVariacao(step.variacao),
      step.link && h('a', { class: 'btn petrol small', href: step.link[0], target: '_blank', rel: 'noopener' }, icon('screen'), step.link[1]));
  }
  // peça ao lado de quem ela representa: pair: [peça, nome, figura, rótulo]
  if (step.pair) {
    const [code, name, fig, label] = step.pair;
    return h('div', { class: 'pair' },
      h('div', { class: 'pair-card' }, pieceEl(code), h('strong', {}, name)),
      h('span', { class: 'pair-eq', 'aria-hidden': 'true' }, '=' ),
      h('div', { class: 'pair-card' }, figuraMedieval(fig, label), h('strong', {}, label)));
  }
  // cartões de palavras: [palavra, tradução ou explicação, pronúncia]
  if (step.words) {
    return h('div', { class: 'roster words' }, step.words.map(([word, meaning, say]) =>
      h('div', {}, h('span', { class: 'word' }, word), meaning && h('small', {}, meaning), say && h('small', { class: 'say' }, `“${say}”`))));
  }
  if (step.roster) {
    return h('div', { class: 'roster' }, step.roster.map(([code, name, qty]) =>
      h('div', {}, pieceEl(code), name, qty && h('small', {}, qty))));
  }
  const board = new Board({ interact: 'none', ...step.board });
  board.marks(step.board?.marks);
  board.arrows(step.board?.arrows);
  board.labels(step.board?.labels);
  return board.el;
}

/**
 * frames: [{move:'e2e4' | fen, text, marks, arrows, labels:{a1:'1'}, pop:['b8','+1'], placar:{w, b, conta, vence}}]
 * ou choices: [{label, frames}] — um botão por escolha e Reverter; cada escolha
 * volta à posição inicial e mostra os seus passos, um depois do outro.
 */
export function demo(step, ctx) {
  const board = new Board({ fen: step.fen, mode: step.mode ?? 'training', interact: 'none', coords: step.coords, showStatus: step.mode === 'match', orientation: step.orientation ?? 'w' });
  const text = h('p', { class: 'frame-text', 'aria-live': 'polite' });
  // placar de pontos (contagem do material): aparece quando algum passo traz placar
  const placar = step.frames?.some(f => f.placar) ? placarDePontos() : null;
  let i = -1;
  const clear = () => { ['hl', 'ring', 'danger', 'good', 'target'].forEach(c => board.mark(c)); board.arrows(); };
  const show = f => {
    clear();
    if (f.fen) board.load(f.fen);
    if (f.move) board.play(f.move.slice(0, 2), f.move.slice(2, 4), f.move[4]);
    board.marks(f.marks);
    board.arrows(f.arrows);
    board.labels(f.labels);
    if (f.pop) board.pop(...f.pop);
    if (f.text) text.replaceChildren(...rich(ctx.byBand(f.text)));
    if (placar) placar.mostrar(f.placar);
  };
  if (step.choices) return choiceDemo(step, ctx, board, text, show);

  function advance() {
    i++;
    const f = step.frames[i];
    show(f);
    const end = i === step.frames.length - 1;
    nextBtn.disabled = end;
    again.disabled = i === 0; // no primeiro passo não há o que rever (o passador volta de tela)
    if (end) ctx.ready();
  }
  // data-passo: o passador de slides usa estes botões (→ próximo passo, ← ver de novo)
  const nextBtn = h('button', { class: 'btn petrol small', type: 'button', 'data-passo': 'proximo', onclick: advance }, step.nextLabel ?? 'Mostrar o próximo passo');
  const again = h('button', { class: 'tool', type: 'button', 'data-passo': 'de-novo', onclick: () => { i = -1; clear(); board.load(step.fen); advance(); } }, icon('repeat'), 'Ver de novo');
  advance();
  return [board.el, text, placar?.el, h('div', { class: 'demo-bar' }, again, nextBtn)];
}

/**
 * Placar das brancas e das pretas: o número vai somando (3 → 6 → 16) a cada passo.
 * mostrar({ w, b, conta: 'w' | 'b', vence: 'w' | 'b' }): null deixa o lado em branco.
 */
function placarDePontos() {
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lado = (nome, cor) => {
    const num = h('strong', { class: 'placar-num' }, '–');
    return { el: h('div', { class: `placar-lado ${cor}` }, h('span', { class: 'placar-nome' }, nome), num), num, valor: null, raf: 0 };
  };
  const w = lado('Brancas', 'w'), b = lado('Pretas', 'b');
  const por = (l, valor, conta, vence) => {
    l.el.classList.toggle('conta', conta);
    l.el.classList.toggle('vence', vence);
    cancelAnimationFrame(l.raf);
    if (valor == null) { l.valor = null; l.num.textContent = '–'; return; }
    const de = l.valor ?? 0;
    l.valor = valor;
    if (de === valor) { l.num.textContent = valor; return; }
    l.num.classList.remove('soma'); void l.num.offsetWidth; l.num.classList.add('soma');
    if (reduz) { l.num.textContent = valor; return; }
    const t0 = performance.now(), dur = 700;
    const passo = t => {
      const k = Math.min(1, (t - t0) / dur);
      l.num.textContent = Math.round(de + (valor - de) * (1 - (1 - k) ** 3));
      if (k < 1) l.raf = requestAnimationFrame(passo);
    };
    l.raf = requestAnimationFrame(passo);
  };
  const el = h('div', { class: 'placar-pontos', role: 'status', 'aria-label': 'Pontos de cada cor' }, w.el, b.el);
  return { el, mostrar: ({ w: vw = null, b: vb = null, conta, vence } = {}) => { por(w, vw, conta === 'w', vence === 'w'); por(b, vb, conta === 'b', vence === 'b'); } };
}

/** Botões de escolha (Andar, Capturar…) e Reverter, que volta à posição inicial. */
function choiceDemo(step, ctx, board, text, show) {
  const start = step.start ?? {};
  let timers = [];
  const stop = () => { timers.forEach(clearTimeout); timers = []; };
  const press = btn => buttons.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
  const reset = () => { stop(); press(null); show({ fen: step.fen, text: start.text ?? 'Toque num botão para ver o movimento.', marks: start.marks, arrows: start.arrows, labels: start.labels }); };
  const run = (choice, btn) => {
    reset();
    press(btn);
    // espera as peças voltarem ao lugar e então mostra cada passo da escolha
    choice.frames.forEach((f, k) => timers.push(setTimeout(() => show(f), 380 + k * (step.pace ?? 1100))));
  };
  const buttons = step.choices.map(c => {
    const btn = h('button', { class: 'btn petrol small', type: 'button', 'aria-pressed': 'false', onclick: () => run(c, btn) }, c.label);
    return btn;
  });
  const back = h('button', { class: 'tool', type: 'button', onclick: reset }, icon('repeat'), 'Reverter');
  reset();
  ctx.ready();
  return [board.el, text, h('div', { class: 'choice-bar' }, ...buttons, back)];
}

/** Tabuleiro livre de coordenadas: toque numa casa e aparece o nome dela (letra + número). */
function nomesDasCasas(step, ctx) {
  const say = h('p', { class: 'frame-text casa-nome', 'aria-live': 'polite' }, step.tip ?? 'Toque numa casa para ver o nome dela.');
  const board = new Board({
    fen: step.fen, interact: 'tap',
    onTap: sq => {
      board.marks({ hl: [...[1, 2, 3, 4, 5, 6, 7, 8].map(r => sq[0] + r), ...'abcdefgh'.split('').map(f => f + sq[1])].filter(s => s !== sq), ring: [sq] });
      board.arrows();
      board.labels({ [sq]: sq });
      say.replaceChildren(...rich(`Casa **${sq}**: vertical **${sq[0]}** + horizontal **${sq[1]}**`));
    },
  });
  ctx.ready();
  return [board.el, say];
}

/** moves: quantos lances livres até liberar o Continuar */
export function explore(step, ctx) {
  if (step.names) return nomesDasCasas(step, ctx);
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
  if (need === 0) { counter.textContent = step.tip ?? ''; ctx.ready(); }
  return [board.el, counter];
}
