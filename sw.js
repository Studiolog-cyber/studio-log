/* Studio Log — service worker.
   L'application est entièrement statique et stocke ses données en localStorage :
   le worker ne met en cache que la coquille (HTML, polices, icônes) et ne touche
   jamais aux données ni aux sauvegardes JSON.

   Les chemins sont relatifs au worker, donc l'app fonctionne aussi bien à la
   racine d'un domaine que dans un sous-dossier (ex. GitHub Pages /studio-log/). */

const VERSION = 'v14';
const CACHE = 'studio-log-' + VERSION;

const SHELL = [
  './',
  'index.html',
  'manifest.webmanifest',
  'fonts.css',
  'fonts/inter-400-600-latin.woff2',
  'fonts/inter-400-600-latin-ext.woff2',
  'fonts/oswald-400-600-latin.woff2',
  'fonts/oswald-400-600-latin-ext.woff2',
  'fonts/ibm-plex-mono-400-latin.woff2',
  'fonts/ibm-plex-mono-400-latin-ext.woff2',
  'fonts/ibm-plex-mono-500-latin.woff2',
  'fonts/ibm-plex-mono-500-latin-ext.woff2',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      /* addAll échouerait en bloc sur une seule 404 : on tolère les manquants
         pour qu'une ressource absente n'empêche pas l'installation. */
      Promise.all(SHELL.map((url) =>
        cache.add(new Request(url, { cache: 'reload' })).catch(() => null)
      ))
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.startsWith('studio-log-') && k !== CACHE)
            .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

/* La page demande explicitement l'activation quand l'utilisateur clique
   « Recharger » sur le bandeau de mise à jour. */
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;

  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return;

  /* Navigation : on cherche d'abord la page demandée dans le cache (démarrage
     instantané et hors-ligne), puis le réseau. La coquille ne sert de repli que
     si les deux échouent — sinon toute autre page du dossier renverrait
     index.html. */
  if (req.mode === 'navigate') {
    event.respondWith(
      caches.match(req, { ignoreSearch: true })
        .then((hit) => hit || fetch(req))
        .catch(() => caches.match('index.html', { ignoreSearch: true }))
    );
    return;
  }

  /* Reste des ressources : cache d'abord, réseau en secours (et on garde
     ce que le réseau renvoie pour la prochaine fois). */
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});
