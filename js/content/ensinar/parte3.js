// Aprenda a Ensinar, lições 14 e 15: o xadrez na escola, como ferramenta de raciocínio lógico
// e nas aulas de Educação Física.
import { p, ul, ol, nota, tabela, dia, rota, desafio, quiz, sec, fala, evite } from '../aprenda/blocos.js';

// ---------- 14. Como trabalhar o raciocínio lógico através do xadrez ----------
const logica = {
  id: 'logica', titulo: 'Como trabalhar o raciocínio lógico através do xadrez', icone: 'bulb',
  resumo: 'Perguntas, lances candidatos, provas e contagens: como transformar a partida em treino de pensamento.',
  objetivos: ['Usar perguntas que fazem o aluno antecipar consequências', 'Ensinar a comparar lances candidatos antes de escolher', 'Pedir provas e contagens, como num problema de matemática'],
  secoes: [
    sec('Pensar antes de jogar',
      p('O xadrez desenvolve o raciocínio lógico porque exige **antecipar consequências**. Mas isso só acontece se o aluno **parar para pensar** antes de cada lance. O papel do professor é criar esse hábito.'),
      p('A ferramenta mais simples é uma pergunta, feita a cada lance:'),
      fala({ titulo: 'As perguntas do bom jogador' },
        'O que o adversário quer fazer?',
        'Depois do meu lance, o que ele pode capturar?',
        'Antes de capturar: quanto ganho e quem recaptura?',
        'Tenho um xeque, uma captura ou uma ameaça?'),
      nota('**Dica:** escreva as perguntas num cartaz e deixe-o à vista durante as partidas. Aponte para o cartaz em vez de dar a resposta.')),
    sec('Lances candidatos',
      p('Antes de escolher, o aluno lista **dois ou três lances possíveis** (os candidatos), pensa na resposta do adversário para cada um e só depois decide. É o mesmo raciocínio de comparar caminhos num problema.'),
      ol('**Liste** os candidatos: comece pelos xeques, capturas e ameaças.',
        '**Imagine** a resposta do adversário para cada um, **sem mover as peças**.',
        '**Compare** e escolha. Só depois confira no tabuleiro.'),
      desafio({ titulo: 'Compare as capturas', texto: 'A dama branca pode capturar o peão de d5 ou o cavalo de a4. Compare as duas capturas antes de jogar e escolha a melhor.', fen: '6k1/8/4p3/3p4/n7/8/8/3Q2K1 w - - 0 1', passos: ['d1a4'],
        erros: { d1d5: 'O peão de e6 recaptura: você troca a dama (10) por um peão (1). Quem recaptura?' }, erro: 'Esse lance não captura nada. Compare as duas capturas possíveis.',
        dica: 'Para cada captura, pergunte: quem recaptura?', fim: 'Isso! O cavalo de a4 não tem defensor; o peão de d5 é protegido pelo peão de e6.' }),
      desafio({ titulo: 'Xeques primeiro', texto: 'Liste os xeques possíveis da dama e encontre o que é xeque-mate.', fen: '6k1/5ppp/8/8/8/8/1Q6/6K1 w - - 0 1', passos: ['#'], solucao: 'b2b8',
        dica: 'O rei preto está preso pelos próprios peões. Qual xeque ataca pela 8ª fileira?', fim: 'Xeque-mate! Repare que a dama também podia dar xeque capturando em g7, mas o rei recapturava.' })),
    sec('Provar, eliminar, contar',
      p('O xadrez tem várias tarefas que funcionam como **problemas de lógica e de matemática**:'),
      tabela(['Tarefa', 'O raciocínio', 'Exemplo de pedido'], [
        ['Provar o mate', 'Listar todas as possibilidades e eliminar uma por uma.', '“O rei foge? Alguém cobre? Alguém captura? Então…”'],
        ['Descobrir a regra que falhou', 'Testar condição por condição.', '“Por que este roque não pode? Qual das quatro condições falhou?”'],
        ['Contar material', 'Somar e comparar os valores das peças.', '“Quem está na frente? Por quantos pontos?”'],
        ['Contar lances', 'Calcular quem chega primeiro.', '“Em quantos lances o peão chega? E o rei que persegue?”'],
        ['Reconhecer padrões', 'Ver que posições diferentes têm a mesma ideia.', '“Já vimos um mate parecido com este?”'],
      ]),
      dia('r3r1k1/5ppp/2n5/8/8/8/5PPP/3Q1RK1 w - - 0 1', 'Exemplo de contagem: quem está na frente? Brancas: dama (10) + torre (5) + três peões (3) = 18. Pretas: duas torres (10) + cavalo (3) + três peões (3) = 16. As brancas estão 2 pontos à frente.'),
      nota('**Atenção:** “analisar sem mover as peças” é o centro do treino. Mover para testar e depois voltar o lance não vale na partida: **peça tocada, peça mexida**.')),
    sec('Do jeito certo para cada idade',
      tabela(['Turma', 'Como pedir o raciocínio'], [
        ['1º ano', 'Uma pergunta só, com o professor conduzindo: “alguém pode capturar a sua peça?”.'],
        ['7 e 8 anos', 'Justificar em uma frase: “joguei aqui porque…”.'],
        ['9 a 11 anos', 'Listar as possibilidades e eliminar uma por uma.'],
        ['5º ano em diante', 'Procurar com método e verificar a resposta do adversário.'],
        ['Ensino Médio', 'Cálculo completo sem mover peças: candidatos, resposta e avaliação, por escrito.'],
      ]),
      evite('Dar o lance pronto: o aluno não treina o raciocínio.', 'Cobrar rapidez de quem ainda está aprendendo a pensar.', 'Elogiar só o resultado e não o caminho até ele.'),
      quiz(
        { q: 'Um aluno sempre joga rápido e perde peças. Qual o melhor caminho?', op: ['Dizer para ele ir mais devagar', 'Ensinar a pergunta “depois do meu lance, o que o adversário pode capturar?” e cobrá-la a cada lance', 'Colocar o aluno contra alguém mais fraco', 'Deixar, porque ele vai aprender sozinho'], a: 1,
          ex: 'Uma pergunta concreta, repetida a cada lance, vira hábito. “Vá devagar” não diz o que pensar.' },
        { q: 'O que são lances candidatos?', op: ['Os lances que o professor sugere', 'Dois ou três lances possíveis que o aluno compara antes de escolher', 'Os primeiros lances da partida', 'Os lances proibidos'], a: 1,
          ex: 'O aluno lista as opções, imagina a resposta do adversário para cada uma e só então escolhe.' },
        { q: 'Qual tarefa treina melhor o raciocínio por eliminação?', op: ['Decorar uma abertura', 'Provar que uma posição é xeque-mate testando as três defesas', 'Montar o tabuleiro', 'Guardar as peças'], a: 1,
          ex: 'Testar fugir, cobrir e capturar, uma por uma, é listar as possibilidades e eliminar cada uma: puro raciocínio lógico.' })),
  ],
};

// ---------- 15. Como utilizar o xadrez nas aulas de Educação Física ----------
const edfisica = {
  id: 'edfisica', titulo: 'Como utilizar o xadrez nas aulas de Educação Física', icone: 'flag',
  resumo: 'Tabuleiro no chão, peças humanas e jogos de movimento que ensinam as regras do xadrez.',
  objetivos: ['Montar atividades de movimento com as regras do xadrez', 'Organizar a turma na quadra com segurança', 'Ligar as atividades da quadra às partidas no tabuleiro'],
  secoes: [
    sec('O xadrez também é movimento',
      p('Na Educação Física, o xadrez pode sair da mesa: a quadra vira tabuleiro e os alunos viram peças. O corpo ajuda a fixar as regras, principalmente com os menores, e a aula ganha ritmo.'),
      p('O conteúdo é o mesmo do curso, na mesma ordem: tabuleiro, peças uma por vez, xeque. Cada atividade de quadra treina **uma regra**, e as partidas no tabuleiro continuam sendo o centro.'),
      nota('**Dica:** alterne. Parte da aula na quadra, com movimento; parte na mesa, com partidas. A atividade da quadra prepara a partida da mesa.')),
    sec('O tabuleiro no chão',
      ul('Faça um tabuleiro de 8 × 8 com **fita adesiva** ou giz, com casas grandes o bastante para uma criança ficar em pé.',
        'Marque as casas escuras (com fita colorida, cartolina ou cones) e escreva as **letras e os números** nas bordas.',
        'Confira a **casa branca à direita** dos dois lados, como no tabuleiro de mesa.',
        'Se o espaço for pequeno, use só metade do tabuleiro (4 colunas) para as primeiras atividades.')),
    sec('Atividades',
      tabela(['Atividade', 'Como funciona', 'O que treina'], [
        ['**Ande pelas linhas**', 'O professor diz “coluna e!”, “fileira 3!”, “diagonal!” e os alunos caminham pela linha anunciada.', 'Colunas, fileiras e diagonais.'],
        ['**Endereço certo**', 'O professor dita uma casa (d5) e o aluno corre até ela.', 'Nome das casas.'],
        ['**Ande como a peça**', 'Cada aluno é uma peça e só pode andar como ela. A turma confere se o caminho foi certo.', 'Movimento das peças.'],
        ['**O caminho do cavalo**', 'O “cavalo” sai de um canto e precisa chegar a uma casa marcada, contando “um, dois, vira”.', 'O L do cavalo e o planejamento do caminho.'],
        ['**Guerra dos Peões humana**', 'Duas equipes de 8 “peões” frente a frente; cada equipe decide o lance em conjunto.', 'Movimento e captura do peão; trabalho em equipe.'],
        ['**Revezamento da montagem**', 'Equipes correm, uma peça por vez, para montar a posição inicial num tabuleiro de mesa.', 'A montagem inicial.'],
      ]),
      rota({ titulo: 'Planeje o caminho do cavalo', texto: 'Antes de levar a atividade à quadra, resolva aqui: leve o cavalo de a1 até a estrela em d4, em no máximo 2 lances.', fen: '8/8/8/8/8/8/8/N7', de: 'a1', alvo: 'd4', max: 2 })),
    sec('Organização e segurança',
      ul('**Combine o sinal de parada** (apito ou mão levantada) antes de começar.',
        '**Poucos alunos no tabuleiro** ao mesmo tempo; os outros conferem os lances e trocam de lugar a cada rodada.',
        '**Ande, não corra, dentro do tabuleiro**: corrida só no revezamento, fora das casas.',
        '**Conduta continua valendo:** cumprimentar o adversário, aceitar a decisão do professor, não “empurrar” peças humanas.',
        '**Volta à calma:** termine com uma partida no tabuleiro de mesa, em silêncio, como manda a primeira frase da conduta.'),
      fala('Apito: todo mundo congela na casa!', 'Peão anda reto e captura na diagonal: mostre com o corpo!', 'Agora, na mesa: silêncio para pensar.'),
      quiz(
        { q: 'Na “Guerra dos Peões humana”, um aluno-peão anda para trás para fugir da captura. O que fazer?', op: ['Deixar, porque é uma brincadeira', 'Congelar a atividade e perguntar à turma: o peão pode voltar?', 'Tirar o aluno da atividade', 'Mudar a regra do peão'], a: 1,
          ex: 'As regras do xadrez valem também na quadra. A pergunta para a turma transforma o erro em revisão.' },
        { q: 'Qual a melhor forma de terminar uma aula de xadrez na quadra?', op: ['Com uma corrida livre', 'Com uma volta à calma: uma partida no tabuleiro de mesa, em silêncio', 'Sem fechamento', 'Com uma disputa de quem corre mais rápido'], a: 1,
          ex: 'A volta à calma acalma a turma e leva o que foi treinado com o corpo para a partida de verdade.' },
        { q: 'Que atividade de quadra treina melhor o nome das casas?', op: ['Revezamento da montagem', 'Endereço certo: o professor dita a casa e o aluno vai até ela', 'Guerra dos Peões humana', 'Ande como a peça'], a: 1,
          ex: 'Ditar a casa e ir até ela treina exatamente o nome: a letra da coluna e o número da fileira.' })),
  ],
};

export const PARTE5 = [logica, edfisica];
