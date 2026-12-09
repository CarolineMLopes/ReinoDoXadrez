// Confere as apostilas do professor. No console do navegador:
//   (await import('/js/dev/validar-apoio.js')).validarApoio()
// O material de apoio é só para ler na tela (não há PDF nem impressão).
import { levels } from '../content/levels.js';
import { Game } from '../core/game.js';
import { Chess, validateFen } from '../../vendor/chess.js';
import { montarApostila, CONTEUDO, GLOSSARIO } from '../apoio/montar.js';
import { SKILLS, NEEDS, skillsOf, isReview } from '../gerador/conteudos.js';

const aulas = () => levels.flatMap(y => y.aulas.map(a => a.id));

/** Posição com os dois reis: FEN válido e quem não joga não pode estar em xeque. */
function checkFen(fen) {
  const kings = (fen.split(' ')[0].match(/k/gi) ?? []).length;
  if (kings !== 2) return null;
  const v = validateFen(fen.split(' ').length > 1 ? fen : `${fen} w - - 0 1`);
  if (!v.ok) return v.error;
  const g = new Game(fen, 'match');
  const side = g.turn;
  const other = side === 'w' ? 'b' : 'w';
  return g.chess.isAttacked(g.kingSquare(other), side) ? 'rei de quem não joga em xeque' : null;
}

export function validarApoio() {
  const problems = [];
  const bad = (id, t) => problems.push(`${id}: ${t}`);
  for (const s of Object.keys(SKILLS)) {
    const k = CONTEUDO[s];
    // temas só da apostila oficial: o texto de estudo está em content/oficial/temas.js
    if (!k) { if (!['conduta', 'montagem', 'guerra', 'ganho'].includes(s)) bad(s, 'sem texto de estudo'); continue; }
    // o relógio não usa tabuleiro: não tem exemplos com diagrama
    const campos = ['master', 'abilities', 'intro', 'concepts', 'rules', 'exceptions', 'cases', 'examples', 'errors', 'never', 'say', 'demos', 'ask', 'summary', 'gloss'].filter(f => !(['relogio', 'historia'].includes(s) && f === 'examples'));
    for (const f of campos) if (!k[f]?.length) bad(s, `falta ${f}`);
    k.gloss.forEach(t => { if (!GLOSSARIO[t]) bad(s, `glossário sem “${t}”`); });
    (k.examples ?? []).forEach(e => {
      const err = checkFen(e.fen);
      if (err) bad(`${s} / ${e.t}`, err);
      if (/^Mate\b|O mate$|: o mate$/i.test(e.t) && !new Chess(e.fen).isCheckmate()) bad(`${s} / ${e.t}`, 'não é mate');
      if (/afogamento|empate por/i.test(e.t) && !/^Não/.test(e.t) && !new Chess(e.fen).isStalemate()) bad(`${s} / ${e.t}`, 'não é afogamento');
      // casas pintadas de uma única peça branca: confere com o chess.js
      if (/^Movimento|^As oito casas|^Bloqueio/.test(e.t) && s !== 'peao') {
        const g = new Chess(e.fen);
        const type = { torre: 'r', bispo: 'b', dama: 'q', cavalo: 'n', rei: 'k' }[s];
        const real = g.moves({ verbose: true }).filter(m => m.piece === type).map(m => m.to).sort().join();
        if (real !== [...e.hl].sort().join()) bad(`${s} / ${e.t}`, `casas marcadas não conferem: ${real}`);
      }
    });
  }
  let figures = 0;
  let noKings = 0;
  for (const id of aulas()) {
    const doc = montarApostila(id);
    const skills = skillsOf(id);
    // a aula de revisão não ensina matéria nova e tem apostila resumida (10 seções)
    if (!skills.length && !isReview(id)) bad(id, 'aula sem conteúdo em TEACHES');
    // oficiais: 8 partes + condução (+ notas sobre a apostila); complementares: 11 seções
    const oficial = !levels.find(y => y.aulas.some(a => a.id === id)).complementar;
    const esperado = oficial ? 9 + (doc.sections.some(s => s.title === 'Atenção') ? 1 : 0) : isReview(id) ? 10 : 11;
    if (doc.sections.length !== esperado) bad(id, `${doc.sections.length} seções`);
    doc.sections.forEach(s => { if (!s.blocks.length) bad(id, `seção ${s.n} vazia`); });
    for (const b of doc.sections.flatMap(s => s.blocks)) {
      const texts = JSON.stringify(b);
      if (/undefined|\[object|"null"/.test(texts)) bad(id, `texto quebrado em ${b.k}: ${texts.slice(0, 120)}`);
      if (b.k === 'ul' && b.items.some(x => !x)) bad(id, 'item vazio');
      if ((b.k === 'ul' || b.k === 'dia') && !b.items.length) bad(id, 'lista vazia');
      if (b.k === 'dia') b.items.forEach(f => {
        figures++;
        if ((f.fen.split(' ')[0].match(/k/gi) ?? []).length !== 2) noKings++;
        const err = checkFen(f.fen);
        if (err) bad(id, `diagrama “${f.title}” ${f.fen}: ${err}`);
      });
    }
    void NEEDS;
  }
  return { aulas: aulas().length, figures, noKings, problems };
}
