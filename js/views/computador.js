// Jogar contra o computador (motor Stockfish), com escolha de cor e de nível.
import { h, icon } from '../core/dom.js';
import { db } from '../core/supa.js';
import { START } from '../core/game.js';
import { Board } from '../components/board.js';
import { openDialog } from '../components/ui.js';
import { telaCheia } from '../components/tela-cheia.js';
import { abasTabuleiro } from '../components/abas.js';
import { motor, uci } from '../core/motor.js';
import { sanPt } from '../gerador/mates.js';
import { conta } from '../core/conta.js';
import { nivelLiberado, etiquetaPlano } from '../core/planos.js';

const NIVEIS = [
  { id: 0, nome: 'Iniciante', ms: 150 },
  { id: 4, nome: 'Fácil', ms: 300 },
  { id: 9, nome: 'Médio', ms: 500 },
  { id: 15, nome: 'Difícil', ms: 800 },
  { id: 20, nome: 'Máximo', ms: 1200 },
];
const COR = { w: 'brancas', b: 'pretas' };

export function computadorView() {
  let cor = sessionStorage.getItem('ia-cor') ?? 'w';
  // no Gratuito, só os níveis mais fáceis
  const niveis = NIVEIS.filter(n => nivelLiberado(n.id));
  let nivel = niveis.find(n => String(n.id) === sessionStorage.getItem('ia-nivel')) ?? NIVEIS[1];
  let tok = 0;
  let ativa = false;      // partida em andamento
  let salva = false;

  const board = new Board({ fen: START, mode: 'match', interact: 'move', onMove: m => aoLance(m) });
  board.lock();
  const vivo = () => board.el.isConnected;
  const chess = () => board.game.chess;

  const status = h('p', { class: 'callout xm-msg', role: 'status', 'aria-live': 'polite' }, 'Escolha a cor e o nível e clique em “Começar partida”.');
  const TOM = { info: '', ok: ' ok', bad: ' danger', wait: '' };
  const say = (kind, text) => {
    status.dataset.kind = kind;
    status.className = `callout xm-msg${TOM[kind] ?? ''}`;
    status.replaceChildren(...(kind === 'wait' ? [h('span', { class: 'spinner', 'aria-hidden': 'true' }), ' '] : []), text);
  };
  const lista = h('ol', { class: 'ia-moves', 'aria-label': 'Lances da partida' });
  const listaBox = h('div', { class: 'ia-moves-box' }, lista);

  const grupo = (rotulo, itens, atual, escolher) => h('div', { class: 'field' }, h('span', {}, rotulo),
    h('div', { class: 'cluster', role: 'group', 'aria-label': rotulo }, itens.map(([valor, texto]) =>
      h('button', { class: 'tool', type: 'button', 'aria-pressed': String(valor === atual()), onclick: e => {
        escolher(valor);
        e.currentTarget.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
      } }, texto))));
  const config = h('section', { class: 'panel', 'aria-label': 'Configurar partida' },
    grupo('Você joga com', [['w', 'Brancas'], ['b', 'Pretas']], () => cor, v => { cor = v; sessionStorage.setItem('ia-cor', v); }),
    grupo('Nível do computador', niveis.map(n => [n.id, n.nome]), () => nivel.id, v => { nivel = NIVEIS.find(n => n.id === v); sessionStorage.setItem('ia-nivel', v); }),
    niveis.length < NIVEIS.length && h('p', { class: 'muted small cluster' }, `Níveis ${NIVEIS.filter(n => !nivelLiberado(n.id)).map(n => n.nome).join(', ').replace(/, (?=[^,]*$)/, ' e ')}: `, etiquetaPlano('essencial')));

  const btnStart = h('button', { class: 'btn small', type: 'button', onclick: () => comecar() }, icon('next'), 'Começar partida');
  const btnRestart = h('button', { class: 'btn plain small', type: 'button', onclick: () => comecar() }, icon('reset'), 'Reiniciar');
  const btnEnd = h('button', { class: 'btn plain small danger-text', type: 'button', onclick: () => encerrar() }, icon('stop'), 'Encerrar partida');
  const btnNew = h('button', { class: 'btn petrol small', type: 'button', onclick: () => configurar() }, icon('gear'), 'Nova partida');
  const acoes = h('div', { class: 'cluster' });

  const mostrarAcoes = () => acoes.replaceChildren(...(ativa ? [btnRestart, btnEnd] : config.hidden ? [btnRestart, btnNew] : [btnStart]));

  function configurar() {
    tok++;
    ativa = false;
    config.hidden = false;
    board.lock();
    say('info', 'Escolha a cor e o nível e clique em “Começar partida”.');
    mostrarAcoes();
  }

  function desenharLista() {
    const hist = chess().history({ verbose: true });
    const linhas = [];
    for (let i = 0; i < hist.length; i += 2) {
      linhas.push(h('li', {}, h('b', {}, `${i / 2 + 1}.`), h('span', {}, sanPt(hist[i].san)), h('span', {}, hist[i + 1] ? sanPt(hist[i + 1].san) : '')));
    }
    lista.replaceChildren(...linhas);
    listaBox.scrollTop = listaBox.scrollHeight;
  }

  function comecar() {
    const t = ++tok;
    config.hidden = true;
    ativa = true;
    salva = false;
    board.load(START);
    if (board.orientation !== cor) board.flip();
    board.o.side = cor;
    desenharLista();
    mostrarAcoes();
    if (cor === 'b') vezDoComputador(t);
    else { board.lock(false); say('info', `Você joga com as brancas, nível ${nivel.nome}. Sua vez!`); }
  }

  /** Confere o fim da partida. Devolve o resultado ou null. */
  function terminou() {
    const c = chess();
    if (c.isCheckmate()) return { res: c.turn() === 'w' ? '0-1' : '1-0', txt: `Xeque-mate! Vitória das ${c.turn() === 'w' ? 'pretas' : 'brancas'}.` };
    if (c.isStalemate()) return { res: '1/2-1/2', txt: 'Afogamento! A partida termina empatada.' };
    if (c.isInsufficientMaterial()) return { res: '1/2-1/2', txt: 'Empate: não há peças suficientes para dar mate.' };
    if (c.isThreefoldRepetition()) return { res: '1/2-1/2', txt: 'Empate por repetição: a mesma posição apareceu três vezes.' };
    if (c.isDrawByFiftyMoves()) return { res: '1/2-1/2', txt: 'Empate pela regra dos 50 lances.' };
    return null;
  }

  function finalizar(res, txt) {
    tok++;
    ativa = false;
    board.lock();
    const ganhou = (res === '1-0' && cor === 'w') || (res === '0-1' && cor === 'b');
    say(ganhou ? 'ok' : res === '1/2-1/2' ? 'info' : 'bad', txt);
    mostrarAcoes();
    salvar(res);
  }

  function salvar(resultado) {
    if (salva || !chess().history().length) return;
    salva = true;
    const c = chess();
    const eu = conta.profile?.username ?? 'Professor';
    const ia = `Computador (${nivel.nome})`;
    c.setHeader('Event', 'Reino do Xadrez');
    c.setHeader('Date', new Date().toISOString().slice(0, 10).replace(/-/g, '.'));
    c.setHeader('White', cor === 'w' ? eu : ia);
    c.setHeader('Black', cor === 'b' ? eu : ia);
    c.setHeader('Result', resultado);
    db.insert('partidas', [{ tipo: 'ia', cor_professor: cor, nivel: nivel.id, pgn: c.pgn(), resultado, terminada_em: new Date().toISOString() }])
      .catch(() => say('bad', `${status.textContent} (Não foi possível guardar a partida no histórico.)`));
  }

  async function vezDoComputador(t) {
    board.lock();
    say('wait', 'O computador está pensando…');
    try {
      const r = await motor.jogar(board.game.fen, { nivel: nivel.id, movetime: nivel.ms });
      if (t !== tok || !vivo()) return;
      const { from, to, promotion } = uci(r.best);
      board.play(from, to, promotion);
      desenharLista();
      const fim = terminou();
      if (fim) return finalizar(fim.res, fim.txt);
      board.lock(false);
      say('info', chess().isCheck() ? 'Xeque! Proteja o seu rei.' : 'Sua vez!');
    } catch (e) {
      if (t !== tok) return;
      say('bad', e.message);
      ativa = false; mostrarAcoes();
    }
  }

  function aoLance() {
    if (!ativa) return;
    desenharLista();
    const fim = terminou();
    if (fim) return finalizar(fim.res, fim.txt);
    vezDoComputador(tok);
  }

  function encerrar() {
    if (!ativa) return;
    openDialog(close => h('div', { class: 'dialog-body' },
      h('h2', {}, 'Encerrar a partida?'),
      h('p', {}, 'A partida termina agora e conta como desistência sua.'),
      h('div', { class: 'dialog-actions' },
        h('button', { class: 'btn plain small', type: 'button', onclick: close }, 'Continuar jogando'),
        h('button', { class: 'btn small danger', type: 'button', onclick: () => { close(); finalizar(cor === 'w' ? '0-1' : '1-0', `Partida encerrada: você desistiu com as ${COR[cor]}.`); } }, 'Encerrar'))));
  }

  mostrarAcoes();
  motor.preparar().catch(e => say('bad', e.message));
  const barra = h('div', { class: 'board-tools free-barra' });
  const cheia = telaCheia(h('div', { class: 'free-tab' }, board.el, barra), { levar: [status, acoes] });
  barra.append(cheia.botao);
  return h('div', { class: 'wrap free-page enter' },
    h('div', { class: 'free' }, cheia.palco,
      h('div', { class: 'free-side stack' },
        abasTabuleiro('tabuleiro/computador'),
        h('div', { class: 'page-header' }, h('div', {}, h('h1', {}, 'Jogar contra o computador'), h('p', {}, 'O computador usa o motor Stockfish. Escolha a sua cor e o nível de dificuldade.'))),
        config,
        h('section', { class: 'panel' }, status, acoes,
          h('div', { class: 'section-head' }, h('h2', {}, 'Lances')), listaBox))));
}
