# Reino do Xadrez: regras para criar e atualizar o site

Valem para toda mudança neste projeto, sem a professora precisar repetir.

## 1. Aulas e Apostila sempre juntas

Sempre que um conteúdo sobre um assunto for **modificado, adicionado ou removido**, procurar esse assunto nos dois lugares e atualizar os dois no mesmo trabalho, para dizerem a mesma coisa. Vale nos dois sentidos: pedido feito "na apostila" muda a aula, e pedido feito "na aula" muda a apostila.

- **Aulas (slides):** `js/content/oficial/licoes.js`, `js/content/em1/`, `js/content/em2/` (telas, demos e perguntas).
- **Apostila:** `js/content/oficial/apostila-texto.js`; a parte Complementar está em `js/content/apostila/novos.js` e `avancado.js`.
- **Também conferir:** o curso "Aprenda a ensinar" (`js/content/ensinar/`), se o assunto aparecer lá.
- A apostila básica de 10 páginas é a fonte oficial; o que for além dela fica em "Complementar". Na apostila, as caixas são só "Atenção:" e "Dica:".
- Depois de mudar o conteúdo, rodar o validador (`await (await import('/js/dev/validar.js')).validar()` no navegador) e esperar 0 problemas.
- No resumo final, dizer o que mudou em cada lugar (aula e apostila).

## 2. Aulas visuais e didáticas para crianças

A aba Aulas é projetada para crianças. Todo conteúdo novo ou alterado nos slides deve ser:

- **Curto:** frases curtas, uma ideia por tela; tópicos diretos em vez de parágrafos.
- **Com destaques em negrito** nas palavras-chave (no texto das telas, `**assim**` vira negrito).
- **Sem emojis:** a professora acha artificial. Não colocar emojis nos slides; para destacar, usar negrito e o próprio tabuleiro (casas marcadas, setas).
- **Visual:** sempre que der, mostrar no tabuleiro (casas marcadas, setas, demonstração do lance) em vez de só explicar com palavras.
- **Legível de longe:** o texto precisa ser lido no projetor, do fundo da sala.

Isso vale para os slides. A apostila continua em texto corrido, para o professor ler.

## 3. Design no nível Awwwards, com CTA

Sempre que o assunto for design (tela nova, redesenho, ajuste visual, animação):

- Mirar no **nível de premiação do Awwwards**: composição editorial, hierarquia clara, tipografia expressiva (Lora nos títulos, Inter no texto), movimento com propósito e acabamento cuidadoso.
- Toda tela tem um **CTA principal claro** (o que o professor deve fazer a seguir), diferente dos CTAs secundários, com texto que diz a ação ("Projetar", "Abrir a apostila"), sem botão decorativo e sem urgência falsa.
- Usar a direção de arte "B · Sala de projeção" e o design system: tokens de `css/tokens.css`, componentes de `css/ds.css`, camada de palco em `css/sala.css` e animações em `css/movimento.css`. Paleta: verde-escuro, dourado e branco; nada fora dela.
- Sempre **responsivo** (celular, tablet, computador e projetor), **acessível** (contraste, foco visível, alvos de toque de 44 px ou mais) e respeitando "reduzir movimento".
- Antes de entregar, conferir no navegador em 3 tamanhos e sem erros no console.
- Quando houver necessidade de validação, mostrar alternativas e esperar a aprovação antes da versão definitiva.

## Ao terminar qualquer mudança

- Commitar e gerar a pasta do Netlify a partir de um worktree limpo do HEAD (`gerar-netlify.ps1 -SemZip`). O zip é a professora quem faz.
- Nunca editar `xadrez-netlify` à mão e nunca apagar as worktrees em `.claude/`.
