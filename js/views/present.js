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
  // série escolhida na aba Aulas: no 1º e no 2º ano (e em "Todas") os slides não usam o nome das casas
  const all = lessonIds.flatMap(x => lessonSlides(paraSerie(mod.lessons.find(l => l.id === x), store.settings.rec)));
  const slides = id || !all.some(s => s.question) ? all : all.filter(s => s.question);
  const band = found.year.band; // linguagem e visual da idade do ano
  document.documentElement.dataset.band = band;
  let index = 0;
  let noFim = false;       // tela final (Aula concluída) aberta
  let observador = null;   // acompanha o fim da demonstração para chamar o Avançar
  const placar = { certas: new Set(), respondidas: new Set() }; // perguntas certas de primeira e respondidas
  const proxima = id ? found.year.aulas[found.year.aulas.findIndex(a => a.id === id) + 1] ?? null : null;
  const built = new Map(); // telas já abertas: ao voltar, as respostas da turma continuam lá
  const byBand = t => (t && typeof t === 'object' ? t[band] : t);

  const progress = bar(0, 'Progresso da projeção');
  const inicioPerguntas = slides.findIndex(s => s.question || s.step.type === 'turma');
  if (id && inicioPerguntas > 0) progress.append(h('span', { class: 'bar-marca', style: `left: ${(inicioPerguntas / slides.length) * 100}%`, title: 'Começam as perguntas', 'aria-hidden': 'true' }));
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
        const elogio = pick(PRAISE[found.year.tone ?? band]);
        if (question) { placar.respondidas.add(i); if (wrongs === 0) placar.certas.add(i); }
        seloAcerto(screen, elogio);
        say('good', [elogio, byBand(extra)].filter(Boolean).join(' '));
        face?.setMood('wow', true);
        play('good');
      },
      wrong(hint, { highlight, solution } = {}) {
        if (screen.finished) return;
        wrongs++;
        play('soft');
        if (wrongs >= 3 && solution) {
          finish();
          if (question) placar.respondidas.add(i);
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
      if (question) placar.respondidas.add(i);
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

  // acerto comemorado em grande, sobre a área da atividade, visível do fundo da sala
  function seloAcerto(screen, texto) {
    const area = screen.nodes?.[1];
    if (!area) return;
    area.querySelector(':scope > .acerto-selo')?.remove();
    const selo = h('div', { class: 'acerto-selo', 'aria-hidden': 'true' }, icon('check'), h('span', {}, texto.replace(/[!.]+$/, '') + '!'));
    area.append(selo);
    setTimeout(() => selo.remove(), 1900);
  }

  // fim da aula: resumo da turma e o que fazer a seguir
  function telaFinal() {
    hush();
    noFim = true;
    observador?.disconnect();
    const perguntas = slides.filter(s => s.question).length;
    const resumo = perguntas && placar.respondidas.size
      ? [h('li', {}, h('strong', {}, String(placar.respondidas.size)), h('span', {}, placar.respondidas.size === 1 ? 'pergunta respondida' : 'perguntas respondidas')),
        h('li', {}, h('strong', {}, String(placar.certas.size)), h('span', {}, 'certas de primeira'))]
      : [];
    const acoes = id
      ? [proxima && h('a', { class: 'btn', href: `#/aulas/${proxima.id}/projetar` }, `Projetar a próxima aula: ${proxima.title}`, icon('next')),
        h('a', { class: 'btn plain', href: `#/aulas/${id}/apoio` }, icon('doc'), 'Material de apoio e ficha'),
        h('button', { class: 'btn plain', type: 'button', onclick: leave }, icon('back'), 'Voltar às aulas')]
      : [h('button', { class: 'btn', type: 'button', onclick: leave }, 'Escolher outras perguntas', icon('next')),
        h('a', { class: 'btn plain', href: '#/pratique' }, icon('crown'), 'Praticar no Pratique')];
    stage.classList.remove('with-board', 'e-pergunta');
    stage.dataset.tipo = 'fim';
    stage.dataset.dir = 'next';
    player.classList.remove('capitulo');
    stage.replaceChildren(h('section', { class: 'fim-aula enter', 'aria-labelledby': 'fim-titulo' },
      h('p', { class: 'fim-selo' }, id ? 'Aula concluída' : 'Perguntas concluídas'),
      h('h2', { id: 'fim-titulo' }, id ? found.aula.title : slides[slides.length - 1].lesson.title),
      resumo.length > 0 && h('ul', { class: 'fim-resumo' }, resumo),
      h('div', { class: 'fim-acoes' }, acoes.filter(Boolean))));
    foot.className = 'player-foot';
    feedback.replaceChildren(h('span', { class: 'cue' }, h('b', {}, 'Professor: '), 'marque a aula como dada na página da turma.'));
    revealBtn.hidden = true;
    prevBtn.disabled = false;
    nextBtn.replaceChildren('Sair', icon('close'));
    progress.set(1);
    count.textContent = 'Fim';
    stage.querySelector('.fim-acoes > *')?.focus({ preventScroll: true });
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
    noFim = false;
    if (!built.has(index)) built.set(index, build(index));
    const screen = built.get(index);
    stage.classList.toggle('with-board', screen.hasBoard);
    stage.dataset.tipo = slides[index].step.type;
    stage.classList.toggle('e-pergunta', Boolean(slides[index].question));
    player.classList.toggle('capitulo', slides[index].step.type === 'turma');
    stage.replaceChildren(...screen.nodes);
    // demonstração: quando o último passo é mostrado, o Avançar chama
    observador?.disconnect();
    const proximoPasso = stage.querySelector('[data-passo="proximo"]');
    if (proximoPasso) {
      observador = new MutationObserver(() => reanimar(nextBtn, 'convida', proximoPasso.disabled));
      observador.observe(proximoPasso, { attributes: true, attributeFilter: ['disabled'] });
    }
    paintFoot(screen);
    progress.set((index + 1) / slides.length);
    count.textContent = `${index + 1}/${slides.length}`;
    jump.value = slides[index].lesson.id;
    prevBtn.disabled = index === 0;
    nextBtn.replaceChildren(index === slides.length - 1 ? 'Concluir' : 'Avançar', icon('next'));
  }

  function leave() {
    if (document.fullscreenElement) document.exitFullscreen();
    go(exit);
  }
  function move(d) {
    if (noFim) { if (d > 0) return leave(); stage.dataset.dir = 'prev'; show(); return; }
    if (index + d >= slides.length) return telaFinal();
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