const CACHE_NAME = 'aksara-static-v1';
const PRECACHE_ASSETS = [
    '/manifest.webmanifest',
    '/pwa-192.png',
    '/pwa-512.png',
    '/apple-touch-icon.png',
    '/logo.png',
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches
            .open(CACHE_NAME)
            .then((cache) => cache.addAll(PRECACHE_ASSETS))
            .catch(() => {})
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((keys) =>
                Promise.all(
                    keys
                        .filter((key) => key !== CACHE_NAME)
                        .map((key) => caches.delete(key))
                )
            )
            .then(() => self.clients.claim())
    );
});

const OFFLINE_HTML = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Sedang Offline — Aksara Notes</title>
<style>
  body { margin:0; font-family: system-ui, -apple-system, sans-serif; background:#FAF8F4; color:#171717; min-height:100vh; display:flex; align-items:center; justify-content:center; padding:24px; }
  .card { max-width:360px; width:100%; background:#fff; border:1.5px solid #171717; border-radius:20px; padding:24px; text-align:center; box-shadow:5px 5px 0 0 #171717; }
  .badge { display:inline-block; padding:4px 12px; border-radius:999px; background:#FFE066; border:1.5px solid #171717; font-size:12px; font-weight:700; margin-bottom:12px; }
  h1 { font-size:20px; margin:0 0 8px; }
  p { font-size:13px; color:#525252; line-height:1.5; margin:0 0 20px; }
  button { width:100%; padding:12px 16px; border-radius:12px; border:1.5px solid #171717; background:#FFE066; font-weight:700; font-size:14px; cursor:pointer; box-shadow:3px 3px 0 0 #171717; }
</style>
</head>
<body>
  <div class="card">
    <div class="badge">Koneksi Terputus</div>
    <h1>Aksara Sedang Offline</h1>
    <p>Pastikan koneksi internet aktif untuk menyinkronkan catatan dan ruang kerja kolaboratif Anda.</p>
    <button onclick="location.reload()">Coba Muat Ulang</button>
  </div>
</body>
</html>`;

self.addEventListener('fetch', (event) => {
    const { request } = event;
    if (request.method !== 'GET') return;

    const url = new URL(request.url);
    if (url.origin !== self.location.origin) return;

    // Never intercept Inertia XHR or auth/API requests with cache
    if (request.headers.get('X-Inertia') || request.headers.get('X-Requested-With')) {
        return;
    }

    // Navigation requests: always network-first, clean offline fallback if offline
    if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request).catch(
                () =>
                    new Response(OFFLINE_HTML, {
                        status: 503,
                        headers: { 'Content-Type': 'text/html; charset=utf-8' },
                    })
            )
        );
        return;
    }

    // Cache-first for Vite immutable assets & core PWA static icons
    const isImmutableBuildAsset = url.pathname.startsWith('/build/assets/');
    const isCoreStatic = PRECACHE_ASSETS.includes(url.pathname);
    if (isImmutableBuildAsset || isCoreStatic) {
        event.respondWith(
            caches.match(request).then((cached) => {
                if (cached) return cached;
                return fetch(request).then((response) => {
                    if (response && response.ok && response.type === 'basic') {
                        const clone = response.clone();
                        caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
                    }
                    return response;
                });
            })
        );
    }
});
