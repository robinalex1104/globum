// Quer auf dem Tablet und am PC (ab 1000 px Breite, Robin, 26.12.2026): Die Ränder sollen nicht leer sein.
// Aussehen in css/breit.css, dort steht dieselbe Grenze. Nur die Breite zählt: Die Tastatur ändert die Höhe und darf nichts umbauen
const BREIT=()=>innerWidth>=1000,FLINKS=440;
// Breite der Freundekarte: rechts neben der Liste
const wBreite=()=>BREIT()?($('#v-freunde')?.clientWidth||innerWidth)-FLINKS-40:Math.min(680,innerWidth);
const fZuletzt=()=>X().friends.map(u=>[u,lastOf(u)]).filter(x=>x[1]);
// Seitenspalte im Feed: die Post, darunter was als Nächstes kommt. Karte und Nachrichten standen hier kurz, die gibt es aber schon bei „Freunde“ (Robin, 27.12.2026).
// Die Spalte bleibt immer dieselbe, auch wenn der Feed neu gezeichnet wird: So bleiben Reiter und Rollstand erhalten
let postRechts=null;
function feedRand(el){const war=$('.frand',el);if(!BREIT()||EINF()){war?.remove();return}
  // Jeder Teil für sich: Klappt einer nicht, bleiben die anderen stehen (vorher war dann der ganze Rand leer)
  const heil=(f,sonst='')=>{try{return f()}catch(e){fehlerMerk(e);return sonst}},h=new Date,
  geb=heil(()=>gebListe().filter(([u])=>u!=='me').map(([u,md])=>{let y=h.getFullYear(),k=y+'-'+gebTag(md,y);if(k<today())k=++y+'-'+gebTag(md,y);return[k,u]}).filter(x=>D(x[0]+'T12:00')-h<45*DAY),[]),
  reisen=heil(()=>S.albums.filter(a=>!a.by&&!a.arch&&upc(a)&&a.from).map(a=>[a.from,null,a]),[]),
  bald=[...geb,...reisen].sort((p,q)=>p[0]<q[0]?-1:1).slice(0,4),
  t=heil(()=>bald.length?`<h3>Demnächst</h3>${bald.map(([k,u,a])=>heil(()=>a?`<div class="fr">${covImg(a,'frcov')}<button class="fgo" data-act="open|${a.id}"><span><b>${esc(a.title)}</b><small>${until(a)}</small></span></button></div>`:`<div class="fr">${avBtn(u)}<button class="fgo" data-act="prof|${u}"><span><b>${esc(usr(u).name)}</b><small>Geburtstag, ${fmt(k+'T12:00',{day:'numeric',month:'long'})}</small></span></button></div>`)).join('')}`:'');
  let r=postRechts;if(!r){r=document.createElement('aside');r.className='frand';r.innerHTML='<div class="shead"><h2>Post</h2><span class="sx"></span></div><div class="sin"></div><section></section>';r.addEventListener('scroll',()=>{if(r.isConnected)r._st=r.scrollTop},{passive:true});heil(()=>postBlatt({el:r,in:$('.sin',r),spalte:1}));postRechts=r}else heil(()=>r.redraw?.());
  malNeu($('section:last-child',r),t);if(war!==r){war?.remove();const st=r._st||0;el.append(r);r.scrollTop=st}}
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
