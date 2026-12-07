// Biblioteca "Aprenda a Jogar": do zero até a primeira partida completa e além.
// Ordem da apostila oficial (as peças uma a uma; a promoção logo depois do xeque).
import { PARTE1 } from './parte1.js';
import { PARTE2 } from './parte2.js';
import { PARTE3 } from './parte3.js';

export const PARTES = [
  { id: 'comecando', titulo: 'Começando', texto: 'A história do jogo, o tabuleiro, as peças e como cada uma se move e captura.', licoes: PARTE1 },
  { id: 'regras', titulo: 'As regras do jogo', texto: 'O objetivo da partida e as regras especiais: com elas você já joga uma partida completa.', licoes: PARTE2 },
  { id: 'jogando-melhor', titulo: 'Jogando melhor', texto: 'Abertura, táticas, estratégia e finais: os primeiros passos para jogar bem.', licoes: PARTE3 },
];

/** Todas as lições numa sequência só, com número e parte. */
export const LICOES = PARTES.flatMap(parte => parte.licoes.map(l => ({ ...l, parte })))
  .map((l, i) => ({ ...l, n: i + 1 }));

export const licaoPorId = id => LICOES.find(l => l.id === id) ?? null;

/** Ids de tudo o que o aluno pode concluir numa lição (cada pergunta do quiz conta). */
export { itensDaLicao, PRATICA } from './blocos.js';
