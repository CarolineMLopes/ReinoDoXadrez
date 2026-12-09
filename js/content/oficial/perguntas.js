// Perguntas das aulas dos Iniciantes, escritas pela professora (08/12/2026).
// Uma fonte só: viram as perguntas da projeção (licoes.js) e as "Perguntas para a turma" do plano (aulas.js).
// Cada pergunta: [pergunta, resposta certa, [alternativas erradas], dica, extras].
// Resposta Sim/Não: [pergunta, true | false, explicação, extras] (vira pergunta de Sim ou Não).
// extras.desde2: não aparece quando o professor escolheu o 1º ano na aba Aulas
// (o nome das casas é reforçado do 2º ano em diante).
import { ask, yesNo } from '../ano2/passos.js';

export const PERGUNTAS = {
  'e1-tabuleiro': [
    ['Quantas casas tem o tabuleiro de xadrez?', '64 casas', ['32 casas', '100 casas'], 'Conte 8 × 8.'],
    ['Como eu sei que o tabuleiro está do lado certo?', 'A última casa do lado direito tem que ser branca', ['A última casa do lado direito tem que ser preta', 'A primeira casa da esquerda tem que ser branca'], 'Olhe o canto da direita.'],
    ['Como identificar o nome da casa no tabuleiro?', 'Juntando a vertical (a até h) com a horizontal (1 até 8)', ['Contando as casas de 1 até 64', 'Pela cor da casa'], 'Primeiro a letra, depois o número.', { desde2: true }],
    ['O tabuleiro de xadrez tem quantas partes?', '3 partes', ['2 partes', '4 partes'], 'Lembrem das linhas do tabuleiro.'],
    ['Quais são as 3 partes do tabuleiro?', 'Vertical, horizontal e diagonal', ['Frente, meio e fundo', 'Casas brancas, casas pretas e bordas'], 'Pra cima, para os lados e o “X”.'],
    ['Em que fileiras se posicionam as peças brancas?', 'Fileiras 1 e 2', ['Fileiras 7 e 8', 'Fileiras 4 e 5'], 'Do lado de quem joga com as brancas.'],
    ['Em que fileiras se posicionam as peças pretas?', 'Fileiras 7 e 8', ['Fileiras 1 e 2', 'Fileiras 4 e 5'], 'Do outro lado do tabuleiro.'],
    ['Qual é a sequência para montar o tabuleiro, sabendo que os peões ficam à frente?', 'Torres, cavalos, bispos, dama e rei', ['Torres, bispos, cavalos, rei e dama', 'Cavalos, torres, bispos, dama e rei'], 'Comece pelas pontas.'],
  ],
  'e1-peao': [
    ['Quantos peões cada jogador tem?', '8 peões para cada', ['4 peões para cada', '16 peões para cada'], 'Um em cada coluna.'],
    ['Onde ficam posicionados os peões das brancas?', 'Na fileira 2', ['Na fileira 1', 'Na fileira 7'], 'Na frente das outras peças.'],
    ['Onde ficam posicionados os peões das pretas?', 'Na fileira 7', ['Na fileira 8', 'Na fileira 2'], 'Na frente das outras peças pretas.'],
    ['Quanto vale o peão?', 'Vale 1', ['Vale 3', 'Vale 5'], 'É a peça que vale menos.'],
    ['O peão anda em que sentido do tabuleiro?', 'Na vertical, para frente', ['Na diagonal', 'Na horizontal, para os lados'], 'Como um soldado marchando.'],
    ['Quantas casas o peão anda?', 'Uma casa por vez', ['Quantas casas quiser', 'Duas casas por vez'], 'Devagar e sempre.'],
    ['Se o peão estiver na casa inicial, ele pode andar quantas casas?', 'Pode andar 2 casas', ['Só 1 casa', '3 casas'], 'Só na primeira vez que ele anda.'],
    ['Depois que o peão anda as 2 casas, ele anda quantas casas por vez?', 'Apenas 1 casa', ['2 casas', 'Quantas quiser'], 'As duas casas são só na saída.'],
    ['O peão captura em que sentido do tabuleiro?', 'Na diagonal, para frente', ['Na vertical, para frente', 'Para trás'], 'É diferente de como ele anda.'],
    ['O peão pode voltar para trás?', false, 'O peão nunca volta.'],
    ['O peão pode pular outra peça?', false, 'O peão não pula ninguém.'],
    ['Quando um peão está na frente de outra peça, ele está…', 'Travado: não pode andar', ['Livre para pular a peça', 'Capturando a peça'], 'Cara a cara, ninguém passa.'],
    ['Quando o peão está travado, ele só pode andar se for para…', 'Capturar na diagonal, para frente', ['Andar para trás', 'Pular a peça da frente'], 'Só a captura liberta o peão.'],
    ['O peão deve fazer uma escolha. Qual é?', 'Andar ou capturar', ['Andar ou pular', 'Capturar ou voltar'], 'Nunca as duas coisas juntas.'],
    ['Na Guerra dos Peões, quem vence?', 'Quem capturar todos os peões primeiro, ou fizer mais pontos', ['Quem jogar primeiro', 'Quem chegar primeiro ao meio do tabuleiro'], 'Contem os peões.'],
    ['Se os dois jogadores tiverem os mesmos pontos, o que acontece com a partida?', 'Empate', ['Vencem as brancas', 'Vence quem jogou por último'], 'Ninguém fez mais pontos.'],
    ['Na Guerra dos Peões, o que acontece com o peão que chega na última casa?', 'Ele vale +1 ponto na contagem de pontos', ['Ele volta para o começo', 'Ele sai do tabuleiro'], 'É um bônus.'],
  ],
  'e1-ptorre': [
    ['Quantas torres existem no jogo?', '2 torres para cada jogador', ['1 torre para cada jogador', '4 torres para cada jogador'], 'Uma em cada ponta.'],
    ['A torre vale quantos pontos?', '5 pontos', ['3 pontos', '10 pontos'], 'Vale mais que o bispo e o cavalo.'],
    ['Onde eu posiciono as torres no tabuleiro?', 'Nas pontas do tabuleiro', ['No meio do tabuleiro', 'Ao lado do rei'], 'Parecem os castelos dos cantos.'],
    ['A torre anda em que sentido do tabuleiro?', 'Vertical e horizontal', ['Diagonal', 'Em “L”'], 'Lembrem da cruz.'],
    ['A torre pode andar quantas casas?', 'Quantas casas ela quiser ou puder', ['Uma casa por vez', 'Só duas casas'], 'Até encontrar uma peça.'],
    ['A torre captura de que maneira?', 'Do jeito que anda (vertical e horizontal)', ['Na diagonal', 'Pulando a peça'], 'Igual ao jeito de andar.'],
    ['A torre pode voltar para trás?', true, 'Ela anda para frente e para trás.'],
    ['A torre pode pular peça?', false, 'Só o cavalo pula.'],
  ],
  'e1-bispo': [
    ['Quantos bispos existem no jogo?', '2 bispos para cada jogador', ['1 bispo para cada jogador', '4 bispos para cada jogador'], 'Um de cada cor.'],
    ['O bispo vale quantos pontos?', '3 pontos', ['5 pontos', '1 ponto'], 'O mesmo que o cavalo.'],
    ['Onde eu posiciono os bispos no tabuleiro?', 'Na terceira casa, a partir da ponta do tabuleiro', ['Nas pontas do tabuleiro', 'Na frente dos peões'], 'Torre, cavalo, bispo.'],
    ['O bispo anda em que sentido do tabuleiro?', 'Diagonal', ['Vertical e horizontal', 'Em “L”'], 'Lembrem do X.'],
    ['Existem 2 bispos. Qual a cor da casa dos bispos?', 'Um bispo de casa branca e um bispo de casa preta', ['Os dois de casa branca', 'Os dois de casa preta'], 'Eles nunca trocam de cor.'],
    ['O bispo pode andar quantas casas?', 'Quantas casas ele quiser ou puder', ['Uma casa por vez', 'Só duas casas'], 'Até encontrar uma peça.'],
    ['O bispo captura de que maneira?', 'Do jeito que anda (na diagonal da cor a que ele pertence)', ['Em linha reta', 'Pulando a peça'], 'Igual ao jeito de andar.'],
    ['O bispo pode voltar para trás?', true, 'Ele anda para frente e para trás na diagonal.'],
    ['O bispo pode pular peça?', false, 'Só o cavalo pula.'],
  ],
  'e1-pdama': [
    ['Quantas damas existem no jogo?', '1 para cada jogador', ['2 para cada jogador', '1 só no jogo todo'], 'Uma branca e uma preta.'],
    ['A dama vale quantos pontos?', '10 pontos', ['5 pontos', '3 pontos'], 'É a peça que vale mais.'],
    ['Onde eu posiciono a dama no tabuleiro?', 'No centro, na casa da mesma cor da peça', ['Na ponta do tabuleiro', 'Ao lado da torre'], 'Dama na casa da sua cor.'],
    ['A dama anda em que sentido do tabuleiro?', 'Vertical, horizontal e diagonal', ['Só na diagonal', 'Em “L”'], 'Lembrem da estrela.'],
    ['A dama pode andar quantas casas?', 'Quantas casas ela quiser ou puder', ['Uma casa por vez', 'Só duas casas'], 'Até encontrar uma peça.'],
    ['A dama captura de que maneira?', 'Do jeito que anda (vertical, horizontal e diagonal)', ['Só na diagonal', 'Pulando a peça'], 'Igual ao jeito de andar.'],
    ['A dama pode voltar para trás?', true, 'Ela anda para todos os lados.'],
    ['A dama pode pular peça?', false, 'Só o cavalo pula.'],
  ],
  'e1-cavalo': [
    ['Quantos cavalos existem no jogo?', '2 para cada jogador', ['1 para cada jogador', '4 para cada jogador'], 'Um de cada lado do rei e da dama.'],
    ['O cavalo vale quantos pontos?', '3 pontos', ['5 pontos', '10 pontos'], 'O mesmo que o bispo.'],
    ['Onde eu posiciono o cavalo no tabuleiro?', 'Na ponta, do lado da torre', ['No centro do tabuleiro', 'Ao lado do rei'], 'Torre, cavalo, bispo.'],
    ['O cavalo anda em que sentido do tabuleiro?', 'Em “L”', ['Na diagonal', 'Em linha reta'], 'Ca-Va-Lo!'],
    ['O cavalo pode andar quantas casas?', '3 casas: 2 retas e 1 vira', ['Uma casa por vez', 'Quantas casas quiser'], 'Uma sílaba por casa: Ca-Va-Lo.'],
    ['O cavalo tem quantos lados para andar?', '8 casas', ['4 casas', '2 casas'], 'O L vai para todos os lados.'],
    ['O cavalo captura de que maneira?', 'Na última casa em que ele cair', ['Em todas as casas que ele pula', 'Na diagonal'], 'Só a casa final conta.'],
    ['O cavalo pode capturar a peça que ele pula?', false, 'Ele só captura na casa onde cai.'],
    ['Quando o cavalo sai de uma casa branca, qual a cor da casa para onde ele vai?', 'Preta: sempre a cor oposta', ['Branca: sempre a mesma cor', 'Qualquer cor'], 'A cada pulo ele troca de cor.'],
    ['O cavalo pode voltar para trás?', true, 'O L vai para qualquer lado.'],
    ['O cavalo pode pular peça?', true, 'É a única peça que pula.'],
  ],
  'e1-rei': [
    ['Quantos reis existem no jogo?', '1 para cada jogador', ['2 para cada jogador', '1 só no jogo todo'], 'Um branco e um preto.'],
    ['O rei vale quantos pontos?', 'Infinito (não tem valor definido)', ['10 pontos', '1 ponto'], 'Sem ele não tem jogo.'],
    ['Onde eu posiciono o rei no tabuleiro?', 'Do lado da dama', ['Na ponta do tabuleiro', 'Ao lado do cavalo'], 'É a última peça a entrar.'],
    ['O rei anda em que sentido do tabuleiro?', 'Vertical, horizontal e diagonal', ['Só na vertical', 'Em “L”'], 'Todas as casas em volta dele.'],
    ['O rei pode andar quantas casas?', 'Uma casa por vez', ['Quantas casas quiser', 'Duas casas por vez'], 'Devagar e sempre.'],
    ['O rei captura de que maneira?', 'Do jeito que anda (vertical, horizontal e diagonal)', ['Pulando a peça', 'Quantas casas quiser'], 'Igual ao jeito de andar.'],
    ['O rei pode voltar para trás?', true, 'Ele anda para todos os lados, uma casa.'],
    ['O rei pode pular peça?', false, 'Só o cavalo pula.'],
    ['Qual a peça mais importante do jogo?', 'O rei', ['A dama', 'A torre'], 'Sem ele não tem partida.'],
    ['O rei pode ser capturado?', false, 'O rei nunca é capturado.'],
    ['O rei pode entrar na casa que está sob ataque?', false, 'Nunca: seria se colocar em perigo.'],
    ['O rei branco pode ficar do lado do rei preto?', false, 'Não, pois rei com rei não encosta.'],
  ],
  'e1-xeque': [
    ['O que é xeque?', 'É quando o rei está em perigo, ou seja, está sob ataque', ['É quando o rei foi capturado', 'É quando uma peça foi capturada'], 'O rei está sendo atacado.'],
    ['O que acontece quando estamos em xeque?', 'Somos obrigados a sair do xeque', ['Podemos esperar a próxima jogada', 'Perdemos a vez'], 'O rei não pode ficar em perigo.'],
    ['Quantas maneiras existem de sair do xeque?', '3 maneiras', ['2 maneiras', '1 maneira'], 'Fugir, cobrir…'],
    ['Quais são as 3 maneiras de sair do xeque?', 'Fugir, cobrir e capturar', ['Fugir, esperar e desistir', 'Cobrir, trocar e pular'], 'Apostila, p.3.'],
    ['Se eu não consigo sair do xeque, nem fugir, nem cobrir, nem capturar, o que significa?', 'Significa que estamos em xeque-mate', ['Significa empate', 'Continua sendo só xeque'], 'Não tem saída.'],
    ['O que é xeque-mate?', 'Fim de jogo: quem fez o xeque-mate ganha a partida', ['Um xeque comum', 'Um empate'], 'A partida termina na hora.'],
    ['Qual a diferença entre xeque e xeque-mate?', 'No xeque o rei ainda tem maneira de sair; no xeque-mate o rei não tem nenhuma', ['Não tem diferença', 'No xeque-mate o rei é capturado'], 'Pense nas 3 maneiras de sair.'],
  ],
  'e1-promocao': [
    ['O que acontece quando o peão atravessa o tabuleiro e chega na última casa?', 'Promoção do peão', ['Ele volta para o começo', 'Ele sai do tabuleiro'], 'Ele vira outra peça.'],
    ['Na promoção do peão, a gente pode trocar o peão por quais peças?', 'Dama, torre, cavalo e bispo', ['Qualquer peça, até o rei', 'Só pela dama'], 'Rei não.'],
    ['Posso ter mais de uma dama no tabuleiro?', true, 'Sim, usando a promoção do peão.'],
    ['É obrigatório trocar o peão quando ele chega na última casa?', true, 'Ele não pode continuar peão.'],
    ['Depois que fazemos a promoção do peão, podemos jogar de novo?', false, 'Não, é a vez do outro jogador.'],
    ['A torre de cabeça para baixo significa o quê?', 'Na sala de aula, é uma dama (em torneio oficial, vale torre)', ['Que a torre foi capturada', 'Que a torre não pode andar'], 'Combinado da sala de aula.'],
    ['Caso eu precise de uma peça, o que devo fazer?', 'Levantar a mão e chamar o professor', ['Pegar uma peça do jogo do colega', 'Deixar o peão na última casa'], 'Ninguém pega peça do jogo do colega.'],
  ],
};

/** Perguntas da projeção (telas de escolha) de uma aula. */
export function perguntasDaAula(id) {
  return (PERGUNTAS[id] ?? []).map(p => {
    if (typeof p[1] === 'boolean') { const [q, sim, dica, extra = {}] = p; return yesNo(q, sim, dica, extra); }
    const [q, certa, erradas, dica, extra = {}] = p;
    return ask(q, [certa, ...erradas], 0, dica, extra);
  });
}

/** Perguntas para a turma do plano de aula: [pergunta, resposta]. */
export function perguntasDoPlano(id) {
  return (PERGUNTAS[id] ?? []).map(p => {
    if (typeof p[1] === 'boolean') return [p[0], `${p[1] ? 'Sim' : 'Não'}. ${p[2]}`];
    return [p[0], p[1]];
  });
}
