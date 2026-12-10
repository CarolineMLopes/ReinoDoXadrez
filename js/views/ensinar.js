// Aprenda a Ensinar: biblioteca para quem sabe jogar, mas ainda não sabe ensinar.
// #/ensinar mostra as lições por parte, com o progresso; #/ensinar/:licao abre uma lição.
import { criarBiblioteca } from './biblioteca.js';
import { PARTES, LICOES, licaoPorId, itensDaLicao } from '../content/ensinar/index.js';
import { licaoEnsinarLiberada } from '../core/planos.js';

const BIB = criarBiblioteca({
  rota: 'ensinar', nome: 'Aprenda a Ensinar', chave: 'ensinar-v1',
  PARTES, LICOES, licaoPorId, itensDaLicao,
  itens: 'exercícios',
  // no Gratuito e no Essencial, só a introdução (Parte 1); o curso completo é do plano Completo
  liberada: licaoEnsinarLiberada, plano: 'essencial',
  hero: {
    eyebrow: 'Formação do professor',
    titulo: ['Aprenda a ', 'ensinar'],
    texto: 'Para quem sabe jogar, mas ainda não sabe ensinar: como preparar e conduzir uma aula, apresentar cada conteúdo, organizar a turma, adaptar para cada idade e nível, perceber as dificuldades e avaliar. Tudo na ordem da apostila.',
    pecas: ['wK', 'wQ', 'wP', 'bP', 'bP'],
    extra: ['#/', 'book', 'Ver as aulas'],
  },
  passos: [
    ['Leia', 'O que fazer em sala, passo a passo, com exemplos.'],
    ['Use as frases', 'Frases prontas para a turma e o que evitar.'],
    ['Ensaie', 'Demonstrações no tabuleiro, como você vai mostrar à turma.'],
    ['Resolva situações', 'Casos de sala de aula para decidir o que fazer.'],
  ],
});

export const ensinarView = BIB.indice;
export const ensinarLicaoView = BIB.licao;
