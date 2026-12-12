// Ferramentas de leitura longa, usadas na Apostila e nas bibliotecas de lições (Aprenda a ensinar):
// glossário ao passar o mouse, "Ouvir" com a voz do navegador e o texto normalizado para a busca.
import { h, icon } from '../core/dom.js';

/** Termos do xadrez e da sala de aula, com uma explicação curta. */
export const GLOSSARIO = {
  'en passant': 'Captura especial do peão: logo depois que o peão adversário avança duas casas e para ao lado do seu, você o captura como se ele tivesse andado uma.',
  roque: 'Lance do rei com a torre: o rei anda duas casas em direção à torre, e a torre passa para o outro lado dele.',
  afogamento: 'Empate: o lado que tem a vez não está em xeque e não tem nenhum lance legal.',
  cravada: 'Uma peça não pode (ou não deve) sair do lugar porque deixaria uma peça mais valiosa atacada atrás dela.',
  garfo: 'Uma peça ataca duas peças adversárias ao mesmo tempo.',
  espeto: 'Ataque a uma peça valiosa; quando ela sai, a peça que estava atrás é capturada.',
  oposição: 'Os dois reis frente a frente, com uma casa entre eles.',
  'Guerra dos Peões': 'O jogo que acompanha o curso: os 8 peões de cada lado e só a peça recém-ensinada. Vence quem capturar mais peões.',
  súmula: 'A folha em que os jogadores anotam os lances da partida.',
  FIDE: 'Federação Internacional de Xadrez. Publica as Leis do Xadrez, usadas nos torneios oficiais.',
  chaturanga: 'Jogo indiano, de por volta do século VI, que deu origem ao xadrez.',
  'lances candidatos': 'Os dois ou três lances possíveis que o jogador compara antes de escolher.',
  Buchholz: 'Critério de desempate: a soma dos pontos dos adversários que o jogador enfrentou.',
  suíço: 'Sistema de torneio com número fixo de rodadas, em que se enfrentam jogadores com pontos parecidos, sem repetir adversário.',
  promoção: 'Quando o peão chega à última fileira, ele vira dama, torre, bispo ou cavalo, no mesmo lance.',
};

/** Texto sem marcação (**negrito**, *itálico*, [link](#/rota)). */
export const limpo = t => String(t ?? '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\*+/g, '');
/** Texto sem marcação, em minúsculas e sem acentos: para comparar na busca. */
export const normal = t => limpo(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

const EXCLUIR = 'a, button, .gloss, .practice, .learn-regras .regra-selo, h2, h3, h4, select, textarea, summary, .diagram, .apo-sumario';

/** O primeiro uso de cada termo, dentro de raiz, ganha uma explicação ao passar o mouse ou focar. */
export function aplicarGlossario(raiz, prefixo, termos = GLOSSARIO) {
  const lista = Object.entries(termos);
  if (!raiz || !lista.length) return;
  const usados = new Set();
  let n = 0;
  const re = new RegExp(`(^|[^\\p{L}])(${lista.map(([t]) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\p{L}])`, 'iu');
  const walker = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, {
    acceptNode: no => (no.parentElement.closest(EXCLUIR) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  const nos = [];
  for (let no = walker.nextNode(); no; no = walker.nextNode()) nos.push(no);
  for (const no of nos) {
    const m = re.exec(no.nodeValue);
    if (!m) continue;
    const termo = lista.find(([t]) => t.toLowerCase() === m[2].toLowerCase());
    if (!termo || usados.has(termo[0])) continue;
    usados.add(termo[0]);
    const resto = no.splitText(m.index + m[1].length);
    resto.nodeValue = resto.nodeValue.slice(m[2].length);
    const id = `gloss-${prefixo}-${n++}`;
    const tip = h('span', { class: 'gloss-tip', role: 'tooltip', id }, termo[1]);
    const ajustar = () => requestAnimationFrame(() => {
      tip.style.removeProperty('--dx');
      const r = tip.getBoundingClientRect(), largura = document.documentElement.clientWidth;
      const dx = r.right > largura - 8 ? largura - 8 - r.right : r.left < 8 ? 8 - r.left : 0;
      if (dx) tip.style.setProperty('--dx', `${Math.round(dx)}px`);
    });
    no.after(h('span', { class: 'gloss', tabindex: '0', 'aria-describedby': id, onmouseenter: ajustar, onfocus: ajustar }, m[2], tip));
  }
}

// ---------- ouvir (voz do navegador, em português) ----------
const temVoz = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
let falando = null;
const calar = () => { if (temVoz) speechSynthesis.cancel(); falando?.setAttribute('aria-pressed', 'false'); falando = null; };
window.addEventListener('hashchange', calar);

/** Botão "Ouvir": lê o título e os textos de sec que casam com o seletor. Sem voz no navegador, não aparece. */
export function botaoOuvir(sec, { titulo, seletor }) {
  if (!temVoz) return null;
  const bt = h('button', { class: 'tool learn-ouvir', type: 'button', 'aria-pressed': 'false' }, icon('sound'), 'Ouvir');
  bt.addEventListener('click', () => {
    const era = falando === bt;
    calar();
    if (era) return;
    const texto = [...sec.querySelectorAll(seletor)].filter(e => !e.closest('.practice, details, .gloss-tip'))
      .map(e => [...e.childNodes].map(n => (n.nodeType === 3 ? n.nodeValue : n.classList?.contains('gloss') ? n.firstChild.nodeValue : n.textContent)).join('').trim())
      .filter(Boolean).join('. ');
    const fala = new SpeechSynthesisUtterance(`${typeof titulo === 'function' ? titulo() : titulo}. ${texto}`);
    fala.lang = 'pt-BR';
    const voz = speechSynthesis.getVoices().find(v => v.lang?.toLowerCase().startsWith('pt-br'));
    if (voz) fala.voice = voz;
    fala.onend = () => { if (falando === bt) calar(); };
    speechSynthesis.speak(fala);
    falando = bt; bt.setAttribute('aria-pressed', 'true');
  });
  return bt;
}

/**
 * Marca como lido cada elemento que passou inteiro pela tela (o fim dele subiu além da margem)
 * depois de ficar visível por pelo menos `minimo` ms no total: pular pelo sumário não conta como leitura.
 */
export function observarLeitura(elementos, aoLer, { margem = 120, minimo = 3000 } = {}) {
  if (!('IntersectionObserver' in window)) return;
  const tempo = new Map();
  const io = new IntersectionObserver(es => es.forEach(e => {
    const t = tempo.get(e.target) ?? { desde: null, total: 0 };
    const agora = performance.now();
    if (e.isIntersecting) t.desde ??= agora;
    else {
      if (t.desde !== null) { t.total += agora - t.desde; t.desde = null; }
      if (e.boundingClientRect.top <= 0 && t.total >= minimo) { io.unobserve(e.target); aoLer(e.target); }
    }
    tempo.set(e.target, t);
  }), { rootMargin: `-${margem}px 0px 0px 0px` });
  elementos.forEach(el => io.observe(el));
}
