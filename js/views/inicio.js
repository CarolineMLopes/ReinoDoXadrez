// Página inicial pública (quem ainda não entrou). Direção de arte "Sala de projeção":
// o topo é o palco escuro com a aula projetada; as seções seguintes são claras e a chamada final volta ao palco.
// Só dados reais do site: os números vêm de js/content/numeros.js (conferido por js/dev/validar.js)
// e a tela projetada usa o texto da aula 2 (o peão), igual a js/content/oficial/licoes.js.
// Não importa o conteúdo das aulas: a página precisa abrir rápido na primeira visita.
import { h, icon } from '../core/dom.js';
import { pieceEl } from '../components/pieces.js';
import { NUMEROS } from '../content/numeros.js';
import { siteFooter } from './rodape.js';
import { mailtoContato } from '../core/contato.js';
import { abrirContato } from './contato.js';
import { PLANOS, textoAnual, COMPARACAO, exclusivosCompleto } from '../core/planos-dados.js';

// contato para pacotes de escolas e projetos (aparece abaixo da tabela de planos)
// WHATSAPP: só números, com 55 e o DDD (ex.: '5511912345678'). Preenchido, o link abre o WhatsApp;
// vazio, abre o e-mail.
const WHATSAPP = '5519999511992'; // (19) 99951-1992
const MSG_ESCOLA = 'Reino do Xadrez: acesso para escola ou projeto';
// mensagem que já vem escrita na conversa do WhatsApp
const MSG_WHATSAPP = 'Olá, gostaria de falar sobre a plataforma Reino do Xadrez no uso de escolas e projetos.';
const linkContato = () => (WHATSAPP
  ? { href: `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(MSG_WHATSAPP)}`, target: '_blank', rel: 'noopener' }
  : { href: mailtoContato(MSG_ESCOLA) });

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

const FLUXO = [
  ['Prepare', 'Leia o material de apoio e a apostila da aula.'],
  ['Ensine', 'Projete a aula com o tabuleiro grande e as perguntas.'],
  ['Pratique', 'Use o tabuleiro livre e os exercícios de xeque-mate.'],
  ['Avalie', 'Aplique atividades e provas e acompanhe cada turma.'],
];

// Texto do botão de cada plano: todos criam a conta com o plano já marcado no cadastro.
const CTA_PLANO = { gratuito: 'Começar grátis', essencial: 'Criar conta no Essencial', completo: 'Criar conta no Completo' };

// Célula da tabela de planos: incluído (check), limite exato (texto em destaque) ou não incluído (cadeado),
// sempre com texto para leitor de tela.
function celulaPlano(x) {
  if (x === true) return h('span', { class: 'plan-ok' }, icon('check'), h('span', { class: 'sr-only' }, 'Incluído'));
  if (x === false) return h('span', { class: 'plan-no' }, icon('lock'), h('span', {}, 'Não incluído'));
  return h('span', { class: 'plan-limite' }, x);
}

const irPara = id => e => {
  e?.preventDefault?.();
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

// ---------- tela projetada do palco: a aula 2 (o peão), primeiro passo de "1. Movimento" ----------
// Posição da lição: peões em c2 e f2; casas de saída marcadas (c3, c4, f3, f4); o peão de f2 anda duas casas.
const COLUNAS = 'abcdefgh';
function telaProjetada() {
  const casas = [];
  for (let linha = 8; linha >= 1; linha--) {
    for (let c = 0; c < 8; c++) {
      const nome = `${COLUNAS[c]}${linha}`;
      const escura = (c + linha) % 2 === 1;
      casas.push(h('span', { class: `casa${escura ? ' escura' : ''}${['c3', 'c4', 'f3', 'f4'].includes(nome) ? ' marcada' : ''}` },
        nome === 'c2' ? pieceEl('wP') : null));
    }
  }
  return h('figure', { class: 'palco-tela', 'aria-label': 'Exemplo de aula projetada: aula 2, o peão' },
    h('div', { class: 'palco-tela-texto' },
      h('p', { class: 'palco-tela-aula' }, 'Aula 2 · Iniciantes'),
      h('h2', {}, 'Peão e a Guerra dos Peões'),
      h('p', {}, 'O peão só anda ', h('strong', {}, 'para frente'), ', como um soldado marchando.'),
      h('p', { class: 'palco-tela-passo' }, 'Na saída, o peão pode andar ', h('strong', {}, 'uma casa'), ' ou ', h('strong', {}, 'duas casas'), '.')),
    h('div', { class: 'palco-tabuleiro', 'aria-hidden': 'true' },
      ...casas,
      // o peão de f2 é desenhado por cima da grade para poder andar até f4
      h('span', { class: 'palco-peao' }, pieceEl('wP'))));
}

/** onLogin(mode, plano): abre a tela de acesso ('entrar' ou 'cadastro'), com o plano já marcado no cadastro. */
export function landingView({ onLogin }) {
  const cadastro = (plano = 'gratuito') => () => onLogin('cadastro', plano);

  // ---------- cabeçalho ----------
  const toggle = h('button', { class: 'menu-btn', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'menu-inicio', 'aria-label': 'Abrir o menu' }, icon('menu'));
  const bar = h('header', { class: 'topnav site-nav' }, h('div', { class: 'topnav-in' },
    h('a', { class: 'brand', href: '#', onclick: e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
      h('img', { src: 'assets/icone.svg', alt: '', width: 44, height: 44 }), h('span', {}, h('strong', {}, 'Reino do Xadrez'), h('small', {}, 'para professores'))),
    h('nav', { class: 'nav', id: 'menu-inicio', 'aria-label': 'Seções da página' }, SECOES.map(([id, ic, label]) =>
      h('a', { href: `#${id}`, onclick: e => { abrir(false); irPara(id)(e); } }, icon(ic), h('span', {}, label))),
      // no celular, o acesso também fica dentro do menu
      h('div', { class: 'nav-cta' },
        h('button', { class: 'btn plain on-dark', type: 'button', onclick: () => onLogin('entrar') }, 'Entrar'),
        h('button', { class: 'btn', type: 'button', onclick: cadastro() }, 'Começar grátis'))),
    h('div', { class: 'top-side' },
      h('button', { class: 'btn plain on-dark small', type: 'button', onclick: () => onLogin('entrar') }, 'Entrar'),
      h('button', { class: 'btn small site-cta', type: 'button', onclick: cadastro() }, 'Começar grátis'),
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

  // ---------- peças da página ----------
  const intro = (eyebrow, title, text, extra = '') => h('div', { class: `section-intro ${extra}`.trim(), 'data-revela': '' },
    h('p', { class: 'eyebrow' }, eyebrow), h('h2', {}, title), text && h('p', {}, text));
  const lista = itens => h('ul', { class: 'check-list' }, itens.map(t => h('li', {}, icon('check'), h('span', {}, t))));

  // ---------- palco (primeira dobra) ----------
  const palco = h('section', { class: 'palco', 'aria-labelledby': 'titulo-inicio' },
    h('div', { class: 'palco-luz', 'aria-hidden': 'true' }),
    h('div', { class: 'palco-in' },
      h('p', { class: 'palco-selo' }, pieceEl('wP'), 'Plataforma de ensino de xadrez para professores'),
      h('h1', { id: 'titulo-inicio' }, 'A aula de xadrez ', h('span', {}, 'pronta para projetar')),
      h('p', { class: 'palco-lead' }, 'Aulas prontas para projetar, material de apoio para o professor, atividades e provas, tudo baseado na apostila oficial, do 1º ano ao Ensino Médio.'),
      h('div', { class: 'palco-acoes' },
        h('button', { class: 'btn', type: 'button', onclick: cadastro() }, 'Começar grátis', icon('next')),
        h('a', { class: 'btn plain on-dark', href: '#como-funciona', onclick: irPara('como-funciona') }, 'Ver como funciona')),
      h('ul', { class: 'palco-fatos' },
        h('li', {}, h('strong', {}, NUMEROS.total), ' aulas'),
        h('li', {}, h('strong', {}, NUMEROS.paginasApostila), ' páginas de apostila'),
        h('li', {}, h('strong', {}, NUMEROS.faixasSerie), ' faixas de série'))),
    h('div', { class: 'palco-cena' }, telaProjetada()));

  const page = h('div', { class: 'landing landing-b' },
    palco,

    // proposta
    h('section', { class: 'faixa', id: 'proposta' }, h('div', { class: 'wrap proposta' },
      intro('A proposta', 'Tudo o que a aula de xadrez precisa, num lugar só',
        'O Reino do Xadrez reúne o conteúdo, a apresentação para a sala e o acompanhamento das turmas. O professor chega na aula sabendo o que ensinar, como ensinar e como verificar o que os alunos aprenderam.', 'a-esquerda'),
      h('dl', { class: 'numeros', 'data-revela': '' },
        h('div', {}, h('dt', {}, 'aulas para Iniciantes'), h('dd', {}, NUMEROS.iniciantes)),
        h('div', {}, h('dt', {}, 'aulas para Intermediários'), h('dd', {}, NUMEROS.intermediarios)),
        h('div', {}, h('dt', {}, 'aulas complementares'), h('dd', {}, NUMEROS.complementares))),
      h('ol', { class: 'trilha', 'data-revela': '' }, FLUXO.map(([t, d], i) =>
        h('li', {}, h('span', { class: 'trilha-n', 'aria-hidden': 'true' }, `0${i + 1}`), h('strong', {}, t), h('span', {}, d)))))),

    // públicos
    h('section', { class: 'faixa', id: 'publicos' }, h('div', { class: 'wrap stack lg' },
      intro('Para quem é', 'Feito para dois tipos de professor', null),
      h('div', { class: 'publicos' },
        h('article', { class: 'publico escuro', 'data-revela': '' },
          h('span', { class: 'publico-ic', 'aria-hidden': 'true' }, pieceEl('wK')),
          h('h3', {}, 'Professores de xadrez'),
          h('p', {}, 'Para quem já ensina e quer ganhar tempo com aulas organizadas e turmas acompanhadas de perto.'),
          lista(['Aulas em sequência, com recomendação por série', 'Atividades geradas só com o que a turma estudou', 'Provas, notas e desempenho de cada aluno', 'Projeção pronta para a sala, em tela cheia'])),
        h('article', { class: 'publico claro', 'data-revela': '' },
          h('span', { class: 'publico-ic', 'aria-hidden': 'true' }, pieceEl('wP')),
          h('h3', {}, 'Iniciantes no ensino'),
          h('p', {}, 'Para quem vai dar aulas de xadrez pela primeira vez, mesmo sem experiência como professor do jogo.'),
          lista(['Material de apoio explica cada aula passo a passo', 'Dicas e cuidados para não errar na explicação', 'Apostila oficial como referência sempre à mão', 'Comece pela aula 1 e siga a ordem sugerida']))))),

    // benefícios
    h('section', { class: 'faixa faixa-papel', id: 'beneficios' }, h('div', { class: 'wrap beneficios' },
      intro('Benefícios', 'Por que usar o Reino do Xadrez', 'Menos tempo preparando material, mais tempo ensinando.', 'a-esquerda'),
      h('ol', { class: 'beneficios-lista' }, BENEFICIOS.map(([ic, t, d]) =>
        h('li', { 'data-revela': '' }, h('span', { class: 'beneficio-ic', 'aria-hidden': 'true' }, icon(ic)), h('h3', {}, t), h('p', {}, d)))))),

    // como funciona
    h('section', { class: 'faixa', id: 'como-funciona' }, h('div', { class: 'wrap stack lg' },
      intro('Como funciona', 'Comece em três passos', null),
      h('ol', { class: 'passos' }, PASSOS.map(([ic, t, d], i) =>
        h('li', { class: 'passo', 'data-revela': '' },
          h('span', { class: 'passo-n', 'aria-hidden': 'true' }, i + 1),
          h('span', { class: 'beneficio-ic', 'aria-hidden': 'true' }, icon(ic)),
          h('h3', {}, h('span', { class: 'sr-only' }, `Passo ${i + 1}: `), t), h('p', {}, d)))),
      h('div', { class: 'passos-acao', 'data-revela': '' },
        h('button', { class: 'btn', type: 'button', onclick: cadastro() }, 'Começar grátis'),
        h('a', { class: 'btn plain', href: '#planos', onclick: irPara('planos') }, 'Ver os planos')))),

    // planos
    h('section', { class: 'faixa faixa-papel', id: 'planos' }, h('div', { class: 'wrap stack lg' },
      intro('Planos', 'Escolha o plano da sua escola', 'Comece pelo Gratuito e mude de plano quando quiser.'),
      h('div', { class: 'plans' }, PLANOS.map(pl =>
        h('article', { class: `plan-card${pl.destaque ? ' destaque' : ''}`, 'aria-labelledby': `plano-${pl.id}`, 'data-revela': '' },
          pl.destaque && h('span', { class: 'plan-tag' }, pl.destaque),
          h('h3', { id: `plano-${pl.id}` }, pl.nome),
          h('p', { class: 'plan-price' }, pl.preco ?? 'Valor em breve', pl.mes && h('span', { class: 'plan-per' }, '/mês'), textoAnual(pl)),
          h('div', { class: 'plan-corpo' }, h('p', {}, pl.texto),
            pl.id === 'completo' && h('ul', { class: 'plan-exclusivos' }, exclusivosCompleto().map(x =>
              h('li', {}, h('span', { class: 'plan-exclusivo' }, 'Exclusivo'), h('span', {}, x))))),
          h('button', { class: pl.destaque ? 'btn' : 'btn petrol', type: 'button', onclick: cadastro(pl.id) }, CTA_PLANO[pl.id] ?? 'Criar conta')))),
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
      // pacotes maiores (escolas e projetos), combinados por WhatsApp ou e-mail
      h('p', { class: 'plan-escola muted small' }, 'Precisa de acesso para uma escola ou projeto com vários alunos? ',
        h('a', linkContato(), 'Fale conosco')))),

    // chamada final (volta ao palco)
    h('section', { class: 'palco palco-final', 'aria-labelledby': 'titulo-final' },
      h('div', { class: 'palco-luz', 'aria-hidden': 'true' }),
      h('div', { class: 'palco-in', 'data-revela': '' },
        h('h2', { id: 'titulo-final' }, 'Pronto para a ', h('span', {}, 'próxima aula'), '?'),
        h('p', { class: 'palco-lead' }, 'Crie a sua conta e tenha a primeira aula pronta para projetar ainda hoje.'),
        h('div', { class: 'palco-acoes' },
          h('button', { class: 'btn', type: 'button', onclick: cadastro() }, 'Começar grátis', icon('next')),
          h('button', { class: 'btn plain on-dark', type: 'button', onclick: () => onLogin('entrar') }, 'Já tenho conta')))),

    siteFooter({ links: SECOES.map(([id, , label]) => [label, irPara(id)]), onLogin, onContato: abrirContato }));

  // contato: fica no canto enquanto a pessoa percorre a página e abre o formulário de mensagem
  const contato = h('button', { class: 'contato-flutuante', type: 'button', 'aria-haspopup': 'dialog', onclick: abrirContato },
    icon('mail'), h('span', { class: 'contato-flutuante-txt' }, 'Contato'));
  const root = h('div', { class: 'landing-page' }, bar, page, contato);
  revelarAoRolar(root);
  return root;
}

// Entrada das seções ao rolar: cada bloco marcado com data-revela sobe e aparece uma vez.
// Sem IntersectionObserver ou com "reduzir movimento" ligado, tudo já aparece (o CSS só esconde com .revela-on).
function revelarAoRolar(root) {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.classList.add('revela-on');
  const obs = new IntersectionObserver(entradas => {
    for (const e of entradas) if (e.isIntersecting) { e.target.classList.add('visto'); obs.unobserve(e.target); }
  }, { rootMargin: '0px 0px -8% 0px', threshold: .12 });
  root.querySelectorAll('[data-revela]').forEach(el => obs.observe(el));
}
