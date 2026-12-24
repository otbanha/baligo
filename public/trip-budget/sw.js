// 旅遊記帳離線用。範圍只有 /trip-budget/，不影響網站其他頁面。
const CACHE = 'trip-budget-v1';
const PAGE = '/trip-budget/';

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const res = await fetch(PAGE, { cache: 'no-cache' });
    if (!res.ok || res.redirected) throw new Error('page unavailable');
    await (await caches.open(CACHE)).put(PAGE, res);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('trip-budget-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
const isAsset = (u) => u.origin === location.origin && /^\/(_astro|fonts)\/|\.(png|ico|svg|webp|jpg|webmanifest)$/.test(u.pathname);

// 第一次開頁面時 SW 還沒接手，頁面會把已載入的檔案清單傳過來補存
self.addEventListener('message', (e) => {
  if (!Array.isArray(e.data?.assets)) return;
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(e.data.assets.filter((s) => isAsset(new URL(s))).map(async (s) => {
      if (!(await c.match(s))) { try { const r = await fetch(s); if (r.ok) await c.put(s, r); } catch { /* 下次再存 */ } }
    }));
    // 只留目前頁面用到的，舊版的檔案清掉
    const keep = new Set([new URL(PAGE, location.origin).href, ...e.data.assets]);
    for (const r of await c.keys()) if (!keep.has(r.url)) await c.delete(r);
  })());
});
self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (request.mode === 'navigate' && url.pathname === PAGE) {
    // 有網路就拿最新版；沒網路（或 4 秒還沒回應）用存起來的
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      const net = fetch(request).then(async (r) => { if (r.ok && !r.redirected) await c.put(PAGE, r.clone()); return r; });
      const saved = await c.match(PAGE);
      if (!saved) return net;
      return Promise.race([net.catch(() => saved), new Promise((ok) => setTimeout(() => ok(saved), 4000))]);
    })());
  } else if (isAsset(url)) {
    e.respondWith((async () => (await caches.match(request)) || fetch(request))());
  }
});
