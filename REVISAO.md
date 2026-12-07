# Revisão antes do sistema comercial (07/12/2026)

## O que foi conferido

| Item | Como | Resultado |
|---|---|---|
| Conteúdos, regras e explicações | Leitura dos pontos sensíveis (valor das peças, xeque, mates básicos, roque, en passant, empates, promoção) comparando com a apostila | Coerentes com a apostila em todo o site (ex.: dama = 10, como na tabela da apostila) |
| Ortografia e linguagem | 9.270 textos do site (lições, materiais, apostila, planos de todas as aulas e faixas) passados por lista de palavras raras e por regras de pontuação | Nenhum erro de ortografia; sem espaço duplo, espaço antes de pontuação, palavra repetida ou aspas retas |
| Padronização de termos | "xeque-mate", "en passant", "Ruy Lopes" | Padronizados. "Ruy Lopes" é o nome da apostila (o site explica a diferença para a Ruy López da literatura) |
| Tabuleiros e posições | 432 posições diferentes do conteúdo conferidas: formato, 8 casas por fileira, peão na 1ª/8ª, posição legal (chess.js) | Todas válidas (83 são diagramas didáticos sem os dois reis, de propósito) |
| Lances dos desafios e demonstrações | Todos os lances aceitos, soluções, sequências de passos e demonstrações jogados com o chess.js | Todos legais; os mates com dama e com torre terminam em mate |
| Exercícios gerados | Conferidos antes (Pratique e Ferramentas): FEN válida, lance aceito legal, mate em 1 que é mate, uma só alternativa certa | Sem erros |
| Links e rotas | Navegação automática por todas as páginas a partir do início, seguindo cada link interno | 188 páginas, nenhum link quebrado, nenhum erro no console |
| Celular (375 px) | As mesmas 188 páginas no tamanho de celular, procurando rolagem lateral e alvos de toque pequenos; menu testado | 2 problemas, corrigidos (abaixo) |

## Corrigido nesta revisão
- **Banco de questões no celular**: os botões de "Montar o caderno" e "Imprimir" não quebravam a linha e a página rolava para o lado (`css/ds.css`, `.mat-opcoes-acao`).
- **Aberturas no celular**: o tabuleiro ficava com 204 px (casas de 25 px); agora ocupa a largura da tela (`css/teacher.css`).
- **LEIA-ME**: a seção Impressão dizia que só a folha de anotação e as provas podiam ser impressas (desatualizada); a abertura aparecia como "Ruy López".

## Não alterado de propósito
- "lances 1, 2, 3..." na apostila: é o texto oficial, fica como está.

## Não coberto por esta revisão
- Páginas que gravam dados ao abrir ou responder (fazer atividade com a turma, lançar acertos, nova prova, administração) não foram abertas pela navegação automática, para não mexer nas turmas reais. Elas já tinham sido testadas quando foram feitas.
- Celular de verdade (toque, teclado virtual, projeção pelo celular): o teste foi no navegador com tamanho de celular.

## Próximo passo
Planos, gratuito/exclusivo e apresentação: `PLANO-COMERCIAL.md`.
