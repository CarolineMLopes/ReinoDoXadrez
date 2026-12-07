// Roteador por endereço (#/ano1/pecas). Cada tela é uma função que devolve um elemento.
let refresh = () => {};
let enabled = true; // falso enquanto as telas de acesso (login) estão abertas
let started = false;
export const setRouting = on => { enabled = on; if (on && started) refresh(); };
export const go = path => { location.hash = `#/${path}`; };
export const rerender = () => refresh();

function match(pattern, path) {
  const a = pattern.split('/');
  const b = path.split('/');
  if (a.length !== b.length) return null;
  const params = {};
  for (let i = 0; i < a.length; i++) {
    if (a[i].startsWith(':')) params[a[i].slice(1)] = b[i];
    else if (a[i] !== b[i]) return null;
  }
  return params;
}

export function startRouter(routes, outlet, beforeRender) {
  started = true;
  refresh = () => {
    if (!enabled) return;
    const path = location.hash.replace(/^#\/?/, '').replace(/\/$/, '');
    for (const [pattern, view, opts = {}] of routes) {
      const params = match(pattern, path);
      if (!params) continue;
      const el = view(params);
      if (!el) return go(''); // conteúdo inexistente ou bloqueado: volta ao início
      beforeRender({ path, bare: opts.bare, print: opts.print });
      outlet.replaceChildren(el);
      window.scrollTo({ top: 0, behavior: 'instant' });
      outlet.focus({ preventScroll: true });
      return;
    }
    go('');
  };
  window.addEventListener('hashchange', refresh);
  refresh();
}
