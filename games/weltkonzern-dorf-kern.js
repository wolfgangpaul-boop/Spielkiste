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
 {was:'eis',k:'bad',preis:160},{was:'eis',k:'bahn',preis:260},{was:'stadt',preis:450}];
const neuStand=(k,offen)=>({k,offen,hilfe:false,eis:false,zit:KISTE,schl:[],neu:0,giess:0,ruhe:0,tipp:0,n:0,zug:0});
const neu=()=>({v:3,geld:0,t:0,schritt:0,glaeser:0,st:{schule:neuStand('schule',true),bad:neuStand('bad',false),bahn:neuStand('bahn',false)},markt:{da:false,fahrer:false,n:0,rad:null,liste:[]},ende:false});
const preis=(s,k)=>ORTE[k].preis*(s.st[k].eis?2:1);
const zitPreis=5;
// Was gerade zu kaufen ist (höchstens eine Sache)
function angebot(s){const a=SCHRITTE[s.schritt];if(!a||s.ende)return null;if(a.was==='hilfe'&&s.st[a.k].n<a.nach)return null;if(a.was==='rad'&&s.markt.n<a.nach)return null;return a}
function kauf(s,ev=()=>{}){const a=angebot(s);if(!a||s.geld<a.preis)return null;s.geld-=a.preis;s.schritt++;const q=a.k&&s.st[a.k];
 if(a.was==='hilfe')q.hilfe=true;if(a.was==='stand'){q.offen=true;q.zit=KISTE}if(a.was==='eis')q.eis=true;if(a.was==='rad')s.markt.fahrer=true;if(a.was==='stadt')s.ende=true;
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
  if(m.rad){const r=m.rad,F=FAHRT[r.k]*(m.fahrer?.75:1);r.t+=dt/F;if(r.hin&&r.t>=1){r.hin=false;r.t=0;s.st[r.k].zit=KISTE;m.n++;ev('kiste',r.k)}else if(!r.hin&&r.t>=1){m.rad=null;ev('radDa')}}}}
function neuerGast(q,D,ev){const p={weg:D.kommt,k:q.k};q.schl.push(p);ev('gast',q.k,p)}
w.DK={ORTE,SCHRITTE,KISTE,GIESS,zitPreis,neu,angebot,kauf,tipp,hole,wohin,takt,preis,bereit};
})(typeof window==='undefined'?globalThis:window);
