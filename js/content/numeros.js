// Quantidades de aulas mostradas na página inicial e na tabela de planos.
// Ficam aqui, sem importar o conteúdo das aulas, para a página pública abrir rápido
// (ela não precisa baixar as 30 aulas para mostrar o número 30).
// js/dev/validar.js confere estes números com js/content/levels.js: ao incluir ou tirar uma aula, mude aqui.
export const NUMEROS = Object.freeze({
  iniciantes: 9,      // categoria em1 (apostila p.2–4)
  intermediarios: 9,  // categoria em2 (apostila p.4–10)
  complementares: 12, // categoria comp (fora da apostila)
  total: 30,          // aulas diferentes nas três categorias
  paginasApostila: 10,
  faixasSerie: 3,
});
