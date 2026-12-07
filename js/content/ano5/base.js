// 5º ano, módulos 1 e 2 — Tabuleiro e Peças
import { EMPTY, START, SQUARES, FILES, Game, isDark } from '../../core/game.js';
import { ask, yesNo } from '../ano2/passos.js';

const file = f => [1, 2, 3, 4, 5, 6, 7, 8].map(r => f + r);
const rank = r => FILES.map(f => f + r);
const LIGHT = SQUARES.filter(s => !isDark(s));
const reach = (fen, sq, mode) => new Game(fen, mode).movesFrom(sq).map(m => m.to);
const t = (title, text, board = {}) => ({ type: 'theory', title, text, board: { fen: EMPTY, ...board } });
const d = (title, text, fen, frames, extra = {}) => ({ type: 'demo', title, text, fen, frames, ...extra });
const find = (sq, text, extra = {}) => ({ type: 'tap', answer: [sq], title: `Localizem ${sq}`, text, hint: `Coluna **${sq[0]}**, fileira **${sq[1]}**.`, ...extra });
const where = (title, fen, movesOf, hint, extra = {}) => ({ type: 'tap', title, fen, movesOf, text: 'Marquem **todos** os destinos possíveis.', hint, ...extra });
const hunt = (title, fen, only, hint) => ({ type: 'capture', title, fen, only, text: 'Planejem a sequência inteira antes do primeiro lance.', hint });

const CENTER = ['d4', 'e4', 'd5', 'e5'];
const WIDE = ['c3', 'd3', 'e3', 'f3', 'c4', 'f4', 'c5', 'f5', 'c6', 'd6', 'e6', 'f6'];

export const tabuleiro = {
  id: 'tabuleiro',
  title: 'Tabuleiro',
  piece: 'wR',
  color: '#0b5560',
  story: 'O espaço da luta.',
  goal: 'Ler o tabuleiro com precisão e entender o valor estratégico das casas.',
  lessons: [
    {
      id: 'tabuleiro', title: 'Tabuleiro', kind: 'aula', piece: 'wR',
      steps: [
        t('Estrutura', '**64 casas** em 8 colunas e 8 fileiras: **32 claras** e **32 escuras**. A casa à direita de cada jogador é **clara** (h1 e a8).', { marks: { ring: LIGHT } }),
        d('Linhas e notação', 'A notação permite **registrar** e **estudar** partidas.', EMPTY, [
          { text: '**Colunas** (verticais): letras.', marks: { hl: file('e') }, arrows: [['e1', 'e8']] },
          { text: '**Fileiras** (horizontais): números.', marks: { hl: rank(5) }, arrows: [['a5', 'h5']] },
          { text: '**Diagonais**: uma só cor. A de a1 a h8 é escura.', marks: { hl: ['a1', 'b2', 'c3', 'd4', 'e5', 'f6', 'g7', 'h8'] } },
          { text: 'O cruzamento de **e** com **5** é **e5**.', marks: { hl: [...file('e'), ...rank(5)], good: ['e5'] } },
        ]),
        d('Cor sem olhar', 'Some o número da letra (a=1 … h=8) com o da fileira.', EMPTY, [
          { text: 'Soma **par**: casa **escura**. Ex.: d4 → 4 + 4 = 8.', marks: { ring: ['d4'] } },
          { text: 'Soma **ímpar**: casa **clara**. Ex.: f5 → 6 + 5 = 11.', marks: { ring: ['f5'] } },
        ]),
        t('O centro', 'As casas **d4, e4, d5, e5** são as mais valiosas: dali as peças alcançam **mais casas** e mudam de lado rapidamente.', { marks: { hl: CENTER } }),
        t('Alas', 'As colunas **a–d** formam a **ala da dama**; as **e–h**, a **ala do rei**. Planos costumam acontecer em uma delas.', { marks: { hl: ['a', 'b', 'c', 'd'].flatMap(file) } }),
        ask('Por que o centro é importante?', ['Dali as peças alcançam mais casas', 'Porque é clara a maioria', 'Porque o rei começa ali'], 0, 'Comparem um cavalo em d4 e em a1.'),
        ask('Sem olhar: a casa b7 é…', ['Clara', 'Escura'], 0, 'b = 2. Somem 2 + 7.', { explain: '2 + 7 = 9, ímpar: clara.' }),
        ask('Sem olhar: a casa g5 é…', ['Escura', 'Clara'], 0, 'g = 7. Somem 7 + 5.', { explain: '7 + 5 = 12, par: escura.' }),
        find('f6', 'Sem letras nem números.', { coords: false, title: 'Sem referência: f6' }),
        find('c3', 'Vista do lado das pretas, sem referência.', { orientation: 'b', coords: false, title: 'Lado das pretas: c3' }),
        { type: 'tap', answer: CENTER, title: 'O centro', text: 'Marquem as **quatro** casas centrais.', hint: 'Colunas d e e, fileiras 4 e 5.' },
        ask('Quais casas formam o centro ampliado?', ['O quadrado de c3 a f6', 'As quatro dos cantos', 'A fileira 1'], 0, 'É um quadrado 4 × 4.', { board: { fen: EMPTY, marks: { hl: [...CENTER, ...WIDE] } } }),
        ask('Um bispo em c1 pode, algum dia, capturar uma peça em b1?', ['Não, as casas têm cores diferentes', 'Sim, em dois lances', 'Sim, em um lance'], 0, 'Somem: c1 = 4, b1 = 3.'),
        ask('Desafio: quantas casas um cavalo alcança de d4? E de a1?', ['8 e 2', '8 e 4', '4 e 2', '6 e 3'], 0, 'Centro contra canto.'),
      ],
    },
  ],
};

const DEFENDED = '7k/8/8/1b6/8/3p4/3K4/8 w - - 0 1';
const TRADE = '4k3/2p5/3n4/8/8/8/8/3RK3 w - - 0 1';

export const pecas = {
  id: 'pecas',
  title: 'Peças',
  piece: 'wN',
  color: '#a8480f',
  story: 'Valor, movimento e atividade.',
  goal: 'Dominar o movimento das peças e avaliar valor, defesa e atividade.',
  lessons: [
    {
      id: 'pecas', title: 'Peças', kind: 'aula', piece: 'wN',
      steps: [
        { type: 'theory', title: 'Valor relativo', text: 'O valor orienta as trocas, mas depende da **posição**: uma peça ativa vale mais que uma presa.',
          roster: [['wP', 'Peão ×8', 'vale 1'], ['wN', 'Cavalo ×2', 'vale 3'], ['wB', 'Bispo ×2', 'vale 3'], ['wR', 'Torre ×2', 'vale 5'], ['wQ', 'Dama', 'vale 10'], ['wK', 'Rei', 'infinito (∞)']] },
        t('Posição inicial', '**16 peças** de cada lado. A dama começa na casa da **sua cor**.', { fen: START, marks: { ring: ['d1', 'd8'] } }),
        d('Movimentos', 'Todas capturam como andam, **menos o peão**.', '8/8/8/8/3R4/8/8/8', [
          { text: '**Torre**: horizontal e vertical.', marks: { hl: reach('8/8/8/8/3R4/8/8/8', 'd4') } },
          { fen: '8/8/8/8/3B4/8/8/8', text: '**Bispo**: diagonal, sempre na mesma cor.', marks: { hl: reach('8/8/8/8/3B4/8/8/8', 'd4') } },
          { fen: '8/8/8/8/3Q4/8/8/8', text: '**Dama**: torre e bispo juntos.', marks: { hl: reach('8/8/8/8/3Q4/8/8/8', 'd4') } },
          { fen: '8/8/8/8/3N4/8/8/8', text: '**Cavalo**: em L; o único que pula.', marks: { hl: reach('8/8/8/8/3N4/8/8/8', 'd4') } },
          { fen: '8/8/8/8/3K4/8/8/8', text: '**Rei**: uma casa, nunca em casa ameaçada.', marks: { hl: reach('8/8/8/8/3K4/8/8/8', 'd4') } },
          { fen: '8/8/8/8/8/2p1p3/3P4/8', text: '**Peão**: avança uma casa (ou duas na inicial) e captura na diagonal.', marks: { hl: reach('8/8/8/8/8/2p1p3/3P4/8', 'd2') } },
        ]),
        d('As regras do rei', 'Três proibições.', '8/8/8/3k4/8/3K4/8/8 w - - 0 1', [
          { text: 'Rei com rei **não encosta**.', marks: { danger: ['c4', 'd4', 'e4'] } },
          { fen: '3r3k/8/8/8/8/8/8/4K3 w - - 0 1', text: 'O rei **não entra em xeque**.', marks: { danger: ['d1', 'd2'] } },
          { fen: DEFENDED, text: 'O rei **não captura peça defendida**.', marks: { danger: ['d3'] }, arrows: [['b5', 'd3']] },
        ], { mode: 'match' }),
        d('Atacantes e defensores', 'Antes de capturar, conte **quem ataca** e **quem defende**.', TRADE, [
          { text: 'O cavalo de d6 é atacado uma vez e defendido uma vez.', arrows: [['d1', 'd6'], ['c7', 'd6']] },
          { move: 'd1d6', text: 'Ganhamos **3**…' },
          { move: 'c7d6', text: '…e perdemos **5**. Saldo: **−2**.' },
        ], { mode: 'match' }),
        t('Atividade', 'Um cavalo no **centro** alcança 8 casas; no **canto**, só 2. Torres gostam de **colunas abertas**; bispos, de **diagonais livres**.', { fen: '8/8/8/8/3N4/8/8/N7', marks: { hl: reach('8/8/8/8/3N4/8/8/8', 'd4'), ring: ['b3', 'c2'] } }),
        ask('Dar uma torre e receber um bispo e um cavalo é, em geral…', ['Vantajoso', 'Desvantajoso', 'Sempre igual'], 0, '5 contra 3 + 3.'),
        ask('Qual troca parece ruim, mas pode ser boa?', ['Dar a dama para dar xeque-mate', 'Dar um peão por nada', 'Dar a torre por um peão'], 0, 'O mate vale mais que qualquer peça.'),
        yesNo('A torre branca deve capturar o cavalo?', false, 'Contem o saldo.', { board: { fen: TRADE }, explain: 'Ganha 3 e perde 5: saldo −2.' }),
        yesNo('O rei branco pode capturar o peão?', false, 'Quem defende o peão?', { board: { fen: DEFENDED } }),
        where('Dama com obstáculos', '8/8/8/3P4/1p1Q4/8/5n2/8', 'd4', 'Confiram as oito direções.'),
        where('Cavalo com obstáculos', '8/8/2P1p3/5n2/3N4/8/4P3/8', 'd4', 'Peças amigas bloqueiam o destino.'),
        where('O rei e a torre', '4r2k/8/8/8/3K4/8/8/8 w - - 0 1', 'd4', 'A torre controla uma coluna.', { mode: 'match' }),
        ask('Em qual casa um cavalo é mais ativo?', ['e5', 'a8', 'h3', 'b1'], 0, 'Centro!'),
        hunt('Desafio do cavalo', '8/8/2p5/4p3/3p4/5p2/8/6N1', 'n', 'Testem mentalmente a ordem.'),
        hunt('Desafio da dama', '3p3p/8/8/8/p7/8/8/3Q4', 'q', 'Um lance silencioso pode ser necessário.'),
      ],
    },
  ],
};
