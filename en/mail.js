// Codes per E-Mail: Passwort vergessen, E-Mail bestätigen, Zustimmung der Eltern (unter ELTERNAGE).
// Alles schaltet sich selbst frei, sobald am Server "Confirm email" an ist (mailer_autoconfirm false). Einrichtung: supabase/E-Mail-Anleitung.md
// Der Code kommt aus der E-Mail, man tippt ihn in der App ein. So braucht es keine Links zurück in die App.
let mailDa=null;
// true = Server verschickt E-Mails, false = noch nicht, null = keine Verbindung
async function mailAn(){if(!supaReady())return false;if(mailDa!==null)return mailDa;try{const r=await fetch(SUPA.url+'/auth/v1/settings',{cache:'no-store',headers:{apikey:SUPA.key}});if(!r.ok)return null;return mailDa=(await r.json()).mailer_autoconfirm===false}catch(e){return null}}
const MAILOK=/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i,MAILWEG='No connection to the server. Please try again in a moment';
const mailFehler=r=>r.status===0?MAILWEG:r.status===429?'Too many e-mails have just been sent. Please wait a moment and try again':/invalid.*mail|mail.*invalid|not.*authorized/i.test((r.error_code||'')+' '+(r.msg||''))?'No e-mail can be sent to this address':'The e-mail couldn’t be sent. Please try again later';
const codeFehler=r=>r.status===0?MAILWEG:r.status===429?'Too many attempts. Please wait a moment':'The code is wrong or has expired';
const codeFeld=`<label class="f"><span>Code from the e-mail</span><input id="mcode" class="inp mcode" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="10" enterkeyhint="done"></label>`;

// Fenster mit Code-Feld. pruefe(code) gibt einen Fehlertext zurück oder '' wenn alles stimmt. Ergebnis: true, oder false beim Schließen
function codeSheet({titel,text,unten='',knopf='Continue',pruefe,neu}){return new Promise(fertig=>{let ok=false,busy=false,t0=Date.now(),uhr;
  const f=t=>{const e=$('#mcerr',s.el);if(e){e.hidden=!t;e.textContent=t||''}},last=(on,t)=>{busy=on;const b=$('[data-do=go]',s.el);if(b){b.disabled=on;b.textContent=on?'One moment …':knopf}},
    warte=()=>{const b=$('[data-do=neu]',s.el);if(!b)return clearInterval(uhr);const r=60-Math.floor((Date.now()-t0)/1000);b.disabled=r>0;b.textContent=r>0?`New code in ${r} s`:'Send new code'};
  const s=sheet(titel,`${text}${codeFeld}<small class="rerr" id="mcerr" role="alert" hidden></small>${unten}<p><button class="pwlost" data-do="neu" disabled></button></p><p class="small">Nothing arrived? Have a look in your spam folder too.</p>`,{
    async go(){if(busy)return;const c=$('#mcode',s.el).value.replace(/\D/g,'');if(c.length<6){f('The code has at least 6 digits');return $('#mcode',s.el).focus()}f('');last(true);const e=await pruefe(c,s);last(false);if(!s.el.isConnected)return;if(e){f(e);return}ok=true;s.close()},
    async neu(){if(busy)return;t0=Date.now();warte();const r=await neu();if(!s.el.isConnected)return;if(r.ok){f('');toast('A new code is on its way')}else f(mailFehler(r))},
    input(){f('')}},`<button class="btn" data-do="go">${knopf}</button>`);
  s.el.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input')){e.preventDefault();$('[data-do=go]',s.el).click()}});
  warte();uhr=setInterval(warte,1000);s.onclose=()=>{clearInterval(uhr);fertig(ok)};setTimeout(()=>$('#mcode',s.el)?.focus(),350)})}

// Nach dem Registrieren oder beim Anmelden mit noch nicht bestätigter Adresse. Gibt die Sitzung zurück oder null
async function mailBestaetigen(mail,pw,schicken){let sitz=null;const neu=()=>sbAuth('resend',{type:'signup',email:mail});if(schicken){const r=await neu();if(!r.ok&&r.status!==429){toast(mailFehler(r));return null}}
  const ok=await codeSheet({titel:'Confirm e-mail',text:`<p>${APPN} has sent a code to <b>${esc(mail)}</b>. This makes sure the address is yours.</p>`,knopf:'Confirm',neu,
    async pruefe(c){const r=await sbAuth('verify',{type:'signup',email:mail,token:c});if(!r.ok||!r.access_token)return codeFehler(r);sitz=r;
      // Gab es schon eine unbestätigte Anmeldung mit anderem Passwort, gilt das jetzt eingegebene
      await sbPwSetzen(r.access_token,pw);return''}});return ok?sitz:null}
async function sbPwSetzen(at,pw){try{const r=await fetch(SUPA.url+'/auth/v1/user',{method:'PUT',headers:{apikey:SUPA.key,authorization:'Bearer '+at,'content-type':'application/json'},body:JSON.stringify({password:pw})}),j=await r.json().catch(()=>({}));return{ok:r.ok||/same_password|different from the old/i.test((j.error_code||'')+(j.msg||'')),status:r.status}}catch(e){return{ok:false,status:0}}}

// Zweiter Schritt nach dem Passwort, beim Anmelden (otp) und beim Ändern des Passworts (recover): Code an die Adresse des Kontos.
// Ergebnis: {r: neue Sitzung} oder {err}. Die Sitzung, die nur mit Passwort entstand, wird vorher beendet und nie gespeichert
async function mailCode(mail,weg,titel,knopf,satz,los,vt){const neu=()=>sbAuth(weg,weg==='otp'?{email:mail,create_user:false}:{email:mail}),v=await neu(),eben=v.status===429&&/after \d+ sec/i.test(v.msg||'');if(!v.ok&&!eben)return{err:mailFehler(v)};los?.();let r=null;
  await codeSheet({titel,text:`<p>${eben?`The last code sent to <b>${esc(mail)}</b> is still valid. Enter it here.`:satz||`To be safe, ${APPN} has sent a code to <b>${esc(mail)}</b>.`}</p>`,unten:vt?vtFeld:'',knopf,neu,async pruefe(c,s){const merk=$('#vtja',s.el)?.checked;const x=await sbAuth('verify',{type:weg==='otp'?'email':'recovery',email:mail,token:c});if(!x.ok||!x.access_token)return codeFehler(x);r=x;if(merk&&!await vtNeu(x))toast('The device couldn’t be remembered. You’ll get a code again next time');return''}});return r?{r}:{zu:1,err:'You can’t continue without the code from the e-mail'}}
const sbEnde=at=>fetch(SUPA.url+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey:SUPA.key,authorization:'Bearer '+at}}).catch(()=>{});
async function anmeldeCode(r,mail){const an=await mailAn();if(an===false||an&&await vtDa(r))return{r};await sbEnde(r.access_token);return an===null?{err:MAILWEG}:mailCode(mail,'otp','Enter code','Log in','',null,1)}

// Zuerst der Code, danach ein eigenes Fenster für das neue Passwort. fertig(passwort, sitzung) erst, wenn es am Server gilt
async function pwMitCode(mail,fertig,satz,los){const z=await mailCode(mail,'recover','Forgot password?','Continue',satz,los);if(!z.r)return z;let ok=false,busy=false;const f=t=>{const e=$('#mverr',s.el);e.hidden=!t;e.textContent=t||''};
  const s=sheet('New password',`<p>The code is right. Now set your new password.</p><label class="f"><span>New password</span><span class="pww"><input id="mpw" class="inp" type="password" maxlength="64" autocomplete="new-password" aria-describedby="pwr" enterkeyhint="done">${PWEYE}</span></label>${pwRules('')}<small class="rerr" id="mverr" role="alert" hidden></small>`,{input(t){f('');if(t.id==='mpw')$('#pwr',s.el).outerHTML=pwRules(t.value)},
    async go(b){if(busy)return;const n=$('#mpw',s.el).value;if(pwWeak(n))return f('The new password is still missing something, see above');busy=true;b.disabled=true;b.textContent='One moment …';const p=await sbPwSetzen(z.r.access_token,n);busy=false;if(p.ok){ok=true;s.close();return fertig(n,z.r)}if(!s.el.isConnected)return;b.disabled=false;b.textContent='Save password';f(p.status===0?MAILWEG:'The server didn’t accept the new password')}},'<button class="btn" data-do="go">Save password</button>');
  s.el.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='mpw'){e.preventDefault();$('[data-do=go]',s.el).click()}});setTimeout(()=>$('#mpw',s.el)?.focus(),350);
  s.onclose=()=>{if(ok||busy)return;sbEnde(z.r.access_token);toast('Your password stays as it was')};return z}
// Beim Anmelden: E-Mail eingeben, Code, neues Passwort, danach gleich anmelden
async function pwVergessen(vor,fertig){const an=await mailAn();if(an===null)return toast(MAILWEG);
  if(!an)return sheet('Forgot password?',`<p>${APPN} can’t send e-mails yet. So the password can’t be reset right now.</p>`,{},'<button class="btn" data-do="close">Got it</button>');
  let busy=false;const f=t=>{const e=$('#mverr',s.el);e.hidden=!t;e.textContent=t||''};
  const s=sheet('Forgot password?',`<p>${APPN} sends you a code. You use it to set a new password.</p><label class="f"><span>E-mail address</span><input id="mvm" class="inp" type="email" autocomplete="email" autocapitalize="none" value="${esc(vor?.includes('@')?vor:'')}" enterkeyhint="send"></label><small class="rerr" id="mverr" role="alert" hidden></small>`,{input(){f('')},
    async go(b){if(busy)return;const mail=$('#mvm',s.el).value.trim().toLowerCase();if(!MAILOK.test(mail)){f('Please check your e-mail address');return}busy=true;b.disabled=true;b.textContent='One moment …';
      const z=await pwMitCode(mail,(pw,sitz)=>{toast('Your new password is valid from now on');fertig(mail,pw,sitz)},`If there’s an account for <b>${esc(mail)}</b>, a code is now on its way there.`,()=>s.close());
      busy=false;if(!s.el.isConnected||z.r||z.zu)return;b.disabled=false;b.textContent='Send code';f(z.err)}},'<button class="btn" data-do="go">Send code</button>');
  s.el.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='mvm'){e.preventDefault();$('[data-do=go]',s.el).click()}});setTimeout(()=>$('#mvm',s.el)?.focus(),350)}
// In den Einstellungen, wenn man das bisherige Passwort nicht mehr weiß
async function pwVergessenHier(){const an=await mailAn();if(!an)return toast(an===null?MAILWEG:'E-mails can’t be sent right now');const mail=await sbMail();if(!mail)return toast(MAILWEG);
  const z=await pwMitCode(mail,async(pw,sitz)=>{sbNimm(sitz);X().me.pwh=await pwHash(pw);save();pwMerken(mail,pw);toast('Your password has been changed')});if(z.err)toast(z.zu?'Your password stays as it was':z.err)}

// Zustimmung der Eltern: Ein Elternteil bekommt den Code und gibt ihn ein. Der Server merkt sich Adresse und Zeitpunkt (Tabelle eltern).
async function elternFragen(){const st=await sbRpc('eltern_stand');if(st.ok&&st.ja)return true;if(st.status===0){toast(MAILWEG);return false}
  return new Promise(fertig=>{let busy=false,weiter=false;const f=t=>{const e=$('#elerr',s.el);e.hidden=!t;e.textContent=t||''};
    const s=sheet('Your parents’ consent',`<p>You’re under ${ELTERNAGE}. So your mother, your father or whoever has custody has to agree.</p><p>${APPN} sends this person an e-mail with a code. Whoever agrees enters it here.</p><label class="f"><span>E-mail address of a parent</span><input id="elm" class="inp" type="email" autocomplete="off" autocapitalize="none" value="${esc(st.mail||'')}" enterkeyhint="send"></label><small class="rerr" id="elerr" role="alert" hidden></small>`,{input(){f('')},
      async go(b){if(busy)return;const mail=$('#elm',s.el).value.trim().toLowerCase();if(!MAILOK.test(mail))return f('Please check the e-mail address');if(mail===(X().me.email||'').toLowerCase())return f('That’s your own address. Your parents’ address has to go here');
        busy=true;b.disabled=true;const neu=()=>sbAuth('otp',{email:mail,create_user:true,data:{eltern:'1'}});let r=await sbRpc('eltern_anfrage',{adresse:mail}),e=r.ok?'':r.status===0?MAILWEG:r.fehler||'Didn’t work';if(!e){r=await neu();if(!r.ok)e=mailFehler(r)}busy=false;b.disabled=false;if(!s.el.isConnected)return;if(e)return f(e);
        weiter=true;s.close();const ok=await codeSheet({titel:'Code for the parents',text:`<p>The code is on its way to <b>${esc(mail)}</b>.</p><p>For the parents: with the code you allow your child to use ${APPN} and agree to the terms of use and the privacy policy.</p>`,knopf:'Agree',neu,
          async pruefe(c){const v=await sbAuth('verify',{type:'email',email:mail,token:c});if(!v.ok||!v.access_token)return codeFehler(v);
            // Kurz mit dem Zugang der Eltern zustimmen, er wird nicht gespeichert
            try{const q=await fetch(SUPA.url+'/rest/v1/rpc/eltern_ja',{method:'POST',headers:{apikey:SUPA.key,authorization:'Bearer '+v.access_token,'content-type':'application/json'},body:JSON.stringify({kind:sbSess?.uid})}),j=await q.json().catch(()=>({}));
              fetch(SUPA.url+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey:SUPA.key,authorization:'Bearer '+v.access_token}}).catch(()=>{});
              return q.ok&&j.status===200?'':((SPRACHE==='en'?enFehl(j.fehler):j.fehler)||'The consent couldn’t be saved')+'. Please request a new code'}catch(e){return MAILWEG}}});fertig(ok)}},'<button class="btn" data-do="go">Send code</button>');
    s.onclose=()=>{if(!weiter)fertig(false)}})}
// Der Server lässt ein Konto unter ELTERNAGE ohne Zustimmung nicht zu (Antwort eltern:true bei hallo)
let elternOffen=false;async function elternNoetig(){if(elternOffen||$('.intro'))return;elternOffen=true;try{if(await elternFragen()){X().me.legal={...(X().me.legal||{}),eltern:2};save();netInit();toast('Thanks, the consent has been saved')}else toast('Without consent you stay disconnected from the server. You’ll find this again next time you start')}finally{elternOffen=false}}
