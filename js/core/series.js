// Séries das turmas, por etapa de ensino.
import { h } from './dom.js';

export const ETAPAS = [
  ['Ensino Fundamental I', [['ef1-1', '1º ano'], ['ef1-2', '2º ano'], ['ef1-3', '3º ano'], ['ef1-4', '4º ano'], ['ef1-5', '5º ano']]],
  ['Ensino Fundamental II', [['ef2-6', '6º ano'], ['ef2-7', '7º ano'], ['ef2-8', '8º ano'], ['ef2-9', '9º ano']]],
  ['Ensino Médio', [['em-1', '1º ano'], ['em-2', '2º ano'], ['em-3', '3º ano']]],
];

/** Nome completo da série, ex.: "6º ano · Ensino Fundamental II". */
export function serieName(code) {
  for (const [etapa, list] of ETAPAS) {
    const hit = list.find(([c]) => c === code);
    if (hit) return `${hit[1]} · ${etapa}`;
  }
  return '';
}

/** Lista de seleção com as séries agrupadas por etapa. */
export function serieSelect(value = '', { required = true } = {}) {
  return h('select', { required },
    h('option', { value: '', disabled: required, selected: !value }, 'Escolha a série'),
    ETAPAS.map(([etapa, list]) => h('optgroup', { label: etapa },
      list.map(([code, label]) => h('option', { value: code, selected: code === value }, `${label} (${etapa.replace('Ensino ', '')})`)))));
}
