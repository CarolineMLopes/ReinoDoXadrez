// Provas da turma: criar (temas livres, 5 dissertativas + 5 de múltipla escolha), ver, editar e imprimir.
import { h, icon } from '../core/dom.js';
import { turmas } from '../core/turmas.js';
import { provas } from '../core/provas.js';
import { SKILLS, taughtSkills } from '../gerador/conteudos.js';
import { buildProva, provaThemes, POR_TIPO } from '../gerador/provas.js';
import { themePicker } from '../components/temas.js';
import { diagram } from '../components/diagram.js';
import { openDialog, toast } from '../components/ui.js';
import { go } from '../router.js';
import { notasPanel } from './alunos.js';
import { rodapeFolha } from '../materiais/papel.js';

const LETRAS = ['A', 'B', 'C', 'D', 'E'];
const date = d => new Date(d).toLocaleDateString('pt-BR');
const loading = text => h('p', { class: 'muted', role: 'status' }, h('span', { class: 'spinner' }), ' ', text);
const fail = text => h('div', { class: 'callout danger', role: 'alert' }, h('p', {}, text));

// ---------- lista ----------
export function provasView({ turma: id }) {
  const t = turmas.get(id);
  if (!t) return null;
  const list = h('div', {}, loading('Carregando provas…'));
  provas.list(t.id).then(rows => {
    list.replaceChildren(rows.length
      ? h('ul', { class: 'list' }, rows.map(p => h('li', { class: 'list-row' },
        h('a', { class: 'list-main', href: `#/atividades/${t.id}/provas/${p.id}` },
          h('strong', {}, p.titulo), h('small', {}, `Criada em ${date(p.criada_em)} · ${p.temas.map(s => SKILLS[s] ?? s).join(', ')}`)),
        h('span', { class: 'list-acts' }, h('a', { class: 'tool', href: `#/atividades/${t.id}/provas/${p.id}` }, icon('print'), 'Abrir')))))
      : h('div', { class: 'callout plain' }, h('p', {}, 'Nenhuma prova ainda. Crie a primeira no botão “Nova prova”.')));
  }, e => list.replaceChildren(fail(`Não foi possível carregar as provas: ${e.message}`)));
  // montada com os componentes do design system (css/ds.css)
  return h('div', { class: 'wrap enter stack' },
    h('a', { class: 'back', href: `#/atividades/${t.id}` }, icon('back'), t.name),
    h('div', { class: 'page-header' },
      h('div', {}, h('h1', {}, 'Provas'),
        h('p', {}, `Toda prova tem ${POR_TIPO * 2} questões: ${POR_TIPO} de múltipla escolha e ${POR_TIPO} dissertativas, dos temas que você escolher.`)),
      h('a', { class: 'btn', href: `#/atividades/${t.id}/provas/nova` }, icon('plus'), 'Nova prova')),
    h('section', { class: 'panel' }, h('div', { class: 'section-head' }, h('h2', {}, `Provas de ${t.name}`)), list));
}

// ---------- nova prova ----------
export function novaProvaView({ turma: id }) {
  const t = turmas.get(id);
  if (!t) return null;
  const themes = provaThemes(t.year, t.taught);
  const taught = taughtSkills(t.taught).filter(s => themes.includes(s));
  const picker = themePicker(themes, { initial: taught.length ? taught : themes, title: 'Temas da prova' });
  const titulo = h('input', { maxlength: 80, value: `Avaliação de xadrez: ${t.name}`, required: true });
  const escola = h('input', { maxlength: 80, placeholder: 'Opcional', autocomplete: 'organization' });
  const msg = h('div', { 'aria-live': 'polite' });
  const btn = h('button', { class: 'btn', type: 'submit' }, icon('check'), 'Gerar prova');
  const submit = async e => {
    e.preventDefault();
    const temas = picker.value();
    if (!temas.length) return msg.replaceChildren(fail('Escolha pelo menos um tema.'));
    if (!titulo.value.trim()) return msg.replaceChildren(fail('Dê um título à prova.'));
    btn.disabled = true; btn.textContent = 'Gerando…';
    msg.replaceChildren(loading('Montando as questões…'));
    await new Promise(r => setTimeout(r, 30)); // deixa a mensagem aparecer
    const r = buildProva(t.year, temas, Date.now(), t.taught);
    if (!r.ok) {
      btn.disabled = false; btn.replaceChildren(icon('check'), 'Gerar prova');
      const n = (k, um, varios) => (k === 1 ? `1 ${um}` : `${k} ${varios}`);
      const falta = [r.faltam.multipla && n(r.faltam.multipla, 'questão de múltipla escolha', 'questões de múltipla escolha'), r.faltam.dissertativa && n(r.faltam.dissertativa, 'questão dissertativa', 'questões dissertativas')].filter(Boolean).join(' e ');
      return msg.replaceChildren(h('div', { class: 'callout tip' },
        h('p', {}, `Não há questões suficientes nos temas escolhidos: falta(m) ${falta}. Marque mais temas e tente de novo.`),
        h('p', { class: 'small' }, `Questões encontradas por tema: ${Object.entries(r.porTema).map(([n, c]) => `${n} (${c})`).join(', ')}.`)));
    }
    try {
      const pid = await provas.create(t.id, { titulo: titulo.value.trim(), escola: escola.value.trim(), temas, questoes: r.questoes });
      toast('Prova criada. Confira e, se quiser, edite antes de imprimir.');
      go(`atividades/${t.id}/provas/${pid}`);
    } catch (err) {
      btn.disabled = false; btn.replaceChildren(icon('check'), 'Gerar prova');
      msg.replaceChildren(fail(`Não foi possível salvar a prova: ${err.message}`));
    }
  };
  return h('div', { class: 'wrap enter stack' },
    h('a', { class: 'back', href: `#/atividades/${t.id}/provas` }, icon('back'), 'Provas'),
    h('div', { class: 'page-header' }, h('div', {}, h('h1', {}, 'Nova prova'),
      h('p', {}, `Escolha os temas. A prova terá ${POR_TIPO} questões de múltipla escolha e ${POR_TIPO} dissertativas, distribuídas entre eles e sem repetição. Vêm marcados os temas das aulas dadas.`))),
    h('form', { class: 'panel', onsubmit: submit },
      h('div', { class: 'grid-auto', style: '--min: 260px; --gap: var(--sp-3) var(--sp-4)' }, h('label', { class: 'field' }, 'Título', titulo), h('label', { class: 'field' }, 'Escola', escola)),
      picker.el, msg, h('div', { class: 'cluster end' }, btn)));
}

// ---------- ver, editar e imprimir ----------
const drawing = q => q.fen && diagram(q.fen, {
  star: q.desenho?.marks?.target ?? [], ring: [...(q.desenho?.marks?.ring ?? []), ...(q.desenho?.marks?.good ?? [])], shade: q.desenho?.marks?.hl ?? [],
  arrows: q.desenho?.arrows ?? [], labels: q.desenho?.labels ?? {}, flip: Boolean(q.desenho?.flip), plain: Boolean(q.desenho?.plain),
});

function studentSheet(p, t) {
  return h('section', { class: 'paper', 'data-part': 'ficha' },
    h('h2', {}, p.titulo),
    h('p', { class: 'pv-sub' }, [p.escola, t.name].filter(Boolean).join(' · ')),
    h('div', { class: 's-name' }, h('span', {}, 'Nome:'), h('span', {}, 'Data:')),
    h('ol', { class: 'pv-list' }, p.questoes.map(q => h('li', { class: 'pv-q' },
      h('p', {}, h('b', {}, `${q.ordem}. `), q.enunciado),
      drawing(q),
      q.tipo === 'multipla'
        ? h('div', { class: 's-opts' }, q.alternativas.opcoes.map((o, i) => h('span', {}, h('b', {}, `(${LETRAS[i]})`), o)))
        : h('div', { class: 'pv-lines' }, Array.from({ length: 4 }, () => h('div', { class: 's-line' })))))),
    rodapeFolha());
}
const answerKey = p => h('section', { class: 'paper', 'data-part': 'gabarito' },
  h('h2', {}, `Gabarito. ${p.titulo}`),
  h('ol', { class: 's-keys' }, p.questoes.map(q => h('li', {}, h('b', {}, `${q.ordem}. `), `${q.tipo === 'multipla' ? 'Múltipla escolha' : 'Dissertativa'} · ${SKILLS[q.tema] ?? q.tema}.`, h('strong', { class: 's-key' }, q.resposta)))),
  rodapeFolha());

export function provaEditView({ turma: id, prova: pid }) {
  const t = turmas.get(id);
  if (!t) return null;
  const root = h('div', { class: 'wrap t-sheet enter stack' }, h('a', { class: 'back no-print', href: `#/atividades/${t.id}/provas` }, icon('back'), 'Provas'), loading('Carregando a prova…'));
  provas.get(pid).then(p => {
    if (!p) { root.replaceChildren(fail('Prova não encontrada.')); return; }
    root.replaceChildren(...editor(p, t));
  }, e => root.lastChild.replaceWith(fail(`Não foi possível carregar a prova: ${e.message}`)));
  return root;
}

function editor(p, t) {
  const changed = new Set();
  const titulo = h('input', { maxlength: 80, value: p.titulo, oninput: e => { p.titulo = e.target.value; } });
  const escola = h('input', { maxlength: 80, value: p.escola ?? '', placeholder: 'Opcional', oninput: e => { p.escola = e.target.value; } });
  const printArea = h('div', { class: 'pv-print' });
  const print = part => {
    printArea.replaceChildren(studentSheet(p, t), answerKey(p));
    document.body.dataset.print = part;
    window.addEventListener('afterprint', () => { delete document.body.dataset.print; }, { once: true });
    window.print();
  };
  const saveBtn = h('button', { class: 'btn petrol', type: 'button' }, icon('check'), 'Salvar alterações');
  saveBtn.onclick = async () => {
    if (!p.titulo.trim()) return toast('Dê um título à prova.');
    const bad = p.questoes.find(q => !q.enunciado.trim() || !q.resposta.trim() || (q.tipo === 'multipla' && q.alternativas.opcoes.some(o => !o.trim())));
    if (bad) return toast(`Complete a questão ${bad.ordem}: enunciado, alternativas e resposta não podem ficar vazios.`);
    saveBtn.disabled = true; saveBtn.textContent = 'Salvando…';
    try { await provas.save(p, p.questoes.filter(q => changed.has(q.id))); changed.clear(); toast('Prova salva.'); } catch (e) { toast(`Não foi possível salvar: ${e.message}`); }
    saveBtn.disabled = false; saveBtn.replaceChildren(icon('check'), 'Salvar alterações');
  };
  const del = () => openDialog(close => h('div', { class: 'dialog-body' }, h('h2', {}, 'Apagar esta prova?'), h('p', {}, 'A prova e as 10 questões serão apagadas e não dá para recuperar.'),
    h('div', { class: 'dialog-actions' }, h('button', { class: 'btn plain small', type: 'button', onclick: close }, 'Cancelar'),
      h('button', { class: 'btn small danger', type: 'button', onclick: async () => { close(); try { await provas.remove(p.id); toast('Prova apagada.'); go(`atividades/${t.id}/provas`); } catch (e) { toast(`Não foi possível apagar: ${e.message}`); } } }, 'Apagar'))));

  const card = q => {
    const touch = () => changed.add(q.id);
    const area = (value, set, rows = 2) => { const el = h('textarea', { rows, oninput: e => { set(e.target.value); touch(); } }); el.value = value; return el; };
    return h('li', { class: 'card pv-card' },
      h('div', { class: 'pv-head' }, h('strong', {}, `Questão ${q.ordem}`), h('span', { class: `badge ${q.tipo === 'multipla' ? 'ok' : 'warn'}` }, q.tipo === 'multipla' ? 'Múltipla escolha' : 'Dissertativa'), h('span', { class: 'tag' }, SKILLS[q.tema] ?? q.tema)),
      h('div', { class: 'pv-body' },
        drawing(q),
        h('div', { class: 'pv-fields' },
          h('label', { class: 'field' }, 'Enunciado', area(q.enunciado, v => { q.enunciado = v; }, 3)),
          q.tipo === 'multipla'
            ? h('fieldset', { class: 'pv-alts' }, h('legend', {}, 'Alternativas (marque a correta)'), q.alternativas.opcoes.map((o, i) => h('label', { class: 'pv-alt' },
              h('input', { type: 'radio', name: `certa-${q.id}`, checked: q.alternativas.certa === i, onchange: () => { q.alternativas.certa = i; q.resposta = `${LETRAS[i]}) ${q.alternativas.opcoes[i]}`; touch(); } }),
              h('b', {}, LETRAS[i]),
              h('input', { type: 'text', value: o, oninput: e => { q.alternativas.opcoes[i] = e.target.value; if (q.alternativas.certa === i) q.resposta = `${LETRAS[i]}) ${e.target.value}`; touch(); } }))))
            : h('label', { class: 'field' }, 'Resposta esperada (gabarito)', area(q.resposta, v => { q.resposta = v; }, 3)))));
  };

  return [
    h('a', { class: 'back no-print', href: `#/atividades/${t.id}/provas` }, icon('back'), 'Provas'),
    h('div', { class: 'page-header no-print' }, h('div', {}, h('h1', {}, 'Prova'),
      h('p', {}, `${p.questoes.filter(q => q.tipo === 'multipla').length} de múltipla escolha e ${p.questoes.filter(q => q.tipo === 'dissertativa').length} dissertativas. Temas: ${p.temas.map(s => SKILLS[s] ?? s).join(', ')}. Edite o que quiser, salve e imprima.`))),
    h('section', { class: 'panel no-print' },
      h('div', { class: 'grid-auto', style: '--min: 260px; --gap: var(--sp-3) var(--sp-4)' }, h('label', { class: 'field' }, 'Título', titulo), h('label', { class: 'field' }, 'Escola', escola)),
      h('div', { class: 'cluster', style: '--gap: var(--sp-3)' },
        saveBtn,
        h('button', { class: 'btn', type: 'button', onclick: () => print('ficha') }, icon('print'), 'Imprimir prova'),
        h('button', { class: 'btn plain', type: 'button', onclick: () => print('gabarito') }, icon('print'), 'Imprimir gabarito'),
        h('button', { class: 'link-btn danger', type: 'button', onclick: del }, icon('close'), 'Apagar prova'))),
    notasPanel(p, t),
    h('ol', { class: 'pv-cards no-print' }, p.questoes.map(card)),
    printArea,
  ];
}
