// Sicherung: alle eigenen Alben als Datei speichern und wieder einspielen. Ohne Server, die Datei gehört nur dir.
// Große Sammlungen werden auf mehrere Dateien verteilt. In jeder steht die ganze Albumliste (globum.json), die Bilder liegen unter bilder/
const SICHMAX=15e7,SICHTYP=/^(image\/(jpeg|png|webp|heic|avif|gif)|video\/(mp4|webm|quicktime))$/;
const sichAlben=()=>S.albums.filter(a=>!a.id.startsWith('s-')&&!a.owner);
const sichFotos=a=>[...a.photos,...(a.own?[a.own]:[]),...(a.stays||[]).flatMap(x=>x.photos||[])].filter(p=>p&&!p.src);
function sichStand(){const l=sichAlben();return{art:'globum-sicherung',v:1,t:Date.now(),albums:l,people:S.people.filter(p=>l.some(a=>a.people?.includes(p.id)))}}
function sicherSheet(){let an=false,tx='';const l=sichAlben(),n=l.reduce((s,a)=>s+sichFotos(a).length,0);
  const draw=()=>s.draw(!l.length?'<p>Du hast noch keine eigenen Alben. Sobald eins da ist, kannst du es hier sichern.</p>':`<p>${l.length===1?'1 Album':l.length+' Alben'} mit ${cnt(Array(n))} ${an?'':'landen in einer Datei'}</p><p class="small">Leg die Datei an einen sicheren Ort, zum Beispiel auf den Computer oder in deinen Cloud-Speicher. Darin sind deine Bilder und die Orte, gib sie also nicht weiter. Bei vielen Bildern werden es mehrere Dateien.</p><p role="status" class="small"><b>${esc(tx)}</b></p>`);
  const s=sheet('Alben sichern','',{async go(b){if(an)return;an=true;b.disabled=true;let gut=true;const sag=x=>{tx=x;if(s.el.isConnected)draw()};
    try{const alle=[];for(const a of l)for(const p of sichFotos(a))for(const k of[p.id,p.id+'-v'])if(urls[k]&&!alle.includes(k))alle.push(k);
      const tag=dayKey(Date.now()),stand=sichStand();let z=null,typ={},g=0,teil=0,fertig=0;
      const zu=async letzter=>{teil++;z.file('globum.json',JSON.stringify({...stand,teil,letzter,typ}));sag(`Datei ${teil} wird gespeichert …`);const b=await z.generateAsync({type:'blob'});gut=await saveFile(`Globum-Sicherung ${tag}${teil===1&&letzter?'':' Teil '+teil}.zip`,b)&&gut;z=null};
      for(const k of alle){let b;try{b=await blobOf(urls[k])}catch(e){continue}if(z&&g+b.size>SICHMAX){await zu(false);if(!gut)break}if(!z){z=new JSZip;typ={};g=0}g+=b.size;typ[k]=b.type;z.file('bilder/'+encodeURIComponent(k),b);if(++fertig%20===0)sag(`${fertig} von ${alle.length} Bildern gepackt`)}
      if(gut){z||=new JSZip;await zu(true)}if(gut){S.sichT=Date.now();save();sag('Fertig. Die Sicherung liegt in deinen Downloads.')}else sag('Die Sicherung ist nicht vollständig. Ist noch genug Speicher frei?')}
    catch(e){console.error(e);sag('Das hat nicht geklappt. Ist noch genug Speicher frei?')}an=false;b.disabled=false}},l.length?'<button class="btn" data-do="go">Jetzt sichern</button>':'');draw()}
function holSheet(){let an=false,tx='';const draw=()=>s.draw(`<p>Wähl deine Sicherung aus. Sie heißt „Globum-Sicherung“ und endet auf .zip.</p><p class="small">Was schon da ist, bleibt unverändert. Es kommen nur Alben dazu, die fehlen. Bei mehreren Teilen wähl alle auf einmal aus.</p><label class="btn ${an?'off':''}" style="cursor:pointer">Datei auswählen<input class="vh" type="file" accept=".zip,application/zip" multiple ${an?'disabled':''}></label><p role="status" class="small"><b>${esc(tx)}</b></p>`);
  const sag=x=>{tx=x;if(s.el.isConnected)draw()};
  const s=sheet('Sicherung einspielen','',{async change(e){const fs=[...(e.files||[])];if(!fs.length||an)return;an=true;sag('Wird gelesen …');try{sag(await sichHol(fs,sag))}catch(x){console.error(x);sag('Diese Datei ist keine Globum-Sicherung oder sie ist beschädigt.')}an=false;if(s.el.isConnected)draw()}});draw()}
// Gibt den Satz zurück, der danach dasteht. Erst alles prüfen, dann schreiben
async function sichHol(fs,sag){const lies=async f=>{const z=await JSZip.loadAsync(f),j=JSON.parse(await z.file('globum.json').async('string'));if(j.art!=='globum-sicherung'||!Array.isArray(j.albums))throw Error('fremd');return[z,j]};
  const teile=[];let kopf=null;for(const f of fs){const[,j]=await lies(f);if(kopf&&j.t!==kopf.t)return'Diese Dateien gehören zu verschiedenen Sicherungen. Wähl bitte nur die Teile von einem Tag aus.';kopf||=j;teile.push([j.teil,j.letzter])}
  const n=teile.find(x=>x[1])?.[0],da=new Set(teile.map(x=>x[0]));if(!n)return'Der letzte Teil fehlt noch. Wähl bitte alle Teile auf einmal aus.';for(let i=1;i<=n;i++)if(!da.has(i))return`Teil ${i} von ${n} fehlt. Wähl bitte alle Teile auf einmal aus.`;
  const weg=new Set((S.trash||[]).map(e=>e.a.id)),neu=rein(kopf.albums).filter(a=>a&&a.id&&!album(a.id)&&!weg.has(a.id)&&Array.isArray(a.photos)&&Array.isArray(a.places));if(!neu.length)return'Alle Alben aus dieser Sicherung sind schon da.';
  const soll=new Set(neu.flatMap(a=>sichFotos(a)).flatMap(p=>[p.id,p.id+'-v']));let i=0,voll=false;
  for(const f of fs){const[z,j]=await lies(f);for(const k in j.typ){const d=z.file('bilder/'+encodeURIComponent(k));if(!d||!soll.has(k)||urls[k]||!SICHTYP.test(j.typ[k]))continue;if(!await putBlob(k,new Blob([await d.async('arraybuffer')],{type:j.typ[k]}))){voll=true;break}if(++i%20===0)sag(`${i} Bilder eingespielt`)}if(voll)break}
  const gut=p=>p&&p.id&&(p.src||urls[p.id]);let fehlt=0;
  for(const a of neu){const v=a.photos.length;a.photos=a.photos.filter(gut);fehlt+=v-a.photos.length;for(const p of a.photos)delete p.tmp;if(a.own&&!gut(a.own))delete a.own;a.stays=(a.stays||[]).filter(x=>x&&typeof x==='object');for(const x of a.stays)x.photos=(x.photos||[]).filter(gut);a.people=Array.isArray(a.people)?a.people:[];a.title=String(a.title||'Album');
    // Gemeinsame Alben kommen als eigene, private Kopie zurück
    delete a.with;delete a.by;S.albums.push(a)}
  for(const p of rein(kopf.people||[]))if(p?.id&&!person(p.id))S.people.push({id:p.id,name:String(p.name||'?').slice(0,60),col:/^#[0-9a-f]{3,8}$/i.test(p.col)?p.col:'#888'});
  await keepNow();computeSeen?.();routeKey='';refresh();drawFeed?.();
  return`${neu.length===1?'1 Album ist':neu.length+' Alben sind'} wieder da.${voll?' Der Speicher auf dem Gerät war voll, deshalb fehlen Bilder.':fehlt?` ${fehlt} Bilder waren nicht in der Sicherung.`:''}`}
