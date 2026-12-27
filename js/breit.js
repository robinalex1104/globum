// Quer auf dem Tablet und am PC (ab 1000 px Breite, Robin, 26.12.2026): Die Ränder sollen nicht leer sein.
// Aussehen in css/breit.css, dort steht dieselbe Grenze. Nur die Breite zählt: Die Tastatur ändert die Höhe und darf nichts umbauen
const BREIT=()=>innerWidth>=1000,FLINKS=440;
// Breite der Freundekarte: rechts neben der Liste, im Feed die Seitenspalte
const wBreite=()=>BREIT()?($('#v-freunde')?.clientWidth||innerWidth)-FLINKS-40:Math.min(680,innerWidth);
const fZuletzt=()=>X().friends.map(u=>[u,lastOf(u)]).filter(x=>x[1]);
// Seitenspalte im Feed: wo Freunde zuletzt waren, Nachrichten, was als Nächstes kommt
function feedRand(el){const war=$('.frand',el);if(!BREIT()||EINF()){war?.remove();return}
  // Jeder Teil für sich: Klappt einer nicht, bleiben die anderen stehen (vorher war dann der ganze Rand leer)
  const heil=(f,sonst='')=>{try{return f()}catch(e){fehlerMerk(e);return sonst}},at=heil(fZuletzt,[]),b=380,h=new Date,
  chats=heil(()=>[...X().friends,...Object.keys(X().gr||{})].map(k=>[k,grp(k)?grp(k).c?.at(-1):(X().chats[k]||[]).at(-1)]).filter(x=>x[1]).sort((p,q)=>(q[1].t||0)-(p[1].t||0)).slice(0,4),[]),
  geb=heil(()=>gebListe().filter(([u])=>u!=='me').map(([u,md])=>{let y=h.getFullYear(),k=y+'-'+gebTag(md,y);if(k<today())k=++y+'-'+gebTag(md,y);return[k,u]}).filter(x=>D(x[0]+'T12:00')-h<45*DAY),[]),
  reisen=heil(()=>S.albums.filter(a=>!a.by&&!a.arch&&upc(a)&&a.from).map(a=>[a.from,null,a]),[]),
  bald=[...geb,...reisen].sort((p,q)=>p[0]<q[0]?-1:1).slice(0,4),
  t=heil(()=>at.length?`<section><h3>Zuletzt unterwegs</h3><div class="where"><button class="wall" data-act="fmap" aria-label="Karte groß öffnen"><canvas></canvas></button><span class="zoomi">${IC.big}</span>${friendDots(at,b)}</div></section>`:'')
   +heil(()=>chats.length?`<section><h3>Nachrichten</h3>${chats.map(([k,m])=>heil(()=>{const g=grp(k);return`<div class="fr">${g?grAva(g):avBtn(k)}<button class="fgo" data-act="chat|${k}"><span><b>${esc(g?g.n:usr(k).name)}</b><small class="${neuIn(k)?'ung':''}">${vorschau(k,m)}</small></span></button></div>`})).join('')}</section>`:'')
   +heil(()=>bald.length?`<section><h3>Demnächst</h3>${bald.map(([k,u,a])=>heil(()=>a?`<div class="fr">${covImg(a,'frcov')}<button class="fgo" data-act="open|${a.id}"><span><b>${esc(a.title)}</b><small>${until(a)}</small></span></button></div>`:`<div class="fr">${avBtn(u)}<button class="fgo" data-act="prof|${u}"><span><b>${esc(usr(u).name)}</b><small>Geburtstag, ${fmt(k+'T12:00',{day:'numeric',month:'long'})}</small></span></button></div>`)).join('')}</section>`:'');
  if(!t){war?.remove();return}const r=war||document.createElement('aside');r.className='frand';const neu=malNeu(r,t);if(!war)el.append(r);const c=$('canvas',r);if(c&&WORLD.length&&(neu||!r._welt)){r._welt=1;requestAnimationFrame(()=>paintWorld(c,{}))}}
// Unter der großen Freundekarte: die letzte Reise von jedem
const freundReisen=at=>BREIT()&&!EINF()&&at.length?`<div class="fzul">${[...at].sort((p,q)=>span(p[1])[0]<span(q[1])[0]?1:-1).slice(0,6).map(([u,a])=>`<button data-act="prof|${u}"><span class="pic">${covImg(a,'','loading="lazy"')}${ava(u)}</span><b>${esc(a.title)}</b><small>${esc(first(u))}</small></button>`).join('')}</div>`:'';
// Ein Chat liegt bei „Freunde“ rechts neben der Liste: immer nur einer, und beim Reiterwechsel geht er zu
const chatsZu=()=>{if(BREIT())$$('#sheets>.scr.chat').forEach(e=>e.closeMe())};
// Post und Chats sind sonst ein Seitenfenster: Tippen daneben schließt es
document.addEventListener('click',e=>{const t=e.target;if(t.matches?.('.scr.chat,.scr.postl')&&BREIT()&&e.clientX<t.getBoundingClientRect().left){e.stopPropagation();t.closeMe()}},true);
// Beim Drehen nichts neu bauen, was schon da ist: Die Aufteilung macht breit.css, dazu kommen nur Seitenspalte und die Punkte auf der Karte
function freundPunkte(){const el=$('#v-freunde'),w=$('.frr .where',el);if(!w)return;const at=fZuletzt();$$(':scope>:is(.wln,.wav)',w).forEach(e=>e.remove());$('.zoomi',w).insertAdjacentHTML('afterend',friendDots(at));$('.fzul',el)?.remove();$('.frr',el).insertAdjacentHTML('beforeend',freundReisen(at));el._h=null}
{let alt=BREIT();addEventListener('resize',()=>{const n=BREIT();if(n===alt)return;alt=n;try{if(tab==='feed'&&n)feedRand($('#v-feed'));if(tab==='freunde')freundPunkte()}catch(e){fehlerMerk(e)}})}
// Weiche Farben eines Bilds hinter Album und Fensterplatz (.umfeld in breit.css). Die Adresse muss ganz sein, sonst sucht der Browser im Ordner css
const umfeld=(el,p)=>{const u=p&&url(p);el.classList.toggle('umfeld',!!u);if(u)el.style.setProperty('--bcov',`url("${new URL(u,location).href}")`)};
