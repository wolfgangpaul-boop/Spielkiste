// Zwei Burgen, Rechenkern: Jeder Tipp stellt einen Soldaten vors Tor, kurz nach dem letzten Tipp stürmt der Trupp. Halten sammelt fortlaufend. Läuft auch in Node (Rechenspieler).
// Speer schlägt Reiter, Reiter schlägt Bogen, Bogen schlägt Speer. Wer durchkommt, stürmt ins Tor und reißt ein Stück Burg heraus.
(function(root){
'use strict';
const DT=1/30,VOLL=14,START=9,NACH=1.05,BEUTE=.5,WARTE=.9,PREIS=[1,2,1];// Gold: höchstens VOLL, je Sekunde kommt NACH dazu, je passend besiegtem Gegner BEUTE
// Türme stehen neben dem Weg und schießen. art 0 Pfeilturm, 1 Katapult (trifft im Umkreis). Ausbau bis Stufe 3 kostet je noch einmal den Preis
const TURM=[{preis:4,hp:60,dmg:4.2,cd:.75,reich:12,kreis:0},{preis:5,hp:70,dmg:8,cd:2.5,reich:14,kreis:3}],GEGEN_TURM=[1.3,.7,.8],TURMGOLD=4,NEBEN=6.9;
// Karten: Punkte des Wegs von der eigenen (links) zur gegnerischen Burg (rechts hinten). Gerechnet wird entlang des Wegs, x = Strecke ab der Mitte,
// z = Abstand von der Wegmitte. eck = Ecken bleiben eng (0 rund), gr = Größe von Karte und Gegnerburg, meine = Zahl der eigenen Bauplätze,
// seine = Plätze des Gegners als [Art, Stufe am Anfang]; Stufe 0 bebaut er erst während der Schlacht. Wo genau, sucht plaetze()
const WELTEN=[['wiese','Wiese'],['herbst','Herbst'],['winter','Winter'],['wueste','Wüste'],['vulkan','Vulkan']];
const KARTEN=[
 {name:'wiese1',titel:'Dorfweg',welt:'wiese',gr:1,P:[[-24,4],[-8,4],[8,-4],[24,-4]],eck:0,meine:1,seine:[]},
 {name:'wiese2',titel:'Hügelweg',welt:'wiese',gr:2,P:[[-29,10],[-18,10],[-11,-10],[1,-10],[7,6],[15,-10],[29,-10]],eck:0,meine:2,seine:[]},
 {name:'wiese3',titel:'Königsburg',welt:'wiese',gr:3,P:[[-33,-4],[-24,-4],[-18,14],[-8,14],[-2,-12],[8,-12],[12,2],[18,2],[22,-14],[33,-14]],eck:0,meine:3,seine:[[0,1],[0,0]]},
 {name:'herbst1',titel:'Waldrand',welt:'herbst',gr:1,P:[[-25,11],[-7,11],[-7,-9],[25,-9]],eck:1,meine:2,seine:[[0,1]]},
 {name:'herbst2',titel:'Schlucht',welt:'herbst',gr:2,P:[[-29,12],[-19,12],[-19,-10],[-4,-10],[-4,6],[10,6],[10,-11],[29,-11]],eck:1,meine:3,seine:[[1,1],[0,0]]},
 {name:'herbst3',titel:'Rotburg',welt:'herbst',gr:3,P:[[-33,14],[-22,14],[-22,-8],[-8,-8],[-8,13],[6,13],[6,-13],[33,-13]],eck:1,meine:3,seine:[[0,1],[1,0],[0,0]]},
 {name:'winter1',titel:'Schneepfad',welt:'winter',gr:1,P:[[-25,-3],[-16,-3],[-12,12],[-3,12],[3,-11],[25,-11]],eck:0,meine:2,seine:[[0,1],[1,0]]},
 {name:'winter2',titel:'Eissee',welt:'winter',gr:2,P:[[-29,-6],[-20,-6],[-15,13],[-2,15],[6,8],[3,-5],[10,-13],[29,-13]],eck:0,meine:3,seine:[[1,1],[0,0]]},
 {name:'winter3',titel:'Frostburg',welt:'winter',gr:3,P:[[-33,12],[-26,12],[-20,-12],[-10,-12],[-6,12],[4,12],[9,-4],[16,-4],[20,-15],[33,-15]],eck:0,meine:4,seine:[[0,1],[1,1],[0,0]]},
 {name:'wueste1',titel:'Oase',welt:'wueste',gr:1,P:[[-25,11],[-14,11],[-14,-2],[-1,-2],[-1,-12],[25,-12]],eck:1,meine:3,seine:[[0,1],[1,0]]},
 {name:'wueste2',titel:'Dünen',welt:'wueste',gr:2,P:[[-29,-8],[-17,-8],[-17,13],[-3,13],[-3,-3],[11,-3],[11,-14],[29,-14]],eck:1,meine:3,seine:[[0,1],[1,1],[0,0]]},
 {name:'wueste3',titel:'Sonnenburg',welt:'wueste',gr:3,P:[[-33,14],[-23,14],[-23,-2],[-13,-2],[-13,-14],[0,-14],[0,8],[12,8],[12,-12],[33,-12]],eck:1,meine:4,seine:[[0,1],[1,1],[0,0],[1,0]]},
 {name:'vulkan1',titel:'Aschefeld',welt:'vulkan',gr:2,P:[[-29,-9],[-19,-9],[-13,12],[-4,12],[2,-6],[10,-6],[15,-14],[29,-14]],eck:0,meine:3,seine:[[1,1],[0,1],[0,0]]},
 {name:'vulkan2',titel:'Glutpass',welt:'vulkan',gr:2,P:[[-29,13],[-20,13],[-20,-11],[-7,-11],[-7,12],[5,12],[5,-10],[29,-10]],eck:1,meine:4,seine:[[0,1],[1,1],[1,0]]},
 {name:'vulkan3',titel:'Feuerburg',welt:'vulkan',gr:3,P:[[-33,-6],[-25,-6],[-19,14],[-10,14],[-4,-13],[6,-13],[11,2],[17,2],[22,-14],[33,-14]],eck:0,meine:4,seine:[[0,1],[1,1],[0,0],[1,0]]}];
// Lieblingstruppe des Gegners je Karte (-1 keine): Er schickt sie oft und hat sie eine Stufe besser ausgerüstet. Wer dagegen ausbaut, kommt weiter
[-1,-1,1,2,0,1,2,0,1,0,2,1,2,1,0].forEach((a,i)=>KARTEN[i].lieb=a);
// ---------- Feldzug: Nach den festen Karten kommt für jede Schlacht eine neue, immer dieselbe zur selben Nummer. Jede fünfte ist eine Festung ----------
const wurf=n=>()=>{n=n+0x6D2B79F5|0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},festung=nr=>nr>KARTEN.length&&(nr-KARTEN.length)%5===0,gemischt={};
function neueKarte(nr){if(gemischt[nr])return gemischt[nr];const f=festung(nr),i=nr-KARTEN.length-1;let k;
 for(let v=0;v<300;v++){const z=wurf(nr*977+v*7919),gr=f?3:1+(z()*2.4|0),X=[25,29,33][gr-1],eck=z()<.5?1:0,n=2+(z()*[1.9,2.700,2.4][gr-1]+[0,.35,.75][gr-1]|0),innen=X-9,P=[];let o=n%2?1:-1,y=o*(4+z()*9);P.push([-X,y],[-innen,y]);
  // Hin und her quer über das Feld. Rechts vorn bleibt frei für die Knöpfe, die Gegnerburg liegt immer hinten
  for(let j=1;j<=n;j++){const x=-innen+(j-.5)*2*innen/n+(z()-.5)*3;o=-o;const y2=o>0?(x>1?Math.min(3,1+z()*2):7+z()*7):-(6+z()*8);if(eck)P.push([x,y],[x,y2]);else P.push([x-3,y],[x+3,y2]);y=y2}P.push([X,y]);
  const art=z()<.5?0:1,seine=[[art,1],[1-art,f?1:0]];if(gr>1)seine.push([art,f?1:0]);if(f)seine.push([1-art,0]);
  k={name:'f'+nr,titel:(f?'Festung ':'Schlacht ')+nr,welt:WELTEN[(i+(i/5|0))%5][0],gr,P,eck,meine:Math.min(4,1+gr),seine,lieb:z()*3|0,festung:f};
  // Wegstücke halten Abstand, und alle Bauplätze müssen Platz finden
  if(P.some((q,j)=>j&&q[0]<P[j-1][0]))continue;const w=weg(k),O=[];for(let x=-w.halb;x<=w.halb;x+=1)O.push(w.ort(x));if(O.some((a,i)=>O.some((b,j)=>j>i+13&&Math.hypot(a[0]-b[0],a[1]-b[1])<8.3)||a[0]>8&&a[1]>4.5))continue;
  const[A,B]=plaetze(k,w);if(A.length===k.meine&&B.length===seine.length)break}
 return gemischt[nr]=k}
const karteVon=nr=>nr>KARTEN.length?neueKarte(nr):KARTEN[nr-1];
// Bauplätze: gleichmäßig entlang des Wegs, nie auf einem anderen Wegstück, nie unter den Knöpfen rechts unten
function plaetze(k,w){const H=w.halb,ex=Math.abs(k.P[0][0])-7,B=[],P=[];for(let i=-H-4;i<=H+4;i++)B.push(w.ort(i));
 const frei=o=>B.every(b=>Math.hypot(b[0]-o[0],b[1]-o[1])>6.2)&&P.every(b=>Math.hypot(b[0]-o[0],b[1]-o[1])>6.5)&&Math.abs(o[1])<20&&Math.abs(o[0])<ex&&!(o[0]>5&&o[1]>3);
 const suche=(von,bis,n)=>{const L=[];for(let i=0;i<n;i++){const q=von+(bis-von)*(n>1?i/(n-1):.5);aus:for(let d=0;d<.6;d+=.02)for(const e of[d,-d])for(const s of i%2?[1,-1]:[-1,1]){const x=(q+e)*H,z=s*NEBEN;if(x<H*(von-.12)||x>H*(bis+.12))continue;const o=w.ort(x,z);if(frei(o)){P.push(o);L.push([x,z]);break aus}}}return L};
 return[suche(-.72,.02,k.meine),suche(.3,.78,k.seine.length)]}
function weg(k){let P=k.P.map(p=>p.slice());for(let i=0,n=k.eck?2:4;i<n;i++){const Q=[P[0]],c=k.eck?.2:.25;for(let j=0;j<P.length-1;j++){const[a,b]=[P[j],P[j+1]];if(j)Q.push([a[0]+(b[0]-a[0])*c,a[1]+(b[1]-a[1])*c]);if(j<P.length-2)Q.push([b[0]-(b[0]-a[0])*c,b[1]-(b[1]-a[1])*c])}Q.push(P[P.length-1]);P=Q}
 const S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const L=S[S.length-1],roh=s=>{if(s<=0)return[P[0][0]+s,P[0][1]];if(s>=L)return[P[P.length-1][0]+s-L,P[P.length-1][1]];let i=1;while(S[i]<s)i++;const q=(s-S[i-1])/(S[i]-S[i-1]);return[P[i-1][0]+(P[i][0]-P[i-1][0])*q,P[i-1][1]+(P[i][1]-P[i-1][1])*q]};
 // Richtung über ein Stück gemittelt, damit ein Trupp um die Ecke schwenkt statt zu springen
 const N=Math.ceil(L*2),tab=[];for(let i=-24;i<=N+24;i++){const s=i/N*L,m=roh(s),a=roh(s-2.2),b=roh(s+2.2),d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;tab.push([m[0],m[1],(b[0]-a[0])/d,(b[1]-a[1])/d])}
 // ort(x, z) liefert Welt-x, Welt-z und Laufrichtung
 return{L,halb:L/2,ort(x,z=0){const f=Math.max(0,Math.min(tab.length-1.001,(x+L/2)/L*N+24)),i=f|0,q=f-i,a=tab[i],b=tab[i+1];let tx=a[2]+(b[2]-a[2])*q,tz=a[3]+(b[3]-a[3])*q;const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;return[a[0]+(b[0]-a[0])*q-tz*z,a[1]+(b[1]-a[1])*q+tx*z,tx,tz]}}}
// 0 Speer, 1 Reiter, 2 Bogen
const W=[{hp:10,dmg:3.2,cd:.7,reich:2.8,v:4.8,rate:7.5,max:12,ab:1.65},{hp:17,dmg:5.2,cd:.65,reich:2.4,v:9.5,rate:5.5,max:9,ab:2.3},{hp:7,dmg:2.5,cd:1.05,reich:11.5,v:4.5,rate:7,max:11,ab:1.65}];
const schlaegt=a=>(a+1)%3,gegen=a=>(a+2)%3;// schlaegt(0)=1; gegen(a) schlägt a
// Wer passt, gewinnt klar, verliert aber auch Leute: STARK je Angreifer, SCHWACH je Unterlegenem
const STARK=[2.2,1.8,2.4],SCHWACH=[.95,.9,1.4],passt=(a,b)=>a<3&&b<3&&schlaegt(a)===b;
const mult=(a,b)=>a>2?1:b>2?GEGEN_TURM[a]:passt(a,b)?STARK[a]:passt(b,a)?SCHWACH[a]:1;
const HOECHST=10,stark=l=>1+.17*(l-1),turmStark=l=>1+.15*(l-1),goldStark=l=>1+.08*(l-1),burgStark=l=>1+.15*(l-1);// Forschung geht von 1 bis HOECHST
// Forschung im Lager: Speere, Reiter, Bogen, Türme, Schatz, Burg. KOSTEN in Juwelen, lohn() je Schlacht, dazu ein Juwel für jeden neuen Stern
const KOSTEN=[2,3,4,6,8,10,12,15,18],lohn=(nr,neu,sieg)=>sieg?neu?3+karteVon(nr).gr+(festung(nr)?6:0):1:neu?1:0;
// Sterne: einer für den Sieg, einer für die heile Burg, einer für Tempo. Bessere Truppen holen auf alten Karten Sterne nach
const zeitZiel=nr=>70+15*karteVon(nr).gr+(festung(nr)?20:0),sterne=(burg,t,nr)=>[true,burg>=.85,t<=zeitZiel(nr)];
// Was die nächste Stufe bringt, aus denselben Formeln wie das Spiel: [Zeichen, Zuwachs in Prozent, Summe ab Stufe 1]
const FORMEL=[stark,stark,stark,turmStark,goldStark,burgStark],ZEICHEN=['kraft','kraft','kraft','kraft','gold','herz'],wirkung=(i,l)=>({z:ZEICHEN[i],plus:Math.round((FORMEL[i](2)-1)*100),summe:Math.round((FORMEL[i](l)-1)*100)});
// Schlachten: hp = Soldaten, die durchkommen müssen; r = wie schnell der Gegner sammelt; n = Truppgröße; p = Pause; klug = wie oft er passend
// kontert (kleine Karten im Feldzug etwas langsamer, dort hat man weniger Gold und Bauplätze); dop = wie oft gleich ein zweiter Trupp folgt; lv/turm = seine Ausrüstung; bau = alle so viele Sekunden ein Turm, tmax = höchste Turmstufe
const schlacht=nr=>{const n=nr,F=KARTEN.length,q=Math.min(1,(n-1)/11),x=Math.max(0,n-F),k=karteVon(n),st=1+LV(n);return{hp:Math.min(60,Math.round(18+16*q+x*.6+(k.festung?6:0))),ich:28,r:Math.min(1,.7+.1*q+x*.004)*(x&&k.gr<2?.88:1),n:[3+3*q,5+3.5*q],p:[2-.2*q,2.8-.3*q],klug:Math.min(.6,.4*q+x*.01),dop:.26*q,lieb:k.lieb,
 lv:[0,1,2].map(i=>Math.max(1,Math.floor(st+(i+n)%3*.33+(i===k.lieb?n>F?.55:.8:0)))),turm:Math.max(1,Math.floor(st-.3)),bau:n<3?0:Math.max(24,34-n),tmax:n<6?1:n<10?2:3,folge:[[1,0,2,1,2,0],[2,1,0]][n-1]}};
const LV=n=>n<4?0:n<=15?(n-3)*.21:2.52+(Math.min(n,55)-15)*.09+Math.max(0,n-55)*.012;// ab 55 ist das Lager voll ausgebaut, danach wächst der Gegner nur noch langsam
// Welcher Ausbau hilft vor Schlacht nr am meisten? Verglichen wird mit der Ausrüstung des Gegners; letzt = Truppe, die beim letzten Mal durchkam
const rat=(nr,f,letzt=-1)=>{const S=schlacht(nr),m=(S.lv[0]+S.lv[1]+S.lv[2])/3,P=[0,1,2].map(a=>{const e=schlaegt(a);return S.lv[e]-f[a]+(e===S.lieb?.6:0)+(e===letzt?1.2:0)});P.push(S.turm-f[3]-.1,m-f[4]-.5,m-f[5]-.4);let b=-1;P.forEach((p,i)=>{if(f[i]<HOECHST&&(b<0||p>P[b]))b=i});return b};
class Spiel{
 // f = Forschung [Speere, Reiter, Bogen, Türme, Schatz, Burg]
 constructor(nr,f,ev,Z){this.nr=nr;this.S=schlacht(nr);this.karte=karteVon(nr);this.gr=this.karte.gr;this.weg=weg(this.karte);this.TOR=this.weg.halb;this.PLATZ=this.TOR-4.5;this.tempo=Math.max(1,Math.min(1.9,Math.pow(this.TOR/20,.85)));this.ev=ev||(()=>{});this.Z=Z||Math.random;this.t=0;this.U=[];this.P=[];this.id=0;this.lv=[f.slice(0,3),this.S.lv];this.tu=[f[3]||1,this.S.turm];const sch=(f[4]||1)-1,ich=Math.round(this.S.ich*burgStark(f[5]||1));this.nach=NACH*(1+.12*(this.gr-1))*goldStark(sch+1);this.durch=[0,0,0];
  this.burg=[{hp:ich,max:ich},{hp:this.S.hp,max:this.S.hp}];this.sam=[{a:-1,n:0,nx:0},{a:-1,n:0,nx:0}];this.ki={t:1.2,a:-1,ziel:0,i:0,letzt:-1,reihe:0,dop:0};this.sieger=-1;this.prallT=-9;this.gold=Math.min(VOLL,START+sch);this.beute=0;
  const[M,G]=plaetze(this.karte,this.weg);this.plaetze=M.map(([x,z],i)=>({i,x,z,u:null}));this.gplaetze=G.map(([x,z],i)=>({x,z,art:this.karte.seine[i][0],u:null}));this.ki.bt=this.S.bau;
  this.gplaetze.forEach((p,i)=>{const lv=this.karte.seine[i][1];if(lv)p.u=this.turm(1,p.art,Math.min(3,lv+(nr>KARTEN.length+10?1:0)),p.x,p.z)})}
 turm(s,art,lv,x,z){const w=TURM[art],h=this.thp(art,lv,s),u={id:++this.id,s,a:3,art,lv,x,z,hp:h,max:h,cd:.6,sam:0,lauf:0,hieb:-9,treff:-9,ri:s?-1:1};this.U.push(u);this.ev('turm',u);return u}
 thp(art,lv,s){return TURM[art].hp*(1+.45*(lv-1))*turmStark(this.tu[s])}
 hoch(u){u.lv++;u.hp=u.max=this.thp(u.art,u.lv,u.s);this.ev('ausbau',u)}
 // Bauen oder ausbauen; liefert false, wenn das Gold fehlt
 baue(i,art){const p=this.plaetze[i];if(!p||this.sieger>=0)return false;const u=p.u&&!p.u.tot?p.u:null;if(u){if(u.lv>2||this.gold<TURM[u.art].preis)return false;this.gold-=TURM[u.art].preis;this.hoch(u);return true}
  if(this.gold<TURM[art].preis)return false;this.gold-=TURM[art].preis;p.u=this.turm(0,art,1,p.x,p.z);return true}
 rd(a,b){return a+this.Z()*(b-a)}
 max(s,a){return W[a].max+this.lv[s][a]-1}
 // Tippen: ein Soldat je Tipp. Der Trupp wartet WARTE Sekunden auf weitere Tipps und stürmt dann von selbst
 tippe(a){const q=this.sam[0];if(this.sieger>=0||this.gold<PREIS[a])return false;if(q.a===a&&q.n>=this.max(0,a))this.los(0);this.halte(0,a);q.hand=1;q.bis=this.t+WARTE;this.gold-=PREIS[a];this.stell(0,a);return true}
 // Der Finger bleibt liegen: ab jetzt kommen die Soldaten von selbst, bis losgelassen wird
 dauer(){const q=this.sam[0];if(q.a>=0&&q.hand){q.hand=0;q.nx=this.t}}
 // Fortlaufend sammeln und losschicken
 halte(s,a){const q=this.sam[s];if(q.a===a||this.sieger>=0)return;if(q.a>=0)this.los(s);q.a=a;q.n=0;q.hand=0;q.nx=Math.max(q.nx,this.t)}
 los(s){const q=this.sam[s];if(q.a<0)return;const a=q.a,n=q.n;q.a=-1;q.n=0;let k=0;for(const u of this.U)if(u.s===s&&u.sam){u.sam=0;k++}if(k)this.ev('los',{s,a,n:k})}
 stell(s,a){const q=this.sam[s],w=W[a],i=q.n++,spalten=a===1?3:4,r=i/spalten|0,c=i%spalten,di=s?1:-1,lv=this.lv[s][a],h=w.hp*stark(lv);
  const u={id:++this.id,s,a,lv,x:di*(this.PLATZ-3+r*w.ab)+this.rd(-.15,.15),z:(c-(spalten-1)/2)*(a===1?2.5:1.9)+(r%2?.4:-.4)+this.rd(-.2,.2),hp:h,max:h,cd:0,sam:1,t0:this.t,lauf:0,hieb:-9,treff:-9,ri:-di,erst:1};
  u.z0=u.z;this.U.push(u);this.ev('neu',u)}
 sammeln(s,f){const q=this.sam[s];if(q.a<0)return;if(q.hand){if(this.t>=q.bis)this.los(s);return}while(q.n<this.max(s,q.a)&&this.t>=q.nx&&(s||this.gold>=PREIS[q.a])){if(!s)this.gold-=PREIS[q.a];this.stell(s,q.a);q.nx=Math.max(q.nx,this.t-DT)+1/(W[q.a].rate*f*(1+.1*(this.lv[s][q.a]-1)))}}
 denke(){const k=this.ki,S=this.S,q=this.sam[1];
  // Der Gegner baut auf freien Plätzen, danach baut er aus. Ein zerstörter Turm kommt erst mit der nächsten Runde wieder, nach zwei Minuten gar nicht mehr
  if(S.bau&&this.t>=k.bt&&this.t<120){k.bt=this.t+S.bau;const p=this.gplaetze.find(p=>!p.u||p.u.tot);if(p)p.u=this.turm(1,p.art,1,p.x,p.z);else{const u=this.gplaetze.map(p=>p.u).sort((a,b)=>a.lv-b.lv)[0];if(u&&u.lv<S.tmax)this.hoch(u)}}
 if(q.a>=0){if(q.n>=k.ziel){k.halt-=DT;if(k.halt<=0){this.los(1);k.t=this.t+(k.dop?.15:this.rd(S.p[0],S.p[1]))}}return}
  if(this.t<k.t)return;let a;const f=S.folge;if(f&&k.i<f.length)a=f[k.i];
  else if(S.lieb>=0&&this.Z()<.42&&k.letzt!==S.lieb)a=S.lieb;else{const z=[0,0,0];for(const u of this.U)if(!u.s&&u.a<3)z[u.a]++;const m=z.indexOf(Math.max(...z));if(z[m]>1&&this.Z()<S.klug)a=gegen(m);else{a=this.Z()*3|0;if(a===k.letzt&&this.Z()<.6)a=(a+1+(this.Z()*2|0))%3}}
  k.i++;k.letzt=a;k.ziel=Math.min(this.max(1,a),Math.round(this.rd(S.n[0],S.n[1])*(a===1?.65:1)));k.halt=.35;k.dop=k.dop?0:this.Z()<S.dop?1:0;this.halte(1,a);this.ev('kommt',{a})}
 schaden(v,u,d){const m=mult(v.a,u.a);
  // Damit keine Schlacht festfährt, fallen Türme mit der Zeit leichter
  u.hp-=d*m*(u.a>2?1+Math.max(0,this.t-40)/20:1);u.treff=this.t;if(passt(v.a,u.a)&&this.t-this.prallT>2.2){let n=0,g=0;for(const o of this.U){if(Math.abs(o.x-u.x)<7){if(o.s===v.s&&o.a===v.a)n++;if(o.s===u.s&&o.a===u.a)g++}}if(n>=3&&g>=3){this.prallT=this.t;this.ev('prall',{x:u.x,z:u.z,s:v.s,a:v.a,n,g})}}
  if(u.hp<=0&&!u.tot){u.tot=1;if(!v.s&&u.a>2){this.gold=Math.min(VOLL,this.gold+TURMGOLD);for(let i=0;i<TURMGOLD;i++)this.ev('gold',u)}if(!v.s&&u.a<3&&(passt(v.a,u.a)||v.a>2)){this.beute+=BEUTE*PREIS[u.a]*(v.a>2?.7:1);while(this.beute>=1){this.beute--;this.gold=Math.min(VOLL,this.gold+1);this.ev('gold',u)}}this.ev('tot',{u,von:v,wucht:(v.a===1&&v.lauf>1?1.6:1)*(passt(v.a,u.a)?1.25:.8)})}else this.ev('treff',{u,von:v,m})}
 schiesst(u){u.cd-=DT;if(u.cd>0||this.sieger>=0)return;const w=TURM[u.art];let b=null,bd=w.reich;for(const o of this.U){if(o.s===u.s||o.tot||o.a>2)continue;const d=Math.hypot(o.wx-u.wx,o.wz-u.wz);if(d<bd){bd=d;b=o}}if(!b)return;
  u.cd=w.cd*this.rd(.9,1.1);u.hieb=this.t;this.P.push({v:u,u:b,d:w.dmg*(1+.4*(u.lv-1))*turmStark(this.tu[u.s]),t:0,l:w.kreis?.55+bd/22:.18+bd/26,x:u.x,z:u.z,kreis:w.kreis,ziel:this.weg.ort(b.x+(b.sam?0:b.ri*W[b.a].v*(b.lauf>.1?.45:0)),b.z)});this.ev('schuss',u)}
 schritt(){this.t+=DT;const U=this.U,t=this.t;
  // Türme schießen nach Entfernung auf der Karte, also auch auf das nächste Wegstück hinüber
  for(const u of U){const o=this.weg.ort(u.x,u.z);u.wx=o[0];u.wz=o[1]}
 if(this.sieger<0){this.gold=Math.min(VOLL,this.gold+this.nach*DT);this.denke();this.sammeln(0,1);/* nach anderthalb Minuten werden seine Reihen dünner, damit jede Schlacht ein Ende findet */this.sammeln(1,this.S.r*Math.max(.25,1-Math.max(0,this.t-90)/130)*.5*(1+.12*(this.gr-1)))}
  for(let i=this.P.length;i--;){const p=this.P[i];p.t+=DT;if(p.t>=p.l){this.P[i]=this.P[this.P.length-1];this.P.pop();if(p.kreis){this.ev('einschlag',p);for(const o of this.U)if(!o.tot&&o.s!==p.v.s&&o.a<3&&Math.hypot(o.wx-p.ziel[0],o.wz-p.ziel[1])<p.kreis)this.schaden(p.v,o,p.d)}else if(!p.u.tot)this.schaden(p.v,p.u,p.d)}}
  for(const u of U){if(u.tot)continue;if(u.a>2){this.schiesst(u);continue}const w=W[u.a],vor=u.s?-1:1;u.cd-=DT;let best=null,bd=1e9;const sicht=u.a===2?w.reich:u.a===1?8:7;
   for(const o of U){if(o.s===u.s||o.tot)continue;const dx=o.x-u.x,dz=o.z-u.z;let d=Math.hypot(dx,dz);if(d>sicht)continue;if(dx*vor<-1)d+=5;if(o.a>2)d+=2;if(d<bd){bd=d;best=o}}
   let vx=0,vz=0;
   if(best){const dx=best.x-u.x,dz=best.z-u.z,d=Math.hypot(dx,dz)||1;u.ri=dx>=0?1:-1;
    if(d<=w.reich){if(u.cd<=0){u.cd=w.cd*this.rd(.85,1.15);u.hieb=t;const dm=w.dmg*stark(u.lv)*this.rd(.8,1.2);if(u.a===2){this.P.push({v:u,u:best,d:dm,t:0,l:.22+d/24,x:u.x,z:u.z});this.ev('schuss',u)}else{const st=u.a===1&&u.erst&&u.lauf>.6?1.8:1;u.erst=0;this.schaden(u,best,dm*st)}}u.lauf=Math.max(0,u.lauf-DT*3)}
    else if(!u.sam){vx=dx/d;vz=dz/d}}
   else if(!u.sam){u.ri=vor;vx=vor;const nah=this.TOR-Math.abs(u.x);vz=nah<6&&u.x*vor>0?-u.z*.35:(u.z0-u.z)*.2}
   if(vx||vz){u.lauf=Math.min(2,u.lauf+DT);const v=w.v*this.tempo*(u.a===1?.6+.4*Math.min(1,u.lauf*1.6):1);u.x+=vx*v*DT;u.z+=vz*v*DT}else if(!best)u.lauf=0;
   if(!u.sam&&this.sieger<0&&u.x*vor>=this.TOR-1){u.tot=2;if(u.s)this.durch[u.a]++;const b=this.burg[1-u.s];/* gegen Festfahren zählt später jeder mehr, bei der eigenen Burg viel langsamer: so bleibt Zeit zum Wenden, und die Sterne zeigen, wie gut es lief */b.hp-=1+Math.max(0,Math.floor(u.s?(this.t-80)/30:(this.t-40)/10));this.ev('tor',{u,s:1-u.s,rest:Math.max(0,b.hp/b.max)});if(b.hp<=0){this.sieger=u.s;this.sam[0].a=this.sam[1].a=-1;for(const o of U)o.sam=0;this.ev('ende',{s:u.s});}}}
  // Abstand halten
  for(let i=0;i<U.length;i++){const a=U[i];if(a.tot||a.a>2)continue;for(let j=i+1;j<U.length;j++){const b=U[j];if(b.tot||b.a>2)continue;const m=a.a===1||b.a===1?1.7:1.25,dx=b.x-a.x,dz=b.z-a.z;if(Math.abs(dx)>m||Math.abs(dz)>m)continue;const d=Math.hypot(dx,dz)||.01;if(d<m){const k=(m-d)/d*.16;if(!a.sam){a.x-=dx*k;a.z-=dz*k}if(!b.sam){b.x+=dx*k;b.z+=dz*k}}}a.z=Math.max(-4.2,Math.min(4.2,a.z))}
  if(U.some(u=>u.tot))this.U=U.filter(u=>!u.tot)}
}
root.ArmeenKern={HOECHST,sterne,zeitZiel,wirkung,rat,festung,WARTE,VOLL,PREIS,TURM,WELTEN,KARTEN,KOSTEN,karteVon,lohn,weg,plaetze,DT,W,Spiel,schlacht,schlaegt,gegen};
})(typeof window!=='undefined'?window:globalThis);
