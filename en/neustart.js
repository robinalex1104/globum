// Konto zurücksetzen: Alben, Beiträge, Freunde und Chats weg, Konto und Einstellungen bleiben (Server: zuruecksetzen in schema.sql)
// Alle Bilder und Videos vom Gerät nehmen, auch aus Papierkorb, Entwurf, Fensterplatz und Chats. Die genannten Bilder bleiben
function dateienWeg(...bleibt){const da=new Set(bleibt.filter(Boolean).flatMap(b=>[b.id,b.org?.id]));dropDraft();dropBlobs(S.albums.flatMap(a=>a.photos));dropBlobs(Object.keys(urls).filter(k=>!da.has(k.replace(/-v$/,''))).map(id=>({id})))}
// Neuer leerer Stand. Einstellungen bleiben alle, es fallen nur die hier genannten Inhalte weg
function leererStand(){const x=X(),n=x.net,s={...S,albums:[],trash:[],people:[],ticks:{c:{},r:{}},sug:[],dots:[],wunsch:[]};for(const k of['draft','jahre','sichT','umz','tipp','start','auto'])delete s[k];
  const social={me:x.me,friends:[],req:[],sent:[],posts:[],react:{},comm:{},saved:[],seen:{},stories:[],read:[],inv:[],nx:[],chats:{}};for(const k of['block','hinwWeg','warn','avNeu','fbq'])if(x[k]!==undefined)social[k]=x[k];
  if(n){social.net={id:n.id,seq:n.seq,albums:[],posts:[],users:{},filmNach:1};for(const k of['handle','avS','einfS','kl','klg','ger'])if(n[k]!==undefined)social.net[k]=n[k];for(const u of x.block||[])if(n.users?.[u])social.net.users[u]=n.users[u]}
  s.social=social;return s}
let nullAn=false;
const nullSperre=()=>sperrDa()?'This isn’t possible while your account is suspended':/^k[0-9a-f]{8}-[0-9a-f-]{27}$/.test(NETP()?.id||'')&&!supaOn()?'Please log in again first':'';
// Vorher ein Code per E-Mail. Auch der Server verlangt ihn: Die Sitzung muss in den letzten 10 Minuten mit einem Code entstanden sein. Gibt einen Fehlertext zurück, '' = erledigt
async function nullMitCode(){const f=nullSperre();if(f)return f;const nichts='No connection. Nothing was deleted';if(!supaOn())return kontoNull();const an=await mailAn();if(an===null)return nichts;if(!an)return kontoNull();
  const mail=await sbMail();if(!mail)return nichts;const z=await mailCode(mail,'otp','Enter code','Reset account',`${APPN} has sent a code to <b>${esc(mail)}</b>. As soon as you confirm it, your account will be emptied.`);if(!z.r)return z.zu?'Nothing was deleted without the code':z.err+'. Nothing was deleted';
  if(z.r.user?.id!==sbSess?.uid)return'That didn’t work. Nothing was deleted';const alt=sbSess.at;sbKeep(z.r);if(alt!==z.r.access_token)sbEnde(alt);return kontoNull()}
// Gibt einen Fehlertext zurück, '' = erledigt. Erst der Server, dann das Gerät: Klappt es dort nicht, bleibt alles, wie es war
async function kontoNull(){if(nullAn)return'Just a moment longer';const g=nullSperre();if(g)return g;
  nullAn=true;netStop();const an=S.netOn&&NETP();
  try{for(let i=0;netBusy&&i<100;i++)await new Promise(r=>setTimeout(r,100));if(netBusy)return'That didn’t work just now. Try again in a moment';netBusy=true;
    if(an){const r=await netCall('zuruecksetzen',{id:NETP().id});if(!r.ok)return r.status===0?'No connection. Nothing was deleted':r.fehler||'That didn’t work. Nothing was deleted';await drLeer()}
    netForget();dateienWeg(X().me.av);S=leererStand();if(an&&gerN)NETP().nullEv=1;Object.assign(F,{q:'',people:[],years:[]});aview='alle';await keepNow();restart();toast('Your account is empty again');return''}
  finally{netBusy=false;nullAn=false;if(an)netInit()}}
function nullSheet(){let err='',busy=false;const p=(t,l)=>`<div class="f"><span>${t}</span><ul class="nullu">${l.map(x=>`<li>${x}</li>`).join('')}</ul></div>`,
  draw=()=>{s.draw(`<p>Your account will then be empty, as if you’d just signed up. This can’t be undone.${supaOn()&&mailDa!==false?' To be safe, you’ll get a code by e-mail first.':''}</p>${p('What gets deleted',['All albums, photos and videos in '+APPN+', including archive and bin. The photos in your gallery stay',...(drDa()&&DR().an?['The “Globum” folder in your Google Drive, where it stays in the trash for another 30 days. After that, Drive is disconnected']:[]),'Your dream destinations on the map','Your posts, comments, stamps and window seat pictures','All friends, requests, chats and groups','Shared albums you created, for the others too'])}${p('What stays',['Name, username, passport photo, e-mail address and password','Your settings and blocked people'])}${sichAlben().length?`<div class="list"><button class="li" data-do="sich">${IC.down}<span>Back up albums first<small class="small">As a file you can restore later</small></span>${IC.next}</button></div>`:''}${err?`<small class="rerr" role="alert">${esc(err)}</small>`:''}`);
    s.foot(`<button class="btn ghost" data-do="close" ${busy?'disabled':''}>Cancel</button><button class="btn warn" data-do="los" ${busy?'disabled':''}>${busy?'One moment …':'Reset'}</button>`)};
  const s=sheet('Reset account?','',{sich(){if(busy)return;s.close();sicherSheet()},async los(){if(busy)return;busy=true;err='';draw();err=await nullMitCode();busy=false;if(err&&s.el.isConnected)draw()}},' ');draw()}
// Alle Beispiele entfernen oder zurückholen (Robin, 28.12.2026), Reiter Projekt. Aufgeräumt wird beim Neustart in leerStart (store.js). Gilt für dieses Gerät
async function beiNeu(an){if(LADE.aktiv||LADE.q.length)return toast('Photos are still loading. Try again in a moment');
  try{an?localStorage.removeItem('globum.leer'):localStorage.setItem('globum.leer','1')}catch(e){return toast('That didn’t work')}
  if(an){const f=freshState(),x=X(),g=f.social;S.albums.push(...f.albums.filter(a=>!album(a.id)));S.people.push(...f.people.filter(p=>!person(p.id)));S.sug=f.sug;x.friends=[...g.friends,...x.friends.filter(u=>!istBspU(u))];x.req=[...new Set([...x.req,...g.req])];x.inv=[...(x.inv||[]),...g.inv];x.chats={...g.chats,...x.chats};x.saved=[...new Set([...x.saved,...g.saved])]}
  save();await keepNow();try{sessionStorage.setItem('globum.flott','1')}catch(e){}neuLaden()}
async function beiWeg(){if(await confirmSheet('Remove all examples?','Example friends, example albums, their chats, posts, window seats, requests and contacts disappear from this device. Your own albums and your real friends stay. The app restarts briefly.','Remove'))beiNeu(false)}
async function beiHer(){if(await confirmSheet('Bring back the examples?','Example friends and example albums come back as they were at the start. Nothing changes in your own albums or with your real friends. The app restarts briefly.','Restore'))beiNeu(true)}
