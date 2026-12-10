// Biblioteca de lições (usada por "Aprenda a Jogar" e "Aprenda a Ensinar").
// criarBiblioteca(cfg) devolve as duas telas: o índice (#/<rota>) e a lição (#/<rota>/:licao).
// Cada lição tem texto, diagramas, exemplos, tabuleiros interativos, exercícios e desafios;
// o progresso fica salvo neste navegador, separado por conta e por biblioteca.
//
// cfg: {
//   rota: 'aprenda', nome: 'Aprenda a Jogar', chave: 'aprenda-v1',
//   PARTES, LICOES, licaoPorId, itensDaLicao,
//   hero: { eyebrow, titulo: ['Aprenda a ', 'jogar'], texto, pecas: ['wP', ...], extra: [href, icone, rótulo] },
//   passos: [['Leia', 'texto'], ...],      // a faixa "como funciona"
//   itens: 'exercícios e desafios',        // como chamar o que conta para o progresso
//   liberada: lic => true, plano: 'completo', // opcional: lições fora do plano da conta ganham a etiqueta do plano
// }
import { h, icon } from '../core/dom.js';
import { diagram } from '../components/diagram.js';
import { pieceEl } from '../components/pieces.js';
import { PRATICAS, inline } from '../components/praticar.js';
import { conta } from '../core/conta.js';
import { etiquetaPlano } from '../core/planos.js';

// ---------- blocos de leitura (comuns às bibliotecas) ----------
const LEITURA = {
  p: b => h('p', {}, inline(b.text)),
  ul: b => h('ul', { class: 't-bullets' }, b.items.map(x => h('li', {}, h('span', {}, inline(x))))),
  ol: b => h('ol', { class: 'apo-ol' }, b.items.map(x => h('li', {}, inline(x)))),
  nota: b => h('div', { class: 'callout tip' }, h('p', {}, inline(b.text))),
  tabela: b => h('div', { class: 'table-scroll' }, h('table', { class: 'table' },
    h('thead', {}, h('tr', {}, b.head.map(c => h('th', {}, c)))),
    h('tbody', {}, b.rows.map(r => h('tr', {}, r.map(c => h('td', {}, inline(c)))))))),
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
};

export function criarBiblioteca(cfg) {
  const { rota, nome, PARTES, LICOES, licaoPorId, itensDaLicao } = cfg;
  const itens = cfg.itens ?? 'exercícios e desafios';

  // ---------- progresso ----------
  const chave = () => `${cfg.chave}:${conta.profile?.id ?? 'anon'}`;
  const ler = () => { try { return JSON.parse(localStorage.getItem(chave())) ?? {}; } catch { return {}; } };
  const progresso = {
    feitos: () => new Set(ler().feitos ?? []),
    ultima: () => ler().ultima ?? null,
    marcar(id) { const d = ler(); const s = new Set(d.feitos ?? []); s.add(id); localStorage.setItem(chave(), JSON.stringify({ ...d, feitos: [...s] })); },
    abrir(licao) { localStorage.setItem(chave(), JSON.stringify({ ...ler(), ultima: licao })); },
  };

  const contagem = (licao, feitos) => { const ids = itensDaLicao(licao); return { total: ids.length, feitos: ids.filter(id => feitos.has(id)).length }; };
  const barra = (valor, total, rotulo) => h('div', { class: 'bar', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': total, 'aria-valuenow': valor, 'aria-label': rotulo },
    h('i', { style: `width: ${total ? Math.round((valor / total) * 100) : 0}%` }));

  // ---------- índice ----------
  function indice() {
    const feitos = progresso.feitos();
    const total = LICOES.reduce((s, l) => s + contagem(l, feitos).total, 0);
    const prontos = LICOES.reduce((s, l) => s + contagem(l, feitos).feitos, 0);
    const concluidas = LICOES.filter(l => { const c = contagem(l, feitos); return c.total && c.feitos === c.total; }).length;
    const ultima = licaoPorId(progresso.ultima());
    const proxima = ultima ?? LICOES[0];
    const { hero } = cfg;

    const cartao = l => {
      const c = contagem(l, feitos);
      const ok = c.total > 0 && c.feitos === c.total;
      return h('a', { class: `card card-link learn-card${ok ? ' done' : ''}`, href: `#/${rota}/${l.id}` },
        h('div', { class: 'learn-card-top' },
          h('span', { class: 'learn-num', 'aria-hidden': 'true' }, ok ? icon('check') : l.n),
          h('div', {}, h('small', {}, `Lição ${l.n}`), h('h3', {}, l.titulo))),
        cfg.liberada && !cfg.liberada(l) && h('span', { class: 'cluster' }, etiquetaPlano(cfg.plano)),
        h('p', {}, l.resumo),
        h('div', { class: 'card-foot learn-card-foot' },
          h('div', { class: 'meter' }, h('small', {}, ok ? 'Concluída' : `${c.feitos} de ${c.total} ${itens}`), barra(c.feitos, c.total, `Progresso da lição ${l.n}`)),
          h('span', { class: 'card-go' }, c.feitos ? 'Continuar' : 'Começar', icon('next'))));
    };

    return h('div', { class: 'wrap enter stack learn-index' },
      h('a', { class: 'back', href: '#/professor' }, icon('back'), 'Área do professor'),
      h('section', { class: 'hero' },
        h('div', { class: 'hero-text' },
          h('p', { class: 'hero-eyebrow' }, hero.eyebrow),
          h('h1', {}, hero.titulo[0], h('span', {}, hero.titulo[1])),
          h('p', {}, hero.texto),
          h('div', { class: 'cluster' },
            h('a', { class: 'btn', href: `#/${rota}/${proxima.id}` }, icon('next'), ultima ? `Continuar: lição ${proxima.n}` : 'Começar pela lição 1'),
            hero.extra && h('a', { class: 'btn plain on-dark', href: hero.extra[0] }, icon(hero.extra[1]), hero.extra[2])),
          h('ul', { class: 'hero-facts' },
            h('li', {}, h('strong', {}, LICOES.length), 'lições'),
            h('li', {}, h('strong', {}, total), itens),
            h('li', {}, h('strong', {}, PARTES.length), 'partes'))),
        h('div', { class: 'hero-pieces', 'aria-hidden': 'true' }, hero.pecas.map(pieceEl))),
      h('section', { class: 'panel' },
        h('div', { class: 'section-head' }, h('h2', {}, 'Seu progresso'), h('p', {}, 'O progresso fica salvo neste navegador.')),
        h('div', { class: 'learn-progress' },
          h('div', { class: 'meter' }, h('strong', {}, `${prontos} de ${total} ${itens} feitos`), barra(prontos, total, 'Progresso geral')),
          h('span', { class: 'badge ok' }, `${concluidas} de ${LICOES.length} lições concluídas`))),
      h('ol', { class: 'flow learn-how' }, cfg.passos.map(([t, d]) => h('li', {}, h('strong', {}, t), h('span', {}, d)))),
      PARTES.map((parte, i) => h('section', { class: 'panel' },
        h('div', { class: 'section-head' }, h('h2', {}, `Parte ${i + 1}: ${parte.titulo}`), h('p', {}, parte.texto)),
        // 3 por linha; partes com 2 ou 4 lições ficam com todas lado a lado (sem cartão sozinho)
        h('div', { class: 'learn-grid', style: `--cols: ${[2, 4].includes(parte.licoes.length) ? parte.licoes.length : 3}` }, LICOES.filter(l => l.parte.id === parte.id).map(cartao)))));
  }

  // ---------- lição ----------
  function licao({ licao: id }) {
    const lic = licaoPorId(id);
    if (!lic) return null;
    progresso.abrir(lic.id);
    const feitos = progresso.feitos();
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
    const pular = k => () => document.getElementById(`sec-${k}`)?.scrollIntoView({ behavior: 'smooth' });

    const page = h('article', { class: 'wrap enter learn' },
      h('a', { class: 'back', href: `#/${rota}` }, icon('back'), nome),
      h('header', { class: 'page-header learn-head' },
        h('div', {},
          h('p', { class: 'learn-eyebrow' }, `Lição ${lic.n} de ${LICOES.length} · ${lic.parte.titulo}`),
          h('h1', {}, lic.titulo),
          h('p', {}, lic.resumo)),
        h('div', { class: 'meter learn-meter' }, resumo, medidor)),
      h('div', { class: 'learn-main stack' },
        h('section', { class: 'panel learn-goals' },
          h('div', { class: 'section-head' }, h('h2', {}, 'Nesta lição')),
          h('ul', { class: 'check-list' }, lic.objetivos.map(o => h('li', {}, icon('check'), h('span', {}, o)))),
          h('nav', { class: 'cluster learn-toc', 'aria-label': 'Partes da lição' },
            lic.secoes.map((s, k) => h('button', { class: 'tool', type: 'button', onclick: pular(k) }, `${k + 1}. ${s.titulo}`)))),
        lic.secoes.map((s, i) => h('section', { class: 'panel learn-sec', id: `sec-${i}` },
          h('div', { class: 'section-head' }, h('h2', {}, `${i + 1}. ${s.titulo}`)),
          h('div', { class: 'learn-body' }, s.blocos.map((b, j) => bloco(b, i, j))))),
        h('nav', { class: 'learn-pager', 'aria-label': 'Outras lições' },
          irPara(anterior, 'Lição anterior', 'prev') ?? h('span'),
          seguinte ? irPara(seguinte, 'Próxima lição', 'next') : h('a', { class: 'card card-link learn-pager-next', href: `#/${rota}` }, h('small', {}, 'Fim da biblioteca'), h('strong', {}, 'Voltar às lições')))));
    atualizar();
    return page;
  }

  return { indice, licao };
}
