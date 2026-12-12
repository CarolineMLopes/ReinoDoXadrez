// Aprenda a Ensinar: biblioteca para quem sabe jogar, mas ainda não sabe ensinar.
// #/ensinar mostra as lições por parte, com o progresso; #/ensinar/:licao abre uma lição;
// #/ensinar/:licao/cola é a cola de bolso para imprimir; #/ensinar/comprovante, o comprovante de conclusão.
import { criarBiblioteca } from './biblioteca.js';
import { PARTES, LICOES, licaoPorId, itensDaLicao } from '../content/ensinar/index.js';
import { licaoEnsinarLiberada } from '../core/planos.js';

const BIB = criarBiblioteca({
  rota: 'ensinar', nome: 'Aprenda a Ensinar', chave: 'ensinar-v1',
  PARTES, LICOES, licaoPorId, itensDaLicao,
  itens: 'exercícios',
  // no Gratuito, só a introdução (Parte 1); o curso completo é do plano Essencial
  liberada: licaoEnsinarLiberada, plano: 'essencial',
  extras: true,
  hero: {
    eyebrow: 'Formação do professor',
    titulo: ['Aprenda a ', 'ensinar'],
    texto: 'Para quem sabe jogar, mas ainda não sabe ensinar: como preparar e conduzir uma aula, apresentar cada conteúdo, organizar a turma, adaptar para cada idade e nível, perceber as dificuldades e avaliar. Tudo na ordem da apostila.',
    pecas: ['wK', 'wQ', 'wP', 'bP', 'bP'],
  },
  // o caminho curto para quem vai dar a primeira aula daqui a pouco
  trilha: {
    botao: 'Vou dar a minha primeira aula',
    titulo: 'Vou dar a minha primeira aula',
    texto: 'O caminho mais curto, na ordem: três lições, o plano da aula e a projeção. Dá para fazer em uma tarde.',
    passos: [
      { licao: 'comecar', texto: 'O material indispensável, a preparação e as 6 frases da conduta.' },
      { licao: 'turma', texto: 'A sala, o rodízio de duplas e a mão levantada para conferir o mate.' },
      { licao: 'aula', texto: 'Os 7 passos da aula, com um ensaio cronometrado.' },
      { href: '#/planos/e1-tabuleiro/1/50', icone: 'doc', rotulo: 'Plano de aula', titulo: 'Leia o plano da aula do tabuleiro', texto: 'Escolha a série e a duração da sua aula no próprio plano.' },
      { href: '#/aulas/e1-tabuleiro/projetar', icone: 'screen', rotulo: 'Projetar', titulo: 'Passe as telas da aula', texto: 'Ensaie a projeção antes de ir para a turma.' },
    ],
  },
  passos: [
    ['Leia', 'O que fazer em sala, passo a passo, com exemplos.'],
    ['Use as frases', 'Frases prontas para a turma e o que evitar.'],
    ['Ensaie', 'Demonstrações no tabuleiro, como você vai mostrar à turma.'],
    ['Resolva situações', 'Casos de sala de aula para decidir o que fazer.'],
  ],
  busca: {
    titulo: 'O que fazer quando…',
    texto: 'Descreva o que aconteceu na sala. A busca procura nas lições e nas situações de sala.',
    exemplos: ['aluno chorou', 'sobrou um aluno', 'turma agitada', 'discussão sobre regra', 'disse que deu mate', 'termina antes'],
    // raízes que também valem na busca (sem acento, minúsculas)
    sinonimos: { sobr: ['impar', 'sem dupla'], chor: ['chor', 'frustr', 'perde'], brig: ['discuss', 'grito'], bagun: ['agitad', 'convers'], barul: ['silenc', 'convers'], agita: ['agitad', 'sinal'], dica: ['individual'], cola: ['dica', 'individual'], atras: ['tempo', 'demor'], falto: ['falt'], tempo: ['demor'] },
  },
  glossario: {
    'en passant': 'Captura especial do peão: logo depois que o peão adversário avança duas casas e para ao lado do seu, você o captura como se ele tivesse andado uma.',
    roque: 'Lance do rei com a torre: o rei anda duas casas em direção à torre, e a torre passa para o outro lado dele.',
    afogamento: 'Empate: o lado que tem a vez não está em xeque e não tem nenhum lance legal.',
    cravada: 'Uma peça não pode (ou não deve) sair do lugar porque deixaria uma peça mais valiosa atacada atrás dela.',
    garfo: 'Uma peça ataca duas peças adversárias ao mesmo tempo.',
    espeto: 'Ataque a uma peça valiosa; quando ela sai, a peça que estava atrás é capturada.',
    oposição: 'Os dois reis frente a frente, com uma casa entre eles.',
    'Guerra dos Peões': 'O jogo que acompanha o curso: os 8 peões de cada lado e só a peça recém-ensinada. Vence quem capturar mais peões.',
    súmula: 'A folha em que os jogadores anotam os lances da partida.',
    FIDE: 'Federação Internacional de Xadrez. Publica as Leis do Xadrez, usadas nos torneios oficiais.',
    chaturanga: 'Jogo indiano, de por volta do século VI, que deu origem ao xadrez.',
    'lances candidatos': 'Os dois ou três lances possíveis que o jogador compara antes de escolher.',
    Buchholz: 'Critério de desempate: a soma dos pontos dos adversários que o jogador enfrentou.',
    suíço: 'Sistema de torneio com número fixo de rodadas, em que se enfrentam jogadores com pontos parecidos, sem repetir adversário.',
    promoção: 'Quando o peão chega à última fileira, ele vira dama, torre, bispo ou cavalo, no mesmo lance.',
  },
});

export const ensinarView = BIB.indice;
export const ensinarLicaoView = BIB.licao;
export const ensinarColaView = BIB.cola;
export const ensinarComprovanteView = BIB.comprovante;
