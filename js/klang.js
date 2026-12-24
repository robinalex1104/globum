// Musik für den Reise-Edit: komplett selbst erzeugt (Web Audio), deshalb frei von fremden Rechten.
// klang(vorlage, plan) rechnet das Stück fertig aus. plan sagt, wo Auftakt, Steigerung, Höhepunkt, Pause und Ende liegen, damit Bild und Ton zusammenpassen
const KLANG={
  vollgas:{bpm:126,ak:[[57,60,64,67],[53,57,60,64],[60,64,67,71],[55,59,62,69]],mel:[[0,76],[.75,79],[1.5,81],[2.5,79],[3.25,76],[4,72],[4.75,74],[5.5,76],[6.5,74],[7.25,72]]},
  roadtrip:{bpm:104,ak:[[50,57,62,66],[57,61,64,69],[59,62,66,71],[55,59,62,67]],mel:[[0,78],[1,81],[1.5,78],[2,76],[3,74],[4,76],[5,78],[5.5,76],[6,74],[7,69]]},
  gold:{bpm:84,ak:[[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59]],mel:[[.5,72],[1.5,76],[2.25,74],[4.5,71],[5.5,72],[6.25,67]]},
  tour:{bpm:122,ak:[[52,59,64,67],[48,55,60,64],[55,59,62,67],[50,57,62,66]],mel:[[0,83],[1.5,79],[2.5,78],[4,79],[5.5,76],[6.5,74]]},
  globus:{bpm:96,ak:[[50,57,62,65],[46,53,58,62],[53,57,60,65],[48,55,60,64]],mel:[[0,74],[1,77],[2,81],[4,79],[5,76],[6,72]]},
  kino:{bpm:80,ak:[[48,55,60,63],[44,51,56,60],[53,56,60,65],[43,50,55,59]],mel:[[0,75],[2,72],[4,74],[6,71]]},
  retro:{bpm:108,ak:[[54,57,61,66],[50,57,62,66],[57,61,64,69],[52,59,64,68]],mel:[[0,78],[.75,81],[1.5,85],[3,83],[4,81],[5,80],[5.75,81],[6.5,76]]},
  collage:{bpm:116,ak:[[60,64,67,72],[55,59,62,67],[57,60,64,69],[53,57,60,65]],mel:[[0,79],[.5,79],[1,81],[1.5,79],[2.5,76],[4,77],[4.5,77],[5,79],[5.5,77],[6.5,74]]},
  pop:{bpm:112,ak:[[52,59,62,68],[52,59,62,68],[57,61,64,67],[52,59,62,68]],mel:[[0,76],[.5,79],[.75,80],[1.5,83],[2.75,80],[4,86],[4.5,83],[5.25,80],[6,79],[6.5,76]]},
  sommer:{bpm:106,ak:[[53,57,60,65],[55,59,62,67],[57,60,64,69],[52,55,59,64]],mel:[[0,81],[.75,79],[1.5,76],[2.25,79],[3,81],[4,84],[4.75,83],[5.5,79],[6.25,76]]}};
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
  // Weitere Instrumente für die neuen Vorlagen
  const streich=(t,d,ns,v,cut=1500,an=.35)=>{const g=G(0,mus);g.connect(G(.5,send));g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+Math.min(an,d*.5));g.gain.setValueAtTime(v,t+d*.75);g.gain.linearRampToValueAtTime(.0001,t+d+.15);const f=F('lowpass',cut,.5,g);ns.forEach((n,i)=>{for(const x of[-9,8])osc('sawtooth',hz(n),t,d+.2,pan(i%2?.4:-.4,f),x)})};
  const marimba=(t,m,v=.3,p=0)=>{const x=pan(p,mus),g=G(0,x);g.connect(G(.35,send));env(g,t,.002,v,.38);osc('sine',hz(m),t,.45,g);const h=G(0,x);env(h,t,.001,v*.35,.07);osc('sine',hz(m)*3.93,t,.12,h);const n=G(0,x);env(n,t,.001,v*.12,.012);rausch(t,.02,F('bandpass',2400,1,n))};
  const pauke=(t,v=.9,m=70)=>{const g=G(0,comp);g.connect(G(.5,send));env(g,t,.004,v,.75);const o=osc('sine',m*1.5,t,.85,g);o.frequency.exponentialRampToValueAtTime(m*.62,t+.32);const n=G(0,comp);n.connect(G(.7,hall));env(n,t,.002,v*.42,.12);rausch(t,.16,F('lowpass',900,.6,n))};
  const braam=(t,d,m,v=.3)=>{const g=G(0,comp);g.connect(G(.6,send));g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.05);g.gain.exponentialRampToValueAtTime(v*.5,t+d*.5);g.gain.exponentialRampToValueAtTime(.0001,t+d);const f=F('lowpass',160,1.5,g);f.frequency.setValueAtTime(160,t);f.frequency.exponentialRampToValueAtTime(1500,t+.16);f.frequency.exponentialRampToValueAtTime(200,t+d);for(const[x,c]of[[0,-12],[0,10],[12,5],[7,-6]])osc('sawtooth',hz(m+x),t,d+.05,f,c)};
  const leit=(t,m,d,v=.12)=>{const g=G(0,mus);g.connect(G(.6,send));g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.02);g.gain.setValueAtTime(v,t+d*.7);g.gain.exponentialRampToValueAtTime(.0001,t+d);const f=F('lowpass',3200,2,g),vb=c.createGain();vb.gain.value=9;osc('sine',5.6,t,d+.05,vb);for(const x of[-7,7]){const o=osc('sawtooth',hz(m),t,d+.05,f,x);vb.connect(o.detune)}};
  const slap=(t,m,d=.2,v=.42)=>{const g=G(0,mus);env(g,t,.003,v,d);const f=F('lowpass',2600,5,g);f.frequency.setValueAtTime(2600,t);f.frequency.exponentialRampToValueAtTime(260,t+d*.8);osc('square',hz(m),t,d+.05,G(.5,f));osc('sine',hz(m),t,d+.05,g)};
  const schnips=(t,v=.3)=>{const g=G(0,drum);g.connect(G(.5,hall));env(g,t,.001,v,.05);rausch(t,.07,F('bandpass',2700,4,g))},shaker=(t,v=.08)=>{const g=G(0,pan(-.3,drum));g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+.075);rausch(t,.1,F('highpass',6200,.6,g))};
  const torSnare=(t,v=.5)=>{snare(t,v);const g=G(0,comp);g.gain.setValueAtTime(v*.42,t);g.gain.setValueAtTime(v*.3,t+.19);g.gain.linearRampToValueAtTime(0,t+.22);rausch(t,.24,F('bandpass',1500,.4,g))};
  const ende0=plan.teile.find(x=>x.n==='schluss').a,T=b=>b*tb,N2=typeof KLANG2==='function'?KLANG2(k,{G,env,osc,pan,F,rausch,mus,send,drum,comp,hall,hz,T:b=>b*tb,rnd,kick,clap,snare,hat,bass,saegen,zupf,git,epiano,floete,streich,marimba,pauke,leit,slap,schnips,shaker,braam,ende0,clip}):null,teil=b=>plan.teile.find(x=>b>=x.a&&b<x.b)?.n||'ende',swing=k==='gold'?.09:0;
  const schlag=b=>{const n=teil(b),takt=Math.floor(b/4),i=b%4,ak=V.ak[takt%4],t=T(b),drop=n==='hoch'||n==='hoch2',acht=T(b+.5+swing),s=plan.teile.find(x=>x.n===n),pr=s?(b-s.a)/(s.b-s.a):0,letzte=s&&b===s.b-1;
    if(N2)N2.takt({b,i,ak,t,acht,drop,n,pr,letzte});
    else if(k==='vollgas'){
      if(drop){kick(t,1,.22);if(i%2)clap(t);hat(acht,.24,.11);hat(T(b+.25),.09);hat(T(b+.75),.11);if(i===0)for(const[o,d]of[[0,.55],[.75,.5],[1.5,.7],[2.5,.5],[3.25,.6]])saegen(T(b+o),T(d),[...ak,ak[0]+12],5200,.075,1900);bass(acht,T(.42),ak[0]-24+(ak[0]<55?12:0));bass(T(b+.75),T(.2),ak[0]-24+(ak[0]<55?12:0),.3)}
      else if(n==='auf'){if(i===0)saegen(t,T(4),ak,500+2600*pr,.05,900+3600*pr);zupf(t,ak[b%ak.length]+12,.12);zupf(acht,ak[(b+2)%ak.length]+12,.1);if(pr<.5)kick(t,.8,.5);else if(!letzte)for(let j=0;j<(pr<.75?2:4);j++)snare(T(b+j/(pr<.75?2:4)),.16+.22*pr);else for(let j=0;j<3;j++)snare(T(b+j*.125),.34)}
      else{if(i===0)saegen(t,T(4),ak,520,.045,n==='pause'?1800:760);zupf(t,ak[(b*2)%ak.length]+12,.13);zupf(acht,ak[(b*2+1)%ak.length]+24,.09);if(n==='pause'&&pr>=.5&&!letzte){snare(t,.2);snare(acht,.24)}}}
    else if(k==='roadtrip'){
      const arp=[0,2,1,3,2,1,3,2];git(t,ak[arp[(b*2)%8]]+(drop?12:0),.34,-.25);git(acht,ak[arp[(b*2+1)%8]]+12,.27,.25);
      if(i===0){ak.forEach((m,j)=>git(T(b)+j*.014,m,.3,j*.2-.3));bass(t,T(1.4),ak[0]-12,drop?.36:.2);if(drop){bass(T(b+1.5),T(.45),ak[0]-12,.32);bass(T(b+2),T(1.8),ak[0]-12,.36)}}
      if(drop){if(i===0||i===2)kick(t,.95,.6);if(i===1)kick(acht,.7);if(i%2)clap(t,.55);if(i===2)ak.forEach((m,j)=>git(acht+j*.01,m+12,.17,.4-j*.2));for(let j=0;j<4;j++)hat(T(b+j/4),j%2?.06:.12,.035)}
      else if(n==='auf'){kick(t,.55+.3*pr,.7);if(pr>=.5&&!letzte){clap(t,.25+.2*pr);clap(acht,.2+.2*pr)}hat(acht,.1)}
      else if(n==='pause'){hat(acht,.07);if(pr>=.5&&!letzte)clap(t,.3)}}
    else if(k==='tour'){
      const w=drop?1:n==='auf'?.3+.6*pr:.3;for(let j=0;j<4;j++)zupf(T(b+j/4),ak[[0,2,1,3,2,1,3,2][(b*4+j)%8]]+(j%2?24:12),(j?.055:.085)*(.6+w*.6),.2);
      if(i===0)streich(t,T(4),ak.map(m=>m+12),.022+.018*w,700+2200*w,.5);
      if(drop){kick(t,1,.3);hat(acht,.22,.09);hat(T(b+.25),.06);hat(T(b+.75),.07);if(i%2)clap(t,.45);bass(acht,T(.4),ak[0]-12,.42);if(i===3)bass(T(b+.75),T(.22),ak[0]-5,.3)}
      else if(n==='auf'){if(!letzte)kick(t,.5+.4*pr,.6);hat(acht,.05+.1*pr);if(pr>=.5)for(let j=0;j<(letzte?4:2);j++)snare(T(b+j/(letzte?4:2)),.12+.2*pr)}
      else{if(i===0)bass(t,T(3.6),ak[0]-12,.2);if(n==='pause'){hat(acht,.08);if(pr>=.5)clap(t,.14+.2*pr)}}}
    else if(k==='globus'){
      for(let j=0;j<4;j++)if(drop||j%2===0)streich(T(b+j/4),T(.2),[ak[[0,2,1,2][j]]+(drop?0:0),ak[[0,2,1,2][j]]+12],drop?.075:.045,drop?2600:1500,.012);
      if(i===0){streich(t,T(4),[ak[0]-12,...ak],drop?.05:.028,drop?1900:900,.6);bass(t,T(3.7),ak[0]-24+(ak[0]<48?12:0),drop?.34:.18)}
      if(drop){if(i===0){pauke(t,.95);pauke(T(b+.75),.55,85)}if(i===2){pauke(t,.8);pauke(acht,.6,95)}if(i===3){pauke(T(b+.5),.6,85);pauke(T(b+.75),.75,75)}hat(t,.05);if(i%2)clap(t,.2)}
      else if(n==='auf'){if(pr<.75)i%2||pauke(t,.35+.4*pr);else for(let j=0;j<4;j++)pauke(T(b+j/4),.3+.12*j,90)}
      else if(n==='pause'){if(i===0)pauke(t,.5);if(letzte)for(let j=0;j<4;j++)pauke(T(b+j/4),.3+.12*j,90)}}
    else if(k==='kino'){
      for(let j=0;j<2;j++){const g=G(0,drum);env(g,T(b+j/2),.001,drop?.12:.09,.02);rausch(T(b+j/2),.03,F('bandpass',j?3800:3000,6,g))}
      if(i===0)streich(t,T(4),ak,drop?.05:.03,drop?1700:800,.9);
      if(drop){if(i===0){braam(t,T(3.6),ak[0]-12-(ak[0]>50?12:0),.34);pauke(t,1,62)}if(i===2){pauke(t,.7);pauke(T(b+.67),.5,90)}if(i===3){pauke(T(b+.33),.55,85);pauke(T(b+.67),.7,75)}for(let j=0;j<3;j++)streich(T(b+j/3),T(.2),[ak[j%3]+12],.07,2400,.01)}
      else{if(i===0)epiano(t,[ak[0]+12,ak[2]+12],T(3),.12);if(i===2)epiano(t,[ak[3]+12],T(2),.1);if(n==='auf'&&pr>=.5)for(let j=0;j<(letzte?4:2);j++)pauke(T(b+j/(letzte?4:2)),.3+.4*pr,80)}}
    else if(k==='retro'){
      for(let j=0;j<4;j++)saegen(T(b+j/4),T(.2),[ak[0]-12-(ak[0]>53?12:0)+(j%2?12:0)],drop?1300:600,drop?.1:.06,260);
      if(i===0)streich(t,T(4),ak.map(m=>m+12),drop?.032:.024,drop?2600:1100,.25);
      if(drop||n==='pause')for(let j=0;j<4;j++)zupf(T(b+j/4),ak[(b*4+j)%4]+24,.05,.16);
      if(drop){if(i%2===0)kick(t,1,.5);if(i===2)kick(acht,.7);if(i%2)torSnare(t,.55);hat(t,.11);hat(acht,.13);hat(T(b+.25),.05);hat(T(b+.75),.05)}
      else if(n==='auf'){i%2?torSnare(t,.2+.25*pr):kick(t,.7);hat(acht,.09);if(letzte)for(let j=0;j<4;j++)pauke(T(b+j/4),.6,150-j*22)}
      else if(n==='pause'){if(i===0)kick(t,.7);if(letzte)for(let j=0;j<4;j++)pauke(T(b+j/4),.6,150-j*22)}}
    else if(k==='collage'){
      const st=(q,v,auf)=>ak.slice().sort((x,y)=>auf?y-x:x-y).forEach((m,j)=>git(T(b+q)+j*.011,m+(m<62?12:0),v,j*.2-.3));
      if(i===0){st(0,.3);st(.5,.2,1)}else if(i===1){st(0,.26);st(.5,.22,1);st(.75,.14)}else if(i===2){st(.25,.2,1);st(.5,.26)}else{st(0,.28);st(.5,.2,1)}
      if(i===0)bass(t,T(.9),ak[0]-24,.36);if(i===2)bass(t,T(.8),ak[0]-17,.28);
      if(drop){kick(t,i%2?.45:.9,.75);if(i%2){clap(t,.5);clap(T(b+.02),.25)}shaker(t,.08);shaker(T(b+.25),.05);shaker(acht,.1);shaker(T(b+.75),.05);if(i%2===0)marimba(acht,ak[3]+24,.09,.3)}
      else if(n==='auf'){schnips(i%2?t:acht,.2);if(pr>=.5){clap(t,.2+.25*pr);if(letzte)clap(acht,.4)}}
      else if(i%2)schnips(t,.25)}
    else if(k==='pop'){
      const w=ak[0]-12,mu=[[[0,w],[.75,w+12]],[[.25,w],[.5,w+10],[.75,w+12]],[[0,w],[.5,w+7]],[[.25,w+10],[.5,w+12],[.75,w+3]]][i];if(drop||n==='auf'||n==='pause')for(const[q,m]of mu)slap(T(b+q),m,.19,drop?.42:.28);else if(i===0)slap(t,w,.5,.35);
      if(drop||n==='pause')for(const q of[[.5],[0,.75],[.5],[.25,.5]][i])saegen(T(b+q),T(.13),ak.map(m=>m+12),drop?3400:1400,drop?.055:.035,900);
      if(drop){if(i===0||i===2)kick(t,1);if(i===1)kick(T(b+.75),.6);if(i===2)kick(T(b+.5),.75);if(i%2){snare(t,.45);clap(t,.3)}if(i===3)snare(T(b+.75),.13);for(let j=0;j<4;j++)hat(T(b+j/4),[.13,.05,.1,.07][j],j===2?.07:.03);if(b%16>=14)for(let j=0;j<2;j++)saegen(T(b+j/2),T(.3),ak.map(m=>m+12),5200,.08,1800)}
      else if(n==='auf'){kick(t,.7);hat(acht,.1);if(pr>=.5)for(let j=0;j<(letzte?4:1);j++)snare(T(b+j/4),.2+.2*pr)}else{schnips(t,i%2?.3:.12);hat(acht,.05)}}
    else if(k==='sommer'){
      const mu=[[0,.75],[.5],[.25],[0,.5]][i];for(const q of mu){ak.forEach((m,j)=>marimba(T(b+q),m+12,drop?.13:.1,j*.2-.3))}
      if(drop){marimba(T(b+.25),ak[(b+1)%4]+24,.08,.4);kick(t,.85,.4);if(i%2){clap(t,.38);schnips(t,.25)}for(let j=0;j<4;j++)shaker(T(b+j/4),j===2?.12:.06);for(const[q,d]of[[[0,.6],[.75,.5]],[[.5,.45]],[[.25,.6]],[[0,.4],[.5,.4]]][i])bass(T(b+q),T(d),ak[0]-12-(ak[0]>54?12:0),.42);if(i===0)streich(t,T(4),ak.map(m=>m+12),.03,2200,.2)}
      else{if(i===0)streich(t,T(4),ak,.03,800+1400*pr,.6);schnips(i%2?t:T(b+.75),i%2?.28:.08);if(n==='auf'){kick(t,.4+.3*pr,.6);if(pr>=.5)for(let j=0;j<(letzte?4:2);j++)clap(T(b+j/(letzte?4:2)),.12+.2*pr)}else if(n==='pause')shaker(acht,.1)}}
    else{
      if(i===0){epiano(t,ak,T(2.4));epiano(T(b+2.5),ak.slice(1).map(m=>m+(takt%2?12:0)),T(1.4),.09);bass(t,T(1.6),ak[0]-12,.36);bass(T(b+2.5),T(1.1),ak[0]-12,.26)}
      if(drop){if(i===0)kick(t,.85,.7);if(i===1)kick(T(b+.75),.45);if(i===2)kick(acht,.65);if(i%2)snare(t,.26);hat(t,.1);hat(acht,.07);if(i===3)hat(T(b+.75+swing/2),.05)}
      else if(n==='auf'){if(i===0)kick(t,.5);hat(acht,.06);if(pr>=.5&&i%2)snare(t,.16)}}
    // Melodie: im Höhepunkt, zwei Takte lang
    if(drop&&b%8===0)for(const[o,m]of V.mel)if(b+o<s.b){const x=m+(n==='hoch2'&&k!=='gold'?0:0);N2?N2.mel(T(b+o),x):k==='vollgas'?zupf(T(b+o),x,.2,.4):k==='tour'?(zupf(T(b+o),x,.15,.5),zupf(T(b+o+.75),x,.06,.4)):k==='globus'?leit(T(b+o),x,T(1.1),.085):k==='kino'?leit(T(b+o),x,T(2),.06):k==='retro'?leit(T(b+o),x,T(.75),.1):k==='pop'?(leit(T(b+o),x,T(.35),.09),zupf(T(b+o),x,.07,.2)):k==='sommer'?(marimba(T(b+o),x,.24,.1),floete(T(b+o),x,T(.55),.07)):floete(T(b+o),x,T(k==='gold'?1.1:.8),k==='gold'?.11:.1)}};
  // Lange Stücke Stück für Stück anlegen: Liegen alle Töne gleichzeitig bereit, wird das Rechnen immer langsamer
  if(k==='jahr'&&c.suspend){for(let b0=0;b0<plan.ende;b0+=8){const los=()=>{for(let b=b0;b<Math.min(plan.ende,b0+8);b++)schlag(b)};if(b0<8)los();else c.suspend(T(b0-1)).then(()=>{los();c.resume()})}}else for(let b=0;b<plan.ende;b++)schlag(b);
  for(const x of plan.teile){if(x.n==='hoch'||x.n==='hoch2'){wumm(T(x.a),k==='gold'?.45:.9);if(k==='jahr')anlauf(T(Math.max(0,x.a-8)),T(x.a),.05);else if(k!=='gold')anlauf(T(Math.max(0,x.a-6)),T(x.a));else anlauf(T(Math.max(0,x.a-3)),T(x.a),.08)}if(x.n==='schluss'){wumm(T(x.a),.7);const ak=V.ak[0];N2?N2.schluss(T(x.a),ak):k==='vollgas'?saegen(T(x.a),T(4)+1.2,[...ak,ak[0]+12],3800,.07,300):k==='gold'?epiano(T(x.a),[...ak,ak[0]+12],3.2,.13):k==='tour'||k==='retro'?saegen(T(x.a),T(4)+1.2,[...ak,ak[0]+12],3000,.06,260):k==='globus'||k==='kino'?(pauke(T(x.a),1,58),braam(T(x.a),T(4),ak[0]-12,.3),streich(T(x.a),T(4)+.6,[...ak,ak[0]+12],.05,2200,.05)):k==='pop'?(saegen(T(x.a),T(.4),[...ak,ak[0]+12],5200,.09,1500),slap(T(x.a),ak[0]-12,.8,.45),saegen(T(x.a+1.5),T(.3),ak.map(m=>m+12),5200,.08,1500)):k==='sommer'?[...ak,ak[0]+12,ak[1]+12,ak[2]+12].forEach((m,j)=>marimba(T(x.a)+j*.07,m+12,.3,j%2?.3:-.3)):ak.forEach((m,j)=>{git(T(x.a)+j*.05,m,.5);git(T(x.a)+j*.05,m+12,.3)})}}
  if(k==='gold'){const g=G(.018,comp);rausch(0,ende-.3,F('lowpass',5000,.3,g));for(let t=0;t<ende-.2;t+=.05+rnd()*.22){const e=G(0,comp);env(e,t,.0005,.02+rnd()*.05,.006);rausch(t,.012,F('highpass',1800,.6,e))}}
  const b=await new Promise((ok,no)=>{const p=(c.oncomplete=e=>ok(e.renderedBuffer),c.startRendering());p?.then?.(ok,no)});
  // Neue Stücke: leise Teile (Anfang, Pause) anheben und alle Höhepunkte gleich laut machen, Spitzen weich begrenzen
  if(!['vollgas','roadtrip','gold'].includes(k)){const c0=b.getChannelData(0),c1=b.getChannelData(1),laut=t=>{let q=0;const x=T(t.a)*sr|0,y=Math.min(c0.length,T(t.b)*sr|0);for(let i=x;i<y;i+=2)q+=c0[i]*c0[i]+c1[i]*c1[i];return Math.sqrt(q/(y-x))+1e-6},h=laut(plan.teile.find(t=>t.n==='hoch')),ziel=.29,m=plan.teile.map(t=>{const l=laut(t);if(k==='jahr')return ziel*({karte:.44,auf:.62,hoch:.85,pause:.84,hoch2:1.06,schluss:.98}[t.n])/l;const w=t.n==='auf'?.6:t.n==='schluss'?.7:t.n.startsWith('hoch')?1:.48;return ziel/h*Math.min(6,Math.max(1,w*h/l))}),ue=sr*.12|0;
    let j=0,v=m[0];for(let i=0;i<c0.length;i++){while(j<m.length-1&&i>=T(plan.teile[j].b)*sr)j++;v+=(m[j]-v)/ue*4;for(const c of[c0,c1]){const x=c[i]*v,y=Math.abs(x);c[i]=y<.6?x:Math.sign(x)*(.6+.4*Math.tanh((y-.6)/.4))}}}
  // Auf gleiche Lautheit bringen und am Ende ausblenden
  let sp=0;for(let ch=0;ch<2;ch++)for(const x of b.getChannelData(ch))if(Math.abs(x)>sp)sp=Math.abs(x);const f=.92/(sp||1),aus=sr*1.1|0;for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<d.length;i++)d[i]*=f*Math.min(1,(d.length-i)/aus)}return b}
