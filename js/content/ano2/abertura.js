// 2º ano, módulo 5 — Abertura. A sequência é a definida pelo professor.
import { Game, START } from '../../core/game.js';
import { theory, demo, ask, solve } from './passos.js';

export const NAME = 'Abertura Ruy Lopes';

// [lance, notação, explicação]
export const LINE = [
  ['e2e4', '1. e4', 'o peão ocupa o **centro**.'],
  ['e7e5', '1… e5', 'as pretas também ocupam o centro.'],
  ['g1f3', '2. Cf3', 'o cavalo se desenvolve e ataca e5.'],
  ['b8c6', '2… Cc6', 'o cavalo preto protege e5.'],
  ['b1c3', '3. Cc3', 'o outro cavalo se desenvolve e protege e4.'],
  ['g8f6', '3… Cf6', 'o cavalo preto ataca e4.'],
  ['f1c4', '4. Bc4', 'o bispo sai e mira f7.'],
  ['f8c5', '4… Bc5', 'o bispo preto mira f2.'],
  ['d2d3', '5. d3', 'protege e4 e abre caminho para o outro bispo.'],
  ['d7d6', '5… d6', 'as pretas fazem o mesmo.'],
  ['h2h3', '6. h3', 'impede que uma peça preta chegue a g4.'],
  ['h7h6', '6… h6', 'impede que uma peça branca chegue a g5.'],
  ['e1g1', '7. O-O', 'as brancas fazem o **roque** pequeno.'],
  ['e8g8', '7… O-O', 'as pretas também. Reis protegidos!'],
];

/** Posição depois de n lances da sequência. */
export function after(n) {
  const g = new Game(START, 'match');
  LINE.slice(0, n).forEach(([m]) => g.move(m.slice(0, 2), m.slice(2, 4)));
  return g.fen;
}
/** Pergunta: qual é o lance de número n (a partir de 0)? */
export const next = (n, hint) => {
  const [move, san] = LINE[n];
  const black = n % 2 === 1;
  return solve('play', after(n), `Lance ${Math.floor(n / 2) + 1} das ${black ? 'pretas' : 'brancas'}`, 'Qual é o próximo lance da abertura?', hint, { accept: [move], explain: `**${san}**`, orientation: black ? 'b' : undefined });
};

export const abertura = {
  id: 'abertura',
  title: NAME,
  piece: 'wB',
  color: '#1d6b4a',
  story: 'Como começar bem a partida.',
  goal: 'Aprender a sequência da abertura e a ideia de cada lance.',
  lessons: [
    {
      id: 'ruy-lopes', title: NAME, kind: 'aula', piece: 'wB',
      steps: [
        theory('O começo da partida', 'Na abertura temos **três objetivos**: ocupar o **centro**, **desenvolver** as peças e **proteger o rei** com o roque.', START, { marks: { hl: ['d4', 'e4', 'd5', 'e5'] } }),
        demo('Lance por lance', 'Acompanhem a sequência e a ideia de cada lance.', START, [
          { text: 'Posição inicial.' },
          ...LINE.map(([move, san, why]) => ({ move, text: `**${san}**: ${why}` })),
        ]),
        theory('A posição final', 'Os dois lados ocuparam o centro, saíram com cavalos e bispos e fizeram o roque.', after(14)),
        theory('Quem usa', 'A Ruy Lopes é uma abertura das **brancas**: elas jogam primeiro e escolhem o caminho. As pretas **copiam** cada lance, para os dois lados treinarem a abertura.', after(2), { marks: { hl: ['e4', 'e5'] } }),
        ask('Quais são os objetivos da abertura?', ['Centro, desenvolvimento e roque', 'Capturar todos os peões', 'Mover só a dama'], 0, 'São três.'),
        ask('Quem escolhe a Abertura Ruy Lopes?', ['As brancas', 'As pretas', 'Ninguém'], 0, 'Quem joga primeiro?'),
        next(0, 'Um peão ocupa o centro.'),
        next(1, 'As pretas fazem igual.'),
        next(2, 'Um cavalo ataca e5.'),
        next(3, 'Um cavalo preto protege e5.'),
        next(4, 'O outro cavalo protege e4.'),
        next(6, 'Um bispo mira f7.'),
        next(7, 'O bispo preto mira f2.'),
        next(8, 'Um peão protege e4.'),
        ask('Para que serve o lance h3?', ['Impedir uma peça preta em g4', 'Dar xeque', 'Abrir a coluna e'], 0, 'Olhem a casa g4.', { board: { fen: after(11) } }),
        next(12, 'É hora de proteger o rei.'),
        next(13, 'As pretas também protegem o rei.'),
      ],
    },
  ],
};
