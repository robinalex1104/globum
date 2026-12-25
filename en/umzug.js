// Geführter Umzug (Robin, 25.12.2026), Knopf unter der Anleitung „Auf ein neues Handy umziehen“. S.umz = {r:'alt'|'neu', t: Beginn, ok:{Schritt:1}}
// Was die App selbst erkennt, hakt sie selbst ab: angemeldet, gesichert, eingespielt
function umzugSheet(){let alt='';const U=()=>S.umz||={r:'',t:Date.now(),ok:{}},zahl=()=>{const l=sichAlben();return`<b>${l.length===1?'1 album':l.length+' albums'}</b> with <b>${cnt(Array(l.reduce((n,a)=>n+a.photos.length,0)))}</b>`};
  const SCHR={alt:()=>[
    ['sich','Back up albums',`There are ${zahl()} on this phone. Back them up as a file.`,(S.sichT||0)>U().t,['Back up now','sich']],
    ['weg','Get the files onto the new phone',`${HDAT()?'They’re in the “Globum” folder in your downloads.':'They’re called “Globum backup” and are usually in your downloads.'} The easiest way is via your cloud storage or Quick Share, on iPhone with AirDrop.`,0,['Done','ok|weg']],
    ['auf',`Open ${APPN} on the new phone`,`Scan this code with the new phone’s camera. Log in there and open <b>Passport, Settings, Help, Move to a new phone</b>.<canvas class="qrc klein" data-qr="${GLOBUM_LINK}"></canvas>`,0,['Done','ok|auf']],
    ['zahl','Compare',`The same number of albums and photos has to arrive on the new phone: ${zahl()}. Only delete ${APPN} here once that’s right.`,0,['It matches','ok|zahl']]],
   neu:()=>[
    ['an','Log in',supaOn()?`You’re logged in as <b>@${esc(X().me.handle||'')}</b>. Is that the same account as on the old phone? Then your friends are already here.`:'Log in with the same e-mail address and the same password as on the old phone.',supaOn()],
    ['hol','Restore backup','Choose all the files you brought over from the old phone at once.',0,['Choose files','hol']],
    ['zahl','Compare',`There are now ${zahl()} here. Does the old phone say the same? Then the move is done.`,0,['It matches','ok|zahl']]]};
  const draw=()=>{const u=U();if(!u.r){s.title('Move');s.draw(`<p>${APPN} guides you step by step. It’s best to have both phones at hand.</p><p><b>Which phone is this?</b></p><div class="list"><button class="li" data-do="r|alt">${IC.phone||IC.box}<span>My old phone<small class="small">My albums are here</small></span>${IC.next}</button><button class="li" data-do="r|neu">${IC.down}<span>My new phone<small class="small">They should go here</small></span>${IC.next}</button></div>`);return s.foot('')}
    const l=SCHR[u.r]().map(x=>[...x.slice(0,3),!!(x[3]||u.ok[x[0]]),x[4]]),n=l.findIndex(x=>!x[3]);s.title(u.r==='alt'?'Old phone':'New phone');
    s.draw(`<ol class="umz">${l.map(([k,t,x,ok,b],i)=>`<li class="${ok?'ok':i===n?'an':''}"><i>${ok?IC.ok:i+1}</i><div><b>${t}</b>${i===n?`<p>${x}</p>${b?`<button class="btn" data-do="${b[1]}">${b[0]}</button>`:''}`:''}</div></li>`).join('')}</ol>${n<0?`<div class="holok" role="status"><i>${IC.ok}</i><b>${u.r==='alt'?'Everything’s done here':'Move complete'}</b><p>${u.r==='alt'?'Better wait a few more days before deleting.':'From now on, only use your account on this phone. Chats don’t move along.'}</p></div>`:''}`);
    for(const c of $$('[data-qr]',s.el))qrMal(c,c.dataset.qr);s.foot(n<0?'<button class="btn" data-do="ende">Done</button>':'<button class="btn ghost" data-do="neu">Start over</button>')};
  const s=sheet('Move','',{r(k){S.umz={r:k,t:Date.now(),ok:{}};save();draw()},sich(){sicherSheet()},hol(){holErg=null;holSheet()},ok(k){U().ok[k]=1;save();draw()},neu(){delete S.umz;save();draw()},ende(){delete S.umz;save();s.close()}});
  // Schritte, die in einem anderen Fenster passieren
  const uhr=setInterval(()=>{if(!s.el.isConnected)return clearInterval(uhr);const u=U();if(u.r==='neu'&&holErg&&!holErg.teil&&!u.ok.hol){u.ok.hol=1;save()}const z=[u.r,JSON.stringify(u.ok),S.sichT,supaOn(),sichAlben().length].join();if(z!==alt){alt=z;draw()}},600);draw()}
