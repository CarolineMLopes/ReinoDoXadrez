// Prática e revisão por aula: cada aula é um encontro, e o professor escolhe quantos encontros de
// prática e revisão vêm depois dela, por turma. Ex.: tabuleiro + 0, peão + 4, torre + 3.
// Com turma, fica na turma (coluna turmas.praticas, supabase/11-encontros.sql); sem o banco
// atualizado, fica neste aparelho. Sem turma, é o padrão do professor, também neste aparelho.
import { store } from './store.js';
import { turmas } from './turmas.js';
import { db } from './supa.js';
import { toast } from '../components/ui.js';

export const MAX_PRATICAS = 10;
const LOCAL = 'reino-xadrez-praticas';
const lerLocal = () => { try { return JSON.parse(localStorage.getItem(LOCAL)) ?? {}; } catch { return {}; } };
const gravarLocal = (id, mapa) => { try { localStorage.setItem(LOCAL, JSON.stringify({ ...lerLocal(), [id]: mapa })); } catch { /* modo privado */ } };
const limita = n => Math.max(0, Math.min(MAX_PRATICAS, Math.round(Number(n) || 0)));
const limpo = mapa => Object.fromEntries(Object.entries(mapa).map(([k, n]) => [k, limita(n)]).filter(([, n]) => n > 0));

/** Mapa aula → práticas da turma (ou o padrão, sem turma). */
export function praticasDe(turmaId) {
  if (!turmaId) return { ...(store.settings.praticasPadrao ?? {}) };
  const t = turmas.get(turmaId);
  const doBanco = t?.praticas && Object.keys(t.praticas).length ? t.praticas : null;
  return { ...(doBanco ?? lerLocal()[turmaId] ?? {}) };
}
/** Práticas depois de uma aula (0 quando não foi escolhido). */
export const praticas = (mapa, aulaId) => limita(mapa[aulaId] ?? 0);

/** A sequência de encontros: cada aula e, logo depois, as práticas dela. */
export const expandir = (aulas, mapa) => aulas.flatMap(aula => {
  const n = praticas(mapa, aula);
  return [{ aula, tipo: 'aula' }, ...Array.from({ length: n }, (_, i) => ({ aula, tipo: 'pratica', parte: i + 1, de: n }))];
});

let avisou = false;
const pendentes = new Map();
/**
 * Grava o mapa. Devolve uma promessa com onde ficou salvo: 'turma', 'aparelho' ou 'padrao'.
 * Vários cliques seguidos no + viram uma gravação só.
 */
export function salvarPraticas(turmaId, mapa) {
  const m = limpo(mapa);
  if (!turmaId) { store.setSetting('praticasPadrao', m); return Promise.resolve('padrao'); }
  const t = turmas.get(turmaId);
  if (t) t.praticas = m;
  gravarLocal(turmaId, m); // reserva: a turma continua com as práticas mesmo sem internet
  clearTimeout(pendentes.get(turmaId));
  return new Promise(resolve => {
    pendentes.set(turmaId, setTimeout(() => {
      pendentes.delete(turmaId);
      db.update('turmas', { id: `eq.${turmaId}` }, { praticas: m }).then(() => resolve('turma')).catch(e => {
        if (!avisou && /praticas/.test(e.message)) { avisou = true; toast('Práticas salvas neste aparelho. Para salvar na turma, rode supabase/11-encontros.sql no Supabase.'); }
        resolve('aparelho');
      });
    }, 600));
  });
}
