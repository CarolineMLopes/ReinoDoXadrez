// 5º ano, módulo 4 — Pastorzinho
import { START } from '../../core/game.js';
import { theory, demo, ask, yesNo, solve, mate } from '../ano2/passos.js';
import { READY, DONE, THREAT, THREAT_F3, EARLY } from '../ano2/pastorzinho.js';

const HELD = 'r1bqkb1r/pppp1p1p/2n2np1/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 2 5';

export const pastorzinho = {
  id: 'pastorzinho',
  title: 'Pastorzinho',
  piece: 'wQ',
  color: '#a8480f',
  story: 'Armadilha, defesa e crítica.',
  goal: 'Executar, refutar e avaliar criticamente o Pastorzinho.',
  lessons: [
    {
      id: 'pastorzinho', title: 'Pastorzinho', kind: 'aula', piece: 'wQ',
      steps: [
        theory('O alvo', '**f7** (e **f2**, para as brancas) só é defendida pelo **rei**. Dois atacantes contra um defensor: ameaça real.', START, { marks: { danger: ['f7', 'f2'] } }),
        demo('A execução', 'Observe como cada lance cria um atacante.', START, [
          { text: 'Posição inicial.' },
          { move: 'e2e4', text: '**1. e4**' },
          { move: 'e7e5', text: '**1… e5**' },
          { move: 'f1c4', text: '**2. Bc4**: atacante 1.', arrows: [['c4', 'f7']] },
          { move: 'b8c6', text: '**2… Cc6**' },
          { move: 'd1h5', text: '**3. Dh5**: atacante 2.', arrows: [['h5', 'f7']] },
          { move: 'g8f6', text: '**3… Cf6??** ignora a ameaça.' },
          { move: 'h5f7', text: '**4. Dxf7#**' },
        ]),
        theory('A lógica do mate', 'Capturar? O **bispo** protege. Bloquear? A dama está **encostada**. Fugir? Todas as casas estão **controladas ou ocupadas**.', DONE, { marks: { danger: ['e7'] }, arrows: [['c4', 'f7']] }),
        demo('A refutação', 'As pretas defendem **ganhando tempos**.', THREAT, [
          { text: 'Ameaça: Dxf7#.', arrows: [['h5', 'f7'], ['c4', 'f7']] },
          { move: 'g7g6', text: '**3… g6** ataca a dama: ela **gasta um lance** para sair.' },
          { move: 'h5f3', text: '**4. Df3** renova a ameaça.', arrows: [['f3', 'f7']] },
          { move: 'g8f6', text: '**4… Cf6** defende **desenvolvendo**.' },
        ]),
        theory('Balanço', 'As pretas já têm **dois cavalos** em jogo; as brancas moveram a **dama duas vezes** e ela ainda atrapalha o cavalo em **f3**. Quem ganhou tempo?', HELD, { marks: { ring: ['c6', 'f6', 'f3'] } }),
        theory('Prevenção', '**2… Cf6** controla h5 e ataca e4: a armadilha nem começa.', EARLY, { arrows: [['g8', 'f6'], ['f6', 'h5'], ['f6', 'e4']] }),
        ask('Em xadrez, o que é “ganhar um tempo”?', ['Fazer um lance útil que obriga o outro a responder', 'Jogar mais rápido', 'Pedir empate'], 0, 'Lembrem de g6 atacando a dama.'),
        mate(READY, 'Qual peça protege f7?', 'Executem'),
        solve('play', THREAT, 'Refutem', 'Vez das pretas. Escolham um lance e justifiquem.', 'Bloquear com tempo ou proteger f7.', { accept: ['g7g6', 'd8e7', 'd8f6'], orientation: 'b' }),
        solve('play', THREAT_F3, 'De novo', 'Vez das pretas. Defendam desenvolvendo.', 'Qual peça menor fecha a coluna f?', { accept: ['g8f6'], orientation: 'b' }),
        solve('play', EARLY, 'Previnam', 'Vez das pretas. Impeçam a armadilha atacando e4.', 'Um cavalo controla h5.', { accept: ['g8f6'], orientation: 'b' }),
        yesNo('Na posição do balanço, as brancas têm mais peças desenvolvidas?', false, 'Contem cavalos e bispos fora de casa.', { board: { fen: HELD } }),
        ask('Qual é a melhor crítica ao Pastorzinho?', ['Depende de um erro do adversário', 'É contra as regras', 'Só funciona com as pretas'], 0, 'E se ele não errar?'),
        ask('Desafio: qual lance as pretas poderiam tentar contra f2, imitando a ideia?', ['Bc5 e Dh4 ou Df6', 'Ta8 e Tb8', 'a6 e b5'], 0, 'Bispo e dama mirando f2.'),
      ],
    },
  ],
};
