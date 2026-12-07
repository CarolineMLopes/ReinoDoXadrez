// Situações práticas comentadas, para a seção “Explicação completa”. [situação, análise]
export const SITUACOES = {
  cores: [
    ['Uma dupla montou o tabuleiro com a casa escura à direita.', 'Não é preciso recomeçar: gire o tabuleiro um quarto de volta. Como os cantos vizinhos têm cores diferentes, o giro sempre resolve para os dois lados ao mesmo tempo.'],
    ['Um aluno conta 8 + 8 casas e para em 16.', 'Ele contou duas linhas. Mostre que ainda faltam seis. Colocar uma tampinha ao lado de cada linha contada evita perder a conta.'],
    ['Um aluno pergunta se um tabuleiro azul e branco serve.', 'Serve. O que importa é haver uma cor clara e uma escura alternadas. No tabuleiro azul e branco, as brancas são as claras e as azuis, as escuras.'],
  ],
  linhas: [
    ['O aluno aponta de b1 para b4 e diz “horizontal”.', 'A linha vai do lado de um jogador ao outro: é vertical. Peça que ele fique em pé (vertical) e deite o braço (horizontal) antes de apontar de novo.'],
    ['De c3, o aluno vai a d4 e depois a d5, dizendo “diagonal”.', 'O primeiro passo é diagonal (casas que se tocam pelo canto); o segundo é vertical. A cor mudou no segundo passo, e isso denuncia o erro.'],
    ['Um aluno pergunta qual é a menor diagonal.', 'São as de duas casas, junto aos cantos, como a2–b1. As maiores, de oito casas, vão de um canto ao outro: a1–h8 e h1–a8.'],
  ],
  enderecos: [
    ['O aluno chama de “4e” a casa e4.', 'A ordem é letra e depois número. Compare com rua e número da casa: primeiro se encontra a rua (coluna), depois a casa (fileira).'],
    ['O tabuleiro não tem letras. Como achar f6?', 'Localize a1: canto esquerdo, do lado das brancas. Conte as colunas até f (a sexta) e suba até a sexta fileira.'],
    ['Um aluno que joga com as pretas diz que a1 está à sua esquerda.', 'Para as pretas, a1 fica longe e à direita: elas veem h8 à esquerda, perto de si. Dê a volta na mesa com a turma para comprovar que a casa é a mesma.'],
  ],
  valor: [
    ['Um aluno dá um bispo (3) e recebe uma torre (5).', 'Ganhou 2 pontos na comparação. É uma boa troca, se nada mais estiver acontecendo na posição. O valor ajuda a decidir, mas é preciso olhar o tabuleiro.'],
    ['Um aluno troca a dama (10) por duas torres (5 + 5).', 'Na escala do programa, a troca é equilibrada. Aproveite para mostrar que valores são uma estimativa.'],
    ['Na montagem, a dama preta está em e8.', 'Está errado: ela começa em d8, casa escura como ela. O rei preto fica em e8, de frente para o rei branco em e1.'],
  ],
  peao: [
    ['Peão branco em e2, cavalo preto em e3.', 'O peão não pode avançar nem uma nem duas casas: e3 está ocupada, e ele não pula. Também não captura o cavalo, que está à frente.'],
    ['Peão branco em e2, e3 vazia, peça em e4.', 'Pode avançar uma casa, a e3. Não pode avançar duas, porque a casa de chegada está ocupada.'],
    ['Peões em e4 (branco) e e5 (preto); surge um peão preto em d5.', 'O peão branco de e4 estava travado, mas agora pode capturar em d5, na diagonal.'],
  ],
  torre: [
    ['Torre branca em a1, peão branco em a2.', 'A torre não sobe pela coluna a, porque o próprio peão a bloqueia. Pode andar pela fileira 1, se estiver livre.'],
    ['Torre em d1 quer chegar a h8 em um tabuleiro vazio.', 'Precisa de dois lances: por exemplo, d1–d8 e d8–h8. De qualquer casa, a torre alcança qualquer outra em no máximo dois lances, se o caminho estiver livre.'],
    ['Torre em d4, peão preto em d6, cavalo preto em d7.', 'A torre pode capturar o peão de d6, mas não o cavalo: ele está atrás.'],
  ],
  bispo: [
    ['Bispo em c1 e peões brancos em b2 e d2.', 'O bispo não se move: as duas diagonais estão fechadas pelos próprios peões. É preciso mover um deles.'],
    ['Um aluno quer levar o bispo de casas claras até a casa a1.', 'É impossível: a1 é escura. Peça que a turma descubra o motivo antes de responder.'],
    ['Bispo em a1 quer chegar a h2 no tabuleiro vazio.', 'h2 é escura como a1, portanto é possível, em dois lances: por exemplo, a1–e5 e e5–h2.'],
  ],
  dama: [
    ['Dama em d1 pode capturar um peão em d7, protegido por outra peça.', 'Capturar é legal, mas a dama seria recapturada: perde-se 10 para ganhar 1. Antes de capturar, verifique se a peça está defendida.'],
    ['Dama em d4 e cavalo adversário em e6.', 'A dama não alcança e6: não está na mesma linha nem diagonal. É um salto de cavalo.'],
    ['Dama em a1 quer chegar a b3 no tabuleiro vazio.', 'Não chega em um lance. Em dois, sim: por exemplo, a1–a3 e a3–b3. Qualquer casa é alcançável em no máximo dois lances, com o caminho livre.'],
  ],
  cavalo: [
    ['Cavalo em b1, no começo da partida.', 'Pode ir a a3 ou c3. Não vai a d2 porque ali está um peão da mesma cor. Ele pula os peões sem dificuldade.'],
    ['O aluno leva o cavalo de g1 para g3.', 'É errado: andou reto. O L precisa da virada: g1 para f3 ou h3. A cor também denuncia: g1 e g3 são ambas escuras.'],
    ['Um cavalo no canto a1.', 'Só alcança b3 e c2. Compare com d4, de onde alcança oito casas. Daí a recomendação de aproximar os cavalos do centro.'],
  ],
  rei: [
    ['Rei branco em e4 e rei preto em e6.', 'Nenhum dos dois pode ir a d5, e5 ou f5: são casas ameaçadas pelo outro rei.'],
    ['Rei em d4; uma torre preta em e8.', 'O rei não pode ir a e3, e4 ou e5, toda a coluna e é controlada. As demais casas estão livres, se nada mais as ameaçar.'],
    ['Rei pode capturar um peão, mas um bispo defende o peão.', 'A captura é ilegal, porque o rei ficaria atacado pelo bispo. Peça sempre: “quem protege essa peça?”.'],
  ],
  xeque: [
    ['Rei em e1 atacado por torre em e8; o jogador tem um bispo em d2.', 'Bloquear: bispo em e3. Fugir: d1, f1 ou f2. Capturar: ninguém alcança e8. Há mais de uma resposta legal; a escolha depende da posição.'],
    ['O aluno está em xeque e captura a dama adversária em outro canto.', 'Se o rei continua atacado, o lance é ilegal, por mais valiosa que seja a captura. Desfaça e peça uma das três defesas.'],
    ['O rei foge da torre andando para trás na mesma coluna.', 'Não resolve: a torre continua atacando toda a coluna. O rei precisa sair da linha.'],
  ],
  mate: [
    ['Rei preto em g8 com peões em f7, g7 e h7; torre branca em a8.', 'Teste: capturar a torre? Ninguém alcança. Bloquear? Nenhuma peça chega à fileira 8. Fugir? f8 e h8 estão atacadas; os peões ocupam as outras casas. É mate.'],
    ['A mesma posição, mas com o peão de h7 em h6.', 'Agora o rei foge para h7. É só xeque. Um único detalhe muda tudo.'],
    ['O aluno dá xeque com a dama encostada no rei, sem apoio.', 'O rei captura a dama. Para ser mate, a dama precisa estar defendida ou fora do alcance do rei.'],
  ],
  promocao: [
    ['Peão branco em e7, rei preto em e8.', 'O peão não avança: e8 está ocupada. Só promove se puder capturar em d8 ou f8, ou quando e8 ficar livre.'],
    ['Um aluno ainda tem a dama e promove outro peão a dama.', 'É permitido. A escolha não depende das peças capturadas. Se não houver outra dama na caixa, peça emprestada de outro jogo.'],
    ['O aluno avança o peão à última fileira e diz “depois eu troco”.', 'Não pode: a troca faz parte do mesmo lance. Deve escolher a peça imediatamente.'],
  ],
  afogamento: [
    ['Rei preto em h8, sem outras peças; dama branca em f7, rei branco em g6; vez das pretas.', 'h8 não está atacada. g8, g7 e h7 são controladas. Não há lance: empate.'],
    ['A mesma posição, mas as pretas têm um peão livre em a5.', 'O peão pode andar. Não é empate: as pretas são obrigadas a mover o peão.'],
    ['As brancas, com dama a mais, querem evitar o empate.', 'Antes de cada lance, perguntam: se eu jogar isto, ele ainda tem algum lance? Estou dando xeque? Se as duas respostas forem “não”, escolham outro lance.'],
  ],
  pastor: [
    ['Depois de 1. e4 e5 2. Bc4 Cc6 3. Dh5, as pretas jogam Cf6.', 'Atacam a dama, mas não defendem f7. Segue 4. Dxf7 mate. É o erro típico.'],
    ['Depois de 3… g6, a dama vai a f3.', 'A ameaça em f7 renasce pela coluna f. A resposta é 4… Cf6, que fecha a coluna e desenvolve um cavalo.'],
    ['As brancas jogam Dh5 no segundo lance, sem o bispo.', 'Não há mate em f7, porque o rei captura a dama sem apoio. Mas o peão de e5 está atacado: as pretas o defendem com Cc6.'],
  ],
  escadinha: [
    ['Torre em b5 cortando, torre em a4, rei preto em e6.', 'Joga a torre de a4: Ta6+. O rei recua para a fileira 7. Depois a torre de b5 passa à frente: Tb7+.'],
    ['O rei se aproxima e ataca a torre de b7.', 'Afaste-a pela mesma fileira: Th7. O corte continua, e o próximo xeque vem da outra torre.'],
    ['As duas torres estão na coluna a.', 'Uma impede a outra de passar à frente. Antes de continuar, leve uma delas para a coluna b, na mesma fileira.'],
  ],
  mdama: [
    ['Rei preto em e5 e dama branca em d3.', 'A dama está a um salto de cavalo. Se o rei vai a f4, ela repete o movimento: uma coluna à direita e uma fileira abaixo, e2.'],
    ['Rei preto na borda, em h8, e a dama em um salto de cavalo, f7.', 'Cuidado: sem xeque e sem lance, é empate. Com o rei na borda, a dama corta a linha vizinha e deixa pelo menos uma casa livre.'],
    ['A dama já cortou a fileira 7 e o rei branco está longe.', 'Não dê xeques. Traga o rei, um passo por vez, enquanto o adversário só tem casas na fileira 8.'],
  ],
  mtorre: [
    ['Reis em e6 (branco) e e8 (preto), vez das brancas, torre em h1.', 'Há oposição na borda: Th8 é mate.'],
    ['Reis em e6 (branco) e d8 (preto), torre em h7, vez das brancas.', 'Não há oposição. Um xeque deixaria o rei escapar. Joga-se um lance de espera: Tg7. Se o rei for a e8, entra na oposição, e Tg8 é mate.'],
    ['O rei preto ataca a torre.', 'Afaste-a pela mesma linha de corte, o mais longe possível. Perder o corte obrigaria a recomeçar.'],
  ],
  roque: [
    ['O rei foi a e2 e voltou a e1 alguns lances depois.', 'O direito ao roque está perdido para os dois lados, definitivamente.'],
    ['A torre de h1 está atacada por um bispo.', 'O roque pequeno é permitido: o que importa é o caminho do rei (e1, f1, g1), não a torre.'],
    ['O rei está em xeque de um bispo, e o aluno quer rocar.', 'É proibido rocar em xeque. Se o bispo for bloqueado por outra peça, sem mover o rei, o roque volta a ser possível depois.'],
    ['Há um cavalo em b1, e o aluno quer fazer o roque grande.', 'Não pode: todas as casas entre rei e torre (b1, c1 e d1) precisam estar vazias, embora o rei não passe por b1.'],
  ],
  empates: [
    ['A posição aparece três vezes, mas na segunda era a vez do outro jogador.', 'Não conta: o mesmo lado precisa ter a vez nas três.'],
    ['Passaram 40 lances sem captura, e um peão andou.', 'A contagem volta a zero. Captura ou lance de peão reinicia a regra dos 50.'],
    ['Restam rei e bispo contra rei.', 'Nenhuma sequência de lances leva ao mate. A partida termina imediatamente, sem precisar pedir.'],
    ['Um jogador propõe empate, e o outro faz um lance.', 'Mover equivale a recusar. A proposta deixa de valer.'],
  ],
  enpassant: [
    ['Peão branco em e5; o preto vai de d7 a d6.', 'Não há en passant: o avanço foi de uma casa. O peão branco pode capturar normalmente em d6.'],
    ['Peão branco em e5; o preto vai de d7 a d5, e as brancas jogam outra coisa.', 'No lance seguinte, já não é possível: o direito durou um só lance.'],
    ['Peão branco em e4; o preto vai de d7 a d5.', 'Não é en passant: o peão branco está na 4ª fileira. Pode fazer a captura comum em d5.'],
  ],
  abertura: [
    ['O adversário responde com lances diferentes da sequência.', 'Use os princípios: ocupe o centro, desenvolva uma peça nova e prepare o roque. A sequência é um exemplo, não uma obrigação.'],
    ['Um aluno move o mesmo cavalo três vezes nos primeiros lances.', 'Conte as peças desenvolvidas de cada lado. Quem moveu peças diferentes está à frente.'],
    ['Um aluno diz que pesquisou e a Ruy López tem Bb5.', 'O aluno está certo quanto à literatura. Explique que o programa usa esse nome para outra sequência e aproveite para comparar as ideias das duas.'],
  ],
  notacao: [
    ['Dois cavalos, em b1 e f3, podem ir a d2. Joga o de b1.', 'Escreve-se Cbd2. A coluna basta; a fileira só é usada quando as peças estão na mesma coluna.'],
    ['Um peão de e7 captura em d8 e vira dama, com xeque.', 'Escreve-se exd8=D+. Na ordem: coluna de origem, captura, casa, promoção, xeque.'],
    ['O aluno anota Nf3.', 'É a notação inglesa (N de knight). Em português é Cf3. Vale ensinar a equivalência para quem usa sites em inglês: K = R, Q = D, R = T, B = B, N = C.'],
  ],
  taticas: [
    ['Um cavalo pode ir a c7 com xeque e ataque à torre de a8, mas a dama preta defende c7.', 'O garfo não funciona: a dama captura o cavalo. Primeiro é preciso eliminar ou desviar a defensora.'],
    ['Cavalo preto em c6 cravado por um bispo em b5, com o rei em e8.', 'O cavalo não pode se mover. Atacá-lo de novo, por exemplo com um peão em d5, costuma ganhá-lo.'],
    ['Torre branca em e1, dama preta em e5 e rei preto em e8.', 'A dama está na frente do rei: é uma cravada absoluta. Ela só pode se mover na coluna e, inclusive capturando a torre, se esta não estiver defendida.'],
  ],
  descoberto: [
    ['Torre em e1, bispo em e4, rei preto em e8, dama preta em b7.', 'O bispo captura a dama com xeque da torre: as pretas precisam cuidar do rei e não recapturam, a menos que a recaptura também resolva o xeque.'],
    ['A peça móvel só se afasta, sem atacar nada.', 'O lance livre foi desperdiçado. Antes de jogar, liste todas as casas da peça móvel e o que ela captura ou ataca em cada uma.'],
    ['O adversário tem rei e torre alinhados com a sua peça de linha.', 'Reconheça a estrutura e previna-se: tire o rei da linha antes que a peça do meio se mova.'],
  ],
  duplo: [
    ['Torre em e1 e cavalo em f6 dão xeque ao rei em e8; a dama preta pode capturar o cavalo.', 'Não adianta: a torre continuaria dando xeque. Só vale mover o rei.'],
    ['Um dos atacantes está encostado no rei e não tem defesa.', 'O rei pode capturá-lo, se sair também da linha do outro atacante.'],
    ['Na partida de Réti, depois de Dd8+ e Rxd8, vem Bg5+.', 'Bispo e torre dão xeque juntos. Com …Rc7, Bd8 é mate; com …Re8, Td8 é mate. Foi a entrega da dama que levou o rei a d8.'],
  ],
  fpeoes: [
    ['Peão branco em a4, rei preto em f5, rei branco longe; vez das pretas.', 'O quadrado vai de a4 a e8. O rei entra nele por e5 ou e4 ou e6 e alcança o peão. Se a vez fosse das brancas, a5 reduziria o quadrado até d8, e o rei não chegaria.'],
    ['Rei branco em e6, peão em e5, rei preto em e8; vez das brancas.', 'O rei branco está na sexta fileira, à frente do peão: vence mesmo sem a oposição. Por exemplo, Rd6 Rd8, e6 Re8, e7 Rf7, Rd7.'],
    ['Rei e peão de a contra rei, com o rei defensor em a8.', 'Empate: o rei não pode ser expulso do canto, e insistir leva ao afogamento.'],
  ],
  ftorres: [
    ['Posição de Lucena, e o aluno joga a ponte sem afastar o rei adversário.', 'Antes da ponte, o rei adversário deve estar a pelo menos uma coluna de distância do caminho; o xeque Td1+ o afasta.'],
    ['Posição de Philidor, e o peão branco avança à 6ª fileira.', 'Agora o rei branco perdeu o abrigo à frente do peão. A torre preta vai para a 1ª fileira e dá xeques por trás: empate.'],
    ['Peão passado branco em a5; onde pôr a torre branca?', 'Atrás, em a1: a cada avanço, ela ganha espaço. Na frente, em a8, ficaria presa à defesa do peão.'],
  ],
  inglesa: [
    ['As pretas não copiam: jogam e5, ou Cf6 e e6.', 'Mantenha a ideia das brancas: controlar d5, desenvolver o bispo em g2 e rocar. A ordem pode mudar.'],
    ['O aluno não sabe o que fazer depois do roque.', 'Volte ao plano: torre em b1, a3 e b4, ganhando espaço na ala da dama.'],
  ],
  italiana: [
    ['As pretas jogam 3… Cf6 em vez de copiar, e as brancas respondem 4. Cg5.', 'Há dois atacantes em f7. A resposta usual é 4… d5, atacando o bispo e fechando a diagonal. Depois de 5. exd5, o mais seguro é 5… Ca5.'],
    ['Depois de Bg5, o aluno move o cavalo de f6.', 'O cavalo estava cravado: a dama de d8 fica atacada. Antes de mover uma peça, olhe o que está atrás dela.'],
  ],
  siciliana: [
    ['O aluno de pretas responde 1. e4 com 1… e5.', 'Aí não é Siciliana. A Siciliana é a escolha das pretas de jogar 1… c5, sem copiar.'],
    ['As brancas jogam 2. Cf3 e 3. d4 em vez de copiar.', 'É a Siciliana Aberta: as pretas trocam com 3… cxd4 e ficam com mais peões no centro. Os princípios continuam valendo.'],
  ],
};
