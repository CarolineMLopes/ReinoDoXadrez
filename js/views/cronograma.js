// Planos de aula › Período: o professor escolhe semestral ou anual, os dias de aula e as férias,
// e as aulas da lista viram um cronograma com datas. Tudo fica salvo neste aparelho.
import { h, icon } from '../core/dom.js';
import { store } from '../core/store.js';
import { findAula, aulaNumero } from '../content/levels.js';
import { PERIODOS, DIAS_SEMANA, inicioSugerido, fimSugerido, datasDeAula, distribuir, paraData, feriasValidas } from '../planos/cronograma.js';

const fmt = (iso, opcoes) => paraData(iso).toLocaleDateString('pt-BR', opcoes);
const curta = iso => fmt(iso, { day: 'numeric', month: 'short' }).replace('.', '');
const tituloDe = id => { const n = aulaNumero(id); const t = findAula(id)?.aula.title ?? id; return n ? `Aula ${n}: ${t}` : t; };

/** Configuração salva do período (com valores sugeridos na primeira vez). */
function config() {
  const s = store.settings;
  const periodo = PERIODOS.some(p => p.id === s.planoPeriodo) ? s.planoPeriodo : '';
  const inicio = s.planoInicio || inicioSugerido();
  return {
    periodo, inicio,
    fim: s.planoFim || fimSugerido(periodo || 'semestral', inicio),
    dias: Array.isArray(s.planoDias) && s.planoDias.length ? s.planoDias : [1],
    ferias: Array.isArray(s.planoFerias) ? s.planoFerias : [],
  };
}
const salvar = (k, v) => store.setSetting(k, v);
// replaceChildren escreveria "null": deixa de fora o que não vai aparecer
const trocar = (el, ...filhos) => el.replaceChildren(...filhos.flat().filter(x => x != null && x !== false));

/** Sugestões de férias e recessos comuns, para o professor só ajustar as datas. */
function sugestoes(inicio, fim) {
  const a = paraData(inicio).getFullYear();
  const b = paraData(fim).getFullYear();
  return [
    { nome: 'Férias de julho', de: `${a}-07-01`, ate: `${a}-07-31` },
    { nome: 'Recesso de Carnaval', de: '', ate: '' },
    { nome: 'Férias de fim de ano', de: `${b}-12-20`, ate: `${b + 1}-01-31` },
  ].filter(f => !f.de || (f.ate >= inicio && f.de <= fim));
}

/**
 * Seletor de período (Só a lista, Semestral, Anual). `aoMudar` redesenha a página.
 * `grupo` é o mesmo construtor de cartões usado nos outros filtros dos Planos.
 */
export function periodoEscolha(grupo) {
  const { periodo } = config();
  return grupo('Período', [
    ['', 'Só a lista', 'Sem datas'],
    ...PERIODOS.map(p => [p.id, p.label, p.resumo]),
  ], periodo, 'planoPeriodo', { texto: 'Escolha semestral ou anual para ver as aulas distribuídas nas datas, sem as férias.' });
}

/** Painel do cronograma: datas, dias de aula, férias e as aulas distribuídas. */
export function cronogramaPainel(aulas, { faixa, min }) {
  const c = config();
  if (!c.periodo) return null;
  const periodo = PERIODOS.find(p => p.id === c.periodo);
  // ao trocar de período, o fim volta ao sugerido para ele
  if (store.settings.planoPeriodoFim !== c.periodo) { c.fim = fimSugerido(c.periodo, c.inicio); salvar('planoFim', c.fim); salvar('planoPeriodoFim', c.periodo); }

  const resultado = h('div', { class: 'crono-resultado', 'aria-live': 'polite' });
  const inicio = h('input', { type: 'date', value: c.inicio, required: true });
  const fim = h('input', { type: 'date', value: c.fim, required: true });
  inicio.addEventListener('change', () => { if (inicio.value) { c.inicio = inicio.value; salvar('planoInicio', c.inicio); desenhar(); } });
  fim.addEventListener('change', () => { if (fim.value) { c.fim = fim.value; salvar('planoFim', c.fim); desenhar(); } });

  const dias = h('div', { class: 'crono-dias', role: 'group', 'aria-label': 'Dias de aula' }, DIAS_SEMANA.map(([n, curto, longo]) => h('button', {
    type: 'button', class: 'crono-dia', 'aria-pressed': String(c.dias.includes(n)), 'aria-label': longo, title: longo,
    onclick: e => {
      const on = !c.dias.includes(n);
      if (!on && c.dias.length === 1) return; // pelo menos um dia
      c.dias = on ? [...c.dias, n].sort() : c.dias.filter(x => x !== n);
      e.currentTarget.setAttribute('aria-pressed', String(on));
      salvar('planoDias', c.dias); desenhar();
    },
  }, curto)));

  // férias e recessos: uma linha por pausa, com nome e as duas datas
  const lista = h('ul', { class: 'crono-ferias' });
  const guardarFerias = () => { salvar('planoFerias', c.ferias); desenhar(); };
  const linhaFerias = (f, i) => {
    const nome = h('input', { type: 'text', value: f.nome ?? '', maxlength: 40, placeholder: 'Ex.: Férias de julho', 'aria-label': 'Nome das férias ou do recesso' });
    const de = h('input', { type: 'date', value: f.de ?? '', 'aria-label': 'Primeiro dia sem aula' });
    const ate = h('input', { type: 'date', value: f.ate ?? '', 'aria-label': 'Último dia sem aula' });
    nome.addEventListener('change', () => { c.ferias[i].nome = nome.value.trim(); guardarFerias(); });
    de.addEventListener('change', () => { c.ferias[i].de = de.value; if (!ate.value || ate.value < de.value) { ate.value = de.value; c.ferias[i].ate = de.value; } guardarFerias(); });
    ate.addEventListener('change', () => { c.ferias[i].ate = ate.value; guardarFerias(); });
    const invalida = f.de && f.ate && f.de > f.ate;
    return h('li', { class: `crono-ferias-linha${invalida ? ' invalida' : ''}` },
      h('label', { class: 'field' }, 'Nome', nome),
      h('label', { class: 'field' }, 'De', de),
      h('label', { class: 'field' }, 'Até', ate),
      h('button', { class: 'icon-btn crono-remover', type: 'button', 'aria-label': `Remover ${f.nome || 'estas férias'}`, title: 'Remover',
        onclick: () => { c.ferias.splice(i, 1); salvar('planoFerias', c.ferias); desenharFerias(); desenhar(); } }, icon('close')));
  };
  const sugeridas = h('div', { class: 'crono-sugestoes' });
  const desenharFerias = () => {
    lista.replaceChildren(...c.ferias.map(linhaFerias));
    const faltam = sugestoes(c.inicio, c.fim).filter(s => !c.ferias.some(f => f.nome === s.nome));
    trocar(sugeridas,
      faltam.length ? h('span', { class: 'crono-sug-rot' }, 'Sugestões:') : null,
      ...faltam.map(s => h('button', { type: 'button', class: 'fbc-chip', onclick: () => { c.ferias.push({ ...s }); salvar('planoFerias', c.ferias); desenharFerias(); desenhar(); lista.lastElementChild?.querySelector(s.de ? 'input[type=date]' : 'input[type=date]')?.focus(); } }, icon('plus'), s.nome)),
      h('button', { type: 'button', class: 'btn plain small', onclick: () => { c.ferias.push({ nome: '', de: '', ate: '' }); salvar('planoFerias', c.ferias); desenharFerias(); lista.lastElementChild?.querySelector('input')?.focus(); } }, icon('plus'), 'Outra pausa'));
  };

  function desenhar() {
    const { datas, pausas, puladas } = datasDeAula(c);
    const { encontros, fora } = distribuir(datas, aulas);
    const revisoes = encontros.filter(e => e.revisao !== undefined).length;
    const semFerias = !feriasValidas(c.ferias).length;

    // agrupa por mês; as férias entram como faixa no mês em que começam
    const meses = new Map();
    const mesDe = iso => iso.slice(0, 7);
    for (const e of encontros) { if (!meses.has(mesDe(e.data))) meses.set(mesDe(e.data), []); meses.get(mesDe(e.data)).push({ tipo: 'aula', ...e }); }
    for (const p of pausas) {
      const chave = mesDe(p.de < c.inicio ? c.inicio : p.de);
      if (!meses.has(chave)) meses.set(chave, []);
      meses.get(chave).push({ tipo: 'pausa', data: p.de < c.inicio ? c.inicio : p.de, ...p });
    }
    const ordenados = [...meses.entries()].sort(([a], [b]) => a.localeCompare(b))
      .map(([mes, itens]) => [mes, itens.sort((x, y) => x.data.localeCompare(y.data) || (x.tipo === 'pausa' ? -1 : 1))]);

    const linha = item => {
      if (item.tipo === 'pausa') {
        return h('li', { class: 'crono-pausa' }, icon('calendar'),
          h('span', {}, h('strong', {}, item.nome || 'Sem aula'), ` · ${curta(item.de)} a ${curta(item.ate)}`));
      }
      const dia = h('span', { class: 'crono-data' }, h('b', {}, fmt(item.data, { day: '2-digit' })), h('i', {}, fmt(item.data, { weekday: 'short' }).replace('.', '')));
      if (item.aula) {
        return h('li', { class: 'crono-item' }, dia,
          h('a', { class: 'crono-aula', href: `#/planos/${item.aula}/${faixa}/${min}` }, h('strong', {}, tituloDe(item.aula)), h('small', {}, 'Abrir o plano')),
          icon('next'));
      }
      return h('li', { class: 'crono-item revisao' }, dia,
        h('span', { class: 'crono-aula' }, h('strong', {}, 'Prática e revisão'),
          h('small', {}, item.revisao ? `Partidas em dupla e revisão de ${tituloDe(item.revisao).replace(/^Aula \d+: /, '')}` : 'Partidas em dupla')));
    };

    trocar(resultado,
      h('ul', { class: 'crono-numeros' },
        h('li', {}, h('strong', {}, String(datas.length)), 'datas de aula'),
        h('li', {}, h('strong', {}, String(Math.min(aulas.length, datas.length))), `de ${aulas.length} aulas`),
        h('li', {}, h('strong', {}, String(revisoes)), revisoes === 1 ? 'prática e revisão' : 'práticas e revisões'),
        h('li', {}, h('strong', {}, String(puladas)), puladas === 1 ? 'dia nas férias' : 'dias nas férias')),
      semFerias ? h('p', { class: 'callout tip crono-aviso' }, h('strong', {}, 'Quando são as férias? '),
        'Informe as férias e os recessos para o cronograma pular esses dias.') : null,
      datas.length ? null : h('p', { class: 'callout plain' }, 'Nenhuma data de aula: confira o início, o fim e os dias da semana.'),
      fora.length ? h('div', { class: 'callout danger' }, h('strong', {}, `Faltam ${fora.length} ${fora.length === 1 ? 'data' : 'datas'}. `),
        `${fora.length === 1 ? 'Esta aula fica' : 'Estas aulas ficam'} para o próximo período, ou aumente os dias de aula: `,
        fora.map(tituloDe).join('; '), '.') : null,
      !ordenados.length ? null : h('ol', { class: 'crono-meses' }, ordenados.map(([mes, itens]) => h('li', { class: 'crono-mes' },
        h('h3', {}, fmt(`${mes}-01`, { month: 'long' }), h('small', {}, fmt(`${mes}-01`, { year: 'numeric' }))),
        h('ol', { class: 'crono-lista' }, itens.map(linha))))));
  }

  desenharFerias();
  desenhar();
  const imprimir = () => { document.body.classList.add('so-cronograma'); window.print(); };
  addEventListener('afterprint', () => document.body.classList.remove('so-cronograma'), { once: true });

  return h('section', { class: 'panel stack cronograma' },
    h('div', { class: 'section-head cluster between' },
      h('div', {}, h('p', { class: 'hero-eyebrow crono-eyebrow' }, `Período ${periodo.label.toLowerCase()}`),
        h('h2', {}, 'Cronograma das aulas'),
        h('p', {}, `As aulas da lista, uma por encontro, de ${curta(c.inicio)} a ${curta(c.fim)}. Sobrando datas, entram encontros de prática e revisão.`)),
      h('button', { class: 'btn small no-print', type: 'button', onclick: imprimir }, icon('print'), 'Imprimir cronograma')),
    h('div', { class: 'crono-grade' },
      h('div', { class: 'crono-ajustes stack no-print' },
        h('div', { class: 'crono-datas' }, h('label', { class: 'field' }, 'Início', inicio), h('label', { class: 'field' }, 'Fim', fim)),
        h('fieldset', { class: 'crono-bloco' }, h('legend', {}, 'Dias de aula'), h('p', { class: 'muted small' }, 'Em que dias da semana a turma tem aula?'), dias),
        h('fieldset', { class: 'crono-bloco' }, h('legend', {}, 'Férias e recessos'),
          h('p', { class: 'muted small' }, 'Quais dias não há aula? O cronograma pula essas datas.'), lista, sugeridas)),
      resultado));
}
