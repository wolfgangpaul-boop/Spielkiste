// Bienenhof – Wirtschaft ohne Bildschirm (läuft auch in Node für den Rechenspieler)
// Fassung 4: ein Hof, fünf Betriebe mit Fortschrittsbalken, Meilensteine, Helfer, Verbesserungen, Bienenjahr
(function(root){
'use strict';
// ---------- Betriebe ----------
// c: Preis der ersten Stufe, r: Preisanstieg je Stufe, v: Taler je Runde und Stufe, t: Sekunden je Runde
const P=[
 {id:'klee',    name:'Strohkörbe',     prod:'Kleehonig',        img:'glas',  c:4,      r:1.07,v:1,     t:1.5},
 {id:'lavendel',name:'Bienenstöcke',   prod:'Lavendelhonig',    img:'lavendel', c:60,     r:1.15,v:20,    t:3},
 {id:'kerzen',  name:'Kerzenzieherei', prod:'Kerzen',           img:'kerze', c:1500,   r:1.14,v:200,   t:6},
 {id:'sonne',   name:'Bienenhaus',     prod:'Sonnenblumenhonig',img:'sonne', c:25000,  r:1.13,v:1800,  t:12},
 {id:'met',     name:'Metkeller',      prod:'Met',              img:'metfl', c:400000, r:1.12,v:16000, t:24}];
// Gebiete: gleiche Wirtschaft, eigenes Bild, eigene Namen. Die Erntekrone eines Gebiets schaltet das nächste frei.
const AREAS=[
 {id:'hof',name:'Bienenhof',img:'hof',h:['Imkerin Rosi','Imker Franz','Kerzenmacherin Grete','Imker Hans','Kellerjunge Sepp'],p:[['Strohkörbe','Kleehonig','glas'],['Bienenstöcke','Lavendelhonig','lavendel'],['Kerzenzieherei','Kerzen','kerze'],['Bienenhaus','Sonnenblumenhonig','sonne'],['Metkeller','Met','metfl']]},
 {id:'alm',name:'Bergalm',sp:'kuh',img:'alm',h:['Sennerin Vroni','Senn Toni','Kräuterfrau Resi','Imker Alois','Kellerbursch Sepp'],p:[['Bienenkisten','Almhonig','glas'],['Alpenrosenfeld','Alpenrosenhonig','alpenrose'],['Kräuterstube','Kräuterbonbons','bonbon'],['Bienenstand','Enzianhonig','enzian'],['Felsenkeller','Bergmet','metfl']]},
 {id:'see',name:'Seeufer',sp:'boot',img:'see',h:['Fischerin Lene','Fischer Jakob','Räuchermeisterin Anni','Imker Kurt','Kellerjunge Max'],p:[['Weidenkörbe','Weidenhonig','glas'],['Kornblumenbeuten','Seerosenhonig','seerose'],['Fischräucherei','Räucherfisch','fisch'],['Uferbienenstand','Schilfhonig','schilf'],['Uferkeller','Honigmet','metfl']]},
 {id:'lavendel',name:'Lavendelfeld',sp:'bluete',img:'lavendelfeld',h:['Madame Colette','Pierre','Seifensiederin Margot','Imker Louis','Kellerjunge Luc'],p:[['Lavendelkörbe','Lavendelhonig','lavendel'],['Lavendelbeuten','Duftsäckchen','duftsack'],['Seifensiederei','Lavendelseife','seife'],['Olivenbienenstand','Thymianhonig','glas'],['Gewölbekeller','Honigwein','metfl']]},
 {id:'wein',name:'Weinberg',sp:'lese',img:'weinberg',h:['Winzerin Klara','Winzer Georg','Kelterin Rosa','Imker Fritz','Kellerjunge Paul'],p:[['Rebenkörbe','Rebenhonig','glas'],['Traubenbeuten','Weintrauben','traube'],['Kelterhaus','Traubensaft','saft'],['Winzerbienenstand','Kastanienhonig','glas'],['Weinkeller','Rotwein','weinfl']]},
 {id:'kloster',name:'Klostergarten',sp:'ruhe',img:'kloster',h:['Schwester Agnes','Bruder Anselm','Schwester Hildegard','Bruder Benedikt','Novize Felix'],p:[['Klosterkörbe','Lindenhonig','glas'],['Kräuterbeuten','Klosterkräuter','kraeuter'],['Likörbrennerei','Kräuterlikör','likoer'],['Kapellenbienenstand','Wachskerzen','kerze'],['Klosterkeller','Klostermet','metfl']]},
 {id:'obst',name:'Obstgarten',sp:'apfel',img:'obstgarten',h:['Bäuerin Liesl','Bauer Sepp','Mostmeister Karl','Bäckerin Marie','Kellerjunge Toni'],p:[['Obstkörbe','Apfelblütenhonig','glas'],['Birnenbeuten','Birnen','birne'],['Mosterei','Apfelsaft','saft'],['Backhäuschen','Apfelkuchen','kuchen'],['Obstkeller','Apfelmet','metfl']]}];
function applyArea(s){let a=AREAS[(s&&s.area)||0]||AREAS[0];if(a.soon)a=AREAS[0];a.p.forEach((q,i)=>{P[i].name=q[0];P[i].prod=q[1];P[i].img=q[2];HELP[i].n=a.h[i]});return a}
const N=P.length,PIDX={};P.forEach((p,i)=>PIDX[p.id]=i);
// Helfer: arbeiten von selbst, auch wenn das Spiel zu ist
const HELP=[{n:'Imkerin Rosi',c:50},{n:'Imker Franz',c:800},{n:'Kerzenmacherin Grete',c:9000},{n:'Imker Hans',c:110000},{n:'Kellerjunge Sepp',c:1400000}];
// Meilensteine: je erreichte Stufe doppelt so schnell (bis 0,5 s), danach doppelte Ernte
const MILE=[25,50,100,150,200,250,300,350,400,450,500,600,700,800,900,1000];
const MIN_T=.5;
// Verbesserungen am Marktstand: einmal kaufen, für immer ×3 (bis zum neuen Bienenjahr)
const UPG=[];
{const tiers=[];for(let k=0,c=1e5;k<14;k++,c*=80)tiers.push(c);
 const words=[['Bessere Körbe','Neue Rähmchen','Feinere Dochte','Größeres Bienenhaus','Eichenfässer'],
  ['Kleewiese','Lavendelfeld','Duftkerzen','Sonnenblumenfeld','Honigwein mit Gewürz'],
  ['Strohdach','Bunte Beuten','Wachs vom Nachbarn','Zweites Flugloch','Kühler Keller'],
  ['Ruhige Bienen','Starke Völker','Kerzenformen','Schattiger Platz','Alte Rezepte']];
 const all=['Ganzes Dorf kauft','Markttag','Stadtmarkt','Honigmesse'];
 tiers.forEach((c,k)=>{P.forEach((p,i)=>{UPG.push({id:'u'+k+'_'+i,p:i,m:3,c:c*Math.pow(1.6,i),name:words[k%4][i]})});
  UPG.push({id:"a"+k,p:-1,m:2,c:c*25,name:all[k%4]})});
 UPG.sort((a,b)=>a.c-b.c)}
const UMAP={};UPG.forEach(u=>UMAP[u.id]=u);
// Vorratskammer: wie lange die Helfer weiterarbeiten, wenn das Spiel zu ist
const LAGER=[{h:2,c:0},{h:4,c:2000},{h:8,c:60000},{h:12,c:2e6},{h:24,c:8e7}];
// ---------- Hofstufen: je drei Ziele ----------
const T=(k,a,b)=>({k,a,b});
const STAGES=[null,
 {tasks:[T('lvl',5,0),T('earned',100)]},
 {tasks:[T('own',1,1),T('help',1,0),T('lvl',10,0)]},
 {tasks:[T('lvl',10,1),T('lvl',25,0),T('cust',2)]},
 {tasks:[T('own',1,2),T('help',1,1),T('upg',2)]},
 {tasks:[T('lvl',25,1),T('lvl',10,2),T('gold',1)]},
 {tasks:[T('own',1,3),T('help',1,2),T('lvl',50,0)]},
 {tasks:[T('lvl',25,2),T('upg',6),T('cust',10)]},
 {tasks:[T('own',1,4),T('help',1,3),T('earned',5e7)]},
 {tasks:[T('year',1),T('lvl',50,1)]},
 {tasks:[T('help',1,4),T('lvl',100,0),T('upg',10)]},
 {tasks:[T('lvl',50,3),T('lvl',50,4),T('cust',30)]},
 {tasks:[T('year',3),T('lvl',100,2),T('upg',16)]},
 {tasks:[T('lvl',100,4),T('earned',1e12),T('lager',4)]},
 {tasks:[T('year',5),T('lvl',200,0),T('upg',24)]}];
const LAST=STAGES.length-1;
function stageDef(n){if(n<=LAST)return STAGES[n];return{tasks:[T('earned',Math.pow(10,12+(n-LAST)))]}}
// ---------- Spielstand ----------
function fresh(keep){keep=keep||{};
 return{v:4,taler:keep.taler!=null?keep.taler:4,lv:[1,0,0,0,0],pr:[0,0,0,0,0],run:[false,false,false,false,false],help:[0,0,0,0,0],upg:{},lager:0,
  queens:keep.queens||0,year:(keep.year||0),stage:keep.stage||1,area:keep.area||0,areas:keep.areas||0,stars:Object.assign({},keep.stars||{}),
  cust:[],custT:40,goldT:150,spT:90,rush:0,rushM:1,
  st:{earned:0,yearEarned:0,cust:(keep.st&&keep.st.cust)||0,gold:(keep.st&&keep.st.gold)||0,taps:0,years:(keep.st&&keep.st.years)||0},t:0}}
// ältere Fassungen: neuer Hof, aber der Verdienst zählt als Königinnen
function migrate(o){if(!o||typeof o!=='object')return null;if(o.v===4)return o;
 if(!(o.v>=1&&o.v<=3)&&!Array.isArray(o.plots))return null;
 const earned=(o.st&&o.st.earned)||0,s=fresh();s.queens=Math.min(40,Math.floor(Math.sqrt(earned/2e4)));s.st.earned=earned;s.t=o.t||0;return s}
// ---------- Werte ----------
const queenMul=s=>1+.03*s.queens;
// jedes weitere Gebiet bringt fünfmal so viel; jeder Stern für immer 10 % mehr
const areaMul=s=>Math.pow(5,s.area||0);
const STARS=[100,250,500];
const starCount=s=>{let n=0;for(const k in s.stars||{})n+=s.stars[k];return n};
const starMul=s=>1+.1*starCount(s);
const crown=a=>5e10*Math.pow(1000,a);
const ready=a=>!!AREAS[a]&&!AREAS[a].soon;
function mileCount(l){let n=0;for(const m of MILE)if(l>=m)n++;return n}
function nextMile(l){for(const m of MILE)if(l<m)return m;return Infinity}
function cycleT(s,i){let t=P[i].t;const n=mileCount(s.lv[i]);for(let k=0;k<n&&t/2>=MIN_T;k++)t/=2;return t}
function mileRev(s,i){let t=P[i].t,m=1;const n=mileCount(s.lv[i]);for(let k=0;k<n;k++){if(t/2>=MIN_T)t/=2;else m*=2}return m}
function upgMul(s,i){let m=1;for(const id in s.upg){const u=UMAP[id];if(u&&(u.p===i||u.p===-1))m*=u.m}return m}
const rushMul=s=>s.rush>0?s.rushM:1;
// Taler je Runde (ohne Goldbiene)
function rev(s,i){return P[i].v*s.lv[i]*mileRev(s,i)*upgMul(s,i)*queenMul(s)*areaMul(s)*starMul(s)}
function perSec(s,i){return s.lv[i]>0?rev(s,i)/cycleT(s,i):0}
function income(s){let r=0;for(let i=0;i<N;i++)if(s.help[i])r+=perSec(s,i);return r}
function totalPerSec(s){let r=0;for(let i=0;i<N;i++)r+=perSec(s,i);return r}
// ---------- Kaufen ----------
function costN(s,i,n){const p=P[i],l=s.lv[i];return p.c*Math.pow(p.r,l)*(Math.pow(p.r,n)-1)/(p.r-1)}
function maxN(s,i){const p=P[i],l=s.lv[i],a=p.c*Math.pow(p.r,l);if(s.taler<a)return 0;return Math.floor(Math.log(s.taler*(p.r-1)/a+1)/Math.log(p.r))}
const unlocked=(s,i)=>s.lv[i]>0;
const canUnlock=(s,i)=>i===0||s.lv[i-1]>0;
function earn(s,t){s.taler+=t;s.st.earned+=t;s.st.yearEarned+=t}
function pay(s,c){if(!(c<=s.taler))return false;s.taler-=c;return true}
const act={
 buy(s,i,n){if(!canUnlock(s,i)||!(n>=1))return 0;const c=costN(s,i,n);if(!pay(s,c))return 0;const before=mileCount(s.lv[i]);s.lv[i]+=n;return{n,mile:mileCount(s.lv[i])>before}},
 help(s,i){if(!s.lv[i]||s.help[i]||!pay(s,HELP[i].c))return false;s.help[i]=1;s.run[i]=true;return true},
 upg(s,id){const u=UMAP[id];if(!u||s.upg[id]||(u.p>=0&&!s.lv[u.p])||!pay(s,u.c))return false;s.upg[id]=1;return true},
 lager(s){const n=LAGER[s.lager+1];if(!n||!pay(s,n.c))return false;s.lager++;return true},
 // Antippen: startet eine Runde oder schiebt die laufende an
 tap(s,i){if(!s.lv[i])return false;s.st.taps++;if(!s.run[i]){s.run[i]=true;s.pr[i]=0;return'start'}s.pr[i]=Math.min(.999,s.pr[i]+.12);return'push'}};
// ---------- Zeit ----------
function tick(s,dt){const out={got:[0,0,0,0,0],cust:false,gold:false};if(!(dt>0))return out;
 if(s.rush>0){s.rush=Math.max(0,s.rush-dt)}
 for(let i=0;i<N;i++){if(!s.lv[i]||!s.run[i])continue;const ct=cycleT(s,i);s.pr[i]+=dt/ct;
  if(s.pr[i]>=1){if(s.help[i]){const k=Math.floor(s.pr[i]);s.pr[i]-=k;const t=rev(s,i)*k*rushMul(s);earn(s,t);out.got[i]+=t}
   else{const t=rev(s,i)*rushMul(s);earn(s,t);out.got[i]+=t;s.pr[i]=0;s.run[i]=false}}}
 s.custT-=dt;if(s.custT<=0){s.custT=45+rnd()*45;if(s.cust.length<3&&s.stage>=2){s.cust.push(newCust(s));out.cust=true}}
 s.goldT-=dt;if(s.goldT<=0){s.goldT=180+rnd()*180;out.gold=true}
 // Besonderheit des Gebiets (Kuhherde, Boot, Blütewelle, Weinlese, Äpfel)
 const sp=AREAS[s.area||0].sp;if(sp&&sp!=='ruhe'){if(s.spT==null)s.spT=90;s.spT-=dt;if(s.spT<=0){s.spT=150+rnd()*150;if(sp==='bluete'){s.rush=30;s.rushM=3}out.sp=sp}}
 // Erntekrone: im aktuellen Jahr genug verdient, dann wird das nächste Gebiet sichtbar
 const a=s.area||0;if(a===(s.areas||0)&&a<AREAS.length-1&&s.st.yearEarned>=crown(a)){s.areas=a+1;out.crown=a+1}
 // Sterne: alle Betriebe auf Stufe 100, 250, 500
 if(!s.stars)s.stars={};const id=AREAS[a].id,have=s.stars[id]||0;if(have<3){const lo=Math.min(...s.lv);if(lo>=STARS[have]){s.stars[id]=have+1;out.star=have+1}}
 return out}
// Zeit, als das Spiel zu war: nur Betriebe mit Helfer, höchstens so lange, wie die Vorratskammer reicht
function offline(s,sec){const cap=LAGER[s.lager].h*3600*(AREAS[s.area||0].sp==='ruhe'?2:1),d=Math.min(sec,cap);const saved=s.rush;s.rush=0;let t=0;const got=[0,0,0,0,0];
 for(let i=0;i<N;i++){if(s.help[i]&&s.lv[i]){const g=perSec(s,i)*d;got[i]=g;t+=g}
  else if(s.run[i]&&s.lv[i]){const g=rev(s,i);got[i]=g;t+=g;s.run[i]=false;s.pr[i]=0}}
 earn(s,t);s.rush=Math.max(0,saved-sec);return{taler:t,sec:d,cut:sec>cap,got}}
// ---------- Kundschaft: wünscht sich ein Erzeugnis und zahlt gut dafür ----------
let rnd=Math.random;
function newCust(s){const open=[];for(let i=0;i<N;i++)if(s.lv[i])open.push(i);const i=open[Math.floor(rnd()*open.length)];return{p:Math.floor(rnd()*4),i,n:2+Math.floor(rnd()*4)}}
function custPay(s,c){return Math.max(perSec(s,c.i)*90,totalPerSec(s)*30,P[c.i].c*2)}
function serve(s,k){const c=s.cust[k];if(!c)return 0;const t=Math.round(custPay(s,c));earn(s,t);s.st.cust++;s.cust.splice(k,1);return t}
// Besonderheiten zum Antippen: Kuhherde = 45 s dreifach, Boot = Ernte von 2 Min., Weinlese = 3 Min., Apfel = 15 s
function spPay(s,kind){if(kind==='kuh'){s.rush=45;s.rushM=3;return 0}
 const sec={boot:120,lese:180,apfel:15}[kind]||0;const t=Math.round(Math.max(totalPerSec(s),1)*sec);earn(s,t);return t}
// Goldene Biene: eine halbe Minute fünffach
function gold(s){s.rush=30;s.rushM=5;s.st.gold++}
// ---------- Bienenjahr: neu anfangen, Königinnen behalten (je 5 % mehr) ----------
const newQueens=s=>Math.floor(Math.cbrt(s.st.yearEarned/1e7/areaMul(s)));
function newYear(s,area){const add=newQueens(s);if(add<1)return null;const st=Object.assign({},s.st,{years:(s.st.years||0)+1});
 // nur freigeschaltete Gebiete mit Bild; ohne Wahl bleibt man, wo man ist
 const areas=s.areas||0;let to=area==null?(s.area||0):Math.max(0,Math.min(areas,area));if(!ready(to))to=s.area||0;
 const n=fresh({queens:s.queens+add,year:s.year+1,stage:s.stage,st,area:to,areas,stars:s.stars});applyArea(n);n.st.earned=s.st.earned;n.lager=s.lager;return n}
// ---------- Ziele ----------
function prog(s,t){switch(t.k){
 case'lvl':return[s.lv[t.b],t.a];
 case'own':return[s.lv[t.b]>0?1:0,1];
 case'help':return[s.help[t.b]?1:0,1];
 case'earned':return[s.st.earned,t.a];
 case'upg':return[Object.keys(s.upg).length,t.a];
 case'cust':return[s.st.cust,t.a];
 case'gold':return[s.st.gold,t.a];
 case'year':return[s.st.years||0,t.a];
 case'lager':return[s.lager+1,t.a]}return[0,1]}
const done=(s,t)=>{const[a,b]=prog(s,t);return a>=b};
const stageDone=s=>stageDef(s.stage).tasks.every(t=>done(s,t));
function nextStage(s){if(!stageDone(s))return false;s.stage++;return true}
// ---------- Zahlen und Texte ----------
const UNITS=[[1e15,'Billiarden','Billiarde'],[1e12,'Billionen','Billion'],[1e9,'Milliarden','Milliarde'],[1e6,'Millionen','Million']];
function fmt(n){n=Math.floor(n);if(n<1e6)return n.toLocaleString('de-DE');for(const[u,pl,sg]of UNITS)if(n>=u){const x=n/u;return x.toLocaleString('de-DE',{maximumFractionDigits:x<10?2:x<100?1:0})+'\u00a0'+(x===1?sg:pl)}}
const SH=[[1e15,'Brd.'],[1e12,'Bio.'],[1e9,'Mrd.'],[1e6,'Mio.']];
function fmtS(n){n=Math.floor(n);if(n<1e5)return n.toLocaleString('de-DE');if(n<1e6)return Math.floor(n/1000).toLocaleString('de-DE')+'\u00a0Tsd.';for(const[u,w]of SH)if(n>=u){const x=n/u;return x.toLocaleString('de-DE',{maximumFractionDigits:x<10?2:x<100?1:0})+'\u00a0'+w}}
function taskText(t){switch(t.k){
 case'lvl':return`Baue ${P[t.b].name} auf Stufe ${t.a} aus`;
 case'own':return`Baue ${{1:'die Bienenstöcke',2:'die Kerzenzieherei',3:'das Bienenhaus',4:'den Metkeller'}[t.b]}`;
 case'help':return`Stelle ${HELP[t.b].n} ein`;
 case'earned':return`Verdiene insgesamt ${fmt(t.a)} Taler`;
 case'upg':return t.a===1?'Kaufe eine Verbesserung':`Kaufe ${t.a} Verbesserungen`;
 case'cust':return t.a===1?'Bediene eine Kundin':`Bediene ${t.a} Leute am Marktstand`;
 case'gold':return'Fange die goldene Biene';
 case'year':return t.a===1?'Beginne ein neues Bienenjahr':`Erlebe ${t.a} Bienenjahre`;
 case'lager':return`Baue die Vorratskammer auf Stufe ${t.a} aus`}return''}

const Kern={P,N,PIDX,HELP,MILE,UPG,UMAP,LAGER,STAGES,LAST,stageDef,fresh,migrate,queenMul,mileCount,nextMile,cycleT,mileRev,upgMul,rev,perSec,income,totalPerSec,
 costN,maxN,unlocked,canUnlock,act,tick,offline,newCust,custPay,serve,gold,newQueens,newYear,AREAS,applyArea,spPay,areaMul,STARS,starCount,starMul,crown,ready,prog,done,stageDone,nextStage,fmt,fmtS,taskText,earn,
 setRnd(f){rnd=f}};
if(typeof module!=='undefined'&&module.exports)module.exports=Kern;else root.Kern=Kern;
})(this);
