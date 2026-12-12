// Aba Xeque-mate: mate em 1 e em 2 (partidas reais ou posições geradas) e os mates básicos
// a partir de posições fixas. Nos mates básicos o computador (Stockfish) defende com o rei preto
// (modo “Contra o computador”) ou quem resolve move as duas cores (modo “Mover as duas cores”).
// O motor também mostra a solução e defende no mate em 2.
import { telaCheia } from '../components/tela-cheia.js';
import { h, icon } from '../core/dom.js';
import { db } from '../core/supa.js';
import { Board } from '../components/board.js';
import { pieceName } from '../core/game.js';
import { motor, uci } from '../core/motor.js';
import { forcaMate, gerarMate, linha, uciOf } from '../gerador/mates.js';
import { mateLiberado } from '../core/planos.js';

// Posições fixas pedidas pela coordenação. Não alterar as casas.
export const CATS = [
  { id: 'mate1', nome: 'Mate em 1 (complementar)', n: 1 },
  { id: 'mate2', nome: 'Mate em 2 (complementar)', n: 2 },
  { id: 'escadinha', nome: 'Escadinha', fen: '8/8/8/8/4k3/8/4K3/RR6 w - - 0 1', casas: 'Apostila, p.4–5. Rei preto em e4. Brancas: rei em e2 e torres em a1 e b1.', dica: 'Ta3 bloqueia a 3ª fileira; Tb4+ empurra o rei. Alterne os degraus (Ta5+, Tb6+, Ta7+) até Tb8#. Torre ameaçada: afaste-a ao máximo na mesma fileira.' },
  { id: 'dama', nome: 'Mate com dama', fen: '8/8/8/8/4k3/8/4K3/Q7 w - - 0 1', casas: 'Apostila, p.5–6. Rei preto em e4. Brancas: rei em e2 e dama em a1.', dica: 'Da3 corta a fileira; traga o rei em “L”; reis em L e a sua vez: dama uma casa (tempo); oposição: xeque na fileira do rei. Regra de ouro: está em xeque? Tem casa? Cuidado com o afogamento!' },
  { id: 'torre', nome: 'Mate com torre', fen: '8/8/8/8/4k3/8/4K3/R7 w - - 0 1', casas: 'Apostila, p.6. Rei preto em e4. Brancas: rei em e2 e torre em a1.', dica: 'Ta3 corta a fileira; rei em “L”; tempo com a torre; na oposição, Ta5+. O mate é à distância, na borda (Ta8#).' },
];
const COR = { w: 'brancas', b: 'pretas' };
const PROF = 30; // profundidade que encontra o mate de rei e torre (cerca de 1 s)
const espera = ms => new Promise(r => setTimeout(r, ms));

// ids dos exercícios de partidas reais, embaralhados, para não repetir na mesma visita
const filas = {};
async function proximoReal(cat) {
  if (!filas[cat]?.length) {
    const ids = [];
    for (let offset = 0; ; offset += 1000) {
      const page = await db.select('mate_exercicios', { select: 'id', categoria: `eq.${cat}`, origem: 'eq.partida', order: 'id', limit: 1000, offset });
      ids.push(...page.map(r => r.id));
      if (page.length < 1000) break;
    }
    if (!ids.length) throw new Error('Ainda não há exercícios de partidas reais no banco. Use “Posições geradas”.');
    for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
    filas[cat] = ids;
  }
  const [row] = await db.select('mate_exercicios', { id: `eq.${filas[cat].pop()}` });
  return { fen: row.fen, solucao: row.solucao, origem: 'partida', fonte: row.fonte };
}

const registrar = (categoria, fen, origem, acertou, lances) =>
  db.insert('mate_tentativas', [{ categoria, fen, origem, acertou, lances }]).catch(() => { /* o registro é opcional */ });

export function xequeMateView({ cat = 'mate1' }) {
  const c = CATS.find(x => x.id === cat);
  if (!c) return null;
  let fonte = sessionStorage.getItem('xm-fonte') ?? 'partida';
  let modo = sessionStorage.getItem('xm-modo') ?? 'ia'; // mates básicos: 'ia' (o computador defende) ou 'duas'
  const contraIA = () => Boolean(c.fen) && modo === 'ia';
  let ex = null;          // exercício atual { fen, solucao, origem, fonte }
  let tok = 0;            // muda a cada reinício: respostas antigas do motor são ignoradas
  let lances = 0;         // lances do aluno
  let fase = 1;           // mate em 2: 1 = primeiro lance, 2 = lance do mate
  let registrado = false;

  const board = new Board({ mode: 'match', interact: 'move', coords: true, onMove: m => aoLance(m) });
  board.lock();
  const vivo = () => board.el.isConnected;

  const titulo = h('h2', { class: 'xm-goal' });
  const vez = h('span', { class: 'turn' });
  const origem = h('p', { class: 'xm-src' });
  const msg = h('p', { class: 'callout xm-msg', role: 'status', 'aria-live': 'polite' });
  // aviso do design system: informação, certo, errado ou aguardando
  const TOM = { info: '', ok: ' ok', bad: ' danger', wait: '' };
  const say = (kind, text) => {
    msg.className = `callout xm-msg${TOM[kind] ?? ''}`;
    msg.replaceChildren(...(kind === 'wait' ? [h('span', { class: 'spinner' }), ' '] : []), text);
  };
  const btnRetry = h('button', { class: 'btn plain small', type: 'button', onclick: () => recomecar() }, icon('reset'), 'Tentar de novo');
  const btnSol = h('button', { class: 'btn petrol small', type: 'button', onclick: () => solucao() }, icon('bulb'), 'Mostrar solução');
  const btnNext = h('button', { class: 'btn small', type: 'button', onclick: () => carregar() }, icon('next'), 'Próximo exercício');
  const busy = on => { [btnRetry, btnSol, btnNext].forEach(b => { b.disabled = on; }); };

  const atualizarVez = () => {
    const t = board.game.turn;
    vez.className = `turn ${t === 'b' ? 'b' : ''}`;
    vez.replaceChildren(h('i'), `Vez das ${COR[t]}`);
  };

  // ---------- início de cada exercício ----------
  async function carregar() {
    const t = ++tok;
    busy(true); board.lock(); board.arrows();
    say('wait', c.fen ? 'Montando a posição…' : fonte === 'partida' ? 'Buscando um exercício de partida real…' : 'Gerando uma posição nova e conferindo com o motor…');
    try {
      if (c.fen) ex = { fen: c.fen, solucao: [], origem: 'fixo' };
      else if (fonte === 'partida') ex = await proximoReal(c.id);
      else {
        const g = await gerarMate(c.n);
        if (!g) throw new Error('Não foi possível gerar uma posição agora. Tente de novo.');
        ex = { ...g, origem: 'gerado' };
      }
      if (t !== tok) return;
      board.load(ex.fen);
      board.orientation !== ex.fen.split(' ')[1] && board.flip();
      // mates básicos: contra o computador, o aluno move só as brancas; senão, move as duas cores
      board.o.side = c.fen ? (contraIA() ? 'w' : null) : ex.fen.split(' ')[1];
      const lado = COR[ex.fen.split(' ')[1]];
      if (c.fen) {
        titulo.textContent = `${lado[0].toUpperCase() + lado.slice(1)} jogam e dão xeque-mate`;
        origem.textContent = contraIA()
          ? `${c.casas} Você joga com as brancas; o computador defende com o rei preto, sempre fugindo do mate.`
          : `${c.casas} Você move as brancas e também o rei preto, procurando a melhor defesa.`;
      } else {
        titulo.textContent = `${lado[0].toUpperCase() + lado.slice(1)} jogam e dão mate em ${c.n}`;
        origem.replaceChildren(...(ex.origem === 'partida'
          ? ['Posição de uma partida real (base pública do Lichess). ', ex.fonte && h('a', { href: ex.fonte, target: '_blank', rel: 'noopener' }, 'Ver a partida')]
          : ['Posição gerada agora e conferida duas vezes: busca completa de lances e motor Stockfish.']).filter(Boolean));
      }
      iniciar();
    } catch (e) {
      if (t !== tok) return;
      say('bad', e.message);
      busy(false); btnRetry.disabled = btnSol.disabled = true;
    }
  }

  function iniciar() {
    tok++;
    board.reset(); board.arrows();
    lances = 0; fase = 1; registrado = false;
    atualizarVez();
    busy(false);
    board.lock(false);
    say('info', c.fen
      ? (contraIA() ? `Jogue com as brancas: o computador responde com o rei preto. ${c.dica}` : `Mova as brancas e depois o rei preto, um lance de cada vez. ${c.dica}`)
      : c.n === 1 ? 'Encontre o lance que dá xeque-mate.' : 'Encontre o primeiro lance: depois dele, qualquer defesa leva mate.');
  }
  const recomecar = () => { if (ex) iniciar(); };

  function fim(acertou, text) {
    board.lock();
    say(acertou ? 'ok' : 'bad', text);
    atualizarVez();
    if (!registrado) { registrado = true; registrar(c.id, ex.fen, ex.origem, acertou, lances); }
  }

  // ---------- lances do aluno ----------
  async function aoLance(m) {
    const t = tok;
    lances++;
    board.lock();
    atualizarVez();
    const st = board.game.status();
    if (st === 'mate') return fim(true, c.fen ? `Xeque-mate em ${lances} lances! Muito bem.` : 'Xeque-mate! Resposta certa.');
    if (st === 'stalemate') return fim(false, 'Afogamento! O rei adversário não está em xeque e não tem lances: empate. Tente de novo.');
    if (c.n === 1) return fim(false, 'Esse lance não dá xeque-mate. Tente de novo ou veja a solução.');
    if (c.n === 2) {
      if (fase === 2) return fim(false, 'Ainda não é mate. Tente de novo ou veja a solução.');
      const antes = board.game.history.at(-1).fen;
      if (!forcaMate(antes, m, 2)) return fim(false, 'Esse lance não força o mate em 2: o adversário consegue se defender. Tente de novo.');
      say('wait', 'Bom lance! O computador escolhe a defesa…');
      const r = await motor.analisar(board.game.fen, { depth: 8 });
      if (t !== tok || !vivo()) return;
      board.play(...Object.values(uci(r.best)));
      fase = 2;
      atualizarVez();
      board.lock(false);
      return say('info', 'Agora dê o xeque-mate!');
    }
    // posições fixas: quem resolve move as duas cores; o computador não responde
    if (m.color === 'b') lances--; // só contam os lances das brancas
    // sem material para dar mate (a peça foi capturada): fim do exercício
    if (st === 'draw') return fim(false, `O rei preto capturou ${m.captured === 'q' ? 'a dama' : 'a torre'}. Sem ela, não há mais mate. Tente de novo ou veja a solução.`);
    if (lances >= 50) return fim(false, 'Passaram 50 lances sem mate: pela regra dos 50 lances, é empate. Tente de novo.');
    if (contraIA() && m.color === 'w') return defesaIA(t, st);
    board.lock(false);
    if (m.color === 'w') {
      say('info', st === 'check' ? 'Xeque! Agora mova o rei preto para sair do xeque.' : 'Agora mova o rei preto: procure a melhor defesa.');
    } else {
      say('info', m.captured ? `O rei preto capturou uma ${pieceName(m.captured)}, mas ainda dá mate com a outra. Vez das brancas.` : `Vez das brancas (${lances} ${lances === 1 ? 'lance' : 'lances'} até agora).`);
    }
  }

  // ---------- mates básicos contra o computador: o rei preto escolhe a melhor defesa ----------
  async function defesaIA(t, st) {
    say('wait', st === 'check' ? 'Xeque! O computador procura uma fuga para o rei preto…' : 'O computador procura a melhor defesa…');
    await espera(350);
    const r = await motor.analisar(board.game.fen, { depth: 14 });
    if (t !== tok || !vivo() || !r.best) return;
    const { from, to, promotion } = uci(r.best);
    const mv = board.play(from, to, promotion);
    board.arrows([[from, to]]);
    atualizarVez();
    if (board.game.status() === 'draw') return fim(false, `O rei preto capturou ${mv?.captured === 'q' ? 'a dama' : 'a torre'}. Sem ela, não há mais mate. Tente de novo ou veja a solução.`);
    board.lock(false);
    say('info', mv?.captured
      ? `O rei preto capturou uma ${pieceName(mv.captured)}, mas ainda dá mate com a outra. Sua vez.`
      : `O rei preto foi para ${to}. Sua vez (${lances} ${lances === 1 ? 'lance' : 'lances'} até agora).`);
  }

  // ---------- solução ----------
  async function solucao() {
    if (!ex) return;
    const t = ++tok;
    board.reset(); board.arrows(); board.lock();
    btnSol.disabled = btnNext.disabled = true;
    atualizarVez();
    let seq = ex.solucao;
    if (!c.fen && (!seq?.length || seq.length < 2 * c.n - 1)) {
      say('wait', 'Calculando a solução…');
      seq = (await motor.analisar(ex.fen, { depth: 10 })).pv.slice(0, 2 * c.n - 1);
    }
    if (c.fen) say('wait', 'O computador mostra o caminho mais curto…');
    const feitos = [];
    for (let i = 0; i < (c.fen ? 120 : seq.length); i++) {
      let u = seq[i];
      if (c.fen) {
        if (board.game.status() === 'mate') break;
        u = (await motor.analisar(board.game.fen, { depth: PROF })).best;
      }
      if (t !== tok || !vivo() || !u) return;
      if (i) await espera(c.fen ? 450 : 900); else await espera(300);
      if (t !== tok || !vivo()) return;
      const { from, to, promotion } = uci(u);
      board.play(from, to, promotion);
      board.arrows([[from, to]]);
      feitos.push(u);
      atualizarVez();
    }
    btnSol.disabled = btnNext.disabled = false;
    say('info', `Solução: ${linha(ex.fen, feitos)}`);
  }

  // ---------- montagem ----------
  const fontes = !c.fen && h('div', { class: 'segmented', role: 'group', 'aria-label': 'Origem das posições' },
    [['partida', 'Partidas reais'], ['gerado', 'Posições geradas']].map(([id, label]) =>
      h('button', { type: 'button', 'aria-pressed': String(fonte === id), onclick: e => {
        fonte = id; sessionStorage.setItem('xm-fonte', id);
        e.currentTarget.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
        carregar();
      } }, label)));

  // mates básicos: jogar contra o computador ou mover as duas cores
  const modos = c.fen && h('div', { class: 'segmented', role: 'group', 'aria-label': 'Quem move o rei preto' },
    [['ia', 'Contra o computador'], ['duas', 'Mover as duas cores']].map(([id, label]) =>
      h('button', { type: 'button', 'aria-pressed': String(modo === id), onclick: e => {
        modo = id; sessionStorage.setItem('xm-modo', id);
        e.currentTarget.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
        carregar();
      } }, label)));

  // categorias em dois grupos: mates básicos da apostila e complementares
  const grupo = (rotulo, ids) => h('div', { class: 'stack sm' },
    h('span', { class: 'muted small' }, rotulo),
    h('div', { class: 'cluster' }, CATS.filter(x => ids.includes(x.id)).map(x =>
      h('a', { class: 'tool', href: `#/xeque-mate/${x.id}`, 'aria-current': x.id === c.id ? 'page' : null, 'aria-pressed': String(x.id === c.id) }, !mateLiberado(x.id) && icon('lock'), x.nome.replace(' (complementar)', '')))));

  // na tela cheia vão só os botões do exercício (tela limpa); textos ficam na página
  const botoes = h('div', { class: 'cluster', style: '--gap: var(--sp-2)' }, btnRetry, btnSol, !c.fen && btnNext);
  const painel = h('section', { class: 'panel' }, h('div', { class: 'stack sm' }, titulo, vez), origem, msg, botoes);
  const barra = h('div', { class: 'board-tools free-barra' });
  const cheia = telaCheia(h('div', { class: 'free-tab' }, board.el, barra), { levar: [botoes] });
  barra.append(cheia.botao);
  // montada com os componentes do design system (css/ds.css)
  const el = h('div', { class: 'wrap free-page enter' },
    h('div', { class: 'free' }, cheia.palco,
      h('div', { class: 'free-side stack' },
        h('a', { class: 'back', href: '#/pratique' }, icon('back'), 'Pratique Xadrez'),
        h('div', { class: 'page-header' }, h('div', {}, h('h1', {}, 'Xeque-mate'), h('p', {}, 'Mates em 1 e em 2 e os mates básicos, com o computador defendendo. Os lances são conferidos na hora.'))),
        h('nav', { class: 'panel', 'aria-label': 'Categorias' },
          grupo('Mates básicos (apostila)', ['escadinha', 'dama', 'torre']),
          grupo('Complementar', ['mate1', 'mate2']),
          fontes, modos),
        painel)));
  carregar();
  return el;
}
