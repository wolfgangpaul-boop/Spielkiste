// Bienenhof in 3D: Regeln ohne Bild und Ton. Läuft im Browser (BienenCore) und in Node (Rechenspieler).
// Ein Tal aus sechseckigen Feldern. Man setzt Blumen und Bienenstöcke, die Bienen fliegen von allein zu den Feldern direkt neben ihrem Stock.
// Gespielt wird in Ruhe, ohne Uhr: drei Pflanzungen, dann ernten die Bienen und die nächste Jahreszeit beginnt. Nach dem Herbst kommt der Winter.
// Honig: jede blühende Blume neben einem Stock gibt einen Tropfen, an ihrem Lieblingsplatz zwei. Ab drei Tropfen wird es eine Sorte:
// eine Blumenart gibt sortenreinen Honig, genau zwei Arten eine eigene Sorte, mehr Arten Blütenhonig.
// Kreuzen: Liegt im Winter ein freies Feld zwischen zwei passenden Blumen, wächst dort im Frühling eine neue.
// Jede neue Honigsorte macht ein zugewachsenes Feld frei, eine große Jahresernte bringt ein neues Bienenvolk.
(function(root){
'use strict';
const ZEIT=['Frühling','Sommer','Herbst'];
// zeit: blüht im Frühling, Sommer, Herbst. aus: Eltern
const BLUMEN={
 raps:{n:'Raps',h:'Rapshonig',zeit:[1,0,0],mag:'sonne'},
 klee:{n:'Klee',h:'Kleehonig',zeit:[0,1,0],mag:'bach'},
 heide:{n:'Heide',h:'Heidehonig',zeit:[0,0,1],mag:'wald'},
 korn:{n:'Kornblume',h:'Kornblumenhonig',zeit:[1,1,0],mag:'sonne',aus:['raps','klee']},
 lav:{n:'Lavendel',h:'Lavendelhonig',zeit:[0,1,1],mag:'sonne',aus:['klee','heide']},
 krokus:{n:'Krokus',h:'Krokushonig',zeit:[1,0,1],mag:'wald',aus:['raps','heide']},
 mohn:{n:'Mohn',h:'Mohnhonig',zeit:[1,1,0],mag:'wald',aus:['korn','lav']},
 apfel:{n:'Apfelbaum',h:'Apfelblütenhonig',zeit:[1,1,0],mag:'bach',aus:['korn','krokus']},
 sonne:{n:'Sonnenblume',h:'Sonnenblumenhonig',zeit:[0,1,1],mag:'bach',aus:['lav','krokus']},
 stern:{n:'Sternblume',h:'Sternenhonig',zeit:[1,1,1],mag:'alle',aus:['apfel','sonne']}};
const ART=Object.keys(BLUMEN),START=['raps','klee','heide'];
const BODEN={bach:'am Bach',sonne:'in der Sonne',wald:'unter alten Bäumen',alle:'überall'};
const NAMEN={'raps+korn':'Feldhonig','raps+krokus':'Osterhonig','raps+mohn':'Morgenhonig','raps+apfel':'Maihonig','korn+krokus':'Tauhonig','korn+mohn':'Wiesenhonig','korn+apfel':'Gartenhonig','krokus+mohn':'Feenhonig','krokus+apfel':'Knospenhonig','mohn+apfel':'Rosenhonig',
 'klee+korn':'Bauernhonig','klee+lav':'Abendhonig','klee+mohn':'Sommerhonig','klee+apfel':'Bachhonig','klee+sonne':'Ferienhonig','korn+lav':'Nachthonig','korn+sonne':'Erntehonig','lav+mohn':'Traumhonig','lav+apfel':'Königshonig','lav+sonne':'Südhonig','mohn+sonne':'Feuerhonig','apfel+sonne':'Festhonig',
 'heide+lav':'Dämmerhonig','heide+krokus':'Waldhonig','heide+sonne':'Goldhonig','krokus+lav':'Nebelhonig','krokus+sonne':'Laternenhonig'};
const ord=(a,b)=>ART.indexOf(a)-ART.indexOf(b),paar=(a,b)=>[a,b].sort(ord).join('+');
// alle Paare, die zur selben Zeit blühen. Die Sternblume passt zu allem und ändert keine Sorte
const PAAR={};for(let i=0;i<9;i++)for(let j=i+1;j<9;j++){const a=ART[i],b=ART[j];if([0,1,2].some(t=>BLUMEN[a].zeit[t]&&BLUMEN[b].zeit[t]))PAAR[a+'+'+b]=NAMEN[a+'+'+b]||NAMEN[b+'+'+a]}
const SORTEN=[...ART,...Object.keys(PAAR)],sname=k=>k==='bunt'?'Blütenhonig':PAAR[k]||BLUMEN[k].h;
// ---------- Das Land: fünf Gebiete in einem Tal, eines nach dem anderen ----------
// Spielbar ist bisher die Imkerei. Jedes weitere Gebiet bekommt eigene Felder und eine eigene Regel und hilft den anderen
const GEBIETE=[
 {id:'imkerei',n:'Imkerei',was:'Blumen und Bienen'},
 {id:'wald',n:'Wald',was:'Holz und Waldhonig'},
 {id:'hof',n:'Bauernhof',was:'Obst, Felder und Tiere'},
 {id:'wein',n:'Weinberg',was:'Reben am Südhang'},
 {id:'alm',n:'Bergalm',was:'Kräuter und Käse'}];
// ---------- Das Tal: Reihen mit abwechselnd sechs und fünf Feldern ----------
const B=150,H=130,REIHEN=9,FELD=[];for(let r=0;r<REIHEN;r++)for(let c=0;c<6-r%2;c++)FELD.push({r,c,x:(c-2.5+r%2*.5)*B,y:(r-4)*H});
const N=FELD.length,NB=FELD.map(a=>FELD.map((b,i)=>i).filter(i=>{const d=Math.hypot(a.x-FELD[i].x,a.y-FELD[i].y);return d>1&&d<B*1.1}));
// Danach rückt jedes Feld ein wenig aus der Reihe, damit das Tal gewachsen aussieht
FELD.forEach((f,i)=>{f.x+=Math.sin(i*12.7)*11;f.y+=Math.sin(i*7.3+2)*9});
// Karte aus einer Zahl: Bach von links nach rechts, alte Bäume, Felsen. art: '' frei, bach, baum, fels
function karte(nr){let q=nr*7919+13;const R=()=>(q=q*16807%2147483647)/2147483647;R();R();
 for(let versuch=0;versuch<400;versuch++){const art=FELD.map(()=>'');const r0=nr===1?3:2+Math.floor(R()*4);let i=FELD.findIndex(f=>f.c===0&&f.r===r0);const lauf=[i];
  for(;;){art[i]='bach';const W=NB[i].filter(j=>FELD[j].x>FELD[i].x&&!art[j]&&FELD[j].r>0&&FELD[j].r<REIHEN-1);if(!W.length)break;const g=W.filter(j=>FELD[j].r===FELD[i].r);i=g.length&&R()<.45?g[0]:W[Math.floor(R()*W.length)];lauf.push(i)}
  if(FELD[i].x<300||lauf.some((a,k)=>lauf.some((b,l)=>l>k+1&&NB[a].includes(b))))continue;
  const frei=f=>f.filter(j=>!art[j]&&!NB[j].some(k=>art[k]==='bach'));let ok=1;
  for(let k=0;k<3;k++){const W=frei(FELD.map((_,j)=>j)).filter(j=>FELD.every((f,l)=>art[l]!=='baum'||Math.hypot(f.x-FELD[j].x,f.y-FELD[j].y)>B*2.4)&&(k!==0||FELD[j].r>4)&&(k!==1||FELD[j].r<4));if(!W.length){ok=0;break}art[W[Math.floor(R()*W.length)]]='baum'}if(!ok)continue;
  for(let k=0;k<1+(nr>1)+(nr>3);k++){const W=frei(FELD.map((_,j)=>j)).filter(j=>!NB[j].some(l=>art[l]));if(W.length)art[W[Math.floor(R()*W.length)]]='fels'}
  const boden=FELD.map((_,j)=>art[j]?'':NB[j].some(k=>art[k]==='bach')?'bach':NB[j].some(k=>art[k]==='baum')?'wald':'sonne');
  // Der erste Stock steht dort, wo rundherum alle drei Böden liegen
  let best=-1,bw=0;FELD.forEach((f,j)=>{if(art[j]||NB[j].length<6||NB[j].some(k=>art[k]&&art[k]!=='baum')||f.r<4)return;const z={};for(const k of NB[j])if(boden[k])z[boden[k]]=(z[boden[k]]||0)+1;const w=Math.min(z.bach||0,z.wald||0,z.sonne||0)*9+(z.sonne||0);if((z.bach||0)>=1&&(z.wald||0)>=1&&(z.sonne||0)>=1&&w>bw){bw=w;best=j}});
  if(best<0)continue;const offen=FELD.map(()=>0);offen[best]=1;let n=1;for(const j of NB[best])if(boden[j]){offen[j]=1;n++}
  for(const j of FELD.map((_,j)=>j).filter(j=>boden[j]&&!offen[j]&&NB[j].some(k=>offen[k]&&k!==best)).sort((a,b)=>Math.abs(FELD[a].x-FELD[best].x)+FELD[a].y*-.2-Math.abs(FELD[b].x-FELD[best].x)+FELD[b].y*.2))if(n<11){offen[j]=1;n++}
  return{nr,art,boden,lauf,stock:best,offen}}
 return karte(nr+1000)}
let K=karte(1);const nimmKarte=nr=>api.K=K=karte(nr);
// ---------- Spielstand ----------
// feld[i]: 0 zugewachsen, 1 frei, 'stock' oder eine Blume
const SAAT=3,VOLL=3,AB=3,ZIEL=[12,26,45,70,100];// Jahresernte für das nächste Bienenvolk, die letzte öffnet den Wald
function fresh(nr){nr=nr||1;nimmKarte(nr);return{v:2,nr,feld:FELD.map((_,i)=>K.art[i]?0:i===K.stock?'stock':K.offen[i]),jahr:1,zeit:0,saat:SAAT,kennt:START.slice(),entd:{},rode:0,volk:0,gebiet:0,zi:0,best:0,honig:{},ernte:0,tips:{},at:Date.now()}}
const ist=(s,i)=>typeof s.feld[i]==='string'&&s.feld[i]!=='stock';
const liebt=(i,b)=>BLUMEN[b].mag==='alle'||BLUMEN[b].mag===K.boden[i];
const stoecke=s=>s.feld.map((f,i)=>f==='stock'?i:-1).filter(i=>i>=0);
// Was ein Stock in einer Jahreszeit sammelt: Tropfen n, Sorte k (null unter drei Tropfen), Quellen q
function honig(s,i,t){const q=[],z={};let n=0;for(const j of NB[i])if(ist(s,j)&&BLUMEN[s.feld[j]].zeit[t]){const b=s.feld[j],m=liebt(j,b)?2:1;n+=m;q.push([j,m]);if(b!=='stern')z[b]=1}const A=Object.keys(z);return{n,q,k:n<AB?null:A.length>2?'bunt':A.length?A.sort(ord).join('+'):'stern'}}
const jahr=(s,i)=>[0,1,2].map(t=>honig(s,i,t));
// Aussicht aufs ganze Jahr, wenn alles so bleibt
const aussicht=s=>stoecke(s).reduce((g,i)=>{const J=jahr(s,i);return g+J.reduce((a,h)=>a+h.n,0)+(J.every(h=>h.n)?VOLL:0)},0);
// Mögliche Kreuzungen: [Feld, Blume]. Nur die erste geht im nächsten Frühling auf, damit höchstens eine neue Blume im Jahr dazukommt
function kreuz(s){const o=[],w=new Set;for(const b of ART){const a=BLUMEN[b].aus;if(!a||s.kennt.includes(b)||!a.every(x=>s.kennt.includes(x)))continue;const i=s.feld.findIndex((f,i)=>f===1&&!w.has(i)&&a.every(x=>NB[i].some(j=>s.feld[j]===x)));if(i>=0){w.add(i);o.push([i,b])}}return o}
// ---------- Züge ----------
const darf=(s,i,was)=>{const f=s.feld[i];if(was==='rode')return s.rode>0&&f===0&&!K.art[i]&&NB[i].some(j=>s.feld[j]||K.art[j]==='bach'&&NB[j].some(k=>s.feld[k]));if(!f||f==='stock')return false;if(was==='schaufel')return ist(s,i);if(was==='stock')return s.volk>0&&f===1;return s.saat>0&&f!==was&&s.kennt.includes(was)};
function setz(s,i,was){if(!darf(s,i,was))return false;if(was==='rode'){s.rode--;s.feld[i]=1}else if(was==='schaufel')s.feld[i]=1;else if(was==='stock'){s.volk--;s.feld[i]='stock'}else{s.saat--;s.feld[i]=was}return true}
// Einen Stock versetzen kostet eine Pflanzung
function versetz(s,a,b){if(s.feld[a]!=='stock'||s.feld[b]!==1||s.saat<1)return false;s.saat--;s.feld[a]=1;s.feld[b]='stock';if(s.honig[a]){s.honig[b]=s.honig[a];delete s.honig[a]}return true}
// Die Bienen ernten, dann wechselt die Jahreszeit. Nach dem Herbst steht zeit auf 3: Winter
function ernte(s){const t=s.zeit,o=[];for(const i of stoecke(s)){const h=honig(s,i,t),J=s.honig[i]=s.honig[i]||[];J[t]=h.n;s.ernte+=h.n;const e={i,n:h.n,k:h.k,q:h.q};if(h.k&&h.k!=='bunt'){if(!s.entd[h.k]){s.entd[h.k]=1;e.neu=1;if(offenes(s)>s.rode)s.rode++}}if(t===2&&J[0]&&J[1]&&J[2]){e.voll=VOLL;s.ernte+=VOLL}o.push(e)}s.zeit++;s.saat=SAAT;return o}
const offenes=s=>s.feld.filter((f,i)=>f===0&&!K.art[i]).length;
// Winter: Ernte zählen, Bienenvölker vergeben
function winter(s){const e={n:s.ernte,rekord:s.ernte>s.best&&s.jahr>1,volk:0,ziel:ZIEL[s.zi]};s.best=Math.max(s.best,s.ernte);while(s.zi<ZIEL.length&&s.ernte>=ZIEL[s.zi]){s.zi++;if(s.zi<ZIEL.length){s.volk++;e.volk++}else{e.fertig=1;s.gebiet=1}}return e}
function fruehling(s){const n=kreuz(s).slice(0,1);for(const[i,b]of n){s.feld[i]=b;s.kennt.push(b)}s.zeit=0;s.jahr++;s.saat=SAAT;s.ernte=0;s.honig={};return n}
const api={GEBIETE,ZEIT,BLUMEN,ART,START,BODEN,PAAR,SORTEN,sname,paar,B,H,REIHEN,FELD,N,NB,K,karte,nimmKarte,SAAT,VOLL,AB,ZIEL,fresh,ist,liebt,stoecke,honig,jahr,aussicht,kreuz,darf,setz,versetz,ernte,winter,fruehling,offenes};
if(typeof module!=='undefined')module.exports=api;else root.BienenCore=api;
})(this);
