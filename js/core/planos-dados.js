// Dados dos planos (nomes, preços, textos e a tabela comparativa), sem depender da conta nem do conteúdo.
// A página inicial e a tela de cadastro usam só este arquivo; as regras de liberação ficam em planos.js,
// que reexporta tudo daqui (os outros arquivos podem continuar importando de planos.js).
import { h } from './dom.js';
import { NUMEROS } from '../content/numeros.js';

export const PLANOS = [
  { id: 'gratuito', nome: 'Gratuito', preco: 'Grátis', texto: 'Ideal para conhecer o site, trabalhar o nível Iniciante e testar as ferramentas básicas: 7 folhas, a parte 1 de Aprenda a Ensinar, os mates básicos e o computador até o nível Fácil.' },
  { id: 'essencial', nome: 'Essencial', preco: 'R$ 14,90', mes: true, anual: 'R$ 149,00', texto: 'Conteúdo completo para estudar e aplicar as aulas: todas as aulas e perguntas, a apostila inteira, táticas e problemas avançados, treino de aberturas, o computador até o nível Máximo, todos os materiais didáticos e os certificados.' },
  { id: 'completo', nome: 'Completo', preco: 'R$ 29,90', mes: true, anual: 'R$ 299,00', destaque: 'Mais completo', texto: 'Tudo do Essencial e mais a gestão pedagógica da sala, que só o Completo tem:' },
];
export const NIVEL = { gratuito: 0, essencial: 1, completo: 2 };
export const planoPorId = id => PLANOS.find(p => p.id === id) ?? null;

// plano anual: o valor do ano e quanto economiza em relação a 12 meses
const reais = s => Number(s.replace(/[^\d,]/g, '').replace(',', '.'));
const brl = v => `R$ ${v.toFixed(2).replace('.', ',')}`;
/** Gancho do plano anual, calculado pelos preços: "Leve 12 meses e pague 10" (R$ 149,00 = 10 × R$ 14,90); null sem plano anual. */
export function economiaAnual(p) {
  if (!p.anual) return null;
  const pagos = Math.round(reais(p.anual) / reais(p.preco));
  const gratis = 12 - pagos;
  if (gratis < 1) return `Economize ${brl(reais(p.preco) * 12 - reais(p.anual))}`;
  return `Leve 12 meses e pague ${pagos}`; // os meses grátis ficam ditos no próprio gancho
}
/** Linha do plano anual, logo abaixo do preço mensal: "ou R$ 149,00/ano" e o gancho em destaque. */
export const textoAnual = p => (p.anual ? h('span', { class: 'plan-anual' },
  h('span', { class: 'plan-anual-valor' }, `ou ${p.anual}/ano`),
  h('span', { class: 'plan-economia' }, economiaAnual(p))) : null);

// Materiais para imprimir que o Gratuito libera (e os modelos de avaliação básicos: a diagnóstica e a dos Iniciantes).
export const MATERIAIS_GRATIS = new Set(['apostila-introducao', 'identificacao', 'colorir', 'tabuleiro-pecas', 'anotacao', 'avaliacao-diagnostica', 'avaliacao-iniciantes']);

/** O que só o Completo tem (linhas da comparação sem Essencial e com Completo): vira a lista "Exclusivo" no cartão. */
export const exclusivosCompleto = () => COMPARACAO.filter(([, , ess, comp]) => ess === false && comp === true).map(([nome]) => nome);

// ---------- tabela comparativa (página inicial) ----------
// Cada linha: [recurso, gratuito, essencial, completo]. true = incluído; false = não incluído; texto = limite exato.
// Os limites vêm das regras de planos.js e das rotas (EXIGE em js/area.js): ao mudar o que um plano libera, mude a linha aqui também.
export const COMPARACAO = [
  ['Aulas com projeção para a sala', `${NUMEROS.iniciantes} aulas (Iniciantes)`, `Todas as ${NUMEROS.total}`, `Todas as ${NUMEROS.total}`],
  ['Perguntas para a turma', 'Só Iniciantes', true, true],
  ['Apostila', 'Assuntos de Iniciantes', 'Completa + Complementar', 'Completa + Complementar'],
  ['Materiais para imprimir', `${MATERIAIS_GRATIS.size} folhas`, 'Todos', 'Todos'],
  ['Certificados', false, true, true],
  ['Gerador de exercícios e banco de perguntas', 'Temas de Iniciantes', 'Todos os temas', 'Todos os temas'],
  ['Pratique: desafio do dia, movimentação, jogos e regras', true, true, true],
  ['Pratique: melhor lance, captura, ameaças, xeque‑mate e quiz', false, true, true],
  ['Xeque-mate', '3 mates básicos', 'Mates básicos + mate em 1 e em 2', 'Mates básicos + mate em 1 e em 2'],
  ['Tabuleiro livre', true, true, true],
  ['Jogar contra o computador', 'Até o nível Fácil', 'Todos os níveis', 'Todos os níveis'],
  ['Treino de aberturas', false, true, true],
  ['Aprenda a Jogar', 'Começando + As regras do jogo', 'Completo', 'Completo'],
  ['Aprenda a Ensinar', 'Primeiros passos', 'Completo', 'Completo'],
  ['Turmas, alunos, atividades e provas', false, false, true],
  ['Planos de aula (30, 40, 50 ou 60 min)', false, false, true],
  ['Organizador de turmas e sequência didática', false, false, true],
  ['Campeonato da sala', false, false, true],
];
