// Material do professor dos Iniciantes: 8 aulas de 50 minutos.
// Roque, en passant e promoção, empates, notação e abertura são montados aqui e usados pelos Intermediários.
import { START } from '../../core/game.js';
import { aula } from '../ano2/professor.js';
import { aulas as ano5 } from '../ano5/professor.js';

/** Plano do 5º ano com aquecimento, prática, fechamento e ajustes para adolescentes. */
function teen(id, newId, { warm, practice, close, game, young, old, goals, sheet }) {
  const base = ano5.find(a => a.id === id);
  const plan = base.plan.map((p, i) => {
    if (i === 0) return { ...p, ask: undefined, ...warm };
    if (i === 2) return { ...p, text: practice };
    if (i === 5) return { ...p, text: close };
    return p;
  });
  return { ...base, id: newId, plan, game, young, old, goals: goals ?? base.goals, sheet: sheet ?? base.sheet };
}

const ALL = [
  teen('a5-tabuleiro', 'e1-tabuleiro', {
    warm: { text: 'Compare com outros jogos: onde há sorte? Onde há informação escondida?', ask: [['E no xadrez?', 'Nem sorte nem informação escondida']] },
    practice: 'Um dita cinco endereços; o outro diz cor e ala sem olhar. Depois conferem.',
    close: 'Cada um define, em uma frase, por que o centro importa.',
    game: ['Xadrez às cegas', 'Seguir um cavalo por quatro saltos ditados, sem tabuleiro.'],
    young: 'Deixe a tabela a=1 … h=8 visível.', old: 'Descrever de memória a diagonal a1–h8 e suas cores.',
  }),
  teen('a5-pecas', 'e1-pecas', {
    warm: { text: 'Pergunte: em um time, o que vale mais, o melhor jogador ou o bem posicionado?', ask: [['Relação com o xadrez?', 'Valor × atividade']] },
    practice: 'Cada dupla monta uma captura duvidosa; a vizinha calcula o saldo e decide.',
    close: 'Cada um dá um exemplo de peça ativa e de peça passiva.',
    game: ['Leilão de peças', 'Grupos com 20 pontos montam um exército e defendem a escolha.'],
    young: 'Trocas de uma peça por outra.', old: 'Analisar um sacrifício que leva ao mate.',
  }),
  aula({
    id: 'e1-pecas-1', mod: 'movimento', title: 'Movimento e captura I: torre, bispo e dama', lesson: 'pecas-1', times: [4, 15, 11, 11, 6, 3],
    goals: ['Saber o valor das peças e avaliar trocas', 'Mover e capturar com torre, bispo e dama', 'Perceber peças defendidas'],
    warm: { text: 'Mostre as peças e peça que ordenem por valor.', ask: [['Qual vale mais: bispo e cavalo ou uma torre?', 'Bispo e cavalo: 6 contra 5']] },
    explain: 'Projete a explicação. Em “Vale a pena capturar?”, peça a conta antes de mostrar.',
    say: 'Antes de capturar: quanto ganho e quanto perco?',
    practice: 'Torre contra quatro peões parados; depois dama contra cinco. Quem usa menos lances?',
    asks: [['Cavalo por torre é bom?', 'Sim, ganha 2'], ['A dama deve capturar peão defendido?', 'Não'], ['O bispo muda de cor?', 'Não']],
    close: 'Cada dupla inventa uma troca e a turma diz se vale a pena.',
    game: ['Mercado das peças', 'Grupos trocam cartões de peças tentando terminar com mais pontos.'],
    errors: [['Capturar sem olhar a defesa', 'Pergunte: quem recaptura?'], ['Pular peças', 'Siga a linha até o primeiro obstáculo.']],
    young: 'Use só trocas de uma peça por outra.', old: 'Compare quantas casas cada peça alcança no centro vazio: torre 14, bispo 13, dama 27.',
    sheet: [
      { ask: 'Faça um X em todas as casas da torre.', fen: '8/8/8/3p4/3R2P1/8/8/8', movesOf: 'd4' },
      { ask: 'Faça um X em todas as casas do bispo.', fen: '8/6p1/8/8/3B4/2P5/8/8', movesOf: 'd4' },
      { ask: 'A dama deve capturar o peão de d6? Por quê?', fen: '4k3/2p5/3p4/8/8/8/8/3QK3', lines: 2, key: 'Não: o peão de c7 recaptura e se perde a dama (10) por um peão (1)' },
      { ask: 'Trocar cavalo por torre é bom negócio? Mostre a conta.', lines: 1, key: 'Sim: perde 3 e ganha 5' },
    ],
  }),
  aula({
    id: 'e1-pecas-2', mod: 'movimento', title: 'Movimento e captura II: cavalo, rei e peão', lesson: 'pecas-2', times: [4, 15, 11, 11, 6, 3],
    goals: ['Mover e capturar com cavalo, rei e peão', 'Aplicar as três regras do rei', 'Entender peões travados e promoção'],
    warm: { text: 'Adivinha: “pulo, troco de cor e ando em L”.', ask: [['Quem sou eu?', 'O cavalo']] },
    explain: 'Projete a explicação. A cada regra do rei, peça um exemplo da turma.',
    say: 'Rei com rei não encosta, não entra em xeque e não captura peça defendida!',
    practice: 'Batalha de peões com reis: vence quem promover primeiro.',
    asks: [['O cavalo repete a cor?', 'Não'], ['O rei captura peça defendida?', 'Não'], ['Como o peão travado sai?', 'Capturando']],
    close: 'A turma diz as três regras do rei.',
    game: ['Corrida de cavalos', 'De b1 e g8: quem chega primeiro ao canto oposto?'],
    errors: [['Rei em casa ameaçada', 'Procure quem ataca a casa antes de soltar.'], ['Peão capturando de frente', 'Frente a frente, eles travam.']],
    young: 'Batalha com quatro peões de cada lado.', old: 'Levar o cavalo de a1 a b1 em três saltos.',
    sheet: [
      { ask: 'Faça um X em todas as casas do cavalo.', fen: '8/8/2P1p3/5n2/3N4/8/4P3/8', movesOf: 'd4' },
      { ask: 'Aonde o rei branco pode ir?', fen: '4r2k/8/8/8/3K4/8/8/8 w - - 0 1', mode: 'match', movesOf: 'd4' },
      { ask: 'O rei branco pode capturar o peão? Por quê?', fen: '7k/8/8/1b6/8/3p4/3K4/8', lines: 2, key: 'Não, o bispo defende o peão' },
      { ask: 'Escreva as três regras do rei.', lines: 3, key: 'Rei com rei não encosta; rei não entra em xeque; rei não captura peça defendida' },
    ],
  }),
  teen('a5-xeque', 'e1-xeque', {
    warm: { text: 'Mostre uma posição em que o lado com menos material dá mate.', ask: [['O que decide a partida?', 'O mate, não o material']] },
    practice: 'Montar e trocar posições: corredor, beijo da dama e abafado.',
    close: 'Nomear os três padrões e o que prende o rei em cada um.',
    game: ['Galeria de mates', 'Posições na parede; grupos identificam padrão e lance.'],
    young: 'Corredor e beijo da dama.', old: 'Compor um mate com xeque duplo.',
  }),
  teen('a5-pastorzinho', 'e1-pastorzinho', {
    warm: { text: 'Debate: vale a pena um plano que depende do erro do outro?', ask: [['Onde isso aparece fora do xadrez?', 'Jogos, negociações, provas']] },
    practice: 'Atacar, refutar e continuar a partida por oito lances, anotando.',
    close: 'Uma crítica e um uso legítimo do Pastorzinho.',
    game: ['Debate relâmpago', 'Dois minutos a favor, dois contra.'],
    young: 'Refazer a sequência com explicação.', old: 'Analisar quem está melhor depois de 4… Cf6.',
  }),
  teen('a5-escadinha', 'e1-escadinha', {
    warm: { text: 'Pergunte como duas peças iguais podem se coordenar sem se proteger.', ask: [['O que cada uma faz?', 'Corta ou dá xeque']] },
    practice: 'Rei e duas torres contra rei, cronometrado. Meta: até oito lances.',
    close: 'Comparar o número de lances e o que foi desperdiçado.',
    game: ['Recorde da sala', 'Menor número de lances, com registro.'],
    young: 'Rei perto da borda.', old: 'Dama e torre, do centro.',
  }),
  teen('a5-dama', 'e1-dama', {
    warm: { text: 'Pergunte por que perseguir com xeques costuma falhar.', ask: [['O que é melhor?', 'Restringir']] },
    practice: 'Rei e dama contra rei, do centro, anotando. Meta: até dez lances.',
    close: 'As três fases em três verbos.',
    game: ['Sombra da dama', 'Copiar o rei a um salto de cavalo, sem falar.'],
    young: 'Rei já na borda.', old: 'Reduzir o recorde pessoal.',
  }),
  teen('a5-torre', 'e1-torre', {
    warm: { text: 'Pergunte o que é “passar a vez” de propósito e quando isso ajuda.', ask: [['Onde aparece?', 'Lance de espera']] },
    practice: 'Rei e torre contra rei, do centro. Meta: até dezesseis lances.',
    close: 'Explicar a oposição com um exemplo.',
    game: ['Espelho dos reis', 'Frente a frente na borda, a torre dá o mate.'],
    young: 'Só o mate final.', old: 'Anotar e analisar lances perdidos.',
  }),
  teen('a5-roque', 'e1-roque', {
    warm: { text: 'Mostre duas posições: centro aberto e centro fechado. Onde o rei corre mais risco?', ask: [['Por quê?', 'Colunas abertas']] },
    practice: 'Partida curta justificando o momento e o lado do roque.',
    close: 'Um impedimento definitivo e dois temporários, de memória.',
    game: ['Tribunal do roque', 'Casos descritos; a turma julga e cita a regra.'],
    young: 'Só o roque pequeno.', old: 'Planejar com roques opostos.',
  }),
  teen('a5-abertura', 'e1-abertura', {
    warm: { text: 'Pergunte a diferença entre decorar e compreender.', ask: [['Como testar?', 'Mudando um lance do adversário']] },
    practice: 'Jogar a sequência, desviar em um lance à escolha e discutir a resposta.',
    close: 'Um plano para cada lado em uma frase.',
    game: ['Comentarista', 'Um joga, o outro narra os motivos.'],
    young: 'Até o lance 5.', old: 'Explorar um desvio das pretas no lance 4.',
  }),
  teen('a5-empates', 'e1-empates', {
    warm: { text: 'Pergunte: empatar pode ser o melhor resultado?', ask: [['Quando?', 'Com desvantagem grande']] },
    practice: 'Um descreve situações; o outro decide como árbitro e cita a regra.',
    close: 'As cinco regras, sem consulta.',
    game: ['Mesa de arbitragem', 'Casos reais para decidir em um minuto.'],
    young: 'Afogamento e falta de material.', old: 'Compor um xeque perpétuo.',
  }),
  teen('a5-enpassant', 'e1-enpassant', {
    warm: { text: 'Pergunte por que regras antigas são ajustadas quando outra muda.', ask: [['E no xadrez?', 'O avanço duplo exigiu o en passant']] },
    practice: 'Montar, executar e anotar a captura com as duas cores.',
    close: 'As três condições, de memória.',
    game: ['Fiscal do en passant', 'Pode ou não pode, citando a condição.'],
    young: 'Só com as brancas.', old: 'O caso ilegal por expor o rei.',
  }),
  aula({
    id: 'e1-notacao', mod: 'notacao', title: 'Notação algébrica', lesson: 'notacao', times: [4, 16, 10, 11, 6, 3],
    goals: ['Escrever lances, capturas, xeques, roques e promoções', 'Ler uma sequência e reproduzi-la'],
    warm: { text: 'Pergunte como registrar uma partida sem filmar.', ask: [['O que é preciso anotar?', 'Peça e casa de chegada']] },
    explain: 'Projete a explicação. A cada lance, a turma escreve antes de ver a resposta.',
    say: 'Letra da peça, casa de chegada e, se for o caso, x, + ou #.',
    practice: 'Joguem seis lances de cada lado anotando; depois troquem as folhas e reproduzam.',
    asks: [['Letra do cavalo?', 'C'], ['Captura de peão?', 'Coluna de origem, x, casa'], ['O-O-O?', 'Roque grande']],
    close: 'Ditado de três lances.',
    game: ['Ditado xadrezístico', 'Um dita em notação; quem chega à posição certa pontua.'],
    errors: [['Escrever letra para o peão', 'Peão: só a casa.'], ['Anotar a casa de saída', 'Vale a de chegada.']],
    young: 'Sem capturas no começo.', old: 'Anotar uma partida inteira.',
    sheet: [
      { ask: 'Escreva o lance: o bispo de f1 vai para c4.', fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R', lines: 1, key: 'Bc4' },
      { ask: 'Escreva o lance: o peão de e4 captura em d5.', fen: 'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR', lines: 1, key: 'exd5' },
      { ask: 'Escreva o lance de mate.', fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1', lines: 1, key: 'Ta8#' },
      { ask: 'Escreva os símbolos: xeque, mate, captura, roque pequeno, roque grande.', lines: 2, key: '+, #, x, O-O, O-O-O' },
      { ask: 'Reproduza no tabuleiro: 1. e4 e5 2. Cf3 Cc6 3. Bc4. Desenhe a posição final.', fen: START, key: 'Peões em e4 e e5, cavalos em f3 e c6, bispo em c4' },
    ],
  }),
];

const pick = (id, changes = {}) => ({ ...ALL.find(a => a.id === id), ...changes });
export const aulas = [
  pick('e1-tabuleiro'),
  pick('e1-pecas', { title: 'As peças: valor e posição inicial', goals: ['Saber o nome e o valor de cada peça', 'Montar a posição inicial', 'Comparar peças ativas e passivas'] }),
  pick('e1-pecas-1'), pick('e1-pecas-2'),
  pick('e1-xeque'),
  pick('e1-escadinha'), pick('e1-dama', { title: 'Mate com dama' }), pick('e1-torre', { title: 'Mate com torre' }),
];

const EP = pick('e1-enpassant');
/** Aulas que entram nos Intermediários. */
export const shared = {
  roque: pick('e1-roque', { mod: 'especiais', title: 'Movimentos especiais: roque' }),
  enpassant: {
    ...EP, mod: 'especiais', title: 'Movimentos especiais: en passant e promoção',
    goals: [...EP.goals, 'Promover o peão e escolher a peça'],
    sheet: [...EP.sheet.slice(0, 3), { ask: 'O peão branco chegou à 8ª fileira. Em que peças ele pode se transformar?', lines: 1, key: 'Dama, torre, bispo ou cavalo' }],
  },
  empates: pick('e1-empates'),
  notacao: pick('e1-notacao'),
  abertura: pick('e1-abertura', { title: 'Abertura Ruy Lopes' }),
};
