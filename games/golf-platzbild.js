// Golf: Bild der handgebauten Plätze (golf-platz.js). Hängt sich an die Bühne aus golf-welt.js und zeichnet Rasen in Schnitthöhen, Klippen, Bunker,
// Kiefern, Abschläge mit Schild, Wege, Nachbarbahnen und das Land bis zum Horizont.
(function(){
'use strict';
const T=THREE,K=GolfKern,M=GolfModelle,{Buehne,GK,bodenMat,gitter,hex,bunteSache,korn}=GolfWelt,PI=Math.PI,{cl,mix,sst,Feld}=K,P0=Buehne.prototype,zeit=M.zeit;
const C=new T.Color(),SO=[-.64,.6,.26],SL=Math.hypot(SO[0],SO[2]),SX=-SO[0]/SL,SZ=-SO[2]/SL,STEIL=SO[1]/SL; // Sonne steht tiefer, damit man die Hügel sieht
// Farben: r/r2 Wiese grün und golden, r3 hohes Gras, e Semirough, f/f2 Bahn, g/g2 Grün, s Sand, w/w2 Wasser, fe/fe2 Fels
const PK={kueste:{r:0x7ea045,r2:0xa9a552,r3:0xcdb468,e:0x64a03f,f:0x83c655,f2:0x6fb547,g:0x97dc68,g2:0x89d05c,s:0xf7eacb,k:0xd9cdb4,w:0x55c6c6,w2:0x1b6f9c,fe:0xb39c80,fe2:0x7f6a58,h:0x5fb4ea,n:0xdcecf0,li:0xfff0d0,bl:[0xffffff,0xc9a6f5,0xffe27a,0xf59ac0]}};
Object.assign(GK.kueste,{h:PK.kueste.h,n:PK.kueste.n,li:PK.kueste.li,f:PK.kueste.f,f2:PK.kueste.f2,r:PK.kueste.r,s:PK.kueste.s,w:PK.kueste.w});
// Seekiefer: schräger Stamm, flache Schirme
PB.PFL.kiefer=b=>{b.stab([0,0,0],[4,26,1],4.2,0x8a6248,{r1:3.2,n:7});b.stab([4,26,1],[1,52,-1],3.2,0x9a7052,{r1:2,n:7});b.stab([4,28,1],[20,44,5],2,0x8a6248,{r1:1.2,n:6});b.stab([3,34,0],[-15,50,-5],1.8,0x8a6248,{r1:1.1,n:6});for(const[x,y,z,r,c]of[[1,62,-1,20,0x4b8f47],[20,50,6,15,0x3f8142],[-17,56,-6,15,0x5a9e4e],[7,55,-15,13,0x3f8142],[-4,54,14,13,0x4b8f47],[4,71,2,12,0x67ab55]])b.kugel(r,c,x,y,z,{n:9,sy:.42,v:.34})};
// Fernbäume: ganz einfache Formen
const FERN={};function fernBaum(id){if(FERN[id])return FERN[id];const g=M.geo(b=>{const F=(r,c,x,y,z,sy)=>b.add(new T.IcosahedronGeometry(r,1),c,x,y,z,{sy:sy||1,v:.3});if(id==='tanne'){b.add(new T.CylinderGeometry(3,4,14,5),0x7a5540,0,7,0,{v:0});for(let i=0;i<3;i++)b.add(new T.ConeGeometry(23-i*6,32,7),i%2?0x3f9a5c:0x338a50,0,24+i*18,0,{v:.3})}else if(id==='busch'){F(13,0x4d9a42,0,8,0,.8)}else if(id==='kiefer'){b.add(new T.CylinderGeometry(2.4,4,50,5),0x8a6248,2,25,0,{v:0});F(21,0x4b8f47,0,61,0,.45);F(15,0x3f8142,18,51,5,.42);F(15,0x5a9e4e,-16,56,-5,.42)}else{b.add(new T.CylinderGeometry(3,4,36,5),id==='birke'?0xf0ece2:0x7a5540,0,18,0,{v:0});F(20,0x5fb24a,0,52,0);F(15,0x4d9f45,13,42,5);F(14,0x74c152,-12,45,-3)}});g.computeBoundingBox();return FERN[id]=g}

// ---------- Boden ----------
function bodenStoff(h,L){const dx=L.loch.x,dz=L.loch.z,l=Math.hypot(dx,dz)||1;
 const u={uR:{value:hex(h.r)},uR2:{value:hex(h.r2)},uR3:{value:hex(h.r3)},uE:{value:hex(h.e)},uF:{value:hex(h.f)},uF2:{value:hex(h.f2)},uG:{value:hex(h.g)},uG2:{value:hex(h.g2)},uS:{value:hex(h.s)},uK2:{value:hex(h.k)},uFe:{value:hex(h.fe)},uFe2:{value:hex(h.fe2)},uA:{value:new T.Vector2(-dz/l,dx/l)}};
 const FR=`#include <color_fragment>
 if(distance(vW.xz,uLoch.xy)<uLoch.z)discard;vec2 p=vW.xz;float di=distance(cameraPosition,vW),nah=smoothstep(60.,8.,di);vec3 a=ks(p,.045),b=ks(p,.011),e=ks(p,.31);
 float go=smoothstep(.42,.68,b.b*.6+a.g*.4);vec3 r=mix(uR,uR2,go);r=mix(r,uR3,smoothstep(.5,.72,a.g*.55+b.r*.2+b.b*.25)*smoothstep(-3.5,-8.,vF));r*=.84+.32*mix(.5,e.g,.35+.65*nah);r*=mix(1.,.76+.48*ks(p,1.3).r,nah);
 vec2 q=vec2(dot(p,uA),dot(p,vec2(-uA.y,uA.x)));float ra=(e.g-.5)*.45;
 vec3 c=mix(r,uE*(.9+.2*e.g)*mix(1.,.86+.28*ks(p,1.5).r,nah),smoothstep(-2.9,-2.5,vF+ra));
 float st=smoothstep(-.14,.14,sin(q.x*.95));vec3 f=mix(uF,uF2,st);f*=.96+.08*e.g;f*=mix(1.,.92+.16*ks(p,1.7).r,nah);float s1=smoothstep(-.1,.1,vF+ra*.6);c=mix(c*(1.-.14*smoothstep(-.7,.0,vF)*(1.-s1)),f,s1);
 if(vG>-1.8){vec3 g=mix(uG,uG2,.5*smoothstep(-.2,.2,sin(q.x*2.))+.5*smoothstep(-.2,.2,sin(q.y*2.)));g*=.985+.03*ks(p,1.5).r;vec3 v=mix(uF2,uF,.55)*.97;c=mix(c,v,smoothstep(-1.62,-1.5,vG));c=mix(c,g,smoothstep(-.05,.05,vG));c*=1.-.1*smoothstep(.2,0.,abs(vG));}
 float we=smoothstep(1.12,.98,vP+(e.g-.5)*.22)*step(vF,.6)*step(vG,-1.5);c=mix(c*(1.-.12*smoothstep(1.7,1.1,vP)*step(vF,.6)),uK2*(.93+.14*ks(p,.8).r),we);
 if(vS>-.9){float sr=vS+(e.g-.5)*.2;vec3 s=uS*(.95+.09*ks(p,.9).r);s*=1.+.03*sin(q.x*5.+a.g*12.);s*=mix(.82,1.06,smoothstep(0.,.9,sr));vec3 li=mix(uF2,uE,.5)*.9;c=mix(c,li,smoothstep(-.8,-.45,sr));c=mix(c,s,smoothstep(-.05,.05,sr));}
 float hh=vW.y+(e.g-.5)*.4;float sl=1.-normalize(vNormalW).y;float fz=smoothstep(.36,.46,sl+(e.g-.5)*.12)*step(vG,-1.)*step(vS,-.2)*smoothstep(1.2,.2,vF);
 float ba=.5+.5*sin(vW.y*2.6+a.g*7.+e.r*1.5);vec3 fe=mix(uFe2,uFe,ba*.65+e.g*.35)*(.8+.4*ks(p+vW.y*.7,.5).r);c=mix(c,fe,fz);
 c=mix(c,uS*(.93+.1*e.r)*mix(.72,1.,smoothstep(.0,.5,hh)),smoothstep(1.15,.8,hh)*step(vG,-1.)*(1.-fz*.8));
 c*=mix(vA,max(vA,.93),smoothstep(-.1,.2,vS));float wo=texture2D(uK,p*.0042+uT*vec2(.0011,.0005)).b;c*=mix(.88,1.04,smoothstep(.36,.58,wo));diffuseColor.rgb*=c;`;
 const at=[['F','float'],['G','float'],['S','float'],['A','float'],['P','float']],m=bodenMat(at,u,'vNormalW=normal;',FR),ob=m.onBeforeCompile;m.onBeforeCompile=s=>{ob(s);for(const k of['vertexShader','fragmentShader'])s[k]=s[k].replace('#include <common>','#include <common>\nvarying vec3 vNormalW;')};return m}
const WASSER=`#include <color_fragment>
 vec2 p=vW.xz;float t=-vT;vec2 q=p*.05+vec2(sin(p.y*.35+uT*.7),cos(p.x*.31+uT*.6))*.012;float r=texture2D(uK,q+uT*.0016).g,r2=texture2D(uK,q*2.7-uT*.003).g;vec3 c=mix(uW,uW2,smoothstep(.1,3.6,t));c+=smoothstep(.45,.85,r)*.07+smoothstep(.5,.85,r2)*.04;
 float w=.26+.16*sin(uT*1.1+p.x*.2+p.y*.17);c=mix(c,vec3(1.),smoothstep(w,w-.14,t)*.9+smoothstep(.12,.0,abs(t-.8-.4*sin(uT*.7+p.x*.13)))*.35*smoothstep(1.7,.6,t));diffuseColor=vec4(c,mix(.8,.97,smoothstep(0.,1.4,t)));`;

P0._platzbild=function(L){const h=PK[L.welt.id],G=this.lev,H=L.H,U=L.umland,R=K.wuerfel(L.seed+99),o=this.o;this.h=h;const e=[0,0];
 // Licht in den Boden rechnen: Schatten der Hügel, weiche Schatten der Bäume, Mulden dunkler
 const nx=H.nx,nz=H.nz,c=H.c,A=new Float32Array(H.a.length),hang=(gx,gz)=>cl(1-.42*(gx*SO[0]+gz*SO[2]),.72,1.24);
 for(let j=0,k=0;j<nz;j++)for(let i=0;i<nx;i++,k++){const x=H.x0+i*c,z=H.z0+j*c,y=H.a[k];H.grad(x,z,e);let s=0;const rd=Math.min(1,Math.min(i,nx-1-i,j,nz-1-j)/8);if(rd)for(let q=1;q<15;q++){const d=q*1.7,v=H.w(x-SX*d,z-SZ*d)-y-d*STEIL;if(v>s)s=v}const mu=(H.w(x+6,z)+H.w(x-6,z)+H.w(x,z+6)+H.w(x,z-6))/4-y;A[k]=hang(e[0],e[1])*(1-.36*sst(0,1.1,s)*rd)*cl(1-.055*mu*rd,.84,1.1)}
 for(const b of L.baeume){const l=b.art==='busch'?b.h*.5:b.h*.95,s={ax:b.x+SX*l*.35,az:b.z+SZ*l*.35,bx:b.x+SX*l*1.25,bz:b.z+SZ*l*1.25},r=b.r*1.25+.7,i0=Math.max(0,Math.floor((Math.min(s.ax,s.bx)-r-H.x0)/c)),i1=Math.min(nx-1,Math.ceil((Math.max(s.ax,s.bx)+r-H.x0)/c)),j0=Math.max(0,Math.floor((Math.min(s.az,s.bz)-r-H.z0)/c)),j1=Math.min(nz-1,Math.ceil((Math.max(s.az,s.bz)+r-H.z0)/c));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=K.stab(H.x0+i*c,H.z0+j*c,s)/r;if(d<1){const k=i+j*nx;A[k]=Math.min(A[k],Math.max(.58,A[k]*(1-.36*(1-d*d))))}}}
 const m=bodenStoff(h,L),att=(F,G2,S,A2,P)=>[['F',F],['G',G2],['S',S],['A',A2],['P',P]];
 // An den Rändern der Netze stammt die Richtung aus der Höhe selbst, sonst sieht man die Naht
 const naht=(g,rand)=>{const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);if(!rand(x,z))continue;const q=2.5,a=(U.h(x+q,z)-U.h(x-q,z))/(2*q),b=(U.h(x,z+q)-U.h(x,z-q))/(2*q),l=1/Math.sqrt(1+a*a+b*b);n.setXYZ(i,-a*l,l,-b*l)}};
 const lege=g=>{const q=new T.Mesh(g,m);q.receiveShadow=true;q.userData.frei=1;G.add(q);return q};
 const eps=.01,g=gitter(H,()=>true,k=>H.a[k],att(k=>L.F.a[k],k=>L.G.a[k],k=>L.S.a[k],k=>A[k],k=>L.Wg.a[k]));naht(g,(x,z)=>x<L.x0+eps||x>L.x1-eps||z<L.z0+eps||z>L.z1-eps);lege(g);
 // Umland in zwei Ringen, nach außen gröber
 const ring=(X0,Z0,X1,Z1,cc,I,fein)=>{const F=new Feld(X0,Z0,X1,Z1,cc).fuelle((x,z)=>x>I[0]&&x<I[2]&&z>I[1]&&z<I[3]?0:U.h(x,z)),aus=(x,z)=>x<I[0]-eps||x>I[2]+eps||z<I[1]-eps||z>I[3]+eps,X=k=>F.x0+(k%F.nx)*cc,Z=k=>F.z0+((k/F.nx)|0)*cc,q=20/cc;
  if(fein)for(let j=0;j<F.nz;j++)for(let i=0;i<F.nx;i++){const r=(j===0||j===F.nz-1)?i%q:0,t=(i===0||i===F.nx-1)?j%q:0,k=i+j*F.nx;if(r)F.a[k]=mix(F.a[k-r],F.a[k-r+q],r/q);else if(t)F.a[k]=mix(F.a[k-t*F.nx],F.a[k+(q-t)*F.nx],t/q)}
  const w=fein?(f=>(k,x,z)=>f(x,z)):()=>()=>-9,g=gitter(F,k=>aus(X(k),Z(k)),k=>F.a[k],[['F',w(U.F)],['G',w(U.G)],['S',w(U.S)],['A',(k,x,z)=>{F.grad(x,z,e);return x>I[0]-cc&&x<I[2]+cc&&z>I[1]-cc&&z<I[3]+cc?1:hang(e[0],e[1])}],['P',()=>9]]);
  naht(g,(x,z)=>x>I[0]-eps&&x<I[2]+eps&&z>I[1]-eps&&z<I[3]+eps||x<X0+eps||x>X1-eps||z<Z0+eps||z>Z1-eps);lege(g);return{F,aus,X,Z}};
 const W=120,f20=v=>Math.floor(v/20)*20,c20=v=>Math.ceil(v/20)*20,X0=f20(L.x0-W),Z0=f20(L.z0-W),X1=c20(L.x1+W),Z1=c20(L.z1+W);
 const mitte=ring(X0,Z0,X1,Z1,5,[L.x0,L.z0,L.x1,L.z1],1);ring(X0-360,Z0-360,X1+360,Z1+360,20,[X0,Z0,X1,Z1],0);
 // Wasser
 const wu={uW:{value:hex(h.w)},uW2:{value:hex(h.w2)}},wm=bodenMat([['T','float']],wu,'',WASSER,{transparent:true});const wasser=(F,nimm)=>{const g=gitter(F,nimm,()=>0,[['T',k=>F.a[k]]]);if(!g.attributes.position.count)return;const w=new T.Mesh(g,wm);w.receiveShadow=true;w.userData.frei=1;G.add(w)};wasser(H,k=>H.a[k]<.3);wasser(mitte.F,k=>mitte.aus(mitte.X(k),mitte.Z(k))&&mitte.F.a[k]<.6);
 if(L.kueste){const w=new T.Mesh(new T.PlaneGeometry(1800,1800).rotateX(-PI/2),bodenMat([],wu,'',`#include <color_fragment>
 vec2 p=vW.xz;float r=texture2D(uK,p*.03+vec2(sin(p.y*.1+uT*.5),cos(p.x*.1+uT*.4))*.01).g;vec3 c=uW2+uW*0.;c+=smoothstep(.45,.85,r)*.07;diffuseColor.rgb*=c;`));w.position.set(0,-.12,0);w.userData.frei=1;G.add(w)}
 this._pflanzen(L,h,R,mitte);this._abschlag(L,h);this._kulisse(L,h,R);this._flug(L,'moewe')};

// ---------- Bäume, Gras, Blumen ----------
P0._pflanzen=function(L,h,R,mi){this.wald=[];const U=L.umland,o=this.o,arten={},fern={},add=(z,b,id)=>(z[id]=z[id]||[]).push(b);for(const b of L.baeume)add(arten,b,b.art);
 const nah=K.rauschen(L.seed+12),n=[260,200,150,90][this.stufe]||150;for(let i=0;i<n*3&&(fern.n||0)<n;i++){const x=R.z(L.x0-150,L.x1+150),z=R.z(L.z0-170,L.z1+110);if(x>L.x0-3&&x<L.x1+3&&z>L.z0-3&&z<L.z1+3)continue;const y=U.h(x,z);if(y<2.4||nah(x*.03,z*.03)<-.12||U.F(x,z)>-3||U.G(x,z)>-4||U.S(x,z)>-2)continue;const id=R.w(['kiefer','kiefer','tanne','eiche','busch','busch']);const g=R.z(.9,1.4);add(fern,{x,z,k:R(),h:(id==='busch'?1.7:7)*g,r:2,y},id);fern.n=(fern.n||0)+1}delete fern.n;
 const setz=(l,fein,grob,max,mat)=>{const q=fein.boundingBox,ho=q.max.y-q.min.y,mk=(g,n)=>{const m=new T.InstancedMesh(g,M.WMAT,n);m.frustumCulled=false;m.receiveShadow=true;this.lev.add(m);return m};l.forEach(b=>{const s=b.h*1.25/ho;o.position.set(b.x,b.y-q.min.y*s-.12,b.z);o.rotation.set(0,b.k*6.28,0);o.scale.setScalar(s);o.updateMatrix();b.M=o.matrix.clone()});const F=mk(fein,Math.max(1,max)),W=mk(grob,l.length);F.castShadow=true;this.wald.push({l,F,W,max})};
 for(const id in arten)setz(arten[id],M.sache('p:'+id),fernBaum(id),Math.min(arten[id].length,46));for(const id in fern)setz(fern[id],fernBaum(id),fernBaum(id),0);
 const viele=(l,g,mat,ho,sch)=>{if(!l.length)return;const q=g.boundingBox,hh=q.max.y-q.min.y,m=new T.InstancedMesh(g,mat,l.length);l.forEach((e,i)=>{const s=ho*e[2]/hh;o.position.set(e[0],L.H.w(e[0],e[1])-q.min.y*s-.06,e[1]);o.rotation.set(0,i*2.1,0);o.scale.setScalar(s);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.receiveShadow=true;m.castShadow=!!sch;m.computeBoundingSphere();this.lev.add(m)};
 const g=[0,0],ort=(x,z)=>L.F.w(x,z)<-2.8&&L.S.w(x,z)<-1.4&&L.G.w(x,z)<-4&&L.Wg.w(x,z)>1.6&&Math.hypot(x,z)>6;
 // Felsen am Fuß der Klippen und im Wasser
 {const l=[];for(let i=0;i<900&&l.length<34;i++){const x=R.z(L.x0,L.x1),z=R.z(L.z0,L.z1),y=L.H.w(x,z);if(y<.9&&y>-2.2)l.push([x,z,R.z(.6,2)])}viele(l,M.sache('p:fels'),M.MAT,1.5,1)}
 {const l=[];for(let i=0;i<26;i++){const x=R.z(L.x0+3,L.x1-3),z=R.z(L.z0+3,L.z1-3);if(ort(x,z)&&L.H.w(x,z)>1.4&&L.NF.w(x,z)>14)l.push([x,z,R.z(.6,1.2)])}viele(l,M.sache('p:fels'),M.MAT,1.1,1)}
 for(const f of h.bl){const l=[];for(let i=0;i<9;i++){const x=R.z(L.x0+6,L.x1-6),z=R.z(L.z0+6,L.z1-6);for(let k=0;k<11;k++){const X=x+R.z(-3,3),Z=z+R.z(-2,2);if(ort(X,Z)&&L.H.w(X,Z)>1.6)l.push([X,Z,R.z(.7,1.2)])}}viele(l,bunteSache('e:margerite#'+f),M.WMAT,.62)}
 // hohes Gras: goldene Halme auf den Dünen, grüne am Rand der Bahn
 this.gras=[];this.wo=null;if(this.stufe>2)return;if(!P0.halm){const g=new T.BufferGeometry(),p=[],nn=[],cc=[];for(let i=0;i<6;i++){const a=i*1.05,r=.12,x=Math.cos(a)*r,z=Math.sin(a)*r,b=.045,hh=.62+.3*(i%3)/2;p.push(x-Math.sin(a)*b,0,z+Math.cos(a)*b,x+Math.sin(a)*b,0,z-Math.cos(a)*b,x*3.4,hh,z*3.4);for(let k=0;k<3;k++){nn.push(0,1,0);const f=k===2?1.22:.74;cc.push(f,f,f)}}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(nn,3));g.setAttribute('color',new T.Float32BufferAttribute(cc,3));
  const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.uT=zeit;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x+=(sin(uT*2.+instanceMatrix[3].x*.6+instanceMatrix[3].z*.4)*.2+.12)*position.y;');s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};P0.halm={g,m}}
 const fe=25,je=this.stufe?170:300,N=K.rauschen(L.seed+21),gr=hex(h.r).clone(),gg=hex(h.r3).clone();for(let X=L.x0;X<L.x1;X+=fe)for(let Z=L.z0;Z<L.z1;Z+=fe){const l=[];for(let i=0;i<je;i++){const x=X+R()*fe,z=Z+R()*fe;if(x>L.x1||z>L.z1)continue;const f=L.F.w(x,z);if(f>-2.9||f<-8.9&&R()<.3||N(x*.12,z*.12)<-.15&&f<-5||L.S.w(x,z)>-.7||L.G.w(x,z)>-4||L.Wg.w(x,z)<1.3||L.H.w(x,z)<1.7)continue;L.H.grad(x,z,g);if(Math.hypot(g[0],g[1])>1)continue;l.push([x,z,f])}if(l.length<5)continue;
  const m=new T.InstancedMesh(P0.halm.g,P0.halm.m,l.length);l.forEach(([x,z,f],i)=>{const u=sst(-3,-9,f),s=R.z(.8,1.25)*mix(.75,1.25,u);o.position.set(x,L.H.w(x,z)-.03,z);o.rotation.set(0,R()*6,0);o.scale.set(s,s*R.z(.8,1.25),s);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,C.copy(gr).lerp(gg,cl(u*.75+N(x*.05,z*.05)*.5,0,1)).multiplyScalar(R.z(.86,1.1)))});m.receiveShadow=true;m.computeBoundingSphere();this.lev.add(m);this.gras.push({m,x:X+fe/2,z:Z+fe/2})}};

// ---------- Abschlag: Schild mit Lochplan, Marken, Bank, Ballwäscher, Wagen ----------
const HOLZ=0x9a6236,GRUEN=0x1f5a3c,CREME=0xfffaf0;
// Plan eines Lochs, Abschlag unten: auf dem Schild am Abschlag und auf dem Knopf für den Überblick
function lochplan(g,X,Y,W,H,L){g.fillStyle='#7ea045';g.fillRect(X,Y,W,H);const ux=L.loch.x,uz=L.loch.z,l=Math.hypot(ux,uz)||1,f=H/208,k=Math.min((H-46*f)/l,1.5*f),cx=X+W/2,cy=Y+H-20*f;for(let j=0;j<H;j+=2)for(let i=0;i<W;i+=2){const b=(cy-Y-j)/k,a=(X+i-cx)/k,x=ux/l*b-uz/l*a,z=uz/l*b+ux/l*a;let q='';if(x<L.x0||x>L.x1||z<L.z0||z>L.z1){q=(L.umland&&L.umland.meer(x,z)>0)?'#3f9fc0':''}else if(L.H.w(x,z)<.05)q='#3f9fc0';else if(L.G.w(x,z)>0)q='#c4f08e';else if(L.S.w(x,z)>0)q='#fbeecb';else if(L.F.w(x,z)>0)q='#8fd45c';if(q){g.fillStyle=q;g.fillRect(X+i,Y+j,2,2)}} g.fillStyle='#e2483d';const px=cx,py=cy-l*k;g.fillRect(px-1.5,py-22,3,22);g.beginPath();g.moveTo(px,py-23);g.lineTo(px+17,py-16);g.lineTo(px,py-9);g.fill();g.fillStyle='#fffaf0';g.beginPath();g.arc(cx,cy,4.5,0,7);g.fill()}
function plan(L){const c=document.createElement('canvas');c.width=384;c.height=256;const g=c.getContext('2d'),f='800 ',s='px Spielschrift,serif';g.fillStyle='#1f5a3c';g.fillRect(0,0,384,256);g.strokeStyle='#f3e2bd';g.lineWidth=5;g.strokeRect(11,11,362,234);
 // Lochplan rechts: genau die Bahn, die davor liegt
 lochplan(g,262,24,100,208,L);
 g.fillStyle='#fffaf0';g.textAlign='center';g.textBaseline='alphabetic';g.font=f+118+s;g.fillText(L.i||L.n,136,130);g.font=f+34+s;g.fillText('Par '+L.par,136,176);g.font='700 30'+s;g.fillText(Math.round(L.lang*2)+' m',136,216);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const wagenG=M.geo?(()=>{let g;return()=>g||(g=M.geo(b=>{for(const x of[-1.15,1.15])for(const z of[-.72,.72]){b.add(new T.CylinderGeometry(.36,.36,.24,16),0x2f2a30,x,.36,z,{rx:PI/2,v:0});b.add(new T.CylinderGeometry(.17,.17,.26,10),0xe8ecf2,x,.36,z,{rx:PI/2,v:0})}b.box(3.1,.34,1.36,CREME,0,.42,0,{r:.12,v:.1});b.box(.9,.5,1.3,CREME,1.1,.62,0,{r:.16,v:.1});b.box(.1,.6,1.1,0xbfe3ee,.86,1.12,0,{r:.03,rz:.22,v:0});b.box(.8,.34,1.2,GRUEN,-.25,.76,0,{r:.1,v:.1});b.box(.2,.72,1.2,GRUEN,-.72,.95,0,{r:.08,rz:.14,v:.1});b.box(.7,.3,1.2,0x3a2a30,-1.25,.7,0,{r:.05,v:0});for(const x of[.78,-.86])for(const z of[-.6,.6])b.stab([x,.8,z],[x*.96,2.35,z],.04,0x4a4650,{n:6,v:0});b.box(2.3,.13,1.5,GRUEN,-.05,2.33,0,{r:.06,v:.05});b.ring(.2,.035,0x2f2a30,.55,1.25,-.3,{ry:PI/2,rx:.4,n:14,v:0});for(const[z,c]of[[-.3,0xe2483d],[.3,0x3f8fd6]]){b.zyl(.2,.17,.9,c,-1.25,.98,z,{n:10,v:.1});for(let i=0;i<3;i++){b.stab([-1.25+(i-1)*.09,1.7,z+(i%2-.5)*.1],[-1.3+(i-1)*.14,2.12,z+(i%2-.5)*.16],.02,0xd6dbe4,{n:4,v:0});b.kugel(.075,0xd6dbe4,-1.3+(i-1)*.14,2.14,z+(i%2-.5)*.16,{n:6,v:0})}}}))})():null;
P0._abschlag=function(L,h){const G=this.lev,c=Math.cos(L.ta),s=Math.sin(L.ta),ort=(u,v)=>[c*u-s*v,s*u+c*v],y=(x,z)=>L.H.w(x,z),sp=1;const stell=(m,u,v,dreh,tief)=>{const[x,z]=ort(u,v);m.position.set(x,y(x,z)-(tief||0),z);m.rotation.y=-L.ta+(dreh||0);m.userData.frei=1;G.add(m);return m};
 // Marken je Abschlag in dessen Farbe
 const mg=M.netz(b=>{for(const t of L.tees)for(const q of[-1,1]){const v=t.ich?1.95:1.5,x=t.x-s*v*q+c*.4,z=t.z+c*v*q+s*.4;b.kugel(.2,t.f,x,t.y+.13,z,{n:12,sy:.85,v:.15});b.zyl(.06,.06,.1,0xffffff,x,t.y+.26,z,{n:8,v:0})}});mg.userData.frei=1;G.add(mg);
 const se=L.weg.length?(()=>{const p=L.weg[3];return Math.sign(-(p[0])*s+p[1]*c)||1})():1;
 // Schild rechts oder links neben dem Abschlag, zum Spieler gedreht
 const sch=new T.Group(),gst=M.netz(b=>{for(const q of[-1,1])b.box(.16,1.9,.16,HOLZ,0,0,q*1.12,{r:.03});b.box(.18,1.5,2.28,GRUEN,0,.72,0,{r:.05,v:0});b.box(.3,.12,2.6,HOLZ,0,2.2,0,{r:.04})});sch.add(gst);const tx=plan(L),ta=new T.Mesh(new T.PlaneGeometry(2.14,1.42),new T.MeshLambertMaterial({map:tx}));ta.rotation.y=-PI/2;ta.position.set(-.1,1.47,0);ta.userData.frei=1;const alt=ta.material.dispose.bind(ta.material);ta.material.dispose=()=>{tx.dispose();alt()};this.schildT=ta;sch.add(ta);stell(sch,3.6,se*4.6,-se*.5);
 // Bank und Ballwäscher auf der anderen Seite
 stell(M.netz(b=>{for(const q of[-.8,.8]){b.box(.5,.42,.12,0x4a4650,0,0,q,{r:.03,v:0})}for(let i=0;i<3;i++)b.box(.15,.08,2.1,HOLZ,-.18+i*.18,.42,0,{r:.02});for(let i=0;i<2;i++)b.box(.07,.17,2.1,HOLZ,.32,.66+i*.24,0,{r:.02})}),-.6,-se*5.4,0,.03);
 stell(M.netz(b=>{b.zyl(.06,.06,1,0x4a4650,0,0,0,{n:8,v:0});b.box(.34,.5,.3,GRUEN,0,.86,0,{r:.07});b.kugel(.1,0xe2483d,0,1.42,0,{n:10,v:0});b.box(.03,.5,.34,CREME,.2,.3,.1,{r:.01,v:.1})}),2.6,-se*3.9,.4);
 // Golftasche neben dem Spieler
 stell(M.netz(b=>{b.zyl(.3,.24,1.05,0xe2483d,0,0,0,{n:14,rz:-.16,v:.12});b.ring(.3,.05,CREME,.17,1.03,0,{n:16,v:0});b.box(.2,.45,.36,0xb52f27,-.22,.25,0,{r:.06,v:0});for(let i=0;i<5;i++){const a=i*1.26,x=.17+Math.cos(a)*.14,z=Math.sin(a)*.14;b.stab([x,1,z],[x+.12,1.5+(i%2)*.14,z*1.3],.022,0xd6dbe4,{n:5,v:0});b.kugel(.1,i%2?0xd6dbe4:0x3a2a30,x+.13,1.54+(i%2)*.14,z*1.3,{n:7,sy:.7,v:0})}}),-1.6,-2.7,0);
 // Wagen auf dem Weg
 if(L.weg.length){const p=L.weg[4],q=L.weg[5],m=new T.Mesh(wagenG(),M.MAT);m.castShadow=m.receiveShadow=true;m.position.set(p[0],y(p[0],p[1])+.02,p[1]);m.rotation.set(0,-Math.atan2(q[1]-p[1],q[0]-p[0]),Math.atan2(y(q[0],q[1])-y(p[0],p[1]),Math.hypot(q[0]-p[0],q[1]-p[1])),'YXZ');G.add(m)}};

// ---------- Clubhaus, Brücken, Pfosten, Leuchtturm, Nachbarbahnen ----------
const clubG=()=>M.netz(b=>{const w=CREME,d=0xb5523a,g=0xbfe3ee,k=0xe8dcc2;b.box(15,1,9,0xc9bda6,0,-.8,0,{r:.1,v:.1});b.box(11,3.6,6,w,0,.2,0,{r:.08,v:.06});b.box(5,5.2,7,w,-1,.2,0,{r:.08,v:.06});
 const dach=(W,D,H,x,y,z,ry)=>b.form([[-D/2,0],[D/2,0],[0,H]],W,d,x,y,z,{ry:ry||0,v:.12});dach(12.4,7.4,2.6,-6.2,3.8,0,PI/2);dach(8.4,6.4,2.6,-1,5.4,-4.2,0);
 for(const x of[-4.6,2.4,3.8,5])for(const z of[-3.03,3.03]){b.box(.9,1.5,.08,g,x,1.4,z,{r:.03,v:0});b.box(1.1,.12,.14,k,x,1.26,z,{r:0,v:0})}for(const x of[-2.4,-1,.4])for(const y of[1,3.4])for(const z of[-3.53,3.53])b.box(.95,1.5,.08,g,x,y,z,{r:.03,v:0});
 for(const q of[-1,1]){for(const x of[-6.8,-3.4,0,3.4,6.8])b.box(.18,2.6,.18,w,x,.2,q*4.3,{r:.02,v:0});b.box(14,.18,1.7,d,0,2.8,q*3.9,{r:.03,rx:q*.12,v:.05});b.box(13.8,.08,.08,k,0,1.1,q*4.3,{r:0,v:0})}b.zyl(.07,.07,5,w,8.6,0,0,{n:8,v:0});b.form([[0,0],[2,.3],[2,1.3],[0,1.4]],.06,0xe2483d,8.6,3.5,0,{v:0});b.kugel(.14,0xffcb3d,8.6,5.05,0,{n:8,v:0});b.box(1,1.6,1,0xc9bda6,4,4.6,0,{r:.05,v:.1})});
P0._kulisse=function(L,h,R){const G=this.lev,U=L.umland,E=L.entwurf,rein=(m,x,z,y,ry,k)=>{m.position.set(x,y,z);m.rotation.y=ry||0;if(k)m.scale.setScalar(k);m.castShadow=m.receiveShadow=true;G.add(m);return m},hoch=(x,z)=>x>L.x0&&x<L.x1&&z>L.z0&&z<L.z1?L.H.w(x,z):U.h(x,z);
 if(L.haus){const q=L.haus,m=clubG();m.userData.frei=1;rein(m,q.x,q.z,q.y+.4,-q.a+PI/2+(E.haus[0]>1?.2:.9),1)}
 for(const[k,u,v]of E.sicht||[])if(k==='leucht'){const o0=u>1?1:u,[x,z,a]=L.punkt(o0,v),d=(u-o0)*L.lang,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d,g=M.sache('h:leuchtturm'),q=g.boundingBox,e=15/(q.max.y-q.min.y),y=Math.max(.4,hoch(X,Z)),f=M.netz(b=>{for(let i=0;i<7;i++)b.fels(2.6+R(),i%2?0xa8937a:0x8c7763,Math.cos(i*.9)*3.4,-.4,Math.sin(i*.9)*3.4)});f.userData.frei=1;rein(f,X,Z,y);rein(new T.Mesh(g,M.MAT),X,Z,y+(y<1?1.2:0),1,e)}
 // Pfosten für 100 und 150 Meter vor dem Grün
 const pf=M.netz(b=>{for(const[m,c]of[[50,0xe2483d],[75,0x3f8fd6]])if(L.par>3&&L.lang>m+38)for(const q of[-1,1]){const u=1-m/L.lang;let v=q*6;for(let i=0;i<24;i++){const[x,z]=L.punkt(u,v);if(L.F.w(x,z)<-.6)break;v+=q}const[x,z]=L.punkt(u,v);if(L.H.w(x,z)<1.3||Math.abs(v)>24)continue;const y=L.H.w(x,z);for(let i=0;i<4;i++)b.zyl(.09,.09,.42,i%2?c:CREME,x,y+i*.42-.05,z,{n:8,v:0});b.kugel(.12,c,x,y+1.68,z,{n:8,v:0})}
  // Harken an den Bunkern
  for(const e of L.bunker){const X=e.x+Math.cos(e.a)*(e.l+1.1),Z=e.z+Math.sin(e.a)*(e.l+1.1);if(L.H.w(X,Z)<1.3||L.G.w(X,Z)>-1)continue;const y=L.H.w(X,Z)+.1,a=e.a+1.3,x2=X+Math.cos(a)*2.2,z2=Z+Math.sin(a)*2.2,y2=L.H.w(x2,z2)+.1;b.stab([X,y,Z],[x2,y2,z2],.035,HOLZ,{n:5,v:0});b.stab([X-Math.sin(a)*.42,y,Z+Math.cos(a)*.42],[X+Math.sin(a)*.42,y,Z-Math.cos(a)*.42],.05,0x4a4650,{n:5,v:0})}
  // Fahnen der Nachbarbahnen
  for(const k of L.nb){const[x,z]=k.B,y=U.h(x,z);b.stab([x,y,z],[x,y+6,z],.12,CREME,{n:5,v:0});b.box(2.2,1.3,.1,0xffcb3d,x+1.15,y+4.6,z,{r:0,v:0})}b.box(.01,.01,.01,CREME,0,-9,0,{r:0,v:0})});pf.userData.frei=1;pf.frustumCulled=false;G.add(pf);
 for(const k of L.nb.slice(0,2)){const[x,z]=k.M;rein(new T.Mesh(wagenG(),M.MAT),x+k.r*.6,z,U.h(x+k.r*.6,z),R()*6)}
 // Brücke über den Bach, in Laufrichtung
 if(E.bruecke){const[x,z,a]=L.punkt(...E.bruecke),l=6.4,c=Math.cos(a),s=Math.sin(a),y0=L.H.w(x-c*l,z-s*l),y1=L.H.w(x+c*l,z+s*l),n=17,m=M.netz(b=>{const y=u=>mix(y0,y1,(u+1)/2)+.95*(1-u*u)+.02;for(let i=0;i<n;i++){const u=(i+.5)/n*2-1;b.box(l*2/n-.06,.14,2.3,i%2?0xb87a45:0xa56a38,u*l,y(u)-.1,0,{r:.02,rz:Math.atan2(y(u+.05)-y(u-.05),.1*l),v:.08})}for(const q of[-1.1,1.1]){for(let i=0;i<=4;i++){const u=i/4*2-1;b.box(.14,1,.14,CREME,u*l*.97,y(u)-.05,q,{r:.02,v:0})}for(let i=0;i<8;i++){const u=i/8*2-1,w=(i+1)/8*2-1;b.stab([u*l*.97,y(u)+.88,q],[w*l*.97,y(w)+.88,q],.06,CREME,{n:6,v:0})}}});m.userData.frei=1;rein(m,x,z,0,-a)}
 // Steg zur Insel
 if(E.steg){// Hängebrücke von Klippe zu Klippe
  const v=7,A=u=>{const[x,z]=L.punkt(u,v);return[x,L.H.w(x,z),z]};let u0=.1,u1=.95;while(u0<.4&&A(u0+.015)[1]>5.4)u0+=.01;while(u1>.5&&A(u1-.015)[1]>5.4)u1-=.01;const a=A(u0),e=A(u1),l=Math.hypot(e[0]-a[0],e[2]-a[2]),dx=(e[0]-a[0])/l,dz=(e[2]-a[2])/l,y=u=>mix(a[1],e[1],u)+.12-4*u*(1-u)*1.5,O=(u,q,h)=>[mix(a[0],e[0],u)-dz*q,y(u)+h,mix(a[2],e[2],u)+dx*q],m=M.netz(b=>{const n=Math.round(l/.62);for(let i=0;i<=n;i++){const u=i/n,p=O(u,0,0);b.box(.5,.12,1.9,i%2?0xb87a45:0xa56a38,p[0],p[1],p[2],{ry:-Math.atan2(dz,dx),r:.02,v:.08})}for(const q of[-.95,.95]){for(let i=0;i<14;i++)for(const h of[.05,1])b.stab(O(i/14,q,h),O((i+1)/14,q,h),.045,0xe9cd92,{n:5,v:0});for(let i=1;i<14;i++)b.stab(O(i/14,q,.05),O(i/14,q,1),.03,0xe9cd92,{n:4,v:0});for(const u of[0,1]){const p=O(u,q,0);b.box(.26,1.9,.26,HOLZ,p[0],p[1]-.4,p[2],{r:.03})}}});m.userData.frei=1;m.castShadow=true;G.add(m)}
 // Boote draußen
 this.boote=[];for(let i=0;i<60&&this.boote.length<5;i++){const x=R.z(L.x0-70,L.x1+70),z=R.z(L.z0-90,L.z1);if(U.meer(x,z)<14)continue;const g=M.sache('h:boot'),q=g.boundingBox,m=rein(new T.Mesh(g,M.MAT),x,z,-.35,R()*6,5.5/(q.max.y-q.min.y));m.userData.boot=R()*6;this.boote.push(m)}
 // Zuschauer am letzten Grün
 this.gaeste=[];if(E.gaeste)[[-9,-13,'panda'],[-5,-14.5,'loewe'],[7,-13.5,'pinguin'],[11,-10.5,'reh'],[13,5,'elefant']].forEach(([u,v,id],i)=>{const g=new M.Golfer(M.GOLFER.find(q=>q.id===id)),c=Math.cos(L.ga),s=Math.sin(L.ga),x=L.P[L.P.length-1][0]+c*u-s*v,z=L.P[L.P.length-1][1]+s*u+c*v;g.sch.visible=false;g.W.position.set(x,hoch(x,z),z);g.W.rotation.y=Math.atan2(L.loch.x-x,L.loch.z-z);g.W.scale.setScalar(.044);g.bild(.02,{steht:1});G.add(g.W);this.gaeste.push(g)})};

GolfWelt.lochplan=lochplan;
const g0=P0._golf,b0=P0.baue,z0=P0.bild;
P0._golf=function(L){this.sonne=L.platz?SO:null;this.gaeste=null;return L.platz?this._platzbild(L):g0.call(this,L)};
P0.baue=function(L){b0.call(this,L);if(L.platz){this.s.fog.near=150;this.s.fog.far=640;this.hl.intensity=1.6;this.l.intensity=2.5}else if(this.golf)this.sonne=null};
P0.bild=function(dt,B,still){if(this.golf&&this.gaeste&&this.gaeste.length&&Math.hypot(this.p.x-this.L.loch.x,this.p.z-this.L.loch.z)<70){const j=this.golfer.jubel;for(const g of this.gaeste){if(j>g.jubel)g.jubel=j;g.bild(dt,{steht:1})}}return z0.call(this,dt,B,still)};
})();
