// Kamera: Passfoto und Fensterplatz direkt aufnehmen. Eingabefelder mit data-kam="user" (Selfie) oder "environment" fragen erst: aufnehmen oder aussuchen?
// Aufgenommen wird mit der Kamera-App des Handys (capture). So braucht Globum kein eigenes Kamera-Recht. In Android übernimmt onShowFileChooser in MainActivity.java
const KAMDA=()=>!!window.GlobumHuelle||matchMedia('(pointer:coarse)').matches;
IC.kam=I('<path d="M4 8h3.500L9 5.500h6L16.500 8H20a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.500"/>');
IC.kamv=I('<rect x="3" y="6.500" width="12" height="11" rx="2"/><path d="m15 10.500 6-3v9l-6-3z"/>');
// Muss direkt aus dem Antippen heraus laufen, sonst sperrt der Browser die Kamera
function kamera(art,seite){return new Promise(res=>{const i=document.createElement('input');i.type='file';i.accept=art==='video'?'video/*':'image/*';i.setAttribute('capture',seite||'environment');i.className='vh';i._sys=1;document.body.append(i);i.addEventListener('change',e=>{e.stopPropagation();const f=i.files?.[0]||null;i.remove();res(f)});i.addEventListener('cancel',()=>{i.remove();res(null)});i.click()})}
document.addEventListener('click',e=>{const inp=e.target.matches?.('input[type=file]')?e.target:e.target.closest?.('label')?.querySelector('input[type=file]');if(!inp?.dataset.kam||!KAMDA())return;if(inp._kam){inp._kam=0;return}
  e.preventDefault();e.stopImmediatePropagation();const s=sheet('Dein Passfoto',`<div class="list"><button class="li" data-do="auf">${IC.kam}<span>Foto aufnehmen</span>${IC.next}</button><button class="li" data-do="gal">${IC.photo}<span>Aus der Galerie wählen</span>${IC.next}</button></div>`,{
    async auf(){const w=kamera('bild',inp.dataset.kam);s.close();const f=await w;if(!f)return;const z=inp.isConnected?inp:document.querySelector('input[data-kam]');if(!z)return;Object.defineProperty(z,'files',{value:[f],configurable:true});z.dispatchEvent(new Event('change',{bubbles:true}))},
    gal(){delete inp.files;inp._kam=1;inp.click();s.close()}},'')},true);
