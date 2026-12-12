// Intermediários: vantagem material, centro, mate em 1, mate em 2 e promoção.
// Linguagem para todas as idades: frases curtas, regra primeiro e o porquê em seguida.
import { START, EMPTY } from '../../core/game.js';
import { theory, demo, ask, yesNo, solve, mate } from '../ano2/passos.js';

/** Explicação sem exigir os dois reis no tabuleiro. */
const t = (title, text, board) => ({ type: 'theory', title, text, board });

// ---------- promoção (entra na aula de en passant) ----------
export const promoTeach = [
  theory('Promoção', 'O peão que chega à **última fileira** vira, no mesmo lance, **dama, torre, bispo ou cavalo**. A escolha não depende das peças que já saíram do jogo: dá para ter **duas damas**.', '8/4P3/8/8/8/k7/8/4K3 w - - 0 1', { arrows: [['e7', 'e8']] }),
  theory('Promover capturando', 'Se a casa da frente está ocupada, o peão ainda pode promover **capturando na diagonal**.', '3r4/4P3/8/8/8/k7/8/4K3 w - - 0 1', { arrows: [['e7', 'd8']] }),
];
export const promoAsk = [
  ask('Em que peças o peão pode se transformar?', ['Dama, torre, bispo ou cavalo', 'Só em dama', 'Em uma peça que já foi capturada'], 0, 'São quatro escolhas.'),
  yesNo('Um jogador pode ter duas damas ao mesmo tempo?', true, 'A escolha não depende das peças capturadas.'),
  solve('promote', '8/1P6/8/8/8/k7/8/4K3 w - - 0 1', 'Promovam', 'Levem o peão até o fim e escolham a peça.', 'O peão de b7 está a um passo.'),
];

// ---------- vantagem material ----------
const COUNT = 'r5k1/ppp2ppp/8/8/8/2N5/PPP2PPP/R5K1 w - - 0 1';
export const material = {
  id: 'material',
  title: 'Vantagem material',
  piece: 'wQ',
  color: '#7a4b12',
  story: 'Contar pontos e decidir trocas.',
  goal: 'Contar o material dos dois lados, saber quem está na frente e decidir quando trocar.',
  lessons: [{
    id: 'material', title: 'Vantagem material', kind: 'aula', piece: 'wQ',
    steps: [
      { type: 'theory', title: 'Os pontos de cada peça', text: 'Para comparar forças, cada peça tem um **valor**. O rei não entra na conta: sem ele, a partida acaba.',
        roster: [['wP', 'Peão', 'vale 1'], ['wN', 'Cavalo', 'vale 3'], ['wB', 'Bispo', 'vale 3'], ['wR', 'Torre', 'vale 5'], ['wQ', 'Dama', 'vale 10']] },
      demo('Contando juntos', 'Some os pontos de cada lado e compare.', COUNT, [
        { text: '**Brancas**: torre 5 + cavalo 3 + seis peões 6 = **14**.', marks: { hl: ['a1', 'c3', 'a2', 'b2', 'c2', 'f2', 'g2', 'h2'] } },
        { text: '**Pretas**: torre 5 + seis peões 6 = **11**.', marks: { hl: ['a8', 'a7', 'b7', 'c7', 'f7', 'g7', 'h7'] } },
        { text: 'Diferença de **3 pontos**: as brancas têm **vantagem material** (um cavalo a mais).', marks: { ring: ['c3'] } },
      ]),
      t('Trocar e ganhar', 'Trocar peças de **mesmo valor** mantém a diferença. Dar uma peça e receber outra **de mais valor** é **ganhar material**.', { fen: '4k3/8/3r4/8/8/8/3B4/4K3', arrows: [['d2', 'b4']] }),
      theory('Quem está na frente troca', 'Com vantagem, **troque peças**: quanto menos peças no tabuleiro, mais pesa a diferença. Quem está atrás deve **evitar trocas**.', 'r3k3/8/8/8/8/8/8/R2QK3 w - - 0 1'),
      theory('Material não é tudo', 'O objetivo é o **xeque-mate**. Aqui as brancas têm menos pontos, mas **Ta8** é mate. Antes de capturar, olhe os xeques!', '6k1/5ppp/7q/8/8/8/5PPP/R5K1 w - - 0 1', { arrows: [['a1', 'a8']] }),
      ask('Quem tem vantagem material?', ['Ninguém: 15 a 15', 'As brancas', 'As pretas'], 0, 'Duas torres valem 10, como a dama.', { board: { fen: '3qk3/pp3ppp/8/8/8/8/PPP2PPP/2RR2K1 w - - 0 1' } }),
      ask('Brancas: dama e um peão. Pretas: duas torres. Quem está na frente?', ['As brancas, por 1 ponto', 'As pretas, por 1 ponto', 'Ninguém'], 0, '10 + 1 contra 5 + 5.'),
      yesNo('Dar uma torre (5) e receber bispo e cavalo (3 + 3) ganha material?', true, 'Some o que recebe.', { explain: 'Recebe 6 e entrega 5: ganha 1 ponto.' }),
      ask('Você tem uma torre a mais. O que costuma ajudar?', ['Trocar peças', 'Evitar todas as trocas', 'Esconder o rei no centro'], 0, 'Menos peças, mais pesa a diferença.'),
      solve('play', '4k3/8/3r4/2p5/4N3/8/8/4K3 w - - 0 1', 'Ganhem material', 'Qual captura ganha mais pontos?', 'Compare o valor das peças que o cavalo alcança.', { accept: ['e4d6'] }),
      mate('6k1/5ppp/8/8/n7/8/5PPP/3Q2K1 w - - 0 1', 'O cavalo de a4 está solto, mas há algo melhor.', 'Material ou mate?'),
    ],
  }],
};

// ---------- o centro ----------
const BIG = ['c3', 'd3', 'e3', 'f3', 'c4', 'f4', 'c5', 'f5', 'c6', 'd6', 'e6', 'f6'];
const CENTER = ['d4', 'e4', 'd5', 'e5'];
export const centro = {
  id: 'centro',
  title: 'O centro do tabuleiro',
  piece: 'wN',
  color: '#2f6b3a',
  story: 'Por que as casas do meio valem mais.',
  goal: 'Reconhecer o centro, ocupá-lo e controlá-lo desde o primeiro lance.',
  lessons: [{
    id: 'centro', title: 'A importância do centro', kind: 'aula', piece: 'wN',
    steps: [
      t('As casas centrais', '**d4, e4, d5 e e5** formam o **centro**. Em volta delas, de **c3 a f6**, fica o **centro ampliado**.', { fen: EMPTY, marks: { hl: BIG, ring: CENTER } }),
      t('Mais casas no centro', 'Um cavalo no **centro** alcança **8 casas**; no **canto**, só **2**. No meio, as peças fazem mais.', { fen: '7N/8/8/8/3N4/8/8/8', marks: { hl: ['b3', 'b5', 'c2', 'c6', 'e2', 'e6', 'f3', 'f5', 'f7', 'g6'] } }),
      t('Ocupar e controlar', 'Os **peões** ocupam o centro (e4, e5). Os **cavalos** o controlam de perto, sem ficar nele.', { fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', arrows: [['f3', 'e5'], ['f3', 'd4'], ['c6', 'd4'], ['c6', 'e5']] }),
      t('Controle de longe', 'Bispos e torres também controlam o centro **à distância**, pelas diagonais e colunas.', { fen: '8/8/8/8/8/8/1B6/8', marks: { ring: CENTER }, arrows: [['b2', 'e5']] }),
      t('Por que importa', 'Quem domina o centro tem **mais espaço**, peças mais **ativas** e chega **rápido** a qualquer lado do tabuleiro.', { fen: START, marks: { ring: CENTER } }),
      ask('Quais casas formam o centro?', ['d4, e4, d5 e e5', 'a1, h1, a8 e h8', 'c3, f3, c6 e f6'], 0, 'As quatro do meio.'),
      ask('Em qual casa o cavalo alcança mais casas?', ['e5', 'a8', 'h4', 'b1'], 0, 'Quanto mais perto do meio, melhor.'),
      ask('Qual primeiro lance ocupa o centro?', ['1. e4', '1. a4', '1. h3', '1. Ch3'], 0, 'Um peão do meio, duas casas.'),
      ask('Qual lance de cavalo controla o centro?', ['Cf3', 'Ch3', 'Ca3'], 0, 'Para dentro, não para a borda.', { board: { fen: START } }),
      yesNo('Um bispo em b2 controla o centro mesmo de longe?', true, 'Siga a grande diagonal.', { board: { fen: '8/8/8/8/8/8/1B6/8', marks: { ring: CENTER } } }),
      solve('play', START, 'Ocupem o centro', 'Joguem um lance de peão que ocupe o centro.', 'Um dos dois peões do meio.', { accept: ['e2e4', 'd2d4'] }),
    ],
  }],
};

// ---------- tática: mate em 1 e mate em 2 ----------
const CORRIDOR = '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1';
const HELP = '6k1/5ppp/8/8/8/2B5/6Q1/6K1 w - - 0 1';
// mates em 1 mais famosos (conferidos no motor: cada lance dá mate)
const FAMOSOS = {
  corredor: '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', // Ta8#
  apoio: '7k/6pp/4Q3/3B4/8/8/8/6K1 w - - 0 1', // Dg8#, protegida pelo bispo de d5
  sufocado: '6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1', // Cf7#
};
// mate em 2: Dc7 ameaça e deixa g8; Dc4?? afoga
const AFOGA = '7k/8/6K1/8/8/8/8/2Q5 w - - 0 1';
export const tatica = {
  id: 'tatica',
  title: 'Tática: mate em 1 e em 2',
  piece: 'wQ',
  color: '#8c1d18',
  story: 'Achar o mate com método.',
  goal: 'Procurar o mate pelos xeques e calcular a resposta do adversário.',
  lessons: [{
    id: 'mate-1', title: 'Mate em 1', kind: 'aula', piece: 'wQ',
    steps: [
      theory('Como procurar', '**1.** Olhe **todos os xeques**. **2.** Para cada um: o rei pode **fugir**, alguém pode **bloquear** ou **capturar**? **3.** Se nada funciona, é **mate**.', CORRIDOR),
      demo('Testando um xeque', 'Siga as três perguntas.', CORRIDOR, [
        { text: 'O xeque candidato: a torre vai a **d8**.', arrows: [['d1', 'd8']] },
        { move: 'd1d8', text: 'Fugir? Os próprios peões prendem o rei. Bloquear? Não há casa entre eles. Capturar? Ninguém alcança d8. **Mate!**' },
      ]),
      demo('Mates em 1 mais famosos', 'Três mates que aparecem **muito**: **corredor**, **com apoio** e **sufocado**.', FAMOSOS.corredor, [
        { text: '**1. Mate do corredor** (ou da última fileira): o rei está na **última fileira**, atrás dos **próprios peões**.', marks: { ring: ['g8'], hl: ['f7', 'g7', 'h7'] } },
        { move: 'a1a8', text: '**Ta8#**: o rei não vai para **f8** nem **h8** (a torre ataca) e os **peões** trancam a fuga. **O rei fica trancado no corredor pelos próprios amigos.**', marks: { danger: ['g8'], hl: ['f8', 'h8'] }, arrows: [['a1', 'a8']] },
        { fen: FAMOSOS.apoio, text: '**2. Mate com apoio**: uma peça dá xeque **protegida** por outra. Assim o rei **não pode capturá-la**.', marks: { ring: ['h8'] } },
        { move: 'e6g8', text: '**Dg8#**: o bispo de **d5** protege a dama (d5-e6-f7-g8). Fugir? **g7** e **h7** são peões pretos. **O bispo é o apoio.**', marks: { danger: ['h8'], ring: ['d5'] }, arrows: [['d5', 'g8']] },
        { fen: FAMOSOS.sufocado, text: '**3. Mate sufocado** (ou abafado): o rei está no **canto**, cercado pelas **próprias peças**.', marks: { ring: ['h8'], hl: ['g8', 'g7', 'h7'] } },
        { move: 'g5f7', text: '**Cf7#**: o rei não captura o cavalo, e **g8, g7 e h7** estão ocupadas. A torre não alcança f7. **O cavalo sufoca o rei, porque pula por cima das peças.**', marks: { danger: ['h8'], hl: ['g8', 'g7', 'h7'] }, arrows: [['g5', 'f7']] },
      ]),
      theory('Mate com apoio', 'Muitas vezes a dama dá o xeque **colada** ao rei e outra peça a **protege**. Aqui o bispo apoia **Dxg7**.', HELP, { arrows: [['g2', 'g7'], ['c3', 'g7']] }),
      ask('Por onde começar a procurar o mate?', ['Pelos xeques', 'Pelas capturas de peão', 'Pelo rei branco'], 0, 'Lances que obrigam o adversário.'),
      ask('Qual é o nome deste mate?', ['Mate do corredor', 'Mate sufocado', 'Mate com apoio'], 0, 'O rei está preso pelos próprios peões na última fileira.', { board: { fen: 'R5k1/5ppp/8/8/8/8/8/6K1 b - - 1 1', marks: { danger: ['g8'] } } }),
      ask('Qual é o nome deste mate?', ['Mate sufocado', 'Mate do corredor', 'Mate com apoio'], 0, 'Quem pula por cima das peças?', { board: { fen: '6rk/5Npp/8/8/8/8/8/6K1 b - - 1 1', marks: { danger: ['h8'] } } }),
      ask('Qual é o nome deste mate?', ['Mate com apoio', 'Mate sufocado', 'Mate do corredor'], 0, 'Quem protege a dama?', { board: { fen: '6Qk/6pp/8/3B4/8/8/8/6K1 b - - 1 1', marks: { danger: ['h8'] }, arrows: [['d5', 'g8']] } }),
      ask('No mate com apoio, por que o rei não captura a dama?', ['Ela está protegida por outra peça', 'O rei nunca captura a dama', 'A dama está longe do rei'], 0, 'Olhem o bispo de d5.'),
      ask('Qual peça dá o mate sufocado?', ['O cavalo', 'A torre', 'O bispo'], 0, 'Ela pula por cima das peças.'),
      mate('1k6/ppp5/8/8/8/5B2/1Q6/1K6 w - - 0 1', 'A dama precisa de apoio.', 'Com apoio'),
      mate('6k1/5ppp/8/8/8/8/1Q4PP/6K1 w - - 0 1', 'O rei está preso pelos próprios peões.', 'Corredor com a dama'),
      mate('kr6/pp6/8/3N4/8/8/8/6K1 w - - 0 1', 'O rei está cercado pelas próprias peças.', 'Só o cavalo alcança'),
      yesNo('Tb8 é mate?', false, 'Alguém pode capturar a torre?', { board: { fen: '3r2k1/5ppp/8/8/8/8/5PPP/1R4K1 w - - 0 1', mode: 'match' }, explain: 'A torre de d8 captura em b8.' }),
      solve('mate', '6k1/5ppp/8/8/8/8/r4PPP/6K1 b - - 0 1', 'Agora as pretas', 'Vez das pretas. Qual lance encerra a partida?', 'A mesma ideia do corredor.', { orientation: 'b' }),
    ],
  }, {
    id: 'mate-2', title: 'Mate em 2', kind: 'aula', piece: 'wR',
    steps: [
      t('O que é mate em 2', 'Você joga, o adversário responde **o que quiser**, e o seu segundo lance é mate. O lance só serve se der mate contra **todas** as respostas.', { fen: '6k1/8/8/8/8/8/R7/1R5K w - - 0 1' }),
      demo('Cortar e depois dar mate', 'Uma torre corta, a outra dá o mate.', '6k1/8/8/8/8/8/R7/1R5K w - - 0 1', [
        { move: 'b1b7', text: '**1. Tb7**: a torre corta a 7ª fileira. O rei só anda pela 8ª.' },
        { move: 'g8f8', text: 'As pretas jogam **1… Rf8** (ou Rh8: dá no mesmo).' },
        { move: 'a2a8', text: '**2. Ta8#**: mate!' },
      ]),
      demo('Lances que obrigam', 'O primeiro lance pode ser uma **ameaça** de mate que o adversário **não consegue parar**.', 'k7/7Q/8/2K5/8/8/8/8 w - - 0 1', [
        { text: 'Vez das brancas. Ainda não há mate: o rei preto escapa por **b8**.', marks: { ring: ['a8'], hl: ['b8'] } },
        { move: 'c5b6', text: '**1. Rb6!** Não é xeque, mas **ameaça** **Db7#**.', marks: { hl: ['b7'] }, arrows: [['c5', 'b6'], ['h7', 'b7']] },
        { move: 'a8b8', text: '1… Rb8: é o **único lance** das pretas.', marks: { ring: ['b8'] } },
        { move: 'h7b7', text: '**2. Db7#**: a dama está **protegida pelo rei**. Mate em 2!', marks: { danger: ['b8'], ring: ['b6'] }, arrows: [['h7', 'b7']] },
      ]),
      demo('Cuidado com o afogamento', 'Dois lances da dama: um **ameaça**, o outro **afoga**.', AFOGA, [
        { text: 'Vez das brancas. Vamos comparar **dois lances** da dama.', marks: { ring: ['h8'] } },
        { move: 'c1c7', text: '**1. Dc7**: ameaça **Dg7#**. O rei preto ainda tem **um lance**: **g8**.', marks: { good: ['g8'] }, arrows: [['c1', 'c7'], ['c7', 'g7']] },
        { move: 'h8g8', text: '1… Rg8: o único lance.' },
        { move: 'c7g7', text: '**2. Dg7#**: mate!', marks: { danger: ['g8'] }, arrows: [['c7', 'g7']] },
        { fen: AFOGA, move: 'c1c4', text: 'Agora o erro: **1. Dc4??** O rei **não está em xeque** e **não tem lance**: **afogamento, empate!**', marks: { danger: ['g8', 'g7', 'h7'] }, arrows: [['c1', 'c4'], ['c4', 'g8']] },
      ]),
      ask('No mate em 2, quem escolhe a resposta?', ['O adversário, por isso o lance precisa funcionar contra todas', 'Você', 'Ninguém: é sempre a mesma'], 0, 'Ele vai escolher a melhor defesa.'),
      ask('Que tipo de lance costuma começar um mate em 2?', ['Um lance forçante: xeque, captura ou ameaça', 'Um lance de peão na outra ala', 'Qualquer lance'], 0, 'Lances que obrigam.'),
      solve('play', '1k6/8/8/8/8/8/7R/K5R1 w - - 0 1', 'Primeiro lance', 'Mate em 2. Qual é o primeiro lance?', 'Uma torre corta a 7ª fileira.', { accept: ['h2h7', 'g1g7'] }),
      solve('play', 'k7/8/8/1K6/8/8/8/3Q4 w - - 0 1', 'O rei ajuda', 'Mate em 2. Qual é o primeiro lance?', 'O rei branco se aproxima do canto.', { accept: ['b5a6', 'b5b6'] }),
      solve('play', '7k/8/8/6K1/8/8/8/1Q6 w - - 0 1', 'Lance tranquilo', 'Mate em 2. Qual é o primeiro lance?', 'O rei vai para perto, sem dar xeque.', { accept: ['g5g6'] }),
      ask('O primeiro lance deixou o adversário sem nenhum lance e sem xeque. O que aconteceu?', ['Empate por afogamento', 'Vitória', 'Xeque-mate'], 0, 'Sem xeque e sem lance.'),
    ],
  }],
};
