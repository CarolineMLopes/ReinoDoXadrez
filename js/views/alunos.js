// Alunos da turma: nomes (opcionais) e desempenho individual em atividades e provas.
// Os alunos continuam numerados (Aluno 1, Aluno 2…); o nome só substitui o número na tela.
import { h, icon } from '../core/dom.js';
import { turmas, summary, hasNames } from '../core/turmas.js';
import { provas } from '../core/provas.js';
import { SKILLS } from '../gerador/conteudos.js';
import { toast } from '../components/ui.js';
import { rerender } from '../router.js';
import { table, pctMeter } from './atividades.js';

export const fmtNota = n => (n === null || n === undefined ? '—' : Number(n).toLocaleString('pt-BR', { maximumFractionDigits: 1 }));
const media = list => (list.length ? list.reduce((a, b) => a + Number(b), 0) / list.length : null);
const dia = d => new Date(d).toLocaleDateString('pt-BR');
const notaTom = n => (n === null ? '' : n >= 7 ? 'ok' : n >= 5 ? 'warn' : 'danger');
const notaBadge = n => (n === null ? '—' : h('span', { class: `badge ${notaTom(n) === 'danger' ? 'off' : notaTom(n)}` }, fmtNota(n)));
const panel = (title, sub, ...body) => h('section', { class: 'panel' },
  h('div', { class: 'section-head' }, h('h2', {}, title), sub && h('p', {}, sub)), ...body);

// ---------- editor de nomes ----------
function nomesEditor(t) {
  const lista = h('ol', { class: 'names-grid' });
  const linha = (i, valor = '') => h('li', {}, h('label', { class: 'field' }, h('span', {}, `Aluno ${i + 1}`),
    h('input', { type: 'text', maxlength: 40, value: valor, autocomplete: 'off', placeholder: `Aluno ${i + 1}`, 'data-i': i })));
  for (let i = 0; i < t.alunos; i++) lista.append(linha(i, t.nomes[i] ?? ''));
  const mais = h('button', { class: 'btn plain small', type: 'button', onclick: () => {
    const n = lista.children.length;
    if (n >= 80) return toast('A turma pode ter até 80 alunos.');
    lista.append(linha(n));
    lista.lastChild.querySelector('input').focus();
  } }, icon('plus'), 'Adicionar aluno');
  const salvar = h('button', { class: 'btn', type: 'submit' }, icon('check'), 'Salvar nomes');
  return h('form', { class: 'stack', onsubmit: async e => {
    e.preventDefault();
    const nomes = [...lista.querySelectorAll('input')].map(x => x.value);
    salvar.disabled = true;
    try { await turmas.setNames(t, nomes); rerender(); } catch { salvar.disabled = false; }
  } },
  t.alunos === 0 && h('p', { class: 'muted small' }, 'A turma ainda não tem alunos. Use “Adicionar aluno” para incluir o primeiro.'),
  lista,
  h('div', { class: 'cluster between' }, mais, salvar));
}

// ---------- página ----------
let person = '';
let focar = false;
export function alunosView({ turma: id }) {
  const t = turmas.get(id);
  if (!t) return null;
  if (person && !t.students.some(a => a.id === person)) person = '';
  const nomeados = hasNames(t);

  const desempenho = h('div', {}, h('p', { class: 'muted', role: 'status' }, h('span', { class: 'spinner' }), ' Carregando notas…'));
  const detalhe = h('div', { class: 'stack', style: 'scroll-margin-top: calc(var(--topbar-h) + 16px)' });

  const desenhar = (lista, notas, erroNotas) => {
    const notasDe = who => notas.filter(n => String(n.aluno) === who);
    const rows = t.students.map(a => {
      const s = summary(t, a.id);
      const ns = notasDe(a.id).map(n => n.nota);
      const m = media(ns);
      return [
        h('button', { class: 'link-btn', type: 'button', onclick: () => { person = a.id; focar = true; rerender(); } }, h('strong', {}, a.name)),
        s.sets, pctMeter(s.pct), ns.length, notaBadge(m),
      ];
    });
    desempenho.replaceChildren(
      erroNotas && h('div', { class: 'callout tip' }, h('p', {}, `As notas das provas ainda não aparecem: ${erroNotas}`)),
      rows.length ? table(['Aluno', 'Atividades', 'Aproveitamento', 'Provas com nota', 'Média nas provas'], rows)
        : h('div', { class: 'callout plain' }, h('p', {}, 'A turma ainda não tem alunos.')));

    if (!person) return detalhe.replaceChildren();
    const a = t.students.find(x => x.id === person);
    const s = summary(t, person);
    const sets = [...new Map(s.log.map(l => [l.set, l])).keys()].reverse().map(set => s.log.filter(l => l.set === set));
    const porProva = new Map(lista.map(p => [p.id, p]));
    const minhas = notasDe(person).map(n => ({ ...n, prova: porProva.get(n.prova_id) })).filter(n => n.prova)
      .sort((x, y) => Date.parse(y.prova.criada_em) - Date.parse(x.prova.criada_em));
    detalhe.replaceChildren(
      panel(`Atividades de ${a.name}`, `${s.sets} atividade(s), ${s.ok} acerto(s) e ${s.wrong} erro(s).`,
        sets.length ? table(['Data', 'Conteúdos', 'Acertos', 'Aproveitamento'], sets.map(l => [
          dia(l[0].t), [...new Set(l.map(x => SKILLS[x.skill] ?? x.skill))].join(', '),
          `${l.filter(x => x.ok).length} de ${l.length}`, pctMeter(l.filter(x => x.ok).length / l.length)]))
          : h('p', { class: 'muted' }, 'Nenhuma atividade registrada para este aluno.')),
      panel(`Provas de ${a.name}`, minhas.length ? `Média: ${fmtNota(media(minhas.map(n => n.nota)))}` : null,
        minhas.length ? table(['Prova', 'Data', 'Nota'], minhas.map(n => [
          h('a', { href: `#/atividades/${t.id}/provas/${n.prova_id}` }, n.prova.titulo), dia(n.prova.criada_em), notaBadge(Number(n.nota))]))
          : h('p', { class: 'muted' }, 'Nenhuma nota de prova lançada. Lance as notas na tela de cada prova.')));
    // aluno escolhido agora: mostra os detalhes
    if (focar) { focar = false; detalhe.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  };

  if (nomeados) {
    Promise.all([provas.list(t.id), provas.notasDaTurma(t.id).then(n => ({ n }), e => ({ n: [], e: e.message }))])
      .then(([lista, { n, e }]) => desenhar(lista, n, e), e => desenhar([], [], e.message));
  }

  const select = h('select', { onchange: e => { person = e.target.value; focar = Boolean(person); rerender(); } },
    h('option', { value: '' }, 'Escolha um aluno'), t.students.map(a => h('option', { value: a.id, selected: a.id === person }, a.name)));

  // montada com os componentes do design system (css/ds.css)
  return h('div', { class: 'wrap enter stack' },
    h('a', { class: 'back', href: `#/atividades/${t.id}` }, icon('back'), t.name),
    h('div', { class: 'page-header' },
      h('div', {}, h('h1', {}, 'Alunos'), h('p', {}, `${t.name} · ${t.alunos} aluno${t.alunos === 1 ? '' : 's'}`)),
      nomeados && t.students.length > 0 && h('label', { class: 'field field-inline' }, 'Ver aluno', select)),
    panel('Desempenho individual', nomeados ? 'Atividades feitas na tela, folhas da revisão e notas das provas de cada aluno. Toque no nome para ver os detalhes.' : null,
      nomeados ? desempenho : h('div', { class: 'callout plain' }, h('p', {}, 'Cadastre os nomes dos alunos abaixo para acompanhar o desempenho de cada um nas atividades e nas provas.'))),
    detalhe,
    panel('Nomes dos alunos', 'Opcional. Quem ficar sem nome continua como “Aluno N”. Os resultados já registrados continuam com o mesmo aluno.',
      nomesEditor(t)));
}

// ---------- notas de uma prova (usado na tela da prova) ----------
export function notasPanel(p, t) {
  const body = h('div', {}, h('p', { class: 'muted', role: 'status' }, h('span', { class: 'spinner' }), ' Carregando notas…'));
  const sub = h('p', {}, 'Digite a nota de 0 a 10 de cada aluno. Deixe em branco quem não fez a prova.');
  if (!t.students.length) {
    body.replaceChildren(h('div', { class: 'callout plain' }, h('p', {}, 'Para lançar notas, cadastre os alunos em “Alunos”, na página da turma.')));
  } else {
    provas.notasDaProva(p.id).then(rows => {
      const atual = new Map(rows.map(r => [String(r.aluno), Number(r.nota)]));
      const campos = t.students.map(a => {
        const el = h('input', { type: 'number', min: 0, max: 10, step: 0.1, inputmode: 'decimal', value: atual.get(a.id) ?? '', 'aria-label': `Nota de ${a.name}`, class: 'nota-input' });
        return { a, el };
      });
      const resumo = () => {
        const ns = [...atual.values()];
        sub.textContent = ns.length ? `${ns.length} de ${t.students.length} notas lançadas · média ${fmtNota(media(ns))}.` : 'Digite a nota de 0 a 10 de cada aluno. Deixe em branco quem não fez a prova.';
      };
      resumo();
      const salvar = h('button', { class: 'btn', type: 'submit' }, icon('check'), 'Salvar notas');
      body.replaceChildren(h('form', { class: 'stack', onsubmit: async e => {
        e.preventDefault();
        const mudou = {};
        for (const { a, el } of campos) {
          const v = el.value.trim() === '' ? null : Math.round(Number(el.value.replace(',', '.')) * 10) / 10;
          if (v !== null && !(v >= 0 && v <= 10)) { el.focus(); return toast(`A nota de ${a.name} precisa ficar entre 0 e 10.`); }
          if ((atual.get(a.id) ?? null) !== v) mudou[a.id] = v;
        }
        if (!Object.keys(mudou).length) return toast('Nenhuma nota mudou.');
        salvar.disabled = true;
        try {
          await provas.salvarNotas(p.id, t.id, mudou);
          for (const [k, v] of Object.entries(mudou)) (v === null ? atual.delete(k) : atual.set(k, v));
          resumo();
          toast('Notas salvas.');
        } catch (err) { toast(`Não foi possível salvar: ${err.message}`); }
        salvar.disabled = false;
      } },
      h('ol', { class: 'names-grid notas-grid' }, campos.map(({ a, el }) => h('li', {}, h('label', { class: 'field' }, h('span', {}, a.name), el)))),
      h('div', { class: 'cluster end' }, salvar)));
    }, e => body.replaceChildren(h('div', { class: 'callout tip' }, h('p', {}, e.message))));
  }
  return h('section', { class: 'panel no-print' }, h('div', { class: 'section-head' }, h('h2', {}, 'Notas da prova'), sub), body);
}
