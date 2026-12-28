// Kleine Tipps zur richtigen Zeit (Robin, 25.12.2026): höchstens einer, nur bei den Alben und nur, wenn dort gerade kein anderer Hinweis steht.
// Jeder Tipp kommt genau einmal, danach drei Tage Ruhe. S.tipp = {da: Kennung, t: zuletzt weggetippt, weg:{Kennung:1}}
const TIPPRUHE=3*DAY,tippAlb=(n,f=()=>true)=>sichAlben().filter(a=>!a.arch&&a.photos.length>=n&&f(a)).sort((a,b)=>D(span(b)?.[0]||0)-D(span(a)?.[0]||0))[0];
const TIPPS=()=>[
  ['edit',()=>tippAlb(8,a=>!a.film),a=>`Make a video from “${esc(a.title)}”`,'With music, in less than a minute',IC.play,a=>openAlbum(a.id,1)],
  ['fav',()=>tippAlb(20,a=>!a.photos.some(p=>p.fav)),()=>'Give your best photos a star','They’ll then be in every video',IC.star,a=>openAlbum(a.id)],
  ['wunsch',()=>!WU().length&&sichAlben().length>1,()=>'Where else would you like to go?','Collect dream destinations on your map',IC.flag,()=>wunschSheet()],
  ['event',()=>new Date().getMonth()===11&&sichAlben().length>0&&!S.albums.some(a=>a.ev),()=>'Christmas fits in here too','Collect celebrations under “Events”',IC.cal,()=>evSetz(1)],
  ['qr',()=>supaOn()&&!X().friends.length&&sichAlben().length>0,()=>'Add friends in seconds','Just show them your code',IC2.qr,()=>qrSheet()],
  ['auto',()=>autoKann()&&!autoAn()&&!(drDa()&&DR().an)&&tippAlb(20),()=>'Never think about backups again','Globum puts new photos into a folder by itself',IC.down,()=>autoSheet()],
  ['crew',()=>X().friends.length&&tippAlb(5,a=>!a.ev&&!a.with?.length),a=>`Were you there together? “${esc(a.title)}”`,'Let friends add their photos',IC.addp,a=>{openAlbum(a.id);crewSheet(a.id)}],
  ['um',()=>Object.entries(X().gr||{}).find(([k,g])=>!g.weg&&!g.c.some(umVon)),()=>'Can’t agree?','Just take a vote in your group',IC.order,([k])=>{chatScreen(k);umNeu(k,()=>chatNeu(k))}],
  ['pdf',()=>tippAlb(20),a=>`“${esc(a.title)}” as a present`,'Turn it into a PDF to print',IC.book2||IC.photo,a=>pdfSheet(a)],
  ['suche',()=>sichAlben().length>=8,()=>'Looking for a particular photo?','The search also finds your captions',IC.eye,()=>$('#q').focus()]];
function tippDran(){if(EINF()||!S.intro)return null;const s=S.tipp||={t:0,weg:{}},l=TIPPS(),geht=x=>{const z=!s.weg[x[0]]&&x[1]();return z?[x,z]:null},da=l.find(x=>x[0]===s.da);
  if(da){const g=geht(da);if(g)return g;delete s.da}if(Date.now()-s.t<TIPPRUHE)return null;for(const x of l){const g=geht(x);if(g){s.da=x[0];save();return g}}return null}
function tippCard(){const g=tippDran();if(!g)return'';const[[k,,t,u,ic],z]=g;return`<div class="sug hkart"><button data-act="tipp|${k}">${ic}<span><b>${t(z)}</b><small>${u}</small></span></button><button class="x" data-act="tippx|${k}" aria-label="Hide tip">${IC.x}</button></div>`}
function tippWeg(k){const s=S.tipp||={t:0,weg:{}};s.weg[k]=1;s.t=Date.now();delete s.da;save()}
Object.assign(PLACT,{tipp(k){const g=tippDran();if(!g||g[0][0]!==k)return;tippWeg(k);g[0][5](g[1]);if(k!=='suche')drawGrid()},tippx(k,b){tippWeg(k);foldAway(b.closest('.hkart'),drawGrid)}});
