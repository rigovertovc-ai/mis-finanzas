/* Guarda la app para abrirla sin internet. No guarda ni ve los datos. */
const CAJA='mis-finanzas-app-2',PIEZAS=['./','manifest.webmanifest','geist.woff2','icono-192.png','icono-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CAJA).then(c=>c.addAll(PIEZAS.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
/* todas las páginas de la cuenta comparten dirección: solo se limpian las cajas propias */
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('mis-finanzas-app-')&&n!==CAJA).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 const pag=r.mode==='navigate',clave=pag?'./':r;
 e.respondWith((async()=>{const c=await caches.open(CAJA),g=await c.match(clave);
  const red=fetch(pag?new Request('./',{cache:'no-cache'}):r).then(async x=>{if(x.ok&&!x.redirected)await c.put(clave,x.clone());return x});
  if(!g)return red;
  /* primero la versión nueva; si tarda o no hay internet, la guardada */
  e.waitUntil(red.catch(()=>{}));
  return Promise.race([red.then(x=>x.ok?x:g).catch(()=>g),new Promise(s=>setTimeout(()=>s(g),3500))])})())});
