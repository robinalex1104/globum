// Echter Server mit Supabase. Ersetzt den kleinen Test-Server aus serve.py, die App merkt davon kaum etwas:
// netCall() fragt statt /api/... die Funktionen in supabase/schema.sql (hallo, tun, abholen, weg).
// Ohne Zusatzbibliothek, nur fetch. Anmeldung über Supabase Auth mit E-Mail und Passwort.
// Hier stehen nur die öffentliche Adresse und der öffentliche "anon"-Schlüssel. Der geheime service_role-Schlüssel gehört nie in die App.
// Zum Testen ohne echtes Projekt: localStorage 'globum.supa' = {"url":"http://127.0.0.1:8080","key":"test"} nutzt die Nachbildung in serve.py
const SUPA=(()=>{try{const o=JSON.parse(localStorage.getItem('globum.supa')||'null');if(o?.url)return o}catch(e){}return{url:'https://vsqrlcopepfpypetikdl.supabase.co',key:'sb_publishable_6uuAYkg37xffUnvFcmN9FA_nRkZpTd2'}})();
const SBKEY='globum.sb';
const supaReady=()=>!!(SUPA.url&&SUPA.key);
const supaOn=()=>supaReady()&&S.netOn&&S.netMode==='supa';
let sbSess=(()=>{try{return JSON.parse(localStorage.getItem(SBKEY)||'null')}catch(e){return null}})();
function sbKeep(s){sbSess=s?{at:s.access_token,rt:s.refresh_token,exp:Date.now()+(s.expires_in||3600)*1000,uid:s.user?.id||sbSess?.uid}:null;if(fremdTab())return;s?localStorage.setItem(SBKEY,JSON.stringify(sbSess)):localStorage.removeItem(SBKEY)}

async function sbAuth(path,body){if(AUSFALL)return{ok:false,status:0};
  // Sprache der E-Mails: Der Server liest sie am Konto ab (en = '1' oder leer)
  const en=SPRACHE==='en';if(en&&(path==='signup'||path==='otp'))body={...body,data:{...body?.data,en:'1'}};
  try{const r=await fetch(SUPA.url+'/auth/v1/'+path,{method:'POST',headers:{apikey:SUPA.key,'content-type':'application/json',...(sbSess&&path.startsWith('logout')?{authorization:'Bearer '+sbSess.at}:{})},body:JSON.stringify(body||{})});
    const j=await r.json().catch(()=>({}));if(j.access_token&&j.user&&!!j.user.user_metadata?.en!==en)await fetch(SUPA.url+'/auth/v1/user',{method:'PUT',headers:{apikey:SUPA.key,'content-type':'application/json',authorization:'Bearer '+j.access_token},body:JSON.stringify({data:{en:en?'1':''}})}).catch(()=>{});
    return{ok:r.ok,status:r.status,...j}}catch(e){return{ok:false,status:0}}}
// Gültiger Zugangsschlüssel, bei Bedarf erneuert (er läuft nach einer Stunde ab)
let sbNeu=null;
async function sbToken(){if(!sbSess)return null;if(Date.now()<sbSess.exp-60000)return sbSess.at;
  return sbNeu||=sbFrisch().finally(()=>sbNeu=null)}
// Nur eine echte Absage (400, 401, 403) meldet ab. Bei Störung oder zu vielen Anfragen bleibt die Anmeldung, der nächste Versuch kommt von selbst
async function sbFrisch(){const alt=sbSess,r=await sbAuth('token?grant_type=refresh_token',{refresh_token:alt.rt});if(sbSess!==alt)return sbSess?.at||null;
  if(r.ok&&r.access_token){sbKeep(r);return sbSess.at}if([400,401,403].includes(r.status)){sbKeep(null);return null}return alt.at}
// Kennt der Server mehrere Geräte schon? Sonst wie bisher, bis zum nächsten Start
let gerKann=true;
async function sbRpc(fn,args){const t=await sbToken();if(!t)return{ok:false,status:401,fehler:'Bitte neu anmelden'};
  if(AUSFALL)return{ok:false,status:0,fehler:'Keine Verbindung'};
  try{const r=await fetch(SUPA.url+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:SUPA.key,authorization:'Bearer '+t,'content-type':'application/json'},body:JSON.stringify(args||{})});
    // Fehler auf der Seite des Servers zählen wie keine Verbindung: Die App merkt sich alles und versucht es später noch einmal
    const j=await r.json().catch(()=>({}));if(SPRACHE==='en'&&j.fehler)j.fehler=enFehl(j.fehler);if(r.status>=500)return{ok:false,status:0,kaputt:1,fehler:'Der Server hat gerade ein Problem'};if(j.code==='PT403'||j.zu===true&&j.status===403){sperrAn();return{ok:false,status:0,zu:1,fehler:'Dein Konto ist gesperrt'}}if(j.code==='PT401')sbKeep(null);if(r.status===401&&sbSess&&Date.now()>sbSess.exp-60000)return{ok:false,status:0,fehler:'Keine Verbindung'};if(!r.ok)return{ok:false,status:r.status,fehler:r.status===404?'Das kann der Server noch nicht':j.message||'Server-Fehler'};return{...j,ok:j.status===200}}catch(e){return{ok:false,status:0,fehler:'Keine Verbindung'}}}

// Übersetzung der Test-Netz-Aufrufe
async function supaCall(path,body){
  if(path==='hallo')return sbRpc('hallo',{name:body.name,handle:body.handle,bio:body.bio||'',offen:!!body.offen,geburt:/^\d{4}-\d\d-\d\d$/.test(X().me.born||'')?X().me.born:null});
  if(path.startsWith('post?')){const a={nach:+new URLSearchParams(path.slice(5)).get('nach')||0},r0=gerKann?await sbRpc('abholen',{...a,dazu:netKennt(),geraet:gerId(),gname:vtName()}):{status:404};if(r0.status!==404)return r0;gerKann=false;const r=await sbRpc('abholen',{...a,dazu:netKennt()});return r.status===404?sbRpc('abholen',a):r}
  if(path==='tun')return sbRpc('tun',{typ:body.typ,an:body.an||null,daten:body.daten||{}});
  if(path==='gemerkt')return sbRpc('gemerkt',{ids:body.ids,ohne:body.ohne||[]});
  if(path==='zuruecksetzen')return sbRpc('zuruecksetzen');
  if(path==='weg'){const r=await sbRpc('weg');if(r.ok)sbKeep(null);return r}
  return{ok:false,status:404,fehler:'Gibt es nicht'}}
// Ein einzelner Fehler des Servers ist noch keine Störung: Einem neuen Gerät stellt er viel zusammen und bricht dabei auch mal ab. Erst nach dem vierten hintereinander kommt der Hinweis
let sbKap=0;(()=>{const old=netCall;netCall=async(path,body)=>{if(!supaOn())return old(path,body);const r=await supaCall(path,body);sbKap=r.kaputt?sbKap+1:0;if(!r.kaputt||sbKap>3)netOffline(r.status===0&&!r.zu);if(r.status===401&&!sbSess)supaLost();return r}})();
(()=>{const roh=netCall;netCall=async(path,body)=>{const r=await roh(path,body);return path==='gemerkt'||path.startsWith('post?')?rein(r):r}})();
// Beim Wechsel zwischen Test-Netz und Server: Konten, Freunde und Beiträge des alten Netzes vergessen
function netForget(){const n=X().net;for(const u in USERS)if(USERS[u].net)USERS[u].gone=1;const keep=u=>!isNet(u);X().friends=X().friends.filter(keep);X().req=X().req.filter(keep);X().sent=X().sent.filter(keep);
  if(n){n.posts?.forEach(p=>{const i=FPOSTS.indexOf(FPOSTS.find(x=>x.id===p.id));if(i>=0)FPOSTS.splice(i,1)});n.albums?.forEach(a=>{const i=FR.findIndex(x=>x.id===a.id);if(i>=0)FR.splice(i,1)});for(const u in n.fen||{})fenWeg(u,[...n.fen[u]])}}
function supaLost(){TEAM=false;netStop();toast('Die Anmeldung am Server ist abgelaufen. Bitte neu verbinden')}

// Verbinden: anmelden oder neues Konto anlegen. Danach läuft alles wie im Test-Netz, nur echt
function supaSheet(){if(!supaReady())return toast('Noch keine Server-Adresse eingetragen (supa.js)');
  const me=X().me;let err='',busy=false,mode='in',mail=me.email||'',pw='';
  const s=sheet('Globum-Server','',{async go(){if(busy)return;mail=$('#sbm').value.trim();pw=$('#sbp').value;if(!/^\S+@\S+\.\S+$/.test(mail)){err='Bitte eine E-Mail-Adresse eingeben';return draw()}
      if(mode==='neu'){const w=pwWeak(pw);if(w){err=w;return draw()}}
      busy=true;draw();let r=mode==='neu'?await sbAuth('signup',{email:mail,password:pw}):await sbAuth('token?grant_type=password',{email:mail,password:pw});busy=false;
      if(r.status===0){err='Keine Verbindung zum Server';return draw()}
      if(!r.ok){err=/already|registered|exists/i.test(r.msg||r.error_description||r.message||'')?'Diese E-Mail ist schon angemeldet. Tippe auf „Anmelden“':/invalid/i.test(r.error_description||r.msg||r.error||'')?'E-Mail oder Passwort stimmt nicht':(r.msg||r.error_description||'Hat nicht geklappt');return draw()}
      if(!r.access_token){err='';s.close();return sheet('Fast geschafft','<p>Globum hat dir eine E-Mail geschickt. Tippe dort auf den Link und melde dich danach hier an.</p>')}
      if(mode==='in'){busy=true;const z=await anmeldeCode(r,mail);busy=false;if(z.err){err=z.err;return draw()}r=z.r}
      supaStart(r);s.close();toast('Mit dem Globum-Server verbunden')},
    neu(){mail=$('#sbm').value;pw=$('#sbp').value;mode=mode==='neu'?'in':'neu';err='';draw()},
    async aus(){await sbAuth('logout?scope=local');sbKeep(null);S.netOn=false;save();netStop();s.close();toast('Vom Server abgemeldet')}},'');
  const draw=()=>{s.foot(sbSess&&supaOn()?'<button class="btn ghost" data-do="aus">Abmelden</button>':`<button class="btn" data-do="go" ${busy?'disabled':''}>${busy?'Einen Moment …':mode==='neu'?'Konto anlegen':'Anmelden'}</button>`);
    s.draw(sbSess&&supaOn()?`<p class="small">Verbunden. Freunde, Beiträge und Chats laufen über den Globum-Server.</p>`:`
    <p class="small">${mode==='neu'?'Neues Konto auf dem Globum-Server anlegen.':'Mit deinem Konto auf dem Globum-Server anmelden.'}</p>
    <label class="f"><span>E-Mail</span><input id="sbm" class="inp" type="email" autocomplete="email" value="${esc(mail)}"></label>
    <label class="f"><span>Passwort</span><span class="pww"><input id="sbp" class="inp" type="password" autocomplete="${mode==='neu'?'new-password':'current-password'}" value="${esc(pw)}">${PWEYE}</span>${mode==='neu'?'<small class="rhint">Mindestens 8 Zeichen, ein Buchstabe, eine Zahl und ein Sonderzeichen.</small>':''}</label>
    ${err?`<small class="rerr" role="alert">${esc(err)}</small>`:''}
    <p><button class="btn ghost" data-do="neu">${mode==='neu'?'Ich habe schon ein Konto':'Neues Konto anlegen'}</button></p>`)};
  draw()}

// Nach erfolgreicher Anmeldung am Server: Sitzung merken und das Netz starten
function supaStart(r){sbKeep(r);if(X().net?.id!=='k'+sbSess.uid){/* Alben und Wunschziele bleiben auf dem Gerät, gehören aber dem Konto davor. Ins Google Drive des anderen kommen sie nie (27.12.2026) */const alt=X().net?.id,ich='k'+sbSess.uid;for(const a of[...S.albums,...(S.trash||[]).map(e=>e.a),...(S.wunsch||[])]){if(a.kto===ich)delete a.kto;else if(alt&&!a.kto&&!a.owner)a.kto=alt}netForget();X().net={id:'k'+sbSess.uid,seq:0,albums:[],posts:[],users:{}}}S.netOn=true;S.netMode='supa';save();netInit()}
// Adresse des Kontos, wie der Server sie kennt. null = keine Verbindung
async function sbMail(){const mail=X().me.email,t=await sbToken();if(t)try{const r=await fetch(SUPA.url+'/auth/v1/user',{headers:{apikey:SUPA.key,authorization:'Bearer '+t}});if(r.ok)return(await r.json()).email||mail}catch(e){return null}return mail}
// Neue Sitzung desselben Kontos übernehmen
const sbNimm=l=>{if(!sbSess||sbSess.uid===l.user?.id)supaOn()?sbKeep(l):supaStart(l)};
// Passwort am Server ändern. Das bisherige wird dabei am Server geprüft, danach kommt ein Code per E-Mail. Gibt einen Fehlertext zurück, '' = geändert
async function supaPw(alt,neu){if(alt===neu)return'Das neue Passwort ist dasselbe wie das bisherige';const mail=await sbMail();if(!mail)return'Keine Verbindung zum Server. Dein Passwort bleibt, wie es war';
  let l=await sbAuth('token?grant_type=password',{email:mail,password:alt});if(l.status===0)return'Keine Verbindung zum Server. Dein Passwort bleibt, wie es war';if(l.status===429)return'Zu viele Versuche. Bitte warte kurz';if(!l.ok)return'Das bisherige Passwort stimmt nicht';
  const an=await mailAn();if(an!==false){await sbEnde(l.access_token);if(an===null)return'Keine Verbindung zum Server. Dein Passwort bleibt, wie es war';const z=await mailCode(mail,'recover','Passwort ändern','Passwort ändern');if(z.err)return z.err+'. Dein Passwort bleibt, wie es war';l=z.r}
  try{const r=await fetch(SUPA.url+'/auth/v1/user',{method:'PUT',headers:{apikey:SUPA.key,authorization:'Bearer '+l.access_token,'content-type':'application/json'},body:JSON.stringify({password:neu})});
    if(!r.ok){const j=await r.json().catch(()=>({}));return/different|same/i.test((j.msg||j.message||'')+(j.error_code||''))?'Das neue Passwort ist dasselbe wie das bisherige':'Der Server hat das neue Passwort nicht angenommen'}}catch(e){return'Keine Verbindung zum Server. Dein Passwort bleibt, wie es war'}
  sbNimm(l);if(an!==false)await vtNeu(l);return''}
// Bei der Anmeldung in der App gleich das Server-Konto: neu anlegen oder, wenn es die E-Mail schon gibt, mit demselben Passwort anmelden.
// Gibt einen Fehlertext für das Formular zurück oder '' wenn alles geklappt hat
async function supaJoin(mail,pw,neu){if(!supaReady()||!mail||!pw)return'';let da=0,r=neu?await sbAuth('signup',{email:mail,password:pw}):null;
  if(neu&&r.status===429)return mailFehler(r);if(!r||!r.ok&&/already|registered|exists/i.test(r.msg||r.error_description||r.message||'')){da=1;r=await sbAuth('token?grant_type=password',{email:mail,password:pw})}
  if(r.status===0)return'Keine Verbindung zum Server. Bitte gleich nochmal versuchen';if(!r.ok&&/not.*authorized|invalid.*mail|address_invalid|sending/i.test((r.error_code||'')+(r.msg||'')))return mailFehler(r);if(!r.ok)return neu?'Diese E-Mail hat schon ein Konto mit einem anderen Passwort':'E-Mail oder Passwort stimmt nicht';
  if(!r.access_token&&r.identities?.length===0){da=1;r=await sbAuth('token?grant_type=password',{email:mail,password:pw});if(r.status===0)return MAILWEG;if(!r.ok&&!/confirm/i.test((r.error_code||'')+(r.msg||'')))return'Diese E-Mail hat schon ein Konto mit einem anderen Passwort'}
  if(!r.access_token){r=await mailBestaetigen(mail,pw);if(!r)return'Deine E-Mail-Adresse ist noch nicht bestätigt';vtOffen=r}else if(da){const z=await anmeldeCode(r,mail);if(z.err)return z.err;r=z.r}supaStart(r);return''}
// Anmelden mit E-Mail oder Benutzername. Lädt das Profil vom Server, bevor das Netz startet: sonst würde ein neues Gerät es mit leeren Angaben überschreiben.
// Ergebnis: {err} oder {r, mail, konto}, konto null = am Server gibt es noch kein Profil, undefined = Server kann es noch nicht sagen
// sitz = Sitzung aus „Passwort vergessen“, dort wurde der Code gerade schon eingegeben
// still = nur prüfen und das Profil holen, das offene Konto bleibt angemeldet (wechsel.js)
async function supaLogin(ken,pw,sitz,still){let mail=ken;const weg='Keine Verbindung zum Server. Bitte gleich nochmal versuchen',me=X().me;
  if(!ken.includes('@')){let a;try{const r=await fetch(SUPA.url+'/rest/v1/rpc/anmelde_mail',{method:'POST',headers:{apikey:SUPA.key,'content-type':'application/json'},body:JSON.stringify({kennung:ken,passwort:pw})});a=r.ok?await r.json():{status:r.status}}catch(e){return{err:weg,netz:1}}
    if(a.status===429)return{err:'Zu viele Versuche. Bitte warte eine Viertelstunde oder nimm deine E-Mail-Adresse'};
    if(a.status===404){if(me.email&&(me.handle||'').toLowerCase()===ken)mail=me.email;else return{err:'Mit dem Benutzernamen geht es hier noch nicht. Bitte nimm deine E-Mail-Adresse'}}
    else if(a.mail)mail=a.mail;else return{err:'Benutzername oder Passwort stimmt nicht'}}
  let schon=!!sitz,r=sitz||await sbAuth('token?grant_type=password',{email:mail,password:pw});if(r.status===0)return{err:weg,netz:1};if(r.status===429)return{err:'Zu viele Versuche. Bitte warte kurz'};
  if(!r.ok&&/confirm/i.test((r.error_code||'')+(r.msg||''))){r=await mailBestaetigen(mail,pw,true);if(!r)return{err:'Deine E-Mail-Adresse ist noch nicht bestätigt'};schon=true}
  if(!r.ok)return{err:ken.includes('@')?'E-Mail oder Passwort stimmt nicht':'Benutzername oder Passwort stimmt nicht'};
  if(!schon){const z=await anmeldeCode(r,mail);if(z.err)return z;r=z.r}else if(!await vtNeu(r))vtOffen=r;
  if(still)try{const q=await fetch(SUPA.url+'/rest/v1/rpc/mein_konto',{method:'POST',headers:{apikey:SUPA.key,authorization:'Bearer '+r.access_token,'content-type':'application/json'},body:'{}'}),p=await q.json();return q.ok&&p.status===200?{r,mail,konto:p.konto||null}:{err:p.message||p.fehler||weg}}catch(e){return{err:weg,netz:1}}
  sbKeep(r);const p=await sbRpc('mein_konto');if(!sbSess)return{err:p.fehler};if(p.status===0){sbKeep(null);return{err:weg,netz:1}}return{r,mail,konto:p.ok?p.konto||null:undefined}}
// Passwortmanager: nach dem Anmelden zum Speichern anbieten, beim Anmelden gespeicherte Zugänge vorschlagen.
// In der Android-App über Android selbst (MainActivity), im Browser über dessen eigenen Speicher
function pwMerken(id,pw){const h=window.GlobumHuelle;try{if(h){h.passwortMerken?.(id,pw);return}if(window.PasswordCredential)navigator.credentials.store(new PasswordCredential({id,password:pw,name:X().me.name||id})).catch(()=>{})}catch(e){}}
let pwDa=null;function pwHolen(f){const h=window.GlobumHuelle;if(!h?.passwortHolen)return;pwDa=(id,pw)=>{pwDa=null;f(id,pw)};h.passwortHolen()}
// Neues Gerät: das kleine Passfoto vom Server übernehmen, falls hier noch keins liegt
async function avVomServer(d,x=X()){if(!BILDOK.test(d))return;try{const b=await(await fetch(d)).blob(),id=uid();await putBlob(id,b);x.me.av={id,t:Date.now(),lat:null,lon:null,cap:'',land:false,ar:.8,px:128e3};x.avNeu=id}catch(e){}}
