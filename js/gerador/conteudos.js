// O que cada aula ensina. O gerador só usa conteúdos de aulas já dadas à turma.
// Iniciantes e Intermediários seguem a apostila; as aulas complementares ficam marcadas à parte.

/** Nome de cada conteúdo, como aparece no acompanhamento. */
export const SKILLS = {
  conduta: 'Conduta do jogador', cores: 'Casas e cores', linhas: 'Colunas, fileiras e diagonais', enderecos: 'Coordenadas das casas',
  montagem: 'Montagem inicial', valor: 'Nome, valor e posição das peças',
  peao: 'Peão', guerra: 'Guerra dos Peões', torre: 'Torre', bispo: 'Bispo', dama: 'Dama', cavalo: 'Cavalo', rei: 'Rei',
  xeque: 'Xeque', mate: 'Xeque-mate', promocao: 'Promoção', afogamento: 'Afogamento',
  pastor: 'Pastorzinho', escadinha: 'Mate escadinha', mdama: 'Mate com dama', mtorre: 'Mate com torre',
  roque: 'Roque', abertura: 'Abertura', empates: 'Tipos de empate', enpassant: 'En passant',
  taticas: 'Garfo, espeto e cravada', notacao: 'Notação algébrica', descoberto: 'Xeque descoberto', duplo: 'Xeque duplo',
  fpeoes: 'Final de peões', material: 'Vantagem no tabuleiro', ganho: 'Ganho de material', centro: 'O centro', mate1: 'Mate em 1', mate2: 'Mate em 2', ftorres: 'Final de torres', inglesa: 'Abertura Inglesa', italiana: 'Abertura Italiana', siciliana: 'Defesa Siciliana',
  relogio: 'O relógio de xadrez', historia: 'História do xadrez',
};

/** Conteúdos que não estão na apostila oficial. */
export const COMPLEMENTARES = new Set(['centro', 'mate1', 'mate2', 'taticas', 'abertura', 'fpeoes', 'pastor', 'descoberto', 'duplo', 'ftorres', 'inglesa', 'italiana', 'siciliana', 'relogio', 'historia']);

const TEACHES = {
  // Iniciantes (apostila, p.2 a 4: tabuleiro até promoção)
  'e1-tabuleiro': ['cores', 'linhas', 'enderecos', 'montagem'],
  'e1-peao': ['peao', 'guerra'], 'e1-ptorre': ['torre'], 'e1-bispo': ['bispo'], 'e1-pdama': ['dama'], 'e1-cavalo': ['cavalo'], 'e1-rei': ['rei'],
  'e1-xeque': ['xeque', 'mate', 'afogamento'], 'e1-promocao': ['promocao'],
  // Intermediários (apostila, p.4 a 10: mates básicos até ganho de material)
  'e1-escadinha': ['escadinha'], 'e1-dama': ['mdama'], 'e1-torre': ['mtorre'],
  'e1-roque': ['roque'], 'e1-enpassant': ['enpassant'], 'e1-empates': ['empates'], 'e1-notacao': ['notacao'],
  'e2-material': ['material'], 'e2-ganho': ['ganho'],
  // Complementar (fora da apostila)
  'e2-centro': ['centro'], 'e2-mate1': ['mate1'], 'e2-mate2': ['mate2'],
  'e2-taticas': ['taticas'], 'e1-abertura': ['abertura'], 'e2-final-peoes': ['fpeoes'],
  'e2-inglesa': ['inglesa'], 'e2-italiana': ['italiana'], 'e2-siciliana': ['siciliana'], 'e2-relogio': ['relogio'], 'e2-coordenadas': ['enderecos'], 'e2-historia': ['historia'],
  // Aulas antigas, mantidas só para turmas que já as marcaram
  'e1-conduta': ['conduta'], 'e1-pecas': ['valor'], 'e1-pecas-1': ['torre', 'bispo', 'dama'], 'e1-pecas-2': ['cavalo', 'rei', 'peao'],
  // Antiga aula de Revisão (agora a revisão fica em Atividades): não ensina conteúdo novo
  'e1-revisao': [], 'e2-revisao': [],
};
/** Aulas de revisão: retomam as matérias das aulas anteriores da categoria. */
export const isReview = aulaId => aulaId === 'e1-revisao' || aulaId === 'e2-revisao';
export const skillsOf = aulaId => TEACHES[aulaId] ?? [];

const INICIANTES = ['cores', 'linhas', 'enderecos', 'montagem', 'peao', 'guerra', 'torre', 'bispo', 'dama', 'cavalo', 'rei', 'xeque', 'mate', 'afogamento', 'promocao'];
/** Conteúdos que a categoria pressupõe. Servem de ferramenta, mas não são cobrados. */
export const PRIOR = {
  em2: INICIANTES,
  comp: [...INICIANTES, 'escadinha', 'mdama', 'mtorre', 'roque', 'enpassant', 'empates', 'notacao', 'material', 'ganho'],
};

/**
 * Pré-requisitos: um conteúdo só é cobrado se estes também já foram ensinados.
 * Assim nenhum exercício usa peça ou regra que a turma ainda não viu.
 */
const FULL = ['peao', 'torre', 'bispo', 'dama', 'cavalo', 'rei'];
export const NEEDS = {
  peao: ['enderecos'], torre: ['enderecos'], bispo: ['enderecos'], dama: ['enderecos'], cavalo: ['enderecos'], rei: ['enderecos'],
  montagem: ['enderecos'], guerra: ['peao'],
  xeque: FULL, mate: [...FULL, 'xeque'], promocao: FULL, afogamento: [...FULL, 'xeque', 'mate'],
  pastor: [...FULL, 'xeque', 'mate'], escadinha: ['torre', 'rei', 'xeque', 'mate'], mdama: ['dama', 'rei', 'xeque', 'mate'], mtorre: ['torre', 'rei', 'xeque', 'mate'],
  roque: [...FULL, 'xeque'], abertura: [...FULL, 'roque'], empates: [...FULL, 'xeque', 'mate', 'afogamento'], enpassant: ['peao', 'rei'],
  taticas: [...FULL, 'xeque'], notacao: [...FULL, 'xeque', 'mate', 'roque'], descoberto: [...FULL, 'xeque'], duplo: [...FULL, 'xeque'],
  fpeoes: ['peao', 'rei'], ftorres: ['torre', 'rei', 'peao', 'xeque'], inglesa: [...FULL, 'roque'], italiana: [...FULL, 'roque'], siciliana: FULL,
  material: [...FULL, 'xeque', 'mate'], ganho: [...FULL, 'material'], centro: ['enderecos', ...FULL], mate1: [...FULL, 'xeque', 'mate'], mate2: [...FULL, 'xeque', 'mate', 'afogamento'],
  relogio: ['mate'], historia: [],
};

/** Linguagem de cada opção. */
export const TONES = { em1: 't', em2: 't', comp: 't' };
export const LEVELS = ['Fácil', 'Médio', 'Difícil'];

/** Conteúdos ensinados por uma lista de aulas. */
export function taughtSkills(aulaIds) { return [...new Set(aulaIds.flatMap(skillsOf))]; }

/** Conteúdos que podem ser cobrados, dado o que foi ensinado e o que a opção pressupõe. */
/**
 * Aviso dos conteúdos ensinados que ainda não entram nas atividades, dizendo o que falta marcar.
 * Ex.: "Abertura (falta a aula de Roque)". Vazio quando tudo o que foi ensinado já entra.
 */
export function aguardando(yearId, aulaIds) {
  const { known, list } = askable(yearId, aulaIds);
  const itens = taughtSkills(aulaIds).filter(s => !list.includes(s)).map(s => {
    const falta = (NEEDS[s] ?? []).filter(n => !known.has(n)).map(n => SKILLS[n]);
    return falta.length ? `${SKILLS[s]} (falta a aula de ${falta.join(', ')})` : SKILLS[s];
  });
  return itens.length ? `Ainda não entram nas atividades: ${itens.join('; ')}.` : '';
}

export function askable(yearId, aulaIds) {
  const taught = taughtSkills(aulaIds);
  const known = new Set([...taught, ...(PRIOR[yearId] ?? [])]);
  return { known, list: taught.filter(s => (NEEDS[s] ?? []).every(n => known.has(n))) };
}
