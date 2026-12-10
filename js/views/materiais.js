// Materiais Didáticos: #/materiais lista os materiais por categoria; #/materiais/:id mostra as folhas
// como vão sair no papel, com as opções (gabarito, nomes) e o botão de imprimir.
// Só estas páginas (e a folha de anotação e as provas) podem ser impressas.
import { h, icon } from '../core/dom.js';
import { turmas, hasNames } from '../core/turmas.js';
import { pieceEl } from '../components/pieces.js';
import { CATEGORIAS, MATERIAIS, materialPorId } from '../materiais/index.js';
import { materialLiberado, etiquetaPlano } from '../core/planos.js';

const ICONE = { apostilas: 'book', ludicas: 'hand', exercicios: 'target', avaliacoes: 'check', impressao: 'print' };

export function materiaisView() {
  const cartao = m => h('a', { class: 'card card-link mat-card', href: m.link ?? `#/materiais/${m.id}` },
    h('div', { class: 'mat-card-top' },
      h('span', { class: 'mat-card-ic', 'aria-hidden': 'true' }, icon(ICONE[m.cat.id])),
      h('h3', {}, m.titulo)),
    h('p', {}, m.resumo),
    h('div', { class: 'card-foot mat-card-foot' },
      h('div', { class: 'cluster' },
        !materialLiberado(m.id) && etiquetaPlano('essencial'),
        m.publico && h('span', { class: 'badge' }, m.publico),
        !m.semGabarito && !m.link && h('span', { class: 'badge ok' }, 'Com gabarito')),
      h('span', { class: 'card-go' }, m.link ? 'Abrir' : 'Ver e imprimir', icon('next'))));

  return h('div', { class: 'wrap enter stack' },
    h('a', { class: 'back', href: '#/professor' }, icon('back'), 'Área do professor'),
    h('section', { class: 'hero' },
      h('div', { class: 'hero-text' },
        h('p', { class: 'hero-eyebrow' }, 'Biblioteca para imprimir'),
        h('h1', {}, 'Materiais ', h('span', {}, 'didáticos')),
        h('p', {}, 'Apostilas, atividades, exercícios, avaliações e materiais para a sala, prontos para imprimir em A4. Veja a folha na tela, escolha se quer o gabarito e imprima.'),
        h('ul', { class: 'hero-facts' },
          h('li', {}, h('strong', {}, MATERIAIS.length), 'materiais'),
          h('li', {}, h('strong', {}, CATEGORIAS.length), 'categorias'),
          h('li', {}, h('strong', {}, 'A4'), 'pronto para imprimir'))),
      h('div', { class: 'hero-pieces', 'aria-hidden': 'true' }, ['wN', 'wB', 'wQ', 'wR', 'wP'].map(pieceEl))),
    h('ol', { class: 'flow learn-how' },
      h('li', {}, h('strong', {}, 'Escolha'), h('span', {}, 'Um material da lista, para a sua turma.')),
      h('li', {}, h('strong', {}, 'Confira'), h('span', {}, 'As folhas aparecem na tela como vão sair no papel.')),
      h('li', {}, h('strong', {}, 'Ajuste'), h('span', {}, 'Com ou sem gabarito; no certificado, os nomes dos alunos.')),
      h('li', {}, h('strong', {}, 'Imprima'), h('span', {}, 'Em A4. Cada folha começa numa página nova.'))),
    CATEGORIAS.map(c => h('section', { class: 'panel', id: `cat-${c.id}` },
      h('div', { class: 'section-head' }, h('h2', {}, c.titulo), h('p', {}, c.texto)),
      h('div', { class: 'mat-grid' }, MATERIAIS.filter(m => m.cat.id === c.id).map(cartao)))));
}

export function materialView({ id }) {
  const m = materialPorId(id);
  if (!m || m.link) return null;
  const doc = h('div', { class: 'mat-doc' });
  const contagem = h('small', { class: 'mat-contagem' });
  const gab = m.semGabarito ? null : h('input', { type: 'checkbox', checked: true });
  const nomes = !m.nomes ? null : h('textarea', { rows: 5, placeholder: 'Um nome por linha. Deixe vazio para sair um certificado em branco.' });

  const desenhar = () => {
    const folhas = m.gerar({ nomes: nomes ? nomes.value.split('\n').map(s => s.trim()).filter(Boolean) : [] });
    doc.replaceChildren(...folhas);
    doc.classList.toggle('sem-gabarito', gab ? !gab.checked : false);
    const n = [...doc.children].filter(f => gab?.checked || f.dataset.tipo !== 'gabarito').length;
    contagem.textContent = `${n} ${n === 1 ? 'folha' : 'folhas'} para imprimir`;
  };
  gab?.addEventListener('change', desenhar);
  nomes?.addEventListener('input', desenhar);
  desenhar();

  return h('div', { class: 'wrap enter stack mat-page' },
    h('a', { class: 'back no-print', href: '#/materiais' }, icon('back'), 'Materiais didáticos'),
    h('header', { class: 'page-header no-print' }, h('div', {},
      h('p', { class: 'learn-eyebrow' }, `${m.cat.titulo}${m.publico ? ` · ${m.publico}` : ''}`),
      h('h1', {}, m.titulo), h('p', {}, m.resumo))),
    h('section', { class: 'panel no-print mat-opcoes' },
      h('div', { class: 'mat-opcoes-in' },
        gab && h('div', { class: 'check-card' }, h('label', {}, gab, h('span', {}, h('strong', {}, 'Incluir o gabarito'), h('small', {}, 'Sai numa folha separada, no fim.')))),
        nomes && h('label', { class: 'field' }, 'Nomes dos alunos', nomes),
        // certificado: preencher com os nomes cadastrados de uma turma
        nomes && turmas.all().some(hasNames) && h('label', { class: 'field' }, 'Usar os nomes da turma',
          h('select', { onchange: e => { const tt = turmas.get(e.target.value); if (!tt) return; nomes.value = tt.nomes.map(n => (n ?? '').trim()).filter(Boolean).join('\n'); desenhar(); } },
            h('option', { value: '' }, 'Escolha a turma…'), turmas.all().filter(hasNames).map(tt => h('option', { value: tt.id }, tt.name)))),
        h('div', { class: 'mat-opcoes-acao' }, contagem,
          h('button', { class: 'btn', type: 'button', onclick: () => window.print() }, icon('print'), 'Imprimir')))),
    doc);
}
