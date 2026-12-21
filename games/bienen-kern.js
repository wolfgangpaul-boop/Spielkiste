// Bienenhof: Wirtschaft und Regeln ohne Bildschirm (läuft auch in Node für den Rechenspieler).
// Alles hängt an einem Spielstand-Objekt s; tick(s,dt) lässt die Zeit laufen (auch für die Zeit, in der das Spiel zu war).
// Kette: Stöcke füllen sich mit Waben → Ernten bringt sie zur Honigschleuder → Kurbeln macht Honig, dabei fällt Wachs ab
// → Kerzenzieherei (Wachs → Kerzen), Metkeller (Honig → Met) → Kundschaft am Marktstand zahlt doppelt, „Verkaufen“ den einfachen Preis.
// Langzeit: Imkerwissen (Verbesserungen), Dorffest-Aufträge, Bienensammlung, Jahreszeiten, neues Bienenjahr mit Ruhmsternen.
(function(root){
'use strict';
// ---------- Plätze auf dem Hof ----------
// Vier Gebiete mit je sechs Plätzen. x/y in Breiten des Hofbilds (0..1), y über alle Gebiete gezählt.
const REG=[
 {id:'wiese',name:'Wiese',stage:1,cost:0},
 {id:'obst',name:'Obstwiese',stage:5,cost:2500},
 {id:'bach',name:'Bachufer',stage:8,cost:60000},
 {id:'wald',name:'Waldrand',stage:11,cost:1500000}];
let SPOTS=[]; // wird vom Spiel mit den vermessenen Plätzen gefüllt (setSpots); für Node gibt es Ersatzwerte
function defSpots(){const o=[];for(let r=0;r<REG.length;r++)for(let k=0;k<6;k++)o.push({x:.2+(k%3)*.3,y:r*1+(k<3?.35:.7),r});return o}
const N=24,PER=6;
let NB=[];
const NEAR=.34; // so weit reichen Blumen (in Bildbreiten)
function setSpots(sp){SPOTS=sp;NB=SPOTS.map((a,i)=>SPOTS.map((b,j)=>j!==i&&Math.hypot(a.x-b.x,a.y-b.y)<NEAR?j:-1).filter(j=>j>=0))}
setSpots(defSpots());
// ---------- Bienenstock ----------
const HIVE={rate:[0,.05,.12,.28,.62,1.35],cap:[0,10,24,60,150,380],up:[0,60,450,3200,24000],max:5,top:9};
const hiveCost=n=>n<1?0:Math.round(20*Math.pow(1.75,n-1)/5)*5;
// Blumen: Aufschlag für jeden Bienenstock in der Nähe, solange sie Wasser haben
const FLOW={
 klee:{name:'Kleebeet',bonus:.3,cost:25,stage:3,season:0},
 lavendel:{name:'Lavendelbeet',bonus:.6,cost:160,stage:4,season:1},
 sonne:{name:'Sonnenblumen',bonus:1,cost:900,stage:6,season:1},
 apfel:{name:'Apfelbaum',bonus:1.6,cost:6000,stage:9,season:0}};
const FORDER=['klee','lavendel','sonne','apfel'];
const WATER_TIME=240;
// ---------- Häuser ----------
const BLD={
 markt:{name:'Marktstand',cost:[0,0,600,5000,40000,300000],max:5,stage:1},
 schleuder:{name:'Honigschleuder',cost:[0,0,800,8000,60000],max:4,stage:1},
 kerzen:{name:'Kerzenzieherei',cost:[0,450,3000,18000,110000],max:4,stage:5},
 met:{name:'Metkeller',cost:[0,7000,40000,220000,1200000],max:4,stage:7},
 lager:{name:'Vorratskammer',cost:[0,0,300,2500,20000,150000,1000000],max:6,stage:1}};
const ROW=['markt','schleuder','kerzen','met','lager'];
const PRICE={honig:3,kerzen:14,met:32};
const CANDLE_WAX=2,MET_HONEY=4;
const LAGER=[0,60,200,800,3000,12000,50000];
const CAPF={honig:1,wachs:.5,kerzen:.25,met:1/6};
const CUST_STAGE=2,FEST_STAGE=7;
// ---------- Imkerwissen ----------
// a = Ast (Bienen, Werkstatt, Markt), need = vorher nötig, st = ab Hofstufe, c = Taler, h = Herzen
const RES=[
 {id:'b1',a:0,name:'Größere Waben',d:'Bienenstöcke fassen die Hälfte mehr.',c:300,h:3,st:3},
 {id:'b2',a:0,name:'Fleißige Bienen',d:'Alle Stöcke sammeln 15 % mehr.',c:1500,h:8,st:4,need:'b1'},
 {id:'b3',a:0,name:'Schwarmglück',d:'Wilde Schwärme kommen doppelt so oft.',c:5000,h:15,st:5,need:'b1'},
 {id:'b4',a:0,name:'Weite Flüge',d:'Blumen wirken auf Stöcke weiter weg.',c:20000,h:30,st:7,need:'b2'},
 {id:'b5',a:0,name:'Imkerin',d:'Erntet und schleudert von selbst, auch wenn das Spiel zu ist.',c:60000,h:50,st:8,need:'b2'},
 {id:'b6',a:0,name:'Königinnen\u00adzucht',d:'Alle Stöcke sammeln 30 % mehr.',c:400000,h:120,st:10,need:'b4'},
 {id:'w1',a:1,name:'Große Trommel',d:'Jede Kurbeldrehung schleudert doppelt so viel.',c:400,h:3,st:3},
 {id:'w2',a:1,name:'Wachspresse',d:'Beim Schleudern fällt die Hälfte mehr Wachs ab.',c:2500,h:10,st:5,need:'w1'},
 {id:'w3',a:1,name:'Flinke Hände',d:'Kerzen entstehen ein Drittel schneller.',c:8000,h:18,st:6,need:'w2'},
 {id:'w4',a:1,name:'Große Kammer',d:'In die Vorratskammer passt die Hälfte mehr.',c:15000,h:25,st:6,need:'w1'},
 {id:'w5',a:1,name:'Tiefer Keller',d:'Met entsteht ein Drittel schneller.',c:80000,h:60,st:8,need:'w3'},
 {id:'w6',a:1,name:'Wachsguss',d:'Eine Kerze braucht nur noch halb so viel Wachs.',c:500000,h:140,st:10,need:'w5'},
 {id:'m1',a:2,name:'Stamm\u00adkundschaft',d:'Leute wünschen sich mehr und kommen öfter.',c:600,h:4,st:3},
 {id:'m2',a:2,name:'Gute Preise',d:'Alles bringt 15 % mehr Taler.',c:3000,h:12,st:4,need:'m1'},
 {id:'m3',a:2,name:'Frische Blumen',d:'Einmal Gießen reicht doppelt so lange.',c:6000,h:15,st:5,need:'m1'},
 {id:'m4',a:2,name:'Gärtner',d:'Hält alle Blumen gegossen.',c:40000,h:45,st:7,need:'m3'},
 {id:'m5',a:2,name:'Vierter Platz am Stand',d:'Vier Leute können gleichzeitig warten.',c:90000,h:70,st:9,need:'m2'},
 {id:'m6',a:2,name:'Ruf im Dorf',d:'Herzen machen die Waren bis zu dreimal so teuer.',c:700000,h:160,st:11,need:'m5'}];
const RESMAP={};RES.forEach(r=>RESMAP[r.id]=r);
const has=(s,id)=>!!s.res[id];
// ---------- Bienensammlung ----------
const BEES=[
 {id:'honig',name:'Honigbiene',d:'+5 % Waben'},
 {id:'hummel',name:'Hummel',d:'Blumen wirken 10 % stärker'},
 {id:'mauer',name:'Mauerbiene',d:'+5 % Waben'},
 {id:'holz',name:'Holzbiene',d:'Kerzen 10 % schneller'},
 {id:'sand',name:'Sandbiene',d:'+10 % Platz in der Kammer'},
 {id:'woll',name:'Wollbiene',d:'Kundschaft zahlt 10 % mehr'},
 {id:'seide',name:'Seidenbiene',d:'Met 10 % schneller'},
 {id:'gold',name:'Goldbiene',d:'+10 % Waben'}];
const bee=(s,id)=>!!(s.bees&&s.bees[id]);
// ---------- Jahreszeiten ----------
// wechseln alle zwei Tage nach der Uhr: Frühling (Klee, Apfel blühen stärker), Sommer (Lavendel, Sonnenblumen), Herbst (Honig teurer)
const SEASONS=['Frühling','Sommer','Herbst'];
const seasonAt=ms=>Math.floor(ms/864e5/2)%3;
let clock=()=>Date.now();
const season=()=>seasonAt(clock());
// ---------- Hofstufen ----------
const T=(k,a,b,c)=>({k,a,b,c});
const STAGES=[
 null,
 {tasks:[T('hives',2),T('harvest',10),T('earned',30)],unlock:'Kundschaft am Marktstand'},
 {tasks:[T('served',3),T('hivelvl',2),T('earned',200)],unlock:'Kleebeete und Imkerwissen'},
 {tasks:[T('flower',2,'klee'),T('watered',5),T('res',1)],unlock:'Lavendel'},
 {tasks:[T('flower',1,'lavendel'),T('hives',4),T('earned',2500)],unlock:'Kerzenzieherei und Obstwiese'},
 {tasks:[T('bld',1,'kerzen'),T('reg',2),T('sold',10,'kerzen')],unlock:'Sonnenblumen'},
 {tasks:[T('flower',2,'sonne'),T('served',25),T('res',5)],unlock:'Metkeller und Dorffest'},
 {tasks:[T('bld',1,'met'),T('sold',10,'met'),T('fest',1)],unlock:'Bachufer'},
 {tasks:[T('reg',3),T('hives',11),T('res',9)],unlock:'Apfelbäume'},
 {tasks:[T('flower',2,'apfel'),T('hivelvl',4),T('fest',3)],unlock:'Prachtbeuten'},
 {tasks:[T('hivelvl',5),T('bees',3),T('earned',1000000)],unlock:'Waldrand'},
 {tasks:[T('reg',4),T('bld',3,'met'),T('res',15)],unlock:''},
 {tasks:[T('hivelvl',5,null,6),T('fest',6),T('earned',10000000)],unlock:''},
 {tasks:[T('bees',6),T('res',18),T('earned',50000000)],unlock:'Neues Bienenjahr'}];
const LAST=STAGES.length-1;
function stageDef(n){if(n<=LAST)return STAGES[n];const e=5e7*Math.pow(2.5,n-LAST);return{tasks:[T('earned',Math.round(e/1e6)*1e6)],unlock:''}}

function fresh(keep){const plots=[];for(let i=0;i<N;i++)plots.push({k:'empty'});
 plots[1]={k:'hive',l:1,h:0,c:0};
 const s={v:3,t:0,taler:10,waben:0,honig:0,wachs:0,kerzen:0,met:0,herzen:0,plots,reg:1,
  bld:{markt:1,schleuder:1,kerzen:0,met:0,lager:1},res:{},cust:[],custT:8,fest:null,festT:0,bees:{},stars:0,year:1,
  stage:1,cp:0,mp:0,st:{harvest:0,earned:0,served:0,watered:0,fest:0,sold:{honig:0,kerzen:0,met:0}}};
 if(keep){s.bees=keep.bees||{};s.stars=keep.stars||0;s.year=(keep.year||1)+1}
 return s}
// ältere Spielstände übernehmen (Fassung 1 lag im Raster mit 16 Plätzen)
function migrate(o){if(!o||!Array.isArray(o.plots))return null;if(o.v===3)return o;if(o.v!==1&&o.v!==2)return null;
 const s=fresh();['taler','honig','wachs','kerzen','met','herzen','waben','cp','mp'].forEach(k=>{if(typeof o[k]==='number')s[k]=o[k]});
 const old=o.plots.filter(p=>p.k==='hive'||p.k==='flower').slice(0,PER*2);
 s.plots=s.plots.map(()=>({k:'empty'}));old.forEach((p,k)=>{s.plots[k]=p.k==='hive'?{k:'hive',l:p.l,h:p.h||0,c:p.c||0}:{k:'flower',f:p.f,w:1,c:p.c||0}});
 if(!s.plots.some(p=>p.k==='hive'))s.plots[1]={k:'hive',l:1,h:0,c:0};
 ['markt','kerzen','met','lager'].forEach(b=>{if(o.bld&&o.bld[b])s.bld[b]=o.bld[b]});
 const st=Math.max(1,Math.min(9,o.v===1?(o.stage<=3?o.stage:o.stage+1):o.stage));s.stage=st;
 s.reg=old.length>PER||st>=6?2:1;if(st>=4&&!(o.bld&&o.bld.lager))s.bld.lager=Math.min(4,1+Math.floor(st/3));
 if(o.st){s.st.harvest=o.st.harvest||0;s.st.earned=o.st.earned||0;s.st.served=o.st.served||0;s.st.watered=o.st.watered||0;Object.assign(s.st.sold,o.st.sold||{})}
 s.t=o.t||0;clamp(s);return s}

// ---------- Werte, die vom Wissen und der Sammlung abhängen ----------
const regOf=i=>Math.floor(i/PER);
const open=(s,i)=>regOf(i)<s.reg;
const starMul=s=>1+.1*(s.stars||0);
function rateMul(s){let m=1;if(has(s,'b2'))m*=1.15;if(has(s,'b6'))m*=1.3;if(bee(s,'honig'))m*=1.05;if(bee(s,'mauer'))m*=1.05;if(bee(s,'gold'))m*=1.1;return m*starMul(s)}
const hiveCap=(s,l)=>Math.round(HIVE.cap[l]*(has(s,'b1')?1.5:1));
const cap=(s,r)=>Math.round(LAGER[s.bld.lager]*CAPF[r]*(has(s,'w4')?1.5:1)*(bee(s,'sand')?1.1:1));
const waxPer=s=>.5*(has(s,'w2')?1.5:1);
const candleWax=s=>has(s,'w6')?1:CANDLE_WAX;
const candleTime=(s,l)=>6/l*(has(s,'w3')?2/3:1)*(bee(s,'holz')?.9:1);
const metTime=(s,l)=>9/l*(has(s,'w5')?2/3:1)*(bee(s,'seide')?.9:1);
const waterTime=s=>WATER_TIME*(has(s,'m3')?2:1);
const custMax=s=>has(s,'m5')?4:3;
const custGap=s=>(20+Math.min(25,s.stage*2))*(has(s,'m1')?.75:1);
const priceMul=l=>1+.3*(l-1);
const heartMul=s=>1+Math.min(has(s,'m6')?2:1,s.herzen/100);
const unitPrice=(s,r)=>PRICE[r]*priceMul(s.bld.markt)*heartMul(s)*(has(s,'m2')?1.15:1)*(r==='honig'&&season()===2?1.2:1)*starMul(s);
function flowerBonus(s,f){let b=FLOW[f].bonus;if(bee(s,'hummel'))b*=1.1;const se=season();if(se<2&&FLOW[f].season===se)b*=1.3;return b}
const near=(s,i)=>has(s,'b4')?SPOTS.map((a,j)=>j!==i&&Math.hypot(a.x-SPOTS[i].x,a.y-SPOTS[i].y)<NEAR*1.35?j:-1).filter(j=>j>=0):NB[i];
const wet=p=>p.k==='flower'&&p.w>0;
function bonus(s,i){let b=0;for(const j of near(s,i)){const p=s.plots[j];if(wet(p))b+=flowerBonus(s,p.f)}return b}
function hiveRate(s,i){const p=s.plots[i];return HIVE.rate[p.l]*(1+bonus(s,i))*rateMul(s)}
const hives=s=>s.plots.filter(p=>p.k==='hive');
function totalRate(s){let r=0;s.plots.forEach((p,i)=>{if(p.k==='hive')r+=hiveRate(s,i)});return r}
const free=(s,r)=>Math.max(0,cap(s,r)-s[r]);
function clamp(s){['honig','wachs','kerzen','met'].forEach(r=>{s[r]=Math.min(s[r],cap(s,r))})}

// ---------- Zeit ----------
function tick(s,dt){const out={honig:0,kerzen:0,met:0,auto:0,cust:0,fest:false};if(!(dt>0))return out;
 const auto=has(s,'b5'),wt=waterTime(s),gard=has(s,'m4');
 s.plots.forEach(p=>{if(p.k==='flower')p.w=gard?1:Math.max(0,p.w-dt/wt)});
 s.plots.forEach((p,i)=>{if(p.k!=='hive')return;const add=hiveRate(s,i)*dt,c=hiveCap(s,p.l);p.h=Math.min(c,(p.h||0)+add);
  if(auto){const n=Math.min(p.h,free(s,'honig'));if(n>0){p.h-=n;gain(s,n);out.honig+=n;out.auto+=n}}});
 if(s.bld.kerzen>0){s.cp+=dt;const ct=candleTime(s,s.bld.kerzen),cw=candleWax(s);while(s.cp>=ct){if(s.wachs<cw||free(s,'kerzen')<1){s.cp=Math.min(s.cp,ct);break}s.cp-=ct;s.wachs-=cw;s.kerzen++;out.kerzen++}}
 if(s.bld.met>0){s.mp+=dt;const mt=metTime(s,s.bld.met);while(s.mp>=mt){if(s.honig<MET_HONEY||free(s,'met')<1){s.mp=Math.min(s.mp,mt);break}s.mp-=mt;s.honig-=MET_HONEY;s.met++;out.met++}}
 if(s.stage>=CUST_STAGE){const mx=custMax(s);s.custT-=dt;while(s.custT<=0){if(s.cust.length<mx){s.cust.push(newCust(s));out.cust++}s.custT+=custGap(s);if(s.cust.length>=mx){s.custT=Math.max(s.custT,1);break}}}
 if(s.stage>=FEST_STAGE&&!s.fest){s.festT-=dt;if(s.festT<=0){s.fest=newFest(s);out.fest=true}}
 return out}
function gain(s,jars){const n=Math.min(jars,free(s,'honig'));s.honig+=n;s.wachs=Math.min(cap(s,'wachs'),s.wachs+n*waxPer(s));s.st.harvest+=n;return n}
function harvest(s,i){const p=s.plots[i];if(!p||p.k!=='hive')return 0;const n=Math.floor(p.h||0);if(n<1)return 0;p.h-=n;s.waben+=n;return n}
function harvestAll(s){let n=0;s.plots.forEach((p,i)=>{n+=harvest(s,i)});return n}
// Schleudern: Waben → Honig, Wachs fällt ab
function spin(s,n){const k=Math.min(n,s.waben,free(s,'honig'));if(k<=0)return 0;s.waben-=k;gain(s,k);return k}
const turnSize=(s,load)=>Math.max(2,Math.ceil(load/(has(s,'w1')?2:4)*(1+.25*(s.bld.schleuder-1))));
function sellAll(s){const t0={};let t=0;
 for(const r of['honig','kerzen','met']){const res=r==='honig'&&s.bld.met>0?Math.min(24,cap(s,'honig')):0;const n=Math.max(0,Math.floor(s[r])-res);t0[r]=n;s[r]-=n;s.st.sold[r]+=n;t+=n*unitPrice(s,r)}
 t=Math.round(t);earn(s,t);return{taler:t,honig:t0.honig,kerzen:t0.kerzen,met:t0.met}}
function earn(s,t){s.taler+=t;s.st.earned+=t}
function canSell(s){return Math.floor(s.honig)+Math.floor(s.kerzen)+Math.floor(s.met)>0}
// ---------- Kundschaft ----------
let rnd=Math.random;
function newCust(s){const st=s.stage,big=has(s,'m1')?1.5:1,base=Math.round((2+st)*big),w={honig:base+Math.floor(rnd()*(base+1))};
 if(s.bld.kerzen&&rnd()<.7)w.kerzen=1+Math.floor(rnd()*Math.max(1,st/2)*big);
 if(s.bld.met&&rnd()<.6)w.met=1+Math.floor(rnd()*Math.max(1,st/3)*big);
 if(w.kerzen&&rnd()<.4)delete w.honig;
 for(const r in w)w[r]=Math.max(1,Math.min(w[r],Math.floor(cap(s,r)*.6)));
 return{p:Math.floor(rnd()*4),w}}
function canServe(s,k){const c=s.cust[k];if(!c)return false;for(const r in c.w)if(Math.floor(s[r])<c.w[r])return false;return true}
function custPay(s,c){let t=0;for(const r in c.w)t+=c.w[r]*unitPrice(s,r);return Math.round(t*2*(bee(s,'woll')?1.1:1))}
function serve(s,k){if(!canServe(s,k))return 0;const c=s.cust[k];for(const r in c.w){s[r]-=c.w[r];s.st.sold[r]+=c.w[r]}
 const t=custPay(s,c);earn(s,t);s.herzen++;s.st.served++;s.cust.splice(k,1);if(s.cust.length===custMax(s)-1)s.custT=Math.min(s.custT,custGap(s)*.5);return t}
// ---------- Dorffest: große Bestellung ohne Zeitdruck ----------
function newFest(s){const r=totalRate(s)*60,base=Math.max(40,r*8),w={honig:Math.round(base/10)*10};
 if(s.bld.kerzen)w.kerzen=Math.max(5,Math.round(base/12/5)*5);if(s.bld.met)w.met=Math.max(3,Math.round(base/30));
 for(const k in w)w[k]=Math.max(1,Math.min(w[k],Math.floor(cap(s,k)*.9)));
 const missing=BEES.filter(b=>!bee(s,b.id));return{w,bee:missing.length&&s.st.fest%2===0?missing[0].id:null}}
function festPay(s){const f=s.fest;if(!f)return 0;let t=0;for(const r in f.w)t+=f.w[r]*unitPrice(s,r);return Math.round(t*4)}
function canFest(s){const f=s.fest;if(!f)return false;for(const r in f.w)if(Math.floor(s[r])<f.w[r])return false;return true}
function doFest(s){if(!canFest(s))return null;const f=s.fest,t=festPay(s);for(const r in f.w){s[r]-=f.w[r];s.st.sold[r]+=f.w[r]}earn(s,t);s.herzen+=10;s.st.fest++;
 if(f.bee)s.bees[f.bee]=1;s.fest=null;s.festT=20*60;return{taler:t,bee:f.bee}}
// Schwarm: neuer Stock; manchmal ist eine neue Bienenart dabei
function swarmBee(s){const missing=BEES.filter(b=>!bee(s,b.id)&&b.id!=='gold');if(!missing.length||rnd()>.35)return null;const b=missing[Math.floor(rnd()*missing.length)].id;s.bees[b]=1;return b}
function water(s,i){const p=s.plots[i];if(!p||p.k!=='flower'||p.w>.75)return false;p.w=1;s.st.watered++;return true}
const thirsty=p=>p.k==='flower'&&p.w<=.25;

// ---------- Kosten ----------
function costBuildHive(s){return hiveCost(hives(s).length)}
function costUpHive(s,i){const p=s.plots[i];if(p.l>=HIVE.max)return Infinity;if(p.l===4&&s.stage<HIVE.top+1)return Infinity;return HIVE.up[p.l]}
function costFlower(s,f){return FLOW[f].stage<=s.stage?FLOW[f].cost:Infinity}
function costBld(s,b){const d=BLD[b],l=s.bld[b];if(l>=d.max||s.stage<d.stage)return Infinity;return d.cost[l+1]}
function costReg(s,k){const r=REG[k];if(!r||k!==s.reg||s.stage<r.stage)return Infinity;return r.cost}
function resState(s,id){const r=RESMAP[id];if(has(s,id))return'have';if(s.stage<r.st||(r.need&&!has(s,r.need)))return'lock';return'open'}
function pay(s,c,h){if(!(c<=s.taler)||(h||0)>s.herzen)return false;s.taler-=c;if(h)s.herzen-=h;return true}
const refund=p=>Math.floor((p.c||0)/2);
function refundBld(s,b){const d=BLD[b];let c=0;for(let l=1;l<=s.bld[b];l++)c+=d.cost[l];return Math.floor(c/2)}
const canRemoveBld=b=>b==='kerzen'||b==='met';
const act={
 hive(s,i){const c=costBuildHive(s);if(!open(s,i)||s.plots[i].k!=='empty'||!pay(s,c))return false;s.plots[i]={k:'hive',l:1,h:0,c};return true},
 freeHive(s,i){if(!open(s,i)||s.plots[i].k!=='empty')return false;s.plots[i]={k:'hive',l:1,h:0,c:0};return true},
 up(s,i){const p=s.plots[i];if(p.k!=='hive')return false;const c=costUpHive(s,i);if(!pay(s,c))return false;p.l++;p.c=(p.c||0)+c;return true},
 flower(s,i,f){const p=s.plots[i];if(!open(s,i))return false;if(p.k!=='empty'&&!(p.k==='flower'&&p.f!==f))return false;const c=costFlower(s,f);if(!pay(s,c))return false;s.plots[i]={k:'flower',f,w:1,c};return true},
 bld(s,b){if(!pay(s,costBld(s,b)))return false;s.bld[b]++;if(b==='lager')clamp(s);return true},
 reg(s,k){if(!pay(s,costReg(s,k)))return false;s.reg++;return true},
 learn(s,id){const r=RESMAP[id];if(resState(s,id)!=='open'||!pay(s,r.c,r.h))return false;s.res[id]=1;return true},
 remove(s,i){const p=s.plots[i];if(p.k!=='hive'&&p.k!=='flower')return false;if(p.k==='hive'&&hives(s).length<=1)return false;
  const r=refund(p);if(p.k==='hive')s.waben+=Math.floor(p.h||0);s.plots[i]={k:'empty'};s.taler+=r;return r},
 removeBld(s,b){if(!canRemoveBld(b)||!s.bld[b])return false;const r=refundBld(s,b);s.bld[b]=0;s.taler+=r;return r}};
// Neues Bienenjahr: Ruhmsterne nach dem Verdienst; Bienensammlung und Sterne bleiben
const starsFor=s=>Math.floor(Math.sqrt(s.st.earned/1e6));
const canNewYear=s=>s.stage>LAST;
function newYear(s){if(!canNewYear(s))return null;const add=starsFor(s);return fresh({bees:s.bees,stars:(s.stars||0)+add,year:s.year})}

// ---------- Ziele ----------
function prog(s,t){const P=s.plots;
 switch(t.k){
  case'hives':return[hives(s).length,t.a];
  case'hivelvl':return[P.filter(p=>p.k==='hive'&&p.l>=t.a).length,t.c||1];
  case'flower':return[P.filter(p=>p.k==='flower'&&p.f===t.b).length,t.a];
  case'harvest':return[Math.floor(s.st.harvest),t.a];
  case'earned':return[s.st.earned,t.a];
  case'sold':return[s.st.sold[t.b]||0,t.a];
  case'served':return[s.st.served,t.a];
  case'watered':return[s.st.watered,t.a];
  case'res':return[Object.keys(s.res).length,t.a];
  case'reg':return[s.reg,t.a];
  case'fest':return[s.st.fest,t.a];
  case'bees':return[Object.keys(s.bees).length,t.a];
  case'bld':return[s.bld[t.b],t.a]}return[0,1]}
const done=(s,t)=>{const[a,b]=prog(s,t);return a>=b};
function stageDone(s){return stageDef(s.stage).tasks.every(t=>done(s,t))}
function nextStage(s){if(!stageDone(s))return false;s.stage++;if(s.stage===CUST_STAGE)s.custT=Math.min(s.custT,3);if(s.stage===FEST_STAGE)s.festT=Math.min(s.festT,30);return true}
const fmt=n=>Math.floor(n).toLocaleString('de-DE');
const RESN={honig:['Glas Honig','Gläser Honig'],kerzen:['Kerze','Kerzen'],met:['Flasche Met','Flaschen Met']};
const pl=(n,w)=>n===1?w[0]:w[1];
const big=a=>a>=1e6?(a/1e6).toLocaleString('de-DE',{maximumFractionDigits:1})+(a===1e6?'\u00a0Million':'\u00a0Millionen'):fmt(a);
function taskText(t){switch(t.k){
 case'hives':return t.a===2?'Stelle einen zweiten Bienenstock auf':`Habe ${t.a} Bienenstöcke`;
 case'hivelvl':return t.c>1?`Baue ${t.c} Bienenstöcke auf Stufe ${t.a} aus`:`Baue einen Bienenstock auf Stufe ${t.a} aus`;
 case'flower':return t.a===1?`Pflanze ${t.b==='apfel'?'einen Apfelbaum':'ein '+FLOW[t.b].name}`:`Pflanze ${t.a} ${{klee:'Kleebeete',lavendel:'Lavendelbeete',sonne:'Sonnenblumenbeete',apfel:'Apfelbäume'}[t.b]}`;
 case'harvest':return`Schleudere ${fmt(t.a)} Gläser Honig`;
 case'earned':return`Verdiene insgesamt ${big(t.a)} Taler`;
 case'sold':return`Verkaufe ${fmt(t.a)} ${pl(t.a,RESN[t.b])}`;
 case'served':return`Bediene ${fmt(t.a)} Leute am Marktstand`;
 case'watered':return`Gieße ${fmt(t.a)}-mal deine Blumen`;
 case'res':return t.a===1?'Lerne etwas im Imkerwissen':`Lerne ${t.a} Dinge im Imkerwissen`;
 case'reg':return`Kaufe ${['','','die Obstwiese','das Bachufer','den Waldrand'][t.a]} dazu`;
 case'fest':return t.a===1?'Liefere eine Bestellung fürs Dorffest':`Liefere ${t.a} Bestellungen fürs Dorffest`;
 case'bees':return`Finde ${t.a} Bienenarten`;
 case'bld':return t.a===1?({kerzen:'Baue die Kerzenzieherei',met:'Baue den Metkeller'}[t.b]||'Baue '+BLD[t.b].name):`Baue ${bldUpText(t.b,t.a)} aus`}return''}
function bldUpText(b,l){return({markt:'den Marktstand',kerzen:'die Kerzenzieherei',met:'den Metkeller',lager:'die Vorratskammer',schleuder:'die Honigschleuder'}[b])+' auf Stufe '+l}

const Kern={N,PER,REG,HIVE,FLOW,FORDER,BLD,ROW,PRICE,STAGES,LAST,RES,RESMAP,BEES,SEASONS,MET_HONEY,LAGER,CUST_STAGE,FEST_STAGE,
 setSpots,get SPOTS(){return SPOTS},get NB(){return NB},regOf,open,
 fresh,migrate,tick,harvest,harvestAll,spin,turnSize,sellAll,canSell,hiveRate,totalRate,bonus,near,cap,free,heartMul,unitPrice,hiveCap,waxPer,candleWax,candleTime,metTime,waterTime,custMax,season,seasonAt,
 newCust,canServe,custPay,serve,newFest,festPay,canFest,doFest,swarmBee,water,thirsty,wet,has,bee,resState,
 costBuildHive,costUpHive,costFlower,costBld,costReg,act,refund,refundBld,canRemoveBld,starsFor,canNewYear,newYear,starMul,
 prog,done,stageDef,stageDone,nextStage,taskText,bldUpText,priceMul,fmt,hives,setRnd(f){rnd=f},setClock(f){clock=f}};
if(typeof module!=='undefined')module.exports=Kern;else root.Kern=Kern;
})(this);
