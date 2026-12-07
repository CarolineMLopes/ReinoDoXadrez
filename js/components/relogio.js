// Desenho do relógio de xadrez para a projeção e para a apostila.
// relogio({ w, b, ativo, zerou, mesa, mao, legenda })
//  w, b    tempo de cada lado ('10:00')
//  ativo   lado cujo tempo está correndo ('w' | 'b')
//  zerou   lado que ficou sem tempo (mostra a bandeira caída)
//  mesa    mostra a mesa vista de cima: tabuleiro, jogadores e o relógio à direita das pretas
//  mao     mostra a mão que joga e a mão embaixo da mesa
import { h } from '../core/dom.js';
import { Board } from './board.js';
import { START } from '../core/game.js';

const NOME = { w: 'Brancas', b: 'Pretas' };

function mostrador(cor, tempo, { ativo, zerou }) {
  const corre = ativo === cor;
  return h('div', { class: `rel-face ${cor}${corre ? ' corre' : ''}${zerou === cor ? ' zero' : ''}` },
    h('span', { class: 'rel-botao', 'aria-hidden': 'true' }),
    h('strong', { class: 'rel-nome' }, NOME[cor]),
    h('span', { class: 'rel-tempo' }, tempo),
    h('small', { class: 'rel-estado' }, zerou === cor ? 'Tempo esgotado!' : corre ? 'Tempo correndo' : 'Parado'));
}

/** O aparelho: dois mostradores, um para cada jogador. */
export function aparelho({ w = '10:00', b = '10:00', ativo = null, zerou = null } = {}) {
  return h('div', { class: 'rel-aparelho', role: 'img', 'aria-label': `Relógio: brancas ${w}, pretas ${b}` },
    mostrador('w', w, { ativo, zerou }), mostrador('b', b, { ativo, zerou }));
}

export function relogio(o = {}) {
  const partes = [];
  if (o.mesa) {
    // vista de cima: as pretas sentam em cima, as brancas embaixo; a direita das pretas é o lado da coluna a
    const board = new Board({ fen: START, mode: 'match', interact: 'none', coords: true });
    partes.push(h('div', { class: 'rel-mesa' },
      h('span', { class: 'rel-jogador top' }, 'Pretas'),
      h('div', { class: 'rel-mesa-meio' }, h('div', { class: 'rel-ao-lado' }, aparelho(o), h('small', {}, '← direita das pretas')), board.el),
      h('span', { class: 'rel-jogador' }, 'Brancas')));
  } else {
    partes.push(aparelho(o));
  }
  if (o.mao) {
    partes.push(h('div', { class: 'rel-maos' },
      h('div', { class: 'rel-mao ativa' }, h('span', { class: 'rel-mao-ic', 'aria-hidden': 'true' }, '✋'), h('strong', {}, 'Mão ativa'), h('small', {}, 'Mexe a peça e aperta o relógio')),
      h('div', { class: 'rel-mao' }, h('span', { class: 'rel-mao-ic', 'aria-hidden': 'true' }, '✋'), h('strong', {}, 'Outra mão'), h('small', {}, 'Fica embaixo da mesa'))));
  }
  if (o.legenda) partes.push(h('p', { class: 'rel-legenda' }, o.legenda));
  return h('div', { class: 'spin rel-cena' }, partes);
}
