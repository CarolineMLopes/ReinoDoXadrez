// Guarda o site neste aparelho: depois da primeira visita ele abre na hora,
// mesmo com internet fraca ou sem internet.
// ARQUIVOS é preenchido por gerar-netlify.ps1 (caminho -> resumo do conteúdo).
// Aqui na pasta do site ele fica vazio: no servidor local nada é guardado.
const ARQUIVOS = {};
// o motor de xadrez (1,8 MB) só é baixado quando alguém joga contra o computador
const SOB_DEMANDA = /^vendor\/stockfish\//;
const SITE = 'reino-site';
const FONTES = 'reino-fontes';
const base = new URL('./', self.location).href;
// o resumo no endereço garante que cada versão de arquivo é guardada à parte
const endereco = p => `${base}${p}?v=${ARQUIVOS[p]}`;

self.addEventListener('install', e => e.waitUntil((async () => {
  const cache = await caches.open(SITE);
  const faltam = [];
  for (const p of Object.keys(ARQUIVOS)) {
    // só baixa o que mudou desde a versão guardada
    if (!SOB_DEMANDA.test(p) && !(await cache.match(endereco(p)))) faltam.push(endereco(p));
  }
  await cache.addAll(faltam); // tudo ou nada: se cair a internet, tenta de novo na próxima visita
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  const atuais = new Set(Object.keys(ARQUIVOS).map(endereco));
  const cache = await caches.open(SITE);
  for (const req of await cache.keys()) if (!atuais.has(req.url)) await cache.delete(req);
})()));

// a página pede para trocar pela versão nova (botão "Atualizar")
self.addEventListener('message', e => { if (e.data === 'atualizar') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') return e.respondWith(fonte(req));
  if (!url.href.startsWith(base)) return; // Supabase e outros: sempre pela internet
  let p = decodeURIComponent(url.pathname.slice(new URL(base).pathname.length));
  if (req.mode === 'navigate' || p === '') p = 'index.html';
  if (p in ARQUIVOS) e.respondWith(arquivo(p));
});

async function arquivo(p) {
  const cache = await caches.open(SITE);
  const guardado = await cache.match(endereco(p));
  if (guardado) return guardado;
  const res = await fetch(endereco(p));
  if (res.ok) await cache.put(endereco(p), res.clone());
  return res;
}

// Fontes: usa a guardada e atualiza por trás quando há internet.
async function fonte(req) {
  const cache = await caches.open(FONTES);
  const guardada = await cache.match(req);
  const nova = fetch(req).then(res => { if (res.ok || res.type === 'opaque') cache.put(req, res.clone()); return res; });
  if (guardada) { nova.catch(() => {}); return guardada; }
  return nova;
}
