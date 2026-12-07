// Peças de interface reutilizáveis.
import { h, icon } from '../core/dom.js';
import { canSpeak, speak } from '../core/audio.js';

export function bar(ratio, label) {
  const fill = h('i');
  const el = h('div', { class: 'bar', role: 'progressbar', 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': 100 }, fill);
  el.set = r => {
    fill.style.width = `${Math.round(r * 100)}%`;
    el.setAttribute('aria-valuenow', Math.round(r * 100));
  };
  el.set(ratio);
  return el;
}

export function listenBtn(getText) {
  if (!canSpeak) return null;
  return h('button', { class: 'listen', type: 'button', onclick: () => speak(getText()) }, icon('sound'), 'Ouvir');
}

/** Abre uma janela. build(close) devolve o conteúdo. */
export function openDialog(build) {
  const dlg = h('dialog');
  const close = () => dlg.close();
  dlg.append(build(close));
  dlg.addEventListener('close', () => dlg.remove());
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
  document.body.append(dlg);
  dlg.showModal();
}

export function toast(text) {
  const el = h('div', { class: 'toast', role: 'status' }, text);
  document.body.append(el);
  setTimeout(() => el.remove(), 2800);
}
