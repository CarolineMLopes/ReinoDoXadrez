// Aprenda a Jogar: biblioteca de lições para quem nunca jogou xadrez.
// #/aprenda mostra as lições por parte, com o progresso; #/aprenda/:licao abre uma lição.
import { criarBiblioteca } from './biblioteca.js';
import { PARTES, LICOES, licaoPorId, itensDaLicao } from '../content/aprenda/index.js';
import { licaoJogarLiberada } from '../core/planos.js';

const BIB = criarBiblioteca({
  rota: 'aprenda', nome: 'Aprenda a Jogar', chave: 'aprenda-v1',
  PARTES, LICOES, licaoPorId, itensDaLicao,
  // no Gratuito, só as partes Começando e As regras do jogo
  liberada: licaoJogarLiberada, plano: 'essencial',
  hero: {
    eyebrow: 'Biblioteca do Reino do Xadrez',
    titulo: ['Aprenda a ', 'jogar'],
    texto: 'Do zero até a partida completa: a história, o tabuleiro, as peças, as regras e os primeiros passos para jogar bem. Cada lição tem explicação, diagramas, tabuleiros para mexer, exercícios e desafios.',
    pecas: ['wP', 'wB', 'wK', 'wN', 'wR'],
    extra: ['#/tabuleiro', 'board', 'Tabuleiro livre'],
  },
  passos: [
    ['Leia', 'Explicações curtas, com diagramas e exemplos.'],
    ['Experimente', 'Mexa as peças nos tabuleiros interativos.'],
    ['Pratique', 'Exercícios de fixação para conferir o que aprendeu.'],
    ['Desafie-se', 'Desafios no tabuleiro, como numa partida.'],
  ],
});

export const aprendaView = BIB.indice;
export const licaoView = BIB.licao;
