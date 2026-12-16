// Planos de Aula: escolha da duração, da faixa etária e do nível; cada plano traz tema, objetivos,
// faixa, duração, materiais, desenvolvimento, atividade prática, avaliação e continuidade.
import { h, icon, rich } from '../core/dom.js';
import { pieceEl } from '../components/pieces.js';
import { store } from '../core/store.js';
import { rerender, go } from '../router.js';
import { findAula, aulaNumero } from '../content/levels.js';
import { DURACOES, FAIXAS_PLANO, MISTAS, NIVEIS, faixaPorId, niveisDe, contarNivel, aulasDaFaixa, montarPlano } from '../planos/montar.js';
import { rodapeFolha } from '../materiais/papel.js';
import { cartaoNivel } from '../core/series.js';
import { periodoEscolha, cronogramaPainel } from './cronograma.js';
import { materiasDa, materiasPainel } from './materias.js';

const filtro = () => ({
  min: DURACOES.includes(store.settings.planoMin) ? store.settings.planoMin : 50,
  faixa: faixaPorId(store.settings.planoFaixa)?.id ?? '1', // 6-9 e em (antigas) viram 6-em
  nivel: [...NIVEIS.map(n => n.id), 'todos'].includes(store.settings.planoNivel) ? store.settings.planoNivel : 'todos',
});
const escolher = (k, v) => { store.setSetting(k, v); rerender(); };

// itens: [valor, título, texto miúdo, classe] ou [valor, conteúdo pronto (array), , classe]
const grupo = (titulo, itens, atual, chave, extra = {}) => h('div', { class: `stack sm${extra.classe ? ` ${extra.classe}` : ''}` },
  h('h2', { class: 'group-title' }, titulo),
  extra.texto && h('p', { class: 'muted small' }, extra.texto),
  h('div', { class: 'pick-group', role: 'group', 'aria-label': titulo }, itens.map(([v, forte, fraco, classe]) => h('button', {
    type: 'button', class: `pick${classe ? ` ${classe}` : ''}`, 'aria-pressed': String(atual === v), onclick: () => escolher(chave, v),
  }, Array.isArray(forte) ? forte : [h('strong', {}, forte), fraco && h('small', {}, fraco)]))));

export function planosView() {
  const f = filtro();
  const faixa = faixaPorId(f.faixa);
  // aulas da faixa (recomendadas + trazidas de outro ano) e as que o professor vai dar (Matérias deste ano)
  const mats = materiasDa(f.faixa);
  const ids = mats.todas;
  // turma mista: o nível já vem da segunda escolha (Iniciantes ou Intermediário)
  const porNivel = NIVEIS.filter(n => (faixa.mista ? n.id === faixa.nivel : f.nivel === 'todos' || n.id === f.nivel))
    .map(n => [n, mats.escolhidas.filter(id => niveisDe(id).includes(n.id))]);
  const noNivel = id => (faixa.mista ? niveisDe(id).includes(faixa.nivel) : f.nivel === 'todos' || niveisDe(id).includes(f.nivel));
  // na ordem do site e sem repetir (o relógio é dos dois níveis: conta uma vez)
  const daLista = mats.escolhidas.filter(id => porNivel.some(([, l]) => l.includes(id)));
  const total = daLista.length;

  const linha = id => {
    const { aula } = findAula(id);
    const n = aulaNumero(id);
    return h('li', { class: 'list-row' },
      h('a', { class: 'list-main', href: `#/planos/${id}/${f.faixa}/${f.min}` },
        h('strong', {}, n ? `Aula ${n}: ${aula.title}` : aula.title),
        h('small', {}, `${aula.goals.join('. ')}.`)),
      h('span', { class: 'list-acts' },
        h('a', { class: 'tool', href: `#/planos/${id}/${f.faixa}/${f.min}` }, icon('doc'), 'Ver plano')));
  };

  return h('div', { class: 'wrap enter stack' },
    h('a', { class: 'back', href: '#/professor' }, icon('back'), 'Área do professor'),
    h('section', { class: 'hero' },
      h('div', { class: 'hero-text' },
        h('p', { class: 'hero-eyebrow' }, 'Para usar em sala'),
        h('h1', {}, 'Planos de ', h('span', {}, 'aula')),
        h('p', {}, 'Escolha a duração, a faixa etária, o nível e o período. Cada plano traz tema, objetivos, materiais, o passo a passo da aula com os minutos, a atividade prática, a avaliação e o que fazer depois.'),
        h('ul', { class: 'hero-facts' },
          h('li', {}, h('strong', {}, DURACOES.length), 'durações'),
          h('li', {}, h('strong', {}, FAIXAS_PLANO.length), 'faixas etárias'),
          h('li', {}, h('strong', {}, NIVEIS.length), 'níveis'))),
      h('div', { class: 'hero-pieces', 'aria-hidden': 'true' }, ['wB', 'wK', 'wN', 'wQ', 'wP'].map(pieceEl))),
    h('section', { class: 'panel stack plano-filtros' },
      grupo('Duração', DURACOES.map(m => [m, `${m} minutos`]), f.min, 'planoMin'),
      grupo('Faixa etária', [...FAIXAS_PLANO.map(x => [x.id, x.label, x.idade]), ['mista', 'Turma mista', 'Idades diferentes', 'pick-mista']], faixa.mista ? 'mista' : f.faixa, 'planoFaixa'),
      // o nível aparece igual em todas as faixas, logo abaixo delas; na turma mista ele é obrigatório
      faixa.mista
        ? grupo('Nível da turma', MISTAS.map(x => [x.id, cartaoNivel(x.idade, contarNivel(x.nivel, aulasDaFaixa(x.id))), '', 'pick-nivel']), f.faixa, 'planoFaixa',
          { classe: 'plano-nivel', texto: 'Na turma mista, o nível organiza as aulas. Cada plano traz a adaptação para os menores e para os maiores.' })
        : grupo('Nível da turma', [
          ['todos', cartaoNivel('Todos os níveis', { apostila: ids.filter(id => NIVEIS.some(n => n.apostila.includes(id))).length, complementar: ids.filter(id => !NIVEIS.some(n => n.apostila.includes(id))).length }), '', 'pick-nivel'],
          ...MISTAS.map(x => [x.nivel, cartaoNivel(x.idade, contarNivel(x.nivel, ids)), '', 'pick-nivel'])], f.nivel, 'planoNivel',
          { classe: 'plano-nivel', texto: `Em que ponto a turma está? Os números contam as aulas de cada nível para ${faixa.label}.` }),
      periodoEscolha(grupo)),
    h('p', { class: 'callout plain' }, h('strong', {}, `${faixa.label} (${faixa.idade}): `), faixa.estilo),
    h('p', { class: 'callout tip' }, h('strong', {}, 'Dica: '), 'todas as aulas são dadas à mesa, com tabuleiro e peças, o que já treina a turma para torneios. Os ', h('a', { href: '#/materiais' }, 'materiais didáticos'), ' são um auxílio opcional, para usar se quiser.'),
    materiasPainel(f.faixa, { noNivel, rotulo: faixa.mista ? '' : faixa.label }),
    cronogramaPainel(daLista, { faixa: f.faixa, min: f.min, rotulo: [faixa.mista ? `Turma mista · ${faixa.idade}` : `${faixa.label} (${faixa.idade})`, faixa.mista ? null : (f.nivel === 'todos' ? 'todos os níveis' : NIVEIS.find(n => n.id === f.nivel)?.label), `${f.min} minutos`].filter(Boolean).join(' · ') }),
    h('section', { class: 'panel stack' },
      h('div', { class: 'section-head' }, h('h2', {}, `${total} ${total === 1 ? 'plano' : 'planos'} de ${f.min} minutos`),
        h('p', {}, faixa.mista ? `Aulas do nível ${faixa.idade} para a turma mista, na ordem em que devem ser dadas.` : `Aulas recomendadas para ${faixa.label}, na ordem em que devem ser dadas.`)),
      porNivel.map(([n, lista]) => h('section', { class: 'stack sm' },
        h('h3', { class: 'group-title' }, n.label, h('small', { class: 'plano-resumo' }, n.resumo)),
        lista.length
          ? h('ul', { class: 'list' }, lista.map(linha))
          : h('p', { class: 'callout plain' }, ids.some(id => niveisDe(id).includes(n.id))
            ? `Nenhuma matéria do nível ${n.label} marcada em “Matérias deste ano”.`
            : `O nível ${n.label} não é recomendado para ${faixa.label}. Escolha outra faixa ou outro nível.`)))));
}

const secao = (titulo, ic, ...corpo) => h('section', { class: 'panel stack plano-secao' },
  h('h2', { class: 'plano-h2' }, icon(ic), titulo), ...corpo);
const lista = itens => h('ul', { class: 't-bullets' }, itens.map(x => h('li', {}, h('span', {}, rich(x)))));
const tabela = (head, rows) => h('div', { class: 'table-scroll' }, h('table', { class: 'table' },
  h('thead', {}, h('tr', {}, head.map(c => h('th', {}, c)))),
  h('tbody', {}, rows.map(r => h('tr', {}, r.map(c => h('td', {}, rich(c))))))));

export function planoView({ aula: id, faixa: faixaId, min }) {
  const p = montarPlano(id, faixaId, min);
  if (!p) return null;
  // com adolescentes, a frase da aula é uma ideia-chave, não um bordão para repetir
  const rotuloFrase = p.faixa.adulto ? 'Ideia-chave' : 'Diga';
  // inclui a faixa atual mesmo quando a aula foi trazida de outro ano (Matérias deste ano)
  const faixas = [...FAIXAS_PLANO, ...MISTAS].filter(x => x.aulas.includes(id) || x.id === p.faixa.id);
  const trocar = (fx, m) => go(`planos/${id}/${fx}/${m}`);
  const selFaixa = h('select', { onchange: e => trocar(e.target.value, p.min) },
    faixas.map(x => h('option', { value: x.id, selected: x.id === p.faixa.id }, x.mista ? `Turma mista · ${x.idade}` : `${x.label} (${x.idade})`)));
  const selMin = h('select', { onchange: e => trocar(p.faixa.id, e.target.value) },
    DURACOES.map(m => h('option', { value: m, selected: m === p.min }, `${m} minutos`)));

  return h('article', { class: 'wrap enter stack plano' },
    h('a', { class: 'back no-print', href: '#/planos' }, icon('back'), 'Planos de aula'),
    h('header', { class: 'page-header' }, h('div', {},
      h('p', { class: 'learn-eyebrow' }, `Plano de aula · ${p.nivel.label}`),
      h('h1', {}, p.titulo),
      h('p', {}, `${p.faixa.mista ? `Turma mista · ${p.faixa.idade}` : p.faixa.label}, ${p.min} minutos. Baseado na apostila “Aprendendo a jogar Xadrez – Básico para professores”.`))),
    h('section', { class: 'panel no-print plano-opcoes' },
      h('label', { class: 'field field-inline' }, 'Faixa etária', selFaixa),
      h('label', { class: 'field field-inline' }, 'Duração', selMin),
      h('div', { class: 'cluster plano-acoes' },
        h('a', { class: 'btn plain small', href: `#/aulas/${id}/projetar` }, icon('screen'), 'Projetar a aula'),
        h('a', { class: 'btn plain small', href: `#/aulas/${id}/apoio` }, icon('book'), 'Material de apoio'),
        h('button', { class: 'btn small', type: 'button', onclick: () => window.print() }, icon('print'), 'Imprimir'))),

    h('dl', { class: 'plano-info' },
      h('div', {}, h('dt', {}, 'Tema'), h('dd', {}, p.tema), p.assunto && h('small', {}, p.assunto)),
      h('div', {}, h('dt', {}, 'Faixa etária'), h('dd', {}, p.faixa.label), h('small', {}, p.faixa.mista ? `Idades diferentes · ${p.faixa.idade}` : p.faixa.idade)),
      h('div', {}, h('dt', {}, 'Duração'), h('dd', {}, `${p.min} minutos`), h('small', {}, `${p.fases.length} etapas`)),
      h('div', {}, h('dt', {}, 'Nível'), h('dd', {}, p.nivel.label), h('small', {}, p.nivel.resumo))),

    secao('Objetivos de aprendizagem', 'target', h('p', {}, 'Ao final da aula, o aluno deve:'), lista(p.objetivos.map(o => `${o}.`))),
    secao('Materiais', 'board',
      h('h3', {}, 'Na mesa'),
      lista(p.materiais.mesa.map(m => `${m}.`)),
      h('p', {}, 'Todas as aulas são dadas à mesa, com tabuleiro e peças. Ninguém precisa sentar no chão: jogar sentado à mesa já treina a turma para torneios e campeonatos.'),
      p.materiais.apoio.length > 0 && [h('h3', {}, 'Apoio (opcional)'), lista(p.materiais.apoio.map(m => `${m}.`))],
      h('div', { class: 'callout tip' }, h('strong', {}, 'Dica: materiais didáticos'),
        h('p', {}, 'Nenhum material extra é obrigatório. Eles são um auxílio, caso você queira usar: fichas, exercícios e atividades prontas para imprimir.'),
        p.materiais.didaticos.length > 0 && h('p', {}, 'Para esta aula: ', ...p.materiais.didaticos.flatMap((m, i) => [i ? ', ' : '', h('a', { href: m.href }, m.nome)]), '.'),
        h('p', {}, h('a', { href: '#/materiais' }, 'Ver todos os materiais didáticos')))),

    secao('Dinâmica da aula', 'users',
      h('p', {}, 'Os alunos não usam apostila impressa: a aula é explicação visual no quadro ou no projetor, um breve tira-dúvidas e prática imediata no tabuleiro, sempre com as 6 frases da Conduta do jogador antes das partidas.'),
      h('ol', { class: 'plano-roteiro' }, [
        ['Preparação', 'os alunos montam o tabuleiro só com as peças da aula.'],
        ['Chamada', 'registro de presença, quando houver.'],
        ['Explicação', 'o conteúdo do dia, projetado.'],
        ['Tira-dúvidas', 'breve, antes dos jogos.'],
        ['Prática', 'as 6 frases e as partidas em dupla.'],
        ['Organização', 'os alunos guardam o material.'],
        ['Revisão final', 'perguntas simples e rápidas.'],
      ].map(([t, x]) => h('li', {}, h('strong', {}, `${t}: `), x))),
      h('ul', { class: 't-bullets' }, [
        '**Ajuda e xeque-mate:** o aluno levanta a mão e espera no lugar. Se o rei ainda tiver saída, diga só que o jogo não acabou e deixe que descubram; se o mate for real, confirme e peça nova partida, invertendo as cores.',
        '**Duplas:** duas partidas seguidas, uma de cada cor, e depois troca de dupla. Em turma pequena, mantenha os pares e alterne as cores.',
        '**Número ímpar:** jogue você com o aluno sem dupla. Perder para um aluno é sinal de que ele está evoluindo.',
        '**Turmas seguidas no mesmo dia:** a primeira turma monta os tabuleiros, as seguintes só arrumam a posição inicial, e a última guarda todo o material.',
      ].map(x => h('li', {}, h('span', {}, rich(x))))),
      h('p', { class: 'no-print' }, h('a', { href: '#/apostila/metodologia' }, 'Ler a metodologia completa na apostila'))),

    secao('Desenvolvimento da aula', 'flag',
      h('p', { class: 'callout plain' }, h('strong', {}, `Com ${p.faixa.label}: `), p.faixa.estilo),
      h('ol', { class: 'plano-fases' }, p.fases.map(f => h('li', {},
        h('span', { class: 'plano-min' }, `${f.de}–${f.ate} min`),
        h('div', { class: 'stack sm' },
          h('h3', {}, f.phase, h('small', {}, ` · ${f.min} min`), f.opcional && h('span', { class: 'tag on plano-opcional' }, 'Opcional')),
          f.aviso && h('p', { class: 'callout tip plano-aviso' }, h('strong', {}, 'Etapa opcional'), h('span', {}, f.aviso)),
          f.antes && h('p', { class: 'plano-dinamica' }, rich(f.antes)),
          h('p', {}, rich(f.text ?? '')),
          f.roteiro?.length > 0 && h('div', { class: 'stack sm' },
            h('h4', { class: 'plano-sub' }, 'O que dizer em cada tela'),
            h('ol', { class: 'plano-roteiro' }, f.roteiro.map(([t, x]) => h('li', {}, h('strong', {}, `${t}. `), rich(x))))),
          f.say && h('p', { class: 'plano-diga' }, icon('chat'), h('span', {}, `${rotuloFrase}: `, h('strong', {}, `“${f.say}”`))),
          f.depois && h('p', { class: 'plano-dinamica' }, rich(f.depois)),
          f.fecho && h('div', { class: 'stack sm' },
            f.fecho.pergunta && h('p', {}, h('strong', {}, 'Pergunta final: '), `“${f.fecho.pergunta[0]}” `, h('span', { class: 'plano-resp' }, `(Resposta: ${f.fecho.pergunta[1].replace(/[.]$/, '')}.)`)),
            f.fecho.frase && h('p', { class: 'plano-diga' }, icon('chat'), h('span', {}, p.faixa.adulto ? 'Ideia-chave para registrar: ' : 'A turma repete junto: ', h('strong', {}, `“${f.fecho.frase}”`)))),
          f.gabarito?.length > 0 && h('details', { class: 'plano-gabarito', open: true }, h('summary', {}, 'Gabarito da ficha'),
            h('ol', {}, f.gabarito.map(([q, k]) => h('li', {}, `${q} `, h('strong', {}, k || 'Resposta pessoal do aluno.'))))),
          f.ask?.length > 0 && f.phase !== 'Perguntas para a turma' && lista(f.ask.map(([q, a]) => (/^Recolha/.test(a) ? `Pergunte: “${q}” ${a}.` : `Pergunte: “${q}” (Resposta: ${a}.)`))),
          f.adapta?.length > 0 && h('div', { class: 'callout tip' }, ...f.adapta.flatMap(([rotulo, textos]) => [h('strong', {}, `Adaptação para ${rotulo}`), ...textos.map(t => h('p', {}, t))])))))),
      h('div', { class: 'callout danger' }, h('strong', {}, 'Dificuldades prováveis'),
        h('ul', { class: 't-bullets' }, p.erros.map(([e, o]) => h('li', {}, h('span', {}, h('strong', {}, `${e}: `), o)))))),

    secao('Atividade prática', 'users',
      h('h3', {}, 'Em dupla, no tabuleiro'), h('p', {}, rich(p.pratica.texto)),
      p.pratica.jogo && [h('h3', {}, `Brincadeira: ${p.pratica.jogo[0].replace(/[.]$/, '')}`), h('p', {}, rich(p.pratica.jogo[1]))],
      p.pratica.ajustes.length > 0 && h('div', { class: 'callout ok' }, p.pratica.ajustes.map(([t, x]) => h('p', {}, h('strong', {}, `${t}: `), x)))),

    secao('Avaliação', 'check',
      h('h3', {}, 'Observe se o aluno consegue'),
      h('ul', { class: 'check-list' }, p.avaliacao.criterios.map(c => h('li', {}, icon('check'), h('span', {}, c)))),
      h('h3', {}, 'Perguntas para a turma'),
      tabela(['Pergunta', 'Resposta esperada'], p.avaliacao.perguntas),
      h('h3', {}, { observacao: 'Registro', tarefa: 'Ficha para a próxima aula ou para casa', aula: 'Ficha individual' }[p.avaliacao.ficha.modo], p.avaliacao.ficha.modo !== 'observacao' && h('span', { class: 'tag on plano-opcional' }, 'Opcional')),
      h('p', {}, p.avaliacao.ficha.texto),
      p.avaliacao.ficha.itens && tabela(['Questão da ficha', 'Gabarito'], p.avaliacao.ficha.itens.map(([q, k]) => [q, k || 'Resposta pessoal do aluno.'])),
      p.avaliacao.ficha.modo === 'observacao' && h('p', {}, h('a', { href: '#/materiais/ficha-observacao' }, 'Abrir a ficha de observação para imprimir'))),

    secao('Sugestões para continuidade', 'next',
      h('ul', { class: 't-bullets' }, p.continuidade.map(c => h('li', {}, h('span', {}, c.href ? h('a', { href: c.href }, c.texto) : c.texto))))),

    p.frase && h('p', { class: 'callout ok plano-frases' }, h('strong', {}, p.faixa.adulto ? 'Ideia-chave da aula: ' : 'Frase para a turma repetir: '), `“${p.frase}”`),
    rodapeFolha('plano-marca'));
}
