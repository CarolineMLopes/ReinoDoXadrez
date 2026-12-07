// 2º ano, módulo 1 — Xeque e xeque-mate
import { theory, demo, ask, solve, mate, classify } from './passos.js';

const THREE = '4r2k/8/8/8/B7/8/3B4/4K3 w - - 0 1';
const KINDS = ['check', 'mate'];
const which = (fen, hint) => classify(fen, KINDS, hint, 'Xeque ou xeque-mate?');

export const xeque = {
  id: 'xeque',
  title: 'Xeque e xeque-mate',
  piece: 'wK',
  color: '#b03425',
  story: 'O rei em perigo.',
  goal: 'Reconhecer o xeque, defender o rei e dar xeque-mate.',
  lessons: [
    {
      id: 'xeque-mate', title: 'Xeque e xeque-mate', kind: 'aula', piece: 'wK',
      steps: [
        theory('O que é xeque?', '**Xeque** é um ataque ao rei. Quem está em xeque é **obrigado** a salvar o rei.', '4k3/8/8/8/7b/8/8/4K3 w - - 0 1', { arrows: [['h4', 'e1']] }),
        demo('As três defesas', 'O rei pode **fugir**, **bloquear** ou **capturar**.', THREE, [
          { text: 'A torre preta dá xeque. Quais são as defesas?', arrows: [['e8', 'e1']] },
          { move: 'e1f2', text: '**Fugir**: o rei vai para uma casa segura.' },
          { fen: THREE, text: 'De volta ao xeque.' },
          { move: 'd2e3', text: '**Bloquear**: o bispo entra no caminho.' },
          { fen: THREE, text: 'De volta ao xeque.' },
          { move: 'a4e8', text: '**Capturar**: o outro bispo tira a torre do jogo.' },
        ]),
        theory('O que é xeque-mate?', 'É um xeque **sem defesa**: não dá para fugir, bloquear nem capturar. A partida **acaba**.', 'R5k1/5ppp/8/8/8/8/8/6K1 b - - 0 1', { marks: { danger: ['f8', 'h8'] }, arrows: [['a8', 'g8']] }),
        demo('Com proteção e sem proteção', 'A dama pode chegar perto do rei só quando está **protegida**.', '7k/8/8/8/8/8/8/K5Q1 w - - 0 1', [
          { text: 'A dama vai encostar no rei, mas ninguém a protege.' },
          { move: 'g1g7', text: 'É só **xeque**: o rei pode capturar a dama.', arrows: [['h8', 'g7']] },
          { fen: '7k/8/5K2/8/8/8/8/6Q1 w - - 0 1', text: 'Agora o rei branco está perto.' },
          { move: 'g1g7', text: '**Xeque-mate!** O rei branco protege a dama.', arrows: [['f6', 'g7']] },
        ]),
        ask('O que é obrigatório quando o rei está em xeque?', ['Salvar o rei', 'Atacar a dama', 'Andar com um peão'], 0, 'O rei vem primeiro.'),
        ask('Quais são as três defesas?', ['Fugir, bloquear e capturar', 'Fugir, pular e voltar', 'Atacar, esperar e trocar'], 0, 'Lembrem da torre dando xeque.'),
        which('6k1/6Q1/5K2/8/8/8/8/8 b - - 0 1', 'Alguém protege a dama?'),
        which('6k1/6Q1/8/8/8/8/8/K7 b - - 0 1', 'O rei pode capturar a dama?'),
        which('3k4/3Q4/3K4/8/8/8/8/8 b - - 0 1', 'O rei branco protege a dama?'),
        which('4k3/4R3/8/8/8/8/8/4K3 b - - 0 1', 'A torre está protegida?'),
        solve('block', '3r3k/8/8/8/8/8/4B3/3K4 w - - 0 1', 'Bloqueiem o xeque', 'Qual lance fecha o caminho da torre?', 'O bispo alcança uma casa da coluna d.'),
        solve('capture', '3r3k/8/8/6B1/8/8/8/3K4 w - - 0 1', 'Capturem o atacante', 'Qual lance tira a torre do tabuleiro?', 'Sigam a diagonal do bispo.'),
        mate('6k1/5ppp/8/8/8/8/8/1Q4K1 w - - 0 1', 'A última fileira está livre.'),
      ],
    },
  ],
};
