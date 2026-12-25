// Volle Reisemuster für den Chat-Hintergrund, alles selbst gezeichnet. Jedes Motiv liegt in einem Feld von 40 x 40, hgVoll streut es dicht über eine Kachel, die sich ohne Naht wiederholt
const HGZ={
  koffer:'<rect x="5" y="12" width="30" height="22" rx="4"/><path d="M15 12V8.500a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2V12M12 12v22M28 12v22"/>',
  flieger:'<path d="M20 3c2 0 3 3 3 6v7l13 8v4l-13-4v7l4 3v3l-7-2-7 2v-3l4-3v-7L4 28v-4l13-8V9c0-3 1-6 3-6z"/>',
  auto:'<path d="M8 28H4v-7l5-2 4-7h13l6 7 4 2v7h-3M16 28h9M11 19h20M20 12v7"/><circle cx="12" cy="28" r="4"/><circle cx="29" cy="28" r="4"/>',
  palme:'<path d="M18 36c0-9 1-15 5-21M10 36h18M23 15C18 8 11 9 7 14c6-1 11-1 16 1zM23 15c-3-8 2-12 9-11-1 5-4 9-9 11zM23 15c6-3 12 0 13 7-4-4-8-6-13-7zM23 15c-7 1-10 6-10 12 5-3 8-7 10-12z"/>',
  tanne:'<path d="m20 3 8 10h-4l7 9h-5l6 9H8l6-9H9l7-9h-4zM20 31v6"/>',
  laub:'<path d="M20 37V20M20 28l5-5M13 27a8 8 0 0 1-3-15 10 10 0 0 1 20 0 8 8 0 0 1-3 15z"/>',
  kamera:'<rect x="4" y="11" width="32" height="23" rx="5"/><circle cx="20" cy="22.500" r="7"/><circle cx="20" cy="22.500" r="2.500"/><path d="m13 11 3-5h8l3 5M30 16v.1"/>',
  kompass:'<circle cx="20" cy="20" r="15"/><path d="m26 14-3.500 8.500L14 26l3.500-8.500zM20 5v3M20 32v3M5 20h3M32 20h3"/>',
  globus:'<circle cx="20" cy="17" r="12"/><path d="M8 17h24M20 5c5 5 5 19 0 24M20 5c-5 5-5 19 0 24M20 29v6M12 35h16"/>',
  zelt:'<path d="M20 7 4 33h32zM20 7v9M20 16l-7 17h14zM20 7l2-3"/>',
  boot:'<path d="M5 26h30l-5 8H10zM19 4v22M19 6l12 16H19zM16 11 8 22h8z"/>',
  ballon:'<path d="M20 3a12 12 0 0 1 12 12c0 6-6 9-8 13h-8c-2-4-8-7-8-13A12 12 0 0 1 20 3zM20 3c-6 5-6 17-3 25M20 3c6 5 6 17 3 25M17 28v4M23 28v4M16 32h8v5h-8z"/>',
  zug:'<rect x="9" y="4" width="22" height="25" rx="6"/><path d="M9 18h22M20 9v9M14.500 23.500v.1M25.500 23.500v.1M14 29l-4 8M26 29l4 8M12 33h16"/>',
  rad:'<circle cx="10" cy="26" r="7"/><circle cx="30" cy="26" r="7"/><path d="m10 26 6-12h10l4 12M16 14l5 12H10M21 26l5-12M13 14h5M26 14l-1-4h5"/>',
  sonne:'<circle cx="20" cy="20" r="7"/><path d="M20 5v4M20 31v4M5 20h4M31 20h4M9.500 9.500l3 3M27.500 27.500l3 3M30.500 9.500l-3 3M12.500 27.500l-3 3"/>',
  schirm:'<path d="M5 20C6 10 13 6 20 6s14 4 15 14zM20 6v30M13 20c0-7 4-12 7-14 3 2 7 7 7 14M12 36h16"/>',
  brille:'<path d="M4 15h32M6 15c0 8 2 11 6 11s7-4 7-11M34 15c0 8-2 11-6 11s-7-4-7-11"/>',
  stern:'<path d="M20 5c2 6 3 9 5 10 3 1 7 0 11 1-4 4-8 6-8 9s2 6 2 11c-5-3-7-5-10-5s-5 2-10 5c0-5 2-8 2-11s-4-5-8-9c4-1 8 0 11-1 2-1 3-4 5-10zM20 15v.1M20 21v.1M20 27v.1M14 20v.1M26 20v.1"/>',
  eis:'<path d="M12 18h16l-8 19zM12 18a8 8 0 0 1 16 0M17 18l5 13M23 18l-2 6"/>',
  welle:'<path d="M4 16q4-6 8 0t8 0 8 0 8 0M4 25q4-6 8 0t8 0 8 0 8 0"/>',
  fisch:'<path d="M5 20c6-9 17-9 23 0-6 9-17 9-23 0zM28 20l8-7v14zM11 18.500v.1M17 15c2 3 2 7 0 10"/>',
  kaktus:'<path d="M16 36V10a4 4 0 0 1 8 0v26M16 25h-4a4 4 0 0 1-4-4v-4M24 21h4a4 4 0 0 0 4-4v-3M10 36h20M20 14v2M20 22v2"/>',
  berg:'<path d="m3 33 13-22 7 11 4-5 10 16zM11 19.500l5 2.500 4-4"/>',
  feuer:'<path d="M20 4c2 7 9 9 9 17a9 9 0 0 1-18 0c0-4 3-6 4-10 2 2 3 3 3 5 2-3 3-7 2-12zM8 36l24-5M8 31l24 5"/>',
  turm:'<path d="M20 3v5M18 8h4l2 12 6 16h-6c0-5-2-7-4-7s-4 2-4 7h-6l6-16zM15 20h10M13 26h14"/>',
  leucht:'<path d="M15 14h10l3 22H12zM13 14h14M16 14V8h8v6M15 8l5-4 5 4M14 21h12M13 28h14M29 9l5-2M29 12l5 1"/>',
  pyramide:'<path d="M3 32 17 9l10 23zM17 9l20 23H27M11 19l8-4M7 26l14-5"/>',
  pin:'<path d="M20 36C12 26 9 21 9 16a11 11 0 0 1 22 0c0 5-3 10-11 20z"/><circle cx="20" cy="16" r="4"/>',
  ticket:'<path d="M5 11h30v6a3 3 0 0 0 0 6v6H5v-6a3 3 0 0 0 0-6zM25 11v3M25 18v4M25 26v3M11 17h8M11 22h5"/>',
  pass:'<rect x="9" y="4" width="22" height="31" rx="3"/><circle cx="20" cy="16" r="6"/><path d="M14 16h12M20 10c2 3 2 9 0 12M20 10c-2 3-2 9 0 12M15 29h10"/>',
  rucksack:'<path d="M10 35V18a10 10 0 0 1 20 0v17zM16 8a4 4 0 0 1 8 0M14 35V24h12v11M17 16h6M14 28h12"/>',
  wolke:'<path d="M11 29a7 7 0 0 1 1-14 10 10 0 0 1 18 2 6 6 0 0 1 0 12z"/>',
  mond:'<path d="M25 6a15 15 0 1 0 9 21A13 13 0 0 1 25 6z"/>',
  flocke:'<path d="M20 5v30M7 12.500l26 15M33 12.500l-26 15M16 8l4 4 4-4M16 32l4-4 4 4M8 18l5-2-1-5M32 22l-5 2 1 5M32 18l-5-2 1-5M8 22l5 2-1 5"/>',
  huette:'<path d="M5 20 20 7l15 13M10 16v18h20V16M17 34v-9h6v9M26 12V7h4v8"/>',
  schild:'<path d="M20 4v32M8 8h20l5 4-5 4H8zM32 20H14l-5 4 5 4h18zM14 36h12"/>'};
// Breite Kachel 5 x 6 Felder, jede zweite Reihe um ein halbes Feld versetzt. frei = Motiv darf in jede Richtung zeigen
function hgVoll(...l){const f=44,h=39,B=f*5,H=h*6,frei=['flieger','ticket','kompass','flocke','stern'],dr=[-12,8,14,-6,-15,10,4];let s='';
  for(let r=0;r<6;r++)for(let c=0;c<5;c++){const n=r*5+c,m=l[(c*2+r*3+(r>2?1:0))%l.length],w=frei.includes(m)?(n*67)%360:dr[n%7],y=r*h+h/2,x0=c*f+f/2+(r%2?f/2:0),g=(.78+(n*3%4)*.04).toFixed(2);
    for(const x of x0+f/2>B?[x0,x0-B]:[x0])s+=`<g transform="translate(${x} ${y}) rotate(${w}) scale(${g}) translate(-20 -20)">${HGZ[m]}</g>`;
    const px=(c*f+(r%2?f/2:0))%B,py=r*h+h/2;if(px>3)s+=n%2?`<circle cx="${px}" cy="${py+13}" r="1.300"/>`:`<path d="M${px} ${py-16}v4M${px-2} ${py-14}h4"/>`}
  return[B,s,H]}
const HGNEU=Object.fromEntries(Object.entries({
  reise:['World trip','koffer','flieger','palme','kamera','auto','globus','zelt','ticket','boot','pin','sonne'],
  gepaeck:['Packing','koffer','kamera','pass','brille','rucksack','ticket','kompass'],
  flug:['Above the clouds','flieger','wolke','flieger','ballon','wolke','sonne','ticket'],
  roadtrip:['Roadtrip','auto','schild','berg','kaktus','pin','tanne','sonne'],
  palmen:['Palm trees','palme','sonne','palme','welle','brille'],
  strand:['Beach','schirm','eis','stern','fisch','brille','boot','welle'],
  wald:['Forest','tanne','laub','tanne','huette','berg','laub','wolke'],
  camping:['Camping','zelt','feuer','tanne','mond','rucksack','kompass','berg'],
  staedte:['City trip','turm','kamera','pyramide','leucht','globus','zug','pin'],
  fahrt:['Rail and bike','zug','rad','boot','auto','ballon','schild'],
  winter:['Winter','flocke','tanne','huette','berg','flocke','mond']}).map(([k,[n,...l]])=>[k,[n,...hgVoll(...l)]]));
