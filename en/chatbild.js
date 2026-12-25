// Hintergrund im Chat: Farbe und Muster in jeder Kombination oder ein Foto aus einem gemeinsamen Album. Keine Bilder aus dem Internet.
// X().hg[Chat] = {a:'f',w:Farbe}, {a:'m',w:Muster oder Muster-Farbe} oder {a:'b',id} (das Bild liegt unter urls[id]). Er gilt für alle im Chat, der Server hält ihn fest (chathg)
const HGF={sand:['Sand','#d9a864'],himmel:['Sky','#4f9fd4'],meer:['Sea','#2f8f8b'],wiese:['Meadow','#6aa04a'],abend:['Sunset','#e0714f'],flieder:['Lilac','#9a78c8'],beere:['Berry','#c4517f'],stein:['Stone','#7d8894']};
// Muster als Linien, die Farbe kommt aus der Farbwelt. So passen sie hell und dunkel
const HGM={...HGNEU,route:['Route',120,'<path d="M0 30C20 10 40 10 60 30S100 50 120 30" pathLength="120" stroke-dasharray="5 7"/><path d="M0 90C20 110 40 110 60 90S100 70 120 90" pathLength="120" stroke-dasharray="5 7"/><circle cx="30" cy="15" r="3.500"/><circle cx="90" cy="75" r="3.500"/>'],
  berge:['Mountains',110,'<path d="M2 48 24 16l12 16 10-12 22 28M50 100l20-30 10 13 8-10 18 27M18 24.500l6-1 5 2"/>'],
  wellen:['Waves',100,'<path d="M0 17q12.500-12 25 0t25 0 25 0 25 0M0 50q12.500-12 25 0t25 0 25 0 25 0M0 83q12.500-12 25 0t25 0 25 0 25 0"/>'],
  stempel:['Stamps',130,'<circle cx="34" cy="34" r="21"/><circle cx="34" cy="34" r="13" stroke-dasharray="3 4"/><rect x="76" y="78" width="40" height="28" rx="5" transform="rotate(-12 96 92)"/><path d="m84 90 24-5M86 98l16-3"/>'],
  hoehe:['Contour lines',140,'<path d="M20 60c0-26 30-40 54-34s48 20 42 48-40 44-66 38-30-26-30-52zM36 62c0-16 20-26 36-22s30 14 26 32-26 28-42 24-20-18-20-34zM52 64c0-8 10-12 18-10s14 8 12 16-12 12-20 10-10-8-10-16z"/>'],
  punkte:['Stars',100,'<path d="M20 14v12M14 20h12M72 34v8M68 38h8M44 66v12M38 72h12M86 80v8M82 84h8"/><circle cx="50" cy="26" r="1.200"/><circle cx="14" cy="54" r="1.200"/><circle cx="70" cy="60" r="1.200"/><circle cx="20" cy="90" r="1.200"/>']};
const hgMaske=k=>{const[,g,p,h=g]=HGM[k];return`--mg:${h===g?60:124}px auto;--mu:url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${g}' height='${h}' viewBox='0 0 ${g} ${h}'><g fill='none' stroke='#000' stroke-width='${h===g?2.2:1.8}' stroke-linecap='round' stroke-linejoin='round'>${p}</g></svg>`).replace(/'/g,'%27')}')`};
// Farbe und Muster stecken zusammen in einer Angabe: teilen und wieder zusammensetzen
const hgTeile=h=>{const[m,f]=h?.a==='m'?String(h.w).split('-'):[];return{m:HGM[m]?m:'',f:h?.a==='f'?HGF[h.w]?h.w:'':HGF[f]?f:''}},hgAus=(f,m)=>m?{a:'m',w:f?m+'-'+f:m}:f?{a:'f',w:f}:null;
// Klasse und Stil für die Fläche hinter den Nachrichten
const hgStil=h=>{const{m,f}=hgTeile(h);return m||f?[`${f?'hf':''} ${m?'hm':''}`,`${f?`--fa:${HGF[f][1]};`:''}${m?hgMaske(m):''}`]:h?.a==='b'&&(h.d||urls[h.id])?['hb',`--bi:url('${h.d||urls[h.id]}')`]:['','']};
const hgDiv=(h,c)=>{const[k,s]=hgStil(h);return`<div class="${c} ${k}" style="${s}" aria-hidden="true"></div>`};
// Übernehmen, egal ob von hier oder vom Server
function hgNimm(k,h){const o=X().hg?.[k];let n=null;if(h?.a==='b'&&BILDOK.test(h.d||'')){n={a:'b',id:'hg'+uid()};netBlob({id:n.id,d:h.d})}else{const{m,f}=hgTeile(h);n=hgAus(f,m)}X().hg||={};if(n)X().hg[k]=n;else delete X().hg[k];if(o?.id)setTimeout(()=>dropBlobs([{id:o.id}]),1500);save();chatNeu(k)}
const hgWeg=k=>{const o=X().hg?.[k];if(!o)return;if(o.id)dropBlobs([{id:o.id}]);delete X().hg[k]};
// Wer mehrmals hintereinander wechselt, hinterlässt nur einen Satz
function hgSatz(k,sys,t){const l=grp(k)?grp(k).c:X().chats[k]||=[];if(l.at(-1)?.hg)l.pop();l.push({sys,t,hg:1})}
function hgEvent(d,e){const k=d.gr||e.von;if(!d.gr&&!X().friends.includes(k))return;hgNimm(k,d.hg);if(!d.still)hgSatz(k,`${first(e.von)} ${d.hg?'changed':'reset'} the background`,e.t);save();chatNeu(k)}
// Welche Alben und Bilder in Frage kommen: Alben, in denen jemand aus dem Chat dabei ist. Fremde Bilder nur, wenn alle im Chat das Album ohnehin sehen
const hgAlben=k=>{const l=grp(k)?grAndere(grp(k)):[k];return S.albums.filter(a=>a.photos.length&&mems(a).includes('me')&&l.some(u=>mems(a).includes(u)))};
const hgBilder=(k,a)=>{const l=grp(k)?grAndere(grp(k)):[k],alle=l.every(u=>mems(a).includes(u));return sortPhotos(a).filter(p=>!isVid(p)&&url(p)&&(alle||isMe(author(a,p))))};
function hgSheet(k){let w=X().hg?.[k]?{...X().hg[k]}:null,alb='',laedt=false;const g=grp(k);
  // Zwei Reihen zum Wischen. Die Muster zeigen sich gleich in der gewählten Farbe
  const kach=(a,x,n)=>{const t=hgTeile(w),on=w?.a!=='b'&&t[a]===x;return`<button data-do="n|${a}|${x}" aria-pressed="${on}" class="${on?'on':''}">${hgDiv(a==='f'?hgAus(x,''):hgAus(t.f,x),'hgk')}<small>${n}</small></button>`};
  const draw=()=>{const l=hgAlben(k),a=alb&&album(alb),y=s.in.scrollTop,rx=$$('.hgl',s.in).map(r=>r.scrollLeft);s.draw(a?`<button class="stzur" data-do="zu">${IC.back}Back</button><h3 class="fsh">${esc(a.title)}</h3><div class="cgrid">${hgBilder(k,a).map(p=>`<button data-do="b|${p.id}">${thumb(p)}</button>`).join('')||'<p class="small">There are no photos of yours here.</p>'}</div>`
    :`<div class="hgvor">${hgDiv(w,'chg')}<p>This is what it looks like</p><p class="me">I like that</p></div><p class="small">${g?'Everyone in the group sees':'You both see'} the same background, and ${g?'anyone':'either of you'} can change it.</p><h3 class="fsh">Colour</h3><div class="hgl">${kach('f','','Default')}${Object.entries(HGF).map(([x,v])=>kach('f',x,v[0])).join('')}</div><h3 class="fsh">Pattern</h3><div class="hgl">${kach('m','','None')}${Object.entries(HGM).map(([x,v])=>kach('m',x,v[0])).join('')}</div><h3 class="fsh">Photo from a shared album</h3>${l.length?`<div class="list">${l.map(a=>`<button class="li" data-do="al|${a.id}">${covImg(a,'sq')}<span><b>${esc(a.title)}</b><small class="small">${cnt(hgBilder(k,a))}</small></span>${IC.next}</button>`).join('')}</div>`:`<p class="small">${g?'You don’t have a shared album with anyone in the group':`You don’t have a shared album with ${esc(first(k))}`} yet. As soon as there is one, you can use a photo from it here.</p>`}`);
    s.foot(a?'':'<button class="btn" data-do="go">Apply</button>');s.in.scrollTop=y;$$('.hgl',s.in).forEach((r,i)=>{if(rx[i]!=null)r.scrollLeft=rx[i];else{const o=$('.on',r);if(o)r.scrollLeft=o.offsetLeft-r.clientWidth/2+o.offsetWidth/2}})};
  const s=sheet('Background','',{n(a,x){const t={...hgTeile(w),[a]:typeof x==='string'?x:''};w=hgAus(t.f,t.m);draw()},al(i){alb=i;draw();s.in.scrollTop=0},zu(){alb='';draw()},async b(id){if(laedt)return;laedt=true;const p=album(alb)?.photos.find(q=>q.id===id),d=p&&await netThumb(p,1100,.8);laedt=false;if(!d)return toast('This photo isn’t available right now');w={a:'b',d};alb='';draw();s.in.scrollTop=0},
    async go(){const alt=X().hg?.[k];if(!w&&!alt||w&&alt&&w.a===alt.a&&w.w===alt.w&&w.id===alt.id)return s.close();const netz=g?grNetz(k):isNet(k);if(netz&&(!S.netOn||NSV<3))return toast('You need to be connected to the server for this');if(laedt)return;laedt=true;
      if(netz){const r=await netTun('chathg',g?null:k,{...(g?{gr:k}:{}),hg:w});if(!r?.ok){laedt=false;return}}
      hgNimm(k,w);hgSatz(k,`You ${w?'changed':'reset'} the background`,Date.now());save();s.close();chatNeu(k)}});draw()}

// Tage und Uhrzeiten: Die Zeit steht nur neben der letzten Nachricht eines Blocks. Ein neuer Block beginnt, wenn jemand anderes schreibt, der Tag wechselt oder über 30 Minuten vergangen sind
const uhr=t=>new Date(t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}),tagName=t=>{const d=Math.round((D(dayKey(Date.now())+'T12:00')-D(dayKey(t)+'T12:00'))/DAY);return d===0?'Today':d===1?'Yesterday':fmt(t,{day:'numeric',month:'long',year:'numeric'})};
const blockEnde=(m,n)=>!n||n.sys||!!n.me!==!!m.me||n.by!==m.by||dayKey(n.t)!==dayKey(m.t)||n.t-m.t>18e5;
// Worauf sich eine Antwort bezieht: das Bild vom Fensterplatz, solange es das noch gibt
function reHTML(k,m){if(!m.re)return'';if(/^aw:/.test(m.re))return awHTML(k,m.re);const r=String(m.re),n=NETP(),eig=n&&r.startsWith(n.id+'/')?r.slice(n.id.length+1):r,s=X().stories.find(q=>q.id===eig),f=(n?.fen?.[k]||n?.fen?.[m.by]||[]).find(q=>q.src===r),b=s?url(s.p):f?urls[f.src]:/^[\w-]+$/.test(r)&&FSTORIES[k]?.some(q=>q.src===r)?`img/${r}.jpg`:'';
  return b?`<span class="rew"><img class="re" src="${b}" alt=""><small>Reply to the window seat</small></span>`:'<small class="ret">Reply to the window seat</small>'}
