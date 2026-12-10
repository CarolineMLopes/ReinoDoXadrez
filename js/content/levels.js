// Categorias do site. Iniciantes e Intermediários seguem a apostila "Aprendendo a jogar Xadrez –
// Básico para professores" (fonte oficial): Iniciantes = tabuleiro até promoção (p.2 a 4; a conduta, p.1–2,
// é leitura do professor); Intermediários = mates básicos até ganho de material (p.4 a 10).
// "Complementar" reúne os conteúdos a mais, com texto próprio na parte Complementar da aba Apostila.
// A revisão não é aula: fica em Atividades, onde o professor escolhe as matérias que quer revisar.
import { modulosEm1, modulosEm2 } from './oficial/licoes.js';
import { aulasEm1, aulasEm2 } from './oficial/aulas.js';
import { modules as extras } from './em2/index.js';
import { aulas as aulasExtras } from './em2/professor.js';
import { inglesa, italiana, siciliana } from './em2/aberturas.js';

const COMP_MODS = ['coordenadas', 'historia', 'centro', 'tatica', 'taticas', 'abertura', 'final-peoes', 'relogio'];
const COMP_AULAS = ['e2-coordenadas', 'e2-historia', 'e2-centro', 'e2-mate1', 'e2-mate2', 'e2-taticas', 'e1-abertura', 'e2-inglesa', 'e2-italiana', 'e2-siciliana', 'e2-final-peoes', 'e2-relogio'];
// Complementar dividido por nível: o professor vê o que combina com Iniciantes e com Intermediários.
// O relógio serve aos dois (aulas curriculares do 3º ano em diante).
const COMP_GRUPOS = [
  { title: 'Complementar para Iniciantes', aulas: ['e2-coordenadas', 'e2-historia', 'e2-centro', 'e2-mate1', 'e2-mate2', 'e1-abertura', 'e2-final-peoes', 'e2-relogio'] },
  { title: 'Complementar para Intermediários', aulas: ['e2-taticas', 'e2-inglesa', 'e2-italiana', 'e2-siciliana', 'e2-relogio'] },
];

// ages: público; band: linguagem e visual da projeção ('e' lúdico, 's' mais sóbrio)
// tips: orientações gerais, mostradas em todo plano de aula
export const levels = [
  {
    id: 'em1', title: 'Iniciantes', ages: 'todas as idades', band: 's', tone: 't', mascot: false, fonte: 'Conteúdo da apostila, p.2 a 4. Material de cada aula na aba Apostila.',
    resumo: 'Do tabuleiro até a promoção do peão.',
    modules: modulosEm1, aulas: aulasEm1,
    tips: [
      'Siga a ordem da apostila: peão, torre, bispo, dama, cavalo e rei. Ensine xeque e xeque-mate só depois de todas as peças.',
      'Na Guerra dos Peões, comece só com peões e acrescente apenas a peça recém-ensinada.',
      'Para os pequenos: frases curtas, uma regra por vez e perguntas respondidas em voz alta.',
      'A conduta do jogador (aba Apostila, p.1–2) é para o professor: aplique as seis frases aos poucos, nas próprias aulas.',
    ],
  },
  {
    id: 'em2', title: 'Intermediários', ages: 'todas as idades', band: 's', tone: 't', mascot: false, fonte: 'Conteúdo da apostila, p.4 a 10. Material de cada aula na aba Apostila.',
    resumo: 'Do mate escadinha até o ganho de material.',
    modules: modulosEm2, aulas: aulasEm2,
    tips: [
      'Nos mates, parta sempre das posições de referência da apostila (rei preto e4, rei branco e2).',
      'Confira cada condição das regras especiais em voz alta antes do lance.',
      'Na notação, comece pelas coordenadas e só depois passe à súmula completa.',
      'Antes de capturar, pergunte sempre: o que o adversário pode capturar de volta?',
      'Lembre que material não é tudo: atividade das peças e segurança do rei também contam.',
    ],
  },
  {
    id: 'comp', title: 'Complementar', ages: 'todas as idades', band: 's', tone: 't', mascot: false, complementar: true,
    fonte: 'Material de cada aula na aba Apostila, parte Complementar.',
    resumo: 'Coordenadas, história, centro, táticas, aberturas, final de peões e relógio.',
    grupos: COMP_GRUPOS,
    // as aberturas Inglesa, Italiana e Siciliana ficam logo depois da Abertura Ruy Lopes
    modules: extras.filter(m => COMP_MODS.includes(m.id)).flatMap(m => (m.id === 'abertura' ? [m, inglesa, italiana, siciliana] : [m])),
    aulas: COMP_AULAS.map(id => aulasExtras.find(a => a.id === id)).map(a => ({ ...a, complementar: true })),
    tips: [
      'Use estas aulas depois do conteúdo dos Iniciantes e Intermediários.',
      'Peça lances candidatos: dois ou três possíveis, e só depois a escolha.',
      'Analise sem mover as peças; só depois confira no tabuleiro.',
    ],
  },
];

/** Categorias em que se cria turma (as da apostila). */
export const categorias = levels.filter(l => !l.complementar);
/** Aulas complementares (parte Complementar da aba Apostila). */
export const complementares = levels.find(l => l.complementar).aulas;

/** Aulas da apostila numa sequência só (Iniciantes e depois Intermediários). */
const oficiais = categorias.flatMap(l => l.aulas);
/** Número da aula na sequência da apostila (1, 2, 3…); null para as complementares. */
export const aulaNumero = id => { const i = oficiais.findIndex(a => a.id === id); return i < 0 ? null : i + 1; };

/**
 * Aulas que a turma pode marcar como dadas. Os Intermediários começam em "Xeque e xeque-mate":
 * o professor escolhe por onde a turma começa (xeque, promoção ou já nos mates básicos).
 */
export function aulasDaTurma(yearId) {
  const year = levels.find(l => l.id === yearId);
  if (yearId !== 'em2') return year.aulas;
  const em1 = levels.find(l => l.id === 'em1').aulas;
  return [...em1.slice(em1.findIndex(a => a.id === 'e1-xeque')), ...year.aulas];
}

/** Aulas da sequência da apostila de uma até outra, inclusive. */
const ate = (de, fim) => oficiais.slice(oficiais.findIndex(a => a.id === de), oficiais.findIndex(a => a.id === fim) + 1).map(a => a.id);

/** Aulas recomendadas para cada série. */
export const RECOMENDADO = [
  { id: '1', label: '1º ano', aulas: [...ate('e1-tabuleiro', 'e1-promocao'), 'e2-historia'] },
  { id: '2', label: '2º ano', aulas: [...ate('e1-tabuleiro', 'e1-promocao'), 'e1-escadinha', 'e1-dama', 'e1-torre', 'e1-roque', 'e2-historia', 'e1-abertura'] },
  // 3º ao 5º ano: Iniciantes e Intermediários (sem a notação algébrica) e todo o Complementar para Iniciantes
  { id: '3-5', label: '3º, 4º e 5º ano', aulas: [...ate('e1-tabuleiro', 'e2-ganho'), ...COMP_GRUPOS[0].aulas] },
  // 6º ano ao Ensino Médio: tudo
  { id: '6-em', label: '6º ano ao Ensino Médio', aulas: [...ate('e1-tabuleiro', 'e1-notacao'), ...COMP_AULAS] },
];

/** Lição avulsa, com o módulo a que pertence. */
export function findLesson(yearId, modId, lessonId) {
  const year = levels.find(y => y.id === yearId);
  const mod = year?.modules?.find(m => m.id === modId);
  return mod?.lessons.some(l => l.id === lessonId) ? { year, mod } : null;
}

/** Aula do professor pelo id, com o ano e o módulo a que pertence. */
export function findAula(id) {
  for (const year of levels) {
    const aula = year.aulas?.find(a => a.id === id);
    if (aula) return { year, aula, mod: year.modules.find(m => m.id === aula.mod) };
  }
  return null;
}

/** Tipos de lição */
export const KINDS = {
  aula: { label: 'Aula', icon: 'book', task: 'Sua vez!' },
  exercicio: { label: 'Exercícios', icon: 'target', task: 'Exercício' },
  desafio: { label: 'Desafio', icon: 'flag', task: 'Desafio' },
  revisao: { label: 'Revisão', icon: 'repeat', task: 'Revisão' },
};
