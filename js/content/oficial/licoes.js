// Lições oficiais, fiéis à apostila "Aprendendo a jogar Xadrez – Básico para professores".
// Ordem e posições da apostila; nada de regra ou método que não esteja nela.
// Iniciantes: tabuleiro até promoção (p.2 a 4). Intermediários: dos mates básicos ao ganho de material (p.4 a 10).
import { EMPTY, START, SQUARES, FILES, Game, isDark } from '../../core/game.js';
// Na projeção, as perguntas para a turma são só de escolha e seguem a ordem das telas de explicação.
import { theory, demo, ask, yesNo, classify } from '../ano2/passos.js';
// Perguntas dos Iniciantes: escritas pela professora, em perguntas.js
import { perguntasDaAula } from './perguntas.js';

const file = f => [1, 2, 3, 4, 5, 6, 7, 8].map(r => f + r);
const rank = r => FILES.map(f => f + r);
const LIGHT = SQUARES.filter(s => !isDark(s));
const reach = (fen, sq, mode) => new Game(fen, mode).movesFrom(sq).map(m => m.to);
const t = (title, text, board = {}) => ({ type: 'theory', title, text, board: { fen: EMPTY, ...board } });
const d = (title, text, fen, frames, extra = {}) => ({ type: 'demo', title, text, fen, frames, ...extra });
// Tela com botões de escolha (Andar, Capturar…) e Reverter: start é a tela inicial; cada escolha tem os seus passos.
const escolhas = (title, text, fen, start, choices, extra = {}) => ({ type: 'demo', title, text, fen, start, choices, ...extra });
const so = (label, move, text, more = {}) => ({ label, frames: [{ move, text, ...more }] });
const lesson = (id, title, piece, steps) => ({ id, title, kind: 'aula', piece, steps });
const modulo = (id, title, piece, color, story, goal, lessons) => ({ id, title, piece, color, story, goal, lessons });

// ---------- Guerra dos Peões (p.3) ----------
export const GUERRA = {
  peoes: '8/pppppppp/8/8/8/8/PPPPPPPP/8',
  torres: 'r6r/pppppppp/8/8/8/8/PPPPPPPP/R6R',
  bispos: '2b2b2/pppppppp/8/8/8/8/PPPPPPPP/2B2B2',
  dama: '3q4/pppppppp/8/8/8/8/PPPPPPPP/3Q4',
  cavalos: '1n4n1/pppppppp/8/8/8/8/PPPPPPPP/1N4N1',
  rei: '4k3/pppppppp/8/8/8/8/PPPPPPPP/4K3',
};
const guerra = (peca, fen, extra) => t(`Guerra dos Peões: peões + ${peca}`,
  `Mesma montagem dos peões e entra **só a peça nova**. O foco continua na **contagem de peões**: ganha quem capturar mais peões ou eliminar todos os do adversário. ${extra}`,
  { fen });

// =====================================================================
// INICIANTES (p.2 a p.4: tabuleiro até promoção; a conduta da p.1–2 é leitura do professor)
// =====================================================================

// Primeira aula dos Iniciantes. A conduta do jogador (p.1–2) é leitura do professor, na aba Apostila.
const DIAG_A1 = ['a1', 'b2', 'c3', 'd4', 'e5', 'f6', 'g7', 'h8'];
const DIAG_H1 = ['h1', 'g2', 'f3', 'e4', 'd5', 'c6', 'b7', 'a8'];
const tabuleiro = modulo('tabuleiro', 'O tabuleiro', 'wR', '#0b5560', 'Casas, vertical, horizontal, diagonal, nome das casas e montagem.',
  'Conhecer o tabuleiro, dar nome às casas e montar a posição inicial.', [
    lesson('tabuleiro', 'O tabuleiro e a montagem inicial', 'wR', [
      t('64 casas', 'O tabuleiro tem **64 casas**: **32 brancas** e **32 pretas**.', { marks: { ring: LIGHT } }),
      { ...t('Casa branca à direita', 'A **última casa à direita** de cada jogador é **sempre branca**, de qualquer lado: das **brancas** (h1) ou das **pretas** (a8). Confira antes de montar as peças.', { marks: { ring: ['h1', 'a8'] } }),
        semCasas: 'A **última casa à direita** de cada jogador é **sempre branca**, de qualquer lado: das **brancas** e das **pretas**. Confira antes de montar as peças.' },
      d('Vertical, horizontal e diagonal', 'O tabuleiro é dividido em **3 partes**.', EMPTY, [
        { text: '**Vertical** (coluna): **pra cima e pra baixo**. As colunas vão de **a** até **h**.', marks: { hl: file('e') }, arrows: [['e1', 'e8']] },
        { text: '**Horizontal** (fileira): **para a direita e para a esquerda**. As fileiras vão de **1** até **8**.', marks: { hl: rank(4) }, arrows: [['a4', 'h4']] },
        { text: '**Diagonal**: o **“X”** do tabuleiro. Cada diagonal tem casas **da mesma cor**.', marks: { hl: [...DIAG_A1, ...DIAG_H1] }, arrows: [['a1', 'h8'], ['h1', 'a8']] },
      ]),
      d('O nome da casa', 'Junta-se a **vertical** (letra, de a até h) com a **horizontal** (número, de 1 até 8): **primeiro a letra, depois o número**.', EMPTY, [
        { text: 'Coluna **e** + fileira **4** = **e4**.', marks: { hl: [...file('e'), ...rank(4)], good: ['e4'] } },
        { text: 'Coluna **d** + fileira **1** = **d1**.', marks: { hl: [...file('d'), ...rank(1)], good: ['d1'] } },
        { text: 'Coluna **h** + fileira **8** = **h8**.', marks: { hl: [...file('h'), ...rank(8)], good: ['h8'] } },
      ], { comCasas: true }), // 1º e 2º ano: sem o nome das casas (fica do 3º ano em diante)
      t('Lado de cada exército', 'As **brancas** ficam nas fileiras **1 e 2**; as **pretas**, nas fileiras **7 e 8**.', { fen: START, marks: { hl: [...rank(1), ...rank(2), ...rank(7), ...rank(8)] } }),
      d('Montagem do tabuleiro', 'Peça por peça, dos dois lados ao mesmo tempo.', EMPTY, [
        { fen: '8/pppppppp/8/8/8/8/PPPPPPPP/8', text: '**Peões** nas fileiras **2** (brancas) e **7** (pretas). Atrás deles ficam as outras peças.' },
        { fen: 'r6r/pppppppp/8/8/8/8/PPPPPPPP/R6R', text: '**Torres** nas pontas.' },
        { fen: 'rn4nr/pppppppp/8/8/8/8/PPPPPPPP/RN4NR', text: 'Logo depois, os **cavalos**.' },
        { fen: 'rnb2bnr/pppppppp/8/8/8/8/PPPPPPPP/RNB2BNR', text: 'Depois, os **bispos**.' },
        { fen: 'rnbq1bnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQ1BNR', text: 'No meio, a **dama branca na casa branca** (d1) e a **dama preta na casa preta** (d8).', semCasas: 'No meio, a **dama branca na casa branca** e a **dama preta na casa preta**.', marks: { ring: ['d1', 'd8'] } },
        { fen: START, text: 'E o **rei** ao lado da dama (e1 e e8). Tabuleiro montado!', semCasas: 'E o **rei** ao lado da dama. Tabuleiro montado!', marks: { ring: ['e1', 'e8'] } },
      ]),
      ...perguntasDaAula('e1-tabuleiro'),
    ]),
  ]);

// ---------- Peças, na ordem da apostila (p.2–3) ----------
// Cada peça segue os tópicos da apostila, na mesma ordem: 1. Movimento, 2. Captura, 3. Observação.
// Antes, uma tela "Conheça..." apresenta a peça; depois vêm os desafios e a etapa da Guerra dos Peões.
// Linguagem para crianças: frases curtas, uma ideia por tela, comparações do dia a dia.
const ROOK = '8/8/8/3p4/3R2P1/8/8/8';
const BISHOP = '8/6p1/8/8/3B4/2P5/8/8';
const QUEEN = '8/8/8/3P4/1p1Q4/8/5n2/8';
const KNIGHT = '8/8/2P1p3/5n2/3N4/8/4P3/8';
const KNIGHT_CAPTURA = '8/8/2P1p3/5n2/3Np3/8/4P3/8'; // peão preto em e4: o cavalo pula e não captura
const THREAT = '4r2k/8/8/8/3K4/8/8/8 w - - 0 1';
const KINGS = '8/8/8/3k4/8/3K4/8/8 w - - 0 1';
const REI_SO = '8/8/8/8/3K4/8/8/8 w - - 0 1'; // rei branco sozinho no meio
const SO = piece => `8/8/8/8/3${piece}4/8/8/8`; // peça sozinha em d4
const minus = (list, sq) => list.filter(s => s !== sq);

const peao = lesson('peao', 'Peão e a Guerra dos Peões', 'wP', [
  t('Conheça o peão', 'O peão é o **soldadinho** do xadrez. Cada jogador tem **8 peões**, todos lado a lado na frente das outras peças. É pequeno, mas muito valente! O peão **vale 1 ponto**.', { fen: GUERRA.peoes, marks: { ring: rank(2) } }),
  d('1. Movimento: o peão anda para frente', 'O peão só anda **para frente**, como um soldado marchando.', '8/8/8/8/8/8/2P2P2/8', [
    { text: 'Os dois peões estão na **casa de saída**. Na saída, o peão pode andar **uma casa** ou **duas casas**.', semCasas: { text: 'O **Peão 1** e o **Peão 2** estão na **casa de saída**. Na saída, o peão pode andar **uma casa** ou **duas casas**.', labels: { c2: '1', f2: '2' } }, marks: { hl: ['c3', 'c4', 'f3', 'f4'] } },
    { move: 'c2c3', text: 'Este peão andou **uma casa**.', semCasas: { text: 'O **Peão 1** andou **uma casa**.', labels: { c3: '1', f2: '2' } } },
    { move: 'f2f4', text: 'E este andou **duas casas** de uma vez! Só pode na primeira vez que ele anda.', semCasas: { text: 'E o **Peão 2** andou **duas casas** de uma vez! Só pode na primeira vez que ele anda.', labels: { c3: '1', f4: '2' } } },
    { text: 'Agora os dois já saíram de casa: cada um anda **só uma casa** por vez.', semCasas: { labels: { c3: '1', f4: '2' } }, marks: { hl: ['c4', 'f5'] } },
    { move: 'c3c4', text: 'Uma casa…', semCasas: { text: 'O **Peão 1** anda uma casa…', labels: { c4: '1', f4: '2' } } },
    { move: 'f4f5', text: '…e mais uma casa. Daqui para frente é sempre **uma casa por vez**.', semCasas: { text: '…e o **Peão 2** também. Daqui para frente é sempre **uma casa por vez**.', labels: { c4: '1', f5: '2' } } },
  ]),
  t('O peão não volta e não pula', 'O peão **nunca anda para trás**. E se tem uma peça **bem na frente** dele, ele fica parado: o peão **não pula** ninguém.', { fen: '8/8/8/3n4/3P4/8/8/8', marks: { danger: ['d3'], ring: ['d5'] } }),
  d('2. Captura: na diagonal', 'Para **capturar**, o peão vai **uma casa na diagonal, para frente**. É diferente de como ele anda!', '8/8/8/2nn4/3P4/8/8/8', [
    { text: 'Tem dois cavalos: o **cavalo de casa preta** e o **cavalo de casa branca**.', semCasas: { text: 'Tem dois cavalos: o **Cavalo 1**, na casa **preta**, e o **Cavalo 2**, na casa **branca**.', labels: { c5: '1', d5: '2' } }, marks: { ring: ['c5', 'd5'] } },
    { text: 'O peão está numa casa **preta**, e a diagonal tem casas **da mesma cor**. Ele só alcança o **cavalo de casa preta**!', semCasas: { text: 'O peão está numa casa **preta**, e a diagonal tem casas **da mesma cor**. Ele só alcança o **Cavalo 1**!', labels: { c5: '1', d5: '2' } }, marks: { ring: ['c5'] }, arrows: [['d4', 'c5']] },
    { text: 'O **cavalo de casa branca** está bem na frente: o peão **não captura para frente**.', semCasas: { text: 'O **Cavalo 2** está bem na frente: o peão **não captura para frente**.', labels: { c5: '1', d5: '2' } }, marks: { danger: ['d5'] } },
    { move: 'd4c5', text: 'Capturou o **cavalo de casa preta**! O peão **toma o lugar** da peça capturada.', semCasas: { text: 'Capturou o **Cavalo 1**! O peão **toma o lugar** da peça capturada.', labels: { d5: '2' } } },
  ]),
  escolhas('3. Observação: anda OU captura', 'Em cada jogada o peão **ou anda, ou captura**. Nunca faz as duas coisas juntas: tem que escolher um!', '8/8/8/2n5/3P4/8/8/8',
    { marks: { hl: ['d5'] }, arrows: [['d4', 'c5']] }, [
      so('Capturar', 'd4c5', 'O peão **capturou** o cavalo na diagonal. Nesta jogada ele **só capturou**.'),
      so('Andar', 'd4d5', 'O peão **andou** uma casa para frente. Nesta jogada ele **só andou**: o cavalo continua lá.'),
    ]),
  t('3. Observação: peões travados', 'Quando dois peões ficam **cara a cara**, um na frente do outro, eles ficam **travados**: nenhum dos dois anda. Só saem dali se puderem **capturar** alguma peça.', { fen: '8/8/8/3p4/3P4/8/8/8', marks: { danger: ['d4', 'd5'] } }),
  t('Guerra dos Peões', 'Agora vamos jogar! Cada lado começa com os **8 peões** nas casas de sempre. Vence quem **capturar mais peões** ou **eliminar todos** os do adversário. Se os dois ficarem com o mesmo número de peões, é **empate**.', { fen: GUERRA.peoes }),
  d('Pontos da Guerra', 'O peão que chega à **última fileira** do outro lado ganha **+1 ponto**.', '8/1P6/8/8/8/8/8/8', [
    { text: 'O peão está quase chegando do outro lado…', marks: { hl: ['b8'] }, arrows: [['b7', 'b8']] },
    { fen: '1P6/8/8/8/8/8/8/8', text: 'Chegou na **última casa**: **+1 ponto**! O peão é o **herói** dessa guerra: andar, capturar, bloquear e chegar do outro lado!', marks: { ring: ['b8'] }, pop: ['b8', '+1'] },
  ]),
  ...perguntasDaAula('e1-peao'),
]);

const torre = lesson('torre', 'Torre', 'wR', [
  t('Conheça a torre', 'A torre parece um **castelo**. Cada jogador tem **2 torres**, que começam nas **pontas** do tabuleiro. A torre **vale 5 pontos**.', { fen: 'r6r/8/8/8/8/8/8/R6R', marks: { ring: ['a1', 'h1', 'a8', 'h8'] } }),
  d('1. Movimento: em linha reta', 'A torre anda em **linha reta**, **quantas casas quiser**, para frente ou para trás.', SO('R', 'd4'), [
    { text: '**Pra cima e pra baixo** (vertical).', marks: { hl: minus(file('d'), 'd4') }, arrows: [['d4', 'd8'], ['d4', 'd1']] },
    { text: '**Para a direita e para a esquerda** (horizontal).', marks: { hl: minus(rank(4), 'd4') }, arrows: [['d4', 'h4'], ['d4', 'a4']] },
    { text: 'Juntando tudo, a torre forma uma **cruz** de casas!', marks: { hl: reach(SO('R', 'd4'), 'd4') } },
  ]),
  { ...t('A torre não pula', 'Se tem uma peça no caminho, a torre **para antes**. Ela **não pula** ninguém. Aqui o peão branco de g4 fecha o caminho para a direita.', { fen: ROOK, marks: { hl: reach(ROOK, 'd4'), danger: ['h4'] } }),
    semCasas: 'Se tem uma peça no caminho, a torre **para antes**. Ela **não pula** ninguém. Aqui o **peão branco** fecha o caminho para a direita.' },
  escolhas('2. Captura: do mesmo jeito que anda', 'A torre captura **do mesmo jeito que anda**: na **vertical** e na **horizontal**. Ela **toma o lugar** da peça capturada.', '8/8/8/3p4/3R2r1/8/8/8',
    { arrows: [['d4', 'd5'], ['d4', 'g4']] }, [
      so('Vertical', 'd4d5', 'Na **vertical**: a torre capturou o peão e tomou o lugar dele.'),
      so('Horizontal', 'd4g4', 'Na **horizontal**: a torre capturou a torre preta e tomou o lugar dela.'),
    ]),
  guerra('torres', GUERRA.torres, 'A torre pode ajudar o peão: **+1 ponto** (opcional) quando protege um peão avançado ou elimina uma peça que ameaçava um peão.'),
  ...perguntasDaAula('e1-ptorre'),
]);

const bispo = lesson('bispo', 'Bispo', 'wB', [
  t('Conheça o bispo', 'O bispo tem um **chapéu pontudo**. Cada jogador tem **2 bispos**, que começam ao lado dos cavalos. O bispo **vale 3 pontos**.', { fen: '2b2b2/8/8/8/8/8/8/2B2B2', marks: { ring: ['c1', 'f1', 'c8', 'f8'] } }),
  d('1. Movimento: na diagonal', 'O bispo anda na **diagonal**, **quantas casas quiser**, para frente ou para trás.', SO('B', 'd4'), [
    { text: 'Por uma diagonal…', marks: { hl: minus(['a1', 'b2', 'c3', 'd4', 'e5', 'f6', 'g7', 'h8'], 'd4') }, arrows: [['d4', 'h8'], ['d4', 'a1']] },
    { text: '…e pela outra.', marks: { hl: minus(['a7', 'b6', 'c5', 'd4', 'e3', 'f2', 'g1'], 'd4') }, arrows: [['d4', 'a7'], ['d4', 'g1']] },
    { text: 'Juntando tudo, o bispo forma um **X** de casas!', marks: { hl: reach(SO('B', 'd4'), 'd4') } },
  ]),
  { ...t('O bispo não pula', 'Se tem uma peça no caminho, o bispo **para antes**. Ele **não pula** ninguém. Aqui o peão branco de c3 fecha uma diagonal.', { fen: BISHOP, marks: { hl: reach(BISHOP, 'd4'), danger: ['b2', 'a1'] } }),
    semCasas: 'Se tem uma peça no caminho, o bispo **para antes**. Ele **não pula** ninguém. Aqui o **peão branco** fecha uma diagonal.' },
  escolhas('2. Captura: do mesmo jeito que anda', 'O bispo captura **do mesmo jeito que anda**: na diagonal da cor dele.', '8/8/8/1p4p1/8/8/8/2B2B2',
    { marks: { ring: ['c1', 'f1'] }, arrows: [['f1', 'b5'], ['c1', 'g5']], semCasas: { labels: { f1: '1', c1: '2' } } }, [
      { ...so('Bispo de casa branca', 'f1b5', 'O **bispo de casa branca** capturou pela diagonal **branca**.', { semCasas: { text: 'O **Bispo 1** capturou pela diagonal **branca**.', labels: { b5: '1', c1: '2' } } }), semCasas: { label: 'Bispo 1 (casa branca)' } },
      { ...so('Bispo de casa preta', 'c1g5', 'O **bispo de casa preta** capturou pela diagonal **preta**.', { semCasas: { text: 'O **Bispo 2** capturou pela diagonal **preta**.', labels: { f1: '1', g5: '2' } } }), semCasas: { label: 'Bispo 2 (casa preta)' } },
    ]),
  { type: 'explore', title: '3. Observação: cada bispo na sua cor', text: 'Um bispo anda **só nas casas brancas** e o outro **só nas casas pretas**. Eles **nunca trocam de cor**, por isso um nunca encontra o outro! Mexam os dois bispos e confiram.', fen: '8/8/8/8/8/8/8/2B2B2', moves: 0, tip: 'Toque num bispo e depois na casa para onde ele vai.' },
  guerra('bispos', GUERRA.bispos, 'As torres saem: entram **só os bispos**.'),
  ...perguntasDaAula('e1-bispo'),
]);

const dama = lesson('dama', 'Dama', 'wQ', [
  { ...t('Conheça a dama', 'A dama (ou rainha) é a peça **mais forte** do xadrez. Cada jogador tem **uma**. Ela começa na **casa da sua cor**: a branca em d1 e a preta em d8. A dama **vale 10 pontos**: é a que vale mais!', { fen: START, marks: { ring: ['d1', 'd8'] } }),
    semCasas: 'A dama (ou rainha) é a peça **mais forte** do xadrez. Cada jogador tem **uma**. Ela começa na **casa da sua cor**: a dama branca na casa **branca** e a preta na casa **preta**. A dama **vale 10 pontos**: é a que vale mais!' },
  d('1. Movimento: em qualquer direção', 'A dama anda **quantas casas quiser** em **qualquer direção**, para frente ou para trás.', SO('Q', 'd4'), [
    { text: 'Como a **torre**: em linha reta, pra cima, pra baixo e para os lados.', marks: { hl: minus([...file('d'), ...rank(4)], 'd4') } },
    { text: 'Como o **bispo**: na diagonal.', marks: { hl: reach(SO('B', 'd4'), 'd4') } },
    { text: 'Tudo junto: uma **estrela** com 8 direções!', marks: { hl: reach(SO('Q', 'd4'), 'd4') } },
  ]),
  t('A dama não pula', 'Mesmo sendo tão forte, a dama **não pula** peças: se tem alguém no caminho, ela **para antes**.', { fen: QUEEN, marks: { hl: reach(QUEEN, 'd4') } }),
  escolhas('2. Captura: do mesmo jeito que anda', 'A dama captura **do mesmo jeito que anda**: na **vertical**, na **horizontal** e na **diagonal**.', '8/3p4/5b2/8/3Q2n1/8/8/8',
    { arrows: [['d4', 'd7'], ['d4', 'g4'], ['d4', 'f6']] }, [
      so('Vertical', 'd4d7', 'Na **vertical**: a dama capturou o peão.'),
      so('Horizontal', 'd4g4', 'Na **horizontal**: a dama capturou o cavalo.'),
      so('Diagonal', 'd4f6', 'Na **diagonal**: a dama capturou o bispo.'),
    ]),
  guerra('dama', GUERRA.dama, 'Os bispos saem: entra **só a dama**.'),
  ...perguntasDaAula('e1-pdama'),
]);

const cavalo = lesson('cavalo', 'Cavalo', 'wN', [
  t('Conheça o cavalo', 'O cavalo tem a **cabeça de um cavalo**. Cada jogador tem **2 cavalos**, que começam ao lado das torres. O cavalo **vale 3 pontos**, igual ao bispo.', { fen: '1n4n1/8/8/8/8/8/8/1N4N1', marks: { ring: ['b1', 'g1', 'b8', 'g8'] } }),
  d('1. Movimento: o “L”', 'O cavalo anda em **“L”**: **duas casas** em uma direção e **uma** para o lado. Para lembrar, falem **Ca-Va-Lo**, uma sílaba por casa.', SO('N', 'd4'), [
    { text: 'O cavalo está aqui. Vamos falar juntos: **Ca-Va-Lo**!', marks: { ring: ['d4'] } },
    { fen: '8/8/8/3N4/8/8/8/8', text: '**Ca**: anda a primeira casa, para frente.', marks: { hl: ['d4', 'd5'] } },
    { fen: '8/8/3N4/8/8/8/8/8', text: '**Va**: anda a segunda casa, na mesma direção.', marks: { hl: ['d4', 'd5', 'd6'] } },
    { fen: '8/8/2N5/8/8/8/8/8', text: '**Lo**: no “Lo”, o cavalo **vira** para a esquerda. Pronto, fez o **L**!', marks: { hl: ['d4', 'd5', 'd6', 'c6'] }, arrows: [['d4', 'd6', 'c6']] },
    { fen: SO('N', 'd4'), text: 'O L pode ir para **qualquer lado**: são até **8 casas**!', marks: { hl: reach(SO('N', 'd4'), 'd4') } },
  ]),
  d('O cavalo pula!', 'O cavalo é a **única peça que pula** outras peças. Mesmo cercado de peões, ele consegue sair!', '8/8/8/2PPP3/2PNP3/2PPP3/8/8', [
    { text: 'O cavalo está **cercado de peões**. As casas marcadas são onde ele pode cair.', marks: { hl: reach('8/8/8/2PPP3/2PNP3/2PPP3/8/8', 'd4') } },
    { text: 'Ele vai fazer o **L** por cima dos peões…', arrows: [['d4', 'd6', 'e6']], marks: { hl: ['e6'] } },
    { move: 'd4e6', text: '**Pulou!** Passou por cima dos peões e caiu do outro lado.' },
    { move: 'e6d4', text: 'E pula **de volta** para o meio, por cima dos peões outra vez!' },
  ]),
  d('2. Captura: na casa onde o L termina', 'O cavalo captura a peça que está **na casa onde o L termina**. As peças que ele **pula não** são capturadas.', KNIGHT_CAPTURA, [
    { text: 'O cavalo branco quer capturar o **cavalo preto**. No caminho tem um **peão preto**.', marks: { ring: ['d4'], danger: ['f5'] } },
    { text: '**Ca**: a primeira casa… passa por cima do **peão**.', marks: { ring: ['d4'], hl: ['e4'] }, arrows: [['d4', 'e4']] },
    { text: '**Va**: a segunda casa, na mesma direção.', marks: { ring: ['d4'], hl: ['e4', 'f4'] }, arrows: [['d4', 'f4']] },
    { text: '**Lo**: vira e chega no **cavalo preto**. Fez o **L**!', marks: { ring: ['d4'], hl: ['e4', 'f4'], danger: ['f5'] }, arrows: [['d4', 'f4', 'f5']] },
    { move: 'd4f5', text: '**Capturou o cavalo preto!** O **peão** que ele pulou **continua** no tabuleiro.', marks: { ring: ['f5'], good: ['e4'] } },
  ]),
  { type: 'explore', title: '3. Observação: o cavalo troca de cor', text: 'A cada pulo o cavalo **muda a cor da casa**: se está numa casa **preta**, vai para uma **branca**, e se está numa **branca**, vai para uma **preta**. Mexam o cavalo e confiram a cor da casa a cada pulo!', fen: SO('N', 'd4'), moves: 0, tip: 'Toque no cavalo e depois na casa para onde ele vai.' },
  guerra('cavalos', GUERRA.cavalos, 'A dama sai: entram **só os cavalos**.'),
  ...perguntasDaAula('e1-cavalo'),
]);

const rei = lesson('rei', 'Rei', 'wK', [
  { ...t('Conheça o rei', 'O rei tem uma **cruz na coroa**. Cada jogador tem **um só**, e ele começa ao lado da dama: e1 (brancas) e e8 (pretas). O rei **não tem preço**: vale **infinito** (∞), porque sem ele não tem jogo.', { fen: START, mode: 'match', marks: { ring: ['e1', 'e8'] } }),
    semCasas: 'O rei tem uma **cruz na coroa**. Cada jogador tem **um só**, e ele começa **ao lado da dama**. O rei **não tem preço**: vale **infinito** (∞), porque sem ele não tem jogo.' },
  d('1. Movimento: uma casa por vez', 'O rei anda **só uma casa por vez**, em **qualquer direção**. Ele **não pula** peças.', REI_SO, [
    { text: 'Na **vertical**: uma casa pra **cima** ou pra **baixo**.', marks: { ring: ['d4'], hl: ['d5', 'd3'] }, arrows: [['d4', 'd5'], ['d4', 'd3']] },
    { text: 'Na **horizontal**: uma casa para os **lados**.', marks: { ring: ['d4'], hl: ['c4', 'e4'] }, arrows: [['d4', 'c4'], ['d4', 'e4']] },
    { text: 'Na **diagonal**: uma casa **inclinada**.', marks: { ring: ['d4'], hl: ['c5', 'e5', 'c3', 'e3'] }, arrows: [['d4', 'c5'], ['d4', 'e5'], ['d4', 'c3'], ['d4', 'e3']] },
    { text: 'Juntando tudo: **8 casas** em volta dele, uma de cada vez.', marks: { ring: ['d4'], hl: ['c3', 'c4', 'c5', 'd3', 'd5', 'e3', 'e4', 'e5'] } },
  ]),
  escolhas('2. Captura: do mesmo jeito que anda', 'O rei captura **do mesmo jeito que anda**: **uma casa**, na **vertical**, na **horizontal** ou na **diagonal**.', '8/8/8/8/3Kn3/3pp3/8/8',
    { arrows: [['d4', 'd3'], ['d4', 'e4'], ['d4', 'e3']] }, [
      so('Vertical', 'd4d3', 'Na **vertical**: o rei capturou o peão da casa de baixo.'),
      so('Horizontal', 'd4e4', 'Na **horizontal**: o rei capturou o cavalo do lado.'),
      so('Diagonal', 'd4e3', 'Na **diagonal**: o rei capturou o peão da casa da diagonal.'),
    ]),
  t('3. Observação: a peça mais importante', 'O rei é a **peça mais importante** do jogo: sem ele não tem partida! Por isso ele precisa estar sempre **protegido**.', { fen: START, mode: 'match', marks: { ring: ['e1'] } }),
  t('3. Observação: o rei nunca é capturado', 'O rei **nunca pode ser capturado**: ele nunca sai do tabuleiro. Quando uma peça ataca o rei, ele precisa **sair do perigo na hora**. Se não tiver jeito de escapar, o jogo **acaba** (isso se chama **xeque-mate**, e vamos aprender mais adiante).', { fen: '4r2k/8/8/8/8/8/8/4K3 w - - 0 1', mode: 'match', marks: { danger: ['e1'] }, arrows: [['e8', 'e1']] }),
  t('3. Observação: nunca em casa ameaçada', 'O rei **nunca** pode ir para uma casa **ameaçada** (atacada) pelo adversário. Aqui a torre preta ataca a coluna **e**: o rei não pode ir para lá.', { fen: THREAT, mode: 'match', marks: { hl: reach(THREAT, 'd4', 'match'), danger: ['e3', 'e4', 'e5'] } }),
  t('3. Observação: rei com rei não encosta', 'Os dois reis **nunca** podem ficar encostados: sempre tem pelo menos **uma casa** entre eles. Lembrem da frase: **“Rei com rei não encosta!”**', { fen: KINGS, mode: 'match', marks: { danger: ['c4', 'd4', 'e4'] } }),
  guerra('rei', GUERRA.rei, 'Etapa final antes da partida completa.'),
  ...perguntasDaAula('e1-rei'),
]);

const pecas = modulo('pecas', 'As peças', 'wN', '#a8480f', 'Peão, torre, bispo, dama, cavalo e rei, nessa ordem.',
  'Mover e capturar com cada peça e jogar a Guerra dos Peões etapa por etapa.', [peao, torre, bispo, dama, cavalo, rei]);

// ---------- Xeque e xeque-mate (p.3–4) ----------
const FLEE = '4k3/8/8/8/8/8/8/r3K3 w - - 0 1';
// Fugir, cobrir e capturar na mesma posição: a torre preta de e8 dá xeque no rei de e1
const TRES_SAIDAS = 'R3r3/8/6k1/8/2B5/8/8/4K3 w - - 0 1';
const STALE = '7k/5Q2/8/8/8/8/8/4K3 b - - 0 1';
const xeque = modulo('xeque', 'Xeque e xeque-mate', 'wQ', '#7a1f2b', 'O rei atacado e as três respostas.',
  'Reconhecer o xeque, responder com fugir, cobrir ou capturar e diferenciar xeque, xeque-mate e afogamento.', [
    lesson('xeque', 'Xeque e xeque-mate', 'wQ', [
      theory('Xeque', 'O rei está sob **ataque direto**. Quem leva xeque **precisa responder já**.', FLEE, { marks: { danger: ['e1'] }, arrows: [['a1', 'e1']] }),
      escolhas('Fugir, cobrir ou capturar', 'Três jeitos de sair do xeque: **fugir** com o rei, **cobrir** com outra peça ou **capturar** quem dá o xeque.', TRES_SAIDAS,
        { text: 'A **torre preta** dá xeque no rei branco. Como sair?', marks: { danger: ['e1'], ring: ['e8'] }, arrows: [['e8', 'e1']] }, [
          so('Fugir', 'e1d2', '**Fugir:** o rei foi para uma **casa segura**, fora da linha da torre.', { marks: { good: ['d2'] } }),
          so('Cobrir', 'c4e2', '**Cobrir:** o bispo **entrou na frente** da torre e protegeu o rei.', { marks: { good: ['e2'] } }),
          so('Capturar', 'a8e8', '**Capturar:** a torre branca **capturou a torre preta** que dava xeque!', { marks: { good: ['e8'] } }),
        ], { mode: 'match' }),
      theory('Quando cobrir não funciona', 'Não dá para cobrir o xeque do **cavalo** (ele pula) nem o de uma peça **colada** ao rei, como o **peão**. Aí só resta fugir ou capturar.', '4k3/8/8/8/8/5n2/8/4K3 w - - 0 1', { arrows: [['f3', 'e1']] }),
      theory('Xeque-mate', 'O rei está em xeque e **não dá** para fugir, cobrir nem capturar. A partida **termina na hora**.', 'R5k1/5ppp/8/8/8/8/8/6K1 b - - 0 1', { marks: { danger: ['g8'] }, arrows: [['a8', 'g8']] }),
      theory('Regras que não podem faltar', 'O rei **nunca é capturado**. Ninguém pode **deixar o próprio rei em xeque** (nem mexendo uma peça cravada). **Todo mate é xeque**, mas nem todo xeque é mate.', 'R5k1/5ppp/8/8/8/8/8/6K1 b - - 0 1'),
      theory('Afogamento', 'O jogador da vez **não tem lance legal** e seu rei **não está em xeque**: é **empate**. Aqui, vez das pretas.', STALE, { marks: { hl: ['g8', 'g7', 'h7'] } }),
      ...perguntasDaAula('e1-xeque'),
    ]),
  ]);

// ---------- Promoção (p.4) ----------
const promocao = modulo('promocao', 'Promoção', 'wP', '#5b6b1e', 'O peão que chega ao fim do tabuleiro.',
  'Promover o peão corretamente e escolher a peça.', [
    lesson('promocao', 'Promoção do peão', 'wP', [
      theory('Quando acontece', 'O peão que chega à **última fileira** (8ª para as brancas, 1ª para as pretas) é promovido **na hora**, no **mesmo lance**.', '8/1P6/8/8/8/k7/8/4K3 w - - 0 1', { marks: { hl: ['b8'] }, arrows: [['b7', 'b8']] }),
      escolhas('Em que peça', 'Em **dama, bispo, cavalo ou torre**, à escolha. **Não** pode virar rei nem continuar peão: a promoção é **obrigatória**. Tira-se o peão e coloca-se a peça **na mesma casa**, da **mesma cor**.', '8/1P6/8/8/8/k7/8/4K3 w - - 0 1',
        { marks: { hl: ['b8'] }, arrows: [['b7', 'b8']] },
        [['Dama', 'Q', 'dama'], ['Bispo', 'B', 'bispo'], ['Cavalo', 'N', 'cavalo'], ['Torre', 'R', 'torre']].map(([label, p, nome]) => ({ label, frames: [
          { fen: '1P6/8/8/8/8/k7/8/4K3 w - - 0 1', text: 'O peão chegou na **última casa**…', marks: { hl: ['b8'] } },
          { fen: `1${p}6/8/8/8/8/k7/8/4K3 w - - 0 1`, text: `…e virou **${nome}**!`, marks: { ring: ['b8'] } },
        ] }))),
      demo('Não depende das peças capturadas', 'Pode escolher dama **mesmo com a dama original no tabuleiro**.', '3Q4/1P6/8/8/8/k7/8/4K3 w - - 0 1', [
        { text: 'A **dama branca** ainda está no tabuleiro. E o peão vai andar…', marks: { ring: ['d8'] }, arrows: [['b7', 'b8']] },
        { move: 'b7b8q', text: 'O peão chegou na **última casa** e virou a **segunda dama branca**!', marks: { ring: ['b8', 'd8'] } },
        { text: 'Dá para ter **quantas damas conseguir**: cada peão que chega ao fim pode virar dama (ou torre, bispo, cavalo).', marks: { ring: ['b8', 'd8'] } },
      ]),
      demo('Efeito imediato', 'A peça nova já age no mesmo lance e pode dar **xeque** ou **mate**.', '8/3P1k2/8/8/8/8/8/4K3 w - - 0 1', [
        { text: 'Subpromoção: o peão vira **cavalo** para dar um **xeque imediato** que a dama não daria.', arrows: [['d7', 'd8']] },
        { move: 'd7d8n', text: 'd8=C+: o cavalo ataca o rei em f7.', semCasas: 'O peão virou **cavalo**: xeque! O cavalo ataca o rei preto.' },
      ]),
      theory('Subpromoção', 'Quase sempre a dama é a melhor escolha. Às vezes escolhe-se **cavalo** (xeque imediato) ou **torre/bispo** (para **não afogar** o rei adversário).', '8/3P1k2/8/8/8/8/8/4K3 w - - 0 1'),
      theory('Na sala: chame o professor', 'Seu peão chegou à última fileira? **Levante a mão e chame o professor.** Ele ajuda a tirar o peão e colocar a peça que você escolheu, na mesma casa. Ninguém pega peça do jogo do colega. Combinado da sala: **torre de cabeça para baixo é uma dama** (em torneio oficial, ela vale torre).', '8/1P6/8/8/8/k7/8/4K3 w - - 0 1', { marks: { hl: ['b8'] } }),
      ...perguntasDaAula('e1-promocao'),
    ]),
  ]);

// ---------- Mates básicos (p.4–6): primeiro módulo dos Intermediários ----------
export const MATES = {
  escadinha: '8/8/8/8/4k3/8/4K3/RR6 w - - 0 1',
  dama: '8/8/8/8/4k3/8/4K3/Q7 w - - 0 1',
  torre: '8/8/8/8/4k3/8/4K3/R7 w - - 0 1',
};

const RISCO = '8/8/8/8/1k6/R7/4K3/6R1 w - - 0 1';

// Partida inteira dos mates de dama e de torre: quando os reis ficam em “L” (salto de cavalo),
// aparece uma seta em “L” do rei branco até o rei preto.
const casaDoRei = (fen, rei) => {
  const linhas = fen.split(' ')[0].split('/');
  for (let r = 0; r < 8; r++) {
    let c = 0;
    for (const ch of linhas[r]) { if (/\d/.test(ch)) c += Number(ch); else { if (ch === rei) return FILES[c] + (8 - r); c++; } }
  }
  return null;
};
const emL = (a, b) => { const dx = Math.abs(a.charCodeAt(0) - b.charCodeAt(0)), dy = Math.abs(a[1] - b[1]); return dx * dy === 2; };
const setaL = (a, b) => {
  const dy = b[1] - a[1];
  const canto = Math.abs(dy) === 2 ? a[0] + b[1] : b[0] + a[1]; // anda 2 no sentido mais longo e vira
  return [a, canto, b];
};
const comSetaL = (fen, frames) => {
  let w = casaDoRei(fen, 'K'), b = casaDoRei(fen, 'k');
  return frames.map(f => {
    if (f.move) { const de = f.move.slice(0, 2), para = f.move.slice(2, 4); if (de === w) w = para; else if (de === b) b = para; }
    return emL(w, b) ? { ...f, arrows: [...(f.arrows ?? []), setaL(w, b)] } : f;
  });
};
const MESMA_COLUNA = '8/8/8/8/4k3/8/R3K3/R7 w - - 0 1';
const escadinha = lesson('escadinha', 'Mate escadinha (duas torres)', 'wR', [
  { ...theory('Posição de referência', 'Rei preto **e4**; rei branco **e2**; torres em **a1** e **b1**. As torres se **alternam em fileiras vizinhas** e empurram o rei até a borda.', MATES.escadinha),
    semCasas: { text: 'Rei preto **no meio** do tabuleiro; rei branco **logo abaixo**; **Torre 1** e **Torre 2** no canto. As torres se **alternam em fileiras vizinhas** e empurram o rei até a borda.', board: { fen: MATES.escadinha, mode: 'match', labels: { a1: '1', b1: '2' } } } },
  demo('Passo a passo', 'Uma torre **bloqueia** a fileira; a outra dá **xeque** na fileira seguinte. O amarelo mostra as fileiras que o rei preto não pode usar.', MATES.escadinha, [
    { move: 'a1a3', text: '**1. Ta3**: bloqueia a **3ª fileira**, logo abaixo do rei.', semCasas: { text: '**1. A Torre 1 sobe para a fileira 3**: bloqueia a passagem, logo abaixo do rei.', labels: { a3: '1', b1: '2' } }, marks: { hl: rank(3) }, arrows: [['a1', 'a3']] },
    { move: 'e4d4', text: 'O rei preto procura casas na 4ª fileira.', semCasas: { text: 'O rei preto procura casas na fileira 4.', labels: { a3: '1', b1: '2' } }, marks: { hl: rank(3) } },
    { move: 'b1b4', text: '**2. Tb4+**: xeque na **4ª**. A 3ª continua bloqueada.', semCasas: { text: '**2. A Torre 2 sobe para a fileira 4**: xeque! A fileira 3 continua bloqueada.', labels: { a3: '1', b4: '2' } }, marks: { hl: [...rank(3), ...rank(4)], danger: ['d4'] }, arrows: [['b1', 'b4']] },
    { move: 'd4e5', text: 'O rei é obrigado a subir para a **5ª**.', semCasas: { text: 'O rei é obrigado a subir para a **fileira 5**.', labels: { a3: '1', b4: '2' } }, marks: { hl: rank(4) } },
    { move: 'a3a5', text: '**3. Ta5+**: a torre de baixo passa por cima e vira o degrau seguinte.', semCasas: { text: '**3. A Torre 1 sobe para a fileira 5**: xeque! Ela passa por cima e vira o degrau seguinte.', labels: { a5: '1', b4: '2' } }, marks: { hl: [...rank(4), ...rank(5)], danger: ['e5'] }, arrows: [['a3', 'a5']] },
    { move: 'e5d6', text: 'Sobe para a 6ª.', semCasas: { text: 'O rei sobe para a fileira 6.', labels: { a5: '1', b4: '2' } }, marks: { hl: rank(5) } },
    { move: 'b4b6', text: '**4. Tb6+**.', semCasas: { text: '**4. A Torre 2 sobe para a fileira 6**: xeque!', labels: { a5: '1', b6: '2' } }, marks: { hl: [...rank(5), ...rank(6)], danger: ['d6'] }, arrows: [['b4', 'b6']] },
    { move: 'd6e7', text: 'Sobe para a 7ª.', semCasas: { text: 'O rei sobe para a fileira 7.', labels: { a5: '1', b6: '2' } }, marks: { hl: rank(6) } },
    { move: 'a5a7', text: '**5. Ta7+**.', semCasas: { text: '**5. A Torre 1 sobe para a fileira 7**: xeque!', labels: { a7: '1', b6: '2' } }, marks: { hl: [...rank(6), ...rank(7)], danger: ['e7'] }, arrows: [['a5', 'a7']] },
    { move: 'e7d8', text: 'Chegou à 8ª fileira: a última.', semCasas: { text: 'O rei chegou à **fileira 8**: a última.', labels: { a7: '1', b6: '2' } }, marks: { hl: rank(7) } },
    { move: 'b6b8', text: '**6. Tb8#**: xeque-mate na 8ª fileira. A torre de a7 tira a 7ª; a de b8 dá o xeque.', semCasas: { text: '**6. A Torre 2 sobe para a fileira 8: xeque-mate!** A Torre 1 tira a fileira 7; a Torre 2 dá o xeque.', labels: { a7: '1', b8: '2' } }, marks: { hl: [...rank(7), ...rank(8)], danger: ['d8'] }, arrows: [['b6', 'b8']] },
  ]),
  demo('Torre em risco', 'O rei chegou perto de uma torre? Ela **foge para longe**, sem sair da fileira.', RISCO, [
    { text: 'O rei preto **ameaça a torre** de a3 (vermelho).', semCasas: { text: 'O rei preto **ameaça a Torre 1** (vermelho).', labels: { a3: '1', g1: '2' } }, marks: { danger: ['a3'], ring: ['b4'], hl: rank(3) } },
    { move: 'a3h3', text: 'A torre vai **o mais longe possível** na mesma fileira (**a3 → h3**). Fica **longe do rei** e continua **bloqueando a 3ª fileira**.', semCasas: { text: 'A **Torre 1** vai **o mais longe possível**, para o outro lado, na mesma fileira. Fica **longe do rei** e continua **bloqueando a fileira 3**.', labels: { h3: '1', g1: '2' } }, marks: { hl: rank(3), good: ['h3'] }, arrows: [['a3', 'h3']] },
  ]),
  demo('Cuidados', 'Três cuidados para a escadinha dar certo:', MESMA_COLUNA, [
    { text: '**1. Torres na mesma coluna** (a1 e a2): a **Torre 1** quer subir…', semCasas: '**1. Torres na mesma coluna**: a **Torre 1** quer subir…', labels: { a1: '1', a2: '2' }, arrows: [['a1', 'a4']] },
    { text: '…mas a **Torre 2** está no caminho! **Torre não pula peça**: uma atrapalha a outra.', labels: { a1: '1', a2: '2' }, marks: { danger: ['a2'] }, arrows: [['a1', 'a4']] },
    { fen: MATES.escadinha, text: 'Por isso, deixe as torres em **colunas diferentes** (a e b): cada uma sobe livre.', semCasas: 'Por isso, deixe as torres em **colunas diferentes**: cada uma sobe livre.', labels: { a1: '1', b1: '2' }, marks: { hl: [...file('a'), ...file('b')] } },
    { text: '**2.** Não deixe o **seu rei** no caminho das torres. **3.** O último lance tem de ser **xeque**: rei sem lance e sem xeque é **afogamento** (empate).', marks: { ring: ['e2'] } },
  ]),
  ask('O que cada torre faz na escadinha?', ['Uma bloqueia a fileira, a outra dá xeque', 'As duas dão xeque juntas', 'Uma protege a outra'], 0, 'Degraus alternados.', { board: { fen: '8/8/8/8/3k4/R7/4K3/1R6 b - - 0 1', marks: { hl: rank(3) } } }),
  ask('Qual lance das brancas para fazer o mate escadinha?', ['Torre 1 na fileira 3, para bloquear a passagem do rei', 'Torre 2 na fileira 4, para dar xeque', 'Rei branco em d2, para se aproximar'], 0, 'Bloqueiem a fileira logo abaixo do rei.', { board: { fen: MATES.escadinha, mode: 'match', labels: { a1: '1', b1: '2' } },
    semCasas: { options: ['Torre 1 na fileira 3, para bloquear a passagem do rei', 'Torre 2 na fileira 4, para dar xeque', 'Rei branco uma casa para o lado, para se aproximar'] } }),
  ask('Qual lance dá o mate?', ['A Torre 2 (b2) vai para b8', 'A Torre 1 (a7) vai para a8', 'O rei branco vai para e3'], 0, 'A outra torre sobe para a 8ª.', { board: { fen: '3k4/R7/8/8/8/8/1R2K3/8 w - - 0 1', mode: 'match', labels: { a7: '1', b2: '2' } },
    semCasas: { options: ['A Torre 2 sobe até a fileira 8', 'A Torre 1 sai da fileira 7 e sobe para a fileira 8', 'O rei branco sobe uma fileira'], hint: 'A outra torre sobe para a fileira 8.' } }),
  ask('O rei preto ameaça a torre. O que fazer?', ['Afastá-la ao máximo na mesma fileira', 'Trocar as torres de coluna', 'Dar xeque com o rei'], 0, 'Mantenha o bloqueio.', { board: { fen: RISCO, mode: 'match', marks: { danger: ['a3'], hl: rank(3) } },
    semCasas: { title: 'O rei preto ameaça a Torre 1. O que fazer?', board: { fen: RISCO, mode: 'match', marks: { danger: ['a3'], hl: rank(3) }, labels: { a3: '1', g1: '2' } } } }),
  yesNo('É bom deixar as duas torres na mesma coluna?', false, 'Evitem.'),
  ask('O rei preto ficou sem lances e não está em xeque. É…', ['Afogamento: empate', 'Xeque-mate', 'Xeque'], 0, 'Confiram que o último lance é xeque.'),
]);

const OPOS_D = '8/8/8/4k3/8/Q3K3/8/8 w - - 0 1';
const LQ = '8/4k3/Q7/3K4/8/8/8/8 w - - 0 1';
const FIM_D = '4k3/Q7/4K3/8/8/8/8/8 w - - 0 1';
const mateDama = lesson('dama', 'Mate com dama', 'wQ', [
  { ...theory('Posição de referência', 'Rei preto **e4**; rei branco **e2**; dama em **a1**. A dama **não empurra o rei sozinha**: ela **corta a fileira** e o **seu rei se aproxima**, alternando a posição em **“L”** e a **oposição**.', MATES.dama),
    semCasas: 'Rei preto **no meio** do tabuleiro; rei branco **logo abaixo**; dama **no canto**. A dama **não empurra o rei sozinha**: ela **corta a fileira** e o **seu rei se aproxima**, alternando a posição em **“L”** e a **oposição**.' },
  demo('1 e 2. Cortar a fileira', 'Ache a fileira **logo abaixo** do rei preto (a 3ª) e domine-a com a dama.', MATES.dama, [
    { text: 'O rei preto está na 4ª fileira.', marks: { hl: rank(3) } },
    { move: 'a1a3', text: '**Da3**: o rei preto não desce mais; só pode subir.', semCasas: '**A dama sobe para a fileira 3**: o rei preto não desce mais; só pode subir.', marks: { hl: rank(3) } },
  ]),
  { ...theory('3. Reis em “L”', 'Traga o seu rei (**Re3** ou **Rd3**) até ficar a uma **distância de cavalo** (em **“L”**) do rei preto. Assim ele controla casas de fuga sem atrapalhar a dama.', LQ, { marks: { ring: ['d5', 'e7'] }, arrows: [['d5', 'd7', 'e7']] }),
    semCasas: 'Traga o seu rei até ficar a uma **distância de cavalo** (em **“L”**) do rei preto. Assim ele controla casas de fuga sem atrapalhar a dama.' },
  demo('4. Dar um tempo', '**Regra:** reis em **“L”** e é a sua vez? **Dê um tempo com a dama.**', LQ, [
    { text: 'Reis em **“L”** e é a vez das brancas.', marks: { ring: ['d5', 'e7'] }, arrows: [['d5', 'd7', 'e7']] },
    { move: 'a6b6', text: 'A dama anda **uma casa só** (a6 → b6) e **continua cortando** a 6ª fileira.', semCasas: 'A dama anda **uma casa só** para o lado e **continua cortando** a fileira 6.', marks: { hl: rank(6) }, arrows: [['a6', 'b6']] },
    { text: '**Cuidado para não afogar:** o rei preto ainda tem casas para andar (verde). Agora **ele** é que tem de se mexer e cai **na frente** do seu rei.', marks: { good: ['d7', 'e8', 'f8', 'f7'], hl: rank(6) } },
  ]),
  demo('5. Xeque na oposição', 'Reis **frente a frente**, com uma casa entre eles: xeque da dama **na fileira do rei preto**.', OPOS_D, [
    { text: 'Oposição: rei branco **e3**, rei preto **e5**.', semCasas: 'Oposição: os reis estão **frente a frente**, com uma casa entre eles.', marks: { ring: ['e3', 'e5'] } },
    { move: 'a3a5', text: '**Da5+**: o rei branco segura d4, e4 e f4; o rei preto **recua uma fileira**.', semCasas: '**A dama sobe para a fileira 5**: xeque! O rei branco segura as casas de baixo; o rei preto **recua uma fileira**.' },
    { move: 'e5e6', text: 'Repita o ciclo até a 8ª fileira.' },
  ]),
  demo('A partida inteira, lance a lance', 'Da posição de referência até o mate: a dama **corta**, o **rei se aproxima** e a dama dá **xeque na oposição**. A **seta em “L”** mostra quando os reis estão em “L”.', MATES.dama, comSetaL(MATES.dama, [
    { move: 'a1c3', text: '**1. Dc3**: a dama corta a passagem do rei preto.', semCasas: '**1. A dama vai para a fileira 3**: corta a passagem do rei preto.', arrows: [['a1', 'c3']] },
    { move: 'e4f4', text: '1… Rf4.', semCasas: 'O rei preto vai para o lado.' },
    { move: 'c3d3', text: '**2. Dd3**: a dama corta a **3ª fileira** e a **coluna d**.', semCasas: '**2. A dama anda uma casa para o lado**: corta a **fileira 3** e a coluna onde está.', marks: { hl: [...rank(3), ...file('d')] }, arrows: [['c3', 'd3']] },
    { move: 'f4g4', text: '2… Rg4.', semCasas: 'O rei preto vai para o lado.' },
    { move: 'e2f2', text: '**3. Rf2**: o rei branco se aproxima.', semCasas: '**3. O rei branco se aproxima.**', arrows: [['e2', 'f2']] },
    { move: 'g4h4', text: '3… Rh4.', semCasas: 'O rei preto vai para a borda.' },
    { move: 'f2g2', text: '**4. Rg2**: mais perto.', semCasas: '**4. O rei branco chega mais perto.**', arrows: [['f2', 'g2']] },
    { move: 'h4g4', text: '4… Rg4: reis **frente a frente** (oposição).', semCasas: 'O rei preto volta: reis **frente a frente** (oposição).', marks: { ring: ['g2', 'g4'] } },
    { move: 'd3d4', text: '**5. Dd4+**: **xeque na oposição**. O rei preto recua.', semCasas: '**5. A dama sobe para a fileira 4**: **xeque na oposição**. O rei preto recua.', marks: { danger: ['g4'], hl: rank(4) }, arrows: [['d3', 'd4']] },
    { move: 'g4f5', text: '5… Rf5.', semCasas: 'O rei preto sobe para a fileira 5.' },
    { move: 'g2g3', text: '**6. Rg3**: o rei branco sobe junto.', semCasas: '**6. O rei branco sobe junto.**', arrows: [['g2', 'g3']] },
    { move: 'f5g5', text: '6… Rg5: oposição de novo.', semCasas: 'O rei preto vai para o lado: oposição de novo.', marks: { ring: ['g3', 'g5'] } },
    { move: 'd4d5', text: '**7. Dd5+**: xeque na oposição.', semCasas: '**7. A dama sobe para a fileira 5**: xeque na oposição.', marks: { danger: ['g5'], hl: rank(5) }, arrows: [['d4', 'd5']] },
    { move: 'g5g6', text: '7… Rg6.', semCasas: 'O rei preto sobe para a fileira 6.' },
    { move: 'g3h4', text: '**8. Rh4**: o rei branco se aproxima.', semCasas: '**8. O rei branco se aproxima.**', arrows: [['g3', 'h4']] },
    { move: 'g6f6', text: '8… Rf6.', semCasas: 'O rei preto vai para o lado.' },
    { move: 'h4g4', text: '**9. Rg4**.', semCasas: '**9. O rei branco vai para o lado.**', arrows: [['h4', 'g4']] },
    { move: 'f6g6', text: '9… Rg6: oposição.', semCasas: 'O rei preto volta: oposição.', marks: { ring: ['g4', 'g6'] } },
    { move: 'd5d6', text: '**10. Dd6+**: xeque na oposição.', semCasas: '**10. A dama sobe para a fileira 6**: xeque na oposição.', marks: { danger: ['g6'], hl: rank(6) }, arrows: [['d5', 'd6']] },
    { move: 'g6h7', text: '10… Rh7.', semCasas: 'O rei preto sobe para a fileira 7.' },
    { move: 'g4g5', text: '**11. Rg5**.', semCasas: '**11. O rei branco sobe.**', arrows: [['g4', 'g5']] },
    { move: 'h7g7', text: '11… Rg7: oposição.', semCasas: 'O rei preto vai para o lado: oposição.', marks: { ring: ['g5', 'g7'] } },
    { move: 'd6d7', text: '**12. Dd7+**: o rei vai para a borda.', semCasas: '**12. A dama sobe para a fileira 7**: xeque! O rei vai para a borda.', marks: { danger: ['g7'], hl: rank(7) }, arrows: [['d6', 'd7']] },
    { move: 'g7f8', text: '12… Rf8.', semCasas: 'O rei preto vai para a fileira 8.' },
    { move: 'g5g6', text: '**13. Rg6**.', semCasas: '**13. O rei branco sobe.**', arrows: [['g5', 'g6']] },
    { move: 'f8g8', text: '13… Rg8.', semCasas: 'O rei preto vai para o lado.' },
    { move: 'd7g7', text: '**14. Dg7#**: **beijo fatal**! A dama na frente do rei, protegida pelo rei branco. (Também dava **Dd8#**, mate no fundo.)', semCasas: '**14. A dama encosta no rei preto: xeque-mate!** É o **beijo fatal**: a dama na frente do rei, protegida pelo rei branco. (Também dava mate com a dama na fileira 8: o **mate no fundo**.)', marks: { danger: ['g8'], ring: ['g6'] }, arrows: [['d7', 'g7']] },
  ])),
  { ...demo('Os dois mates finais', 'Rei preto **e8**, rei branco **e6**.', FIM_D, [
    { move: 'a7e7', text: '**Beijo fatal: De7#**. A dama encosta no rei, protegida pelo rei branco.', semCasas: '**Beijo fatal**: a dama encosta no rei preto, protegida pelo rei branco.', arrows: [['a7', 'e7']], marks: { danger: ['e8'], ring: ['e6'] } },
    { fen: FIM_D, move: 'a7a8', text: '**Mate no fundo: Da8#**. O rei branco tira a 7ª fileira.', semCasas: '**Mate no fundo**: a dama vai para a **fileira 8**. O rei branco tira a fileira 7.', arrows: [['a7', 'a8']], marks: { danger: ['e8'], hl: ['d7', 'e7', 'f7'] } },
  ]), semCasas: 'Rei preto **na borda**; rei branco **na frente dele**, com uma casa entre os dois.' },
  { ...theory('Alerta: afogamento!', 'Rei preto em **h8** e dama em **g6** ou **f7** sem dar xeque: o rei não tem lance e **não está em xeque** — **empate**. **Regra de ouro**: “Se eu jogar a dama aqui, o rei adversário está em xeque? Se não estiver, ele tem alguma casa para mexer?”', STALE, { marks: { hl: ['g8', 'g7', 'h7'] } }),
    semCasas: 'Rei preto **no canto** e a dama **perto dele**, sem dar xeque: o rei não tem lance e **não está em xeque** — **empate**. **Regra de ouro**: “Se eu jogar a dama aqui, o rei adversário está em xeque? Se não estiver, ele tem alguma casa para mexer?”' },
  ask('Quais são os tipos de mate que a Dama pode fazer?', ['Beijo fatal ou mate no fundo', 'Só o mate escadinha', 'Afogamento ou xeque'], 0, 'Os dois mates finais.'),
  ask('Qual é o primeiro lance?', ['Dama vai para a fileira 3', 'Dama vai para a fileira 4', 'Dama vai para a fileira 5'], 0, 'A fileira logo abaixo do rei preto.', { board: { fen: MATES.dama, mode: 'match' } }),
  ask('Reis em “L” e é a sua vez. O que fazer?', ['Dar um tempo com a Dama', 'Dar xeque', 'Afastar o rei'], 0, 'Dar um tempo.', { board: { fen: LQ, mode: 'match', marks: { ring: ['d5', 'e7'] } } }),
  ask('Reis frente a frente (oposição). O que fazer?', ['Dar xeque com a Dama', 'Dar um tempo', 'Afastar o rei'], 0, 'O rei preto recua uma fileira.', { board: { fen: OPOS_D, mode: 'match', marks: { ring: ['e3', 'e5'] } } }),
  ask('Qual lance é o beijo fatal?', ['Dama na frente do Rei', 'A dama vai para a6', 'O rei branco vai para d6'], 0, 'A dama protegida pelo rei.', { board: { fen: FIM_D, mode: 'match' }, semCasas: { options: ['Dama na frente do Rei', 'A dama sobe uma fileira, longe do rei', 'O rei branco vai para o lado'] } }),
  classify('7k/8/6Q1/8/8/8/8/4K3 b - - 0 1', ['check', 'mate', 'stalemate'], 'O rei preto está em xeque? Tem lance?', 'Xeque, xeque-mate ou afogamento?'),
]);

const OPOS_T = '8/8/8/4k3/8/R3K3/8/8 w - - 0 1';
const FIM_T = '4k3/R7/4K3/8/8/8/8/8 w - - 0 1';
const mateTorre = lesson('torre', 'Mate com torre', 'wR', [
  { ...theory('Posição de referência', 'Rei preto **e4**; rei branco **e2**; torre em **a1**. Mesma lógica do mate de dama: **corte de fileira**, reis em **“L”** e **oposição**.', MATES.torre),
    semCasas: 'Rei preto **no meio** do tabuleiro; rei branco **logo abaixo**; torre **no canto**. Mesma lógica do mate de dama: **corte de fileira**, reis em **“L”** e **oposição**.' },
  { ...theory('1. Ache o rei adversário', 'Em qual **fileira** está o rei preto? Rei em **e4** → **4ª fileira**.', MATES.torre, { marks: { ring: ['e4'], hl: rank(4) } }),
    semCasas: 'Em qual **fileira** está o rei preto? Na **fileira 4**.' },
  demo('2. Corte a passagem', 'Coloque a torre na fileira **logo abaixo** do rei (a **3ª**).', MATES.torre, [
    { text: 'O rei está na 4ª fileira. A de baixo é a **3ª**.', marks: { ring: ['e4'], hl: rank(3) } },
    { move: 'a1a3', text: '**Ta3**: o rei **não desce mais**.', semCasas: '**A torre sobe para a fileira 3**: o rei **não desce mais**.', marks: { hl: rank(3) }, arrows: [['a1', 'a3']] },
  ]),
  demo('3. Forme o “L” com os reis', 'Aproxime o **seu rei** até formar um **“L”** (salto de cavalo) com o rei adversário.', '8/8/8/5k2/R7/3K4/8/8 w - - 0 1', [
    { text: 'A torre já está em **a4**: corta a **4ª** fileira, **entre os reis**.', semCasas: 'A torre já está na **fileira 4**: corta a passagem, **entre os reis**.', marks: { hl: rank(4) } },
    { text: 'O **seu rei** está em **d3**. Com o rei preto em **f5**, ainda **não** forma o “L”.', semCasas: 'O **seu rei** ainda **não** forma o “L” com o rei preto.', marks: { ring: ['d3', 'f5'], hl: rank(4) } },
    { move: 'd3e3', text: '**Re3**: agora os reis estão em **“L”** (e3 e f5).', semCasas: 'O **seu rei** anda uma casa para o lado: agora os reis estão em **“L”**.', marks: { ring: ['e3', 'f5'], hl: rank(4) }, arrows: [['d3', 'e3'], ['e3', 'e5', 'f5']] },
  ]),
  demo('4. Espere a oposição', 'Agora é a vez do rei preto. **Espere** ele se mexer.', '8/8/8/5k2/R7/4K3/8/8 b - - 0 1', [
    { text: 'A torre corta a **4ª** fileira e os reis estão em **“L”**. Vez das pretas…', marks: { ring: ['e3', 'f5'], hl: rank(4) } },
    { move: 'f5e5', text: 'O rei preto entrou na **oposição**: reis **frente a frente**.', marks: { ring: ['e3', 'e5'], hl: rank(4) } },
    { move: 'a4a5', text: '**Ta5+**: xeque na fileira do rei preto!', semCasas: '**A torre sobe para a fileira 5**: xeque na fileira do rei preto!', marks: { danger: ['e5'], hl: rank(5) }, arrows: [['a4', 'a5']] },
    { move: 'e5e6', text: 'O rei preto **foge para cima**: 6ª fileira.', semCasas: 'O rei preto **foge para cima**: fileira 6.', marks: { hl: rank(5) } },
    { move: 'e3d4', text: 'O **seu rei** sobe para **d4**: reis em **“L”** de novo (d4 e e6).', semCasas: 'O **seu rei** sobe uma fileira: reis em **“L”** de novo.', marks: { ring: ['d4', 'e6'], hl: rank(5) }, arrows: [['e3', 'd4'], ['d4', 'd6', 'e6']] },
    { text: '**Vez das pretas. Observação:** se o rei **fugir**, mantenha o **“L”** com o seu rei; se ele **entrar em oposição**, dê **xeque com a torre**.', marks: { ring: ['d4', 'e6'], hl: rank(5) } },
  ]),
  demo('5. Dê xeque e empurre', 'Reis em **oposição**: xeque com a torre **na fileira do rei** adversário.', '8/8/8/8/4k3/R7/4K3/8 w - - 0 1', [
    { text: 'Reis **frente a frente**: e2 e e4.', semCasas: 'Reis **frente a frente**, com uma casa entre eles.', marks: { ring: ['e2', 'e4'], hl: rank(3) } },
    { move: 'a3a4', text: '**Ta4+**: xeque! O seu rei segura as casas de baixo.', semCasas: '**A torre sobe para a fileira 4**: xeque! O seu rei segura as casas de baixo.', marks: { danger: ['e4'], hl: rank(4) }, arrows: [['a3', 'a4']] },
    { move: 'e4e5', text: 'O rei preto **recua** para a **5ª fileira**.', marks: { hl: rank(4) } },
  ]),
  demo('Torre em risco', 'O rei ameaçou a torre? Ela vai o **mais longe possível**, na **mesma fileira**.', '8/8/8/8/1k6/R7/4K3/8 w - - 0 1', [
    { text: 'O rei preto encostou na torre: **a3 está em perigo**!', semCasas: 'O rei preto encostou na torre: **ela está em perigo**!', marks: { danger: ['a3'], ring: ['b4'], hl: rank(3) }, arrows: [['b4', 'a3']] },
    { move: 'a3h3', text: '**Th3**: a torre foge para **o outro lado** do tabuleiro e **continua cortando** a 3ª fileira.', semCasas: 'A torre foge para **o outro lado** do tabuleiro e **continua cortando** a fileira 3.', marks: { good: ['h3'], hl: rank(3) }, arrows: [['a3', 'h3']] },
  ]),
  theory('6. Repita até a borda', 'Repita o ciclo: **corta → “L” → tempo → oposição → xeque**, até encostar o rei na **8ª fileira** e dar **xeque-mate**!', FIM_T, { marks: { ring: ['e6', 'e8'], hl: rank(7) } }),
  demo('A partida inteira, lance a lance', 'Da posição de referência até o mate: a torre **corta**, o **rei se aproxima** e a torre dá **xeque na oposição**. A **seta em “L”** mostra quando os reis estão em “L”.', MATES.torre, comSetaL(MATES.torre, [
    { move: 'a1a3', text: '**1. Ta3**: corta a **3ª fileira**.', semCasas: '**1. A torre sobe para a fileira 3**: corta a passagem.', marks: { hl: rank(3) }, arrows: [['a1', 'a3']] },
    { move: 'e4d4', text: '1… Rd4.', semCasas: 'O rei preto vai para o lado.', marks: { hl: rank(3) } },
    { move: 'a3b3', text: '**2. Tb3**: a torre continua cortando a 3ª fileira.', semCasas: '**2. A torre anda uma casa para o lado**: continua cortando a fileira 3.', marks: { hl: rank(3) }, arrows: [['a3', 'b3']] },
    { move: 'd4c4', text: '2… Rc4: o rei preto **ameaça a torre**!', semCasas: 'O rei preto **ameaça a torre**!', marks: { hl: rank(3), danger: ['b3'] } },
    { move: 'b3h3', text: '**3. Th3**: torre em risco vai o **mais longe possível**, na mesma fileira.', semCasas: '**3. Torre em risco vai o mais longe possível**, para o outro lado, na mesma fileira.', marks: { hl: rank(3) }, arrows: [['b3', 'h3']] },
    { move: 'c4d4', text: '3… Rd4.', semCasas: 'O rei preto volta para o meio.', marks: { hl: rank(3) } },
    { move: 'h3g3', text: '**4. Tg3**: longe do rei preto e ainda cortando.', semCasas: '**4. A torre anda uma casa**: longe do rei preto e ainda cortando.', marks: { hl: rank(3) }, arrows: [['h3', 'g3']] },
    { move: 'd4c4', text: '4… Rc4.', semCasas: 'O rei preto vai para o lado.', marks: { hl: rank(3) } },
    { move: 'e2d2', text: '**5. Rd2**: o rei branco **se aproxima**.', semCasas: '**5. O rei branco se aproxima.**', marks: { hl: rank(3) }, arrows: [['e2', 'd2']] },
    { move: 'c4b4', text: '5… Rb4.', semCasas: 'O rei preto vai para o lado.', marks: { hl: rank(3) } },
    { move: 'd2c2', text: '**6. Rc2**: o rei branco se aproxima.', semCasas: '**6. O rei branco se aproxima de novo.**', marks: { hl: rank(3) }, arrows: [['d2', 'c2']] },
    { move: 'b4c4', text: '6… Rc4: **oposição** (reis frente a frente).', semCasas: 'O rei preto volta: **oposição** (reis frente a frente).', marks: { hl: rank(3), ring: ['c2', 'c4'] } },
    { move: 'g3g4', text: '**7. Tg4+**: **xeque na oposição**; o rei preto recua.', semCasas: '**7. A torre sobe para a fileira 4**: **xeque na oposição**; o rei preto recua.', marks: { hl: [...rank(3), ...rank(4)], danger: ['c4'] }, arrows: [['g3', 'g4']] },
    { move: 'c4d5', text: '7… Rd5.', semCasas: 'O rei preto sobe para a fileira 5.', marks: { hl: rank(4) } },
    { move: 'c2c3', text: '**8. Rc3**: o rei se aproxima.', semCasas: '**8. O rei branco sobe.**', marks: { hl: rank(4) }, arrows: [['c2', 'c3']] },
    { move: 'd5e5', text: '8… Re5.', semCasas: 'O rei preto vai para o lado.', marks: { hl: rank(4) } },
    { move: 'c3d3', text: '**9. Rd3**: reis em **“L”** (d3 e e5).', semCasas: '**9. O rei branco vai para o lado**: reis em **“L”**.', marks: { hl: rank(4), ring: ['d3', 'e5'] }, arrows: [['c3', 'd3']] },
    { move: 'e5d5', text: '9… Rd5: **oposição**.', semCasas: 'O rei preto volta: **oposição**.', marks: { hl: rank(4), ring: ['d3', 'd5'] } },
    { move: 'g4g5', text: '**10. Tg5+**: **xeque na oposição**.', semCasas: '**10. A torre sobe para a fileira 5**: **xeque na oposição**.', marks: { hl: [...rank(4), ...rank(5)], danger: ['d5'] }, arrows: [['g4', 'g5']] },
    { move: 'd5e6', text: '10… Re6.', semCasas: 'O rei preto sobe para a fileira 6.', marks: { hl: rank(5) } },
    { move: 'd3d4', text: '**11. Rd4**: reis em **“L”** (d4 e e6).', semCasas: '**11. O rei branco sobe**: reis em **“L”**.', marks: { hl: rank(5), ring: ['d4', 'e6'] }, arrows: [['d3', 'd4']] },
    { move: 'e6f6', text: '11… Rf6: o rei preto **ameaça a torre**!', semCasas: 'O rei preto vai para o lado e **ameaça a torre**!', marks: { hl: rank(5), danger: ['g5'] } },
    { move: 'g5b5', text: '**12. Tb5**: a torre vai **para longe**, sem sair da 5ª fileira.', semCasas: '**12. A torre vai para longe**, sem sair da fileira 5.', marks: { hl: rank(5) }, arrows: [['g5', 'b5']] },
    { move: 'f6g6', text: '12… Rg6.', semCasas: 'O rei preto vai para o lado.', marks: { hl: rank(5) } },
    { move: 'd4e4', text: '**13. Re4**: o rei se aproxima.', semCasas: '**13. O rei branco vai para o lado.**', marks: { hl: rank(5) }, arrows: [['d4', 'e4']] },
    { move: 'g6h6', text: '13… Rh6.', semCasas: 'O rei preto vai para a borda.', marks: { hl: rank(5) } },
    { move: 'e4f4', text: '**14. Rf4**: o rei se aproxima.', semCasas: '**14. O rei branco vai para o lado de novo.**', marks: { hl: rank(5) }, arrows: [['e4', 'f4']] },
    { move: 'h6g6', text: '14… Rg6: reis em **“L”** (f4 e g6).', semCasas: 'O rei preto volta: reis em **“L”**.', marks: { hl: rank(5), ring: ['f4', 'g6'] } },
    { move: 'b5c5', text: '**15. Tc5**: reis em “L”, então **tempo**: a torre anda **uma casa só**.', semCasas: '**15. A torre anda uma casa só**: reis em “L”, então **tempo**.', marks: { hl: rank(5) }, arrows: [['b5', 'c5']] },
    { move: 'g6f6', text: '15… Rf6: **oposição**.', semCasas: 'O rei preto vai para o lado: **oposição**.', marks: { hl: rank(5), ring: ['f4', 'f6'] } },
    { move: 'c5c6', text: '**16. Tc6+**: **xeque na oposição**.', semCasas: '**16. A torre sobe para a fileira 6**: **xeque na oposição**.', marks: { hl: [...rank(5), ...rank(6)], danger: ['f6'] }, arrows: [['c5', 'c6']] },
    { move: 'f6g7', text: '16… Rg7.', semCasas: 'O rei preto sobe para a fileira 7.', marks: { hl: rank(6) } },
    { move: 'f4f5', text: '**17. Rf5**: o rei se aproxima.', semCasas: '**17. O rei branco sobe.**', marks: { hl: rank(6) }, arrows: [['f4', 'f5']] },
    { move: 'g7h7', text: '17… Rh7.', semCasas: 'O rei preto vai para a borda.', marks: { hl: rank(6) } },
    { move: 'f5g5', text: '**18. Rg5**: o rei se aproxima.', semCasas: '**18. O rei branco vai para o lado.**', marks: { hl: rank(6) }, arrows: [['f5', 'g5']] },
    { move: 'h7g7', text: '18… Rg7: **oposição**.', semCasas: 'O rei preto volta: **oposição**.', marks: { hl: rank(7), ring: ['g5', 'g7'] } },
    { move: 'c6c7', text: '**19. Tc7+**: xeque; o rei preto vai para a **borda**.', semCasas: '**19. A torre sobe para a fileira 7**: xeque; o rei preto vai para a **borda**.', marks: { hl: [...rank(6), ...rank(7)], danger: ['g7'] }, arrows: [['c6', 'c7']] },
    { move: 'g7f8', text: '19… Rf8.', semCasas: 'O rei preto vai para a fileira 8.', marks: { hl: rank(7) } },
    { move: 'g5g6', text: '**20. Rg6**: o rei se aproxima.', semCasas: '**20. O rei branco sobe.**', marks: { hl: rank(7) }, arrows: [['g5', 'g6']] },
    { move: 'f8e8', text: '20… Re8.', semCasas: 'O rei preto vai para o lado.', marks: { hl: rank(7) } },
    { move: 'g6f6', text: '**21. Rf6**: reis em **“L”** (f6 e e8).', semCasas: '**21. O rei branco vai para o lado**: reis em **“L”**.', marks: { hl: rank(7), ring: ['f6', 'e8'] }, arrows: [['g6', 'f6']] },
    { move: 'e8d8', text: '21… Rd8.', semCasas: 'O rei preto vai para o lado.', marks: { hl: rank(7) } },
    { move: 'c7h7', text: '**22. Th7**: a torre espera **longe**, sem sair da 7ª fileira.', semCasas: '**22. A torre vai para longe** e espera, sem sair da fileira 7.', marks: { hl: rank(7) }, arrows: [['c7', 'h7']] },
    { move: 'd8e8', text: '22… Re8: reis em **“L”** (f6 e e8).', semCasas: 'O rei preto volta: reis em **“L”**.', marks: { hl: rank(7), ring: ['f6', 'e8'] } },
    { move: 'h7g7', text: '**23. Tg7**: **tempo** de uma casa.', semCasas: '**23. A torre anda uma casa só**: é o **tempo**.', marks: { hl: rank(7) }, arrows: [['h7', 'g7']] },
    { move: 'e8d8', text: '23… Rd8.', semCasas: 'O rei preto vai para o lado de novo.', marks: { hl: rank(7) } },
    { move: 'f6e6', text: '**24. Re6**: o rei se aproxima.', semCasas: '**24. O rei branco vai para o lado.**', marks: { hl: rank(7) }, arrows: [['f6', 'e6']] },
    { move: 'd8e8', text: '24… Re8: **oposição** na borda.', semCasas: 'O rei preto volta: **oposição** na borda.', marks: { hl: rank(7), ring: ['e6', 'e8'] } },
    { move: 'g7g8', text: '**25. Tg8#**: **xeque-mate** à distância, com os reis em oposição!', semCasas: '**25. A torre sobe para a fileira 8: xeque-mate** à distância, com os reis em oposição!', marks: { hl: [...rank(7), ...rank(8)], danger: ['e8'] }, arrows: [['g7', 'g8']] },
  ])),
  { ...demo('Mate final', 'Reis em **oposição** na borda: rei preto **e8**, rei branco **e6**.', FIM_T, [
    { move: 'a7a8', text: '**Ta8#**. Com a torre o mate é sempre **à distância**, na borda, com os reis em oposição.', semCasas: '**A torre sobe para a fileira 8: xeque-mate!** Com a torre o mate é sempre **à distância**, na borda, com os reis em oposição.', arrows: [['a7', 'a8']], marks: { danger: ['e8'], hl: ['d7', 'e7', 'f7'] } },
  ]), semCasas: 'Reis em **oposição** na borda: o rei preto na **fileira 8** e o rei branco na **fileira 6**.' },
  theory('7. Atenção: torre não dá beijo fatal', 'Com a **dama** dá para ficar **na frente do rei** (beijo fatal), porque ela anda na **diagonal**. A **torre não anda na diagonal**: o rei **foge** (verde)! Com a torre, o mate é sempre **à distância**.', '4k3/4R3/4K3/8/8/8/8/8 b - - 0 1', { marks: { good: ['d8', 'f8'], ring: ['e7'] } }),
  ask('Qual é o primeiro lance?', ['Torre vai para a fileira 3', 'Torre vai para a fileira 4', 'Torre vai para a fileira 5'], 0, 'A fileira logo abaixo do rei preto.', { board: { fen: MATES.torre, mode: 'match' } }),
  ask('Reis frente a frente (oposição). O que fazer?', ['Dar xeque com a Torre', 'Dar um tempo com a Torre', 'Afastar o rei'], 0, 'O rei preto recua uma fileira.', { board: { fen: OPOS_T, mode: 'match', marks: { ring: ['e3', 'e5'] } } }),
  ask('Qual lance dá o mate?', ['Torre na fileira 8', 'Torre na fileira 6', 'Rei branco na fileira 5'], 0, 'Os reis estão frente a frente.', { board: { fen: FIM_T, mode: 'match' } }),
  ask('Com a torre existe beijo fatal?', ['Não: o mate é sempre à distância', 'Sim, como com a dama'], 0, 'O rei preto capturaria a torre?', { keep: true }),
  ask('O rei preto ameaça a torre. O que fazer?', ['Ir o mais longe possível com a Torre', 'Ficar parada com a Torre', 'Subir uma fileira com a Torre'], 0, 'Mantenham o corte.', { board: { fen: '8/8/8/8/1k6/R7/4K3/8 w - - 0 1', mode: 'match', marks: { danger: ['a3'] } } }),
]);

const mates = modulo('mates', 'Mates básicos', 'wQ', '#3d2a6b', 'Escadinha, dama e torre, com as posições da apostila.',
  'Executar os três mates básicos a partir das posições de referência.', [escadinha, mateDama, mateTorre]);

export const modulosEm1 = [tabuleiro, pecas, xeque, promocao];

// =====================================================================
// INTERMEDIÁRIOS (p.4 a p.10: mates básicos até ganho de material; o módulo de mates fica acima)
// =====================================================================

const CASTLE = 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1';
const roque = modulo('roque', 'Roque', 'wK', '#6a3fa5', 'O único lance em que duas peças se movem.',
  'Executar o roque menor e o maior e conferir as condições.', [
    lesson('roque', 'Roque', 'wK', [
      theory('O que é', 'O **único lance** em que **duas peças** se movem: o rei anda **duas casas** em direção à torre e a torre **salta** para a casa ao lado dele. Protege o rei e ativa a torre.', CASTLE),
      demo('Roque menor: O-O', 'Do lado do rei.', CASTLE, [
        { text: 'Rei **e1 → g1**; torre **h1 → f1**.', semCasas: 'O **rei** anda **duas casas** para o lado da **torre do rei**; a torre pula para o lado dele.', arrows: [['e1', 'g1'], ['h1', 'f1']] },
        { move: 'e1g1', text: '**O-O**. Pretas: rei e8 → g8 e torre h8 → f8.', semCasas: '**Roque menor** feito! As pretas fazem igual, do lado delas.' },
      ], { semCasas: { title: 'Roque menor' } }),
      demo('Roque maior: O-O-O', 'Do lado da dama.', CASTLE, [
        { text: 'Rei **e1 → c1**; torre **a1 → d1**.', semCasas: 'O **rei** anda **duas casas** para o lado da **torre da dama**; a torre pula para o lado dele.', arrows: [['e1', 'c1'], ['a1', 'd1']] },
        { move: 'e1c1', text: '**O-O-O**. Pretas: rei e8 → c8 e torre a8 → d8.', semCasas: '**Roque maior** feito! As pretas fazem igual, do lado delas.' },
      ], { semCasas: { title: 'Roque maior' } }),
      demo('O rei que saiu e voltou', 'Se o rei **já se mexeu**, **não tem mais roque**, mesmo voltando para o lugar.', CASTLE, [
        { text: 'Rei em **e1**: ainda pode rocar.', semCasas: 'O rei está na **casa de saída**: ainda pode rocar.', marks: { ring: ['e1'], good: ['g1', 'c1'] } },
        { move: 'e1e2', text: 'O rei branco **anda** (e1 → e2)…', semCasas: 'O rei branco **anda** uma casa…', arrows: [['e1', 'e2']] },
        { move: 'e8e7', text: '(as pretas jogam)' },
        { move: 'e2e1', text: '…e **volta** para e1.', semCasas: '…e **volta** para a casa de saída.', arrows: [['e2', 'e1']] },
        { move: 'e7e8', text: '(as pretas jogam)' },
        { text: 'Está no mesmo lugar, mas **já se mexeu**: **não pode mais fazer o roque!**', marks: { ring: ['e1'], danger: ['g1', 'c1'] } },
      ]),
      { ...theory('Condições', '**1.** Rei e torre **nunca se moveram** (o rei que saiu e voltou perde o direito). **2.** Caminho **livre** entre eles (no O-O-O, b1/b8 também). **3.** O rei **não está em xeque**. **4.** O rei **não passa nem chega** a casa atacada.', CASTLE),
        semCasas: '**1.** Rei e torre **nunca se moveram** (o rei que saiu e voltou perde o direito). **2.** Caminho **livre** entre eles. **3.** O rei **não está em xeque**. **4.** O rei **não passa nem chega** a casa atacada.' },
      { ...theory('b1 pode estar atacada', 'No roque maior, **b1** pode estar atacada: só a torre passa por ela. A restrição vale para as casas do **rei**: f1 e g1 (menor), d1 e c1 (maior).', 'r3k3/8/8/8/4b3/8/8/R3K3 w Q - 0 1', { arrows: [['e4', 'b1']], marks: { danger: ['b1'], good: ['c1', 'd1'] } }),
        semCasas: { title: 'A casa ao lado da torre', text: 'No roque maior, a casa **ao lado da torre** pode estar atacada: só a torre passa por ela. A regra vale só para as casas por onde o **rei** passa e onde ele chega.' } },
      { ...theory('Direito temporário', 'Com **f1 atacada**, não dá para fazer o roque menor **agora**, mas o direito **não se perde**. O roque maior continua possível.', '4kr2/8/8/8/8/8/8/R3K2R w KQ - 0 1', { arrows: [['f8', 'f1']], marks: { danger: ['f1'] } }),
        semCasas: 'Com a casa **ao lado do rei atacada**, não dá para fazer o roque menor **agora**, mas o direito **não se perde**. O roque maior continua possível.' },
      demo('Em aula: primeiro o rei', 'Com **uma só mão**: **primeiro o rei**, depois a torre.', CASTLE, [
        { text: 'Toque **primeiro no rei**.', marks: { ring: ['e1'] } },
        { fen: 'r3k2r/8/8/8/8/8/8/R5KR w kq - 0 1', text: '**1º** O **rei** anda **sozinho** duas casas (e1 → g1).', semCasas: '**1º** O **rei** anda **sozinho** duas casas.', arrows: [['e1', 'g1']], marks: { ring: ['g1'] } },
        { fen: 'r3k2r/8/8/8/8/8/8/R4RK1 b kq - 0 1', text: '**2º** Só depois a **torre pula o rei** e para do lado dele (h1 → f1).', semCasas: '**2º** Só depois a **torre pula o rei** e para do lado dele.', arrows: [['h1', 'f1']], marks: { ring: ['f1'] } },
      ]),
      ask('O que é o roque?', ['O único lance em que duas peças se movem: rei e torre', 'Uma captura especial do peão', 'A promoção do rei'], 0, 'Protege o rei e ativa a torre.'),
      ask('O roque menor é feito com qual torre?', ['Torre do rei', 'Torre da dama', 'As duas torres'], 0, 'O lado do rei.', { board: { fen: CASTLE } }),
      ask('O roque maior é feito com qual torre?', ['Torre da dama', 'Torre do rei', 'As duas torres'], 0, 'O lado da dama.', { board: { fen: CASTLE } }),
      yesNo('As duas torres já se moveram. Ainda dá para fazer o roque?', false, 'Sem torre que nunca se mexeu, não tem roque.'),
      yesNo('A casa entre o rei e a torre está sob ataque. Posso fazer o roque?', false, 'O rei não passa por casa atacada.', { board: { fen: '4kr2/8/8/8/8/8/8/4K2R w K - 0 1', mode: 'match', arrows: [['f8', 'f1']], marks: { danger: ['f1'] } } }),
      yesNo('O rei está em xeque. Posso fazer o roque para fugir do xeque?', false, 'Rei em xeque não faz roque.', { board: { fen: '4r1k1/8/8/8/8/8/8/4K2R w K - 0 1', mode: 'match', arrows: [['e8', 'e1']], marks: { danger: ['e1'] } } }),
      ask('Ao rocar, qual peça se toca primeiro?', ['O rei', 'A torre', 'Tanto faz'], 0, 'Com uma só mão.'),
    ]),
  ]);

const EP_ANTES = '4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1';
const EP = '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1';
const enpassant = modulo('enpassant', 'En passant', 'wP', '#5b6b1e', 'A captura “de passagem”.',
  'Reconhecer as condições do en passant e executá-lo com segurança.', [
    lesson('enpassant', 'En passant', 'wP', [
      theory('Origem', '🇫🇷 “**En passant**” vem do **francês** e significa “**de passagem**”. Existe para que o **avanço de duas casas** não deixe o peão adversário **escapar do ataque** de um peão.', EP_ANTES, { marks: { hl: ['d6'] } }),
      demo('Como acontece', 'Peão branco na **5ª fileira**; peão preto da **coluna vizinha** avança duas casas.', EP_ANTES, [
        { move: 'd7d5', text: 'd7 → d5: passou por d6, a **casa fantasma**.' },
        { text: 'Se tivesse parado em d6, seria capturado normalmente.', marks: { hl: ['d6'] } },
        { move: 'e5d6', text: 'O peão branco vai para **d6** e o peão de **d5** sai do tabuleiro.' },
      ]),
      theory('Condições', '**1.** O peão adversário acabou de avançar **duas casas**. **2.** O seu peão está **ao lado**, na mesma fileira (brancas na 5ª, pretas na 4ª). **3.** Só **no lance seguinte**: depois, o direito se perde para sempre.', EP),
      demo('Segurança do rei', 'O en passant é **ilegal** se deixar o próprio rei em xeque.', '4k3/2p5/8/KP5r/8/8/8/8 b - - 0 1', [
        { move: 'c7c5', text: 'c7 → c5. O peão de b5 poderia capturar em c6…' },
        { text: '…mas **b5 e c5 sairiam da 5ª fileira** juntos e a torre daria xeque no rei. **Não pode.**', arrows: [['h5', 'a5']] },
      ], { mode: 'match' }),
      ask('O que quer dizer en passant?', ['De passagem', 'Em frente', 'Sem volta'], 0, 'A captura “de passagem”.'),
      ask('O peão preto acabou de ir de d7 para d5. Onde o peão branco termina ao capturar en passant?', ['Em d6', 'Em d5', 'Em e6'], 0, 'A casa por onde o preto passou.', { board: { fen: EP, mode: 'match' } }),
      ask('E qual peão sai do tabuleiro?', ['O de d5', 'O de e5', 'Nenhum'], 0, 'Não é a casa de chegada!', { board: { fen: EP, mode: 'match' } }),
      ask('Para ter en passant, o peão adversário precisa ter acabado de…', ['Avançar duas casas', 'Avançar uma casa', 'Capturar'], 0, 'Condição 1.'),
      ask('Quando o en passant pode ser feito?', ['Só no lance logo depois do avanço duplo', 'Em qualquer momento', 'Só no fim da partida'], 0, 'Condição 3.'),
      yesNo('Pode fazer en passant se o rei ficar em xeque?', false, 'Segurança do rei.'),
    ]),
  ]);

const AFOGA = '7k/8/5K2/8/8/8/8/6Q1 w - - 0 1';
const OUTRA_PECA = '7k/5Q2/8/8/p7/8/8/4K3 b - - 0 1';
const REPETE = '6k1/5p2/6p1/8/8/8/5PPP/3Q2K1 w - - 0 1';
const CINQUENTA = '8/8/4k3/8/8/2K5/P7/R6r w - - 0 1';
const empates = modulo('empates', 'Tipos de empate', 'wK', '#4b5563', 'Cinco formas de a partida terminar empatada.',
  'Reconhecer os cinco tipos de empate e quando a partida termina.', [
    lesson('empates', 'Os cinco tipos de empate', 'wK', [
      theory('Empate', 'Ninguém vence: cada jogador recebe **meio ponto**. Existem **cinco** formas de empatar: afogamento, falta de material, tripla repetição, regra dos 50 lances e acordo. Vamos ver cada uma no tabuleiro.', '8/8/4k3/8/8/3K4/8/8 w - - 0 1'),
      demo('1. Afogamento', 'O jogador da vez **não tem lance legal** e o rei **não está em xeque**. Termina **na hora**.', AFOGA, [
        { text: 'Vez das brancas. A dama vai para **g6**…', arrows: [['g1', 'g6']] },
        { move: 'g1g6', text: '**Dg6?** O rei preto (contorno) **não está em xeque**…', marks: { ring: ['h8'] } },
        { text: '…mas **todas** as casas em volta estão atacadas (vermelho). Sem lance e sem xeque: **afogamento, empate!**', marks: { ring: ['h8'], danger: ['g8', 'g7', 'h7'] } },
        { fen: AFOGA, text: 'Compare com o **mate**: a dama vai para **g7**, protegida pelo rei.', arrows: [['g1', 'g7']] },
        { move: 'g1g7', text: '**Dg7#**: agora o rei **está em xeque** e não tem fuga. No mate o rei está **ameaçado**; no afogamento, “tranquilo”, mas preso.', marks: { danger: ['h8'] } },
      ], { mode: 'match' }),
      demo('Regra da outra peça', 'Só é afogamento quando **nenhuma peça** tem lance.', OUTRA_PECA, [
        { text: 'O rei preto **não tem casa segura** (vermelho) e **não está em xeque**…', marks: { ring: ['h8'], danger: ['g8', 'g7', 'h7'] } },
        { text: '…mas o **peão** de a4 ainda pode andar! **Não é afogamento.**', marks: { ring: ['a4'], good: ['a3'] }, arrows: [['a4', 'a3']] },
        { move: 'a4a3', text: 'As pretas jogam o peão e **o jogo continua**.' },
        { fen: STALE, text: 'Sem o peão, **nenhuma peça** tem lance: agora **é afogamento** (empate).', marks: { ring: ['h8'], danger: ['g8', 'g7', 'h7'] } },
      ], { mode: 'match' }),
      demo('2. Falta de material', 'Nenhum lado consegue dar mate **de jeito nenhum**: a partida acaba empatada.', '8/8/4k3/8/8/3K4/8/8 w - - 0 1', [
        { text: '**Rei contra rei**: um rei nunca dá mate no outro.', marks: { ring: ['d3', 'e6'] } },
        { fen: '8/8/4k3/8/8/3KB3/8/8 w - - 0 1', text: '**Rei e bispo** contra rei: o bispo sozinho não consegue.', marks: { ring: ['e3'] } },
        { fen: '8/8/4k3/8/8/3KN3/8/8 w - - 0 1', text: '**Rei e cavalo** contra rei: o cavalo sozinho também não.', marks: { ring: ['e3'] } },
        { fen: '8/8/4k3/8/8/3K4/4P3/8 w - - 0 1', text: 'Com um **peão**, **não** é empate: ele pode virar dama!', arrows: [['e2', 'e8']], marks: { good: ['e8'] } },
      ], { mode: 'match' }),
      theory('3. Tripla repetição', 'A **mesma posição exata** aparece **3 vezes** (seguidas ou não), com a **mesma vez de jogar** e os **mesmos direitos** (roque, en passant): **empate**. Muitas vezes acontece no **xeque perpétuo**: xeques seguidos que repetem a posição 3 vezes. Xeques em posições **diferentes** **não** dão empate automático.', '3Q2k1/5p2/6p1/8/8/8/5PPP/6K1 b - - 0 1', { marks: { ring: ['d8'], danger: ['g8'] } }),
      demo('Xeque perpétuo, lance a lance', 'As brancas repetem **o mesmo xeque**, **Dd8+**, e a posição se repete **3 vezes**.', REPETE, [
        { move: 'd1d8', text: '**1º xeque: Dd8+.** Guarde esta posição: é a **1ª vez**.', arrows: [['d1', 'd8']], marks: { danger: ['g8'], ring: ['d8'] } },
        { move: 'g8g7', text: '1… Rg7: o rei foge.' },
        { move: 'd8d4', text: '2. Dd4+: a dama volta dando xeque pela diagonal.', arrows: [['d8', 'd4']] },
        { move: 'g7g8', text: '2… Rg8: o rei volta para g8.' },
        { move: 'd4d8', text: '**2º xeque igual: Dd8+.** A mesma posição, pela **2ª vez**.', arrows: [['d4', 'd8']], marks: { danger: ['g8'], ring: ['d8'] } },
        { move: 'g8g7', text: '3… Rg7.' },
        { move: 'd8d4', text: '4. Dd4+.', arrows: [['d8', 'd4']] },
        { move: 'g7g8', text: '4… Rg8.' },
        { move: 'd4d8', text: '**3º xeque igual: Dd8+.** A mesma posição pela **3ª vez**: **empate por repetição!** O rei não escapa e a dama não consegue dar mate.', arrows: [['d4', 'd8']], marks: { danger: ['g8'], ring: ['d8'] } },
      ], { mode: 'match' }),
      demo('4. Regra dos 50 lances', '**50 lances de cada lado** sem mover peão e sem captura: qualquer jogador pode pedir o empate.', CINQUENTA, [
        { text: 'Torre e rei contra torre e rei. Conte os lances **sem peão e sem captura**.', marks: { ring: ['a2'] } },
        { move: 'a1b1', text: 'Lance de torre: **contador 1**.', arrows: [['a1', 'b1']] },
        { move: 'e6d5', text: 'Lance de rei: o contador continua (**1** lance de cada lado).' },
        { text: '…e assim por diante. Se chegar a **50 lances de cada lado**, pode-se pedir o **empate**.' },
        { move: 'a2a3', text: '**Um peão andou: o contador volta a 0!** Uma **captura** também zera a contagem.', arrows: [['a2', 'a3']], marks: { good: ['a3'] } },
      ], { mode: 'match' }),
      demo('5. Acordo', 'Os dois **concordam** em empatar: **meio ponto (0,5) para cada**. Não é **desistência**: na desistência, um admite a derrota e o outro leva o **ponto inteiro**. Veja a ordem certa:', START, [
        { move: 'e2e4', text: '**1º** Faça o **seu lance**.', arrows: [['e2', 'e4']] },
        { text: '**2º** Diga com educação: **“Proponho empate.”**' },
        { text: '**3º** Só então **aperte o relógio**. O adversário aceita ou recusa e, se recusar, o jogo continua.' },
        { text: 'Regras como “só depois de 15 lances” valem **quando o regulamento do torneio** pedir.' },
      ]),
      { type: 'theory', title: 'Acordo: antes de apertar o relógio', text: 'Jogou, propôs e **só depois** apertou. Nunca proponha **antes** de fazer o lance nem na vez do adversário.', clock: { w: '06:40', b: '07:15', ativo: 'w', legenda: 'As brancas jogaram e propuseram o empate: agora apertam o relógio.' } },
      demo('Resumo: os cinco empates', 'Aperte **Conferir** e diga o nome de cada empate antes de ler.', '7k/8/5KQ1/8/8/8/8/8 b - - 0 1', [
        { text: 'Qual empate é este? (vez das pretas)', marks: { ring: ['h8'] } },
        { text: '**Afogamento**: sem lance e sem xeque. Termina **na hora**.', marks: { ring: ['h8'], danger: ['g8', 'g7', 'h7'] } },
        { fen: '8/8/4k3/8/8/3KN3/8/8 w - - 0 1', text: 'E este?' },
        { text: '**Falta de material**: ninguém consegue dar mate. Termina **quando constatada**.' },
        { fen: '3Q2k1/5p2/6p1/8/8/8/5PPP/6K1 b - - 0 1', text: 'E se este mesmo xeque, Dd8+, se repetir 3 vezes?', marks: { danger: ['g8'], ring: ['d8'] } },
        { text: '**Tripla repetição**: termina **ao ser reivindicada**.' },
        { fen: '8/8/3k4/8/8/P1K5/8/1R5r w - - 0 1', text: 'E 50 lances de cada lado sem peão e sem captura?' },
        { text: '**Regra dos 50 lances**: termina **ao ser reivindicada**.' },
        { fen: START, text: 'E quando os dois combinam?' },
        { text: '**Acordo**: os dois aceitam, **0,5 ponto para cada**; termina **quando os dois aceitam**.' },
      ], { mode: 'match', nextLabel: 'Conferir' }),
      ask('No empate, cada jogador recebe…', ['Meio ponto', 'Um ponto', 'Nada'], 0, 'Ninguém vence.'),
      ask('Qual a diferença entre acordo e desistência?', ['No acordo os dois aceitam o empate; na desistência um admite a derrota', 'São a mesma coisa', 'No acordo, quem propôs perde'], 0, 'No acordo, os dois concordam.'),
      yesNo('O rei não tem casa e não está em xeque, mas um peão ainda pode andar. É afogamento?', false, 'Regra da outra peça.', { board: { fen: OUTRA_PECA, mode: 'match', marks: { ring: ['a4'] } } }),
      classify(STALE, ['check', 'mate', 'stalemate'], 'O rei preto está em xeque?', 'Xeque, xeque-mate ou afogamento?'),
      ask('Rei e cavalo contra rei. Resultado?', ['Empate por falta de material', 'Vitória do cavalo', 'A partida continua'], 0, 'Dá para dar mate?', { board: { fen: '8/8/4k3/8/8/3KN3/8/8 w - - 0 1' } }),
      ask('A dama deu o mesmo xeque, Dd8+, três vezes, e a posição se repetiu 3 vezes. Resultado?', ['Empate por repetição', 'Vitória das brancas', 'A partida continua para sempre'], 0, 'Xeque perpétuo.', { board: { fen: '3Q2k1/5p2/6p1/8/8/8/5PPP/6K1 b - - 0 1', marks: { ring: ['d8'] } } }),
      yesNo('A repetição precisa ser em lances seguidos?', false, 'Seguidas ou não.'),
      yesNo('Xeques seguidos em posições diferentes dão empate automático?', false, 'Só a mesma posição 3 vezes.'),
      ask('Na regra dos 50 lances, o que zera a contagem?', ['Lance de peão ou captura', 'Um xeque', 'Um roque'], 0, 'Pense no lance que não tem volta.', { board: { fen: CINQUENTA, arrows: [['a2', 'a3']] } }),
      ask('Quando se propõe empate?', ['Depois de fazer o lance e antes de apertar o relógio', 'Antes de fazer o lance', 'Na vez do adversário'], 0, 'A proposta vem junto com o seu lance.'),
      ask('O afogamento termina a partida…', ['Na hora', 'Só se alguém reivindicar', 'Depois de 50 lances'], 0, 'Quando a partida termina.'),
    ]),
  ]);

const notacao = modulo('notacao', 'Notação algébrica', 'wN', '#0f6a50', 'Registrar e ler partidas.',
  'Escrever e ler lances na notação algébrica abreviada.', [
    lesson('notacao', 'Notação algébrica', 'wN', [
      theory('Padrão oficial', 'A notação **algébrica** é o padrão oficial: cada casa tem um endereço (coluna + fileira).', START),
      theory('Completa e abreviada', '**Completa**: peça + casa de origem + casa de destino (**Ce5-f7** ou Ce5f7). **Abreviada**: peça + casa de destino (**Cf7**). A abreviada é a usada nas **súmulas**.', '4k3/8/8/4N3/8/8/8/4K3 w - - 0 1', { arrows: [['e5', 'f7']] }),
      { type: 'theory', title: 'As letras das peças', text: '**Peão** não tem letra: escreve-se só a casa (**e4**).',
        roster: [['wR', 'Torre', 'T (Td1)'], ['wN', 'Cavalo', 'C (Cf3)'], ['wB', 'Bispo', 'B (Bc4)'], ['wQ', 'Dama', 'D (Dh5)'], ['wK', 'Rei', 'R (Re2)'], ['wP', 'Peão', 'sem letra (e4)']] },
      theory('Símbolos', 'Captura **x**; roque menor **O-O**; roque maior **O-O-O**; xeque **+**; xeque-mate **++** ou **#**. Veja cada um no tabuleiro.', START),
      demo('Captura: x', 'O **x** entra entre a peça e a casa. Peão que captura: escreve-se a **coluna de onde ele saiu**.', 'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', [
        { text: 'O peão de **e4** pode capturar o peão de **d5**.', arrows: [['e4', 'd5']], marks: { ring: ['d5'] } },
        { move: 'e4d5', text: '**exd5** = **e** (coluna do peão) + **x** (captura) + **d5** (casa). Com uma peça: **Cxd5**, **Bxd5**…', marks: { hl: ['d5'] } },
      ]),
      demo('Roque menor: O-O', 'Dois zeros: o lado do **rei**, com a torre mais perto.', CASTLE, [
        { text: 'Rei **e1 → g1**; torre **h1 → f1**.', arrows: [['e1', 'g1'], ['h1', 'f1']] },
        { move: 'e1g1', text: '**O-O**. Não se escreve a casa: só os dois zeros.', marks: { hl: ['g1', 'f1'] } },
      ]),
      demo('Roque maior: O-O-O', 'Três zeros: o lado da **dama**, com a torre mais longe.', CASTLE, [
        { text: 'Rei **e1 → c1**; torre **a1 → d1**.', arrows: [['e1', 'c1'], ['a1', 'd1']] },
        { move: 'e1c1', text: '**O-O-O**.', marks: { hl: ['c1', 'd1'] } },
      ]),
      demo('Xeque: +', 'O **+** vai no fim do lance que dá xeque.', '4k3/8/8/8/2N5/8/8/4K3 w - - 0 1', [
        { text: 'O cavalo vai de **c4** para **d6**.', arrows: [['c4', 'd6']] },
        { move: 'c4d6', text: '**Cd6+** = **C** + **d6** + **+** (xeque no rei de e8).', arrows: [['d6', 'e8']], marks: { danger: ['e8'] } },
      ]),
      demo('Xeque-mate: # ou ++', 'O **#** (ou **++**) vai no fim do lance que dá xeque-mate.', '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', [
        { text: 'A torre vai de **a1** para **a8**.', arrows: [['a1', 'a8']] },
        { move: 'a1a8', text: '**Ta8#** (ou Ta8++): o rei não tem fuga.', marks: { danger: ['g8'], hl: ['f8', 'h8'] } },
      ]),
      demo('Escrevendo a Abertura Ruy Lopes', 'Cada lance vira uma **sigla**: letra da peça (o peão não tem) + casa de chegada. No fim, a súmula completa.', START, [
        { move: 'e2e4', text: '**1. e4** → peão (sem letra) + **e4**.', arrows: [['e2', 'e4']] },
        { move: 'e7e5', text: '**1… e5** → peão + **e5**.', arrows: [['e7', 'e5']] },
        { move: 'g1f3', text: '**2. Cf3** → **C** (cavalo) + **f3**.', arrows: [['g1', 'f3']] },
        { move: 'b8c6', text: '**2… Cc6** → **C** + **c6**.', arrows: [['b8', 'c6']] },
        { move: 'b1c3', text: '**3. Cc3** → **C** + **c3**.', arrows: [['b1', 'c3']] },
        { move: 'g8f6', text: '**3… Cf6** → **C** + **f6**.', arrows: [['g8', 'f6']] },
        { move: 'f1c4', text: '**4. Bc4** → **B** (bispo) + **c4**.', arrows: [['f1', 'c4']] },
        { move: 'f8c5', text: '**4… Bc5** → **B** + **c5**.', arrows: [['f8', 'c5']] },
        { move: 'd2d3', text: '**5. d3** → peão + **d3**.', arrows: [['d2', 'd3']] },
        { move: 'd7d6', text: '**5… d6** → peão + **d6**.', arrows: [['d7', 'd6']] },
        { move: 'h2h3', text: '**6. h3** → peão + **h3**.', arrows: [['h2', 'h3']] },
        { move: 'h7h6', text: '**6… h6** → peão + **h6**.', arrows: [['h7', 'h6']] },
        { move: 'e1g1', text: '**7. O-O** → roque menor das brancas.', arrows: [['e1', 'g1'], ['h1', 'f1']] },
        { move: 'e8g8', text: '**7… O-O** → roque menor das pretas.', arrows: [['e8', 'g8'], ['h8', 'f8']] },
        { text: 'Súmula: **1. e4 e5 2. Cf3 Cc6 3. Cc3 Cf6 4. Bc4 Bc5 5. d3 d6 6. h3 h6 7. O-O O-O**' },
      ]),
      theory('Desambiguação', 'Duas peças iguais podem ir à mesma casa: indique a **coluna de origem**. Torres em a1 e f1 indo para d1: **Tad1** ou **Tfd1**.', '4k3/8/8/8/8/8/8/R4RK1 w - - 0 1', { arrows: [['a1', 'd1'], ['f1', 'd1']] }),
      demo('Lendo uma súmula', '1. e4 e5 2. Cf3 Cc6', START, [
        { move: 'e2e4', text: '**1. e4**' }, { move: 'e7e5', text: '**1… e5**' },
        { move: 'g1f3', text: '**2. Cf3**' }, { move: 'b8c6', text: '**2… Cc6**' },
      ]),
      theory('Ritmo', 'Comece pelas **coordenadas**, como no jogo de **batalha naval**. A súmula completa vem quando as peças já estiverem dominadas.', START),
      ask('Qual notação é usada na súmula?', ['A abreviada: peça + casa de destino (Cf7)', 'A completa: Ce5-f7', 'Só o nome da peça'], 0, 'Completa e abreviada.'),
      ask('Como se escreve: o cavalo vai para f3?', ['Cf3', 'Nf3', 'f3'], 0, 'Letra do cavalo: C.'),
      ask('Qual é o símbolo do roque maior?', ['O-O-O', 'O-O', '#'], 0, 'Três zeros.'),
      ask('O que significa exd5?', ['O peão da coluna e captura em d5', 'O rei captura em d5', 'O peão vai de e5 para d5'], 0, 'x = captura.'),
      ask('Cf7# significa…', ['O cavalo vai a f7 e dá xeque-mate', 'O cavalo captura em f7', 'O cavalo dá xeque'], 0, '# ou ++.'),
      ask('Torres em a1 e f1; a de a1 vai para d1. Como escrever?', ['Tad1', 'Td1', 'Tfd1'], 0, 'Indique a coluna de origem.'),
      ask('Como se escreve: o bispo vai para c4?', ['Bc4', 'c4', 'B4c'], 0, 'Letra da peça + casa.', { board: { fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPP1PPP/RNBQKBNR w KQkq - 0 1', arrows: [['f1', 'c4']] } }),
      ask('A torre vai de a1 para a8 e dá xeque-mate. Como escrever?', ['Ta8#', 'Ta8+', 'Txa8'], 0, '# ou ++ no fim.', { board: { fen: '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', arrows: [['a1', 'a8']] } }),
      ask('Na Ruy Lopes, o 7º lance das brancas é o roque menor. Como escrever?', ['O-O', 'O-O-O', 'Rg1'], 0, 'Dois zeros.'),
    ]),
  ]);

const ILUSTRA = 'r4rk1/pp3ppp/8/8/8/5N2/5PPP/R4RK1 w - - 0 1';
// Contando o material: o valor de cada peça aparece em cima dela enquanto a turma soma
const PONTOS_B = { peoes: { f2: '1', g2: '1', h2: '1' }, cavalo: { f3: '3' }, torres: { a1: '5', f1: '5' } };
const PONTOS_P = { peoes: { a7: '1', b7: '1', f7: '1', g7: '1', h7: '1' }, torres: { a8: '5', f8: '5' } };
const TROCA_RUIM = '4k3/8/2p5/3p4/8/8/8/3RK3 w - - 0 1';
const TROCA_IGUAL = '4k3/8/2p5/3n4/8/8/6B1/4K3 w - - 0 1';
const TROCA_BOA = '4k3/8/2p5/3q4/8/4N3/8/4K3 w - - 0 1';
// Resumo: posições de jogo, para a turma descobrir sozinha quem defende a peça capturada.
const RESUMO_RUIM = '5kb1/4p2p/8/3r4/1p6/1P4P1/5P2/3QK3 w - - 0 1';
const RESUMO_IGUAL = '8/2k5/2p5/3P4/8/4KN2/8/8 w - - 0 1';
const RESUMO_BOA = '3r1rk1/p1pnb1pp/1p1qpn2/3p4/1B1P2P1/N1PBNQ2/PP2PP1P/3R1RK1 w - - 0 1';
const vantagem = modulo('vantagem', 'Vantagem e ganho de material', 'wQ', '#7a4a12', 'Valor das peças e saldo das trocas.',
  'Contar o material e calcular o saldo de uma troca.', [
    lesson('material', 'Vantagem no tabuleiro', 'wQ', [
      { type: 'theory', title: 'Valor das peças', text: 'Decore só os números. (Na teoria tradicional a dama vale **cerca de 9**.)',
        roster: [['wP', 'Peão', '1'], ['wN', 'Cavalo', '3'], ['wB', 'Bispo', '3'], ['wR', 'Torre', '5'], ['wQ', 'Dama', '10'], ['wK', 'Rei', '∞ (infinito)']] },
      demo('Contando o material', 'Conte junto com a turma: **primeiro as brancas**, depois **as pretas**, e só então compare.', ILUSTRA, [
        { text: '**Brancas.** Peões: 1 + 1 + 1 = **3**.', marks: { ring: ['f2', 'g2', 'h2'] }, labels: PONTOS_B.peoes, placar: { w: 3, conta: 'w' } },
        { text: 'Brancas. Cavalo: 3 + **3** = **6**.', marks: { ring: ['f3'], hl: ['f2', 'g2', 'h2'] }, labels: { ...PONTOS_B.peoes, ...PONTOS_B.cavalo }, placar: { w: 6, conta: 'w' } },
        { text: 'Brancas. Torres: 6 + 5 + 5 = **16**.', marks: { ring: ['a1', 'f1'], hl: ['f2', 'g2', 'h2', 'f3'] }, labels: { ...PONTOS_B.peoes, ...PONTOS_B.cavalo, ...PONTOS_B.torres }, placar: { w: 16, conta: 'w' } },
        { text: '**Pretas.** Peões: 1 + 1 + 1 + 1 + 1 = **5**.', marks: { ring: ['a7', 'b7', 'f7', 'g7', 'h7'] }, labels: PONTOS_P.peoes, placar: { w: 16, b: 5, conta: 'b' } },
        { text: 'Pretas. Torres: 5 + 5 + 5 = **15**.', marks: { ring: ['a8', 'f8'], hl: ['a7', 'b7', 'f7', 'g7', 'h7'] }, labels: { ...PONTOS_P.peoes, ...PONTOS_P.torres }, placar: { w: 16, b: 15, conta: 'b' } },
        { text: '**Compare:** brancas **16**, pretas **15**. Vantagem de **+1** para as brancas. (Os reis não entram na conta.)', placar: { w: 16, b: 15, vence: 'w' } },
      ]),
      theory('Material não é tudo', 'Avalie as trocas: dar uma torre (5) por um bispo (3) costuma ser ruim. Considere também a **posição**: atividade das peças, **segurança do rei** e estrutura de peões.', ILUSTRA),
      ask('Quanto vale a torre?', ['5', '3', '10'], 0, 'Vale mais que o bispo.'),
      ask('A dama vale…', ['10 (cerca de 9 na teoria)', '5', '3'], 0, 'Duas torres.'),
      ask('Brancas: 3 peões, 1 cavalo e 2 torres. Pretas: 5 peões e 2 torres. Quem tem vantagem?', ['Brancas, +1', 'Pretas, +2', 'Ninguém'], 0, '16 contra 15.'),
      yesNo('Material é a única coisa que importa?', false, 'Pense na segurança do rei.'),
    ]),
    lesson('ganho', 'Ganho de material', 'wR', [
      theory('Regra de ouro', '**Saldo da jogada = valor ganho − valor perdido.** Antes de capturar, pergunte: “**O que o adversário pode capturar de volta?**”', '4k3/8/2p5/3p4/8/8/8/3RK3 w - - 0 1'),
      demo('Troca ruim', 'A **torre** captura um peão e é recapturada por **um peão**.', TROCA_RUIM, [
        { text: 'A torre de d1 pode capturar o peão de d5. Mas o peão de c6 protege d5.', arrows: [['d1', 'd5']], marks: { ring: ['d5'], danger: ['c6'] } },
        { move: 'd1d5', text: '**Txd5**: as brancas ganham **1** (o peão).', marks: { good: ['d5'] } },
        { move: 'c6d5', text: '**cxd5**: o peão recaptura e as brancas perdem **5** (a torre).', arrows: [['c6', 'd5']], marks: { danger: ['d5'] } },
        { text: 'Saldo: **1 − 5 = −4**. Troca **ruim**: evite, a não ser num sacrifício calculado.' },
      ], { mode: 'match' }),
      demo('Troca igual', 'O **bispo** captura um cavalo e é recapturado por **um peão**.', TROCA_IGUAL, [
        { text: 'O bispo de g2 pode capturar o cavalo de d5, protegido pelo peão de c6.', arrows: [['g2', 'd5']], marks: { ring: ['d5'], danger: ['c6'] } },
        { move: 'g2d5', text: '**Bxd5**: as brancas ganham **3** (o cavalo).', marks: { good: ['d5'] } },
        { move: 'c6d5', text: '**cxd5**: as brancas perdem **3** (o bispo).', arrows: [['c6', 'd5']], marks: { danger: ['d5'] } },
        { text: 'Saldo: **3 − 3 = 0**. Troca **igual**: avalie, porque a posição pode mudar.' },
      ], { mode: 'match' }),
      demo('Troca boa', 'O **cavalo** captura a dama e é recapturado por **um peão**.', TROCA_BOA, [
        { text: 'O cavalo de e3 pode capturar a dama de d5, protegida pelo peão de c6.', arrows: [['e3', 'd5']], marks: { ring: ['d5'], danger: ['c6'] } },
        { move: 'e3d5', text: '**Cxd5**: as brancas ganham **10** (a dama).', marks: { good: ['d5'] } },
        { move: 'c6d5', text: '**cxd5**: as brancas perdem **3** (o cavalo).', arrows: [['c6', 'd5']], marks: { danger: ['d5'] } },
        { text: 'Saldo: **10 − 3 = +7**. Troca **boa**: vantajosa.' },
      ], { mode: 'match' }),
      { type: 'demo', title: 'Resumo: confira as trocas', text: 'Pergunte à turma se a troca é **ruim**, **igual** ou **boa** e só depois aperte **Conferir**.', fen: RESUMO_RUIM, mode: 'match', nextLabel: 'Conferir', frames: [
        { text: '**Exemplo 1.** A **dama** branca captura a **torre** de d5. Ruim, igual ou boa?', marks: { ring: ['d1', 'd5'] } },
        { text: '**Ruim**: 5 − 10 = **−5** → evitar. O **bispo** de g8 defende a torre e captura a dama de volta.', arrows: [['d1', 'd5'], ['g8', 'd5']], marks: { danger: ['d5'] } },
        { fen: RESUMO_IGUAL, text: '**Exemplo 2.** O **peão** de d5 captura o **peão** de c6. Ruim, igual ou boa?', marks: { ring: ['d5', 'c6'] } },
        { text: '**Igual**: 1 − 1 = **0** → avaliar. O rei preto captura de volta.', arrows: [['d5', 'c6'], ['c7', 'c6']], marks: { danger: ['c6'] } },
        { move: 'd5c6', text: '**dxc6**: o peão branco captura.', arrows: [['d5', 'c6']] },
        { move: 'c7c6', text: '**Rxc6**: o rei preto captura de volta.', arrows: [['c7', 'c6']] },
        { text: 'Sobrou só o **cavalo** branco. Rei e cavalo **não dão mate**: **empate** por falta de material.', marks: { ring: ['f3'] } },
        { fen: RESUMO_BOA, text: '**Exemplo 3.** O **bispo** de b4 captura a **dama** de d6. Ruim, igual ou boa?', marks: { ring: ['b4', 'd6'] } },
        { text: '**Boa**: 10 − 3 = **+7** → vantajosa. O **bispo** de e7 ou o **peão** de c7 capturam de volta, mas a dama já foi.', arrows: [['b4', 'd6'], ['e7', 'd6'], ['c7', 'd6']], marks: { danger: ['d6'] } },
        { move: 'b4d6', text: '**Bxd6**: o bispo branco captura a **dama**. As brancas ganham **10**.', arrows: [['b4', 'd6']], marks: { good: ['d6'] } },
        { move: 'e7d6', text: '**Bxd6**: o bispo preto captura de volta. As brancas perdem **3** (o bispo). Saldo: **+7**.', arrows: [['e7', 'd6']], marks: { danger: ['d6'] } },
        { text: 'Atenção às **recapturas em cadeia** e a lances intermediários (um xeque). Não conte só pontos: atividade, segurança do rei e **peão passado** também contam.' },
      ] },
      ask('Qual pergunta fazer antes de capturar?', ['O que o adversário pode capturar de volta?', 'Qual peça é mais bonita?', 'Quantos lances faltam?'], 0, 'Regra de ouro.'),
      ask('Ganhar um peão e perder uma torre dá saldo…', ['−4', '+4', '0'], 0, '1 − 5.'),
      ask('Trocar bispo por cavalo dá saldo…', ['0', '+3', '−3'], 0, '3 − 3.'),
      ask('Ganhar a dama e perder um cavalo dá saldo…', ['+7', '−7', '+3'], 0, '10 − 3.'),
      yesNo('A dama branca deve capturar o peão de d6?', false, 'Quem recaptura?', { board: { fen: '4k3/2p5/3p4/8/8/8/8/3QK3' }, explain: 'O peão de c7 recaptura: 1 − 10 = −9.' }),
    ]),
  ]);

export const modulosEm2 = [mates, roque, enpassant, empates, vantagem, notacao];
