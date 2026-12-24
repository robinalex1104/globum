// Nur für die Web-Version: Die App startet auch ohne Netz und sofort.
// index.html kommt frisch aus dem Netz, wenn es schnell genug antwortet, sonst aus dem Vorrat. Skripte und Aussehen tragen dort eine Kennung ihres Inhalts (?v=…, web-aktualisieren.sh): Was im Vorrat liegt, passt also immer und muss nicht nachgefragt werden.
// Bilder, Schriften, Kartendaten kommen zuerst aus dem Vorrat. V setzt web-aktualisieren.sh neu, sobald sich an diesen Dateien etwas ändert
const V='4c6503ab07',N='globum-'+V,WARTE=1200;
const KERN=['data/countries.json','data/world.json','data/lakes.json','data/cities.json','data/regions.json'];
const liste=h=>[...h.matchAll(/(?:src|href)="((?:js|css|lib|fonts|img)\/[^"]+|manifest[^"]+)"/g)].map(m=>m[1]);
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(N),h=await(await fetch('./',{cache:'no-store'})).text(),f=await(await fetch('fonts/fonts.css')).text();
  const l=liste(h).concat([...f.matchAll(/url\(([^)]+)\)/g)].map(m=>'fonts/'+m[1]),KERN);
  await Promise.all([...new Set(l)].map(u=>c.add(u).catch(()=>{})));await c.put('./',new Response(h,{headers:{'content-type':'text/html; charset=utf-8'}}));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('globum-')&&k!==N)await caches.delete(k);await self.clients.claim()})()));
// Neue index.html: erst alle neuen Dateien in den Vorrat, dann die Seite selbst, dann Altes weg. So passt im Vorrat immer alles zusammen
async function merke(c,h){const vor=await(await c.match('./'))?.text()||'',l=[...new Set(liste(h))],neu=[];for(const u of l)if(!await c.match(u))neu.push(u);await Promise.all(neu.map(u=>c.add(u)));await c.put('./',new Response(h,{headers:{'content-type':'text/html; charset=utf-8'}}));
  // Die Dateien der vorigen Fassung bleiben noch liegen, vielleicht lädt gerade eine Seite damit
  const soll=new Set([...l,...liste(vor)].map(u=>new URL(u,self.registration.scope).href));for(const r of await c.keys())if(/\.(js|css)\?v=/.test(r.url)&&!soll.has(r.url))await c.delete(r)}
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||r.headers.has('range')||/\/(status\.json|sw\.js)$/.test(u.pathname)||/^\/(api|auth|rest)\//.test(u.pathname))return;
  if(r.mode==='navigate'){const netz=fetch('./',{cache:'no-cache'});
    e.waitUntil(netz.then(async a=>{if(a.status!==200)return;const k=a.clone();await merke(await caches.open(N),await k.text())}).catch(()=>{}));
    e.respondWith((async()=>{const alt=await(await caches.open(N)).match('./');if(!alt)return netz;return Promise.race([netz.then(a=>a.status<500?a.clone():alt).catch(()=>alt),new Promise(ok=>setTimeout(()=>ok(alt),WARTE))])})());return}
  const fest=!/\.(js|css|webmanifest)$/.test(u.pathname)||/\/lib\//.test(u.pathname)||u.searchParams.has('v');
  e.respondWith((async()=>{const c=await caches.open(N),alt=await c.match(r);if(alt&&fest)return alt;
    const netz=fetch(r).then(a=>{if(a.status===200)c.put(r,a.clone()).catch(()=>{});return a});
    if(!alt)return netz;netz.catch(()=>{});return Promise.race([netz.then(a=>a.status<500?a:alt).catch(()=>alt),new Promise(ok=>setTimeout(()=>ok(alt),4000))])})())});
