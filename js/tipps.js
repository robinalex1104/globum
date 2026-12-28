// Tipps stehen in der Post in einem eigenen Reiter (Robin, 28.12.2026, vorher einzeln über den Alben). Antippen führt hin.
// S.tipp = {x: weggetippt, g: schon gesehen, sonst Punkt am Reiter}
const tippAlb=(n,f=()=>true)=>sichAlben().filter(a=>!a.arch&&a.photos.length>=n&&f(a)).sort((a,b)=>D(span(b)?.[0]||0)-D(span(a)?.[0]||0))[0];
const TIPPS=()=>[
  ['edit',()=>tippAlb(8,a=>!a.film),a=>`Mach ein Video aus „${esc(a.title)}“`,'Mit Musik, in weniger als einer Minute',IC.play,a=>openAlbum(a.id,1)],
  ['fav',()=>tippAlb(20,a=>!a.photos.some(p=>p.fav)),()=>'Gib deinen besten Bildern einen Stern','Sie kommen dann in jedem Video vor',IC.star,a=>openAlbum(a.id)],
  ['wunsch',()=>!WU().length&&sichAlben().length>1,()=>'Wohin möchtest du noch?','Sammle Wunschziele auf deiner Karte',IC.flag,()=>wunschSheet()],
  ['event',()=>new Date().getMonth()===11&&sichAlben().length>0&&!S.albums.some(a=>a.ev),()=>'Auch Weihnachten passt hier rein','Feste sammelst du unter „Events“',IC.cal,()=>{tippAlben();evSetz(1)}],
  ['qr',()=>supaOn()&&!X().friends.length&&sichAlben().length>0,()=>'Freunde in Sekunden hinzufügen','Zeig ihnen einfach deinen Code',IC2.qr,()=>qrSheet()],
  ['auto',()=>autoKann()&&!autoAn()&&!(drDa()&&DR().an)&&tippAlb(20),()=>'Nie mehr ans Sichern denken','Globum legt neue Bilder von selbst in einen Ordner',IC.down,()=>autoSheet()],
  ['crew',()=>X().friends.length&&tippAlb(5,a=>!a.ev&&!a.with?.length),a=>`Wart ihr zusammen dort? „${esc(a.title)}“`,'Lass Freunde ihre Bilder ergänzen',IC.addp,a=>{openAlbum(a.id);crewSheet(a.id)}],
  ['um',()=>Object.entries(X().gr||{}).find(([k,g])=>!g.weg&&!g.c.some(umVon)),()=>'Könnt ihr euch nicht einigen?','Stimmt in eurer Gruppe einfach ab',IC.order,([k])=>{chatScreen(k);umNeu(k,()=>chatNeu(k))}],
  ['pdf',()=>tippAlb(20),a=>`„${esc(a.title)}“ zum Verschenken`,'Mach daraus ein PDF zum Ausdrucken',IC.book2||IC.photo,a=>pdfSheet(a)],
  ['suche',()=>sichAlben().length>=8,()=>'Du suchst ein bestimmtes Bild?','Die Suche findet auch deine Bildtexte',IC.eye,()=>{tippAlben();$('#q').focus()}]];
// Alle, die gerade passen. Weggetipptes kommt nicht wieder, Erledigtes verschwindet von selbst
const tippL=()=>EINF()||!S.intro?[]:TIPPS().filter(x=>!S.tipp?.x?.[x[0]]).map(x=>[x,x[1]()]).filter(([,z])=>z),tippS=()=>(S.tipp||={},S.tipp.x||={},S.tipp.g||={},S.tipp),
  tippNeu=()=>{for(const e of [$('.frand'),...document.getElementsByClassName('postl')])e?.redraw?.()},tippFrisch=()=>tippL().some(([x])=>!S.tipp?.g?.[x[0]]);
// Erste Schritte (Robin, 28.12.2026): nur für neu registrierte Konten (S.start setzt intro in plus.js), stehen oben in den Tipps (in der einfachen Ansicht ohne Tipps in der Post), am Reiter blinkt ein Ausrufezeichen, bis alle drei erledigt oder übersprungen sind.
// S.start = {1,2,3: erledigt, bleibt so, auch wenn das Album wieder weg ist}. Beispiele zählen nicht
const START=[['Lege los mit deinem ersten Album','Bilder auswählen, Ort und Datum kommen von selbst',()=>sichAlben().length,()=>{tippAlben();createSheet()}],
  ['Füge deine ersten Freunde hinzu','Such sie oder schick ihnen einen Link',()=>X().friends.some(u=>!istBspU(u)),()=>freundeHin()],
  ['Teile deine erste Reise','Deine Freunde sehen sie dann in ihrem Feed',()=>X().posts.some(p=>!istBspA(p.alb||'')),()=>sichAlben().length?newPost():toast('Leg zuerst dein erstes Album an')]];
let startFertig=0; // gerade geschafft: „Alles geschafft“ bleibt stehen, bis man es wegtippt oder die App neu startet
function startOben(){const s=S.start;if(!s)return'';let neu=0;START.forEach(([,,da],i)=>{if(!s[i+1]&&da()){s[i+1]=1;neu=1}});const n=START.filter((_,i)=>s[i+1]).length;if(!s.g)s.g=neu=1;if(neu){if(n===3){delete S.start;startFertig=1}save()}return n}
function startHTML(){const n=startOben(),alle=startFertig===1&&!S.start;if(!S.start&&!alle)return'';const z=alle?3:n;
  return`<section class="estart" aria-label="Deine ersten Schritte"><header><h3>${alle?'Alles geschafft':'Deine ersten Schritte'}</h3>${alle?`<button class="x" data-act="startx|1" aria-label="Schließen">${IC.x}</button>`:'<button class="estx" data-act="startx|1">Überspringen</button>'}</header><div class="estb" role="progressbar" aria-valuemin="0" aria-valuemax="3" aria-valuenow="${z}" aria-label="${z} von 3 erledigt"><span>${[1,2,3].map(i=>`<i class="${i<=z?'on':''}"></i>`).join('')}</span><b>${z} von 3</b></div>${START.map(([t,u],i)=>{const da=alle||S.start[i+1];return`<button class="estz ${da?'da':''}" data-act="startgo|${i}"${da?' disabled':''}><i>${da?IC.ok:i+1}</i><span><b>${t}</b><small>${da?'Erledigt':u}</small></span>${da?'':IC.next}</button>`}).join('')}</section>`}
Object.assign(PLACT,{startgo(i){START[i][3]()},startx(_,b){delete S.start;startFertig=0;save();foldAway(b.closest('.estart'),tippNeu)}});
function tippHTML(){const l=tippL(),s=tippS();if(l.some(([x])=>!s.g[x[0]])){for(const[x]of l)s.g[x[0]]=1;save()}const st=startHTML();
  return`${st}<div class="nl tippl">${l.map(([[k,,t,u,ic],z])=>`<div class="sug hkart"><button data-act="tipp|${k}">${ic}<span><b>${t(z)}</b><small>${u}</small></span></button><button class="x" data-act="tippx|${k}" aria-label="Tipp ausblenden">${IC.x}</button></div>`).join('')||(st?'':'<div class="empty"><h2>Gerade keine Tipps</h2><p>Neue kommen von selbst dazu.</p></div>')}</div>`}
// Was bei den Alben passiert, braucht den Reiter Alben: erst die Post schließen, dann hin
const tippAlben=()=>{for(const e of[...document.getElementsByClassName('postl')])e.closeMe();reiter('alben')};
Object.assign(PLACT,{tipp(k){const g=tippL().find(([x])=>x[0]===k);if(!g)return tippNeu();g[0][5](g[1])},tippx(k,b){tippS().x[k]=1;save();foldAway(b.closest('.hkart'),tippNeu)}});
// Zurück aus dem Album kann ein Tipp erledigt sein
{const zu=closeAlbum;closeAlbum=(...a)=>{const r=zu(...a);tippNeu();return r}}
