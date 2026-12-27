// Jahresfilm: Schnittmuster im Takt. Jedes Muster dauert höchstens 4 Schläge, nie kommt zweimal hintereinander dasselbe.
// Idee von Robin (24.12.2026): Name steht fest in der Mitte, dahinter schnelle Bildfolgen; dazu Reihen, 2x3-Feld, Collage, Farbkarten.
// Felder, Collagen und besonders drei Bilder untereinander kommen nur ab und zu (höchstens jedes neunte, Dreier jedes fünfundzwanzigste Muster), Robins Wunsch vom 24.12.2026: wie im TikTok ein Bild nach dem anderen
// zt = Zeitpunkte in Schlägen, zu denen das nächste Bild einschlägt. Bilder laufen auch hier nur vorwärts.
// Die kürzesten Abstände (Viertelschlag) kommen nur zu zweit hintereinander vor, damit nichts flackert; mit „Bewegung reduzieren“ gar nicht
const JFM={
  // Salven sind der Hauptteil: ein Bild nach dem anderen, schirmfüllend. Jeder Einschlag ist ein neues Bild, nie derselbe Moment in einem anderen Ausschnitt (Robin, 26.12.2026)
  serie:{n:8,zt:[0,.5,1,1.5,2,2.5,3,3.5],voll:1},salve:{n:7,zt:[0,.5,1,1.5,2,2.5,2.75],voll:1},salveb:{n:7,zt:[0,.5,.75,1.5,2,2.5,3],voll:1},salvec:{n:7,zt:[0,1,1.5,2,2.5,2.75,3.5],voll:1},
  sechs:{n:6,zt:[0,.5,1,2,2.5,3],voll:1},sechsb:{n:6,zt:[0,1,1.5,2,3,3.5],voll:1},sechsc:{n:6,zt:[0,.5,1,1.5,2,3],voll:1},stufe:{n:5,zt:[0,1,1.5,2,3],voll:1},fuenf:{n:5,zt:[0,.5,1,2,3],voll:1},fuenfb:{n:5,zt:[0,1,2,2.5,3],voll:1},
  schlag:{n:4,zt:[0,1,2,3],voll:1},vier:{n:4,zt:[0,.5,1,2],voll:1},drei:{n:3,zt:[0,1,2],voll:1},dreib:{n:3,zt:[0,.5,2],voll:1},paar:{n:2,zt:[0,2],voll:1},
  salve2:{n:4,zt:[0,.5,1,1.5],kurz:1,voll:1},drei2:{n:3,zt:[0,.5,1],kurz:1,voll:1},schlag2:{n:2,zt:[0,1],kurz:1,voll:1},
  feld:{n:6,zt:[0,.5,1,1.5,2,2.5],raster:1},feld2:{n:6,zt:[0,.25,.5,.75,1,1.25],kurz:1,raster:1},
  // Felder zeigen immer verschiedene Fotos. Ein einzelnes Foto stückweise aufzudecken wollte Robin nicht
  feld4:{n:4,zt:[0,.5,1,2],raster:1},feld42:{n:4,zt:[0,.5,1,1.5],kurz:1,raster:1},
  reihen:{n:3,zt:[0,1,2],raster:1,quer:1},reihen2:{n:3,zt:[0,.5,1],kurz:1,raster:1,quer:1},
  wechsel:{n:6,zt:[0,.5,1,2,2.5,3],raster:1,quer:1},
  mosaik:{n:3,zt:[0,1,2],raster:1,hoch:1},mosaik2:{n:3,zt:[0,.5,1],kurz:1,raster:1,hoch:1},
  collage:{n:5,zt:[0,.5,1,2,2.5],raster:1},
  solo:{n:1,zt:[0],voll:1,film:1},solo2:{n:1,zt:[0],kurz:1,voll:1,film:1}};
// Füllt a0 bis b0 (Schläge) mit Mustern für ein Album
let jfAlt=[];
function jfTeil(a0,b0,l,nr,mix,karte,breit){const o=[],quer=p=>ar(p)>1.05,passt=p=>quer(p)!==!!breit,ruhig=calm.matches,mk=karte&&b0-a0>=12,ende=mk?b0-2:b0;let b=a0,i=0;if(nr<4)jfAlt=[];const alt=jfAlt;
  // Weniger Bilder als Takte: jedes bleibt entsprechend länger stehen, keins kommt zweimal
  const N=l.length,wenig=N<Math.ceil((ende-a0)/4);if(wenig)for(;i<N;i++,nr++){const bis=i===N-1?ende:a0+Math.round((ende-a0)*(i+1)/N/2)*2;if(bis>b)o.push({typ:'bild',a:b,b:bis,p:[l[i]],mu:'solo',zt:[0],nr,tr:i?'cut':'iris'});b=bis}
  while(b<ende-.01){const d=Math.min(4,ende-b),rest=N-i,danach=Math.ceil((ende-b-d)/4-.01),soll=rest/((ende-b)/4),erst=!o.length;let best=null,bp=1e9;
    for(const[k,M]of Object.entries(JFM)){const m=M;if(d<4!==!!m.kurz||erst&&!m.voll||m.n>1&&m.n>rest-danach)continue;const q=l.slice(i,i+m.n);
      const v=q.filter(isVid).length,h=q.filter(passt).length;if(m.quer&&h<q.length-(q.length>3?1:0)||m.hoch&&h>1||m.n>1&&v&&(!m.raster||v>2))continue;if(m.raster&&q.some((p,j)=>!edNeu(p,q.slice(0,j))))continue;if(ruhig&&m.zt.some((z,j)=>j&&z-m.zt[j-1]<1))continue;
      const w=Math.abs(m.n-soll*(d/4))+(x=>x<0?0:[9,5,3.2,2.2,1.4,.9][x]||0)([...alt].reverse().indexOf(k))+(!m.raster?0:alt.length<8||alt.slice(-8).some(x=>JFM[x].raster)?20:-2)+(!m.quer?0:alt.slice(breit?-12:-24).some(x=>JFM[x].quer)?20:0)+(m.voll&&l.length>3&&rest-m.n<3&&rest>3&&ende-b>4?3.2:0)+(m.film&&!v?1.6:0)+(m.film&&v?-2:0)+(k.startsWith('feld')?-.6:0)+(passHash(k+nr+mix+l[0].id)%100)/60;
      if(w<bp){bp=w;best=[k,m,q]}}
    const[k,m,q]=best||[d<4?'solo2':'solo',JFM.solo,[l[Math.min(i,N-1)]]];alt.push(k);i+=m.n;
    o.push({typ:'bild',a:b,b:b+d,p:[...new Set(q)],mu:k,zt:m.zt,nr,tr:erst?'iris':m.voll&&nr%3===0?['whip','hoch','zoom'][nr%9/3]:'cut'});b+=d;nr++}
  if(mk)o.push({typ:'bild',a:ende,b:b0,p:[l.at(-1)],mu:'farbe',wo:karte,nr,tr:'cut'});return o}
// Ein Halt kann mehrere Alben enthalten (Events und Reisen ohne Standort): jedes bekommt seinen eigenen Abschnitt mit Namen
// Farbkarten: bei vielen Reisen nur nach jeder dritten, abwechselnd Tage und Momente oder Land und Tage
let jfKa=0;
function jfReihe(a,a0,b0,ph,nr,mix){if(nr<4)jfKa=0;const st=a.halte?.length||1,je=st>6?3:st>3?2:1,dran=jfKa%je===0,art=Math.floor(jfKa/je)%2;jfKa++;let g=[];for(const p of ph){const n=a.evo.get(p.id)||'',z=g.at(-1);if(z&&z.n===n)z.l.push(p);else g.push({n,l:[p]})}
  const B=b0-a0;if(g.length*4>B)g=[{n:g[0].n,l:ph}];const L=g.map(()=>Math.min(4,B));let frei=B-g.length*4;while(frei>0){const d=Math.min(4,frei);let q=0;for(let j=1;j<g.length;j++)if(g[j].l.length/L[j]>g[q].l.length/L[q])q=j;L[q]+=d;frei-=d}
  const o=[];let b=a0;g.forEach((x,j)=>{const t=Math.round((D(dayKey(x.l.at(-1).t)+'T12:00')-D(dayKey(x.l[0].t)+'T12:00'))/DAY)+1,n=x.l.length;o.push(...jfTeil(b,b+L[j],edWahl(x.l,Math.max(1,Math.floor(L[j]/4*7)),mix),nr+o.length,mix,(ld=>dran&&t>1&&n>3?art&&ld?[ld,t+' Tage']:[t+' Tage',n+' Momente']:null)(CBY[x.l.find(p=>p.k)?.k]?.n),a.quer));b+=L[j]});return o}
// ---- Malen ----
const JFF=[['#ffcf5a','#0b1830'],['#d9583d','#1a0d26'],['#2f9c8c','#07191d'],['#8f7bff','#110b2b'],['#f08a4b','#200d12']],
  JFC=[[[.5,.2,560,400,-.05],[.27,.52,400,500,.07],[.75,.5,400,460,-.06],[.33,.84,480,380,-.04],[.74,.82,400,480,.06]],[[.3,.22,430,520,-.06],[.76,.2,420,440,.07],[.5,.5,600,420,.03],[.26,.82,420,480,.06],[.74,.8,440,460,-.05]]];
function jfMaler({g,W,H,klemm,raus,sanft,ueber,fuell,flaeche,rund,text,voll,quer,GRO}){const GR='#050b18',
  grund=(m,t)=>{fuell(m,0,0,W,H,1.12+.02*t);flaeche(0,0,W,H,'rgba(4,8,20,.74)')},
  // Bilder pulsieren nicht: kein Aufblitzen, kein Einschlagen mit Größensprung, nur harter Schnitt auf den Takt und eine ruhige, gleichmäßige Fahrt (Robin, 24.12.2026: Pulsieren sieht billig aus)
  zelle=(m,x,y,w,h,t,p={})=>{if(t<0)return;const e=raus(t/.36);g.save();g.translate(x+w/2+(p.vx||0)*(1-e),y+h/2+(p.vy||0)*(1-e));if(p.r)g.rotate(p.r);if(p.rand){g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=34;flaeche(-w/2-p.rand,-h/2-p.rand,w+2*p.rand,h+2*p.rand,'#f6f1e6');g.shadowColor='transparent'}g.beginPath();g.rect(-w/2,-h/2,w,h);g.clip();fuell(m,-w/2,-h/2,w,h,1.04+.012*t);g.restore()},
  AUS=[[1,.5,.44],[1.5,.2,.3],[1.5,.8,.62],[1.22,.5,.5]];
  return(s,b,f,d,m,zp)=>{const t=b-s.a,n=m.length,k=s.mu,zt=JFM[k]?.voll?(s.zt||[0]).slice(0,n):s.zt||[0];if(!n||!m[0])return;flaeche(0,0,W,H,GR);const M=i=>m[Math.min(n-1,i)];
    if(k==='farbe'){const i=t<d/2?0:1,u=t-i*d/2,[c1,c2]=JFF[s.nr%5];flaeche(0,0,W,H,i?c2:c1);const z=1+.03*u;g.save();g.translate(W/2,H*.47);g.scale(z,z);text(s.wo[i],0,0,150,{f:GRO,c:i?c1:'#0b1220',glatt:1,max:W-200});g.restore();return}
    if(!k||k==='solo'||k==='solo2')return voll(s,m[0],f,b,zp*(1+.07*f));
    if(k.startsWith('feld')){const vier=k.startsWith('feld4'),za=vier?4:6,sp=W>H&&!vier?3:2,ze=za/sp,l=8,w=(W-(sp-1)*l)/sp,h=(H-(ze-1)*l)/ze,zu=d<4?0:sanft((t-3.05)/.75);grund(m[0],t);
      for(let i=0;i<Math.min(za,n);i++){const x=(i%sp)*(w+l),y=Math.floor(i/sp)*(h+l),u=t-zt[i];if(u>=0)zelle(M(i),x,y,w,h,u)}
      // Zum Schluss wächst das letzte Bild aus dem Feld heraus
      if(zu){const i=n-1,x=(i%sp)*(w+l)*(1-zu),y=Math.floor(i/sp)*(h+l)*(1-zu),ww=w+(W-w)*zu,hh=h+(H-h)*zu;fuell(M(i),x,y,ww,hh,1.04)}return}
    // Im Querformat stehen drei Hochkant-Bilder nebeneinander statt drei breite untereinander
    if(W>H&&/^(reihen|wechsel)/.test(k)){const l=8,w=(W-2*l)/3;if(k!=='wechsel')grund(m[0],t);for(let i=0;i<3;i++){const u=t-zt[i],v=t-zt[i+3],x=i*(w+l),r=(s.nr+i)%2?1:-1;g.save();g.beginPath();g.rect(x,0,w,H);g.clip();if(u>=0)zelle(M(i),x,0,w,H,u,{vy:r*H});else if(k==='wechsel'){fuell(m[0],0,0,W,H,1.1);flaeche(x,0,w,H,'rgba(4,8,20,.74)')}if(k==='wechsel'&&v>=0&&n>i+3)zelle(M(i+3),x,0,w,H,v,{vx:w});g.restore()}return}
    if(W>H&&k.startsWith('mosaik')){const l=8,w1=Math.round(W*.58),w2=W-w1-l,h=(H-l)/2,um=s.nr%2;grund(m[0],t);[[um?w2+l:0,0,w1,H,{}],[um?0:w1+l,0,w2,h,{vy:-h}],[um?0:w1+l,h+l,w2,h,{vy:h}]].forEach((c,i)=>i<n&&zelle(M(i),c[0],c[1],c[2],c[3],t-zt[i],c[4]));return}
    if(k==='reihen'||k==='reihen2'){const l=8,h=(H-2*l)/3;grund(m[0],t);g.save();
      for(let i=0;i<3;i++){const u=t-zt[i];if(u<0)continue;const y=i*(h+l),r=(s.nr+i)%2?1:-1;zelle(M(i),0,y,W,h,u,{vx:r*W})}g.restore();return}
    if(k==='wechsel'){const l=8,h=(H-2*l)/3;for(let i=0;i<3;i++){const u=t-zt[i],v=t-zt[i+3],y=i*(h+l),r=(s.nr+i)%2?1:-1;g.save();g.beginPath();g.rect(0,y,W,h);g.clip();if(u>=0)zelle(M(i),0,y,W,h,u,{vx:r*W});else{fuell(m[0],0,0,W,H,1.1);flaeche(0,y,W,h,'rgba(4,8,20,.74)')}if(v>=0&&n>i+3)zelle(M(i+3),0,y,W,h,v,{vy:h});g.restore()}return}
    if(k==='mosaik'||k==='mosaik2'){const l=8,h1=Math.round(H*.58),h2=H-h1-l,w=(W-l)/2,um=s.nr%2;grund(m[0],t);[[0,um?h2+l:0,W,h1,{}],[0,um?0:h1+l,w,h2,{vx:-w}],[w+l,um?0:h1+l,w,h2,{vx:w}]].forEach((c,i)=>i<n&&zelle(M(i),c[0],c[1],c[2],c[3],t-zt[i],c[4]));return}
    if(k==='collage'){grund(m[0],t);const L=JFC[s.nr%2],z=1+.05*f;g.save();g.translate(W/2,H/2);g.scale(z,z);g.translate(-W/2,-H/2);const pl=n<4?[0,2,3]:n<5?[0,1,2,4]:[0,1,2,3,4];for(let i=0;i<Math.min(5,n);i++){let[x,y,w,h,r]=L[pl[i]];if(W>H)[x,y]=[y,x];if(n<4){w*=1.18;h*=1.18}if(quer(M(i))!==w>h){const u=Math.sqrt(w*h);[w,h]=quer(M(i))?[u*1.2,u*.86]:[u*.88,u*1.16]}zelle(M(i),x*W-w/2,y*H-h/2,w,h,t-zt[i],{r,rand:12})}g.restore();return}
    // Ein Bild füllt den Schirm, das nächste schlägt auf den Takt ein
    let i=0;while(i<zt.length-1&&t>=zt[i+1])i++;const u=t-zt[i],Z=zt.length,bi=j=>Z<=n?Math.min(n-1,j):Math.min(n-1,Math.floor(j*n/Z)),wie=j=>{let r=0;while(j-r-1>=0&&bi(j-r-1)===bi(j))r++;return AUS[r%4]},
      zeig=(j,z)=>{const[a,x,y]=wie(j);fuell(M(bi(j)),0,0,W,H,a*z,x,y)},z=(1.02+.025*u)*zp,e=raus(u/.42);
    if(k==='paar'&&i){zeig(i-1,1.1);g.save();g.beginPath();const x=(W+420)*e;s.nr%2?(g.moveTo(0,0),g.lineTo(x,0),g.lineTo(x-420,H),g.lineTo(0,H)):(g.moveTo(W,0),g.lineTo(W-x+420,0),g.lineTo(W-x,H),g.lineTo(W,H));g.closePath();g.clip();zeig(i,z);g.restore();return}
    if((k==='schlag'||k==='schlag2'||k==='stufe')&&i&&e<1&&(s.nr+i)%2){const[x,y]=[[1,0],[0,1],[-1,0],[0,-1]][(s.nr+i>>1)%4];zeig(i-1,1.05);g.save();g.translate(x*W*(1-e),y*H*(1-e));g.beginPath();g.rect(0,0,W,H);g.clip();zeig(i,1.02*zp);g.restore();return}
    zeig(i,z)}}

// ---- Doppelte Bilder ----
// Im Film kommt jeder Moment nur einmal vor (Robin, 26.12.2026): dasselbe Bild in zwei Alben, Serienaufnahmen und doppelte Videos fallen weg. Es bleibt das Bild mit Text oder Stern, sonst das schärfste.
// Die Alben selbst ändern sich dadurch nicht. Videos werden über ihr Standbild verglichen (vh, vm)
const jfPruef=p=>isVid(p)?p.vh==null:p.h==null;
async function jahrVergleich(l,n,f){const o=l.filter(jfPruef);let i=0;await pool(o,n,async p=>{if(!jfPruef(p))return void i++;if(isVid(p)){try{p.vh=await hashOf({id:p.id},await(await fetch(url(p))).blob())||''}catch(e){p.vh=''}}else await hashOf(p);f?.(.8*++i/o.length)});if(o.length)save();
  // Zweiter, genauer Blick nur auf Bilder, die einem anderen ähneln
  const b=l.filter(p=>!isVid(p)),k=new Set;for(let x=0;x<b.length;x++){if(x%200===199)await new Promise(r=>setTimeout(r));for(let y=0;y<x;y++)if(jfNah(b[x],b[y])){k.add(b[x]);k.add(b[y])}}
  const m=[...k].filter(p=>!JFK.has(p.id));i=0;await pool(m,n,async p=>{if(!JFK.has(p.id))JFK.set(p.id,await jfKlein(p));f?.(.8+.2*++i/m.length)})}
// jfNah: grobe Vorauswahl über den Fingerabdruck. jfKlein: 24 x 24 Farbfelder. jfPasst: Übereinstimmung 0 bis 1, auch leicht verschoben.
// Gemessen an 162 Fotos: gleiches Motiv meistens 0,9 bis 1, verschiedene Bilder höchstens 0,93, meistens unter 0,8
const JFK=new Map,JFN=24;
function jfNah(p,q){if(!p.h||!q.h||!p.mean||!q.mean)return 0;const c=Math.max(...p.mean.map((m,i)=>Math.abs(m-q.mean[i])));if(c>=30)return 0;const dt=Math.abs(+D(p.t)-+D(q.t)),x=hamming(p.h,q.h);return dt<6e5&&x<=90?.9:dt<72e5&&x<=60?.93:x<=40?.95:0}
async function jfKlein(p){try{const b=await bitmapOf(p),c=document.createElement('canvas');c.width=c.height=192;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(b,0,0,192,192);b.close?.();const d=g.getImageData(0,0,192,192).data,o=new Float32Array(JFN*JFN*3);for(let y=0;y<192;y++)for(let x=0;x<192;x++)for(let k=0;k<3;k++)o[((y>>3)*JFN+(x>>3))*3+k]+=d[(y*192+x)*4+k]/64;return o}catch(e){return null}}
function jfPasst(a,b,ab){let best=0;for(let sy=-3;sy<=3;sy++)for(let sx=-3;sx<=3;sx++){const A=[0,0,0],B=[0,0,0],y0=Math.max(0,sy),y1=Math.min(JFN,JFN+sy),x0=Math.max(0,sx),x1=Math.min(JFN,JFN+sx),n=(y1-y0)*(x1-x0);let u=0,v=0,w=0;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)for(let k=0;k<3;k++){const p=a[(y*JFN+x)*3+k],q=b[((y-sy)*JFN+x-sx)*3+k];A[k]+=p;B[k]+=q;u+=p*p;v+=q*q;w+=p*q}for(let k=0;k<3;k++){u-=A[k]*A[k]/n;v-=B[k]*B[k]/n;w-=A[k]*B[k]/n}best=Math.max(best,w/Math.sqrt(Math.max(1,u*v)));if(best>=ab)return best}return best}
const jfGleich=(p,q)=>{const v=isVid(p);if(v!==isVid(q))return false;if(v){if(Math.abs((p.dur||0)-(q.dur||0))>.2)return false;if(p.dur&&Math.abs(+D(p.t)-+D(q.t))<2e3)return true;return!!p.vh&&!!q.vh&&hamming(p.vh,q.vh)<=26}
  const ab=jfNah(p,q);if(!ab)return false;const a=JFK.get(p.id),b=JFK.get(q.id);return a&&b?jfPasst(a,b,ab)>=ab:hamming(p.h,q.h)<=6};
function jahrDoppelt(l){const w=p=>(edW[p.id]?8:0)+(p.fav?4:0)+(p.cap?.3:0)+(p.sharp||0)/20,da=[],weg=new Set;for(const p of [...l].sort((x,y)=>w(y)-w(x)||+D(x.t)-+D(y.t)))da.some(q=>jfGleich(p,q))?weg.add(p.id):da.push(p);return da.length<3?new Set:weg}
const jfNur=({photos,places,evo,halte,from,to,quer})=>({photos,places,evo,halte,from,to,quer});
