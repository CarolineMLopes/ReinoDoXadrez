// Ajustes da projeção: atalhos de teclado, tela preta, sala escura e tamanho da letra.
// As escolhas ficam guardadas neste aparelho para a próxima aula.
import { h, icon } from '../core/dom.js';

const KEY = 'reino-xadrez-projecao';
const LETRAS = [0.9, 1, 1.15, 1.3, 1.45];
const ATALHOS = [
  ['→  ou  PageDown  ou  Espaço', 'Próximo passo da demonstração; quando os passos acabam, avança a tela'],
  ['←  ou  PageUp', 'Ver de novo a demonstração; no começo dela, volta a tela'],
  ['Home  /  End', 'Primeira / última tela'],
  ['R', 'Mostrar resposta'],
  ['F', 'Tela cheia'],
  ['B  ou  .', 'Tela preta (qualquer tecla volta)'],
  ['E', 'Sala escura (fundo escuro, letra clara)'],
  ['+  /  −', 'Letra maior / menor'],
  ['?', 'Mostrar ou esconder estes atalhos'],
];

function ler() {
  try { return { letra: 1, escura: false, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return { letra: 1, escura: false }; }
}

/**
 * Liga os ajustes a um player de projeção.
 * acoes: { move(d), ir(i), revelar(), telaCheia() }. Devolve { botao, camadas } para pôr na tela.
 */
export function ajustesProjecao(player, acoes) {
  const pref = ler();
  const guardar = () => { try { localStorage.setItem(KEY, JSON.stringify(pref)); } catch { /* modo privado */ } };

  const preta = h('div', { class: 'proj-preta', hidden: true, onclick: () => { preta.hidden = true; } });
  const letraTxt = h('span', { class: 'proj-letra' });
  const escuraBtn = h('button', { class: 'btn plain small', type: 'button', 'aria-pressed': 'false', onclick: () => escura(!pref.escura) });
  const painel = h('div', { class: 'proj-painel', role: 'dialog', 'aria-label': 'Atalhos e ajustes da projeção', hidden: true },
    h('div', { class: 'proj-painel-in' },
      h('div', { class: 'proj-painel-top' },
        h('h2', {}, 'Atalhos e ajustes'),
        h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Fechar', onclick: () => abrir(false) }, icon('close'))),
      h('div', { class: 'proj-ajustes' },
        h('div', { class: 'proj-ajuste' }, h('span', {}, 'Tamanho da letra'),
          h('button', { class: 'btn plain small', type: 'button', 'aria-label': 'Letra menor', onclick: () => letra(-1) }, 'A−'),
          letraTxt,
          h('button', { class: 'btn plain small', type: 'button', 'aria-label': 'Letra maior', onclick: () => letra(1) }, 'A+')),
        h('div', { class: 'proj-ajuste' }, h('span', {}, 'Sala escura'), escuraBtn)),
      h('table', { class: 'proj-atalhos' }, h('tbody', {}, ATALHOS.map(([k, o]) => h('tr', {}, h('td', {}, h('kbd', {}, k)), h('td', {}, o))))),
      h('p', { class: 'proj-dica' }, 'Passador de slides: → mostra o próximo passo e depois avança; ← faz “Ver de novo” e depois volta. O botão de tela preta do passador também funciona.')));
  const botao = h('button', { class: 'tool', type: 'button', 'aria-label': 'Atalhos e ajustes', title: 'Atalhos e ajustes (?)', onclick: () => abrir(painel.hidden) }, icon('gear'), 'Ajustes');

  function pintar() {
    player.classList.toggle('escura', pref.escura);
    player.style.setProperty('--proj-letra', pref.letra);
    letraTxt.textContent = `${Math.round(pref.letra * 100)}%`;
    escuraBtn.setAttribute('aria-pressed', String(pref.escura));
    escuraBtn.textContent = pref.escura ? 'Ligada' : 'Desligada';
  }
  function letra(d) {
    const i = LETRAS.indexOf(pref.letra);
    pref.letra = LETRAS[Math.max(0, Math.min(LETRAS.length - 1, (i < 0 ? 1 : i) + d))];
    guardar(); pintar();
  }
  function escura(on) { pref.escura = on; guardar(); pintar(); }
  function abrir(on) { painel.hidden = !on; }

  function onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.querySelector('dialog[open]') || e.target.closest?.('select, input, textarea')) return;
    // tela preta: qualquer tecla volta (sem fazer mais nada)
    if (!preta.hidden) { e.preventDefault(); preta.hidden = true; return; }
    const k = e.key;
    if (k === 'Escape' && !painel.hidden) return abrir(false);
    const noTabuleiro = e.target.closest?.('.board');
    const emBotao = e.target.closest?.('button, a, [role="button"]');
    const acao = {
      PageDown: () => acoes.move(1),
      PageUp: () => acoes.move(-1),
      ArrowRight: !noTabuleiro && (() => acoes.move(1)),
      ArrowLeft: !noTabuleiro && (() => acoes.move(-1)),
      ' ': !emBotao && !noTabuleiro && (() => acoes.move(1)),
      Home: () => acoes.ir(0),
      End: () => acoes.ir(-1),
      r: acoes.revelar, R: acoes.revelar,
      f: acoes.telaCheia, F: acoes.telaCheia,
      b: () => { preta.hidden = false; }, B: () => { preta.hidden = false; }, '.': () => { preta.hidden = false; },
      e: () => escura(!pref.escura), E: () => escura(!pref.escura),
      '+': () => letra(1), '=': () => letra(1), '-': () => letra(-1),
      '?': () => abrir(painel.hidden), h: () => abrir(painel.hidden), H: () => abrir(painel.hidden),
    }[k];
    if (!acao) return;
    e.preventDefault();
    acao();
  }
  document.addEventListener('keydown', onKey);
  window.addEventListener('hashchange', () => document.removeEventListener('keydown', onKey), { once: true });
  pintar();
  return { botao, camadas: [painel, preta] };
}
