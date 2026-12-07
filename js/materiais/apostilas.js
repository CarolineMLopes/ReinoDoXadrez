// Apostilas para o aluno, montadas a partir das lições de "Aprenda a Jogar" (texto do próprio site).
// Leitura sai como está; os exercícios interativos viram exercícios de papel, com gabarito calculado.
import { h } from '../core/dom.js';
import { mapFromFen, pieceName } from '../core/game.js';
import { LICOES } from '../content/aprenda/index.js';
import {
  folha, gabarito, p, titulo, nota, lista, tabela, figura, questao, respostas, diagram, inline,
  casasDe, caminho, linhaPt, depois, matesEm1,
} from './papel.js';

const FEM = new Set(['q', 'r']);
/** "a torre de d4", "o cavalo de b1" */
function pecaEm(fen, sq) {
  const c = mapFromFen(fen)[sq];
  const t = c.toLowerCase();
  return `${FEM.has(t) ? 'a' : 'o'} ${pieceName(t)} de ${sq}`;
}
const semPrefixo = t => (t ?? '').replace(/^(Sua vez|Desafio|Demonstração|Defesa \d|Mate em 1|Exemplo)\s*:\s*/i, '');
const lado = fen => (fen.split(' ')[1] === 'b' ? 'Pretas jogam.' : 'Brancas jogam.');

/** Um bloco de leitura em papel. */
function leitura(b) {
  switch (b.k) {
    case 'p': return p(b.text);
    case 'ul': return lista(b.items);
    case 'ol': return lista(b.items, true);
    case 'nota': return nota(b.text);
    case 'tabela': return tabela(b.head, b.rows);
    case 'dia': return figura(b.fen, { arrows: b.arrows, shade: b.shade, ring: b.ring, legenda: b.legenda });
    case 'exemplos': return h('div', { class: 'mat-exemplos' }, b.itens.map(x => h('figure', {},
      diagram(x.fen, { arrows: x.arrows ?? [], shade: x.shade ?? [], ring: x.ring ?? [] }),
      h('figcaption', {}, h('strong', {}, x.t), ' ', inline(x.p)))));
    default: return null;
  }
}

/**
 * Um bloco de prática em papel: devolve [questões, respostas] (cada pergunta do quiz é uma questão).
 * Os blocos que só existem na tela (tabuleiro livre, encontrar casas) ficam de fora.
 */
function pratica(b) {
  if (b.k === 'casas' && b.de) {
    return [[{ q: `${semPrefixo(b.titulo) ? `**${semPrefixo(b.titulo)}.** ` : ''}Marque com um X todas as casas aonde ${pecaEm(b.fen, b.de)} pode ir.`, fen: b.fen }],
      [`Casas: ${casasDe(b.fen, b.de).join(', ')}.`]];
  }
  if (b.k === 'rota') {
    const r = caminho(b.fen, b.de, b.alvo);
    return [[{ q: `Leve ${pecaEm(b.fen, b.de)} até a estrela em no máximo ${b.max} ${b.max === 1 ? 'lance' : 'lances'}. Desenhe o caminho com setas.`, fen: b.fen, dia: { star: [b.alvo] } }],
      [`Um caminho: ${[b.de, ...r].join(' → ')}.`]];
  }
  if (b.k === 'desafio') {
    const fen = b.abre ? depois(b.fen, b.abre) : b.fen;
    const dia = b.abre ? { arrows: [[b.abre.slice(0, 2), b.abre.slice(2, 4)]] } : {};
    const texto = (b.abre ? `As pretas acabaram de jogar (seta). ${b.texto.replace(/^Observe o lance das pretas\.\s*/i, '')}` : b.texto);
    let resp;
    const [primeiro] = b.passos;
    if (primeiro === '#' || primeiro === '+') {
      const mates = primeiro === '#' ? matesEm1(fen) : [];
      resp = mates.length ? mates.join(' ou ') : linhaPt(fen, [b.solucao]);
    } else if (b.passos.length === 1) {
      resp = primeiro.split('|').map(u => linhaPt(fen, [u]).replace(/^\d+\.+\s*/, '')).join(' ou ');
    } else {
      resp = linhaPt(fen, b.passos.map(x => (x === '#' || x === '+') ? b.solucao : x.split('|')[0]));
    }
    return [[{ q: `${/jogam/.test(texto) ? '' : `${lado(fen)} `}${texto}`, fen, dia, linhas: 1 }], [resp]];
  }
  if (b.k === 'quiz') {
    return [b.perguntas.map(q => ({ q: q.q, op: q.op, fen: q.fen, dia: { arrows: q.arrows ?? [], shade: q.shade ?? [] } })),
      b.perguntas.map(q => `${'ABCD'[q.a]}) ${q.op[q.a]}`)];
  }
  return [[], []];
}

/** Monta uma apostila: capa, uma parte por lição (leitura + exercícios) e o gabarito. */
export function apostila({ titulo: nome, sub, licoes, extra }) {
  const lics = licoes.map(id => LICOES.find(l => l.id === id));
  let n = 0;
  const gab = [];
  const partes = lics.map((l, i) => {
    const corpo = l.secoes.map(s => {
      const blocos = s.blocos.map(b => {
        const ler = leitura(b);
        if (ler) return ler;
        const [qs, rs] = pratica(b);
        if (!qs.length) return null;
        const inicio = n + 1;
        rs.forEach(r => gab.push([++n, `${l.titulo}: ${r}`]));
        return h('ol', { class: 'mat-qs', start: inicio }, qs.map(questao));
      }).filter(Boolean);
      return blocos.length ? h('section', { class: 'mat-secao' }, titulo(s.titulo), blocos) : null;
    });
    return folha({ titulo: `${i + 1}. ${l.titulo}`, sub: l.resumo, aluno: false }, corpo);
  });
  const ext = extra ? extra(n, (num, r) => gab.push([num, r])) : null;
  return [
    folha({ titulo: nome, sub, cls: 'mat-capa' },
      h('div', { class: 'mat-capa-in' },
        titulo('Nesta apostila'),
        lista([...lics.map((l, i) => `**${i + 1}. ${l.titulo}:** ${l.resumo}`), ext && `**${lics.length + 1}. ${ext.titulo}**`].filter(Boolean), false),
        nota('Leia com calma, olhe os diagramas e faça os exercícios no próprio papel. As setas mostram os lances; a estrela marca a casa de chegada.'))),
    ...partes,
    ext?.folha,
    gabarito(nome, respostas(gab)),
  ].filter(Boolean);
}

// ---------- treino extra de tática: mates em 1, com resposta pelas regras ----------
const TREINO_MATE = [
  '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
  '1k6/ppp5/8/8/8/5B2/1Q6/1K6 w - - 0 1',
  'kr6/pp6/8/3N4/8/8/8/6K1 w - - 0 1',
  '6k1/8/6K1/8/8/8/8/R7 w - - 0 1',
  '7k/8/6K1/8/8/8/8/5Q2 w - - 0 1',
  'k7/2P5/1K6/8/8/8/8/8 w - - 0 1',
];
const treinoTatica = (n, anotar) => ({
  titulo: 'Treino: encontre o mate',
  folha: folha({ titulo: 'Treino: encontre o mate', sub: 'Em cada posição, as brancas jogam e dão **xeque-mate em um lance**. Desenhe a seta e escreva o lance.', aluno: false },
    h('ol', { class: 'mat-qs cols-2', start: n + 1 }, TREINO_MATE.map((fen, i) => {
      anotar(n + i + 1, `Treino: ${matesEm1(fen).join(' ou ')}`);
      return questao({ q: 'Brancas jogam e dão mate.', fen, linhas: 1 });
    }))),
});

export const APOSTILAS = [
  { id: 'apostila-introducao', titulo: 'Apostila 1: Introdução ao xadrez', resumo: 'A história do jogo, o tabuleiro, as peças e o valor de cada uma.', licoes: ['historia', 'tabuleiro', 'pecas'] },
  { id: 'apostila-movimentos', titulo: 'Apostila 2: Movimentação das peças', resumo: 'Como cada peça anda e captura, a Guerra dos Peões e as trocas.', licoes: ['movimento', 'capturas'] },
  { id: 'apostila-regras', titulo: 'Apostila 3: Regras do jogo', resumo: 'Xeque e xeque-mate, promoção, roque, en passant, empates e conduta.', licoes: ['xeque', 'promocao', 'roque', 'enpassant', 'empates', 'regras'] },
  { id: 'apostila-taticas', titulo: 'Apostila 4: Táticas', resumo: 'Garfo, espeto, cravada e mate em 2, com um treino extra de mates.', licoes: ['taticas'], extra: treinoTatica },
  { id: 'apostila-estrategia', titulo: 'Apostila 5: Estratégias', resumo: 'Abertura, material, peças ativas, rei seguro, peões e os finais.', licoes: ['abertura', 'estrategia', 'finais'] },
].map(a => ({ ...a, sub: a.resumo, gerar: () => apostila(a) }));
