// Bienenhof in 3D: Regeln ohne Bild und Ton. Läuft im Browser (BienenCore) und in Node (Rechenspieler).
// Ein ruhiges Aufbauspiel mit einem Handgriff: Zwei gleiche Beete zusammengeschoben ergeben die nächste, schönere Blume,
// zwei gleiche Bienenstöcke einen größeren. Die Bienen sammeln von allein, volle Stöcke verkaufen ihren Honig selbst.
// Wer einen vollen Stock antippt, bekommt das Doppelte. Nichts kann falsch sein, nichts geht verloren.
(function(root){
'use strict';
// Die Blumen in ihrer Reihenfolge, jede entsteht aus zwei Beeten der vorigen
const BLUMEN={klee:'Klee',raps:'Raps',heide:'Heide',korn:'Kornblume',lav:'Lavendel',krokus:'Krokus',mohn:'Mohn',apfel:'Apfelbaum',sonne:'Sonnenblume',stern:'Sternblume'},ART=Object.keys(BLUMEN);
// ---------- Das Land: fünf Gebiete in einem Tal, eines nach dem anderen ----------
const GEBIETE=[{id:'imkerei',n:'Imkerei'},{id:'wald',n:'Wald'},{id:'hof',n:'Bauernhof'},{id:'wein',n:'Weinberg'},{id:'alm',n:'Bergalm'}];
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
const K=karte(1);
// Das Tal wächst Stück für Stück: je vier Felder, vom ersten Stock aus nach außen
const STUECK=(()=>{const st=FELD[K.stock],frei=FELD.map((_,i)=>i).filter(i=>!K.art[i]).sort((a,b)=>Math.hypot(FELD[a].x-st.x,(FELD[a].y-st.y)*1.1)-Math.hypot(FELD[b].x-st.x,(FELD[b].y-st.y)*1.1)),o=[frei.slice(0,9)];for(let i=9;i<frei.length;i+=4)o.push(frei.slice(i,i+4));return o})();
const LAND=[0,60,350,1500,5000,14000,35000,80000,180000],WALD=600000;
// ---------- Spielstand: feld[i] ist 0 (zugewachsen), 1 (frei), {b:Stufe} Beet oder {s:Stufe} Bienenstock ----------
function fresh(){const feld=FELD.map(()=>0);STUECK[0].forEach(i=>feld[i]=1);feld[K.stock]={s:1};const[a,b]=STUECK[0].filter(i=>i!==K.stock&&FELD[i].y>=FELD[K.stock].y);feld[a]={b:1};feld[b]={b:1};return{v:3,t:0,feld,land:1,nb:0,ns:0,best:1,bs:1,schub:0,wind:0,gebiet:0,tips:{},at:Date.now()}}
const TAKT=7,SMAX=5;// Sekunden, bis ein Stock voll ist
const wertB=l=>.3*Math.pow(2.2,l-1),wertS=l=>Math.pow(2.15,l-1);
const liste=(s,k)=>s.feld.map((f,i)=>f&&f[k]?i:-1).filter(i=>i>=0);
const bluete=s=>s.feld.reduce((g,f)=>g+(f&&f.b?wertB(f.b):0),0),kraft=s=>s.feld.reduce((g,f)=>g+(f&&f.s?wertS(f.s):0),0);
const jeSek=s=>bluete(s)*Math.pow(kraft(s),.6);
// Was ein voller Stock bringt
const glas=(s,i)=>jeSek(s)*TAKT*wertS(s.feld[i].s)/kraft(s);
const frei=s=>s.feld.map((f,i)=>f===1?i:-1).filter(i=>i>=0);
// Die gekaufte Blume wächst mit, damit man nie hundertmal Klee schieben muss
const saat=s=>Math.max(1,s.best-4);
const preisB=s=>Math.round(4*Math.pow(2.15,saat(s)-1)*Math.pow(1.045,s.nb)),preisS=s=>Math.round(50*Math.pow(1.9,s.ns)),preisL=s=>s.land<STUECK.length?LAND[s.land]:s.gebiet?null:WALD;
const nah=(s,i)=>frei(s).sort((a,b)=>Math.hypot(FELD[a].x-FELD[i].x,FELD[a].y-FELD[i].y)-Math.hypot(FELD[b].x-FELD[i].x,FELD[b].y-FELD[i].y))[0];
function kaufB(s){const i=nah(s,K.stock),c=preisB(s);if(i==null||s.t<c)return-1;s.t-=c;s.nb++;s.feld[i]={b:saat(s)};return i}
function kaufS(s){const i=nah(s,K.stock),c=preisS(s);if(i==null||s.t<c)return-1;s.t-=c;s.ns++;s.feld[i]={s:1};return i}
// Das nächste Stück Wiese, zuletzt der Wald
function kaufL(s){const c=preisL(s);if(c==null||s.t<c)return null;s.t-=c;if(s.land>=STUECK.length){s.gebiet=1;return[]}const L=STUECK[s.land++];for(const i of L)s.feld[i]=1;return L}
const gleich=(a,b)=>!!(a&&b&&(a.b&&a.b===b.b&&a.b<ART.length||a.s&&a.s===b.s&&a.s<SMAX));
// a auf b schieben: Gleiches verschmilzt, auf ein freies Feld zieht es um, sonst tauschen beide den Platz
function schieb(s,a,b){const f=s.feld,x=f[a],y=f[b];if(a===b||!x||x===1||!y)return null;if(gleich(x,y)){f[a]=1;const k=x.b?'b':'s';f[b]={[k]:x[k]+1};const neu=k==='b'?f[b].b>s.best:f[b].s>s.bs;if(k==='b')s.best=Math.max(s.best,f[b].b);else s.bs=Math.max(s.bs,f[b].s);s.schub++;
 // Bringt der Laden schon schönere Blumen, blühen die alten Beete mit auf. So bleibt nie eine Blume ohne Zwilling zurück
 const mit=[];if(neu)f.forEach((q,i)=>{if(q&&q.b<saat(s)){f[i]={b:saat(s)};mit.push(i)}});return{art:'neu',k,l:f[b][k],erst:neu,mit}}f[b]=x;f[a]=y;return{art:'zug'}}
// Der nächste Zwilling zu Feld i, sonst irgendein Paar
const zwilling=(s,i)=>s.feld.map((f,j)=>j!==i&&gleich(f,s.feld[i])?j:-1).filter(j=>j>=0).sort((a,b)=>Math.hypot(FELD[a].x-FELD[i].x,FELD[a].y-FELD[i].y)-Math.hypot(FELD[b].x-FELD[i].x,FELD[b].y-FELD[i].y))[0]??-1;
function paar(s){for(let i=0;i<N;i++)if(s.feld[i]&&s.feld[i]!==1){const j=zwilling(s,i);if(j>=0)return[i,j]}return null}
// ---------- Laufendes Spiel: voll[i] 0 bis 1, danach wartet der Stock kurz und verkauft selbst ----------
const WARTE=5;const welt=()=>({voll:{},ev:[]});
function tick(s,w,dt){for(const i of liste(s,'s')){const v=(w.voll[i]||0)+dt/TAKT;w.voll[i]=v;if(v>=1+WARTE/TAKT)verkauf(s,w,i,0)}
 // Der Wind trägt ab und zu ein geschenktes Beet herbei, solange Platz ist
 if((s.wind+=dt)>14){s.wind=0;const i=nah(s,K.stock);if(i!=null&&frei(s).length>1){s.feld[i]={b:saat(s)};w.ev.push({e:'wind',i})}}}
function verkauf(s,w,i,hand){if((w.voll[i]||0)<1)return 0;w.voll[i]=0;const t=Math.max(1,Math.round(glas(s,i)*(hand?2:1)));s.t+=t;w.ev.push({e:'honig',i,t,hand});return t}
// Während man weg ist, läuft der Honig weiter: höchstens vier Stunden
function weg(s,sek){const t=sek<30?0:Math.round(jeSek(s)*.5*Math.min(sek,14400));s.t+=t;return t}
const api={BLUMEN,ART,GEBIETE,B,H,FELD,N,K,STUECK,LAND,WALD,TAKT,SMAX,fresh,liste,jeSek,glas,frei,saat,preisB,preisS,preisL,kaufB,kaufS,kaufL,gleich,schieb,zwilling,paar,welt,tick,verkauf,weg};
if(typeof module!=='undefined')module.exports=api;else root.BienenCore=api;
})(this);
