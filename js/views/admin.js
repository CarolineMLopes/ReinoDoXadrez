// Área do administrador: contas dos professores (ver, ativar, desativar, excluir, mudar o plano)
// e contas de teste sem e-mail (supabase/06-planos.sql).
// As permissões são conferidas no banco (funções admin_*); esta tela só as chama.
import { h, icon } from '../core/dom.js';
import { db } from '../core/supa.js';
import { conta } from '../core/conta.js';
import { openDialog, toast } from '../components/ui.js';
import { table } from './atividades.js';
import { go } from '../router.js';
import { PLANOS } from '../core/planos.js';

const date = d => (d ? new Date(d).toLocaleDateString('pt-BR') : '—');

function confirmBox({ title, text, yes, danger, onYes }) {
  openDialog(close => h('div', { class: 'dialog-body' }, h('h2', {}, title), h('p', {}, text),
    h('div', { class: 'dialog-actions' },
      h('button', { class: 'btn plain small', type: 'button', onclick: close }, 'Cancelar'),
      h('button', { class: `btn small${danger ? ' danger' : ''}`, type: 'button', onclick: () => { close(); onYes(); } }, yes))));
}

export function adminView() {
  if (!conta.isAdmin) return null;
  // montada com os componentes do design system (css/ds.css)
  const stats = h('div', { class: 'stats' });
  const list = h('div', {}, h('p', { class: 'cluster muted', role: 'status' }, h('span', { class: 'spinner', 'aria-hidden': 'true' }), 'Carregando contas…'));
  const contagem = h('p', {});
  const filter = h('input', { type: 'search', placeholder: 'Buscar por usuário ou e-mail', autocomplete: 'off' });
  let users = [];

  const act = async (job, ok) => {
    try { await job(); toast(ok); await load(); } catch (e) { toast(e.message); }
  };
  // plano da conta: muda na hora (só o administrador consegue, conferido no banco)
  const planoSelect = u => h('select', { 'aria-label': `Plano de ${u.username}`, onchange: e => act(() => db.rpc('admin_set_plano', { uid: u.id, novo: e.target.value }), `Plano de ${u.username} mudado.`) },
    PLANOS.map(p => h('option', { value: p.id, selected: p.id === u.plano }, p.nome)));

  // conta de teste: só nome de usuário, senha e plano (sem e-mail)
  const tUser = h('input', { required: true, maxlength: 30, autocapitalize: 'none', spellcheck: false, placeholder: 'ex.: teste.gratuito' });
  const tPass = h('input', { type: 'password', required: true, minlength: 8, autocomplete: 'new-password' });
  const tPlano = h('select', {}, PLANOS.map(p => h('option', { value: p.id }, p.nome)));
  tUser.addEventListener('input', () => { tUser.value = tUser.value.toLowerCase().replace(/\s/g, ''); });
  const tBtn = h('button', { class: 'btn small', type: 'submit' }, icon('plus'), 'Criar conta de teste');
  const teste = h('section', { class: 'panel stack' },
    h('div', { class: 'section-head' }, h('h2', {}, 'Conta de teste'),
      h('p', {}, 'Para ver o site como um professor de cada plano. Não precisa de e-mail: entre só com o nome de usuário e a senha.')),
    h('form', { class: 'grid-auto', style: '--min: 200px; --gap: var(--sp-3); align-items: end', onsubmit: e => {
      e.preventDefault();
      tBtn.disabled = true;
      act(() => db.rpc('admin_criar_conta_teste', { usuario: tUser.value.trim(), senha: tPass.value, novo_plano: tPlano.value }), `Conta de teste ${tUser.value.trim()} criada.`)
        .finally(() => { tBtn.disabled = false; tPass.value = ''; });
    } },
      h('label', { class: 'field' }, 'Nome de usuário', tUser), h('label', { class: 'field' }, 'Senha (8 ou mais)', tPass),
      h('label', { class: 'field' }, 'Plano', tPlano), tBtn));

  const row = u => {
    const me = u.id === conta.profile.id;
    const admin = u.role === 'admin';
    return [
      h('span', {}, h('strong', {}, u.username), me && ' (você)'),
      u.email,
      admin ? 'Administrador' : 'Professor',
      h('span', { class: `badge ${u.active ? 'ok' : 'off'}` }, u.active ? 'Ativa' : 'Desativada'),
      admin ? 'Completo (administrador)' : u.plano == null ? '—' : planoSelect(u),
      String(u.turmas),
      date(u.created_at),
      date(u.last_sign_in_at),
      admin ? '—' : h('span', { class: 'cluster admin-actions' },
        h('button', { class: 'btn plain small', type: 'button', onclick: () => (u.active
          ? confirmBox({ title: `Desativar ${u.username}?`, text: 'A conta não conseguirá entrar até ser ativada de novo. Os dados são mantidos.', yes: 'Desativar', onYes: () => act(() => db.rpc('admin_set_active', { uid: u.id, ativo: false }), 'Conta desativada.') })
          : act(() => db.rpc('admin_set_active', { uid: u.id, ativo: true }), 'Conta ativada.')) }, u.active ? 'Desativar' : 'Ativar'),
        h('button', { class: 'btn plain small danger-text', type: 'button', onclick: () => confirmBox({ title: `Excluir ${u.username}?`, text: `A conta e todos os dados dela (${u.turmas} turma(s), aulas dadas, atividades, provas e partidas) serão apagados para sempre. Não dá para desfazer.`, yes: 'Excluir para sempre', danger: true, onYes: () => act(() => db.rpc('admin_delete_user', { uid: u.id }), 'Conta excluída.') }) }, 'Excluir')),
    ];
  };
  const draw = () => {
    const f = filter.value.trim().toLowerCase();
    const shown = users.filter(u => !f || u.username.includes(f) || (u.email ?? '').toLowerCase().includes(f));
    const profs = users.filter(u => u.role === 'professor');
    stats.replaceChildren(
      h('div', { class: 'stat' }, h('strong', {}, profs.length), h('span', {}, 'Professores')),
      h('div', { class: 'stat' }, h('strong', {}, profs.filter(u => u.active).length), h('span', {}, 'Ativos')),
      h('div', { class: 'stat' }, h('strong', {}, profs.filter(u => !u.active).length), h('span', {}, 'Desativados')));
    const contas = n => `${n} ${n === 1 ? 'conta' : 'contas'}`;
    contagem.textContent = f ? `${shown.length} de ${contas(users.length)}` : contas(users.length);
    list.replaceChildren(shown.length
      ? table(['Usuário', 'E-mail', 'Função', 'Situação', 'Plano', 'Turmas', 'Criada em', 'Último acesso', 'Ações'], shown.map(row))
      : h('p', { class: 'callout plain' }, 'Nenhuma conta encontrada.'));
  };
  async function load() {
    try { users = (await db.rpc('admin_list_users')).map(r => ({ id: r.user_id, username: r.user_name, email: r.email, role: r.user_role, active: r.is_on, created_at: r.created_at, last_sign_in_at: r.last_sign_in_at, turmas: Number(r.num_turmas), plano: r.plano ?? null })); draw(); } catch (e) { list.replaceChildren(h('p', { class: 'callout danger' }, e.message)); }
  }
  filter.addEventListener('input', draw);
  load();

  return h('div', { class: 'wrap enter stack admin' },
    h('div', { class: 'page-header' },
      h('div', {}, h('h1', {}, 'Professores'), h('p', {}, 'Contas cadastradas no site. Os dados de cada professor continuam visíveis só para ele.')),
      h('div', { class: 'cluster' },
        h('button', { class: 'btn plain small', type: 'button', onclick: () => go('feedback') }, icon('chat'), 'Feedback'),
        h('button', { class: 'btn plain small', type: 'button', onclick: load }, icon('repeat'), 'Atualizar'))),
    stats,
    h('section', { class: 'panel' },
      h('div', { class: 'section-head' }, h('h2', {}, 'Contas'), contagem),
      h('label', { class: 'field field-inline' }, 'Buscar', filter),
      list),
    teste);
}
