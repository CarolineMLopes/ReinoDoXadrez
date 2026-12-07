# Reino do Xadrez: proposta de planos e apresentação comercial

Rascunho para decidir antes de cobrar. Preços, nomes e prazos estão como **a definir**: nada aqui foi inventado (números de conteúdo contados no próprio site em 07/12/2026).

## 1. O que o site tem hoje

| Parte | O que tem |
|---|---|
| Aulas | 28 aulas com projeção para a sala: 9 de Iniciantes e 9 de Intermediários (apostila) e 10 complementares |
| Apostila | Texto completo da apostila, por assunto, só para leitura, mais a parte Complementar |
| Material de apoio | Um por aula, em 8 partes (teoria, como explicar, exemplos, exercícios, pontos de atenção, revisão) |
| Área do professor | Planos de aula (por aula, faixa etária e duração), 23 materiais didáticos para imprimir, Aprenda a Ensinar (15 lições) e Aprenda a Jogar (15 lições) |
| Pratique Xadrez | Desafio do dia, 7 blocos de exercícios que mudam a cada vez, jogos educativos e Xeque-mate (3 mates básicos da apostila, mate em 1 e em 2 com 1.200 posições reais de cada) |
| Tabuleiro | Tabuleiro livre, jogar contra o computador (5 níveis) e 4 aberturas |
| Atividades | Turmas, aulas dadas, atividades geradas, revisão oral, provas com gabarito, acompanhamento da turma, folha de anotação |
| Ferramentas do professor | Organizador de turmas, gerador de exercícios, banco de questões, sequência didática, certificados, exportação em PDF |

## 2. Gratuito e exclusivo (proposta)

A ideia: o gratuito precisa ser útil de verdade numa aula (para o professor experimentar com a turma), e o exclusivo é o que economiza horas de preparo.

### Gratuito (conta grátis)
- **Aulas de Iniciantes** (9 aulas, apostila p.2–4) com projeção.
- **Apostila**: leitura dos assuntos das aulas de Iniciantes.
- **Pratique Xadrez completo** (é o que traz o professor de volta todo dia: desafio do dia, exercícios, jogos, mates básicos). Mate em 1 e em 2: proposta de limite diário (ex.: 5 por dia, número a definir).
- **Tabuleiro livre** e **jogar contra o computador**.
- **Aprenda a Jogar**: parte 1 (Começando, 5 lições).
- **Aprenda a Ensinar**: parte 1 (Primeiros passos, 3 lições).
- **Materiais de amostra**: Atividades para colorir, Tabuleiro e peças de papel, Cartazes, Folha de anotação.
- **1 turma** em Atividades, com aulas dadas e atividades geradas.

### Exclusivo (plano Professor)
- **Aulas de Intermediários e Complementares** (19 aulas) com projeção.
- **Apostila completa** e a parte Complementar.
- **Material de apoio** de todas as aulas.
- **Planos de aula** (todas as aulas, faixas e durações) e impressão.
- **Todos os 23 materiais didáticos**: apostilas do aluno, lúdicas, folhas de exercícios, avaliações, certificado.
- **Aprenda a Jogar** e **Aprenda a Ensinar** completos.
- **Turmas sem limite**, revisão oral, provas, acompanhamento e visão geral.
- **Ferramentas do professor**: gerador de exercícios, banco de questões, sequência didática, organizador de turmas.
- **Mate em 1 e em 2 sem limite**.

### Plano Escola (proposta)
Tudo do plano Professor, mais:
- várias contas de professor numa assinatura só (quantidade a definir);
- um coordenador que ativa e desativa os professores (o painel de administração já existe hoje para a dona do site; seria uma versão por escola);
- certificados com o nome da escola;
- atendimento combinado com a escola (canal e prazo a definir).

## 3. Benefícios de cada plano (texto para a página de preços)

| | Gratuito | Professor | Escola |
|---|---|---|---|
| Aulas com projeção | 9 (Iniciantes) | 28 | 28 |
| Apostila | Assuntos de Iniciantes | Completa + Complementar | Completa + Complementar |
| Material de apoio e planos de aula | — | Todos | Todos |
| Materiais para imprimir | 4 de amostra | 23 | 23 |
| Aprenda a Jogar / Ensinar | Parte 1 de cada | Completos | Completos |
| Pratique Xadrez | Sim (mate em 1 e 2 com limite) | Sem limite | Sem limite |
| Turmas | 1 | Sem limite | Sem limite, por professor |
| Provas, revisão, acompanhamento | — | Sim | Sim |
| Ferramentas do professor | — | Sim | Sim |
| Contas de professor | 1 | 1 | Várias (a definir) |
| Preço | Grátis | a definir | a definir |

## 4. Antes de começar a cobrar (pendências técnicas e legais)

1. **Direitos da apostila.** Confirmar por escrito que a apostila "Aprendendo a jogar Xadrez – Básico para professores" pode ser usada num produto pago (quem é o autor/dono e em que condições). É o ponto mais importante: todo o conteúdo oficial vem dela.
2. **Proteger o conteúdo exclusivo de verdade.** Hoje o conteúdo está nos arquivos do site (`js/content/...`): esconder na tela não basta, porque quem abre o código consegue ler. O conteúdo pago precisa sair do site e ir para o banco (Supabase), entregue só a quem tem plano ativo (regras RLS, como já é feito com as turmas).
3. **Campo de plano na conta.** Acrescentar o plano e a validade em `profiles` e conferir no banco (não só na tela).
4. **Pagamento.** Escolher o meio (assinatura mensal/anual, Pix, cartão) e o serviço que cobra e avisa o site quando o pagamento entra.
5. **Documentos.** Termos de uso, política de privacidade (LGPD: o site guarda nome de usuário e e-mail do professor; os alunos não têm nome, só número) e política de cancelamento e reembolso.
6. **E-mail próprio** (SMTP) para confirmação de conta e recuperação de senha: o envio gratuito do Supabase manda poucos e-mails por hora.
7. **Licenças de terceiros.** Stockfish (GPL) e chess.js (BSD) podem ser usados em produto pago, mantendo os avisos de licença; os mates de partidas reais vêm do Lichess (CC0, livre). Ver "Licença de terceiros" no LEIA-ME.
8. **Nota fiscal** e enquadramento (MEI ou outro): conferir com um contador.

## 5. Apresentação comercial (rascunho)

**Reino do Xadrez: a aula de xadrez pronta, do planejamento à avaliação.**

Para professores e instrutores de xadrez nas escolas, do 1º ano ao Ensino Médio.

**O problema.** Preparar uma aula de xadrez para crianças toma tempo: montar posições, explicar do jeito certo para cada idade, criar exercícios, corrigir, acompanhar a turma.

**O que o Reino do Xadrez faz.**
- **Projete e ensine.** 28 aulas prontas para projetar, com explicação, demonstração no tabuleiro e perguntas para a turma, seguindo a apostila oficial do início ao fim.
- **Prepare em minutos.** Plano de aula para a faixa etária e a duração da sua aula, material de apoio com o que explicar e como explicar, e os pontos em que os alunos costumam errar.
- **Imprima o que precisar.** Apostilas do aluno, atividades para colorir, caça-palavras, folhas de exercícios com gabarito, avaliações, cartazes e certificados.
- **Acompanhe cada turma.** Marque as aulas dadas, gere atividades e provas dos assuntos já vistos e veja o que a turma precisa revisar.
- **Treine todo dia.** Desafio do dia, exercícios que mudam a cada vez, jogos e problemas de xeque-mate de partidas reais.
- **Funciona na sala.** Atalhos para projetar, modo sala escura, letra maior e funciona com internet fraca.

**Comece grátis.** As 9 aulas de Iniciantes, o Pratique Xadrez e uma turma, sem pagar nada. Quando quiser o curso completo, os planos e os materiais, escolha o plano Professor ou o plano Escola.

**Chamada:** Criar conta grátis.

> Depoimentos, números de usuários e preços entram aqui só quando existirem de verdade.
