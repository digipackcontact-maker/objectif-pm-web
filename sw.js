/* Objectif PM, version web : l'appli s'ouvre sans internet après la première visite.
   La page : réseau d'abord (pour recevoir les nouvelles versions), sinon la copie gardée. Les voix (vx/) : gardées au fur et à mesure.
   Le défi en ligne passe par des relais internet (WebSocket) : il ne passe jamais par ce fichier. */
const COEUR="opm-coeur-73dd638ecc89", VOIX="opm-voix-6e50dec64a50";
const BASE=["./","index.html","acces.txt","ortho_jm.jpg","manifest.webmanifest","icones/favicon-48.png","icones/icone-192.png","icones/icone-512.png","icones/icone-apple-180.png","icones/icone-masquable-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(COEUR).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("opm-")&&k!==COEUR&&k!==VOIX).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  const p=u.pathname,page=r.mode==="navigate"||p.endsWith("/")||p.endsWith("/index.html");
  if(page){e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(COEUR).then(c=>c.put("index.html",cp));}return res;})
    .catch(()=>caches.match("index.html",{ignoreSearch:true}).then(m=>m||caches.match("./"))));return;}
  if(p.includes("/vx/")){e.respondWith(caches.open(VOIX).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res;}))));return;}
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>m||fetch(r)));});
