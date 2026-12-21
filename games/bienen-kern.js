// Bienenhof – Wirtschaft ohne Bildschirm (läuft auch in Node für den Rechenspieler)
// Fassung 5: fünf Betriebe je Gebiet, Meilensteine, Helfer, Verbesserungen, Bienenjahr, dazu Waren aus allen Gebieten, Rezepte und Dorffest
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
{const tiers=[];for(let k=0,c=1e5;k<20;k++,c*=80)tiers.push(c);
 const words=[['Bessere Körbe','Neue Rähmchen','Feinere Dochte','Größeres Bienenhaus','Eichenfässer'],
  ['Kleewiese','Lavendelfeld','Duftkerzen','Sonnenblumenfeld','Honigwein mit Gewürz'],
  ['Strohdach','Bunte Beuten','Wachs vom Nachbarn','Zweites Flugloch','Kühler Keller'],
  ['Ruhige Bienen','Starke Völker','Kerzenformen','Schattiger Platz','Alte Rezepte']];
 const all=['Ganzes Dorf kauft','Markttag','Stadtmarkt','Honigmesse'];
 tiers.forEach((c,k)=>{P.forEach((p,i)=>{UPG.push({id:'u'+k+'_'+i,p:i,m:3,c:c*Math.pow(80,i/6),name:words[k%4][i]})});
  UPG.push({id:"a"+k,p:-1,m:2,c:c*Math.pow(80,5/6),name:all[k%4]})});
 UPG.sort((a,b)=>a.c-b.c)}
const UMAP={};UPG.forEach(u=>UMAP[u.id]=u);
// Vorratskammer: wie lange die Helfer weiterarbeiten, wenn das Spiel zu ist
const LAGER=[{h:2,c:0},{h:4,c:2000},{h:8,c:60000},{h:12,c:2e6},{h:24,c:8e7}];
// ---------- Das Tal: jedes besuchte Gebiet liefert weiter seine Ware ----------
const WARE=[{id:'kerze',name:'Kerzen',img:'kerze'},{id:'rose',name:'Alpenrosenhonig',img:'alpenrose'},{id:'seerose',name:'Seerosen',img:'seerose'},
 {id:'lavendel',name:'Lavendel',img:'lavendel'},{id:'traube',name:'Trauben',img:'traube'},{id:'kraut',name:'Kräuter',img:'kraeuter'},{id:'apfel',name:'Äpfel',img:'f-apfel'}];
const WARE_S=7200,WARE_CAP=12; // eine Ware je Gebiet alle zwei Stunden, der Wagen fasst zwölf von jeder Sorte
// Rezepte: je eine Ware aus zwei Gebieten (Nummern wie AREAS)
const REC=[['rosenkerze','Rosenkerze',0,1],['schwimmkerze','Schwimmkerze',0,2],['creme','Blütencreme',1,2],
 ['lavendelkerze','Lavendelkerze',0,3],['bonbons','Lavendelbonbons',1,3],['seife','Blütenseife',2,3],
 ['gelee','Traubengelee',1,4],['sommerwein','Sommerwein',3,4],
 ['hustensaft','Hustensaft',1,5],['kissen','Kräuterkissen',3,5],['tee','Kräutertee',2,5],
 ['fruechtebrot','Früchtebrot',4,6],['bratapfel','Bratapfel',1,6],['leuchter','Apfelleuchter',0,6]].map(q=>({id:q[0],name:q[1],img:'f-'+q[0],a:[q[2],q[3]]}));
const RMAP={};REC.forEach(q=>RMAP[q.id]=q);
// Schmuck: einer je Dorffest, bleibt für immer im Bild stehen
const DECO=[{id:'wimpel',art:'Die',name:'Wimpelkette'},{id:'bank',art:'Die',name:'Blumenbank'},{id:'laterne',art:'Die',name:'Laterne'},{id:'vogelhaus',art:'Das',name:'Vogelhaus'},
 {id:'rosenbogen',art:'Der',name:'Rosenbogen'},{id:'windrad',art:'Das',name:'Windrad'},{id:'maibaum',art:'Der',name:'Maibaum'},{id:'pavillon',art:'Der',name:'Pavillon'}];
const REC_B=.05,DECO_B=.05;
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
 {tasks:[T('kranz',2),T('lvl',100,2),T('star',1)]},
 {tasks:[T('area',1),T('lager',4)]},
 {tasks:[T('rec',1),T('lvl',200,0)]},
 {tasks:[T('fest',1),T('kranz',4)]},
 {tasks:[T('star',2),T('sold',10)]},
 {tasks:[T('area',2),T('cust',60)]},
 {tasks:[T('rec',3),T('kranz',7)]},
 {tasks:[T('fest',2),T('star',4)]},
 {tasks:[T('area',3),T('sold',40)]},
 {tasks:[T('rec',6),T('gold',20)]},
 {tasks:[T('kranz',11),T('star',6)]},
 {tasks:[T('area',4),T('fest',3)]},
 {tasks:[T('rec',8),T('sold',80)]},
 {tasks:[T('kranz',14),T('cust',150)]},
 {tasks:[T('area',5),T('star',8)]},
 {tasks:[T('rec',11),T('fest',4)]},
 {tasks:[T('kranz',17),T('sold',140)]},
 {tasks:[T('area',6),T('star',10)]},
 {tasks:[T('rec',14),T('gold',60)]},
 {tasks:[T('kranz',21),T('cust',300)]},
 {tasks:[T('fest',6),T('star',14)]},
 {tasks:[T('sold',250),T('star',17)]},
 {tasks:[T('fest',8),T('star',21)]}];
const LAST=STAGES.length-1;
function stageDef(n){if(n<=LAST)return STAGES[n];return{tasks:[T('fest',8+n-LAST),T('cust',300+60*(n-LAST))]}}
// ---------- Spielstand ----------
function fresh(keep){keep=keep||{};
 return{v:5,taler:keep.taler!=null?keep.taler:4,lv:[1,0,0,0,0],pr:[0,0,0,0,0],run:[false,false,false,false,false],help:[0,0,0,0,0],upg:{},lager:0,
  queens:keep.queens||0,year:(keep.year||0),stage:keep.stage||1,area:keep.area||0,areas:keep.areas||0,stars:Object.assign({},keep.stars||{}),
  maxA:keep.maxA||0,kr:keep.kr||{},km:0,wa:keep.wa||{},cart:keep.cart||{},rec:keep.rec||{},fest:keep.fest||{n:0,next:0,w:null},
  kb:keep.kb||{p:0,n:0,g:null},bl:[0,0,0,0,0],
  cust:[],custT:40,goldT:150,spT:90,rush:0,rushM:1,
  st:{earned:0,yearEarned:0,cust:(keep.st&&keep.st.cust)||0,gold:(keep.st&&keep.st.gold)||0,taps:0,years:(keep.st&&keep.st.years)||0,sold:(keep.st&&keep.st.sold)||0},t:0}}
// ältere Fassungen: neuer Hof, aber der Verdienst zählt als Königinnen
function migrate(o){if(!o||typeof o!=='object')return null;if(o.v===5){const f=fresh();if(!o.kb)o.kb=f.kb;if(!o.bl)o.bl=f.bl;return o}
 // Fassung 4 behält alles; nur die ausgeuferten Königinnen werden zusammengefasst
 if(o.v===4){const f=fresh();for(const k in f)if(o[k]==null)o[k]=f[k];o.st=Object.assign(f.st,o.st);o.v=5;o.queens=oldQueens(o.queens);o.maxA=Math.max(o.maxA||0,o.area||0,(o.areas||0)-1);for(let a=0;a<(o.areas||0);a++)o.kr[AREAS[a].id]=KR_N;o.km=kranz(o,o.area||0);if(o.maxA)openValley(o);return o}
 if(!(o.v>=1&&o.v<=3)&&!Array.isArray(o.plots))return null;
 const earned=(o.st&&o.st.earned)||0,s=fresh();s.queens=Math.min(40,Math.floor(Math.sqrt(earned/2e4)));s.st.earned=earned;s.t=o.t||0;return s}
const oldQueens=q=>q<=40?q:Math.round(40+20*Math.log10(q/40));
// ---------- Werte ----------
const queenMul=s=>1+.03*s.queens;
const AREA_M=10;
// jedes weitere Gebiet bringt zehnmal so viel; jeder Stern für immer 10 % mehr
const areaMul=s=>Math.pow(AREA_M,s.area||0);
const STARS=[100,250,500];
const starCount=s=>{let n=0;for(const k in s.stars||{})n+=s.stars[k];return n};
const starMul=s=>1+.1*starCount(s);
// Erntekränze: drei Ernteziele je Gebiet, höchstens eines je Bienenjahr. Der dritte Kranz öffnet das nächste Gebiet.
// Jeder Kranz verdreifacht im nächsten Jahr alles, was dieses Gebiet einbringt. Im letzten Gebiet geht es immer weiter.
const KRANZ=[[5e11,2e14,5e16],[5e18,2e20,1e22],[2e21,5e23,1e25],[3e24,8e26,3e28],[3e28,2e30,2e31],[1e31,4e32,2e34],[2e34,3e35,5e36]];
const KR_M=3,KR_N=3;
const kranz=(s,a)=>(s.kr||{})[AREAS[a].id]||0;
function kranzGoal(a,k){const g=KRANZ[a];return k<KR_N?g[k]:a===AREAS.length-1?g[KR_N-1]*Math.pow(g[2]/g[1],k-KR_N+1):Infinity}
// Ziel dieses Jahres; null, wenn das Gebiet fertig ist. Je Jahr zählt nur ein Kranz.
const goalNow=s=>{const a=s.area||0,k=s.km||0,g=kranzGoal(a,k);return isFinite(g)?{k,g,done:kranz(s,a)>k}:null};
const kranzMul=s=>Math.pow(KR_M,s.km||0);
const recCount=s=>Object.keys(s.rec||{}).length;
const decoCount=s=>Math.min(DECO.length,(s.fest||{n:0}).n);
// jedes neue Rezept und jeder Schmuck: für immer 5 % mehr
const talMul=s=>(1+REC_B*recCount(s))*(1+DECO_B*decoCount(s));
const ready=a=>!!AREAS[a]&&!AREAS[a].soon;
function mileCount(l){let n=0;for(const m of MILE)if(l>=m)n++;return n}
function nextMile(l){for(const m of MILE)if(l<m)return m;return Infinity}
function cycleT(s,i){let t=P[i].t;const n=mileCount(s.lv[i]);for(let k=0;k<n&&t/2>=MIN_T;k++)t/=2;return t}
function mileRev(s,i){let t=P[i].t,m=1;const n=mileCount(s.lv[i]);for(let k=0;k<n;k++){if(t/2>=MIN_T)t/=2;else m*=2}return m}
function upgMul(s,i){let m=1;for(const id in s.upg){const u=UMAP[id];if(u&&(u.p===i||u.p===-1))m*=u.m}return m}
const rushMul=s=>s.rush>0?s.rushM:1;
// Taler je Runde (ohne Goldbiene)
function rev(s,i){return P[i].v*s.lv[i]*mileRev(s,i)*upgMul(s,i)*queenMul(s)*areaMul(s)*starMul(s)*talMul(s)*kranzMul(s)*(1+((s.bl||[])[i]||0))}
function perSec(s,i){return s.lv[i]>0?rev(s,i)/cycleT(s,i):0}
function income(s){let r=0;for(let i=0;i<N;i++)if(s.help[i])r+=perSec(s,i);return r}
function totalPerSec(s){let r=0;for(let i=0;i<N;i++)r+=perSec(s,i);return r}
// ---------- Kaufen ----------
function costN(s,i,n){const p=P[i],l=s.lv[i];return p.c*Math.pow(p.r,l)*(Math.pow(p.r,n)-1)/(p.r-1)}
function maxN(s,i){const p=P[i],l=s.lv[i],a=p.c*Math.pow(p.r,l);if(s.taler<a)return 0;return Math.floor(Math.log(s.taler*(p.r-1)/a+1)/Math.log(p.r))}
const unlocked=(s,i)=>s.lv[i]>0;
const canUnlock=(s,i)=>i===0||s.lv[i-1]>0;
// ---------- Bienenkorb: füllt sich nur beim Spielen; ist er voll, sucht man sich eines von drei Geschenken aus ----------
const korbNeed=s=>8+2*Math.min(s.kb.n,4);
const korbFull=s=>s.kb.p>=korbNeed(s);
function korbAdd(s,n){if(!s.kb)s.kb={p:0,n:0,g:null};s.kb.p=Math.min(korbNeed(s),s.kb.p+n)}
// Geschenke: +100 % für einen Betrieb (bis zum neuen Bienenjahr), Taler, goldene Minute oder Waren. Die Auswahl bleibt, bis man wählt.
function gifts(s){if(!korbFull(s))return null;if(!s.kb.g){const o=[];for(let i=0;i<N;i++)if(s.lv[i])o.push(i);const g=[];
  for(let k=0;k<2&&o.length;k++)g.push({k:'x',i:o.splice(Math.floor(rnd()*o.length),1)[0]});
  const e=['taler','gold'];if(valley(s))e.push('ware');while(g.length<3)g.push({k:e.splice(Math.floor(rnd()*e.length),1)[0]});s.kb.g=g}
 return s.kb.g}
const giftTaler=s=>Math.max(50,Math.round(totalPerSec(s)*900));
function takeGift(s,j){const g=gifts(s),q=g&&g[j];if(!q)return null;const out={k:q.k,i:q.i};
 if(q.k==='x')s.bl[q.i]=(s.bl[q.i]||0)+1;
 else if(q.k==='taler'){out.t=giftTaler(s);earn(s,out.t)}
 else if(q.k==='gold'){s.rush=60;s.rushM=5}
 else for(let a=0;a<=s.maxA;a++){const id=WARE[a].id;s.wa[id]=(s.wa[id]||0)+3}
 s.kb={p:0,n:s.kb.n+1,g:null};return out}
// ---------- Waren, Rezepte, Dorffest ----------
const valley=s=>(s.maxA||0)>=1;
function openValley(s){for(let a=0;a<=s.maxA;a++){const id=WARE[a].id;if(s.wa[id]==null){s.wa[id]=0;s.cart[id]=3}}}
function wares(s,dt){if(!valley(s))return;for(let a=0;a<=s.maxA;a++){const id=WARE[a].id;s.cart[id]=Math.min(WARE_CAP,(s.cart[id]||0)+dt/WARE_S)}}
const cartN=s=>{let n=0;for(const k in s.cart)n+=Math.floor(s.cart[k]);return n};
function collect(s){const got=[];for(const w of WARE){const n=Math.floor(s.cart[w.id]||0);if(n>0){s.cart[w.id]-=n;s.wa[w.id]=(s.wa[w.id]||0)+n;got.push({w,n})}}return got}
const recOpen=(s,q)=>valley(s)&&q.a.every(a=>a<=s.maxA);
const canMake=(s,q)=>recOpen(s,q)?Math.min(...q.a.map(a=>s.wa[WARE[a].id]||0)):0;
function make(s,q,n){n=Math.min(n,canMake(s,q));if(!(n>0))return 0;for(const a of q.a)s.wa[WARE[a].id]-=n;const neu=!s.rec[q.id];s.rec[q.id]=(s.rec[q.id]||0)+n;return{n,neu}}
// Verkauf im Dorf: jedes Erzeugnis bringt acht Minuten Einnahmen
const sellPrice=s=>Math.max(10,totalPerSec(s)*480);
function sell(s,q){const n=canMake(s,q);const m=make(s,q,n);if(!m)return null;const t=Math.round(sellPrice(s)*m.n);earn(s,t);s.st.sold+=m.n;return{n:m.n,neu:m.neu,t}}
// Wunschliste: zwei oder drei Dinge, ohne Frist; die nächste Liste kommt frühestens am folgenden Montag
function nextMonday(t){const d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()+((8-d.getDay())%7||7));return d.getTime()}
function newFest(s){const open=REC.filter(q=>recOpen(s,q)),n=10+2*Math.min(2,s.fest.n),w=[];
 // das neueste Rezept ist immer dabei, damit jedes neue Gebiet sofort zählt
 const list=open.slice();const pick=q=>{list.splice(list.indexOf(q),1);w.push({r:q.id,n,d:0})};
 const neu=list.filter(q=>!s.rec[q.id]);pick(neu.length?neu[0]:list[list.length-1]);while(w.length<3&&list.length)pick(list[Math.floor(rnd()*list.length)]);
 if(w.length<2)w.push({w:'kerze',n:8,d:0});return w}
function festCheck(s,now){if(!valley(s)||s.fest.w||now<(s.fest.next||0))return false;s.fest.w=newFest(s);return true}
const wishCan=(s,x)=>Math.min(x.n-x.d,x.r?canMake(s,RMAP[x.r]):Math.floor(s.wa[x.w]||0));
function deliver(s,k,now){const x=s.fest.w&&s.fest.w[k];if(!x)return null;const n=wishCan(s,x);if(!(n>0))return null;let neu=false;
 if(x.r)neu=make(s,RMAP[x.r],n).neu;else s.wa[x.w]-=n;x.d+=n;const out={n,neu,done:false};
 if(s.fest.w.every(y=>y.d>=y.n)){const t=Math.round(totalPerSec(s)*4*3600);out.done=true;out.t=t;out.deco=DECO[s.fest.n]||null;if(!out.deco){s.queens+=5;out.queens=5}
  s.fest.n++;s.fest.w=null;s.fest.next=nextMonday(now);earn(s,t)}
 return out}
function earn(s,t){s.taler+=t;s.st.earned+=t;s.st.yearEarned+=t}
function pay(s,c){if(!(c<=s.taler))return false;s.taler-=c;return true}
const act={
 buy(s,i,n){if(!canUnlock(s,i)||!(n>=1))return 0;const c=costN(s,i,n);if(!pay(s,c))return 0;const before=mileCount(s.lv[i]);s.lv[i]+=n;const mile=mileCount(s.lv[i])>before;if(mile)korbAdd(s,2);return{n,mile}},
 help(s,i){if(!s.lv[i]||s.help[i]||!pay(s,HELP[i].c))return false;s.help[i]=1;s.run[i]=true;return true},
 upg(s,id){const u=UMAP[id];if(!u||s.upg[id]||(u.p>=0&&!s.lv[u.p])||!pay(s,u.c))return false;s.upg[id]=1;return true},
 lager(s){const n=LAGER[s.lager+1];if(!n||!pay(s,n.c))return false;s.lager++;return true},
 // Antippen: startet eine Runde oder schiebt die laufende an
 tap(s,i){if(!s.lv[i])return false;s.st.taps++;if(!s.run[i]){s.run[i]=true;s.pr[i]=0;return'start'}s.pr[i]=Math.min(.999,s.pr[i]+.12);return'push'}};
// ---------- Zeit ----------
function tick(s,dt){const out={got:[0,0,0,0,0],cust:false,gold:false};if(!(dt>0))return out;
 if(s.rush>0){s.rush=Math.max(0,s.rush-dt)}
 wares(s,dt);
 for(let i=0;i<N;i++){if(!s.lv[i]||!s.run[i])continue;const ct=cycleT(s,i);s.pr[i]+=dt/ct;
  if(s.pr[i]>=1){if(s.help[i]){const k=Math.floor(s.pr[i]);s.pr[i]-=k;const t=rev(s,i)*k*rushMul(s);earn(s,t);out.got[i]+=t}
   else{const t=rev(s,i)*rushMul(s);earn(s,t);out.got[i]+=t;s.pr[i]=0;s.run[i]=false}}}
 s.custT-=dt;if(s.custT<=0){s.custT=45+rnd()*45;if(s.cust.length<3&&s.stage>=2){s.cust.push(newCust(s));out.cust=true}}
 s.goldT-=dt;if(s.goldT<=0){s.goldT=180+rnd()*180;out.gold=true}
 // Besonderheit des Gebiets (Kuhherde, Boot, Blütewelle, Weinlese, Äpfel)
 const sp=AREAS[s.area||0].sp;if(sp&&sp!=='ruhe'){if(s.spT==null)s.spT=90;s.spT-=dt;if(s.spT<=0){s.spT=150+rnd()*150;if(sp==='bluete'){s.rush=30;s.rushM=3}out.sp=sp}}
 // Erntekranz: Ziel des Jahres erreicht; mit dem dritten wird das nächste Gebiet sichtbar
 const a=s.area||0,go=goalNow(s);if(go&&!go.done&&s.st.yearEarned>=go.g){if(!s.kr)s.kr={};s.kr[AREAS[a].id]=go.k+1;out.kranz=go.k+1;
  if(go.k+1>=KR_N&&a===(s.areas||0)&&a<AREAS.length-1){s.areas=a+1;out.crown=a+1}}
 // Sterne: alle Betriebe auf Stufe 100, 250, 500
 if(!s.stars)s.stars={};const id=AREAS[a].id,have=s.stars[id]||0;if(have<3){const lo=Math.min(...s.lv);if(lo>=STARS[have]){s.stars[id]=have+1;out.star=have+1}}
 return out}
// Zeit, als das Spiel zu war: nur Betriebe mit Helfer, höchstens so lange, wie die Vorratskammer reicht
function offline(s,sec){const cap=LAGER[s.lager].h*3600*(AREAS[s.area||0].sp==='ruhe'?2:1),d=Math.min(sec,cap);wares(s,sec);const saved=s.rush;s.rush=0;let t=0;const got=[0,0,0,0,0];
 for(let i=0;i<N;i++){if(s.help[i]&&s.lv[i]){const g=perSec(s,i)*d;got[i]=g;t+=g}
  else if(s.run[i]&&s.lv[i]){const g=rev(s,i);got[i]=g;t+=g;s.run[i]=false;s.pr[i]=0}}
 earn(s,t);s.rush=Math.max(0,saved-sec);return{taler:t,sec:d,cut:sec>cap,got}}
// ---------- Kundschaft: wünscht sich ein Erzeugnis und zahlt gut dafür ----------
let rnd=Math.random;
function newCust(s){const open=[];for(let i=0;i<N;i++)if(s.lv[i])open.push(i);const i=open[Math.floor(rnd()*open.length)];return{p:Math.floor(rnd()*4),i,n:2+Math.floor(rnd()*4)}}
function custPay(s,c){return Math.max(perSec(s,c.i)*90,totalPerSec(s)*30,P[c.i].c*2)}
function serve(s,k){const c=s.cust[k];if(!c)return 0;const t=Math.round(custPay(s,c));earn(s,t);s.st.cust++;korbAdd(s,3);s.cust.splice(k,1);return t}
// Besonderheiten zum Antippen: Kuhherde = 45 s dreifach, Boot = Ernte von 2 Min., Weinlese = 3 Min., Apfel = 15 s
function spPay(s,kind){korbAdd(s,kind==='apfel'?1:3);if(kind==='kuh'){s.rush=45;s.rushM=3;return 0}
 const sec={boot:120,lese:180,apfel:15}[kind]||0;const t=Math.round(Math.max(totalPerSec(s),1)*sec);earn(s,t);return t}
// Goldene Biene: eine halbe Minute fünffach
function gold(s){s.rush=30;s.rushM=5;s.st.gold++;korbAdd(s,4)}
// ---------- Bienenjahr: neu anfangen, Königinnen behalten (je 3 % mehr) ----------
// wächst mit den Stellen des Verdiensts, damit der Bonus nie davonläuft
const newQueens=s=>Math.max(0,Math.floor(2*Math.log10(Math.max(1,s.st.yearEarned/1e6))));
function newYear(s,area){const add=newQueens(s);if(add<1)return null;const st=Object.assign({},s.st,{years:(s.st.years||0)+1});
 // nur freigeschaltete Gebiete mit Bild; ohne Wahl bleibt man, wo man ist
 const areas=s.areas||0;let to=area==null?(s.area||0):Math.max(0,Math.min(areas,area));if(!ready(to))to=s.area||0;
 const n=fresh({queens:s.queens+add,year:s.year+1,stage:s.stage,st,area:to,areas,stars:s.stars,maxA:Math.max(s.maxA||0,to),wa:s.wa,cart:s.cart,rec:s.rec,fest:s.fest,kr:s.kr,kb:{p:s.kb?s.kb.p:0,n:0,g:null}});n.km=kranz(n,to);if(n.maxA)openValley(n);applyArea(n);n.st.earned=s.st.earned;n.lager=s.lager;return n}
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
 case'lager':return[s.lager+1,t.a];
 case'kranz':{let n=0;for(const k in s.kr)n+=s.kr[k];return[n,t.a]}
 case'area':return[s.maxA>=t.a?1:0,1];
 case'rec':return[recCount(s),t.a];
 case'fest':return[s.fest.n,t.a];
 case'sold':return[s.st.sold,t.a];
 case'star':return[starCount(s),t.a]}return[0,1]}
const done=(s,t)=>{const[a,b]=prog(s,t);return a>=b};
const stageDone=s=>stageDef(s.stage).tasks.every(t=>done(s,t));
// Lohn je Hofstufe: zwei Minuten Einnahmen
const stagePay=s=>Math.max(20,Math.round(income(s)*120));
function nextStage(s){if(!stageDone(s))return false;earn(s,stagePay(s));s.stage++;return true}
// ---------- Zahlen und Texte ----------
const UNITS=[[1e42,'Septillionen','Septillion'],[1e39,'Sextilliarden','Sextilliarde'],[1e36,'Sextillionen','Sextillion'],[1e33,'Quintilliarden','Quintilliarde'],[1e30,'Quintillionen','Quintillion'],[1e27,'Quadrilliarden','Quadrilliarde'],[1e24,'Quadrillionen','Quadrillion'],[1e21,'Trilliarden','Trilliarde'],[1e18,'Trillionen','Trillion'],[1e15,'Billiarden','Billiarde'],[1e12,'Billionen','Billion'],[1e9,'Milliarden','Milliarde'],[1e6,'Millionen','Million']];
function fmt(n){n=Math.floor(n);if(n<1e6)return n.toLocaleString('de-DE');for(const[u,pl,sg]of UNITS)if(n>=u){const x=n/u;return x.toLocaleString('de-DE',{maximumFractionDigits:x<10?2:x<100?1:0})+'\u00a0'+(x===1?sg:pl)}}
const SH=[[1e42,'Sep.'],[1e39,'Sxd.'],[1e36,'Sext.'],[1e33,'Qird.'],[1e30,'Qui.'],[1e27,'Qrd.'],[1e24,'Qua.'],[1e21,'Trd.'],[1e18,'Tri.'],[1e15,'Brd.'],[1e12,'Bio.'],[1e9,'Mrd.'],[1e6,'Mio.']];
function fmtS(n){n=Math.floor(n);if(n<1e5)return n.toLocaleString('de-DE');if(n<1e6)return Math.floor(n/1000).toLocaleString('de-DE')+'\u00a0Tsd.';for(const[u,w]of SH)if(n>=u){const x=n/u;return x.toLocaleString('de-DE',{maximumFractionDigits:x<10?2:x<100?1:0})+'\u00a0'+w}}
function taskText(t){const n=(a,ein,mehr)=>a===1?ein:a+' '+mehr;switch(t.k){
 case'lvl':return`${P[t.b].name}: Stufe ${t.a}`;
 case'own':return`${P[t.b].name} bauen`;
 case'help':return`${HELP[t.b].n} einstellen`;
 case'earned':return`${fmt(t.a)} Taler verdienen`;
 case'upg':return n(t.a,'Verbesserung kaufen','Verbesserungen kaufen');
 case'cust':return n(t.a,'Kunden bedienen','Kunden bedienen');
 case'gold':return'Goldene Biene fangen';
 case'year':return n(t.a,'Neues Bienenjahr','Bienenjahre');
 case'lager':return`Vorratskammer: Stufe ${t.a}`;
 case'area':return`Neues Gebiet: ${AREAS[t.a].name}`;
 case'kranz':return n(t.a,'Erntekranz gewinnen','Erntekränze gewinnen');
 case'rec':return n(t.a,'Rezept ausprobieren','Rezepte ausprobieren');
 case'fest':return n(t.a,'Dorffest feiern','Dorffeste feiern');
 case'sold':return`${t.a} Erzeugnisse verkaufen`;
 case'star':return n(t.a,'Stern sammeln','Sterne sammeln')}return''}

const Kern={P,N,PIDX,HELP,MILE,UPG,UMAP,LAGER,STAGES,LAST,stageDef,fresh,migrate,queenMul,mileCount,nextMile,cycleT,mileRev,upgMul,rev,perSec,income,totalPerSec,
 costN,maxN,unlocked,canUnlock,act,tick,offline,newCust,custPay,serve,gold,newQueens,newYear,AREAS,applyArea,spPay,areaMul,STARS,starCount,starMul,ready,prog,done,stageDone,stagePay,nextStage,fmt,fmtS,taskText,earn,WARE,WARE_CAP,WARE_S,REC,RMAP,DECO,KRANZ,KR_M,KR_N,kranz,goalNow,kranzGoal,korbNeed,korbFull,gifts,giftTaler,takeGift,valley,cartN,collect,recOpen,canMake,make,sell,sellPrice,festCheck,wishCan,deliver,nextMonday,recCount,decoCount,talMul,
 setRnd(f){rnd=f}};
if(typeof module!=='undefined'&&module.exports)module.exports=Kern;else root.Kern=Kern;
})(this);
