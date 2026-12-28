// Nur für die Web-Version: Die App startet auch ohne Netz und sofort.
// index.html kommt frisch aus dem Netz, wenn es schnell genug antwortet, sonst aus dem Vorrat. Skripte und Aussehen tragen dort eine Kennung ihres Inhalts (?v=…, web-aktualisieren.sh): Was im Vorrat liegt, passt also immer und muss nicht nachgefragt werden.
// Bilder, Schriften, Kartendaten kommen zuerst aus dem Vorrat. V setzt web-aktualisieren.sh neu, sobald sich an diesen Dateien etwas ändert
const V='085ba83cd6',N='globum-'+V,WARTE=1200;
const KERN=['data/countries.json','data/world.json','data/lakes.json','data/cities.json','data/regions.json'];
const liste=h=>[...h.matchAll(/(?:src|href)="((?:js|en|css|lib|fonts|img)\/[^"]+|manifest[^"]+)"/g)].map(m=>m[1]);
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(N),h=await(await fetch('./',{cache:'no-store'})).text(),f=await(await fetch('fonts/fonts.css')).text();
  const l=liste(h).concat([...f.matchAll(/url\(([^)]+)\)/g)].map(m=>'fonts/'+m[1]),KERN);
  await Promise.all([...new Set(l)].map(u=>c.add(u).catch(()=>{})));await c.put('./',new Response(h,{headers:{'content-type':'text/html; charset=utf-8'}}));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('globum-')&&k!==N)await caches.delete(k);await self.clients.claim()})()));
// Neue index.html: erst alle neuen Dateien in den Vorrat, dann die Seite selbst, dann Altes weg. So passt im Vorrat immer alles zusammen
async function merke(c,h,s){const alt=async u=>await(await c.match(u))?.text()||'',vor=await alt('./')+await alt('./en.html'),l=[...new Set(liste(h))],neu=[];for(const u of l)if(!await c.match(u))neu.push(u);await Promise.all(neu.map(u=>c.add(u)));await c.put(s,new Response(h,{headers:{'content-type':'text/html; charset=utf-8'}}));
  // Die Dateien der vorigen Fassung bleiben noch liegen, vielleicht lädt gerade eine Seite damit
  const soll=new Set([...l,...liste(vor)].map(u=>new URL(u,self.registration.scope).href));for(const r of await c.keys())if(/\.(js|css)\?v=/.test(r.url)&&!soll.has(r.url))await c.delete(r)}
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||r.headers.has('range')||/\/(status\.json|sw\.js)$/.test(u.pathname)||/^\/(api|auth|rest)\//.test(u.pathname)||/\/drive\.html$/.test(u.pathname))return;
  if(r.mode==='navigate'){const s=/\/en\.html$/.test(u.pathname)?'./en.html':'./',netz=fetch(s,{cache:'no-cache'});
    e.waitUntil(netz.then(async a=>{if(a.status!==200)return;const k=a.clone();await merke(await caches.open(N),await k.text(),s)}).catch(()=>{}));
    e.respondWith((async()=>{const alt=await(await caches.open(N)).match(s);if(!alt)return netz;return Promise.race([netz.then(a=>a.status<500?a.clone():alt).catch(()=>alt),new Promise(ok=>setTimeout(()=>ok(alt),WARTE))])})());return}
  const fest=!/\.(js|css|webmanifest)$/.test(u.pathname)||/\/lib\//.test(u.pathname)||u.searchParams.has('v');
  e.respondWith((async()=>{const c=await caches.open(N),alt=await c.match(r);if(alt&&fest)return alt;
    const netz=fetch(r).then(a=>{if(a.status===200)c.put(r,a.clone()).catch(()=>{});return a});
    if(!alt)return netz;netz.catch(()=>{});return Promise.race([netz.then(a=>a.status<500?a:alt).catch(()=>alt),new Promise(ok=>setTimeout(()=>ok(alt),4000))])})())});

// Benachrichtigungen: Der Server schickt nur ein leeres Klingeln. Was es ist, fragt der Browser hier selbst nach (klingeln in schema.sql), nur Name und Art, nie der Inhalt.
// Schlüssel und Auswahl legt hinweise.js in den Speicher 'gpush'
const KL='./_klingel',RKN={de:{yippie:'Yippie',super:'Super',haha:'Haha',wow:'Wow',passt:'Passt',dabei:'Bin dabei',danke:'Danke',lecker:'Lecker',ohnein:'Oh nein',fern:'Fernweh',neid:'Neidisch',mit:'Nimm mich mit',traum:'Traumhaft',war:'War ich auch'},en:{yippie:'Yippee',super:'Great',haha:'Haha',wow:'Wow',passt:'Works for me',dabei:'I’m in',danke:'Thanks',lecker:'Yummy',ohnein:'Oh no',fern:'Wanderlust',neid:'Jealous',mit:'Take me along',traum:'Dreamy',war:'Been there'}};
const KLT={de:{chat:n=>n===1?'hat dir geschrieben':n+' neue Nachrichten',gchat:(n,w)=>n===1?w+' hat geschrieben':n+' neue Nachrichten',beitrag:()=>'hat eine Reise geteilt',fenster:()=>'hat etwas am Fensterplatz',einladung:()=>'lädt dich in ein Album ein',anfrage:()=>'möchte mit dir befreundet sein',ja:()=>'hat deine Anfrage angenommen',rk:s=>s?`hat mit „${s}“ reagiert`:'hat auf deine Nachricht reagiert',neu:'Es gibt etwas Neues'},
  en:{chat:n=>n===1?'sent you a message':n+' new messages',gchat:(n,w)=>n===1?w+' sent a message':n+' new messages',beitrag:()=>'shared a trip',fenster:()=>'put something in the window seat',einladung:()=>'invited you to an album',anfrage:()=>'would like to be your friend',ja:()=>'accepted your request',rk:s=>s?`reacted with “${s}”`:'reacted to your message',neu:'There’s something new'}};
async function klingel(){const c=await caches.open('gpush'),a=await c.match(KL),o=a&&await a.json(),T=KLT[o?.l]||KLT.de,zeig=(t,b,z)=>self.registration.showNotification(t,{body:b,tag:z||'neu',renotify:!!z,icon:'img/icon-192.png',data:z||''});
  const auf=await self.clients.matchAll({type:'window',includeUncontrolled:true}),da=auf.filter(x=>x.visibilityState==='visible');for(const x of auf)x.postMessage({klingel:1});if(da.length)return;
  if(!o)return zeig('Globum',T.neu);let r;try{r=await(await fetch(o.url+'/rest/v1/rpc/klingeln',{method:'POST',headers:{apikey:o.key,'content-type':'application/json'},body:JSON.stringify({schluessel:o.s,nach:o.n})})).json()}catch(e){return zeig('Globum',T.neu)}
  if(r.status!==200)return r.status===401?c.delete(KL):zeig('Globum',T.neu);const topf=new Map,g=o.g||0;let max=g;
  for(const e of r.neu||[]){max=Math.max(max,e.n);const chat=e.art==='chat',gr=e.art==='gchat',an=chat||gr?o.m:/^(anfrage|ja)$/.test(e.art)?o.a:o.b;if(!an||o.stumm.includes(e.von)||gr&&o.stumm.includes(e.gr))continue;
    const k=gr?e.gr:chat?e.von:e.art+'|'+e.von,t=topf.get(k)||{z:0};t.z++;t.neu||=e.n>g;const w=e.name||'Globum';t.t=gr?e.gn||w:w;t.x=e.rk!=null&&(chat||gr)?(gr?w+' ':'')+T.rk((RKN[o.l]||RKN.de)[e.rk]):(T[e.art]||T.ja)(t.z,w);topf.set(k,t)}
  o.g=max;await c.put(KL,new Response(JSON.stringify(o)));await Promise.all([...topf].filter(([,t])=>t.neu).map(([k,t])=>zeig(t.t,t.x,k)))}
self.addEventListener('push',e=>e.waitUntil(klingel()));
self.addEventListener('notificationclick',e=>{e.notification.close();const z=e.notification.data||'';e.waitUntil((async()=>{const l=await self.clients.matchAll({type:'window',includeUncontrolled:true}),f=l[0];if(f){await f.focus().catch(()=>{});return f.postMessage({ziel:z})}return self.clients.openWindow('./'+(z?'?z='+encodeURIComponent(z):''))})())});
