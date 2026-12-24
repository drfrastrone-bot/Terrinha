'use strict';
// ============================================================
// sw.js — o jogo abre sem internet. A página vem sempre da rede quando dá; os arquivos têm a versão no endereço e ficam guardados.
// Uma página nova só substitui a guardada depois que todos os arquivos dela chegaram, então nunca se misturam duas versões.
// ============================================================
const CAIXA = 'terrinha', RAIZ = new URL('./', self.location).href;
const arquivos = html => [...html.matchAll(/(?:src|href)="((?:css|js|vendor|icones)\/[^"]+)"/g)].map(m => new URL(m[1], RAIZ).href);
async function guarda(r) {
  const html = await r.clone().text(), L = arquivos(html), c = await caches.open(CAIXA); if (!L.length) return;
  const tem = new Set((await c.keys()).map(q => q.url)), falta = L.filter(u => !tem.has(u)); await Promise.all(falta.map(async u => { const x = await fetch(u); if (!x.ok) throw new Error(u); await c.put(u, x); }));
  await c.put(RAIZ, r); const fica = new Set([...L, RAIZ]); for (const u of tem) if (!fica.has(u)) await c.delete(u);
}
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(fetch(RAIZ, { cache: 'no-cache' }).then(r => r.ok && guarda(r)).catch(() => { })); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || !q.url.startsWith(RAIZ)) return;
  if (q.mode === 'navigate') {
    let chegou; e.waitUntil(new Promise(s => { chegou = s; }).then(r => r && guarda(r)).catch(() => { }));
    e.respondWith((async () => {
      const rede = fetch(q).then(r => { chegou(r.ok ? r.clone() : null); return r; }, x => { chegou(null); throw x; }), c = await caches.open(CAIXA), velha = await c.match(RAIZ);
      if (!velha) return rede; try { const r = await Promise.race([rede, new Promise((s, n) => setTimeout(n, 4000))]); return r && r.ok ? r : velha; } catch (x) { rede.catch(() => { }); return velha; }
    })()); return;
  }
  // músicas e sons: guardados na primeira vez que tocam, em uma caixa só deles. A versão nova de um arquivo tira a velha
  if (/\/som\/[a-z0-9_]+\.mp3$/.test(u.pathname)) { e.respondWith((async () => { const c = await caches.open(CAIXA + '-som'), g = await c.match(q); if (g) return g; const r = await fetch(q); if (r.ok && r.status === 200) { const x = r.clone(); e.waitUntil((async () => { for (const k of await c.keys()) if (new URL(k.url).pathname === u.pathname) await c.delete(k); await c.put(q, x); })().catch(() => { })); } return r; })()); return; }
  if (/\.(css|js|png|webmanifest)$/.test(u.pathname)) e.respondWith(caches.open(CAIXA).then(c => c.match(q)).then(r => r || fetch(q)));
});
