// Planos de aula › Matérias: o professor escolhe quais aulas vai dar neste ano (nem sempre dá para
// passar tudo) e pode trazer matérias de outro ano (a turma do 3º ano que continua no 4º).
// A escolha vale para a lista de planos e para o Cronograma; fica salva por faixa, neste aparelho.
import { h, icon } from '../core/dom.js';
import { store } from '../core/store.js';
import { rerender } from '../router.js';
import { findAula, aulaNumero } from '../content/levels.js';
import { aulasDaFaixa, aulasOferecidas, niveisDe, NIVEIS } from '../planos/montar.js';

const todas = () => store.settings.planoMaterias ?? {};
const escolhaDa = faixaId => {
  const m = todas()[faixaId] ?? {};
  return { fora: new Set(m.fora ?? []), extra: new Set(m.extra ?? []) };
};
function guardar(faixaId, e) {
  const resto = { ...todas() };
  if (!e.fora.size && !e.extra.size) delete resto[faixaId];
  else resto[faixaId] = { fora: [...e.fora], extra: [...e.extra] };
  store.setSetting('planoMaterias', resto);
  rerender({ manter: true });
}

/**
 * As aulas da faixa com a escolha do professor: `todas` (recomendadas + trazidas, na ordem do site)
 * e `escolhidas` (as que ele vai dar).
 */
export function materiasDa(faixaId) {
  const e = escolhaDa(faixaId);
  const base = new Set(aulasDaFaixa(faixaId));
  const lista = aulasOferecidas().filter(id => base.has(id) || e.extra.has(id));
  return { todas: lista, escolhidas: lista.filter(id => !e.fora.has(id)), trazidas: e.extra, fora: e.fora };
}

const nomeCurto = id => findAula(id)?.aula.title ?? id;
const numero = id => (aulaNumero(id) ? String(aulaNumero(id)) : 'C');

/**
 * Painel leve de matérias. `noNivel(id)`: a aula aparece com o filtro de nível atual.
 * `rotulo`: nome da faixa ("3º ano").
 */
export function materiasPainel(faixaId, { noNivel = () => true, rotulo = '' } = {}) {
  const e = escolhaDa(faixaId);
  const { todas: lista } = materiasDa(faixaId);
  const visiveis = lista.filter(noNivel);
  const marcadas = visiveis.filter(id => !e.fora.has(id));
  const outras = aulasOferecidas().filter(id => !lista.includes(id) && noNivel(id));

  const alternar = id => {
    // matéria trazida de outro ano: tocar de novo devolve (sai da lista)
    if (e.extra.has(id)) { e.extra.delete(id); e.fora.delete(id); } else if (e.fora.has(id)) e.fora.delete(id); else e.fora.add(id);
    guardar(faixaId, e);
  };
  const chip = id => {
    const on = !e.fora.has(id);
    const trazida = e.extra.has(id);
    return h('li', {}, h('button', {
      type: 'button', class: `mat-chip${on ? ' on' : ''}${trazida ? ' trazida' : ''}`, 'aria-pressed': String(on),
      title: trazida ? 'Trazida de outro ano. Toque para devolver.' : on ? 'Vou dar esta matéria. Toque para tirar.' : 'Fora deste ano. Toque para incluir.',
      onclick: () => alternar(id),
    }, h('span', { class: 'mat-chip-n', 'aria-hidden': 'true' }, numero(id)), h('span', { class: 'mat-chip-t' }, nomeCurto(id)),
    trazida ? h('span', { class: 'mat-chip-tag' }, 'trazida') : null));
  };
  // agrupa por nível, como a lista de planos
  const grupos = NIVEIS.map(n => [n, visiveis.filter(id => niveisDe(id)[0] === n.id)]).filter(([, l]) => l.length);

  const todasOn = () => { visiveis.forEach(id => e.fora.delete(id)); guardar(faixaId, e); };
  const nenhuma = () => { visiveis.forEach(id => e.fora.add(id)); guardar(faixaId, e); };

  const trazer = outras.length ? h('details', { class: 'mat-trazer' },
    h('summary', {}, icon('plus'), `Trazer matéria de outro ano`, h('small', {}, ` · ${outras.length} disponíveis`)),
    h('p', { class: 'muted small' }, 'Para a turma que não terminou o conteúdo no ano anterior, ou que já pode avançar.'),
    h('ul', { class: 'mat-chips' }, outras.map(id => h('li', {}, h('button', {
      type: 'button', class: 'mat-chip add', onclick: () => { e.extra.add(id); e.fora.delete(id); guardar(faixaId, e); },
    }, h('span', { class: 'mat-chip-n', 'aria-hidden': 'true' }, numero(id)), h('span', { class: 'mat-chip-t' }, nomeCurto(id)), icon('plus')))))) : null;

  return h('section', { class: 'panel materias stack sm', 'aria-labelledby': 'mat-titulo' },
    h('div', { class: 'mat-cab' },
      h('div', {},
        h('h2', { class: 'group-title', id: 'mat-titulo' }, 'Matérias deste ano'),
        h('p', { class: 'muted small' }, `Desmarque o que não vai dar${rotulo ? ` no ${rotulo}` : ''}. O que ficar de fora pode continuar no ano seguinte.`)),
      h('div', { class: 'mat-conta', 'aria-live': 'polite' }, h('strong', {}, String(marcadas.length)), h('span', {}, `de ${visiveis.length}`))),
    h('div', { class: 'mat-barra', 'aria-hidden': 'true' }, h('i', { style: `width: ${visiveis.length ? (100 * marcadas.length) / visiveis.length : 0}%` })),
    grupos.map(([n, l]) => h('div', { class: 'mat-grupo' },
      grupos.length > 1 ? h('h3', { class: 'mat-nivel' }, n.label) : null,
      h('ul', { class: 'mat-chips' }, l.map(chip)))),
    h('div', { class: 'mat-acoes' },
      h('button', { type: 'button', class: 'btn plain small', onclick: todasOn, disabled: marcadas.length === visiveis.length }, icon('check'), 'Todas'),
      h('button', { type: 'button', class: 'btn plain small', onclick: nenhuma, disabled: !marcadas.length }, icon('close'), 'Nenhuma')),
    trazer);
}
