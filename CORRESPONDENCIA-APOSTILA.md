# Relatório de correspondência: apostila × site

Fonte oficial: **"Aprendendo a jogar Xadrez – Básico para professores"** (10 páginas).
O que está nesta apostila é o conteúdo oficial do site. O que não está nela aparece marcado como **complementar**.

- **Iniciantes** (`em1`) = apostila p.2–4 (do tabuleiro até a promoção do peão). A conduta do jogador (p.1–2) é leitura do professor, na aba Apostila, e não tem aula.
- **Intermediários** (`em2`) = apostila p.4–10 (do mate escadinha até o ganho de material).
- A revisão não é aula: fica em Atividades → Revisão, com as matérias escolhidas pelo professor. Na aba Aulas, a numeração é contínua (Aula 1 a 18).
- **Complementar** (`comp`) = fora da apostila.

Cada aula oficial tem material de apoio em 8 partes: conteúdo teórico, o que o professor deve explicar, como explicar ao aluno, exemplos práticos, demonstração no tabuleiro, exercícios de fixação, pontos de atenção e revisão. Esse material fica em `js/content/oficial/temas.js`; o campo `pag` de cada aula indica a página da apostila.

O texto completo da apostila pode ser lido na aba **Apostila** do site (só leitura, sem PDF). As caixas amarelas trazem dicas e pontos de atenção ("Atenção:" / "Dica:"); as correções da seção 3 aparecem nelas, junto ao trecho, sem dizer que o texto original estava diferente. A aba começa com "Antes de começar: para o professor" e "Postura do professor e organização da turma" (orientações, sem página da apostila).

## 1. Página a página

| Apostila | Assunto | Aula do site (id) | Lição / projeção | Outras partes do site |
|---|---|---|---|---|
| p.1–2 | Introdução, história, conduta do jogador (toque-mexe, silêncio, cumprimento) | Sem aula: é leitura do professor | — | Aba Apostila |
| p.2 | Tabuleiro: casas, colunas, fileiras, diagonais; branca à direita; montagem ("dama na sua cor") | Iniciantes, aula 1: O tabuleiro e a montagem inicial (`e1-tabuleiro`) | `tabuleiro` (64 casas, casa branca à direita dos dois lados, vertical/horizontal/diagonal, nome da casa, lado de cada exército, montagem) | Gerador `montagem`; Tabuleiro livre: "Partida completa" |
| p.2–3 | Peão (anda para frente, captura na diagonal) e Guerra dos Peões | Iniciantes, aula 2 (`e1-peao`) | `peao` | Tabuleiro livre: "Guerra dos Peões: só peões"; gerador `guerra` |
| p.2–3 | Torre | Iniciantes, aula 3 (`e1-ptorre`) | `torre` | Guerra: peões + torres |
| p.2–3 | Bispo | Iniciantes, aula 4 (`e1-bispo`) | `bispo` | Guerra: peões + bispos |
| p.3 | Dama | Iniciantes, aula 5 (`e1-pdama`) | `dama` | Guerra: peões + dama |
| p.3 | Cavalo | Iniciantes, aula 6 (`e1-cavalo`) | `cavalo` | Guerra: peões + cavalos |
| p.3 | Rei (nunca vai para casa atacada) | Iniciantes, aula 7 (`e1-rei`) | `rei` | Guerra: peões + rei |
| p.3–4 | Xeque (fugir, cobrir, capturar) e xeque-mate | Iniciantes, aula 8 (`e1-xeque`) | `xeque` | Gerador `xeque`/`mate` |
| p.4 | Promoção do peão | Iniciantes, aula 9 (`e1-promocao`) | `promocao` | — |
| p.4–5 | Mate escadinha (Re4 preto, Re2 branco, torres a1 e b1) | Intermediários, aula 10 (`e1-escadinha`) | `escadinha` | Xeque-mate: "Escadinha"; Tabuleiro livre: preset da p.4 |
| p.5–6 | Mate com dama (dama em a1) | Intermediários, aula 11 (`e1-dama`) | `dama` (mates) | Xeque-mate: "Mate com dama"; preset da p.5 |
| p.6 | Mate com torre (torre em a1) | Intermediários, aula 12 (`e1-torre`) | `torre` (mates) | Xeque-mate: "Mate com torre"; preset da p.6 |
| p.6–7 | Roque menor e maior | Intermediários, aula 13 (`e1-roque`) | `roque` | — |
| p.7 | En passant | Intermediários, aula 14 (`e1-enpassant`) | `enpassant` | — |
| p.7–8 | Tipos de empate (afogamento, acordo, repetição, material insuficiente, 50 lances) | Intermediários, aula 15 (`e1-empates`) | `empates` | — |
| p.8–9 | Notação algébrica | Intermediários, aula 18 (`e1-notacao`), dada depois da vantagem e do ganho de material | `notacao` | Folha de anotação |
| p.9 | Valor das peças (P1, C3, B3, T5, D10, Rei infinito) e vantagem no tabuleiro | Intermediários, aula 16 (`e2-material`) | `material` | Gerador `material` |
| p.9–10 | Ganho de material (trocas, saldo) | Intermediários, aula 17 (`e2-ganho`) | `ganho` | Gerador `ganho` |

As provas usam primeiro as perguntas da própria apostila (`perguntas` em `temas.js`, via `DA_APOSTILA` em `js/gerador/provas.js`).

## 2. Conteúdo complementar (fora da apostila)

Todo este conteúdo aparece com o aviso "Conteúdo complementar":

| Conteúdo | Onde |
|---|---|
| A importância do centro | Complementar 1 (`e2-centro`) |
| Mate em 1 | Complementar 2 (`e2-mate1`); Xeque-mate: "Mate em 1 (complementar)" |
| Mate em 2 | Complementar 3 (`e2-mate2`); Xeque-mate: "Mate em 2 (complementar)" |
| Garfo, espeto e cravada | Complementar 4 (`e2-taticas`) |
| Abertura | Complementar 5 (`e1-abertura`); Tabuleiro: "Aberturas (complementar)" |
| Final de peões (ruptura com 2 e com 3 peões) | Complementar (e2-final-peoes) |
| O relógio de xadrez | Complementar (e2-relogio), recomendado do 5º ano em diante |
| Jogar contra o computador (IA) | Tabuleiro: "Jogar contra o computador (complementar)" |
| Fim da Guerra dos Peões | Orientação complementar: o professor define quando a rodada termina |

As turmas são criadas só com Iniciantes ou Intermediários. As aulas complementares são marcadas à parte, em Atividades → "Conteúdo complementar (fora da apostila)".

## 3. Problemas encontrados na apostila e como foram tratados

| Página | Problema | Tratamento no site |
|---|---|---|
| p.3 | Um trecho sobre o xeque cita peças que não podem ser usadas para cobrir; o certo é "cavalo e peão" (o xeque de cavalo ou de peão não pode ser coberto). | Corrigido para "cavalo e peão", com nota em "Atenção" (`e1-xeque`). Decisão da professora: corrigir e avisar. |
| p.3 | A Guerra dos Peões não diz quando a partida termina. | O professor define. Isso aparece como orientação complementar (`e1-peao` e Tabuleiro livre). |
| p.9 | O texto cita um diagrama de vantagem material que não aparece. | Diagrama ilustrativo próprio, avisado em nota (`e2-material`). |
| p.8–9 | A captura aparece com "X" maiúsculo. | O site usa o "x" minúsculo da notação padrão, com nota (`e1-notacao`). |
| p.9–10 | A dama vale 10 na apostila e cerca de 9 na teoria; isso muda o saldo das trocas (+6 ou +7). | O site segue o valor 10 e avisa que, na teoria, é cerca de 9 (`e2-ganho`). |
| p.2 | "Captura na diagonal, para frente": a frase é ambígua para o peão. | Explicado como "uma casa na diagonal, para frente". |
| p.5–6 | O passo 5 do mate com dama (rei na fileira do corte) não traz posição exata. | As demonstrações seguem o método da apostila, com posições legais escolhidas pelo site. |

## 4. Posições fixas pedidas pela diretriz

Todas partem de: rei preto em e4, rei branco em e2. A casa e1 não é usada.

- **Escadinha:** torres em a1 e b1. FEN: `8/8/8/8/4k3/8/4K3/RR6 w - - 0 1`
- **Mate com dama:** dama em a1. FEN: `8/8/8/8/4k3/8/4K3/Q7 w - - 0 1`
- **Mate com torre:** torre em a1. FEN: `8/8/8/8/4k3/8/4K3/R7 w - - 0 1`

Estas posições aparecem nas lições, na aba Xeque-mate e nos presets do Tabuleiro livre (`MATES` em `js/content/oficial/licoes.js`).

## 5. Ordem das peças e Guerra dos Peões

Ordem das peças: Peão → Torre → Bispo → Dama → Cavalo → Rei.

Cada aula de peça termina com a etapa da Guerra dos Peões correspondente: só peões, e depois os peões mais a peça recém-ensinada (`GUERRA` em `licoes.js`).
