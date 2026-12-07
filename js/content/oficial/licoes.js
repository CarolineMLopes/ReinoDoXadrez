// Lições oficiais, fiéis à apostila "Aprendendo a jogar Xadrez – Básico para professores".
// Ordem e posições da apostila; nada de regra ou método que não esteja nela.
// Iniciantes: tabuleiro até promoção (p.2 a 4). Intermediários: dos mates básicos ao ganho de material (p.4 a 10).
import { EMPTY, START, SQUARES, FILES, Game, isDark } from '../../core/game.js';
// Na projeção, as perguntas para a turma são só de escolha e seguem a ordem das telas de explicação.
import { theory, demo, ask, yesNo, classify } from '../ano2/passos.js';

const file = f => [1, 2, 3, 4, 5, 6, 7, 8].map(r => f + r);
const rank = r => FILES.map(f => f + r);
const LIGHT = SQUARES.filter(s => !isDark(s));
const reach = (fen, sq, mode) => new Game(fen, mode).movesFrom(sq).map(m => m.to);
const t = (title, text, board = {}) => ({ type: 'theory', title, text, board: { fen: EMPTY, ...board } });
const d = (title, text, fen, frames, extra = {}) => ({ type: 'demo', title, text, fen, frames, ...extra });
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
      t('Casa branca à direita', 'A **última casa à direita** de cada jogador é **sempre branca**, de qualquer lado: das **brancas** (h1) ou das **pretas** (a8). Confira antes de montar as peças.', { marks: { ring: ['h1', 'a8'] } }),
      d('Vertical, horizontal e diagonal', 'O tabuleiro é dividido em **3 partes**.', EMPTY, [
        { text: '**Vertical** (coluna): **pra cima e pra baixo**. As colunas vão de **a** até **h**.', marks: { hl: file('e') }, arrows: [['e1', 'e8']] },
        { text: '**Horizontal** (fileira): **para a direita e para a esquerda**. As fileiras vão de **1** até **8**.', marks: { hl: rank(4) }, arrows: [['a4', 'h4']] },
        { text: '**Diagonal**: o **“X”** do tabuleiro. Cada diagonal tem casas **da mesma cor**.', marks: { hl: [...DIAG_A1, ...DIAG_H1] }, arrows: [['a1', 'h8'], ['h1', 'a8']] },
      ]),
      d('O nome da casa', 'Junta-se a **vertical** (letra, de a até h) com a **horizontal** (número, de 1 até 8): **primeiro a letra, depois o número**.', EMPTY, [
        { text: 'Coluna **e** + fileira **4** = **e4**.', marks: { hl: [...file('e'), ...rank(4)], good: ['e4'] } },
        { text: 'Coluna **d** + fileira **1** = **d1**.', marks: { hl: [...file('d'), ...rank(1)], good: ['d1'] } },
        { text: 'Coluna **h** + fileira **8** = **h8**.', marks: { hl: [...file('h'), ...rank(8)], good: ['h8'] } },
      ]),
      t('Lado de cada exército', 'As **brancas** ficam nas fileiras **1 e 2**; as **pretas**, nas fileiras **7 e 8**.', { fen: START, marks: { hl: [...rank(1), ...rank(2), ...rank(7), ...rank(8)] } }),
      d('Montagem do tabuleiro', 'Peça por peça, dos dois lados ao mesmo tempo.', EMPTY, [
        { fen: '8/pppppppp/8/8/8/8/PPPPPPPP/8', text: '**Peões** nas fileiras **2** (brancas) e **7** (pretas). Atrás deles ficam as outras peças.' },
        { fen: 'r6r/pppppppp/8/8/8/8/PPPPPPPP/R6R', text: '**Torres** nas pontas.' },
        { fen: 'rn4nr/pppppppp/8/8/8/8/PPPPPPPP/RN4NR', text: 'Logo depois, os **cavalos**.' },
        { fen: 'rnb2bnr/pppppppp/8/8/8/8/PPPPPPPP/RNB2BNR', text: 'Depois, os **bispos**.' },
        { fen: 'rnbq1bnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQ1BNR', text: 'No meio, a **dama branca na casa branca** (d1) e a **dama preta na casa preta** (d8).', marks: { ring: ['d1', 'd8'] } },
        { fen: START, text: 'E o **rei** ao lado da dama (e1 e e8). Tabuleiro montado!', marks: { ring: ['e1', 'e8'] } },
      ]),
      // Perguntas de escolha, na mesma ordem das telas de explicação.
      ask('Quantas casas tem o tabuleiro?', ['64: 32 brancas e 32 pretas', '32', '100'], 0, 'Conte 8 × 8.'),
      ask('A última casa à direita é…', ['Sempre branca, dos dois lados', 'Branca só do lado das brancas', 'Preta'], 0, 'Vale para brancas e pretas.'),
      ask('A vertical vai…', ['Pra cima e pra baixo', 'Para a direita e para a esquerda', 'Em “X”'], 0, 'Vertical é a coluna.'),
      ask('A horizontal vai…', ['Para a direita e para a esquerda', 'Pra cima e pra baixo', 'Em “X”'], 0, 'Horizontal é a fileira.'),
      ask('A diagonal é…', ['O “X” do tabuleiro, com casas da mesma cor', 'A linha pra cima e pra baixo', 'A linha para os lados'], 0, 'Lembrem do X.'),
      ask('Como se escreve o nome da casa?', ['Primeiro a letra, depois o número (e4)', 'Primeiro o número, depois a letra (4e)', 'Só o número'], 0, 'Vertical + horizontal.'),
      ask('Qual é o nome da casa marcada?', ['e4', '4e', 'd4'], 0, 'Primeiro a letra, depois o número.', { board: { fen: EMPTY, marks: { ring: ['e4'] } } }),
      ask('Em que fileiras ficam as brancas e as pretas?', ['Brancas na 1 e 2, pretas na 7 e 8', 'Brancas na 7 e 8, pretas na 1 e 2', 'Todas no meio'], 0, 'Cada exército do seu lado.'),
      ask('Na montagem, onde ficam os peões?', ['Nas fileiras 2 e 7', 'Nas fileiras 1 e 8', 'Nas pontas'], 0, 'Na frente das outras peças.'),
      ask('Qual peça fica nas pontas?', ['A torre', 'O cavalo', 'O rei'], 0, 'Parece um castelo.'),
      ask('Da ponta para o meio, a ordem é…', ['Torre, cavalo, bispo', 'Torre, bispo, cavalo', 'Cavalo, torre, bispo'], 0, 'Depois da torre vem o cavalo.'),
      ask('Em que casa fica a dama branca?', ['Na casa branca (d1)', 'Na casa preta (e1)', 'Na ponta (a1)'], 0, 'Dama na casa da sua cor.'),
      ask('E o rei, onde fica?', ['Ao lado da dama', 'Na ponta', 'Na frente dos peões'], 0, 'É a última peça a entrar.'),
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
const THREAT = '4r2k/8/8/8/3K4/8/8/8 w - - 0 1';
const KINGS = '8/8/8/3k4/8/3K4/8/8 w - - 0 1';
const SO = piece => `8/8/8/8/3${piece}4/8/8/8`; // peça sozinha em d4
const minus = (list, sq) => list.filter(s => s !== sq);

const peao = lesson('peao', 'Peão e a Guerra dos Peões', 'wP', [
  t('Conheça o peão', 'O peão é o **soldadinho** do xadrez. Cada jogador tem **8 peões**, todos lado a lado na frente das outras peças. É pequeno, mas muito valente! O peão **vale 1 ponto**.', { fen: GUERRA.peoes, marks: { ring: rank(2) } }),
  d('1. Movimento: o peão anda para frente', 'O peão só anda **para frente**, como um soldado marchando.', '8/8/8/8/8/8/3P4/8', [
    { text: 'Na **casa de saída** (fileira 2), ele pode andar **uma casa**…', marks: { hl: ['d3'] } },
    { text: '…ou **duas casas** de uma vez! Só na primeira vez que ele anda.', marks: { hl: ['d3', 'd4'] }, arrows: [['d2', 'd4']] },
    { move: 'd2d4', text: 'Andou duas casas. Agora ele já saiu de casa.' },
    { text: 'Daqui para frente, ele anda **só uma casa** por vez.', marks: { hl: ['d5'] } },
  ]),
  t('O peão não volta e não pula', 'O peão **nunca anda para trás**. E se tem uma peça **bem na frente** dele, ele fica parado: o peão **não pula** ninguém.', { fen: '8/8/8/3n4/3P4/8/8/8', marks: { danger: ['d3'], ring: ['d5'] } }),
  d('2. Captura: na diagonal', 'Para **capturar**, o peão vai **uma casa na diagonal, para frente**. É diferente de como ele anda!', '8/8/8/2n1n3/3P4/8/8/8', [
    { text: 'O peão pode capturar nas **duas casas da diagonal** da frente: c5 e e5.', arrows: [['d4', 'c5'], ['d4', 'e5']] },
    { move: 'd4c5', text: 'Capturou o cavalo! O peão **toma o lugar** da peça capturada.' },
  ]),
  t('3. Observação: anda OU captura', 'Em cada jogada o peão **ou anda, ou captura**. Nunca faz as duas coisas juntas. Aqui ele pode andar para d5 **ou** capturar em c5: tem que escolher um!', { fen: '8/8/8/2n5/3P4/8/8/8', marks: { hl: ['d5'] }, arrows: [['d4', 'c5']] }),
  t('3. Observação: peões travados', 'Quando dois peões ficam **cara a cara**, um na frente do outro, eles ficam **travados**: nenhum dos dois anda. Só saem dali se puderem **capturar** alguma peça.', { fen: '8/8/8/3p4/3P4/8/8/8', marks: { danger: ['d4', 'd5'] } }),
  ask('Quantos peões cada jogador tem?', ['8', '4', '16'], 0, 'Um em cada coluna.'),
  ask('Quanto vale o peão?', ['1 ponto', '3 pontos', '5 pontos'], 0, 'É a peça que vale menos.'),
  ask('Como o peão anda?', ['Para frente', 'Para trás', 'Para os lados'], 0, 'Como um soldado marchando.'),
  ask('Na casa de saída, o peão de g2 pode andar…', ['Uma ou duas casas', 'Só uma casa', 'Quantas quiser'], 0, 'Só na primeira vez ele pode andar duas.', { board: { fen: '8/8/8/8/8/8/6P1/8', marks: { ring: ['g2'] } } }),
  ask('Depois que saiu de casa, o peão anda…', ['Uma casa por vez', 'Duas casas por vez', 'Quantas quiser'], 0, 'As duas casas são só na saída.'),
  yesNo('O peão pode andar para trás?', false, 'Ele nunca volta.'),
  yesNo('Tem uma peça bem na frente do peão. Ele pode pular?', false, 'O peão não pula ninguém.', { board: { fen: '8/8/8/3n4/3P4/8/8/8' } }),
  ask('Como o peão captura?', ['Uma casa na diagonal, para frente', 'Uma casa para frente', 'Para trás'], 0, 'Diferente de como anda.'),
  ask('Qual cavalo o peão de d4 pode capturar?', ['O de c5', 'O de d5', 'Os dois'], 0, 'Na diagonal, para frente.', { board: { fen: '8/8/8/2nn4/3P4/8/8/8' } }),
  yesNo('Na mesma jogada, o peão pode andar e capturar?', false, 'Ou anda, ou captura.'),
  ask('Dois peões cara a cara…', ['Ficam travados: nenhum anda', 'Capturam um ao outro', 'Pulam um o outro'], 0, 'Só saem dali se puderem capturar.', { board: { fen: '8/8/8/3p4/3P4/8/8/8' } }),
  ask('Na Guerra dos Peões, quem vence?', ['Quem capturar mais peões ou eliminar todos', 'Quem jogar primeiro', 'Quem tiver o peão mais bonito'], 0, 'Contem os peões.'),
  t('Guerra dos Peões', 'Agora vamos jogar! Cada lado começa com os **8 peões** nas casas de sempre. Vence quem **capturar mais peões** ou **eliminar todos** os do adversário. Se os dois ficarem com o mesmo número de peões, é **empate**.', { fen: GUERRA.peoes }),
  t('Pontos da Guerra', 'O peão que chega à **última fileira** do outro lado ganha **+1 ponto**. O peão é o **herói** dessa guerra: andar, capturar, bloquear e chegar do outro lado!', { fen: '8/1P6/8/8/8/8/8/8', marks: { hl: ['b8'] } }),
  ask('Os dois terminam com o mesmo número de peões. Resultado?', ['Empate', 'Vitória das brancas', 'Vitória de quem jogou por último'], 0, 'Contem os peões.'),
  ask('O peão que chega à última fileira ganha…', ['+1 ponto', '+5 pontos', 'Nada'], 0, 'Bônus da apostila.'),
]);

const torre = lesson('torre', 'Torre', 'wR', [
  t('Conheça a torre', 'A torre parece um **castelo**. Cada jogador tem **2 torres**, que começam nas **pontas** do tabuleiro. A torre **vale 5 pontos**.', { fen: 'r6r/8/8/8/8/8/8/R6R', marks: { ring: ['a1', 'h1', 'a8', 'h8'] } }),
  d('1. Movimento: em linha reta', 'A torre anda em **linha reta**, **quantas casas quiser**, para frente ou para trás.', SO('R', 'd4'), [
    { text: '**Pra cima e pra baixo** (vertical).', marks: { hl: minus(file('d'), 'd4') }, arrows: [['d4', 'd8'], ['d4', 'd1']] },
    { text: '**Para a direita e para a esquerda** (horizontal).', marks: { hl: minus(rank(4), 'd4') }, arrows: [['d4', 'h4'], ['d4', 'a4']] },
    { text: 'Juntando tudo, a torre forma uma **cruz** de casas!', marks: { hl: reach(SO('R', 'd4'), 'd4') } },
  ]),
  t('A torre não pula', 'Se tem uma peça no caminho, a torre **para antes**. Ela **não pula** ninguém. Aqui o peão branco de g4 fecha o caminho para a direita.', { fen: ROOK, marks: { hl: reach(ROOK, 'd4'), danger: ['h4'] } }),
  d('2. Captura: do mesmo jeito que anda', 'A torre captura **do mesmo jeito que anda**: em linha reta. Ela **toma o lugar** da peça capturada.', ROOK, [
    { text: 'O peão preto de d5 está no caminho da torre.', arrows: [['d4', 'd5']] },
    { move: 'd4d5', text: 'Capturou! A torre agora está na casa do peão.' },
  ]),
  ask('Onde as torres começam?', ['Nas pontas', 'No meio', 'Na frente dos peões'], 0, 'Parecem os castelos dos cantos.'),
  ask('Quanto vale a torre?', ['5 pontos', '3 pontos', '1 ponto'], 0, 'Vale mais que o bispo e o cavalo.'),
  ask('A torre anda…', ['Em linha reta: pra cima, pra baixo e para os lados', 'Na diagonal', 'Em L'], 0, 'Lembrem da cruz.'),
  ask('Quantas casas a torre pode andar?', ['Quantas quiser, com o caminho livre', 'Só uma', 'Só duas'], 0, 'Até encontrar uma peça.'),
  yesNo('A torre pode pular uma peça?', false, 'Só o cavalo pula.'),
  ask('A torre captura…', ['Do mesmo jeito que anda', 'Na diagonal', 'Pulando a peça'], 0, 'Em linha reta.'),
  ask('Qual peão preto a torre pode capturar?', ['O de d5', 'O de f2', 'Nenhum'], 0, 'Em linha reta: pra cima, pra baixo e para os lados.', { board: { fen: '8/8/8/3p4/3R4/8/5p2/8' } }),
  guerra('torres', GUERRA.torres, 'A torre pode ajudar o peão: **+1 ponto** (opcional) quando protege um peão avançado ou elimina uma peça que ameaçava um peão.'),
  ask('Na Guerra “peões + torres”, quem decide o vencedor?', ['A contagem de peões', 'Quem capturar a torre', 'Quem der xeque'], 0, 'O peão é o herói.'),
]);

const bispo = lesson('bispo', 'Bispo', 'wB', [
  t('Conheça o bispo', 'O bispo tem um **chapéu pontudo**. Cada jogador tem **2 bispos**, que começam ao lado dos cavalos. O bispo **vale 3 pontos**.', { fen: '2b2b2/8/8/8/8/8/8/2B2B2', marks: { ring: ['c1', 'f1', 'c8', 'f8'] } }),
  d('1. Movimento: na diagonal', 'O bispo anda na **diagonal**, **quantas casas quiser**, para frente ou para trás.', SO('B', 'd4'), [
    { text: 'Por uma diagonal…', marks: { hl: minus(['a1', 'b2', 'c3', 'd4', 'e5', 'f6', 'g7', 'h8'], 'd4') }, arrows: [['d4', 'h8'], ['d4', 'a1']] },
    { text: '…e pela outra.', marks: { hl: minus(['a7', 'b6', 'c5', 'd4', 'e3', 'f2', 'g1'], 'd4') }, arrows: [['d4', 'a7'], ['d4', 'g1']] },
    { text: 'Juntando tudo, o bispo forma um **X** de casas!', marks: { hl: reach(SO('B', 'd4'), 'd4') } },
  ]),
  t('O bispo não pula', 'Se tem uma peça no caminho, o bispo **para antes**. Ele **não pula** ninguém. Aqui o peão branco de c3 fecha uma diagonal.', { fen: BISHOP, marks: { hl: reach(BISHOP, 'd4'), danger: ['b2', 'a1'] } }),
  d('2. Captura: do mesmo jeito que anda', 'O bispo captura **do mesmo jeito que anda**: na diagonal.', BISHOP, [
    { text: 'O peão preto de g7 está na diagonal do bispo.', arrows: [['d4', 'g7']] },
    { move: 'd4g7', text: 'Capturou! O bispo agora está na casa do peão.' },
  ]),
  t('3. Observação: cada bispo na sua cor', 'Um bispo anda **só nas casas brancas** e o outro **só nas casas pretas**. Eles **nunca trocam de cor**, por isso um nunca encontra o outro!', { fen: '8/8/8/8/8/8/8/2B2B2', marks: { hl: [...reach('8/8/8/8/8/8/8/2B2B2', 'c1'), ...reach('8/8/8/8/8/8/8/2B2B2', 'f1')], ring: ['c1', 'f1'] } }),
  ask('Onde os bispos começam?', ['Ao lado dos cavalos', 'Nas pontas', 'Na frente dos peões'], 0, 'Torre, cavalo, bispo.'),
  ask('Quanto vale o bispo?', ['3 pontos', '5 pontos', '1 ponto'], 0, 'O mesmo que o cavalo.'),
  ask('O bispo anda…', ['Na diagonal', 'Em linha reta', 'Em L'], 0, 'Lembrem do X.'),
  yesNo('O bispo pode pular uma peça?', false, 'Só o cavalo pula.'),
  ask('O bispo captura…', ['Do mesmo jeito que anda: na diagonal', 'Em linha reta', 'Pulando a peça'], 0, 'Igual ao jeito de andar.'),
  ask('Qual peão preto o bispo pode capturar?', ['O de g7', 'O de d1', 'Nenhum'], 0, 'Sigam o X.', { board: { fen: '8/6p1/8/8/3B4/8/8/3p4' } }),
  yesNo('Um bispo pode chegar a uma casa de cor diferente da sua?', false, 'Ele nunca troca de cor.'),
  guerra('bispos', GUERRA.bispos, 'As torres saem: entram **só os bispos**.'),
  ask('Na Guerra “peões + bispos”, quais peças entram?', ['Os peões e os bispos', 'Os peões, os bispos e as torres', 'Todas as peças'], 0, 'Só a peça nova.'),
]);

const dama = lesson('dama', 'Dama', 'wQ', [
  t('Conheça a dama', 'A dama (ou rainha) é a peça **mais forte** do xadrez. Cada jogador tem **uma**. Ela começa na **casa da sua cor**: a branca em d1 e a preta em d8. A dama **vale 10 pontos**: é a que vale mais!', { fen: START, marks: { ring: ['d1', 'd8'] } }),
  d('1. Movimento: em qualquer direção', 'A dama anda **quantas casas quiser** em **qualquer direção**, para frente ou para trás.', SO('Q', 'd4'), [
    { text: 'Como a **torre**: em linha reta, pra cima, pra baixo e para os lados.', marks: { hl: minus([...file('d'), ...rank(4)], 'd4') } },
    { text: 'Como o **bispo**: na diagonal.', marks: { hl: reach(SO('B', 'd4'), 'd4') } },
    { text: 'Tudo junto: uma **estrela** com 8 direções!', marks: { hl: reach(SO('Q', 'd4'), 'd4') } },
  ]),
  t('A dama não pula', 'Mesmo sendo tão forte, a dama **não pula** peças: se tem alguém no caminho, ela **para antes**.', { fen: QUEEN, marks: { hl: reach(QUEEN, 'd4') } }),
  d('2. Captura: do mesmo jeito que anda', 'A dama captura **do mesmo jeito que anda**, em qualquer direção.', QUEEN, [
    { text: 'O cavalo preto de f2 está na diagonal da dama.', arrows: [['d4', 'f2']] },
    { move: 'd4f2', text: 'Capturou! A dama agora está na casa do cavalo.' },
  ]),
  ask('Onde a dama começa?', ['Na casa da sua cor: branca em d1, preta em d8', 'Na ponta', 'Ao lado do cavalo'], 0, 'Dama na casa da sua cor.'),
  ask('Quanto vale a dama?', ['10 pontos', '5 pontos', '3 pontos'], 0, 'É a peça que vale mais.'),
  ask('A dama anda…', ['Em qualquer direção, quantas casas quiser', 'Só na diagonal', 'Em L'], 0, 'Lembrem da estrela.'),
  ask('A dama anda como quais peças juntas?', ['Torre e bispo', 'Cavalo e rei', 'Peão e torre'], 0, 'Linha reta e diagonal.'),
  yesNo('A dama pode pular um peão?', false, 'Só o cavalo pula.'),
  ask('A dama captura…', ['Do mesmo jeito que anda', 'Só em linha reta', 'Pulando a peça'], 0, 'Em qualquer direção.'),
  ask('Qual peça preta a dama pode capturar?', ['O cavalo de f2', 'O peão de e6', 'Os dois'], 0, 'Confiram as oito direções.', { board: { fen: '8/8/4p3/8/3Q4/8/5n2/8' } }),
  guerra('dama', GUERRA.dama, 'Os bispos saem: entra **só a dama**.'),
  ask('Na Guerra “peões + dama”, quais peças entram?', ['Os peões e a dama', 'Os peões, a dama e os bispos', 'Todas as peças'], 0, 'Só a peça nova.'),
]);

const cavalo = lesson('cavalo', 'Cavalo', 'wN', [
  t('Conheça o cavalo', 'O cavalo tem a **cabeça de um cavalo**. Cada jogador tem **2 cavalos**, que começam ao lado das torres. O cavalo **vale 3 pontos**, igual ao bispo.', { fen: '1n4n1/8/8/8/8/8/8/1N4N1', marks: { ring: ['b1', 'g1', 'b8', 'g8'] } }),
  d('1. Movimento: o “L”', 'O cavalo anda em **“L”**: **duas casas** em uma direção e **uma** para o lado. Para lembrar, falem **Ca-Va-Lo**, uma sílaba por casa.', SO('N', 'd4'), [
    { text: '**Ca**: a primeira casa.', marks: { hl: ['d5'] } },
    { text: '**Va**: a segunda casa, na mesma direção.', marks: { hl: ['d5', 'd6'] } },
    { text: '**Lo**: no “Lo”, o cavalo **vira** e escolhe o lado.', marks: { hl: ['d5', 'd6'], good: ['c6', 'e6'] } },
    { text: 'O L pode ir para **qualquer lado**: são até **8 casas**!', marks: { hl: reach(SO('N', 'd4'), 'd4') } },
  ]),
  t('O cavalo pula!', 'O cavalo é a **única peça que pula** outras peças. Mesmo cercado de peões, ele consegue sair!', { fen: '8/8/8/2PPP3/2PNP3/2PPP3/8/8', marks: { hl: reach('8/8/8/2PPP3/2PNP3/2PPP3/8/8', 'd4') }, arrows: [['d4', 'e6']] }),
  d('2. Captura: na casa onde o L termina', 'O cavalo captura a peça que está **na casa onde o L termina**. As peças que ele **pula não** são capturadas.', KNIGHT, [
    { text: 'O cavalo preto de f5 está no fim de um L.', arrows: [['d4', 'f5']] },
    { move: 'd4f5', text: 'Capturou! O cavalo pulou e caiu na casa do cavalo preto.' },
  ]),
  t('3. Observação: o cavalo troca de cor', 'A cada pulo o cavalo **muda a cor da casa**: se está numa casa **preta**, vai para uma **branca**, e se está numa **branca**, vai para uma **preta**. Aqui ele está em d4 (preta): todas as casas marcadas são brancas!', { fen: SO('N', 'd4'), marks: { hl: reach(SO('N', 'd4'), 'd4'), ring: ['d4'] } }),
  ask('Onde os cavalos começam?', ['Ao lado das torres', 'No meio', 'Nas pontas'], 0, 'Torre, cavalo, bispo.'),
  ask('Quanto vale o cavalo?', ['3 pontos', '5 pontos', '10 pontos'], 0, 'O mesmo que o bispo.'),
  ask('Como o cavalo anda?', ['Em “L”: duas casas e uma para o lado', 'Em linha reta', 'Na diagonal'], 0, 'Ca-Va-Lo!'),
  ask('Do meio do tabuleiro, até quantas casas o cavalo pode ir?', ['8', '4', '2'], 0, 'O L vai para todos os lados.', { board: { fen: SO('N'), marks: { ring: ['d4'] } } }),
  ask('Qual peça pode pular outras?', ['O cavalo', 'A torre', 'A dama'], 0, 'Ca-Va-Lo!'),
  ask('O cavalo captura…', ['Na casa onde o L termina', 'Todas as peças que pula', 'Na diagonal'], 0, 'Só a casa final conta.'),
  ask('O cavalo pulou um peão adversário. O peão…', ['Continua no tabuleiro', 'É capturado', 'Volta para trás'], 0, 'Só a casa final conta.'),
  ask('Qual peça preta o cavalo pode capturar?', ['O cavalo de f5', 'O peão de d5', 'Os dois'], 0, 'Façam o L: Ca-Va-Lo.', { board: { fen: '8/8/8/3p1n2/3N4/8/8/8' } }),
  yesNo('Um cavalo em casa branca pode, em um pulo, chegar a outra casa branca?', false, 'Ele sempre troca de cor.'),
  guerra('cavalos', GUERRA.cavalos, 'A dama sai: entram **só os cavalos**.'),
  ask('Na Guerra “peões + cavalos”, quais peças entram?', ['Os peões e os cavalos', 'Os peões, os cavalos e a dama', 'Todas as peças'], 0, 'Só a peça nova.'),
]);

const rei = lesson('rei', 'Rei', 'wK', [
  t('Conheça o rei', 'O rei tem uma **cruz na coroa**. Cada jogador tem **um só**, e ele começa ao lado da dama: e1 (brancas) e e8 (pretas). O rei **não tem preço**: vale **infinito** (∞), porque sem ele não tem jogo.', { fen: START, mode: 'match', marks: { ring: ['e1', 'e8'] } }),
  t('1. Movimento: uma casa por vez', 'O rei anda **só uma casa por vez**, em **qualquer direção**: pra cima, pra baixo, para os lados e na diagonal. Ele **não pula** peças.', { fen: KINGS, mode: 'match', marks: { hl: reach(KINGS, 'd3', 'match') } }),
  t('2. Captura: do mesmo jeito que anda', 'O rei captura **do mesmo jeito que anda**: uma casa, em qualquer direção. Aqui ele pode capturar o peão de d5.', { fen: '7k/8/8/3p4/3K4/8/8/8 w - - 0 1', mode: 'match', arrows: [['d4', 'd5']] }),
  t('3. Observação: a peça mais importante', 'O rei é a **peça mais importante** do jogo: sem ele não tem partida! Por isso ele precisa estar sempre **protegido**.', { fen: START, mode: 'match', marks: { ring: ['e1'] } }),
  t('3. Observação: o rei nunca é capturado', 'O rei **nunca pode ser capturado**: ele nunca sai do tabuleiro. Quando uma peça ataca o rei, ele precisa **sair do perigo na hora**. Se não tiver jeito de escapar, o jogo **acaba** (isso se chama **xeque-mate**, e vamos aprender mais adiante).', { fen: '4r2k/8/8/8/8/8/8/4K3 w - - 0 1', mode: 'match', marks: { danger: ['e1'] }, arrows: [['e8', 'e1']] }),
  t('3. Observação: nunca em casa ameaçada', 'O rei **nunca** pode ir para uma casa **ameaçada** (atacada) pelo adversário. Aqui a torre preta ataca a coluna **e**: o rei não pode ir para lá.', { fen: THREAT, mode: 'match', marks: { hl: reach(THREAT, 'd4', 'match'), danger: ['e3', 'e4', 'e5'] } }),
  t('3. Observação: rei com rei não encosta', 'Os dois reis **nunca** podem ficar encostados: sempre tem pelo menos **uma casa** entre eles. Lembrem da frase: **“Rei com rei não encosta!”**', { fen: KINGS, mode: 'match', marks: { danger: ['c4', 'd4', 'e4'] } }),
  ask('Onde o rei começa?', ['Ao lado da dama (e1 e e8)', 'Na ponta', 'Na frente dos peões'], 0, 'Ele tem a cruz na coroa.'),
  ask('Quanto vale o rei?', ['Infinito: sem ele não tem jogo', '10 pontos', '1 ponto'], 0, 'Não dá para trocar o rei.'),
  ask('Quantas casas o rei anda por vez?', ['Uma', 'Duas', 'Quantas quiser'], 0, 'Devagar e sempre.'),
  ask('Para que lado o rei pode andar?', ['Para qualquer lado, até na diagonal', 'Só para frente', 'Só na diagonal'], 0, 'Todas as casas em volta dele.'),
  ask('O rei captura…', ['Do mesmo jeito que anda: uma casa', 'Quantas casas quiser', 'Pulando a peça'], 0, 'Igual ao jeito de andar.'),
  ask('Qual é a peça mais importante do jogo?', ['O rei', 'A dama', 'A torre'], 0, 'Sem ele não tem partida.'),
  yesNo('O rei pode ser capturado?', false, 'Ele nunca sai do tabuleiro: quando é atacado, precisa se salvar.'),
  yesNo('O rei pode ir para uma casa ameaçada?', false, 'Nunca.', { board: { fen: THREAT, mode: 'match', marks: { danger: ['e3', 'e4', 'e5'] } } }),
  ask('Qual frase lembra a regra dos dois reis?', ['Rei com rei não encosta', 'Rei com rei se captura', 'Rei anda duas casas'], 0, 'Apostila, p.3.'),
  guerra('rei', GUERRA.rei, 'Etapa final antes da partida completa.'),
  ask('Na Guerra “peões + rei”, quais peças entram?', ['Os peões e o rei', 'Os peões, o rei e os cavalos', 'Todas as peças'], 0, 'Só a peça nova.'),
]);

const pecas = modulo('pecas', 'As peças', 'wN', '#a8480f', 'Peão, torre, bispo, dama, cavalo e rei, nessa ordem.',
  'Mover e capturar com cada peça e jogar a Guerra dos Peões etapa por etapa.', [peao, torre, bispo, dama, cavalo, rei]);

// ---------- Xeque e xeque-mate (p.3–4) ----------
const FLEE = '4k3/8/8/8/8/8/8/r3K3 w - - 0 1';
const COVER = '3r3k/8/8/8/8/8/4B3/3K4 w - - 0 1';
const TAKE = '3r3k/8/8/6B1/8/8/8/3K4 w - - 0 1';
const STALE = '7k/5Q2/8/8/8/8/8/4K3 b - - 0 1';
const xeque = modulo('xeque', 'Xeque e xeque-mate', 'wQ', '#7a1f2b', 'O rei atacado e as três respostas.',
  'Reconhecer o xeque, responder com fugir, cobrir ou capturar e diferenciar xeque, xeque-mate e afogamento.', [
    lesson('xeque', 'Xeque e xeque-mate', 'wQ', [
      theory('Xeque', 'O rei está sob **ataque direto**. Quem leva xeque **precisa responder já**.', FLEE, { marks: { danger: ['e1'] }, arrows: [['a1', 'e1']] }),
      theory('1. Fugir', 'O rei vai para uma **casa segura**.', FLEE, { arrows: [['e1', 'e2']] }),
      theory('2. Cobrir', 'Uma peça se coloca **entre** o atacante e o rei. Aqui o bispo vai para d3.', COVER, { arrows: [['e2', 'd3']] }),
      theory('3. Capturar', 'Captura-se a peça que dá xeque — com o rei, se a casa for segura, ou com outra peça.', TAKE, { arrows: [['g5', 'd8']] }),
      theory('Quando cobrir não funciona', 'Não dá para cobrir o xeque do **cavalo** (ele pula) nem o de uma peça **colada** ao rei, como o **peão**. Aí só resta fugir ou capturar.', '4k3/8/8/8/8/5n2/8/4K3 w - - 0 1', { arrows: [['f3', 'e1']] }),
      theory('Xeque-mate', 'O rei está em xeque e **não dá** para fugir, cobrir nem capturar. A partida **termina na hora**.', 'R5k1/5ppp/8/8/8/8/8/6K1 b - - 0 1', { marks: { danger: ['g8'] } }),
      theory('Regras que não podem faltar', 'O rei **nunca é capturado**. Ninguém pode **deixar o próprio rei em xeque** (nem mexendo uma peça cravada). **Todo mate é xeque**, mas nem todo xeque é mate.', 'R5k1/5ppp/8/8/8/8/8/6K1 b - - 0 1'),
      theory('Afogamento', 'O jogador da vez **não tem lance legal** e seu rei **não está em xeque**: é **empate**. Aqui, vez das pretas.', STALE, { marks: { hl: ['g8', 'g7', 'h7'] } }),
      ask('O que é xeque?', ['O rei está sendo atacado', 'O rei foi capturado', 'Uma peça foi capturada'], 0, 'Ataque direto ao rei.'),
      ask('Quais são as três respostas ao xeque?', ['Fugir, cobrir e capturar', 'Fugir, esperar e capturar', 'Cobrir, trocar e desistir'], 0, 'Apostila, p.3.'),
      ask('Como o rei branco sai deste xeque?', ['Fugindo para a 2ª fileira', 'Cobrindo com uma peça', 'Capturando a torre'], 0, 'As brancas só têm o rei.', { board: { fen: FLEE, mode: 'match', arrows: [['a1', 'e1']] } }),
      ask('Que resposta o bispo dá a este xeque?', ['Cobrir: entrar em d3, entre a torre e o rei', 'Capturar a torre', 'Nenhuma'], 0, 'O bispo alcança a coluna d.', { board: { fen: COVER, mode: 'match', arrows: [['d8', 'd1']] } }),
      yesNo('O bispo pode capturar a torre que dá xeque?', true, 'Sigam a diagonal do bispo.', { board: { fen: TAKE, mode: 'match', arrows: [['d8', 'd1']] } }),
      ask('Contra qual peça não adianta cobrir o xeque?', ['Cavalo', 'Torre', 'Bispo'], 0, 'Ela pula.'),
      ask('O que é xeque-mate?', ['Xeque sem fugir, cobrir nem capturar', 'Qualquer xeque', 'Capturar o rei'], 0, 'A partida termina na hora.'),
      classify('R5k1/5ppp/8/8/8/8/8/6K1 b - - 0 1', ['check', 'mate', 'stalemate'], 'O rei preto consegue fugir, cobrir ou capturar?', 'Xeque, xeque-mate ou afogamento?'),
      ask('Qual lance das brancas dá xeque-mate?', ['A torre vai para a8', 'A torre vai para a7', 'O rei vai para f2'], 0, 'Os peões prendem o próprio rei.', { board: { fen: '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', mode: 'match' } }),
      yesNo('O rei pode ser capturado?', false, 'O rei nunca é capturado.'),
      yesNo('Posso fazer um lance que deixa o meu rei em xeque?', false, 'Nunca.'),
      ask('O que é afogamento?', ['Sem lance e sem xeque: empate', 'Um tipo de xeque-mate', 'Vitória de quem afogou'], 0, 'O rei está “tranquilo”, mas preso.'),
      classify(STALE, ['check', 'mate', 'stalemate'], 'O rei preto está em xeque?', 'Xeque, xeque-mate ou afogamento?'),
    ]),
  ]);

// ---------- Promoção (p.4) ----------
const promocao = modulo('promocao', 'Promoção', 'wP', '#5b6b1e', 'O peão que chega ao fim do tabuleiro.',
  'Promover o peão corretamente e escolher a peça.', [
    lesson('promocao', 'Promoção do peão', 'wP', [
      theory('Quando acontece', 'O peão que chega à **última fileira** (8ª para as brancas, 1ª para as pretas) é promovido **na hora**, no **mesmo lance**.', '8/1P6/8/8/8/k7/8/4K3 w - - 0 1', { marks: { hl: ['b8'] }, arrows: [['b7', 'b8']] }),
      theory('Em que peça', 'Em **dama, torre, bispo ou cavalo**, à escolha. **Não** pode virar rei nem continuar peão: a promoção é **obrigatória**. Tira-se o peão e coloca-se a peça **na mesma casa**, da **mesma cor**.', '8/1P6/8/8/8/k7/8/4K3 w - - 0 1'),
      theory('Não depende das peças capturadas', 'Pode escolher dama **mesmo com a dama original no tabuleiro**: é possível ter duas damas (ou três torres, bispos ou cavalos).', '3Q4/1P6/8/8/8/k7/8/4K3 w - - 0 1', { marks: { ring: ['d8'] } }),
      demo('Efeito imediato', 'A peça nova já age no mesmo lance e pode dar **xeque** ou **mate**.', '8/3P1k2/8/8/8/8/8/4K3 w - - 0 1', [
        { text: 'Subpromoção: o peão vira **cavalo** para dar um **xeque imediato** que a dama não daria.', arrows: [['d7', 'd8']] },
        { move: 'd7d8n', text: 'd8=C+: o cavalo ataca o rei em f7.' },
      ]),
      theory('Subpromoção', 'Quase sempre a dama é a melhor escolha. Às vezes escolhe-se **cavalo** (xeque imediato) ou **torre/bispo** (para **não afogar** o rei adversário).', '8/3P1k2/8/8/8/8/8/4K3 w - - 0 1'),
      theory('Com relógio', 'Troque o peão pela peça **antes** de apertar o relógio. Sem dama extra ao lado do tabuleiro: **pause o relógio** e chame o árbitro/professor. **Torre de cabeça para baixo vale torre**, não dama. Deixe peças reservas perto do tabuleiro e troque **com uma só mão**.', START),
      theory('Na sala: chame o professor', 'Seu peão chegou à última fileira? **Levante a mão e chame o professor.** Ele ajuda a tirar o peão e colocar a peça que você escolheu, na mesma casa. Ninguém pega peça do jogo do colega.', '8/1P6/8/8/8/k7/8/4K3 w - - 0 1', { marks: { hl: ['b8'] } }),
      ask('Quando o peão é promovido?', ['Quando chega à última fileira', 'Quando captura uma peça', 'Quando o jogador quiser'], 0, 'O peão de b7 está a um passo.', { board: { fen: '8/1P6/8/8/8/k7/8/4K3 w - - 0 1', mode: 'match', arrows: [['b7', 'b8']] } }),
      ask('Em quais peças o peão pode se transformar?', ['Dama, torre, bispo ou cavalo', 'Qualquer peça, até rei', 'Só dama'], 0, 'Rei não.'),
      yesNo('O peão pode continuar peão na última fileira?', false, 'A promoção é obrigatória.'),
      yesNo('Posso ter duas damas ao mesmo tempo?', true, 'Não depende das peças capturadas.'),
      yesNo('A peça nova já pode dar xeque no mesmo lance?', true, 'Efeito imediato.'),
      ask('Por que alguém escolheria um cavalo?', ['Para dar um xeque imediato que a dama não daria', 'Porque vale mais', 'Por sorteio'], 0, 'Subpromoção.'),
      ask('A dama extra não está na mesa e o relógio está correndo. O que fazer?', ['Pausar o relógio e chamar o árbitro/professor', 'Usar uma torre de cabeça para baixo', 'Deixar o peão na casa'], 0, 'Apostila, p.4.'),
      ask('Uma torre de cabeça para baixo vale…', ['Torre', 'Dama'], 0, 'Apostila, p.4.', { keep: true }),
      ask('Seu peão chegou à última fileira na aula. O que fazer?', ['Chamar o professor para ajudar a trocar a peça', 'Pegar uma peça do jogo do colega', 'Deixar o peão lá'], 0, 'Levante a mão.'),
    ]),
  ]);

// ---------- Mates básicos (p.4–6): primeiro módulo dos Intermediários ----------
export const MATES = {
  escadinha: '8/8/8/8/4k3/8/4K3/RR6 w - - 0 1',
  dama: '8/8/8/8/4k3/8/4K3/Q7 w - - 0 1',
  torre: '8/8/8/8/4k3/8/4K3/R7 w - - 0 1',
};

const escadinha = lesson('escadinha', 'Mate escadinha (duas torres)', 'wR', [
  theory('Posição de referência', 'Rei preto **e4**; rei branco **e2**; torres em **a1** e **b1**. As torres se **alternam em fileiras vizinhas** e empurram o rei até a borda.', MATES.escadinha),
  demo('Passo a passo', 'Uma torre **bloqueia** a fileira; a outra dá **xeque** na fileira seguinte. O amarelo mostra as fileiras que o rei preto não pode usar.', MATES.escadinha, [
    { move: 'a1a3', text: '**1. Ta3**: bloqueia a **3ª fileira**, logo abaixo do rei.', marks: { hl: rank(3) }, arrows: [['a1', 'a3']] },
    { move: 'e4d4', text: 'O rei preto procura casas na 4ª fileira.', marks: { hl: rank(3) } },
    { move: 'b1b4', text: '**2. Tb4+**: xeque na **4ª**. A 3ª continua bloqueada.', marks: { hl: [...rank(3), ...rank(4)], danger: ['d4'] }, arrows: [['b1', 'b4']] },
    { move: 'd4e5', text: 'O rei é obrigado a subir para a **5ª**.', marks: { hl: rank(4) } },
    { move: 'a3a5', text: '**3. Ta5+**: a torre de baixo passa por cima e vira o degrau seguinte.', marks: { hl: [...rank(4), ...rank(5)], danger: ['e5'] }, arrows: [['a3', 'a5']] },
    { move: 'e5d6', text: 'Sobe para a 6ª.', marks: { hl: rank(5) } },
    { move: 'b4b6', text: '**4. Tb6+**.', marks: { hl: [...rank(5), ...rank(6)], danger: ['d6'] }, arrows: [['b4', 'b6']] },
    { move: 'd6e7', text: 'Sobe para a 7ª.', marks: { hl: rank(6) } },
    { move: 'a5a7', text: '**5. Ta7+**.', marks: { hl: [...rank(6), ...rank(7)], danger: ['e7'] }, arrows: [['a5', 'a7']] },
    { move: 'e7d8', text: 'Chegou à 8ª fileira: a última.', marks: { hl: rank(7) } },
    { move: 'b6b8', text: '**6. Tb8#**: xeque-mate na 8ª fileira. A torre de a7 tira a 7ª; a de b8 dá o xeque.', marks: { hl: [...rank(7), ...rank(8)], danger: ['d8'] }, arrows: [['b6', 'b8']] },
  ]),
  theory('Torre em risco', 'Se o rei ameaçar uma torre, afaste-a **o máximo possível na mesma fileira** (coluna **a** ou **h**), mantendo o bloqueio.', '8/8/8/8/1k6/R7/4K3/7R w - - 0 1', { arrows: [['a3', 'h3']], marks: { danger: ['a3'] } }),
  theory('Cuidados', 'Evite as duas torres **na mesma coluna**. Não deixe o **seu rei** no caminho das torres. Confira que o último lance é **xeque**: rei sem lances e sem xeque é **afogamento** (empate).', MATES.escadinha),
  ask('O que cada torre faz na escadinha?', ['Uma bloqueia a fileira, a outra dá xeque', 'As duas dão xeque juntas', 'Uma protege a outra'], 0, 'Degraus alternados.', { board: { fen: '8/8/8/8/3k4/R7/4K3/1R6 b - - 0 1', marks: { hl: rank(3) } } }),
  ask('Qual é o primeiro degrau?', ['A torre de a1 vai para a3', 'A torre de a1 vai para a4', 'O rei branco vai para d2'], 0, 'Bloqueiem a fileira logo abaixo do rei.', { board: { fen: MATES.escadinha, mode: 'match' } }),
  ask('Qual lance dá o mate?', ['A torre de b2 vai para b8', 'A torre de a7 vai para a8', 'O rei branco vai para e3'], 0, 'A outra torre sobe para a 8ª.', { board: { fen: '3k4/R7/8/8/8/8/1R2K3/8 w - - 0 1', mode: 'match' } }),
  ask('O rei preto ameaça a torre. O que fazer?', ['Afastá-la ao máximo na mesma fileira', 'Trocar as torres de coluna', 'Dar xeque com o rei'], 0, 'Mantenha o bloqueio.'),
  yesNo('É bom deixar as duas torres na mesma coluna?', false, 'Evitem.'),
  ask('O rei preto ficou sem lances e não está em xeque. É…', ['Afogamento: empate', 'Xeque-mate', 'Xeque'], 0, 'Confiram que o último lance é xeque.'),
]);

const OPOS_D = '8/8/8/4k3/8/Q3K3/8/8 w - - 0 1';
const LQ = '8/4k3/Q7/3K4/8/8/8/8 w - - 0 1';
const FIM_D = '4k3/Q7/4K3/8/8/8/8/8 w - - 0 1';
const mateDama = lesson('dama', 'Mate com dama', 'wQ', [
  theory('Posição de referência', 'Rei preto **e4**; rei branco **e2**; dama em **a1**. A dama **não empurra o rei sozinha**: ela **corta a fileira** e o **seu rei se aproxima**, alternando a posição em **“L”** e a **oposição**.', MATES.dama),
  demo('1 e 2. Cortar a fileira', 'Ache a fileira **logo abaixo** do rei preto (a 3ª) e domine-a com a dama.', MATES.dama, [
    { text: 'O rei preto está na 4ª fileira.', marks: { hl: rank(3) } },
    { move: 'a1a3', text: '**Da3**: o rei preto não desce mais; só pode subir.', marks: { hl: rank(3) } },
  ]),
  theory('3. Reis em “L”', 'Traga o seu rei (**Re3** ou **Rd3**) até ficar a uma **distância de cavalo** (em “L”) do rei preto. Assim ele controla casas de fuga sem atrapalhar a dama.', LQ, { marks: { ring: ['d5', 'e7'] } }),
  theory('4. Dar um tempo', 'Reis em “L” e é a sua vez: mova a dama **uma casa só** na mesma fileira, mantendo o corte. O rei preto é que precisa se mexer e acaba **na frente** do seu.', LQ, { arrows: [['a6', 'b6']] }),
  demo('5. Xeque na oposição', 'Reis **frente a frente**, com uma casa entre eles: xeque da dama **na fileira do rei preto**.', OPOS_D, [
    { text: 'Oposição: rei branco **e3**, rei preto **e5**.', marks: { ring: ['e3', 'e5'] } },
    { move: 'a3a5', text: '**Da5+**: o rei branco segura d4, e4 e f4; o rei preto **recua uma fileira**.' },
    { move: 'e5e6', text: 'Repita o ciclo até a 8ª fileira.' },
  ]),
  demo('A partida inteira, lance a lance', 'Da posição de referência até o mate: **cortar**, **aproximar o rei**, **dar um tempo** e **xeque na oposição**. O amarelo é a fileira que o rei preto não pode usar.', MATES.dama, [
    { move: 'a1a3', text: '**1. Da3**: corta a 3ª fileira.', marks: { hl: rank(3) }, arrows: [['a1', 'a3']] },
    { move: 'e4e5', text: '1… Re5: o rei preto só pode subir.', marks: { hl: rank(3) } },
    { move: 'e2e3', text: '**2. Re3**: o rei branco se aproxima.', arrows: [['e2', 'e3']], marks: { hl: rank(3) } },
    { move: 'e5f5', text: '2… Rf5: reis em **“L”**.', marks: { ring: ['e3', 'f5'] } },
    { move: 'a3a4', text: '**3. Da4**: a dama corta a 4ª fileira, logo abaixo do rei.', marks: { hl: rank(4) }, arrows: [['a3', 'a4']] },
    { move: 'f5e5', text: '3… Re5: reis **frente a frente** (oposição).', marks: { ring: ['e3', 'e5'], hl: rank(4) } },
    { move: 'a4a5', text: '**4. Da5+**: xeque na oposição. O rei preto recua uma fileira.', marks: { hl: [...rank(4), ...rank(5)], danger: ['e5'] }, arrows: [['a4', 'a5']] },
    { move: 'e5e6', text: '4… Re6.', marks: { hl: rank(5) } },
    { move: 'e3e4', text: '**5. Re4**: o rei branco sobe junto.', arrows: [['e3', 'e4']], marks: { hl: rank(5) } },
    { move: 'e6f6', text: '5… Rf6: reis em “L” de novo.', marks: { ring: ['e4', 'f6'], hl: rank(5) } },
    { move: 'a5b5', text: '**6. Db5**: **dar um tempo**: a dama anda uma casa na mesma fileira e mantém o corte.', marks: { hl: rank(5) }, arrows: [['a5', 'b5']] },
    { move: 'f6e6', text: '6… Re6: o rei preto teve de se mexer e caiu na oposição.', marks: { ring: ['e4', 'e6'], hl: rank(5) } },
    { move: 'b5b6', text: '**7. Db6+**: xeque na oposição.', marks: { hl: [...rank(5), ...rank(6)], danger: ['e6'] }, arrows: [['b5', 'b6']] },
    { move: 'e6e7', text: '7… Re7.', marks: { hl: rank(6) } },
    { move: 'e4e5', text: '**8. Re5**.', arrows: [['e4', 'e5']], marks: { hl: rank(6) } },
    { move: 'e7f7', text: '8… Rf7: reis em “L”.', marks: { ring: ['e5', 'f7'], hl: rank(6) } },
    { move: 'b6c6', text: '**9. Dc6**: mais um tempo.', marks: { hl: rank(6) }, arrows: [['b6', 'c6']] },
    { move: 'f7e7', text: '9… Re7: oposição.', marks: { ring: ['e5', 'e7'], hl: rank(6) } },
    { move: 'c6c7', text: '**10. Dc7+**: o rei vai para a borda.', marks: { hl: [...rank(6), ...rank(7)], danger: ['e7'] }, arrows: [['c6', 'c7']] },
    { move: 'e7e8', text: '10… Re8.', marks: { hl: rank(7) } },
    { move: 'e5e6', text: '**11. Re6**.', arrows: [['e5', 'e6']], marks: { hl: rank(7) } },
    { move: 'e8f8', text: '11… Rf8.', marks: { hl: rank(7) } },
    { move: 'c7f7', text: '**12. Df7#**: **beijo fatal**. A dama encosta no rei, protegida pelo rei branco.', marks: { danger: ['f8'], ring: ['e6'] }, arrows: [['c7', 'f7']] },
  ]),
  demo('Os dois mates finais', 'Rei preto **e8**, rei branco **e6**.', FIM_D, [
    { move: 'a7e7', text: '**Beijo fatal: De7#**. A dama encosta no rei, protegida pelo rei branco.', arrows: [['a7', 'e7']], marks: { danger: ['e8'], ring: ['e6'] } },
    { fen: FIM_D, move: 'a7a8', text: '**Mate no fundo: Da8#**. O rei branco tira a 7ª fileira.', arrows: [['a7', 'a8']], marks: { danger: ['e8'], hl: ['d7', 'e7', 'f7'] } },
  ]),
  theory('Alerta: afogamento!', 'Rei preto em **h8** e dama em **g6** ou **f7** sem dar xeque: o rei não tem lance e **não está em xeque** — **empate**. **Regra de ouro**: “Se eu jogar a dama aqui, o rei adversário está em xeque? Se não estiver, ele tem alguma casa para mexer?”', STALE, { marks: { hl: ['g8', 'g7', 'h7'] } }),
  ask('Por que a dama não persegue o rei sozinha?', ['Ela corre o risco de ser capturada; precisa do rei', 'Porque anda pouco', 'Porque é proibido'], 0, 'Apostila, p.5.'),
  ask('Qual é o primeiro lance?', ['A dama vai para a3 e corta a fileira', 'A dama dá xeque em a4', 'O rei branco vai para d2'], 0, 'A fileira logo abaixo do rei preto.', { board: { fen: MATES.dama, mode: 'match' } }),
  ask('Reis em “L” e é a sua vez. O que fazer?', ['Mover a dama uma casa na mesma fileira', 'Dar xeque', 'Afastar o rei'], 0, 'Dar um tempo.', { board: { fen: LQ, mode: 'match', marks: { ring: ['d5', 'e7'] } } }),
  ask('Reis frente a frente (oposição). O que fazer?', ['Xeque da dama na fileira do rei preto (a5)', 'Dar um tempo', 'Afastar o rei'], 0, 'O rei preto recua uma fileira.', { board: { fen: OPOS_D, mode: 'match', marks: { ring: ['e3', 'e5'] } } }),
  ask('Qual lance é o beijo fatal?', ['A dama encosta no rei em e7', 'A dama vai para a6', 'O rei branco vai para d6'], 0, 'A dama protegida pelo rei.', { board: { fen: FIM_D, mode: 'match' } }),
  classify('7k/8/6Q1/8/8/8/8/4K3 b - - 0 1', ['check', 'mate', 'stalemate'], 'O rei preto está em xeque? Tem lance?', 'Xeque, xeque-mate ou afogamento?'),
]);

const OPOS_T = '8/8/8/4k3/8/R3K3/8/8 w - - 0 1';
const FIM_T = '4k3/R7/4K3/8/8/8/8/8 w - - 0 1';
const mateTorre = lesson('torre', 'Mate com torre', 'wR', [
  theory('Posição de referência', 'Rei preto **e4**; rei branco **e2**; torre em **a1**. Mesma lógica do mate de dama: **corte de fileira**, reis em **“L”** e **oposição**.', MATES.torre),
  demo('Passo a passo', 'A torre corta; o rei se aproxima; xeque na oposição.', MATES.torre, [
    { move: 'a1a3', text: '**Ta3**: corta a 3ª fileira.', marks: { hl: rank(3) } },
    { fen: OPOS_T, text: 'Reis em **oposição**: e3 contra e5.', marks: { ring: ['e3', 'e5'] } },
    { move: 'a3a5', text: '**Ta5+**: o rei preto recua uma fileira.' },
    { move: 'e5e6', text: 'Repita: reis em “L” → **tempo** de uma casa com a torre; reis em oposição → xeque.' },
  ]),
  demo('A partida inteira, lance a lance', 'Da posição de referência até o mate. Mesmo método da dama; o amarelo é a fileira cortada pela torre.', MATES.torre, [
    { move: 'a1a3', text: '**1. Ta3**: corta a 3ª fileira.', marks: { hl: rank(3) }, arrows: [['a1', 'a3']] },
    { move: 'e4e5', text: '1… Re5.', marks: { hl: rank(3) } },
    { move: 'e2e3', text: '**2. Re3**: o rei se aproxima.', arrows: [['e2', 'e3']], marks: { hl: rank(3) } },
    { move: 'e5f5', text: '2… Rf5: reis em “L”.', marks: { ring: ['e3', 'f5'] } },
    { move: 'a3a4', text: '**3. Ta4**: corta a 4ª fileira.', marks: { hl: rank(4) }, arrows: [['a3', 'a4']] },
    { move: 'f5e5', text: '3… Re5: oposição.', marks: { ring: ['e3', 'e5'], hl: rank(4) } },
    { move: 'a4a5', text: '**4. Ta5+**: xeque na oposição; o rei preto recua.', marks: { hl: [...rank(4), ...rank(5)], danger: ['e5'] }, arrows: [['a4', 'a5']] },
    { move: 'e5e6', text: '4… Re6.', marks: { hl: rank(5) } },
    { move: 'e3e4', text: '**5. Re4**.', arrows: [['e3', 'e4']], marks: { hl: rank(5) } },
    { move: 'e6f6', text: '5… Rf6: reis em “L”.', marks: { ring: ['e4', 'f6'], hl: rank(5) } },
    { move: 'a5b5', text: '**6. Tb5**: **tempo** de uma casa, sem sair da fileira.', marks: { hl: rank(5) }, arrows: [['a5', 'b5']] },
    { move: 'f6e6', text: '6… Re6: oposição.', marks: { ring: ['e4', 'e6'], hl: rank(5) } },
    { move: 'b5b6', text: '**7. Tb6+**.', marks: { hl: [...rank(5), ...rank(6)], danger: ['e6'] }, arrows: [['b5', 'b6']] },
    { move: 'e6e7', text: '7… Re7.', marks: { hl: rank(6) } },
    { move: 'e4e5', text: '**8. Re5**.', arrows: [['e4', 'e5']], marks: { hl: rank(6) } },
    { move: 'e7f7', text: '8… Rf7: reis em “L”.', marks: { ring: ['e5', 'f7'], hl: rank(6) } },
    { move: 'b6c6', text: '**9. Tc6**: tempo.', marks: { hl: rank(6) }, arrows: [['b6', 'c6']] },
    { move: 'f7e7', text: '9… Re7: oposição.', marks: { ring: ['e5', 'e7'], hl: rank(6) } },
    { move: 'c6c7', text: '**10. Tc7+**: o rei vai para a borda.', marks: { hl: [...rank(6), ...rank(7)], danger: ['e7'] }, arrows: [['c6', 'c7']] },
    { move: 'e7e8', text: '10… Re8.', marks: { hl: rank(7) } },
    { move: 'e5e6', text: '**11. Re6**.', arrows: [['e5', 'e6']], marks: { hl: rank(7) } },
    { move: 'e8f8', text: '11… Rf8: reis em “L”.', marks: { ring: ['e6', 'f8'], hl: rank(7) } },
    { move: 'c7b7', text: '**12. Tb7**: tempo, com a torre **longe** do rei preto.', marks: { hl: rank(7) }, arrows: [['c7', 'b7']] },
    { move: 'f8e8', text: '12… Re8: oposição.', marks: { ring: ['e6', 'e8'], hl: rank(7) } },
    { move: 'b7b8', text: '**13. Tb8#**: mate à distância, na borda, com os reis em oposição.', marks: { hl: [...rank(7), ...rank(8)], danger: ['e8'] }, arrows: [['b7', 'b8']] },
  ]),
  demo('Mate final', 'Reis em **oposição** na borda: rei preto **e8**, rei branco **e6**.', FIM_T, [
    { move: 'a7a8', text: '**Ta8#**. Com a torre o mate é sempre **à distância**, na borda, com os reis em oposição.', arrows: [['a7', 'a8']], marks: { danger: ['e8'], hl: ['d7', 'e7', 'f7'] } },
  ]),
  theory('Diferenças para o mate de dama', 'Não existe **beijo fatal** com a torre. Se o rei ameaçar a torre, leve-a para **longe na mesma fileira** (a3 → h3). O risco de **afogamento é bem menor**: só não prenda o rei no canto antes da oposição.', '8/8/8/8/1k6/R7/4K3/8 w - - 0 1', { arrows: [['a3', 'h3']], marks: { danger: ['a3'] } }),
  ask('Qual é o primeiro lance?', ['A torre vai para a3 e corta a fileira', 'A torre dá xeque em a4', 'O rei branco vai para d2'], 0, 'A fileira logo abaixo do rei preto.', { board: { fen: MATES.torre, mode: 'match' } }),
  ask('Reis frente a frente (oposição). O que fazer?', ['Xeque da torre na fileira do rei preto (a5)', 'Dar um tempo', 'Afastar o rei'], 0, 'O rei preto recua uma fileira.', { board: { fen: OPOS_T, mode: 'match', marks: { ring: ['e3', 'e5'] } } }),
  ask('Qual lance dá o mate?', ['A torre vai para a8', 'A torre vai para e7', 'O rei branco vai para d6'], 0, 'Os reis estão frente a frente.', { board: { fen: FIM_T, mode: 'match' } }),
  ask('Com a torre existe beijo fatal?', ['Não: o mate é sempre à distância', 'Sim, como com a dama'], 0, 'O rei preto capturaria a torre?', { keep: true }),
  ask('O rei preto ameaça a torre. O que fazer?', ['Levar a torre para longe na mesma fileira (h3)', 'Mudar a torre de fileira', 'Deixar a torre onde está'], 0, 'Mantenham o corte.', { board: { fen: '8/8/8/8/1k6/R7/4K3/8 w - - 0 1', mode: 'match', marks: { danger: ['a3'] } } }),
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
        { text: 'Rei **e1 → g1**; torre **h1 → f1**.', arrows: [['e1', 'g1'], ['h1', 'f1']] },
        { move: 'e1g1', text: '**O-O**. Pretas: rei e8 → g8 e torre h8 → f8.' },
      ]),
      demo('Roque maior: O-O-O', 'Do lado da dama.', CASTLE, [
        { text: 'Rei **e1 → c1**; torre **a1 → d1**.', arrows: [['e1', 'c1'], ['a1', 'd1']] },
        { move: 'e1c1', text: '**O-O-O**. Pretas: rei e8 → c8 e torre a8 → d8.' },
      ]),
      theory('Condições', '**1.** Rei e torre **nunca se moveram** (o rei que saiu e voltou perde o direito). **2.** Caminho **livre** entre eles (no O-O-O, b1/b8 também). **3.** O rei **não está em xeque**. **4.** O rei **não passa nem chega** a casa atacada.', CASTLE),
      theory('b1 pode estar atacada', 'No roque maior, **b1** pode estar atacada: só a torre passa por ela. A restrição vale para as casas do **rei**: f1 e g1 (menor), d1 e c1 (maior).', 'r3k3/8/8/8/4b3/8/8/R3K3 w Q - 0 1', { arrows: [['e4', 'b1']] }),
      theory('Direito temporário', 'Com **f1 atacada**, não dá para fazer o roque menor **agora**, mas o direito **não se perde**. O roque maior continua possível.', '4kr2/8/8/8/8/8/8/R3K2R w KQ - 0 1', { arrows: [['f8', 'f1']], marks: { danger: ['f1'] } }),
      theory('Em aula', 'Toque **primeiro no rei**, com **uma só mão**.', CASTLE, { marks: { ring: ['e1'] } }),
      ask('O que é o roque?', ['O único lance em que duas peças se movem: rei e torre', 'Uma captura especial do peão', 'A promoção do rei'], 0, 'Protege o rei e ativa a torre.'),
      ask('No roque menor das brancas, onde terminam rei e torre?', ['Rei g1, torre f1', 'Rei f1, torre g1', 'Rei c1, torre d1'], 0, 'Duas casas para o rei.', { board: { fen: CASTLE } }),
      ask('No roque maior das brancas, onde terminam rei e torre?', ['Rei c1, torre d1', 'Rei b1, torre c1', 'Rei g1, torre f1'], 0, 'Duas casas para o rei.', { board: { fen: CASTLE } }),
      yesNo('A torre de h1 já se moveu. Ainda dá para fazer O-O-O?', true, 'O direito do outro lado continua.'),
      yesNo('O rei em xeque pode rocar?', false, 'Condição 3.'),
      yesNo('b1 está atacada. O roque maior é permitido?', true, 'Só a torre passa por b1.', { board: { fen: 'r3k3/8/8/8/4b3/8/8/R3K3 w Q - 0 1', mode: 'match', arrows: [['e4', 'b1']] } }),
      ask('f1 está atacada. O que acontece?', ['Não posso rocar menor agora, mas não perco o direito', 'Perco o roque para sempre', 'Posso rocar normalmente'], 0, 'Direito temporário.'),
      ask('Ao rocar, qual peça se toca primeiro?', ['O rei', 'A torre', 'Tanto faz'], 0, 'Com uma só mão.'),
    ]),
  ]);

const EP_ANTES = '4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1';
const EP = '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1';
const enpassant = modulo('enpassant', 'En passant', 'wP', '#5b6b1e', 'A captura “de passagem”.',
  'Reconhecer as condições do en passant e executá-lo com segurança.', [
    lesson('enpassant', 'En passant', 'wP', [
      theory('Origem', '“**De passagem**”. Existe para que o **avanço de duas casas** não deixe o peão escapar do ataque de um peão adversário.', EP_ANTES, { marks: { hl: ['d6'] } }),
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
      demo('2. Falta de material', 'Nenhum lado consegue dar mate **de jeito nenhum**: a partida acaba empatada.', '8/8/4k3/8/8/3K4/8/8 w - - 0 1', [
        { text: '**Rei contra rei**: um rei nunca dá mate no outro.', marks: { ring: ['d3', 'e6'] } },
        { fen: '8/8/4k3/8/8/3KB3/8/8 w - - 0 1', text: '**Rei e bispo** contra rei: o bispo sozinho não consegue.', marks: { ring: ['e3'] } },
        { fen: '8/8/4k3/8/8/3KN3/8/8 w - - 0 1', text: '**Rei e cavalo** contra rei: o cavalo sozinho também não.', marks: { ring: ['e3'] } },
        { fen: '8/8/4k3/8/8/3K4/4P3/8 w - - 0 1', text: 'Com um **peão**, **não** é empate: ele pode virar dama!', arrows: [['e2', 'e8']], marks: { good: ['e8'] } },
      ], { mode: 'match' }),
      demo('3. Tripla repetição', 'A **mesma posição** aparece **três vezes**. Aqui as brancas repetem **o mesmo xeque**, **Dd8+**, três vezes seguidas (**xeque perpétuo**).', REPETE, [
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
      demo('5. Acordo', 'Os dois combinam o empate, **a qualquer momento**. Empate por acordo **não é desistência**. Veja a ordem certa:', START, [
        { move: 'e2e4', text: '**1º** Faça o **seu lance**.', arrows: [['e2', 'e4']] },
        { text: '**2º** Diga com educação: **“Proponho empate.”**' },
        { text: '**3º** Só então **aperte o relógio**. O adversário aceita ou recusa e, se recusar, o jogo continua.' },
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
        { text: '**Acordo**: termina **quando os dois aceitam**.' },
      ], { mode: 'match', nextLabel: 'Conferir' }),
      ask('No empate, cada jogador recebe…', ['Meio ponto', 'Um ponto', 'Nada'], 0, 'Ninguém vence.'),
      classify(STALE, ['check', 'mate', 'stalemate'], 'O rei preto está em xeque?', 'Xeque, xeque-mate ou afogamento?'),
      ask('Rei e cavalo contra rei. Resultado?', ['Empate por falta de material', 'Vitória do cavalo', 'A partida continua'], 0, 'Dá para dar mate?', { board: { fen: '8/8/4k3/8/8/3KN3/8/8 w - - 0 1' } }),
      ask('A dama deu o mesmo xeque, Dd8+, três vezes, e a posição se repetiu 3 vezes. Resultado?', ['Empate por repetição', 'Vitória das brancas', 'A partida continua para sempre'], 0, 'Xeque perpétuo.', { board: { fen: '3Q2k1/5p2/6p1/8/8/8/5PPP/6K1 b - - 0 1', marks: { ring: ['d8'] } } }),
      yesNo('A repetição precisa ser em lances seguidos?', false, 'Seguidas ou não.'),
      ask('Na regra dos 50 lances, o que zera a contagem?', ['Lance de peão ou captura', 'Um xeque', 'Um roque'], 0, 'Apostila, p.8.', { board: { fen: CINQUENTA, arrows: [['a2', 'a3']] } }),
      ask('Quando se propõe empate?', ['Depois de fazer o lance e antes de apertar o relógio', 'Antes de fazer o lance', 'Na vez do adversário'], 0, 'Apostila, p.8.'),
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
      ask('Como se escreve: o bispo vai para c4?', ['Bc4', 'c4', 'B4c'], 0, 'Letra da peça + casa.', { board: { fen: START, arrows: [['f1', 'c4']] } }),
      ask('A torre vai de a1 para a8 e dá xeque-mate. Como escrever?', ['Ta8#', 'Ta8+', 'Txa8'], 0, '# ou ++ no fim.', { board: { fen: '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', arrows: [['a1', 'a8']] } }),
      ask('Na Ruy Lopes, o 7º lance das brancas é o roque menor. Como escrever?', ['O-O', 'O-O-O', 'Rg1'], 0, 'Dois zeros.'),
    ]),
  ]);

const ILUSTRA = 'r4rk1/pp3ppp/8/8/8/5N2/5PPP/R4RK1 w - - 0 1';
const TROCA_RUIM = '4k3/8/2p5/3p4/8/8/8/3RK3 w - - 0 1';
const TROCA_IGUAL = '4k3/8/2p5/3n4/8/8/6B1/4K3 w - - 0 1';
const TROCA_BOA = '4k3/8/2p5/3q4/8/4N3/8/4K3 w - - 0 1';
const vantagem = modulo('vantagem', 'Vantagem e ganho de material', 'wQ', '#7a4a12', 'Valor das peças e saldo das trocas.',
  'Contar o material e calcular o saldo de uma troca.', [
    lesson('material', 'Vantagem no tabuleiro', 'wQ', [
      { type: 'theory', title: 'Valor das peças', text: 'Decore só os números. (Na teoria tradicional a dama vale **cerca de 9**.)',
        roster: [['wP', 'Peão', '1'], ['wN', 'Cavalo', '3'], ['wB', 'Bispo', '3'], ['wR', 'Torre', '5'], ['wQ', 'Dama', '10'], ['wK', 'Rei', '∞ (infinito)']] },
      demo('Contando o material', 'Conte junto com a turma: **primeiro as brancas**, depois **as pretas**, e só então compare.', ILUSTRA, [
        { text: '**Brancas.** Peões: 1 + 1 + 1 = **3**.', marks: { ring: ['f2', 'g2', 'h2'] } },
        { text: 'Brancas. Cavalo: 3 + **3** = **6**.', marks: { ring: ['f3'], hl: ['f2', 'g2', 'h2'] } },
        { text: 'Brancas. Torres: 6 + 5 + 5 = **16**.', marks: { ring: ['a1', 'f1'], hl: ['f2', 'g2', 'h2', 'f3'] } },
        { text: '**Pretas.** Peões: 1 + 1 + 1 + 1 + 1 = **5**.', marks: { ring: ['a7', 'b7', 'f7', 'g7', 'h7'] } },
        { text: 'Pretas. Torres: 5 + 5 + 5 = **15**.', marks: { ring: ['a8', 'f8'], hl: ['a7', 'b7', 'f7', 'g7', 'h7'] } },
        { text: '**Compare:** brancas **16**, pretas **15**. Vantagem de **+1** para as brancas. (Os reis não entram na conta.)' },
      ]),
      theory('Material não é tudo', 'Avalie as trocas: dar uma torre (5) por um bispo (3) costuma ser ruim. Considere também a **posição**: atividade das peças, **segurança do rei** e estrutura de peões.', ILUSTRA),
      ask('Quanto vale a torre?', ['5', '3', '10'], 0, 'Tabela da apostila.'),
      ask('Na tabela da apostila, a dama vale…', ['10 (cerca de 9 na teoria)', '5', '3'], 0, 'Duas torres.'),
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
        { text: 'Saldo: **10 − 3 = +7** (ou 9 − 3 = +6). Troca **boa**: vantajosa.' },
      ], { mode: 'match' }),
      { type: 'demo', title: 'Resumo: confira as trocas', text: 'Pergunte à turma se a troca é **ruim**, **igual** ou **boa** e só depois aperte **Conferir**.', fen: TROCA_RUIM, mode: 'match', nextLabel: 'Conferir', frames: [
        { text: '**Txd5 cxd5**: torre por peão. Ruim, igual ou boa?', arrows: [['d1', 'd5'], ['c6', 'd5']] },
        { text: '**Ruim**: 1 − 5 = **−4** → evitar.', arrows: [['d1', 'd5'], ['c6', 'd5']], marks: { danger: ['d1'] } },
        { fen: TROCA_IGUAL, text: '**Bxd5 cxd5**: bispo por cavalo. Ruim, igual ou boa?', arrows: [['g2', 'd5'], ['c6', 'd5']] },
        { text: '**Igual**: 3 − 3 = **0** → avaliar.', arrows: [['g2', 'd5'], ['c6', 'd5']], marks: { ring: ['g2', 'd5'] } },
        { fen: TROCA_BOA, text: '**Cxd5 cxd5**: cavalo por dama. Ruim, igual ou boa?', arrows: [['e3', 'd5'], ['c6', 'd5']] },
        { text: '**Boa**: 10 − 3 = **+7** (ou +6) → vantajosa.', arrows: [['e3', 'd5'], ['c6', 'd5']], marks: { good: ['d5'] } },
        { text: 'Atenção às **recapturas em cadeia** e a lances intermediários (um xeque). Não conte só pontos: atividade, segurança do rei e **peão passado** também contam.' },
      ] },
      ask('Qual pergunta fazer antes de capturar?', ['O que o adversário pode capturar de volta?', 'Qual peça é mais bonita?', 'Quantos lances faltam?'], 0, 'Regra de ouro.'),
      ask('Ganhar um peão e perder uma torre dá saldo…', ['−4', '+4', '0'], 0, '1 − 5.'),
      ask('Trocar bispo por cavalo dá saldo…', ['0', '+3', '−3'], 0, '3 − 3.'),
      ask('Ganhar a dama e perder um cavalo dá saldo…', ['+7 (ou +6)', '−7', '+3'], 0, '10 − 3.'),
      yesNo('A dama branca deve capturar o peão de d6?', false, 'Quem recaptura?', { board: { fen: '4k3/2p5/3p4/8/8/8/8/3QK3' }, explain: 'O peão de c7 recaptura: 1 − 10 = −9.' }),
    ]),
  ]);

export const modulosEm2 = [mates, roque, enpassant, empates, vantagem, notacao];
