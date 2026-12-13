// 5º ano, módulos 6 e 7 — Roque e Abertura
import { START } from '../../core/game.js';
import { theory, demo, ask, yesNo, solve } from '../ano2/passos.js';
import { can } from '../ano2/roque.js';
import { NAME, LINE, after, next, telaDoLance, telaInicial, numerosDepois } from '../ano2/abertura.js';

const FREE = 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1';
const CHECKED = '4r1k1/8/8/8/8/8/8/R3K2R w KQ - 0 1';
const BISHOP = '4k3/8/b7/8/8/8/8/R3K2R w KQ - 0 1';
const KNIGHT = '4k3/8/8/8/8/6n1/8/R3K2R w KQ - 0 1';
const ROOK_B = '1r4k1/8/8/8/8/8/8/R3K2R w KQ - 0 1';
const QUEEN = '3qk3/8/8/8/8/8/8/R3K2R w KQ - 0 1';
const OPEN = 'r2qk2r/ppp2ppp/8/8/8/8/PPP2PPP/R2QK2R w KQkq - 0 1';
const OPPOSITE = '2kr3r/ppp2ppp/8/8/8/8/PPP2PPP/R4RK1 w - - 0 1';

export const roque = {
  id: 'roque',
  title: 'Roque',
  piece: 'bK',
  color: '#6a3fa5',
  story: 'Segurança e estratégia.',
  goal: 'Dominar o roque e decidir quando e para que lado rocar.',
  lessons: [
    {
      id: 'roque', title: 'Roque', kind: 'aula', piece: 'wK',
      steps: [
        demo('Execução', 'O rei anda **duas casas**; a torre passa para o outro lado.', FREE, [
          { text: '**O-O**: roque pequeno.', arrows: [['e1', 'g1'], ['h1', 'f1']] },
          { move: 'e1g1', text: 'Rápido e, em geral, mais seguro.' },
          { fen: FREE, text: '**O-O-O**: roque grande.', arrows: [['e1', 'c1'], ['a1', 'd1']] },
          { move: 'e1c1', text: 'A torre já chega à coluna central, mas o rei fica mais exposto.' },
        ]),
        theory('Definitivos', '**Rei** já moveu: nenhum roque. **Torre** já moveu: nenhum roque com ela.', FREE, { marks: { ring: ['a1', 'e1', 'h1', 'a8', 'e8', 'h8'] } }),
        demo('Temporários', 'Podem deixar de existir.', CHECKED, [
          { text: 'Rei **em xeque**.', arrows: [['e8', 'e1']] },
          { fen: '4k3/8/8/8/8/8/8/RN2K2R w KQ - 0 1', text: '**Peça no caminho**.', marks: { danger: ['b1'] } },
          { fen: BISHOP, text: 'Rei **passa** por casa atacada.', marks: { danger: ['f1'] }, arrows: [['a6', 'f1']] },
          { fen: '2k3r1/8/8/8/8/8/8/R3K2R w KQ - 0 1', text: 'Rei **termina** em xeque.', marks: { danger: ['g1'] }, arrows: [['g8', 'g1']] },
        ]),
        theory('Centro aberto', 'Com as colunas centrais **abertas**, o rei no meio corre perigo. Rocar vira **prioridade**.', OPEN, { marks: { danger: ['d1', 'e1', 'd8', 'e8'] } }),
        theory('Roques opostos', 'Quando os lados rocam em **alas diferentes**, cada um pode avançar os peões contra o rei inimigo sem expor o seu.', OPPOSITE, { marks: { ring: ['g1', 'c8'] } }),
        ask('Qual é uma vantagem do roque grande?', ['A torre chega ao centro', 'O rei fica mais protegido', 'Vale em xeque'], 0, 'Olhem a coluna d.'),
        ask('Quando o roque é mais urgente?', ['Com o centro aberto', 'Com todos os peões no lugar', 'Sem damas e sem torres'], 0, 'Colunas abertas são perigosas.'),
        can(BISHOP, 'k', 'Sigam a diagonal.'),
        can(BISHOP, 'q', 'Sigam a diagonal.'),
        can(KNIGHT, 'k', 'Saltos do cavalo.'),
        can(KNIGHT, 'q', 'Saltos do cavalo.'),
        can(QUEEN, 'q', 'Por quais casas o rei passa?'),
        can(QUEEN, 'k', 'A dama alcança f1 ou g1?'),
        can(ROOK_B, 'q', 'b1 está no caminho do rei?'),
        solve('castleK', OPEN, 'Centro aberto', 'Coloquem o rei em segurança pelo caminho mais rápido.', 'Roque pequeno.'),
        ask('Com roques opostos, qual plano costuma ser bom?', ['Avançar peões contra o rei inimigo', 'Trocar todas as peças', 'Voltar o rei ao centro'], 0, 'Seus peões dessa ala não protegem o seu rei.', { board: { fen: OPPOSITE } }),
      ],
    },
  ],
};

export const abertura = {
  id: 'abertura',
  title: NAME,
  piece: 'wB',
  color: '#1d6b4a',
  story: 'Ideias, sequência e plano.',
  goal: 'Executar a sequência, justificar os lances e propor planos para o meio-jogo.',
  lessons: [
    {
      id: 'ruy-lopes', title: NAME, kind: 'aula', piece: 'wB',
      steps: [
        theory('Princípios', '**Centro**, **desenvolvimento**, **segurança do rei** e **economia de tempos**. Toda abertura pode ser avaliada por esses quatro critérios.', START, { marks: { hl: ['d4', 'e4', 'd5', 'e5'] } }),
        demo('A sequência', 'Anotem os lances enquanto acompanham.', START, [
          telaInicial,
          ...LINE.map(telaDoLance),
        ]),
        { ...theory('E agora?', 'A abertura termina, o **meio-jogo** começa. Planos: ligar as torres, melhorar o bispo de **c1** e preparar **d4**.', after(14), { marks: { ring: ['c1', 'd3'] }, arrows: [['d3', 'd4'], ['c1', 'e3']] }),
          semCasas: { text: 'A abertura termina, o **meio-jogo** começa. Planos: ligar as torres, tirar o **Bispo 2** de casa e avançar o **peão da dama**.', board: { fen: after(14), mode: 'match', labels: numerosDepois(14), marks: { ring: ['c1', 'd3'] }, arrows: [['d3', 'd4'], ['c1', 'e3']] } } },
        theory('Quem usa', 'A Ruy Lopes é uma abertura das **brancas**: elas jogam primeiro e escolhem o caminho. As pretas **copiam** cada lance, para os dois lados treinarem a abertura.', after(2), { marks: { hl: ['e4', 'e5'] } }),
        ask('Quais são os quatro critérios para avaliar uma abertura?', ['Centro, desenvolvimento, rei e tempos', 'Xeques, capturas, peões e relógio', 'Cor, ala, fileira e coluna'], 0, 'Os princípios.'),
        ask('Quem escolhe a Abertura Ruy Lopes?', ['As brancas', 'As pretas', 'Ninguém'], 0, 'Quem joga primeiro?'),
        next(2, 'Ataca e5 desenvolvendo.', 'Ataca o peão do centro.'),
        next(3, 'Defende e5 desenvolvendo.', 'Protege o peão do centro.'),
        next(4, 'Protege e4 desenvolvendo.', 'Protege o peão do centro.'),
        next(7, 'Simétrico: mira f2.', 'Igual às brancas: mira o peão ao lado do rei branco.'),
        next(8, 'Protege e4 e abre a diagonal.', 'Protege o peão do centro e abre caminho para o bispo.'),
        next(10, 'Controla g4.', 'Impede uma peça preta perto do rei branco.'),
        next(13, 'Segurança do rei.'),
        yesNo('Na posição final, a estrutura é simétrica?', true, 'Comparem os dois lados.', { board: { fen: after(14) } }),
        ask('Em uma posição simétrica, quem costuma ter a iniciativa?', ['As brancas, por jogarem primeiro', 'As pretas, por responderem', 'Ninguém joga'], 0, 'Quem tem a vez?'),
        ask('Qual plano faz sentido para as brancas agora?', ['Desenvolver o bispo de c1 e preparar d4', 'Mover o rei de volta', 'Avançar o peão h3 até h8'], 0, 'Quem ainda não jogou?', { board: { fen: after(14) }, semCasas: { board: { fen: after(14), labels: numerosDepois(14) }, options: ['Tirar o Bispo 2 de casa e avançar o peão da dama', 'Mover o rei de volta', 'Avançar o peão da torre até o fim'] } }),
        ask('Desafio: qual é um possível defeito de h3 e h6?', ['Gastam um tempo e enfraquecem um pouco o roque', 'Perdem um peão na hora', 'Impedem o roque'], 0, 'Todo lance de peão deixa casas fracas.', { semCasas: { title: 'Desafio: qual é um possível defeito dos lances do peão da torre?' } }),
      ],
    },
  ],
};
