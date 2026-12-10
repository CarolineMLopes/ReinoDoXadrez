// Relógio de xadrez de verdade, para o professor usar na mesa principal (aba Tabuleiro):
// tempo pré-definido (5, 10 ou 15 min) ou personalizado, botão de cada jogador, pausa e inversão de lados.
// O mostrador é o mesmo desenho do relógio da apostila (js/components/relogio.js).
import { h } from '../core/dom.js';
import { aparelho } from './relogio.js';

const PREDEFINIDOS = [5, 10, 15];
const NOME = { w: 'Brancas', b: 'Pretas' };
const outra = cor => (cor === 'w' ? 'b' : 'w');
const fmt = seg => {
  const s = Math.max(0, Math.ceil(seg));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

export function relogioVivo() {
  let minutos = 10;
  let tempo = { w: minutos * 60, b: minutos * 60 };
  let ativo = null;       // lado cujo tempo está correndo
  let pausado = false;
  let zerou = null;       // lado que ficou sem tempo
  let invertido = false;  // troca a ordem dos mostradores
  let marca = performance.now();
  let timer = null;

  const area = h('div', { class: 'stack sm', 'aria-live': 'polite' });
  const seletor = h('div', { class: 'segmented', role: 'group', 'aria-label': 'Tempo de cada jogador' });
  const personalizado = h('input', { type: 'number', min: '1', max: '180', value: '20', 'aria-label': 'Minutos por jogador', style: 'width:6rem' });

  // desconta do lado que corre o tempo passado desde a última contagem
  const atualizar = () => {
    const agora = performance.now();
    if (ativo && !pausado) tempo[ativo] = Math.max(0, tempo[ativo] - (agora - marca) / 1000);
    marca = agora;
  };
  const parar = () => { if (timer) { clearInterval(timer); timer = null; } };
  // a contagem só roda com um lado ativo, sem pausa e sem tempo esgotado
  const sincronizar = () => {
    if (ativo && !pausado && !zerou) { if (!timer) timer = setInterval(tick, 200); } else parar();
  };
  const tick = () => {
    if (!area.isConnected) { parar(); return; } // a página foi trocada: para o relógio
    atualizar();
    if (ativo && tempo[ativo] <= 0) { zerou = ativo; ativo = null; }
    sincronizar();
    desenhar();
  };

  // o lado aperta o próprio relógio quando termina a jogada: passa a vez ao outro
  const apertar = cor => {
    if (zerou || pausado) return;
    if (ativo && ativo !== cor) return; // só quem está jogando aperta
    atualizar();
    ativo = outra(cor);
    sincronizar();
    desenhar();
  };
  const pausar = () => {
    if (zerou || !ativo) return;
    atualizar();
    pausado = !pausado;
    sincronizar();
    desenhar();
  };
  const recomecar = min => {
    parar();
    minutos = min;
    tempo = { w: min * 60, b: min * 60 };
    ativo = null; pausado = false; zerou = null;
    marca = performance.now();
    desenhar();
  };
  const usarPersonalizado = e => {
    e.preventDefault();
    const n = Math.round(Number(personalizado.value));
    if (!(n >= 1 && n <= 180)) return;
    recomecar(n);
  };

  const pintarSeletor = () => {
    const opcoes = [...PREDEFINIDOS, 'outro'];
    seletor.replaceChildren(...opcoes.map(v => h('button', {
      type: 'button',
      'aria-pressed': String(v === 'outro' ? !PREDEFINIDOS.includes(minutos) : v === minutos),
      onclick: () => {
        if (v === 'outro') { personalizado.focus(); return; }
        recomecar(v);
        pintarSeletor();
      },
    }, v === 'outro' ? 'Outro' : `${v} min`)));
  };

  const desenhar = () => {
    const el = aparelho({ w: fmt(tempo.w), b: fmt(tempo.b), ativo: pausado ? null : ativo, zerou });
    if (invertido) el.prepend(el.lastElementChild);
    const ordem = invertido ? ['b', 'w'] : ['w', 'b'];
    const botoes = h('div', { class: 'cluster' }, ordem.map(cor => h('button', {
      type: 'button',
      class: 'btn petrol',
      onclick: () => apertar(cor),
    }, `${NOME[cor]} jogaram`)));
    const estado = zerou ? `Tempo esgotado: ${NOME[outra(zerou)]} venceram pelo tempo.`
      : pausado ? 'Pausado. Toque em Continuar para voltar.'
      : !ativo ? 'Aperte o relógio de quem começa (brancas) para iniciar.'
      : `Vez de: ${NOME[ativo]}.`;
    const controles = h('div', { class: 'cluster' },
      h('button', { type: 'button', class: 'btn small', onclick: pausar, disabled: zerou || !ativo ? true : null }, pausado ? 'Continuar' : 'Pausar'),
      h('button', { type: 'button', class: 'btn small', onclick: () => { invertido = !invertido; desenhar(); } }, 'Inverter lados'),
      h('button', { type: 'button', class: 'btn small', onclick: () => recomecar(minutos) }, 'Recomeçar'));
    area.replaceChildren(el, botoes, h('p', { class: 'muted small' }, estado), controles);
  };

  pintarSeletor();
  desenhar();
  return h('div', { class: 'stack sm' },
    h('p', { class: 'muted small' }, 'Cada jogador aperta o próprio relógio ao terminar a jogada.'),
    seletor,
    h('form', { class: 'cluster', onsubmit: usarPersonalizado }, personalizado, h('button', { type: 'submit', class: 'btn small' }, 'Usar minutos')),
    area);
}
