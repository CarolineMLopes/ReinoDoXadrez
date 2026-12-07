// 2º ano, módulo 2 — Pastorzinho
import { START } from '../../core/game.js';
import { theory, demo, ask, yesNo, solve, mate } from './passos.js';

export const READY = 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4';  // mate em f7
export const DONE = 'r1bqkb1r/pppp1Qpp/2n2n2/4p3/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 4';
const READY_F3 = 'r1bqkbnr/1ppp1ppp/p1n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 0 4';
export const THREAT = 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3';    // pretas se defendem
export const THREAT_F3 = 'r1bqkbnr/pppp1p1p/2n3p1/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR b KQkq - 1 4';
export const EARLY = 'rnbqkbnr/pppp1ppp/8/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR b KQkq - 1 2';

export const pastorzinho = {
  id: 'pastorzinho',
  title: 'Pastorzinho',
  piece: 'wQ',
  color: '#a8480f',
  story: 'Um mate rápido, e como não cair nele.',
  goal: 'Aprender a executar o Pastorzinho e, principalmente, a se defender dele.',
  lessons: [
    {
      id: 'pastorzinho', title: 'Pastorzinho', kind: 'aula', piece: 'wQ',
      steps: [
        theory('O ponto fraco: f7', 'No começo, a casa **f7** só é defendida pelo **rei**. É ali que o Pastorzinho ataca!', START, { marks: { danger: ['f7'] }, arrows: [['e8', 'f7']] }),
        demo('Como executar', 'O plano: **bispo** e **dama** atacam f7 juntos.', START, [
          { text: 'Posição inicial.' },
          { move: 'e2e4', text: '**1. e4**: abre caminho para a dama e o bispo.' },
          { move: 'e7e5', text: '**1… e5**: as pretas respondem no centro.' },
          { move: 'f1c4', text: '**2. Bc4**: o bispo mira f7.', arrows: [['c4', 'f7']] },
          { move: 'b8c6', text: '**2… Cc6**: as pretas desenvolvem o cavalo.' },
          { move: 'd1h5', text: '**3. Dh5**: agora a dama também mira f7.', arrows: [['c4', 'f7'], ['h5', 'f7']] },
          { move: 'g8f6', text: '**3… Cf6??**: as pretas não perceberam a ameaça!' },
          { move: 'h5f7', text: '**4. Dxf7#**: xeque-mate!', arrows: [['c4', 'f7']] },
        ]),
        theory('Por que é xeque-mate?', 'O rei **não pode capturar** a dama, porque o **bispo** a protege. E não tem casa para fugir.', DONE, { marks: { danger: ['e7'] }, arrows: [['c4', 'f7'], ['f7', 'e8']] }),
        demo('Outro caminho: a dama em f3', 'A dama também pode atacar f7 pela **coluna f**.', 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR w KQkq - 2 3', [
          { text: 'O bispo já está em c4.' },
          { move: 'd1f3', text: '**3. Df3**: a dama mira f7 pela coluna.', arrows: [['f3', 'f7'], ['c4', 'f7']] },
          { move: 'a7a6', text: '**3… a6??**: as pretas não defendem f7.' },
          { move: 'f3f7', text: '**4. Dxf7#**: xeque-mate!' },
        ]),
        ask('Quais peças trabalham juntas no Pastorzinho?', ['Dama e bispo', 'Duas torres', 'Cavalo e torre'], 0, 'Uma ataca e a outra protege.'),
        { type: 'tap', fen: START, answer: ['f7'], title: 'Qual é o ponto fraco das pretas?', text: 'Mostrem a casa atacada no Pastorzinho.', hint: 'Só o rei defende essa casa.' },
        ask('Para onde vai o bispo branco?', ['c4', 'b5', 'd3', 'e2'], 0, 'Dali ele mira f7.'),
        yesNo('O rei preto pode capturar a dama?', false, 'Quem protege a dama?', { board: { fen: DONE }, explain: 'O bispo protege a dama.' }),
        mate(READY, 'O bispo protege f7.', 'Executem o Pastorzinho!'),
        mate(READY_F3, 'A dama desce pela coluna f.', 'E com a dama em f3?'),
        theory('Como defender: percebam a ameaça', 'Quando **dama e bispo** miram **f7**, é preciso defender. Perguntem sempre: o que o adversário quer fazer?', THREAT, { marks: { danger: ['f7'] }, arrows: [['h5', 'f7'], ['c4', 'f7']] }),
        demo('O erro', 'Aqui **3… Cf6** não serve.', THREAT, [
          { text: 'Vez das pretas.' },
          { move: 'g8f6', text: 'Ataca a dama, mas **não defende f7**!' },
          { move: 'h5f7', text: 'Xeque-mate.' },
        ]),
        demo('Defesa 1: g6', 'O peão **bloqueia e ataca** a dama.', THREAT, [
          { text: 'Vez das pretas.' },
          { move: 'g7g6', text: '**3… g6**: fecha o caminho e ataca a dama.', arrows: [['g6', 'h5']] },
          { move: 'h5f3', text: '**4. Df3**: a dama ameaça f7 de novo!', arrows: [['f3', 'f7']] },
          { move: 'g8f6', text: '**4… Cf6**: agora o cavalo fecha a coluna f. Defendido!' },
        ]),
        demo('Defesa 2: De7', 'A dama preta **protege** f7.', THREAT, [
          { text: 'Vez das pretas.' },
          { move: 'd8e7', text: '**3… De7**: agora f7 tem dois defensores.', arrows: [['e7', 'f7'], ['e8', 'f7']] },
        ]),
        demo('Defesa 3: jogar antes', 'Ainda melhor: impedir a ideia **logo no 2º lance**.', EARLY, [
          { text: 'O bispo acabou de chegar a c4.' },
          { move: 'g8f6', text: '**2… Cf6**: o cavalo controla h5. Se a dama for para lá, é capturada!', arrows: [['f6', 'h5']] },
        ]),
        ask('O que fazer quando dama e bispo miram f7?', ['Defender f7', 'Atacar longe dali', 'Andar com um peão da ponta'], 0, 'A ameaça é mate.'),
        yesNo('Com a dama em h5, Cf6 defende f7?', false, 'O cavalo em f6 não protege f7.', { board: { fen: THREAT } }),
        solve('play', THREAT, 'Defendam-se!', 'Vez das pretas. Qual é uma boa defesa contra o mate?', 'g6 fecha o caminho; De7 protege f7.', { accept: ['g7g6', 'd8e7', 'd8f6'], orientation: 'b' }),
        solve('play', THREAT_F3, 'A dama foi para f3', 'Vez das pretas. Qual é uma boa defesa agora?', 'O cavalo pode fechar a coluna f.', { accept: ['g8f6', 'd8e7', 'd8f6'], orientation: 'b' }),
        ask('Depois de 2. Bc4, qual lance das pretas impede Dh5?', ['Cf6', 'a6', 'h6'], 0, 'O cavalo controla h5.', { board: { fen: EARLY } }),
        ask('Qual pergunta devemos fazer a cada lance?', ['O que o adversário quer fazer?', 'Qual peça é mais bonita?', 'Quantos peões eu tenho?'], 0, 'Assim ninguém cai em armadilha.'),
      ],
    },
  ],
};
