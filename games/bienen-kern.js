// Bienenhof: Wirtschaft und Regeln ohne Bildschirm (läuft auch in Node für den Rechenspieler).
// Alles hängt an einem Spielstand-Objekt s; tick(s,dt) lässt die Zeit laufen (auch für die Zeit, in der das Spiel zu war).
// Ablauf: Stöcke füllen sich mit Waben → Ernten bringt die Waben zur Honigschleuder → Kurbeln macht Honig und Wachs
// → Kundschaft am Marktstand zahlt doppelt, „Verkaufen“ den einfachen Preis. Blumen helfen nur, solange sie gegossen sind.
(function(root){
'use strict';
const COLS=4,ROWS=4,N=COLS*ROWS;
// Bienenstock: Waben pro Sekunde und Platz für Waben je Stufe (eine Wabe ergibt ein Glas Honig)
const HIVE={rate:[0,.05,.12,.28,.62,1.35],cap:[0,10,24,60,150,380],up:[0,60,450,3200,24000],max:5,top:11};
const hiveCost=n=>n<1?0:Math.round(20*Math.pow(1.85,n-1)/5)*5; // n = Zahl der schon stehenden Stöcke
// Blumen: Aufschlag für jeden Bienenstock rundherum (auch schräg), solange sie Wasser haben
const FLOW={
 klee:{name:'Kleebeet',bonus:.3,cost:25,stage:3},
 lavendel:{name:'Lavendelbeet',bonus:.6,cost:160,stage:4},
 sonne:{name:'Sonnenblumen',bonus:1,cost:900,stage:7},
 apfel:{name:'Apfelbaum',bonus:1.6,cost:6000,stage:10}};
const FORDER=['klee','lavendel','sonne','apfel'];
const WATER_TIME=240; // so lange reicht einmal Gießen (Sekunden)
// Häuser oben auf dem Hof
const BLD={
 markt:{name:'Marktstand',cost:[0,0,600,5000,40000,300000],max:5,stage:1},
 schleuder:{name:'Honigschleuder',cost:[0,0],max:1,stage:1},
 kerzen:{name:'Kerzenzieherei',cost:[0,450,3000,18000,110000],max:4,stage:5},
 met:{name:'Metkeller',cost:[0,7000,40000,220000,1200000],max:4,stage:8},
 lager:{name:'Vorratskammer',cost:[0,0,300,2500,20000,150000,1000000],max:6,stage:1}};
const ROW=['markt','schleuder','kerzen','met'];
// Helfer
const HELP={
 imker:{name:'Imkerin',cost:6000,stage:6},
 gaertner:{name:'Gärtner',cost:9000,stage:7},
 karren:{name:'Marktkarren',cost:25000,stage:9}};
const HORDER=['imker','gaertner','karren'];
const PRICE={honig:3,kerzen:14,met:32};
const WAX_PER_JAR=.5,CANDLE_WAX=2,MET_HONEY=4;
const candleTime=l=>6/l,metTime=l=>9/l;
const priceMul=l=>1+.3*(l-1);
// Vorratskammer: so viel passt hinein (Honig; Wachs die Hälfte, Kerzen ein Viertel, Met ein Sechstel)
const LAGER=[0,60,200,800,3000,12000,50000];
const CAPF={honig:1,wachs:.5,kerzen:.25,met:1/6};
const cap=(s,r)=>Math.round(LAGER[s.bld.lager]*CAPF[r]);
// Kundschaft
const CUST_MAX=3,CUST_STAGE=2,CUST_PAY=2;
const custGap=s=>20+Math.min(25,s.stage*2); // Sekunden zwischen zwei Leuten
// Bauplätze: ab welcher Hofstufe man sie kaufen kann, und was sie kosten (die ersten sechs sind frei)
const PLOT_STAGE=[1,1,1,1,1,1,2,2,3,3,5,5,8,8,10,10];
const plotCost=k=>Math.round(120*Math.pow(2.6,k)/10)*10; // k = Zahl der schon gekauften Plätze
// Hofstufen mit je drei Zielen
const T=(k,a,b,c)=>({k,a,b,c});
const STAGES=[
 null,
 {tasks:[T('hives',2),T('harvest',10),T('earned',30)],unlock:'Kundschaft am Marktstand'},
 {tasks:[T('served',3),T('hivelvl',2),T('earned',200)],unlock:'Kleebeete'},
 {tasks:[T('flower',2,'klee'),T('watered',5),T('hives',4)],unlock:'Lavendel und neue Bauplätze'},
 {tasks:[T('flower',1,'lavendel'),T('lager',2),T('earned',2500)],unlock:'Kerzenzieherei'},
 {tasks:[T('bld',1,'kerzen'),T('sold',10,'kerzen'),T('served',15)],unlock:'Imkerin'},
 {tasks:[T('help',1,'imker'),T('hives',6),T('hivelvl',3)],unlock:'Sonnenblumen und Gärtner'},
 {tasks:[T('flower',2,'sonne'),T('help',1,'gaertner'),T('bld',2,'kerzen')],unlock:'Metkeller'},
 {tasks:[T('bld',1,'met'),T('sold',10,'met'),T('earned',60000)],unlock:'Marktkarren'},
 {tasks:[T('help',1,'karren'),T('hives',9),T('hivelvl',4)],unlock:'Apfelbäume'},
 {tasks:[T('flower',2,'apfel'),T('bld',3,'markt'),T('served',60)],unlock:'Prachtbeuten'},
 {tasks:[T('hivelvl',5),T('bld',3,'met'),T('lager',5)],unlock:''},
 {tasks:[T('hivelvl',5,null,4),T('flower',4,'apfel'),T('earned',3000000)],unlock:''},
 {tasks:[T('bld',5,'markt'),T('bld',4,'met'),T('earned',15000000)],unlock:''}];
const LAST=STAGES.length-1;
function stageDef(n){if(n<=LAST)return STAGES[n];const e=15e6*Math.pow(3,n-LAST);return{tasks:[T('earned',Math.round(e/1e5)*1e5)],unlock:''}}

function fresh(){const plots=[];for(let i=0;i<N;i++)plots.push(i<6?{k:'empty'}:{k:'lock'});
 plots[1]={k:'hive',l:1,h:0,c:0};
 return{v:2,t:0,taler:10,waben:0,honig:0,wachs:0,kerzen:0,met:0,herzen:0,plots,
  bld:{markt:1,schleuder:1,kerzen:0,met:0,lager:1},help:{imker:0,gaertner:0,karren:0},cust:[],custT:8,
  stage:1,bought:0,cp:0,mp:0,sell:0,st:{harvest:0,earned:0,served:0,watered:0,sold:{honig:0,kerzen:0,met:0}}}}
// alter Spielstand (erste Fassung) → neue Fassung
function migrate(o){if(!o||!Array.isArray(o.plots)||o.plots.length!==N)return null;if(o.v===2)return o;if(o.v!==1)return null;
 const s=fresh();['taler','honig','wachs','kerzen','met','bought','cp','mp'].forEach(k=>{if(typeof o[k]==='number')s[k]=o[k]});
 s.plots=o.plots.map(p=>p.k==='hive'?{k:'hive',l:p.l,h:p.h||0,c:0}:p.k==='flower'?{k:'flower',f:p.f,w:1,c:0}:{k:p.k});
 s.bld.markt=o.bld.markt||1;s.bld.kerzen=o.bld.kerzen||0;s.bld.met=o.bld.met||0;
 s.help.imker=o.bld.imker||0;s.help.karren=o.bld.karren||0;
 s.stage=o.stage<=3?o.stage:o.stage+1;s.bld.lager=Math.min(4,1+Math.floor(s.stage/3));
 if(o.st){s.st.harvest=o.st.harvest||0;s.st.earned=o.st.earned||0;Object.assign(s.st.sold,o.st.sold||{})}
 s.t=o.t||0;clamp(s);return s}

const nb=i=>{const r=i/COLS|0,c=i%COLS,o=[];for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){if(!dr&&!dc)continue;const R=r+dr,C=c+dc;if(R>=0&&R<ROWS&&C>=0&&C<COLS)o.push(R*COLS+C)}return o};
const NB=[];for(let i=0;i<N;i++)NB.push(nb(i));
const wet=p=>p.k==='flower'&&p.w>0;
function bonus(s,i){let b=0;for(const j of NB[i]){const p=s.plots[j];if(wet(p))b+=FLOW[p.f].bonus}return b}
function hiveRate(s,i){const p=s.plots[i];return HIVE.rate[p.l]*(1+bonus(s,i))}
const hives=s=>s.plots.filter(p=>p.k==='hive');
function totalRate(s){let r=0;s.plots.forEach((p,i)=>{if(p.k==='hive')r+=hiveRate(s,i)});return r}
const free=(s,r)=>Math.max(0,cap(s,r)-s[r]);
function clamp(s){['honig','wachs','kerzen','met'].forEach(r=>{s[r]=Math.min(s[r],cap(s,r))})}
// Beliebtheit: jedes Herz macht den Verkauf um 1 % teurer (höchstens doppelt)
const heartMul=s=>1+Math.min(1,s.herzen/100);
const unitPrice=(s,r)=>PRICE[r]*priceMul(s.bld.markt)*heartMul(s);

// Zeit laufen lassen. Gibt zurück, was dabei entstand (für Meldungen und Flug-Effekte).
function tick(s,dt){const out={honig:0,kerzen:0,met:0,taler:0,auto:0,cust:0};if(!(dt>0))return out;
 const auto=s.help.imker>0;
 // Blumen trocknen langsam aus (der Gärtner gießt)
 s.plots.forEach(p=>{if(p.k==='flower')p.w=s.help.gaertner?1:Math.max(0,p.w-dt/WATER_TIME)});
 s.plots.forEach((p,i)=>{if(p.k!=='hive')return;const add=hiveRate(s,i)*dt,c=HIVE.cap[p.l];
  p.h=Math.min(c,(p.h||0)+add);
  // die Imkerin erntet und schleudert gleich, solange in der Kammer Platz ist
  if(auto){const n=Math.min(p.h,free(s,'honig'));if(n>0){p.h-=n;gain(s,n);out.honig+=n;out.auto+=n}}});
 // Kerzenzieherei: Wachs wird zu Kerzen
 if(s.bld.kerzen>0){s.cp+=dt;const ct=candleTime(s.bld.kerzen);while(s.cp>=ct){if(s.wachs<CANDLE_WAX||free(s,'kerzen')<1){s.cp=Math.min(s.cp,ct);break}s.cp-=ct;s.wachs-=CANDLE_WAX;s.kerzen++;out.kerzen++}}
 // Metkeller: Honig wird zu Met
 if(s.bld.met>0){s.mp+=dt;const mt=metTime(s.bld.met);while(s.mp>=mt){if(s.honig<MET_HONEY||free(s,'met')<1){s.mp=Math.min(s.mp,mt);break}s.mp-=mt;s.honig-=MET_HONEY;s.met++;out.met++}}
 // Marktkarren: verkauft alle 10 Sekunden, was über die halbe Kammer hinausgeht (der Rest bleibt für die Kundschaft)
 if(s.help.karren>0){s.sell+=dt;if(s.sell>=10){s.sell=0;out.taler+=sellAll(s,.5).taler}}
 // Kundschaft kommt nach und nach (höchstens drei warten)
 if(s.stage>=CUST_STAGE){s.custT-=dt;while(s.custT<=0){if(s.cust.length<CUST_MAX){s.cust.push(newCust(s));out.cust++}s.custT+=custGap(s);if(s.cust.length>=CUST_MAX){s.custT=Math.max(s.custT,1);break}}}
 return out}
function gain(s,jars){const n=Math.min(jars,free(s,'honig'));s.honig+=n;s.wachs=Math.min(cap(s,'wachs'),s.wachs+n*WAX_PER_JAR);s.st.harvest+=n;return n}
// Ernten: Waben aus dem Stock zur Schleuder
function harvest(s,i){const p=s.plots[i];if(!p||p.k!=='hive')return 0;const n=Math.floor(p.h||0);if(n<1)return 0;p.h-=n;s.waben+=n;return n}
function harvestAll(s){let n=0;s.plots.forEach((p,i)=>{n+=harvest(s,i)});return n}
// Schleudern: Waben → Honig und Wachs (nur so viel, wie in die Kammer passt)
function spin(s,n){const k=Math.min(n,s.waben,free(s,'honig'));if(k<=0)return 0;s.waben-=k;gain(s,k);return k}
// Einmal rund kurbeln: ein Viertel der Waben, die beim Öffnen da waren, mindestens zwei
const turnSize=load=>Math.max(2,Math.ceil(load/4));
// Verkaufen am Stand: alles über keep (Anteil der Kammer) zum einfachen Preis
function sellAll(s,keep){const t0={};let t=0;
 for(const r of ['honig','kerzen','met']){let res=keep?Math.floor(cap(s,r)*keep):0;
  if(r==='honig'&&s.bld.met>0)res=Math.max(res,Math.min(24,cap(s,'honig')));
  const n=Math.max(0,Math.floor(s[r])-res);t0[r]=n;s[r]-=n;s.st.sold[r]+=n;t+=n*unitPrice(s,r)}
 t=Math.round(t);earn(s,t);return{taler:t,honig:t0.honig,kerzen:t0.kerzen,met:t0.met}}
function earn(s,t){s.taler+=t;s.st.earned+=t}
function canSell(s){return Math.floor(s.honig)+Math.floor(s.kerzen)+Math.floor(s.met)>0}
// Kundschaft: Wunsch je nach dem, was der Hof schon herstellt
let rnd=Math.random;
function newCust(s){const st=s.stage,base=2+st,w={honig:base+Math.floor(rnd()*(base+1))};
 if(s.bld.kerzen&&rnd()<.7)w.kerzen=1+Math.floor(rnd()*Math.max(1,st/2));
 if(s.bld.met&&rnd()<.6)w.met=1+Math.floor(rnd()*Math.max(1,st/3));
 if(w.kerzen&&rnd()<.4)delete w.honig;
 // nie mehr wünschen, als in die Kammer passt
 for(const r in w)w[r]=Math.max(1,Math.min(w[r],Math.floor(cap(s,r)*.8)));
 return{p:Math.floor(rnd()*4),w}}
function canServe(s,k){const c=s.cust[k];if(!c)return false;for(const r in c.w)if(Math.floor(s[r])<c.w[r])return false;return true}
function custPay(s,c){let t=0;for(const r in c.w)t+=c.w[r]*unitPrice(s,r);return Math.round(t*CUST_PAY)}
function serve(s,k){if(!canServe(s,k))return 0;const c=s.cust[k];for(const r in c.w){s[r]-=c.w[r];s.st.sold[r]+=c.w[r]}
 const t=custPay(s,c);earn(s,t);s.herzen++;s.st.served++;s.cust.splice(k,1);if(s.cust.length===CUST_MAX-1)s.custT=Math.min(s.custT,custGap(s)*.5);return t}
function water(s,i){const p=s.plots[i];if(!p||p.k!=='flower'||p.w>.75)return false;p.w=1;s.st.watered++;return true}
const thirsty=p=>p.k==='flower'&&p.w<=.25;

// Was kostet was? (Infinity = geht gerade nicht)
function costBuildHive(s){return hiveCost(hives(s).length)}
function costUpHive(s,i){const p=s.plots[i];if(p.l>=HIVE.max)return Infinity;if(p.l===4&&s.stage<HIVE.top)return Infinity;return HIVE.up[p.l]}
function costFlower(s,f){return FLOW[f].stage<=s.stage?FLOW[f].cost:Infinity}
function costBld(s,b){const d=BLD[b],l=s.bld[b];if(l>=d.max||s.stage<d.stage)return Infinity;return d.cost[l+1]}
function costHelp(s,h){const d=HELP[h];if(s.help[h]||s.stage<d.stage)return Infinity;return d.cost}
function costPlot(s,i){if(s.plots[i].k!=='lock'||PLOT_STAGE[i]>s.stage)return Infinity;return plotCost(s.bought)}
function pay(s,c){if(!(c<=s.taler))return false;s.taler-=c;return true}
// Abreißen: die Hälfte von dem, was hineingesteckt wurde, gibt es zurück
const refund=p=>Math.floor((p.c||0)/2);
function refundBld(s,b){const d=BLD[b];let c=0;for(let l=1;l<=s.bld[b];l++)c+=d.cost[l];return Math.floor(c/2)}
const canRemoveBld=b=>b==='kerzen'||b==='met';
const act={
 hive(s,i){const c=costBuildHive(s);if(s.plots[i].k!=='empty'||!pay(s,c))return false;s.plots[i]={k:'hive',l:1,h:0,c};return true},
 freeHive(s,i){if(s.plots[i].k!=='empty')return false;s.plots[i]={k:'hive',l:1,h:0,c:0};return true},
 up(s,i){const p=s.plots[i];if(p.k!=='hive')return false;const c=costUpHive(s,i);if(!pay(s,c))return false;p.l++;p.c=(p.c||0)+c;return true},
 flower(s,i,f){const p=s.plots[i];if(p.k!=='empty'&&!(p.k==='flower'&&p.f!==f))return false;const c=costFlower(s,f);if(!pay(s,c))return false;s.plots[i]={k:'flower',f,w:1,c};return true},
 bld(s,b){if(!pay(s,costBld(s,b)))return false;s.bld[b]++;if(b==='lager')clamp(s);return true},
 help(s,h){if(!pay(s,costHelp(s,h)))return false;s.help[h]=1;return true},
 plot(s,i){if(!pay(s,costPlot(s,i)))return false;s.plots[i]={k:'empty'};s.bought++;return true},
 remove(s,i){const p=s.plots[i];if(p.k!=='hive'&&p.k!=='flower')return false;if(p.k==='hive'&&hives(s).length<=1)return false;
  const r=refund(p);if(p.k==='hive')s.waben+=Math.floor(p.h||0);s.plots[i]={k:'empty'};earnBack(s,r);return r},
 removeBld(s,b){if(!canRemoveBld(b)||!s.bld[b])return false;const r=refundBld(s,b);s.bld[b]=0;earnBack(s,r);return r}};
function earnBack(s,r){s.taler+=r} // zählt nicht als verdient

// Ziele: [erreicht, Ziel]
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
  case'lager':return[s.bld.lager,t.a];
  case'help':return[s.help[t.b],1];
  case'bld':return[s.bld[t.b],t.a]}return[0,1]}
const done=(s,t)=>{const[a,b]=prog(s,t);return a>=b};
function stageDone(s){return stageDef(s.stage).tasks.every(t=>done(s,t))}
function nextStage(s){if(!stageDone(s))return false;s.stage++;if(s.stage===CUST_STAGE)s.custT=Math.min(s.custT,3);return true}
const fmt=n=>Math.floor(n).toLocaleString('de-DE');
const RES={honig:['Glas Honig','Gläser Honig'],kerzen:['Kerze','Kerzen'],met:['Flasche Met','Flaschen Met']};
const pl=(n,w)=>n===1?w[0]:w[1];
const big=a=>a>=1e6?(a/1e6).toLocaleString('de-DE',{maximumFractionDigits:1})+(a===1e6?'\u00a0Million':'\u00a0Millionen'):fmt(a);
function taskText(t){switch(t.k){
 case'hives':return t.a===2?'Stelle einen zweiten Bienenstock auf':`Habe ${t.a} Bienenstöcke`;
 case'hivelvl':return t.c>1?`Baue ${t.c} Bienenstöcke auf Stufe ${t.a} aus`:`Baue einen Bienenstock auf Stufe ${t.a} aus`;
 case'flower':return t.a===1?`Pflanze ${t.b==='apfel'?'einen Apfelbaum':'ein '+FLOW[t.b].name}`:`Pflanze ${t.a} ${{klee:'Kleebeete',lavendel:'Lavendelbeete',sonne:'Sonnenblumenbeete',apfel:'Apfelbäume'}[t.b]}`;
 case'harvest':return`Schleudere ${fmt(t.a)} Gläser Honig`;
 case'earned':return`Verdiene insgesamt ${big(t.a)} Taler`;
 case'sold':return`Verkaufe ${fmt(t.a)} ${pl(t.a,RES[t.b])}`;
 case'served':return`Bediene ${fmt(t.a)} Leute am Marktstand`;
 case'watered':return`Gieße ${fmt(t.a)}-mal deine Blumen`;
 case'lager':return`Baue die Vorratskammer auf Stufe ${t.a} aus`;
 case'help':return({imker:'Stelle die Imkerin ein',gaertner:'Stelle den Gärtner ein',karren:'Kaufe den Marktkarren'})[t.b];
 case'bld':return t.a===1?({kerzen:'Baue die Kerzenzieherei',met:'Baue den Metkeller'}[t.b]||'Baue '+BLD[t.b].name):`Baue ${bldUpText(t.b,t.a)} aus`}return''}
function bldUpText(b,l){return({markt:'den Marktstand',kerzen:'die Kerzenzieherei',met:'den Metkeller',lager:'die Vorratskammer'}[b])+' auf Stufe '+l}

const Kern={COLS,ROWS,N,HIVE,FLOW,FORDER,BLD,ROW,HELP,HORDER,PRICE,PLOT_STAGE,STAGES,LAST,WAX_PER_JAR,CANDLE_WAX,MET_HONEY,WATER_TIME,LAGER,CUST_MAX,CUST_STAGE,
 fresh,migrate,tick,harvest,harvestAll,spin,turnSize,sellAll,canSell,hiveRate,totalRate,bonus,NB,cap,free,heartMul,unitPrice,
 newCust,canServe,custPay,serve,water,thirsty,wet,
 costBuildHive,costUpHive,costFlower,costBld,costHelp,costPlot,act,refund,refundBld,canRemoveBld,
 prog,done,stageDef,stageDone,nextStage,taskText,bldUpText,priceMul,candleTime,metTime,fmt,hives,setRnd(f){rnd=f}};
if(typeof module!=='undefined')module.exports=Kern;else root.Kern=Kern;
})(this);
