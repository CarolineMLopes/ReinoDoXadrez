// Ordem de toda lição: primeiro a explicação visual, depois as perguntas para a turma.
export const TEACH = new Set(['theory', 'demo', 'explore', 'lines']);
export const isTeach = step => TEACH.has(step.type);

/**
 * 1º e 2º ano: os slides não usam o nome das casas (falam em fileira e numeram as peças
 * repetidas: Torre 1, Torre 2). Sem série escolhida ("Todas"), vale o mesmo.
 * Do 3º ano em diante, os slides ficam como foram escritos, com o nome das casas e a notação.
 */
export const semCasas = rec => !rec || rec === '1' || rec === '2';

// Troca os textos pela versão sem nome de casa. Num passo ou numa tela (frame),
// semCasas é o texto novo, ou um objeto com os campos que mudam ({ title, text, options, explain, hint, labels }).
const trocar = x => (x?.semCasas == null ? x : { ...x, ...(typeof x.semCasas === 'string' ? { text: x.semCasas } : x.semCasas) });
const versaoSemCasas = step => {
  const novo = { ...trocar(step) }; // cópia: a aula original (3º ano em diante) não muda
  if (step.frames) novo.frames = step.frames.map(trocar);
  if (step.choices) novo.choices = step.choices.map(c => ({ ...trocar(c), frames: c.frames.map(trocar) }));
  if (step.start) novo.start = trocar(step.start);
  return novo;
};

/**
 * Lição ajustada à série escolhida na aba Aulas (store.settings.rec).
 * Sem nome de casa (1º e 2º ano): saem os passos marcados com comCasas (como dar nome às casas)
 * e entram os textos semCasas.
 */
export const paraSerie = (lesson, rec) => (semCasas(rec) ? { ...lesson, steps: lesson.steps.filter(s => !s.comCasas).map(versaoSemCasas) } : lesson);

/** Separa os passos, mantendo a ordem em que foram escritos dentro de cada parte. */
export function splitLesson(lesson) {
  return {
    explain: lesson.steps.filter(isTeach),
    questions: lesson.steps.filter(s => !isTeach(s)),
  };
}

/** Telas da projeção: explicação, aviso “agora é com a turma” e perguntas numeradas. */
export function lessonSlides(lesson) {
  const all = splitLesson(lesson);
  // perguntas com "logo" (ex.: resumo do vídeo) aparecem na hora, depois da tela que vem antes delas
  const logo = all.questions.filter(s => s.logo);
  const questions = all.questions.filter(s => !s.logo);
  const slides = [];
  let k = 0;
  for (const step of lesson.steps) {
    if (isTeach(step)) slides.push({ step, lesson, label: 'Explicação' });
    else if (step.logo) {
      if (!k) slides.push({ step: { type: 'turma', total: logo.length, title: step.logo, text: 'Agora é com a turma: levantem a mão e respondam!' }, lesson, label: 'Perguntas' });
      k++;
      slides.push({ step, lesson, label: `${step.logo}: pergunta ${k} de ${logo.length}`, question: true });
    }
  }
  if (questions.length) {
    slides.push({ step: { type: 'turma', total: questions.length, title: 'Agora é com a turma!', text: 'Pensem com calma, levantem a mão e digam a resposta.' }, lesson, label: 'Perguntas' });
    questions.forEach((step, i) => slides.push({ step, lesson, label: `Pergunta ${i + 1} de ${questions.length} para a turma`, question: true }));
  }
  return slides;
}
