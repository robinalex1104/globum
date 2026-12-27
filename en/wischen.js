// Zwischen den Reitern unten wischen (Robin, 26.12.2026): nach links zum nächsten, nach rechts zum vorigen, an den Enden ist Schluss.
// Der neue Reiter liegt direkt neben dem alten und kommt mit dem Finger herein (Robin, 27.12.2026), nie ein leerer Schirm dazwischen.
// Damit das ohne Ruckeln geht, werden die Nachbarn vorher in einer ruhigen Sekunde gezeichnet (vorbau).
// Was selbst zur Seite rollt (Fensterplatz, Kalender, Bilderreihen) behält sein Wischen. Auf der Karte verschiebt Wischen die Karte, dort geht es über der Leiste unten und dem Suchfeld
(()=>{const app=$('#app');let g=null,ende=null,beruehrt=0;
  const knoepfe=()=>$$('#nav [data-tab]').filter(b=>b.offsetParent),nachbar=d=>{const k=knoepfe(),i=k.findIndex(b=>b.dataset.tab===tab);return i<0?undefined:k[i+d]?.dataset.tab},mitKopf=t=>t==='karte'||t==='alben',V=t=>$('#v-'+t),
    rollt=e=>{for(;e&&e!==app&&!e.classList.contains('view');e=e.parentElement)if(e.scrollWidth>e.clientWidth+4&&/auto|scroll/.test(getComputedStyle(e).overflowX))return true;return false};
  // ---- Nachbarn vorbereiten. Gilt, solange sich am Stand und an der Breite nichts geändert hat ----
  const fertig={},gilt=t=>{const f=fertig[t];return!!f&&f.n===STAND&&f.b===innerWidth&&Date.now()-f.t<3e5},voll=t=>t==='karte'?!!map?.seen:!!V(t).firstElementChild&&(t!=='alben'||!!$('#grid').firstElementChild),
    // Jeder Reiter beginnt in seiner Startansicht. Alben und Karte teilen sich den Filter, der gehört dem offenen Reiter
    male=t=>{const av=aview;if(t==='feed')feedMode='f';if(t==='freunde')fq='';if(t==='profil'){ptab='posts';lq=''}if(mitKopf(t))aview='alle';const n=STAND;reiterMal(t);if(t==='karte'&&map&&!active)kartStart();aview=av;if(t==='feed'&&tab!=='feed')clearInterval(diaT);fertig[t]={n,b:innerWidth,t:Date.now()}},
    zeig=t=>{const v=V(t);v.style.animation='none';v.hidden=false;return v},
    vorbau=t=>{if(g||ende||t===tab||gilt(t))return;const v=zeig(t);v.style.visibility='hidden';male(t);requestAnimationFrame(()=>requestAnimationFrame(()=>{v.style.visibility='';if(t!==tab&&!(g?.z===t)&&ende?.z!==t){v.hidden=true;v.style.animation=''}}))};
  let bald=0;const plan=(ms=900)=>{clearTimeout(bald);bald=setTimeout(()=>{if(document.hidden||g||ende||performance.now()-beruehrt<700||$('#splash,.intro')||cur||$('#sheets').firstElementChild||!S?.intro||!map)return plan(1500);const l=[nachbar(1),nachbar(-1)].filter(t=>t&&!gilt(t));if(!l.length)return plan(4000);(window.requestIdleCallback||(f=>setTimeout(f,60)))(()=>{vorbau(l[0]);plan(l.length>1?350:4000)},{timeout:1500})},ms)};
  addEventListener('touchstart',()=>beruehrt=performance.now(),{passive:true,capture:true});addEventListener('touchmove',()=>beruehrt=performance.now(),{passive:true,capture:true});
  const st=showTab;showTab=(...a)=>{ende?.();const r=st(...a);fertig[a[0]]=null;plan(500);return r};
  // ---- Zwei Reiter nebeneinander: alt = was hinausgeht, neu = was hereinkommt ----
  const setz=(w,x,tr='')=>{for(const e of w.alt){e.style.transition=tr;e.style.transform=`translate3d(${x}px,0,0)`}for(const e of w.neu){e.style.transition=tr;e.style.transform=`translate3d(${x+w.d*w.B}px,0,0)`}},
    paar=(w,d)=>{const z=nachbar(d);w.d=d;w.z=z;w.alt=[];w.neu=[];if(!z)return;w.B=app.clientWidth;const v=zeig(z);v.style.visibility='';w.alt.push(V(tab));w.neu.push(v);
      const oben=$('#top'),fab=$('#fab');if(mitKopf(tab)&&mitKopf(z)){const k=w.kopie=oben.cloneNode(true);k.inert=true;app.append(k);w.alt.push(k);kopfZeig(z);w.neu.push(oben)}else if(mitKopf(tab))w.alt.push(oben,fab);else if(mitKopf(z)){kopfZeig(z);w.neu.push(oben,fab)}
      if(BREIT()&&tab==='freunde')w.alt.push(...$$('#sheets>.scr.chat'));
      setz(w,0);if(!voll(z))male(z);w.gut=gilt(z);v.scrollTop=0},
    frei=w=>{for(const e of[...w.alt,...w.neu]){e.style.transition='';e.style.transform=''}w.kopie?.remove();w.kopie=null},
    zurueck=w=>{if(!w.z)return;frei(w);const v=V(w.z);v.hidden=true;v.style.animation='';if(mitKopf(tab)||mitKopf(w.z))kopfZeig(tab);w.z=null;w.alt=[];w.neu=[]};
  // Die Berührung hängt am angetippten Teil selbst: Wird er unterwegs neu gezeichnet, kämen am Rahmen keine Bewegungen mehr an
  app.addEventListener('touchstart',e=>{ende?.();const t=e.target;if(g||e.touches.length>1||t.closest('input,textarea,select,.leaflet-container,.kfen,[draggable=true]')||rollt(t))return;const p=e.touches[0],w=g={x:p.clientX,y:p.clientY,t:performance.now(),dx:0,an:false,d:0,z:null,alt:[],neu:[]};
    const weg=()=>{t.removeEventListener('touchmove',zieh);t.removeEventListener('touchend',auf);t.removeEventListener('touchcancel',ab);if(g===w)g=null},
      zieh=e=>{if(e.touches.length>1){weg();if(w.an)zurueck(w);return}const p=e.touches[0],dx=p.clientX-w.x,dy=p.clientY-w.y;
        if(!w.an){if(Math.abs(dx)<10&&Math.abs(dy)<10)return;if(Math.abs(dx)<Math.abs(dy)*1.3||!nachbar(dx<0?1:-1))return weg();w.an=true;w.x+=dx<0?-10:10}
        if(e.cancelable)e.preventDefault();const x=p.clientX-w.x,d=x<0?1:-1;if(d!==w.d){zurueck(w);paar(w,d)}const jt=performance.now();w.v=.6*(w.v||0)+.4*(p.clientX-(w.px??p.clientX))/Math.max(4,jt-(w.pt||jt-16));w.px=p.clientX;w.pt=jt;w.dx=w.z?Math.max(-w.B,Math.min(w.B,x)):0;if(w.z)setz(w,w.dx)},
      auf=()=>{weg();if(w.an)los(w)},ab=()=>{weg();if(w.an)los(w,true)};
    t.addEventListener('touchmove',zieh,{passive:false});t.addEventListener('touchend',auf);t.addEventListener('touchcancel',ab)},{passive:true});
  const los=(w,ab)=>{if(!w.z)return;const v=performance.now()-(w.pt||0)>90?0:w.v||0,hin=-w.d,b=!ab&&Math.sign(w.dx)===hin&&v*hin>-.15&&(Math.abs(w.dx)>w.B*.3||v*hin>.3&&Math.abs(w.dx)>16),rest=b?w.B-Math.abs(w.dx):Math.abs(w.dx),dau=calm.matches?0:Math.round(Math.max(120,Math.min(280,rest/Math.max(1.6,Math.abs(v)*1.2)))),z=w.z;
    if(b)navZeig(z);let uhr=0;const schluss=()=>{if(ende!==schluss)return;ende=null;clearTimeout(uhr);if(!b)return zurueck(w);
      for(const e of w.alt)if(e.classList.contains('chat'))e.style.visibility='hidden';const gut=w.gut&&gilt(z);frei(w);V(z).style.animation='none';if(active)select(null);reiter(z,gut);V(z).style.animation='none'};
    schluss.z=z;ende=schluss;if(!dau)return schluss();requestAnimationFrame(()=>{if(ende===schluss)setz(w,b?hin*w.B:0,`transform ${dau}ms cubic-bezier(.22,.75,.3,1)`)});uhr=setTimeout(schluss,dau+30)};
  plan(2500)})();
