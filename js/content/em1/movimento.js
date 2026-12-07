// Iniciantes: movimento e captura de cada peça.
import { START, Game } from '../../core/game.js';
import { ask, yesNo } from '../ano2/passos.js';

const reach = (fen, sq, mode) => new Game(fen, mode).movesFrom(sq).map(m => m.to);
const t = (title, text, board) => ({ type: 'theory', title, text, board });
const d = (title, text, fen, frames, extra = {}) => ({ type: 'demo', title, text, fen, frames, ...extra });
const where = (title, fen, movesOf, hint, extra = {}) => ({ type: 'tap', title, fen, movesOf, text: 'Marquem **todas** as casas possíveis.', hint, ...extra });
const hunt = (title, fen, only, hint) => ({ type: 'capture', title, fen, only, text: 'Capturem todas as peças pretas, uma atrás da outra.', hint });

const ROOK = '8/8/8/3p4/3R2P1/8/8/8';
const BISHOP = '8/6p1/8/8/3B4/2P5/8/8';
const QUEEN = '8/8/8/3P4/1p1Q4/8/5n2/8';
const KNIGHT = '8/8/2P1p3/5n2/3N4/8/4P3/8';
const THREAT = '4r2k/8/8/8/3K4/8/8/8 w - - 0 1';
const DEFENDED = '7k/8/8/1b6/8/3p4/3K4/8 w - - 0 1';
const KINGS = '8/8/8/3k4/8/3K4/8/8 w - - 0 1';

export const movimento = {
  id: 'movimento',
  title: 'Movimento e captura',
  piece: 'wN',
  color: '#a8480f',
  story: 'Como cada peça anda e captura.',
  goal: 'Mover e capturar com cada peça e perceber quando uma captura vale a pena.',
  lessons: [
    {
      id: 'pecas-1', title: 'Movimento e captura I: torre, bispo e dama', kind: 'aula', piece: 'wR',
      steps: [
        { type: 'theory', title: 'Nome, valor e quantidade', text: 'Cada lado começa com **16 peças**. O valor ajuda a decidir se uma **troca** vale a pena.',
          roster: [['wP', 'Peão ×8', 'vale 1'], ['wN', 'Cavalo ×2', 'vale 3'], ['wB', 'Bispo ×2', 'vale 3'], ['wR', 'Torre ×2', 'vale 5'], ['wQ', 'Dama', 'vale 10'], ['wK', 'Rei', 'infinito (∞)']] },
        t('A posição inicial', 'Torre, cavalo e bispo de fora para dentro. A **dama** começa na casa da **sua cor** e o rei ao lado.', { fen: START, marks: { ring: ['d1', 'd8'] } }),
        t('A torre', 'Anda e captura na **horizontal** e na **vertical**, sem pular. Aqui ela captura o peão preto, mas o branco a bloqueia.', { fen: ROOK, marks: { hl: reach(ROOK, 'd4') } }),
        t('O bispo', 'Anda e captura na **diagonal**, sem pular. Fica sempre na **mesma cor** de casa.', { fen: BISHOP, marks: { hl: reach(BISHOP, 'd4') } }),
        t('A dama', 'Reúne **torre e bispo**. É a mais poderosa, por isso é arriscado deixá-la ser atacada por peças de menor valor.', { fen: QUEEN, marks: { hl: reach(QUEEN, 'd4') } }),
        d('Vale a pena capturar?', 'Antes de capturar, some o que você **ganha** e o que você **perde**.', '4k3/2p5/3p4/8/8/8/8/3QK3 w - - 0 1', [
          { text: 'A dama pode capturar o peão de d6…', arrows: [['d1', 'd6']] },
          { move: 'd1d6', text: 'Ganhamos **1**…' },
          { move: 'c7d6', text: '…e perdemos **10**. O peão estava **defendido**!' },
        ], { mode: 'match' }),
        ask('Quanto valem uma torre e um bispo juntos?', ['8', '7', '10', '6'], 0, '5 + 3.'),
        ask('Trocar um cavalo (3) por uma torre (5) é…', ['Bom negócio', 'Mau negócio', 'Igual'], 0, 'Comparem os valores.'),
        ask('Qual troca é equilibrada?', ['Bispo por cavalo', 'Dama por torre', 'Torre por peão'], 0, 'Os dois lados perdem o mesmo.'),
        where('Torre com obstáculos', ROOK, 'd4', 'Parem antes do peão branco e em cima do preto.'),
        where('Bispo com obstáculos', BISHOP, 'd4', 'O peão branco fecha uma diagonal.'),
        where('Dama com obstáculos', QUEEN, 'd4', 'Confiram as oito direções.'),
        yesNo('A dama branca deve capturar o peão de d6?', false, 'Quem defende o peão?', { board: { fen: '4k3/2p5/3p4/8/8/8/8/3QK3' }, explain: 'O peão de c7 recaptura: perderíamos 10 para ganhar 1.' }),
        hunt('Desafio da torre', '7p/8/8/p6p/8/8/8/R7', 'r', 'Pensem no caminho inteiro antes de começar.'),
        hunt('Desafio da dama', '3p3p/8/8/8/p7/8/8/3Q4', 'q', 'Às vezes é preciso um lance sem captura.'),
      ],
    },
    {
      id: 'pecas-2', title: 'Movimento e captura II: cavalo, rei e peão', kind: 'aula', piece: 'wN',
      steps: [
        t('O cavalo', 'Move-se em **L** e é o único que **pula**. Captura onde o L termina e sempre **troca a cor** da casa.', { fen: KNIGHT, marks: { hl: reach(KNIGHT, 'd4') } }),
        t('O rei', 'Anda e captura **uma casa** em qualquer direção, mas nunca para uma casa **ameaçada**.', { fen: THREAT, mode: 'match', marks: { hl: reach(THREAT, 'd4', 'match'), danger: ['e3', 'e4', 'e5'] } }),
        d('As três regras do rei', 'Três situações proibidas.', KINGS, [
          { text: '**1.** Rei com rei **não encosta**.', marks: { danger: ['c4', 'd4', 'e4'] } },
          { fen: '3r3k/8/8/8/8/8/8/4K3 w - - 0 1', text: '**2.** O rei **não entra em xeque**.', marks: { danger: ['d1', 'd2'] } },
          { fen: DEFENDED, text: '**3.** O rei **não captura peça defendida**.', marks: { danger: ['d3'] }, arrows: [['b5', 'd3']] },
        ], { mode: 'match' }),
        d('O peão', 'Anda na **vertical** e captura na **diagonal**. Não volta e não pula.', '8/8/8/2n5/3P4/8/6P1/8', [
          { text: 'Anda uma casa; na casa inicial, **uma ou duas**.', marks: { hl: ['d5', 'g3', 'g4'] } },
          { text: 'Captura na diagonal, a uma casa.', arrows: [['d4', 'c5']] },
          { move: 'd4c5', text: 'Capturou e mudou de coluna.' },
        ]),
        t('Peões travados e promoção', 'Frente a frente, os peões ficam **travados** até poderem capturar. Quem chega à última fileira é **promovido** a dama, torre, bispo ou cavalo.', { fen: '8/6P1/8/3p4/3P4/8/8/8', marks: { danger: ['d4', 'd5'], hl: ['g8'] } }),
        where('Cavalo com obstáculos', KNIGHT, 'd4', 'Ele não cai sobre peças da mesma cor.'),
        where('O rei e a torre inimiga', THREAT, 'd4', 'A torre controla a coluna e.', { mode: 'match' }),
        yesNo('O rei branco pode capturar o peão?', false, 'Sigam a diagonal do bispo.', { board: { fen: DEFENDED }, explain: 'O bispo defende o peão.' }),
        yesNo('Um cavalo em casa clara pode, em um salto, chegar a outra casa clara?', false, 'Ele sempre troca de cor.'),
        ask('O que faz um peão travado se mover de novo?', ['Poder capturar na diagonal', 'Pular o outro peão', 'Voltar uma casa'], 0, 'Ele captura de um jeito diferente de como anda.'),
        ask('Quantos saltos, no mínimo, um cavalo precisa para voltar a uma casa da mesma cor?', ['2', '1', '3', '5'], 0, 'A cada salto, a cor troca.'),
        hunt('Desafio do cavalo', '8/8/2p5/4p3/3p4/5p2/8/6N1', 'n', 'Testem mentalmente a ordem das capturas.'),
        hunt('Desafio do peão', '8/8/8/4p3/3p4/2p5/1P6/8', 'p', 'Sempre na diagonal.'),
        hunt('Desafio do rei', '8/8/3K4/2ppp3/8/8/8/8', 'k', 'Uma casa por vez.'),
      ],
    },
  ],
};
