// Weltkonzern, ab der Stadtgrenze: Regeln ohne Bild. Sechs Kreise, immer weiter hinaus: Umland, Land, Nachbarn, Kontinent, Erde, Mond.
// Jeder Kreis bringt eine neue Sache (siehe NEUES). Danach gründet man die nächste Firma, die alte zahlt für immer mit.
// Alles ist entspannt: Bestellungen warten, nichts läuft weg, nichts geht verloren.
(function(w){
'use strict';
const G=Math.PI/180;
// n Orte, je Ort L Ausbauten, p0 bis p1: Sekunden, bis sich ein Ausbau bezahlt macht (am Anfang und am Ende des Kreises)
const KREIS=[{n:6,L:15,s:5,z:10,p0:26,p1:5300},{n:7,L:25,s:5,z:10,p0:120,p1:45000},{n:8,L:40,s:5,z:15,p0:400,p1:158000},{n:8,L:60,s:6,z:20,p0:1200,p1:550000},{n:8,L:96,s:8,z:30,p0:2500,p1:1650000},{n:6,L:128,s:8,z:40,p0:4000,p1:2570000}];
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
const neu=heim=>({v:1,heim,ring:0,r:[neuKreis(0)],firma:0,ware:'limo',alt:[],ideen:0,zweig:[0,0,0],korken:[],kz:420,gegner:[],best:[],bz:6,fahrt:[],plan:null,ernte:0,gross:null,gz:240,bonus:0,t:0,geliefert:0,life:0,stars:{},da:{},zuletzt:0});
const vorn=e=>e.r.length-1;
// ---------- Einnahmen ----------
const konzern=e=>1+e.alt.length*1.5;
const korkenMehr=e=>{let a=1+e.korken.length*.02;for(let i=0;i<KORKEN/REIHE;i++){let v=0;for(let j=0;j<REIHE;j++)if(e.korken.includes(i*REIHE+j))v++;if(v===REIHE)a+=.1}return a};
const mehr=e=>(1+.1*e.zweig[0])*korkenMehr(e)*konzern(e)*(1+.12*e.gegner.length);
const ortWert=(e,r,j,n=e.r[r].o[j].n)=>F[r]*Math.pow(Q,j)*wert1(r,n);
const kreisWert=(e,r)=>{const k=e.r[r];let a=0;k.o.forEach((o,j)=>{if(o.n)a+=ortWert(e,r,j)});const z=ZUS/KREIS[r].z;return a*(1+z*k.h)*(1+z*k.w)};
const einkommen=e=>{let a=STADT;for(let r=0;r<e.r.length;r++)a+=kreisWert(e,r);return a*mehr(e)}; // je Sekunde, ohne kurze Zugaben
const jetzt=e=>einkommen(e)*(e.ernte>0?2:1)*(e.bonus>0?1.5:1);
// ---------- Preise ----------
const teuer=e=>Math.pow(.98,e.zweig[2])*Math.pow(2.8,Math.min(e.firma,1))*Math.pow(2.3,Math.max(0,e.firma-1));
// Der erste Ort eines neuen Kreises ist fast geschenkt, damit es dort sofort losgeht
const kostenOrt=(e,r,j)=>{const n=e.r[r].o[j].n,L=KREIS[r].L;if(n>=L)return 0;const x=n/L;return rund((wert1(r,n+1)-wert1(r,n))*(n%KREIS[r].s===KREIS[r].s-1?.75:1)*F[r]*Math.pow(Q,j)*(1+ZUS*x*.8)**2*pay(r,x)*(1+j*.05)*teuer(e)*(r&&!j&&!n?.03:1))};
const kostenZus=(e,r,was)=>{const n=e.r[r][was];const Z=KREIS[r].z;if(n>=Z)return 0;const x=(n+.6)/Z,z=ZUS/Z;return rund(z/(1+z*n)*soll(r,x)*F[r]*pay(r,x)*.62*teuer(e))};
const stand=(e,r)=>{const k=e.r[r],K=KREIS[r];return{offen:k.o.filter(o=>o.n).length,summe:k.o.reduce((a,o)=>a+o.n,0),brauch:Math.ceil(K.n*K.L*.6),alles:K.n*K.L}};
const reif=e=>{const q=stand(e,vorn(e));return q.offen===KREIS[vorn(e)].n&&q.summe>=q.brauch}; // darf weiter hinaus
const anteil=e=>{const q=stand(e,vorn(e));return Math.min(1,q.summe/q.brauch)};
const kostenRaus=e=>rund(F[vorn(e)]*soll(vorn(e),.6)*(vorn(e)?90:45)*teuer(e));
const zahl=(s,p)=>{if(!p||s.geld<p)return false;s.geld-=p;return true};
function ausbau(s,r,j,ev=()=>{}){const e=s.erde,o=e.r[r]&&e.r[r].o[j];if(!o||!zahl(s,kostenOrt(e,r,j)))return false;o.n++;const st=o.n%KREIS[r].s===0;if(st)e.ideen++;ev(o.n===1?'offen':st?'stufe':'ausbau',r,j);sterne(e,r);return true}
// Mehrere Ausbauten auf einen Tipp, wenn sie kaum etwas kosten: höchstens bis zur nächsten vollen Stufe
function paket(s,r,j){const e=s.erde,o=e.r[r].o[j],n0=o.n;let n=0,p=0;while(o.n<KREIS[r].L){const k=kostenOrt(e,r,j);if(n&&(p+k>s.geld*.3||o.n%KREIS[r].s===0))break;p+=k;n++;o.n++;if(!n0)break}o.n=n0;return{n,p}}
function zusatz(s,r,was,ev=()=>{}){const e=s.erde;if(!zahl(s,kostenZus(e,r,was)))return false;e.r[r][was]++;ev(was==='h'?'halle':'wagen',r);return true}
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
const lohn=e=>einkommen(e)*11*(1+.12*e.zweig[1]);
function liefern(s,j,ev=()=>{}){const e=s.erde,i=e.best.findIndex(b=>b.j===j);if(i<0)return false;e.best.splice(i,1);e.fahrt.push({j,t:0,hin:true});ev('los',j);return true}
const FAHRZEIT=3.4;
function ernten(s,ev=()=>{}){const e=s.erde;if(!e.plan||e.plan.t>0)return false;e.plan.t=70;e.ernte=kann.lang(e)?36:24;ev('ernte');return true}
// Großaufträge: zwei Möglichkeiten, beide sind gut. sofort: Sekunden Einnahmen jetzt, spaeter: Sekunden Einnahmen nach zeit, bonus: Sekunden mit halb mehr Einnahmen
const GROSS=[{id:'kanal',t:'Unser Schiff steckt im Kanal fest',a:{t:'Limo an alle, die warten',sofort:70},b:{t:'Außen herum fahren',spaeter:130,zeit:100}},
 {id:'fest',t:'Eine Königin heiratet',a:{t:'Fässer liefern',sofort:80},b:{t:'Hochzeit ausrichten',bonus:200}},
 {id:'hitze',t:'Eine Hitzewelle rollt an',a:{t:'Alles sofort verkaufen',sofort:75},b:{t:'Eiswürfel nachlegen',bonus:180}},
 {id:'film',t:'Hollywood braucht eine Limo',a:{t:'Gage nehmen',sofort:70},b:{t:'Am Film beteiligen',spaeter:150,zeit:120}},
 {id:'zug',t:'Ein Zirkus will mitfahren',a:{t:'Fahrkarten verkaufen',sofort:65},b:{t:'Elefant als Werbung',bonus:190}},
 {id:'wette',t:'Ein Scheich wettet um ein Fass',a:{t:'Fass verkaufen',sofort:80},b:{t:'Wette annehmen',spaeter:140,zeit:90}},
 {id:'spiel',t:'Das große Endspiel steht an',a:{t:'Becher im Stadion',sofort:75},b:{t:'Name auf dem Trikot',bonus:200}},
 {id:'bohr',t:'Jemand bohrt nach Öl und findet Sprudel',a:{t:'Quelle verpachten',sofort:70},b:{t:'Selbst abfüllen',spaeter:140,zeit:110}}];
const WARTE=[330,420];
function waehle(s,x,ev=()=>{}){const e=s.erde,g=e.gross;if(!g||g.warte!=null)return false;const a=GROSS[g.i][x?'b':'a'];if(a.sofort){const n=einkommen(e)*a.sofort;gib(s,n);e.gross=null;ev('grossda',n)}else if(a.bonus){e.bonus=a.bonus;e.gross=null;ev('bonus')}else{g.warte=a.zeit;g.n=a.spaeter;ev('warten')}return true}
// Konkurrenten auf der Erde: aufkaufen bringt für immer mehr
const kostenGegner=(e,i)=>rund(F[4]*soll(4,[.3,.5,.7,.9][i])*420*teuer(e)*(kann.billig(e)?.6:1));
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
 if((e.bz-=dt)<=0){e.bz=(9+Math.random()*8)/(1+.03*e.zweig[1]);if(e.best.length<3&&offen.length){const j=offen[zu(offen.length)];e.best.push({j,t:0});ev('bestellung',j)}}
 for(const b of e.best.slice()){b.t+=dt;if(kann.disponent(e)&&b.t>7)liefern(s,b.j,(a,j)=>ev(a,j,true))&&(e.fahrt[e.fahrt.length-1].von=1)}
 for(const f of e.fahrt.slice()){f.t+=dt/FAHRZEIT;if(f.t>=1){if(f.hin){f.hin=false;f.t=0;const n=lohn(e)*(f.von?.6:kann.doppelt(e)?1.5:1);gib(s,n);e.geliefert++;ev('geliefert',f.j,n,!f.von)}else e.fahrt.splice(e.fahrt.indexOf(f),1)}}
 if(hat(e,'plan')){if(!e.plan)e.plan={t:12};if(e.plan.t>0&&(e.plan.t-=dt)<=0)ev('reif');if(kann.erntehelfer(e)&&e.plan.t<=-0&&(e.plan.w=(e.plan.w||0)+dt)>14){e.plan.w=0;ernten(s,ev)}}
 if(hat(e,'korken')&&!e.kork&&e.korken.length<KORKEN&&(e.kz-=dt)<=0){const L=k.o.map((o,j)=>j).filter(j=>k.o[j].n);if(L.length){e.kork={r,j:L[zu(L.length)]};ev('korkda')}}
 if(e.gross&&e.gross.warte!=null){if((e.gross.warte-=dt)<=0){const n=einkommen(e)*e.gross.n;e.gross=null;gib(s,n);ev('grossda',n)}}
 else if(hat(e,'gross')&&!e.gross&&(e.gz-=dt)<=0&&k.o[0].n){e.gz=WARTE[0]+Math.random()*(WARTE[1]-WARTE[0]);e.gn=((e.gn==null?-1:e.gn)+1)%GROSS.length;const L=k.o.map((o,j)=>j).filter(j=>k.o[j].n);e.gross={i:e.gn,j:L[zu(L.length)]};ev('gross')}}
// ---------- In Abwesenheit ----------
const stunden=e=>[.35,.8,1.5,2,2,2][vorn(e)]*(1+.2*e.zweig[2]);
function weg(s,sek){const e=s.erde,t=Math.min(sek,stunden(e)*3600);if(sek<60)return 0;return einkommen(e)*t*(kann.nacht(e)?.75:.5)}
// ---------- Nächste Firma ----------
const fertig=e=>vorn(e)===KREIS.length-1&&reif(e);
const wahlWare=e=>{const i=e.alt.length+1;return[0,1,2].map(k=>WAREN[(i+k*2+(k&&i%2?1:0))%WAREN.length]).filter((x,i,L)=>x!==e.ware&&L.indexOf(x)===i)};
function gruenden(s,ware,heim){const e=s.erde;if(!fertig(e))return false;e.alt.push({ware:e.ware,heim:e.heim,orte:e.r.slice(0,5).flatMap(k=>k.o.map(o=>o.ort)).filter(Boolean)});e.firma++;e.ware=ware;e.heim=heim;e.r=[neuKreis(0)];e.ring=0;Object.assign(e,{best:[],fahrt:[],plan:null,ernte:0,gross:null,bonus:0,kork:null,bz:6,gegner:e.gegner});s.geld=20000*konzern(e);return true}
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
w.EK={KREIS,F,WAREN,GEGNER,GROSS,KORKEN,REIHE,FELD,neu,neuKreis,vorn,konzern,korkenMehr,mehr,ortWert,einkommen,jetzt,paket,kostenOrt,kostenZus,kostenRaus,stand,reif,anteil,ausbau,zusatz,raus,preisIdee,idee,kann,hat,lohn,liefern,ernten,waehle,naechsterGegner,kostenGegner,aufkauf,korken,takt,weg,stunden,fertig,wahlWare,gruenden,orte,lies,naechster,bogen,kurz,FAHRZEIT};
})(typeof window==='undefined'?globalThis:window);
