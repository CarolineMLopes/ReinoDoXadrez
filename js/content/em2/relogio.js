// Complementar — O relógio de xadrez (aulas curriculares do 3º ano em diante; aula extra, sem restrição).
// Regras combinadas com a professora: 10 minutos para cada lado (o professor pode mudar),
// tempo zerado perde, mate antes do tempo vale, mesma mão para jogar e apertar,
// relógio à direita das pretas e as pretas iniciam depois do "bom jogo".
import { ask, yesNo } from '../ano2/passos.js';

const tela = (title, text, clock) => ({ type: 'theory', title, text, clock });

export const relogio = {
  id: 'relogio',
  title: 'O relógio de xadrez',
  piece: 'wK',
  color: '#3d4a8a',
  story: 'Tempo para pensar e jogar.',
  goal: 'Usar o relógio nas partidas: tempo de cada um, onde ele fica, quem começa e como apertar.',
  lessons: [{
    id: 'relogio', title: 'O relógio de xadrez', kind: 'aula', piece: 'wK',
    steps: [
      tela('Para que serve o relógio', 'O relógio tem **dois mostradores**: um para as **brancas** e outro para as **pretas**. Só corre o tempo de **quem está na vez**.', { w: '10:00', b: '10:00' }),
      tela('Quanto tempo?', 'Para começar, cada jogador costuma ter **10 minutos**. O **professor** pode **diminuir ou aumentar** esse tempo.', { w: '10:00', b: '10:00', legenda: '10 minutos para as brancas e 10 para as pretas' }),
      tela('Onde fica o relógio', 'O relógio fica **ao lado direito das pretas**. Quem decide, acima de tudo, é o **árbitro ou o professor**. Se ninguém disser nada, fica do lado das pretas. Numa partida só por diversão, os dois podem **combinar** o lado.', { mesa: true }),
      tela('Quem começa', 'Primeiro os jogadores se cumprimentam: **“bom jogo!”**. Depois, as **pretas apertam** o relógio e o tempo das **brancas** começa a correr.', { w: '10:00', b: '10:00', ativo: 'w', legenda: 'As pretas apertaram: corre o tempo das brancas' }),
      tela('Jogou, apertou', 'Aperte o relógio com a **mesma mão** que mexeu a peça: mexeu com a direita, aperta com a direita. Deixe a **mão ativa** em cima da mesa e a **outra embaixo**, para não usar as duas.', { w: '9:42', b: '10:00', ativo: 'b', mao: true, legenda: 'As brancas jogaram e apertaram: agora corre o tempo das pretas' }),
      tela('Tempo zerado', 'Se o relógio de um jogador chegar a **0**, ele **perde a partida** na hora, **não importa** como está o tabuleiro.', { w: '0:00', b: '3:15', zerou: 'w', legenda: 'O tempo das brancas acabou: vitória das pretas' }),
      tela('Mate ou tempo: o que vale?', 'Se o **xeque-mate** acontece **antes** de o tempo acabar, vale o **mate**. Se o tempo acabou **antes** e o mate veio **depois**, é **derrota pelo tempo**.', { w: '0:05', b: '1:20', ativo: 'w', legenda: 'Ainda há 5 segundos: um mate agora vale!' }),
      ask('Quanto tempo cada jogador costuma ter para começar?', ['10 minutos', '1 minuto', '1 hora'], 0, 'O número que está nos dois mostradores.', { clock: { w: '10:00', b: '10:00' } }),
      yesNo('O professor pode diminuir ou aumentar esse tempo?', true, 'Quem organiza a partida na sala?'),
      ask('Se o árbitro ou o professor não disserem nada, onde fica o relógio?', ['Ao lado direito das pretas', 'Ao lado direito das brancas', 'Em cima do tabuleiro'], 0, 'Lembrem do desenho da mesa.'),
      ask('Num campeonato, quem decide o lado do relógio?', ['O árbitro ou o professor', 'O jogador mais velho', 'Quem chegar primeiro'], 0, 'A autoridade da partida.'),
      ask('Quem aperta o relógio para começar a partida?', ['As pretas, depois do “bom jogo”', 'As brancas, antes de jogar', 'Os dois juntos'], 0, 'Quem aperta faz correr o tempo do outro.'),
      ask('Com qual mão se aperta o relógio?', ['Com a mesma mão que mexeu a peça', 'Com a outra mão', 'Com as duas mãos'], 0, 'Mão ativa em cima, a outra embaixo da mesa.', { clock: { w: '9:42', b: '10:00', ativo: 'b', mao: true } }),
      ask('O tempo de um jogador chegou a zero. O que acontece?', ['Ele perde a partida', 'Ganha quem tiver mais peças', 'A partida continua'], 0, 'Não importa o tabuleiro.', { clock: { w: '0:00', b: '3:15', zerou: 'w' } }),
      ask('As brancas deram xeque-mate com 5 segundos no relógio. Quem ganha?', ['As brancas, pelo mate', 'As pretas, pelo tempo', 'Ninguém: empate'], 0, 'O mate veio antes de o tempo acabar.'),
      ask('O tempo das brancas acabou e só depois elas deram mate. Quem ganha?', ['As pretas: as brancas perderam pelo tempo', 'As brancas, pelo mate', 'Ninguém: empate'], 0, 'O que aconteceu primeiro?'),
    ],
  }],
};
