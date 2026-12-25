// Sprache der App: index.html ist deutsch, en.html englisch (gebaut mit tools/englisch.py). Gewählt bei der Anmeldung oder unter Einstellungen → Sprache, gilt für dieses Gerät.
// Läuft im Kopf der Seite. Ist die andere Sprache gewählt, geht es sofort zur anderen Seite, der Rest dieser Seite wird nicht mehr gelesen.
// Ganz neue Geräte bekommen die Sprache des Handys, wer Globum schon benutzt, bleibt bei Deutsch
const SPRACHE=document.documentElement.lang==='en'?'en':'de';
{let w='de';try{w=localStorage.getItem('globum.sprache')||(Object.keys(localStorage).some(k=>k.startsWith('globum'))||/^de/i.test(navigator.language||'de')?'de':'en')}catch(e){}
if(w!==SPRACHE&&(w==='de'||w==='en')){location.replace((w==='en'?'en.html':'./')+location.search+location.hash);document.write('<plaintext style="display:none">')}
else try{window.GlobumHuelle?.sprache?.(SPRACHE)}catch(e){}}
