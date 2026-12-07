import { tabuleiro, pecas } from './base.js';
import { xeque } from './xeque.js';
import { pastorzinho } from './pastorzinho.js';
import { mates } from './mates.js';
import { roque, abertura } from './abertura.js';
import { empates } from './empates.js';
import { enpassant } from './enpassant.js';
import { taticas } from './taticas.js';

export const modules = [tabuleiro, pecas, xeque, pastorzinho, mates, roque, abertura, empates, enpassant, taticas];
