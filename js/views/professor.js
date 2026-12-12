// Área do professor: reúne as ferramentas para a sala (Turmas, Planos, Materiais, Ferramentas)
// e as bibliotecas para estudar (Aprenda a Jogar, Aprenda a Ensinar). Montada com os componentes do design system (css/ds.css).
import { h, icon } from '../core/dom.js';
import { pieceEl } from '../components/pieces.js';
import { temPlano, etiquetaPlano } from '../core/planos.js';
import { LICOES as LICOES_JOGAR, itensDaLicao as itensJogar } from '../content/aprenda/index.js';
import { LICOES as LICOES_ENSINAR } from '../content/ensinar/index.js';

const EXERCICIOS_JOGAR = LICOES_JOGAR.reduce((s, l) => s + itensJogar(l).length, 0);

// [rota, ícone, título, texto, plano exigido (opcional), dado do conteúdo (opcional)]
const PARA_SALA = [
  ['atividades', 'users', 'Turmas', 'Aulas dadas, alunos, provas e acompanhamento das suas turmas.', 'completo'],
  ['planos', 'doc', 'Planos de aula', 'Planos prontos de 30, 40, 50 ou 60 minutos, por faixa de série e nível: objetivos, desenvolvimento, atividade prática e avaliação.', 'completo'],
  ['materiais', 'print', 'Materiais didáticos', 'Exercícios, jogos, avaliações e folhas para imprimir e usar na sala.'],
  ['atividades/ferramentas', 'plus', 'Ferramentas do professor', 'Gerador de exercícios, banco de perguntas, certificados, planejamento e campeonato da sala.'],
];
const PARA_ESTUDAR = [
  ['aprenda', 'map', 'Aprenda a Jogar', 'Lições para quem nunca jogou: as regras do zero, com prática no tabuleiro.', null, `${LICOES_JOGAR.length} lições · ${EXERCICIOS_JOGAR} exercícios e desafios`],
  ['ensinar', 'bulb', 'Aprenda a Ensinar', 'Lições para quem sabe jogar e vai ensinar: como explicar, o que dizer e o que evitar.', null, `${LICOES_ENSINAR.length} lições`],
];

const cartao = ([rota, ic, titulo, texto, min, dado]) => h('a', { class: 'card card-link area-card', href: `#/${rota}` },
  h('span', { class: 'area-ic', 'aria-hidden': 'true' }, icon(ic)),
  h('h2', {}, titulo),
  h('p', { class: 'muted' }, texto),
  dado && h('p', { class: 'area-meta' }, dado),
  min && !temPlano(min) && h('span', { class: 'cluster' }, etiquetaPlano(min)),
  h('span', { class: 'card-go' }, 'Abrir', icon('next')));

const grupo = (id, titulo, texto, itens) => h('section', { class: 'area-grupo', 'aria-labelledby': id },
  h('div', { class: 'section-head' }, h('h2', { id }, titulo), h('p', {}, texto)),
  h('div', { class: 'grid-auto', style: '--min: 280px; --gap: var(--sp-3)' }, itens.map(cartao)));

export function professorView() {
  return h('div', { class: 'wrap enter stack' },
    h('section', { class: 'hero' },
      h('div', { class: 'hero-text' },
        h('p', { class: 'hero-eyebrow' }, 'Para preparar as aulas'),
        h('h1', {}, 'Área do ', h('span', {}, 'professor')),
        h('p', {}, 'Suas turmas, planos, materiais para a sala e as lições para aprender a jogar e a ensinar, tudo baseado na apostila oficial.'),
        h('div', { class: 'cluster' }, h('a', { class: 'btn', href: '#/planos' }, icon('next'), 'Preparar a próxima aula'))),
      h('div', { class: 'hero-pieces', 'aria-hidden': 'true' }, ['wB', 'wQ', 'wK', 'wN'].map(pieceEl))),
    grupo('area-sala', 'Para a sala', 'O que você usa na aula e na preparação.', PARA_SALA),
    grupo('area-estudar', 'Para estudar', 'Lições para aprender a jogar e a ensinar, na ordem da apostila.', PARA_ESTUDAR));
}
