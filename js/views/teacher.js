// Página inicial depois de entrar (Aulas), direção "Sala de projeção":
// 1) palco com as boas-vindas e "Continue de onde parou" (a próxima aula de cada turma, dados reais);
// 2) barra fixa para escolher a série e pular para Iniciantes, Intermediários ou Complementares;
// 3) as aulas em cartões numerados, agrupados pelo assunto, cada um com Projetar e Material.
import { h, icon } from '../core/dom.js';
import { pieceEl } from '../components/pieces.js';
import { levels, aulaNumero, aulasDaTurma, RECOMENDADO } from '../content/levels.js';
import { SECAO_DA_AULA } from '../content/oficial/apostila-texto.js';
import { store } from '../core/store.js';
import { semCasas } from '../core/lesson.js';
import { rerender } from '../router.js';
import { conta } from '../core/conta.js';
import { turmas } from '../core/turmas.js';
import { aulaLiberada, etiquetaPlano, temPlano } from '../core/planos.js';

// Material: abre a aba Apostila no assunto da aula (as complementares, na parte Complementar).
const material = a => `#/apostila${SECAO_DA_AULA[a.id] ? `/${SECAO_DA_AULA[a.id]}` : ''}`;
const series = id => RECOMENDADO.filter(r => r.aulas.includes(id)).map(r => r.label);
const pecaDoNivel = l => (l.complementar ? 'wN' : l.id === 'em1' ? 'wP' : 'wR');
const doisDigitos = n => String(n).padStart(2, '0');

/** Próxima aula de cada turma (só no plano que tem Turmas). */
function continuar() {
  if (!temPlano('completo')) return [];
  let lista = [];
  try { lista = turmas.all(); } catch { return []; }
  return lista.map(t => {
    const aulas = aulasDaTurma(t.year);
    const prox = aulas.find(a => !t.taught.includes(a.id));
    return { t, prox, dadas: aulas.filter(a => t.taught.includes(a.id)).length, total: aulas.length };
  }).filter(x => x.prox).slice(0, 3);
}

function palco() {
  const nome = conta.profile?.username;
  const proximas = continuar();
  const lado = proximas.length
    ? h('aside', { class: 'aulas-continuar', 'aria-labelledby': 'continuar-titulo' },
      h('h2', { id: 'continuar-titulo' }, 'Continue de onde parou'),
      h('ul', {}, proximas.map(({ t, prox, dadas, total }) => h('li', {},
        h('div', { class: 'aulas-continuar-txt' },
          h('small', {}, `${t.name} · ${dadas} de ${total} aulas dadas`),
          h('strong', {}, `Aula ${aulaNumero(prox.id)}: ${prox.title}`)),
        h('a', { class: 'btn small', href: `#/aulas/${prox.id}/projetar`, 'aria-label': `Projetar a aula ${aulaNumero(prox.id)} para ${t.name}` }, icon('screen'), 'Projetar')))),
      h('a', { class: 'aulas-continuar-mais', href: '#/atividades' }, 'Ver todas as turmas', icon('next')))
    : h('div', { class: 'hero-pieces', 'aria-hidden': 'true' }, ['wP', 'wN', 'wK', 'wQ', 'wP'].map(pieceEl));
  return h('section', { class: `hero aulas-palco${proximas.length ? ' com-turmas' : ''}` },
    h('div', { class: 'hero-text' },
      h('p', { class: 'hero-eyebrow' }, nome ? `Boas-vindas, ${nome}` : 'Aulas prontas para projetar'),
      h('h1', {}, 'Aulas de ', h('span', {}, 'xadrez')),
      h('p', {}, 'Cada aula traz a projeção para a sala e o material para o professor estudar. Escolha a série para ver as aulas recomendadas.'),
      h('div', { class: 'cluster' },
        temPlano('completo') && h('a', { class: 'btn', href: '#/atividades' }, icon('users'), 'Minhas turmas'),
        h('a', { class: 'btn plain on-dark', href: '#/apostila' }, icon('doc'), 'Abrir a apostila')),
      h('dl', { class: 'aulas-fatos' }, levels.map(l => h('div', {},
        h('dt', {}, l.complementar ? 'complementares' : l.title.toLowerCase()), h('dd', {}, l.aulas.length))))),
    lado);
}

export function teacherView() {
  const rec = RECOMENDADO.find(r => r.id === store.settings.rec) ?? null;
  const choose = id => { store.setSetting('rec', id); rerender(); };

  // barra fixa: série (filtro) + atalhos para os níveis
  const pular = id => document.getElementById(`nivel-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const barra = h('div', { class: 'aulas-barra' },
    h('div', { class: 'aulas-barra-in' },
      h('div', { class: 'aulas-series', role: 'group', 'aria-label': 'Aulas recomendadas por série' },
        h('span', { class: 'aulas-barra-rotulo' }, 'Série'),
        [{ id: null, label: 'Todas' }, ...RECOMENDADO].map(r => h('button', {
          type: 'button', class: 'aulas-serie', 'aria-pressed': (rec?.id ?? null) === r.id ? 'true' : 'false', onclick: () => choose(r.id),
          title: r.aulas ? `${r.aulas.length} aulas recomendadas` : 'Todas as aulas, sem filtro',
        }, r.label))),
      h('nav', { class: 'aulas-niveis', 'aria-label': 'Ir direto para as aulas' },
        levels.map(l => h('button', { type: 'button', class: 'aulas-nivel', onclick: () => pular(l.id) },
          pieceEl(pecaDoNivel(l)), l.complementar ? 'Complementares' : l.title)))));

  const cartao = (a, assunto) => {
    const n = aulaNumero(a.id);
    const tags = series(a.id);
    const on = !rec || rec.aulas.includes(a.id);
    const titulo = n ? `Aula ${n}: ${a.title}` : a.title;
    return h('li', { class: `aula-card${on ? '' : ' dim'}${rec && on ? ' recomendada' : ''}` },
      h('div', { class: 'aula-topo' },
        h('span', { class: 'aula-num', 'aria-hidden': 'true' }, n ? doisDigitos(n) : '+'),
        assunto && h('span', { class: 'aula-assunto' }, assunto.peca && pieceEl(assunto.peca), assunto.nome)),
      h('h4', {}, h('a', { href: material(a) }, n && h('span', { class: 'sr-only' }, `Aula ${n}: `), a.title)),
      h('p', {}, `${a.goals.join('. ')}.`),
      (!aulaLiberada(a.id) || tags.length > 0) && h('div', { class: 'cluster aula-tags' },
        !aulaLiberada(a.id) && etiquetaPlano('essencial'),
        tags.length > 0 && h('span', { class: 'sr-only' }, 'Recomendada para: '),
        tags.map(t => h('span', { class: `tag${rec?.label === t ? ' on' : ''}` }, t))),
      h('div', { class: 'aula-acoes' },
        h('a', { class: 'btn small', href: `#/aulas/${a.id}/projetar`, 'aria-label': `Projetar: ${titulo}` }, icon('screen'), 'Projetar'),
        h('a', { class: 'btn plain small', href: material(a), 'aria-label': `Material: ${titulo}` }, icon('doc'), 'Material')));
  };

  // Todas as aulas do nível numa grade só (3 colunas iguais no computador); o público (nível) vai no cartão.
  const aulasDoNivel = year => year.grupos
    // Complementar: na ordem dos grupos "para Iniciantes" e "para Intermediários"
    // (uma aula que está nos dois grupos, como O relógio de xadrez, aparece uma vez só, com os dois públicos)
    ? [...year.grupos.reduce((mapa, g) => {
      const publico = g.title.replace(/^Complementar para /, '');
      g.aulas.forEach(id => { const x = year.aulas.find(y => y.id === id); if (!x) return; const atual = mapa.get(id); mapa.set(id, [x, { nome: atual ? `${atual[1].nome} e ${publico}` : publico }]); });
      return mapa;
    }, new Map()).values()]
    // Iniciantes e Intermediários: o selo mostra o nível, como nas Complementares
    : year.aulas.map(x => [x, { nome: year.title }]);

  const parte = year => h('section', { class: `aulas-nivel-secao nivel-${year.complementar ? 'comp' : year.id}`, id: `nivel-${year.id}`, 'aria-labelledby': `nivel-${year.id}-t` },
    h('header', { class: 'aulas-nivel-cab' },
      h('span', { class: 'aulas-nivel-peca', 'aria-hidden': 'true' }, pieceEl(pecaDoNivel(year))),
      h('div', {},
        h('h2', { id: `nivel-${year.id}-t` }, year.complementar ? 'Complementares' : year.title),
        h('p', {}, `${year.resumo} ${year.fonte}`)),
      h('strong', { class: 'aulas-nivel-total' }, year.aulas.length, h('small', {}, 'aulas'))),
    h('ul', { class: 'aulas-grade' }, aulasDoNivel(year).map(([x, assunto]) => cartao(x, assunto))));

  // Nota: no 1º e no 2º ano os slides não usam o nome das casas; do 3º ano em diante, usam.
  const sem = semCasas(rec?.id ?? null);
  const escolhida = rec ? `o ${rec.label}` : '“Todas”';
  const lado = (on, titulo, series, exemplo) => h('div', { class: `nota-casas-lado${on ? ' on' : ''}` },
    h('strong', {}, titulo, on && h('span', { class: 'nota-casas-agora' }, 'série escolhida')),
    h('span', { class: 'nota-casas-series' }, series),
    h('span', { class: 'nota-casas-ex' }, exemplo));
  const notaCasas = h('aside', { class: 'nota-casas', 'aria-labelledby': 'nota-casas-t' },
    h('div', { class: 'nota-casas-cab' },
      h('h2', { id: 'nota-casas-t' }, 'Nome das casas nos slides'),
      h('p', { 'aria-live': 'polite' }, `Com ${escolhida}, os slides aparecem `, h('b', {}, sem ? 'sem o nome das casas' : 'com o nome das casas'), '. Escolha a série antes de projetar: no Mate escadinha, por exemplo, o 2º ano vê “fileira 3” e o 3º ano vê “Ta3”.')),
    h('div', { class: 'nota-casas-lados' },
      lado(sem, 'Sem o nome das casas', '1º ano · 2º ano · Todas', '“A Torre 1 sobe para a fileira 3”'),
      lado(!sem, 'Com o nome das casas', '3º, 4º e 5º ano · 6º ano ao Ensino Médio', '“1. Ta3: bloqueia a 3ª fileira”')));

  return h('div', { class: 'wrap enter stack aulas-home' },
    palco(),
    barra,
    notaCasas,
    rec && h('p', { class: 'callout tip', role: 'status' }, `Recomendado para o ${rec.label}: ${rec.aulas.length} aulas, com destaque abaixo. As outras ficam mais claras, mas continuam disponíveis.`),
    levels.map(parte));
}
