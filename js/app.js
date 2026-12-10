// Ponto de entrada: acesso (login), rotas e cabeçalho.
import { startRouter, setRouting } from './router.js';
import { renderHeader } from './views/header.js';
import { hush } from './core/audio.js';
import { teacherView } from './views/teacher.js';
import { exercisesView } from './views/exercises.js';
import { apostilaView } from './views/apostila.js';
import { professorView } from './views/professor.js';
import { aprendaView, licaoView } from './views/aprenda.js';
import { ensinarView, ensinarLicaoView } from './views/ensinar.js';
import { materiaisView, materialView } from './views/materiais.js';
import { planosView, planoView } from './views/planos.js';
import { presentView } from './views/present.js';
import { apoioView } from './views/apoio.js';
import { freeBoardView } from './views/freeboard.js';
import { glossarioView } from './views/glossario.js';
import { turmasView, turmaView, acompanhamentoView } from './views/atividades.js';
import { relatorioView } from './views/relatorio.js';
import { fazerView } from './views/fazer.js';
import { ferramentasView, organizadorView, geradorView, bancoView, sequenciaView, pdfView } from './views/ferramentas.js';
import { campeonatoView } from './views/campeonato.js';
import { alunosView } from './views/alunos.js';
import { revisaoView } from './views/revisao.js';
import { lancarView } from './views/lancar.js';
import { provasView, novaProvaView, provaEditView } from './views/provas.js';
import { adminView } from './views/admin.js';
import { anotacaoView } from './views/anotacao.js';
import { xequeMateView } from './views/xequemate.js';
import { pratiqueView, praticaView, gincanaView } from './views/pratique.js';
import { jogosView, jogoView } from './views/jogos.js';
import { computadorView } from './views/computador.js';
import { aberturasView } from './views/aberturas.js';
import { designView } from './views/design.js';
import { loginView, setupView, loadingView } from './views/entrar.js';
import { landingView } from './views/inicio.js';
import { siteFooter } from './views/rodape.js';
import { openFeedback } from './views/feedback.js';
import { auth } from './core/supa.js';
import { guardarSite } from './core/offline.js';
import { conta } from './core/conta.js';
import { toast } from './components/ui.js';
import { h, icon } from './core/dom.js';
import { soPlano, bloqueioView, materialLiberado, licaoEnsinarLiberada, licaoJogarLiberada, aulaLiberada, categoriaLiberada, pratiqueLiberada, mateLiberado } from './core/planos.js';
import { licaoPorId as licaoEnsinar } from './content/ensinar/index.js';
import { licaoPorId as licaoJogar } from './content/aprenda/index.js';

const routes = [
  ['', teacherView],
  ['apostila', apostilaView],
  ['apostila/:secao', apostilaView],
  // Área do professor: Planos de aula, Aprenda a Jogar, Aprenda a Ensinar e Materiais didáticos
  ['professor', professorView],
  ['planos', planosView],
  ['planos/:aula/:faixa/:min', planoView, { print: true }],
  ['aprenda', aprendaView],
  ['aprenda/:licao', licaoView],
  ['ensinar', ensinarView],
  ['ensinar/:licao', ensinarLicaoView],
  ['materiais', materiaisView],
  ['materiais/:id', materialView, { print: true }],
  ['exercicios', exercisesView],
  ['tabuleiro', freeBoardView],
  ['glossario', glossarioView],
  ['tabuleiro/computador', computadorView],
  ['tabuleiro/aberturas', aberturasView],
  ['tabuleiro/aberturas/:abertura', aberturasView],
  // Pratique Xadrez (o Xeque-mate fica dentro dele)
  ['pratique', pratiqueView],
  ['pratique/jogos', jogosView],
  ['pratique/jogos/:jogo', jogoView],
  ['pratique/gincana', gincanaView, { bare: true }],
  ['pratique/:secao', praticaView, { bare: true }],
  ['xeque-mate', xequeMateView],
  ['xeque-mate/:cat', xequeMateView],
  ['atividades', turmasView],
  // print: as únicas telas que podem ser impressas (Planos de aula, Materiais didáticos, folha de anotação e provas)
  ['atividades/anotacao', anotacaoView, { print: true }],
  ['atividades/:turma/anotacao', anotacaoView, { print: true }],
  ['atividades/:turma/relatorio', relatorioView, { print: true }],
  // Ferramentas do professor (antes de :turma, para não confundir com o id de uma turma)
  ['atividades/ferramentas', ferramentasView],
  ['atividades/ferramentas/turmas', organizadorView],
  ['atividades/ferramentas/exercicios', geradorView, { print: true }],
  ['atividades/ferramentas/banco', bancoView, { print: true }],
  ['atividades/ferramentas/sequencia', sequenciaView, { print: true }],
  ['atividades/ferramentas/campeonato', campeonatoView, { print: true }],
  ['atividades/ferramentas/pdf', pdfView],
  ['atividades/:turma', turmaView],
  ['atividades/:turma/acompanhamento', acompanhamentoView],
  ['atividades/:turma/alunos', alunosView],
  ['atividades/:turma/revisao', revisaoView],
  ['atividades/:turma/lancar/:folha', lancarView],
  ['atividades/:turma/fazer', fazerView, { bare: true }],
  ['atividades/:turma/provas', provasView],
  ['atividades/:turma/provas/nova', novaProvaView],
  ['atividades/:turma/provas/:prova', provaEditView, { print: true }],
  ['aulas/:aula/apoio', apoioView],
  ['aulas/:aula/projetar', presentView, { bare: true }],
  ['projetar/:year/:mod/:lesson', presentView, { bare: true }],
  ['admin', adminView],
  // catálogo do design system (fora do menu)
  ['design', designView],
];

// ---------- planos: o que cada página exige (o resto abre em qualquer plano) ----------
const EXIGE = {
  planos: ['completo', 'Planos de aula'],
  'planos/:aula/:faixa/:min': ['completo', 'Planos de aula'],
  'atividades/ferramentas/turmas': ['completo', 'Organizador de turmas'],
  'atividades/ferramentas/sequencia': ['completo', 'Planejamento de aulas'],
  'atividades/ferramentas/campeonato': ['completo', 'Campeonato da sala'],
  'tabuleiro/aberturas': ['essencial', 'Treino de aberturas'],
  'tabuleiro/aberturas/:abertura': ['essencial', 'Treino de aberturas'],
};
// dentro de Turmas, abrem em qualquer plano: a folha de anotação, o painel de ferramentas, o PDF, o gerador e o banco
const ATIVIDADES_LIVRES = new Set(['atividades/anotacao', 'atividades/ferramentas', 'atividades/ferramentas/pdf', 'atividades/ferramentas/exercicios', 'atividades/ferramentas/banco']);
function comPlano([pattern, view, opts]) {
  const regra = EXIGE[pattern] ?? (pattern.startsWith('atividades') && !ATIVIDADES_LIVRES.has(pattern) ? ['completo', 'Turmas'] : null);
  const so = (ok, min, oque) => [pattern, p => (ok(p) ? view(p) : bloqueioView(min, oque)), opts];
  if (regra) return [pattern, soPlano(regra[0], view, regra[1]), opts];
  if (pattern === 'materiais/:id') return so(p => materialLiberado(p.id), 'essencial', 'Material para imprimir');
  if (pattern === 'aprenda/:licao') return so(p => !licaoJogar(p.licao) || licaoJogarLiberada(licaoJogar(p.licao)), 'essencial', 'Aprenda a Jogar');
  if (pattern === 'ensinar/:licao') return so(p => !licaoEnsinar(p.licao) || licaoEnsinarLiberada(licaoEnsinar(p.licao)), 'essencial', 'Aprenda a Ensinar');
  if (pattern === 'pratique/:secao') return so(p => pratiqueLiberada(p.secao), 'essencial', 'Pratique Xadrez');
  // sem categoria, o Xeque-mate abre no mate em 1; no Gratuito, abre na escadinha
  if (pattern === 'xeque-mate') return [pattern, p => view(mateLiberado('mate1') ? p : { ...p, cat: 'escadinha' }), opts];
  if (pattern === 'xeque-mate/:cat') return so(p => mateLiberado(p.cat), 'essencial', 'Xeque-mate');
  if (pattern.startsWith('aulas/:aula')) return so(p => aulaLiberada(p.aula), 'essencial', 'Aula');
  if (pattern === 'projetar/:year/:mod/:lesson') return so(p => categoriaLiberada(p.year), 'essencial', 'Aula');
  return [pattern, view, opts];
}

const top = document.getElementById('topo');
const main = document.getElementById('conteudo');
const foot = document.getElementById('rodape');
let routing = false;

/** Fora da conta: página inicial pública e telas de acesso, sem o menu do professor. */
function outside(el) {
  setRouting(false);
  document.body.classList.remove('has-nav');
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
  startRouter(routes.map(comPlano), main, ({ path, bare, print }) => {
    hush();
    // impressão só nos Planos de aula, nos Materiais didáticos, na folha de anotação e nas provas; nas outras telas o CSS bloqueia
    document.body.classList.toggle('pode-imprimir', Boolean(print));
    // visual sóbrio para o professor; a projeção escolhe o visual da idade da turma
    if (!bare) document.documentElement.dataset.band = 's';
    document.body.classList.toggle('has-nav', !bare);
    top.replaceChildren(...(bare ? [] : [renderHeader(path)]));
    foot.replaceChildren(...(bare ? [] : [siteFooter({ onFeedback: openFeedback })]));
  });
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
document.body.append(toTop);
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