// Aus einzelnen Fotos Reisen und Routen erkennen. Diese Regeln wandern später 1:1 in die App.
const RULES={sameKm:18,stayGap:60,hopGap:3,longStay:21}; // km / Tage
const DAY=864e5;
function detectTrips(photos){
  const ps=[...photos].sort((a,b)=>D(a.t)-D(b.t)),stays=[];
  // 1. Aufeinanderfolgende Fotos am selben Ort bilden einen Aufenthalt
  for(const p of ps){const s=stays[stays.length-1],gap=s?(D(p.t)-s.to)/DAY:0;
    const same=s&&(p.lat==null||s.lat==null?gap<=RULES.hopGap:km(s,p)<=RULES.sameKm&&gap<=RULES.stayGap);
    if(same){s.photos.push(p);s.to=D(p.t);if(p.lat!=null&&s.lat==null){s.lat=p.lat;s.lon=p.lon}}
    else stays.push({photos:[p],from:D(p.t),to:D(p.t),lat:p.lat??null,lon:p.lon??null})}
  // 2. Aufenthalte werden nur dann zur Route, wenn sie kurz sind und zeitlich direkt aneinander anschließen
  const trips=[],days=s=>(s.to-s.from)/DAY;
  for(const s of stays){const t=trips[trips.length-1],l=t&&t[t.length-1];
    if(l&&(s.from-l.to)/DAY<=RULES.hopGap&&days(s)<=RULES.longStay&&days(l)<=RULES.longStay)t.push(s);else trips.push([s])}
  return trips.map(t=>{const places=[];for(const s of t)if(s.lat!=null&&!places.some(p=>km(p,s)<=RULES.sameKm))places.push(nameAt(s.lat,s.lon));
    const ph=t.flatMap(s=>s.photos),n=Math.round((D(dayKey(ph[ph.length-1].t)+'T12:00')-D(dayKey(ph[0].t)+'T12:00'))/DAY)+1;
    const why=!places.length?'There’s no location in the photos. Choose the place yourself.':places.length>1?`Route recognised: ${places.length} places in ${n} days.`:n>RULES.longStay?`One place over ${Math.round(n/30.4)||1} months: a longer stay, not a route.`:`One place, ${n} ${n>1?'days':'day'}.`;
    return{photos:ph,places,why,title:autoTitle(places,(+D(ph[0].t)+ +D(ph[ph.length-1].t))/2),on:true}})}
// Albumnamen: höchstens 30 Zeichen (Robin, 24.12.2026), sonst werden sie im Film und auf der Titelseite mehrzeilig. Passen zwei Orte nicht hinein, bleibt der erste
const TMAX=30,titelKurz=(l,y='')=>{for(const t of l)if((t+y).length<=TMAX)return t+y;let t=l.at(-1).slice(0,TMAX-y.length);if(l.at(-1)[t.length]!==' '&&t.includes(' ',8))t=t.slice(0,t.lastIndexOf(' '));return t.replace(/[\s,–-]+$/,'')+y};
const autoTitle=(pl,t)=>{const y=t?' '+D(t).getFullYear():'';return pl.length?titelKurz([...(pl.length>1?[pl[0].n+' – '+pl[pl.length-1].n]:[]),pl[0].n],y):'New trip'+y};
// Bilder einlesen: readFiles in galerie.js
