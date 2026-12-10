// Conexão com o Supabase: login (Auth) e banco (REST), sem biblioteca externa.
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../config.js';

const KEY = 'reino-xadrez-sessao';
const base = SUPABASE_URL.replace(/\/+$/, '');
export const configured = Boolean(base && SUPABASE_ANON_KEY);

let session = null;
try { session = JSON.parse(localStorage.getItem(KEY)); } catch { /* sem sessão */ }
const keep = s => {
  session = s;
  try { s ? localStorage.setItem(KEY, JSON.stringify(s)) : localStorage.removeItem(KEY); } catch { /* modo privado */ }
};
const fromToken = d => ({ access_token: d.access_token, refresh_token: d.refresh_token, expires_at: d.expires_at ?? Math.floor(Date.now() / 1000) + Number(d.expires_in ?? 3600), user: d.user ?? null });

/** Erro com mensagem em português. */
export class SupaError extends Error {
  constructor(message, status, code) { super(message); this.status = status; this.code = code; }
}

const TRANSLATE = [
  [/invalid login credentials/i, 'Usuário ou senha incorretos.'],
  [/muitas tentativas/i, 'Muitas tentativas erradas. Espere 15 minutos e tente de novo.'],
  [/email not confirmed/i, 'Confirme o seu e-mail antes de entrar (veja a caixa de entrada).'],
  [/user already registered|already been registered/i, 'Já existe uma conta com este e-mail.'],
  [/password should be at least/i, 'A senha precisa ter pelo menos 8 caracteres.'],
  [/weak password|password is known to be weak/i, 'Senha fraca: use letras e números, com pelo menos 8 caracteres.'],
  [/user is banned/i, 'Esta conta está desativada. Fale com o administrador.'],
  [/rate limit|too many requests/i, 'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.'],
  [/database error saving new user/i, 'Não foi possível criar a conta. O nome de usuário pode já estar em uso.'],
  [/new password should be different/i, 'A nova senha precisa ser diferente da anterior.'],
  [/jwt expired|invalid jwt/i, 'Sua sessão expirou. Entre de novo.'],
  [/apenas o administrador/i, 'Apenas o administrador pode fazer isso.'],
  [/row-level security|permission denied/i, 'Sem permissão para esta ação.'],
  [/schema cache|does not exist/i, 'O banco ainda não tem esta novidade: rode o arquivo supabase/05-alunos-notas-feedback.sql no SQL Editor do Supabase.'],
];
function explain(status, body) {
  const raw = body?.msg ?? body?.message ?? body?.error_description ?? body?.error ?? '';
  const hit = TRANSLATE.find(([re]) => re.test(raw));
  if (hit) return hit[1];
  if (status === 0) return 'Sem conexão com o servidor. Confira a internet.';
  return raw ? `Erro do servidor: ${raw}` : `Erro do servidor (${status}).`;
}

async function call(path, { method = 'GET', body, headers = {}, auth = true } = {}) {
  let res;
  try {
    res = await fetch(`${base}${path}`, {
      method,
      headers: { apikey: SUPABASE_ANON_KEY, 'Content-Type': 'application/json', ...(auth && session ? { Authorization: `Bearer ${session.access_token}` } : {}), ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch { throw new SupaError(explain(0), 0); }
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!res.ok) throw new SupaError(explain(res.status, data), res.status, data?.code ?? data?.error_code);
  return data;
}

// ---------- sessão ----------
// Sessão recusada pelo Supabase (venceu ou foi encerrada): apaga, marca e avisa o app,
// que abre a tela de entrar com o aviso "Sua sessão expirou".
let expirou = false;
function perdeu() {
  const tinha = Boolean(session);
  keep(null);
  if (tinha) { expirou = true; window.dispatchEvent(new Event('sessao-expirou')); }
}
let refreshing = null;
async function refresh() {
  if (!session?.refresh_token) return null;
  refreshing ??= call('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: session.refresh_token }, auth: false })
    .then(d => { keep(fromToken(d)); return session; })
    .catch(e => { if (e.status && e.status < 500) perdeu(); throw e; })
    .finally(() => { refreshing = null; });
  return refreshing;
}
/** Garante um token válido antes de chamar o banco. */
async function fresh() {
  if (session && session.expires_at - 60 < Date.now() / 1000) await refresh();
}

export const auth = {
  get session() { return session; },
  get user() { return session?.user ?? null; },
  /** true quando a última sessão foi recusada pelo Supabase (venceu ou foi encerrada). */
  get expirou() { return expirou; },
  async signUp(email, password, username, plano = 'gratuito') {
    const redirect = encodeURIComponent(location.origin + location.pathname);
    const d = await call(`/auth/v1/signup?redirect_to=${redirect}`, { method: 'POST', body: { email, password, data: { username, plano } }, auth: false });
    if (d?.access_token) keep(fromToken(d));
    return { confirm: !d?.access_token };
  },
  /** Entra com o nome de usuário (ou, se tiver @, com o e-mail) e a senha. */
  async signIn(login, password) {
    let email = login;
    if (!login.includes('@')) {
      email = await call('/rest/v1/rpc/email_do_login', { method: 'POST', body: { name: login, senha: password }, auth: false });
      if (!email) throw new SupaError('Usuário ou senha incorretos.', 400);
    }
    keep(fromToken(await call('/auth/v1/token?grant_type=password', { method: 'POST', body: { email, password }, auth: false })));
    expirou = false;
  },
  async signOut() {
    try { if (session) await call('/auth/v1/logout', { method: 'POST' }); } catch { /* sai mesmo assim */ }
    keep(null);
  },
  recover(email) {
    const redirect = encodeURIComponent(location.origin + location.pathname);
    return call(`/auth/v1/recover?redirect_to=${redirect}`, { method: 'POST', body: { email }, auth: false });
  },
  async updatePassword(password) { await fresh(); return call('/auth/v1/user', { method: 'PUT', body: { password } }); },
  /** Lê o retorno dos links enviados por e-mail (#access_token=…&type=recovery). */
  async fromLink() {
    const hash = location.hash.replace(/^#\/?/, '');
    if (!/(^|&)(access_token|error)=/.test(hash)) return null;
    const p = new URLSearchParams(hash);
    history.replaceState(null, '', location.pathname + location.search);
    if (p.get('error')) return { error: /expired/i.test(p.get('error_description') ?? p.get('error_code') ?? '') ? 'O link expirou. Peça um novo.' : (p.get('error_description') ?? 'Link inválido.') };
    keep(fromToken({ access_token: p.get('access_token'), refresh_token: p.get('refresh_token'), expires_in: p.get('expires_in'), expires_at: p.get('expires_at') && Number(p.get('expires_at')) }));
    session.user = await call('/auth/v1/user');
    keep(session);
    return { type: p.get('type') };
  },
  /** Confere se a sessão guardada ainda vale. */
  async check() {
    if (!session) return false;
    const usuario = async () => { session.user = await call('/auth/v1/user'); keep(session); return true; };
    try { await fresh(); return await usuario(); } catch (e) {
      if (e.status !== 401 && e.status !== 403) return Boolean(session); // sem internet: segue com a sessão guardada
      // token recusado: tenta renovar uma vez antes de desistir
      try { if (await refresh()) return await usuario(); } catch { /* refresh() já marcou a sessão como perdida */ }
      perdeu();
      return false;
    }
  },
};

// ---------- banco ----------
async function rest(path, opts = {}) {
  await fresh();
  try { return await call(`/rest/v1/${path}`, opts); } catch (e) {
    if (e.status === 401 && session) { await refresh(); return call(`/rest/v1/${path}`, opts); }
    throw e;
  }
}
const q = params => new URLSearchParams(params).toString();

export const db = {
  select: (table, params = {}) => rest(`${table}?${q({ select: '*', ...params })}`),
  insert: (table, rows, { upsert = false } = {}) => rest(table, { method: 'POST', body: rows, headers: { Prefer: `return=representation${upsert ? ',resolution=merge-duplicates' : ''}` } }),
  update: (table, match, values) => rest(`${table}?${q(match)}`, { method: 'PATCH', body: values, headers: { Prefer: 'return=representation' } }),
  remove: (table, match) => rest(`${table}?${q(match)}`, { method: 'DELETE' }),
  rpc: (fn, args = {}) => rest(`rpc/${fn}`, { method: 'POST', body: args }),
  /** Função pública (sem login), como conferir se um nome de usuário está livre. */
  rpcPublic: (fn, args = {}) => call(`/rest/v1/rpc/${fn}`, { method: 'POST', body: args, auth: false }),
};
