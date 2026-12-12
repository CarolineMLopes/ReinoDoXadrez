// Campeonato da sala: um organizador simples para fazer em sala de aula (não é um torneio oficial).
// O professor escreve os nomes, o site sorteia a 1ª rodada e, nas seguintes, junta quem tem pontos
// parecidos sem repetir adversário. Vitória 1 ponto, empate ½, folga 1. Fica guardado neste aparelho.
// Montado com os componentes do design system (css/ds.css); as folhas usam js/materiais/papel.js.
import { h, icon } from '../core/dom.js';
import { folha, tabela, lista } from '../materiais/papel.js';
import { toast } from '../components/ui.js';

const KEY = 'reino-xadrez-campeonato';
const maiuscula = s => s ? s[0].toLocaleUpperCase('pt-BR') + s.slice(1) : s;
const vazio = () => ({ nome: 'Campeonato da sala', alunos: [], rodadas: [] });
const ler = () => { try { return { ...vazio(), ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return vazio(); } };
const gravar = c => { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* modo privado */ } };

const pts = x => (x % 1 ? `${Math.floor(x) || ''}½` : String(x));
const embaralhar = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** Pontos, vitórias, empates, derrotas, folgas, adversários e vezes de brancas de cada aluno. */
export function placar(c) {
  const s = c.alunos.map((nome, i) => ({ i, nome, pontos: 0, v: 0, e: 0, d: 0, folgas: 0, jogos: 0, brancas: 0, contra: new Set() }));
  for (const rod of c.rodadas) for (const m of rod) {
    if (m.p == null) { s[m.b].folgas++; s[m.b].pontos += 1; continue; }
    const B = s[m.b], P = s[m.p];
    B.brancas++; B.contra.add(m.p); P.contra.add(m.b);
    if (!m.r) continue;
    B.jogos++; P.jogos++;
    if (m.r === 'e') { B.e++; P.e++; B.pontos += 0.5; P.pontos += 0.5; } else {
      const [g, q] = m.r === 'b' ? [B, P] : [P, B];
      g.v++; q.d++; g.pontos += 1;
    }
  }
  return s;
}
/** Classificação: pontos, depois vitórias. Quem empata nos dois fica na mesma posição. */
export function classificar(c) {
  const s = placar(c).sort((a, b) => b.pontos - a.pontos || b.v - a.v || a.nome.localeCompare(b.nome, 'pt-BR'));
  s.forEach((x, k) => { x.pos = k && s[k - 1].pontos === x.pontos && s[k - 1].v === x.v ? s[k - 1].pos : k + 1; });
  return s;
}

/** Próxima rodada: 1ª por sorteio; depois, pontos parecidos e sem repetir adversário (quando dá). */
export function sortearRodada(c) {
  const s = placar(c);
  let ordem = c.rodadas.length ? [...s].sort((a, b) => b.pontos - a.pontos || b.v - a.v || Math.random() - 0.5) : embaralhar([...s]);
  const mesas = [];
  if (ordem.length % 2) {
    // folga: o último da tabela que ainda não folgou
    const cand = [...ordem].reverse().sort((a, b) => a.folgas - b.folgas)[0];
    ordem = ordem.filter(x => x !== cand);
    mesas.push({ b: cand.i, p: null, r: 'folga' });
  }
  // duplas na ordem da tabela, sem repetir adversário; se não houver jeito, aceita repetir
  let passos = 0;
  const parear = livres => {
    if (!livres.length) return [];
    if (++passos > 20000) return null;
    const [a, ...resto] = livres;
    for (let k = 0; k < resto.length; k++) {
      if (a.contra.has(resto[k].i)) continue;
      const depois = parear(resto.filter((_, j) => j !== k));
      if (depois) return [[a, resto[k]], ...depois];
    }
    return null;
  };
  const guloso = livres => { const l = [...livres], d = []; while (l.length) d.push([l.shift(), l.shift()]); return d; };
  const duplas = parear(ordem) ?? guloso(ordem);
  // brancas para quem jogou menos vezes de brancas
  const jogos = duplas.map(([a, b]) => (a.brancas <= b.brancas ? { b: a.i, p: b.i, r: '' } : { b: b.i, p: a.i, r: '' }));
  return [...jogos, ...mesas];
}

const RES = [['b', 'Brancas venceram'], ['e', 'Empate'], ['p', 'Pretas venceram']];

export function campeonatoView() {
  const c = ler();
  // nome com a primeira letra maiúscula ("ana" vira "Ana"), na lista e na classificação
  c.alunos = c.alunos.map(maiuscula);
  const el = h('div', { class: 'wrap enter stack mat-page' });
  const doc = h('div', { class: 'mat-doc' });
  const nomeDe = i => c.alunos[i];
  const salvar = () => { gravar(c); desenhar(); };

  // ---------- folhas para imprimir ----------
  const folhaRodada = n => folha({ titulo: `${c.nome}: ${n + 1}ª rodada`, sub: 'Marque o resultado de cada mesa: 1 para quem venceu e 0 para quem perdeu; no empate, ½ para os dois.', aluno: false, tipo: 'professor' },
    tabela(['Mesa', 'Brancas', 'Resultado', 'Pretas'], c.rodadas[n].filter(m => m.p != null).map((m, k) => [String(k + 1), nomeDe(m.b), '____ x ____', nomeDe(m.p)])),
    ...c.rodadas[n].filter(m => m.p == null).map(m => h('p', {}, `Folga nesta rodada: ${nomeDe(m.b)} (ganha 1 ponto).`)));
  const folhaClass = () => folha({ titulo: `${c.nome}: classificação`, sub: `Depois de ${c.rodadas.length} ${c.rodadas.length === 1 ? 'rodada' : 'rodadas'}. Vitória 1 ponto, empate ½, folga 1.`, aluno: false, tipo: 'professor' },
    tabela(['Lugar', 'Aluno', 'Pontos', 'Vitórias', 'Empates', 'Derrotas'], classificar(c).map(x => [`${x.pos}º`, x.nome, pts(x.pontos), String(x.v), String(x.e), String(x.d)])));
  const imprimir = (...folhas) => { doc.replaceChildren(...folhas); requestAnimationFrame(() => window.print()); };

  // ---------- telas ----------
  function inscricao() {
    const nome = h('input', { maxlength: 60, value: c.nome });
    const nomes = h('textarea', { rows: 10, placeholder: 'Um aluno por linha\nAna\nBruno\nCarla' });
    nomes.value = c.alunos.join('\n');
    const comecar = () => {
      const alunos = [...new Set(nomes.value.split('\n').map(s => maiuscula(s.trim())).filter(Boolean))];
      if (alunos.length < 2) return toast('Escreva pelo menos dois nomes.');
      c.nome = nome.value.trim() || 'Campeonato da sala';
      c.alunos = alunos; c.rodadas = [];
      c.rodadas.push(sortearRodada(c));
      salvar();
    };
    return h('section', { class: 'panel stack' },
      h('h2', {}, 'Quem vai jogar'),
      h('label', { class: 'field' }, 'Nome do campeonato', nome),
      h('label', { class: 'field' }, 'Alunos (um por linha)', nomes),
      h('div', { class: 'cluster' }, h('button', { class: 'btn', type: 'button', onclick: comecar }, icon('next'), 'Sortear a 1ª rodada')));
  }

  function mesa(m, k) {
    if (m.p == null) return h('li', { class: 'list-row' }, h('span', { class: 'list-main' }, h('strong', {}, nomeDe(m.b)), ' está de folga nesta rodada e ganha 1 ponto.'));
    return h('li', { class: 'list-row camp-mesa' },
      h('span', { class: 'list-main' }, h('span', { class: 'muted small' }, `Mesa ${k + 1}`),
        h('span', {}, h('strong', {}, nomeDe(m.b)), ' (brancas) x ', h('strong', {}, nomeDe(m.p)), ' (pretas)')),
      h('div', { class: 'segmented', role: 'group', 'aria-label': `Resultado da mesa ${k + 1}` }, RES.map(([r, label]) =>
        h('button', { type: 'button', 'aria-pressed': String(m.r === r), onclick: () => { m.r = m.r === r ? '' : r; salvar(); } }, label))));
  }

  function rodada(rod, n, atual) {
    const jogos = rod.filter(m => m.p != null);
    const corpo = h('ul', { class: 'list' }, [...jogos, ...rod.filter(m => m.p == null)].map((m, k) => mesa(m, k)));
    const acoes = h('div', { class: 'cluster' },
      h('button', { class: 'btn plain small', type: 'button', onclick: () => imprimir(folhaRodada(n)) }, icon('print'), 'Imprimir os jogos'));
    if (!atual) return h('details', { class: 'panel' }, h('summary', {}, h('strong', {}, `${n + 1}ª rodada`)), corpo, acoes);
    const faltam = jogos.filter(m => !m.r).length;
    return h('section', { class: 'panel stack' },
      h('h2', {}, `${n + 1}ª rodada`),
      h('p', { class: 'muted' }, faltam ? `Marque o resultado de cada mesa. ${faltam === 1 ? 'Falta 1 mesa' : `Faltam ${faltam} mesas`}.` : 'Todos os resultados marcados.'),
      corpo,
      h('div', { class: 'cluster' },
        h('button', { class: 'btn', type: 'button', disabled: faltam > 0, onclick: () => { c.rodadas.push(sortearRodada(c)); salvar(); } }, icon('next'), 'Sortear a próxima rodada'),
        h('button', { class: 'btn plain small', type: 'button', onclick: () => imprimir(folhaRodada(n)) }, icon('print'), 'Imprimir os jogos'),
        h('button', { class: 'btn plain small', type: 'button', onclick: () => { if (jogos.every(m => !m.r) || confirm(`Sortear de novo a ${n + 1}ª rodada? As mesas mudam e os resultados já marcados nela serão apagados.`)) { c.rodadas.pop(); if (!c.rodadas.length) c.alunos.length && c.rodadas.push(sortearRodada(c)); salvar(); } } }, icon('reset'), 'Sortear de novo')));
  }

  function classificacao() {
    return h('section', { class: 'panel stack' },
      h('h2', {}, 'Classificação'),
      h('div', { class: 'table-scroll' }, h('table', { class: 'table' },
        h('thead', {}, h('tr', {}, ['Lugar', 'Aluno', 'Pontos', 'Vitórias', 'Empates', 'Derrotas'].map(x => h('th', {}, x)))),
        h('tbody', {}, classificar(c).map(x => h('tr', {}, h('td', {}, `${x.pos}º`), h('td', {}, h('strong', {}, x.nome)), h('td', {}, pts(x.pontos)), h('td', {}, String(x.v)), h('td', {}, String(x.e)), h('td', {}, String(x.d))))))),
      h('div', { class: 'cluster' },
        h('button', { class: 'btn plain small', type: 'button', onclick: () => imprimir(folhaClass()) }, icon('print'), 'Imprimir a classificação'),
        h('a', { class: 'btn plain small', href: '#/materiais/certificado' }, icon('crown'), 'Certificados'),
        h('button', { class: 'btn plain small', type: 'button', onclick: () => { if (confirm('Começar um campeonato novo? Este será apagado deste aparelho.')) { Object.assign(c, vazio(), { alunos: c.alunos }); c.rodadas = []; gravar(c); desenhar(true); } } }, icon('plus'), 'Novo campeonato')));
  }

  const dicas = () => h('details', { class: 'panel no-print' }, h('summary', {}, h('strong', {}, 'Como fazer o campeonato na sala')),
    lista([
      'Escreva os nomes e sorteie a 1ª rodada. Da 2ª em diante, o site junta quem tem **pontos parecidos** e evita repetir adversário.',
      'Cada mesa joga uma partida. Ao terminar, os dois avisam o resultado e você marca aqui (ou na folha impressa).',
      '**Vitória vale 1 ponto, empate ½ e derrota 0.** Com número ímpar de alunos, um fica de **folga** na rodada e ganha 1 ponto; cada um folga no máximo uma vez, sempre que possível.',
      'Quantas rodadas: as que couberem na aula. Sem relógio, conte uns 15 minutos por rodada. O campeonato pode continuar na aula seguinte: fica guardado neste aparelho.',
      'Relógio: nas aulas curriculares, do **3º ano em diante**, 10 minutos para cada um. No 1º e no 2º ano, joguem sem tempo.',
      'Valem as regras de conduta da apostila: peça tocada, peça mexida; uma só mão; silêncio e sem dicas; aperto de mão no começo e no fim.',
      'Empate por acordo só **depois de 15 lances de cada lado**.',
      'No fim, imprima a classificação e os certificados de participação.',
    ]));

  function desenhar(novo = false) {
    const comecou = c.rodadas.length > 0 && !novo;
    el.replaceChildren(
      h('a', { class: 'back no-print', href: '#/atividades/ferramentas' }, icon('back'), 'Ferramentas do professor'),
      h('header', { class: 'page-header no-print' }, h('div', {}, h('h1', {}, comecou ? c.nome : 'Campeonato da sala'),
        h('p', {}, 'Um campeonato simples para fazer em sala de aula: sorteio das mesas, resultados e classificação. Fica guardado neste aparelho.'))),
      h('div', { class: 'stack no-print' },
        dicas(),
        ...(comecou
          ? [...c.rodadas.map((r, n) => rodada(r, n, n === c.rodadas.length - 1)).reverse(), classificacao()]
          : [inscricao()])),
      doc);
  }
  desenhar();
  return el;
}
