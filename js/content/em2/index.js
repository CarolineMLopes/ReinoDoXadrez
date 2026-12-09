// Intermediários: movimentos especiais, empates, notação, vantagem material, centro,
// tática (mate em 1 e em 2), ganho de material, abertura e final de peões.
import { roque, abertura, empates, enpassant, notacao } from '../em1/index.js';
import { taticas as baseTaticas } from './taticas.js';
import { finalPeoes } from './finais.js';
import { material, centro, tatica } from './novos.js';
import { relogio } from './relogio.js';
import { coordenadas } from './coordenadas.js';
import { historia } from './historia.js';

const especiais = {
  id: 'especiais',
  title: 'Movimentos especiais',
  piece: 'wK',
  color: '#6a3fa5',
  story: 'Roque, en passant e promoção.',
  goal: 'Executar os três movimentos especiais e saber quando cada um é permitido.',
  lessons: [...roque.lessons, ...enpassant.lessons],
};

const SOLTAS = { type: 'theory', title: 'Peças soltas', text: 'Antes de qualquer tática, procure **peças sem defesa** e peças **na mesma linha** do rei ou da dama. São elas que se perdem.', board: { fen: '4k3/8/2n5/8/8/8/8/R3K3 w - - 0 1', mode: 'match', marks: { ring: ['c6'] } } };
const taticas = {
  ...baseTaticas,
  title: 'Garfo, espeto e cravada',
  story: 'Táticas para ganhar material (complementar).',
  goal: 'Ganhar material com garfos, espetos e cravadas.',
  lessons: baseTaticas.lessons.map((l, i) => (i ? l : { ...l, title: 'Garfo, espeto e cravada', steps: [SOLTAS, ...l.steps] })),
};

export const modules = [especiais, empates, notacao, material, centro, tatica, taticas, abertura, finalPeoes, relogio, coordenadas, historia];
