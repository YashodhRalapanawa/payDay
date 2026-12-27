// Runs after "expo export": writes dist/sw.js, which keeps the whole app on the phone so it opens offline.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const dist = path.join(__dirname, '..', 'dist'), files = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (!/(^|\/)(sw\.js|metadata\.json|_headers)$/.test(p) && !p.endsWith('.map')) files.push(p); } })(dist);
const hash = crypto.createHash('sha256'); files.sort().forEach((f) => hash.update(f).update(fs.readFileSync(f)));
const urls = files.map((f) => '/' + path.relative(dist, f).split(path.sep).map(encodeURIComponent).join('/')).filter((u) => u !== '/index.html');
fs.writeFileSync(path.join(dist, 'sw.js'), `const CACHE = 'payday-${hash.digest('hex').slice(0, 12)}';
const FILES = ${JSON.stringify(['/', ...urls])};
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('payday-') && n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') e.respondWith(fetch(r).catch(() => caches.match('/')));
  else e.respondWith(caches.match(r).then((hit) => hit || fetch(r)));
});
`);
fs.writeFileSync(path.join(dist, '_headers'), '/sw.js\n  Cache-Control: no-cache\n/\n  Cache-Control: no-cache\n');
console.log(files.length + ' files ready for offline use');
