// Zahlenschatz: Regeln und Level, ohne Oberfläche. Läuft auch in Node (Rechenspieler, Tests).
// Ein Stein: {d:Zahl 1–9, k:Art, g:Edelstein 1–4 oder 0, id}. Leeres Feld: null.
// Arten: '' normal · 'j' Goldstein (passt zu jeder Zahl) · 'b' Glutstein (sprengt seine Nachbarn mit weg) ·
//        'm' überwachsen (fest, bis nebenan ein Stein verschwindet) · 'i' vereist (braucht zwei Treffer) · 'v' verdeckt (zeigt seine Zahl erst, wenn nebenan ein Stein verschwindet)
(function(root){
const rng=s=>{s=(s>>>0)||1;const f=()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};f.get=()=>s;return f};
const fest=c=>c.k==='m'||c.k==='v';
const passt=(a,b)=>!fest(a)&&!fest(b)&&(a.k==='j'||b.k==='j'||a.d===b.d||a.d+b.d===10);

// ---------- Brett ----------
// S = {C:Spalten, R:höchstens so viele Reihen, z:[Reihen], ...}. Feldnummer i = Reihe*C+Spalte.
const at=(S,i)=>{const r=S.z[Math.floor(i/S.C)];return r?r[i%S.C]:null};
const RI=[[0,1],[1,0],[1,1],[1,-1],[0,-1],[-1,0],[-1,-1],[-1,1]];
// Der nächste Stein in jede Richtung; leere Felder zählen nicht. Waagerecht geht es am Zeilenende in der nächsten Zeile weiter.
function sicht(S,i){const C=S.C,n=S.z.length*C,out=[];
 for(const s of[1,-1]){let j=i+s;while(j>=0&&j<n&&!at(S,j))j+=s;if(j>=0&&j<n)out.push(j)}
 for(const[dr,dc]of RI){if(!dr)continue;let r=Math.floor(i/C)+dr,c=i%C+dc;while(r>=0&&r<S.z.length&&c>=0&&c<C&&!S.z[r][c]){r+=dr;c+=dc}
  if(r>=0&&r<S.z.length&&c>=0&&c<C)out.push(r*C+c)}
 return out}
const frei=(S,a,b)=>sicht(S,a).includes(b);
function paare(S,eins){const out=[],n=S.z.length*S.C;for(let i=0;i<n;i++){const a=at(S,i);if(!a||fest(a))continue;
 for(const j of new Set(sicht(S,i)))if(j>i&&passt(a,at(S,j))){out.push([i,j]);if(eins)return out}}return out}
const nachbarn=(S,i)=>{const C=S.C,r=Math.floor(i/C),c=i%C;return RI.map(([a,b])=>[r+a,c+b]).filter(([y,x])=>y>=0&&y<S.z.length&&x>=0&&x<C).map(([y,x])=>y*C+x)};

// Zug ausführen (verändert S). Liefert, was geschehen ist, damit die Oberfläche es zeigen kann.
function zug(S,a,b){const weg=[],eis=[],auf=[],knall=[];
 const raus=i=>{const c=at(S,i);if(!c)return;S.z[Math.floor(i/S.C)][i%S.C]=null;weg.push({i,c});if(c.g){S.hab[c.g]=(S.hab[c.g]||0)+1}
  if(c.k==='b')knall.push(i)};
 const treff=i=>{const c=at(S,i);if(!c)return;if(c.k==='i'){c.k='';eis.push(i)}else raus(i)};
 treff(a);treff(b);
 for(let q=0;q<knall.length;q++)for(const j of nachbarn(S,knall[q]))treff(j);
 for(const{i}of weg)for(const j of nachbarn(S,i)){const c=at(S,j);if(c&&fest(c)){auf.push({i:j,k:c.k});c.k=''}}
 const reihen=[];S.z.forEach((r,y)=>{if(r.every(c=>!c))reihen.push(y)});
 S.z=S.z.filter((r,y)=>!reihen.includes(y));S.zuege++;S.weg+=reihen.length;
 return{weg,eis,auf,knall,reihen}}
const fertig=S=>S.art==='leer'?!S.z.length:Object.keys(S.ziel).every(g=>(S.hab[g]||0)>=S.ziel[g]);

// ---------- Nachschub ----------
let nr=1;
const stein=(d,k='',g=0)=>({d,k,g,id:nr++});
const platz=S=>S.R-S.z.length>=S.lv.nach;
// Neue Reihen von unten. Mit Wahrscheinlichkeit lv.p passt ein neuer Stein zu einem sichtbaren Nachbarn; mindestens lv.min Paare sind danach möglich.
function reihen(S,n,erst){const L=S.lv,r=rng(S.rs),z0=S.z.length;
 const zahl=()=>L.zahlen[Math.floor(r()*L.zahlen.length)];
 let best=null,bp=-1;
 for(let v=0;v<12;v++){const T={...S,z:S.z.concat(Array.from({length:n},()=>Array(S.C).fill(null)))};
  for(let y=z0;y<z0+n;y++)for(let x=0;x<S.C;x++){let d=zahl();
   if(r()<L.p){const nb=sicht(T,y*S.C+x).map(j=>at(T,j)).filter(c=>c&&!fest(c));if(nb.length){const c=nb[Math.floor(r()*nb.length)],o=10-c.d;d=L.zehn&&r()<.55&&L.zahlen.includes(o)?o:c.d}}
   T.z[y][x]=stein(d)}
  const p=paare(T).length;if(p>bp){bp=p;best=T.z}if(p>=L.min)break}
 S.z=best;const neu=[];for(let y=z0;y<S.z.length;y++)for(let x=0;x<S.C;x++)neu.push([y,x]);
 for(let i=neu.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[neu[i],neu[j]]=[neu[j],neu[i]]}
 // Edelsteine: am Anfang ein Teil, mit jedem Nachschub weitere, bis alle auf dem Brett waren
 if(S.art!=='leer'){let m=erst?L.gErst:L.gNach;while(m-->0&&S.beutel.length&&neu.length){const[y,x]=neu.pop();S.z[y][x].g=S.beutel.pop()}}
 for(const[k,w]of Object.entries(L.arten||{})){let m=Math.floor(w)+(r()<w%1?1:0);if(!erst&&k!=='b'&&k!=='j')m=Math.ceil(m/2);
  while(m-->0&&neu.length){const[y,x]=neu.pop(),alt=S.z[y][x].k;S.z[y][x].k=k;if(fest(S.z[y][x])&&!paare(S,1).length)S.z[y][x].k=alt}}
 S.rs=Math.floor(r()*4294967295)||1}
function nachschub(S){const z=S.z.length;reihen(S,S.lv.nach,false);S.nachs++;return z}

// ---------- Level ----------
const TRUHE=5,ETAPPE=20;
// Zahlen: erst wenige, die oft zusammenpassen, später alle neun
const ZAHLEN=[[1,9,5,2,8],[1,9,2,8,3,7],[1,9,2,8,3,7,5],[1,2,3,4,6,7,8,9],[1,2,3,4,5,6,7,8,9]];
const klemm=(x,a,b)=>Math.max(a,Math.min(b,x));
function levelDef(n,wunsch){
 const r=rng(n*2654435761+17),W=wunsch||{},stufe=Math.floor((n-1)/ETAPPE),welt=stufe%6,t=klemm((n-1)/100,0,1); // t: Schwierigkeit, ab Level 101 oben
 const welle=[0,.25,-.2,.35,.6][(n-1)%5]; // in jeder Fünfergruppe steigt es an, danach wird es wieder leichter
 const s=klemm(t+welle*.22,0,1);
 if(W.art==='leer'||(!W.art&&n>=8&&n%5===3)){const g=W.g??klemm(Math.floor((n-8)/25),0,4);return{n,art:'leer',welt,g}}
 const L={n,art:'gold',welt,zehn:n>1};
 L.C=W.C||(n<=3?5:n<=10?6:n<=60?[6,7,6,7][n%4]:[7,8,6,7,8][n%5]);
 L.R=n<=5?7:L.C<=6?9:10;
 L.zahlen=n===1?[1,2,3,4]:n===2?[1,9,5,3,7]:ZAHLEN[klemm(Math.floor(s*5.2),0,4)];
 L.p=.52-.34*s;L.min=n<4?5:Math.round(5-2*s);
 L.erst=n<=2?3:n<=5?4:5;L.nach=2;
 const farben=n<=2?1:n<=7?2:n<=40?2+(r()<.5):3+(r()<.4);
 const jede=n<=2?3:n<=10?3:Math.round(4+2*s-farben*.3);
 L.farben=farben;const alle=[1,2,3,4];for(let i=3;i>0;i--){const j=Math.floor(r()*(i+1));[alle[i],alle[j]]=[alle[j],alle[i]]}
 L.ziel={};for(let i=0;i<farben;i++)L.ziel[alle[i]]=Math.max(2,jede+(farben>1&&i===0?1:0));
 const G=Object.values(L.ziel).reduce((a,b)=>a+b,0);
 L.gErst=Math.ceil(G*(n<=3?1:.5));L.gNach=Math.max(2,Math.ceil(G/4));
 const A={};
 if(n>=6)A.b=n===6?2:.8+.5*r();
 if(n>=11)A.j=n===11?2:.5+.5*r();
 if(n>=21&&(welt===1||(n>40&&r()<.35)))A.m=n===21?3:3+3*s;
 if(n>=41&&(welt===2||(n>60&&r()<.35)))A.i=n===41?3:3+2*s;
 if(welt===3&&n>60)A.b=2.2;
 if(n>=81&&(welt===4||(n>100&&r()<.35)))A.v=n===81?3:3+3*s;
 // höchstens zwei Arten, die bremsen, sonst wird es zäh
 if(A.m&&A.i&&A.v)delete A[welt===4?'m':'v'];
 if(L.C===8&&(A.i||A.v))for(const k of['m','i','v'])if(A[k])A[k]-=2;
 L.arten=A;return L}
// Mindestens so viele Nachschübe sind nötig, bis alle Edelsteine da waren
const braucht=L=>{const G=Object.values(L.ziel).reduce((a,b)=>a+b,0);return Math.max(0,Math.ceil((G-L.gErst)/L.gNach))};

// „Räum alles weg“: Brett ohne Nachschub, das ganz aufgeht. Zufallsspiele messen, ob und wie leicht es aufgeht.
const LEER=[{C:5,R:3,z:[1,9,2,8,5],q:[.06,1]},{C:6,R:3,z:[1,9,2,8,3,7],q:[.03,.5]},{C:6,R:4,z:[1,9,2,8,3,7,5],q:[.012,.3]},{C:7,R:4,z:[1,9,2,8,3,7,4,6],q:[.004,.12]},{C:7,R:5,z:[1,9,2,8,3,7,4,6],q:[.002,.06]}];
const kopie=S=>({...S,z:S.z.map(r=>r.map(c=>c&&{...c})),hab:{...S.hab},beutel:S.beutel.slice()});
// schnelles Zufallsspiel auf einem Zahlenfeld (0 = leer)
function wurf(F,C,r){F=F.slice();let n=F.length;
 for(;;){const P=[];for(let i=0;i<n;i++){const a=F[i];if(!a)continue;let j=i+1;while(j<n&&!F[j])j++;if(j<n&&(a===F[j]||a+F[j]===10))P.push(i,j);
   const c=i%C;for(let k=-1;k<2;k++){let q=i+C+k,x=c+k;while(q<n&&x>=0&&x<C&&!F[q]){q+=C+k;x+=k}if(q<n&&x>=0&&x<C&&(a===F[q]||a+F[q]===10))P.push(i,q)}}
  if(!P.length)return{rest:F.reduce((a,b)=>a+(b?1:0),0)};
  const w=2*Math.floor(r()*P.length/2);F[P[w]]=F[P[w+1]]=0;
  for(let y=Math.floor((n-1)/C);y>=0;y--){let leer=true;for(let x=0;x<C;x++)if(F[y*C+x]){leer=false;break}if(leer)F.splice(y*C,C)}
  n=F.length;if(!n)return{rest:0}}}
function leerBrett(n,g){const D=LEER[g],r=rng(n*7919+g*104729+5),N=D.C*D.R,proben=[250,400,600,900,1200][g];let not=null;
 for(let v=0;v<60;v++){const F=[];while(F.length<N-(N%2)){const d=D.z[Math.floor(r()*D.z.length)],e=r()<.5?d:10-d;F.push(d,D.z.includes(e)?e:d)}
  if(N%2)F.push(0);for(let i=N-(N%2)-1;i>0;i--){const j=Math.floor(r()*(i+1));[F[i],F[j]]=[F[j],F[i]]}
  let ok=0,k=0;for(;k<proben;k++){if(!wurf(F,D.C,r).rest)ok++;if(k===79&&ok/80>D.q[1])break;if(ok>=6&&k>=80)break}
  if(!ok)continue;const q=ok/(k+1);if(q>=D.q[0]*.5&&q<=D.q[1])return{F,C:D.C};if(!not||q<not.q)not={F,C:D.C,q}}
 return not}

function start(n,wunsch,seed){const L=wunsch&&wunsch.lv||levelDef(n,wunsch);
 const S={n,art:L.art,lv:L,C:L.C,R:L.R,z:[],hab:{},ziel:L.ziel||{},beutel:[],zuege:0,weg:0,nachs:0,rs:(seed||n)*48271+11>>>0};
 if(L.art==='leer'){const B=leerBrett(seed||n,L.g);S.C=B.C;S.R=Math.ceil(B.F.length/B.C);for(let i=0;i<B.F.length;i+=B.C)S.z.push(Array.from({length:B.C},(_,x)=>B.F[i+x]?stein(B.F[i+x]):null));return S}
 const r=rng(S.rs+3);for(const g in L.ziel)for(let i=0;i<L.ziel[g];i++)S.beutel.push(+g);
 for(let i=S.beutel.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[S.beutel[i],S.beutel[j]]=[S.beutel[j],S.beutel[i]]}
 S.soll=braucht(L);reihen(S,L.erst,true);return S}
// Sterne: Edelsteine nach Zahl der Nachschübe, Räumen nach Tipps
const grenze=S=>[S.soll+(S.lv.g3||2),S.soll+(S.lv.g3||2)+2];
const sterne=(S,tipps=0)=>S.art==='leer'?(tipps?tipps>1?1:2:3):Math.max(1,(S.nachs<=grenze(S)[0]?3:S.nachs<=grenze(S)[1]?2:1)-(tipps>2?1:0));

// Tipp: beim Räumen ein Zug, nach dem es noch aufgeht; sonst der wertvollste Zug.
function wert(S,[a,b]){let w=0;const T=kopie(S),e=zug(T,a,b);for(const{c}of e.weg)w+=c.g?10:0;w+=e.reihen.length*6+e.knall.length*4+e.auf.length*1.5+e.eis.length*2+paare(T).length*.35;w+=(Math.floor(a/S.C)+Math.floor(b/S.C))*-.05;return w}
function loesbar(S,proben,r){if(!S.z.length)return true;const F=S.z.flat().map(c=>c?c.d:0);for(let i=0;i<proben;i++)if(!wurf(F,S.C,r).rest)return true;return false}
function tipp(S){const P=paare(S);if(!P.length)return null;
 if(S.art!=='leer')return P.map(p=>[wert(S,p),p]).sort((a,b)=>b[0]-a[0])[0][1];
 const r=rng(S.zuege*31+S.n);for(const pr of[150,1500])for(const p of P){const T=kopie(S);zug(T,...p);if(loesbar(T,pr,r))return p}
 return false} // Paare da, aber so geht es nicht mehr auf: Zurücknehmen hilft

const api={rng,at,sicht,frei,passt,fest,paare,zug,fertig,nachschub,platz,levelDef,start,sterne,grenze,braucht,kopie,tipp,wert,loesbar,TRUHE,ETAPPE,setNr:v=>{nr=Math.max(nr,v)}};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ZK=api;
})(typeof window!=='undefined'?window:globalThis);
