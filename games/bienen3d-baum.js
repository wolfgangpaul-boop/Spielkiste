// Bienenhof: der Honigbaum als Baumhausdorf. Unten die Orte der Imkerei, ganz oben die der Bergalm.
// Jeder gekaufte Ast wird ein bewohnter Ort mit Laub, Licht und Leben. Gebiete, die noch verschlossen sind, liegen in den Wolken.
(function(){
'use strict';
const T=THREE,C=BienenCore,M=BM,F=M.F,ST=Tal.STIL,V=(x,y,z)=>new T.Vector3(x,y,z);
let same=9;const R=()=>(same=same*16807%2147483647)/2147483647;
const glatt=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)};
// ---------- Maße: Orte winden sich um den Stamm nach oben, links, rechts, vorn ----------
const SCHRITT=104,ERST=214,ORT=C.BAUM.map((a,i)=>({x:[-146,146,0][i%3],y:ERST+i*SCHRITT,z:[34,34,104][i%3]})),KRONE=ERST+15*SCHRITT+92,GIPFEL=KRONE+210;
const mitte=y=>[Math.sin(y*.0043+.5)*15,Math.cos(y*.0036)*8],dick=y=>78*Math.exp(-y/110)*.62+64-glatt(100,GIPFEL,y)*30;
// ---------- Holz: ein gewachsener Schlauch mit Rinde, dunkel in den Furchen ----------
const HK=[0x6a4430,0xa3714a,0xcf9f6c].map(c=>new T.Color(c));
const MOOS=new T.Color(ST.schnee?0xf2f7ff:0x86b84a);
// Rinde: lange gewellte Risse und helle Kanten, nahtlos in beide Richtungen
const rinde=(()=>{const W=512,c=document.createElement('canvas');c.width=c.height=W;const g=c.getContext('2d');g.fillStyle='#e9e0d6';g.fillRect(0,0,W,W);g.lineCap='round';for(let i=0;i<150;i++){const x=R()*W,y=R()*W,l=60+R()*190,b=2+R()*7,a=R()*6,dunkel=i%3;for(const dx of[-W,0,W])for(const dy of[-W,0,W]){if(x+dx<-40||x+dx>W+40||y+dy>W+20||y+dy+l<-20)continue;g.beginPath();for(let k=0;k<=8;k++){const u=k/8,X=x+dx+Math.sin(u*4+a)*7,Y=y+dy+u*l;k?g.lineTo(X,Y):g.moveTo(X,Y)}g.strokeStyle=dunkel?'rgba(112,72,52,.34)':'rgba(255,246,226,.75)';g.lineWidth=dunkel?b:b*.7;g.stroke()}}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=1000;t.anisotropy=4;return t})();
const RINDE=new T.MeshToonMaterial({vertexColors:true,gradientMap:M.stufen,map:rinde});
function schlauch(P,r,o){o=o||{};const n=o.n||18,p=[],c=[],I=[],uv=[],q=new T.Color(),f=o.furche==null?.09:o.furche;let N=V(0,0,1);
 let lang=0;P.forEach((a,i)=>{if(i)lang+=a.distanceTo(P[i-1]);const t=P[Math.min(P.length-1,i+1)].clone().sub(P[Math.max(0,i-1)]).normalize();N=N.clone().sub(t.clone().multiplyScalar(N.dot(t))).normalize();const B=t.clone().cross(N),R0=r(i/(P.length-1),a);
  for(let k=0;k<=n;k++){const w=k/n*Math.PI*2,u=Math.sin(w*5+i*.32)*.6+Math.sin(w*9-i*.21+1)*.4,R1=R0*(1+f*u);p.push(a.x+(N.x*Math.cos(w)+B.x*Math.sin(w))*R1,a.y+(N.y*Math.cos(w)+B.y*Math.sin(w))*R1,a.z+(N.z*Math.cos(w)+B.z*Math.sin(w))*R1);
   if(u<0)q.lerpColors(HK[1],HK[0],Math.min(1,-u*1.25));else q.lerpColors(HK[1],HK[2],Math.min(1,u*1.1));const moos=glatt(.35,.8,(N.y*Math.cos(w)+B.y*Math.sin(w)))*(o.moos==null?.85:o.moos);q.lerp(MOOS,moos);c.push(q.r,q.g,q.b);uv.push(k/n*(o.um||1),lang/230);if(i&&k<n){const a0=(i-1)*(n+1)+k,b0=a0+n+1;I.push(a0,a0+1,b0,b0,a0+1,b0+1)}}});
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(I);g.computeVertexNormals();
 const no=g.attributes.normal;for(let i=0;i<P.length;i++){const a=i*(n+1),b=a+n,x=no.getX(a)+no.getX(b),y=no.getY(a)+no.getY(b),z=no.getZ(a)+no.getZ(b),l=Math.hypot(x,y,z)||1;for(const k of[a,b])no.setXYZ(k,x/l,y/l,z/l)}return g.toNonIndexed()}
const bogen=(a,b,c,n)=>Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;return V(a.x*u*u+2*b.x*u*t+c.x*t*t,a.y*u*u+2*b.y*u*t+c.y*t*t,a.z*u*u+2*b.z*u*t+c.z*t*t)});
// ---------- Laub: dunkler Kern, darüber einzelne Blätter. Das Licht fällt darauf wie auf eine runde Krone ----------
const weich=(()=>{const v=[140,140,140,165,212,212,255,255],d=new Uint8Array(32);v.forEach((x,i)=>d.set([x,x,x,255],i*4));const t=new T.DataTexture(d,8,1,T.RGBAFormat);t.needsUpdate=true;return t})();
const LAUBM=new T.MeshToonMaterial({vertexColors:true,gradientMap:weich,side:T.DoubleSide});
const TON=ST.laub?{k:new T.Color(ST.laub[1%ST.laub.length]).multiplyScalar(.62),r:new T.Color(ST.laub[1%ST.laub.length]).multiplyScalar(.42),u:ST.laub.map(c=>new T.Color(c).multiplyScalar(.84)),o:ST.laub.map(c=>new T.Color(c))}
 :ST.schnee?{k:new T.Color(0x3f8a68),r:new T.Color(0x2f6f5a),u:[0x4c9a74,0x5fa884].map(c=>new T.Color(c)),o:[0xf4f9ff,0xe4eefa,0xffffff].map(c=>new T.Color(c))}
 :{k:new T.Color(0x3f9450),r:new T.Color(0x2a7346),u:[0x4fa850,0x58b04f,0x4aa253].map(c=>new T.Color(c)),o:[0xa6d957,0xb8e262,0x97d052,0x8bc94f].map(c=>new T.Color(c))};
class Laub{constructor(){this.p=[];this.n=[];this.c=[];this.K=[]}
 blatt(x,y,z,nx,ny,nz,l,col,kipp){// Raute mit Knick, sie hängt leicht nach unten außen
  let ax=-nx*ny*.8+(R()-.5)*1.1,ay=-1+ny*ny*.6+(R()-.5)*.7,az=-nz*ny*.8+(R()-.5)*1.1;const d=ax*nx+ay*ny+az*nz;ax-=d*nx*(1-kipp);ay-=d*ny*(1-kipp);az-=d*nz*(1-kipp);const q=Math.hypot(ax,ay,az)||1;ax/=q;ay/=q;az/=q;const bx=ay*nz-az*ny,by=az*nx-ax*nz,bz=ax*ny-ay*nx,w=l*.33,h=l*.09;
  const pt=(u,v)=>[x+ax*l*u+bx*w*v+nx*h*Math.abs(v),y+ay*l*u+by*w*v+ny*h*Math.abs(v),z+az*l*u+bz*w*v+nz*h*Math.abs(v)],A=pt(-.5,0),E=pt(.5,0),L1=pt(-.24,.92),L2=pt(.16,.9),Q1=pt(-.24,-.92),Q2=pt(.16,-.9);this.p.push(...A,...L1,...L2,...A,...L2,...E,...A,...E,...Q2,...A,...Q2,...Q1);for(let i=0;i<12;i++){this.n.push(nx,ny,nz);const f=i>5?.94:1;this.c.push(col.r*f,col.g*f,col.b*f)}}
 ballen(x,y,z,rx,ry,rz,n,l){const m=Math.round(n*.52);for(const[a,b,c,k]of[[-.42,-.08,.05,.66],[.42,-.05,.1,.68],[.02,.34,-.05,.74],[-.05,-.12,.34,.62]])this.wolke(x+rx*a,y+ry*b,z+rz*c,rx*k,ry*k*1.12,rz*k,m,l);return this}
 wolke(x,y,z,rx,ry,rz,n,l){n=Math.round((n||110)*2);l=(l||24)*.8;const q=new T.Color();const g=new T.SphereGeometry(1,12,8).toNonIndexed();g.scale(rx*.9,ry*.9,rz*.9);g.translate(x,y,z);this.K.push(g);
  for(const aussen of[0,1])for(let i=0,m=aussen?n:Math.round(n*.45);i<m;i++){const yy=1-(i+.5)/m*2,s=Math.sqrt(1-yy*yy),a=i*2.39996+aussen,nx=Math.cos(a)*s,nz=Math.sin(a)*s;if(nz<-.55)continue;const k=aussen?1+(R()-.5)*.12:1.01,t=Math.max(0,Math.min(1,yy*.5+.5+(R()-.5)*.14));
   if(aussen)q.lerpColors(TON.u[i%TON.u.length],TON.o[i%TON.o.length],glatt(.12,.92,t));else q.copy(TON.r);this.blatt(x+nx*rx*k,y+yy*ry*k,z+nz*rz*k,nx,yy,nz,l*(aussen?.8+R()*.45:1.4),q,aussen?.35:.6)}return this}
 fertig(){const g=new T.BufferGeometry(),K=T.mergeGeometries(this.K.map(k=>{k.deleteAttribute('uv');return k})),n=K.attributes.position.count,kc=[];for(let i=0;i<n;i++)kc.push(TON.k.r,TON.k.g,TON.k.b);const dazu=(k,a,b)=>{const o=new Float32Array(a.length+b.length);o.set(a);o.set(b,a.length);g.setAttribute(k,new T.BufferAttribute(o,3))};
  dazu('position',K.attributes.position.array,this.p);dazu('normal',K.attributes.normal.array,this.n);dazu('color',kc,this.c);const m=new T.Mesh(g,LAUBM);m.castShadow=m.receiveShadow=true;m.userData.ohne=1;return m}}
// ---------- Leuchten: weicher Schein um Laternen und Fenster ----------
const scheinT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),v=g.createRadialGradient(32,32,2,32,32,32);v.addColorStop(0,'rgba(255,226,140,.85)');v.addColorStop(.35,'rgba(255,196,96,.32)');v.addColorStop(1,'rgba(255,180,80,0)');g.fillStyle=v;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})(),scheinM=new T.MeshBasicMaterial({map:scheinT,transparent:true,depthWrite:false,blending:2,fog:false}),scheinG=new T.PlaneGeometry(1,1);
const schein=(G,x,y,z,r)=>{const m=new T.Mesh(scheinG,scheinM);m.position.set(x,y,z);m.scale.setScalar(r*2);m.userData.ohne=1;m.renderOrder=4;G.add(m);return m};
// ---------- Himmel: unten warmes Abendlicht, oben die ersten Sterne ----------
const NACHT=C.talArt(window.STAND.tal).id==='mond';
function himmel(){const c=document.createElement('canvas'),W=512,H=1024;c.width=W;c.height=H;const g=c.getContext('2d'),v=g.createLinearGradient(0,0,0,H);(NACHT?[[0,'#0d1640'],[.45,'#1d3470'],[.8,'#35639a'],[1,'#5f93b4']]:[[0,'#27346f'],[.16,'#4a539b'],[.33,'#8d78b8'],[.5,'#e09aa8'],[.66,'#ffc18f'],[.8,'#ffdf9f'],[1,'#fff0bd']]).forEach(([a,f])=>v.addColorStop(a,f));g.fillStyle=v;g.fillRect(0,0,W,H);
 if(!NACHT){const s=g.createRadialGradient(150,H*.76,10,150,H*.76,330);s.addColorStop(0,'rgba(255,252,220,.95)');s.addColorStop(.12,'rgba(255,240,180,.6)');s.addColorStop(1,'rgba(255,220,150,0)');g.fillStyle=s;g.fillRect(0,0,W,H)}
 for(let i=0;i<150;i++){const y=Math.pow(R(),1.6)*H*(NACHT?.8:.34),r=.5+R()*1.3;g.fillStyle=`rgba(255,250,225,${(.9-y/H*(NACHT?.9:2.4))*(.4+R()*.6)})`;g.beginPath();g.arc(R()*W,y,r,0,7);g.fill()}
 for(let i=0;i<9;i++){const y=H*(.3+i*.055),x=R()*W;for(let k=0;k<7;k++){g.fillStyle=`rgba(255,${238-i*2},${225-i*4},.13)`;g.beginPath();g.ellipse(x+(k-3)*24,y-Math.sin(k/6*3.14)*9,34,11,0,0,7);g.fill()}}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(4600,4400),new T.MeshBasicMaterial({map:t,fog:false,depthWrite:false}));m.position.set(0,1060,-1500);m.renderOrder=-5;m.userData.ohne=1;return m}
// ---------- Plattform mit Dielen, Geländer und Stützen ----------
function plattform(b,r,o){for(let i=-4;i<=4;i++){const x=i*r*.222,l=Math.sqrt(Math.max(0,r*r-x*x))*2;if(l>14)b.box(r*.212,7,l,i%2?0xd9a566:0xc99254,x,-8,0,{r:0,v:.05})}b.zyl(r*.92,r*.97,7,0x8a5a34,0,-15,0,{n:16});
 for(let i=0;i<9;i++){const a=.35+i*(Math.PI*2-.7)/8+Math.PI/2+.0,x=Math.cos(a)*r*.95,z=Math.sin(a)*r*.95;if(z>r*.72)continue;b.zyl(2.6,2.2,22,0x8a5a34,x,-3,z,{n:6});if(i){const a0=.35+(i-1)*(Math.PI*2-.7)/8+Math.PI/2,x0=Math.cos(a0)*r*.95,z0=Math.sin(a0)*r*.95;if(z0<=r*.72){const l=Math.hypot(x-x0,z-z0);b.box(l,3,3,0xf0d6a0,(x+x0)/2,14,(z+z0)/2,{r:0,ry:-Math.atan2(z-z0,x-x0)})}}}}
const wimpel=(b,a,c,n)=>{const P=bogen(a,V((a.x+c.x)/2,Math.min(a.y,c.y)-22,(a.z+c.z)/2+8),c,n);P.forEach((p,i)=>{if(i){const q=P[i-1],l=p.distanceTo(q);b.box(l+1,1.8,1.8,0x6b4a3a,(p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2,{r:0,rz:Math.atan2(p.y-q.y,Math.hypot(p.x-q.x,p.z-q.z))*(p.x<q.x?-1:1),ry:p.x<q.x?Math.atan2(p.z-q.z,q.x-p.x):-Math.atan2(p.z-q.z,p.x-q.x)})}if(i&&i<n){b.zyl(2.2,2.2,4,0x5a4038,p.x,p.y-5,p.z,{n:6});b.kugel(4.6,0xffdf7a,p.x,p.y-9,p.z,{n:8,glut:1,v:0})}})};
// ---------- Was an jedem Ort steht. lebt(T,k) bewegt es, sobald der Ast gekauft ist ----------
const teil=(f)=>{const b=new M.Bau();f(b);return b.fertig()},setz=(G,o,x,y,z,k,ry)=>{o.position.set(x,y,z);o.scale.setScalar(k||1);o.rotation.y=ry||0;G.add(o);return o};
const kreisen=(G,n,r,h,k,art)=>{const L=[];for(let i=0;i<n;i++){const o=M.zeichen(art||'flink');o.scale.setScalar(k);G.add(o);L.push(o)}return z=>L.forEach((o,i)=>{const a=z*(1.1+i*.17)+i*6.283/n;o.position.set(Math.cos(a)*r,h+Math.sin(z*2.3+i*2)*9,Math.sin(a)*r*.7+8);o.rotation.y=-a-Math.PI/2+Math.PI;o.rotation.z=Math.sin(z*9+i)*.06})};
const ORTE={
 flink(G){setz(G,M.bau('stock',3),-4,0,-6,1.1);return kreisen(G,3,54,46,.42)},
 saat(G){setz(G,teil(b=>{for(const z of[-16,18]){b.box(74,13,20,0x9a663a,0,0,z,{r:2});b.box(68,4,15,0x5d3a26,0,11,z,{r:1})}}),0,0,0);for(const[k,x,z]of[['klee',-20,-16],['raps',20,-16],['mohn',-20,20],['lav',20,20]])setz(G,M.blume(k),x,12,z,.62)},
 rosa(G){setz(G,M.bau('haus',1),-6,0,-20,.62,.18);const o=setz(G,M.imkerin(F.gruen,{zopf:0xb5652f}),26,0,28,.95,.2);return z=>{o.rotation.y=.2+Math.sin(z*.9)*.4;o.position.y=Math.abs(Math.sin(z*2.6))*2.5}},
 holz(G){setz(G,M.zeichen('holz'),0,34,-4,1.12)},
 gold(G){setz(G,teil(b=>{b.zyl(24,20,8,0xe8dcc4,0,0,0,{n:14});b.zyl(13,11,20,0xf4ead6,0,8,0,{n:14});b.zyl(19,19,6,F.gold,0,27,0,{n:14})}),0,0,-4);const o=setz(G,M.zeichen('gold'),0,66,-4,1);schein(G,0,64,-18,62);return z=>{o.rotation.y=z*.9;o.position.y=66+Math.sin(z*2)*5}},
 ordnung(G){setz(G,teil(b=>{for(const[x,y,z,s]of[[-24,0,-14,26],[4,0,-20,24],[-12,20,-17,20]]){b.box(s,s*.8,s,F.holzh,x,y,z,{r:1.5});b.box(s*1.05,s*.16,s*1.05,F.holz,x,y+s*.32,z,{r:.5})}for(let i=0;i<3;i++)b.zyl(6,6,12,F.honig,-34+i*13,0,22,{n:10})}),0,0,0);const o=setz(G,M.zeichen('ordnung'),28,29,16,1.05);return z=>{o.rotation.z=Math.sin(z*4)*.2;o.position.x=28+Math.sin(z*4)*7}},
 wind(G){setz(G,teil(b=>{b.zyl(21,13,58,0xfff3da,0,0,-10,{n:12,v:.1});b.add(new T.ConeGeometry(20,24,12),F.rot,0,70,-10,{v:.1});b.box(13,20,4,0x8a5a34,0,0,10,{r:2});b.box(9,9,3,F.glas,0,34,5,{glut:1,r:1})}),0,0,0);const o=setz(G,teil(b=>{for(let i=0;i<4;i++){const a=i*Math.PI/2;b.box(40,3,3,0x8a5a34,Math.cos(a)*20,Math.sin(a)*20-1.5,0,{r:0,rz:a});b.box(30,13,2,[F.rot,F.gold,F.blau,F.weiss][i],Math.cos(a)*26-Math.sin(a)*7,Math.sin(a)*26+Math.cos(a)*7-6.5,0,{r:1,rz:a,v:0})}b.kugel(5,F.gold,0,0,3,{n:8})}),0,60,10);return z=>{o.rotation.z=z*1.7}},
 markt(G){setz(G,M.zeichen('markt'),0,30,2,1.24);const o=setz(G,M.imkerin(F.blau,{}),0,0,-22,.95);return z=>{o.position.y=5+Math.abs(Math.sin(z*2.2))*3}},
 nacht(G){setz(G,M.zeichen('nacht'),0,30,0,1.25);const h=schein(G,0,26,20,92);return z=>h.scale.setScalar(184*(1+Math.sin(z*2.2)*.06))},
 keller(G){for(const[x,y,k]of[[-24,22,.82],[24,22,.82],[0,56,.76]])setz(G,M.zeichen('keller'),x,y,-6,k)},
 duenger(G){setz(G,M.zeichen('duenger'),-18,28,-6,1.05);setz(G,M.blume('sonne'),26,0,2,.8)},
 schwarm(G){setz(G,M.bau('stock',1),0,0,-8,1);schein(G,0,46,-24,70);return kreisen(G,3,50,48,.5,'gold')},
 flink2(G){setz(G,teil(b=>{b.zyl(2.6,2.2,60,F.holzd,-30,0,-8,{n:7});for(let i=0;i<4;i++)b.box(17-i*3,13-i*2.2,3,i%2?F.weiss:F.rot,-20+i*14,50-i*.6,-8,{r:1,v:0})}),0,0,0);const o=setz(G,M.zeichen('flink2'),18,46,6,1.05);return z=>{o.position.x=16+Math.sin(z*.9)*13;o.position.y=46+Math.sin(z*1.7)*5}},
 gipfel(G){setz(G,M.zeichen('gipfel'),4,31,-4,1.2);setz(G,M.schaf(),-30,0,28,.55,.6)},
 quelle(G){setz(G,M.zeichen('quelle'),0,26,-4,1.2);const w=new T.Mesh(new T.PlaneGeometry(20,150,1,10),new T.MeshBasicMaterial({color:0x7fdcf2,transparent:true,opacity:.86}));w.userData.ohne=1;w.position.set(0,-52,44);G.add(w);const p=w.geometry.attributes.position;return z=>{for(let i=0;i<p.count;i++)p.setX(i,(i%2?1:-1)*(9+Math.sin(z*7+p.getY(i)*.09)*2.2));p.needsUpdate=true}}};
function baum(kleid){same=9;const sz=new T.Scene();sz.add(himmel());
 const so=new T.DirectionalLight(NACHT?0xbcd0ff:0xffdca6,NACHT?2.5:3.2);so.castShadow=true;so.shadow.mapSize.set(1024,1024);Object.assign(so.shadow.camera,{left:-420,right:420,top:760,bottom:-760,near:50,far:2600});so.shadow.bias=-.0006;so.shadow.normalBias=2.4;sz.add(so,so.target,new T.HemisphereLight(NACHT?0x8fa8ff:0xfff0dc,NACHT?0x4a5a90:0xd8a0b0,1.9));
 // ---------- Hügel mit Wiese ----------
 const HU=new M.Bau(),TN=ST.ton,gr=c=>new T.Color(c).multiply(new T.Color(...TN)),wiese=ST.schnee?0xeef4fb:gr(0x8fcf58);HU.kugel(900,wiese,0,-884,-60,{n:44,v:.1});const FE=new M.Bau();for(const[x,y,z,r,c]of[[-560,-250,-900,470,0x7fb573],[470,-300,-1000,560,0x8fbf80],[0,-420,-1250,700,0xb5c890],[-1400,-300,-1250,800,0xc4cc98],[1500,-280,-1250,840,0xb9c892]])FE.kugel(r,ST.schnee?0xd3e0ee:gr(c),x,y,z,{n:26,v:.1});const hu=HU.fertig(false);const fe=FE.fertig(false);fe.traverse(q=>{q.receiveShadow=false});sz.add(hu,fe);
 const boden=(x,z)=>-884+Math.sqrt(Math.max(0,810000-x*x-(z+60)**2));
 // ---------- Stamm, Wurzeln, Äste ----------
 const b=new M.Bau(),RI=[],SP=[];for(let y=-30;y<=GIPFEL-60;y+=34){const[x,z]=mitte(y);SP.push(V(x,y,z))}RI.push(schlauch(SP,(t,p)=>dick(Math.max(0,p.y)),{n:36,um:3,moos:0}));
 for(const[a,l]of[[-1.35,150],[-.62,118],[.3,104],[.95,150],[1.7,130],[2.6,110],[-2.2,120]]){const e=V(Math.sin(a)*l,0,Math.cos(a)*l*.8);e.y=boden(e.x,e.z)-10;RI.push(schlauch(bogen(V(Math.sin(a)*34,96,Math.cos(a)*34),V(Math.sin(a)*l*.6,26,Math.cos(a)*l*.5),e,9),t=>32-t*25,{n:10}))}
 const AST=(i)=>{const p=ORT[i],m=mitte(p.y-70),q=i%3;return q===2?[V(m[0],p.y-96,m[1]+30),V(m[0],p.y-58,86),V(p.x,p.y-18,p.z+16)]:[V(m[0]+Math.sign(p.x)*20,p.y-98,m[1]),V(p.x*.55,p.y-74,p.z*.6),V(p.x*1.12,p.y-19,p.z)]};
 ORT.forEach((p,i)=>{const[a,c,e]=AST(i);RI.push(schlauch(bogen(a,c,e,8),t=>25-t*13,{n:10}));if(i%3<2){const s=Math.sign(p.x);RI.push(schlauch(bogen(e.clone().add(V(-s*20,-6,-20)),V(p.x*1.5,p.y+14,-24),V(p.x*1.52,p.y+92,-34),7),t=>11-t*8,{n:7}))}});
 for(const[x,y]of[[-150,60],[150,70],[-70,150],[84,140]]){const m=mitte(KRONE-90);RI.push(schlauch(bogen(V(m[0],KRONE-150,m[1]),V(x*.5,KRONE-50,0),V(x,KRONE+y,-10),7),t=>24-t*15,{n:9}))}
 // Eine Wendeltreppe führt von Ort zu Ort
 for(let y=26,k=0;y<ORT[14].y-20;y+=12.5,k++){const a=(y-ERST)/SCHRITT/3*Math.PI*2-Math.PI/2,[mx,mz]=mitte(y),r=dick(y)+15,x=mx+Math.sin(a)*r,z=mz+Math.cos(a)*r;b.box(15,5,34,k%2?0xe0ad6c:0xcf9858,x,y,z,{r:0,ry:a,v:.05});if(k%3===0)b.zyl(1.9,1.9,20,0xf0d6a0,mx+Math.sin(a)*(r+14),y+4,mz+Math.cos(a)*(r+14),{n:5})}
 // Unten wohnt jemand: Tür und Fenster im Stamm
 const[tx,tz]=mitte(40),vz=tz+dick(40)+3;b.box(48,66,9,0x7a4a2c,tx,-4,vz-7,{r:4});b.add(new T.CylinderGeometry(24,24,9,18,1,false,-Math.PI/2,Math.PI),0x7a4a2c,tx,62,vz-7,{rx:-Math.PI/2,ry:0});b.box(36,60,8,0xc9553f,tx,0,vz-3,{r:3});b.kugel(3,F.gold,tx+11,28,vz+3,{n:8});b.kugel(10,F.glas,tx,62,vz-2,{n:14,sz:.35,glut:1});b.box(54,7,22,0xd3cabb,tx,-6,vz+6,{r:2});
 {const m=new T.Mesh(T.mergeGeometries(RI),RINDE);m.castShadow=m.receiveShadow=true;sz.add(m)}
 // Astlöcher und Pilze am Stamm
 for(const[y,w]of[[300,.5],[640,-.55],[985,.45],[1290,-.4]]){const[mx,mz]=mitte(y),r=dick(y);b.kugel(15,0x7d5236,mx+Math.sin(w)*r*.97,y,mz+Math.cos(w)*r*.97,{sx:1,sy:1.35,sz:.4,ry:w,n:12,v:0});b.kugel(10,0x3a2018,mx+Math.sin(w)*(r+3),y,mz+Math.cos(w)*(r+3),{sy:1.35,sz:.4,ry:w,n:12,v:0})}
 for(const[y,w]of[[132,-.75],[150,-.6],[118,-.55],[560,.6],[575,.75],[1110,-.65],[1126,-.5]]){const[mx,mz]=mitte(y),r=dick(y)+3,x=mx+Math.sin(w)*r,z=mz+Math.cos(w)*r;b.kugel(12,0xf0a35a,x,y,z,{sy:.42,sz:.9,n:12});b.kugel(10.5,0xfff0d0,x,y-3,z,{sy:.28,sz:.9,n:10,v:0})}
 sz.add(b.fertig());schein(sz,tx,62,vz+10,40);
 const deko=[];const blume=(k,x,z,g)=>deko.push(setz(sz,M.blume(k),x,boden(x,z)-2,z,g));for(const[k,x,z,g]of[['klee',-176,150,1.2],['raps',-222,84,1.25],['lav',186,140,1.2],['mohn',232,70,1.25],['klee',116,190,1],['korn',-108,196,1]])blume(k,x,z,g);
 // Die Tiere der Täler wohnen am Fuß des Baums
 C.TALE.filter(t=>t.tier&&C.hilft(window.STAND,t.tier)).forEach((t,i)=>{const[x,z]=[[-128,120],[128,118],[-60,176],[70,176],[190,20]][i];setz(sz,M.tier(t.tier),x,boden(x,z)+(t.tier==='hummel'?46:0),z,1.25,-Math.PI/2+(x<0?.6:-.6))});
 // ---------- Die große Krone und Laub, das immer da ist ----------
 const kr=new Laub();for(let i=0;i<19;i++){const a=i*2.4,q=Math.sqrt(i/19);kr.wolke(Math.cos(a)*q*196,KRONE+66+Math.sin(a)*q*82+(1-q)*52,(1-q)*18-34+Math.sin(i*5)*22,88+R()*20,70+R()*14,64,120,27)}kr.wolke(-196,KRONE-34,-20,66,50,50,80,25).wolke(200,KRONE-22,-20,66,50,50,80,25);sz.add(kr.fertig());
 const im=new Laub();ORT.forEach((p,i)=>{if(i%3<2){const s=Math.sign(p.x);im.ballen(p.x*1.5,p.y+96,-40,46,36,38,60,22);im.wolke(s*78,p.y+38,-56,44,34,30,46,22)}});for(let i=0;i<118;i++){const y=165+i*11.5,a=Math.sin(i*.17)*1.05,[mx,mz]=mitte(y),r=dick(y)+3;for(let k=0;k<3;k++){const w=a+(k-1)*.17+(R()-.5)*.1;im.blatt(mx+Math.sin(w)*r,y+R()*9,mz+Math.cos(w)*r,Math.sin(w),.25,Math.cos(w),18,k===1?TON.o[i%TON.o.length]:TON.u[(i+k)%TON.u.length],.5)}}sz.add(im.fertig());
 // ---------- Die Orte ----------
 const schattM=new T.MeshBasicMaterial({color:NACHT?0x33508c:0x7b6d9c});
 const E=ORT.map((p,i)=>{const a=C.BAUM[i],q=i%3,G=new T.Group(),ding=new T.Group(),fest=teil(u=>plattform(u,60)),lebt=ORTE[a.id](ding),zier=new T.Group(),s=Math.sign(p.x);G.position.set(p.x,p.y,p.z);G.add(fest,ding);
  // Laub, Blüten, Laterne und Lichterkette kommen mit dem Kauf
  const la=new Laub();if(q===2)la.ballen(-62,-24,-14,38,28,26,56,21).ballen(62,-24,-14,38,28,26,56,21);else la.ballen(s*64,-26,8,44,32,34,64,21).ballen(-s*8,-34,34,40,24,22,54,20).ballen(s*52,104,-44,58,42,40,84,23).ballen(-s*14,122,-60,50,36,36,64,23);zier.add(la.fertig());
  const u=new M.Bau();for(let k=0;k<(q===2?8:13);k++){const L=q===2?[[-62,-24,-14,38,28,26],[62,-24,-14,38,28,26]]:[[s*64,-26,8,44,32,34],[s*52,104,-44,58,42,40],[-s*8,-34,34,40,24,22]],[x,y,z,rx,ry,rz]=L[k%L.length],w=k*2.4,e=.25+.6*((k*.37)%1),X=x+Math.cos(w)*rx*e,Y=y+Math.sin(w)*ry*e,Z=z+rz*Math.sqrt(1-e*e)*1.08,c=[0xffb8d4,0xfffaf0,0xffe27a][k%3];for(let j=0;j<5;j++)u.kugel(3.7,c,X+Math.cos(j*1.257)*4.4,Y+Math.sin(j*1.257)*4.4,Z,{n:6,sz:.5,v:0});u.kugel(2.7,F.gold,X,Y,Z+1.6,{n:6,v:0})}
  const lx=q===2?-50:-s*46,lz=q===2?24:30;u.zyl(2.6,2,44,0x4a3a38,lx,0,lz,{n:7});u.box(10,12,10,0xffdf7a,lx,44,lz,{r:2,glut:1});u.add(new T.ConeGeometry(9,8,4),0x4a3a38,lx,60,lz,{ry:Math.PI/4});
  if(q<2)wimpel(u,V(-s*50,78,-20),V(s*62,84,0),6);zier.add(u.fertig());schein(zier,lx,50,lz+8,46);G.add(zier);sz.add(G);return{a,i,G,ding,zier,lebt,k:-1,b:0}});
 const krone=setz(sz,M.zeichen('krone'),0,KRONE+70,82,2);schein(sz,0,KRONE+70,70,120);
 // ---------- Wolken vor allem, was noch verschlossen ist ----------
 const wM=new T.MeshToonMaterial({color:NACHT?0x9fb4ea:0xffeef0,emissive:NACHT?0x1c2a58:0x4a3040,gradientMap:weich}),WG=new T.IcosahedronGeometry(1,3),WO=[1,2,3,4].map(g=>{const L=[];for(let i=0;i<3;i++){const p=ORT[g*3+i];for(let k=0;k<6;k++)L.push([p.x+(k-2.5)*27+(p.x?0:0),p.y-22+Math.sin(k*2.1)*7-(k%2)*8,p.z+52+(k%3)*8,20+((k*5+i)%4)*4+(k===2||k===3?9:0)])}const m=new T.InstancedMesh(WG,wM,L.length);m.frustumCulled=false;m.userData.ohne=1;sz.add(m);return{m,L,k:1,g}});
 // ---------- Bienen, Glühwürmchen und Blütenblätter in der Luft ----------
 const BI=[0,1,2,3,4,5].map(i=>{const o=M.zeichen('flink');o.scale.setScalar(.36);sz.add(o);return o}),GL=new T.InstancedMesh(scheinG,scheinM,46);GL.frustumCulled=false;GL.userData.ohne=1;GL.renderOrder=5;sz.add(GL);
 const PM=new T.MeshBasicMaterial({side:T.DoubleSide}),PB=new T.InstancedMesh(new T.CircleGeometry(4.6,6),PM,70);PB.frustumCulled=false;PB.userData.ohne=1;const pc=new T.Color(),PT=Array.from({length:70},(_,i)=>{PB.setColorAt(i,pc.set([0xffc2da,0xfffaf0,0xffe27a][i%3]));return{x:(R()-.5)*620,y:R()*GIPFEL,z:60+R()*160,v:16+R()*18,f:R()*6,b:null}});sz.add(PB);
 kleid(sz);const echt=E.map(e=>{const L=[];e.ding.traverse(q=>q.isMesh&&L.push([q,q.material]));return L}),kr0=[];krone.traverse(q=>q.isMesh&&kr0.push([q,q.material]));
 const cam=new T.PerspectiveCamera(20,1,300,6000),q=new T.Object3D(),NE=.13;let D=2600,cy=GIPFEL,zy=GIPFEL,lo=0,hi=1,weit=1,hin=null,zug=0,schub=0,H=844;
 const stell=()=>{cam.position.set(0,cy+Math.sin(NE)*D,40+Math.cos(NE)*D);cam.lookAt(0,cy,40);cam.updateMatrixWorld()};
 const ziel=s=>{const f=C.BAUM.findIndex(a=>!C.hat(s,a.id));return ORT[f<0?14:f].y+60};
 const dunkel=(L,zu)=>{for(const[m,mt]of L)if(m.userData.kontur||m.material===scheinM)m.visible=!zu;else m.material=zu?schattM:mt};
 return{sz,cam,E,
  layout(VW,VH){H=VH;cam.aspect=VW/VH;const breit=2*Math.tan(10*Math.PI/180);D=Math.max(452/cam.aspect/breit,VW>VH?900/breit:0);weit=D*breit;cam.near=D*.35;cam.far=D+3600;cam.updateProjectionMatrix();lo=weit*.5-84;hi=Math.max(lo,GIPFEL-weit*.5+weit*66/VH+12);cy=Math.max(lo,Math.min(hi,cy));stell()},
  // Beim Öffnen gleitet der Blick von der Krone herab zum nächsten Ast
  auf(s){cy=hi;hin=Math.max(lo,Math.min(hi,ziel(s)));schub=0},
  wisch(dy){hin=null;schub=0;zug=dy/H*weit;cy=Math.max(lo-40,Math.min(hi+40,cy+zug))},los(v){schub=v/H*weit},rad(d){hin=null;cy=Math.max(lo,Math.min(hi,cy-d/H*weit))},
  weg:()=>(hi-lo)/weit*H,
  feier(i){const p=ORT[i];PT.forEach((o,k)=>{if(k%2)return;o.b={x:p.x,y:p.y+40,z:p.z+70,vx:(R()-.5)*330,vy:120+R()*260,t:1.5}})},
  schritt(zeit,dt,s){if(hin!=null){cy+=(hin-cy)*Math.min(1,dt*2.1);if(Math.abs(hin-cy)<1)hin=null}else if(schub){cy+=schub*dt;schub*=Math.exp(-dt*3.2);if(Math.abs(schub)<4)schub=0}cy+=(Math.max(lo,Math.min(hi,cy))-cy)*(hin==null?Math.min(1,dt*9):0);stell();so.target.position.set(0,cy,0);so.position.set(-640,cy+880,900);
   E.forEach((e,i)=>{if(s.gold[e.a.id]&&!e.st){e.st=M.stern();e.st.scale.setScalar(.62);e.G.add(kleid(e.st));schein(e.G,0,128,6,74);if(e.an!=null)this.feier(i)}if(e.st){e.st.position.set(0,128+Math.sin(zeit*1.8+i)*4,14);e.st.rotation.y=Math.sin(zeit*1.1+i)*.7}const an=C.hat(s,e.a.id),zu=e.a.g>=s.auf;if(e.zu!==zu){e.zu=zu;dunkel(echt[i],zu)}if(e.k<0)e.k=an?1:0;if(an&&!e.an&&e.an!=null)this.feier(i);e.an=an;e.k+=((an?1:0)-e.k)*Math.min(1,dt*2.6);const v=e.k;e.zier.visible=v>.02;e.zier.scale.setScalar(Math.max(.01,v*(1+Math.sin(v*3.14)*.22)));
    if(Math.abs(e.G.position.y-cy)>weit*.5+190)return;const frei=!an&&!zu&&s.t>=C.preisA(s,e.a);e.ding.rotation.z=frei?Math.sin(zeit*6+i)*.05:0;e.ding.scale.setScalar((an?1:.94)*(1+Math.sin(v*3.14)*.25+(frei?Math.max(0,Math.sin(zeit*4))*.05:0)));if(e.lebt&&(an||!e.war)){e.lebt(zeit+i*2);e.war=1}});
   const zk=!C.reif(s);if(krone.zu!==zk){krone.zu=zk;dunkel(kr0,zk)}krone.rotation.y=Math.sin(zeit*.5)*.5;
   for(const w of WO){const z=w.g>=s.auf?1:0;w.k+=(z-w.k)*Math.min(1,dt*1.4);w.m.visible=w.k>.02;if(!w.m.visible)continue;w.L.forEach(([x,y,z,r],i)=>{q.rotation.set(0,0,0);q.position.set(x*(1.6-w.k*.6)+Math.sin(zeit*.4+i)*6,y+Math.sin(zeit*.6+i*2)*3,z);q.scale.set(r*w.k*1.25,r*w.k*.82,r*w.k*.8);q.updateMatrix();w.m.setMatrixAt(i,q.matrix)});w.m.instanceMatrix.needsUpdate=true}
   BI.forEach((o,i)=>{const a=zeit*(.5+i*.06)+i*1.9,x=Math.cos(a)*(150+i*12),z=Math.sin(a)*120+30;o.position.set(x,cy-weit*.36+weit*.72*((i*.37)%1)+Math.sin(zeit*1.3+i)*22,z+60);o.rotation.y=-a-Math.PI/2+Math.PI});
   q.rotation.set(0,0,0);for(let i=0;i<46;i++){const y=(i*197.3+zeit*(5+i%5))%GIPFEL;q.position.set(Math.sin(i*2.7+zeit*.23)*235,y,120+Math.sin(i*1.3)*90);q.scale.setScalar((7+i%4*3)*(.55+.45*Math.sin(zeit*2.2+i*1.7)));q.updateMatrix();GL.setMatrixAt(i,q.matrix)}GL.instanceMatrix.needsUpdate=true;
   PT.forEach((o,i)=>{if(o.b){const u=o.b;u.t-=dt;u.vy-=dt*330;u.x+=u.vx*dt;u.y+=u.vy*dt;if(u.t<0){o.x=u.x;o.y=u.y;o.b=null}q.position.set(u.x,u.y,u.z);q.scale.setScalar(1.7)}else{o.y-=o.v*dt;if(o.y<0)o.y=GIPFEL;q.position.set(o.x+Math.sin(zeit*.8+o.f)*26,o.y,o.z);q.scale.setScalar(1)}q.rotation.set(zeit*1.4+o.f,zeit+o.f,0);q.updateMatrix();PB.setMatrixAt(i,q.matrix)});PB.instanceMatrix.needsUpdate=true},
  ort:n=>n>14?V(0,KRONE+18,84):V(ORT[n].x,ORT[n].y-22,ORT[n].z+58),mitte:n=>n>14?V(0,KRONE+70,84):V(ORT[n].x,ORT[n].y+34,ORT[n].z)}}
Karten.baum=baum;Karten.rinde=RINDE;Karten.schein={g:scheinG,m:scheinM};
})();
