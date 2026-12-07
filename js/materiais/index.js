// Materiais Didáticos: a biblioteca de folhas para imprimir, por categoria.
// Cada material: { id, titulo, resumo, publico, gerar(opcoes) -> [folhas], semGabarito?, nomes?, link? }
import { APOSTILAS } from './apostilas.js';
import { COLORIR, CACA, CRUZADAS } from './jogos.js';
import { EXERCICIOS } from './exercicios.js';
import { AVALIACOES } from './avaliacoes.js';
import { IMPRESSAO } from './impressao.js';

export const CATEGORIAS = [
  { id: 'apostilas', titulo: 'Apostilas', texto: 'Apostilas para o aluno, com explicação, diagramas e exercícios no próprio papel. O gabarito vem no fim.',
    itens: APOSTILAS.map(a => ({ ...a, publico: 'Para o aluno' })) },
  { id: 'ludicas', titulo: 'Atividades lúdicas', texto: 'Para colorir, caça-palavras e palavras cruzadas: o vocabulário do xadrez de um jeito divertido.',
    itens: [COLORIR, ...CACA, ...CRUZADAS] },
  { id: 'exercicios', titulo: 'Folhas de exercícios', texto: 'Peças, movimentos, xeque-mate e raciocínio lógico. As respostas do gabarito são calculadas pelas regras do jogo.',
    itens: EXERCICIOS },
  { id: 'avaliacoes', titulo: 'Avaliações', texto: 'Avaliações prontas com gabarito, ficha de observação para o professor e autoavaliação do aluno.',
    itens: AVALIACOES },
  { id: 'impressao', titulo: 'Para imprimir e usar na sala', texto: 'Tabuleiro e peças de papel, cartazes, certificado e a folha de anotação de partidas.',
    itens: IMPRESSAO },
];

export const MATERIAIS = CATEGORIAS.flatMap(c => c.itens.map(m => ({ ...m, cat: c })));
export const materialPorId = id => MATERIAIS.find(m => m.id === id) ?? null;
