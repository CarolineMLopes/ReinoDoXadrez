# Reino do Xadrez

## Abrir
Dê dois cliques em `iniciar.bat`. O site abre em http://localhost:8123/ e só este computador tem acesso.
O site é só para professores, com login (veja "Banco de dados e login").

## Versões (histórico)
O projeto tem histórico de versões (Git, pasta oculta `.git`). Ao terminar uma etapa, dê dois cliques em `salvar-versao.bat`, escreva o que mudou e pronto: aquela versão fica guardada e dá para voltar a ela quando quiser.
- Ramo `main`: o site de verdade.
- Ramo `conteudos-removidos`: Aprenda a Jogar, Aprenda a Ensinar, Materiais Didáticos e Planos de Aula, como estavam antes da reversão de 07/12/2026. Não é publicado; serve para trazer essas partes de volta, uma de cada vez.

## Banco de dados e login (Supabase)
O site exige login. Cada professor só vê as próprias turmas, aulas dadas, atividades e provas: isso é garantido pelas regras do banco (RLS), não só pela tela. O código conversa direto com o Supabase, sem biblioteca extra (`js/core/supa.js`).

Configuração, uma vez só:
1. Em supabase.com, crie uma conta e um projeto (região *South America (São Paulo)*). Guarde a senha do banco.
2. No projeto, abra **SQL Editor**, cole o conteúdo de `supabase/01-estrutura.sql` e clique em **Run**. Depois faça o mesmo com `supabase/02-aulas.sql`. Os dois podem ser rodados de novo sem apagar nada. Banco criado antes desta versão: rode também `supabase/03-atualizacao.sql`. Rode também `supabase/04-login-usuario.sql`: ele faz o login funcionar pelo **nome de usuário** (o site manda nome e senha; só com a senha certa a função devolve o e-mail da conta, e 10 erros seguidos travam aquele nome por 15 minutos). O e-mail continua sendo usado para confirmar a conta e recuperar a senha. Rode também `supabase/05-alunos-notas-feedback.sql` e `supabase/06-planos.sql`: o 06 guarda o **plano** de cada conta (Gratuito, Essencial ou Completo; as contas que já existiam ficam no Completo), deixa o administrador mudar o plano no painel **Professores** e criar **contas de teste** sem e-mail, só com nome de usuário, senha e plano.
3. Em **Authentication > URL Configuration**: em *Site URL*, o endereço do site na Netlify; em *Redirect URLs*, adicione `http://localhost:8123/` e o endereço da Netlify. Os links de confirmação e de nova senha voltam para esses endereços.
4. Em **Project Settings > API Keys**, copie o *Project URL* e a chave pública (*anon* ou *publishable*) para `js/config.js`. Nunca use a chave secreta (*service_role* / *secret*) no site.
5. Abra o site, crie a sua conta e confirme pelo e-mail.
6. Para virar administradora, rode no SQL Editor (troque pelo seu nome de usuário):
   `update public.profiles set role = 'admin' where username = 'seu-usuario';`
   Saia e entre de novo: aparece o botão **Professores** no menu da conta (ícone de pessoa, no alto).

O administrador vê as contas, ativa, desativa e exclui professores (funções `admin_*` no banco, que conferem a função de quem chama). Conta desativada não consegue entrar; excluir apaga a conta e todos os dados dela.
Para muitos cadastros, configure um serviço de e-mail próprio em **Authentication > Emails > SMTP**: o envio gratuito do Supabase manda poucos e-mails por hora.
Turmas da versão sem login, guardadas no navegador, podem ser copiadas para a conta pelo botão **Importar** da aba Turmas.

## Publicar na Netlify
Dê dois cliques em `gerar-netlify.bat`. Ele atualiza a pasta `D:\Claude\xadrez-netlify` a partir do site atual (só `index.html`, `_headers`, `assets`, `css`, `js` sem `js/dev` e `vendor`), confere que todos os arquivos ficaram iguais aos do site e gera `D:\Claude\xadrez-netlify.zip`. Envie o zip (ou arraste a pasta) na área Deploys do mesmo site na Netlify. Para só atualizar a pasta, sem o zip: `gerar-netlify.ps1 -SemZip`. Não edite a pasta `xadrez-netlify` à mão: ela é refeita a cada vez. O arquivo `_headers` pede aos buscadores que não mostrem o site e liga as proteções do navegador: **CSP** (o site só carrega código dele mesmo; conversa só com o Supabase do projeto, as fontes do Google e o YouTube das aulas; `wasm-unsafe-eval` é para o motor de xadrez), HSTS, Permissions-Policy e o bloqueio de abrir o site dentro de outro. **Ao ligar um serviço novo** (outro banco, pagamento, analytics, vídeo de outro site), acrescente o endereço dele na linha `Content-Security-Policy`, senão o navegador bloqueia. A CSP foi testada no servidor local (como `<meta>`), sem nenhum bloqueio nas telas principais; confira o console na primeira publicação.

**Hospedagem (decisão de 11/12/2026): continua na Netlify.** O site é só de arquivos (HTML, CSS, JS) e o banco é o Supabase, então não precisa de servidor próprio. Railway (a partir de US$ 5/mês mais o uso) e VPS Hostinger (a partir de ~US$ 6,49/mês no contrato de 24 meses, com atualização, firewall e certificado por nossa conta) só trariam custo e manutenção. Se um dia o site precisar de um servidor (por exemplo, para receber o aviso de pagamento), a escolha recomendada é a Railway, por ser mais simples de manter que uma VPS; o Supabase também tem Edge Functions para isso.

**Internet fraca ou sem internet.** No site publicado, o `sw.js` guarda o site no aparelho na primeira visita: depois ele abre na hora, mesmo sem internet. O `gerar-netlify.bat` escreve no `sw.js` a lista dos arquivos da versão, e quem já abriu o site só baixa de novo o que mudou. Quando há versão nova, aparece o aviso "Há uma versão nova do site" com o botão Atualizar (na projeção o aviso espera). O perfil e as turmas também ficam guardados no aparelho: sem internet, o professor entra e vê as turmas como estavam, mas as mudanças só são gravadas com internet. No servidor local (`servidor.ps1`) nada é guardado, para as mudanças aparecerem na hora.

## Como o código é carregado
- `js/app.js` abre o site: página inicial pública, tela de entrar e cadastro. Ele carrega só uns 18 arquivos (cerca de 80 KB), para a primeira visita ser rápida.
- `js/area.js` tem as rotas, as telas de dentro e o que cada plano libera (`EXIGE`). Ele só é baixado depois que o professor entra.
- `js/core/planos-dados.js`: nomes, preços, textos dos planos e a tabela comparativa (sem depender da conta). `js/core/planos.js` tem as regras de liberação e reexporta os dados.
- `js/content/numeros.js`: as quantidades de aulas da página inicial (9, 9, 12 e 30). Ao incluir ou tirar uma aula, mude ali; `(await import('/js/dev/validar.js')).validar()` no console avisa se os números não batem.

## Área do professor
A aba **Área do professor** (`#/professor`, `js/views/professor.js`) reúne quatro partes, que não aparecem mais sozinhas no menu: **Planos de aula** (`#/planos`, `js/views/planos.js` e `js/planos/`), **Materiais didáticos** (`#/materiais`, `js/views/materiais.js` e `js/materiais/`), **Aprenda a Ensinar** (`#/ensinar`) e **Aprenda a Jogar** (`#/aprenda`), as duas montadas por `js/views/biblioteca.js` com o conteúdo em `js/content/ensinar/` e `js/content/aprenda/`. Dentro delas, a aba Área do professor fica acesa no menu. Os planos e os materiais podem ser impressos.

## Pratique Xadrez
A aba **Pratique** (`#/pratique`, `js/views/pratique.js`) tomou o lugar de Xeque-mate no menu, e o Xeque-mate fica dentro dela (as rotas `#/xeque-mate/...` continuam, com a aba Pratique acesa). Ela tem o **Desafio do dia** (5 exercícios iguais para todos no mesmo dia, com a sequência de dias), sete blocos de exercícios (movimentação, melhor lance, xeque-mate, captura, ameaças, regras e conhecimentos gerais) e os **Jogos educativos** (`js/views/jogos.js`: Caça às casas, Claro ou escuro, jogar contra o computador e treino de aberturas). O que entra em cada bloco está em `js/pratique/secoes.js`: os exercícios saem dos geradores das Atividades (`js/gerador`) e das perguntas das lições de Aprenda a Jogar. O que é complementar só entra se o professor marcar a opção na página (o Quiz de conhecimentos gerais é todo complementar). Os resultados (melhor resultado, sequência e recordes) ficam só no aparelho, na chave `reino-xadrez-pratique`, e não vão para as turmas.

## Ferramentas do professor
Na página de cada turma (aba **Turmas**) há a faixa **Ferramentas do professor** (`#/atividades/ferramentas`, `js/views/ferramentas.js`), logo acima de "Gerar atividade": o gerador de atividades fica na própria turma, e o atalho da Sequência didática já abre com a turma escolhida. Tudo o que já existia continua igual; as ferramentas reúnem o que já havia e acrescentam:
- **Organizador de turmas** (`/turmas`): tabela com aulas dadas, próxima aula, aproveitamento e atalhos (gerar atividade, provas, acompanhamento, sequência).
- **Gerador de exercícios** (`/exercicios`): folha A4 com os temas, o nível e a quantidade escolhidos, com gabarito calculado pelas regras (lances em notação, com chess.js).
- **Banco de questões** (`/banco`): questões por tema e nível (sempre as mesmas, sorteadas com semente fixa) e as perguntas de Aprenda a Jogar; as marcadas formam um caderno com gabarito. A seleção fica no aparelho (`reino-xadrez-ferramentas`).
- **Sequência didática** (`/sequencia`): distribui as aulas da turma (ou da categoria) pelas datas, com dias da semana, datas puladas e revisões a cada N aulas.
- **Exportação em PDF** (`/pdf`): explica como salvar em PDF pelo navegador e lista o que pode ser salvo.
- Planejador de aulas, Gerador de atividades, Modelos de avaliações e Gerador de certificados abrem o que já existia (Planos de aula, a página da turma, Materiais e Provas, e o certificado). O certificado agora pode puxar os nomes cadastrados de uma turma.

As folhas novas usam `js/materiais/papel.js` e podem ser impressas (rotas com `{ print: true }`).

## Onde mexer
| Quero mudar | Arquivo |
|---|---|
| Conteúdo oficial (apostila) | `js/content/oficial/`: `licoes.js` (lições e posições), `aulas.js` (planos), `temas.js` (material em 8 partes e perguntas) |
| Conteúdo complementar | `js/content/em2/` (lições e planos reaproveitados), listados em `js/content/levels.js` |
| Cores, fontes, tamanhos | `css/tokens.css` |
| Página inicial pública | `js/views/inicio.js` e `css/inicio.css` |
| Visual das telas de dentro (palco, títulos) | `css/sala.css` |
| Animações de slides, perguntas e tabuleiro | `css/movimento.css` |
| Tela de entrar e criar conta | `js/views/entrar.js` e `css/teacher.css` (bloco "Acesso") |
| Preços e tabela dos planos | `js/core/planos-dados.js` |
| Mensagens | `js/core/messages.js` |
| Tipos de atividade | `js/activities/` |
| Tabuleiro | `js/components/board.js` |

## Impressão
Podem ser impressas (ou salvas em PDF pelo navegador) as telas marcadas com `{ print: true }` nas rotas de `js/app.js`: **folha de anotação**, **provas**, **planos de aula**, **materiais didáticos** e as folhas das **Ferramentas do professor** (gerador de exercícios, banco de questões e sequência didática). A rota põe a classe `pode-imprimir` no `body`; nas outras telas, o CSS (`css/teacher.css`) troca a página impressa por um aviso. A apostila oficial e o material de apoio continuam só para leitura na tela.

## Apostila
A aba **Apostila** (`js/views/apostila.js`) mostra o texto completo da apostila oficial, por assunto e com a página de cada trecho. Na lista de aulas, cada aula tem só **Projetar** e **Material** (não há mais página de plano). Material (e o título) abre a aba Apostila já no assunto da aula (`#/apostila/<assunto>`, mapa em `SECAO_DA_AULA`). Depois do texto oficial, a aba tem a parte **Complementar** (`js/content/complementar-texto.js`), com o texto das aulas complementares montado a partir da base de estudo (`avancado.js` e `novos.js`); as aulas complementares abrem ali, sem aviso de "fora da apostila". O texto fica em `js/content/oficial/apostila-texto.js`, e as correções e os complementos do site aparecem em caixas amarelas. É só para leitura: não há PDF, e a tela bloqueia impressão, cópia e Ctrl+S. Esse bloqueio dificulta, mas não impede, quem quiser copiar o texto (por exemplo, com uma captura de tela).

## Categorias e aulas
A fonte oficial é a apostila "Aprendendo a jogar Xadrez – Básico para professores" (10 páginas). O mapa página → aula está em `CORRESPONDENCIA-APOSTILA.md`.
- **Iniciantes** (aulas 1 a 9, apostila p.2–4): tabuleiro e montagem (64 casas, casa branca à direita, vertical/horizontal/diagonal, nome da casa, montagem), peças na ordem Peão → Torre → Bispo → Dama → Cavalo → Rei (cada uma com sua etapa da Guerra dos Peões), xeque (fugir, cobrir, capturar) e promoção.
- **Intermediários** (aulas 10 a 18, apostila p.4–10): mates escadinha, com dama e com torre, roque, en passant, empates, notação, vantagem no tabuleiro e ganho de material.
- **Complementar** (10 aulas, fora da apostila): centro, mate em 1, mate em 2, garfo/espeto/cravada, aberturas Ruy Lopes, Inglesa, Italiana e Siciliana, final de peões e relógio de xadrez (`e2-relogio`, `js/content/em2/relogio.js`, desenho do relógio em `js/components/relogio.js` e `css/relogio.css`). Na aba Aulas ficam divididas em "Complementar para Iniciantes" e "Complementar para Intermediários" (`COMP_GRUPOS`). O material delas fica na parte Complementar da aba Apostila; nas turmas, são marcadas à parte na página da turma (aba Turmas).
A aba Aulas (`js/views/teacher.js`) mostra tudo numa página só, com um título separando Iniciantes, Intermediários e Complementar, e a numeração das aulas da apostila é contínua (`aulaNumero`). No topo, o professor escolhe a série e as aulas recomendadas ficam em destaque (`RECOMENDADO` em `js/content/levels.js`): 1º ano, do tabuleiro à promoção; 2º, 3º e 4º ano, todas as aulas da apostila menos a Notação, mais centro, mate em 1 e 2, Ruy Lopes e final de peões; 5º ano ao Ensino Médio, todas as aulas da apostila e todas as complementares.
A revisão não é mais aula: fica na página da turma (aba Turmas) (veja abaixo).

Cada aula oficial tem plano, projeção e questões com gabarito (usadas só na conferência) em `js/content/oficial/aulas.js` (campo `pag` = página da apostila). As complementares vêm de `js/content/em2/professor.js`. Algumas lições reaproveitam as de `em1`, `em2`, `ano2` e `ano5`; não apague essas pastas.
As **perguntas das aulas dos Iniciantes** (projeção e "Perguntas para a turma" do plano) foram escritas pela professora e ficam num arquivo só, `js/content/oficial/perguntas.js`: para mudar uma pergunta, mude lá. Pergunta ou tela marcada com `desde2` não aparece quando o 1º ano está escolhido na aba Aulas (o nome das casas é reforçado do 2º ano em diante; `paraSerie` em `js/core/lesson.js`). Na promoção, o combinado da sala é que a torre de cabeça para baixo é uma dama; em torneio oficial, ela vale torre (apostila).
Telas com **botões de escolha** (Andar, Capturar, Vertical, Fugir, Dama…) e **Reverter**: em `licoes.js`, use `escolhas(título, texto, fen, início, [so(rótulo, lance, texto)])`; cada botão volta à posição inicial e anima o lance. Um passo pode ter `pop: [casa, "+1"]` para o selo animado da Guerra dos Peões.
Aula complementar **Coordenadas do tabuleiro** (`e2-coordenadas`, `js/content/em2/coordenadas.js`): vertical, horizontal, nome da casa e um tabuleiro livre (`explore` com `names: true`) que mostra o nome da casa tocada. É a primeira do Complementar para Iniciantes e é recomendada do 2º ano em diante.
Aula complementar **História do xadrez** (`e2-historia`, `js/content/em2/historia.js`), baseada na apresentação da professora: vídeo do YouTube, perguntas do resumo logo depois do vídeo (`logo` nos passos de pergunta), cada peça ao lado da figura medieval (`pair`, desenhos em `js/components/medieval.js`), e uma tela para cada variação com desenho próprio (`variacao`, em `js/components/variacoes.js`: xiangqi, shogi, makruk e sittuyin). O dono do vídeo não permite tocar fora do YouTube, por isso a tela usa `embed: false` (capa que abre o vídeo numa nova aba); vídeos que permitem podem usar só `video: id`. Telas de explicação aceitam `video`, `words` e `pair` (cartões de palavras). Recomendada para todas as séries.
Os minutos do roteiro devem somar 50; `validar()` confere isso e os gabaritos.
A versão antiga, com a área dos alunos, está em `D:\Claude\xadrez-versao-alunos`; a versão por anos (1º ano ao Ensino Médio), em `D:\Claude\xadrez-versao-anos`. Turmas criadas na versão por anos ficam guardadas no navegador, mas não aparecem.

## Material de apoio ao professor
Cada aula tem um material de apoio, só para leitura na tela, montado por `js/apoio/montar.js` a partir do plano, da lição e da base de estudo em `js/content/apostila/` (`base.js` tabuleiro e peças, `jogo.js` regras e mates, `avancado.js` abertura, notação, táticas, finais e glossário, `situacoes.js` situações práticas, `novos.js` vantagem material, centro e mates em 1 e 2, `faixas.js` adaptação por idade).
As aulas oficiais usam outro formato: `montarOficial` monta as 8 partes da diretriz (conteúdo teórico, o que o professor deve explicar, como explicar ao aluno, exemplos, demonstração, exercícios, pontos de atenção, revisão) a partir de `js/content/oficial/temas.js`, mais a condução da aula e a seção "Atenção" (dicas e pontos de atenção). As complementares mostram o aviso "Conteúdo complementar".
Conteúdo novo em `SKILLS` precisa de texto na base (exceto conduta, montagem, guerra e ganho, que vêm de `temas.js`). Conferência, no console: `(await import('/js/dev/validar-apoio.js')).validarApoio()`.

## Turmas (antiga aba Atividades)
A aba se chama **Turmas** no menu; as rotas continuam `#/atividades/...` e o arquivo continua `js/views/atividades.js`.
O gerador fica em `js/gerador/` (exercícios das matérias novas da apostila em `oficiais.js`). O que cada aula ensina e os pré-requisitos: `conteudos.js`. Aula nova precisa entrar em `TEACHES`.
Conferência em massa, no console: `await (await import('/js/dev/validar-atividades.js')).validarAtividades()`.
A Revisão (`js/views/revisao.js`, botão **Revisão** na página da turma) deixa o professor escolher, entre as matérias das aulas marcadas, quais quer revisar com a turma (começa com todas marcadas), sempre com alternativas para o aluno responder falando (`js/gerador/oral.js` transforma cada exercício em A, B, C, D) e mostra quem sabe cada uma. Não há mais folha impressa; as folhas impressas antes disso continuam com o lançamento de acertos em `js/views/lancar.js`.
Turmas de Intermediários marcam as aulas desde "Xeque e xeque-mate" (`aulasDaTurma` em `js/content/levels.js`): o professor escolhe por onde a turma começa, com o botão "Marcar até aqui". O professor escolhe os temas de cada atividade (`js/components/temas.js`); a lista começa com as matérias já dadas e tem **Selecionar todos**, **Desmarcar todos** e **Só o que precisa de revisão**.

**Provas** (`js/gerador/provas.js`, `js/views/provas.js`): sempre 10 questões, 5 de múltipla escolha e 5 dissertativas, sem repetir, alternando entre os temas escolhidos. Só as questões de mate em 1 e mate em 2 levam diagrama; nos outros temas as questões são só de texto (múltipla escolha montada com as perguntas da base, `multiplaTexto`). Se os temas não tiverem questões suficientes, a tela diz quantas faltam. A prova fica no banco e pode ser vista, editada, impressa (com gabarito separado) e excluída.

**Folha de anotação** (`js/views/anotacao.js`): folha A5 com cabeçalho (brancas, pretas, data, turma, escola, rodada), 60 lances e rodapé com o resultado. Na impressão saem 2 cópias iguais lado a lado numa A4 deitada (`@page anotacao`), com linha tracejada para cortar. Fica na aba Turmas e na página de cada turma.

Turmas, aulas dadas, respostas e folhas ficam no banco, na conta do professor (`js/core/turmas.js`). Os alunos são contados, não nomeados: a turma guarda a quantidade, e eles aparecem como Aluno 1, Aluno 2…

## Xeque-mate
Aba própria (`js/views/xequemate.js`), com cinco categorias:
- **Mate em 1** e **Mate em 2** (complementares): posições de partidas reais (tabela `mate_exercicios`, 1.200 de cada, tiradas da base pública de problemas do Lichess, licença CC0, com link para a partida) ou posições geradas na hora (`js/gerador/mates.js`). Toda posição gerada é conferida duas vezes: busca completa de lances com o chess.js e análise do Stockfish. O lance do aluno é conferido pela busca completa, então outra solução correta também vale.
- **Escadinha**, **Mate com dama** e **Mate com torre**: posições fixas da apostila, p.4–6 (rei preto em e4, rei branco em e2; torres em a1 e b1, dama em a1 ou torre em a1; a casa e1 não é usada). As dicas seguem os passos da apostila. O computador defende com as pretas e comenta cada lance.
Cada tentativa fica registrada em `mate_tentativas`. Para importar de novo os exercícios de partidas reais, veja as instruções no começo de `js/dev/importar-lichess.js`.

## Tabuleiro
- **Tabuleiro livre**: partida a dois e posições da apostila (Guerra dos Peões em cada etapa, sem reis até a etapa do rei, e os três mates básicos).
- **Jogar contra o computador** (complementar, `js/views/computador.js`): escolha da cor e de 5 níveis, lista de lances, reiniciar e encerrar. Cada partida terminada fica guardada em `partidas` (com PGN).
- **Aberturas** (complementar, `js/content/aberturas.js`, `js/views/aberturas.js`): Ruy Lopes (nome usado na apostila), Inglesa, Italiana e Siciliana, com a linha principal, a explicação de cada lance e o objetivo estratégico. Avance e volte com os botões ou com as setas do teclado.
O motor é o Stockfish 19 (versão leve, em `vendor/stockfish/`), que roda no navegador; `js/core/motor.js` conversa com ele.

## Ordem da projeção
Cada lição mostra primeiro a explicação (`theory`, `demo`, `explore`, `lines`) e depois as perguntas para a turma, na ordem em que foram escritas. Toda lição precisa de pelo menos uma explicação.

## Criar conteúdo
Uma lição é `{ id, title, kind, steps }`. `kind`: `aula`, `exercicio`, `desafio` ou `revisao`.
As aulas citam as lições pelo `id`; se mudar um, mude no outro.

| `type` do passo | Campos principais |
|---|---|
| `theory` | `text`, `board: {fen, marks, arrows}` ou `roster` |
| `demo` | `fen`, `frames: [{move, text, marks, arrows}]` |
| `explore` | `fen`, `moves`, `only` |
| `tap` | `answer` ou `movesOf` ou `group` + `target` ou `line`; `count` |
| `lines` | `square` (casa inicial) |
| `orient` | `start` (giros de 90°) |
| `setup` | `fen` (final), `given` (inicial) |
| `quiz` | `options`, `answer`, `board` |
| `match` | `pieces` |
| `classify` | `fen`, `options` (a resposta é calculada) ou `ask: 'moves'` |
| `goal` | `fen`, `targets`, `only` |
| `capture` | `fen`, `only` |
| `solve` | `fen`, `goal`: `mate`, `stalemate`, `escape`, `flee`, `block`, `capture`, `promote`, `castleK`, `castleQ`, `enPassant`, `play` (com `accept`) |

Todos aceitam `title`, `text`, `hint` e `explain`. Um texto pode ter duas versões: `{ e: 'lúdico', s: 'mais sóbrio' }`.

Depois de editar, confira no console do navegador (F12):
`(await import('/js/dev/validar.js')).validar()` — `problems` deve vir vazio.

## Nova categoria
Crie a pasta em `js/content/` e preencha `modules`, `aulas`, `ages`, `band` (`e` ou `s`) e `tips` em `js/content/levels.js`; inclua o id em `TONES` de `js/gerador/conteudos.js`.

## Licença de terceiros
- chess.js 1.4.0 (BSD-2): veja `vendor/chess.js.LICENSE.txt`.
- Stockfish 19 (pacote npm `stockfish` 19.0.1), licença GPL-3: veja `vendor/stockfish/LICENSE-GPL3.txt`. Ao publicar o site, o código-fonte do motor fica disponível em https://github.com/official-stockfish/Stockfish e https://github.com/nmrugg/stockfish.js.
- Exercícios de mate de partidas reais: base de problemas do Lichess (https://database.lichess.org/), licença CC0.
