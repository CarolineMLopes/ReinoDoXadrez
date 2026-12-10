// Jogos educativos do Pratique Xadrez: jogos rápidos de 60 segundos com o tabuleiro
// (apostila, p.2: casas claras e escuras, colunas, fileiras e coordenadas).
import { h, icon } from '../core/dom.js';
import { Board } from '../components/board.js';
import { EMPTY, FILES } from '../core/game.js';
import { play } from '../core/audio.js';
import { temPlano, etiquetaPlano } from '../core/planos.js';

const KEY = 'reino-xadrez-pratique';
const ler = () => { try { return { jogos: {}, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return { jogos: {} }; } };
function recorde(id, pontos) {
  const p = ler();
  const novo = pontos > (p.jogos[id] ?? 0);
  if (novo) { p.jogos[id] = pontos; try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* modo privado */ } }
  return novo;
}

const SEGUNDOS = 60;
const casaAleatoria = () => FILES[Math.floor(Math.random() * 8)] + (1 + Math.floor(Math.random() * 8));
// a1 é escura: coluna (a = 0) + fileira (1) ímpar = escura
const escura = sq => (FILES.indexOf(sq[0]) + Number(sq[1])) % 2 === 1;

const JOGOS = [
  { id: 'caca', titulo: 'Caça às casas', icone: 'target', texto: 'Aparece o nome de uma casa: toque nela no tabuleiro. Quantas você acha em 60 segundos?' },
  { id: 'claro-escuro', titulo: 'Claro ou escuro', icone: 'board', texto: 'Sem olhar o tabuleiro: a casa pedida é clara ou escura? Depois de responder, ela aparece no tabuleiro.' },
];

export function jogosView() {
  const p = ler();
  return h('div', { class: 'wrap enter stack' },
    h('a', { class: 'back', href: '#/pratique' }, icon('back'), 'Pratique Xadrez'),
    h('div', { class: 'page-header' }, h('div', {}, h('h1', {}, 'Jogos educativos'), h('p', {}, 'Jogos rápidos para treinar o tabuleiro e partidas para colocar tudo em prática.'))),
    h('div', { class: 'grid-auto', style: '--min: 260px; --gap: var(--sp-3)' },
      JOGOS.map(j => h('a', { class: 'card card-link area-card', href: `#/pratique/jogos/${j.id}` },
        h('span', { class: 'area-ic', 'aria-hidden': 'true' }, icon(j.icone)), h('h2', {}, j.titulo), h('p', { class: 'muted' }, j.texto),
        h('span', { class: 'cluster between card-go-row' }, h('span', { class: 'muted small' }, p.jogos[j.id] ? `Recorde: ${p.jogos[j.id]}` : ''), h('span', { class: 'card-go' }, 'Jogar', icon('next'))))),
      h('a', { class: 'card card-link area-card', href: '#/tabuleiro/computador' },
        h('span', { class: 'area-ic', 'aria-hidden': 'true' }, icon('cpu')), h('h2', {}, 'Jogar contra o computador'),
        h('p', { class: 'muted' }, 'Uma partida completa, com o nível que você escolher.'), h('span', { class: 'card-go' }, 'Jogar', icon('next'))),
      h('a', { class: 'card card-link area-card', href: '#/tabuleiro/aberturas' },
        h('span', { class: 'area-ic', 'aria-hidden': 'true' }, icon('flag')), h('h2', {}, 'Treino de aberturas', h('span', { class: 'tag' }, 'Complementar')),
        h('p', { class: 'muted' }, 'Jogue os primeiros lances das aberturas e veja por que cada um é bom.'), !temPlano('essencial') && etiquetaPlano('essencial'), h('span', { class: 'card-go' }, 'Treinar', icon('next')))));
}

export function jogoView({ jogo: id }) {
  const j = JOGOS.find(x => x.id === id);
  if (!j) return null;
  let pontos = 0, erros = 0, alvo = null, resta = SEGUNDOS, timer = null, rodando = false;

  const board = new Board({ fen: EMPTY, interact: id === 'caca' ? 'tap' : 'none', coords: true, onTap: s => tocar(s) });
  if (id === 'claro-escuro') board.el.classList.add('jogo-oculto');
  const pedido = h('p', { class: 'jogo-alvo', 'aria-live': 'polite' }, 'Toque em Começar');
  const placar = h('div', { class: 'stats jogo-placar' });
  const msg = h('p', { class: 'muted', 'aria-live': 'polite' });
  const comecar = h('button', { class: 'btn', type: 'button', onclick: iniciar }, icon('flag'), 'Começar');
  const virar = h('button', { class: 'tool', type: 'button', onclick: () => board.flip() }, icon('flip'), 'Virar o tabuleiro');
  const clara = h('button', { class: 'btn plain', type: 'button', disabled: true, onclick: () => responder(false) }, 'Clara');
  const esc = h('button', { class: 'btn petrol', type: 'button', disabled: true, onclick: () => responder(true) }, 'Escura');
  const pintar = () => placar.replaceChildren(
    h('div', { class: 'stat' }, h('strong', {}, String(resta)), h('span', {}, 'segundos')),
    h('div', { class: 'stat' }, h('strong', {}, String(pontos)), h('span', {}, 'acertos')),
    h('div', { class: 'stat' }, h('strong', {}, String(erros)), h('span', {}, 'erros')),
    h('div', { class: 'stat' }, h('strong', {}, String(ler().jogos[id] ?? 0)), h('span', {}, 'recorde')));

  function novoAlvo() {
    let s;
    do s = casaAleatoria(); while (s === alvo);
    alvo = s;
    pedido.replaceChildren(id === 'caca' ? 'Toque em ' : 'A casa ', h('strong', {}, alvo), id === 'caca' ? '' : ' é…');
  }
  function iniciar() {
    pontos = 0; erros = 0; resta = SEGUNDOS; rodando = true;
    board.mark('ring'); board.mark('bad');
    comecar.hidden = true; msg.textContent = '';
    clara.disabled = esc.disabled = false;
    novoAlvo(); pintar();
    clearInterval(timer);
    timer = setInterval(() => {
      if (!board.el.isConnected) return clearInterval(timer);
      resta--; pintar();
      if (resta <= 0) fim();
    }, 1000);
  }
  function fim() {
    clearInterval(timer);
    rodando = false;
    clara.disabled = esc.disabled = true;
    const novo = recorde(id, pontos);
    pedido.replaceChildren('Fim de jogo!');
    msg.textContent = `${pontos} acerto(s) e ${erros} erro(s).${novo && pontos ? ' Novo recorde!' : ''}`;
    comecar.hidden = false;
    comecar.replaceChildren(icon('repeat'), 'Jogar de novo');
    pintar();
  }
  function tocar(s) {
    if (!rodando || id !== 'caca') return;
    board.mark('ring'); board.mark('bad');
    if (s === alvo) { pontos++; play('tap'); board.mark('ring', [s]); novoAlvo(); }
    else { erros++; play('soft'); board.mark('bad', [s]); board.mark('ring', [alvo]); msg.textContent = `Essa é ${s}.`; }
    pintar();
  }
  function responder(disseEscura) {
    if (!rodando) return;
    const certo = escura(alvo) === disseEscura;
    board.mark('ring'); board.mark('bad');
    board.mark(certo ? 'ring' : 'bad', [alvo]);
    if (certo) { pontos++; play('tap'); msg.textContent = `Isso: ${alvo} é ${disseEscura ? 'escura' : 'clara'}.`; }
    else { erros++; play('soft'); msg.textContent = `${alvo} é ${disseEscura ? 'clara' : 'escura'}. Lembre: a1 é escura e h1 é clara.`; }
    novoAlvo(); pintar();
  }
  window.addEventListener('hashchange', () => clearInterval(timer), { once: true });
  pintar();

  return h('div', { class: 'wrap free-page enter' },
    h('div', { class: 'free' }, board.el,
      h('div', { class: 'free-side stack' },
        h('a', { class: 'back', href: '#/pratique/jogos' }, icon('back'), 'Jogos educativos'),
        h('div', { class: 'page-header' }, h('div', {}, h('h1', {}, j.titulo), h('p', {}, j.texto))),
        h('section', { class: 'panel stack' }, pedido, placar,
          id === 'claro-escuro' && h('div', { class: 'cluster' }, clara, esc),
          msg, h('div', { class: 'cluster' }, comecar, id === 'caca' && virar)))));
}
