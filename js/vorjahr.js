// „Heute vor einem Jahr“ in der Post (Robin, 27.12.2026): höchstens ein Eintrag am Tag und nur, wenn heute vor einem oder mehreren Jahren eine Reise begann oder ein Favorit entstand.
// Der Reisebeginn führt ins Album, ein Favorit direkt zum Bild. Alles entsteht auf dem Gerät. Abschalten: Einstellungen, Benachrichtigungen (HW().v)
function vorFund(jetzt=new Date){const h=dayKey(+jetzt),tag=h.slice(5),y0=+h.slice(0,4),l=[];for(const a of S.albums){if(a.by||a.arch||upc(a)||!a.photos.length)continue;
  const s=span(a)?.[0]?.slice(0,10);if(s?.slice(5)===tag&&+s.slice(0,4)<y0)l.push({alb:a.id,j:y0-+s.slice(0,4),r:0});
  for(const p of a.photos)if(p.fav&&url(p)&&!istAus(a,p)){const k=dayKey(p.t);if(k.slice(5)===tag&&+k.slice(0,4)<y0)l.push({alb:a.id,p:p.id,j:y0-+k.slice(0,4),r:1})}}
  return l.sort((x,z)=>x.r-z.r||x.j-z.j)[0]}
const vorDa=n=>{const a=S.albums.find(a=>a.id===n.alb);return!!a&&(!n.p||a.photos.some(p=>p.id===n.p&&!istAus(a,p)))};
const vorName=n=>{const h=dayKey(n.t)===dayKey(Date.now());return n.j===1?h?'Heute vor einem Jahr':'Vor einem Jahr':h?`Heute vor ${n.j} Jahren`:`Vor ${n.j} Jahren`};
const vorText=n=>{const a=album(n.alb),t=esc(a?.title||'');return n.p?`ist ein Favorit aus „${t}“ entstanden`:a?.ev?`war „${t}“`:`begann deine Reise „${t}“`};
const vorBild=n=>{const p=album(n.alb)?.photos.find(p=>p.id===n.p);return p?`<img class="sq" src="${url(p)}" alt="">`:covImg(album(n.alb),'sq')};
function vorMelde(jetzt=new Date){const id='vj-'+dayKey(+jetzt),x=X();if(!x||HW().v===0||S.vorT===id)return;S.vorT=id;const f=vorFund(jetzt);x.nx=(x.nx||[]).filter(n=>n.k!=='vorjahr'||+jetzt-n.t<7*DAY);
  if(f&&!x.nx.some(n=>n.id===id)){x.nx.push({id,by:'me',k:'vorjahr',alb:f.alb,j:f.j,...(f.p?{p:f.p}:{}),t:+jetzt});if(tab==='feed'&&!cur)drawFeed()}save()}
function vorAuf(n){openAlbum(n.alb);if(n.p&&cur?.id===n.alb)photoView(n.p)}
