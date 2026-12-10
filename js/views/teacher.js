// Página inicial: todas as aulas numa página só, separadas em Iniciantes, Intermediários e Complementar,
// com a recomendação de aulas para cada série.
import { h, icon } from '../core/dom.js';
import { pieceEl } from '../components/pieces.js';
import { levels, aulaNumero, RECOMENDADO } from '../content/levels.js';
import { SECAO_DA_AULA } from '../content/oficial/apostila-texto.js';
import { store } from '../core/store.js';
import { rerender } from '../router.js';
import { conta } from '../core/conta.js';
import { aulaLiberada, etiquetaPlano, temPlano } from '../core/planos.js';

// Material: abre a aba Apostila no assunto da aula (as complementares, na parte Complementar).
const material = (year, a) => `#/apostila${SECAO_DA_AULA[a.id] ? `/${SECAO_DA_AULA[a.id]}` : ''}`;
const series = id => RECOMENDADO.filter(r => r.aulas.includes(id)).map(r => r.label);

export function teacherView() {
  const rec = RECOMENDADO.find(r => r.id === store.settings.rec) ?? null;
  const choose = id => { store.setSetting('rec', id); rerender(); };

  // montada com os componentes do design system (css/ds.css)
  const filtro = h('div', { class: 'pick-group', role: 'group', 'aria-label': 'Aulas recomendadas por série' },
    [{ id: null, label: 'Todas as aulas' }, ...RECOMENDADO].map(r => h('button', {
      type: 'button', class: 'pick', 'aria-pressed': (rec?.id ?? null) === r.id ? 'true' : 'false', onclick: () => choose(r.id),
    }, h('strong', {}, r.label), h('small', {}, r.aulas ? `${r.aulas.length} aulas recomendadas` : 'sem filtro'))));

  // atalhos menores, abaixo da recomendação: pulam direto para Iniciantes, Intermediários e Complementar
  const pular = id => document.getElementById(`nivel-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const atalhos = h('nav', { class: 'cluster nivel-atalhos', 'aria-label': 'Ir direto para as aulas' },
    h('span', { class: 'nivel-atalhos-rotulo' }, 'Ir para:'),
    levels.map(l => h('button', { type: 'button', class: 'btn plain small', onclick: () => pular(l.id) },
      pieceEl(l.complementar ? 'wN' : l.id === 'em1' ? 'wP' : 'wR'), l.complementar ? 'Complementares' : l.title)));

  const row = (year, a) => {
    const n = aulaNumero(a.id);
    const tags = series(a.id);
    const on = !rec || rec.aulas.includes(a.id);
    return h('li', { class: `list-row${on ? '' : ' dim'}` },
      h('a', { class: 'list-main', href: material(year, a) },
        h('strong', {}, n ? `Aula ${n}: ${a.title}` : a.title),
        h('small', {}, `${a.goals.join('. ')}.`),
        !aulaLiberada(a.id) && h('span', { class: 'cluster' }, etiquetaPlano('essencial')),
        tags.length > 0 && h('span', { class: 'cluster' }, tags.map(t => h('span', { class: `tag${rec?.label === t ? ' on' : ''}` }, `Recomendado: ${t}`)))),
      h('span', { class: 'list-acts' },
        h('a', { class: 'tool', href: `#/aulas/${a.id}/projetar` }, icon('screen'), 'Projetar'),
        h('a', { class: 'tool', href: material(year, a) }, icon('doc'), 'Material')));
  };

  const bloco = (titulo, aulas, year, extra = {}) => aulas.length > 0 && h('section', { class: 'stack sm', ...extra },
    h('h3', { class: 'group-title' }, ...titulo),
    h('ul', { class: 'list' }, aulas.map(a => row(year, a))));

  const parte = year => h('section', { class: 'panel nivel', id: `nivel-${year.id}` },
    h('div', { class: 'section-head' }, h('h2', {}, year.title), h('p', {}, `${year.resumo} ${year.fonte}`)),
    year.grupos
      // Complementar: dividido em "para Iniciantes" e "para Intermediários"
      ? year.grupos.map(g => bloco([g.title], g.aulas.map(id => year.aulas.find(a => a.id === id)).filter(Boolean), year))
      : year.modules.map(mod => bloco([pieceEl(mod.piece), mod.title], year.aulas.filter(a => a.mod === mod.id), year, { style: `--accent:${mod.color}` })));

  // destaque de boas-vindas: só dados reais (nome da conta e contagem de aulas do conteúdo)
  const nome = conta.profile?.username;
  const hero = h('section', { class: 'hero' },
    h('div', { class: 'hero-text' },
      nome && h('p', { class: 'hero-eyebrow' }, `Boas-vindas, ${nome}!`),
      h('h1', {}, 'Aulas de ', h('span', {}, 'xadrez')),
      h('p', {}, 'Cada aula traz a projeção para a sala e o material para o professor estudar. Escolha a série para ver as aulas recomendadas.'),
      h('div', { class: 'cluster' },
        temPlano('completo') && h('a', { class: 'btn', href: '#/atividades' }, icon('users'), 'Minhas turmas'),
        h('a', { class: 'btn plain on-dark', href: '#/apostila' }, icon('doc'), 'Abrir a apostila'))),
    h('div', { class: 'hero-pieces', 'aria-hidden': 'true' }, ['wP', 'wN', 'wK', 'wQ', 'wP'].map(pieceEl)));
  const numeros = h('div', { class: 'stats' }, levels.map(l => h('div', { class: 'stat stat-icon' },
    h('span', { class: 'stat-ic', 'aria-hidden': 'true' }, pieceEl(l.complementar ? 'wN' : l.id === 'em1' ? 'wP' : 'wR')),
    h('span', {}, h('strong', {}, l.aulas.length), h('span', {}, l.complementar ? 'aulas complementares' : `aulas: ${l.title}`)))));

  return h('div', { class: 'wrap enter stack' },
    hero,
    numeros,
    filtro,
    atalhos,
    rec && h('div', { class: 'callout' }, h('p', {}, `Recomendado para o ${rec.label}: ${rec.aulas.length} aulas, destacadas abaixo. As outras ficam mais claras, mas continuam disponíveis.`)),
    levels.map(parte));
}
