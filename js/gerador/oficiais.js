// Geradores dos temas acrescentados pela apostila oficial: conduta, montagem inicial,
// Guerra dos Peões e ganho de material. Cada um tem três níveis (fácil, médio, difícil).
import { START, SQUARES, pieceName } from '../core/game.js';
import { scatter, fenOf, attempt, art, cap, row } from './sorteio.js';
import { quiz } from './basicos.js';

const R = (c, list) => c.rng.pick(list);
const bank = list => c => { const [title, right, wrong, hint, explain] = R(c, list); return quiz(c, { title, options: [right, ...wrong.map(w => [w, explain])], hint, explain }); };

// ---------- conduta (p.1–2) ----------
const conduta = [
  bank([
    ['Tocou de propósito numa peça sua. E agora?', 'Tem de jogar com ela', ['Pode jogar outra', 'Devolve e passa a vez'], 'Peça tocada…', 'Peça tocada, peça mexida.'],
    ['Quem começa a partida?', 'As brancas', ['As pretas', 'Quem ganhar no sorteio'], 'Frase 6 da sala.', 'As brancas começam.'],
    ['O que se deseja ao colega antes de começar?', '“Bom jogo”', ['“Boa sorte”', 'Nada'], 'Cumprimente o colega.', 'Aperto de mão e “bom jogo”.'],
  ]),
  bank([
    ['Quer arrumar uma peça torta na casa. O que fazer?', 'Na sua vez, dizer “com licença” antes de tocar', ['Arrumar a qualquer momento', 'Pedir ao adversário'], 'J’adoube.', 'Diga “com licença” antes de tocar, e só na sua vez.'],
    ['Tocou numa peça do adversário que pode capturar. E agora?', 'É obrigado a capturá-la', ['Pode desistir', 'Joga outra peça'], 'Regra 2 de conduta.', 'Tocar na peça adversária obriga a capturá-la, se for legal.'],
    ['Com quantas mãos se mexem as peças e o relógio?', 'Uma só', ['Duas', 'Uma para cada'], 'A outra fica fora da mesa.', 'Uma única mão, inclusive para o relógio.'],
    ['Esbarrou sem querer numa peça. E agora?', 'Só arrumar a peça', ['Tem de jogar com ela', 'Perde a vez'], 'Foi sem querer.', 'Esbarrão não obriga: basta corrigir.'],
  ]),
  bank([
    ['No roque, tocou primeiro na torre. E agora?', 'Tem de jogar com a torre', ['Pode rocar normalmente', 'Tem de jogar com o rei'], 'Rei primeiro.', 'Quem toca primeiro na torre é obrigado a jogar a torre.'],
    ['Tocou numa peça que não tem lance legal (o rei ficaria em xeque). E agora?', 'Não precisa (nem pode) jogar com ela', ['Tem de jogar com ela mesmo assim', 'Perde a partida'], 'Lance ilegal não vale.', 'Se a peça tocada não tem lance legal, ela não precisa — e não pode — ser jogada.'],
    ['Como é a captura limpa?', 'Tirar a peça adversária e colocar a sua com a mesma mão', ['Empurrar a peça adversária', 'Usar as duas mãos'], 'Uma só mão.', 'Remova a peça adversária e coloque a sua com a mesma mão.'],
  ]),
];

// ---------- montagem inicial (p.2) ----------
const SETUP = [
  ['d1', 'Q', 'a dama branca', 'Na casa da sua cor.'], ['e1', 'K', 'o rei branco', 'Ao lado da dama.'],
  ['a1', 'R', 'uma torre branca', 'Nas pontas.'], ['g1', 'N', 'um cavalo branco', 'Ao lado da torre.'],
  ['c1', 'B', 'um bispo branco', 'Depois do cavalo.'], ['d8', 'q', 'a dama preta', 'Na casa da sua cor.'],
];
const empty = sq => {
  const board = START.split(' ')[0].split('/');
  const r = 8 - Number(sq[1]);
  const cells = board[r].replace(/\d/g, n => '1'.repeat(n)).split('');
  cells['abcdefgh'.indexOf(sq[0])] = '1';
  board[r] = cells.join('').replace(/1+/g, m => String(m.length));
  return board.join('/');
};
const montagem = [
  bank([
    ['Em que fileira ficam os peões brancos?', '2ª', ['1ª', '7ª'], 'Na frente das peças.', 'Peões brancos na 2ª fileira; pretos na 7ª.'],
    ['O que fica nas pontas da primeira fileira?', 'As torres', ['Os cavalos', 'Os reis'], 'Os cantos.', 'Torres nas pontas, depois cavalos e bispos.'],
    ['A última casa à direita de cada jogador é…', 'Branca', ['Preta'], 'Confira antes de montar.', 'A última casa à direita é sempre branca, do lado das brancas e do lado das pretas.'],
  ]),
  c => {
    const [sq, , name, hint] = R(c, SETUP);
    const wrong = c.rng.shuffle(SETUP.map(x => x[0]).filter(s => s !== sq)).slice(0, 3);
    return quiz(c, { title: 'Montagem inicial', text: `Falta ${name} no tabuleiro. Em que casa ele(a) começa?`, fen: empty(sq), options: [sq, ...wrong.map(s => [s, `${s} não é a casa de ${name}.`])], hint, explain: `${cap(name)} começa em ${sq}.` });
  },
  bank([
    ['Onde começa a dama preta?', 'd8', ['e8', 'd1'], 'Dama na sua cor.', 'A dama preta começa em d8, uma casa preta.'],
    ['Qual é a ordem a partir do canto?', 'Torre, cavalo e bispo', ['Cavalo, torre e bispo', 'Bispo, cavalo e torre'], 'Nas pontas, as torres.', 'Torre, cavalo, bispo; depois dama e rei.'],
    ['A dama branca começa em casa de que cor?', 'Branca (d1)', ['Preta', 'Depende'], 'Dama na sua cor.', 'A dama começa na casa da sua cor: d1 é branca.'],
  ]),
];

// ---------- Guerra dos Peões (p.3) ----------
const pawnWar = c => attempt(() => {
  const w = c.rng.int(1, 6);
  const b = c.rng.int(1, 6);
  const spec = [...Array(w).fill(['P', SQUARES.filter(s => row(s) >= 2 && row(s) <= 7)]), ...Array(b).fill(['p', SQUARES.filter(s => row(s) >= 2 && row(s) <= 7)])];
  const map = scatter(c.rng, spec);
  return map && { fen: fenOf(map).split(' ')[0], w, b };
});
const guerra = [
  bank([
    ['Na Guerra dos Peões, com que peças se começa?', 'Só os 8 peões de cada lado', ['Todas as peças', 'Só os reis'], 'Montagem dos peões.', 'Começa-se só com os peões nas casas iniciais.'],
    ['Quem vence a Guerra dos Peões?', 'Quem captura mais peões ou elimina todos', ['Quem joga primeiro', 'Quem dá xeque'], 'Conte os peões.', 'Vence quem capturar mais peões ou eliminar todos os do adversário.'],
    ['Os dois capturaram o mesmo número de peões. Resultado?', 'Empate', ['Vitória das brancas', 'Joga-se de novo'], 'Mesmo número.', 'Mesmo número de peões é empate.'],
  ]),
  bank([
    ['Um peão chegou à última fileira na Guerra. O que ganha?', '+1 ponto', ['+5 pontos', 'Nada'], 'Bônus da apostila.', 'Chegar à última fileira vale +1 ponto; a promoção é opcional.'],
    ['Depois de aprender a torre, como fica a Guerra?', 'Peões + torres', ['Todas as peças', 'Peões + dama'], 'Só a peça nova.', 'Acrescenta-se só a peça recém-ensinada.'],
    ['Na etapa “peões + bispos”, as torres continuam?', 'Não: entra só a peça nova', ['Sim', 'Só uma torre'], 'Uma peça nova por etapa.', 'Cada etapa acrescenta só a peça recém-ensinada aos peões.'],
    ['Com as peças novas, quem é o protagonista da Guerra?', 'O peão', ['A peça nova', 'O rei'], 'O foco continua na contagem.', 'O peão continua sendo o protagonista.'],
  ]),
  c => {
    const p = pawnWar(c);
    if (!p) return null;
    const right = p.w > p.b ? 'Brancas' : p.b > p.w ? 'Pretas' : 'Empate';
    const all = ['Brancas', 'Pretas', 'Empate'];
    return quiz(c, { title: 'Quem está vencendo a Guerra?', text: 'A Guerra dos Peões terminou nesta posição. Conte os peões de cada lado.', fen: p.fen, keep: all,
      options: [right, ...all.filter(x => x !== right).map(x => [x, `Brancas têm ${p.w} e pretas têm ${p.b} peões.`])], hint: 'Conte os peões brancos e os pretos.', explain: `Brancas ${p.w}, pretas ${p.b}: ${right === 'Empate' ? 'empate' : `vencem as ${right.toLowerCase()}`}.` });
  },
];

// ---------- ganho de material (p.9–10) ----------
const VAL = { p: 1, n: 3, b: 3, r: 5, q: 10 };
const PIECES = ['p', 'n', 'b', 'r', 'q'];
const kind = s => (s < 0 ? 'Ruim' : s > 0 ? 'Boa' : 'Igual');
const ganho = [
  bank([
    ['Qual é a regra de ouro do ganho de material?', 'Saldo = valor ganho − valor perdido', ['Capturar sempre', 'Saldo = ganho + perdido'], 'Ganho menos perdido.', 'Saldo da jogada = valor ganho − valor perdido.'],
    ['O que perguntar antes de capturar?', 'O que o adversário pode capturar de volta?', ['Qual peça é a mais bonita?', 'Quantos lances faltam?'], 'Pense na recaptura.', 'Sempre pergunte o que o adversário recaptura.'],
    ['Uma troca com saldo 0 é…', 'Igual: é preciso avaliar a posição', ['Sempre ruim', 'Sempre boa'], '3 − 3.', 'Saldo 0 é troca igual: avalie a posição.'],
  ]),
  c => {
    const g = R(c, PIECES);
    const l = R(c, PIECES.filter(x => x !== 'q' || g !== 'q'));
    const s = VAL[g] - VAL[l];
    const opts = [...new Set([s, -s, s + 2, s - 2])].filter(x => x !== s).slice(0, 3);
    return quiz(c, { title: 'Calcule o saldo', text: `Você ganha **${art(g)}** e perde **${art(l)}**. Qual é o saldo?`,
      options: [s > 0 ? `+${s}` : String(s), ...opts.map(x => [x > 0 ? `+${x}` : String(x), `${VAL[g]} − ${VAL[l]} = ${s}.`])], hint: 'Ganho menos perdido.', explain: `${VAL[g]} − ${VAL[l]} = ${s}${g === 'q' || l === 'q' ? ' (na tabela da apostila, a dama vale 10)' : ''}.` });
  },
  c => {
    const g = R(c, PIECES);
    const l = R(c, PIECES);
    const s = VAL[g] - VAL[l];
    const all = ['Ruim', 'Igual', 'Boa'];
    return quiz(c, { title: 'Que tipo de troca?', text: `Você captura ${art(g)} (${VAL[g]}) e, na recaptura, perde ${art(l)} (${VAL[l]}). A troca é…`, keep: all,
      options: [kind(s), ...all.filter(x => x !== kind(s)).map(x => [x, `Saldo ${VAL[g]} − ${VAL[l]} = ${s}.`])], hint: 'Negativo: ruim. Zero: igual. Positivo: boa.', explain: `Saldo ${s > 0 ? '+' : ''}${s}: troca ${kind(s).toLowerCase()}.` });
  },
];
void pieceName;

export const OFICIAIS = { conduta, montagem, guerra, ganho };
