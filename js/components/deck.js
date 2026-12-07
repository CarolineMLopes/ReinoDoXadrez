// Moldura de projeção: na tela cheia, um slide 16:9 de 1280×720 ampliado por igual até caber.
import { h, icon } from '../core/dom.js';

/** Envolve o player e devolve {deck, button}. */
export function makeDeck(player) {
  const deck = h('div', { class: 'deck' }, player);
  const button = h('button', { class: 'tool', type: 'button', onclick: toggle });
  let slide = false;

  function fit() {
    const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    player.style.transform = slide ? `translate(-50%, -50%) scale(${scale})` : '';
  }
  function set(on) {
    slide = on;
    deck.classList.toggle('slide', on);
    button.replaceChildren(icon(on ? 'close' : 'full'), on ? 'Sair da tela cheia' : 'Tela cheia');
    fit();
  }
  function toggle() {
    if (slide) {
      if (document.fullscreenElement) document.exitFullscreen();
      set(false);
      return;
    }
    set(true);
    // sem suporte a tela cheia (alguns celulares), o slide ocupa a janela
    deck.requestFullscreen?.().catch(() => {});
  }
  const onChange = () => { if (!document.fullscreenElement) set(false); };
  document.addEventListener('fullscreenchange', onChange);
  window.addEventListener('resize', fit);
  window.addEventListener('hashchange', () => {
    document.removeEventListener('fullscreenchange', onChange);
    window.removeEventListener('resize', fit);
  }, { once: true });
  set(false);
  return { deck, button };
}
