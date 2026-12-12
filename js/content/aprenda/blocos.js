// Peças de montagem das lições de "Aprenda a Jogar".
// Blocos de leitura: p, ul, ol, nota, tabela, dia (diagrama), exemplos (diagramas lado a lado).
// Blocos de prática: tabuleiro (experimente livre), casas (tocar as casas), achar (encontrar casas),
// rota (levar uma peça até a estrela), desafio (lances certos) e quiz (exercícios de fixação).
import { FILES } from '../../core/game.js';

export const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
export const VAZIO = '8/8/8/8/8/8/8/8';

export const p = text => ({ k: 'p', text });
export const ul = (...items) => ({ k: 'ul', items });
export const ol = (...items) => ({ k: 'ol', items });
/** Caixa amarela: começar com **Dica:** ou **Atenção:**. */
export const nota = text => ({ k: 'nota', text });
export const tabela = (head, rows) => ({ k: 'tabela', head, rows });
/** o: { arrows, shade, ring, labels, flip } */
export const dia = (fen, legenda, o = {}) => ({ k: 'dia', fen, legenda, ...o });
/** itens: { t, fen, p, arrows, shade, ring } */
export const exemplos = (...itens) => ({ k: 'exemplos', itens });

/** Tabuleiro livre para mexer: { titulo, texto, fen, modo ('match'|'training'), orient } */
export const experimente = o => ({ k: 'tabuleiro', modo: 'match', ...o });
/** Tocar todas as casas aonde a peça de `de` pode ir (ou as casas de `alvo`): { titulo, texto, fen, de | alvo } */
export const casas = o => ({ k: 'casas', ...o });
/** Encontrar casas pedidas uma a uma: { titulo, texto, fen, itens: [['e4', 'a casa e4'], ['a1|h1', 'uma torre branca']] } */
export const achar = o => ({ k: 'achar', ...o });
/** Levar a peça de `de` até `alvo` em no máximo `max` lances: { titulo, texto, fen, de, alvo, max } */
export const rota = o => ({ k: 'rota', ...o });
/**
 * Lances certos: { titulo, texto, fen, modo, passos, abre, dica, solucao, erros, fim }
 * passos: lances do aluno (posições pares) e respostas automáticas (ímpares). Um lance do aluno
 * aceita alternativas com "|" ('e1g1|e1c1'), '#' (qualquer xeque-mate) ou '+' (qualquer xeque).
 * abre: lance do outro lado jogado antes de começar. solucao: lance mostrado em "Ver solução" quando o passo é '#' ou '+'.
 * erros: { 'd4d7': 'explicação' } para lances permitidos que não resolvem.
 */
export const desafio = o => ({ k: 'desafio', modo: 'match', ...o });
/**
 * perguntas: { q, op: [...], a: índice certo, ex: explicação, nao?: [...], fen?, arrows?, shade? }
 * nao: por que cada alternativa errada não funciona, na ordem em que as erradas aparecem em op.
 */
export const quiz = (...perguntas) => ({ k: 'quiz', perguntas });

/** Frases prontas para usar com a turma (caixa verde): fala('frase 1', 'frase 2') ou fala({ titulo }, ...). */
export const fala = (...frases) => (typeof frases[0] === 'object' ? { k: 'fala', ...frases[0], frases: frases.slice(1) } : { k: 'fala', frases });
/** O que evitar (caixa vermelha): evite('item 1', 'item 2') ou evite({ titulo }, ...). */
export const evite = (...itens) => (typeof itens[0] === 'object' ? { k: 'evite', ...itens[0], itens: itens.slice(1) } : { k: 'evite', itens });

/**
 * Regras com a etiqueta do tipo: regras({ titulo }, ['oficial', 'texto'], ['combinado', 'texto'], ...).
 * oficial = Leis do Xadrez da FIDE; combinado = combinado de sala; regulamento = depende do regulamento do torneio.
 */
export const regras = (...itens) => (Array.isArray(itens[0]) ? { k: 'regras', itens } : { k: 'regras', ...itens[0], itens: itens.slice(1) });
/** Ensaio cronometrado com os tempos do plano de aula do site: { aula: 'e1-bispo', faixa: '3' }. */
export const ensaio = o => ({ k: 'ensaio', ...o });

export const sec =(titulo, ...blocos) => ({ titulo, blocos: blocos.flat() });

/** Blocos de prática que contam para o progresso (exercícios e desafios). */
export const PRATICA = new Set(['casas', 'achar', 'rota', 'desafio', 'quiz']);

/** Ids de tudo o que se pode concluir numa lição (cada pergunta do quiz conta). */
export function itensDaLicao(licao) {
  const ids = [];
  licao.secoes.forEach((s, i) => s.blocos.forEach((b, j) => {
    if (!PRATICA.has(b.k)) return;
    if (b.k === 'quiz') b.perguntas.forEach((_, q) => ids.push(`${licao.id}:${i}.${j}.${q}`));
    else ids.push(`${licao.id}:${i}.${j}`);
  }));
  return ids;
}

export const coluna = f => [1, 2, 3, 4, 5, 6, 7, 8].map(r => f + r);
export const fileira = r => FILES.map(f => f + r);
