// Geradores: xeque, mates, regras especiais, táticas, finais e aberturas.
// Toda posição é conferida pelo chess.js antes de virar exercício.
import { START, SQUARES, pieceName } from '../core/game.js';
import { at, col, row, ray, dist, scatter, fenOf, legal, attempt, gameOf, moved, mates, matesInTwo, say, art, cap, EDGE } from './sorteio.js';
import { by, quiz, squares } from './basicos.js';
import { notation, opening } from '../content/abertura.js';
import { LINE } from '../content/ano2/abertura.js';
import { ING, ITA, SIC } from '../content/em2/aberturas.js';
import { READY, THREAT, THREAT_F3, EARLY } from '../content/ano2/pastorzinho.js';

const R = (c, list) => c.rng.pick(list);
const YES = ['Sim', 'Não'];
const yn = (c, o) => quiz(c, { ...o, keep: YES, options: o.yes ? ['Sim', ['Não', o.whyNo]] : ['Não', ['Sim', o.whyYes]] });
const bank = list => c => { const [title, right, wrong, hint, explain, extra] = R(c, list); return quiz(c, { title, options: [right, ...wrong.map(w => (Array.isArray(w) ? w : [w, explain]))], hint, explain, ...extra }); };
const move = o => ({ kind: 'move', mode: 'match', ...o, key: o.accept.map(say).join('; ou ') });

/** O que houve de errado com um lance que deveria dar mate. */
const whyMate = (mv, g) => {
  const st = g.status();
  if (st === 'stalemate') return 'Afogou! O rei não está em xeque e não tem lance: seria empate.';
  if (st === 'check') return `É xeque, mas há defesa: ${say(g.allMoves()[0])}.`;
  return 'Esse lance não dá xeque.';
};

// ---------- xeque ----------
const ATT = ['r', 'b', 'q', 'n', 'p'];
function checkPosition(c, want, extra = 1) {
  return attempt(() => {
    const spec = [['K'], ['k']];
    for (let i = 0; i < extra; i++) spec.push([R(c, ATT.filter(t => c.types.has(t)))]);
    if (c.rng.chance(.6)) spec.push([R(c, ['P', 'B', 'N'])]);
    const fen = fenOf(scatter(c.rng, spec));
    if (!legal(fen)) return null;
    const g = gameOf(fen);
    const inCheck = g.chess.isCheck();
    return inCheck === want && { fen, g, k: g.kingSquare('w'), by: g.chess.attackers(g.kingSquare('w'), 'b') };
  }, 600);
}
const xeque = [
  c => {
    const want = c.rng.chance(.5);
    const p = checkPosition(c, want, c.tone === 'k' ? 1 : 2);
    if (!p) return null;
    return yn(c, { title: 'O rei branco está em xeque?', text: by(c, { k: 'Olhe bem: tem perigo para o rei?', d: 'Analise as linhas que chegam ao rei.' }), fen: p.fen, marks: { ring: [p.k] }, yes: want, whyNo: `Está em xeque: ${p.by[0] ? `a peça de ${p.by[0]} o ataca` : ''}.`, whyYes: 'Nenhuma peça preta alcança o rei.', hint: 'Siga o caminho de cada peça preta até o rei.', explain: want ? `A peça de ${p.by.join(' e ')} dá xeque.` : 'Nenhuma peça preta ataca o rei.' });
  },
  c => {
    const p = attempt(() => { const x = checkPosition(c, true, 3); return x?.by.length === 1 && x; }, 10);
    if (!p) return null;
    return squares({ title: 'Quem dá xeque?', text: by(c, { k: 'Mostre a peça preta que está atacando o rei branco.', d: 'Marque a peça que dá xeque.' }), fen: p.fen, marks: { ring: [p.k] }, answer: p.by, hint: 'Comece no rei e siga as linhas e os saltos.', why: s => (p.g.piece(s)?.color === 'b' ? `A peça de ${s} não alcança o rei.` : `Em ${s} não há peça preta.`), explain: `O xeque vem de ${p.by[0]}.` });
  },
  c => {
    const p = attempt(() => { const x = checkPosition(c, true, 2); const n = x?.g.allMoves().length; return n >= 1 && n <= 4 && { ...x, n }; }, 20);
    if (!p) return null;
    const list = p.g.allMoves();
    return quiz(c, { title: 'Quantas defesas?', text: 'Quantos **lances legais** salvam o rei branco deste xeque?', fen: p.fen, marks: { ring: [p.k] }, keep: ['1', '2', '3', '4', '5', '6'], options: [p.n, ...[1, 2, 3, 4, 5].filter(n => n !== p.n).slice(0, 3).map(n => [n, 'Teste de novo: fugir, cobrir e capturar.'])], hint: 'Teste as três respostas: fugir, cobrir e capturar.', explain: `São ${p.n}: ${list.map(say).join('; ')}.` });
  },
];

// ---------- mate ----------
/** Posição com mate em um. opt: {white:[peças], pawns, max, checks, stale} */
function mateOne(c, opt) {
  return attempt(() => {
    const k = R(c, EDGE);
    const spec = [['k', [k]], ['K', SQUARES.filter(s => dist(s, k) > 1 && (!opt.near || dist(s, k) <= opt.near))], ...opt.white.map(p => [p])];
    if (opt.pawns) for (let i = 0; i < opt.pawns; i++) spec.push(['p', SQUARES.filter(s => dist(s, k) === 1 && row(s) > 1 && row(s) < 8)]);
    const map = scatter(c.rng, spec);
    if (!map) return null;
    const fen = fenOf(map);
    if (!legal(fen)) return null;
    const all = gameOf(fen).allMoves();
    const sols = all.filter(m => m.san.endsWith('#'));
    if (!sols.length || sols.length > (opt.max ?? 3)) return null;
    if (opt.checks && all.filter(m => m.san.endsWith('+')).length < opt.checks) return null;
    if (opt.stale && !all.some(m => moved(fen, m).status() === 'stalemate')) return null;
    return { fen, sols };
  }, opt.tries ?? 500);
}
const mateMove = (c, p, title, text) => p && move({ title, text, fen: p.fen, accept: p.sols, why: whyMate, hint: `Comece olhando os lances de ${[...new Set(p.sols.map(m => pieceName(m.piece)))].join(' e ')}.`, explain: `${cap(p.sols.map(say).join('; ou '))}. O rei não consegue fugir, cobrir nem capturar.` });
const mateText = c => by(c, { k: 'Encontre o lance que **termina** a partida!', d: 'Encontre o **xeque-mate em um lance**.', t: 'Mate em **1**. Confira: o rei consegue fugir, cobrir ou capturar?' });

function classified(c, want, white, extra = []) {
  return attempt(() => {
    const k = R(c, EDGE);
    const fen = fenOf(scatter(c.rng, [['k', [k]], ['K', SQUARES.filter(s => dist(s, k) > 1 && dist(s, k) <= 4)], ...white.map(p => [p]), ...extra.map(p => [p])]), 'b');
    return legal(fen) && gameOf(fen).status() === want && fen;
  }, 900);
}
const CLASS = { check: 'Xeque', mate: 'Xeque-mate', stalemate: 'Afogamento', none: 'Nenhum deles' };
const WHY = { check: 'É xeque, mas existe defesa.', mate: 'Está em xeque e não há defesa.', stalemate: 'Não está em xeque e não tem lance legal.', none: 'Não está em xeque e ainda tem lances.' };
const classify = (c, ids, white, title) => {
  const want = R(c, ids);
  const fen = classified(c, want, white);
  if (!fen) return null;
  const labels = ids.map(i => CLASS[i]);
  return quiz(c, { title, text: by(c, { k: 'É a vez das **pretas**. O rei preto está em perigo? Ele tem saída?', d: 'É a vez das **pretas**. O que aconteceu?' }), fen, keep: labels, options: [CLASS[want], ...ids.filter(i => i !== want).map(i => [CLASS[i], WHY[want]])], hint: 'Duas perguntas: está em xeque? Tem lance legal?', explain: WHY[want] });
};
const mate = [
  c => classify(c, ['check', 'mate'], [R(c, ['Q', 'R'])].concat(c.rng.chance(.5) ? ['R'] : []), 'Xeque ou xeque-mate?'),
  c => mateMove(c, mateOne(c, { white: R(c, [['R', 'R'], ['Q'], ['Q', 'R'], ['Q', 'B']]), near: 5, max: 3 }), 'Mate em um', mateText(c)),
  c => mateMove(c, mateOne(c, { white: R(c, [['Q', 'N'], ['R', 'B', 'N'], ['Q', 'R'], ['R', 'R', 'B']]), near: 6, pawns: c.tone === 'k' ? 0 : 2, max: 1, checks: c.tone === 'k' ? 1 : 3 }), 'Mate em um: só uma solução', mateText(c)),
];

const inTwo = (c, white, near) => {
  const p = attempt(() => {
    const k = R(c, EDGE);
    const fen = fenOf(scatter(c.rng, [['k', [k]], ['K', SQUARES.filter(s => dist(s, k) > 1 && dist(s, k) <= near)], ...white.map(x => [x])]));
    if (!legal(fen) || mates(fen).length) return null;
    if (gameOf(fen).chess.moves().length > 40) return null;
    const sols = matesInTwo(fen);
    return sols.length >= 1 && sols.length <= 2 && { fen, sols };
  }, 60);
  return p && move({ title: 'Mate em dois', text: by(c, { k: 'Encontre o **primeiro** lance: no próximo, é mate!', d: 'Encontre o **primeiro lance** que força o mate em dois.', t: 'Mate em **2**. Indique o primeiro lance e calcule as respostas.' }), fen: p.fen, accept: p.sols, hint: `Pense em ${pieceName(p.sols[0].piece)}: deixe o rei preto com poucas casas.`, why: (mv, g) => (g.status() === 'stalemate' ? 'Afogou: seria empate.' : `As pretas respondem ${say(g.allMoves()[0] ?? mv)} e não há mate no lance seguinte em todas as variantes.`), explain: `${p.sols.map(say).join('; ou ')}: contra qualquer resposta há mate no lance seguinte.` });
};

const escadinha = [
  c => (c.rng.chance(.5) ? bank([
    ['Na escadinha, o que faz cada torre?', 'Uma bloqueia a fileira e a outra dá xeque', ['As duas dão xeque', 'As duas protegem o rei'], 'Elas se alternam.', 'Uma torre bloqueia a fileira e a outra dá xeque na fileira seguinte.'],
    ['O rei atacou a torre. O que fazer?', 'Afastá-la o máximo possível na mesma fileira', ['Deixá-la ali', 'Trocá-la por um peão'], 'Longe do rei ela bloqueia do mesmo jeito.', 'A torre vai para a coluna a ou h, mantendo o bloqueio.'],
    ['Para onde a escadinha leva o rei?', 'Para a borda do tabuleiro', ['Para o centro', 'Para o seu rei'], 'O mate acontece na última linha.', 'O rei é empurrado até a borda.'],
  ])(c) : mateMove(c, mateOne(c, { white: ['R', 'R'], max: 2 }), 'Último degrau', mateText(c))),
  c => mateMove(c, mateOne(c, { white: c.rng.chance(.5) ? ['R', 'R'] : ['Q', 'R'], max: 2, checks: 1 }), 'Complete a escadinha', mateText(c)),
  c => inTwo(c, ['R', 'R'], 7),
];
const mdama = [
  c => (c.rng.chance(.4) ? bank([
    ['Quem ajuda a dama a dar o mate?', 'O rei', ['O peão', 'Ninguém'], 'Ela precisa de apoio.', 'A dama sozinha não dá mate: o rei a protege.'],
    ['Qual é o primeiro passo do mate com dama?', 'Cortar a fileira logo abaixo do rei adversário', ['Dar xeque', 'Encostar a dama no rei'], 'Na posição da apostila: Da3.', 'A dama domina a fileira de baixo e o rei adversário só pode subir.'],
    ['Os reis estão em “L” e é a sua vez. O que fazer?', 'Mover a dama uma casa na mesma fileira', ['Dar xeque', 'Afastar o rei'], 'Dar um tempo.', 'A dama passa a vez sem soltar o corte e o rei adversário entra na frente do seu.'],
    ['O que evitar no mate de dama?', 'O afogamento', ['O xeque', 'O roque'], 'Seria empate.', 'Se o rei ficar sem lances e sem xeque, é empate.'],
  ])(c) : mateMove(c, mateOne(c, { white: ['Q'], near: 2, max: 3 }), 'Mate de dama', mateText(c))),
  c => classify(c, ['mate', 'stalemate'], ['Q'], 'Mate ou afogamento?'),
  c => mateMove(c, mateOne(c, { white: ['Q'], near: 3, max: 2, stale: true, tries: 900 }), 'Mate sem afogar', by(c, { k: 'Dê mate. Cuidado: um lance **empata**!', d: 'Dê mate em um. Atenção: há um lance que **afoga**.' })),
];
const mtorre = [
  c => (c.rng.chance(.4) ? bank([
    ['O que é a oposição?', 'Reis frente a frente, com uma casa no meio', ['Torre ao lado do rei', 'Rei no canto'], 'Pense nos dois reis.', 'Na oposição, o rei tira as casas da frente.'],
    ['Para que serve mover a torre só uma casa na mesma fileira?', 'Dar um tempo: passar a vez ao adversário', ['Dar xeque', 'Capturar'], 'Ele obriga o outro a andar.', 'A torre espera sem soltar o corte.'],
    ['Existe beijo fatal no mate com torre?', 'Não: o mate é à distância, na borda', ['Sim, como com a dama'], 'O rei capturaria a torre colada?', 'Com a torre, o mate é sempre à distância, com os reis em oposição.'],
  ])(c) : mateMove(c, mateOne(c, { white: ['R'], near: 2, max: 2 }), 'Mate de torre', mateText(c))),
  c => {
    const want = c.rng.chance(.5);
    const p = attempt(() => {
      const a = R(c, SQUARES);
      const b = R(c, SQUARES.filter(s => dist(s, a) === 2));
      const opp = (col(a) === col(b) && Math.abs(row(a) - row(b)) === 2) || (row(a) === row(b) && Math.abs(col(a) - col(b)) === 2);
      if (opp !== want) return null;
      const map = scatter(c.rng, [['K', [a]], ['k', [b]], ['R']]);
      const fen = fenOf(map);
      return legal(fen) && { fen, a, b };
    });
    return p && yn(c, { title: 'Os reis estão em oposição?', fen: p.fen, marks: { ring: [p.a, p.b] }, yes: want, whyNo: 'Estão frente a frente, com uma casa no meio.', whyYes: 'Não estão na mesma linha com uma casa no meio.', hint: 'Mesma coluna ou fileira, com exatamente uma casa entre eles.', explain: want ? 'Frente a frente, com uma casa no meio: oposição.' : 'Falta estar na mesma linha, com uma casa no meio.' });
  },
  c => inTwo(c, ['R'], 3),
];
const afogamento = [
  c => classify(c, ['mate', 'stalemate'], [R(c, ['Q', 'R'])], 'Xeque-mate ou afogamento?'),
  c => {
    const want = c.rng.chance(.5);
    const fen = attempt(() => {
      const x = classified(c, want ? 'none' : 'stalemate', ['Q'], want && c.rng.chance(.5) ? ['p'] : []);
      return x;
    }, 3);
    return fen && yn(c, { title: 'As pretas têm algum lance legal?', text: by(c, { k: 'É a vez das pretas. Dá para jogar?', d: 'É a vez das **pretas**. Confira todas as peças.' }), fen, yes: want, whyNo: `Têm, sim: ${say(gameOf(fen).allMoves()[0] ?? { piece: 'k', from: '', to: '' })}.`, whyYes: 'Nenhuma peça preta pode se mover.', hint: 'Teste o rei e depois as outras peças.', explain: want ? `Por exemplo: ${say(gameOf(fen).allMoves()[0])}.` : 'Sem xeque e sem lance: afogamento.' });
  },
  c => mateMove(c, mateOne(c, { white: ['Q'], near: 3, max: 2, stale: true, tries: 900 }), 'Vença sem empatar', 'Dê mate em um. Um dos lances **afoga**: cuidado!'),
];

// ---------- pastorzinho ----------
const legalOnes = (fen, ids) => gameOf(fen).allMoves().filter(m => ids.includes(m.from + m.to));
const pastor = [
  c => (c.rng.chance(.5)
    ? squares({ title: 'O ponto fraco', text: 'Marque a casa das **pretas** que o Pastorzinho ataca.', fen: START, answer: ['f7'], hint: 'No começo, só o rei a defende.', why: s => `${s} não é o alvo: procure a casa defendida só pelo rei.`, explain: 'f7 só é defendida pelo rei.' })
    : bank([['Quais peças atacam f7 no Pastorzinho?', 'Dama e bispo', ['Duas torres', 'Cavalo e rei'], 'Uma ataca e a outra protege.', 'A dama captura e o bispo a protege.'], ['Por que o rei não captura a dama em f7?', 'O bispo a protege', ['Ela está longe', 'É proibido capturar a dama'], 'Quem mira f7 de longe?', 'O bispo de c4 protege a dama.'], ['Para onde vai o bispo das brancas?', 'c4', ['b5', 'e2'], 'Dali ele mira f7.', 'Em c4, o bispo mira f7.']])(c)),
  c => { const fen = R(c, [READY, 'r1bqkbnr/1ppp1ppp/p1n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 0 4']); return mateMove(c, { fen, sols: mates(fen) }, 'Execute o Pastorzinho', mateText(c)); },
  c => {
    const [fen, ids, text] = R(c, [[THREAT, ['g7g6', 'd8e7', 'd8f6'], 'As brancas ameaçam mate em f7.'], [THREAT_F3, ['g8f6', 'd8e7', 'd8f6'], 'A dama ameaça f7 de novo.'], [EARLY, ['g8f6'], 'Impeça a dama de ir a h5.']]);
    return move({ title: 'Defenda-se', text: `${text} Vez das **pretas**: qual é uma boa defesa?`, fen, orientation: 'b', accept: legalOnes(fen, ids), hint: 'Feche o caminho ou proteja f7.', why: (mv, g) => (mates(g.fen).length ? `Não defende: as brancas dão mate com ${say(mates(g.fen)[0])}.` : 'Evita o mate imediato, mas há defesa melhor.'), explain: `Boas defesas: ${legalOnes(fen, ids).map(say).join('; ')}.` });
  },
];

// ---------- roque ----------
function castleBoard(c, blacks) {
  return attempt(() => {
    const map = { e1: 'K', a1: 'R', h1: 'R' };
    if (c.rng.chance(.4)) map[R(c, ['b1', 'c1', 'd1', 'f1', 'g1'])] = R(c, ['B', 'N']);
    const spec = [['k', SQUARES.filter(s => row(s) >= 6)]];
    for (let i = 0; i < blacks; i++) spec.push([R(c, ['r', 'b', 'q', 'n']), SQUARES.filter(s => row(s) > 1)]);
    const extra = scatter(c.rng, spec);
    if (Object.keys(extra).some(s => map[s])) return null;
    const fen = fenOf({ ...map, ...extra }, 'w', 'KQ - 0 1');
    if (!legal(fen)) return null;
    const ms = gameOf(fen).allMoves();
    return { fen, k: ms.some(m => m.flags.includes('k')), q: ms.some(m => m.flags.includes('q')) };
  });
}
const roque = [
  bank([
    ['Quantas casas o rei anda no roque?', 'Duas', ['Uma', 'Três'], 'Nos dois roques é igual.', 'O rei anda duas casas na direção da torre.'],
    ['Quais peças participam do roque?', 'Rei e torre', ['Rei e dama', 'Torre e bispo'], 'São duas peças em um lance.', 'O rei e uma torre.'],
    ['O rei se moveu e voltou. E o roque?', 'Está perdido', ['Ainda pode', 'Só o maior'], 'Ele já se moveu.', 'Se o rei se move, não há mais roque.'],
    ['Pode-se rocar para fugir do xeque?', 'Não', ['Sim', 'Só o menor'], 'O rei precisa sair do xeque de outro modo.', 'Em xeque, não se faz o roque.'],
    ['Em que casa o rei branco termina no roque menor?', 'g1', ['f1', 'h1', 'c1'], 'Duas casas para a direita.', 'De e1 para g1.'],
    ['Em que casa o rei branco termina no roque maior?', 'c1', ['d1', 'b1', 'g1'], 'Duas casas para a esquerda.', 'De e1 para c1.'],
    ['No roque maior, b1 está atacada. Pode rocar?', 'Sim: só a torre passa por b1', ['Não', 'Só depois de cobrir b1'], 'Quem passa por b1?', 'A restrição vale para as casas do rei: d1 e c1.'],
  ]),
  c => {
    const side = R(c, ['k', 'q']);
    const want = c.rng.chance(.5);
    const p = attempt(() => { const x = castleBoard(c, 1); return x && x[side] === want && x; }, 60);
    return p && yn(c, { title: `As brancas podem fazer o roque ${side === 'k' ? 'menor' : 'maior'}?`, text: 'Rei e torres ainda **não se moveram**.', fen: p.fen, yes: want, whyNo: 'O caminho está livre e o rei não passa por casa atacada.', whyYes: 'Há peça no caminho, xeque ou casa atacada no caminho do rei.', hint: 'Confira: caminho livre, xeque, e as casas por onde o rei passa.', explain: want ? 'Nada impede.' : 'Algum dos impedimentos temporários está presente.' });
  },
  c => {
    const p = castleBoard(c, 2);
    if (!p) return null;
    const label = p.k && p.q ? 'Os dois' : p.k ? 'Só o menor' : p.q ? 'Só o maior' : 'Nenhum';
    const all = ['Só o menor', 'Só o maior', 'Os dois', 'Nenhum'];
    return quiz(c, { title: 'Quais roques são possíveis?', text: 'Rei e torres brancas ainda **não se moveram**.', fen: p.fen, keep: all, options: [label, ...all.filter(x => x !== label).map(x => [x, `Confira os dois lados. Menor: ${p.k ? 'possível' : 'impedido'}. Maior: ${p.q ? 'possível' : 'impedido'}.`])], hint: 'Analise cada lado separadamente.', explain: `Menor: ${p.k ? 'possível' : 'impedido'}. Maior: ${p.q ? 'possível' : 'impedido'}.` });
  },
];

// ---------- empates ----------
const empates = [
  c => {
    const [w, ok] = R(c, [[[], false], [['B'], false], [['N'], false], [['R'], true], [['Q'], true], [['P'], true]]);
    const fen = attempt(() => { const f = fenOf(scatter(c.rng, [['K'], ['k'], ...w.map(p => [p])])); return legal(f) && gameOf(f).status() !== 'mate' && f; });
    return fen && yn(c, { title: 'Ainda é possível dar mate?', text: 'Considere o material que está no tabuleiro.', fen, yes: ok, whyNo: 'Com esse material ainda se pode dar mate.', whyYes: 'Com esse material o mate é impossível.', hint: 'Rei sozinho, rei e bispo, ou rei e cavalo não dão mate.', explain: ok ? 'Há material suficiente (um peão pode ser promovido).' : 'Falta de material: empate.' });
  },
  c => classify(c, ['mate', 'stalemate', 'none'], ['Q'], 'O que aconteceu?'),
  bank([
    ['O que zera a contagem dos 50 lances?', 'Captura ou lance de peão', ['Xeque', 'Roque'], 'São dois acontecimentos.', 'Captura ou movimento de peão.'],
    ['Quantas vezes a posição deve se repetir?', 'Três', ['Duas', 'Cinquenta'], 'Conte também a primeira.', 'Três vezes, com o mesmo lado a jogar.'],
    ['A repetição precisa ser em lances seguidos?', 'Não', ['Sim'], 'O que vale é a posição.', 'Importa quantas vezes a posição apareceu.'],
    ['A partir de quando se pode propor o empate por acordo?', 'Depois de 15 lances de cada lado', ['A qualquer momento', 'Depois de 5 lances de cada lado'], 'Conte os lances das brancas e das pretas.', 'Só depois de 15 lances das brancas e 15 das pretas.'],
    ['Depois de 15 lances de cada lado, quando se propõe o empate por acordo?', 'Depois de fazer o próprio lance e antes de apertar o relógio', ['Na vez do adversário', 'Antes de fazer o lance'], 'Primeiro jogue.', 'Propõe-se depois de jogar e antes de apertar o relógio.'],
    ['Você está perdendo. Que empate pode buscar sem depender do outro?', 'Xeque perpétuo ou afogamento', ['Acordo', 'Falta de material com muitas peças'], 'Acordo depende do outro.', 'Perpétuo e afogamento são recursos de defesa.'],
  ]),
];

// ---------- en passant ----------
function epBoard(c, color, live) {
  return attempt(() => {
    const f = c.rng.int(0, 7);
    const side = R(c, [-1, 1]);
    if (!at(f + side, 5)) return null;
    const r = color === 'w' ? 5 : 4;
    const mine = at(f, r);
    const theirs = at(f + side, r);
    const dest = at(f + side, color === 'w' ? 6 : 3);
    const map = scatter(c.rng, [[color === 'w' ? 'P' : 'p', [mine]], [color === 'w' ? 'p' : 'P', [theirs]], ['K', SQUARES.filter(s => row(s) <= 2)], ['k', SQUARES.filter(s => row(s) >= 7)]]);
    const behind = at(f + side, color === 'w' ? 7 : 2);
    if (!map || map[behind] || map[dest]) return null;
    const fen = fenOf(map, color, `- ${live ? dest : '-'} 0 2`);
    if (!legal(fen)) return null;
    const ep = gameOf(fen).allMoves().filter(m => m.flags.includes('e'));
    return ep.length === (live ? 1 : 0) && { fen, mine, theirs, dest, behind, ep };
  });
}
const enpassant = [
  c => {
    const p = epBoard(c, 'w', true);
    return p && squares({ title: 'Onde o peão termina?', text: `O peão preto acabou de ir de ${p.behind} a ${p.theirs}. Marque a casa de **chegada** do peão branco que captura en passant.`, fen: p.fen, answer: [p.dest], hint: 'É a casa por onde o peão preto passou.', why: s => (s === p.theirs ? 'Essa é a casa do peão capturado, não a de chegada.' : `${s} não é a casa de chegada.`), explain: `O peão vai de ${p.mine} a ${p.dest}, e o de ${p.theirs} sai.` });
  },
  c => {
    const live = c.rng.chance(.5);
    const p = epBoard(c, 'w', live);
    return p && yn(c, { title: 'Pode capturar en passant agora?', text: live ? `O peão preto **acabou de ir** de ${p.behind} a ${p.theirs}.` : `O peão preto foi de ${p.behind} a ${p.theirs} **há dois lances**.`, fen: p.fen, yes: live, whyNo: 'As três condições estão presentes.', whyYes: 'A captura só vale imediatamente: o direito já passou.', hint: '5ª fileira, duas casas, imediatamente.', explain: live ? 'Pode: as três condições valem.' : 'Não pode: passou a vez.' });
  },
  c => {
    const color = R(c, ['w', 'b']);
    const p = epBoard(c, color, true);
    return p && move({ title: 'Capture en passant', text: `Vez das **${color === 'w' ? 'brancas' : 'pretas'}**. O peão adversário acabou de ir de ${p.behind} a ${p.theirs}.`, fen: p.fen, orientation: color, accept: p.ep, hint: `O peão de ${p.mine} captura na diagonal.`, why: () => 'Esse lance é legal, mas não é a captura en passant.', explain: `${cap(say(p.ep[0]))}; o peão de ${p.theirs} sai do tabuleiro.` });
  },
];

// ---------- táticas ----------
const dirs = { r: [[1, 0], [-1, 0], [0, 1], [0, -1]], b: [[1, 1], [1, -1], [-1, 1], [-1, -1]] };
/** Primeiras duas peças encontradas em cada direção de uma torre ou bispo. */
function linesFrom(g, sq, t) {
  return dirs[t].map(([dc, dr]) => ray(sq, dc, dr).filter(s => g.piece(s)).slice(0, 2).map(s => ({ sq: s, ...g.piece(s) })));
}
const free = (g, sq) => !g.allMoves().some(m => m.to === sq); // a peça que chegou não é capturada
const SCORE = { p: 1, n: 3, b: 3, r: 5, q: 10, k: 99 };
const TESTS = {
  Garfo(m, g) {
    if (m.piece !== 'n' || !g.chess.isCheck() || !free(g, m.to)) return false;
    return g.pieces().some(p => p.color === 'b' && 'rq'.includes(p.type) && g.chess.attackers(p.square, 'w').includes(m.to));
  },
  Espeto(m, g) {
    if (!'rb'.includes(m.piece) || !g.chess.isCheck() || !free(g, m.to)) return false;
    return linesFrom(g, m.to, m.piece).some(([a, b]) => a?.type === 'k' && a.color === 'b' && b?.color === 'b' && 'qr'.includes(b.type) && (b.type !== m.piece));
  },
  Cravada(m, g) {
    if (!'rb'.includes(m.piece) || g.chess.isCheck() || !free(g, m.to)) return false;
    return linesFrom(g, m.to, m.piece).some(([a, b]) => a?.color === 'b' && 'nbr'.includes(a.type) && a.type !== m.piece && b?.type === 'k' && b.color === 'b' && g.movesFrom(a.sq).length === 0);
  },
};
const SPEC = { Garfo: c => ['N', R(c, ['r', 'q'])], Espeto: c => [R(c, ['R', 'B']), R(c, ['q', 'r'])], Cravada: c => [R(c, ['R', 'B']), R(c, ['n', 'b'])] };
const TIP = { Garfo: 'Procure um salto que dê xeque e ataque outra peça.', Espeto: 'Dê xeque em linha: a peça de trás fica sem defesa.', Cravada: 'Coloque uma peça na linha do rei, com uma peça preta no meio.' };
function tactic(c, name, max = 3) {
  return attempt(() => {
    const fen = fenOf(scatter(c.rng, [['K'], ['k'], ...SPEC[name](c).map(p => [p]), ['P', SQUARES.filter(s => row(s) === 2)]]));
    if (!legal(fen) || gameOf(fen).status() !== 'none') return null;
    const sols = gameOf(fen).allMoves().filter(m => !m.captured && (name === 'Garfo' ? m.piece === 'n' : 'rb'.includes(m.piece)) && TESTS[name](m, moved(fen, m)));
    return sols.length >= 1 && sols.length <= max && { fen, sols };
  }, 900);
}
const NAMES = ['Garfo', 'Espeto', 'Cravada'];
const DEF = { Garfo: 'Garfo: uma peça ataca duas ao mesmo tempo.', Espeto: 'Espeto: a peça mais valiosa está na frente.', Cravada: 'Cravada: a peça da frente protege o rei e não pode sair.' };
const tacticMove = (c, name) => { const p = tactic(c, name, 2); return p && move({ title: name, text: by(c, { d: `Encontre um lance de **${name.toLowerCase()}**.`, t: `Execute um(a) **${name.toLowerCase()}**. Verifique se a peça não é capturada.` }), fen: p.fen, accept: p.sols, hint: TIP[name], why: (mv, g) => (!free(g, mv.to) ? 'A sua peça pode ser capturada.' : `Esse lance não é um(a) ${name.toLowerCase()}. ${DEF[name]}`), explain: `${p.sols.map(say).join('; ou ')}. ${DEF[name]}` }); };
const taticas = [
  c => {
    const name = R(c, NAMES);
    const p = tactic(c, name);
    if (!p) return null;
    const m = p.sols[0];
    return quiz(c, { title: 'Que tática é esta?', text: `As brancas jogaram **${say(m)}**.`, fen: moved(p.fen, m).fen, marks: { ring: [m.to] }, keep: NAMES, options: [name, ...NAMES.filter(n => n !== name).map(n => [n, DEF[name]])], hint: 'Dois alvos? Quem está na frente, o rei ou a outra peça?', explain: DEF[name] });
  },
  c => tacticMove(c, 'Garfo'),
  c => tacticMove(c, R(c, ['Espeto', 'Cravada'])),
];

// ---------- descoberto e duplo ----------
function discovery(c, test) {
  return attempt(() => {
    const k = R(c, SQUARES);
    const t = R(c, ['r', 'b']);
    const [dc, dr] = R(c, dirs[t]);
    const line = ray(k, dc, dr);
    if (line.length < 3) return null;
    const j = c.rng.int(2, line.length - 1);
    const i = c.rng.int(0, j - 1);
    const mover = R(c, ['N', t === 'r' ? 'B' : 'R', 'N']);
    const map = scatter(c.rng, [['k', [k]], [t.toUpperCase(), [line[j]]], [mover, [line[i]]], ['K', SQUARES.filter(s => dist(s, k) > 1 && !line.includes(s))], ...(test === 'queen' ? [['q', SQUARES.filter(s => !line.includes(s))]] : [])]);
    if (!map) return null;
    const fen = fenOf(map);
    if (!legal(fen) || gameOf(fen).chess.isCheck()) return null;
    const info = gameOf(fen).movesFrom(line[i]).map(m => { const g = moved(fen, m); return { m, g, by: g.chess.attackers(g.kingSquare('b'), 'w') }; });
    const disc = info.filter(x => x.by.length && x.by.some(s => s !== x.m.to));
    const dbl = disc.filter(x => x.by.length >= 2);
    if (test === 'double') return dbl.length >= 1 && dbl.length <= 3 && { fen, sols: dbl.map(x => x.m), n: dbl.length };
    if (test === 'queen') {
      const q = Object.keys(map).find(s => map[s] === 'q');
      const s = disc.filter(x => x.m.captured === 'q' || (x.g.piece(q)?.type === 'q' && x.g.chess.attackers(q, 'w').includes(x.m.to)));
      return s.length >= 1 && s.length <= 2 && disc.length > s.length && { fen, sols: s.map(x => x.m), q };
    }
    return disc.length >= 1 && { fen, sols: disc.map(x => x.m), from: line[i], back: line[j], k };
  }, 900);
}
const descoberto = [
  c => {
    const p = discovery(c, 'any');
    return p && squares({ title: 'Quem dará o xeque?', text: `Se a peça de **${p.from}** sair da linha, quem dará xeque? Marque.`, fen: p.fen, marks: { ring: [p.from] }, answer: [p.back], hint: 'Siga a linha do rei preto para trás da peça marcada.', why: s => `A peça de ${s} não está na linha do rei.`, explain: `A peça de ${p.back}: é ela que fica descoberta.` });
  },
  c => { const p = discovery(c, 'any'); return p && move({ title: 'Xeque descoberto', text: 'Encontre um lance que dê **xeque descoberto**.', fen: p.fen, accept: p.sols, hint: 'Tire da frente a peça que está entre a sua peça de linha e o rei.', why: (mv, g) => (g.chess.isCheck() ? 'É xeque, mas não descoberto: quem ataca é a própria peça que se moveu.' : 'Esse lance não dá xeque.'), explain: `${cap(p.sols.map(say).join('; ou '))}.` }); },
  c => { const p = discovery(c, 'queen'); return p && move({ title: 'Descoberto com proveito', text: 'Dê **xeque descoberto** capturando ou atacando a **dama**.', fen: p.fen, accept: p.sols, hint: `A dama preta está em ${p.q}.`, why: (mv, g) => (g.chess.isCheck() ? 'É xeque, mas a peça que se moveu não ataca nem captura a dama.' : 'Esse lance não dá xeque.'), explain: p.sols.map(say).join('; ou ') }); },
];
const duplo = [
  bank([
    ['Contra um xeque duplo, qual defesa existe?', 'Mover o rei', ['Bloquear', 'Capturar a peça mais valiosa'], 'São dois ataques.', 'Só resta mover o rei.'],
    ['Todo xeque duplo é também…', 'Um xeque descoberto', ['Um xeque-mate', 'Um garfo de peão'], 'A peça de trás é descoberta.', 'Uma peça sai e descobre a outra, e ambas dão xeque.'],
    ['Por que cobrir não resolve o xeque duplo?', 'Sobra o outro ataque', ['É proibido cobrir', 'O rei já está em mate'], 'Conte os ataques.', 'Cobre-se um, mas o outro continua.'],
  ]),
  c => { const p = discovery(c, 'double'); return p && move({ title: 'Xeque duplo', text: 'Encontre um lance que dê **xeque duplo**.', fen: p.fen, accept: p.sols, hint: 'A peça que sai da linha também deve atacar o rei.', why: (mv, g) => (g.chess.isCheck() ? 'É xeque, mas só uma peça ataca o rei.' : 'Esse lance não dá xeque.'), explain: p.sols.map(say).join('; ou ') }); },
  c => { const p = discovery(c, 'double'); return p && quiz(c, { title: 'Conte os xeques duplos', text: 'Quantos **lances diferentes** das brancas dão xeque duplo?', fen: p.fen, keep: ['1', '2', '3', '4'], options: [p.n, ...[1, 2, 3, 4].filter(n => n !== p.n).slice(0, 3).map(n => [n, 'Teste cada lance da peça do meio.'])], hint: 'Teste cada destino da peça que está na linha.', explain: p.sols.map(say).join('; ') }); },
];

// ---------- notação ----------
const MAIN = opening(LINE.map(([m]) => [m, '']));
function notationPosition(c, test) {
  return attempt(() => {
    const fen = c.rng.chance(.6) ? R(c, [MAIN, ITA, SIC, ING]).after(c.rng.int(2, 9))
      : (f => (legal(f) && gameOf(f).status() === 'none' ? f : null))(fenOf(scatter(c.rng, [['K'], ['k'], ['R'], ['R'], ['N'], ['r'], ['n'], ['P']])));
    if (!fen) return null;
    const list = gameOf(fen).allMoves().filter(test);
    return list.length ? { fen, m: R(c, list) } : null;
  });
}
const written = (p, c, title) => {
  const right = notation(p.fen, p.m.from + p.m.to + (p.m.promotion ?? ''));
  const wrong = [right.replace('x', ''), right.replace(/[+#]/, ''), p.m.piece === 'p' ? `P${p.m.to}` : p.m.to, `${right[0]}${p.m.from}`, right.replace(/^[RDTBC]/, l => ({ R: 'D', D: 'R', T: 'B', B: 'T', C: 'R' })[l])];
  const list = [...new Set(wrong)].filter(w => w !== right).slice(0, 3);
  const reason = w => (w === right.replace('x', '') && right.includes('x') ? 'Faltou o x da captura.' : w === right.replace(/[+#]/, '') && /[+#]/.test(right) ? 'Faltou o sinal de xeque ou mate.' : 'Confira a letra da peça e a casa de chegada.');
  return quiz(c, { title, text: `Como se escreve: **${say(p.m)}**?`, fen: p.fen, orientation: p.m.color, arrows: [[p.m.from, p.m.to]], options: [right, ...list.map(w => [w, reason(w)])], hint: 'Letra da peça (peão não tem), x se captura, casa de chegada, + ou #.', explain: `Escreve-se ${right}.` });
};
const notacao = [
  c => { const p = notationPosition(c, m => !m.captured && !/[+#]/.test(m.san) && !m.san.startsWith('O') && /^[KQRBN]?[a-h]\d$/.test(m.san)); return p && written(p, c, 'Escreva o lance'); },
  c => {
    const p = notationPosition(c, m => !m.san.startsWith('O'));
    if (!p) return null;
    const n = notation(p.fen, p.m.from + p.m.to + (p.m.promotion ?? ''));
    return move({ title: `Jogue ${n}`, text: 'Leia a notação e faça o lance.', fen: p.fen, orientation: p.m.color, accept: gameOf(p.fen).allMoves().filter(m => m.san === p.m.san), hint: `A casa de chegada é ${p.m.to}.`, why: mv => `Você jogou ${say(mv)}; o pedido era ${n}.`, explain: `${n}: ${say(p.m)}.` });
  },
  c => { const p = notationPosition(c, m => (m.captured || /[+#]/.test(m.san) || /^[RN][a-h1-8][a-h]\d/.test(m.san)) && !m.san.startsWith('O')); return p && written(p, c, 'Notação completa'); },
];

// ---------- finais ----------
const FL = 'abcdefgh';
const fpeoes = [
  c => {
    const want = c.rng.chance(.5);
    const p = attempt(() => {
      const pawn = at(c.rng.int(0, 7), c.rng.int(3, 5));
      const king = R(c, SQUARES.filter(s => dist(s, pawn) > 1));
      const black = c.rng.chance(.5);
      const steps = 8 - row(pawn);
      const need = Math.max(Math.abs(col(king) - col(pawn)), 8 - row(king));
      const K = R(c, SQUARES.filter(s => row(s) <= 2 && dist(s, pawn) >= 4 && dist(s, king) > 3));
      if (!K || row(king) < row(pawn)) return null; // o rei preto vem pela frente ou pelo lado
      const fen = fenOf({ [pawn]: 'P', [king]: 'k', [K]: 'K' }, black ? 'b' : 'w');
      const ok = need <= steps + (black ? 1 : 0);
      return ok === want && legal(fen) && { fen, pawn, black };
    });
    return p && yn(c, { title: 'O rei preto alcança o peão?', text: `Vez das **${p.black ? 'pretas' : 'brancas'}**. Use a regra do quadrado; o rei branco está longe.`, fen: p.fen, marks: { ring: [p.pawn] }, yes: want, whyNo: 'Ele entra no quadrado a tempo.', whyYes: 'Ele não entra no quadrado a tempo.', hint: 'Trace o quadrado do peão até a última fileira e veja de quem é a vez.', explain: want ? 'O rei entra no quadrado.' : 'O rei fica fora do quadrado.' });
  },
  c => {
    const f = c.rng.int(1, 6);
    const r = c.rng.int(6, 7);
    const [k, K, P] = [at(f, r), at(f, r - 3), at(f, r - 4)];
    if (row(P) < 2) return null;
    const fen = fenOf({ [k]: 'k', [K]: 'K', [P]: 'P' });
    if (!legal(fen)) return null;
    const sols = gameOf(fen).allMoves().filter(m => m.piece === 'k' && m.to === at(f, r - 2));
    return sols.length ? move({ title: 'Tome a oposição', text: 'Vez das brancas. Qual lance do rei toma a **oposição**?', fen, accept: sols, hint: 'Frente a frente, com uma casa no meio.', why: () => 'Os reis não ficam frente a frente com uma casa no meio.', explain: say(sols[0]) }) : null;
  },
  c => {
    const f = c.rng.int(1, 6);
    const r = c.rng.int(2, 4);
    const pawn = at(f, r);
    const ans = [f - 1, f, f + 1].map(x => at(x, r + 2));
    return squares({ title: 'Casas-chave', text: `Marque as **três** casas-chave do peão de ${pawn}.`, fen: fenOf({ [pawn]: 'P' }).split(' ')[0], answer: ans, marks: { ring: [pawn] }, hint: 'Duas fileiras à frente: a coluna do peão e as vizinhas.', why: s => `${s} não é casa-chave: fique duas fileiras à frente do peão.`, explain: `São ${ans.join(', ')}.` });
  },
];
const fixed = (fen, ids, title, text, hint, why, orientation) => () => move({ title, text, fen, orientation, accept: legalOnes(fen, ids), hint, why: () => why, explain: legalOnes(fen, ids).map(say).join('; ou ') });
const oneOf = list => c => R(c, list)(c);
const ftorres = [
  bank([
    ['Onde deve ficar a torre em relação ao peão passado?', 'Atrás dele', ['Na frente dele', 'Ao lado do rei'], 'Ela ganha espaço quando ele avança.', 'Atrás do peão, seu ou do adversário.'],
    ['Qual posição é ganha para quem tem o peão?', 'Lucena', ['Philidor', 'Nenhuma'], 'É a da ponte.', 'Lucena se ganha com a ponte.'],
    ['Na defesa de Philidor, a torre espera em que fileira (pretas)?', 'Na 6ª', ['Na 1ª', 'Na 8ª'], 'Impede o rei de avançar.', 'Na 6ª, até o peão avançar.'],
    ['Por que a 7ª fileira é forte?', 'Ataca peões e prende o rei', ['Fica perto do canto', 'Permite rocar'], 'Duas vantagens.', 'Ataca os peões e limita o rei.'],
  ]),
  oneOf([
    fixed('1K6/1P1k4/8/8/8/8/r7/2R5 w - - 0 1', ['c1d1'], 'Lucena: passo 1', 'Afaste o rei preto do peão.', 'Dê xeque na coluna d.', 'O rei preto continua perto.'),
    fixed('1K6/1P2k3/8/8/8/8/r7/3R4 w - - 0 1', ['d1d4'], 'Lucena: passo 2', 'Prepare a **ponte**.', 'A torre sobe à 4ª fileira.', 'Falta preparar a ponte na 4ª fileira.'),
    fixed('4k3/R7/7r/3KP3/8/8/8/8 b - - 0 1', ['h6g6', 'h6b6'], 'Philidor: espere', 'Vez das **pretas**. Mantenha a defesa da 6ª fileira.', 'Ande pela 6ª sem perder a torre.', 'A torre precisa ficar na 6ª, sem ser capturada.', 'b'),
  ]),
  oneOf([
    fixed('8/1P2k3/8/1K6/3R4/8/8/1r6 w - - 0 1', ['d4b4'], 'Lucena: a ponte', 'O rei está em xeque. Feche os xeques e vença.', 'Coloque a torre entre o rei e a torre preta.', 'Os xeques continuam.'),
    fixed('4k3/1R6/4P2r/3K4/8/8/8/8 b - - 0 1', ['h6h1', 'h6h2'], 'Philidor: mude o plano', 'O peão avançou. Vez das **pretas**: e agora?', 'A torre vai para trás dar xeques.', 'Na 6ª a torre já não segura: vá para trás.', 'b'),
  ]),
];

// ---------- vantagem material ----------
const VAL = { p: 1, n: 3, b: 3, r: 5, q: 10 };
const NOME = { p: 'peão', n: 'cavalo', b: 'bispo', r: 'torre', q: 'dama' };
const sumOf = list => list.reduce((s, t) => s + VAL[t], 0);
const listOf = list => list.map(t => NOME[t]).join(' e ');
const lead = d => (d > 0 ? `Brancas, por ${d}` : d < 0 ? `Pretas, por ${-d}` : 'Igual');
const material = [
  c => {
    const p = attempt(() => {
      const w = Array.from({ length: c.rng.int(2, 4) }, () => R(c, ['P', 'P', 'N', 'B', 'R', 'Q']));
      const b = Array.from({ length: c.rng.int(2, 4) }, () => R(c, ['p', 'p', 'n', 'b', 'r', 'q']));
      const fen = fenOf(scatter(c.rng, [['K'], ['k'], ...[...w, ...b].map(x => [x, SQUARES.filter(s => !'Pp'.includes(x) || (row(s) > 1 && row(s) < 8))])]));
      const d = sumOf(w.map(x => x.toLowerCase())) - sumOf(b);
      return legal(fen) && gameOf(fen).status() === 'none' && Math.abs(d) <= 9 && { fen, d, w: sumOf(w.map(x => x.toLowerCase())), b: sumOf(b) };
    });
    if (!p) return null;
    const right = lead(p.d);
    const others = [...new Set([lead(-p.d || 2), lead(p.d + (p.d >= 0 ? 2 : -2)), 'Igual', lead(p.d > 0 ? p.d - 1 : p.d + 1)])].filter(x => x !== right).slice(0, 3);
    return quiz(c, { title: 'Quem está na frente?', text: 'Some os pontos de cada lado. O rei não conta.', fen: p.fen, options: [right, ...others.map(x => [x, `Brancas ${p.w}, pretas ${p.b}.`])], hint: 'Peão 1, cavalo 3, bispo 3, torre 5, dama 10.', explain: `Brancas ${p.w}, pretas ${p.b}: ${right.toLowerCase()}.` });
  },
  c => {
    const p = attempt(() => {
      const give = Array.from({ length: c.rng.int(1, 2) }, () => R(c, ['p', 'n', 'b', 'r', 'q']));
      const get = Array.from({ length: c.rng.int(1, 2) }, () => R(c, ['p', 'n', 'b', 'r', 'q']));
      return give.join() !== get.join() && { give, get, d: sumOf(get) - sumOf(give) };
    });
    const right = p.d > 0 ? 'Ganha' : p.d < 0 ? 'Perde' : 'Fica igual';
    const all = ['Ganha', 'Perde', 'Fica igual'];
    return quiz(c, { title: 'Boa troca?', text: `Você entrega **${listOf(p.give)}** e recebe **${listOf(p.get)}**. Você ganha ou perde material?`, keep: all, options: [right, ...all.filter(x => x !== right).map(x => [x, `Entrega ${sumOf(p.give)}, recebe ${sumOf(p.get)}.`])], hint: 'Some o que sai e o que entra.', explain: `Entrega ${sumOf(p.give)} e recebe ${sumOf(p.get)}: ${right.toLowerCase()}.` });
  },
  c => {
    const p = attempt(() => {
      const fen = fenOf(scatter(c.rng, [['K'], ['k'], [R(c, ['Q', 'R', 'N', 'B'])], ['p', SQUARES.filter(s => row(s) > 1 && row(s) < 8)], [R(c, ['n', 'b', 'r'])], [R(c, ['n', 'b', 'r', 'q'])]]));
      if (!legal(fen) || gameOf(fen).status() !== 'none') return null;
      const caps = gameOf(fen).allMoves().filter(m => m.captured && m.piece !== 'k');
      const gain = m => VAL[m.captured] - (free(moved(fen, m), m.to) ? 0 : VAL[m.piece]);
      const best = Math.max(...caps.map(gain));
      const sols = caps.filter(m => gain(m) === best);
      return caps.length >= 2 && best > 0 && sols.length === 1 && caps.some(m => gain(m) < best) && { fen, sols, gain };
    }, 900);
    return p && move({ title: 'Ganhe material', text: 'Vez das **brancas**. Qual captura ganha **mais** material? Cuidado com as peças protegidas.', fen: p.fen, accept: p.sols, hint: 'Compare o valor da peça capturada com o que você pode perder em seguida.', why: mv => (mv.captured ? `Essa captura rende ${p.gain(mv)} ponto(s): há outra melhor.` : 'Esse lance não captura nada.'), explain: `${cap(say(p.sols[0]))}: ganha ${p.gain(p.sols[0])} ponto(s).` });
  },
];

// ---------- centro ----------
const CENTRO = ['d4', 'e4', 'd5', 'e5'];
const centro = [
  c => {
    const right = R(c, CENTRO);
    const wrong = c.rng.shuffle(SQUARES.filter(s => !CENTRO.includes(s))).slice(0, 3);
    return quiz(c, { title: 'O centro', text: 'Qual destas casas é uma das **quatro casas do centro**?', fen: '8/8/8/8/8/8/8/8', options: [right, ...wrong.map(s => [s, 'As casas do centro são d4, e4, d5 e e5.'])], hint: 'Colunas d e e, fileiras 4 e 5.', explain: 'O centro: d4, e4, d5 e e5.' });
  },
  bank([
    ['Qual primeiro lance ocupa o centro?', '1. e4', ['1. a4', '1. h3', '1. Ch3'], 'Um peão do meio.', 'e4 ocupa o centro e abre caminho para o bispo e a dama.'],
    ['Qual primeiro lance ocupa o centro?', '1. d4', ['1. h4', '1. b3', '1. Ca3'], 'Um peão do meio.', 'd4 ocupa o centro.'],
    ['Por que as peças rendem mais no centro?', 'Alcançam mais casas', ['Ficam protegidas pelo rei', 'Não podem ser capturadas'], 'Conte as casas.', 'Do centro, as peças alcançam os dois lados do tabuleiro.'],
    ['Qual casa é melhor para o cavalo branco no começo?', 'f3', ['h3', 'a3'], 'Cavalo na borda rende pouco.', 'De f3 ele controla d4 e e5.'],
    ['O que é controlar o centro?', 'Atacar as casas do centro', ['Colocar o rei no centro', 'Trocar todas as peças'], 'Pode ser de longe.', 'Uma peça controla as casas que ataca, mesmo de longe.'],
  ]),
  c => {
    const t = R(c, ['N', 'B']);
    const p = attempt(() => {
      const list = c.rng.shuffle(SQUARES.filter(s => !['h1', 'a8'].includes(s))).slice(0, 4);
      const n = list.map(s => gameOf(fenOf({ [s]: t, h1: 'K', a8: 'k' })).movesFrom(s).length);
      const max = Math.max(...n);
      return n.filter(x => x === max).length === 1 && new Set(n).size >= 3 && { list, n, max };
    });
    if (!p) return null;
    const best = p.list[p.n.indexOf(p.max)];
    return quiz(c, { title: 'Onde a peça rende mais?', text: `Em qual destas casas ${t === 'N' ? 'o **cavalo**' : 'o **bispo**'} alcança **mais casas** (tabuleiro vazio)?`, fen: '8/8/8/8/8/8/8/8', options: [best, ...p.list.filter(s => s !== best).map(s => [s, `De ${s} são ${p.n[p.list.indexOf(s)]} casas; de ${best}, ${p.max}.`])], hint: 'Quanto mais perto do centro, mais casas.', explain: `De ${best} ${t === 'N' ? 'o cavalo' : 'o bispo'} alcança ${p.max} casas.` });
  },
];

// ---------- mate em 1 e em 2 ----------
const mate1 = [
  mate[1],
  c => mateMove(c, mateOne(c, { white: [R(c, ['R', 'Q'])], pawns: 3, near: 8, max: 2 }), 'Mate do corredor', mateText(c)),
  mate[2],
];
const mate2 = [
  bank([
    ['Num mate em 2, quem escolhe a resposta depois do seu lance?', 'O adversário', ['Você', 'Ninguém'], 'Ele faz o melhor lance para ele.', 'Calcule a melhor defesa do adversário.'],
    ['Que tipo de lance costuma começar um mate em 2?', 'Um lance que obriga', ['Um lance de peão na borda', 'Um lance que recua'], 'Xeques e ameaças forçam.', 'Xeques, capturas e ameaças deixam o adversário com pouca escolha.'],
    ['Seu primeiro lance tira todos os lances do rei preto sem xeque. O que acontece?', 'Empate por afogamento', ['Xeque-mate', 'Você ganha'], 'Sem xeque e sem lance…', 'É afogamento: empate.'],
  ]),
  c => inTwo(c, ['R', 'R'], 7),
  c => inTwo(c, R(c, [['Q'], ['R']]), 3),
];
// ---------- aberturas ----------
const IDEAS = {
  abertura: [['Quais são os objetivos da abertura?', 'Centro, desenvolvimento e roque', ['Capturar todos os peões', 'Mover só a dama'], 'São três.', 'Centro, desenvolvimento e segurança do rei.'], ['Para que serve o lance h3 nesta abertura?', 'Impedir uma peça em g4', ['Dar xeque', 'Abrir a coluna e'], 'Pense em g4.', 'Controla a casa g4.'], ['Quem escolhe a Abertura Ruy Lopes?', 'As brancas', ['As pretas', 'Ninguém'], 'Quem joga primeiro?', 'É uma abertura das brancas; as pretas copiam.']],
  inglesa: [['O que 1. c4 controla?', 'A casa d5', ['A casa h5', 'A casa a8'], 'Diagonal do peão.', 'Controla d5 pelo flanco.'], ['Para onde vai o bispo do rei?', 'g2', ['b5', 'e2'], 'Grande diagonal.', 'Em g2, domina a grande diagonal.'], ['Quem escolhe a Abertura Inglesa?', 'As brancas', ['As pretas', 'Os dois lados'], 'Quem joga 1. c4?', 'É uma abertura das brancas.']],
  italiana: [['Que casa o bispo de c4 mira?', 'f7', ['h7', 'a7'], 'O ponto fraco.', 'Mira f7.'], ['O que faz o lance Bg5 na sequência?', 'Crava o cavalo de f6', ['Dá xeque', 'Ataca o peão de e5'], 'Siga a diagonal até a dama.', 'O cavalo não pode sair sem deixar a dama atacada.'], ['Quem escolhe a Abertura Italiana?', 'As brancas', ['As pretas', 'Os dois lados'], 'Quem joga Bc4 primeiro?', 'É uma abertura das brancas.']],
  siciliana: [['A Siciliana é jogada por quem?', 'Pelas pretas', ['Pelas brancas', 'Pelos dois'], 'Quem joga c5?', 'É uma defesa das pretas contra e4.'], ['Que casa o peão de c5 controla?', 'd4', ['d5', 'b6'], 'Diagonal do peão preto.', 'Controla d4 pelo lado.']],
};
const line = (op, moves, id, name) => {
  const ask = (c, from, to) => {
    const n = c.rng.int(from, Math.min(to, moves.length - 1));
    const fen = op.after(n);
    const ok = legalOnes(fen, [moves[n].slice(0, 4)]);
    return move({ title: `${name}: lance ${Math.floor(n / 2) + 1}`, text: `Vez das **${n % 2 ? 'pretas' : 'brancas'}**. Qual é o próximo lance estudado?`, fen, orientation: n % 2 ? 'b' : 'w', accept: ok, hint: `Pense em ${art(ok[0].piece)}.`, why: mv => `${cap(say(mv))} é legal, mas não é o lance da linha estudada.`, explain: cap(say(ok[0])) });
  };
  return [c => (c.rng.chance(.5) ? bank(IDEAS[id].map(([q, ...rest]) => [`${name}: ${q}`, ...rest]))(c) : ask(c, 0, 1)), c => ask(c, 2, Math.floor(moves.length / 2)), c => ask(c, Math.floor(moves.length / 2) + 1, moves.length - 1)];
};
// a sequência de lances, lida das posições da linha
const movesOf = (op, total) => Array.from({ length: total }, (_, n) => { const t = op.after(n + 1); return gameOf(op.after(n)).allMoves().find(m => moved(op.after(n), m).fen.split(' ').slice(0, 2).join() === t.split(' ').slice(0, 2).join()); }).map(m => m.from + m.to);

export const ADVANCED = {
  xeque, mate, escadinha, mdama, mtorre, afogamento, pastor, roque, empates, enpassant, taticas, descoberto, duplo, notacao, fpeoes, ftorres, material, centro, mate1, mate2,
  abertura: line(MAIN, LINE.map(([m]) => m), 'abertura', 'Abertura'),
  inglesa: line(ING, movesOf(ING, 14), 'inglesa', 'Inglesa'),
  italiana: line(ITA, movesOf(ITA, 14), 'italiana', 'Italiana'),
  siciliana: line(SIC, movesOf(SIC, 14), 'siciliana', 'Siciliana'),
  // história do xadrez: perguntas de escolha sobre o vídeo, as peças e as outras línguas
  historia: [
    bank([
      ['Em que país surgiu o xadrez?', 'Índia', ['Brasil', 'Japão'], 'Lembrem do vídeo.', 'O xadrez surgiu na Índia.'],
      ['O que o peão representa?', 'Um soldado', ['Um castelo', 'Um rei'], 'Ele vai na frente do exército.', 'Os peões são os soldados.'],
      ['O que a torre representa?', 'Um castelo', ['Um soldado', 'Um cavaleiro'], 'Ela parece uma construção.', 'As torres são os castelos.'],
    ]),
    bank([
      ['O que Lahur, o sacerdote, escolheu como recompensa?', 'Trigo', ['Ouro', 'Um castelo'], 'Grãos.', 'Ele pediu grãos de trigo.'],
      ['O que o cavalo representa?', 'Um cavaleiro', ['Uma rainha', 'Um castelo'], 'Alguém montado.', 'O cavalo é o cavaleiro.'],
      ['O que a dama representa?', 'A rainha', ['O soldado', 'O bispo'], 'Fica ao lado do rei.', 'A dama é a rainha.'],
    ]),
    bank([
      ['O xadrez ficou conhecido como um jogo de…', 'Concentração, estratégia e criatividade', ['Sorte', 'Força'], 'O que usamos para pensar?', 'Concentração, estratégia e criatividade.'],
      ['Qual destes é o xadrez chinês?', 'Xiangqi', ['Shogi', 'Makruk'], 'O japonês é o shogi.', 'Xiangqi é o xadrez chinês.'],
      ['Qual destes é o xadrez japonês?', 'Shogi', ['Xiangqi', 'Sittuyin'], 'O chinês é o xiangqi.', 'Shogi é o xadrez japonês.'],
      ['Em que país se joga o makruk?', 'Tailândia', ['Japão', 'China'], 'No Camboja tem um parecido.', 'O makruk é o xadrez tailandês.'],
      ['O sittuyin é o xadrez de qual país?', 'Mianmar', ['China', 'Índia'], 'Fica perto da Tailândia.', 'O sittuyin é jogado em Mianmar.'],
    ]),
  ],
  // relógio: só perguntas de escolha, das regras mais simples às exceções
  relogio: [
    bank([
      ['Quanto tempo cada jogador costuma ter para começar?', '10 minutos', ['1 minuto', '1 hora'], 'O professor pode mudar.', 'Normalmente 10 minutos para cada um.'],
      ['Com qual mão se aperta o relógio?', 'Com a mesma mão que mexeu a peça', ['Com a outra mão', 'Com as duas mãos'], 'Mão ativa.', 'Jogou com uma mão, aperta com a mesma.'],
    ]),
    bank([
      ['Sem orientação do árbitro ou do professor, onde fica o relógio?', 'À direita das pretas', ['À direita das brancas', 'Em cima do tabuleiro'], 'Lado das pretas.', 'Fica ao lado direito das pretas.'],
      ['Quem aperta o relógio para começar a partida?', 'As pretas, depois do “bom jogo”', ['As brancas', 'O professor sempre'], 'Quem aperta faz correr o tempo do outro.', 'As pretas apertam e começa o tempo das brancas.'],
    ]),
    bank([
      ['O tempo de um jogador chegou a zero. O que acontece?', 'Ele perde a partida', ['Ganha quem tiver mais peças', 'A partida continua'], 'Não importa o tabuleiro.', 'Tempo zerado é derrota.'],
      ['O tempo acabou e só depois veio o xeque-mate. Quem ganha?', 'Quem ainda tinha tempo', ['Quem deu o mate', 'Ninguém: empate'], 'O que aconteceu primeiro?', 'O tempo acabou antes: derrota pelo tempo.'],
      ['O xeque-mate veio com 5 segundos no relógio. Vale?', 'Sim, vale o mate', ['Não, vale o tempo', 'É empate'], 'O mate veio antes.', 'O mate antes de o tempo acabar encerra a partida.'],
    ]),
  ],
};
