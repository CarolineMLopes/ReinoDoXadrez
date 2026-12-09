// Parte "Complementar" da aba Apostila: o texto de estudo das aulas complementares
// (coordenadas, história do xadrez, centro, mates em 1 e 2, táticas, aberturas, final de peões e relógio), no mesmo formato da apostila.
// O conteúdo vem da base de estudo do professor (js/content/apostila/avancado.js e novos.js).
import { AVANCADO } from './apostila/avancado.js';
import { NOVOS } from './apostila/novos.js';

const BASE = { ...AVANCADO, ...NOVOS };

// [id da seção, título, conteúdo na base, aula]
const TEMAS = [
  ['coordenadas', 'Coordenadas do tabuleiro', 'coordenadas', 'e2-coordenadas'],
  ['historia', 'História do xadrez', 'historia', 'e2-historia'],
  ['centro', 'A importância do centro', 'centro', 'e2-centro'],
  ['mate1', 'Tática: mate em 1', 'mate1', 'e2-mate1'],
  ['mate2', 'Tática: mate em 2', 'mate2', 'e2-mate2'],
  ['taticas', 'Garfo, espeto e cravada', 'taticas', 'e2-taticas'],
  ['ruylopes', 'Abertura Ruy Lopes', 'abertura', 'e1-abertura'],
  ['inglesa', 'Abertura Inglesa', 'inglesa', 'e2-inglesa'],
  ['italiana', 'Abertura Italiana', 'italiana', 'e2-italiana'],
  ['siciliana', 'Abertura Siciliana', 'siciliana', 'e2-siciliana'],
  ['fpeoes', 'Final de peões', 'fpeoes', 'e2-final-peoes'],
  ['relogio', 'O relógio de xadrez', 'relogio', 'e2-relogio'],
];

const lista = (titulo, items) => (items?.length ? [{ k: 'h4', text: titulo }, { k: 'ul', items }] : []);

function secao([id, titulo, tema]) {
  const c = BASE[tema];
  return {
    id, titulo, blocos: [
      ...c.intro.map(text => ({ k: 'p', text })),
      c.why && { k: 'p', text: `**Por que é importante:** ${c.why}` },
      ...lista('O que ensinar', c.concepts.map(([nome, texto]) => `**${nome}:** ${texto}`)),
      ...lista('Regras e princípios', c.rules),
      ...lista('Cuidados', c.exceptions),
      ...(c.examples?.length ? [{ k: 'h4', text: 'Exemplos' }, ...c.examples.map(e => ({
        k: 'dia', fen: e.fen, legenda: `${e.t}: ${e.p}`, arrows: e.arrows, ring: e.ring, shade: e.hl,
      }))] : []),
      ...lista('Para saber mais', c.more),
      ...lista('Resumo', c.summary),
    ].filter(Boolean),
  };
}

export const SECOES_COMPLEMENTAR = TEMAS.map(secao);

/** Seção da parte Complementar de cada aula complementar (botão "Material"). */
export const SECAO_COMPLEMENTAR = Object.fromEntries(TEMAS.map(([id, , , aula]) => [aula, id]));
