// Tabuleiro livre: partida a dois e posições montadas para a aula.
// As posições seguem a apostila oficial (Guerra dos Peões e mates básicos).
import { h } from '../core/dom.js';
import { START } from '../core/game.js';
import { validateFen } from '../../vendor/chess.js';
import { Board } from '../components/board.js';
import { toast } from '../components/ui.js';
import { abasTabuleiro } from '../components/abas.js';
import { relogioVivo } from '../components/relogio-vivo.js';
import { GUERRA, MATES } from '../content/oficial/licoes.js';

// [nome, fen, modo]: 'training' para a Guerra dos Peões, que não tem reis
const PRESETS = [
  ['Partida completa', START, 'match'],
  ['Guerra dos Peões: só peões (apostila, p.3)', `${GUERRA.peoes} w - - 0 1`, 'training'],
  ['Guerra dos Peões: peões + torres', `${GUERRA.torres} w - - 0 1`, 'training'],
  ['Guerra dos Peões: peões + bispos', `${GUERRA.bispos} w - - 0 1`, 'training'],
  ['Guerra dos Peões: peões + dama', `${GUERRA.dama} w - - 0 1`, 'training'],
  ['Guerra dos Peões: peões + cavalos', `${GUERRA.cavalos} w - - 0 1`, 'training'],
  ['Guerra dos Peões: peões + rei', `${GUERRA.rei} w - - 0 1`, 'match'],
  ['Mate escadinha (apostila, p.4)', MATES.escadinha, 'match'],
  ['Mate com dama (apostila, p.5)', MATES.dama, 'match'],
  ['Mate com torre (apostila, p.6)', MATES.torre, 'match'],
];

export function freeBoardView() {
  // movimento livre (padrão): o professor move as duas cores para qualquer casa, sem vez
  let livre = localStorage.getItem('tl-livre') !== '0';
  const board = new Board({ fen: START, mode: 'match', interact: 'move', showStatus: true, free: livre, controls: ['undo', 'reset', 'flip'] });
  const dicaModo = h('p', { class: 'muted small' });
  const pintarModo = () => {
    modo.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.v === '1') === livre)));
    dicaModo.textContent = livre
      ? 'Arraste ou toque nas peças brancas e pretas e leve-as para qualquer casa, sem ordem de vez. Solte a peça fora do tabuleiro para tirá-la.'
      : 'Partida com as regras: brancas e pretas jogam alternadamente e só valem lances permitidos.';
  };
  const modo = h('div', { class: 'segmented', role: 'group', 'aria-label': 'Como as peças se movem' },
    [['1', 'Movimento livre'], ['0', 'Partida com regras']].map(([v, label]) => h('button', { type: 'button', 'data-v': v, onclick: () => {
      livre = v === '1';
      localStorage.setItem('tl-livre', v);
      board.setFree(livre);
      pintarModo();
    } }, label)));
  pintarModo();
  const select = h('select', { onchange: e => { const [, fen, mode] = PRESETS[e.target.value]; board.load(fen, mode); } }, PRESETS.map(([name], i) => h('option', { value: i }, name)));
  const input = h('input', { type: 'text', autocomplete: 'off', spellcheck: 'false', placeholder: 'Ex.: 4k3/8/8/8/8/8/8/4K2R w - - 0 1' });
  const loadFen = e => {
    e.preventDefault();
    let fen = input.value.trim();
    const extra = fen.split(/\s+/).length;
    fen += ['', ' w - - 0 1', ' - - 0 1', ' - 0 1', ' 0 1', ' 1'][extra] ?? '';
    if (!validateFen(fen).ok) return toast('Essa posição não é válida. Confira o código FEN.');
    board.load(fen, 'match');
    toast('Posição carregada!');
  };
  // montada com os componentes do design system (css/ds.css)
  return h('div', { class: 'wrap free-page enter' },
    h('div', { class: 'free' }, board.el,
      h('div', { class: 'free-side stack' },
        abasTabuleiro('tabuleiro'),
        h('div', { class: 'page-header' }, h('div', {}, h('h1', {}, 'Tabuleiro livre'), h('p', {}, 'Monte posições movendo as peças livremente ou jogue com um colega no mesmo aparelho.'))),
        h('section', { class: 'panel stack sm' }, modo, dicaModo),
        h('section', { class: 'panel stack sm' }, h('h2', {}, 'Relógio de xadrez'), relogioVivo()),
        h('section', { class: 'panel' },
          h('label', { class: 'field' }, 'Escolha uma posição', select),
          h('div', { class: 'callout tip' }, h('strong', {}, 'Guerra dos Peões'), h('p', {}, 'Vence quem capturar mais peões ou eliminar todos os do adversário; +1 para o peão que chega à última fileira. O professor define quando a rodada termina.'))),
        h('form', { class: 'panel', onsubmit: loadFen },
          h('label', { class: 'field' }, 'Para o professor: carregar posição (FEN)', input),
          h('div', { class: 'cluster end' }, h('button', { class: 'btn petrol small', type: 'submit' }, 'Carregar'))))));
}
