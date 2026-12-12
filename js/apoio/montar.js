// Monta a apostila do professor de uma aula. O resultado é uma lista de seções com blocos,
// usada tanto pela tela quanto pelo PDF. Só entra o que a própria aula ensina.
import { findAula } from '../content/levels.js';
import { splitLesson } from '../core/lesson.js';
import { Game } from '../core/game.js';
import { plain } from '../core/dom.js';
import { SKILLS, NEEDS, PRIOR, skillsOf, taughtSkills, isReview } from '../gerador/conteudos.js';
import { BASE } from '../content/apostila/base.js';
import { JOGO } from '../content/apostila/jogo.js';
import { AVANCADO, GLOSSARIO } from '../content/apostila/avancado.js';
import { SITUACOES } from '../content/apostila/situacoes.js';
import { FAIXAS, ADAPTA, familiaDe } from '../content/apostila/faixas.js';
import { NOVOS, SITUACOES_NOVAS, GLOSS_NOVOS } from '../content/apostila/novos.js';
import { OFICIAL } from '../content/oficial/temas.js';

export const CONTEUDO = { ...BASE, ...JOGO, ...AVANCADO, ...NOVOS };
Object.assign(GLOSSARIO, GLOSS_NOVOS);
for (const [s, k] of Object.entries(CONTEUDO)) k.cases = SITUACOES[s] ?? SITUACOES_NOVAS[s];
export { GLOSSARIO };

const uniq = list => [...new Set(list)];
const flat = (know, key) => uniq(know.flatMap(k => k[key]));

// ---------- blocos ----------
const p = text => ({ k: 'p', text });
const h3 = text => ({ k: 'h', text });
const ul = items => ({ k: 'ul', items });
const box = (tone, title, items) => ({ k: 'box', tone, title, items });
const table = (head, rows) => ({ k: 'table', head, rows });
const dia = items => ({ k: 'dia', items });

const FIG = {
  example: e => ({ title: e.t, text: e.p, ok: e.ok, fen: e.fen, opts: { shade: e.hl, ring: e.ring, arrows: e.arrows, star: e.star } }),
  marks: (fen, m = {}, arrows, extra) => ({ fen, opts: { shade: [...(m.hl ?? []), ...(m.good ?? [])], ring: [...(m.ring ?? []), ...(m.danger ?? [])], star: m.target, arrows }, ...extra }),
};

/** Passos de explicação da lição, com os diagramas na ordem da projeção. */
function lessonFigures(lesson, band) {
  const say = t => plain(typeof t === 'object' && t ? t[band] ?? t.s ?? t.e : t ?? '');
  const out = [];
  for (const step of splitLesson(lesson).explain) {
    const title = say(step.title) || lesson.title;
    if (step.type === 'demo') {
      const mode = step.mode ?? 'training';
      // demonstração com botões: a posição inicial e o fim de cada escolha
      const runs = step.choices ? step.choices.map(c => ({ label: c.label, frames: c.frames })) : [{ frames: step.frames }];
      const figs = step.choices ? [FIG.marks(step.fen, step.start?.marks, step.start?.arrows, { title: 'Início', text: say(step.text) })] : [];
      for (const r of runs) {
        let g = new Game(step.fen, mode);
        r.frames.forEach((f, i) => {
          if (f.fen) g = new Game(f.fen, mode);
          if (f.move) g.move(f.move.slice(0, 2), f.move.slice(2, 4), f.move[4]);
          if (!r.label) figs.push(FIG.marks(g.fen, f.marks, f.arrows, { title: `Passo ${i + 1}`, text: say(f.text) }));
        });
        const last = r.frames.at(-1);
        if (r.label) figs.push(FIG.marks(g.fen, last.marks, last.arrows, { title: say(r.label), text: say(last.text) }));
      }
      out.push({ title, text: say(step.text), figs });
    } else {
      const board = step.board;
      const fen = board?.fen;
      out.push({ title, text: say(step.text), figs: fen ? [FIG.marks(fen, board.marks, board.arrows, { title: '', text: '' })] : [] });
    }
  }
  return out;
}

/** Conteúdos de que a aula depende e onde foram dados. */
function prerequisites(year, index, skills) {
  const earlier = year.aulas.slice(0, index);
  const own = new Set(skills);
  const where = s => earlier.find(a => skillsOf(a.id).includes(s));
  const prior = new Set(PRIOR[year.id] ?? []);
  const taught = new Set(taughtSkills(earlier.map(a => a.id)));
  const needs = uniq(skills.flatMap(s => NEEDS[s] ?? [])).filter(s => !own.has(s) && (taught.has(s) || prior.has(s)));
  return needs.map(s => {
    const a = where(s);
    return a ? `${SKILLS[s]} (aula ${year.aulas.indexOf(a) + 1}: ${a.title})` : `${SKILLS[s]} (aulas da apostila)`;
  });
}

const PHASES = [
  ['Introdução', i => i === 0],
  ['Explicação teórica', (i, x) => /Explica|Conteúdo/.test(x.phase)],
  ['Demonstração', (i, x) => /Exemplo/.test(x.phase)],
  ['Revisão', (i, x, n) => i === n - 1 || /Perguntas/.test(x.phase)],
  ['Atividade', () => true],
];

// ---------- aulas oficiais: as 8 partes, a partir da apostila ----------
const exFig = ([title, fen, text, o = {}]) => ({ title, text, fen, opts: { shade: o.hl, ring: o.ring, arrows: o.arrows } });
const FONTE = 'Apostila “Aprendendo a jogar Xadrez – Básico para professores”';

function montarOficial(found, aulaId) {
  const { year, aula, mod } = found;
  const index = year.aulas.indexOf(aula);
  const before = year.aulas.slice(0, index);
  const review = isReview(aulaId);
  const temas = review ? before.map(a => [a, OFICIAL[a.id]]).filter(([, t]) => t) : [[aula, OFICIAL[aulaId]]];
  const skills = review ? taughtSkills(before.map(a => a.id)) : skillsOf(aulaId);
  const prereq = review ? before.map((a, i) => `Aula ${i + 1}: ${a.title}`) : prerequisites(year, index, skills);
  const lessons = aula.lessons.map(id => mod.lessons.find(l => l.id === id));
  const figures = lessons.flatMap(l => lessonFigures(l, year.band));
  const pag = review ? aula.pag : OFICIAL[aulaId].pag;
  const per = fn => temas.flatMap(([a, t]) => [review && { k: 'h4', text: `${a.title} (${t.pag})` }, ...fn(t, a)]);
  const notas = temas.flatMap(([, t]) => t.notas ?? []);

  const sections = [];
  const add = (title, blocks) => sections.push({ n: sections.length + 1, title, blocks: blocks.flat().filter(Boolean) });

  add('Conteúdo teórico', [
    table(null, [
      ['Aula', `${index + 1}: ${aula.title}`],
      ['Categoria', `${year.title} (${year.ages})`],
      ['Fonte', `${FONTE}, ${pag}`],
      ['Duração', `${aula.plan.reduce((n, x) => n + x.min, 0)} minutos`],
    ]),
    h3('Objetivos da aula'), ul(aula.goals),
    h3('Conhecimentos necessários antes da aula'),
    prereq.length ? ul(prereq) : p('Nenhum conhecimento prévio de xadrez é exigido.'),
    h3(review ? 'Matérias retomadas' : 'O que diz a apostila'),
    review && p(`Esta aula não traz matéria nova: retoma, em resumo, as aulas anteriores da categoria ${year.title}.`),
    per((t) => (review ? [ul(t.revisao)] : t.teoria.map(p))),
  ]);
  add('O que o professor deve explicar', [per(t => [ul(t.professor)])]);
  add('Como explicar ao aluno', [
    per(t => [ul(t.aluno)]),
    h3('Orientações da categoria'), ul(year.tips),
    h3('Frases para usar'), ul(uniq(aula.plan.map(x => x.say).filter(Boolean)).map(x => `“${x}”`)),
  ]);
  add('Exemplos práticos', [
    p('Nos diagramas, o fundo amarelo mostra casas ligadas à explicação; o contorno e as setas vermelhas destacam casas e movimentos. As brancas jogam de baixo para cima.'),
    per(t => [dia((review ? t.exemplos.slice(0, 1) : t.exemplos).map(exFig))]),
  ]);
  add('Demonstração no tabuleiro', [
    per(t => [ul(t.demonstracao)]),
    h3('Passo a passo, como na projeção'),
    figures.flatMap(f => [{ k: 'h4', text: f.title }, f.text && p(f.text), f.figs.length > 0 && dia(f.figs)]),
  ]);
  add('Exercícios de fixação', [
    per(t => [ul(t.exercicios)]),
    h3('Atividade sem tela'), p(`**${aula.game[0]}.** ${aula.game[1]}`),
    h3('Ficha da aula (opcional)'), ul(aula.sheet.map(q => (q.key ? `${q.ask} (Gabarito: ${q.key}.)` : q.ask))),
    h3('Perguntas para verificar a compreensão'),
    table(['Pergunta', 'Resposta esperada'], [...aula.plan.flatMap(x => x.ask ?? []), ...temas.flatMap(([, t]) => t.perguntas)].filter(([q], i, all) => all.findIndex(x => x[0] === q) === i)),
  ]);
  add('Pontos de atenção', [
    per(t => [box('warn', 'Cuidados', t.atencao)]),
    h3('Dificuldades prováveis e como ajudar'), table(['Dificuldade', 'O que fazer'], aula.errors),
    box('mine', 'Ajustes desta aula', [`Se precisar de apoio: ${aula.young}`, `Para desafiar: ${aula.old}`]),
  ]);
  add('Revisão', [box('rule', 'Consulta rápida', temas.flatMap(([, t]) => t.revisao))]);

  let clock = 0;
  add('Sugestão de condução da aula', [
    p('Leia este material e refaça no tabuleiro os exemplos da parte 4. Separe os materiais: ' + `${aula.materials.join('; ')}.`),
    ul(aula.plan.map(x => { const from = clock; clock += x.min; return `**${x.phase}${x.opcional ? ' (opcional)' : ''}** (${from} a ${clock} min). ${x.text}`; })),
  ]);
  if (notas.length) add('Atenção', [box('info', 'Dicas e pontos de atenção', notas)]);

  return {
    id: aulaId,
    title: `Aula ${index + 1}: ${aula.title}`,
    subtitle: `${year.title}, ${year.ages}. ${FONTE}, ${pag}`,
    subject: skills.map(s => SKILLS[s]).join(', '),
    file: `Material do professor - ${year.title} - Aula ${index + 1} - ${aula.title}.pdf`.replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, ' '),
    sections,
  };
}

export function montarApostila(aulaId) {
  const found = findAula(aulaId);
  if (!found) return null;
  if (!found.year.complementar && (OFICIAL[aulaId] || isReview(aulaId))) return montarOficial(found, aulaId);
  const { year, aula, mod } = found;
  const index = year.aulas.indexOf(aula);
  const before = year.aulas.slice(0, index);
  // a aula de revisão retoma, em resumo, as matérias das aulas anteriores
  const review = isReview(aulaId);
  const skills = review ? taughtSkills(before.map(a => a.id)) : skillsOf(aulaId);
  const know = skills.map(s => ({ s, name: SKILLS[s], ...CONTEUDO[s] }));
  const several = know.length > 1;
  const named = (k, rest) => (several ? `${k.name}: ${rest}` : rest);
  const prereq = review ? before.map((a, i) => `Aula ${i + 1}: ${a.title}`) : prerequisites(year, index, skills);
  const lessons = aula.lessons.map(id => mod.lessons.find(l => l.id === id));
  const figures = lessons.flatMap(l => lessonFigures(l, year.band));
  const subject = know.map(k => k.name).join(', ');

  const sections = [];
  const add = (title, blocks) => sections.push({ n: sections.length + 1, title, blocks: blocks.flat().filter(Boolean) });
  const perSkill = fn => know.flatMap(k => [several && h3(k.name), ...fn(k)]);

  add('Identificação da aula', [
    table(null, [
      ['Aula', `${index + 1}: ${aula.title}`],
      ['Categoria', year.title],
      ['Faixa etária', year.ages],
      ['Módulo', mod.title],
      ['Assunto principal', subject],
      ['Duração', `${aula.plan.reduce((n, x) => n + x.min, 0)} minutos`],
    ]),
    h3('Conhecimentos necessários antes da aula'),
    prereq.length ? ul(prereq) : p('Nenhum conhecimento prévio de xadrez é exigido.'),
    before.length > 0 && p(`Aulas anteriores desta categoria: ${before.map((a, i) => `${i + 1}. ${a.title}`).join('; ')}.`),
  ]);

  add('Objetivos da aula', [
    h3('O que o professor deve dominar'), ul(flat(know, 'master')),
    h3('O que os alunos devem aprender'), ul(aula.goals),
    h3('Habilidades desenvolvidas'), ul(flat(know, 'abilities')),
  ]);

  if (review) {
    add('Introdução ao conteúdo', [
      p(`Esta aula não traz matéria nova: retoma, em resumo, tudo o que foi apresentado nas aulas anteriores da categoria ${year.title}, para reforçar o que a turma ainda não domina.`),
      p('Use o acompanhamento da turma (aba Turmas) para decidir em que matérias insistir.'),
    ]);
    add('Matérias revisadas', perSkill(k => [box('rule', 'Regras em resumo', k.rules), { k: 'h4', text: 'Erros comuns' }, ul(k.errors.slice(0, 2).map(([e, , fix]) => `**${e}.** ${fix}`))]));
  } else add('Introdução ao conteúdo', perSkill(k => [...k.intro.map(p), box('info', 'Por que é importante', [k.why])]));

  if (!review) add('Explicação completa da matéria', perSkill(k => [
    ...k.concepts.flatMap(([t, text]) => [{ k: 'h4', text: t }, p(text)]),
    box('rule', 'Regras em resumo', k.rules),
    box('info', 'Exceções e observações', k.exceptions),
    k.more?.length ? box('info', 'Para saber mais', k.more) : null,
    { k: 'h4', text: 'Situações práticas' }, ul(k.cases.map(([c, a]) => `**${c}** ${a}`)),
    { k: 'h4', text: 'Erros comuns' }, ul(k.errors.map(([e, , fix]) => `**${e}.** ${fix}`)),
  ]));

  add('Exemplos práticos e visuais', [
    p('Nos diagramas, o fundo amarelo mostra casas ligadas à explicação; o contorno e as setas vermelhas destacam casas e movimentos. As brancas jogam de baixo para cima.'),
    perSkill(k => [k.examples?.length ? dia((review ? k.examples.slice(0, 1) : k.examples).map(FIG.example)) : null]),
    h3('Passo a passo da aula, como na projeção'),
    figures.flatMap(f => [{ k: 'h4', text: f.title }, f.text && p(f.text), f.figs.length > 0 && dia(f.figs)]),
  ]);

  const says = uniq([...aula.plan.map(x => x.say).filter(Boolean), ...know.flatMap(k => k.say)]);
  const asks = [...aula.plan.slice(1).flatMap(x => x.ask ?? []), ...know.flatMap(k => k.ask)].filter(([q], i, all) => all.findIndex(x => x[0] === q) === i);
  add('Como ensinar esse conteúdo', [
    h3('Como iniciar'), p(aula.plan[0].text), (aula.plan[0].ask ?? []).length > 0 && ul(aula.plan[0].ask.map(([q, a]) => `Pergunte: \u201c${q}\u201d (Resposta: ${a}.)`)),
    h3('Como apresentar'), p('Apresente primeiro a explicação visual, sem perguntas; mostre cada ideia no tabuleiro, confirme que todos viram e só então passe à próxima. As perguntas vêm depois, com as respostas dadas pela turma.'),
    ul(year.tips),
    h3('Frases e explicações para usar'), ul(says.map(x => `“${x}”`)),
    h3('Demonstrações no tabuleiro'), ul(know.flatMap(k => k.demos.map(d => named(k, d)))),
    h3('Atividade sem tela'), p(`**${aula.game[0]}${/[?!]$/.test(aula.game[0]) ? '' : '.'}** ${aula.game[1]}`),
    h3('Perguntas para verificar a compreensão'), table(['Pergunta', 'Resposta esperada'], asks),
    h3('Dificuldades prováveis e como ajudar'), table(['Dificuldade', 'O que fazer'], aula.errors),
  ]);

  add('Adaptação por faixa etária', [
    p(`A categoria ${year.title} atende todas as idades. Use a orientação da faixa da sua turma; numa turma mista, comece pela mais nova e desafie os maiores.`),
    ...FAIXAS.map(([id, label, style]) => box('plain', `${label}: ${style.toLowerCase()}`, uniq(skills.map(familiaDe)).map(f => ADAPTA[f][id]))),
    box('mine', 'Ajustes desta aula', [`Se precisar de apoio: ${aula.young}`, `Para desafiar: ${aula.old}`]),
  ]);

  if (!review) add('Erros comuns e cuidados', [
    h3('Erros dos alunos'),
    perSkill(k => [table(['Erro', 'Por que acontece', 'Como corrigir'], k.errors)]),
    box('warn', 'Não ensine assim', know.flatMap(k => k.never.map(x => named(k, x)))),
  ]);

  let clock = 0;
  const buckets = new Map(PHASES.map(([name]) => [name, []]));
  aula.plan.forEach((x, i) => {
    const from = clock;
    clock += x.min;
    const [name] = PHASES.find(([, test]) => test(i, x, aula.plan.length));
    buckets.get(name).push(`**${x.phase}${x.opcional ? ' (opcional)' : ''}** (${from} a ${clock} min). ${x.text}`);
  });
  const stage = (title, items) => [h3(title), ul(items)];
  add('Sugestão de condução da aula', [
    stage('1. Preparação', [
      'Leia esta apostila e refaça no tabuleiro os exemplos da seção 5.',
      `Separe os materiais: ${aula.materials.join('; ')}.`,
      'Abra a projeção e imprima a ficha com antecedência.',
    ]),
    stage('2. Introdução', buckets.get('Introdução')),
    stage('3. Explicação teórica', buckets.get('Explicação teórica')),
    stage('4. Demonstração', [...buckets.get('Demonstração'), ...know.slice(0, 3).map(k => k.demos[0])]),
    stage('5. Atividade', buckets.get('Atividade')),
    stage('6. Revisão', buckets.get('Revisão')),
  ]);

  add('Resumo para revisão', [box('rule', 'Consulta rápida', know.flatMap(k => k.summary.map(x => named(k, x))))]);

  const terms = flat(know, 'gloss').sort((a, b) => a.localeCompare(b, 'pt'));
  add('Glossário', [{ k: 'gl', rows: terms.map(t => [t, GLOSSARIO[t]]) }]);

  return {
    id: aulaId,
    title: `Aula ${index + 1}: ${aula.title}`,
    subtitle: `${year.title}, ${year.ages}`,
    subject,
    file: `Material do professor - ${year.title} - Aula ${index + 1} - ${aula.title}.pdf`.replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, ' '),
    sections,
  };
}

/** Impressão digital do conteúdo: muda quando a aula ou a base de estudo muda. */
export function assinatura(doc) {
  let n = 5381;
  for (const c of JSON.stringify(doc)) n = ((n * 33) ^ c.codePointAt(0)) >>> 0;
  return n.toString(36);
}
