/* رفيق الفريد – عامل الخدمة: يحفظ ملفات التطبيق ليعمل دون إنترنت بعد أول زيارة.
   عند تعديل أي ملف، غيّر رقم الإصدار VERSION ليحصل الطلبة على النسخة الجديدة. */
const VERSION = 'rafiq-202611291934';
const FILES = [
  './', './index.html', './labs.js', './problems.js', './manifest.webmanifest',
  './physics.js', './chemistry.js', './biology.js', './english.js', './arabic.js',
  './math.js', './earth.js', './islamic.js', './history.js', './geography.js',
  './civics.js', './digital.js', './finance.js',
  './physics2.js', './chemistry2.js', './biology2.js', './earth2.js',
  './math2.js', './islamic2.js', './civics2.js', './english2.js', './arabic2.js', './digital2.js',
  './exams.js', './solutions-science.js', './solutions-langs.js', './solutions-new.js', './solutions-t2.js', './english-ar.js',
  './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './logo.png', './qr-code.png', './classroom.js', './firebase-config.js'
];

self.addEventListener('install', e => {
  // cache:'reload' يتجاوز ذاكرة المتصفح المؤقتة فيحفظ أحدث نسخة فعلًا
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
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
  const page = req.mode === 'navigate' || /\/(index\.html)?$/.test(url.pathname) || /\/(sw|classroom|firebase-config)\.js$/.test(url.pathname);
  if (url.origin === location.origin && page) {
    // الصفحة الرئيسية وملفات الصف: من الشبكة أولًا (لتصل التحديثات فورًا)، ومن الذاكرة عند انقطاع الإنترنت
    e.respondWith(caches.open(VERSION).then(c =>
      fetch(req, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(req, r.clone()); return r; })
        .catch(async () => (await c.match(req, { ignoreSearch: true })) || (await c.match('./index.html')) || Response.error())));
  } else if (url.origin === location.origin) {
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
