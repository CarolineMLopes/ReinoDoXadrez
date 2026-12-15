// Cronograma dos Planos de aula: distribui as aulas pelas datas de um semestre ou de um ano letivo,
// nos dias da semana em que a turma tem aula, pulando as férias e os recessos informados pelo professor.
// As datas são 'AAAA-MM-DD' (hora local), como as dos campos de data.

export const PERIODOS = [
  { id: 'semestral', label: 'Semestral', resumo: 'Cerca de 20 semanas', semanas: 20 },
  { id: 'anual', label: 'Anual', resumo: 'O ano letivo inteiro', semanas: 40 },
];
export const DIAS_SEMANA = [[1, 'Seg', 'segunda'], [2, 'Ter', 'terça'], [3, 'Qua', 'quarta'], [4, 'Qui', 'quinta'], [5, 'Sex', 'sexta'], [6, 'Sáb', 'sábado']];

export const paraData = iso => { const [a, m, d] = String(iso).split('-').map(Number); return new Date(a, m - 1, d); };
export const paraIso = dt => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
const somaDias = (dt, n) => new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + n);
const valida = iso => /^\d{4}-\d{2}-\d{2}$/.test(iso ?? '') && !Number.isNaN(paraData(iso).getTime());

/** Início sugerido: em novembro e dezembro, a primeira segunda-feira de fevereiro do ano seguinte; senão, hoje. */
export function inicioSugerido(hoje = new Date()) {
  if (hoje.getMonth() < 10) return paraIso(hoje);
  let dt = new Date(hoje.getFullYear() + 1, 1, 1);
  while (dt.getDay() !== 1) dt = somaDias(dt, 1);
  return paraIso(dt);
}
/** Fim sugerido: semestral, 20 semanas depois do início; anual, a metade de dezembro do mesmo ano. */
export function fimSugerido(periodo, inicio) {
  const ini = paraData(inicio);
  if (periodo === 'anual') {
    const fim = new Date(ini.getFullYear(), 11, 15);
    return paraIso(fim > ini ? fim : somaDias(ini, 7 * 40));
  }
  return paraIso(somaDias(ini, 7 * 20 - 3));
}

/** Férias e recessos válidos (com as duas datas, a primeira antes da segunda). */
export const feriasValidas = (ferias = []) => ferias.filter(f => valida(f.de) && valida(f.ate) && f.de <= f.ate);
const emFerias = (iso, ferias) => ferias.find(f => iso >= f.de && iso <= f.ate) ?? null;

/**
 * Datas de aula entre o início e o fim, nos dias escolhidos, sem as férias.
 * Devolve também as férias que caem no período (para mostrar no cronograma).
 */
export function datasDeAula({ inicio, fim, dias = [], ferias = [] }) {
  if (!valida(inicio) || !valida(fim) || inicio > fim || !dias.length) return { datas: [], pausas: [], puladas: 0 };
  const validas = feriasValidas(ferias);
  const datas = [];
  let puladas = 0;
  for (let dt = paraData(inicio), n = 0; paraIso(dt) <= fim && n < 800; dt = somaDias(dt, 1), n++) {
    if (!dias.includes(dt.getDay())) continue;
    if (emFerias(paraIso(dt), validas)) { puladas++; continue; }
    datas.push(paraIso(dt));
  }
  const pausas = validas.filter(f => f.ate >= inicio && f.de <= fim);
  return { datas, pausas, puladas };
}

/**
 * Distribui as aulas pelas datas, na ordem. Sobrando datas, as aulas ficam espaçadas por igual e os
 * encontros entre elas viram "Prática e revisão" da última aula dada; faltando, as últimas aulas ficam de fora.
 */
export function distribuir(datas, aulas) {
  const n = datas.length;
  const usadas = aulas.slice(0, n);
  const posicao = new Map(usadas.map((id, i) => [Math.floor((i * n) / usadas.length), id]));
  let ultima = null;
  const encontros = datas.map((data, i) => {
    const aula = posicao.get(i);
    if (aula) { ultima = aula; return { data, aula }; }
    return { data, revisao: ultima };
  });
  return { encontros, fora: aulas.slice(n) };
}
