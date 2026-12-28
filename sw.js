// Die alte Adresse leitet nur noch weiter. Der Vorrat der App wird geleert, Alben im Browser bleiben unangetastet
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('globum-'))await caches.delete(k);await self.registration.unregister();for(const c of await self.clients.matchAll({type:'window'}))c.navigate(c.url).catch(()=>{})})()));
