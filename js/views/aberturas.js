// Aberturas: a linha principal lance a lance, com a explicação de cada um.
import { h, icon } from '../core/dom.js';
import { Chess } from '../../vendor/chess.js';
import { START } from '../core/game.js';
import { Board } from '../components/board.js';
import { telaCheia } from '../components/tela-cheia.js';
import { abasTabuleiro } from '../components/abas.js';
import { ABERTURAS } from '../content/aberturas.js';
import { sanPt } from '../gerador/mates.js';
import { play } from '../core/audio.js';

/** Posições depois de cada lance: [{ fen, from, to, san }] (o índice 0 é a posição inicial). */
function percurso(abertura) {
  const g = new Chess(START);
  return [{ fen: START }, ...abertura.lances.map(([san]) => {
    const m = g.move(san);
    return { fen: g.fen(), from: m.from, to: m.to, san: sanPt(m.san) };
  })];
}

export function aberturasView({ abertura: id }) {
  const ab = ABERTURAS.find(a => a.id === (id ?? ABERTURAS[0].id));
  if (!ab) return null;
  const passos = percurso(ab);
  let i = 0;

  // o tabuleiro abre virado para o lado que escolhe a abertura; os botões mostram o outro lado
  const board = new Board({ fen: START, mode: 'match', interact: 'none', orientation: ab.cor });
  const COR = { w: 'brancas', b: 'pretas' };
  const lados = h('div', { class: 'ab-lados', role: 'group', 'aria-label': 'Lado do tabuleiro' }, ['w', 'b'].map(c =>
    h('button', { class: 'tool', type: 'button', 'aria-pressed': String(c === ab.cor), onclick: e => {
      if (board.orientation !== c) board.flip();
      lados.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
    } }, `Ver pelas ${COR[c]}`)));
  const explica = h('p', { class: 'callout tip xm-msg', 'aria-live': 'polite' });
  const contador = h('span', { class: 'ab-count' });
  const lista = h('ol', { class: 'ab-line' }, ab.lances.map((_, k) => {
    const n = k + 1;
    return h('li', { class: k % 2 ? 'b' : 'w' },
      k % 2 === 0 && h('b', {}, `${k / 2 + 1}.`),
      h('button', { type: 'button', class: 'ab-move', onclick: () => ir(n) }, passos[n].san));
  }));
  const nav = {
    inicio: h('button', { class: 'tool', type: 'button', onclick: () => ir(0) }, icon('reset'), 'Recomeçar'),
    voltar: h('button', { class: 'tool', type: 'button', onclick: () => ir(i - 1) }, icon('prev'), 'Voltar'),
    avancar: h('button', { class: 'tool', type: 'button', onclick: () => ir(i + 1) }, 'Avançar', icon('next')),
  };

  function ir(n) {
    n = Math.max(0, Math.min(passos.length - 1, n));
    if (n === i && n) return;
    const p = passos[n];
    board.load(p.fen);
    board.mark('last', p.from ? [p.from, p.to] : []);
    board.arrows(p.from ? [[p.from, p.to]] : []);
    if (n !== i && n) play('move');
    i = n;
    explica.textContent = n
      ? `${Math.ceil(n / 2)}.${n % 2 ? '' : '..'} ${p.san}: ${ab.lances[n - 1][1]}`
      : 'Posição inicial. Clique em “Avançar” (ou use as setas do teclado) para ver cada lance.';
    contador.textContent = `Lance ${n} de ${passos.length - 1}`;
    nav.inicio.disabled = nav.voltar.disabled = n === 0;
    nav.avancar.disabled = n === passos.length - 1;
    lista.querySelectorAll('.ab-move').forEach((b, k) => b.setAttribute('aria-current', String(k + 1 === n)));
  }

  // setas do teclado: só enquanto esta tela estiver aberta
  const teclas = e => {
    if (!el.isConnected) return window.removeEventListener('keydown', teclas);
    if (e.target.closest?.('input, select, textarea, dialog')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); ir(i + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); ir(i - 1); }
  };
  window.addEventListener('keydown', teclas);
  const cheiaVaga = document.createComment('tela cheia');
  const cheia = telaCheia(h('div', { class: 'ab-board' }, board.el, h('div', { class: 'board-tools ab-nav' }, nav.inicio, nav.voltar, contador, nav.avancar), h('div', { class: 'board-tools' }, lados, cheiaVaga)), { levar: [explica] });
  cheiaVaga.replaceWith(cheia.botao);
  const el = h('div', { class: 'wrap free-page enter' },
  h('div', { class: 'free' },
    cheia.palco,
    h('div', { class: 'free-side stack' },
      abasTabuleiro('tabuleiro/aberturas'),
      h('nav', { class: 'panel', 'aria-label': 'Aberturas' },
        h('h2', { class: 'group-title' }, 'Escolha uma abertura'),
        h('div', { class: 'cluster' }, ABERTURAS.map(a =>
          h('a', { class: 'tool', href: `#/tabuleiro/aberturas/${a.id}`, 'aria-current': a.id === ab.id ? 'page' : null, 'aria-pressed': String(a.id === ab.id) }, a.nome.replace(/ \(.*\)/, ''))))),
      h('div', { class: 'page-header' }, h('div', {}, h('h1', {}, ab.nome), h('p', {}, ab.eco))),
      h('section', { class: 'panel' },
        h('div', { class: 'stack sm' }, h('h2', { class: 'group-title' }, `Quem usa: as ${COR[ab.cor]}`), h('p', {}, ab.vantagem)),
        h('div', { class: 'stack sm' }, h('h2', { class: 'group-title' }, 'Objetivo estratégico'), h('p', {}, ab.objetivo))),
      h('section', { class: 'panel' },
        h('div', { class: 'section-head' }, h('h2', {}, 'Sequência de lances')),
        explica, lista))));
  ir(0);
  return el;
}
