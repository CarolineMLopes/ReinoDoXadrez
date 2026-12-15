// Aba Turmas: turmas, geração, acompanhamento e provas.
import { h, icon } from '../core/dom.js';
import { levels, complementares, aulaNumero, aulasDaTurma } from '../content/levels.js';
import { turmas, summary, MIN } from '../core/turmas.js';
import { LEVELS, askable, aguardando, SKILLS } from '../gerador/conteudos.js';
import { buildSet } from '../gerador/montar.js';
import { openDialog, toast } from '../components/ui.js';
import { go, rerender } from '../router.js';
import { setActivity } from './fazer.js';
import { conta } from '../core/conta.js';
import { serieCampos, serieName } from '../core/series.js';
import { themePicker } from '../components/temas.js';
import { provas as provasDb } from '../core/provas.js';
import { sequenciaDaTurma } from './ferramentas.js';

const yearOf = t => levels.find(l => l.id === t.year);
const ALGUNS = 'alguns';
const percent = p => (p === null ? '—' : `${Math.round(p * 100)}%`);

function ask({ title, text, yes, onYes }) {
  openDialog(close => h('div', { class: 'dialog-body' }, h('h2', {}, title), h('p', {}, text),
    h('div', { class: 'dialog-actions' },
      h('button', { class: 'btn plain small', type: 'button', onclick: close }, 'Cancelar'),
      h('button', { class: 'btn small', type: 'button', onclick: () => { close(); onYes(); } }, yes))));
}

// ---------- lista de turmas ----------
const alunosInput = (value = 25) => h('input', { type: 'number', min: 0, max: 80, step: 1, required: true, value, inputmode: 'numeric' });

export function turmasView() {
  const name = h('input', { name: 'name', required: true, maxlength: 40, autocomplete: 'off', placeholder: 'Ex.: 3º A, manhã' });
  const alunos = alunosInput();
  const year = h('select', {}, levels.filter(l => !l.complementar).map(l => h('option', { value: l.id }, l.title)));
  // turma mista: o nível escolhido já sugere a categoria das aulas (Iniciantes ou Intermediários)
  const serie = serieCampos('', { aoMudar: nivel => { year.value = nivel === 'iniciante' ? 'em1' : 'em2'; } });
  const create = e => {
    e.preventDefault();
    if (!name.value.trim()) { name.focus(); return toast('Preencha o nome da turma.'); }
    if (!serie.value) { serie.focar(); return toast(serie.mista ? 'Escolha o nível da turma mista.' : 'Escolha a série da turma.'); }
    const n = Number(alunos.value);
    if (!Number.isInteger(n) || n < 0 || n > 80) return toast('A quantidade de alunos vai de 0 a 80.');
    go(`atividades/${turmas.add(name.value.trim(), year.value, { serie: serie.value, alunos: n }).id}`);
  };
  const local = turmas.localOnes();
  const importBtn = h('button', { class: 'btn plain', type: 'button', onclick: async () => {
    importBtn.disabled = true; importBtn.textContent = 'Importando…';
    try {
      await turmas.importLocal(levels.flatMap(l => l.aulas.map(a => a.id)));
      localStorage.setItem(importedKey(), '1');
      toast('Turmas importadas para a sua conta.');
      rerender();
    } catch (err) { toast(`Não foi possível importar: ${err.message}`); importBtn.disabled = false; importBtn.textContent = 'Importar'; }
  } }, 'Importar');

  const lista = turmas.all();
  // montada com os componentes do design system (css/ds.css)
  const cartao = t => {
    const s = summary(t);
    const todas = aulasDaTurma(t.year);
    const dadas = todas.filter(a => t.taught.includes(a.id)).length;
    return h('a', { class: 'card card-link', href: `#/atividades/${t.id}` },
      h('div', { class: 'cluster between' }, h('h3', {}, t.name), h('span', { class: 'tag' }, yearOf(t).title)),
      h('p', { class: 'muted small' }, [serieName(t.serie), `${t.alunos} alunos`].filter(Boolean).join(' · ')),
      h('div', { class: 'meter' },
        h('div', { class: 'cluster between small' }, h('span', {}, 'Aulas dadas'), h('strong', { class: 'num' }, `${dadas} de ${todas.length}`)),
        h('div', { class: 'bar', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': todas.length, 'aria-valuenow': dadas, 'aria-label': 'Aulas dadas' },
          h('i', { style: `width: ${todas.length ? Math.round(dadas / todas.length * 100) : 0}%` }))),
      h('div', { class: 'cluster between card-foot' },
        h('span', { class: 'small' }, 'Aproveitamento ', h('strong', { class: 'num' }, percent(s.pct))),
        h('span', { class: 'card-go' }, 'Abrir', icon('next'))));
  };

  return h('div', { class: 'wrap enter stack' },
    h('div', { class: 'page-header' },
      h('div', {}, h('h1', {}, 'Turmas'),
        h('p', {}, 'Crie uma turma e marque as aulas dadas. As atividades usam só o que a turma já estudou.')),
      h('a', { class: 'btn plain small', href: '#/atividades/anotacao' }, icon('print'), 'Folha de anotação de partidas')),
    local.length > 0 && !localStorage.getItem(importedKey()) && h('div', { class: 'callout' }, h('div', { class: 'cluster between' },
      h('p', {}, `Este navegador tem ${local.length} turma(s) da versão sem login. Quer copiá-las para a sua conta? (Os nomes dos alunos viram números.)`), importBtn)),

    h('section', { class: 'panel' },
      h('div', { class: 'section-head' }, h('h2', {}, 'Suas turmas'),
        h('p', {}, lista.length ? `${lista.length} turma${lista.length > 1 ? 's' : ''}. Abra uma para marcar as aulas dadas e gerar atividades.` : 'Você ainda não tem turmas. Crie a primeira logo abaixo.')),
      lista.length > 0 && h('div', { class: 'grid-auto', style: '--min: 280px; --gap: var(--sp-3)' }, lista.map(cartao))),

    h('section', { class: 'panel' },
      h('div', { class: 'section-head' }, h('h2', {}, 'Nova turma'),
        h('p', {}, 'Turmas e resultados ficam salvos na sua conta. Os alunos são numerados (Aluno 1, Aluno 2…); se quiser, cadastre os nomes depois em “Alunos”, na página da turma.')),
      h('form', { class: 'stack', onsubmit: create },
        h('div', { class: 'grid-auto', style: '--min: 220px; --gap: var(--sp-3) var(--sp-4)' },
          h('label', { class: 'field' }, 'Nome da turma', name),
          h('label', { class: 'field' }, 'Série', serie.select),
          serie.nivelBox, // logo abaixo da série; em telas largas, numa linha própria depois dos campos
          h('label', { class: 'field' }, 'Quantidade de alunos', alunos),
          h('label', { class: 'field' }, 'Categoria das aulas', year)),
        h('div', { class: 'cluster end' }, h('button', { class: 'btn', type: 'submit' }, icon('plus'), 'Criar turma')))));
}
const importedKey = () => `reino-xadrez-importado-${conta.profile?.id}`;
// ---------- uma turma ----------
export function turmaView({ turma: id }) {
  const t = turmas.get(id);
  if (!t) return null;
  const y = yearOf(t);
  const aulas = aulasDaTurma(t.year);
  const s = summary(t);
  const { list } = askable(t.year, t.taught);
  const aviso = aguardando(t.year, t.taught);

  // quem responde: a turma toda, um aluno ou alguns alunos escolhidos (opcional)
  const who = h('select', { onchange: () => { box.hidden = who.value !== ALGUNS; } },
    h('option', { value: '' }, 'A turma toda'),
    h('option', { value: ALGUNS }, 'Escolher os participantes…'),
    t.students.map(a => h('option', { value: a.id }, a.name)));
  const marcados = new Set();
  const chip = a => h('label', { class: 'choice' },
    h('input', { type: 'checkbox', checked: marcados.has(a.id), onchange: e => { e.target.checked ? marcados.add(a.id) : marcados.delete(a.id); } }), h('span', {}, a.name));
  const chips = h('div', { class: 'cluster', style: '--gap: var(--sp-2)' }, t.students.map(chip));
  const novo = h('input', { type: 'text', maxlength: 40, autocomplete: 'off', placeholder: 'Nome do aluno' });
  const adicionar = async () => {
    const nome = novo.value.trim();
    if (!nome) return novo.focus();
    let r;
    try { r = turmas.addStudent(t, nome); } catch (e) { return toast(e.message); }
    try { await r.job; } catch { return; } // o aviso do erro já apareceu
    marcados.add(r.id);
    if (!chips.isConnected) box.children[1].replaceWith(chips);
    chips.append(chip(t.students.find(a => a.id === r.id)));
    who.append(h('option', { value: r.id }, nome));
    novo.value = '';
    novo.focus();
  };
  const box = h('div', { class: 'participants stack sm', hidden: true },
    h('strong', { class: 'small' }, 'Participantes'),
    t.students.length ? chips : h('p', { class: 'muted small' }, 'A turma ainda não tem alunos cadastrados. Adicione os nomes abaixo.'),
    h('div', { class: 'cluster', style: '--gap: var(--sp-2)' },
      h('label', { class: 'field field-inline' }, 'Adicionar aluno', novo),
      h('button', { class: 'btn plain small', type: 'button', onclick: adicionar }, icon('plus'), 'Adicionar')),
    h('p', { class: 'muted small' }, 'O resultado da atividade é registrado para cada participante marcado.'));
  novo.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); adicionar(); } });
  const size = h('select', {}, [6, 8, 10, 12].map(n => h('option', { value: n, selected: n === 8 }, `${n} exercícios`)));
  // temas: o professor escolhe livremente quais matérias entram
  const picker = themePicker(list, { weak: s.review.map(r => r.skill) });
  const make = () => {
    const chosen = picker.value();
    if (!chosen.length) return toast('Escolha pelo menos um tema.');
    const grupo = who.value === ALGUNS ? t.students.filter(a => marcados.has(a.id)).map(a => a.id) : null;
    if (grupo && !grupo.length) return toast('Marque pelo menos um participante ou escolha “A turma toda”.');
    const um = grupo ? (grupo.length === 1 ? grupo[0] : null) : who.value || null;
    const items = buildSet(t, { who: um, size: Number(size.value), skills: chosen });
    if (!items.length) return toast('Não foi possível montar exercícios com esses temas. Escolha outros.');
    const label = chosen.length === list.length ? 'Todos os temas' : chosen.map(x => SKILLS[x]).join(', ');
    // 'folha' fica reservado às folhas da revisão geral, que têm lançamento de acertos
    const act = turmas.addActivity(t, { tipo: 'exercicios', temas: chosen, items });
    setActivity({ turma: t, who: um, participants: grupo && grupo.length > 1 ? grupo : null, items, label, act });
    go(`atividades/${t.id}/fazer`);
  };
  const student = h('input', { maxlength: 18, autocomplete: 'off', placeholder: 'Apelido' });

  // marcar aulas redesenha a página no mesmo lugar: a rolagem não volta ao topo
  // o aviso de erro já aparece no toast (turmas.js); o catch só evita o erro solto no console
  const marcar = (ids, on) => { turmas.setAllTaught(t, ids, on).catch(() => {}); rerender({ manter: true }); };
  // montada com os componentes do design system (css/ds.css)
  const tools = (ids, nome) => h('div', { class: 'toolbar' },
    h('button', { class: 'btn plain small', type: 'button', 'data-foco': `${nome}-tudo`, disabled: ids.every(x => t.taught.includes(x)), onclick: () => marcar(ids, true) }, icon('check'), 'Selecionar tudo'),
    h('button', { class: 'btn plain small', type: 'button', 'data-foco': `${nome}-nada`, disabled: !ids.some(x => t.taught.includes(x)), onclick: () => marcar(ids, false) }, icon('close'), 'Desmarcar tudo'),
    h('span', { class: 'toolbar-count' }, `${ids.filter(x => t.taught.includes(x)).length} de ${ids.length} marcadas`));
  const check = (a, label, extra) => h('div', { class: 'check-card' },
    h('label', {},
      h('input', { type: 'checkbox', 'data-foco': `aula-${a.id}`, checked: t.taught.includes(a.id), onchange: e => { turmas.setTaught(t, a.id, e.target.checked).catch(() => {}); rerender({ manter: true }); } }),
      h('span', {}, label)),
    extra);
  const panel = (title, sub, ...body) => h('section', { class: 'panel' },
    h('div', { class: 'section-head' }, h('h2', {}, title), sub && h('p', {}, sub)), ...body);

  return h('div', { class: 'wrap enter stack' },
    h('a', { class: 'back', href: '#/atividades' }, icon('back'), 'Todas as turmas'),
    h('div', { class: 'page-header' },
      h('div', {}, h('h1', {}, t.name), h('p', {}, [serieName(t.serie), `${t.alunos} alunos`, `${y.title} (${y.ages})`].filter(Boolean).join(' · '))),
      h('button', { class: 'btn plain small', type: 'button', onclick: () => editTurma(t) }, icon('gear'), 'Editar turma')),
    h('div', { class: 'stats five' },
      stat('Atividades', s.sets), stat('Acertos', s.ok), stat('Erros', s.wrong), stat('Aproveitamento', percent(s.pct)), stat('Nível alcançado', s.reached < 0 ? '—' : LEVELS[s.reached])),
    h('nav', { class: 'btn-grid five', 'aria-label': 'Ferramentas da turma' },
      h('a', { class: 'btn plain', href: `#/atividades/${t.id}/alunos` }, icon('users'), 'Alunos'),
      h('a', { class: 'btn plain', href: `#/atividades/${t.id}/acompanhamento` }, icon('chart'), 'Acompanhamento'),
      h('a', { class: 'btn plain', href: `#/atividades/${t.id}/revisao` }, icon('repeat'), 'Revisão'),
      h('a', { class: 'btn plain', href: `#/atividades/${t.id}/anotacao` }, icon('print'), 'Folha de anotação'),
      h('a', { class: 'btn plain', href: `#/atividades/${t.id}/provas` }, icon('print'), 'Provas')),

    // ferramentas do professor dentro da turma: planejar, gerar e imprimir (js/views/ferramentas.js)
    h('section', { class: 'panel ferramentas-faixa' },
      h('div', { class: 'cluster between' },
        h('div', { class: 'stack sm' }, h('h2', {}, 'Ferramentas do professor'),
          h('p', { class: 'muted' }, 'Folhas de exercícios, banco de questões, sequência didática desta turma, planos de aula, avaliações, certificados e PDF.')),
        h('a', { class: 'btn', href: '#/atividades/ferramentas' }, icon('gear'), 'Abrir as ferramentas')),
      h('div', { class: 'cluster', style: '--gap: var(--sp-2)' },
        h('a', { class: 'tool', href: '#/atividades/ferramentas/exercicios' }, icon('plus'), 'Gerador de exercícios'),
        h('a', { class: 'tool', href: '#/atividades/ferramentas/banco' }, icon('book'), 'Banco de questões'),
        h('a', { class: 'tool', href: '#/atividades/ferramentas/sequencia', onclick: () => sequenciaDaTurma(t.id) }, icon('map'), 'Sequência didática'),
        h('a', { class: 'tool', href: '#/atividades/ferramentas/turmas' }, icon('users'), 'Organizador de turmas'))),

    panel('Gerar atividade', list.length ? 'Escolha os temas, quem responde e quantos exercícios.' : 'Marque abaixo as aulas que a turma já teve.',
      list.length > 0 && picker.el,
      list.length > 0 && h('div', { class: 'panel-foot' },
        h('label', { class: 'field' }, 'Quem responde', who), h('label', { class: 'field' }, 'Tamanho', size),
        h('button', { class: 'btn', type: 'button', onclick: make }, icon('target'), 'Fazer na tela')),
      list.length > 0 && box,
      aviso && h('p', { class: 'muted small' }, aviso)),

    panel('Aulas dadas',
      t.year === 'em2' ? 'Os Intermediários vão do xeque e xeque-mate até a notação algébrica. Escolha por onde a turma começa: “Marcar até aqui” marca a aula e todas as anteriores.' : 'Marque as aulas que a turma já teve. As atividades usam só o que foi marcado.',
      tools(aulas.map(a => a.id), 'aulas'),
      h('div', { class: 'grid-auto check-grid' }, aulas.map((a, i) => check(a, `Aula ${aulaNumero(a.id)}: ${a.title}`,
        i > 0 && aulas.slice(0, i + 1).some(x => !t.taught.includes(x.id)) && h('button', { class: 'link-btn', type: 'button', 'data-foco': `aula-${a.id}`, onclick: () => marcar(aulas.slice(0, i + 1).map(x => x.id), true) }, 'Marcar até aqui'))))),

    panel('Complementar', 'Marque as aulas complementares que a turma já teve para que entrem nas atividades.',
      tools(complementares.map(a => a.id), 'compl'),
      h('div', { class: 'grid-auto check-grid' }, complementares.map(a => check(a, a.title)))),

    h('div', {},
      h('button', { class: 'link-btn danger', type: 'button', onclick: () => ask({ title: `Apagar ${t.name}?`, text: 'A turma, os alunos e todos os resultados serão apagados e não dá para recuperar.', yes: 'Apagar', onYes: () => { turmas.remove(t.id); go('atividades'); } }) }, icon('close'), 'Apagar turma')));
}

const stat = (label, value) => h('div', { class: 'stat' }, h('strong', {}, value), h('span', {}, label));

// ---------- acompanhamento ----------
let person = '';
export function acompanhamentoView({ turma: id }) {
  const t = turmas.get(id);
  if (!t) return null;
  if (person && !t.students.some(a => a.id === person)) person = '';
  const s = summary(t, person || null);
  const select = h('select', { onchange: e => { person = e.target.value; rerender(); } },
    h('option', { value: '' }, 'A turma (todos os registros)'), t.students.map(a => h('option', { value: a.id, selected: a.id === person }, a.name)));
  const sets = [...new Map(s.log.map(l => [l.set, l])).keys()].reverse().slice(0, 12).map(set => s.log.filter(l => l.set === set));
  const nameOf = w => t.students.find(a => a.id === w)?.name ?? 'Turma';

  const quem = person ? `de ${t.students.find(a => a.id === person)?.name}` : 'da turma toda';
  const panel = (title, sub, ...body) => h('section', { class: 'panel' },
    h('div', { class: 'section-head' }, h('h2', {}, title), sub && h('p', {}, sub)), ...body);

  // montada com os componentes do design system (css/ds.css)
  return h('div', { class: 'wrap enter stack' },
    h('a', { class: 'back', href: `#/atividades/${t.id}` }, icon('back'), t.name),
    h('div', { class: 'page-header' },
      h('div', {}, h('h1', {}, 'Acompanhamento'), h('p', {}, `${t.name} · resultados ${quem}`)),
      t.students.length > 0 && h('label', { class: 'field field-inline' }, 'Ver resultados de', select)),
    !person && visaoGeral(t, s, panel),
    h('div', { class: 'stats five' }, stat('Atividades', s.sets), stat('Acertos', s.ok), stat('Erros', s.wrong), stat('Aproveitamento', percent(s.pct)), stat('Nível alcançado', s.reached < 0 ? '—' : LEVELS[s.reached])),
    h('p', { class: 'muted small' }, 'Conta como acerto a resposta certa na primeira tentativa, sem dica. O nível alcançado exige 70% em ao menos duas respostas.'),

    panel('Precisa de revisão', 'Conteúdos abaixo de 70% de acerto nas últimas respostas.',
      s.review.length
        ? h('div', { class: 'grid-auto', style: '--min: 260px; --gap: var(--sp-2)' }, s.review.map(r => h('div', { class: 'card' },
          h('div', { class: 'cluster between' }, h('strong', {}, r.name), h('span', { class: 'badge warn' }, percent(r.pct))),
          pctMeter(r.pct), h('span', { class: 'muted small' }, `${r.total} respostas`))))
        : h('div', { class: s.total ? 'callout ok' : 'callout plain' }, h('p', {}, s.total ? `Nenhum conteúdo abaixo de 70% nas últimas respostas (conta a partir de ${MIN} respostas no conteúdo).` : 'Ainda não há respostas registradas.')),
      s.unseen.length > 0 && h('p', { class: 'muted small' }, `Ensinados, mas ainda sem exercícios: ${s.unseen.map(u => u.name).join(', ')}.`)),

    panel('Por conteúdo', null,
      s.skills.length ? table(['Conteúdo', 'Respostas', 'Acertos', 'Aproveitamento', 'Nível alcançado'],
        s.skills.map(k => [k.name, k.total, k.ok, pctMeter(k.pct), k.reachedName && k.reachedName !== '—' ? h('span', { class: 'tag' }, k.reachedName) : '—']))
        : h('p', { class: 'muted' }, 'Ainda não há respostas registradas.')),

    h('div', { class: 'grid-auto fit', style: '--min: 380px; --gap: var(--sp-4)' },
      panel('Por nível', null,
        table(['Nível', 'Respostas', 'Aproveitamento'], s.levels.map(l => [l.name, l.total, pctMeter(l.pct)]))),
      panel('Últimas atividades', null,
        sets.length ? table(['Data', 'Quem', 'Exercícios', 'Aproveitamento'], sets.map(l => {
          // atividade feita por vários participantes: um registro por aluno
          const quem = [...new Set(l.map(x => x.who))];
          return [new Date(l[0].t).toLocaleDateString('pt-BR'), quem.map(nameOf).join(', '), Math.round(l.length / quem.length), pctMeter(l.filter(x => x.ok).length / l.length)];
        }))
          : h('p', { class: 'muted' }, 'Nenhuma ainda.'))));
}

/** Visão geral da turma: aulas dadas e a próxima, conteúdos mais fracos e provas. */
function visaoGeral(t, s, panel) {
  const aulas = aulasDaTurma(t.year);
  const dadas = aulas.filter(a => t.taught.includes(a.id)).length;
  const proxima = aulas.find(a => !t.taught.includes(a.id));
  const faixa = h('ol', { class: 'aulas-faixa', 'aria-label': 'Aulas da categoria' }, aulas.map(a => {
    const dada = t.taught.includes(a.id);
    return h('li', { class: `${dada ? 'dada' : ''} ${a === proxima ? 'proxima' : ''}`, title: `Aula ${aulaNumero(a.id)}: ${a.title}${dada ? ' (dada)' : ''}` },
      dada ? icon('check') : String(aulaNumero(a.id)));
  }));
  const fracos = s.skills.filter(k => k.total >= MIN && k.pct !== null).sort((a, b) => a.pct - b.pct).slice(0, 3);

  // provas: média de cada prova e, por tema, a média das provas que tiveram aquele tema
  const provasBox = h('div', {}, h('p', { class: 'muted small', role: 'status' }, h('span', { class: 'spinner' }), ' Carregando provas…'));
  Promise.all([provasDb.list(t.id), provasDb.notasDaTurma(t.id)]).then(([lista, notas]) => {
    const media = xs => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
    const comNota = lista.map(p => ({ ...p, notas: notas.filter(n => n.prova_id === p.id).map(n => Number(n.nota)) })).filter(p => p.notas.length);
    if (!comNota.length) return provasBox.replaceChildren(h('p', { class: 'muted small' }, lista.length ? 'Nenhuma nota lançada ainda. Lance as notas na tela de cada prova.' : 'Nenhuma prova ainda.'));
    const temas = [...new Set(comNota.flatMap(p => p.temas))].map(tema => {
      const ps = comNota.filter(p => p.temas.includes(tema));
      return { tema, media: media(ps.flatMap(p => p.notas)), provas: ps.length };
    }).sort((a, b) => a.media - b.media).slice(0, 3);
    provasBox.replaceChildren(
      table(['Prova', 'Alunos com nota', 'Média'], comNota.slice(0, 5).map(p => [
        h('a', { href: `#/atividades/${t.id}/provas/${p.id}` }, p.titulo), p.notas.length, notaMeter(media(p.notas))])),
      h('h3', { class: 'visao-sub' }, 'Temas com a menor média nas provas'),
      h('ul', { class: 'visao-lista' }, temas.map(x => h('li', {}, h('span', {}, SKILLS[x.tema] ?? x.tema, h('small', { class: 'muted' }, ` · ${x.provas} prova${x.provas > 1 ? 's' : ''}`)), notaMeter(x.media)))),
      h('p', { class: 'muted small' }, 'A nota é da prova inteira; a média do tema junta as provas que tiveram esse tema.'));
  }, e => provasBox.replaceChildren(h('p', { class: 'muted small' }, `As provas não carregaram: ${e.message}`)));

  return panel('Visão geral', `${dadas} de ${aulas.length} aulas dadas.`,
    faixa,
    h('div', { class: 'visao-legenda small muted' }, h('span', { class: 'chip-dada' }), 'dada', h('span', { class: 'chip-proxima' }), 'próxima', h('span', { class: 'chip-falta' }), 'falta dar'),
    proxima
      ? h('div', { class: 'callout plain' }, h('div', { class: 'cluster between' },
        h('p', {}, h('strong', {}, `Próxima aula: Aula ${aulaNumero(proxima.id)}`), ` · ${proxima.title}`),
        h('div', { class: 'cluster', style: '--gap: var(--sp-2)' },
          h('a', { class: 'btn plain small', href: `#/aulas/${proxima.id}/apoio` }, icon('book'), 'Material'),
          h('a', { class: 'btn small', href: `#/aulas/${proxima.id}/projetar` }, icon('screen'), 'Projetar'))))
      : h('div', { class: 'callout ok' }, h('p', {}, 'Todas as aulas da categoria foram dadas.')),
    h('div', { class: 'grid-auto fit', style: '--min: 320px; --gap: var(--sp-4)' },
      h('div', {}, h('h3', { class: 'visao-sub' }, 'Conteúdos mais fracos nas atividades'),
        fracos.length
          ? h('ul', { class: 'visao-lista' }, fracos.map(k => h('li', {}, h('span', {}, k.name, h('small', { class: 'muted' }, ` · ${k.total} respostas`)), pctMeter(k.pct))))
          : h('p', { class: 'muted small' }, `Ainda não há respostas suficientes (pelo menos ${MIN} por conteúdo).`)),
      h('div', {}, h('h3', { class: 'visao-sub' }, 'Provas'), provasBox)));
}
/** Nota de 0 a 10 com a mesma barra colorida do aproveitamento. */
const notaMeter = n => {
  if (n === null) return '—';
  const el = pctMeter(n / 10);
  el.querySelector('strong').textContent = n.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
  return el;
};

/** Aproveitamento com barra colorida: verde a partir de 70%, amarelo de 50% a 69%, vermelho abaixo. */
export function pctMeter(p) {
  if (p === null || p === undefined) return '—';
  const tom = p >= 0.7 ? 'ok' : p >= 0.5 ? 'warn' : 'danger';
  return h('span', { class: 'meter inline' }, h('span', { class: `bar ${tom}` }, h('i', { style: `width: ${Math.round(p * 100)}%` })), h('strong', { class: 'num' }, percent(p)));
}

export function table(head, rows) {
  return h('div', { class: 'table-scroll' }, h('table', { class: 'table' }, h('thead', {}, h('tr', {}, head.map(x => h('th', {}, x)))), h('tbody', {}, rows.map(r => h('tr', {}, r.map(x => h('td', {}, x)))))));
}

function editTurma(t) {
  const name = h('input', { required: true, maxlength: 40, value: t.name, autocomplete: 'off' });
  const serie = serieCampos(t.serie);
  const alunos = alunosInput(t.alunos);
  openDialog(close => h('form', { class: 'dialog-body auth-form', onsubmit: e => {
    e.preventDefault();
    const n = Number(alunos.value);
    if (!name.value.trim()) { name.focus(); return toast('Preencha o nome da turma.'); }
    if (!serie.value) { serie.focar(); return toast(serie.mista ? 'Escolha o nível da turma mista.' : 'Escolha a série da turma.'); }
    if (!Number.isInteger(n) || n < 0 || n > 80) return toast('A quantidade de alunos vai de 0 a 80.');
    const save = () => { close(); turmas.update(t, { name: name.value.trim(), serie: serie.value, alunos: n }).finally(rerender); rerender(); };
    if (n < t.alunos && t.log.some(l => l.who && Number(l.who) > n)) {
      return ask({ title: 'Diminuir a turma?', text: `Os resultados dos alunos ${n + 1} a ${t.alunos} serão apagados e não dá para recuperar.`, yes: 'Diminuir', onYes: save });
    }
    save();
  } },
  h('h2', {}, 'Editar turma'),
  h('label', { class: 'field' }, 'Nome da turma', name), h('label', { class: 'field' }, 'Série', serie.select), serie.nivelBox, h('label', { class: 'field' }, 'Quantidade de alunos', alunos),
  h('div', { class: 'dialog-actions' }, h('button', { class: 'btn plain small', type: 'button', onclick: close }, 'Cancelar'), h('button', { class: 'btn small', type: 'submit' }, 'Salvar'))));
}
