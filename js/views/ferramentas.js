// Ferramentas do professor (aba Turmas): reúne o que já existe no site e acrescenta
// organizador de turmas, gerador de exercícios, banco de questões e sequência didática.
// As folhas usam as mesmas peças dos Materiais didáticos (js/materiais/papel.js) e podem ser
// impressas ou salvas em PDF pelo navegador.
import { h, icon } from '../core/dom.js';
import { turmas, summary } from '../core/turmas.js';
import { levels, aulaNumero, aulasDaTurma, findAula } from '../content/levels.js';
import { SKILLS, COMPLEMENTARES, LEVELS } from '../gerador/conteudos.js';
import { generate } from '../gerador/montar.js';
import { makeRng, hash } from '../gerador/sorteio.js';
import { LICOES } from '../content/aprenda/index.js';
import { themePicker } from '../components/temas.js';
import { serieName, nivelDaTurma, nivelNome } from '../core/series.js';
import { toast } from '../components/ui.js';
import { rotaAnterior } from '../router.js';
import { pctMeter } from './atividades.js';
import { folha, gabarito, questoes, respostas, sanPt } from '../materiais/papel.js';
import { Chess } from '../../vendor/chess.js';
import { praticasDe, praticas } from '../core/encontros.js';
import { encontrosEditor } from '../components/encontros.js';
import { temaLiberado, temPlano, etiquetaPlano, licaoJogarLiberada } from '../core/planos.js';

const BASE = 'atividades/ferramentas';
const TODOS = new Set(Object.keys(SKILLS));
// conteúdos com gerador (sem o mate em 2, que demora para sortear)
// no plano Gratuito, só os temas das aulas de Iniciantes (js/core/planos.js)
const APOSTILA_TODOS = Object.keys(SKILLS).filter(s => !COMPLEMENTARES.has(s) && s !== 'conduta');
const COMPL_TODOS = [...COMPLEMENTARES].filter(s => s !== 'mate2');
const temasApostila = () => APOSTILA_TODOS.filter(temaLiberado);
const temasCompl = () => COMPL_TODOS.filter(temaLiberado);
const KEY = 'reino-xadrez-ferramentas';
const ler = () => { try { return { caderno: [], seq: {}, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return { caderno: [], seq: {} }; } };
const gravar = p => { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* modo privado */ } };
/** Deixa a turma escolhida na Sequência didática (atalho da página da turma). */
export function sequenciaDaTurma(id) { const p = ler(); p.seq = { ...p.seq, turma: id }; gravar(p); }
// ---------- voltar para a turma de onde o professor veio ----------
// As ferramentas são abertas pela página da turma: o "Voltar" leva de volta a ela.
const ORIGEM = 'reino-xadrez-ferramentas-turma';
const ehTurma = p => /^atividades\/[^/]+$/.test(p ?? '') && !['atividades/ferramentas', 'atividades/anotacao'].includes(p);
/** Anota a turma de origem; devolve true se esta página foi aberta direto da turma. */
function lembrarOrigem() {
  const prev = rotaAnterior();
  try {
    if (ehTurma(prev)) { sessionStorage.setItem(ORIGEM, prev.split('/')[1]); return true; }
    if (prev != null && !prev.startsWith(BASE)) sessionStorage.removeItem(ORIGEM); // veio de outra parte do site
  } catch { /* modo privado */ }
  return false;
}
const turmaDeOrigem = () => { try { const id = sessionStorage.getItem(ORIGEM); return id ? turmas.get(id) : null; } catch { return null; } };
const voltarTurma = t => h('a', { class: 'back no-print', href: `#/atividades/${t.id}` }, icon('back'), t.name);
const voltar = () => {
  const direto = lembrarOrigem();
  const t = direto ? turmaDeOrigem() : null;
  return t ? voltarTurma(t) : h('a', { class: 'back no-print', href: `#/${BASE}` }, icon('back'), 'Ferramentas do professor');
};
const cabeca = (titulo, texto) => h('header', { class: 'page-header no-print' }, h('div', {}, h('h1', {}, titulo), h('p', {}, texto)));
// só abre a impressão quando já há folha pronta; sem isso sairia uma página em branco
const imprimir = (vazio = 'Gere a folha antes de imprimir.') => h('button', { class: 'btn', type: 'button', onclick: () => {
  if (!document.querySelector('main .mat-doc .mat-sheet')) return toast(vazio);
  window.print();
} }, icon('print'), 'Imprimir ou salvar em PDF');

// ---------- painel das ferramentas ----------
// Em grupos, pelo que o professor quer fazer. Os Planos de aula e os Materiais didáticos ficam
// só na Área do professor; aqui o Planejamento leva à Sequência, e as avaliações ao Banco e ao Gerador.
const GRUPOS_FERRAMENTAS = [
  ['Planejar e montar atividades', 'O calendário da turma e as folhas para imprimir, com gabarito.', [
    ['Sequência didática', 'map', 'Distribua as aulas da turma pelas datas do calendário, com os objetivos de cada uma, e imprima o planejamento.', `#/${BASE}/sequencia`, 'completo'],
    ['Gerador de exercícios', 'plus', 'Monte uma folha de exercícios com os temas e o nível que quiser, com gabarito.', `#/${BASE}/exercicios`],
    ['Banco de questões', 'book', 'Procure questões por tema e nível, escolha as que quiser e imprima um caderno.', `#/${BASE}/banco`],
  ]],
  ['Turmas e campeonato', 'Acompanhar as turmas e premiar os alunos.', [
    ['Organizador de turmas', 'users', 'Todas as turmas numa tabela: aulas dadas, próxima aula, aproveitamento e atalhos.', `#/${BASE}/turmas`, 'completo'],
    ['Campeonato da sala', 'medal', 'Um campeonato simples para a sala de aula: sorteio das mesas, resultados e classificação.', `#/${BASE}/campeonato`, 'completo'],
    ['Gerador de certificados', 'crown', 'Certificado de participação com o nome de cada aluno, um por folha.', '#/materiais/certificado', 'essencial'],
  ]],
];

const cartaoFerramenta = ([t, ic, txt, href, min]) =>
  h('a', { class: 'card card-link area-card', href },
    h('span', { class: 'area-ic', 'aria-hidden': 'true' }, icon(ic)), h('h3', {}, t), h('p', { class: 'muted' }, txt),
    min && !temPlano(min) && h('span', { class: 'cluster' }, etiquetaPlano(min)),
    h('span', { class: 'card-go' }, 'Abrir', icon('next')));

export function ferramentasView() {
  lembrarOrigem();
  const t = turmaDeOrigem();
  return h('div', { class: 'wrap enter stack' },
    t ? voltarTurma(t) : h('a', { class: 'back', href: '#/professor' }, icon('back'), 'Área do professor'),
    h('div', { class: 'page-header' }, h('div', {}, h('h1', {}, 'Ferramentas do professor'),
      h('p', {}, 'Para planejar o semestre, montar exercícios e avaliações, acompanhar as turmas e fazer o campeonato da sala. O gerador de atividades de cada turma fica dentro dela, em “Gerar atividade”.'))),
    GRUPOS_FERRAMENTAS.map(([titulo, sub, itens]) => h('section', { class: 'area-grupo' },
      h('div', { class: 'section-head' }, h('h2', {}, titulo), h('p', { class: 'muted' }, sub)),
      h('div', { class: 'grid-auto', style: '--min: 260px; --gap: var(--sp-3)' }, itens.map(cartaoFerramenta)))),
    h('p', { class: 'ferr-ajuda muted' }, icon('print'), 'Todas as folhas podem ser impressas ou salvas em PDF. ',
      h('a', { href: `#/${BASE}/pdf` }, 'Veja como salvar em PDF')));
}

// ---------- organizador de turmas ----------
export function organizadorView() {
  const lista = turmas.all();
  const linha = t => {
    const aulas = aulasDaTurma(t.year);
    const dadas = aulas.filter(a => t.taught.includes(a.id)).length;
    const prox = aulas.find(a => !t.taught.includes(a.id));
    const s = summary(t);
    return [
      h('a', { href: `#/atividades/${t.id}` }, h('strong', {}, t.name)),
      [nivelNome(nivelDaTurma(t)) || levels.find(l => l.id === t.year)?.title, serieName(t.serie)].filter(Boolean).join(' · '),
      String(t.alunos),
      h('span', { class: 'org-dadas' }, h('strong', { class: 'num' }, `${dadas} de ${aulas.length}`), pctMeter(aulas.length ? dadas / aulas.length : null)),
      prox ? `Aula ${aulaNumero(prox.id)}: ${prox.title}` : 'Todas dadas',
      s.total ? pctMeter(s.pct) : h('span', { class: 'muted small' }, 'Sem atividades ainda'),
      h('div', { class: 'cluster', style: '--gap: 6px' },
        h('a', { class: 'tool', href: `#/atividades/${t.id}` }, icon('target'), 'Gerar atividade'),
        h('a', { class: 'tool', href: `#/atividades/${t.id}/provas` }, icon('print'), 'Provas'),
        h('a', { class: 'tool', href: `#/atividades/${t.id}/acompanhamento` }, icon('chart'), 'Acompanhar'),
        h('a', { class: 'tool', href: `#/${BASE}/sequencia`, onclick: () => { const p = ler(); p.seq.turma = t.id; gravar(p); } }, icon('map'), 'Sequência')),
    ];
  };
  return h('div', { class: 'wrap enter stack' },
    voltar(),
    cabeca('Organizador de turmas', 'Todas as suas turmas numa tabela. Para criar ou apagar uma turma, use a página Turmas.'),
    lista.length
      ? h('section', { class: 'panel stack' }, table(['Turma', 'Categoria e série', 'Alunos', 'Aulas dadas', 'Próxima aula', 'Aproveitamento', 'Atalhos'], lista.map(linha)),
        h('p', { class: 'muted small' }, h('strong', {}, 'Aproveitamento: '), 'quanto a turma acertou nas atividades geradas para ela, em “Gerar atividade”. Verde a partir de 70%, amarelo de 50% a 69%, vermelho abaixo de 50%.'))
      : h('div', { class: 'callout plain' }, h('p', {}, 'Você ainda não tem turmas. Crie a primeira na página Turmas.'), h('a', { class: 'btn small', href: '#/atividades' }, 'Ir para Turmas')));
}
// no celular vira cartões (.table-cards): cada célula leva o nome da coluna em data-label
const table = (head, rows) => h('div', { class: 'table-scroll' }, h('table', { class: 'table table-cards' },
  h('thead', {}, h('tr', {}, head.map(x => h('th', {}, x)))), h('tbody', {}, rows.map(r => h('tr', {}, r.map((x, i) => h('td', { 'data-label': head[i] }, x)))))));

// ---------- exercício gerado -> questão impressa ----------
const NOMES_PECA = { p: 'peão', n: 'cavalo', b: 'bispo', r: 'torre', q: 'dama', k: 'rei' };
function paraPapel(ex) {
  const dia = { ring: ex.marks?.ring ?? [], shade: Object.entries(ex.marks ?? {}).filter(([k]) => k !== 'ring').flatMap(([, v]) => v), arrows: ex.arrows ?? [], labels: ex.labels ?? {} };
  const fecho = /[?!.:…]$/.test(ex.title) ? '' : '.';
  const enunciado = [`**${ex.title}${fecho}**`, ex.text].filter(Boolean).join(' ');
  if (ex.kind === 'quiz') {
    const certa = ex.options.findIndex(o => o.right);
    return { q: { q: enunciado, fen: ex.fen, dia, op: ex.options.map(o => o.label) }, r: `${'ABCDE'[certa]}) ${ex.options[certa].label}` };
  }
  if (ex.kind === 'squares') {
    const casas = [...ex.answer].sort();
    const r = ex.need && ex.need < casas.length ? `Qualquer ${ex.need} destas: ${casas.join(', ')}` : casas.join(', ');
    return { q: { q: `${enunciado} Marque no diagrama ou escreva as casas.`, fen: ex.fen, dia, linhas: 1 }, r: `${r}. ${ex.explain ?? ''}` };
  }
  // move: a resposta sai em notação, calculada pelas regras
  const lances = ex.accept.map(a => { const c = new Chess(ex.fen); return sanPt(c.move({ from: a.from, to: a.to, promotion: a.promotion }).san); });
  const vez = ex.fen.split(' ')[1] === 'w' ? 'brancas' : 'pretas';
  return { q: { q: `${enunciado} Escreva o lance (jogam as ${vez}).`, fen: ex.fen, dia, linhas: 1 }, r: `${[...new Set(lances)].join(' ou ')}. ${ex.explain ?? ''}` };
}
/** Folhas com até `porFolha` questões e o gabarito no fim. */
function montarFolhas(titulo, sub, itens, porFolha = 6) {
  const conv = itens.map(paraPapel);
  const folhas = [];
  for (let i = 0; i < conv.length; i += porFolha) {
    folhas.push(folha({ titulo: i === 0 ? titulo : `${titulo} (continuação)`, sub: i === 0 ? sub : null }, questoes(conv.slice(i, i + porFolha).map(c => c.q), 2, i + 1)));
  }
  folhas.push(gabarito(titulo, respostas(conv.map(c => c.r))));
  return folhas;
}

// ---------- gerador de exercícios ----------
export function geradorView() {
  const ap = themePicker(temasApostila(), { initial: ['peao', 'torre', 'bispo', 'dama', 'cavalo', 'rei', 'xeque', 'mate'], title: 'Temas da apostila' });
  const co = themePicker(temasCompl(), { initial: [], title: 'Temas complementares (fora da apostila)' });
  const qtd = h('select', {}, [6, 8, 10, 12, 16, 20].map(n => h('option', { value: n, selected: n === 10 }, `${n} questões`)));
  const nivel = h('select', {}, h('option', { value: 'm' }, 'Misturado'), LEVELS.map((l, i) => h('option', { value: i }, l)));
  const titulo = h('input', { maxlength: 80, value: 'Exercícios de xadrez' });
  const gab = h('input', { type: 'checkbox', checked: true });
  const doc = h('div', { class: 'mat-doc' });
  const info = h('small', { class: 'mat-contagem' });
  const nada = h('p', { class: 'muted', role: 'status', hidden: true }, 'Nenhum tema com esse nome.');
  const busca = h('input', { type: 'search', placeholder: 'Ex.: roque, garfo, cavalo', autocomplete: 'off',
    oninput: () => { nada.hidden = ap.filtrar(busca.value) + co.filtrar(busca.value) > 0; } });

  function gerar() {
    const temas = [...ap.value(), ...co.value()];
    if (!temas.length) return toast('Marque pelo menos um tema.');
    const rng = makeRng(Math.floor(Math.random() * 2 ** 31));
    const n = Number(qtd.value);
    const itens = [];
    const vistos = new Set();
    for (let t = 0; itens.length < n && t < n * 15; t++) {
      const s = rng.pick(temas);
      const lv = nivel.value === 'm' ? rng.int(0, 2) : Number(nivel.value);
      let ex = null;
      try { ex = generate(s, lv, { rng, tone: 't', known: TODOS }); } catch { ex = null; }
      if (!ex || vistos.has(`${ex.title}|${ex.fen}|${ex.text}`)) continue;
      vistos.add(`${ex.title}|${ex.fen}|${ex.text}`);
      itens.push(ex);
    }
    const nomes = [...new Set(itens.map(e => SKILLS[e.skill]))].join(', ');
    doc.replaceChildren(...montarFolhas(titulo.value.trim() || 'Exercícios de xadrez', `Temas: ${nomes}.`, itens));
    doc.classList.toggle('sem-gabarito', !gab.checked);
    info.textContent = `${itens.length} questões${itens.length < n ? ' (alguns temas têm poucas posições neste nível)' : ''}`;
  }
  gab.addEventListener('change', () => doc.classList.toggle('sem-gabarito', !gab.checked));

  return h('div', { class: 'wrap enter stack mat-page' },
    voltar(),
    cabeca('Gerador de exercícios', 'Escolha os temas, o nível e a quantidade. Cada vez sai uma folha diferente; as respostas do gabarito são calculadas pelas regras.'),
    h('section', { class: 'panel no-print stack' },
      h('label', { class: 'field ferr-busca' }, 'Procurar tema', busca), nada,
      ap.el, temasCompl().length > 0 && co.el,
      h('div', { class: 'grid-auto', style: '--min: 200px; --gap: var(--sp-3)' },
        h('label', { class: 'field' }, 'Título da folha', titulo), h('label', { class: 'field' }, 'Quantidade', qtd), h('label', { class: 'field' }, 'Nível', nivel)),
      h('div', { class: 'mat-opcoes-in' },
        h('div', { class: 'check-card' }, h('label', {}, gab, h('span', {}, h('strong', {}, 'Incluir o gabarito'), h('small', {}, 'Sai numa folha separada, no fim.')))),
        h('div', { class: 'mat-opcoes-acao' }, info,
          h('button', { class: 'btn plain', type: 'button', onclick: gerar }, icon('repeat'), 'Gerar folha'), imprimir()))),
    doc);
}

// ---------- banco de questões ----------
const POR_NIVEL = 10;
/** Questões estáveis de um tema e nível (sempre as mesmas, para o caderno poder ser refeito). */
const cache = new Map();
function questoesDoTema(s, lv) {
  if (cache.has(`${s}:${lv}`)) return cache.get(`${s}:${lv}`);
  const out = [];
  const vistos = new Set();
  for (let i = 0; out.length < POR_NIVEL && i < POR_NIVEL * 4; i++) {
    const seed = hash(`banco-${s}-${lv}-${i}`);
    let ex = null;
    try { ex = generate(s, lv, { rng: makeRng(seed), tone: 't', known: TODOS }); } catch { ex = null; }
    if (!ex || vistos.has(`${ex.title}|${ex.fen}|${ex.text}`)) continue;
    vistos.add(`${ex.title}|${ex.fen}|${ex.text}`);
    out.push({ ref: `g:${s}:${lv}:${i}`, ex });
  }
  cache.set(`${s}:${lv}`, out);
  return out;
}
const LICOES_Q = LICOES.map(l => ({ l, qs: l.secoes.flatMap(sec => sec.blocos.filter(b => b.k === 'quiz').flatMap(b => b.perguntas)) })).filter(x => x.qs.length);
function questoesDaLicao(id) {
  const x = LICOES_Q.find(y => y.l.id === id);
  return x ? x.qs.map((q, i) => ({ ref: `l:${id}:${i}`, ex: { kind: 'quiz', title: q.q, text: '', options: q.op.map((label, j) => ({ label, right: j === q.a })), explain: q.ex, fonte: x.l.titulo } })) : [];
}
function porRef(ref) {
  const [t, a, b, c] = ref.split(':');
  if (t === 'l') return questoesDaLicao(a)[Number(b)]?.ex ?? null;
  const seed = hash(`banco-${a}-${b}-${c}`);
  try { return generate(a, Number(b), { rng: makeRng(seed), tone: 't', known: TODOS }); } catch { return null; }
}

export function bancoView() {
  const p = ler();
  const caderno = new Set(p.caderno);
  const tema = h('select', {},
    h('optgroup', { label: 'Apostila' }, temasApostila().map(s => h('option', { value: `g:${s}` }, SKILLS[s]))),
    temasCompl().length > 0 && h('optgroup', { label: 'Complementar' }, temasCompl().map(s => h('option', { value: `g:${s}` }, SKILLS[s]))),
    h('optgroup', { label: 'Perguntas das lições de Aprenda a jogar' }, LICOES_Q.filter(x => licaoJogarLiberada(x.l)).map(x => h('option', { value: `l:${x.l.id}` }, `Lição ${x.l.n}: ${x.l.titulo}`))));
  const nivel = h('select', {}, LEVELS.map((l, i) => h('option', { value: i }, l)));
  const lista = h('div', { class: 'banco-lista' });
  const contagem = h('strong', {});
  const doc = h('div', { class: 'mat-doc' });
  const titulo = h('input', { maxlength: 80, value: 'Caderno de questões' });
  const salvar = () => { p.caderno = [...caderno]; gravar(p); contagem.textContent = `${caderno.size} no caderno`; };

  function listar() {
    const [t, id] = tema.value.split(':');
    nivel.disabled = t === 'l';
    lista.replaceChildren(h('p', { class: 'muted', role: 'status' }, h('span', { class: 'spinner' }), ' Carregando as questões…'));
    const pedido = tema.value + nivel.value;
    // alguns temas levam alguns segundos para sortear as posições: deixa o aviso aparecer antes
    setTimeout(() => { if (pedido === tema.value + nivel.value) desenhar(t === 'l' ? questoesDaLicao(id) : questoesDoTema(id, Number(nivel.value))); }, 30);
  }
  function desenhar(qs) {
    lista.replaceChildren(...(qs.length ? qs.map(({ ref, ex }) => {
      const { q, r } = paraPapel(ex);
      const box = h('input', { type: 'checkbox', checked: caderno.has(ref), onchange: e => { e.target.checked ? caderno.add(ref) : caderno.delete(ref); salvar(); } });
      return h('label', { class: 'banco-item' }, box,
        h('div', { class: 'banco-q' }, questoes([q], 1), h('p', { class: 'muted small' }, h('b', {}, 'Gabarito: '), r)));
    }) : [h('p', { class: 'muted' }, 'Nenhuma questão neste nível. Escolha outro nível.')]));
  }
  function montar() {
    const itens = [...caderno].map(porRef).filter(Boolean);
    if (!itens.length) return toast('Marque pelo menos uma questão.');
    doc.replaceChildren(...montarFolhas(titulo.value.trim() || 'Caderno de questões', null, itens));
    doc.scrollIntoView({ behavior: 'smooth' });
  }
  tema.addEventListener('change', listar);
  nivel.addEventListener('change', listar);
  salvar();
  listar();

  return h('div', { class: 'wrap enter stack mat-page' },
    voltar(),
    cabeca('Banco de questões', 'Escolha o tema e o nível, marque as questões que quiser e monte um caderno para imprimir com gabarito. O gabarito aparece aqui só para você; no caderno, ele sai numa folha separada, no fim. As questões marcadas ficam salvas só neste aparelho.'),
    h('section', { class: 'panel no-print stack' },
      h('div', { class: 'grid-auto', style: '--min: 220px; --gap: var(--sp-3)' }, h('label', { class: 'field' }, 'Tema', tema), h('label', { class: 'field' }, 'Nível', nivel)),
      lista),
    h('section', { class: 'panel no-print' },
      h('div', { class: 'mat-opcoes-in' },
        h('label', { class: 'field' }, 'Título do caderno', titulo),
        h('div', { class: 'mat-opcoes-acao' }, contagem,
          h('button', { class: 'btn plain small', type: 'button', onclick: () => { caderno.clear(); salvar(); listar(); doc.replaceChildren(); } }, icon('close'), 'Esvaziar'),
          h('button', { class: 'btn plain', type: 'button', onclick: montar }, icon('doc'), 'Montar o caderno'), imprimir('Escolha as questões e toque em “Montar o caderno” antes de imprimir.')))),
    doc);
}

// ---------- sequência didática ----------
const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const dataBr = d => d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' });
export function sequenciaView() {
  const p = ler();
  const cfg = { turma: '', inicio: new Date().toLocaleDateString('sv-SE'), dias: [2], todas: false, revisao: 0, pular: '', ...p.seq };
  const lista = turmas.all();
  const turma = h('select', {}, h('option', { value: '' }, 'Escolha a turma…'),
    lista.map(t => h('option', { value: t.id, selected: t.id === cfg.turma }, t.name)),
    h('optgroup', { label: 'Sem turma (categoria inteira)' }, levels.filter(l => !l.complementar).map(l => h('option', { value: `cat:${l.id}`, selected: cfg.turma === `cat:${l.id}` }, l.title))));
  const inicio = h('input', { type: 'date', value: cfg.inicio });
  const dias = DIAS.map((d, i) => h('input', { type: 'checkbox', value: i, checked: cfg.dias.includes(i) }));
  const todas = h('input', { type: 'checkbox', checked: cfg.todas });
  const revisao = h('select', {}, [[0, 'Sem aulas de revisão'], [3, 'Revisão a cada 3 aulas'], [4, 'Revisão a cada 4 aulas'], [5, 'Revisão a cada 5 aulas']].map(([v, t]) => h('option', { value: v, selected: Number(cfg.revisao) === v }, t)));
  const pular = h('textarea', { rows: 3, placeholder: 'Feriados e dias sem aula, um por linha (ex.: 15/11)', value: cfg.pular });
  pular.value = cfg.pular;
  const doc = h('div', { class: 'mat-doc' });
  // Encontros por aula: refeito só quando muda a turma ou a lista de aulas (não a cada clique no +)
  const caixaEnc = h('div', { class: 'no-print' });
  let chaveEnc = '';

  function montar() {
    const c = { turma: turma.value, inicio: inicio.value, dias: dias.filter(d => d.checked).map(d => Number(d.value)), todas: todas.checked, revisao: Number(revisao.value), pular: pular.value };
    p.seq = c; gravar(p);
    if (!c.turma) { caixaEnc.replaceChildren(); chaveEnc = ''; }
    if (!c.turma) return doc.replaceChildren(h('div', { class: 'callout plain no-print' }, h('p', {}, 'Escolha a turma (ou a categoria) para montar a sequência.')));
    if (!c.dias.length || !c.inicio) return doc.replaceChildren(h('div', { class: 'callout plain no-print' }, h('p', {}, 'Marque os dias da semana das aulas e a data de início.')));
    const t = c.turma.startsWith('cat:') ? null : turmas.get(c.turma);
    const cat = t ? t.year : c.turma.slice(4);
    const aulas = aulasDaTurma(cat).filter(a => c.todas || !t || !t.taught.includes(a.id));
    const alvo = t ? t.id : null; // sem turma: o padrão do professor
    const chave = `${c.turma}|${aulas.map(a => a.id).join(',')}`;
    if (chave !== chaveEnc) {
      chaveEnc = chave;
      caixaEnc.replaceChildren(aulas.length ? encontrosEditor({ aulas: aulas.map(a => a.id), turmaId: alvo, nomeTurma: t?.name ?? '', aoMudar: montar }) : '');
    }
    const mapa = praticasDe(alvo);
    const pulos = new Set(c.pular.split('\n').map(s => s.trim()).filter(Boolean).map(s => s.split('/').slice(0, 2).map(x => x.padStart(2, '0')).join('/')));
    const itens = [];
    aulas.forEach((a, i) => {
      itens.push({ aula: a });
      const n = praticas(mapa, a.id); // práticas e revisões escolhidas para depois desta aula
      for (let k = 1; k <= n; k++) itens.push({ pratica: a, parte: k, de: n });
      if (c.revisao && (i + 1) % c.revisao === 0 && i < aulas.length - 1) itens.push({ revisao: true });
    });
    const d = new Date(`${c.inicio}T12:00:00`);
    const linhas = [];
    for (const it of itens) {
      let guarda = 0;
      while ((!c.dias.includes(d.getDay()) || pulos.has(d.toLocaleDateString('pt-BR').slice(0, 5))) && guarda++ < 400) d.setDate(d.getDate() + 1);
      linhas.push({ ...it, data: new Date(d) });
      d.setDate(d.getDate() + 1);
    }
    const nome = t ? t.name : levels.find(l => l.id === cat)?.title;
    const fim = linhas.at(-1)?.data;
    doc.replaceChildren(folha({ titulo: `Sequência didática: ${nome}`, sub: `${linhas.length} encontros, de ${linhas[0] ? dataBr(linhas[0].data) : '—'} a ${fim ? dataBr(fim) : '—'} (${c.dias.map(i => DIAS[i]).join(', ')}).`, aluno: false, tipo: 'professor' },
      h('table', { class: 'mat-table seq-table' },
        h('thead', {}, h('tr', {}, ['Nº', 'Data', 'Aula', 'Objetivos'].map(x => h('th', {}, x)))),
        h('tbody', {}, linhas.map((l, i) => h('tr', {},
          h('td', {}, String(i + 1)), h('td', {}, dataBr(l.data)),
          h('td', {}, l.revisao ? h('strong', {}, 'Revisão e atividade')
            : l.pratica ? [h('strong', {}, 'Prática e revisão'), h('small', { class: 'seq-parte' }, `${l.pratica.title}${l.de > 1 ? ` · ${l.parte} de ${l.de}` : ''}`)]
              : `${aulaNumero(l.aula.id) ? `Aula ${aulaNumero(l.aula.id)}: ` : ''}${l.aula.title}`),
          h('td', {}, l.revisao ? 'Retomar as aulas anteriores com uma atividade (aba Turmas) ou uma folha do Gerador de exercícios.'
            : l.pratica ? `Partidas em dupla e exercícios de ${l.pratica.title.toLowerCase()}, retomando o que a turma aprendeu.`
              : (findAula(l.aula.id)?.aula.goals ?? []).join('. '))))))));
    if (!linhas.length) doc.replaceChildren(h('div', { class: 'callout ok no-print' }, h('p', {}, 'Esta turma já teve todas as aulas. Marque “Incluir as aulas já dadas” para ver a sequência completa.')));
  }
  [turma, inicio, todas, revisao, ...dias].forEach(el => el.addEventListener('change', montar));
  pular.addEventListener('input', montar);
  montar();

  return h('div', { class: 'wrap enter stack mat-page' },
    voltar(),
    cabeca('Sequência didática', 'As aulas da turma distribuídas pelas datas, na ordem da apostila, com os objetivos de cada uma. Depois de cada aula, escolha quantos encontros de prática e revisão quer: fica salvo na turma. Sem turma, sai a categoria inteira.'),
    h('section', { class: 'panel no-print stack' },
      h('div', { class: 'grid-auto', style: '--min: 220px; --gap: var(--sp-3)' },
        h('label', { class: 'field' }, 'Turma', turma), h('label', { class: 'field' }, 'Primeira aula em', inicio), h('label', { class: 'field' }, 'Revisões', revisao)),
      h('fieldset', { class: 'tp' }, h('legend', {}, 'Dias das aulas'),
        h('div', { class: 'cluster' }, dias.map((d, i) => h('label', { class: 'choice' }, d, h('span', {}, DIAS[i]))))),
      h('label', { class: 'field' }, 'Pular estas datas', pular),
      h('div', { class: 'mat-opcoes-in' },
        h('div', { class: 'check-card' }, h('label', {}, todas, h('span', {}, h('strong', {}, 'Incluir as aulas já dadas'), h('small', {}, 'Sem marcar, entram só as que faltam.')))),
        h('div', { class: 'mat-opcoes-acao' }, imprimir('Escolha a turma (ou a categoria) antes de imprimir a sequência.')))),
    h('section', { class: 'panel no-print seq-enc' }, caixaEnc),
    doc);
}

// ---------- exportação em PDF ----------
export function pdfView() {
  const itens = [
    ['Gerador de exercícios', `#/${BASE}/exercicios`], ['Banco de questões', `#/${BASE}/banco`], ['Sequência didática', `#/${BASE}/sequencia`], ['Campeonato da sala', `#/${BASE}/campeonato`],
    ['Planos de aula', '#/planos'], ['Materiais didáticos', '#/materiais'], ['Provas da turma (no Organizador)', `#/${BASE}/turmas`], ['Folha de anotação de partidas', '#/atividades/anotacao'],
  ];
  return h('div', { class: 'wrap enter stack' },
    voltar(),
    cabeca('Exportação em PDF', 'O PDF é feito pelo próprio navegador, sem instalar nada.'),
    h('section', { class: 'panel stack' },
      h('h2', {}, 'Como salvar em PDF'),
      h('p', {}, 'Abra a folha que quer salvar (veja a lista abaixo), monte do jeito que quiser e siga os passos do seu aparelho.'),
      h('div', { class: 'grid-auto', style: '--min: 240px; --gap: var(--sp-3)' },
        h('div', { class: 'card stack' }, h('h3', {}, 'No computador'),
          h('ol', { class: 't-bullets' },
            h('li', {}, 'Clique em “Imprimir ou salvar em PDF” ou aperte Ctrl+P.'),
            h('li', {}, 'Em “Destino”, escolha “Salvar como PDF”.'),
            h('li', {}, 'Confira se o papel está em A4 e clique em Salvar.'))),
        h('div', { class: 'card stack' }, h('h3', {}, 'No celular ou tablet'),
          h('ol', { class: 't-bullets' },
            h('li', {}, 'Toque em “Imprimir ou salvar em PDF”.'),
            h('li', {}, 'Na impressora, escolha “Salvar como PDF”.'),
            h('li', {}, 'Confira se o papel está em A4 e toque no botão de baixar (PDF).')))),
      h('p', { class: 'muted small' }, 'A apostila oficial não pode ser salva nem impressa: ela é só para leitura no site.')),
    h('section', { class: 'panel' }, h('h2', {}, 'O que pode ser salvo em PDF'),
      h('ul', { class: 'list' }, itens.map(([t, href]) => h('li', { class: 'list-row' }, h('a', { class: 'list-main', href }, h('strong', {}, t)), h('span', { class: 'list-acts' }, h('a', { class: 'tool', href }, icon('next'), 'Abrir')))))));
}
