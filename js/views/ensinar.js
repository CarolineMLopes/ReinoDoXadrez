// Aprenda a Ensinar: biblioteca para quem sabe jogar, mas ainda não sabe ensinar.
// #/ensinar mostra as lições por parte, com o progresso; #/ensinar/:licao abre uma lição;
// #/ensinar/:licao/cola é a cola de bolso para imprimir; #/ensinar/comprovante, o comprovante de conclusão.
import { criarBiblioteca } from './biblioteca.js';
import { PARTES, LICOES, licaoPorId, itensDaLicao } from '../content/ensinar/index.js';
import { licaoEnsinarLiberada } from '../core/planos.js';
import { GLOSSARIO } from '../components/leitura.js';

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
  glossario: GLOSSARIO,
});

export const ensinarView = BIB.indice;
export const ensinarLicaoView = BIB.licao;
export const ensinarColaView = BIB.cola;
export const ensinarComprovanteView = BIB.comprovante;
