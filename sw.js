// Guarda el juego en el celular para que ande sin internet
const CACHE='guardianes-v1';
const ARCHIVOS=['./','./index.html','./manifest.json','./icono-192.png','./icono-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARCHIVOS)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin===location.origin){
    // Con internet trae la versión nueva; sin internet usa la guardada
    e.respondWith(fetch(r).then(res=>{const copia=res.clone();caches.open(CACHE).then(c=>c.put(r,copia));return res;})
      .catch(()=>caches.match(r,{ignoreSearch:true}).then(x=>x||caches.match('./index.html'))));
  }else if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.match(r).then(x=>x||fetch(r).then(res=>{const copia=res.clone();caches.open(CACHE).then(c=>c.put(r,copia));return res;})));
  }
});
