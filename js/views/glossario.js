// Glossário ilustrado: consulta rápida do professor durante a aula, cada termo com um tabuleiro de exemplo.
// As definições vêm do glossário da apostila (js/content/apostila/avancado.js); a cravada segue o texto
// de táticas da parte Complementar da apostila.
import { h, icon } from '../core/dom.js';
import { Board } from '../components/board.js';
import { GLOSSARIO } from '../apoio/montar.js';

const VAZIO = '8/8/8/8/8/8/8/8 w - - 0 1';
const linha = (cols, rows) => cols.flatMap(c => rows.map(r => `${c}${r}`));
const COLS = [...'abcdefgh'];
const ROWS = [1, 2, 3, 4, 5, 6, 7, 8];

// [termo, definição (null = do GLOSSARIO), fen, { marca, seta, ruim }, legenda do desenho]
const TERMOS = [
  ['coluna', null, VAZIO, { marca: linha(['e'], ROWS) }, 'A coluna e, de e1 até e8.'],
  ['fileira', null, VAZIO, { marca: linha(COLS, [4]) }, 'A 4ª fileira, de a4 até h4.'],
  ['diagonal', null, VAZIO, { marca: COLS.map((c, i) => `${c}${i + 1}`) }, 'A grande diagonal a1–h8: todas as casas são da mesma cor.'],
  ['afogamento', null, 'k7/8/1QK5/8/8/8/8/8 b - - 0 1', { marca: ['a8'] },
    'Vez das pretas: o rei em a8 não está em xeque, mas todas as casas em volta estão atacadas. É empate.'],
  ['promoção', null, '7k/4P3/8/8/8/8/8/4K3 w - - 0 1', { marca: ['e8'], seta: [['e7', 'e8']] },
    'O peão branco chega à última fileira e é trocado por dama, torre, bispo ou cavalo.'],
  ['roque', null, '4k3/8/8/8/8/8/8/4K2R w K - 0 1', { marca: ['g1', 'f1'], seta: [['e1', 'g1'], ['h1', 'f1']] },
    'Roque pequeno: o rei anda duas casas para o lado da torre e a torre pula para o outro lado dele.'],
  ['en passant', null, 'k7/8/8/3pP3/8/8/8/K7 w - d6 0 1', { marca: ['d6'], ruim: ['d5'], seta: [['e5', 'd6']] },
    'O peão preto acabou de sair de d7 para d5. O peão de e5 captura indo para d6, e o peão de d5 sai do tabuleiro.'],
  ['cravada', 'Peça que não pode (ou não deve) sair do lugar porque deixaria atrás dela o rei ou uma peça mais valiosa sob ataque. Com o rei atrás, mover a peça cravada é ilegal.',
    '4k3/8/2n5/1B6/8/8/8/4K3 w - - 0 1', { marca: ['c6'], seta: [['b5', 'e8']] },
    'O bispo de b5 crava o cavalo de c6: se o cavalo sair, o rei de e8 fica em xeque.'],
  ['garfo', null, 'r3k3/2N5/8/8/8/8/8/4K3 b - - 0 1', { marca: ['e8', 'a8'], seta: [['c7', 'e7', 'e8'], ['c7', 'a7', 'a8']] },
    'O cavalo de c7 ataca o rei e a torre ao mesmo tempo: o rei sai do xeque e o cavalo captura a torre.'],
];

function cartao([termo, texto, fen, desenho, legenda]) {
  const board = new Board({ fen, mode: 'training', interact: 'none', coords: true });
  board.mark('hl', desenho.marca ?? []);
  board.mark('bad', desenho.ruim ?? []);
  board.arrows(desenho.seta ?? []);
  const nome = termo[0].toUpperCase() + termo.slice(1);
  return h('article', { class: 'panel stack sm glossario-termo', id: `termo-${termo.replace(' ', '-')}` },
    h('h2', {}, nome),
    h('p', {}, texto ?? GLOSSARIO[termo]),
    h('div', { style: 'max-width: 280px' }, board.el),
    h('p', { class: 'muted small' }, legenda));
}

export function glossarioView() {
  return h('div', { class: 'wrap stack enter' },
    h('a', { class: 'back no-print', href: '#/atividades/ferramentas' }, icon('back'), 'Ferramentas do professor'),
    h('header', { class: 'page-header' }, h('div', {},
      h('h1', {}, 'Glossário ilustrado'),
      h('p', {}, 'Os termos que mais aparecem nas aulas, cada um com um tabuleiro de exemplo, para tirar dúvidas na hora.'))),
    h('nav', { class: 'cluster no-print', 'aria-label': 'Termos' }, TERMOS.map(([t]) =>
      h('a', { class: 'btn small', href: `#/glossario`, onclick: e => { e.preventDefault(); document.getElementById(`termo-${t.replace(' ', '-')}`)?.scrollIntoView({ behavior: 'smooth' }); } }, t))),
    h('div', { class: 'grid-auto', style: '--min: 280px; --gap: var(--sp-3)' }, TERMOS.map(cartao)),
    h('div', { class: 'no-print' }, h('button', { class: 'btn', type: 'button', onclick: () => window.print() }, icon('print'), 'Imprimir ou salvar em PDF')));
}
