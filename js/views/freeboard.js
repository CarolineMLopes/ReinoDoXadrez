// Tabuleiro livre: partida a dois e posições montadas para a aula.
// As posições seguem a apostila oficial (Guerra dos Peões e mates básicos).
import { h, icon } from '../core/dom.js';
import { START, mapFromFen, pieceLabel } from '../core/game.js';
import { pieceEl } from '../components/pieces.js';
import { validateFen } from '../../vendor/chess.js';
import { Board } from '../components/board.js';
import { toast } from '../components/ui.js';
import { abasTabuleiro } from '../components/abas.js';
import { GUERRA, MATES } from '../content/oficial/licoes.js';

// [nome, fen, modo]: 'guerra' para a Guerra dos Peões: não precisa de rei e brancas e pretas jogam alternadamente
const PRESETS = [
  ['Partida completa', START, 'match'],
  ['Guerra dos Peões: só peões (apostila, p.3)', `${GUERRA.peoes} w - - 0 1`, 'guerra'],
  ['Guerra dos Peões: peões + torres', `${GUERRA.torres} w - - 0 1`, 'guerra'],
  ['Guerra dos Peões: peões + bispos', `${GUERRA.bispos} w - - 0 1`, 'guerra'],
  ['Guerra dos Peões: peões + dama', `${GUERRA.dama} w - - 0 1`, 'guerra'],
  ['Guerra dos Peões: peões + cavalos', `${GUERRA.cavalos} w - - 0 1`, 'guerra'],
  ['Guerra dos Peões: peões + rei', `${GUERRA.rei} w - - 0 1`, 'match'],
  ['Mate escadinha (apostila, p.4)', MATES.escadinha, 'match'],
  ['Mate com dama (apostila, p.5)', MATES.dama, 'match'],
  ['Mate com torre (apostila, p.6)', MATES.torre, 'match'],
];

export function freeBoardView() {
  let pronto = false; // o tabuleiro chama onSync já no construtor, antes do banco existir
  // movimento livre (padrão): o professor move as duas cores para qualquer casa, sem vez
  let livre = localStorage.getItem('tl-livre') !== '0';
  const board = new Board({ fen: START, mode: 'match', interact: 'move', showStatus: true, free: livre, controls: ['undo', 'reset', 'flip'],
    onSync: () => pronto && pintarBanco(), onArmado: () => pintarBanco() });

  // ---------- peças fora do tabuleiro: as que saíram desde que a posição foi carregada ----------
  const ORDEM = ['Q', 'R', 'B', 'N', 'P', 'K'];
  const contar = fen => { const n = {}; for (const c of Object.values(mapFromFen(fen))) { const code = (c === c.toUpperCase() ? 'w' : 'b') + c.toUpperCase(); n[code] = (n[code] ?? 0) + 1; } return n; };
  const banco = h('div', { class: 'free-banco', role: 'group', 'aria-label': 'Peças fora do tabuleiro' });
  const bancoDica = h('p', { class: 'free-banco-dica', 'aria-live': 'polite' });
  function pintarBanco() {
    const antes = contar(board.game.startFen), agora = contar(board.game.fen);
    const fora = ['w', 'b'].flatMap(cor => ORDEM.map(t => cor + t)).map(code => [code, (antes[code] ?? 0) - (agora[code] ?? 0)]).filter(([, n]) => n > 0);
    banco.replaceChildren(...(fora.length ? fora.map(([code, n]) => h('button', {
      type: 'button', class: 'free-peca', 'aria-pressed': String(board.armado === code),
      'aria-label': `${pieceLabel({ color: code[0], type: code[1].toLowerCase() })}${n > 1 ? `, ${n} fora` : ''}: pôr no tabuleiro`,
      onclick: () => { board.armar(board.armado === code ? null : code); pintarBanco(); },
    }, pieceEl(code), n > 1 && h('small', {}, `×${n}`))) : [h('span', { class: 'free-banco-vazio' }, 'Nenhuma peça fora do tabuleiro.')]));
    bancoDica.textContent = board.armado ? 'Agora toque na casa onde a peça vai entrar.' : fora.length ? 'Toque numa peça e depois na casa para devolvê-la ao tabuleiro.' : '';
  }

  // ---------- tela cheia: tabuleiro grande, com as peças de fora logo abaixo ----------
  const sair = h('button', { class: 'btn small free-sair', type: 'button', onclick: () => telaCheia(false) }, icon('close'), 'Sair da tela cheia');
  const palco = h('div', { class: 'free-palco' }, board.el, h('div', { class: 'free-banco-box' }, banco, bancoDica), sair);
  // na tela cheia o palco vai para o <body>: a página tem animação de entrada (transform), que prenderia o position: fixed
  const lugar = document.createComment('palco');
  function telaCheia(on) {
    if (on && !palco.classList.contains('cheia')) { palco.replaceWith(lugar); document.body.append(palco); }
    if (!on && palco.classList.contains('cheia')) { if (lugar.isConnected) lugar.replaceWith(palco); else palco.remove(); }
    palco.classList.toggle('cheia', on);
    document.body.classList.toggle('free-cheia', on);
    if (on) palco.requestFullscreen?.().catch(() => {});
    else if (document.fullscreenElement) document.exitFullscreen();
  }
  const aoMudar = () => { if (!document.fullscreenElement && palco.classList.contains('cheia')) telaCheia(false); };
  document.addEventListener('fullscreenchange', aoMudar);
  // trocou de página com a tela cheia aberta: fecha
  window.addEventListener('hashchange', () => telaCheia(false), { once: true });
  const cheiaBtn = h('button', { class: 'btn small', type: 'button', onclick: () => telaCheia(true) }, icon('full'), 'Tela cheia');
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
  pronto = true;
  pintarBanco();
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
    h('div', { class: 'free' }, palco,
      h('div', { class: 'free-side stack' },
        abasTabuleiro('tabuleiro'),
        h('div', { class: 'page-header' }, h('div', {}, h('h1', {}, 'Tabuleiro livre'), h('p', {}, 'Monte posições movendo as peças livremente ou jogue com um colega no mesmo aparelho.')),
          h('div', { class: 'cluster' }, cheiaBtn)),
        h('section', { class: 'panel stack sm' }, modo, dicaModo),
        h('section', { class: 'panel' },
          h('label', { class: 'field' }, 'Escolha uma posição', select),
          h('div', { class: 'callout tip' }, h('strong', {}, 'Guerra dos Peões'), h('p', {}, 'Vence quem capturar mais peões ou eliminar todos os do adversário; +1 para o peão que chega à última fileira. O professor define quando a rodada termina.'))),
        h('form', { class: 'panel', onsubmit: loadFen },
          h('label', { class: 'field' }, 'Para o professor: carregar posição (FEN)', input),
          h('div', { class: 'cluster end' }, h('button', { class: 'btn petrol small', type: 'submit' }, 'Carregar'))))));
}
