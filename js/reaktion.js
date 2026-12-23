// Lange auf eine Nachricht drücken (am PC Rechtsklick): antworten, Sticker, kopieren, melden und Schnellauswahl. Doppelt tippen setzt „Yippie“.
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
// Kommt eine Reaktion an? true = war eine, dann ist sie keine Nachricht
function rkIn(e){const d=e.daten||{},r=/^rk:([\w.\/-]+):(\d+)$/.exec(d.re||'');if(!r)return false;const g=e.typ==='gchat',k=g?d.gr:e.von;if(isBlock(e.von))return true;const m=rkSuch(k,ichIn(r[1]),+r[2]);if(!m)return true;
  const s=STAMPS[d.st]?d.st:'';rkTrag(m,e.von,s);if(m.me&&s&&!chatOffen(k)&&!(g?grp(k)?.stumm:isMute(e.von)))toast(`${first(e.von)} hat mit „${STAMPS[s][0]}“ reagiert`);return true}
const rkTx=m=>m.x||(m.alb||m.at?'Album „'+(m.alb&&album(m.alb)?.title||m.at||'')+'“':m.st&&STAMPS[m.st]?'Stempel „'+STAMPS[m.st][0]+'“':'Nachricht'),rkKurz=(x,n)=>x.length>n?x.slice(0,n-2)+' …':x;
IC.antw=I('<path d="M9.500 6 4 11.500 9.500 17M4.500 11.500H14a6 6 0 0 1 6 6v1"/>');IC.kopi=I('<rect x="8.500" y="8.500" width="11.500" height="12" rx="2.500"/><path d="M15.500 8.500V6A2.500 2.500 0 0 0 13 3.500H6.500A2.500 2.500 0 0 0 4 6v7a2.500 2.500 0 0 0 2.500 2.500h2"/>');
// Das Menü zu einer Nachricht. alle = alle Sticker statt der Schnellauswahl
function rkSheet(k,m){const g=grp(k),mein=m.rk?.me,l=rkListe(m),geht=!g?.weg,wer=m.by||k,x=rkTx(m),knopf=st=>`<button data-do="st|${st}" class="${mein===st?'on':''}" aria-pressed="${mein===st}">${stampSVG(st)}<span>${STAMPS[st][0]}</span></button>`,
    li=(d,i,n)=>`<button class="li" data-do="${d}">${i}<span>${n}</span></button>`,schnell=[...new Set([...(mein?[mein]:[]),...REAK])].slice(0,5);
  const draw=alle=>s.draw(`<p class="rkq">${esc(rkKurz(x,90))}</p>${alle?`<div class="rkg">${REAK.map(knopf).join('')}</div>`:`<div class="list">${geht?li('aw',IC.antw,'Antworten')+li('alle',IC.stamp,'Sticker hinzufügen'):''}${m.x?li('kop',IC.kopi,'Kopieren'):''}${m.me?'':li('meld',IC.flagr,'Melden')}</div>${geht?`<div class="rkg rkz">${schnell.map(knopf).join('')}</div>`:''}${l.length&&g?`<h3 class="fsh">Reaktionen</h3><div class="list">${l.map(([u,st])=>`<div class="li">${ava(u)}<span>${isMe(u)?'Du':esc(usr(u).name)}<small class="small">${STAMPS[st][0]}</small></span>${stampSVG(st,'mid')}</div>`).join('')}</div>`:''}`}${mein&&geht?`<button class="btn ghost" data-do="st|${mein}">Reaktion entfernen</button>`:''}`);
  const s=sheet('Nachricht','',{st(y){s.close();rkSetz(k,m,y)},alle(){s.title('Sticker hinzufügen');draw(1);s.in.scrollTop=0},aw(){s.close();$$('.scr.chat').find(e=>e.dataset.k===k)?.antworte(m)},
    meld(){s.close();reportSheet('user','chat:'+m.t,wer,null,x)},
    async kop(){let ok=true;try{await navigator.clipboard.writeText(m.x)}catch(e){const f=document.createElement('textarea');f.value=m.x;f.className='vh';s.in.append(f);f.select();ok=document.execCommand('copy')}toast(ok?'Kopiert':'Kopieren hat nicht geklappt');s.close()}});draw()}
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
// Lange drücken im Chat. el = Bereich mit den Nachrichten
function rkDruck(el,k){let tm=0,p=null,auf=false;
  const von=e=>{const b=e.target.closest?.('.msg[data-m]');if(!b||e.target.closest('.mby,time'))return null;const[w,t]=b.dataset.m.split('|');return rkSuch(k,w,+t)},
    halt=()=>{clearTimeout(tm);p=null;$$('.msg.druck',el).forEach(x=>x.classList.remove('druck'))},
    zeig=m=>{halt();if($('#sheets .sheet'))return;navigator.vibrate?.(15);rkSheet(k,m)};
  el.addEventListener('touchstart',e=>{halt();auf=false;if(e.touches.length>1)return;const m=von(e);if(!m)return;const t=e.touches[0];p=[t.clientX,t.clientY];e.target.closest('.msg').classList.add('druck');tm=setTimeout(()=>{auf=true;zeig(m)},430)},{passive:true});
  el.addEventListener('touchmove',e=>{const t=e.touches[0];if(p&&Math.hypot(t.clientX-p[0],t.clientY-p[1])>9)halt()},{passive:true});
  // Nach dem langen Drücken darf das Loslassen nichts mehr antippen
  el.addEventListener('touchend',e=>{if(auf&&e.cancelable)e.preventDefault();auf=false;halt()},{passive:false});el.addEventListener('touchcancel',halt);
  el.addEventListener('contextmenu',e=>{const m=von(e);if(!m)return;e.preventDefault();if(!auf&&!p)zeig(m)});
  // Doppelt tippen: „Yippie“, noch einmal doppelt nimmt es zurück
  let dt=0,dm='';el.addEventListener('click',e=>{const m=von(e);if(!m)return;if(e.target.closest('[data-rk]'))return rkSheet(k,m);if(e.target.closest('button,a'))return;const id=e.target.closest('.msg').dataset.m,t=Date.now();if(dm===id&&t-dt<350){dt=0;if(!grp(k)?.weg){navigator.vibrate?.(12);rkSetz(k,m,'yippie')}}else{dt=t;dm=id}})}
