// Wortmarke und Ladebildschirm
const WORDMARK=(id,c='')=>`<svg class="wm ${c}" viewBox="0 0 670 205" role="img" aria-label="globum"><g class="gs"><circle cx="60" cy="90" r="35"/><path d="M95 58V150a40 40 0 0 1-40 40H38"/><path d="M145 15V140"/><path d="M300 15V140"/><circle cx="335" cy="90" r="35"/><path d="M410 40v60a35 35 0 0 0 70 0V40M480 40V140"/><path d="M520 140V40M520 76a30 30 0 0 1 60 0V140M580 76a30 30 0 0 1 60 0V140"/></g><g class="ge"><circle class="gb" cx="220" cy="90" r="50"/><path class="gl" d="M184 62C191 52 202 45 214 43 219 47 212 52 214 57 217 63 205 65 201 70 198 75 204 79 210 80 219 82 225 88 223 97 221 106 210 110 207 119 206 125 203 131 200 128 194 120 197 111 191 104 183 97 175 92 173 82 172 75 178 66 184 62Z"/><path class="gl" d="M237 45C247 48 256 55 262 64 258 69 251 66 248 71 246 76 251 78 256 78 261 78 265 81 268 86 268 98 265 110 257 119 252 123 249 118 248 113 246 104 239 101 236 94 232 86 235 77 236 69 237 61 231 56 237 45Z"/><path class="gh" d="M186 74A40 40 0 0 1 206 52"/></g></svg>`;
const SPLASH=$('#splash').outerHTML;let splashT=Date.now()-(()=>{try{const f=sessionStorage.getItem('globum.flott');sessionStorage.removeItem('globum.flott');return f?9e3:0}catch(e){return 0}})(),splashReady=false,splashE;
function endSplash(){const e=$('#splash');if(!e||e.classList.contains('off'))return;if(typeof S!=='object'||!S)return slowLoad(e);clearTimeout(splashE);e.classList.add('off');setTimeout(()=>{e.remove();edgeSoon?.()},calm.matches?50:650);edgeSoon?.();if(S&&!S.intro&&!$('.intro')){firstRun=false;intro()}}
// Bleibt, bis alles geladen ist, beim Start mindestens 3 Sekunden. Antippen überspringt
function appReady(){if(splashReady)return;splashReady=true;splashE=setTimeout(endSplash,Math.max(0,(calm.matches?700:4700)-(Date.now()-splashT)))}
function replaySplash(){document.body.insertAdjacentHTML('afterbegin',SPLASH);splashT=Date.now();armSplash();spinEarth();clearTimeout(splashE);splashE=setTimeout(endSplash,7000)}
function armSplash(){$('#splash').onclick=()=>splashReady&&endSplash()}
// Zoom vom App-Symbol ins Fenster, danach dreht sich die Erde dreimal schnell zum nächsten Ort und federt dort nach
function spinEarth(){const sp=$('#splash'),win=$('.sp-win',sp||document),e=$('.sp-earth',sp||document);if(!sp||!e)return;
  // Aus allen Orten zufällig 8 auf die Erde setzen, damit jeder Start anders aussieht
  const pl=$$('.sp-place',e).sort(()=>Math.random()-.5);pl.forEach((g,k)=>{if(k<8){g.setAttribute('transform',`rotate(${k*45} 200 1010)`);g.style.display=''}else g.style.display='none'});
  let a=0;e.style.transform=`rotate(${a}deg)`;if(calm.matches)return;
  // Kein Zoom mehr: das Fenster ist sofort in voller Größe da, die Erde beginnt gleich zu drehen
  let t=650;for(let k=0;k<3;k++){const from=a,to=a-45*(k===1?2:1);setTimeout(()=>{if(e.isConnected)e.animate([{transform:`rotate(${from}deg)`},{transform:`rotate(${to}deg)`}],{duration:k===1?900:740,easing:'cubic-bezier(.3,1.4,.45,1)',fill:'forwards'})},t);a=to;t+=(k===1?900:740)+520}}
armSplash();spinEarth();setTimeout(appReady,8000);

// Lädt die App ungewöhnlich lange (z. B. weil Globum in einem anderen Fenster hängt), bleibt der Ladebildschirm mit Hinweis stehen
function slowLoad(e){if($('.slow',e))return;e.insertAdjacentHTML('beforeend','<div class="slow"><i class="spin" aria-hidden="true"></i><span>Globum lädt noch …</span></div>');setTimeout(()=>{const x=$('.slow',e);if(!x||typeof S==='object'&&S)return;x.innerHTML='<span>Das dauert ungewöhnlich lange.</span><p>Ist Globum noch in einem anderen Fenster offen? Dann schließe es und lade neu.</p><button class="btn" onclick="location.reload()">Neu laden</button>'},12000)}
