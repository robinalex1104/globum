// Reise-Edit, Teil 1: Vorlagen, Schnittplan und die Landschaft für die Kamerafahrt.
// Oberste Regel: Bilder und Videos laufen streng in zeitlicher Reihenfolge, nie zurück (edFuellen)
const EDW=720,EDH=1280,EDLEN=[15,30,45,60,75,90,105,120],EDAB=[0,8,16,24,32,40,50,60],edDauer=s=>s<60?s+' s':(s/60|0)+':'+String(s%60).padStart(2,'0');
// Jede Vorlage gibt es in zwei Fassungen: „Reiseroute“ (Kamera fährt die Route ab und taucht an jedem Ort in die Bilder ein) und „Momente“ (Bild auf Bild, Karte nur kurz). tour:1 = beginnt als Reiseroute. art = wie Bilder aussehen, viel = Bilder je Schnitt (kurz, 1 Schlag, ab 2 Schlägen)
// mitte:1 = bei „Momente“ kommt die Karte erst in der Musikpause
// K = Farben der Karte, neig = wie flach die Kamera über die Karte schaut
const EDV={
  vollgas:{n:'Vollgas',i:'Schnelle Schnitte, viel Bass',f:'#ff4f6d',art:'hart',mitte:1,viel:[1,2,4],cut:[1,1,.5,.5,1,2,1,1,2,.5,.5,1],tr:['zoom','whip','glitch','cut','blitz','whip2','spin','cut'],titel:[2,2,1,1,.5,.5,.5,.5],s:{up:1},K:{see:'#10141d',land:'#262d3d',da:'#4a5268',rand:'#5b6379',weg:'#ff4f6d',tx:'#fff',neig:.5}},
  tour:{n:'Nachtflug',i:'Dunkle Karte, leuchtende Lichter',f:'#ff8a3d',tour:1,art:'nacht',viel:[1,1,3],cut:[1,1,2,1,1,2],tr:['zoom','hoch','cut','whip','zoom','whip2'],s:{},K:{see:'#060a17',land:'#121a30',da:'#1d2949',rand:'#3a4b78',weg:'#ff8a3d',tx:'#fff',licht:'#ffdca3',neig:.92,himmel:'#1b2550'}},
  globus:{n:'Weltflug',i:'Globus und Flugzeugfenster',f:'#ffd34d',tour:1,kugel:1,art:'fenster',viel:[1,1,2],cut:[2,1,1,2,2],tr:['fade','zoom','whip','zoomw'],s:{},K:{see:'#0d3f6e',land:'#4c8a58',da:'#9ccf74',rand:'rgba(255,255,255,.4)',weg:'#ffd34d',tx:'#fff',neig:0}},
  roadtrip:{n:'Roadtrip',i:'Landkarte, Polaroids und Gitarre',f:'#ffb93c',tour:1,art:'polaroid',viel:[1,1,3],cut:[2,1,1,2,2,1,1,2],tr:['whip','cut','hoch','zoom','whip2','cut'],s:{hand:1},K:{see:'#a9d3d8',land:'#eadfc4',da:'#fff6dd',rand:'#bfa97c',weg:'#dc4a26',tx:'#3a2a18',hell:1,neig:.6,himmel:'#fbe9c8'}},
  gold:{n:'Goldene Stunde',i:'Ruhig, warm und weich',f:'#ffcf8a',art:'warm',viel:[1,1,1],cut:[2,4,2,4,2,2],tr:['fade','fade','zoomw'],titel:[4,4],s:{serif:1},K:{see:'#2b1a14',land:'#4a3024',da:'#7c5236',rand:'#a87a50',weg:'#ffcf8a',tx:'#fff3df',neig:.35}},
  kino:{n:'Kinotrailer',i:'Breitbild, Kapitel, große Trommeln',f:'#e8d9b5',art:'kino',viel:[1,1,2],cut:[2,2,1,1,2,4,2,1,1],tr:['schwarz','cut','fade','cut','schwarz'],titel:[4,4],kapitel:1,s:{kino:1},K:{see:'#050607',land:'#14181b',da:'#2b3135',rand:'#4c5459',weg:'#e8d9b5',tx:'#f3ead6',neig:.75,himmel:'#22282c'}},
  retro:{n:'Neon 85',i:'Videokassette und Synthesizer',f:'#ff3fb4',tour:1,art:'vhs',viel:[1,1,3],cut:[1,1,2,1,1,1,1],tr:['glitch','whip','glitch','cut','zoom'],s:{neon:1},K:{see:'#14062f',land:'#1f0b48',da:'#3a1480',rand:'#ff3fb4',weg:'#28f0ff',tx:'#fff',gitter:'rgba(40,240,255,.28)',neig:1.02,himmel:'#4a0f6b'}},
  collage:{n:'Bastelalbum',i:'Fotos fallen auf den Tisch',f:'#7cc4a0',art:'tisch',viel:[1,1,2],cut:[1,1,2,1,1,1,1,2],tr:['cut'],titel:[2,2,2,2],s:{hand:1},K:{see:'#d8c6a4',land:'#f4ead2',da:'#fffaf0',rand:'#a58d63',weg:'#d9534f',tx:'#3a2f22',hell:1,neig:.2}},
  pop:{n:'Pop-Art',i:'Comicfelder, Punkte, Funk',f:'#ffe14d',art:'comic',mitte:1,viel:[1,1,4],cut:[1,1,2,1,1,2,.5,.5,1],tr:['cut','whip','cut','spin','hoch'],titel:[2,2,1,1,1,1],s:{comic:1},K:{see:'#39c5f3',land:'#fff',da:'#ffe14d',rand:'#141414',weg:'#ff3b5c',tx:'#141414',hell:1,dick:5,neig:.4}},
  sommer:{n:'Sommerhit',i:'Bunte Formen und Marimba',f:'#ff7f5c',art:'form',viel:[1,1,4],cut:[2,1,1,2,2,1,1,2],tr:['farb','cut','balken','hoch','farb'],titel:[2,2,2,2],s:{},K:{see:'#49c6c0',land:'#ffd9a8',da:'#fff1d6',rand:'#ff9d76',weg:'#ff4f7b',tx:'#23424a',hell:1,neig:.45}}};
// Der Film im Jahresrückblick (jahrschau.js) hat eine eigene, unsichtbare Vorlage: Weltkugel, bei jeder Reise ein Zoom. enumerable fehlt, damit sie nicht in der Auswahl steht
Object.defineProperty(EDV,'jahr',{value:{...EDV.tour,n:'Jahresfilm',art:'jahr',tour:1,kugel:1,s:{},f:'#ffcf5a',viel:[1,2,3],cut:[2,1,1,2,1,1,2,2],tr:['zoom','whip','fade','zoomw','whip2','zoom'],K:{see:'#050d1d',land:'#16293b',da:'#8a6a22',rand:'rgba(255,255,255,.2)',weg:'#ffcf5a',tx:'#fff',licht:'#ffdf9e',neig:0}}});
// Welche Längen sinnvoll sind, hängt von der Bilderzahl ab (EDAB = so viele Bilder braucht es mindestens): mit 5 Bildern keine Minute, ab 60 Bildern bis 2 Minuten
// Viele Stationen erlauben mehr, damit jede drankommt (gerechnet mit dem langsamsten Stück)
// Tempo: 0 langsam, 1 normal, 2 schnell. Ruhigere Fassungen zeigen weniger Bilder, dafür jedes länger
const EDTEMPO=['Langsam','Normal','Schnell'],edTempo=e=>e?.tp??1;
// Länge eines Schnitts in Schlägen. tb = Sekunden je Schlag, die Grenzen gelten in Sekunden, damit jedes Stück gleich ruhig wirkt
const edSchnitt=(c,tp,tb)=>{if(tp>1)return c;const s=Math.max(tp?.95:1.8,Math.min(tp?2.8:4.2,c*tb*(tp?1.7:2.8))),l=[1,2,4,6,8];return Math.max(c,l.reduce((x,y)=>Math.abs(Math.log(y*tb/s))<Math.abs(Math.log(x*tb/s))?y:x))};
const edLaengen=(a,tp=2)=>{const l=edZeit(a),n=l.length/[.4,.7,1][tp],st=new Set(edStopps(a,l).map(s=>s.o)).size;return EDLEN.filter((s,i)=>n>=EDAB[i]||st>edPlatz(edPlan('kino',EDLEN[i-1]),tp?4:8))};
// Vorschlag: so lang, dass möglichst alle Bilder und bei der Reiseroute alle Stationen hineinpassen
function edVorschlag(a,k,tour,tp=2){const l=edZeit(a),e=edLaengen(a,tp),st=tour?new Set(edStopps(a,l).map(s=>s.o)).size:0;return e.find(s=>s*[.4,.75,1.1][tp]>=l.length&&(st<2||edPlatz(edPlan(k,s))>=st))||e.at(-1)}
const edPlatz=(p,e=8)=>p.teile.filter(t=>t.n.startsWith('hoch')).reduce((n,t,i)=>n+Math.max(1,Math.floor((t.b-t.a+(i||p.teile[0].b<8?0:p.teile[1].b-p.teile[1].a)+e/2)/e)),0);
// Über 45 s wachsen die beiden Höhepunkte. musik sagt, welche Takte des 45-s-Stücks dafür gespielt werden (edTon).
// Zurückgesprungen wird nur von Höhepunkt zu Höhepunkt und nur um ganze 8 Schläge (möglichst 16): dann sind Akkord, Melodie und Rhythmus auf beiden Seiten gleich und man hört keine Naht.
// Ein einzelner 8er zuerst, danach große Sprünge, so kommt die ruhige Stelle mit ihrem echten Übergang öfter vor
function edPlan(k,sek){if(sek>45&&k!=='jahr'){const v=edPlan(k,45),T=n=>v.teile.find(t=>t.n===n),mehr=Math.max(8,Math.round((sek/(60/KLANG[k].bpm)-v.ende)/8)*8),e1=Math.round(mehr/16)*8,h=T('hoch'),h2=T('hoch2'),
    drin=x=>x>=h.a+4&&x<=h.b-4||x>=h2.a+4&&x<=h2.b-4,
    weg=(b,bis,e)=>{if(!e)return bis>b?[[b,bis]]:null;for(const d of[e%16,...[4,3,2,1].map(n=>n*16),8])if(d>0&&d<=e)for(let z=h2.b-4;z>b;z-=4)if(drin(z)&&drin(z-d)){const r=weg(z-d,bis,e-d);if(r)return[[b,z],...r]}return null},
    m1=weg(h.a,h.b,e1)||[[h.a,h.b]],m2=weg(h2.a,h2.b,mehr-e1)||[[h2.a,h2.b]],lang=m=>m.reduce((n,[x,y])=>n+y-x,0),t=[],musik=[];let b=0;
    for(const x of v.teile){const m=x.n==='hoch'?m1:x.n==='hoch2'?m2:[[x.a,x.b]],l=lang(m);t.push({n:x.n,a:b,b:b+l});b+=l;musik.push(...m)}return{teile:t,ende:b,musik}}
  const N=Math.max(24,Math.round(sek/(60/KLANG[k].bpm)/4)*4),lang=N>=44,karte=N>=28?8:4,auf=N>=28?8:4,pause=lang?8:0,s=4;const rest=N-karte-auf-pause-s,h1=lang?k==='jahr'?Math.round(rest*.45/8)*8:Math.round(rest*.55/4)*4:rest,t=[];let b=0;for(const[n,l]of[['karte',karte],['auf',auf],['hoch',h1],['pause',pause],['hoch2',rest-h1],['schluss',s]])if(l){t.push({n,a:b,b:b+l});b+=l}return{teile:t,ende:b}}
// Bilder aussuchen: gleichmäßig über die Reise verteilt, aus jeder Gruppe das schärfste. mix sorgt für Abwechslung bei „Neu mischen“
// Favoriten sind immer dabei, die übrigen Plätze füllen die anderen
// Bilder mit eigenen Worten (a.edit.w = {Bild: Text}) müssen wie Favoriten vorkommen, stehen allein und so lange, dass man sie lesen kann
let edW={};const edMuss=p=>p.fav||!!edW[p.id],edLang=p=>isVid(p)||!!edW[p.id];
function edWahl(l,n,mix){if(l.length<=n)return[...l];const fv=l.filter(edMuss);if(fv.length){if(fv.length>=n)return Array.from({length:n},(_,i)=>fv[Math.floor(i*fv.length/n)]);const s=new Set([...fv,...edWahl(l.filter(p=>!edMuss(p)),n-fv.length,mix)]);return l.filter(p=>s.has(p))}const o=[];for(let i=0;i<n;i++){const g=l.slice(Math.floor(i*l.length/n),Math.max(Math.floor(i*l.length/n)+1,Math.floor((i+1)*l.length/n))),s=g.map(p=>[(p.sharp||5)/10+(p.cap?.4:0)+(isVid(p)?.7:0)+((passHash(p.id+mix)%100)/100)*(mix?1.4:.2),p]).sort((x,y)=>y[0]-x[0]);o.push(s[0][1])}return o}
const edZeit=a=>sehB(a).filter(p=>url(p)).sort((x,y)=>kt(x)-kt(y)||+D(x.t)-+D(y.t));
// Fast gleiche Aufnahmen (gleiche Farben, ähnlicher Fingerabdruck aus media.js, kurz hintereinander) stehen nie zusammen in einem Schnitt
const edGleich=(a,b)=>{const dt=Math.abs(+D(a.t)-+D(b.t));if(!a.h||!b.h||!a.mean||!b.mean)return dt<45e3;const c=Math.max(...a.mean.map((v,i)=>Math.abs(v-b.mean[i]))),h=hamming(a.h,b.h);return dt<72e5?h<=100&&c<25:h<=70&&c<15},edNeu=(p,l)=>!l.some(q=>q!==p&&edGleich(p,q));
// Verteilt Bilder auf Schnitte, immer vorwärts. Zu wenige Bilder: dasselbe Bild bleibt etwas länger und zeigt einen anderen Ausschnitt (det)
function edFuellen(sl,l,frei){const n=l.length,m=sl.length;if(!n||!m)return;if(n<m){let v=-1,w=0;sl.forEach((s,j)=>{const i=Math.floor(j*n/m);w=i===v?w+1:0;v=i;s.p=[l[i]];s.det=w});return}
  let i=0;const rest=sl.map(s=>s.want||1),quer=p=>ar(p)>1.05;for(let j=m-2;j>=0;j--)rest[j]+=rest[j+1];
  sl.forEach((s,j)=>{i=Math.max(i,n-rest[j]);const max=1+Math.min((s.want||1)-1,Math.max(0,n-i-1-(m-j-1))),q=l.slice(i,i+max);for(let x=1;x<q.length;x++)if(edW[q[x].id]||edW[q[0].id]||!edNeu(q[x],q.slice(0,x))){q.length=x;break}let z=1;if(max>1){if(frei)z=q.length;else{while(z<q.length&&quer(q[z])===quer(q[0]))z++;z=quer(q[0])?Math.min(3,z):z>=4?4:1}}s.p=q.slice(0,z);i+=z})}
// Videos brauchen Zeit: steht eins in einem kurzen Schnitt, tauscht es die Länge mit einem Nachbarn oder bekommt den nächsten Schnitt dazu (die Reihenfolge bleibt)
function edVideoZeit(sz,tb,tp=2){for(let i=0;i<sz.length;i++){const s=sz[i],l=s.b-s.a;if(s.typ!=='bild'||l>=2||!s.p.some(edLang))continue;for(const j of[i+1,i-1]){const n=sz[j];if(!n||n.typ!=='bild'||n.p.some(edLang)||n.b-n.a<=l||n.b-n.a<1||n.p.length>1||n.typ!==s.typ||n.erst||s.erst)continue;const[x,y]=j>i?[s,n]:[n,s],d=y.b-y.a;x.b=x.a+d;y.a=x.b;break}}
  // Danach bekommt jedes Video so viel Zeit, dass man wirklich etwas davon sieht (edZiel), lange Videos mehr. Dafür entfallen nachfolgende Bilder, aber höchstens ein Drittel
  let weg=Math.floor(sz.filter(s=>s.typ==='bild').length*.34);
  for(let i=0;i<sz.length;i++){const s=sz[i];if(s.typ!=='bild'||!s.p?.some(edLang))continue;const eins=s.p.length===1,z=eins?edZiel(s.p[0],tp):[3.4,2.8,2][tp],mind=eins?Math.min(z,[2.8,2.2,1.7][tp]):Math.min(z,2);
    while((s.b-s.a)*tb<z-.15){const n=sz[i+1];if(!n||n.typ!=='bild'||n.ort||n.erst||n.p?.some(p=>edMuss(p)&&!s.p.includes(p)))break;const neu=n.p.filter(p=>!s.p.includes(p));if(neu.length){if(weg<=0||neu.length>1||(s.b-s.a)*tb>=mind&&(neu.some(edLang)||(n.b-s.a)*tb>z+.6))break;weg--}s.b=n.b;sz.splice(i+1,1)}}
  // Kommt ein Video trotzdem zu kurz, gibt der längere Nachbar Schläge ab
  const lg=s=>s.b-s.a,brauch=s=>Math.ceil(Math.max(1,(s.p.length>1?[2.8,2.2,1.7][tp]:s.p.some(edLang)?Math.min(edZiel(s.p[0],tp),[2.8,2.2,1.7][tp]):[1.6,1,.5][tp])/tb-.2));
  for(let i=0;i<sz.length;i++){const s=sz[i];if(s.typ!=='bild'||!s.p?.some(edLang))continue;for(let z=0;z<4&&lg(s)<brauch(s);z++){const g=[i-1,i+1].map(j=>[j,sz[j]]).filter(([,n])=>n?.typ==='bild'&&n.p?.length&&lg(n)-1>=brauch(n)).sort((x,y)=>lg(y[1])-lg(x[1]))[0];if(!g)break;if(g[0]<i){g[1].b--;s.a--}else{g[1].a++;s.b++}}
    // Text muss man lesen können: notfalls weicht das Bild davor oder danach
    if(edW[s.p[0].id]&&lg(s)*tb<1.55){const v=sz[i-1],n=sz[i+1],geht=x=>x?.typ==='bild'&&!x.erst&&!x.ort&&!x.p?.some(edMuss);if(geht(n)){s.b=n.b;sz.splice(i+1,1)}else if(geht(v)&&!s.erst&&!s.ort){s.a=v.a;sz.splice(--i,1)}}}}
// Wie lange ein Video zu sehen sein soll: kurze ganz, lange länger
const edZiel=(p,tp)=>{if(!isVid(p))return[3.4,2.7,2.2][tp];const d=p.dur||5,g=[4.6,3.4,2.4][tp];return Math.min(d,g+Math.min(3,d*.1))};
// Wo in einem Bild etwas los ist: Kanten, Farben, die sich vom Rand abheben, und Hauttöne. x, y = Mitte des Motivs (0 bis 1), eng = wie viel davon in einen Hochkant-Ausschnitt passt.
// Die Fläche ist absichtlich 200 x 200 (siehe edstile.js: winzige Flächen machen Android langsam)
let edBC=null;function edBlick(q){try{const N=64;if(!edBC){const c=document.createElement('canvas');c.width=c.height=200;edBC=c.getContext('2d',{willReadFrequently:true})}const x=edBC;x.imageSmoothingQuality='high';x.drawImage(q,0,0,N,N);const d=x.getImageData(0,0,N,N).data,m=[0,0,0];let nr=0;
    for(let y=0;y<N;y++)for(let i=0;i<N;i++)if(y<5||i<4||i>N-5){const k=(y*N+i)*4;m[0]+=d[k];m[1]+=d[k+1];m[2]+=d[k+2];nr++}for(let i=0;i<3;i++)m[i]/=nr;
    const L=k=>d[k]*.3+d[k+1]*.59+d[k+2]*.11,ka=new Float32Array(N*N),fa=new Float32Array(N*N);let sk=0,sf=0;for(let y=1;y<N-1;y++)for(let i=1;i<N-1;i++){const k=(y*N+i)*4,o=y*N+i;ka[o]=Math.abs(L(k+4)-L(k-4))+Math.abs(L(k+4*N)-L(k-4*N));fa[o]=Math.abs(d[k]-m[0])+Math.abs(d[k+1]-m[1])+Math.abs(d[k+2]-m[2]);sk+=ka[o];sf+=fa[o]}
    if(sk/(N*N)<1.2)return null;sk/=N*N;sf=sf/(N*N)||1;const w=new Float32Array(N*N);let mi=0;for(let y=1;y<N-1;y++)for(let i=1;i<N-1;i++){const o=y*N+i,k=o*4,r=d[k],gr=d[k+1],b=d[k+2],haut=r>95&&gr>45&&b>25&&r>gr&&gr>b&&r-gr>14&&r-gr<85&&r-b>30&&r-b<140,rot=r>130&&r>gr*1.7&&r>b*1.6;
      w[o]=(.6*Math.min(3,ka[o]/sk)+.7*Math.min(3,fa[o]/sf)+(haut?1.3:0)+(rot?.8:0))*Math.exp(-(((i/N-.5)**2)*2.6+((y/N-.5)**2)*1.8));mi+=w[o]}mi/=N*N;
    let ges=0;for(let o=0;o<w.length;o++){w[o]=Math.max(0,w[o]-mi*1.15);ges+=w[o]}if(!ges)return null;
    // Bestes Fenster erst waagerecht, dann senkrecht innerhalb davon
    const best=(p,n)=>{let s=0,b=-1,bi=0;for(let i=0;i<p.length;i++){s+=p[i]-(i>=n?p[i-n]:0);if(i>=n-1){const v=s*(1-.12*Math.abs((i-n/2+.5)/p.length-.5));if(v>b){b=v;bi=i-n+1}}}let z=0,g=0;for(let i=bi;i<bi+n;i++){z+=p[i]*(i+.5);g+=p[i]}return[(z/(g||1))/p.length,g,bi]},
      sp=new Float32Array(N);for(let y=0;y<N;y++)for(let i=0;i<N;i++)sp[i]+=w[y*N+i];const[fx,g,ab]=best(sp,26),ze=new Float32Array(N);for(let y=0;y<N;y++)for(let i=ab;i<ab+26;i++)ze[y]+=w[y*N+i];const[fy]=best(ze,34);return{x:fx,y:fy,eng:g/ges}}catch(e){return null}}
// Was von einem Video zu sehen ist. T = Sekunden im Edit, D = Länge des Videos: passt es (notfalls bis 1,3-mal schneller), läuft es ganz.
// Sonst springt es im Takt durch die ganze Länge: n Stücke zu je L Sekunden, st = Anfänge, gleichmäßig verteilt. Das Ende bleibt weg, dort senkt man meist schon das Handy
function edFilm(D,T,tb,tp,spr=true){if(D<=T*1.3+.2)return{D,n:1,L:1e9,st:[0],r:D>T?D/T:1,ganz:1};const mi=[1.5,1.05,.75][tp]*(D>12?.85:1),L=[1,2,4,8].map(x=>x*tb).find(x=>x>=mi)||T,n=spr?Math.max(1,Math.min(Math.floor(T/L+.05),Math.floor(D/L))):1;
  if(n<2)return{D,n:1,L:1e9,st:[Math.min(D*.3,D-T-.1)],r:1};const letzt=T-(n-1)*L,a=Math.min(.4,D*.04),e=Math.max(a,D-letzt-Math.max(.25,Math.min(1.6,D*.09)));return{D,n,L,st:Array.from({length:n},(_,i)=>a+(e-a)*i/(n-1)),r:1}}
// Favoriten müssen vorkommen: Fehlt einer noch, weicht das nächstgelegene andere Bild. Dazwischen rückt alles um einen Platz, die zeitliche Reihenfolge bleibt
// gross (Jahresfilm): Am Rand der Fahrt zu stehen zählt nicht, jeder Favorit braucht einen eigenen Schnitt
function edFavSicher(sz,l,gross){const f=l.filter(edMuss);if(!f.length)return;const E=[];let g=0;for(const s of sz){if(s.erst||s.typ==='fahrt')g++;if(gross&&(s.typ!=='bild'||s.mu==='farbe'))continue;if(s.p&&s.typ!=='zahl'||s.typ==='zahl'&&s.want)s.p?.forEach((p,i)=>E.push({s,i,p,g}))}if(!E.length)return;const quer=p=>ar(p)>1.05;let neu=false;
  for(const x of f){if(E.some(e=>e.p===x))continue;const z=new Map;E.forEach(e=>z.set(e.p,(z.get(e.p)||0)+1));let pos=E.findIndex(e=>kt(e.p)>kt(x)),b=-1,bk=1e9;if(pos<0)pos=E.length;const gr=[E[pos-1]?.g,E[pos]?.g];
    E.forEach((e,j)=>{if(edMuss(e.p)&&z.get(e.p)<2)return;const k=(j<pos?pos-1-j:j-pos)+(gr.includes(e.g)?0:6)+(quer(e.p)===quer(x)?0:1.5);if(k<bk){bk=k;b=j}});if(b<0)break;neu=true;
    if(b<pos){for(let j=b;j<pos-1;j++)E[j].p=E[j+1].p;E[pos-1].p=x}else{for(let j=b;j>pos;j--)E[j].p=E[j-1].p;E[pos].p=x}}
  if(!neu)return;for(const e of E)e.s.p[e.i]=e.p;let v=null,d=0;for(const s of sz){if(s.typ==='zahl'&&!s.want&&s.p&&v)s.p=[v];if(!s.p?.length)continue;s.p=[...new Set(s.p)];if(s.typ==='bild'){d=s.p.length===1&&s.p[0]===v?d+1:0;s.det=d}v=s.p.at(-1);if(s.dat!=null)s.dat=s.p[0].t}}
// Wie viele Favoriten nicht hineinpassen (mehr Favoriten als Plätze)
const edFavFehlt=(a,sz)=>{const da=new Set(sz.flatMap(s=>s.p||[]));return edZeit(a).filter(p=>edMuss(p)&&!da.has(p)).length};
// Querformate füllen kein Hochkant-Video. Statt sie einzeln zu beschneiden, rücken benachbarte Schnitte zusammen: zwei Bilder (eins davon quer) oder drei Querformate übereinander, nacheinander eingeblendet. Reihenfolge und Dauer bleiben
function edStapel(sz,tb,tp,ruhig){const quer=p=>ar(p)>1.05,lang=[6,4.6,2.6][tp]*(ruhig?1.45:1);for(let i=0;i<sz.length;i++){const s=sz[i];if(s.typ!=='bild'||s.p?.length!==1||edW[s.p[0].id])continue;let u=[...s.p],gut=0,ziel=u;for(let j=i+1;j<sz.length;j++){const n=sz[j];if(n.typ!=='bild'||n.ort||n.erst||n.p?.length!==1||edW[n.p[0].id]||(n.b-s.a)*tb>lang||!edNeu(n.p[0],u))break;u=[...new Set([...u,...n.p])];if(u.length>(s.nr%3?3:2)||u.length===3&&!u.every(quer))break;if(u.length>1&&u.some(quer)){gut=j-i;ziel=u}}
    if(gut){s.b=sz[i+gut].b;s.p=ziel;s.det=0;sz.splice(i+1,gut)}}}
// Halte der Reise in zeitlicher Folge: aufeinanderfolgende Bilder am selben Ort gehören zusammen
// Jahresfilm: Reise für Reise. Überschneiden sich zwei Alben, läuft erst das eine ganz, dann das andere, jedes für sich nach Datum (Robin, 28.12.2026)
const edJeAlbum=(a,l)=>{const m=new Map;for(const p of l){const n=a.evo?.get(p.id)||'';m.has(n)?m.get(n).push(p):m.set(n,[p])}return[...m.values()].flat()};
function edStopps(a,l){if(a.halte)return a.halte.map(h=>({o:h.o,ph:edJeAlbum(a,l.filter(p=>h.ids.has(p.id))),vor:[]})).filter(s=>s.ph.length);const pl=a.places;if(!pl.length||!WORLD.length||!l.length)return[];const hier=p=>p.lat!=null&&!a.evo?.has(p.id),mit=l.filter(hier);
  if(!mit.length)return pl.map((o,i)=>({o,vag:1,vor:[],ph:l.slice(Math.floor(i*l.length/pl.length),Math.floor((i+1)*l.length/pl.length))})).filter(s=>s.ph.length);
  let o=nearest(a,mit[0]);const g=[];for(const p of l){if(hier(p))o=nearest(a,p);const z=g.at(-1);if(z&&z.o===o)z.ph.push(p);else g.push({o,ph:[p],vor:[]})}return g}
// Höchstens n Halte: Anfang, Ende, dann jede Station mindestens einmal, dann die bilderreichsten. Was dazwischen liegt, erscheint während der Fahrt
function edHalte(st,n){if(st.length>n){const da=new Set([st[0].o,st.at(-1).o]),r=st.map((s,i)=>{const neu=!da.has(s.o);da.add(s.o);return[i===0||i===st.length-1?1e9:s.ph.length+(neu?1e6:0),i]}).sort((x,y)=>y[0]-x[0]).slice(0,n).map(x=>x[1]);let vor=[];const o=[];st.forEach((s,i)=>{if(r.includes(i)){o.push({...s,vor});vor=[]}else vor=vor.concat(s.ph)});st=o}
  const o=[];for(const s of st){const v=o.at(-1);if(v&&v.o===s.o)v.ph=v.ph.concat(s.vor,s.ph);else o.push({...s})}return o}
function edZahlen(a){if(a.zahlen)return a.zahlen;const s=span(a),tage=s?Math.round((D(s[1])-D(s[0]))/DAY)+1:0,ld=[...new Set(a.places.map(p=>p.k).filter(Boolean))].length;let w=0;a.places.forEach((p,i)=>i&&(w+=km(a.places[i-1],p)));const z=[];if(tage)z.push([tage,tage===1?'Tag':'Tage']);if(ld>1)z.push([ld,'Länder']);else if(a.places.length>1)z.push([a.places.length,'Orte']);if(w>=50)z.push([Math.round(w/10)*10,'Kilometer']);if(a.photos.length)z.push([a.photos.length,'Momente']);const x=a.words?.find(x=>x.m);if(x)z.splice(Math.min(3,z.length),0,[x.w,x.m]);return z.slice(0,4)}
// Baut alle Szenen. Ergebnis: {sz, st}, st sind die Halte für die Kamerafahrt
// Bilder mit Text, die nur auf der Karte, im Titel oder zu mehreren zu sehen wären, bekommen einen eigenen Schnitt, sofern die zeitliche Reihenfolge es zulässt
function edWortPlatz(sz,l){for(const x of l){if(!edW[x.id]||sz.some(s=>s.typ==='bild'&&s.p?.length===1&&s.p[0]===x))continue;const B=sz.filter(s=>s.typ==='bild'&&s.p?.length);let b=-1;B.forEach((s,i)=>{const v=B[i-1]?.p.at(-1),n=B[i+1]?.p[0];if(s.p.some(p=>p!==x&&edMuss(p))||v&&kt(v)>kt(x)||n&&kt(n)<kt(x))return;if(b<0||s.p.includes(x)&&!B[b].p.includes(x)||s.b-s.a>B[b].b-B[b].a&&!B[b].p.includes(x))b=i});if(b<0)continue;const s=B[b];s.p=[x];s.det=0;if(s.dat!=null)s.dat=x.t}}
function edSzenen(a,k,plan,mix,tour=EDV[k].tour,tp=2){edW=a.edit?.w||{};sortPhotos(a);const V=EDV[k],l=edZeit(a),alle=edStopps(a,l);let nr=mix;const tb=60/KLANG[k].bpm,sek=plan.ende*tb,
    // Mehr Bilder als Platz: weniger Karte, längere Halte, dichtere Bilder
    voll=l.length>sek*.4;const sz=[],teil=n=>plan.teile.find(t=>t.n===n),will=d=>{const v=V.viel[d>=2?2:d>=1?1:0];return voll&&v===3&&['nacht','vhs'].includes(V.art)?4:v},kurz=d=>voll&&d>=2&&will(d)<3?d/2:d;
  const ort=p=>p&&a.evo?.has(p.id)?a.evo.get(p.id):a.ev?p?a.wo||'':'':p&&p.lat!=null&&a.places.length?nearest(a,p).n:'';
  const reihe=(a0,b0,tr0)=>{const o=[];let b=a0;while(b<b0-.01){const c=V.cut[nr%V.cut.length],w=tp>1?kurz(c):edSchnitt(c,tp,tb);let d=Math.min(w,b0-b);if(tp<2&&b0-b-d<=d/2)d=b0-b;o.push({typ:'bild',a:b,b:b+d,want:tp>1?will(d):Math.min(will(d),Math.max(1,Math.floor(d*tb/(tp?.5:.8)))),tr:b===a0?tr0:V.tr[nr%V.tr.length],nr});b+=d;nr++}return o};
  const worte=(i,n)=>{const w=a.title.split(' ');return w.slice(0,Math.max(1,Math.ceil((i+1)/n*w.length*1.6))).join(' ').replace(/\s*[–-]$/,'')};
  const zahlen=t=>{const z=edZahlen(a),d=(t.b-t.a)/z.length;return z.map((x,i)=>({typ:'zahl',a:t.a+i*d,b:t.a+(i+1)*d,z:x,nr:nr+i,tr:i?(V.art==='hart'?'zoom':'fade'):'blitz'}))};
  let st=[];
  if(tour&&alle.length){
    const h=[teil('hoch'),teil('hoch2')].filter(Boolean),ps=teil('pause'),platz=(t,e=8)=>Math.max(1,Math.floor((t.b-t.a+e/2)/e)),ka=teil('karte'),au=teil('auf');
    // Kurze Edits: Vorspann halbieren, damit mindestens zwei Orte und eine Fahrt hineinpassen
    const orte=new Set(alle.map(s=>s.o)).size,knapp=ka.b>=8&&(voll||orte>h.reduce((x,t)=>x+platz(t),0)||h.length===1&&platz(h[0])<2&&alle.length>1);if(knapp)h[0]={...h[0],a:au.a};// Passen nicht alle Stationen hinein, werden Halte und Fahrten halb so lang (hb = Schläge je Fahrt)
    const hb=tp&&h.reduce((x,t)=>x+platz(t),0)<orte?2:4,mx=h.map(t=>platz(t,hb*2));let w=edHalte(alle,mx.reduce((x,y)=>x+y,0)),n;const einer=w.length===1;
    if(einer&&h.length>1&&w[0].ph.length>1){const p=w[0].ph,m=Math.ceil(p.length*.55);w=[{...w[0],ph:p.slice(0,m)},{...w[0],ph:p.slice(m),vor:[]}]}
    if(h.length<2)n=[Math.min(w.length,mx[0])];else if(w.length<2)n=[1,0];else{const g=h[0].b-h[0].a,q=h[1].b-h[1].a,x=Math.max(1,w.length-mx[1],Math.min(mx[0],w.length-1,Math.round(w.length*g/(g+q))));n=[x,w.length-x]}
    st=w;sz.push({typ:'ueber',a:0,b:knapp?ka.b/2:ka.b},{typ:'anflug',a:knapp?ka.b/2:au.a,b:knapp?ka.b:au.b});
    // Bilder für die Fahrt zum nächsten Halt: ausgelassene Orte, sonst die letzten Bilder vom vorigen
    const unterwegs=(i,anz)=>{const s=w[i+1];if(s.vor.length)return edWahl(s.vor,anz,mix);const c=Math.min(anz,Math.floor(w[i].ph.length/4));if(!c)return[];if(!a.jahr)return w[i].ph.splice(-c);const f=w[i].ph.filter(p=>!edMuss(p)).slice(-c);if(w[i].ph.length>8)w[i].ph=w[i].ph.filter(p=>!f.includes(p));else return[];return f};
    let i=0;h.forEach((t,hi)=>{const nb=Math.max(1,n[hi]),laenge=Array(nb).fill(hb);let rest=(t.b-t.a-hb*(nb-1))/hb-nb;while(rest-->0){let q=0;for(let j=1;j<nb;j++)if((w[i+j]?.ph.length||0)/laenge[j]>(w[i+q]?.ph.length||0)/laenge[q])q=j;laenge[q]+=hb}
      let b=t.a;for(let j=0;j<nb;j++){const s=w[Math.min(i,w.length-1)],letzt=j===nb-1,fahrt=!einer&&i<w.length-1&&(!letzt||hi===0&&ps),fp=fahrt?unterwegs(i,tp>1?letzt?4:hb<4?1:voll?3:2:tp?letzt?3:hb<4?1:2:letzt?2:1):[];
        if(!s.ph.length)s.ph=[...s.vor];const r=a.jahr&&a.evo&&s.ph.length?jfReihe(a,b,b+laenge[j],s.ph,sz.length,mix):reihe(b,b+laenge[j],einer&&hi?'blitz':'iris'),wants=r.reduce((x,y)=>x+y.want,0);if(!r[0].mu)edFuellen(r,edWahl(s.ph,wants,mix),V.frei||['polaroid','tisch','comic'].includes(V.art));if(!s.vag){r[0].ort=s.o.n}r[0].dat=r[0].p?.[0]?.t;r[0].erst=1;sz.push(...r);b+=laenge[j];
        if(fahrt){const l=letzt?ps.b-ps.a:hb;sz.push({typ:'fahrt',von:i,nach:i+1,a:b,b:b+l,p:fp,tr:'irisZu'});b+=l}else if(letzt&&hi===0&&ps)sz.push(...zahlen(ps).map(z=>({...z,p:[s.ph.at(-1)]})));
        i++}});
    const e=teil('schluss');sz.push({typ:'ende',a:e.a,b:e.b+4,tr:'irisZu'});edFavSicher(sz,l,!!a.jahr);
  }else{
    for(const t of plan.teile){
      if(t.n==='karte'){if(alle.length&&!(V.mitte&&teil('pause'))){st=alle;const m=voll&&t.b-t.a>=8?t.a+4:t.b;sz.push({typ:'strecke',a:t.a,b:m});if(m<t.b)sz.push(...reihe(m,t.b,'zoom').map(s=>({...s,want:1})))}else sz.push(...reihe(t.a,t.b,'cut').map(s=>({...s,want:1})))}
      else if(t.n==='auf'){const c=tp>1?V.titel||[2,2,2,2]:tp&&(V.titel||[]).length!==2?[2,2,2,2]:[4,4],f=(t.b-t.a)/c.reduce((x,y)=>x+y,0);let b=t.a;c.forEach((d,i)=>{sz.push({typ:'titel',a:b,b:b+d*f,want:1,nr:nr+i,i,w:worte(i,c.length),tr:V.art==='hart'?(i%2?'cut':'zoom'):V.art==='warm'||V.art==='kino'?'fade':V.art==='tisch'?'cut':V.tr[i%V.tr.length]});b+=d*f})}
      else if(t.n==='pause'&&V.mitte&&alle.length){st=alle;sz.push({typ:'strecke',a:t.a,b:t.b,tr:'zoom'})}
      else if(t.n==='pause')sz.push(...zahlen(t).map(z=>({...z,want:1})));
      else if(t.n==='schluss')sz.push({typ:'schluss',a:t.a,b:t.b+4,want:1,tr:V.art==='kino'?'schwarz':'blitz'});
      else for(let b=t.a;b<t.b-.01;b+=16){const e=Math.min(t.b,b+16);if(V.kapitel&&e-b>=8){sz.push({typ:'kapitel',a:b,b:b+2,tr:'cut'});sz.push(...reihe(b+2,e,'cut'))}else sz.push(...reihe(b,e,b===t.a?'blitz':V.tr[nr%V.tr.length]))}}
    const s=sz.filter(x=>x.want),w=s.reduce((x,y)=>x+y.want,0);edFuellen(s,edWahl(l,w,mix),V.frei||V.art==='tisch'||V.art==='comic');
    edFavSicher(sz,l);let letzter='';for(let i=0;i<sz.length;i++){const x=sz[i],p=x.p?.[0];if(x.typ==='bild'&&p){const o=ort(p);x.dat=p.t;if(o&&o!==letzter&&x.b-x.a>=1){x.ort=o;letzter=o}}if(x.typ==='kapitel'){const q=sz[i+1]?.p?.[0];x.ort=ort(q)||a.title;x.dat=q?.t;x.nr=sz.slice(0,i).filter(y=>y.typ==='kapitel').length+1;letzter=x.ort}}}
  // Jahresfilm: Beim ersten Bild steht, aus welchem Album es kommt. Events haben keinen Punkt auf der Kugel und sind nur so zu erkennen
  // Liegen Bilder ohne Ort (Events) vor der ersten Reise, kommt der Anflug erst direkt vor dieser Reise
  if(a.halte&&a.evo){const f=sz.findIndex(s=>s.typ==='anflug'),z=f<0?-1:sz.findIndex((s,i)=>i>f&&s.typ==='bild'&&a.evo.get(s.p?.[0]?.id)===a.halte[0].o.n),e=sz.findIndex(s=>s.typ==='fahrt');if(z>f+1&&(e<0||z<e)){const[x]=sz.splice(f,1),d=x.b-x.a;for(let i=f;i<z-1;i++){sz[i].a-=d;sz[i].b-=d}x.b=sz[z-1].a;x.a=x.b-d;x.tr='irisZu';sz.splice(z-1,0,x);sz[z].tr='iris'}
    // Der Name steht nur bei den ersten Bildern einer Reise (Robin, 27.12.2026: auf jedem Bild störte er), mindestens drei Bilder und gut zwei Sekunden lang, dann blendet er aus
    let v='',nr=0,ab=0,lz=null;for(const s of sz)if(s.typ==='bild'&&s.p?.length){const n=a.evo.get(s.p[0].id)||'';if(n!==v){nr=0;ab=s.a;lz=null}const da=n&&(nr<3||(s.a-ab)*tb<2.1);if(n&&n!==v){s.ort=n;s.dat=s.p[0].t}else if(!da)delete s.ort;else if(s.ort)s.ort=n;if(da&&s.mu&&JFM[s.mu]?.voll){s.nam=n;if(lz)delete lz.namE;s.namE=1;lz=s}nr++;v=n}}
  edWortPlatz(sz,l);if(!a.jahr)edVideoZeit(sz,tb,tp);if(V.art!=='tisch'&&!a.jahr)edStapel(sz,tb,tp,V.art==='warm');return{sz,st}}
// ---- Landschaft: Umrisse einmal ausdünnen (nah an der Route fein, weit weg grob), dann in jedem Bild neu durch die Kamera rechnen ----
const edVek=(lon,lat)=>{const l=lon*Math.PI/180,b=lat*Math.PI/180,c=Math.cos(b);return[c*Math.sin(l),Math.sin(b),c*Math.cos(l)]};
async function edWelt(a,stopps,kugel){const pl=a.places,ks=new Set([...pl.map(p=>p.k),...(a.lk||[])]);await Promise.race([Promise.all([loadRegions().catch(()=>{}),...[...ks].filter(Boolean).slice(0,6).map(loadLand)]),new Promise(r=>setTimeout(r,5000))]);
  const pt=pl.map(p=>{const[x,y]=merc(p.lon,p.lat);return{n:p.n,x,y,v:edVek(p.lon,p.lat),lat:p.lat,lon:p.lon}}),roh=trackOf(a),tk=(roh.length>1?smooth(roh):[...pl,...pl].map(p=>[p.lat,p.lon]).slice(0,Math.max(2,pl.length))).map(p=>{const[x,y]=merc(p[1],p[0]);return[x,y]}),l=[0];for(let i=1;i<tk.length;i++)l.push(l[i-1]+Math.hypot(tk[i][0]-tk[i-1][0],tk[i][1]-tk[i-1][1]));
  const xs=[...pt.map(p=>p.x),...tk.map(p=>p[0])],ys=[...pt.map(p=>p.y),...tk.map(p=>p[1])],x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),ow=Math.min(5,Math.max((x1-x0)*1.55,(y1-y0)*1.05,.11)),cx=(x0+x1)/2,cy=(y0+y1)/2,ws=Math.max(.016,Math.min(.11,ow*.14));
  // Halte auf der Strecke finden, immer weiter vorwärts
  let ab=0;const st=stopps.map(s=>{const q=pt[pl.indexOf(s.o)],r=tk.slice(ab).map(p=>Math.hypot(p[0]-q.x,p[1]-q.y)),m=Math.min(...r),i=ab+r.findIndex(d=>d<=m*1.2+1e-4);ab=i;return{...q,f:l[i],i}});
  const anker=[...pt.map(p=>[p.x,p.y])];for(let i=0;i<tk.length;i+=Math.ceil(tk.length/50))anker.push(tk[i]);
  const weit=kugel?9:Math.max(ow*2.6,.5),nah=(x,y)=>{let d=1e9;for(const q of anker){const e=Math.abs(x-q[0])+Math.abs(y-q[1]);if(e<d)d=e}return d},fl=[];
  const duenn=f=>{const ringe=[];for(const p of ringsOf(f))for(const r of p){let bx=1e9,by=1e9,cx1=-1e9,cy1=-1e9;const m=r.map(q=>{const c=merc(q[0],q[1]);bx=Math.min(bx,c[0]);by=Math.min(by,c[1]);cx1=Math.max(cx1,c[0]);cy1=Math.max(cy1,c[1]);return c});if(!kugel&&(bx>cx+weit||cx1<cx-weit||by>cy+weit||cy1<cy-weit))continue;
      const o=[];let lx=1e9,ly=1e9,tol=0;for(let i=0;i<m.length;i++){const[x,y]=m[i],d=Math.hypot(x-lx,y-ly);if(d<tol)continue;tol=Math.max(ws/480,nah(x,y)*(kugel?.012:.007));if(d<tol)continue;lx=x;ly=y;o.push(x,y)}
      if(o.length<8||Math.max(cx1-bx,cy1-by)<tol*2)continue;const n=o.length/2,v=kugel?new Float32Array(n*3):null;if(v)for(let i=0;i<n;i++){const lat=2*Math.atan(Math.exp(-o[2*i+1]))-Math.PI/2,c=Math.cos(lat);v[3*i]=c*Math.sin(o[2*i]);v[3*i+1]=Math.sin(lat);v[3*i+2]=c*Math.cos(o[2*i])}ringe.push({n,p:Float64Array.from(o),v,x:(bx+cx1)/2,y:(by+cy1)/2,r:Math.hypot(cx1-bx,cy1-by)/2})}return ringe};
  for(const w of WORLD){const k=w.properties?.k,ringe=duenn(ks.has(k)&&LAND[k]||w);if(ringe.length)fl.push({da:ks.has(k),ringe})}const reg=ks.size>6?[]:[...ks].flatMap(k=>(REGBY[k]||[]).flatMap(duenn));fl.sort((x,y)=>x.da-y.da);
  const st2=CITIES.map(c=>{const[x,y]=merc(c.lon,c.lat);return{n:c.n,z:c.z,x,y,v:edVek(c.lon,c.lat),d:nah(x,y)}}).filter(c=>c.d<ow*1.2).sort((x,y)=>x.d*(1+x.z/4)-y.d*(1+y.z/4)).slice(0,320);
  let km0=0;st.forEach((s,i)=>{if(i)km0+=km(st[i-1],s);s.km=km0});
  // Mitte der Reise auf der Kugel
  const mv=pt.reduce((m,p)=>m.map((x,i)=>x+p.v[i]),[0,0,0]),ml=Math.hypot(...mv)||1;return{reg,pt,tk,l,ges:l.at(-1)||1e-9,st,fl,cx,cy,ow,ws,staedte:st2,mv:mv.map(x=>x/ml)}}
