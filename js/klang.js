// Musik für den Reise-Edit: komplett selbst erzeugt (Web Audio), deshalb frei von fremden Rechten.
// klang(vorlage, plan) rechnet das Stück fertig aus. plan sagt, wo Auftakt, Steigerung, Höhepunkt, Pause und Ende liegen, damit Bild und Ton zusammenpassen
const KLANG={
  vollgas:{bpm:126,ak:[[57,60,64,67],[53,57,60,64],[60,64,67,71],[55,59,62,69]],mel:[[0,76],[.75,79],[1.5,81],[2.5,79],[3.25,76],[4,72],[4.75,74],[5.5,76],[6.5,74],[7.25,72]]},
  roadtrip:{bpm:104,ak:[[50,57,62,66],[57,61,64,69],[59,62,66,71],[55,59,62,67]],mel:[[0,78],[1,81],[1.5,78],[2,76],[3,74],[4,76],[5,78],[5.5,76],[6,74],[7,69]]},
  gold:{bpm:84,ak:[[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59]],mel:[[.5,72],[1.5,76],[2.25,74],[4.5,71],[5.5,72],[6.25,67]]}};
async function klang(k,plan){const V=KLANG[k],tb=60/V.bpm,ende=plan.ende*tb+1.6,sr=44100,OC=window.OfflineAudioContext||window.webkitOfflineAudioContext,c=new OC(2,Math.ceil(ende*sr),sr),hz=m=>440*2**((m-69)/12);
  let z=7;const rnd=()=>(z=(z*16807)%2147483647)/2147483647,noise=(()=>{const b=c.createBuffer(1,sr*2,sr),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=rnd()*2-1;return b})();
  const G=(v,to)=>{const g=c.createGain();g.gain.value=v;g.connect(to);return g},pan=(p,to)=>{if(!c.createStereoPanner)return to;const n=c.createStereoPanner();n.pan.value=p;n.connect(to);return n},F=(typ,f,q,to)=>{const b=c.createBiquadFilter();b.type=typ;b.frequency.value=f;b.Q.value=q;b.connect(to);return b};
  // Summe: leichtes Zusammenziehen, dann weiche Begrenzung
  const clip=c.createWaveShaper();{const n=2048,w=new Float32Array(n);for(let i=0;i<n;i++)w[i]=Math.tanh((i/(n-1)*2-1)*1.4)/Math.tanh(1.4);clip.curve=w}clip.connect(c.destination);const comp=c.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=3.5;comp.attack.value=.004;comp.release.value=.16;comp.connect(clip);
  const hall=c.createConvolver();{const n=sr*1.9|0,b=c.createBuffer(2,n,sr);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<n;i++)d[i]=(rnd()*2-1)*(1-i/n)**3.2}hall.buffer=b}hall.connect(G(.32,comp));
  const drum=G(.95,comp),mus=G(1,comp),send=G(k==='gold'?.4:.28,hall);mus.connect(send);
  const env=(g,t,a,v,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
  const osc=(typ,f,t,d,to,det=0)=>{const o=c.createOscillator();o.type=typ;o.frequency.setValueAtTime(f,t);o.detune.value=det;o.connect(to);o.start(t);o.stop(t+d);return o};
  const rausch=(t,d,to)=>{const s=c.createBufferSource();s.buffer=noise;s.loop=true;s.connect(to);s.start(t,rnd());s.stop(t+d);return s};
  const pump=(t,tief)=>{mus.gain.cancelScheduledValues(t);mus.gain.setValueAtTime(tief,t);mus.gain.linearRampToValueAtTime(1,t+tb*.55)};
  const kick=(t,v=1,p=0)=>{const g=G(0,drum);env(g,t,.003,v,.3);const o=osc('sine',155,t,.36,g);o.frequency.exponentialRampToValueAtTime(44,t+.1);const n=G(0,drum);env(n,t,.001,v*.25,.018);rausch(t,.03,F('highpass',2500,.5,n));if(p)pump(t,p)};
  const clap=(t,v=.6)=>{const g=G(1,drum),f=F('bandpass',1700,.8,g);g.connect(G(.35,hall));for(const o of[0,.012,.024]){const e=G(0,f);env(e,t+o,.001,v,o===.024?.17:.02);rausch(t+o,.22,e)}};
  const snare=(t,v=.5)=>{const g=G(0,drum);env(g,t,.002,v,.16);rausch(t,.2,F('highpass',1300,.6,g));const h=G(0,drum);env(h,t,.002,v*.6,.1);osc('triangle',190,t,.14,h)};
  const hat=(t,v=.18,d=.045)=>{const g=G(0,pan(.2,drum));env(g,t,.001,v,d);rausch(t,d+.03,F('highpass',8200,.7,g))};
  const wumm=(t,v=.9)=>{const g=G(0,comp);env(g,t,.004,v,1.3);const o=osc('sine',78,t,1.4,g);o.frequency.exponentialRampToValueAtTime(30,t+.9);const n=G(0,comp);n.connect(send);env(n,t,.002,v*.3,1.3);const f=F('lowpass',6500,.4,n);f.frequency.setValueAtTime(6500,t);f.frequency.exponentialRampToValueAtTime(400,t+1.2);rausch(t,1.4,f)};
  const anlauf=(t0,t1,v=.24)=>{const g=G(0,comp);g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(v,t1-.02);g.gain.linearRampToValueAtTime(0,t1);g.connect(send);const f=F('bandpass',300,1.6,g);f.frequency.setValueAtTime(300,t0);f.frequency.exponentialRampToValueAtTime(8500,t1);rausch(t0,t1-t0,f)};
  const bass=(t,d,m,v=.42)=>{const g=G(0,mus);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.setValueAtTime(v,t+Math.max(.01,d-.05));g.gain.exponentialRampToValueAtTime(.0001,t+d);osc('sine',hz(m),t,d+.02,g);if(k!=='gold')osc('sawtooth',hz(m),t,d+.02,F('lowpass',480,1,G(.45,g)))};
  const saegen=(t,d,ns,cut,v,cut2)=>{const g=G(0,mus);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.setValueAtTime(v,t+Math.max(.02,d-.07));g.gain.exponentialRampToValueAtTime(.0001,t+d);const f=F('lowpass',cut,.8,g);f.frequency.setValueAtTime(cut,t);f.frequency.exponentialRampToValueAtTime(cut2||cut*.5,t+d);const l=pan(-.55,f),r=pan(.55,f);for(const n of ns){osc('sawtooth',hz(n),t,d+.02,f,0);osc('sawtooth',hz(n),t,d+.02,l,-11);osc('sawtooth',hz(n),t,d+.02,r,11)}};
  const zupf=(t,m,v=.2,d=.32)=>{const g=G(0,mus);env(g,t,.003,v,d);g.connect(G(.5,send));const f=F('lowpass',5200,2,g);f.frequency.setValueAtTime(5200,t);f.frequency.exponentialRampToValueAtTime(700,t+d);osc('square',hz(m),t,d+.05,G(.45,f));osc('triangle',hz(m),t,d+.05,f)};
  // Gitarre: angezupfte Saite nachgerechnet (Karplus-Strong)
  const saite={},git=(t,m,v=.4,p=0)=>{if(!saite[m]){const n=sr*1.3|0,b=c.createBuffer(1,n,sr),d=b.getChannelData(0),l=Math.round(sr/hz(m)),r=new Float32Array(l);let x=0;for(let i=0;i<l;i++){x=x*.45+(rnd()*2-1)*.55;r[i]=x}for(let i=0;i<n;i++){const j=i%l;d[i]=r[j]*Math.min(1,(n-i)/4000);r[j]=(r[j]+r[(j+1)%l])*.4985}saite[m]=b}const s=c.createBufferSource();s.buffer=saite[m];s.connect(G(v,pan(p,mus)));s.start(t)};
  const epiano=(t,ns,d,v=.13)=>{for(const n of ns){const g=G(0,pan((n%5-2)*.14,mus));env(g,t+rnd()*.018,.006,v,d);const o=osc('sine',hz(n),t,d+.1,g),mg=c.createGain();mg.gain.setValueAtTime(hz(n)*1.1,t);mg.gain.exponentialRampToValueAtTime(1,t+.5);mg.connect(o.frequency);osc('sine',hz(n)*2,t,d+.1,mg);osc('sine',hz(n)*1.003,t,d+.1,G(.5,g))}};
  const floete=(t,m,d,v=.16)=>{const g=G(0,mus);g.connect(G(.6,send));g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.04);g.gain.setValueAtTime(v,t+d*.6);g.gain.exponentialRampToValueAtTime(.0001,t+d);const o=osc('sine',hz(m),t,d+.05,g),vb=c.createGain();vb.gain.value=hz(m)*.006;vb.connect(o.frequency);osc('sine',5.4,t,d+.05,vb);osc('triangle',hz(m),t,d+.05,G(.18,g))};
  const T=b=>b*tb,teil=b=>plan.teile.find(x=>b>=x.a&&b<x.b)?.n||'ende',swing=k==='gold'?.09:0;
  for(let b=0;b<plan.ende;b++){const n=teil(b),takt=Math.floor(b/4),i=b%4,ak=V.ak[takt%4],t=T(b),drop=n==='hoch'||n==='hoch2',acht=T(b+.5+swing),s=plan.teile.find(x=>x.n===n),pr=s?(b-s.a)/(s.b-s.a):0,letzte=s&&b===s.b-1;
    if(k==='vollgas'){
      if(drop){kick(t,1,.22);if(i%2)clap(t);hat(acht,.24,.11);hat(T(b+.25),.09);hat(T(b+.75),.11);if(i===0)for(const[o,d]of[[0,.55],[.75,.5],[1.5,.7],[2.5,.5],[3.25,.6]])saegen(T(b+o),T(d),[...ak,ak[0]+12],5200,.075,1900);bass(acht,T(.42),ak[0]-24+(ak[0]<55?12:0));bass(T(b+.75),T(.2),ak[0]-24+(ak[0]<55?12:0),.3)}
      else if(n==='auf'){if(i===0)saegen(t,T(4),ak,500+2600*pr,.05,900+3600*pr);zupf(t,ak[b%ak.length]+12,.12);zupf(acht,ak[(b+2)%ak.length]+12,.1);if(pr<.5)kick(t,.8,.5);else if(!letzte)for(let j=0;j<(pr<.75?2:4);j++)snare(T(b+j/(pr<.75?2:4)),.16+.22*pr);else for(let j=0;j<3;j++)snare(T(b+j*.125),.34)}
      else{if(i===0)saegen(t,T(4),ak,520,.045,n==='pause'?1800:760);zupf(t,ak[(b*2)%ak.length]+12,.13);zupf(acht,ak[(b*2+1)%ak.length]+24,.09);if(n==='pause'&&pr>=.5&&!letzte){snare(t,.2);snare(acht,.24)}}}
    else if(k==='roadtrip'){
      const arp=[0,2,1,3,2,1,3,2];git(t,ak[arp[(b*2)%8]]+(drop?12:0),.34,-.25);git(acht,ak[arp[(b*2+1)%8]]+12,.27,.25);
      if(i===0){ak.forEach((m,j)=>git(T(b)+j*.014,m,.3,j*.2-.3));bass(t,T(1.4),ak[0]-12,drop?.36:.2);if(drop){bass(T(b+1.5),T(.45),ak[0]-12,.32);bass(T(b+2),T(1.8),ak[0]-12,.36)}}
      if(drop){if(i===0||i===2)kick(t,.95,.6);if(i===1)kick(acht,.7);if(i%2)clap(t,.55);if(i===2)ak.forEach((m,j)=>git(acht+j*.01,m+12,.17,.4-j*.2));for(let j=0;j<4;j++)hat(T(b+j/4),j%2?.06:.12,.035)}
      else if(n==='auf'){kick(t,.55+.3*pr,.7);if(pr>=.5&&!letzte){clap(t,.25+.2*pr);clap(acht,.2+.2*pr)}hat(acht,.1)}
      else if(n==='pause'){hat(acht,.07);if(pr>=.5&&!letzte)clap(t,.3)}}
    else{
      if(i===0){epiano(t,ak,T(2.4));epiano(T(b+2.5),ak.slice(1).map(m=>m+(takt%2?12:0)),T(1.4),.09);bass(t,T(1.6),ak[0]-12,.36);bass(T(b+2.5),T(1.1),ak[0]-12,.26)}
      if(drop){if(i===0)kick(t,.85,.7);if(i===1)kick(T(b+.75),.45);if(i===2)kick(acht,.65);if(i%2)snare(t,.26);hat(t,.1);hat(acht,.07);if(i===3)hat(T(b+.75+swing/2),.05)}
      else if(n==='auf'){if(i===0)kick(t,.5);hat(acht,.06);if(pr>=.5&&i%2)snare(t,.16)}}
    // Melodie: im Höhepunkt, zwei Takte lang
    if(drop&&b%8===0)for(const[o,m]of V.mel)if(b+o<s.b){const x=m+(n==='hoch2'&&k!=='gold'?0:0);k==='vollgas'?zupf(T(b+o),x,.2,.4):floete(T(b+o),x,T(k==='gold'?1.1:.8),k==='gold'?.11:.1)}}
  for(const x of plan.teile){if(x.n==='hoch'||x.n==='hoch2'){wumm(T(x.a),k==='gold'?.45:.9);if(k!=='gold')anlauf(T(Math.max(0,x.a-6)),T(x.a));else anlauf(T(Math.max(0,x.a-3)),T(x.a),.08)}if(x.n==='schluss'){wumm(T(x.a),.7);const ak=V.ak[0];k==='vollgas'?saegen(T(x.a),T(4)+1.2,[...ak,ak[0]+12],3800,.07,300):k==='gold'?epiano(T(x.a),[...ak,ak[0]+12],3.2,.13):ak.forEach((m,j)=>{git(T(x.a)+j*.05,m,.5);git(T(x.a)+j*.05,m+12,.3)})}}
  if(k==='gold'){const g=G(.018,comp);rausch(0,ende-.3,F('lowpass',5000,.3,g));for(let t=0;t<ende-.2;t+=.05+rnd()*.22){const e=G(0,comp);env(e,t,.0005,.02+rnd()*.05,.006);rausch(t,.012,F('highpass',1800,.6,e))}}
  const b=await new Promise((ok,no)=>{const p=(c.oncomplete=e=>ok(e.renderedBuffer),c.startRendering());p?.then?.(ok,no)});
  // Auf gleiche Lautheit bringen und am Ende ausblenden
  let sp=0;for(let ch=0;ch<2;ch++)for(const x of b.getChannelData(ch))if(Math.abs(x)>sp)sp=Math.abs(x);const f=.92/(sp||1),aus=sr*1.1|0;for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<d.length;i++)d[i]*=f*Math.min(1,(d.length-i)/aus)}return b}
