// Scroll-Album als Collage: Abzüge überlappen sich, dazu Papierflächen, Notizen, Kartenausschnitt und Poststempel.
// Alle Maße in Prozent der Breite. Höhen kommen aus dem Bildformat, deshalb wird kein Bild beschnitten.
const LAY={
  L:h=>[[3,94,0,-1.1,1,'br']],P:h=>[[4,70,0,-1.4,1,'r']],
  LL:h=>[[0,80,0,-1.6,1,'tl'],[25,75,h(0,80)-9,1.7,2,'br']],
  PL:h=>[[0,55,0,-1.5,1,'tl'],[34,66,h(0,55)*.6,1.6,2,'br']],LP:h=>[[0,74,0,-1.4,1,'tl'],[43,57,h(0,74)-13,1.6,2,'br']],
  PP:h=>[[0,55,0,-1.8,1,'bl'],[48,52,15,1.6,2,'br']],
  LLL:h=>[[5,95,0,1,1,'tl'],[0,57,h(0,95)-8,-2.4,3,'bl'],[49,51,h(0,95)+5,2,2,'br']],
  PLL:h=>[[0,54,0,-1.6,1,'tl'],[49,51,7,1.8,2,'tr'],[36,64,h(0,54)-17,-1.2,3,'br']],
  PPL:h=>[[0,52,0,-1.7,1,'tl'],[49,51,11,1.5,2,'tr'],[11,82,h(0,52)-9,-.9,3,'br']],
  PPP:h=>[[0,53,0,-1.6,1,'tl'],[49,51,17,1.8,2,'tr'],[5,55,h(0,53)-7,1.1,3,'bl']]};
const rnd=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return(h%1000)/1000};
let markN=0;
const postmark=(n,t,st)=>{const i='pm'+(++markN),s=(n.length>18?n.slice(0,17)+'.':n).toUpperCase();return`<svg class="pmk" viewBox="0 0 150 100" aria-hidden="true" style="${st}"><defs><path id="${i}" d="M14 50a36 36 0 0 1 72 0"/></defs><circle cx="50" cy="50" r="45"/><circle cx="50" cy="50" r="28"/><text><textPath href="#${i}" startOffset="50%" text-anchor="middle">${esc(s)}</textPath></text><text x="50" y="49" text-anchor="middle" class="d">${fmt(t,{day:'numeric',month:'numeric'})}</text><text x="50" y="63" text-anchor="middle" class="d">${D(t).getFullYear()}</text><path d="M97 32q8-6 16 0t16 0 16 0M99 44q8-6 15 0t16 0 16 0M99 56q8-6 15 0t16 0 16 0M97 68q8-6 16 0t16 0 16 0"/></svg>`};
const piece=(p,x,w,y,r,z,n,H,extra='')=>`<div class="pc n-${n}" style="left:${x}%;width:${w}%;top:${(y/H*100).toFixed(2)}%;--r:${r}deg;z-index:${z}">${p}${extra}</div>`;
// Ein Blatt der Collage mit ein bis drei Bildern
function sheetOf(l,k,mark){const s=[...l].sort((a,b)=>l.length>2?ar(a)-ar(b):0),key=s.map(p=>ar(p)<1?'P':'L').join(''),q=LAY[key]?s:l,c=LAY[key](((i,w)=>w/ar(q[i]))),flip=k%2,H=Math.max(...c.map(([x,w,y],i)=>y+w/ar(q[i])))+4;let last=c.length-1;
  const one=key==='P',out=c.map(([x,w,y,r,z,n],i)=>{const f=flip?{tl:'tr',tr:'tl',bl:'br',br:'bl',r:'l'}[n]:n;return piece(ph(q[i],rnd(q[i].id)>.45?'tp':'',1),flip?100-x-w:x,w,y,(flip?-r:r)*(.75+rnd(q[i].id)*.6),z,f,H)}).join('');
  const col=['--seen','--sea','--pin'][k%3],ph0=c[last],py=ph0[2]/H*100,scrap=`<i class="scr1 s${k%3}" style="--c:var(${col});${flip?'left':'right'}:-7%;top:${Math.max(0,py-6).toFixed(1)}%;width:${one?52:44}%;height:${one?58:(c.length>1?46:64)}%"></i>`;
  return`<div class="cl ${one?'one':''}" style="aspect-ratio:100/${H.toFixed(2)}">${scrap}${out}${mark?postmark(mark[0],mark[1],one?`${flip?'left':'right'}:0;top:4%`:`${flip?'left':'right'}:1%;top:${c.length>1?Math.max(1,py-13).toFixed(1):-6}%`):''}</div>`}
function collage(l,k,mark){const out=[];let r=[...l],n=k;while(r.length){const c=r.length===4||r.length===2?2:r.length<3?1:n%3===2&&r.length>4?1:3;out.push(sheetOf(r.splice(0,c),n,out.length?null:mark));n++}return[out.join(''),n]}
const mapPiece=a=>a.places.length?`<div class="cl mapc"><i class="scr1 s1" style="--c:var(--seen);left:-7%;bottom:-5%;width:46%;height:52%"></i><button class="mapb" data-act="amap|${a.id}" aria-label="Karte groß öffnen">${miniMap(a.places,640,430,trackOf(a))}</button>${a.places.length>1?`<span class="note1 rn"><i>${a.places.length} Stationen</i></span>`:''}</div>`:'';
function collageDays(a){let k=[...a.id].reduce((s,c)=>s+c.charCodeAt(0),0)%2;return dayGroups(a,sicht(a)).map((g,i)=>{const[h,n]=collage(g.photos,k,g.pl[0]&&[g.pl[0],g.k+'T12:00']);k=n;return`<section class="day cday"><header><b>${fmt(g.k+'T12:00',{day:'numeric'})}</b><span><h2>${esc(fmt(g.k+'T12:00',{weekday:'long'}))}</h2><p>${esc([fmt(g.k+'T12:00',{month:'long'}),g.pl.join(', ')].filter(Boolean).join(', '))}</p></span></header>${h}</section>`}).join('')}
