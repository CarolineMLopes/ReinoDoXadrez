// Aba Pratique Xadrez: desafio do dia, blocos de exercícios, jogos e o Xeque-mate.
// Os resultados ficam só neste aparelho (não vão para as turmas).
import { h, icon, rich } from '../core/dom.js';
import { bar, listenBtn } from '../components/ui.js';
import { makeDeck } from '../components/deck.js';
import { pieceEl } from '../components/pieces.js';
import { play, hush } from '../core/audio.js';
import { go, rerender } from '../router.js';
import { SKILLS } from '../gerador/conteudos.js';
import { SECOES, secaoPorId, montar, hoje } from '../pratique/secoes.js';
import { CATS } from './xequemate.js';
import { BUILD } from './fazer.js';
import { pratiqueLiberada, mateLiberado, complementarLiberado, etiquetaPlano } from '../core/planos.js';

// ---------- progresso no aparelho ----------
const KEY = 'reino-xadrez-pratique';
function ler() {
  try { return { melhor: {}, dias: [], comp: false, jogos: {}, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return { melhor: {}, dias: [], comp: false, jogos: {} }; }
}
function gravar(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* modo privado */ } }
/** Dias seguidos com o desafio feito, contando de hoje (ou de ontem, se hoje ainda não foi). */
function sequencia(dias) {
  const feitos = new Set(dias);
  const d = new Date();
  if (!feitos.has(d.toLocaleDateString('sv-SE'))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (feitos.has(d.toLocaleDateString('sv-SE'))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

// ---------- página principal ----------
export function pratiqueView() {
  const p = ler();
  const fezHoje = p.dias.includes(hoje());
  const seq = sequencia(p.dias);
  const diario = SECOES.find(s => s.diario);
  const comp = h('label', { class: 'choice' },
    h('input', { type: 'checkbox', checked: p.comp, onchange: e => { const q = ler(); q.comp = e.target.checked; gravar(q); } }),
    h('span', {}, 'Incluir conteúdo complementar (fora da apostila) nos exercícios'));

  const cartao = s => {
    const m = p.melhor[s.id];
    return h('a', { class: 'card card-link area-card', href: `#/${s.rota ?? `pratique/${s.id}`}` },
      h('span', { class: 'area-ic', 'aria-hidden': 'true' }, icon(s.icone)),
      h('h2', {}, s.titulo, s.complementar && h('span', { class: 'tag' }, 'Complementar')),
      h('p', { class: 'muted' }, s.texto),
      !pratiqueLiberada(s.id) && etiquetaPlano('essencial'),
      h('span', { class: 'cluster between card-go-row' },
        h('span', { class: 'muted small' }, m ? `Melhor: ${m.ok} de ${m.total}` : ''),
        h('span', { class: 'card-go' }, 'Praticar', icon('next'))));
  };

  return h('div', { class: 'wrap enter stack' },
    h('section', { class: 'hero' },
      h('div', { class: 'hero-text' },
        h('p', { class: 'hero-eyebrow' }, 'Para treinar'),
        h('h1', {}, 'Pratique ', h('span', {}, 'Xadrez')),
        h('p', {}, 'Exercícios que mudam a cada vez, jogos e problemas de xeque-mate. Use para treinar ou projete para a turma.')),
      h('div', { class: 'hero-pieces', 'aria-hidden': 'true' }, ['wN', 'wQ', 'wK', 'wR'].map(pieceEl))),

    h('section', { class: 'panel pratique-dia' },
      h('div', { class: 'cluster between' },
        h('div', { class: 'stack sm' },
          h('h2', {}, diario.titulo),
          h('p', { class: 'muted' }, fezHoje ? `Feito hoje: ${p.melhor.diario?.data === hoje() ? `${p.melhor.diario.ok} de ${p.melhor.diario.total}` : 'concluído'}. Volte amanhã para um desafio novo.` : diario.texto)),
        h('div', { class: 'cluster' },
          h('div', { class: 'stat' }, h('strong', {}, String(seq)), h('span', {}, seq === 1 ? 'dia seguido' : 'dias seguidos')),
          h('a', { class: `btn ${fezHoje ? 'plain' : ''}`, href: '#/pratique/diario' }, icon(fezHoje ? 'repeat' : 'flag'), fezHoje ? 'Refazer' : 'Começar')))),

    h('div', { class: 'grid-auto', style: '--min: 280px; --gap: var(--sp-3)' }, SECOES.filter(s => !s.diario).map(cartao)),
    complementarLiberado() && comp,

    h('section', { class: 'panel' },
      h('div', { class: 'section-head' }, h('h2', {}, 'Xeque-mate'),
        h('p', {}, 'Os mates básicos da apostila (escadinha, dama e torre) e, como complementar, mates em 1 e em 2 de partidas reais ou de posições geradas.')),
      h('div', { class: 'grid-auto', style: '--min: 220px; --gap: var(--sp-3)' }, [...CATS].sort((a, b) => Boolean(b.fen) - Boolean(a.fen)).map(c =>
        h('a', { class: 'card card-link xm-card', href: `#/xeque-mate/${c.id}` },
          h('strong', {}, c.nome.replace(' (complementar)', '')),
          h('span', { class: 'muted small' }, c.fen ? 'Mate básico da apostila' : 'Complementar'),
          !mateLiberado(c.id) && etiquetaPlano('essencial'),
          h('span', { class: 'card-go' }, 'Abrir', icon('next')))))));
}

// ---------- uma seção: exercícios na tela ----------
export function praticaView({ secao: id }) {
  const s = secaoPorId(id);
  if (!s) return null;
  document.documentElement.dataset.band = 's';
  const items = montar(s, { comp: ler().comp && complementarLiberado() });
  const results = [];
  let index = 0;

  const progress = bar(0, 'Progresso');
  const count = h('span', { class: 'counter' });
  const stage = h('div', { class: 'stage' });
  const feedback = h('div', { class: 'feedback', 'aria-live': 'polite' });
  const hintBtn = h('button', { class: 'btn plain', type: 'button' }, icon('bulb'), 'Dica');
  const nextBtn = h('button', { class: 'btn', type: 'button' });
  const foot = h('div', { class: 'player-foot' }, h('div', { class: 'player-foot-in' }, feedback, h('div', { class: 'demo-bar' }, hintBtn, nextBtn)));
  const say = (kind, text) => {
    foot.className = `player-foot ${kind}`;
    feedback.replaceChildren(...(text ? [icon(kind === 'good' ? 'check' : 'bulb'), h('span', {}, rich(text))] : []));
  };

  function show() {
    hush();
    const ex = items[index];
    let tries = 0;
    let done = false;
    let hinted = false;
    say('', '');
    nextBtn.disabled = true;
    nextBtn.replaceChildren(index + 1 < items.length ? 'Próximo' : 'Ver resultado', icon('next'));
    nextBtn.onclick = () => (index + 1 < items.length ? (index++, show()) : finish());
    hintBtn.hidden = !ex.hint;
    hintBtn.onclick = () => { hinted = true; say('warm', `Dica: ${ex.hint}`); };
    const close = ok => {
      done = true;
      results.push({ ok: ok && tries === 0 && !hinted, nome: ex.skill ? SKILLS[ex.skill] : ex.fonte });
      hintBtn.hidden = true;
      nextBtn.disabled = false;
    };
    const api = {
      get done() { return done; },
      right() { if (done) return; close(true); play('good'); say('good', `Correto! ${ex.explain ?? ''}`); },
      wrong(error, reveal) {
        if (done) return;
        tries++;
        play('soft');
        if (tries >= 3) { reveal(); close(false); say('warm', `${error ?? ''} A resposta: ${ex.explain ?? ''}`); return; }
        say('warm', `${error ?? 'Ainda não.'} Tente de novo.${ex.hint ? ` Dica: ${ex.hint}` : ''}`);
      },
    };
    const { board, side } = BUILD[ex.kind](ex, api);
    const tema = ex.skill ? SKILLS[ex.skill] : ex.fonte;
    stage.classList.toggle('with-board', Boolean(board));
    stage.replaceChildren(
      h('div', { class: 'teach enter' },
        h('div', { class: 'phase-row' }, h('span', { class: 'phase' }, s.titulo, h('small', {}, [tema, ex.comp && 'complementar'].filter(Boolean).join(' · '))),
          listenBtn(() => `${ex.title}. ${ex.text ?? ''}`)),
        h('div', { class: 'teach-row' }, h('div', { class: 'bubble plain' }, h('div', { class: 'teach-text' }, h('h2', {}, ex.title), ex.text && h('p', {}, rich(ex.text))))),
        h('div', { class: 'side' }, side)),
      board ? h('div', { class: 'task enter' }, board) : '');
    progress.set(index / items.length);
    count.textContent = `${index + 1}/${items.length}`;
  }

  function finish() {
    hush();
    const ok = results.filter(r => r.ok).length;
    const p = ler();
    if (s.diario) {
      if (!p.dias.includes(hoje())) p.dias = [...p.dias, hoje()].slice(-400);
      p.melhor.diario = { ok, total: results.length, data: hoje() };
    } else if (!p.melhor[s.id] || ok / results.length > p.melhor[s.id].ok / p.melhor[s.id].total) {
      p.melhor[s.id] = { ok, total: results.length };
    }
    gravar(p);
    const rever = [...new Set(results.filter(r => !r.ok).map(r => r.nome).filter(Boolean))];
    progress.set(1);
    hintBtn.hidden = true;
    say('', '');
    stage.classList.remove('with-board');
    stage.replaceChildren(
      h('div', { class: 'teach' }, h('h1', {}, 'Resultado'), h('p', {}, s.titulo),
        rever.length ? h('div', {}, h('h3', {}, 'Para revisar'), h('ul', { class: 't-bullets' }, rever.map(w => h('li', {}, w))))
          : h('p', {}, 'Tudo certo na primeira tentativa!'),
        s.diario && h('p', { class: 'muted' }, `Sequência: ${sequencia(p.dias)} dia(s) seguidos.`)),
      h('div', { class: 'turma' }, h('strong', {}, `${ok}/${results.length}`), h('span', {}, 'acertos na primeira tentativa')));
    nextBtn.replaceChildren(s.diario ? 'Encerrar' : 'Praticar de novo');
    nextBtn.onclick = s.diario ? leave : () => rerender();
    nextBtn.disabled = false;
  }

  const leave = () => { if (document.fullscreenElement) document.exitFullscreen(); go('pratique'); };
  const player = h('div', { class: 'player presenting' });
  const { deck, button } = makeDeck(player);
  if (!items.length) {
    player.append(h('div', { class: 'wrap stack' }, h('p', {}, 'Não foi possível montar exercícios agora. Tente de novo.'), h('a', { class: 'btn', href: '#/pratique' }, 'Voltar')));
    return deck;
  }
  show();
  player.append(
    h('div', { class: 'player-top' }, h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Sair', onclick: leave }, icon('close')), progress, count, button),
    stage, foot);
  return deck;
}
