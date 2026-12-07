// Conta do professor logado: perfil, função (admin ou professor) e situação.
import { auth, db, configured } from './supa.js';
import { turmas } from './turmas.js';

let profile = null;

// Cópia do perfil e das turmas neste aparelho: sem internet, o professor ainda abre
// as aulas e vê as turmas como estavam (as mudanças só são gravadas com internet).
const COPIA = 'reino-xadrez-copia';
function guardarCopia() {
  if (!profile || conta.offline) return;
  try { localStorage.setItem(COPIA, JSON.stringify({ id: profile.id, profile, turmas: turmas.copia() })); } catch { /* sem espaço: segue sem cópia */ }
}
function lerCopia() {
  try {
    const c = JSON.parse(localStorage.getItem(COPIA));
    return c && c.id === auth.user?.id ? c : null;
  } catch { return null; }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') guardarCopia(); });

export const conta = {
  configured,
  /** true quando abriu com a cópia do aparelho, por falta de internet. */
  offline: false,
  get profile() { return profile; },
  get logged() { return Boolean(profile); },
  get isAdmin() { return profile?.role === 'admin' && profile.active; },
  get email() { return auth.user?.email ?? ''; },
  /** Lê o perfil e as turmas. Devolve null se não houver sessão válida. */
  async start() {
    profile = null;
    this.offline = false;
    if (!configured || !(await auth.check())) return null;
    let p;
    try {
      [p] = await db.select('profiles', { id: `eq.${auth.user.id}` });
      if (p?.active) await turmas.load();
    } catch (e) {
      const copia = e.status === 0 && lerCopia(); // status 0 = sem conexão
      if (!copia) throw e;
      profile = copia.profile;
      turmas.restaurar(copia.turmas);
      this.offline = true;
      return profile;
    }
    if (!p) { await auth.signOut(); throw new Error('Perfil não encontrado. Fale com o administrador.'); }
    if (!p.active) { await auth.signOut(); throw new Error('Esta conta está desativada. Fale com o administrador.'); }
    profile = p;
    guardarCopia();
    return profile;
  },
  async signOut() {
    try { localStorage.removeItem(COPIA); } catch { /* modo privado */ }
    await auth.signOut();
    profile = null;
    turmas.clear();
  },
};
