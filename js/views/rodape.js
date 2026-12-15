// Rodapé do site: marca, navegação, recursos e contato (e-mail e Feedback; sem dados inventados).
import { h, icon } from '../core/dom.js';
import { CONTATO_EMAIL, mailtoContato } from '../core/contato.js';

const LOGADO = [
  ['Aulas', '#/'], ['Perguntas', '#/exercicios'], ['Área do professor', '#/professor'],
  ['Pratique Xadrez', '#/pratique'], ['Tabuleiro', '#/tabuleiro'], ['Apostila', '#/apostila'],
];
const RECURSOS = ['Aulas para projetar em sala', 'Material de apoio ao professor', 'Apostila oficial de 10 páginas', 'Atividades, provas e acompanhamento'];

/**
 * links: [[rótulo, href | função]] da coluna de navegação (padrão: menu do site).
 * onFeedback: abre o formulário (quem está logado). onLogin: abre o acesso (página pública).
 */
export function siteFooter({ links = LOGADO, onFeedback, onLogin } = {}) {
  const link = ([label, to]) => h('li', {}, typeof to === 'function'
    ? h('a', { href: '#', onclick: to }, label)
    : h('a', { href: to }, label));
  const contato = onFeedback
    ? [h('p', {}, 'Sugestões, dúvidas ou algum problema no site? Mande uma mensagem: ela fica registrada para ser respondida e corrigida.'),
      h('button', { class: 'btn small', type: 'button', onclick: onFeedback }, icon('chat'), 'Enviar feedback')]
    : [h('p', {}, 'Já tem conta? Entre e use o botão Feedback, no alto da página, para enviar sugestões, dúvidas ou relatar problemas.'),
      onLogin && h('button', { class: 'btn small', type: 'button', onclick: () => onLogin('entrar') }, 'Entrar')];

  return h('footer', { class: 'site-footer' },
    h('div', { class: 'site-footer-in' },
      h('div', { class: 'footer-brand' },
        h('div', { class: 'footer-logo' }, h('img', { src: 'assets/icone.svg', alt: '' }), h('strong', {}, 'Reino do Xadrez')),
        h('p', {}, 'Material de aula de xadrez para professores: aulas, apoio, atividades e provas baseados na apostila oficial.')),
      h('nav', { class: 'footer-col', 'aria-label': 'Rodapé' }, h('h2', {}, 'Navegação'), h('ul', {}, links.map(link))),
      h('div', { class: 'footer-col' }, h('h2', {}, 'Recursos'), h('ul', {}, RECURSOS.map(r => h('li', {}, r)))),
      h('div', { class: 'footer-col footer-contact' }, h('h2', {}, 'Contato'),
        h('a', { class: 'footer-email', href: mailtoContato() }, icon('mail'), h('span', {}, CONTATO_EMAIL)), ...contato)),
    h('div', { class: 'footer-base' },
      h('span', {}, `© ${new Date().getFullYear()} CML Produções · Reino do Xadrez`),
      h('span', {}, 'Feito para quem ensina xadrez nas escolas.')));
}
