// Conta do professor logado: perfil, função (admin ou professor) e situação.
import { auth, db, configured } from './supa.js';
import { turmas } from './turmas.js';

let profile = null;

export const conta = {
  configured,
  get profile() { return profile; },
  get logged() { return Boolean(profile); },
  get isAdmin() { return profile?.role === 'admin' && profile.active; },
  get email() { return auth.user?.email ?? ''; },
  /** Lê o perfil e as turmas. Devolve null se não houver sessão válida. */
  async start() {
    profile = null;
    if (!configured || !(await auth.check())) return null;
    const [p] = await db.select('profiles', { id: `eq.${auth.user.id}` });
    if (!p) { await auth.signOut(); throw new Error('Perfil não encontrado. Fale com o administrador.'); }
    if (!p.active) { await auth.signOut(); throw new Error('Esta conta está desativada. Fale com o administrador.'); }
    profile = p;
    await turmas.load();
    return profile;
  },
  async signOut() {
    await auth.signOut();
    profile = null;
    turmas.clear();
  },
};
