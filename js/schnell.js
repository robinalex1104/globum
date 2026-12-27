// Edits schneller als in Echtzeit speichern: Jedes Einzelbild wird gerechnet und sofort in eine MP4-Datei gepackt (WebCodecs), der Ton entsteht getrennt.
// Kann ein Gerät das nicht (zum Beispiel ältere iPhones ohne AudioEncoder), nimmt edit.js wie früher in Echtzeit auf.

// ---- Bildschirm bleibt an, solange ein Film läuft oder gespeichert wird. Jeder, der das braucht, hat einen eigenen Namen ----
const wachK=new Set;let wachL=null,wachT=0,wachTipp=0;
// Im Browser gibt es zwei Wege, und beide laufen gleichzeitig: die Bildschirmsperre (wakeLock) und ein echtes Video mit stiller Tonspur, so wie es YouTube wach hält (wachFilm).
// Chrome auf Android meldet die Sperre auch dann als aktiv, wenn das Handy sie nie bekommen hat (es fehlte gerade das Fenster dazu). Deshalb wird sie alle 15 Sekunden neu geholt, aber nur, solange das Video die Lücke überbrückt:
// Fällt die letzte Sperre weg, schaltet Android sofort ab
const wachSp=()=>!!wachL&&!wachL.released,wachVd=()=>!!wachV&&!wachV.paused&&wachV.readyState>1;
async function wachHol(neu){if(!navigator.wakeLock||document.hidden||wachSp()&&!neu)return;const alt=wachL;if(neu&&alt){wachL=null;await alt.release().catch(()=>{})}
  try{const l=await navigator.wakeLock.request('screen');if(wachK.size&&!wachSp())wachL=l;else l.release().catch(()=>{})}catch(e){}}
async function wachBleib(k,an){const neu=an&&!wachK.has(k);an?wachK.add(k):wachK.delete(k);const h=window.GlobumHuelle;if(h?.wachBleiben)return h.wachBleiben(wachK.size>0);wachFilm();
  if(!wachK.size){clearInterval(wachT);wachT=0;wachL?.release?.().catch(()=>{});wachL=null;return}
  wachT||=setInterval(()=>{if(document.hidden)return;wachFilm();wachHol(wachVd())},15000);return wachHol(neu&&wachVd())}
// Geht das Handy trotzdem aus, sagt ein Hinweis beim Zurückkommen, was gerade aktiv war. Das hilft beim Suchen
let wachWeg=null;document.addEventListener('visibilitychange',()=>{if(window.GlobumHuelle?.wachBleiben)return;if(document.hidden){wachWeg=wachK.has('film')||wachK.has('jfilm')?{ruhe:Math.round((performance.now()-wachTipp)/1000),sp:wachStand[0],vd:wachStand[1]}:null;return}
  if(wachK.size)wachBleib([...wachK][0],true);const w=wachWeg;wachWeg=null;if(w&&w.ruhe>=15)toast('Ist das Handy von selbst ausgegangen? Hier tippen',()=>sheet('Bildschirm ging aus',`<p>Mach bitte ein Bildschirmfoto davon und schick es an das Team von ${APPN}.</p><p class="small">Sperre: ${w.sp?'aktiv':'fehlt'}<br>Video: ${w.vd?'läuft':'steht'}<br>Letztes Tippen: vor ${w.ruhe} Sekunden<br>Als App geöffnet: ${matchMedia('(display-mode:standalone)').matches?'ja':'nein'}<br>${esc(navigator.userAgent)}</p>`,{},'<button class="btn" data-do="close">Schließen</button>'))});
// Stand merken, denn beim Ausgehen gibt der Browser die Sperre schon vorher frei
let wachStand=[false,false];setInterval(()=>{if(wachK.size&&!document.hidden)wachStand=[wachSp(),wachVd()]},1000);
// Das Video darf nicht stumm geschaltet sein und keine Schleife haben, sonst zählt es auf iPhones nicht. Abspielen geht erst nach einem Tippen, deshalb bei jedem Tippen neu versuchen
const APFEL=/iPhone|iPad|iPod/.test(navigator.userAgent)||/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1;let wachV=null;
function wachFilm(){const an=wachK.size>0&&!(APFEL&&wachK.has('jfilm'))&&!document.hidden,art=x=>{try{if(navigator.audioSession)navigator.audioSession.type=x}catch(e){}};
  if(!an){if(!wachV)return;if(!wachV.paused){wachV.pause();if(APFEL)art('auto')}
    // Android zeigt sonst weiter ein angehaltenes Video in den Benachrichtigungen. Das iPhone merkt sich am Element, dass es spielen darf, dort bleibt es
    if(!APFEL&&!wachK.size){wachV.onpause=null;wachV.removeAttribute('src');wachV.load();wachV.remove();wachV=null}return}
  if(!wachV){const v=wachV=document.createElement('video');v.id='wachv';v.src='ton/wach.mp4';v.playsInline=true;v.setAttribute('playsinline','');v.disableRemotePlayback=true;v.setAttribute('aria-hidden','true');v.tabIndex=-1;v.style.cssText='position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:.01;pointer-events:none;z-index:9999';v.ontimeupdate=()=>{if(v.currentTime>v.duration-8)v.currentTime=0};v.onended=()=>{v.currentTime=0;if(wachK.size)v.play().catch(()=>{})};
    v.onpause=()=>setTimeout(()=>{if(wachV===v&&wachK.size&&!document.hidden&&v.paused)wachFilm()},400);document.body.append(v)}
  if(wachV.paused){if(APFEL)art('ambient');else try{navigator.mediaSession.metadata=new MediaMetadata({title:APPN})}catch(e){}wachV.play().catch(()=>{})}}
for(const k of['click','touchend'])document.addEventListener(k,()=>{wachTipp=performance.now();if(wachK.size)wachBleib([...wachK][0],true)},{capture:true,passive:true});

// Womit dieses Gerät rechnen kann, oder null
let videoR;async function videoRechner(){if(videoR!==undefined)return videoR;videoR=null;try{if(!window.VideoEncoder||!window.AudioEncoder||!window.OfflineAudioContext)return null;
    const a={codec:'mp4a.40.2',sampleRate:48000,numberOfChannels:2,bitrate:16e4};if(!(await AudioEncoder.isConfigSupported(a)).supported)return null;
    for(const codec of['avc1.4D401F','avc1.42E01F','avc1.42001F']){const v={codec,width:EDW,height:EDH,bitrate:5e6,framerate:30,avc:{format:'avc'}};if((await VideoEncoder.isConfigSupported(v)).supported){videoR={v,a};break}}}catch(e){}return videoR}

// Rechnet ein Gerät langsamer als Echtzeit (ms je Bild über 33), nimmt edit.js den alten Weg in Echtzeit. Langsame Ergebnisse werden nicht gemerkt, vielleicht war das Gerät nur beschäftigt
// Welcher Weg ist auf diesem Gerät am schnellsten? Einmal je Gerät kurz gemessen und gemerkt (localStorage globum.vweg, wird bei einem Fehler vergessen): Bild direkt von der Zeichenfläche oder über eine Zwischenkopie, Rechnen im Videochip oder im Prozessor
let videoW;async function videoWeg(cv,R){if(videoW)return videoW;try{const g=JSON.parse(localStorage['globum.vweg']||'null');if(g&&Date.now()-g.z<30*864e5)return videoW=g}catch(e){}const wege=[{},{kop:1,hw:'prefer-software'},{kop:1,hw:'prefer-hardware'}];let gut=1e9;for(const w of wege){const v={...R.v,width:cv.width,height:cv.height,...(w.hw?{hardwareAcceleration:w.hw}:{})};let ve=null,k=0;try{if(!(await VideoEncoder.isConfigSupported(v)).supported)continue;const x=w.kop?kopFl(cv.width,cv.height):null;ve=new VideoEncoder({output(){k++},error(){k=-99}});ve.configure(v);
      const los=n=>{for(let i=0;i<n;i++){if(x)x.drawImage(cv,0,0);const f=new VideoFrame(x?x.canvas:cv,{timestamp:(k*50+i)*33333});ve.encode(f,{keyFrame:!i});f.close()}return ve.flush()};await los(2);const t0=performance.now();await los(12);const ms=(performance.now()-t0)/12;w.ms=ms;if(k===14&&ms<gut*.85){gut=ms;videoW=w}}catch(e){}finally{try{ve?.close()}catch(e){}}}videoW||={};if(!(videoW.ms>25))try{localStorage['globum.vweg']=JSON.stringify({...videoW,z:Date.now()})}catch(e){}return videoW}
const kopFl=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{alpha:false,willReadFrequently:true})};

// Gibt dem Browser kurz Luft, ohne die Bremse von setTimeout
const luft=()=>new Promise(r=>{const c=new MessageChannel;c.port1.onmessage=()=>{c.port1.close();r()};c.port2.postMessage(0)}),schlaf=ms=>new Promise(r=>setTimeout(r,ms));

// Ton schneller machen, ohne dass Stimmen höher klingen: kurze Stücke überlappen an der Stelle, an der sie am besten zusammenpassen
function tonDehn(b,r,neu){if(Math.abs(r-1)<.02)return b;const sr=b.sampleRate,N=Math.round(sr*.05),H=N>>1,S=Math.round(sr*.012),n=Math.floor(b.length/r),z=neu(b.numberOfChannels,Math.max(1,n),sr),x0=b.getChannelData(0),K=b.numberOfChannels,ein=[...Array(K)].map((_,c)=>b.getChannelData(c)),aus=[...Array(K)].map((_,c)=>z.getChannelData(c));let alt=0;
  for(let o=0;o<n;o+=H){let p=Math.round(o*r);if(o){const w=alt+H;let gut=-1e9,wo=p;for(let d=-S;d<=S;d+=8){const q=p+d;if(q<0||q+H>=b.length||w+H>=b.length)continue;let s=0,e=1e-9;for(let i=0;i<H;i+=12){s+=x0[q+i]*x0[w+i];e+=x0[q+i]*x0[q+i]}s/=Math.sqrt(e);if(s>gut){gut=s;wo=q}}p=wo}alt=p;
    for(let c=0;c<K;c++){const x=ein[c],y=aus[c];for(let i=0;i<N&&o+i<n;i++){const v=x[p+i]||0,f=i<H?(o?i/H:1):1-(i-H)/H;y[o+i]+=v*f}}}return z}

// MP4 schreiben: bilder/toene = [{d:Uint8Array, t:Mikrosekunden, k:Schlüsselbild}], Verzeichnis vorn, Bild und Ton in halben Sekunden abwechselnd
function mp4Neu({w,h,vd,ad,farbe,bilder,toene,ende,sr=48000}){const te=s=>new TextEncoder().encode(s),u16=(...l)=>new Uint8Array(l.flatMap(x=>[x>>8&255,x&255])),u32=(...l)=>{const o=new Uint8Array(l.length*4),v=new DataView(o.buffer);l.forEach((x,i)=>v.setUint32(i*4,x>>>0));return o},leer=n=>new Uint8Array(n),box=(k,...i)=>{const n=8+i.reduce((s,x)=>s+x.length,0),o=new Uint8Array(n);o.set(u32(n));o.set(te(k),4);let p=8;for(const x of i){o.set(x,p);p+=x.length}return o};
  const laeufe=l=>{const o=[];for(const x of l)o.length&&o.at(-1)[1]===x?o.at(-1)[0]++:o.push([1,x]);return o},VT=90000,ms=1000,ts=bilder.map(b=>Math.round(b.t*.09)),vEnde=Math.round(ende*VT),bd=bilder.map((b,i)=>Math.max(1,(ts[i+1]??vEnde)-ts[i])),td=toene.map(()=>1024),vL=bd.reduce((s,x)=>s+x,0),aL=td.length*1024,ganz=Math.round(Math.max(vL/VT,aL/sr)*ms);
  // Reihenfolge der Stücke in der Datei
  const st=[];{let i=0,j=0;for(let t=.5;i<bilder.length||j<toene.length;t+=.5){const a=i,b=j;while(i<bilder.length&&ts[i]/VT<t)i++;while(j<toene.length&&j*1024/sr<t)j++;if(i>a)st.push({v:1,a,n:i-a});if(j>b)st.push({v:0,a:b,n:j-b})}}
  let gr=0;for(const s of st){s.o=gr;for(let q=s.a;q<s.a+s.n;q++)gr+=(s.v?bilder:toene)[q].d.length}
  const matrix=u32(0x10000,0,0,0,0x10000,0,0,0,0x40000000),P={bt709:1,bt470bg:5,smpte170m:6},T={bt709:1,smpte170m:6,'iec61966-2-1':13},M={rgb:0,bt709:1,bt470bg:5,smpte170m:6};
  const colr=farbe?.primaries&&farbe.matrix?[box('colr',te('nclx'),u16(P[farbe.primaries]||2,T[farbe.transfer]||2,M[farbe.matrix]??2),new Uint8Array([farbe.fullRange?128:0]))]:[];
  const avc1=box('avc1',leer(6),u16(1),leer(16),u16(w,h),u32(0x480000,0x480000,0),u16(1),leer(32),u16(24,65535),box('avcC',vd),...colr);
  const dsi=new Uint8Array([5,ad.length,...ad]),dec=new Uint8Array([4,13+dsi.length,0x40,0x15,0,0,0,...u32(192000,160000),...dsi]),esds=box('esds',u32(0),new Uint8Array([3,3+dec.length+3,0,2,0,...dec,6,1,2]));
  const mp4a=box('mp4a',leer(6),u16(1),leer(8),u16(2,16,0,0),u32(sr*65536),esds);
  const spur=(id,v,vor)=>{const l=v?bilder:toene,L=v?vL:aL,sp=v?VT:sr,ch=st.filter(s=>s.v===v),sc=[];ch.forEach((c,i)=>{if(!i||ch[i-1].n!==c.n)sc.push(i+1,c.n,1)});const d=laeufe(v?bd:td),sy=v?l.map((b,i)=>b.k?i+1:0).filter(Boolean):[];
    const stbl=box('stbl',box('stsd',u32(0,1),v?avc1:mp4a),box('stts',u32(0,d.length,...d.flat())),...(v?[box('stss',u32(0,sy.length,...sy))]:[]),box('stsc',u32(0,sc.length/3,...sc)),box('stsz',u32(0,0,l.length,...l.map(b=>b.d.length))),box('stco',u32(0,ch.length,...ch.map(c=>c.o+vor))));
    return box('trak',box('tkhd',u32(3,0,0,id,0,Math.round(L/sp*ms),0,0),u16(0,0,v?0:256,0),matrix,u32(v?w*65536:0,v?h*65536:0)),box('mdia',box('mdhd',u32(0,0,0,sp,L),u16(0x55c4,0)),box('hdlr',u32(0,0),te(v?'vide':'soun'),leer(12),te(v?'Bild\0':'Ton\0')),box('minf',v?box('vmhd',u32(1,0,0)):box('smhd',u32(0,0)),box('dinf',box('dref',u32(0,1),box('url ',u32(1)))),stbl)))};
  const moov=vor=>box('moov',box('mvhd',u32(0,0,0,ms,ganz,0x10000),u16(256,0),u32(0,0),matrix,leer(24),u32(3)),spur(1,1,vor),spur(2,0,vor)),ft=box('ftyp',te('isom'),u32(512),te('isomiso2avc1mp41')),vor=ft.length+moov(0).length+8;
  return new Blob([ft,moov(vor),u32(gr+8),te('mdat'),...st.flatMap(s=>(s.v?bilder:toene).slice(s.a,s.a+s.n).map(b=>b.d))],{type:'video/mp4'})}
