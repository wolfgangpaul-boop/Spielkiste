// Hafen in 3D: Regeln und Wege ohne Bild und Ton. Läuft im Browser (ProbeCore) und in Node (Rechenspieler).
// Jede Fahrt wird neu gemalt. Im Meer liegt nur wenig, was eingesammelt ist, ist weg, Neues taucht woanders auf.
// Gleiches direkt hintereinander zählt immer mehr (Kette), der Laderaum ist knapp. Dadurch kommt es auf den Weg an.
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
const PLOTS=[[212,1556],[436,1530],[676,1538],[890,1562],[226,1722],[452,1704],[690,1716],[906,1742]];
// was = ein Satz dazu, wofür das Haus gut ist, und einer dazu, was der Ausbau besser macht
const HAUS={
 saege:{n:'Sägewerk',c:[[20,3,0],[600,45,18],[6000,200,90]],v:[1,2,3,5],was:['Macht aus Baumstämmen Holz.','Sägt jeden Stamm noch besser aus.']},
 markt:{n:'Fischmarkt',c:[[70,9,0],[800,50,28],[7500,200,100]],v:[1,1.6,2.4,3.5],was:['Hier verkaufst du Fisch für Taler.','Dein Fisch verkauft sich noch besser.']},
 wohn:{n:'Wohnhaus',viele:1,c:[[160,18,6],[950,60,36],[7000,210,110]],v:[0,2,4,7],was:['Hier ziehen Leute ein und zahlen Miete.','Hier haben noch weitere Mieter Platz.']},
 lager:{n:'Lagerhaus',c:[[120,16,0],[1200,75,44],[9000,240,125]],v:[0,2,4,7],was:['Deine Boote können mehr laden.','Deine Boote können noch mehr laden.']},
 werft:{n:'Werft',c:[[260,30,12],[2200,110,75],[15000,330,180]],v:[0,1,2,3],was:['Baut dir ein neues Boot.','Baut dir ein noch größeres Boot.']},
 raeu:{n:'Räucherei',c:[[420,40,22],[2600,110,90],[12000,280,150]],v:[1,2,3,5],was:['Macht Thunfisch viel wertvoller.','Macht Thunfisch noch wertvoller.']}};
const TURM={n:'Leuchtturm',c:[[40,8,0],[380,36,14],[2500,105,75],[13000,290,180]]};
const GRUND={H:{},T:null,K:null};
const KAPITAEN=[{n:'Kapitän Hein',c:[140,0,0]},{n:'Kapitänin Jette',c:[1000,0,0]},{n:'Kapitän Ole',c:[4200,0,0]},{n:'Kapitänin Wiebke',c:[12000,0,0]}];
const REIHE=[2,0,1,3,5,6,4,7],PLATZ0=PLOTS.map(p=>p.slice());// in dieser Folge werden Bauplätze frei
const MIETE=.3;
// Wo etwas auftaucht: [x0,y0,x1,y1]. Wie viel davon gleichzeitig da ist, je Leuchtturmstufe
// Mit jeder Leuchtturmstufe kommt genau eine Sorte dazu
const ORT={hering:[290,830,800,1210],holz:[290,840,720,1190],stein:[150,700,440,910],thun:[430,440,740,680],perle:[110,430,330,680],truhe:[560,150,960,480]};
const MENGE={hering:[3,3,3,3,4],holz:[3,3,3,3,4],stein:[0,3,3,3,4],thun:[0,0,3,3,4],perle:[0,0,0,3,3],truhe:[0,0,0,0,2]};
const ANFANG=[['hering',405,1160],['hering',505,1115],['hering',605,1080],['holz',470,1000],['holz',560,960],['holz',655,985]];
// ---------- Dorf: Häuser mit Berufen ----------
const DORF={
 REIHE:[2,4,1,7,3,5,6,0],PLOTS:{4:[280,1698],5:[463,1704],6:[682,1716],7:[838,1710]},FEST:{saege:4,stein:7},// Holzfäller wohnen am Wald, Steinhauer am Fels
 TOR:{barsch:'markt',thun:'raeu',perle:'werft'},
 HAUS:{
  saege:{n:'Holzfällerhütte',ein:'eine Holzfällerhütte',c:[[25,0,0],[380,16,4],[9000,80,40]],v:[0,2,3,4],was:['Hier wohnt ein Holzfäller. Er holt Holz aus dem Wald.','Noch ein Holzfäller zieht ein.']},
  markt:{n:'Fischmarkt',ein:'einen Fischmarkt',c:[[40,2,0],[900,24,12],[12000,95,50]],v:[1,1.6,2.4,3.5],was:['Hier verkaufst du Fisch für Taler. Auch Rotbarsch ist gefragt.','Dein Fisch verkauft sich noch besser.']},
  stein:{n:'Steinbruch',ein:'einen Steinbruch',c:[[90,6,0],[700,26,8],[9500,85,40]],v:[0,1,2,3],was:['Hier klopft ein Steinhauer Steine aus dem Fels.','Noch ein Steinhauer fängt an.']},
  wohn:{n:'Wohnhaus',ein:'ein Wohnhaus',viele:1,c:[[170,9,3],[1000,30,16],[13000,95,50]],v:[0,2,4,7],was:['Hier ziehen Leute ein und zahlen Miete.','Hier haben noch weitere Mieter Platz.']},
  lager:{n:'Lagerhaus',ein:'ein Lagerhaus',c:[[170,9,2],[1500,36,20],[16000,110,60]],v:[0,2,4,7],was:['Deine Boote können mehr laden.','Deine Boote können noch mehr laden.']},
  werft:{n:'Werft',ein:'eine Werft',c:[[320,14,6],[3200,50,32],[24000,140,80]],v:[0,1,2,3],was:['Baut dir ein neues Boot und findet Perlen.','Baut dir ein noch größeres Boot.']},
  raeu:{n:'Räucherei',ein:'eine Räucherei',c:[[550,18,10],[4200,52,38],[20000,125,70]],v:[1,2,3,5],was:['Räuchert Thunfisch. Dafür zahlen alle gern.','Macht Thunfisch noch wertvoller.']}},
 TURM:[[70,4,0],[520,16,6],[4200,48,32],[22000,130,75]],KAP:[[0,0,0],[450,0,0],[3000,0,0],[11000,0,0]],
 FADEN:['saege1','markt1','t1','stein1','lager1','saege2','t2','werft1','k2','raeu1','stein2','markt2','wohn2','t3','lager2','werft2','k3','raeu2','saege3','stein3','t4','markt3','werft3','k4','raeu3','lager3','wohn3']};
// Arbeitsplätze: Bäume im Wald links vorn, Stellen am Fels rechts vorn. Zeiten in Sekunden, tempo = Schritte je Sekunde
const BAUM=[[214,1640],[176,1672],[132,1650],[212,1700],[150,1712],[190,1746],[122,1760],[232,1774],[168,1794],[96,1700]],FELS=[[932,1660],[940,1710],[908,1750],[972,1690],[960,1754]];
const ARBEIT={saege:{k:'holz',O:BAUM,zeit:3.6,ab:1.6,wuchs:20},stein:{k:'stein',O:FELS,zeit:4.4,ab:1.6,wuchs:0}},TEMPO=52,JE_MIN=5.4;// so oft liefert einer in der Minute
// ---------- Küsten ----------
const kopie=o=>JSON.parse(JSON.stringify(o)),STUECKE=5;// so viele Kartenstücke zeigen den Weg zur nächsten Küste
const KUESTEN=[null,
 {n:'Fischerhafen',f:1,edel:'thun',dorf:1,INS:kopie(INS),ORT:{hering:[290,830,800,1210],barsch:[290,800,760,1130],thun:[430,440,740,680],perle:[110,430,330,680],truhe:[560,150,960,480]},
  MENGE:{hering:[4,4,4,4,4],barsch:[0,3,3,3,4],thun:[0,0,3,3,4],perle:[0,0,0,3,3],truhe:[0,0,0,0,1]},ANFANG:[['hering',405,1160],['hering',505,1115],['hering',605,1080],['hering',560,985]],STROM:[],RINNE:[[430,1240],[480,1110],[490,990],[505,860],[560,720]]},
 {n:'Klippenhafen',f:2.4,edel:'hummer',RINNE:[[430,1240],[540,1090],[565,900],[545,740]],INS:[[212,892,186,96],[905,898,178,84],[885,1172,180,84],[775,640,112,52],[330,400,216,98]],
  STROM:[{b:62,P:[[1160,1030],[960,1034],[800,1022],[660,984],[540,1002],[420,1052],[270,1092],[-60,1090]]},{b:62,P:[[470,900],[500,800],[560,690],[600,560],[625,420],[640,200],[640,40]]}],
  ORT:{hering:[250,1000,790,1215],holz:[430,850,720,1180],stein:[440,760,720,1080],hummer:[130,560,980,1060],perle:[650,440,985,800],truhe:[560,150,1040,560]},
  MENGE:{hering:[3,3,3,3,4],holz:[3,3,3,3,4],stein:[0,3,3,3,4],hummer:[0,0,3,3,4],perle:[0,0,0,3,3],truhe:[0,0,0,0,2]},
  ANFANG:[['hering',405,1165],['hering',500,1150],['hering',600,1140],['holz',500,968],['holz',610,965],['holz',700,1040]]},
 // Nebelbänke: P = Mitte und Ausdehnung, B = Leuchtboje am Rand, ab = Leuchtturmstufe, ab der die Boje schwimmt. Hering und Holz liegen immer frei
 {n:'Nebelinsel',f:6,edel:'bernstein',RINNE:[[430,1240],[470,1120],[430,970],[400,860],[440,700],[520,560]],INS:[[186,975,164,80],[912,800,176,88],[885,1172,180,84],[290,622,120,54],[770,318,232,100]],STROM:[],
  NEBEL:[{P:[585,775,122,76],B:[560,892],ab:1},{P:[165,790,128,66],B:[345,868],ab:2},{P:[840,565,165,84],B:[655,618],ab:3},{P:[330,360,165,112],B:[425,508],ab:4}],
  ORT:{hering:[290,1000,800,1215],holz:[380,930,740,1180],stein:[490,700,690,830],bernstein:[60,735,275,850],perle:[700,500,985,640],truhe:[200,280,470,440]},
  MENGE:{hering:[3,3,3,3,4],holz:[3,3,3,3,4],stein:[0,3,3,3,4],bernstein:[0,0,3,3,3],perle:[0,0,0,3,3],truhe:[0,0,0,0,2]},
  ANFANG:[['hering',405,1165],['hering',505,1120],['hering',605,1085],['holz',445,1015],['holz',535,990],['holz',628,980]]}];
let KU=1,BANK=[];// BANK: Nebelbänke der Küste. an = Sekunden, die ihre Boje noch leuchtet, vor = der gerade gemalte Weg zündet sie an
const setz=(o,n)=>{for(const k in o)delete o[k];Object.assign(o,kopie(n))},rund=v=>v>=1000?Math.round(v/100)*100:v>=200?Math.round(v/10)*10:Math.round(v);
const ALT={HAUS:kopie(HAUS),TURM:TURM.c,KAP:KAPITAEN.map(k=>k.c)},REIHE0=REIHE.slice();let D=null;// D: Dorfregeln, wenn die Küste sie hat
function kueste(k){const K=KUESTEN[k];KU=k;D=K.dorf?DORF:null;{const q=D||ALT;setz(HAUS,q.HAUS);GRUND.H={};for(const h in HAUS)GRUND.H[h]=q.HAUS[h].c;GRUND.T=q.TURM;GRUND.K=q.KAP;REIHE.splice(0,9,...(D?D.REIHE:REIHE0));PLATZ0.forEach((p,i)=>PLOTS[i]=(D&&D.PLOTS[i]||p).slice())}INS.splice(0,9,...kopie(K.INS));ANFANG.splice(0,99,...kopie(K.ANFANG));setz(ORT,K.ORT);setz(MENGE,K.MENGE);STROM=api.STROM=K.STROM;RINNE=teile(K.RINNE,20);BANK=api.BANK=(K.NEBEL||[]).map(b=>({P:b.P,B:b.B,ab:b.ab,an:0,vor:0}));GR=null;const p=c=>c.map(v=>rund(v*K.f));for(const h in HAUS)HAUS[h].c=GRUND.H[h].map(p);TURM.c=GRUND.T.map(p);KAPITAEN.forEach((q,i)=>q.c=p(GRUND.K[i]));
 if(!D)HAUS.raeu.n=['Räucherei','Hummerküche','Schleiferei'][k-1];if(!D)HAUS.raeu.was=['viel','noch'].map(v=>`Macht ${WARE[K.edel]} ${v} wertvoller.`)}
const WARE={thun:'Thunfisch',hummer:'Hummer',bernstein:'Bernstein'};
const dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
// Strömung an einer Stelle: Richtung und Stärke (0 bis 1), am Rand sanft auslaufend
function strom(x,y){let o=null;for(const q of STROM)for(let i=1;i<q.P.length;i++){const[a,b]=q.P[i-1],[c,d]=q.P[i],l=dist(a,b,c,d),t=Math.max(0,Math.min(1,((x-a)*(c-a)+(y-b)*(d-b))/l/l)),e=dist(x,y,a+(c-a)*t,b+(d-b)*t);if(e<q.b){const k=Math.min(1,(1-e/q.b)*2);if(!o||k>o[2])o=[(c-a)/l,(d-b)/l,k]}}return o}
const DRIFT=62,abtrieb=(x,y)=>{const q=strom(x,y);return q?[x+q[0]*q[2]*DRIFT,y+q[1]*q[2]*DRIFT]:[x,y]};
const LEICHT=k=>k==='gold'||k==='kiste';// belegt keinen Platz im Laderaum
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
const fresh=()=>({v:1,kueste:1,haefen:{},karte:0,t:12,h:0,s:0,turm:0,plots:[null,null,{id:'wohn',l:1,eig:1},null,null,null,null,null],boote:[{}],rate:[0,0,0],zeit:0,at:Date.now()});
const stufe=(s,id)=>s.plots.reduce((m,p)=>p&&p.id===id?Math.max(m,p.l):m,0);
const wert=(s,id)=>HAUS[id].v[stufe(s,id)];
const cap=(s,i)=>BOOTE[i].cap+wert(s,'lager');
const leute=s=>s.plots.reduce((a,p)=>a+(p&&p.id==='wohn'?HAUS.wohn.v[p.l]:0),0);
// Fietes eigene Hütte (eig) bringt keine Miete. Erst Häuser, in die andere Leute ziehen, zahlen: jedes für sich alle TAKT Sekunden
const TAKT=6,zins=(s,i)=>{const p=s.plots[i];return p&&p.id==='wohn'&&!(p.eig&&p.l<2)?HAUS.wohn.v[p.l]*MIETE*(1+.5*s.turm):0};
const miete=s=>s.plots.reduce((a,_,i)=>a+zins(s,i),0);
const summe=s=>s.plots.reduce((a,p)=>a+(p?p.l:0),0);
const offen=(s,i)=>!!s.plots[i]||REIHE.indexOf(i)<=summe(s);
const fest=i=>D?Object.keys(D.FEST).find(id=>D.FEST[id]===i):undefined;// Plätze am Wald und am Fels gehören zu einem bestimmten Haus
const freier=s=>{const i=REIHE.find(i=>!s.plots[i]&&offen(s,i)&&!fest(i));return i==null?-1:i};
const platzFuer=(s,id)=>{if(!D||D.FEST[id]==null)return freier(s);const i=D.FEST[id];return!s.plots[i]&&offen(s,i)?i:-1};
// Wie viel von einer Sorte gleichzeitig im Meer ist. Im Dorf muss erst das Haus stehen, das sie braucht
const menge=(s,k)=>D&&D.TOR[k]&&!stufe(s,D.TOR[k])?0:MENGE[k][s.turm];
const leuteIn=(s,id)=>stufe(s,id),jeMinute=(s,id)=>leuteIn(s,id)*HAUS[id].v[stufe(s,id)]*JE_MIN;
// Was ein Ausbau bringt: Überschrift, Wert jetzt und Wert danach (ohne nächste Stufe nur jetzt). Gerechnet wird mit den echten Regeln
function nutzen(s,i){const p=i==='t'?null:s.plots[i],voll=p?p.l>=3:s.turm>=4,n=voll?null:Object.assign({},s,p?{plots:s.plots.map((q,j)=>j===i?Object.assign({},q,{l:q.l+1}):q)}:{turm:s.turm+1});
 const o=(t,b,f)=>({t,b,a:f(s),n:n&&f(n)}),min=f=>s=>Math.round(f(s)*60),edel=KUESTEN[KU].edel;
 if(!p){const da=s=>Object.keys(MENGE).filter(k=>menge(s,k));return{da:da(s),neu:n?da(n).filter(k=>!menge(s,k)):[],m:miete(s)?o('Miete jede Minute','taler',min(miete)):null}}
 switch(p.id){case'stein':return o('Steine jede Minute','block',s=>Math.round(jeMinute(s,'stein')));case'saege':return D?o('Holz jede Minute','bretter',s=>Math.round(jeMinute(s,'saege'))):o('Ein Baumstamm bringt','bretter',s=>lohn(s,'holz')[1]);case'markt':return o('Ein Hering bringt','taler',s=>lohn(s,'hering')[0]);case'wohn':return o('Miete jede Minute','taler',min(s=>zins(s,i)));
 case'lager':return o('Platz auf all deinen Booten','fracht',s=>s.boote.reduce((a,_,j)=>a+cap(s,j),0));case'raeu':return o(`Ein ${edel==='bernstein'?'Stück Bernstein':WARE[edel]} bringt`,'taler',s=>lohn(s,edel)[0]);
 case'werft':return{t:voll?'Dein größtes Boot':'Dein nächstes Boot',boot:1,a:stufe(s,'werft'),n:n&&stufe(n,'werft')}}}
const kapitaene=s=>s.boote.reduce((a,b)=>a+(b.kap?1:0),0);
const kann=(s,c)=>!!c&&s.t>=c[0]&&s.h>=c[1]&&s.s>=c[2];
const zahl=(s,c)=>{s.t-=c[0];s.h-=c[1];s.s-=c[2]};
// Im Dorf bleibt für jedes Haus, das es nur einmal gibt, ein Platz frei
const wahl=(s,i)=>{if(!D)return Object.keys(HAUS).filter(id=>HAUS[id].viele||!stufe(s,id));const f=i==null?null:fest(i);if(f)return stufe(s,f)?[]:[f];
 const L=Object.keys(HAUS).filter(id=>!HAUS[id].viele&&!stufe(s,id)&&(i==null||D.FEST[id]==null)),n=L.filter(id=>D.FEST[id]==null).length;if(s.plots.filter((p,j)=>!p&&!fest(j)).length>n)L.push('wohn');return L};
function bau(s,i,id){const p=s.plots[i],l=p?p.l:0;id=p?p.id:id;if(!p&&(!offen(s,i)||!wahl(s,i).includes(id)))return false;const c=HAUS[id].c[l];if(!kann(s,c))return false;zahl(s,c);s.plots[i]=Object.assign({},p,{id,l:l+1});
 while(s.boote.length<1+stufe(s,'werft'))s.boote.push({});return true}
function heuer(s,i){const b=s.boote[i],c=KAPITAEN[i].c;if(!b||b.kap||!kann(s,c))return false;zahl(s,c);b.kap=1;return true}
function bauTurm(s){const c=TURM.c[s.turm];if(!kann(s,c))return false;zahl(s,c);s.turm++;return true}
function lohn(s,k){switch(k){case'hering':return[Math.round(5*wert(s,'markt')),0,0];case'barsch':return[Math.round(9*wert(s,'markt')),0,0];case'thun':return[Math.round(16*wert(s,'markt')*wert(s,'raeu')),0,0];
 case'hummer':return[Math.round(30*wert(s,'markt')*wert(s,'raeu')),0,0];
 case'bernstein':return[Math.round(52*wert(s,'markt')*wert(s,'raeu')),0,0];
 case'kiste':{const f=nachschub(s)*(1+s.turm);return[Math.round(50*f),Math.round(5*f),s.turm?Math.round(2.4*f):0]}
 case'perle':return[45*(1+s.turm*.5),0,0];case'truhe':return[260*(s.turm-1),0,0];case'gold':return[Math.round(25*Math.pow(2,s.turm)*wert(s,'markt')),0,0];
 case'holz':return[0,D?HAUS.saege.v[Math.max(1,stufe(s,'saege'))]:wert(s,'saege'),0];case'stein':return D?[0,0,HAUS.stein.v[Math.max(1,stufe(s,'stein'))]]:[0,0,1+(s.turm>2?1:0)+(s.turm>3?1:0)]}}
// Ladung auswerten: Gleiches hintereinander zählt erst einfach, dann doppelt, dann dreifach. Gold gehört nicht zur Ladung und stört keine Kette
const KETTE=3;
function ertrag(s,fr,auto){const g=[0,0,0],n=[];let k=null,z=0;for(const f of fr){const l=lohn(s,f);let m=1;if(!LEICHT(f)&&!auto){z=f===k?Math.min(KETTE,z+1):1;k=f;m=z}n.push(m);for(let j=0;j<3;j++)g[j]+=l[j]*m}return{g,n}}
const ladung=fr=>fr.reduce((a,k)=>a+(LEICHT(k)?0:1),0);
// Nächstes Ziel: ein roter Faden, von dem man jederzeit abweichen darf
const FADEN=['saege1','t1','markt1','k1','lager1','t2','werft1','saege2','k2','raeu1','markt2','t3','lager2','werft2','k3','wohn2','raeu2','saege3','t4','markt3','werft3','k4','raeu3','lager3','wohn3'];
function ziel(s){for(const f of D?D.FADEN:FADEN){const id=f.slice(0,-1),l=+f.slice(-1);if(id==='t'){if(s.turm<l)return{id,i:'t',l,c:TURM.c[l-1]};continue}if(id==='k'){const b=s.boote[l-1];if(b&&!b.kap)return{id,i:'b'+(l-1),l:1,c:KAPITAEN[l-1].c};continue}if(stufe(s,id)>=l)continue;let i=s.plots.findIndex(p=>p&&p.id===id&&p.l===l-1);if(i<0)i=platzFuer(s,id);if(i>=0)return{id,i,l,c:HAUS[id].c[l-1]}}
 let b=null;s.plots.forEach((p,i)=>{if(p&&p.l<3){const c=HAUS[p.id].c[p.l];if(!b||c[0]<b.c[0])b={id:p.id,i,l:p.l+1,c}}else if(!p&&offen(s,i)&&!fest(i)&&(!b||b.c[0]>50))b={id:'wohn',i,l:1,c:HAUS.wohn.c[0]}});return b}
// ---------- Laufendes Spiel (nicht gespeichert): Dinge im Meer und fahrende Boote ----------
function welt(s,rnd){rnd=rnd||Math.random;const w={rnd,z:0,dinge:[],ort:{},nach:{},boote:[],gold:50,ev:[],arb:[],baum:BAUM.map(()=>1)};
 if(!s.fahrten&&!s.turm)for(const[k,x,y]of ANFANG)w.dinge.push({k,x,y,da:1});else for(const k in MENGE)for(let i=0;i<menge(s,k);i++)neues(s,w,k);
 s.boote.forEach((b,i)=>bootNeu(s,w,i));return w}
// Etwas Neues taucht auf: Gleiches liegt beisammen, zwischen den Gruppen bleibt Platz zum Durchfahren.
// Ist eine Gruppe leer gesammelt, sucht sie sich eine neue Stelle möglichst weit weg von den anderen
const inRinne=(x,y)=>RINNE.some(p=>dist(x,y,...p)<BREIT);
// Dicht hinter einer Insel sieht man nichts, an der zweiten Küste sind die Klippen höher
const versteckt=(x,y)=>[30,60,KU===2?95:75].some(t=>y+t<TIEF-60&&INS.some(([a,b,c,d])=>{const u=(x-a)/c,v=(y+t-b)/d;return u*u+v*v<1}));
// Was unter den Nebel gehört, liegt ganz darunter, alles andere mit Abstand daneben. Bojen bleiben frei
const passt=(k,x,y)=>{if(!BANK.length)return true;const i=zuBank(x,y),o=ORT[k],m=zuBank((o[0]+o[2])/2,(o[1]+o[3])/2);return i===m&&BANK.every((b,j)=>dist(x,y,...b.B)>72&&(j===i||Math.hypot((x-b.P[0])/(b.P[2]+45),(y-b.P[1])/(b.P[3]+45))>1))};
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
// Der Kapitän hält sich an den gemalten Weg und steuert der Reihe nach an, was höchstens NAEHE davon entfernt liegt
const NAEHE=135;
// Im Dorf sucht sich der Kapitän jedes Mal selbst etwas aus: eine andere Sorte als zuletzt, dann was auf dem Weg liegt
function suche(s,w,i){const L=w.dinge.filter(d=>zeig(s,d)&&!(d.fuer!=null&&d.fuer!==i&&w.boote[d.fuer].st==='faehrt')),b=w.boote[i],K=[...new Set(L.map(d=>d.k))].filter(k=>!LEICHT(k)),A=K.length>1?K.filter(k=>k!==b.art):K;if(!A.length)return[];
 const g=A.map(k=>1+Math.sqrt(lohn(s,k)[0]));let u=w.rnd()*g.reduce((a,v)=>a+v,0),k=A[A.length-1];for(let j=0;j<A.length;j++)if((u-=g[j])<0){k=A[j];break}b.art=k;
 const o=[],nimm=Math.max(3,Math.round(cap(s,i)*(.65+.35*w.rnd())));let p=PLATZ[i],l=0,R=L.slice(),M=R.filter(d=>d.k===k);let d=M[Math.floor(w.rnd()*M.length)];while(d&&ladung(o.map(d=>d.k))<nimm){const q=schieb(d.x,d.y,s),e=laenge(pfad(p,q));R=R.filter(x=>x!==d);if(l+e<=BOOTE[i].weit){l+=e;p=q;o.push(d)}
  d=null;let m=330;for(const x of R){const e=dist(...p,x.x,x.y)*(x.k===k?.7:1.15);if(e<m){m=e;d=x}}}return o}
function kurs(s,w,i){if(D)return suche(s,w,i);const W=s.boote[i].weg||[PLATZ[i],[PLATZ[i][0],1000]],L=[],nahW=(x,y)=>{let m=NAEHE,k=-1;W.forEach((p,j)=>{const q=dist(...p,x,y);if(q<m){m=q;k=j}});return k},an=BANK.map(b=>bojeDa(s,b)&&b.an<12?nahW(...b.B):-1);for(const d of w.dinge){const bk=zuBank(d.x,d.y);if(!(zeig(s,d)||bk>=0&&d.da&&an[bk]>=0&&licht(s,d.x,d.y,36))||d.fuer!=null&&d.fuer!==i&&w.boote[d.fuer].st==='faehrt')continue;const k=nahW(d.x,d.y);if(k>=0)L.push([bk>=0&&an[bk]>=0?Math.max(k,an[bk]+.5):k,d])}
 // Bojen am Weg zündet der Kapitän vorher an, wenn darunter etwas für ihn liegt
 an.forEach((k,i)=>{if(k>=0&&L.some(([,d])=>zuBank(d.x,d.y)===i))L.push([k,{x:BANK[i].B[0],y:BANK[i].B[1]+34,boje:1}])});
 L.sort((a,b)=>a[0]-b[0]);const o=[];let p=PLATZ[i],l=0,n=0;for(const[,d]of L){if(n>=cap(s,i))break;const q=schieb(d.x,d.y,s),e=laenge(pfad(p,q));if(l+e>BOOTE[i].weit)continue;l+=e;p=q;o.push(d);if(!d.boje)n++}while(o.length&&o[o.length-1].boje)o.pop();return o}
function wasser(w,s){for(let i=0;i<40;i++){const x=200+w.rnd()*690,y=140+w.rnd()*1080;if(frei(x,y)&&hell(s,x,y,90)&&w.dinge.every(d=>dist(x,y,d.x,d.y)>70))return[x,y]}return[500,1150]}
const FANG=k=>k==='stein'||k==='truhe'?46:36;
function tick(s,w,dt){w.z+=dt;for(const b of BANK)b.an=Math.max(0,b.an-dt);schiffe(s,w,dt);s.zeit+=dt;
 s.plots.forEach((_,i)=>{const m=zins(s,i),u=w.z+i*.8;if(m&&Math.floor(u/TAKT)!==Math.floor((u-dt)/TAKT)){const g=Math.round(m*TAKT);s.t+=g;w.ev.push({e:'miete',p:i,g})}});
 w.dinge=w.dinge.filter(d=>d.da);for(const k in MENGE){const n=w.dinge.reduce((a,d)=>a+(d.k===k?1:0),0);if(n>=menge(s,k))w.nach[k]=0;else if((w.nach[k]=(w.nach[k]||0)+dt)>(k==='truhe'?50:k==='perle'?9:3.2)/(1+.3*kapitaene(s))){w.nach[k]=0;neues(s,w,k)}}
 const gd=w.dinge.find(d=>d.k==='gold');if(gd){gd.rest-=dt;if(gd.rest<=0)gd.da=0}else if((w.gold-=dt)<=0&&s.fahrten>4){const[x,y]=wasser(w,s);w.dinge.push({k:'gold',x,y,da:1,rest:24,neu:w.z});w.gold=75+w.rnd()*50;w.ev.push({e:'gold'})}
 if(!w.dinge.some(d=>d.k==='kiste')&&nachschub(s)&&(w.kiste=(w.kiste==null?14:w.kiste)-dt)<=0){const[x,y]=wasser(w,s);w.dinge.push({k:'kiste',x,y,da:1,neu:w.z});w.kiste=60+w.rnd()*30}
 for(const b of w.boote){const B=BOOTE[b.i];if(b.st==='liegt'){let d=-Math.PI/2-b.a;d=Math.atan2(Math.sin(d),Math.cos(d));b.a+=d*Math.min(1,dt*3);if(s.boote[b.i].kap&&!w.halt){b.warte=(b.warte||0)+dt;if(b.warte>2.5&&(b.warte*2|0)!==((b.warte-dt)*2|0)){const L=kurs(s,w,b.i);if(L.length>(D&&s.turm?1:2)||L.length&&b.warte>(D?4:7)){for(const d of L)d.fuer=b.i;schick(s,w,b.i,L.map(d=>[d.x,d.y]),1)}}}continue}if(w.still===b.i)continue;
  let r=B.v*dt*(b.p>=b.sam?1.6:1);{const q=strom(b.x,b.y);if(q)r*=1+.5*q[2]*(q[0]*Math.cos(b.a)+q[1]*Math.sin(b.a))}while(r>0&&b.p<b.P.length-1){const q=b.P[b.p+1],d=dist(b.x,b.y,...q);if(d<=r){b.x=q[0];b.y=q[1];b.p++;r-=d}else{b.x+=(q[0]-b.x)*r/d;b.y+=(q[1]-b.y)*r/d;r=0}}
  const n=b.P[Math.min(b.P.length-1,b.p+3)];if(dist(b.x,b.y,...n)>4)b.ziel=Math.atan2(n[1]-b.y,n[0]-b.x);
  let da=(b.ziel||0)-b.a;da=Math.atan2(Math.sin(da),Math.cos(da));b.a+=da*Math.min(1,dt*6);
  BANK.forEach((q,k)=>{if(bojeDa(s,q)&&dist(b.x,b.y,...q.B)<BOJE){if(!q.an)w.ev.push({e:'boje',k});q.an=BRENNT}});
  if(b.p<b.sam)for(const d of w.dinge)if(d.da&&(ladung(b.fr)<cap(s,b.i)||LEICHT(d.k))&&dist(b.x,b.y,d.x,d.y)<FANG(d.k)&&hell(s,d.x,d.y,20,1)){d.da=0;b.fr.push(d.k);w.ev.push({e:'nimm',i:b.i,k:d.k,x:d.x,y:d.y,m:ertrag(s,b.fr,b.auto).n.pop()})}
  if(b.p>=b.P.length-1){const{g}=ertrag(s,b.fr,b.auto);s.t+=g[0];s.h+=g[1];s.s+=g[2];const an=liefere(s,b.fr,b.auto);if(b.fr.length)w.ev.push({e:'lade',i:b.i,fr:b.fr,g,an});s.sum=(s.sum||[0,0,0]).map((v,j)=>v+g[j]);b.fr=[];b.st='liegt';// Nach den ersten Fahrten kennt Fiete den Weg und fährt auch allein
   if(D&&b.i===0&&!s.boote[0].kap&&s.fahrten>1){s.boote[0].kap=1;w.ev.push({e:'kapda',i:0})}}}
 arbeiten(s,w,dt);
 // Ertrag je Sekunde merken (für die Zeit ohne Spieler)
 w.mess=(w.mess||0)+dt;if(w.mess>=60){const x=s.sum||[0,0,0];s.rate=s.rate.map((v,j)=>v?v*.6+.4*x[j]/w.mess:x[j]/w.mess);s.sum=[0,0,0];w.mess=0}}
// ---------- Leute mit Beruf: holen von allein Holz aus dem Wald und Stein aus dem Bruch ----------
const tuer=(i,n)=>[PLOTS[i][0]-26+n*24,PLOTS[i][1]+12];
function arbeiten(s,w,dt){if(!D)return;w.baum.forEach((g,i)=>{if(g<1)w.baum[i]=Math.min(1,g+dt/ARBEIT.saege.wuchs)});
 for(const id in ARBEIT){const A=ARBEIT[id],i=D.FEST[id],n=s.plots[i]&&s.plots[i].id===id?s.plots[i].l:0;for(let j=w.arb.filter(a=>a.id===id).length;j<n;j++){const[x,y]=tuer(i,j);w.arb.push({id,j,x,y,a:0,st:'wahl',t:.6+j*1.3,o:-1})}}
 for(const a of w.arb)for(let n=a.eil>0?2:1;n--;){const A=ARBEIT[a.id],i=D.FEST[a.id],T0=tuer(i,a.j),geh=(x,y)=>{const dx=x-a.x,dy=y-a.y,d=Math.hypot(dx,dy*1.36),r=TEMPO*dt;a.a=Math.atan2(dx,dy*1.36);if(d<=r){a.x=x;a.y=y;return true}a.x+=dx/d*r;a.y+=dy/d*r;return false};a.t-=dt;if(a.eil>0)a.eil-=dt;
  if(a.st==='wahl'){if(a.t>0)continue;const F=A.O.map((_,k)=>k).filter(k=>(a.id!=='saege'||w.baum[k]>=1)&&!w.arb.some(b=>b!==a&&b.id===a.id&&b.o===k)&&k!==a.alt);if(!F.length){a.t=.5;continue}a.o=F[Math.floor(w.rnd()*F.length)];a.st='hin'}
  else if(a.st==='hin'){const[x,y]=A.O[a.o];if(geh(x+(x>a.x?-17:17),y+7)){a.a=Math.atan2(x-a.x,-6);a.st='werk';a.t=A.zeit}}
  else if(a.st==='werk'){if(a.t<=0){if(a.id==='saege')w.baum[a.o]=0;w.ev.push({e:'ab',id:a.id,o:a.o,x:a.x});a.st='pause';a.t=a.id==='saege'?.9:.3}}
  else if(a.st==='pause'){if(a.t<=0){a.st='heim';a.last=A.k}}
  else if(a.st==='heim'){if(geh(...T0)){const g=lohn(s,A.k);s.h+=g[1];s.s+=g[2];s.sum=(s.sum||[0,0,0]).map((v,j)=>v+g[j]);const q=s.schiff,an=!!(q&&q.will&&q.will[A.k]&&(q.hat[A.k]||0)<q.will[A.k]);if(an)q.hat[A.k]=(q.hat[A.k]||0)+1;w.ev.push({e:'bringt',id:a.id,k:A.k,p:i,g,an});a.last=null;a.alt=a.o;a.o=-1;a.st='wahl';a.t=A.ab;a.a=0}}}}
// Ältere Spielstände ins Dorf übernehmen: Holzfäller an den Wald, Steinbruch an den Fels, ein drittes Wohnhaus wird zum Steinbruch
function anpassen(s){if(!D||s.dorf)return s;s.dorf=1;if(s.fahrten>1&&s.boote[0])s.boote[0].kap=1;const P=Array(8).fill(null),rest=[];s.plots.forEach((p,i)=>{if(!p)return;if(D.FEST[p.id]!=null)P[D.FEST[p.id]]=p;else if(!fest(i))P[i]=p;else rest.push(p)});
 for(const p of rest){const i=D.REIHE.find(i=>!P[i]&&!fest(i));if(i!=null)P[i]=p;else if(!P[7])P[7]={id:'stein',l:p.l}}s.plots=P;return s}
// ---------- Handelsschiffe: drei am Tag, jedes will bestimmte Waren. Was die Boote davon ausladen, zählt mit, Ketten zählen doppelt und dreifach ----------
const JE_TAG=3,heute=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const kommt=s=>s.turm>1&&stufe(s,'werft')>0;
function bestellung(s,rnd){const nr=s.schiff.nr,F=s.boote.reduce((a,_,i)=>a+cap(s,i),0),K=D?[...['hering','barsch','thun','perle'].filter(k=>menge(s,k)),'holz',...(stufe(s,'stein')?['stein']:[])]:['hering','holz','stein',KUESTEN[KU].edel],o={},n=Math.min(3,nr+1);if(!D&&s.turm>2)K.push('perle');for(let i=0;i<n;i++){const k=K.splice(Math.floor(rnd()*K.length),1)[0];o[k]=D&&(k==='holz'||k==='stein')?4+3*stufe(s,k==='holz'?'saege':'stein'):Math.max(3,Math.round(F*(1.1+.25*nr)/n*(k==='perle'?.35:k===KUESTEN[KU].edel?.8:1)))}return o}
const lohnSchiff=s=>{const g=[0,0,0];for(const k in s.schiff.will){const n=s.schiff.will[k],l=lohn(s,k);g[0]+=n*(l[0]+l[1]*(4+4*s.turm)+l[2]*(7+7*s.turm));g[1]+=n*l[0]?n*.5:0;g[2]+=n*l[0]?n*.3:0}return g.map((v,j)=>j?Math.round(v):Math.round(v/10)*10)};
function schiffe(s,w,dt){const q=s.schiff=s.schiff||{tag:'',nr:0},t=(w.tag&&w.tagz>w.z)?w.tag:(w.tagz=w.z+5,w.tag=api.heute());if(!kommt(s))return;if(q.tag!==t&&!q.will){q.tag=t;q.nr=0}
 let h=w.schiff;if(!h){if(q.will)h=w.schiff={x:ANKER[0],y:ANKER[1],a:-Math.PI/2,st:'liegt'};else if(q.nr<JE_TAG&&(w.pause=(w.pause==null?12:w.pause)-dt)<=0){const y=Math.max(150,LICHT[1]-sicht(s)+20),A=y<520?[[720,y],[700,440],[575,690]]:[[470,y]];q.will=bestellung(s,w.rnd);q.hat={};h=w.schiff={x:A[0][0],y,a:Math.PI/2,st:'kommt',p:0,P:glatt(teile([...A,[455,900],[440,1120],[300,1168],[190,1160],[130,1175],ANKER],14),9)};w.ev.push({e:'schiff'})}else return}
 if(h.st==='liegt'){let d=-Math.PI/2-h.a;h.a+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,dt*1.2);if(Object.keys(q.will).every(k=>(q.hat[k]||0)>=q.will[k])){const g=lohnSchiff(s);s.t+=g[0];s.h+=g[1];s.s+=g[2];const st=neueKueste(s)&&s.karte<STUECKE;if(st)s.karte++;w.ev.push({e:'schiffvoll',g,st});q.will=null;q.nr++;s.schiffe=(s.schiffe||0)+1;w.pause=35;const y=Math.max(150,LICHT[1]-sicht(s)-60);h.st='geht';h.p=0;h.P=glatt(teile([[h.x,h.y],[130,1150],[260,1150],[430,1130],[455,900],...(y<520?[[575,690],[700,440],[720,y]]:[[470,y]])],14),9)}return}
 let r=(h.st==='kommt'?125:150)*dt;while(r>0&&h.p<h.P.length-1){const n=h.P[h.p+1],d=dist(h.x,h.y,...n);if(d<=r){h.x=n[0];h.y=n[1];h.p++;r-=d}else{h.x+=(n[0]-h.x)*r/d;h.y+=(n[1]-h.y)*r/d;r=0}}
 const n=h.P[Math.min(h.P.length-1,h.p+4)];if(dist(h.x,h.y,...n)>5){let d=Math.atan2(n[1]-h.y,n[0]-h.x)-h.a;h.a+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,dt*2)}
 if(h.p>=h.P.length-1){if(h.st==='kommt')h.st='liegt';else w.schiff=null}}
// Ausgeladene Waren zählen für die Bestellung, sobald das Schiff bestellt hat
function liefere(s,fr,auto){const q=s.schiff;if(!q||!q.will)return null;const n=ertrag(s,fr,auto).n,o={};fr.forEach((k,i)=>{if(q.will[k]&&(q.hat[k]||0)<q.will[k]){q.hat[k]=Math.min(q.will[k],(q.hat[k]||0)+n[i]);o[k]=1}});return Object.keys(o)}
// Zeit ohne Spieler: Eine ganze Nacht bringt so viel wie 5 bis 15 Minuten Spielen, mehr mit jedem Kapitän und Lagerhaus.
// Mehr darf es nicht sein, sonst kauft der erste Morgen die ganze Stadt
function weg(s,sek){sek=Math.min(sek,(4+2*stufe(s,'lager'))*3600);if(sek<90)return null;const g=s.rate.map((r,j)=>Math.floor((r+(j?0:miete(s)))*(.01+.0035*kapitaene(s))*sek));g.forEach((x,j)=>{if(j===0)s.t+=x;else if(j===1)s.h+=x;else s.s+=x});return g[0]+g[1]+g[2]?g:null}
// ---------- Mehrere Häfen: jeder mit eigener Kasse und eigener Stadt ----------
const HF=['dorf','t','h','s','turm','plots','boote','rate','sum','fahrten','gefahren','schiff','schiffe','karte'];
const neueKueste=s=>!(s.haefen&&s.haefen[s.kueste+1]);// ist die nächste Küste noch unentdeckt?
const bereit=s=>s.turm===4&&(s.karte||0)>=STUECKE&&neueKueste(s);
// Wie viel die anderen Häfen schicken: 1 = eine voll ausgebaute Stadt
const nachschub=s=>Object.values(s.haefen||{}).reduce((a,h)=>a+summe(h)/24,0);
function segle(s,k){if(k===s.kueste||!KUESTEN[k]||!s.haefen[k]&&!(k===s.kueste+1&&bereit(s)))return false;const a={at:Date.now()},n=s.haefen[k]||Object.assign(fresh(),{t:60,h:12});HF.forEach(f=>{a[f]=s[f];s[f]=n[f]});s.haefen[s.kueste]=a;delete s.haefen[k];s.kueste=k;kueste(k);anpassen(s);s.at=n.at||Date.now();delete s.nebel;return true}
// Vorschau beim Malen: was sammelt das Boot auf diesem Weg ein, in dieser Reihenfolge
function vorschau(s,w,i,P){const c=cap(s,i),o=[],F=teile(P.length>1?P:[P[0],P[0]],8),gem=new Set();let n=ladung(w.boote[i].fr);for(const b of BANK)b.vor=0;for(const p of F){for(const b of BANK)if(bojeDa(s,b)&&dist(p[0],p[1],...b.B)<BOJE)b.vor=1;for(const d of w.dinge)if(!gem.has(d)&&zeig(s,d)&&dist(p[0],p[1],d.x,d.y)<FANG(d.k)&&(n<c||LEICHT(d.k))){gem.add(d);o.push(d);if(!LEICHT(d.k))n++}}return o}
const api={get D(){return D},BAUM,FELS,ARBEIT,TEMPO,menge,fest,platzFuer,anpassen,BANK,BRENNT,zuBank,bojeDa,licht,KUESTEN,STUECKE,get KU(){return KU},kueste,STROM,strom,abtrieb,neueKueste,bereit,nachschub,segle,LEICHT,W,H,KAI,INS,STEG,PLATZ,LICHT,NEBEL,BOOTE,PLOTS,HAUS,TURM,MENGE,FANG,JE_TAG,heute,lohnSchiff,ANKER,KAPITAEN,nutzen,REIHE,offen,freier,kapitaene,heuer,kurs,ertrag,ladung,ziel,dist,sicht,hell,frei,schieb,klar,pfad,laenge,teile,fahrbar,fresh,stufe,wert,cap,leute,miete,zins,summe,kann,wahl,bau,bauTurm,lohn,welt,bootNeu,zeig,schick,tick,weg,vorschau};
kueste(1);
if(typeof module!=='undefined')module.exports=api;else root.ProbeCore=api;
})(this);
