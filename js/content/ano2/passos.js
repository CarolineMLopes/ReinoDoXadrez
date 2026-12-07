// Atalhos para escrever os passos das lições do 2º ano.
export const theory = (title, text, fen, extra = {}) => ({ type: 'theory', title, text, board: { fen, mode: 'match', ...extra } });
export const demo = (title, text, fen, frames, extra = {}) => ({ type: 'demo', mode: 'match', title, text, fen, frames, ...extra });
export const ask = (title, options, answer, hint, extra = {}) => ({ type: 'quiz', title, options, answer, hint, ...extra });
/** Sim ou não, sempre na mesma ordem. */
export const yesNo = (title, yes, hint, extra = {}) => ask(title, ['Sim', 'Não'], yes ? 0 : 1, hint, { keep: true, ...extra });
export const solve = (goal, fen, title, text, hint, extra = {}) => ({ type: 'solve', goal, fen, title, text, hint, ...extra });
export const mate = (fen, hint, title = 'Deem xeque-mate!') => solve('mate', fen, title, 'Qual lance encerra a partida?', hint);
export const classify = (fen, options, hint, title) => ({ type: 'classify', fen, options, title, text: 'Pensem antes de responder.', hint });
