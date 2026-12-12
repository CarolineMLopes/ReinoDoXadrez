# Design System — Reino do Xadrez

Base visual única do site. **Toda página nova (ou restilizada) é montada com estas peças.**
Catálogo vivo: abra `#/design` no site (não aparece no menu). Tem Marca, Paleta da identidade, Tipografia, Ícones, Padrões visuais e todos os componentes.

## Identidade visual

Plataforma para professores: verde-escuro + dourado + branco.

| Cor | Valor | Uso |
|---|---|---|
| Verde escuro principal | `#063D28` (`--green-900`, `--color-primary`) | Menu lateral, faixa de título dos painéis, cabeçalho de tabela, botão secundário |
| Verde secundário | `#0B5135` (`--green-700`) | Degradês, variações |
| Verde de destaque | `#126341` (`--green-500`, `--color-accent`) | Foco de campo, seleção, links |
| Dourado principal | `#E5AD32` (`--gold-500`, `--color-action`) | Botão principal, item ativo do menu, detalhes |
| Dourado claro | `#F5D477` (`--gold-300`) | Degradê do item ativo, títulos sobre o verde |
| Branco | `#FFFFFF` | Cartões, painéis, campos |
| Fundo geral | `#F8F8F5` (`--color-bg`) | Fundo das páginas |
| Cinza claro | `#EAEAE5` (`--color-line`) | Bordas e divisórias |
| Texto principal | `#17251E` (`--color-ink`) | |
| Texto secundário | `#68736C` (`--color-ink-soft`) | |

Tipografia: **Lora** nos títulos (`--font-title`) e **Inter** no texto, botões, campos e menus (`--font-text` / `--font-ui`), carregadas do Google Fonts no `index.html`, com Georgia e Segoe UI como reserva.

Estrutura: **barra superior verde fixa** (`--topbar-h` 84px, `js/views/header.js` + `css/layout.css`), igual em todas as páginas: marca à esquerda, itens do menu no meio (ícone em cima do texto; o atual em dourado com texto verde) e, à direita, Feedback (balão; no celular fica no menu da conta), Ajustes e a conta (avatar com a inicial, nome e função, abre o menu do perfil).
- **Notebook (≤ 1280px)**: some o nome ao lado do avatar; itens um pouco mais estreitos.
- **Tablet (≤ 1060px)**: menu compacto, marca só com o ícone.
- **Celular (≤ 760px)**: botão “Menu” (três linhas) abre um painel suspenso abaixo da barra; fecha ao escolher um item, com Esc ou tocando fora. No fim do painel, `.nav-extra` repete “Feedback e problemas” e “Ajustes”.
- O conteúdo ocupa a largura toda (`.wrap` até 1280px); as âncoras da Apostila param abaixo da barra (`scroll-margin-top`).
- **Rodapé** (`js/views/rodape.js`, `#rodape`): marca e descrição, Navegação, Recursos e Contato (só o botão Feedback; sem e-mail ou telefone), e a linha final com o ano. Some na projeção e na impressão.
- **Página inicial pública** (`js/views/inicio.js` + `css/inicio.css`), direção de arte **"Sala de projeção"** (escolhida em 11/12/2026): o topo é um **palco** verde-profundo com a luz dourada do projetor e uma aula de verdade projetada (aula 2, o peão, que anda duas casas uma vez); as seções do meio são claras (proposta com números e trilha Prepare → Ensine → Pratique → Avalie, os dois públicos — um cartão no palco e outro no papel —, benefícios em lista editorial, três passos ligados por um filete, planos e tabela comparativa); a chamada final volta ao palco. Depois de entrar, a página inicial continua sendo Aulas. A tela de Entrar tem “Voltar ao início”.

Marca: ícone `assets/icone.svg` (peão dourado sobre verde) + “Reino do Xadrez” em Lora dourado. Ícones: traço simples 24×24 de `js/core/dom.js` (`icon('nome')`; lista completa no catálogo). Padrões visuais: faixa verde com filete dourado, tabuleiro discreto ao fundo do destaque, ícones em círculo verde com borda dourada, cantos arredondados e sombras leves.

## Arquivos

| Arquivo | O que tem |
|---|---|
| `css/tokens.css` | Todos os valores: cores, tipografia, espaço, raios, bordas, sombras, tamanhos, movimento. |
| `css/base.css` | Elementos HTML puros (corpo, títulos, foco do teclado, ícones). |
| `css/components.css` | Botões, campos, janela, aviso rápido, barra de progresso. |
| `css/ds.css` | Componentes de montagem de página (layout, painéis, números, cartões de marcar, avisos, tabela…). |
| `css/layout.css`, `teacher.css`, … | Estilos próprios de cada tela. **Só o que não existe no design system.** |

Ordem de carga (index.html): tokens → base → layout → components → ds → telas.

## Regras

1. **Só tokens.** Nada de cor, tamanho ou raio escrito à mão no CSS novo: use `var(--color-…)`, `var(--sp-…)`, `var(--radius-…)`, `var(--fs-…)`.
2. **Cor por função, não por nome.** `--color-accent` (seleção), não `--petrol-500`. A paleta bruta (`--petrol-*`, `--coral-*`…) existe só para montar os tokens.
3. **Botões**: principal `.btn` (dourado, texto verde; uma por tela) · secundário `.btn.petrol` (verde, texto branco) · alternativo `.btn.plain` (branco, borda e texto verdes) · sobre fundo verde `.btn.plain.on-dark`. Carregando: `aria-busy="true"`. Em barras: `.btn.plain.small` ou `.tool`.
3b. **Painel com título**: um `.panel` que começa com `.section-head` ganha a faixa verde-escura com filete dourado — é o “cabeçalho de cartão” da identidade.
4. **Espaços de 4 em 4 px**: `--sp-1` (4) … `--sp-9` (56).
5. **Toque**: nada clicável abaixo de 44px (`--tap`).
6. **Celular primeiro**: grades com `.grid-auto` (`--min`), `.btn-grid` e `.stats.five` já se ajustam sozinhas.
7. **Textos de aviso da Apostila**: caixas amarelas só "Atenção:" ou "Dica:".
8. Nomes antigos (`--bg`, `--surface`, `--ink`, `--line`, `--radius`, `--text`) continuam funcionando, mas **não use em CSS novo**.

## Tokens

- **Cores de função**: `--color-bg`, `--color-surface`, `--color-surface-alt`, `--color-ink`, `--color-ink-soft`, `--color-ink-inverse`, `--color-line`, `--color-line-strong`, `--color-primary`, `--color-primary-strong`, `--color-accent`, `--color-accent-soft`, `--color-action`, `--color-action-strong`, `--color-highlight`, `--color-focus`, `--color-success(-ink/-soft)`, `--color-warning(-ink/-soft)`, `--color-danger(-ink/-soft)`, `--color-info-ink`, `--color-info-soft`, `--color-overlay`.
- **Tipografia**: `--font-title` (Lora, títulos), `--font-text` / `--font-ui` (Inter, texto e interface); tamanhos `--fs-xs` .85 · `--fs-sm` .95 · `--fs-md` 1.05 · `--fs-lg` 1.15 · `--fs-xl` 1.4 · `--fs-2xl` (h2) · `--fs-3xl` (h1) · `--fs-num` 1.6; pesos `--fw-regular/semibold/bold`.
- **Espaço**: `--sp-1` a `--sp-9` (4, 8, 12, 16, 20, 24, 32, 40, 56 px).
- **Raios**: `--radius-xs` 6 · `--radius-sm` 10 (campos, botões) · `--radius-md` 16 (painéis, cartões) · `--radius-lg` 22 (destaque, janelas) · `--radius-pill`.
- **Bordas e sombras**: `--bw` 1px, `--border`, `--shadow-sm` (cartões), `--shadow-md` (ao passar o mouse); `--topbar-h` 84px (barra superior; 68px no celular).
- **Tamanhos**: `--tap` 44px, `--control-h` 52px, `--content-max` 1120px.
- **Movimento e camadas**: `--ease`, `--dur-fast`, `--dur`, `--z-nav`, `--z-float`, `--z-toast`.

## Componentes

| Classe | Uso |
|---|---|
| `.stack` (`.sm`, `.lg`) | Empilha blocos com espaço uniforme. Use no `.wrap` da página. |
| `.cluster` (`.end`, `.between`) | Linha de itens que quebra no celular. |
| `.grid-auto` + `--min` | Grade que se ajusta à largura. |
| `.page-header` | Título da página + dados à esquerda, ação (ex.: Editar) à direita. |
| `.section-head` | Título de painel + frase de apoio. |
| `.panel` (`.accent`, `.alt`) / `.card` | Bloco branco com borda. Painel = seção da página; cartão = item. |
| `.card.card-link` + `.card-foot` + `.card-go` | Cartão que abre outra tela (ex.: cada turma). |
| `.meter` + `.bar` | Rótulo + barra de progresso (ex.: aulas dadas). |
| `.meter.inline` + `.bar.ok/.warn/.danger` | Aproveitamento numa célula de tabela: verde ≥ 70%, amarelo 50–69%, vermelho < 50%. |
| `.grid-auto.fit` | Como `.grid-auto`, mas os itens esticam para ocupar a linha. |
| `.field.field-inline` | Campo compacto no cabeçalho da página (ex.: Ver resultados de). |
| `.panel-foot` | Rodapé do painel: campos + botão principal à direita. |
| `.stats` / `.stats.five` + `.stat` | Quadros de números. |
| `.btn-grid` (`--cols`) | Botões do mesmo tamanho (4 por linha; 2 no celular). |
| `.toolbar` + `.toolbar-count` | Botões pequenos + contagem. |
| `.check-card` dentro de `.grid-auto.check-grid` | Cartão de marcar (aulas dadas). Fica verde-azulado quando marcado. |
| `.choice` | Escolha compacta (temas, filtros). |
| `.segmented` | Alternância entre 2–4 opções (`aria-pressed` / `aria-selected`). |
| `.tag` (`.on`) / `.badge` (`.ok`, `.warn`, `.off`) | Etiquetas e situação. |
| `.callout` (`.tip`, `.ok`, `.danger`, `.plain`) | Avisos dentro da página. |
| `.table-scroll` + `.table` | Tabelas com rolagem lateral no celular. |
| `.link-btn` (`.danger`) | Ação discreta; `.danger` para apagar. |
| `.muted`, `.small`, `.num` | Texto de apoio, menor, números alinhados. |
| `.spinner` | Carregando. |
| `.pick-group` + `.pick` | Filtro em botões grandes (série/ano) com título e linha de apoio (`aria-pressed`). |
| `.group-title` (`--accent`) | Título de grupo dentro de um painel (módulo, peça, seção do sumário). |
| `.list` + `.list-row` (`.dim`) + `.list-main` + `.list-acts` | Lista em linhas: texto à esquerda, ações à direita (vira coluna abaixo de 900px). `.dim` apaga o que não é recomendado. |
| `.hero` + `.hero-text` + `.hero-pieces` | Destaque de boas-vindas da página inicial (verde com tabuleiro discreto e peças douradas). Só dados reais. |
| `.stat.stat-icon` + `.stat-ic` | Número com ícone redondo verde e peça (ex.: aulas por nível). |
| Tabela `.table` | Cabeçalho verde-escuro com texto branco e filete dourado; linhas alternadas. |
| `dialog` | Branco, cantos arredondados, título verde com linha dourada. |
| `.card-row` + `.card-icon` | Cartão em linha com ícone à esquerda (ex.: aulas em Perguntas). |
| `.btn-grid.five` | Cinco botões iguais (ferramentas da turma): 5 por linha; 3 + 2 abaixo de 1000px; 2 por linha no celular, o último na linha toda. |
| `.names-grid` (`.notas-grid`) | Lista de campos numerados lado a lado (nomes dos alunos, notas da prova). |
| `.participants` | Caixa cinza dentro de um painel para escolher participantes (cartões `.choice`) e adicionar um nome. |

### Bibliotecas de lições: Aprenda a Jogar e Aprenda a Ensinar

As duas usam a mesma tela, `criarBiblioteca(cfg)` em `js/views/biblioteca.js` (índice + lição). Cada uma só passa a sua configuração: rota, nome, chave do progresso, hero, os 4 passos e o conteúdo.

- **Aprenda a Jogar** (`#/aprenda`, `js/views/aprenda.js`, conteúdo em `js/content/aprenda/`): 15 lições para quem nunca jogou.
- **Aprenda a Ensinar** (`#/ensinar`, `js/views/ensinar.js`, conteúdo em `js/content/ensinar/`): 15 lições para quem sabe jogar e vai ensinar. Os quizzes aparecem como “Situações de sala”, e as alternativas certas são espalhadas entre A–D em `index.js`.

| Classe | Uso |
|---|---|
| `.learn-grid` (`--cols`) + `.learn-card` (`.done`) + `.learn-num` | Cartões das lições no índice: número (vira ✓ quando concluída), resumo e barra de progresso. 3 por linha (todas lado a lado quando a parte tem 2 ou 4), 2 no tablet, 1 no celular. |
| `.learn-how` | Os 4 passos da biblioteca (ex.: Leia, Experimente, Pratique, Desafie-se) usando `.flow`. |
| `.learn-say` (`.callout.ok` / `.callout.danger`) | “Diga assim” (frases prontas para a turma, verde) e “Evite” (vermelho): título com ícone e lista. |
| `.wrap.learn` + `.learn-head` + `.learn-meter` | Página da lição (até 1088px): sobretítulo, título, resumo e progresso. |
| `.learn-goals` + `.learn-toc` | Painel “Nesta lição”: objetivos (`.check-list`) e atalhos para as seções. |
| `.learn-sec` + `.learn-body` | Cada seção é um `.panel` com faixa verde; texto limitado a 75 caracteres por linha. |
| `.learn-fig` / `.learn-examples` + `.learn-example` | Diagrama com legenda ao lado / exemplos ilustrados lado a lado. |
| `.practice` + `.practice-head` + `.practice-body` + `.practice-msg` + `.practice-acts` | Bloco de prática (borda dourada): tabuleiro à esquerda, instrução, aviso (`.callout` ok/danger/tip) e botões à direita. No celular: instrução, tabuleiro, aviso e botões, nessa ordem. |
| `.quiz` + `.quiz-q` + `.quiz-op` (`.right`, `.wrong`) + `.quiz-msg` | Exercícios de fixação: alternativas A–D; errou, a opção fica vermelha e dá para tentar outra; acertou, aparece a explicação. |
| `.learn-pager` | Lição anterior / próxima. |

Tipos de bloco das lições (`js/content/aprenda/blocos.js`): leitura (`p`, `ul`, `ol`, `nota`, `tabela`, `dia`, `exemplos`, `fala`, `evite`) e prática (`experimente`, `casas`, `achar`, `rota`, `desafio`, `quiz`; o quiz aceita `tipo` para trocar o sobretítulo). O progresso fica no navegador (`localStorage`, uma chave por conta e por biblioteca: `aprenda-v1:` e `ensinar-v1:`).

Menu com 9 itens (Aulas, Planos, Aprenda, Ensine, Materiais, Perguntas, Atividades, Xeque-mate, Tabuleiro; a página da Apostila saiu do site; o botão Material de cada aula abre o material de apoio): até 900px cada item tem a largura do próprio rótulo, para “Xeque-mate” não ser cortado. Conferido de 1366px a 762px.

### Planos de aula (`#/planos`)

Gerados por `js/planos/montar.js` a partir do plano de 50 minutos de cada aula (fiel à apostila): a duração (30, 40 ou 50 min) redistribui os minutos das etapas (na de 30, a ficha sai da aula e vai para a próxima ou para casa); a faixa etária (Educação Infantil, 1º ao 5º ano, 6º ao 9º ano, Ensino Médio) escolhe as aulas recomendadas, o texto de adaptação (`faixas.js`), os materiais e a avaliação (na Educação Infantil não há ficha: brincadeira e observação). Nível: Iniciante = aulas 1 a 9; Intermediário = aulas 10 a 18 e o Complementar para Iniciantes; Avançado = táticas, aberturas e relógio. Os filtros ficam salvos nos ajustes do navegador (`planoMin`, `planoFaixa`, `planoNivel`). O plano pode ser impresso.

| Classe | Uso |
|---|---|
| `.plano-filtros` (com `.pick-group`/`.pick`) | Filtros de duração, faixa e nível na lista de planos. |
| `.plano-opcoes` | Troca de faixa e duração no plano, com Projetar, Material de apoio e Imprimir. |
| `.plano-info` | Quatro cartões: tema, faixa etária, duração e nível (2 por linha no tablet). |
| `.plano-secao` + `.plano-h2` | Cada parte do plano: objetivos, materiais, desenvolvimento, atividade prática, avaliação e continuidade. |
| `.plano-fases` + `.plano-min` + `.plano-diga` | Etapas da aula com o intervalo de minutos, o texto, a frase para dizer e a adaptação da faixa (`.callout.tip`). |

### Materiais didáticos (`#/materiais`, folhas para imprimir)

Os materiais são gerados por código em `js/materiais/`: `papel.js` (folha A4, cabeçalho com Nome/Turma/Data, questões, gabarito e os cálculos: casas, mates em 1, caminhos, material), `apostilas.js` (feitas a partir das lições do Aprenda a Jogar), `jogos.js` (colorir, caça-palavras, cruzadas), `exercicios.js`, `avaliacoes.js`, `impressao.js` e `index.js` (categorias). As respostas dos gabaritos são calculadas pelas regras do jogo, não digitadas.

| Classe | Uso |
|---|---|
| `.mat-grid` + `.mat-card` | Cartões da biblioteca: 3 por linha, 2 no tablet, 1 no celular; selos de público e “Com gabarito”. |
| `.mat-opcoes` | Painel acima das folhas: “Incluir o gabarito”, nomes (certificado), contagem de folhas e botão Imprimir. |
| `.mat-doc` + `.mat-sheet` (`[data-tipo=aluno/gabarito/professor]`, `.paisagem`) | As folhas: na tela parecem papel A4; na impressão, uma folha por página. `.mat-doc.sem-gabarito` esconde o gabarito. |
| `.mat-sheet-head`, `.mat-title`, `.mat-sub`, `.mat-body`, `.mat-foot` | Cabeçalho com a marca e os campos do aluno, título, instrução, corpo e rodapé “© 2026 CML Produções”. |
| `.mat-qs` (`.cols-2`) + `.mat-q` + `.mat-op` + `.mat-box` + `.mat-linhas` | Questões numeradas, alternativas, caixinhas para marcar e linhas para escrever. |
| `.mat-caca`, `.mat-banco`, `.mat-cruz`, `.mat-pistas`, `.mat-pecas`, `.mat-recorte`, `.mat-cartaz`, `.mat-cert`, `.mat-ficha` | Atividades específicas: caça-palavras, cruzadas, peças para colorir/recortar, cartazes, certificado, ficha de observação. |

Impressão: só as rotas com `{ print: true }` (Planos de aula, Materiais, folha de anotação e provas) podem ser impressas; as outras telas continuam bloqueadas. No celular a folha encolhe para caber na tela, mas sai em A4 na impressão.

### Telas de dentro e tela de entrar ("Sala de projeção")

`css/sala.css` (carregado por último) leva a mesma direção da página inicial para todas as telas de dentro, sem mudar o HTML delas: barra do topo e destaques (`.hero`) no palco escuro com a luz do projetor; título das telas (`.page-header h1`) maior e com o filete dourado; faixa de título dos painéis no palco; cartões-link com filete dourado no topo ao passar o mouse ou focar. A tela de projetar não muda, para continuar legível no projetor.

Aulas (página inicial depois de entrar, `js/views/teacher.js`): palco com as boas-vindas e "Continue de onde parou" (a próxima aula de até 3 turmas, só no plano com Turmas); barra fixa `.aulas-barra` com a série (`.aulas-serie`, guarda a escolha em `store.settings.rec`) e os atalhos dos níveis; cada nível tem cabeçalho editorial com o total de aulas, e as aulas são `.aula-card` (número grande, título, objetivos em até 3 linhas, séries recomendadas, Projetar e Material). Com uma série escolhida, as recomendadas ganham contorno dourado e as outras ficam claras.

Cartões de entrada (`.area-card`): numerados por contador CSS, ícone no palco, seta que avança; com 6 ou 9 cartões, 3 por linha no computador. Lista completa dos problemas encontrados e corrigidos: `AUDITORIA-VISUAL.md`.

Movimento (`css/movimento.css`): cada animação explica algo e dura até 0,6 s.
- **Slides:** o texto entra pelo lado para onde a aula andou (`.stage[data-dir="next|prev"]`, posto em `present.js`), em camadas (etapa → explicação → opções); o tabuleiro só aparece no lugar, sem deslizar, para a turma ler de longe.
- **Perguntas:** alternativas entram em sequência; acerto (`.option.good`) "respira" com um anel verde; erro balança; o retorno do rodapé sobe (`.feedback.novo`).
- **CTA:** depois do acerto, o botão Avançar pulsa em dourado 2 vezes (`.btn.convida`).
- **Tabuleiro:** peça desliza com freio no fim; a capturada encolhe; as marcas das casas acendem; as setas são desenhadas da origem ao destino.
- Com "reduzir movimento" no aparelho, nada disso roda (`animations.css`).

Aulas (início logado): uma grade só por nível, 3 colunas iguais no computador e no tablet (9, 9 e 12 cartões fecham linhas cheias), 1 coluna no celular; todos os cartões do nível têm a mesma altura. A cor acompanha o nível: Iniciantes verde (`.nivel-em1`), Intermediários verde-escuro do palco (`.nivel-em2`), Complementares dourado (`.nivel-comp`), na borda de cima do cartão, no número e no total. O assunto (O tabuleiro, As peças… ou Iniciantes/Intermediários) vai num selo dentro do cartão.

Tela cheia do tabuleiro (`js/components/tela-cheia.js`): botão "Tela cheia" colado no tabuleiro (ponta direita da barra logo abaixo dele, estilo `tool`) no Tabuleiro livre, Jogar contra o computador, Aberturas e Xeque-mate (Pratique). Tela cheia limpa: só o tabuleiro, no centro, com os botões dele logo abaixo (navegação, Tentar de novo, Mostrar solução, Começar partida, peças fora do tabuleiro quando houver) e "Sair da tela cheia" no canto de cima; textos e mensagens ficam na página; Esc, "Sair da tela cheia" ou trocar de página fecham.

Leitura longa (Apostila e Material de apoio): a partir de 1180px o sumário (`.apo-sumario`) vira uma coluna fixa ao lado do texto, e `js/components/sumario-ativo.js` marca com `aria-current` o assunto que está na tela (os botões levam `data-alvo` com o id da seção). Abaixo disso o sumário continua em botões no topo.

A tela de entrar/criar conta (`js/views/entrar.js`, estilos em `css/teacher.css`, bloco "Acesso") tem duas metades: `.auth-palco` (marca, frase e três itens do que o site tem) e `.auth-lado` com o `.auth-card`. Até 860px o palco vira uma faixa curta só com a marca.

### Página inicial pública e rodapé

A página inicial usa as classes de `css/inicio.css` (abaixo). As classes antigas da tabela seguinte continuam no `ds.css` para o catálogo `#/design` e outras telas.

| Classe (`css/inicio.css`) | Uso |
|---|---|
| `.palco` + `.palco-luz` + `.palco-in` | Faixa escura (tokens `--stage-bg` e `--stage-glow`): o topo e a chamada final (`.palco-final`). Título com `--fs-display`; a parte em dourado vai num `<span>`. |
| `.palco-selo`, `.palco-lead`, `.palco-acoes`, `.palco-fatos` | Selo com o peão, texto de apoio, botões (principal dourado + `.btn.plain.on-dark`) e os números reais. |
| `.palco-cena` + `.palco-tela` + `.palco-tabuleiro` + `.palco-peao` | A tela projetada: entra inclinada e se endireita com a rolagem (só onde o navegador tem `animation-timeline`); no celular fica reta. |
| `.faixa` (`.faixa-papel` = fundo branco) | Seção clara com o espaço `--section-gap`. |
| `.proposta` + `.numeros` + `.trilha` | Texto à esquerda, números grandes à direita, os 4 passos embaixo. |
| `.publicos` + `.publico.escuro` / `.publico.claro` | Os dois públicos. |
| `.beneficios` + `.beneficios-lista` + `.beneficio-ic` | Benefícios em duas colunas, sem caixas; o título fica parado ao rolar (desktop). |
| `.passos` + `.passo` + `.passo-n` + `.passos-acao` | Como funciona, com as chamadas Começar grátis e Ver os planos. |
| `[data-revela]` | Bloco que sobe e aparece ao entrar na tela (uma vez). O JS só liga isso (`.revela-on`) se o movimento for permitido. |


| Classe | Uso |
|---|---|
| `.site-nav` | Barra da página pública (mesma `.topnav`), com links para as seções e Entrar/Criar conta; `.nav-cta` repete os botões no menu do celular. |
| `.hero.hero-lg` + `.hero-facts` (antigo) | Destaque maior com a linha de números reais (aulas, páginas da apostila, faixas de série). |
| `.landing-section` + `.section-intro` | Seção da página pública: sobretítulo + título centralizado com filete dourado. |
| `.stat-row` / `.flow` | Números da proposta e os 4 passos (Prepare, Ensine, Pratique, Avalie). |
| `.audience` + `.audience-card` (`.alt`) + `.audience-ic` + `.check-list` | Os dois públicos lado a lado (empilham no celular), com lista de vantagens. |
| `.feature-grid` + `.feature-card` + `.feature-ic` | Benefícios: 3 por linha, 2 no tablet, 1 no celular. |
| `.steps` + `.step` + `.step-n` | Passos numerados (Como funciona). |
| `.cta-band` | Faixa verde de chamada final com botões. |
| `.site-footer` + `.site-footer-in` + `.footer-brand` / `.footer-col` / `.footer-base` | Rodapé: 4 colunas, 2 no tablet, 1 no celular. |

## Exemplo (tela da turma, `js/views/atividades.js`)

```js
h('div', { class: 'wrap enter stack' },
  h('div', { class: 'page-header' }, h('div', {}, h('h1', {}, nome), h('p', {}, dados)), botaoEditar),
  h('div', { class: 'stats five' }, …),
  h('nav', { class: 'btn-grid' }, …),
  h('section', { class: 'panel' },
    h('div', { class: 'section-head' }, h('h2', {}, 'Aulas dadas'), h('p', {}, 'Marque…')),
    h('div', { class: 'toolbar' }, …),
    h('div', { class: 'grid-auto check-grid' }, …)));
```

## Situação

- Já no design system: todas as páginas do menu — Aulas, Planos de aula, Aprenda a Jogar, Aprenda a Ensinar, Materiais didáticos, Perguntas, Atividades (turmas, turma, Acompanhamento, Revisão, Provas, Lançar notas, Ficha de anotação), Xeque-mate, Tabuleiro (livre, contra o computador, aberturas), Apostila e Material de apoio.
- Entrar (entrar, criar conta, esqueci a senha, nova senha) e Administrador também já estão no design system. As classes antigas (`.page-head`, `.a-note`, `.a-badge`, `.auth-msg`) foram removidas.
- `.stack` e `.panel` usam `grid-template-columns: minmax(0, 1fr)`: uma tabela larga rola dentro de `.table-scroll` em vez de alargar a página.
- Mensagens de estado (Xeque-mate, computador) usam `.callout` e trocam o tom: info → padrão, acerto → `.ok`, erro → `.danger`, espera → `.spinner`.
- Caixas da apostila e do material de apoio: amarelo (`.callout.tip`) só para dicas e ajustes da aula; `.danger` para "Cuidados"/"Não ensine assim".
