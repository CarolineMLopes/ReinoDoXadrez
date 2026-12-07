// 6º ao EM, Intermediário — Notação algébrica: ambiguidade, símbolos e leitura de partida
import { START } from '../../core/game.js';
import { theory, demo, ask, solve } from '../ano2/passos.js';
import { notation, pos } from '../abertura.js';
import { write, read } from '../em1/notacao.js';

const KNIGHTS = '4k3/8/8/8/8/5N2/8/1N2K3 w - - 0 1';   // Cbd2 ou Cfd2
const ROOKS = '4k3/8/8/R7/8/8/8/R3K3 w - - 0 1';       // T1a3 ou T5a3
const EP = '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2';
const PROMO_CAP = '3r2k1/4P3/8/8/8/8/8/4K3 w - - 0 1';
const LEGAL = ['e2e4', 'e7e5', 'g1f3', 'd7d6', 'f1c4', 'c8g4', 'b1c3', 'g7g6', 'f3e5', 'g4d1', 'c4f7', 'e8e7', 'c3d5'];
const NOTES = ['', '', '', '', '', '', '', ' ?', ' !! Entrega a dama.', ' ? Aceita.', '', '', ' Mate de Légal.'];

/** Texto numerado do lance n da partida. */
const label = n => `${Math.floor(n / 2) + 1}${n % 2 ? '…' : '.'} ${notation(pos(LEGAL.slice(0, n)), LEGAL[n])}`;

export const notacao = {
  id: 'notacao',
  title: 'Notação algébrica',
  piece: 'wB',
  color: '#2d5f8a',
  story: 'Ler, escrever e comentar.',
  goal: 'Resolver ambiguidades, usar símbolos de comentário e ler uma partida.',
  lessons: [
    {
      id: 'notacao', title: 'Notação algébrica', kind: 'aula', piece: 'wB',
      steps: [
        { type: 'theory', title: 'Revisão rápida', text: 'Peça + casa; **x** captura, **+** xeque, **#** mate, **O-O** e **O-O-O** roques, **=** promoção. O peão não tem letra.',
          roster: [['wK', 'Rei', 'R'], ['wQ', 'Dama', 'D'], ['wR', 'Torre', 'T'], ['wB', 'Bispo', 'B'], ['wN', 'Cavalo', 'C'], ['wP', 'Peão', 'sem letra']] },
        demo('Ambiguidade', 'Se duas peças iguais podem ir à mesma casa, indica-se a **coluna** (ou a **fileira**) de origem.', KNIGHTS, [
          { text: 'Os dois cavalos alcançam d2.', arrows: [['b1', 'd2'], ['f3', 'd2']] },
          { move: 'b1d2', text: '**Cbd2**: o cavalo da coluna **b**.' },
          { fen: ROOKS, text: 'Mesma coluna? Usa-se a **fileira**.', arrows: [['a1', 'a3'], ['a5', 'a3']] },
          { move: 'a1a3', text: '**T1a3**: a torre da fileira **1**.' },
        ]),
        theory('Símbolos de comentário', '**!** bom lance, **!!** brilhante, **?** erro, **??** erro grave, **!?** interessante, **?!** duvidoso. E **1-0**, **0-1** ou **½-½** no resultado.', START),
        demo('Lendo uma partida: o mate de Légal', 'Leia o lance **antes** de ele aparecer.', START, [
          { text: 'Posição inicial.' },
          ...LEGAL.map((move, n) => ({ move, text: `**${label(n)}**${NOTES[n]}` })),
        ]),
        write(KNIGHTS, 'f3d2', ['Cd2', 'Cbd2', 'C3d2'], 'Qual cavalo se moveu?'),
        write(ROOKS, 'a5a3', ['Ta3', 'T1a3', 'Taa3'], 'As torres estão na mesma coluna.'),
        write(EP, 'e5d6', ['exd5', 'e5xd6+', 'd6'], 'Casa de chegada do peão que captura.'),
        write(PROMO_CAP, 'e7d8q', ['exd8', 'e8=D', 'Dxd8'], 'Captura, promoção e talvez xeque.'),
        ask('O que significa “??”?', ['Erro grave', 'Lance brilhante', 'Lance duvidoso'], 0, 'Dois pontos de interrogação.'),
        ask('E o resultado “½-½”?', ['Empate', 'Vitória das brancas', 'Partida adiada'], 0, 'Meio ponto para cada.'),
        read(pos(LEGAL.slice(0, 8)), 'f3e5', 'O cavalo captura em e5, mesmo deixando a dama.'),
        read(pos(LEGAL.slice(0, 10)), 'c4f7', 'O bispo captura em f7 com xeque.'),
        read(pos(LEGAL.slice(0, 12)), 'c3d5', 'O cavalo dá mate.'),
        read(KNIGHTS, 'b1d2', 'O cavalo da coluna b.'),
        ask('Na partida, por que 5. Cxe5 não perde a dama de graça?', ['Porque, se Bxd1, há mate', 'Porque a dama volta', 'Porque é xeque'], 0, 'Revejam os três últimos lances.'),
      ],
    },
  ],
};
