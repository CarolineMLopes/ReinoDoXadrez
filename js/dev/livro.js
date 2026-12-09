// Livro em PDF da apostila (só para a professora; não vai para o site publicado: js/dev fica fora da Netlify).
// Abre js/dev/livro.html no servidor local e o Chrome imprime em PDF (ver LEIA-ME).
// Usa o mesmo texto da aba Apostila (oficial + Complementar) e acrescenta diagramas explicativos.
import { h, rich } from '../core/dom.js';
import { diagram } from '../components/diagram.js';
import { TITULO, SECOES } from '../content/oficial/apostila-texto.js';
import { SECOES_COMPLEMENTAR } from '../content/complementar-texto.js';

const inline = text => String(text).split('**').flatMap((part, i) => i % 2
  ? [h('strong', {}, part)]
  : part.split('*').map((p, j) => (j % 2 ? h('em', {}, p) : p)));

// casas de uma linha, para sombrear
const FILES = 'abcdefgh';
const raio = (sq, dc, dr) => { const out = []; let c = FILES.indexOf(sq[0]) + dc; let r = +sq[1] + dr; while (c >= 0 && c < 8 && r >= 1 && r <= 8) { out.push(FILES[c] + r); c += dc; r += dr; } return out; };
const linhas = (sq, dirs) => dirs.flatMap(([dc, dr]) => raio(sq, dc, dr));
const RETAS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const vizinhas = sq => [...RETAS, ...DIAG].map(([dc, dr]) => raio(sq, dc, dr)[0]).filter(Boolean);
const coluna = f => [1, 2, 3, 4, 5, 6, 7, 8].map(r => f + r);
const fileira = r => [...FILES].map(f => f + r);
const d = (fen, legenda, o = {}) => ({ k: 'dia', fen, legenda, ...o });

// Diagramas extras do livro: [id da seção, título do h4 (ou '' = começo da seção), diagramas], postos no fim daquele trecho.
const EXTRAS = [
  ['tabuleiro', '', [
    d('8/8/8/8/8/8/8/8', 'Vertical: a coluna “e”, de e1 até e8.', { shade: coluna('e') }),
    d('8/8/8/8/8/8/8/8', 'Horizontal: a fileira 4, de a4 até h4.', { shade: fileira('4') }),
    d('8/8/8/8/8/8/8/8', 'Diagonal: de a1 até h8, só casas da mesma cor.', { shade: ['a1', ...raio('a1', 1, 1)] }),
    d('8/8/8/8/8/8/8/8', 'Nome da casa: letra da vertical + número da horizontal.', { labels: { e4: 'e4', a1: 'a1', h8: 'h8', c6: 'c6' } }),
  ]],
  ['pecas', 'Peão', [
    d('8/8/8/8/8/8/4P3/8', 'Na casa inicial, o peão pode andar 1 ou 2 casas para frente.', { shade: ['e3', 'e4'], arrows: [['e2', 'e4']] }),
    d('8/8/8/2n1b3/3P4/8/8/8', 'O peão captura na diagonal, para frente.', { ring: ['c5', 'e5'], arrows: [['d4', 'c5'], ['d4', 'e5']] }),
    d('8/8/8/3p4/3P4/8/8/8', 'Peões travados: um na frente do outro, nenhum anda.', { ring: ['d4', 'd5'] }),
  ]],
  ['pecas', 'Torre', [
    d('8/8/8/8/3R4/8/8/8', 'A torre anda na vertical e na horizontal, quantas casas quiser.', { shade: linhas('d4', RETAS) }),
  ]],
  ['pecas', 'Bispo', [
    d('8/8/8/8/3B4/8/8/8', 'O bispo anda na diagonal, sempre na mesma cor de casa.', { shade: linhas('d4', DIAG) }),
  ]],
  ['pecas', 'Dama (Rainha)', [
    d('8/8/8/8/3Q4/8/8/8', 'A dama anda na vertical, na horizontal e na diagonal.', { shade: linhas('d4', [...RETAS, ...DIAG]) }),
  ]],
  ['pecas', 'Cavalo', [
    d('8/8/8/8/3N4/8/8/8', 'As 8 casas do cavalo: duas para frente e uma para o lado (o “L”).', { shade: ['c6', 'e6', 'f5', 'f3', 'e2', 'c2', 'b3', 'b5'], arrows: [['d4', 'd6', 'c6'], ['d4', 'f4', 'f5']] }),
    d('8/8/8/2PPP3/2PNP3/2PPP3/8/8', 'O cavalo pula por cima das peças.', { arrows: [['d4', 'd6', 'e6']], ring: ['e6'] }),
  ]],
  ['pecas', 'Rei', [
    d('8/8/8/8/3K4/8/8/8', 'O rei anda uma casa em qualquer direção.', { shade: vizinhas('d4') }),
    d('8/8/3k4/8/3K4/8/8/8', '“Rei com Rei não encosta”: nenhum dos reis pode ir para d5 nem para c5 e e5.', { ring: ['c5', 'd5', 'e5'] }),
  ]],
  ['guerra', 'Como funciona a Guerra de Peões', [
    d('8/pppppppp/8/8/8/8/PPPPPPPP/8', 'Posição inicial da Guerra dos Peões: 8 peões de cada lado.'),
  ]],
  ['xeque', 'Como funciona o xeque', [
    d('4r1k1/8/8/8/8/8/8/4K3 w - - 0 1', 'Fugir: o rei sai do ataque da torre.', { ring: ['e1'], arrows: [['e8', 'e1'], ['e1', 'd2']] }),
    d('4r1k1/8/8/8/8/8/8/2B1K3 w - - 0 1', 'Cobrir: o bispo entra na frente, em e3.', { ring: ['e1'], arrows: [['c1', 'e3']] }),
    d('R3r1k1/8/8/8/8/8/8/4K3 w - - 0 1', 'Capturar: a torre branca captura a torre que dá xeque.', { ring: ['e1'], arrows: [['a8', 'e8']] }),
  ]],
  ['xeque', 'Xeque-mate: fim de jogo', [
    d('R5k1/5ppp/8/8/8/8/8/6K1 b - - 0 1', 'Xeque-mate: o rei não pode fugir, ninguém cobre e ninguém captura a torre.', { ring: ['g8'], arrows: [['a8', 'g8']] }),
  ]],
  ['xeque', 'Pontos obrigatórios que não podem ficar de fora', [
    d('k7/2Q5/1K6/8/8/8/8/8 b - - 0 1', 'Afogamento: vez das pretas, o rei não está em xeque e não tem para onde ir. É empate.', { ring: ['a8'], shade: ['a7', 'b7', 'b8'] }),
  ]],
  ['promocao', 'Regras obrigatórias', [
    d('4k3/1P6/8/8/8/8/8/4K3 w - - 0 1', 'O peão chega à última fileira…', { arrows: [['b7', 'b8']] }),
    d('1Q2k3/8/8/8/8/8/8/4K3 b - - 0 1', '…e vira dama (ou torre, bispo ou cavalo) na mesma casa.', { ring: ['b8'] }),
  ]],
  ['escadinha', 'Pontos de atenção na execução (segurança das torres)', [
    d('1R4k1/R7/8/8/8/8/8/6K1 b - - 0 1', 'Mate escadinha: uma torre fecha a 7ª fileira e a outra dá o mate na 8ª.', { ring: ['g8'], shade: fileira('7').concat(fileira('8')).filter(s => !['a7', 'b8', 'g8'].includes(s)) }),
  ]],
  ['mdama', 'Os dois tipos de mate final com a dama', [
    d('k7/1Q6/1K6/8/8/8/8/8 b - - 0 1', 'Mate com a dama colada ao rei inimigo, protegida pelo próprio rei.', { ring: ['a8'] }),
  ]],
  ['mtorre', 'Diferença crucial em relação ao mate de dama (pontos obrigatórios)', [
    d('R3k3/8/4K3/8/8/8/8/8 b - - 0 1', 'Mate com torre: os reis frente a frente e a torre dá o mate na última fileira.', { ring: ['e8'], arrows: [['a8', 'e8']] }),
  ]],
  ['roque', 'Tipos de roque e coordenadas (Brancas)', [
    d('4k3/8/8/8/8/8/8/R4RK1 w - - 0 1', 'Depois do roque menor (O-O): rei em g1, torre em f1.', { ring: ['g1', 'f1'] }),
    d('4k3/8/8/8/8/8/8/2KR3R w - - 0 1', 'Depois do roque maior (O-O-O): rei em c1, torre em d1.', { ring: ['c1', 'd1'] }),
  ]],
  ['empates', '2. Falta de material', [
    d('8/8/4k3/8/8/2K5/8/8 w - - 0 1', 'Só os dois reis: ninguém consegue dar mate. Empate.'),
    d('8/8/4k3/8/8/2KB4/8/8 w - - 0 1', 'Rei e bispo contra rei: também não dá mate. Empate.'),
  ]],
  ['notacao', '1. Notação algébrica completa vs. abreviada', [
    d('8/8/8/8/8/8/8/6N1', 'Completa: Cg1-f3. Abreviada: Cf3.', { arrows: [['g1', 'g3', 'f3']] }),
    d('8/8/8/3p4/4P3/8/8/8', 'Captura de peão. Completa: e4xd5. Abreviada: exd5.', { arrows: [['e4', 'd5']] }),
  ]],
];

/** Seção com os diagramas extras no fim de cada trecho (antes do próximo h4). */
export function comExtras(secao) {
  const extras = EXTRAS.filter(([id]) => id === secao.id);
  if (!extras.length) return secao.blocos;
  const out = [];
  let atual = '';
  const solta = titulo => extras.filter(([, t]) => t === titulo).forEach(([, , dias]) => out.push(...dias));
  secao.blocos.forEach(b => {
    if (b.k === 'h4') { solta(atual); atual = b.text; }
    out.push(b);
  });
  solta(atual);
  return out;
}

const figura = b => h('figure', { class: 'fig' }, diagram(b.fen, { arrows: b.arrows ?? [], ring: b.ring ?? [], shade: b.shade ?? [], labels: b.labels ?? {} }), h('figcaption', {}, b.legenda));

const BLOCO = {
  p: b => h('p', {}, inline(b.text)),
  h4: b => h('h3', {}, b.text),
  ul: b => h('ul', {}, b.items.map(x => h('li', {}, inline(x)))),
  ol: b => h('ol', {}, b.items.map(x => h('li', {}, inline(x)))),
  table: b => h('table', {}, h('thead', {}, h('tr', {}, b.head.map(c => h('th', {}, c)))),
    h('tbody', {}, b.rows.map(r => h('tr', {}, r.map(c => h('td', {}, rich(c))))))),
  nota: b => h('div', { class: 'nota' }, h('p', {}, inline(b.text))),
};

/** Blocos em HTML; diagramas seguidos ficam lado a lado. */
function corpo(blocos) {
  const out = [];
  let figs = [];
  const fecha = () => { if (figs.length) out.push(h('div', { class: `figs n${Math.min(figs.length, 3)}` }, figs.map(figura))); figs = []; };
  blocos.forEach(b => { if (b.k === 'dia') figs.push(b); else { fecha(); out.push(BLOCO[b.k](b)); } });
  fecha();
  return out;
}

export function montarLivro(root) {
  const partes = [
    ['Parte 1', 'A apostila', SECOES],
    ['Parte 2', 'Complementar', SECOES_COMPLEMENTAR],
  ];
  let n = 0;
  const capitulos = partes.map(([rot, nome, secoes]) => [rot, nome, secoes.map(s => ({ s, n: ++n }))]);
  const capa = h('section', { class: 'capa' },
    h('p', { class: 'selo' }, 'Reino do Xadrez'),
    h('h1', {}, TITULO.replace(' – ', '\n')),
    h('p', { class: 'sub' }, 'Livro do professor, com diagramas explicativos'),
    h('div', { class: 'capa-tab' }, diagram('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')),
    h('p', { class: 'uso' }, 'Material de uso do professor.'));
  const sumario = h('section', { class: 'sumario' }, h('h2', {}, 'Sumário'),
    capitulos.map(([rot, nome, caps]) => h('div', { class: 'sum-parte' }, h('h3', {}, `${rot}: ${nome}`),
      h('ol', {}, caps.map(({ s, n: k }) => h('li', { value: k }, s.titulo, s.pag ? h('small', {}, ` (apostila, ${s.pag})`) : null))))));
  const miolo = capitulos.flatMap(([rot, nome, caps]) => [
    h('section', { class: 'abre-parte' }, h('p', {}, rot), h('h2', {}, nome)),
    ...caps.map(({ s, n: k }) => h('section', { class: 'capitulo' },
      h('h2', {}, h('span', { class: 'num' }, `${k}.`), ' ', s.titulo),
      corpo(comExtras(s)))),
  ]);
  root.replaceChildren(capa, sumario, ...miolo);
  return { capitulos: n, diagramas: root.querySelectorAll('figure').length };
}
