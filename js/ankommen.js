// Damit alles bei echten Freunden ankommt: Fensterplatz, Videos und alle Bilder eines Beitrags.
// Bilder reisen als kleines JPEG, Videos werden auf dem eigenen Handy verkleinert (ohne Standort) und in Häppchen hochgeladen.
// Was noch hochzuladen ist, steht in NETP().auf und wird im Hintergrund abgearbeitet, auch nach einem Neustart
const AUFMAX=72,FILMMAX=4,FILMSEK=60;
// SPARSAM, solange der Server so wenig Platz hat (80 MB Videos je Konto, 220 MB für alle). Bei besserem Server wieder anheben, siehe CLAUDE.md „Wenn der Server größer wird“.
// px = lange Seite, bit/ton = Datenmenge je Sekunde, roh = bis zu so vielen Bytes je Sekunde geht ein Video aus der eigenen Kamera unverändert raus
const FILMSPAR={px:720,bit:65e4,ton:64e3,roh:1e5};
// Bilder aus dem Netz liegen als Datei auf dem Gerät, nicht im gespeicherten Zustand. Sonst würde jedes Speichern langsamer
function netBlob(p){if(!p?.d)return p;if(BILDOK.test(p.d)&&!(urls[p.id]||'').startsWith('blob:'))try{const[k,b]=p.d.split(','),s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);putBlob(p.id,new Blob([u],{type:k.slice(5,-7)}))}catch(e){return p}delete p.d;return p}

// Welche Bilder eines Albums mitgehen: höchstens 72, davon 4 Videos. Favoriten zuerst, der Rest gleichmäßig verteilt
function netWahl(a){const l=sortPhotos(a),neu=NSV>=3,fv=x=>x.sort((p,q)=>(q.fav||0)-(p.fav||0));if(!neu)return l.filter(p=>!isVid(p)).slice(0,12);
  const vi=new Set(fv(l.filter(isVid)).slice(0,FILMMAX)),da=l.filter(p=>!isVid(p)||vi.has(p));if(da.length<=AUFMAX)return da;
  const n=new Set(da.filter(p=>p.fav||vi.has(p)||p.id===a.cover).slice(0,AUFMAX)),rest=da.filter(p=>!n.has(p)),k=AUFMAX-n.size;for(let i=0;i<k;i++)n.add(rest[Math.floor(i*rest.length/k)]);return da.filter(p=>n.has(p))}
async function netBild(p){const d=await netThumb(p);if(!p.src&&!d)return null;return{id:netGid(p.id),...(d?{d}:{src:p.src}),t:p.t,...(evBild(p)?{}:{lat:p.lat,lon:p.lon}),cap:p.cap||'',land:p.land,...(p.ar?{ar:p.ar}:{}),...(isVid(p)?{video:1,dur:Math.round(Math.min(p.dur||5,FILMSEK))}:{})}}

const FILMTYP=()=>['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4;codecs=avc1,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(t=>{try{return MediaRecorder.isTypeSupported(t)}catch(e){return false}});
// Ein Video kleiner machen: läuft einmal unhörbar durch und wird dabei neu aufgenommen. So fallen auch Standort und andere Angaben aus der Datei weg
async function filmKlein(p,max){const roh=await blobOf(vurl(p)),rt=roh.type.split(';')[0];if(p.cam&&(p.dur||0)<=max&&roh.size<Math.max(5,p.dur||5)*FILMSPAR.roh&&/^video\/(mp4|webm)$/.test(rt))return new Blob([roh],{type:rt});
  const mt=window.MediaRecorder&&FILMTYP();if(!mt||!HTMLCanvasElement.prototype.captureStream)throw Error('geht nicht');
  const v=document.createElement('video');v.playsInline=true;v.preload='auto';v.src=vurl(p);await new Promise((ok,no)=>{v.onloadeddata=ok;v.onerror=()=>no(Error('kaputt'));setTimeout(()=>no(Error('zeit')),15000)});
  const lang=Math.min(max,isFinite(v.duration)?v.duration:p.dur||max),k=Math.min(1,FILMSPAR.px/Math.max(v.videoWidth,v.videoHeight)),c=document.createElement('canvas'),g=(c.width=Math.round(v.videoWidth*k/2)*2,c.height=Math.round(v.videoHeight*k/2)*2,c.getContext('2d',{alpha:false,willReadFrequently:true})),st=c.captureStream(30);
  let ac=null;try{ac=new AudioContext();await Promise.race([ac.resume(),new Promise(r=>setTimeout(r,800))]);if(ac.state==='running'){const z=ac.createMediaStreamDestination();ac.createMediaElementSource(v).connect(z);z.stream.getAudioTracks().forEach(t=>st.addTrack(t))}else v.muted=true}catch(e){v.muted=true}
  const teile=[],mr=new MediaRecorder(st,{mimeType:mt,videoBitsPerSecond:FILMSPAR.bit,audioBitsPerSecond:FILMSPAR.ton});mr.ondataavailable=e=>e.data.size&&teile.push(e.data);
  let uhr,weg=false;const zu=()=>{if(document.hidden){weg=true;mr.state!=='inactive'&&mr.stop()}};document.addEventListener('visibilitychange',zu);
  try{g.drawImage(v,0,0,c.width,c.height);try{await v.play()}catch(e){v.muted=true;await v.play()}mr.start(1000);
    await new Promise((ok,no)=>{mr.onstop=ok;mr.onerror=()=>no(Error('aufnahme'));const t0=performance.now();uhr=setInterval(()=>{g.drawImage(v,0,0,c.width,c.height);if((v.ended||v.currentTime>=lang||performance.now()-t0>lang*3e3+5e3)&&mr.state!=='inactive')mr.stop()},33)})}
  finally{clearInterval(uhr);document.removeEventListener('visibilitychange',zu);v.pause();v.removeAttribute('src');v.load();ac?.close().catch(()=>{});st.getTracks().forEach(t=>t.stop())}
  if(weg)throw Error('spaeter');const mp4=mt.includes('mp4');let b=new Blob(teile,{type:mp4?'video/mp4':'video/webm'});if(b.size<4000)throw Error('leer');if(mp4)b=new Blob([await mp4Glatt(b)],{type:'video/mp4'});return b}

// Hochladen, eins nach dem anderen. Ohne Netz oder wenn der Server bremst, geht es später weiter
const aufDazu=x=>{const n=NETP();n.auf||=[];if(!n.auf.some(y=>y.a===x.a&&y.id===x.id&&y.ort===x.ort))n.auf.push(x)};
let aufAn=false,aufT=0;
// Kein Platz auf dem Server: Das Video wartet in NETP().voll und wird alle 6 Stunden noch einmal versucht, sofort, wenn man selbst etwas Geteiltes löscht (netTun)
const filmWart=()=>{const n=NETP();return n?[...(n.voll||[]),...(n.auf||[]).filter(x=>x.sag)]:[]},
  filmBei=x=>{const s=x.story&&X().stories.find(q=>q.id===x.story),a=x.alb&&[...S.albums,...(S.trash||[]).map(e=>e.a)].find(a=>a.id===x.alb),p=s?s.p:a?.photos.find(q=>q.id===x.p);return p?{p,wo:s?'Fensterplatz':a.title}:null};
function filmNach(n){if(n.voll?.length&&Date.now()>(n.vollT||0)){n.auf=[...(n.auf||[]),...n.voll];n.voll=[]}
  // Einmalig: Videos aus eigenen Beiträgen, die früher ohne Platz einfach weggefallen sind
  if(!n.filmNach){n.filmNach=1;for(const q of X().posts){const a=q.alb&&S.albums.find(a=>a.id===q.alb);if(!a||a.by||!isMe(owner(a)))continue;for(const p of netWahl(a))if(isVid(p)&&!p.src&&!n.filme?.[netGid(p.id)])aufDazu({a:'film',alb:a.id,p:p.id,id:netGid(p.id),ort:netGid(q.id)})}save()}}
function filmWartSheet(){const s=sheet('Videos warten auf Platz','',{weg(id){const n=NETP(),f=x=>!(x.a==='film'&&x.id===id);n.voll=(n.voll||[]).filter(f);n.auf=(n.auf||[]).filter(f);save();$$('.scr').forEach(e=>e.redraw?.());filmWart().length?draw():s.close()}}),
  draw=()=>s.draw(`<p>Der Platz für Videos auf dem Server ist gerade voll. Diese Videos sehen deine Freunde bisher nur als Bild. Auf deinem Gerät sind sie sicher.</p><div class="list">${filmWart().map(x=>{const b=filmBei(x);return b?`<div class="li lrow"><img class="fwb" src="${url(b.p)}" alt=""><span>${esc(b.wo)}<small class="small">Video vom ${new Date(b.p.t).toLocaleDateString('de-DE',{day:'numeric',month:'long',year:'numeric'})}</small></span><button class="x" data-do="weg|${esc(x.id)}" aria-label="Dieses Video nicht mehr verschicken">${IC.x}</button></div>`:''}).join('')}</div><p class="small">Sobald Platz frei wird, schickt ${APPN} sie von selbst nach. Schneller geht es, wenn du ältere geteilte Beiträge mit Videos löschst. Das Album selbst bleibt dabei erhalten.</p>`);draw()}
async function netAuf(){const n=NETP();if(n&&NSV>=3&&supaOn()&&!document.hidden&&!aufAn)filmNach(n);if(aufAn||!n?.auf?.length||NSV<3||!supaOn()||document.hidden||n.outbox?.length||Date.now()<aufT||$('.edits')||$('.kamf'))return;aufAn=true;let neu=0,wo='';
  try{while(n===NETP()&&n.auf.length&&!document.hidden){const x=n.auf[0],s=x.story&&X().stories.find(q=>q.id===x.story),al=x.alb&&[...S.albums,...(S.trash||[]).map(e=>e.a)].find(a=>a.id===x.alb),p=s?s.p:al?.photos.find(q=>q.id===x.p);let r={ok:true};
      if(p&&x.a==='bild'){const foto=await netBild(p);if(foto)r=await sbRpc('tun',{typ:'bfoto',an:null,daten:{post:x.ort,foto}})}
      if(p&&x.a==='film')try{r=await filmHoch(x,p,s?30:FILMSEK)}catch(e){x.n=(x.n||0)+(e.message==='spaeter'?0:1);if(x.n<3){aufT=Date.now()+2e4;break}}
      if(r.status===0||r.status===401||r.warte){aufT=Date.now()+(r.warte?3e5:15e3);break}
      if(x.a==='film'&&p&&!r.ok&&r.status===409){n.auf=n.auf.filter(y=>y!==x);if(!x.sag){x.sag=1;neu++;wo=filmBei(x)?.wo||''}(n.voll||=[]).push(x);n.vollT=Date.now()+216e5;save();continue}
      if(!r.ok&&r.status===409)toast(r.fehler);if(x.sag&&p&&r.ok)toast(`Das Video aus „${filmBei(x)?.wo||''}“ hatte jetzt Platz und ist verschickt`);n.auf=n.auf.filter(y=>y!==x);save()}
    if(neu)toast(`${neu===1?`Ein Video aus „${wo}“ passt`:neu+' Videos passen'} gerade nicht mehr auf den Server und ${neu===1?'wartet':'warten'} auf Platz`,()=>filmWart().length&&filmWartSheet())}finally{aufAn=false;if(neu)$$('.scr').forEach(e=>e.redraw?.())}}
async function filmHoch(x,p,max){const n=NETP(),da=(n.filme||={}),H=999999;
  // Erst fragen, ob es schon da ist und ob Platz ist. Das Verkleinern dauert so lange wie das Video
  let r=await sbRpc('film_neu',{id:x.id,ort:x.ort,mime:'video/mp4',teile:1});if(r.da){da[x.id]=1;return r}if(!r.ok)return r;delete da[x.id];
  const b=await filmKlein(p,max),teile=Math.ceil(b.size/H);r=await sbRpc('film_neu',{id:x.id,ort:x.ort,mime:b.type.split(';')[0],teile});if(!r.ok||r.da)return r;
  for(let i=0;i<teile;i++){const d=await new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>ok(f.result.split(',')[1]);f.onerror=no;f.readAsDataURL(b.slice(i*H,(i+1)*H))});r=await sbRpc('film_teil',{id:x.id,nr:i+1,d});if(!r.ok)return r}
  da[x.id]=1;save();return r}

// Videos von Freunden erst laden, wenn man sie sieht. Bis dahin steht das Vorschaubild da
const FILMQ={};
function filmHole(id,on){if(urls[id+'-v'])return Promise.resolve(true);if(!supaOn())return Promise.resolve(false);return FILMQ[id]||=(async()=>{const z=[];let n=1,t='';for(let i=1;i<=n;i++){const r=await sbRpc('film_holen',{id,nr:i});if(!r.ok||!/^video\/(mp4|webm)$/.test(r.mime)||typeof r.d!=='string')return false;n=Math.min(16,+r.teile||1);t=r.mime;const s=atob(r.d),u=new Uint8Array(s.length);for(let k=0;k<s.length;k++)u[k]=s.charCodeAt(k);z.push(u);on?.(i/n)}
  await putBlob(id+'-v',new Blob(z,{type:t}));return true})().catch(()=>false).finally(()=>delete FILMQ[id])}
async function filmSetz(im){if(im._holt||!im.isConnected)return;im._holt=1;const id=im.dataset.film,ok=await filmHole(id);im._holt=0;if(!im.isConnected)return;if(!ok){im._mal=(im._mal||0)+1;if(im._mal<20)setTimeout(()=>im.isConnected&&im.getBoundingClientRect().bottom>0&&filmSetz(im),15e3);return}
  const v=document.createElement('video');v.src=urls[id+'-v'];v.poster=im.src;v.loop=v.playsInline=v.muted=true;v.controls=!!im.dataset.ctl;v.setAttribute('aria-label',im.alt||'Urlaubsvideo');if(im.style.cssText)v.style.cssText=im.style.cssText;im.replaceWith(v);v.onplaying=()=>v.parentNode?.classList.add('runs');v.onpause=()=>v.parentNode?.classList.remove('runs');vidObs.observe(v)}

// Fensterplatz: die der Freunde stehen in NETP().fen[Person] = [{src:Kennung,t,x,video,dur,r}], das Bild liegt unter urls[Kennung]
const fenVon=u=>(NETP()?.fen?.[u]||[]).filter(s=>Date.now()-s.t<864e5&&s.t<Date.now()+6e5);
const stoUrl=s=>s.net?urls[s.src]||'':`img/${s.src}.jpg`;
const rolloRaus=()=>{const d=X().me.shade;return d?.s?{c:d.c,auf:d.s.map(s=>[s.k,s.x,s.y,s.w,s.r])}:null};
function rolloRein(r){if(!r||typeof r!=='object')return null;const z=(v,a,b)=>Math.max(a,Math.min(b,+v||0));return{c:SHCOL[r.c]?r.c:'creme',s:(Array.isArray(r.auf)?r.auf:[]).filter(a=>Array.isArray(a)&&typeof a[0]==='string'&&(/^t:.{1,24}$/.test(a[0])||/^s:\w+$/.test(a[0])&&STICK[a[0].slice(2)]||/^a:\w+:\d{1,5}$/.test(a[0])||/^l:[A-Z]{3}(:\d{1,4})?$/.test(a[0]))).slice(0,12).map(a=>({k:a[0],x:z(a[1],0,100),y:z(a[2],0,100),w:z(a[3],10,80),r:z(a[4],-360,360)}))}}
async function netFenster(s){if(!S.netOn||!NETP()||NSV<3)return;const d=await netThumb(s.p,1080,.8);if(!d)return;const id=netGid(s.id),v=isVid(s.p),r=await netTun('fenster',null,{id,x:s.x,d,r:rolloRaus(),...(v?{video:1,dur:Math.round(Math.min(s.p.dur||5,30))}:{})});if(r?.ok&&v){aufDazu({a:'film',story:s.id,id,ort:id});save();netAuf()}}
const fenWeg=(u,l)=>{const f=NETP()?.fen;if(!f?.[u])return;dropBlobs(l.map(s=>({id:s.src})));for(const s of l)delete X().seen[s.src];f[u]=f[u].filter(s=>!l.includes(s));if(!f[u].length)delete f[u]};
function fenAuf(){const f=NETP()?.fen;let ch=false;for(const u in f||{}){const weg=X().friends.includes(u)?f[u].filter(s=>Date.now()-s.t>=864e5):[...f[u]];if(weg.length&&!$('.story')){fenWeg(u,weg);ch=true}}return ch}

// Kommentare vom Server übernehmen. Die eigenen stehen unter X().comm
const reLok=(p,re)=>re?re.startsWith(NETP().id+':')?p.id+'me'+re.slice(NETP().id.length+1):re:undefined;
const cmRein=(p,l)=>(Array.isArray(l)?l:[]).filter(c=>c?.cid&&c.u!==NETP().id&&c.x).map(c=>[c.u,c.x,+c.t||0,c.cid,reLok(p,c.re)]);
async function netCmWeg(id,k){const g=S.netOn&&NETP()&&netPid(id),p=postBy(id),cid=g&&(k.startsWith(id+'me')?NETP().id+':'+k.slice(id.length+2):netCid(p,k));if(cid)await netTun('kommentar_weg',null,{post:g,cid})}

// Wird eine Blockierung aufgehoben, stellt der Server die Freundschaft wieder her ("wieder"). Was vorher im Feed stand oder inzwischen dazukam, steht dann wieder dort
const warImFeed=(u,p)=>{const w=NETP().warda?.[u];return!!w?.ok&&(w.ids.includes(p.id)||p.t>w.t)};
function entblock(u){const x=X();x.block=(x.block||[]).filter(v=>v!==u);if(isNet(u))netTun('entblocken',u).then(()=>netPoll());else if((x.blfr||[]).includes(u)&&!x.friends.includes(u))x.friends.push(u);x.blfr=(x.blfr||[]).filter(v=>v!==u);save()}
// Freundschaft vorbei: Der Chat ist für beide unwiderruflich weg, dazu Fensterplätze und alles, was die Person geteilt hatte
function chatWeg(u){const x=X(),n=NETP(),da=!!x.chats?.[u];if(n&&isNet(u)){const ids=n.posts.filter(p=>p.by===u&&!p.old).map(p=>p.id);if(ids.length||!n.warda?.[u])(n.warda||={})[u]={t:Date.now(),ids}}
  delete x.chats[u];for(const k of['ges','gel','hg'])if(x[k]?.[u]){if(k==='hg')dropBlobs([{id:x.hg[u].id}]);delete x[k][u]}if(x.gesS)delete x.gesS[u+'|'+u];$$('.scr.chat').forEach(e=>e.dataset.k===u&&e.closeMe());
  if(n?.fen?.[u])fenWeg(u,[...n.fen[u]]);const inGr=p=>Object.values(x.gr||{}).some(g=>g.c.some(m=>m.alb===p.alb));for(const p of(n?.posts||[]).filter(p=>p.by===u&&!inGr(p)))netPostWeg(p);return da}
// Beitrag eines Freundes vom Gerät nehmen, samt Bildern, sofern sie kein anderer Beitrag zeigt
function netPostWeg(p){const n=NETP();n.posts=n.posts.filter(x=>x.id!==p.id);if(!(n.mposts||[]).some(x=>x.id===p.id)){const i=FPOSTS.findIndex(x=>x.id===p.id);if(i>=0)FPOSTS.splice(i,1)}
  if(n.posts.some(x=>x.alb===p.alb)||(n.mposts||[]).some(x=>x.alb===p.alb)||S.albums.some(a=>a.id===p.alb))return;const a=n.albums.find(x=>x.id===p.alb);if(a)dropBlobs([...a.photos,...(a.own?[a.own]:[])]);n.albums=n.albums.filter(x=>x.id!==p.alb);const fi=FR.findIndex(x=>x.id===p.alb);if(fi>=0)FR.splice(fi,1)}

// Verwarnung vom Team: erscheint als Fenster, bis man sie bestätigt. Mit dem X zu gemacht, kommt sie beim nächsten Start noch einmal
let warnWeg=new Set;
function warnZeig(){const l=(X().warn||[]).filter(w=>!w.ok&&!warnWeg.has(w.id));if(!l.length||document.hidden||!S.intro||$('.warnf,.intro,.splash,.edits,.kamf,.story'))return;
  const was=w=>({post:'Ein Beitrag von dir wurde',cm:'Ein Kommentar von dir wurde',story:'Ein Bild an deinem Fensterplatz wurde'})[w.art]||'Dein Konto wurde',n=l.length;
  const s=sheet(n>1?`Du hast ${n} Verwarnungen`:'Du hast eine Verwarnung',`<p>${n>1?`Das Team von ${APPN} hat ${n} Meldungen geprüft.`:`${was(l[0])} gemeldet, und das Team von ${APPN} hat das geprüft.`}</p>${l.map(w=>`<div class="warng">${n>1?`<p class="wwas">${was(w)} gemeldet.</p>`:''}<small>Grund</small><b>${esc(w.grund)}</b>${w.x?`<p>${esc(w.x)}</p>`:''}</div>`).join('')}<p>Das passt nicht zu den Nutzungsbedingungen. Bitte lies noch einmal nach, was nicht erlaubt ist. Passiert es wieder, kann dein Konto gesperrt werden.</p><button class="btn ghost" data-do="regeln">Nutzungsbedingungen lesen</button>`,{regeln(){rechtSheet('nutzung')},ok(){l.forEach(w=>w.ok=1);save();s.close()}},'<button class="btn" data-do="ok">Verstanden</button>');s.el.classList.add('warnf');s.onclose=()=>l.forEach(w=>warnWeg.add(w.id))}
// Ein Beitrag bringt nur die ersten 12 Bilder mit, der Rest kommt einzeln nach. Wird ein Album noch einmal geteilt, bleiben die Bilder da, die schon hier sind.
// Was einen Tag nach dem letzten Nachzügler nicht noch einmal kam, hat der Absender inzwischen aus dem Album genommen
function albHalten(alt,neu){const da=new Set(neu.photos.map(p=>p.id)),l=alt.photos.filter(p=>!da.has(p.id));if(!l.length)return;l.forEach(p=>p.zuvor=1);neu.photos.push(...l);neu.zuvorT=Date.now()}
function albAuf(){let ch=false;for(const a of NETP()?.albums||[])if(a.zuvorT&&Date.now()-a.zuvorT>864e5){delete a.zuvorT;const weg=a.photos.filter(p=>p.zuvor&&p.id!==a.cover);if(weg.length){a.photos=a.photos.filter(p=>!weg.includes(p));dropBlobs(weg)}netAlbum(a);ch=true}return ch}

// Ereignisse vom Server. true = erledigt
function ankEvent(e){const n=NETP(),d=e.daten||{},von=e.von,nm=()=>first(von);
  if(e.typ==='fenster'){if(!d.id||!d.id.startsWith(von+'/')||!BILDOK.test(d.d||'')||!X().friends.includes(von))return true;const l=((n.fen||={})[von]||=[]);if(!l.some(s=>s.src===d.id)){netBlob({id:d.id,d:d.d});l.push({net:1,src:d.id,t:+d.t||e.t,x:d.x||'',r:rolloRein(d.r),...(d.video?{video:1,dur:+d.dur||5}:{})});l.sort((a,b)=>a.t-b.t);if(!d.alt&&!isMute(von))toast(`${nm()} hat ein neues Bild am Fensterplatz`,()=>storyView(von))}return true}
  if(e.typ==='fenster_weg'){if(von===n.id){const id=(d.id||'').slice(n.id.length+1),s=X().stories.find(q=>q.id===id);if(s){dropBlobs(s.up?[s.p]:[]);X().stories=X().stories.filter(q=>q!==s);toast('Ein Bild an deinem Fensterplatz wurde nach einer Meldung entfernt')}}else fenWeg(von,(n.fen?.[von]||[]).filter(s=>s.src===d.id));return true}
  if(e.typ==='warnung'){if(von===n.id){const l=X().warn||=[];if(!l.some(w=>w.id===d.id))l.push({id:d.id,art:d.art,grund:String(d.grund||''),x:String(d.x||''),t:e.t})}return true}
  if(e.typ==='wieder'){((n.warda||={})[von]||={t:Date.now(),ids:[]}).ok=1;if(!X().friends.includes(von))X().friends.push(von);toast(`Du und ${nm()} seid wieder befreundet`,()=>profScreen(von));return true}
  if(e.typ==='bfoto'){const a=n.albums.find(x=>x.id===d.alb),f=d.foto;if(a&&a.by===von&&f?.id){const da=a.photos.find(p=>p.id===f.id);if(da){delete da.zuvor;if(a.zuvorT)a.zuvorT=Date.now()}else a.photos.push(f);netAlbum(a)}return true}
  if(e.typ==='gmeta'){const m=d.meta||{},l=[n.albums.find(x=>x.id===d.alb),S.albums.find(x=>x.id===d.alb)].filter(a=>a&&owner(a)===von);for(const a of l){for(const k of['title','places','from','to','ev','wo'])if(m[k])a[k]=m[k];const c=albIn(m.cover);if(c&&a.photos.some(p=>p.id===c))a.cover=c}if(l[0]&&n.albums.includes(l[0]))netAlbum(l[0]);return true}
  if(e.typ==='kommentar_weg'){const p=netFind(d.post);if(!p||!d.cid)return true;const k=reLok(p,d.cid),mit=new Set([d.cid,...p.cm.filter(c=>c[4]===k).map(c=>c[3])]);p.cm=p.cm.filter(c=>c[3]!==d.cid&&c[4]!==k);if(X().comm[p.id])X().comm[p.id]=X().comm[p.id].filter(c=>p.id+'me'+c.t!==k&&c.re!==k);X().nx=(X().nx||[]).filter(x=>!mit.has(x.ck));return true}
  if(e.typ==='stempel'&&von===n.id){const p=netFind(d.post);if(p)delete X().react[p.id];return true}
  return false}
