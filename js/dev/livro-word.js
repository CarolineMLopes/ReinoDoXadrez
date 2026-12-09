// Livro em Word (.docx) da apostila, para a professora editar o texto (só local; js/dev fica fora da Netlify).
// O Chrome abre js/dev/livro-word.html, monta todas as partes do .docx e deixa tudo em #saida (base64 de um JSON
// { caminho: { text } | { b64 } }); o gerar-livro-word.ps1 grava essas partes num .zip com extensão .docx.
import { diagram } from '../components/diagram.js';
import { TITULO, SECOES } from '../content/oficial/apostila-texto.js';
import { SECOES_COMPLEMENTAR } from '../content/complementar-texto.js';
import { comExtras } from './livro.js';

const VERDE = '0B4A3A';
const OURO = 'C99A2E';
const LARGURA = 9638; // A4 (11906) menos 2 cm de cada lado, em twips
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// **negrito** e *itálico* → runs
const partes = text => String(text).split('**').flatMap((p, i) => p.split('*').map((q, j) => ({ t: q, b: i % 2 === 1, i: j % 2 === 1 }))).filter(x => x.t);
const run = (t, { b, i, cor, sz } = {}) => `<w:r><w:rPr>${b ? '<w:b/>' : ''}${i ? '<w:i/>' : ''}${cor ? `<w:color w:val="${cor}"/>` : ''}${sz ? `<w:sz w:val="${sz}"/>` : ''}</w:rPr><w:t xml:space="preserve">${esc(t)}</w:t></w:r>`;
const runs = (text, o = {}) => partes(text).map(x => run(x.t, { ...o, b: o.b || x.b, i: x.i })).join('');
const par = (conteudo, ppr = '') => `<w:p><w:pPr>${ppr}</w:pPr>${conteudo}</w:p>`;
const estilo = id => `<w:pStyle w:val="${id}"/>`;
const quebra = '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';

// listas: um "num" por lista numerada, para cada uma recomeçar do 1
let nums = [];
const novaLista = ordenada => { nums.push(ordenada ? 2 : 1); return nums.length + 1; };

// imagens dos diagramas (PNG feito do SVG)
const imagens = [];
async function png(fen, o) {
  const div = diagram(fen, o);
  const svg = div.querySelector('svg');
  svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  svg.setAttribute('width', '688'); svg.setAttribute('height', '696');
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' }));
  const img = new Image();
  await new Promise((ok, erro) => { img.onload = ok; img.onerror = erro; img.src = url; });
  const c = document.createElement('canvas'); c.width = 688; c.height = 696;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 688, 696); g.drawImage(img, 0, 0);
  URL.revokeObjectURL(url);
  imagens.push(c.toDataURL('image/png').split(',')[1]);
  return imagens.length; // número da imagem (rId = img<n>)
}
const EMU_CM = 360000;
function desenho(n, cm) {
  const cx = Math.round(cm * EMU_CM); const cy = Math.round(cx * 174 / 172);
  return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${n}" name="Diagrama ${n}"/>`
    + '<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">'
    + `<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${n}" name="diagrama${n}.png"/><pic:cNvPicPr/></pic:nvPicPr>`
    + `<pic:blipFill><a:blip r:embed="img${n}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>`
    + `<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic>`
    + '</a:graphicData></a:graphic></wp:inline></w:drawing></w:r>';
}

const SEM_BORDA = '<w:tblBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders>';
const celula = (w, conteudo, extra = '') => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${extra}</w:tcPr>${conteudo}</w:tc>`;

// diagramas seguidos: tabela sem bordas, até 3 por linha
async function figuras(lista) {
  const out = [];
  const n = lista.length === 4 ? 2 : Math.min(lista.length, 3);
  const cm = n === 1 ? 7.5 : n === 2 ? 7 : 5.3;
  const w = Math.floor(LARGURA / n);
  for (let k = 0; k < lista.length; k += n) {
    const linha = lista.slice(k, k + n);
    const cels = [];
    for (const b of linha) {
      const id = await png(b.fen, { arrows: b.arrows ?? [], ring: b.ring ?? [], shade: b.shade ?? [], labels: b.labels ?? {} });
      cels.push(celula(w, par(desenho(id, cm), '<w:keepNext/><w:jc w:val="center"/>') + par(runs(b.legenda), estilo('Legenda'))));
    }
    while (cels.length < n) cels.push(celula(w, '<w:p/>'));
    out.push(`<w:tbl><w:tblPr><w:tblW w:w="${w * n}" w:type="dxa"/><w:jc w:val="center"/>${SEM_BORDA}<w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>${Array(n).fill(`<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid><w:tr><w:trPr><w:cantSplit/></w:trPr>${cels.join('')}</w:tr></w:tbl>`);
  }
  return out;
}

// largura das colunas pelo tamanho médio do texto
function colunas(t) {
  const n = t.head.length;
  const peso = t.head.map((h, c) => Math.min(60, Math.max(8, ...[h, ...t.rows.map(r => r[c])].map(x => String(x).length * 0.6), [h, ...t.rows.map(r => r[c])].reduce((s, x) => s + String(x).length, 0) / (t.rows.length + 1))));
  const total = peso.reduce((a, b) => a + b, 0);
  const ws = peso.map(p => Math.floor(LARGURA * p / total));
  ws[n - 1] += LARGURA - ws.reduce((a, b) => a + b, 0);
  return ws;
}
function tabela(t) {
  const ws = colunas(t);
  const borda = '<w:tcBorders><w:bottom w:val="single" w:sz="4" w:color="CFDAD6"/></w:tcBorders>';
  const cab = `<w:tr><w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>${t.head.map((c, i) => celula(ws[i], par(runs(c, { b: true, cor: 'FFFFFF' }), estilo('Tabela')), `<w:shd w:val="clear" w:color="auto" w:fill="${VERDE}"/>`)).join('')}</w:tr>`;
  const linhas = t.rows.map(r => `<w:tr><w:trPr><w:cantSplit/></w:trPr>${r.map((c, i) => celula(ws[i], par(runs(c), estilo('Tabela')), borda)).join('')}</w:tr>`).join('');
  return `<w:tbl><w:tblPr><w:tblW w:w="${LARGURA}" w:type="dxa"/>${SEM_BORDA}<w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="60" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:bottom w:w="60" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${ws.map(w => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${cab}${linhas}</w:tbl>` + par('', '<w:spacing w:after="0"/>');
}

const BLOCO = {
  p: b => par(runs(b.text)),
  h4: b => par(runs(b.text), estilo('Heading2')),
  ul: b => { const id = novaLista(false); return b.items.map(x => par(runs(x), `${estilo('ListParagraph')}<w:numPr><w:ilvl w:val="0"/><w:numId w:val="${id}"/></w:numPr>`)).join(''); },
  ol: b => { const id = novaLista(true); return b.items.map(x => par(runs(x), `${estilo('ListParagraph')}<w:numPr><w:ilvl w:val="0"/><w:numId w:val="${id}"/></w:numPr>`)).join(''); },
  table: tabela,
  nota: b => par(runs(b.text), estilo('Nota')),
};

async function corpo(blocos) {
  const out = [];
  let figs = [];
  const fecha = async () => { if (figs.length) out.push(...(await figuras(figs))); figs = []; };
  for (const b of blocos) {
    if (b.k === 'dia') figs.push(b);
    else { await fecha(); out.push(BLOCO[b.k](b)); }
  }
  await fecha();
  return out.join('');
}

async function documento() {
  const [titulo, sub] = TITULO.split(' – ');
  const capaImg = await png('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', {});
  let xml = par(run('REINO DO XADREZ', { b: true, cor: OURO, sz: 24 }), '<w:spacing w:before="1600" w:after="200"/><w:jc w:val="center"/>')
    + par(run(titulo), estilo('Title')) + par(run(sub ?? ''), estilo('Title'))
    + par(run('Livro do professor, com diagramas explicativos', { sz: 28 }), '<w:spacing w:before="200" w:after="600"/><w:jc w:val="center"/>')
    + par(desenho(capaImg, 9), '<w:jc w:val="center"/>')
    + par(run('Material de uso do professor.', { cor: '5D6B67', sz: 18 }), '<w:spacing w:before="600"/><w:jc w:val="center"/>')
    + quebra
    + par(run('Sumário'), estilo('TOCHeading'))
    + '<w:p><w:r><w:fldChar w:fldCharType="begin" w:dirty="true"/></w:r><w:r><w:instrText xml:space="preserve"> TOC \\o "1-1" \\h \\z \\u </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r>'
    + `<w:r><w:t>Para mostrar o sumário com as páginas, clique aqui com o botão direito e escolha “Atualizar campo”.</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p>`;
  let n = 0;
  for (const [rot, nome, secoes] of [['Parte 1', 'A apostila', SECOES], ['Parte 2', 'Complementar', SECOES_COMPLEMENTAR]]) {
    xml += par(run(rot.toUpperCase(), { b: true, cor: OURO, sz: 26 }), '<w:pageBreakBefore/><w:spacing w:before="4800" w:after="120"/><w:jc w:val="center"/>')
      + par(run(nome), estilo('Parte'));
    for (const s of secoes) {
      n += 1;
      xml += par(run(`${n}. `, { cor: OURO }) + run(s.titulo), estilo('Heading1'))
        + (s.pag ? par(run(`Apostila, ${s.pag}`, { i: true, cor: '6B7A76', sz: 18 })) : '')
        + await corpo(comExtras(s));
    }
  }
  const sect = '<w:sectPr><w:footerReference w:type="default" r:id="rodape"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/><w:titlePg/></w:sectPr>';
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><w:body>${xml}${sect}</w:body></w:document>`;
}

const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri" w:eastAsia="Calibri"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="pt-BR"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/><w:pPr><w:jc w:val="both"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:before="0" w:after="60"/><w:jc w:val="center"/></w:pPr><w:rPr><w:rFonts w:ascii="Georgia" w:hAnsi="Georgia"/><w:b/><w:color w:val="${VERDE}"/><w:sz w:val="56"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Parte"><w:name w:val="Parte"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:before="0" w:after="0"/><w:jc w:val="center"/></w:pPr><w:rPr><w:rFonts w:ascii="Georgia" w:hAnsi="Georgia"/><w:b/><w:color w:val="${VERDE}"/><w:sz w:val="64"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:pageBreakBefore/><w:pBdr><w:bottom w:val="single" w:sz="12" w:space="4" w:color="E1B84A"/></w:pBdr><w:spacing w:before="0" w:after="200"/><w:jc w:val="left"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:rFonts w:ascii="Georgia" w:hAnsi="Georgia"/><w:b/><w:color w:val="${VERDE}"/><w:sz w:val="40"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="280" w:after="100"/><w:jc w:val="left"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:rFonts w:ascii="Georgia" w:hAnsi="Georgia"/><w:b/><w:color w:val="${VERDE}"/><w:sz w:val="26"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="TOCHeading"><w:name w:val="TOC Heading"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:after="240"/></w:pPr><w:rPr><w:rFonts w:ascii="Georgia" w:hAnsi="Georgia"/><w:b/><w:color w:val="${VERDE}"/><w:sz w:val="40"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="TOC1"><w:name w:val="toc 1"/><w:basedOn w:val="Normal"/><w:pPr><w:tabs><w:tab w:val="right" w:leader="dot" w:pos="${LARGURA}"/></w:tabs><w:spacing w:after="60"/><w:jc w:val="left"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="ListParagraph"><w:name w:val="List Paragraph"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:after="60"/><w:jc w:val="left"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="Nota"><w:name w:val="Nota (Dica/Atenção)"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:keepLines/><w:pBdr><w:left w:val="single" w:sz="24" w:space="8" w:color="E1B84A"/></w:pBdr><w:shd w:val="clear" w:color="auto" w:fill="FDF4D8"/><w:spacing w:before="120" w:after="160"/><w:ind w:left="200" w:right="120"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="Legenda"><w:name w:val="Legenda do diagrama"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:before="40" w:after="160" w:line="240" w:lineRule="auto"/><w:jc w:val="center"/></w:pPr><w:rPr><w:color w:val="3C4A46"/><w:sz w:val="17"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Tabela"><w:name w:val="Texto da tabela"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/><w:jc w:val="left"/></w:pPr><w:rPr><w:sz w:val="19"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Footer"><w:name w:val="footer"/><w:basedOn w:val="Normal"/><w:pPr><w:jc w:val="center"/></w:pPr><w:rPr><w:color w:val="5D6B67"/><w:sz w:val="18"/></w:rPr></w:style>
</w:styles>`;

function numbering() {
  const abs = (id, fmt, texto, fonte) => `<w:abstractNum w:abstractNumId="${id}"><w:multiLevelType w:val="singleLevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="${fmt}"/><w:lvlText w:val="${texto}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="360" w:hanging="360"/></w:pPr>${fonte ? `<w:rPr><w:rFonts w:ascii="${fonte}" w:hAnsi="${fonte}" w:hint="default"/><w:color w:val="${VERDE}"/></w:rPr>` : ''}</w:lvl></w:abstractNum>`;
  const lista = nums.map((a, k) => `<w:num w:numId="${k + 2}"><w:abstractNumId w:val="${a}"/>${a === 2 ? '<w:lvlOverride w:ilvl="0"><w:startOverride w:val="1"/></w:lvlOverride>' : ''}</w:num>`).join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">${abs(1, 'bullet', '•', 'Calibri')}${abs(2, 'decimal', '%1.', '')}${lista}</w:numbering>`;
}

export async function montarWord() {
  nums = []; imagens.length = 0;
  const doc = await documento();
  const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const files = {
    '[Content_Types].xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/><Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`,
    '_rels/.rels': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`,
    'docProps/core.xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${esc(TITULO)}</dc:title><dc:language>pt-BR</dc:language></cp:coreProperties>`,
    'word/document.xml': doc,
    'word/styles.xml': STYLES,
    'word/numbering.xml': numbering(),
    'word/settings.xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:settings xmlns:w="${W}"><w:defaultTabStop w:val="708"/><w:characterSpacingControl w:val="doNotCompress"/><w:updateFields w:val="true"/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>`,
    'word/footer1.xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:ftr xmlns:w="${W}"><w:p><w:pPr><w:pStyle w:val="Footer"/></w:pPr><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p></w:ftr>`,
    'word/_rels/document.xml.rels': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="estilos" Type="${R}/styles" Target="styles.xml"/><Relationship Id="numeracao" Type="${R}/numbering" Target="numbering.xml"/><Relationship Id="config" Type="${R}/settings" Target="settings.xml"/><Relationship Id="rodape" Type="${R}/footer" Target="footer1.xml"/>${imagens.map((_, k) => `<Relationship Id="img${k + 1}" Type="${R}/image" Target="media/diagrama${k + 1}.png"/>`).join('')}</Relationships>`,
  };
  const out = {};
  for (const [k, v] of Object.entries(files)) out[k] = { text: v };
  imagens.forEach((b64, k) => { out[`word/media/diagrama${k + 1}.png`] = { b64 }; });
  return { files: out, diagramas: imagens.length };
}
