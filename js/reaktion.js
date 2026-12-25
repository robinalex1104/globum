// Lange auf eine Nachricht drücken (am PC Rechtsklick): kleines Menü mit antworten, Sticker, kopieren, melden und Schnellauswahl. Doppelt tippen setzt „Yippie“.
// Reaktionen: Jede Person hat je Nachricht eine Reaktion, steht in m.rk[Person].
// Unterwegs ist eine Reaktion eine Chat-Nachricht mit re="rk:<wer die Nachricht schrieb>:<ihre Zeit>" und dem Sticker in st, "weg" nimmt sie zurück. So braucht der Server nichts Neues.
// Diese Sticker gibt es nur im Chat, unter Reisen bleiben die fünf Stempel (POSTST)
const POSTST=Object.keys(STAMPS);
Object.assign(STAMPS,{
  super:['Super','#b07a10','<path d="M41 35h18v10a9 9 0 0 1-18 0zM41 38h-6.500c0 7 2.500 10 7.500 10.500M59 38h6.500c0 7-2.500 10-7.500 10.500M50 54v9M42 65h16"/>'],
  haha:['Haha','#c2562d','<path d="M37 45c1.500-4 6.500-4 8 0M55 45c1.500-4 6.500-4 8 0M36 53h28c-1 9-7 13.500-14 13.500S37 62 36 53z"/>'],
  wow:['Wow','#1f7a8c','<path d="M36 37c2-2.500 5-3 8-2M64 37c-2-2.500-5-3-8-2M41 45v2M59 45v2"/><ellipse cx="50" cy="59" rx="5.500" ry="7.500"/>'],
  yippie:['Yippie','#a8327a','<path d="M34 67l9-24 15 15zM54 42c1-4-1-6-1-9M59 47c4-2 5-6 10-7M61 54c3-1 5 1 8 0M62 35v.1M68 47v.1"/>'],
  passt:['Passt','#2d7a4b','<path d="M36 51l10 10 19-21"/>'],
  dabei:['Bin dabei','#1f5c99','<path d="M38 67V48a12 12 0 0 1 24 0v19zM45 37v-2a5 5 0 0 1 10 0v2M43.500 67V56h13v11M46 47h8"/>'],
  danke:['Danke','#8a3f93','<circle cx="50" cy="42" r="3.500"/><circle cx="50" cy="34" r="4.500"/><circle cx="57.800" cy="39.500" r="4.500"/><circle cx="54.800" cy="48.700" r="4.500"/><circle cx="45.200" cy="48.700" r="4.500"/><circle cx="42.200" cy="39.500" r="4.500"/><path d="M50 54v14M50 64c5-1 8-3 9-8"/>'],
  lecker:['Lecker','#b5475f','<path d="M40 49h20L50 69zM40 49a10 10 0 0 1 20 0M46 49l7 12M54 49l-2 5"/>'],
  ohnein:['Oh nein','#56657a','<path d="M40 52a7 7 0 0 1 1-14 10 10 0 0 1 19 2 6 6 0 0 1 0 12zM43 58l-2 6M51 58l-2 6M59 58l-2 6"/>']});
const REAK=['yippie','super','haha','wow','passt','dabei','danke','lecker','ohnein',...POSTST];
let rkNeu=null;
const rkRoh=k=>grp(k)?.c||X().chats[k]||[],rkSuch=(k,wer,t)=>rkRoh(k).find(x=>x.t===t&&!x.sys&&(wer==='me'?x.me:!x.me&&(!x.by||!wer||x.by===wer))),
  rkListe=m=>Object.entries(m.rk||{}).filter(([u,s])=>STAMPS[s]&&(isMe(u)||!isBlock(u))),
  // Neue Reaktion einer Person eintragen, s leer = keine mehr
  rkTrag=(m,u,s)=>{const l=Object.entries(m.rk||{}).filter(([v])=>v!==u);if(s)l.push([u,s]);m.rk=l.length?Object.fromEntries(l):undefined};
// Unter der Blase: gleiche Sticker zusammen, ab zwei mit Zahl
function rkHTML(m,neu){const l=rkListe(m);if(!l.length)return'';const z={};for(const[u,s]of l)(z[s]||=[]).push(u);
  return`<button class="rks" data-rk aria-label="Reaktionen: ${esc(l.map(([u,s])=>`${isMe(u)?'du':first(u)} „${STAMPS[s][0]}“`).join(', '))}">${Object.entries(z).map(([s,u])=>`<i class="${neu===s?'neu':''}">${stampSVG(s,'tiny')}${u.length>1?`<b>${u.length}</b>`:''}</i>`).join('')}</button>`}
function rkSetz(k,m,s){if(s===m.rk?.me)s='';rkTrag(m,'me',s);save();rkNeu=s?{t:m.t,s}:null;chatNeu(k);rkNeu=null;
  const g=grp(k);if(!S.netOn||!NETP()||NSV<3||(g?!grNetz(k)||g.weg:!isNet(k)))return;const wer=m.me?NETP().id:m.by||k;netTun(g?'gchat':'chat',g?null:k,{x:'',t:Date.now(),st:s||'weg',re:`rk:${wer}:${m.t}`,...(g?{gr:k}:{})})}
// Eigene Nachricht löschen: höchstens 15 Minuten lang und nur, solange sie niemand gelesen hat.
// Unterwegs eine Reaktion mit st="weg" und x="-weg". War sie beim Empfänger doch schon gelesen, schickt sein Gerät x="-da" zurück und sie erscheint wieder
const WEGZEIT=15*6e4,wegGeht=(k,m)=>m.me&&!m.sys&&!grp(k)?.weg&&Date.now()-m.t<WEGZEIT&&!gesehenVon(k,m).length;
let wegGleich=new Set; // mit derselben Abholung schon wieder gelöscht, erscheint gar nicht erst
const wegSammel=l=>{wegGleich=new Set((l||[]).filter(e=>e.daten?.x==='-weg'&&wegGilt(e)).map(e=>e.von+'|'+e.daten.re.split(':')[2]))},wegGilt=e=>{const r=/^rk:([\w.\/-]+):(\d+)$/.exec(e.daten.re||'');return!!r&&r[1]===e.von&&(+e.daten.t||e.t)-r[2]<WEGZEIT+5e3};
async function msgWeg(k,m){const g=grp(k),netz=S.netOn&&NETP()&&(g?grNetz(k):isNet(k));
  // Erst nachsehen, ob sie gerade gelesen wurde
  if(netz)await netPoll();if(!rkRoh(k).includes(m))return;
  if(!wegGeht(k,m)){chatNeu(k);return toast(gesehenVon(k,m).length?'Die Nachricht wurde schon gelesen und bleibt stehen':'Löschen geht nur in den ersten 15 Minuten')}
  const l=rkRoh(k);l.splice(l.indexOf(m),1);X().cweg=[...(X().cweg||[]).filter(w=>Date.now()-w.z<6048e5),{k,m,z:Date.now()}].slice(-30);
  if(netz){const n=NETP(),box=n.outbox||[],i=box.findIndex(x=>/^g?chat$/.test(x.typ)&&x.daten.t===m.t&&!/^rk:/.test(x.daten.re||''));
    // Noch gar nicht verschickt: einfach aus der Warteschlange nehmen
    if(i>=0)box.splice(i,1);else netTun(g?'gchat':'chat',g?null:k,{x:'-weg',t:Date.now(),st:'weg',re:`rk:${n.id}:${m.t}`,...(g?{gr:k}:{})});
    if(m.p){n.auf=(n.auf||[]).filter(x=>x.ort!==m.p);n.outbox=(n.outbox||[]).filter(x=>!(x.typ==='beitrag'&&x.daten.id===m.p));if(i<0)netTun('loeschen',null,{post:m.p})}}
  save();chatNeu(k);toast('Nachricht gelöscht')}
// Kommt eine Reaktion an? true = war eine, dann ist sie keine Nachricht
function rkIn(e){const d=e.daten||{},r=/^rk:([\w.\/-]+):(\d+)$/.exec(d.re||'');if(!r)return false;const g=e.typ==='gchat',k=g?d.gr:e.von;if(isBlock(e.von))return true;const m=rkSuch(k,ichIn(r[1]),+r[2]);
  if(d.x==='-da'){const w=ichIn(r[1])==='me'&&(X().cweg||[]).find(w=>w.k===k&&w.m.t===+r[2]);if(w){X().cweg=X().cweg.filter(x=>x!==w);const l=rkRoh(k);l.push(w.m);l.sort((a,b)=>a.t-b.t);toast(`${first(e.von)} hatte die Nachricht schon gelesen, sie bleibt stehen`)}return true}
  if(!m)return true;
  if(d.x==='-weg'){if(!wegGilt(e))return true;if((X().gel?.[k]||0)>=m.t)netTun(g?'gchat':'chat',g?null:k,{x:'-da',t:Date.now(),st:'weg',re:d.re,...(g?{gr:k}:{})});else{const l=rkRoh(k);l.splice(l.indexOf(m),1)}return true}
  if(/^-um:/.test(d.x||'')){umIn(m,e.von,d.x,k);return true}
  const s=STAMPS[d.st]?d.st:'';rkTrag(m,e.von,s);if(m.me&&s&&!chatOffen(k)&&!(g?grp(k)?.stumm:isMute(e.von)))toast(`${first(e.von)} hat mit „${STAMPS[s][0]}“ reagiert`,()=>chatScreen(k));return true}
const rkTx=m=>m.x||(m.alb||m.at?'Album „'+(m.alb&&album(m.alb)?.title||m.at||'')+'“':m.st&&STAMPS[m.st]?'Stempel „'+STAMPS[m.st][0]+'“':'Nachricht'),rkKurz=(x,n)=>x.length>n?x.slice(0,n-2)+' …':x;
IC.antw=I('<path d="M9.500 6 4 11.500 9.500 17M4.500 11.500H14a6 6 0 0 1 6 6v1"/>');IC.kopi=I('<rect x="8.500" y="8.500" width="11.500" height="12" rx="2.500"/><path d="M15.500 8.500V6A2.500 2.500 0 0 0 13 3.500H6.500A2.500 2.500 0 0 0 4 6v7a2.500 2.500 0 0 0 2.500 2.500h2"/>');
// Kleines Menü direkt an der Nachricht. alle = alle Sticker statt der Schnellauswahl
function rkSheet(k,m){const g=grp(k),geht=!g?.weg,wer=m.by||k,x=rkTx(m),id=(m.me?'me':m.by||'')+'|'+m.t,vor=document.activeElement,w=document.createElement('div');let alle=false,da=false;
  w.className='rkw '+(m.me?'me':'');w.innerHTML='<div class="rkp" role="dialog" aria-modal="true" aria-label="Nachricht" tabindex="-1"></div>';const pop=$('.rkp',w);
  const li=(d,i,n)=>`<button class="li" data-do="${d}">${i}<span>${n}</span></button>`,
    inhalt=()=>{const mein=m.rk?.me,l=rkListe(m),knopf=st=>`<button data-do="st|${st}" class="${mein===st?'on':''}" aria-pressed="${mein===st}" aria-label="${STAMPS[st][0]}">${stampSVG(st,alle?'':'mid')}${alle?`<span>${STAMPS[st][0]}</span>`:''}</button>`;
      return alle?`<div class="rkg">${REAK.map(knopf).join('')}</div>`:`${geht?li('aw',IC.antw,'Antworten')+li('alle',IC.stamp,'Sticker hinzufügen'):''}${m.x?li('kop',IC.kopi,'Kopieren'):''}${m.me?wegGeht(k,m)?li('weg',IC.bin,'Löschen'):'':li('meld',IC.flagr,'Melden')}${mein&&geht?li('st|'+mein,IC.x,'Reaktion entfernen'):''}${geht?`<div class="rkz">${[...new Set([...(mein?[mein]:[]),...REAK])].slice(0,5).map(knopf).join('')}</div>`:''}${l.length&&g?`<div class="rkl">${l.map(([u,st])=>`<div>${ava(u)}<span>${isMe(u)?'Du':esc(first(u))}</span>${stampSVG(st,'tiny')}<small>${STAMPS[st][0]}</small></div>`).join('')}</div>`:''}`};
  // Unter die Nachricht, wenn dort Platz ist, sonst darüber, sonst so weit unten wie möglich
  const lege=()=>{const c=$$('.scr.chat').find(e=>e.dataset.k===k),n=c&&$$('.msg[data-m]',c).find(e=>e.dataset.m===id),b=n&&($('.mz>.mst,.mz>.bl,.mz>p,.mz>.alb,.mz>.stp',n)||n).getBoundingClientRect(),h=pop.offsetHeight,W=pop.offsetWidth,H=innerHeight,r=b||{left:innerWidth/2-W/2,right:innerWidth/2+W/2,top:H/2,bottom:H/2-h/2},u=n&&$('.rks',n)?22:7;
    const ob=r.bottom+u+h<=H-12?r.bottom+u:r.top-7-h>=12?r.top-7-h:Math.max(12,H-h-12);pop.style.left=Math.max(12,Math.min(innerWidth-W-12,m.me?r.right-W:r.left))+'px';pop.style.top=ob+'px';pop.style.transformOrigin=(m.me?'right ':'left ')+(ob>=r.bottom?'top':'bottom')};
  const zeig=()=>{const a=da&&pop.getBoundingClientRect();pop.innerHTML=inhalt();lege();if(a&&!calm.matches){const b=pop.getBoundingClientRect();pop.animate([{top:a.top+'px',height:a.height+'px',overflow:'hidden'},{top:b.top+'px',height:b.height+'px',overflow:'hidden'}],{duration:200,easing:'ease-out'})}da=true};
  const zu=()=>{if(w.dataset.zu)return;w.dataset.zu=1;removeEventListener('resize',lege);w.remove();if(!calm.matches){const c=w.cloneNode(true);c.inert=true;c.setAttribute('aria-hidden','true');c.classList.add('weg');document.body.append(c);setTimeout(()=>c.remove(),150)}vor?.isConnected&&vor.id!=='chi'&&vor.focus?.({preventScroll:true})};
  const tu={weg(){zu();msgWeg(k,m)},st(y){zu();rkSetz(k,m,y)},alle(){alle=true;zeig()},aw(){zu();$$('.scr.chat').find(e=>e.dataset.k===k)?.antworte(m)},meld(){zu();reportSheet('user','chat:'+m.t,wer,null,x)},
    async kop(){let ok=true;try{await navigator.clipboard.writeText(m.x)}catch(e){const f=document.createElement('textarea');f.value=m.x;f.className='vh';pop.append(f);f.select();ok=document.execCommand('copy')}toast(ok?'Kopiert':'Kopieren hat nicht geklappt');zu()}};
  // Zurück-Taste: von allen Stickern erst zum Menü
  w.closeMe=()=>{if(alle){alle=false;zeig()}else zu()};w.addEventListener('click',e=>{if(e.target===w)return zu();const b=e.target.closest('[data-do]');if(!b)return;e.stopPropagation();const[f,a]=b.dataset.do.split('|');tu[f]?.(a)});
  w.addEventListener('contextmenu',e=>e.preventDefault());w.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();w.closeMe()}});
  $('#sheets').append(w);zeig();addEventListener('resize',lege);pop.focus({preventScroll:true})}
// Antworten: re="aw:<wer die Nachricht schrieb>:<ihre Zeit>". Der Text der alten Nachricht reist nicht mit, jedes Gerät hat ihn schon
const awRe=(k,m)=>`aw:${m.me?'me':m.by||k}:${m.t}`,awNetz=re=>String(re).replace(/^aw:me:/,()=>`aw:${NETP().id}:`),
  awZu=(k,re)=>{const r=/^aw:([\w.\/-]+):(\d+)$/.exec(re||'');if(!r)return null;const wer=r[1]===NETP()?.id?'me':r[1],m=rkSuch(k,wer,+r[2]);return m&&!isBlock(m.by||'')?m:null},awVon=(k,m)=>m.me?'Du':first(m.by||k);
const awHTML=(k,re)=>{const m=awZu(k,re);return m?`<button class="awz" data-aw="${m.me?'me':m.by||''}|${m.t}"><b>${IC.antw}${esc(awVon(k,m))}</b><span>${esc(rkKurz(rkTx(m),120))}</span></button>`:'<div class="awz"><span>Ältere Nachricht</span></div>'};
// Leiste über dem Eingabefeld, solange man auf etwas antwortet
function awLeiste(el,k){let ziel=null;const z=()=>{const l=$('.sin',el),unten=l.scrollHeight-l.scrollTop-l.clientHeight<60;$('.awl',el)?.remove();if(ziel)$('.cin',el).insertAdjacentHTML('beforebegin',`<div class="awl"><div class="awz"><b>${IC.antw}${ziel.me?'Antwort an dich selbst':'Antwort an '+esc(awVon(k,ziel))}</b><span>${esc(rkKurz(rkTx(ziel),120))}</span></div><button class="x" data-awx aria-label="Doch nicht antworten">${IC.x}</button></div>`);if(unten)l.scrollTop=l.scrollHeight};
  el.antworte=m=>{ziel=m;z();$('#chi',el).focus()};el.addEventListener('click',e=>{if(e.target.closest('[data-awx]')){ziel=null;z();return}
    const b=e.target.closest('button[data-aw]');if(!b)return;const n=$$('.msg[data-m]',el).find(x=>x.dataset.m===b.dataset.aw);if(!n)return;n.scrollIntoView({block:'center',behavior:calm.matches?'auto':'smooth'});n.classList.remove('awda');void n.offsetWidth;n.classList.add('awda')});
  // Beim Senden abholen: danach ist die Leiste wieder weg
  return()=>{if(!ziel)return{};const re=awRe(k,ziel);ziel=null;z();return{re}}}
// Lange drücken öffnet das Menü. Zur Mitte wischen antwortet: fremde Nachrichten nach rechts, eigene nach links. el = Bereich mit den Nachrichten
const WISCH=54;
function rkDruck(el,k){let tm=0,p=null,auf=false,z=null;
  const von=e=>{const b=e.target.closest?.('.msg[data-m]');if(!b||e.target.closest('.mby,time'))return null;const[w,t]=b.dataset.m.split('|');return rkSuch(k,w,+t)},
    halt=()=>{clearTimeout(tm);$$('.msg.druck',el).forEach(x=>x.classList.remove('druck'))},
    los=()=>{if(!z)return;const{n,d}=z;z=null;n.style.transform='';$('.wz',n)?.classList.add('weg');if(d&&!calm.matches)n.animate([{transform:`translateX(${d}px)`},{transform:'none'}],{duration:220,easing:'cubic-bezier(.2,.9,.3,1)'});setTimeout(()=>{if(z?.n!==n)$('.wz',n)?.remove()},220)},
    zeig=m=>{halt();if($('#sheets>.back,#sheets>.rkw'))return;navigator.vibrate?.(15);rkSheet(k,m)};
  el.addEventListener('touchstart',e=>{halt();los();p=null;auf=false;if(e.touches.length>1)return;const m=von(e);if(!m)return;const t=e.touches[0],n=e.target.closest('.msg');p={x:t.clientX,y:t.clientY,m,n};n.classList.add('druck');tm=setTimeout(()=>{auf=true;p=null;zeig(m)},430)},{passive:true});
  el.addEventListener('touchmove',e=>{const t=e.touches[0];if(!p&&!z)return;const q=z||p,dx=t.clientX-q.x,dy=t.clientY-q.y,s=q.m.me?-1:1;
    if(!z){if(Math.hypot(dx,dy)<=9)return;halt();if(dx*s<=0||Math.abs(dx)<Math.abs(dy)*1.3||grp(k)?.weg||e.touches.length>1){p=null;return}
      z={...p,x:t.clientX,d:0,reif:false};p=null;$('.wz',z.n)?.remove();z.n.insertAdjacentHTML('beforeend',`<i class="wz" aria-hidden="true">${IC.antw}</i>`);if(e.cancelable)e.preventDefault();return}
    if(e.cancelable)e.preventDefault();const r=Math.max(0,dx*s),g=r<WISCH?r:WISCH+(r-WISCH)*.25;z.d=Math.min(g,WISCH+22)*s;z.n.style.transform=`translateX(${z.d}px)`;const i=$('.wz',z.n);if(i)i.style.opacity=Math.min(1,g/WISCH);const reif=r>=WISCH;if(reif!==z.reif){z.reif=reif;i?.classList.toggle('reif',reif);if(reif)navigator.vibrate?.(12)}},{passive:false});
  // Nach langem Drücken oder Wischen darf das Loslassen nichts mehr antippen
  el.addEventListener('touchend',e=>{if((auf||z)&&e.cancelable)e.preventDefault();const f=z;auf=false;p=null;halt();los();if(f?.reif)el.closest('.scr')?.antworte(f.m)},{passive:false});el.addEventListener('touchcancel',()=>{p=null;halt();los()});
  el.addEventListener('contextmenu',e=>{const m=von(e);if(!m)return;e.preventDefault();if(!auf&&!p&&!z)zeig(m)});
  // Doppelt tippen: „Yippie“, noch einmal doppelt nimmt es zurück
  let dt=0,dm='';el.addEventListener('click',e=>{const m=von(e);if(!m)return;if(e.target.closest('[data-rk]'))return rkSheet(k,m);if(e.target.closest('button,a'))return;const id=e.target.closest('.msg').dataset.m,t=Date.now();if(dm===id&&t-dt<350){dt=0;if(!grp(k)?.weg){navigator.vibrate?.(12);rkSetz(k,m,'yippie')}}else{dt=t;dm=id}})}
