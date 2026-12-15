// Feedback: o professor envia sugestões, dúvidas e problemas; o administrador atende na central (feedback-central.js).
import { h, icon } from '../core/dom.js';
import { db } from '../core/supa.js';
import { openDialog, toast } from '../components/ui.js';

export const TIPOS = { problema: 'Problema', sugestao: 'Sugestão', duvida: 'Dúvida' };
export const SITUACOES = { novo: 'Novo', visto: 'Em análise', aprovado: 'Aprovada', resolvido: 'Resolvido' };
const TOM = { novo: 'warn', visto: '', aprovado: 'ok', resolvido: 'ok' };
const data = d => new Date(d).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
export const situacaoBadge = s => h('span', { class: `badge ${TOM[s] ?? ''}` }, SITUACOES[s] ?? s);

export const feedback = {
  send: ({ tipo, mensagem }) => db.insert('feedback', [{ tipo, mensagem, pagina: location.hash || '#/', navegador: navigator.userAgent.slice(0, 300) }]),
  mine: () => db.select('feedback', { select: 'id,tipo,mensagem,situacao,criado_em', order: 'criado_em.desc', limit: 5 }),
  all: () => db.rpc('admin_list_feedback'),
  setSituacao: (id, situacao) => db.update('feedback', { id: `eq.${id}` }, { situacao }),
  /** O administrador muda situação, prioridade ou a nota interna. */
  atualizar: (id, campos) => db.update('feedback', { id: `eq.${id}` }, campos),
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

let novasCache = null; // { n, em } — o cabeçalho é refeito a cada página; consulta no máximo 1 vez por minuto
export const contarNovas = () => (novasCache && Date.now() - novasCache.em < 60000 ? Promise.resolve(novasCache.n)
  : feedback.all().then(rows => (novasCache = { n: rows.filter(r => r.situacao === 'novo').length, em: Date.now() }).n));
/** Atualiza o número da aba Feedback no menu, sem recarregar a página. */
export function mostrarNovas(n) {
  novasCache = { n, em: Date.now() };
  const ver = feedbackConfig().contadorMenu;
  document.querySelectorAll('.nav-count').forEach(b => { b.hidden = !n || !ver; b.textContent = n > 99 ? '99+' : String(n); b.setAttribute('aria-label', `${n} nova${n > 1 ? 's' : ''}`); });
}

// ---------- configurações da central de feedback (ficam neste aparelho) ----------
const CONFIG_KEY = 'reino-xadrez-feedback-config';
export const CONFIG_PADRAO = { saudacao: 'Olá, {nome}!', assinatura: 'Um abraço,\nCaroline\nReino do Xadrez', marcarAoResponder: true, contadorMenu: true, ordem: 'recentes' };
export function feedbackConfig() {
  try { return { ...CONFIG_PADRAO, ...JSON.parse(localStorage.getItem(CONFIG_KEY) || '{}') }; } catch { return { ...CONFIG_PADRAO }; }
}
export function salvarFeedbackConfig(mudancas) {
  const c = { ...feedbackConfig(), ...mudancas };
  localStorage.setItem(CONFIG_KEY, JSON.stringify(c));
  return c;
}
