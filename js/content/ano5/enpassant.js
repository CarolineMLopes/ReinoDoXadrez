// 5º ano, módulo 9 — En passant
import { Game } from '../../core/game.js';
import { theory, demo, ask, yesNo, solve } from '../ano2/passos.js';

const BEFORE = '4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1';
const NOW = '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2';
const LATE = '4k3/8/8/3pP3/8/8/8/4K3 w - - 0 3';       // a vez já passou
const ONE_STEP = '4k3/3p4/8/8/3P4/8/8/4K3 w - - 0 1';
const TWO = '4k3/8/8/2PpP3/8/8/8/4K3 w - d6 0 2';
const BLACK = '4k3/8/8/8/3Pp3/8/8/4K3 b - d3 0 1';
const PINNED = '7k/8/8/K2pP2r/8/8/8/8 w - d6 0 2';
const FAR = '4k3/8/8/3p1P2/8/8/8/4K3 w - - 0 2';

/** Resposta calculada pelas regras: existe captura en passant nesta posição? */
const can = (fen, hint, extra = {}) => yesNo('É possível capturar en passant agora?', new Game(fen, 'match').allMoves().some(m => m.flags.includes('e')), hint, { board: { fen }, ...extra });

export const enpassant = {
  id: 'enpassant',
  title: 'En passant',
  piece: 'wP',
  color: '#8a5a00',
  story: 'A captura de passagem.',
  goal: 'Executar a captura en passant e reconhecer quando ela é possível.',
  lessons: [
    {
      id: 'en-passant', title: 'En passant', kind: 'aula', piece: 'wP',
      steps: [
        theory('De passagem', '**En passant** é francês: “de passagem”. É uma captura especial, **só entre peões**. Evita que um peão **escape** do outro andando duas casas.', BEFORE, { marks: { hl: ['d6', 'd5'] }, arrows: [['d7', 'd5']] }),
        demo('Como acontece', 'O peão preto passa ao lado do branco.', BEFORE, [
          { text: 'O peão branco está na **5ª fileira** e controla d6.', marks: { danger: ['d6'] } },
          { move: 'd7d5', text: 'O peão preto anda **duas casas** e para ao lado.' },
          { text: 'As brancas capturam **como se ele tivesse andado uma só**.', arrows: [['e5', 'd6']] },
          { move: 'e5d6', text: 'O peão branco vai para **d6** e o preto, em **d5**, sai do tabuleiro!' },
        ]),
        theory('As três condições', '**1.** Seu peão está na **5ª fileira** (4ª, para as pretas). **2.** O peão inimigo anda **duas casas** e para **ao lado**. **3.** A captura é feita **imediatamente**.', NOW, { marks: { ring: ['e5', 'd5'] }, arrows: [['e5', 'd6']] }),
        demo('Se não capturar na hora', 'O direito **desaparece** no lance seguinte.', BEFORE, [
          { text: 'Vez das pretas.' },
          { move: 'd7d5', text: 'Agora seria possível capturar.' },
          { move: 'e1e2', text: 'As brancas preferem outro lance…' },
          { move: 'e8e7', text: '…as pretas respondem. **Perdeu o direito.**', marks: { danger: ['d6'] } },
        ]),
        demo('Para as pretas', 'Na 4ª fileira, do mesmo modo.', '4k3/8/8/8/4p3/8/3P4/4K3 w - - 0 1', [
          { text: 'O peão preto está na 4ª fileira.' },
          { move: 'd2d4', text: 'O branco anda duas casas.' },
          { move: 'e4d3', text: 'Captura en passant: o peão preto vai para **d3**.' },
        ]),
        ask('Quais peças podem capturar en passant?', ['Só peões', 'Peões e rei', 'Qualquer uma'], 0, 'E só outro peão.'),
        ask('Quando se deve capturar?', ['Imediatamente', 'Em até três lances', 'Quando quiser'], 0, 'Terceira condição.'),
        ask('Em que fileira deve estar o peão branco?', ['5ª', '4ª', '6ª', '2ª'], 0, 'Para as pretas, é a 4ª.'),
        can(NOW, 'O peão de d5 acabou de andar duas casas.'),
        can(LATE, 'A vez das brancas já passou uma vez.', { text: 'O peão preto andou duas casas **há dois lances**.' }),
        can(FAR, 'Os peões estão lado a lado?'),
        { type: 'tap', fen: NOW, answer: ['d6'], title: 'Onde o peão termina?', text: 'O peão preto acabou de ir de d7 a d5. Marquem a casa de chegada do peão branco.', hint: 'A casa por onde o preto passou.' },
        { type: 'tap', fen: NOW, answer: ['d5'], title: 'Qual peça sai?', text: 'Marquem o peão que será capturado.', hint: 'Não é a casa de chegada!' },
        solve('enPassant', NOW, 'Capturem en passant', 'O peão preto acabou de ir de d7 a d5.', 'O peão de e5 vai para d6.'),
        solve('enPassant', BLACK, 'Agora as pretas', 'O peão branco acabou de ir de d2 a d4.', 'O peão de e4 vai para d3.', { orientation: 'b' }),
        solve('enPassant', TWO, 'Duas opções', 'Dois peões podem capturar. Escolham um e justifiquem.', 'Os de c5 e e5 servem.'),
        can(PINNED, 'Se os dois peões saírem da fileira 5, o que acontece com o rei?', { title: 'Desafio: é possível capturar en passant?', explain: 'Os dois peões sairiam da fileira e a torre daria xeque: o lance é **ilegal**.' }),
        ask('Capturar en passant é obrigatório?', ['Não, é uma escolha', 'Sim, sempre'], 0, 'Só é obrigatório se for o único lance legal.'),
      ],
    },
  ],
};
