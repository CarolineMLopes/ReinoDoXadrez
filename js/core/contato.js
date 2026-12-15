// Contato de quem visita a página inicial com a professora.
// As mensagens do formulário chegam neste e-mail pelo FormSubmit (formsubmit.co), sem servidor próprio.
// Na primeira mensagem, o FormSubmit manda para este e-mail um link de ativação: é só clicar uma vez.
// Para trocar o e-mail, mude aqui (e ative de novo com o novo endereço).
export const CONTATO_EMAIL = 'producoes.cml.98@gmail.com';
export const ASSUNTO_CONTATO = 'Contato pelo site Reino do Xadrez';
const ENVIO = `https://formsubmit.co/ajax/${CONTATO_EMAIL}`;

/** Link mailto: com o assunto já preenchido (usado quando não há WhatsApp). */
export const mailtoContato = (assunto = ASSUNTO_CONTATO) => `mailto:${CONTATO_EMAIL}?subject=${encodeURIComponent(assunto)}`;

/**
 * Envia a mensagem do formulário para o e-mail da professora.
 * Resolve com { ativacao: true } quando o FormSubmit ainda espera a ativação do e-mail
 * (a mensagem fica guardada e chega depois da ativação).
 */
export async function enviarContato({ email, assunto, mensagem, robo = '' }) {
  let res;
  // o FormSubmit às vezes demora (até ~40 s); depois de 90 s desiste com aviso claro
  const limite = new AbortController();
  const relogio = setTimeout(() => limite.abort(), 90000);
  try {
    res = await fetch(ENVIO, {
      method: 'POST', signal: limite.signal,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        _subject: `Reino do Xadrez: ${assunto}`,
        _template: 'table',
        _captcha: 'false',
        _honey: robo, // campo escondido: só robôs preenchem, e o FormSubmit descarta
        email, // vira o "responder para" do e-mail
        Assunto: assunto,
        Mensagem: mensagem,
        Página: location.origin,
      }),
    });
  } catch (e) {
    clearTimeout(relogio);
    throw new Error(e.name === 'AbortError' ? 'O envio demorou demais.' : 'Não foi possível enviar agora. Confira a internet e tente de novo.');
  }
  let data = null;
  try { data = await res.json(); } catch { /* resposta sem JSON */ }
  clearTimeout(relogio);
  if (res.ok && String(data?.success) === 'true') return { ativacao: false };
  if (/activat/i.test(data?.message ?? '')) {
    console.info('Contato: o FormSubmit pede a ativação do e-mail', CONTATO_EMAIL, '(link enviado para esse e-mail).');
    return { ativacao: true };
  }
  throw new Error('A mensagem não foi enviada. Tente de novo em alguns minutos.');
}
