// 2º ano, módulo 5 — Abertura. A sequência é a definida pelo professor.
import { Game, START } from '../../core/game.js';
import { theory, demo, ask, solve } from './passos.js';

export const NAME = 'Abertura Ruy Lopes';

// [lance, notação, explicação, frase sem nome de casa (1º e 2º ano)]
// Peças numeradas (1º e 2º ano): cavalo, bispo e torre do lado do rei são o número 1; do lado da dama, o número 2.
export const LINE = [
  ['e2e4', '1. e4', 'o peão ocupa o **centro**.', 'O **peão do rei** anda duas casas e ocupa o **centro**.'],
  ['e7e5', '1… e5', 'as pretas também ocupam o centro.', 'As pretas também: o **peão do rei** ocupa o centro.'],
  ['g1f3', '2. Cf3', 'o cavalo se desenvolve e ataca e5.', 'O **Cavalo 1** sai e ataca o peão preto do centro.'],
  ['b8c6', '2… Cc6', 'o cavalo preto protege e5.', 'O **Cavalo 2** preto sai e protege o peão do centro.'],
  ['b1c3', '3. Cc3', 'o outro cavalo se desenvolve e protege e4.', 'O **Cavalo 2** sai e protege o peão do centro.'],
  ['g8f6', '3… Cf6', 'o cavalo preto ataca e4.', 'O **Cavalo 1** preto sai e ataca o peão branco do centro.'],
  ['f1c4', '4. Bc4', 'o bispo sai e mira f7.', 'O **Bispo 1** sai e mira o peão que fica ao lado do rei preto.'],
  ['f8c5', '4… Bc5', 'o bispo preto mira f2.', 'O **Bispo 1** preto mira o peão que fica ao lado do rei branco.'],
  ['d2d3', '5. d3', 'protege e4 e abre caminho para o outro bispo.', 'O **peão da dama** anda uma casa: protege o peão do centro e abre caminho para o **Bispo 2**.'],
  ['d7d6', '5… d6', 'as pretas fazem o mesmo.', 'As pretas fazem o mesmo.'],
  ['h2h3', '6. h3', 'impede que uma peça preta chegue a g4.', 'O **peão da torre** anda uma casa: impede que uma peça preta chegue perto do rei branco.'],
  ['h7h6', '6… h6', 'impede que uma peça branca chegue a g5.', 'As pretas fazem o mesmo, do lado delas.'],
  ['e1g1', '7. O-O', 'as brancas fazem o **roque** pequeno.', 'As brancas fazem o **roque** pequeno: o rei e a **Torre 1** trocam de lado.'],
  ['e8g8', '7… O-O', 'as pretas também. Reis protegidos!', 'As pretas também. Reis protegidos!'],
];

/** Posição depois de n lances da sequência. */
export function after(n) {
  const g = new Game(START, 'match');
  LINE.slice(0, n).forEach(([m]) => g.move(m.slice(0, 2), m.slice(2, 4)));
  return g.fen;
}
// Números das peças repetidas na posição inicial: lado do rei = 1, lado da dama = 2.
const NUM_INICIAL = { g1: '1', f1: '1', h1: '1', b1: '2', c1: '2', a1: '2', g8: '1', f8: '1', h8: '1', b8: '2', c8: '2', a8: '2' };
const ROQUE_TORRE = { e1g1: ['h1', 'f1'], e1c1: ['a1', 'd1'], e8g8: ['h8', 'f8'], e8c8: ['a8', 'd8'] };

/** Números dos cavalos, bispos e torres depois de n lances: cada número acompanha a sua peça. */
export function numerosDepois(n) {
  const num = { ...NUM_INICIAL };
  const mover = (de, para) => { delete num[para]; if (num[de]) { num[para] = num[de]; delete num[de]; } };
  LINE.slice(0, n).forEach(([m]) => {
    mover(m.slice(0, 2), m.slice(2, 4));
    if (ROQUE_TORRE[m]) mover(...ROQUE_TORRE[m]);
  });
  return num;
}

/** Primeira tela da sequência: na versão sem nome de casa, as peças já aparecem numeradas. */
export const telaInicial = { text: 'Posição inicial.', semCasas: { text: 'Posição inicial. Os **cavalos**, os **bispos** e as **torres** têm número: do lado do **rei** é o **1**, do lado da **dama** é o **2**.', labels: NUM_INICIAL } };

/** Tela da sequência: com a notação (3º ano em diante) e a versão sem nome de casa (1º e 2º ano), com as peças numeradas. */
export const telaDoLance = ([move, san, why, sem], k) => ({ move, text: `**${san}**: ${why}`, semCasas: { text: sem, labels: numerosDepois(k + 1) } });

/** Pergunta: qual é o lance de número n (a partir de 0)? semDica: a dica sem nome de casa. */
export const next = (n, hint, semDica) => {
  const [move, san, , sem] = LINE[n];
  const black = n % 2 === 1;
  return solve('play', after(n), `Lance ${Math.floor(n / 2) + 1} das ${black ? 'pretas' : 'brancas'}`, 'Qual é o próximo lance da abertura?', hint, { accept: [move], explain: `**${san}**`, orientation: black ? 'b' : undefined, semCasas: { explain: sem, hint: semDica ?? hint } });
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
          telaInicial,
          ...LINE.map(telaDoLance),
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
