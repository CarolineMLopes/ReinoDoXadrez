// 6º ao EM, Intermediário — Final de peões e final de torres
import { theory, demo, ask, yesNo, solve, classify } from '../ano2/passos.js';
import { pos } from '../abertura.js';

const FILES = 'abcdefgh';
const SQUARE_RULE = '8/8/8/8/P6k/8/8/7K w - - 0 1';

/** O rei preto alcança o peão branco? (regra do quadrado, sem ajuda do rei branco) */
function catches(pawn, king, blackToMove) {
  const steps = 8 - Number(pawn[1]);
  const dist = Math.max(Math.abs(FILES.indexOf(king[0]) - FILES.indexOf(pawn[0])), 8 - Number(king[1]));
  return dist <= steps + (blackToMove ? 1 : 0);
}
const race = (pawn, king, black, hint) => {
  const row = { [pawn]: 'P', [king]: 'k', h1: 'K' };
  const fen = [8, 7, 6, 5, 4, 3, 2, 1].map(r => [...FILES].map(f => row[f + r] ?? '1').join('').replace(/1+/g, s => s.length)).join('/');
  return yesNo(`Vez das ${black ? 'pretas' : 'brancas'}: o rei preto alcança o peão?`, catches(pawn, king, black), hint, { board: { fen } });
};

const OPP = '8/4k3/8/4K3/4P3/8/8/8 b - - 0 1';
const TAKE_OPP = '8/8/4k3/8/8/4K3/4P3/8 w - - 0 1';
const STALE = '4k3/4P3/4K3/8/8/8/8/8 b - - 0 1';
const BREAK = '8/ppp5/8/PPP5/8/7k/8/7K w - - 0 1';
const BREAK2 = '8/1p6/8/P1P5/8/7k/8/7K w - - 0 1';
// Exercício de Finais: só reis e peões; promove quem chegar ao fim e ganha quem der mate primeiro.
const FINAIS = '4k3/pppppppp/8/8/8/8/PPPPPPPP/4K3 w - - 0 1';
// Muitas damas: o rei preto não está em xeque e não tem lance (afogamento = empate).
const AFOGA = 'k7/2Q5/8/1Q6/8/8/8/4K3 b - - 0 1';
const WIN_DEMO = ['e7d7', 'e5f6', 'd7e8', 'f6e6', 'e8d8', 'e6f7', 'd8d7', 'e4e5', 'd7d8', 'e5e6', 'd8c7', 'e6e7', 'c7d7', 'e7e8q'];
const WIN_TEXT = ['As pretas cedem a oposição.', 'O rei **flanqueia**.', '…', 'Oposição de novo: casa-chave e6.', '…', 'Controla e8.', '…', 'Agora o peão anda.', '…', 'Protegido.', '…', 'Ninguém o alcança.', '…', '**Promoção!**'];

export const finalPeoes = {
  id: 'final-peoes',
  title: 'Final de peões',
  piece: 'wP',
  color: '#5a6b1e',
  story: 'O rei vira peça de ataque.',
  goal: 'Usar a regra do quadrado, a oposição e as casas-chave.',
  lessons: [
    {
      id: 'final-peoes', title: 'Final de peões', kind: 'aula', piece: 'wP',
      steps: [
        theory('O rei ativo', 'Sem damas, o rei deixa de se esconder: vai ao **centro** e **apoia** os peões. Um só peão pode decidir.', OPP),
        theory('A regra do quadrado', 'Trace um quadrado do peão até a última fileira. Se o rei **entra** nele, alcança o peão.', SQUARE_RULE, { marks: { hl: ['a4', 'b4', 'c4', 'd4', 'e4', 'a8', 'b8', 'c8', 'd8', 'e8', 'a5', 'a6', 'a7', 'e5', 'e6', 'e7'] } }),
        theory('Oposição', 'Reis frente a frente, com uma casa no meio: quem **não** tem a vez está em vantagem. O outro precisa ceder.', OPP, { marks: { ring: ['e5', 'e7'], danger: ['d6', 'e6', 'f6'] } }),
        theory('Casas-chave', 'Para um peão em **e4**, são **d6, e6 e f6**. Se o rei branco ocupar **qualquer uma**, o peão promove.', '8/8/8/8/4P3/4K3/8/4k3 w - - 0 1', { marks: { hl: ['d6', 'e6', 'f6'] } }),
        demo('Vitória com a oposição', 'Vez das pretas: elas cedem.', OPP, [{ text: 'Oposição: as pretas precisam sair.' }, ...WIN_DEMO.map((move, i) => ({ move, text: WIN_TEXT[i] }))]),
        theory('Exceção: peão de torre', 'Nas colunas **a** e **h**, se o rei inimigo chega ao **canto**, é empate: não há como expulsá-lo sem afogar.', 'k7/8/1K6/P7/8/8/8/8 w - - 0 1'),
        demo('Ruptura com 2 peões', 'Dois contra um: o peão de **b7** segura os dois peões brancos. Um **sacrifício** libera o outro.', BREAK2, [
          { text: 'O peão de b7 controla **a6** e **c6**: se um peão branco avançar, ele captura.', arrows: [['b7', 'a6'], ['b7', 'c6']], marks: { hl: ['a6', 'c6'] } },
          { move: 'c5c6', text: '**1. c6!** o sacrifício.', arrows: [['c5', 'c6']] },
          { move: 'b7c6', text: '…bxc6: o peão preto saiu da coluna b.', arrows: [['b7', 'c6']] },
          { move: 'a5a6', text: '**2. a6**: ninguém mais alcança este peão.', arrows: [['a6', 'a8']], marks: { good: ['a8'] } },
          { fen: BREAK2, text: 'Também funciona ao contrário: **1. a6!** bxa6 **2. c6** e o peão de c promove.', arrows: [['a5', 'a6'], ['c5', 'c8']] },
        ]),
        demo('Ruptura com 3 peões', 'Três contra três: um **sacrifício** cria um peão passado.', BREAK, [
          { text: 'O rei branco está longe. Como promover?' },
          { move: 'b5b6', text: '**b6!!**' }, { move: 'a7b6', text: '…axb6' },
          { move: 'c5c6', text: '**c6!** o segundo sacrifício.' }, { move: 'b7c6', text: '…bxc6' },
          { move: 'a5a6', text: '**a6**: ninguém alcança este peão.' },
        ]),
        { type: 'explore', mode: 'match', moves: 0, fen: FINAIS, title: 'Exercício de Finais', text: 'Vamos fazer o exercício de **Finais**: no tabuleiro ficam **só os peões e o rei**. O peão que chegar à **última casa promove**, e **ganha quem der o xeque-mate primeiro**!', tip: 'Joguem aqui uma partida para mostrar à turma: brancas e pretas, um lance de cada vez.' },
        theory('Cuidado com o afogamento!', 'Cuidado ao fazer **muitas promoções**: com várias damas, é fácil deixar o rei adversário **sem nenhum lance** e **sem estar em xeque**. Isso é **afogamento**, e a partida termina **empatada**! Aqui é a vez das pretas: o rei de a8 não pode ir para a7, b7 nem b8.', AFOGA, { marks: { ring: ['a8'], danger: ['a7', 'b7', 'b8'] } }),
        race('a4', 'f5', true, 'Ele entra no quadrado?'),
        classify(AFOGA, ['mate', 'stalemate', 'check', 'none'], 'As brancas promoveram duas damas. É a vez das pretas.', 'Qual é o resultado?'),
        ask('No exercício de Finais, quem ganha a partida?', ['Quem der o xeque-mate primeiro', 'Quem promover primeiro', 'Quem tiver mais peões'], 0, 'Promover ajuda, mas não acaba a partida.'),
        race('a4', 'f5', false, 'E se as brancas jogam primeiro?'),
        race('a4', 'g5', true, 'Contem as casas.'),
        race('c5', 'g6', true, 'O quadrado vai de c5 a f8.'),
        { type: 'tap', fen: '8/8/8/8/4P3/8/8/8', answer: ['d6', 'e6', 'f6'], title: 'Casas-chave', text: 'Marquem as **três** casas-chave do peão de e4.', hint: 'Duas fileiras à frente.' },
        solve('play', TAKE_OPP, 'Tomem a oposição', 'Qual lance do rei toma a oposição?', 'Frente a frente, com uma casa no meio.', { accept: ['e3e4'] }),
        classify(STALE, ['mate', 'stalemate', 'check', 'none'], 'É a vez das pretas.', 'Qual é o resultado?'),
        solve('play', BREAK2, 'Ruptura com 2 peões', 'Encontrem o sacrifício que libera um peão.', 'Ofereçam um peão ao b7.', { accept: ['c5c6', 'a5a6'] }),
        solve('play', BREAK, 'Ruptura com 3 peões', 'Encontrem o sacrifício.', 'O peão do meio.', { accept: ['b5b6'] }),
        solve('play', pos(['b5b6', 'c7b6'], BREAK), 'E se 1… cxb6?', 'Continuem a ruptura.', 'Agora o outro lado.', { accept: ['a5a6'] }),
        ask('Desafio: com o rei branco em e5, peão em e4 e rei preto em e7, o que muda se for a vez das brancas?', ['As pretas mantêm a oposição: pode empatar', 'Nada muda', 'As brancas vencem mais rápido'], 0, 'Quem precisa ceder?'),
      ],
    },
  ],
};

// ---------- Torres ----------
const LUCENA = '1K6/1P1k4/8/8/8/8/r7/2R5 w - - 0 1';
const LUCENA_LINE = ['c1d1', 'd7e7', 'd1d4', 'a2a1', 'b8c7', 'a1c1', 'c7b6', 'c1b1', 'b6c6', 'b1c1', 'c6b5', 'c1b1', 'd4b4'];
const LUCENA_TEXT = ['**Td1+**: afasta o rei.', '…Re7', '**Td4!** prepara a **ponte**.', '…', 'O rei sai.', 'Xeque.', 'Foge.', 'Xeque.', 'Foge.', 'Xeque.', 'Foge em direção à torre.', 'Xeque.', '**Tb4!** a ponte fecha os xeques. O peão promove.'];
const PHILIDOR = '4k3/R7/7r/3KP3/8/8/8/8 b - - 0 1';
const PHILIDOR_LINE = ['h6g6', 'a7b7', 'g6h6', 'e5e6', 'h6h1', 'd5d6', 'h1d1', 'd6e5', 'd1e1'];
const PHILIDOR_TEXT = ['A torre fica na **6ª fileira**: o rei branco não avança.', 'As brancas tentam melhorar.', 'Espera.', 'O peão avança e o rei perde o abrigo de e6…', '**Th1!** agora a torre vai para **trás**.', 'Ameaça mate.', 'Xeque por trás.', 'Não há onde se esconder.', 'Xeques sem fim: **empate**.'];

export const finalTorres = {
  id: 'final-torres',
  title: 'Final de torres',
  piece: 'wR',
  color: '#3b4c8f',
  story: 'O final mais frequente.',
  goal: 'Conhecer os princípios e as posições de Lucena e Philidor.',
  lessons: [
    {
      id: 'final-torres', title: 'Final de torres', kind: 'aula', piece: 'wR',
      steps: [
        theory('Torre ativa', 'No final de torres, **atividade** vale mais que um peão. Prefira atacar a defender passivamente.', '6k1/R4ppp/8/8/8/8/r4PPP/6K1 w - - 0 1', { arrows: [['a7', 'f7'], ['a2', 'f2']] }),
        theory('Atrás do peão passado', 'A torre deve ficar **atrás** do peão passado, o seu ou o do adversário. Quanto mais ele avança, mais espaço ela ganha.', '6k1/8/8/P7/8/8/8/R5K1 w - - 0 1', { arrows: [['a1', 'a5']] }),
        theory('A sétima fileira', 'Na **7ª**, a torre ataca peões e **prende** o rei na borda.', '6k1/R4ppp/8/8/8/8/5PPP/6K1 w - - 0 1', { marks: { hl: ['b7', 'c7', 'd7', 'e7', 'f7'] } }),
        theory('Cortar o rei', 'Uma torre na **coluna** ou **fileira** pode manter o rei longe do peão.', '8/8/4k3/8/1P6/1K6/8/3R4 w - - 0 1', { marks: { danger: ['d2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8'] } }),
        demo('Posição de Lucena: ganhar', 'Rei na frente do peão na 7ª. A técnica é a **ponte**.', LUCENA, [{ text: 'O rei branco está preso em b8.' }, ...LUCENA_LINE.map((move, i) => ({ move, text: LUCENA_TEXT[i] }))]),
        demo('Posição de Philidor: empatar', 'A defesa da **6ª fileira**.', PHILIDOR, [{ text: 'Vez das pretas. Como segurar o empate?' }, ...PHILIDOR_LINE.map((move, i) => ({ move, text: PHILIDOR_TEXT[i] }))]),
        ask('Onde deve ficar a torre em relação ao peão passado?', ['Atrás', 'Na frente', 'Ao lado do rei'], 0, 'Ela ganha espaço.'),
        ask('Qual posição é ganha para o lado do peão?', ['Lucena', 'Philidor', 'Nenhuma'], 0, 'A da ponte.'),
        ask('Na defesa de Philidor, quando a torre deixa a 6ª fileira?', ['Quando o peão avança para ela', 'No primeiro lance', 'Nunca'], 0, 'O rei perde o abrigo.'),
        solve('play', LUCENA, 'Lucena: passo 1', 'Afastem o rei preto.', 'Xeque na coluna d.', { accept: ['c1d1'] }),
        solve('play', pos(['c1d1', 'd7e7'], LUCENA), 'Lucena: passo 2', 'Preparem a ponte.', 'A torre sobe à 4ª fileira.', { accept: ['d1d4'] }),
        solve('play', pos(LUCENA_LINE.slice(0, 12), LUCENA), 'Lucena: a ponte', 'Fechem os xeques.', 'A torre entra entre rei e torre.', { accept: ['d4b4'] }),
        solve('play', PHILIDOR, 'Philidor: passo 1', 'Vez das pretas. Esperem na 6ª fileira.', 'Sem entregar a torre.', { accept: ['h6g6', 'h6b6'], orientation: 'b' }),
        solve('play', pos(PHILIDOR_LINE.slice(0, 4), PHILIDOR), 'Philidor: passo 2', 'O peão avançou. E agora?', 'A torre vai para trás.', { accept: ['h6h1', 'h6h2'], orientation: 'b' }),
        yesNo('Uma torre passiva, só defendendo um peão, costuma ser boa?', false, 'Atividade!'),
        ask('Por que a 7ª fileira é tão boa?', ['Ataca peões e prende o rei', 'Fica mais perto do canto', 'Permite rocar'], 0, 'Duas vantagens.'),
      ],
    },
  ],
};
