// Lançar os acertos de uma folha impressa da Revisão, aluno por aluno.
import { h, icon } from '../core/dom.js';
import { turmas } from '../core/turmas.js';
import { LEVELS, SKILLS } from '../gerador/conteudos.js';
import { toast } from '../components/ui.js';
import { rerender } from '../router.js';

export const sheetName = s => `Folha de ${new Date(s.t).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}`;

let person = null;
export function lancarView({ turma: id, folha }) {
  const t = turmas.get(id);
  const sheet = t?.sheets?.find(s => s.id === folha);
  if (!sheet) return null;
  const marked = who => turmas.sheetEntries(t, sheet.id, who);
  if (!t.students.some(a => a.id === person)) person = (t.students.find(a => !marked(a.id).length) ?? t.students[0])?.id ?? null;
  const student = t.students.find(a => a.id === person);
  const saved = student ? marked(person) : [];
  const right = sheet.items.map((_, i) => (saved.length ? saved[i]?.ok ?? false : true));

  const total = h('strong', {});
  const count = () => { total.textContent = `${right.filter(Boolean).length} de ${sheet.items.length} certas`; };
  count();
  const rows = sheet.items.map((q, i) => {
    const paint = () => { btn.setAttribute('aria-pressed', String(right[i])); btn.replaceChildren(icon(right[i] ? 'check' : 'close'), right[i] ? 'Acertou' : 'Errou'); };
    const btn = h('button', { class: 'a-mark', type: 'button', 'aria-label': `Pergunta ${i + 1}`, onclick: () => { right[i] = !right[i]; paint(); count(); } });
    paint();
    return h('li', {}, h('b', {}, `${i + 1}.`), h('span', {}, q.title, h('small', {}, `${SKILLS[q.skill]}, ${LEVELS[q.level].toLowerCase()}`)), btn);
  });
  const save = () => {
    turmas.recordSheet(t, sheet, person, right);
    const next = t.students.find(a => !marked(a.id).length);
    toast(next ? `${student.name}: salvo. Agora ${next.name}.` : 'Salvo. Todos os alunos lançados.');
    if (next) person = next.id;
    rerender();
    window.scrollTo(0, 0);
  };

  // montada com os componentes do design system (css/ds.css)
  return h('div', { class: 'wrap enter stack' },
    h('a', { class: 'back', href: `#/atividades/${t.id}/revisao` }, icon('back'), 'Revisão'),
    h('div', { class: 'page-header' }, h('div', {}, h('h1', {}, 'Lançar acertos'), h('p', {}, `${sheetName(sheet)}, ${sheet.items.length} perguntas. Todas começam como certas: toque só nas que o aluno errou ou deixou em branco.`))),
    student ? [
      h('section', { class: 'panel' },
        h('div', { class: 'section-head' }, h('h2', {}, 'Aluno'), h('p', {}, 'Quem faltou não precisa ser lançado. O sinal ✓ mostra quem já foi lançado.')),
        h('div', { class: 'a-people', role: 'group', 'aria-label': 'Aluno' }, t.students.map(a => h('button', { class: 'tool', type: 'button', 'aria-pressed': String(a.id === person), onclick: () => { person = a.id; rerender(); } }, marked(a.id).length > 0 && icon('check'), a.name)))),
      h('section', { class: 'panel' },
        h('div', { class: 'section-head' }, h('h2', {}, student.name, saved.length > 0 && h('span', { class: 'badge ok', style: 'margin-left: 8px; vertical-align: middle' }, 'já lançado'))),
        h('ol', { class: 'a-marks' }, rows),
        h('div', { class: 'panel-foot' }, total,
          saved.length > 0 && h('button', { class: 'link-btn danger', type: 'button', onclick: () => { turmas.clearSheet(t, sheet.id, person); rerender(); } }, 'Retirar lançamento'),
          h('button', { class: 'btn', type: 'button', onclick: save }, icon('check'), saved.length ? 'Salvar correção' : 'Salvar'))),
    ] : h('div', { class: 'callout' }, h('p', {}, 'Para lançar, informe primeiro a quantidade de alunos em “Editar turma”, na página da turma.')));
}
