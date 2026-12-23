// Einfache Ansicht: große Knöpfe, starker Kontrast, wenig Auswahl. Freunde nur aus den eigenen Kontakten, keine Suche, keine offenen Profile.
// Unter 14 ist sie immer an, alle anderen schalten sie in den Einstellungen oder bei der Anmeldung ein. Die Regeln setzt der Server durch (geschuetzt in schema.sql)
const KIND=()=>{const b=X()?.me?.born;return!!b&&b!=='bad'&&ageOf(b)<OPENAGE},EINF=()=>!!S.einfach||KIND();
// Wer in den eigenen Kontakten steht (letzter Abgleich). Nur diese Personen lassen sich in der einfachen Ansicht anfreunden
const kontU=new Set,ausKontakten=u=>kontU.has(u)||!isNet(u)&&typeof SAMPLE_CONTACTS!=='undefined'&&SAMPLE_CONTACTS.includes(usr(u).name);
function einfAn(){const on=EINF(),war=document.body.classList.contains('einf');document.body.classList.toggle('einf',on);if(on){if(X().me.open){X().me.open=false;save()}feedMode='f';if(tab==='karte')showTab('feed')}return on!==war}
function einfSetz(on){if(KIND())return;S.einfach=on?1:0;save();einfAn();showTab(tab);drawFeed();drawFriends();if(tab==='profil')drawProfile();redrawScreens?.();if(S.netOn&&NETP()){netPT=0;netMerk?.(true)}toast(on?'Die einfache Ansicht ist an':'Die einfache Ansicht ist aus')}
const EINFTX='Große Knöpfe, klare Farben und nur das Wichtigste. Freunde findest du nur über deine Kontakte, und Fremde finden dich nicht.';
const einfRow=()=>`<label class="li sw"><span>Einfache Ansicht<small class="small">${KIND()?`Bis du ${OPENAGE} bist, ist sie immer an. `:''}${EINFTX}</small></span><input type="checkbox" id="seinf" ${EINF()?'checked':''} ${KIND()?'disabled':''}></label>`;
