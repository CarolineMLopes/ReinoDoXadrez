// Roteador por endereço (#/ano1/pecas). Cada tela é uma função que devolve um elemento.
let refresh = () => {};
let enabled = true; // falso enquanto as telas de acesso (login) estão abertas
let started = false;
export const setRouting = on => { enabled = on; if (on && started) refresh(); };
export const go = path => { location.hash = `#/${path}`; };
// rerender({ manter: true }): redesenha a mesma página sem voltar ao topo, sem a animação de entrada
// e com o foco de volta no controle que tinha (marcado com data-foco), p. ex. ao marcar uma caixa.
export const rerender = (opts = {}) => refresh(opts);
// página aberta antes da atual (para o "Voltar" levar de onde o professor veio)
let atual = null;
let anterior = null;
export const rotaAnterior = () => anterior;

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
  refresh = (opts = {}) => {
    if (!enabled) return;
    const path = location.hash.replace(/^#\/?/, '').replace(/\/$/, '');
    const manter = opts.manter === true && path === atual;
    const topo = window.scrollY;
    const antigo = manter ? document.activeElement?.closest?.('[data-foco]') : null;
    const foco = antigo?.dataset.foco;
    const altura = antigo?.getBoundingClientRect().top;
    if (path !== atual) { anterior = atual; atual = path; }
    for (const [pattern, view, opts = {}] of routes) {
      const params = match(pattern, path);
      if (!params) continue;
      const el = view(params);
      if (!el) return go(''); // conteúdo inexistente ou bloqueado: volta ao início
      beforeRender({ path, bare: opts.bare, print: opts.print });
      if (manter) el.classList?.remove('enter');
      outlet.replaceChildren(el);
      if (manter) {
        window.scrollTo({ top: topo, behavior: 'instant' });
        const alvo = foco && [...outlet.querySelectorAll('[data-foco]')].find(x => x.dataset.foco === foco);
        // se o que está acima mudou de altura, compensa: a caixa clicada fica no mesmo ponto da tela
        if (alvo) window.scrollBy({ top: alvo.getBoundingClientRect().top - altura, behavior: 'instant' });
        alvo?.focus({ preventScroll: true });
        if (!alvo || document.activeElement !== alvo) outlet.focus({ preventScroll: true }); // botão que ficou desativado
        return;
      }
      window.scrollTo({ top: 0, behavior: 'instant' });
      outlet.focus({ preventScroll: true });
      return;
    }
    go('');
  };
  window.addEventListener('hashchange', refresh);
  refresh();
}
