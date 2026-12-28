// Jahresrückblick, die Grundlagen: welche Reisen in ein Jahr gehören, Hinweis in der Post und am Handy. Der Bildschirm selbst (jahrSheet) steht in jahrschau.js. Alles entsteht nur auf dem Gerät.
// jahrAlbum(y) ist ein gedachtes Album (Kennung jahr-2026), es steht nie in S.albums. Was dazu gemerkt wird, liegt in S.jahre[y] = {edit, film, post}
const JAHRMIN=5,JAHRAB=25,JAHRBIS=8,JAHRMAX=520;
const jahrVon=p=>D(p.t).getFullYear(),jahrReisen=y=>S.albums.filter(a=>!a.by&&!upc(a)).map(a=>[a,a.photos.filter(p=>!p.by&&url(p)&&jahrVon(p)===y)]).filter(([,l])=>l.length).sort((x,z)=>kt(x[1][0])-kt(z[1][0]));
// „Kirnitzschtal 2026“ → Name und Jahreszahl getrennt, sie steht im Rückblick in einer eigenen Zeile (Team, 27.12.2026)
const jahrTeil=t=>{const m=/^(.*[^\s,\-–|(])[\s,\-–|(]+((?:19|20)\d\d)\)?$/.exec(t||'');return m?[m[1],m[2]]:[t,'']},jahrTitel=t=>{const[n,j]=jahrTeil(t);return esc(n)+(j?`<i class="jsj">${j}</i>`:'')};
const jahrZahl=y=>jahrReisen(y).reduce((n,[,l])=>n+l.length,0);
// Ab dem 25. Dezember ist das laufende Jahr reif, frühere immer
const jahrReif=(y,t=new Date)=>(y<t.getFullYear()||y===t.getFullYear()&&t.getMonth()===11&&t.getDate()>=JAHRAB)&&jahrZahl(y)>=JAHRMIN;
const jahrMerk=y=>((S.jahre||={})[y]||={});
function jahrAlbum(y,ohne){const r=ohne?.size?jahrReisen(y).map(([a,l])=>[a,l.filter(p=>!ohne.has(p.id))]).filter(([,l])=>l.length):jahrReisen(y),alle=r.reduce((n,[,l])=>n+l.length,0);edW=S.jahre?.[y]?.edit?.w||{};
  // Sehr viele Bilder: jede Reise bekommt ihren Anteil, kleine mindestens vier
  const ph=r.flatMap(([,l])=>alle>JAHRMAX?edWahl([...l].sort((p,q)=>kt(p)-kt(q)),Math.max(4,l.filter(edMuss).length,Math.round(l.length/alle*JAHRMAX)),0):l).sort((p,q)=>+D(p.t)-+D(q.t)),pl=[];
  for(const[a]of r)for(const o of a.places)if(o.lat!=null&&!pl.some(q=>km(q,o)<30))pl.push(o);
  const gr=[...r].sort((x,z)=>z[1].length-x[1].length)[0]?.[0],c=gr&&cover(gr);
  const b={id:'jahr-'+y,jahr:y,title:'My year '+y,from:ph.length?dayKey(ph[0].t):y+'-01-01',to:ph.length?dayKey(ph.at(-1).t):y+'-12-31',photos:ph,places:pl,stays:[],people:[],own:c&&url(c)?c:null,zahlen:jahrZahlen(y),
    // Bilder aus Events gehören zu keiner Station, im Edit steht dort der Ort oder Name des Events
    evo:new Map(r.filter(([a])=>a.ev).flatMap(([a,l])=>l.map(p=>[p.id,a.wo||a.title])))};
  for(const k of['edit','film'])Object.defineProperty(b,k,{get:()=>S.jahre?.[y]?.[k],set(v){const m=jahrMerk(y);if(v)m[k]=v;else delete m[k]}});return b}
function jahrZahlen(y){const r=jahrReisen(y),n=r.reduce((s,[,l])=>s+l.length,0),o=[],ld=new Set;for(const[a]of r)for(const p of a.places){if(p.k)ld.add(p.k);if(!o.some(q=>p.lat!=null&&q.lat!=null?km(q,p)<10:q.n===p.n))o.push(p)}
  const ne=r.filter(([a])=>a.ev).length,nr=r.length-ne;return[...(nr||!ne?[[nr,nr===1?'trip':'trips']]:[]),...(ne?[[ne,ne===1?'event':'events']]:[]),...(ld.size?[[ld.size,ld.size===1?'country':'countries']]:[]),...(o.length?[[o.length,o.length===1?'place':'places']]:[]),[n,n===1?'photo':'photos']]}
const jahrWeg=()=>{for(const y in S.jahre||{})if(S.jahre[y].film)dropBlobs([S.jahre[y].film])};
// Der Knopf zum Rückblick, bei den Alben und (fu, mit mehr Funkeln) oben in der Post
const FUNKEL=[[9,26,13],[27,74,9],[47,20,10],[63,78,13],[80,24,15],[93,66,10]].map(([x,y,g],i)=>`<i style="left:${x}%;top:${y}%;--g:${g}px;--d:${(i*.37%1.6).toFixed(2)}s" aria-hidden="true"></i>`).join('');
const jahrKnopf=(y,fu)=>`<button class="rueck${fu?' funkel':y==jahrOben()?'':' alt'}" ${fu?'data-r':'data-act'}="jahr|${y}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="13" r="7.500"/><path d="M3.500 13h15M11 5.500c-5 4.800-5 10.200 0 15M11 5.500c5 4.800 5 10.200 0 15"/><path d="M20 2.500l.7 1.800 1.800.7-1.800.7L20 7.500l-.7-1.800-1.800-.7 1.800-.7z" fill="currentColor" stroke="none"/></svg><b>${y}</b>in review${fu?FUNKEL:''}</button>`;
// Der Rückblick, der gerade aktuell ist: zwei Wochen lang, vom 25. Dezember bis zum 8. Januar. So lange steht er in der Post ganz oben, auch wenn er schon gelesen ist
function jahrOben(jetzt=new Date){const jan=jetzt.getMonth()===0&&jetzt.getDate()<=JAHRBIS,y=jetzt.getFullYear()-(jan?1:0);return(jan||jetzt.getMonth()===11)&&jahrReif(y,jetzt)?y:0}
const jahrObenHTML=y=>`<section class="nobn ${X().read.includes('jahr-'+y)?'':'nw'}"><p><b>Your ${y} is here</b> Until 8 January, your year in review stays at the very top here.</p>${jahrKnopf(y,1)}</section>`;
// Der Sprung vom Knopf in der Post (des Teams Wunsch): Alles bebt, dann bricht der Hyperraum aus dem Knopf heraus und breitet sich nach außen aus, bis nur noch der Knopf darin schwebt. Zum Schluss geht es in den Knopf hinein, es wird schwarz und der Rückblick beginnt
// Nichts wird durchsichtig (Team: sonst scheint der Feed durch). Wo der Hyperraum ist, deckt er ganz, die Post sieht man nur noch um ihn herum. Aufgeräumt wird erst, wenn der Rückblick fertig darunter liegt
let sprungAn=false;function jahrSprung(y,seite,knopf,fertig){if(sprungAn)return;const auf=()=>{fertig?.();jahrSheet(y)};if(calm.matches||!knopf)return auf();if(!S.heimF&&!jahrHeim())return heimFrage(()=>jahrSprung(y,seite,knopf,fertig));
  sprungAn=true;wachBleib('sprung',true);const DA=3300,r=knopf.getBoundingClientRect(),W=innerWidth,H=innerHeight,q=Math.min(1.25,devicePixelRatio||1),x0=r.left+r.width/2,y0=r.top+r.height/2,el=document.createElement('div'),c=document.createElement('canvas'),k=document.createElement('div'),z=document.createElement('i');
  el.className='sprung';el.setAttribute('aria-hidden','true');c.width=W*q;c.height=H*q;k.className='nobn sprk';k.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;k.append(knopf.cloneNode(true));el.append(c,k,z);document.body.append(el);const kn=k.firstChild,g=c.getContext('2d');g.scale(q,q);g.lineCap='round';
  const alt=seite.style.cssText,b0=seite.getBoundingClientRect(),gr=getComputedStyle(seite).backgroundColor;seite.style.transformOrigin=`${x0-b0.left}px ${y0-b0.top}px`;if(!BREIT())seite.style.boxShadow=`0 0 0 90px ${/, 0\)$|transparent/.test(gr)?'var(--bg,#f3ecdf)':gr}`;knopf.style.visibility='hidden';
  navigator.vibrate?.([20,60,25,50,30,40,40,30,60,20,120,300,200]);
  const F=['255,255,255','196,214,255','255,222,160','214,170,255'],st=Array.from({length:Math.round(Math.min(300,W*H/1100))},(_,i)=>({a:Math.random()*7,d:.05+Math.random()*1.1,z:.15+Math.random(),f:F[i%7<4?0:i%4]})),R=Math.hypot(W,H)*.6,u=v=>Math.max(0,Math.min(1,v)),sa=v=>(v=u(v))*v*(3-2*v),weit=Math.hypot(Math.max(x0,W-x0),Math.max(y0,H-y0))+50,feld=(e,f)=>{const d=(1-e)*weit-3-Math.max(0,f),w=Math.max(2,r.width+2*d),h=Math.max(2,r.height+2*d);g.beginPath();g.roundRect?g.roundRect(x0-w/2,y0-h/2,w,h,Math.min(w,h)/2):g.rect(x0-w/2,y0-h/2,w,h)};let t0=0,t1=0;
  const mal=t=>{t0||=t1=t;const s=Math.min(DA,t-t0),dt=Math.min(.05,(t-t1)/1000);t1=t;
    // Beben der Seite, der Knopf bebt gegenläufig mit
    const be=u(s/250)*(1+u(s/1500)*6)*(1-u((s-2100)/250)),wa=(a,p)=>Math.sin(s*a+p)*be;seite.style.transform=`translate(${wa(.063,0)}px,${wa(.081,1)}px) rotate(${wa(.05,2)*.1}deg) scale(${1+.1*u(s/1500)**2})`;
    const m=sa((s-1350)/750),x=x0+(W/2-x0)*m,yy=y0+(H/2-y0)*m,rein=u((s-2250)/850),gross=(1+.14*sa(s/1200)-.24*sa((s-1500)/700))*(1+rein*1.5);
    k.style.transform=`translate(${x-x0+wa(.07,3)*.8}px,${yy-y0+wa(.09,4)*.8}px) scale(${gross})`;k.style.opacity=1-u((s-2330)/260);z.style.opacity=u((s-2800)/400);
    // Hyperraum: deckt ganz, der Fluchtpunkt ist der Knopf
    const v=.25+3.4*u((s-200)/1900)**1.8,lang=.02+.4*u((s-250)/1700)**1.5;g.globalCompositeOperation='source-over';g.fillStyle='#050614';g.fillRect(0,0,W,H);
    const gl=g.createRadialGradient(x,yy,0,x,yy,R);gl.addColorStop(0,'rgba(170,160,255,.6)');gl.addColorStop(.3,'rgba(96,74,210,.32)');gl.addColorStop(1,'rgba(20,20,60,0)');g.fillStyle=gl;g.fillRect(0,0,W,H);
    for(const e of st){e.z-=v*dt;if(e.z<.03){e.z=1.1;e.d=.05+Math.random()*1.1;e.a=Math.random()*7}const p=R*e.d/e.z*.42,p2=R*e.d/(e.z+lang)*.42;if(p2>R*1.8)continue;const cx=Math.cos(e.a),cy=Math.sin(e.a);g.strokeStyle=`rgba(${e.f},${Math.max(0,Math.min(1,(1.15-e.z)*1.6))})`;g.lineWidth=Math.min(4.5,.7/e.z+.5);g.beginPath();g.moveTo(x+cx*p2,yy+cy*p2);g.lineTo(x+cx*Math.max(p,p2+.6),yy+cy*Math.max(p,p2+.6));g.stroke()}
    // Der Knopf öffnet sich zu einem Tor in seinen eigenen Farben, dahinter geht der Flug weiter
    if(rein>0){const pw=r.width*gross+rein**3*2.6*W,ph=r.height*gross+rein**2.2*2.3*H,tor=()=>{const a=x-pw/2,b=yy-ph/2;g.beginPath();g.roundRect?g.roundRect(a,b,pw,ph,Math.min(pw,ph)/2):g.rect(a,b,pw,ph)},D=Math.max(pw,ph)*.62;g.save();tor();g.clip();const f=g.createLinearGradient(x-pw/2,yy-ph/2,x+pw/2,yy+ph/2);f.addColorStop(0,'#142a63');f.addColorStop(.48,'#4a2f86');f.addColorStop(.85,'#b5476b');f.addColorStop(1,'#e0793f');g.fillStyle=f;g.fillRect(0,0,W,H);
      const d=g.createRadialGradient(x,yy,0,x,yy,D);d.addColorStop(0,'rgba(4,3,16,1)');d.addColorStop(.35,'rgba(8,5,28,.85)');d.addColorStop(1,'rgba(8,5,28,.1)');g.fillStyle=d;g.fillRect(0,0,W,H);
      for(const e of st){const a=e.a+1,p=D*e.d/e.z*.5,p2=D*e.d/(e.z+lang*1.3)*.5;if(p2>D*1.4)continue;const cx=Math.cos(a),cy=Math.sin(a);g.strokeStyle=`rgba(${e.f},${Math.max(0,Math.min(1,(1.15-e.z)*1.8))*u(rein*3)})`;g.lineWidth=Math.min(3.5,.6/e.z+.4);g.beginPath();g.moveTo(x+cx*p2,yy+cy*p2);g.lineTo(x+cx*p,yy+cy*p);g.stroke()}g.restore();
      for(const[b,o]of[[22,.12],[11,.25],[3,.95]]){g.strokeStyle=`rgba(255,210,122,${o})`;g.lineWidth=b;tor();g.stroke()}}
    // Der Hyperraum wächst aus dem Knopf heraus, außen herum steht noch die Post
    const n=u((s-300)/1150),e=1-n*n*(1.6-.6*n);if(e>0){g.globalCompositeOperation='destination-out';for(let i=0;i<9;i++){g.fillStyle=`rgba(0,0,0,${i<8?.22:1})`;feld(e,(8-i)*Math.min(5,(1-e)*40));g.rect(0,0,W,H);g.fill('evenodd')}g.globalCompositeOperation='source-over';g.strokeStyle='rgba(190,170,255,.35)';for(const b of[14,7,2.5]){g.lineWidth=b;feld(e,0);g.stroke()}}
    if(s<DA)return requestAnimationFrame(mal);
    auf();setTimeout(()=>{seite.style.cssText=alt;knopf.style.visibility='';sprungAn=false;wachBleib('sprung',false);el.style.opacity=0;setTimeout(()=>el.remove(),420)},600)};requestAnimationFrame(mal)}
// Einmal im Jahr: Eintrag in der Post und Hinweis. Wer erst im Januar wieder hereinschaut, bekommt ihn dann
function jahrMelde(jetzt=new Date){if(!S.intro||$('.intro,#splash'))return;vorMelde(jetzt);const y=jahrOben(jetzt);
  if(y&&!S.jahre?.[y]?.post){jahrMerk(y).post=Date.now();(X().nx||=[]).push({id:'jahr-'+y,by:'me',k:'jahr',y,t:Date.now()});save();if(tab==='feed')drawFeed();if(!$('.jsch'))toast(`Your ${y} is here. See your review`,()=>jahrSheet(y))}
  jahrPlan(jetzt)}
// Android meldet sich am 25. Dezember um 10 Uhr auch dann, wenn die App zu ist. Dafür braucht es keinen Server
let jahrAlt='';function jahrPlan(jetzt=new Date){const h=klH();if(!h?.jahrMelden)return;const y=jetzt.getFullYear(),wann=+new Date(y,11,JAHRAB,10),an=!HW().aus&&HW().j&&jahrZahl(y)>=JAHRMIN&&!S.jahre?.[y]?.post&&+jetzt<wann,k=an?String(wann):'aus';if(k===jahrAlt)return;jahrAlt=k;an?h.jahrMelden(wann,`Your ${y} is here`,'Take another look at your trips',`jahr|${y}`):h.jahrAus()}
Object.assign(SACT,{jahr:y=>jahrSheet(y)});
// Sobald Ladebildschirm und erster Start vorbei sind, egal wie lange das dauert
const jahrWart=setInterval(()=>{if(typeof S!=='object'||!S?.intro||$('#splash,.intro'))return;clearInterval(jahrWart);jahrMelde();klSpring()},1200);document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(jahrMelde,1500)});
