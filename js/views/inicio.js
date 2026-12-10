// Página inicial pública (quem ainda não entrou): proposta, públicos, benefícios e rodapé.
// Só dados reais do site: as quantidades vêm do próprio conteúdo das aulas.
import { h, icon } from '../core/dom.js';
import { pieceEl } from '../components/pieces.js';
import { levels, complementares } from '../content/levels.js';
import { siteFooter } from './rodape.js';
import { PLANOS, textoAnual, COMPARACAO } from '../core/planos.js';

// contato para pacotes de escolas e projetos (aparece abaixo da tabela de planos)
// WHATSAPP: só números, com 55 e o DDD (ex.: '5511912345678'). Preenchido, o link abre o WhatsApp;
// vazio, abre o e-mail.
const WHATSAPP = '5519999511992'; // (19) 99951-1992
const CONTATO = 'caroline.mlopes98@gmail.com';
const MSG_ESCOLA = 'Reino do Xadrez: acesso para escola ou projeto';
// mensagem que já vem escrita na conversa do WhatsApp
const MSG_WHATSAPP = 'Olá, gostaria de falar sobre a plataforma Reino do Xadrez no uso de escolas e projetos.';
const linkContato = () => (WHATSAPP
  ? { href: `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(MSG_WHATSAPP)}`, target: '_blank', rel: 'noopener' }
  : { href: `mailto:${CONTATO}?subject=${encodeURIComponent(MSG_ESCOLA)}` });

const SECOES = [
  ['proposta', 'book', 'Proposta'],
  ['publicos', 'users', 'Para quem'],
  ['beneficios', 'medal', 'Benefícios'],
  ['como-funciona', 'map', 'Como funciona'],
  ['planos', 'crown', 'Planos'],
];

const BENEFICIOS = [
  ['screen', 'Aulas prontas para projetar', 'Cada aula vira uma apresentação para a sala: explicação, tabuleiro grande e perguntas para a turma responder junto.'],
  ['doc', 'Apostila oficial como base', 'Todo o conteúdo segue a apostila básica de 10 páginas. O que vai além dela fica separado em Complementar.'],
  ['bulb', 'Material de apoio ao professor', 'Para cada aula: o que ensinar, como conduzir, dicas e cuidados, para preparar a aula com segurança.'],
  ['users', 'Turmas e acompanhamento', 'Marque as aulas dadas e gere atividades só com o que a turma já estudou. Veja acertos e o que precisa de revisão.'],
  ['print', 'Provas e folhas impressas', 'Provas de 10 questões com gabarito, folhas de revisão e folha de anotação de partidas, prontas para imprimir.'],
  ['crown', 'Prática no tabuleiro', 'Exercícios de xeque-mate, tabuleiro livre para montar posições e partidas contra o computador.'],
];

const PASSOS = [
  ['user', 'Crie a sua conta', 'O cadastro pede só nome de usuário, e-mail e senha. Cada professor tem um espaço só seu.'],
  ['users', 'Cadastre as turmas', 'Informe a série e a quantidade de alunos. Se quiser, registre os nomes.'],
  ['screen', 'Dê a aula e acompanhe', 'Projete a aula, aplique atividades e provas e veja o desempenho de cada turma.'],
];

// Planos: os mesmos da conta (js/core/planos.js). Com preco null, aparece "Valor em breve".
// Comparação dos planos: a tabela (COMPARACAO) fica em js/core/planos.js, ao lado das regras de cada plano.
// Célula: incluído (check), limite exato (texto em destaque) ou não incluído (cadeado), sempre com texto para leitor de tela.
function celulaPlano(x) {
  if (x === true) return h('span', { class: 'plan-ok' }, icon('check'), h('span', { class: 'sr-only' }, 'Incluído'));
  if (x === false) return h('span', { class: 'plan-no' }, icon('lock'), h('span', {}, 'Não incluído'));
  return h('span', { class: 'plan-limite' }, x);
}

const irPara = id => e => {
  e?.preventDefault?.();
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

/** onLogin(mode, plano): abre a tela de acesso ('entrar' ou 'cadastro'), com o plano já marcado no cadastro. */
export function landingView({ onLogin }) {
  const iniciantes = levels.find(l => l.id === 'em1')?.aulas.length ?? 0;
  const intermediarios = levels.find(l => l.id === 'em2')?.aulas.length ?? 0;
  const total = iniciantes + intermediarios + complementares.length;

  // ---------- cabeçalho ----------
  const toggle = h('button', { class: 'menu-btn', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'menu-inicio', 'aria-label': 'Abrir o menu' }, icon('menu'));
  const bar = h('header', { class: 'topnav site-nav' }, h('div', { class: 'topnav-in' },
    h('a', { class: 'brand', href: '#', onclick: e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
      h('img', { src: 'assets/icone.svg', alt: '' }), h('span', {}, h('strong', {}, 'Reino do Xadrez'), h('small', {}, 'para professores'))),
    h('nav', { class: 'nav', id: 'menu-inicio', 'aria-label': 'Seções da página' }, SECOES.map(([id, ic, label]) =>
      h('a', { href: `#${id}`, onclick: e => { abrir(false); irPara(id)(e); } }, icon(ic), h('span', {}, label))),
      // no celular, o acesso também fica dentro do menu
      h('div', { class: 'nav-cta' },
        h('button', { class: 'btn plain on-dark', type: 'button', onclick: () => onLogin('entrar') }, 'Entrar'),
        h('button', { class: 'btn', type: 'button', onclick: () => onLogin('cadastro') }, 'Criar conta'))),
    h('div', { class: 'top-side' },
      h('button', { class: 'btn plain on-dark small', type: 'button', onclick: () => onLogin('entrar') }, 'Entrar'),
      h('button', { class: 'btn small site-cta', type: 'button', onclick: () => onLogin('cadastro') }, 'Criar conta'),
      toggle)));
  const abrir = on => {
    bar.classList.toggle('open', on);
    toggle.setAttribute('aria-expanded', String(on));
    toggle.setAttribute('aria-label', on ? 'Fechar o menu' : 'Abrir o menu');
    toggle.replaceChildren(icon(on ? 'close' : 'menu'));
  };
  toggle.addEventListener('click', () => abrir(!bar.classList.contains('open')));
  // fecha com Esc ou tocando fora do menu
  const fora = e => {
    if (!bar.isConnected) return document.removeEventListener('click', fora, true), document.removeEventListener('keydown', esc);
    if (bar.classList.contains('open') && !bar.contains(e.target)) abrir(false);
  };
  const esc = e => { if (e.key === 'Escape' && bar.classList.contains('open')) { abrir(false); toggle.focus(); } };
  document.addEventListener('click', fora, true);
  document.addEventListener('keydown', esc);

  // ---------- conteúdo ----------
  const intro = (eyebrow, title, text) => h('div', { class: 'section-intro' },
    h('p', { class: 'eyebrow' }, eyebrow), h('h2', {}, title), text && h('p', {}, text));
  const lista = itens => h('ul', { class: 'check-list' }, itens.map(t => h('li', {}, icon('check'), h('span', {}, t))));

  const page = h('div', { class: 'landing' },
    h('div', { class: 'wrap stack lg' },
      // destaque
      h('section', { class: 'hero hero-lg', 'aria-labelledby': 'titulo-inicio' },
        h('div', { class: 'hero-text' },
          h('p', { class: 'hero-eyebrow' }, 'Plataforma de ensino de xadrez'),
          h('h1', { id: 'titulo-inicio' }, 'Ensine xadrez ', h('span', {}, 'aula por aula')),
          h('p', {}, 'Aulas prontas para projetar, material de apoio para o professor, atividades e provas, tudo baseado na apostila oficial, do 1º ano ao Ensino Médio.'),
          h('div', { class: 'cluster' },
            h('button', { class: 'btn', type: 'button', onclick: () => onLogin('cadastro') }, icon('plus'), 'Criar conta'),
            h('button', { class: 'btn plain on-dark', type: 'button', onclick: () => onLogin('entrar') }, 'Já tenho conta')),
          h('ul', { class: 'hero-facts' },
            h('li', {}, h('strong', {}, total), ' aulas'),
            h('li', {}, h('strong', {}, '10'), ' páginas de apostila'),
            h('li', {}, h('strong', {}, '3'), ' faixas de série'))),
        h('div', { class: 'hero-pieces', 'aria-hidden': 'true' }, ['wP', 'wN', 'wK', 'wQ', 'wP'].map(pieceEl))),

      // proposta
      h('section', { class: 'landing-section', id: 'proposta' },
        intro('A proposta', 'Tudo o que a aula de xadrez precisa, num lugar só',
          'O Reino do Xadrez reúne o conteúdo, a apresentação para a sala e o acompanhamento das turmas. O professor chega na aula sabendo o que ensinar, como ensinar e como verificar o que os alunos aprenderam.'),
        h('div', { class: 'proposal' },
          h('div', { class: 'stat-row' },
            h('div', { class: 'stat stat-icon' }, h('span', { class: 'stat-ic' }, pieceEl('wP')), h('span', {}, h('strong', {}, iniciantes), h('span', {}, 'aulas para Iniciantes'))),
            h('div', { class: 'stat stat-icon' }, h('span', { class: 'stat-ic' }, pieceEl('wN')), h('span', {}, h('strong', {}, intermediarios), h('span', {}, 'aulas para Intermediários'))),
            h('div', { class: 'stat stat-icon' }, h('span', { class: 'stat-ic' }, pieceEl('wQ')), h('span', {}, h('strong', {}, complementares.length), h('span', {}, 'aulas complementares')))),
          h('ol', { class: 'flow' },
            h('li', {}, h('strong', {}, 'Prepare'), h('span', {}, 'Leia o material de apoio e a apostila da aula.')),
            h('li', {}, h('strong', {}, 'Ensine'), h('span', {}, 'Projete a aula com o tabuleiro grande e as perguntas.')),
            h('li', {}, h('strong', {}, 'Pratique'), h('span', {}, 'Use o tabuleiro livre e os exercícios de xeque-mate.')),
            h('li', {}, h('strong', {}, 'Avalie'), h('span', {}, 'Aplique atividades e provas e acompanhe cada turma.'))))),

      // públicos
      h('section', { class: 'landing-section', id: 'publicos' },
        intro('Para quem é', 'Feito para dois tipos de professor', null),
        h('div', { class: 'audience' },
          h('article', { class: 'audience-card' },
            h('span', { class: 'audience-ic', 'aria-hidden': 'true' }, pieceEl('wK')),
            h('h3', {}, 'Professores de xadrez'),
            h('p', {}, 'Para quem já ensina e quer ganhar tempo com aulas organizadas e turmas acompanhadas de perto.'),
            lista(['Aulas em sequência, com recomendação por série', 'Atividades geradas só com o que a turma estudou', 'Provas, notas e desempenho de cada aluno', 'Projeção pronta para a sala, em tela cheia'])),
          h('article', { class: 'audience-card alt' },
            h('span', { class: 'audience-ic', 'aria-hidden': 'true' }, pieceEl('wP')),
            h('h3', {}, 'Iniciantes no ensino'),
            h('p', {}, 'Para quem vai dar aulas de xadrez pela primeira vez, mesmo sem experiência como professor do jogo.'),
            lista(['Material de apoio explica cada aula passo a passo', 'Dicas e cuidados para não errar na explicação', 'Apostila oficial como referência sempre à mão', 'Comece pela aula 1 e siga a ordem sugerida'])))),

      // benefícios
      h('section', { class: 'landing-section', id: 'beneficios' },
        intro('Benefícios', 'Por que usar o Reino do Xadrez', 'Menos tempo preparando material, mais tempo ensinando.'),
        h('div', { class: 'feature-grid' },BENEFICIOS.map(([ic, t, d]) =>
          h('article', { class: 'feature-card' }, h('span', { class: 'feature-ic', 'aria-hidden': 'true' }, icon(ic)), h('h3', {}, t), h('p', {}, d))))),

      // como funciona
      h('section', { class: 'landing-section', id: 'como-funciona' },
        intro('Como funciona', 'Comece em três passos', null),
        h('ol', { class: 'steps' }, PASSOS.map(([ic, t, d], i) =>
          h('li', { class: 'step' }, h('span', { class: 'step-n' }, i + 1), h('span', { class: 'feature-ic', 'aria-hidden': 'true' }, icon(ic)), h('h3', {}, t), h('p', {}, d))))),

      // planos
      h('section', { class: 'landing-section', id: 'planos' },
        intro('Planos', 'Escolha o plano da sua escola', 'Comece pelo Gratuito e mude de plano quando quiser.'),
        h('div', { class: 'plans' }, PLANOS.map(pl =>
          h('article', { class: `plan-card${pl.destaque ? ' destaque' : ''}`, 'aria-labelledby': `plano-${pl.id}` },
            pl.destaque && h('span', { class: 'plan-tag' }, pl.destaque),
            h('h3', { id: `plano-${pl.id}` }, pl.nome),
            h('p', { class: 'plan-price' }, pl.preco ?? 'Valor em breve', pl.mes && h('span', { class: 'plan-per' }, '/mês'), textoAnual(pl)),
            h('p', {}, pl.texto),
            h('button', { class: pl.destaque ? 'btn' : 'btn petrol', type: 'button', onclick: () => onLogin('cadastro', pl.id) }, 'Criar conta')))),
        h('div', { class: 'table-scroll' }, h('table', { class: 'plan-table' },
          h('caption', { class: 'sr-only' }, 'Comparação dos planos: o que entra em cada um'),
          h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Recursos'),
            PLANOS.map(pl => h('th', { scope: 'col', class: pl.destaque ? 'destaque' : null }, pl.nome,
              h('small', {}, pl.mes ? `${pl.preco}/mês` : pl.preco ?? 'Valor em breve'))))),
          h('tbody', {}, COMPARACAO.map(([nome, ...v]) => h('tr', {}, h('th', { scope: 'row' }, nome),
            v.map((x, i) => h('td', { class: PLANOS[i].destaque ? 'destaque' : null }, celulaPlano(x)))))))),
        h('p', { class: 'plan-legenda muted small' },
          h('span', { class: 'plan-ok' }, icon('check')), 'Incluído',
          h('span', { class: 'plan-limite' }, 'Limite'), 'O que o plano libera',
          h('span', { class: 'plan-no' }, icon('lock')), 'Não incluído'),
        // pacotes maiores (escolas e projetos), combinados por e-mail
        h('p', { class: 'plan-escola muted small' }, 'Precisa de acesso para uma escola ou projeto com vários alunos? ',
          h('a', linkContato(), 'Fale conosco'))),

      // chamada final
      h('section', { class: 'cta-band' },
        h('div', {}, h('h2', {}, 'Pronto para a próxima aula?'), h('p', {}, 'Crie a sua conta e tenha a primeira aula pronta para projetar ainda hoje.')),
        h('div', { class: 'cluster' },
          h('button', { class: 'btn', type: 'button', onclick: () => onLogin('cadastro') }, 'Criar conta'),
          h('button', { class: 'btn plain on-dark', type: 'button', onclick: () => onLogin('entrar') }, 'Entrar')))),
    siteFooter({ links: SECOES.map(([id, , label]) => [label, irPara(id)]), onLogin }));

  return h('div', { class: 'landing-page' }, bar, page);
}
