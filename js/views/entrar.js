// Telas de acesso: entrar, criar conta, esqueci a senha e nova senha.
import { h, icon } from '../core/dom.js';
import { auth, db } from '../core/supa.js';
import { PLANOS, economiaAnual } from '../core/planos-dados.js';

const USER_RE = /^[a-z0-9_.-]{3,30}$/;

// Montadas com os componentes do design system. Direção "Sala de projeção": à esquerda o palco escuro
// com a marca e o que o professor encontra (textos da página inicial); à direita o formulário.
// No celular o palco vira uma faixa curta em cima, só com a marca.
const NO_SITE = ['Aulas prontas para projetar na sala', 'Material de apoio para preparar cada aula', 'Atividades, provas e acompanhamento das turmas'];
function shell(title, sub, ...kids) {
  return h('div', { class: 'auth-page enter' },
    h('aside', { class: 'auth-palco' },
      h('div', { class: 'palco-luz', 'aria-hidden': 'true' }),
      h('div', { class: 'auth-brand' }, h('img', { src: 'assets/icone.svg', alt: '', width: 40, height: 40 }), h('span', {}, 'Reino do Xadrez', h('small', {}, 'para professores'))),
      h('div', { class: 'auth-palco-texto' },
        h('p', { class: 'auth-palco-titulo' }, 'A aula de xadrez ', h('span', {}, 'pronta para projetar')),
        h('ul', { class: 'auth-palco-lista' }, NO_SITE.map(t => h('li', {}, icon('check'), t))))),
    h('div', { class: 'auth-lado' },
      h('div', { class: 'auth-card' },
        h('div', { class: 'stack sm' }, h('h1', {}, title), sub && h('p', { class: 'muted' }, sub)), ...kids)));
}
const field = (label, input, help) => h('label', { class: 'field' }, label, input, help && h('small', { class: 'field-hint' }, help));
const msgBox = () => h('p', { class: 'callout danger', role: 'alert', hidden: true });
const TOM = { error: 'danger', ok: 'ok', info: '' };
const show = (box, text, kind = 'error') => { box.hidden = !text; box.textContent = text ?? ''; box.dataset.kind = kind; box.className = `callout ${TOM[kind] ?? ''}`.trim(); };

/** Botão que mostra "Aguarde…" enquanto a ação roda. */
async function busy(btn, job) {
  const label = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Aguarde…';
  try { return await job(); } finally { btn.disabled = false; btn.textContent = label; }
}

/** onDone: chamado depois de entrar com sucesso. */
export function loginView({ mode = 'entrar', notice = '', plano = 'gratuito', onDone, onBack }) {
  const root = h('div');
  const render = (m, note = '') => {
    root.replaceChildren(SCREENS[m](note));
    // volta para a página inicial pública
    if (onBack) root.querySelector('.auth-card')?.prepend(h('button', { class: 'link-btn auth-back', type: 'button', onclick: onBack }, icon('back'), 'Voltar ao início'));
  };
  const tabs = current => h('div', { class: 'segmented auth-tabs', role: 'tablist' },
    [['entrar', 'Entrar'], ['cadastro', 'Criar conta']].map(([m, label]) =>
      h('button', { type: 'button', role: 'tab', 'aria-selected': String(m === current), onclick: () => render(m) }, label)));

  const SCREENS = {
    entrar(note) {
      const user = h('input', { required: true, autocomplete: 'username', autocapitalize: 'none', spellcheck: false, maxlength: 80 });
      const pass = h('input', { type: 'password', required: true, autocomplete: 'current-password' });
      const box = msgBox();
      const btn = h('button', { class: 'btn', type: 'submit' }, 'Entrar');
      if (note) show(box, note, 'info');
      return shell('Entrar', 'Área dos professores.', tabs('entrar'),
        h('form', { class: 'auth-form', onsubmit: e => { e.preventDefault(); busy(btn, async () => {
          try { await auth.signIn(user.value.trim().toLowerCase(), pass.value); await onDone(); } catch (err) { show(box, err.message); }
        }); } },
        field('Nome de usuário', user), field('Senha', pass), box, btn),
        h('button', { class: 'link-btn', type: 'button', onclick: () => render('recuperar') }, 'Esqueci a senha'));
    },

    cadastro() {
      const user = h('input', { required: true, autocomplete: 'username', maxlength: 30, pattern: '[a-z0-9_.\\-]{3,30}' });
      const email = h('input', { type: 'email', required: true, autocomplete: 'email' });
      const pass = h('input', { type: 'password', required: true, minlength: 8, autocomplete: 'new-password' });
      const again = h('input', { type: 'password', required: true, minlength: 8, autocomplete: 'new-password' });
      const box = msgBox();
      const btn = h('button', { class: 'btn', type: 'submit' }, 'Criar conta');
      // plano escolhido (vem marcado com o que a pessoa clicou na página inicial)
      const radios = PLANOS.map(p => h('input', { type: 'radio', name: 'plano', value: p.id, checked: p.id === plano, required: true }));
      const escolha = h('fieldset', { class: 'tp' }, h('legend', {}, 'Plano'),
        h('div', { class: 'plan-pick' }, PLANOS.map((p, i) => h('label', {}, radios[i],
          h('span', {}, h('strong', {}, p.nome), h('br'), h('small', {}, p.texto)),
          h('span', { class: 'plan-pick-preco' }, p.preco, p.mes ? '/mês' : '', p.anual && h('small', {}, `ou ${p.anual}/ano`), p.anual && h('small', { class: 'plan-economia' }, economiaAnual(p)))))));
      user.addEventListener('input', () => { user.value = user.value.toLowerCase().replace(/\s/g, ''); });
      return shell('Criar conta', 'Cada professor tem as próprias turmas, aulas dadas, atividades e provas.', tabs('cadastro'),
        h('form', { class: 'auth-form', onsubmit: e => { e.preventDefault(); busy(btn, async () => {
          const name = user.value.trim();
          if (!USER_RE.test(name)) return show(box, 'Nome de usuário: 3 a 30 letras minúsculas, números, ponto, traço ou sublinhado.');
          if (pass.value.length < 8) return show(box, 'A senha precisa ter pelo menos 8 caracteres.');
          if (pass.value !== again.value) return show(box, 'As duas senhas não são iguais.');
          try {
            if (!(await db.rpcPublic('username_available', { name }))) return show(box, 'Este nome de usuário já está em uso.');
            const escolhido = radios.find(r => r.checked)?.value;
            if (!escolhido) return show(box, 'Escolha um plano.');
            const { confirm } = await auth.signUp(email.value.trim(), pass.value, name, escolhido);
            if (confirm) return render('entrar', 'Conta criada! Enviamos um link para o seu e-mail: clique nele para confirmar e depois entre.');
            await onDone();
          } catch (err) { show(box, err.message); }
        }); } },
        field('Nome de usuário', user, 'Usado para entrar no site. Ex.: prof.ana'), field('E-mail', email, 'Usado para confirmar a conta e recuperar a senha.'),
        field('Senha', pass, 'Pelo menos 8 caracteres.'), field('Repita a senha', again), escolha, box, btn));
    },

    recuperar() {
      const email = h('input', { type: 'email', required: true, autocomplete: 'email' });
      const box = msgBox();
      const btn = h('button', { class: 'btn', type: 'submit' }, 'Enviar link');
      return shell('Esqueci a senha', 'Enviaremos um link para criar uma nova senha.',
        h('form', { class: 'auth-form', onsubmit: e => { e.preventDefault(); busy(btn, async () => {
          try { await auth.recover(email.value.trim()); show(box, 'Se houver uma conta com este e-mail, o link chegará em alguns minutos. Confira também o spam.', 'ok'); } catch (err) { show(box, err.message); }
        }); } },
        field('E-mail da conta', email), box, btn),
        h('button', { class: 'link-btn', type: 'button', onclick: () => render('entrar') }, h('span', {}, icon('back')), 'Voltar para entrar'));
    },

    'nova-senha'(note) {
      const pass = h('input', { type: 'password', required: true, minlength: 8, autocomplete: 'new-password' });
      const again = h('input', { type: 'password', required: true, minlength: 8, autocomplete: 'new-password' });
      const box = msgBox();
      const btn = h('button', { class: 'btn', type: 'submit' }, 'Salvar nova senha');
      if (note) show(box, note, 'info');
      return shell('Nova senha', 'Escolha a nova senha da sua conta.',
        h('form', { class: 'auth-form', onsubmit: e => { e.preventDefault(); busy(btn, async () => {
          if (pass.value.length < 8) return show(box, 'A senha precisa ter pelo menos 8 caracteres.');
          if (pass.value !== again.value) return show(box, 'As duas senhas não são iguais.');
          try { await auth.updatePassword(pass.value); await onDone('Senha alterada.'); } catch (err) { show(box, err.message); }
        }); } },
        field('Nova senha', pass, 'Pelo menos 8 caracteres.'), field('Repita a nova senha', again), box, btn));
    },
  };
  render(mode, notice);
  return root;
}

/** Aviso mostrado quando o site ainda não foi ligado a um projeto do Supabase. */
export function setupView() {
  return shell('Configuração pendente', null,
    h('p', {}, 'O site ainda não está ligado ao banco de dados. Preencha o endereço do projeto e a chave pública em ', h('code', {}, 'js/config.js'), '.'),
    h('p', { class: 'callout plain' }, 'O passo a passo está no LEIA-ME, na seção “Banco de dados e login”.'));
}

export const loadingView = (text = 'Carregando…') => h('div', { class: 'auth-page auth-carregando' }, h('p', { class: 'cluster muted', role: 'status' }, h('span', { class: 'spinner', 'aria-hidden': 'true' }), text));
