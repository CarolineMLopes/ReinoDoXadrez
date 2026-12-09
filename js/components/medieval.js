// Figuras medievais desenhadas para o site (SVG próprio, sem imagens de terceiros).
// Usadas na aula "História do xadrez": cada peça ao lado de quem ela representa.
const PELE = '#f2c9a0';
const ROSTO = (cx, cy) => `
  <circle cx="${cx - 8}" cy="${cy - 2}" r="2.6" fill="#3a2a20"/><circle cx="${cx + 8}" cy="${cy - 2}" r="2.6" fill="#3a2a20"/>
  <path d="M${cx - 7} ${cy + 9} Q${cx} ${cy + 15} ${cx + 7} ${cy + 9}" fill="none" stroke="#7a3b2a" stroke-width="2.4" stroke-linecap="round"/>
  <circle cx="${cx - 14}" cy="${cy + 6}" r="4" fill="#f4a3a3" opacity=".6"/><circle cx="${cx + 14}" cy="${cy + 6}" r="4" fill="#f4a3a3" opacity=".6"/>`;

const FIGURAS = {
  soldado: `
  <ellipse cx="100" cy="228" rx="62" ry="8" fill="#000" opacity=".12"/>
  <rect x="146" y="18" width="6" height="212" rx="3" fill="#8a5a2b"/>
  <path d="M149 2 L160 26 L138 26 Z" fill="#b8c0c8" stroke="#6b7480" stroke-width="2"/>
  <rect x="80" y="178" width="17" height="46" rx="4" fill="#5b4632"/><rect x="103" y="178" width="17" height="46" rx="4" fill="#5b4632"/>
  <rect x="76" y="216" width="23" height="12" rx="5" fill="#3a2a20"/><rect x="101" y="216" width="23" height="12" rx="5" fill="#3a2a20"/>
  <path d="M70 110 L130 110 L142 190 L58 190 Z" fill="#b23a3a"/>
  <path d="M100 120 V178 M82 142 H118" stroke="#f3e6c8" stroke-width="9"/>
  <rect x="124" y="114" width="16" height="40" rx="8" fill="#b23a3a" transform="rotate(-25 132 114)"/>
  <circle cx="148" cy="138" r="9" fill="${PELE}"/>
  <circle cx="100" cy="82" r="27" fill="${PELE}"/>${ROSTO(100, 86)}
  <path d="M71 80 Q71 46 100 46 Q129 46 129 80 Z" fill="#9aa3ad" stroke="#6b7480" stroke-width="2"/>
  <rect x="68" y="74" width="64" height="9" rx="4" fill="#7f8893"/><rect x="97" y="78" width="6" height="16" rx="2" fill="#7f8893"/>
  <path d="M36 118 L84 118 L84 160 Q60 192 36 160 Z" fill="#2f5d8a" stroke="#1d3d5e" stroke-width="3"/>
  <path d="M60 118 V182" stroke="#f2c14e" stroke-width="8"/>`,

  castelo: `
  <ellipse cx="100" cy="226" rx="92" ry="10" fill="#6a8f4e" opacity=".55"/>
  <rect x="40" y="108" width="120" height="114" fill="#c9bda9" stroke="#8d806b" stroke-width="2"/>
  ${[40, 64, 88, 112, 136].map(x => `<rect x="${x}" y="94" width="14" height="16" fill="#c9bda9" stroke="#8d806b" stroke-width="2"/>`).join('')}
  <rect x="14" y="70" width="44" height="152" fill="#b8ab95" stroke="#8d806b" stroke-width="2"/>
  <rect x="142" y="70" width="44" height="152" fill="#b8ab95" stroke="#8d806b" stroke-width="2"/>
  <path d="M8 72 L36 22 L64 72 Z" fill="#b23a3a" stroke="#7d2424" stroke-width="2"/>
  <path d="M136 72 L164 22 L192 72 Z" fill="#b23a3a" stroke="#7d2424" stroke-width="2"/>
  <path d="M36 22 V4 M164 22 V4" stroke="#5b4632" stroke-width="3"/>
  <path d="M36 4 L54 10 L36 16 Z M164 4 L182 10 L164 16 Z" fill="#2f5d8a"/>
  <path d="M28 110 Q28 98 36 98 Q44 98 44 110 V124 H28 Z M156 110 Q156 98 164 98 Q172 98 172 110 V124 H156 Z" fill="#3a2a20"/>
  <path d="M78 222 V170 Q78 142 100 142 Q122 142 122 170 V222 Z" fill="#5b3a1e" stroke="#3a2a20" stroke-width="3"/>
  <path d="M86 150 V222 M100 142 V222 M114 150 V222 M78 172 H122 M78 196 H122" stroke="#2a1a10" stroke-width="3"/>
  <path d="M62 128 Q62 118 68 118 Q74 118 74 128 V140 H62 Z M126 128 Q126 118 132 118 Q138 118 138 128 V140 H126 Z" fill="#3a2a20"/>
  <path d="M14 150 H58 M14 186 H58 M142 150 H186 M142 186 H186 M40 196 H78 M122 196 H160" stroke="#a59780" stroke-width="2"/>`,

  cavaleiro: `
  <ellipse cx="104" cy="228" rx="82" ry="8" fill="#000" opacity=".12"/>
  <path d="M46 140 Q16 160 26 204 Q38 176 54 152 Z" fill="#3a2a20"/>
  ${[52, 72, 124, 144].map(x => `<rect x="${x}" y="164" width="12" height="56" rx="4" fill="#8b5a2b"/><rect x="${x - 1}" y="214" width="14" height="10" rx="3" fill="#2a1a10"/>`).join('')}
  <ellipse cx="100" cy="150" rx="60" ry="27" fill="#8b5a2b"/>
  <path d="M138 142 L162 94 L182 104 L160 158 Z" fill="#8b5a2b"/>
  <path d="M160 90 L194 110 Q200 122 190 126 L168 120 Z" fill="#8b5a2b"/>
  <path d="M162 90 L168 76 L172 94 Z" fill="#8b5a2b"/><circle cx="176" cy="104" r="3" fill="#1a1a1a"/>
  <path d="M136 146 L158 92 L166 94 L144 150 Z" fill="#3a2a20"/>
  <path d="M44 138 Q100 118 152 138 L152 180 L44 180 Z" fill="#2f5d8a"/>
  <path d="M44 180 ${Array.from({ length: 9 }, (_, i) => `L${50 + i * 12} 190 L${56 + i * 12} 180`).join(' ')}" fill="#f2c14e"/>
  <path d="M90 128 L86 166" stroke="#9aa3ad" stroke-width="14" stroke-linecap="round"/>
  <path d="M80 78 L120 78 L124 134 L76 134 Z" fill="#9aa3ad" stroke="#6b7480" stroke-width="2"/>
  <path d="M84 84 L116 84 L118 132 L82 132 Z" fill="#f3e6c8"/><path d="M100 88 V128 M88 104 H112" stroke="#b23a3a" stroke-width="7"/>
  <rect x="84" y="40" width="32" height="40" rx="7" fill="#9aa3ad" stroke="#6b7480" stroke-width="2"/>
  <rect x="88" y="56" width="24" height="5" rx="2" fill="#2a2a2a"/>
  <path d="M100 40 Q96 20 112 14 Q106 30 112 40 Z" fill="#b23a3a"/>
  <path d="M104 112 L196 52" stroke="#8a5a2b" stroke-width="7" stroke-linecap="round"/>
  <path d="M112 100 L126 112 L118 120 Z" fill="#7f8893"/>
  <path d="M58 96 L84 96 L84 124 Q71 142 58 124 Z" fill="#b23a3a" stroke="#7d2424" stroke-width="2"/>
  <path d="M71 98 V134" stroke="#f2c14e" stroke-width="5"/>`,

  bispo: `
  <ellipse cx="100" cy="228" rx="62" ry="8" fill="#000" opacity=".12"/>
  <rect x="148" y="52" width="6" height="176" rx="3" fill="#c99a2e"/>
  <path d="M151 56 Q151 24 168 24 Q182 24 182 40 Q182 54 168 54 Q160 54 160 44" fill="none" stroke="#c99a2e" stroke-width="7" stroke-linecap="round"/>
  <path d="M68 112 Q100 102 132 112 L146 226 L54 226 Z" fill="#f3ead8" stroke="#c9b99a" stroke-width="2"/>
  <path d="M92 112 L108 112 L112 226 L88 226 Z" fill="#c99a2e"/>
  <path d="M100 150 V200 M86 166 H114" stroke="#7a2f6e" stroke-width="6"/>
  <path d="M66 112 Q100 100 134 112 L140 150 Q100 162 60 150 Z" fill="#7a2f6e"/>
  <rect x="126" y="118" width="16" height="36" rx="8" fill="#7a2f6e" transform="rotate(-20 134 118)"/>
  <circle cx="148" cy="140" r="9" fill="${PELE}"/>
  <circle cx="100" cy="84" r="26" fill="${PELE}"/>${ROSTO(100, 88)}
  <path d="M76 70 L80 26 Q100 8 120 26 L124 70 Z" fill="#f3ead8" stroke="#c99a2e" stroke-width="3"/>
  <path d="M100 18 V66 M86 36 H114" stroke="#c99a2e" stroke-width="5"/>
  <rect x="74" y="62" width="52" height="9" rx="3" fill="#c99a2e"/>`,

  rainha: `
  <ellipse cx="100" cy="228" rx="70" ry="8" fill="#000" opacity=".12"/>
  <path d="M70 60 Q60 120 64 150 L136 150 Q140 120 130 60 Z" fill="#7a4a1f"/>
  <path d="M74 118 Q100 108 126 118 L162 226 L38 226 Z" fill="#8e3b8e"/>
  <path d="M74 118 Q100 108 126 118 L120 150 Q100 156 80 150 Z" fill="#6d2a6d"/>
  <path d="M80 150 Q100 158 120 150" stroke="#f2c14e" stroke-width="6" fill="none"/>
  <path d="M100 158 L84 226 M100 158 L116 226" stroke="#b25cb2" stroke-width="3"/>
  <rect x="58" y="122" width="16" height="44" rx="8" fill="#8e3b8e" transform="rotate(18 66 122)"/>
  <rect x="126" y="122" width="16" height="44" rx="8" fill="#8e3b8e" transform="rotate(-18 134 122)"/>
  <circle cx="58" cy="164" r="8" fill="${PELE}"/><circle cx="142" cy="164" r="8" fill="${PELE}"/>
  <circle cx="100" cy="84" r="26" fill="${PELE}"/>${ROSTO(100, 88)}
  <path d="M74 84 Q72 56 100 56 Q128 56 126 84 Q118 66 100 66 Q82 66 74 84 Z" fill="#7a4a1f"/>
  <path d="M86 112 Q100 120 114 112" stroke="#f2c14e" stroke-width="3" fill="none"/><circle cx="100" cy="119" r="4" fill="#d64545"/>
  <path d="M76 58 L80 30 L90 46 L100 24 L110 46 L120 30 L124 58 Z" fill="#f2c14e" stroke="#c99a2e" stroke-width="2"/>
  <circle cx="100" cy="46" r="4" fill="#d64545"/><circle cx="86" cy="52" r="3" fill="#3f7fc8"/><circle cx="114" cy="52" r="3" fill="#3f7fc8"/>`,

  rei: `
  <ellipse cx="100" cy="228" rx="72" ry="8" fill="#000" opacity=".12"/>
  <path d="M62 112 Q100 98 138 112 L168 226 L32 226 Z" fill="#b23a3a"/>
  <path d="M84 112 L116 112 L124 226 L76 226 Z" fill="#2f5d8a"/>
  <path d="M100 120 V226" stroke="#f2c14e" stroke-width="4"/>
  <path d="M62 112 L32 226 L46 226 L72 116 Z M138 112 L168 226 L154 226 L128 116 Z" fill="#fbf7ee"/>
  ${[[52, 150], [44, 180], [38, 210], [148, 150], [156, 180], [162, 210]].map(([x, y]) => `<path d="M${x} ${y} l3 6 l-3 -2 l-3 2 Z" fill="#1a1a1a"/>`).join('')}
  <path d="M64 108 Q100 124 136 108 L136 118 Q100 134 64 118 Z" fill="#fbf7ee"/>
  <rect x="126" y="118" width="16" height="38" rx="8" fill="#b23a3a" transform="rotate(-22 134 118)"/>
  <rect x="150" y="70" width="6" height="96" rx="3" fill="#c99a2e"/><circle cx="153" cy="66" r="10" fill="#f2c14e" stroke="#c99a2e" stroke-width="2"/>
  <path d="M153 50 V60 M148 54 H158" stroke="#c99a2e" stroke-width="3"/>
  <circle cx="150" cy="144" r="9" fill="${PELE}"/>
  <circle cx="100" cy="80" r="26" fill="${PELE}"/>${ROSTO(100, 82)}
  <path d="M76 86 Q78 124 100 126 Q122 124 124 86 Q116 100 100 100 Q84 100 76 86 Z" fill="#8a6a4a"/>
  <path d="M88 96 Q100 90 112 96" stroke="#8a6a4a" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M90 92 Q100 98 110 92" stroke="#7a3b2a" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <path d="M72 62 L76 26 L88 44 L100 18 L112 44 L124 26 L128 62 Z" fill="#f2c14e" stroke="#c99a2e" stroke-width="2"/>
  <rect x="70" y="56" width="60" height="10" rx="3" fill="#c99a2e"/>
  <circle cx="100" cy="40" r="5" fill="#d64545"/><circle cx="84" cy="50" r="3.5" fill="#3f9f5f"/><circle cx="116" cy="50" r="3.5" fill="#3f9f5f"/>`,
};

/** Figura medieval desenhada em SVG (soldado, castelo, cavaleiro, bispo, rainha, rei). */
export function figuraMedieval(nome, rotulo) {
  const el = document.createElement('div');
  el.className = 'figura-medieval';
  el.innerHTML = `<svg viewBox="0 0 200 240" role="img" aria-label="${rotulo ?? nome}" xmlns="http://www.w3.org/2000/svg">${FIGURAS[nome]}</svg>`;
  return el;
}
export const FIGURAS_MEDIEVAIS = Object.keys(FIGURAS);
