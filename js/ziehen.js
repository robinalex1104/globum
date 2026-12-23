// Feed nach unten ziehen lädt Neues. Oben dreht sich ein Kreis um das Symbol einer Sehenswürdigkeit, mit jeder Umdrehung wird daraus die nächste.
// Jede Form ist ein einziger Umriss, Beginn oben in der Mitte, im Uhrzeigersinn. Alle bekommen gleich viele Punkte, deshalb lässt sich jede weich in jede andere verwandeln
const WAHRZ=[
  // Eiffelturm
  [50,3,52,16,54,32,57,43,61,43,61,49,59,49,64,65,69,65,69,71,67,71,80,97,65,97,62,87,57,81,50,79,43,81,38,87,35,97,20,97,33,71,31,71,31,65,36,65,41,49,39,49,39,43,43,43,46,32,48,16],
  // Taj Mahal
  [50,5,52,16,60,24,65,33,64,42,61,46,68,46,70,40,74,36,78,40,80,46,82,46,82,58,86,58,86,30,89,22,92,30,92,90,97,90,97,96,3,96,3,90,8,90,8,30,11,22,14,30,14,58,18,58,18,46,20,46,22,40,26,36,30,40,32,46,39,46,36,42,35,33,40,24,48,16],
  // Torii, das Loch zwischen den Balken hängt an einem unsichtbaren Schlitz
  [50,14,72,13,97,8,94,22,81,24,82,37,92,37,92,46,83,46,86,95,75,95,73,46,50,46,50,37,72,37,71,25,29,25,28,37,50,37,50,46,27,46,25,95,14,95,17,46,8,46,8,37,18,37,19,24,6,22,3,8,28,13],
  // Schiefer Turm von Pisa
  [62,5,70,6,69,15,76,17,75,24,72,24,70,38,73,39,72,44,69,44,66,60,69,61,68,66,65,66,62,84,68,85,67,96,27,94,29,83,33,82,37,62,34,61,35,56,38,56,41,40,38,39,39,34,42,34,45,19,42,18,43,12,53,12,54,4],
  // Brandenburger Tor
  [50,8,57,12,58,22,66,22,66,30,92,30,92,40,88,43,88,90,94,90,94,95,79,95,79,50,73,50,73,95,64,95,64,50,57,50,57,95,43,95,43,50,36,50,36,95,27,95,27,50,21,50,21,95,6,95,6,90,12,90,12,43,8,40,8,30,34,30,34,22,42,22,43,12],
  // Big Ben
  [50,2,52,10,58,20,60,26,65,28,65,34,68,34,68,56,65,56,65,92,70,92,70,97,30,97,30,92,35,92,35,56,32,56,32,34,35,34,35,28,40,26,42,20,48,10],
  // Oper von Sydney
  [38,10,50,20,59,36,64,58,62,28,73,36,81,50,84,66,83,44,91,54,95,66,96,76,99,76,95,88,5,88,1,76,7,76,8,38,19,45,28,56,34,70,36,38],
  // Pyramiden
  [46,16,60,40,66,50,72,41,84,60,98,84,60,84,40,84,2,84,16,62,30,40]
],WZN=132;
const wzPunkte=f=>{const p=[];for(let i=0;i<f.length;i+=2)p.push([f[i],f[i+1]]);p.push(p[0]);const l=[0];for(let i=1;i<p.length;i++)l.push(l[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
  const o=[];let j=1;for(let n=0;n<WZN;n++){const z=l.at(-1)*n/WZN;while(l[j]<z)j++;const k=(z-l[j-1])/(l[j]-l[j-1]||1);o.push(p[j-1][0]+(p[j][0]-p[j-1][0])*k,p[j-1][1]+(p[j][1]-p[j-1][1])*k)}
  // Ecken genau treffen, sonst wirken kleine Formen rund gelutscht: der nächste Punkt rückt auf die Ecke
  for(let i=0;i<p.length-1;i++){const n=Math.round(l[i]/l.at(-1)*WZN)%WZN;o[n*2]=p[i][0];o[n*2+1]=p[i][1]}return o};
const WZP=WAHRZ.map(wzPunkte),wzPfad=(a,b,k)=>{let d='';for(let i=0;i<a.length;i+=2)d+=(i?'L':'M')+(a[i]+(b[i]-a[i])*k).toFixed(1)+' '+(a[i+1]+(b[i+1]-a[i+1])*k).toFixed(1);return d+'z'};
// Alles vom Server holen, bis nichts mehr nachkommt
async function feedNeu(){if(S.netOn&&NETP()){netPT=0;netMerk(true);for(let i=0;i<6;i++){for(let w=0;netBusy&&w<40;w++)await new Promise(r=>setTimeout(r,100));const v=NETP()?.seq;await netPoll();if(!NETP()||NETP().seq===v)break}}if(tab==='feed')drawFeed()}
(()=>{const f=$('#v-feed'),HALT=92,AB=78,RUNDE=1150,UM=2*Math.PI*28,z=document.createElement('div');z.id='zieh';z.hidden=true;z.setAttribute('role','status');
  z.innerHTML=`<svg viewBox="0 0 64 64" aria-hidden="true"><circle class="zb" cx="32" cy="32" r="28"/><circle class="zr" cx="32" cy="32" r="28"/><g transform="translate(16.500 16.500) scale(.31)"><path/></g></svg><span class="vh"></span>`;f.before(z);
  const ring=$('.zr',z),bild=$('path',z),svg=$('svg',z);let g=null,y=0,form=0,laedt=false,lauf=0;
  const setz=v=>{y=v;f.style.transform=v?`translateY(${v}px)`:'';z.hidden=!v;svg.style.transform=`translateY(${(Math.min(v,HALT)-HALT)/2}px)`;svg.style.opacity=Math.min(1,v/45)},
    bogen=(k,w)=>{ring.style.strokeDasharray=`${UM*k} ${UM}`;ring.style.transform=`rotate(${w}deg)`},
    // Sanft an eine Stelle gleiten
    gleit=(ziel,fertig)=>{const l=++lauf,a=y,t0=performance.now(),d=calm.matches?1:280;const s=t=>{if(l!==lauf)return;const k=Math.min(1,Math.max(0,(t-t0)/d));setz(a+(ziel-a)*(1-Math.pow(1-k,3)));k<1?requestAnimationFrame(s):fertig?.()};requestAnimationFrame(s)};
  const lade=()=>{laedt=true;let da=false,runde=0;const t0=performance.now(),von=form;$('.vh',z).textContent='Neues wird geladen';gleit(HALT);
    Promise.race([feedNeu().catch(()=>{}),new Promise(r=>setTimeout(r,12000))]).then(()=>da=true);
    const s=t=>{const q=Math.max(0,(t-t0)/RUNDE),n=Math.floor(q),p=q-n;if(n>runde){runde=n;form=(von+n)%WZP.length;if(da){laedt=false;$('.vh',z).textContent='';return gleit(0)}}
      // Erst steht das Symbol, in der zweiten Hälfte der Umdrehung verwandelt es sich
      const m=calm.matches?0:Math.max(0,Math.min(1,(p-.5)/.5)),e=m*m*(3-2*m);bild.setAttribute('d',wzPfad(WZP[form],WZP[(form+1)%WZP.length],e));bogen(.3+.12*Math.sin(p*2*Math.PI),calm.matches?0:q*360);
      // Aufhören erst am Ende einer Umdrehung, dann ist die Verwandlung fertig
      requestAnimationFrame(s)};requestAnimationFrame(s)};
  f.addEventListener('touchstart',e=>{g=null;if(laedt||e.touches.length!==1||f.scrollTop>0)return;const t=e.touches[0];g={x:t.clientX,y:t.clientY-y/.5,an:y>0,reif:false};if(y>0)lauf++},{passive:true});
  f.addEventListener('touchmove',e=>{if(!g)return;const t=e.touches[0],dx=t.clientX-g.x,dy=t.clientY-g.y;
    if(!g.an){if(Math.abs(dx)<7&&Math.abs(dy)<7)return;if(dy<=0||Math.abs(dx)>dy||f.scrollTop>0||e.touches.length>1||!e.cancelable)return void(g=null);g.an=true;g.y=t.clientY;bild.setAttribute('d',wzPfad(WZP[form],WZP[form],0));return e.preventDefault()}
    if(e.cancelable)e.preventDefault();const v=Math.max(0,dy)*.5;setz(v<HALT?v:HALT+(v-HALT)*.25);const k=Math.min(1,y/AB);bogen(k*.9,k*250-90);if(k>=1&&!g.reif)navigator.vibrate?.(12);g.reif=k>=1},{passive:false});
  const los=()=>{if(!g)return;const h=g;g=null;if(!h.an||!y)return;h.reif?lade():gleit(0)};f.addEventListener('touchend',los);f.addEventListener('touchcancel',()=>{if(g){g=null;if(y)gleit(0)}})})();
