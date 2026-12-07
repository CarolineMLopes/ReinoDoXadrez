// Revisão: o professor escolhe, entre as matérias dadas, quais quer revisar com a turma;
// as perguntas têm alternativas e a página mostra a situação de cada aluno.
import { h, icon } from '../core/dom.js';
import { levels } from '../content/levels.js';
import { turmas, reviewResults, summary } from '../core/turmas.js';
import { themePicker } from '../components/temas.js';
import { askable, skillsOf, SKILLS } from '../gerador/conteudos.js';
import { buildReview, REVIEW_SIZES } from '../gerador/montar.js';
import { toast } from '../components/ui.js';
import { go } from '../router.js';
import { setActivity } from './fazer.js';
import { table } from './atividades.js';
import { sheetName } from './lancar.js';

const names = list => (list.length ? list.join(', ') : '—');

export function revisaoView({ turma: id }) {
  const t = turmas.get(id);
  if (!t) return null;
  const y = levels.find(l => l.id === t.year);
  const { list } = askable(t.year, t.taught);
  const waiting = [...new Set(t.taught.flatMap(skillsOf))].filter(s => !list.includes(s));
  const missing = y.aulas.filter(a => !t.taught.includes(a.id)).length;

  const who = h('select', {}, h('option', { value: '' }, 'A turma toda'), t.students.map(a => h('option', { value: a.id }, a.name)));
  const size = h('select', {});
  const sizes = n => size.replaceChildren(...REVIEW_SIZES.map(([per, label], i) => h('option', { value: i, selected: i === Number(size.value || 1) }, `${label} (${n * per.length} ${n * per.length === 1 ? 'pergunta' : 'perguntas'})`)));
  // o professor escolhe as matérias que quer revisar com a turma (começa com todas marcadas)
  const weak = summary(t).review.map(r => r.skill);
  const picker = themePicker(list, { weak, title: 'Matérias para revisar', onChange: chosen => sizes(chosen.length) });
  sizes(list.length);
  const make = () => {
    const chosen = picker.value();
    if (!chosen.length) return toast('Escolha pelo menos uma matéria.');
    const items = buildReview(t, { size: Number(size.value), skills: chosen });
    if (!items.length) return toast('Não foi possível montar perguntas com essas matérias. Escolha outras.');
    const label = chosen.length === list.length ? 'Revisão: todas as matérias' : `Revisão: ${chosen.map(s => SKILLS[s]).join(', ')}`;
    setActivity({ turma: t, who: who.value || null, items, label, review: true, sheet: null });
    go(`atividades/${t.id}/fazer`);
  };

  // quem entra na tabela: os alunos; a turma toda aparece se já respondeu junto
  const people = [...t.students, { id: null, name: 'Turma toda' }].map(a => ({ ...a, res: reviewResults(t, a.id, list) }))
    .filter(a => a.id || a.res.some(r => r.total));
  const students = people.filter(a => a.id);
  const done = people.some(a => a.res.some(r => r.total));
  const bySkill = list.map((s, i) => {
    const group = students.length ? students : people;
    const of = state => group.filter(a => a.res[i].state === state).map(a => a.name);
    const falta = of('falta');
    return [SKILLS[s], `${of('sabe').length} de ${group.length}`, names(of('rever')), falta.length && falta.length === group.length ? 'Todos' : names(falta)];
  });
  const byPerson = people.map(a => {
    const answered = a.res.filter(r => r.total);
    const pick = state => a.res.filter(r => r.state === state).map(r => SKILLS[r.skill]);
    return [a.name, answered.length ? `${pick('sabe').length} de ${list.length}` : 'Ainda não fez', names(pick('rever')), answered.length ? names(pick('falta')) : 'Todas'];
  });

  const panel = (title, sub, ...body) => h('section', { class: 'panel' },
    h('div', { class: 'section-head' }, h('h2', {}, title), sub && h('p', {}, sub)), ...body);

  // montada com os componentes do design system (css/ds.css)
  return h('div', { class: 'wrap enter stack' },
    h('a', { class: 'back', href: `#/atividades/${t.id}` }, icon('back'), t.name),
    h('div', { class: 'page-header' }, h('div', {}, h('h1', {}, 'Revisão'),
      h('p', {}, 'Escolha as matérias que quer revisar com a turma. Você pergunta e o aluno responde falando a letra: A, B, C ou D.'))),
    list.length
      ? panel('Montar a revisão', 'Ninguém mexe no tabuleiro. Leia a pergunta e marque a letra que o aluno falou; vale a primeira resposta.',
        picker.el,
        (missing > 0 || waiting.length > 0) && h('div', { class: 'callout tip' },
          missing > 0 && h('p', {}, `${missing === 1 ? 'Uma aula da categoria ainda não está marcada como dada' : `${missing} aulas da categoria ainda não estão marcadas como dadas`}. Se a turma já teve, marque na página da turma.`),
          waiting.length > 0 && h('p', {}, `Ainda não entram, porque dependem de aulas não marcadas: ${waiting.map(w => SKILLS[w]).join(', ')}.`)),
        h('div', { class: 'panel-foot' },
          h('label', { class: 'field' }, 'Quem responde', who), h('label', { class: 'field' }, 'Tamanho', size),
          h('button', { class: 'btn', type: 'button', onclick: make }, icon('screen'), 'Perguntar aos alunos')))
      : h('div', { class: 'callout' }, h('p', {}, 'Marque primeiro, na página da turma, as aulas que já foram dadas.')),
    (t.sheets ?? []).length > 0 &&
      // folhas impressas antes da retirada da impressão: o lançamento dos acertos continua disponível
      panel('Folhas impressas anteriormente', null,
        h('div', { class: 'list' }, [...turmas.recentSheets(t)].reverse().map(s => h('div', { class: 'list-row' },
          h('span', { class: 'list-main' }, h('strong', {}, sheetName(s)), h('small', {}, `${s.items.length} perguntas, ${t.students.filter(a => turmas.sheetEntries(t, s.id, a.id).length).length} de ${t.students.length} alunos lançados`)),
          h('div', { class: 'list-acts' }, h('a', { class: 'tool', href: `#/atividades/${t.id}/lancar/${s.id}` }, icon('check'), 'Lançar acertos')))))),
    list.length > 0 && (done
      ? [
        panel('Por matéria', '“Sabe” é acertar ao menos 70% das perguntas da matéria na tela ou na folha.',
          table(['Matéria', 'Sabem', 'Precisam rever', 'Ainda não responderam'], bySkill)),
        panel('Por aluno', 'Vale a última revisão de cada um.',
          table(['Aluno', 'Matérias que sabe', 'Precisa rever', 'Ainda não respondeu'], byPerson)),
      ]
      : h('p', { class: 'muted' }, 'O resultado de cada aluno aparece aqui depois da primeira revisão na tela ou lançada da folha.')));
}
