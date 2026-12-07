// Site guardado no aparelho (sw.js) e aviso de versão nova.
import { h } from './dom.js';

/** Liga o sw.js. Quando chega uma versão nova, oferece trocar (fora da projeção). */
export function guardarSite() {
  if (!('serviceWorker' in navigator)) return;
  let trocando = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (trocando) location.reload(); });
  navigator.serviceWorker.register('sw.js').then(reg => {
    const pronta = () => reg.waiting && navigator.serviceWorker.controller && avisar(reg.waiting, () => { trocando = true; });
    pronta();
    reg.addEventListener('updatefound', () => reg.installing?.addEventListener('statechange', pronta));
  }).catch(() => { /* sem guardar: o site funciona normalmente pela internet */ });
}

let aviso = null;
function avisar(nova, antes) {
  if (aviso) return;
  aviso = h('div', { class: 'toast versao-nova', role: 'status' },
    h('span', {}, 'Há uma versão nova do site.'),
    h('button', { class: 'btn sun small', type: 'button', onclick: () => { antes(); nova.postMessage('atualizar'); } }, 'Atualizar'),
    h('button', { class: 'link-btn', type: 'button', onclick: () => { aviso.remove(); } }, 'Depois'));
  // na projeção e na tela do aluno o aviso espera o professor voltar
  const mostrar = () => {
    if (/\/(projetar|fazer)\b|^#\/?projetar/.test(location.hash)) return;
    window.removeEventListener('hashchange', depois);
    document.body.append(aviso);
  };
  const depois = () => setTimeout(mostrar, 50);
  window.addEventListener('hashchange', depois);
  mostrar();
}
