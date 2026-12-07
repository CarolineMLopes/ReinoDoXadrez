// Avaliações prontas para imprimir: diagnóstica, Iniciantes (tabuleiro até promoção, apostila p.2–4),
// Intermediários (mates básicos até material, p.4–10), ficha de observação e autoavaliação.
// As respostas de posição (casas, xeque, mate, roque, material) são calculadas pelas regras.
import { h } from '../core/dom.js';
import { Game } from '../core/game.js';
import {
  folha, gabarito, p, titulo, nota, tabela, questoes, respostas,
  casasDe, situacao, SITUACAO, matesEm1, material, linhaPt,
} from './papel.js';

const letra = (op, certo) => `${'ABCDE'[op.indexOf(certo)]}) ${certo}`;
const mc = (q, op, certo, extra = {}) => ({ q, op, key: letra(op, certo), ...extra });
const CLASSES = ['Xeque', 'Xeque-mate', 'Afogamento (empate)', 'Nenhum deles'];
const classifica = (q, fen) => mc(q, CLASSES, SITUACAO[situacao(fen)], { fen });
const marcar = (q, fen, sq) => ({ q, fen, key: `${casasDe(fen, sq).join(', ')}.` });
const mate = (q, fen) => ({ q, fen, linhas: 1, key: matesEm1(fen).join(' ou ') });
const placar = fen => { const m = material(fen); const d = m.w - m.b; return `Brancas ${m.w} × pretas ${m.b}: ${d > 0 ? 'brancas' : 'pretas'} na frente por ${Math.abs(d)}.`; };

/** Prova: folha do aluno + gabarito (com pontuação sugerida). */
function prova({ titulo: nome, sub, qs, orientacao }) {
  return [
    folha({ titulo: nome, sub }, orientacao && nota(orientacao), questoes(qs.map(({ key, ...q }) => q))),
    gabarito(nome,
      p(`Sugestão de correção: **1 ponto por questão** (${qs.length} no total). Nas questões de marcar casas, aceite meio ponto se faltar só uma casa.`),
      respostas(qs.map(q => q.key))),
  ];
}

// ---------- diagnóstica ----------
const DIAG = [
  mc('Quantas casas tem o tabuleiro de xadrez?', ['32', '48', '64', '100'], '64'),
  mc('De que cor é a casa do canto de baixo, à direita, de cada jogador?', ['Clara', 'Escura', 'Tanto faz'], 'Clara'),
  { q: 'Escreva o nome da casa marcada.', fen: '8/8/8/8/8/8/8/8 w - - 0 1', dia: { ring: ['e4'] }, linhas: 1, key: 'e4 (primeiro a letra, depois o número).' },
  mc('Qual é a peça mais forte?', ['Rei', 'Dama', 'Torre', 'Cavalo'], 'Dama'),
  marcar('Marque com um X todas as casas aonde o cavalo pode ir.', '8/8/8/8/3N4/8/8/8 w - - 0 1', 'd4'),
  mc('Como o peão captura?', ['Para frente', 'Na diagonal, para frente', 'Para trás', 'Em “L”'], 'Na diagonal, para frente'),
  mc('Qual peça pode pular as outras?', ['Bispo', 'Torre', 'Cavalo', 'Rei'], 'Cavalo'),
  mc('Brancas jogam. O rei branco está em xeque?', ['Sim', 'Não'], situacao('4k3/8/8/8/1b6/8/8/4K3 w - - 0 1') === 'check' ? 'Sim' : 'Não', { fen: '4k3/8/8/8/1b6/8/8/4K3 w - - 0 1' }),
  mc('O que é xeque-mate?', ['Capturar o rei', 'Atacar o rei sem que ele tenha nenhuma defesa', 'Atacar a dama', 'Ficar sem peças'], 'Atacar o rei sem que ele tenha nenhuma defesa'),
  mate('Brancas jogam e dão xeque-mate em um lance. Desenhe a seta.', '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1'),
];

// ---------- Iniciantes ----------
const ROQUE_FEN = 'r3k2r/8/b7/8/8/8/8/R3K2R w KQkq - 0 1';
const INI = [
  mc('As colunas do tabuleiro são identificadas por:', ['Letras, de a até h', 'Números, de 1 até 8', 'Cores'], 'Letras, de a até h'),
  mc('Onde fica a dama branca no começo da partida?', ['d1', 'e1', 'd8', 'c1'], 'd1'),
  marcar('Marque com um X as casas aonde a torre pode ir.', '8/3p4/8/8/1P1R4/8/8/8 w - - 0 1', 'd4'),
  marcar('Marque com um X as casas aonde o bispo pode ir.', '8/8/5p2/8/3B4/8/1P6/8 w - - 0 1', 'd4'),
  mc('O peão, no primeiro lance dele, pode andar:', ['Só 1 casa', '1 ou 2 casas', 'Quantas quiser', '3 casas'], '1 ou 2 casas'),
  mc('Quantos pontos vale a torre?', ['1', '3', '5', '10'], '5'),
  classifica('É a vez das pretas. O rei preto está em:', '6k1/6Q1/5K2/8/8/8/8/8 b - - 0 1'),
  mc('Quais são as três defesas contra o xeque?', ['Fugir, cobrir e capturar', 'Fugir, rocar e promover', 'Cobrir, empatar e desistir', 'Só fugir'], 'Fugir, cobrir e capturar'),
  mate('Brancas jogam e dão xeque-mate em um lance.', '1k6/ppp5/8/8/8/5B2/1Q6/1K6 w - - 0 1'),
  mc('Em quais peças o peão pode se transformar na promoção?', ['Dama, torre, bispo ou cavalo', 'Só em dama', 'Em qualquer peça, até em rei', 'Em nenhuma'], 'Dama, torre, bispo ou cavalo'),
  mate('Brancas jogam e dão xeque-mate promovendo o peão.', 'k7/2P5/1K6/8/8/8/8/8 w - - 0 1'),
  mc('Você tocou de propósito numa peça sua. O que acontece?', ['Pode escolher outra peça', 'Precisa jogar essa peça, se houver lance legal', 'Perde a vez', 'Perde a partida'], 'Precisa jogar essa peça, se houver lance legal'),
];

// ---------- Intermediários ----------
function roqueResposta() {
  const pode = u => new Game(ROQUE_FEN, 'match').allMoves().some(m => m.from + m.to === u);
  const [menor, maior] = [pode('e1g1'), pode('e1c1')];
  return menor && maior ? 'Os dois' : menor ? 'Só o roque menor' : maior ? 'Só o roque maior' : 'Nenhum';
}
const MATERIAL_FEN = '6k1/pp3ppp/8/3b4/8/2N5/PPP2PPP/6K1 w - - 0 1';
const EP_FEN = 'k7/8/8/3pP3/8/8/8/4K3 w - d6 0 1';
const INT = [
  mc('Que peças fazem o mate escadinha?', ['Duas torres', 'Dama e rei', 'Dois bispos', 'Torre e cavalo'], 'Duas torres'),
  mate('Brancas jogam e dão xeque-mate em um lance.', '7k/8/6K1/8/8/8/8/R7 w - - 0 1'),
  mate('Brancas jogam e dão xeque-mate em um lance, sem afogar.', '7k/8/6K1/8/8/8/8/5Q2 w - - 0 1'),
  classifica('É a vez das pretas. O rei preto está em:', '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1'),
  mc('Qual destas situações impede o roque?', ['O rei já se moveu antes', 'A dama já saiu', 'É o primeiro lance da partida', 'Há peões na frente do rei'], 'O rei já se moveu antes'),
  mc('Brancas jogam. Que roque elas podem fazer?', ['Os dois', 'Só o roque menor', 'Só o roque maior', 'Nenhum'], roqueResposta(), { fen: ROQUE_FEN }),
  { q: 'As pretas acabaram de jogar o peão de d7 para d5. Escreva o lance das brancas que captura en passant.', fen: EP_FEN, dia: { arrows: [['d7', 'd5']] }, linhas: 1, key: `${linhaPt(EP_FEN, ['e5d6']).replace(/^\d+\.\s*/, '')} (o peão vai para d6 e o peão de d5 sai do tabuleiro).` },
  mc('Qual destas situações NÃO é empate?', ['Afogamento', 'Falta de material', 'Repetição de posição', 'Xeque-mate'], 'Xeque-mate'),
  { q: 'Escreva em notação: o cavalo de g1 vai para f3.', linhas: 1, key: 'Cf3' },
  { q: 'O que significa o lance **Dxf7#**?', linhas: 2, key: 'A dama captura (x) a peça de f7 e dá xeque-mate (#).' },
  { q: 'Conte o material (peão 1, cavalo 3, bispo 3, torre 5, dama 10). Quem está na frente? Por quantos pontos?', fen: MATERIAL_FEN, linhas: 2, key: placar(MATERIAL_FEN) },
  mc('Você entrega um cavalo (3) e ganha uma torre (5). O saldo é:', ['+2 pontos', '−2 pontos', '+8 pontos', 'Zero'], '+2 pontos'),
];

// ---------- professor e aluno ----------
const NIVEIS = [['1', 'Ainda não faz'], ['2', 'Faz com ajuda'], ['3', 'Faz sozinho'], ['4', 'Explica a um colega']];
function observacao() {
  return [folha({ titulo: 'Ficha de observação da turma', aluno: false, tipo: 'professor', sub: 'Use durante as partidas. Escolha algumas mesas por aula e passe por todas ao longo do mês. Anote o nível de cada aluno em cada aspecto.' },
    h('div', { class: 'mat-campos' }, ['Escola', 'Turma', 'Professor(a)', 'Período'].map(c => h('span', { class: 'mat-campo' }, `${c}:`, h('i')))),
    tabela(['Nível', 'O aluno…'], NIVEIS),
    tabela(['Nº', 'Nome do aluno', 'Regras', 'Aplicação no jogo', 'Raciocínio', 'Conduta', 'Observações'],
      Array.from({ length: 22 }, (_, i) => [String(i + 1), '', '', '', '', '', '']), 'mat-ficha'),
    p('**Regras:** conhece o movimento e as regras. **Aplicação:** usa as regras na partida. **Raciocínio:** explica o próprio lance. **Conduta:** silêncio, peça tocada, uma mão, cumprimento.'))];
}
const EU_SEI = ['Monto o tabuleiro com a casa clara à direita.', 'Digo o nome das casas (letra e número).', 'Sei como cada peça anda e captura.', 'Sei o que é xeque e as três defesas.', 'Sei reconhecer um xeque-mate.', 'Faço a promoção do peão.', 'Fico em silêncio durante a partida.', 'Cumprimento o colega antes e depois do jogo.', 'Penso antes de mexer a peça.'];
function autoavaliacao() {
  return [folha({ titulo: 'Autoavaliação: o que eu já sei?', sub: 'Leia cada frase e marque com um X. Seja sincero: “ainda não” também é uma resposta boa, porque mostra o que vamos treinar.' },
    tabela(['', 'Já sei', 'Mais ou menos', 'Ainda não'], EU_SEI.map(f => [f, '', '', '']), 'mat-auto'),
    titulo('O que eu mais gostei de aprender:'), h('div', { class: 'mat-linhas' }, h('i'), h('i')),
    titulo('O que eu ainda quero aprender:'), h('div', { class: 'mat-linhas' }, h('i'), h('i')))];
}

export const AVALIACOES = [
  { id: 'avaliacao-diagnostica', titulo: 'Avaliação diagnóstica', publico: 'Início do curso', resumo: 'Dez questões para descobrir o que a turma já sabe: tabuleiro, peças, movimento, xeque e mate.',
    gerar: () => prova({ titulo: 'Avaliação diagnóstica', sub: 'Responda o que souber. Não tem problema deixar em branco: esta avaliação serve para o professor saber por onde começar.', qs: DIAG }) },
  { id: 'avaliacao-iniciantes', titulo: 'Avaliação dos Iniciantes', publico: 'Iniciantes', resumo: 'Doze questões do tabuleiro até a promoção do peão (apostila, p.2 a 4).',
    gerar: () => prova({ titulo: 'Avaliação: Iniciantes', sub: 'Do tabuleiro até a promoção do peão. Leia com atenção e confira cada resposta no tabuleiro desenhado.', qs: INI }) },
  { id: 'avaliacao-intermediarios', titulo: 'Avaliação dos Intermediários', publico: 'Intermediários', resumo: 'Doze questões dos mates básicos até a contagem de material (apostila, p.4 a 10).',
    gerar: () => prova({ titulo: 'Avaliação: Intermediários', sub: 'Mates básicos, regras especiais, notação e material. Leia com atenção e confira cada resposta no tabuleiro desenhado.', qs: INT }) },
  { id: 'ficha-observacao', titulo: 'Ficha de observação', publico: 'Para o professor', resumo: 'Tabela para registrar, durante as partidas, o nível de cada aluno em regras, aplicação, raciocínio e conduta.', semGabarito: true, gerar: observacao },
  { id: 'autoavaliacao', titulo: 'Autoavaliação do aluno', publico: '2º ano em diante', resumo: 'O aluno marca o que já sabe, o que sabe mais ou menos e o que ainda quer aprender.', semGabarito: true, gerar: autoavaliacao },
];
