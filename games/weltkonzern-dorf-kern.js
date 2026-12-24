// Weltkonzern, der Anfang: Regeln ohne Bild. Erst selbst ausschenken, dann eine Hilfe einstellen, dann ein Stück weiter raus.
// Immer nur eine neue Sache auf einmal: SCHRITTE ist das Drehbuch.
(function(w){
'use strict';
const ORTE={
 schule:{preis:2,kommt:2.6,alle:.5,soll:5,kind:1},
 bad:{preis:3,kommt:2.2,alle:.45,soll:6},
 bahn:{preis:6,kommt:1.6,alle:.35,soll:8,zug:13}}; // die Leute kommen mit dem Zug, alle auf einmal
const KISTE=26,GIESS=.42,RUHE=.95; // Zitronen je Kiste, Einschenken, Pause der Hilfe zwischen zwei Gläsern
// was: hilfe | stand | rad | eis | stadt. nach: so viele Gläser am Stand (oder Fahrten), bis das Angebot kommt
const SCHRITTE=[{was:'hilfe',k:'schule',preis:12,nach:3},{was:'stand',k:'bad',preis:18},{was:'hilfe',k:'bad',preis:24,nach:3},
 {was:'rad',preis:45,nach:2},{was:'eis',k:'schule',preis:55},{was:'stand',k:'bahn',preis:80},{was:'hilfe',k:'bahn',preis:90,nach:4},
 {was:'eis',k:'bad',preis:160},{was:'eis',k:'bahn',preis:260},{was:'stadt',preis:450},
 // Zweiter Teil: die Fabrik füllt ab, Wagen liefern in die Stadt
 {was:'fabrik',preis:450},{was:'ort',k:'kino',preis:300,nach:4},{was:'packer',preis:700,nach:2},{was:'fahrer',preis:900,nach:4},
 {was:'labor',preis:1100},{was:'ort',k:'riesen',preis:2200},{was:'wagen',preis:3200},{was:'ort',k:'hotel',preis:5500},{was:'wagen',preis:8000},
 {was:'ort',k:'stadion',preis:14000},{was:'land',preis:40000}];
// Orte in der Stadt: verkaufen von selbst, solange Kisten da sind. preis je Kiste, alle: Sekunden je Kiste
const STADT={kino:{preis:30,alle:1.500},riesen:{preis:55,alle:1.400},hotel:{preis:100,alle:1.400},stadion:{preis:190,alle:1.300}},VOLL=10,RAMPE=16;
// Forschung: läuft neben allem her, jeweils zwei zur Wahl. zeit in Sekunden, Tippen beschleunigt
const FORSCHUNG=[{id:'orange',preis:900,zeit:22},{id:'band',preis:1200,zeit:26},{id:'gross',preis:2600,zeit:30},{id:'strom',preis:4200,zeit:34},{id:'beere',preis:7000,zeit:38},{id:'automat',preis:11000,zeit:42}];
const TIPPZEIT=1.200;
// Wege der Fahrzeuge (Mitte der Straße), am Ziel endet der Weg
const WEGE={schule:[[10.800,-3.500],[10.800,5.700],[-2.900,5.700],[-3.300,2.900]],bad:[[10.800,-3.500],[10.800,6],[-5.300,6],[-5.300,18.300],[-4.300,18.800]],bahn:[[10.800,-3.500],[10.800,6],[-5.300,6],[-5.300,29.300],[-4.300,30]],
 kino:[[2,52],[-6,54],[-6,-28],[7,-28]],hotel:[[2,52],[-6,54],[-6,-28],[-19,-28]],riesen:[[2,52],[-6,54],[-20,54]],stadion:[[2,52],[6,54],[16,54]]};
const LANG={};for(const k in WEGE){const P=WEGE[k];LANG[k]=P.slice(1).reduce((a,p,i)=>a+Math.hypot(p[0]-P[i][0],p[1]-P[i][1]),0)}
function ort(k,f){const P=WEGE[k];let d=Math.max(0,Math.min(1,f))*LANG[k];for(let i=1;i<P.length;i++){const l=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(d<=l||i===P.length-1){const q=l?Math.min(1,d/l):0;return[P[i-1][0]+(P[i][0]-P[i-1][0])*q,P[i-1][1]+(P[i][1]-P[i-1][1])*q]}d-=l}}
// Bahnübergang: kurz bevor der Zug einfährt und bis er durch ist, warten alle davor
const zu=s=>{const q=s.st.bahn;return q.offen&&(q.zug<2||q.zug>ORTE.bahn.zug-1.700)};
const gleis=z=>z>16.800&&z<24.200;
function rolle(s,r,dt,zeit){const a=r.hin?r.t:1-r.t,n=r.t+dt/zeit,b=r.hin?n:1-n;if(zu(s)&&!gleis(ort(r.k,a)[1])&&gleis(ort(r.k,b)[1])){r.halt=true;return}r.halt=false;r.t=n}
const neuStand=(k,offen)=>({k,offen,hilfe:false,eis:false,zit:KISTE,schl:[],neu:0,giess:0,ruhe:0,tipp:0,n:0,zug:0});
const neu=()=>({v:3,geld:0,t:0,schritt:0,glaeser:0,st:{schule:neuStand('schule',true),bad:neuStand('bad',false),bahn:neuStand('bahn',false)},markt:{da:false,fahrer:false,n:0,rad:null,liste:[]},fab:{da:false,auto:false,kisten:0,band:0,n:0,tipp:0},ort:{},wagen:[],fahrer:false,geliefert:0,labor:false,fertig:[],probe:null,fest:null,festT:8,auto:0,ende:false});
const neuOrt=k=>({k,da:true,vorrat:0,takt:0,n:0});
// Spielstände von vorher ergänzen
const nach=s=>Object.assign(neu(),s);
const hat=(s,id)=>s.fertig.includes(id);
const sorten=s=>(hat(s,'orange')?1.500:1)*(hat(s,'beere')?1.500:1);
const preis=(s,k)=>Math.round(ORTE[k].preis*(s.st[k].eis?2:1)*(s.schritt>10?1.500:1)*sorten(s));
const preisOrt=(s,k)=>Math.round(STADT[k].preis*sorten(s));
const bandZeit=s=>hat(s,'band')?.32:.75,ladung=s=>hat(s,'gross')?8:4,tempo=s=>hat(s,'strom')?21:13;
const zitPreis=5;
// Was gerade zu kaufen ist (höchstens eine Sache)
function angebot(s){const a=SCHRITTE[s.schritt];if(!a||s.ende)return null;if(a.was==='hilfe'&&s.st[a.k].n<a.nach)return null;if(a.was==='rad'&&s.markt.n<a.nach)return null;if(a.was==='ort'&&a.nach&&s.fab.n<a.nach)return null;if((a.was==='packer'||a.was==='fahrer')&&s.geliefert<a.nach)return null;return a}
function kauf(s,ev=()=>{}){const a=angebot(s);if(!a||s.geld<a.preis)return null;s.geld-=a.preis;s.schritt++;const q=s.st[a.k];
 if(a.was==='hilfe')q.hilfe=true;if(a.was==='stand'){q.offen=true;q.zit=KISTE}if(a.was==='eis')q.eis=true;if(a.was==='rad')s.markt.fahrer=true;if(a.was==='fabrik')s.fab.da=true;if(a.was==='ort'){s.ort[a.k]=neuOrt(a.k);if(!s.wagen.length)s.wagen.push({k:null})}if(a.was==='packer')s.fab.auto=true;if(a.was==='fahrer')s.fahrer=true;if(a.was==='wagen')s.wagen.push({k:null});if(a.was==='labor')s.labor=true;if(a.was==='land')s.ende=true;
 // Nach der zweiten Hilfe gehen die Zitronen zur Neige, der Supermarkt kommt dazu
 if(a.was==='hilfe'&&a.k==='bad'){s.markt.da=true;s.st.schule.zit=Math.min(s.st.schule.zit,5);s.st.bad.zit=Math.min(s.st.bad.zit,15);ev('markt')}
 ev('kauf',a);return a}
const bereit=q=>q.offen&&q.schl.length>0&&q.schl[0].weg<=0&&q.zit>0&&q.giess<=0;
function giesse(q,ev){q.giess=GIESS;q.tipp=Math.max(0,q.tipp-1);ev('giess',q.k)}
// Antippen: gleich einschenken oder bis zu drei Tipps vormerken
function tipp(s,k,ev=()=>{}){const q=s.st[k];if(!q||!q.offen)return'';if(q.zit<=0)return'leer';if(bereit(q)){q.tipp++;giesse(q,ev);return'giess'}if(q.schl.length)q.tipp=Math.min(3,q.tipp+1);return'merk'}
// Zitronen holen: das Rad fährt zum Stand, der sie am nötigsten hat
const wohin=s=>{let b=null,v=KISTE*.7;for(const k in s.st){const q=s.st[k];if(!q.offen||s.markt.liste.includes(k)||s.markt.rad&&s.markt.rad.k===k&&s.markt.rad.hin)continue;if(q.zit<v){v=q.zit;b=k}}return b};
function hole(s,k,ev=()=>{},gratis){const m=s.markt;if(!m.da)return'';k=k||wohin(s);if(!k)return'voll';if(m.liste.includes(k)||m.rad&&m.rad.k===k&&m.rad.hin)return'schon';if(!gratis&&s.geld<zitPreis)return'arm';s.geld-=zitPreis;m.liste.push(k);ev('hole',k);return'ja'}
const FAHRT={schule:3.2,bad:3.8,bahn:4.6};
function takt(s,dt,ev=()=>{}){s.t+=dt;
 for(const k in s.st){const q=s.st[k],D=ORTE[k];if(!q.offen)continue;
  // Kundschaft: es ist immer jemand da
  q.neu-=dt;if(D.zug){q.zug-=dt;if(q.zug<=0){q.zug=D.zug;q.rest=9;ev('zug',k)}if(q.rest>0&&q.zug<D.zug-1.500&&q.neu<=0&&q.schl.length<12){q.rest--;q.neu=D.alle;neuerGast(q,D,ev)}}
  else if(q.neu<=0&&q.schl.length<D.soll){q.neu=D.alle;neuerGast(q,D,ev)}
  for(const p of q.schl)if(p.weg>0)p.weg-=dt;
  if(q.giess>0){q.giess-=dt;if(q.giess<=0){const p=q.schl.shift(),g=preis(s,k);q.zit--;q.n++;s.glaeser++;s.geld+=g;q.ruhe=RUHE;for(const x of q.schl)x.weg=Math.max(x.weg,.3);ev('verkauft',k,p,g);if(q.zit===0)ev('leer',k)}}
  else{q.ruhe-=dt;if(bereit(q)&&(q.tipp>0||q.hilfe&&q.ruhe<=0))giesse(q,ev)}}
 const m=s.markt;if(m.da){if(m.fahrer){const k=wohin(s);if(k&&s.st[k].zit<KISTE*.5&&!m.liste.length)hole(s,k,ev,true)}
  if(!m.rad&&m.liste.length){m.rad={k:m.liste.shift(),hin:true,t:0};ev('rad',m.rad)}
  if(m.rad){const r=m.rad;rolle(s,r,dt,FAHRT[r.k]*(m.fahrer?.75:1));if(r.hin&&r.t>=1){r.hin=false;r.t=0;s.st[r.k].zit=KISTE;m.n++;ev('kiste',r.k)}else if(!r.hin&&r.t>=1){m.rad=null;ev('radDa')}}}
 feste(s,dt,ev);stadt(s,dt,ev)}
// ---------- Fabrik, Wagen, Forschung ----------
function fuellen(s,ev=()=>{}){const f=s.fab;if(!f.da)return'';if(f.kisten>=RAMPE)return'voll';f.kisten++;f.n++;ev('abgefuellt');return'ja'}
// Welcher Ort braucht am dringendsten etwas? Unterwegs zählt mit
const kommt=(s,k)=>s.wagen.reduce((a,w)=>a+(w.k===k&&w.hin?w.last:0),0);
const braucht=(s,k)=>s.ort[k]&&s.ort[k].vorrat+kommt(s,k)<=VOLL-4;
function liefern(s,k,ev=()=>{}){if(!s.ort[k])return'';if(!braucht(s,k))return'voll';const w=s.wagen.find(w=>!w.k);if(!w)return'weg';if(!s.fab.kisten)return'leer';const n=Math.min(ladung(s),s.fab.kisten,VOLL-s.ort[k].vorrat-kommt(s,k)+2);s.fab.kisten-=n;Object.assign(w,{k,hin:true,t:0,last:n,halt:false});ev('los',k);return'ja'}
const wahl=s=>!s.labor||s.probe||s.ende?[]:FORSCHUNG.filter(f=>!hat(s,f.id)).slice(0,2);
function forsche(s,id,ev=()=>{}){const f=wahl(s).find(f=>f.id===id);if(!f||s.geld<f.preis)return false;s.geld-=f.preis;s.probe={id,rest:f.zeit,zeit:f.zeit};ev('probe',id);return true}
function ruehre(s,ev=()=>{}){if(!s.probe)return false;s.probe.rest-=TIPPZEIT;ev('ruehr');return true}
// Fest: für kurze Zeit viele Leute an einem Ort, jeder Tipp verkauft extra
function festTipp(s,ev=()=>{}){const f=s.fest;if(!f)return false;const o=s.ort[f.k],g=o?preisOrt(s,f.k)*2:preis(s,f.k);s.geld+=g;f.n++;s.glaeser+=o?5:1;ev('festkauf',f.k,g);if(f.n>=12){s.fest=null;ev('festende',f.k)}return true}
function stadt(s,dt,ev){const f=s.fab;if(!f.da)return;
 if(f.auto&&f.kisten<RAMPE){f.band+=dt/bandZeit(s);if(f.band>=1){f.band=0;fuellen(s,ev)}}
 for(const k in s.ort){const o=s.ort[k];if(o.vorrat>0){o.takt+=dt/STADT[k].alle;if(o.takt>=1){o.takt=0;o.vorrat--;o.n++;s.glaeser+=5;const g=preisOrt(s,k);s.geld+=g;ev('verkauf',k,g)}}}
 if(s.fahrer&&s.wagen.some(w=>!w.k)){let b=null;for(const k in s.ort)if(braucht(s,k)&&(!b||s.ort[k].vorrat+kommt(s,k)<s.ort[b].vorrat+kommt(s,b)))b=k;if(b&&f.kisten>=Math.min(ladung(s),4))liefern(s,b,ev)}
 for(const w of s.wagen)if(w.k){rolle(s,w,dt,Math.max(1.800,LANG[w.k]/tempo(s)));if(w.t>=1){if(w.hin){w.hin=false;w.t=0;s.ort[w.k].vorrat+=w.last;s.geliefert++;ev('geliefert',w.k,w.last)}else{w.k=null;w.t=0;ev('zurueck')}}}
 if(s.probe){s.probe.rest-=dt;if(s.probe.rest<=0){const id=s.probe.id;s.probe=null;s.fertig.push(id);ev('entdeckt',id)}}
 if(hat(s,'automat')){s.auto+=dt;if(s.auto>=1){s.auto=0;const g=Math.round(60*sorten(s));s.geld+=g;ev('automat',g)}}}
// Feste gibt es, sobald überall jemand hilft: erst an den Ständen, später an den Orten der Stadt
function feste(s,dt,ev){if(s.fest){s.fest.t-=dt;if(s.fest.t<=0){const k=s.fest.k;s.fest=null;ev('festende',k)}return}
 const L=s.fab.auto?Object.keys(s.ort):s.schritt>6&&s.schritt<11?Object.keys(s.st):[];if(!L.length||(s.festT-=dt)>0)return;s.festT=9;const k=L[(s.festN=(s.festN||0)+1)%L.length];s.fest={k,t:14,n:0};ev('fest',k)}
function neuerGast(q,D,ev){const p={weg:D.kommt,k:q.k};q.schl.push(p);ev('gast',q.k,p)}
w.DK={ORTE,SCHRITTE,KISTE,GIESS,zitPreis,neu,angebot,kauf,tipp,hole,wohin,takt,preis,bereit,STADT,VOLL,RAMPE,FORSCHUNG,WEGE,ort,zu,hat,nach,preisOrt,fuellen,braucht,kommt,liefern,wahl,forsche,ruehre,festTipp,tempo,ladung};
})(typeof window==='undefined'?globalThis:window);
