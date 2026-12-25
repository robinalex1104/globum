// Suche bei den Alben (Robin, 25.12.2026): findet auch Bildtexte, eigene Worte aus dem Edit, Unterkünfte, Wörter, Events und Archiviertes
const suchText=a=>[a.title,a.wo||'',EVT[a.ev]||'',...a.places.map(p=>p.n+' '+(CBY[p.k]?.n||'')),...a.people.map(i=>person(i)?.name||''),...(a.stays||[]).map(s=>(s.name||'')+' '+(s.note||'')),...(a.words||[]).map(w=>(w.w||'')+' '+(w.m||''))].join(' ');
const suchPasst=(a,q)=>!q||fold(suchText(a)).includes(q);
const bildTexte=(a,p)=>[p.cap,a.edit?.w?.[p.id]].filter(Boolean);
// Was die Albenliste selbst nicht zeigt: andere Art, Archiv und einzelne Bilder
function suchMehr(){const q=fold(F.q.trim());if(q.length<2||tab!=='alben'||aview==='papier')return'';
  const gut=a=>F.people.every(p=>a.people.includes(p))&&(!F.years.length||F.years.includes(year(a))),da=new Set(filtered(evAn).map(a=>a.id)),alb=S.albums.filter(a=>gut(a)&&!da.has(a.id)&&suchPasst(a,q)).slice(0,20),b=[];
  for(const a of S.albums)if(gut(a))for(const p of a.photos){const t=bildTexte(a,p).find(t=>fold(t).includes(q));if(t)b.push([a,p,t])}
  return(b.length?`<h2>Bilder</h2><div class="list suchl">${b.slice(0,40).map(([a,p,t])=>`<button class="hit" data-act="bildhin|${a.id}|${p.id}"><img src="${url(p)}" alt="" loading="lazy"><span><b>${esc(t)}</b><small>${esc(a.title)}</small></span></button>`).join('')}</div>${b.length>40?`<p class="small tnote">Es gibt noch ${b.length-40} weitere. Schreib etwas mehr, dann werden es weniger.</p>`:''}`:'')
    +(alb.length?`<h2>${da.size||b.length?'Weitere Alben':'Alben'}</h2><div class="list suchl">${alb.map(a=>`<button class="hit" data-act="open|${a.id}">${covImg(a,'sq')}<span><b>${esc(a.title)}</b><small>${[a.ev?'Event':'Reise',a.arch?'im Archiv':'',dates(a)].filter(Boolean).map(esc).join(' · ')}</small></span></button>`).join('')}</div>`:'')}
Object.assign(PLACT,{bildhin(a,p){$('#q').blur();openAlbum(a);setTimeout(()=>cur?.id===a&&photoView(p),80)}});
