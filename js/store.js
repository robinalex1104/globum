// Zustand + Speicherung (IndexedDB, nur auf diesem Gerät)
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36);
let S,db=null,firstRun=false;const urls={};
// Andere Konten auf diesem Gerät (wechsel.js). parkIds = alles, was dort vorkommt. Solche Bilder löscht dropBlobs nie
// Listen von Konten stehen immer alphabetisch nach Name, dann Benutzername (Robin, 28.12.2026)
const nachName=(a,b)=>String(a.name||'').localeCompare(String(b.name||''),'de',{sensitivity:'base'})||String(a.handle||'').localeCompare(String(b.handle||''),'de');
let PARK=[],parkIds=new Set;const idsIn=x=>(JSON.stringify(x)?.match(/"[\w.:\/-]{3,140}"/g)||[]).map(i=>i.slice(1,-1)),parkNeu=()=>{parkIds=new Set(idsIn(PARK.map(p=>p.S)))},parkSichern=()=>req(db.transaction('kv','readwrite').objectStore('kv').put(PARK,'park'));
const freshState=()=>({v:3,lines:false,dots:[],social:freshSocial(),mode:'system',theme:'papier',view:'book',
  people:SAMPLE_PEOPLE.map(([id,name,col])=>({id,name,col})),
  albums:SAMPLE_ALBUMS.map(a=>({...a,
    places:a.places.map(([n,lat,lon,k])=>({n,lat,lon,k})),
    photos:a.photos.map(([src,t,pi,cap])=>samplePhoto(src,t,a.places[pi][1],a.places[pi][2],cap)),
    stays:a.stays.map(s=>({...s,id:uid(),photos:s.photos.map(p=>samplePhoto(p))}))})),
  ticks:structuredClone(SAMPLE_TICKS),sug:freshSug()});
const samplePhoto=(src,t,lat,lon,cap='')=>({id:src,src,t,lat,lon,cap,land:!PORTRAIT.has(src)});
// Alles, was von anderen Konten kommt, geht hier durch: Bilder müssen echte Bilder sein, Kennungen haben nur harmlose Zeichen, Zahlen sind Zahlen.
// So kann niemand über ein Album oder einen Kommentar eigenen Code in die App bringen. Der Server prüft dasselbe noch einmal
const BILDOK=/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/,REINK=new Set('id,alb,cover,post,cid,re,u,von,by,src,style,type,k,s,mit,freunde,gr,chefin,wen,ref'.split(',')),REINZ=new Set(['lat','lon','fx','fy','ar']),REINT=new Set(['t','from','to']);
function rein(x,k='',tief=0){if(tief>9)return null;if(typeof x==='string')return k==='d'?BILDOK.test(x)?x:'':REINK.has(k)?x.replace(/[^\w.:/-]/g,'').slice(0,140):REINT.has(k)?/^[0-9T:. +Z-]{4,40}$/.test(x)?x:'':x.slice(0,3000);
  if(typeof x==='number')return Number.isFinite(x)?x:0;if(typeof x==='boolean'||x==null)return x??null;if(Array.isArray(x))return x.slice(0,5000).map(y=>rein(y,k,tief+1));if(typeof x!=='object')return null;
  const o={};for(const n of Object.keys(x)){if(!/^[\w-]{1,60}$/.test(n)||/^(__proto__|constructor|prototype)$/.test(n))continue;const v=x[n];if(REINZ.has(n)&&typeof v!=='number'||REINT.has(n)&&v!=null&&typeof v!=='number'&&typeof v!=='string')continue;o[n]=rein(v,n,tief+1)}return o}
const url=p=>!p?'':p.src?`img/${p.src}.jpg`:urls[p.id]||'';
const req=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function loadState(){buildFR();
  try{const o=indexedDB.open('reisealben',1);o.onupgradeneeded=()=>{o.result.createObjectStore('kv');o.result.createObjectStore('blobs')};db=await req(o);
    S=await req(db.transaction('kv').objectStore('kv').get('state'));firstRun=!S;PARK=await req(db.transaction('kv').objectStore('kv').get('park'))||[];parkNeu();
    const st=db.transaction('blobs').objectStore('blobs'),[k,b]=await Promise.all([req(st.getAllKeys()),req(st.getAll())]);k.forEach((id,i)=>urls[id]=URL.createObjectURL(b[i]));
  }catch(e){db=null}
  S||=freshState();S.sug||=freshSug();migrate();S.dots||=[];S.social||=freshSocial();upgrade();if(OHNE_BEISPIELE)leerStart();S.trash||=[];if(!S.netOn||!S.social.net)S.social.posts=S.social.posts.filter(p=>S.albums.some(a=>a.id===p.alb)||S.trash.some(e=>e.a.id===p.alb));
}
// Stand von vorher übernehmen: eigene Alben bleiben, Beispielalben werden durch die neuen ersetzt
function migrate(){if((S.v|0)>=2)return;const f=freshState(),had=S.albums.some(a=>a.id.startsWith('s-'));S.albums=[...(had?f.albums:[]),...S.albums.filter(a=>!a.id.startsWith('s-'))];
  for(const a of S.albums)a.style={tagebuch:'magazin',polaroid:'buch',sommer:'ton'}[a.style]||a.style;for(const a of S.albums)for(const p of a.photos){delete p.h;delete p.mean}S.sug=had?f.sug:[];S.theme||='papier';S.v=2;save()}
// Zählt jede Änderung: So weiß wischen.js, ob ein vorbereiteter Reiter noch stimmt
// Zwei Tabs im selben Browser: Wechselt einer das Konto (wechsel.js), darf der andere nichts mehr speichern, sonst überschriebe er das neue Konto. Endet die Kennung mit „-“, läuft der Wechsel noch
const TABK='globum.tab',tabNr=()=>{try{return localStorage.getItem(TABK)||''}catch(e){return''}},TABN=tabNr(),fremdTab=()=>tabNr()!==TABN,tabNeu=()=>{if(fremdTab()&&!tabNr().endsWith('-'))location.reload()};
addEventListener('storage',e=>{if(e.key===TABK)tabNeu()});document.addEventListener('visibilitychange',()=>{if(!document.hidden)tabNeu()});
let STAND=0;let saveT;function save(){STAND++;clearTimeout(saveT);saveT=setTimeout(()=>{if(fremdTab())return;try{db?.transaction('kv','readwrite').objectStore('kv').put(S,'state')}catch(e){toast('Speichern hat nicht geklappt')}},150)}
// Sofort speichern und warten, bis es sicher auf dem Gerät liegt (vor einem Neustart der App)
function keepNow(){clearTimeout(saveT);if(fremdTab())return Promise.resolve();return new Promise(r=>{try{const t=db.transaction('kv','readwrite');t.objectStore('kv').put(S,'state');t.oncomplete=t.onerror=()=>r()}catch(e){r()}})}
async function putBlob(id,blob,still){urls[id]=URL.createObjectURL(blob);if(db)try{await req(db.transaction('blobs','readwrite').objectStore('blobs').put(blob,id))}catch(e){if(!still)toast('Speicher voll: Foto bleibt nur bis zum Schließen. Platz schaffen',speicherSheet);return false}return true}
function dropBlobs(photos){for(const p of photos)if(p.tmp)LADE.weg.add(p.id);for(const p of photos)if(!p.src&&!parkIds.has(String(p.id).replace(/-v$/,'')))for(const k of[p.id,p.id+'-v'])if(urls[k]){URL.revokeObjectURL(urls[k]);delete urls[k];try{db?.transaction('blobs','readwrite').objectStore('blobs').delete(k)}catch(e){}}}
const album=id=>S.albums.find(a=>a.id===id)||forEyes(FR.find(a=>a.id===id)),person=id=>S.people.find(p=>p.id===id);
// Datum
const D=t=>new Date(t),dayKey=t=>{const d=D(t);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const fmt=(t,o)=>D(t).toLocaleDateString('de-DE',o);
const kt=p=>p.o??+D(p.t); // Sortierschlüssel: Aufnahmezeit, außer man hat das Bild verschoben
// Was man bei sich ausgeblendet hat (a.aus, siehe ausblenden.js). Anzeigen immer über sehB oder sortPhotos, Übertragung und Sicherung über a.photos
const istAus=(a,p)=>!!p.by&&p.by!=='me'&&!!a.aus?.includes(p.id),sehB=a=>a.aus?.length?a.photos.filter(p=>!istAus(a,p)):a.photos;
const sortPhotos=a=>{a.photos.sort((x,y)=>kt(x)-kt(y));return sehB(a)};
const span=a=>{const p=a.photos,f=a.from||(p[0]&&dayKey(kt(p[0]))),t=a.to||(p.length&&dayKey(kt(p[p.length-1])))||f;return f?[f+'T12:00',t+'T12:00']:null};
const year=a=>{const s=span(a);return s?D(s[0]).getFullYear():0};
function dates(a){const s=span(a);if(!s)return a.plan?'Termin noch offen':'Ohne Datum';const[f,t]=s,long={day:'numeric',month:'long',year:'numeric'};if(a.live)return'Seit '+fmt(f,long);if(dayKey(f)===dayKey(t))return fmt(f,long);
  const same=D(f).getFullYear()===D(t).getFullYear(),sm=same&&D(f).getMonth()===D(t).getMonth();return(sm?D(f).getDate()+'.':fmt(f,same?{day:'numeric',month:'long'}:long))+' bis '+fmt(t,long)}
const ar=p=>p.ar||(p.land?1.5:.75);
const cover=a=>a.own||sehB(a).find(p=>p.id===a.cover)||sehB(a)[0]||a.stays.flatMap(s=>s.photos)[0];
const pos=a=>a.fy!=null?`object-position:${a.fx}% ${a.fy}%`:'';
const covImg=(a,cls='',x='')=>{const c=cover(a);return c?`<img class="${cls}" src="${url(c)}" alt="" style="${pos(a)}" ${x}>`:`<span class="${cls} nocov">${IC.photo}</span>`};

// Ohne erfundene Freunde, Beispielreisen, Fensterplätze und Mitteilungen: immer in der Web-Version (github.io), in der App nach „Beispiele entfernen“ (beiWeg in neustart.js).
// localStorage globum.leer = 1 gilt für das ganze Gerät, auch für andere Konten darauf: leerStart räumt bei jedem Start auf
const OHNE_BEISPIELE=location.hostname.endsWith('github.io')||localStorage.getItem('globum.leer')==='1',istBspU=u=>/^(p[1-5]|u[1-3])$/.test(u),istBspA=id=>/^[sf]-/.test(id);
// Eigenes und alles von echten Freunden bleibt. Beispielpersonen, die jemand in eigenen Alben markiert hat, bleiben dort als Namen stehen
function leerStart(){if(firstRun){S.albums=[];S.ticks={c:{},r:{}};S.sug=[];S.dots=[];S.social.posts=[]}const x=S.social,netz=u=>/^k/.test(u),ohne=l=>(l||[]).filter(u=>!istBspU(u));
  x.friends=x.friends.filter(netz);x.req=x.req.filter(netz);x.sent=x.sent.filter(netz);x.inv=(x.inv||[]).filter(i=>netz(i.u));for(const u in x.chats)if(!netz(u))delete x.chats[u];x.saved=(x.saved||[]).filter(id=>!istBspA(id));x.nx=(x.nx||[]).filter(n=>n.k==='jahr'||n.k==='vorjahr'||netz(n.by));
  for(const k of['fav','merk','mute','block'])if(x[k])x[k]=ohne(x[k]);if(x.rep)x.rep=x.rep.filter(r=>!istBspU(r.u));for(const k of['frf','reqT','gebx'])for(const u in x[k]||{})if(istBspU(u))delete x[k][u];
  for(const k in x.gr||{}){const g=x.gr[k],n=(g.mit||[]).length;g.mit=ohne(g.mit);if(g.mit.length<n&&!g.mit.some(netz)&&!/^k.*\//.test(k))delete x.gr[k]}
  S.albums=S.albums.filter(a=>!istBspA(a.id));S.trash=(S.trash||[]).filter(e=>!istBspA(e.a.id));S.sug=[];for(const a of S.albums)if(a.with?.some(w=>istBspU(w.u)))a.with=a.with.filter(w=>!istBspU(w.u));
  for(const k in SAMPLE_TICKS.c)delete S.ticks?.c?.[k];for(const k in SAMPLE_TICKS.r)delete S.ticks?.r?.[k];const da=new Set([...S.albums,...S.trash.map(e=>e.a)].flatMap(a=>a.people||[]));S.people=(S.people||[]).filter(p=>!istBspU(p.id)||da.has(p.id));
  for(const u in USERS)if(!USERS[u].net)delete USERS[u];FR=FR.filter(a=>!istBspA(a.id));for(const l of[FPOSTS,FNOTES])for(let i=l.length;i--;)if(istBspA(l[i].alb))l.splice(i,1);for(const u in FSTORIES)if(istBspU(u))delete FSTORIES[u]}
