// Tipps stehen in der Post in einem eigenen Reiter (Robin, 28.12.2026, vorher einzeln über den Alben). Antippen führt hin.
// S.tipp = {x: weggetippt, g: schon gesehen, sonst Punkt am Reiter}
const tippAlb=(n,f=()=>true)=>sichAlben().filter(a=>!a.arch&&a.photos.length>=n&&f(a)).sort((a,b)=>D(span(b)?.[0]||0)-D(span(a)?.[0]||0))[0];
const TIPPS=()=>[
  ['edit',()=>tippAlb(8,a=>!a.film),a=>`Make a video from “${esc(a.title)}”`,'With music, in less than a minute',IC.play,a=>openAlbum(a.id,1)],
  ['fav',()=>tippAlb(20,a=>!a.photos.some(p=>p.fav)),()=>'Give your best photos a star','They’ll then be in every video',IC.star,a=>openAlbum(a.id)],
  ['wunsch',()=>!WU().length&&sichAlben().length>1,()=>'Where else would you like to go?','Collect dream destinations on your map',IC.flag,()=>wunschSheet()],
  ['event',()=>new Date().getMonth()===11&&sichAlben().length>0&&!S.albums.some(a=>a.ev),()=>'Christmas fits in here too','Collect celebrations under “Events”',IC.cal,()=>{tippAlben();evSetz(1)}],
  ['qr',()=>supaOn()&&!X().friends.length&&sichAlben().length>0,()=>'Add friends in seconds','Just show them your code',IC2.qr,()=>qrSheet()],
  ['auto',()=>autoKann()&&!autoAn()&&!(drDa()&&DR().an)&&tippAlb(20),()=>'Never think about backups again','Globum puts new photos into a folder by itself',IC.down,()=>autoSheet()],
  ['crew',()=>X().friends.length&&tippAlb(5,a=>!a.ev&&!a.with?.length),a=>`Were you there together? “${esc(a.title)}”`,'Let friends add their photos',IC.addp,a=>{openAlbum(a.id);crewSheet(a.id)}],
  ['um',()=>Object.entries(X().gr||{}).find(([k,g])=>!g.weg&&!g.c.some(umVon)),()=>'Can’t agree?','Just take a vote in your group',IC.order,([k])=>{chatScreen(k);umNeu(k,()=>chatNeu(k))}],
  ['pdf',()=>tippAlb(20),a=>`“${esc(a.title)}” as a present`,'Turn it into a PDF to print',IC.book2||IC.photo,a=>pdfSheet(a)],
  ['suche',()=>sichAlben().length>=8,()=>'Looking for a particular photo?','The search also finds your captions',IC.eye,()=>{tippAlben();$('#q').focus()}]];
// Alle, die gerade passen. Weggetipptes kommt nicht wieder, Erledigtes verschwindet von selbst
const tippL=()=>EINF()||!S.intro?[]:TIPPS().filter(x=>!S.tipp?.x?.[x[0]]).map(x=>[x,x[1]()]).filter(([,z])=>z),tippS=()=>(S.tipp||={},S.tipp.x||={},S.tipp.g||={},S.tipp),
  tippNeu=()=>{for(const e of [$('.frand'),...document.getElementsByClassName('postl')])e?.redraw?.()},tippFrisch=()=>tippL().some(([x])=>!S.tipp?.g?.[x[0]]);
function tippHTML(){const l=tippL(),s=tippS();if(l.some(([x])=>!s.g[x[0]])){for(const[x]of l)s.g[x[0]]=1;save()}
  return`<div class="nl tippl">${l.map(([[k,,t,u,ic],z])=>`<div class="sug hkart"><button data-act="tipp|${k}">${ic}<span><b>${t(z)}</b><small>${u}</small></span></button><button class="x" data-act="tippx|${k}" aria-label="Hide tip">${IC.x}</button></div>`).join('')||'<div class="empty"><h2>No tips right now</h2><p>New ones appear by themselves.</p></div>'}</div>`}
// Was bei den Alben passiert, braucht den Reiter Alben: erst die Post schließen, dann hin
const tippAlben=()=>{for(const e of[...document.getElementsByClassName('postl')])e.closeMe();reiter('alben')};
Object.assign(PLACT,{tipp(k){const g=tippL().find(([x])=>x[0]===k);if(!g)return tippNeu();g[0][5](g[1])},tippx(k,b){tippS().x[k]=1;save();foldAway(b.closest('.hkart'),tippNeu)}});
// Zurück aus dem Album kann ein Tipp erledigt sein
{const zu=closeAlbum;closeAlbum=(...a)=>{const r=zu(...a);tippNeu();return r}}
