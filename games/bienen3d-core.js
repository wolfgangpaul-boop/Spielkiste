// Bienenhof in 3D: Regeln ohne Bild und Ton. Läuft im Browser (BienenCore) und in Node (Rechenspieler).
// Der Finger führt einen Schwarm durch das Tal. Er nimmt jede offene Blüte mit, die er berührt, bis er voll ist.
// Nur eine Blumenart im Flug gibt sortenreinen Honig, genau zwei Arten geben eine eigene Honigsorte, mehr Arten nur Wiesenhonig.
// Was auf welcher Wiese blüht, sät man selbst. Jede Blume mag einen Boden besonders und blüht dort dichter.
// Kunden am Hofstand wünschen sich Honigsorten. Zufriedene Kunden ziehen ins Dorf, jedes Haus dort hebt den Preis.
(function(root){
'use strict';
const W=1104,dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
// ---------- Blumen ----------
const BLUMEN={
 klee:{n:'Klee',h:'Kleehonig',w:1,c:4,mag:'bach'},
 raps:{n:'Raps',h:'Rapshonig',w:1.6,c:10,mag:'sonne'},
 korn:{n:'Kornblume',h:'Kornblumenhonig',w:2.6,c:40,mag:'wald'},
 lav:{n:'Lavendel',h:'Lavendelhonig',w:4,c:90,mag:'sonne'},
 sonne:{n:'Sonnenblume',h:'Sonnenblumenhonig',w:6.5,c:350,mag:'wald'},
 apfel:{n:'Apfelbaum',h:'Apfelblütenhonig',w:10,c:1200,mag:'bach'}};
const ART=Object.keys(BLUMEN);
const BODEN={bach:'am Bach',sonne:'in der Sonne',wald:'am Waldrand'};
const PAAR={'klee+raps':'Frühlingshonig','klee+korn':'Bauernhonig','klee+lav':'Abendhonig','klee+sonne':'Sommerhonig','klee+apfel':'Gartenhonig','raps+korn':'Feldhonig','raps+lav':'Dufthonig','raps+sonne':'Goldhonig','raps+apfel':'Maihonig','korn+lav':'Nachthonig','korn+sonne':'Erntehonig','korn+apfel':'Morgenhonig','lav+sonne':'Südhonig','lav+apfel':'Königshonig','sonne+apfel':'Festhonig'};
const SORTEN=[...ART,...Object.keys(PAAR)];
const sname=k=>k==='wiese'?'Wiesenhonig':PAAR[k]||BLUMEN[k].h;
const FAKTOR=k=>k==='wiese'?1:PAAR[k]?3:2;
// Ladung bestimmen. Die goldene Blüte passt zu allem
function sorte(L){const z={};for(const k of L)if(k!=='gold')z[k]=(z[k]||0)+1;const A=ART.filter(k=>z[k]);if(A.length===1&&L.length>2)return A[0];if(A.length===2&&z[A[0]]>1&&z[A[1]]>1)return A.join('+');return'wiese'}
// ---------- Tal ----------
// Wiesen [x,y,Boden], die ersten sechs liegen diesseits des Bachs
const FELD=[[330,1190,'bach'],[640,1190,'sonne'],[505,1010,'bach'],[925,1165,'wald'],[185,1020,'wald'],[800,985,'bach'],
 [420,680,'bach'],[715,650,'bach'],[195,560,'wald'],[545,500,'sonne'],[900,520,'sonne']];
const RX=112,RY=68,SUED=6;
const P6=[[-.56,-.46],[.12,-.55],[.7,-.22],[-.28,.12],[.3,.38],[-.62,.6]],P9=[[-.56,-.56],[0,-.64],[.56,-.54],[-.84,.02],[-.29,-.04],[.27,0],[.82,.04],[-.36,.56],[.3,.6]];
const BACH=[[1330,640],[1160,700],[1000,770],[840,815],[640,850],[450,855],[270,815],[110,790],[-60,830],[-240,900]],BB=44;
const BRUECKE=[615,853];
const STOCK=[[170,1392],[375,1408],[580,1392]];// Bienenstöcke am Rand der Wiesen
const BAUTEN={// Mitte und Unterkante
 haus:{n:'Wohnhaus',p:[190,1640],c:[0,420,6500]},
 honig:{n:'Honigküche',p:[505,1650],c:[70,1100,9000],v:[1,1.4,2,3],was:'Hier wird dein Honig feiner und jedes Glas wertvoller.'},
 saat:{n:'Gewächshaus',p:[840,1690],c:[45,480,2400,8000]},
 markt:{n:'Hofstand',p:[880,1425],c:[0,160,2600]}};
const BR={n:'Brücke',c:[1300],t:'Führt zu fünf neuen Wiesen'};
const STC=[[0,110,1700,12000],[260,900,4200,16000],[3200,5200,9000,22000]],CAP=[0,6,9,12,15];
const FC=[0,0,22,65,190,520,1700,2600,4200,6500,9500];// Preis der n-ten Wiese
const DORF=[1,3,6,10,14,19,25,32],DP=.1;// nach so vielen Kunden steht das nächste Haus
const NEU=[['klee','raps'],['korn'],['lav'],['sonne'],['apfel']];
// ---------- Spielstand ----------
const fresh=()=>({v:1,t:0,feld:[{b:'klee'},{b:null},0,0,0,0,0,0,0,0,0],stock:[{l:1},{l:0},{l:0}],haus:1,honig:0,saat:0,markt:1,bruecke:0,kunden:[],bed:0,entd:{},fluege:0,zeit:0,tips:{},at:Date.now()});
const blumen=s=>NEU.slice(0,s.saat+1).flat();
const liebt=(f,b)=>BLUMEN[b].mag===FELD[f][2];
const plaetze=(f,b)=>(b&&liebt(f,b)?P9:P6).map(([u,v])=>[FELD[f][0]+u*RX*.86,FELD[f][1]+v*RY*.86]);
const offen=s=>s.feld.filter(Boolean).length;
const frei=(s,f)=>!s.feld[f]&&(f<SUED||s.bruecke)&&f===s.feld.findIndex(q=>!q);
const cap=(s,i)=>CAP[s.stock[i].l];
const haeuser=s=>DORF.filter(n=>s.bed>=n).length;
const preis=s=>BAUTEN.honig.v[s.honig]*(1+DP*haeuser(s));
const wert=(s,L)=>{const k=sorte(L),g=L.filter(x=>x!=='gold').reduce((a,b)=>a+BLUMEN[b].w,0),go=L.includes('gold')?2:1;return g*FAKTOR(k)*preis(s)*go};
const glaeser=n=>Math.floor(n/3);
// Was ein Glas dieser Sorte bringt
const glas=(s,k)=>k==='wiese'?3*preis(s):3*k.split('+').reduce((a,b,_,A)=>a+BLUMEN[b].w/A.length,0)*FAKTOR(k)*preis(s);
const KM=2.6,lohn=(s,q)=>Math.round(glas(s,q.k)*q.n*KM);
// ---------- Bauen: i ist haus, honig, saat, markt, br, s0-s2 (Stöcke) oder f0-f10 (Wiesen) ----------
function stufe(s,i){return i==='br'?s.bruecke:i[0]==='f'?(s.feld[+i.slice(1)]?1:0):/^s\d/.test(i)?s.stock[+i[1]].l:s[i]}
function kosten(s,i){const l=stufe(s,i);if(i==='br')return BR.c[l];if(i[0]==='f'){const f=+i.slice(1);return frei(s,f)?FC[offen(s)]:undefined}if(/^s\d/.test(i)){const j=+i[1];return j&&!s.stock[j-1].l?undefined:STC[j][l]}return BAUTEN[i].c[l]}
const kann=(s,i)=>{const c=kosten(s,i);return c!=null&&s.t>=c};
function bau(s,i){if(!kann(s,i))return false;s.t-=kosten(s,i);if(i==='br')s.bruecke=1;else if(i[0]==='f')s.feld[+i.slice(1)]={b:null};else if(/^s\d/.test(i))s.stock[+i[1]].l++;else s[i]++;return true}
const LISTE=['haus','honig','saat','markt','br','s0','s1','s2'];
// Nächstes Ziel: ein roter Faden, von dem man jederzeit abweichen darf
const FADEN=['f3','saat1','honig1','f4','s02','markt2','s11','haus2','saat2','f5','s12','honig2','br1','f7','saat3','s03','markt3','f8','s21','haus3','s13','saat4','f9','f10','s22','honig3','f11','s04','s23','s14','s24'];
function ziel(s){for(const f of FADEN){if(f[0]==='f'){if(offen(s)<+f.slice(1)){const i='f'+s.feld.findIndex(q=>!q);if(kosten(s,i)!=null)return{i,l:1,c:kosten(s,i)}}continue}const i=f.slice(0,-1),l=+f.slice(-1);if(stufe(s,i)<l&&kosten(s,i)!=null)return{i,l:stufe(s,i)+1,c:kosten(s,i)}}return null}
const saeKosten=(s,f,b)=>BLUMEN[b].c;
function saeen(s,w,f,b){const q=s.feld[f],c=q&&saeKosten(s,f,b);if(!q||q.b===b||!blumen(s).includes(b)||s.t<c)return false;s.t-=c;q.b=b;w.feld[f]=plaetze(f,b).map(([x,y])=>({x,y,b,z:-1}));return true}
// Fürs Baufenster: was es jetzt bringt und was danach. art sagt, wie es gezeigt wird
function nutzen(s,i){const l=stufe(s,i),mit=f=>{const o=JSON.parse(JSON.stringify(s));f(o);return o};
 if(i==='honig')return{art:'taler',t:'Ein Glas Kleehonig bringt',a:glas(s,'klee'),n:l<3?glas(mit(o=>o.honig++),'klee'):null};
 if(i==='saat')return{art:'blumen',t:'Du kannst säen',a:blumen(s),n:l<4?NEU[l+1]:null};
 if(i==='markt')return{art:'kunden',t:'Kunden gleichzeitig am Stand',a:l,n:l<3?l+1:null};
 if(/^s\d/.test(i))return{art:'bluete',t:'Blüten in einem Flug',a:CAP[l],n:l<4?CAP[l+1]:null};
 return null}
// ---------- Laufendes Spiel (nicht gespeichert). Blüte: z=1 offen, darunter wächst sie, z<0 noch nicht gesät ----------
const NACH=20,V=430,GREIF=31,RUHE=3.2;
function welt(s){const w={feld:s.feld.map((q,f)=>q&&q.b?plaetze(f,q.b).map(([x,y])=>({x,y,b:q.b,z:1})):[]),sw:[],ev:[],nk:2,gold:null,gt:40,wespe:[],z:0};s.stock.forEach((q,i)=>{if(q.l)schwarm(w,i)});return w}
function schwarm(w,i){const[x,y]=STOCK[i];w.sw[i]={i,x,y:y-20,vx:0,vy:0,st:'da',L:[],r:0,P:[]}}
function start(s,w,i,auto){const q=w.sw[i];if(!q||q.st==='ruht'||q.st==='flug'&&!q.auto)return false;if(q.st==='heim'&&q.L.length>=cap(s,i))return false;if(q.st==='da'||q.auto){q.P=[]}if(q.auto&&!auto)q.auto=0;if(q.st==='da')q.L=[];q.st='flug';q.auto=auto?1:0;q.nur=null;q.tx=q.x;q.ty=q.y;return true}
const lenke=(w,i,x,y)=>{const q=w.sw[i];q.tx=Math.max(-30,Math.min(W+30,x));q.ty=Math.max(330,Math.min(1420,y))};
const heim=(w,i)=>{const q=w.sw[i];if(q&&q.st==='flug')q.st='heim'};
const helfer=s=>s.haus-1;// so viele Stöcke fliegen den letzten Flug von allein nach
function ankunft(s,w,q){const L=q.L,n=L.length;q.st='ruht';q.r=RUHE+(q.auto?5:0);q.L=[];if(!n){q.st='da';q.auto=0;return}
 const k=sorte(L);let g=glaeser(n),t=wert(s,L),fuer=null;const e={e:'heim',i:q.i,k,n,g,auto:q.auto,L};
 if(!q.auto){s.fluege++;if(n>2){s.stock[q.i].P=q.P.slice(0,60).map(p=>p.map(Math.round));s.stock[q.i].k=k}
  if(k!=='wiese'&&!s.entd[k]){s.entd[k]=1;e.neu=1}
  // Zuerst bekommt der Kunde, was er sich wünscht, der Rest wird am Stand verkauft
  const c=g&&s.kunden.find(c=>c&&c.k===k&&c.h<c.n);if(c){const m=Math.min(g,c.n-c.h);c.h+=m;t*=1-m/g;fuer=c;e.kunde=s.kunden.indexOf(c);e.gk=m}}
 else t*=.6;
 e.t=Math.round(t);s.t+=e.t;w.ev.push(e);
 if(fuer&&fuer.h>=fuer.n){const vor=haeuser(s),p=lohn(s,fuer);s.t+=p;s.bed++;fuer.fertig=1;w.ev.push({e:'kunde',p:e.kunde,t:p,c:fuer,haus:haeuser(s)>vor?haeuser(s):0});s.kunden[e.kunde]=null;w.nk=3.5}
 q.auto=0}
// Wünsche: erst einfache, dann alles, was sich mit den vorhandenen Samen machen lässt. Unentdecktes zuerst
let R=Math.random;const zufall=f=>R=f;
function wunsch(s){const A=blumen(s),da=s.kunden.filter(Boolean).map(c=>c.k);if(!s.bed&&!da.length)return{k:'klee',n:2,h:0};if(s.bed===1&&!da.length)return{k:'klee+raps',n:2,h:0};
 let S=A.concat(offen(s)>1?Object.keys(PAAR).filter(p=>p.split('+').every(b=>A.includes(b))):[]).filter(k=>!da.includes(k)&&k!==s.zuletzt);const neu=S.filter(k=>!s.entd[k]);if(neu.length&&R()<.6)S=neu;else if(S.length>4)S=S.slice(Math.floor(S.length*.25));
 const k=S[Math.floor(R()*S.length)]||'klee',c=Math.max(...s.stock.map(q=>CAP[q.l]))/3;s.zuletzt=k;return{k,n:Math.max(2,Math.round(c*(1+R()*1.2))),h:0}}
function tick(s,w,dt){w.z+=dt;s.zeit+=dt;
 for(const F of w.feld)for(const b of F)if(b.z>=0&&b.z<1)b.z=Math.min(1,b.z+dt/NACH*(b.jung?4:1)),b.z>=1&&(b.jung=0);
 // Kunden
 if((w.nk-=dt)<=0){let i=0;while(i<s.markt&&s.kunden[i])i++;if(i<s.markt){const c=wunsch(s);c.p=Math.floor(R()*8);s.kunden[i]=c;w.ev.push({e:'neukunde',p:i});w.nk=2.5}else w.nk=1}
 // Goldene Blüte: selten, kurz, verdoppelt den Flug
 if(w.gold){if((w.gold.t-=dt)<=0||w.gold.b.z<1){w.gold=null;w.gt=45+R()*30}}else if(s.fluege>8&&(w.gt-=dt)<=0){const A=w.feld.flat().filter(b=>b.z>=1);if(A.length)w.gold={b:A[Math.floor(R()*A.length)],t:16}}
 // Wespen kreisen über den Wiesen jenseits der Brücke und nehmen dem Schwarm Nektar ab
 const nw=s.bruecke?(offen(s)>8?2:1):0;while(w.wespe.length<nw)w.wespe.push({f:w.wespe.length?9:6,a:0,x:1200,y:500,zf:0});
 for(const v of w.wespe){v.a+=dt*1.1;if((v.zf-=dt)<0){v.zf=9+R()*7;const A=s.feld.map((q,i)=>q&&q.b&&i>1?i:-1).filter(i=>i>=0);if(A.length)v.f=A[Math.floor(R()*A.length)]}const[a,b]=FELD[v.f],tx=a+Math.cos(v.a)*92,ty=b+Math.sin(v.a*1.3)*62,d=dist(v.x,v.y,tx,ty)||1,m=Math.min(d,150*dt);v.x+=(tx-v.x)/d*m;v.y+=(ty-v.y)/d*m;v.ruh=Math.max(0,(v.ruh||0)-dt)}
 for(const q of w.sw){if(!q)continue;if(q.st==='ruht'){if((q.r-=dt)<=0){q.st='da';q.wart=0}continue}
  if(q.st==='da'){q.wart=(q.wart||0)+dt;const P=s.stock[q.i].P;if(P&&P.length&&q.i<helfer(s)&&q.wart>2.5&&!w.halt){start(s,w,q.i,1);q.weg=P.slice();q.nur=s.stock[q.i].k==='wiese'?null:s.stock[q.i].k.split('+')}else continue}
  const zu=STOCK[q.i];if(q.st==='heim'){q.tx=zu[0];q.ty=zu[1]-20}else if(q.auto){const p=q.weg[0];if(!p)q.st='heim';else{q.tx=p[0];q.ty=p[1];if(dist(q.x,q.y,...p)<40)q.weg.shift()}}
  // weich hinter dem Ziel her
  let dx=q.tx-q.x,dy=q.ty-q.y,d=Math.hypot(dx,dy),v=V*(q.auto?.62:q.st==='heim'?1.15:1),k=Math.min(1,d/90)*v/(d||1),a=1-Math.exp(-dt*7);q.vx+=(dx*k-q.vx)*a;q.vy+=(dy*k-q.vy)*a;q.x+=q.vx*dt;q.y+=q.vy*dt;
  if(q.st==='heim'){if(d<30)ankunft(s,w,q);continue}
  const lp=q.P[q.P.length-1];if(!q.auto&&(!lp||dist(q.x,q.y,...lp)>34))q.P.push([q.x,q.y]);
  const c=cap(s,q.i);for(const F of w.feld)for(const b of F){if(b.z<1||q.L.length>=c||dist(q.x,q.y,b.x,b.y)>GREIF||q.nur&&!q.nur.includes(b.b))continue;b.z=0;q.L.push(b.b);w.ev.push({e:'nimm',i:q.i,b:b.b,x:b.x,y:b.y,n:q.L.length,auto:q.auto});if(w.gold&&w.gold.b===b&&!q.L.includes('gold')){q.L.push('gold');w.ev.push({e:'gold',i:q.i,x:b.x,y:b.y})}}
  for(const v of w.wespe)if(!q.auto&&!v.ruh&&q.L.length&&dist(q.x,q.y,v.x,v.y)<46){v.ruh=3;const x=q.L.splice(-2,2);q.vx+=(q.x-v.x)*9;q.vy+=(q.y-v.y)*9;w.ev.push({e:'wespe',i:q.i,x:v.x,y:v.y,n:x.length})}
  if(q.L.filter(x=>x!=='gold').length>=c){q.st='heim';w.ev.push({e:'voll',i:q.i,auto:q.auto})}}}
// Abwesenheit: Karl und Mina arbeiten höchstens eine kurze Weile weiter
function weg(s,sek){let g=0;for(let i=0;i<helfer(s);i++){const q=s.stock[i];if(q.P&&q.k)g+=glas(s,q.k)*glaeser(CAP[q.l])*.6/16}const t=Math.min(sek>20?900:0,sek*.15);g=Math.round(g*t);s.t+=g;return g}
const api={W,nutzen,GREIF,BLUMEN,ART,BODEN,PAAR,SORTEN,sname,sorte,FAKTOR,FELD,RX,RY,SUED,BACH,BB,BRUECKE,STOCK,BAUTEN,BR,CAP,DORF,DP,NEU,LISTE,fresh,blumen,liebt,plaetze,offen,frei,cap,haeuser,preis,wert,glas,glaeser,lohn,stufe,kosten,kann,bau,ziel,saeKosten,saeen,welt,schwarm,start,lenke,heim,helfer,tick,weg,dist,zufall,STC};
if(typeof module!=='undefined')module.exports=api;else root.BienenCore=api;
})(this);
