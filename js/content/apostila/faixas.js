// Adaptação por faixa etária: um texto por tipo de conteúdo e idade.
export const FAIXAS = [
  ['ano2', '7 e 8 anos', 'Simples, com desafios básicos'],
  ['ano3', '9 a 11 anos', 'Raciocínio lógico e justificativa'],
  ['em', '12 a 17 anos', 'Técnica e estratégica'],
];
const FAMILIA = {
  cores: 'tabuleiro', linhas: 'tabuleiro', enderecos: 'tabuleiro',
  valor: 'peca', peao: 'peca', torre: 'peca', bispo: 'peca', dama: 'peca', cavalo: 'peca', rei: 'peca',
  xeque: 'rei', mate: 'rei', afogamento: 'rei', empates: 'rei',
  pastor: 'mates', escadinha: 'mates', mdama: 'mates', mtorre: 'mates',
  roque: 'regra', promocao: 'regra', enpassant: 'regra', notacao: 'regra',
  abertura: 'abertura', inglesa: 'abertura', italiana: 'abertura', siciliana: 'abertura',
  taticas: 'tatica', descoberto: 'tatica', duplo: 'tatica', fpeoes: 'final', ftorres: 'final',
  material: 'peca', centro: 'abertura', mate1: 'tatica', mate2: 'tatica', relogio: 'relogio', historia: 'historia',
};
export const familiaDe = skill => FAMILIA[skill];

export const ADAPTA = {
  tabuleiro: {
    ano1: 'Use o chão da sala como tabuleiro, com fita. A criança anda pelas linhas, conta em voz alta e pinta. Uma informação por vez, com muita repetição.',
    ano2: 'Além de reconhecer, peça que expliquem com uma frase. Proponha desafios curtos: achar três casas da mesma cor, completar uma linha.',
    ano3: 'Peça que descubram o padrão antes de ouvi-lo: “o que acontece com a cor quando ando de lado? E pelo canto?”. Cobre a justificativa.',
    ano5: 'Trabalhe sem olhar o tabuleiro: de que cor é f6? Ela está na mesma diagonal que c3? Mostre que enxergar isso acelera o cálculo.',
    em: 'Apresente como sistema de coordenadas e treine visualização: cor de uma casa pela soma da coluna e da fileira, linhas em comum entre duas casas.',
  },
  peca: {
    ano1: 'Dê personalidade à peça e faça a criança andar como ela. Depois, poucas peças no tabuleiro e metas concretas, como pegar feijões.',
    ano2: 'Regra curta e jogo rápido em dupla. Desafio básico: chegar a uma casa no menor número de lances.',
    ano3: 'Compare peças: quantas casas cada uma alcança, por quê, e o que muda no centro e no canto. Peça duas soluções para o mesmo problema.',
    ano5: 'Introduza a ideia de peça ativa e peça passiva e o valor nas trocas. Peça que avaliem se uma captura vale a pena.',
    em: 'Vá direto à regra e aos casos-limite. Discuta atividade, mobilidade e trocas com base em contagem e exemplos.',
  },
  rei: {
    ano1: 'Conte como uma história: o rei precisa de proteção. Use gestos para cada ideia e posições com pouquíssimas peças.',
    ano2: 'Trabalhe com cartões: a turma classifica a situação e justifica em uma frase. Desafio básico: salvar o rei em um lance.',
    ano3: 'Exija prova: a turma lista todas as possibilidades e elimina uma por uma. É um ótimo exercício de raciocínio lógico.',
    ano5: 'Peça que construam posições e expliquem por que são o que dizem ser. Discuta decisões: qual defesa é melhor e por quê.',
    em: 'Use a definição exata e casos-limite. Peça a verificação completa, lance a lance, e a consequência da decisão na partida.',
  },
  mates: {
    ano1: 'Só com peças grandes, no chão, e sempre com o professor conduzindo.',
    ano2: 'Ensine um passo por vez e repita muito. Comece perto do final e vá recuando. Desafio básico: o mate em um lance.',
    ano3: 'Peça o motivo de cada lance e conte os lances até o mate. Compare dois caminhos e escolha o mais seguro.',
    ano5: 'Trabalhe o plano: qual é o objetivo de cada fase? O que o defensor quer? Jogue contra resistência.',
    em: 'Treine a técnica com contagem de lances, defesa ativa e análise dos erros. Peça o plano por escrito.',
  },
  regra: {
    ano1: 'Mostre como uma mágica do jogo, com poucas peças, e repita várias vezes. Evite listar todas as condições de uma vez.',
    ano2: 'Use uma lista curta de conferência e cartões de “pode” e “não pode”.',
    ano3: 'Peça que descubram qual condição falhou em cada posição. Trabalhe exceções uma por uma.',
    ano5: 'Discuta quando vale a pena usar a regra, não só quando é permitida.',
    em: 'Trabalhe o texto da regra, os casos-limite e a aplicação em partidas reais, com registro.',
  },
  abertura: {
    ano1: 'Limite-se a tirar as peças para brincar e guardar o rei.',
    ano2: 'Conte um motivo curto para cada lance e repita em dupla. Três ideias: centro, peças para fora, rei seguro.',
    ano3: 'Peça o motivo de cada lance antes de jogá-lo e compare com outras opções.',
    ano5: 'Compare planos: o que cada lado quer depois da abertura?',
    em: 'Estude estrutura de peões, casas e planos típicos. Peça uma partida completa, anotada, a partir da posição final.',
  },
  tatica: {
    ano1: 'Só a ideia de atacar duas coisas ao mesmo tempo, com brinquedos.',
    ano2: 'Um ataque simples por posição, com resposta em um lance.',
    ano3: 'Peça que encontrem o tema e expliquem por que funciona. Poucas peças.',
    ano5: 'Ensine a procurar com método e a verificar a resposta do adversário. Mostre que a tática nasce de peças mal colocadas.',
    em: 'Exija cálculo completo sem mover peças: lances candidatos, resposta, avaliação. Use partidas reais.',
  },
  final: {
    ano1: 'Só a corrida de peões até o fim do tabuleiro.',
    ano2: 'Corrida de peões com rei ajudando.',
    ano3: 'Contagem de lances e quem chega primeiro.',
    ano5: 'Rei ativo e oposição em posições simples.',
    em: 'Trabalhe posições teóricas com contagem exata, jogando com as duas cores e registrando o resultado esperado.',
  },
  historia: {
    ano1: 'Vídeo e curiosidades das peças: quem é quem no reino. O vocabulário em outras línguas só falado, como brincadeira.',
    ano2: 'Vídeo, curiosidades e o nome das peças em inglês, repetido em voz alta.',
    ano3: 'Peça que recontem a lenda do trigo e liguem cada peça ao que ela representa.',
    ano5: 'Discuta a lenda do trigo (os grãos dobram a cada casa) e compare os nomes em português, inglês e espanhol.',
    em: 'Relacione a origem do xadrez com a história da Índia, da Pérsia e da Europa e pesquise as variações (xiangqi e shogi).',
  },
  relogio: {
    ano1: 'Ainda não use o relógio: a turma joga sem tempo.',
    ano2: 'Só mostre o aparelho e o gesto “jogou, apertou”, sem contar o tempo.',
    ano3: 'Treine o aperto com a mesma mão em partidas curtas, com bastante tempo, sem cobrar derrota pelo tempo.',
    ano5: 'Use 10 minutos para cada um e cobre as regras: lado do relógio, quem começa, mão certa e tempo zerado.',
    em: 'Jogue como em torneio: 10 minutos ou menos, regras completas e o professor como árbitro.',
  },
};
