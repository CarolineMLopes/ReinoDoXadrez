// 5º ano, módulo 3 — Xeque e xeque-mate
import { theory, demo, ask, yesNo, solve, mate, classify } from '../ano2/passos.js';

const BEST = '3r3k/8/8/6B1/8/8/4R3/3K4 w - - 0 1';
const DISC = '4k3/8/8/8/4N3/8/8/4R1K1 w - - 0 1';
const which = (fen, hint) => classify(fen, ['check', 'mate'], hint, 'Xeque ou xeque-mate?');

export const xeque = {
  id: 'xeque',
  title: 'Xeque e xeque-mate',
  piece: 'wK',
  color: '#b03425',
  story: 'Tipos de xeque e padrões de mate.',
  goal: 'Distinguir tipos de xeque, escolher a melhor defesa e reconhecer padrões de mate.',
  lessons: [
    {
      id: 'xeque-mate', title: 'Xeque e xeque-mate', kind: 'aula', piece: 'wK',
      steps: [
        demo('Três defesas, uma escolha', 'Compare as consequências: **capturar**, **bloquear** ou **fugir**.', BEST, [
          { text: 'A torre preta dá xeque. As três defesas são possíveis.', arrows: [['d8', 'd1']] },
          { move: 'd1c2', text: '**Fugir**: salva o rei, mas a torre continua forte.' },
          { fen: BEST, text: 'Outra opção:' },
          { move: 'e2d2', text: '**Bloquear**: oferece a troca de torres.' },
          { fen: BEST, text: 'E a terceira:' },
          { move: 'g5d8', text: '**Capturar**: ganha uma torre de graça. A melhor!' },
        ]),
        demo('Xeque descoberto e duplo', 'Uma peça sai da frente e **descobre** o ataque de outra.', DISC, [
          { text: 'O cavalo esconde a torre.', arrows: [['e1', 'e8']] },
          { move: 'e4g5', text: '**Descoberto**: quem dá xeque é a torre. O cavalo fica livre para atacar outra peça.', arrows: [['e1', 'e8']] },
          { fen: DISC, text: 'Melhor ainda:' },
          { move: 'e4f6', text: '**Duplo**: torre e cavalo ao mesmo tempo. Só resta **fugir**.', arrows: [['e1', 'e8'], ['f6', 'e8']] },
        ]),
        theory('Padrão 1: corredor', 'O rei preso pelos **próprios peões** na última fileira.', 'R5k1/5ppp/8/8/8/8/8/6K1 b - - 0 1', { marks: { danger: ['f8', 'h8'] } }),
        theory('Padrão 2: beijo da dama', 'A dama encosta no rei, **apoiada** por outra peça.', '6k1/6Q1/5K2/8/8/8/8/8 b - - 0 1', { arrows: [['f6', 'g7']] }),
        theory('Padrão 3: mate abafado', 'O rei cercado pelas próprias peças; só o **cavalo** alcança.', '6rk/5Npp/8/8/8/8/8/6K1 b - - 0 1', { arrows: [['f7', 'h8']] }),
        ask('Qual é a única defesa contra um xeque duplo?', ['Fugir', 'Bloquear', 'Capturar'], 0, 'São dois ataques.'),
        ask('Quem dá o xeque em um xeque descoberto?', ['A peça que estava atrás', 'A peça que se moveu', 'O rei'], 0, 'A que foi descoberta.'),
        which('3k4/3Q4/3K4/8/8/8/8/8 b - - 0 1', 'Há apoio?'),
        which('6k1/6Q1/8/8/8/8/8/K7 b - - 0 1', 'O rei pode capturar?'),
        which('6rk/5Npp/8/8/8/8/8/6K1 b - - 0 1', 'Quem alcança f7?'),
        solve('capture', BEST, 'A melhor defesa', 'Escolham a que ganha material.', 'Sigam a diagonal do bispo.'),
        solve('play', DISC, 'Xeque duplo', 'Encontrem um lance que dê xeque duplo.', 'O cavalo também deve atacar o rei.', { accept: ['e4d6', 'e4f6'] }),
        yesNo('Se o rei pode ser protegido por bloqueio, é xeque-mate?', false, 'Mate é sem nenhuma defesa.'),
        mate('6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1', 'Padrão do corredor.', 'Corredor'),
        mate('6k1/5p1p/5Qp1/8/8/8/1B6/6K1 w - - 0 1', 'Dama apoiada pelo bispo.', 'Beijo da dama'),
        mate('6rk/6pp/8/4N3/8/8/8/6K1 w - - 0 1', 'O cavalo pula.', 'Abafado'),
        ask('Desafio: por que abrir uma casa para o rei (h3, por exemplo) pode ser bom?', ['Evita o mate do corredor', 'Ganha um peão', 'Permite rocar de novo'], 0, 'Pensem no padrão 1.'),
      ],
    },
  ],
};
