// Pequenos ajudantes para criar elementos sem framework.

export function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v; // use só com SVG do próprio projeto
    else if (k === 'style') el.style.cssText = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(Infinity).filter(x => x !== null && x !== undefined && x !== false));
  return el;
}

/** Transforma **negrito** em <strong>, com segurança (sem innerHTML). */
export function rich(text) {
  return String(text).split('**').map((part, i) => (i % 2 ? h('strong', {}, part) : part));
}

export const plain = text => String(text).replaceAll('**', '');

export function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const pick = list => list[Math.floor(Math.random() * list.length)];

const PATHS = {
  home: 'M3 11l9-8 9 8M5 10v10h14V10',
  map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15',
  target: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 8a4 4 0 100 8 4 4 0 000-8z',
  board: 'M4 4h16v16H4zM4 12h16M12 4v16M4 8h4v4M12 8h4v4',
  medal: 'M8 3l4 6 4-6M12 9a6 6 0 100 12 6 6 0 000-12z',
  gear: 'M12 9a3 3 0 100 6 3 3 0 000-6zM12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M5 19l3-3M16 8l3-3',
  sound: 'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 010 6M19 6a8 8 0 010 12',
  lock: 'M6 11h12v10H6zM8 11V7a4 4 0 018 0v4',
  check: 'M4 13l5 5L20 6',
  close: 'M5 5l14 14M19 5L5 19',
  menu: 'M4 6h16M4 12h16M4 18h16',
  chat: 'M4 5h16v11H10l-5 4v-4H4zM8 9h8M8 12h5',
  mail: 'M3 6h18v12H3zM3 7l9 7 9-7',
  search: 'M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13M20 20l-4.8-4.8',
  alert: 'M12 3.5 22 20.5H2zM12 10v4.5M12 17.2v.3',
  back: 'M15 5l-7 7 7 7',
  undo: 'M9 7L4 12l5 5M4 12h10a6 6 0 010 12',
  reset: 'M4 12a8 8 0 108-8 8 8 0 00-6 3M6 2v5h5',
  flip: 'M7 4v16M7 4L3 8M7 4l4 4M17 20V4M17 20l4-4M17 20l-4-4',
  book: 'M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14',
  doc: 'M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 00-4 10c1 1 1 2 1 3h6c0-1 0-2 1-3a6 6 0 00-4-10z',
  flag: 'M5 21V4M5 4h13l-3 4 3 4H5',
  hand: 'M8 12V5a1.5 1.5 0 013 0v5V3.500a1.500 1.500 0 013 0V10V5a1.500 1.500 0 013 0v8c0 5-2 8-6 8s-5-2-8-7c-1-2 1-3 3-1z',
  users: 'M9 11a3.500 3.500 0 100-7 3.500 3.500 0 000 7zM3 20c0-4 3-6 6-6s6 2 6 6M16 11a3 3 0 100-6M17 14c2.500.500 4 2.500 4 6',
  chart: 'M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-9',
  print: 'M7 8V3h10v5M7 17H4V9h16v8h-3M7 14h10v7H7z',
  screen: 'M3 4h18v12H3zM12 16v4M8 20h8',
  full: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  next: 'M9 5l7 7-7 7',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6',
  exit: 'M10 5H5v14h5M14 8l4 4-4 4M18 12H9',
  repeat: 'M4 12a8 8 0 0114-5M20 12a8 8 0 01-14 5M18 2v5h-5M6 22v-5h5',
  plus: 'M12 5v14M5 12h14',
  crown: 'M3 8l4 4 5-7 5 7 4-4-2 11H5zM5 21h14',
  cpu: 'M7 7h10v10H7zM10 10h4v4h-4zM9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4',
  prev: 'M15 5l-7 7 7 7',
  stop: 'M6 6h12v12H6z',
  calendar: 'M4 6h16v15H4zM4 10h16M8 3v5M16 3v5',
};

/** Nomes de todos os ícones (catálogo #/design). */
export const ICONES = () => Object.keys(PATHS);

export function icon(name) {
  const span = document.createElement('span');
  span.innerHTML = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[name]}"/></svg>`;
  return span.firstChild;
}
