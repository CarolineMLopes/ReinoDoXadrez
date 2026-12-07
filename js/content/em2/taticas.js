// 6º ao EM, Intermediário — Garfo, espeto, cravada, xeque descoberto e xeque duplo
import { Game, START } from '../../core/game.js';
import { theory, demo, ask, yesNo, solve, mate } from '../ano2/passos.js';
import { pos, notation } from '../abertura.js';

const NAMES = ['Garfo', 'Espeto', 'Cravada'];
const FORK_N = 'r3k3/8/8/3N4/8/8/7P/4K3 w - - 0 1';
const FORK_P = '4k3/8/8/2r1b3/8/3P4/8/4K3 w - - 0 1';
const FORK_Q = '6k1/5pp1/7p/r7/8/8/8/3Q2K1 w - - 0 1';
const SKEWER_R = '8/8/8/2k4q/8/8/6K1/R7 w - - 0 1';
const SKEWER_B = '6q1/8/8/3k4/8/8/7P/KB6 w - - 0 1';
const PIN_HIT = '4k3/8/2n5/1B6/3P4/8/8/4K3 w - - 0 1';
const PIN_REL = '3qk3/8/5n2/6B1/8/8/8/4K3 b - - 0 1';
const PIN_ABS = '4k3/8/2n5/1B6/8/8/8/4K3 b - - 0 1';
const PINNED_PAWN = pos(['e2e4', 'c7c6', 'd2d4', 'd7d5', 'b1c3', 'd5e4', 'c3e4', 'b8d7', 'd1e2', 'g8f6']);
const legalMoves = (fen, sq) => new Game(fen, 'match').movesFrom(sq).length > 0;

export const taticas = {
  id: 'taticas',
  title: 'Garfo, espeto e cravada',
  piece: 'bN',
  color: '#b0336b',
  story: 'Ataques múltiplos e em linha.',
  goal: 'Reconhecer, criar e explorar garfos, espetos e cravadas.',
  lessons: [
    {
      id: 'taticas', title: 'Garfo, espeto e cravada', kind: 'aula', piece: 'wN',
      steps: [
        demo('Garfo', 'Dois alvos, uma resposta. Procure **xeques** e **peças sem defesa**.', FORK_Q, [
          { text: 'Rei em g8, torre de a5 **sem defesa**. Há uma casa que ataca os dois?' },
          { move: 'd1d8', text: '**Dd8+**: garfo na fileira e na diagonal.', arrows: [['d8', 'g8'], ['d8', 'a5']] },
          { move: 'g8h7', text: 'O rei sai…' },
          { move: 'd8a5', text: '…e a torre cai.' },
        ]),
        demo('Espeto', 'A peça **mais valiosa** está na frente.', SKEWER_R, [
          { text: 'Rei e dama na mesma fileira.' },
          { move: 'a1a5', text: '**Ta5+**: o rei precisa sair da fileira.', arrows: [['a5', 'h5']] },
          { move: 'c5d4', text: 'O rei sai…' },
          { move: 'a5h5', text: '…e a dama cai.' },
        ]),
        demo('Cravada: explorar', 'Peça cravada é **má defensora** e **alvo fixo**.', PIN_HIT, [
          { text: 'O cavalo de c6 está cravado.', arrows: [['b5', 'e8']] },
          { move: 'd4d5', text: '**d5**: atacado por um peão, ele não pode fugir.' },
        ]),
        theory('Peça cravada não defende', 'O peão de **e7** está cravado pela dama: **não pode capturar** em d6. Por isso há um mate surpreendente.', PINNED_PAWN, { arrows: [['e2', 'e7']], marks: { ring: ['e7', 'd6'] } }),
        theory('Método de busca', '**1.** Xeques possíveis. **2.** Peças sem defesa. **3.** Peças na mesma linha. **4.** Combine os três.', FORK_N, { marks: { ring: ['e8', 'a8'] } }),
        ask('Em uma cravada absoluta, o que está atrás?', ['O rei', 'A dama', 'Uma torre'], 0, 'Por isso é proibido sair.'),
        ask('Que tática é esta?', NAMES, 1, 'Compare os valores.', { keep: true, board: { fen: pos(['a1a5'], SKEWER_R), arrows: [['a5', 'h5']] } }),
        yesNo('O cavalo de f6 pode legalmente se mover?', legalMoves(PIN_REL, 'f6'), 'O que está atrás dele?', { board: { fen: PIN_REL }, explain: 'Cravada relativa: é legal, mas perde a dama.' }),
        yesNo('E o cavalo de c6?', legalMoves(PIN_ABS, 'c6'), 'O que está atrás dele?', { board: { fen: PIN_ABS }, explain: 'Cravada absoluta.' }),
        solve('play', FORK_N, 'Garfo', 'Ataquem rei e torre.', 'Cavalo.', { accept: ['d5c7'] }),
        solve('play', FORK_P, 'Garfo econômico', 'Com a peça menos valiosa.', 'Peão.', { accept: ['d3d4'] }),
        solve('play', FORK_Q, 'Garfo à distância', 'Xeque e torre solta.', 'Fileira 8 e diagonal.', { accept: ['d1d8'] }),
        solve('play', SKEWER_R, 'Espeto', 'Rei e dama na fileira 5.', 'Torre.', { accept: ['a1a5'] }),
        solve('play', SKEWER_B, 'Espeto na diagonal', 'Ganhem a dama.', 'Bispo na grande diagonal.', { accept: ['b1a2'] }),
        solve('play', PIN_HIT, 'Alvo fixo', 'Ataquem a peça cravada.', 'Com um peão.', { accept: ['d4d5'] }),
        mate(PINNED_PAWN, 'O peão de e7 está cravado.', 'Desafio: mate graças à cravada'),
      ],
    },
  ],
};

// ---------- Xeque descoberto ----------
const DISC_Q = '4k3/8/8/8/q3N3/8/8/4R1K1 w - - 0 1';
const DISC_B = '4k3/1q6/8/8/4B3/8/8/4R1K1 w - - 0 1';
const MILL = '5r1k/p4pR1/5B2/8/8/8/8/6K1 w - - 0 1';
const NOT_DISC = '4k3/8/8/8/4N3/8/8/R5K1 w - - 0 1';

export const descoberto = {
  id: 'descoberto',
  title: 'Xeque descoberto',
  piece: 'wB',
  color: '#7a4a12',
  story: 'A peça escondida ataca.',
  goal: 'Criar e explorar xeques descobertos.',
  lessons: [
    {
      id: 'descoberto', title: 'Xeque descoberto', kind: 'aula', piece: 'wB',
      steps: [
        demo('A ideia', 'Uma peça **sai da linha** e descobre o ataque de outra ao rei.', DISC_B, [
          { text: 'A torre aponta para o rei, mas o bispo está no meio.', arrows: [['e1', 'e8']] },
          { move: 'e4b7', text: '**Bxb7+**: o xeque é da **torre**; o bispo capturou a dama de graça!', arrows: [['e1', 'e8']] },
        ]),
        theory('Por que é tão forte?', 'O adversário **é obrigado** a responder ao xeque. A peça que se moveu ganha um **lance livre**: captura, ataca ou se reposiciona.', DISC_Q, { arrows: [['e1', 'e8']] }),
        demo('Atacar com tempo', 'Sem captura imediata, a peça móvel **ataca** algo valioso.', DISC_Q, [
          { text: 'A dama preta está em a4.' },
          { move: 'e4c5', text: '**Cc5+**: xeque da torre e ataque à dama.', arrows: [['e1', 'e8'], ['c5', 'a4']] },
        ]),
        demo('O moinho', 'Xeques descobertos **alternados** que capturam tudo.', MILL, [
          { text: 'Torre e bispo formam o moinho.' },
          { move: 'g7f7', text: '**Txf7+** descoberto: ganha um peão.' },
          { move: 'h8g8', text: '…Rg8' },
          { move: 'f7g7', text: '**Tg7+**: volta ao lugar com xeque.' },
          { move: 'g8h8', text: '…Rh8' },
          { move: 'g7a7', text: '**Txa7+** descoberto: ganha outro. E continua…' },
        ]),
        theory('Como reconhecer', 'Procure uma **torre, bispo ou dama** sua na mesma linha do rei inimigo, com **uma só peça sua** no meio.', DISC_B, { marks: { ring: ['e1', 'e4', 'e8'] } }),
        ask('Quem dá o xeque em um xeque descoberto?', ['A peça de trás', 'A peça que se moveu', 'As duas sempre'], 0, 'A que foi descoberta.'),
        yesNo('Nesta posição, as brancas têm um xeque descoberto?', false, 'A torre está na linha do rei?', { board: { fen: NOT_DISC } }),
        yesNo('E nesta?', true, 'Torre, cavalo e rei na mesma coluna.', { board: { fen: DISC_Q } }),
        solve('play', DISC_B, 'Lance livre', 'Usem o xeque descoberto para ganhar a dama.', 'O bispo alcança b7.', { accept: ['e4b7'] }),
        solve('play', DISC_Q, 'Ataque com tempo', 'Xeque descoberto atacando a dama.', 'De quais casas o cavalo ataca a4?', { accept: ['e4c5', 'e4c3'] }),
        solve('play', MILL, 'Moinho', 'Comecem o moinho ganhando um peão.', 'A torre sai da diagonal do bispo.', { accept: ['g7f7'] }),
        solve('play', pos(['g7f7', 'h8g8'], MILL), 'Moinho: volta', 'Continuem com xeque.', 'A torre volta a g7.', { accept: ['f7g7'] }),
        ask('Por que a torre, no moinho, não pode ser capturada em f7?', ['O rei está em xeque do bispo', 'Ela está protegida pelo rei', 'A regra proíbe'], 0, 'É preciso responder ao xeque.'),
        ask('Como se defender de um descoberto iminente?', ['Tirar o rei da linha antes', 'Atacar a dama', 'Avançar um peão qualquer'], 0, 'Prevenir.'),
      ],
    },
  ],
};

// ---------- Xeque duplo ----------
const DOUBLE = '4k3/8/8/8/4N3/8/8/4R1K1 w - - 0 1';
const RETI = ['e2e4', 'c7c6', 'd2d4', 'd7d5', 'b1c3', 'd5e4', 'c3e4', 'g8f6', 'd1d3', 'e7e5', 'd4e5', 'd8a5', 'c1d2', 'a5e5', 'e1c1', 'f6e4'];
const RETI_POS = pos(RETI);
const RETI_2 = pos([...RETI, 'd3d8', 'e8d8']);
const RETI_3 = pos([...RETI, 'd3d8', 'e8d8', 'd2g5', 'd8c7']);
const RETI_4 = pos([...RETI, 'd3d8', 'e8d8', 'd2g5', 'd8e8']);

export const duplo = {
  id: 'duplo',
  title: 'Xeque duplo',
  piece: 'wQ',
  color: '#8a1f3d',
  story: 'O xeque mais forte.',
  goal: 'Entender por que o xeque duplo obriga o rei a se mover e usá-lo para dar mate.',
  lessons: [
    {
      id: 'duplo', title: 'Xeque duplo', kind: 'aula', piece: 'wQ',
      steps: [
        demo('Dois xeques de uma vez', 'É um descoberto em que a peça móvel **também** dá xeque.', DOUBLE, [
          { text: 'Cavalo e torre alinhados com o rei.' },
          { move: 'e4f6', text: '**Cf6+**: xeque do cavalo **e** da torre.', arrows: [['e1', 'e8'], ['f6', 'e8']] },
        ]),
        theory('Só resta fugir', 'Capturar uma peça deixa a outra dando xeque; bloquear uma linha não resolve o cavalo. **O rei tem de se mover**, mesmo com as peças atacantes desprotegidas.', pos(['e4f6'], DOUBLE), { arrows: [['e1', 'e8'], ['f6', 'e8']] }),
        demo('Uma joia: o mate de Réti', 'Réti – Tartakower, Viena, 1910.', START, [
          { text: 'Posição inicial.' },
          ...RETI.map((move, n) => ({ move, text: n === 15 ? '**8… Cxe4??** parece ganhar uma peça.' : n === 14 ? '**8. O-O-O**: a torre chega à coluna d.' : `**${Math.floor(n / 2) + 1}${n % 2 ? '…' : '.'} ${notation(pos(RETI.slice(0, n)), move)}**` })),
          { move: 'd3d8', text: '**9. Dd8+!!** Sacrifício da dama.' },
          { move: 'e8d8', text: '**9… Rxd8**: forçado.' },
          { move: 'd2g5', text: '**10. Bg5+**: **xeque duplo** de bispo e torre!', arrows: [['g5', 'd8'], ['d1', 'd8']] },
          { move: 'd8c7', text: '**10… Rc7**' },
          { move: 'g5d8', text: '**11. Bd8#**' },
        ]),
        theory('O padrão', 'Sacrificar para **atrair** o rei à linha e dar o **xeque duplo**. Atração + duplo = mate.', RETI_2, { arrows: [['d2', 'g5'], ['d1', 'd8']] }),
        ask('Contra um xeque duplo, qual defesa existe?', ['Só mover o rei', 'Bloquear', 'Capturar a peça mais valiosa'], 0, 'Dois ataques.'),
        ask('Todo xeque duplo é também…', ['Um xeque descoberto', 'Um xeque-mate', 'Um garfo de peão'], 0, 'A peça de trás é descoberta.'),
        solve('play', DOUBLE, 'Deem xeque duplo', 'Há dois lances possíveis.', 'O cavalo também precisa atacar e8.', { accept: ['e4d6', 'e4f6'] }),
        solve('play', RETI_POS, 'O sacrifício', 'Encontrem o lance de Réti.', 'Atraiam o rei para a coluna d.', { accept: ['d3d8'] }),
        solve('play', RETI_2, 'O xeque duplo', 'Continuem.', 'O bispo sai da coluna d com xeque.', { accept: ['d2g5'] }),
        mate(RETI_3, 'O bispo tem mais um lance.', 'Se 10… Rc7'),
        mate(RETI_4, 'A coluna d está aberta.', 'Se 10… Re8'),
        yesNo('No xeque duplo, as duas peças atacantes podem estar sem defesa?', true, 'O rei não consegue capturar as duas no mesmo lance.'),
        ask('Que ideia aparece em 9. Dd8+?', ['Atração', 'Cravada', 'Afogamento'], 0, 'O rei é puxado para d8.'),
      ],
    },
  ],
};
