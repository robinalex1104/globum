// Kleine Tipps zur richtigen Zeit (Robin, 25.12.2026): höchstens einer, nur bei den Alben und nur, wenn dort gerade kein anderer Hinweis steht.
// Jeder Tipp kommt genau einmal, danach drei Tage Ruhe. S.tipp = {da: Kennung, t: zuletzt weggetippt, weg:{Kennung:1}}
const TIPPRUHE=3*DAY,tippAlb=(n,f=()=>true)=>sichAlben().filter(a=>!a.arch&&a.photos.length>=n&&f(a)).sort((a,b)=>D(span(b)?.[0]||0)-D(span(a)?.[0]||0))[0];
const TIPPS=()=>[
  ['edit',()=>tippAlb(8,a=>!a.film),a=>`Mach ein Video aus „${esc(a.title)}“`,'Mit Musik, in weniger als einer Minute',IC.play,a=>openAlbum(a.id,1)],
  ['fav',()=>tippAlb(20,a=>!a.photos.some(p=>p.fav)),()=>'Gib deinen besten Bildern einen Stern','Sie kommen dann in jedem Video vor',IC.star,a=>openAlbum(a.id)],
  ['wunsch',()=>!WU().length&&sichAlben().length>1,()=>'Wohin möchtest du noch?','Sammle Wunschziele auf deiner Karte',IC.flag,()=>wunschSheet()],
  ['event',()=>new Date().getMonth()===11&&sichAlben().length>0&&!S.albums.some(a=>a.ev),()=>'Auch Weihnachten passt hier rein','Feste sammelst du unter „Events“',IC.cal,()=>evSetz(1)],
  ['qr',()=>supaOn()&&!X().friends.length&&sichAlben().length>0,()=>'Freunde in Sekunden hinzufügen','Zeig ihnen einfach deinen Code',IC2.qr,()=>qrSheet()],
  ['auto',()=>autoKann()&&!autoAn()&&!(drDa()&&DR().an)&&tippAlb(20),()=>'Nie mehr ans Sichern denken','Globum legt neue Bilder von selbst in einen Ordner',IC.down,()=>autoSheet()],
  ['crew',()=>X().friends.length&&tippAlb(5,a=>!a.ev&&!a.with?.length),a=>`Wart ihr zusammen dort? „${esc(a.title)}“`,'Lass Freunde ihre Bilder ergänzen',IC.addp,a=>{openAlbum(a.id);crewSheet(a.id)}],
  ['um',()=>Object.entries(X().gr||{}).find(([k,g])=>!g.weg&&!g.c.some(umVon)),()=>'Könnt ihr euch nicht einigen?','Stimmt in eurer Gruppe einfach ab',IC.order,([k])=>{chatScreen(k);umNeu(k,()=>chatNeu(k))}],
  ['pdf',()=>tippAlb(20),a=>`„${esc(a.title)}“ zum Verschenken`,'Mach daraus ein PDF zum Ausdrucken',IC.book2||IC.photo,a=>pdfSheet(a)],
  ['suche',()=>sichAlben().length>=8,()=>'Du suchst ein bestimmtes Bild?','Die Suche findet auch deine Bildtexte',IC.eye,()=>$('#q').focus()]];
function tippDran(){if(EINF()||!S.intro)return null;const s=S.tipp||={t:0,weg:{}},l=TIPPS(),geht=x=>{const z=!s.weg[x[0]]&&x[1]();return z?[x,z]:null},da=l.find(x=>x[0]===s.da);
  if(da){const g=geht(da);if(g)return g;delete s.da}if(Date.now()-s.t<TIPPRUHE)return null;for(const x of l){const g=geht(x);if(g){s.da=x[0];save();return g}}return null}
function tippCard(){const g=tippDran();if(!g)return'';const[[k,,t,u,ic],z]=g;return`<div class="sug hkart"><button data-act="tipp|${k}">${ic}<span><b>${t(z)}</b><small>${u}</small></span></button><button class="x" data-act="tippx|${k}" aria-label="Tipp ausblenden">${IC.x}</button></div>`}
function tippWeg(k){const s=S.tipp||={t:0,weg:{}};s.weg[k]=1;s.t=Date.now();delete s.da;save()}
Object.assign(PLACT,{tipp(k){const g=tippDran();if(!g||g[0][0]!==k)return;tippWeg(k);g[0][5](g[1]);if(k!=='suche')drawGrid()},tippx(k,b){tippWeg(k);foldAway(b.closest('.hkart'),drawGrid)}});
