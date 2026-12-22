// Leuchtturmhafen: Wirtschaft ohne Bild und Ton. Wird vom Spiel und vom Rechenspieler (Node) benutzt.
// Grundsatz: jeder Kauf wirkt sofort spürbar, das nächste Ziel ist immer nah (Meilensteine je Bootsart verdoppeln),
// und wer weitersegelt (neue Küste), behält einen Dauerbonus.
(function(root){
'use strict';
const BOATS=[
 {id:'ruder',  name:'Ruderboot',    line:'fisch',row:'C',t:6,  v:1,     c:8,      lv:1,sz:.62},
 {id:'kahn',   name:'Bergungskahn', line:'berge',row:'C',t:15, v:12,    c:120,    lv:1,sz:.8},
 {id:'kutter', name:'Fischkutter',  line:'fisch',row:'B',t:30, v:140,   c:2200,   lv:2,sz:.95},
 {id:'taucher',name:'Taucherboot',  line:'berge',row:'B',t:60, v:1500,  c:40000,  lv:3,sz:.9},
 {id:'hochsee',name:'Hochseekutter',line:'fisch',row:'A',t:120,v:20000, c:800000, lv:5,sz:1.05},
 // Boote, die es nur an einer Küste gibt (k = Art der Küste)
 {id:'hummer', name:'Hummerboot',   line:'fisch',row:'A',t:90, v:5200,  c:170000, lv:4,sz:.95,k:2},
 {id:'lotse',  name:'Lotsenboot',   line:'berge',row:'A',t:90, v:5200,  c:170000, lv:4,sz:.95,k:3},
 {id:'eis',    name:'Eisbrecher',   line:'fisch',row:'A',t:90, v:5200,  c:170000, lv:4,sz:1,  k:4}];
const GROW=[1.2,1.21,1.22,1.23,1.24,1.235,1.235,1.235];
// Art der Küste: 1 Fischerbucht, 2 Klippenhafen, 3 Nebelinsel, 4 Winterhafen. Ferne Küsten wechseln zwischen 2, 3 und 4
const kind=s=>{const c=s.coast||1;return c<=4?c:2+(c-5)%3};
const FLEET={};
function fleet(s){const k=kind(s);return FLEET[k]||(FLEET[k]=BOATS.filter(B=>!B.k||B.k===k).sort((a,b)=>a.c-b.c))}
// Stellschrauben (vom Rechenspieler abgestimmt)
const K={lv:1.25,ord:1.5,coast:4,coast2:1.6,pf:4,pv:.1};
// Meilensteine: bei so vielen Booten einer Art verdoppelt sich ihr Fang
const MILES=[10,25,50,100,150,200,300,400,500];
const GROUNDS=[
 {id:'bucht',  name:'Heringsbucht',  line:'fisch',tm:1,  ym:1,  lv:1,txt:'Ruhiges Wasser, viele Heringe.'},
 {id:'strand', name:'Treibgutstrand',line:'berge',tm:1,  ym:1,  lv:1,txt:'Hier spült das Meer Kisten an.'},
 {id:'klippen',name:'Klippen',       line:'fisch',tm:1.4,ym:2,  lv:2,txt:'Kabeljau zwischen den Felsen.'},
 {id:'riff',   name:'Korallenriff',  line:'berge',tm:1.5,ym:2.2,lv:3,txt:'Versunkene Ladung am Riff.'},
 {id:'see',    name:'Offene See',    line:'fisch',tm:2,  ym:3.2,lv:5,txt:'Große Schwärme weit draußen.'},
 {id:'wrack',  name:'Wrackfeld',     line:'berge',tm:2.1,ym:3.5,lv:3,txt:'Alte Schiffe voller Fracht.'}];
const BUILD=[
 {id:'markt', name:'Fischmarkt',    c:50,   gr:2.2, max:50,lv:1,eff:l=>`Alles bringt ${l*10} % mehr`,step:'Jede Stufe: alles 10 % mehr'},
 {id:'lager', name:'Lagerhaus',     c:200,  gr:1.9, max:20,lv:1,eff:l=>`Boote arbeiten ${awayH(l)} Stunden ohne dich`,step:'Jede Stufe: eine Stunde länger ohne dich'},
 {id:'raeu',  name:'Räucherei',     c:2000, gr:2.3, max:40,lv:2,eff:l=>`Fisch bringt ${l*25} % mehr`,step:'Jede Stufe: Fisch 25 % mehr'},
 {id:'museum',name:'Hafenmuseum',   c:15000,gr:1,   max:1, lv:3,eff:()=>'Deine Funde bringen doppelt so viel',step:'Stellt deine Funde aus. Danach bringen sie doppelt so viel.'},
 {id:'netz',  name:'Netzmacherei',  c:30000,gr:2.3, max:40,lv:3,eff:l=>`Bergegut bringt ${l*25} % mehr`,step:'Jede Stufe: Bergegut 25 % mehr'},
 {id:'werft', name:'Werft',         c:300000,gr:3,max:15,lv:4,eff:l=>`Fahrten ${Math.round((1-Math.pow(.93,l))*100)} % kürzer`,step:'Jede Stufe: Fahrten 7 % kürzer'},
 {id:'eis',   name:'Eishaus',       c:4e6,  gr:2.6,   max:30,lv:5,eff:l=>`Alles bringt ${l*20} % mehr`,step:'Jede Stufe: alles 20 % mehr'},
 {id:'meister',name:'Hafenmeisterei',c:5e7, gr:2.5, max:10,lv:6,eff:l=>`Aufträge zahlen ${l*50} % mehr`,step:'Jede Stufe: Aufträge 50 % mehr'}];
const awayH=l=>Math.min(24,4+(l||0));
// ---------- Der große Leuchtturm ----------
// Wird mit Bausteinen gebaut, nicht mit Talern, und bleibt an jeder neuen Küste erhalten.
// Fünf Bauabschnitte zu je fünf Schritten. Jeder Schritt bringt dauerhaft mehr, jeder fertige Abschnitt etwas Besonderes (p).
const TURM=[{n:'Fundament',p:'Doppelt so viel Treibgut'},{n:'Untere Stockwerke',p:'3 Stunden länger offline'},{n:'Hoher Turm',p:'Aufträge: +1 Baustein'},{n:'Laternenhaus',p:'Funde eine Stunde früher'},{n:'Leuchtturminsel',p:'Ein Viertel mehr Perlen'}];
const TURM_N=25,TURM_PV=.12;
const turmN=s=>(s.turm&&s.turm.n)||0,turmEt=s=>Math.floor(turmN(s)/5);
const turmCost=s=>{const n=turmN(s);return n<5?2:Math.round(4+n*2.2+n*n*.12)};
const canTurm=s=>turmN(s)<TURM_N&&s.turm.st>=turmCost(s);
function turmBuild(s){if(!canTurm(s))return false;s.turm.st-=turmCost(s);s.turm.n++;return true}
const addStones=(s,n)=>{s.turm=s.turm||{n:0,st:0};s.turm.st+=n;return n};
const turmMul=s=>1+turmN(s)*TURM_PV;
const awayPlus=s=>turmEt(s)>=2?3:0;
const awayHours=s=>awayH(s.b.lager)+awayPlus(s);
const LEVEL={max:8,taler:[0,0,300,2e4,1e6,6e7,5e9,3e11,4e12],stars:[0,0,1,4,8,13,19,26,34],
 names:['','Fischerbucht','Kleiner Hafen','Hafen mit Steg','Hafen mit Mole','Großer Hafen','Hochseehafen','Handelshafen','Leuchtturmhafen']};
const WRECKS=[
 {id:'kutter', name:'Gesunkener Kutter',h:1, find:.08,lv:3},
 {id:'handel', name:'Handelsschiff',    h:4, find:.3,lv:3},
 {id:'galeone',name:'Alte Galeone',     h:12,find:.6,lv:4}];
const SETS=[
 {id:'see', name:'Seefahrt', items:[['kompass','Kompass'],['sextant','Sextant'],['fernrohr','Fernrohr'],['karte','Seekarte'],['steuerrad','Steuerrad'],['glocke','Schiffsglocke']]},
 {id:'schatz',name:'Schatz', items:[['muenzen','Goldmünzen'],['anker','Goldener Anker'],['krone','Krone'],['kelch','Silberkelch'],['perlen','Perlenkette'],['ring','Siegelring']]},
 {id:'meer', name:'Meeresgrund',items:[['muschel','Riesenmuschel'],['koralle','Rote Koralle'],['seestern','Seestern'],['schnecke','Meeresschnecke'],['perle','Große Perle'],['seeigel','Seeigel']]},
 {id:'schiff',name:'Schiffsteile',items:[['galion','Galionsfigur'],['laterne','Schiffslaterne'],['kanone','Kleine Kanone'],['rad','Flaschenzug'],['bullauge','Bullauge'],['wimpel','Alter Wimpel']]},
 {id:'post', name:'Briefe und Flaschen',items:[['flasche','Flaschenpost'],['buddel','Buddelschiff'],['tinte','Tintenfass'],['siegel','Wachssiegel'],['logbuch','Logbuch'],['brief','Alter Brief']]},
 {id:'werk', name:'Werkzeug',items:[['hammer','Schiffshammer'],['knoten','Knotentafel'],['nadel','Netznadel'],['lot','Senklot'],['hobel','Hobel'],['kiste','Werkzeugkiste']]}];
const FINDS=[];SETS.forEach(s=>s.items.forEach(([id,name])=>FINDS.push({id,name,set:s.id})));

function fresh(keep){return{v:2,taler:20,total:0,boats:{},ground:{},b:{},lv:1,stars:0,pend:{},caught:{fisch:0,berge:0},
 orders:[null,null,null],ordT:[45,100,160],finds:keep?keep.finds:[],coast:keep?keep.coast:1,pearls:keep?keep.pearls:0,best:keep?keep.best:0,life:keep?keep.life||0:0,turm:keep&&keep.turm?keep.turm:{n:0,st:4},sp:null,bo:0,exp:null,t:Date.now(),seed:keep?keep.seed:7}}
const cnt=(s,id)=>s.boats[id]||0;
// verdientes Geld: total zählt je Küste (für Perlen), life über alle Küsten (Bestenliste)
function add(s,x){s.taler+=x;s.total+=x;s.life=(s.life||0)+x}
const unlockedGrounds=(s,line)=>GROUNDS.filter(g=>g.line===line&&g.lv<=s.lv);
// Jede Bootsart hat ihren eigenen Fanggrund; das Wrackfeld gehört der Bergungsfahrt
const HOMEG={ruder:'bucht',kahn:'strand',kutter:'klippen',taucher:'riff',hochsee:'see',hummer:'klippen',lotse:'riff',eis:'see'};
function groundOf(s,B){return GROUNDS.find(x=>x.id===HOMEG[B.id])}
const setsDone=s=>SETS.filter(st=>st.items.every(([id])=>s.finds.includes(id))).length;
const milesOf=n=>MILES.filter(m=>n>=m).length;
const nextMile=n=>MILES.find(m=>m>n)||null;
// Dauerbonus: Funde (+3 % je Stück, +25 % je volle Sammlung) und Perlen von früheren Küsten (+5 % je Perle)
// Das Hafenmuseum verdoppelt, was die Funde bringen
const findMul=s=>(1+(s.finds.length*.03+setsDone(s)*.25)*(s.b.museum?2:1));
const permMul=s=>findMul(s)*(1+s.pearls*K.pv)*turmMul(s);
const lvMul=s=>Math.pow(K.lv,s.lv-1);
const allMul=s=>(1+.1*(s.b.markt||0))*(1+.2*(s.b.eis||0))*lvMul(s)*permMul(s)*(s.bo>0?2:1);
const lineMul=(s,line)=>line==='fisch'?1+.25*(s.b.raeu||0):1+.25*(s.b.netz||0);
const tripMul=s=>Math.pow(.93,s.b.werft||0);
const tripOf=(s,B)=>B.t*groundOf(s,B).tm*tripMul(s);
// Taler je Fahrt eines einzelnen Boots
const valueOf=(s,B)=>B.v*groundOf(s,B).ym*Math.pow(2,milesOf(cnt(s,B.id)))*lineMul(s,B.line)*allMul(s);
const rateOf=(s,B)=>cnt(s,B.id)*valueOf(s,B)/tripOf(s,B); // Taler je Sekunde
const income=s=>fleet(s).reduce((a,B)=>a+rateOf(s,B),0);
// Zeit vergeht: der Fang wartet auf dem Boot (pend), bis es im Hafen auslädt; autoUnload zahlt sofort
function tick(s,dt,autoUnload){let e=0;for(const B of fleet(s)){const r=rateOf(s,B)*dt;if(!r)continue;
 if(autoUnload){add(s,r);e+=r;s.caught[B.line]+=cnt(s,B.id)/tripOf(s,B)*dt}else s.pend[B.id]=(s.pend[B.id]||0)+r}
 if(s.bo>0)s.bo=Math.max(0,s.bo-dt);tickOrders(s,dt);return e}
function unload(s,id,bonus){const B=BOATS.find(b=>b.id===id);const x=(s.pend[id]||0)*(bonus||1);s.pend[id]=0;add(s,x);
 const units=x/Math.max(1e-9,valueOf(s,B))*cnt(s,B.id)/Math.max(1,cnt(s,B.id));s.caught[B.line]+=units;return{x,units}}
const boatCost=(s,B,n)=>{const g=GROW[BOATS.indexOf(B)],c0=B.c*Math.pow(g,cnt(s,B.id));n=n||1;return Math.ceil(c0*(Math.pow(g,n)-1)/(g-1))};
function maxBuy(s,B){const g=GROW[BOATS.indexOf(B)],c0=B.c*Math.pow(g,cnt(s,B.id));if(s.taler<c0)return 0;return Math.max(1,Math.floor(Math.log(s.taler*(g-1)/c0+1)/Math.log(g)))}
const buildCost=(s,b)=>Math.ceil(b.c*Math.pow(b.gr,s.b[b.id]||0));
// Aufträge: „Fange 300 Fisch“, „Berge 40 Kisten“ – Fortschritt zählt ab Annahme
function rnd(s){s.seed=(s.seed*16807)%2147483647;return (s.seed-1)/2147483646}
function unitsPerMin(s,line){let u=0;for(const B of fleet(s))if(B.line===line)u+=cnt(s,B.id)/tripOf(s,B)*60;return u}
function newOrder(s){const lines=['fisch'];if(unitsPerMin(s,'berge')>0)lines.push('berge');const line=lines[Math.floor(rnd(s)*lines.length)];
 const mins=[2,4,8][Math.floor(rnd(s)*3)];const per=Math.max(1,unitsPerMin(s,line));const need=Math.max(5,Math.round(per*mins/5)*5);
 const val=income(s)/(s.bo>0?2:1)*60*mins;return{line,need,start:s.caught[line],taler:Math.round(Math.max(30,val*K.ord*(1+.5*(s.b.meister||0)))),stars:mins>=8?2:1,mins}}
const orderProg=(s,o)=>Math.max(0,Math.min(o.need,s.caught[o.line]-o.start));
function deliver(s,i){const o=s.orders[i];if(!o||orderProg(s,o)<o.need)return null;add(s,o.taler);s.stars+=o.stars;o.steine=addStones(s,o.stars+(turmEt(s)>=3?1:0));s.orders[i]=null;s.ordT[i]=30;return o}
function tickOrders(s,dt){for(let i=0;i<3;i++){if(s.orders[i])continue;s.ordT[i]=(s.ordT[i]||0)-dt;if(s.ordT[i]<=0&&income(s)>0)s.orders[i]=newOrder(s)}}
// Jede neue Küste braucht mehr Geld; die Perlen gleichen das aus
// ab der sechsten Küste flacher: Perlen wachsen nur noch langsam, sonst stünde das Spiel vor der letzten Stufe tagelang still
const coastMul=s=>{const c=(s.coast||1)-1;return Math.pow(K.coast,Math.min(c,4))*Math.pow(K.coast2,Math.max(0,c-4))};
const needTaler=(s,lv)=>LEVEL.taler[lv]*coastMul(s);
const canLevel=s=>s.lv<LEVEL.max&&s.taler>=needTaler(s,s.lv+1)&&s.stars>=LEVEL.stars[s.lv+1];
function levelUp(s){if(!canLevel(s))return false;s.taler-=needTaler(s,s.lv+1);s.lv++;return true}
// Weitersegeln: ab Hafenstufe 7. Perlen nach verdientem Geld dieser Küste
const pearlsFor=s=>Math.max((s.coast||1)===1&&s.lv>=3?3:0,Math.floor(K.pf*Math.log10(Math.max(1,s.total/(1e6*coastMul(s))))*(turmEt(s)>=5?1.25:1)));
// Weitersegeln: an der ersten Küste ab Hafenstufe 5, an jeder weiteren eine Stufe später
// die erste Fahrt geht schon ab Stufe 3, damit man früh eine neue Küste sieht
const sailLv=s=>(s.coast||1)===1?3:Math.min(LEVEL.max,4+s.coast);
const canSail=s=>s.lv>=sailLv(s)&&pearlsFor(s)>0;
function sail(s){if(!canSail(s))return null;const p=pearlsFor(s);const keep={finds:s.finds,coast:s.coast+1,pearls:s.pearls+p,best:Math.max(s.best,s.total),life:s.life,seed:s.seed,turm:s.turm};
 const n=fresh(keep);Object.keys(s).forEach(k=>delete s[k]);Object.assign(s,n);return p}
// Bergungsfahrt
function startExp(s,w,now){if(s.exp||s.lv<w.lv)return false;s.exp={w:w.id,end:now+w.h*3600e3,start:now};return true}
const expDone=(s,now)=>!!s.exp&&now>=s.exp.end;
function collectExp(s,now){if(!expDone(s,now))return null;const w=WRECKS.find(x=>x.id===s.exp.w);s.exp=null;const got=[];
 if(rnd(s)<w.find){const L=FINDS.filter(f=>!s.finds.includes(f.id));if(L.length){const f=L[Math.floor(rnd(s)*L.length)];s.finds.push(f.id);got.push(f)}}
 const money=Math.round(Math.max(50,income(s)*w.h*3600*.15));add(s,money);return{got,money,w}}
// Tauchgang: das Schiff ist zurück, am Wrack wird selbst gesucht. Ob dort ein Fundstück liegt, steht vorher fest;
// finden muss man es selbst (diveEnd mit got=true). Die Ladung (Taler) gibt es immer.
function diveStart(s,now){if(!expDone(s,now))return null;const w=WRECKS.find(x=>x.id===s.exp.w);const L=FINDS.filter(f=>!s.finds.includes(f.id));
 const has=L.length&&rnd(s)<Math.min(1,w.find*1.8);const f=has?L[Math.floor(rnd(s)*L.length)]:null;
 return{w,find:f,money:Math.round(Math.max(50,income(s)*w.h*3600*.15))}}
function diveEnd(s,d,got,extra){s.exp=null;addStones(s,DIVE_ST);add(s,d.money+(extra||0));if(got&&d.find&&!s.finds.includes(d.find.id))s.finds.push(d.find.id);return got&&d.find?d.find:null}
// Minispiele an den Fanggründen: alle 3 Stunden je Ort, jeder Fang bringt 40 Sekunden Einnahmen
const MG_CD=3*3600*1000,DIVE_ST=3;
const cdMul=s=>turmEt(s)>=4?2/3:1;
function mgLeft(s,id,now){return Math.max(0,((s.mg||{})[id]||0)-now)}
function mgStart(s,id,now){if(mgLeft(s,id,now)>0)return false;(s.mg=s.mg||{})[id]=now+MG_CD*cdMul(s);return true}
function mgPay(s,n){return Math.round(Math.max(5,income(s)*40)*n)}
// ---------- Besonderheit je Küste ----------
// Klippenhafen: Hummerkörbe. Nebelinsel: Schiffe, die den Weg nicht finden. Winterhafen: Eisschollen, danach Polarlicht.
// Drei Plätze mit verschieden langer Wartezeit (Minuten), Lohn in Minuten Einnahmen und Bausteine
const SP=[{w:40,pay:4,st:1},{w:120,pay:8,st:2},{w:300,pay:15,st:3}],SP_LV=2,BOOST=180;
const spOn=s=>kind(s)>1&&s.lv>=SP_LV;
function spInit(s,now){if(spOn(s)&&!s.sp)s.sp=[now,now+4*60e3,now+12*60e3]}
const spReady=(s,i,now)=>spOn(s)&&!!s.sp&&now>=s.sp[i];
function spTake(s,i,now){if(!spReady(s,i,now))return null;const q=SP[i],gold=rnd(s)<.15;s.sp[i]=now+q.w*60e3*cdMul(s);
 const money=Math.round(Math.max(20,income(s)*60*q.pay*(gold?3:1)));add(s,money);const steine=addStones(s,q.st);let stern=0,licht=0;
 if(kind(s)===3){s.stars++;stern=1}
 if(kind(s)===4&&![0,1,2].some(j=>spReady(s,j,now))){s.bo=BOOST;licht=1}
 return{money,gold,steine,stern,licht}}
const api={kind,fleet,TURM,TURM_N,TURM_PV,turmN,turmEt,turmCost,canTurm,turmBuild,turmMul,addStones,awayPlus,awayHours,SP,SP_LV,BOOST,DIVE_ST,cdMul,spOn,spInit,spReady,spTake,mgLeft,mgStart,mgPay,MG_CD,diveStart,diveEnd,findMul,add,K,BOATS,GROW,MILES,GROUNDS,BUILD,LEVEL,WRECKS,SETS,FINDS,awayH,fresh,cnt,unlockedGrounds,groundOf,setsDone,milesOf,nextMile,permMul,lvMul,allMul,tripOf,valueOf,rateOf,income,tick,unload,
 boatCost,maxBuy,buildCost,rnd,unitsPerMin,newOrder,orderProg,deliver,tickOrders,coastMul,needTaler,canLevel,levelUp,pearlsFor,sailLv,canSail,sail,startExp,expDone,collectExp};
if(typeof module!=='undefined')module.exports=api;else root.HafenCore=api;
})(this);
