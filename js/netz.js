// Test-Netz: mehrere echte Konten über den kleinen Test-Server in serve.py. Nur über den Admin-Modus einschaltbar.
// Jedes Browserfenster mit eigener Adresse (localhost:8080, :8081, :8082, Emulator) ist ein eigenes Konto.
// Fremde Konten landen in USERS, ihre Beiträge in FR und FPOSTS. So zeigen die vorhandenen Ansichten sie ohne Umbau an.
// Der Server entscheidet, was erlaubt ist (nur Freunde schreiben, kommentieren, stempeln). Die App fragt ihn und zeigt seine Antwort.
// In der Android-App kommt die Seite aus der App selbst. Das Test-Netz läuft dann auf dem PC (per adb reverse unter 127.0.0.1:8080)
const NETBASE=location.host==='appassets.androidplatform.net'?'http://127.0.0.1:8080':'';
let netT=null,netBusy=false,netMeKey='',netKtoDa=false;
const NETP=()=>X().net;
// Zum Ausprobieren (Admin): '' = alles normal, 'netz' = Gerät ohne Netz, 'server' = Server antwortet nicht
let AUSFALL='';
const isNet=u=>!!USERS[u]?.net;
const netGid=id=>NETP().id+'/'+id;
async function netCall(path,body){if(AUSFALL){netOffline(true);return{ok:false,status:0,fehler:'Keine Verbindung'}}try{const r=await fetch(NETBASE+'/api/'+path,body?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}:{cache:'no-store'});const j=await r.json().catch(()=>({}));if(SPRACHE==='en'&&j.fehler)j.fehler=enFehl(j.fehler);netOffline(false);return{ok:r.ok,status:r.status,...j}}catch(e){netOffline(true);return{ok:false,status:0,fehler:'Keine Verbindung'}}}
// Ohne Verbindung: Hinweis oben mit drehendem Symbol. Aktionen werden gemerkt und nachgeholt, sobald es wieder geht
// Hat das Gerät Netz, aber der Server antwortet nicht, ist es eine Störung. Dann fragt die App bei der Webseite nach, ob dort ein Hinweis steht (status.json)
let stoerT=0,stoerX='';
function netOffline(off){let b=$('#netoff');if(!off){b?.classList.remove('on');return}if(!b){b=document.createElement('div');b.id='netoff';b.setAttribute('role','status');b.innerHTML='<i class="spin" aria-hidden="true"></i><span></span>';document.body.append(b)}
  const server=navigator.onLine!==false&&AUSFALL!=='netz',tx=server?stoerX||`${APPN} hat gerade eine Störung. Deine Alben sind da, der Rest wird nachgeholt`:'Keine Verbindung. Wird nachgeholt',sp=$('span',b);if(sp.textContent!==tx)sp.textContent=tx;b.classList.add('on');
  if(server&&Date.now()-stoerT>3e5){stoerT=Date.now();fetch(GLOBUM_LINK+'status.json',{cache:'no-store'}).then(r=>r.json()).then(j=>{stoerX=typeof j.hinweis==='string'?j.hinweis.trim().slice(0,200):'';if($('#netoff.on'))netOffline(true)}).catch(()=>{})}}
// Hinweis für alle (vom Team über den Server), lässt sich wegtippen
function netHinweis(x){x=typeof x==='string'?x.slice(0,200):'';let b=$('#hinw');if(!x||X().hinwWeg===x){b?.remove();return}if(!b){b=document.createElement('div');b.id='hinw';b.setAttribute('role','status');b.innerHTML=`<span></span><button class="x" aria-label="Hinweis schließen">${IC.x}</button>`;document.body.append(b);b.lastElementChild.onclick=()=>{X().hinwWeg=$('span',b).textContent;save();b.remove()}}if($('span',b).textContent!==x)$('span',b).textContent=x}
// NETSELBST holt netShared() beim nächsten Abgleich von allein nach, das muss nicht in die Warteliste. „warte“ = der Server bremst, weil es zu viel auf einmal war
const NETSELBST=new Set(['gfoto','gfoto_weg','gmeta','einladen','rauswerfen','galbum_weg','verlassen']);let bremsT=0;
async function netTun(typ,an,daten={}){if(!S.netOn||!NETP())return null;const r=await netCall('tun',{von:NETP().id,typ,an,daten});if(r.ok&&NETP().voll?.length&&/^(loeschen|fenster_weg|gfoto_weg|galbum_weg|verlassen)$/.test(typ))NETP().vollT=0;if(r.warte&&Date.now()-bremsT>6e4){bremsT=Date.now();toast(r.fehler)}
  if(r.status===0||r.warte&&typ!=='anfrage'){if(NETSELBST.has(typ))return{ok:false,later:true};(NETP().outbox||=[]).push({typ,an,daten});save();return{ok:true,later:true}}if(!r.ok&&!r.warte)toast(r.fehler||'Hat nicht geklappt');return r}
async function netFlush(){const q=NETP().outbox;if(!q?.length)return;const spaeter=new Set;for(const x of [...q]){if(spaeter.has(x.typ))continue;const{typ,an,daten}=x,r=await netCall('tun',{von:NETP().id,typ,an,daten});if(r.status===0&&(x.n=(x.n||0)+(r.kaputt?1:0))<20)return false;if(r.warte){spaeter.add(x.typ);continue}q.splice(q.indexOf(x),1);save();if(!r.ok)toast(r.fehler||'Eine Aktion ließ sich nicht nachholen')}if(!q.length)toast('Alles nachgeholt')}

// Fremde Alben und Beiträge in die Listen der App einhängen
function netAlbum(a){if(a.own)netBlob(a.own);a.photos.forEach(netBlob);const al={...a,photos:a.photos.map(p=>({...p})),stays:[],people:[],places:a.places||[]};const i=FR.findIndex(x=>x.id===a.id);if(i>=0)FR[i]=al;else FR.push(al);return al}
function netPostIn(p){const i=FPOSTS.findIndex(x=>x.id===p.id);if(i>=0)FPOSTS[i]=p;else FPOSTS.push(p);return p}
function netUser(id,k){if(!/^k[\w-]{1,60}$/.test(id)||!k)return;USERS[id]={...(USERS[id]||{}),gone:0,name:k.name||'?',handle:k.handle||'',bio:k.bio||'',open:k.offen?1:0,av:null,avd:X().net?.av?.[id]?.d||'',n:k.freunde??USERS[id]?.n??0,mod:k.mod?1:0,adm:k.adm?1:0,net:1}}

function netInit(){if(!S.netOn)return;X().net||={id:'k'+uid(),seq:0,albums:[],posts:[],users:{}};const n=NETP();n.albums||=[];n.posts||=[];n.users||={};for(const k of['albums','posts','malbums','mposts'])if(n[k])n[k]=rein(n[k]);
  for(const id in n.users)netUser(id,n.users[id]);n.albums.forEach(netAlbum);(n.malbums||[]).forEach(netAlbum);(n.mposts||[]).forEach(netPostIn);S.albums.forEach(a=>a.photos.forEach(p=>{if(p.d)netBlob(p)}));n.posts.forEach(netPostIn);netMeKey='';netKtoDa=false;clearInterval(netT);netT=setInterval(()=>document.hidden||netPoll(),2500);netPoll()}
function netStop(){clearInterval(netT);netT=null}
// Name, Benutzername, Text und Sichtbarkeit können auf einem anderen eigenen Gerät geändert worden sein. Deshalb fragt die App nach jedem Öffnen zuerst, was am Server steht (28.12.2026):
// Vorher meldete sie ihren alten Stand. War der alte Benutzername schon neu vergeben, blieb sie darauf sitzen und kam nicht mehr in Verbindung, nach 30 Tagen hätte sie den neuen sogar zurückgesetzt.
// kS = zuletzt am Server bestätigter Stand. Was hier seitdem geändert wurde, gilt als neu und bleibt. 0 = keine Verbindung, 1 = nichts Neues, 2 = übernommen. nurName: der Server hat den Benutzernamen gerade abgelehnt
const ktoS=m=>({name:m.name,handle:m.handle,bio:m.bio||'',open:!!m.open});
async function netKto(nurName){const n=NETP(),r=await sbRpc('mein_konto');if(r.status===0)return 0;const k=r.konto;if(!r.ok||!k?.handle||n!==NETP())return 1;const m=X().me,v={name:k.name||m.name,handle:k.handle,bio:k.bio||'',open:!!k.offen},j=ktoS(m),fremd=k.handle!==(n.kS?.handle||n.handle||k.handle);let neu=false;
  for(const f of nurName?['handle']:['name','handle','bio',...(S.einfach?[]:['open'])])if(v[f]!==j[f]&&(n.kS?n.kS[f]===j[f]:fremd&&(f!=='handle'||j.handle===n.handle))){m[f]=v[f];neu=true}
  if(neu){n.handle=k.handle;n.kS=v;save();drawNavAv();if(tab==='profil')drawProfile()}return neu?2:1}
async function netHallo(){if(X().me.out)return false;const m=X().me,key=JSON.stringify([m.name,m.handle,m.bio,!!m.open]);if(key===netMeKey||!S.intro&&!X().me.legal)return true;if(supaOn()&&S.intro&&!netKtoDa){const g=await netKto();if(g===0)return false;netKtoDa=true;return g===2?netHallo():netHalloR()}return netHalloR()}
async function netHalloR(){const m=X().me,key=JSON.stringify([m.name,m.handle,m.bio,!!m.open]),ks=ktoS(m);const r=await netCall('hallo',{id:NETP().id,name:m.name,handle:m.handle,bio:m.bio,offen:!!m.open});if(r.ok){netMeKey=key;vtNach();NETP().handle=ks.handle;NETP().kS=ks;return true}if(r.warte)return false;if(r.status===403){netStop();r.eltern?elternNoetig():toast(r.fehler);return false}/* Auf einem anderen eigenen Gerät geändert: Der Server hat recht */if((r.status===429||r.status===409)&&supaOn()&&await netKto(true)===2)return netHalloR();if(r.status===429&&NETP().handle&&m.handle!==NETP().handle){m.handle=NETP().handle;save();if(tab==='profil')drawProfile();toast(r.fehler);return false}if(r.status===409&&NETP().handle){m.handle=NETP().handle;delete m.hT;save();if(tab==='profil')drawProfile();toast(`Diesen Benutzernamen gibt es schon. Du bleibst @${m.handle}`);return false}if(r.status===409){netMeKey=key;toast('Diesen Benutzernamen gibt es im Test-Netz schon')}return false}

// Team = Admin-Konto. Das sagt nur der Server, und er prüft es bei jedem Zugriff selbst. In der Browser-Version gibt es den Bereich gar nicht
let TEAM=false,TEAMN=0,FEEDN=0,ROLLE='',NSV=0; // ROLLE: 'admin' = Team, 'mod' = Moderator. NSV = Fassung der Server-Regeln, ab 2 gibt es Gruppen, „gesehen“ und Passfotos, ab 3 Fensterplatz, Videos, Hintergründe, Feedback
const adminDa=()=>typeof projektHTML==='function'&&(!!HUE()&&TEAM||/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&localStorage.getItem('globum.dev')==='1');
// Konten, die dieses Gerät kennen muss: Chats, Gemerkte, wer kommentiert oder gestempelt hat. Alle anderen findet nur die Suche
function netKennt(){const x=X(),n=NETP(),l=new Set([...x.friends,...x.req,...x.sent,...(x.merk||[]),...(x.block||[]),...Object.keys(x.chats||{}),...Object.values(x.gr||{}).flatMap(g=>[...g.mit,...g.c.slice(-200).map(m=>m.by)]),netPeekU,...suchU,...(x.nx||[]).map(e=>e.by)]);for(const p of[...x.posts,...n.posts,...(n.mposts||[])]){l.add(p.by);for(const u in p.st||{})l.add(u);for(const c of p.cm||[])l.add(c[0])}for(const a of[...S.albums,...n.albums]){l.add(a.by);for(const w of a.with||[])l.add(w.u)}return[...l].filter(u=>/^k[0-9a-f]{8}-[0-9a-f-]{27}$/.test(u||'')).slice(0,1000)}
// Gibt es das Konto noch? Gelöschte (und wer mich blockiert hat) fehlen in der Antwort des Servers. Alles von ihnen ist sofort unsichtbar
const daU=u=>!/^k[0-9a-f]{8}-/.test(u||'')||u===NETP()?.id||!!USERS[u]&&!USERS[u].gone;
// Was 30 Tage lang verschwunden blieb, kommt ganz vom Gerät: Kommentare, Stempel und Einträge in der Post. So lange kann jemand eine Blockierung noch aufheben
let putzT=0;function restPutz(da){if(Date.now()-putzT<6e5)return;putzT=Date.now();const n=NETP(),x=X(),f=n.fort||={},alt=putzT-30*DAY,ids=netKennt();for(const u in f)if(da[u]||!ids.includes(u))delete f[u];for(const u of ids)if(!da[u]&&u!==n.id)f[u]||=putzT;
  const tot=new Set(Object.keys(f).filter(u=>f[u]<alt));if(tot.size)for(const p of[...x.posts,...n.posts,...(n.mposts||[]),...Object.values(n.gp||{})]){if(p.cm)p.cm=p.cm.filter(c=>!tot.has(c[0]));for(const u in p.st||{})if(tot.has(u))delete p.st[u]}
  x.nx=(x.nx||[]).filter(e=>!tot.has(e.by)&&(e.t>alt||noteDa(e)));x.inv=(x.inv||[]).filter(i=>!tot.has(i.u))}
// Liegt ein geteiltes Album im Papierkorb oder ist es ganz weg, verschwindet der Beitrag auch bei Freunden, samt Kommentaren und Stempeln (28.12.2026, vorher blieb er dort für immer stehen). Klappt es gerade nicht, versucht es der nächste Abgleich
async function postPutz(){for(const p of X().posts.filter(p=>!S.albums.some(a=>a.id===p.alb))){const r=await netCall('tun',{von:NETP().id,typ:'loeschen',an:null,daten:{post:netGid(p.id)}});if(!r.ok&&![400,403,404].includes(r.status))return;X().posts=X().posts.filter(q=>q!==p);save()}}
async function netPoll(){if(!S.netOn||netBusy||!NETP())return;netBusy=true;try{if(!await netHallo())return;if(await netFlush()===false)return;meldNach();fbNach();await postPutz();await netShared();await netMerk();const n=NETP(),r=await netCall(`post?id=${encodeURIComponent(n.id)}&nach=${n.seq}`);if(!r.ok)return;gerVor(r);let ch=false;const vor=ROLLE+TEAMN+'|'+FEEDN;TEAM=r.team===true;ROLLE=TEAM?r.rolle||'admin':'';NSV=+r.v||0;TEAMN=+r.meldungen||0;FEEDN=+r.feedback||0;if(vor!==ROLLE+TEAMN+'|'+FEEDN)ch=true;netHinweis(r.hinweis);
  for(const[id,k]of Object.entries(r.konten||{}))if(id!==n.id&&JSON.stringify(n.users[id])!==JSON.stringify(k)){n.users[id]=k;netUser(id,k);ch=true}
  // Konten, die der Server nicht mehr zeigt (gelöscht oder haben mich blockiert), sind nicht mehr auffindbar
  for(const id in n.users)if(!(r.konten||{})[id]){delete n.users[id];if(USERS[id])USERS[id].gone=1;X().req=X().req.filter(u=>u!==id);X().sent=X().sent.filter(u=>u!==id);ch=true}
  // Anfragen von oder an Konten, die es nicht mehr gibt, fallen weg (Netz-Konten beginnen mit k)
  const lebt=u=>!/^k/.test(u)||!!(r.konten||{})[u];if(!X().req.every(lebt)||!X().sent.every(lebt)){X().req=X().req.filter(lebt);X().sent=X().sent.filter(lebt);ch=true}
  // Freundschaften bestimmt der Server
  const fr=new Set(r.freunde||[]);for(const u of new Set([...X().friends,...Object.keys(X().chats),...Object.keys(n.fen||{})]))if(/^k[0-9a-f-]{36}$/.test(u)&&!fr.has(u)){chatWeg(u);ch=true}
  const local=X().friends.filter(u=>!isNet(u)),now=[...local,...[...fr].filter(u=>USERS[u])];if(now.join()!==X().friends.join()){X().friends=now;ch=true}
  wegSammel(r.events);for(const e of r.events||[]){netEvent(e);n.seq=Math.max(n.seq,e.n);ch=true}
  if(netGruppen(r.gruppen))ch=true;netProfil();if(fenAuf())ch=true;if(albAuf())ch=true;
  restPutz(r.konten||{});gerNach();if(ch){save();netRedraw()}warnZeig();netAuf()}finally{netBusy=false}}

function netRedraw(){if(tab==='feed')drawFeed();if(tab==='freunde')drawFriends();if(tab==='profil')drawProfile();redrawScreens?.();$$('.scr.chat').forEach(e=>e.netDraw?.());drawNavAv();$$('.sheet').forEach(e=>e.netDraw?.())}

function netEvent(e){const n=NETP(),d=e.daten||{},von=e.von,nm=()=>first(von);
  if(e.typ==='anfrage'){if(!X().req.includes(von)&&!X().friends.includes(von)){X().req.push(von);(X().reqT||={})[von]=e.t;if(!d.still)toast(`${nm()} möchte mit dir befreundet sein`,()=>anfrSheet())}return}
  if(e.typ==='zurueck'){X().req=X().req.filter(u=>u!==von);return}
  if(e.typ==='antwort'){X().sent=X().sent.filter(u=>u!==von);if(d.ja){if(!X().friends.includes(von))X().friends.push(von);toast(`Du und ${nm()} seid jetzt befreundet`,()=>profScreen(von))}return}
  if(e.typ==='entfreunden'){X().friends=X().friends.filter(u=>u!==von);X().sent=X().sent.filter(u=>u!==von);X().req=X().req.filter(u=>u!==von);if(chatWeg(von))toast(`Du und ${nm()} seid nicht mehr befreundet. Der Chat ist gelöscht`);return}
  if(gruppeEvent(e)||ankEvent(e))return;
  if(e.typ==='rolle'){sheet('Du bist jetzt Moderator',`<p>Du hilfst mit, dass es bei ${APPN} freundlich bleibt. Du kannst Meldungen prüfen, Beiträge löschen und Konten sperren.</p><p class="small">Das geht in der Android-App: in der Post unter „Meldungen“ und „Feedback“, im Profil einer Person und an jedem Beitrag über die drei Punkte.</p>`,{},'<button class="btn" data-do="close">Verstanden</button>');return}
  if(e.typ==='beitrag'){const a={...d.album,by:von},p={...d.post,by:von,st:{},cm:[]};if(d.gr)p.gr=d.gr;p.cm=cmRein(p,d.cm);for(const s of Array.isArray(d.st)?d.st:[])if(STAMPS[s?.k]&&s.u)p.st[s.u]=s.k;const ai=n.albums.findIndex(x=>x.id===a.id);if(ai>=0){albHalten(n.albums[ai],a);n.albums[ai]=a}else n.albums.push(a);const old=n.posts.find(x=>x.id===p.id);if(old){if(!d.st)p.st=old.st;if(!d.cm)p.cm=old.cm;n.posts[n.posts.indexOf(old)]=p}else n.posts.push(p);const dir=!!d.gr||/\/c[^/]*$/.test(p.id)||(n.dir||[]).includes(p.id);if(dir||d.alt&&!warImFeed(von,p))p.old=1;netAlbum(a);netPostIn(p);if(!d.alt&&!dir){if(!old)(X().nx||=[]).push({id:'nx'+e.n,by:von,t:e.t,alb:a.id,k:'shared'});toast(`${nm()} hat „${a.title}“ geteilt`,()=>album(a.id)?openAlbum(a.id):profScreen(von))}return}
  const p=netFind(d.post);if(!p)return;
  const mine=X().posts.includes(p),stWeg=()=>{X().nx=(X().nx||[]).filter(x=>!(x.k==='stamp'&&x.by===von&&x.alb===p.alb))},note=x=>{if(mine)(X().nx||=[]).push({id:'nx'+e.n,by:von,t:e.t,alb:p.alb,...x})};
  if(e.typ==='kommentar'){const cid=d.cid||von+':'+e.t,re=reLok(p,d.re);if(!p.cm.some(c=>c[3]===cid)){p.cm.push([von,d.x,d.t||e.t,cid,re]);note({k:'comment',x:d.x,ck:cid});if(!mine&&d.re?.startsWith(n.id+':'))(X().nx||=[]).push({id:'nx'+e.n,by:von,t:e.t,alb:p.alb,k:'reply',x:d.x,ck:cid,po:p.id})}return}
  if(e.typ==='stempel'){if(d.k&&!STAMPS[d.k])return;p.st||={};if(d.k){X().srm=(X().srm||[]).filter(x=>x!==p.id+von);p.st[von]=d.k;if(mine)stWeg();note({k:'stamp',s:d.k})}else{delete p.st[von];if(mine)stWeg()}return}
  if(e.typ==='loeschen'&&e.von===n.id){const id=String(d?.post||'').slice(n.id.length+1),l=X().posts.length;X().posts=X().posts.filter(x=>x.id!==id);if(X().posts.length<l){toast('Ein Beitrag von dir wurde nach einer Meldung entfernt');return true}return false}
  if(e.typ==='loeschen')netPostWeg(p)}
// Beitrag zu einer Kennung im Netz: eigene haben die Form "meineId/m123", fremde stehen in FPOSTS
function netFind(gid){const n=NETP();if(!gid)return null;if(gid.startsWith(n.id+'/'))return X().posts.find(p=>p.id===gid.slice(n.id.length+1));return n.posts.find(p=>p.id===gid)||(n.mposts||[]).find(p=>p.id===gid)}
const netPid=id=>{const p=postBy(id);if(!p)return null;return isMe(p.by)?netGid(p.id):isNet(p.by)?p.id:null};

// Eigene Aktionen ins Netz schicken
// Kommentar-Kennungen gelten im ganzen Netz: "KontoId:Zeit". Lokal heißen eigene Kommentare anders, deshalb hier übersetzen
const netCid=(p,k)=>{if(!k)return null;if(k.startsWith(p.id+'me'))return NETP().id+':'+k.slice(p.id.length+2);return p.cm.find(c=>c[3]===k)?.[3]||null};
async function netCm(id,c){if(!S.netOn||!NETP())return;const g=netPid(id),p=postBy(id);if(g)await netTun('kommentar',null,{post:g,x:c.x,t:c.t,cid:NETP().id+':'+c.t,re:netCid(p,c.re)})}
async function netSt(id,k){if(!S.netOn||!NETP())return;const g=netPid(id);if(g)await netTun('stempel',null,{post:g,k:k||null})}
async function netThumb(p,max=640,q=.72){const u=url(p);if(!u)return null;try{const i=new Image();i.src=u;await i.decode();const k=Math.min(1,max/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*k);c.height=Math.round(i.naturalHeight*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);let d=c.toDataURL('image/jpeg',q);while(d.length>39e4&&q>.3)d=c.toDataURL('image/jpeg',q-=.12);return d.length>4e5?null:d}catch(e){return null}}
async function netPost(p){if(!S.netOn||!NETP())return;const a=album(p.alb);if(!a)return;const wahl=netWahl(a),cv0=cover(a);if(cv0&&!isVid(cv0)&&wahl.indexOf(cv0)>11){wahl.splice(wahl.indexOf(cv0),1);wahl.unshift(cv0)}const ph=wahl.slice(0,12),rest=wahl.slice(12),out=[];
  for(const x of ph){const b=await netBild(x);if(b)out.push(b)}
  const cv=cover(a),album_={id:netGid(a.id),title:a.title,style:a.style,cover:cv?netGid(cv.id):'',places:a.places,from:a.from,to:a.to,...(a.ev?{ev:a.ev,wo:a.wo||''}:{}),...(a.words?.length?{words:a.words}:{})},post={id:netGid(p.id),alb:album_.id,type:p.type,t:p.t,x:p.x||''};
  if(a.own){const d=await netThumb(a.own);if(d)album_.own={id:netGid(a.own.id),d,cap:'',land:!!a.own.land,ar:a.own.ar};if(a.fy!=null)Object.assign(album_,{fx:a.fx,fy:a.fy})}
  const r=await netTun('beitrag',null,{id:post.id,album:{...album_,photos:out},post,...(p.gr?{gr:p.gr}:{}),...(p.nurAn?{nur:p.nurAn}:p.only?{nur:X().friends.filter(isNet)}:{})});if(r?.ok&&NSV>=3){for(const x of rest)aufDazu({a:'bild',alb:a.id,p:x.id,id:netGid(x.id),ort:post.id});for(const x of wahl)if(isVid(x)&&!x.src)aufDazu({a:'film',alb:a.id,p:x.id,id:netGid(x.id),ort:post.id});save()}
  if(r?.ok&&NSV>=3&&rest.length)toast(`Verschickt. ${rest.length===1?'Ein weiteres Bild folgt':rest.length+' weitere Bilder folgen'}, lass ${APPN} so lange offen`);else if(r?.ok&&!p.gr&&!p.nurAn)r.an?toast(`An ${r.an} ${r.an===1?'Freund':'Freunde'} verschickt`):toast('Du hast hier noch keine Freunde. Lade jemanden ein',freundeHin)}
async function netGone(){if(S.netOn&&NETP())return netCall('weg',{id:NETP().id})}

// Bestehende Knöpfe umleiten, wenn es um ein Konto im Netz geht
(()=>{const add=SACT.addu,st=SACT.stampit,ans=answerReq;
  SACT.addu=async(u,...r)=>{if(!isNet(u))return add(u,...r);const on=X().sent.includes(u),res=await netTun(on?'zurueck':'anfrage',u);if(!res?.ok)return;if(res.befreundet){X().sent=X().sent.filter(x=>x!==u);X().req=X().req.filter(x=>x!==u);if(!X().friends.includes(u))X().friends.push(u);save();drawFList?.();redrawScreens();return toast(`Du und ${first(u)} seid jetzt befreundet`)}await add(u,...r)};
  SACT.stampit=(id,k,...r)=>{st(id,k,...r);netSt(id,k)};
  answerReq=(u,yes)=>{if(isNet(u))netTun('antwort',u,{ja:!!yes});ans(u,yes)}})();

// Gemeinsame Alben über das Netz. Statt jeden Knopf umzubauen, vergleicht netShared() bei jedem Abholen den Stand:
// neue Einladungen, eigene neue oder gelöschte Bilder, entfernte Mitglieder, verlassene Alben. Was sich geändert hat, geht an den Server.
// Kennung eines gemeinsamen Albums im Netz: "BesitzerId/AlbumId". Eigene Bilder heißen "MeineId/BildId".
const netAid=a=>isNet(owner(a))?a.id:netGid(a.id);
const netLocalAlb=gid=>{const n=NETP();return[...S.albums,...(S.trash||[]).map(e=>e.a)].find(a=>a.id===gid||(gid.startsWith(n.id+'/')&&a.id===gid.slice(n.id.length+1)))};
const mineP=p=>!p.by||p.by==='me';
const netFid=p=>p.id.startsWith('k')&&p.id.includes('/')?p.id:netGid(p.id);
function netFotoIn(f){const p={...f,by:f.von};delete p.von;return netBlob(p)}
async function netShared(){const n=NETP();n.gs||={};
  for(const a of S.albums){const mine=owner(a)==='me',netMem=(a.with||[]).filter(w=>isNet(w.u));if(!(mine&&(netMem.length||n.gs[netGid(a.id)]))&&!isNet(owner(a)))continue;
    const gid=netAid(a),st=n.gs[gid]||={f:[],m:[]};
    const cv=cover({...a,aus:null}),meta=mine?{title:a.title,places:a.places,from:a.from,to:a.to,style:a.style,...(a.ev?{ev:a.ev,wo:a.wo||''}:{}),cover:cv?netFid(cv):''}:undefined;
    const own=a.photos.filter(p=>mineP(p)&&(NSV>=3||!isVid(p)));
    for(const p of own){const fid=netFid(p);if(st.f.includes(fid))continue;const d=await netThumb(p);if(!p.src&&!d){st.f.push(fid);continue}
      const r=await netTun('gfoto',null,{alb:gid,meta,foto:{id:fid,...(d?{}:{src:p.src}),t:p.t,...(evBild(p)?{}:{lat:p.lat,lon:p.lon}),cap:p.cap||'',land:p.land,...(p.ar?{ar:p.ar}:{}),...(isVid(p)?{video:1,dur:Math.round(Math.min(p.dur||5,FILMSEK))}:{}),...(d?{d}:{})}});if(!r?.ok||r.later)return;st.f.push(fid);if(isVid(p)&&!p.src)aufDazu({a:'film',alb:a.id,p:p.id,id:fid,ort:gid});save()}
    for(const fid of [...st.f])if(!a.photos.some(p=>mineP(p)&&netFid(p)===fid)){const r=await netTun('gfoto_weg',null,{alb:gid,id:fid});if(r?.later||(r&&!r.ok&&r.status!==403))return;st.f=st.f.filter(x=>x!==fid);save()}
    // Erst die Bilder, dann die Einladungen: So sehen Eingeladene schon vor dem Zusagen, worum es geht
    if(mine){for(const w of netMem)if(!st.m.includes(w.u)){const r=await netTun('einladen',w.u,{alb:gid,meta});if(!r?.ok||r.later)return;st.m.push(w.u);save()}
      for(const u of [...st.m])if(!netMem.some(w=>w.u===u)){const r=await netTun('rauswerfen',u,{alb:gid});if(!r?.ok||r.later)return;st.m=st.m.filter(x=>x!==u);save()}
      const mk=JSON.stringify(meta);if(NSV>=3&&st.m.length&&st.mk!==mk){const r=await netTun('gmeta',null,{alb:gid,meta});if(!r||r.later)return;st.mk=mk;save()}}}
  // Alben, die es hier nicht mehr gibt: verlassen (fremde) oder für alle löschen (eigene)
  for(const gid of Object.keys(n.gs))if(!netLocalAlb(gid)){const r=await netTun(gid.startsWith(n.id+'/')?'galbum_weg':'verlassen',null,{alb:gid});if(r?.later)return;delete n.gs[gid];save()}}

// Ist das Album gerade offen, schließen, und die Listen neu zeichnen
function netGoneAlb(a){if(a.film)dropBlobs([a.film]);if(cur===a)closeAlbum();refresh?.()}
function netSharedEvent(e){const n=NETP(),d=e.daten||{},von=e.von;n.gs||={};
  if(e.typ==='einladung'){const al={id:d.alb,by:von,...d.meta,photos:(d.fotos||[]).map(netFotoIn),with:(d.mit||[]).filter(u=>u!==von&&u!==n.id).map(u=>({u,st:'in'}))};
    const i=n.albums.findIndex(x=>x.id===al.id);i>=0?n.albums[i]=al:n.albums.push(al);netAlbum(al);
    if(!(X().inv||=[]).some(x=>x.alb===d.alb))X().inv.push({u:von,alb:d.alb,t:e.t});toast(`${first(von)} lädt dich in „${d.meta?.title||'ein Album'}“ ein`,()=>notesScreen());return true}
  if(e.typ==='galbum'){const a=netLocalAlb(d.alb);if(!a)return true;for(const f of d.fotos||[])if(f.von!==n.id&&!a.photos.some(p=>p.id===f.id))a.photos.push(netFotoIn(f));
    for(const u of d.mit||[])if(u!==n.id&&u!==owner(a)&&!(a.with||=[]).some(w=>w.u===u))a.with.push({u,st:'in'});return true}
  if(!['mitglied','gfoto','gfoto_weg','verlassen','galbum_weg'].includes(e.typ))return false;
  const a=netLocalAlb(d.alb);if(!a){if(e.typ==='galbum_weg'){X().inv=(X().inv||[]).filter(x=>x.alb!==d.alb);n.albums=n.albums.filter(x=>x.id!==d.alb);const i=FR.findIndex(x=>x.id===d.alb);if(i>=0)FR.splice(i,1)}return true}
  if(e.typ==='mitglied'){const w=(a.with||=[]).find(x=>x.u===d.u);if(d.ja){w?w.st='in':a.with.push({u:d.u,st:'in'});(X().nx||=[]).push({id:'j-'+e.n,by:d.u,k:'joined',alb:a.id,t:e.t});toast(`${first(d.u)} ist jetzt in „${a.title}“ dabei`,()=>openAlbum(a.id))}
    else{a.with=a.with.filter(x=>x.u!==d.u);const s=n.gs[netAid(a)];if(s)s.m=s.m.filter(x=>x!==d.u);toast(`${first(d.u)} ist bei „${a.title}“ nicht dabei`)}return true}
  if(e.typ==='gfoto'){const f=d.foto;if(f&&!a.photos.some(p=>p.id===f.id))a.photos.push(netFotoIn(f));return true}
  if(e.typ==='gfoto_weg'){a.photos=a.photos.filter(p=>p.id!==d.id);dropBlobs([{id:d.id}]);return true}
  if(e.typ==='verlassen'){if(d.u===n.id){delete n.gs[netAid(a)];S.albums=S.albums.filter(x=>x!==a);netGoneAlb(a);toast(`Du bist nicht mehr in „${a.title}“`)}else{dropMember(a,d.u);const s=n.gs[netAid(a)];if(s)s.m=s.m.filter(x=>x!==d.u)}return true}
  if(e.typ==='galbum_weg'){delete n.gs[netAid(a)];S.albums=S.albums.filter(x=>x!==a);netGoneAlb(a);toast(`„${a.title}“ wurde gelöscht`);return true}}

(()=>{const ev=netEvent,ans=answerInv;
  netEvent=e=>{if(!netSharedEvent(e))ev(e)};
  answerInv=(id,yes)=>{const inv=(X().inv||[]).find(x=>x.alb===id);if(inv&&isNet(inv.u)){netTun('zusage',null,{alb:id,ja:!!yes});if(yes)(NETP().gs||={})[id]={f:[],m:[]};NETP().albums=NETP().albums.filter(x=>x.id!==id)}ans(id,yes);const a=S.albums.find(x=>x.id===id);a?.photos.forEach(p=>{if(!p.d&&/^data:/.test(urls[p.id]||''))p.d=urls[p.id]});if(a)save()}})();

// Gemerkte offene Profile im Netz: ihre öffentlichen Reisen holen (etwa alle 20 Sekunden, nach dem Merken sofort).
// Der Server schickt nur Beiträge offener Konten, ohne genaue Orte. Was privat wird oder gelöscht ist, fällt hier wieder weg
// netPeekU: gerade angesehenes offenes Profil. Seine Reisen sind auch ohne Merken zu sehen
let netMerkN=0,netPeekU=null;
async function netMerk(force){const n=NETP();if(!n)return;n.mposts||=[];n.malbums||=[];const ids=EINF()?[]:[...new Set([...(X().merk||[]),netPeekU].filter(u=>u&&isNet(u)&&!X().friends.includes(u)))];
  const weg=p=>{n.mposts=n.mposts.filter(x=>x!==p);if(!n.posts.some(x=>x.id===p.id)){const i=FPOSTS.findIndex(x=>x.id===p.id);if(i>=0)FPOSTS.splice(i,1)}
    if(!n.mposts.some(x=>x.alb===p.alb)&&!n.albums.some(x=>x.id===p.alb)){const ma=n.malbums.find(x=>x.id===p.alb);if(ma)dropBlobs(ma.photos);n.malbums=n.malbums.filter(x=>x.id!==p.alb);const i=FR.findIndex(x=>x.id===p.alb);if(i>=0)FR.splice(i,1)}};
  let ch=false;for(const p of [...n.mposts])if(!ids.includes(p.by)){weg(p);ch=true}
  if(ids.length&&(force||netMerkN++%8===0)){const r=await netCall('gemerkt',{ids,ohne:n.mposts.map(p=>p.id)});
    if(r.ok){for(const b of r.beitraege||[]){const d=b.daten||{};if(!d.album||!d.post)continue;const a={...d.album,by:b.von},p={...d.post,by:b.von,st:{},cm:[]};
        n.malbums=n.malbums.filter(x=>x.id!==a.id);n.malbums.push(a);n.mposts=n.mposts.filter(x=>x.id!==p.id);n.mposts.push(p);netAlbum(a);netPostIn(p);ch=true}
      for(const p of [...n.mposts]){const l=r.alle?.[p.by];if(!l||!l.includes(p.id)){weg(p);ch=true}}
      // Kommentare gibt es bei offenen Konten für alle. Was am Server fehlt, wurde entfernt
      if(r.cm){for(const[id,k]of Object.entries(r.konten||{}))if(!n.users[id])netUser(id,k);for(const p of n.mposts){const l=r.cm[p.id]||[],neu=cmRein(p,l),me=X().comm[p.id],da=new Set(l.map(c=>c.cid));if(JSON.stringify(neu)!==JSON.stringify(p.cm)){p.cm=neu;ch=true}if(me?.length&&!n.outbox?.length){const b=me.filter(c=>Date.now()-c.t<6e4||da.has(n.id+':'+c.t));if(b.length<me.length){X().comm[p.id]=b;ch=true}}}}
      if((r.beitraege||[]).length>=6)netMerkN=0}}
  if(ch){save();if(tab==='feed')drawFeed();redrawScreens?.()}}
