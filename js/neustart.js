// Konto zurücksetzen: Alben, Beiträge, Freunde und Chats weg, Konto und Einstellungen bleiben (Server: zuruecksetzen in schema.sql)
// Alle Bilder und Videos vom Gerät nehmen, auch aus Papierkorb, Entwurf, Fensterplatz und Chats. Die genannten Bilder bleiben
function dateienWeg(...bleibt){const da=new Set(bleibt.filter(Boolean).flatMap(b=>[b.id,b.org?.id]));dropDraft();dropBlobs(S.albums.flatMap(a=>a.photos));dropBlobs(Object.keys(urls).filter(k=>!da.has(k.replace(/-v$/,''))).map(id=>({id})))}
// Neuer leerer Stand. Einstellungen bleiben alle, es fallen nur die hier genannten Inhalte weg
function leererStand(){const x=X(),n=x.net,s={...S,albums:[],trash:[],people:[],ticks:{c:{},r:{}},sug:[],dots:[],wunsch:[]};for(const k of['draft','jahre','sichT','umz','tipp','auto'])delete s[k];
  const social={me:x.me,friends:[],req:[],sent:[],posts:[],react:{},comm:{},saved:[],seen:{},stories:[],read:[],inv:[],nx:[],chats:{}};for(const k of['block','hinwWeg','warn','avNeu','fbq'])if(x[k]!==undefined)social[k]=x[k];
  if(n){social.net={id:n.id,seq:n.seq,albums:[],posts:[],users:{},filmNach:1};for(const k of['handle','avS','einfS','kl'])if(n[k]!==undefined)social.net[k]=n[k];for(const u of x.block||[])if(n.users?.[u])social.net.users[u]=n.users[u]}
  s.social=social;return s}
let nullAn=false;
const nullSperre=()=>sperrDa()?'Solange dein Konto gesperrt ist, geht das nicht':/^k[0-9a-f]{8}-[0-9a-f-]{27}$/.test(NETP()?.id||'')&&!supaOn()?'Melde dich dafür erst wieder an':'';
// Vorher ein Code per E-Mail. Auch der Server verlangt ihn: Die Sitzung muss in den letzten 10 Minuten mit einem Code entstanden sein. Gibt einen Fehlertext zurück, '' = erledigt
async function nullMitCode(){const f=nullSperre();if(f)return f;const nichts='Keine Verbindung. Es wurde nichts gelöscht';if(!supaOn())return kontoNull();const an=await mailAn();if(an===null)return nichts;if(!an)return kontoNull();
  const mail=await sbMail();if(!mail)return nichts;const z=await mailCode(mail,'otp','Code eingeben','Konto zurücksetzen',`${APPN} hat einen Code an <b>${esc(mail)}</b> geschickt. Sobald du ihn bestätigst, wird dein Konto geleert.`);if(!z.r)return z.zu?'Ohne den Code wurde nichts gelöscht':z.err+'. Es wurde nichts gelöscht';
  if(z.r.user?.id!==sbSess?.uid)return'Das hat nicht geklappt. Es wurde nichts gelöscht';const alt=sbSess.at;sbKeep(z.r);if(alt!==z.r.access_token)sbEnde(alt);return kontoNull()}
// Gibt einen Fehlertext zurück, '' = erledigt. Erst der Server, dann das Gerät: Klappt es dort nicht, bleibt alles, wie es war
async function kontoNull(){if(nullAn)return'Einen Moment noch';const g=nullSperre();if(g)return g;
  nullAn=true;netStop();const an=S.netOn&&NETP();
  try{for(let i=0;netBusy&&i<100;i++)await new Promise(r=>setTimeout(r,100));if(netBusy)return'Das hat gerade nicht geklappt. Versuch es gleich noch einmal';netBusy=true;
    if(an){const r=await netCall('zuruecksetzen',{id:NETP().id});if(!r.ok)return r.status===0?'Keine Verbindung. Es wurde nichts gelöscht':r.fehler||'Das hat nicht geklappt. Es wurde nichts gelöscht'}
    netForget();dateienWeg(X().me.av);S=leererStand();Object.assign(F,{q:'',people:[],years:[]});aview='alle';await keepNow();restart();toast('Dein Konto ist wieder leer');return''}
  finally{netBusy=false;nullAn=false;if(an)netInit()}}
function nullSheet(){let err='',busy=false;const p=(t,l)=>`<div class="f"><span>${t}</span><ul class="nullu">${l.map(x=>`<li>${x}</li>`).join('')}</ul></div>`,
  draw=()=>{s.draw(`<p>Danach ist dein Konto leer, wie frisch angemeldet. Das lässt sich nicht rückgängig machen.${supaOn()&&mailDa!==false?' Zur Sicherheit bekommst du vorher einen Code per E-Mail.':''}</p>${p('Das wird gelöscht',['Alle Alben, Bilder und Videos in '+APPN+', auch Archiv und Papierkorb. Die Bilder in deiner Galerie bleiben','Deine Wunschziele auf der Karte','Deine Beiträge, Kommentare, Stempel und Bilder am Fensterplatz','Alle Freunde, Anfragen, Chats und Gruppen','Gemeinsame Alben, die du angelegt hast, auch bei den anderen'])}${p('Das bleibt',['Name, Benutzername, Passfoto, E-Mail-Adresse und Passwort','Deine Einstellungen und blockierte Personen'])}${sichAlben().length?`<div class="list"><button class="li" data-do="sich">${IC.down}<span>Vorher Alben sichern<small class="small">Als Datei, die du später wieder einspielen kannst</small></span>${IC.next}</button></div>`:''}${err?`<small class="rerr" role="alert">${esc(err)}</small>`:''}`);
    s.foot(`<button class="btn ghost" data-do="close" ${busy?'disabled':''}>Abbrechen</button><button class="btn warn" data-do="los" ${busy?'disabled':''}>${busy?'Einen Moment …':'Zurücksetzen'}</button>`)};
  const s=sheet('Konto zurücksetzen?','',{sich(){if(busy)return;s.close();sicherSheet()},async los(){if(busy)return;busy=true;err='';draw();err=await nullMitCode();busy=false;if(err&&s.el.isConnected)draw()}},' ');draw()}
