/* جولدن يافع كوفي — Service Worker */
const VERSION = 'yafa-v22';
const SHELL_CACHE = VERSION + '-shell';
const MEDIA_CACHE = VERSION + '-media';

const SHELL = [
  './',
  './index.html',
  './assets/app.css',
  './app.js',
  './store-config.js',
  './pwa.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png'
];

const MEDIA = [
  './assets/hero-yafa.jpg',
  './assets/product-nano-lot.jpg',
  './assets/product-roasted.jpg',
  './assets/product-green.jpg',
  './assets/product-qahwa.jpg',
  './assets/product-espresso.jpg',
  './assets/product-gift.jpg',
  './assets/product-filter.jpg',
  './assets/certificates/trademark-yemen.jpg',
  './assets/certificates/ministry-quality-yemen.jpg',
  './assets/certificates/certificate-fao.jpg',
  './assets/certificates/certificate-smeps.jpg'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const shell = await caches.open(SHELL_CACHE);
    const media = await caches.open(MEDIA_CACHE);
    const addEach = (cache, urls) => Promise.all(urls.map(async u => {
      try { await cache.add(new Request(u, { cache: 'reload' })); } catch (e) { /* تجاهل الأصل المفقود */ }
    }));
    await Promise.all([addEach(shell, SHELL), addEach(media, MEDIA)]);
    self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => !k.startsWith(VERSION)).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

function isAdmin(url) {
  return /\/admin(\.html|\.js)?$/.test(url.pathname);
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // نطاقات خارجية (Supabase, Fonts, CDN) → الشبكة مباشرة، بلا تخزين
  if (url.origin !== self.location.origin) return;

  // لوحة التحكم لا تُخزَّن أبداً
  if (isAdmin(url)) return;

  // التنقل بين الصفحات: الشبكة أولاً مع الرجوع للنسخة المخزّنة
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(req);
        const cache = await caches.open(SHELL_CACHE);
        cache.put('./index.html', fresh.clone());
        return fresh;
      } catch (e) {
        const cached = await caches.match('./index.html') || await caches.match('./');
        return cached || new Response(
          '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>بلا اتصال</title><body style="font-family:sans-serif;background:#0F0D0A;color:#F7F1E6;display:grid;place-items:center;height:100vh;margin:0;text-align:center"><div><h1 style="color:#C9A86A">لا يوجد اتصال</h1><p>افتح الإنترنت لعرض المتجر.</p></div></body></html>',
          { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
        );
      }
    })());
    return;
  }

  // الصور والأصول: من الكاش أولاً مع تحديث في الخلفية
  const cacheName = url.pathname.includes('/assets/') ? MEDIA_CACHE : SHELL_CACHE;
  event.respondWith((async () => {
    // ignoreSearch: مطابقة صحيحة مع روابط مثل app.js?v=25 و app.css?v=6
    const cached = await caches.match(req, { ignoreSearch: true });
    if (cached) {
      fetch(req).then(res => {
        if (res && res.ok) caches.open(cacheName).then(c => c.put(req, res));
      }).catch(() => {});
      return cached;
    }
    try {
      const res = await fetch(req);
      if (res && res.ok && res.type === 'basic') {
        const clone = res.clone();
        caches.open(cacheName).then(c => c.put(req, clone));
      }
      return res;
    } catch (e) {
      return new Response('', { status: 504, statusText: 'offline' });
    }
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'skipWaiting') self.skipWaiting();
});
