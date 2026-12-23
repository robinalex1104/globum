// Favoriten: Bilder und Videos im eigenen Album mit einem Stern markieren (p.fav, nur für einen selbst sichtbar).
// Im Album lässt sich danach filtern (favN = Kennung des gefilterten Albums), beim Fensterplatz stehen sie oben, im Reise-Edit kommen sie immer vor (edFavSicher in edplan.js)
let favN=null;
const favs=a=>a.photos.filter(p=>p.fav),nurFav=a=>!!a&&favN===a.id&&a.photos.some(p=>p.fav),sicht=a=>nurFav(a)?sortPhotos(a).filter(p=>p.fav):sortPhotos(a);
const favBar=a=>a.by||!a.photos.length?'':`<button class="favt ${nurFav(a)?'on':''}" role="switch" aria-checked="${nurFav(a)}" data-act="favn">${IC.star}<span>Nur Favoriten${favs(a).length?`<small>${cnt(favs(a))}</small>`:''}</span><i></i></button>`;
function favn(){const a=cur;if(!a)return;if(!favs(a).length){favN=null;return toast('Öffne ein Bild und tippe auf den Stern. Dann findest du es hier')}favN=nurFav(a)?null:a.id;page=S.view==='book'&&nurFav(a)?1:0;drawAlbum()}
Object.assign(SACT,{favn});
