// Contato da professora com quem visita o site. Por enquanto é o e-mail pessoal;
// quando houver um e-mail do site, basta trocar aqui (vale para o botão flutuante e para a página inicial).
export const CONTATO_EMAIL = 'caroline.mlopes98@gmail.com';
export const ASSUNTO_CONTATO = 'Contato pelo site Reino do Xadrez';

/** Link mailto: com o assunto já preenchido. */
export const mailtoContato = (assunto = ASSUNTO_CONTATO) => `mailto:${CONTATO_EMAIL}?subject=${encodeURIComponent(assunto)}`;
