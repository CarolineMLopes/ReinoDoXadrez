// Seleção de temas (matérias) para atividades e provas: um, vários ou todos.
import { h, icon } from '../core/dom.js';
import { SKILLS } from '../gerador/conteudos.js';

/**
 * skills: temas disponíveis (ids de SKILLS). weak: temas que precisam de revisão.
 * Devolve { el, value() } com os temas marcados, na ordem da lista.
 */
export function themePicker(skills, { weak = [], initial = skills, title = 'Temas', onChange } = {}) {
  const boxes = skills.map(s => h('input', { type: 'checkbox', value: s, checked: initial.includes(s) }));
  const count = h('span', { class: 'tp-count', 'aria-live': 'polite' });
  const value = () => boxes.filter(b => b.checked).map(b => b.value);
  const update = () => {
    const n = value().length;
    count.textContent = n === 0 ? 'Nenhum tema marcado' : n === skills.length ? `Todos os ${n} temas` : `${n} de ${skills.length} temas`;
    onChange?.(value());
  };
  const set = fn => { boxes.forEach(b => { b.checked = fn(b.value); }); update(); };
  boxes.forEach(b => b.addEventListener('change', update));
  update();
  const el = h('fieldset', { class: 'tp' },
    h('legend', {}, title),
    h('div', { class: 'tp-tools' },
      h('button', { class: 'btn plain small', type: 'button', onclick: () => set(() => true) }, icon('check'), 'Selecionar todos'),
      h('button', { class: 'btn plain small', type: 'button', onclick: () => set(() => false) }, icon('close'), 'Desmarcar todos'),
      weak.length > 0 && h('button', { class: 'btn plain small', type: 'button', onclick: () => set(s => weak.includes(s)) }, icon('repeat'), 'Só o que precisa de revisão'),
      count),
    h('div', { class: 'tp-list' }, skills.map((s, i) => h('label', { class: `tp-item${weak.includes(s) ? ' weak' : ''}` }, boxes[i], h('span', {}, SKILLS[s])))));
  const sem = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  /** Mostra só os temas cujo nome contém o texto; devolve quantos ficaram visíveis. */
  const filtrar = q => {
    const alvo = sem(q.trim());
    let n = 0;
    boxes.forEach((b, i) => { const ok = !alvo || sem(SKILLS[skills[i]]).includes(alvo); b.closest('label').hidden = !ok; n += ok; });
    el.hidden = n === 0;
    return n;
  };
  return { el, value, filtrar };
}
