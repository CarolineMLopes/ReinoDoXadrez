// 2º ano, módulo 4 — Roque
import { Game } from '../../core/game.js';
import { theory, demo, ask, yesNo, solve } from './passos.js';

const FREE = 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1';
const BARE = '4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1';
const BLOCKED = '4k3/8/8/8/8/8/8/R3KB1R w KQ - 0 1';
const CHECKED = '4r1k1/8/8/8/8/8/8/R3K2R w KQ - 0 1';
const PASSING = '5rk1/8/8/8/8/8/8/R3K2R w KQ - 0 1';
const LANDING = '2k3r1/8/8/8/8/8/8/R3K2R w KQ - 0 1';
const ROOK_HIT = '1r4k1/8/8/8/8/8/8/R3K2R w KQ - 0 1';

/** Pergunta com resposta calculada pelas regras. side: 'k' pequeno, 'q' grande */
export const can = (fen, side, hint) => yesNo(`As brancas podem fazer o roque ${side === 'k' ? 'pequeno' : 'grande'}?`,
  new Game(fen, 'match').allMoves().some(m => m.flags.includes(side)), hint, { board: { fen } });

export const roque = {
  id: 'roque',
  title: 'Roque',
  piece: 'bK',
  color: '#6a3fa5',
  story: 'O lance que protege o rei.',
  goal: 'Aprender a fazer o roque e a reconhecer o que o impede.',
  lessons: [
    {
      id: 'roque', title: 'Roque', kind: 'aula', piece: 'wK',
      steps: [
        theory('Para que serve?', 'O roque **protege o rei** e **coloca a torre no jogo**. É o único lance em que **duas peças** se movem ao mesmo tempo.', FREE, { marks: { ring: ['e1', 'a1', 'h1'] } }),
        demo('Roque pequeno (O-O)', 'Para o lado da torre **mais próxima** do rei.', FREE, [
          { text: 'O rei anda **duas casas** na direção da torre…', arrows: [['e1', 'g1']] },
          { text: '…e a torre passa para o **outro lado** do rei.', arrows: [['e1', 'g1'], ['h1', 'f1']] },
          { move: 'e1g1', text: 'Pronto: rei em **g1** e torre em **f1**.' },
        ]),
        demo('Roque grande (O-O-O)', 'Para o lado da torre **mais distante** do rei.', FREE, [
          { text: 'O rei também anda **duas casas**.', arrows: [['e1', 'c1']] },
          { text: 'E a torre passa para o outro lado.', arrows: [['e1', 'c1'], ['a1', 'd1']] },
          { move: 'e1c1', text: 'Pronto: rei em **c1** e torre em **d1**.' },
        ]),
        theory('Passo a passo', 'Primeiro mova o **rei** duas casas, depois a **torre**. As pretas fazem igual, na fileira 8.', 'r3k2r/8/8/8/8/8/8/4K3 b kq - 0 1', { arrows: [['e8', 'g8'], ['e8', 'c8']] }),
        ask('Para que serve o roque?', ['Proteger o rei e ativar a torre', 'Capturar duas peças', 'Promover um peão'], 0, 'Pensem na segurança do rei.'),
        ask('Quantas casas o rei anda no roque?', ['Duas', 'Uma', 'Três'], 0, 'Nos dois roques é igual.'),
        ask('Quais peças participam do roque?', ['Rei e torre', 'Rei e dama', 'Torre e bispo'], 0, 'São duas peças em um lance.'),
        { type: 'tap', fen: '4k3/8/8/8/8/8/8/R3K2R', answer: ['g1'], title: 'Roque pequeno', text: 'Em que casa o rei branco termina?', hint: 'Duas casas na direção da torre de h1.' },
        { type: 'tap', fen: '4k3/8/8/8/8/8/8/R3K2R', answer: ['c1'], title: 'Roque grande', text: 'Em que casa o rei branco termina?', hint: 'Duas casas na direção da torre de a1.' },
        { type: 'tap', fen: '4k3/8/8/8/8/8/8/R3K2R', answer: ['f1'], title: 'E a torre?', text: 'No roque pequeno, em que casa a torre termina?', hint: 'Do outro lado do rei.' },
        solve('castleK', FREE, 'Façam o roque pequeno', 'Qual é o lance do rei?', 'O rei anda duas casas para a direita.'),
        solve('castleQ', FREE, 'Façam o roque grande', 'Qual é o lance do rei?', 'O rei anda duas casas para a esquerda.'),
        solve('castleK', 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R b KQkq - 0 1', 'Agora as pretas', 'Façam o roque pequeno das pretas.', 'O rei vai para g8.', { orientation: 'b' }),
        demo('1. O rei já se moveu', 'Se o rei saiu da casa, o roque está **perdido para sempre**, mesmo que ele volte.', BARE, [
          { text: 'Aqui o roque ainda é possível.' },
          { move: 'e1e2', text: 'O rei se moveu.' },
          { move: 'e8e7', text: 'As pretas jogam.' },
          { move: 'e2e1', text: 'O rei voltou…' },
          { move: 'e7e8', text: '…mas **não pode mais** fazer o roque.', marks: { danger: ['e1'] } },
        ]),
        demo('2. A torre já se moveu', 'Se a torre saiu, não há mais roque **com aquela torre**.', BARE, [
          { text: 'A torre de h1 vai sair e voltar.' },
          { move: 'h1h2', text: 'Saiu.' },
          { move: 'e8e7', text: 'As pretas jogam.' },
          { move: 'h2h1', text: 'Voltou.' },
          { move: 'e7e8', text: 'Não há mais roque pequeno. O **grande** ainda vale!', marks: { danger: ['h1'], hl: ['a1'] } },
        ]),
        theory('3. Peça no caminho', 'Não pode haver **nenhuma peça** entre o rei e a torre.', BLOCKED, { marks: { danger: ['f1'] } }),
        theory('4. O rei está em xeque', 'Não se pode fazer o roque para **fugir do xeque**.', CHECKED, { arrows: [['e8', 'e1']] }),
        theory('5. O rei passa por casa atacada', 'A torre preta ataca **f1**, por onde o rei passaria.', PASSING, { marks: { danger: ['f1'] }, arrows: [['f8', 'f1']] }),
        theory('6. O rei termina em xeque', 'A torre preta ataca **g1**, onde o rei terminaria.', LANDING, { marks: { danger: ['g1'] }, arrows: [['g8', 'g1']] }),
        theory('Para sempre ou por enquanto?', '**Para sempre**: rei ou torre já se moveu. **Por enquanto**: peça no caminho, rei em xeque, casa atacada. Esses podem passar!', BARE),
        ask('O rei saiu e voltou para a casa dele. E o roque?', ['Perdido para sempre', 'Ainda pode', 'Só o grande'], 0, 'Ele já se moveu.'),
        ask('Qual destes impede o roque só por enquanto?', ['Uma peça no caminho', 'O rei já se moveu', 'A torre já se moveu'], 0, 'Ela pode sair da frente.'),
        can(BARE, 'k', 'Confiram os seis fatores.'),
        can(BLOCKED, 'k', 'O caminho está livre?'),
        can(BLOCKED, 'q', 'O bispo está do outro lado.'),
        can(CHECKED, 'k', 'O rei está em xeque?'),
        can(PASSING, 'k', 'Por onde o rei passa?'),
        can(PASSING, 'q', 'A torre preta ataca o caminho deste lado?'),
        can(LANDING, 'k', 'Onde o rei termina?'),
        can(ROOK_HIT, 'q', 'A casa b1 está atacada, mas o rei não passa por ela.'),
      ],
    },
  ],
};
