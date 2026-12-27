// Herunterladen als ZIP mit Fortschritt: ganzes Album, ausgewählte Bilder, Sicherung.
// Die ZIP entsteht aus Verweisen auf die gespeicherten Dateien. So müssen auch große Alben mit vielen Videos nie auf einmal in den Arbeitsspeicher (das ließ das iPhone abstürzen)
const CRCT=new Uint32Array(256).map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^n>>>1:n>>>1;return n});
async function crcBlob(b,on){let c=-1;for(let i=0;i<b.size;i+=4e6){const u=new Uint8Array(await b.slice(i,i+4e6).arrayBuffer());for(let k=0;k<u.length;k++)c=CRCT[(c^u[k])&255]^c>>>8;on?.(Math.min(1,(i+4e6)/b.size))}return~c>>>0}
function zipNeu(){const teile=[],verz=[],d=new Date,zeit=d.getHours()<<11|d.getMinutes()<<5|d.getSeconds()>>1,tag=d.getFullYear()-1980<<9|d.getMonth()+1<<5|d.getDate();let gr=0,vl=0;
  const kopf=(n,w)=>{const v=new DataView(new ArrayBuffer(n));for(const[o,l,x]of w)l===2?v.setUint16(o,x,true):v.setUint32(o,x,true);return v.buffer};
  return{get gr(){return gr},async add(name,b,on){if(!(b instanceof Blob))b=new Blob([b]);const n=new TextEncoder().encode(name),crc=await crcBlob(b,on);
    // Ungepackt (Bilder und Videos werden nicht kleiner), Namen in UTF-8
    verz.push(kopf(46,[[0,4,0x02014b50],[4,2,20],[6,2,20],[8,2,0x800],[12,2,zeit],[14,2,tag],[16,4,crc],[20,4,b.size],[24,4,b.size],[28,2,n.length],[42,4,gr]]),n);vl+=46+n.length;
    teile.push(kopf(30,[[0,4,0x04034b50],[4,2,20],[6,2,0x800],[10,2,zeit],[12,2,tag],[14,4,crc],[18,4,b.size],[22,4,b.size],[26,2,n.length]]),n,b);gr+=30+n.length+b.size},
  ende(){const z=verz.length/2;return new Blob([...teile,...verz,kopf(22,[[0,4,0x06054b50],[8,2,z],[10,2,z],[12,4,vl],[16,4,gr]])],{type:'application/zip'})}}}
// Das Bild oder Video so, wie es auf dem Gerät liegt
async function dateiVon(p,v){if(v&&!vurl(p))await filmHole(p.id);const k=p.id+(v?'-v':'');if(!p.src&&db)try{const b=await req(db.transaction('blobs').objectStore('blobs').get(k));if(b instanceof Blob)return b}catch(e){}const u=v?vurl(p):url(p);return u?blobOf(u):null}
const DATEND={'image/png':'png','image/webp':'webp','image/gif':'gif','image/heic':'heic','video/quicktime':'mov','video/webm':'webm'},datEnd=(b,v)=>DATEND[(b?.type||'').split(';')[0]]||(v?'mp4':'jpg');
const amIPhone=()=>/iP(hone|ad|od)/.test(navigator.userAgent)||/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1,grText=n=>n>=1e9?(n/1e9).toFixed(1).replace('.',',')+' GB':Math.max(1,Math.round(n/1e6))+' MB';
// Android-App: stückweise direkt in Galerie oder Downloads schreiben. on bekommt 0 bis 1, ab() = abgebrochen. Wirft bei Fehlern
async function huelleSichern(name,data,on,ab,ordner=''){const h=HDAT();h.sichernOrdner?.(ordner);if(!h.sichernNeu){const e=(await anHuelle([new File([data],name)],on)).dateienSichern();if(e)throw Error(e);return}
  const f=h.sichernNeu(name);if(f)throw Error(f);for(let i=0;i<data.size;i+=9e5){if(ab?.()){h.sichernEnde(false);throw Error('ab')}
    const t=await new Promise((ok,no)=>{const r=new FileReader;r.onload=()=>ok(r.result.split(',')[1]);r.onerror=()=>no(Error('lesen'));r.readAsDataURL(data.slice(i,i+9e5))}).catch(e=>{h.sichernEnde(false);throw e});if(!h.sichernTeil(t)){h.sichernEnde(false);throw Error('voll')}on?.(Math.min(1,(i+9e5)/data.size))}
  const e=h.sichernEnde(true);if(e)throw Error(e)}
// Kleiner Balken unten, für einzelne Dateien
async function mitBalken(text,groesse,tun){const b=groesse>15e5?prog(text+' 0 %'):null,on=x=>b&&barStep(b.el,x,1,`${text} ${Math.floor(x*100)} %`);try{return await tun(on)}finally{b?.end()}}

// quellen: [{n:Name in der ZIP, hole:()=>Blob}], n darf auch eine Funktion des Blobs sein. ende({teil,letzter,drin}) liefert weitere Dateien je ZIP. max = Größe, ab der eine neue Datei beginnt.
// Gibt true zurück, wenn alles da ist
async function packen({titel,quellen,name,ende,max,alleDa,ordner=''}){const h=HDAT(),N=quellen.length||1,ios=!h&&amIPhone();max||=ios?3e8:2e9;let ab=false,gut=false,teil=0,z=null,drin=[],von=0,pack=0,sich=0,fehlt=0,teilen=false;const fertig=[],da=new Set;
  const s=sheet(titel,`<div class="prgbox"><b class="przahl">0 %</b><div class="pbar" role="progressbar" aria-label="Fortschritt" aria-valuemin="0" aria-valuemax="100"><i></i></div><div class="prz"><p class="prwas" role="status">Wird gepackt …</p>${h?'<p class="prort small"></p>':''}</div><p class="small">Lass ${APPN} so lange offen.</p></div>`,{
      datei(i){const f=fertig[+i];
        if(teilen)return navigator.share({files:[f]}).then(()=>{da.add(+i);liste();pruef()},e=>{if(e.name!=='AbortError')toast('Das hat nicht geklappt. Versuch es mit „Direkt laden“')});
        da.add(+i);lade(f);liste();pruef()},
      art(){teilen=!teilen;liste()},
      // Browser: alle Dateien auf einmal in einen neuen Ordner legen
      async ordner(){let d;try{d=await(await showDirectoryPicker({id:'globum',mode:'readwrite',startIn:'documents'})).getDirectoryHandle(ordner||name,{create:true})}catch(e){if(e.name!=='AbortError')toast('In diesen Ordner darf Globum nicht schreiben. Nimm bitte einen anderen');return}
        try{await mitBalken('Wird gespeichert',9e9,async on=>{for(const[i,f]of fertig.entries()){const w=await(await d.getFileHandle(f.name,{create:true})).createWritable();await w.write(f);await w.close();da.add(i);on((i+1)/fertig.length)}});liste();pruef();toast(`Gespeichert im Ordner „${d.name}“`)}catch(e){console.error(e);toast('Sichern hat nicht geklappt')}}},'<button class="btn ghost" data-do="close">Abbrechen</button>');
  let gemeldet=false;const pruef=()=>{if(!gemeldet&&gut&&(h||fertig.length&&da.size===fertig.length)){gemeldet=true;alleDa?.()}};
  const zeig=was=>{const x=Math.min(100,Math.floor(100*(h?.3*pack+.7*sich:pack))),e=$('.przahl',s.el);if(!e)return;e.textContent=x+' %';$('.pbar i',s.el).style.width=x+'%';$('.pbar',s.el).setAttribute('aria-valuenow',x);const w=$('.prwas',s.el);if(was&&w.textContent!==was)w.textContent=was},
    // Zweite Zeile: was schon in den Downloads liegt. Die Zahl darüber bleibt dabei stehen (Robin, 27.12.2026)
    ort=t=>{const e=$('.prort',s.el);if(e&&e.textContent!==t)e.textContent=t},ablage=ordner?`Downloads/Globum/${ordner}`:'Downloads/Globum',
    lade=f=>{const l=document.createElement('a'),u=URL.createObjectURL(f);l.href=u;l.download=f.name;document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),18e5)},
    fehltTx=()=>fehlt?`<p class="small">${fehlt===1?'Eine Datei ließ':fehlt+' Dateien ließen'} sich nicht laden und ${fehlt===1?'fehlt':'fehlen'} darin.</p>`:'',
    liste=()=>{s.draw(`<p>${teilen?`Tippe auf ${fertig.length>1?'jede Datei':'die Datei'} und wähl dann „In Dateien sichern“.`:fertig.length>1?'Tippe auf jede Datei, um sie zu speichern.':'Der Download startet. Falls nicht, tippe auf die Datei.'}</p><div class="list">${fertig.map((f,i)=>`<button class="li" data-do="datei|${i}">${da.has(i)?IC.ok:IC.down}<span>${esc(f.name)}<small class="small">${grText(f.size)}</small></span></button>`).join('')}</div>${fehltTx()}`);
      const alle=fertig.length>1&&!ios&&typeof showDirectoryPicker==='function'&&da.size<fertig.length;s.foot(`${alle?'<button class="btn" data-do="ordner">Alle in einen Ordner</button>':''}${ios&&navigator.canShare?.({files:[fertig[0]]})?`<button class="btn ghost" data-do="art">${teilen?'Direkt laden':'In Dateien sichern'}</button>`:''}<button class="btn ${alle?'ghost':''}" data-do="close">Fertig</button>`)},
    zu=async(letzter,bis)=>{teil++;for(const[n,t]of ende?await ende({teil,letzter,drin}):[])await z.add(n,t);const f=z.ende(),nm=`${name}${teil===1&&letzter?'':' Teil '+teil}.zip`;z=null;drin=[];
      if(h)await huelleSichern(nm,f,x=>{sich=(von+(bis-von)*x)/N;zeig();ort(`Datei ${teil} wird in deinen Downloads gespeichert: ${Math.floor(x*100)} %`)},()=>ab,ordner);else fertig.push(new File([f],nm,{type:'application/zip'}));von=bis;ort(teil===1?'1 Datei liegt in deinen Downloads':`${teil} Dateien liegen in deinen Downloads`)};
  let wach=null;try{wach=await navigator.wakeLock?.request('screen')}catch(e){}s.onclose=()=>{ab=true;wach?.release?.().catch(()=>{})};
  try{for(let i=0;i<quellen.length;i++){if(ab)return false;const q=quellen[i];let b=null;try{b=await q.hole()}catch(e){}if(!b?.size){fehlt++;pack=(i+1)/N;zeig();continue}
      if(z&&z.gr+b.size>max)await zu(false,i);z||=zipNeu();const n=typeof q.n==='function'?q.n(b):q.n;await z.add(n,b,x=>{pack=(i+x)/N;zeig(`${i+1} von ${N} gepackt`)});drin.push({q,n,b:b.type})}
    if(ab)return false;if(!drin.length&&!teil&&fehlt)throw Error('leer');z||=zipNeu();pack=1;await zu(true,N);if(ab)return false;gut=true}
  catch(e){if(ab||e.message==='ab')return false;console.error(e);s.draw(`<p>${e.message==='voll'?'Der Speicher auf dem Gerät reicht dafür nicht. Mach etwas Platz und versuch es noch einmal.':'Das Herunterladen hat nicht geklappt. Versuch es bitte noch einmal.'}</p>`);s.foot('<button class="btn" data-do="close">Schließen</button>');return false}
  finally{wach?.release?.().catch(()=>{})}
  if(h){s.draw(`<p><b>Fertig.</b> ${teil>1?`Die ${teil} Dateien liegen`:'Die Datei liegt'} jetzt hier:</p><p class="small ablage">${esc(ablage)}</p>${ordner&&teil>1?'<p class="small">Zum Einspielen wählst du später einfach diesen Ordner aus.</p>':''}${fehltTx()}`);s.foot('<button class="btn" data-do="close">Fertig</button>');pruef();return gut}
  teilen=ios&&!!navigator.canShare?.({files:[fertig[0]]});if(!ios&&fertig.length===1){da.add(0);lade(fertig[0])}liste();pruef();return gut}
