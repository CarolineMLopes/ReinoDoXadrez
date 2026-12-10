// Planos da conta: Gratuito, Essencial e Completo (mesma tabela da página inicial).
// O plano fica no perfil (profiles.plano). O administrador vê tudo, como no Completo.
// Sem a coluna no banco (antes de rodar supabase/06-planos.sql), todos ficam no Completo.
import { h, icon } from './dom.js';
import { conta } from './conta.js';
import { levels } from '../content/levels.js';

export const PLANOS = [
  { id: 'gratuito', nome: 'Gratuito', preco: 'Grátis', texto: 'Ideal para conhecer o site, trabalhar o nível Iniciante e testar as ferramentas básicas: 7 folhas, a parte 1 de Aprenda a Ensinar, os mates básicos e o computador até o nível Fácil.' },
  { id: 'essencial', nome: 'Essencial', preco: 'R$ 14,90', mes: true, anual: 'R$ 149,00', texto: 'Conteúdo completo para estudar e aplicar as aulas: todas as aulas e perguntas, a apostila inteira, táticas e problemas avançados, treino de aberturas, o computador até o nível Máximo, todos os materiais didáticos e os certificados.' },
  { id: 'completo', nome: 'Completo', preco: 'R$ 29,90', mes: true, anual: 'R$ 299,00', destaque: 'Mais completo', texto: 'Tudo do Essencial e a gestão pedagógica completa para o professor: Turmas, Planos de aula, Organizador de turmas, Sequência didática e Campeonato da sala.' },
];
const NIVEL = { gratuito: 0, essencial: 1, completo: 2 };
export const planoPorId = id => PLANOS.find(p => p.id === id) ?? null;

// plano anual: o valor do ano e quanto economiza em relação a 12 meses
const reais = s => Number(s.replace(/[^\d,]/g, '').replace(',', '.'));
const brl = v => `R$ ${v.toFixed(2).replace('.', ',')}`;
/** Desconto do plano anual: "Economize R$ 29,80 (2 meses grátis)"; null sem plano anual. */
export function economiaAnual(p) {
  if (!p.anual) return null;
  const poupa = reais(p.preco) * 12 - reais(p.anual);
  const meses = Math.round(poupa / reais(p.preco));
  return `Economize ${brl(poupa)}${meses >= 1 ? ` (${meses} ${meses === 1 ? 'mês grátis' : 'meses grátis'})` : ''}`;
}
/** Linha do plano anual, abaixo do preço mensal: "ou R$ 149,00 por ano" e o desconto em destaque. */
export const textoAnual = p => (p.anual ? h('small', {}, `ou ${p.anual} por ano `, h('span', { class: 'plan-economia' }, economiaAnual(p))) : null);

/** Plano da conta aberta ('gratuito' | 'essencial' | 'completo'). */
export function planoAtual() {
  if (conta.isAdmin) return 'completo';
  const p = conta.profile?.plano;
  return NIVEL[p] != null ? p : 'completo';
}
/** A conta tem pelo menos este plano? */
export const temPlano = min => NIVEL[planoAtual()] >= NIVEL[min];
export const gratuito = () => planoAtual() === 'gratuito';

// ---------- o que o Gratuito libera (amostras) ----------
// Aulas: as de Iniciantes (apostila p.2–4).
const AULAS_GRATIS = new Set(levels.find(l => l.id === 'em1')?.aulas.map(a => a.id) ?? []);
export const aulaLiberada = id => !gratuito() || AULAS_GRATIS.has(id);
// Materiais para imprimir: algumas folhas.
// (e os modelos de avaliação básicos: a diagnóstica e a dos Iniciantes)
const MATERIAIS_GRATIS = new Set(['apostila-introducao', 'identificacao', 'colorir', 'tabuleiro-pecas', 'anotacao', 'avaliacao-diagnostica', 'avaliacao-iniciantes']);
export const materialLiberado = id => !gratuito() || MATERIAIS_GRATIS.has(id);
// Apostila: os assuntos das aulas de Iniciantes (e as orientações ao professor).
const APOSTILA_GRATIS = new Set(['comecar', 'sobre', 'sala', 'conduta', 'tabuleiro', 'pecas', 'guerra', 'xeque', 'promocao']);
export const secaoApostilaLiberada = id => !gratuito() || APOSTILA_GRATIS.has(id);
// Exercícios e banco de perguntas: os temas das aulas de Iniciantes.
const TEMAS_GRATIS = new Set(['cores', 'linhas', 'montagem', 'valor', 'peao', 'guerra', 'torre', 'bispo', 'dama', 'cavalo', 'rei', 'xeque', 'mate', 'promocao']);
export const temaLiberado = id => !gratuito() || TEMAS_GRATIS.has(id);
// Perguntas e projeção: no Gratuito, só a categoria Iniciantes.
export const categoriaLiberada = year => !gratuito() || year === 'em1';
// Pratique: no Gratuito, o desafio do dia, a movimentação, os jogos e os questionários de regras.
const PRATIQUE_GRATIS = new Set(['diario', 'movimento', 'jogos', 'regras']);
export const pratiqueLiberada = id => !gratuito() || PRATIQUE_GRATIS.has(id);
// Xeque-mate: no Gratuito, os mates básicos da apostila (mate em 1 e em 2 são do Essencial).
const MATES_GRATIS = new Set(['escadinha', 'dama', 'torre']);
export const mateLiberado = id => !gratuito() || MATES_GRATIS.has(id);
// Contra o computador: no Gratuito, só os níveis Iniciante e Fácil (ids do Stockfish 0 e 4).
export const nivelLiberado = id => !gratuito() || id <= 4;
// Conteúdo complementar (fora da apostila) nos exercícios: a partir do Essencial.
export const complementarLiberado = () => !gratuito();
// Aprenda a Ensinar: só a introdução (parte 1) no Gratuito; inteiro a partir do Essencial.
export const licaoEnsinarLiberada = lic => temPlano('essencial') || lic.parte?.id === 'primeiros-passos';
// Aprenda a Jogar: no Gratuito, as regras do zero (Começando e As regras do jogo); "Jogando melhor" é do Essencial.
export const licaoJogarLiberada = lic => temPlano('essencial') || ['comecando', 'regras'].includes(lic.parte?.id);

// ---------- tabela comparativa (página inicial) ----------
// Cada linha: [recurso, gratuito, essencial, completo]. true = incluído; false = não incluído; texto = limite exato.
// Os números vêm das regras acima e das rotas (EXIGE em js/app.js): ao mudar o que um plano libera, mude a linha aqui também.
const TOTAL_AULAS = new Set(levels.flatMap(l => l.aulas.map(a => a.id))).size;
export const COMPARACAO = [
  ['Aulas com projeção para a sala', `${AULAS_GRATIS.size} aulas (Iniciantes)`, `Todas as ${TOTAL_AULAS}`, `Todas as ${TOTAL_AULAS}`],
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
  ['Planos de aula (30, 40 ou 50 min)', false, false, true],
  ['Organizador de turmas e sequência didática', false, false, true],
  ['Campeonato da sala', false, false, true],
];

// ---------- telas de bloqueio ----------
const nomeDo = min => planoPorId(min).nome;
/** Etiqueta "Plano Completo" para cartões e linhas bloqueadas. */
export const etiquetaPlano = min => h('span', { class: 'badge plano-badge' }, icon('lock'), `Plano ${nomeDo(min)}`);

/** Página mostrada no lugar do conteúdo que o plano da conta não inclui. */
export function bloqueioView(min, oque = 'Conteúdo') {
  const atual = planoPorId(planoAtual());
  return h('div', { class: 'wrap enter stack' },
    h('a', { class: 'back', href: '#/' }, icon('back'), 'Aulas'),
    h('section', { class: 'panel plano-bloqueio stack' },
      h('span', { class: 'plano-bloqueio-ic', 'aria-hidden': 'true' }, icon('lock')),
      h('p', { class: 'eyebrow plano-oque' }, oque),
      h('h1', {}, `Disponível no plano ${nomeDo(min)}`),
      h('p', { class: 'muted' }, `O seu plano agora é o ${atual.nome}. Para mudar de plano, fale com a administração do site pelo botão de Feedback, no alto da página.`),
      h('div', { class: 'plans' }, PLANOS.filter(p => NIVEL[p.id] >= NIVEL[min]).map(p =>
        h('article', { class: `plan-card${p.destaque ? ' destaque' : ''}` },
          p.destaque && h('span', { class: 'plan-tag' }, p.destaque),
          h('h3', {}, p.nome),
          h('p', { class: 'plan-price' }, p.preco, p.mes && h('span', { class: 'plan-per' }, '/mês'), textoAnual(p)),
          h('p', {}, p.texto))))));
}

/** Envolve uma tela: só abre com o plano mínimo; senão mostra o bloqueio. */
export const soPlano = (min, view, oque) => params => (temPlano(min) ? view(params) : bloqueioView(min, oque));
