// Jede Person hat eine Farbe (Robin, 27.12.2026): Karten, Alben, Kalender und Jahresrückblick zeigen sie überall gleich. Nur für einen selbst, Freunde erfahren nichts davon.
// Bis man selbst wählt, vergibt Globum eine, die noch niemand hat. X().frf[Kennung] = {c: Farbe, a: 1 wenn von Globum vergeben}. Wer nicht in Globum ist, trägt seine Farbe in S.people (p.col)
const PFF=[['#4a72f5','Blue'],['#f2762e','Orange'],['#2fa65a','Green'],['#ee5ba8','Pink'],['#17b3a6','Turquoise'],['#8e5cf0','Purple'],['#e5484d','Red'],['#38a9f0','Sky blue'],['#9bc53d','Lime'],['#c08cf5','Lilac'],['#ff8f7a','Coral'],['#b07a4f','Brown']],PFK=PFF.map(f=>f[0]);
const pfNetz=id=>!!USERS[id]&&!USERS[id].gone;
function pFarbe(id){if(!id||id==='me')return'';const f=X().frf||={},p=person(id);if(PFK.includes(f[id]?.c))return f[id].c;if(!pfNetz(id)&&PFK.includes(p?.col))return p.col;
  // Neu vergeben: die Farbe, die am seltensten vorkommt
  const n=c=>Object.values(f).filter(x=>x.c===c).length+S.people.filter(q=>!pfNetz(q.id)&&q.col===c).length,c=PFK.reduce((b,x)=>n(x)<n(b)?x:b);
  if(pfNetz(id)||!p)f[id]={c,a:1};else p.col=c;save();return c}
const avaF=(u,c='')=>isMe(u)?ava(u,c):ava(u,c+' pfr',`--pf:${pFarbe(u)}`);
const pfTon=(c,ziel,t)=>{const x=rgbOf(c[0]==='#'?`${parseInt(c.slice(1,3),16)},${parseInt(c.slice(3,5),16)},${parseInt(c.slice(5,7),16)}`:c),y=rgbOf(ziel);return`rgb(${x.map((v,i)=>Math.round(v+(y[i]-v)*t)).join(',')})`};
// Schräge Streifen für Länder, in denen mehrere Personen dabei waren
const pfMus={};function pfStreif(l,b=9){if(l.length<2)return l[0];const k=l.join()+b;if(pfMus[k])return pfMus[k];const c=document.createElement('canvas');c.width=l.length*b;c.height=4;const g=c.getContext('2d');l.forEach((f,i)=>{g.fillStyle=f;g.fillRect(i*b,0,b,4)});const m=g.createPattern(c,'repeat');m.setTransform(new DOMMatrix().rotate(-45));return pfMus[k]=m}
// Alben, in denen alle diese Personen dabei waren
const pfAlb=ids=>S.albums.filter(a=>!a.by&&a.photos.length&&!upc(a)&&ids.every(i=>a.people?.includes(i)||mems(a).includes(i)));
// Große Karte: Ist nach Personen gefiltert, leuchten nur die Länder, in denen man mit ihnen war, die übrigen besuchten treten zurück
let kfAlt='';function kartFarb(){if(!map?.land)return;const P=S.nurW?[]:F.people.filter(i=>person(i)||pfNetz(i)),fs=P.map(pFarbe),l=P.length?pfAlb(P).filter(a=>!F.years.length||F.years.includes(year(a))):[],k=P.length?[fs,F.years,l.map(a=>a.id+a.photos.length+a.places.length)].join('|'):'';if(k===kfAlt)return;kfAlt=k;
  if(P.length){const da=new Set(l.flatMap(a=>[...landsOf(a)]));map.sc={...Object.fromEntries(Object.keys(seenC).filter(k=>seenC[k]).map(k=>[k,'b'])),...Object.fromEntries([...da].map(k=>[k,fs]))}}else map.sc=undefined;
  const e=map.getContainer();if(fs.length){e.style.setProperty('--pin',fs[0]);e.style.setProperty('--onpin',onCol(fs[0]));e.style.setProperty('--kpf',fs[0])}else for(const n of['--pin','--onpin','--kpf'])e.style.removeProperty(n);
  map.land.setStyle(styleFn(map.sc,map._near));for(const x in map.hd)map.hd[x].setStyle(styleFn(map.sc,map._near))}
const kartPin=()=>!S.nurW&&F.people.length&&!active?pFarbe(F.people[0])||cssv('--pin'):cssv('--pin');
function farbSheet(id){const n=pfNetz(id)?first(id):person(id)?.name;if(!n)return;const bild=()=>pfNetz(id)?avaF(id,'pfg'):face(person(id));
  const draw=()=>{const c=pFarbe(id);s.draw(`<div class="pfk">${bild()}<p>This is how you spot ${esc(n)} on maps, in albums, in the calendar and in your year in review. Only you can see it.</p></div><div class="pfw" role="group" aria-label="Colour">${PFF.map(([h,t])=>`<button data-do="f|${h}" style="--pf:${h};--pfo:${onCol(h)}" aria-pressed="${h===c}" aria-label="${t}">${h===c?IC.ok:''}</button>`).join('')}</div>`)};
  const s=sheet(`${esc(n)}’s colour`,'',{f(c){if(!PFK.includes(c))return;if(pfNetz(id)||!person(id))(X().frf||={})[id]={c};else person(id).col=c;save();kfAlt='';draw();refresh();redrawScreens();if(cur)drawAlbum()}});draw()}
