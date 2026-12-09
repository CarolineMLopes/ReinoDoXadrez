// Diagrama estático em SVG, nítido na impressão.
import { SQUARES, FILES, isDark, mapFromFen } from '../core/game.js';
import { pieceSvg, codeOf } from './pieces.js';
import { h } from '../core/dom.js';

export function diagram(fen, { star = [], plain = false, flip = false, ring = [], shade = [], arrows = [], labels = {} } = {}) {
  const map = mapFromFen(fen);
  const at = sq => (flip ? [10 + (7 - FILES.indexOf(sq[0])) * 20, (sq[1] - 1) * 20 + 2] : [10 + FILES.indexOf(sq[0]) * 20, (8 - sq[1]) * 20 + 2]);
  const squares = SQUARES.map(sq => {
    const [x, y] = at(sq);
    return `<rect x="${x}" y="${y}" width="20" height="20" fill="${isDark(sq) ? '#c4d3cf' : '#ffffff'}"/>`;
  }).join('');
  const box = (list, attrs) => list.map(sq => { const [x, y] = at(sq); return `<rect x="${x + 1.2}" y="${y + 1.2}" width="17.6" height="17.6" ${attrs}/>`; }).join('');
  const extras = box(shade, 'fill="#e8c35a" opacity="0.75"') + box(ring, 'fill="none" stroke="#c93b26" stroke-width="2"');
  // seta [de, para] ou com curva [de, canto, para] (o “L” do cavalo)
  const lines = arrows.map(pts => { const ps = pts.map(s => at(s)).map(([x, y]) => [x + 10, y + 10]); const q = ps.at(-1); return `<polyline points="${ps.map(p => p.join(',')).join(' ')}" fill="none" stroke="#c93b26" stroke-width="2.4" stroke-linejoin="round"/><circle cx="${q[0]}" cy="${q[1]}" r="3" fill="#c93b26"/>`; }).join('');
  const pieces = Object.entries(map).map(([sq, c]) => {
    const [x, y] = at(sq);
    return pieceSvg(codeOf(c)).replace('<svg ', `<svg x="${x + 1}" y="${y + 1}" width="18" height="18" `);
  }).join('');
  const letters = Object.entries(labels).map(([sq, l]) => {
    const [x, y] = at(sq);
    const [cx, cy, r] = map[sq] ? [x + 15.4, y + 4.6, 4.6] : [x + 10, y + 10, 7];
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" stroke="#111" stroke-width=".8"/><text x="${cx}" y="${cy + r * .46}" text-anchor="middle" font-size="${r * 1.35}" font-weight="700" fill="#111">${l}</text>`;
  }).join('');
  const stars = star.map(sq => {
    const [x, y] = at(sq);
    return `<text x="${x + 10}" y="${y + 15.5}" text-anchor="middle" font-size="17">★</text>`;
  }).join('');
  const edge = plain ? '' : FILES.map((f, i) => `<text x="${20 + i * 20}" y="171" text-anchor="middle" font-size="7">${flip ? FILES[7 - i] : f}</text><text x="5" y="${14.5 + i * 20}" text-anchor="middle" font-size="7">${flip ? i + 1 : 8 - i}</text>`).join('');
  return h('div', { class: 'diagram', html: `<svg viewBox="0 0 172 174" role="img" aria-label="Diagrama do tabuleiro">${squares}<rect x="10" y="2" width="160" height="160" fill="none" stroke="#222" stroke-width="1"/>${extras}${stars}${pieces}${lines}${letters}<g fill="#222">${edge}</g></svg>` });
}
