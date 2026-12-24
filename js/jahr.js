// Jahresrückblick, die Grundlagen: welche Reisen in ein Jahr gehören, Hinweis in der Post und am Handy. Der Bildschirm selbst (jahrSheet) steht in jahrschau.js. Alles entsteht nur auf dem Gerät.
// jahrAlbum(y) ist ein gedachtes Album (Kennung jahr-2026), es steht nie in S.albums. Was dazu gemerkt wird, liegt in S.jahre[y] = {edit, film, post}
const JAHRMIN=5,JAHRAB=27,JAHRMAX=240;
const jahrVon=p=>D(p.t).getFullYear(),jahrReisen=y=>S.albums.filter(a=>!a.by&&!upc(a)).map(a=>[a,a.photos.filter(p=>!p.by&&url(p)&&jahrVon(p)===y)]).filter(([,l])=>l.length).sort((x,z)=>kt(x[1][0])-kt(z[1][0]));
const jahrZahl=y=>jahrReisen(y).reduce((n,[,l])=>n+l.length,0);
// Ab dem 27. Dezember ist das laufende Jahr reif, frühere immer
const jahrReif=(y,t=new Date)=>(y<t.getFullYear()||y===t.getFullYear()&&t.getMonth()===11&&t.getDate()>=JAHRAB)&&jahrZahl(y)>=JAHRMIN;
const jahrMerk=y=>((S.jahre||={})[y]||={});
function jahrAlbum(y){const r=jahrReisen(y),alle=r.reduce((n,[,l])=>n+l.length,0);edW=S.jahre?.[y]?.edit?.w||{};
  // Sehr viele Bilder: jede Reise bekommt ihren Anteil, kleine mindestens vier
  const ph=r.flatMap(([,l])=>alle>JAHRMAX?edWahl([...l].sort((p,q)=>kt(p)-kt(q)),Math.max(4,l.filter(edMuss).length,Math.round(l.length/alle*JAHRMAX)),0):l).sort((p,q)=>+D(p.t)-+D(q.t)),pl=[];
  for(const[a]of r)for(const o of a.places)if(o.lat!=null&&!pl.some(q=>km(q,o)<30))pl.push(o);
  const gr=[...r].sort((x,z)=>z[1].length-x[1].length)[0]?.[0],c=gr&&cover(gr);
  const b={id:'jahr-'+y,jahr:y,title:'Mein Jahr '+y,from:ph.length?dayKey(ph[0].t):y+'-01-01',to:ph.length?dayKey(ph.at(-1).t):y+'-12-31',photos:ph,places:pl,stays:[],people:[],own:c&&url(c)?c:null,zahlen:jahrZahlen(y),
    // Bilder aus Events gehören zu keiner Station, im Edit steht dort der Ort oder Name des Events
    evo:new Map(r.filter(([a])=>a.ev).flatMap(([a,l])=>l.map(p=>[p.id,a.wo||a.title])))};
  for(const k of['edit','film'])Object.defineProperty(b,k,{get:()=>S.jahre?.[y]?.[k],set(v){const m=jahrMerk(y);if(v)m[k]=v;else delete m[k]}});return b}
function jahrZahlen(y){const r=jahrReisen(y),n=r.reduce((s,[,l])=>s+l.length,0),o=[],ld=new Set;for(const[a]of r)for(const p of a.places){if(p.k)ld.add(p.k);if(!o.some(q=>p.lat!=null&&q.lat!=null?km(q,p)<10:q.n===p.n))o.push(p)}
  const ne=r.filter(([a])=>a.ev).length,nr=r.length-ne;return[...(nr||!ne?[[nr,nr===1?'Reise':'Reisen']]:[]),...(ne?[[ne,ne===1?'Event':'Events']]:[]),...(ld.size?[[ld.size,ld.size===1?'Land':'Länder']]:[]),...(o.length?[[o.length,o.length===1?'Ort':'Orte']]:[]),[n,n===1?'Bild':'Bilder']]}
const jahrWeg=()=>{for(const y in S.jahre||{})if(S.jahre[y].film)dropBlobs([S.jahre[y].film])};
// Der Knopf zum Rückblick, bei den Alben und (fu, mit mehr Funkeln) oben in der Post
const FUNKEL=[[9,26,13],[27,74,9],[47,20,10],[63,78,13],[80,24,15],[93,66,10]].map(([x,y,g],i)=>`<i style="left:${x}%;top:${y}%;--g:${g}px;--d:${(i*.37%1.6).toFixed(2)}s" aria-hidden="true"></i>`).join('');
const jahrKnopf=(y,fu)=>`<button class="rueck${fu?' funkel':''}" ${fu?'data-r':'data-act'}="jahr|${y}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="13" r="7.500"/><path d="M3.500 13h15M11 5.500c-5 4.800-5 10.200 0 15M11 5.500c5 4.800 5 10.200 0 15"/><path d="M20 2.500l.7 1.800 1.800.7-1.800.7L20 7.500l-.7-1.800-1.800-.7 1.800-.7z" fill="currentColor" stroke="none"/></svg><b>${y}</b>Rückblick${fu?FUNKEL:''}</button>`;
// Der Rückblick, der gerade aktuell ist: vom 27. Dezember bis Ende Januar. So lange steht er in der Post ganz oben, auch wenn er schon gelesen ist
function jahrOben(jetzt=new Date){const y=jetzt.getMonth()===0?jetzt.getFullYear()-1:jetzt.getFullYear();return jahrReif(y,jetzt)?y:0}
const jahrObenHTML=y=>`<section class="nobn ${X().read.includes('jahr-'+y)?'':'nw'}"><p><b>Dein Jahr ${y} ist da</b> Schau dir deine Reisen noch einmal an.</p>${jahrKnopf(y,1)}</section>`;
// Einmal im Jahr: Eintrag in der Post und Hinweis. Wer erst im Januar wieder hereinschaut, bekommt ihn dann
function jahrMelde(jetzt=new Date){if(!S.intro||$('.intro,#splash'))return;const y=jetzt.getMonth()===0?jetzt.getFullYear()-1:jetzt.getFullYear();
  if(jahrReif(y,jetzt)&&!S.jahre?.[y]?.post){jahrMerk(y).post=Date.now();(X().nx||=[]).push({id:'jahr-'+y,by:'me',k:'jahr',y,t:Date.now()});save();if(tab==='feed')drawFeed();toast(`Dein Jahr ${y} ist da. Zum Rückblick`,()=>jahrSheet(y))}
  jahrPlan(jetzt)}
// Android meldet sich am 27. Dezember um 10 Uhr auch dann, wenn die App zu ist. Dafür braucht es keinen Server
let jahrAlt='';function jahrPlan(jetzt=new Date){const h=klH();if(!h?.jahrMelden)return;const y=jetzt.getFullYear(),wann=+new Date(y,11,JAHRAB,10),an=!HW().aus&&HW().j&&jahrZahl(y)>=JAHRMIN&&!S.jahre?.[y]?.post&&+jetzt<wann,k=an?String(wann):'aus';if(k===jahrAlt)return;jahrAlt=k;an?h.jahrMelden(wann,`Dein Jahr ${y} ist da`,'Schau dir deine Reisen noch einmal an',`jahr|${y}`):h.jahrAus()}
Object.assign(SACT,{jahr:y=>jahrSheet(y)});
// Sobald Ladebildschirm und erster Start vorbei sind, egal wie lange das dauert
const jahrWart=setInterval(()=>{if(typeof S!=='object'||!S?.intro||$('#splash,.intro'))return;clearInterval(jahrWart);jahrMelde();klSpring()},1200);document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(jahrMelde,1500)});
