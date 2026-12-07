// Atividade na tela: um exercício por vez, com dica, indicação do erro e nova tentativa.
import { h, icon, rich } from '../core/dom.js';
import { Board } from '../components/board.js';
import { pieceEl } from '../components/pieces.js';
import { bar, listenBtn } from '../components/ui.js';
import { makeDeck } from '../components/deck.js';
import { levels } from '../content/levels.js';
import { LEVELS, SKILLS } from '../gerador/conteudos.js';
import { LETTERS } from '../gerador/oral.js';
import { turmas } from '../core/turmas.js';
import { play, hush } from '../core/audio.js';
import { go } from '../router.js';

let current = null;
export function setActivity(a) { current = a; }
export const getActivity = () => current;

export function fazerView({ turma: id }) {
  if (!current || current.turma.id !== id) return null;
  const { turma, who, participants, items, label, review, act } = current;
  const nomeDe = w => turma.students.find(a => a.id === w)?.name;
  const year = levels.find(l => l.id === turma.year);
  document.documentElement.dataset.band = year.band;
  const setId = act ?? `${Date.now()}`;
  const results = [];
  let index = 0;

  const progress = bar(0, 'Progresso da atividade');
  const count = h('span', { class: 'counter' });
  const stage = h('div', { class: 'stage' });
  const feedback = h('div', { class: 'feedback', 'aria-live': 'polite' });
  const hintBtn = h('button', { class: 'btn plain', type: 'button' }, icon('bulb'), 'Dica');
  const nextBtn = h('button', { class: 'btn', type: 'button', onclick: () => (index + 1 < items.length ? (index++, show()) : finish()) });
  const foot = h('div', { class: 'player-foot' }, h('div', { class: 'player-foot-in' }, feedback, h('div', { class: 'demo-bar' }, hintBtn, nextBtn)));
  const say = (kind, text) => {
    foot.className = `player-foot ${kind}`;
    feedback.replaceChildren(...(text ? [icon(kind === 'good' ? 'check' : 'bulb'), h('span', {}, rich(text))] : []));
  };

  function show() {
    hush();
    const ex = items[index];
    let tries = 0;
    let done = false;
    let hinted = false;
    say('', '');
    nextBtn.disabled = true;
    nextBtn.replaceChildren(index + 1 < items.length ? 'Próximo' : 'Ver resultado', icon('next'));
    hintBtn.hidden = Boolean(review);
    hintBtn.onclick = () => { hinted = true; say('warm', `Dica: ${ex.hint}`); };

    const close = ok => {
      done = true;
      const entry = { who, skill: ex.skill, level: ex.level, ok: ok && tries === 0 && !hinted, tries: tries + 1, set: setId, t: Date.now(), ...(review && { review }), ...(act && { act }) };
      // vários participantes: o mesmo resultado fica registrado para cada um
      if (participants?.length) participants.forEach(p => turmas.record(turma, { ...entry, who: p }));
      else turmas.record(turma, entry);
      results.push(entry);
      hintBtn.hidden = true;
      nextBtn.disabled = false;
    };
    const api = {
      get done() { return done; },
      right() { if (done) return; close(true); play('good'); say('good', `Correto! ${ex.explain}`); },
      /** error: o que houve de errado; reveal: mostra a solução na 3ª tentativa */
      wrong(error, reveal) {
        if (done) return;
        tries++;
        play('soft');
        // na revisão oral vale a primeira resposta
        if (review) { reveal(); close(false); say('warm', `${error ?? ''} A resposta certa é a ${ex.key}. ${ex.explain}`); return; }
        if (tries >= 3) { reveal(); close(false); say('warm', `${error ?? ''} A resposta: ${ex.explain}`); return; }
        say('warm', `${error ?? 'Ainda não.'} Tente de novo. Dica: ${ex.hint}`);
      },
    };
    const { board, side } = BUILD[ex.kind](ex, api);
    stage.classList.toggle('with-board', Boolean(board));
    stage.replaceChildren(
      h('div', { class: 'teach enter' },
        h('div', { class: 'phase-row' }, h('span', { class: 'phase' }, `${LEVELS[ex.level]}`, h('small', {}, SKILLS[ex.skill])), listenBtn(() => `${ex.title}. ${ex.text ?? ''} ${ex.lettered ? ex.options.map((o, i) => `Letra ${LETTERS[i]}${ex.labels ? '' : `: ${o.label}`}.`).join(' ') : ''}`)),
        h('div', { class: 'teach-row' }, h('div', { class: 'bubble plain' }, h('div', { class: 'teach-text' }, h('h2', {}, ex.title), ex.text && h('p', {}, rich(ex.text))))),
        h('div', { class: 'side' }, side)),
      h('div', { class: 'task enter' }, board));
    progress.set(index / items.length);
    count.textContent = `${index + 1}/${items.length}`;
  }

  function finish() {
    hush();
    const ok = results.filter(r => r.ok).length;
    const weak = [...new Set(results.filter(r => !r.ok).map(r => SKILLS[r.skill]))];
    progress.set(1);
    hintBtn.hidden = true;
    say('', '');
    stage.classList.remove('with-board');
    stage.replaceChildren(
      h('div', { class: 'teach' }, h('h1', {}, 'Resultado'), h('p', {}, `${label}. ${participants?.length ? participants.map(nomeDe).join(', ') : who ? nomeDe(who) : turma.name}.`),
        weak.length > 0 ? h('div', {}, h('h3', {}, 'Para revisar'), h('ul', { class: 't-bullets' }, weak.map(w => h('li', {}, w)))) : h('p', {}, review ? 'Todas as respostas certas!' : 'Tudo certo na primeira tentativa!')),
      h('div', { class: 'turma' }, h('strong', {}, `${ok}/${results.length}`), h('span', {}, review ? 'respostas certas' : 'acertos na primeira tentativa')));
    nextBtn.replaceChildren('Encerrar');
    nextBtn.onclick = leave;
    nextBtn.disabled = false;
  }

  const leave = () => { if (document.fullscreenElement) document.exitFullscreen(); current = null; go(`atividades/${id}${review ? '/revisao' : ''}`); };
  const player = h('div', { class: 'player presenting' });
  const { deck, button } = makeDeck(player);
  show();
  player.append(
    h('div', { class: 'player-top' }, h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Sair da atividade', onclick: leave }, icon('close')), progress, count, button),
    stage, foot);
  return deck;
}

// ---------- tipos de exercício ----------
const base = ex => ({ fen: ex.fen, coords: ex.coords, orientation: ex.orientation });
const decorate = (b, ex) => { b.marks(ex.marks); b.arrows(ex.arrows); b.labels(ex.labels); return b; };

/** Monta cada tipo de exercício (usado também pelo Pratique Xadrez). */
export const BUILD = {
  quiz(ex, api) {
    const board = ex.fen ? decorate(new Board({ ...base(ex), interact: 'none' }), ex).el : null;
    const els = ex.options.map((o, i) => h('button', { type: 'button', class: 'option', onclick() {
      if (api.done) return;
      if (o.right) { this.classList.add('good'); this.append(icon('check')); api.right(); return; }
      this.classList.add('bad');
      this.disabled = true;
      api.wrong(o.why, () => els[ex.options.findIndex(x => x.right)].classList.add('good'));
    } }, ex.lettered && h('b', { class: 'opt-letter' }, LETTERS[i]), o.piece && pieceEl(o.piece), o.label));
    return { board, side: h('div', { class: `options ${board && ex.options.every(o => o.label.length < (ex.lettered ? 10 : 99)) ? 'grid' : ''}` }, els) };
  },

  squares(ex, api) {
    let picked = new Set();
    const answer = new Set(ex.answer);
    const board = decorate(new Board({ ...base(ex), interact: 'tap', onTap(s, b) {
      if (api.done) return;
      if (picked.has(s)) picked.delete(s);
      else { if (ex.need === 1) picked = new Set(); picked.add(s); }
      play('tap');
      paint();
    } }), ex);
    const info = h('div', { class: 'counter' });
    const check = h('button', { class: 'btn petrol small', type: 'button', onclick: verify }, 'Conferir');
    const clear = h('button', { class: 'tool', type: 'button', onclick: () => { picked = new Set(); paint(); } }, icon('reset'), 'Limpar');
    function paint() {
      board.mark('bad');
      board.mark('answer', [...picked]);
      info.textContent = ex.need > 1 && ex.need < answer.size ? `${picked.size} de ${ex.need}` : `Marcadas: ${picked.size}`;
      check.disabled = clear.disabled = !picked.size || api.done;
    }
    function reveal() { board.mark('answer'); board.mark('bad'); board.mark('good', ex.answer); board.lock(); }
    function verify() {
      const wrong = [...picked].filter(s => !answer.has(s));
      if (!wrong.length && picked.size >= ex.need) { board.mark('answer'); board.mark('good', [...picked]); board.lock(); api.right(); paint2(); return; }
      const error = wrong.length ? ex.why(wrong[0]) : `Está certo até aqui, mas faltam ${ex.need - picked.size}.`;
      picked = new Set([...picked].filter(s => answer.has(s)));
      paint();
      board.mark('bad', wrong);
      api.wrong(error, reveal);
      paint2();
    }
    const paint2 = () => { check.disabled = clear.disabled = api.done || !picked.size; };
    paint();
    return { board: board.el, side: [info, h('div', { class: 'demo-bar' }, check, clear)] };
  },

  move(ex, api) {
    const good = mv => ex.accept.some(a => a.from === mv.from && a.to === mv.to && (a.promotion ?? null) === (mv.promotion ?? null));
    const status = h('div', { class: 'turn' });
    const board = decorate(new Board({ ...base(ex), mode: 'match', interact: 'move', showStatus: true, side: ex.fen.split(' ')[1],
      onIllegal: (from, to, reason) => { status.textContent = reason === 'king' ? 'Lance ilegal: o rei ficaria em xeque.' : 'Lance ilegal para essa peça.'; },
      onMove(mv, b) {
        status.textContent = '';
        b.lock();
        if (good(mv)) { api.right(); return; }
        const error = ex.why?.(mv, b.game);
        setTimeout(() => { if (!api.done) { b.undo(); b.lock(false); } }, 1100);
        api.wrong(error, () => setTimeout(() => { b.load(ex.fen); b.play(ex.accept[0].from, ex.accept[0].to, ex.accept[0].promotion); b.lock(); }, 1200));
      } }), ex);
    const barEl = board.el.querySelector(':scope > .board-bar');
    return { board: board.el, side: [status, barEl] };
  },
};
