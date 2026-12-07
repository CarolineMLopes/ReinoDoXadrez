// Peças de montagem dos Materiais Didáticos (folhas para imprimir em A4).
// Cada material é uma lista de folhas; cada folha começa numa página nova na impressão.
// As respostas dos gabaritos são calculadas pelas regras sempre que possível, nunca chutadas.
import { h } from '../core/dom.js';
import { inline } from '../components/praticar.js';
import { diagram } from '../components/diagram.js';
import { pieceOutline } from '../components/pieces.js';
import { Game, FILES, SQUARES, isDark, mapFromFen, fenFromMap } from '../core/game.js';
import { Chess } from '../../vendor/chess.js';

export { diagram, inline };

// ---------- folha ----------
const campo = (rotulo, cls = '') => h('span', { class: `mat-campo ${cls}` }, `${rotulo}:`, h('i'));

/**
 * Uma folha A4. o: { titulo, sub, aluno (linha de nome/turma/data), tipo ('aluno' | 'gabarito' | 'professor'), paisagem }
 */
export function folha(o, ...corpo) {
  const { titulo, sub, aluno = true, tipo = 'aluno', paisagem = false, cls = '' } = o;
  return h('section', { class: `mat-sheet${paisagem ? ' paisagem' : ''} ${cls}`.trim(), 'data-tipo': tipo },
    h('header', { class: 'mat-sheet-head' },
      h('div', { class: 'mat-brand' }, h('img', { src: 'assets/icone.svg', alt: '' }), h('span', {}, 'Reino do Xadrez'),
        tipo === 'gabarito' && h('b', { class: 'mat-tag' }, 'Gabarito'), tipo === 'professor' && h('b', { class: 'mat-tag' }, 'Para o professor')),
      aluno && h('div', { class: 'mat-aluno' }, campo('Nome', 'longo'), campo('Turma'), campo('Data'))),
    titulo && h('h2', { class: 'mat-title' }, titulo),
    sub && h('p', { class: 'mat-sub' }, inline(sub)),
    h('div', { class: 'mat-body' }, corpo),
    rodapeFolha());
}

/** Rodapé de toda folha impressa (materiais, provas, planos, anotação). */
export const rodapeFolha = (cls = '') => h('footer', { class: `mat-foot ${cls}`.trim() }, `Reino do Xadrez · © ${new Date().getFullYear()} CML Produções`);

/** Folha de gabarito (só sai quando o professor marca "Incluir gabarito"). */
export const gabarito = (titulo, ...corpo) => folha({ titulo: `Gabarito: ${titulo}`, aluno: false, tipo: 'gabarito' }, ...corpo);

// ---------- texto ----------
export const p = t => h('p', {}, inline(t));
export const titulo = t => h('h3', { class: 'mat-h3' }, t);
export const nota = t => h('p', { class: 'mat-nota' }, inline(t));
export const lista = (itens, ordenada = false) => h(ordenada ? 'ol' : 'ul', { class: 'mat-list' }, itens.map(x => h('li', {}, inline(x))));
export const tabela = (head, rows, cls = '') => h('table', { class: `mat-table ${cls}`.trim() },
  head && h('thead', {}, h('tr', {}, head.map(c => h('th', {}, inline(c))))),
  h('tbody', {}, rows.map(r => h('tr', {}, r.map(c => h('td', {}, typeof c === 'string' ? inline(c) : c))))));
export const linhas = (n = 2) => h('div', { class: 'mat-linhas' }, Array.from({ length: n }, () => h('i')));
export const svg = (html, cls = '') => h('div', { class: `mat-svg ${cls}`.trim(), html });
export const figura = (fen, o = {}) => h('figure', { class: 'mat-fig' }, diagram(fen, o), o.legenda && h('figcaption', {}, inline(o.legenda)));

// ---------- questões ----------
/**
 * Questão numerada. o: { q, fen, dia: {arrows, star, ring, shade, labels}, op: [...], linhas, extra, larga }
 * op: alternativas com ( ) para marcar. linhas: linhas para escrever.
 */
export function questao(o) {
  const resposta = [
    o.op && h('ul', { class: 'mat-op' }, o.op.map((t, i) => h('li', {}, h('span', { class: 'mat-box', 'aria-hidden': 'true' }, 'ABCDE'[i]), h('span', {}, inline(t))))),
    o.linhas && linhas(o.linhas),
    o.extra,
  ];
  return h('li', { class: `mat-q${o.fen ? ' com-dia' : ''}${o.larga ? ' larga' : ''}` },
    h('p', { class: 'mat-q-text' }, inline(o.q)),
    o.fen ? h('div', { class: 'mat-q-body' }, diagram(o.fen, o.dia ?? {}), h('div', {}, resposta)) : resposta);
}
/** Lista de questões. colunas: 1 ou 2. */
export const questoes = (qs, colunas = 1, inicio = 1) => h('ol', { class: `mat-qs cols-${colunas}`, start: inicio }, qs.map(questao));

/** Respostas do gabarito: [[número, texto], ...] ou ['texto', ...]. */
export const respostas = itens => h('ol', { class: 'mat-respostas' },
  itens.map((x, i) => h('li', { value: Array.isArray(x) ? x[0] : i + 1 }, inline(Array.isArray(x) ? x[1] : x))));

// ---------- desenhos ----------
/** Peça grande para colorir, com o nome embaixo (opcional). */
export const pecaColorir = (tipo, nome) => h('figure', { class: 'mat-peca' }, svg(pieceOutline(tipo)), nome && h('figcaption', {}, nome));

/**
 * Tabuleiro em branco para pintar ou marcar (SVG). o: { pecas: { d4: 'N' }, estrela: [], pintar: [], cinza (casas escuras em cinza), letras }
 * As peças saem só com o contorno, para colorir.
 */
export function grade(o = {}) {
  const { pecas = {}, estrela = [], pintar = [], cinza = false, letras = true } = o;
  const at = sq => [10 + FILES.indexOf(sq[0]) * 20, (8 - sq[1]) * 20 + 2];
  const casas = SQUARES.map(sq => { const [x, y] = at(sq); return `<rect x="${x}" y="${y}" width="20" height="20" fill="${pintar.includes(sq) ? '#f1c94f' : cinza && isDark(sq) ? '#cfcfcf' : '#fff'}" stroke="#333" stroke-width=".5"/>`; }).join('');
  const ps = Object.entries(pecas).map(([sq, t]) => { const [x, y] = at(sq); return pieceOutline(t).replace('<svg ', `<svg x="${x + 1.5}" y="${y + 1.5}" width="17" height="17" `); }).join('');
  const est = estrela.map(sq => { const [x, y] = at(sq); return `<text x="${x + 10}" y="${y + 15.5}" text-anchor="middle" font-size="16" fill="none" stroke="#111" stroke-width=".7">★</text>`; }).join('');
  const bordas = letras ? FILES.map((f, i) => `<text x="${20 + i * 20}" y="171" text-anchor="middle" font-size="7">${f}</text><text x="5" y="${14.5 + i * 20}" text-anchor="middle" font-size="7">${8 - i}</text>`).join('') : '';
  return svg(`<svg viewBox="0 0 172 174" role="img" aria-label="Tabuleiro para pintar">${casas}<rect x="10" y="2" width="160" height="160" fill="none" stroke="#111" stroke-width="1.2"/>${ps}${est}<g fill="#222">${bordas}</g></svg>`, 'mat-grade');
}

// ---------- cálculos pelas regras ----------
const PT = { K: 'R', Q: 'D', R: 'T', B: 'B', N: 'C' };
export const sanPt = san => san.replace(/[KQRBN]/g, c => PT[c]);
const chess = fen => new Chess(fen.split(' ').length > 1 ? fen : `${fen} w - - 0 1`, { skipValidation: true });

/** Casas aonde a peça de `de` pode ir (em ordem), pelas regras. */
export function casasDe(fen, de) {
  return new Game(fen).movesFrom(de).map(m => m.to).sort((a, b) => a.localeCompare(b));
}
/** Situação da posição: 'check', 'mate', 'stalemate', 'draw' ou 'none'. */
export const situacao = fen => new Game(fen, 'match').status();
export const SITUACAO = { check: 'Xeque', mate: 'Xeque-mate', stalemate: 'Afogamento (empate)', draw: 'Nenhum deles', none: 'Nenhum deles' };

/** Lances que dão xeque-mate imediato, em notação portuguesa. */
export function matesEm1(fen) {
  const g = chess(fen);
  return g.moves({ verbose: true }).filter(m => { g.move(m); const x = g.isCheckmate(); g.undo(); return x; }).map(m => sanPt(m.san));
}
/** Sequência de lances (UCI) em notação portuguesa: "1. Tb8+ Rh7 2. Th8#". */
export function linhaPt(fen, lances) {
  const g = chess(fen);
  let n = 1;
  return lances.map((u, i) => {
    const preta = g.turn() === 'b';
    const m = g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    const txt = `${!preta ? `${n}. ` : i === 0 ? `${n}... ` : ''}${sanPt(m.san)}`;
    if (preta) n++;
    return txt;
  }).join(' ');
}
/** FEN depois de um lance (UCI). */
export function depois(fen, u) {
  const g = chess(fen);
  g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
  return g.fen();
}

// valores da apostila (dama = 10)
const VALOR = { p: 1, n: 3, b: 3, r: 5, q: 10, k: 0 };
/** Pontos de material de cada lado: { w, b }. */
export function material(fen) {
  const m = mapFromFen(fen);
  return Object.values(m).reduce((s, c) => { s[c === c.toUpperCase() ? 'w' : 'b'] += VALOR[c.toLowerCase()]; return s; }, { w: 0, b: 0 });
}

/** Menor caminho de uma peça sozinha (as outras ficam paradas) de `de` até `alvo`: lista de casas, sem a de partida. */
export function caminho(fen, de, alvo) {
  const base = mapFromFen(fen);
  const peca = base[de];
  const vindo = { [de]: null };
  const fila = [de];
  while (fila.length) {
    const sq = fila.shift();
    if (sq === alvo) break;
    const m = { ...base }; delete m[de]; m[sq] = peca;
    const cor = peca === peca.toUpperCase() ? 'w' : 'b';
    for (const mv of new Game(`${fenFromMap(m)} ${cor} - - 0 1`).movesFrom(sq)) {
      if (!(mv.to in vindo) && !base[mv.to]) { vindo[mv.to] = sq; fila.push(mv.to); }
    }
  }
  if (!(alvo in vindo)) return null;
  const r = [];
  for (let s = alvo; s !== de; s = vindo[s]) r.unshift(s);
  return r;
}

/** Gerador de números fixo (a mesma folha sai igual sempre). */
export function sorteio(semente) {
  let a = semente >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
