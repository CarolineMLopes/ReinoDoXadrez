// 5º ano, módulo 8 — Tipos de empate
import { Game } from '../../core/game.js';
import { theory, demo, ask, yesNo, solve, classify } from '../ano2/passos.js';

const SHUFFLE = 'r5k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1';
const PERPETUAL = '6k1/6p1/8/7Q/8/8/1rr2PPP/6K1 w - - 0 1';
const KB = '4k3/8/8/8/8/8/8/2B1K3 w - - 0 1';
const KNN = '4k3/8/8/8/8/8/8/1N2K1N1 w - - 0 1';
const KP = '4k3/8/8/8/8/8/4P3/4K3 w - - 0 1';
const KN = '4k3/8/8/8/8/8/8/1N2K3 w - - 0 1';
const KR = '4k3/8/8/8/8/8/8/R3K3 w - - 0 1';
const STALE = '8/8/8/8/8/5k2/5p2/5K2 w - - 0 1';
const CLASSES = ['mate', 'stalemate', 'check', 'none'];

const enough = (fen, hint, explain) => yesNo('É possível chegar a um xeque-mate com este material?', !new Game(fen, 'match').chess.isInsufficientMaterial(), hint, { board: { fen }, explain });
const round = n => ['d1e1', 'a8b8', 'e1d1', 'b8a8'].map((move, i) => ({ move, text: i === 3 ? `**${n}ª vez** a mesma posição.${n === 3 ? ' Pode-se **reivindicar o empate**.' : ''}` : ['As brancas andam…', '…as pretas também…', '…as brancas voltam…'][i] }));

export const empates = {
  id: 'empates',
  title: 'Tipos de empate',
  piece: 'bK',
  color: '#4a5a66',
  story: 'Regras e recursos de defesa.',
  goal: 'Aplicar as regras de empate e usá-las como recurso estratégico.',
  lessons: [
    {
      id: 'empates', title: 'Tipos de empate', kind: 'aula', piece: 'bK',
      steps: [
        theory('1. Acordo', 'Só **depois de 15 lances de cada lado** (15 das brancas e 15 das pretas). Propõe-se **depois de jogar** e **antes** de o adversário responder. Insistir na proposta é falta de respeito.', SHUFFLE),
        theory('2. Afogamento', 'Sem xeque e sem lance legal. É um **recurso de defesa** para quem está perdendo.', STALE, { marks: { danger: ['e1', 'g1', 'e2', 'g2'] } }),
        demo('3. Repetição de diagrama', 'Mesma posição, **três vezes**, com o mesmo lado a jogar e os **mesmos direitos** (roque, en passant).', SHUFFLE, [
          { text: '**1ª vez**, vez das brancas.' }, ...round(2), ...round(3),
        ]),
        demo('Xeque perpétuo', 'A repetição como salvação.', PERPETUAL, [
          { text: 'As pretas ameaçam mate. Como salvar a partida?', arrows: [['b2', 'b1']] },
          { move: 'h5e8', text: 'Xeque!' },
          { move: 'g8h7', text: 'Único lance.' },
          { move: 'e8h5', text: 'Xeque!' },
          { move: 'h7g8', text: 'Único lance. Vai se repetir: empate.' },
        ]),
        theory('4. Falta de material', '**R × R**, **R+B × R**, **R+C × R**: mate impossível. Já **R+C+C × R** não força o mate, mas ele pode acontecer por erro.', KB, { marks: { ring: ['c1'] } }),
        theory('5. Regra dos 50 lances', '50 lances **de cada lado** sem **captura** e sem **lance de peão**. O jogador precisa **pedir** o empate; com 75, ele é automático.', KR),
        ask('O empate por três repetições é automático?', ['Não, precisa ser reivindicado', 'Sim, sempre', 'Só nas finais'], 0, 'Alguém precisa pedir.'),
        ask('O que precisa ser igual para contar como repetição?', ['Posição, vez e direitos', 'Só as peças', 'Só o tempo no relógio'], 0, 'São três coisas.'),
        classify(STALE, CLASSES, 'É a vez das brancas.', 'O que aconteceu?'),
        classify('5k2/5Q2/4K3/8/8/8/8/8 b - - 0 1', CLASSES, 'Há apoio à dama?', 'E aqui?'),
        classify('k7/7p/1Q6/8/8/8/8/4K3 b - - 0 1', CLASSES, 'Olhem todas as peças.', 'E aqui?'),
        enough(KN, 'Um cavalo sozinho.'),
        enough(KNN, 'Pode acontecer por erro do adversário.', 'É possível, embora não dê para forçar.'),
        enough(KP, 'Promoção!'),
        ask('Depois de 48 lances sem captura, um peão se move. E a contagem?', ['Recomeça do zero', 'Continua em 49', 'Empata na hora'], 0, 'Lance de peão zera.'),
        ask('Desafio: com uma dama a menos, qual ideia de defesa faz sentido?', ['Buscar perpétuo ou afogamento', 'Trocar as peças que restam', 'Propor empate a cada lance'], 0, 'Recursos que não dependem do outro.'),
        solve('play', PERPETUAL, 'Salvem a partida', 'As pretas ameaçam mate. Qual xeque inicia o perpétuo?', 'A dama alterna entre h5 e e8.', { accept: ['h5e8'] }),
      ],
    },
  ],
};
