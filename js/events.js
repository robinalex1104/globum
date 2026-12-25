// Events: Alben für Weihnachten, Ostern, Geburtstage … neben den Reisen. a.ev = Anlass, a.wo = frei benannter Ort („Bei Omi und Opi“).
// Ein Event hat nie Koordinaten in a.places: Es liegt nicht auf der Karte, zählt nicht als Reise, und die Standorte der Bilder gehen nicht an Freunde
const EVT={weihnachten:'Weihnachten',silvester:'Silvester',ostern:'Ostern',geburtstag:'Geburtstag',hochzeit:'Hochzeit',familie:'Familienfeier',party:'Party',konzert:'Konzert',sonst:'Anderes'};
let evAn=false; // Alben zeigt gerade Events statt Reisen
const evDatum=t=>new Date(D(String(t).slice(0,10)+'T12:00')),OSTER=y=>{const a=y%19,b=y/100|0,c=y%100,h=(19*a+b-(b>>2)-((b-((b+8)/25|0)+1)/3|0)+15)%30,l=(32+2*(b%4)+2*(c>>2)-h-c%4)%7,m=(a+11*h+22*l)/451|0,n=h+l-7*m+114;return new Date(y,(n/31|0)-1,n%31+1,12)};
// Anlass aus dem Datum, wenn es eindeutig ist
function evRaten(von){const d=evDatum(von),m=d.getMonth(),t=d.getDate();if(m===11&&t>=23&&t<=27)return'weihnachten';if(m===11&&t>=30||m===0&&t===1)return'silvester';const o=Math.round((d-OSTER(d.getFullYear()))/DAY);return o>=-2&&o<=1?'ostern':''}
const evTitel=t=>{const d=evDatum(t.from),y=d.getFullYear();return!t.ev||t.ev==='sonst'||!EVT[t.ev]?`Feier am ${d.toLocaleDateString('de-DE',{day:'numeric',month:'long',year:'numeric'})}`:`${EVT[t.ev]} ${t.ev==='silvester'&&d.getMonth()===0?y-1:y}`};
const evOrte=()=>[...new Set([...S.albums.filter(a=>a.ev&&a.wo).map(a=>a.wo).reverse(),'Zuhause','Bei Omi und Opi','Bei Mama und Papa'])].slice(0,6);
const evArtHTML=k=>`<div class="f"><span>Anlass</span><div class="tags">${Object.entries(EVT).map(([v,n])=>`<button class="tag plain ${k===v?'on':''}" data-do="evart|${v}" aria-pressed="${k===v}">${n}</button>`).join('')}</div></div>`;
const evOrtHTML=w=>`<div class="f"><span>Ort</span><input class="inp" id="evo" aria-label="Ort" value="${esc(w||'')}" maxlength="40" placeholder="z. B. Bei Omi und Opi" autocomplete="off"><div class="tags">${evOrte().map((o,i)=>`<button class="tag plain ${o===w?'on':''}" data-do="evort|${i}">${esc(o)}</button>`).join('')}</div><p class="small">Nur ein Name, keine Adresse. Auf der Karte erscheint das Event nicht.</p></div>`;
const evWann=a=>esc(dates(a))+(a.ev&&a.wo?', '+esc(a.wo):'');
// Steckt das Bild in einem eigenen Event? Dann verlässt sein Standort das Gerät nicht
const evBild=p=>S.albums.some(a=>a.ev&&a.photos.includes(p));
// Umschalter über der Suche
function evSchalter(){const e=$('#artw');e.hidden=tab!=='alben';e.innerHTML=[[0,'Reisen'],[1,'Events']].map(([v,n])=>`<button class="${+evAn===v?'on':''}" data-act="art|${v}" aria-pressed="${+evAn===v}">${n}</button>`).join('');
  const f=$('#fab'),n=tab==='alben'&&evAn?'Neues Event':tab==='karte'&&S.nurW?'Neues Ziel':'Neues Album';f.setAttribute('aria-label',n);$('span',f).textContent=n;$('#q').placeholder=tab==='karte'?'Reise oder Ort suchen':evAn?'Event suchen':'Reise suchen'}
function evSetz(v){evAn=!!v;evSchalter();drawChips();drawGrid();$('#v-alben').scrollTop=0}
// Aus einer Reise ein Event machen und zurück. Die Orte der Reise bleiben in a.plx aufgehoben
function evWechsel(a,ev,wo){if(ev){if(!a.ev){a.plx=a.places;a.places=[];delete a.live;delete a.plan}a.ev=ev;a.wo=(wo||'').trim();return}
  if(!a.ev)return;delete a.ev;delete a.wo;a.places=a.plx||[];delete a.plx;for(const p of a.photos)if(p.lat!=null&&!a.places.some(q=>km(p,q)<=40))a.places.push(nameAt(p.lat,p.lon))}

// Kleines Schild an geteilten Alben, damit man gleich sieht, was es ist
const evArt=a=>`<i class="artk">${a.ev?'Event':'Reise'}</i> `;
