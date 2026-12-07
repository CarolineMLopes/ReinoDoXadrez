// Registro dos tipos de atividade. Cada uma é (passo, ctx) => elemento(s).
// Para criar um tipo novo: escreva a função e inclua aqui.
import { theory, demo, explore } from './teach.js';
import { tap, turma, lines, orient, setup } from './squares.js';
import { quiz, match, classify } from './choices.js';
import { goal, capture, solve } from './moves.js';

export const activities = { theory, demo, explore, turma, tap, lines, orient, setup, quiz, match, classify, goal, capture, solve };
