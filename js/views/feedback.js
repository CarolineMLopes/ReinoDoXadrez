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

/** E-mail de resposta a uma dúvida, aberto no programa de e-mail da professora, já com a dúvida citada. */
const respostaMailto = r => {
  const assunto = 'Re: sua dúvida no Reino do Xadrez';
  const corpo = `Olá${r.user_name ? `, ${r.user_name}` : ''}!\n\n\n\n---\nSua dúvida, enviada em ${data(r.criado_em)}:\n${r.mensagem}`;
  return `mailto:${r.email}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;
};

/**
 * Painel do administrador com tudo o que foi enviado.
 * "Resolvido" tira a mensagem da lista (fica guardada em "Resolvidas", de onde pode ser reaberta);
 * nas dúvidas, "Responder" abre um e-mail para a conta que perguntou.
 */
export function feedbackPanel(table) {
  let ver = 'abertas';
  let linhas = [];
  const body = h('div', { class: 'fb-lista' }, h('p', { class: 'muted', role: 'status' }, h('span', { class: 'spinner' }), ' Carregando…'));
  const sub = h('p', {}, 'Mensagens enviadas pelos professores no botão Feedback da barra superior.');
  const filtro = h('div', { class: 'segmented', role: 'group', 'aria-label': 'Mostrar' });

  const mudar = async (r, situacao, btn, linha) => {
    btn.disabled = true;
    try {
      await feedback.setSituacao(r.id, situacao);
      r.situacao = situacao;
      toast(situacao === 'resolvido' ? 'Marcado como resolvido.' : 'Mensagem reaberta.');
      const tr = linha?.closest('tr');
      if (tr && !matchMedia('(prefers-reduced-motion: reduce)').matches) { tr.classList.add('fb-saindo'); setTimeout(desenhar, 260); } else desenhar();
    } catch (err) { toast(err.message); btn.disabled = false; }
  };

  const acoes = r => {
    const box = h('span', { class: 'fb-acoes' });
    if (r.situacao === 'resolvido') {
      const b = h('button', { class: 'btn plain small', type: 'button', onclick: () => mudar(r, 'novo', b, box) }, 'Reabrir');
      box.append(b);
      return box;
    }
    if (r.tipo === 'duvida') {
      box.append(r.email
        ? h('a', { class: 'btn small', href: respostaMailto(r), title: `Responder para ${r.email}`, onclick: () => {
            if (r.situacao === 'novo') feedback.setSituacao(r.id, 'visto').then(() => { r.situacao = 'visto'; desenhar(); }, () => {});
          } }, icon('mail'), 'Responder')
        : h('small', { class: 'muted' }, 'Sem e-mail'));
    }
    const ok = h('button', { class: 'btn plain small', type: 'button', onclick: () => mudar(r, 'resolvido', ok, box) }, icon('check'), 'Resolvido');
    box.append(ok);
    return box;
  };

  const desenhar = () => {
    const abertas = linhas.filter(r => r.situacao !== 'resolvido');
    const resolvidas = linhas.filter(r => r.situacao === 'resolvido');
    const novos = abertas.filter(r => r.situacao === 'novo').length;
    sub.textContent = abertas.length
      ? `${abertas.length} mensage${abertas.length > 1 ? 'ns' : 'm'} em aberto${novos ? `, ${novos} nova${novos > 1 ? 's' : ''}` : ''}. Marque "Resolvido" para tirar da lista.`
      : 'Nada em aberto. As mensagens novas aparecem aqui.';
    filtro.replaceChildren(...[['abertas', `Em aberto (${abertas.length})`], ['resolvidas', `Resolvidas (${resolvidas.length})`]].map(([id, label]) =>
      h('button', { type: 'button', 'aria-pressed': String(id === ver), onclick: () => { ver = id; desenhar(); } }, label)));
    const lista = ver === 'abertas' ? abertas : resolvidas;
    body.replaceChildren(lista.length
      ? table(['Quem', 'Mensagem', 'Situação', 'Ações'], lista.map(r => [
          h('span', { class: 'fb-quem' }, h('strong', {}, r.user_name ?? '—'), h('small', { class: 'muted' }, data(r.criado_em))),
          h('span', { class: 'fb-msg' }, h('small', { class: 'fb-tipo' }, TIPOS[r.tipo] ?? r.tipo), r.mensagem,
            r.pagina && h('small', { class: 'muted' }, 'Página: ', h('code', {}, r.pagina))),
          situacaoBadge(r.situacao), acoes(r)]))
      : h('div', { class: 'callout plain' }, h('p', {}, ver === 'abertas' ? 'Nenhuma mensagem em aberto.' : 'Nenhuma mensagem resolvida ainda.')));
  };

  feedback.all().then(rows => { linhas = rows; desenhar(); },
    e => body.replaceChildren(h('div', { class: 'callout danger' }, h('p', {}, e.message))));
  return h('section', { class: 'panel' }, h('div', { class: 'section-head' }, h('h2', {}, 'Feedback e problemas'), sub), filtro, body);
}
