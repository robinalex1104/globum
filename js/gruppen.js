// Chats zu zweit und in Gruppen, dazu das Zeichen „hat reingeschaut“.
// Gruppen stehen in X().gr[Kennung] = {n:Name, ch:gegründet von, mit:[Personen], c:[Nachrichten], s:{Person:Zeit der neuesten gesehenen Nachricht}}.
// Gruppen im Netz heißen "MeineId/g…", nur auf dem Gerät (mit Beispiel-Freunden) "g…". Wer dabei ist, bestimmt der Server (netGruppen)
const GR=()=>X().gr||={},grp=k=>X().gr?.[k],grNetz=k=>/^k.*\//.test(k),grAndere=g=>g.mit.filter(u=>!isMe(u));
const chatL=k=>(grp(k)?grp(k).c:X().chats[k]||[]).filter(m=>!m.by||!isBlock(m.by));
const neuIn=k=>chatL(k).filter(m=>!m.me&&!m.sys&&m.t>(X().gel?.[k]||0)).length;
const undNamen=l=>l.length<2?l[0]||'':l.slice(0,-1).join(', ')+' und '+l[l.length-1];
const grAva=g=>{const l=grAndere(g).slice(0,2);return`<span class="grav">${l.length?l.map(u=>ava(u)).join(''):ava('me')}</span>`};
const vorschau=(k,m)=>{const a=m.alb&&album(m.alb);return(grp(k)&&!m.sys?(m.me?'Du: ':esc(first(m.by))+': '):m.me?'Du: ':'')+esc(m.sys||m.x||(m.alb||m.at?'Album „'+(a?.title||m.at||'')+'“':m.st?'Stempel „'+STAMPS[m.st][0]+'“':''))};

// Gesehen: kleines Flugzeugfenster an jeder eigenen Nachricht. Rollo unten = noch nicht gesehen, Rollo oben = hat reingeschaut
const gesehenVon=(k,m)=>{const g=grp(k),spaeter=u=>chatL(k).some(x=>!x.me&&!x.sys&&(x.by||k)===u&&x.t>m.t),da=(u,t)=>(t||0)>=m.t||spaeter(u);return g?grAndere(g).filter(u=>da(u,g.s?.[u])):da(k,X().ges?.[k])?[k]:[]};
function guckHTML(k,m,letzte,neu){const g=grp(k),l=gesehenVon(k,m),alle=g&&l.length===grAndere(g).length,wer=!l.length?'':alle&&l.length>2?'Alle haben reingeschaut':`${l.length>2?`${esc(first(l[0]))} und ${l.length-1} weitere`:undNamen(l.map(u=>esc(first(u))))} ${l.length>1?'haben':'hat'} reingeschaut`,
  tx=l.length?wer:'Noch nicht angeschaut';return`<${g?'button':'span'} class="guck ${l.length?'auf':''} ${neu?'neu':''}" ${g?`data-g="${m.t}"`:'role="img"'} aria-label="${tx}"><i class="gwin"><i></i></i>${letzte&&l.length?`<span>${wer}</span>`:''}</${g?'button':'span'}>`}
// Dem Absender Bescheid geben, sobald die Nachrichten wirklich auf dem Bildschirm sind
function schauAn(k){if(document.hidden)return;const l=chatL(k).filter(m=>!m.me&&!m.sys),g=grp(k),t=l.at(-1)?.t||0;if(t>(X().gel?.[k]||0)){(X().gel||={})[k]=t;save()}
  if(NSV<2||g&&(!grNetz(k)||g.weg))return;const m={};for(const x of l)m[x.by||k]=x.t;for(const u in m){const s=k+'|'+u;if(!isNet(u)||(X().gesS?.[s]||0)>=m[u])continue;(X().gesS||={})[s]=m[u];save();netTun('gesehen',u,{t:m[u],...(g?{gr:k}:{})})}}
document.addEventListener('visibilitychange',()=>document.hidden||$$('.scr.chat').forEach(e=>e.dataset.k&&schauAn(e.dataset.k)));

const say=(k,m)=>{m={me:1,t:Date.now(),...m};const g=grp(k);(g?g.c:X().chats[k]||=[]).push(m);save();netSay(k,m);
  // Beispiel-Freunde schauen nach ein paar Sekunden rein, damit man das Zeichen sehen kann
  const w=g?grNetz(k)?[]:grAndere(g):isNet(k)?[]:[k];w.forEach((u,i)=>setTimeout(()=>{if(g){(g.s||={})[u]=Math.max(g.s[u]||0,m.t)}else(X().ges||={})[u]=Math.max(X().ges[u]||0,m.t);save();chatNeu(k)},3500+i*2500))};
const chatNeu=k=>$$('.scr.chat').forEach(e=>e.dataset.k===k&&e.netDraw?.());
function chatScreen(k){const g=grp(k);if(!g&&isBlock(k))return friendMenu(k);
  const kopf=()=>g?`<button class="phead" data-act="grinfo|${k}">${grAva(g)}<span><b>${esc(g.n)}</b><small>${g.weg?'Du bist nicht mehr dabei':g.mit.length+' dabei'}</small></span></button>`:`<button class="phead" data-act="prof|${k}">${ava(k)}<span><b>${esc(usr(k).name)}</b></span></button>`;
  const s=page_(kopf(),'','chat');s.el.dataset.k=k;let n0=-1,auf=new Set;
  const draw=()=>{const l=chatL(k),oben=s.in.scrollTop,unten=s.in.scrollHeight-s.in.clientHeight-oben<80;if(g){const h=$('.shead h2',s.el),x=kopf();if(h.innerHTML!==x)h.innerHTML=x;$('.cin',s.el).hidden=!!g.weg}
    const zu=l.filter(m=>m.me&&!m.sys),letzte=[...zu].reverse().find(m=>gesehenVon(k,m).length),jetzt=new Set(zu.filter(m=>gesehenVon(k,m).length).map(m=>m.t));
    s.in.innerHTML=l.map((m,i)=>{if(m.sys)return`<p class="gsys">${esc(m.sys)}</p>`;const a=m.alb&&album(m.alb),erst=g&&!m.me&&(l[i-1]?.by!==m.by||l[i-1]?.sys);
      return`<div class="msg ${m.me?'me':''}">${erst?`<button class="mby" data-act="prof|${m.by}">${ava(m.by)}<b>${esc(first(m.by))}</b></button>`:''}${m.re?`<img class="re" src="img/${m.re}.jpg" alt="Antwort auf Story">`:''}${m.st&&STAMPS[m.st]?stampSVG(m.st,'mid'):''}${a?`<button class="alb" data-act="open|${a.id}">${covImg(a)}<b>${esc(a.title)}</b><small>${esc(dates(a))}</small></button>`:m.alb||m.at?`<p>Album „${esc(m.at||'Reise')}“</p>`:''}${m.x?`<p>${esc(m.x)}</p>`:''}<small>${ago(m.t)}${m.me?guckHTML(k,m,m===letzte,n0>=0&&jetzt.has(m.t)&&!auf.has(m.t)):''}</small></div>`}).join('')||`<div class="empty"><p>${g?'Schreib der Gruppe die erste Nachricht.':`Schreib ${esc(first(k))} etwas Nettes.`}</p></div>`;
    s.in.scrollTop=n0<0||l.length!==n0||unten?1e7:oben;n0=l.length;auf=jetzt;schauAn(k)};
  s.el.insertAdjacentHTML('beforeend',`<div class="cin"><button class="x" data-k="a" aria-label="Album schicken">${IC.plus}</button><input id="chi" placeholder="Nachricht" aria-label="Nachricht" maxlength="1000" autocomplete="off" enterkeyhint="send"><button class="x go" data-k="s" aria-label="Senden">${IC.send}</button></div>`);
  if(g)$('.sx',s.el).outerHTML=`<button class="x" data-act="grinfo|${k}" aria-label="Gruppe bearbeiten">${IC.more}</button>`;
  s.in.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(b)guckListe(k,chatL(k).find(m=>m.me&&m.t===+b.dataset.g))});
  const send=()=>{const i=$('#chi',s.el),x=i.value.trim();if(!x)return;say(k,{x});i.value='';draw()};s.el.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='chi')send()});$('.cin',s.el).onclick=e=>{const q=e.target.closest('[data-k]')?.dataset.k;if(q==='s')send();if(q==='a')pickAlbum('Album schicken',i=>{say(k,{alb:i});draw()})};s.el.netDraw=draw;const fit=()=>{s.in.scrollTop=1e7};addEventListener('resize',fit);s.onclose=()=>{removeEventListener('resize',fit);drawFriends()};draw()}
function guckListe(k,m){const g=grp(k);if(!m||!g)return;const l=gesehenVon(k,m),r=(u,on)=>`<div class="li">${ava(u)}<span>${esc(usr(u).name)}<small class="small">${on?'Hat reingeschaut':'Noch nicht'}</small></span><i class="guck ${on?'auf':''}"><i class="gwin"><i></i></i></i></div>`;sheet('Wer hat reingeschaut?',`<div class="list">${[...l.map(u=>r(u,1)),...grAndere(g).filter(u=>!l.includes(u)).map(u=>r(u,0))].join('')}</div>`,{})}

// Liste unter „Freunde“
function gruppenHTML(q){const l=Object.entries(X().gr||{}).filter(([,g])=>!q||fold(g.n).includes(q)).sort((a,b)=>(b[1].c.at(-1)?.t||b[1].t||0)-(a[1].c.at(-1)?.t||a[1].t||0));if(q&&!l.length||!l.length&&!X().friends.length)return'';
  return`<h3>Gruppen</h3>${l.map(([k,g])=>{const m=g.c.at(-1),n=g.stumm?0:neuIn(k);return`<div class="fr">${grAva(g)}<button class="fgo" data-act="chat|${k}"><span><b>${esc(g.n)}${g.stumm?IC.mute:''}</b><small>${m?vorschau(k,m):undNamen(grAndere(g).map(u=>esc(first(u))))}</small></span><i class="talkb ${n?'nw':''}" ${n?`aria-label="${n} neu"`:''}>${IC.chat}</i></button></div>`}).join('')}${q?'':`<button class="big grneu" data-act="grneu">${IC.plus}<span><b>Neue Gruppe</b><small>Mit mehreren gleichzeitig schreiben und Reisen teilen</small></span></button>`}`}
// Beispiel-Freunde gibt es nur auf diesem Gerät, echte Freunde am Server. In einer Gruppe dürfen beide sein: Der Server kennt nur die echten, die Beispiele bleiben hier dabei (grBsp)
const grBsp=g=>(g?.mit||[]).filter(u=>!isMe(u)&&!isNet(u));
const wahlHTML=(l,on,drin=[])=>`<div class="ivs grw">${l.map(u=>drin.includes(u)?`<button class="da" disabled>${ava(u)}<i class="ck on">${IC.ok}</i><small>${esc(first(u))}<br>ist dabei</small></button>`:`<button data-do="iv|${u}" class="${on.has(u)?'on':''}" aria-pressed="${on.has(u)}">${ava(u)}<i class="ck ${on.has(u)?'on':''}">${IC.ok}</i><small>${esc(first(u))}</small></button>`).join('')}</div>`;
const waehl=(on,u,b)=>{if(!on.has(u)&&on.size>=29)return toast('In eine Gruppe passen höchstens 30 Personen');on.has(u)?on.delete(u):on.add(u);const j=on.has(u);b.classList.toggle('on',j);b.setAttribute('aria-pressed',j);$('.ck',b).classList.toggle('on',j)};
const grBereit=l=>!l.some(isNet)||NSV>=2||(toast(S.netOn?'Gruppen sind auf dem Server noch nicht freigeschaltet':'Dafür musst du mit dem Server verbunden sein'),false);
function grNeu(alb){const on=new Set,fr=[...X().friends].sort((a,b)=>isFav(b)-isFav(a));if(!fr.length)return toast('Füge zuerst Freunde hinzu');let busy=false;
  const s=sheet('Neue Gruppe',`<label class="f"><span>Name der Gruppe</span><input id="grn" class="inp" maxlength="40" placeholder="z. B. Familie" autocomplete="off"></label><div class="f"><span>Wer soll dabei sein?</span>${wahlHTML(fr,on)}</div><p class="small">Alle in der Gruppe sehen, wer dabei ist, und können eigene Freunde dazuholen.</p>`,{iv(u,b){waehl(on,u,b)},
    async go(){if(busy)return;const n=$('#grn').value.trim(),l=[...on];if(!n){toast('Gib der Gruppe einen Namen');return $('#grn').focus()}if(!l.length)return toast('Wähle mindestens eine Person');if(!grBereit(l))return;const netz=l.some(isNet),k=netz?netGid('g'+uid()):'g'+uid();
      if(netz){busy=true;const r=await netTun('gr_neu',null,{gr:k,name:n,mit:l.filter(isNet)});busy=false;if(!r?.ok)return}
      GR()[k]={n,ch:'me',mit:['me',...l],s:{},t:Date.now(),neu:netz?1:0,c:[{sys:`Du hast die Gruppe „${n}“ gegründet`,t:Date.now()}]};save();s.close();drawFriends();if(typeof alb==='string'&&album(alb))say(k,{alb});chatScreen(k)}},'<button class="btn" data-do="go">Gruppe gründen</button>');s.guard=1}
function grInfo(k){const g=grp(k);if(!g)return;const netz=grNetz(k),tu=async(t,an,d={})=>!netz||!!(await netTun(t,an,{gr:k,...d}))?.ok,sys=x=>g.c.push({sys:x,t:Date.now()});
  const draw=()=>s.draw(g.weg?`<p>Du bist in dieser Gruppe nicht mehr dabei. Die alten Nachrichten kannst du noch lesen.</p><div class="list"><button class="li del" data-do="fort">${IC.bin}<span>Chat löschen</span></button></div>`:`<div class="list"><button class="li" data-do="name">${IC.pen}<span>${esc(g.n)}<small class="small">Namen ändern</small></span>${IC.next}</button><button class="li" data-do="dazu">${IC.addp}<span>Freunde dazuholen</span>${IC.next}</button></div>
    <h3 class="fsh">${g.mit.length} dabei</h3><div class="list">${g.mit.map(u=>`<div class="li">${isMe(u)?`<span class="anfp">${ava(u)}<span>Du${g.ch==='me'?'<small class="small">Hat die Gruppe gegründet</small>':''}</span></span>`:`<button class="anfp" data-do="prof|${u}">${ava(u)}<span>${esc(usr(u).name)}${g.ch===u?'<small class="small">Hat die Gruppe gegründet</small>':''}</span></button>${g.ch==='me'?`<button class="x" data-do="raus|${u}" aria-label="${esc(usr(u).name)} entfernen">${IC.x}</button>`:''}`}</div>`).join('')}</div>
    <label class="li sw"><span>Stummschalten<small class="small">Keine Hinweise bei neuen Nachrichten</small></span><input type="checkbox" id="grst" ${g.stumm?'checked':''}></label><div class="list"><button class="li del" data-do="geh">${IC.x}<span>Gruppe verlassen</span></button></div>`);
  const fertig=()=>{save();draw();chatNeu(k);drawFriends()},s=sheet('Gruppe','',{prof(u){s.close();profScreen(u)},change(t){if(t.id==='grst'){g.stumm=t.checked;save();drawFriends()}},
    name(){const s2=sheet('Name der Gruppe',`<label class="f"><span>Name</span><input id="grn2" class="inp" maxlength="40" value="${esc(g.n)}"></label>`,{async go(){const n=$('#grn2').value.trim();if(!n)return toast('Gib der Gruppe einen Namen');if(n!==g.n&&!await tu('gr_name',null,{name:n}))return;if(n!==g.n){g.n=n;sys(`Du nennst die Gruppe jetzt „${n}“`)}s2.close();fertig()}},'<button class="btn" data-do="go">Speichern</button>')},
    dazu(){const on=new Set,l=[...X().friends].sort((a,b)=>g.mit.includes(a)-g.mit.includes(b)||isFav(b)-isFav(a));if(l.every(u=>g.mit.includes(u)))return toast('Alle deine Freunde sind schon dabei');const s2=sheet('Freunde dazuholen',wahlHTML(l,on,g.mit),{iv(u,b){waehl(on,u,b)},async go(){const w=[...on];if(!w.length)return toast('Wähle mindestens eine Person');if(g.mit.length+w.length>30)return toast('In eine Gruppe passen höchstens 30 Personen');const e=w.filter(isNet);if(!grBereit(e))return;
      if(e.length&&!netz){// Bisher nur Beispiel-Freunde: Jetzt zieht die Gruppe auf den Server um
        const k2=netGid('g'+uid());if(!(await netTun('gr_neu',null,{gr:k2,name:g.n,mit:e}))?.ok)return;delete GR()[k];if(X().gel?.[k]){X().gel[k2]=X().gel[k];delete X().gel[k]}GR()[k2]=g;g.neu=1;g.mit.push(...w.filter(u=>!g.mit.includes(u)));sys(`Du hast ${undNamen(w.map(first))} dazugeholt`);save();s2.close();s.close();$$('.scr.chat').forEach(x=>x.dataset.k===k&&x.closeMe());drawFriends();return chatScreen(k2)}
      if(e.length&&!await tu('gr_dazu',null,{mit:e}))return;g.mit.push(...w.filter(u=>!g.mit.includes(u)));sys(`Du hast ${undNamen(w.map(first))} dazugeholt`);s2.close();fertig()}},'<button class="btn" data-do="go">Dazuholen</button>')},
    async raus(u){if(!await confirmSheet(`${first(u)} entfernen?`,`${first(u)} sieht dann keine neuen Nachrichten der Gruppe mehr.`,'Entfernen')||isNet(u)&&!await tu('gr_raus',u))return;g.mit=g.mit.filter(x=>x!==u);sys(`${first(u)} ist nicht mehr dabei`);fertig()},
    async geh(){if(!await confirmSheet('Gruppe verlassen?','Du bekommst keine Nachrichten mehr, und der Chat verschwindet von deinem Gerät.','Verlassen')||!await tu('gr_weg'))return;weg()},fort(){weg()}},''),
   weg=()=>{delete GR()[k];s.close();$$('.scr.chat').forEach(e=>e.dataset.k===k&&e.closeMe());save();drawFriends()};const sh=$('.sheet',s.el);if(sh)sh.netDraw=()=>grp(k)&&draw();draw()}
// Album an mehrere Freunde oder Gruppen
function sendTo(alb){const on=new Set,gr=Object.entries(X().gr||{}).filter(([,g])=>!g.weg),z=(k,b,n)=>`<button class="li" data-do="t|${k}" aria-pressed="${on.has(k)}">${b}<span>${esc(n)}</span><i class="ck ${on.has(k)?'on':''}">${IC.ok}</i></button>`,
  draw=()=>s.draw(`<h3 class="fsh">Gruppen</h3><div class="list">${gr.map(([k,g])=>z(k,grAva(g),g.n)).join('')}<button class="li" data-do="neu">${IC.plus}<span>Neue Gruppe</span>${IC.next}</button></div><h3 class="fsh">Freunde</h3><div class="list">${X().friends.map(u=>z(u,ava(u),usr(u).name)).join('')}</div>`);
  const s=sheet('An Freunde schicken','',{t(u){on.has(u)?on.delete(u):on.add(u);draw()},neu(){s.close();grNeu(alb)},go(){if(!on.size)return toast('Wähle mindestens eine Person');on.forEach(u=>say(u,{alb}));s.close();const k=[...on][0];toast(on.size===1?`An ${grp(k)?'„'+grp(k).n+'“':first(k)} geschickt`:`An ${on.size} Chats geschickt`)}},`<button class="btn" data-do="go">Senden</button>`);draw()}

// Netz: verschicken
async function netSay(k,m){if(!S.netOn||!NETP())return;const g=grp(k);if(g?!grNetz(k):!isNet(k))return;if(NSV<2&&(g||!m.x))return;const typ=g?'gchat':'chat',an=g?null:k,z=g?{gr:k}:{};
  if(!m.alb)return m.x&&netTun(typ,an,{x:m.x,t:m.t,...z});
  // Eigene Alben gehen mit Bildern mit. Bei Alben von anderen nur der Titel: Ob man die Bilder sehen darf, entscheidet, wem sie gehören
  const a=album(m.alb);if(!a)return;const mein=!a.by&&isMe(owner(a)),pid=netGid('c'+uid());await netTun(typ,an,{alb:mein?netGid(a.id):a.id,at:a.title.slice(0,120),t:m.t,...(mein?{p:pid}:{}),...z});
  if(mein)await netPost({id:pid.split('/')[1],alb:a.id,type:'album',t:m.t,x:'',...(g?{gr:k}:{nurAn:[k]})})}
// Netz: empfangen. Kennungen aus der eigenen Sicht: die eigene Id wird zu "me", eigene Alben verlieren den Vorsatz
const ichIn=u=>u===NETP().id?'me':u,albIn=i=>i?.startsWith(NETP().id+'/')?i.slice(NETP().id.length+1):i;
const chatIn=(d,e)=>{const m={t:+d.t||e.t,x:d.x||''};if(d.alb)m.alb=albIn(d.alb);if(d.at)m.at=d.at;if(d.st&&STAMPS[d.st])m.st=d.st;if(d.p)(NETP().dir||=[]).push(d.p);return m};
const chatOffen=k=>!document.hidden&&$$('.scr.chat').some(e=>e.dataset.k===k);
function gruppeEvent(e){const d=e.daten||{},von=e.von,nm=first(von);
  if(e.typ==='gesehen'){const t=+d.t||0;if(d.gr){const g=grp(d.gr);if(g)(g.s||={})[von]=Math.max(g.s[von]||0,t)}else(X().ges||={})[von]=Math.max(X().ges?.[von]||0,t);return true}
  if(e.typ==='chat'){const m=chatIn(d,e);(X().chats[von]||=[]).push(m);if(!chatOffen(von)&&!isMute(von))toast(`${nm}: ${(m.x||(m.at?'Album „'+m.at+'“':'')).slice(0,40)}`);return true}
  if(e.typ==='gchat'){const g=GR()[d.gr]||={n:'Gruppe',ch:'',mit:['me',von],c:[],s:{},t:e.t},m={...chatIn(d,e),by:von};g.c.push(m);if(!chatOffen(d.gr)&&!g.stumm&&!isBlock(von))toast(`${g.n}, ${nm}: ${(m.x||(m.at?'Album „'+m.at+'“':'')).slice(0,40)}`);return true}
  if(e.typ==='gruppe'){const g=GR()[d.gr]||={c:[],s:{},t:e.t},mit=[...(d.mit||[]).map(ichIn),...grBsp(g)],wen=(d.wen||[]).map(ichIn),wn=undNamen(wen.map(u=>isMe(u)?'dich':first(u)));Object.assign(g,{n:d.name||'Gruppe',ch:ichIn(d.chefin),mit,weg:0});
    const tx={neu:`${nm} hat die Gruppe „${g.n}“ gegründet`,dazu:`${nm} hat ${wn} dazugeholt`,name:`${nm} nennt die Gruppe jetzt „${g.n}“`,raus:`${wn} ist nicht mehr dabei`,weg:`${nm} hat die Gruppe verlassen`}[d.was];if(tx)g.c.push({sys:tx,t:e.t});if(wen.includes('me'))toast(`${nm} hat dich in die Gruppe „${g.n}“ geholt`);return true}
  if(e.typ==='grweg'){const g=grp(d.gr);if(g&&!g.weg){g.weg=1;g.mit=g.mit.filter(u=>!isMe(u));g.c.push({sys:'Du bist nicht mehr dabei',t:e.t})}return true}
  return false}
// Was der Server über die Gruppen sagt, gilt. So stimmen sie auch auf einem neuen Gerät
function netGruppen(l){if(!Array.isArray(l))return false;let ch=false;const da=new Set;for(const x of l){if(!x?.id)continue;da.add(x.id);const g=GR()[x.id]||(ch=true,GR()[x.id]={c:[],s:{},t:Date.now()}),mit=[...(x.mit||[]).map(ichIn),...grBsp(g)],n=x.name||'Gruppe',c=ichIn(x.chefin);g.neu=0;if(g.n!==n||g.ch!==c||g.weg||(g.mit||[]).join()!==mit.join()){Object.assign(g,{n,ch:c,mit,weg:0});ch=true}}
  for(const[k,g]of Object.entries(GR()))if(grNetz(k)&&!da.has(k)&&!g.neu&&!g.weg){g.weg=1;g.mit=grAndere(g);ch=true}return ch}

// Passfotos: das eigene klein zum Server, die der anderen von dort holen
const klBild=async(p,w=160,h=200)=>{const i=new Image();i.src=url(p);await i.decode();const c=document.createElement('canvas');c.width=w*2;c.height=h*2;const k=Math.max(c.width/i.naturalWidth,c.height/i.naturalHeight);c.getContext('2d').drawImage(i,(c.width-i.naturalWidth*k)/2,(c.height-i.naturalHeight*k)/2,i.naturalWidth*k,i.naturalHeight*k);return c.toDataURL('image/jpeg',.78)};
let netPT=0;
async function netProfil(){const n=NETP();if(NSV<2||!supaOn()||Date.now()<netPT)return;const d={},av=X().me.av,ak=av?.id||'',ek=!!S.einfach;if(ak&&X().avNeu===ak)n.avS=ak;if((n.avS||'')!==ak)try{d.bild=ak?await klBild(av):''}catch(e){d.bild=''}if((n.einfS||false)!==ek)d.einfach=ek;
  if(Object.keys(d).length){const r=await sbRpc('profil_mehr',d);if(r.ok){if('bild'in d)n.avS=ak;if('einfach'in d)n.einfS=ek;save()}else netPT=Date.now()+6e4}
  n.av||={};const want=[];for(const id in n.users){const bv=n.users[id].bv,m=bv?bv+(X().friends.includes(id)?'f':''):'';if(!bv){if(n.av[id]){delete n.av[id];if(USERS[id])USERS[id].avd=''}}else if(n.av[id]?.m!==m)want.push([id,m])}
  if(!want.length)return;const teil=want.slice(0,20),r=await sbRpc('bilder',{ids:teil.map(x=>x[0])});if(!r.ok){netPT=Date.now()+6e4;return}const b=rein(r.bilder||{});for(const[id,m]of teil){n.av[id]={m,d:b[id]?.d||n.av[id]?.d||''};if(USERS[id])USERS[id].avd=n.av[id].d}save();netRedraw()}
Object.assign(SACT,{chat:chatScreen,psend:sendTo,grneu:()=>grNeu(),grinfo:grInfo});
