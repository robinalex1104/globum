// Bei anderem Konto anmelden: mehrere Konten auf einem Gerät, Wechsel ohne Passwort. Für alle, in der App und im Browser (Robin, 28.12.2026).
// Jedes Konto behält seine eigenen Alben, Chats und seine Anmeldung. Das offene Konto liegt wie immer unter 'state', die anderen unter 'park' (PARK in store.js).
// Nach dem Wechsel lädt die App neu. So bleibt nichts vom vorigen Konto im Speicher hängen
const wechselDa=()=>PARK.length>0||supaOn()&&!!ichUid();
const ichUid=()=>/^k[0-9a-f]{8}-[0-9a-f-]{27}$/.test(NETP()?.id||'')?NETP().id.slice(1):'';
const parkVon=uid=>PARK.find(p=>p.uid===uid);
let wechselt=false;
// ziel = {uid,S,sess} oder ein geparktes Konto. ohne = das offene Konto nicht behalten (gelöscht). Gibt einen Fehlertext zurück
async function kontoWechsel(ziel,ohne){if(wechselt)return'Just a moment longer';const ich=ichUid();if(!ohne&&!ich)return'This account isn’t connected to the server';
  if(aufAn)return'Something is still uploading. Try again in a moment';if(LADE.aktiv||LADE.q.length)return'Photos are still loading. Try again in a moment';if(!db)return'Nothing can be saved on this device';
  wechselt=true;netStop();const zurueck=t=>{wechselt=false;netBusy=false;if(S.netOn)netInit();return t};
  for(let i=0;netBusy&&i<100;i++)await new Promise(r=>setTimeout(r,100));if(netBusy)return zurueck('That didn’t work just now. Try again in a moment');netBusy=true;if(sbNeu)await sbNeu;
  const me=X().me,neu=PARK.filter(p=>p.uid!==ziel.uid&&p.uid!==ich);if(!ohne)neu.push({uid:ich,name:me.name,handle:me.handle,mail:me.email||'',S,sess:me.out?null:sbSess});clearTimeout(saveT);
  // Der Browser hat nur eine Adresse für Benachrichtigungen, sie zieht mit um und wird dafür neu angemeldet
  for(const x of[S,ziel.S])delete x.social.net?.pw;
  // Andere offene Tabs dürfen ab jetzt nichts mehr schreiben (TABK in store.js)
  const tab=uid(),tabSetz=v=>{try{localStorage.setItem(TABK,v)}catch(e){}};tabSetz(tab+'-');
  try{await new Promise((ok,no)=>{const t=db.transaction('kv','readwrite'),k=t.objectStore('kv');k.put(neu,'park');k.put(ziel.S,'state');t.oncomplete=ok;t.onerror=t.onabort=()=>no(t.error)})}catch(e){tabSetz(TABN);return zurueck('The storage is full. Nothing was changed')}
  // Ab hier darf das alte Konto nichts mehr schreiben
  save=()=>{};keepNow=async()=>{};sbKeep=()=>{};ziel.sess?localStorage.setItem(SBKEY,JSON.stringify(ziel.sess)):localStorage.removeItem(SBKEY);tabSetz(tab);
  try{sessionStorage.setItem('globum.flott','1')}catch(e){}location.reload();return''}
// Leerer Stand für ein Konto, das es auf diesem Gerät noch nicht gibt. Darstellung und Bedienung bleiben, Inhalte nicht
function neuerStand(me,net){const s=leererStand();for(const w of['heim','heimF','home','hinw','hinwX','hinwF'])delete s[w];delete s.regVon;s.social={me,friends:[],req:[],sent:[],posts:[],react:{},comm:{},saved:[],seen:{},stories:[],read:[],inv:[],nx:[],chats:{},...(net?{net}:{})};return s}
// Neu registrieren, ohne das offene Konto zu verlieren (Robin, 28.12.2026): Es wird geparkt, danach beginnen die ersten Schritte. S.regVon = Konto, zu dem „Zurück“ führt
const wechselReg=()=>kontoWechsel({uid:'',S:Object.assign(neuerStand(MENEU()),{intro:0,netOn:false,netMode:'supa',einfach:0,regVon:ichUid()}),sess:null});
const regZHTML=()=>{const p=S.regVon&&parkVon(S.regVon);return p?`<button type="button" class="pwlost regz" data-i="zalt">Back to @${esc(p.handle)}</button>`:''};
// Ist am Server schon ein Konto entstanden, bleibt auch das angefangene auf dem Gerät
async function regZurueck(){const p=parkVon(S.regVon);if(!p)return;const f=await kontoWechsel(p,!ichUid());if(f)toast(f)}
// Anmelden, ohne das offene Konto anzurühren. Erst wenn alles stimmt, wird gewechselt
// sitz = Sitzung aus „Passwort vergessen“
// ausManager: Der Zugang kam gerade aus dem Passwortmanager, dann nicht noch einmal zum Speichern anbieten
async function wechselLogin(ken,pw,sitz,ausManager){const x=await supaLogin(ken,pw,sitz,true);if(x.err)return x.err;const uid=x.r.user?.id;if(!uid)return'That didn’t work';if(!ausManager)pwMerken(x.mail,pw);
  // Passwort vergessen für das Konto, das gerade offen ist: Es bleibt offen, die neue Anmeldung ersetzt die alte
  if(sitz&&uid===ichUid()&&!X().me.out){sbNimm(x.r);X().me.pwh=await pwHash(pw);save();return'Your new password is active. You’re already logged in to this account'}
  if(uid===ichUid()&&!X().me.out)return'You’re already logged in with this account';
  const sess={at:x.r.access_token,rt:x.r.refresh_token,exp:Date.now()+(x.r.expires_in||3600)*1000,uid},p=parkVon(uid);if(p){p.S.social.me.out=0;p.S.social.me.pwh=await pwHash(pw);p.S.intro=1;return kontoWechsel({uid,S:p.S,sess})}
  const k=x.konto;if(!k)return x.konto===null?'This account isn’t fully set up yet':'That didn’t work. Try again';
  const s=Object.assign(neuerStand({...MENEU(),name:k.name,handle:k.handle,bio:k.bio||'',open:!!k.offen,born:k.geburt||'',email:x.mail,google:false,pwh:await pwHash(pw),out:0},{id:'k'+uid,seq:0,albums:[],posts:[],users:{},filmNach:1}),{intro:1,netOn:true,netMode:'supa',einfach:k.einfach?1:0});
  if(k.bild)await avVomServer(k.bild,s.social);return kontoWechsel({uid,S:s,sess})}
function wechselSheet(){let busy=false,err='';const bild=(av,n)=>av&&url(av)?`<img class="av" src="${url(av)}" alt="">`:`<span class="av">${esc((n||'?')[0])}</span>`,zeile=(p,da)=>`<div class="li crl"><button data-do="${da?'da':'zu|'+p.uid}" ${busy||da?'disabled':''}>${bild(da?X().me.av:p.S.social.me.av,p.name)}<span><b>${esc(p.name)}</b><small class="small">@${esc(p.handle)}</small><small class="small">${da?'Logged in now':p.sess?'Tap to switch':'Logged out'}</small></span>${da?IC.ok:IC.next}</button>${da?'':`<button class="x" data-do="weg|${p.uid}" aria-label="Remove ${esc(p.name)} from this device">${IC.x}</button>`}</div>`,
  draw=()=>s.draw(`<p class="small">Each account has its own albums, friends and chats. You don’t need a password to switch. Notifications only come for the account that’s currently open.</p><div class="list">${[{...X().me,uid:ichUid(),da:1},...PARK].sort(nachName).map(p=>zeile(p,p.da===1)).join('')}</div><div class="list"><button class="li" data-do="neu" ${busy?'disabled':''}>${IC.addp}<span>Add another account</span>${IC.next}</button><button class="li" data-do="reg" ${busy?'disabled':''}>${IC.plus}<span>Register a new account</span>${IC.next}</button></div>${err?`<small class="rerr" role="alert">${esc(err)}</small>`:''}`);
  const s=sheet('Log in to another account','',{async zu(uid){const p=parkVon(uid);if(busy||!p)return;if(!p.sess)return wechselNeu(p.mail||p.handle);busy=true;err='';draw();err=await kontoWechsel(p);if(err){busy=false;draw()}},neu(){wechselNeu('')},async reg(){if(busy)return;busy=true;err='';draw();err=await wechselReg();if(err){busy=false;draw()}},
    async weg(uid){const p=parkVon(uid),n=p?.S.albums.filter(a=>!a.id.startsWith('s-')&&!a.owner).length;if(!p||busy||!await confirmSheet(`Remove @${p.handle}?`,`${n?`${n===1?'The album':`The ${n} albums`} of this account on this device ${n===1?'will be':'will be'} permanently deleted. `:''}The account itself remains, you can log in again later.`,'Remove'))return;
      const ids=parkIds;PARK=PARK.filter(q=>q!==p);parkNeu();await parkSichern();const da=new Set(idsIn(S));dropBlobs([...ids].filter(i=>!da.has(i)).map(id=>({id})));if(p.sess)sbEnde(p.sess.at);draw()}});draw()}
function wechselNeu(ken){let busy=false,frisch=null,ausManager=false;const s=sheet('Add another account',`<form style="display:contents" method="post" action="#" novalidate><label class="f"><span>E-mail or username</span><input id="wken" name="username" class="inp" type="text" inputmode="email" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" value="${esc(ken)}"></label><label class="f"><span>Password</span><span class="pww"><input id="wpw" name="password" class="inp" type="password" autocomplete="current-password" enterkeyhint="go">${PWEYE}</span></label></form><small class="rerr" role="alert" hidden></small><button type="button" class="pwlost" data-do="lost">Forgot password?</button><button type="button" class="pwlost" data-do="reg">Register a new account</button><p class="small">Your current account stays logged in on this device.</p>`,{async reg(){if(busy)return;busy=true;const f=await wechselReg();if(f){busy=false;const e=$('.rerr',s.el);e.hidden=false;e.textContent=f}},lost(){if(busy)return;pwVergessen($('#wken',s.el).value.trim(),(mail,pw,sitz)=>{if(!s.el.isConnected)return sbEnde(sitz.access_token);frisch={mail,pw,sitz};ausManager=false;$('#wken',s.el).value=mail;$('#wpw',s.el).value=pw;$('[data-do=go]',s.el).click()})},
    async go(){if(busy)return;const k=$('#wken',s.el).value.trim().replace(/^@/,'').toLowerCase(),pw=$('#wpw',s.el).value,e=$('.rerr',s.el),b=$('[data-do=go]',s.el),sag=t=>{e.hidden=!t;e.textContent=t||''};if(!k||!pw)return sag('Please enter both');busy=true;sag('');b.disabled=true;b.textContent='One moment …';
    const f=await wechselLogin(k,pw,frisch?.mail===k&&frisch.pw===pw?frisch.sitz:null,ausManager);if(f){if(sbSess&&frisch?.sitz.access_token===sbSess.at)frisch=null;busy=false;b.disabled=false;b.textContent='Log in';sag(f)}}},'<button class="btn" data-do="go">Log in</button>');
  s.el.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('#wken,#wpw')){e.preventDefault();e.target.id==='wken'&&!$('#wpw',s.el).value?$('#wpw',s.el).focus():$('[data-do=go]',s.el).click()}});s.el.addEventListener('submit',e=>e.preventDefault());s.el.addEventListener('input',()=>ausManager=false);
  pwHolen((id,pw)=>{if(!s.el.isConnected||busy)return;$('#wken',s.el).value=id;$('#wpw',s.el).value=pw;ausManager=true;$('[data-do=go]',s.el).click()})}
