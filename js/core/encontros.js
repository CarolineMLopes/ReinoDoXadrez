// Encontros por aula: quantas aulas (encontros) o professor dá de cada conteúdo, por turma.
// Ex.: 1 encontro de tabuleiro, 5 de peão, 4 de torre. Fora da lista = 1; 0 = pular a aula.
// Com turma, fica na turma (coluna turmas.encontros, supabase/11-encontros.sql); sem o banco
// atualizado, fica neste aparelho. Sem turma, é o padrão do professor, também neste aparelho.
import { store } from './store.js';
import { turmas } from './turmas.js';
import { db } from './supa.js';
import { toast } from '../components/ui.js';

export const MAX_ENCONTROS = 12;
const LOCAL = 'reino-xadrez-encontros';
const lerLocal = () => { try { return JSON.parse(localStorage.getItem(LOCAL)) ?? {}; } catch { return {}; } };
const gravarLocal = (id, mapa) => { try { localStorage.setItem(LOCAL, JSON.stringify({ ...lerLocal(), [id]: mapa })); } catch { /* modo privado */ } };
const limita = n => Math.max(0, Math.min(MAX_ENCONTROS, Math.round(Number(n) || 0)));
const limpo = mapa => Object.fromEntries(Object.entries(mapa).filter(([, n]) => limita(n) !== 1).map(([k, n]) => [k, limita(n)]));

/** Mapa aula → encontros da turma (ou o padrão, sem turma). */
export function encontrosDe(turmaId) {
  if (!turmaId) return { ...(store.settings.encontrosPadrao ?? {}) };
  const t = turmas.get(turmaId);
  const doBanco = t?.encontros && Object.keys(t.encontros).length ? t.encontros : null;
  return { ...(doBanco ?? lerLocal()[turmaId] ?? {}) };
}
/** Encontros de uma aula num mapa (1 quando não foi mudado). */
export const vezes = (mapa, aulaId) => (aulaId in mapa ? limita(mapa[aulaId]) : 1);

/** Repete cada aula pelo número de encontros: [{ aula, parte, de }]. */
export const expandir = (aulas, mapa) => aulas.flatMap(aula => {
  const n = vezes(mapa, aula);
  return Array.from({ length: n }, (_, i) => ({ aula, parte: i + 1, de: n }));
});

let avisou = false;
const pendentes = new Map();
/**
 * Grava o mapa. Devolve uma promessa com onde ficou salvo: 'turma', 'aparelho' ou 'padrao'.
 * As mudanças seguidas (vários cliques no +) viram uma gravação só.
 */
export function salvarEncontros(turmaId, mapa) {
  const m = limpo(mapa);
  if (!turmaId) { store.setSetting('encontrosPadrao', m); return Promise.resolve('padrao'); }
  const t = turmas.get(turmaId);
  if (t) t.encontros = m;
  gravarLocal(turmaId, m); // reserva: a turma continua com os encontros mesmo sem internet
  clearTimeout(pendentes.get(turmaId)?.timer);
  return new Promise(resolve => {
    const timer = setTimeout(() => {
      pendentes.delete(turmaId);
      db.update('turmas', { id: `eq.${turmaId}` }, { encontros: m }).then(() => resolve('turma')).catch(e => {
        if (!avisou && /encontros/.test(e.message)) { avisou = true; toast('Encontros salvos neste aparelho. Para salvar na turma, rode supabase/11-encontros.sql no Supabase.'); }
        resolve('aparelho');
      });
    }, 600);
    pendentes.set(turmaId, { timer });
  });
}
