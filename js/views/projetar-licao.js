// Projeção de uma lição de Aprenda a jogar: uma tela para o título e uma por seção, com texto, diagramas e perguntas.
// As partes para mexer no tabuleiro (demonstração, desafio, rota) ficam na lição, no site: a projeção mostra o que se lê e se explica.
// Atalhos, tela preta, sala escura e letra maior vêm de components/projecao.js, como na projeção de aulas.
import { h, icon } from '../core/dom.js';
import { diagram } from '../components/diagram.js';
import { inline } from '../components/praticar.js';
import { ajustesProjecao } from '../components/projecao.js';
import { makeDeck } from '../components/deck.js';
import { bar } from '../components/ui.js';
import { go } from '../router.js';
import { licaoPorId, LICOES } from '../content/aprenda/index.js';
import { licaoJogarLiberada, bloqueioView } from '../core/planos.js';

const PARA_MEXER = new Set(['achar', 'casas', 'desafio', 'tabuleiro', 'rota', 'ensaio']);

// quiz: a pergunta fica na tela; a resposta certa só aparece quando o professor mostra (R ou o botão)
function perguntas(b, revelados) {
  return h('div', { class: 'proj-perguntas' }, b.perguntas.map((q, n) => {
    const ops = q.op.map((o, i) => h('li', { class: 'proj-op', 'data-certa': i === q.a ? 'sim' : null }, o));
    revelados.push(() => { ops.forEach(li => { if (li.dataset.certa) li.classList.add('certa'); }); });
    return h('div', { class: 'proj-pergunta' }, h('p', {}, h('strong', {}, `${n + 1}. ${q.q}`)), h('ul', { class: 'proj-ops' }, ops));
  }));
}

function blocoParaTela(b, revelados) {
  switch (b.k) {
    case 'p': return h('p', {}, inline(b.text));
    case 'nota': return h('p', { class: 'proj-nota' }, inline(b.text));
    case 'ul': return h('ul', { class: 'proj-lista' }, b.items.map(x => h('li', {}, inline(x))));
    case 'ol': return h('ol', { class: 'proj-lista' }, b.items.map(x => h('li', {}, inline(x))));
    case 'dia': return h('figure', { class: 'proj-fig' }, diagram(b.fen, { arrows: b.arrows ?? [], shade: b.shade ?? [], ring: b.ring ?? [], flip: b.flip }), h('figcaption', {}, inline(b.legenda)));
    case 'exemplos': return h('div', { class: 'proj-exemplos' }, b.itens.map(x => h('figure', { class: 'proj-fig' }, diagram(x.fen, { arrows: x.arrows ?? [], shade: x.shade ?? [], ring: x.ring ?? [] }), h('figcaption', {}, h('strong', {}, x.t), ' ', inline(x.p)))));
    case 'tabela': return h('table', { class: 'proj-tabela' },
      h('thead', {}, h('tr', {}, b.head.map(c => h('th', { scope: 'col' }, c)))),
      h('tbody', {}, b.rows.map(r => h('tr', {}, r.map(c => h('td', {}, inline(c)))))));
    case 'fala': return h('div', { class: 'proj-fala' }, h('strong', {}, b.titulo ?? 'Diga assim'), h('ul', {}, b.frases.map(x => h('li', {}, inline(x)))));
    case 'evite': return h('div', { class: 'proj-evite' }, h('strong', {}, b.titulo ?? 'Evite'), h('ul', {}, b.itens.map(x => h('li', {}, inline(x)))));
    case 'regras': return h('ul', { class: 'proj-lista' }, b.itens.map(([, t]) => h('li', {}, inline(t))));
    case 'quiz': return perguntas(b, revelados);
    // a instrução da atividade ("Sua vez: …") vai para a tela; a atividade em si é feita no tabuleiro
    default: return PARA_MEXER.has(b.k) && (b.titulo || b.texto) ? h('p', { class: 'proj-nota' }, inline([b.titulo, b.texto].filter(Boolean).join(': '))) : null;
  }
}

export function projetarLicaoView({ licao: id }) {
  const lic = licaoPorId(id);
  if (!lic) return null;
  if (!licaoJogarLiberada(lic)) return bloqueioView('essencial', 'Esta lição');

  // uma tela para o título e uma por seção: cada uma com as suas revelações (respostas das perguntas)
  const telas = [{ titulo: lic.titulo, capa: true }, ...lic.secoes.map((s, i) => ({ titulo: `${i + 1}. ${s.titulo}`, secao: s }))];
  const montadas = new Map();
  let index = 0;

  const progress = bar(0, 'Progresso da projeção');
  const stage = h('div', { class: 'stage proj-stage' });
  const count = h('span', { class: 'counter' });
  const revelarBtn = h('button', { class: 'btn plain', type: 'button', onclick: () => montadas.get(index)?.revelar() }, icon('bulb'), 'Mostrar resposta');
  const prevBtn = h('button', { class: 'btn plain', type: 'button', onclick: () => move(-1) }, icon('back'), 'Voltar');
  const nextBtn = h('button', { class: 'btn', type: 'button', onclick: () => move(1) });
  const foot = h('div', { class: 'player-foot' }, h('div', { class: 'player-foot-in' }, h('div', { class: 'demo-bar' }, revelarBtn, prevBtn, nextBtn)));

  // monta a tela (uma vez) e devolve o que ela mostra e como revelar suas respostas
  function montar(i) {
    if (montadas.has(i)) return montadas.get(i);
    const t = telas[i];
    const revelados = [];
    let nodes;
    if (t.capa) {
      nodes = [
        h('p', { class: 'proj-eyebrow' }, `Lição ${lic.n} de ${LICOES.length} · ${lic.parte.titulo}`),
        h('h2', { class: 'proj-titulo' }, lic.titulo),
        h('p', { class: 'proj-resumo' }, lic.resumo),
        h('h3', { class: 'proj-sub' }, 'Nesta lição'),
        h('ul', { class: 'proj-lista' }, lic.objetivos.map(o => h('li', {}, inline(o)))),
      ];
    } else {
      const corpo = t.secao.blocos.map(b => blocoParaTela(b, revelados)).filter(Boolean);
      nodes = [h('h2', { class: 'proj-titulo' }, t.titulo), ...corpo];
    }
    const tela = { nodes, revelar: () => revelados.forEach(fn => fn()), temPerguntas: revelados.length > 0 };
    montadas.set(i, tela);
    return tela;
  }

  function show() {
    const tela = montar(index);
    stage.replaceChildren(h('div', { class: 'proj-lesson' }, ...tela.nodes));
    progress.set((index + 1) / telas.length);
    count.textContent = `${index + 1}/${telas.length}`;
    prevBtn.disabled = index === 0;
    revelarBtn.hidden = !tela.temPerguntas;
    nextBtn.replaceChildren(index === telas.length - 1 ? 'Encerrar' : 'Avançar', icon('next'));
  }
  function leave() {
    if (document.fullscreenElement) document.exitFullscreen();
    go(`aprenda/${lic.id}`);
  }
  function move(d) {
    if (index + d >= telas.length) return leave();
    if (index + d < 0) return;
    index += d;
    show();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  function goTo(i) {
    index = i < 0 ? telas.length - 1 : i;
    show();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  const player = h('div', { class: 'player presenting' });
  const { deck, button: full } = makeDeck(player);
  const { botao: ajustes, camadas } = ajustesProjecao(player, {
    move, ir: goTo, revelar: () => montadas.get(index)?.revelar(), telaCheia: () => full.click(),
  });
  show();
  player.append(
    h('h1', { class: 'sr-only' }, `Projeção: ${lic.titulo}`),
    h('div', { class: 'player-top' },
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Sair da projeção', onclick: leave }, icon('close')),
      progress, count, ajustes, full),
    stage, foot, ...camadas);
  return deck;
}
