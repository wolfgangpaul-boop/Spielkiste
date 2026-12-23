// Golfglück: Regeln, Bahnen und Physik. Läuft auch in Node, damit der Rechenspieler dieselben Bahnen spielt.
// Alles beruht auf Abstandsfeldern: D(x,z) sagt, wie weit es bis zur Bande ist (innen positiv), H(x,z) ist die Höhe des Bodens.
// Vorwärts ist -z. Minigolf: 1 Einheit = etwa 1 m. Golf: 1 Einheit = 2 m.
(function(root){
'use strict';
const PI=Math.PI,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,v)=>{const t=cl((v-a)/(b-a),0,1);return t*t*(3-2*t)};
function wuerfel(s){let a=(s*2654435761)>>>0||1;const f=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};f();
 f.z=(a,b)=>a+(b-a)*f();f.i=(a,b)=>a+Math.floor((b-a+1)*f());f.w=l=>l[Math.floor(f()*l.length)];f.pm=()=>f()<.5?-1:1;return f}
// weiches Rauschen
function rauschen(seed){const R=wuerfel(seed),T=new Float32Array(4096);for(let i=0;i<4096;i++)T[i]=R()*2-1;const g=(i,j)=>T[((i&63)+(j&63)*64)];
 return(x,z)=>{const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return mix(mix(g(i,j),g(i+1,j),a),mix(g(i,j+1),g(i+1,j+1),a),b)}}

// ---------- Raster ----------
class Feld{constructor(x0,z0,x1,z1,c){this.x0=x0;this.z0=z0;this.c=c;this.nx=Math.ceil((x1-x0)/c)+1;this.nz=Math.ceil((z1-z0)/c)+1;this.a=new Float32Array(this.nx*this.nz)}
 fuelle(f){for(let j=0,k=0;j<this.nz;j++)for(let i=0;i<this.nx;i++,k++)this.a[k]=f(this.x0+i*this.c,this.z0+j*this.c,k);return this}
 w(x,z){let u=(x-this.x0)/this.c,v=(z-this.z0)/this.c;u=u<0?0:u>this.nx-1.001?this.nx-1.001:u;v=v<0?0:v>this.nz-1.001?this.nz-1.001:v;const i=u|0,j=v|0,p=u-i,q=v-j,k=i+j*this.nx,a=this.a;return(a[k]*(1-p)+a[k+1]*p)*(1-q)+(a[k+this.nx]*(1-p)+a[k+this.nx+1]*p)*q}
 grad(x,z,o){const e=this.c*.75;o[0]=(this.w(x+e,z)-this.w(x-e,z))/(2*e);o[1]=(this.w(x,z+e)-this.w(x,z-e))/(2*e);return o}}
// Abstände zu Formen (innen positiv)
const stab=(x,z,s)=>{const dx=s.bx-s.ax,dz=s.bz-s.az,l=dx*dx+dz*dz,t=l?cl(((x-s.ax)*dx+(z-s.az)*dz)/l,0,1):0,ex=x-s.ax-dx*t,ez=z-s.az-dz*t;stab.t=t;return Math.sqrt(ex*ex+ez*ez)};
const FORM={kreis:(o,x,z)=>o.r-Math.hypot(x-o.x,z-o.z),
 // gedrehter Kasten: a = Richtung der Längsachse, l/b halbe Maße, e = Eckenradius
 kasten:(o,x,z)=>{const c=Math.cos(o.a),s=Math.sin(o.a),dx=x-o.x,dz=z-o.z,u=Math.abs(dx*c+dz*s)-o.l+(o.e||0),v=Math.abs(-dx*s+dz*c)-o.b+(o.e||0);return(o.e||0)-Math.hypot(Math.max(u,0),Math.max(v,0))-Math.min(Math.max(u,v),0)},
 oval:(o,x,z)=>{const c=Math.cos(o.a),s=Math.sin(o.a),dx=x-o.x,dz=z-o.z,u=(dx*c+dz*s)/o.l,v=(-dx*s+dz*c)/o.b,q=Math.hypot(u,v);return(1-q)*Math.min(o.l,o.b)},
 stab:(o,x,z)=>o.r-stab(x,z,o)};
const form=(o,x,z)=>FORM[o.f](o,x,z);

// =====================================================================================================
// Minigolf
// =====================================================================================================
const BR=.13,LR=.25; // Ball und Loch
const MW=[ // die Plätze: was es dort gibt, w = Gewicht
 {id:'garten',name:'Blumengarten',el:{huegel:3,insel:3,engstelle:2,pilze:3,muehle:3,slalom:2,rohr:2,schieber:1}},
 {id:'pirat',name:'Piratenbucht',el:{bruecke:4,sprung:2,pendel:3,schieber:3,insel:2,kanone:3,sand:2,huegel:1}},
 {id:'burg',name:'Ritterburg',el:{tor:3,rampe:3,dreh:3,slalom:3,pendel:2,engstelle:2,bruecke:2,rohr:1,insel:1}},
 {id:'pharao',name:'Pharaonental',el:{sand:4,rampe:3,insel:2,rohr:3,schieber:2,huegel:2,tor:2,teller:2,sprung:1}},
 {id:'winter',name:'Winterdorf',el:{eis:4,pilze:3,huegel:3,schieber:2,dreh:2,muehle:2,bruecke:2,slalom:1}},
 {id:'zucker',name:'Zuckerland',el:{boost:3,teller:3,dreh:3,pilze:3,sprung:3,rohr:2,kanone:2,insel:1}},
 {id:'mond',name:'Mondstation',el:{kanone:3,boost:3,teller:2,tor:2,dreh:2,rohr:3,sprung:3,pendel:1,insel:2},g:.62}
];
const JE=18,MMAIN=MW.length*JE,FREI=1e7,istFrei=n=>n>=FREI;
const TON={insel:1,engstelle:1,huegel:1,rampe:1,sand:1,eis:1,bruecke:1,pilze:1,boost:1,slalom:1,muehle:2,tor:2,schieber:2,pendel:2,dreh:2,teller:2,rohr:2,kanone:2,sprung:2};
function mini(o){ // o={seed,w:Weltnummer,q:Schwierigkeit 0..1,neu:Element, das vorkommen soll}
 const R=wuerfel(o.seed),W=MW[o.w],q=o.q,S=[],weg=[],inseln=[],belag=[],hin=[],stufen=[],huegel=[],rohre=[],taler=[];
 let x=0,z=0,a=-PI/2,s=0,hw=R.z(1.25,1.5); // a: Laufrichtung, -90° ist nach oben im Bild
 const teil=(l,b,off)=>{const g={ax:x,az:z,bx:x+Math.cos(a)*l,bz:z+Math.sin(a)*l,a,l,s0:s,b,off};S.push(g);x=g.bx;z=g.bz;s+=l;return g};
 const ort=(g,u,v)=>[g.ax+Math.cos(g.a)*u-Math.sin(g.a)*v,g.az+Math.sin(g.a)*u+Math.cos(g.a)*v];
 const el=Object.keys(W.el),nimm=l=>{let g=0;for(const e of l)g+=W.el[e];let r=R()*g;for(const e of l)if((r-=W.el[e])<=0)return e;return l[0]};
 const anz=Math.max(1,Math.round(1+q*2.4+R.z(-.45,.55))),plan=[];let vorrat=el.filter(e=>q>.12||TON[e]<2);
 if(o.neu)plan.push(o.neu);while(plan.length<anz){const e=nimm(vorrat);plan.push(e);vorrat=vorrat.filter(x=>x!==e);if(!vorrat.length)vorrat=el.slice()}
 for(let i=plan.length-1;i>0;i--){const j=R.i(0,i);[plan[i],plan[j]]=[plan[j],plan[i]]}
 const B=()=>cl(hw+R.z(-.12,.12)-q*.12,1.05,1.6);
 teil(R.z(1.6,2.4),B());let letzt=0,sinn=R.pm();
 const L0={};let hatRohr=0;
 for(let i=0;i<plan.length;i++){let e=plan[i];
  // Kurven: nie ganz zurück, im Wechsel
  if(i||R()<.55){const w=R()<.35+q*.1?PI/4:PI/2;sinn=letzt?-letzt:sinn;let na=a+sinn*w;const ab=Math.abs(na+PI/2);if(ab>PI*.52){sinn=-Math.sign(na+PI/2);na=a+sinn*w}a=na;letzt=sinn;if(R()<.3)teil(R.z(1.6,3),B())}
  if((e==='rohr'||e==='kanone')&&hatRohr)e=nimm(['insel','huegel','engstelle','pilze','sand','slalom','bruecke'].filter(x=>W.el[x])||el);
  const l=({kanone:3.4,rohr:4.4,sprung:7.4,bruecke:6.2,rampe:5,muehle:5.6,teller:4.8,slalom:6.4,boost:5.4,huegel:5,eis:5.6,sand:5.6})[e]||5;const L=l+R.z(0,1.6),b=e==='teller'?1.6:B(),g=teil(L,b),m=L/2,M=ort(g,m,0),v=R.pm();
  if(e==='huegel')huegel.push({x:M[0],z:M[1],a:g.a,l:R.z(.9,1.25),b:9,h:R.z(.35,.55)+q*.2});
  if(e==='rampe')stufen.push({s0:g.s0+m-1.3,s1:g.s0+m+1.3,h:R()<.6?R.z(.55,.9):-R.z(.6,1)});
  if(e==='insel'){const k=R.i(0,2);if(k===0)inseln.push({f:'kreis',x:M[0],z:M[1],r:R.z(.42,.6),deko:1});else if(k===1)inseln.push({f:'kasten',x:M[0],z:M[1],a:g.a+PI/4,l:.52,b:.52,e:.1,deko:1});else for(const y of[-1,1]){const p=ort(g,m+y*.9,y*b*.42);inseln.push({f:'kreis',x:p[0],z:p[1],r:.36,deko:1})}}
  if(e==='engstelle')for(const y of[-1,1]){const p=ort(g,m,y*(b-.05)),w=cl(.62-q*.16,.42,.62);inseln.push({f:'kasten',x:p[0],z:p[1],a:g.a,l:.5,b:b-.05-w,e:.2,deko:1})}
  if(e==='slalom')for(const y of[-1,1]){const p=ort(g,m+y*1.25,y*v*b*.62);inseln.push({f:'kasten',x:p[0],z:p[1],a:g.a+PI/2,l:b*.68,b:.17,e:.12,deko:0})}
  if(e==='sand'){const p=ort(g,m,v*b*.35);belag.push({t:'sand',f:'oval',x:p[0],z:p[1],a:g.a,l:R.z(1.3,1.7),b:b*.82})}
  if(e==='eis')belag.push({t:'eis',f:'kasten',x:M[0],z:M[1],a:g.a,l:1.7,b:b+.3,e:.3});
  if(e==='bruecke'){const br=cl(.62-q*.14,.46,.62);belag.push({t:'wasser',f:'kasten',x:M[0],z:M[1],a:g.a,l:1.55,b:b+1,e:.05,steg:{r:br,a:g.a,v:v*b*R.z(0,.35)}})}
  if(e==='sprung'){const p=ort(g,m+.5,0);belag.push({t:'wasser',f:'kasten',x:p[0],z:p[1],a:g.a,l:.75,b:b+1,e:.05});L0.sprung=1;stufen.push({s0:g.s0+m-2.3,s1:g.s0+m-.3,h:.62,steil:1},{s0:g.s0+m-.26,s1:g.s0+m-.02,h:-.62,steil:1});hin.push({t:'schanze',x:ort(g,m-1.3,0)[0],z:ort(g,m-1.3,0)[1],a:g.a,b})}
  if(e==='pilze'){const n=R.i(2,3);for(let k=0;k<n;k++){const p=ort(g,m+(k-(n-1)/2)*1.35,(k%2?1:-1)*v*b*R.z(.25,.5));hin.push({t:'pilz',x:p[0],z:p[1],r:.3})}}
  if(e==='boost'){const p=ort(g,m,0);hin.push({t:'boost',x:p[0],z:p[1],a:g.a,l:.95,b:b*.62,v:7.5})}
  if(e==='teller')hin.push({t:'teller',x:M[0],z:M[1],r:1.22,w:v*R.z(1,1.6)});
  if(e==='muehle'){const w=.5;for(const y of[-1,1]){const p=ort(g,m,y*(w+(b+.5-w)/2));inseln.push({f:'kasten',x:p[0],z:p[1],a:g.a,l:.62,b:(b+.5-w)/2,e:.04,haus:1})}hin.push({t:'muehle',x:M[0],z:M[1],a:g.a,b:w,w:R.z(.75,1)+q*.35,p:R()*6,vorn:.8,hb:b})}
  if(e==='tor'){const w=.62;for(const y of[-1,1]){const p=ort(g,m,y*(w+(b+.5-w)/2));inseln.push({f:'kasten',x:p[0],z:p[1],a:g.a,l:.36,b:(b+.5-w)/2,e:.04,haus:1})}hin.push({t:'tor',x:M[0],z:M[1],a:g.a,b:w,w:R.z(1.1,1.4)+q*.4,p:R()*6,hb:b})}
  if(e==='schieber')hin.push({t:'schieber',x:M[0],z:M[1],a:g.a,l:.24,b:cl(b*.36+q*.12,.4,.62),A:b*.6,w:R.z(1.1,1.5)+q*.6,p:R()*6});
  if(e==='pendel')hin.push({t:'pendel',x:M[0],z:M[1],a:g.a,r:.34,A:b*.78,w:R.z(1.5,1.9)+q*.5,p:R()*6,hb:b});
  if(e==='dreh')hin.push({t:'dreh',x:M[0],z:M[1],r:.12,l:b*.78,w:v*(R.z(1,1.4)+q*.5),p:R()*6});
  if(e==='rohr'||e==='kanone'){hatRohr=1;const p=ort(g,L-.75,0);const lu=e==='rohr'?R.z(1.6,3):R.z(3,4.6);x+=Math.cos(a)*(lu+b);z+=Math.sin(a)*(lu+b);if(R()<.5&&Math.abs(a+PI/2)<.1){a+=R.pm()*PI/4;x+=Math.cos(a)*b;z+=Math.sin(a)*b}
   if(e==='rohr'&&R()<.6)stufen.push({s0:s-.01,s1:s,h:-R.z(.5,.9),hart:1});else if(e==='kanone'&&R()<.5)stufen.push({s0:s-.01,s1:s,h:R.z(.3,.7),hart:1});
   const g2=teil(R.z(2.6,3.4),B()),z2=ort(g2,e==='rohr'?.1:.7,0);hin.push({t:e,x:p[0],z:p[1],r:.42,a:g.a,zx:z2[0],zz:z2[1],za:g2.a})}
 }
 // Schluss: rundes Feld mit dem Loch
 if(R()<.6&&Math.abs(a+PI/2)<PI*.3){a+=R.pm()*PI/4}
 teil(R.z(1.8,2.6),B());const pr=R.z(1.55,2.05),px=x+Math.cos(a)*pr*.7,pz=z+Math.sin(a)*pr*.7;const lw=R()*2*PI,lr=pr*R.z(0,.38),loch={x:px+Math.cos(lw)*lr,z:pz+Math.sin(lw)*lr};
 const rund={f:'kreis',x:px,z:pz,r:pr},schluss=R()<.18+q*.5?R.w(['mulde','kuppel','kranz','kranz']):'';
 if(schluss==='mulde')huegel.push({x:loch.x,z:loch.z,r:pr*.62,h:-.16});
 if(schluss==='kuppel')huegel.push({x:loch.x,z:loch.z,r:pr*.5,h:.2,platt:1});
 if(schluss==='kranz')for(const y of[-1,1]){const w=a+PI+y*R.z(.5,.8);inseln.push({f:'kreis',x:loch.x+Math.cos(w)*.95,z:loch.z+Math.sin(w)*.95,r:.2,deko:1})}
 // Überschneidungen? Dann taugt der Entwurf nicht
 let ok=true;for(let i=0;i<S.length&&ok;i++){for(let j=i+2;j<S.length;j++){const A=S[i],C=S[j];if(C.s0-A.s0-A.l>3.4&&segAbst(A,C)<A.b+C.b+.75){ok=false;break}}if(i<S.length-1&&s-S[i].s0-S[i].l>2.7&&stab(px,pz,S[i])<S[i].b+pr+.75)ok=false}
 let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const g of S)for(const[u,v]of[[g.ax,g.az],[g.bx,g.bz]]){x0=Math.min(x0,u-g.b);x1=Math.max(x1,u+g.b);z0=Math.min(z0,v-g.b);z1=Math.max(z1,v+g.b)}x0=Math.min(x0,px-pr)-1.2;x1=Math.max(x1,px+pr)+1.2;z0=Math.min(z0,pz-pr)-1.2;z1=Math.max(z1,pz+pr)+1.2;
 if(x1-x0>27||z1-z0>40)ok=false;
 const L={art:'mini',ok,seed:o.seed,w:o.w,q,welt:W,S,rund,inseln,belag,hin,loch,taler,x0,z0,x1,z1,plan,schluss,start:{x:0,z:-.1},g:9.8*(W.g||1),k:.2};
 if(!ok)return L;
 const naechst=(x,z)=>{let bd=1e9,bs=0;for(const g of S){const d=stab(x,z,g)-g.b;if(d<bd){bd=d;bs=g.s0+stab.t*g.l}}const d=-form(rund,x,z);if(d<bd)bs=Math.max(bs,s);return bs};
 L.D=new Feld(x0,z0,x1,z1,.2).fuelle((x,z)=>{let d=form(rund,x,z);for(const g of S)d=Math.max(d,g.b-stab(x,z,g));for(const i of inseln)d=Math.min(d,-form(i,x,z));return d});
 L.H=new Feld(x0,z0,x1,z1,.2).fuelle((x,z)=>{let h=0;const s=naechst(x,z);for(const t of stufen)h+=t.h*(t.steil?cl((s-t.s0)/(t.s1-t.s0),0,1):t.hart?(s>=t.s1-.02?1:0):sst(t.s0,t.s1,s));
  for(const b of huegel){if(b.l){const u=((x-b.x)*Math.cos(b.a)+(z-b.z)*Math.sin(b.a))/b.l;h+=b.h*Math.exp(-u*u*1.6)}else{const d=Math.hypot(x-b.x,z-b.z)/b.r;h+=b.platt?b.h*(1-sst(.45,1.25,d)):b.h*(1-sst(0,1.2,d))}}return h});
 let mn=1e9;for(let k=0;k<L.H.a.length;k++)if(L.D.a[k]>-.4)mn=Math.min(mn,L.H.a[k]);for(let k=0;k<L.H.a.length;k++)L.H.a[k]=Math.max(0,L.H.a[k]-mn);
 // Belag: 0 Filz, 1 Sand, 2 Eis, 3 Wasser. Der Abstand zum Rand bleibt für die Zeichnung erhalten
 const bel=t=>new Feld(x0,z0,x1,z1,.2).fuelle((x,z)=>{let d=-9;for(const b of belag)if(b.t===t){let e=form(b,x,z);if(b.steg){const c=Math.cos(b.a),s=Math.sin(b.a),v=-(x-b.x)*s+(z-b.z)*c-b.steg.v;e=Math.min(e,Math.abs(v)-b.steg.r)}d=Math.max(d,e)}return d});
 L.sand=belag.some(b=>b.t==='sand')?bel('sand'):null;L.eis=belag.some(b=>b.t==='eis')?bel('eis'):null;L.nass=belag.some(b=>b.t==='wasser')?bel('wasser'):null;
 ferne(L);
 L.weite=L.F.w(L.start.x,L.start.z);if(!(L.weite<500))L.ok=false;
 // Taler: entlang des Wegs, seitlich versetzt
 const tn=3;for(let i=1;i<=tn;i++){let p=voraus(L,L.start.x,L.start.z,L.weite*i/(tn+1),1);for(let k=0;k<14;k++){const x=p[0]+R.z(-.9,.9),z=p[1]+R.z(-.9,.9);if(L.D.w(x,z)>.34&&!(L.nass&&L.nass.w(x,z)>-.15)&&!hin.some(h=>Math.hypot(h.x-x,h.z-z)<(h.t==='teller'?1.4:.95)||h.zx!=null&&Math.hypot(h.zx-x,h.zz-z)<.8)&&Math.hypot(x-loch.x,z-loch.z)>.7&&!taler.some(t=>Math.hypot(t.x-x,t.z-z)<1)){taler.push({x,z});break}}}
 return L}
function segAbst(A,C){let m=1e9;for(let i=0;i<=6;i++){const t=i/6;m=Math.min(m,stab(mix(A.ax,A.bx,t),mix(A.az,A.bz,t),C),stab(mix(C.ax,C.bx,t),mix(C.az,C.bz,t),A))}return m}
// Weglänge bis zum Loch, um Banden herum und durch Rohre (für Kamera und Rechenspieler)
function ferne(L,ziel){const c=L.D.c,ke=4/c;ziel=ziel||L.loch;const F=L.F=new Feld(L.x0,L.z0,L.x1,L.z1,c),nx=F.nx,nz=F.nz,A=F.a.fill(999),frei=k=>L.D.a[k]>.12&&!(L.nass&&L.nass.a[k]>-.1);
 const k0=Math.round((ziel.x-L.x0)/c)+Math.round((ziel.z-L.z0)/c)*nx;A[k0]=0;const sprung=L.belag.filter(b=>b.t==='wasser'&&!b.steg);
 const frei2=k=>{if(L.D.a[k]<=.12)return false;if(!(L.nass&&L.nass.a[k]>-.1))return true;if(!sprung.length)return false;const x=L.x0+(k%nx)*c,z=L.z0+((k/nx)|0)*c;return sprung.some(b=>form(b,x,z)>-.2)};
 // Eimer-Warteschlange (Schrittweiten 1 und 1.4)
 const E=[];const rein=(d,k)=>{const i=Math.round(d*ke);(E[i]=E[i]||[]).push(k)};rein(0,k0);
 const T=L.hin.filter(h=>h.zx!=null&&!h.irr).map(h=>({h,l:h.t==='schiene'?1+h.len*.4:1,ziel:Math.round((h.zx-L.x0)/c)+Math.round((h.zz-L.z0)/c)*nx,von:Math.round((h.x-L.x0)/c)+Math.round((h.z-L.z0)/c)*nx,an:0}));
 for(let i=0;i<E.length;i++){const e=E[i];if(!e)continue;for(let q=0;q<e.length;q++){const k=e[q];if(Math.round(A[k]*ke)!==i)continue;
  for(const t of T)if(!t.an&&k===t.ziel){t.an=1;if(A[k]+t.l<A[t.von]){A[t.von]=A[k]+t.l;rein(A[k]+t.l,t.von)}}
  const x=k%nx,y=(k/nx)|0;for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){if(!dx&&!dy||x+dx<0||y+dy<0||x+dx>=nx||y+dy>=nz)continue;const j=k+dx+dy*nx;if(!frei2(j)||L.hand&&L.H.a[k]-L.H.a[j]>1.5*c)continue;const d=A[k]+c*(dx&&dy?1.4142:1);if(d<A[j]-1e-4){A[j]=d;rein(d,j)}}}E[i]=null}
}
// Punkt, der d Einheiten weiter auf dem Weg zum Loch liegt; durch=1: auch durch Rohre hindurch
function voraus(L,x,z,d,durch){const F=L.F,c=F.c;let i=Math.round((x-F.x0)/c),j=Math.round((z-F.z0)/c),w=0,best;const P=()=>[F.x0+i*c,F.z0+j*c];
 if(!(F.a[i+j*F.nx]<900)){let bd=1e9,bi=i,bj=j;for(let b=-6;b<7;b++)for(let a=-6;a<7;a++){const k=i+a+(j+b)*F.nx;if(i+a>=0&&i+a<F.nx&&F.a[k]<900&&a*a+b*b<bd){bd=a*a+b*b;bi=i+a;bj=j+b}}i=bi;j=bj}
 const ziel=(F.a[i+j*F.nx]||0)-d;
 for(let n=0;n<900;n++){const k=i+j*F.nx,v=F.a[k];if(v<=Math.max(0,ziel)+.05)break;best=v;let bi=i,bj=j;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const e=F.a[k+a+b*F.nx];if(e<best){best=e;bi=i+a;bj=j+b}}
  if(bi===i&&bj===j||v-best>.6){const t=L.hin.find(h=>h.zx!=null&&!h.irr&&Math.hypot(h.x-P()[0],h.z-P()[1])<.5);if(!t||!durch)break;i=Math.round((t.zx-F.x0)/c);j=Math.round((t.zz-F.z0)/c);continue}
  i=bi;j=bj}
 return P()}

// =====================================================================================================
// Golf
// =====================================================================================================
const GW=[
 {id:'kueste',name:'Küstenplatz',berg:2.2,baum:.35,see:.5,meer:1,wind:1.1},
 {id:'wald',name:'Waldsee',berg:3,baum:1.25,see:1,wind:.55},
 {id:'kirsch',name:'Kirschblütental',berg:3.4,baum:.8,see:.8,wind:.7,bach:1},
 {id:'wueste',name:'Kaktuswüste',berg:4,baum:.45,see:.25,wind:.9,sand:1},
 {id:'alpen',name:'Alpenblick',berg:8,baum:.8,see:.5,wind:.8,steil:1},
 {id:'insel',name:'Palmeninseln',berg:2,baum:.5,see:0,meer:2,wind:1.15}
];
const GMAIN=GW.length*JE,GBR=.17,GLR=.34;
const SCHL=[ // Schläger: Weite in Einheiten (Flug), Winkel, Rückdrall
 {id:'driver',name:'Driver',c:112,a:.42,b:.1},{id:'holz',name:'Holz',c:94,a:.5,b:.2},{id:'eisen5',name:'Eisen 5',c:76,a:.62,b:.35},{id:'eisen7',name:'Eisen 7',c:59,a:.72,b:.5},{id:'eisen9',name:'Eisen 9',c:42,a:.82,b:.62},{id:'wedge',name:'Wedge',c:26,a:.95,b:.72},{id:'putter',name:'Putter',c:30,a:0,b:0,p:1}];
const GG=17;
const PAR3=[3,8,12,17],PAR5=[4,9,15]; // Löcher je Platz (1..18) mit Par 3 und 5
function golf(o){const R=wuerfel(o.seed),W=GW[o.w],q=o.q,par=o.par,N=rauschen(o.seed+7),N2=rauschen(o.seed+31);
 const len=par===3?R.z(48,78)+q*14:par===4?R.z(128,168)+q*16:R.z(212,248)+q*14;
 // Mittellinie aus Stützpunkten
 const kn=[[0,0]];let a=-PI/2+R.z(-.12,.12);const m=par===3?1:par-2;let x=0,z=0;const bieg=R.pm();
 for(let i=0;i<=m;i++){const l=len*(par===3?1/(m+1):i===0?1/(m+1)*1.12:(1-1.12/(m+1))/m);x+=Math.cos(a)*l;z+=Math.sin(a)*l;kn.push([x,z]);a+=(par===3?.15:R.z(.2,.62)*(.6+q*.6))*(m>1&&i%2?-bieg:bieg);a=cl(a,-PI/2-1.05,-PI/2+1.05)}
 const P=[];const n=kn.length;for(let i=0;i<n-1;i++){const p0=kn[Math.max(0,i-1)],p1=kn[i],p2=kn[i+1],p3=kn[Math.min(n-1,i+2)];for(let k=0;k<(i===n-2?13:12);k++){const t=k/12,t2=t*t,t3=t2*t;P.push([0,1].map(c=>.5*(2*p1[c]+(p2[c]-p0[c])*t+(2*p0[c]-5*p1[c]+4*p2[c]-p3[c])*t2+(3*p1[c]-p0[c]-3*p2[c]+p3[c])*t3)))}}
 const sg=[];let s=0;for(let i=1;i<P.length;i++){const l=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);sg.push({ax:P[i-1][0],az:P[i-1][1],bx:P[i][0],bz:P[i][1],s0:s,l});s+=l}
 const lang=s,GX=x,GZ=z,ga=Math.atan2(P[P.length-1][1]-P[P.length-2][1],P[P.length-1][0]-P[P.length-2][0]);
 const punkt=(u,v)=>{const g=sg.find(g=>u<=g.s0+g.l)||sg[sg.length-1],t=(u-g.s0)/g.l,dx=(g.bx-g.ax)/g.l,dz=(g.bz-g.az)/g.l;return[g.ax+dx*(u-g.s0)-dz*v,g.az+dz*(u-g.s0)+dx*v,Math.atan2(dz,dx)]};
 const nah=(x,z)=>{let bd=1e9;for(const g of sg){const d=stab(x,z,g);if(d<bd){bd=d;nah.s=g.s0+stab.t*g.l}}return bd};
 const gr=R.z(9,11.5)-q*1.6,fw=(R.z(9.5,12.5)-q*2.4)*(W.meer===2?.95:1);
 const rand=44;let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const p of P){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}x0-=rand;x1+=rand;z0-=rand;z1+=26;
 const fs=par===3?lang-gr-10:26,seite=R.pm();
 // Bunker und Seen
 const bunker=[],seen=[];const bz=1+Math.round(q*2.2+R());for(let i=0;i<bz;i++){const w=ga+PI+R.pm()*R.z(.5,2.6),r=gr+R.z(2.6,4.4);bunker.push({f:'oval',x:GX+Math.cos(w)*r,z:GZ+Math.sin(w)*r,a:w+PI/2,l:R.z(3.4,5.6),b:R.z(2.2,3)})}
 if(par>3){const k=1+Math.round(q*2+R()*.8);for(let i=0;i<k;i++){const u=R.z(.42,.8)*lang,[bx,bz2,ba]=punkt(u,R.pm()*fw*R.z(.62,1.05));bunker.push({f:'oval',x:bx,z:bz2,a:ba+R.z(-.4,.4),l:R.z(3.8,6),b:R.z(2.3,3.3)})}}
 if(W.see&&R()<W.see*(.42+q*.5)){if(par===3||R()<.4){// quer vor dem Grün oder über die Bahn
   const u=par===3?lang*R.z(.42,.56):lang*R.z(.44,.56)*(par===5?1.12:1),[lx,lz,la]=punkt(u,seite*R.z(-6,6));seen.push({f:'oval',x:lx,z:lz,a:la+PI/2,l:R.z(18,30),b:R.z(5.5,8)+q*2})}
  else{const u=lang*R.z(.5,.85),[lx,lz,la]=punkt(u,seite*(fw+R.z(7,11)));seen.push({f:'oval',x:lx,z:lz,a:la,l:R.z(16,28),b:R.z(8,12)})}}
 if(W.bach&&R()<.55){const u=lang*(par===3?.5:R.z(.55,.68)),[lx,lz,la]=punkt(u,0);seen.push({f:'kasten',x:lx,z:lz,a:la+PI/2+R.z(-.3,.3),l:80,b:2.3,e:1})}
 const tief=.9,basis=W.steil?3:2.1,hang=W.steil?R.z(-7,9)*(par===3?.8:1):R.z(-1.2,1.6),meerS=R.pm(),kippx=R.z(-.035,.035)*(1+q),kippz=R.z(-.035,.035)*(1+q),sprungS=lang*R.z(.35,.6);
 const L={art:'golf',ok:true,seed:o.seed,w:o.w,q,par,welt:W,lang,P,x0,z0,x1,z1,loch:{x:GX,z:GZ},start:{x:0,z:0},seen,bunker,fw,gr,g:GG,hin:[],taler:[],inseln:[],ga};
 const sehnitt=(x,z)=>{let d=-99;for(const e of seen){let w=form(e,x,z);w+=N2(x*.13,z*.13)*1.3;d=Math.max(d,w)}return d};
 const gruenD=(x,z)=>{const w=Math.atan2(z-GZ,x-GX);return gr*(1+.1*Math.sin(w*2+o.seed)+.07*Math.sin(w*3+o.seed*1.7))-Math.hypot(x-GX,z-GZ)};
 const c=1.25;const NS=new Feld(x0,z0,x1,z1,c),NF=new Feld(x0,z0,x1,z1,c);NF.fuelle((x,z,k)=>{const d=nah(x,z);NS.a[k]=nah.s;return d});
 L.NF=NF;
 L.S=new Feld(x0,z0,x1,z1,c).fuelle((x,z)=>{let d=-9;for(const b of bunker)d=Math.max(d,form(b,x,z)+N(x*.4,z*.4)*.35);return Math.min(d,-gruenD(x,z)-1)});
 L.G=new Feld(x0,z0,x1,z1,c).fuelle(gruenD);
 L.F=new Feld(x0,z0,x1,z1,c).fuelle((x,z,k)=>{const s=NS.a[k],d=NF.a[k];let f=fw*(1+.16*N(s*.045,3))-d;f=Math.min(f,(s-fs)*.8,(lang-s)+gr*.6);f=Math.max(f,gruenD(x,z)+3.4);const t=2.6-Math.max(Math.abs(x)-1.2,Math.abs(z)-1.6,0);f=Math.max(f,t>0?t:-9);return cl(f,-9,20)});
 L.H=new Feld(x0,z0,x1,z1,c).fuelle((x,z,k)=>{const s=NS.a[k],d=NF.a[k],u=s/lang;
  let h=basis+W.berg*(.55*N(x*.021,z*.021)+.32*N(x*.05+9,z*.05))+hang*sst(.12,.92,u)+(hang<0?-hang:0);
  h=Math.max(h,basis*.72);
  // neben der Bahn darf es höher werden, in der Bahn bleibt es sanft
  const aus=sst(fw*.8,fw+26,d);h+=aus*W.berg*(.5+.9*Math.abs(N2(x*.03,z*.03)));if(W.steil)h+=sst(fw+12,fw+44,d)*14;
  if(W.meer===1){const m=d*(((x-P[0][0])*1)*meerS>0||true?1:1)*Math.sign(((x-GX*u)*meerS)||1);h=mix(h,-3,sst(fw+9,fw+21,m+N(x*.06,z*.06)*5))}
  if(W.meer===2){const e=fw+7.5+N(x*.07,z*.07)*5;h=mix(h,-3,sst(e,e+8,d));if(par>3&&o.q>.15)h=mix(h,-2.4,sst(7,3.4,Math.abs(s-sprungS)+N2(x*.1,z*.1)*2))}
  const g=gruenD(x,z);if(g>-9){const eb=L._gh??(L._gh=Math.max(1.6,basis+hang*1+(hang<0?-hang:0)+W.berg*.55*N(GX*.021,GZ*.021)));const pl=eb+(x-GX)*kippx+(z-GZ)*kippz+.34*(1+q)*N(x*.12,z*.12);h=mix(h,pl,sst(-9,-1,g))}
  const td=Math.hypot(x,z);if(td<9)h=mix(h,L._th??(L._th=Math.max(2,basis+.6+(hang<0?-hang:0))),sst(9,4,td));
  const w=sehnitt(x,z);if(w>-6)h=mix(h,-1.6,sst(-3.6,1.2,w));
  const b=L.S.a[k];if(b>-1.5&&h>.5)h+=-.75*sst(-.4,1.6,b)+.22*sst(-1.5,-.4,b)*(1-sst(-.4,.4,b));
  return h});
 // Loch: nicht genau in der Mitte
 {const w=R()*2*PI,r=gr*R.z(.1,.5);L.loch={x:GX+Math.cos(w)*r,z:GZ+Math.sin(w)*r}}
 if(L.H.w(0,0)<.8||L.H.w(L.loch.x,L.loch.z)<.8)L.ok=false;
 const w=W.wind*(1.2+q*4.2)*R.z(.45,1.15),wa=R()*2*PI;L.wind={x:Math.cos(wa)*w,z:Math.sin(wa)*w,v:w};if(q<.06)L.wind={x:0,z:0,v:0};
 // Bäume: Stamm und Krone; dichter am Rand, nie auf der Bahn
 const B=L.baeume=[];const vz=Math.round((x1-x0)*(z1-z0)/ (W.id==='wald'?46:70)*W.baum);for(let i=0;i<vz;i++){const x=R.z(x0+2,x1-2),z=R.z(z0+2,z1-2);const d=NF.w(x,z),s=NS.w(x,z);if(L.F.w(x,z)>-3.2||L.G.w(x,z)>-5||L.S.w(x,z)>-1.6||L.H.w(x,z)<1.1||Math.hypot(x,z)<8||s<20&&d<4+s*.25||z>6&&d<6)continue;if(d<fw+16&&R()<.42)continue;if(N2(x*.05,z*.05)<-.25&&W.id!=='wald')continue;
  const g=R.z(.8,1.3);if(B.some(b=>Math.hypot(b.x-x,b.z-z)<2.6*g))continue;B.push({x,z,g,k:R(),r:1.7*g,h:5.2*g,y:L.H.w(x,z)})}
 // ein einzelner Baum als Hindernis in der Bahn
 if(par>3&&q>.3&&R()<.4){const[bx,bz2]=punkt(lang*R.z(.35,.6),R.pm()*fw*.6);if(L.S.w(bx,bz2)<-1&&L.H.w(bx,bz2)>1)B.push({x:bx,z:bz2,g:1.25,k:R(),r:2.1,h:6.5,y:L.H.w(bx,bz2),solo:1})}
 // Ballons mit Talern in der Flugbahn
 const bal=par===3?2:3;for(let i=0;i<bal;i++){const u=par===3?lang*(.38+i*.24):lang*(.14+i*.62/bal)+R.z(0,8),[bx,bz2]=punkt(u,R.z(-1,1)*fw*.5);L.taler.push({x:bx,z:bz2,y:L.H.w(bx,bz2)+R.z(9,15),ball:1})}
 L.nass=null;return L}
function boden(L,x,z){if(L.art==='golf'){if(L.H.w(x,z)<0)return'wasser';if(x<L.x0+1||x>L.x1-1||z<L.z0+1||z>L.z1-1)return'aus';if(L.G.w(x,z)>0)return'gruen';if(L.S.w(x,z)>0)return'sand';return L.F.w(x,z)>0?'bahn':'rau'}
 if(L.nass&&L.nass.w(x,z)>0)return'wasser';if(L.sand&&L.sand.w(x,z)>0)return'sand';if(L.eis&&L.eis.w(x,z)>0)return'eis';return'filz'}

// =====================================================================================================
// Spiel: Ball und Physik
// =====================================================================================================
const REIB={filz:1.15,sand:7.5,eis:.22,wasser:3,gruen:1.7,bahn:4.2,rau:11,aus:9},PRALL={gruen:[.3,.62],bahn:[.36,.72],rau:[.2,.42],sand:[.04,.12],aus:[.2,.4],filz:[.32,.9],eis:[.3,.97]};
const LAGE={bahn:1,gruen:1,rau:.82,sand:.62,aus:.8};
const VMAX=12; // Minigolf: größte Ballgeschwindigkeit
class Spiel{
 constructor(L){this.L=L;this.t=0;this.r=L.art==='golf'?GBR:BR;this.lr=L.art==='golf'?GLR:LR;this.ev=[];this.schlaege=0;this.taler=0;this.T=L.taler.map(t=>({...t,y:t.y!=null?t.y:L.H.w(t.x,t.z)+.32}));this.zeit=0;this.um=new Set();this.offen=!L.FG;this.leg(L.start.x,L.start.z)}
 // Umgeworfenes und geöffnete Tore von einem anderen Spiel übernehmen (Vorschau, Rechenspieler)
 wie(S){this.um=new Set(S.um);this.offen=S.offen;return this}
 leg(x,z){this.b={x,z,y:this.L.H.w(x,z)+this.r,vx:0,vy:0,vz:0,luft:false,ruhe:true,drall:0};this.alt={x,z};this.still=0;this.lauf=0;this.weg=null}
 // Schuss: Richtung als Einheitsvektor, p = Kraft 0..1
 schlag(dx,dz,p,k){this.ts=this.t;const b=this.b,L=this.L;if(!b.ruhe||this.fertig)return false;this.alt={x:b.x,z:b.z};this.schlaege++;b.ruhe=false;this.still=0;this.lauf=0;b.gelandet=0;b.krone=0;this.fern=0;
  if(L.art==='golf'){const s=SCHL[k],v=golfTempo(L,b,s,p);b.vx=dx*v*Math.cos(s.a);b.vz=dz*v*Math.cos(s.a);b.vy=v*Math.sin(s.a);b.luft=!s.p;b.drall=s.b;b.schl=k}else{const v=tempo(p);b.vx=dx*v;b.vz=dz*v}
  return true}
 schritt(dt){const h=1/240;this.zeit+=dt;let n=0;while(this.zeit>=h&&n++<24){this.zeit-=h;this.fein(h)}if(n>=24)this.zeit=0}
 fein(h){this.t+=h;const b=this.b;if(b.ruhe||this.fertig)return;if(this.weg){this.reise(h);return}this.L.art==='golf'?this.golf(h):this.mini(h)}
 ereignis(t,o){if(!this.stumm)this.ev.push(Object.assign({t},o))}
 // Auf der Schiene zählt nur noch das Gefälle: Wer zu langsam ist, rollt zurück
 gleit(h){const w=this.weg,b=this.b,o=w.o,P=o.P,n=P.length-1;w.t+=h;const i=cl(w.s/SA|0,0,n-1),p=P[i],q=P[i+1],st=(q[1]-p[1])/SA,vor=w.v;w.v-=this.L.g*st*h;const ab=(.22+Math.abs(w.v)*.05)*h;w.v=Math.abs(w.v)>ab?w.v-Math.sign(w.v)*ab:0;if(o.motor)w.v=Math.max(w.v,o.motor);
  if(Math.abs(w.v)<.2&&Math.abs(st)<.08){w.st=(w.st||0)+h;if(w.st>.35)w.v=anstieg(P,i,n)<.08||anstieg(P,i,0)>.08?1.1:-1.1}else w.st=0;if(o.stil==='bahn'&&w.v>0&&w.v<1.9&&w.s>1.5&&Math.abs(st)<.12)w.v+=5*h;
  // Umgekehrt in einer Senke, aus der es zu keiner Seite hinausgeht: Schwung nach vorn, statt endlos zu pendeln
  if(w.v*vor<=0&&w.v!==vor){const auf=anstieg(P,i,n);if(auf>.05&&(anstieg(P,i,0)>.05||w.s>o.len*.3)){w.v=Math.sqrt(2*this.L.g*auf)*1.25+.6;this.ereignis('schwung',{o,x:b.x,z:b.z})}}
  w.v=cl(w.v,-13,13);w.s+=w.v*h;const zur=w.s<=0,aus=w.s>=o.len;
  if(zur||aus||w.t>16){const e=zur||!aus?0:n;if(e&&o.brems)w.v=Math.min(w.v,o.brems);const a=P[e?n-1:0],c=P[e?n:1],l=SA,dx=(c[0]-a[0])/l,dy=(c[1]-a[1])/l,dz=(c[2]-a[2])/l,v=e?Math.max(w.v,.9):-Math.max(1,Math.abs(w.v));b.x=P[e][0]+dx*(e?.03:-.03);b.z=P[e][2]+dz*(e?.03:-.03);b.y=P[e][1];b.vx=dx*v;b.vz=dz*v;b.vy=dy*v;b.luft=b.y>this.L.H.w(b.x,b.z)+this.r+.06;if(!b.luft)b.vy=0;b.vyb=0;this.weg=null;this.sperr=e?.25:.5;this.ereignis(e?'raus':'zurueck',{x:b.x,z:b.z,o});return}
  const u=cl(w.s/SA-i,0,1);b.x=mix(p[0],q[0],u);b.y=mix(p[1],q[1],u);b.z=mix(p[2],q[2],u);b.vx=(q[0]-p[0])/SA*w.v;b.vz=(q[2]-p[2])/SA*w.v;this.nimmTaler()}
 // Ameisen tragen den Ball: die Arbeiterinnen zurück zum Anfang, die Königin hinauf zum Loch
 trage(h){const w=this.weg,b=this.b,P=w.P;w.t+=h;w.s=Math.min(w.l,w.s+(w.o.tv||1.5)*h*sst(0,.5,w.t));let i=1;while(i<P.length-1&&w.S[i]<w.s)i++;const u=(w.s-w.S[i-1])/Math.max(1e-6,w.S[i]-w.S[i-1]);b.x=mix(P[i-1][0],P[i][0],u);b.z=mix(P[i-1][1],P[i][1],u);w.a=Math.atan2(P[i][1]-P[i-1][1],P[i][0]-P[i-1][0]);b.y=Math.max(0,this.L.H.w(b.x,b.z))+this.r+.24+(w.o.hoch||0)*Math.min(1,w.t*1.6,(w.l-w.s)*1.2);this.nimmTaler();if(w.s>=w.l){this.weg=null;b.vyb=0;b.y=this.L.H.w(b.x,b.z)+this.r;if(!w.o.ab)this.imLoch();else{this.ereignis('abgesetzt',{x:b.x,z:b.z,o:w.o});this.halt()}}}
 reise(h){if(this.weg.art==='schiene'){this.gleit(h);return}if(this.weg.art==='trag'){this.trage(h);return}const w=this.weg,b=this.b;w.t+=h;const u=w.t/w.d;if(w.art==='kanone'){if(w.t<w.lad){b.x=w.ax;b.z=w.az;b.y=w.ay+.25;return}if(!w.knall){w.knall=1;this.ereignis('knall',{x:w.ax,z:w.az,o:w.o})}const v=cl((w.t-w.lad)/(w.d-w.lad),0,1);b.x=mix(w.ax,w.bx,v);b.z=mix(w.az,w.bz,v);b.y=mix(w.ay+.5,w.by,v)+4*(w.o.bogen||2.1)*v*(1-v)}
  else{b.x=mix(w.ax,w.bx,u);b.z=mix(w.az,w.bz,u);b.y=mix(w.ay,w.by,u)-.9}
  if(u>=1){b.x=w.bx;b.z=w.bz;b.y=w.by;const v=w.art==='kanone'?1.6:Math.max(2.2,Math.min(3.6,w.v*.7));b.vx=Math.cos(w.a)*v;b.vz=Math.sin(w.a)*v;b.vy=0;b.luft=false;this.ereignis(w.art==='kanone'?'lande':'raus',{x:b.x,z:b.z});this.weg=null;this.sperr=.4}}
 zurueck(t){const b=this.b;this.ereignis(t,{x:b.x,z:b.z,y:b.y});this.leg(this.alt.x,this.alt.z)}
 imLoch(){const b=this.b;b.ein={x:b.x,z:b.z,vx:b.vx,vz:b.vz,vy:b.luft?b.vy:0};this.fertig=true;b.ruhe=true;b.x=this.L.loch.x;b.z=this.L.loch.z;b.vx=b.vy=b.vz=0;this.ereignis('loch',{n:this.schlaege})}
 // Über dem Loch sackt der Ball ab. Wer langsam genug ist, fällt hinein, wer zu schnell ist, rollt darüber, und dazwischen dreht er am Rand
 loch(h,vmax){const b=this.b,l=this.L.loch,R=this.lr,dx=l.x-b.x,dz=l.z-b.z,d=Math.hypot(dx,dz)||1e-6;if(b.luft||d>R*1.5){if(d>R*1.5)b.sink=0;return false}
  const nx=dx/d,nz=dz/d,v=Math.hypot(b.vx,b.vz);
  if(d<R){b.sink=(b.sink||0)+h*vmax/(2*R*.95);const k=6+22*Math.min(1,b.sink);b.vx+=nx*k*h*d/R;b.vz+=nz*k*h*d/R;if(b.sink>=1&&d<R*.96){this.imLoch();return true}}
  else{if(b.sink>.12){const s=Math.min(1,b.sink),vn=-(b.vx*nx+b.vz*nz);if(vn>0){const w=vn*Math.min(1.25,s*1.5);b.vx+=nx*w;b.vz+=nz*w}b.vx*=1-.22*s;b.vz*=1-.22*s;this.ereignis('kante',{v,s})}b.sink=0;
   // der Rand ist ein wenig ausgetreten: ein fast ausgerollter Ball kippt noch hinein
   const go=this.L.art==='golf';if(v<(go?2.8:1.1)){const k=(go?5.5:1.8)*(1-(d-R)/(R*.5))*h;b.vx+=nx*k;b.vz+=nz*k}}
  return false}
 nimmTaler(){const b=this.b;for(const t of this.T){if(t.weg)continue;const dx=t.x-b.x,dz=t.z-b.z,dy=(t.y-b.y)*(t.ball?.8:1);if(dx*dx+dz*dz+dy*dy<(t.ball?7.3:.2)){t.weg=1;this.taler++;this.ereignis('taler',{x:t.x,y:t.y,z:t.z,ball:t.ball,o:t})}}}
 mini(h){const b=this.b,L=this.L,r=this.r,g=_g;this.lauf+=h;if(this.sperr>0)this.sperr-=h;
  const bod=boden(L,b.x,b.z);L.H.grad(b.x,b.z,g);
  const tr=L.trag&&!b.luft?this.traeger(b.x,b.z):null;
  if(!b.luft){
   if(bod==='wasser'&&!tr){this.zurueck('platsch');return}
   const q=1+g[0]*g[0]+g[1]*g[1];b.vx-=L.g*g[0]/q*h;b.vz-=L.g*g[1]/q*h;
   // Unterlage, die sich dreht, nimmt den Ball mit
   let ux=0,uz=0,mu=REIB[bod];if(tr){mu=tr.t==='faehre'?5:REIB.filz;ux=tr.vx||0;uz=tr.vz||0;if(tr.t==='klappe'&&Math.hypot(b.vx,b.vz)<1.15){ux=Math.cos(tr.a)*1.2;uz=Math.sin(tr.a)*1.2}if(tr.an>0){ux+=Math.cos(tr.a)*2.2;uz+=Math.sin(tr.a)*2.2}}if(L.sog)for(const o of L.sog){const k=sogKraft(o,this.t,b.x,b.z);if(k){const q=cl(1-(this.t-(this.ts||0)-4.5)/2.5,0,1);/* nach ein paar Sekunden lässt der Wind den Ball in Ruhe */b.vx+=k[0]*h*q;b.vz+=k[1]*h*q}}for(const o of L.hin)if(o.t==='ameisen'){const dx=b.x-o.x,dz=b.z-o.z,d=Math.hypot(dx,dz),v=Math.hypot(b.vx,b.vz);if(Math.abs(d-o.r)<.5&&v<.7){b.vx+=dx/d*2.6*h;b.vz+=dz/d*2.6*h}}if(L.strom){const s=stroemt(L,b.x,b.z);if(s){ux=s[0];uz=s[1];mu=3.4}}for(const o of L.hin)if(o.t==='teller'){const dx=b.x-o.x,dz=b.z-o.z;if(dx*dx+dz*dz<o.r*o.r){ux=-dz*o.w;uz=dx*o.w;mu=2.6;if(o.raus){const d=Math.hypot(dx,dz)+.01;ux+=dx/d*o.raus;uz+=dz/d*o.raus-.5}}}
   let rx=b.vx-ux,rz=b.vz-uz;const v=Math.hypot(rx,rz),ab=(mu+v*.16)*h;if(v>ab){rx-=rx/v*ab;rz-=rz/v*ab}else{rx=rz=0}b.vx=rx+ux;b.vz=rz+uz;
   for(const o of L.hin)if(o.t==='boost'&&FORM.kasten({x:o.x,z:o.z,a:o.a,l:o.l,b:o.b},b.x,b.z)>0){const c=Math.cos(o.a),s=Math.sin(o.a),w=b.vx*c+b.vz*s;if(w<o.v){b.vx+=c*34*h;b.vz+=s*34*h}const e=-b.vx*s+b.vz*c;b.vx+=s*e*5*h;b.vz-=c*e*5*h;if(!(o.an>this.t)){this.ereignis('boost',{o})}o.an=this.t+.3}
  }else b.vy-=L.g*h;
  const v=Math.hypot(b.vx,b.vz);if(v>14){b.vx*=14/v;b.vz*=14/v}
  const ax=b.x,az=b.z;b.x+=b.vx*h;b.z+=b.vz*h;this.fern+=v*h;
  // Stufen: von unten sind sie eine Wand, von oben fällt der Ball hinunter
  if(L.hand&&v>.05){const ux=b.vx/v*r,uz=b.vz/v*r,vo=L.H.w(b.x+ux,b.z+uz);if(vo-(b.y-r)>.2&&vo-L.H.w(b.x,b.z)>.16){L.H.grad(b.x+ux,b.z+uz,g);const l=Math.hypot(g[0],g[1])||1,nx=-g[0]/l,nz=-g[1]/l,vn=b.vx*nx+b.vz*nz;b.x=ax;b.z=az;if(vn<0){b.vx-=1.6*vn*nx;b.vz-=1.6*vn*nz;b.x+=nx*.01;b.z+=nz*.01;if(vn<-.35)this.ereignis('bande',{v:-vn,x:b.x-nx*r,z:b.z-nz*r})}}}
  // Banden
  let d=L.D.w(b.x,b.z);if(d<r){L.D.grad(b.x,b.z,g);const l=Math.hypot(g[0],g[1])||1,nx=g[0]/l,nz=g[1]/l,vn=b.vx*nx+b.vz*nz;b.x+=nx*(r-d);b.z+=nz*(r-d);if(vn<0){b.vx-=1.76*vn*nx;b.vz-=1.76*vn*nz;if(vn<-.35)this.ereignis('bande',{v:-vn,x:b.x-nx*r,z:b.z-nz*r})}}
  // Höhe: fliegt, wenn der Boden schneller wegfällt als der Ball
  const bo=L.H.w(b.x,b.z)+r;if(b.luft){b.y+=b.vy*h;if(b.y<=bo){L.H.grad(b.x,b.z,g);const vb=b.vx*g[0]+b.vz*g[1],re=b.vy-vb;b.y=bo;if(re<-1.1){if(L.hand){const q=1.34*re/(1+g[0]*g[0]+g[1]*g[1]);b.vy-=q;b.vx=(b.vx+q*g[0])*.94;b.vz=(b.vz+q*g[1])*.94}else{b.vy=vb-re*.34;b.vx*=.94;b.vz*=.94}this.ereignis('auf',{v:-re,x:b.x,z:b.z})}else{b.luft=false;b.vy=0}if(boden(L,b.x,b.z)==='wasser'&&!(L.trag&&this.traeger(b.x,b.z))){this.zurueck('platsch');return}}}
  else{const vy=(bo-b.y)/h,frei=(b.vyb||0)-L.g*h;// Auf den handgebauten Bahnen bleibt der Ball am Boden; er fliegt nur von einer Schanze und fällt an Stufen hinunter
   const kante=L.hand&&!schanzt(L,b.x,b.z);if(kante?b.y-bo>.045:vy<frei-.12&&v>1.4){b.luft=true;b.vy=kante?0:frei;b.y+=b.vy*h}else{b.y=bo;b.vyb=cl(vy,-8,8)}}
  if(b.luft)b.vyb=0;
  if(this.hindernisse(h))return;
  this.nimmTaler();if(this.loch(h,this.L.welt.g?3.6:4.3))return;
  const w=Math.hypot(b.vx,b.vz);L.H.grad(b.x,b.z,g);const steil=Math.hypot(g[0],g[1])*L.g>REIB[bod]*1.02,aufT=tr&&(tr.t==='faehre'||tr.t==='klappe')||L.hin.some(o=>o.t==='ameisen'&&Math.abs(Math.hypot(b.x-o.x,b.z-o.z)-o.r)<.4)||L.strom&&!!stroemt(L,b.x,b.z)||L.hin.some(o=>o.t==='teller'&&(b.x-o.x)**2+(b.z-o.z)**2<o.r*o.r);
  if(!b.luft&&w<.09&&!steil&&!aufT){this.still+=h;if(this.still>.12)this.halt()}else this.still=0;
  // Liegt am Hang an der Bande an: Das zählt auch als Ruhe
  if(L.hand&&steil&&!aufT&&!b.luft){this.hang=(this.hang||0)+h;if(this.hang>.7){const q=this.hangP;if(q&&Math.hypot(q[0]-b.x,q[1]-b.z)<.025){this.halt();this.hangP=null}else this.hangP=[b.x,b.z];this.hang=0}}else{this.hang=0;this.hangP=null}
  if(this.lauf>(tr?40:14))this.halt()}
 // Floß oder Klappbrücke unter dem Ball?
 traeger(x,z){for(const o of this.L.hin){if(o.t==='faehre'){const s=faehre(o,this.t),c=Math.cos(o.a),q=Math.sin(o.a),dx=x-o.x-c*s,dz=z-o.z-q*s;if(Math.abs(dx*c+dz*q)<o.l&&Math.abs(-dx*q+dz*c)<o.b){o.vx=c*faehre.v;o.vz=q*faehre.v;o.an=faehre.an;return o}}else if(o.t==='klappe'&&klappe(o,this.t)>.55){const c=Math.cos(o.a),q=Math.sin(o.a),dx=x-o.x,dz=z-o.z;if(Math.abs(dx*c+dz*q)<o.l&&Math.abs(-dx*q+dz*c)<o.b)return o}}return null}
 halt(){const b=this.b;b.ruhe=true;b.vx=b.vy=b.vz=0;b.luft=false;b.y=this.L.H.w(b.x,b.z)+this.r;b.kante=0;b.vyb=0;this.ereignis('ruhe')}
 // Zusammenstoß mit einem Kreis oder Stab, der sich bewegt
 stoss(px,pz,rr,vx,vz,e,o,kick){const b=this.b,dx=b.x-px,dz=b.z-pz,d=Math.hypot(dx,dz);if(d>=rr+this.r)return false;const nx=dx/(d||1),nz=dz/(d||1);b.x=px+nx*(rr+this.r);b.z=pz+nz*(rr+this.r);const vn=(b.vx-vx)*nx+(b.vz-vz)*nz;if(vn<0){b.vx-=(1+e)*vn*nx;b.vz-=(1+e)*vn*nz}
  if(kick){const v=b.vx*nx+b.vz*nz;if(v<kick){b.vx+=nx*(kick-v);b.vz+=nz*(kick-v)}}if(vn<-.15||kick)this.ereignis('hin',{o,v:Math.max(-vn,kick||0),x:px+nx*rr,z:pz+nz*rr});this.lauf=Math.min(this.lauf,9);return true}
 kasten(x,z,a,l,bb,vx,vz,o){const b=this.b,c=Math.cos(a),s=Math.sin(a),dx=b.x-x,dz=b.z-z,u=dx*c+dz*s,v=-dx*s+dz*c;const qu=cl(u,-l,l),qv=cl(v,-bb,bb);if(u===qu&&v===qv){// steckt drin: zur nächsten Seite hinaus
   const pu=l-Math.abs(u),pv=bb-Math.abs(v);if(pu<pv){const n=Math.sign(u)||1;b.x+=c*n*(pu+.001);b.z+=s*n*(pu+.001)}else{const n=Math.sign(v)||1;b.x-=s*n*(pv+.001);b.z+=c*n*(pv+.001)}return this.stoss(x+qu*c-qv*s,z+qu*s+qv*c,0,vx,vz,.6,o)}
  return this.stoss(x+qu*c-qv*s,z+qu*s+qv*c,0,vx,vz,.6,o)}
 hindernisse(h){const b=this.b,L=this.L,t=this.t;for(const o of L.hin){const c=Math.cos(o.a||0),s=Math.sin(o.a||0);
   if(this.ohne&&(o.t==='ameisen'||o.t==='greifer'||o.t==='walze'||o.t==='schranke'||o.t==='maulwurf'||o.t==='bluete'||o.t==='muehle'||o.t==='tor'||o.t==='schieber'||o.t==='pendel'||o.t==='dreh'))continue;
   if(b.luft&&b.y>L.H.w(b.x,b.z)+1)continue;
   switch(o.t){
   case'pilz':this.stoss(o.x,o.z,o.r,0,0,.9,o,3.1);break;
   case'dreh':for(let i=0;i<(o.n||1);i++){const w=o.p+t*o.w+i*PI/(o.n||1),e=[Math.cos(w)*o.l,Math.sin(w)*o.l],q=stab(b.x,b.z,{ax:o.x-e[0],az:o.z-e[1],bx:o.x+e[0],bz:o.z+e[1]});if(q<o.r+this.r){const k=stab.t*2-1,px=o.x+e[0]*k,pz=o.z+e[1]*k;this.stoss(px,pz,o.r,-(pz-o.z)*o.w,(px-o.x)*o.w,.55,o)}}break;
   case'schiene':{if(this.sperr>0||b.luft)break;const P=o.P,dx=P[0][0]-b.x,dz=P[0][2]-b.z,d=Math.hypot(dx,dz);if(d>.8||Math.abs(b.y-P[0][1])>.45)break;const ex=(P[1][0]-P[0][0])/SA,ez=(P[1][2]-P[0][2])/SA,v=b.vx*ex+b.vz*ez;if(v<.12)break;const q=-dx*ez+dz*ex,u=-(dx*ex+dz*ez);if(u>-.08&&u<.5&&Math.abs(q)<(o.r||.42)){this.weg={art:'schiene',o,s:Math.max(0,u),v:Math.hypot(b.vx,b.vz),t:0};this.ereignis('gleit',{o,x:o.x,z:o.z});return true}else if(u<=0&&Math.abs(q)<.5){b.vx+=-ez*q*7*h;b.vz+=ex*q*7*h}break}
   case'maulwurf':if(!this.um.has(o)&&wurfHoch(o,t)>.35&&this.stoss(o.x,o.z,o.r,0,0,.7,o,o.kick||1.2)){this.um.add(o);this.ereignis('erwischt',{o,x:o.x,z:o.z})}break;
   // Helfer tragen den Ball weiter (Papagei, Ameisenkönigin). Alles andere stößt ihn weg wie jeder feste Körper.
   case'greifer':{if(b.luft&&!o.hoch)break;const p=pfad(o,t);if(Math.hypot(p[0]-b.x,p[1]-b.z)>o.r+this.r*.6||this.sperr>0)break;this.trag(o,[[b.x,b.z],...o.heim]);return true}
   case'walze':{const p=pfad(o,t);if(p[4]<.05)break;if(this.stoss(p[0],p[1],o.r,p[2],p[3],.5,o))b.luft=false;break}
   case'schranke':if(schranke(o,t)<.4)this.kasten(o.x,o.z,o.a,.09,o.b,0,0,o);break;
   case'ameisen':{if(b.luft)break;const i=ameise(o,t,b.x,b.z);if(i<0)break;if(i===o.A.length-1){this.trag(o,[[b.x,b.z],[o.x,o.z]]);return true}const a=o.A[i]+o.p+t*o.w,x=o.x+Math.cos(a)*o.r,z=o.z+Math.sin(a)*o.r;if(t<this.vorbei&&t>this.vorbei-1.6)break;if(this.stoss(x,z,.2,-Math.sin(a)*o.w*o.r,Math.cos(a)*o.w*o.r,.6,o)){/* Schiebt die Kolonne ihn länger vor sich her, lässt sie ihn vorbei, und er rollt hinunter */if(!(t-this.schub<.1))this.schub0=t;this.schub=t;if(t-this.schub0>.3)this.vorbei=t+1.6}break}
   case'kegel':if(!this.um.has(o)){const dx=b.x-o.x,dz=b.z-o.z;if(dx*dx+dz*dz<(o.r+this.r)**2&&b.y<L.H.w(o.x,o.z)+1){this.um.add(o);const v=Math.hypot(b.vx,b.vz),d=Math.hypot(dx,dz)||1,n=(b.vx*dx+b.vz*dz)/d;this.ereignis('kegel',{o,v,vx:b.vx,vz:b.vz,x:o.x,z:o.z});if(n<0){b.vx-=.35*n*dx/d;b.vz-=.35*n*dz/d}b.vx*=.93;b.vz*=.93;if(!L.hin.some(k=>k.t==='kegel'&&!this.um.has(k)))this.ereignis('alleneune',{x:o.x,z:o.z})}}break;
   case'glocke':if(this.stoss(o.x,o.z,o.r,0,0,.6,o)&&!this.offen){this.offen=true;if(!this.stumm)L.F=L.FL;this.ereignis('glocke',{o,x:o.x,z:o.z})}break;
   case'pforte':if(!this.offen)this.kasten(o.x,o.z,o.a,.1,o.b,0,0,o);break;
   case'bluete':{if(bluetOffen(o,t)>.75||b.luft&&b.y>L.H.w(o.x,o.z)+.7)break;const dx=b.x-o.x,dz=b.z-o.z,d=Math.hypot(dx,dz)||1,e=d-o.R,m=this.r+.06;if(Math.abs(e)<m){const s=e>0?1:-1,nx=dx/d*s,nz=dz/d*s,vn=b.vx*nx+b.vz*nz;b.x=o.x+dx/d*(o.R+s*m);b.z=o.z+dz/d*(o.R+s*m);if(vn<0){b.vx-=1.5*vn*nx;b.vz-=1.5*vn*nz;if(vn<-.3)this.ereignis('hin',{o,v:-vn,x:b.x,z:b.z})}}break}
   case'schieber':{const v=schieb(o,t);this.kasten(o.x-s*v,o.z+c*v,o.a,o.l,o.b,-s*schieb.v,c*schieb.v,o);break}
   case'pendel':{const v=schieb(o,t);this.stoss(o.x-s*v,o.z+c*v,o.r,-s*schieb.v,c*schieb.v,.7,o);break}
   case'muehle':if(muehleZu(o,t)){this.kasten(o.x-c*o.vorn,o.z-s*o.vorn,o.a,.05,o.b,0,0,o)}break;
   case'tor':if(torHoch(o,t)<.42)this.kasten(o.x,o.z,o.a,.09,o.b+.05,0,0,o);break;
   case'rohr':case'kanone':{if(this.sperr>0||b.luft)break;const dx=o.x-b.x,dz=o.z-b.z,d=Math.hypot(dx,dz);if(d<o.r){const v=Math.hypot(b.vx,b.vz);const ka=o.t==='kanone';this.weg={art:o.t,o,ax:o.x,az:o.z,ay:L.H.w(o.x,o.z),bx:o.zx,bz:o.zz,by:L.H.w(o.zx,o.zz)+this.r,a:o.za,t:0,d:ka?2.2:.35+Math.hypot(o.zx-o.x,o.zz-o.z)*.09,lad:.9,v};this.ereignis('rein',{o,x:o.x,z:o.z});return true}else if(d<o.r*1.7){const k=6*h/d;b.vx+=dx*k;b.vz+=dz*k}break}}}
  return false}
 trag(o,P){const b=this.b;let l=0;const S=[0];for(let k=1;k<P.length;k++)S.push(l+=Math.hypot(P[k][0]-P[k-1][0],P[k][1]-P[k-1][1]));this.weg={art:'trag',o,P,S,l,s:0,t:0};b.vx=b.vz=b.vy=0;b.luft=false;this.ereignis('trag',{o,x:b.x,z:b.z})}
 golf(h){const b=this.b,L=this.L,r=this.r,g=_g;this.lauf+=h;
  if(b.luft){const ho=cl((b.y-L.H.w(b.x,b.z))/9,0,1);b.vx+=L.wind.x*.34*ho*h;b.vz+=L.wind.z*.34*ho*h;b.vy-=L.g*h;b.x+=b.vx*h;b.z+=b.vz*h;b.y+=b.vy*h;this.nimmTaler();
   for(const q of L.baeume){const dx=b.x-q.x,dz=b.z-q.z,dd=dx*dx+dz*dz;if(dd>9)continue;const y=b.y-q.y;if(y>q.h*1.15||y<0)continue;const kr=y>q.h*.36,rr=kr?q.r*(1-.45*(y/q.h-.36)):.32*q.g+r;if(dd<rr*rr){if(kr){if(b.krone!==q&&!(q.h<3&&this.nebenBusch(q))){b.krone=q;b.vx*=.3;b.vz*=.3;b.vy*=.35;this.ereignis('krone',{x:b.x,y:b.y,z:b.z,o:q})}}else this.stamm(q,dx,dz,Math.sqrt(dd),rr)}}
   if(L.fest)this.bauten(true);
   // Fahnenstange
   const l=L.loch,fx=b.x-l.x,fz=b.z-l.z;if(fx*fx+fz*fz<.07&&b.y<L.H.w(l.x,l.z)+4.4&&!b.stange){b.stange=1;b.vx*=-.18;b.vz*=-.18;b.vy=Math.min(b.vy*.3,0);this.ereignis('stange',{x:l.x,z:l.z,y:b.y})}
   const bo=L.H.w(b.x,b.z)+r;if(b.y<=bo){const bd=boden(L,b.x,b.z);if(bd==='wasser'||bd==='aus'){b.y=bd==='wasser'?.1:bo;this.zurueck(bd==='wasser'?'platsch':'aus');return}
     L.H.grad(b.x,b.z,g);const n=1/Math.sqrt(1+g[0]*g[0]+g[1]*g[1]),nx=-g[0]*n,ny=n,nz=-g[1]*n,vn=b.vx*nx+b.vy*ny+b.vz*nz,[e,mu]=PRALL[bd];b.y=bo;
     let tx=b.vx-vn*nx,ty=b.vy-vn*ny,tz=b.vz-vn*nz;const k=mu*(b.gelandet?1:1-b.drall*(bd==='gruen'?.75:.5));tx*=k;ty*=k;tz*=k;const v2=-vn*e*(b.gelandet?.8:1);
     // kommt der Ball fast genau ins Loch, fällt er hinein
     const ld=Math.hypot(b.x-l.x,b.z-l.z);this.ereignis('auf',{v:-vn,x:b.x,z:b.z,y:b.y,b:bd,erst:!b.gelandet});if(ld<this.lr*.8){this.imLoch();return}
     b.gelandet=(b.gelandet||0)+1;b.vx=tx+nx*v2;b.vy=ty+ny*v2;b.vz=tz+nz*v2;if(v2<1.3){b.luft=false;b.vyb=0}}
   if(this.lauf>16){b.luft=false}return}
  const bd=boden(L,b.x,b.z);if(bd==='wasser'){this.zurueck('platsch');return}if(bd==='aus'){this.zurueck('aus');return}
  L.H.grad(b.x,b.z,g);const q=1+g[0]*g[0]+g[1]*g[1];const gl=Math.hypot(g[0],g[1])*L.g*.62,gk=(bd==='gruen'&&gl>1.35?1.35/gl:1)*L.g*.62;/* auf dem Grün bleibt jeder Ball einmal liegen */b.vx-=gk*g[0]/q*h;b.vz-=gk*g[1]/q*h;const v=Math.hypot(b.vx,b.vz),mu=REIB[bd]*(L.platz&&bd==='bahn'?1.3:1),ab=(mu+v*.05)*h;if(v>ab){b.vx-=b.vx/v*ab;b.vz-=b.vz/v*ab}else b.vx=b.vz=0;
  b.x+=b.vx*h;b.z+=b.vz*h;b.y=L.H.w(b.x,b.z)+r;for(const q of L.baeume){const dx=b.x-q.x,dz=b.z-q.z,dd=dx*dx+dz*dz,rr=.32*q.g+r;if(dd<rr*rr&&!(q.h<3&&this.nebenBusch(q)))this.stamm(q,dx,dz,Math.sqrt(dd),rr)}if(L.fest)this.bauten(false);
  if(this.loch(h,7))return;const w=Math.hypot(b.vx,b.vz);if(w<.12&&(bd==='gruen'||Math.hypot(g[0],g[1])*L.g*.62<mu*1.02)||this.lauf>26){this.still+=h;if(this.still>.1)this.halt()}else this.still=0}
 // Ein Busch, in dem Ball oder Figur beim Schlag stehen, macht für diesen Schlag Platz (die Bühne blendet ihn aus)
 nebenBusch(q){return Math.hypot(q.x-this.alt.x,q.z-this.alt.z)<q.r+2}
 // Feste Bauten im großen Golf: seitlich abprallen, vom Dach herunterspringen; der Balken der Tore wirft den Ball zurück
 bauten(luft){const b=this.b,L=this.L,r=this.r;for(const q of L.fest){const dx=b.x-q.x,dz=b.z-q.z,dd=dx*dx+dz*dz,rr=q.r+r;if(dd>=rr*rr||b.y>q.y+q.h+r)continue;if(luft&&b.y>q.y+q.h-.6&&b.vy<0){const d=Math.sqrt(dd)||1;b.y=q.y+q.h+r;b.vy=Math.max(1.5,-b.vy*.35);b.vx=b.vx*.5+dx/d*1.6;b.vz=b.vz*.5+dz/d*1.6;this.ereignis('stamm',{v:3,x:b.x,z:b.z,o:q})}else this.stamm(q,dx,dz,Math.sqrt(dd),rr)}
  if(luft)for(const q of L.tore){const c=Math.cos(q.a),s=Math.sin(q.a),dx=b.x-q.x,dz=b.z-q.z,u=dx*c+dz*s,v=-dx*s+dz*c,y=b.y-q.y,e=.45*q.k+r;if(Math.abs(u)>e||Math.abs(v)>5.8*q.k||y<4.6*q.k-r||y>7*q.k+r)continue;const vu=b.vx*c+b.vz*s;if(vu*u>0)continue;b.vx-=1.4*vu*c;b.vz-=1.4*vu*s;this.ereignis('stamm',{v:Math.abs(vu),x:b.x,z:b.z,o:q})}}
 stamm(q,dx,dz,d,rr){const b=this.b,nx=dx/(d||1),nz=dz/(d||1);b.x=q.x+nx*rr;b.z=q.z+nz*rr;const vn=b.vx*nx+b.vz*nz;if(vn<0){b.vx-=1.45*vn*nx;b.vz-=1.45*vn*nz;this.ereignis('stamm',{v:-vn,x:b.x,z:b.z,o:q})}}
}
// Wie weit es auf einer Schiene von Punkt i bis Punkt j noch hinaufgeht
function anstieg(P,i,j){let m=0;for(let k=i;k!==j;k+=j>i?1:-1)m=Math.max(m,P[k][1]-P[i][1]);return m}
const schanzt=(L,x,z)=>L.hin.some(o=>o.t==='schanze'&&Math.abs(-(x-o.x)*Math.sin(o.a)+(z-o.z)*Math.cos(o.a))<o.b+.2&&Math.abs((x-o.x)*Math.cos(o.a)+(z-o.z)*Math.sin(o.a))<1.6);
const _g=[0,0],SA=.1; // SA: Punktabstand auf Schienen
// Bach: trägt den Ball entlang seiner Mittellinie, außer auf der Brücke
function stroemt(L,x,z){let bd=1e9,r=null;for(const o of L.strom){if(o.ohne&&o.ohne.some(f=>form(f,x,z)>0))continue;for(let i=0;i<o.P.length-1;i++){const a=o.P[i],b=o.P[i+1],d=stab(x,z,{ax:a[0],az:a[1],bx:b[0],bz:b[1]});if(d<o.b&&d<bd){bd=d;const l=Math.hypot(b[0]-a[0],b[1]-a[1]);r=[(b[0]-a[0])/l*o.v,(b[1]-a[1])/l*o.v]}}}return r}
const wurfHoch=(o,t)=>cl(.5+1.5*Math.sin(o.p+t*o.w),0,1),bluetOffen=(o,t)=>cl(.62+1.5*Math.sin(o.p+t*o.w),0,1);
// Floß: pendelt zwischen zwei Ufern und wartet dort kurz
function faehre(o,t){const f=t=>o.A*cl(1.45*Math.sin(o.p+t*o.w),-1,1),s=f(t);faehre.v=(f(t+.01)-s)/.01;faehre.an=s>o.A*.995?1:0;return s}
const klappe=(o,t)=>cl((o.s||.62)+1.7*Math.sin(o.p+t*o.w),0,1),schranke=(o,t)=>cl(.5+(o.s||0)+2*Math.sin(o.p+t*o.w),0,1);
// Punkt auf einem Pfad: rund (zu:1), hin und her, oder immer von vorn (vor:1). Ergebnis x, z, vx, vz, Größe
function pfad(o,t){const P=o.P;if(!o.S){let l=0;o.S=[0];for(let i=1;i<P.length;i++)o.S.push(l+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));o.len=l}
 const L=o.len;let u=t*o.v+(o.p||0),r=1,k=1;if(o.zu)u=((u%L)+L)%L;else if(o.vor){const G=L+(o.pause||0);u=((u%G)+G)%G;if(u>L)return[P[0][0],P[0][1],0,0,0];k=Math.min(1,u*3,(L-u)*3)}else{u=((u%(2*L))+2*L)%(2*L);if(u>L){u=2*L-u;r=-1}}
 let i=1;while(i<P.length-1&&o.S[i]<u)i++;const d=o.S[i]-o.S[i-1]||1,q=(u-o.S[i-1])/d,dx=(P[i][0]-P[i-1][0])/d,dz=(P[i][1]-P[i-1][1])/d;return[mix(P[i-1][0],P[i][0],q),mix(P[i-1][1],P[i][1],q),dx*o.v*r,dz*o.v*r,k]}
// Sog, Strudel und Wind
function sogKraft(o,t,x,z){const k=o.w?o.k*cl(.5+1.5*Math.sin(o.p+t*o.w),0,1):o.k;if(!k)return null;if(o.f)return form(o.f,x,z)>0?[Math.cos(o.a)*k,Math.sin(o.a)*k]:null;const dx=o.x-x,dz=o.z-z,d=Math.hypot(dx,dz);if(d>o.r||d<.05)return null;const e=k*(1-d/o.r)/d,q=(o.dr||0)*(1-d/o.r)/d;return[dx*e-dz*q,dz*e+dx*q]}
// Ameisen im Kreis: A = Winkel in der Kolonne, die letzte ist die Königin
function ameise(o,t,x,z){const dx=x-o.x,dz=z-o.z,d=Math.hypot(dx,dz);if(Math.abs(d-o.r)>.3)return-1;const a=Math.atan2(dz,dx);for(let i=0;i<o.A.length;i++){const e=a-o.A[i]-o.p-t*o.w;if(Math.abs(Math.atan2(Math.sin(e),Math.cos(e)))*o.r<(i===o.A.length-1?.42:.3))return i}return-1}
function schieb(o,t){const u=o.p+t*o.w;schieb.v=o.A*o.w*Math.cos(u);return o.A*Math.sin(u)}
// Flügel unten vor dem Tor?
const muehleW=(o,t)=>o.p+t*o.w,muehleZu=(o,t)=>{const w=((muehleW(o,t)%(PI/2))+PI/2)%(PI/2);return Math.min(w,PI/2-w)<.3};
const torHoch=(o,t)=>cl(.5+.95*Math.sin(o.p+t*o.w),0,1);
const tempo=p=>.55+(VMAX-.55)*Math.pow(cl(p,0,1),1.08);
const lageF=(L,b,s)=>{const l=boden(L,b.x,b.z);return s.id==='wedge'?(l==='sand'?.85:l==='rau'?.92:1):LAGE[l]||1};
function golfTempo(L,b,s,p){if(s.p){const d=Math.max(.4,s.c*p),bd=boden(L,b.x,b.z);return Math.sqrt(2*REIB[bd==='gruen'?'gruen':'bahn']*d)*1.03}const c=Math.max(2.5,s.c*lageF(L,b,s)*p);return Math.sqrt(c*L.g/Math.sin(2*s.a))}

// ---------- Vorschau: wohin rollt oder fliegt der Ball? ----------
// Minigolf: Weg bis l Einheiten, Banden inbegriffen. Golf: Flugbahn ohne Wind bis zur Landung, beim Putten der Weg auf dem Grün
function vorschau(S,dx,dz,p,k){const L=S.L,V=new Spiel(L).wie(S);V.stumm=1;V.ohne=1;V.t=S.t;V.T=[];V.leg(S.b.x,S.b.z);const P=[[S.b.x,S.b.y,S.b.z]];V.schlag(dx,dz,p,k);
 const w=L.wind,golf=L.art==='golf',putt=golf&&SCHL[k].p,B=L.baeume,fe=L.fest;if(golf){L.wind={x:0,z:0};if(!putt){L.baeume=[];L.fest=null}}
 const max=putt?6+p*12:golf?1e9:3+p*3.6;let l=0,n=0;const f=L.art==='golf'&&!putt?6:4;
 while(n++<3600){V.fein(1/240);const b=V.b;if(b.ruhe||V.fertig||V.weg)break;if(n%f===0){const q=P[P.length-1];l+=Math.hypot(b.x-q[0],b.z-q[2]);P.push([b.x,b.y,b.z]);if(l>max)break}if(golf&&!putt&&b.gelandet)break}
 if(golf){L.wind=w;L.baeume=B;L.fest=fe}return P}
// Schläger, der zum Ziel passt
function schlaegerWahl(S){const L=S.L,b=S.b,bd=boden(L,b.x,b.z),d=Math.hypot(L.loch.x-b.x,L.loch.z-b.z)+(L.platz?(L.H.w(L.loch.x,L.loch.z)-L.H.w(b.x,b.z))*.9:0);/* bergauf braucht man mehr Schläger */if(bd==='gruen'||bd==='bahn'&&d<13&&L.G.w(b.x,b.z)>-3)return 6;const tee=Math.hypot(b.x-L.start.x,b.z-L.start.z)<1;let w=5;for(let i=5;i>=(tee?0:1);i--){w=i;if(SCHL[i].c*lageF(L,b,SCHL[i])>=d*.98)break}return bd==='sand'?Math.max(w,3):w}
// Richtung, in die man vom Ball aus schauen soll
function richtung(L,x,z,weit){if(L.art==='mini'){const p=voraus(L,x,z,weit||3.6),dx=p[0]-x,dz=p[1]-z,d=Math.hypot(dx,dz);return d>.05?[dx/d,dz/d]:[0,-1]}
 const l=L.loch,d=Math.hypot(l.x-x,l.z-z);let zx=l.x,zz=l.z;if(d>100){// Zielpunkt auf der Mittellinie, etwa einen langen Schlag entfernt
  let bi=0,bd=1e9;L.P.forEach((p,i)=>{const e=Math.hypot(p[0]-x,p[1]-z);if(e<bd){bd=e;bi=i}});for(let i=bi;i<L.P.length;i++){if(Math.hypot(L.P[i][0]-x,L.P[i][1]-z)>98)break;zx=L.P[i][0];zz=L.P[i][1]}}
 const ax=zx-x,az=zz-z,e=Math.hypot(ax,az)||1;return[ax/e,az/e]}

// Golf: Schläger und Blickrichtung. Läge der gerade Schlag im Wasser oder im Aus, eine sichere Stelle vorschlagen
function rat(S){const L=S.L,b=S.b,r=richtung(L,b.x,b.z),k0=schlaegerWahl(S);if(k0===6)return{r,k:k0};const a0=Math.atan2(r[1],r[0]);
 const probe=(w,k)=>{const V=new Spiel(L);V.stumm=1;V.ohne=1;V.T=[];V.leg(b.x,b.z);V.t=S.t;V.schlag(Math.cos(w),Math.sin(w),Math.min(1,Math.hypot(L.loch.x-b.x,L.loch.z-b.z)/SCHL[k].c*.98),k);for(let i=0;i<5000&&!V.b.ruhe&&!V.fertig;i++)V.fein(1/120);return!V.fertig&&Math.hypot(V.b.x-b.x,V.b.z-b.z)<1?1e9:Math.hypot(L.loch.x-V.b.x,L.loch.z-V.b.z)};
 if(probe(a0,k0)<1e9)return{r,k:k0};let best=null;const d0=Math.hypot(L.loch.x-b.x,L.loch.z-b.z);
 for(let k=k0;k<6;k++){for(const o of[0,.1,-.1,.22,-.22,.38,-.38]){const v=probe(a0+o,k)+Math.abs(o)*20;if(v<d0-3&&(!best||v<best.v))best={v,r:[Math.cos(a0+o),Math.sin(a0+o)],k}}if(best&&k>k0)break}
 return best||{r,k:k0}}

// ---------- Level ----------
let DAT=root.GolfDaten||null;const setzeDaten=d=>{DAT=d};
const golfPar=i=>PAR3.includes(i)?3:PAR5.includes(i)?5:4;
const HAND=[]; // von Hand entworfene Minigolf-Bahnen, siehe golf-bahnen.js: HAND[n-1]()
function level(art,n,frei){
 if(art==='mini'&&!frei&&HAND[n-1]){const L=HAND[n-1]();L.n=n;L.i=((n-1)%JE)+1;L.frei=false;return L}
 const JW=art==='mini'?MW:GW,MAIN=JW.length*JE;let w,q,i=((n-1)%JE)+1;const PL=art==='golf'&&root.GolfKern.HANDG||[];
 if(!frei&&PL[n-1]){const L=PL[n-1]();L.n=n;L.i=i;L.frei=false;return L}
 if(frei){const R=wuerfel(n);w=frei.welt>=0?frei.welt:R.i(0,JW.length-1);q=[.12,.45,.85][frei.q];i=R.i(1,18)}
 else if(n<=MAIN){w=Math.floor((n-1)/JE);q=cl(w*.105+(i-1)/JE*.36,0,1);if(n<4&&art==='mini')q=(n-1)*.03}
 else{const k=n-MAIN-1;w=(Math.floor(k/3)*5+3)%JW.length;q=.55+.45*Math.abs(Math.sin(k*1.7))}
 // Minigolf ebenso: Die Weltreise spielt alle 126 handgebauten Bahnen in neuer Reihenfolge, je drei an einem Ort. Im Freien Spiel leicht = vordere, schwer = hintere Bahnen des Orts, der Reihe nach
 if(art==='mini'&&HAND.length>=MAIN){const k=n-MAIN-1,j=Math.floor(k/3),o=frei?w:(j*5+3)%JW.length,b=frei?[0,5,9][frei.q]+n%9:((Math.floor(j/JW.length)*3+k%3)*5+7)%JE,L=HAND[o*JE+b]();L.n=n;L.i=i;L.frei=!!frei;return L}
 // Freies Spiel und Weltreise auf einem handgebauten Platz: ein Loch daraus, gespiegelt oder nicht, Fahne und Wind neu
 if(PL.length>w*JE){const R=wuerfel(n+3),L=PL[w*JE+R.i(0,JE-1)]({spiegel:R()<.5,fahne:[R.z(-4,4),R.z(-4,4)],wind:[R.z(0,.6+q*2.6),R()*2*PI]});L.n=n;L.i=i;L.frei=!!frei;return L}
 const d=!frei&&DAT&&DAT[art][n-1],par=art==='golf'?golfPar(i):0;let L;
 if(d){L=art==='mini'?mini({seed:d[0],w,q}):golf({seed:d[0],w,q,par});L.par=d[1]}
 // Ohne geprüften Eintrag: Entwürfe durchgehen, bis einer taugt
 else for(let v=0;v<60;v++){const seed=(art==='mini'?1e6:2e6)+(n%1e7)*61+v;L=art==='mini'?mini({seed,w,q}):golf({seed,w,q,par});if(L.ok&&(art==='golf'||pruefe(L)))break}
 if(!L.par)L.par=2+Math.round(cl((L.weite-6)/11+L.plan.length*.35,0,3));
 L.n=n;L.i=i;L.frei=!!frei;return L}

// ---------- Rechenspieler ----------
// Einfacher Spieler: probiert Richtungen und Stärken aus und nimmt den besten Schlag; fehl = Zielfehler wie bei einem Menschen
const wert=(L,V)=>V.fertig?-5:L.FG&&!V.offen?100+L.FG.w(V.b.x,V.b.z):L.FG?L.FL.w(V.b.x,V.b.z):L.F&&L.art==='mini'?L.F.w(V.b.x,V.b.z):0;
function probeMini(S,w,p,t){const V=new Spiel(S.L).wie(S);V.stumm=1;V.T=[];V.leg(S.b.x,S.b.z);V.t=t;V.schlag(Math.cos(w),Math.sin(w),p);for(let i=0;i<3400&&!V.b.ruhe&&!V.fertig;i++)V.fein(1/240);return V}
function bestMini(S,nw,np){const L=S.L,r=richtung(L,S.b.x,S.b.z,2.5),a0=Math.atan2(r[1],r[0]);let b=null;for(let i=0;i<nw;i++){const w=a0+(i-(nw-1)/2)/(nw-1)*2.7;for(let k=0;k<np;k++){const p=(k+1)/np,V=probeMini(S,w,p,S.t),v=wert(L,V)+p*.02;if(!b||v<b.v)b={v,w,p,x:V.b.x,z:V.b.z,f:V.fertig}}}return b}
function pruefe(L){const S=new Spiel(L);for(let i=0;i<6;i++){const b=bestMini(S,25,6);if(b.f)return i+1;const vor=wert(L,S);S.leg(b.x,b.z);S.t+=3;if(vor-b.v<.4)return 0}return 0}

root.GolfKern={HAND,NAME:[],SA,ferne,stroemt,faehre,klappe,schranke,pfad,sogKraft,wurfHoch,bluetOffen,wuerfel,rauschen,Feld,form,stab,MW,GW,JE,MMAIN,GMAIN,FREI,istFrei,SCHL,BR,LR,GBR,GLR,VMAX,mini,golf,level,Spiel,vorschau,richtung,voraus,schlaegerWahl,rat,boden,schieb,muehleW,muehleZu,torHoch,tempo,golfTempo,lageF,probeMini,bestMini,pruefe,setzeDaten,golfPar,cl,mix,sst,REIB};
if(typeof module!=='undefined')module.exports=root.GolfKern;
})(typeof window!=='undefined'?window:globalThis);
