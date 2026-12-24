// Gesperrtes Konto: Der Server lässt nur noch den Entsperrungsantrag durch (nachtrag-sperre.sql). Hier steht, was die Person sieht.
// Eigene Alben, Karte und Pass gehen weiter, alles mit anderen ist zu. X().zu = {id, grund, x, t, antrag}, gilt nur für das Konto, das gesperrt wurde
const sperrDa=()=>!!(X()?.zu&&S.netOn&&X().zu.id===NETP()?.id);
let sperrT=0,sperrTx='',sperrFragt=false;
// Der Server hat eine Anfrage wegen der Sperre abgelehnt (sbRpc in supa.js)
function sperrAn(){if(sperrDa()||!NETP())return;X().zu={id:NETP().id};sperrT=0;save();sperrFrag(true)}
// Etwa alle 20 Sekunden nachsehen, ob es etwas Neues gibt
async function sperrFrag(neu){if(sperrFragt||!neu&&Date.now()-sperrT<2e4)return;sperrFragt=true;sperrT=Date.now();
  try{const r=await sbRpc('entsperr_stand');if(!sperrDa())return;if(!r.ok){if(r.status===401&&!sbSess)supaLost();if(!X().zu.grund&&neu)sperrZeig();return}
    if(r.frei){delete X().zu;save();$$('#sheets>.sperrs').forEach(e=>e.closeMe());sperrNeu();toast('Dein Konto ist wieder frei');netPoll();return}
    const z=X().zu,alt=JSON.stringify([z.grund,z.x,z.t,z.antrag]),erst=!z.grund,vor=z.antrag?.stand;Object.assign(z,{grund:String(r.grund||''),x:String(r.x||''),t:+r.t||0,antrag:r.antrag||null});
    if(JSON.stringify([z.grund,z.x,z.t,z.antrag])!==alt){save();sperrNeu()}
    if(erst)sperrZeig();else if(vor==='offen'&&z.antrag?.stand==='nein'&&!$('#sheets>.sperrs'))toast('Dein Entsperrungsantrag wurde beantwortet',()=>sperrScreen())}finally{sperrFragt=false}}
function sperrNeu(){drawFeed();drawFriends();if(tab==='profil')drawProfile();$$('#sheets>.sperrs').forEach(e=>e.redraw?.())}
// Beim ersten Mal: offene Chats und Profile schließen und den Bildschirm zeigen
function sperrZeig(){if($('.sperrs,.intro,.splash'))return;$$('#sheets>.scr,#sheets>.back').forEach(e=>e.closeMe?.());$$('#sheets>.scr.chat').forEach(e=>e.remove());sperrNeu();sperrScreen()}
const sperrTag=t=>fmt(t,{day:'numeric',month:'long',year:'numeric'});
function sperrHTML(){const z=X().zu,a=z.antrag,wieder=a?.stand==='nein'&&Date.now()>=a.ab,form=!a||wieder;
  return`<div class="sperrk"><i class="sperri" aria-hidden="true">${IC.lock}</i><h2>Dein Konto ist gesperrt</h2><p>${z.t?`Seit dem ${sperrTag(z.t)}. `:''}Du kannst Freunden gerade nichts schicken und bekommst nichts von ihnen. Deine Alben auf diesem Gerät bleiben dir.</p>
  ${z.grund?`<div class="warng"><small>Grund</small><b>${esc(z.grund)}</b>${z.x?`<p>${esc(z.x)}</p>`:''}</div>`:''}
  ${a?.stand==='offen'?`<div class="sperra"><h3>Dein Antrag ist angekommen</h3><p>Das Team von ${APPN} prüft ihn. Die Antwort steht dann hier.</p><blockquote>${esc(a.x)}<small class="small">Abgeschickt am ${sperrTag(a.t)}</small></blockquote></div>`:''}
  ${a?.stand==='nein'?`<div class="sperra"><h3>Dein Antrag wurde abgelehnt</h3>${a.antwort?`<p class="sperrw">${esc(a.antwort)}</p>`:'<p>Das Konto bleibt vorerst gesperrt.</p>'}${wieder?'':`<p class="small">Ab dem ${sperrTag(a.ab)} kannst du einen neuen Antrag stellen.</p>`}</div>`:''}
  ${form?`<div class="sperra"><h3>${wieder?'Neuer Antrag':'Entsperrung beantragen'}</h3><label class="f cnt"><span>Warum sollen wir dein Konto wieder freigeben?</span><textarea id="spx" class="inp" rows="6" maxlength="1000">${esc(sperrTx)}</textarea>${counter(sperrTx,1000)}</label><small class="rerr" id="spe" role="alert" hidden></small><button class="btn" data-sp="go">Antrag abschicken</button><p class="small">Lesen kann ihn nur das Team von ${APPN}.</p></div>`:''}
  <button class="btn ghost" data-sp="regeln">Nutzungsbedingungen lesen</button></div>`}
function sperrScreen(){if(!sperrDa()||$('#sheets>.sperrs'))return;const s=page_('Dein Konto','','sperrs');let busy=false;const draw=()=>{if(sperrDa())s.in.innerHTML=sperrHTML()};s.el.redraw=draw;
  const err=x=>{const e=$('#spe',s.el);if(e){e.hidden=!x;e.textContent=x}};
  s.in.oninput=e=>{if(e.target.id==='spx'){sperrTx=e.target.value;err('')}};
  s.in.onclick=async e=>{const b=e.target.closest('[data-sp]');if(!b)return;if(b.dataset.sp==='regeln')return rechtSheet('nutzung');if(busy)return;const x=sperrTx.trim();if(x.length<20){err('Bitte schreib mindestens 20 Zeichen, damit das Team dich versteht');return $('#spx',s.el)?.focus()}
    busy=true;b.disabled=true;const r=await sbRpc('entsperr_antrag',{x});busy=false;b.disabled=false;if(r.ok||r.status===409){sperrTx='';if(r.ok)toast('Dein Antrag ist abgeschickt');return sperrFrag(true)}err(r.status===0?'Gerade keine Verbindung. Bitte gleich nochmal versuchen':r.fehler||'Das hat nicht geklappt')};draw();return s}
// Statt Feed und Freundesliste steht dort nur eine Karte
const sperrKarte=t=>{const a=X().zu.antrag;return`<div class="uhead"><h1>${t}</h1></div><div class="sperrk"><i class="sperri" aria-hidden="true">${IC.lock}</i><h2>Dein Konto ist gesperrt</h2><p>${a?.stand==='offen'?'Dein Entsperrungsantrag wird geprüft.':'Hier ist gerade nichts zu sehen. Du kannst beantragen, dass wir dein Konto wieder freigeben.'}</p><button class="btn" data-act="sperre">${a?.stand==='offen'?'Antrag ansehen':'Grund und Antrag'}</button></div>`};
(()=>{const feed=drawFeed,fr=drawFriends,poll=netPoll,tun=netTun,off=netOffline;
  drawFeed=(...a)=>{if(!sperrDa())return feed(...a);clearInterval(diaT);const e=$('#v-feed');if(e)e.innerHTML=sperrKarte('Unterwegs')};
  drawFriends=(...a)=>{if(!sperrDa())return fr(...a);const e=$('#v-freunde');if(e)e.innerHTML=sperrKarte('Freunde')};
  netPoll=async()=>sperrDa()?sperrFrag():poll();
  netTun=async(...a)=>{if(!sperrDa())return tun(...a);sperrScreen();return{ok:false,status:403,zu:1}};
  const zu=(f,frei)=>(...a)=>sperrDa()&&!frei?.(...a)?sperrScreen():f(...a);
  chatScreen=zu(chatScreen);profScreen=zu(profScreen,isMe);newStory=zu(newStory);storyView=zu(storyView);newPost=zu(newPost);sendTo=zu(sendTo);notesScreen=zu(notesScreen);commentsSheet=zu(commentsSheet);stampView=zu(stampView);postsScreen=zu(postsScreen,isMe);
  findSheet=zu(findSheet);contactsSheet=zu(contactsSheet);anfrSheet=zu(anfrSheet);grNeu=zu(grNeu);friendMenu=zu(friendMenu);answerInv=zu(answerInv);answerReq=zu(answerReq);crewSheet=zu(crewSheet);feedbackSheet=zu(feedbackSheet);reportSheet=zu(reportSheet);entblock=zu(entblock);
  for(const k of['merk','newpost','newstory','story','notes','comments','addf','stamps','stampit','reqy','reqn','addu'])if(SACT[k])SACT[k]=zu(SACT[k]);SACT.sperre=()=>sperrScreen()})();
