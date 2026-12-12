// Ensaio cronometrado da aula: as etapas do plano de aula do site, com o tempo de cada uma.
// O professor escolhe a duração (30 a 60 min) e o ritmo (tempo real ou rápido, para passar a aula inteira em minutos)
// e acompanha a etapa da vez, o tempo que falta e o que fazer no começo e no fim de cada etapa.
import { h, icon } from '../core/dom.js';
import { montarPlano, DURACOES } from '../planos/montar.js';
import { inline } from './praticar.js';

const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
// em que passos da metodologia (lição "Como conduzir uma aula") cada etapa do plano entra
const PASSOS = {
  'Aquecimento': 'Começa com os passos 1 e 2: preparação e chamada',
  'Explicação': 'Passos 3 e 4: explicação e tira-dúvidas',
  'Prática em dupla': 'Passo 5: prática, com o rodízio e a mão levantada',
  'Perguntas para a turma': 'Fecha o passo 4: perguntas para a turma toda, antes de jogar',
  'Ficha': 'Opcional: prática individual, no papel, se sobrar tempo',
  'Torneio relâmpago': 'Passo 5: prática, em torneio',
  'Fechamento': 'Passos 6 e 7: organização e revisão final',
};
const passos = f => PASSOS[f.phase] ?? 'Passo 5: prática';

export function ensaioView({ aula, faixa }) {
  let min = 50, ritmo = 1, decorrido = 0, timer = null;
  const lista = h('ol', { class: 'ensaio-fases' });
  const relogio = h('strong', { class: 'ensaio-relogio', 'aria-hidden': 'true' }, '0:00');
  const agora = h('p', { class: 'ensaio-agora', role: 'status', 'aria-live': 'polite' });
  const play = h('button', { class: 'btn', type: 'button' });
  let fases = [];

  const montar = () => {
    fases = montarPlano(aula, faixa, min)?.fases ?? [];
    lista.replaceChildren(...fases.map(f => h('li', {},
      h('div', { class: 'ensaio-fase-top' }, h('strong', {}, f.opcional ? `${f.phase} (opcional)` : f.phase), h('span', {}, `${f.min} min`)),
      h('small', {}, passos(f)),
      h('i', { class: 'ensaio-barra', 'aria-hidden': 'true' }, h('b')))));
    parar(); decorrido = 0; pintar();
  };
  const atual = () => { let s = 0; for (let i = 0; i < fases.length; i++) { s += fases[i].min * 60; if (decorrido < s) return { i, falta: s - decorrido }; } return null; };
  let ultima = -1;
  function pintar() {
    const a = atual();
    const total = fases.reduce((s, f) => s + f.min * 60, 0);
    relogio.textContent = mmss(Math.max(0, total - decorrido));
    let ini = 0;
    [...lista.children].forEach((li, i) => {
      const dur = fases[i].min * 60;
      const p = Math.min(1, Math.max(0, (decorrido - ini) / dur));
      ini += dur;
      li.classList.toggle('on', a?.i === i);
      li.classList.toggle('ok', p >= 1);
      li.querySelector('.ensaio-barra b').style.width = `${Math.round(p * 100)}%`;
      if (a?.i === i) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    if (!a) { parar(); agora.replaceChildren(h('strong', {}, 'Fim da aula. '), 'Confira: sobrou tempo para a revisão final?'); ultima = -1; return; }
    if (a.i !== ultima) {
      ultima = a.i;
      const f = fases[a.i];
      agora.replaceChildren(h('strong', {}, `Agora: ${f.phase}. `), ...(f.antes ? inline(f.antes) : inline(f.text ?? '')));
    }
  }
  function parar() { clearInterval(timer); timer = null; play.replaceChildren(icon('next'), decorrido ? 'Continuar' : 'Começar o ensaio'); }
  function andar() {
    if (timer) return parar();
    if (!atual()) decorrido = 0;
    timer = setInterval(() => {
      if (!document.body.contains(lista)) return clearInterval(timer); // saiu da página
      decorrido += ritmo; pintar();
    }, 1000);
    play.replaceChildren(icon('stop'), 'Pausar');
  }
  play.addEventListener('click', andar);
  const proxima = () => { const a = atual(); if (a) { decorrido += a.falta; pintar(); } };
  const zerar = () => { parar(); decorrido = 0; ultima = -1; pintar(); };

  const escolha = (rotulo, valores, atualV, onchange) => h('label', { class: 'field ensaio-campo' }, h('span', {}, rotulo),
    h('select', { onchange: e => onchange(e.target.value) }, valores.map(([v, t]) => h('option', { value: v, selected: String(v) === String(atualV) }, t))));

  const el = h('section', { class: 'practice ensaio' },
    h('header', { class: 'practice-head' },
      h('span', { class: 'practice-ic', 'aria-hidden': 'true' }, icon('repeat')),
      h('div', {}, h('small', {}, 'Ensaio cronometrado'), h('h3', {}, 'Passe a aula com o relógio'))),
    h('div', { class: 'ensaio-corpo' },
      h('div', { class: 'ensaio-painel' },
        h('div', { class: 'ensaio-campos' },
          escolha('Duração da aula', DURACOES.map(d => [d, `${d} minutos`]), min, v => { min = Number(v); montar(); }),
          escolha('Ritmo', [[1, 'Tempo real'], [10, 'Rápido (10 vezes)'], [30, 'Bem rápido (30 vezes)']], ritmo, v => { ritmo = Number(v); })),
        h('div', { class: 'ensaio-tempo' }, h('small', {}, 'Falta para o fim da aula'), relogio),
        agora,
        h('div', { class: 'cluster' }, play,
          h('button', { class: 'btn plain', type: 'button', onclick: proxima }, icon('next'), 'Próxima etapa'),
          h('button', { class: 'btn plain', type: 'button', onclick: zerar }, icon('reset'), 'Recomeçar'))),
      lista));
  montar();
  return el;
}
