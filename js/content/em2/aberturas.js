// Complementar — Inglesa, Italiana e Siciliana, em sequências espelhadas (o outro lado copia o que dá),
// para os dois alunos treinarem a mesma abertura. Cada uma diz qual cor a escolhe.
// As linhas são as mesmas da aba Tabuleiro (content/aberturas.js).
import { START } from '../../core/game.js';
import { theory, demo, ask, yesNo } from '../ano2/passos.js';
import { opening } from '../abertura.js';

// Linhas usadas também no material do professor e no gerador de atividades
export const ING = opening([
  ['c2c4', 'controla **d5** pelo lado, sem ocupar o centro.'],
  ['c7c5', 'as pretas copiam: controlam **d4**.'],
  ['b1c3', 'desenvolve e reforça o controle de d5.'],
  ['b8c6', 'desenvolve e reforça o controle de d4.'],
  ['g2g3', 'abre a casa g2 para o bispo (**fianqueto**).'],
  ['g7g6', 'as pretas abrem a casa g7.'],
  ['f1g2', 'o bispo na **grande diagonal** h1–a8.'],
  ['f8g7', 'o bispo preto na grande diagonal a1–h8.'],
  ['g1f3', 'desenvolve e prepara o roque.'],
  ['g8f6', 'desenvolve e prepara o roque.'],
  ['e1g1', 'rei seguro.'],
  ['e8g8', 'rei seguro.'],
  ['d2d3', 'abre o bispo de c1 e controla e4.'],
  ['d7d6', 'as pretas fazem o mesmo.'],
], { cor: 'w' });

export const ITA = opening([
  ['e2e4', 'ocupa o centro e abre a dama e o bispo.'],
  ['e7e5', 'as pretas também ocupam o centro.'],
  ['g1f3', 'ataca e5.'],
  ['b8c6', 'defende e5.'],
  ['f1c4', 'o **bispo italiano** mira f7.'],
  ['f8c5', 'as pretas copiam: o bispo mira f2.'],
  ['d2d3', 'apoia e4 e abre o bispo de c1.'],
  ['d7d6', 'apoia e5 e abre o bispo de c8.'],
  ['b1c3', 'o outro cavalo se desenvolve.'],
  ['g8f6', 'desenvolve atacando e4.'],
  ['c1g5', '**crava** o cavalo de f6 contra a dama.'],
  ['c8g4', 'as pretas copiam e cravam o cavalo de f3.'],
  ['e1g1', 'rei seguro.'],
  ['e8g8', 'rei seguro.'],
], { cor: 'w' });

export const SIC = opening([
  ['e2e4', 'ocupa o centro.'],
  ['c7c5', 'o lance da Siciliana: luta por **d4** pelo lado, sem copiar.'],
  ['b1c3', 'desenvolve e protege e4.'],
  ['b8c6', 'desenvolve e reforça d4.'],
  ['g2g3', 'abre a casa g2 para o bispo (**fianqueto**).'],
  ['g7g6', 'as pretas copiam: abrem a casa g7 para o bispo.'],
  ['f1g2', 'o bispo branco protege e4.'],
  ['f8g7', 'o bispo preto mira **d4** e a ala da dama.'],
  ['d2d3', 'apoia e4 e abre o bispo de c1.'],
  ['d7d6', 'controla e5 e abre o bispo de c8.'],
  ['g1e2', 'o cavalo deixa o peão f livre para **f4**.'],
  ['e7e6', 'controla d5 e abre a casa e7.'],
  ['e1g1', 'rei seguro.'],
  ['g8e7', 'desenvolve e prepara o roque.'],
], { cor: 'b' });

export const inglesa = {
  id: 'inglesa',
  title: 'Abertura Inglesa',
  piece: 'wP',
  color: '#1d6b4a',
  story: 'O centro pelo flanco.',
  goal: 'Saber que a Inglesa é das brancas, executar a sequência dos dois lados e entender o controle do centro à distância.',
  lessons: [
    {
      id: 'inglesa', title: 'Abertura Inglesa', kind: 'aula', piece: 'wB',
      steps: [
        theory('Quem usa', 'Abertura das **brancas**: **1. c4** controla **d5** sem ocupar o centro. Aqui as pretas **copiam**.', ING.after(1), { marks: { hl: ['d5'] }, arrows: [['c4', 'd5']] }),
        ING.show('A sequência', 'Antes de cada lance, digam qual casa central ele influencia.'),
        theory('Planos', '**Brancas**: torre em **b1**, **a3** e **b4**, ganhando espaço na ala da dama. **Pretas**: o mesmo do outro lado (**Tb8**, **a6** e **b5**).', ING.after(14), { arrows: [['a1', 'b1'], ['a2', 'a3'], ['b2', 'b4']] }),
        theory('Siciliana ao contrário', 'Se as pretas jogarem **1… e5**, é uma **Siciliana com as cores trocadas**: as brancas jogam a Siciliana com **um lance a mais**.', 'rnbqkbnr/pppp1ppp/8/4p3/2P5/8/PP1PPPPP/RNBQKBNR w KQkq - 0 2', { arrows: [['c4', 'd5'], ['e5', 'd4']] }),
        ask('Quem escolhe a Abertura Inglesa?', ['As brancas', 'As pretas', 'Os dois lados'], 0, 'Quem joga 1. c4?'),
        ask('O que distingue 1. c4 de 1. e4?', ['Controla o centro pelo lado', 'Ataca o rei', 'Perde um tempo'], 0, 'Onde está o peão?'),
        ING.next(0, 'Um peão de flanco controla d5.'),
        ING.next(4, 'Abre a casa do bispo.'),
        ING.next(6, 'A grande diagonal.'),
        ING.next(10, 'Segurança do rei.'),
        ask('Qual casa o bispo de g2 mira na ala da dama, quando o cavalo de f3 sai?', ['c6, o cavalo (e atrás dele, b7)', 'a6', 'c8'], 0, 'Sigam a diagonal: qual peça está no caminho?', { board: { fen: ING.after(14) } }),
        ask('Desafio: qual plano das brancas usa a ala da dama?', ['Torre em b1 e avanço b4', 'h4 e h5', 'Trocar as damas'], 0, 'Olhem as setas do plano.'),
      ],
    },
  ],
};

export const italiana = {
  id: 'italiana',
  title: 'Abertura Italiana',
  piece: 'wB',
  color: '#8a5a00',
  story: 'Desenvolvimento clássico.',
  goal: 'Saber que a Italiana é das brancas, executar a sequência dos dois lados e planejar o meio-jogo.',
  lessons: [
    {
      id: 'italiana', title: 'Abertura Italiana', kind: 'aula', piece: 'wB',
      steps: [
        theory('Quem usa', 'A Italiana é uma abertura das **brancas**: o bispo vai a **c4** e mira **f7**, a casa mais fraca das pretas no começo. As pretas **copiam**: bispo em **c5**, mirando **f2**.', ITA.after(6), { arrows: [['c4', 'f7'], ['c5', 'f2']] }),
        ITA.show('A sequência', 'Digam o motivo de cada lance antes de vê-lo.'),
        theory('As cravadas', 'Com **Bg5**, o cavalo de f6 fica **cravado**: se ele sair, a dama de d8 é atacada. As pretas fazem o mesmo com **Bg4**.', ITA.after(12), { arrows: [['g5', 'd8'], ['g4', 'd1']] }),
        theory('Planos', '**Brancas**: **h3** para perguntar ao bispo de g4, depois **c3** e **d4** para ganhar o centro. **Pretas**: **h6** contra o bispo de g5 e o cavalo em **d4**.', ITA.after(14), { arrows: [['h2', 'h3'], ['c2', 'c3'], ['d3', 'd4']] }),
        demo('Plano das pretas: Cd4', 'O cavalo de f3 está **cravado**. As pretas o atacam **mais uma vez**.', ITA.after(14).replace(' w ', ' b '), [
          { move: 'c6d4', text: '**Cd4**: agora o cavalo de f3 é atacado **duas vezes** (cavalo e bispo) e não pode sair, por causa da dama.', marks: { danger: ['f3'], ring: ['d1'] }, arrows: [['d4', 'f3'], ['g4', 'f3']] },
        ]),
        demo('Cuidado: 4. Cg5', 'E se as pretas **não copiarem** o bispo?', 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3', [
          { move: 'g8f6', text: '**3… Cf6**, em vez de Bc5.', arrows: [['g8', 'f6']] },
          { move: 'f3g5', text: '**4. Cg5**: **dois atacantes em f7**!', marks: { danger: ['f7'] }, arrows: [['g5', 'f7'], ['c4', 'f7']] },
          { move: 'd7d5', text: 'Resposta: **4… d5**, fechando a diagonal do bispo.', arrows: [['d7', 'd5']] },
        ]),
        demo('Copiar sempre funciona?', 'Copiar é **treino**. Na partida, **olhe a ameaça** antes.', START, [
          { move: 'e2e4', text: '1. e4' }, { move: 'e7e5', text: '1… e5' }, { move: 'g1f3', text: '2. Cf3' }, { move: 'g8f6', text: '2… Cf6: as pretas copiam.' },
          { move: 'f3e5', text: '**3. Cxe5**: as brancas capturam o peão.', arrows: [['f3', 'e5']] },
          { move: 'f6e4', text: '**3… Cxe4?** As pretas copiam de novo…', arrows: [['f6', 'e4']] },
          { move: 'd1e2', text: '**4. De2!** A dama ataca o cavalo de e4, e o **rei** está atrás, na mesma coluna.', marks: { ring: ['e8'] }, arrows: [['e2', 'e4']] },
          { move: 'e4f6', text: '4… Cf6?? O cavalo sai e abre a coluna e.' },
          { move: 'e5c6', text: '**5. Cc6+**: **xeque descoberto** da dama, e o cavalo ataca a **dama de d8**. As pretas perdem a dama.', marks: { danger: ['e8', 'd8'] }, arrows: [['e2', 'e8'], ['c6', 'd8']] },
        ]),
        ask('Quem escolhe a Abertura Italiana?', ['As brancas', 'As pretas', 'Os dois lados'], 0, 'Quem joga Bc4 primeiro?'),
        ask('Que casa o bispo de c4 mira?', ['f7', 'h7', 'a7'], 0, 'O ponto fraco.'),
        ITA.next(0, 'Centro.'),
        ITA.next(2, 'Ataca e5.'),
        ITA.next(4, 'O bispo que dá nome.'),
        ITA.next(10, 'Crava o cavalo de f6.'),
        ask('Depois de Bg5, por que o cavalo de f6 não deve sair?', ['A dama de d8 ficaria atacada', 'O rei ficaria em xeque', 'O peão de e5 cairia'], 0, 'Sigam a diagonal do bispo.', { board: { fen: ITA.after(11), arrows: [['g5', 'd8']] } }),
        ask('Contra 4. Cg5 (depois de 3… Cf6), qual resposta é usual?', ['4… d5', '4… h6', '4… a6'], 0, 'Feche a diagonal do bispo.'),
        ask('Desafio: por que a Italiana é boa para aprender princípios?', ['Todos os lances seguem centro, desenvolvimento e rei', 'Porque ganha rápido', 'Porque não tem teoria'], 0, 'Revisem a sequência.'),
      ],
    },
  ],
};

export const siciliana = {
  id: 'siciliana',
  title: 'Defesa Siciliana',
  piece: 'bP',
  color: '#8a1f3d',
  story: 'Desequilíbrio desde o início.',
  goal: 'Saber que a Siciliana é das pretas, executar a sequência e comparar os planos.',
  lessons: [
    {
      id: 'siciliana', title: 'Defesa Siciliana', kind: 'aula', piece: 'bP',
      steps: [
        theory('Quem usa', 'A Siciliana é uma **defesa das pretas**: contra **1. e4**, elas jogam **1… c5** e **não copiam**. Daí em diante, as **pretas copiam** o desenvolvimento das brancas.', SIC.after(2), { marks: { hl: ['d4'] }, arrows: [['c5', 'd4']], orientation: 'b' }),
        SIC.show('A sequência', 'O tabuleiro está do lado das pretas, que escolheram a Siciliana.'),
        theory('A estrutura', 'Os dois lados colocaram o bispo na grande diagonal (**fianqueto**). As pretas controlam **d4** com o peão de c5 e o bispo de g7; as brancas têm o peão em **e4**.', SIC.after(14), { marks: { ring: ['c5', 'g7', 'e4'] }, arrows: [['g7', 'd4'], ['c5', 'd4']], orientation: 'b' }),
        theory('Planos', '**Pretas**: torre em **b8** e avanço **b5** e **b4** na ala da dama. **Brancas**: ataque na ala do rei com **f4** e **f5**.', SIC.after(14), { arrows: [['a8', 'b8'], ['b7', 'b5'], ['f2', 'f4']], orientation: 'b' }),
        demo('Fechada × Aberta', 'A Siciliana tem dois caminhos: **fechada** (a do programa) e **aberta**.', SIC.after(14), [
          { text: '**Fechada**: as brancas **não abrem** o centro; atacam depois com **f4**.', arrows: [['f2', 'f4']], marks: { ring: ['e4', 'c5'] } },
          { fen: SIC.after(2), text: '**Aberta**: depois de 1. e4 c5, as brancas querem **abrir** o centro.' },
          { move: 'g1f3', text: '2. Cf3' }, { move: 'd7d6', text: '2… d6' },
          { move: 'd2d4', text: '**3. d4**: as brancas abrem o centro.', arrows: [['d2', 'd4']] },
          { move: 'c5d4', text: '**3… cxd4**: as pretas trocam o peão **c** pelo peão **d**.', arrows: [['c5', 'd4']] },
          { move: 'f3d4', text: '**4. Cxd4**: as pretas ficam com **mais peões no centro** (d e e), e o jogo fica **rápido**.', marks: { ring: ['d6', 'e7'] }, arrows: [['f3', 'd4']] },
        ], { orientation: 'b' }),
        ask('A Siciliana é uma defesa de que lado?', ['Das pretas', 'Das brancas', 'Dos dois'], 0, 'Quem joga c5?'),
        yesNo('Depois de 1. e4 c5, a posição é simétrica?', false, 'Comparem os peões.', { board: { fen: SIC.after(2), orientation: 'b' } }),
        SIC.next(1, 'Luta por d4 pelo lado.'),
        SIC.next(5, 'Abre a casa do bispo.'),
        SIC.next(7, 'A grande diagonal.'),
        SIC.next(13, 'Prepara o roque.'),
        ask('Para que as brancas colocam o cavalo em e2?', ['Para deixar o peão f avançar', 'Para atacar o rei', 'Para proteger a dama'], 0, 'Olhem o peão de f2.', { board: { fen: SIC.after(11) } }),
        ask('Desafio: por que muitos jogadores escolhem a Siciliana para jogar de pretas?', ['A posição desequilibrada dá chances para os dois lados', 'Ela empata sempre', 'Evita o meio-jogo'], 0, 'Posições diferentes, planos diferentes.'),
      ],
    },
  ],
};
