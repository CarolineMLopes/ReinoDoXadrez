// Catálogo vivo do design system (#/design): tokens e componentes, como aparecem no site.
// Não aparece no menu; serve de referência para montar e revisar as páginas.
import { h, icon, ICONES } from '../core/dom.js';

// paleta oficial da identidade (a mesma de css/tokens.css)
const PALETA = [
  ['#063D28', 'Verde escuro principal', 'Barra, faixas, botão secundário'],
  ['#0B5135', 'Verde secundário', 'Degradês'],
  ['#126341', 'Verde de destaque', 'Seleção, foco, links'],
  ['#E5AD32', 'Dourado principal', 'Botão principal, item ativo'],
  ['#F5D477', 'Dourado claro', 'Títulos sobre o verde'],
  ['#FFFFFF', 'Branco', 'Cartões e campos'],
  ['#F8F8F5', 'Fundo geral', 'Fundo das páginas'],
  ['#EAEAE5', 'Cinza claro', 'Bordas'],
  ['#17251E', 'Texto principal', 'Títulos e texto'],
  ['#68736C', 'Texto secundário', 'Apoio e legendas'],
];

const CORES = [
  ['--color-bg', 'Fundo da página'], ['--color-surface', 'Cartões e painéis'], ['--color-surface-alt', 'Destaque dentro de painel'],
  ['--color-ink', 'Texto'], ['--color-ink-soft', 'Texto de apoio'], ['--color-line', 'Bordas'],
  ['--color-primary', 'Marca e cabeçalho'], ['--color-accent', 'Seleção'], ['--color-accent-soft', 'Seleção (fundo)'],
  ['--color-action', 'Botão principal'], ['--color-highlight', 'Realce'], ['--color-focus', 'Foco do teclado'],
  ['--color-success', 'Certo'], ['--color-warning', 'Atenção'], ['--color-danger', 'Erro / apagar'],
];
const TIPOS = [['--fs-3xl', 'Título da página (h1)'], ['--fs-2xl', 'Título de seção (h2)'], ['--fs-xl', 'Título de painel'], ['--fs-lg', 'Título de cartão (h3)'], ['--fs-md', 'Texto corrido'], ['--fs-sm', 'Notas e apoio'], ['--fs-xs', 'Etiquetas e contagens']];
const ESPACOS = ['--sp-1', '--sp-2', '--sp-3', '--sp-4', '--sp-5', '--sp-6', '--sp-7', '--sp-8', '--sp-9'];
const RAIOS = ['--radius-xs', '--radius-sm', '--radius-md', '--radius-lg', '--radius-pill'];

const valor = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const secao = (title, sub, ...body) => h('section', { class: 'panel' }, h('div', { class: 'section-head' }, h('h2', {}, title), sub && h('p', {}, sub)), ...body);
const code = t => h('code', { class: 'ds-code' }, t);

export function designView() {
  const demoCheck = (label, on, extra) => h('div', { class: 'check-card' },
    h('label', {}, h('input', { type: 'checkbox', checked: on }), h('span', {}, label)), extra);

  return h('div', { class: 'wrap enter stack lg ds-page' },
    h('div', { class: 'page-header' },
      h('div', {}, h('h1', {}, 'Design System'), h('p', {}, 'Tokens e componentes do Reino do Xadrez. Toda página nova deve ser montada com estas peças. Regras completas em DESIGN-SYSTEM.md.'))),

    secao('Marca', 'Símbolo: peão dourado sobre o quadrado verde com filete dourado (assets/icone.svg). Nome sempre em Lora, em dourado sobre o verde e em verde sobre o branco. Não deforme, não troque as cores e deixe um respiro em volta.',
      h('div', { class: 'ds-brand' },
        h('div', { class: 'dark' }, h('img', { src: 'assets/icone.svg', alt: '' }), h('span', {}, h('strong', {}, 'Reino do Xadrez'), h('br'), h('small', {}, 'para professores'))),
        h('div', {}, h('img', { src: 'assets/icone.svg', alt: '' }), h('strong', {}, 'Reino do Xadrez'))),
      h('p', { class: 'muted small' }, 'Frase de apresentação: “Ensine xadrez aula por aula”. Tom de voz: direto, acolhedor e prático, falando com o professor (você).')),

    secao('Paleta da identidade', 'As 10 cores da marca. Fora delas, só as cores de aviso (certo, atenção, erro).',
      h('div', { class: 'grid-auto', style: '--min: 160px' }, PALETA.map(([hex, nome, uso]) => h('div', { class: 'ds-swatch' },
        h('span', { style: `background: ${hex}` }), h('strong', {}, nome), code(hex), h('small', { class: 'muted' }, uso))))),

    secao('Cores', 'Use sempre o token de função (--color-*), nunca o código da cor.',
      h('div', { class: 'grid-auto', style: '--min: 190px' }, CORES.map(([n, d]) => h('div', { class: 'ds-swatch' },
        h('span', { style: `background: var(${n})` }), h('strong', {}, d), code(n), h('small', { class: 'muted' }, valor(n)))))),

    secao('Tipografia', 'Títulos em Lora (serifada, --font-title); texto, botões, campos e menus em Inter (--font-text).',
      h('div', { class: 'stack sm' }, TIPOS.map(([n, d]) => h('div', { class: 'ds-type' },
        h('span', { style: `font-size: var(${n}); font-family: ${n === '--fs-md' || n === '--fs-sm' || n === '--fs-xs' ? 'var(--font-text)' : 'var(--font-title)'}; font-weight: ${n === '--fs-md' || n === '--fs-sm' ? 400 : 700}` }, d), code(n))))),

    secao('Espaço e raios', 'Espaços em múltiplos de 4px. Raios: campo e cartão pequeno = sm; painel = md.',
      h('div', { class: 'stack sm' }, ESPACOS.map(n => h('div', { class: 'ds-space' }, h('span', { style: `width: var(${n})` }), code(n), h('small', { class: 'muted' }, valor(n))))),
      h('div', { class: 'cluster', style: '--gap: var(--sp-4)' }, RAIOS.map(n => h('div', { class: 'ds-radius', style: `border-radius: var(${n})` }, code(n))))),

    secao('Ícones', 'Traço de 2,2 px, pontas arredondadas, sem preenchimento, na cor do texto. Use icon(\'nome\') de js/core/dom.js; ao lado de um texto, o ícone não substitui a palavra.',
      h('div', { class: 'ds-icons' }, ICONES().map(n => h('div', {}, icon(n), code(n))))),

    secao('Padrões visuais', 'Detalhes que repetem a identidade em todo o site.',
      h('div', { class: 'grid-auto', style: '--min: 220px' },
        h('div', { class: 'stack sm' }, h('div', { class: 'ds-pattern', style: 'background: var(--color-primary) repeating-conic-gradient(rgb(245 212 119 / .18) 0 25%, transparent 0 50%) 0 0 / 32px 32px' }), h('strong', {}, 'Xadrez dourado'), h('small', { class: 'muted' }, 'Fundo de destaque, login e página inicial, sempre discreto.')),
        h('div', { class: 'stack sm' }, h('div', { class: 'ds-pattern', style: 'background: var(--color-primary); border-bottom: 5px solid var(--color-highlight)' }), h('strong', {}, 'Faixa verde com filete dourado'), h('small', { class: 'muted' }, 'Barra superior, cabeçalho de painel e de tabela, rodapé.')),
        h('div', { class: 'stack sm' }, h('div', { class: 'ds-pattern', style: 'display: grid; place-items: center; background: var(--color-surface)' }, h('span', { style: 'width: 64px; height: 4px; border-radius: 2px; background: var(--color-highlight)' })), h('strong', {}, 'Traço dourado sob o título'), h('small', { class: 'muted' }, 'Títulos de seção da página inicial e das janelas.')))),

    secao('Botões', 'Uma ação principal (dourada) por tela; secundária verde; alternativa branca. "small" em barras de ferramentas.',
      h('div', { class: 'cluster', style: '--gap: var(--sp-3)' },
        h('button', { class: 'btn', type: 'button' }, icon('target'), 'Principal'),
        h('button', { class: 'btn petrol', type: 'button' }, 'Secundário'),
        h('button', { class: 'btn plain', type: 'button' }, 'Alternativo'),
        h('button', { class: 'btn green', type: 'button' }, 'Confirmar'),
        h('button', { class: 'btn', type: 'button', disabled: true }, 'Desativado')),
      h('div', { class: 'toolbar' },
        h('button', { class: 'btn plain small', type: 'button' }, icon('check'), 'Selecionar tudo'),
        h('button', { class: 'btn plain small', type: 'button' }, icon('close'), 'Desmarcar tudo'),
        h('span', { class: 'toolbar-count' }, '3 de 9 marcadas')),
      h('div', { class: 'cluster' },
        h('button', { class: 'link-btn', type: 'button' }, 'Ação discreta'),
        h('button', { class: 'link-btn danger', type: 'button' }, icon('close'), 'Apagar')),
      h('nav', { class: 'btn-grid', 'aria-label': 'Exemplo de grade de botões' },
        ['Acompanhamento', 'Revisão', 'Folha', 'Provas'].map(t => h('a', { class: 'btn plain', href: '#/design' }, t)))),

    secao('Números', 'Quadros de resumo. "stats five" não deixa um quadro sozinho no celular.',
      h('div', { class: 'stats five' }, [['2', 'Atividades'], ['32', 'Acertos'], ['0', 'Erros'], ['100%', 'Aproveitamento'], ['Fácil', 'Nível alcançado']].map(([v, l]) => h('div', { class: 'stat' }, h('strong', {}, v), h('span', {}, l))))),

    secao('Cartão de link e medidor', 'Cartão que abre outra tela (ex.: cada turma), com barra de progresso.',
      h('div', { class: 'grid-auto', style: '--min: 280px' },
        h('a', { class: 'card card-link', href: '#/design' },
          h('div', { class: 'cluster between' }, h('h3', {}, '3º A'), h('span', { class: 'tag' }, 'Iniciantes')),
          h('p', { class: 'muted small' }, '3º ano · 20 alunos'),
          h('div', { class: 'meter' }, h('div', { class: 'cluster between small' }, h('span', {}, 'Aulas dadas'), h('strong', { class: 'num' }, '6 de 9')),
            h('div', { class: 'bar' }, h('i', { style: 'width: 67%' }))),
          h('div', { class: 'cluster between card-foot' }, h('span', { class: 'small' }, 'Aproveitamento ', h('strong', {}, '82%')), h('span', { class: 'card-go' }, 'Abrir', icon('next')))))),

    secao('Marcar e escolher', 'Cartão de marcar para listas de aulas; escolha compacta para temas e filtros.',
      h('div', { class: 'grid-auto check-grid' },
        demoCheck('Aula 1: O tabuleiro', true), demoCheck('Aula 2: Peão', true),
        demoCheck('Aula 3: Torre', false, h('button', { class: 'link-btn', type: 'button' }, 'Marcar até aqui'))),
      h('div', { class: 'grid-auto', style: '--min: 160px; --gap: 6px' },
        ['Casas e cores', 'Peão', 'Torre'].map((t, i) => h('label', { class: 'choice' }, h('input', { type: 'checkbox', checked: i < 2 }), h('span', {}, t)))),
      h('div', { class: 'segmented', role: 'group', 'aria-label': 'Exemplo de alternância' },
        h('button', { type: 'button', 'aria-pressed': 'true' }, 'Entrar'), h('button', { type: 'button', 'aria-pressed': 'false' }, 'Criar conta'))),

    secao('Campos', null,
      h('div', { class: 'panel-foot', style: 'border: 0; padding: 0' },
        h('label', { class: 'field' }, 'Nome da turma', h('input', { placeholder: 'Ex.: 3º A, manhã' })),
        h('label', { class: 'field' }, 'Tamanho', h('select', {}, h('option', {}, '8 exercícios'))),
        h('button', { class: 'btn', type: 'button' }, 'Criar'))),

    secao('Avisos e etiquetas', 'Na aba Apostila, as caixas amarelas são só "Atenção:" ou "Dica:".',
      h('div', { class: 'stack sm' },
        h('div', { class: 'callout' }, h('strong', {}, 'Informação'), h('p', {}, 'Texto de orientação ao professor.')),
        h('div', { class: 'callout tip' }, h('strong', {}, 'Dica:'), h('p', {}, 'Comece pelas coordenadas.')),
        h('div', { class: 'callout ok' }, h('p', {}, 'Turma salva.')),
        h('div', { class: 'callout danger' }, h('p', {}, 'Não foi possível salvar.'))),
      h('div', { class: 'cluster' },
        h('span', { class: 'tag' }, 'Recomendado'), h('span', { class: 'tag on' }, 'Selecionado'),
        h('span', { class: 'badge ok' }, 'Ativo'), h('span', { class: 'badge warn' }, 'Rever'), h('span', { class: 'badge off' }, 'Desativado'),
        h('span', { class: 'muted' }, h('span', { class: 'spinner' }), ' Carregando…'))),

    secao('Tabela', null,
      h('div', { class: 'table-scroll' }, h('table', { class: 'table' },
        h('thead', {}, h('tr', {}, ['Conteúdo', 'Respostas', 'Aproveitamento'].map(x => h('th', {}, x)))),
        h('tbody', {}, [['Peão', 12, '92%'], ['Torre', 8, '75%']].map(r => h('tr', {}, r.map(x => h('td', {}, x)))))))),

    secao('Planos', 'Página inicial: cartão de plano ("destaque" para o recomendado, com a etiqueta dourada), a tabela de comparação e a linha discreta abaixo dela (.plan-escola). O preço anual fica logo abaixo do mensal (.plan-anual), e o que só o plano tem vem com a etiqueta Exclusivo (.plan-exclusivos).',
      h('div', { class: 'plans' },
        h('article', { class: 'plan-card' }, h('h3', {}, 'Gratuito'), h('p', { class: 'plan-price' }, 'Valor em breve'), h('div', { class: 'plan-corpo' }, h('p', {}, 'Texto curto do plano.')), h('button', { class: 'btn petrol', type: 'button' }, 'Criar conta')),
        h('article', { class: 'plan-card destaque' }, h('span', { class: 'plan-tag' }, 'Mais completo'), h('h3', {}, 'Completo'), h('p', { class: 'plan-price' }, 'R$ 29,90', h('span', { class: 'plan-per' }, '/mês'), h('span', { class: 'plan-anual' }, h('span', { class: 'plan-anual-valor' }, 'ou R$ 299,00/ano'), h('span', { class: 'plan-economia' }, 'Leve 12 meses e pague 10'))), h('div', { class: 'plan-corpo' }, h('p', {}, 'Texto curto do plano.'), h('ul', { class: 'plan-exclusivos' }, h('li', {}, h('span', { class: 'plan-exclusivo' }, 'Exclusivo'), h('span', {}, 'Recurso que só este plano tem')))), h('button', { class: 'btn', type: 'button' }, 'Criar conta'))),
      h('div', { class: 'table-scroll' }, h('table', { class: 'plan-table' },
        h('thead', {}, h('tr', {}, h('th', {}, 'Recursos'), h('th', {}, 'Gratuito'), h('th', { class: 'destaque' }, 'Completo'))),
        h('tbody', {}, h('tr', {}, h('th', {}, 'Regras do xadrez'), h('td', {}, icon('check')), h('td', { class: 'destaque' }, icon('check'))),
          h('tr', {}, h('th', {}, 'Plano de aulas'), h('td', {}, h('span', { class: 'nao' }, '—')), h('td', { class: 'destaque' }, icon('check')))))),
      h('p', { class: 'plan-escola muted small' }, 'Precisa de acesso para uma escola ou projeto com vários alunos? ', h('a', { href: '#/design' }, 'Fale conosco'))));
}
