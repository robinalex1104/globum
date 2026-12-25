// Ortsverzeichnis mit rund 618.000 Orten weltweit (GeoNames, CC BY 4.0). Wird nur stückweise geladen
let ORT=null,ortP=null;const nShard={},gShard={};
const loadOrt=()=>ortP||=getJSON('data/orte/index.json').then(j=>ORT=j).catch(()=>{ortP=null});
const A3={};const a3of=c=>{if(!A3.DE)for(const x of C)if(x.a2)A3[x.a2]=x.a3;return A3[c]||({FO:'FRO',GL:'GRL',HK:'HKG',PR:'PRI'})[c]};
const parseOrt=t=>t.split('\n').map(l=>{const[n,la,lo,c,p]=l.split('|');return{n:SPRACHE==='en'?enOrt(n):n,lat:+la,lon:+lo,k:a3of(c),pop:+p||0}});
const getShard=(o,pre,i)=>o[i]||=fetch(`data/orte/${pre}${i}.txt`).then(r=>{if(!r.ok)throw 0;return r.text()}).then(t=>{const l=parseOrt(t);o[i].list=l;return l}).catch(()=>{delete o[i];return[]});
async function searchTowns(q){const f=fold(q.trim());if(f.length<2)return[];await loadOrt();const own=findPlaces(q),i=ORT?.n[f.slice(0,2)],l=i==null?[]:await getShard(nShard,'n',i),out=[];
  for(const p of l){const n=p.f||=fold(p.n);let s=n===f?0:n.startsWith(f)?2:-1;if(s<0&&new RegExp('[ \\-\']'+f.replace(/[^a-z0-9 ]/g,'.')).test(n))s=4;if(s>=0)out.push([s*1.5-Math.log10(p.pop+10),p])}
  out.sort((a,b)=>a[0]-b[0]);const res=own.filter(p=>fold(p.n).startsWith(f)||p.alt&&fold(p.alt).startsWith(f)).slice(0,5);for(const[,p]of out){if(res.length>=14)break;if(!res.some(r=>km(r,p)<15&&(fold(r.n)===p.f||r.alt&&fold(r.alt)===p.f||km(r,p)<2)))res.push(p)}
  const ex=p=>fold(p.n)===f?0:1;const sorted=res.map((p,i)=>[ex(p)*100+i,p]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);return moreHits(q,f,sorted,l)}
// Der Name der Art steckt im gespeicherten Ort, je nach Sprache beim Merken
const istLand=p=>/^(Land|Country)$/.test(p.area||'');
const placeSub=p=>{if(p.sight)return p.sight+(p.city&&fold(p.city)!==fold(p.n)?' in '+p.city:'')+(CBY[p.k]?', '+CBY[p.k].n:'');if(p.area)return istLand(p)?'Country':p.area+' in '+(CBY[p.k]?.n||'');const r=REG.length&&REGBY[p.k]?.length>1?locate(REGBY[p.k],p.lat,p.lon)?.properties.r:'';return[r&&r!==p.n?r:'',CBY[p.k]?.n].filter(Boolean).join(', ')};
// Nahe Orte für Fotos und für die Beschriftung beim Reinzoomen
const gHit=(b,la0,lo0,la1,lo1)=>b[0]<=la1&&b[2]>=la0&&b[1]<=lo1&&b[3]>=lo0;
async function needGeo(pts){await loadOrt();if(!ORT)return;const s=new Set;for(const p of pts)if(p.lat!=null)ORT.g.forEach((b,i)=>gHit(b,p.lat-.2,p.lon-.3,p.lat+.2,p.lon+.3)&&s.add(i));await Promise.all([...s].map(i=>getShard(gShard,'g',i)))}
const geoNear=(la0,lo0,la1,lo1)=>{if(!ORT)return[];const o=[];ORT.g.forEach((b,i)=>{if(gShard[i]?.list&&gHit(b,la0,lo0,la1,lo1))for(const p of gShard[i].list)if(p.lat>=la0&&p.lat<=la1&&p.lon>=lo0&&p.lon<=lo1)o.push(p)});return o};
function nameAt(lat,lon){const here={lat,lon},mk=(n,k)=>({n,lat:+lat.toFixed(4),lon:+lon.toFixed(4),k});let big=null,bd=99;for(const c of CITIES){if(Math.abs(c.lat-lat)>.3||Math.abs(c.lon-lon)>.5||c.z>6.6)continue;const d=km(here,c);if(d<(c.z<3?16:c.z<5?11:7)&&d<bd){bd=d;big=c}}
  const k=locate(WORLD,lat,lon)?.properties.k;if(big)return mk(big.n,k||big.k);let best=null,bs=24;for(const p of geoNear(lat-.25,lon-.4,lat+.25,lon+.4)){const s=km(here,p)-Math.log10(p.pop+10)*1.1;if(s<bs){bs=s;best=p}}
  if(!best)for(const c of CITIES){if(Math.abs(c.lat-lat)>1||Math.abs(c.lon-lon)>1.6)continue;const s=km(here,c);if(s<60&&s<bs+36){bs=s-36;best=c}}
  return mk(best?.n||locate(REG,lat,lon)?.properties.r||CBY[k]?.n||'Unknown place',k||best?.k)}
