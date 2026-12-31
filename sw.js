/* Abyssal Tide service worker: cache-first offline play */
const CACHE = 'abyssal-tide-v4';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './assets/manifest.json',
  './assets/water_caustics_sheet.png',
  './assets/vfx_orb_burst_sheet.png',
  './assets/vfx_boost_spark_sheet.png',
  './assets/vfx_vortex_portal_sheet.png',
  './assets/vfx_death_shatter_sheet.png',
  './assets/creature_jellyfish_sheet.png',
  './assets/creature_manta.png',
  './assets/apex_crown_sheet.png',
  './assets/sfx_eat.mp3',
  './assets/sfx_boost.mp3',
  './assets/sfx_vortex.mp3',
  './assets/sfx_kill.mp3',
  './assets/sfx_crown.mp3',
  './assets/music_abyss.mp3',
  './assets/audio/audio_manifest.json',
  './assets/audio/underwater_ambience.mp3',
  './assets/audio/eat_grow.mp3',
  './assets/audio/boost_dash.mp3',
  './assets/audio/takedown.mp3',
  './assets/audio/ui_click.mp3'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok && new URL(req.url).origin === self.location.origin) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      }).catch(() => {
        if (req.mode === 'navigate') return caches.match('./index.html');
        return Response.error();
      });
    })
  );
});
