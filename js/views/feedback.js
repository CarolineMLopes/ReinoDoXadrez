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

const ICONE = { problema: 'flag', sugestao: 'bulb', duvida: 'chat' };
const PLURAL = { problema: 'Problemas', sugestao: 'Sugestões', duvida: 'Dúvidas' };
const sem = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Quantas mensagens novas esperam o administrador (para o número na aba Feedback). */
let novasCache = null; // { n, em } — o cabeçalho é refeito a cada página; consulta no máximo 1 vez por minuto
export const contarNovas = () => (novasCache && Date.now() - novasCache.em < 60000 ? Promise.resolve(novasCache.n)
  : feedback.all().then(rows => (novasCache = { n: rows.filter(r => r.situacao === 'novo').length, em: Date.now() }).n));
/** Atualiza o número da aba Feedback no menu, sem recarregar a página. */
function mostrarNovas(n) {
  novasCache = { n, em: Date.now() };
  document.querySelectorAll('.nav-count').forEach(b => { b.hidden = !n; b.textContent = n > 99 ? '99+' : String(n); b.setAttribute('aria-label', `${n} nova${n > 1 ? 's' : ''}`); });
}

/**
 * Aba Feedback do administrador: problemas, sugestões e dúvidas enviados pelos professores.
 * "Resolvido" tira a mensagem da lista (fica em "Resolvidas", de onde pode ser reaberta);
 * nas dúvidas, "Responder" abre um e-mail para a conta que perguntou.
 */
export function feedbackView({ isAdmin = true } = {}) {
  if (!isAdmin) {
    return h('div', { class: 'wrap enter stack' }, h('div', { class: 'callout plain' }, h('p', {}, 'Esta página é só do administrador. Para mandar uma sugestão, dúvida ou problema, use o botão Feedback no alto da página.')));
  }
  let ver = 'abertas';
  let tipo = 'todos';
  let busca = '';
  let linhas = [];

  const sub = h('p', {}, 'Problemas, sugestões e dúvidas enviados pelos professores no botão Feedback.');
  const resumo = h('div', { class: 'stats fb-resumo' });
  const situacoes = h('div', { class: 'segmented', role: 'group', 'aria-label': 'Situação' });
  const tipos = h('div', { class: 'segmented fb-tipos', role: 'group', 'aria-label': 'Tipo' });
  const campo = h('input', { type: 'search', placeholder: 'Nome ou palavra', autocomplete: 'off', oninput: e => { busca = e.target.value; desenhar(); } });
  const lista = h('div', { class: 'fb-cards', 'aria-live': 'polite' }, h('p', { class: 'muted', role: 'status' }, h('span', { class: 'spinner' }), ' Carregando…'));

  const mudar = async (r, situacao, btn, card) => {
    btn.disabled = true;
    try {
      await feedback.setSituacao(r.id, situacao);
      r.situacao = situacao;
      toast(situacao === 'resolvido' ? 'Marcado como resolvido.' : 'Mensagem reaberta.');
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { card.classList.add('fb-saindo'); setTimeout(desenhar, 260); } else desenhar();
    } catch (err) { toast(err.message); btn.disabled = false; }
  };

  const cartao = r => {
    const card = h('article', { class: `fb-card fb-${r.tipo}${r.situacao === 'novo' ? ' fb-novo' : ''}` });
    const acoes = h('div', { class: 'fb-acoes' });
    if (r.situacao === 'resolvido') {
      const b = h('button', { class: 'btn plain small', type: 'button', onclick: () => mudar(r, 'novo', b, card) }, icon('undo'), 'Reabrir');
      acoes.append(b);
    } else {
      if (r.tipo === 'duvida') {
        acoes.append(r.email
          ? h('a', { class: 'btn small', href: respostaMailto(r), title: `Responder para ${r.email}`, onclick: () => {
              if (r.situacao === 'novo') feedback.setSituacao(r.id, 'visto').then(() => { r.situacao = 'visto'; desenhar(); }, () => {});
            } }, icon('mail'), 'Responder')
          : h('small', { class: 'muted', title: 'Rode o supabase/09-feedback-email.sql para ver o e-mail das contas' }, 'E-mail indisponível'));
      }
      const ok = h('button', { class: 'btn plain small', type: 'button', onclick: () => mudar(r, 'resolvido', ok, card) }, icon('check'), 'Resolvido');
      acoes.append(ok);
    }
    card.append(
      h('header', { class: 'fb-card-top' },
        h('span', { class: 'fb-chip' }, icon(ICONE[r.tipo] ?? 'chat'), TIPOS[r.tipo] ?? r.tipo),
        situacaoBadge(r.situacao),
        h('time', { class: 'muted small', datetime: r.criado_em }, data(r.criado_em))),
      h('p', { class: 'fb-texto' }, r.mensagem),
      h('footer', { class: 'fb-card-pe' },
        h('span', { class: 'fb-quem' }, h('strong', {}, r.user_name ?? '—'),
          r.email && h('small', { class: 'muted' }, r.email),
          r.pagina && h('small', { class: 'muted' }, 'Enviado em ', h('code', {}, r.pagina))),
        acoes));
    return card;
  };

  const desenhar = () => {
    const abertas = linhas.filter(r => r.situacao !== 'resolvido');
    const resolvidas = linhas.filter(r => r.situacao === 'resolvido');
    const novas = abertas.filter(r => r.situacao === 'novo').length;
    mostrarNovas(novas);
    sub.textContent = !linhas.length ? 'Ainda não chegou nenhuma mensagem dos professores.'
      : abertas.length ? `${abertas.length} em aberto${novas ? `, ${novas} nova${novas > 1 ? 's' : ''}` : ''}. Marque "Resolvido" para tirar da lista.`
      : 'Tudo resolvido. As mensagens novas aparecem aqui.';

    // resumo: cada número é um atalho para filtrar (conta só as mensagens em aberto)
    const conta = t => abertas.filter(r => t === 'todos' || r.tipo === t).length;
    resumo.replaceChildren(...[['todos', 'Em aberto', 'chat'], ['problema', 'Problemas', 'flag'], ['sugestao', 'Sugestões', 'bulb'], ['duvida', 'Dúvidas', 'chat']].map(([id, label, ic]) =>
      h('button', { class: 'stat fb-stat', type: 'button', 'aria-pressed': String(ver === 'abertas' && tipo === id), onclick: () => { ver = 'abertas'; tipo = id; desenhar(); } },
        h('strong', {}, String(conta(id))), h('span', {}, icon(ic), label))));

    situacoes.replaceChildren(...[['abertas', `Em aberto (${abertas.length})`], ['resolvidas', `Resolvidas (${resolvidas.length})`]].map(([id, label]) =>
      h('button', { type: 'button', 'aria-pressed': String(id === ver), onclick: () => { ver = id; desenhar(); } }, label)));
    tipos.replaceChildren(...[['todos', 'Todos'], ...Object.keys(TIPOS).map(t => [t, PLURAL[t]])].map(([id, label]) =>
      h('button', { type: 'button', 'aria-pressed': String(id === tipo), onclick: () => { tipo = id; desenhar(); } }, label)));

    const q = sem(busca.trim());
    const vistas = (ver === 'abertas' ? abertas : resolvidas)
      .filter(r => tipo === 'todos' || r.tipo === tipo)
      .filter(r => !q || sem(`${r.user_name ?? ''} ${r.email ?? ''} ${r.mensagem}`).includes(q))
      // em aberto: as novas primeiro; dentro de cada grupo, as mais recentes primeiro
      .sort((a, b) => (ver === 'abertas' ? (a.situacao === 'novo' ? 0 : 1) - (b.situacao === 'novo' ? 0 : 1) : 0) || (b.criado_em > a.criado_em ? 1 : -1));
    lista.replaceChildren(...(vistas.length ? vistas.map(cartao) : [h('div', { class: 'callout plain' }, h('p', {},
      q || tipo !== 'todos' ? 'Nenhuma mensagem com esse filtro.' : ver === 'abertas' ? 'Nenhuma mensagem em aberto.' : 'Nenhuma mensagem resolvida ainda.'))]));
  };

  const carregar = () => feedback.all().then(rows => { linhas = rows; desenhar(); },
    e => lista.replaceChildren(h('div', { class: 'callout danger' }, h('p', {}, e.message))));
  carregar();

  return h('div', { class: 'wrap enter stack fb-page' },
    h('div', { class: 'page-header' },
      h('div', {}, h('h1', {}, 'Feedback'), sub),
      h('button', { class: 'btn plain small', type: 'button', onclick: () => { lista.replaceChildren(h('p', { class: 'muted', role: 'status' }, h('span', { class: 'spinner' }), ' Carregando…')); carregar(); } }, icon('repeat'), 'Atualizar')),
    resumo,
    h('section', { class: 'panel' },
      h('div', { class: 'fb-filtros' }, situacoes, tipos, h('label', { class: 'field field-inline' }, 'Buscar', campo)),
      lista));
}
