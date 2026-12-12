// Projeção para a sala: explicação visual e depois perguntas para a turma.
// O professor coloca na tela as respostas que os alunos dizem.
// Avança com os botões, as setas do teclado ou um passador de slides (PageUp/PageDown): numa demonstração, → mostra o próximo passo e ← faz "Ver de novo"; sem passos, troca de tela.
// Atalhos, tela preta, sala escura e letra maior ficam em components/projecao.js.
import { h, icon, rich, pick } from '../core/dom.js';
import { findAula, findLesson, aulaNumero } from '../content/levels.js';
import { lessonSlides, paraSerie } from '../core/lesson.js';
import { store } from '../core/store.js';
import { PRAISE, SOFTEN } from '../core/messages.js';
import { activities } from '../activities/index.js';
import { mascot } from '../components/mascot.js';
import { bar, listenBtn } from '../components/ui.js';
import { play, hush } from '../core/audio.js';
import { makeDeck } from '../components/deck.js';
import { ajustesProjecao } from '../components/projecao.js';
import { go } from '../router.js';

const CUES = {
  quiz: 'toque uma vez na opção para cada aluno que a escolher e depois em Conferir.',
  tap: 'marque no tabuleiro as casas que a turma disser e depois toque em Conferir.',
  match: 'toque no desenho e no nome que a turma disser.',
  setup: 'escolha a peça e toque na casa que a turma disser.',
  orient: 'gire até a turma dizer que está certo e toque em Está pronto.',
  countAll: 'toque em cada fileira enquanto a turma conta.',
  board: 'faça no tabuleiro o lance que a turma disser.',
};
CUES.classify = CUES.quiz;

/** Projeta uma aula completa (aula) ou uma lição avulsa (year/mod/lesson). */
export function presentView({ aula: id, year, mod: mid, lesson: lid }) {
  const found = id ? findAula(id) : findLesson(year, mid, lid);
  if (!found) return null;
  const { mod } = found;
  const lessonIds = id ? found.aula.lessons : [lid];
  const exit = id ? '' : 'exercicios'; // projeção de aula volta para a lista de aulas
  // pela aba Perguntas, só as perguntas da aula (sem as telas de explicação)
  // série escolhida na aba Aulas: no 1º ano, sai o que é do 2º ano em diante (nome das casas)
  const all = lessonIds.flatMap(x => lessonSlides(paraSerie(mod.lessons.find(l => l.id === x), store.settings.rec)));
  const slides = id || !all.some(s => s.question) ? all : all.filter(s => s.question);
  const band = found.year.band; // linguagem e visual da idade do ano
  document.documentElement.dataset.band = band;
  let index = 0;
  const built = new Map(); // telas já abertas: ao voltar, as respostas da turma continuam lá
  const byBand = t => (t && typeof t === 'object' ? t[band] : t);

  const progress = bar(0, 'Progresso da projeção');
  const stage = h('div', { class: 'stage' });
  const feedback = h('div', { class: 'feedback', 'aria-live': 'polite' });
  const count = h('span', { class: 'counter' });
  const revealBtn = h('button', { class: 'btn plain', type: 'button', onclick: () => built.get(index)?.reveal() }, icon('bulb'), 'Mostrar resposta');
  const prevBtn = h('button', { class: 'btn plain', type: 'button', onclick: () => move(-1) }, icon('back'), 'Voltar');
  const nextBtn = h('button', { class: 'btn', type: 'button', onclick: () => move(1) });
  const foot = h('div', { class: 'player-foot' }, h('div', { class: 'player-foot-in' }, feedback, h('div', { class: 'demo-bar' }, revealBtn, prevBtn, nextBtn)));
  const jump = h('select', { 'aria-label': 'Ir para a lição', onchange: e => { index = slides.findIndex(s => s.lesson.id === e.target.value); show(); } },
    lessonIds.map(l => h('option', { value: l }, mod.lessons.find(x => x.id === l).title)));
  /** Monta uma tela e guarda seu estado (mensagem, se já terminou, como revelar). */
  function build(i) {
    const { step, lesson, label, question } = slides[i];
    // adolescentes: sem mascote
    const face = found.year.mascot === false ? null : mascot(step.who ?? (question || step.type === 'turma' ? 'tito' : 'aurora'), question ? 'think' : 'happy');
    const title = byBand(step.title);
    const text = byBand(step.text);
    const screen = { kind: '', text: '', finished: false, solution: null };
    let wrongs = 0;
    const say = (kind, message) => {
      Object.assign(screen, { kind, text: message });
      if (built.get(index) === screen || i === index) paintFoot(screen);
    };
    const finish = () => { screen.finished = true; };

    const ctx = {
      step, byBand,
      get finished() { return screen.finished; },
      ready() {},
      note(t) { if (!screen.finished) say('warm', t); },
      /** a atividade registra aqui como mostrar a resposta */
      onReveal(fn) { screen.solution = fn; },
      correct(extra) {
        if (screen.finished) return;
        finish();
        say('good', [pick(PRAISE[found.year.tone ?? band]), byBand(extra)].filter(Boolean).join(' '));
        face?.setMood('wow', true);
        play('good');
      },
      wrong(hint, { highlight, solution } = {}) {
        if (screen.finished) return;
        wrongs++;
        play('soft');
        if (wrongs >= 3 && solution) {
          finish();
          solution();
          say('warm', `Vamos ver juntos! ${byBand(step.explain) ?? byBand(step.hint) ?? ''}`);
          return;
        }
        if (wrongs === 2) highlight?.();
        say('warm', `${pick(SOFTEN)} ${byBand(hint ?? step.hint) ?? 'Observem com calma.'}`);
      },
    };
    screen.reveal = () => {
      if (screen.finished || !screen.solution) return;
      finish();
      screen.solution();
      say('warm', `Resposta na tela. ${byBand(step.explain) ?? byBand(step.hint) ?? ''}`);
    };

    const cue = question && (CUES[step.countAll ? 'countAll' : step.type] ?? CUES.board);
    screen.cue = cue;
    // O tabuleiro ocupa sozinho o lado direito, o maior possível;
    // opções, botões e legendas ficam ao lado do texto.
    const parts = [activities[step.type](step, ctx)].flat(Infinity);
    const board = parts.find(el => el.matches('.board-wrap, .spin'));
    const side = board ? parts.filter(el => el !== board) : [];
    const tools = board?.querySelector(':scope > .board-bar');
    if (tools) side.push(tools);
    screen.hasBoard = Boolean(board);
    screen.nodes = [
      h('div', { class: 'teach enter' },
        h('div', { class: 'phase-row' },
          h('span', { class: 'phase' }, label, h('small', {}, lesson.title)),
          listenBtn(() => [title, text].filter(Boolean).join('. '))),
        h('div', { class: 'teach-row' }, face, h('div', { class: `bubble ${face ? '' : 'plain'}` }, h('div', { class: 'teach-text' }, title && h('h2', {}, title), text && h('p', {}, rich(text))))),
        side.length > 0 && h('div', { class: 'side' }, side)),
      h('div', { class: 'task enter' }, board ?? parts),
    ];
    return screen;
  }

  function paintFoot(screen) {
    foot.className = `player-foot ${screen.kind}`;
    // sem mensagem, o rodapé mostra o lembrete do professor
    feedback.replaceChildren(...(screen.text ? [icon(screen.kind === 'good' ? 'check' : 'bulb'), h('span', {}, rich(screen.text))]
      : screen.cue ? [h('span', { class: 'cue' }, h('b', {}, 'Professor: '), screen.cue)] : []));
    revealBtn.hidden = !screen.solution || screen.finished;
    reanimar(nextBtn, 'convida', screen.kind === 'good');
    reanimar(feedback, 'novo', Boolean(screen.text));
  }

  // reinicia uma animação de CSS (tirar a classe, forçar o desenho, pôr de novo)
  function reanimar(el, cls, ligar) {
    el.classList.remove(cls);
    if (!ligar) return;
    void el.offsetWidth;
    el.classList.add(cls);
  }

  function show() {
    hush();
    if (!built.has(index)) built.set(index, build(index));
    const screen = built.get(index);
    stage.classList.toggle('with-board', screen.hasBoard);
    stage.replaceChildren(...screen.nodes);
    paintFoot(screen);
    progress.set((index + 1) / slides.length);
    count.textContent = `${index + 1}/${slides.length}`;
    jump.value = slides[index].lesson.id;
    prevBtn.disabled = index === 0;
    nextBtn.replaceChildren(index === slides.length - 1 ? 'Encerrar' : 'Avançar', icon('next'));
  }

  function leave() {
    if (document.fullscreenElement) document.exitFullscreen();
    go(exit);
  }
  function move(d) {
    if (index + d >= slides.length) return leave();
    if (index + d < 0) return;
    index += d;
    stage.dataset.dir = d > 0 ? 'next' : 'prev';
    show();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function goTo(i) {
    const alvo = i < 0 ? slides.length - 1 : i;
    stage.dataset.dir = alvo >= index ? 'next' : 'prev';
    index = alvo;
    show();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  const player = h('div', { class: 'player presenting' });
  const { deck, button: full } = makeDeck(player);
  // teclado e passador de slides, tela preta, sala escura e letra maior
  // passador de slides (e setas/PageUp/PageDown/Espaço): numa demonstração, → mostra o próximo passo
  // e ← faz "Ver de novo"; sem passo para mostrar (ou já no começo), troca de tela
  const passador = d => {
    const b = stage.querySelector(`[data-passo="${d > 0 ? 'proximo' : 'de-novo'}"]:not(:disabled)`);
    if (!b) return move(d);
    b.click();
    reanimar(b, 'tecla', true);
  };
  const { botao: ajustes, camadas } = ajustesProjecao(player, {
    move: passador, ir: goTo, revelar: () => built.get(index)?.reveal(), telaCheia: () => full.click(),
  });
  show();
  // título da página para leitor de tela (a projeção não mostra um título fixo)
  const tituloPagina = id ? `Projeção: aula ${aulaNumero(found.aula.id) ?? ''} ${found.aula.title}`.replace('  ', ' ') : `Projeção: ${mod.title}`;
  player.append(
    h('h1', { class: 'sr-only' }, tituloPagina),
    h('div', { class: 'player-top' },
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Sair da projeção', onclick: leave }, icon('close')),
      progress, count, lessonIds.length > 1 ? jump : '', ajustes, full),
    stage, foot, ...camadas);
  return deck;
}