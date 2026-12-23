// Hintergrund im Chat: der übliche, eine Farbe, ein Muster oder ein Foto aus einem gemeinsamen Album. Keine Bilder aus dem Internet.
// X().hg[Chat] = {a:'f'|'m',w:Name} oder {a:'b',id} (das Bild liegt unter urls[id]). Er gilt für alle im Chat, der Server hält ihn fest (chathg)
const HGF={sand:['Sand','#d9a864'],himmel:['Himmel','#4f9fd4'],meer:['Meer','#2f8f8b'],wiese:['Wiese','#6aa04a'],abend:['Abendrot','#e0714f'],flieder:['Flieder','#9a78c8'],beere:['Beere','#c4517f'],stein:['Stein','#7d8894']};
// Muster als Linien, die Farbe kommt aus der Farbwelt. So passen sie hell und dunkel
const HGM={route:['Route',120,'<path d="M-6 30C22 4 40 58 66 34s40-20 66-4M-6 92c30-26 44 20 72 4s36-30 66-4" stroke-dasharray="5 7"/><circle cx="30" cy="30" r="3.500"/><circle cx="92" cy="88" r="3.500"/>'],
  berge:['Berge',110,'<path d="M2 48 24 16l12 16 10-12 22 28M58 100l20-30 10 13 8-10 18 27M18 24.500l6-1 5 2"/>'],
  wellen:['Wellen',90,'<path d="M-5 20q12-12 25 0t25 0 25 0 25 0M-5 50q12-12 25 0t25 0 25 0 25 0M-5 80q12-12 25 0t25 0 25 0 25 0"/>'],
  stempel:['Stempel',130,'<circle cx="34" cy="34" r="21"/><circle cx="34" cy="34" r="13" stroke-dasharray="3 4"/><rect x="76" y="78" width="40" height="28" rx="5" transform="rotate(-12 96 92)"/><path d="m84 90 24-5M86 98l16-3"/>'],
  hoehe:['Höhenlinien',140,'<path d="M20 60c0-26 30-40 54-34s48 20 42 48-40 44-66 38-30-26-30-52zM36 62c0-16 20-26 36-22s30 14 26 32-26 28-42 24-20-18-20-34zM52 64c0-8 10-12 18-10s14 8 12 16-12 12-20 10-10-8-10-16z"/>'],
  punkte:['Sterne',100,'<path d="M20 14v12M14 20h12M72 34v8M68 38h8M44 66v12M38 72h12M86 80v8M82 84h8"/><circle cx="50" cy="26" r="1.200"/><circle cx="14" cy="54" r="1.200"/><circle cx="70" cy="60" r="1.200"/><circle cx="20" cy="90" r="1.200"/>']};
const hgMaske=k=>{const[,g,p]=HGM[k];return`--mu:url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${g}' height='${g}' viewBox='0 0 ${g} ${g}'><g fill='none' stroke='#000' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'>${p}</g></svg>`).replace(/'/g,'%27')}')`};
// Klasse und Stil für die Fläche hinter den Nachrichten
const hgStil=h=>!h?['','']:h.a==='f'&&HGF[h.w]?['hf',`--fa:${HGF[h.w][1]}`]:h.a==='m'&&HGM[h.w]?['hm',hgMaske(h.w)]:h.a==='b'&&(h.d||urls[h.id])?['hb',`--bi:url('${h.d||urls[h.id]}')`]:['',''];
const hgDiv=(h,c)=>{const[k,s]=hgStil(h);return`<div class="${c} ${k}" style="${s}" aria-hidden="true"></div>`};
// Übernehmen, egal ob von hier oder vom Server
function hgNimm(k,h){const o=X().hg?.[k];let n=null;if(h?.a==='b'&&BILDOK.test(h.d||'')){n={a:'b',id:'hg'+uid()};netBlob({id:n.id,d:h.d})}else if(h&&(h.a==='f'&&HGF[h.w]||h.a==='m'&&HGM[h.w]))n={a:h.a,w:h.w};X().hg||={};if(n)X().hg[k]=n;else delete X().hg[k];if(o?.id)setTimeout(()=>dropBlobs([{id:o.id}]),1500);save();chatNeu(k)}
const hgWeg=k=>{const o=X().hg?.[k];if(!o)return;if(o.id)dropBlobs([{id:o.id}]);delete X().hg[k]};
// Wer mehrmals hintereinander wechselt, hinterlässt nur einen Satz
function hgSatz(k,sys,t){const l=grp(k)?grp(k).c:X().chats[k]||=[];if(l.at(-1)?.hg)l.pop();l.push({sys,t,hg:1})}
function hgEvent(d,e){const k=d.gr||e.von;if(!d.gr&&!X().friends.includes(k))return;hgNimm(k,d.hg);if(!d.still)hgSatz(k,`${first(e.von)} hat den Hintergrund ${d.hg?'geändert':'zurückgesetzt'}`,e.t);save();chatNeu(k)}
// Welche Alben und Bilder in Frage kommen: Alben, in denen jemand aus dem Chat dabei ist. Fremde Bilder nur, wenn alle im Chat das Album ohnehin sehen
const hgAlben=k=>{const l=grp(k)?grAndere(grp(k)):[k];return S.albums.filter(a=>a.photos.length&&mems(a).includes('me')&&l.some(u=>mems(a).includes(u)))};
const hgBilder=(k,a)=>{const l=grp(k)?grAndere(grp(k)):[k],alle=l.every(u=>mems(a).includes(u));return sortPhotos(a).filter(p=>!isVid(p)&&url(p)&&(alle||isMe(author(a,p))))};
function hgSheet(k){let w=X().hg?.[k]?{...X().hg[k]}:null,alb='',laedt=false;const g=grp(k),gleich=(a,x)=>w?w.a===a&&w.w===x:a==='';
  const kach=(a,x,n)=>`<button data-do="n|${a}|${x}" aria-pressed="${gleich(a,x)}" class="${gleich(a,x)?'on':''}">${hgDiv(a?{a,w:x}:null,'hgk')}<small>${n}</small></button>`;
  const draw=()=>{const l=hgAlben(k),a=alb&&album(alb),y=s.in.scrollTop;s.draw(a?`<button class="stzur" data-do="zu">${IC.back}Zurück</button><h3 class="fsh">${esc(a.title)}</h3><div class="cgrid">${hgBilder(k,a).map(p=>`<button data-do="b|${p.id}">${thumb(p)}</button>`).join('')||'<p class="small">Hier gibt es keine eigenen Bilder.</p>'}</div>`
    :`<div class="hgvor">${hgDiv(w,'chg')}<p>So sieht es aus</p><p class="me">Gefällt mir gut</p></div><p class="small">${g?'Alle in der Gruppe sehen':'Ihr seht beide'} denselben Hintergrund, und ${g?'jeder':'jeder von euch'} kann ihn ändern.</p><h3 class="fsh">Farbe</h3><div class="hgl">${kach('','','Standard')}${Object.entries(HGF).map(([x,v])=>kach('f',x,v[0])).join('')}</div><h3 class="fsh">Muster</h3><div class="hgl">${Object.entries(HGM).map(([x,v])=>kach('m',x,v[0])).join('')}</div><h3 class="fsh">Foto aus einem gemeinsamen Album</h3>${l.length?`<div class="list">${l.map(a=>`<button class="li" data-do="al|${a.id}">${covImg(a,'sq')}<span><b>${esc(a.title)}</b><small class="small">${cnt(hgBilder(k,a))}</small></span>${IC.next}</button>`).join('')}</div>`:`<p class="small">${g?'Mit niemandem aus der Gruppe hast du':`Mit ${esc(first(k))} hast du`} bisher ein gemeinsames Album. Sobald es eins gibt, kannst du hier ein Foto daraus nehmen.</p>`}`);
    s.foot(a?'':'<button class="btn" data-do="go">Übernehmen</button>');s.in.scrollTop=y};
  const s=sheet('Hintergrund','',{n(a,x){w=a?{a,w:x}:null;draw()},al(i){alb=i;draw();s.in.scrollTop=0},zu(){alb='';draw()},async b(id){if(laedt)return;laedt=true;const p=album(alb)?.photos.find(q=>q.id===id),d=p&&await netThumb(p,1100,.8);laedt=false;if(!d)return toast('Dieses Bild geht gerade nicht');w={a:'b',d};alb='';draw();s.in.scrollTop=0},
    async go(){const alt=X().hg?.[k];if(!w&&!alt||w&&alt&&w.a===alt.a&&w.w===alt.w&&w.id===alt.id)return s.close();const netz=g?grNetz(k):isNet(k);if(netz&&(!S.netOn||NSV<3))return toast('Dafür musst du mit dem Server verbunden sein');if(laedt)return;laedt=true;
      if(netz){const r=await netTun('chathg',g?null:k,{...(g?{gr:k}:{}),hg:w});if(!r?.ok){laedt=false;return}}
      hgNimm(k,w);hgSatz(k,`Du hast den Hintergrund ${w?'geändert':'zurückgesetzt'}`,Date.now());save();s.close();chatNeu(k)}});draw()}

// Tage und Uhrzeiten: Die Zeit steht nur neben der letzten Nachricht eines Blocks. Ein neuer Block beginnt, wenn jemand anderes schreibt, der Tag wechselt oder über 30 Minuten vergangen sind
const uhr=t=>new Date(t).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'}),tagName=t=>{const d=Math.round((D(dayKey(Date.now())+'T12:00')-D(dayKey(t)+'T12:00'))/DAY);return d===0?'Heute':d===1?'Gestern':fmt(t,{day:'numeric',month:'long',year:'numeric'})};
const blockEnde=(m,n)=>!n||n.sys||!!n.me!==!!m.me||n.by!==m.by||dayKey(n.t)!==dayKey(m.t)||n.t-m.t>18e5;
// Worauf sich eine Antwort bezieht: das Bild vom Fensterplatz, solange es das noch gibt
function reHTML(k,m){if(!m.re)return'';const r=String(m.re),n=NETP(),eig=n&&r.startsWith(n.id+'/')?r.slice(n.id.length+1):r,s=X().stories.find(q=>q.id===eig),f=(n?.fen?.[k]||n?.fen?.[m.by]||[]).find(q=>q.src===r),b=s?url(s.p):f?urls[f.src]:/^[\w-]+$/.test(r)&&FSTORIES[k]?.some(q=>q.src===r)?`img/${r}.jpg`:'';
  return b?`<span class="rew"><img class="re" src="${b}" alt=""><small>Antwort zum Fensterplatz</small></span>`:'<small class="ret">Antwort zum Fensterplatz</small>'}
