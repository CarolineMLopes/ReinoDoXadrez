import { pieceSvg } from './pieces.js';
// Desenhos das variações do xadrez (SVG próprio, sem imagens de terceiros):
// tabuleiro de xiangqi (chinês), de shogi (japonês) makruk (tailandês) e sittuyin (de Mianmar).
const CJK = `font-family="'Microsoft YaHei','Yu Gothic','Noto Sans CJK SC','PingFang SC',sans-serif"`;

function xiangqi() {
  const x = c => 20 + c * 27.5;
  const y = r => 20 + r * 27.5;
  let s = `<rect x="4" y="4" width="252" height="280" rx="8" fill="#e8c48a" stroke="#9c6b2f" stroke-width="3"/>`;
  for (let r = 0; r < 10; r++) s += `<line x1="${x(0)}" y1="${y(r)}" x2="${x(8)}" y2="${y(r)}" stroke="#6b4423" stroke-width="1.5"/>`;
  for (let c = 0; c < 9; c++) {
    if (c === 0 || c === 8) s += `<line x1="${x(c)}" y1="${y(0)}" x2="${x(c)}" y2="${y(9)}" stroke="#6b4423" stroke-width="1.5"/>`;
    else s += `<line x1="${x(c)}" y1="${y(0)}" x2="${x(c)}" y2="${y(4)}" stroke="#6b4423" stroke-width="1.5"/><line x1="${x(c)}" y1="${y(5)}" x2="${x(c)}" y2="${y(9)}" stroke="#6b4423" stroke-width="1.5"/>`;
  }
  for (const [a, b] of [[0, 2], [7, 9]]) s += `<path d="M${x(3)} ${y(a)} L${x(5)} ${y(b)} M${x(5)} ${y(a)} L${x(3)} ${y(b)}" stroke="#6b4423" stroke-width="1.5"/>`;
  s += `<text x="${x(2)}" y="${y(4.5) + 6}" font-size="17" fill="#6b4423" text-anchor="middle" ${CJK}>楚 河</text><text x="${x(6)}" y="${y(4.5) + 6}" font-size="17" fill="#6b4423" text-anchor="middle" ${CJK}>漢 界</text>`;
  const peca = (c, r, t, red) => `<circle cx="${x(c)}" cy="${y(r)}" r="12" fill="#f6e7c8" stroke="${red ? '#b23a3a' : '#222'}" stroke-width="2"/><text x="${x(c)}" y="${y(r) + 5}" font-size="13" font-weight="700" fill="${red ? '#b23a3a' : '#222'}" text-anchor="middle" ${CJK}>${t}</text>`;
  [...'車馬象士將士象馬車'].forEach((t, c) => { s += peca(c, 0, t, false); });
  [...'俥傌相仕帥仕相傌俥'].forEach((t, c) => { s += peca(c, 9, t, true); });
  for (const c of [1, 7]) s += peca(c, 2, '砲', false) + peca(c, 7, '炮', true);
  for (const c of [0, 2, 4, 6, 8]) s += peca(c, 3, '卒', false) + peca(c, 6, '兵', true);
  return `<svg viewBox="0 0 260 288" role="img" aria-label="Tabuleiro de xiangqi, o xadrez chinês" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}

function shogi() {
  const x = c => 22 + c * 26 + 13;
  const y = r => 22 + r * 26 + 13;
  let s = `<rect x="4" y="4" width="270" height="270" rx="8" fill="#f0cf86" stroke="#9c6b2f" stroke-width="3"/>`;
  for (let i = 0; i <= 9; i++) s += `<line x1="22" y1="${22 + i * 26}" x2="256" y2="${22 + i * 26}" stroke="#6b4423" stroke-width="1.3"/><line x1="${22 + i * 26}" y1="22" x2="${22 + i * 26}" y2="256" stroke="#6b4423" stroke-width="1.3"/>`;
  for (const [a, b] of [[3, 3], [6, 3], [3, 6], [6, 6]]) s += `<circle cx="${22 + a * 26}" cy="${22 + b * 26}" r="2.6" fill="#6b4423"/>`;
  const peca = (c, r, t, cima) => `<g transform="rotate(${cima ? 180 : 0} ${x(c)} ${y(r)})"><path d="M${x(c)} ${y(r) - 12} L${x(c) + 9} ${y(r) - 7} L${x(c) + 10} ${y(r) + 11} L${x(c) - 10} ${y(r) + 11} L${x(c) - 9} ${y(r) - 7} Z" fill="#f8e6bf" stroke="#7a5326" stroke-width="1.5"/><text x="${x(c)}" y="${y(r) + 6}" font-size="12" font-weight="700" fill="#222" text-anchor="middle" ${CJK}>${t}</text></g>`;
  [...'香桂銀金王金銀桂香'].forEach((t, c) => { s += peca(c, 0, t, true); });
  [...'香桂銀金玉金銀桂香'].forEach((t, c) => { s += peca(c, 8, t, false); });
  s += peca(1, 1, '飛', true) + peca(7, 1, '角', true) + peca(1, 7, '角', false) + peca(7, 7, '飛', false);
  for (let c = 0; c < 9; c++) s += peca(c, 2, '歩', true) + peca(c, 6, '歩', false);
  return `<svg viewBox="0 0 278 278" role="img" aria-label="Tabuleiro de shogi, o xadrez japonês" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}

// Tabuleiro 8x8 de casas de uma cor só (makruk e sittuyin), com as peças desenhadas do site.
const peca8 = (p, cx, cy, cor, t = 26) => pieceSvg((cor === '#fff' ? 'w' : 'b') + p).replace('<svg class="piece-svg"', `<svg x="${cx - t / 2}" y="${cy - t / 2}" width="${t}" height="${t}"`);
function tabuleiro8({ fundo, linha, pecas, extra = '', topo = 0, alto = 0 }) {
  const x = c => 14 + c * 30 + 15;
  const y = r => topo + 14 + r * 30 + 15;
  let s = `<rect x="4" y="${topo + 4}" width="260" height="260" rx="8" fill="${fundo}" stroke="#7a5326" stroke-width="3"/>`;
  for (let i = 0; i <= 8; i++) s += `<line x1="14" y1="${topo + 14 + i * 30}" x2="254" y2="${topo + 14 + i * 30}" stroke="${linha}" stroke-width="1.5"/><line x1="${14 + i * 30}" y1="${topo + 14}" x2="${14 + i * 30}" y2="${topo + 254}" stroke="${linha}" stroke-width="1.5"/>`;
  s += extra;
  for (const [p, c, r, cor] of pecas) s += peca8(p, x(c), y(r), cor);
  return { s, x, y, alto: alto || topo + 268 };
}

// Makruk (Tailândia; no Camboja, o parecido ouk chatrang): peões na 3ª fileira, rei e “dama” (met) lado a lado.
function makruk() {
  const pecas = [];
  [...'RNBKQBNR'].forEach((p, c) => pecas.push([p, c, 7, '#fff']));
  [...'RNBQKBNR'].forEach((p, c) => pecas.push([p, c, 0, '#222']));
  for (let c = 0; c < 8; c++) pecas.push(['P', c, 5, '#fff'], ['P', c, 2, '#222']);
  const { s } = tabuleiro8({ fundo: '#e7c48d', linha: '#6b4423', pecas });
  return `<svg viewBox="0 0 268 272" role="img" aria-label="Tabuleiro de makruk, o xadrez tailandês, na posição inicial" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}

// Sittuyin (Mianmar): duas diagonais no tabuleiro, peões em escadinha; as outras peças cada jogador arruma atrás dos peões.
function sittuyin() {
  const pecas = [];
  for (let c = 0; c < 8; c++) pecas.push(['P', c, c < 4 ? 5 : 4, '#fff'], ['P', c, c < 4 ? 3 : 2, '#222']);
  const topo = 40;
  const diag = `<path d="M14 ${topo + 14} L254 ${topo + 254} M254 ${topo + 14} L14 ${topo + 254}" stroke="#6b4423" stroke-width="2"/>`;
  const { s } = tabuleiro8({ fundo: '#efd19a', linha: '#6b4423', pecas, extra: diag, topo });
  const fila = (cor, yy) => [...'KQRRBBNN'].map((p, i) => peca8(p, 30 + i * 30, yy, cor, 24)).join('');
  return `<svg viewBox="0 0 268 348" role="img" aria-label="Tabuleiro de sittuyin, o xadrez de Mianmar, com os peões em escadinha e as outras peças esperando para serem arrumadas" xmlns="http://www.w3.org/2000/svg">
  <rect x="14" y="4" width="240" height="32" rx="6" fill="#00000010"/>${fila('#222', 20)}${s}
  <rect x="14" y="${topo + 272}" width="240" height="32" rx="6" fill="#00000010"/>${fila('#fff', topo + 288)}</svg>`;
}

const DESENHOS = { xiangqi, shogi, makruk, sittuyin };

/** Desenho de uma variação do xadrez (xiangqi, shogi, makruk, sittuyin). */
export function desenhoVariacao(nome) {
  const el = document.createElement('div');
  el.className = 'figura-variacao';
  el.innerHTML = DESENHOS[nome]();
  return el;
}
