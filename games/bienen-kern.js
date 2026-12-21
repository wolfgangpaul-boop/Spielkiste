// Bienenhof: Wirtschaft und Regeln ohne Bildschirm (läuft auch in Node für den Rechenspieler).
// Alles hängt an einem Spielstand-Objekt s; tick(s,dt) lässt die Zeit laufen (auch für die Zeit, in der das Spiel zu war).
(function(root){
'use strict';
const COLS=4,ROWS=4,N=COLS*ROWS;
// Bienenstock: Ertrag in Gläsern pro Sekunde und Platz für Gläser je Stufe
const HIVE={rate:[0,.05,.12,.28,.62,1.35],cap:[0,10,24,60,150,380],up:[0,60,450,3200,24000],max:5};
const hiveCost=n=>n<1?0:Math.round(20*Math.pow(1.85,n-1)/5)*5; // n = Zahl der schon stehenden Stöcke
// Blumen: Aufschlag für jeden Bienenstock rundherum (auch schräg)
const FLOW={
 klee:{name:'Kleebeet',bonus:.3,cost:25,stage:2},
 lavendel:{name:'Lavendelbeet',bonus:.6,cost:160,stage:3},
 sonne:{name:'Sonnenblumen',bonus:1,cost:900,stage:6},
 apfel:{name:'Apfelbaum',bonus:1.6,cost:6000,stage:9}};
const FORDER=['klee','lavendel','sonne','apfel'];
// Häuser in der oberen Reihe
const BLD={
 markt:{name:'Marktstand',cost:[0,0,600,5000,40000,300000],max:5,stage:1},
 kerzen:{name:'Kerzenzieherei',cost:[0,450,3000,18000,110000],max:4,stage:4},
 met:{name:'Metkeller',cost:[0,7000,40000,220000,1200000],max:4,stage:7},
 imker:{name:'Imkerin',cost:[0,1500],max:1,stage:5},
 karren:{name:'Marktkarren',cost:[0,18000],max:1,stage:8}};
const PRICE={honig:3,kerzen:14,met:32};
const WAX_PER_JAR=.5,CANDLE_WAX=2,MET_HONEY=4;
const candleTime=l=>6/l,metTime=l=>9/l;
const priceMul=l=>1+.3*(l-1);
// Bauplätze: ab welcher Hofstufe man sie kaufen kann, und was sie kosten (die ersten sechs sind frei)
const PLOT_STAGE=[1,1,1,1,1,1,2,2,3,3,5,5,7,7,9,9];
const plotCost=k=>Math.round(120*Math.pow(2.6,k)/10)*10; // k = Zahl der schon gekauften Plätze
// Hofstufen mit je drei Aufgaben
const T=(k,a,b,c)=>({k,a,b,c});
const STAGES=[
 null,
 {tasks:[T('hives',2),T('harvest',10),T('earned',30)],unlock:'Kleebeete'},
 {tasks:[T('flower',2,'klee'),T('hivelvl',2),T('earned',250)],unlock:'Lavendel und neue Bauplätze'},
 {tasks:[T('hives',4),T('flower',1,'lavendel'),T('earned',900)],unlock:'Kerzenzieherei'},
 {tasks:[T('bld',1,'kerzen'),T('sold',10,'kerzen'),T('hivelvl',3)],unlock:'Imkerin'},
 {tasks:[T('bld',1,'imker'),T('hives',6),T('earned',6000)],unlock:'Sonnenblumen'},
 {tasks:[T('flower',2,'sonne'),T('harvest',1500),T('bld',2,'kerzen')],unlock:'Metkeller'},
 {tasks:[T('bld',1,'met'),T('sold',10,'met'),T('earned',40000)],unlock:'Marktkarren'},
 {tasks:[T('bld',1,'karren'),T('hives',9),T('hivelvl',4)],unlock:'Apfelbäume'},
 {tasks:[T('flower',2,'apfel'),T('bld',3,'markt'),T('earned',150000)],unlock:'Prachtbeuten'},
 {tasks:[T('hivelvl',5),T('bld',3,'met'),T('hives',12)],unlock:''},
 {tasks:[T('hivelvl',5,null,4),T('flower',4,'apfel'),T('earned',2500000)],unlock:''},
 {tasks:[T('bld',5,'markt'),T('bld',4,'met'),T('earned',12000000)],unlock:''}];
const LAST=STAGES.length-1;
function stageDef(n){if(n<=LAST)return STAGES[n];const e=12e6*Math.pow(3,n-LAST);return{tasks:[T('earned',Math.round(e/1e5)*1e5)],unlock:''}}

function fresh(){const plots=[];for(let i=0;i<N;i++)plots.push(i<6?{k:'empty'}:{k:'lock'});
 plots[1]={k:'hive',l:1,h:0};
 return{v:1,t:0,taler:10,honig:0,wachs:0,kerzen:0,met:0,plots,bld:{markt:1,kerzen:0,met:0,imker:0,karren:0},
  stage:1,bought:0,cp:0,mp:0,sell:0,st:{harvest:0,earned:0,sold:{honig:0,kerzen:0,met:0}}}}

const nb=i=>{const r=i/COLS|0,c=i%COLS,o=[];for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){if(!dr&&!dc)continue;const R=r+dr,C=c+dc;if(R>=0&&R<ROWS&&C>=0&&C<COLS)o.push(R*COLS+C)}return o};
const NB=[];for(let i=0;i<N;i++)NB.push(nb(i));
function bonus(s,i){let b=0;for(const j of NB[i]){const p=s.plots[j];if(p.k==='flower')b+=FLOW[p.f].bonus}return b}
function hiveRate(s,i){const p=s.plots[i];return HIVE.rate[p.l]*(1+bonus(s,i))}
const hives=s=>s.plots.filter(p=>p.k==='hive');
function totalRate(s){let r=0;s.plots.forEach((p,i)=>{if(p.k==='hive')r+=hiveRate(s,i)});return r}

// Zeit laufen lassen. Gibt zurück, was dabei entstand (für Meldungen und Flug-Effekte).
function tick(s,dt){const out={honig:0,kerzen:0,met:0,taler:0,auto:0};if(!(dt>0))return out;
 const auto=s.bld.imker>0;
 s.plots.forEach((p,i)=>{if(p.k!=='hive')return;const add=hiveRate(s,i)*dt;
  if(auto){gain(s,add);out.honig+=add;out.auto+=add}else{const c=HIVE.cap[p.l];p.h=Math.min(c,(p.h||0)+add)}});
 // Kerzenzieherei: Wachs wird zu Kerzen
 if(s.bld.kerzen>0){s.cp+=dt;const ct=candleTime(s.bld.kerzen);while(s.cp>=ct){if(s.wachs<CANDLE_WAX){s.cp=Math.min(s.cp,ct);break}s.cp-=ct;s.wachs-=CANDLE_WAX;s.kerzen++;out.kerzen++}}
 // Metkeller: Honig wird zu Met
 if(s.bld.met>0){s.mp+=dt;const mt=metTime(s.bld.met);while(s.mp>=mt){if(s.honig<MET_HONEY){s.mp=Math.min(s.mp,mt);break}s.mp-=mt;s.honig-=MET_HONEY;s.met++;out.met++}}
 // Marktkarren verkauft alle 10 Sekunden; vom Honig bleibt ein Vorrat für den Metkeller
 if(s.bld.karren>0){s.sell+=dt;if(s.sell>=10){s.sell=0;out.taler+=sellAll(s,true).taler}}
 return out}
function gain(s,jars){s.honig+=jars;s.wachs+=jars*WAX_PER_JAR;s.st.harvest+=jars}
function harvest(s,i){const p=s.plots[i];if(!p||p.k!=='hive')return 0;const n=Math.floor(p.h||0);if(n<1)return 0;p.h-=n;gain(s,n);return n}
function harvestAll(s){let n=0;s.plots.forEach((p,i)=>{n+=harvest(s,i)});return n}
function sellAll(s,keep){const m=priceMul(s.bld.markt),res=keep&&s.bld.met>0?Math.min(Math.floor(s.honig),24):0;
 const h=Math.max(0,Math.floor(s.honig)-res),k=Math.floor(s.kerzen),me=Math.floor(s.met);
 const t=Math.round((h*PRICE.honig+k*PRICE.kerzen+me*PRICE.met)*m);
 s.honig-=h;s.kerzen-=k;s.met-=me;s.st.sold.honig+=h;s.st.sold.kerzen+=k;s.st.sold.met+=me;earn(s,t);
 return{taler:t,honig:h,kerzen:k,met:me}}
function earn(s,t){s.taler+=t;s.st.earned+=t}
function canSell(s){return Math.floor(s.honig)+Math.floor(s.kerzen)+Math.floor(s.met)>0}

// Was kostet was? (Infinity = geht gerade nicht)
function costBuildHive(s){return hiveCost(hives(s).length)}
function costUpHive(s,i){const p=s.plots[i];if(p.l>=HIVE.max)return Infinity;if(p.l===4&&s.stage<10)return Infinity;return HIVE.up[p.l]}
function costFlower(s,f){return FLOW[f].stage<=s.stage?FLOW[f].cost:Infinity}
function costBld(s,b){const d=BLD[b],l=s.bld[b];if(l>=d.max||s.stage<d.stage)return Infinity;return d.cost[l+1]}
function costPlot(s,i){if(s.plots[i].k!=='lock'||PLOT_STAGE[i]>s.stage)return Infinity;return plotCost(s.bought)}
function pay(s,c){if(!(c<=s.taler))return false;s.taler-=c;return true}
const act={
 hive(s,i){if(s.plots[i].k!=='empty'||!pay(s,costBuildHive(s)))return false;s.plots[i]={k:'hive',l:1,h:0};return true},
 up(s,i){if(s.plots[i].k!=='hive'||!pay(s,costUpHive(s,i)))return false;s.plots[i].l++;return true},
 flower(s,i,f){const p=s.plots[i];if(p.k!=='empty'&&!(p.k==='flower'&&p.f!==f))return false;if(!pay(s,costFlower(s,f)))return false;s.plots[i]={k:'flower',f};return true},
 bld(s,b){if(!pay(s,costBld(s,b)))return false;s.bld[b]++;return true},
 plot(s,i){if(!pay(s,costPlot(s,i)))return false;s.plots[i]={k:'empty'};s.bought++;return true},
 clear(s,i){const p=s.plots[i];if(p.k!=='flower')return false;s.plots[i]={k:'empty'};return true}};

// Aufgaben: [erreicht, Ziel]
function prog(s,t){const P=s.plots;
 switch(t.k){
  case'hives':return[hives(s).length,t.a];
  case'hivelvl':return[P.filter(p=>p.k==='hive'&&p.l>=t.a).length,t.c||1];
  case'flower':return[P.filter(p=>p.k==='flower'&&p.f===t.b).length,t.a];
  case'harvest':return[Math.floor(s.st.harvest),t.a];
  case'earned':return[s.st.earned,t.a];
  case'sold':return[s.st.sold[t.b]||0,t.a];
  case'bld':return[s.bld[t.b],t.a]}return[0,1]}
const done=(s,t)=>{const[a,b]=prog(s,t);return a>=b};
function stageDone(s){return stageDef(s.stage).tasks.every(t=>done(s,t))}
function nextStage(s){if(!stageDone(s))return false;s.stage++;return true}
const fmt=n=>Math.floor(n).toLocaleString('de-DE');
const RES={honig:['Glas Honig','Gläser Honig'],kerzen:['Kerze','Kerzen'],met:['Flasche Met','Flaschen Met']};
const pl=(n,w)=>n===1?w[0]:w[1];
function taskText(t){switch(t.k){
 case'hives':return t.a===2?'Stelle einen zweiten Bienenstock auf':`Habe ${t.a} Bienenstöcke`;
 case'hivelvl':return t.c>1?`Baue ${t.c} Bienenstöcke auf Stufe ${t.a} aus`:`Baue einen Bienenstock auf Stufe ${t.a} aus`;
 case'flower':return t.a===1?`Pflanze ${t.b==='apfel'?'einen Apfelbaum':'ein '+FLOW[t.b].name}`:`Pflanze ${t.a} ${{klee:'Kleebeete',lavendel:'Lavendelbeete',sonne:'Sonnenblumenbeete',apfel:'Apfelbäume'}[t.b]}`;
 case'harvest':return`Ernte ${fmt(t.a)} Gläser Honig`;
 case'earned':return`Verdiene insgesamt ${t.a>=1e6?(t.a/1e6).toLocaleString('de-DE',{maximumFractionDigits:1})+(t.a===1e6?'\u00a0Million':'\u00a0Millionen'):fmt(t.a)} Taler`;
 case'sold':return`Verkaufe ${fmt(t.a)} ${pl(t.a,RES[t.b])}`;
 case'bld':return t.a===1?({kerzen:'Baue die Kerzenzieherei',met:'Baue den Metkeller',imker:'Stelle die Imkerin ein',karren:'Kaufe den Marktkarren'}[t.b]||'Baue '+BLD[t.b].name):`Baue ${bldUpText(t.b,t.a)} aus`}return''}
function bldUpText(b,l){return({markt:'den Marktstand',kerzen:'die Kerzenzieherei',met:'den Metkeller'}[b])+' auf Stufe '+l}

const Kern={COLS,ROWS,N,HIVE,FLOW,FORDER,BLD,PRICE,PLOT_STAGE,STAGES,LAST,WAX_PER_JAR,CANDLE_WAX,MET_HONEY,
 fresh,tick,harvest,harvestAll,sellAll,canSell,hiveRate,totalRate,bonus,NB,costBuildHive,costUpHive,costFlower,costBld,costPlot,act,
 prog,done,stageDef,stageDone,nextStage,taskText,bldUpText,priceMul,candleTime,metTime,fmt,hives};
if(typeof module!=='undefined')module.exports=Kern;else root.Kern=Kern;
})(this);
