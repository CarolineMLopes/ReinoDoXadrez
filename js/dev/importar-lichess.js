// Importa mates em 1 e em 2 de partidas reais, a partir da base pública de problemas do Lichess
// (https://database.lichess.org/#puzzles, licença CC0). Só a administradora consegue gravar.
// Uso, no console, com o arquivo lichess_db_puzzle.csv.zst dentro da pasta do site:
//   await (await import('/js/dev/importar-lichess.js')).importar('/js/dev/tmp-lichess/puzzles.csv.zst', '/js/dev/tmp-lichess/fzstd.js')
// O descompactador (fzstd, MIT) só é usado aqui e não vai para o site publicado.
import { Chess } from '../../vendor/chess.js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../config.js';
import { auth } from '../core/supa.js';

const POR_FAIXA = 300;                       // exercícios por faixa de dificuldade
const FAIXAS = [[0, 1000], [1000, 1400], [1400, 1800], [1800, 9999]];
const uci = m => ({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] });

/** Confere com o chess.js e devolve o exercício na posição em que o aluno joga. */
function exercicio(fen, moves, n) {
  const g = new Chess(fen);
  g.move(uci(moves[0]));                    // o primeiro lance é do adversário
  const start = g.fen();
  const sol = moves.slice(1);
  if (sol.length !== 2 * n - 1) return null;
  for (const m of sol) g.move(uci(m));
  if (!g.isCheckmate()) return null;
  // mate em 2: nenhum mate em 1 deve existir (senão seria outro exercício)
  if (n === 2) {
    const t = new Chess(start);
    for (const m of t.moves({ verbose: true })) { t.move(m); const mate = t.isCheckmate(); t.undo(); if (mate) return null; }
  }
  return { fen: start, solucao: sol };
}

export async function importar(arquivo, fzstdUrl) {
  if (!auth.session) throw new Error('Entre com a conta de administradora.');
  const { Decompress } = await import(fzstdUrl);
  const bins = { mate1: FAIXAS.map(() => []), mate2: FAIXAS.map(() => []) };
  let linhas = 0, sobra = '';
  const dec = new TextDecoder();
  const take = line => {
    linhas++;
    const c = line.split(',');
    const themes = c[7] ?? '';
    const cat = /\bmateIn1\b/.test(themes) ? 'mate1' : /\bmateIn2\b/.test(themes) ? 'mate2' : null;
    if (!cat || Number(c[5]) < 90 || Number(c[6]) < 300 || Number(c[4]) > 90) return;
    const rating = Number(c[3]);
    const b = bins[cat][FAIXAS.findIndex(([a, z]) => rating >= a && rating < z)];
    // amostra uniforme por faixa (reservatório), para não ficar só com o começo do arquivo
    const item = { fen: c[1], moves: c[2].split(' '), url: c[8], rating };
    b.seen = (b.seen ?? 0) + 1;
    if (b.length < POR_FAIXA * 2) b.push(item); else { const j = Math.floor(Math.random() * b.seen); if (j < b.length) b[j] = item; }
  };
  const d = new Decompress((chunk, final) => {
    const text = sobra + dec.decode(chunk, { stream: !final });
    const parts = text.split('\n');
    sobra = final ? '' : parts.pop();
    for (const p of parts) if (p && !p.startsWith('PuzzleId')) take(p);
  });
  const reader = (await fetch(arquivo)).body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) { d.push(new Uint8Array(0), true); break; }
    d.push(value);
  }
  // valida e grava
  const rows = [];
  const resumo = {};
  for (const [cat, faixas] of Object.entries(bins)) {
    const n = cat === 'mate1' ? 1 : 2;
    resumo[cat] = faixas.map(f => {
      let ok = 0;
      for (const it of f) {
        if (ok >= POR_FAIXA) break;
        const ex = exercicio(it.fen, it.moves, n);
        if (!ex) continue;
        rows.push({ categoria: cat, fen: ex.fen, solucao: ex.solucao, origem: 'partida', fonte: it.url });
        ok++;
      }
      return ok;
    });
  }
  for (let i = 0; i < rows.length; i += 500) {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/mate_exercicios?on_conflict=categoria,fen`, {
      method: 'POST',
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${auth.session.access_token}`, 'Content-Type': 'application/json', Prefer: 'resolution=ignore-duplicates,return=minimal' },
      body: JSON.stringify(rows.slice(i, i + 500)),
    });
    if (!r.ok) throw new Error(`Erro ${r.status} ao gravar: ${await r.text()}`);
  }
  return { linhas, gravados: rows.length, porFaixa: resumo };
}
