/* Neura Idle: modo offline e atualizações.
   A cada atualização do jogo, mude VERSION (o mesmo número de APP_VER em game.js).
   O app instalado percebe a mudança, baixa os arquivos novos e mostra "Nova versão disponível". */
const VERSION = '1.4.0';
const CACHE = 'neura-' + VERSION;
const FILES = ['./', 'index.html', 'style.css', 'lang.js', 'config.js', 'game.js', 'manifest.webmanifest',
  'fonts/fonts.css', 'fonts/chakra-500.woff2', 'fonts/chakra-700.woff2', 'fonts/inter.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  ...['tap','buy','train','research','era','ach','bad','good','reset'].map(n => 'sfx/' + n + '.mp3')];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('neura-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'update') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.match(req, {ignoreSearch: true}).then(hit => hit || fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => req.mode === 'navigate' ? caches.match('index.html') : Response.error())));
});
