// Planos de aula › Período: o professor escolhe semestral ou anual, os dias de aula e as férias,
// e as aulas da lista viram um cronograma com datas. Depois de cada aula vêm os encontros de prática e
// revisão que o professor escolheu (por turma, ou o padrão). Datas e férias ficam salvas neste aparelho.
import { h, icon } from '../core/dom.js';
import { store } from '../core/store.js';
import { turmas } from '../core/turmas.js';
import { praticasDe, expandir } from '../core/encontros.js';
import { encontrosEditor } from '../components/encontros.js';
import { nivelDaTurma } from '../core/series.js';
import { folha } from '../materiais/papel.js';
import { findAula, aulaNumero } from '../content/levels.js';
import { PERIODOS, DIAS_SEMANA, inicioSugerido, fimSugerido, datasDeAula, distribuir, paraData, feriasValidas } from '../planos/cronograma.js';

const fmt = (iso, opcoes) => paraData(iso).toLocaleDateString('pt-BR', opcoes);
const curta = iso => fmt(iso, { day: 'numeric', month: 'short' }).replace('.', '');
const tituloDe = id => { const n = aulaNumero(id); const t = findAula(id)?.aula.title ?? id; return n ? `Aula ${n}: ${t}` : t; };

/**
 * Abre o Cronograma (Planos de aula) já com a turma: o nível dela e as práticas dela. Sem período
 * escolhido, começa no anual. Usado pela página da turma, pelas Ferramentas e pelo endereço antigo
 * da Sequência didática, que virou este cronograma.
 */
export function abrirCronograma(t = null) {
  if (!PERIODOS.some(p => p.id === store.settings.planoPeriodo)) store.setSetting('planoPeriodo', 'anual');
  if (!t) return;
  store.setSetting('planoTurma', t.id);
  const nivel = nivelDaTurma(t);
  if (!nivel) return;
  if (String(store.settings.planoFaixa ?? '').startsWith('mista')) store.setSetting('planoFaixa', `mista-${nivel}`);
  else store.setSetting('planoNivel', nivel);
}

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
export function cronogramaPainel(aulas, { faixa, min, rotulo = '' }) {
  const c = config();
  if (!c.periodo) return null;
  const periodo = PERIODOS.find(p => p.id === c.periodo);
  // ao trocar de período, o fim volta ao sugerido para ele
  if (store.settings.planoPeriodoFim !== c.periodo) { c.fim = fimSugerido(c.periodo, c.inicio); salvar('planoFim', c.fim); salvar('planoPeriodoFim', c.periodo); }

  const resultado = h('div', { class: 'crono-resultado', 'aria-live': 'polite' });
  const folhaBox = h('div', { class: 'mat-doc crono-folha' }); // só aparece na impressão
  // turma: de onde vêm os encontros por aula (sem turma, o padrão do professor)
  const lista_turmas = turmas.loaded ? turmas.all() : [];
  let turmaId = lista_turmas.some(t => t.id === store.settings.planoTurma) ? store.settings.planoTurma : '';
  let mapa = praticasDe(turmaId || null);
  const caixaEditor = h('div', {});
  const montarEditor = () => {
    mapa = praticasDe(turmaId || null);
    caixaEditor.replaceChildren(encontrosEditor({ aulas, turmaId: turmaId || null, nomeTurma: turmas.get(turmaId)?.name ?? '', aoMudar: m => { mapa = m; desenhar(); } }));
  };
  const selTurma = h('select', { onchange: e => { turmaId = e.target.value; salvar('planoTurma', turmaId); montarEditor(); desenhar(); } },
    h('option', { value: '' }, 'Sem turma (padrão)'),
    lista_turmas.map(t => h('option', { value: t.id, selected: t.id === turmaId }, t.name)));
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
    const itens = expandir(aulas, mapa);
    const { encontros, fora } = distribuir(datas, itens);
    const revisoes = encontros.filter(e => e.item?.tipo === 'pratica').length;
    const aulasNoPeriodo = encontros.filter(e => e.item?.tipo === 'aula').length;
    const livres = encontros.filter(e => e.livre).length;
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
      if (item.item?.tipo === 'aula') {
        const { aula } = item.item;
        return h('li', { class: 'crono-item' }, dia,
          h('a', { class: 'crono-aula', href: `#/planos/${aula}/${faixa}/${min}` }, h('strong', {}, tituloDe(aula)), h('small', {}, 'Abrir o plano')),
          icon('next'));
      }
      if (item.item) {
        const { aula, parte, de } = item.item;
        return h('li', { class: 'crono-item revisao' }, dia,
          h('span', { class: 'crono-aula' }, h('strong', {}, 'Prática e revisão', de > 1 ? h('span', { class: 'crono-parte' }, ` · ${parte} de ${de}`) : null),
            h('small', {}, `Partidas em dupla e revisão de ${tituloDe(aula).replace(/^Aula \d+: /, '')}`)));
      }
      return h('li', { class: 'crono-item livre' }, dia,
        h('span', { class: 'crono-aula' }, h('strong', {}, 'Data livre'), h('small', {}, 'Para prática, torneio da turma ou reposição')));
    };

    trocar(resultado,
      h('ul', { class: 'crono-numeros' },
        h('li', {}, h('strong', {}, String(datas.length)), 'datas de aula'),
        h('li', {}, h('strong', {}, String(aulasNoPeriodo)), `de ${aulas.length} aulas`),
        h('li', {}, h('strong', {}, String(revisoes)), revisoes === 1 ? 'prática e revisão' : 'práticas e revisões'),
        h('li', {}, h('strong', {}, String(puladas)), puladas === 1 ? 'dia nas férias' : 'dias nas férias')),
      semFerias ? h('p', { class: 'callout tip crono-aviso' }, h('strong', {}, 'Quando são as férias? '),
        'Informe as férias e os recessos para o cronograma pular esses dias.') : null,
      livres ? h('p', { class: 'callout plain' }, h('strong', {}, `Sobram ${livres} ${livres === 1 ? 'data livre' : 'datas livres'} no fim. `),
        'Se quiser, acrescente práticas e revisões depois das aulas.') : null,
      datas.length ? null : h('p', { class: 'callout plain' }, 'Nenhuma data de aula: confira o início, o fim e os dias da semana.'),
      fora.length ? h('div', { class: 'callout danger' }, h('strong', {}, `Faltam ${fora.length} ${fora.length === 1 ? 'data' : 'datas'}. `),
        'Ficam para o próximo período (ou diminua as práticas, ou aumente os dias de aula): ',
        [...new Set(fora.map(x => x.aula))].map(id => { const so = fora.filter(x => x.aula === id); const pr = so.filter(x => x.tipo === 'pratica').length; return so.some(x => x.tipo === 'aula') ? tituloDe(id) : `${pr} ${pr === 1 ? 'prática' : 'práticas'} de ${tituloDe(id).replace(/^Aula \d+: /, '')}`; }).join('; '), '.') : null,
      !ordenados.length ? null : h('ol', { class: 'crono-meses' }, ordenados.map(([mes, itens]) => h('li', { class: 'crono-mes' },
        h('h3', {}, fmt(`${mes}-01`, { month: 'long' }), h('small', {}, fmt(`${mes}-01`, { year: 'numeric' }))),
        h('ol', { class: 'crono-lista' }, itens.map(linha))))));
    montarFolha(encontros, pausas, datas);
  }

  // Folha para imprimir: a mesma tabela da antiga Sequência didática (Nº, data, aula, objetivos),
  // com as férias no meio das datas
  function montarFolha(encontros, pausas, datas) {
    const dataBr = iso => fmt(iso, { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' });
    const nomeTurma = turmas.get(turmaId)?.name;
    const linhasF = [...encontros.map(e => ({ ...e, ordem: e.data })), ...pausas.map(p => ({ pausa: p, ordem: p.de < c.inicio ? c.inicio : p.de }))]
      .sort((a, b) => a.ordem.localeCompare(b.ordem) || (a.pausa ? -1 : 1));
    let n = 0;
    const objetivos = id => (findAula(id)?.aula.goals ?? []).join('. ');
    const nomeAula = id => tituloDe(id);
    const tr = l => {
      if (l.pausa) return h('tr', { class: 'crono-f-pausa' }, h('td', { colspan: 4 }, h('strong', {}, l.pausa.nome || 'Sem aula'), ` · sem aula de ${dataBr(l.pausa.de)} a ${dataBr(l.pausa.ate)}`));
      n++;
      const it = l.item;
      const [aula, obj] = it?.tipo === 'aula' ? [nomeAula(it.aula), objetivos(it.aula)]
        : it ? [['Prática e revisão', h('small', { class: 'seq-parte' }, `${nomeAula(it.aula).replace(/^Aula \d+: /, '')}${it.de > 1 ? ` · ${it.parte} de ${it.de}` : ''}`)], `Partidas em dupla e exercícios de ${nomeAula(it.aula).replace(/^Aula \d+: /, '').toLowerCase()}, retomando o que a turma aprendeu.`]
          : ['Data livre', 'Prática, torneio da turma ou reposição.'];
      // na folha, as aulas em negrito; práticas, revisões e datas livres em texto normal
      return h('tr', { class: it?.tipo === 'aula' ? 'crono-f-aula' : 'crono-f-pratica' }, h('td', {}, String(n)), h('td', {}, dataBr(l.data)), h('td', {}, aula), h('td', {}, obj));
    };
    const dias = DIAS_SEMANA.filter(([d]) => c.dias.includes(d)).map(([, curto]) => curto).join(', ');
    folhaBox.replaceChildren(datas.length ? folha({
      titulo: `Cronograma das aulas${nomeTurma ? `: ${nomeTurma}` : ''}`,
      sub: `${datas.length} encontros, de ${dataBr(datas[0])} a ${dataBr(datas.at(-1))} (${dias}). ${rotulo}`.trim(),
      aluno: false, tipo: 'professor',
    }, h('table', { class: 'mat-table seq-table' },
      h('thead', {}, h('tr', {}, ['Nº', 'Data', 'Aula', 'Objetivos'].map(x => h('th', {}, x)))),
      h('tbody', {}, linhasF.map(tr)))) : '');
  }

  desenharFerias();
  montarEditor();
  desenhar();
  const imprimir = () => { document.body.classList.add('so-cronograma'); window.print(); };
  // alguns navegadores não avisam o fim da impressão: tira a marca na próxima vez que a página aparecer
  setTimeout(() => addEventListener('focus', () => document.body.classList.remove('so-cronograma'), { once: true }), 0);
  addEventListener('afterprint', () => document.body.classList.remove('so-cronograma'), { once: true });

  return h('section', { class: 'panel stack cronograma' },
    h('div', { class: 'section-head cluster between' },
      h('div', {}, h('p', { class: 'hero-eyebrow crono-eyebrow' }, `Período ${periodo.label.toLowerCase()}`),
        h('h2', {}, 'Cronograma das aulas'),
        h('p', {}, `As aulas da lista pelas datas, de ${curta(c.inicio)} a ${curta(c.fim)}, cada uma seguida das práticas e revisões que você escolher.`)),
      h('button', { class: 'btn small no-print', type: 'button', onclick: imprimir }, icon('print'), 'Imprimir cronograma')),
    h('div', { class: 'crono-grade' },
      h('div', { class: 'crono-ajustes stack no-print' },
        lista_turmas.length ? h('label', { class: 'field' }, 'Turma', selTurma, h('small', { class: 'muted' }, 'As práticas e revisões ficam salvas em cada turma.')) : null,
        h('div', { class: 'crono-datas' }, h('label', { class: 'field' }, 'Início', inicio), h('label', { class: 'field' }, 'Fim', fim)),
        h('fieldset', { class: 'crono-bloco' }, h('legend', {}, 'Dias de aula'), h('p', { class: 'muted small' }, 'Em que dias da semana a turma tem aula?'), dias),
        h('fieldset', { class: 'crono-bloco' }, h('legend', {}, 'Férias e recessos'),
          h('p', { class: 'muted small' }, 'Quais dias não há aula? O cronograma pula essas datas.'), lista, sugeridas),
        caixaEditor),
      resultado),
    folhaBox);
}
