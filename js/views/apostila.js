// Aba Apostila: o texto da apostila oficial e, depois, a parte Complementar, só para leitura no site.
// Não há botão de PDF; impressão, cópia e "salvar página" ficam bloqueados nesta tela.
import { h, rich } from '../core/dom.js';
import { diagram } from '../components/diagram.js';
import { TITULO, SECOES } from '../content/oficial/apostila-texto.js';
import { SECOES_COMPLEMENTAR } from '../content/complementar-texto.js';
import { secaoApostilaLiberada, etiquetaPlano } from '../core/planos.js';
import { sumarioAtivo } from '../components/sumario-ativo.js';

// **negrito** e *itálico*
const inline = text => String(text).split('**').flatMap((part, i) => i % 2
  ? [h('strong', {}, part)]
  : part.split('*').map((p, j) => (j % 2 ? h('em', {}, p) : p)));

const BLOCO = {
  p: b => h('p', {}, inline(b.text)),
  h4: b => h('h4', b.id ? { id: `apo-${b.id}`, class: 'apo-ancora' } : {}, b.text),
  ul: b => h('ul', { class: 't-bullets' }, b.items.map(x => h('li', {}, h('span', {}, inline(x))))),
  ol: b => h('ol', { class: 'apo-ol' }, b.items.map(x => h('li', {}, inline(x)))),
  table: b => h('div', { class: 'table-scroll' }, h('table', { class: 'table' },
    h('thead', {}, h('tr', {}, b.head.map(c => h('th', {}, c)))),
    h('tbody', {}, b.rows.map(r => h('tr', {}, r.map(c => h('td', {}, rich(c)))))))),
  dia: b => h('figure', { class: 'apo-fig' }, diagram(b.fen, { arrows: b.arrows ?? [], ring: b.ring ?? [], shade: b.shade ?? [] }), h('figcaption', {}, b.legenda)),
  nota: b => h('div', { class: 'callout tip apo-nota' }, h('p', {}, inline(b.text))),
};

// Bloqueia atalhos de imprimir, salvar e copiar enquanto a aba estiver aberta.
function travar(page) {
  const keys = e => {
    if (!page.isConnected) return document.removeEventListener('keydown', keys, true);
    const k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && ['p', 's', 'c', 'x', 'a'].includes(k)) e.preventDefault();
  };
  document.addEventListener('keydown', keys, true);
  const stop = e => e.preventDefault();
  ['contextmenu', 'copy', 'cut', 'dragstart'].forEach(ev => page.addEventListener(ev, stop));
  // a impressão fica bloqueada pelo CSS geral (body sem .pode-imprimir)
}

// no plano Gratuito, só os assuntos de amostra aparecem; os outros mostram o plano que libera
const parte = (s, origem) => h('section', { id: `apo-${s.id}` },
  h('h2', {}, s.titulo, h('small', { class: 'apo-pag' }, origem)),
  secaoApostilaLiberada(s.id)
    ? s.blocos.map(b => BLOCO[b.k](b))
    : h('p', { class: 'callout plain plano-trava' }, etiquetaPlano('essencial'), ' Este assunto da apostila faz parte do plano Essencial.'));

/** #/apostila/:secao abre a aba já no assunto (seção ou peça) pedido. */
export function apostilaView({ secao } = {}) {
  const jump = id => () => document.getElementById(`apo-${id}`).scrollIntoView({ behavior: 'smooth' });
  // cabeçalho e sumário com os componentes do design system (css/ds.css)
  const page = h('article', { class: 'wrap ap apo enter' },
    h('header', { class: 'page-header' }, h('div', {}, h('h1', {}, 'Apostila'),
      h('p', {}, `“${TITULO}”: a base de todo o conteúdo do site, escrita para o professor que vai aprender e ensinar xadrez. Em cada assunto, primeiro entenda como funciona no jogo; depois, veja como ensinar. No fim, a parte Complementar traz coordenadas, história do xadrez, centro, táticas, aberturas, final de peões e relógio.`))),
    h('p', { class: 'callout plain' }, 'Material para leitura no site. Ele não pode ser baixado nem impresso. As caixas amarelas trazem dicas e pontos de atenção para a aula.'),
    h('div', { class: 'panel apo-sumario' },
      h('nav', { class: 'stack sm', 'aria-label': 'Assuntos da apostila' },
        h('h2', { class: 'group-title' }, 'Assuntos da apostila'),
        h('div', { class: 'cluster' }, SECOES.map(s => h('button', { class: 'tool', type: 'button', 'data-alvo': `apo-${s.id}`, onclick: jump(s.id) }, s.pag ? `${s.titulo} (${s.pag})` : s.titulo)))),
      h('nav', { class: 'stack sm', 'aria-label': 'Assuntos do Complementar' },
        h('h2', { class: 'group-title' }, 'Complementar'),
        h('div', { class: 'cluster' }, SECOES_COMPLEMENTAR.map(s => h('button', { class: 'tool', type: 'button', 'data-alvo': `apo-${s.id}`, onclick: jump(s.id) }, s.titulo))))),
    SECOES.map(s => parte(s, s.pag ? `Apostila, ${s.pag}` : 'Orientações ao professor')),
    h('h2', { class: 'section-title apo-parte', id: 'apo-complementar' }, 'Complementar'),
    SECOES_COMPLEMENTAR.map(s => parte(s, 'Complementar')));
  travar(page);
  // depois que o roteador volta ao topo, rola até o assunto pedido
  if (secao) setTimeout(() => page.querySelector(`#apo-${CSS.escape(secao)}`)?.scrollIntoView({ behavior: 'instant' }), 0);
  return page;
}
