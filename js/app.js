// Ponto de entrada: página inicial pública, acesso (login) e, depois de entrar, a área do professor.
// Só o necessário para a página inicial e a tela de entrar fica aqui; as telas de dentro estão em area.js.
import { setRouting } from './router.js';
import { loginView, setupView, loadingView } from './views/entrar.js';
import { landingView } from './views/inicio.js';
import { auth } from './core/supa.js';
import { guardarSite } from './core/offline.js';
import { conta } from './core/conta.js';
import { toast } from './components/ui.js';
import { h, icon } from './core/dom.js';
import { CONTATO_EMAIL, mailtoContato } from './core/contato.js';

const top = document.getElementById('topo');
const main = document.getElementById('conteudo');
const foot = document.getElementById('rodape');
let routing = false;

/** Fora da conta: página inicial pública e telas de acesso, sem o menu do professor. */
function outside(el) {
  setRouting(false);
  document.body.classList.remove('has-nav');
  document.body.classList.add('fora');
  document.documentElement.dataset.band = 's';
  top.replaceChildren();
  foot.replaceChildren();
  main.replaceChildren(el);
  window.scrollTo({ top: 0, behavior: 'instant' });
}
const showLanding = () => outside(landingView({ onLogin: (mode, plano) => showLogin({ mode, plano }) }));
const showLogin = ({ mode, notice, plano } = {}) => outside(loginView({ mode, notice, plano, onDone: () => enter(), onBack: showLanding }));

async function enter(message) {
  outside(loadingView('Abrindo a sua conta…'));
  try {
    await conta.start();
  } catch (e) {
    return showLogin({ notice: e.message });
  }
  if (!conta.logged) return auth.expirou ? showLogin({ notice: EXPIROU }) : showLanding();
  if (conta.offline) toast('Sem internet: abrindo as turmas guardadas neste aparelho. O que você mudar agora não será gravado.');
  else if (message) toast(message);
  if (routing) return setRouting(true);
  routing = true;
  setRouting(true);
  try {
    const { iniciarArea } = await import('./area.js');
    iniciarArea({ main, top, foot });
  } catch (e) {
    // sem internet na primeira visita (as telas ainda não foram guardadas no aparelho)
    console.error(e);
    routing = false;
    return showLogin({ notice: 'Não foi possível abrir a sua conta agora. Confira a internet e tente de novo.' });
  }
}

// Sessão recusada no meio do uso: abre a tela de entrar com o aviso. Depois de entrar,
// o professor volta para a mesma página (o endereço é mantido).
const EXPIROU = 'Sua sessão expirou. Entre de novo para continuar.';
window.addEventListener('sessao-expirou', async () => {
  if (!conta.logged) return; // ao abrir o site, quem decide é enter()
  await conta.signOut();
  showLogin({ notice: EXPIROU });
});

export async function signOut() {
  await conta.signOut();
  history.replaceState(null, '', location.pathname);
  showLogin({ notice: 'Você saiu da sua conta.' });
}

// Botão de voltar ao topo: aparece em todas as abas depois de rolar um pouco a página.
const toTop = h('button', { class: 'to-top', type: 'button', 'aria-label': 'Voltar ao topo', title: 'Voltar ao topo', onclick: () => window.scrollTo({ top: 0, behavior: 'smooth' }) }, icon('next'));
// Contato por e-mail: fica no canto da tela em todas as páginas (menos na projeção e na impressão).
const contato = h('a', { class: 'contato-flutuante', href: mailtoContato(), 'aria-label': `Entrar em contato por e-mail: ${CONTATO_EMAIL}`, title: `Escreva para ${CONTATO_EMAIL}` },
  icon('mail'), h('span', { class: 'contato-flutuante-txt' }, 'Contato'));
document.body.append(contato, toTop);
const paintTop = () => toTop.classList.toggle('on', document.body.classList.contains('has-nav') && window.scrollY > 300);
window.addEventListener('scroll', paintTop, { passive: true });
window.addEventListener('hashchange', () => setTimeout(paintTop, 50));

async function boot() {
  guardarSite();
  if (!conta.configured) return outside(setupView());
  outside(loadingView());
  let link = null;
  try { link = await auth.fromLink(); } catch (e) { link = { error: e.message }; }
  if (link?.error) return showLogin({ notice: link.error });
  if (link?.type === 'recovery') return outside(loginView({ mode: 'nova-senha', onDone: msg => enter(msg) }));
  enter(link?.type === 'signup' ? 'E-mail confirmado. Bem-vindo!' : undefined);
}
boot();