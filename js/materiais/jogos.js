// Atividades lúdicas: colorir, caça-palavras e palavras cruzadas.
// Caça-palavras e cruzadas são montados por um gerador com semente fixa: a folha sai sempre igual,
// e o gabarito mostra exatamente onde está cada palavra.
import { h } from '../core/dom.js';
import { folha, gabarito, p, titulo, grade, pecaColorir, respostas, sorteio, casasDe } from './papel.js';

// ---------- colorir ----------
const PECAS = [['K', 'Rei'], ['Q', 'Dama'], ['R', 'Torre'], ['B', 'Bispo'], ['N', 'Cavalo'], ['P', 'Peão']];
const CAVALO = '8/8/8/8/3N4/8/8/8 w - - 0 1';
const BISPO = '8/8/8/8/8/8/8/2B5 w - - 0 1';

export function colorir() {
  const cavalo = casasDe(CAVALO, 'd4');
  // o bispo chega a h6 num lance só; pinta-se a diagonal inteira do caminho (conferida pelas regras)
  const rota = ['d2', 'e3', 'f4', 'g5', 'h6'].filter(sq => casasDe(BISPO, 'c1').includes(sq));
  return [
    folha({ titulo: 'Pinte as peças do xadrez', sub: 'Pinte cada peça com a cor que quiser. Depois, leia o nome de cada uma em voz alta.' },
      h('div', { class: 'mat-pecas' }, PECAS.map(([t, n]) => pecaColorir(t, n)))),
    folha({ titulo: 'Pinte o tabuleiro', sub: 'O tabuleiro tem **64 casas**: 32 claras e 32 escuras. Pinte as casas escuras. **Dica:** a casa do canto de baixo, à direita, é **clara**; a do canto da esquerda (a1) já está pintada para você começar.' },
      grade({ pintar: ['a1'] })),
    folha({ titulo: 'Pinte as casas do cavalo', sub: 'O cavalo anda em **“L”**: duas casas para um lado e uma para o outro. Pinte todas as casas aonde o cavalo pode ir. Conte: são **8 casas**!' },
      grade({ pecas: { d4: 'N' } })),
    folha({ titulo: 'O caminho do bispo', sub: 'O bispo anda na **diagonal** e nunca muda de cor. Pinte as casas da diagonal que leva o bispo até a estrela. Elas são todas da mesma cor?' },
      grade({ pecas: { c1: 'B' }, estrela: ['h6'] })),
    folha({ titulo: 'Desenhe e pinte', sub: 'Desenhe a sua peça preferida no quadro e pinte. Depois, escreva como ela anda.' },
      h('div', { class: 'mat-quadro' }), p('A minha peça preferida é: ______________________'), p('Ela anda assim: ____________________________________________')),
    gabarito('Atividades para colorir',
      titulo('Pinte as casas do cavalo'), grade({ pecas: { d4: 'N' }, pintar: cavalo }), p(`Casas: ${cavalo.join(', ')}.`),
      titulo('O caminho do bispo'), grade({ pecas: { c1: 'B' }, estrela: ['h6'], pintar: rota }), p(`A diagonal: ${rota.join(', ')} (todas casas escuras, como c1).`)),
  ];
}

// ---------- caça-palavras ----------
const tirarAcento = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
const DIRS_FACIL = [[1, 0], [0, 1]];
const DIRS_TODAS = [[1, 0], [0, 1], [1, 1], [-1, 1], [-1, 0], [0, -1], [-1, -1], [1, -1]];

/** Monta a grade: devolve { letras, lugares: { palavra: [[x, y], ...] } }. */
export function montarCaca(palavras, tamanho, dirs, semente) {
  const rnd = sorteio(semente);
  const g = Array.from({ length: tamanho }, () => Array(tamanho).fill(''));
  const lugares = {};
  const ordem = [...palavras].sort((a, b) => b.length - a.length);
  for (const pal of ordem) {
    const w = tirarAcento(pal);
    let ok = false;
    for (let t = 0; t < 2000 && !ok; t++) {
      const [dx, dy] = dirs[Math.floor(rnd() * dirs.length)];
      const x0 = Math.floor(rnd() * tamanho), y0 = Math.floor(rnd() * tamanho);
      const cel = [...w].map((_, i) => [x0 + dx * i, y0 + dy * i]);
      if (cel.some(([x, y]) => x < 0 || y < 0 || x >= tamanho || y >= tamanho)) continue;
      if (cel.some(([x, y], i) => g[y][x] && g[y][x] !== w[i])) continue;
      cel.forEach(([x, y], i) => { g[y][x] = w[i]; });
      lugares[pal] = cel;
      ok = true;
    }
    if (!ok) throw new Error(`Caça-palavras: não coube ${pal}`);
  }
  const ABC = 'ABCDEFGHIJLMNOPQRSTUVXZ';
  const letras = g.map(row => row.map(c => c || ABC[Math.floor(rnd() * ABC.length)]));
  return { letras, lugares };
}

const gradeCaca = ({ letras, lugares }, marcar = false) => {
  const achadas = new Set(marcar ? Object.values(lugares).flat().map(([x, y]) => `${x},${y}`) : []);
  return h('table', { class: 'mat-caca' }, h('tbody', {}, letras.map((row, y) =>
    h('tr', {}, row.map((c, x) => h('td', { class: achadas.has(`${x},${y}`) ? 'on' : null }, c))))));
};

function cacaPalavras({ titulo: nome, sub, palavras, tamanho, dirs, semente }) {
  const caca = montarCaca(palavras, tamanho, dirs, semente);
  const banco = h('ul', { class: 'mat-banco' }, palavras.map(w => h('li', {}, h('span', { class: 'mat-box' }), w)));
  return [
    folha({ titulo: nome, sub }, gradeCaca(caca), titulo('Palavras para encontrar'), banco),
    gabarito(nome, gradeCaca(caca, true)),
  ];
}

export const CACA = [
  { id: 'caca-pecas', titulo: 'Caça-palavras: as peças', publico: '1º ao 3º ano', resumo: 'Grade 10 × 10 com as peças e as primeiras palavras do jogo, só na horizontal e na vertical.',
    sub: 'Encontre as palavras na grade. Elas estão **na horizontal** (da esquerda para a direita) e **na vertical** (de cima para baixo). Pinte cada palavra que achar e marque um X na lista. As palavras estão sem acento.',
    palavras: ['REI', 'DAMA', 'TORRE', 'BISPO', 'CAVALO', 'PEÃO', 'XEQUE', 'MATE', 'CASA'], tamanho: 10, dirs: DIRS_FACIL, semente: 7 },
  { id: 'caca-regras', titulo: 'Caça-palavras: o jogo de xadrez', publico: '4º ano em diante', resumo: 'Grade 14 × 14 com palavras das regras, em todas as direções, inclusive de trás para frente.',
    sub: 'Encontre as palavras na grade. Elas podem estar **em qualquer direção**: horizontal, vertical, diagonal e até de trás para frente. As palavras estão sem acento.',
    palavras: ['TABULEIRO', 'XADREZ', 'PROMOÇÃO', 'ROQUE', 'EMPATE', 'AFOGAMENTO', 'CAPTURA', 'COLUNA', 'FILEIRA', 'DIAGONAL', 'ABERTURA', 'GARFO', 'CRAVADA', 'XEQUE', 'MATE'], tamanho: 14, dirs: DIRS_TODAS, semente: 21 },
].map(c => ({ ...c, gerar: () => cacaPalavras(c) }));

// ---------- palavras cruzadas ----------
/** Coloca as palavras cruzando umas com as outras. Devolve { cels, itens: [{ w, x, y, dir, n, dica }] } já recortado. */
export function montarCruzada(lista) {
  const ws = lista.map(([w, dica]) => ({ w: tirarAcento(w), dica, orig: w })).sort((a, b) => b.w.length - a.w.length);
  const grid = new Map();
  const key = (x, y) => `${x},${y}`;
  const at = (x, y) => grid.get(key(x, y));
  const pos = [];
  const cabe = (w, x, y, dx, dy) => {
    let cruza = 0;
    if (at(x - dx, y - dy) || at(x + dx * w.length, y + dy * w.length)) return -1;
    for (let i = 0; i < w.length; i++) {
      const cx = x + dx * i, cy = y + dy * i, c = at(cx, cy);
      if (c) { if (c !== w[i]) return -1; cruza++; continue; }
      // vizinhos laterais vazios (para não grudar em outra palavra)
      if (at(cx + dy, cy + dx) || at(cx - dy, cy - dx)) return -1;
    }
    return cruza;
  };
  const por = (it, x, y, dx, dy) => { [...it.w].forEach((c, i) => grid.set(key(x + dx * i, y + dy * i), c)); pos.push({ ...it, x, y, dir: dx ? 'H' : 'V' }); };
  por(ws[0], 0, 0, 1, 0);
  const colocar = it => {
    let melhor = null;
    for (const p0 of pos) {
      for (let i = 0; i < p0.w.length; i++) {
        for (let j = 0; j < it.w.length; j++) {
          if (p0.w[i] !== it.w[j]) continue;
          const [dx, dy] = p0.dir === 'H' ? [0, 1] : [1, 0];
          const cx = p0.x + (p0.dir === 'H' ? i : 0), cy = p0.y + (p0.dir === 'V' ? i : 0);
          const x = cx - dx * j, y = cy - dy * j;
          const c = cabe(it.w, x, y, dx, dy);
          if (c > 0) {
            const nota = c * 100 - (Math.abs(x) + Math.abs(y));
            if (!melhor || nota > melhor.nota) melhor = { x, y, dx, dy, nota };
          }
        }
      }
    }
    if (!melhor) return false;
    por(it, melhor.x, melhor.y, melhor.dx, melhor.dy);
    return true;
  };
  // a palavra que não coube tenta de novo depois das outras (mais letras para cruzar), até não caber mais nenhuma
  let fila = ws.slice(1).filter(it => !colocar(it));
  for (let antes = -1; fila.length && fila.length !== antes;) { antes = fila.length; fila = fila.filter(it => !colocar(it)); }
  const sobra = fila.map(it => it.orig);
  const xs = [...grid.keys()].map(k => +k.split(',')[0]), ys = [...grid.keys()].map(k => +k.split(',')[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys);
  const largura = Math.max(...xs) - x0 + 1, altura = Math.max(...ys) - y0 + 1;
  const itens = pos.map(it => ({ ...it, x: it.x - x0, y: it.y - y0 }));
  // numeração na ordem de leitura
  const inicios = [...new Set(itens.map(it => key(it.x, it.y)))].sort((a, b) => { const [ax, ay] = a.split(',').map(Number), [bx, by] = b.split(',').map(Number); return ay - by || ax - bx; });
  itens.forEach(it => { it.n = inicios.indexOf(key(it.x, it.y)) + 1; });
  const cels = Array.from({ length: altura }, (_, y) => Array.from({ length: largura }, (_, x) => grid.get(key(x + x0, y + y0)) ?? null));
  return { cels, itens, sobra, largura, altura };
}

const gradeCruzada = ({ cels, itens }, resposta = false) => {
  const num = new Map(itens.map(it => [`${it.x},${it.y}`, it.n]));
  return h('table', { class: 'mat-cruz' }, h('tbody', {}, cels.map((row, y) => h('tr', {}, row.map((c, x) => (c
    ? h('td', { class: 'on' }, h('span', {}, num.has(`${x},${y}`) && h('small', {}, num.get(`${x},${y}`)), resposta && h('b', {}, c)))
    : h('td')))))));
};

function cruzada({ titulo: nome, sub, palavras }) {
  const cz = montarCruzada(palavras);
  const pistas = dir => itens => itens.filter(it => it.dir === dir).sort((a, b) => a.n - b.n).map(it => h('li', { value: it.n }, `${it.dica} (${it.w.length} letras)`));
  return [
    folha({ titulo: nome, sub }, gradeCruzada(cz),
      h('div', { class: 'mat-pistas' },
        h('div', {}, titulo('Horizontais'), h('ol', {}, pistas('H')(cz.itens))),
        h('div', {}, titulo('Verticais'), h('ol', {}, pistas('V')(cz.itens))))),
    gabarito(nome, gradeCruzada(cz, true),
      respostas(cz.itens.sort((a, b) => a.n - b.n || (a.dir > b.dir ? 1 : -1)).map(it => [it.n, `${it.dir === 'H' ? 'Horizontal' : 'Vertical'}: ${it.orig}`]))),
  ];
}

export const CRUZADAS = [
  { id: 'cruzada-pecas', titulo: 'Palavras cruzadas: as peças', publico: '2º ao 5º ano', resumo: 'As seis peças e o tabuleiro, com dicas sobre o movimento de cada uma.',
    sub: 'Leia as dicas e escreva a resposta nos quadradinhos, uma letra em cada. Escreva sem acento.',
    palavras: [['TABULEIRO', 'Tem 64 casas, claras e escuras'], ['CAVALO', 'Anda em “L” e é a única peça que pula'], ['BISPO', 'Anda na diagonal e nunca muda de cor'], ['TORRE', 'Anda em linha reta: para frente, para trás e para os lados'], ['DAMA', 'A peça mais forte: anda como a torre e como o bispo'], ['REI', 'Anda uma casa por vez e não pode ficar em xeque'], ['PEÃO', 'Anda para frente e captura na diagonal'], ['XADREZ', 'O nome do jogo']] },
  { id: 'cruzada-regras', titulo: 'Palavras cruzadas: as regras', publico: '4º ano em diante', resumo: 'Xeque, mate, roque, promoção, empates e as linhas do tabuleiro.',
    sub: 'Leia as dicas e escreva a resposta nos quadradinhos, uma letra em cada. Escreva sem acento.',
    palavras: [['AFOGAMENTO', 'Sem xeque e sem nenhum lance legal: empate por…'], ['PROMOÇÃO', 'O peão chega à última fileira e vira outra peça'], ['DIAGONAL', 'Linha inclinada, sempre da mesma cor'], ['FILEIRA', 'Linha horizontal do tabuleiro, numerada de 1 a 8'], ['COLUNA', 'Linha vertical do tabuleiro, com letras de a até h'], ['CAPTURA', 'Tirar uma peça do adversário do tabuleiro'], ['EMPATE', 'Quando ninguém vence a partida'], ['XEQUE', 'O rei está sendo atacado'], ['ROQUE', 'Lance especial do rei junto com a torre'], ['MATE', 'Xeque sem defesa: xeque-…']] },
].map(c => ({ ...c, gerar: () => cruzada(c) }));

export const COLORIR = { id: 'colorir', titulo: 'Atividades para colorir', publico: '1º ao 3º ano', resumo: 'As peças para pintar, o tabuleiro, as casas do cavalo, o caminho do bispo e um desenho livre.', gerar: colorir };
