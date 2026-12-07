// 5º ano, módulo 10 — Garfo, espeto e cravada
import { Game } from '../../core/game.js';
import { theory, demo, ask, yesNo, solve } from '../ano2/passos.js';

const FORK_N = 'r3k3/8/8/3N4/8/8/7P/4K3 w - - 0 1';
const FORK_P = '4k3/8/8/2r1b3/8/3P4/8/4K3 w - - 0 1';
const FORK_Q = '6k1/5pp1/7p/r7/8/8/8/3Q2K1 w - - 0 1';
const FORK_B = '4k3/8/8/8/3n4/8/8/R3K3 b - - 0 1';
const SKEWER_B = '6q1/8/8/3k4/8/8/7P/KB6 w - - 0 1';
const SKEWER_R = '8/3q4/8/3k4/8/8/8/K6R w - - 0 1';
const SKEWER_DONE = '6q1/8/8/3k4/8/8/B7/K7 b - - 0 1';
const PIN_ABS = '4k3/8/2n5/8/8/8/8/4KB2 w - - 0 1';
const PIN_DONE = '4k3/8/2n5/1B6/8/8/8/4K3 b - - 0 1';
const PIN_REL = '3qk3/8/5n2/8/8/8/8/2B1K3 w - - 0 1';
const PIN_REL_DONE = '3qk3/8/5n2/6B1/8/8/8/4K3 b - - 0 1';
const PIN_HIT = '4k3/8/2n5/1B6/3P4/8/8/4K3 w - - 0 1';
const NAMES = ['Garfo', 'Espeto', 'Cravada'];

const name = (fen, arrows, answer, hint) => ask('Que tática é esta?', NAMES, answer, hint, { keep: true, board: { fen, arrows } });
/** Pergunta com resposta calculada pelas regras. */
const mobile = (fen, sq, title, hint, explain) => yesNo(title, new Game(fen, 'match').movesFrom(sq).length > 0, hint, { board: { fen }, explain });

export const taticas = {
  id: 'taticas',
  title: 'Garfo, espeto e cravada',
  piece: 'bN',
  color: '#b0336b',
  story: 'Três armas táticas.',
  goal: 'Reconhecer e executar garfo, espeto e cravada.',
  lessons: [
    {
      id: 'taticas', title: 'Garfo, espeto e cravada', kind: 'aula', piece: 'wN',
      steps: [
        demo('Garfo', 'Uma peça ataca **duas ou mais** ao mesmo tempo. O adversário só salva uma.', FORK_N, [
          { text: 'O cavalo procura uma casa que ataque duas peças.' },
          { move: 'd5c7', text: '**Garfo!** Xeque no rei e ataque à torre.', arrows: [['c7', 'e8'], ['c7', 'a8']] },
          { move: 'e8d7', text: 'O rei precisa sair…' },
          { move: 'c7a8', text: '…e o cavalo ganha a torre.' },
        ]),
        theory('Todos fazem garfo', 'Cavalo, peão, dama, torre, bispo e até o rei. O **peão** é ótimo: ataca peças que valem mais que ele.', '4k3/8/8/2r1b3/3P4/8/8/4K3 b - - 0 1', { arrows: [['d4', 'c5'], ['d4', 'e5']] }),
        demo('Espeto', 'Ataque em linha: a peça **mais valiosa está na frente**. Quando ela sai, a de trás é capturada.', SKEWER_B, [
          { text: 'Rei e dama pretos estão na mesma diagonal.' },
          { move: 'b1a2', text: '**Espeto!** O rei está em xeque e precisa sair.', arrows: [['a2', 'g8']] },
          { move: 'd5d6', text: 'O rei sai…' },
          { move: 'a2g8', text: '…e o bispo ganha a dama.' },
        ]),
        demo('Cravada absoluta', 'A peça da frente **não pode sair**: atrás dela está o **rei**.', PIN_ABS, [
          { text: 'Cavalo e rei pretos estão na mesma diagonal.' },
          { move: 'f1b5', text: '**Cravada!** O cavalo não pode se mover: deixaria o rei em xeque.', arrows: [['b5', 'e8']] },
        ]),
        demo('Cravada relativa', 'Atrás está uma peça **mais valiosa** (não o rei). Mover é legal, mas custa caro.', PIN_REL, [
          { text: 'Cavalo e dama na mesma diagonal.' },
          { move: 'c1g5', text: '**Cravada relativa.** Se o cavalo sair, perde-se a dama.', arrows: [['g5', 'd8']] },
        ]),
        theory('Espeto × cravada', 'Na **cravada**, a peça de **menor** valor está na frente. No **espeto**, a de **maior** valor. Por isso o espeto obriga a sair e a cravada prende.', PIN_DONE, { arrows: [['b5', 'e8']] }),
        name('r3k3/2N5/8/8/8/8/7P/4K3 b - - 0 1', [['c7', 'a8'], ['c7', 'e8']], 0, 'Dois alvos ao mesmo tempo.'),
        name(SKEWER_DONE, [['a2', 'g8']], 1, 'Quem está na frente vale mais ou menos?'),
        name(PIN_DONE, [['b5', 'e8']], 2, 'A peça da frente pode sair?'),
        mobile(PIN_DONE, 'c6', 'O cavalo preto pode se mover?', 'O rei ficaria em xeque?', 'Cravada **absoluta**: nenhum lance do cavalo é legal.'),
        mobile(PIN_REL_DONE, 'f6', 'O cavalo preto pode, pelas regras, se mover?', 'Atrás dele está a dama, não o rei.', 'Cravada **relativa**: é legal, mas perde a dama.'),
        solve('play', FORK_N, 'Garfo de cavalo', 'Ataquem rei e torre.', 'Uma casa em L de e8 e de a8.', { accept: ['d5c7'] }),
        solve('play', FORK_P, 'Garfo de peão', 'Ataquem duas peças com o peão.', 'Um passo basta.', { accept: ['d3d4'] }),
        solve('play', FORK_Q, 'Garfo de dama', 'Xeque e ataque à torre.', 'Uma casa na fileira 8 que também olhe a5.', { accept: ['d1d8'] }),
        solve('play', FORK_B, 'Garfo das pretas', 'Vez das pretas. Ataquem rei e torre.', 'O cavalo vai perto do rei.', { accept: ['d4c2'], orientation: 'b' }),
        solve('play', SKEWER_R, 'Espeto de torre', 'Rei e dama estão na mesma coluna.', 'A torre vai para a coluna d.', { accept: ['h1d1'] }),
        solve('play', SKEWER_B, 'Espeto de bispo', 'Usem a grande diagonal clara.', 'Rei em d5, dama em g8.', { accept: ['b1a2'] }),
        solve('play', PIN_ABS, 'Cravem o cavalo', 'Prendam o cavalo ao rei.', 'Diagonal c6, d7, e8.', { accept: ['f1b5'] }),
        solve('play', PIN_HIT, 'Aproveitem a cravada', 'A peça cravada não pode fugir. Ataquem-na com algo menor!', 'O peão pode atacar c6.', { accept: ['d4d5'] }),
        ask('O que fazer com uma peça cravada do adversário?', ['Atacá-la de novo', 'Ignorá-la', 'Trocar a peça que crava'], 0, 'Ela não pode fugir.'),
      ],
    },
  ],
};
