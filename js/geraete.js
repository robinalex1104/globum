// Mehrere Geräte je Konto (Team, 27.12.2026). Der Server stellt jedem Gerät einzeln zu (briefger in schema.sql).
// Was man selbst tut (schreiben, merken, lesen, Beiträge), erfahren die anderen eigenen Geräte über Ereignisse der Art „ich“: Liste von [Schlüssel, Wert], Wert null = weg.
// gerKarte() macht aus dem Stand eine flache Liste. Verglichen wird mit der letzten Fassung (NETP().gk, nur Fingerabdrücke), Unterschiede warten in NETP().gq.
// Neue Dinge in X(), die auf allen Geräten gleich sein sollen, in gerKarte UND gerSetz eintragen. Eigene Alben, Wunschziele und Heimatstadt laufen nicht hierüber, sie gehen nie über den Server, sondern über drive.js
const gerId=()=>{const n=NETP();return n.ger||=(uid()+uid()).slice(0,24)},gerHash=v=>{const s=JSON.stringify(v);let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)+s.length};
const gerU=u=>/^k[0-9a-f-]{36}$/.test(u||''),gerK=k=>gerU(k)||grNetz(k);
// Listen, in denen nur Kennungen stehen. NURDAZU: hier wird nie etwas gelöscht. NURWEG: hier zählt nur, dass etwas verschwindet
const GERL={f:'fav',mk:'merk',bl:'block',mu:'mute',sa:'saved',se:'sent',le:'read',xc:'crm',xs:'srm'},GERM={cl:'clike',sl:'slike',ss:'seen',gx:'gebx'},NURDAZU=new Set(['le','ss','ge','xc','xs']),NURWEG=new Set(['rq','in','ga']);
let gerN=null; // {gz: wie viele andere Geräte es gibt}
function gerKarte(){const x=X(),n=NETP(),o={},m=x.me;o.me={name:m.name,handle:m.handle,bio:m.bio||'',open:m.open?1:0,hT:m.hT||0,shade:m.shade?.s?.length||m.shade?.c?JSON.stringify(rolloRaus()):null};o.av=m.av?.id||'';
  for(const p in GERL)for(const i of x[GERL[p]]||[])if(typeof i==='string'&&(!/^(f|mk|bl|mu|se)$/.test(p)||gerU(i)))o[p+'|'+i]=1;for(const p in GERM)for(const i in x[GERM[p]]||{})o[p+'|'+i]=1;
  for(const u of x.req||[])if(gerU(u))o['rq|'+u]=1;for(const i of x.inv||[])if(gerU(i.u))o['in|'+i.alb]=1;
  for(const[k,l]of[...Object.entries(x.chats),...Object.entries(x.gr||{}).map(([k,g])=>[k,g.c])]){if(!gerK(k))continue;for(const q of l){if(q.sys)continue;const w=k+'|'+q.t+'|'+(q.me?'me':q.by||k);if(q.me){const{me,t,rk,um,...r}=q;o['m|'+k+'|'+q.t]=r}if(q.rk?.me)o['r|'+w]=q.rk.me;if(q.um?.me)o['u|'+w]=q.um.me}}
  for(const u in x.frf||{})if(gerU(u)&&!x.frf[u].a)o['fb|'+u]=x.frf[u].c;
  for(const k in x.gel||{})if(gerK(k))o['ge|'+k]=x.gel[k];for(const[k,g]of Object.entries(x.gr||{}))if(grNetz(k)&&g.stumm)o['gs|'+k]=1;for(const k in x.hg||{})if(gerK(k))o['hg|'+k]=x.hg[k];
  for(const p in x.comm)for(const c of x.comm[p])o['cm|'+p+'|'+c.t]={x:c.x,...(c.re?{re:c.re}:{})};for(const p in x.react)if(x.react[p])o['st|'+p]=x.react[p];
  for(const p of x.posts){const{st,cm,id,...r}=p;o['po|'+id]=r}for(const i in n.gp||{})if(!o['po|'+i]){const{st,cm,id,...r}=n.gp[i];o['po|'+i]=r}
  for(const s of x.stories)if(Date.now()-s.t<864e5)o['fe|'+s.id]={t:s.t,x:s.x||''};
  for(const a of S.albums){if(a.id.startsWith('s-'))continue;if(!isNet(owner(a))){if(isMe(owner(a)))o['al|'+a.id]=1;continue}o['ga|'+a.id]=1;const f=n.gs?.[a.id]?.f||[];for(const p of a.photos)if(mineP(p)&&f.includes(netFid(p)))o['gf|'+a.id+'|'+p.id]=1}
  return o}
const gerFing=o=>{const r={};for(const k in o)r[k]=gerHash(o[k]);return r};
// Vor den neuen Ereignissen: Was hat sich hier getan? Danach (gerNach) gilt der neue Stand als bekannt, denn was vom Server kommt, bekommen alle Geräte selbst
function gerVor(r){const n=NETP();if(r.gz===undefined){gerN=null;return}gerN={gz:r.gz};const o=gerKarte(),f=gerFing(o),alt=n.gk;n.gq||={};
  if(!alt){if(r.gneu)for(const k in f)if(!/^(me|av)$/.test(k))n.gq[k]=1}
  else{for(const k in f)if(alt[k]!==f[k])n.gq[k]=1;for(const k in alt)if(!(k in f)){const p=k.split('|');if(NURDAZU.has(p[0])||/^[mru]$/.test(p[0])&&!X().chats[p[1]]&&!grp(p[1])||p[0]==='fe')continue;n.gq[k]=1}
    // Fensterplätze laufen nach einem Tag von selbst ab, nur vorher gelöschte melden
    for(const k in alt)if(k.startsWith('fe|')&&!(k in f)&&n.gfe?.[k]>Date.now()-864e5)n.gq[k]=1}
  n.gfe=Object.fromEntries(X().stories.map(s=>['fe|'+s.id,s.t]));if(r.gneu&&r.gz)n.ghol=1;if(!r.gz){n.gq={};delete n.ghol;n.gan=[]}}
function gerNach(){const n=NETP();if(!gerN)return;n.gk=gerFing(gerKarte());if(n.avHol&&Date.now()>n.avHol){delete n.avHol;gerBild()}gerSende()}

// Verschicken. Bilder kommen erst jetzt dazu, damit sie nicht doppelt gespeichert werden
async function gerWert(k,o){const p=k.split('|');if(!(k in o))return null;let v=o[k];
  if(p[0]==='m'&&v.alb&&!v.at){const a=album(v.alb);if(a)v={...v,at:a.title.slice(0,120)}}
  if(p[0]==='hg'&&v.a==='b'){const u=urls[v.id];if(!u)return undefined;v={a:'b',d:await gerD(await blobOf(u))}}
  if(p[0]==='fe'){const s=X().stories.find(s=>s.id===p[1]),d=s&&await netThumb(s.p,1080,.8);if(!d)return undefined;v={...v,d,...(isVid(s.p)?{video:1,dur:s.p.dur||5}:{})}}
  if(p[0]==='gf'){const a=S.albums.find(a=>a.id===p[1]),q=a?.photos.find(q=>q.id===p[2]),d=q&&await netThumb(q);if(!d)return undefined;v={id:q.id,d,t:q.t,lat:q.lat,lon:q.lon,cap:q.cap||'',land:!!q.land,...(q.ar?{ar:q.ar}:{}),...(q.video?{video:1,dur:q.dur}:{})}}
  if(p[0]==='po'){const q=X().posts.find(q=>q.id===p[1])||NETP().gp?.[p[1]];if(q)v={...v,st:Object.entries(q.st||{}),cm:q.cm||[]}}
  return v}
const gerD=b=>new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=no;f.readAsDataURL(b)});
let gerAn=false,gerT=0;
async function gerSchick(l,mehr={},ziel=null){// in Paketen von höchstens 600 kB
  let teil=[],gr=0;const los=async()=>{if(!teil.length&&!mehr.hol&&!mehr.dr&&!mehr.sz)return true;const r=await sbRpc('geraete_senden',{geraet:gerId(),daten:{l:teil,...mehr},ziel});teil=[];gr=0;return r.ok?true:r};
  for(const x of l){const n=JSON.stringify(x).length;if(n>6e5)continue;if(gr+n>6e5||teil.length>=400){const r=await los();if(r!==true)return r}teil.push(x);gr+=n}return los()}
async function gerSende(){const n=NETP();if(gerAn||!gerN?.gz||!supaOn()||Date.now()<gerT)return;const ks=Object.keys(n.gq||{});if(!ks.length&&!n.ghol&&!n.gan?.length)return;gerAn=true;
  try{if(n.ghol){const r=await gerSchick([],{hol:1});if(r!==true){gerT=Date.now()+(r.warte?3e5:15e3);return}delete n.ghol;save()}
    for(let i=0;i<ks.length&&n===NETP();i+=150){const t=ks.slice(i,i+150),o=gerKarte(),l=[],hash={};for(const k of t){hash[k]=o[k]&&gerHash(o[k]);const v=await gerWert(k,o).catch(()=>undefined);if(v!==undefined&&!(v===null&&NURDAZU.has(k.split('|')[0])))l.push([k,v])}
      const r=await gerSchick(l);if(r!==true){gerT=Date.now()+(r.warte||r.status===409?3e5:15e3);return}const j=gerKarte();for(const k of t)if((j[k]&&gerHash(j[k]))===hash[k])delete n.gq[k];save()}
    while(n===NETP()&&n.gan?.length){const r=await gerSchick(await gerAlles(),{voll:1},n.gan[0]);if(r!==true){gerT=Date.now()+(r.warte||r.status===409?3e5:15e3);return}n.gan.shift();save()}}
  catch(e){console.error(e);gerT=Date.now()+6e4}finally{gerAn=false}}
// Alles für ein neues Gerät: dazu die Nachrichten der anderen, Mitteilungen und Lesezeichen
async function gerAlles(){const x=X(),n=NETP(),o=gerKarte(),l=[];for(const k in o){if(/^(rq|in|ga|al)\|/.test(k))continue;const v=await gerWert(k,o).catch(()=>undefined);if(v!=null)l.push([k,v])}
  for(const[k,c]of[...Object.entries(x.chats),...Object.entries(x.gr||{}).map(([k,g])=>[k,g.c])]){if(!gerK(k))continue;const f=c.filter(q=>!q.me).slice(-500);for(let i=0;i<f.length;i+=100)l.push(['cv|'+k,f.slice(i,i+100)])}
  for(const k in x.ges||{})if(gerU(k))l.push(['gt|'+k,x.ges[k]]);for(const[k,g]of Object.entries(x.gr||{}))if(grNetz(k)&&g.s)l.push(['gt|'+k,g.s]);
  l.push(['nx|',(x.nx||[]).filter(q=>gerU(q.by)).slice(-100)],['alt|',n.posts.filter(p=>p.old).map(p=>p.id)]);return l}

// Übernehmen, was ein anderes eigenes Gerät schickt. voll = kompletter Stand für dieses neue Gerät, überschreibt nichts
const gerChat=k=>{if(grNetz(k))return(GR()[k]||={n:'Gruppe',ch:'',mit:['me'],c:[],s:{},t:Date.now(),neu:1}).c;return X().friends.includes(k)||!X().chats[k]&&usr(k)?.net&&!isBlock(k)?X().chats[k]||=[]:X().chats[k]||null};
function gerSetz(k,v,voll){const x=X(),n=NETP(),p=String(k).split('|'),a=p[0],i=p.slice(1).join('|'),weg=v===null;if(/__proto__|^(constructor|prototype)$/.test(k)||p.some(q=>/^(constructor|prototype)$/.test(q)))return;
  if(GERL[a]){const l=x[GERL[a]]||=[],da=l.includes(i);if(weg&&da)x[GERL[a]]=l.filter(q=>q!==i);if(!weg&&!da&&i&&!(a==='f'&&l.length>=10))l.push(i);return}
  if(GERM[a]){const o=x[GERM[a]]||={};weg?delete o[i]:o[i]=1;return}
  if(NURWEG.has(a)){if(!weg)return;if(a==='rq')x.req=x.req.filter(u=>u!==i);if(a==='in')x.inv=(x.inv||[]).filter(q=>q.alb!==i);if(a==='ga'){const al=S.albums.find(q=>q.id===i&&isNet(owner(q)));if(al){delete n.gs?.[i];S.albums=S.albums.filter(q=>q!==al);netGoneAlb(al)}}return}
  if(a==='me'){if(!v)return;const m=x.me;if(!voll)for(const q of['name','handle','bio'])if(typeof v[q]==='string'&&(v[q]||q==='bio'))m[q]=v[q].slice(0,q==='bio'?100:60);if(!voll){m.open=!!v.open;/* Einmal neu melden: Dieses Gerät kann dem Server beim Öffnen noch den alten Namen geschickt haben */netMeKey='';n.handle=m.handle}if(v.hT)m.hT=v.hT;/* Das Rollo reist als ein Text: rein() verwirft alles, was tiefer als neun Ebenen liegt (des Teams Tablet, 27.12.2026) */if((!voll||!m.shade)&&typeof v.shade==='string')try{m.shade=rolloRein(JSON.parse(v.shade))||m.shade}catch(e){}return}
  if(a==='av'){if(!voll)n.avHol=Date.now()+12e3;return}
  if(a==='fb'){const f=x.frf||={};if(!weg&&pfOk(v)&&gerU(i)&&!(voll&&f[i]&&!f[i].a)){f[i]={c:v};gerNeu=1}return}
  if(a==='ge'){(x.gel||={})[i]=Math.max(x.gel[i]||0,+v||0);return}
  if(a==='gs'){const g=grp(i);if(g)g.stumm=!weg;return}
  if(a==='hg'){if(weg){if(!voll){hgWeg(i);chatNeu(i)}}else if(!voll||!x.hg?.[i])hgNimm(i,v);return}
  if(a==='m'){const l=weg?rkRoh(p[1]):gerChat(p[1]),t=+p[2],da=l?.find(q=>q.me&&q.t===t);if(!l||!t)return;if(weg){if(da)l.splice(l.indexOf(da),1)}else if(!da){l.push({...v,me:1,t});l.sort((q,r)=>q.t-r.t)}return}
  if(a==='r'||a==='u'){const m=rkSuch(p[1],p[3]==='me'?'me':p[3],+p[2]);if(!m||voll&&m[a==='r'?'rk':'um']?.me)return;a==='r'?rkTrag(m,'me',STAMPS[v]?v:''):umTrag(m,'me',Array.isArray(v)?v.filter(Number.isInteger):[]);return}
  if(a==='cv'){const l=gerChat(i);if(!l||!Array.isArray(v))return;for(const q of v)if(q&&+q.t&&!q.me&&!l.some(r=>!r.me&&r.t===q.t&&(r.by||'')===(q.by||'')&&!!r.sys===!!q.sys))l.push(q);l.sort((q,r)=>q.t-r.t);return}
  if(a==='gt'){const g=grp(i);if(g&&v&&typeof v==='object'){for(const u in v)(g.s||={})[u]=Math.max(g.s[u]||0,+v[u]||0)}else if(gerU(i))(x.ges||={})[i]=Math.max(x.ges?.[i]||0,+v||0);return}
  if(a==='nx'){for(const q of Array.isArray(v)?v:[])if(q?.id&&!(x.nx||=[]).some(r=>r.id===q.id))x.nx.push(q);x.nx?.sort((q,r)=>q.t-r.t);return}
  if(a==='alt'){const s=new Set(Array.isArray(v)?v:[]);for(const q of n.posts)if(s.has(q.id))q.old=1;n.galt=[...s];return}
  if(a==='cm'){const l=x.comm[p[1]]||=[],t=+p[2];if(weg)x.comm[p[1]]=l.filter(c=>c.t!==t);else if(v?.x&&!l.some(c=>c.t===t))l.push({x:v.x,t,...(v.re?{re:v.re}:{})});return}
  if(a==='st'){weg?delete x.react[i]:STAMPS[v]&&(x.react[i]=v);return}
  if(a==='po'){if(weg){x.posts=x.posts.filter(q=>q.id!==i);delete n.gp?.[i];return}if(!v||!v.alb)return;const da=x.posts.find(q=>q.id===i)||n.gp?.[i],{st,cm,...r}=v;if(da)return void(voll||Object.assign(da,r));
    const q={...r,id:i,by:'me',st:Object.fromEntries((Array.isArray(st)?st:[]).filter(s=>Array.isArray(s)&&gerU(s[0])&&STAMPS[s[1]])),cm:(Array.isArray(cm)?cm:[]).filter(c=>Array.isArray(c)&&gerU(c[0]))};if(S.albums.some(al=>al.id===q.alb))x.posts.push(q);else(n.gp||={})[i]=q;return}
  if(a==='fe'){const s=x.stories.find(q=>q.id===i);if(weg){if(s){if(s.up)dropBlobs([s.p]);x.stories=x.stories.filter(q=>q!==s)}return}if(s||!v||Date.now()-v.t>864e5||!BILDOK.test(v.d||''))return;const id=uid();netBlob({id,d:v.d});x.stories.push({id:i,t:+v.t,x:v.x||'',up:1,p:{id,t:+v.t,lat:null,lon:null,cap:'',land:false,...(v.video?{video:1,dur:+v.dur||5}:{})}});return}
  /* Liegt das Album in Drive, zählt nur der Stand dort: Sonst überholen sich beide Wege, und Zurückgeholtes rutscht wieder in den Papierkorb (gefunden 27.12.2026). Über Mobilfunk ruht Drive, dann gilt weiter die Nachricht */if(a==='al'&&NETP()?.dr?.an&&NETP().dr.b?.[i]?.h&&typeof drDa==='function'&&drDa()&&navigator.connection?.type!=='cellular')return;
  if(a==='al'){if(weg){const al=S.albums.find(q=>q.id===i&&isMe(owner(q)));if(al&&!voll){S.albums=S.albums.filter(q=>q!==al);(S.trash||=[]).push({a:al,t:Date.now()});if(cur===al)closeAlbum();gerNeu=1}}else{const e=(S.trash||[]).find(q=>q.a.id===i);if(e&&!voll){S.trash=S.trash.filter(q=>q!==e);S.albums.push(e.a);gerNeu=1}}return}
  if(a==='gf'){const al=S.albums.find(q=>q.id===p[1]&&isNet(owner(q))),st=al&&((n.gs||={})[al.id]||={f:[],m:[]});if(!al)return;const da=al.photos.find(q=>q.id===p[2]&&mineP(q));if(weg){if(da){al.photos=al.photos.filter(q=>q!==da);st.f=st.f.filter(q=>q!==netFid(da));dropBlobs([da]);gerNeu=1}}else if(!da&&v?.id===p[2]&&BILDOK.test(v.d||'')){const q={...v,klein:1};st.f.push(netFid(q));netBlob(q);al.photos.push(q);gerNeu=1}}}
let gerNeu=0;
function gerEvent(e){const n=NETP(),d=e.daten||{};if(e.von!==n.id)return false;
  if(e.typ==='geleert'){if(gerN===null)return true;if(n.nullEv)delete n.nullEv;else{gerLeere();if(sichAlben().length)gerLeerFrage()};return true}
  if(e.typ!=='ich')return false;if(d.ger===gerId())return true;if(d.sz)einEvent(d,e.t);if(d.dr===2)drPruef();else if(d.dr){delete n.drF;n.dr?.weg?drPruef():drBald()}
  if(d.hol&&/^[\w-]{1,40}$/.test(d.ger||'')&&!(n.gan||=[]).includes(d.ger))n.gan.push(d.ger);
  for(const x of Array.isArray(d.l)?d.l:[])if(Array.isArray(x)&&typeof x[0]==='string')try{gerSetz(x[0],x[1]??null,!!d.voll)}catch(f){console.error(x[0],f)}
  if(gerNeu){gerNeu=0;refresh?.()}return true}
// Neues Passfoto von einem anderen eigenen Gerät: das kleine Bild vom Server holen
async function gerBild(){const r=await sbRpc('mein_konto');if(!r.ok)return;const b=r.konto?.bild,alt=X().me.av;if(!b)X().me.av=null;else await avVomServer(b);if(alt!==X().me.av)avWeg(alt);const n=NETP();n.avS=X().me.av?.id||'';if(n.gk)n.gk.av=gerHash(n.avS);save();drawNavAv();if(tab==='profil')drawProfile()}
// Das Konto wurde auf einem anderen Gerät zurückgesetzt. Alben hier nie ungefragt löschen
// Freunde, Chats und Geteiltes sind überall weg. Das Netz-Objekt bleibt dasselbe, denn netPoll arbeitet gerade damit
function gerLeere(){const x=X(),n=x.net,neu=leererStand().social;dropBlobs(x.stories.filter(s=>s.up).map(s=>s.p));for(const u in n.fen||{})fenWeg(u,[...n.fen[u]]);for(const k in x)if(k!=='net')delete x[k];Object.assign(x,neu,{net:n});for(const k of['gs','gp','gw','gk','gq','gan','galt','ghol','outbox','auf','voll','dr','drFr','dir'])delete n[k];drTok=null;n.albums=[];n.posts=[];for(const a of S.albums.filter(a=>a.owner))if(cur===a)closeAlbum();S.albums=S.albums.filter(a=>!a.owner);for(const a of S.albums){delete a.with;a.photos=a.photos.filter(p=>mineP(p))}gerNeu=1}
let gerFrag=false;function gerLeerFrage(){if(gerFrag)return;gerFrag=true;setTimeout(()=>{const s=sheet('Dein Konto wurde zurückgesetzt',`<p>Du hast dein Konto auf einem anderen Gerät geleert. Freunde und Chats sind deshalb auch hier weg.</p><p>${sichAlben().length===1?'Auf diesem Gerät liegt noch 1 Album. Soll es auch gelöscht werden?':`Auf diesem Gerät liegen noch ${sichAlben().length} Alben. Sollen sie auch gelöscht werden?`}</p>`,{async leer(){s.close();netStop();for(let i=0;netBusy&&i<50;i++)await new Promise(r=>setTimeout(r,100));netForget();dateienWeg(X().me.av);S=leererStand();await keepNow();restart();netInit();toast('Dieses Gerät ist jetzt auch leer')}},'<button class="btn ghost" data-do="close">Alben behalten</button><button class="btn warn" data-do="leer">Hier auch löschen</button>');s.onclose=()=>{gerFrag=false}},600)}

// Gemeinsame Alben auf einem neuen Gerät: fremde gleich anlegen, bei eigenen warten die Bilder der anderen, bis das Album über Google Drive da ist (gw)
function gerGalbum(e){const n=NETP(),d=e.daten||{},von=e.von,ich=n.id+'/';if(!d.alb)return false;n.gs||={};let a=netLocalAlb(d.alb);const fo=(d.fotos||[]).filter(f=>f?.id);
  if(!a&&d.alb.startsWith(ich)){const w=(n.gw||={})[d.alb]||={fotos:[],mit:[]};w.mit=d.mit||[];/* große Alben kommen in mehreren Teilen */for(const f of fo)if(!w.fotos.some(q=>q.id===f.id))w.fotos.push(f);return true}
  if(!a){a={id:d.alb,owner:von,...d.meta,photos:[],with:[{u:'me',st:'in'}],stays:[],people:[],places:d.meta?.places||[],title:d.meta?.title||'Album'};S.albums.push(a);n.albums=n.albums.filter(x=>x.id!==d.alb);gerNeu=1}
  const st=n.gs[d.alb]||={f:[],m:[]};
  if(d.neu)for(const f of fo)if(f.von===n.id&&f.id.startsWith(ich)&&!st.f.includes(f.id)){st.f.push(f.id);const id=f.id.slice(ich.length);if(owner(a)!=='me'&&!a.photos.some(p=>p.id===id)){const{von:_,...p}=f;a.photos.push(netBlob({...p,id,klein:1}))}}
  if(owner(a)==='me')for(const u of d.mit||[])if(u!==n.id&&!st.m.includes(u))st.m.push(u);
  return false}
// Ein eigenes Album ist eben angekommen: Wartendes dazu, und nichts davon noch einmal zum Server schicken
function gerAlbumDa(a,ids=[],neu=0){const n=NETP();if(!n)return;const gid=netGid(a.id),w=n.gw?.[gid],mem=neu?(a.with||[]).filter(x=>isNet(x.u)):[];
  if(w||mem.length||n.gs?.[gid]){const st=(n.gs||={})[gid]||={f:[],m:[]};for(const p of a.photos)if(mineP(p)&&(neu||ids.includes(p.id))&&!st.f.includes(netFid(p)))st.f.push(netFid(p));for(const x of mem)if(!st.m.includes(x.u))st.m.push(x.u)}
  if(w){for(const f of w.fotos)if(f.von!==n.id&&!a.photos.some(p=>p.id===f.id))a.photos.push(netFotoIn(f));for(const u of w.mit)if(u!==n.id&&!(a.with||=[]).some(x=>x.u===u))a.with.push({u,st:'in'});delete n.gw[gid]}
  for(const i in n.gp||{})if(n.gp[i].alb===a.id){if(!X().posts.some(p=>p.id===i))X().posts.push(n.gp[i]);delete n.gp[i]}}

(()=>{const ev=netEvent,find=netFind,se=netSharedEvent;
  netFind=g=>find(g)||(g?.startsWith(NETP().id+'/')?NETP().gp?.[g.slice(NETP().id.length+1)]:null)||null;
  netSharedEvent=e=>{if(e.typ==='galbum'&&gerGalbum(e))return true;const n=NETP(),d=e.daten||{},w=n.gw?.[d.alb];
    if(w&&!netLocalAlb(d.alb)){if(e.typ==='gfoto'&&d.foto?.id&&!w.fotos.some(f=>f.id===d.foto.id))w.fotos.push(d.foto);if(e.typ==='gfoto_weg')w.fotos=w.fotos.filter(f=>f.id!==d.id);if(e.typ==='mitglied'){w.mit=w.mit.filter(u=>u!==d.u);if(d.ja)w.mit.push(d.u)}if(e.typ==='verlassen'){w.mit=w.mit.filter(u=>u!==d.u);w.fotos=w.fotos.filter(f=>f.von!==d.u)}return true}
    return se(e)};
  netEvent=e=>{if(gerEvent(e))return;ev(e);if(e.typ==='beitrag'&&NETP().galt?.includes(e.daten?.post?.id)){const p=NETP().posts.find(q=>q.id===e.daten.post.id);if(p)p.old=1}}})();

// Übersicht: Welche Geräte gehören zum Konto, dazu Google Drive für die eigenen Alben (drive.js)
function gerSheet(){let l=null,err='',tx='',busy=false;const zeit=t=>Date.now()-t<36e5?'Gerade aktiv':'Zuletzt am '+fmt(t,{day:'numeric',month:'long'}),
  draw=()=>{if(!s.el.isConnected)return;s.draw(`<p>Du kannst dein Konto auf mehreren Geräten nutzen, immer eins nach dem anderen. Öffnest du ${APPN} woanders, macht dieses Gerät Pause. Freunde, Chats, Merkliste und gemeinsame Alben sind überall gleich.</p>
    <div class="f"><span>Deine Geräte</span>${err?`<p class="small">${esc(err)}</p>`:!l?'<p class="small">Einen Moment …</p>':`<div class="list">${l.map(g=>`<div class="li"><span>${esc(g.name||`Ältere Version von ${APPN}`)}${g.k===gerId()?' · dieses Gerät':''}<small class="small">${zeit(g.zuletzt)}</small></span></div>`).join('')}</div>`}<p class="small">Meldest du dich auf einem weiteren Gerät an, erscheint es hier. Öffne ${APPN} danach einmal auf beiden, dann kommen auch deine bisherigen Chats an. Ein Gerät, das 30 Tage nicht benutzt wurde, fällt heraus.</p></div>
    ${typeof drHTML==='function'?drHTML(tx,busy):''}`)};
  const los=async f=>{if(busy)return;busy=true;tx='';draw();const e=await f();busy=false;tx=e||'';draw()};
  const s=sheet('Meine Geräte','',{drv(){los(drVerbinden)},drj(){los(async()=>await drLauf(true)||'Alles ist auf dem gleichen Stand')},async drx(){if(await confirmSheet('Google Drive trennen?',`Deine Alben bleiben auf diesem Gerät und in deinem Drive liegen. Sie werden aber nicht mehr abgeglichen, auf keinem deiner Geräte.`,'Trennen'))los(drTrennen)}});
  s.el.gerDraw=draw;draw();if(supaOn()&&!drBusy)drPruef().then(()=>{const d=DR();/* ältere Verbindungen kennen ihren Ordner noch nicht */if(d.an&&d.t&&!d.o&&!drBusy)drOrdner().then(draw,()=>{})});
  if(!supaOn()){err='Melde dich an, dann stehen hier deine Geräte.';return draw()}sbRpc('geraete_da').then(r=>{if(r.ok)l=r.liste;else err=r.status===404?'Der Server kann das noch nicht. Bis dahin nutzt du dein Konto am besten nur auf einem Gerät.':'Die Liste ließ sich nicht laden';draw()})}
