// Geradores: tabuleiro e peças.
// Cada gerador recebe c = {rng, tone, known, types} e devolve um exercício ou null.
// types: peças já ensinadas; nenhuma outra aparece no tabuleiro.
import { Game, SQUARES, FILES, EMPTY, START, isDark, pieceName } from '../core/game.js';
import { at, col, row, ray, scatter, fenOf, mapFromFen, attempt, art, cap, legal, gameOf, dist } from './sorteio.js';

/** Escolhe o texto pela linguagem: k infantil, d padrão, t técnica. */
export const by = (c, o) => (c.tone === 'k' ? o.k ?? o.d : c.tone === 't' ? o.t ?? o.d : o.d);

export const quiz = (c, o) => {
  // options: [certa, [errada, porquê]...]
  const [right, ...wrong] = o.options;
  const options = [{ label: right, right: true }, ...wrong.map(([label, why]) => ({ label: String(label), why }))].map(x => ({ ...x, label: String(x.label) }));
  return { ...o, kind: 'quiz', options: o.keep ? options.sort((a, b) => o.keep.indexOf(a.label) - o.keep.indexOf(b.label)) : c.rng.shuffle(options), key: String(right) };
};
export const squares = o => ({ kind: 'squares', ...o, need: o.need ?? o.answer.length, key: o.key ?? (o.need && o.need < o.answer.length ? `Qualquer uma destas: ${o.answer.join(', ')}` : o.answer.join(', ')) });

const file = f => [1, 2, 3, 4, 5, 6, 7, 8].map(r => f + r);
const rank = r => FILES.map(f => f + r);

// ---------- cores ----------
const cores = [
  c => {
    const light = c.rng.chance(.5);
    const pool = SQUARES.filter(s => isDark(s) !== light);
    return squares({
      title: by(c, { k: light ? 'Caça às casas claras!' : 'Caça às casas escuras!', d: `Casas ${light ? 'claras' : 'escuras'}` }),
      text: by(c, { k: `Mostre **3** casas ${light ? 'claras' : 'escuras'} do reino.`, d: `Marque **três** casas ${light ? 'claras' : 'escuras'}.` }),
      fen: EMPTY, coords: false, answer: pool, need: 3, key: `Três casas ${light ? 'claras' : 'escuras'} quaisquer`,
      hint: 'Compare com a casa do lado: as cores se alternam.',
      why: s => `${s} é uma casa ${isDark(s) ? 'escura' : 'clara'}.`,
      explain: 'São 32 casas claras e 32 escuras, sempre alternadas.',
    });
  },
  c => {
    const n = c.rng.int(2, 4);
    return quiz(c, {
      title: by(c, { k: 'Contando fileiras', d: 'Conta de casas' }), text: by(c, { k: `Cada fileira tem 8 casas. Quantas casas há em **${n} fileiras**?`, d: `Quantas casas há em **${n} fileiras** do tabuleiro?` }),
      fen: EMPTY, coords: false, marks: { hl: SQUARES.filter(s => row(s) <= n) },
      options: [n * 8, [n * 4, 'Essa é só a quantidade de uma cor.'], [n + 8, 'Aqui se multiplica: 8 casas em cada fileira.'], [n * 8 + 8, 'Você contou uma fileira a mais.']],
      hint: 'Conte de 8 em 8.', explain: `${n} × 8 = ${n * 8}.`,
    });
  },
  c => {
    const n = c.rng.int(2, 6);
    return quiz(c, {
      title: 'Casas claras', text: by(c, { k: `Em **${n} fileiras**, quantas casas são **claras**? Cada fileira tem 4.`, d: `Em **${n} fileiras** inteiras, quantas casas são **claras**?` }),
      fen: EMPTY, coords: false, marks: { hl: SQUARES.filter(s => row(s) <= n) },
      options: [n * 4, [n * 8, 'Esse é o total de casas, claras e escuras.'], [n * 2, 'Cada fileira tem 4 claras, não 2.'], [n * 4 + 4, 'Você contou uma fileira a mais.']],
      hint: 'Em cada fileira, metade das 8 casas é clara.', explain: `${n} × 4 = ${n * 4}.`,
    });
  },
];

// ---------- linhas ----------
const LINES = ['Vertical', 'Horizontal', 'Diagonal'];
const HOW = { Vertical: 'A vertical fica em pé: vai de baixo para cima.', Horizontal: 'A horizontal fica deitada: vai de um lado ao outro.', Diagonal: 'A diagonal é inclinada: as casas se tocam pelos cantos.' };
function diagonal(rng) {
  const up = rng.chance(.5);
  const start = up ? rng.pick(['a1', 'b1', 'c1', 'a2', 'a3', 'd1', 'a4']) : rng.pick(['a8', 'b8', 'c8', 'a7', 'a6', 'd8', 'a5']);
  return [start, ...ray(start, 1, up ? 1 : -1)];
}
const linhas = [
  c => {
    const kind = c.rng.pick(LINES);
    const line = kind === 'Vertical' ? file(c.rng.pick(FILES)) : kind === 'Horizontal' ? rank(c.rng.int(1, 8)) : diagonal(c.rng);
    return quiz(c, {
      title: 'Que linha é esta?', text: by(c, { k: 'Olhe as casas amarelas. Está em pé, deitada ou inclinada?', d: 'Identifique a linha destacada.' }),
      fen: EMPTY, coords: false, marks: { hl: line }, keep: LINES,
      options: [kind, ...LINES.filter(k => k !== kind).map(k => [k, HOW[k]])], hint: 'Passe o dedo pela linha: ela sobe, vai para o lado ou inclina?', explain: HOW[kind],
    });
  },
  c => {
    const v = c.rng.chance(.5);
    const sq = c.rng.pick(SQUARES);
    const line = v ? file(sq[0]) : rank(sq[1]);
    return squares({
      title: v ? 'Complete a vertical' : 'Complete a horizontal', text: `Marque **todas** as casas da ${v ? 'vertical' : 'horizontal'} que passa pela estrela.`,
      fen: EMPTY, coords: false, marks: { target: [sq] }, answer: line, hint: v ? 'Suba e desça reto a partir da estrela.' : 'Vá reto para os dois lados a partir da estrela.',
      why: s => `${s} não está na ${v ? 'vertical' : 'horizontal'} da estrela.`, explain: HOW[v ? 'Vertical' : 'Horizontal'],
    });
  },
  c => {
    const line = attempt(() => { const d = diagonal(c.rng); return d.length <= 7 && d; });
    return squares({
      title: 'A diagonal completa', text: by(c, { k: 'Marque **todas** as casas do escorregador que liga as duas estrelas.', d: 'Marque **toda** a diagonal entre as duas estrelas, incluindo-as.' }),
      fen: EMPTY, coords: false, marks: { target: [line[0], line.at(-1)] }, answer: line, hint: 'Ande sempre pelos cantos, sem mudar de cor.',
      why: s => (isDark(s) !== isDark(line[0]) ? `${s} tem outra cor: a diagonal tem uma cor só.` : `${s} não está nesta diagonal.`), explain: `A diagonal tem ${line.length} casas, todas ${isDark(line[0]) ? 'escuras' : 'claras'}.`,
    });
  },
];

// ---------- endereços ----------
const findSq = (c, extra, text) => {
  const sq = c.rng.pick(SQUARES);
  return squares({
    title: `Encontre ${sq}`, text: text(sq), fen: EMPTY, answer: [sq], ...extra, hint: `Coluna **${sq[0]}**, depois fileira **${sq[1]}**.`,
    why: s => (s[0] !== sq[0] && s[1] !== sq[1] ? `Essa é a casa ${s}: a coluna e a fileira estão trocadas ou erradas.` : s[0] !== sq[0] ? `Essa é ${s}: a fileira está certa, mas a coluna não.` : `Essa é ${s}: a coluna está certa, mas a fileira não.`),
    explain: `${sq} é o cruzamento da coluna ${sq[0]} com a fileira ${sq[1]}.`,
  });
};
const enderecos = [
  c => findSq(c, {}, sq => by(c, { k: `Onde mora a casa **${sq}**?`, d: `Marque a casa **${sq}**.` })),
  c => {
    const sq = c.rng.pick(SQUARES);
    const wrong = [at(col(sq), row(sq) === 8 ? 7 : row(sq) + 1), at(col(sq) === 7 ? 6 : col(sq) + 1, row(sq)), `${sq[1]}${sq[0]}`];
    return quiz(c, {
      title: 'Qual é o endereço?', text: by(c, { k: 'Qual é o endereço da casa pintada?', d: 'Escreva o endereço da casa marcada.' }), fen: EMPTY, marks: { good: [sq] },
      options: [sq, [wrong[0], 'A fileira não é essa: confira o número.'], [wrong[1], 'A coluna não é essa: confira a letra.'], [wrong[2], 'Primeiro vem a letra, depois o número.']],
      hint: 'Primeiro a letra da coluna, depois o número da fileira.', explain: `Coluna ${sq[0]}, fileira ${sq[1]}: ${sq}.`,
    });
  },
  c => (c.tone === 'k'
    ? findSq(c, { coords: false }, sq => `As letras sumiram! Onde está **${sq}**?`)
    : findSq(c, { coords: false, orientation: c.rng.chance(.5) ? 'b' : 'w' }, sq => `Sem letras nem números, marque **${sq}**. Atenção ao lado de quem vê: ${'confira pelo canto claro à direita'}.`)),
];
// No nível difícil, o lado é dito no texto
enderecos[2] = (base => c => {
  const e = base(c);
  if (c.tone !== 'k') e.text = `Sem letras nem números, marque **${e.answer[0]}**. Você está vendo pelo lado das **${e.orientation === 'b' ? 'pretas' : 'brancas'}**.`;
  return e;
})(enderecos[2]);

// ---------- valor ----------
const NAMES = ['p', 'n', 'b', 'r', 'q', 'k'];
const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 10 };
const valor = [
  c => {
    const t = c.rng.pick(NAMES);
    const others = c.rng.shuffle(NAMES.filter(x => x !== t)).slice(0, 3);
    return quiz(c, {
      title: 'Quem é esta peça?', text: by(c, { k: 'Como se chama este habitante do reino?', d: 'Identifique a peça.' }), fen: `8/8/8/8/3${c.rng.chance(.5) ? t.toUpperCase() : t}4/8/8/8`, coords: false,
      options: [cap(pieceName(t)), ...others.map(o => [cap(pieceName(o)), `${cap(art(o))} tem outro desenho.`])], hint: 'Olhe o topo da peça.', explain: `É ${art(t)}.`,
    });
  },
  c => {
    const [a, b] = c.rng.shuffle(['p', 'n', 'r', 'q']);
    const hi = VALUE[a] > VALUE[b] ? a : b;
    const lo = hi === a ? b : a;
    return quiz(c, {
      title: 'Qual vale mais?', text: `Compare ${art(a)} e ${art(b)}.`, fen: fenOf({ c4: a.toUpperCase(), f4: b.toUpperCase() }).split(' ')[0], coords: false,
      options: [cap(pieceName(hi)), [cap(pieceName(lo)), `${cap(art(lo))} vale ${VALUE[lo]}, menos que ${VALUE[hi]}.`], ['As duas valem igual', `São diferentes: ${VALUE[a]} e ${VALUE[b]}.`]],
      hint: 'Peão 1, cavalo 3, bispo 3, torre 5, dama 10.', explain: `${cap(art(hi))} vale ${VALUE[hi]} e ${art(lo)}, ${VALUE[lo]}.`,
    });
  },
  c => {
    if (c.tone === 'k') {
      const [a, b] = [c.rng.pick(['p', 'n', 'b']), c.rng.pick(['p', 'n', 'b'])];
      const s = VALUE[a] + VALUE[b];
      return quiz(c, { title: 'Some o valor', text: `Quanto valem juntos ${art(a)} e ${art(b)}?`, fen: fenOf({ c4: a.toUpperCase(), f4: b.toUpperCase() }).split(' ')[0], coords: false,
        options: [s, [s + 1, 'Conte de novo, com os dedos.'], [s + 2, 'Conte de novo, com os dedos.'], [Math.max(1, s - 1), 'Faltou somar um pouquinho.']].filter((x, i, l) => i === 0 || l.findIndex(y => (y[0] ?? y) === x[0]) === i), hint: 'Peão 1, cavalo 3, bispo 3.', explain: `${VALUE[a]} + ${VALUE[b]} = ${s}.` });
    }
    const give = c.rng.pick(['q', 'r']);
    const get = give === 'q' ? c.rng.pick([['r', 'r'], ['r', 'b'], ['r', 'n', 'b'], ['r', 'r', 'p']]) : c.rng.pick([['n', 'b'], ['b', 'p'], ['n', 'p', 'p', 'p'], ['n']]);
    const diff = get.reduce((n, t) => n + VALUE[t], 0) - VALUE[give];
    const right = diff > 0 ? 'Ganha valor' : diff < 0 ? 'Perde valor' : 'Fica igual';
    const all = ['Ganha valor', 'Fica igual', 'Perde valor'];
    return quiz(c, { title: 'Vale a troca?', text: `Você entrega **${art(give)}** e recebe **${get.map(art).join(', ')}**. Em valor, o que acontece?`, keep: all,
      options: [right, ...all.filter(x => x !== right).map(x => [x, `Recebe ${diff + VALUE[give]} e entrega ${VALUE[give]}.`])], hint: 'Some o que recebe e compare com o que entrega.', explain: `Recebe ${diff + VALUE[give]}, entrega ${VALUE[give]}: saldo ${diff > 0 ? '+' : ''}${diff}.` });
  },
];

// ---------- movimento de cada peça ----------
const RULE = {
  r: 'A torre anda reto: na horizontal e na vertical, sem pular.', b: 'O bispo anda na diagonal, sem pular.', q: 'A dama anda reto e na diagonal, sem pular.',
  n: 'O cavalo anda em L e pode pular.', k: 'O rei anda uma casa para qualquer lado, sem entrar em casa ameaçada.', p: 'O peão anda para frente e captura na diagonal.',
};
const reach = (fen, sq) => new Game(fen, 'training').movesFrom(sq).map(m => m.to);
/** Lances de uma peça: legais, se há reis; só o movimento, se o rei ainda não foi ensinado. */
const movesOf = (c, fen, sq) => new Game(fen, c.types.has('k') ? 'match' : 'training').movesFrom(sq);
const why = t => s => `${cap(art(t))} não chega a ${s}. ${RULE[t]}`;

/** Se o rei já foi ensinado, completa a posição com os dois reis e só aceita posição legal. */
function complete(c, map) {
  if (!c.types.has('k')) return fenOf(map);
  return attempt(() => {
    const free = SQUARES.filter(s => !map[s]);
    const need = ['K', 'k'].filter(p => !Object.values(map).includes(p));
    const full = { ...map };
    for (const p of need) { const s = c.rng.pick(free.filter(x => !full[x])); full[s] = p; }
    const fen = fenOf(full);
    return legal(fen) && !gameOf(fen).chess.isCheck() && fen;
  }, 60);
}

/** Peças que podem aparecer como obstáculo ou alvo. */
const extras = (c, t) => ['p', 'r', 'b', 'q', 'n'].filter(x => c.types.has(x) || x === t);

function boardWith(c, t, whites, blacks) {
  return attempt(() => {
    const pool = extras(c, t);
    // a peça em questão é a única branca do seu tipo, para não haver dúvida
    const friends = pool.filter(x => x !== t);
    const spec = [[t.toUpperCase()]];
    for (let i = 0; i < whites && friends.length; i++) spec.push([c.rng.pick(friends).toUpperCase()]);
    for (let i = 0; i < blacks; i++) spec.push([c.rng.pick(pool)]);
    const map = scatter(c.rng, spec);
    if (!map) return null;
    const sq = Object.keys(map)[0];
    if (t === 'p' && (row(sq) === 8 || row(sq) > 6)) return null;
    const fen = complete(c, map);
    return fen && { fen, sq, moves: movesOf(c, fen, sq) };
  });
}

function shortest(fen, from, to) {
  const base = mapFromFen(fen);
  const piece = base[from];
  let layer = [from];
  const seen = new Set(layer);
  for (let n = 1; n <= 6 && layer.length; n++) {
    const next = [];
    for (const s of layer) {
      const map = { ...base };
      delete map[from];
      map[s] = piece;
      for (const d of reach(fenOf(map), s)) {
        if (d === to) return n;
        if (base[d]) continue; // não passa por cima nem captura
        if (!seen.has(d)) { seen.add(d); next.push(d); }
      }
    }
    layer = next;
  }
  return null;
}

const mover = t => [
  c => {
    const sq = c.rng.pick(t === 'p' ? SQUARES.filter(s => row(s) > 1 && row(s) < 7) : SQUARES);
    const fen = complete(c, { [sq]: t.toUpperCase() });
    const to = fen && movesOf(c, fen, sq).map(m => m.to);
    if (!to?.length) return null;
    return squares({
      title: by(c, { k: `Para onde vai ${art(t)}?`, d: `Movimento: ${pieceName(t)}` }), text: by(c, { k: `Mostre **uma** casa aonde ${art(t)} pode ir.`, d: `Marque **uma** casa que ${art(t)} pode alcançar em um lance.` }),
      fen, marks: { ring: [sq] }, answer: [...new Set(to)], need: 1, hint: RULE[t], why: why(t), explain: RULE[t],
    });
  },
  c => {
    const b = attempt(() => { const x = boardWith(c, t, t === 'n' ? 2 : 1, 2); const caps = x?.moves.filter(m => m.captured); return caps?.length >= 1 && caps.length < 3 && { ...x, caps }; }, 400);
    if (!b) return null;
    return squares({
      title: 'O que dá para capturar?', text: by(c, { k: `Mostre **todas** as peças pretas que ${art(t)} branc${'qr'.includes(t) ? 'a' : 'o'} pode pegar.`, d: `Marque **todas** as peças pretas que ${art(t)} branc${'qr'.includes(t) ? 'a' : 'o'} de ${b.sq} pode capturar.` }),
      fen: b.fen, marks: { ring: [b.sq] }, answer: b.caps.map(m => m.to), hint: `${RULE[t]} Verifique se o caminho está livre.`,
      why: s => (new Game(b.fen).piece(s)?.color === 'b' ? `A peça de ${s} está fora do alcance ou atrás de outra. ${RULE[t]}` : `Em ${s} não há peça preta para capturar.`),
      explain: `${cap(art(t))} captura em ${b.caps.map(m => m.to).join(' e ')}. ${RULE[t]}`,
    });
  },
  t === 'p'
    ? c => {
      const r = c.rng.int(2, 6);
      const sq = at(c.rng.int(0, 7), r);
      const n = r === 2 ? 5 : 8 - r;
      return quiz(c, { title: 'Contando lances', text: by(c, { k: `Em quantos lances, **no mínimo**, o peão chega ao fim do tabuleiro?`, d: `Com o caminho livre, em quantos lances, **no mínimo**, este peão chega à última fileira?` }), fen: complete(c, { [sq]: 'P', ...(c.types.has('k') ? { [at(col(sq) > 3 ? 0 : 7, 1)]: 'K', [at(col(sq) > 3 ? 0 : 7, 8)]: 'k' } : {}) }) ?? fenOf({ [sq]: 'P' }), marks: { ring: [sq] },
        options: [n, [n + 1, r === 2 ? 'Na casa inicial ele pode andar duas casas.' : 'Conte as casas que faltam até a fileira 8.'], [n - 1 || n + 2, 'Ele anda uma casa por lance (duas só na casa inicial).'], [n + 3, 'Você contou lances demais.']], hint: 'Na casa inicial, o primeiro lance pode ser de duas casas.', explain: `São ${n} lances.` });
    }
    : c => {
      const b = attempt(() => {
        const x = boardWith(c, t, t === 'n' ? 0 : 3, 0);
        if (!x) return null;
        const to = c.rng.pick(SQUARES.filter(s => s !== x.sq && !mapFromFen(x.fen)[s] && (t !== 'b' || isDark(s) === isDark(x.sq))));
        const n = shortest(x.fen, x.sq, to);
        return n && n >= 2 && n <= (t === 'k' ? 5 : 4) && { ...x, to, n };
      }, 200);
      if (!b) return null;
      const opts = [1, 2, 3, 4, 5, 6].filter(n => n !== b.n && Math.abs(n - b.n) <= 2).slice(0, 3);
      return quiz(c, { title: 'O caminho mais curto', text: by(c, { k: `Em quantos lances, no mínimo, ${art(t)} chega à estrela?`, d: `Em quantos lances, **no mínimo**, ${art(t)} de ${b.sq} chega a ${b.to}?` }), fen: b.fen, marks: { target: [b.to], ring: [b.sq] },
        options: [b.n, ...opts.map(n => [n, n < b.n ? 'Não dá para chegar com tão poucos lances.' : 'Dá para chegar com menos lances.'])], hint: `${RULE[t]} Planeje casa por casa.`, explain: `O caminho mais curto tem ${b.n} lances.` });
    },
];

// ---------- rei ----------
const rei = mover('k');
rei[1] = c => {
  const pool = ['r', 'b', 'q', 'n'].filter(t => c.types.has(t));
  if (!pool.length) return null;
  const b = attempt(() => {
    const map = scatter(c.rng, [['K', SQUARES.filter(s => row(s) > 1 && row(s) < 8 && col(s) > 0 && col(s) < 7)], ['k', SQUARES], [c.rng.pick(pool)]]);
    const fen = fenOf(map);
    if (!legal(fen)) return null;
    const g = gameOf(fen);
    const sq = g.kingSquare('w');
    const safe = g.movesFrom(sq).map(m => m.to);
    return g.status() === 'none' && safe.length >= 2 && safe.length <= 6 && { fen, sq, safe };
  });
  if (!b) return null;
  return squares({
    title: 'Casas seguras', text: by(c, { k: 'Mostre **todas** as casas aonde o rei branco pode ir sem perigo.', d: 'Marque **todas** as casas para as quais o rei branco pode ir.' }), fen: b.fen, marks: { ring: [b.sq] }, answer: b.safe,
    hint: 'Ele não vai para casa ameaçada nem encosta no outro rei.', why: s => (dist(s, b.sq) !== 1 ? `${s} está longe: o rei anda uma casa.` : `${s} está ameaçada por uma peça preta.`), explain: `Casas permitidas: ${b.safe.join(', ')}.`,
  });
};
rei[2] = c => {
  const pool = ['r', 'b', 'q', 'n'].filter(t => c.types.has(t));
  if (!pool.length) return null;
  const want = c.rng.chance(.5);
  const b = attempt(() => {
    const K = c.rng.pick(SQUARES.filter(s => row(s) > 1 && row(s) < 8 && col(s) > 0 && col(s) < 7));
    const near = SQUARES.filter(s => dist(s, K) === 1 && row(s) > 1 && row(s) < 8);
    const victim = c.rng.pick(near);
    const map = scatter(c.rng, [['K', [K]], ['p', [victim]], ['k', SQUARES.filter(s => dist(s, K) > 2)], [c.rng.pick(pool), SQUARES.filter(s => dist(s, K) > 1)]]);
    const fen = fenOf(map);
    if (!legal(fen) || gameOf(fen).status() !== 'none') return null;
    const can = gameOf(fen).movesFrom(K).some(m => m.to === victim);
    return can === want && { fen, K, victim };
  });
  if (!b) return null;
  return quiz(c, { title: 'O rei pode capturar?', text: by(c, { k: 'O rei branco pode pegar o peão?', d: `O rei branco pode capturar o peão de ${b.victim}?` }), fen: b.fen, marks: { ring: [b.K, b.victim] }, keep: ['Sim', 'Não'],
    options: want ? ['Sim', ['Não', 'Nenhuma peça defende o peão: pode capturar.']] : ['Não', ['Sim', 'O peão está defendido: o rei ficaria em xeque.']], hint: 'O rei nunca vai para casa atacada: se o peão estiver defendido, capturá-lo é entrar em xeque.', explain: want ? 'O peão não está defendido.' : 'Outra peça preta defende o peão.' });
};

// ---------- promoção ----------
const promocao = [
  c => {
    const files = c.rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 3);
    const map = { [at(files[0], 7)]: 'P', [at(files[1], c.rng.int(3, 5))]: 'P', [at(files[2], c.rng.int(2, 6))]: 'P' };
    return squares({ title: 'Quem promove agora?', text: by(c, { k: 'Mostre o peão que vira outra peça **neste lance**.', d: 'Marque o peão branco que pode promover **neste lance**.' }), fen: complete(c, map), answer: [at(files[0], 7)], hint: 'Ele está a um passo da última fileira.', why: s => (map[s] ? `O peão de ${s} ainda está longe da fileira 8.` : `Em ${s} não há peão.`), explain: 'O peão da fileira 7 chega à fileira 8 e é promovido.' });
  },
  c => {
    const r = c.rng.int(3, 6);
    const sq = at(c.rng.int(0, 7), r);
    return quiz(c, { title: 'Quanto falta?', text: 'Quantos lances faltam para este peão promover?', fen: complete(c, { [sq]: 'P', [at(col(sq) > 3 ? 0 : 7, 1)]: 'K', [at(col(sq) > 3 ? 0 : 7, 8)]: 'k' }), marks: { ring: [sq] }, options: [8 - r, [8 - r + 1, 'Você contou uma casa a mais.'], [8 - r - 1 || 5, 'Você contou uma casa a menos.'], [8 - r + 2, 'Conte até a fileira 8.']], hint: 'Conte as casas até a fileira 8.', explain: `Da fileira ${r} até a 8 faltam ${8 - r}.` });
  },
  c => {
    const f = c.rng.int(0, 7);
    const left = f > 0 && c.rng.chance(.7);
    const rightSide = f < 7 && c.rng.chance(.7);
    const ahead = c.rng.chance(.5);
    const map = { [at(f, 7)]: 'P' };
    if (ahead) map[at(f, 8)] = 'n';
    if (left) map[at(f - 1, 8)] = 'r';
    if (rightSide) map[at(f + 1, 8)] = 'b';
    const n = (ahead ? 0 : 1) + (left ? 1 : 0) + (rightSide ? 1 : 0);
    const fen = attempt(() => { const x = complete(c, map); return x && gameOf(x).movesFrom(at(f, 7)).reduce((set, m) => set.add(m.to), new Set()).size === n && x; }, 20);
    if (!fen) return null;
    return quiz(c, { title: 'De quantas maneiras?', text: by(c, { k: 'Em quantas **casas** este peão pode chegar para virar outra peça?', d: 'Em quantas **casas** diferentes este peão pode promover agora?' }), fen, keep: ['0', '1', '2', '3'], options: [n, ...[0, 1, 2, 3].filter(x => x !== n).map(x => [x, 'Confira a casa da frente e as duas diagonais.'])], hint: 'Para frente, se estiver livre; na diagonal, só capturando.', explain: `São ${n}: ${ahead ? 'a frente está ocupada' : 'a frente está livre'} e há ${n - (ahead ? 0 : 1)} captura(s) possível(is).` });
  },
];

export const BASIC = { cores, linhas, enderecos, valor, peao: mover('p'), torre: mover('r'), bispo: mover('b'), dama: mover('q'), cavalo: mover('n'), rei, promocao };
