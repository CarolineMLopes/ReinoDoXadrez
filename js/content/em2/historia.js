// Complementar — História do xadrez (apresentação da professora, "Xadrez.pptx", 09/12/2026).
// Vídeo "A história do xadrez - A origem de um dos esportes mais estratégicos do mundo" (YouTube),
// perguntas do resumo do vídeo, cada peça ao lado da figura medieval que ela representa e as variações do xadrez.
import { ask } from '../ano2/passos.js';

// pergunta do resumo do vídeo: aparece logo depois do vídeo, a turma responde em voz alta
const resumo = (title, options, hint) => ({ ...ask(title, options, 0, hint), logo: 'Resumo do vídeo' });
const tela = (title, text, extra) => ({ type: 'theory', title, text, ...extra });
export const VIDEO_HISTORIA = 'wSkM1O2d2SI';

export const historia = {
  id: 'historia',
  title: 'História do xadrez',
  piece: 'wK',
  color: '#7a4a1f',
  story: 'De onde veio o xadrez e quem é cada peça no reino.',
  goal: 'Conhecer a origem do xadrez, o que cada peça representa no reino medieval e outras formas de xadrez pelo mundo.',
  lessons: [{
    id: 'historia', title: 'História do xadrez', kind: 'aula', piece: 'wK',
    steps: [
      tela('01. História do xadrez', 'Assistam ao vídeo **“A história do xadrez: a origem de um dos esportes mais estratégicos do mundo”**. Toque na imagem para abrir no YouTube. Prestem atenção: depois tem perguntas!',
        { video: VIDEO_HISTORIA, embed: false, videoTitle: 'A história do xadrez - A origem de um dos esportes mais estratégicos do mundo' }),
      resumo('Em que país surgiu o xadrez?', ['Índia', 'Brasil', 'Japão'], 'Lembrem do vídeo.'),
      resumo('O que as peças representavam?', ['O exército indiano', 'Os animais da floresta', 'Os planetas'], 'Soldados, cavaleiros, castelos…'),
      resumo('O rei pediu para Lahur, o sacerdote, escolher uma recompensa. O que ele escolheu?', ['Trigo', 'Ouro', 'Um castelo'], 'Grãos, casa por casa do tabuleiro.'),
      resumo('O xadrez ficou conhecido no mundo todo como um jogo de…', ['Concentração, estratégia e criatividade', 'Sorte', 'Força'], 'O que a gente usa para pensar no lance?'),
      tela('Curiosidade sobre as peças', 'Cada peça do xadrez representa alguém de um **reino medieval**. Vamos conhecer um por um!', { roster: [
        ['wP', 'Peões', 'soldados'], ['wR', 'Torres', 'castelos'], ['wN', 'Cavalos', 'cavaleiros'],
        ['wB', 'Bispos', 'bispos'], ['wQ', 'Dama', 'rainha'], ['wK', 'Rei', 'rei'],
      ] }),
      tela('Peão = Soldado', 'Os **peões** são os **soldados** do reino: vão na frente, um passo de cada vez, protegendo o exército.', { pair: ['wP', 'Peão', 'soldado', 'Soldado'] }),
      tela('Torre = Castelo', 'As **torres** são os **castelos**: as muralhas fortes que guardam o reino.', { pair: ['wR', 'Torre', 'castelo', 'Castelo'] }),
      tela('Cavalo = Cavaleiro', 'Os **cavalos** são os **cavaleiros**, montados em seus cavalos, que pulam por cima de quem estiver no caminho.', { pair: ['wN', 'Cavalo', 'cavaleiro', 'Cavaleiro'] }),
      tela('Bispo = Bispo', 'Os **bispos** são os **bispos** da Igreja, conselheiros do rei e da rainha.', { pair: ['wB', 'Bispo', 'bispo', 'Bispo'] }),
      tela('Dama = Rainha', 'A **dama** é a **rainha**: a peça mais poderosa do tabuleiro!', { pair: ['wQ', 'Dama', 'rainha', 'Rainha'] }),
      tela('Rei = Rei', 'O **rei** é o **rei**: a peça mais importante. Se ele levar xeque-mate, a partida acaba!', { pair: ['wK', 'Rei', 'rei', 'Rei'] }),
      tela('Variações: Xiangqi, o xadrez chinês', 'O **xiangqi** é jogado na **China**. As peças são **redondas**, com letras chinesas, e ficam nos **cruzamentos das linhas**. No meio do tabuleiro passa um **rio**, e o general (o “rei”) não pode sair do seu **palácio**, o quadrado com o X.', { variacao: 'xiangqi' }),
      tela('Variações: Shogi, o xadrez japonês', 'O **shogi** é jogado no **Japão**, num tabuleiro de **9 por 9** casas. As peças têm **ponta**, que aponta para o adversário, e são da mesma cor para os dois lados. A peça capturada pode **voltar ao jogo** do lado de quem capturou!', { variacao: 'shogi' }),
      tela('Variações: Makruk, o xadrez tailandês', 'O **makruk** é jogado na **Tailândia**, e no **Camboja** existe um jogo quase igual, o **ouk chatrang**. O tabuleiro tem **casas de uma cor só**, os peões começam na **3ª fileira** e a “dama” é fraca: anda **só uma casa na diagonal**.', { variacao: 'makruk' }),
      tela('Variações: Sittuyin, o xadrez de Mianmar', 'O **sittuyin** é jogado em **Mianmar**. O tabuleiro tem **duas diagonais** desenhadas e os peões começam **em escadinha**. Antes de a partida começar, cada jogador **escolhe onde arrumar** as outras peças, atrás dos seus peões!', { variacao: 'sittuyin' }),
      ask('O que o peão representa no reino?', ['Um soldado', 'Um castelo', 'Um rei'], 0, 'Ele vai na frente do exército.'),
      ask('E a torre?', ['Um castelo', 'Um soldado', 'Um bispo'], 0, 'Parece uma construção.'),
      ask('Quem é o cavalo no reino?', ['Um cavaleiro', 'Uma rainha', 'Um soldado'], 0, 'Alguém montado no cavalo.'),
      ask('A dama representa quem?', ['A rainha', 'O rei', 'O castelo'], 0, 'É a peça mais poderosa.'),
      ask('Qual destes é o xadrez japonês?', ['Shogi', 'Xiangqi', 'Makruk'], 0, 'O chinês é o xiangqi.'),
      ask('Em que país se joga o makruk?', ['Tailândia', 'Japão', 'Brasil'], 0, 'No Camboja tem um bem parecido.'),
      ask('No sittuyin, quem decide onde ficam as peças no começo?', ['Cada jogador', 'O árbitro', 'Ninguém: é sempre igual'], 0, 'Só os peões já têm lugar certo.'),
    ],
  }],
};
