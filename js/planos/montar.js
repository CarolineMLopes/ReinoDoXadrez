// Planos de aula: cada aula do site vira um plano para a duração (30, 40, 50 ou 60 min) e a faixa etária
// escolhidas. A base é o plano de 50 minutos da aula (js/content/oficial/aulas.js e em2/professor.js),
// fiel à apostila; a duração redistribui o tempo e a faixa ajusta linguagem, materiais e avaliação.
import { levels, aulaNumero, findAula, RECOMENDADO } from '../content/levels.js';
import { skillsOf, SKILLS } from '../gerador/conteudos.js';
import { ADAPTA, familiaDe } from '../content/apostila/faixas.js';
import { splitLesson, paraSerie } from '../core/lesson.js';
import { gabarito } from './gabarito.js';

export const DURACOES = [30, 40, 50, 60];

const EI = ['e1-tabuleiro', 'e1-peao', 'e1-ptorre', 'e1-bispo', 'e1-pdama', 'e1-cavalo', 'e1-rei'];
const rec = id => RECOMENDADO.find(r => r.id === id).aulas;

/** Faixas etárias: aulas recomendadas, texto de adaptação (faixas.js) e o jeito de conduzir. */
export const FAIXAS_PLANO = [
  { id: 'infantil', label: 'Educação Infantil', idade: '4 e 5 anos', adapta: 'ano1', aulas: EI, pequenos: true, semFicha: true, perguntasCurtas: true,
    estilo: 'O xadrez entra como brincadeira: aulas curtas, na mesa, com tabuleiro e peças, e com histórias. Uma ideia por aula e muita repetição. Não há ficha escrita; a avaliação é feita observando as crianças.' },
  { id: '1', label: '1º ano', idade: '6 anos', adapta: 'ano1', aulas: rec('1'), pequenos: true, perguntasCurtas: true,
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
  // 6º ao 9º ano e Ensino Médio têm as mesmas aulas e as mesmas etapas: um plano só, com a adaptação de cada um
  { id: '6-em', label: '6º ano ao Ensino Médio', idade: '11 a 17 anos', adapta: [['ano5', '6º ao 9º ano'], ['em', 'Ensino Médio']], aulas: rec('6-em'), grandes: true, adulto: true,
    estilo: 'Trabalhe com método: lances candidatos, resposta do adversário e avaliação, com a notação nas respostas. No Ensino Médio, vá direto à regra e aos casos-limite, exija cálculo e registro e use partidas reais como exemplo.' },
];
// endereços e escolhas salvos antes da junção das duas faixas continuam valendo; "mista" sozinha abre em Iniciantes
const ANTIGAS = { '6-9': '6-em', em: '6-em', mista: 'mista-iniciante' };
export const faixaPorId = id => [...FAIXAS_PLANO, ...MISTAS].find(f => f.id === (ANTIGAS[id] ?? id));

// Nível: Iniciante = aulas 1 a 9 da apostila + o Complementar para Iniciantes;
// Intermediário = aulas 10 a 18 + o Complementar para Intermediários (os grupos da parte Complementar).
// O relógio está nos dois grupos do Complementar, então entra nos dois níveis.
const idsDe = levelId => levels.find(l => l.id === levelId).aulas.map(a => a.id);
const grupoComp = i => levels.find(l => l.complementar).grupos[i].aulas;
export const NIVEIS = [
  { id: 'iniciante', label: 'Iniciante', resumo: 'Do tabuleiro à promoção do peão, e o Complementar para Iniciantes.',
    apostila: idsDe('em1'), complementar: grupoComp(0) },
  { id: 'intermediario', label: 'Intermediário', resumo: 'Dos mates básicos ao ganho de material, e o Complementar para Intermediários.',
    apostila: idsDe('em2'), complementar: grupoComp(1) },
].map(n => ({ ...n, aulas: [...n.apostila, ...n.complementar] }));
/** Os níveis de uma aula (o relógio é dos dois). */
export const niveisDe = id => NIVEIS.filter(n => n.aulas.includes(id)).map(n => n.id);
export const nivelDe = id => niveisDe(id)[0] ?? null;
const nivelOferecido = id => niveisDe(id).length > 0;
/** Quantas aulas o nível tem numa lista (da apostila e do Complementar). */
export function contarNivel(nivelId, ids) {
  const n = NIVEIS.find(x => x.id === nivelId);
  const apostila = ids.filter(id => n.apostila.includes(id)).length;
  const complementar = ids.filter(id => n.complementar.includes(id)).length;
  return { total: apostila + complementar, apostila, complementar };
}

/** Todas as aulas, na ordem do site (apostila e depois Complementar). */
const TODAS = levels.flatMap(l => l.aulas.map(a => a.id)).filter((id, i, all) => all.indexOf(id) === i);
/**
 * Turma mista (idades diferentes): em vez da idade, o nível organiza as aulas. Cada nível é uma
 * "faixa" com as aulas daquele nível e a adaptação para os menores e para os maiores.
 */
export const MISTAS = NIVEIS.map(n => ({
  id: `mista-${n.id}`, mista: true, nivel: n.id, label: 'Turma mista', idade: { iniciante: 'Iniciantes', intermediario: 'Intermediário' }[n.id],
  adapta: [['ano2', 'os menores'], ['ano5', 'os maiores']], aulas: TODAS.filter(id => n.aulas.includes(id)),
  estilo: 'Alunos de idades diferentes no mesmo nível. Explique para todos com a linguagem dos menores e dê aos maiores um desafio a mais. Nas partidas, forme duplas de idade parecida e, de vez em quando, um maior como tutor de um menor. Na ficha, leia as perguntas em voz alta para quem ainda não lê.',
}));
/** Todas as aulas com plano (dos níveis oferecidos), na ordem do site: as "outras matérias" que o professor pode trazer. */
export const aulasOferecidas = () => TODAS.filter(nivelOferecido);
/** Aulas com plano para a faixa, na ordem do site. */
export const aulasDaFaixa = faixaId => TODAS.filter(id => faixaPorId(faixaId).aulas.includes(id) && nivelOferecido(id));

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

const minusculo = s => s.charAt(0).toLowerCase() + s.slice(1);

/** Redistribui os minutos das etapas para a duração pedida (soma exata, nenhuma etapa com menos de 2 min).
 *  Etapas com "fixo" (o torneio da aula de 1 hora) mantêm o tempo; as outras dividem o resto. */
function distribuir(fases, total) {
  const fixo = fases.reduce((n, f) => n + (f.fixo ? f.min : 0), 0);
  const soma = fases.reduce((n, f) => n + (f.fixo ? 0 : f.min), 0);
  const mins = fases.map(f => (f.fixo ? f.min : Math.max(2, Math.round((f.min * (total - fixo)) / soma))));
  let dif = total - mins.reduce((n, m) => n + m, 0);
  // ajusta na etapa mais longa (normalmente explicação ou prática)
  while (dif !== 0) {
    const i = mins.indexOf(Math.max(...mins.filter((m, k) => !fases[k].fixo)));
    const passo = dif > 0 ? 1 : -1;
    mins[i] += passo;
    dif -= passo;
  }
  let relogio = 0;
  return fases.map((f, i) => { const de = relogio; relogio += mins[i]; return { ...f, min: mins[i], de, ate: relogio }; });
}

/** Torneio relâmpago da aula de 1 hora: três rodadas de 5 minutos, trocando os pares. */
function torneio(aula, faixa) {
  const jogo = aula.etapa ? `Guerra dos Peões, etapa “${aula.etapa}”`
    : /Batalha naval/.test(aula.game[0]) ? 'Batalha naval'
    : null;
  const rodada = jogo ? `Em cada rodada as duplas jogam ${jogo}.`
    : 'Em cada rodada as duplas jogam uma partida rápida a partir da posição inicial, usando o que a aula ensinou.';
  if (faixa.semFicha) return `Três rodadas de 5 minutos. ${rodada} Ao sinal, cada criança troca de par. Sem placar: todos jogam as três rodadas.`;
  return `Três rodadas de 5 minutos. ${rodada} Ao sinal, troque os pares e as cores. Vitória vale 1 ponto e empate, meio; cada aluno anota os seus pontos e, no fim, a turma confere quem somou mais. Partida sem resultado em 5 minutos conta como empate.`;
}

// Frase-chave de cada aula para o 6º ano ao Ensino Médio, sem o tom das aulas infantis
const FRASE_ADULTA = {
  'e1-tabuleiro': 'Casa branca no canto da direita e dama na casa da sua cor; cada casa tem coluna e fileira.',
  'e1-peao': 'O peão avança em linha reta, captura na diagonal e nunca recua.',
  'e1-ptorre': 'A torre se move por colunas e fileiras, sem saltar peças.',
  'e1-bispo': 'O bispo se move nas diagonais e nunca muda a cor da casa.',
  'e1-pdama': 'A dama soma torre e bispo: linhas retas e diagonais, sem saltar.',
  'e1-cavalo': 'O cavalo salta em L e sempre muda a cor da casa.',
  'e1-rei': 'O rei anda uma casa, não entra em casa atacada e nunca fica ao lado do outro rei.',
  'e1-xeque': 'Contra o xeque há três respostas: fugir, cobrir ou capturar a peça que ataca.',
  'e1-promocao': 'Na última fileira, o peão é promovido a dama, torre, bispo ou cavalo.',
  'e2-historia': 'O xadrez representa uma batalha: cada peça tem um papel no exército.',
  'e1-escadinha': 'Uma torre corta a fuga do rei; a outra dá o xeque na fileira seguinte.',
  'e1-dama': 'Antes de cada lance da dama, confira: o rei fica em xeque? Se não, ainda tem casa para onde ir?',
  'e1-torre': 'Com os reis em oposição, a torre dá o xeque.',
  'e1-roque': 'No roque, o rei anda duas casas em direção à torre, e a torre passa para o outro lado dele.',
  'e1-abertura': 'Boa abertura é aquela cujas ideias você entende.',
  'e1-enpassant': 'O en passant só vale no lance logo depois do avanço duplo.',
  'e1-empates': 'Sem lance legal e sem estar em xeque: afogamento, e a partida está empatada.',
  'e2-material': 'Valores de referência: peão 1, cavalo 3, bispo 3, torre 5, dama 10.',
  'e2-ganho': 'Saldo de uma troca: material ganho menos material perdido.',
  'e2-coordenadas': 'Coordenada: primeiro a coluna, depois a fileira.',
  'e2-centro': 'Quem controla o centro tem mais espaço e mais mobilidade para as peças.',
  'e2-mate1': 'Para confirmar o mate: depois do xeque, o rei não pode fugir, cobrir nem capturar.',
  'e2-mate2': 'Calcule três lances: o seu, a melhor resposta do adversário e o mate.',
  'e2-final-peoes': 'No final, o rei é peça de ataque: leve-o para o centro.',
  'e2-relogio': 'As pretas acionam o relógio; depois de cada lance, aperte com a mesma mão que jogou.',
  'e1-notacao': 'Notação: letra da peça e casa de destino.',
  'e2-taticas': 'Método de busca: xeques, peças sem defesa e peças na mesma linha.',
};

/** Monta o plano de uma aula para a faixa e a duração. null se a combinação não existir. */
export function montarPlano(aulaId, faixaId, minutos) {
  const achada = findAula(aulaId);
  const faixa = faixaPorId(faixaId);
  const min = Number(minutos);
  if (!achada || !faixa || !DURACOES.includes(min) || !nivelOferecido(aulaId)) return null;
  // aula fora da recomendação da faixa: o professor a trouxe de outro ano (Matérias, nos Planos de aula)
  const { aula } = achada;
  const numero = aulaNumero(aulaId);
  const skills = skillsOf(aulaId);
  const familias = [...new Set(skills.map(familiaDe).filter(Boolean))];
  if (!familias.length) familias.push('peca');
  // adaptação por faixa: [rótulo, textos]; a faixa do 6º ano ao Ensino Médio traz as duas
  const adapta = Array.isArray(faixa.adapta) ? faixa.adapta : [[faixa.adapta, faixa.label]];
  const adaptacao = adapta.map(([chave, rotulo]) => [rotulo, [...new Set(familias.map(f => ADAPTA[f]?.[chave]).filter(Boolean))]])
    .filter(([, textos]) => textos.length);
  const curta = min === 30;
  // perguntas com resposta de verdade (as de aquecimento só "recolhem" o que a turma sabe)
  const perguntas = aula.plan.flatMap(x => x.ask ?? []).filter(([q, a], i, all) => !/^Recolha/.test(a) && all.findIndex(x => x[0] === q) === i);
  const jogo = aula.game;
  const pratica = aula.plan.find(x => x.phase === 'Prática em dupla');
  // a brincadeira da aula às vezes é a própria prática (Guerra dos Peões): aí não se repete;
  // na Educação Infantil entra uma brincadeira com a peça estudada, no tabuleiro da mesa
  const repete = (pratica?.text ?? '').includes(jogo[0]);
  // frase-chave da aula: com adolescentes, sem tom de criança
  const frase = (faixa.adulto && FRASE_ADULTA[aulaId]) || aula.plan.find(x => x.say)?.say || '';
  // roteiro da explicação: o que dizer em cada tela projetada, na ordem da aula
  // roteiro igual ao da projeção: pequenos sem nome de casa; do 3º ano em diante, com
  const serie = faixa.pequenos ? '1' : '3-5';
  const roteiro = aula.lessons.flatMap(lid => {
    const licao = achada.mod?.lessons.find(l => l.id === lid);
    return licao ? splitLesson(paraSerie(licao, serie)).explain.map(s => [s.title, s.text]) : [];
  });
  const itensFicha = aula.sheet.map(q => [q.ask, gabarito(q)]);
  const CORPO = ['O caminho da peça', 'Na mesa, cada criança, na sua vez, leva a peça estudada pelas casas do tabuleiro, dizendo o caminho em voz alta. O colega da dupla confere se o caminho está certo.'];
  const brincadeira = repete ? (faixa.semFicha ? CORPO : null) : jogo;

  // ---------- desenvolvimento: etapas do plano de 50 min, ajustadas ----------
  let fases = aula.plan.map(x => ({ ...x }));
  for (const f of fases) {
    if (f.say) f.say = frase;
    // dinâmica da aula (apostila, Metodologia): preparação e chamada, tira-dúvidas, 6 frases, organização e revisão
    if (f.phase === 'Aquecimento') f.antes = `**Preparação e chamada:** os alunos montam o tabuleiro só com ${aula.etapa ? `as peças da etapa “${aula.etapa}”` : 'as peças que você pedir para esta aula'}, e você faz a chamada, se houver.`;
    if (f.phase === 'Explicação') f.depois = '**Tira-dúvidas:** no fim, um momento breve para as dúvidas da turma, antes das perguntas e dos jogos.';
    if (f.phase === 'Prática em dupla') f.depois = '**Antes das partidas,** reforce as 6 frases. Cada dupla joga duas partidas, uma de cada cor, e avisa você para trocar de dupla. Quem achar que deu xeque-mate levanta a mão e espera no lugar.';
    if (f.phase === 'Fechamento') f.antes = '**Organização:** os alunos guardam o material; se outra turma vier em seguida, só arrumam as peças na posição inicial. Depois, a **revisão final**.';
    if (f.phase === 'Explicação') {
      f.adapta = adaptacao;
      f.roteiro = roteiro;
      if (/^Projete a explicação/.test(f.text ?? '')) f.text = roteiro.length ? 'Projete a aula e siga as telas abaixo, na ordem. Mostre cada ideia no tabuleiro antes de passar para a próxima tela.' : f.text;
    }
    if (f.phase === 'Perguntas para a turma' && faixa.pequenos) {
      f.text = 'Faça as perguntas em voz alta, uma por vez. As crianças respondem apontando no tabuleiro ou com gestos; repita a resposta certa para todos.';
    }
    // com 4 a 6 anos a turma responde em poucos minutos: o tempo que sobra vai para a prática
    if (f.phase === 'Perguntas para a turma' && faixa.perguntasCurtas && f.min > 4) {
      const pr = fases.find(x => x.phase === 'Prática em dupla');
      if (pr) { pr.min += f.min - 4; f.min = 4; }
    }
    if (f.phase === 'Fechamento') {
      // pergunta final: a mais completa da aula (pergunta e resposta mais longas)
      const final = [...perguntas].sort((x, y) => (y[0].length + y[1].length) - (x[0].length + x[1].length))[0];
      f.fecho = { pergunta: final, frase };
      delete f.say;
    }
    if (f.phase === 'Ficha') {
      if (faixa.semFicha) { const b = brincadeira ?? CORPO; Object.assign(f, { phase: 'Brincadeira', text: `${b[0]}${/[?!.]$/.test(b[0]) ? '' : '.'} ${b[1]}`, jogo: true, opcional: false }); }
      else {
        if (faixa.id === '1') f.text = 'Ficha individual: leia cada pergunta em voz alta; o aluno marca, pinta ou desenha.';
        f.aviso = 'Use se sobrar tempo. Se não der, aplique no começo da próxima aula ou mande para casa; o tempo volta para a prática.';
        f.gabarito = itensFicha;
      }
    }
  }
  // aula de 1 hora: 15 minutos de torneio relâmpago antes do fechamento, para a aula não se arrastar
  if (min === 60) {
    const i = fases.findIndex(f => f.phase === 'Fechamento');
    fases.splice(i < 0 ? fases.length : i, 0, { phase: 'Torneio relâmpago', min: 15, fixo: true, text: torneio(aula, faixa) });
  }
  // na aula de 30 minutos a ficha sai da aula (vai para a próxima ou para casa)
  if (curta && !faixa.semFicha) fases = fases.filter(f => f.phase !== 'Ficha');
  fases = distribuir(fases, min).map(({ fixo, ...f }) => f);

  // ---------- materiais ----------
  // a aula é sempre na mesa, com tabuleiro e peças, como num torneio; o resto é apoio, usado se o professor quiser
  const mesa = ['Mesas com um jogo de xadrez (tabuleiro e peças) para cada dupla'];
  if (familias.includes('relogio')) mesa.push('Relógios de xadrez (um por dupla, ou os que houver)');
  let apoio = aula.materials.filter(m => !/jogo de xadrez/i.test(m)).map(m => (/Projetor/.test(m) ? 'Projetor ou TV, para projetar a aula' : m));
  if (faixa.semFicha) apoio = apoio.filter(m => !/Ficha/.test(m));
  else if (curta) apoio = apoio.map(m => (/Ficha/.test(m) ? 'Ficha impressa (para a próxima aula ou para casa)' : m));
  if (aula.plan.some(x => /súmula|anot/i.test(x.text ?? '')) || aulaId === 'e1-notacao') apoio.push('Folha de anotação (Turmas › Folha de anotação)');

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
      : faixa.id === '1' ? 'Opcional. Ficha individual, com as perguntas lidas pelo professor; se não houver tempo, fica para a próxima aula ou para casa.' : 'Opcional. Ficha individual, feita na própria aula; se não houver tempo, fica para a próxima aula ou para casa.',
    itens: itensFicha,
  };

  // ---------- continuidade ----------
  const lista = aulasDaFaixa(faixa.id);
  const prox = lista[lista.indexOf(aulaId) + 1];
  const proxAula = prox && findAula(prox).aula;
  const continuidade = [];
  if (proxAula) continuidade.push({ texto: `Próxima aula: ${aulaNumero(prox) ? `Aula ${aulaNumero(prox)}: ` : ''}${proxAula.title}.`, href: `#/planos/${prox}/${faixa.id}/${min}` });
  else continuidade.push({ texto: `Esta é a última aula recomendada para ${faixa.mista ? `a turma mista (${faixa.idade})` : faixa.label}. Retome as aulas em que a turma teve mais dificuldade.` });
  continuidade.push({ texto: `Retome a brincadeira “${jogo[0].replace(/[?!.]$/, '')}” no começo da próxima aula, por 5 minutos.` });
  if (!faixa.grandes) continuidade.push({ texto: `Se a turma ainda tiver dificuldade: ${minusculo(aula.young)}` });
  else continuidade.push({ texto: `Para a turma que já domina: ${minusculo(aula.old)}` });
  const mats = [...new Map(familias.flatMap(f => MATERIAL_DE[f] ?? []).map(m => [m[0], m])).values()];
  const didaticos = mats.map(([id, nome]) => ({ nome, href: `#/materiais/${id}` }));
  for (const [id, nome] of mats.slice(0, 2)) continuidade.push({ texto: `Material para imprimir: ${nome}.`, href: `#/materiais/${id}` });
  if (familias.some(f => ['mates', 'rei', 'tatica'].includes(f)) && !faixa.semFicha) continuidade.push({ texto: 'Treino no site: Xeque-mate, com mates para resolver no tabuleiro.', href: '#/xeque-mate' });
  if (faixa.grandes) continuidade.push({ texto: 'Partida livre com anotação dos lances, para a turma rever depois.', href: '#/atividades/anotacao' });

  return {
    id: aulaId,
    titulo: numero ? `Aula ${numero}: ${aula.title}` : aula.title,
    tema: aula.title,
    assunto: [skills.map(s => SKILLS[s]).filter(Boolean).join(', ')].filter(a => a && a !== aula.title)[0] ?? '',
    nivel: NIVEIS.find(n => n.id === (faixa.mista ? faixa.nivel : nivelDe(aulaId))),
    faixa, min, curta,
    objetivos: aula.goals,
    materiais: { mesa, apoio, didaticos },
    fases,
    pratica: { texto: pratica?.text ?? '', jogo: brincadeira, ajustes },
    avaliacao: { criterios, perguntas, ficha },
    continuidade,
    frase,
    erros: aula.errors,
  };
}
