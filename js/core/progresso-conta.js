// Progresso das bibliotecas (Aprenda a Jogar, Aprenda a Ensinar) salvo também na conta do professor,
// para quem estuda no celular e no computador da escola. Tabela "progresso_cursos" (supabase/08-progresso.sql):
// uma linha por professor e por biblioteca, com { feitos, lidas, notas, ultima }.
// Sem internet, sem login ou sem a tabela criada, tudo continua funcionando só neste aparelho.
import { db, configured } from './supa.js';
import { conta } from './conta.js';

const TABELA = 'progresso_cursos';
let indisponivel = false;
let respondeu = false; // a conta já respondeu nesta visita (a tabela existe e o login vale)
const timers = {};

const pode = () => configured && conta.logged && !conta.offline && !indisponivel;
const falhou = e => { if (e?.status >= 400 && e.status < 500) indisponivel = true; }; // tabela ainda não criada ou sem permissão

/** Lê o progresso salvo na conta; null se não houver ou se não der para ler. */
export async function lerDaConta(curso) {
  if (!pode()) return null;
  try {
    const [linha] = await db.select(TABELA, { curso: `eq.${curso}`, owner: `eq.${conta.profile.id}` });
    respondeu = true;
    return linha?.dados ?? null;
  } catch (e) { falhou(e); return null; }
}

/** true quando o progresso está sendo salvo também na conta. */
export const salvaNaConta = () => pode() && respondeu;

/** Grava na conta, um pouco depois da última mudança (várias marcações seguidas viram uma gravação só). */
export function gravarNaConta(curso, dados) {
  if (!pode()) return;
  clearTimeout(timers[curso]);
  timers[curso] = setTimeout(() => {
    db.insert(TABELA, [{ curso, dados, atualizado_em: new Date().toISOString() }], { upsert: true }).catch(falhou);
  }, 1500);
}

/** Junta o que está no aparelho com o que está na conta: nada feito em um dos lados se perde. */
export function juntar(local = {}, remoto = {}) {
  const uniao = (a, b) => [...new Set([...(a ?? []), ...(b ?? [])])];
  const notas = { ...(remoto.notas ?? {}) };
  for (const [k, v] of Object.entries(local.notas ?? {})) if (v?.trim()) notas[k] = v;
  return { feitos: uniao(local.feitos, remoto.feitos), lidas: uniao(local.lidas, remoto.lidas), notas, ultima: local.ultima ?? remoto.ultima ?? null };
}
