const V = 'yahya-board-v27';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './quran.json', './tafsir.js', './fonts/AmiriQuran-Regular.ttf', './fonts/ArefRuqaa-Bold.ttf', './fonts/Gulzar-Regular.ttf', './fonts/Rakkas-Regular.ttf'];
const CDN = ['cdnjs.cloudflare.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(V).then(function(c){ return c.addAll(CORE.map(function(u){ return new Request(u, {cache:'reload'}); })); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return k !== V; }).map(function(k){ return caches.delete(k); })); }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  const r = e.request;
  if(r.method !== 'GET') return;
  const u = new URL(r.url);
  if(u.origin !== location.origin && CDN.indexOf(u.hostname) < 0) return;
  if(u.search.indexOf('?u=') === 0) return;
  const keep = function(res){
    if(res && (res.ok || res.type === 'opaque')){ const cp = res.clone(); caches.open(V).then(function(c){ c.put(r, cp); }); }
    return res;
  };
  if(r.mode === 'navigate'){
    // the page itself: newest from the network, saved copy when offline or very slow
    e.respondWith(new Promise(function(done){
      let sent = false;
      const fallback = function(){ return caches.match(r).then(function(h){ return h || caches.match('./index.html'); }); };
      const t = setTimeout(function(){ fallback().then(function(h){ if(h && !sent){ sent = true; done(h); } }); }, 3500);
      fetch(r, {cache:'no-cache'}).then(keep).then(function(res){ clearTimeout(t); if(!sent){ sent = true; done(res); } })
        .catch(function(){ clearTimeout(t); fallback().then(function(h){ if(!sent){ sent = true; done(h || Response.error()); } }); });
    }));
    return;
  }
  e.respondWith(caches.match(r).then(function(hit){
    const net = fetch(r).then(keep).catch(function(){ return hit; });
    return hit || net;
  }));
});
