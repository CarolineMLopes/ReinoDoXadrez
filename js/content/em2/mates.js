// 6º ao EM, Intermediário — Mates elementares: técnica exata
import { theory, demo, ask, yesNo, solve, mate, classify } from '../ano2/passos.js';

export const mates = {
  id: 'mates',
  title: 'Mates elementares',
  piece: 'wR',
  color: '#0f6b5c',
  story: 'Precisão e economia.',
  goal: 'Executar os mates elementares com precisão, sem lances desperdiçados.',
  lessons: [
    {
      id: 'escadinha', title: 'Mate escadinha', kind: 'aula', piece: 'wR',
      steps: [
        demo('Do centro à borda', 'Cada xeque tira **uma fileira**.', '8/8/8/8/4k3/8/R7/1R5K w - - 0 1', [
          { text: 'O rei está em e4. Primeiro, **cortar**.' },
          { move: 'b1b3', text: 'Corta a fileira 3: o rei não desce.' },
          { move: 'e4d4', text: 'O rei corre em direção às torres.' },
          { move: 'a2a4', text: 'Xeque: cai a fileira 4.' },
          { move: 'd4c5', text: 'O rei ataca b4 e b5…' },
          { move: 'b3h3', text: '…e a torre se **afasta antes** de ser atacada.' },
        ]),
        theory('Lances desperdiçados', 'Perdem-se lances quando a torre espera **ser atacada** para fugir, ou quando as duas ficam na **mesma coluna**.', '2k5/1R6/R7/8/8/8/8/7K w - - 0 1', { arrows: [['c8', 'b7'], ['b7', 'h7']] }),
        theory('Geometria', 'A escadinha vale em **fileiras** e **colunas**. Escolha a borda **mais próxima** do rei.', '8/8/7k/8/8/8/5R2/K5R1 w - - 0 1', { marks: { danger: ['g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8'] } }),
        ask('Para qual borda levar o rei?', ['Para a mais próxima', 'Sempre a de cima', 'Sempre a do seu rei'], 0, 'Economia de lances.'),
        solve('play', '8/8/8/8/4k3/8/R7/1R5K w - - 0 1', 'Primeiro corte', 'O rei está em e4. Cortem a fileira 3.', 'Uma torre vai à fileira 3 sem ser capturada.', { accept: ['b1b3', 'a2a3'] }),
        solve('play', '2k5/1R6/R7/8/8/8/8/7K w - - 0 1', 'Afastem', 'A torre de b7 está atacada.', 'Fileira 7, longe.', { accept: ['b7h7', 'b7g7', 'b7f7'] }),
        mate('8/8/7k/8/8/8/5R2/K5R1 w - - 0 1', 'Use a coluna h.', 'De lado'),
        mate('7K/8/8/8/8/1Q6/R7/4k3 w - - 0 1', 'Dama e torre.', 'Dama e torre'),
        mate('4k3/1R6/R7/8/8/8/8/7K w - - 0 1', 'Última fileira.'),
        ask('Desafio: com o rei na coluna g, qual borda exige menos lances?', ['A direita (coluna h)', 'A esquerda (coluna a)', 'A de baixo sempre'], 0, 'Distância!'),
      ],
    },
    {
      id: 'dama', title: 'Mate de dama', kind: 'aula', piece: 'wQ',
      steps: [
        theory('O retângulo', 'A dama delimita um **retângulo**; cada lance deve **diminuí-lo**. Só depois entra o rei.', '8/8/8/3k4/1Q6/8/8/K7 b - - 0 1', { marks: { ring: ['b4'] } }),
        demo('Restringir', 'Salto de cavalo e cópia.', '8/8/8/4k3/8/3Q4/8/K7 b - - 0 1', [
          { text: 'Vez das pretas.', marks: { ring: ['d3', 'e5'] } },
          { move: 'e5e6', text: '…Re6' }, { move: 'd3d4', text: 'Dd4: copia.' },
          { move: 'e6e7', text: '…Re7' }, { move: 'd4d5', text: 'Dd5: copia.' },
          { move: 'e7e8', text: '…Re8: borda.' }, { move: 'd5b7', text: 'Db7: corta. Agora vem o rei.' },
        ]),
        theory('Zona de afogamento', 'Com o rei no **canto**, a dama a um salto de cavalo **afoga**. Nessa zona, **corte a linha** e espere o rei.', '7k/5Q2/8/8/8/8/8/K7 b - - 0 1', { marks: { danger: ['g7', 'h7', 'g8'] } }),
        solve('play', '8/8/8/8/3k4/8/8/KQ6 w - - 0 1', 'Restrinjam', 'A um salto de cavalo do rei.', 'São quatro casas.', { accept: ['b1b3', 'b1b5', 'b1c2', 'b1f5'] }),
        classify('7k/5Q2/8/8/8/8/8/K7 b - - 0 1', ['mate', 'stalemate'], 'Há xeque?', 'Mate ou afogamento?'),
        mate('8/8/8/8/8/2K5/7Q/k7 w - - 0 1', 'Evitem Dc2.', 'Sem afogar'),
        mate('8/8/8/8/8/4K3/7Q/4k3 w - - 0 1', 'Há três.', 'Primeira fileira'),
        mate('7k/8/6K1/8/8/8/8/5Q2 w - - 0 1', 'Com xeque.', 'Canto'),
        ask('Qual lance de dama é desperdiçado?', ['O xeque que não diminui o retângulo', 'O que corta uma fileira', 'O que copia o rei'], 0, 'Xeque não é objetivo.'),
        yesNo('Em geral é possível dar mate em até dez lances?', true, 'Com técnica correta.'),
      ],
    },
    {
      id: 'torre', title: 'Mate de torre', kind: 'aula', piece: 'bR',
      steps: [
        theory('A caixa', 'Torre e rei reduzem a **caixa**. A torre só dá xeque quando o rei tem a **oposição**.', '8/8/8/4k3/7R/8/8/4K3 b - - 0 1', { marks: { danger: ['a4', 'b4', 'c4', 'd4', 'e4', 'f4', 'g4'] } }),
        demo('Empurrar e acompanhar', 'Depois do xeque, o rei volta à oposição.', '8/8/4k3/8/4K3/8/8/7R w - - 0 1', [
          { text: 'Oposição.' },
          { move: 'h1h6', text: 'Xeque: cai a fileira 6.' },
          { move: 'e6f7', text: 'O rei ataca a torre…' },
          { move: 'h6a6', text: '…que se afasta **mantendo o corte**.' },
          { move: 'f7e7', text: '…Re7' },
          { move: 'e4e5', text: 'Re5: oposição de novo.' },
          { move: 'e7d7', text: '…Rd7' },
          { move: 'e5d5', text: 'Rd5: acompanha.' },
        ]),
        demo('Triangular a vez', 'Se falta a oposição, um **lance de espera** transfere a vez.', '3k4/7R/4K3/8/8/8/8/8 w - - 0 1', [
          { text: 'Sem oposição.' },
          { move: 'h7g7', text: 'Espera.' }, { move: 'd8e8', text: 'Oposição forçada.' }, { move: 'g7g8', text: '**Tg8#**' },
        ]),
        ask('Após um xeque, o rei preto ataca a torre. O que fazer?', ['Afastá-la na mesma fileira', 'Protegê-la com o rei sempre', 'Dar outro xeque'], 0, 'Sem soltar o corte.'),
        solve('play', '8/8/4k3/8/4K3/8/8/7R w - - 0 1', 'Empurrem', 'Oposição!', 'Xeque na fileira 6.', { accept: ['h1h6'] }),
        solve('play', '8/5k2/7R/8/4K3/8/8/8 w - - 0 1', 'Torre ameaçada em breve', 'Levem a torre para longe, mantendo o corte da fileira 6.', 'Fileira 6, lado oposto.', { accept: ['h6a6', 'h6b6', 'h6c6'] }),
        solve('play', '8/8/8/8/8/4K3/7R/3k4 w - - 0 1', 'Esperem', 'Lance de espera na fileira 2.', 'Sem perder a torre.', { accept: ['h2g2', 'h2f2', 'h2b2', 'h2a2'] }),
        mate('8/8/8/8/8/4K3/7R/4k3 w - - 0 1', 'Borda de baixo.'),
        mate('7R/8/8/8/8/k1K5/8/8 w - - 0 1', 'Lateral.', 'Na coluna a'),
        ask('Desafio: por que o mate de torre é possível só na borda?', ['No centro o rei sempre tem casas fora do alcance', 'Por regra', 'Porque a torre não dá xeque no centro'], 0, 'Conte as casas de fuga.'),
      ],
    },
  ],
};
