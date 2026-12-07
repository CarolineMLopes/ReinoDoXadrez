// Desenhos das peças (SVG próprio). Código: cor + tipo, como 'wK' ou 'bP'.
const SHAPES = {
  P: '<circle cx="50" cy="31" r="16"/><path d="M37 47h26q-3 20 11 30H26q14-10 11-30z"/><rect x="21" y="77" width="58" height="13" rx="6"/>',
  R: '<path d="M25 16h13v9h7v-9h10v9h7v-9h13v20l-9 8v24l8 10H26l8-10V44l-9-8z"/><rect x="19" y="77" width="62" height="13" rx="6"/><path class="ln" d="M34 45h32"/>',
  N: '<path d="M31 78c0-18 17-22 17-34-6 8-13 13-22 10-6-2-6-9-2-14l13-18-1-12 12 7c22 1 33 23 30 61z"/><rect x="21" y="77" width="60" height="13" rx="6"/><circle class="dt" cx="45" cy="33" r="3.6"/><path class="ln" d="M60 29c7 9 10 22 9 38"/>',
  B: '<circle cx="50" cy="14" r="6.5"/><path d="M50 21c19 13 20 30 10 40H40c-10-10-9-27 10-40z"/><path d="M39 61h22l9 16H30z"/><rect x="21" y="77" width="58" height="13" rx="6"/><path class="ln" d="M53 30l9 11"/>',
  Q: '<path d="M20 29l13 34h34l13-34-16 17-6-25-8 24-8-24-6 25z"/><circle cx="20" cy="25" r="5.5"/><circle cx="42" cy="17" r="5.5"/><circle cx="58" cy="17" r="5.5"/><circle cx="80" cy="25" r="5.5"/><path d="M33 62h34l5 15H28z"/><rect x="21" y="77" width="58" height="13" rx="6"/>',
  K: '<path d="M46 6h8v7h7v8h-7v9h-8v-9h-7v-8h7z"/><path d="M35 64c0-6-12-9-12-22 0-14 20-16 27-4 7-12 27-10 27 4 0 13-12 16-12 22z"/><path d="M34 63h32l5 14H29z"/><rect x="21" y="77" width="58" height="13" rx="6"/>',
};

const COLORS = {
  w: { fill: '#fffdf6', line: '#23343a' },
  b: { fill: '#2f3b4a', line: '#10171f', inner: '#dfe7ea' },
};

export function pieceSvg(code) {
  const c = COLORS[code[0]];
  return `<svg class="piece-svg" viewBox="0 0 100 100" aria-hidden="true"><g fill="${c.fill}" stroke="${c.line}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${
    SHAPES[code[1]].replaceAll('class="ln"', `fill="none" stroke="${c.inner ?? c.line}" stroke-width="3.4"`)
      .replaceAll('class="dt"', `fill="${c.inner ?? c.line}" stroke="none"`)
  }</g></svg>`;
}

/** Peça só com o contorno, para colorir (tipo: 'K', 'Q', 'R', 'B', 'N' ou 'P'). */
export function pieceOutline(type) {
  return `<svg class="piece-svg" viewBox="0 0 100 100" aria-hidden="true"><g fill="#fff" stroke="#111" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${
    SHAPES[type].replaceAll('class="ln"', 'fill="none"').replaceAll('class="dt"', 'fill="#111" stroke="none"')
  }</g></svg>`;
}

export function pieceEl(code) {
  const t = document.createElement('template');
  t.innerHTML = pieceSvg(code);
  return t.content.firstChild;
}

/** 'P' (FEN) -> 'wP'; 'n' -> 'bN' */
export const codeOf = c => (c === c.toUpperCase() ? 'w' : 'b') + c.toUpperCase();
