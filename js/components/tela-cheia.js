// Tela cheia do tabuleiro (Tabuleiro livre, Aberturas, Jogar contra o computador, Xeque-mate).
// O palco vai para o <body> enquanto está em tela cheia: as páginas têm animação de entrada (transform),
// que prenderia o position: fixed. "levar" são elementos da página (mensagens, botões) que entram
// na coluna ao lado do tabuleiro durante a tela cheia e voltam ao lugar ao sair.
import { h, icon } from '../core/dom.js';

/** principal: o que fica grande (o tabuleiro); lado: o que fica sempre ao lado/abaixo dele. */
export function telaCheia(principal, { lado = [], levar = [] } = {}) {
  const extra = h('div', { class: 'free-palco-extra' });
  const sair = h('button', { class: 'btn small free-sair', type: 'button', onclick: () => set(false) }, icon('close'), 'Sair da tela cheia');
  const palco = h('div', { class: 'free-palco' }, principal, h('div', { class: 'free-palco-lado' }, ...lado, extra, sair));
  const lugar = document.createComment('palco');
  const marcas = levar.map(() => document.createComment('levar'));
  let ligado = false;

  function set(on) {
    if (on === ligado) return;
    ligado = on;
    if (on) {
      palco.replaceWith(lugar);
      levar.forEach((el, i) => { el.replaceWith(marcas[i]); extra.append(el); });
      document.body.append(palco);
      palco.requestFullscreen?.().catch(() => {});
      sair.focus({ preventScroll: true });
    } else {
      levar.forEach((el, i) => (marcas[i].isConnected ? marcas[i].replaceWith(el) : el.remove()));
      if (lugar.isConnected) lugar.replaceWith(palco); else palco.remove();
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    }
    palco.classList.toggle('cheia', on);
    document.body.classList.toggle('free-cheia', on);
    // o foco volta ao botão depois que ele reaparece (fica escondido na tela cheia)
    if (!on && botao.isConnected) botao.focus({ preventScroll: true });
  }

  // mesmo estilo dos botões do tabuleiro (Desfazer, Girar), na ponta direita da barra logo abaixo dele
  const botao = h('button', { class: 'tool free-entrar', type: 'button', onclick: () => set(true) }, icon('full'), 'Tela cheia');
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && ligado) set(false); });
  // Esc fecha também quando o navegador não deu tela cheia de verdade (só a janela)
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && ligado) set(false); });
  // trocou de página com a tela cheia aberta: fecha
  window.addEventListener('hashchange', () => set(false));
  return { palco, botao, set };
}
