// Complementar — Coordenadas do tabuleiro (pedido da professora, 09/12/2026).
// Ler o tabuleiro: vertical (colunas, letras a–h), horizontal (fileiras, números 1–8)
// e o nome da casa (letra + número, a letra sempre antes). Reforça o que o 1º ano não vê na aula do Tabuleiro.
import { EMPTY, FILES } from '../../core/game.js';
import { ask, yesNo } from '../ano2/passos.js';

const col = f => [1, 2, 3, 4, 5, 6, 7, 8].map(r => f + r);
const fil = r => FILES.map(f => f + r);
const cruz = sq => [...col(sq[0]), ...fil(sq[1])].filter(s => s !== sq);
const d = (title, text, frames) => ({ type: 'demo', title, text, fen: EMPTY, frames });

export const coordenadas = {
  id: 'coordenadas',
  title: 'Coordenadas do tabuleiro',
  piece: 'wR',
  color: '#0b5560',
  story: 'Ler o tabuleiro e dar nome às casas.',
  goal: 'Ler a vertical (letras) e a horizontal (números) e dizer o nome de qualquer casa.',
  lessons: [{
    id: 'coordenadas', title: 'Coordenadas do tabuleiro', kind: 'aula', piece: 'wR',
    steps: [
      d('1. Vertical: as colunas', 'A **vertical** são as **colunas**: vão **pra cima e pra baixo**. Cada coluna tem o nome de uma **letra**, de **a** até **h**.', [
        { text: 'Esta é a coluna **a**: a primeira, do lado esquerdo das brancas.', marks: { hl: col('a') }, arrows: [['a1', 'a8']] },
        { text: 'Esta é a coluna **e**.', marks: { hl: col('e') }, arrows: [['e1', 'e8']] },
        { text: 'E esta é a coluna **h**: a última.', marks: { hl: col('h') }, arrows: [['h1', 'h8']] },
        { text: 'São **8 colunas**: **a, b, c, d, e, f, g, h**. As letras estão escritas embaixo do tabuleiro.', marks: { ring: fil(1) } },
      ]),
      d('2. Horizontal: as fileiras', 'A **horizontal** são as **fileiras**: vão **para a direita e para a esquerda**. Cada fileira tem o nome de um **número**, de **1** até **8**.', [
        { text: 'Esta é a fileira **1**: a primeira, do lado das brancas.', marks: { hl: fil(1) }, arrows: [['a1', 'h1']] },
        { text: 'Esta é a fileira **4**.', marks: { hl: fil(4) }, arrows: [['a4', 'h4']] },
        { text: 'E esta é a fileira **8**: a última, do lado das pretas.', marks: { hl: fil(8) }, arrows: [['a8', 'h8']] },
        { text: 'São **8 fileiras**: de **1** até **8**. Os números estão escritos do lado do tabuleiro.', marks: { ring: col('a') } },
      ]),
      d('3. O nome da casa', 'Para achar o nome da casa, juntamos a **vertical** com a **horizontal**: **letra + número**. A **letra SEMPRE vem antes** do número!', [
        { text: 'Coluna **e** + fileira **4** = casa **e4**.', marks: { hl: cruz('e4'), ring: ['e4'] } },
        { text: 'Coluna **a** + fileira **1** = casa **a1**.', marks: { hl: cruz('a1'), ring: ['a1'] } },
        { text: 'Coluna **h** + fileira **8** = casa **h8**.', marks: { hl: cruz('h8'), ring: ['h8'] } },
        { text: 'Primeiro a **letra**, depois o **número**: **e4**, nunca “4e”.', marks: { ring: ['e4', 'a1', 'h8'] } },
      ]),
      { type: 'explore', names: true, title: '4. Descubra o nome da casa', text: 'Toque numa casa e o tabuleiro mostra o **nome** dela: **letra + número**. Peça para a turma dizer o nome antes de tocar!', fen: EMPTY, tip: 'Toque numa casa para ver o nome dela.' },
      ask('As colunas (a vertical) têm o nome de…', ['Letras, de a até h', 'Números, de 1 até 8', 'Cores'], 0, 'Olhem embaixo do tabuleiro.'),
      ask('As fileiras (a horizontal) têm o nome de…', ['Números, de 1 até 8', 'Letras, de a até h', 'Peças'], 0, 'Olhem do lado do tabuleiro.'),
      ask('No nome da casa, o que vem primeiro?', ['A letra', 'O número', 'Tanto faz'], 0, 'A letra SEMPRE vem antes.'),
      ask('Qual é o nome da casa marcada?', ['e4', '4e', 'd4'], 0, 'Coluna primeiro, depois a fileira.', { board: { fen: EMPTY, marks: { ring: ['e4'], hl: cruz('e4') } } }),
      ask('Qual é o nome da casa marcada?', ['a1', '1a', 'h1'], 0, 'É o canto das brancas, à esquerda.', { board: { fen: EMPTY, marks: { ring: ['a1'] } } }),
      ask('Qual é o nome da casa marcada?', ['h8', '8h', 'a8'], 0, 'Última coluna e última fileira.', { board: { fen: EMPTY, marks: { ring: ['h8'] } } }),
      ask('Qual é o nome da casa marcada?', ['c6', '6c', 'c3'], 0, 'Ache a letra embaixo e o número do lado.', { board: { fen: EMPTY, marks: { ring: ['c6'] } } }),
      yesNo('“4e” é um jeito certo de escrever o nome da casa?', false, 'A letra vem antes: e4.'),
    ],
  }],
};
