// Planos de aula: cada aula do site vira um plano para a duração (30, 40 ou 50 min) e a faixa etária
// escolhidas. A base é o plano de 50 minutos da aula (js/content/oficial/aulas.js e em2/professor.js),
// fiel à apostila; a duração redistribui o tempo e a faixa ajusta linguagem, materiais e avaliação.
import { levels, aulaNumero, findAula, RECOMENDADO } from '../content/levels.js';
import { skillsOf, SKILLS } from '../gerador/conteudos.js';
import { ADAPTA, familiaDe } from '../content/apostila/faixas.js';

export const DURACOES = [30, 40, 50];

const EI = ['e1-tabuleiro', 'e1-peao', 'e1-ptorre', 'e1-bispo', 'e1-pdama', 'e1-cavalo', 'e1-rei'];
const rec = id => RECOMENDADO.find(r => r.id === id).aulas;

/** Faixas etárias: aulas recomendadas, texto de adaptação (faixas.js) e o jeito de conduzir. */
export const FAIXAS_PLANO = [
  { id: 'infantil', label: 'Educação Infantil', idade: '4 e 5 anos', adapta: 'ano1', aulas: EI, pequenos: true, semFicha: true,
    estilo: 'O xadrez entra como brincadeira: aulas curtas, com o corpo, o chão da sala e histórias. Uma ideia por aula e muita repetição. Não há ficha escrita; a avaliação é feita observando as crianças.' },
  { id: '1', label: '1º ano', idade: '6 anos', adapta: 'ano1', aulas: rec('1'), pequenos: true,
    estilo: 'Frases curtas, uma regra por vez e respostas em voz alta. Na ficha, o professor lê cada pergunta e o aluno marca, pinta ou desenha.' },
  { id: '2', label: '2º ano', idade: '7 anos', adapta: 'ano2', aulas: rec('2'),
    pequenos: true,
    estilo: 'Regra curta e jogo rápido em dupla. Peça que expliquem com uma frase o que fizeram.' },
  { id: '3', label: '3º ano', idade: '8 anos', adapta: 'ano3', aulas: rec('3-5'),
    estilo: 'Peça o porquê de cada lance e que comparem duas soluções para o mesmo problema.' },
  { id: '4', label: '4º ano', idade: '9 anos', adapta: 'ano3', aulas: rec('3-5'),
    estilo: 'Cobre justificativas e registros curtos. Use o nome das casas nas respostas.' },
  { id: '5', label: '5º ano', idade: '10 anos', adapta: 'ano5', aulas: rec('3-5'), grandes: true,
    estilo: 'Trabalhe a decisão: qual lance é melhor e por quê. Comece a anotar os lances.' },
  { id: '6-9', label: '6º ao 9º ano', idade: '11 a 14 anos', adapta: 'ano5', aulas: rec('6-em'), grandes: true,
    estilo: 'Trabalhe com método: lances candidatos, resposta do adversário e avaliação. Use a notação nas respostas.' },
  { id: 'em', label: 'Ensino Médio', idade: '15 a 17 anos', adapta: 'em', aulas: rec('6-em'), grandes: true,
    estilo: 'Vá direto à regra e aos casos-limite. Exija cálculo e registro, e use partidas reais como exemplo.' },
];
export const faixaPorId = id => FAIXAS_PLANO.find(f => f.id === id);

// Nível: Iniciante = aulas 1 a 9 da apostila; Intermediário = aulas 10 a 18 e o Complementar para
// Iniciantes; Avançado = o Complementar para Intermediários (táticas, aberturas e relógio).
const AVANCADO = ['e2-taticas', 'e2-inglesa', 'e2-italiana', 'e2-siciliana', 'e2-relogio'];
export const NIVEIS = [
  { id: 'iniciante', label: 'Iniciante', resumo: 'Do tabuleiro à promoção do peão.' },
  { id: 'intermediario', label: 'Intermediário', resumo: 'Mates básicos, regras especiais, material, notação, centro e primeiras táticas.' },
  { id: 'avancado', label: 'Avançado', resumo: 'Garfo, espeto e cravada, aberturas e relógio.' },
];
const em1 = levels.find(l => l.id === 'em1').aulas.map(a => a.id);
export const nivelDe = id => (em1.includes(id) ? 'iniciante' : AVANCADO.includes(id) ? 'avancado' : 'intermediario');

/** Todas as aulas, na ordem do site (apostila e depois Complementar). */
const TODAS = levels.flatMap(l => l.aulas.map(a => a.id)).filter((id, i, all) => all.indexOf(id) === i);
/** Aulas com plano para a faixa, na ordem do site. */
export const aulasDaFaixa = faixaId => TODAS.filter(id => faixaPorId(faixaId).aulas.includes(id));

// Materiais que combinam com cada tipo de conteúdo (Materiais didáticos)
const MATERIAL_DE = {
  tabuleiro: [['identificacao', 'Exercícios: identificação das peças'], ['colorir', 'Atividades para colorir']],
  peca: [['movimentacao', 'Exercícios de movimentação'], ['caca-pecas', 'Caça-palavras: as peças']],
  rei: [['xeque-mate', 'Exercícios de xeque-mate'], ['apostila-regras', 'Apostila: regras']],
  mates: [['xeque-mate', 'Exercícios de xeque-mate']],
  regra: [['apostila-regras', 'Apostila: regras'], ['cruzada-regras', 'Palavras cruzadas: as regras']],
  tatica: [['apostila-taticas', 'Apostila: táticas'], ['raciocinio', 'Atividades de raciocínio lógico']],
  abertura: [['apostila-estrategia', 'Apostila: estratégias']],
  final: [['apostila-estrategia', 'Apostila: estratégias']],
  relogio: [],
  historia: [],
};

// Competências gerais da BNCC que cada tipo de conteúdo trabalha. Só os nomes dos temas, sem códigos de habilidade.
const COMPETENCIAS = ['Raciocínio lógico', 'Tomada de decisão', 'Respeito às regras', 'Resolução de problemas'];
const COMPETENCIAS_DE = {
  tabuleiro: ['Respeito às regras'],
  peca: ['Respeito às regras', 'Raciocínio lógico'],
  regra: ['Respeito às regras'],
  rei: ['Respeito às regras', 'Raciocínio lógico'],
  mates: ['Raciocínio lógico', 'Resolução de problemas'],
  tatica: ['Raciocínio lógico', 'Resolução de problemas', 'Tomada de decisão'],
  abertura: ['Tomada de decisão', 'Respeito às regras'],
  final: ['Tomada de decisão', 'Raciocínio lógico'],
  relogio: ['Respeito às regras', 'Tomada de decisão'],
  historia: ['Respeito às regras'],
};

const minusculo = s => s.charAt(0).toLowerCase() + s.slice(1);

/** Redistribui os minutos das etapas para a duração pedida (soma exata, nenhuma etapa com menos de 2 min). */
function distribuir(fases, total) {
  const soma = fases.reduce((n, f) => n + f.min, 0);
  const mins = fases.map(f => Math.max(2, Math.round((f.min * total) / soma)));
  let dif = total - mins.reduce((n, m) => n + m, 0);
  // ajusta na etapa mais longa (normalmente explicação ou prática)
  while (dif !== 0) {
    const i = mins.indexOf(Math.max(...mins));
    const passo = dif > 0 ? 1 : -1;
    mins[i] += passo;
    dif -= passo;
  }
  let relogio = 0;
  return fases.map((f, i) => { const de = relogio; relogio += mins[i]; return { ...f, min: mins[i], de, ate: relogio }; });
}

/** Monta o plano de uma aula para a faixa e a duração. null se a combinação não existir. */
export function montarPlano(aulaId, faixaId, minutos) {
  const achada = findAula(aulaId);
  const faixa = faixaPorId(faixaId);
  const min = Number(minutos);
  if (!achada || !faixa || !DURACOES.includes(min) || !faixa.aulas.includes(aulaId)) return null;
  const { aula } = achada;
  const numero = aulaNumero(aulaId);
  const skills = skillsOf(aulaId);
  const familias = [...new Set(skills.map(familiaDe).filter(Boolean))];
  if (!familias.length) familias.push('peca');
  const adaptacao = [...new Set(familias.map(f => ADAPTA[f]?.[faixa.adapta]).filter(Boolean))];
  const curta = min === 30;
  // perguntas com resposta de verdade (as de aquecimento só "recolhem" o que a turma sabe)
  const perguntas = aula.plan.flatMap(x => x.ask ?? []).filter(([q, a], i, all) => !/^Recolha/.test(a) && all.findIndex(x => x[0] === q) === i);
  const jogo = aula.game;
  const pratica = aula.plan.find(x => x.phase === 'Prática em dupla');
  // a brincadeira da aula às vezes é a própria prática (Guerra dos Peões): aí não se repete;
  // na Educação Infantil entra uma brincadeira com o corpo, no tabuleiro do chão
  const repete = (pratica?.text ?? '').includes(jogo[0]);
  const CORPO = ['Tabuleiro no chão', 'Cada criança, na sua vez, faz o papel da peça estudada e anda pelas casas como ela. A turma confere em voz alta se o caminho está certo.'];
  const brincadeira = repete ? (faixa.semFicha ? CORPO : null) : jogo;

  // ---------- desenvolvimento: etapas do plano de 50 min, ajustadas ----------
  let fases = aula.plan.map(x => ({ ...x }));
  for (const f of fases) {
    if (f.phase === 'Explicação') f.adapta = adaptacao;
    if (f.phase === 'Perguntas para a turma' && faixa.pequenos) {
      f.text = 'Faça as perguntas em voz alta, uma por vez. As crianças respondem apontando no tabuleiro ou com gestos; repita a resposta certa para todos.';
    }
    if (f.phase === 'Ficha') {
      if (faixa.semFicha) { const b = brincadeira ?? CORPO; Object.assign(f, { phase: 'Brincadeira', text: `${b[0]}${/[?!.]$/.test(b[0]) ? '' : '.'} ${b[1]}`, jogo: true }); }
      else if (faixaId === '1') f.text = 'Ficha individual: leia cada pergunta em voz alta; o aluno marca, pinta ou desenha.';
    }
  }
  // na aula de 30 minutos a ficha sai da aula (vai para a próxima ou para casa)
  if (curta && !faixa.semFicha) fases = fases.filter(f => f.phase !== 'Ficha');
  fases = distribuir(fases, min);

  // ---------- materiais ----------
  let materiais = [...aula.materials];
  if (faixa.semFicha) materiais = materiais.filter(m => !/Ficha/.test(m)).concat('Fita crepe para marcar um tabuleiro no chão (opcional)', 'Peças grandes ou de brinquedo, se houver');
  else if (curta) materiais = materiais.map(m => (/Ficha/.test(m) ? 'Ficha impressa (para a próxima aula ou para casa)' : m));
  if (familias.includes('relogio')) materiais.push('Relógios de xadrez (um por dupla, ou os que houver)');
  if (aula.plan.some(x => /súmula|anot/i.test(x.text ?? '')) || aulaId === 'e1-notacao') materiais.push('Folha de anotação (Turmas › Folha de anotação)');

  // ---------- atividade prática ----------
  const ajustes = [];
  if (!faixa.grandes) ajustes.push(['Se precisar de apoio', aula.young]);
  if (!faixa.pequenos) ajustes.push(['Para desafiar', aula.old]);

  // ---------- avaliação ----------
  const criterios = aula.goals.map(g => minusculo(g));
  let ficha;
  if (faixa.semFicha) ficha = { modo: 'observacao', texto: 'Sem ficha escrita. Observe as crianças durante a brincadeira e as perguntas, e registre na ficha de observação.' };
  else ficha = {
    modo: curta ? 'tarefa' : 'aula',
    texto: curta
      ? 'Não cabe na aula de 30 minutos: aplique a ficha no começo da próxima aula ou mande para casa.'
      : faixaId === '1' ? 'Ficha individual, com as perguntas lidas pelo professor.' : 'Ficha individual, feita na própria aula.',
    itens: aula.sheet.map(q => [q.ask, q.key ?? '']),
  };

  // ---------- continuidade ----------
  const lista = aulasDaFaixa(faixaId);
  const prox = lista[lista.indexOf(aulaId) + 1];
  const proxAula = prox && findAula(prox).aula;
  const continuidade = [];
  if (proxAula) continuidade.push({ texto: `Próxima aula: ${aulaNumero(prox) ? `Aula ${aulaNumero(prox)}: ` : ''}${proxAula.title}.`, href: `#/planos/${prox}/${faixaId}/${min}` });
  else continuidade.push({ texto: `Esta é a última aula recomendada para ${faixa.label}. Retome as aulas em que a turma teve mais dificuldade.` });
  continuidade.push({ texto: `Retome a brincadeira “${jogo[0].replace(/[?!.]$/, '')}” no começo da próxima aula, por 5 minutos.` });
  if (!faixa.grandes) continuidade.push({ texto: `Se a turma ainda tiver dificuldade: ${minusculo(aula.young)}` });
  else continuidade.push({ texto: `Para a turma que já domina: ${minusculo(aula.old)}` });
  const mats = [...new Map(familias.flatMap(f => MATERIAL_DE[f] ?? []).map(m => [m[0], m])).values()];
  for (const [id, nome] of mats.slice(0, 2)) continuidade.push({ texto: `Material para imprimir: ${nome}.`, href: `#/materiais/${id}` });
  if (familias.some(f => ['mates', 'rei', 'tatica'].includes(f)) && !faixa.semFicha) continuidade.push({ texto: 'Treino no site: Xeque-mate, com mates para resolver no tabuleiro.', href: '#/xeque-mate' });
  if (faixa.grandes) continuidade.push({ texto: 'Partida livre com anotação dos lances, para a turma rever depois.', href: '#/atividades/anotacao' });

  return {
    id: aulaId,
    titulo: numero ? `Aula ${numero}: ${aula.title}` : aula.title,
    tema: aula.title,
    assunto: [skills.map(s => SKILLS[s]).filter(Boolean).join(', ')].filter(a => a && a !== aula.title)[0] ?? '',
    nivel: NIVEIS.find(n => n.id === nivelDe(aulaId)),
    faixa, min, curta,
    objetivos: aula.goals,
    competencias: COMPETENCIAS.filter(c => familias.some(f => (COMPETENCIAS_DE[f] ?? []).includes(c))),
    materiais,
    fases,
    pratica: { texto: pratica?.text ?? '', jogo: brincadeira, ajustes },
    avaliacao: { criterios, perguntas, ficha },
    continuidade,
    frases: [...new Set(aula.plan.map(x => x.say).filter(Boolean))],
    erros: aula.errors,
  };
}
