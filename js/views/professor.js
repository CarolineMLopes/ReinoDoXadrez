// Área do professor: reúne Turmas, Planos de aula, Aprenda a Jogar, Aprenda a Ensinar e Materiais didáticos.
// Montada com os componentes do design system (css/ds.css).
import { h, icon } from '../core/dom.js';
import { pieceEl } from '../components/pieces.js';
import { temPlano, etiquetaPlano } from '../core/planos.js';

const ITENS = [
  ['atividades', 'users', 'Turmas', 'Suas turmas: aulas dadas, alunos, atividades, provas, acompanhamento e as ferramentas do professor (organizador de turmas, gerador de exercícios, sequência didática).', 'completo'],
  ['planos', 'doc', 'Planos de aula', 'Planos prontos de 30, 40, 50 ou 60 minutos, por faixa de série e nível: objetivos, desenvolvimento, atividade prática e avaliação.', 'completo'],
  ['materiais', 'print', 'Materiais didáticos', 'Exercícios, jogos, avaliações e folhas para imprimir e usar na sala.'],
  ['ensinar', 'bulb', 'Aprenda a Ensinar', 'Lições para quem sabe jogar e vai ensinar: como explicar, o que dizer e o que evitar.'],
  ['aprenda', 'map', 'Aprenda a Jogar', 'Lições para quem nunca jogou: as regras do zero, com prática no tabuleiro.'],
  ['atividades/ferramentas', 'plus', 'Ferramentas do professor', 'Gerador de exercícios, banco de perguntas, certificados, planejamento e campeonato da sala.'],
];

export function professorView() {
  return h('div', { class: 'wrap enter stack' },
    h('section', { class: 'hero' },
      h('div', { class: 'hero-text' },
        h('p', { class: 'hero-eyebrow' }, 'Para preparar as aulas'),
        h('h1', {}, 'Área do ', h('span', {}, 'professor')),
        h('p', {}, 'Suas turmas, planos, materiais para a sala e as lições para aprender a jogar e a ensinar, tudo baseado na apostila oficial.')),
      h('div', { class: 'hero-pieces', 'aria-hidden': 'true' }, ['wB', 'wQ', 'wK', 'wN'].map(pieceEl))),
    h('div', { class: 'grid-auto', style: '--min: 280px; --gap: var(--sp-3)' }, ITENS.map(([rota, ic, titulo, texto, min]) =>
      h('a', { class: 'card card-link area-card', href: `#/${rota}` },
        h('span', { class: 'area-ic', 'aria-hidden': 'true' }, icon(ic)),
        h('h2', {}, titulo),
        h('p', { class: 'muted' }, texto),
        min && !temPlano(min) && h('span', { class: 'cluster' }, etiquetaPlano(min)),
        h('span', { class: 'card-go' }, 'Abrir', icon('next'))))));
}
