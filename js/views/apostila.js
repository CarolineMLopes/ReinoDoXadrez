// Aba Apostila: o texto da apostila oficial e, depois, a parte Complementar, só para leitura no site.
// Não há botão de PDF; impressão, cópia e "salvar página" ficam bloqueados nesta tela.
// Para o professor que prepara a aula: sumário em grupos (com o que já foi lido), busca por assunto,
// caixa "Para a aula" em cada assunto (projetar a aula, a lição de Aprenda a ensinar e as frases para a sala),
// diagramas com a posição em texto e, quando a seta é um lance, o lance passo a passo.
import { h, icon } from '../core/dom.js';
import { diagram } from '../components/diagram.js';
import { inline } from '../components/praticar.js';
import { sumarioAtivo } from '../components/sumario-ativo.js';
import { aplicarGlossario, botaoOuvir, limpo, normal, observarLeitura } from '../components/leitura.js';
import { TITULO, SECOES, SECAO_DA_AULA } from '../content/oficial/apostila-texto.js';
import { SECOES_COMPLEMENTAR } from '../content/complementar-texto.js';
import { LICOES as LICOES_ENSINAR } from '../content/ensinar/index.js';
import { findAula } from '../content/levels.js';
import { Game, mapFromFen } from '../core/game.js';
import { secaoApostilaLiberada, etiquetaPlano, gratuito, aulaLiberada } from '../core/planos.js';
import { conta } from '../core/conta.js';
import { lerDaConta, gravarNaConta, juntar } from '../core/progresso-conta.js';

const CURSO = 'apostila-v1';
const TODAS = [...SECOES, ...SECOES_COMPLEMENTAR];

// ---------- sumário em grupos, na ordem do texto ----------
const COMECO = ['comecar', 'sobre'];
const ENSINO = ['sala', 'metodologia', 'conduta'];
const GRUPOS = [
  ['Antes de começar', COMECO],
  ['Como ensinar', ENSINO],
  ['O jogo', SECOES.map(s => s.id).filter(id => !COMECO.includes(id) && !ENSINO.includes(id))],
  ['Complementar', SECOES_COMPLEMENTAR.map(s => s.id)],
];

// ---------- "Para a aula": aulas a projetar, lição de Aprenda a ensinar e frases para a sala ----------
// aulas de cada assunto (as das peças apontam para o título da peça, dentro de "Peças")
const ANCORA_DO_ASSUNTO = Object.fromEntries(TODAS.flatMap(s => s.blocos.filter(b => b.k === 'h4' && b.id).map(b => [b.id, s.id])));
const AULAS_DO_ASSUNTO = {};
for (const [aula, alvo] of Object.entries(SECAO_DA_AULA)) (AULAS_DO_ASSUNTO[ANCORA_DO_ASSUNTO[alvo] ?? alvo] ??= []).push(aula);
// [lição de Aprenda a ensinar, seção da lição, frases prontas "lição#seção" (opcional)]
const COMO_ENSINAR = {
  comecar: ['comecar', 1], sobre: ['introducao', 1], sala: ['turma', 2, 'turma#2'], metodologia: ['aula', 0], conduta: ['comecar', 3],
  tabuleiro: ['tabuleiro', 1, 'tabuleiro#1'], pecas: ['movimentacao', 1], guerra: ['movimentacao', 2], xeque: ['xeque', 0, 'xeque#0'],
  promocao: ['regras', 2], escadinha: ['mates', 1], mdama: ['mates', 2], mtorre: ['mates', 2], roque: ['regras', 3], enpassant: ['regras', 3],
  empates: ['regras', 0], notacao: ['notacao', 1, 'notacao#1'], vantagem: ['notacao', 3], ganho: ['notacao', 3, 'logica#0'],
  coordenadas: ['tabuleiro', 1, 'tabuleiro#1'], centro: ['taticas', 2, 'taticas#2'], mate1: ['mates', 0], mate2: ['mates', 0],
  taticas: ['taticas', 1], ruylopes: ['taticas', 2, 'taticas#2'], inglesa: ['taticas', 2, 'taticas#2'],
  italiana: ['taticas', 2, 'taticas#2'], siciliana: ['taticas', 2, 'taticas#2'], relogio: ['torneios', 1],
};
const frasesDe = ref => {
  if (!ref) return [];
  const [id, k] = ref.split('#');
  const sec = LICOES_ENSINAR.find(l => l.id === id)?.secoes[Number(k)];
  return (sec?.blocos.find(b => b.k === 'fala')?.frases ?? []).slice(0, 3);
};
const tituloDaAula = id => findAula(id)?.aula.title ?? id;

function paraAula(s) {
  const aulas = (AULAS_DO_ASSUNTO[s.id] ?? []).filter(id => findAula(id));
  const como = COMO_ENSINAR[s.id];
  const lic = como && LICOES_ENSINAR.find(l => l.id === como[0]);
  if (!aulas.length && !lic) return null;
  const frases = frasesDe(como?.[2]);
  const projetar = (id, i) => h('a', { class: i === 0 ? 'btn' : 'btn plain on-dark', href: `#/aulas/${id}/projetar` },
    icon(aulaLiberada(id) ? 'screen' : 'lock'), aulas.length > 1 ? `Projetar: ${tituloDaAula(id)}` : 'Projetar esta aula');
  const ensinar = lic && h('a', {
    class: aulas.length ? 'btn plain on-dark' : 'btn', href: `#/ensinar/${lic.id}`,
    onclick: () => { try { sessionStorage.setItem('ensinar-v1:secao', `${lic.id}:${como[1]}`); } catch { /* sem sessão */ } },
  }, icon('book'), `Como ensinar: lição ${lic.n}`);
  return h('aside', { class: 'apo-aula', 'aria-label': `Para a aula: ${s.titulo}` },
    h('div', { class: 'apo-aula-head' }, h('small', {}, 'Para a aula'),
      h('strong', {}, aulas.length ? 'Leve este assunto para a sala' : 'Veja como ensinar este assunto')),
    frases.length > 0 && h('div', { class: 'apo-aula-frases' }, h('span', {}, icon('chat'), 'Diga assim'), h('ul', {}, frases.map(f => h('li', {}, inline(f))))),
    h('div', { class: 'cluster apo-aula-acoes' }, aulas.map(projetar), ensinar));
}

// ---------- diagramas: posição em texto e lance passo a passo ----------
const NOMES = { k: ['rei', 'reis'], q: ['dama', 'damas'], r: ['torre', 'torres'], b: ['bispo', 'bispos'], n: ['cavalo', 'cavalos'], p: ['peão', 'peões'] };
const ems = lista => (lista.length < 2 ? lista.join('') : `${lista.slice(0, -1).join(', ')} e ${lista.at(-1)}`);
function descrever(b) {
  const mapa = mapFromFen(b.fen);
  const lado = cor => Object.keys(NOMES).map(t => {
    const casas = Object.entries(mapa).filter(([, c]) => c === (cor === 'w' ? t.toUpperCase() : t)).map(([sq]) => sq).sort();
    return casas.length && `${NOMES[t][casas.length > 1 ? 1 : 0]} em ${ems(casas)}`;
  }).filter(Boolean);
  const [brancas, pretas] = [lado('w'), lado('b')];
  const vez = b.fen.split(' ')[1];
  const partes = [
    !brancas.length && !pretas.length ? 'Tabuleiro vazio.' : '',
    brancas.length ? `Brancas: ${brancas.join('; ')}.` : '',
    pretas.length ? `Pretas: ${pretas.join('; ')}.` : '',
    (brancas.length || pretas.length) && vez ? `Vez das ${vez === 'w' ? 'brancas' : 'pretas'}.` : '',
    b.arrows?.length ? `Setas: ${b.arrows.map(a => `de ${a[0]} para ${a.at(-1)}`).join('; ')}.` : '',
    b.shade?.length ? `Casas destacadas: ${ems(b.shade)}.` : '',
    b.ring?.length ? `Casas circuladas: ${ems(b.ring)}.` : '',
  ];
  return partes.filter(Boolean).join(' ');
}
const LETRA = { K: 'R', Q: 'D', R: 'T', B: 'B', N: 'C' };
const sanPt = san => san.replace(/^[KQRBN]/, c => LETRA[c]).replace(/=([QRBN])/, (m, c) => `=${LETRA[c]}`);
// as setas viram lances só quando, em ordem, são todas lances legais (alternando as cores);
// setas que mostram ataque, controle ou plano continuam só como setas
function lancesDe(b) {
  if (!b.arrows?.length || !b.fen.includes(' ')) return null;
  try {
    const g = new Game(b.fen, 'match');
    let num = Number(b.fen.split(' ')[5]) || 1;
    return b.arrows.map(a => {
      const de = a[0], para = a.at(-1);
      const p = g.piece(de);
      const mv = p && g.move(de, para, p.type === 'p' && /[18]$/.test(para) ? 'q' : undefined);
      if (!mv) throw new Error('não é lance');
      const rotulo = mv.color === 'w' ? `${num}. ${sanPt(mv.san)}` : `${num}… ${sanPt(mv.san)}`;
      if (mv.color === 'b') num++;
      return { fen: g.fen, de, para, rotulo };
    });
  } catch { return null; }
}
let nFig = 0;
function figura(b) {
  const base = { arrows: b.arrows ?? [], ring: b.ring ?? [], shade: b.shade ?? [] };
  const tela = h('div', { class: 'apo-dia' }, diagram(b.fen, base));
  const idDesc = `apo-pos-${nFig++}`;
  const fig = h('figure', { class: 'apo-fig', 'aria-describedby': idDesc }, tela, h('figcaption', {}, inline(b.legenda)));
  const lances = lancesDe(b);
  if (lances) {
    let i = 0;
    const estado = h('p', { class: 'apo-lance-estado', 'aria-live': 'polite' });
    const antes = h('button', { class: 'tool', type: 'button' }, icon('prev'), 'Voltar');
    const depois = h('button', { class: 'tool', type: 'button' }, 'Próximo lance', icon('next'));
    const pintar = () => {
      const l = lances[i - 1];
      tela.replaceChildren(diagram(l ? l.fen : b.fen, l ? { arrows: base.arrows.slice(i), shade: [l.de, l.para] } : base));
      estado.textContent = l ? `Lance ${i} de ${lances.length}: ${l.rotulo}` : (lances.length > 1 ? `Posição antes dos lances ${lances.map((x, k) => (k && lances[k - 1].rotulo.includes('. ') && x.rotulo.includes('… ') ? x.rotulo.split('… ')[1] : x.rotulo)).join(' ')}` : `Posição antes do lance ${lances[0].rotulo}`);
      antes.disabled = i === 0; depois.disabled = i === lances.length;
    };
    antes.addEventListener('click', () => { i = Math.max(0, i - 1); pintar(); });
    depois.addEventListener('click', () => { i = Math.min(lances.length, i + 1); pintar(); });
    fig.append(h('div', { class: 'apo-lances' }, h('div', { class: 'cluster' }, antes, depois), estado));
    pintar();
  }
  fig.append(h('details', { class: 'apo-pos' }, h('summary', {}, 'Posição em texto'), h('p', { id: idDesc }, descrever(b))));
  return fig;
}

// ---------- blocos de texto ----------
const BLOCO = {
  p: b => h('p', {}, inline(b.text)),
  h4: (b, s, i) => h('h4', { id: `apo-${b.id ?? `${s.id}-${i}`}`, class: 'apo-ancora' }, b.text),
  ul: b => h('ul', { class: 't-bullets' }, b.items.map(x => h('li', {}, h('span', {}, inline(x))))),
  ol: b => h('ol', { class: 'apo-ol' }, b.items.map(x => h('li', {}, inline(x)))),
  table: b => h('div', { class: 'table-scroll' }, h('table', { class: 'table table-cards' },
    h('thead', {}, h('tr', {}, b.head.map(c => h('th', { scope: 'col' }, c)))),
    h('tbody', {}, b.rows.map(r => h('tr', {}, r.map((c, i) => h('td', { 'data-label': b.head[i] }, inline(c)))))))),
  dia: b => figura(b),
  // "Atenção" (o que não pode acontecer) e "Dica" (sugestão) com cor e ícone diferentes
  nota: b => {
    const atencao = /^\*\*Atenção/.test(b.text);
    return h('div', { class: `callout ${atencao ? 'danger apo-atencao' : 'tip'} apo-nota` },
      h('span', { class: 'apo-nota-ic', 'aria-hidden': 'true' }, icon(atencao ? 'hand' : 'bulb')), h('p', {}, inline(b.text)));
  },
};

// ---------- busca por assunto ----------
const textosDe = b => (b.k === 'p' || b.k === 'nota' ? [b.text] : b.k === 'ul' || b.k === 'ol' ? b.items
  : b.k === 'table' ? b.rows.map(r => r.join(' · ')) : b.k === 'dia' ? [b.legenda] : []);
const INDICE = TODAS.flatMap(s => {
  let ancora = s.id, sub = '';
  return s.blocos.flatMap((b, i) => {
    if (b.k === 'h4') { ancora = b.id ?? `${s.id}-${i}`; sub = b.text; return []; }
    return textosDe(b).map(t => ({ s, ancora, sub, texto: limpo(t), n: normal(t), ns: normal(`${s.titulo} ${sub}`) }));
  });
});
const raiz = w => w.slice(0, Math.max(4, Math.min(5, w.length)));
const VAZIAS = ['que', 'com', 'uma', 'para', 'nao', 'como', 'dos', 'das', 'por'];
function buscar(q) {
  const termos = normal(q).split(/[^a-z0-9]+/).filter(w => w.length > 2 && !VAZIAS.includes(w)).map(raiz);
  if (!termos.length) return [];
  const achados = INDICE.filter(e => secaoApostilaLiberada(e.s.id)).map(e => {
    const pts = termos.map(t => (e.ns.includes(t) ? 1.5 : e.n.includes(t) ? 1 : 0));
    return { e, pts: pts.every(Boolean) ? pts.reduce((a, b) => a + b, 0) + (e.n.includes(normal(q).trim()) ? 2 : 0) : 0 };
  }).filter(x => x.pts);
  achados.sort((a, b) => b.pts - a.pts || a.e.texto.length - b.e.texto.length);
  const vistos = new Set();
  return achados.filter(({ e }) => !vistos.has(e.ancora) && vistos.add(e.ancora)).slice(0, 8).map(x => x.e);
}
function painelBusca() {
  const lista = h('ul', { class: 'learn-busca-lista', 'aria-live': 'polite' });
  const campo = h('input', { type: 'search', id: 'apo-busca', placeholder: 'Ex.: roque, afogamento, peça tocada', autocomplete: 'off' });
  const corte = t => (t.length > 170 ? `${t.slice(0, 167)}…` : t);
  const mostrar = () => {
    const q = campo.value.trim();
    if (!q) { lista.replaceChildren(); return; }
    const r = buscar(q);
    lista.replaceChildren(...(r.length ? r.map(e => h('li', {}, h('a', { class: 'card card-link learn-busca-item', href: `#/apostila/${e.ancora}` },
      h('small', {}, e.sub ? `${e.s.titulo} · ${e.sub}` : 'Início do assunto'), h('strong', {}, e.sub || e.s.titulo), h('span', {}, corte(e.texto)))))
      : [h('li', { class: 'field-hint' }, 'Nada encontrado. Tente outra palavra, como “xeque” ou “promoção”.')]));
  };
  campo.addEventListener('input', mostrar);
  return h('section', { class: 'panel learn-busca apo-busca', 'aria-labelledby': 'apo-busca-tit' },
    h('div', { class: 'section-head' }, h('h2', { id: 'apo-busca-tit' }, 'Procurar na apostila'),
      h('p', {}, 'Digite uma regra, uma peça ou uma situação de jogo.')),
    h('div', { class: 'field' }, h('label', { for: 'apo-busca' }, 'Assunto'), campo),
    h('div', { class: 'cluster learn-busca-ex' }, ['roque', 'afogamento', 'peça tocada', 'notação'].map(x =>
      h('button', { class: 'tool', type: 'button', onclick: () => { campo.value = x; mostrar(); campo.focus(); } }, x))),
    lista);
}

// ---------- assuntos lidos (neste aparelho e, com a tabela criada, na conta) ----------
const chave = () => `${CURSO}:${conta.profile?.id ?? 'anon'}`;
const lerLocal = () => { try { return JSON.parse(localStorage.getItem(chave())) ?? {}; } catch { return {}; } };
const lidas = () => new Set(lerLocal().lidas ?? []);
function marcarLida(id) {
  const d = lerLocal();
  if ((d.lidas ?? []).includes(id)) return;
  d.lidas = [...(d.lidas ?? []), id];
  try { localStorage.setItem(chave(), JSON.stringify(d)); } catch { /* sem espaço */ }
  gravarNaConta(CURSO, d);
}
let sincronizada = null;
const sincronizar = () => (sincronizada ??= lerDaConta(CURSO).then(remoto => {
  if (!remoto) return false;
  const local = lerLocal();
  const junto = { ...local, lidas: juntar(local, remoto).lidas };
  try { localStorage.setItem(chave(), JSON.stringify(junto)); } catch { /* sem espaço */ }
  if (junto.lidas.length !== (local.lidas ?? []).length) gravarNaConta(CURSO, junto);
  return true;
}));

// Bloqueia atalhos de imprimir, salvar e copiar enquanto a aba estiver aberta.
function travar(page) {
  const keys = e => {
    if (!page.isConnected) return document.removeEventListener('keydown', keys, true);
    const k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && ['p', 's', 'c', 'x', 'a'].includes(k)) e.preventDefault();
  };
  document.addEventListener('keydown', keys, true);
  const stop = e => e.preventDefault();
  ['contextmenu', 'copy', 'cut', 'dragstart'].forEach(ev => page.addEventListener(ev, stop));
  // a impressão fica bloqueada pelo CSS geral (body sem .pode-imprimir)
}

// no plano Gratuito, só os assuntos de amostra aparecem; os outros mostram o plano que libera
function parte(s, origem) {
  const livre = secaoApostilaLiberada(s.id);
  const head = h('div', { class: 'apo-sec-head' }, h('h2', {}, s.titulo, h('small', { class: 'apo-pag' }, origem)));
  const sec = h('section', { id: `apo-${s.id}`, tabindex: '-1' }, head,
    livre
      ? [...s.blocos.map((b, i) => BLOCO[b.k](b, s, i)), paraAula(s)]
      : h('p', { class: 'callout plain plano-trava' }, etiquetaPlano('essencial'), ' Este assunto da apostila faz parte do plano Essencial.'));
  if (livre) {
    const ouvir = botaoOuvir(sec, { titulo: s.titulo, seletor: ':scope > p, :scope > ul li, :scope > ol li, :scope td, :scope figcaption, :scope > .apo-nota p' });
    if (ouvir) head.append(ouvir);
  }
  return sec;
}

/** #/apostila/:secao abre a aba já no assunto (seção, peça ou título) pedido. */
export function apostilaView({ secao } = {}) {
  const jump = id => () => { const alvo = document.getElementById(`apo-${id}`); alvo?.scrollIntoView({ behavior: 'smooth' }); alvo?.focus({ preventScroll: true }); };
  const liberadas = TODAS.filter(s => secaoApostilaLiberada(s.id));
  const lidasAgora = lidas();
  const nLidas = () => liberadas.filter(s => lidas().has(s.id)).length;

  // progresso de leitura: no cabeçalho e no resumo do sumário
  const contagem = h('span', {});
  const barra = h('i', {});
  const medidor = h('div', { class: 'bar', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': liberadas.length, 'aria-label': 'Assuntos lidos' }, barra);
  const resumoSum = h('small', { class: 'apo-sum-n' });
  const atualizar = () => {
    const n = nLidas();
    contagem.textContent = `${n} de ${liberadas.length} assuntos lidos`;
    resumoSum.textContent = `${n} de ${liberadas.length} lidos`;
    medidor.setAttribute('aria-valuenow', n);
    barra.style.width = `${liberadas.length ? Math.round((n / liberadas.length) * 100) : 0}%`;
  };

  const marcaBotao = b => {
    if (b.classList.contains('lida')) return;
    b.classList.add('lida');
    b.querySelector('.apo-sum-ic').replaceChildren(icon('check'));
    b.append(h('span', { class: 'sr-only' }, ' (lido)'));
  };
  const botao = id => {
    const s = TODAS.find(x => x.id === id);
    const livre = secaoApostilaLiberada(id);
    const b = h('button', { class: 'tool', type: 'button', 'data-alvo': `apo-${id}`, onclick: jump(id) },
      h('span', { class: 'apo-sum-ic', 'aria-hidden': 'true' }, livre ? null : icon('lock')),
      h('span', { class: 'apo-sum-tit' }, s.titulo), s.pag && h('small', {}, s.pag),
      !livre && h('span', { class: 'sr-only' }, ' (plano Essencial)'));
    if (lidasAgora.has(id)) marcaBotao(b);
    return h('li', {}, b);
  };
  const largo = window.matchMedia?.('(min-width: 1180px)').matches;
  const sumario = h('nav', { class: 'panel apo-sumario', 'aria-label': 'Assuntos da apostila' },
    h('details', { class: 'apo-sum', open: largo },
      h('summary', {}, h('span', {}, icon('book'), 'Assuntos da apostila'), resumoSum),
      GRUPOS.map(([titulo, ids]) => h('div', { class: 'apo-grupo' }, h('h2', { class: 'group-title' }, titulo), h('ol', { class: 'apo-lista' }, ids.map(botao))))));

  const avisoGratis = gratuito() && h('div', { class: 'callout plain apo-gratis' },
    h('p', {}, etiquetaPlano('essencial'), ' No plano Gratuito, você lê: ', h('strong', {}, ems(liberadas.map(s => s.titulo))),
      '. Os outros assuntos fazem parte do plano Essencial.'));

  // cabeçalho e sumário com os componentes do design system (css/ds.css)
  const page = h('article', { class: 'wrap ap apo enter' },
    h('header', { class: 'page-header apo-head' },
      h('div', {}, h('h1', {}, 'Apostila'),
        h('p', {}, `“${TITULO}”: a base de todo o conteúdo do site, escrita para o professor que vai aprender e ensinar xadrez. Em cada assunto, primeiro entenda como funciona no jogo; depois, veja como ensinar e leve para a sala. No fim, a parte Complementar traz coordenadas, história do xadrez, centro, táticas, aberturas, final de peões e relógio.`)),
      h('div', { class: 'meter apo-meter' }, contagem, medidor)),
    sumario,
    h('p', { class: 'callout plain' }, 'Material para leitura no site. Ele não pode ser baixado nem impresso. As caixas amarelas trazem dicas para a aula; as vermelhas, pontos de atenção.'),
    avisoGratis,
    painelBusca(),
    SECOES.map(s => parte(s, s.pag ? `Apostila, ${s.pag}` : 'Orientações ao professor')),
    h('h2', { class: 'section-title apo-parte', id: 'apo-complementar' }, 'Complementar'),
    SECOES_COMPLEMENTAR.map(s => parte(s, 'Complementar')));
  atualizar();
  travar(page);
  aplicarGlossario(page, 'apostila');
  sumarioAtivo(page);

  requestAnimationFrame(() => {
    if (!document.body.contains(page)) return;
    // lido: o assunto ficou na tela por alguns segundos e passou inteiro (pular pelo sumário não conta)
    const naoLidas = liberadas.filter(s => !lidas().has(s.id)).map(s => page.querySelector(`#apo-${CSS.escape(s.id)}`)).filter(Boolean);
    observarLeitura(naoLidas, el => {
      const id = el.id.slice(4);
      marcarLida(id);
      const b = sumario.querySelector(`[data-alvo="apo-${CSS.escape(id)}"]`);
      if (b) marcaBotao(b);
      atualizar();
    });
    // o que foi lido em outro aparelho aparece depois que a conta responde
    sincronizar().then(() => {
      lidas().forEach(id => { const b = sumario.querySelector(`[data-alvo="apo-${CSS.escape(id)}"]`); if (b) marcaBotao(b); });
      atualizar();
    });
  });
  // depois que o roteador volta ao topo, rola até o assunto pedido
  if (secao) setTimeout(() => page.querySelector(`#apo-${CSS.escape(secao)}`)?.scrollIntoView({ behavior: 'instant' }), 0);
  return page;
}
