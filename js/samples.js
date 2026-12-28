// Beispieldaten. Fotos: [Bild, Aufnahmezeit, Index des Ortes, Bildtext]. Alle Beispielfotos sind CC0, jede Quelle steht in img/QUELLEN.txt.
const PORTRAIT=new Set('fo4 mt4 ba1 bo3 sw3 st1 st2 st3 st4 ice1 ice5 usa4 usa6 bcn2 ita2 dol4 dol7 sgp3 nam4 bln4 tex1 tex1b tex2 ber5 ber3 kop2 ber6 sax3 boh2 kop3 lis3'.split(' '));
const SAMPLE_PEOPLE=[['p1','Lena','#b5475f'],['p2','Jonas','#2f6f8f'],['p3','Mama','#8a6a2f'],['p4','Emre','#4c7a52'],['p5','Sophie','#7a5596']];
const SAMPLE_CONTACTS=['Anna Vogel','Ben Krüger','Clara Neumann','David Yilmaz','Emre Aydın','Franziska Roth','Jonas Weber','Lena Hoffmann','Mama','Noah Schubert','Papa','Sophie Lang','Tim Becker'];
const SAMPLE_ALBUMS=[
{id:'s-dolomiten',title:'München – Dolomiten 2026',style:'magazin',cover:'dol1',people:['p1','p2'],
 places:[['München',48.137,11.575,'DEU'],['Meran',46.67,11.16,'ITA'],['Dolomiten',46.48,11.77,'ITA']],
 photos:[['dol7','2026-10-09T10:15',0,'Rad mit Blumen'],['dol6','2026-10-09T11:40',0,'Letzter Kaffee vor der Abfahrt'],['dol4','2026-10-10T16:20',1,'Windstill'],['dol2','2026-10-11T09:05',2,'Abends am Langkofel'],['dol1','2026-10-11T13:30',2,'Der erste Schnee auf den Gipfeln'],['dol3','2026-10-12T11:10',2,'Oben zog es zu']],
 stays:[{name:'Berghaus Lärche',link:'https://example.com/berghaus-laerche',note:'Zimmer 4 hat den Blick ins Tal. Frühstück bis 10 Uhr.',photos:['dol5']}]},
{id:'s-berlin',title:'Berlin 2026',style:'kino',cover:'bln1',people:['p4'],places:[['Berlin',52.52,13.405,'DEU']],
 photos:[['bln2','2026-05-14T09:10',0,'Hinfahrt'],['bln3','2026-05-14T18:30',0,'Einmal über die ganze Stadt'],['bln1','2026-05-15T11:30',0,'Prenzlauer Berg'],['bln4','2026-05-15T15:20',0,''],['bln5','2026-05-16T14:00',0,'Glas und Himmel']],stays:[]},
{id:'s-texel',title:'Texel 2025',style:'galerie',cover:'tex4',people:['p5'],places:[['Texel',53.06,4.8,'NLD']],
 photos:[['tex2','2025-09-12T18:10',0,'Durch die Dünen'],['tex3','2025-09-13T17:25',0,'Ankommen'],['tex1','2025-09-14T10:40',0,'Morgenrunde'],['tex4','2025-09-14T20:05',0,'Am Steg, bis es dunkel war']],stays:[]},
{id:'s-italien',title:'Rom – Mailand 2025',style:'buch',cover:'ita1',people:['p3'],places:[['Rom',41.89,12.49,'ITA'],['Mailand',45.48,9.19,'ITA']],
 photos:[['ita1','2025-04-11T17:40',0,'Kolosseum ohne Schlange'],['ita4','2025-04-12T10:20',0,'Im Forum Romanum'],['ita2','2025-04-12T15:10',0,'Espresso, stehend'],['ita3','2025-04-14T11:20',1,'Piazza Gae Aulenti']],stays:[]},
{id:'s-usa',title:'Südwesten der USA 2024',style:'magazin',cover:'usa5',people:['p1','p2','p5'],places:[['Yosemite',37.75,-119.59,'USA'],['Grand Canyon',36.1,-112.1,'USA'],['Page',36.91,-111.46,'USA'],['Monument Valley',36.98,-110.1,'USA'],['Colorado',37.3,-108.2,'USA']],
 photos:[['usa1','2024-10-02T17:30',0,'Tunnel View'],['usa2','2024-10-02T20:45',0,'Half Dome, letztes Licht'],['usa3','2024-10-05T18:50',1,'Grand Canyon'],['usa4','2024-10-06T12:00',2,'Im Antelope Canyon'],['usa5','2024-10-07T16:10',3,'Monument Valley'],['usa7','2024-10-08T09:30',4,''],['usa6','2024-10-08T11:15',4,'Kurz vor dem Schnee']],stays:[]},
{id:'s-barcelona',title:'Barcelona 2024',style:'ton',cover:'bcn1',people:['p4','p5'],places:[['Barcelona',41.39,2.16,'ESP']],
 photos:[['bcn1','2024-03-22T16:30',0,'Casa Milà von innen'],['bcn2','2024-03-23T10:15',0,'Blumen an der Ecke'],['bcn3','2024-03-23T14:00',0,''],['bcn4','2024-03-24T22:10',0,'Noch einen']],stays:[]},
{id:'s-asien',title:'Singapur – Cameron Highlands 2023',style:'kino',cover:'sgp1',people:['p2'],places:[['Singapur',1.29,103.85,'SGP'],['Cameron Highlands',4.47,101.38,'MYS']],
 photos:[['sgp3','2023-11-17T13:20',0,'Kopf im Nacken'],['sgp2','2023-11-17T17:00',0,'Gewürze nach Farbe sortiert'],['sgp1','2023-11-17T19:20',0,'Marina Bay'],['sgp6','2023-11-18T11:30',0,'Im Aquarium'],['sgp4','2023-11-20T09:10',1,'Tee, so weit man sieht']],stays:[{name:'Tea Garden Lodge',link:'https://example.com/tea-garden-lodge',note:'Abholung vom Busbahnhof klappt.',photos:['sgp5']}]},
{id:'s-island',title:'Island 2023',style:'magazin',cover:'ice1',people:['p4','p1'],places:[['Reykjavík',64.14,-21.9,'ISL'],['Skógar',63.53,-19.51,'ISL']],
 photos:[['ice3','2023-06-03T19:00',0,'Hallgrímskirkja'],['ice4','2023-06-04T21:30',0,''],['ice2','2023-06-06T10:30',1,'Altes Bad im Tal'],['ice1','2023-06-06T15:15',1,'Nass bis auf die Socken'],['ice5','2023-06-07T12:20',1,'Gegenwind'],['ice6','2023-06-07T23:50',1,'Mitternacht']],stays:[]},
{id:'s-namibia',title:'Namibia 2022',style:'galerie',cover:'nam1',people:['p3'],places:[['Sossusvlei',-24.73,15.29,'NAM']],
 photos:[['nam1','2022-08-12T08:30',0,'Nichts als Sand'],['nam3','2022-08-12T19:10',0,''],['nam4','2022-08-12T22:40',0,'Kein Licht weit und breit'],['nam2','2022-08-13T23:30',0,'Eine Stunde belichtet']],stays:[]}];
// Länder und Regionen ohne Album, damit der Fortschritt lebendig aussieht
const SAMPLE_TICKS={c:{MAR:1},r:{'DEU|Hamburg':1,'DEU|Niedersachsen':1,'DEU|Hessen':1,'DEU|Nordrhein-Westfalen':1,'DEU|Brandenburg':1,'DEU|Mecklenburg-Vorpommern':1,'DEU|Sachsen':1,'ESP|Andalusien':1,'FRA|Île-de-France':1,'FRA|Bretagne':1,'GBR|England':1,'GRC|Kreta':1,'AUT|Tirol':1,'POL|Niederschlesien':1}};
// Testrolle: 2025 in Berlin, 2026 in Potsdam (keine Route) und eine Woche Portugal (Route)
const SAMPLE_ROLL=[['ber2','2025-01-18T12:00',52.519,13.4],['ber4','2025-03-15T11:10',52.49,13.42],['ber1','2025-05-10T20:00',52.51,13.44],['ber5','2025-07-05T15:00',52.49,13.28],['ber3','2025-08-30T22:00',52.5,13.42],['kop2','2025-10-25T10:00',52.53,13.41],['ber6','2025-12-13T23:00',52.522,13.41],
['sax3','2026-01-10T13:00',52.4,13.04],['boh2','2026-03-07T12:00',52.41,13.03],['mal3','2026-05-02T17:30',52.4,13.06],['kop3','2026-06-27T14:00',52.396,13.058],['kru1','2026-08-22T19:00',52.4,13.07],
['lis1','2026-11-03T11:00',38.711,-9.13],['lis1b','2026-11-03T11:00:12',38.711,-9.13],['lis3','2026-11-03T15:20',38.697,-9.2],['lis2','2026-11-04T18:40',38.713,-9.14],['naz1','2026-11-05T13:00',39.6,-9.07],['naz1b','2026-11-05T13:00:08',39.6,-9.07],['naz1c','2026-11-05T13:00:15',39.6,-9.07],['por1','2026-11-07T17:00',41.14,-8.61],['lis4','2026-11-08T09:00',41.148,-8.61]];
