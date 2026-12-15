const CACHE_NAME = 'edumidia-batatais-v2';
const CORE_ASSETS = [
    './',
    './index.html',
    './style.css',
    './css/tokens.css',
    './manifest.json',
    './js/main.js',
    './js/data/bnccSkills.js',
    './js/data/defaultPortalData.js',
    './js/utils/security.js'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
        ).then(() => self.clients.claim())
    );
});

// Network-First com fallback para Cache Offline:
// Online: sempre entrega a versão mais recente (HTML/CSS/JS).
// Offline: serve instantaneamente do cache local.
self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') return;
    const url = new URL(event.request.url);
    if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

    event.respondWith(
        fetch(event.request)
            .then((res) => {
                if (res && res.status === 200) {
                    const copy = res.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
                }
                return res;
            })
            .catch(() => caches.match(event.request))
    );
});
