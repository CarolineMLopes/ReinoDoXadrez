// Área do professor (depois de entrar): todas as telas, as rotas, o que cada plano libera e o cabeçalho.
// Fica fora de app.js para a página inicial pública e a tela de entrar abrirem sem baixar as telas de dentro:
// app.js importa este arquivo só quando a conta é aberta.
import { renderHeader } from './views/header.js';
import { hush } from './core/audio.js';
import { teacherView } from './views/teacher.js';
import { exercisesView } from './views/exercises.js';
import { apostilaView } from './views/apostila.js';
import { professorView } from './views/professor.js';
import { aprendaView, licaoView } from './views/aprenda.js';
import { ensinarView, ensinarLicaoView, ensinarColaView, ensinarComprovanteView } from './views/ensinar.js';
import { materiaisView, materialView } from './views/materiais.js';
import { planosView, planoView } from './views/planos.js';
import { presentView } from './views/present.js';
import { projetarLicaoView } from './views/projetar-licao.js';
import { apoioView } from './views/apoio.js';
import { freeBoardView } from './views/freeboard.js';
import { turmasView, turmaView, acompanhamentoView } from './views/atividades.js';
import { fazerView } from './views/fazer.js';
import { ferramentasView, organizadorView, geradorView, bancoView, pdfView } from './views/ferramentas.js';
import { abrirCronograma } from './views/cronograma.js';
import { campeonatoView } from './views/campeonato.js';
import { alunosView } from './views/alunos.js';
import { revisaoView } from './views/revisao.js';
import { lancarView } from './views/lancar.js';
import { provasView, novaProvaView, provaEditView } from './views/provas.js';
import { adminView } from './views/admin.js';
import { feedbackCentralView } from './views/feedback-central.js';
import { anotacaoView } from './views/anotacao.js';
import { xequeMateView } from './views/xequemate.js';
import { pratiqueView, praticaView } from './views/pratique.js';
import { jogosView, jogoView } from './views/jogos.js';
import { computadorView } from './views/computador.js';
import { aberturasView } from './views/aberturas.js';
import { designView } from './views/design.js';
import { siteFooter } from './views/rodape.js';
import { openFeedback } from './views/feedback.js';
import { soPlano, bloqueioView, materialLiberado, licaoEnsinarLiberada, licaoJogarLiberada, aulaLiberada, categoriaLiberada, pratiqueLiberada, mateLiberado } from './core/planos.js';
import { licaoPorId as licaoEnsinar } from './content/ensinar/index.js';
import { licaoPorId as licaoJogar } from './content/aprenda/index.js';
import { startRouter } from './router.js';

const routes = [
  ['', teacherView],
  ['apostila', apostilaView],
  ['apostila/:secao', apostilaView],
  // Área do professor: Planos de aula, Aprenda a Jogar, Aprenda a Ensinar e Materiais didáticos
  ['professor', professorView],
  ['planos', planosView, { print: true }], // imprime o cronograma
  ['planos/:aula/:faixa/:min', planoView, { print: true }],
  ['aprenda', aprendaView],
  ['aprenda/:licao', licaoView],
  ['ensinar', ensinarView],
  ['ensinar/comprovante', ensinarComprovanteView, { print: true }],
  ['ensinar/:licao', ensinarLicaoView],
  ['ensinar/:licao/cola', ensinarColaView, { print: true }],
  ['materiais', materiaisView],
  ['materiais/:id', materialView, { print: true }],
  ['exercicios', exercisesView],
  ['tabuleiro', freeBoardView],
  ['tabuleiro/computador', computadorView],
  ['tabuleiro/aberturas', aberturasView],
  ['tabuleiro/aberturas/:abertura', aberturasView],
  // Pratique Xadrez (o Xeque-mate fica dentro dele)
  ['pratique', pratiqueView],
  ['pratique/jogos', jogosView],
  ['pratique/jogos/:jogo', jogoView],
  ['pratique/:secao', praticaView, { bare: true }],
  ['xeque-mate', xequeMateView],
  ['xeque-mate/:cat', xequeMateView],
  ['atividades', turmasView],
  // print: as únicas telas que podem ser impressas (Planos de aula, Materiais didáticos, folha de anotação, provas,
  // a cola de bolso e o comprovante do Aprenda a Ensinar)
  ['atividades/anotacao', anotacaoView, { print: true }],
  ['atividades/:turma/anotacao', anotacaoView, { print: true }],
  // Ferramentas do professor (antes de :turma, para não confundir com o id de uma turma)
  ['atividades/ferramentas', ferramentasView],
  ['atividades/ferramentas/turmas', organizadorView],
  ['atividades/ferramentas/exercicios', geradorView, { print: true }],
  ['atividades/ferramentas/banco', bancoView, { print: true }],
  // a Sequência didática virou o Cronograma das aulas (Planos de aula): o endereço antigo leva até ele
  ['atividades/ferramentas/sequencia', () => { abrirCronograma(); location.replace('#/planos'); return document.createElement('div'); }],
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
  ['projetar/aprenda/:licao', projetarLicaoView, { bare: true }],
  ['admin', adminView],
  ['feedback', () => feedbackCentralView()],
  ['feedback/:secao', p => feedbackCentralView(p)],
  // catálogo do design system (fora do menu)
  ['design', designView],
];

// ---------- planos: o que cada página exige (o resto abre em qualquer plano) ----------
const EXIGE = {
  planos: ['completo', 'Planos de aula'],
  'planos/:aula/:faixa/:min': ['completo', 'Planos de aula'],
  'atividades/ferramentas/turmas': ['completo', 'Organizador de turmas'],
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
  if (pattern === 'ensinar/:licao' || pattern === 'ensinar/:licao/cola') return so(p => !licaoEnsinar(p.licao) || licaoEnsinarLiberada(licaoEnsinar(p.licao)), 'essencial', 'Aprenda a Ensinar');
  if (pattern === 'pratique/:secao') return so(p => pratiqueLiberada(p.secao), 'essencial', 'Pratique Xadrez');
  // sem categoria, o Xeque-mate abre no mate em 1; no Gratuito, abre na escadinha
  if (pattern === 'xeque-mate') return [pattern, p => view(mateLiberado('mate1') ? p : { ...p, cat: 'escadinha' }), opts];
  if (pattern === 'xeque-mate/:cat') return so(p => mateLiberado(p.cat), 'essencial', 'Xeque-mate');
  if (pattern.startsWith('aulas/:aula')) return so(p => aulaLiberada(p.aula), 'essencial', 'Aula');
  if (pattern === 'projetar/:year/:mod/:lesson') return so(p => categoriaLiberada(p.year), 'essencial', 'Aula');
  return [pattern, view, opts];
}


/** Liga as rotas da área do professor. beforeRender troca o cabeçalho e o rodapé conforme a tela. */
export function iniciarArea({ main, top, foot }) {
  startRouter(routes.map(comPlano), main, ({ path, bare, print }) => {
    hush();
    // impressão só nos Planos de aula, nos Materiais didáticos, na folha de anotação e nas provas; nas outras telas o CSS bloqueia
    document.body.classList.toggle('pode-imprimir', Boolean(print));
    // a escolha "prova" ou "gabarito" de uma impressão não passa para a próxima tela
    // (alguns navegadores, como o Safari do iPad, nem sempre avisam que a impressão acabou)
    delete document.body.dataset.print;
    // visual sóbrio para o professor; a projeção escolhe o visual da idade da turma
    if (!bare) document.documentElement.dataset.band = 's';
    document.body.classList.toggle('has-nav', !bare);
    top.replaceChildren(...(bare ? [] : [renderHeader(path)]));
    foot.replaceChildren(...(bare ? [] : [siteFooter({ onFeedback: openFeedback })]));
  });
}
