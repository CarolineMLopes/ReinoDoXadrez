// Tito (peão curioso) e Dona Aurora (dama que ensina).
import { h } from '../core/dom.js';

const MOUTHS = {
  happy: '<path d="M44 47q6 7 12 0" fill="none" stroke="#12343a" stroke-width="3" stroke-linecap="round"/>',
  wow: '<ellipse cx="50" cy="49" rx="4.5" ry="5.5" fill="#12343a"/>',
  think: '<path d="M45 49h9" stroke="#12343a" stroke-width="3" stroke-linecap="round"/>',
};
const eyes = y => `<g fill="#12343a"><circle cx="43" cy="${y}" r="3.2"/><circle cx="57" cy="${y}" r="3.2"/></g><g fill="#f08a6f" opacity=".55"><circle cx="37" cy="${y + 7}" r="3.6"/><circle cx="63" cy="${y + 7}" r="3.6"/></g>`;

const BODY = {
  tito: mood => `<g stroke="#12343a" stroke-width="3" stroke-linejoin="round">
    <path d="M36 60h28q-2 24 12 38H24q14-14 12-38z" fill="#fff6df"/><rect x="18" y="97" width="64" height="15" rx="7" fill="#fff6df"/>
    <circle cx="50" cy="40" r="23" fill="#fff6df"/>
    <path d="M30 59q20 11 40 0l3 9q-23 12-46 0z" fill="#e2553d"/><path d="M63 68l11 18 8-8-9-13z" fill="#e2553d"/></g>${eyes(38)}${MOUTHS[mood]}`,
  aurora: mood => `<g stroke="#12343a" stroke-width="3" stroke-linejoin="round">
    <path d="M34 58h32q0 26 14 40H20q14-14 14-40z" fill="#8a5cc0"/><rect x="15" y="97" width="70" height="15" rx="7" fill="#8a5cc0"/>
    <path d="M28 40q0-20 22-20t22 20v8q0 14-22 14T28 48z" fill="#ffe9cf"/>
    <path d="M24 30l-4-22 15 11 15-16 15 16 15-11-4 22z" fill="#ffc93c"/><path d="M34 62q16 9 32 0" fill="none" stroke="#ffc93c" stroke-width="5"/></g>${eyes(41)}${MOUTHS[mood].replaceAll('47q', '50q').replaceAll('M45 49', 'M45 52').replace('cy="49"', 'cy="52"')}`,
};

export const MASCOT_NAMES = { tito: 'Tito', aurora: 'Dona Aurora' };

export function mascot(who = 'tito', mood = 'happy') {
  const el = h('div', { class: 'mascot', role: 'img', 'aria-label': MASCOT_NAMES[who] });
  const draw = m => { el.innerHTML = `<svg viewBox="0 0 100 116">${BODY[who](m)}</svg>`; };
  draw(mood);
  el.setMood = (m, hop = false) => {
    draw(m);
    el.classList.remove('hop');
    if (hop) { void el.offsetWidth; el.classList.add('hop'); }
  };
  return el;
}
