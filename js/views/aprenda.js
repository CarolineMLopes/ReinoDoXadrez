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
  // cada lição aponta para a seção da apostila oficial que a explica (id da seção, título)
  projetar: true,
  apostila: {
    historia: ['historia', 'História do xadrez'], tabuleiro: ['tabuleiro', 'Material de ensino: o tabuleiro'],
    pecas: ['pecas', 'Peças'], movimento: ['pecas', 'Peças'], capturas: ['pecas', 'Peças'],
    xeque: ['xeque', 'Xeque e xeque-mate'], promocao: ['promocao', 'Promoção do peão'], roque: ['roque', 'Roque'],
    enpassant: ['enpassant', 'En passant'], empates: ['empates', 'Tipos de empate'], regras: ['conduta', 'Conduta do jogador'],
    abertura: ['centro', 'A importância do centro'], taticas: ['taticas', 'Garfo, espeto e cravada'],
    estrategia: ['vantagem', 'Vantagem no tabuleiro'], finais: ['fpeoes', 'Final de peões'],
  },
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
