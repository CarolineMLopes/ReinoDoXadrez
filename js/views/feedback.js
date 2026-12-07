// Feedback: o professor envia sugestões, dúvidas e problemas; o administrador acompanha em Administrador.
import { h, icon } from '../core/dom.js';
import { db } from '../core/supa.js';
import { openDialog, toast } from '../components/ui.js';

export const TIPOS = { problema: 'Problema', sugestao: 'Sugestão', duvida: 'Dúvida' };
export const SITUACOES = { novo: 'Novo', visto: 'Em análise', resolvido: 'Resolvido' };
const TOM = { novo: 'warn', visto: '', resolvido: 'ok' };
const data = d => new Date(d).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
export const situacaoBadge = s => h('span', { class: `badge ${TOM[s] ?? ''}` }, SITUACOES[s] ?? s);

export const feedback = {
  send: ({ tipo, mensagem }) => db.insert('feedback', [{ tipo, mensagem, pagina: location.hash || '#/', navegador: navigator.userAgent.slice(0, 300) }]),
  mine: () => db.select('feedback', { select: 'id,tipo,mensagem,situacao,criado_em', order: 'criado_em.desc', limit: 5 }),
  all: () => db.rpc('admin_list_feedback'),
  setSituacao: (id, situacao) => db.update('feedback', { id: `eq.${id}` }, { situacao }),
};

/** Janela "Enviar feedback", aberta pela barra superior. */
export function openFeedback() {
  let tipo = 'problema';
  const pagina = location.hash || '#/';
  const texto = h('textarea', { rows: 5, maxlength: 2000, required: true, placeholder: 'Conte o que aconteceu ou o que poderia melhorar. Se for um erro, diga o que você fez antes dele aparecer.' });
  const msg = h('p', { class: 'callout danger', role: 'alert', hidden: true });
  const envios = h('div', { class: 'stack sm' });
  const tipos = h('div', { class: 'segmented', role: 'group', 'aria-label': 'Tipo' }, Object.entries(TIPOS).map(([id, label]) =>
    h('button', { type: 'button', 'aria-pressed': String(id === tipo), onclick: e => {
      tipo = id;
      tipos.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
    } }, label)));

  feedback.mine().then(rows => {
    if (!rows.length) return;
    envios.replaceChildren(h('strong', { class: 'small' }, 'Seus últimos envios'),
      h('ul', { class: 'list' }, rows.map(r => h('li', { class: 'list-row' },
        h('span', { class: 'list-main' }, h('strong', {}, TIPOS[r.tipo]), h('small', {}, `${data(r.criado_em)} · ${r.mensagem.length > 70 ? `${r.mensagem.slice(0, 70)}…` : r.mensagem}`)),
        h('span', { class: 'list-acts' }, situacaoBadge(r.situacao))))));
  }, () => { /* sem a tabela ainda: o erro aparece ao enviar */ });

  openDialog(close => h('form', { class: 'dialog-body auth-form', onsubmit: async e => {
    e.preventDefault();
    const mensagem = texto.value.trim();
    if (mensagem.length < 3) { msg.hidden = false; msg.textContent = 'Escreva a sua mensagem.'; return; }
    const btn = e.submitter; btn.disabled = true; btn.textContent = 'Enviando…';
    try {
      await feedback.send({ tipo, mensagem });
      close();
      toast('Obrigado! Sua mensagem foi enviada.');
    } catch (err) {
      msg.hidden = false; msg.textContent = err.message;
      btn.disabled = false; btn.replaceChildren(icon('check'), 'Enviar');
    }
  } },
  h('h2', {}, 'Enviar feedback'),
  h('p', { class: 'muted small' }, 'Relate problemas, erros ou dê sugestões. A mensagem fica registrada para ser acompanhada e corrigida.'),
  tipos,
  h('label', { class: 'field' }, 'Mensagem', texto),
  h('p', { class: 'muted small' }, `Página: ${pagina}. A página e o navegador vão junto para ajudar a encontrar o problema.`),
  msg,
  h('div', { class: 'dialog-actions' },
    h('button', { class: 'btn plain small', type: 'button', onclick: close }, 'Cancelar'),
    h('button', { class: 'btn small', type: 'submit' }, icon('check'), 'Enviar')),
  envios));
}

/** Painel do administrador com tudo o que foi enviado. */
export function feedbackPanel(table) {
  const body = h('div', {}, h('p', { class: 'muted', role: 'status' }, h('span', { class: 'spinner' }), ' Carregando…'));
  const sub = h('p', {}, 'Mensagens enviadas pelos professores no botão Feedback da barra superior.');
  const carregar = () => feedback.all().then(rows => {
    const novos = rows.filter(r => r.situacao === 'novo').length;
    sub.textContent = rows.length ? `${rows.length} mensage${rows.length > 1 ? 'ns' : 'm'}${novos ? `, ${novos} nova${novos > 1 ? 's' : ''}` : ''}. Mude a situação conforme for resolvendo.` : 'Mensagens enviadas pelos professores no botão Feedback da barra superior.';
    body.replaceChildren(rows.length ? table(['Data', 'Quem', 'Tipo', 'Mensagem', 'Página', 'Situação'], rows.map(r => {
      const sel = h('select', { 'aria-label': 'Situação', onchange: async e => {
        sel.disabled = true;
        try { await feedback.setSituacao(r.id, e.target.value); toast('Situação atualizada.'); carregar(); } catch (err) { toast(err.message); sel.disabled = false; }
      } }, Object.entries(SITUACOES).map(([v, l]) => h('option', { value: v, selected: v === r.situacao }, l)));
      return [data(r.criado_em), r.user_name ?? '—', TIPOS[r.tipo] ?? r.tipo, h('span', { class: 'fb-msg' }, r.mensagem), h('code', { class: 'small' }, r.pagina ?? ''), sel];
    })) : h('div', { class: 'callout plain' }, h('p', {}, 'Nenhuma mensagem ainda.')));
  }, e => body.replaceChildren(h('div', { class: 'callout danger' }, h('p', {}, e.message))));
  carregar();
  return h('section', { class: 'panel' }, h('div', { class: 'section-head' }, h('h2', {}, 'Feedback e problemas'), sub), body);
}
