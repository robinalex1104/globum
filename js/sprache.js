// Sprache der App: index.html ist deutsch, en.html englisch (gebaut mit tools/englisch.py). Gewählt bei der Anmeldung oder unter Einstellungen → Sprache, gilt für dieses Gerät.
// Läuft im Kopf der Seite. Ist die andere Sprache gewählt, geht es sofort zur anderen Seite, der Rest dieser Seite wird nicht mehr gelesen.
// Ganz neue Geräte bekommen die Sprache des Handys, wer Globum schon benutzt, bleibt bei Deutsch
// Hell oder Dunkel gilt schon im Ladebildschirm: Der Stand der App liegt erst später bereit, deshalb liegt die Wahl zusätzlich hier (modusMerk in main.js; Team, 27.12.2026)
try{const m=localStorage.getItem('globum.modus');if(m==='light'||m==='dark')document.documentElement.dataset.mode=m}catch(e){}
// Umzug auf eine neutrale Web-Adresse am 28.12.2026: Die alte Adresse leitet neue Besucher sofort weiter. ALTADR steht nur in der Fassung für die alte Seite (web-aktualisieren.sh alt), überall sonst ein Strich, damit der alte Name nirgends auftaucht.
// Wer dort schon Alben hat, bleibt und bekommt einen Hinweis (adrCard in umzug.js), denn der Speicher gehört im Browser immer zu einer Adresse
const ALTADR='https://robinalex1104.github.io/globum/',NEUADR='https://globum-app.github.io/',ALTHIER=!!NEUADR&&location.href.startsWith(ALTADR);
if(ALTHIER){let da=true;try{da=Object.keys(localStorage).some(k=>k.startsWith('globum'))}catch(e){}if(!da){location.replace(NEUADR+location.search+location.hash);document.write('<plaintext style="display:none">')}}
const SPRACHE=document.documentElement.lang==='en'?'en':'de';
{let w='de';try{w=localStorage.getItem('globum.sprache')||(Object.keys(localStorage).some(k=>k.startsWith('globum'))||/^de/i.test(navigator.language||'de')?'de':'en')}catch(e){}
if(w!==SPRACHE&&(w==='de'||w==='en')){location.replace((w==='en'?'en.html':'./')+location.search+location.hash);document.write('<plaintext style="display:none">')}
else try{window.GlobumHuelle?.sprache?.(SPRACHE)}catch(e){}}
