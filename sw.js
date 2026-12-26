const release="359cd4970e57ffdc", files=["HanpanBrush.ttf", "YujiBoku-OFL.txt", "arcade.css", "arcade.js", "barrel.svg", "blast-icon.webp", "blast.css", "blast.js", "blocks.svg", "bubble-icon.webp", "bubble.css", "bubble.js", "cape.js", "captain-pop.webp", "captain-sleep.webp", "captain-tense.webp", "captain.webp", "club.css", "cp-bg-0.webp", "cp-bg-1.webp", "cp-bg-2.webp", "cp-bg-3.webp", "cp-bg-4.webp", "defense-icon.webp", "defense.css", "defense.js", "df-bg.webp", "df-e0.webp", "df-e1.webp", "df-e2.webp", "df-e3.webp", "df-e4.webp", "df-e5.webp", "df-t0.webp", "df-t1.webp", "df-t2.webp", "df-t3.webp", "df-t4.webp", "die-ivory.webp", "engine.js", "expert.js", "eye.css", "eye.js", "festival.css", "festival.js", "five.js", "flick.js", "g2048-icon.webp", "g2048.css", "g2048.js", "gallery-hd.webp", "gallery.svg", "hand-paper-hd.webp", "hand-paper.webp", "hand-rock-hd.webp", "hand-rock.webp", "hand-scissors-hd.webp", "hand-scissors.webp", "hub.css", "hub.js", "icon-192.png", "icon-512.png", "icon.png", "index.html", "kaiju.js", "manifest.webmanifest", "mine-icon.webp", "mine.css", "mine.js", "music/0.ogg", "music/1.ogg", "music/2.ogg", "music/3.ogg", "music/4.ogg", "music/5.ogg", "music/6.ogg", "music/7.ogg", "music/8.ogg", "neon-run.ogg", "order.js", "party.css", "party.js", "piece-ivory.webp", "pl-0.webp", "pl-1.webp", "pl-10.webp", "pl-2.webp", "pl-3.webp", "pl-4.webp", "pl-5.webp", "pl-6.webp", "pl-7.webp", "pl-8.webp", "pl-9.webp", "pl-bg.webp", "planet-icon.webp", "planet.css", "planet.js", "pwa.css", "pwa.js", "records.js", "reef-icon.svg", "reef-icon.webp", "reef.css", "reef.js", "relax.css", "relax.js", "relax.webp", "rf-bg-0.webp", "rf-bg-1.webp", "rf-bg-2.webp", "sea.css", "sea.js", "sense.js", "shop-beast0.webp", "shop-beast1.webp", "shop-board0.webp", "shop-board1.webp", "shop-car0.webp", "shop-car1.webp", "shop-home0.webp", "shop-home1.webp", "shop-tail0.webp", "shop-tail1.webp", "solitaire-icon.webp", "solitaire.css", "solitaire.js", "star-0.ogg", "star-1.ogg", "star-2.ogg", "stardrop.css", "stardrop.js", "sudoku-icon.webp", "sudoku.css", "sudoku.js", "survivor-icon.webp", "survivor.css", "survivor.js", "sv-bg-0.webp", "sv-bg-1.webp", "sv-bg-2.webp", "sv-bg-3.webp", "sv-bg-4.webp", "sv-boss1.webp", "sv-boss2.webp", "sv-boss3.webp", "sv-boss4.webp", "sv-e0.webp", "sv-e1.webp", "sv-e2.webp", "sv-e3.webp", "sv-e4.webp", "sv-e5.webp", "sv-fboss-1.webp", "sv-fboss-2.webp", "sv-fboss-3.webp", "sv-fboss-4.webp", "sv-fboss-5.webp", "sv-hero-body-d.webp", "sv-hero-body-r.webp", "sv-hero-body-u.webp", "sv-hero-d.webp", "sv-hero-gun.webp", "sv-hero-r.webp", "sv-hero-u.webp", "sv-hero-ur.webp", "sv-hero.webp", "sv-knight-body-d.webp", "sv-knight-body-r.webp", "sv-knight-body-u.webp", "sv-mage-body-d.webp", "sv-mage-body-r.webp", "sv-mage-body-u.webp", "sv-smob-0.webp", "sv-smob-1.webp", "sv-smob-2.webp", "sv-smob-3.webp", "sv-smob-4.webp", "sv-stage-theme-0.webp", "sv-stage-theme-1.webp", "sv-stage-theme-2.webp", "sv-stage-theme-3.webp", "sv-stage-theme-4.webp", "three.min.js", "ui.js"];
const root = self.registration.scope;
const prefix = 'hanpan:' + root + ':';
const name = prefix + release;
const urls = new Set(files.map(path => new URL(path, root).href));

// Install a complete release before allowing it to replace the previous one.
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(name);
  const pending = [...urls].sort((a,b) => Number(a.endsWith('.ogg')) - Number(b.endsWith('.ogg')));
  async function fill() {
    while (pending.length) {
      const url = pending.shift();
      await cache.add(new Request(url, {cache:'reload'}));
    }
  }
  await Promise.all(Array.from({length:4}, fill));
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key.startsWith(prefix) && key !== name) await caches.delete(key);
  }
  await self.clients.claim();
})()));
self.addEventListener('message', event => {
  if (event.data === 'apply') event.waitUntil(self.skipWaiting());
});

// Media elements request byte ranges even when offline.
async function serve(url, request) {
  const cached = await (await caches.open(name)).match(url);
  if (!cached) return fetch(request);
  const range = request.headers.get('range');
  if (!range) return cached;
  const match = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!match) return cached;
  const blob = await cached.blob();
  const start = match[1] ? Number(match[1]) : Math.max(0,blob.size-Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2])+1,blob.size) : blob.size;
  if (start >= end) return new Response(null,{status:416, headers:{'Content-Range':'bytes */'+blob.size}});
  return new Response(blob.slice(start,end), {status:206,headers:{
    'Content-Type':blob.type, 'Content-Length':String(end-start),
    'Accept-Ranges':'bytes', 'Content-Range':'bytes '+start+'-'+(end-1)+'/'+blob.size
  }});
}
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = '';
  const key = url.href === root ? root+'index.html' : url.href;
  if (urls.has(key)) event.respondWith(serve(key,event.request));
});
