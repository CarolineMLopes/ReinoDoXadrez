// Formulário "Fale com a gente" da página inicial: quem visita escreve, e a mensagem chega no e-mail da professora.
import { h, icon } from '../core/dom.js';
import { openDialog } from '../components/ui.js';
import { CONTATO_EMAIL, enviarContato } from '../core/contato.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function abrirContato() {
  const email = h('input', { type: 'email', name: 'email', required: true, autocomplete: 'email', maxlength: 120, placeholder: 'voce@escola.com.br' });
  const assunto = h('input', { name: 'assunto', required: true, maxlength: 120, placeholder: 'Ex.: Planos para a minha escola' });
  const mensagem = h('textarea', { name: 'mensagem', required: true, rows: 6, maxlength: 4000, placeholder: 'Escreva aqui o que você quer falar.' });
  // armadilha para robôs: fica fora da tela e do teclado; pessoas não veem
  const robo = h('input', { name: '_honey', tabindex: '-1', autocomplete: 'off', class: 'contato-robo', 'aria-hidden': 'true' });
  const msg = h('p', { class: 'callout danger', role: 'alert', hidden: true });
  const espera = h('p', { class: 'muted small', role: 'status', hidden: true }, 'Enviando… pode levar até um minuto. Não feche esta janela.');
  const erro = texto => { msg.hidden = false; msg.textContent = texto; };

  const origem = document.activeElement; // ao fechar, o foco volta ao botão que abriu
  openDialog(close => {
    const enviar = h('button', { class: 'btn', type: 'submit' }, icon('mail'), 'Enviar mensagem');
    const form = h('form', { class: 'dialog-body auth-form contato-form', novalidate: true, onsubmit: async e => {
      e.preventDefault();
      msg.hidden = true;
      const dados = { email: email.value.trim(), assunto: assunto.value.trim(), mensagem: mensagem.value.trim(), robo: robo.value };
      if (!EMAIL_RE.test(dados.email)) { email.focus(); return erro('Escreva o seu e-mail completo, para podermos responder.'); }
      if (dados.assunto.length < 2) { assunto.focus(); return erro('Escreva o assunto.'); }
      if (dados.mensagem.length < 5) { mensagem.focus(); return erro('Escreva a sua mensagem.'); }
      enviar.disabled = true; enviar.textContent = 'Enviando…';
      const aviso = setTimeout(() => { espera.hidden = false; }, 4000);
      try {
        await enviarContato(dados);
        clearTimeout(aviso);
        form.replaceChildren(
          h('div', { class: 'contato-ok', role: 'status' }, icon('check')),
          h('h2', {}, 'Mensagem enviada!'),
          h('p', {}, `Obrigado pelo contato. A resposta chega no e-mail ${dados.email}.`),
          h('div', { class: 'dialog-actions' }, h('button', { class: 'btn', type: 'button', onclick: close }, 'Fechar')));
        form.querySelector('button')?.focus();
      } catch (err) {
        clearTimeout(aviso); espera.hidden = true;
        erro(`${err.message} Se preferir, escreva direto para ${CONTATO_EMAIL}.`);
        enviar.disabled = false; enviar.replaceChildren(icon('mail'), 'Enviar mensagem');
      }
    } },
    h('h2', {}, 'Fale com a gente'),
    h('p', { class: 'muted small' }, 'Dúvidas, sugestões ou planos para a sua escola: responderemos no seu e-mail.'),
    h('div', { class: 'field' }, h('span', {}, 'Para'), h('p', { class: 'contato-para' }, icon('mail'), CONTATO_EMAIL)),
    h('label', { class: 'field' }, 'Seu e-mail', email),
    h('label', { class: 'field' }, 'Assunto', assunto),
    h('label', { class: 'field' }, 'Mensagem', mensagem),
    robo, espera, msg,
    h('div', { class: 'dialog-actions' },
      h('button', { class: 'btn plain', type: 'button', onclick: close }, 'Cancelar'),
      enviar));
    setTimeout(() => email.focus(), 50);
    return form;
  });
  document.querySelector('dialog[open]:last-of-type')?.addEventListener('close', () => origem?.focus?.());
}
