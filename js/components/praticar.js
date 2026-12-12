// Blocos de prática das bibliotecas (Aprenda a Jogar e Aprenda a Ensinar): tabuleiro livre, tocar casas, encontrar casas,
// rota até a estrela, desafios de lances e exercícios de escolha (quiz).
// Cada bloco recebe { feito, onDone } e chama onDone(id) quando o aluno conclui.
import { h, icon } from '../core/dom.js';
import { Board } from './board.js';
import { diagram } from './diagram.js';
import { Game } from '../core/game.js';

// **negrito**, *itálico* e [link](#/rota) (só links internos do site)
const enfase = text => String(text).split('**').flatMap((part, i) => i % 2
  ? [h('strong', {}, part)]
  : part.split('*').map((p, j) => (j % 2 ? h('em', {}, p) : p)));
export const inline = text => String(text).split(/(\[[^\]]+\]\(#\/[^)\s]*\))/).flatMap(part => {
  const m = /^\[([^\]]+)\]\((#\/[^)\s]*)\)$/.exec(part);
  return m ? [h('a', { class: 'link-inline', href: m[2] }, enfase(m[1]))] : enfase(part);
});

const TIPOS = {
  tabuleiro: ['Experimente', 'board'],
  casas: ['Exercício', 'target'],
  achar: ['Exercício', 'target'],
  rota: ['Desafio', 'flag'],
  desafio: ['Desafio', 'flag'],
};

/** Moldura comum: cabeçalho, tabuleiro à esquerda, texto, aviso e botões à direita. */
function moldura(b, feito) {
  const [tipo, ic] = TIPOS[b.k];
  const selo = h('span', { class: 'badge ok', hidden: !feito }, icon('check'), 'Feito');
  const aviso = h('div', { class: 'callout practice-msg', role: 'status', 'aria-live': 'polite' });
  const botoes = h('div', { class: 'cluster practice-acts' });
  const slot = h('div', { class: 'practice-board' });
  const el = h('section', { class: `practice practice-${b.k}` },
    h('header', { class: 'practice-head' },
      h('span', { class: 'practice-ic', 'aria-hidden': 'true' }, icon(ic)),
      h('div', {}, h('small', {}, tipo), h('h3', {}, b.titulo ?? tipo)), selo),
    h('div', { class: 'practice-body' }, slot,
      h('div', { class: 'practice-side' }, b.texto && h('p', {}, inline(b.texto)), aviso, botoes)));
  const avisar = (text, tom = '') => { aviso.className = `callout practice-msg ${tom}`; aviso.replaceChildren(h('p', {}, inline(text))); };
  const botao = (rotulo, ic2, fn, cls = 'btn plain small') => { const bt = h('button', { class: cls, type: 'button', onclick: fn }, icon(ic2), rotulo); botoes.append(bt); return bt; };
  return { el, slot, avisar, botao, concluir: () => { selo.hidden = false; } };
}

const ladoDaVez = fen => (fen.split(' ')[1] === 'b' ? 'b' : 'w');
const nomeLado = c => (c === 'w' ? 'brancas' : 'pretas');

// ---------- Experimente: tabuleiro livre com as regras ----------
function tabuleiro(b) {
  const m = moldura(b, false);
  const board = new Board({ fen: b.fen, mode: b.modo, interact: 'move', orientation: b.orient ?? 'w', showStatus: true, controls: ['undo', 'reset', 'flip'] });
  m.slot.append(board.el);
  m.avisar('Toque numa peça para ver aonde ela pode ir. Use **Desfazer** e **Reiniciar** à vontade.');
  return m.el;
}

// ---------- Tocar todas as casas (movimento de uma peça ou casas pedidas) ----------
function casas(b, { feito, onDone }) {
  const m = moldura(b, feito);
  const board = new Board({ fen: b.fen, mode: 'training', interact: 'tap', onTap: sq => tocar(sq) });
  m.slot.append(board.el);
  const certas = b.alvo ?? [...new Set(board.game.movesFrom(b.de).map(mv => mv.to))];
  const achadas = new Set();
  let fim = false;
  const pintar = () => { board.marks({ selected: b.de ? [b.de] : [], hl: [...achadas], answer: [] }); };
  const contar = () => m.avisar(`Você encontrou **${achadas.size} de ${certas.length}** casas.`);
  function tocar(sq) {
    if (fim || sq === b.de) return;
    if (achadas.has(sq)) return;
    if (!certas.includes(sq)) {
      board.flash('bad', sq);
      return m.avisar(`**${sq}** não. ${b.de ? 'A peça não chega nessa casa.' : 'Essa não é uma das casas pedidas.'} Você já encontrou ${achadas.size} de ${certas.length}.`, 'danger');
    }
    achadas.add(sq);
    pintar();
    if (achadas.size < certas.length) return contar();
    fim = true;
    m.avisar(`Muito bem! Você encontrou as **${certas.length}** casas.`, 'ok');
    m.concluir();
    onDone();
  }
  m.botao('Recomeçar', 'reset', () => { achadas.clear(); fim = false; pintar(); contar(); });
  m.botao('Mostrar as casas', 'bulb', () => board.mark('answer', certas.filter(sq => !achadas.has(sq))));
  pintar();
  m.avisar(`Encontre **${certas.length}** casas.`);
  return m.el;
}

// ---------- Encontrar as casas pedidas, uma de cada vez ----------
function achar(b, { feito, onDone }) {
  const m = moldura(b, feito);
  const board = new Board({ fen: b.fen, mode: 'training', interact: 'tap', onTap: sq => tocar(sq) });
  m.slot.append(board.el);
  let i = 0;
  const acertos = [];
  const pedir = () => m.avisar(`Toque em **${b.itens[i][1]}**. (${i + 1} de ${b.itens.length})`);
  function tocar(sq) {
    if (i >= b.itens.length) return;
    const [casasCertas] = b.itens[i];
    if (!casasCertas.split('|').includes(sq)) {
      board.flash('bad', sq);
      return m.avisar(`Essa é a casa **${sq}**. Toque em **${b.itens[i][1]}**.`, 'danger');
    }
    acertos.push(sq);
    board.mark('hl', acertos);
    board.mark('answer', []);
    i++;
    if (i < b.itens.length) return pedir();
    m.avisar('Muito bem! Você encontrou todas.', 'ok');
    m.concluir();
    onDone();
  }
  m.botao('Recomeçar', 'reset', () => { i = 0; acertos.length = 0; board.marks({ hl: [], answer: [] }); pedir(); });
  m.botao('Mostrar', 'bulb', () => { if (i < b.itens.length) board.mark('answer', b.itens[i][0].split('|')); });
  pedir();
  return m.el;
}

// ---------- Levar uma peça até a estrela ----------
/** Caminho mais curto da peça até o alvo (no máximo `max` lances), para "Ver solução". */
function caminho(fen, de, alvo, max) {
  let fila = [{ fen, sq: de, rota: [] }];
  for (let d = 0; d < max; d++) {
    const prox = [];
    for (const s of fila) {
      const g = new Game(s.fen, 'training');
      for (const mv of g.movesFrom(s.sq)) {
        const rota = [...s.rota, [mv.from, mv.to]];
        if (mv.to === alvo) return rota;
        g.move(mv.from, mv.to);
        prox.push({ fen: g.fen, sq: mv.to, rota });
        g.undo();
      }
    }
    fila = prox;
  }
  return null;
}

function rota(b, { feito, onDone }) {
  const m = moldura(b, feito);
  const tipo = new Game(b.fen, 'training').piece(b.de)?.type;
  let lances = 0;
  let fim = false;
  const board = new Board({ fen: b.fen, mode: 'training', interact: 'move', only: [tipo], onMove: mv => mover(mv) });
  m.slot.append(board.el);
  const estrela = () => board.mark('target', [b.alvo]);
  const inicio = () => { board.load(b.fen); board.arrows([]); lances = 0; fim = false; board.lock(false); estrela(); m.avisar(`Leve a peça até a estrela em **${b.max === 1 ? '1 lance' : `até ${b.max} lances`}**.`); };
  function mover(mv) {
    lances++;
    board.arrows([]);
    estrela();
    if (mv.to === b.alvo) {
      fim = true;
      board.lock();
      m.avisar(`Chegou! Você usou **${lances} ${lances === 1 ? 'lance' : 'lances'}**.`, 'ok');
      m.concluir();
      return onDone();
    }
    if (lances >= b.max) {
      board.lock();
      m.avisar(`Você usou ${b.max} lances e não chegou. Vamos tentar de novo!`, 'danger');
      return setTimeout(inicio, 1600);
    }
    m.avisar(`Lance ${lances} de ${b.max}. Continue!`);
  }
  m.botao('Recomeçar', 'reset', inicio);
  m.botao('Ver solução', 'bulb', () => { if (fim) return; inicio(); const r = caminho(b.fen, b.de, b.alvo, b.max); if (r) { board.arrows(r); m.avisar('Siga as setas.', 'tip'); } });
  inicio();
  return m.el;
}

// ---------- Desafio: os lances certos, com respostas automáticas ----------
const uci = mv => mv.from + mv.to + (mv.promotion ?? '');

function confere(passo, mv, st) {
  if (passo === '#') return st === 'mate';
  if (passo === '+') return st === 'check' || st === 'mate';
  return passo.split('|').some(w => w.slice(0, 4) === mv.from + mv.to && (w.length < 5 || w[4] === mv.promotion));
}

function desafio(b, { feito, onDone }) {
  const m = moldura(b, feito);
  const inicioVez = ladoDaVez(b.fen);
  const lado = b.abre ? (inicioVez === 'w' ? 'b' : 'w') : inicioVez;
  let i = 0;
  let fim = false;
  let timer = null;
  const board = new Board({
    fen: b.fen, mode: b.modo, interact: 'move', side: lado, orientation: b.orient ?? lado,
    onMove: mv => lance(mv), onIllegal: (de, para, motivo) => proibido(de, para, motivo),
  });
  m.slot.append(board.el);
  const sua = () => m.avisar(i === 0 ? `Vez das **${nomeLado(lado)}**: faça o lance.` : 'Sua vez de novo.');
  const responder = depois => {
    const r = b.passos[i];
    board.lock();
    timer = setTimeout(() => { board.play(r.slice(0, 2), r.slice(2, 4), r[4]); i++; board.lock(false); depois?.(); }, 650);
  };
  function inicio() {
    clearTimeout(timer);
    i = 0; fim = false;
    board.load(b.fen, b.modo);
    board.arrows([]);
    board.lock(false);
    if (b.abre) {
      board.lock();
      m.avisar(`Observe o lance das ${nomeLado(inicioVez)}…`);
      timer = setTimeout(() => { board.play(b.abre.slice(0, 2), b.abre.slice(2, 4)); board.lock(false); sua(); }, 900);
    } else sua();
  }
  function lance(mv) {
    board.arrows([]);
    const st = board.game.status();
    if (!confere(b.passos[i], mv, st)) {
      const msg = b.erros?.[uci(mv)] ?? b.erros?.[mv.from + mv.to]
        ?? (st === 'stalemate' ? '**Afogamento!** O rei preto não está em xeque e não tem lance: seria empate. Tente outro lance.' : null)
        ?? b.erro ?? 'Esse lance não resolve o desafio. Tente de novo.';
      m.avisar(msg, 'danger');
      board.lock();
      timer = setTimeout(() => { board.undo(); board.lock(false); }, 1100);
      return;
    }
    i++;
    if (i >= b.passos.length) return concluir();
    m.avisar('Isso! Agora o adversário responde…', 'ok');
    // o desafio pode terminar com a resposta do adversário (ex.: o roque das pretas na abertura)
    responder(() => (i >= b.passos.length ? concluir() : sua()));
  }
  function concluir() {
    fim = true;
    board.lock();
    m.avisar(b.fim ?? 'Desafio concluído!', 'ok');
    m.concluir();
    onDone();
  }
  function proibido(de, para, motivo) {
    const msg = b.erros?.[de + para] ?? (motivo === 'king' ? 'Esse lance não é permitido: o seu rei ficaria em xeque.' : 'Esse lance não é permitido. Confira como a peça se move.');
    m.avisar(msg, 'danger');
  }
  m.botao('Recomeçar', 'reset', inicio);
  if (b.dica) m.botao('Dica', 'bulb', () => { if (!fim) m.avisar(`**Dica:** ${b.dica}`, 'tip'); });
  m.botao('Ver solução', 'next', () => {
    if (fim || board.locked) return;
    const passo = b.passos[i];
    const mv = passo === '#' || passo === '+' ? b.solucao : passo.split('|')[0];
    if (!mv) return;
    board.arrows([[mv.slice(0, 2), mv.slice(2, 4)]]);
    m.avisar(`Faça o lance da seta: de **${mv.slice(0, 2)}** para **${mv.slice(2, 4)}**${mv[4] ? ' (escolha a peça na promoção)' : ''}.`, 'tip');
  });
  inicio();
  return m.el;
}

// ---------- Exercícios de escolha ----------
function quiz(b, { feitos, onDone }) {
  return h('section', { class: 'practice quiz' },
    h('header', { class: 'practice-head' },
      h('span', { class: 'practice-ic', 'aria-hidden': 'true' }, icon('check')),
      h('div', {}, h('small', {}, b.tipo ?? 'Exercícios de fixação'), h('h3', {}, b.titulo ?? 'Responda'))),
    h('ol', { class: 'quiz-list' }, b.perguntas.map((q, n) => {
      const aviso = h('div', { class: 'callout quiz-msg', hidden: true, role: 'status', 'aria-live': 'polite' });
      let certo = feitos[n];
      const ops = q.op.map((texto, k) => h('button', { class: 'quiz-op', type: 'button', onclick: e => {
        if (certo) return;
        const bt = e.currentTarget;
        aviso.hidden = false;
        if (k === q.a) {
          certo = true;
          bt.classList.add('right');
          bt.setAttribute('aria-pressed', 'true');
          ops.forEach(o => { if (o !== bt) o.disabled = true; });
          aviso.className = 'callout ok quiz-msg';
          aviso.replaceChildren(h('p', {}, h('strong', {}, 'Certo! '), inline(q.ex ?? '')));
          onDone(n);
        } else {
          bt.classList.add('wrong');
          bt.disabled = true;
          aviso.className = 'callout danger quiz-msg';
          aviso.replaceChildren(h('p', {}, h('strong', {}, 'Ainda não. '), ...(q.por?.[k] ? [...inline(q.por[k]), ' '] : []), 'Tente outra resposta.'));
        }
      } }, h('span', { class: 'quiz-letter', 'aria-hidden': 'true' }, 'ABCD'[k]), h('span', {}, inline(texto))));
      if (certo) { ops[q.a].classList.add('right'); ops.forEach((o, k) => { if (k !== q.a) o.disabled = true; }); }
      return h('li', { class: 'quiz-q' },
        h('p', { class: 'quiz-text' }, inline(q.q)),
        q.fen && h('div', { class: 'quiz-dia' }, diagram(q.fen, { arrows: q.arrows ?? [], shade: q.shade ?? [] })),
        h('div', { class: 'quiz-ops' }, ops), aviso);
    })));
}

export const PRATICAS = { tabuleiro, casas, achar, rota, desafio, quiz };
