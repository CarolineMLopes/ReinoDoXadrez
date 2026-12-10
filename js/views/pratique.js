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

    h('section', { class: 'panel gincana-convite' },
      h('div', { class: 'cluster between' },
        h('div', { class: 'stack sm' },
          h('h2', {}, 'Gincana por equipes'),
          h('p', { class: 'muted' }, 'Para a turma inteira, com o notebook ligado à TV ou ao projetor. De 2 a 4 equipes respondem em revezamento e o placar fica na tela.')),
        h('a', { class: 'btn', href: '#/pratique/gincana' }, icon('medal'), 'Montar gincana', icon('next')))),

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

// ---------- gincana por equipes: um notebook na TV, equipes em revezamento ----------
// Sem conta de aluno: o placar e as equipes ficam só nesta tela. O professor decide os pontos.
const EQUIPES = { min: 2, max: 4 };
const DUPLAS = [['Brancas', 'Pretas'], ['Fileira A', 'Fileira B']];

/** Exercícios das seções liberadas no plano, embaralhados (sem conteúdo complementar). */
function exerciciosGincana() {
  const secoes = SECOES.filter(s => s.fontes && !s.diario && !s.complementar && pratiqueLiberada(s.id));
  return secoes.flatMap(s => montar({ ...s, tam: 4 })).sort(() => Math.random() - 0.5);
}

export function gincanaView() {
  const player = h('div', { class: 'player presenting gincana' });
  const { deck, button } = makeDeck(player);
  let nomes = ['Equipe 1', 'Equipe 2'];
  let equipes = [];
  let vez = 0;      // quem responde agora
  let inicio = 0;   // quem começa a próxima pergunta
  let erros = 0;    // equipes que já erraram esta pergunta
  let numero = 0;
  let travada = false;   // pergunta encerrada (pontuou ou ninguém acertou)
  let ex = null;
  let fila = [];
  let aviso = { tom: '', texto: '' };

  const sair = () => { if (document.fullscreenElement) document.exitFullscreen(); go('pratique'); };
  const nomeDe = (n, i) => n.trim() || `Equipe ${i + 1}`;

  function preparar() {
    const campos = nomes.map((n, i) => h('label', { class: 'field' }, h('span', {}, `Equipe ${i + 1}`),
      h('input', { type: 'text', maxlength: '24', value: n, placeholder: `Equipe ${i + 1}`, oninput: e => { nomes[i] = e.target.value; } })));
    player.replaceChildren(h('div', { class: 'wrap stack gincana-setup' },
      h('a', { class: 'back', href: '#/pratique' }, icon('back'), 'Pratique Xadrez'),
      h('section', { class: 'panel' },
        h('div', { class: 'section-head' }, h('h2', {}, 'Gincana por equipes'),
          h('p', {}, 'De 2 a 4 equipes respondem em revezamento. O placar fica na tela para a turma acompanhar. Não precisa de conta de aluno.')),
        h('div', { class: 'stack' },
          h('div', { class: 'cluster' }, h('span', { class: 'muted small' }, 'Duplas prontas:'),
            DUPLAS.map(([a, b]) => h('button', { class: 'btn plain small', type: 'button', onclick: () => { nomes = [`Equipe ${a}`, `Equipe ${b}`]; preparar(); } }, `${a} x ${b}`))),
          h('div', { class: 'grid-auto', style: '--min: 220px; --gap: var(--sp-3)' }, campos),
          h('div', { class: 'cluster' },
            nomes.length < EQUIPES.max && h('button', { class: 'btn plain', type: 'button', onclick: () => { nomes = [...nomes, `Equipe ${nomes.length + 1}`]; preparar(); } }, icon('users'), 'Adicionar equipe'),
            nomes.length > EQUIPES.min && h('button', { class: 'btn plain', type: 'button', onclick: () => { nomes = nomes.slice(0, -1); preparar(); } }, icon('close'), 'Remover a última'))),
        h('div', { class: 'panel-foot' }, h('button', { class: 'btn', type: 'button', onclick: comecar }, icon('flag'), 'Começar a gincana')))));
  }

  function comecar() {
    equipes = nomes.map((n, i) => ({ nome: nomeDe(n, i), pontos: 0 }));
    vez = 0; inicio = 0; numero = 0;
    nova();
  }

  /** Próxima pergunta: a vez começa com a equipe seguinte à que começou a anterior. */
  function nova() {
    if (!fila.length) fila = exerciciosGincana();
    ex = fila.shift() ?? null;
    erros = 0; travada = false; numero++; vez = inicio;
    aviso = ex ? { tom: '', texto: `Vez de ${equipes[vez].nome}.` } : { tom: 'warm', texto: 'Não foi possível montar exercícios agora. Tente de novo.' };
    tela();
  }

  function acertou() {
    if (travada) return;
    equipes[vez].pontos++;
    travada = true;
    aviso = { tom: 'good', texto: `Acertou! +1 para ${equipes[vez].nome}. ${ex.explain ?? ''}` };
    tela();
  }

  function pular() {
    if (travada) return;
    travada = true;
    aviso = { tom: 'warm', texto: `Ninguém pontuou. ${ex.explain ?? ''}` };
    tela();
  }

  function errou() {
    if (travada) return;
    erros++;
    if (erros >= equipes.length) return pular();
    vez = (vez + 1) % equipes.length;
    aviso = { tom: 'warm', texto: `Passou a vez para ${equipes[vez].nome}. A pergunta continua.` };
    tela();
  }

  function zerar() {
    if (!window.confirm('Zerar o placar de todas as equipes?')) return;
    equipes.forEach(e => { e.pontos = 0; });
    tela();
  }

  function tela() {
    if (!equipes.length) return preparar();
    const placar = h('div', { class: 'gincana-placar', role: 'list', 'aria-label': 'Placar' }, equipes.map((e, i) => h('div', { class: `placar-equipe${i === vez ? ' da-vez' : ''}`, role: 'listitem' },
      h('span', { class: 'placar-nome' }, e.nome),
      h('strong', { class: 'placar-pts' }, String(e.pontos)),
      h('span', { class: 'placar-vez' }, i === vez && !travada ? 'Vez de responder' : ''))));

    const feedback = h('div', { class: 'feedback', 'aria-live': 'polite' });
    const say = (kind, text) => {
      foot.className = `player-foot ${kind}`;
      feedback.replaceChildren(...(text ? [icon(kind === 'good' ? 'check' : 'bulb'), h('span', {}, rich(text))] : []));
    };
    const api = {
      done: false,
      right() { say('good', 'Resposta certa! Confirme o ponto para a equipe da vez.'); },
      wrong(error) { say('warm', error ?? 'Não é essa. Tente outra resposta ou passe a vez.'); },
    };
    const botoes = [];
    let corpo;
    if (ex) {
      const { board, side } = BUILD[ex.kind](ex, api);
      const atual = equipes[vez];
      botoes.push(
        h('button', { class: 'btn plain', type: 'button', disabled: travada, onclick: errou }, icon('close'), 'Errou: passa a vez'),
        h('button', { class: 'btn', type: 'button', disabled: travada, onclick: acertou }, icon('check'), `Acertou: +1 para ${atual.nome}`),
        h('button', { class: 'btn plain', type: 'button', disabled: travada, onclick: pular }, 'Ninguém acertou'),
        h('button', { class: 'btn plain', type: 'button', disabled: !travada, onclick: () => { inicio = (inicio + 1) % equipes.length; nova(); } }, 'Próxima pergunta', icon('next')));
      corpo = h('div', { class: 'stage enter' + (board ? ' with-board' : '') },
        h('div', { class: 'teach enter' },
          h('div', { class: 'phase-row' }, h('span', { class: 'phase' }, 'Gincana', h('small', {}, `Pergunta ${numero}`))),
          h('div', { class: 'teach-row' }, h('div', { class: 'bubble plain' }, h('div', { class: 'teach-text' }, h('h2', {}, ex.title), ex.text && h('p', {}, rich(ex.text))))),
          h('div', { class: 'side' }, side)),
        board ? h('div', { class: 'task enter' }, board) : '');
    } else {
      corpo = h('div', { class: 'stage' }, h('div', { class: 'teach' }, h('p', {}, 'Não foi possível montar exercícios agora. Tente de novo.')));
    }
    const foot = h('div', { class: 'player-foot' }, h('div', { class: 'player-foot-in' }, feedback, h('div', { class: 'demo-bar' }, ...botoes)));
    say(aviso.tom, aviso.texto);

    player.replaceChildren(
      h('div', { class: 'player-top' },
        h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Sair', onclick: sair }, icon('close')),
        h('span', { class: 'cluster' },
          h('button', { class: 'btn plain small', type: 'button', onclick: zerar }, icon('repeat'), 'Zerar placar'),
          h('button', { class: 'btn plain small', type: 'button', onclick: () => { equipes = []; preparar(); } }, icon('users'), 'Trocar equipes')),
        button),
      h('div', { class: 'gincana-corpo' }, placar, corpo),
      foot);
  }

  preparar();
  return deck;
}
