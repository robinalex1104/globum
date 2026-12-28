// Eigene Alben auf allen eigenen Geräten, über das eigene Google Drive (Robin, 27.12.2026). Am Globum-Server liegt davon nichts, nur der verschlüsselte Zugang (Server-Funktion „drive“).
// Google erlaubt der App nur Dateien, die sie selbst angelegt hat (drive.file). Im Drive gibt es den Ordner „Globum“: je Album eine Datei album-….json, dazu die Bilder.
// NETP().dr = {an, t: zuletzt, b:{Album:{p,s,m: Fingerabdrücke beim letzten Abgleich, rev, tot, aus}}}. Zusammengeführt wird zu dritt: letzter Stand, hier, Drive.
// Gelöscht wird nur, was ausdrücklich als gelöscht vermerkt ist (weg). Fehlt im Drive einfach eine Datei, verschwindet hier nie etwas.
// DRIVE_ID ist die öffentliche Kennung aus der Google Cloud. Solange sie leer ist, bleibt alles unsichtbar
// Bis Google die App für alle freigibt, sieht nur das Admin-Konto Google Drive. Danach DRALLE auf true
const DRALLE=false;
const DRIVE_ID='829405081489-6nqormugjfrqcot00kiluhrbm7ru4ah0.apps.googleusercontent.com',DRZIEL='https://robinalex1104.github.io/globum/drive.html',DRTAKT=5*6e4;
const drTest=()=>/^http:\/\/(127\.0\.0\.1|localhost):/.test(SUPA.url),drDa=()=>supaOn()&&!!gerN&&(!!DRIVE_ID&&(DRALLE||ROLLE==='admin')||drTest())&&!EINF(),DRG=()=>drTest()?SUPA.url+'/gdrive':'https://www.googleapis.com',DR=()=>NETP()?.dr||{};
let drTok=null,drBusy=false,drFlinkN=0,drFlinkId='',drTeilT=0,drKette=Promise.resolve(),drT=0,drNeu=null,drStand='',drNoch=false,drGab=false,drSagT=0,drSagW=0,drSagF='';
class DrFehler extends Error{}
async function drRuf(d){const t=await sbToken();if(!t)throw new DrFehler('Bitte melde dich neu an');let r;try{r=await fetch(SUPA.url+'/functions/v1/drive',{method:'POST',headers:{apikey:SUPA.key,authorization:'Bearer '+t,'content-type':'application/json'},body:JSON.stringify(d)})}catch(e){throw new DrFehler('Keine Verbindung')}
  const j=await r.json().catch(()=>({}));if(r.status===404||r.status===410){const n=NETP();if(n?.dr)n.dr.an=0;save();const e=new DrFehler('Google Drive ist nicht mehr verbunden');e.weg=1;throw e}if(!r.ok)throw new DrFehler(j.fehler||'Das hat gerade nicht geklappt');return j}
async function drZugang(){const n=NETP();if(drTok&&drTok.id===n.id&&drTok.bis>Date.now()+6e4)return drTok.t;const j=await drRuf({was:'zugang'});drTok={t:j.zugang,bis:Date.now()+(j.sek||3e3)*1e3,id:n.id};return drTok.t}
// Der Browser schickt alles an Google durch eine einzige Verbindung, und die ist auf vielen Leitungen langsam (gemessen 27.12.2026: 0,4 statt 1,45 MB je Sekunde). In der App lädt deshalb Android große Dateien hoch, jede über eine eigene Verbindung (Hochlader.java).
// Kleines geht weiter direkt und muss so auch nie hinter den großen Dateien warten
const drHochW=new Map,drEig=()=>!!window.GlobumHuelle?.hochNeu,drBreit=()=>drEig()?4:2;let drHochN=0;
window.drHochDa=(id,st,tx,ort)=>{const f=drHochW.get(id);drHochW.delete(id);f?.(st,tx,ort)};
async function drNetz(url,o){const h=window.GlobumHuelle,b=o.body;if(!drEig()||!(b instanceof Blob)||b.size<2e5||!/^(POST|PUT)$/.test(o.method))return fetch(url,o);
  const id='h'+Date.now().toString(36)+drHochN++;if(!h.hochNeu(id,b.size))return fetch(url,o);
  for(let i=0;i<b.size;i+=9e5){const t=await new Promise((ok,no)=>{const r=new FileReader;r.onload=()=>ok(r.result.split(',')[1]);r.onerror=()=>no(Error('lesen'));r.readAsDataURL(b.slice(i,i+9e5))}).catch(()=>'');if(!t||!h.hochTeil(id,t)){h.hochWeg(id);return fetch(url,o)}}
  return new Promise((ok,no)=>{drHochW.set(id,(st,tx,ort)=>st>=200&&st<600?ok(new Response(st===204||st===304?null:tx,{status:st,headers:ort?{location:ort}:{}})):no(Error('weg')));h.hochLos(id,url,o.method,JSON.stringify(o.headers||{}))})}
async function drHol(weg,o={},mal=0){const t=await drZugang();let r;try{r=await drNetz(/^https?:/.test(weg)?weg:DRG()+weg,{...o,headers:{...o.headers,authorization:'Bearer '+t}})}catch(e){if(mal<2){await new Promise(r=>setTimeout(r,1500));return drHol(weg,o,mal+1)}throw new DrFehler('Keine Verbindung')}
  if(r.ok)return r;if(r.status===401&&mal<1){drTok=null;return drHol(weg,o,mal+1)}const x=await r.text().catch(()=>'');if(/storageQuotaExceeded/.test(x))throw new DrFehler('Dein Google Drive ist voll. Schaff dort Platz, dann geht es weiter');
  if((r.status===429||r.status>=500||/ateLimitExceeded/.test(x))&&mal<4){await new Promise(r=>setTimeout(r,1e3*2**mal));return drHol(weg,o,mal+1)}const e=new DrFehler('Google Drive antwortet gerade nicht richtig');e.status=r.status;throw e}
const drQ=s=>encodeURIComponent(s);
async function drOrdner(){const n=NETP(),id=await drOrdner1();/* für „Speicherort ansehen“ */if(n?.dr?.an&&n===NETP()&&n.dr.o!==id){n.dr.o=id;save()}return id}
async function drOrdner1(){const l=(await(await drHol(`/drive/v3/files?q=${drQ("mimeType='application/vnd.google-apps.folder' and trashed=false and appProperties has { key='art' and value='globum' }")}&orderBy=createdTime&fields=files(id)`)).json()).files;if(l[0])return l[0].id;
  return(await(await drHol('/drive/v3/files?fields=id',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:'Globum',mimeType:'application/vnd.google-apps.folder',appProperties:{art:'globum'}})})).json()).id}
// Alles, was im Ordner liegt: {Schlüssel: Datei}. Doppelte Bilder sind gleich, doppelte Albumdateien werden zusammengeführt
async function drListe(o){const f={},j={},pk=[];let s='';do{const r=await(await drHol(`/drive/v3/files?q=${drQ(`'${o}' in parents and trashed=false`)}&pageSize=1000&orderBy=createdTime&fields=nextPageToken,files(id,appProperties,headRevisionId)${s?'&pageToken='+drQ(s):''}`)).json();for(const x of r.files||[]){const q=x.appProperties||{},k=q.k,a=q.a;if(k)f[k]||=x;else if(a)(j[a]||=[]).push(x);else if(q.pk)pk.push(x)}s=r.nextPageToken}while(s);for(const x of pk){const ks=drPKeys(x.appProperties),d={id:x.id,pk:ks};for(const k of ks)f[k]||=d}return{f,j}}
// Viele Bilder reisen als Paket: Google nimmt nur wenige Dateien je Sekunde an, egal wie klein (Robin, 27.12.2026: „super langsam“). Ein Paket ist: 10 Ziffern Länge, Liste [[Kennung, Größe, Art]], dann die Bilder hintereinander.
// Welche Bilder darin sind, steht zusätzlich in den Eigenschaften der Datei (pk, k0, k1 …, je höchstens 124 Zeichen), so reicht das Auflisten. Ein Paket wird nie geändert, nur durch ein neues ersetzt
const fmtZ=x=>x.toLocaleString('de-DE',{maximumFractionDigits:1,minimumFractionDigits:1});
const DRPAK=24,DRPGR=8e6,drPKeys=q=>{const l=[];for(let i=0;q['k'+i];i++)l.push(...q['k'+i].split(','));return l},drPGut=k=>/^[\w-]{1,60}$/.test(k)&&!k.endsWith('-v');
async function drPakHoch(l,o){const pr={pk:'1'};let i=0,z='';for(const[k]of l){if(z&&z.length+k.length+1>110){pr['k'+i++]=z;z=''}z+=(z?',':'')+k}pr['k'+i]=z;const kopf=new TextEncoder().encode(JSON.stringify(l.map(([k,b])=>[k,b.size,b.type]))),x=await drLade({name:`bilder-${uid()}.globum`,parents:[o],appProperties:pr},new Blob([String(kopf.length).padStart(10,'0'),kopf,...l.map(x=>x[1])],{type:'application/octet-stream'}));return{id:x.id,pk:l.map(x=>x[0])}}
async function drPakHol(id){const d=await(await drHol(`/drive/v3/files/${id}?alt=media`)).blob(),n=+await d.slice(0,10).text(),l=JSON.parse(await d.slice(10,10+n).text()),o=new Map;let p=10+n;for(const[k,g,t]of l){o.set(k,d.slice(p,p+g,t));p+=g}if(p!==d.size)throw new DrFehler('Ein Bilderpaket ist beschädigt');return o}
// Bilder aus dem Drive nehmen. Aus einem Paket fallen nur die gelöschten heraus: erst das neue Paket, dann das alte weg
async function drRaus(ks,F,o){const pak=new Map;for(const k of new Set(ks)){const x=F[k];if(!x)continue;if(x.pk)pak.set(x,[...(pak.get(x)||[]),k]);else{await drMuell(x.id);delete F[k]}}
  for(const[x,weg]of pak){const rest=x.pk.filter(k=>!weg.includes(k)&&F[k]===x);if(rest.length){const m=await drPakHol(x.id),n=await drPakHoch(rest.filter(k=>m.has(k)).map(k=>[k,m.get(k)]),o);for(const k of n.pk)F[k]=n}await drMuell(x.id);for(const k of weg)delete F[k]}}
async function drLade(meta,blob,id=''){const r=await drLade1(meta,blob,id);if(/\.json$/.test(meta.name||'')){drGab=true;drSag()}return r}
async function drLade1(meta,blob,id){const weg='/upload/drive/v3/files'+(id?'/'+id:''),me=id?'PATCH':'POST';
  if(blob.size<4e6){const g='globum'+uid(),b=new Blob([`--${g}\r\ncontent-type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${g}\r\ncontent-type: ${blob.type||'application/octet-stream'}\r\n\r\n`,blob,`\r\n--${g}--`]);return(await drHol(`${weg}?uploadType=multipart&fields=id,headRevisionId`,{method:me,headers:{'content-type':'multipart/related; boundary='+g},body:b})).json()}
  const r=await drHol(`${weg}?uploadType=resumable&fields=id,headRevisionId`,{method:me,headers:{'content-type':'application/json; charset=UTF-8','x-upload-content-type':blob.type},body:JSON.stringify(meta)}),z=r.headers.get('location');if(!z)throw new DrFehler('Ein Video ließ sich nicht hochladen');return(await drHol(z,{method:'PUT',body:blob})).json()}
const drMuell=id=>drHol('/drive/v3/files/'+id+'?fields=id',{method:'PATCH',headers:{'content-type':'application/json'},body:'{"trashed":true}'}).catch(e=>{if(e.status!==404)throw e});

// Album zerlegen. Was nur für dieses Gerät gilt (Galerie-Kennung, Sicherungszeichen, Video aus dem Edit), bleibt hier
const DRNUR=new Set(['tmp','gal','gid','sa','si','px']),drRein=p=>{const o={};for(const k in p)if(!DRNUR.has(k)&&p[k]!==undefined)o[k]=p[k];return o},DRNICHT=new Set(['photos','stays','film','siT','sfehl','with','id','kto']);
const drEigen=p=>mineP(p)&&!p.klein&&!p.src;
function drTeile(a){const p={},s={},m={};for(const x of a.photos)if(drEigen(x))p[x.id]=drRein(x);for(const x of a.stays||[])if(x?.id)s[x.id]={...x,photos:(x.photos||[]).filter(q=>!q.src).map(drRein)};for(const k in a)if(!DRNICHT.has(k)&&a[k]!==undefined)m[k]=k==='own'&&a.own?drRein(a.own):a[k];
  if(a.with?.length)m.mit=a.with.map(w=>({u:w.u,st:w.st}));const pe=(a.people||[]).map(person).filter(Boolean).map(q=>({id:q.id,name:q.name,col:q.col,...(q.eig?{eig:1}:{})}));if(pe.length)m.leute=pe;return{p,s,m}}
const drFing=t=>({p:gerFing(t.p),s:gerFing(t.s),m:gerFing(t.m)});
// Welche Dateien gehören dazu? Videos haben zusätzlich -v
const drKeys=(t,vor=0)=>[...new Set([...Object.values(t.p),...Object.values(t.s).flatMap(x=>x.photos||[]),...(t.m.own?[t.m.own]:[])].flatMap(p=>p?.id?isVid(p)?[p.id,p.id+'-v']:[p.id]:[]))];
// Drei Stände zu einem. b = Fingerabdrücke vom letzten Mal, l = hier, r = Drive, w = Vermerke, was gelöscht wurde
function drMisch(b,l,r,w,s={}){const o={};for(const k in b)if(!(k in l)&&!(k in r))w[k]||=Date.now();for(const k of new Set([...Object.keys(r),...Object.keys(l)])){const L=k in l,R=k in r,B=b[k];if(L&&w[k]){if(B||s[k])continue;delete w[k]}if(L&&R)o[k]=gerHash(l[k])===B?r[k]:l[k];else if(L)o[k]=l[k];else if(B){w[k]=Date.now()}else if(!w[k])o[k]=r[k]}return o}
async function drLies(x){const j=rein(await(await drHol(`/drive/v3/files/${x.id}?alt=media`)).json());const ob=q=>q&&typeof q==='object'&&!Array.isArray(q)?q:{};return j&&j.id?{id:j.id,p:ob(j.p),s:ob(j.s),m:ob(j.m),w:ob(j.w),tot:+j.tot||0,z:Array.isArray(j.z)?j.z.filter(x=>typeof x==='string').slice(-40):null,aus:j.aus?1:0,tt:+j.tt||0}:null}

// Schreiben zwei Geräte im selben Augenblick, überschreibt das zweite das erste, Google verhindert das nicht (gefunden 27.12.2026). Deshalb steht in jeder Datei, welche Fassungen darin stecken (z).
// Fehlt die eigene, ging sie verloren: Dann zählt wieder der Stand von davor (vor), und die eigene Änderung gilt noch als neu
const drVerlor=(b,R)=>{if(b.z&&b.vor&&R?.z&&!R.z.includes(b.z)){b.schon={...b.p,...b.schon};Object.assign(b,b.vor)}},drMarke=()=>drZufall(5);
// Zwei getrennte Wege, damit eine kleine Änderung nie auf große Dateien wartet (Robin, 27.12.2026): drAlbum gleicht nur Texte, Reihenfolge und Gelöschtes ab und dauert Sekunden, drTrans bewegt Bilder und Videos und ändert nichts am Album
async function drAlbum(id,n,o,F,js,flink){const D=n.dr,b=(D.b||={})[id]||={p:{},s:{},m:{}},sig=()=>n===NETP()&&D.an;let R=null;
  const wo=()=>{const a=S.albums.find(a=>a.id===id);if(a)return{a};const e=S.trash.find(e=>e.a.id===id);return e?{a:e.a,e}:{}},l0=wo();
  const lokal=l0.a&&gerHash([drFing(drTeile(l0.a)),!!l0.e]);if(js.length===1&&js[0].headRevisionId===b.rev&&lokal===b.h&&(!b.offen||flink&&flink!==id)||js.length===1&&js[0].headRevisionId===b.rev&&!l0.a&&b.aus||js.length===1&&js[0].headRevisionId===b.tw&&!l0.a&&!b.h)return 0;
  for(const x of js){const j=await drLies(x);if(!j)continue;if(!R)R=j;else{for(const t of['p','s','m'])R[t]={...j[t],...R[t]};R.w={...j.w,...R.w};R.z=[...(j.z||[]),...(R.z||[])];if(j.tt>R.tt){R.tot=j.tot;R.aus=j.aus;R.tt=j.tt}}}
  // Endgültig gelöscht: Vermerk bleibt, Bilder wandern im Drive in den Papierkorb
  if(!l0.a){if(b.h||b.aus){if(!R||R.aus){b.aus=1;delete b.h;if(js.length===1)b.rev=js[0].headRevisionId;return 0}
      const ks=drKeys(R);await drRaus(ks.filter(k=>!drBraucht(k.replace(/-v$/,''))),F,o);const r=await drLade({name:js[0].name},new Blob([JSON.stringify({v:1,id,aus:1,tt:Date.now()})],{type:'application/json'}),js[0].id);D.b[id]={p:{},s:{},m:{},aus:1,rev:r.headRevisionId};return 1}
    if(!R||R.aus||R.tot){if(js.length===1)b.tw=js[0].headRevisionId;return 0}}
  // Woanders endgültig gelöscht: hier in den Papierkorb, nie sofort weg
  if(R?.aus){if(!b.aus){b.aus=1;b.rev=js[0].headRevisionId;b.h=lokal;if(!l0.e){S.albums=S.albums.filter(q=>q!==l0.a);S.trash.push({a:l0.a,t:Date.now()});if(cur===l0.a)closeAlbum();b.h=gerHash([drFing(drTeile(l0.a)),true]);gerNeu=1}save();return 1}if(l0.e||lokal===b.h)return 0;R=null;b.p={};b.s={};b.m={};b.tot=0}
  if(b.aus){delete b.aus;b.tot=0}drVerlor(b,R);
  const lt=!!l0.e,rt=!!R?.tot;let tot=lt===!!b.tot&&R?rt:lt;
  // Ein neues Album kommt erst ins Drive, wenn auch Bilder davon dort sind
  if(!R&&l0.a&&!lt){const l=Object.values(drTeile(l0.a).p);if(l.length&&!l.some(p=>F[p.id]&&(!isVid(p)||F[p.id+'-v'])))return 0}
  if(!sig())return 0;
  // Ab hier in einem Zug: zusammenführen, hier übernehmen, dann ins Drive schreiben
  const l1=wo(),leer={p:{},s:{},m:{}},L=l1.a?drTeile(l1.a):leer,r=R||{...leer,w:{}},w={...r.w},da=p=>p?.id&&urls[p.id]&&(!isVid(p)||urls[p.id+'-v']),oben=p=>p?.id&&F[p.id]&&(!isVid(p)||F[p.id+'-v']);
  if(!l1.a&&l0.a)return 1;
  const P=drMisch(b.p,L.p,r.p,w,b.schon),St=drMisch(b.s,L.s,r.s,w),M=drMisch(b.m,L.m,r.m,{});for(const k in b.m)if(!(k in L.m)&&(!(k in r.m)||gerHash(r.m[k])===b.m[k]))delete M[k];
  let a=l1.a,neuA=0;const dazu=[];
  if(!a&&!tot){if(!Object.values(P).some(da)&&Object.keys(P).length)return 0;neuA=1;a={id,photos:[],stays:[],people:[],places:[],title:'Album'};S.albums.push(a);const mit=(Array.isArray(r.m.mit)?r.m.mit:[]).filter(x=>gerU(x?.u));if(mit.length)a.with=mit;gerNeu=1}
  if(!a)return 0;
  if(R){const vor=gerHash(drFing(L)),alt=new Map(a.photos.map(p=>[p.id,p])),neu=[];for(const p of a.photos)if(!drEigen(p)&&!(P[p.id]&&da(P[p.id])))neu.push(p);const fort=[];
    for(const k in P){const q=P[k],h=alt.get(k);if(h&&drEigen(h)){if(gerHash(q)!==gerHash(L.p[k])){for(const x in h)if(!DRNUR.has(x))delete h[x];Object.assign(h,q)}neu.push(h)}else if(da(q)){neu.push({...q});dazu.push(k)}}
    for(const p of a.photos)if(!neu.includes(p)&&!P[p.id])fort.push(p);a.photos=neu;if(fort.length)dropBlobs(fort);
    a.stays=[...(a.stays||[]).filter(x=>!x?.id),...Object.values(St).map(x=>({...x,photos:(x.photos||[]).filter(da)}))];
    for(const k in M)if(k==='own'){if(da(M.own))a.own=M.own}else if(k==='leute'){for(const q of Array.isArray(M.leute)?M.leute:[])if(q?.id&&!person(q.id))S.people.push({id:q.id,name:String(q.name||'?').slice(0,60),col:/^#[0-9a-f]{3,8}$/i.test(q.col)?q.col:'#888',...(q.eig?{eig:1}:{})})}else if(k!=='mit'&&!DRNICHT.has(k)&&!/^(owner|by|__proto__|constructor|prototype)$/.test(k))a[k]=M[k];for(const k in L.m)if(!(k in M)&&k!=='leute'&&k!=='mit')delete a[k];
    a.title=String(a.title||'Album').slice(0,60);if(!Array.isArray(a.places))a.places=[];if(!Array.isArray(a.people))a.people=[];sortPhotos(a);if(!a.photos.some(p=>p.id===a.cover))a.cover=a.photos[0]?.id;gerAlbumDa(a,dazu,neuA);
    if(tot&&!l1.e){S.albums=S.albums.filter(q=>q!==a);S.trash.push({a,t:Date.now()});if(cur===a)closeAlbum()}if(!tot&&l1.e){S.trash=S.trash.filter(e=>e!==l1.e);S.albums.push(a)}
    if(vor!==gerHash(drFing(drTeile(a)))||tot!==!!l1.e)gerNeu=1}
  save();const T=drTeile(a),Pj={...P};let offen=0;for(const k in Pj)if(!oben(Pj[k])&&!(k in r.p)){delete Pj[k];offen=1}for(const k in Pj)if(!T.p[k])offen=F[k]?1:offen;/* Liegt etwas nur hier oder nur im Drive, holt drTrans es nach */if(!tot&&!offen&&drKeys({p:P,s:St,m:M}).some(k=>!urls[k]!==!F[k]))offen=1;
  const jetzt={p:Pj,s:St,m:{...M,...(T.m.mit?{mit:T.m.mit}:{})},w,tot:tot?R?.tot||Date.now():0},gleich=R&&js.length===1&&gerHash([drFing(R),R.w,!!R.tot])===gerHash([drFing(jetzt),jetzt.w,!!tot]);let rev=js[0]?.headRevisionId,mk={};
  if(!gleich){const z=drMarke();const v=drFing(r);/* Was hier noch gar nicht angekommen ist, darf später nicht als gelöscht gelten */for(const k in v.p)if(!b.p[k]&&!T.p[k])delete v.p[k];mk={z,vor:{...v,tot:R?.tot?1:0}};if(js[0]){const v=await(await drHol(`/drive/v3/files/${js[0].id}?fields=headRevisionId`)).json();if(v.headRevisionId!==rev){/* Ein anderes Gerät war schneller: gleich noch einmal. Der gelesene Stand ist hier aber schon übernommen, ab ihm zählt, was sich jetzt noch ändert */if(R&&D.b[id]===b){Object.assign(b,mk.vor);delete b.z;delete b.vor;delete b.schon}return 2}}
    const x=await drLade({name:`album-${id}.json`,...(js[0]?{}:{parents:[o],appProperties:{a:id}})},new Blob([JSON.stringify({v:1,id,...jetzt,z:[...(R?.z||[]),z].slice(-40),tt:Date.now()})],{type:'application/json'}),js[0]?.id);rev=x.headRevisionId;for(const y of js.slice(1))await drMuell(y.id)}
  const fT=drFing(T);for(const k in fT.p)if(!Pj[k])delete fT.p[k];D.b[id]={...fT,rev,h:gerHash([drFing(T),tot]),...(tot?{tot:1}:{}),...(offen?{offen:1}:{}),...(!tot&&drKeys(T).some(k=>!F[k])?{hoch:1}:{}),...mk};save();drWolken();
  await drRaus(Object.keys(w).filter(k=>!drBraucht(k)).flatMap(k=>[k,k+'-v']),F,o);return gleich?0:1}
async function drTrans(id,n,o,F,js,sag,nurBild){const D=n.dr,b=D.b?.[id]||{p:{},s:{},m:{}},sig=()=>n===NETP()&&D.an,e=S.trash.find(e=>e.a.id===id),l0={a:S.albums.find(a=>a.id===id)},lt=!!e;let was=0,R=null;if(b.aus&&!l0.a)return 0;
  if(l0.a&&!b.offen&&js.length===1&&js[0].headRevisionId===b.rev&&gerHash([drFing(drTeile(l0.a)),false])===b.h)return 0;
  if(js[0])R=await drLies(js[0]);
  if(R&&!R.aus&&!R.tot&&!lt){const l=l0.a?drTeile(l0.a):{p:{},s:{},m:{}},w={...R.w},will=drKeys({p:drMisch(b.p,l.p,R.p,w,b.schon),s:drMisch(b.s,l.s,R.s,{...R.w}),m:drMisch(b.m,l.m,R.m,{})}).filter(k=>!urls[k]&&F[k]&&!(nurBild&&k.endsWith('-v')));will.length&&(was=1);let ok=0;const los=[...new Set(will.map(k=>F[k].pk?F[k]:k))],sagN=()=>sag(`Holt „${R.m.title||'Album'}“: ${ok} von ${will.length}`),rein1=async(k,d)=>{if(SICHTYP.test(d.type)&&!await putBlob(k,d,1))throw new DrFehler('Der Speicher auf diesem Gerät ist voll');ok++;sagN()};if(los.length)sagN();
    await drReihe(los,async x=>{await drPlatz();if(!sig())throw new DrFehler('Abgebrochen');if(!x.pk)return rein1(x,await(await drHol(`/drive/v3/files/${F[x].id}?alt=media`)).blob());const m=await drPakHol(x.id);for(const k of will)if(F[k]===x&&m.has(k)){const d=m.get(k);await rein1(k,new Blob([await d.arrayBuffer()],{type:d.type}))}})}
  let gross=0;const hin0=l0.a&&!lt?drKeys(drTeile(l0.a)).filter(k=>urls[k]&&!F[k]&&!LADE.weg.has(k)&&!l0.a.photos.some(p=>p.tmp&&k.startsWith(p.id))):[],hin=nurBild?hin0.filter(k=>!k.endsWith('-v')):hin0;if(hin.length)was=1;
  // Erst die Bilder in Paketen, dann Videos und Einzelnes
  let fertig=0,mb=0;const t0=Date.now(),sagH=(n,g=0)=>{drHoch=id;fertig+=n;mb+=g/1e6;const s=(Date.now()-t0)/1e3;sag(`Lädt „${l0.a.title}“ hoch: ${fertig} von ${hin.length}\n${[mb?`${fmtZ(mb/Math.max(.1,s))} MB je Sekunde`:'',gross?`Video mit ${Math.round(gross/1e6)} MB`:''].filter(Boolean).join(' · ')}`)},einzeln=async(k,d)=>{const v=k.endsWith('-v');if(d.size>8e6){gross=d.size;sagH(0)}F[k]=await drLade({name:`${k}.${datEnd(d,v)}`,parents:[o],appProperties:{k,alb:id.slice(0,100)}},d);if(gross===d.size)gross=0;sagH(1,d.size)},hole=k=>urls[k]?blobOf(urls[k]).catch(()=>null):null;if(hin.length)sagH(0);
  const klein=hin.filter(drPGut),allein=hin.filter(k=>!drPGut(k)),pakete=[];if(klein.length<3)allein.unshift(...klein);else for(let i=0;i<klein.length;i+=DRPAK)pakete.push(klein.slice(i,i+DRPAK));
  await drReihe(pakete,async ks=>{let l=[],g=0;const weg=async()=>{if(!l.length)return;await drPlatz();if(!sig())throw new DrFehler('Abgebrochen');const q=l;l=[];g=0;const x=await drPakHoch(q,o);for(const k of x.pk)F[k]=x;/* Große Alben kommen drüben nach und nach an, nicht erst am Schluss */if(Date.now()-drTeilT>3e4){drTeilT=Date.now();drFlinkId=id;drFlink()}sagH(q.length,q.reduce((s,x)=>s+x[1].size,0))};for(const k of ks){const d=await hole(k);if(!d)continue;if(l.length&&g+d.size>DRPGR)await weg();l.push([k,d]);g+=d.size}await weg()},drBreit());
  await drReihe(allein,async k=>{/* Ist inzwischen Neues da, gehen dessen Bilder den übrigen Videos vor: Der nächste Lauf macht hier weiter */if(!nurBild&&drNoch)return;await drPlatz();if(!sig())throw new DrFehler('Abgebrochen');const d=await hole(k);if(d)await einzeln(k,d)},drBreit());
  return was}
// Neue Pakete warten, solange eine kleine Änderung unterwegs ist
const drPlatz=async()=>{while(drFlinkN)await new Promise(r=>setTimeout(r,200))};
// Steckt das Bild noch in irgendeinem Album, auch im Papierkorb?
const drBraucht=k=>[...S.albums,...S.trash.map(e=>e.a)].some(a=>sichFotos(a).some(p=>p.id===k||p.id+'-v'===k));
async function drReihe(l,f,n=3){let i=0;const lauf=async()=>{while(i<l.length){const j=i++;await f(l[j],j)}};await Promise.all(Array.from({length:n},lauf))}

// Wunschziele und Heimatstadt: eine kleine Datei, sie gehen nie über den Globum-Server
// Was zu einem anderen Konto auf diesem Gerät gehört (kto, gesetzt in supaStart), kommt nie ins Drive
const drRestL=()=>{const l={};for(const w of S.wunsch||[])if(!w.kto)l['w'+w.t]=w;if(S.heim)l.heim=S.heim;return l};
async function drRest(n,o,js){const b=(n.dr.b||={})._rest||={p:{}},stand=drRestL;let R=null;if(js.length===1&&js[0].headRevisionId===b.rev&&gerHash(gerFing(stand()))===b.h)return 0;
  for(const x of js){const j=await drLies(x);if(j)R=R?{p:{...j.p,...R.p},w:{...j.w,...R.w},z:[...(j.z||[]),...(R.z||[])]}:j}drVerlor(b,R);const w={...R?.w},l=stand();if(!R&&!Object.keys(l).length)return 0;const P=drMisch(b.p,l,R?.p||{},w);if(P.heim===undefined&&R?.p.heim)P.heim=R.p.heim;delete w.heim;const gut=p=>p&&typeof p.n==='string'&&Number.isFinite(p.lat)&&Number.isFinite(p.lon);
  const neu=Object.keys(P).filter(k=>/^w\d+$/.test(k)&&gut(P[k])).map(k=>P[k]);if(gerHash(neu.map(q=>q.t).sort())!==gerHash((S.wunsch||[]).filter(q=>!q.kto).map(q=>q.t).sort())){S.wunsch=[...neu,...(S.wunsch||[]).filter(q=>q.kto)];gerNeu=1;$$('#sheets>.back').forEach(e=>e.wunsch?.())}if(gut(P.heim))S.heim=P.heim;save();
  let rev=js[0]?.headRevisionId,mk={};const T=stand();if(!R||js.length>1||gerHash([gerFing(R.p),R.w])!==gerHash([gerFing(P),w])){if(js[0]&&(await(await drHol(`/drive/v3/files/${js[0].id}?fields=headRevisionId`)).json()).headRevisionId!==rev){b.p=gerFing(R.p);delete b.z;delete b.vor;delete b.schon;return 2}const z=drMarke();mk={z,vor:{p:gerFing(R?.p||{})}};
    rev=(await drLade({name:'globum.json',...(js[0]?{}:{parents:[o],appProperties:{a:'_rest'}})},new Blob([JSON.stringify({v:1,id:'_rest',p:P,w,z:[...(R?.z||[]),z].slice(-40),tt:Date.now()})],{type:'application/json'}),js[0]?.id)).headRevisionId;for(const y of js.slice(1))await drMuell(y.id)}
  n.dr.b._rest={p:gerFing(T),rev,h:gerHash(gerFing(T)),...mk};save();return 0}

// Zusammengeführt wird immer nur an einer Stelle zugleich, sonst arbeitet jemand mit einem veralteten Stand
const drAllein=f=>{const p=drKette.then(f);drKette=p.catch(()=>{});return p},drNeuDa=()=>{if(gerNeu){gerNeu=0;computeSeen?.();routeKey='';refresh();drawFeed?.()}};
// Alle Alben ohne Bilder und Videos
async function drAlle(n,o,flink){let r;for(let i=0;i<4;i++){const{f,j}=await drListe(o);let noch=await drRest(n,o,j._rest||[])===2;const ids=[...new Set([...Object.keys(j),...Object.keys(n.dr.b||{}),...sichAlben().map(a=>a.id),...S.trash.filter(e=>!e.a.owner&&n.dr.b?.[e.a.id]).map(e=>e.a.id)])].filter(id=>id!=='_rest'&&/^[\w.-]{1,60}$/.test(id)&&![...S.albums,...S.trash.map(e=>e.a)].some(a=>a.id===id&&(a.owner||a.kto||a.id.startsWith('s-'))));r={f,j,ids};
    for(const id of ids){if(n!==NETP()||!n.dr?.an)return{f,j,ids:[]};if(await drAlbum(id,n,o,f,j[id]||[],flink)===2)noch=true;drNeuDa()}if(!noch)break}return r}
// Während große Dateien laufen: kleine Änderungen sofort dazwischen
async function drFlink(){if(drFlinkN)return void(drFlinkN=2);const n=NETP();drFlinkN=1;try{for(;;){const o=await drOrdner();const id=drFlinkId||'-';drFlinkId='';await drAllein(()=>drAlle(n,o,id));drSag(1);if(drFlinkN<2)break;drFlinkN=1}}catch(e){if(!(e instanceof DrFehler))console.error(e);drNoch=true}finally{drFlinkN=0}}
// Ein ganzer Abgleich. hand = angetippt, dann auch über das Mobilfunknetz. Gibt einen Fehlertext zurück, '' = erledigt
async function drLauf(hand){const sag=drZeig,vor=drVor;if(vor)hand=true;const n=NETP();if(!drDa()||!n?.dr?.an)return drVor='',hand?'Google Drive ist nicht verbunden':'';if(drBusy)return hand?'Der Abgleich läuft schon':'';if(!hand&&(document.hidden||AUSFALL||drMobil()))return'';drBusy=true;drNoch=false;drGab=false;drStand='';$$('#sheets>.back').forEach(b=>b.gerDraw?.());
  try{sag('Schaut nach, was neu ist …');const o=await drOrdner();let l=await drAllein(()=>drAlle(n,o));
      // Erst die Bilder aller Alben, damit sie schnell überall da sind, danach die Videos
      const weg=()=>n!==NETP()||!n.dr?.an,einer=async(id,nurBild)=>{if(!await drTrans(id,n,o,l.f,l.j[id]||[],sag,nurBild))return;
        await drAllein(async()=>{for(let i=0;i<3;i++){const x=await drListe(o);l.f=x.f;l.j=x.j;if(await drAlbum(id,n,o,x.f,x.j[id]||[])!==2)break}drNeuDa()});drHoch='';drWolken()};
      // Auf die Wolke getippt: dieses Album zuerst und ganz, über das Mobilfunknetz nur dieses. Kam inzwischen Neues dazu, macht der nächste Lauf damit weiter
      if(vor){if(weg())return'';if(l.ids.includes(vor))await einer(vor,false);if(!drNoch&&drVor===vor)drVor='';drWolken()}
      if(!vor||!drMobil())for(const nurBild of[true,false])for(const id of l.ids){if(!nurBild&&drNoch||drVor)break;if(weg())return'';await einer(id,nurBild)}
    n.dr.t=Date.now();delete n.dr.err;save();/* Alles gleich: Kommt derselbe Stand später wieder, ist er neu */if(!drAnders())drVers='';return''}
  catch(e){if(!(e instanceof DrFehler))console.error(e);const x=e instanceof DrFehler?e.message:'Der Abgleich hat nicht geklappt';if(n.dr)n.dr.err=x;drVor='';save();return x}finally{drBusy=false;drHoch='';drZeig('');drT=Date.now();drSag(1);if(drNoch)drBald(300);$$('#sheets>.back').forEach(b=>b.gerDraw?.())}}
setInterval(()=>{if(Date.now()-drT>DRTAKT)drStill()},3e4);
// Der Stand bleibt gemerkt, damit „Meine Geräte“ ihn auch nach dem Schließen und Öffnen zeigt. Nach dem Zeilenumbruch steht das Tempo (Robin, 27.12.2026)
function drZeig(t){drStand=t;const[a,b='']=t.split('\n');for(const e of $$('.drtx'))e.textContent=a;for(const e of $$('.drt2'))e.textContent=b;drWolken()}
// Kleine Wolke am Titelbild (Robin, 28.12.2026): Pfeil = noch nicht ganz im Drive, Ring = lädt gerade hoch, Häkchen = alles dort. b.p enthält nur Bilder, die wirklich im Drive liegen, b.hoch heißt, dass sonst noch etwas fehlt (Video, Titelbild, Unterkunft)
let drHoch='',drVor='';const drMobil=()=>navigator.connection?.type==='cellular'||!!navigator.connection?.saveData;
const WOLKE='<path d="M7 18.500a4.300 4.300 0 0 1-.500-8.570A5.600 5.600 0 0 1 17.300 9.200a4.700 4.700 0 0 1-.300 9.300z"/>',WOLKB={lauf:[I(WOLKE+'<path d="M12 16v-4.800M9.900 13l2.100-2.100 2.100 2.100"/>'),'Lädt gerade zu Google Drive hoch'],fehlt:[I(WOLKE+'<path d="M12 16v-4.800M9.900 13l2.100-2.100 2.100 2.100"/>'),'Noch nicht ganz in Google Drive. Antippen lädt das Album hoch'],da:[I(WOLKE+'<path d="m9.400 13.600 1.900 1.900 3.500-3.700"/>'),'In Google Drive']};
function drWolkeArt(a){if(!a||!drDa()||!DR().an||a.owner||a.kto||a.id.startsWith('s-'))return'';const l=a.photos.filter(drEigen);if(!l.length)return'';if(drHoch===a.id||drVor===a.id)return'lauf';const b=DR().b?.[a.id];return b?.h&&!b.aus&&!b.hoch&&b.p&&l.every(p=>b.p[p.id])?'da':'fehlt'}
function drWolken(){if(typeof S!=='object'||!S)return;for(const e of $$('#grid .wolke')){const k=drWolkeArt(S.albums.find(a=>a.id===e.dataset.w));if(e._k===k)continue;e._k=k;e.hidden=!k;e.className='wolke '+k;if(k==='da')delete e.dataset.act;else e.dataset.act='wolke|'+e.dataset.w;if(k){e.innerHTML=WOLKB[k][0];e.setAttribute('role',k==='fehlt'?'button':'img');e.setAttribute('aria-label',WOLKB[k][1])}}}
// Nach dem Start weiß die App erst nach der ersten Antwort vom Server, ob Drive da ist
setInterval(()=>{if(!document.hidden&&typeof tab!=='undefined'&&tab==='alben'&&!cur)drWolken()},2e3);
// Auf die Wolke getippt (Robin, 28.12.2026): das Album kommt sofort dran, vor allen anderen
Object.assign(PLACT,{async wolke(id){const a=S.albums.find(a=>a.id===id),k=drWolkeArt(a);if(k==='lauf')return toast(drHoch===id&&drStand?drStand.split('\n')[0]:'Kommt gleich dran',()=>gerSheet());if(k!=='fehlt')return;
  if(drMobil()&&!await confirmSheet('Über mobile Daten hochladen?',`Du bist gerade nicht im WLAN. „${a.title}“ kann viel Datenvolumen verbrauchen.`,'Hochladen'))return;
  drVor=id;drWolken();if(drBusy){drNoch=true;return toast('Kommt gleich dran')}toast('Das Album wird hochgeladen');const f=await drLauf(true);if(f){drWolken();toast(f,()=>gerSheet())}}});
// Sofort statt alle fünf Minuten (Robin, 27.12.2026): Wer etwas ins Drive gelegt hat, sagt den anderen eigenen Geräten Bescheid (Ereignis „ich“ mit dr:1), die holen es gleich
function drSag(ende){if(!drGab||!gerN?.gz||!ende&&Date.now()-drSagT<15e3)return;drGab=false;drSagT=Date.now();/* Nicht angekommen: noch einmal, sonst merkt es das andere Gerät erst nach fünf Minuten */gerSchick([],{dr:1}).catch(()=>0).then(r=>{if(r===true)return;drSagF=(r&&(r.status||r.fehler))||'x';drGab=true;clearTimeout(drSagW);drSagW=setTimeout(()=>drSag(1),8e3)})}
let drBaldT=0;function drBald(ms=800){clearTimeout(drBaldT);drBaldT=setTimeout(()=>{if(drBusy){drNoch=true;drFlink()}else drStill()},ms)}
// Was ist hier anders als beim letzten Abgleich? '' = nichts
function drAnders(){const b=NETP().dr.b||{},da=new Set;let s='';for(const[a,tot]of[...sichAlben().map(a=>[a,false]),...S.trash.filter(e=>!e.a.owner).map(e=>[e.a,true])]){da.add(a.id);if(a.owner||a.kto||a.id.startsWith('s-')||tot&&!b[a.id])continue;const h=gerHash([drFing(drTeile(a)),tot]);if(h!==b[a.id]?.h)s+=a.id+h}
  for(const id in b)if(id!=='_rest'&&b[id].h&&!b[id].aus&&!da.has(id))s+='-'+id;const r=drRestL(),h=gerHash(gerFing(r));if(b._rest?.h?h!==b._rest.h:Object.keys(r).length)s+='_'+h;return s}
// Alle 4 Sekunden nachsehen, aber nur, wenn etwas gespeichert wurde. Los geht es, sobald sich zwischen zwei Blicken nichts mehr ändert. Derselbe Stand wird höchstens alle fünf Minuten neu versucht
let drSt0=-1,drSig='',drVers='',drVersT=0;
setInterval(()=>{if(typeof S!=='object'||!S||document.hidden||!S.intro||!NETP()?.dr?.an||!drDa()||LADE.aktiv||LADE.q.length||$('#sheets>.jsch')||STAND===drSt0&&!drSig)return;drSt0=STAND;const s=drAnders();if(s!==drSig){drSig=s;return}if(!s)return;drSig='';if(s===drVers&&Date.now()-drVersT<DRTAKT)return;drVers=s;drVersT=Date.now();if(drBusy){drNoch=true;if(!AUSFALL)drFlink()}else drLauf()},4e3);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-drT>2e4)drBald(1500)});
// Ist Drive auf einem anderen Gerät verbunden worden, gilt das für das ganze Konto
async function drStill(){if(!drDa()||document.hidden||!S.intro)return;const n=NETP();drT=Date.now();if(!n.dr?.an&&!n.dr?.weg&&gerN?.gz&&Date.now()-(n.drF||0)>36e5){n.drF=Date.now();try{await drZugang();n.dr={...n.dr,an:1};save()}catch(e){return}}if(n.dr?.an)drLauf()}

// Verbinden: Die Anmeldung bei Google läuft immer im Browser. Zurück kommt nur ein einmaliger Code, der ohne den Schlüssel auf diesem Gerät (v) nichts nützt
const drB64=u=>btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),drZufall=n=>drB64(crypto.getRandomValues(new Uint8Array(n)));
async function drVerbinden(){const v=drZufall(48),s=drZufall(18)+(window.GlobumHuelle?'.a':'.w');if(drTest())return drFertig('test',v);
  localStorage.setItem('globum.drive',JSON.stringify({v,s,t:Date.now(),id:NETP().id}));const c=drB64(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v))));await keepNow();
  location.href='https://accounts.google.com/o/oauth2/v2/auth?'+new URLSearchParams({client_id:DRIVE_ID,redirect_uri:DRZIEL,response_type:'code',scope:'https://www.googleapis.com/auth/drive.file',access_type:'offline',prompt:'consent',state:s,code_challenge:c,code_challenge_method:'S256'});return window.GlobumHuelle?'Weiter geht es im Browser. Danach kommst du hierher zurück.':''}
async function drFertig(code,v){try{await drRuf({was:'neu',code,v})}catch(e){return e.message}const n=NETP();n.dr={b:n.dr?.b||{},an:1};save();if(tab==='alben')drawGrid();$$('#sheets>.back').forEach(b=>b.gerDraw?.());toast('Google Drive ist verbunden',()=>gerSheet());gerSchick([],{dr:1}).catch(()=>0);drLauf(true);return''}
// Zurück aus dem Browser: x = Teil hinter dem Fragezeichen
async function drZurueck(x){const q=new URLSearchParams(x),m=JSON.parse(localStorage.getItem('globum.drive')||'null');localStorage.removeItem('globum.drive');if(!m||q.get('state')!==m.s||Date.now()-m.t>36e5)return;if(!q.get('code'))return toast('Google Drive wurde nicht verbunden');
  for(let i=0;i<40&&!(supaOn()&&NETP());i++)await new Promise(r=>setTimeout(r,500));if(NETP()?.id!==m.id)return toast('Google Drive wurde nicht verbunden');const f=await drFertig(q.get('code'),m.v);if(f)toast(f,()=>gerSheet())}
// Nach dem Anmelden, sobald kein anderes Fenster offen ist
function drStart2(){let i=0;const t=setInterval(()=>{if(++i>40)clearInterval(t);if(!supaOn()||!S.intro||$('.intro,#splash')||$('#sheets>*')||$('.scr')||NSV<3||!gerN)return;clearInterval(t);drFrage()},1500)}
function drStart(){const x=sessionStorage.getItem('globum.drivezurueck');if(x){sessionStorage.removeItem('globum.drivezurueck');drZurueck(x)}}
async function drTrennen(){try{await drRuf({was:'aus'})}catch(e){if(!e.weg)return e.message}const n=NETP();drTok=null;n.dr={weg:1};save();drWolken();drWegSag();return'Google Drive ist getrennt'}
// Trennen gilt für das ganze Konto (Robin, 28.12.2026): Die anderen eigenen Geräte bekommen Bescheid (dr:2) und fragen dann beim Server nach, statt der Nachricht blind zu glauben
function drWegSag(i=0){gerSchick([],{dr:2}).catch(()=>0).then(r=>{if(r!==true&&i<5&&!NETP()?.dr?.an)setTimeout(()=>drWegSag(i+1),8e3)})}
// Stimmt „verbunden“ noch? Bei Störungen bleibt der Stand, nur eine klare Absage vom Server (drRuf) trennt. Auch umgekehrt: Anderswo neu verbunden gilt hier wieder
async function drPruef(){const n=NETP();if(!drDa()||!n?.dr)return;const war=!!n.dr.an;drTok=null;try{await drZugang();if(n===NETP()&&n.dr&&!n.dr.an){n.dr={b:n.dr.b||{},an:1};save();drBald()}}catch(e){if(e.weg&&n===NETP()){n.dr={b:n.dr?.b||{},weg:1};save();if(war&&!$$('#sheets>.back').some(b=>b.gerDraw))toast('Google Drive ist getrennt',()=>gerSheet())}}drWolken();
  $$('#sheets>.back').forEach(b=>b.gerDraw?.())}
// Konto zurücksetzen: Der Ordner wandert im Drive in den Papierkorb und der Zugang endet
async function drLeer(){if(!drDa()||!DR().an)return;try{const o=await drOrdner();await drMuell(o)}catch(e){}try{await drRuf({was:'aus'})}catch(e){}drTok=null}

// Stand auf einen Blick und der Weg zum Ordner bei Google (Robin, 28.12.2026). „Aktuell“ heißt: hier fehlt nichts im Drive, und nachgesehen wurde vor höchstens 15 Minuten
const drUhr=t=>{const T=x=>new Date(x).toDateString(),u=uhr(t),d=new Date;if(T(t)===T(d))return`Zuletzt aktualisiert heute um ${u} Uhr`;d.setDate(d.getDate()-1);return T(t)===T(d)?`Zuletzt aktualisiert gestern um ${u} Uhr`:`Zuletzt aktualisiert am ${fmt(t,{day:'numeric',month:'long',year:'numeric'})} um ${u} Uhr`},
  drAktuell=()=>{const d=DR();return drBusy?['lauf','Wird gerade aktualisiert']:d.err?['weg','Letzter Versuch hat nicht geklappt']:!d.t?['weg','Noch nicht aktualisiert']:drAnders()||sichAlben().some(a=>/fehlt|lauf/.test(drWolkeArt(a)))?['weg','Noch nicht alles in Google Drive']:Date.now()-d.t>9e5?['alt','Seit einer Weile nicht nachgesehen']:['da','Alles ist aktuell']},
  drStandHTML=()=>{const d=DR(),[k,t]=drAktuell();return`<div class="list drsl"><div class="li drs ${k}" role="status">${k==='da'?IC.ok:WOLKB_}<span>${t}<small class="small">${d.t?drUhr(d.t):'Tippe auf „Jetzt abgleichen“'}</small></span></div><a class="li" href="https://drive.google.com/drive/${/^[\w-]+$/.test(d.o||'')?'folders/'+d.o:'my-drive'}" target="_blank" rel="noopener noreferrer">${IC.box}<span>Speicherort ansehen<small class="small">Öffnet den Ordner „Globum“ in deinem Google Drive</small></span>${IC.next}</a></div>`},WOLKB_=I(WOLKE);
const drHTML=(tx,busy)=>{if(!drDa())return drDa0();const d=DR(),[z1,z2='']=(drBusy&&drStand||tx||d.an&&d.err||'').split('\n');busy=busy||drBusy;return`<div class="f"><span>Deine Alben auf allen Geräten</span>${d.an?`${drStandHTML()}<p class="small">Verbunden mit deinem Google Drive. Neues geht gleich von selbst hoch und auf deine anderen Geräte, solange ${APPN} offen ist, aber nicht über das Mobilfunknetz.</p><p class="small">Die kleine Wolke am Album zeigt es dir: Mit Pfeil fehlt noch etwas, antippen lädt es sofort hoch. Mit Ring lädt es gerade hoch, mit Häkchen ist alles in Google Drive.</p>`:`<p class="small">Mit deinem Google Drive liegen auch deine privaten Alben, Wunschziele und deine Heimatstadt auf jedem deiner Geräte. ${APPN} legt dort einen eigenen Ordner an und sieht keine anderen Dateien. Die Bilder zählen zu deinem Speicherplatz bei Google. Videos aus „Edit“ bleiben auf dem Gerät, auf dem du sie gemacht hast.</p>`}
  <p class="small" role="status"><b class="drtx">${esc(z1)}</b><span class="drt2">${esc(z2)}</span></p>${d.an?`<button class="btn" data-do="drj" ${busy?'disabled':''}>Jetzt abgleichen</button><button class="btn ghost" data-do="drx" ${busy?'disabled':''}>Google Drive trennen</button>`:`<button class="btn" data-do="drv" ${busy?'disabled':''}>Mit Google Drive verbinden</button>`}</div>`},
  drDa0=()=>`<p class="small">Deine privaten Alben und Wunschziele liegen weiter nur auf dem Gerät, auf dem du sie angelegt hast. Mit einer Sicherung nimmst du sie mit.</p>`;
// Einmal nach dem Anmelden anbieten
async function drFrage(){const n=NETP();if(!drDa()||!n||n.dr||n.drFr||NSV<3)return;try{await drZugang();n.dr={b:{},an:1};save();return drLauf()}catch(e){if(!e.weg)return}if($('#sheets>*')||n!==NETP())return;n.drFr=1;save();const s=sheet('Alben auf allen Geräten',`<p>Verbinde dein Google Drive, dann hast du deine Alben auf jedem Gerät, auf dem du dich anmeldest.</p><p class="small">${APPN} legt dort einen eigenen Ordner an und sieht keine anderen Dateien. Du findest das auch später unter Einstellungen → Meine Geräte.</p>`,{async go(){s.close();const f=await drVerbinden();if(f)toast(f)}},'<button class="btn" data-do="go">Mit Google Drive verbinden</button>')}
let drErst=null;const drWart=setInterval(()=>{if(typeof S!=='object'||!S)return;drErst??=!S.intro;if(!S.intro||$('#splash,.intro'))return;clearInterval(drWart);drStart();if(drErst)drStart2()},1200);
