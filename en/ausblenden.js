// Fremde Bilder in gemeinsamen Alben ausblenden (Robin, 27.12.2026): Jeder darf es, wer das Album angelegt hat und wer beigetreten ist.
// Nur für einen selbst: a.aus = Kennungen der Bilder, geht nie über den Globum-Server. Die Bilder bleiben im Album, nur sehB (store.js) lässt sie weg
const fremdB=a=>a.by?[]:a.photos.filter(p=>p.by&&p.by!=='me'),ausN=a=>fremdB(a).filter(p=>istAus(a,p)).length;
function ausSetz(a,p,an){const l=(a.aus||[]).filter(i=>i!==p.id);if(an)l.push(p.id);if(l.length)a.aus=l;else delete a.aus;save()}
function ausWeg(a,p){ausSetz(a,p,true);toast('Hidden for you only. Undo',()=>{ausSetz(a,p,false);if(cur===a)drawAlbum();toast('It’s back')})}
function ausSheet(a){const l=[...fremdB(a)].sort((x,y)=>kt(x)-kt(y)),n=()=>{const z=ausN(a);return z?`${z} of ${l.length} hidden`:'No photos hidden'};
  const s=sheet('Hide photos',`<p class="small">Tap the photos you don’t want to see. This only applies to you, the others won’t notice. Tap again to bring a photo back.</p><p class="ausn" role="status">${n()}</p><div class="cgrid ausg">${l.map(p=>`<button data-do="p|${p.id}" aria-pressed="${istAus(a,p)}" aria-label="Photo by ${esc(first(p.by))}"><img src="${url(p)}" alt="" loading="lazy" decoding="async">${isVid(p)?`<i class="vb">${IC.play}</i>`:''}<i class="auz">${IC.unsh}</i></button>`).join('')}</div>`,
    {p(i){const p=l.find(x=>x.id===i);if(!p)return;const an=!istAus(a,p);ausSetz(a,p,an);$(`[data-do="p|${CSS.escape(i)}"]`,s.el)?.setAttribute('aria-pressed',an);$('.ausn',s.el).textContent=n()}},'');
  s.onclose=()=>{if(cur===a)drawAlbum();refresh()}}
