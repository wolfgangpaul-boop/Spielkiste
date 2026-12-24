// Origami: Rechenkern. Papier = Quadrat von -1 bis 1. Ein Stand ist eine Liste von Lagen (unten zuerst); jede Lage ist ein Vieleck
// in Papierkoordinaten (p) mit ihrer Lage auf dem Tisch (T, Affinabbildung [a,b,c,d,e,f]). Falten heißt: schneiden, spiegeln, umschichten.
// Läuft auch in Node (Level-Erzeugung und Tests).
(function(root){
const EPS=1e-6,EIN=[1,0,0,1,0,0];
const ab=(T,p)=>[T[0]*p[0]+T[2]*p[1]+T[4],T[1]*p[0]+T[3]*p[1]+T[5]];
const mal=(A,B)=>[A[0]*B[0]+A[2]*B[1],A[1]*B[0]+A[3]*B[1],A[0]*B[2]+A[2]*B[3],A[1]*B[2]+A[3]*B[3],A[0]*B[4]+A[2]*B[5]+A[4],A[1]*B[4]+A[3]*B[5]+A[5]];
const inv=T=>{const d=T[0]*T[3]-T[1]*T[2],a=T[3]/d,b=-T[1]/d,c=-T[2]/d,e=T[0]/d;return[a,b,c,e,-(a*T[4]+c*T[5]),-(b*T[4]+e*T[5])]};
const vorn=l=>l.T[0]*l.T[3]-l.T[1]*l.T[2]>0; // Schauseite oben?
// Gerade {n:[x,y], d}: Punkte mit n·x = d; bewegt wird die Seite n·x > d
const spiegel=g=>{const[x,y]=g.n,d=g.d;return[1-2*x*x,-2*x*y,-2*x*y,1-2*y*y,2*d*x,2*d*y]};
const seite=(g,p)=>g.n[0]*p[0]+g.n[1]*p[1]-g.d;
// Faltlinie, die p auf q legt; p liegt auf der bewegten Seite
const mitte=(p,q)=>{const x=p[0]-q[0],y=p[1]-q[1],l=Math.hypot(x,y)||1,n=[x/l,y/l];return{n,d:n[0]*(p[0]+q[0])/2+n[1]*(p[1]+q[1])/2}};
// Gerade durch a und b, bewegte Seite enthält p
const durch=(a,b,p)=>{const x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y);let n=[-y/l,x/l],d=n[0]*a[0]+n[1]*a[1];if(n[0]*p[0]+n[1]*p[1]<d){n=[-n[0],-n[1]];d=-d}return{n,d}};
const flaeche=P=>{let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];s+=a[0]*b[1]-a[1]*b[0]}return Math.abs(s)/2};
// Vieleck p (Papier) an der Geraden g (Tisch) teilen: [ruhender Teil, bewegter Teil], leer = null
function teile(l,g){const w=l.p.map(p=>seite(g,ab(l.T,p)));if(w.every(v=>v<=EPS))return[l,null];if(w.every(v=>v>=-EPS))return[null,l];
 const A=[],B=[],n=l.p.length;for(let i=0;i<n;i++){const p=l.p[i],q=l.p[(i+1)%n],u=w[i],v=w[(i+1)%n];if(u<=EPS)A.push(p);if(u>=-EPS)B.push(p);
  if(u>EPS&&v<-EPS||u<-EPS&&v>EPS){const t=u/(u-v),m=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];A.push(m);B.push(m)}}
 return[flaeche(A)>1e-7?{...l,p:A}:null,flaeche(B)>1e-7?{...l,p:B}:null]}
const start=(o={})=>[{p:[[-1,-1],[1,-1],[1,1],[-1,1]],T:o.dreh?dreh(o.dreh):EIN.slice(),n:''}].map(l=>o.rueck?{...l,T:mal(l.T,[-1,0,0,1,0,0])}:l);
const dreh=(w,m=[0,0])=>{const c=Math.cos(w*Math.PI/180),s=Math.sin(w*Math.PI/180);return[c,s,-s,c,m[0]-c*m[0]+s*m[1],m[1]-s*m[0]-c*m[1]]};
// Talfalte: alle Lagen (oder nur die obersten k auf der bewegten Seite) klappen nach oben um. hinten = Bergfalte, landet unten.
// Jede Lage merkt sich in T0, wo sie vor diesem Schritt lag, und in m, ob sie sich bewegt (für die Bewegung im Bild).
// nur: so viele Lagen von oben (gezählt, wo sie übereinanderliegen); wer(Lage): zusätzliche Auswahl
function falte(S,g,o={}){const M=spiegel(g),T=S.map(l=>{const v={...l,T0:l.T,m:0};return[v,...teile(v,g)]}),wahl=T.map(([,,b])=>!!b&&(!o.wer||o.wer(b)));
 if(o.nur){const P=T.map(([,,b])=>b&&tisch(b)),t=[];for(let i=S.length-1;i>=0;i--){if(!wahl[i])continue;t[i]=0;for(let j=i+1;j<S.length;j++)if(t[j]>=t[i]&&ueber(P[i],P[j]))t[i]=t[j]+1;}for(let i=0;i<S.length;i++)if(t[i]>=o.nur)wahl[i]=false}
 const ruhe=[],weg=[];T.forEach(([l,a,b],i)=>{if(!wahl[i]){ruhe.push(l);return}if(a)ruhe.push(a);weg.unshift({...b,T:mal(M,b.T),m:1})});
 return o.hinten?[...weg,...ruhe]:[...ruhe,...weg]}
const wende=(S,x=0)=>{const M=[-1,0,0,1,2*x,0];return S.map(l=>({...l,T0:l.T,T:mal(M,l.T),m:1})).reverse()};
const bewege=(S,M)=>S.map(l=>({...l,T0:l.T,T:mal(M,l.T),m:1}));
const tisch=l=>l.p.map(p=>ab(l.T,p));
// Überlappen sich zwei konvexe Vielecke (mit etwas Spiel)?
function ueber(P,Q,e=1e-3){for(const[A,B]of[[P,Q],[Q,P]]){for(let i=0;i<A.length;i++){const a=A[i],b=A[(i+1)%A.length];let nx=b[1]-a[1],ny=a[0]-b[0];const l=Math.hypot(nx,ny);if(l<1e-9)continue;nx/=l;ny/=l;
  let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const p of A){const v=p[0]*nx+p[1]*ny;a0=Math.min(a0,v);a1=Math.max(a1,v)}for(const p of B){const v=p[0]*nx+p[1]*ny;b0=Math.min(b0,v);b1=Math.max(b1,v)}if(a1<=b0+e||b1<=a0+e)return false}}return true}
// Höhe jeder Lage: eins über der höchsten Lage, auf der sie liegt
function hoehen(S){const P=S.map(tisch),B=P.map(p=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const[x,y]of p){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}return[a,b,c,d]}),h=[];
 for(let i=0;i<S.length;i++){let v=0;for(let j=0;j<i;j++)if(h[j]>=v&&B[i][0]<B[j][2]&&B[j][0]<B[i][2]&&B[i][1]<B[j][3]&&B[j][1]<B[i][3]&&ueber(P[i],P[j]))v=h[j]+1;h.push(v)}return h}
const drin=(P,x,y)=>{let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],c=(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);if(Math.abs(c)<1e-9)continue;if(!s)s=Math.sign(c);else if(Math.sign(c)!==s)return false}return true};
// ---------- Umriss ----------
// Punkte, an denen man anfassen kann: vorspringende Ecken (e) und Kantenmitten (k) des Umrisses
function umriss(S){const P=S.map(tisch),r=.004,W=48,innen=(x,y)=>P.some(p=>drin(p,x,y)),V=[];
 for(const p of P)for(const q of p)if(!V.some(v=>Math.hypot(v[0]-q[0],v[1]-q[1])<.004))V.push(q);
 const E=[],alle=[];
 for(const v of V){let n=0,w=0,vor=null,erst=null;for(let i=0;i<W;i++){const a=(i+.37)*2*Math.PI/W,z=innen(v[0]+Math.cos(a)*r,v[1]+Math.sin(a)*r);if(z)n++;if(erst===null)erst=z;else if(z!==vor)w++;vor=z}if(vor!==erst)w++;
  if(!n||n===W)continue;const gerade=w===2&&Math.abs(n-W/2)<=1;alle.push({p:v,gerade});if(!gerade&&w===2&&n<W/2)E.push(v)}
 return{ecken:E,rand:alle}}
// Umrisskanten als Strecken: alle Lagenkanten, an allen Randpunkten geteilt, deren eine Seite frei ist
function randkanten(S){const P=S.map(tisch),innen=(x,y)=>P.some(p=>drin(p,x,y)),K=[];
 for(let i=0;i<P.length;i++)for(let k=0;k<P[i].length;k++){const a=P[i][k],b=P[i][(k+1)%P[i].length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-4)continue;const ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L,T=[0,L];
  for(let j=0;j<P.length;j++)for(let m=0;m<P[j].length;m++){const c=P[j][m],d=P[j][(m+1)%P[j].length],sc=(c[0]-a[0])*-uy+(c[1]-a[1])*ux,sd=(d[0]-a[0])*-uy+(d[1]-a[1])*ux;
   if(Math.abs(sc)<1e-5){const t=(c[0]-a[0])*ux+(c[1]-a[1])*uy;if(t>1e-4&&t<L-1e-4)T.push(t)}
   if(sc*sd<0&&Math.abs(sc)>1e-5&&Math.abs(sd)>1e-5){const f=sc/(sc-sd),t=(c[0]+(d[0]-c[0])*f-a[0])*ux+(c[1]+(d[1]-c[1])*f-a[1])*uy;if(t>1e-4&&t<L-1e-4)T.push(t)}}
  T.sort((x,y)=>x-y);for(let q=0;q<T.length-1;q++){if(T[q+1]-T[q]<1e-4)continue;const m=(T[q]+T[q+1])/2,x=a[0]+ux*m,y=a[1]+uy*m,e=.0015;if(innen(x-uy*e,y+ux*e)!==innen(x+uy*e,y-ux*e))K.push([[a[0]+ux*T[q],a[1]+uy*T[q]],[a[0]+ux*T[q+1],a[1]+uy*T[q+1]]])}}
 // doppelte Strecken weg, geschlossene Züge bilden
 const S2=[];for(const[a,b]of K)if(!S2.some(([c,d])=>(nah(a,c)&&nah(b,d))||(nah(a,d)&&nah(b,c))))S2.push([a,b]);
 const Z=[];while(S2.length){const z=[...S2.pop()];for(;;){const e=z[z.length-1],i=S2.findIndex(([c,d])=>nah(c,e)||nah(d,e));if(i<0)break;const[c,d]=S2.splice(i,1)[0];z.push(nah(c,e)?d:c)}if(nah(z[0],z[z.length-1]))z.pop();
  for(let i=z.length-1;i>=0&&z.length>3;i--){const a=z[(i+z.length-1)%z.length],b=z[i],c=z[(i+1)%z.length];if(Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))<1e-5)z.splice(i,1)}Z.push(z)}
 return Z}
const nah=(a,b,e=2e-3)=>Math.abs(a[0]-b[0])<e&&Math.abs(a[1]-b[1])<e;
// ---------- Mögliche Faltungen ----------
// Griffe: Ecken und Kantenmitten. Ziele je Griff: Ecken, Kantenmitten, Mitte, dazu Kante auf Kante (Winkel halbieren).
function griffe(S){const Z=randkanten(S),G=[];for(const z of Z){let s=0;for(let i=0;i<z.length;i++){const a=z[i],b=z[(i+1)%z.length];s+=a[0]*b[1]-a[1]*b[0]}const o=Math.sign(s);
  z.forEach((b,i)=>{const a=z[(i+z.length-1)%z.length],c=z[(i+1)%z.length];if(((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]))*o>1e-5)G.push({p:b,a:'e'});const l=Math.hypot(c[0]-b[0],c[1]-b[1]);if(l>.3){let nx=-(c[1]-b[1])/l*o,ny=(c[0]-b[0])/l*o;G.push({p:[(b[0]+c[0])/2,(b[1]+c[1])/2],a:'k',n:[nx,ny]})}})}return G}
function ziele(S,G,g){const Q=[],nimm=(q,a)=>{if(Math.hypot(q[0]-g.p[0],q[1]-g.p[1])<.12)return;if(!Q.some(v=>nah(v.q,q,.012)))Q.push({q,a})};
 const E=G.filter(x=>x.a==='e').map(x=>x.p),K=G.filter(x=>x.a==='k').map(x=>x.p);
 if(g.a==='e'){for(const p of E)nimm(p,'e');for(const p of K)nimm(p,'k');const m=schwer(S);nimm(m,'m');
  const nb=E.map(v=>[v,Math.hypot(v[0]-g.p[0],v[1]-g.p[1])]).filter(v=>v[1]>.2);
  for(const[v,l]of nb)for(const w of[...E,...K]){const x=w[0]-v[0],y=w[1]-v[1],k=Math.hypot(x,y);if(k<.1||nah(w,g.p))continue;const q=[v[0]+x/k*l,v[1]+y/k*l];nimm(q,'w')}
 }else for(const p of[...E,...K,schwer(S)]){const t=(p[0]-g.p[0])*g.n[0]+(p[1]-g.p[1])*g.n[1];if(t>.12){nimm([g.p[0]+g.n[0]*t,g.p[1]+g.n[1]*t],'p');if(t>.5)nimm([g.p[0]+g.n[0]*t/2,g.p[1]+g.n[1]*t/2],'p')}}
 return Q}
function schwer(S){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const l of S)for(const[x,y]of tisch(l)){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}return[(a+c)/2,(b+d)/2]}
const kasten=S=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const l of S)for(const[x,y]of tisch(l)){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}return[a,b,c,d]};
// ---------- Vergleich mit dem Ziel ----------
// Raster der sichtbaren Seite: 0 leer, 1 Schauseite, 2 Rückseite. farbe=false: nur die Form zählt.
const N=56,WEIT=1.06,DX=.113,DY=.171; // leicht versetzt, damit keine Kante genau auf Messpunkten liegt
function raster(S,M,farbe){const P=S.map(l=>({P:tisch(l).map(p=>M?ab(M,p):p),v:vorn(l)?1:2})),R=new Uint8Array(N*N);
 for(const{P:p,v}of P){let y0=1e9,y1=-1e9;for(const q of p){y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}
  for(let j=Math.max(0,Math.ceil((y0/WEIT+1)*N/2-.5-DY));j<N;j++){const y=((j+.5+DY)*2/N-1)*WEIT;if(y>y1)break;let a=1e9,b=-1e9;for(let i=0;i<p.length;i++){const u=p[i],w=p[(i+1)%p.length];if((u[1]-y)*(w[1]-y)<=0&&u[1]!==w[1]){const x=u[0]+(w[0]-u[0])*(y-u[1])/(w[1]-u[1]);a=Math.min(a,x);b=Math.max(b,x)}}
   for(let i=Math.max(0,Math.ceil((a/WEIT+1)*N/2-.5-DX));i<N;i++){if(((i+.5+DX)*2/N-1)*WEIT>b)break;R[j*N+i]=farbe?v:1}}}return R}
const anders=(A,B)=>{let n=0;for(let i=0;i<A.length;i++)if(A[i]!==B[i])n++;return n};
// Passt der Stand auf das Ziel, auch gedreht, gespiegelt oder verschoben? Liefert die Abbildung dorthin oder null
function passt(S,Z,farbe){const RZ=raster(Z,null,farbe),mz=schwer(Z),ms=schwer(S),kz=kasten(Z),grenze=Math.max(6,Math.round(N*.16));if(anders(raster(S,null,farbe),RZ)<=grenze)return EIN.slice();
 for(const sp of[1,-1])for(let k=0;k<4;k++){const w=k*Math.PI/2,c=Math.cos(w),s=Math.sin(w),L=[c*sp,s*sp,-s,c],M=[...L,mz[0]-L[0]*ms[0]-L[2]*ms[1],mz[1]-L[1]*ms[0]-L[3]*ms[1]];if(sp<0&&farbe===2)continue;
  if(anders(raster(S,M,farbe),RZ)<=grenze)return M}return null}
const api={EPS,EIN,ab,mal,inv,vorn,spiegel,seite,mitte,durch,flaeche,teile,start,dreh,falte,wende,bewege,tisch,ueber,hoehen,drin,randkanten,griffe,ziele,schwer,kasten,raster,anders,passt,nah,N,WEIT};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Kern=api;
})(typeof window!=='undefined'?window:globalThis);
