// Pratique Xadrez: as seções de prática e de onde vêm os exercícios.
// Os exercícios saem dos mesmos geradores das Atividades (js/gerador) e das perguntas das lições
// de Aprenda a Jogar. O que está fora da apostila oficial fica marcado como complementar.
import { generate } from '../gerador/montar.js';
import { SKILLS, COMPLEMENTARES } from '../gerador/conteudos.js';
import { makeRng, hash } from '../gerador/sorteio.js';
import { LICOES } from '../content/aprenda/index.js';

const TODOS = new Set(Object.keys(SKILLS));
const PECAS = ['peao', 'torre', 'bispo', 'dama', 'cavalo', 'rei'];
// fontes: { s: conteúdo, n: níveis } (geradores) ou { licoes: [...], comp } (perguntas das lições)
const g = (s, n = [0, 1, 2]) => ({ s, n, comp: COMPLEMENTARES.has(s) });

export const SECOES = [
  { id: 'diario', titulo: 'Desafio do dia', icone: 'flag', tam: 5, diario: true,
    texto: 'Cinco exercícios novos por dia, iguais para todos. Faça todo dia e aumente a sua sequência.',
    fontes: ['cores', 'linhas', 'enderecos', ...PECAS, 'xeque', 'mate', 'promocao', 'roque', 'enpassant', 'afogamento', 'material', 'ganho'].map(s => g(s)) },
  { id: 'movimento', titulo: 'Exercícios de movimentação', icone: 'board',
    texto: 'Marque as casas aonde cada peça pode ir e descubra o caminho mais curto.',
    fontes: [...['peao', 'torre', 'bispo', 'dama', 'cavalo'].map(s => g(s, [0, 2])), g('rei', [0, 1])] },
  { id: 'melhor-lance', titulo: 'Encontre o melhor lance', icone: 'target',
    texto: 'Jogue no tabuleiro o lance que dá mate, ganha material ou vence sem empatar.',
    fontes: [g('mate', [1, 2]), g('material', [2]), g('afogamento', [2]), g('enpassant', [2]), g('taticas', [1, 2]), g('mate1'), g('descoberto', [1, 2]), g('duplo', [1])] },
  { id: 'mate', titulo: 'Problemas de xeque-mate', icone: 'crown',
    texto: 'Xeque ou xeque-mate? Mate ou afogamento? E mates para dar no tabuleiro.',
    fontes: [g('mate'), g('afogamento', [0, 2]), g('mate1'), g('pastor', [1])] },
  { id: 'captura', titulo: 'Desafios de captura', icone: 'hand',
    texto: 'O que cada peça pode capturar, o en passant e as trocas que valem a pena.',
    fontes: [...['peao', 'torre', 'bispo', 'dama', 'cavalo'].map(s => g(s, [1])), g('rei', [2]), g('enpassant'), g('material', [1]), g('ganho', [1, 2])] },
  { id: 'ameacas', titulo: 'Identificação de ameaças', icone: 'bulb',
    texto: 'Descubra quem dá xeque, quais casas são seguras para o rei e que tática está na mesa.',
    fontes: [g('xeque'), g('rei', [1]), g('mate', [0]), g('taticas', [0]), g('descoberto', [0]), g('duplo', [2])] },
  { id: 'jogos', titulo: 'Jogos educativos', icone: 'medal', rota: 'pratique/jogos',
    texto: 'Caça às casas, Claro ou escuro e partidas contra o computador.' },
  { id: 'regras', titulo: 'Questionários sobre regras', icone: 'doc',
    texto: 'Montagem, valor das peças, xeque, roque, en passant, promoção, empates e conduta.',
    fontes: [g('montagem'), g('valor'), g('xeque', [0]), g('roque'), g('enpassant', [1]), g('empates'), g('promocao', [1, 2]), g('afogamento', [0, 1]), g('conduta'), g('notacao', [0, 2]), g('guerra'),
      { licoes: ['tabuleiro', 'pecas', 'movimento', 'capturas', 'xeque', 'promocao', 'roque', 'enpassant', 'empates', 'regras'] }] },
  { id: 'geral', titulo: 'Quiz de conhecimentos gerais', icone: 'book', complementar: true,
    texto: 'História do xadrez, abertura, táticas, estratégia, finais e o relógio.',
    fontes: [{ licoes: ['historia', 'abertura', 'taticas', 'estrategia', 'finais'], comp: true }, g('relogio'), g('centro')] },
];
export const secaoPorId = id => SECOES.find(s => s.id === id && s.fontes) ?? null;

/** Perguntas das lições de Aprenda a Jogar no formato de exercício de escolha. */
function perguntasDe(ids) {
  return LICOES.filter(l => ids.includes(l.id)).flatMap(l => l.secoes.flatMap(s => s.blocos.filter(b => b.k === 'quiz').flatMap(b => b.perguntas)).map(q => ({
    kind: 'quiz', title: q.q, text: '', fonte: l.titulo,
    options: q.op.map((label, i) => ({ label, right: i === q.a })),
    explain: q.ex, hint: '',
  })));
}

const hoje = () => new Date().toLocaleDateString('sv-SE'); // AAAA-MM-DD no horário do aparelho
export { hoje };

/** Monta a lista de exercícios de uma seção. comp: incluir o conteúdo complementar. */
export function montar(secao, { comp = false } = {}) {
  const usaComp = comp || secao.complementar;
  const fontes = secao.fontes.filter(f => usaComp || !f.comp);
  const rng = makeRng(secao.diario ? hash(`diario-${hoje()}`) : Math.floor(Math.random() * 2 ** 31));
  const tam = secao.tam ?? 8;
  const perguntas = fontes.filter(f => f.licoes).flatMap(f => perguntasDe(f.licoes));
  const geradores = fontes.filter(f => f.s);
  const vistos = new Set();
  const lista = [];
  for (let tent = 0; lista.length < tam && tent < tam * 12; tent++) {
    // perguntas das lições e geradores com a mesma chance, conforme o que a seção tem
    const usarPergunta = perguntas.length && (!geradores.length || rng.next() < perguntas.length / (perguntas.length + geradores.length * 6));
    let ex = null;
    if (usarPergunta) ex = rng.pick(perguntas);
    else {
      const f = rng.pick(geradores);
      const nivel = rng.pick(f.n);
      try { ex = generate(f.s, nivel, { rng, tone: 't', known: TODOS, tela: true }); } catch { ex = null; }
      if (ex) ex = { ...ex, comp: f.comp };
    }
    if (!ex) continue;
    const chave = `${ex.title}|${ex.fen ?? ''}|${ex.text}`;
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    lista.push(ex);
  }
  return lista;
}
