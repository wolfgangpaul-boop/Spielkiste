// Minigolf: von Hand entworfene Bahnen. Jede Bahn hat eine eigene Idee und ein Ding, das man wiedererkennt.
// Läuft auch in Node (Rechenspieler). Vorwärts ist -z, 1 Einheit = etwa 1 m, Abschlag bei 0/0, Banden stehen am Rand der Formen.
(function(root){
'use strict';
const K=root.GolfKern||require('./golf-kern.js'),{Feld,form,sst,cl,mix,SA,BR,MW,HAND}=K,PI=Math.PI,HO=-PI/2;
// ---------- Formen ----------
const kr=(x,z,r)=>({f:'kreis',x,z,r}),ka=(x,z,a,l,b,e)=>({f:'kasten',x,z,a,l,b,e:e||0}),st=(ax,az,bx,bz,r)=>({f:'stab',ax,az,bx,bz,r}),
 re=(x0,z0,x1,z1,e)=>ka((x0+x1)/2,(z0+z1)/2,0,(x1-x0)/2,(z1-z0)/2,e),kette=(P,r)=>P.slice(1).map((p,i)=>st(P[i][0],P[i][1],p[0],p[1],r));
const huegel=(x,z,r,h)=>(X,Z)=>{const d=Math.hypot(X-x,Z-z)/r;return d<1?h*(1-d*d)*(1-d*d):0},stufe=(z0,h)=>(X,Z)=>h*cl((Z-z0)/.1+.5,0,1);
// ---------- Schienen: Stift, der eine Linie durch die Luft zieht ----------
class Stift{constructor(x,y,z,a){this.x=x;this.y=y;this.z=z;this.a=a==null?HO:a;this.R=[[x,y,z,0,1,0]]}
 _(x,y,z,nx,ny,nz){this.R.push([x,y,z,nx||0,ny==null?1:ny,nz||0])}
 g(l,dy){const c=Math.cos(this.a),s=Math.sin(this.a),n=Math.ceil(l/.05),y=this.y;for(let i=1;i<=n;i++){const u=i/n;this._(this.x+c*l*u,y+(dy||0)*sst(0,1,u),this.z+s*l*u)}this.x+=c*l;this.z+=s*l;this.y+=dy||0;return this}
 // Kurve: w > 0 nach rechts; legt sich nach innen
 k(w,r,dy){const v=Math.sign(w),cx=this.x-Math.sin(this.a)*r*v,cz=this.z+Math.cos(this.a)*r*v,a0=Math.atan2(this.z-cz,this.x-cx),n=Math.ceil(Math.abs(w)*r/.05),y=this.y;for(let i=1;i<=n;i++){const u=i/n,b=a0+w*u,q=.55*Math.min(1,u*5,(1-u)*5);this._(cx+Math.cos(b)*r,y+(dy||0)*sst(0,1,u),cz+Math.sin(b)*r,-Math.cos(b)*q,1,-Math.sin(b)*q)}this.x=cx+Math.cos(a0+w)*r;this.z=cz+Math.sin(a0+w)*r;this.y+=dy||0;this.a+=w;return this}
 loop(r,seit){const c=Math.cos(this.a),s=Math.sin(this.a),n=Math.ceil(2*PI*r/.05);for(let i=1;i<=n;i++){const t=i/n*2*PI,v=r*Math.sin(t),q=seit*sst(0,1,i/n);this._(this.x+c*v-s*q,this.y+r*(1-Math.cos(t)),this.z+s*v+c*q,-c*Math.sin(t),Math.cos(t),-s*Math.sin(t))}this.x-=s*seit;this.z+=c*seit;return this}
 // weiche Linie durch Punkte
 durch(P){const Q=[[this.x-Math.cos(this.a),this.y,this.z-Math.sin(this.a)],[this.x,this.y,this.z],...P];const e=Q[Q.length-1],f=Q[Q.length-2];Q.push([2*e[0]-f[0],e[1],2*e[2]-f[2]]);for(let i=1;i<Q.length-2;i++){const[a,b,c,d]=[Q[i-1],Q[i],Q[i+1],Q[i+2]],n=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1],c[2]-b[2])/.05);for(let j=1;j<=n;j++){const t=j/n,h=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t);this._(h(0),h(1),h(2))}}[this.x,this.y,this.z]=e;this.a=Math.atan2(e[2]-f[2],e[0]-f[0]);return this}
 // gleichmäßig abgetastet, damit der Kern nur zählen muss
 fertig(o){const R=this.R,P=[],N=[];let i=0,rest=0,l=0;P.push(R[0].slice(0,3));N.push(R[0].slice(3));let c=R[0];for(i=1;i<R.length;){const q=R[i],d=Math.hypot(q[0]-c[0],q[1]-c[1],q[2]-c[2]);if(l+d<SA){l+=d;c=q;i++;continue}const u=(SA-l)/d,p=c.map((v,k)=>mix(v,q[k],u));P.push(p.slice(0,3));const m=Math.hypot(p[3],p[4],p[5])||1;N.push([p[3]/m,p[4]/m,p[5]/m]);c=p;l=0}
  const e=P.length-1;return{t:'schiene',x:P[0][0],z:P[0][2],P,N,len:e*SA,a:Math.atan2(P[1][2]-P[0][2],P[1][0]-P[0][0]),za:Math.atan2(P[e][2]-P[e-1][2],P[e][0]-P[e-1][0]),zx:P[e][0]+Math.cos(this.a)*.15,zz:P[e][2]+Math.sin(this.a)*.15,...o}}}
const stift=(x,y,z,a)=>new Stift(x,y+BR,z,a);
// ---------- Bahn zusammensetzen ----------
function bahn(o){const c=.1,F=o.form,weg=o.weg||[];let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;const punkt=(x,z,r)=>{x0=Math.min(x0,x-r);x1=Math.max(x1,x+r);z0=Math.min(z0,z-r);z1=Math.max(z1,z+r)};
 for(const f of F)if(f.f==='stab'){punkt(f.ax,f.az,f.r);punkt(f.bx,f.bz,f.r)}else if(f.f==='kreis')punkt(f.x,f.z,f.r);else{const w=Math.abs(Math.cos(f.a))*f.l+Math.abs(Math.sin(f.a))*f.b,h=Math.abs(Math.sin(f.a))*f.l+Math.abs(Math.cos(f.a))*f.b;punkt(f.x-w,f.z-h,0);punkt(f.x+w,f.z+h,0)}
 for(const h of o.hin||[])if(h.t==='schiene')for(const p of h.P)punkt(p[0],p[2],.3);
 x0-=.8;z0-=.8;x1+=.8;z1+=.8;const w=o.w||0,aussen=(x,z)=>{let d=-99;for(const f of F)d=Math.max(d,form(f,x,z));return d};
 const L={art:'mini',hand:1,ok:true,seed:4000+(o.nr||1),w,q:.3,welt:MW[w],name:o.name,S:[],inseln:weg,belag:[],hin:o.hin||[],loch:{x:o.loch[0],z:o.loch[1]},taler:[],x0,z0,x1,z1,plan:[],start:{x:0,z:0},g:9.8*(MW[w].g||1),aussen,sachen:o.sachen||[],strom:o.strom||null,par:o.par||2,blick:o.blick||null,leer:o.leer||null,alle:o.alle||'',fest:o.fest||0,tief:o.tief||0,farbe:o.farbe||null};
 L.D=new Feld(x0,z0,x1,z1,c).fuelle((x,z)=>{let d=aussen(x,z);for(const i of weg)d=Math.min(d,-form(i,x,z));return d});
 const H=o.H?Array.isArray(o.H)?o.H:[o.H]:[];L.H=new Feld(x0,z0,x1,z1,c).fuelle((x,z)=>{let h=0;for(const f of H)h+=f(x,z);return Math.max(0,h)});
 const bel=(b)=>new Feld(x0,z0,x1,z1,c).fuelle((x,z)=>{let d=-9;for(const f of b.f)d=Math.max(d,form(f,x,z));for(const f of b.ohne||[])d=Math.min(d,-form(f,x,z));return d});
 L.sand=o.sand?bel(o.sand):null;L.eis=o.eis?bel(o.eis):null;L.nass=o.nass?bel(o.nass):null;if(o.nass){L.belag=o.nass.f.map(f=>({t:'wasser',...f,sprung:1}));if(o.nass.steg)for(const s of o.nass.steg)L.belag.push({t:'wasser',f:'kasten',...s})}
 // Tor mit Glocke: Der Weg führt erst zur Glocke, dann zum Loch
 K.ferne(L);const gl=L.hin.find(h=>h.t==='glocke');if(gl){L.FL=L.F;K.ferne(L,{x:gl.x+(gl.vx||0),z:gl.z+(gl.vz||0)});L.FG=L.F}
 L.trag=L.hin.some(h=>h.t==='faehre'||h.t==='klappe');L.sog=o.sog||null;L.wiege=o.wiege||0;if(o.strand)L.land=(x,z)=>{let d=99;for(const f of o.strand)d=Math.min(d,-form(f,x,z));return d};L.weite=L.F.w(0,0);L.taler=(o.taler||[]).map(t=>t.length>2?{x:t[0],z:t[1],y:t[2]}:{x:t[0],z:t[1]});return L}
// Haus mit Durchgang: zwei Klötze, das Modell steht darüber
const haus=(x,z,b,w,l)=>[-1,1].map(y=>({...ka(x+y*(w+(b+.5-w)/2),z,HO,l||.62,(b+.5-w)/2,.04),haus:1}));

// ==================== Blumengarten ====================
const G=[
{name:'Rosenbogen',par:2,form:[st(0,.3,0,-8.5,1.25),kr(0,-9.7,1.8)],H:[(x,z)=>.3*Math.exp(-((z+3)**2)*1.5)+.3*Math.exp(-((z+6)**2)*1.5)],loch:[.3,-10.1],taler:[[0,-3],[0,-6],[0,-8]],
 sachen:[{m:'rosenbogen',x:0,z:-4.5,b:1.8},{m:'zwerg',x:2.9,z:-8,s:1.5,a:.5}]},
{name:'Gießkanne',farbe:[0x4aa3c4,0x4299ba,0xfffaf0,0x3a80b8],par:2,form:[re(-1.3,-4.7,1.3,1.1,.5),st(0,-8.4,0,-11.5,1.35),kr(-.2,-12.6,2.1)],H:[(x,z)=>z>-6?1.7:.22*sst(.6,2.4,Math.hypot(x+.6,z+12.9))*sst(-9.6,-11,z)],loch:[-.6,-12.9],taler:[[0,-2.6],[0,-10],[-1.2,-11.8]],
 hin:()=>[stift(0,1.7,-4.1).g(1.5,-.12).g(2.4,-1.05).fertig({stil:'rinne',f:0x4f9fd8,ab:2.35})],sachen:[{m:'giesskanne',x:0,z:-6.15,y:1.6}]},
{name:'Looping',farbe:[0x86bf4a,0x7cb542,0xfffaf0,0x3f8f48],par:2,form:[re(-1.15,-3.7,1.15,1.1,.4),re(-.25,-9.2,2.05,-5.3,.4),st(.9,-8.4,-1.4,-11,1.15),kr(-1.9,-11.6,1.8)],loch:[-2.2,-12],taler:[[0,-2],[.45,-4.6,2.15],[.9,-7.6]],
 hin:()=>[stift(0,0,-3.1).g(1.45).loop(1.15,.9).g(1.35).fertig({stil:'schlauch',f:0xffc93c})],sachen:[{m:'haspel',x:-2.6,z:-4.6,a:.4}]},
{name:'Froschteich',farbe:[0x5fae50,0x55a347,0xc98d52,0xa56a38],par:2,form:[re(-3.1,-12,3.1,1.3,1.5)],nass:{f:[re(-9,-8.9,9,-2.7)],ohne:[kr(.9,-3.3,.9),kr(1.6,-4.7,.85),kr(.7,-5.9,.85),kr(-.3,-7,.85),kr(.3,-8.3,.9)]},loch:[.4,-10.9],taler:[[1.6,-4.7],[-.3,-7],[-1.6,-6,2.1]],blick:[0,-1],
 hin:()=>[{t:'kanone',m:'frosch',x:-1.8,z:-1.45,r:.46,a:HO,zx:-1.3,zz:-10,za:-.5,bogen:2.4}],sachen:[...[[.9,-3.3,.9],[1.6,-4.7,.85],[.7,-5.9,.85],[-.3,-7,.85],[.3,-8.3,.9]].map(p=>({m:'seerose',x:p[0],z:p[1],r:p[2],frei:1})),{m:'schilf',x:4.35,z:-6},{m:'schilf',x:-4.4,z:-4.5}]},
{name:'Alle neune',farbe:[0x46a878,0x3e9d6e,0xfff0dc,0xd9764a],par:2,form:[re(-1.35,-9.3,1.35,1.1,.4),kr(0,-10.3,2.2)],H:[(x,z)=>.25*sst(-6.2,-7.4,z)*sst(-8.9,-8.3,z)*0],loch:[0,-11.1],taler:[[0,-3.5],[-.9,-9.9],[.9,-9.9]],
 hin:()=>[[0,-6.8],[-.36,-7.4],[.36,-7.4],[-.72,-8],[0,-8],[.72,-8],[-.36,-8.6],[.36,-8.6],[0,-9.2]].map(p=>({t:'kegel',x:p[0],z:p[1],r:.2})),sachen:[{m:'schubkarre',x:2.9,z:-7,a:-.6}]},
(()=>{const cx=-4.1,cz=-3.2,n=1.4,r=t=>.95+2.3*t,P=[];for(let i=0;i<=50;i++){const t=n*(1-i/50),w=-(n-t)*2*PI;P.push([cx+Math.cos(w)*r(t)-(r(n)-4.1),cz+Math.sin(w)*r(t),t])}const cX=cx-(r(n)-4.1);
 return{name:'Schneckenhaus',farbe:[0xe6ac68,0xdea05a,0xfff3dd,0xb8653a],par:3,form:[st(0,.2,0,cz,.9),...kette(P,.9),kr(cX,cz,1.3)],H:[(x,z)=>{let bd=1e9,t=n;const mitte=sst(.85,1.9,Math.hypot(x-cX,z-cz));for(let i=1;i<P.length;i++){const d=K.stab(x,z,{ax:P[i-1][0],az:P[i-1][1],bx:P[i][0],bz:P[i][1]});if(d<bd-.001){bd=d;t=mix(P[i-1][2],P[i][2],K.stab.t)}}return z>cz&&x>-1?1:t/n*mitte}],loch:[cX,cz],taler:[[P[12][0],P[12][1]],[P[22][0],P[22][1]],[P[34][0],P[34][1]]],sachen:[{m:'schneckenkopf',x:cX-5.5,z:cz+1.6}]}})(),
{name:'Blütentrichter',farbe:[0xf59ab5,0xee8dab,0xfffaf0,0xffc93c],par:2,form:[re(-1.1,-5,1.1,1.1,.4),kr(.9,-6.9,2.8),re(-.2,-12.6,2,-10.4,.4),kr(.5,-13,1.9)],H:[(x,z)=>{const d=Math.hypot(x-.9,z+6.9);if(z<-10)return 0;return d<2.85?1.3*sst(.3,2.7,d):1.3*sst(-1.4,-4.2,z)}],loch:[.1,-13.5],taler:[[2.7,-7.2],[-.4,-8.4],[.9,-11.6]],
 hin:()=>[{t:'rohr',m:'kelchmitte',x:.9,z:-6.9,r:.45,a:HO,zx:.9,zz:-10.9,za:HO}],sachen:[{m:'kelch',x:.9,z:-6.9,a:0,r:3.05,y:1.3,frei:1},{m:'bienenkorb',x:-2.6,z:-10.6,s:1}]},
{name:'Windmühle',par:2,form:[re(-1.2,-9.4,1.2,1.1,.4),...kette([[.8,-2],[3.5,-3.8],[3.5,-7.4],[.8,-9.2]],.95),kr(0,-10.4,1.85)],weg:haus(0,-5.4,1.2,.5),H:[(x,z)=>x>2?.5*Math.exp(-((z+5.6)**2)*1.1):0],loch:[-.3,-10.9],taler:[[0,-3.4],[3.5,-5.6],[0,-8]],
 hin:()=>[{t:'muehle',x:0,z:-5.4,a:HO,b:.5,w:.8,p:0,vorn:.8,hb:1.2}]},
{name:'Gartenschlauch',farbe:[0x4f93d2,0x4788c6,0xfffaf0,0xffc93c],par:2,form:[re(-2.4,-4.5,2.4,1.1,.6),re(-2.7,-14,2.7,-8.7,1)],H:[(x,z)=>z>-6?1.2:0],loch:[1.6,-12.8],sand:{f:[kr(-1.7,-11,.95)]},blick:[0,-1],taler:[[0,-2.5],[1.7,-11],[-.2,-12.8]],
 hin:()=>[stift(-1.5,1.2,-4).g(.4).durch([[-.8,1.9,-6],[1.2,1.5,-7.3],[1.7,.5,-8.6],[1.7,.05+BR,-9.4]]).fertig({stil:'schlauch',zu:1,f:0xffc93c,stuetze:1}),stift(0,1.2,-4).g(.4).durch([[-.6,1.1,-5.6],[-1.9,.7,-7.2],[-1.7,.3,-8.6],[-1.7,.05+BR,-9.4]]).fertig({stil:'schlauch',zu:1,f:0xe2483d,irr:1}),stift(1.5,1.2,-4).g(.4).durch([[1.4,.95,-5.5],[.4,.7,-7],[0,.3,-8.5],[0,.05+BR,-9.4]]).fertig({stil:'schlauch',zu:1,f:0x3f8fd6,irr:1}),{t:'pilz',x:0,z:-11,r:.36}],sachen:[{m:'haspel',x:-4,z:-7,a:.3}]},
{name:'Maulwurfwiese',farbe:[0x84bd4c,0x7ab244,0xd9a263,0xb87a45],par:2,form:[re(-2.8,-11.4,2.8,1.2,1.4)],H:[huegel(-1.3,-2.6,.9,.42),huegel(1.5,-3.6,1,.45),huegel(-.2,-5.6,.9,.42),huegel(-1.9,-7.4,1,.45),huegel(1.8,-7.1,.9,.42),huegel(.2,-9.1,.8,.36)],loch:[.9,-10.2],taler:[[0,-3.6],[1,-5.6],[-.8,-8.3]],
 hin:()=>[{t:'maulwurf',x:.15,z:-2.6,r:.3,w:1.1,p:0},{t:'maulwurf',x:-1.4,z:-4.7,r:.3,w:1.3,p:2},{t:'maulwurf',x:1.05,z:-5.4,r:.3,w:1.2,p:4},{t:'maulwurf',x:-.4,z:-7.4,r:.3,w:1.4,p:1},{t:'maulwurf',x:1.2,z:-8.8,r:.3,w:1.25,p:3}]},
{name:'Blumentreppe',farbe:[0xa08ad6,0x967fcd,0xfffaf0,0x7a5cc0],par:3,form:[re(-2,-12.8,2,1.1,.5)],H:[stufe(-3,.75),stufe(-6,.75),stufe(-9,.75)],weg:[{...re(-2.1,-2.75,.5,-2.25),beet:1},{...re(-.5,-5.75,2.1,-5.25),beet:1},{...re(-1,-8.75,1,-8.25),beet:1}],loch:[0,-11.7],taler:[[1.25,-4],[-1.25,-7],[1.5,-10]],sachen:[]},
(()=>{const P=[[-.9,-2.4],[-2.9,-4.3],[-3.1,-7.2],[-1.6,-9.2],[-.5,-10]];return{name:'Am Bach',farbe:[0x47ab8c,0x3fa082,0xd2ccc0,0xaaa294],par:2,form:[re(-1.7,-2.6,1.7,1.1,.6),...kette(P,.95),...kette([[.9,-2.4],[2.5,-4.2],[2.5,-7.4],[1.1,-9.6]],.95),kr(.3,-11,2.1)],strom:[{P,b:.78,v:2.7}],weg:[{...kr(2.1,-5,.3),stein:1},{...kr(2.95,-6.3,.3),stein:1}],loch:[-.9,-12.2],taler:[[-2.9,-5],[-2.6,-8],[2.5,-7.4]]}})(),
{name:'Ameisenhügel',farbe:[0xc99560,0xc08a54,0xf0dcb8,0x8a5630],par:2,form:[re(-1.1,-6,1.1,1.1,.4),kr(0,-8.4,3.4)],H:[(x,z)=>{const d=Math.hypot(x,z+8.4);return .92*(1-sst(1.05,3,d))-.2*(1-sst(.2,1.1,d))}],loch:[0,-8.4],taler:[[0,-3],[-1.5,-8.4],[1.5,-8.4]],hin:()=>[{t:'ameisen',x:0,z:-8.4,r:2.7,w:.36,p:0,A:[0,.21,.42,2.35,2.56,2.77,4.6],heim:[[0,-4.4]]}]},
{name:'Die Glocke',farbe:[0x3fae62,0x379e57,0xfffaf0,0xffc93c],par:3,form:[re(-2.3,-7,2.3,1.1,.6),re(.1,-11,2.1,-6,.3),kr(.7,-11.8,1.75)],weg:[{...re(-1.5,-4,.1,-3.4,.1),beet:1}],loch:[.4,-12.3],taler:[[1.2,-3.6],[-1.9,-4.2],[1.1,-9.4]],fest:1,blick:[0,-1],hin:()=>[{t:'glocke',x:-1.2,z:-6.1,r:.36,vz:.6,a:HO},{t:'pforte',x:1.1,z:-7,a:HO,b:1.05}]},
{name:'Gewächshaus',farbe:[0x72c4a4,0x68b999,0xffffff,0x58a88c],par:3,form:[re(-1.1,-4,1.1,1.1,.4),re(-2.9,-9,2.9,-3.4,.3),re(1,-11,2.8,-8.6,.2),kr(1.3,-12,1.85)],weg:[{...re(-2.3,-7.9,-1.1,-6.9,.1),beet:1},{...re(1.2,-5,2.3,-4.2,.1),beet:1}],loch:[.7,-12.5],taler:[[-1.8,-5.2],[1.9,-7.2],[1.9,-10]],hin:()=>[{t:'dreh',m:'sprenger',x:0,z:-6.2,r:.09,l:1.05,n:2,w:.8,p:.4}],sachen:[{m:'gewaechshaus',x:0,z:-6.2,l:3.2,b:3.3,frei:1}]},
{name:'Die Raupe',farbe:[0x9ac65a,0x8fbb50,0xfff3d6,0x4f9a4a],par:3,form:[...kette([[0,.1],[0,-3.2],[2.7,-5],[2.7,-7.6],[.2,-9.4],[0,-11]],1.1),kr(0,-12.2,2)],loch:[-.5,-12.8],taler:[[.85,-2.2],[1.85,-6.3],[0,-10.6]],
 hin:()=>[[0,-2.2,HO,0],[2.7,-6.3,HO,1],[0,-10.3,HO,2]].map(([x,z,a,i])=>({t:'tor',m:'raupe',x,z,a,b:.7,w:1.15,p:-i*1.3,teil:i}))},
(()=>{const s=()=>stift(0,0,-2.9).g(1.1).g(2.2,1.7).k(-PI/2,1.2).g(.5).k(PI/2,1.2,-.25).g(1.6,-.7).g(.4).loop(1,.85).g(.7).g(1.1,-.5).g(.4),e=s(),lx=e.x,lz=e.z-2.3;return{name:'Achterbahn',farbe:[0x6a7fd8,0x6074cc,0xfffaf0,0xe2483d],par:2,form:[re(-1.15,-3.5,1.15,1.1,.4),...kette([[.8,-1.6],[3.1,-3.4],[3.1,-9.6],[lx+1.2,lz+.4]],.95),re(lx-1.15,lz,lx+1.15,e.z+1.55,.4),kr(lx,lz,2)],H:(x,z)=>.25*sst(-5.5,-8,z)*sst(.2,1.7,Math.hypot(x-lx,z-lz)),loch:[lx,lz],taler:[[-1.4,-7.4,2.15],[lx,e.z-.9],[3.1,-9]],
 hin:()=>[s().fertig({stil:'bahn',stuetze:1,brems:2.5}),{t:'pilz',x:2.7,z:-5.4,r:.3},{t:'pilz',x:3.5,z:-7,r:.3}],blick:[0,-1]}})(),
{name:'Der schlafende Riese',farbe:[0x4fae5a,0x47a452,0xfffaf0,0x3f76c4],par:3,form:[re(-1.25,-7.6,1.25,1.1,.4),kr(0,-9,1.9)],H:(x,z)=>.9*sst(-4.7,-7.1,z)-.28*(1-sst(.2,1.7,Math.hypot(x,z+9))),loch:[0,-9],taler:[[0,-3.2],[0,-5.9],[1.1,-9.5]],blick:[0,-1],tief:1,
 sog:[{f:re(-1.3,-7.3,1.3,-3),a:PI/2,k:3.2,w:1.25,p:0}],hin:()=>[{t:'pilz',x:-.6,z:-2.5,r:.3},{t:'pilz',x:.6,z:-3.9,r:.3}],sachen:[{m:'riese',x:0,z:-9,a:0,wind:1,fest:1}]}
];
// Eine Liste von Entwürfen wird zu einem Ort: w = Nummer in MW
const ort=(w,G)=>G.forEach((g,i)=>{const n=w*K.JE+i;K.NAME[n]=g.name;HAND[n]=()=>bahn({...g,nr:n+1,w,hin:g.hin?g.hin():[]})});
// Wasser quer über die Bahn von z0 bis z1 mit Stegen [x, halbe Breite]
const wasser=(z0,z1,stege,x0,x1)=>({f:[re(x0==null?-9:x0,z1,x1==null?9:x1,z0)],ohne:(stege||[]).map(([x,r])=>re(x-r,z1-.3,x+r,z0+.3)),steg:(stege||[]).map(([x,r])=>({x,z:(z0+z1)/2,a:HO,l:(z0-z1)/2+.12,b:1,steg:{r,v:0}}))});
ort(0,G);
root.GolfBahnen={bahn,ort,wasser,Stift,stift,kr,ka,st,re,kette,haus,huegel,stufe,HO,PI,sst,cl,mix,BR,K};
})(typeof window!=='undefined'?window:globalThis);
