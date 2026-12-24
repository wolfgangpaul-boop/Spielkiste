// Schachkern: Regeln, kleine Suche und die eigenen Brettaufgaben. Nur Rechnen, keine Oberfläche; läuft auch in Node (Prüfskripte).
// Stellung S = {b: Array(64) mit 'P','n',… oder '' (Feld 0 = a8, 63 = h1), w: Weiß am Zug, r: Rochaderechte 'KQkq', e: En-passant-Feld oder -1}
(function(root){
'use strict';
const SP=[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]],DI=[[1,1],[1,-1],[-1,1],[-1,-1]],GE=[[1,0],[-1,0],[0,1],[0,-1]],ALL=[...DI,...GE];
const weiss=c=>c!==''&&c<'a';
const feld=i=>'abcdefgh'[i&7]+(8-(i>>3)),nr=s=>s.charCodeAt(0)-97+(8-s[1])*8;
function lese(fen){const[a,w,r,e]=fen.split(' '),b=[];for(const c of a)if(c==='/')continue;else if(c>'0'&&c<'9')for(let i=0;i<+c;i++)b.push('');else b.push(c);
 return{b,w:w!=='b',r:!r||r==='-'?'':r,e:!e||e==='-'?-1:nr(e)}}
function schreibe(S){let o='';for(let y=0;y<8;y++){let n=0;for(let x=0;x<8;x++){const c=S.b[y*8+x];if(c){if(n)o+=n;n=0;o+=c}else n++}if(n)o+=n;if(y<7)o+='/'}return o+(S.w?' w ':' b ')+(S.r||'-')+' '+(S.e<0?'-':feld(S.e))}
// Ist Feld i von der Seite w angegriffen?
function bedroht(b,i,w){const x=i&7,y=i>>3,P=w?'P':'p',N=w?'N':'n',B=w?'B':'b',R=w?'R':'r',Q=w?'Q':'q',K=w?'K':'k',py=y+(w?1:-1);
 if(py>=0&&py<8){if(x>0&&b[py*8+x-1]===P)return true;if(x<7&&b[py*8+x+1]===P)return true}
 for(const[dx,dy]of SP){const u=x+dx,v=y+dy;if(u>=0&&u<8&&v>=0&&v<8&&b[v*8+u]===N)return true}
 for(let k=0;k<8;k++){const[dx,dy]=ALL[k];let u=x+dx,v=y+dy,n=0;while(u>=0&&u<8&&v>=0&&v<8){const c=b[v*8+u];if(c){if(c===Q||c===(k<4?B:R)||(!n&&c===K))return true;break}u+=dx;v+=dy;n=1}}
 return false}
const koenig=(b,w)=>b.indexOf(w?'K':'k');
const imSchach=(S,w=S.w)=>{const k=koenig(S.b,w);return k>=0&&bedroht(S.b,k,!w)};
// Zug z = {f, t, p: Umwandlung ('q','r','b','n') oder ''}
function zieh(S,z){const b=S.b.slice(),c=b[z.f],w=S.w;let r=S.r,e=-1;b[z.f]='';
 if((c==='P'||c==='p')){if(z.t===S.e)b[z.t+(w?8:-8)]='';if(Math.abs(z.t-z.f)===16)e=(z.t+z.f)/2}
 b[z.t]=z.p?(w?z.p.toUpperCase():z.p):c;
 if((c==='K'||c==='k')&&Math.abs(z.t-z.f)===2){const k=z.t>z.f;b[k?z.t+1:z.t-2]='';b[k?z.t-1:z.t+1]=w?'R':'r'}
 if(r){if(c==='K')r=r.replace(/[KQ]/g,'');if(c==='k')r=r.replace(/[kq]/g,'');for(const[i,k]of[[63,'K'],[56,'Q'],[7,'k'],[0,'q']])if(z.f===i||z.t===i)r=r.replace(k,'')}
 return{b,w:!w,r,e}}
function roh(S,nurSchlag){const{b,w}=S,L=[];
 for(let i=0;i<64;i++){const c=b[i];if(!c||weiss(c)!==w)continue;const x=i&7,y=i>>3,k=c.toLowerCase();
  if(k==='p'){const d=w?-1:1,v=y+d,um=v===0||v===7,zu=t=>{if(um)for(const p of'qrbn')L.push({f:i,t,p});else L.push({f:i,t,p:''})};
   if(!b[v*8+x]&&(!nurSchlag||um)){zu(v*8+x);if(!nurSchlag&&y===(w?6:1)&&!b[(v+d)*8+x])zu((v+d)*8+x)}
   for(const u of[x-1,x+1])if(u>=0&&u<8){const t=v*8+u;if(b[t]?weiss(b[t])!==w:t===S.e)zu(t)}continue}
  const lang=k==='b'||k==='r'||k==='q';
  for(const[dx,dy]of k==='n'?SP:k==='b'?DI:k==='r'?GE:ALL){let u=x+dx,v=y+dy;while(u>=0&&u<8&&v>=0&&v<8){const t=v*8+u,q=b[t];if(q){if(weiss(q)!==w)L.push({f:i,t,p:''});break}if(!nurSchlag)L.push({f:i,t,p:''});if(!lang)break;u+=dx;v+=dy}}
  if(k==='k'&&!nurSchlag&&S.r&&i===(w?60:4)&&!bedroht(b,i,!w)){
   if(S.r.includes(w?'K':'k')&&!b[i+1]&&!b[i+2]&&!bedroht(b,i+1,!w))L.push({f:i,t:i+2,p:''});
   if(S.r.includes(w?'Q':'q')&&!b[i-1]&&!b[i-2]&&!b[i-3]&&!bedroht(b,i-1,!w))L.push({f:i,t:i-2,p:''})}}
 return L}
const zuege=(S,s)=>roh(S,s).filter(z=>{const T=zieh(S,z),k=koenig(T.b,S.w);return k<0||!bedroht(T.b,k,!S.w)});
const matt=S=>imSchach(S)&&!zuege(S).length,patt=S=>!imSchach(S)&&!zuege(S).length;
const uci=z=>feld(z.f)+feld(z.t)+z.p,ausUci=s=>({f:nr(s),t:nr(s.slice(2)),p:s[4]||''}),gleich=(a,b)=>a.f===b.f&&a.t===b.t&&(a.p||'')===(b.p||'');
// Deutsche Kurzschrift: Sf3, Dxh7+, e8D#
const DE={k:'K',q:'D',r:'T',b:'L',n:'S',p:''},NAME={k:'König',q:'Dame',r:'Turm',b:'Läufer',n:'Springer',p:'Bauer'};
function san(S,z){const c=S.b[z.f].toLowerCase(),T=zieh(S,z),sch=imSchach(T)?(zuege(T).length?'+':'#'):'',schlag=S.b[z.t]||(c==='p'&&z.t===S.e);
 if(c==='k'&&Math.abs(z.t-z.f)===2)return(z.t>z.f?'0-0':'0-0-0')+sch;if(c==='p')return(schlag?feld(z.f)[0]+'x':'')+feld(z.t)+(z.p?DE[z.p]:'')+sch;
 const o=zuege(S).filter(q=>q.t===z.t&&q.f!==z.f&&S.b[q.f]===S.b[z.f]);let v='';if(o.length)v=!o.some(q=>(q.f&7)===(z.f&7))?feld(z.f)[0]:!o.some(q=>q.f>>3===z.f>>3)?feld(z.f)[1]:feld(z.f);
 return DE[c]+v+(schlag?'x':'')+feld(z.t)+sch}
// ---------- Suche ----------
// Kann die Seite am Zug in höchstens n Zügen Matt erzwingen? Liefert den Zug, null (nein) oder undefined (zu viel Arbeit).
let last=0;
function mattIn(S,n,grenze=3e5){last=grenze;return mi(S,n)}
function mi(S,n){let offen=false;const L=zuege(S).map(z=>{const T=zieh(S,z);return{z,T,s:imSchach(T)}});L.sort((a,b)=>b.s-a.s);
 for(const{z,T,s}of L){if(--last<0)return undefined;if(n===1&&!s)break;const A=zuege(T);if(!A.length){if(s)return z;continue}if(n===1)continue;
  let gut=true;for(const a of A){const r=mi(zieh(T,a),n-1);if(r===undefined){gut=false;offen=true;break}if(!r){gut=false;break}}if(gut)return z;if(last<0)return undefined}
 return offen?undefined:null}
const WERT={p:100,n:320,b:330,r:500,q:900,k:0};
function stand(S){let s=0;for(let i=0;i<64;i++){const c=S.b[i];if(!c)continue;const k=c.toLowerCase(),x=i&7,y=i>>3,w=weiss(c);let v=WERT[k];
  if(k==='p')v+=(w?6-y:y-1)**2*2;else if(k!=='k')v+=(k==='q'?3:9)-(k==='q'?1:3)*(Math.abs(x-3.5)+Math.abs(y-3.5));s+=w?v:-v}
 return S.w?s:-s}
function ruhig(S,a,b,t){let s=stand(S);if(s>=b||t<=0)return s;if(s>a)a=s;const L=zuege(S,true);L.sort((x,y)=>wert(S,y)-wert(S,x));for(const z of L){if(--last<0)break;const v=-ruhig(zieh(S,z),-b,-a,t-1);if(v>=b)return v;if(v>a)a=v}return a}
const wert=(S,z)=>(S.b[z.t]?WERT[S.b[z.t].toLowerCase()]*10-WERT[S.b[z.f].toLowerCase()]:0)+(z.p==='q'?8000:0);
function suche(S,t,a,b){const L=zuege(S);if(!L.length)return imSchach(S)?-1e5-t:0;if(t<=0)return ruhig(S,a,b,5);if(--last<0)return stand(S);L.sort((x,y)=>wert(S,y)-wert(S,x));for(const z of L){const v=-suche(zieh(S,z),t-1,-b,-a);if(v>=b)return v;if(v>a)a=v}return a}
// Gute Antwort für die Seite am Zug, mit kleiner Tiefe (zeigt, warum ein falscher Zug nicht reicht)
function antwort(S,tiefe=2,grenze=25e3){const L=zuege(S);if(!L.length)return null;L.sort((x,y)=>wert(S,y)-wert(S,x));let best=L[0],a=-1e9;last=grenze;for(const z of L){const v=-suche(zieh(S,z),tiefe,-1e9,-a);if(v>a){a=v;best=z}if(last<0)break}return best}

// ---------- Eigene Brettaufgaben ----------
// Brett N×N, Feld i = y*N+x (0 = oben links). X = Mauerblock. Alles aus einer Startzahl erzeugt und immer lösbar.
const zufall=s=>{let a=(s*2654435761)>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const misch=(L,R)=>{for(let i=L.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L};
// Felder, die Figur k von i aus erreicht; an Figuren und Blöcken endet der Strahl (das getroffene Feld zählt mit, Blöcke nicht)
function ziele(b,N,i,k){const x=i%N,y=(i-x)/N,L=[],lang=k==='B'||k==='R'||k==='Q';if(k==='P'){for(const d of[-1,1])if(y>0&&x+d>=0&&x+d<N&&b[(y-1)*N+x+d]!=='X')L.push((y-1)*N+x+d);return L}
 for(const[dx,dy]of k==='N'?SP:k==='B'?DI:k==='R'?GE:ALL){let u=x+dx,v=y+dy;while(u>=0&&u<N&&v>=0&&v<N){const t=v*N+u;if(b[t]==='X')break;L.push(t);if(b[t]||!lang)break;u+=dx;v+=dy}}return L}
const leer=N=>Array(N*N).fill('');

// Springerreise: jedes freie Feld genau einmal besuchen. Der Weg wird zuerst gelaufen, der Rest zugemauert.
const REISE=[[4,8],[5,14],[5,20],[6,28],[6,36],[8,50],[8,64]];
function reiseWeg(N,frei,start,laenge,R,grenze=4e4){const da=new Uint8Array(N*N),W=[start];da[start]=1;const nb=Array.from({length:N*N},(_,i)=>ziele(leer(N),N,i,'N').filter(t=>!frei||frei[t]));let n=grenze;
 const geh=i=>{if(W.length===laenge)return true;if(--n<0)return false;const L=nb[i].filter(t=>!da[t]).map(t=>[nb[t].reduce((s,q)=>s+(da[q]?0:1),0)+(R?R()*.9:0),t]).sort((a,b)=>a[0]-b[0]);
  for(const[,t]of L){da[t]=1;W.push(t);if(geh(t))return true;W.pop();da[t]=0;if(n<0)return false}return false};
 return geh(start)?W:null}
function reise(st,seed){const R=zufall(seed),[N,L]=REISE[st];for(;;){let s=Math.floor(R()*N*N);const W=reiseWeg(N,null,s,L,R,4000);if(!W)continue;const b=Array(N*N).fill('X');for(const i of W)b[i]='';return{art:'reise',N,b,start:s,weg:W}}}

// Friedlich: alle Figuren aufstellen, keine darf eine andere schlagen. fest = schon aufgestellte Figuren
const FRIEDEN=[[4,'QRN',4,0],[4,'RBN',3,1],[5,'QRB',4,1],[5,'QRB',3,2],[6,'QRRB',3,2],[6,'QQRB',2,3],[7,'QQRRB',2,3]];
const friedlich=(b,N)=>{for(let i=0;i<b.length;i++)if(b[i]&&b[i]!=='X'&&ziele(b,N,i,b[i]).some(t=>b[t]))return false;return true};
function streit(b,N){const s=new Set();b.forEach((k,i)=>{if(k&&k!=='X')for(const t of ziele(b,N,i,k))if(b[t]){s.add(i);s.add(t)}});return s}
// Alle Aufstellungen von set zählen (bis max); ordnet gleiche Figuren aufsteigend, damit nichts doppelt zählt
function aufstellen(b,N,set,ok,max,grenze=2e5,R){let n=0,erste=null,last=grenze;const F=[...Array(N*N).keys()].filter(i=>!b[i]);if(R)misch(F,R);
 const geh=(k,ab)=>{if(k===set.length){n++;if(!erste)erste=b.slice();return}for(let q=ab;q<F.length;q++){const i=F[q];if(b[i])continue;if(--last<0)return;b[i]=set[k];if(ok(b,N,i))geh(k+1,set[k+1]===set[k]?q+1:0);b[i]='';if(n>=max||last<0)return}};
 geh(0,0);return{n,erste,voll:last>=0}}
const nichtTreffen=(b,N,i)=>{for(const t of ziele(b,N,i,b[i]))if(b[t])return false;for(let j=0;j<b.length;j++)if(j!==i&&b[j]&&b[j]!=='X'&&ziele(b,N,j,b[j]).includes(i))return false;return true};
// Das Brett wird so voll wie möglich gestellt; unter vielen Versuchen gewinnt der mit den wenigsten Lösungen
function frieden(st,seed){const R=zufall(seed),[N,S,mauer,mehr]=FRIEDEN[st];let best=null,bn=1e9;for(let v=0;v<400;v++){const b=leer(N);for(const i of misch([...b.keys()],R).slice(0,mauer))b[i]='X';const e=aufstellen(b.slice(),N,[...S],nichtTreffen,1,3000,R);if(!e.erste)continue;
  const h=e.erste,set=[...S];let frei=mehr*2+1;for(const k of misch([...'QRBNBNN'],R))for(const i of misch([...h.keys()].filter(i=>!h[i]),R)){if(frei<=0)break;h[i]=k;if(nichtTreffen(h,N,i)){set.push(k);frei--;break}h[i]=''}
  set.sort((x,y)=>'QRBN'.indexOf(x)-'QRBN'.indexOf(y));const c=aufstellen(b.slice(),N,set,nichtTreffen,Math.min(40,bn),2e4);if(!c.voll&&best)continue;const n=c.voll?c.n:c.n+30;if(n<bn){bn=n;best={art:'frieden',N,b,set,loes:h}}if(bn<=2||v>25&&bn<=6||v>(st>4?24:80)&&best)break}
 if(!best)return frieden(st,seed+7777);
  // Bleiben viele Lösungen, stehen einzelne Figuren schon fest
  best.fest=[];while(bn>4&&best.set.length>3){const k=best.set[Math.floor(R()*best.set.length)],i=misch([...best.loes.keys()].filter(i=>best.loes[i]===k&&!best.b[i]),R)[0];best.set.splice(best.set.indexOf(k),1);best.b[i]=k;best.fest.push(i);const c=aufstellen(best.b.slice(),N,best.set,nichtTreffen,5,4e4);bn=c.voll?c.n:99}
 return best}
// Damenproblem: wie Friedlich, nur mit Damen; ein paar stehen schon fest und erlauben genau eine Lösung
const DAMEN=[[4,1],[5,2],[6,1],[7,2],[8,3],[8,2],[8,1]];
function damen(st,seed){const R=zufall(seed),[N,f]=DAMEN[st];for(let v=0;;v++){const sp=[],geh=y=>{if(y===N)return true;for(const x of misch([...Array(N).keys()],R))if(sp.every((u,j)=>u!==x&&Math.abs(u-x)!==y-j)){sp.push(x);if(geh(y+1))return true;sp.pop()}return false};geh(0);
  const loes=leer(N);sp.forEach((x,y)=>loes[y*N+x]='Q');const b=leer(N),fest=misch(sp.map((x,y)=>y*N+x),R).slice(0,f);for(const i of fest)b[i]='Q';
  if(st<6&&damenZahl(sp,fest,N)>1&&v<80)continue;return{art:'damen',N,b,set:Array(N-f).fill('Q'),fest,loes}}}
function damenZahl(sp,fest,N){const F={};for(const i of fest)F[Math.floor(i/N)]=i%N;let n=0;const u=[],geh=y=>{if(y===N){n++;return}for(let x=0;x<N;x++){if(y in F&&F[y]!==x)continue;if(u.every((a,j)=>a!==x&&Math.abs(a-x)!==y-j)){u.push(x);geh(y+1);u.pop()}}};geh(0);return n}
// Wachposten: jedes leere Feld muss von einer Figur bewacht sein. Felder, die die Lösung nicht bewacht, werden zugemauert.
const WACHT=[[4,'QN'],[4,'RBN'],[5,'QRN'],[5,'RRBN'],[6,'QRRN'],[6,'QRBBN'],[7,'QQRBN']];
function bewacht(b,N){const s=new Uint8Array(b.length);b.forEach((k,i)=>{if(k&&k!=='X')for(const t of ziele(b,N,i,k))s[t]=1});return s}
const offen=(b,N)=>{const s=bewacht(b,N);return b.map((k,i)=>k||s[i]?-1:i).filter(i=>i>=0)};
function wacht(st,seed){const R=zufall(seed),[N,S]=WACHT[st];let best=null,bm=99;for(let v=0;v<900;v++){const b=leer(N),F=misch([...b.keys()],R);[...S].forEach((k,j)=>b[F[j]]=k);const o=offen(b,N);if(o.length<bm){bm=o.length;best=b}if(bm<=1)break}
 for(const i of offen(best,N))best[i]='X';return{art:'wacht',N,b:best.map(k=>k==='X'?'X':''),set:[...S],loes:best}}

// Schlagkette: jeder Zug muss schlagen, am Ende bleibt eine Figur. Rückwärts aufgebaut, darum immer lösbar.
const KETTE=[[4,3],[4,4],[4,5],[4,6],[5,7],[5,8],[5,9]];
const ketteZuege=(b,N)=>{const L=[];b.forEach((k,i)=>{if(k)for(const t of ziele(b,N,i,k))if(b[t]&&b[t]!=='K')L.push([i,t])});return L};
function ketteLoesung(b,N,max=1,grenze=4e4){let n=0,erste=null,last=grenze;const tot=new Set(),W=[],geh=(b,k)=>{if(k===1){n++;if(!erste)erste=W.slice();return true}const s=b.join(',');if(tot.has(s))return false;let g=false;for(const[f,t]of ketteZuege(b,N)){if(--last<0)return g;const c=b.slice();c[t]=c[f];c[f]='';W.push([f,t]);if(geh(c,k-1))g=true;W.pop();if(n>=max)return g}if(!g)tot.add(s);return g};
 geh(b,b.filter(Boolean).length);return{n,erste}}
function kette(st,seed){const R=zufall(seed),[N,M]=KETTE[st],TYP='PNNBBRRQ';let best=null,bn=1e9;for(let v=0;v<(st>4?600:260);v++){if(bn<=(st<3?1:3)-1)break;const b=leer(N);let anz=1,sperr=0;b[Math.floor(R()*N*N)]=R()<.35?'K':TYP[Math.floor(R()*8)];
   while(anz<M&&sperr++<200){const F=[...b.keys()].filter(i=>b[i]),i=F[Math.floor(R()*F.length)],k=b[i],c=b.slice();c[i]='';
    const her=k==='P'?[-1,1].map(d=>[i%N+d,Math.floor(i/N)+1]).filter(([x,y])=>x>=0&&x<N&&y<N).map(([x,y])=>y*N+x):ziele(c,N,i,k);const L=her.filter(t=>!b[t]);if(!L.length)continue;const t=L[Math.floor(R()*L.length)];b[t]=k;b[i]=TYP[Math.floor(R()*(b.filter(x=>x==='Q').length?7:8))];anz++}
   if(anz<M||b.some((k,i)=>k==='P'&&i<N))continue;const e=ketteLoesung(b,N,Math.min(40,Math.ceil(bn+5)),6000);if(!e.n)continue;const zg=ketteZuege(b,N).length,n=e.n-Math.min(zg,10)*.4;if(n<bn){bn=n;best={art:'kette',N,b,zug:e.erste}}}
 return best||kette(st,seed+7777)}

// Schleichweg: eine Figur läuft an den Wachen vorbei zum Stern. Bewachte Felder sind verboten, ungedeckte Wachen darf man schlagen.
const SCHLEICH=[[5,2,3,4],[6,3,4,5],[6,4,5,6],[7,5,5,7],[8,6,6,8],[8,7,7,9],[8,8,8,12]];
const gefahr=(b,N,ich)=>{const s=new Uint8Array(b.length),c=b.slice();if(ich>=0)c[ich]='';c.forEach((k,i)=>{if(k&&k!=='X'&&k!=='S'){const K=k.toUpperCase();if(K==='P'){const x=i%N,y=(i-x)/N;if(y<N-1)for(const d of[-1,1])if(x+d>=0&&x+d<N)s[(y+1)*N+x+d]=1}else for(const t of ziele(c.map(q=>q==='S'?'':q),N,i,K))s[t]=1}});return s};
function schleichWeg(b,N,ich,k,ziel){const W=[...b.keys()].filter(i=>b[i]&&b[i]!=='X'),bit=new Map(W.map((i,j)=>[i,1<<j])),Q=[[ich,0,null]],da=new Set([ich*4096]),G={};
 const brett=m=>{if(G[m])return G[m];const c=b.slice();W.forEach((i,j)=>{if(m>>j&1)c[i]=''});return G[m]={c}};
 for(let q=0;q<Q.length;q++){const[i,m]=Q[q],B=brett(m);if(i===ziel){const L=[];let p=Q[q];while(p[2]){L.push(p[0]);p=p[2]}return L.reverse()}
  for(const t of ziele(B.c,N,i,k)){const m2=bit.has(t)?m|bit.get(t):m;if(da.has(t*4096+m2))continue;da.add(t*4096+m2);const C=brett(m2),g=C[i]||(C[i]=null)||gefahr(C.c,N,-1);
   // die eigene Figur verstellt am neuen Platz keinen Strahl, der sie trifft; also genügt das Brett ohne sie
   if(!g[t])Q.push([t,m2,Q[q]])}}
 return null}
function schleich(st,seed){const R=zufall(seed),[N,w,lo,hi]=SCHLEICH[st],ICH=['N','R','B','N','K','Q','N'];let best=null,bl=0;for(let v=0;v<260;v++){const k=ICH[Math.floor(R()*(st<2?4:7))],b=leer(N),F=misch([...b.keys()],R),ich=F.find(i=>i>=N*(N-2)),ziel=F.find(i=>i<N*2&&(k!=='B'||((i%N+Math.floor(i/N))%2)===((ich%N+Math.floor(ich/N))%2)));if(ziel===undefined)continue;
   let j=0;const nimm=()=>{while(F[j]===ich||F[j]===ziel)j++;return F[j++]};for(let q=0;q<w;q++){const i=nimm();let t='rbnnbrqp'[Math.floor(R()*(st>3?8:6))];if(t==='q'&&b.includes('q'))t='b';b[i]=t}for(let q=0;q<Math.floor(N*(.5+R()*.7));q++)b[nimm()]='X';
   const g=gefahr(b,N,-1);if(g[ich]||g[ziel])continue;const L=schleichWeg(b,N,ich,k,ziel);if(!L||L.length>hi)continue;const s=L.length+(L.some(t=>b[t])?.6:0);if(s>bl){bl=s;best={art:'schleich',N,b,ich,k,ziel,par:L.length}}if(L.length>=lo&&(v>60||L.some(t=>b[t])))break}
 return best||schleich(st,seed+7777)}
const ARTEN={reise,frieden,damen,wacht,kette,schleich};
const api={lese,schreibe,zieh,zuege,matt,patt,imSchach,bedroht,koenig,uci,ausUci,gleich,san,feld,nr,weiss,mattIn,antwort,NAME,DE,ziele,zufall,misch,reiseWeg,friedlich,streit,bewacht,offen,ketteZuege,ketteLoesung,gefahr,schleichWeg,aufstellen,nichtTreffen,ARTEN,erzeuge:(art,st,seed)=>ARTEN[art](Math.max(0,Math.min(6,st)),seed)};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SK=api;
})(typeof window!=='undefined'?window:globalThis);
