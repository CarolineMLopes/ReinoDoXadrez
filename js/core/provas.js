// Provas salvas no banco (tabelas provas e questoes), sempre da conta do professor logado.
import { db } from './supa.js';

const COLS = 'id,ordem,tipo,tema,enunciado,fen,desenho,alternativas,resposta';

export const provas = {
  list: turmaId => db.select('provas', { turma_id: `eq.${turmaId}`, select: 'id,titulo,escola,temas,criada_em,atualizada_em', order: 'criada_em.desc' }),
  async get(id) {
    const [p] = await db.select('provas', { id: `eq.${id}` });
    if (!p) return null;
    p.questoes = await db.select('questoes', { prova_id: `eq.${id}`, select: COLS, order: 'ordem' });
    return p;
  },
  /** Cria a prova e as 10 questões. Se as questões falharem, apaga a prova (não fica pela metade). */
  async create(turmaId, { titulo, escola, temas, questoes }) {
    if (questoes.length !== 10) throw new Error('A prova precisa ter 10 questões.');
    const id = crypto.randomUUID();
    await db.insert('provas', { id, turma_id: turmaId, titulo, escola: escola || null, temas });
    try {
      await db.insert('questoes', questoes.map(q => ({ prova_id: id, ordem: q.ordem, tipo: q.tipo, tema: q.tema, enunciado: q.enunciado, fen: q.fen, desenho: q.desenho, alternativas: q.alternativas, resposta: q.resposta })));
    } catch (e) {
      await db.remove('provas', { id: `eq.${id}` }).catch(() => {});
      throw e;
    }
    return id;
  },
  async save(prova, changed) {
    await db.update('provas', { id: `eq.${prova.id}` }, { titulo: prova.titulo, escola: prova.escola || null, atualizada_em: new Date().toISOString() });
    for (const q of changed) await db.update('questoes', { id: `eq.${q.id}` }, { enunciado: q.enunciado, alternativas: q.alternativas, resposta: q.resposta });
  },
  remove: id => db.remove('provas', { id: `eq.${id}` }),

  // ---------- notas (tabela prova_notas; aluno = número do aluno na turma) ----------
  notasDaTurma: turmaId => db.select('prova_notas', { turma_id: `eq.${turmaId}`, select: 'prova_id,aluno,nota,lancada_em' }),
  notasDaProva: provaId => db.select('prova_notas', { prova_id: `eq.${provaId}`, select: 'aluno,nota' }),
  /** notas: { numeroDoAluno: nota | null }. null apaga a nota. */
  async salvarNotas(prova, turmaId, notas) {
    const gravar = Object.entries(notas).filter(([, n]) => n !== null).map(([aluno, nota]) => ({ prova_id: prova, turma_id: turmaId, aluno: Number(aluno), nota }));
    const apagar = Object.entries(notas).filter(([, n]) => n === null).map(([a]) => a);
    if (gravar.length) await db.insert('prova_notas', gravar, { upsert: true });
    if (apagar.length) await db.remove('prova_notas', { prova_id: `eq.${prova}`, aluno: `in.(${apagar.join(',')})` });
  },
};
