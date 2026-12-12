// Biblioteca "Aprenda a Ensinar": para quem sabe jogar, mas ainda não sabe ensinar.
// Segue a apostila oficial: ordem do curso, conduta, postura do professor, organização da sala,
// adaptação por idade e "como aplicar em aula".
import { PARTE1, PARTE2 } from './parte1.js';
import { PARTE3, PARTE4 } from './parte2.js';
import { PARTE5 } from './parte3.js';
import { LICOES_NOVAS as N } from './parte4.js';
export { itensDaLicao, PRATICA } from '../aprenda/blocos.js';

// A aula na prática vem logo depois dos primeiros passos: é o que o professor precisa para a primeira aula.
// Os ids das lições não mudam (o progresso salvo continua valendo); só a ordem e a numeração.
export const PARTES = [
  { id: 'primeiros-passos', titulo: 'Primeiros passos', texto: 'O que é preciso para ensinar, como preparar a primeira aula e como apresentar o tabuleiro.', licoes: PARTE1 },
  { id: 'a-aula', titulo: 'A aula na prática', texto: 'Organizar a turma, conduzir a aula nos 7 passos, perceber as dificuldades e avaliar.', licoes: PARTE4 },
  { id: 'ensinando-o-jogo', titulo: 'Ensinando o jogo', texto: 'As peças, as regras, o xeque, os mates básicos, a notação, as táticas e as aberturas: o que mostrar, em que ordem e com quais frases.', licoes: [...PARTE2, N.mates, N.notacao, N.taticas] },
  { id: 'os-alunos', titulo: 'Conhecendo os alunos', texto: 'Crianças, idades e níveis diferentes, inclusão e ritmos diferentes na mesma turma.', licoes: [...PARTE3, N.inclusao] },
  { id: 'na-escola', titulo: 'O xadrez na escola', texto: 'O raciocínio lógico, revezamentos de Educação Física que levam à mesa e os torneios da escola.', licoes: [...PARTE5, N.torneios] },
];

/**
 * Os exercícios desta biblioteca aparecem como "Situações de sala". As alternativas certas foram
 * escritas sempre na mesma posição; aqui elas são espalhadas entre A, B, C e D de um jeito fixo
 * (a mesma ordem em todas as visitas).
 */
function espalhar(licao, n) {
  let k = n * 3;
  const secoes = licao.secoes.map(s => ({
    ...s, blocos: s.blocos.map(b => (b.k !== 'quiz' ? b : {
      tipo: 'Situações de sala', ...b, perguntas: b.perguntas.map(q => {
        const alvo = (k++ * 7 + 2) % q.op.length;
        const resto = q.op.filter((_, i) => i !== q.a);
        // nao: por que cada alternativa errada não funciona (na ordem de "resto"); vira "por", alinhado às alternativas
        const por = q.nao && [...q.nao.slice(0, alvo), null, ...q.nao.slice(alvo)];
        return { ...q, op: [...resto.slice(0, alvo), q.op[q.a], ...resto.slice(alvo)], a: alvo, por };
      }),
    })),
  }));
  return { ...licao, secoes };
}

/** Todas as lições numa sequência só, com número e parte. */
export const LICOES = PARTES.flatMap(parte => parte.licoes.map(l => ({ ...l, parte })))
  .map((l, i) => ({ ...espalhar(l, i), n: i + 1 }));

export const licaoPorId = id => LICOES.find(l => l.id === id) ?? null;
