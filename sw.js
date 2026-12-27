/* Эрчим: офлайн ажиллуулах */
const V = 'erchim-e2e3716e';
const FILES = ["./", "css/style.css", "fonts/geologica-cyrillic-ext.woff2", "fonts/geologica-cyrillic.woff2", "fonts/geologica-latin.woff2", "fonts/onest-cyrillic-ext.woff2", "fonts/onest-cyrillic.woff2", "fonts/onest-latin.woff2", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-mask.png", "js/app.js", "js/bank.js", "js/core.js", "js/lessons.js", "js/papers.js", "js/sims.js", "js/teach.js", "manifest.webmanifest"];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('erchim-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return; e.respondWith(caches.match(r.mode === 'navigate' ? './' : r, { ignoreSearch: true }).then(x => x || fetch(r))); });
