// Central de feedback do administrador: problemas, sugestões e dúvidas enviados pelos professores.
// Barra lateral (Visão geral, Chamados, Relatórios, Configurações), KPIs, triagem com filtros
// e gaveta lateral de detalhes para ler, responder e mudar o status sem sair da lista.
// Filtros e dados ficam guardados neste módulo: trocar de seção não perde o contexto.
import { h, icon } from '../core/dom.js';
import { toast } from '../components/ui.js';
import { go } from '../router.js';
import { conta } from '../core/conta.js';
import { feedback, TIPOS, SITUACOES, situacaoBadge, mostrarNovas, feedbackConfig, salvarFeedbackConfig, CONFIG_PADRAO } from './feedback.js';

const SECOES = [
  ['visao', '', 'home', 'Visão geral'],
  ['chamados', 'chamados', 'doc', 'Todos os chamados'],
  ['relatorios', 'relatorios', 'chart', 'Relatórios'],
  ['config', 'configuracoes', 'gear', 'Configurações'],
];
const ICONE = { problema: 'flag', sugestao: 'bulb', duvida: 'chat' };
const PLURAL = { problema: 'Problemas', sugestao: 'Sugestões', duvida: 'Dúvidas' };
// listas de pares (e não objetos): chaves numéricas como '7' mudariam a ordem
const PERIODOS = [['hoje', 'Hoje'], ['7', '7 dias'], ['30', '30 dias'], ['tudo', 'Tudo']];
const STATUS = [['abertos', 'Abertos'], ['novo', 'Novos'], ['visto', 'Em análise'], ['aprovado', 'Aprovados'], ['resolvido', 'Resolvidos'], ['todos', 'Todos']];
const DIA = 864e5;
const FALTA_SQL = 'Para usar prioridade, "Aprovada" e notas, rode o supabase/10-feedback-central.sql no Supabase.';

// ---------- estado que sobrevive à troca de seção ----------
const FILTRO_PADRAO = { busca: '', tipo: 'todos', periodo: 'tudo', status: 'abertos', criticos: false };
const estado = { linhas: null, em: 0, carregando: null, filtro: { ...FILTRO_PADRAO }, relPeriodo: '90' };

const sem = t => (t ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const dataHora = d => new Date(d).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
const aberto = r => r.situacao !== 'resolvido';
const critico = r => r.prioridade === 'critica';
const temColunas = () => !estado.linhas?.length || 'prioridade' in estado.linhas[0];

/** "agora", "há 5 min", "há 3 h", "ontem", "há 4 dias" ou a data. */
function relativo(d) {
  const ms = Date.now() - new Date(d).getTime();
  const min = Math.round(ms / 6e4);
  if (min < 1) return 'agora';
  if (min < 60) return `há ${min} min`;
  const hs = Math.round(min / 60);
  if (hs < 24) return `há ${hs} h`;
  const dias = Math.floor(ms / DIA);
  if (dias === 1) return 'ontem';
  if (dias < 7) return `há ${dias} dias`;
  return new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
}
const duracao = ms => {
  const hs = ms / 36e5;
  if (hs < 1) return `${Math.max(1, Math.round(ms / 6e4))} min`;
  if (hs < 48) return `${Math.round(hs)} h`;
  return `${Math.round(hs / 24)} dias`;
};

function carregar(forcar = false) {
  if (!forcar && estado.linhas && Date.now() - estado.em < 60000) return Promise.resolve(estado.linhas);
  estado.carregando ??= feedback.all().then(rows => {
    estado.linhas = rows.map(r => ({ prioridade: 'normal', nota: null, resolvido_em: null, ...r }));
    estado.semColunas = rows.length > 0 && !('prioridade' in rows[0]);
    estado.em = Date.now();
    mostrarNovas(estado.linhas.filter(r => r.situacao === 'novo').length);
    return estado.linhas;
  }).finally(() => { estado.carregando = null; });
  return estado.carregando;
}

// ---------- KPIs ----------
function kpis(linhas, { compacto = false } = {}) {
  const semana = r => Date.now() - new Date(r.criado_em).getTime() < 7 * DIA;
  const abertos = linhas.filter(aberto);
  const itens = [
    { id: 'abertos', rotulo: 'Abertos', ic: 'chat', lista: abertos, filtro: { status: 'abertos', tipo: 'todos', criticos: false } },
    { id: 'criticos', rotulo: 'Problemas críticos', ic: 'alert', lista: abertos.filter(r => r.tipo === 'problema' && critico(r)), filtro: { status: 'abertos', tipo: 'problema', criticos: true }, alerta: true },
    { id: 'duvidas', rotulo: 'Dúvidas pendentes', ic: 'chat', lista: abertos.filter(r => r.tipo === 'duvida'), filtro: { status: 'abertos', tipo: 'duvida', criticos: false } },
    { id: 'aprovadas', rotulo: 'Sugestões aprovadas', ic: 'bulb', lista: linhas.filter(r => r.tipo === 'sugestao' && r.situacao === 'aprovado'), filtro: { status: 'aprovado', tipo: 'sugestao', criticos: false } },
  ];
  return h('div', { class: `fbc-kpis${compacto ? ' compacto' : ''}`, role: 'list' }, itens.map((k, i) => {
    const novos = k.lista.filter(semana).length;
    return h('button', {
      class: `fbc-kpi${k.alerta && k.lista.length ? ' alerta' : ''}`, type: 'button', role: 'listitem', style: `--i: ${i}`,
      'aria-label': `${k.rotulo}: ${k.lista.length}. Ver na lista`,
      onclick: () => { Object.assign(estado.filtro, { ...k.filtro, busca: '', periodo: 'tudo' }); go('feedback/chamados'); },
    },
      h('span', { class: 'fbc-kpi-top' }, h('span', { class: 'fbc-kpi-ic' }, icon(k.ic)), h('span', { class: 'fbc-kpi-rot' }, k.rotulo)),
      h('strong', { class: 'fbc-kpi-num' }, String(k.lista.length)),
      h('span', { class: 'fbc-kpi-pe' }, novos ? `+${novos} nos últimos 7 dias` : 'Nada novo nos últimos 7 dias', h('span', { class: 'fbc-kpi-seta', 'aria-hidden': 'true' }, icon('next'))));
  }));
}

// ---------- linha da lista ----------
function linha(r, lista, { onAbrir }) {
  return h('li', {}, h('button', {
    class: `fbc-row fbc-${r.tipo}${critico(r) && aberto(r) ? ' critica' : ''}${r.situacao === 'novo' ? ' nova' : ''}`, type: 'button',
    'data-id': r.id, 'aria-haspopup': 'dialog',
    onclick: () => onAbrir(r, lista),
  },
    h('span', { class: 'fbc-row-tipo' }, icon(ICONE[r.tipo] ?? 'chat'), h('span', {}, TIPOS[r.tipo] ?? r.tipo)),
    h('span', { class: 'fbc-row-corpo' },
      h('span', { class: 'fbc-row-msg' }, critico(r) && aberto(r) && h('span', { class: 'fbc-flag' }, icon('alert'), 'Crítico'), r.mensagem),
      h('span', { class: 'fbc-row-meta' }, h('strong', {}, r.user_name ?? '—'), r.pagina && ` · ${r.pagina}`)),
    h('time', { class: 'fbc-row-data', datetime: r.criado_em, title: dataHora(r.criado_em) }, relativo(r.criado_em)),
    h('span', { class: 'fbc-row-status' }, situacaoBadge(r.situacao))));
}

// ---------- gaveta lateral de detalhes ----------
function abrirGaveta(r, lista, { aoMudar }) {
  document.querySelector('dialog.fbc-drawer')?.close();
  const origem = document.activeElement;
  const cfg = feedbackConfig();
  const dlg = h('dialog', { class: 'fbc-drawer', 'aria-labelledby': 'fbc-d-tit' });
  const fechar = () => dlg.classList.contains('saindo') || (matchMedia('(prefers-reduced-motion: reduce)').matches
    ? dlg.close() : (dlg.classList.add('saindo'), setTimeout(() => dlg.close(), 220)));

  const salvar = async (campos, ok) => {
    if (!temColunas() && ('prioridade' in campos || 'nota' in campos || campos.situacao === 'aprovado')) { toast(FALTA_SQL); return false; }
    try {
      await feedback.atualizar(r.id, campos);
      Object.assign(r, campos);
      if ('situacao' in campos) r.resolvido_em = campos.situacao === 'resolvido' ? new Date().toISOString() : null;
      mostrarNovas(estado.linhas.filter(x => x.situacao === 'novo').length);
      if (ok) toast(ok);
      aoMudar();
      return true;
    } catch (err) { toast(err.message); return false; }
  };

  const montar = () => {
    // status: segmentado; "Aprovada" só para sugestões
    const opcoes = Object.entries(SITUACOES).filter(([v]) => v !== 'aprovado' || r.tipo === 'sugestao');
    const status = h('div', { class: 'segmented fbc-status', role: 'group', 'aria-label': 'Status' }, opcoes.map(([v, l]) =>
      h('button', { type: 'button', 'aria-pressed': String(r.situacao === v), onclick: async e => {
        if (r.situacao === v) return;
        e.currentTarget.disabled = true;
        await salvar({ situacao: v }, v === 'resolvido' ? 'Marcado como resolvido.' : `Status: ${l}.`);
        montar();
      } }, l)));

    const prioridade = h('label', { class: 'switch fbc-prio' },
      h('span', {}, h('strong', {}, 'Crítico'), h('small', {}, 'Aparece em "Problemas críticos" e no topo da lista.')),
      h('input', { type: 'checkbox', checked: critico(r), onchange: async e => {
        const ok = await salvar({ prioridade: e.target.checked ? 'critica' : 'normal' }, e.target.checked ? 'Marcado como crítico.' : 'Prioridade normal.');
        if (!ok) e.target.checked = !e.target.checked;
      } }));

    // resposta: escrita aqui e enviada pelo programa de e-mail, já com saudação, assinatura e a mensagem citada
    const resposta = h('textarea', { rows: 5, maxlength: 4000, placeholder: 'Escreva a resposta. A saudação, a assinatura e a mensagem original entram sozinhas.' });
    const corpoEmail = () => {
      const nome = r.user_name ?? '';
      const saudacao = (cfg.saudacao || '').replace('{nome}', nome).trim();
      return [saudacao, resposta.value.trim(), cfg.assinatura?.trim(), `---\nSua mensagem (${TIPOS[r.tipo]?.toLowerCase() ?? 'feedback'}), enviada em ${dataHora(r.criado_em)}:\n${r.mensagem}`].filter(Boolean).join('\n\n');
    };
    const assunto = `Re: sua ${(TIPOS[r.tipo] ?? 'mensagem').toLowerCase()} no Reino do Xadrez`;
    const responder = r.email
      ? h('a', { class: 'btn', href: '#', onclick: e => {
          e.currentTarget.href = `mailto:${r.email}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpoEmail())}`;
          if (cfg.marcarAoResponder && r.situacao === 'novo') salvar({ situacao: 'visto' }).then(montar);
        } }, icon('mail'), 'Responder por e-mail')
      : h('p', { class: 'muted small' }, 'O e-mail desta conta não está disponível.');

    const nota = h('textarea', { rows: 3, maxlength: 2000, placeholder: 'Só você vê. Ex.: corrigido na versão de dezembro.' }, r.nota ?? '');
    nota.value = r.nota ?? '';
    const salvarNota = h('button', { class: 'btn plain small', type: 'button', onclick: async () => {
      salvarNota.disabled = true;
      await salvar({ nota: nota.value.trim() || null }, 'Nota salva.');
      salvarNota.disabled = false;
    } }, icon('check'), 'Salvar nota');

    const i = lista.findIndex(x => x.id === r.id);
    const irPara = d => { const prox = lista[i + d]; if (prox) { r = prox; montar(); } };

    dlg.replaceChildren(
      h('header', { class: 'fbc-d-top' },
        h('span', { class: `fbc-d-tipo fbc-${r.tipo}` }, icon(ICONE[r.tipo] ?? 'chat'), TIPOS[r.tipo] ?? r.tipo),
        h('span', { class: 'muted small' }, `Chamado #${r.id}`),
        h('span', { class: 'fbc-d-nav' },
          h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Chamado anterior', disabled: i <= 0, onclick: () => irPara(-1) }, icon('prev')),
          h('span', { class: 'small muted' }, i >= 0 ? `${i + 1} de ${lista.length}` : ''),
          h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Próximo chamado', disabled: i < 0 || i >= lista.length - 1, onclick: () => irPara(1) }, icon('next'))),
        h('button', { class: 'icon-btn fbc-d-fechar', type: 'button', 'aria-label': 'Fechar', onclick: fechar }, icon('close'))),
      h('div', { class: 'fbc-d-corpo' },
        h('p', { class: 'fbc-eyebrow' }, `${r.user_name ?? 'Professor'} · ${relativo(r.criado_em)}`),
        h('h2', { id: 'fbc-d-tit', class: 'fbc-d-tit' }, r.mensagem.length > 90 ? `${r.mensagem.slice(0, 90).trim()}…` : r.mensagem),
        r.mensagem.length > 90 && h('p', { class: 'fbc-d-msg' }, r.mensagem),
        h('dl', { class: 'fbc-d-meta' },
          h('div', {}, h('dt', {}, 'Quem'), h('dd', {}, r.user_name ?? '—')),
          h('div', {}, h('dt', {}, 'E-mail'), h('dd', {}, r.email ?? '—')),
          h('div', {}, h('dt', {}, 'Enviado em'), h('dd', {}, dataHora(r.criado_em))),
          h('div', {}, h('dt', {}, 'Página'), h('dd', {}, h('code', {}, r.pagina || '—'))),
          r.resolvido_em && h('div', {}, h('dt', {}, 'Resolvido em'), h('dd', {}, dataHora(r.resolvido_em))),
          r.navegador && h('div', { class: 'larga' }, h('dt', {}, 'Navegador'), h('dd', { class: 'small' }, r.navegador))),
        h('section', { class: 'fbc-d-sec' }, h('h3', {}, 'Status'), status, r.tipo === 'problema' && prioridade),
        h('section', { class: 'fbc-d-sec' }, h('h3', {}, 'Responder ao professor'),
          r.email && h('label', { class: 'field' }, h('span', { class: 'sr-only' }, 'Resposta'), resposta),
          responder),
        h('section', { class: 'fbc-d-sec' }, h('h3', {}, 'Nota interna'),
          h('label', { class: 'field' }, h('span', { class: 'sr-only' }, 'Nota interna'), nota), salvarNota)));
    document.querySelectorAll('.fbc-row[aria-current]').forEach(b => b.removeAttribute('aria-current'));
    document.querySelector(`.fbc-row[data-id="${r.id}"]`)?.setAttribute('aria-current', 'true');
  };

  montar();
  dlg.addEventListener('cancel', e => { e.preventDefault(); fechar(); });
  dlg.addEventListener('click', e => { if (e.target === dlg) fechar(); });
  dlg.addEventListener('close', () => {
    dlg.remove();
    document.querySelectorAll('.fbc-row[aria-current]').forEach(b => b.removeAttribute('aria-current'));
    (document.querySelector(`.fbc-row[data-id="${r.id}"]`) ?? origem)?.focus?.();
  });
  window.addEventListener('hashchange', () => dlg.open && dlg.close(), { once: true });
  document.body.append(dlg);
  dlg.showModal();
  dlg.querySelector('.fbc-d-fechar').focus();
}

// ---------- filtro da lista ----------
function filtrar(linhas, f) {
  const q = sem(f.busca.trim());
  const desde = f.periodo === 'tudo' ? 0 : f.periodo === 'hoje' ? new Date().setHours(0, 0, 0, 0) : Date.now() - Number(f.periodo) * DIA;
  const ordem = feedbackConfig().ordem;
  return linhas
    .filter(r => f.status === 'todos' || (f.status === 'abertos' ? aberto(r) : r.situacao === f.status))
    .filter(r => f.tipo === 'todos' || r.tipo === f.tipo)
    .filter(r => !f.criticos || critico(r))
    .filter(r => new Date(r.criado_em).getTime() >= desde)
    .filter(r => !q || sem(`${r.user_name} ${r.email} ${r.mensagem} ${r.pagina} ${r.nota}`).includes(q))
    .sort((a, b) => {
      const t = new Date(b.criado_em) - new Date(a.criado_em);
      if (ordem === 'antigos') return -t;
      if (ordem === 'criticos') return (critico(b) && aberto(b)) - (critico(a) && aberto(a)) || (b.situacao === 'novo') - (a.situacao === 'novo') || t;
      return t;
    });
}

const chips = (rotulo, opcoes, atual, mudar) => h('div', { class: 'fbc-chips', role: 'group', 'aria-label': rotulo },
  h('span', { class: 'fbc-chips-rot', 'aria-hidden': 'true' }, rotulo),
  opcoes.map(([v, l]) => h('button', { type: 'button', class: 'fbc-chip', 'aria-pressed': String(v === atual), onclick: () => mudar(v) }, l)));

// ---------- seções ----------
function secaoChamados(linhas, redesenhar) {
  const f = estado.filtro;
  const lista = h('ul', { class: 'fbc-list', 'aria-label': 'Chamados' });
  const pintar = () => {
    const v = filtrar(linhas, f);
    lista.replaceChildren(...(v.length ? v.map(r => linha(r, v, { onAbrir: (x, l) => abrirGaveta(x, l, { aoMudar: redesenhar }) }))
      : [h('li', { class: 'fbc-vazio' }, h('strong', {}, 'Nenhum chamado com esses filtros.'), h('span', {}, 'Tente outro período ou limpe a busca.'))]));
    contagem.textContent = `${v.length} chamado${v.length === 1 ? '' : 's'}`;
  };
  const contagem = h('p', { class: 'fbc-contagem', role: 'status' });
  const busca = h('input', { type: 'search', value: f.busca, placeholder: 'Buscar palavra ou professor', 'aria-label': 'Buscar chamados', autocomplete: 'off',
    oninput: e => { f.busca = e.target.value; pintar(); } });
  const mudou = () => redesenhar();
  const limpar = JSON.stringify(f) !== JSON.stringify(FILTRO_PADRAO) && h('button', { class: 'btn plain small', type: 'button', onclick: () => { Object.assign(f, FILTRO_PADRAO); mudou(); } }, icon('close'), 'Limpar filtros');

  const triagem = h('div', { class: 'fbc-triagem' },
    h('label', { class: 'fbc-busca' }, icon('search'), busca),
    h('div', { class: 'fbc-filtros' },
      chips('Categoria', [['todos', 'Todas'], ...Object.entries(PLURAL)], f.tipo, v => { f.tipo = v; if (v !== 'problema') f.criticos = false; mudou(); }),
      chips('Data', PERIODOS, f.periodo, v => { f.periodo = v; mudou(); }),
      chips('Status', STATUS, f.status, v => { f.status = v; mudou(); }),
      f.criticos && h('button', { class: 'fbc-chip ativo-extra', type: 'button', 'aria-pressed': 'true', onclick: () => { f.criticos = false; mudou(); } }, icon('alert'), 'Só críticos', icon('close'))),
    h('div', { class: 'fbc-triagem-pe' }, contagem, limpar));
  pintar();
  return [kpis(linhas, { compacto: true }), h('section', { class: 'fbc-painel' }, triagem, lista)];
}

function secaoVisao(linhas, redesenhar) {
  const atencao = linhas.filter(aberto).sort((a, b) => (critico(b) - critico(a)) || ((b.situacao === 'novo') - (a.situacao === 'novo')) || (new Date(b.criado_em) - new Date(a.criado_em))).slice(0, 5);
  const ultimos = linhas.slice(0, 5);
  const abrir = (r, l) => abrirGaveta(r, l, { aoMudar: redesenhar });
  return [
    kpis(linhas),
    h('div', { class: 'fbc-grid2' },
      h('section', { class: 'fbc-painel' },
        h('div', { class: 'fbc-painel-head' }, h('h2', {}, 'Precisa de atenção'), h('a', { class: 'fbc-link', href: '#/feedback/chamados', onclick: () => Object.assign(estado.filtro, { ...FILTRO_PADRAO }) }, 'Ver todos', icon('next'))),
        atencao.length ? h('ul', { class: 'fbc-list' }, atencao.map(r => linha(r, atencao, { onAbrir: abrir })))
          : h('div', { class: 'fbc-vazio' }, h('strong', {}, 'Tudo em dia.'), h('span', {}, 'Nenhum chamado aberto agora.'))),
      h('section', { class: 'fbc-painel' },
        h('div', { class: 'fbc-painel-head' }, h('h2', {}, 'Chegaram por último')),
        ultimos.length ? h('ul', { class: 'fbc-list' }, ultimos.map(r => linha(r, ultimos, { onAbrir: abrir })))
          : h('div', { class: 'fbc-vazio' }, h('strong', {}, 'Ainda não chegou nenhuma mensagem.'), h('span', {}, 'Elas aparecem aqui assim que um professor usar o botão Feedback.')))),
    h('section', { class: 'fbc-painel' },
      h('div', { class: 'fbc-painel-head' }, h('h2', {}, 'Últimos 14 dias'), h('span', { class: 'muted small' }, 'Chamados recebidos por dia')),
      barrasVerticais(porDia(linhas, 14))),
  ];
}

/** Contagem por dia (últimos n dias, de hoje para trás). */
function porDia(linhas, n) {
  const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  return Array.from({ length: n }, (_, k) => {
    const ini = hoje.getTime() - (n - 1 - k) * DIA;
    const qtd = linhas.filter(r => { const t = new Date(r.criado_em).getTime(); return t >= ini && t < ini + DIA; }).length;
    const d = new Date(ini);
    return { rotulo: d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }), curto: String(d.getDate()), qtd };
  });
}
/** Contagem por semana (últimas n semanas). */
function porSemana(linhas, n) {
  const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  const fim = hoje.getTime() + DIA;
  return Array.from({ length: n }, (_, k) => {
    const ini = fim - (n - k) * 7 * DIA;
    const qtd = linhas.filter(r => { const t = new Date(r.criado_em).getTime(); return t >= ini && t < ini + 7 * DIA; }).length;
    const d = new Date(ini);
    return { rotulo: `Semana de ${d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}`, curto: d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }), qtd };
  });
}

// gráficos de uma cor só (o verde do site): a identidade vem do rótulo, não da cor
function barrasVerticais(dados) {
  const max = Math.max(1, ...dados.map(d => d.qtd));
  const total = dados.reduce((s, d) => s + d.qtd, 0);
  return h('figure', { class: 'fbc-chart' },
    h('div', { class: 'fbc-vbars', role: 'img', 'aria-label': `${total} chamados no período. ${dados.map(d => `${d.rotulo}: ${d.qtd}`).join('; ')}` },
      dados.map((d, i) => h('div', { class: 'fbc-vbar', style: `--v: ${d.qtd / max}; --i: ${i}`, 'data-tip': `${d.rotulo}: ${d.qtd} chamado${d.qtd === 1 ? '' : 's'}` },
        h('span', { class: 'fbc-vbar-val' }, d.qtd ? String(d.qtd) : ''),
        h('span', { class: 'fbc-vbar-col' }),
        h('span', { class: 'fbc-vbar-rot' }, d.curto)))),
    tabelaDados(dados.map(d => [d.rotulo, d.qtd]), ['Período', 'Chamados']));
}
function barrasHorizontais(dados, vazio = 'Sem dados no período.') {
  if (!dados.length) return h('p', { class: 'muted small' }, vazio);
  const max = Math.max(1, ...dados.map(d => d.qtd));
  return h('figure', { class: 'fbc-chart' },
    h('ul', { class: 'fbc-hbars' }, dados.map((d, i) => h('li', { style: `--v: ${d.qtd / max}; --i: ${i}`, 'data-tip': `${d.rotulo}: ${d.qtd}` },
      h('span', { class: 'fbc-hbar-rot' }, d.rotulo), h('span', { class: 'fbc-hbar-trilho' }, h('span', { class: 'fbc-hbar' })), h('strong', { class: 'fbc-hbar-val' }, String(d.qtd))))),
    tabelaDados(dados.map(d => [d.rotulo, d.qtd]), ['Item', 'Chamados']));
}
const tabelaDados = (linhas, cab) => h('details', { class: 'fbc-tabela' }, h('summary', {}, 'Ver em tabela'),
  h('table', { class: 'table' }, h('thead', {}, h('tr', {}, cab.map(c => h('th', {}, c)))), h('tbody', {}, linhas.map(l => h('tr', {}, l.map(c => h('td', {}, String(c))))))));
const topo = (linhas, chave, n = 5) => Object.entries(linhas.reduce((m, r) => { const k = chave(r); if (k) m[k] = (m[k] ?? 0) + 1; return m; }, {}))
  .sort((a, b) => b[1] - a[1]).slice(0, n).map(([rotulo, qtd]) => ({ rotulo, qtd }));

function secaoRelatorios(linhas, redesenhar) {
  const dias = estado.relPeriodo === 'tudo' ? Infinity : Number(estado.relPeriodo);
  const noPeriodo = linhas.filter(r => Date.now() - new Date(r.criado_em).getTime() < dias * DIA);
  const resolvidos = noPeriodo.filter(r => r.situacao === 'resolvido');
  const comTempo = resolvidos.filter(r => r.resolvido_em && new Date(r.resolvido_em) > new Date(r.criado_em));
  const media = comTempo.length ? comTempo.reduce((s, r) => s + (new Date(r.resolvido_em) - new Date(r.criado_em)), 0) / comTempo.length : null;
  const taxa = noPeriodo.length ? Math.round(resolvidos.length / noPeriodo.length * 100) : null;
  const semanas = estado.relPeriodo === '30' ? 5 : estado.relPeriodo === '90' ? 13 : 12;
  const tile = (rot, val, pe) => h('div', { class: 'fbc-tile' }, h('span', { class: 'fbc-kpi-rot' }, rot), h('strong', { class: 'fbc-kpi-num' }, val), h('span', { class: 'fbc-kpi-pe' }, pe));
  return [
    h('div', { class: 'fbc-rel-top' }, chips('Período', [['30', '30 dias'], ['90', '90 dias'], ['tudo', 'Tudo']], estado.relPeriodo, v => { estado.relPeriodo = v; redesenhar(); })),
    h('div', { class: 'fbc-tiles' },
      tile('Recebidos', String(noPeriodo.length), 'chamados no período'),
      tile('Resolvidos', String(resolvidos.length), taxa == null ? '—' : `${taxa}% do que chegou`),
      tile('Tempo até resolver', media == null ? '—' : duracao(media), comTempo.length ? `média de ${comTempo.length} chamado${comTempo.length > 1 ? 's' : ''}` : 'aparece quando houver resolvidos'),
      tile('Em aberto agora', String(linhas.filter(aberto).length), (n => (n ? `${n} crítico${n > 1 ? 's' : ''}` : 'nenhum crítico'))(linhas.filter(r => aberto(r) && critico(r)).length))),
    h('section', { class: 'fbc-painel' }, h('div', { class: 'fbc-painel-head' }, h('h2', {}, 'Chamados por semana'), h('span', { class: 'muted small' }, 'Todas as categorias')), barrasVerticais(porSemana(linhas, semanas))),
    h('div', { class: 'fbc-grid2' },
      h('section', { class: 'fbc-painel' }, h('div', { class: 'fbc-painel-head' }, h('h2', {}, 'Por categoria')),
        barrasHorizontais(Object.keys(TIPOS).map(t => ({ rotulo: PLURAL[t], qtd: noPeriodo.filter(r => r.tipo === t).length })))),
      h('section', { class: 'fbc-painel' }, h('div', { class: 'fbc-painel-head' }, h('h2', {}, 'Por status')),
        barrasHorizontais(Object.entries(SITUACOES).map(([v, l]) => ({ rotulo: l, qtd: noPeriodo.filter(r => r.situacao === v).length })))),
      h('section', { class: 'fbc-painel' }, h('div', { class: 'fbc-painel-head' }, h('h2', {}, 'Páginas com mais problemas')),
        barrasHorizontais(topo(noPeriodo.filter(r => r.tipo === 'problema'), r => r.pagina), 'Nenhum problema no período.')),
      h('section', { class: 'fbc-painel' }, h('div', { class: 'fbc-painel-head' }, h('h2', {}, 'Quem mais escreve')),
        barrasHorizontais(topo(noPeriodo, r => r.user_name)))),
  ];
}

function secaoConfig(linhas) {
  const c = feedbackConfig();
  const salvo = () => toast('Configuração salva.');
  const saud = h('input', { value: c.saudacao, maxlength: 80, onchange: e => { salvarFeedbackConfig({ saudacao: e.target.value }); salvo(); } });
  const assin = h('textarea', { rows: 4, maxlength: 400, onchange: e => { salvarFeedbackConfig({ assinatura: e.target.value }); salvo(); } });
  assin.value = c.assinatura;
  const ordem = h('select', { onchange: e => { salvarFeedbackConfig({ ordem: e.target.value }); salvo(); } },
    [['recentes', 'Mais recentes primeiro'], ['criticos', 'Críticos e novos primeiro'], ['antigos', 'Mais antigos primeiro']].map(([v, l]) => h('option', { value: v, selected: v === c.ordem }, l)));
  const chave = (k, titulo, texto) => h('label', { class: 'switch' }, h('span', {}, h('strong', {}, titulo), h('small', {}, texto)),
    h('input', { type: 'checkbox', checked: c[k], onchange: e => { salvarFeedbackConfig({ [k]: e.target.checked }); if (k === 'contadorMenu') mostrarNovas(estado.linhas?.filter(r => r.situacao === 'novo').length ?? 0); salvo(); } }));
  const csv = () => {
    const cols = ['id', 'criado_em', 'tipo', 'situacao', 'prioridade', 'user_name', 'email', 'pagina', 'mensagem', 'nota', 'resolvido_em'];
    const esc = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const txt = [cols.join(';'), ...linhas.map(r => cols.map(k => esc(r[k])).join(';'))].join('\r\n');
    const a = h('a', { href: URL.createObjectURL(new Blob(['﻿' + txt], { type: 'text/csv;charset=utf-8' })), download: `feedback-${new Date().toISOString().slice(0, 10)}.csv` });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  return [
    h('div', { class: 'fbc-grid2' },
      h('section', { class: 'fbc-painel stack' }, h('div', { class: 'fbc-painel-head' }, h('h2', {}, 'Respostas por e-mail')),
        h('label', { class: 'field' }, 'Saudação', saud, h('small', { class: 'field-hint' }, '{nome} vira o nome de usuário do professor.')),
        h('label', { class: 'field' }, 'Assinatura', assin),
        chave('marcarAoResponder', 'Ao responder, mudar para "Em análise"', 'Assim você sabe o que já respondeu.')),
      h('section', { class: 'fbc-painel stack' }, h('div', { class: 'fbc-painel-head' }, h('h2', {}, 'Lista e menu')),
        h('label', { class: 'field' }, 'Ordem dos chamados', ordem),
        chave('contadorMenu', 'Número de novos no menu', 'Mostra quantas mensagens novas há na aba Feedback.'),
        h('div', { class: 'stack sm' }, h('strong', {}, 'Dados'),
          h('p', { class: 'muted small' }, 'Baixe todos os chamados numa planilha (CSV), para guardar ou abrir no Excel.'),
          h('button', { class: 'btn plain small', type: 'button', onclick: csv, disabled: !linhas.length }, icon('doc'), 'Baixar planilha')),
        h('button', { class: 'btn plain small fbc-restaurar', type: 'button', onclick: () => { salvarFeedbackConfig(CONFIG_PADRAO); salvo(); go('feedback/configuracoes'); } }, icon('undo'), 'Voltar ao padrão'))),
    h('p', { class: 'muted small' }, 'As configurações ficam guardadas neste aparelho.'),
  ];
}

// ---------- página ----------
export function feedbackCentralView({ secao: slug = '', isAdmin = conta.isAdmin } = {}) {
  if (!isAdmin) {
    return h('div', { class: 'wrap enter stack' }, h('div', { class: 'callout plain' }, h('p', {}, 'Esta página é só do administrador. Para mandar uma sugestão, dúvida ou problema, use o botão Feedback no alto da página.')));
  }
  const [id, , , titulo] = SECOES.find(s => s[1] === slug) ?? SECOES[0];
  const conteudo = h('div', { class: 'fbc-conteudo', 'aria-live': 'polite' }, h('p', { class: 'muted', role: 'status' }, h('span', { class: 'spinner' }), ' Carregando os chamados…'));
  const sub = h('p', { class: 'fbc-sub' });
  const contagens = {};
  const lateral = h('aside', { class: 'fbc-side', 'aria-label': 'Central de feedback' },
    h('p', { class: 'fbc-side-marca' }, h('span', {}, 'Central de'), h('strong', {}, 'Feedback')),
    h('nav', { class: 'fbc-side-nav' }, SECOES.map(([sid, s, ic, rot]) => h('a', { href: `#/feedback${s ? `/${s}` : ''}`, 'aria-current': sid === id ? 'page' : null },
      icon(ic), h('span', {}, rot), contagens[sid] = h('span', { class: 'fbc-side-num', hidden: true })))),
    h('div', { class: 'fbc-side-pe' },
      h('span', { class: 'fbc-xadrez', 'aria-hidden': 'true' }),
      h('button', { class: 'fbc-atualizar', type: 'button', onclick: () => { conteudo.classList.add('carregando'); carregar(true).then(desenhar, erro).finally(() => conteudo.classList.remove('carregando')); } },
        icon('repeat'), h('span', {}, 'Atualizar'))));

  const ola = () => { const hr = new Date().getHours(); return hr < 12 ? 'Bom dia' : hr < 18 ? 'Boa tarde' : 'Boa noite'; };
  const cabecalho = h('header', { class: 'fbc-head' },
    h('div', {}, h('p', { class: 'fbc-eyebrow' }, id === 'visao' ? `${ola()}, ${conta.profile?.username ?? ''}` : 'Central de feedback'), h('h1', {}, titulo), sub));

  function desenhar() {
    const linhas = estado.linhas ?? [];
    const abertos = linhas.filter(aberto);
    const novos = linhas.filter(r => r.situacao === 'novo').length;
    const crit = abertos.filter(critico).length;
    contagens.chamados.hidden = !abertos.length; contagens.chamados.textContent = String(abertos.length);
    sub.textContent = id === 'visao'
      ? (abertos.length ? `${abertos.length} chamado${abertos.length > 1 ? 's' : ''} em aberto${novos ? `, ${novos} novo${novos > 1 ? 's' : ''}` : ''}${crit ? ` e ${crit} crítico${crit > 1 ? 's' : ''}` : ''}.` : 'Nenhum chamado em aberto. Tudo em dia.')
      : id === 'chamados' ? 'Busque, filtre e clique num chamado para ler, responder e mudar o status.'
      : id === 'relatorios' ? 'Quanto chega, de que tipo, de onde e quanto tempo leva para resolver.'
      : 'Como as respostas saem e como a lista aparece para você.';
    const partes = { visao: secaoVisao, chamados: secaoChamados, relatorios: secaoRelatorios, config: secaoConfig }[id](linhas, desenhar);
    const aviso = estado.semColunas && h('div', { class: 'callout plain fbc-aviso' }, h('p', {}, icon('alert'), ' ', FALTA_SQL));
    conteudo.replaceChildren(...[aviso, ...partes].filter(Boolean));
    // CTA principal do cabeçalho
    cabecalho.querySelector('.fbc-cta')?.remove();
    if (id === 'visao' && abertos.length) cabecalho.append(h('a', { class: 'btn fbc-cta', href: '#/feedback/chamados', onclick: () => Object.assign(estado.filtro, { ...FILTRO_PADRAO }) }, 'Atender chamados', icon('next')));
  }
  const erro = e => conteudo.replaceChildren(h('div', { class: 'callout danger' }, h('p', {}, e.message)));
  // no celular a barra vira uma faixa rolável: mostra a seção atual
  requestAnimationFrame(() => lateral.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' }));
  if (estado.linhas) queueMicrotask(desenhar);
  carregar().then(desenhar, erro);

  return h('div', { class: `fbc fbc-sec-${id}` }, lateral, h('div', { class: 'fbc-main enter' }, cabecalho, conteudo));
}
