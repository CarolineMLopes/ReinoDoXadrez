// Complementar — História do xadrez (apresentação da professora, "Xadrez.pptx", 09/12/2026).
// Vídeo "A história do xadrez - A origem de um dos esportes mais estratégicos do mundo" (YouTube),
// curiosidades sobre as peças, variações do xadrez e o vocabulário em inglês e em espanhol.
import { ask } from '../ano2/passos.js';

const tela = (title, text, extra) => ({ type: 'theory', title, text, ...extra });
export const VIDEO_HISTORIA = 'wSkM1O2d2SI';

export const historia = {
  id: 'historia',
  title: 'História do xadrez',
  piece: 'wK',
  color: '#7a4a1f',
  story: 'De onde veio o xadrez e como ele se chama pelo mundo.',
  goal: 'Conhecer a origem do xadrez, o que as peças representam, outras formas de xadrez e os nomes em inglês e em espanhol.',
  lessons: [{
    id: 'historia', title: 'História do xadrez', kind: 'aula', piece: 'wK',
    steps: [
      tela('01. História do xadrez', 'Assistam ao vídeo **“A história do xadrez: a origem de um dos esportes mais estratégicos do mundo”**. Toque na imagem para abrir no YouTube. Prestem atenção: depois tem perguntas!',
        { video: VIDEO_HISTORIA, embed: false, videoTitle: 'A história do xadrez - A origem de um dos esportes mais estratégicos do mundo' }),
      tela('Resumo do vídeo', 'Vamos lembrar o que o vídeo contou:', { words: [
        ['Onde surgiu?', 'Na Índia'],
        ['O que as peças eram?', 'O exército indiano'],
        ['A recompensa de Lahur', 'Grãos de trigo'],
        ['O xadrez é um jogo de…', 'Concentração, estratégia e criatividade'],
      ] }),
      tela('Curiosidade sobre as peças', 'Cada peça do xadrez representa alguém de um **reino**:', { roster: [
        ['wP', 'Peões', 'soldados'], ['wR', 'Torres', 'castelos'], ['wN', 'Cavalos', 'cavaleiros'],
        ['wB', 'Bispos', 'bispos'], ['wQ', 'Dama', 'rainha'], ['wK', 'Rei', 'rei'],
      ] }),
      tela('Variações de xadrez', 'Existem outros jogos parecidos com o xadrez pelo mundo:', { words: [
        ['Xiangqi', 'Xadrez chinês'],
        ['Shogi', 'Xadrez japonês'],
        ['Xadrez bruxo', 'O xadrez dos filmes de Harry Potter'],
      ] }),
      tela('02. In English: Chess', 'Em inglês, **xadrez** se diz **chess**. E o **tabuleiro** é o **board**: vertical, horizontal e diagonal se escrevem igual!', { words: [
        ['Chess', 'Xadrez'], ['Board', 'Tabuleiro'], ['Vertical', 'igual ao português'], ['Horizontal', 'igual ao português'], ['Diagonal', 'igual ao português'],
      ] }),
      tela('Pieces: as peças em inglês', 'Os nomes das peças em **inglês**:', { roster: [
        ['wP', 'Pawn', 'peão'], ['wR', 'Rook', 'torre'], ['wN', 'Knight', 'cavalo (cavaleiro)'],
        ['wB', 'Bishop', 'bispo'], ['wQ', 'Queen', 'dama (rainha)'], ['wK', 'King', 'rei'],
      ] }),
      tela('Others: outras palavras', 'Mais palavras do xadrez em **inglês**:', { words: [
        ['Check', 'Xeque'], ['Checkmate', 'Xeque-mate'], ['Promotion', 'Promoção'],
        ['Draw', 'Empate'], ['Castling', 'Roque'], ['Opening', 'Abertura'],
      ] }),
      tela('03. En español: Ajedrez', 'Em espanhol, **xadrez** se diz **ajedrez**, e o **tabuleiro** é **el tablero**.', { words: [
        ['Ajedrez', 'Xadrez', 'a-rre-DRÉS'], ['El tablero', 'O tabuleiro', 'el ta-BLE-ro'], ['Vertical', 'igual ao português'], ['Horizontal', 'igual ao português'], ['Diagonal', 'igual ao português'],
      ] }),
      tela('Las piezas: as peças em espanhol', 'Os nomes das peças em **espanhol**:', { roster: [
        ['wP', 'Peón', 'peão'], ['wR', 'Torre', 'torre'], ['wN', 'Caballo', 'cavalo'],
        ['wB', 'Alfil', 'bispo'], ['wQ', 'Dama / Reina', 'dama / rainha'], ['wK', 'Rey', 'rei'],
      ] }),
      ask('Em que país surgiu o xadrez?', ['Índia', 'Brasil', 'Japão'], 0, 'Lembrem do vídeo.'),
      ask('O que as peças representavam?', ['O exército indiano', 'Os animais da floresta', 'Os planetas'], 0, 'Soldados, cavaleiros, castelos…'),
      ask('O rei pediu para Lahur, o sacerdote, escolher uma recompensa. O que ele escolheu?', ['Trigo', 'Ouro', 'Um castelo'], 0, 'Grãos, casa por casa do tabuleiro.'),
      ask('O xadrez ficou conhecido no mundo todo como um jogo de…', ['Concentração, estratégia e criatividade', 'Sorte', 'Força'], 0, 'O que a gente usa para pensar no lance?'),
      ask('Como se diz “xadrez” em inglês?', ['Chess', 'Board', 'King'], 0, 'Xadrez → …'),
      ask('Em espanhol, como se chama o bispo?', ['Alfil', 'Caballo', 'Peón'], 0, 'É bem diferente do português!'),
    ],
  }],
};
