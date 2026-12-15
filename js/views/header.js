import { h, icon } from '../core/dom.js';
import { store } from '../core/store.js';
import { openDialog, toast } from '../components/ui.js';
import { conta } from '../core/conta.js';
import { auth } from '../core/supa.js';
import { go } from '../router.js';
import { openFeedback, contarNovas, feedbackConfig } from './feedback.js';
import { planoAtual, planoPorId } from '../core/planos.js';

const LINKS = [
  ['', 'book', 'Aulas'],
  ['exercicios', 'target', 'Perguntas'],
  ['professor', 'user', 'Área do professor'],
  ['pratique', 'crown', 'Pratique'],
  ['tabuleiro', 'board', 'Tabuleiro'],
  ['apostila', 'doc', 'Apostila'],
];

// Turmas (atividades) também fica dentro da Área do professor
const AREA = ['planos', 'aprenda', 'ensinar', 'materiais', 'atividades'];

const marca = cls => h('a', { class: cls, href: '#/' }, h('img', { src: 'assets/icone.svg', alt: '' }),
  h('span', {}, h('strong', {}, 'Reino do Xadrez'), h('small', {}, 'para professores')));

/**
 * Barra superior fixa (verde, item atual em dourado): marca à esquerda, menu no meio, conta à direita.
 * No celular o menu vira um painel suspenso aberto pelo botão "Menu".
 */
export function renderHeader(path) {
  const raiz = path.split('/')[0];
  // as páginas de dentro da Área do professor acendem a aba dela
  const here = path.startsWith('aulas') ? '' : AREA.includes(raiz) ? 'professor' : raiz === 'xeque-mate' ? 'pratique' : raiz;
  const nome = conta.profile?.username ?? '';
  const papel = conta.isAdmin ? 'Administrador' : 'Professor';
  // administrador: o ícone de feedback abre a central de feedback, com o número de mensagens novas
  const adm = conta.isAdmin;
  const contador = () => h('span', { class: 'fb-count', hidden: true });
  const badges = adm ? [contador(), contador()] : [];
  if (adm) contarNovas().then(n => badges.forEach(b => { b.hidden = !n || !feedbackConfig().contadorMenu; b.textContent = n > 99 ? '99+' : String(n); b.setAttribute('aria-label', `${n} nova${n > 1 ? 's' : ''}`); }), () => {});
  const naCentral = raiz === 'feedback';
  const toggle = h('button', { class: 'menu-btn', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'menu-principal', 'aria-label': 'Abrir o menu' }, icon('menu'));
  const bar = h('header', { class: 'topnav' }, h('div', { class: 'topnav-in' },
    marca('brand'),
    h('nav', { class: 'nav', id: 'menu-principal', 'aria-label': 'Principal' }, LINKS.map(([href, ic, label]) =>
      h('a', { href: `#/${href}`, 'aria-current': here === href ? 'page' : null }, icon(ic), h('span', {}, label))),
      // no celular: atalhos que na barra ficam à direita
      h('div', { class: 'nav-extra' },
        adm
          ? h('a', { href: '#/feedback', 'aria-current': naCentral ? 'page' : null, onclick: () => abrir(false) }, icon('chat'), h('span', {}, 'Central de feedback'), badges[1])
          : h('button', { type: 'button', onclick: () => { abrir(false); openFeedback(); } }, icon('chat'), h('span', {}, 'Feedback e problemas')),
        h('button', { type: 'button', onclick: () => { abrir(false); openSettings(); } }, icon('gear'), h('span', {}, 'Ajustes')))),
    h('div', { class: 'top-side' },
      adm
        ? h('a', { class: 'icon-btn fb-btn fb-central', href: '#/feedback', 'aria-label': 'Central de feedback', title: 'Central de feedback', 'aria-current': naCentral ? 'page' : null }, icon('chat'), badges[0])
        : h('button', { class: 'icon-btn fb-btn', type: 'button', 'aria-label': 'Enviar feedback ou relatar problema', title: 'Feedback e problemas', onclick: openFeedback }, icon('chat')),
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Ajustes', title: 'Ajustes', onclick: openSettings }, icon('gear')),
      h('button', { class: 'user-chip', type: 'button', 'aria-label': `Conta: ${nome}`, 'aria-haspopup': 'dialog', onclick: openAccount },
        h('span', { class: 'avatar', 'aria-hidden': 'true' }, nome.slice(0, 1).toUpperCase() || icon('user')),
        h('span', { class: 'user-name' }, h('strong', {}, nome), h('small', {}, papel)),
        h('span', { class: 'chev', 'aria-hidden': 'true' }, icon('next'))),
      toggle)));

  // painel do celular: abre/fecha no botão, fecha ao escolher um item, com Esc ou clicando fora
  const abrir = on => {
    bar.classList.toggle('open', on);
    toggle.setAttribute('aria-expanded', String(on));
    toggle.setAttribute('aria-label', on ? 'Fechar o menu' : 'Abrir o menu');
    toggle.replaceChildren(icon(on ? 'close' : 'menu'));
  };
  toggle.addEventListener('click', () => abrir(!bar.classList.contains('open')));
  bar.querySelectorAll('.nav a').forEach(a => a.addEventListener('click', () => abrir(false)));
  const fora = e => {
    if (!bar.isConnected) return document.removeEventListener('click', fora, true), document.removeEventListener('keydown', esc);
    if (bar.classList.contains('open') && !bar.contains(e.target)) abrir(false);
  };
  const esc = e => { if (e.key === 'Escape' && bar.classList.contains('open')) { abrir(false); toggle.focus(); } };
  document.addEventListener('click', fora, true);
  document.addEventListener('keydown', esc);
  return bar;
}

function openSettings() {
  openDialog(close => h('div', { class: 'dialog-body' },
    h('h2', {}, 'Ajustes'),
    h('label', { class: 'switch' },
      h('span', {}, h('strong', {}, 'Sons'), h('small', {}, 'Efeitos sonoros na projeção e no tabuleiro.')),
      h('input', { type: 'checkbox', checked: store.settings.sound, onchange: e => store.setSetting('sound', e.target.checked) })),
    h('div', { class: 'dialog-actions' }, h('button', { class: 'btn small', type: 'button', onclick: close }, 'Pronto'))));
}

function openAccount() {
  const p = conta.profile;
  openDialog(close => h('div', { class: 'dialog-body' },
    h('h2', {}, p.username),
    // conta de teste não tem e-mail de verdade (termina em @teste.invalid)
    h('p', { class: 'account-name' }, [conta.email.endsWith('@teste.invalid') ? 'Conta de teste' : conta.email, conta.isAdmin ? 'Administrador' : 'Professor', `Plano ${planoPorId(planoAtual()).nome}`].join(' · ')),
    h('div', { class: 'dialog-actions', style: 'flex-wrap: wrap; justify-content: flex-start' },
      conta.isAdmin && h('button', { class: 'btn petrol small', type: 'button', onclick: () => { close(); go('admin'); } }, icon('users'), 'Professores'),
      h('button', { class: 'btn plain small', type: 'button', onclick: () => { close(); changePassword(); } }, icon('lock'), 'Trocar senha'),
      h('button', { class: 'btn plain small', type: 'button', onclick: () => { close(); openFeedback(); } }, icon('chat'), 'Feedback'),
      h('button', { class: 'btn small', type: 'button', onclick: async () => { close(); (await import('../app.js')).signOut(); } }, icon('exit'), 'Sair'))));
}

function changePassword() {
  const pass = h('input', { type: 'password', minlength: 8, required: true, autocomplete: 'new-password' });
  const again = h('input', { type: 'password', minlength: 8, required: true, autocomplete: 'new-password' });
  const msg = h('p', { class: 'callout danger', role: 'alert', hidden: true });
  const fail = text => { msg.hidden = false; msg.textContent = text; };
  openDialog(close => h('form', { class: 'dialog-body auth-form', onsubmit: async e => {
    e.preventDefault();
    if (pass.value.length < 8) return fail('A senha precisa ter pelo menos 8 caracteres.');
    if (pass.value !== again.value) return fail('As duas senhas não são iguais.');
    const btn = e.submitter; btn.disabled = true; btn.textContent = 'Aguarde…';
    try { await auth.updatePassword(pass.value); close(); toast('Senha alterada.'); } catch (err) { fail(err.message); btn.disabled = false; btn.textContent = 'Salvar'; }
  } },
  h('h2', {}, 'Trocar senha'),
  h('label', { class: 'field' }, 'Nova senha', pass), h('label', { class: 'field' }, 'Repita a nova senha', again), msg,
  h('div', { class: 'dialog-actions' }, h('button', { class: 'btn plain small', type: 'button', onclick: close }, 'Cancelar'), h('button', { class: 'btn small', type: 'submit' }, 'Salvar'))));
}