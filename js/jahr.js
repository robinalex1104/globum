// Jahresrückblick, die Grundlagen: welche Reisen in ein Jahr gehören, Hinweis in der Post und am Handy. Der Bildschirm selbst (jahrSheet) steht in jahrschau.js. Alles entsteht nur auf dem Gerät.
// jahrAlbum(y) ist ein gedachtes Album (Kennung jahr-2026), es steht nie in S.albums. Was dazu gemerkt wird, liegt in S.jahre[y] = {edit, film, post}
const JAHRMIN=5,JAHRAB=25,JAHRBIS=8,JAHRMAX=240;
const jahrVon=p=>D(p.t).getFullYear(),jahrReisen=y=>S.albums.filter(a=>!a.by&&!upc(a)).map(a=>[a,a.photos.filter(p=>!p.by&&url(p)&&jahrVon(p)===y)]).filter(([,l])=>l.length).sort((x,z)=>kt(x[1][0])-kt(z[1][0]));
const jahrZahl=y=>jahrReisen(y).reduce((n,[,l])=>n+l.length,0);
// Ab dem 25. Dezember ist das laufende Jahr reif, frühere immer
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
// Der Rückblick, der gerade aktuell ist: zwei Wochen lang, vom 25. Dezember bis zum 8. Januar. So lange steht er in der Post ganz oben, auch wenn er schon gelesen ist
function jahrOben(jetzt=new Date){const jan=jetzt.getMonth()===0&&jetzt.getDate()<=JAHRBIS,y=jetzt.getFullYear()-(jan?1:0);return(jan||jetzt.getMonth()===11)&&jahrReif(y,jetzt)?y:0}
// PROBE, beim nächsten Update entfernen (Robin will den Sprung ansehen): 2025 steht in der Post, falls es noch keinen aktuellen Rückblick gibt. Endet von selbst am 9. Januar 2027
const jahrProbe=()=>Date.now()<+new Date(2027,0,9)&&jahrReif(2025)?2025:0;
const jahrObenHTML=y=>`<section class="nobn ${X().read.includes('jahr-'+y)?'':'nw'}"><p><b>Dein Jahr ${y} ist da</b> Bis zum 8. Januar steht dein Rückblick hier ganz oben.</p>${jahrKnopf(y,1)}</section>`;
// Der Sprung vom Knopf in der Post (Robins Wunsch): Alles beginnt zu beben, die Seite zieht einen in den Knopf hinein, Sterne werden zu langen Strichen wie beim Sprung in den Hyperraum, dann wird es langsam dunkel und der Rückblick beginnt
let sprungAn=false;function jahrSprung(y,seite,knopf,fertig){if(sprungAn)return;const auf=()=>{fertig?.();jahrSheet(y)};if(calm.matches||!knopf)return auf();if(!S.heimF&&!jahrHeim())return heimFrage(()=>jahrSprung(y,seite,knopf,fertig));
  sprungAn=true;wachBleib('sprung',true);const DA=3000,r=knopf.getBoundingClientRect(),W=innerWidth,H=innerHeight,x0=r.left+r.width/2,y0=r.top+r.height/2,c=document.createElement('canvas'),q=Math.min(1.5,devicePixelRatio||1);c.className='sprung';c.width=W*q;c.height=H*q;c.setAttribute('aria-hidden','true');document.body.append(c);const g=c.getContext('2d');g.scale(q,q);g.lineCap='round';
  navigator.vibrate?.([20,60,25,50,30,40,40,30,60,20,120]);
  // Beben: erst kaum, dann immer stärker, dazwischen zieht es die Seite kurz zurück und dann hinein
  const n=44,bild=Array.from({length:n+1},(_,i)=>{const u=i/n,st=Math.sin(Math.PI*Math.min(1,u*1.25))*(1+u*8),w=(k,p)=>Math.sin(i*k+p)*st,z=u<.4?1-.05*Math.sin(u/.4*Math.PI/2):.95+((u-.4)/.6)**3*8;return{transform:`translate(${w(2.4,0).toFixed(1)}px,${w(3.1,1).toFixed(1)}px) rotate(${(w(1.9,2)*.13).toFixed(2)}deg) scale(${z.toFixed(3)})`,opacity:u<.62?1:Math.max(0,1-(u-.62)/.3)}});
  const b0=seite.getBoundingClientRect(),alt=seite.style.transformOrigin;seite.style.transformOrigin=`${x0-b0.left}px ${y0-b0.top}px`;const an=[seite.animate(bild,{duration:1650,fill:'forwards'}),knopf.animate([{transform:'scale(1)',filter:'brightness(1)'},{transform:'scale(.94)',filter:'brightness(1.1)',offset:.15},{transform:'scale(1.14)',filter:'brightness(1.7)'}],{duration:1100,fill:'forwards',easing:'ease-in'})];
  const F=['255,255,255','196,214,255','255,222,160','214,170,255'],st=Array.from({length:Math.round(Math.min(340,W*H/1300))},(_,i)=>({a:Math.random()*7,d:.05+Math.random()*1.1,z:.15+Math.random(),f:F[i%7<4?0:i%4]})),t0=performance.now(),R=Math.hypot(W,H)*.6;let t1=t0;
  const mal=t=>{const s=Math.min(DA,t-t0),dt=Math.min(.05,(t-t1)/1000);t1=t;const u=k=>Math.max(0,Math.min(1,k)),v=.05+3.1*u((s-450)/1500)**2.4,lang=.004+.34*u((s-650)/1250)**2,mi=u((s-500)/900),m=mi*mi*(3-2*mi),x=x0+(W/2-x0)*m,yy=y0+(H/2-y0)*m,zu=u((s-1950)/900);
    g.clearRect(0,0,W,H);g.fillStyle=`rgba(5,6,20,${u((s-550)/1000)})`;g.fillRect(0,0,W,H);
    const gl=u((s-300)/1300)*(1-zu);if(gl>0){const k=g.createRadialGradient(x,yy,0,x,yy,R*(.25+.5*gl));k.addColorStop(0,`rgba(190,205,255,${.5*gl})`);k.addColorStop(.25,`rgba(110,90,220,${.28*gl})`);k.addColorStop(1,'rgba(20,20,60,0)');g.fillStyle=k;g.fillRect(0,0,W,H)}
    const he=u((s-200)/500);for(const e of st){e.z-=v*dt;if(e.z<.03){e.z=1.1;e.d=.05+Math.random()*1.1;e.a=Math.random()*7}const p=R*e.d/e.z*.42,p2=R*e.d/(e.z+lang)*.42;if(p2>R*1.4)continue;const cx=Math.cos(e.a),cy=Math.sin(e.a);g.strokeStyle=`rgba(${e.f},${he*Math.min(1,(1.15-e.z)*1.6)})`;g.lineWidth=Math.min(4.5,.7/e.z+.5);g.beginPath();g.moveTo(x+cx*p2,yy+cy*p2);g.lineTo(x+cx*Math.max(p,p2+.6),yy+cy*Math.max(p,p2+.6));g.stroke()}
    if(zu>0){g.fillStyle=`rgba(0,0,0,${zu})`;g.fillRect(0,0,W,H)}
    if(s<DA)return requestAnimationFrame(mal);auf();for(const w of an)w.cancel();seite.style.transformOrigin=alt;sprungAn=false;wachBleib('sprung',false);c.style.opacity=0;setTimeout(()=>c.remove(),420)};requestAnimationFrame(mal)}
// Einmal im Jahr: Eintrag in der Post und Hinweis. Wer erst im Januar wieder hereinschaut, bekommt ihn dann
function jahrMelde(jetzt=new Date){if(!S.intro||$('.intro,#splash'))return;const y=jahrOben(jetzt);
  if(y&&!S.jahre?.[y]?.post){jahrMerk(y).post=Date.now();(X().nx||=[]).push({id:'jahr-'+y,by:'me',k:'jahr',y,t:Date.now()});save();if(tab==='feed')drawFeed();toast(`Dein Jahr ${y} ist da. Zum Rückblick`,()=>jahrSheet(y))}
  jahrPlan(jetzt)}
// Android meldet sich am 25. Dezember um 10 Uhr auch dann, wenn die App zu ist. Dafür braucht es keinen Server
let jahrAlt='';function jahrPlan(jetzt=new Date){const h=klH();if(!h?.jahrMelden)return;const y=jetzt.getFullYear(),wann=+new Date(y,11,JAHRAB,10),an=!HW().aus&&HW().j&&jahrZahl(y)>=JAHRMIN&&!S.jahre?.[y]?.post&&+jetzt<wann,k=an?String(wann):'aus';if(k===jahrAlt)return;jahrAlt=k;an?h.jahrMelden(wann,`Dein Jahr ${y} ist da`,'Schau dir deine Reisen noch einmal an',`jahr|${y}`):h.jahrAus()}
Object.assign(SACT,{jahr:y=>jahrSheet(y)});
// Sobald Ladebildschirm und erster Start vorbei sind, egal wie lange das dauert
const jahrWart=setInterval(()=>{if(typeof S!=='object'||!S?.intro||$('#splash,.intro'))return;clearInterval(jahrWart);jahrMelde();klSpring()},1200);document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(jahrMelde,1500)});
