// Jahresrückblick: alle eigenen Reisen eines Jahres mit Zahlen und einem Edit. Er entsteht nur auf dem Gerät.
// jahrAlbum(y) ist ein gedachtes Album (Kennung jahr-2026), es steht nie in S.albums. Was dazu gemerkt wird, liegt in S.jahre[y] = {edit, film, post}
const JAHRMIN=5,JAHRAB=27,JAHRMAX=150;
const jahrVon=p=>D(p.t).getFullYear(),jahrReisen=y=>S.albums.filter(a=>!a.by&&!upc(a)).map(a=>[a,a.photos.filter(p=>!p.by&&url(p)&&jahrVon(p)===y)]).filter(([,l])=>l.length).sort((x,z)=>kt(x[1][0])-kt(z[1][0]));
const jahrZahl=y=>jahrReisen(y).reduce((n,[,l])=>n+l.length,0);
// Ab dem 27. Dezember ist das laufende Jahr reif, frühere immer
const jahrReif=(y,t=new Date)=>(y<t.getFullYear()||y===t.getFullYear()&&t.getMonth()===11&&t.getDate()>=JAHRAB)&&jahrZahl(y)>=JAHRMIN;
const jahrMerk=y=>((S.jahre||={})[y]||={});
function jahrAlbum(y){const r=jahrReisen(y),alle=r.reduce((n,[,l])=>n+l.length,0);edW=S.jahre?.[y]?.edit?.w||{};
  // Sehr viele Bilder: jede Reise bekommt ihren Anteil, kleine mindestens vier
  const ph=r.flatMap(([,l])=>alle>JAHRMAX?edWahl([...l].sort((p,q)=>kt(p)-kt(q)),Math.max(4,Math.round(l.length/alle*JAHRMAX)),0):l).sort((p,q)=>+D(p.t)-+D(q.t)),pl=[];
  for(const[a]of r)for(const o of a.places)if(o.lat!=null&&!pl.some(q=>km(q,o)<30))pl.push(o);
  const gr=[...r].sort((x,z)=>z[1].length-x[1].length)[0]?.[0],c=gr&&cover(gr);
  const b={id:'jahr-'+y,jahr:y,title:'Mein Jahr '+y,from:ph.length?dayKey(ph[0].t):y+'-01-01',to:ph.length?dayKey(ph.at(-1).t):y+'-12-31',photos:ph,places:pl,stays:[],people:[],own:c&&url(c)?c:null,zahlen:jahrZahlen(y),
    // Bilder aus Events gehören zu keiner Station, im Edit steht dort der Ort oder Name des Events
    evo:new Map(r.filter(([a])=>a.ev).flatMap(([a,l])=>l.map(p=>[p.id,a.wo||a.title])))};
  for(const k of['edit','film'])Object.defineProperty(b,k,{get:()=>S.jahre?.[y]?.[k],set(v){const m=jahrMerk(y);if(v)m[k]=v;else delete m[k]}});return b}
function jahrZahlen(y){const r=jahrReisen(y),n=r.reduce((s,[,l])=>s+l.length,0),o=[],ld=new Set;for(const[a]of r)for(const p of a.places){if(p.k)ld.add(p.k);if(!o.some(q=>p.lat!=null&&q.lat!=null?km(q,p)<10:q.n===p.n))o.push(p)}
  const ne=r.filter(([a])=>a.ev).length,nr=r.length-ne;return[...(nr||!ne?[[nr,nr===1?'Reise':'Reisen']]:[]),...(ne?[[ne,ne===1?'Event':'Events']]:[]),...(ld.size?[[ld.size,ld.size===1?'Land':'Länder']]:[]),...(o.length?[[o.length,o.length===1?'Ort':'Orte']]:[]),[n,n===1?'Bild':'Bilder']]}
function jahrSheet(y){y=+y;const r=jahrReisen(y);if(!r.length)return toast(`Für ${y} gibt es noch keine Bilder`);
  const s=sheet('Dein Jahr '+y,'',{auf(id){s.close();openAlbum(id)}});
  const draw=()=>{const r=jahrReisen(y),n=r.reduce((k,[,l])=>k+l.length,0),mo=Array(12).fill(0);for(const[,l]of r)for(const p of l)mo[D(p.t).getMonth()]++;const m=mo.indexOf(Math.max(...mo)),top=[...r].sort((x,z)=>z[1].length-x[1].length)[0],t=s.in.scrollTop;
    s.draw(`<div class="jahrz">${jahrZahlen(y).map(([z,w])=>`<div><b>${z.toLocaleString('de-DE')}</b><small>${w}</small></div>`).join('')}</div>${r.length>1?`<p class="jahrt">Die meisten Bilder hast du im ${new Date(2026,m,15).toLocaleDateString('de-DE',{month:'long'})} gemacht, ${top[1].length} stammen aus „${esc(top[0].title)}“.</p>`:''}<div class="filmw">${filmHTML(jahrAlbum(y))}</div><h3>${r.some(([a])=>a.ev)?'Deine Alben':r.length===1?'Deine Reise':'Deine Reisen'}</h3><div class="jahrk">${r.map(([a,l])=>`<button data-do="auf|${a.id}">${covImg(a,'','loading="lazy"')}<b>${esc(a.title)}</b><small class="small">${cnt(l)}</small></button>`).join('')}</div>`);s.in.scrollTop=t};
  s.el.filmDraw=draw;draw()}
const jahrWeg=()=>{for(const y in S.jahre||{})if(S.jahre[y].film)dropBlobs([S.jahre[y].film])};
// Einmal im Jahr: Eintrag in der Post und Hinweis. Wer erst im Januar wieder hereinschaut, bekommt ihn dann
function jahrMelde(jetzt=new Date){if(!S.intro||$('.intro,#splash'))return;const y=jetzt.getMonth()===0?jetzt.getFullYear()-1:jetzt.getFullYear();
  if(jahrReif(y,jetzt)&&!S.jahre?.[y]?.post){jahrMerk(y).post=Date.now();(X().nx||=[]).push({id:'jahr-'+y,by:'me',k:'jahr',y,t:Date.now()});save();if(tab==='feed')drawFeed();toast(`Dein Jahr ${y} ist da. Zum Rückblick`,()=>jahrSheet(y))}
  jahrPlan(jetzt)}
// Android meldet sich am 27. Dezember um 10 Uhr auch dann, wenn die App zu ist. Dafür braucht es keinen Server
let jahrAlt='';function jahrPlan(jetzt=new Date){const h=klH();if(!h?.jahrMelden)return;const y=jetzt.getFullYear(),wann=+new Date(y,11,JAHRAB,10),an=!HW().aus&&HW().j&&jahrZahl(y)>=JAHRMIN&&!S.jahre?.[y]?.post&&+jetzt<wann,k=an?String(wann):'aus';if(k===jahrAlt)return;jahrAlt=k;an?h.jahrMelden(wann,`Dein Jahr ${y} ist da`,'Schau dir deine Reisen noch einmal an',`jahr|${y}`):h.jahrAus()}
Object.assign(SACT,{jahr:y=>jahrSheet(y)});
// Sobald Ladebildschirm und erster Start vorbei sind, egal wie lange das dauert
const jahrWart=setInterval(()=>{if(typeof S!=='object'||!S?.intro||$('#splash,.intro'))return;clearInterval(jahrWart);jahrMelde();klSpring()},1200);document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(jahrMelde,1500)});
