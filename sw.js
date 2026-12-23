// Nur für die Web-Version: Die App startet auch ohne Netz. Code kommt frisch aus dem Netz, wenn es schnell genug antwortet, sonst aus dem Vorrat.
// Bilder, Schriften, Kartendaten kommen zuerst aus dem Vorrat. V setzt web-aktualisieren.sh neu, sobald sich an diesen Dateien etwas ändert
const V='4c6503ab07',N='globum-'+V;
const KERN=['data/countries.json','data/world.json','data/lakes.json','data/cities.json','data/regions.json'];
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(N),h=await(await fetch('./',{cache:'no-store'})).text(),f=await(await fetch('fonts/fonts.css')).text();
  const l=[...h.matchAll(/(?:src|href)="((?:js|css|lib|fonts|img)\/[^"]+|manifest[^"]+)"/g)].map(m=>m[1]).concat([...f.matchAll(/url\(([^)]+)\)/g)].map(m=>'fonts/'+m[1]),KERN);
  await c.put('./',new Response(h,{headers:{'content-type':'text/html; charset=utf-8'}}));await Promise.all([...new Set(l)].map(u=>c.add(u).catch(()=>{})));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('globum-')&&k!==N)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||r.headers.has('range')||/\/(status\.json|sw\.js)$/.test(u.pathname)||/^\/(api|auth|rest)\//.test(u.pathname))return;
  const code=r.mode==='navigate'||/\.(js|css|webmanifest)$/.test(u.pathname)&&!/\/lib\//.test(u.pathname),key=r.mode==='navigate'?'./':r;
  e.respondWith((async()=>{const c=await caches.open(N),alt=await c.match(key);if(!code&&alt)return alt;
    const netz=fetch(r).then(a=>{if(a.status===200)c.put(key,a.clone()).catch(()=>{});return a});
    if(!alt)return netz;netz.catch(()=>{});return Promise.race([netz.then(a=>a.status<500?a:alt).catch(()=>alt),new Promise(ok=>setTimeout(()=>ok(alt),4000))])})())});
