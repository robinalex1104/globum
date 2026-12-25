// Events: Alben für Weihnachten, Ostern, Geburtstage … neben den Reisen. a.ev = Anlass, a.wo = frei benannter Ort („Bei Omi und Opi“).
// Ein Event hat nie Koordinaten in a.places: Es liegt nicht auf der Karte, zählt nicht als Reise, und die Standorte der Bilder gehen nicht an Freunde
const EVT={weihnachten:'Christmas',silvester:'New Year’s Eve',ostern:'Easter',geburtstag:'Birthday',hochzeit:'Wedding',familie:'Family party',party:'Party',konzert:'Concert',sonst:'Other'};
let evAn=false; // Alben zeigt gerade Events statt Reisen
const evDatum=t=>new Date(D(String(t).slice(0,10)+'T12:00')),OSTER=y=>{const a=y%19,b=y/100|0,c=y%100,h=(19*a+b-(b>>2)-((b-((b+8)/25|0)+1)/3|0)+15)%30,l=(32+2*(b%4)+2*(c>>2)-h-c%4)%7,m=(a+11*h+22*l)/451|0,n=h+l-7*m+114;return new Date(y,(n/31|0)-1,n%31+1,12)};
// Anlass aus dem Datum, wenn es eindeutig ist
function evRaten(von){const d=evDatum(von),m=d.getMonth(),t=d.getDate();if(m===11&&t>=23&&t<=27)return'weihnachten';if(m===11&&t>=30||m===0&&t===1)return'silvester';const o=Math.round((d-OSTER(d.getFullYear()))/DAY);return o>=-2&&o<=1?'ostern':''}
const evTitel=t=>{const d=evDatum(t.from),y=d.getFullYear();return!t.ev||t.ev==='sonst'||!EVT[t.ev]?`Party on ${d.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}`:`${EVT[t.ev]} ${t.ev==='silvester'&&d.getMonth()===0?y-1:y}`};
const evOrte=()=>[...new Set([...S.albums.filter(a=>a.ev&&a.wo).map(a=>a.wo).reverse(),'Home','At Grandma and Grandpa’s','At Mum and Dad’s'])].slice(0,6);
const evArtHTML=k=>`<div class="f"><span>Occasion</span><div class="tags">${Object.entries(EVT).map(([v,n])=>`<button class="tag plain ${k===v?'on':''}" data-do="evart|${v}" aria-pressed="${k===v}">${n}</button>`).join('')}</div></div>`;
const evOrtHTML=w=>`<div class="f"><span>Place</span><input class="inp" id="evo" aria-label="Place" value="${esc(w||'')}" maxlength="40" placeholder="e.g. At Grandma and Grandpa’s" autocomplete="off"><div class="tags">${evOrte().map((o,i)=>`<button class="tag plain ${o===w?'on':''}" data-do="evort|${i}">${esc(o)}</button>`).join('')}</div><p class="small">Just a name, not an address. The event doesn’t appear on the map.</p></div>`;
const evWann=a=>esc(dates(a))+(a.ev&&a.wo?', '+esc(a.wo):'');
// Steckt das Bild in einem eigenen Event? Dann verlässt sein Standort das Gerät nicht
const evBild=p=>S.albums.some(a=>a.ev&&a.photos.includes(p));
// Umschalter über der Suche
function evSchalter(){const e=$('#artw');e.hidden=tab!=='alben';e.innerHTML=[[0,'Trips'],[1,'Events']].map(([v,n])=>`<button class="${+evAn===v?'on':''}" data-act="art|${v}" aria-pressed="${+evAn===v}">${n}</button>`).join('');
  const f=$('#fab'),n=tab==='alben'&&evAn?'New event':tab==='karte'&&S.nurW?'New destination':'New album';f.setAttribute('aria-label',n);$('span',f).textContent=n;$('#q').placeholder=tab==='karte'?'Search trips or places':evAn?'Search events':'Search trips'}
function evSetz(v){evAn=!!v;evSchalter();drawChips();drawGrid();$('#v-alben').scrollTop=0}
// Aus einer Reise ein Event machen und zurück. Die Orte der Reise bleiben in a.plx aufgehoben
function evWechsel(a,ev,wo){if(ev){if(!a.ev){a.plx=a.places;a.places=[];delete a.live;delete a.plan}a.ev=ev;a.wo=(wo||'').trim();return}
  if(!a.ev)return;delete a.ev;delete a.wo;a.places=a.plx||[];delete a.plx;for(const p of a.photos)if(p.lat!=null&&!a.places.some(q=>km(p,q)<=40))a.places.push(nameAt(p.lat,p.lon))}

// Kleines Schild an geteilten Alben, damit man gleich sieht, was es ist
const evArt=a=>`<i class="artk">${a.ev?'Event':'Trip'}</i> `;
