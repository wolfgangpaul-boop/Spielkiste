// Hafen in 3D: Regeln und Wege ohne Bild und Ton. Läuft im Browser (ProbeCore) und in Node (Rechenspieler).
// Jede Fahrt wird neu gemalt. Im Meer liegt nur wenig, was eingesammelt ist, ist weg, Neues taucht woanders auf.
// Zwei Gleiche hintereinander zählen doppelt, ab drei zählt jedes davon dreifach (Kette). Der Laderaum ist knapp, dadurch kommt es auf den Weg an.
// Ein Kapitän fährt von allein, aber ohne Kette. An Küsten mit Dorf sucht er sich selbst wechselnde Ziele, sonst fährt er den zuletzt gemalten Weg.
// Dorf (KUESTEN[k].dorf): Aus dem Meer kommt nur, was dorthin gehört. Holz bringen Holzfäller aus dem Wald, Stein die Steinhauer aus dem Bruch.
// Jede Ware gibt es erst, wenn das passende Haus steht (TOR).
// Die Stadt wächst: Jedes Haus und jeder Ausbau gibt den nächsten Bauplatz frei.
// Es gibt mehrere Küsten mit eigenen Inseln, Waren und Strömungen. Jeder Hafen hat seine eigene Kasse. Den Weg zur nächsten
// Küste zeigt die Seekarte, deren Stücke die Handelsschiffe mitbringen. Fertige Häfen schicken Kisten mit Nachschub.
(function(root){
'use strict';
const W=1104,H=1860,KAI=1335;
// Hindernisse: Inseln als Ellipsen [x,y,rx,ry], Stege als Rechtecke [x0,x1,y0]
const INS=[[200,1020,200,84],[885,860,305,142],[885,1172,180,84],[885,607,122,56],[405,300,232,104]];
const STEG=[[170,262,1228],[502,572,1228],[830,922,1238]];
// Fahrrinne: Hier taucht nichts auf, damit man vom Hafen bis hinaus kommt, ohne Falsches mitzunehmen
let RINNE=[];const BREIT=66;
let STROM=[];// Strömungen: Mittellinie P in Fließrichtung, halbe Breite b
const TIEF=1284,RUMPF=15;// so nah kommen Boote an die Kaimauer, so viel Abstand brauchen sie von Land und Stegen
const ANKER=[122,1208],ANKR=[52,88];// hier liegt das Handelsschiff, links vom ersten Steg
const PLATZ=[[312,1272],[430,1266],[646,1262],[756,1254]];// Liegeplätze der vier Boote
const LICHT=[590,1340],NEBEL=[430,690,830,960,1700];// so weit reicht die Sicht je Leuchtturmstufe
const BOOTE=[{n:'Ruderboot',cap:4,v:105,weit:800,L:132},{n:'Segelkutter',cap:5,v:135,weit:1200,L:150},{n:'Fischkutter',cap:7,v:165,weit:1700,L:165},{n:'Dampfkutter',cap:9,v:195,weit:2400,L:185}];
// Bauplätze: Mitte und Unterkante
const PLOTS=[[212,1556],[436,1530],[676,1538],[890,1562],[280,1698],[463,1704],[682,1716],[838,1710]],REIHE=[2,4,1,7,3,5,6,0];// in dieser Folge werden sie frei
// Häuser und Preise kommen aus DORF, die Küste rechnet ihren Faktor dazu
const HAUS={},TURM={n:'Leuchtturm',c:[]};
const KAPITAEN=['Kapitän Hein','Kapitänin Jette','Kapitän Ole','Kapitänin Wiebke'].map(n=>({n,c:[0,0,0]}));
// Das Wahrzeichen der Küste steht auf einer Insel und wächst in fünf Stufen. Jede Stufe bringt Sterne
const WERKE=[null,{n:'Windmühle',ein:'eine Windmühle'},{n:'Kapelle',ein:'eine Kapelle'},{n:'Sternwarte',ein:'eine Sternwarte'},{n:'Eisschloss',ein:'ein Eisschloss'},{n:'Burg',ein:'die alte Burg'}],WERK={n:'',c:[]};
const WERKO=[null,[885,842],[905,890],[912,792],[932,900],[938,896]];// Mitte auf der großen Insel, spiegelverkehrt an manchen fernen Küsten
const MIETE=.3;
// Wo etwas auftaucht: [x0,y0,x1,y1]. Wie viel davon gleichzeitig da ist, je Leuchtturmstufe
// Mit jeder Leuchtturmstufe kommt genau eine Sorte dazu
const ORT={},MENGE={},ANFANG=[];
// ---------- Dorf: Häuser mit Berufen ----------
const DORF={
 FEST:{saege:4,stein:7},// Holzfäller wohnen am Wald, Steinhauer am Fels
 TOR:{barsch:'markt',thun:'raeu',hummer:'raeu',bernstein:'raeu',krabbe:'raeu',silber:'markt',perle:'werft'},// Sorte und das Haus, das sie braucht
 HAUS:{
  saege:{n:'Holzfällerhütte',ein:'eine Holzfällerhütte',c:[[25,0,0],[380,16,4],[9000,80,40],[60000,150,95],[190000,260,180]],v:[0,2,3,4,5.5,7.5],was:'Der Holzfäller holt Holz aus dem Wald.'},
  markt:{n:'Fischmarkt',ein:'einen Fischmarkt',c:[[40,2,0],[900,24,12],[12000,95,50],[75000,170,110],[240000,300,210]],v:[1,1.6,2.4,3.5,4.6,6],was:'Hier verkaufst du deinen Fisch teurer.'},
  stein:{n:'Steinbruch',ein:'einen Steinbruch',c:[[90,6,0],[700,26,8],[9500,85,40],[62000,160,90],[200000,270,170]],v:[0,1,2,3,4.2,6],was:'Hier wird Stein abgebaut.'},
  wohn:{n:'Wohnhaus',ein:'ein Wohnhaus',viele:1,c:[[170,9,3],[1000,30,16],[13000,95,50],[52000,150,100],[170000,250,190]],v:[0,2,4,7,12,20],was:'Hier ziehen Leute ein und zahlen Miete.'},
  lager:{n:'Lagerhaus',ein:'ein Lagerhaus',c:[[170,9,2],[1500,36,20],[16000,110,60],[80000,190,120],[250000,320,220]],v:[0,2,4,7,9,11],was:'Deine Boote können mehr laden.'},
  werft:{n:'Werft',ein:'eine Werft',c:[[220,8,2],[3200,50,32],[24000,140,80]],v:[0,1,2,3],was:'Baut dir ein neues Boot.'},
  raeu:{n:'Räucherei',ein:'eine Räucherei',c:[[550,18,10],[4200,52,38],[20000,125,70],[90000,200,130],[280000,330,230]],v:[1,2,3,5,6.5,8.5],was:'Damit fängst du auch Thunfisch. Geräuchert bringt er viele Taler.'}},
 TURM:[[70,4,0],[520,16,6],[4200,48,32],[22000,130,75]],KAP:[[0,0,0],[160,0,0],[3000,0,0],[11000,0,0]],
 WERK:[[26000,110,70],[60000,150,100],[105000,200,140],[160000,250,180],[230000,310,230]],
 FADEN:['saege1','markt1','t1','stein1','werft1','k2','lager1','saege2','t2','raeu1','stein2','markt2','wohn2','t3','lager2','werft2','k3','raeu2','saege3','stein3','t4','markt3','werft3','k4','raeu3','lager3','wohn3','w1','markt4','saege4','w2','stein4','lager4','raeu4','w3','wohn4','markt5','saege5','w4','raeu5','stein5','lager5','wohn5','w5']};
// Arbeitsplätze: Bäume im Wald links vorn, Stellen am Fels rechts vorn. Zeiten in Sekunden, tempo = Schritte je Sekunde
const BAUM=[[214,1640],[176,1672],[132,1650],[212,1700],[150,1712],[190,1746],[122,1760],[232,1774],[168,1794],[96,1700]],FELS=[[932,1660],[940,1710],[908,1750],[972,1690],[960,1754]];
const ARBEIT={saege:{k:'holz',O:BAUM,zeit:3.6,ab:1.6,wuchs:20},stein:{k:'stein',O:FELS,zeit:4,ab:1.6,wuchs:0}},BROCKEN=5,TEMPO=52,JE_MIN=5.4;// so oft liefert einer in der Minute
// ---------- Küsten ----------
const kopie=o=>JSON.parse(JSON.stringify(o)),STUECKE=5;// so viele Kartenstücke zeigen den Weg zur nächsten Küste
const KUESTEN=[null,
 {n:'Fischerhafen',f:1,z:3.4,m:1,edel:'thun',raeu:{n:'Räucherei',ein:'eine Räucherei',was:'Damit fängst du auch Thunfisch. Geräuchert bringt er viele Taler.'},INS:kopie(INS),ORT:{hering:[290,830,800,1210],barsch:[520,790,800,1120],thun:[430,440,740,680],perle:[110,430,330,680],truhe:[560,150,960,480]},
  MENGE:{hering:[4,4,4,4,4],barsch:[0,3,3,3,4],thun:[0,0,3,3,4],perle:[0,0,0,3,3],truhe:[0,0,0,0,1]},ANFANG:[['hering',405,1160],['hering',505,1115],['hering',605,1080],['hering',560,985]],STROM:[],RINNE:[[430,1240],[480,1110],[490,990],[505,860],[560,720],[505,860],[430,960],[380,820],[310,700]]},
 {n:'Klippenhafen',f:2.4,z:5.6,m:1.5,edel:'hummer',raeu:{n:'Hummerküche',ein:'eine Hummerküche',was:'Damit fängst du auch Hummer. Gekocht bringen sie viele Taler.'},RINNE:[[430,1240],[480,1090],[490,930],[400,800],[340,720],[400,800],[490,930],[600,800],[660,700]],INS:[[212,892,186,96],[905,898,178,84],[885,1172,180,84],[775,640,112,52],[330,400,216,98]],
  STROM:[{b:62,P:[[1160,1030],[960,1034],[800,1022],[660,984],[540,1002],[420,1052],[270,1092],[-60,1090]]},{b:62,P:[[470,900],[500,800],[560,690],[600,560],[625,420],[640,200],[640,40]]}],
  ORT:{hering:[250,1000,790,1215],barsch:[540,820,740,1080],hummer:[130,530,450,800],perle:[650,440,985,800],truhe:[560,150,1040,560]},
  MENGE:{hering:[4,4,4,4,4],barsch:[0,3,3,3,4],hummer:[0,0,3,3,4],perle:[0,0,0,3,3],truhe:[0,0,0,0,1]},
  ANFANG:[['hering',405,1165],['hering',500,1150],['hering',600,1140],['hering',690,1120]]},
 // Nebelbänke: P = Mitte und Ausdehnung, B = Leuchtboje am Rand, ab = Leuchtturmstufe, ab der die Boje schwimmt. Heringe liegen immer frei
 {n:'Nebelinsel',f:6,z:5.2,m:2,edel:'bernstein',raeu:{n:'Schleiferei',ein:'eine Schleiferei',was:'Damit findest du auch Bernstein. Geschliffen bringt er viele Taler.'},RINNE:[[430,1240],[470,1120],[430,970],[400,860],[440,700],[520,560]],INS:[[186,975,164,80],[912,800,176,88],[885,1172,180,84],[290,622,120,54],[770,318,232,100]],STROM:[],
  NEBEL:[{P:[585,775,122,76],B:[560,892],ab:1},{P:[165,790,128,66],B:[345,868],ab:2},{P:[840,565,165,84],B:[655,618],ab:3},{P:[330,360,165,112],B:[425,508],ab:4}],
  ORT:{hering:[290,1000,800,1215],barsch:[490,700,690,830],bernstein:[60,735,275,850],perle:[700,500,985,640],truhe:[200,280,470,440]},
  MENGE:{hering:[4,4,4,4,4],barsch:[0,3,3,3,4],bernstein:[0,0,3,3,3],perle:[0,0,0,3,3],truhe:[0,0,0,0,1]},
  ANFANG:[['hering',405,1165],['hering',505,1120],['hering',605,1085],['hering',560,990]]},
 // Zugefrorene See: Nördlich von EIS.y liegt Eis bis auf die Löcher (Mitte und Ausdehnung). Boote brechen sich durch
 {n:'Winterhafen',f:11,z:5.1,m:2.4,edel:'krabbe',raeu:{n:'Krabbenküche',ein:'eine Krabbenküche',was:'Damit fängst du auch Königskrabben. Gekocht bringen sie viele Taler.'},RINNE:[[430,1240],[470,1130],[600,1000],[740,850],[850,730],[740,850],[600,1000],[470,1130],[410,1010],[340,890]],INS:[[130,985,124,66],[945,905,150,86],[885,1172,180,84],[545,585,112,50],[760,315,232,100]],STROM:[],
  EIS:{y:1000,L:[[560,790,122,76],[245,775,130,78],[915,640,126,74],[330,420,135,82]]},
  ORT:{hering:[290,1040,800,1215],barsch:[490,745,630,835],krabbe:[165,730,325,820],perle:[835,600,990,680],truhe:[250,375,410,465]},
  MENGE:{hering:[4,4,4,4,4],barsch:[0,3,3,3,3],krabbe:[0,0,3,3,3],perle:[0,0,0,3,3],truhe:[0,0,0,0,1]},
  ANFANG:[['hering',405,1165],['hering',505,1120],['hering',605,1085],['hering',560,1190]]},
 // Gewitter ziehen auf zwei Bahnen W über die Wracks WR (Nummern der Inseln) und spülen dort Silber hoch
 {n:'Sturmküste',f:13,z:3.9,m:2.8,edel:'silber',raeu:{n:'Silberschmiede',ein:'eine Silberschmiede',was:'Hier werden aus Silber Kannen und Leuchter. Die verkaufst du teurer.'},RINNE:[[430,1240],[480,1110],[470,980],[470,850],[540,740],[470,850],[430,1020],[280,960],[120,860],[130,720]],INS:[[285,830,104,46],[955,900,150,88],[885,1172,180,84],[655,590,112,50],[330,330,226,98]],STROM:[],
  STURM:{WR:[0,3],W:[[[-170,930],[60,880],[290,800],[480,690],[660,580],[900,500],[1290,470]],[[1290,640],[960,600],[660,560],[460,680],[280,800],[60,820],[-170,800]]]},
  ORT:{hering:[290,1010,800,1215],barsch:[500,830,720,980],silber:[180,800,780,700],perle:[60,560,230,720],truhe:[600,300,900,450]},
  MENGE:{hering:[4,4,4,4,4],barsch:[0,3,3,3,4],silber:[0,3,4,5,6],perle:[0,0,0,3,3],truhe:[0,0,0,0,1]},
  ANFANG:[['hering',405,1165],['hering',505,1120],['hering',605,1085],['hering',560,1190]]}];
// ---------- Große Fahrt: Hinter der fünften Küste geht es immer weiter. Jede ferne Küste nimmt Land und Wasser einer bekannten,
// oft spiegelverkehrt, mit eigenem Licht (tag, abend, nacht, morgen). q = Faktor auf Preise und Erlöse zugleich
const NAH=5,FERNE=300,FN=['Möwensund','Abendbucht','Mondhafen','Perlenküste','Robbeninsel','Muschelstrand','Weißenfels','Sternensund','Bernsteinbucht','Windhafen','Rosenklippe','Krabbeninsel','Silberbucht','Lachmöwensand','Eulenfels','Sonnenhafen','Walbucht','Heidesand','Lichterinsel','Tannensund'];
const sx=x=>W-x,SP={INS:v=>v.map((p,i)=>i===2?p:[sx(p[0]),...p.slice(1)]),ORT:v=>Object.fromEntries(Object.entries(v).map(([k,[a,b,c,d]])=>[k,[sx(c),b,sx(a),d]])),RINNE:v=>v.map((p,i)=>i?[sx(p[0]),p[1]]:p),
 NEBEL:v=>v.map(b=>Object.assign({},b,{P:[sx(b.P[0]),...b.P.slice(1)],B:[sx(b.B[0]),b.B[1]]})),EIS:v=>({y:v.y,L:v.L.map(p=>[sx(p[0]),...p.slice(1)])}),STURM:v=>({WR:v.WR,W:v.W.map(P=>P.map(p=>[sx(p[0]),p[1]]))}),
 STROM:v=>v.length?[{b:58,P:[[-60,1040],[144,1040],[304,1026],[444,1000],[564,1010],[684,1034],[834,1040],[1160,1050]]},{b:v[1].b,P:v[1].P.map(p=>[sx(p[0]),p[1]])}]:v};
const spiegel=K=>{const o=Object.assign({},K,{sp:1});for(const k in SP)if(K[k])o[k]=SP[k](K[k]);return o};
{const G=KUESTEN.map(K=>K&&spiegel(K)),ART=[2,1,4,3,5,1,3,2,5,4],LI=['tag','abend','nacht','morgen'];for(let k=NAH+1;k<=FERNE;k++){const n=k-NAH-1,a=ART[n%10],sp=n%10<5?1:Math.floor(n/10)%2,B=sp?G[a]:KUESTEN[a],q=Math.pow(1.35,n+1);KUESTEN.push(Object.assign({},B,{n:FN[n%20]+(n<20?'':' '+(Math.floor(n/20)+1)),art:a,licht:LI[(n+1)%4],q,z:4.8,f:B.f*q*[0,2.6,1.7,1.25,1.05,1][a]*(1.6+.12*(n+1)),m:B.m*[0,2,1.6,1.4,1.2,1.1][a]}))}}
let SPIEGEL=false,KU=1,NR=1,Q=1,BANK=[];// BANK: Nebelbänke der Küste. an = Sekunden, die ihre Boje noch leuchtet, vor = der gerade gemalte Weg zündet sie an
const setz=(o,n)=>{for(const k in o)delete o[k];Object.assign(o,kopie(n))},rund=v=>v>=1000?Math.round(v/100)*100:v>=200?Math.round(v/10)*10:Math.round(v);
// f = Faktor für Taler, m = Faktor für Holz und Stein: Beides wächst mit der Küste, die Leute arbeiten überall gleich schnell
// z streckt die späten Stufen: Ausbau 4 und 5 und das Wahrzeichen
function kueste(k){const K=KUESTEN[k],D=DORF,p=c=>c.map((v,j)=>rund(v*(j?K.m:K.f))),sp=c=>c.map((v,j)=>rund(v*(j?K.m*(1+(K.z-1)*.4):K.f*K.z)));KU=K.art||k;NR=k;Q=K.q||1;setz(HAUS,D.HAUS);Object.assign(HAUS.raeu,K.raeu);for(const h in HAUS)HAUS[h].c=HAUS[h].c.map((c,l)=>l>2?sp(c):p(c));TURM.c=D.TURM.map(p);WERK.c=D.WERK.map(sp);Object.assign(WERK,WERKE[KU]);WERK.o=K.sp?[sx(WERKO[KU][0]),WERKO[KU][1]]:WERKO[KU];api.LICHTART=K.licht||'tag';SPIEGEL=api.SPIEGEL=!!K.sp;KAPITAEN.forEach((q,i)=>q.c=p(D.KAP[i]));
 INS.splice(0,9,...kopie(K.INS));ANFANG.splice(0,99,...kopie(K.ANFANG));setz(ORT,K.ORT);setz(MENGE,K.MENGE);STROM=api.STROM=K.STROM;RINNE=teile(K.RINNE,20);BANK=api.BANK=(K.NEBEL||[]).map(b=>({P:b.P,B:b.B,ab:b.ab,an:0,vor:0}));GR=null;eisfeld(K.EIS);STURM=api.STURM=K.STURM||null}
const WARE={thun:'Thunfisch',hummer:'Hummer',bernstein:'Bernstein',krabbe:'Königskrabbe',silber:'Silber'};
const dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
// Strömung an einer Stelle: Richtung und Stärke (0 bis 1), am Rand sanft auslaufend
function strom(x,y){let o=null;for(const q of STROM)for(let i=1;i<q.P.length;i++){const[a,b]=q.P[i-1],[c,d]=q.P[i],l=dist(a,b,c,d),t=Math.max(0,Math.min(1,((x-a)*(c-a)+(y-b)*(d-b))/l/l)),e=dist(x,y,a+(c-a)*t,b+(d-b)*t);if(e<q.b){const k=Math.min(1,(1-e/q.b)*2);if(!o||k>o[2])o=[(c-a)/l,(d-b)/l,k]}}return o}
const DRIFT=62,abtrieb=(x,y)=>{const q=strom(x,y);return q?[x+q[0]*q[2]*DRIFT,y+q[1]*q[2]*DRIFT]:[x,y]};
// ---------- Eis: Schollen auf einem unregelmäßigen Raster. auf = Sekunden, die eine gebrochene Scholle noch offen bleibt, vor = der gerade gemalte Weg führt darüber ----------
const EW=58,EX=-560,EY=-40,EN=39,EISZEIT=75,EISMUEHE=1.6;let EIS=null,STURM=null;
const wuerfel=(i,j)=>{const v=Math.sin(i*127.1+j*311.7)*43758.5453;return v-Math.floor(v)};
function eisfeld(q){EIS=api.EIS=null;if(!q)return;const M=Math.ceil((q.y+60-EY)/EW),P=[];for(let j=0;j<M;j++)for(let i=0;i<EN;i++){const x=EX+(i+.5+(wuerfel(i,j)-.5)*.72)*EW,y=EY+(j+.5+(wuerfel(j+40,i+9)-.5)*.72)*EW,offen=y>q.y+24*Math.sin(x*.011)||q.L.some(([a,b,c,d])=>((x-a)/c)**2+((y-b)/d)**2<1);P.push({x,y,eis:!offen,auf:0,vor:0})}EIS=api.EIS={P,M,N:EN,W:EW}}
// Scholle an einer Stelle, null auf offenem Wasser
function scholle(x,y){if(!EIS)return null;const a=Math.floor((x-EX)/EW),b=Math.floor((y-EY)/EW);let m=1e9,o=null;for(let j=Math.max(0,b-1);j<=Math.min(EIS.M-1,b+1);j++)for(let i=Math.max(0,a-1);i<=Math.min(EN-1,a+1);i++){const p=EIS.P[j*EN+i],d=dist(x,y,p.x,p.y);if(d<m){m=d;o=p}}return o&&o.eis?o:null}
const zu=(x,y)=>{const p=scholle(x,y);return!!p&&p.auf<=0};
// Eis macht den Weg mühsam: Er zählt dort länger, und das Boot fährt halb so schnell
const muehe=P=>{const l=laenge(P);if(!EIS)return l;let e=l;const F=teile(P,14);for(let i=1;i<F.length;i++)if(zu(...F[i]))e+=dist(...F[i-1],...F[i])*(EISMUEHE-1);return e};
function brich(w,x,y,r){let n=0;for(const p of EIS.P)if(p.eis&&dist(x,y,p.x,p.y)<r){if(p.auf<=0)n++;p.auf=EISZEIT}if(n)w.ev.push({e:'bricht',x,y,n})}
// ---------- Gewitter: w.sturm zieht über das Meer. Boote darin sind langsam und verlieren, was zuletzt an Bord kam. Hinter ihm treibt Silber aus den Wracks ----------
const STURMR=125,STURMV=36;
const sturmOrt=(q,t)=>{const l=Math.max(0,Math.min(q.P.length-1.001,(q.l+(t||0)*STURMV)/10)),i=Math.floor(l),a=q.P[i],b=q.P[i+1];return[a[0]+(b[0]-a[0])*(l-i),a[1]+(b[1]-a[1])*(l-i)]};
const imSturm=(w,x,y,r)=>!!w.sturm&&dist(x,y,w.sturm.x,w.sturm.y)<(r||STURMR*.85);
const droht=(w,x,y)=>!!w.sturm&&[0,4,8,12].some(t=>dist(x,y,...sturmOrt(w.sturm,t))<STURMR+30);
function silber(s,w,i,n){const[a,b,c,d]=INS[i];n=Math.min(n,menge(s,'silber')-w.dinge.filter(d=>d.da&&d.k==='silber').length);for(let v=0;v<90&&n>0;v++){const u=w.rnd()*6.283,x=a+Math.cos(u)*(c+45+w.rnd()*75),y=b+Math.sin(u)*(d+45+w.rnd()*70);if(x<80||x>985||!frei(x,y)||versteckt(x,y)||inRinne(x,y)||!licht(s,x,y,40)||w.dinge.some(o=>o.da&&dist(x,y,o.x,o.y)<(o.k==='silber'?64:96)))continue;w.dinge.push({k:'silber',x,y,da:1,neu:w.z});n--}}
function gewitter(s,w,dt){if(!STURM||!menge(s,'silber'))return;let q=w.sturm;
 if(!q){if((w.flaute=(w.flaute==null?5:w.flaute)-dt)>0)return;w.nr=(w.nr||0)+1;q=w.sturm={P:teile(glatt(teile(STURM.W[w.nr%2],20),8),10),l:0,zu:{}};w.ev.push({e:'sturm'})}
 q.l+=STURMV*dt;[q.x,q.y]=sturmOrt(q);
 for(const i of STURM.WR){const e=dist(q.x,q.y,INS[i][0],INS[i][1]);if(!q.zu[i]&&e<70)q.zu[i]=1;else if(q.zu[i]===1&&e>STURMR+10){q.zu[i]=2;silber(s,w,i,s.turm>2?4:3);w.ev.push({e:'silber',x:INS[i][0],y:INS[i][1]})}}
 for(const b of w.boote){if(b.st!=='faehrt'||!imSturm(w,b.x,b.y)){b.nass=0;continue}b.nass=(b.nass||0)+dt;const j=b.fr.length-1;if(!b.auto&&b.nass>1.2&&b.weg!==w.nr&&j>=0&&!LEICHT(b.fr[j])){b.weg=w.nr;const k=b.fr.pop(),[x,y]=schieb(b.x-Math.cos(b.a)*80,b.y-Math.sin(b.a)*80,s);w.dinge.push({k,x,y,da:1,neu:w.z});w.ev.push({e:'verloren',k,i:b.i,x:b.x,y:b.y})}}
 if(q.l>=(q.P.length-2)*10){w.sturm=null;w.flaute=16+w.rnd()*10}}
const LEICHT=k=>k==='gold'||k==='kiste'||k==='muenze'||k==='flasche'||!!SELTEN[k];// belegt keinen Platz im Laderaum
const sicht=s=>s.nebel==null?NEBEL[s.turm]:s.nebel;
const licht=(s,x,y,r)=>dist(x,y,LICHT[0],LICHT[1])<sicht(s)-(r||0);
// Unter einer Nebelbank sieht und fängt man nichts, bis ein Boot an ihrer Leuchtboje vorbeifährt. Dann bleibt sie BRENNT Sekunden offen
const BRENNT=50,BOJE=58,zuBank=(x,y)=>BANK.findIndex(({P:[a,b,c,d]})=>{const u=(x-a)/c,v=(y-b)/d;return u*u+v*v<1.12});
const bojeDa=(s,b)=>s.turm>=b.ab&&licht(s,...b.B,30);
const hell=(s,x,y,r,echt)=>{if(!licht(s,x,y,r))return false;const k=zuBank(x,y);return k<0||BANK[k].an>0||!echt&&!!BANK[k].vor};
// ---------- Wasser und Wege ----------
function frei(x,y){if(x<34||x>W-34||y<70||y>TIEF)return false;
 for(const[a,b,c,d]of INS){const u=(x-a)/(c+RUMPF),v=(y-b)/(d+RUMPF);if(u*u+v*v<1)return false}
 {const u=(x-ANKER[0])/ANKR[0],v=(y-ANKER[1])/ANKR[1];if(u*u+v*v<1)return false}
 for(const[a,b,c]of STEG)if(x>a-RUMPF&&x<b+RUMPF&&y>c-RUMPF)return false;return true}
// Punkt ins nächste freie Wasser schieben, bei s auch aus dem Nebel
function schieb(x,y,s){for(let i=0;i<5;i++){
  if(s){const R=sicht(s)-30,d=dist(x,y,...LICHT);if(d>R){x=LICHT[0]+(x-LICHT[0])*R/d;y=LICHT[1]+(y-LICHT[1])*R/d}}
  x=Math.max(36,Math.min(W-36,x));y=Math.max(72,Math.min(TIEF-1,y));
  for(const[a,b,c0,d0]of[...INS,[...ANKER,ANKR[0]-RUMPF,ANKR[1]-RUMPF]]){const c=c0+RUMPF,d=d0+RUMPF;let u=(x-a)/c,v=(y-b)/d,q=Math.hypot(u,v);if(q<1.02){if(q<.01){u=0;v=1;q=1}x=a+u/q*1.04*c;y=b+v/q*1.04*d}}
  for(const[a0,b0,c0]of STEG){const a=a0-RUMPF,b=b0+RUMPF,c=c0-RUMPF;if(x>a-2&&x<b+2&&y>c-2){const l=x-a,r=b-x,o=y-c;if(o<Math.min(l,r))y=c-4;else x=l<r?a-4:b+4}}
  if(frei(x,y))break}return[x,y]}
function klar(a,b){const n=Math.ceil(dist(...a,...b)/10);for(let i=1;i<n;i++)if(!frei(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true}
const Z=24,GX=Math.ceil(W/Z),GY=Math.ceil(KAI/Z);let GR=null;
function netz(){if(GR)return GR;GR=new Uint8Array(GX*GY);for(let j=0;j<GY;j++)for(let i=0;i<GX;i++)GR[j*GX+i]=frei((i+.5)*Z,(j+.5)*Z)?1:0;return GR}
function naechst(p){const g=netz();let b=-1,bd=1e9;const ci=p[0]/Z-.5,cj=p[1]/Z-.5;for(let j=Math.max(0,Math.floor(cj)-4);j<Math.min(GY,cj+5);j++)for(let i=Math.max(0,Math.floor(ci)-4);i<Math.min(GX,ci+5);i++)if(g[j*GX+i]){const d=Math.hypot(i-ci,j-cj);if(d<bd){bd=d;b=j*GX+i}}return b}
// kürzester Weg im Wasser von a nach b, danach geglättet
function pfad(a,b){if(klar(a,b))return[a,b];const g=netz(),A=naechst(a),B=naechst(b);if(A<0||B<0)return[a,b];
 const D=new Float32Array(GX*GY).fill(1e9),V=new Int32Array(GX*GY).fill(-1),bi=B%GX,bj=(B/GX)|0,q=[[0,A]];D[A]=0;
 while(q.length){let m=0;for(let i=1;i<q.length;i++)if(q[i][0]<q[m][0])m=i;const c=q.splice(m,1)[0][1];if(c===B)break;const ci=c%GX,cj=(c/GX)|0;
  for(let dj=-1;dj<2;dj++)for(let di=-1;di<2;di++){if(!di&&!dj)continue;const i=ci+di,j=cj+dj;if(i<0||j<0||i>=GX||j>=GY)continue;const n=j*GX+i;if(!g[n]||di&&dj&&(!g[cj*GX+i]||!g[j*GX+ci]))continue;
   const d=D[c]+(di&&dj?1.414:1);if(d<D[n]-1e-4){D[n]=d;V[n]=c;q.push([d+Math.hypot(i-bi,j-bj),n])}}}
 const P=[b];for(let c=B;c>=0;c=V[c])P.push([(c%GX+.5)*Z,((c/GX|0)+.5)*Z]);P.push(a);P.reverse();
 const o=[P[0]];let i=0;while(i<P.length-1){let j=P.length-1;while(j>i+1&&!klar(P[i],P[j]))j--;o.push(P[j]);i=j}return o}
const laenge=P=>{let l=0;for(let i=1;i<P.length;i++)l+=dist(...P[i-1],...P[i]);return l};
function teile(P,st){const o=[P[0].slice(0,2)];let r=0;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l=dist(...a,...b);let t=st-r;while(t<l){o.push([a[0]+(b[0]-a[0])*t/l,a[1]+(b[1]-a[1])*t/l]);t+=st}r=l-(t-st)}const e=P[P.length-1];if(dist(...o[o.length-1],...e)>1)o.push(e.slice(0,2));return o}
function glatt(P,n){for(;n--;){const o=[P[0]];for(let i=1;i<P.length-1;i++)o.push([(P[i-1][0]+2*P[i][0]+P[i+1][0])/4,(P[i-1][1]+2*P[i][1]+P[i+1][1])/4]);o.push(P[P.length-1]);P=o}return P}
// aus Fingerpunkten eine fahrbare Strecke machen
function fahrbar(P){const Q=[P[0]];for(let i=1;i<P.length;i++){const s=pfad(Q[Q.length-1],P[i]);for(let j=1;j<s.length;j++)Q.push(s[j])}return glatt(teile(Q,14),5).map((p,i,A)=>i&&i<A.length-1?schieb(p[0],p[1]):p)}
// ---------- Spielstand ----------
const fresh=()=>({v:1,v3:1,kueste:1,haefen:{},karte:0,t:12,h:0,s:0,turm:0,plots:[null,null,{id:'wohn',l:1,eig:1},null,null,null,null,null],boote:[{}],rate:[0,0,0],zeit:0,at:Date.now()});
const stufe=(s,id)=>s.plots.reduce((m,p)=>p&&p.id===id?Math.max(m,p.l):m,0);
// Späte Ausbauten gehen in Schritten: Jeder kostet einen Teil und bringt sofort seinen Teil. a = fertige Schritte bis zur nächsten Stufe
const WSCHRITTE=4,teileVon=p=>p&&p.l<HAUS[p.id].c.length?p.l>3?8:p.l>2?6:1:1;
// Ab der zweiten Küste sind die Bauschritte kleiner, damit auch bei hohen Preisen oft etwas fertig wird
// Das Lagerhaus bleibt bei ganzen Schritten, weil jeder davon einen Platz im Boot bringt
const fein=(l,id)=>id==='lager'?1:NR===NAH&&l>3?.25:NR>1?.5:1;
const jeSchritt=(c,n)=>c&&n>1?c.map(v=>v?Math.max(1,rund(v/n)):0):c;
const weiter=p=>{const a=(p.a||0)+(teileVon(p)>1?fein(p.l,p.id):1),q=Object.assign({},p);if(a<teileVon(p))q.a=a;else{q.l++;delete q.a}return q};
const kosten=(s,i,id)=>i==='t'?TURM.c[s.turm]:i==='w'?jeSchritt(WERK.c[s.werk||0],WSCHRITTE/fein(9)):s.plots[i]?jeSchritt(HAUS[s.plots[i].id].c[s.plots[i].l],teileVon(s.plots[i])>1?teileVon(s.plots[i])/fein(s.plots[i].l,s.plots[i].id):1):HAUS[id].c[0];
const hv=p=>{const v=HAUS[p.id].v;return p.a?v[p.l]+(v[p.l+1]-v[p.l])*p.a/teileVon(p):v[p.l]};
const wert=(s,id)=>{let m=HAUS[id].v[0];for(const p of s.plots)if(p&&p.id===id)m=Math.max(m,hv(p));return m};
const platz=(s,i)=>BOOTE[i].cap+Math.floor(wert(s,'lager')+i*.25+.001);
let RAUSCH=0;const cap=(s,i)=>platz(s,i)+(RAUSCH?6:0);// solange ein Fischschwarm da ist, passt mehr ins Boot
const leute=s=>s.plots.reduce((a,p)=>a+(p&&p.id==='wohn'?Math.floor(hv(p)):0),0);
// Fietes eigene Hütte (eig) bringt keine Miete. Erst Häuser, in die andere Leute ziehen, zahlen: jedes für sich alle TAKT Sekunden
const TAKT=6,
zins=(s,i)=>{const p=s.plots[i];return p&&p.id==='wohn'&&!(p.eig&&p.l<2)?hv(p)*MIETE*(1+.5*s.turm)*kraft(s,'miete')*Q:0};
const miete=s=>s.plots.reduce((a,_,i)=>a+zins(s,i),0);
// Alle je verdienten Taler zählen für die Bestenliste (life), Ausgeben ändert daran nichts
const taler=(s,g)=>{s.t+=g;s.life=(s.life||0)+g};
// Häfen von früher kennen life noch nicht: Vermögen und alles Gebaute aus allen Häfen zusammenrechnen
function nachtragen(s){if(!s.v3){s.v3=1;for(const h of[s,...Object.values(s.haefen||{})])for(const p of h.plots||[])if(p&&p.a)p.a=Math.min(p.l>3?7:5,Math.ceil(p.a*(p.l>3?8/6:6/4)))}// früher waren es weniger Schritte
 if(!s.v2){s.v2=1;if(s.turm===4&&(s.karte||0)>=STUECKE)s.darf=1}if(s.life!=null)return s;let g=0;if(s.fahrten||s.kueste>1)for(const[k,h]of[[s.kueste,s],...Object.entries(s.haefen||{})]){const f=KUESTEN[k].f,c=q=>q?rund(q[0]*f):0;g+=h.t||0;for(const p of h.plots||[])if(p)for(let l=p.eig?1:0;l<p.l;l++)g+=c(DORF.HAUS[p.id].c[l]);for(let l=0;l<(h.turm||0);l++)g+=c(DORF.TURM[l]);(h.boote||[]).forEach((b,i)=>{if(b.kap)g+=c(DORF.KAP[i])})}
 s.life=Math.round(g);return s}
const summe=s=>s.plots.reduce((a,p)=>a+(p?p.l:0),0);
const offen=(s,i)=>!!s.plots[i]||REIHE.indexOf(i)<=summe(s);
const fest=i=>Object.keys(DORF.FEST).find(id=>DORF.FEST[id]===i);// Plätze am Wald und am Fels gehören zu einem bestimmten Haus
const freier=s=>{const i=REIHE.find(i=>!s.plots[i]&&offen(s,i)&&!fest(i));return i==null?-1:i};
const platzFuer=(s,id)=>{if(DORF.FEST[id]==null)return freier(s);const i=DORF.FEST[id];return!s.plots[i]&&offen(s,i)?i:-1};
// Wie viel von einer Sorte gleichzeitig im Meer ist. Erst muss das Haus stehen, das sie braucht
const menge=(s,k)=>DORF.TOR[k]&&!stufe(s,DORF.TOR[k])?0:MENGE[k]?MENGE[k][s.turm]:0;// manches gibt es an dieser Küste gar nicht
const leuteIn=(s,id)=>Math.min(3,stufe(s,id)),jeMinute=(s,id)=>leuteIn(s,id)*wert(s,id)*JE_MIN;
// Was ein Ausbau bringt: Überschrift, Wert jetzt und Wert danach (ohne nächste Stufe nur jetzt). Gerechnet wird mit den echten Regeln
const ganz=p=>p.l>=HAUS[p.id].c.length;// höchste Stufe erreicht
const edelName=edel=>`${edel==='silber'?'Eine Kiste':'Ein'}${edel==='krabbe'?'e':''} ${edel==='bernstein'?'Stück Bernstein':WARE[edel]} bringt`;
function nutzen(s,i){if(i==='w'){const f=fein(9),m=Math.round((1-(s.wa||0)%1)/f);return{t:(s.werk||0)>4?'Fertig! Du bekamst dafür':m<2?'Dafür bekommst du':`Nach ${['zwei','drei','vier'][m-2]} Teilen bekommst du`,b:'stern',a:(s.werk||0)<5?1:werkSterne(5),n:null}}
 const p=i==='t'?null:s.plots[i],voll=p?ganz(p):s.turm>=4,n=voll?null:Object.assign({},s,p?{plots:s.plots.map((q,j)=>j===i?weiter(q):q)}:{turm:s.turm+1});
 const o=(t,b,f)=>({t,b,a:f(s),n:n&&f(n)}),min=f=>s=>Math.round(f(s)*60),edel=KUESTEN[KU].edel;
 if(!p){const da=s=>Object.keys(MENGE).filter(k=>menge(s,k));return{da:da(s),neu:n?da(n).filter(k=>!menge(s,k)):[],m:miete(s)?o('Miete pro Minute','taler',min(miete)):null}}
 switch(p.id){case'stein':return o('Steine pro Minute','block',s=>Math.round(jeMinute(s,'stein')));case'saege':return o('Holz pro Minute','bretter',s=>Math.round(jeMinute(s,'saege')));case'markt':if(p.l>2&&menge(s,edel))return o(edelName(edel),'taler',s=>lohn(s,edel)[0]);return o('Ein Hering bringt','taler',s=>lohn(s,'hering')[0]);case'wohn':return o('Miete pro Minute','taler',min(s=>zins(s,i)));
 case'lager':return o('Platz auf deinen Booten','fracht',s=>s.boote.reduce((a,_,j)=>a+platz(s,j),0));case'raeu':return o(edelName(edel),'taler',s=>lohn(s,edel)[0]);
 case'werft':return{t:voll?'Dein größtes Boot':'Dein nächstes Boot',boot:1,a:stufe(s,'werft'),n:n&&stufe(n,'werft')}}}
const kapitaene=s=>s.boote.reduce((a,b)=>a+(b.kap?1:0),0);
const kann=(s,c)=>!!c&&s.t>=c[0]&&s.h>=c[1]&&s.s>=c[2];
const zahl=(s,c)=>{s.t-=c[0];s.h-=c[1];s.s-=c[2]};
// Es bleibt für jedes Haus, das es nur einmal gibt, ein Platz frei
const wahl=(s,i)=>{const f=i==null?null:fest(i);if(f)return stufe(s,f)?[]:[f];
 const L=Object.keys(HAUS).filter(id=>!HAUS[id].viele&&!stufe(s,id)&&(i==null||DORF.FEST[id]==null)),n=L.filter(id=>DORF.FEST[id]==null).length;if(s.plots.filter((p,j)=>!p&&!fest(j)).length>n)L.push('wohn');return L};
function bau(s,i,id){const p=s.plots[i],l=p?p.l:0;id=p?p.id:id;if(!p&&(!offen(s,i)||!wahl(s,i).includes(id)))return false;const c=kosten(s,i,id);if(!kann(s,c))return false;zahl(s,c);s.plots[i]=p?weiter(p):{id,l:1};
 while(s.boote.length<1+stufe(s,'werft'))s.boote.push(NR>NAH?{kap:1}:{});return true}
function heuer(s,i){const b=s.boote[i],c=KAPITAEN[i].c;if(!b||b.kap||!kann(s,c))return false;zahl(s,c);b.kap=1;return true}
function bauTurm(s){const c=TURM.c[s.turm];if(!kann(s,c))return false;zahl(s,c);s.turm++;return true}
function bauWerk(s){if(s.turm<4||(s.werk||0)>4)return false;const c=kosten(s,'w');if(!kann(s,c))return false;zahl(s,c);s.wa=(s.wa||0)+fein(9);if(s.wa>=WSCHRITTE){s.wa=0;s.werk=(s.werk||0)+1}return true}
function lohn(s,k){if(k==='flasche')return[0,0,0];if(k==='muenze')return[anteil(s,.025),0,0];const g=lohn0(s,k),b=kraft(s,'netz')*Q,f=kraft(s,'fleiss'),z=v=>k==='kiste'?v:Math.round(v*f*10)/10;return[Math.round(g[0]*b),z(g[1]),z(g[2])]}
function lohn0(s,k){if(SELTEN[k])return[Math.round(110*wert(s,'markt')*wert(s,'raeu')*[0,1,2,3.4,6,7.6][KU]),0,0];switch(k){case'hering':return[Math.round(5*wert(s,'markt')),0,0];case'barsch':return[Math.round(9*wert(s,'markt')),0,0];case'thun':return[Math.round(16*wert(s,'markt')*wert(s,'raeu')),0,0];
 case'hummer':return[Math.round(30*wert(s,'markt')*wert(s,'raeu')),0,0];
 case'bernstein':return[Math.round(52*wert(s,'markt')*wert(s,'raeu')),0,0];
 case'kiste':{const f=nachschub(s)*(1+s.turm);return[Math.round(50*f),Math.round(5*f),s.turm?Math.round(2.4*f):0]}
 case'krabbe':return[Math.round(92*wert(s,'markt')*wert(s,'raeu')),0,0];
 case'silber':return[Math.round(120*wert(s,'markt')*wert(s,'raeu')),0,0];
 case'perle':return[45*(1+s.turm*.5),0,0];case'truhe':return[260*(s.turm-1),0,0];case'gold':return[Math.round(25*Math.pow(2,s.turm)*wert(s,'markt')),0,0];
 case'holz':return[0,Math.max(HAUS.saege.v[1],wert(s,'saege')),0];case'stein':return[0,0,Math.max(HAUS.stein.v[1],wert(s,'stein'))]}}
// Ladung auswerten: Liegen zwei Gleiche hintereinander, zählen beide doppelt, ab drei Gleichen zählt jedes dreifach. Gold gehört nicht zur Ladung und stört keine Kette
const KETTE=3,TAUSCH=2;
function ertrag(s,fr,auto){const g=[0,0,0],n=fr.map(()=>1);if(!auto){let k=null,L=[];const zu=()=>{for(const i of L)n[i]=Math.min(KETTE,L.length)};fr.forEach((f,i)=>{if(LEICHT(f))return;if(f!==k){zu();L=[];k=f}L.push(i)});zu()}fr.forEach((f,i)=>lohn(s,f).forEach((v,j)=>g[j]+=v*n[i]));return{g,n}}
// ---------- Fischbuch: An jeder Küste leben sechs seltene Fische. Nur wer selbst malt, fängt sie. Der erste, dritte und zehnte Fang bringt je einen Stern, danach jeder fünfzehnte ----------
const FISCHE=[null,['Regenbogenfisch','Mondfisch','Clownfisch','Kugelfisch','Goldbrasse','Koikarpfen'],['Drachenkopf','Papageifisch','Rotfeuerfisch','Knurrhahn','Lippfisch','Königslachs'],['Laternenfisch','Geisterfisch','Mitternachtsaal','Glasbarsch','Sternguckerfisch','Purpurwels'],['Eisfisch','Schneeflunder','Polardorsch','Einhornfisch','Silberlachs','Blauflügelfisch'],['Schwertfisch','Hammerhai','Zitteraal','Säbelfisch','Schattenrochen','Donnerwels']];
const SELTEN={};for(let a=1;a<=5;a++)FISCHE[a].forEach((n,i)=>SELTEN['s'+a+i]={n,a,i});
const STERN=[1,3,10],sterne=s=>Object.values(s.buch||{}).reduce((a,n)=>a+STERN.filter(q=>n>=q).length+Math.max(0,Math.floor((n-10)/15)),0);
// ---------- Ausbaupfade: Sterne aus dem Fischbuch und von den Wahrzeichen lassen sich für immer einsetzen, in allen Häfen. Jeder Pfad geht endlos weiter ----------
const PFADE={netz:{n:'Fangnetze',was:'Fang bringt',p:10},miete:{n:'Gute Stube',was:'Miete bringt',p:15},segel:{n:'Große Segel',was:'Boote sind schneller',p:6},handel:{n:'Handschlag',was:'Handelsschiffe zahlen',p:20},fleiss:{n:'Scharfe Äxte',was:'Holz und Stein bringen',p:12},nacht:{n:'Nachtwache',was:'Wenn du weg bist',p:25}};
const werkSterne=(n,a)=>(n||0)*WSCHRITTE+Math.floor(a||0),verdient=s=>sterne(s)+(s.extra||0)+werkSterne(s.werk,s.wa)+Object.values(s.haefen||{}).reduce((a,h)=>a+werkSterne(h.werk,h.wa),0);
const pfad_=(s,k)=>(s.pfad||{})[k]||0,frei_=s=>verdient(s)-Object.values(s.pfad||{}).reduce((a,l)=>a+l*(l+1)/2,0),kraft=(s,k)=>1+PFADE[k].p/100*pfad_(s,k);
const kannPfad=s=>{const f=frei_(s);return Object.keys(PFADE).some(k=>f>pfad_(s,k))};
function pfadBau(s,k){const c=pfad_(s,k)+1;if(!PFADE[k]||frei_(s)<c)return false;s.pfad=Object.assign({},s.pfad,{[k]:c});benutzt(s,'stern');return true}
// Liegen die Taler fürs nächste Ziel schon da und fehlt nur Holz oder Stein, tauschen die Leute am Steg den Fang dagegen.
// So bringt jede selbst gemalte Fahrt das nächste Haus näher. Kapitäne tauschen nicht
function erloes(s,fr,auto){const{g,n}=ertrag(s,fr,auto),z=auto?null:ziel(s);if(!z||!g[0]||s.t<z.c[0])return{g,n};
 const c=z.c,F=[1,2].filter(j=>s[j===1?'h':'s']+g[j]<c[j]&&stufe(s,j===1?'saege':'stein'));if(!F.length)return{g,n};
 const G=g.slice(),q=g[0]/F.length/Math.max(c[0],1)*TAUSCH;for(const j of F){const f=Math.ceil(c[j]-s[j===1?'h':'s']-g[j]),m=Math.min(f,Math.max(1,Math.round(c[j]*q)));G[j]+=m;G[0]-=g[0]/F.length*Math.min(1,m/Math.max(c[j]*q,1))}
 G[0]=Math.max(0,Math.round(G[0]));return{g:G,n,t:1}}
const ladung=fr=>fr.reduce((a,k)=>a+(LEICHT(k)?0:1),0);
// Nächstes Ziel: ein roter Faden, von dem man jederzeit abweichen darf
// Bei den Schritten später Ausbauten wechseln sich die nächsten drei Vorhaben ab, damit nicht viermal dasselbe dran ist
function ziel(s){const L=[];for(const f of DORF.FADEN){const id=f.slice(0,-1),l=+f.slice(-1);let z=null;
  if(id==='t'){if(s.turm<l)z={id,i:'t',l,c:kosten(s,'t')}}
  else if(id==='w'){if((s.werk||0)<l&&s.turm>3&&!L.some(q=>q.id==='w'))z={id,i:'w',l,c:kosten(s,'w'),a:(s.wa||0)/WSCHRITTE}}
  else if(id==='k'){const b=s.boote[l-1];if(b&&!b.kap)z={id,i:'b'+(l-1),l:1,c:KAPITAEN[l-1].c}}
  else if(stufe(s,id)<l){let i=s.plots.findIndex(p=>p&&p.id===id&&p.l===l-1);if(i<0)i=platzFuer(s,id);if(i>=0)z={id,i,l,c:kosten(s,i,id),a:l>3?(s.plots[i].a||0)/teileVon(s.plots[i]):null}}
  if(!z)continue;if(z.a==null){if(!L.length)return z;break}L.push(z);if(L.length>2)break}
 if(L.length)return L.reduce((a,b)=>b.a<a.a?b:a);
 let b=null;s.plots.forEach((p,i)=>{if(p&&!ganz(p)){const c=kosten(s,i);if(!b||c[0]<b.c[0])b={id:p.id,i,l:p.l+1,c}}else if(!p&&offen(s,i)&&!fest(i)&&(!b||b.c[0]>50))b={id:'wohn',i,l:1,c:HAUS.wohn.c[0]}});return b}
// ---------- Neues kommt einzeln: Erst wenn das Letzte benutzt ist und eine Weile Ruhe war, kommt das Nächste dazu ----------
// s.neu[k]: 1 = gerade neu, 2 = schon benutzt
const NEUES={wunsch:s=>s.turm>0&&summe(s)>3&&s.boote.length>1,flasche:s=>s.neu.wunsch>1,schiff:s=>s.turm>1&&stufe(s,'werft')>0,abenteuer:s=>s.turm>1,selten:s=>s.turm>1,stern:s=>kannPfad(s)},RUHE=75,GEDULD=300,LANG={selten:300,stern:360};// die späteren Neuheiten lassen sich länger Zeit, damit auch nach der ersten Viertelstunde noch etwas kommt
const kennt=(s,k)=>!!(s.neu&&s.neu[k]);
function benutzt(s,k){if(s.neu&&s.neu[k]===1){s.neu[k]=2;s.neuT=0}}
// Ältere Stände behalten, was man dort schon länger kennt. Wünsche und Flaschenpost kommen noch einmal der Reihe nach
function staffeln(s){if(s.neu)return s;s.neu={};s.neuT=s.fahrten>9?RUHE-40:0;if((s.schiffe||0)>0||s.schiff&&s.schiff.will)s.neu.schiff=2;if(Object.keys(s.buch||{}).length)s.neu.selten=2;if(Object.keys(s.pfad||{}).length)s.neu.stern=2;return s}
function neuigkeit(s,w,dt){staffeln(s);s.neuT=(s.neuT||0)+dt;const jetzt=Object.keys(NEUES).find(k=>s.neu[k]===1);if(jetzt){if(s.neuT>GEDULD)benutzt(s,jetzt);return}
 if(s.neuT<RUHE)return;const k=Object.keys(NEUES).find(k=>!s.neu[k]&&NEUES[k](s));if(k&&s.neuT>=(LANG[k]||0)){s.neu[k]=1;s.neuT=0;if(k==='flasche')w.post=3;if(k==='selten')w.selt=3;if(k==='schiff')w.pause=3}}
// ---------- Abenteuer auf See: alle paar Minuten braucht jemand Hilfe. Die Szene spielt es (hafen3d.html), hier stehen Zeit und Lohn ----------
// Solange eines läuft, kommt keine andere Überraschung. Lässt man es liegen, geht es von allein weg und kommt später wieder
const ABENTEUER=['wal','piet','wrack'];
function abenteuer(s,w,dt){if(w.ab){w.letzt=w.z;return}if(!kennt(s,'abenteuer')||w.z<9)return;s.abt=(s.abt==null?4:s.abt)-dt;if(s.abt<=0&&frei_zeit(w)&&!(w.schiff&&w.schiff.st!=='liegt')){w.ab=ABENTEUER[(s.abn||0)%3];w.letzt=w.z;w.ev.push({e:'abenteuer',k:w.ab})}}
function abenteuerEnde(s,w,geschafft){w.ab=null;w.letzt=w.z;s.abt=geschafft?450+w.rnd()*150:geschafft==null?25:240;if(geschafft){s.abn=(s.abn||0)+1;s.truhen=(s.truhen||0)+1;s.gew=s.gew||1;benutzt(s,'abenteuer')}}
// Auch später nie zwei Überraschungen auf einmal: Nach jeder ist kurz Ruhe
const frei_zeit=w=>w.z-(w.letzt==null?-99:w.letzt)>16&&!(w.schwarm>0)&&!w.dinge.some(d=>d.da&&(d.k==='flasche'||d.k==='muenze'||d.k==='gold'||SELTEN[d.k]));
const schiffDran=(s,w)=>kommt(s)&&!!s.schiff&&!s.schiff.will&&s.schiff.nr<JE_TAG&&(w.pause==null?12:w.pause)<=5;
// ---------- Kleine Freuden: Fietes Wünsche, Schatztruhen am Kai und Flaschenpost. Alles wartet, nichts geht verloren, wenn man Pause macht ----------
// Belohnt wird mit einem Anteil am Preis des nächsten Ziels, spät im Spiel höchstens so viel, wie der Hafen in q mal vier Minuten verdient
const anteil=(s,q,j)=>{j=j||0;const z=ziel(s),p=Math.max(j?12:40,z?z.c[j]/(z.a==null?1:fein(z.id==='w'?9:z.l-1,z.id)):[HAUS.wohn.c[4][0]/3,30,20][j])*q;return Math.max(3,rund(!s.rate[j]?p:Math.min(p,Math.max(p*.15,q*240*(s.rate[j]+(j?0:miete(s)))))))};
const WUENSCHE=3;// so viele Wünsche bringen eine Truhe
function wunschNeu(s,w){const F=s.boote.reduce((a,_,i)=>a+platz(s,i),0),K=Object.keys(MENGE).filter(k=>k!=='truhe'&&menge(s,k)&&k!==s.walt);if(s.walt!=='drei')K.push('drei');const k=K[Math.floor(w.rnd()*K.length)];s.walt=k;
 s.wunsch={k,hat:0,n:k==='drei'?Math.min(5,2+s.turm):Math.max(k==='perle'||k==='silber'?3:5,Math.round(F*(k==='hering'||k==='barsch'?1:k==='perle'||k==='silber'?.35:.7)))}}
// Immer nur eine Aufgabe: Solange ein Handelsschiff bestellt hat, wartet der Wunsch
const wunschDa=s=>kennt(s,'wunsch')&&!(s.schiff&&s.schiff.will);
// Zählt eine ausgeladene Fahrt für den Wunsch. drei: so viele Ketten aus drei Gleichen
function erfuelle(s,w,fr,auto){const q=s.wunsch;if(!q||q.hat>=q.n||!wunschDa(s))return;const n=ertrag(s,fr,auto).n;let d=0;
 if(q.k==='drei'){if(auto)return;let k=null,l=0;for(const f of fr){if(LEICHT(f))continue;l=f===k?l+1:1;k=f;if(l===3)d++}}else fr.forEach((f,i)=>{if(f===q.k)d+=n[i]});
 if(!d)return;q.hat=Math.min(q.n,q.hat+d);w.ev.push({e:'wunschteil'});if(q.hat<q.n)return;
 const g=anteil(s,.12);taler(s,g);s.gew=1;s.wnr=(s.wnr||0)+1;w.wp=4;w.ev.push({e:'wunsch',g});if(s.wnr>=WUENSCHE){s.wnr=0;s.truhen=(s.truhen||0)+1;w.ev.push({e:'truhe'})}}
// Eine Truhe steckt voll Taler, voll Baustoff (vor allem, wenn gerade der fehlt) oder birgt selten einen Stern
function truheAuf(s,rnd){if(!s.truhen)return null;s.truhen--;const z=ziel(s),c=z?z.c:[0,30,20],knapp=s.t>=c[0]&&(s.h<c[1]||s.s<c[2]),u=s.tauf?rnd():0;s.tauf=(s.tauf||0)+1;if(s.gew)benutzt(s,'wunsch');
 if(u>.92&&kennt(s,'stern')){s.extra=(s.extra||0)+1;return{stern:1,g:[0,0,0]}}
 const g=(knapp||u>.74)&&stufe(s,'saege')?[anteil(s,.08),anteil(s,.6,1),stufe(s,'stein')?anteil(s,.6,2):0]:[anteil(s,.3+.25*rnd()),0,0];taler(s,g[0]);s.h+=g[1];s.s+=g[2];return{g}}
// Flaschenpost: Ein Schwarm zieht durch, eine Spur aus Münzen treibt im Wasser, oder es war eine Truhe dabei
function flascheAuf(s,w,d){if(!d||!d.da)return null;d.da=0;w.letzt=w.z;benutzt(s,'flasche');const A=['schwarm','spur','truhe'].filter(a=>a!==s.falt),u=w.rnd();let was=s.falt?A[u<(A[0]==='schwarm'?.62:.65)?0:1]:'schwarm',k=null;
 if(was==='schwarm'){const K=['hering','barsch','thun'].filter(k=>MENGE[k]&&menge(s,k));k=K[Math.floor(w.rnd()*K.length)];w.schwarm=24;const m=wasser(w,s);for(let v=0,n=0;v<400&&n<16;v++){const a=w.rnd()*6.283,e=60+v*.6,x=m[0]+Math.cos(a)*e*(.3+w.rnd()),y=m[1]+Math.sin(a)*e*(.3+w.rnd())*.8;if(x<90||x>1000||!frei(x,y)||versteckt(x,y)||zu(x,y)||!licht(s,x,y,60)||!hell(s,x,y,60)||w.dinge.some(o=>o.da&&dist(x,y,o.x,o.y)<(o.k===k?54:80)))continue;w.dinge.push({k,x,y,da:1,rest:24,neu:w.z+n*.06});n++}}
 else if(was==='spur'){let z=wasser(w,s);for(let i=0;i<8;i++){const q=wasser(w,s);if(dist(430,1190,...q)>dist(430,1190,...z))z=q}const P=teile(fahrbar([[430,1190],z]),58).slice(1,11);P.forEach(([x,y],i)=>{const a=P[i-1]||[430,1190],l=dist(...a,x,y)||1,q=Math.sin(i*1.05)*34,[X,Y]=schieb(x-(y-a[1])/l*q,y+(x-a[0])/l*q,s);w.dinge.push({k:'muenze',x:X,y:Y,da:1,rest:34,neu:w.z+i*.08})})}
 else{s.truhen=(s.truhen||0)+1;w.ev.push({e:'truhe'})}
 s.falt=was;w.ev.push({e:'flasche',was,k,x:d.x,y:d.y});return was}
const NUR=k=>k==='flasche'||k==='muenze'||!!SELTEN[k];// holt nur, wer selbst malt
function freuden(s,w,dt){RAUSCH=(w.schwarm=Math.max(0,(w.schwarm||0)-dt))>0?1:0;for(const d of w.dinge)if(d.rest!=null&&d.k!=='gold'&&!SELTEN[d.k]&&(d.rest-=dt)<=0)d.da=0;
 if(s.wunsch&&s.wunsch.hat>=s.wunsch.n||!s.wunsch||s.wunsch.k!=='drei'&&!menge(s,s.wunsch.k)){if(wunschDa(s)&&!schiffDran(s,w)&&(w.wp=(w.wp==null?3:w.wp)-dt)<=0){wunschNeu(s,w);w.ev.push({e:'wunschneu'})}}
 const f=w.dinge.find(d=>d.k==='flasche');if(!f&&kennt(s,'flasche')&&(w.post=(w.post==null?22:w.post)-dt)<=0&&frei_zeit(w)){w.letzt=w.z;const[x,y]=wasser(w,s);w.dinge.push({k:'flasche',x,y,da:1,rest:60,neu:w.z});w.post=70+w.rnd()*45;w.ev.push({e:'post'})}}
// ---------- Laufendes Spiel (nicht gespeichert): Dinge im Meer und fahrende Boote ----------
function welt(s,rnd){rnd=rnd||Math.random;const w={rnd,z:0,dinge:[],ort:{},nach:{},boote:[],gold:50,ev:[],arb:[],baum:BAUM.map(()=>1),fels:FELS.map(()=>BROCKEN),rutsch:FELS.map(()=>0)};
 if(!s.fahrten&&!s.turm)for(const[k,x,y]of ANFANG)w.dinge.push({k,x,y,da:1});else for(const k in MENGE)if(k==='silber')silber(s,w,STURM.WR[0],3);else for(let i=0;i<menge(s,k);i++)neues(s,w,k);
 s.boote.forEach((b,i)=>bootNeu(s,w,i));return w}
// Etwas Neues taucht auf: Gleiches liegt beisammen, zwischen den Gruppen bleibt Platz zum Durchfahren.
// Ist eine Gruppe leer gesammelt, sucht sie sich eine neue Stelle möglichst weit weg von den anderen
const inRinne=(x,y)=>RINNE.some(p=>dist(x,y,...p)<BREIT);
// Dicht hinter einer Insel sieht man nichts, an der zweiten Küste sind die Klippen höher
const versteckt=(x,y)=>[30,60,KU===2?95:75].some(t=>y+t<TIEF-60&&INS.some(([a,b,c,d])=>{const u=(x-a)/c,v=(y+t-b)/d;return u*u+v*v<1}));
// Was unter den Nebel gehört, liegt ganz darunter, alles andere mit Abstand daneben. Bojen bleiben frei
const passt=(k,x,y)=>{if(EIS)return[[0,0],[24,0],[-24,0],[0,20],[0,-20]].every(([a,b])=>!scholle(x+a,y+b));if(!BANK.length)return true;const i=zuBank(x,y),o=ORT[k],m=zuBank((o[0]+o[2])/2,(o[1]+o[3])/2);return i===m&&BANK.every((b,j)=>dist(x,y,...b.B)>72&&(j===i||Math.hypot((x-b.P[0])/(b.P[2]+45),(y-b.P[1])/(b.P[3]+45))>1))};
const LUFT=150;// Abstand zu fremden Dingen
function gegend(s,w,k){const[a,b,c,d]=ORT[k];let best=null,bw=-1;for(let i=0;i<40;i++){const x=a+w.rnd()*(c-a),y=b+w.rnd()*(d-b);if(!frei(x,y)||inRinne(x,y)||versteckt(x,y)||!licht(s,x,y,80)||!passt(k,x,y))continue;let q=420;for(const o in w.ort)if(o!==k&&w.ort[o]&&menge(s,o))q=Math.min(q,dist(x,y,...w.ort[o]));if(q>bw){bw=q;best=[x,y]}}return best}
function neues(s,w,k){if(!w.ort[k]||!w.dinge.some(d=>d.da&&d.k===k))w.ort[k]=gegend(s,w,k)||w.ort[k];const m=w.ort[k];if(!m)return false;let best=null,bw=0;
 for(let i=0;i<40;i++){const u=w.rnd()*7,e=150*Math.sqrt(w.rnd()),x=m[0]+Math.cos(u)*e,y=m[1]+Math.sin(u)*e*.8;if(x<(BANK.length?70:120)||x>985||!frei(x,y)||inRinne(x,y)||versteckt(x,y)||!licht(s,x,y,60)||!passt(k,x,y)||y>1160&&STEG.some(q=>x>q[0]-40&&x<q[1]+40))continue;
  let g=1e9,f=1e9;for(const o of w.dinge)if(o.da){const l=dist(x,y,o.x,o.y);if(o.k===k)g=Math.min(g,l);else f=Math.min(f,l)}for(const o of w.boote)if(o)f=Math.min(f,dist(x,y,o.x,o.y)+80);
  if(g<78||f<105)continue;const q=Math.min(f,LUFT)-(g<1e9?Math.abs(g-95)*.4:0)+40;if(q>bw){bw=q;best=[x,y]}}
 if(!best){w.ort[k]=w.dinge.some(d=>d.da&&d.k===k)?w.ort[k]:null;return false}w.dinge.push({k,x:best[0],y:best[1],da:1,neu:w.z});return true}
function bootNeu(s,w,i){const b={i,x:PLATZ[i][0],y:PLATZ[i][1],a:-Math.PI/2,st:'liegt',t:0,fr:[],P:null,p:0};w.boote[i]=b;return b}
const zeig=(s,d)=>d.da&&hell(s,d.x,d.y,36);
// Neue Fahrt: Hinweg sammelt genau das, was die Vorschau zeigt. Der Heimweg geht von allein und zügig, ohne zu sammeln
function schick(s,w,i,pts,auto){const b=w.boote[i],Q=pts.map(p=>schieb(p[0],p[1],s)),A=fahrbar([[b.x,b.y],...Q]);b.P=A.concat(fahrbar([A[A.length-1],PLATZ[i]]).slice(1));b.sam=A.length;b.p=0;b.st='faehrt';b.auto=auto?1:0;b.warte=0;if(!auto){s.fahrten=(s.fahrten||0)+1;s.boote[i].weg=teile(A,50).map(p=>p.map(Math.round))}w.ev.push({e:'los',i,auto})}
// Der Kapitän sucht sich jedes Mal selbst etwas aus: eine andere Sorte als zuletzt, dann was auf dem Weg liegt.
// Liegt es unter einer Nebelbank, fährt er zuerst an ihrer Leuchtboje vorbei
function suche(s,w,i){const zu=d=>{const k=zuBank(d.x,d.y);return k>=0&&BANK[k].an<14&&bojeDa(s,BANK[k])?k:-1},L=w.dinge.filter(d=>(zeig(s,d)||zu(d)>=0&&d.da&&licht(s,d.x,d.y,36))&&!(d.fuer!=null&&d.fuer!==i&&w.boote[d.fuer].st==='faehrt')&&!droht(w,d.x,d.y)),b=w.boote[i],K=[...new Set(L.map(d=>d.k))].filter(k=>!LEICHT(k)),A=K.length>1?K.filter(k=>k!==b.art):K;if(!A.length)return[];
 const g=A.map(k=>1+Math.sqrt(lohn(s,k)[0]));let u=w.rnd()*g.reduce((a,v)=>a+v,0),k=A[A.length-1];for(let j=0;j<A.length;j++)if((u-=g[j])<0){k=A[j];break}b.art=k;
 const o=[],nimm=Math.max(3,Math.round(cap(s,i)*(.65+.35*w.rnd())));let p=PLATZ[i],l=0,R=L.slice(),M=R.filter(d=>d.k===k);let d=M[Math.floor(w.rnd()*M.length)];while(d&&o.filter(d=>!d.boje).length<nimm){const b=zu(d),v=b>=0&&!o.some(d=>d.boje===b+1)?{x:BANK[b].B[0],y:BANK[b].B[1]+34,boje:b+1}:null,z=v?schieb(v.x,v.y,s):p,q=schieb(d.x,d.y,s),e=(v?muehe(pfad(p,z)):0)+muehe(pfad(z,q));R=R.filter(x=>x!==d);if(l+e<=BOOTE[i].weit){l+=e;p=q;if(v)o.push(v);o.push(d)}
  d=null;let m=330;for(const x of R){const e=dist(...p,x.x,x.y)*(x.k===k?.7:1.15);if(e<m){m=e;d=x}}}return o}
function wasser(w,s){for(let i=0;i<40;i++){const x=200+w.rnd()*690,y=140+w.rnd()*1080;if(frei(x,y)&&!scholle(x,y)&&hell(s,x,y,90)&&w.dinge.every(d=>dist(x,y,d.x,d.y)>70))return[x,y]}return[500,1150]}
const FANG=k=>k==='stein'||k==='truhe'?46:36;
function tick(s,w,dt){w.z+=dt;for(const b of BANK)b.an=Math.max(0,b.an-dt);if(EIS)for(const p of EIS.P)if(p.auf>0)p.auf-=dt;neuigkeit(s,w,dt);schiffe(s,w,dt);freuden(s,w,dt);abenteuer(s,w,dt);s.zeit+=dt;
 s.plots.forEach((_,i)=>{const m=zins(s,i),u=w.z+i*.8;if(m&&Math.floor(u/TAKT)!==Math.floor((u-dt)/TAKT)){const g=Math.round(m*TAKT);taler(s,g);w.ev.push({e:'miete',p:i,g})}});
 w.dinge=w.dinge.filter(d=>d.da);gewitter(s,w,dt);for(const k in MENGE){if(k==='silber')continue;const n=w.dinge.reduce((a,d)=>a+(d.k===k?1:0),0);if(n>=menge(s,k))w.nach[k]=0;else if((w.nach[k]=(w.nach[k]||0)+dt)>(k==='truhe'?50:k==='perle'?9:3.2)/(1+.3*kapitaene(s))){w.nach[k]=0;neues(s,w,k)}}
 const gd=w.dinge.find(d=>d.k==='gold');if(gd){gd.rest-=dt;if(gd.rest<=0)gd.da=0}else if((w.gold-=dt)<=0&&s.fahrten>4&&frei_zeit(w)){w.letzt=w.z;const[x,y]=wasser(w,s);w.dinge.push({k:'gold',x,y,da:1,rest:24,neu:w.z});w.gold=75+w.rnd()*50;w.ev.push({e:'gold'})}
 if(!w.dinge.some(d=>d.k==='kiste')&&nachschub(s)&&(w.kiste=(w.kiste==null?14:w.kiste)-dt)<=0){const[x,y]=wasser(w,s);w.dinge.push({k:'kiste',x,y,da:1,neu:w.z});w.kiste=60+w.rnd()*30}
 // Ein seltener Fisch zieht vorbei, meist einer, der im Buch noch fehlt
 {const d=w.dinge.find(d=>SELTEN[d.k]);if(d){d.rest-=dt;if(d.rest<=0)d.da=0}else if(kennt(s,'selten')&&(w.selt=(w.selt==null?25:w.selt)-dt)<=0&&frei_zeit(w)){w.letzt=w.z;const[x,y]=wasser(w,s),B=s.buch||{},A=FISCHE[KU].map((_,i)=>'s'+KU+i),g=A.map((k,i)=>(B[k]?B[k]<10?1:.4:1.6)/(1+i*.35));let u=w.rnd()*g.reduce((a,v)=>a+v,0),k=A[0];for(let i=0;i<6;i++)if((u-=g[i])<0){k=A[i];break}w.dinge.push({k,x,y,da:1,rest:45,neu:w.z});w.selt=95+w.rnd()*70;w.ev.push({e:'selten',k})}}
 for(const b of w.boote){const B=BOOTE[b.i];if(b.st==='liegt'){let d=-Math.PI/2-b.a;d=Math.atan2(Math.sin(d),Math.cos(d));b.a+=d*Math.min(1,dt*3);if(s.boote[b.i].kap&&!w.halt){b.warte=(b.warte||0)+dt;if(b.warte>2.5&&(b.warte*2|0)!==((b.warte-dt)*2|0)){const L=suche(s,w,b.i);if(L.length>(s.turm?1:2)||L.length&&b.warte>4){for(const d of L)d.fuer=b.i;schick(s,w,b.i,L.map(d=>[d.x,d.y]),1)}}}continue}if(w.still===b.i)continue;
  let r=B.v*kraft(s,'segel')*dt*(b.p>=b.sam?1.6:1);{const q=strom(b.x,b.y);if(q)r*=1+.5*q[2]*(q[0]*Math.cos(b.a)+q[1]*Math.sin(b.a))}if(EIS){const v=[b.x+Math.cos(b.a)*24,b.y+Math.sin(b.a)*24];if(zu(...v)||b.mueh>0){if(zu(...v))b.mueh=.55;r*=.5}b.mueh-=dt;brich(w,b.x,b.y,34);brich(w,...v,30)}if(imSturm(w,b.x,b.y))r*=.55;while(r>0&&b.p<b.P.length-1){const q=b.P[b.p+1],d=dist(b.x,b.y,...q);if(d<=r){b.x=q[0];b.y=q[1];b.p++;r-=d}else{b.x+=(q[0]-b.x)*r/d;b.y+=(q[1]-b.y)*r/d;r=0}}
  const n=b.P[Math.min(b.P.length-1,b.p+3)];if(dist(b.x,b.y,...n)>4)b.ziel=Math.atan2(n[1]-b.y,n[0]-b.x);
  let da=(b.ziel||0)-b.a;da=Math.atan2(Math.sin(da),Math.cos(da));b.a+=da*Math.min(1,dt*6);
  BANK.forEach((q,k)=>{if(bojeDa(s,q)&&dist(b.x,b.y,...q.B)<BOJE){if(!q.an)w.ev.push({e:'boje',k});q.an=BRENNT}});
  if(b.p<b.sam)for(const d of w.dinge)if(d.da&&!(b.auto&&NUR(d.k))&&(ladung(b.fr)<cap(s,b.i)||LEICHT(d.k))&&dist(b.x,b.y,d.x,d.y)<FANG(d.k)&&hell(s,d.x,d.y,20,1)){if(d.k==='flasche'){flascheAuf(s,w,d);break}d.da=0;b.fr.push(d.k);w.ev.push({e:'nimm',i:b.i,k:d.k,x:d.x,y:d.y,m:ertrag(s,b.fr,b.auto).n.pop()})}
  if(b.p>=b.P.length-1){for(const k of b.fr)if(SELTEN[k]){const B=s.buch=s.buch||{};B[k]=(B[k]||0)+1;benutzt(s,'selten');w.ev.push({e:'buch',k,n:B[k],i:b.i,x:b.x,y:b.y})}const{g}=erloes(s,b.fr,b.auto),roh=ertrag(s,b.fr,b.auto).g;taler(s,g[0]);s.h+=g[1];s.s+=g[2];const an=liefere(s,b.fr,b.auto);erfuelle(s,w,b.fr,b.auto);if(b.fr.length)w.ev.push({e:'lade',i:b.i,fr:b.fr,g,an,ohne:ertrag(s,b.fr,1).g[0]});s.sum=(s.sum||[0,0,0]).map((v,j)=>v+roh[j]);b.fr=[];b.st='liegt';// Nach den ersten Fahrten kennt Fiete den Weg und fährt auch allein
   if(b.i===0&&!s.boote[0].kap&&s.fahrten>1){s.boote[0].kap=1;w.ev.push({e:'kapda',i:0})}}}
 arbeiten(s,w,dt);
 // Ertrag je Sekunde merken (für die Zeit ohne Spieler)
 w.mess=(w.mess||0)+dt;if(w.mess>=60){const x=s.sum||[0,0,0];s.rate=s.rate.map((v,j)=>v?v*.6+.4*x[j]/w.mess:x[j]/w.mess);s.sum=[0,0,0];w.mess=0}}
// ---------- Leute mit Beruf: holen von allein Holz aus dem Wald und Stein aus dem Bruch ----------
const tuer=(i,n)=>[PLOTS[i][0]-26+n*24,PLOTS[i][1]+12];
function arbeiten(s,w,dt){w.baum.forEach((g,i)=>{if(g<1)w.baum[i]=Math.min(1,g+dt/ARBEIT.saege.wuchs)});
 // Ist eine Stelle im Bruch leer, rutscht nach einer Weile neues Gestein von oben nach
 w.fels.forEach((n,i)=>{if(!n&&(w.rutsch[i]-=dt)<=0){w.fels[i]=BROCKEN;w.ev.push({e:'rutscht',o:i})}});
 for(const id in ARBEIT){const A=ARBEIT[id],i=DORF.FEST[id],n=s.plots[i]&&s.plots[i].id===id?Math.min(3,s.plots[i].l):0;for(let j=w.arb.filter(a=>a.id===id).length;j<n;j++){const[x,y]=tuer(i,j);w.arb.push({id,j,x,y,a:0,st:'wahl',t:.6+j*1.3,o:-1})}}
 for(const a of w.arb){const A=ARBEIT[a.id],i=DORF.FEST[a.id],T0=tuer(i,a.j),geh=(x,y)=>{const dx=x-a.x,dy=y-a.y,d=Math.hypot(dx,dy*1.36),r=TEMPO*dt;a.a=Math.atan2(dx,dy*1.36);if(d<=r){a.x=x;a.y=y;return true}a.x+=dx/d*r;a.y+=dy/d*r;return false};a.t-=dt;
  if(a.st==='wahl'){if(a.t>0)continue;const F=A.O.map((_,k)=>k).filter(k=>(a.id==='saege'?w.baum[k]>=1:w.fels[k]>0)&&!w.arb.some(b=>b!==a&&b.id===a.id&&b.o===k)&&k!==a.alt);if(!F.length){a.t=.5;continue}a.o=F[Math.floor(w.rnd()*F.length)];a.st='hin'}
  else if(a.st==='hin'){const[x,y]=A.O[a.o];if(geh(x+(x>a.x?-17:17),y+7)){a.a=Math.atan2(x-a.x,-6);a.st='werk';a.t=A.zeit}}
  else if(a.st==='werk'){if(a.t<=0){if(a.id==='saege')w.baum[a.o]=0;else if(!--w.fels[a.o])w.rutsch[a.o]=12;w.ev.push({e:'ab',id:a.id,o:a.o,x:a.x});a.st='pause';a.t=.9}}
  else if(a.st==='pause'){if(a.t<=0){a.st='heim';a.last=A.k}}
  else if(a.st==='heim'){if(geh(...T0)){const g=lohn(s,A.k);s.h+=g[1];s.s+=g[2];s.sum=(s.sum||[0,0,0]).map((v,j)=>v+g[j]);const q=s.schiff,an=!!(q&&q.will&&q.will[A.k]&&(q.hat[A.k]||0)<q.will[A.k]);if(an)q.hat[A.k]=(q.hat[A.k]||0)+1;w.ev.push({e:'bringt',id:a.id,k:A.k,p:i,g,an});a.last=null;a.alt=a.o;a.o=-1;a.st='wahl';a.t=A.ab;a.a=0}}}}
// Ältere Spielstände ins Dorf übernehmen: Holzfäller an den Wald, Steinbruch an den Fels, ein drittes Wohnhaus wird zum Steinbruch
function anpassen(s){if(s.dorf)return s;s.dorf=1;if(s.fahrten>1&&s.boote[0])s.boote[0].kap=1;const P=Array(8).fill(null),rest=[];s.plots.forEach((p,i)=>{if(!p)return;if(DORF.FEST[p.id]!=null)P[DORF.FEST[p.id]]=p;else if(!fest(i))P[i]=p;else rest.push(p)});
 for(const p of rest){const i=REIHE.find(i=>!P[i]&&!fest(i));if(i!=null)P[i]=p;else if(!P[7])P[7]={id:'stein',l:p.l}}s.plots=P;return s}
// ---------- Handelsschiffe: drei am Tag, jedes will bestimmte Waren. Was die Boote davon ausladen, zählt mit, Ketten zählen doppelt und dreifach ----------
const JE_TAG=6,heute=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const kommt=s=>s.turm>1&&stufe(s,'werft')>0&&kennt(s,'schiff');
function bestellung(s,rnd){const nr=s.schiff.nr,F=s.boote.reduce((a,_,i)=>a+platz(s,i),0),K=[...['hering','barsch',KUESTEN[KU].edel,'perle'].filter(k=>menge(s,k)),'holz',...(stufe(s,'stein')?['stein']:[])],o={},n=Math.min(3,nr+1),st=Math.min(nr,2);for(let i=0;i<n;i++){const k=K.splice(Math.floor(rnd()*K.length),1)[0];o[k]=k==='holz'||k==='stein'?4+3*stufe(s,k==='holz'?'saege':'stein'):Math.max(3,Math.round(F*(1.1+.25*st)/n*(k==='perle'||k==='silber'?.35:k===KUESTEN[KU].edel?.8:1)))}return o}
const lohnSchiff=s=>{const g=[0,0,0];for(const k in s.schiff.will){const n=s.schiff.will[k],l=lohn(s,k);g[0]+=n*(l[0]+l[1]*(4+4*s.turm)+l[2]*(7+7*s.turm));g[1]+=n*l[0]?n*.5:0;g[2]+=n*l[0]?n*.3:0}const h=kraft(s,'handel');return g.map((v,j)=>j?Math.round(v):Math.round(v*h/10)*10)};
function schiffe(s,w,dt){const q=s.schiff=s.schiff||{tag:'',nr:0},t=(w.tag&&w.tagz>w.z)?w.tag:(w.tagz=w.z+5,w.tag=api.heute());if(!kommt(s))return;if(q.tag!==t&&!q.will){q.tag=t;q.nr=0}
 let h=w.schiff;if(!h){if(q.will)h=w.schiff={x:ANKER[0],y:ANKER[1],a:-Math.PI/2,st:'liegt'};else if(q.nr<JE_TAG&&(w.pause=(w.pause==null?12:w.pause)-dt)<=0&&!(s.wunsch&&s.wunsch.hat<s.wunsch.n&&wunschDa(s)&&s.neu.schiff>1)&&frei_zeit(w)){w.letzt=w.z;const y=Math.max(150,LICHT[1]-sicht(s)+20),A=y<520?[[720,y],[700,440],[575,690]]:[[470,y]];q.will=bestellung(s,w.rnd);q.hat={};h=w.schiff={x:A[0][0],y,a:Math.PI/2,st:'kommt',p:0,P:glatt(teile([...A,[455,900],[440,1120],[300,1168],[190,1160],[130,1175],ANKER],14),9)};w.ev.push({e:'schiff'})}else return}
 if(h.st==='liegt'){let d=-Math.PI/2-h.a;h.a+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,dt*1.2);if(Object.keys(q.will).every(k=>(q.hat[k]||0)>=q.will[k])){const g=lohnSchiff(s);taler(s,g[0]);s.h+=g[1];s.s+=g[2];const st=neueKueste(s)&&s.karte<STUECKE;if(st)s.karte++;w.ev.push({e:'schiffvoll',g,st});q.will=null;q.nr++;s.schiffe=(s.schiffe||0)+1;benutzt(s,'schiff');w.pause=q.nr<2?45:300;const y=Math.max(150,LICHT[1]-sicht(s)-60);h.st='geht';h.p=0;h.P=glatt(teile([[h.x,h.y],[130,1150],[260,1150],[430,1130],[455,900],...(y<520?[[575,690],[700,440],[720,y]]:[[470,y]])],14),9)}return}
 if(EIS)brich(w,h.x,h.y,62);let r=(h.st==='kommt'?125:150)*dt;while(r>0&&h.p<h.P.length-1){const n=h.P[h.p+1],d=dist(h.x,h.y,...n);if(d<=r){h.x=n[0];h.y=n[1];h.p++;r-=d}else{h.x+=(n[0]-h.x)*r/d;h.y+=(n[1]-h.y)*r/d;r=0}}
 const n=h.P[Math.min(h.P.length-1,h.p+4)];if(dist(h.x,h.y,...n)>5){let d=Math.atan2(n[1]-h.y,n[0]-h.x)-h.a;h.a+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,dt*2)}
 if(h.p>=h.P.length-1){if(h.st==='kommt')h.st='liegt';else w.schiff=null}}
// Ausgeladene Waren zählen für die Bestellung, sobald das Schiff bestellt hat
function liefere(s,fr,auto){const q=s.schiff;if(!q||!q.will)return null;const n=ertrag(s,fr,auto).n,o={};fr.forEach((k,i)=>{if(q.will[k]&&(q.hat[k]||0)<q.will[k]){q.hat[k]=Math.min(q.will[k],(q.hat[k]||0)+n[i]);o[k]=1}});return Object.keys(o)}
// Zeit ohne Spieler: Eine ganze Nacht bringt so viel wie 5 bis 15 Minuten Spielen, mehr mit jedem Kapitän und Lagerhaus.
// Mehr darf es nicht sein, sonst kauft der erste Morgen die ganze Stadt
function weg(s,sek){sek=Math.min(sek,(4+2*stufe(s,'lager'))*3600);if(sek<90)return null;const g=s.rate.map((r,j)=>Math.floor((r+(j?0:miete(s)))*(.01+.0035*kapitaene(s))*kraft(s,'nacht')*sek));g.forEach((x,j)=>{if(j===0)taler(s,x);else if(j===1)s.h+=x;else s.s+=x});return g[0]+g[1]+g[2]?g:null}
// ---------- Mehrere Häfen: jeder mit eigener Kasse und eigener Stadt ----------
const HF=['dorf','t','h','s','turm','plots','boote','rate','sum','fahrten','gefahren','schiff','schiffe','karte','werk','wa','darf','da'];
const neueKueste=s=>!!KUESTEN[s.kueste+1]&&!(s.haefen&&s.haefen[s.kueste+1]);// ist die nächste Küste noch unentdeckt?
// Erst mit fertigem Wahrzeichen geht die Reise weiter. darf: Wer die Karte schon vor den Wahrzeichen beisammen hatte, darf sofort
// Vom ersten Hafen darf man schon früher los. Dafür muss sein Wahrzeichen fertig sein, bevor es zur dritten Küste geht
const FRUEH=2,fertig=s=>s.turm===4&&((s.werk||0)>4||!!s.darf)&&(s.karte||0)>=STUECKE&&neueKueste(s);
const offenDaheim=s=>!!s.frueh&&((s.kueste===1?s:s.haefen[1]||{}).werk||0)<5;
const bereit=s=>s.kueste===1&&s.turm===4&&(s.werk||0)>=FRUEH&&(s.karte||0)>=STUECKE&&neueKueste(s)||fertig(s)&&!offenDaheim(s);
// Wohin man zwischendurch zurücksoll: heim zum halben Wahrzeichen, danach wieder zur neuesten Küste
const zurueck=s=>!s.frueh?0:s.kueste>1?fertig(s)&&offenDaheim(s)?1:0:offenDaheim(s)?0:s.haefen[2]&&!s.haefen[3]?2:0;
// Wie viel die anderen Häfen schicken: 1 = eine voll ausgebaute Stadt
const nachschub=s=>Object.values(s.haefen||{}).reduce((a,h)=>a+summe(h)/24,0);
function segle(s,k){if(k===s.kueste||!KUESTEN[k]||!s.haefen[k]&&!(k===s.kueste+1&&bereit(s)))return false;const a={at:Date.now()},n=s.haefen[k]||Object.assign(fresh(),{t:Math.round(25*(KUESTEN[k].q?KUESTEN[KUESTEN[k].art].f*KUESTEN[k].q:KUESTEN[k].f)*(k>NAH?4:1)),h:k>NAH?12:4,boote:[{kap:1}]});if(s.kueste===1&&k===2&&!s.haefen[2]&&(s.werk||0)<5&&!s.darf)s.frueh=1;HF.forEach(f=>{a[f]=s[f];s[f]=n[f]});s.haefen[s.kueste]=a;delete s.haefen[k];s.kueste=k;kueste(k);anpassen(s);s.wunsch=null;s.at=n.at||Date.now();delete s.nebel;return true}
// Vorschau beim Malen: was sammelt das Boot auf diesem Weg ein, in dieser Reihenfolge
function vorschau(s,w,i,P){const c=cap(s,i),o=[],F=teile(P.length>1?P:[P[0],P[0]],8),gem=new Set();let n=ladung(w.boote[i].fr);for(const b of BANK)b.vor=0;if(EIS){for(const p of EIS.P)p.vor=0;for(const p of F){const q=scholle(...p);if(q)q.vor=1}}for(const p of F){for(const b of BANK)if(bojeDa(s,b)&&dist(p[0],p[1],...b.B)<BOJE)b.vor=1;for(const d of w.dinge)if(!gem.has(d)&&zeig(s,d)&&dist(p[0],p[1],d.x,d.y)<FANG(d.k)&&(n<c||LEICHT(d.k))){gem.add(d);o.push(d);if(!LEICHT(d.k))n++}}return o}
const api={abenteuerEnde,kennt,neuGerade:s=>Object.keys(NEUES).find(k=>s.neu&&s.neu[k]===1),wunschDa,staffeln,WUENSCHE,truheAuf,flascheAuf,LICHTART:'tag',SPIEGEL:false,get NR(){return NR},NAH,WERK,WERKE,bauWerk,ganz,WSCHRITTE,teileVon,weiter,kosten,PFADE,pfadStufe:pfad_,sterneFrei:frei_,verdient,kraft,pfadBau,kannPfad,sterne,STERN,FISCHE,SELTEN,FEST:DORF.FEST,BAUM,FELS,BROCKEN,ARBEIT,TEMPO,menge,fest,platzFuer,anpassen,nachtragen,BANK,BRENNT,zuBank,bojeDa,licht,KUESTEN,STUECKE,get KU(){return KU},kueste,STROM,strom,abtrieb,neueKueste,bereit,zurueck,nachschub,segle,LEICHT,W,H,KAI,INS,STEG,PLATZ,LICHT,NEBEL,BOOTE,PLOTS,HAUS,TURM,MENGE,FANG,JE_TAG,heute,lohnSchiff,ANKER,KAPITAEN,nutzen,REIHE,offen,freier,kapitaene,heuer,ertrag,erloes,fein,ladung,ziel,dist,sicht,hell,frei,schieb,klar,pfad,laenge,muehe,EIS:null,STURM:null,STURMR,sturmOrt,imSturm,scholle,zu,teile,fahrbar,fresh,stufe,wert,cap,leute,miete,zins,summe,kann,wahl,bau,bauTurm,lohn,welt,bootNeu,zeig,schick,tick,weg,vorschau};
kueste(1);
if(typeof module!=='undefined')module.exports=api;else root.ProbeCore=api;
})(this);
