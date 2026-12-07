// Iniciantes: tabuleiro, peças, movimento e captura, xeque e xeque-mate e mates elementares.
// As lições partem das do 5º ano, com explicações e desafios a mais. Roque, en passant, empates,
// notação e abertura também são montados aqui, mas entram nos Intermediários.
import { START } from '../../core/game.js';
import { theory, demo, ask, yesNo, solve, mate } from '../ano2/passos.js';
import { pos } from '../abertura.js';
import { after } from '../ano2/abertura.js';
import { modules as ano5 } from '../ano5/index.js';
import { notacao } from './notacao.js';
import { movimento } from './movimento.js';
import { promoTeach, promoAsk } from '../em2/novos.js';

const mod = id => ano5.find(m => m.id === id);
const t = (title, text, board) => ({ type: 'theory', title, text, board });

/** Lição do 5º ano com novas explicações (antes e depois), novas perguntas e sem as dispensáveis. */
function teen(lesson, { intro = [], more = [], questions = [], drop = [] }) {
  const isTeach = s => ['theory', 'demo', 'explore', 'lines'].includes(s.type);
  const kept = lesson.steps.filter(s => !drop.includes(s.title));
  if (kept.length !== lesson.steps.length - drop.length) throw new Error(`drop não encontrado em ${lesson.id}`);
  return { ...lesson, steps: [...intro, ...kept.filter(isTeach), ...more, ...kept.filter(s => !isTeach(s)), ...questions] };
}
const adapt = (id, patch, changes = {}) => {
  const m = mod(id);
  return { ...m, ...changes, lessons: m.lessons.map(l => (typeof patch === 'function' ? teen(l, patch(l.id) ?? {}) : teen(l, patch))) };
};

const tabuleiro = adapt('tabuleiro', {
  intro: [t('Um jogo de informação completa', 'Nada é sorte e nada está escondido: os dois jogadores veem **tudo**. Vence quem **interpreta melhor** a posição.', { fen: START })],
  questions: [
    ask('Um cavalo sai de g1 (casa escura). Depois de 3 lances ele pode estar em uma casa escura?', ['Não', 'Sim', 'Só se capturar'], 0, 'A cada salto a cor troca: 1 clara, 2 escura, 3…'),
    ask('Desafio: quantas casas tem a maior diagonal? E as menores?', ['8 e 2', '8 e 1', '7 e 2', '8 e 4'], 0, 'Pensem em g1–h2.'),
  ],
});

const pecas = adapt('pecas', {
  intro: [t('Força e função', 'Cada peça tem **força** (valor) e **função**: torres precisam de linhas abertas, bispos de diagonais, cavalos de casas firmes no centro.', { fen: START })],
  drop: ['Desafio da dama'],
  questions: [
    ask('Você pode trocar sua torre (5) por bispo e peão (3 + 1). O que mais deve considerar?', ['A atividade das peças depois da troca', 'A cor das peças', 'O número do lance'], 0, 'Valor não é tudo.'),
    ask('Qual sequência de valores está correta?', ['Peão 1, cavalo 3, bispo 3, torre 5, dama 10', 'Peão 1, cavalo 5, bispo 3, torre 4, dama 8', 'Peão 2, cavalo 3, bispo 5, torre 5, dama 10'], 0, 'Confiram a primeira tela.'),
  ],
});

const xeque = adapt('xeque', {
  intro: [theory('O objetivo', 'Ganha-se **dando xeque-mate**, não capturando mais peças. Uma partida pode ser vencida com **menos material**.', '6k1/5ppp/7q/8/8/8/5PPP/R5K1 w - - 0 1', { arrows: [['a1', 'a8']] })],
  questions: [
    mate('6k1/5ppp/7q/8/8/8/5PPP/R5K1 w - - 0 1', 'As brancas têm menos material, mas…', 'Com menos material'),
    ask('Ao receber um xeque, qual é a ordem mais eficiente de análise?', ['Capturar, bloquear, fugir', 'Fugir sempre', 'Bloquear sempre'], 0, 'Comece pelo que ganha material.'),
  ],
  drop: ['Se o rei pode ser protegido por bloqueio, é xeque-mate?'],
});

const pastorzinho = adapt('pastorzinho', {
  more: [theory('Viés e armadilha', 'Planos que contam com o erro do outro funcionam **uma vez**. Jogue o lance que seria bom **mesmo contra a melhor resposta**.', after(0))],
  questions: [ask('Qual princípio vale para qualquer lance?', ['Ser bom contra a melhor resposta', 'Ser surpreendente', 'Atacar a dama'], 0, 'Não conte com o erro.')],
});

const mates = adapt('mates', id => ({
  escadinha: { questions: [ask('Por que convém começar com as torres longe do rei?', ['Para não perder tempos fugindo', 'Porque andam mais', 'Porque é regra'], 0, 'O rei só ataca casas vizinhas.')] },
  dama: { questions: [ask('Qual é o número de casas que o rei deve ter na borda antes do mate?', ['Ao menos uma, para não afogar', 'Nenhuma', 'Três'], 0, 'Evitem o empate.')] },
  torre: { questions: [ask('O mate de torre exige mais lances que o de dama porque…', ['A torre não controla diagonais', 'A torre anda menos', 'O rei não ajuda'], 0, 'O que falta à torre?')] },
})[id]);

const roque = adapt('roque', {
  questions: [ask('Seu adversário ainda não rocou e o centro está fechado. Há urgência em rocar?', ['Menos: com o centro fechado, o rei corre menos perigo', 'Máxima urgência', 'É proibido'], 0, 'O perigo vem das colunas abertas.')],
});

const abertura = adapt('abertura', {
  questions: [ask('O que distingue decorar de compreender uma abertura?', ['Saber o que fazer quando o outro sai da linha', 'Jogar mais rápido', 'Conhecer o nome'], 0, 'E se o adversário jogar diferente?')],
});

const empates = adapt('empates', {
  questions: [ask('Estar melhor e permitir afogamento é um erro de…', ['Técnica: faltou conferir os lances do adversário', 'Regra', 'Abertura'], 0, 'Pergunta de segurança.')],
  drop: ['Desafio: com uma dama a menos, qual ideia de defesa faz sentido?'],
});

const enpassant = adapt('enpassant', {
  more: [theory('Por que a regra existe?', 'Quando o peão ganhou o direito de andar **duas casas**, passou a poder **escapar** da captura. O en passant restabelece o equilíbrio.', '4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1', { marks: { hl: ['d6'] } }), ...promoTeach],
  questions: [...promoAsk],
});

enpassant.lessons[0] = { ...enpassant.lessons[0], title: 'En passant e promoção' };
void pastorzinho;

export const modules = [tabuleiro, pecas, movimento, xeque, mates];
/** Para os Intermediários. */
export { roque, abertura, empates, enpassant, notacao };
