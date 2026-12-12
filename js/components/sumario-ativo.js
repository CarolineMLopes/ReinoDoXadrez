// Sumário que acompanha a leitura (Apostila e Material de apoio): marca com aria-current
// o botão do assunto que está na tela. Os botões levam data-alvo com o id da seção.
export function sumarioAtivo(root) {
  if (!('IntersectionObserver' in window)) return;
  const botoes = new Map([...root.querySelectorAll('[data-alvo]')].map(b => [b.dataset.alvo, b]));
  const marcar = id => {
    botoes.forEach((b, alvo) => b.setAttribute('aria-current', String(alvo === id)));
    // na lateral fixa (que tem rolagem própria), o assunto atual fica sempre à vista, sem mexer na página
    const b = botoes.get(id), caixa = b?.closest('.apo-sumario');
    if (!b || !caixa || caixa.scrollHeight <= caixa.clientHeight + 4) return;
    const r = b.getBoundingClientRect(), c = caixa.getBoundingClientRect();
    if (r.top < c.top + 40 || r.bottom > c.bottom - 40) caixa.scrollTop += r.top - c.top - c.height / 2;
  };
  const io = new IntersectionObserver(entradas => {
    const visivel = entradas.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
    if (visivel) marcar(visivel.target.id);
  }, { rootMargin: '-20% 0px -70% 0px' });
  // as seções já existem dentro da página; o observador começa a valer quando ela entra na tela
  botoes.forEach((_, id) => { const s = root.querySelector(`#${CSS.escape(id)}`); if (s) io.observe(s); });
}
