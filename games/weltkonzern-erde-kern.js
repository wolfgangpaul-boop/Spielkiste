// Weltkonzern, ab der Stadtgrenze: Regeln ohne Bild. Sechs Kreise, immer weiter hinaus: Umland, Land, Nachbarn, Kontinent, Erde, Mond.
// Jeder Kreis bringt eine neue Sache (siehe NEUES). Danach gründet man die nächste Firma, die alte zahlt für immer mit.
// Alles ist entspannt: Bestellungen warten, nichts läuft weg, nichts geht verloren.
(function(w){
'use strict';
const G=Math.PI/180;
// n Orte, je Ort L Ausbauten, p0 bis p1: Sekunden, bis sich ein Ausbau bezahlt macht (am Anfang und am Ende des Kreises)
const KREIS=[{n:6,L:15,s:5,z:10,p0:26,p1:5300},{n:7,L:25,s:5,z:10,p0:120,p1:39300},{n:8,L:40,s:5,z:15,p0:400,p1:168000},{n:8,L:60,s:6,z:20,p0:1300,p1:900000},{n:8,L:120,s:10,z:45,p0:1350,p1:3900000},{n:6,L:160,s:10,z:60,p0:1650,p1:13500000}];
const Q=1.28,MEHR=1.2,ZUS=1.5,ANTEIL=.02,STADT=450; // STADT: was die Heimatstadt je Sekunde abwirft
const wert1=(r,n)=>n*Math.pow(MEHR,Math.floor(n/KREIS[r].s)); // jede volle Stufe zahlt zusätzlich mehr
const soll=(r,x)=>{const K=KREIS[r];let a=0;for(let j=0;j<K.n;j++)a+=Math.pow(Q,j);return a*wert1(r,Math.round(K.L*x))*(1+ZUS*x)**2};
const F=[70];for(let r=1;r<KREIS.length;r++)F[r]=F[r-1]*soll(r-1,1)*ANTEIL;
const rund=x=>{if(x<100)return Math.round(x);const p=Math.pow(10,Math.floor(Math.log10(x))-1);return Math.round(x/p)*p};
const pay=(r,x)=>{const K=KREIS[r];return K.p0+(K.p1-K.p0)*Math.pow(x,1.35)};
// Waren der Firmen. Nach der letzten geht es wieder von vorn los, mit Nummer
const WAREN=['limo','eis','schoko','rad','spiel','uhr','klavier','rakete'];
const GEGNER=[{name:'Sprudel & Söhne',ort:[-98.5,29.4]},{name:'Blubber AG',ort:[104.1,30.7]},{name:'Fizz Brothers',ort:[115.9,-31.9]},{name:'Brause Real',ort:[-58.4,-34.6]}];
const KORKEN=36,REIHE=6;
const neuKreis=r=>({o:Array.from({length:KREIS[r].n},()=>({n:0,name:'',ort:null})),h:0,w:0});
const neu=heim=>auf({v:2,heim,ring:0,r:[neuKreis(0)],firma:0,ware:'limo',alt:[],ideen:0,zweig:[0,0,0],korken:[],kz:420,gegner:[],best:[],bz:6,fahrt:[],plan:null,ernte:0,gross:null,gz:240,bonus:0,t:0,geliefert:0,life:0,stars:{},da:{},zuletzt:0});
// Ältere Spielstände auf den heutigen Stand bringen: Erde und Mond haben feinere Stufen, Bauwerke und Rover sind neu
function auf(e){if(e.v<2){for(const[r,a,z]of[[4,1.25,1.5],[5,1.25,1.5]])if(e.r[r]){const k=e.r[r];k.o.forEach(o=>o.n=Math.round(o.n*a));k.h=Math.round(k.h*z);k.w=Math.round(k.w*z)}e.gross=null;e.v=2}
 for(const[k,x]of Object.entries({werk:{},bau:null,wahl:null,firmaBau:0,kisten:[],qz:14,fluege:[],rover:null,schiff:null,gueter:{},funde:[],schild:0,schilder:[],fuhren:0,gweg:[],sonne:null,xz:20,fest:0,stunde:0,fuenf:0,reihe:0}))if(e[k]===undefined)e[k]=x;return e}
const vorn=e=>e.r.length-1;
// ---------- Einnahmen ----------
const konzern=e=>1+e.alt.length*1.5;
const korkenMehr=e=>{let a=1+e.korken.length*.02;for(let i=0;i<KORKEN/REIHE;i++){let v=0;for(let j=0;j<REIHE;j++)if(e.korken.includes(i*REIHE+j))v++;if(v===REIHE)a+=.1}return a};
const mehr=e=>(1+.1*e.zweig[0])*korkenMehr(e)*konzern(e)*(1+.12*e.gegner.length)*(1+.1*steht(e,'rad')+.15*steht(e,'bahnhof'))*fundMehr(e)*(1+.03*fertigeGueter(e))*(1+.15*e.schilder.length);
const ortWert=(e,r,j,n=e.r[r].o[j].n)=>F[r]*Math.pow(Q,j)*wert1(r,n);
const kreisWert=(e,r)=>{const k=e.r[r];let a=0;k.o.forEach((o,j)=>{if(o.n)a+=ortWert(e,r,j)});const z=ZUS/KREIS[r].z;return a*(1+z*k.h)*(1+z*k.w)};
const einkommen=e=>{let a=STADT;for(let r=0;r<e.r.length;r++)a+=kreisWert(e,r);return a*mehr(e)}; // je Sekunde, ohne kurze Zugaben
const jetzt=e=>einkommen(e)*(e.ernte>0?2:1)*(e.bonus>0?1.5:1);
// ---------- Preise ----------
// spätere Firmen: je Kreis teurer, denn die alten zahlen mit
const TEUER=[[1,1,1,1,1,1],[180,67,33,20,7.7,3.3],[590,234,107,57,21.8,8.7]];
const teuer=(e,r)=>Math.pow(.98,e.zweig[2])*TEUER[Math.min(e.firma,2)][r]*Math.pow(1.75,Math.max(0,e.firma-2))*(1-.05*steht(e,'pyramide'))*(e.stunde>0?.75:1);
// Der erste Ort eines neuen Kreises ist fast geschenkt, damit es dort sofort losgeht
const kostenOrt=(e,r,j)=>{const n=e.r[r].o[j].n,L=KREIS[r].L;if(n>=L)return 0;const x=n/L;return rund((wert1(r,n+1)-wert1(r,n))*(n%KREIS[r].s===KREIS[r].s-1?.75:1)*F[r]*Math.pow(Q,j)*(1+ZUS*x*.8)**2*pay(r,x)*(1+j*.05)*teuer(e,r)*(r&&!j&&!n?.03:1))};
const kostenZus=(e,r,was)=>{const n=e.r[r][was];const Z=KREIS[r].z;if(n>=Z)return 0;const x=(n+.6)/Z,z=ZUS/Z;return rund(z/(1+z*n)*soll(r,x)*F[r]*pay(r,x)*.62*teuer(e,r))};
const stand=(e,r)=>{const k=e.r[r],K=KREIS[r];return{offen:k.o.filter(o=>o.n).length,summe:k.o.reduce((a,o)=>a+o.n,0),brauch:Math.ceil(K.n*K.L*.6),alles:K.n*K.L}};
const reif=e=>{const q=stand(e,vorn(e));return q.offen===KREIS[vorn(e)].n&&q.summe>=q.brauch}; // darf weiter hinaus
const anteil=e=>{const q=stand(e,vorn(e));return Math.min(1,q.summe/q.brauch)};
const kostenRaus=e=>rund(F[vorn(e)]*soll(vorn(e),.6)*(vorn(e)?90:45)*teuer(e,vorn(e)));
const zahl=(s,p)=>{if(!p||s.geld<p)return false;s.geld-=p;return true};
function ausbau(s,r,j,ev=()=>{}){const e=s.erde,o=e.r[r]&&e.r[r].o[j];if(!o||!zahl(s,kostenOrt(e,r,j)))return false;o.n++;const st=o.n%KREIS[r].s===0;if(st)e.ideen++;ev(o.n===1?'offen':st?'stufe':'ausbau',r,j);sterne(e,r);return true}
// Mehrere Ausbauten auf einen Tipp, wenn sie kaum etwas kosten: höchstens bis zur nächsten vollen Stufe
function paket(s,r,j){const e=s.erde,o=e.r[r].o[j],n0=o.n;let n=0,p=0;while(o.n<KREIS[r].L){const k=kostenOrt(e,r,j);if(n&&(p+k>s.geld*.3||o.n%KREIS[r].s===0))break;p+=k;n++;o.n++;if(!n0)break}o.n=n0;return{n,p}}
function zusatz(s,r,was,ev=()=>{}){const e=s.erde;if(!zahl(s,kostenZus(e,r,was)))return false;e.r[r][was]++;ev(was==='h'?'halle':'wagen',r);return true}
// Wie viele Ausbauten in den inneren Kreisen gerade auf einmal bezahlbar sind (höchstens 9)
function drinnen(s){const e=s.erde,A=[];for(let r=0;r<e.ring;r++){e.r[r].o.forEach((o,j)=>{const p=kostenOrt(e,r,j);if(p)A.push(p)});for(const z of['h','w']){const p=kostenZus(e,r,z);if(p)A.push(p)}}let g=s.geld,n=0;for(const p of A.sort((a,b)=>a-b)){if((g-=p)<0||n>8)break;n++}return n}
function raus(s,ev=()=>{}){const e=s.erde;if(vorn(e)>=KREIS.length-1||!reif(e)||!zahl(s,kostenRaus(e)))return false;e.r.push(neuKreis(vorn(e)+1));e.ring=vorn(e);e.best=[];e.fahrt=[];e.bz=8;ev('raus',e.ring);return true}
function sterne(e,r){const k=e.r[r],L=KREIS[r].L,m=Math.min(...k.o.map(o=>o.n)),n=m>=L?3:m>=L/2?2:m>=1?1:0,id='f'+e.firma+'k'+r;if(n>(e.stars[id]||0))e.stars[id]=n}
// ---------- Schwerpunkte: Rezepte, Spedition, Imperium ----------
const preisIdee=(e,z)=>e.zweig[z]+1;
function idee(s,z){const e=s.erde,p=preisIdee(e,z);if(e.ideen<p)return false;e.ideen-=p;e.zweig[z]++;return true}
// ab Stufe 3 und 6 kann ein Schwerpunkt etwas Neues
const kann={disponent:e=>e.zweig[1]>=3,lang:e=>e.zweig[0]>=3,erntehelfer:e=>e.zweig[0]>=6,doppelt:e=>e.zweig[1]>=6,nacht:e=>e.zweig[2]>=3,billig:e=>e.zweig[2]>=6};
// ---------- Was wann dazukommt ----------
const NEUES={ideen:e=>e.r.length>1&&(e.ideen>0||e.da.ideen),korken:e=>e.t>400,plan:e=>e.r.length>2,gross:e=>e.r.length>3,gegner:e=>e.r.length>4};
const hat=(e,k)=>!!NEUES[k](e);
// ---------- Bestellungen: ein Ort ruft, ein Tipp schickt den Wagen ----------
const lohn=e=>einkommen(e)*11*(1+.12*e.zweig[1])*(1+steht(e,'glas')/3);
// Was eine Bestellung gerade wert ist. Jede Ware hat ihre eigene Besonderheit
const TANK=45,TOUR=[0,1,1.4,1.8,2.2],LIED=[1,1.2,1.6];
const faktor=(e,b)=>e.ware==='eis'&&e.sonne===b.j?4:e.ware==='rakete'?1+3*Math.min(1,b.t/TANK):e.ware==='klavier'&&b.nr?(b.nr===e.reihe+1?LIED[b.nr-1]:1):e.ware==='schoko'&&e.fest>0?1.5:e.ware==='rad'?TOUR[Math.min(4,e.best.length)]:1;
function liefern(s,j,ev=()=>{},von){const e=s.erde,i=e.best.findIndex(b=>b.j===j);if(i<0)return false;const b=e.best[i],los=(b,m,t)=>{let q=m;if(!von&&e.fuhren>0){e.fuhren--;q*=3}e.best.splice(e.best.indexOf(b),1);e.fahrt.push({j:b.j,t,hin:true,m:q,von:von?1:0})};
 if(e.ware==='rad'){const m=faktor(e,b);[b,...e.best.filter(x=>x!==b)].slice(0,4).forEach((x,k)=>{los(x,m,-.3*k);ev('los',x.j,von)})}
 else{const m=faktor(e,b);if(e.ware==='eis'&&e.sonne===j){e.sonne=null;e.xz=30+Math.random()*25}
  if(b.nr){if(b.nr===e.reihe+1){e.reihe++;ev('ton',j,b.nr);if(b.nr===3)e.reihe=0}else{e.reihe=0;e.best.forEach(x=>x.nr=0)}}
  los(b,m,0);ev('los',j,von)}
 return true}
const FAHRZEIT=3.4;
function ernten(s,ev=()=>{}){const e=s.erde;if(!e.plan||e.plan.t>0)return false;e.plan.t=70;e.ernte=(kann.lang(e)?36:24)+12*steht(e,'rutsche');ev('ernte');return true}
// Großaufträge: zwei Möglichkeiten, beide sind gut. sofort: Sekunden Einnahmen jetzt; spaeter: Sekunden Einnahmen nach zeit;
// bonus: Sekunden mit halb mehr Einnahmen; fuhren: so viele eigene Lieferungen zahlen das Dreifache; birne: Glühbirnen; teile: Bauteile
// ab, bis: in welchen Kreisen es vorkommt; ware: nur bei dieser Firma. Die ersten acht behalten ihren Platz
const jetztS=(t,n)=>({t,sofort:n}),spaet=(t,n,z)=>({t,spaeter:n,zeit:z}),mehrS=(t,n)=>({t,bonus:n}),fuhr=(t,n)=>({t,fuhren:n}),birne=(t,n)=>({t,birne:n}),teil=(t,n)=>({t,teile:n});
const GROSS=[{id:'kanal',t:'Unser Schiff steckt im Kanal fest',a:jetztS('An alle verkaufen, die warten',70),b:spaet('Außen herum fahren',130,100)},
 {id:'fest',t:'Eine Königin heiratet',a:jetztS('Das Fest beliefern',80),b:mehrS('Hochzeit ausrichten',200)},
 {id:'hitze',ware:'limo',t:'Eine Hitzewelle rollt an',a:jetztS('Alles sofort verkaufen',75),b:mehrS('Eiswürfel nachlegen',180)},
 {id:'film',t:'Ein Filmteam will bei uns drehen',a:jetztS('Gage nehmen',70),b:spaet('Am Film beteiligen',150,120)},
 {id:'zug',t:'Ein Zirkus will mitfahren',a:jetztS('Fahrkarten verkaufen',65),b:mehrS('Elefant als Werbung',190)},
 {id:'wette',ware:'limo',t:'Ein Scheich wettet um ein Fass',a:jetztS('Fass verkaufen',80),b:spaet('Wette annehmen',140,90)},
 {id:'spiel',t:'Das große Endspiel steht an',a:jetztS('Im Stadion verkaufen',75),b:mehrS('Name auf dem Trikot',200)},
 {id:'bohr',ware:'limo',t:'Jemand bohrt nach Öl und findet Sprudel',a:jetztS('Quelle verpachten',70),b:spaet('Selbst abfüllen',140,110)},
 {id:'foto',t:'Der Bürgermeister will ein Foto mit dir',a:jetztS('Nur gegen einen Auftrag',75),b:mehrS('Für die Titelseite',200)},
 {id:'papagei',t:'Im Lager wohnt ein Papagei',a:fuhr('Er darf mitfahren',10),b:jetztS('An den Zoo ausleihen',75)},
 {id:'schnee',t:'Der Pass ist zugeschneit',a:fuhr('Schlitten nehmen',10),b:spaet('Auf den Schneepflug warten',150,110)},
 {id:'rekord',t:'Ein Dorf will ins Rekordbuch',a:jetztS('Das Dorf beliefern',80),b:birne('Selbst mitmachen',1)},
 {id:'erfinder',t:'Ein Erfinder klopft an',a:birne('In die Werkstatt lassen',1),b:jetztS('Patent weiterverkaufen',80)},
 {id:'container',t:'Ein Container ist falsch abgebogen',a:jetztS('Dort verkaufen, wo er steht',70),b:spaet('Zurückholen',145,100)},
 {id:'sitze',t:'Die Fahrer wünschen sich bessere Sitze',a:fuhr('Neue Sitze',11),b:mehrS('Sitze mit Massage',200)},
 {id:'truhe',t:'Unter der Halle liegt eine Truhe',a:jetztS('Aufmachen',85),b:spaet('Erst zum Museum bringen',150,120)},
 {id:'ballon',t:'Ein Ballonfahrer hat noch Platz auf der Hülle',a:mehrS('Unser Zeichen drauf',190),b:fuhr('Mitfliegen und ausliefern',9)},
 {id:'lauf',t:'Zehntausend Läufer kommen vorbei',a:jetztS('Stand an der Strecke',75),b:mehrS('Stand im Ziel',190)},
 {id:'koch',t:'Ein Sternekoch schreibt uns auf die Karte',a:mehrS('Karte drucken lassen',200),b:jetztS('Rechnung stellen',75)},
 {id:'radio',t:'Das Radio spielt unser Werbelied',a:mehrS('Gleich noch einmal',190),b:spaet('Schallplatte pressen',145,110)},
 {id:'geist',t:'In unserem Hotel spukt es',a:jetztS('Zimmer teurer machen',75),b:birne('Den Geist einstellen',1)},
 {id:'kuh',t:'Eine Kuh steht auf der Autobahn',a:jetztS('Im Stau verkaufen',75),b:mehrS('Kuh aufs Plakat',190)},
 {id:'zoll',t:'Der Zoll hat sich verzählt',a:jetztS('Beim Zählen helfen',70),b:spaet('Neu zählen lassen',145,110)},
 {id:'brief',t:'Ein Brief von 1911 kommt an',a:fuhr('Die Bestellung nachholen',10),b:jetztS('Den Brief versteigern',80)},
 {id:'lift',t:'Der Aufzug hält nur noch bei uns',a:jetztS('Kasse in den Aufzug',75),b:mehrS('So lassen',200)},
 {id:'oma',t:'Eine Oma kennt das bessere Rezept',a:birne('Oma einladen',1),b:mehrS('Oma ins Fernsehen',190)},
 {id:'verkehr',t:'Alle Ampeln stehen auf Grün',a:fuhr('Losfahren',11),b:jetztS('Alle Lager leeren',75)},
 {id:'muse',t:'Ein Museum stellt unseren ersten Stand aus',a:jetztS('Eintritt teilen',75),b:spaet('Den Stand verleihen',150,120)},
 {id:'wal',ab:4,t:'Ein Wal schwimmt unserem Schiff nach',a:jetztS('Fahrten zum Wal',80),b:mehrS('Wal aufs Etikett',210)},
 {id:'pol',ab:4,t:'Am Südpol sind die Regale leer',a:fuhr('Pinguine einstellen',12),b:jetztS('Flugzeug schicken',80)},
 {id:'gipfel',ab:4,t:'Auf dem höchsten Berg fehlt ein Kiosk',a:spaet('Kiosk hinauftragen',160,120),b:teil('Seilbahn mitbenutzen',4)},
 {id:'regen',ab:4,t:'In der Wüste regnet es',a:mehrS('Schirme mit unserem Namen',200),b:teil('Kräne sind frei',4)},
 {id:'insel',ab:4,t:'Eine Insel steht zum Verkauf',a:spaet('Kaufen und vermieten',160,130),b:jetztS('Den Makler spielen',80)},
 {id:'uno',ab:4,t:'Zwei Länder streiten, wer uns bekommt',a:jetztS('Beide beliefern',85),b:birne('Zusammen an einen Tisch',1)},
 {id:'asteroid',ab:5,t:'Ein Asteroid fliegt vorbei',a:mehrS('Werbung draufmalen',210),b:spaet('Einfangen',170,130)},
 {id:'beutel',ab:5,t:'Ein Astronaut hat kein Geld dabei',a:spaet('Anschreiben',150,110),b:jetztS('Autogramm nehmen',80)},
 {id:'funk',ab:5,t:'Jemand funkt zurück',a:jetztS('Preisliste schicken',85),b:birne('Nach dem Rezept fragen',1)},
 {id:'schweben',ab:5,t:'Die Kisten schweben davon',a:fuhr('Hinterherfahren',12),b:jetztS('Als Feuerwerk verkaufen',80)},
 {id:'gast',ab:5,t:'Die ersten Urlauber landen',a:jetztS('Zimmer in der Kuppel',80),b:mehrS('Postkarten drucken',210)},
 {id:'eis1',ware:'eis',t:'Ein Kreuzfahrtschiff will nur Vanille',a:jetztS('Vanille liefern',80),b:birne('Pistazie dazulegen',1)},
 {id:'eis2',ware:'eis',t:'Im Freibad ist die Truhe leer',a:fuhr('Alle Wagen hin',11),b:mehrS('Truhe gleich größer',200)},
 {id:'schoko1',ware:'schoko',t:'Ein Museum bestellt einen Dinosaurier',a:jetztS('Vollmilch',80),b:spaet('Zartbitter in Lebensgröße',155,110)},
 {id:'schoko2',ware:'schoko',t:'Der Osterhase hat sich verletzt',a:fuhr('Selbst austragen',12),b:mehrS('Gips mit unserem Namen',200)},
 {id:'rad1',ware:'rad',t:'Eine Stadt verschenkt ihre Autos',a:jetztS('Räder für alle',85),b:mehrS('Radwege taufen',200)},
 {id:'rad2',ware:'rad',t:'Ein Rennfahrer hat zwei linke Pedale',a:birne('In die Werkstatt',1),b:jetztS('Drei rechte verkaufen',75)},
 {id:'spiel1',ware:'spiel',t:'Ein Kreisel dreht sich seit drei Wochen',a:mehrS('Live übertragen',200),b:jetztS('Kreisel versteigern',80)},
 {id:'spiel2',ware:'spiel',t:'Ein Königskind möchte eine Eisenbahn',a:jetztS('Rund ums Schloss',85),b:spaet('Bis zum Meer',160,120)},
 {id:'uhr1',ware:'uhr',t:'Am Rathaus geht die Uhr rückwärts',a:jetztS('Reparieren',75),b:mehrS('So lassen und bewerben',200)},
 {id:'uhr2',ware:'uhr',t:'Ein Kuckuck weigert sich',a:birne('Mit ihm reden',1),b:fuhr('Einen Hahn einbauen',11)},
 {id:'klavier1',ware:'klavier',t:'Ein Klavier steckt im Treppenhaus',a:jetztS('Konzert im dritten Stock',80),b:spaet('Durchs Fenster',150,100)},
 {id:'klavier2',ware:'klavier',t:'Eine Katze spielt vierhändig',a:mehrS('Auf Tournee schicken',210),b:jetztS('Noten verkaufen',75)},
 {id:'rakete1',ware:'rakete',t:'Jemand hat den Startknopf gedrückt',a:jetztS('Plätze verkaufen',85),b:fuhr('Dann eben los',12)},
 {id:'rakete2',ware:'rakete',t:'Der Mond bestellt eine Klingel',a:birne('Ausprobieren',1),b:jetztS('Liefern',80)}];
const WARTE=[330,420];
const passt=(e,g)=>(g.ab||0)<=vorn(e)&&(!g.ware||g.ware===e.ware);
// Erst wenn alle passenden an der Reihe waren, darf sich etwas wiederholen
function ziehe(e){const da=GROSS.map((g,i)=>i).filter(i=>passt(e,GROSS[i]));let L=da.filter(i=>!e.gweg.includes(GROSS[i].id));if(!L.length){e.gweg=e.gweg.slice(-6);L=da.filter(i=>!e.gweg.includes(GROSS[i].id))}
 const neu=L.filter(i=>GROSS[i].ab===vorn(e)||GROSS[i].ware);if(neu.length&&Math.random()<.45)L=neu;const i=L[Math.floor(Math.random()*L.length)];e.gweg.push(GROSS[i].id);return i}
function waehle(s,x,ev=()=>{}){const e=s.erde,g=e.gross;if(!g||g.warte!=null)return false;const a=GROSS[g.i][x?'b':'a'],m=1+.5*steht(e,'turm');
 if(a.spaeter){g.warte=a.zeit;g.n=a.spaeter*m;ev('warten');return true}e.gross=null;
 if(a.sofort){const n=einkommen(e)*a.sofort*m;gib(s,n);ev('grossda',n)}else if(a.bonus){e.bonus=Math.max(e.bonus,0)+a.bonus*m;ev('bonus')}else if(a.fuhren){e.fuhren+=Math.round(a.fuhren*m);ev('bonus')}else if(a.birne){e.ideen+=a.birne;ev('birne')}else if(a.teile){if(e.bau)baue(s,a.teile,ev);else gib(s,einkommen(e)*80)}return true}
// ---------- Bauwerke auf der Erde: Städte schicken Teile, das Bauwerk wächst. Jedes bleibt für immer und kann etwas ----------
const BAUTEN=[{id:'glas',name:'Das größte Glas der Welt',kurz:'Das Glas',ort:[14,22],t:'Bestellungen zahlen ein Drittel mehr'},{id:'rutsche',name:'Die Eisrutsche',kurz:'Eisrutsche',ort:[-42,69],t:'Ernten wirken länger'},{id:'insel',name:'Die schwimmende Insel',kurz:'Insel',ort:[-36,16],t:'Bestellungen kommen schneller'},{id:'rad',name:'Das Riesenrad im Meer',kurz:'Riesenrad',ort:[-150,12],t:'10 % mehr Einnahmen'},
 {id:'turm',name:'Der Turm über den Wolken',kurz:'Turm',ort:[88,46],t:'Großaufträge bringen die Hälfte mehr'},{id:'pyramide',name:'Die Pyramide aus Kisten',kurz:'Pyramide',ort:[133,-18],t:'Alles kostet 5 % weniger'},{id:'hotel',name:'Das Hotel im Baum',kurz:'Baumhotel',ort:[-62,-4],t:'Eine Stunde länger Geld in der Pause'},{id:'bahnhof',name:'Der Weltraumbahnhof',kurz:'Weltraumbahnhof',ort:[92,66],t:'15 % mehr Einnahmen'}];
const bauMax=e=>e.firma?4:8; // so viele je Firma
const steht=(e,id)=>e.werk[id]||0;
const teileFuer=e=>Math.round([60,100,140,180,220,240,260,280][Math.min(7,e.firmaBau)]*(e.firma?.4:1));
const bauWahl=e=>{const m=Math.min(...BAUTEN.map(b=>steht(e,b.id))),L=BAUTEN.filter(b=>steht(e,b.id)===m&&m<3).map(b=>b.id),k=(e.firma*3+e.firmaBau*5)%Math.max(1,L.length);return L.length<2?L:[L[k],L[(k+1+(e.firmaBau%2))%L.length===k?(k+1)%L.length:(k+1+(e.firmaBau%2))%L.length]]};
function bauStart(e,id){if(e.bau||!BAUTEN.some(b=>b.id===id))return false;e.bau={id,n:0,soll:teileFuer(e)};e.wahl=null;e.qz=3;return true}
function baue(s,n,ev=()=>{}){const e=s.erde,b=e.bau;if(!b)return;const v=Math.floor(b.n/b.soll*5);b.n=Math.min(b.soll,b.n+n);const k=Math.floor(b.n/b.soll*5);ev('teil',b.id);
 if(k>v){const g=einkommen(e)*45;gib(s,g);ev('bauteil',b.id,g)}
 if(b.n>=b.soll){e.werk[b.id]=steht(e,b.id)+1;e.bau=null;e.firmaBau++;e.kisten=[];e.fluege=[];e.qz=25;ev('bauwerk',b.id)}}
function schick(s,j,ev=()=>{}){const e=s.erde,i=e.kisten.indexOf(j);if(i<0||!e.bau)return false;e.kisten.splice(i,1);e.fluege.push({j,t:0});ev('kistelos',j);return true}
// ---------- Das Luftschiff auf dem Kontinent: Jede Stadt hat eine Spezialität, andere wünschen sie sich ----------
// Erst abholen, dann hinbringen. Zwei Wünsche sind offen, beide passen auf einmal an Bord. Oft genug geliefert, gehört ein Gut für immer zum Sortiment
const GUETER=['Käse','Oliven','Tee','Fisch','Trauben','Tulpen','Honig','Brezeln','Kirschen','Pilze','Kaffee','Paprika','Nüsse','Wolle','Porzellan','Lavendel'],SCHIFFMAX=15;
const gutVon=(e,j)=>(e.firma%2)*8+j,gutSoll=(e,g)=>Math.round((16+(g%8)*17)*(e.firma?.4:1)),gutVoll=(e,g)=>(e.gueter[g]||0)>=1;
const fertigeGueter=e=>{let n=0;for(const g in e.gueter)if(e.gueter[g]>=1)n++;return n};
const kostenSchiff=e=>{const n=e.schiff?e.schiff.n:0;return n>=SCHIFFMAX||!e.schiff?0:rund(F[3]*soll(3,.03+n/SCHIFFMAX*.6)*(40+16*n)*teuer(e,3))};
function schiffBesser(s,ev=()=>{}){const e=s.erde;if(!zahl(s,kostenSchiff(e)))return false;e.schiff.n++;ev('schiffneu');return true}
function wunschNeu(e){const S=e.schiff,L=e.r[3].o.map((o,j)=>j).filter(j=>e.r[3].o[j].n),zu=L.filter(j=>!S.w.some(w=>w.von===j||w.nach===j)),A=zu.filter(j=>!gutVoll(e,gutVon(e,j))).slice(0,3),V=A.length?A:zu;if(!V.length)return false;const von=V[Math.floor(Math.random()*V.length)],N=zu.filter(j=>j!==von);if(!N.length)return false;S.w.push({von,nach:N[Math.floor(Math.random()*N.length)],an:false});return true}
// Was in Stadt j gerade zu holen oder abzugeben ist (Gut, an Bord oder nicht)
const gutHier=(e,j)=>{const w=e.schiff&&(e.schiff.w.find(w=>w.an&&w.nach===j)||e.schiff.w.find(w=>!w.an&&w.von===j));return w?{g:gutVon(e,w.von),an:w.an}:null};
// j: Stadt, in der etwas abzuholen oder abzugeben ist
const schiffZiel=(e,j)=>!!e.schiff&&!e.schiff.ziel&&e.schiff.w.some(w=>w.an?w.nach===j:w.von===j);
function fliegHin(s,j,ev=()=>{}){const e=s.erde,S=e.schiff;if(S&&S.ziel){if(S.ziel.j===j||!S.w.some(w=>w.an?w.nach===j:w.von===j))return false;S.dann=j;return true}if(!schiffZiel(e,j))return false;const b=e.r[3].o[j].ort,a=S.j<0?e.heim||b:e.r[3].o[S.j].ort;S.von=S.j;S.ziel={j};S.t=0;S.d=(1.6+Math.min(26,bogen(a,b))*.17)/(1+.05*S.n);ev('schiff',j);return true}
function gelandet(s,ev){const e=s.erde,S=e.schiff,j=S.ziel.j;S.j=j;S.ziel=null;
 const ab=S.w.filter(w=>w.an&&w.nach===j),zwei=S.w.filter(w=>w.an).length>1;for(const w of ab){S.w.splice(S.w.indexOf(w),1);const g=gutVon(e,w.von),n=einkommen(e)*(7+.25*Math.min(26,bogen(e.r[3].o[w.von].ort,e.r[3].o[j].ort)))*(1+.06*S.n)*(zwei?1.5:1);gib(s,n);ev('gutda',j,n,g);if(!gutVoll(e,g)){e.gueter[g]=Math.min(1,(e.gueter[g]||0)+1/gutSoll(e,g)+1e-9);if(gutVoll(e,g))ev('gutvoll',g,j)}S.wz=7}
 for(const w of S.w)if(!w.an&&w.von===j){w.an=true;ev('gutan',j,gutVon(e,j))}
 if(S.dann!=null){const d=S.dann;S.dann=null;fliegHin(s,d,ev)}}
// ---------- Der Rover auf dem Mond: zwei Stellen glitzern, man schickt ihn hin ----------
const STELLEN=[[-8,17],[8,21],[-46,-18],[52,-9],[14,-34],[-4,-19],[50,25],[-47,26],[-10,-46],[-22,14],[17,-14],[36,-42],[-20,-9],[2,41]];
const LAMPEN=10,FUNDE=18,FREIHE=6,ROVERMAX=20;
const fundMehr=e=>{let a=1+.03*e.funde.length;for(let i=0;i<FUNDE/FREIHE;i++)if([0,1,2,3,4,5].every(q=>e.funde.includes(i*FREIHE+q)))a+=.1;return a};
const kostenRover=e=>{const n=e.rover?e.rover.n:0;return n>=ROVERMAX||!e.rover?0:rund(F[5]*soll(5,.03+n/ROVERMAX*.6)*(60+22*n)*teuer(e,5))};
function roverBesser(s,ev=()=>{}){const e=s.erde;if(!zahl(s,kostenRover(e)))return false;e.rover.n++;ev('roverneu');return true}
const strecke=(a,b)=>bogen(a,b);
function stelle(e){const R=e.rover,L=STELLEN.filter(o=>!R.st.some(q=>q.ort[0]===o[0]&&q.ort[1]===o[1])&&(o[0]!==R.ort[0]||o[1]!==R.ort[1])),ort=L[Math.floor(Math.random()*L.length)];let art='k';
 if(R.lz<=0&&e.schild<LAMPEN&&!R.st.some(q=>q.art==='l')){art='l';R.lz=(400+e.schild*320)*(e.firma?.45:1)}else if(R.fz<=0&&e.funde.length<FUNDE&&!R.st.some(q=>q.art==='f')){art='f';R.fz=230+e.funde.length*125}R.st.push({ort,art})}
function fahrHin(s,i,ev=()=>{}){const e=s.erde,R=e.rover;if(!R||R.ziel||!R.st[i])return false;const q=R.st.splice(i,1)[0];R.von=R.ort;R.ziel=q;R.t=0;R.d=(3+strecke(R.ort,q.ort)*.13)/(1+.05*R.n);ev('rover');return true}
const kristall=(e,o)=>einkommen(e)*(8+.28*strecke(e.rover.ort,o))*(1+.08*e.rover.n);
function angekommen(s,ev){const e=s.erde,R=e.rover,q=R.ziel,n=R.lohn;R.ort=q.ort;R.ziel=null;R.wz=2;gib(s,n);
 if(q.art==='l'){e.schild++;ev('lampe',e.schild,q.ort);if(e.schild===LAMPEN){e.schilder.push(e.ware);ev('schild')}}
 else if(q.art==='f'){const L=[];for(let i=0;i<FUNDE;i++)if(!e.funde.includes(i))L.push(i);const k=L[Math.floor(Math.random()*Math.min(3,L.length))];e.funde.push(k);ev('fund',k,q.ort)}else ev('kristall',n,q.ort)}
// Konkurrenten auf der Erde: aufkaufen bringt für immer mehr
const kostenGegner=(e,i)=>rund(F[4]*soll(4,[.3,.5,.7,.9][i])*420*teuer(e,4)*(kann.billig(e)?.6:1));
const naechsterGegner=e=>hat(e,'gegner')&&e.gegner.length<GEGNER.length?e.gegner.length:-1;
function aufkauf(s,ev=()=>{}){const e=s.erde,i=naechsterGegner(e);if(i<0||!zahl(s,kostenGegner(e,i)))return false;e.gegner.push(i);ev('gegner',i);return true}
// Kronkorken: liegen ab und zu an einem Ort, 36 zum Sammeln
function korken(s,ev=()=>{}){const e=s.erde;if(!e.kork)return false;const F=[];for(let i=0;i<KORKEN;i++)if(!e.korken.includes(i))F.push(i);e.kork=null;e.kz=Math.min(1300,150+e.korken.length*55);if(!F.length)return false;
 // Reihe für Reihe, damit bald eine voll ist
 const n=F.slice(0,4),k=n[Math.floor(Math.random()*n.length)];e.korken.push(k);ev('korken',k);return k}
const gib=(s,n)=>{s.geld+=n;s.erde.life+=n};
function takt(s,dt,ev=()=>{}){const e=s.erde;e.t+=dt;gib(s,jetzt(e)*dt);const r=e.ring,k=e.r[r],zu=f=>Math.floor(Math.random()*f);
 if(e.ernte>0)e.ernte-=dt;if(e.bonus>0)e.bonus-=dt;
 const offen=k.o.map((o,j)=>j).filter(j=>k.o[j].n&&!e.best.some(b=>b.j===j)&&!e.fahrt.some(f=>f.j===j));
 const W=e.ware,fest=W==='schoko'&&e.fest>0,voll=W==='rad'?4:fest?6:3,wart=W==='rakete'?TANK:W==='rad'?22:7;
 if((e.bz-=dt)<=0){e.bz=fest?1.6:(9+Math.random()*8)/(1+.03*e.zweig[1]+.25*steht(e,'insel'));
  if(W==='klavier'&&offen.length>2){if(!e.best.length){e.bz=17;e.reihe=0;for(let q=1;q<4;q++){const j=offen.splice(zu(offen.length),1)[0];e.best.push({j,t:-q,nr:q});ev('bestellung',j)}}}
  else if(e.best.length<voll&&offen.length){const sonne=W==='eis'&&offen.includes(e.sonne)?e.sonne:null,j=sonne==null?offen[zu(offen.length)]:sonne;e.best.push({j,t:0});ev('bestellung',j)}}
 // Eigenheiten der Firmen: Sonne beim Eis, Feste bei Schokolade, volle Stunde bei Uhren
 if(e.fest>0)e.fest-=dt;if(e.stunde>0)e.stunde-=dt;
 if((W==='eis'&&e.sonne==null||W==='schoko'&&e.fest<=0||W==='uhr'&&e.stunde<=0)&&offen.length&&(e.xz-=dt)<=0){if(W==='eis'){e.sonne=offen[zu(offen.length)];e.xz=40;e.bz=Math.min(e.bz,2)}else if(W==='schoko'){e.fest=26;e.bz=.5;e.xz=200+Math.random()*60}else{e.stunde=45;e.xz=240}ev('besonders',W)}
 for(const b of e.best.slice()){b.t+=dt;if(kann.disponent(e)&&b.t>wart&&e.best.includes(b))liefern(s,b.j,ev,true)}
 for(const f of e.fahrt.slice()){f.t+=dt/FAHRZEIT;if(f.t>=1){if(f.hin){f.hin=false;f.t=0;const n=lohn(e)*(f.m||1)*(f.von?.6:kann.doppelt(e)?1.5:1);gib(s,n);e.geliefert++;ev('geliefert',f.j,n,!f.von,f.m||1);if(W==='spiel'&&!f.von&&++e.fuenf>=5){e.fuenf=0;geschenk(s,ev)}}else e.fahrt.splice(e.fahrt.indexOf(f),1)}}
 if(hat(e,'plan')){if(!e.plan)e.plan={t:12};if(e.plan.t>0&&(e.plan.t-=dt)<=0)ev('reif');if(kann.erntehelfer(e)&&e.plan.t<=-0&&(e.plan.w=(e.plan.w||0)+dt)>14){e.plan.w=0;ernten(s,ev)}}
 if(hat(e,'korken')&&!e.kork&&e.korken.length<KORKEN&&(e.kz-=dt)<=0){const L=k.o.map((o,j)=>j).filter(j=>k.o[j].n);if(L.length){e.kork={r,j:L[zu(L.length)]};ev('korkda')}}
 if(e.gross&&e.gross.warte!=null){if((e.gross.warte-=dt)<=0){const n=einkommen(e)*e.gross.n;e.gross=null;gib(s,n);ev('grossda',n)}}
 else if(hat(e,'gross')&&!e.gross&&(e.gz-=dt)<=0&&k.o[0].n){e.gz=WARTE[0]+Math.random()*(WARTE[1]-WARTE[0]);const L=k.o.map((o,j)=>j).filter(j=>k.o[j].n);e.gross={i:ziehe(e),j:L[zu(L.length)]};ev('gross')}
 // Kontinent: Luftschiff
 if(r===3&&k.o[1].n){const S=e.schiff||(e.schiff={n:0,j:-1,von:-1,ziel:null,t:0,d:1,w:[],wz:3});if(S.ziel){if((S.t+=dt/S.d)>=1)gelandet(s,ev)}else if(S.w.length<2&&(S.wz-=dt)<=0){S.wz=1.4;if(wunschNeu(e))ev('gutwunsch')}}
 // Erde: Bauteile. Erst wählt man, was gebaut wird, dann schicken die Städte ihre Kisten
 if(e.r.length>4&&k.o[0].n&&r===4||e.bau){if(!e.bau&&!e.wahl&&e.firmaBau<bauMax(e)&&r===4&&(e.qz-=dt)<=0){const L=bauWahl(e);if(L.length){e.wahl=L;ev('bauwahl')}else e.qz=1e9}
  if(e.bau&&r===4&&e.kisten.length<2&&(e.qz-=dt)<=0){e.qz=14+Math.random()*9;const L=k.o.map((o,j)=>j).filter(j=>k.o[j].n&&!e.kisten.includes(j)&&!e.best.some(b=>b.j===j));if(L.length){const j=L[zu(L.length)];e.kisten.push(j);ev('kiste',j)}}}
 for(const f of e.fluege.slice())if((f.t+=dt/FLUGZEIT)>=1){e.fluege.splice(e.fluege.indexOf(f),1);baue(s,1,ev)}
 // Mond: Rover
 if(e.r.length>5&&e.r[5].o[0].n){const R=e.rover||(e.rover={n:0,ort:[17,-14],ziel:null,t:0,d:1,st:[],lz:45,fz:90,wz:4});R.lz-=dt;R.fz-=dt;if(R.ziel){if(R.t===0)R.lohn=kristall(e,R.ziel.ort);if((R.t+=dt/R.d)>=1)angekommen(s,ev)}else if(R.st.length<2&&(R.wz-=dt)<=0){stelle(e);R.wz=1.2;ev('glitzer')}}}
const FLUGZEIT=3.6;
// Spielzeugfirma: jede fünfte eigene Lieferung ist ein Geschenk
function geschenk(s,ev){const e=s.erde,q=Math.floor(Math.random()*4);if(q===1){e.bonus=Math.max(0,e.bonus)+60;ev('geschenk','bonus')}else if(q===2&&e.plan&&e.plan.t>0){e.plan.t=0;ev('geschenk','reif');ev('reif')}else if(q===3){e.fuhren+=2;ev('geschenk','fuhren')}else{const n=einkommen(e)*45;gib(s,n);ev('geschenk','geld',n)}}
// ---------- In Abwesenheit ----------
const stunden=e=>[.35,.8,1.5,2,2,2][vorn(e)]*(1+.2*e.zweig[2])+steht(e,'hotel');
function weg(s,sek){const e=s.erde,t=Math.min(sek,stunden(e)*3600);if(sek<60)return 0;return einkommen(e)*t*(kann.nacht(e)?.75:.5)}
// ---------- Nächste Firma ----------
const fertig=e=>vorn(e)===KREIS.length-1&&reif(e);
const wahlWare=e=>{const i=e.alt.length+1;return[0,1,2].map(k=>WAREN[(i+k*2+(k&&i%2?1:0))%WAREN.length]).filter((x,i,L)=>x!==e.ware&&L.indexOf(x)===i)};
function gruenden(s,ware,heim){const e=s.erde;if(!fertig(e))return false;e.alt.push({ware:e.ware,heim:e.heim,orte:e.r.slice(0,5).flatMap(k=>k.o.map(o=>o.ort)).filter(Boolean)});e.firma++;e.ware=ware;e.heim=heim;e.r=[neuKreis(0)];e.ring=0;Object.assign(e,{best:[],fahrt:[],plan:null,ernte:0,gross:null,bonus:0,kork:null,bz:6,gegner:e.gegner,bau:null,wahl:null,firmaBau:0,kisten:[],fluege:[],qz:14,rover:null,schiff:null,schild:0,fuhren:0,sonne:null,xz:25,fest:0,stunde:0,fuenf:0,reihe:0});s.geld=20000*konzern(e);return true}
// ---------- Echte Orte rund um den Heimatort ----------
const bogen=(a,b)=>Math.acos(Math.min(1,Math.sin(a[1]*G)*Math.sin(b[1]*G)+Math.cos(a[1]*G)*Math.cos(b[1]*G)*Math.cos((a[0]-b[0])*G)))/G;
const FELD=[[.3,.6],[2.1,4.1],[6.6,11.5],[23,25]]; // halbe Breite und Höhe des Ausschnitts in Grad
const WELT=[['New York',-74,40.7],['Tokio',139.7,35.7],['São Paulo',-46.6,-23.5],['Dubai',55.3,25.2],['Sydney',151.2,-33.9],['Kapstadt',18.4,-33.9],['Singapur',103.8,1.3],['Mexiko-Stadt',-99.1,19.4],['London',-.1,51.5],['Lagos',3.4,6.5],['Vancouver',-123.1,49.3],['Mumbai',72.9,19.1]];
const MOND=[['Meer der Ruhe',32,8],['Honigmeer',32,-24],['Regenmeer',-24,36],['Traumsee',18,38],['Wolkenmeer',-18,-30],['Kopernikus',-34,6]];
function orte(e,r,liste,see=()=>false){const k=e.r[r],h=e.heim,K=KREIS[r];let W=[];
 if(r===5)W=MOND.slice();else if(r===4)W=WELT.filter(a=>bogen([a[1],a[2]],h)>17).slice(0,K.n);
 else{const R=FELD[r],cs=Math.cos(h[1]*G),dx=(a,b)=>{let d=a-b;d-=360*Math.round(d/360);return d*cs};
  const frei=(x,y,a,b,f)=>Math.abs(x-a)>R[0]*.62*f||Math.abs(y-b)>R[1]*.34*f,L=liste.map(a=>[a[0],a[1],a[2],a[3],dx(a[1],h[0]),a[2]-h[1]]).filter(a=>Math.abs(a[4])<R[0]&&Math.abs(a[5])<R[1]&&a[0]!==h[2]);
  for(let f=1;f>.55&&W.length<K.n;f*=.86){W=[];for(const a of L){if(W.length>=K.n)break;if(!frei(a[4],a[5],0,0,f*1.05)||W.some(b=>!frei(a[4],a[5],b[4],b[5],f)))continue;W.push(a)}}
  // in dünn besiedelten Gegenden: eigene Dörfer an freien Stellen
  const V=['Oberdorf','Seefeld','Neustadt','Waldheim','Bergen','Steinbach','Altdorf','Sonnental'];for(let q=0,m=0;W.length<K.n&&q<400;q++){const a=q*2.4,b=.35+.6*((q*7)%11)/11,x=Math.cos(a)*R[0]*b,y=Math.sin(a)*R[1]*b,f=q<250?.9:.6;if(!see(h[0]+x/cs,h[1]+y)&&frei(x,y,0,0,f)&&W.every(c=>frei(x,y,c[4],c[5],f)))W.push([V[m++%8],h[0]+x/cs,h[1]+y,20,x,y])}
  W.sort((a,b)=>Math.hypot(a[4],a[5])-Math.hypot(b[4],b[5]))}
 k.o.forEach((o,j)=>{const a=W[j%W.length];o.name=a[0];o.ort=[a[1],a[2]]})}
// Zeilen Name|Länge*100|Breite*100|Tausend Einwohner, die größten zuerst
const lies=t=>t.split('\n').map(z=>{const a=z.split('|');return[a[0],a[1]/100,a[2]/100,+a[3]]});
const naechster=(lo,la,liste)=>{let b=null,d=9;for(const a of liste){const e=bogen([lo,la],[a[1],a[2]])*(a[3]>90?1:1.3);if(e<d){d=e;b=a}}return b&&d<.6?b[0]:'Zuhause'};
// Große Zahlen kurz: 1,24 Mio.
const WORT=['','','Mio.','Mrd.','Bio.','Brd.','Trio.','Trd.','Quad.'];
const kurz=x=>{x=Math.floor(x);if(x<1e6)return x.toLocaleString('de-DE');const g=Math.min(WORT.length-1,Math.floor(Math.log10(x)/3+1e-9)),y=x/Math.pow(1000,g);return y.toLocaleString('de-DE',{maximumFractionDigits:y<10?2:y<100?1:0})+'\u00a0'+WORT[g]};
w.EK={GUETER,drinnen,gutHier,gutVon,gutVoll,schiffZiel,fliegHin,kostenSchiff,schiffBesser,HEIMMOND:[4,-2],TEUER,auf,TANK,faktor,steht,BAUTEN,bauStart,schick,FLUGZEIT,STELLEN,LAMPEN,FUNDE,fundMehr,fahrHin,kristall,kostenRover,roverBesser,passt,KREIS,F,WAREN,GEGNER,GROSS,KORKEN,REIHE,FELD,neu,neuKreis,vorn,konzern,korkenMehr,mehr,ortWert,einkommen,jetzt,paket,kostenOrt,kostenZus,kostenRaus,stand,reif,anteil,ausbau,zusatz,raus,preisIdee,idee,kann,hat,lohn,liefern,ernten,waehle,naechsterGegner,kostenGegner,aufkauf,korken,takt,weg,stunden,fertig,wahlWare,gruenden,orte,lies,naechster,bogen,kurz,FAHRZEIT};
})(typeof window==='undefined'?globalThis:window);
