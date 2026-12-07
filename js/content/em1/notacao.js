// Notação algébrica — usada no Iniciantes e, com mais detalhes, no Intermediário.
import { START } from '../../core/game.js';
import { theory, demo, ask, solve } from '../ano2/passos.js';
import { notation, pos } from '../abertura.js';

/** "Como se escreve?": a resposta certa é calculada pelas regras. */
export const write = (fen, move, wrong, hint, extra = {}) => ask('Como se escreve este lance?', [notation(fen, move), ...wrong], 0, hint, { board: { fen, arrows: [[move.slice(0, 2), move.slice(2, 4)]] }, ...extra });
/** "Joguem": a turma lê a notação e encontra o lance. */
export const read = (fen, move, hint, extra = {}) => solve('play', fen, `Joguem ${notation(fen, move)}`, 'Leiam a notação e mostrem o lance.', hint, { accept: [move.slice(0, 4)], ...extra });

const ITALIAN = pos(['e2e4', 'e7e5', 'g1f3', 'b8c6']);
const CAP = pos(['e2e4', 'd7d5']);
const CHECK = '6k1/5pp1/7p/8/8/8/5PPP/R5K1 w - - 0 1';
const MATE = '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1';
const PROMO = '8/4P3/8/k7/8/8/8/4K3 w - - 0 1';
const CASTLE = 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1';
const NXC = '4k3/8/8/3p4/8/2N5/8/4K3 w - - 0 1';

export const notacao = {
  id: 'notacao',
  title: 'Notação algébrica',
  piece: 'wB',
  color: '#2d5f8a',
  story: 'A escrita do xadrez.',
  goal: 'Ler e escrever lances em notação algébrica.',
  lessons: [
    {
      id: 'notacao', title: 'Notação algébrica', kind: 'aula', piece: 'wB',
      steps: [
        theory('Para que anotar?', 'A notação permite **estudar** partidas, **provar** repetições e **aprender** com os erros. Nos torneios, anotar costuma ser obrigatório.', START),
        { type: 'theory', title: 'A letra de cada peça', text: 'Letra **maiúscula** da peça + **casa de chegada**. O peão **não tem letra**: só a casa.',
          roster: [['wK', 'Rei', 'R'], ['wQ', 'Dama', 'D'], ['wR', 'Torre', 'T'], ['wB', 'Bispo', 'B'], ['wN', 'Cavalo', 'C'], ['wP', 'Peão', 'sem letra']] },
        demo('Lances simples', 'Acompanhe a escrita.', START, [
          { text: 'Posição inicial.' },
          { move: 'e2e4', text: '**1. e4**: peão, só a casa.' },
          { move: 'e7e5', text: '**1… e5**: as reticências indicam lance das pretas.' },
          { move: 'g1f3', text: '**2. Cf3**: cavalo em f3.' },
          { move: 'b8c6', text: '**2… Cc6**' },
          { move: 'f1c4', text: '**3. Bc4**: bispo em c4.' },
        ]),
        demo('Capturas', 'Usa-se **x**. No peão, escreve-se a **coluna de origem**.', NXC, [
          { text: 'O cavalo captura em d5:', arrows: [['c3', 'd5']] },
          { move: 'c3d5', text: '**Cxd5**' },
          { fen: CAP, text: 'O peão de e4 captura em d5:', arrows: [['e4', 'd5']] },
          { move: 'e4d5', text: '**exd5**' },
        ]),
        demo('Sinais especiais', 'Xeque, mate, roque e promoção.', CHECK, [
          { text: 'Xeque: **+**', arrows: [['a1', 'a8']] },
          { move: 'a1a8', text: '**Ta8+**' },
          { fen: MATE, text: 'Xeque-mate: **#**' },
          { move: 'a1a8', text: '**Ta8#**' },
          { fen: CASTLE, text: 'Roque: **O-O** (pequeno) e **O-O-O** (grande)' },
          { move: 'e1g1', text: '**O-O**' },
          { fen: PROMO, text: 'Promoção: **=** e a letra da peça' },
          { move: 'e7e8q', text: '**e8=D**' },
        ]),
        ask('Qual letra representa o cavalo em português?', ['C', 'N', 'K', 'H'], 0, 'A inicial da peça.'),
        ask('Como se escreve um lance de peão para d4?', ['d4', 'Pd4', 'P4', '4d'], 0, 'O peão não tem letra.'),
        write(ITALIAN, 'f1c4', ['Bf1', 'c4', 'Cc4'], 'Letra da peça e casa de chegada.'),
        write(CAP, 'e4d5', ['e4d5', 'Pxd5', 'dxe4'], 'Coluna de origem, x, casa.'),
        write(NXC, 'c3d5', ['Cd5', 'Nxd5', 'cxd5'], 'Houve captura.'),
        write(CHECK, 'a1a8', ['Ta8', 'Ta8#', 'Da8+'], 'O rei foi atacado. Há saída?'),
        write(MATE, 'a1a8', ['Ta8', 'Ta8+', 'a8#'], 'O rei tem saída?'),
        write(PROMO, 'e7e8q', ['e8', 'De8', 'e7=D'], 'Casa, igual e a peça.'),
        read(ITALIAN, 'f1b5', 'Um bispo vai para b5.'),
        read(CASTLE, 'e1c1', 'São três letras O: roque grande.'),
        read(pos(['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4']), 'g8f6', 'Cavalo em f6.', { orientation: 'b' }),
        ask('O que significa 3… Bc5?', ['Terceiro lance das pretas: bispo em c5', 'Terceiro lance das brancas: bispo em c5', 'Três bispos em c5'], 0, 'As reticências indicam as pretas.'),
      ],
    },
  ],
};
