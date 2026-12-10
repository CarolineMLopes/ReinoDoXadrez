// Materiais para impressão: tabuleiro de papel, peças para recortar, cartazes e certificado.
import { h } from '../core/dom.js';
import { pieceSvg, pieceOutline } from '../components/pieces.js';
import { folha, p, grade, svg, figura, inline } from './papel.js';

// ---------- tabuleiro e peças ----------
const EXERCITO = ['K', 'Q', 'Q', 'R', 'R', 'B', 'B', 'N', 'N', 'P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'];
const recortar = cor => h('div', { class: 'mat-recorte' }, EXERCITO.map(t => h('div', {}, svg(cor === 'w' ? pieceOutline(t) : pieceSvg(`b${t}`)))));

function tabuleiro() {
  return [
    folha({ titulo: 'Tabuleiro de xadrez', aluno: false, sub: 'Cole numa folha de papelão para ficar firme. Confira: a casa do canto de baixo, à direita, é **clara**.' }, grade({ cinza: true })),
    folha({ titulo: 'Peças brancas para recortar', aluno: false, sub: 'Recorte nas linhas. São 16 peças e uma **dama extra** para a promoção. Pinte se quiser.' }, recortar('w')),
    folha({ titulo: 'Peças pretas para recortar', aluno: false, sub: 'Recorte nas linhas. São 16 peças e uma **dama extra** para a promoção.' }, recortar('b')),
  ];
}

// ---------- cartazes ----------
const cartaz = (nome, ...corpo) => folha({ titulo: nome, aluno: false, cls: 'mat-cartaz' }, ...corpo);
const CONDUTA = [
  'Para jogar um jogo de xadrez, deve estar em **silêncio**.',
  '**Peça tocada, peça mexida.**',
  'Não encostar na peça do outro, **apenas quando for capturar**.',
  'Se for arrumar a peça, tem que **pedir licença**.',
  'Antes de começar a partida, cumprimentar o colega desejando **“bom jogo”**.',
  'As **brancas** podem começar a jogar.',
];
const VALORES = [['P', 'Peão', '1 ponto'], ['N', 'Cavalo', '3 pontos'], ['B', 'Bispo', '3 pontos'], ['R', 'Torre', '5 pontos'], ['Q', 'Dama', '10 pontos'], ['K', 'Rei', 'Sem valor de troca']];

function cartazes() {
  return [
    cartaz('Regras de conduta do jogador',
      h('ol', { class: 'mat-cartaz-lista' }, CONDUTA.map(f => h('li', {}, inline(f)))),
      h('p', { class: 'mat-cartaz-destaque' }, inline('O jogo é individual: **ninguém dá dica na partida do colega.**'))),
    cartaz('Quanto vale cada peça',
      h('div', { class: 'mat-valores' }, VALORES.map(([t, n, v]) => h('figure', {}, svg(pieceOutline(t)), h('figcaption', {}, h('strong', {}, n), h('span', {}, v)))))),
    cartaz('Xeque! Como salvar o rei?',
      p('Quando o rei está em **xeque**, ele precisa ser salvo **no mesmo lance**. Existem três defesas:'),
      h('div', { class: 'mat-defesas' },
        figura('k3r3/8/8/8/8/8/8/4K3 w - - 0 1', { arrows: [['e1', 'd2']], legenda: '**1. Fugir:** o rei vai para uma casa segura.' }),
        figura('k3r3/8/8/8/8/8/3B4/4K3 w - - 0 1', { arrows: [['d2', 'e3']], legenda: '**2. Cobrir:** uma peça entra no meio.' }),
        figura('k7/8/8/8/4r3/8/5N2/4K3 w - - 0 1', { arrows: [['f2', 'e4']], legenda: '**3. Capturar:** alguém captura quem ataca.' })),
      h('p', { class: 'mat-cartaz-destaque' }, inline('Se nenhuma defesa funcionar, é **xeque-mate**: fim de jogo!'))),
  ];
}

// ---------- certificado ----------
function certificado({ nomes = [] } = {}) {
  const lista = nomes.length ? nomes : [''];
  return lista.map(nome => folha({ aluno: false, paisagem: true, cls: 'mat-certificado' },
    h('div', { class: 'mat-cert' },
      h('p', { class: 'mat-cert-sobre' }, 'Reino do Xadrez'),
      h('h2', {}, 'Certificado'),
      h('p', {}, 'Certificamos que'),
      h('p', { class: 'mat-cert-nome' }, nome || ' '),
      h('p', {}, 'participou das aulas de xadrez, aprendeu as regras do jogo e mostrou dedicação, respeito ao adversário e vontade de pensar antes de jogar.'),
      h('div', { class: 'mat-cert-pecas', 'aria-hidden': 'true' }, ['K', 'Q', 'R', 'B', 'N', 'P'].map(t => svg(pieceOutline(t)))),
      h('div', { class: 'mat-cert-assina' },
        h('span', {}, h('i'), 'Professor(a)'), h('span', {}, h('i'), 'Escola'), h('span', {}, h('i'), 'Data')))));
}

export const IMPRESSAO = [
  { id: 'tabuleiro-pecas', titulo: 'Tabuleiro e peças de papel', publico: 'Todas as idades', resumo: 'Tabuleiro A4 com letras e números e as peças brancas e pretas para recortar, com uma dama extra.', semGabarito: true, gerar: tabuleiro },
  { id: 'cartazes', titulo: 'Cartazes para a sala', publico: 'Todas as idades', resumo: 'As regras de conduta, o valor das peças e as três defesas do xeque, em letras grandes.', semGabarito: true, gerar: cartazes },
  { id: 'certificado', titulo: 'Certificado de participação', publico: 'Fim do curso', resumo: 'Folha deitada, um por aluno: escreva os nomes e saem todos prontos para assinar.', semGabarito: true, nomes: true, gerar: certificado },
  { id: 'anotacao', titulo: 'Folha de anotação de partidas', publico: '6º ano em diante', resumo: 'Folha A5 com 60 lances, duas por página, para anotar as partidas.', link: '#/atividades/anotacao' },
];
