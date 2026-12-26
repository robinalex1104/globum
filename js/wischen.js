// Zwischen den Reitern unten wischen (Robin, 26.12.2026): nach links zum nächsten, nach rechts zum vorigen, an den Enden ist Schluss.
// Was selbst zur Seite rollt (Fensterplatz, Kalender, Bilderreihen) behält sein Wischen. Auf der Karte verschiebt Wischen die Karte, dort geht es über der Leiste unten und dem Suchfeld
(()=>{const app=$('#app');let g=null,weg=false;
  const knoepfe=()=>$$('#nav [data-tab]').filter(b=>b.offsetParent),nachbar=d=>{const k=knoepfe();return k[k.findIndex(b=>b.dataset.tab===tab)+d]},
    teile=()=>tab==='karte'?[]:[$('#v-'+tab),...(tab==='alben'?[$('#top')]:[])],
    rollt=e=>{for(;e&&e!==app&&!e.classList.contains('view');e=e.parentElement)if(e.scrollWidth>e.clientWidth+4&&/auto|scroll/.test(getComputedStyle(e).overflowX))return true;return false},
    setz=(l,x,o,t='')=>l.forEach(e=>{e.style.transition=t;e.style.transform=x?`translateX(${x}px)`:'';e.style.opacity=o});
  app.addEventListener('touchstart',e=>{g=null;const t=e.target;if(weg||e.touches.length>1||t.closest('input,textarea,select,.leaflet-container,.kfen,[draggable=true]')||rollt(t))return;const p=e.touches[0];g={x:p.clientX,y:p.clientY,t:performance.now(),dx:0,an:false}},{passive:true});
  app.addEventListener('touchmove',e=>{if(!g)return;if(e.touches.length>1){if(g.an)setz(g.l,0,'');g=null;return}const p=e.touches[0],dx=p.clientX-g.x,dy=p.clientY-g.y;
    if(!g.an){if(Math.abs(dx)<10&&Math.abs(dy)<10)return;if(Math.abs(dx)<Math.abs(dy)*1.3||!nachbar(dx<0?1:-1))return void(g=null);g.an=true;g.l=teile()}
    if(e.cancelable)e.preventDefault();g.dx=nachbar(dx<0?1:-1)?dx:0;setz(g.l,g.dx,1-Math.min(.5,Math.abs(g.dx)/innerWidth))},{passive:false});
  const los=ab=>{const w=g;g=null;if(!w?.an)return;const v=w.dx/Math.max(1,performance.now()-w.t),d=w.dx<0?1:-1,b=!ab&&w.dx&&(Math.abs(w.dx)>Math.min(130,innerWidth*.25)||Math.abs(v)>.35&&Math.abs(w.dx)>30)&&nachbar(d);
    if(!b){setz(w.l,0,'','transform .2s ease-out,opacity .2s');return}
    if(calm.matches){setz(w.l,0,'');b.click();return}
    weg=true;const B=innerWidth;setz(w.l,-d*Math.max(Math.abs(w.dx),B*.55),0,'transform .13s ease-in,opacity .13s');
    setTimeout(()=>{setz(w.l,0,'');b.click();const n=teile();setz(n,d*B*.3,0);n[0]?.offsetWidth;setz(n,0,'','transform .22s cubic-bezier(.2,.8,.3,1),opacity .18s');setTimeout(()=>{setz(n,0,'');weg=false},230)},w.l.length?130:0)};
  app.addEventListener('touchend',()=>los());app.addEventListener('touchcancel',()=>los(true))})();
