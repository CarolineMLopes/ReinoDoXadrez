# Auditoria visual e redesign — Reino do Xadrez (dezembro de 2026)

Direção de arte: **"Sala de projeção"** (aprovada). Palco verde-profundo com a luz dourada do projetor nos destaques, faixas e barra do topo; papel claro na leitura e nos formulários; Lora nos títulos e Inter no texto; filete dourado como assinatura.

Legenda: ☑ revisada e ajustada · ○ revisada, sem mudança necessária · ✗ não verificada (motivo ao lado)

## 1. Mapa do sistema

### Público (sem entrar) — `js/app.js`
| Tela | Arquivo | Situação |
|---|---|---|
| Página inicial pública (proposta, públicos, benefícios, passos, planos, tabela, chamada final) | `views/inicio.js` | ☑ |
| Entrar / Criar conta (com escolha de plano) / Esqueci a senha / Nova senha | `views/entrar.js` | ☑ |
| Configuração pendente, Carregando | `views/entrar.js` | ☑ |

### Área do professor — `js/area.js` (53 rotas)
| Grupo | Rotas | Arquivo |
|---|---|---|
| Aulas (página inicial logada) | `#/` | `views/teacher.js` |
| Material de apoio da aula | `aulas/:aula/apoio` | `views/apoio.js` |
| Projeção (slides) | `aulas/:aula/projetar`, `projetar/:year/:mod/:lesson` | `views/present.js` |
| Perguntas | `exercicios` | `views/exercises.js` |
| Apostila | `apostila`, `apostila/:secao` | `views/apostila.js` |
| Área do professor | `professor` | `views/professor.js` |
| Planos de aula | `planos`, `planos/:aula/:faixa/:min` (impressão) | `views/planos.js` |
| Aprenda a jogar / ensinar | `aprenda`, `aprenda/:licao`, `ensinar`, `ensinar/:licao` | `views/biblioteca.js`, `aprenda.js`, `ensinar.js` |
| Materiais didáticos | `materiais`, `materiais/:id` (impressão) | `views/materiais.js` |
| Pratique | `pratique`, `pratique/jogos`, `pratique/jogos/:jogo`, `pratique/:secao` (tela cheia) | `views/pratique.js`, `jogos.js` |
| Xeque-mate | `xeque-mate`, `xeque-mate/:cat` | `views/xequemate.js` |
| Tabuleiro | `tabuleiro`, `tabuleiro/computador`, `tabuleiro/aberturas`, `tabuleiro/aberturas/:abertura` | `views/freeboard.js`, `computador.js`, `aberturas.js` |
| Turmas | `atividades`, `atividades/:turma`, `…/acompanhamento`, `…/alunos`, `…/revisao`, `…/lancar/:folha`, `…/fazer` (tela cheia), `…/provas`, `…/provas/nova`, `…/provas/:prova` (impressão), `…/anotacao` | `views/atividades.js`, `alunos.js`, `revisao.js`, `lancar.js`, `fazer.js`, `provas.js`, `anotacao.js` |
| Ferramentas do professor | `atividades/ferramentas`, `/turmas`, `/exercicios`, `/banco`, `/sequencia`, `/campeonato`, `/pdf` | `views/ferramentas.js`, `campeonato.js` |
| Administração | `admin` (professores, conta de teste, mensagens) | `views/admin.js`, `feedback.js` |
| Catálogo do design system | `design` (fora do menu) | `views/design.js` |
| Bloqueio por plano | qualquer rota de `EXIGE` | `core/planos.js` (`bloqueioView`) |

### Partes comuns
Barra do topo e menu do celular, menu da conta, botão de Ajustes (som, tema), janela de mensagem (feedback), janelas de confirmação (`components/ui.js`), aviso rápido (toast) e aviso de versão nova, botão "voltar ao topo", rodapé, escolha de promoção no tabuleiro, painel de atalhos da projeção.

### Estados
Carregando (spinner), listas vazias (turmas, provas, mensagens), erro de rede no login, prova não encontrada, plano que não libera a tela.

## 2. Problemas encontrados (resumo)
Detalhe e correção de cada um: ver o relatório no fim deste arquivo.

| Problema | Onde | Correção |
|---|---|---|
| Página inicial logada era uma lista longa e uniforme; nada levava à próxima aula da turma | Aulas (`teacher.js`) | Redesenho: palco com "Continue de onde parou" (próxima aula de cada turma, dados reais), barra fixa de série + níveis, aulas em cartões numerados com Projetar/Material |
| Lateral vazia nas telas de leitura longa | Apostila, Material de apoio | Sumário fixo ao lado do texto, marcando o assunto na tela |
| Título e explicação grudados ("dadasSem marcar") | Sequência didática (todas as `.check-card`) | Título e explicação um embaixo do outro |
| Tabela de 9 colunas escondia "Ações" | Professores (admin) | Colunas mais justas; seletor de plano com 40px de altura |
| Grades de 6 itens com 2 cartões sobrando | Área do professor, Ferramentas | 3 por linha no computador quando há 6 ou 9 cartões |
| Formulário de cadastro mais largo que o celular | Criar conta | Coluna do cartão limitada; preço do plano desce no celular |
| Projeção sem título de página para leitor de tela | Slides | `h1` oculto com o nome da aula |
| Cartões de entrada sem hierarquia (todos iguais) | Hubs | Índice 01, 02…, ícone no palco, seta que avança |
| Componentes com o verde antigo em degradê | Topo, destaques, faixas, tabelas, seleção | Palco (`--stage-*`) em todos |

## 3. Relatório de entrega

1. **Telas identificadas:** 3 públicas (com 4 modos na tela de entrar) + 53 rotas da área do professor (algumas são a mesma tela com parâmetros) + partes comuns (topo, menu da conta, Ajustes, janelas, avisos, rodapé, promoção, painel da projeção).
2. **Telas reformuladas na composição:** página inicial pública, entrar/cadastro, Aulas (logada), Apostila, Material de apoio, hubs (Área do professor, Pratique, Ferramentas).
3. **Telas revisadas e alinhadas pelo Design System** (sem mudança de estrutura): as outras 30 telas da lista de 36 rotas testadas.
4. **Componentes atualizados (`css/sala.css`):** barra do topo, `.hero`, `.page-header`, faixa de `.panel`, `.area-card`, `.card-link`, `.stat`, `.list-row`, `.table`, `.pick`, `.segmented`, `.back`, `dialog`, `.toast`, campos (foco), `.group-title`, `.check-card`, `.plan-pick`; novos: `.aulas-*`, `.aula-card`, sumário lateral (`sumario-ativo.js`).
5. **Testes:** 36 rotas × 3 tamanhos (375, 768, 1440): sem rolagem lateral, um `h1` por tela, conteúdo carregado, nenhum erro no console; validador de conteúdo 447 passos / 0 problemas; filtro por série e atalhos de nível; fluxo página inicial → cadastro com plano marcado; CSP testada no servidor local.
6. **Não verificadas:** lançar acertos (`…/lancar/:folha`) e prova pronta (`…/provas/:prova`) — a conta não tem folha nem prova criada; "fazer atividade" (`…/fazer`) — exige gerar uma atividade (altera dados). Impressão real em papel não foi feita (só a prévia na tela).
7. **Pendências:** a projeção (slides) manteve o visual de sala, de propósito, para a leitura no projetor.
