// Farbwelten. Je Zeile: Hintergrund, Fläche, Text, Nebentext, Linie, Meer, Land, Grenze, Besucht, Hauptfarbe, Akzent (hell / dunkel)
const K=['paper','card','ink','soft','line','sea','land','border','seen','pen','pin'];
const THEMES={
 papier:['Papier',['#f4eee2','#fffcf5','#22303f','#615f59','#dfd5c2','#b9d3cf','#f8f1e2','#d0c3a8','#e9b864','#23476f','#c23a55'],['#1b1f2b','#272d3d','#f3ecdf','#b5b0a5','#3a4154','#12161f','#2f3647','#49526a','#b08545','#a9c5ec','#f27d90']],
 klar:['Klar',['#ffffff','#f2f3f5','#101214','#5b6067','#dfe2e6','#dbe7f3','#ffffff','#c3ccd6','#8fb2ff','#101214','#2863f0'],['#0b0c0e','#191b1f','#f5f6f7','#a3a9b1','#2d3036','#050607','#22252a','#3e434b','#4c82ff','#f5f6f7','#6f9aff']],
 fjord:['Fjord',['#eaf1f2','#fbfdfd','#0e3240','#4a6570','#cbdadd','#9cc5cf','#f4f8f6','#b4cacd','#f5a580','#0f5468','#c6461f'],['#0c2129','#153340','#e6f2f3','#9dbac0','#26495a','#071519','#1e4250','#38606e','#e07f55','#8fd3dc','#ff9a73']],
 wald:['Wald',['#eef0e6','#fcfdf7','#1f3327','#566454','#d3d9c6','#b4cdbf','#f7f8ee','#c0c9ae','#e0a63a','#2c5a3f','#b5532f'],['#131d17','#1f2d24','#ecf1e6','#a6b5a4','#31443a','#0b130f','#2a3c31','#466050','#c9983b','#a5d6b0','#f0976a']],
 kirsche:['Kirsche',['#fbeff0','#fffafa','#3a1422','#77505c','#eed3d8','#e9c6cf','#fff7f6','#dcb3bc','#f08fa6','#6d1735','#d2355c'],['#210e16','#341824','#fbe9ed','#c9a2ad','#4d2837','#17080f','#43202f','#683a4b','#e0557a','#ffb3c5','#ff7396']],
 wueste:['Wüste',['#f8ebe0','#fffaf5','#3b2319','#765a4c','#ebd3c1','#a9cdd8','#fdf3e8','#dcc0aa','#ee9c74','#1f5f75','#bd4822'],['#231612','#35231c','#fbeee3','#c8ab9a','#503629','#122a33','#4a3126','#6d4b3b','#e27a4b','#8accdf','#ff9467']],
 abend:['Abendrot',['#f3effa','#fdfcff','#2a1f4a','#645a80','#dcd3ec','#c3bfe6','#faf7ff','#c6bbdd','#ffa58e','#4a3590','#cc3467'],['#17122b','#251e40','#f1ecff','#aea4cc','#3a3160','#0e0a1d','#312852','#52467d','#ff8463','#c0adff','#ff7fa8']],
 zitrus:['Zitrus',['#fff8d6','#fffef4','#1c2b22','#5e6450','#ebe1ae','#a5dccb','#fffbe6','#d8cf9c','#ffb400','#0b6b57','#c9430f'],['#1a1f12','#2a311d','#fbf8dc','#b6ba98','#414a2c','#0d1a15','#353d24','#58633b','#f5b81f','#7fe0c3','#ff9059']]};
const lum=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.04?v/12.92:((v+.055)/1.055)**2.4);return c[0]*.2126+c[1]*.7152+c[2]*.0722};
const onCol=h=>{const l=lum(h);return(l+.05)/.058>1.05/(l+.05)*1.15?'#14171c':'#ffffff'};
const ownDefault={base:'klar',pin:'#e2477a',seen:'#34b3a0',sea:'#cfe3ea'};
function themeCols(key,o=S.own||ownDefault){if(key!=='eigen')return THEMES[key]||THEMES.papier;const b=THEMES[o.base]||THEMES.klar,set=(a,d)=>a.map((c,i)=>({pen:o.pin,pin:o.pin,seen:o.seen,sea:d?mixDark(o.sea):o.sea})[K[i]]||c);return['Eigene',set(b[1],0),set(b[2],1)]}
const mixDark=h=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*.16).toString(16).padStart(2,'0')).join('');
const applyTheme=()=>setVars(document.documentElement.style,S.theme);
function setVars(r,key,own){const[,l,d]=themeCols(key,own);const s=(k,a,b)=>{r.setProperty('--'+k,hellDu(a,b));if(ALTF){r.setProperty(`--${k}1`,a);r.setProperty(`--${k}2`,b)}};K.forEach((k,i)=>s(k,l[i],d[i]));for(const[n,i]of[['onpen',9],['onpin',10],['onseen',8]])s(n,onCol(l[i]),onCol(d[i]))}
const isDark=()=>{const m=document.documentElement.dataset.mode||document.documentElement.dataset.theme;return m?m==='dark':matchMedia('(prefers-color-scheme:dark)').matches};
// Kleine Vorschau einer Farbwelt: Karte mit Land, besuchtem Land und Akzent
const themeTile=(k,own,dark=isDark())=>{const c=themeCols(k,own)[dark?2:1],v=n=>c[K.indexOf(n)];return`<svg viewBox="0 0 120 84" aria-hidden="true" style="background:${v('sea')};stroke:none"><path d="M-4 18 30 8l26 12 4 24-22 18-20-6L-4 62z" fill="${v('land')}"/><path d="M56 20 88 6l36 10v46L98 74 72 62 60 44z" fill="${v('seen')}"/><rect x="40" y="26" width="26" height="26" rx="7" fill="${v('pin')}" stroke="${v('card')}" stroke-width="3"/><rect y="66" width="120" height="18" fill="${v('card')}"/><rect x="10" y="72" width="40" height="6" rx="3" fill="${v('ink')}"/><rect x="92" y="71" width="18" height="8" rx="4" fill="${v('pen')}"/></svg>`};
