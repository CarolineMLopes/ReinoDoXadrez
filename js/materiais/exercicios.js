// Folhas de exercícios: identificação das peças, movimentação, xeque-mate e raciocínio lógico.
// Toda resposta que as regras conseguem calcular (casas, capturas, xeque, mate, material, caminhos)
// sai do motor de regras do site, não de texto escrito à mão.
import { h } from '../core/dom.js';
import { START, mapFromFen, fenFromMap, pieceLabel, Game } from '../core/game.js';
import { pieceOutline } from '../components/pieces.js';
import {
  folha, gabarito, p, titulo, tabela, questoes, respostas, svg,
  casasDe, caminho, situacao, SITUACAO, matesEm1, material,
} from './papel.js';

const FEM = new Set(['q', 'r']);
const nomePeca = (fen, sq) => { const c = mapFromFen(fen)[sq]; return pieceLabel({ type: c.toLowerCase(), color: c === c.toUpperCase() ? 'w' : 'b' }); };
const comArtigo = (fen, sq) => { const t = mapFromFen(fen)[sq].toLowerCase(); return `${FEM.has(t) ? 'a' : 'o'} ${nomePeca(fen, sq).split(' ')[0]} de ${sq}`; };
const lista = xs => (xs.length ? xs.join(', ') : 'nenhuma');
const mini = t => svg(pieceOutline(t), 'mat-mini');

// ---------- identificação das peças ----------
const LIGAR = ['N', 'K', 'P', 'Q', 'B', 'R'];
const NOMES = { K: 'Rei', Q: 'Dama', R: 'Torre', B: 'Bispo', N: 'Cavalo', P: 'Peão' };
const NOMES_ABC = ['Bispo', 'Cavalo', 'Dama', 'Peão', 'Rei', 'Torre'];
const QUEM = { fen: 'r3k3/8/2n5/8/4B3/1Q6/3P4/4K3 w - - 0 1', labels: { a8: 'A', e8: 'B', c6: 'C', e4: 'D', b3: 'E', d2: 'F', e1: 'G' } };

function identificacao() {
  return [
    folha({ titulo: 'Ligue a peça ao nome', sub: 'Ligue cada peça ao seu nome com uma linha. Depois, pinte as peças.' },
      h('div', { class: 'mat-ligar' },
        h('ol', {}, LIGAR.map(t => h('li', {}, svg(pieceOutline(t), 'mat-ligar-peca')))),
        h('ul', {}, NOMES_ABC.map((n, i) => h('li', {}, h('b', {}, `${'ABCDEF'[i]}`), n))))),
    folha({ titulo: 'Que peça é esta?', sub: 'Escreva o nome e a cor de cada peça marcada com uma letra.' },
      questoes([{ q: 'Escreva ao lado de cada letra:', fen: QUEM.fen, dia: { labels: QUEM.labels }, extra: h('ul', { class: 'mat-escreva' }, Object.values(QUEM.labels).map(l => h('li', {}, h('b', {}, `${l}:`), h('i')))) }])),
    folha({ titulo: 'A posição inicial', sub: 'Observe a montagem do tabuleiro e responda.' },
      questoes([
        { q: 'Complete a tabela: quantas peças de cada tipo cada jogador tem, e quanto vale cada uma?', fen: START, larga: true,
          extra: tabela(['Peça', 'Quantas', 'Valor (pontos)'], ['Rei', 'Dama', 'Torre', 'Bispo', 'Cavalo', 'Peão'].map(n => [n, '', ''])) },
        { q: 'Quantas peças cada jogador tem no começo da partida?', linhas: 1 },
        { q: 'Em que casa fica a dama branca? E a dama preta?', linhas: 1 },
        { q: 'Quem começa a partida?', op: ['As brancas', 'As pretas', 'Quem tirar a sorte'] },
      ])),
    gabarito('Identificação das peças',
      titulo('Ligue a peça ao nome'), respostas(LIGAR.map((t, i) => [i + 1, `${NOMES[t]} (letra ${'ABCDEF'[NOMES_ABC.indexOf(NOMES[t])]})`])),
      titulo('Que peça é esta?'), respostas(Object.entries(QUEM.labels).map(([sq, l]) => `${l}: ${nomePeca(QUEM.fen, sq)} (${sq})`)),
      titulo('A posição inicial'),
      tabela(['Peça', 'Quantas', 'Valor (pontos)'], [['Rei', '1', 'sem valor de troca'], ['Dama', '1', '10'], ['Torre', '2', '5'], ['Bispo', '2', '3'], ['Cavalo', '2', '3'], ['Peão', '8', '1']]),
      respostas(['Ver a tabela.', '16 peças.', 'Dama branca em d1 (casa clara); dama preta em d8 (casa escura).', 'A) As brancas.'].map((x, i) => [i + 1, x]))),
  ];
}

// ---------- movimentação ----------
const MARCAR = [
  ['8/8/8/8/8/8/4P3/8 w - - 0 1', 'e2'],
  ['8/3p4/8/8/1P1R4/8/8/8 w - - 0 1', 'd4'],
  ['8/8/5p2/8/3B4/8/1P6/8 w - - 0 1', 'd4'],
  ['8/8/5p2/8/3Q4/2PPP3/8/8 w - - 0 1', 'd4'],
  ['8/8/8/3P4/2PNP3/8/8/8 w - - 0 1', 'd4'],
  ['8/8/3k4/8/3K4/8/8/8 w - - 0 1', 'd4'],
];
const ROTAS = [
  ['8/8/8/8/8/8/8/R7 w - - 0 1', 'a1', 'h8', 2],
  ['8/8/8/8/8/8/8/2B5 w - - 0 1', 'c1', 'e7', 2],
  ['8/8/8/8/8/8/8/1N6 w - - 0 1', 'b1', 'd5', 2],
  ['8/8/8/8/8/8/8/K7 w - - 0 1', 'a1', 'd4', 3],
];
const CAPTURAS = [
  ['3q4/3p4/8/1n1R3b/8/8/3P4/8 w - - 0 1', 'd5'],
  ['8/1r6/8/5p2/4B3/8/2n3q1/8 w - - 0 1', 'e4'],
  ['8/8/2p1p3/3q4/3N4/1r6/8/8 w - - 0 1', 'd4'],
  ['8/8/8/3pnb2/4P3/8/8/8 w - - 0 1', 'e4'],
];
const capturasDe = (fen, sq) => { const m = mapFromFen(fen); return casasDe(fen, sq).filter(s => m[s] && m[s] === m[s].toLowerCase()); };

function movimentacao() {
  return [
    folha({ titulo: 'Marque as casas', sub: 'Em cada tabuleiro, marque com um **X** todas as casas aonde a peça pode ir. Lembre: só o cavalo pula; ninguém para na casa de uma peça da mesma cor.' },
      questoes(MARCAR.map(([fen, sq]) => ({ q: `Casas de ${comArtigo(fen, sq)}.`, fen })), 2)),
    folha({ titulo: 'Até a estrela', sub: 'Leve a peça até a estrela no número de lances indicado. Desenhe cada lance com uma seta.' },
      questoes(ROTAS.map(([fen, de, alvo, max]) => ({ q: `Leve ${comArtigo(fen, de)} até a estrela em ${max} lances.`, fen, dia: { star: [alvo] } })), 2)),
    folha({ titulo: 'O que dá para capturar?', sub: 'Circule todas as peças pretas que a peça branca pode capturar **neste lance**.' },
      questoes(CAPTURAS.map(([fen, sq]) => ({ q: `O que ${comArtigo(fen, sq)} pode capturar?`, fen })), 2)),
    gabarito('Exercícios de movimentação',
      titulo('Marque as casas'), respostas(MARCAR.map(([fen, sq]) => `${nomePeca(fen, sq)} de ${sq}: ${casasDe(fen, sq).join(', ')}.`)),
      titulo('Até a estrela'), respostas(ROTAS.map(([fen, de, alvo]) => `Um caminho: ${[de, ...caminho(fen, de, alvo)].join(' → ')}.`)),
      titulo('O que dá para capturar?'), respostas(CAPTURAS.map(([fen, sq]) => `${lista(capturasDe(fen, sq).map(s => `${nomePeca(fen, s)} (${s})`))}.`))),
  ];
}

// ---------- xeque-mate ----------
const CLASSIFICAR = [
  '6k1/6Q1/5K2/8/8/8/8/8 b - - 0 1', '4k3/4R3/8/8/8/8/8/4K3 b - - 0 1', '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1', '4k3/8/8/8/8/8/8/R3K3 b - - 0 1',
  '6rk/5Npp/8/8/8/8/8/K7 b - - 0 1', '3k4/8/8/8/8/8/8/3QK3 b - - 0 1', 'k7/8/1Q6/8/8/8/8/7K b - - 0 1', 'R5k1/5ppp/8/8/8/8/8/6K1 b - - 0 1',
];
export const MATES_EM_1 = [
  '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', '1k6/ppp5/8/8/8/5B2/1Q6/1K6 w - - 0 1', 'kr6/pp6/8/3N4/8/8/8/6K1 w - - 0 1', 'k7/8/1K6/8/8/8/8/7R w - - 0 1',
  '6k1/8/6KQ/8/8/8/8/8 w - - 0 1', 'k7/2P5/1K6/8/8/8/8/8 w - - 0 1', 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 0 1', '7k/8/6K1/8/8/8/8/R7 w - - 0 1',
];
const DEFESAS = ['k3r3/8/8/8/8/8/3B4/4K3 w - - 0 1', 'k7/8/8/8/4r3/8/5N2/4K3 w - - 0 1', '4k3/8/8/b7/8/8/5N2/2R1K3 w - - 0 1'];

/** Separa as defesas legais em fugir, cobrir e capturar (pelas regras). */
function defesas(fen) {
  const g = new Game(fen, 'match');
  const r = { fugir: [], cobrir: [], capturar: [] };
  for (const m of g.allMoves()) {
    const pt = m.san.replace(/[KQRBN]/g, c => ({ K: 'R', Q: 'D', R: 'T', B: 'B', N: 'C' })[c]);
    if (m.captured) r.capturar.push(pt); else if (m.piece === 'k') r.fugir.push(pt); else r.cobrir.push(pt);
  }
  return r;
}

function xequeMate() {
  const OPS = ['Xeque', 'Xeque-mate', 'Afogamento (empate)', 'Nenhum deles'];
  return [
    folha({ titulo: 'Xeque, xeque-mate ou afogamento?', sub: 'É a vez das **pretas**. Marque o que está acontecendo com o rei preto. Para ter certeza, teste: ele foge? Alguém cobre? Alguém captura?' },
      questoes(CLASSIFICAR.map(fen => ({ q: 'O rei preto está em:', fen, op: OPS })), 2)),
    folha({ titulo: 'Mate em 1', sub: 'As **brancas** jogam e dão **xeque-mate em um lance**. Desenhe a seta e escreva o lance.' },
      questoes(MATES_EM_1.map(fen => ({ q: 'Brancas jogam e dão mate.', fen, linhas: 1 })), 2)),
    folha({ titulo: 'Como sair do xeque?', sub: 'O rei branco está em xeque. Escreva **um lance** que salve o rei e o nome da defesa: **fugir**, **cobrir** ou **capturar**.' },
      questoes(DEFESAS.map(fen => ({ q: 'Brancas jogam e saem do xeque.', fen, linhas: 2 })), 1)),
    gabarito('Exercícios de xeque-mate',
      titulo('Xeque, xeque-mate ou afogamento?'), respostas(CLASSIFICAR.map(fen => SITUACAO[situacao(fen)])),
      titulo('Mate em 1'), respostas(MATES_EM_1.map(fen => matesEm1(fen).join(' ou '))),
      titulo('Como sair do xeque?'), respostas(DEFESAS.map(fen => { const d = defesas(fen); return `Fugir: ${lista(d.fugir)}. Cobrir: ${lista(d.cobrir)}. Capturar: ${lista(d.capturar)}.`; }))),
  ];
}

// ---------- raciocínio lógico ----------
const ENIGMAS = [
  ['Ando em “L” e sou a única peça que pula as outras.', 'Cavalo'],
  ['Ando uma casa por vez e nunca posso ficar em xeque.', 'Rei'],
  ['Ando na diagonal e nunca mudo de cor.', 'Bispo'],
  ['Ando para frente e capturo na diagonal. Quando chego ao fim, viro outra peça.', 'Peão'],
  ['Junto o movimento da torre e o do bispo.', 'Dama'],
  ['Ando em linha reta e faço o roque junto com o rei.', 'Torre'],
];
const CONTAR = ['r3r1k1/5ppp/2n5/8/8/8/5PPP/3Q1RK1 w - - 0 1', '6k1/pp3ppp/8/3b4/8/2N5/PPP2PPP/6K1 w - - 0 1'];
const VF = [
  ['O bispo que começa numa casa clara fica em casas claras a partida inteira.', true],
  ['O cavalo sempre chega a uma casa de cor diferente da casa de onde saiu.', true],
  ['O rei pode capturar uma peça que está protegida.', false],
  ['Todo xeque é xeque-mate.', false],
  ['Num tabuleiro vazio, a torre alcança o mesmo número de casas no canto e no centro.', true],
  ['O peão pode andar para trás.', false],
];
const SEQ = [['P', 'P', 'N', 'P', 'P', 'N', 'P', 'P'], ['R', 'B', 'Q', 'R', 'B', 'Q', 'R']];
const SEQ_RESP = ['N', 'B'];

function raciocinio() {
  const passos = (fen, de, alvo) => caminho(fen, de, alvo).length;
  const vazio = (t, sq) => casasDe(`${fenAt(t, sq)} w - - 0 1`, sq).length;
  return [
    folha({ titulo: 'Quem sou eu?', sub: 'Leia a pista e escreva o nome da peça.' },
      questoes(ENIGMAS.map(([q]) => ({ q, linhas: 1 })), 2),
      titulo('Complete a sequência'), p('Descubra o padrão e desenhe (ou escreva) a peça que falta.'),
      SEQ.map(s => h('div', { class: 'mat-seq' }, s.map(mini), h('span', { class: 'mat-seq-falta' }, '?')))),
    folha({ titulo: 'Conte e compare', sub: 'Valores: peão 1, cavalo 3, bispo 3, torre 5, dama 10. O rei não entra na conta.' },
      questoes([
        ...CONTAR.map(fen => ({ q: 'Some os pontos de cada lado. Quem está na frente? Por quantos pontos?', fen, linhas: 2 })),
        { q: 'Em quantos lances, no mínimo, o cavalo vai de a1 até a estrela em h8?', fen: '8/8/8/8/8/8/8/N7 w - - 0 1', dia: { star: ['h8'] }, linhas: 1 },
        { q: 'Num tabuleiro vazio, quantas casas o bispo alcança em a1? E em d4? Onde ele é mais forte?', linhas: 2 },
      ])),
    folha({ titulo: 'Verdadeiro ou falso?', sub: 'Escreva **V** para verdadeiro ou **F** para falso. Se for falso, explique por quê.' },
      questoes(VF.map(([q]) => ({ q, op: ['Verdadeiro', 'Falso'], linhas: 1 })), 1)),
    gabarito('Raciocínio lógico',
      titulo('Quem sou eu?'), respostas(ENIGMAS.map(([, r]) => r)),
      titulo('Complete a sequência'), respostas(SEQ_RESP.map(t => NOMES[t])),
      titulo('Conte e compare'), respostas([
        ...CONTAR.map(fen => { const m = material(fen); const d = m.w - m.b; return `Brancas ${m.w}, pretas ${m.b}: ${d === 0 ? 'empate em material' : `${d > 0 ? 'brancas' : 'pretas'} na frente por ${Math.abs(d)} ${Math.abs(d) === 1 ? 'ponto' : 'pontos'}`}.`; }),
        `${passos('8/8/8/8/8/8/8/N7 w - - 0 1', 'a1', 'h8')} lances.`,
        `Em a1: ${vazio('B', 'a1')} casas; em d4: ${vazio('B', 'd4')} casas. O bispo é mais forte no centro.`,
      ]),
      titulo('Verdadeiro ou falso?'), respostas(VF.map(([, v]) => (v ? 'Verdadeiro' : 'Falso')))),
  ];
}
const fenAt = (t, sq) => fenFromMap({ [sq]: t });

export const EXERCICIOS = [
  { id: 'identificacao', titulo: 'Exercícios de identificação das peças', publico: '1º ao 3º ano', resumo: 'Ligar a peça ao nome, reconhecer peças num diagrama e completar a tabela da posição inicial.', gerar: identificacao },
  { id: 'movimentacao', titulo: 'Exercícios de movimentação', publico: 'Todas as idades', resumo: 'Marcar as casas de cada peça, levar a peça até a estrela e descobrir o que dá para capturar.', gerar: movimentacao },
  { id: 'xeque-mate', titulo: 'Exercícios de xeque-mate', publico: 'Todas as idades', resumo: 'Xeque, mate ou afogamento; oito mates em 1; as três defesas do xeque.', gerar: xequeMate },
  { id: 'raciocinio', titulo: 'Atividades de raciocínio lógico', publico: '3º ano em diante', resumo: 'Enigmas, sequências, contagem de material, caminho mais curto e verdadeiro ou falso.', gerar: raciocinio },
];
