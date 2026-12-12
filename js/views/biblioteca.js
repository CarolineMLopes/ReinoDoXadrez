// Biblioteca de lições (usada por "Aprenda a Jogar" e "Aprenda a Ensinar").
// criarBiblioteca(cfg) devolve as telas: o índice (#/<rota>), a lição (#/<rota>/:licao) e, se a biblioteca pedir,
// a cola de bolso para imprimir (#/<rota>/:licao/cola) e o comprovante de conclusão (#/<rota>/comprovante).
// Cada lição tem texto, diagramas, exemplos, tabuleiros interativos, exercícios e desafios.
// O progresso fica salvo neste navegador e, com login, também na conta (js/core/progresso-conta.js).
//
// cfg: {
//   rota: 'aprenda', nome: 'Aprenda a Jogar', chave: 'aprenda-v1',
//   PARTES, LICOES, licaoPorId, itensDaLicao,
//   hero: { eyebrow, titulo: ['Aprenda a ', 'jogar'], texto, pecas: ['wP', ...], extra: [href, icone, rótulo] },
//   passos: [['Leia', 'texto'], ...],      // a faixa "como funciona"
//   itens: 'exercícios e desafios',        // como chamar o que conta para o progresso
//   liberada: lic => true, plano: 'completo', // opcional: lições fora do plano da conta ganham a etiqueta do plano
//   trilha: { titulo, texto, passos: [{ licao, texto } | { href, icone, rotulo, texto }] }, // opcional: caminho curto
//   busca: { titulo, texto, exemplos: [...], sinonimos: { raiz: ['outra raiz'] } },       // opcional: busca por situação
//   glossario: { termo: 'explicação' },    // opcional: termos com explicação ao passar o mouse
//   extras: true,                          // opcional: cola de bolso, anotações, ouvir e comprovante
// }
import { h, icon } from '../core/dom.js';
import { diagram } from '../components/diagram.js';
import { pieceEl } from '../components/pieces.js';
import { PRATICAS, inline } from '../components/praticar.js';
import { conta } from '../core/conta.js';
import { etiquetaPlano } from '../core/planos.js';
import { rerender } from '../router.js';
import { lerDaConta, gravarNaConta, juntar, salvaNaConta } from '../core/progresso-conta.js';

// ---------- etiquetas das regras ----------
const TIPO_REGRA = {
  oficial: ['Regra oficial', 'Está nas Leis do Xadrez da FIDE e vale em qualquer partida.'],
  combinado: ['Combinado de sala', 'Um jeito de organizar a aula, combinado com a turma.'],
  regulamento: ['Depende do regulamento', 'Muda de um torneio para outro: confira o regulamento.'],
};
const seloRegra = tipo => h('span', { class: `regra-selo regra-${tipo}`, title: TIPO_REGRA[tipo][1] }, TIPO_REGRA[tipo][0]);

// ---------- blocos de leitura (comuns às bibliotecas) ----------
const LEITURA = {
  p: b => h('p', {}, inline(b.text)),
  ul: b => h('ul', { class: 't-bullets' }, b.items.map(x => h('li', {}, h('span', {}, inline(x))))),
  ol: b => h('ol', { class: 'apo-ol' }, b.items.map(x => h('li', {}, inline(x)))),
  nota: b => h('div', { class: 'callout tip' }, h('p', {}, inline(b.text))),
  // no celular, cada linha vira um cartão: data-label leva o nome da coluna
  tabela: b => h('div', { class: 'table-scroll' }, h('table', { class: 'table table-cards' },
    h('thead', {}, h('tr', {}, b.head.map(c => h('th', { scope: 'col' }, c)))),
    h('tbody', {}, b.rows.map(r => h('tr', {}, r.map((c, i) => h('td', { 'data-label': b.head[i] }, inline(c)))))))),
  dia: b => h('figure', { class: 'learn-fig' }, diagram(b.fen, { arrows: b.arrows ?? [], shade: b.shade ?? [], ring: b.ring ?? [], flip: b.flip }), h('figcaption', {}, inline(b.legenda))),
  exemplos: b => h('div', { class: 'learn-examples' }, b.itens.map(x => h('figure', { class: 'card learn-example' },
    diagram(x.fen, { arrows: x.arrows ?? [], shade: x.shade ?? [], ring: x.ring ?? [] }),
    h('figcaption', {}, h('strong', {}, x.t), h('span', {}, inline(x.p)))))),
  // frases prontas para a aula (verde) e o que evitar (vermelho)
  fala: b => h('div', { class: 'callout ok learn-say' },
    h('strong', {}, icon('chat'), b.titulo ?? 'Diga assim'),
    h('ul', {}, b.frases.map(x => h('li', {}, inline(x))))),
  evite: b => h('div', { class: 'callout danger learn-say' },
    h('strong', {}, icon('close'), b.titulo ?? 'Evite'),
    h('ul', {}, b.itens.map(x => h('li', {}, inline(x))))),
  // regra oficial, combinado de sala ou regulamento de torneio, cada uma com a sua etiqueta
  regras: b => h('div', { class: 'learn-regras' },
    b.titulo && h('strong', { class: 'learn-regras-tit' }, b.titulo),
    h('ul', {}, b.itens.map(([tipo, texto]) => h('li', { class: `regra-${tipo}` }, seloRegra(tipo), h('span', {}, inline(texto)))))),
  // o ensaio cronometrado usa os planos de aula: carrega só quando aparece
  ensaio: b => {
    const slot = h('div', { class: 'ensaio-slot' }, h('p', { class: 'field-hint' }, 'Carregando o ensaio…'));
    import('../components/ensaio.js').then(m => slot.replaceChildren(m.ensaioView(b))).catch(() => slot.replaceChildren(h('p', {}, 'Não foi possível abrir o ensaio agora.')));
    return slot;
  },
};

// ---------- texto puro de uma lição (tempo de leitura, busca, ouvir) ----------
const limpo = t => String(t ?? '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\*+/g, '');
function textosDoBloco(b) {
  switch (b.k) {
    case 'p': case 'nota': return [b.text];
    case 'ul': case 'ol': return b.items;
    case 'tabela': return b.rows.map(r => r.map((c, i) => `${b.head[i]}: ${c}`).join('. '));
    case 'dia': return [b.legenda];
    case 'exemplos': return b.itens.map(x => `${x.t}: ${x.p}`);
    case 'fala': return b.frases;
    case 'evite': return b.itens.map(x => `Evite: ${x}`);
    case 'regras': return b.itens.map(([, t]) => t);
    case 'quiz': return b.perguntas.map(q => `${q.q} ${q.op[q.a]}. ${q.ex ?? ''}`);
    default: return [b.titulo, b.texto].filter(Boolean);
  }
}
const palavras = lic => lic.secoes.flatMap(s => s.blocos.flatMap(textosDoBloco)).join(' ').split(/\s+/).length;
const normal = t => limpo(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export function criarBiblioteca(cfg) {
  const { rota, nome, PARTES, LICOES, licaoPorId, itensDaLicao } = cfg;
  const itens = cfg.itens ?? 'exercícios e desafios';

  // ---------- progresso (aparelho + conta) ----------
  const chave = () => `${cfg.chave}:${conta.profile?.id ?? 'anon'}`;
  const ler = () => { try { return JSON.parse(localStorage.getItem(chave())) ?? {}; } catch { return {}; } };
  const salvar = d => { try { localStorage.setItem(chave(), JSON.stringify(d)); } catch { /* modo privado */ } gravarNaConta(cfg.chave, d); };
  const progresso = {
    feitos: () => new Set(ler().feitos ?? []),
    lidas: () => new Set(ler().lidas ?? []),
    ultima: () => ler().ultima ?? null,
    nota: id => ler().notas?.[id] ?? '',
    marcar(id) { const d = ler(); salvar({ ...d, feitos: [...new Set([...(d.feitos ?? []), id])] }); },
    ler(id) { const d = ler(); if ((d.lidas ?? []).includes(id)) return; salvar({ ...d, lidas: [...(d.lidas ?? []), id] }); },
    anotar(id, texto) { const d = ler(); salvar({ ...d, notas: { ...(d.notas ?? {}), [id]: texto } }); },
    abrir(licao) { const d = ler(); if (d.ultima !== licao) salvar({ ...d, ultima: licao }); },
  };
  // uma vez por visita, junta o progresso do aparelho com o da conta; se a conta trouxe algo novo, redesenha a tela
  let sincronizado = null;
  const sincronizar = () => (sincronizado ??= sincronizarAgora());
  async function sincronizarAgora() {
    const remoto = await lerDaConta(cfg.chave);
    if (!remoto) { if (conta.logged && Object.keys(ler()).length) gravarNaConta(cfg.chave, ler()); return; }
    const local = ler();
    const junto = juntar(local, remoto);
    try { localStorage.setItem(chave(), JSON.stringify(junto)); } catch { /* modo privado */ }
    if (JSON.stringify(junto) !== JSON.stringify(juntar(remoto, {}))) gravarNaConta(cfg.chave, junto);
    const novo = (junto.feitos.length !== (local.feitos ?? []).length) || (junto.lidas.length !== (local.lidas ?? []).length);
    if (novo) rerender();
  }

  const contagem = (licao, feitos) => { const ids = itensDaLicao(licao); return { total: ids.length, feitos: ids.filter(id => feitos.has(id)).length }; };
  const barra = (valor, total, rotulo) => h('div', { class: 'bar', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': total, 'aria-valuenow': valor, 'aria-label': rotulo },
    h('i', { style: `width: ${total ? Math.round((valor / total) * 100) : 0}%` }));
  const liberada = l => !cfg.liberada || cfg.liberada(l);
  const minutos = l => Math.max(3, Math.round(palavras(l) / 170 + itensDaLicao(l).length * 0.6));

  // o que a lição tem: leitura, frases prontas, tabuleiro e situações (ícone + texto, para não depender só do ícone)
  const conteudo = l => {
    const ks = new Set(l.secoes.flatMap(s => s.blocos.map(b => b.k)));
    const tem = (...k) => k.some(x => ks.has(x));
    return [
      ['book', `${minutos(l)} min`],
      tem('fala') && ['chat', 'Frases prontas'],
      tem('dia', 'exemplos', 'tabuleiro', 'casas', 'achar', 'rota', 'desafio') && ['board', 'No tabuleiro'],
      tem('quiz') && ['check', cfg.rota === 'ensinar' ? 'Situações' : 'Exercícios'],
    ].filter(Boolean);
  };

  // ---------- busca por situação de sala ----------
  const BUSCA = cfg.busca && LICOES.flatMap(l => l.secoes.flatMap((s, k) => s.blocos.flatMap(b => textosDoBloco(b).map(t => ({ l, k, sec: s.titulo, texto: limpo(t), n: normal(t), ns: normal(s.titulo) })))));
  const raiz = w => w.slice(0, Math.max(4, Math.min(5, w.length)));
  function buscar(q) {
    const termos = normal(q).split(/[^a-z0-9]+/).filter(w => w.length > 2 && !['que', 'com', 'uma', 'para', 'nao', 'meu', 'minha', 'aluno', 'alunos'].includes(w));
    if (!termos.length) return [];
    const sin = cfg.busca.sinonimos ?? {};
    const grupos = termos.map(t => [raiz(t), ...Object.entries(sin).filter(([k]) => raiz(t).startsWith(k) || k.startsWith(raiz(t))).flatMap(([, v]) => v)]);
    // palavras vizinhas na mesma ordem ("termina antes", "deu mate") valem mais
    const pares = termos.slice(1).map((t, i) => new RegExp(`${raiz(termos[i])}[a-z]*[^a-z]+(?:[a-z]+[^a-z]+)?${raiz(t)}`));
    const achados = BUSCA.map(e => {
      // a palavra no próprio texto vale 1; só no título da seção, meio ponto
      const pts = grupos.reduce((s, g) => s + (g.some(r => e.n.includes(r)) ? 1 : g.some(r => e.ns.includes(r)) ? 0.5 : 0), 0);
      return { e, pts: pts && pts + 2 * pares.filter(re => re.test(e.n)).length };
    }).filter(x => x.pts);
    achados.sort((a, b) => b.pts - a.pts || a.e.texto.length - b.e.texto.length);
    const vistos = new Set();
    return achados.filter(({ e }) => { const id = `${e.l.id}:${e.k}`; if (vistos.has(id)) return false; vistos.add(id); return true; }).slice(0, 6).map(x => x.e);
  }
  const irParaSecao = (lic, k) => () => { try { sessionStorage.setItem(`${cfg.chave}:secao`, `${lic.id}:${k}`); } catch { /* sem sessão */ } };

  function painelBusca() {
    const lista = h('ul', { class: 'learn-busca-lista', 'aria-live': 'polite' });
    const campo = h('input', { type: 'search', id: `${rota}-busca`, placeholder: cfg.busca.exemplos?.[0] ? `Ex.: ${cfg.busca.exemplos[0]}` : 'Descreva a situação', autocomplete: 'off' });
    const mostrar = () => {
      const q = campo.value.trim();
      if (!q) { lista.replaceChildren(); return; }
      const r = buscar(q);
      lista.replaceChildren(...(r.length ? r.map(e => h('li', {}, h('a', { class: 'card card-link learn-busca-item', href: `#/${rota}/${e.l.id}`, onclick: irParaSecao(e.l, e.k) },
        h('small', {}, `Lição ${e.l.n} · ${e.sec}`), h('strong', {}, e.l.titulo), h('span', {}, e.texto.length > 180 ? `${e.texto.slice(0, 177)}…` : e.texto))))
        : [h('li', { class: 'field-hint' }, 'Nada encontrado. Tente outras palavras, como “turma agitada” ou “discussão”.')]));
    };
    campo.addEventListener('input', mostrar);
    return h('section', { class: 'panel learn-busca', 'aria-labelledby': `${rota}-busca-tit` },
      h('div', { class: 'section-head' }, h('h2', { id: `${rota}-busca-tit` }, cfg.busca.titulo), h('p', {}, cfg.busca.texto)),
      h('div', { class: 'field' }, h('label', { for: `${rota}-busca` }, 'Situação de sala'), campo),
      cfg.busca.exemplos && h('div', { class: 'cluster learn-busca-ex' }, cfg.busca.exemplos.map(x => h('button', { class: 'tool', type: 'button', onclick: () => { campo.value = x; mostrar(); campo.focus(); } }, x))),
      lista);
  }

  // ---------- índice ----------
  const ondeSalva = () => (salvaNaConta() ? 'neste aparelho e na sua conta' : 'neste aparelho');

  function indice() {
    const aviso = h('p', {}, `O progresso fica salvo ${ondeSalva()}.`);
    sincronizar().then(() => { aviso.textContent = `O progresso fica salvo ${ondeSalva()}.`; });
    const feitos = progresso.feitos();
    const total = LICOES.reduce((s, l) => s + contagem(l, feitos).total, 0);
    const prontos = LICOES.reduce((s, l) => s + contagem(l, feitos).feitos, 0);
    const concluidas = LICOES.filter(l => { const c = contagem(l, feitos); return c.total && c.feitos === c.total; }).length;
    const ultima = licaoPorId(progresso.ultima());
    const proxima = ultima ?? LICOES[0];
    const bloqueadas = LICOES.filter(l => !liberada(l));
    const { hero } = cfg;

    const cartao = l => {
      const c = contagem(l, feitos);
      const ok = c.total > 0 && c.feitos === c.total;
      return h('a', { class: `card card-link learn-card${ok ? ' done' : ''}`, href: `#/${rota}/${l.id}` },
        h('div', { class: 'learn-card-top' },
          h('span', { class: 'learn-num', 'aria-hidden': 'true' }, ok ? icon('check') : l.n),
          h('div', {}, h('small', {}, `Lição ${l.n}`), h('h3', {}, l.titulo))),
        !liberada(l) && h('span', { class: 'cluster' }, etiquetaPlano(cfg.plano)),
        h('p', {}, l.resumo),
        h('ul', { class: 'learn-meta', 'aria-label': 'O que tem nesta lição' }, conteudo(l).map(([ic, t]) => h('li', {}, icon(ic), t))),
        h('div', { class: 'card-foot learn-card-foot' },
          h('div', { class: 'meter' }, h('small', {}, ok ? 'Concluída' : `${c.feitos} de ${c.total} ${itens}`), barra(c.feitos, c.total, `Progresso da lição ${l.n}`)),
          h('span', { class: 'card-go' }, c.feitos ? 'Continuar' : 'Começar', icon('next'))));
    };

    const trilha = cfg.trilha && h('section', { class: 'panel learn-trilha', id: `${rota}-trilha`, tabindex: '-1', 'aria-labelledby': `${rota}-trilha-tit` },
      h('div', { class: 'section-head' }, h('h2', { id: `${rota}-trilha-tit` }, cfg.trilha.titulo), h('p', {}, cfg.trilha.texto)),
      h('ol', { class: 'learn-trilha-passos' }, cfg.trilha.passos.map((x, i) => {
        const l = x.licao && licaoPorId(x.licao);
        const href = l ? `#/${rota}/${l.id}` : x.href;
        return h('li', {}, h('a', { class: 'card card-link', href },
          h('span', { class: 'learn-trilha-n', 'aria-hidden': 'true' }, i + 1),
          h('span', { class: 'learn-trilha-txt' },
            h('small', {}, l ? `Lição ${l.n}` : x.rotulo), h('strong', {}, l ? l.titulo : x.titulo), h('span', {}, x.texto),
            l && !liberada(l) && etiquetaPlano(cfg.plano)),
          icon(l ? 'next' : x.icone)));
      })));
    const verTrilha = () => { const t = document.getElementById(`${rota}-trilha`); t?.scrollIntoView({ behavior: 'smooth', block: 'start' }); t?.focus({ preventScroll: true }); };

    return h('div', { class: 'wrap enter stack learn-index' },
      h('a', { class: 'back', href: '#/professor' }, icon('back'), 'Área do professor'),
      h('section', { class: 'hero' },
        h('div', { class: 'hero-text' },
          h('p', { class: 'hero-eyebrow' }, hero.eyebrow),
          h('h1', {}, hero.titulo[0], h('span', {}, hero.titulo[1])),
          h('p', {}, hero.texto),
          h('div', { class: 'cluster' },
            h('a', { class: 'btn', href: `#/${rota}/${proxima.id}` }, icon('next'), ultima ? `Continuar: lição ${proxima.n}` : 'Começar pela lição 1'),
            trilha ? h('button', { class: 'btn plain on-dark', type: 'button', onclick: verTrilha }, icon('flag'), cfg.trilha.botao)
              : hero.extra && h('a', { class: 'btn plain on-dark', href: hero.extra[0] }, icon(hero.extra[1]), hero.extra[2])),
          h('ul', { class: 'hero-facts' },
            h('li', {}, h('strong', {}, LICOES.length), 'lições'),
            h('li', {}, h('strong', {}, total), itens),
            h('li', {}, h('strong', {}, PARTES.length), 'partes'))),
        h('div', { class: 'hero-pieces', 'aria-hidden': 'true' }, hero.pecas.map(pieceEl))),
      h('section', { class: 'panel' },
        h('div', { class: 'section-head' }, h('h2', {}, 'Seu progresso'), aviso),
        h('div', { class: 'learn-progress' },
          h('div', { class: 'meter' }, h('strong', {}, `${prontos} de ${total} ${itens} feitos`), barra(prontos, total, 'Progresso geral')),
          h('span', { class: 'badge ok' }, `${concluidas} de ${LICOES.length} lições concluídas`)),
        bloqueadas.length > 0 && h('div', { class: 'callout tip learn-plano' },
          h('p', {}, h('strong', {}, 'No plano Gratuito, a Parte 1 está liberada. '),
            `As outras ${PARTES.length - 1} partes (${bloqueadas.length} lições) fazem parte do plano Essencial.`)),
        cfg.extras && h('div', { class: 'learn-comprovante' },
          concluidas === LICOES.length
            ? h('a', { class: 'btn', href: `#/${rota}/comprovante` }, icon('medal'), 'Gerar o comprovante de conclusão')
            : h('p', { class: 'field-hint' }, icon('medal'), ` Ao concluir as ${LICOES.length} lições, você pode gerar um comprovante de conclusão (não é certificação oficial).`))),
      trilha,
      h('ol', { class: 'flow learn-how' }, cfg.passos.map(([t, d]) => h('li', {}, h('strong', {}, t), h('span', {}, d)))),
      cfg.busca && painelBusca(),
      PARTES.map((parte, i) => {
        const dela = LICOES.filter(l => l.parte.id === parte.id);
        const travada = dela.some(l => !liberada(l));
        return h('section', { class: 'panel' },
          h('div', { class: 'section-head learn-parte-head' },
            h('h2', {}, `Parte ${i + 1}: ${parte.titulo}`),
            bloqueadas.length > 0 && (travada ? etiquetaPlano(cfg.plano) : h('span', { class: 'badge ok' }, 'Grátis')),
            h('p', {}, parte.texto)),
          // 3 por linha; partes com 2 ou 4 lições ficam com todas lado a lado (sem cartão sozinho)
          h('div', { class: 'learn-grid', style: `--cols: ${[2, 4].includes(dela.length) ? dela.length : 3}` }, dela.map(cartao)));
      }));
  }

  // ---------- glossário: o primeiro uso de cada termo ganha uma explicação ao passar o mouse ou focar ----------
  function glossario(raizEl) {
    const termos = Object.entries(cfg.glossario ?? {});
    if (!termos.length) return;
    const usados = new Set();
    let n = 0;
    const re = new RegExp(`(^|[^\\p{L}])(${termos.map(([t]) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\p{L}])`, 'iu');
    const walker = document.createTreeWalker(raizEl, NodeFilter.SHOW_TEXT, {
      acceptNode: no => (no.parentElement.closest('a, button, .gloss, .practice, .learn-regras .regra-selo, h2, h3, select, textarea') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    const nos = [];
    for (let no = walker.nextNode(); no; no = walker.nextNode()) nos.push(no);
    for (const no of nos) {
      const m = re.exec(no.nodeValue);
      if (!m) continue;
      const termo = termos.find(([t]) => t.toLowerCase() === m[2].toLowerCase());
      if (!termo || usados.has(termo[0])) continue;
      usados.add(termo[0]);
      const ini = m.index + m[1].length;
      const resto = no.splitText(ini);
      resto.nodeValue = resto.nodeValue.slice(m[2].length);
      const id = `gloss-${rota}-${n++}`;
      no.after(h('span', { class: 'gloss', tabindex: '0', 'aria-describedby': id }, m[2], h('span', { class: 'gloss-tip', role: 'tooltip', id }, termo[1])));
    }
  }

  // ---------- ouvir a seção (voz do navegador) ----------
  const temVoz = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  let falando = null;
  const calar = () => { if (temVoz) speechSynthesis.cancel(); falando?.setAttribute('aria-pressed', 'false'); falando = null; };
  window.addEventListener('hashchange', calar);
  function botaoOuvir(sec) {
    if (!temVoz) return null;
    const bt = h('button', { class: 'tool learn-ouvir', type: 'button', 'aria-pressed': 'false' }, icon('sound'), 'Ouvir');
    bt.addEventListener('click', () => {
      const era = falando === bt;
      calar();
      if (era) return;
      const texto = [...sec.querySelectorAll('.learn-body > p, .learn-body li, .learn-body td, .learn-body figcaption')]
        .filter(e => !e.closest('.practice')).map(e => e.textContent.trim()).filter(Boolean).join('. ');
      const fala = new SpeechSynthesisUtterance(`${sec.querySelector('h2').textContent}. ${texto}`);
      fala.lang = 'pt-BR';
      const voz = speechSynthesis.getVoices().find(v => v.lang?.toLowerCase().startsWith('pt-br'));
      if (voz) fala.voice = voz;
      fala.onend = () => { if (falando === bt) calar(); };
      speechSynthesis.speak(fala);
      falando = bt; bt.setAttribute('aria-pressed', 'true');
    });
    return bt;
  }

  // ---------- lição ----------
  function licao({ licao: id }) {
    const lic = licaoPorId(id);
    if (!lic) return null;
    sincronizar();
    progresso.abrir(lic.id);
    const feitos = progresso.feitos();
    const lidas = progresso.lidas();
    const ids = itensDaLicao(lic);
    const resumo = h('small', {});
    const medidor = barra(0, ids.length, 'Progresso da lição');
    const atualizar = () => {
      const f = progresso.feitos();
      const n = ids.filter(x => f.has(x)).length;
      resumo.textContent = n === ids.length ? 'Lição concluída!' : `${n} de ${ids.length} ${itens} feitos`;
      medidor.setAttribute('aria-valuenow', n);
      medidor.firstChild.style.width = `${ids.length ? Math.round((n / ids.length) * 100) : 0}%`;
    };

    const bloco = (b, i, j) => {
      if (LEITURA[b.k]) return LEITURA[b.k](b);
      const base = `${lic.id}:${i}.${j}`;
      if (b.k === 'quiz') {
        return PRATICAS.quiz(b, {
          feitos: b.perguntas.map((_, q) => feitos.has(`${base}.${q}`)),
          onDone: q => { progresso.marcar(`${base}.${q}`); atualizar(); },
        });
      }
      return PRATICAS[b.k](b, { feito: feitos.has(base), onDone: () => { progresso.marcar(base); atualizar(); } });
    };

    const anterior = LICOES[lic.n - 2];
    const seguinte = LICOES[lic.n];
    const irPara = (l, rotulo, cls) => l && h('a', { class: `card card-link learn-pager-${cls}`, href: `#/${rota}/${l.id}` },
      h('small', {}, rotulo), h('strong', {}, `${l.n}. ${l.titulo}`));
    const pular = k => () => { const s = document.getElementById(`sec-${k}`); s?.scrollIntoView({ behavior: 'smooth' }); s?.focus({ preventScroll: true }); };

    // sumário fixo: acompanha a leitura e marca as seções já lidas
    const marca = k => `${lic.id}:${k}`;
    const sumario = h('nav', { class: 'learn-barra', 'aria-label': 'Seções da lição' },
      h('ol', {}, lic.secoes.map((s, k) => h('li', {}, h('button', { class: `tool${lidas.has(marca(k)) ? ' lida' : ''}`, type: 'button', 'data-alvo': `sec-${k}`, onclick: pular(k) },
        h('span', { class: 'learn-barra-n', 'aria-hidden': 'true' }, lidas.has(marca(k)) ? icon('check') : k + 1),
        h('span', {}, s.titulo), lidas.has(marca(k)) && h('span', { class: 'sr-only' }, ' (lida)'))))));

    const secoes = lic.secoes.map((s, i) => {
      const el = h('section', { class: 'panel learn-sec', id: `sec-${i}`, tabindex: '-1' },
        h('div', { class: 'section-head learn-sec-head' }, h('h2', {}, `${i + 1}. ${s.titulo}`)),
        h('div', { class: 'learn-body' }, s.blocos.map((b, j) => bloco(b, i, j))));
      if (cfg.extras) { const ouvir = botaoOuvir(el); if (ouvir) el.firstChild.append(ouvir); }
      return el;
    });

    // anotações do professor (diário): ficam no aparelho e na conta
    let espera;
    const status = h('small', { class: 'field-hint', role: 'status' });
    const diario = cfg.extras && h('section', { class: 'panel learn-diario' },
      h('div', { class: 'section-head' }, h('h2', {}, 'Minhas anotações'), h('p', {}, 'O que funcionou com a sua turma, o que mudar na próxima aula, dúvidas. Só você vê.')),
      h('div', { class: 'field' },
        h('label', { for: `nota-${lic.id}` }, 'Anotações desta lição'),
        h('textarea', { id: `nota-${lic.id}`, rows: 4, maxlength: 4000, oninput: e => { clearTimeout(espera); status.textContent = 'Salvando…'; espera = setTimeout(() => { progresso.anotar(lic.id, e.target.value); status.textContent = `Salvo ${ondeSalva()}.`; }, 600); } }, progresso.nota(lic.id))),
      status);

    // "Use na sua próxima aula": os atalhos da lição para o resto do site
    const usar = (lic.usar || cfg.extras) && h('section', { class: 'panel learn-usar' },
      h('div', { class: 'section-head' }, h('h2', {}, 'Use na sua próxima aula'), h('p', {}, 'Leve o que você estudou para a turma.')),
      lic.usar && h('div', { class: 'learn-usar-grid' }, lic.usar.map(([href, ic, rot, txt], i) => h('a', { class: `card card-link learn-usar-item${i === 0 ? ' primeiro' : ''}`, href },
        h('span', { class: 'learn-usar-ic', 'aria-hidden': 'true' }, icon(ic)), h('strong', {}, rot), h('span', {}, txt)))),
      cfg.extras && h('div', { class: 'cluster' },
        h('a', { class: 'btn plain', href: `#/${rota}/${lic.id}/cola` }, icon('print'), 'Cola de bolso para imprimir')));

    const page = h('article', { class: 'wrap enter learn' },
      h('a', { class: 'back', href: `#/${rota}` }, icon('back'), nome),
      h('header', { class: 'page-header learn-head' },
        h('div', {},
          h('p', { class: 'learn-eyebrow' }, `Lição ${lic.n} de ${LICOES.length} · ${lic.parte.titulo}`),
          h('h1', {}, lic.titulo),
          h('p', {}, lic.resumo),
          h('ul', { class: 'learn-meta' }, conteudo(lic).map(([ic, t]) => h('li', {}, icon(ic), t)))),
        h('div', { class: 'meter learn-meter' }, resumo, medidor)),
      sumario,
      h('div', { class: 'learn-main stack' },
        h('section', { class: 'panel learn-goals' },
          h('div', { class: 'section-head' }, h('h2', {}, 'Nesta lição')),
          h('ul', { class: 'check-list' }, lic.objetivos.map(o => h('li', {}, icon('check'), h('span', {}, o))))),
        secoes,
        usar,
        diario,
        h('nav', { class: 'learn-pager', 'aria-label': 'Outras lições' },
          irPara(anterior, 'Lição anterior', 'prev') ?? h('span'),
          seguinte ? irPara(seguinte, 'Próxima lição', 'next') : h('a', { class: 'card card-link learn-pager-next', href: `#/${rota}` }, h('small', {}, 'Fim da biblioteca'), h('strong', {}, 'Voltar às lições')))));
    atualizar();
    glossario(page.querySelector('.learn-main'));

    // depois de montada: seção atual no sumário, marcas de leitura e a seção pedida pela busca
    requestAnimationFrame(() => {
      if (!document.body.contains(page)) return;
      const botoes = [...sumario.querySelectorAll('button')];
      if ('IntersectionObserver' in window) {
        const atual = new IntersectionObserver(es => {
          const v = es.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
          if (!v) return;
          botoes.forEach(b => b.setAttribute('aria-current', String(b.dataset.alvo === v.target.id)));
          botoes.find(b => b.dataset.alvo === v.target.id)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        }, { rootMargin: '-25% 0px -65% 0px' });
        // lida: a seção passou inteira pela tela (o fim dela passou por baixo das barras fixas)
        const lida = new IntersectionObserver(es => es.forEach(e => {
          if (e.isIntersecting || e.boundingClientRect.top > 0) return;
          const k = Number(e.target.id.slice(4));
          progresso.ler(marca(k));
          const b = botoes[k];
          if (b && !b.classList.contains('lida')) { b.classList.add('lida'); b.firstChild.replaceChildren(icon('check')); b.append(h('span', { class: 'sr-only' }, ' (lida)')); }
          lida.unobserve(e.target);
        }), { rootMargin: '-170px 0px 0px 0px' }); // o topo da tela fica coberto pela barra do site e pelo sumário
        secoes.forEach(s => { atual.observe(s); if (!lidas.has(marca(Number(s.id.slice(4))))) lida.observe(s); });
      }
      let pedida = null;
      try { pedida = sessionStorage.getItem(`${cfg.chave}:secao`); sessionStorage.removeItem(`${cfg.chave}:secao`); } catch { /* sem sessão */ }
      if (pedida?.startsWith(`${lic.id}:`)) setTimeout(pular(Number(pedida.split(':')[1])), 80);
    });
    return page;
  }

  // ---------- cola de bolso (uma folha para levar para a aula) ----------
  function cola({ licao: id }) {
    const lic = licaoPorId(id);
    if (!lic || !cfg.extras) return null;
    const blocos = lic.secoes.flatMap(s => s.blocos);
    const frases = blocos.filter(b => b.k === 'fala').flatMap(b => b.frases);
    const evitar = blocos.filter(b => b.k === 'evite').flatMap(b => b.itens);
    // a cola é de bolso: de cada regra e de cada lembrete, só a primeira frase
    const primeiraFrase = t => t.split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÂÊÔÃÕÀ“])/)[0];
    const regras = blocos.filter(b => b.k === 'regras').flatMap(b => b.itens).map(([tipo, t]) => [tipo, primeiraFrase(t)]);
    const lembrar = blocos.filter(b => b.k === 'nota').map(b => primeiraFrase(b.text.replace(/^\*\*(Dica|Atenção):\*\*\s*/, '')));
    const passos = blocos.filter(b => b.k === 'ol').slice(0, 1).flatMap(b => b.items);
    const caixa = (tit, ic, lista, cls = '') => lista.length > 0 && h('section', { class: `cola-caixa ${cls}` }, h('h2', {}, icon(ic), tit), h('ul', {}, lista.map(x => h('li', {}, ...(Array.isArray(x) ? [seloRegra(x[0]), ' ', ...inline(x[1])] : inline(x))))));
    return h('div', { class: 'wrap enter stack cola-pagina' },
      h('div', { class: 'cluster no-print cola-acoes' },
        h('a', { class: 'back', href: `#/${rota}/${lic.id}` }, icon('back'), 'Voltar à lição'),
        h('button', { class: 'btn', type: 'button', onclick: () => window.print() }, icon('print'), 'Imprimir a cola')),
      h('article', { class: 'cola' },
        h('header', {}, h('small', {}, `${nome} · Lição ${lic.n}`), h('h1', {}, lic.titulo), h('p', {}, lic.resumo)),
        h('div', { class: 'cola-grid' },
          caixa('Nesta aula, eu quero', 'check', lic.objetivos),
          caixa('Passo a passo', 'next', passos),
          caixa('Diga assim', 'chat', frases, 'cola-ok'),
          caixa('Regras e combinados', 'doc', regras),
          caixa('Lembre', 'bulb', lembrar),
          caixa('Evite', 'close', evitar, 'cola-evite')),
        h('footer', {}, `Reino do Xadrez · ${nome} · cola de bolso da lição ${lic.n}`)));
  }

  // ---------- comprovante de conclusão ----------
  function comprovante() {
    if (!cfg.extras) return null;
    const feitos = progresso.feitos();
    const faltam = LICOES.filter(l => { const c = contagem(l, feitos); return !c.total || c.feitos < c.total; });
    if (faltam.length) {
      return h('div', { class: 'wrap enter stack' },
        h('a', { class: 'back', href: `#/${rota}` }, icon('back'), nome),
        h('section', { class: 'panel' }, h('div', { class: 'section-head' }, h('h2', {}, 'Comprovante de conclusão')),
          h('p', {}, `Ainda faltam ${faltam.length} ${faltam.length === 1 ? 'lição' : 'lições'} para gerar o comprovante:`),
          h('ul', { class: 't-bullets' }, faltam.map(l => h('li', {}, h('a', { href: `#/${rota}/${l.id}` }, `Lição ${l.n}: ${l.titulo}`))))));
    }
    const CHAVE_NOME = `${cfg.chave}:nome`;
    let nomeProf = '';
    try { nomeProf = localStorage.getItem(CHAVE_NOME) ?? ''; } catch { /* modo privado */ }
    const alvo = h('strong', { class: 'comp-nome' }, nomeProf || '________________________');
    const data = new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
    const total = LICOES.reduce((s, l) => s + itensDaLicao(l).length, 0);
    return h('div', { class: 'wrap enter stack comp-pagina' },
      h('div', { class: 'no-print stack' },
        h('a', { class: 'back', href: `#/${rota}` }, icon('back'), nome),
        h('div', { class: 'field' }, h('label', { for: 'comp-nome' }, 'Seu nome, como deve aparecer no comprovante'),
          h('input', { id: 'comp-nome', value: nomeProf, maxlength: 80, autocomplete: 'name', oninput: e => { alvo.textContent = e.target.value.trim() || '________________________'; try { localStorage.setItem(CHAVE_NOME, e.target.value.trim()); } catch { /* modo privado */ } } })),
        h('div', { class: 'cluster' }, h('button', { class: 'btn', type: 'button', onclick: () => window.print() }, icon('print'), 'Imprimir ou salvar em PDF'))),
      h('article', { class: 'comprovante' },
        h('p', { class: 'comp-marca' }, 'Reino do Xadrez'),
        h('h1', {}, 'Comprovante de conclusão'),
        h('p', { class: 'comp-texto' }, 'Registramos que ', alvo, ` concluiu as ${LICOES.length} lições e as ${total} situações de sala do curso livre `, h('em', {}, nome), ', da área do professor do site Reino do Xadrez.'),
        h('ol', { class: 'comp-partes' }, PARTES.map(p => h('li', {}, h('strong', {}, p.titulo), ': ', LICOES.filter(l => l.parte.id === p.id).map(l => l.titulo).join('; '), '.'))),
        h('p', { class: 'comp-data' }, `Gerado em ${data}.`),
        h('p', { class: 'comp-aviso' }, 'Este comprovante registra o estudo feito no site. Não é uma certificação oficial, não equivale a curso de formação de professores ou de árbitros e não é emitido por federação de xadrez.')));
  }

  return { indice, licao, cola, comprovante };
}
