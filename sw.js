/* رفيق الفريد – عامل الخدمة: يحفظ ملفات التطبيق ليعمل دون إنترنت بعد أول زيارة.
   عند تعديل أي ملف، غيّر رقم الإصدار VERSION ليحصل الطلبة على النسخة الجديدة. */
const VERSION = 'rafiq-v1';
const FILES = [
  './', './index.html', './labs.js', './manifest.webmanifest',
  './data/physics.js', './data/chemistry.js', './data/biology.js', './data/english.js', './data/arabic.js',
  './data/math.js', './data/earth.js', './data/islamic.js', './data/history.js', './data/geography.js',
  './data/civics.js', './data/digital.js', './data/finance.js',
  './data/exams.js', './data/solutions-science.js', './data/solutions-langs.js', './data/english-ar.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

/* الملفات المحلية: من الذاكرة أولًا مع تحديثها في الخلفية. الفيديو والخطوط: من الشبكة ثم الذاكرة. */
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    e.respondWith(caches.open(VERSION).then(async c => {
      const hit = await c.match(req, { ignoreSearch: true });
      const net = fetch(req).then(r => { if (r.ok && !url.pathname.endsWith('.mp4')) c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
  } else if (url.hostname.includes('fonts.g')) {
    e.respondWith(caches.open(VERSION).then(async c => {
      try { const r = await fetch(req); c.put(req, r.clone()); return r; }
      catch (_) { return (await c.match(req)) || Response.error(); }
    }));
  }
});
