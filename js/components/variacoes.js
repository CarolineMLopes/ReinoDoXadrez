// Desenhos das variações do xadrez (SVG próprio, sem imagens de terceiros):
// tabuleiro de xiangqi (chinês), de shogi (japonês) e uma animação de "xadrez bruxo".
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

// Xadrez bruxo: uma torre de pedra avança sozinha e a peça capturada se quebra (repete a cada 4 s).
function bruxo() {
  const anim = (values, keyTimes) => `<animateTransform attributeName="transform" type="translate" values="${values}" keyTimes="${keyTimes}" dur="4s" repeatCount="indefinite"/>`;
  const sumir = '<animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;.45;.75;.95;1" dur="4s" repeatCount="indefinite"/>';
  const caco = (d, tx, ty) => `<path d="${d}" fill="#3b3f46" stroke="#1d1f23" stroke-width="2">${anim(`0 0;0 0;${tx} ${ty};${tx} ${ty};0 0`, '0;.45;.7;.95;1')}${sumir}</path>`;
  let piso = '';
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) piso += `<rect x="${c * 40}" y="${r * 40}" width="40" height="40" fill="${(r + c) % 2 ? '#5b5f66' : '#d9d4c7'}"/>`;
  return `<svg viewBox="0 0 300 240" role="img" aria-label="Xadrez bruxo: a peça anda sozinha e quebra a peça capturada" xmlns="http://www.w3.org/2000/svg">
  <rect width="300" height="240" rx="10" fill="#1f2a44"/>
  <circle cx="250" cy="40" r="18" fill="#f4e9b8" opacity=".9"/>
  ${[[40, 30], [90, 55], [150, 25], [200, 70], [60, 80]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.8" fill="#fff"><animate attributeName="opacity" values=".2;1;.2" dur="${2 + (a % 3)}s" repeatCount="indefinite"/></circle>`).join('')}
  <g transform="translate(60 150) skewX(-25) scale(1 .55)">${piso}</g>
  <g>${anim('0 0;0 0;112 0;112 0;0 0', '0;.15;.45;.85;1')}
    <path d="M52 200 L108 200 L104 186 L98 186 L94 128 L102 128 L102 104 L92 104 L92 114 L84 114 L84 104 L76 104 L76 114 L68 114 L68 104 L58 104 L58 128 L66 128 L62 186 L56 186 Z" fill="#e9e4d6" stroke="#8d8676" stroke-width="2.5"/>
    <path d="M68 140 L92 140 M66 160 L94 160" stroke="#b9b2a2" stroke-width="2"/>
  </g>
  <g>
    ${caco('M196 200 L234 200 L230 188 L214 186 Z', -18, 14)}
    ${caco('M200 186 L228 186 L222 160 L206 160 Z', 34, -20)}
    ${caco('M206 160 L222 160 L226 150 L202 150 Z', -40, -46)}
    ${caco('M201 150 Q201 128 214 128 Q227 128 227 150 Z', 30, -70)}
  </g>
  <g fill="#ffd34d">${[[200, 120], [236, 140], [190, 160], [244, 175]].map(([a, b]) => `<path d="M${a} ${b - 8} L${a + 2.5} ${b - 2.5} L${a + 8} ${b} L${a + 2.5} ${b + 2.5} L${a} ${b + 8} L${a - 2.5} ${b + 2.5} L${a - 8} ${b} L${a - 2.5} ${b - 2.5} Z" opacity="0"><animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;.42;.5;.7;1" dur="4s" repeatCount="indefinite"/></path>`).join('')}</g>
</svg>`;
}

const DESENHOS = { xiangqi, shogi, bruxo };

/** Desenho de uma variação do xadrez (xiangqi, shogi, bruxo). */
export function desenhoVariacao(nome) {
  const el = document.createElement('div');
  el.className = 'figura-variacao';
  el.innerHTML = DESENHOS[nome]();
  return el;
}
