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
import { inline } from '../components/praticar.js';

// acertos de cada mate, guardados neste aparelho (só para a turma ver o avanço)
const KEY_ACERTOS = 'reino-xadrez-xm-acertos';
const lerAcertos = () => { try { return JSON.parse(localStorage.getItem(KEY_ACERTOS)) ?? {}; } catch { return {}; } };
const somarAcerto = cat => { const a = lerAcertos(); a[cat] = (a[cat] ?? 0) + 1; try { localStorage.setItem(KEY_ACERTOS, JSON.stringify(a)); } catch { /* modo privado */ } return a[cat]; };

// Posições fixas pedidas pela coordenação. Não alterar as casas.
// intro: o que é, em linguagem de criança (vira o subtítulo da página).
// passos: o método da apostila em frases curtas, com as mesmas palavras dela (“corta”, “L”,
// “tempo”, “oposição”). apostila: [seção, nome]. Sem seta do primeiro lance: o aluno descobre como começar.
export const CATS = [
  { id: 'mate1', nome: 'Mate em 1 (complementar)', n: 1, apostila: ['mate1', 'Mate em 1'],
    intro: 'Um lance só: procure o xeque que deixa o rei sem nenhuma casa para fugir.',
    passos: ['**Olhe primeiro os xeques:** todo mate começa com um xeque.', '**Para cada xeque, pergunte:** o rei pode fugir? Alguém pode capturar a peça? Dá para colocar uma peça na frente?', '**Se a resposta for não para as três,** é xeque-mate.'] },
  { id: 'mate2', nome: 'Mate em 2 (complementar)', n: 2, apostila: ['mate2', 'Mate em 2'],
    intro: 'Dois lances seus: o primeiro prepara, o segundo dá o mate, seja qual for a defesa.',
    passos: ['**Procure o mate que quase funciona:** o que está faltando? Uma casa de fuga? Uma peça no caminho?', '**O primeiro lance resolve isso:** muitas vezes é um xeque ou um lance que tira a última casa do rei.', '**Confira a defesa:** depois do seu lance, o computador escolhe a melhor resposta. Aí é a sua vez de dar o mate.'] },
  { id: 'escadinha', nome: 'Escadinha', fen: '8/8/8/8/4k3/8/4K3/RR6 w - - 0 1', apostila: ['escadinha', 'Mate escadinha'],
    casas: 'Rei preto em e4. Brancas: rei em e2 e torres em a1 e b1.',
    intro: 'As duas torres sobem como uma escada: uma fecha a fileira e a outra dá xeque. O rei preto é empurrado até a borda.',
    passos: ['**Feche a porta:** leve uma torre para a fileira de baixo do rei preto.', '**Xeque com a outra torre** na fileira do rei (Tb4+): ele tem que subir.', '**Suba um degrau de cada vez,** alternando as torres (Ta5+, Tb6+, Ta7+).', '**Último degrau:** o xeque na 8ª fileira é mate (Tb8#).', '**Torre ameaçada?** Leve-a para longe, na mesma fileira.'] },
  { id: 'dama', nome: 'Mate com dama', fen: '8/8/8/8/4k3/8/4K3/Q7 w - - 0 1', apostila: ['mdama', 'Mate com dama'],
    casas: 'Rei preto em e4. Brancas: rei em e2 e dama em a1.',
    intro: 'A dama sozinha não basta: ela fecha o caminho e o seu rei vem ajudar. Juntos, empurram o rei preto até a borda.',
    passos: ['**Corte a fileira:** a dama fica na fileira de baixo do rei preto.', '**Traga o seu rei** até ficar em “L” com o rei preto, como o pulo do cavalo.', '**Reis em “L” e é a sua vez?** Mexa a dama uma casa só. Esse lance de espera é o “tempo”.', '**Reis frente a frente (oposição)?** Xeque com a dama na fileira do rei preto: ele sobe.', '**Antes do último lance, pergunte:** está em xeque? Tem casa para fugir? Sem xeque e sem casa é **afogamento**, e a partida empata.'] },
  { id: 'torre', nome: 'Mate com torre', fen: '8/8/8/8/4k3/8/4K3/R7 w - - 0 1', apostila: ['mtorre', 'Mate com torre'],
    casas: 'Rei preto em e4. Brancas: rei em e2 e torre em a1.',
    intro: 'É o mesmo jeito do mate com dama, agora com uma torre. Ela não anda na diagonal: cuide para o rei preto não capturá-la.',
    passos: ['**Corte a fileira:** a torre fica na fileira de baixo do rei preto.', '**Traga o seu rei** até ficar em “L” com o rei preto.', '**Reis em “L” e é a sua vez?** Mexa a torre para o lado, na mesma fileira. Esse lance de espera é o “tempo”.', '**Reis frente a frente (oposição)?** Xeque com a torre na fileira do rei preto (Ta5+): ele sobe.', '**O mate é de longe,** na borda, com os reis frente a frente (por exemplo, Ta8#).'] },
];
const COR = { w: 'brancas', b: 'pretas' };
const PROF = 30; // profundidade que encontra o mate de rei e torre (cerca de 1 s)
const DEFESA = 22; // profundidade da defesa do rei preto nos mates básicos (nível difícil), com até 1,5 s por lance

/**
 * Nível difícil: o rei preto faz o caminho mais longo até o mate.
 * Entre as respostas avaliadas, fica com a que não leva mate (ou leva mais tarde);
 * no empate de nota, a que deixa o rei mais perto do centro, longe da borda.
 */
function defesaMaisLonga(linhas) {
  if (!linhas.length) return null;
  const centro = m => { const f = m.charCodeAt(2) - 97, r = Number(m[3]) - 1; return Math.max(Math.abs(f - 3.5), Math.abs(r - 3.5)); };
  const nota = l => (l.mate == null ? 1e6 + (l.cp ?? 0) : l.mate < 0 ? -l.mate * 1000 : 2e6);
  return [...linhas].sort((a, b) => nota(b) - nota(a) || centro(a.move) - centro(b.move))[0].move;
}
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
  const acertos = h('p', { class: 'xm-acertos muted small', 'aria-live': 'polite' });
  const mostrarAcertos = n => { acertos.textContent = n ? `${n} ${n === 1 ? 'acerto' : 'acertos'} neste aparelho` : 'Nenhum acerto ainda neste aparelho'; };
  mostrarAcertos(lerAcertos()[c.id] ?? 0);
  const linkApostila = h('a', { class: 'xm-apostila', href: `#/apostila/${c.apostila[0]}` }, icon('book'), `Ler na apostila: ${c.apostila[1]}`);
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
        origem.textContent = `Posição da apostila. ${c.casas}`;
      } else {
        titulo.textContent = `${lado[0].toUpperCase() + lado.slice(1)} jogam e dão mate em ${c.n}`;
        origem.replaceChildren(...(ex.origem === 'partida'
          ? ['Posição de uma partida real. ', ex.fonte && h('a', { href: ex.fonte, target: '_blank', rel: 'noopener' }, 'Ver esta partida no Lichess')]
          : ['Posição criada agora pelo site e conferida por um programa de xadrez: o mate funciona.']).filter(Boolean));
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
      ? (contraIA() ? 'Você joga com as brancas; o computador defende com o rei preto, sempre pelo caminho mais longo até o mate. Qual é o seu primeiro lance?' : 'Mova as brancas e depois o rei preto, um lance de cada vez, procurando a melhor defesa. Qual é o seu primeiro lance?')
      : c.n === 1 ? 'Encontre o lance que dá xeque-mate.' : 'Encontre o primeiro lance: depois dele, qualquer defesa leva mate.');
  }
  const recomecar = () => { if (ex) iniciar(); };

  function fim(acertou, text) {
    board.lock();
    say(acertou ? 'ok' : 'bad', text);
    atualizarVez();
    if (!registrado) { registrado = true; registrar(c.id, ex.fen, ex.origem, acertou, lances); if (acertou) mostrarAcertos(somarAcerto(c.id)); }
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
    const best = defesaMaisLonga(await motor.analisarTodos(board.game.fen, { depth: DEFESA, movetime: 1500 }));
    if (t !== tok || !vivo() || !best) return;
    const { from, to, promotion } = uci(best);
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
  const NOTA_FONTE = { partida: 'Partidas reais: posições tiradas de jogos de verdade.', gerado: 'Posições geradas: criadas agora pelo site e conferidas por um programa de xadrez.' };
  const notaFonte = !c.fen && h('p', { class: 'muted small xm-nota' }, NOTA_FONTE[fonte] ?? '');
  const fontes = !c.fen && h('div', { class: 'segmented', role: 'group', 'aria-label': 'Origem das posições' },
    [['partida', 'Partidas reais'], ['gerado', 'Posições geradas']].map(([id, label]) =>
      h('button', { type: 'button', 'aria-pressed': String(fonte === id), onclick: e => {
        fonte = id; sessionStorage.setItem('xm-fonte', id); notaFonte.textContent = NOTA_FONTE[id];
        e.currentTarget.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
        carregar();
      } }, label)));

  // mates básicos: jogar contra o computador ou mover as duas cores
  const modos = c.fen && h('div', { class: 'segmented', role: 'group', 'aria-label': 'Quem move o rei preto' },
    [['ia', 'Contra o computador'], ['duas', 'Jogar sozinho']].map(([id, label]) =>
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
  const painel = h('section', { class: 'panel' }, h('div', { class: 'stack sm' }, titulo, vez), origem, msg, botoes, acertos);
  // como fazer: os passos da apostila, numerados, e o link para ler a explicação inteira
  const comoFazer = h('section', { class: 'panel stack sm xm-passos' },
    h('h2', {}, 'Como fazer'),
    h('ol', { class: 'xm-lista' }, c.passos.map(p => h('li', {}, ...inline(p)))),
    linkApostila);
  const barra = h('div', { class: 'board-tools free-barra' });
  const cheia = telaCheia(h('div', { class: 'free-tab' }, board.el, barra), { levar: [botoes] });
  barra.append(cheia.botao);
  // montada com os componentes do design system (css/ds.css)
  const el = h('div', { class: 'wrap free-page enter' },
    h('div', { class: 'free' }, cheia.palco,
      h('div', { class: 'free-side stack' },
        h('a', { class: 'back', href: '#/pratique' }, icon('back'), 'Pratique Xadrez'),
        h('div', { class: 'page-header' }, h('div', {}, h('p', { class: 'eyebrow' }, 'Xeque-mate'), h('h1', {}, c.nome.replace(' (complementar)', '')), h('p', {}, c.intro))),
        h('nav', { class: 'panel', 'aria-label': 'Categorias' },
          grupo('Mates básicos (apostila)', ['escadinha', 'dama', 'torre']),
          grupo('Complementar', ['mate1', 'mate2']),
          fontes, notaFonte, modos),
        painel, comoFazer)));
  carregar();
  return el;
}
