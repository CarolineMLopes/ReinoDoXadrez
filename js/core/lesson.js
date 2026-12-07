// Ordem de toda lição: primeiro a explicação visual, depois as perguntas para a turma.
export const TEACH = new Set(['theory', 'demo', 'explore', 'lines']);
export const isTeach = step => TEACH.has(step.type);

/** Separa os passos, mantendo a ordem em que foram escritos dentro de cada parte. */
export function splitLesson(lesson) {
  return {
    explain: lesson.steps.filter(isTeach),
    questions: lesson.steps.filter(s => !isTeach(s)),
  };
}

/** Telas da projeção: explicação, aviso “agora é com a turma” e perguntas numeradas. */
export function lessonSlides(lesson) {
  const { explain, questions } = splitLesson(lesson);
  const slides = explain.map(step => ({ step, lesson, label: 'Explicação' }));
  if (questions.length) {
    slides.push({ step: { type: 'turma', total: questions.length, title: 'Agora é com a turma!', text: 'Pensem com calma, levantem a mão e digam a resposta.' }, lesson, label: 'Perguntas' });
    questions.forEach((step, i) => slides.push({ step, lesson, label: `Pergunta ${i + 1} de ${questions.length} para a turma`, question: true }));
  }
  return slides;
}
