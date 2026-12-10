// Boletim da turma para a direção ou a coordenação: resumo do período, impresso ou salvo em PDF pelo navegador.
// Só usa o que o site já guarda da turma (js/core/turmas.js e provas). Não inventa dados.
import { h, icon } from '../core/dom.js';
import { levels, aulasDaTurma, aulaNumero } from '../content/levels.js';
import { turmas, summary } from '../core/turmas.js';
import { LEVELS, SKILLS } from '../gerador/conteudos.js';
import { serieName } from '../core/series.js';
import { provas as provasDb } from '../core/provas.js';
import { rerender } from '../router.js';
import { pctMeter, table } from './atividades.js';

const pad = n => String(n).padStart(2, '0');
// data no fuso do aparelho, no formato aaaa-mm-dd (para comparar com os campos de data)
const diaDe = ms => { const d = new Date(ms); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const dataBr = ms => new Date(ms).toLocaleDateString('pt-BR');
const percent = p => (p === null || p === undefined ? '—' : `${Math.round(p * 100)}%`);
const stat = (label, value) => h('div', { class: 'stat' }, h('strong', {}, value), h('span', {}, label));
const sec = (titulo, ...corpo) => h('section', { class: 'rel-sec' }, h('h2', {}, titulo), ...corpo);

// período escolhido pelo professor, guardado por turma (vazio = todo o histórico)
let periodo = { turma: null, de: '', ate: '' };

export function relatorioView({ turma: id }) {
  const t = turmas.get(id);
  if (!t) return null;
  if (periodo.turma !== id) periodo = { turma: id, de: '', ate: '' };

  const y = levels.find(l => l.id === t.year);
  const aulas = aulasDaTurma(t.year);
  const complementares = levels.find(l => l.complementar).aulas.filter(a => t.taught.includes(a.id));
  const dadas = aulas.filter(a => t.taught.includes(a.id));

  // registros dentro do período escolhido
  const dentro = ms => (!periodo.de || diaDe(ms) >= periodo.de) && (!periodo.ate || diaDe(ms) <= periodo.ate);
  const log = t.log.filter(l => l.t && dentro(l.t));
  const s = summary({ ...t, log });
  const sem = !log.length;

  const datas = t.log.filter(l => l.t).map(l => diaDe(l.t)).sort();
  const primeiro = periodo.de || datas[0] || null;
  const ultimo = periodo.ate || datas.at(-1) || null;
  const fmtDia = d => { const [a, m, dd] = d.split('-'); return `${dd}/${m}/${a}`; };

  // evolução mês a mês, a partir dos registros do período
  const meses = new Map();
  for (const l of log) {
    const k = diaDe(l.t).slice(0, 7);
    const m = meses.get(k) ?? { total: 0, ok: 0, sets: new Set() };
    m.total++; if (l.ok) m.ok++; m.sets.add(l.set);
    meses.set(k, m);
  }
  const evolucao = [...meses.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([k, m]) => {
    const [a, mm] = k.split('-');
    const nome = new Date(Number(a), Number(mm) - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    return [nome, m.sets.size, m.total, pctMeter(m.ok / m.total)];
  });

  // provas: as que foram criadas no período; média de cada uma com as notas lançadas
  const provasBox = h('div', {}, h('p', { class: 'muted small', role: 'status' }, 'Carregando provas…'));
  Promise.all([provasDb.list(t.id), provasDb.notasDaTurma(t.id)]).then(([lista, notas]) => {
    const noPeriodo = lista.filter(p => dentro(Date.parse(p.criada_em)));
    const linhas = noPeriodo.map(p => ({ ...p, notas: notas.filter(n => n.prova_id === p.id).map(n => Number(n.nota)) })).filter(p => p.notas.length);
    if (!linhas.length) return provasBox.replaceChildren(h('p', { class: 'muted small' }, noPeriodo.length ? 'As provas do período ainda não têm notas lançadas.' : 'Nenhuma prova no período.'));
    const todas = linhas.flatMap(p => p.notas);
    const media = todas.reduce((a, b) => a + b, 0) / todas.length;
    provasBox.replaceChildren(
      table(['Prova', 'Data', 'Alunos com nota', 'Média'], linhas.map(p => [
        p.titulo, dataBr(Date.parse(p.criada_em)), String(p.notas.length),
        (p.notas.reduce((a, b) => a + b, 0) / p.notas.length).toLocaleString('pt-BR', { maximumFractionDigits: 1 })])),
      h('p', { class: 'rel-nota' }, `Média geral das provas do período: ${media.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} (de 0 a 10).`));
  }, e => provasBox.replaceChildren(h('p', { class: 'muted small' }, `As provas não carregaram: ${e.message}`)));

  // controles (não saem na impressão)
  const de = h('input', { type: 'date', value: periodo.de, onchange: e => { periodo.de = e.target.value; rerender(); } });
  const ate = h('input', { type: 'date', value: periodo.ate, onchange: e => { periodo.ate = e.target.value; rerender(); } });
  const limpar = h('button', { class: 'btn plain small', type: 'button', onclick: () => { periodo = { turma: id, de: '', ate: '' }; rerender(); } }, 'Todo o histórico');

  return h('div', { class: 'wrap enter stack' },
    h('div', { class: 'rel-tools no-print' },
      h('a', { class: 'back', href: `#/atividades/${t.id}` }, icon('back'), t.name),
      h('label', { class: 'field field-inline' }, 'De', de),
      h('label', { class: 'field field-inline' }, 'Até', ate),
      limpar,
      h('button', { class: 'btn', type: 'button', onclick: () => window.print() }, icon('print'), 'Imprimir ou salvar em PDF')),
    h('p', { class: 'rel-nota no-print' }, 'Para salvar em PDF, escolha “Salvar como PDF” como destino na janela de impressão. Só saem os dados que o site tem desta turma.'),

    h('article', { class: 'rel-doc stack' },
      h('header', { class: 'rel-cab' },
        h('span', { class: 'small muted' }, 'Reino do Xadrez · Relatório da turma'),
        h('h1', {}, t.name),
        h('p', {}, [serieName(t.serie), `${t.alunos} alunos`, `${y.title} (${y.ages})`].filter(Boolean).join(' · ')),
        h('p', {}, primeiro && ultimo ? `Período: de ${fmtDia(primeiro)} a ${fmtDia(ultimo)}.` : 'Período: ainda sem registros.'),
        h('p', {}, `Emitido em ${new Date().toLocaleDateString('pt-BR')}.`)),

      sec('Frequência e aulas',
        h('div', { class: 'stats' },
          stat('Aulas dadas', `${dadas.length} de ${aulas.length}`),
          stat('Aulas complementares', String(complementares.length)),
          stat('Alunos na turma', String(t.alunos)),
          stat('Atividades no período', String(s.sets))),
        h('p', { class: 'rel-nota' }, 'O site marca as aulas dadas, mas não guarda a data de cada uma nem a presença de cada aluno; por isso a frequência aqui é o número de aulas dadas.')),

      sec('Conteúdos trabalhados',
        dadas.length
          ? h('ol', { class: 'rel-aulas' }, dadas.map(a => h('li', {}, `Aula ${aulaNumero(a.id)}: ${a.title}`)))
          : h('p', { class: 'muted small' }, 'Nenhuma aula marcada como dada.'),
        s.skills.some(k => k.total > 0)
          ? table(['Tema', 'Respostas', 'Acertos', 'Aproveitamento', 'Nível alcançado'],
            s.skills.filter(k => k.total > 0).map(k => [k.name, String(k.total), String(k.ok), pctMeter(k.pct), k.reachedName !== '—' ? k.reachedName : '—']))
          : h('p', { class: 'muted small' }, sem ? 'Nenhuma resposta registrada no período.' : 'Sem temas com respostas no período.')),

      sec('Média da turma',
        h('div', { class: 'stats' },
          stat('Aproveitamento', percent(s.pct)),
          stat('Acertos', String(s.ok)),
          stat('Erros', String(s.wrong)),
          stat('Nível alcançado', s.reached < 0 ? '—' : LEVELS[s.reached])),
        h('p', { class: 'rel-nota' }, 'Aproveitamento = respostas certas na primeira tentativa, sem dica, sobre o total de respostas do período.'),
        table(['Nível', 'Respostas', 'Aproveitamento'], s.levels.map(l => [l.name, String(l.total), pctMeter(l.pct)])),
        h('h3', { class: 'visao-sub' }, 'Provas'),
        provasBox),

      sec('Evolução ao longo do período',
        evolucao.length
          ? table(['Mês', 'Atividades', 'Respostas', 'Aproveitamento'], evolucao.map(([m, a, r, p]) => [m, String(a), String(r), p]))
          : h('p', { class: 'muted small' }, 'Sem respostas no período para mostrar a evolução.')),

      sec('Pontos de atenção',
        s.review.length
          ? h('ul', { class: 'visao-lista' }, s.review.map(r => h('li', {}, h('span', {}, r.name), pctMeter(r.pct))))
          : h('p', { class: 'muted small' }, sem ? 'Sem respostas no período.' : 'Nenhum tema abaixo de 70% nas últimas respostas.'),
        s.unseen.length > 0 && h('p', { class: 'rel-nota' }, `Ensinados, mas ainda sem exercícios: ${s.unseen.map(u => u.name).join(', ')}.`)),

      h('footer', { class: 'rel-nota' }, 'Dados registrados no site Reino do Xadrez. Os temas usam as mesmas regras do Acompanhamento da turma.')));
}
