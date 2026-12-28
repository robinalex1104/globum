// Bei anderem Konto anmelden: mehrere Konten auf einem Gerät, Wechsel ohne Passwort. Für alle, in der App und im Browser (Robin, 28.12.2026).
// Jedes Konto behält seine eigenen Alben, Chats und seine Anmeldung. Das offene Konto liegt wie immer unter 'state', die anderen unter 'park' (PARK in store.js).
// Nach dem Wechsel lädt die App neu. So bleibt nichts vom vorigen Konto im Speicher hängen
const wechselDa=()=>PARK.length>0||supaOn()&&!!ichUid();
const ichUid=()=>/^k[0-9a-f]{8}-[0-9a-f-]{27}$/.test(NETP()?.id||'')?NETP().id.slice(1):'';
const parkVon=uid=>PARK.find(p=>p.uid===uid);
let wechselt=false;
// ziel = {uid,S,sess} oder ein geparktes Konto. ohne = das offene Konto nicht behalten (gelöscht). Gibt einen Fehlertext zurück
async function kontoWechsel(ziel,ohne){if(wechselt)return'Einen Moment noch';const ich=ichUid();if(!ohne&&!ich)return'Dieses Konto ist nicht mit dem Server verbunden';
  if(aufAn)return'Gerade wird noch etwas hochgeladen. Versuch es gleich noch einmal';if(LADE.aktiv||LADE.q.length)return'Gerade werden noch Bilder geladen. Versuch es gleich noch einmal';if(!db)return'Auf diesem Gerät lässt sich nichts speichern';
  wechselt=true;netStop();const zurueck=t=>{wechselt=false;netBusy=false;if(S.netOn)netInit();return t};
  for(let i=0;netBusy&&i<100;i++)await new Promise(r=>setTimeout(r,100));if(netBusy)return zurueck('Das hat gerade nicht geklappt. Versuch es gleich noch einmal');netBusy=true;if(sbNeu)await sbNeu;
  const me=X().me,neu=PARK.filter(p=>p.uid!==ziel.uid&&p.uid!==ich);if(!ohne)neu.push({uid:ich,name:me.name,handle:me.handle,mail:me.email||'',S,sess:me.out?null:sbSess});clearTimeout(saveT);
  // Der Browser hat nur eine Adresse für Benachrichtigungen, sie zieht mit um und wird dafür neu angemeldet
  for(const x of[S,ziel.S])delete x.social.net?.pw;
  // Andere offene Tabs dürfen ab jetzt nichts mehr schreiben (TABK in store.js)
  const tab=uid(),tabSetz=v=>{try{localStorage.setItem(TABK,v)}catch(e){}};tabSetz(tab+'-');
  try{await new Promise((ok,no)=>{const t=db.transaction('kv','readwrite'),k=t.objectStore('kv');k.put(neu,'park');k.put(ziel.S,'state');t.oncomplete=ok;t.onerror=t.onabort=()=>no(t.error)})}catch(e){tabSetz(TABN);return zurueck('Der Speicher ist voll. Es wurde nichts geändert')}
  // Ab hier darf das alte Konto nichts mehr schreiben
  save=()=>{};keepNow=async()=>{};sbKeep=()=>{};ziel.sess?localStorage.setItem(SBKEY,JSON.stringify(ziel.sess)):localStorage.removeItem(SBKEY);tabSetz(tab);
  try{sessionStorage.setItem('globum.flott','1')}catch(e){}location.reload();return''}
// Anmelden, ohne das offene Konto anzurühren. Erst wenn alles stimmt, wird gewechselt
// sitz = Sitzung aus „Passwort vergessen“
async function wechselLogin(ken,pw,sitz){const x=await supaLogin(ken,pw,sitz,true);if(x.err)return x.err;const uid=x.r.user?.id;if(!uid)return'Das hat nicht geklappt';
  // Passwort vergessen für das Konto, das gerade offen ist: Es bleibt offen, die neue Anmeldung ersetzt die alte
  if(sitz&&uid===ichUid()&&!X().me.out){sbNimm(x.r);X().me.pwh=await pwHash(pw);save();return'Dein neues Passwort gilt. Bei diesem Konto bist du gerade angemeldet'}
  if(uid===ichUid()&&!X().me.out)return'Bei diesem Konto bist du gerade angemeldet';
  const sess={at:x.r.access_token,rt:x.r.refresh_token,exp:Date.now()+(x.r.expires_in||3600)*1000,uid},p=parkVon(uid);if(p){p.S.social.me.out=0;p.S.social.me.pwh=await pwHash(pw);p.S.intro=1;return kontoWechsel({uid,S:p.S,sess})}
  const k=x.konto;if(!k)return x.konto===null?'Dieses Konto ist noch nicht fertig eingerichtet':'Das hat nicht geklappt. Versuch es noch einmal';
  const s=leererStand();for(const w of['heim','heimF','home','hinw','hinwX','hinwF'])delete s[w];Object.assign(s,{intro:1,netOn:true,netMode:'supa',einfach:k.einfach?1:0});
  s.social={me:{...MENEU(),name:k.name,handle:k.handle,bio:k.bio||'',open:!!k.offen,born:k.geburt||'',email:x.mail,google:false,pwh:await pwHash(pw),out:0},friends:[],req:[],sent:[],posts:[],react:{},comm:{},saved:[],seen:{},stories:[],read:[],inv:[],nx:[],chats:{},net:{id:'k'+uid,seq:0,albums:[],posts:[],users:{},filmNach:1}};
  if(k.bild)await avVomServer(k.bild,s.social);return kontoWechsel({uid,S:s,sess})}
function wechselSheet(){let busy=false,err='';const bild=(av,n)=>av&&url(av)?`<img class="av" src="${url(av)}" alt="">`:`<span class="av">${esc((n||'?')[0])}</span>`,zeile=(p,da)=>`<div class="li crl"><button data-do="${da?'da':'zu|'+p.uid}" ${busy||da?'disabled':''}>${bild(da?X().me.av:p.S.social.me.av,p.name)}<span><b>${esc(p.name)}</b><small class="small">@${esc(p.handle)}</small><small class="small">${da?'Gerade angemeldet':p.sess?'Antippen zum Wechseln':'Abgemeldet'}</small></span>${da?IC.ok:IC.next}</button>${da?'':`<button class="x" data-do="weg|${p.uid}" aria-label="${esc(p.name)} von diesem Gerät entfernen">${IC.x}</button>`}</div>`,
  draw=()=>s.draw(`<p class="small">Jedes Konto hat seine eigenen Alben, Freunde und Chats. Beim Wechseln brauchst du kein Passwort. Benachrichtigungen kommen nur für das Konto, das gerade offen ist.</p><div class="list">${[{...X().me,uid:ichUid(),da:1},...PARK].sort(nachName).map(p=>zeile(p,p.da===1)).join('')}</div><div class="list"><button class="li" data-do="neu" ${busy?'disabled':''}>${IC.addp}<span>Anderes Konto hinzufügen</span>${IC.next}</button></div>${err?`<small class="rerr" role="alert">${esc(err)}</small>`:''}`);
  const s=sheet('Bei anderem Konto anmelden','',{async zu(uid){const p=parkVon(uid);if(busy||!p)return;if(!p.sess)return wechselNeu(p.mail||p.handle);busy=true;err='';draw();err=await kontoWechsel(p);if(err){busy=false;draw()}},neu(){wechselNeu('')},
    async weg(uid){const p=parkVon(uid),n=p?.S.albums.filter(a=>!a.id.startsWith('s-')&&!a.owner).length;if(!p||busy||!await confirmSheet(`@${p.handle} entfernen?`,`${n?`${n===1?'Das eigene Album':`Die ${n} eigenen Alben`} dieses Kontos auf diesem Gerät ${n===1?'wird':'werden'} endgültig gelöscht. `:''}Das Konto selbst bleibt bestehen, du kannst dich später wieder anmelden.`,'Entfernen'))return;
      const ids=parkIds;PARK=PARK.filter(q=>q!==p);parkNeu();await parkSichern();const da=new Set(idsIn(S));dropBlobs([...ids].filter(i=>!da.has(i)).map(id=>({id})));if(p.sess)sbEnde(p.sess.at);draw()}});draw()}
function wechselNeu(ken){let busy=false,frisch=null;const s=sheet('Anderes Konto hinzufügen',`<label class="f"><span>E-Mail oder Benutzername</span><input id="wken" class="inp" type="text" inputmode="email" autocomplete="off" autocapitalize="none" spellcheck="false" value="${esc(ken)}"></label><label class="f"><span>Passwort</span><span class="pww"><input id="wpw" class="inp" type="password" autocomplete="off">${PWEYE}</span></label><small class="rerr" role="alert" hidden></small><button type="button" class="pwlost" data-do="lost">Passwort vergessen?</button><p class="small">Dein jetziges Konto bleibt auf diesem Gerät angemeldet.</p>`,{lost(){if(busy)return;pwVergessen($('#wken',s.el).value.trim(),(mail,pw,sitz)=>{if(!s.el.isConnected)return sbEnde(sitz.access_token);frisch={mail,pw,sitz};$('#wken',s.el).value=mail;$('#wpw',s.el).value=pw;$('[data-do=go]',s.el).click()})},
    async go(){if(busy)return;const k=$('#wken',s.el).value.trim().replace(/^@/,'').toLowerCase(),pw=$('#wpw',s.el).value,e=$('.rerr',s.el),b=$('[data-do=go]',s.el),sag=t=>{e.hidden=!t;e.textContent=t||''};if(!k||!pw)return sag('Bitte gib beides ein');busy=true;sag('');b.disabled=true;b.textContent='Einen Moment …';
    const f=await wechselLogin(k,pw,frisch?.mail===k&&frisch.pw===pw?frisch.sitz:null);if(f){if(sbSess&&frisch?.sitz.access_token===sbSess.at)frisch=null;busy=false;b.disabled=false;b.textContent='Anmelden';sag(f)}}},'<button class="btn" data-do="go">Anmelden</button>');
  s.el.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('#wken,#wpw')){e.preventDefault();e.target.id==='wken'&&!$('#wpw',s.el).value?$('#wpw',s.el).focus():$('[data-do=go]',s.el).click()}})}
