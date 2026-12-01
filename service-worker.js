const CACHE='mvl-v12-0-2';
const STATIC=[
  './index.html?v=12.0.2',
  './styles.css?v=12.0.2',
  './app.js?v=12.0.2',
  './firebase-config.js',
  './manifest.webmanifest?v=12.0.2',
  './outubro-rosa.png',
  './logo-mvl.jpg',
  './mvl-icon-natal.svg?v=12.0.2',
  './mvl-icon-natal.svg?v=12.0.2'
];

self.addEventListener('install',event=>event.waitUntil(
  caches.open(CACHE).then(c=>c.addAll(STATIC)).then(()=>self.skipWaiting())
));

self.addEventListener('activate',event=>event.waitUntil(
  caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())
));

self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  if(url.origin!==location.origin)return;
  // Não interceptar o próprio script do Service Worker: evita servir uma versão antiga e bloquear atualizações.
  if(url.pathname.endsWith('/service-worker.js'))return;
  const critical=url.pathname.endsWith('/app.js')||url.pathname.endsWith('/firebase-config.js')||url.pathname.endsWith('/styles.css')||url.pathname.endsWith('/manifest.webmanifest');
  const html=event.request.mode==='navigate'||url.pathname.endsWith('/')||url.pathname.endsWith('/index.html');
  if(html||critical){
    event.respondWith(fetch(event.request,{cache:'no-store'}).then(r=>{
      if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(event.request,cp));}
      return r;
    }).catch(()=>caches.match(event.request).then(r=>r||caches.match('./index.html?v=12.0.2'))));
    return;
  }
  event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request).then(r=>{
    if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(event.request,cp));}
    return r;
  })));
});
