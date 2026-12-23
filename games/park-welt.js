// Pfotenpark in 3D: Gelände, Wege, Wasser, Kamera, Tiere, Besucher und das Bauen.
// Die sechs Gebiete liegen hintereinander: Gebiet a hat seine Mitte bei z = -600·a, der Eingang liegt vorn.
(function(){
'use strict';
PM.glatt=true;
const {F,Bau,geos,netz,tier,MAT,KON,WMAT,WKON,strich,zeit,toon}=PM,{B,wild,PFL,NATUR,zuf}=PB,T=THREE,PI=Math.PI,L=600,N=6;
const R=(a,b)=>a+Math.random()*(b-a),glatt=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)},misch=(a,b,k)=>a+(b-a)*k;
const RU=[112,165],RM=[112,20],LU=[-112,150],LO=[-112,-30],RO=[112,-130],OB=[-98,-182];
const POS=[[[0,212],[112,24],[-112,132],[0,-240],[-112,-64],[114,-138]],[LU,RM,RU,LO,RO,OB],[[0,236],LO,LU,RM,RO,OB],[RU,RM,LU,LO,RO,OB],[RU,RM,LU,LO,RO,OB],[RU,LO,LU,RM,RO,OB]];
const wegX=z=>15*Math.sin(z*.0209)+5*Math.sin(z*.047+1);
const ort=(a,k)=>{const[x,z]=POS[a][k],Z=z-a*L;return[x===0?wegX(Z):x,Z]};
// ---------- Karte des Bodens: Rot = Abstand zum Weg, Grün = Abstand zum Wasser ----------
const FX=420,FZ0=360,FZ1=-(N-1)*L-420,ST=5,FW=Math.round(FX*2/ST),FH=Math.round((FZ0-FZ1)/ST);
const SEEN=[];const BACH=x=>-240+16*Math.sin(x*.017)+7*Math.sin(x*.041+2);
for(const[a,x,z,rx,rz]of[[1,-330,60,120,190],[1,340,-40,110,170],[4,-345,-120,110,130],[4,340,100,105,150],[5,345,60,100,200]])SEEN.push([x,z-a*L,rx,rz]);
function wasserAb(x,z){let d=99;if(z>-330&&z<-140)d=Math.abs(z-BACH(x))-19-3*Math.sin(x*.03);for(const[X,Z,rx,rz]of SEEN){const q=Math.hypot((x-X)/rx,(z-Z)/rz);d=Math.min(d,(q-1)*Math.min(rx,rz)*(.9+.1*Math.sin(Math.atan2(z-Z,x-X)*5)))}return d}
let WEG=null;function feld(){const D=new Float32Array(FW*FH).fill(64),W=new Uint8Array(FW*FH*4);WEG=[];const sp=(x0,z0,x1,z1,r0)=>{const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/7);for(let s=0;s<=n;s++){const t=s/n,x=misch(x0,x1,t),z=misch(z0,z1,t)+ (r0<0?Math.sin(t*PI)*5:0),i0=Math.round((x+FX)/ST),j0=Math.round((FZ0-z)/ST);for(let j=Math.max(0,j0-10);j<=Math.min(FH-1,j0+10);j++)for(let i=Math.max(0,i0-10);i<=Math.min(FW-1,i0+10);i++){const d=Math.hypot(-FX+i*ST-x,FZ0-j*ST-z)-r0a;if(d<D[j*FW+i])D[j*FW+i]=d}}};let r0a=17;
 for(let z=FZ0;z>FZ1+40;z-=12)sp(wegX(z),z,wegX(z-12),z-12,1);r0a=9;for(let a=0;a<N;a++)for(let k=0;k<6;k++){const[x,z]=ort(a,k);if(Math.abs(x)<50)continue;const q=Math.sign(x);sp(wegX(z+44),z+44,x-q*46,z+36,-1)}
 for(let j=0;j<FH;j++)for(let i=0;i<FW;i++){const n=(j*FW+i)*4;W[n]=Math.max(0,Math.min(255,(D[n/4]+20)*3.4));W[n+1]=Math.max(0,Math.min(255,(wasserAb(-FX+i*ST,FZ0-j*ST)+32)*4));W[n+3]=255}
 const t=new T.DataTexture(W,FW,FH,T.RGBAFormat);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;feld.D=D;feld.W=W;feld.t=t;return t}
// Weiche Schatten dort, wo Dinge den Boden berühren (Blau der Bodenkarte)
const KON0={},KONA=new Float32Array(FW*FH);function boeden(a){const A=KONA,v=Math.max(0,Math.round((FZ0+a*L-560)/ST)),b=Math.min(FH-1,Math.round((FZ0+a*L+780)/ST));A.fill(0,v*FW,(b+1)*FW);for(const k in KON0)for(const[x,z,r,s]of KON0[k]){const i0=Math.round((x+FX)/ST),j0=Math.round((FZ0-z)/ST),q=Math.ceil(r/ST);for(let j=Math.max(v,j0-q);j<=Math.min(b,j0+q);j++)for(let i=Math.max(0,i0-q);i<=Math.min(FW-1,i0+q);i++){const d=Math.hypot(-FX+i*ST-x,FZ0-j*ST-z)/r;if(d<1){const v=(1-d*d)*s,n=j*FW+i;if(v>A[n])A[n]=v}}}for(let n=v*FW;n<(b+1)*FW;n++)feld.W[n*4+2]=A[n]*255;feld.t.needsUpdate=true}
// Fußpunkte eines Bauwerks: ein Raster aus allen Punkten knapp über dem Boden
function fuss(b,X,Z){const S=new Set(),o=[];for(const g of b.l){const p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)<7){const x=Math.round((X+p.getX(i))/6),z=Math.round((Z+p.getZ(i))/6),k=x+','+z;if(!S.has(k)){S.add(k);o.push([x*6,z*6,13,.85])}}}return o}
const wegAb=(x,z)=>{const i=Math.round((x+FX)/ST),j=Math.round((FZ0-z)/ST);return i<0||j<0||i>=FW||j>=FH?64:feld.D[j*FW+i]};
// Weiches, nahtloses Rauschen für Flecken und Wellen
function rausch(){const n=128,d=new Uint8Array(n*n*4),q=zuf(77),G=[8,16,32].map(k=>({k,v:Array.from({length:k*k},q)}));for(let j=0;j<n;j++)for(let i=0;i<n;i++){let s=0,g=0;G.forEach(({k,v},e)=>{const x=i/n*k,y=j/n*k,a=x|0,b=y|0,u=glatt(0,1,x-a),w=glatt(0,1,y-b),h=(X,Y)=>v[(Y%k)*k+X%k],m=[.55,.3,.15][e];s+=m*misch(misch(h(a,b),h(a+1,b),u),misch(h(a,b+1),h(a+1,b+1),u),w);if(e===2)g=misch(misch(h(a,b),h(a+1,b),u),misch(h(a,b+1),h(a+1,b+1),u),w)});const p=(j*n+i)*4;d[p]=s*255;d[p+1]=g*255;d[p+3]=255}const t=new T.DataTexture(d,n,n,T.RGBAFormat);t.wrapS=t.wrapT=1000;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t}
const FARB={A:[0x93d158,0x88cd72,0x9ad468,0xeed283,0xf4fafd,0x70c45e],B:[0x84c64c,0x79c164,0x8bc95a,0xe3c26d,0xdfeef7,0x5fb550],P:[0xf3dba9,0xf4e2bd,0xece0cd,0xf3c78c,0xcfdde9,0xdfc295]};
const lin=l=>l.map(h=>{const c=new T.Color(h);return new T.Vector3(c.r,c.g,c.b)});
const WASSER=`vec3 wasserF(vec2 p,float d,float t){float n=texture2D(uN,p*.006+vec2(t*.012,t*.008)).r,m=texture2D(uN,p*.011-vec2(t*.013,-t*.006)).g;vec3 c=mix(vec3(.13,.62,.74),vec3(.06,.46,.65),smoothstep(-8.,-22.,d+(n-.5)*8.));c=mix(c,vec3(.32,.8,.84),smoothstep(-9.,-3.,d+(n-.5)*6.));c+=vec3(.2,.24,.22)*smoothstep(.58,.63,n)*smoothstep(.5,.6,m);float w=d+1.6*sin(t*1.3+p.x*.05+p.y*.04)+(n-.5)*4.;return mix(c,vec3(.95,1.,.98),smoothstep(-2.6,-1.6,w));}`;
let uN=null;
function bodenMat(){const u=bodenMat.u={uF:{value:feld()},uN:uN,uT:zeit,uA:{value:lin(FARB.A)},uB:{value:lin(FARB.B)},uP:{value:lin(FARB.P)}},m=new T.MeshLambertMaterial({color:0xffffff});m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vB;').replace('#include <begin_vertex>','#include <begin_vertex>\nvB=(modelMatrix*vec4(position,1.)).xz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec2 vB;uniform sampler2D uF,uN;uniform vec3 uA[6],uB[6],uP[6];uniform float uT;
${WASSER}`).replace('#include <color_fragment>',`
 float n=texture2D(uN,vB*.0031).r,n2=texture2D(uN,vB*.013).g,n3=texture2D(uN,vB*.031+.3).g;
 int gi=int(clamp(floor((300.-vB.y+(n-.5)*150.+(n2-.5)*26.)/600.),0.,5.));vec3 ga=uA[gi],gb=uB[gi];
 vec3 c=mix(ga,gb,smoothstep(.49,.51,n));c=mix(ga,gb,smoothstep(.36,.64,n+(n2-.5)*.3));float hal=texture2D(uN,vB*vec2(.11,.05)).g;c*=.9+.2*smoothstep(.3,.7,hal);c=mix(c,ga*vec3(1.14,1.12,.96),smoothstep(.6,.8,n3)*.55);c=mix(c,gb*.88,smoothstep(.4,.2,n2)*.5);
 vec2 q=vec2((vB.x+${FX}.)/${FX*2}.,(${FZ0}.-vB.y)/${FZ0-FZ1}.);vec4 f=texture2D(uF,clamp(q,.002,.998));
 float w=f.g*255./4.-32.;float ww=(n2-.5)*7.+(n3-.5)*3.,d=f.r*255./3.4-20.+ww;float aw=max(fwidth(d),.35);
 vec3 p=uP[gi];vec3 pc=mix(p,p*.93,smoothstep(.5,.53,n2));pc=mix(pc,p*1.05,smoothstep(.72,.75,n3)*.8);pc=mix(pc,p*.8,smoothstep(-3.6,-2.8,d));
 c=mix(c,gb*.82,smoothstep(3.6+aw,3.,d)*.85);c=mix(pc,c,smoothstep(-aw,aw,d));
 c=mix(c,mix(uP[gi],vec3(.93,.86,.68),.5),smoothstep(7.+aw,6.5,w+ww*.4));c=mix(c,c*.86,smoothstep(1.6,1.,w+ww*.4));
 float wolk=texture2D(uN,vB*.0011+vec2(uT*.004,uT*.0022)).r;c*=mix(vec3(.84,.88,.96),vec3(1.04,1.03,1.),smoothstep(.4,.56,wolk));
 c*=mix(vec3(1.),vec3(.52,.56,.66),smoothstep(0.,1.,f.b)*step(1.,w));
 if(w<1.)c=mix(wasserF(vB,w,uT),c,smoothstep(-.6,.6,w+ww*.25));
 diffuseColor.rgb=c;`)};return m}
function teichMat(){const m=new T.MeshLambertMaterial({color:0xffffff});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uN:uN,uT:zeit});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vB,vE;varying float vG;').replace('#include <begin_vertex>','#include <begin_vertex>\nvE=position.xz;vB=(modelMatrix*vec4(position,1.)).xz;vG=length(modelMatrix[0].xyz);');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vB,vE;varying float vG;uniform sampler2D uN;uniform float uT;\n'+WASSER).replace('#include <color_fragment>','diffuseColor.rgb=wasserF(vB*1.5,(length(vE)-1.)*vG*.8,uT);')};return m}
// ---------- Bewegliche Kleinteile: Staub, Herzen, Sterne, Tropfen ----------
class Teile{constructor(sz,f,mat,n){this.m=new T.InstancedMesh(f,mat,n);this.m.frustumCulled=false;this.n=n;this.l=[];this.m.count=0;this.m.setColorAt(0,new T.Color(1,1,1));this.m.castShadow=false;sz.add(this.m)}
 neu(p){if(this.l.length<this.n)this.l.push(Object.assign({x:0,y:0,z:0,vx:0,vy:0,vz:0,g:0,t:0,d:1,s0:1,s1:0,ry:0,vr:0,c:0xffffff},p))}
 bild(dt){const o=Teile.o,c=Teile.c;let i=0;this.l=this.l.filter(p=>(p.t+=dt)<p.d);for(const p of this.l){if(p.t<0)continue;p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.wo)p.x+=Math.sin(p.t*3+p.wo)*dt*9;p.ry+=p.vr*dt;const u=p.t/p.d,s=p.auf?p.s0*Math.sin(Math.min(1,u*1.25)*PI*.9+.05):p.s0+(p.s1-p.s0)*u;o.position.set(p.x,p.y,p.z);o.rotation.set(this.flug?p.ry*.8+p.x*.02:p.rx||0,p.ry,this.flug?p.ry*.6:0);o.scale.setScalar(Math.max(.001,s));o.updateMatrix();this.m.setMatrixAt(i,o.matrix);this.m.setColorAt(i,c.set(p.c));i++}
  this.m.count=i;this.m.visible=i>0;if(i){this.m.instanceMatrix.needsUpdate=true;this.m.instanceColor.needsUpdate=true}}}
// ---------- Tiere: Ort im Gehege, Teich zum Schwimmen, Eigenheiten ----------
const HEIM={fuchs:[0,1,0,24,44,20,'pirsch'],reh:[0,4,-4,24,32,20,'satz'],otter:[1,1,8,8,48,32,'rolle'],flamingo:[1,3,-6,6,44,32,'flattern'],rotpanda:[2,1,-4,34,40,14,'hoch'],panda:[2,3,2,30,36,18,'purzel'],elefant:[3,1,4,20,44,26,'dusche'],loewe:[3,3,-4,32,34,16,'bruell'],pinguin:[4,1,8,16,46,28,'rutsch'],eisbaer:[4,3,12,26,42,20,'hoch'],affe:[5,1,-6,26,32,20,'salto'],tiger:[5,3,-6,26,42,20,'pirsch']};
const TIEF={otter:9,pinguin:12,eisbaer:9,elefant:7,tiger:7,flamingo:9};
const weich=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
class Tier{constructor(w,id,baby){Object.assign(this,tier(id,baby));this.w=w;const h=HEIM[id];[this.a,this.k]=h;const[x,z]=ort(this.a,this.k);this.ox=x;this.oz=z;this.cx=x+h[2];this.cz=z+h[3];this.rx=h[4];this.rz=h[5];this.eigen=h[6];this.x=this.cx+R(-.5,.5)*this.rx;this.z=this.cz+R(-.5,.5)*this.rz;this.ry=R(-.6,.6);this.zry=this.ry;this.zust='steh';this.t=0;this.dau=R(.5,3);this.ph=R(0,6);this.blinz=R(1,4);this.p={y:0,nick:0,roll:0,kn:0,ky:0,bein:1,q:0};this.sp=0;this.lz=R(0,9);
  const v=stimme(this.id);this.tempo=v;w.sz.add(this.W);this.W.position.set(this.x,0,this.z);this.W.rotation.y=this.ry}
 weg(){this.w.sz.remove(this.W)}
 // Wassertiefe an der Stelle
 tauch(){const t=this.w.teiche[this.a+'-'+this.k];if(!t)return 0;let m=0;for(const[x,z,rx,rz]of t){const q=Math.hypot((this.x-this.ox-x)/rx,(this.z-this.oz-z)/rz);m=Math.max(m,glatt(1.02,.72,q))}return m*(TIEF[this.id]||6)}
 geh(x,z){this.zx=x;this.zz=z;this.zust='geh';this.t=0;this.dau=14}
 wahl(){const q=Math.random(),e=this.eltern;if(e&&q<.75){const a=e.ry+PI+R(-.7,.7);return this.geh(e.x+Math.sin(a)*26,e.z+Math.cos(a)*20)}
  if(q<.5){const a=R(0,6.3),r=Math.sqrt(Math.random());return this.geh(this.cx+Math.cos(a)*r*this.rx,this.cz+Math.sin(a)*r*this.rz)}
  this.t=0;if(q<.64){this.zust='steh';this.dau=R(1.5,3.5);this.zry=R(-.7,.7)}else if(q<.74){this.zust='friss';this.dau=R(2.5,4.5)}else if(q<.83&&!this.D.zwei&&this.tauch()<2){this.zust='sitz';this.dau=R(3,6);this.zry=R(-.6,.6)}else if(q<.88&&this.tauch()<2){this.zust='schlaf';this.dau=R(6,10)}else this.kunst()}
 kunst(){this.zust=this.eigen;this.t=0;this.dau={pirsch:1.5,satz:1.6,rolle:3.4,flattern:2,hoch:2.6,purzel:1.5,dusche:3.2,bruell:1.7,rutsch:1.9,salto:1.1}[this.eigen];if(this.eigen!=='rolle')this.zry=R(-.8,.8);this.sx=this.x;this.sz=this.z}
 // Angetippt: erst das eigene Kunststück, beim nächsten Mal ein Freudentanz
 antipp(){if(this.zust==='rein')return false;if(this.tipp!=null&&zeit.value-this.tipp<.45)return true;this.tipp=zeit.value;this.p.q=.2;this.p.nick=winkel(this.p.nick);if(this.zust!=='schlaf'&&(this.nr=(this.nr||0)+1)%2){this.kunst();this.herz(4)}else this.freu();return true}
 herz(n){for(let i=0;i<n;i++)this.w.herzen.neu({x:this.x+R(-10,10),y:this.hoehe()*.85+R(0,8),z:this.z+6,vy:R(26,44),vx:R(-14,14),t:-i*.11,d:R(1,1.4),s0:R(.7,1.1),auf:1,ry:R(-.4,.4)})}
 // Gefüttert: Kopf runter und kauen
 friss(){if(this.zust==='rein')return;this.zust='friss';this.t=0;this.dau=1.6;this.zry=0;this.p.q=.12;this.p.nick=winkel(this.p.nick)}
 funkeln(){for(let i=0;i<34;i++){const w=R(0,6.3),v=R(20,64);this.w.sterne.neu({x:this.x,y:this.hoehe()*.5,z:this.z,vx:Math.cos(w)*v,vz:Math.sin(w)*v*.6,vy:R(30,84),g:90,d:R(.7,1.3),s0:R(.7,1.5),s1:.1,vr:R(-6,6),c:[0xffe27a,0xffffff,0xff9fc0,0x9fe4f2][i%4]})}}
 freu(){this.zust='freu';this.t=0;this.dau=1.5;this.zry=0;const w=this.w;for(let i=0;i<7;i++)w.herzen.neu({x:this.x+R(-12,12),y:this.hoehe()*.8+R(0,10),z:this.z+6,vy:R(26,48),vx:R(-16,16),t:-i*.09,d:R(1,1.5),s0:R(.8,1.3),auf:1,ry:R(-.4,.4)})}
 hoehe(){return(this.D.hu+this.D.k[1]+22)*this.gr}
 // Ab der dritten Stufe trägt das Tier eine Blume am Ohr
 bluete(an){if(!an===!this.blume)return;if(!an){this.kopf.remove(this.blume);this.blume=null;return}const D=this.D,[ax,ay,az]=D.au;this.blume=netz(b=>{for(let i=0;i<6;i++)b.kugel(1.5,F.rosa,Math.cos(i*1.05)*2,Math.sin(i*1.05)*2,0,{n:8,sz:.5,v:0});b.kugel(1.4,F.gelb,0,0,.6,{n:8,sz:.6,v:0})});this.blume.scale.setScalar(1.25);this.blume.position.set(ax+3.4,ay+4.6,az-1.2);this.blume.rotation.set(-.25,.45,0);this.kopf.add(this.blume)}
 bild(dt){const D=this.D,p=this.p,w=this.w;if(this.zgr&&Math.abs(this.zgr-this.gr)>.0005){this.gr=weich(this.gr,this.zgr,4,dt);this.W.scale.setScalar(this.gr)}this.t+=dt;this.lz+=dt;const z={y:0,nick:0,roll:0,kn:0,ky:Math.sin(this.lz*.55)*.3+Math.sin(this.lz*.23+2)*.25,bein:1,q:0};let v=0,zu=false,dreh=0,hebe=0;const t=this.t,u=t/this.dau,kl=this.baby?1.35:1;
  switch(this.zust){
   case'geh':{const dx=this.zx-this.x,dz=this.zz-this.z,d=Math.hypot(dx,dz);if(d<4||u>1){this.zust='steh';this.t=0;this.dau=R(1,3);break}this.zry=Math.atan2(dx,dz);const f=Math.cos(Math.min(1.5,Math.abs(winkel(this.zry-this.ry))));v=this.tempo*(this.eltern&&d>40?1.7:1)*Math.max(.15,f);z.ky=Math.sin(this.lz)*.12;break}
   case'friss':z.kn=.75+Math.sin(t*7)*.1;z.nick=.07;z.ky=Math.sin(t*1.2)*.12;break;
   case'sitz':z.nick=-.5;z.y=-D.hu*.42;z.kn=.38;z.bein=.62;break;
   case'schlaf':z.y=-D.hu*.62;z.bein=.34;z.kn=.34;z.ky=.35;zu=true;z.q=Math.sin(t*1.9)*.025;if(Math.random()<dt*1.1)w.staub.neu({x:this.x+8,y:this.hoehe()*.75,z:this.z+6,vy:11,vx:5,d:1.8,s0:.35,s1:.9,c:0xffffff});break;
   case'pirsch':if(u<.5){z.y=-D.hu*.35;z.bein=.7;z.nick=.12;z.roll=Math.sin(t*16)*.05}else{const s=(u-.5)*2;hebe=Math.sin(s*PI)*20;z.nick=(s-.5)*.7;v=this.innen()?52:0}break;
   case'satz':hebe=Math.abs(Math.sin(u*PI*2))*17;z.nick=-Math.cos(u*PI*4)*.2;v=this.innen()?38:0;break;
   case'rolle':z.roll=glatt(0,.18,u)*PI*(1-glatt(.8,1,u));z.y=glatt(0,.18,u)*(1-glatt(.8,1,u))*6;dreh=1.3;z.kn=-.3;break;
   case'flattern':z.y=Math.abs(Math.sin(t*9))*3;z.kn=-.15;break;
   case'hoch':{const s=glatt(0,.16,u)*(1-glatt(.84,1,u));z.nick=-1.12*s;z.kn=1*s;z.y=6*s;z.roll=Math.sin(t*7)*.09*s;break}
   case'purzel':{const s=glatt(.12,.9,u);p.nick=s*PI*2;hebe=Math.sin(s*PI)*9;z.bein=.5;v=this.innen()?24:0;break}
   case'salto':{const s=glatt(.18,.86,u);p.nick=-s*PI*2;hebe=Math.sin(s*PI)*36;break}
   case'dusche':{const s=glatt(0,.15,u)*(1-glatt(.85,1,u));z.kn=-.75*s;z.nick=-.12*s;if(u>.2&&u<.8&&Math.random()<dt*46){const a=R(0,6.3);w.tropfen.neu({x:this.x+Math.sin(this.ry)*34*this.gr,y:this.hoehe()*.95,z:this.z+Math.cos(this.ry)*34*this.gr,vx:Math.cos(a)*R(5,26),vz:Math.sin(a)*R(5,20),vy:R(50,84),g:150,d:1.1,s0:R(.7,1.3),s1:.5,c:0x9fe4f2})}break}
   case'bruell':{const s=glatt(0,.25,u)*(1-glatt(.75,1,u));z.kn=-.5*s;z.nick=-.13*s;z.q=.08*s;z.ky=Math.sin(t*40)*.05*s;break}
   case'rutsch':{const s=glatt(0,.14,u)*(1-glatt(.84,1,u));z.nick=1.32*s;z.y=-1.5*s;z.kn=-1.05*s;v=this.innen()?72*s:0;break}
   case'freu':hebe=Math.abs(Math.sin(u*PI*3))*20*kl;dreh=u<.66?PI*2/(this.dau*.66):0;z.kn=-.2;z.q=Math.cos(u*PI*6)*.09;break;
   case'rein':{const dx=this.zx-this.x,dz=this.zz-this.z,d=Math.hypot(dx,dz);this.zry=Math.atan2(dx,dz);v=this.ruhig?this.tempo*1.7:this.hetz?Math.max(62,this.tempo*2.4):Math.max(84,this.tempo*3.1);hebe=Math.abs(Math.sin(t*9))*(this.ruhig?0:8);if(d<8){if(this.pfad.length){[this.zx,this.zz]=this.pfad.shift()}else{this.freu();this.an&&this.an()}}break}}
  if(t>this.dau&&!['geh','rein'].includes(this.zust)){if(this.zust==='purzel'||this.zust==='salto')p.nick=0;this.wahl()}
  if(dreh){this.ry+=dreh*dt}else{const d=winkel(this.zry-this.ry);this.ry+=Math.max(-4.5*dt,Math.min(4.5*dt,d*(1-Math.exp(-7*dt))*1.2))}
  this.sp=weich(this.sp,v,9,dt);this.x+=Math.sin(this.ry)*this.sp*dt;this.z+=Math.cos(this.ry)*this.sp*dt;
  this.ph+=dt*(this.sp*.34/(this.gr*(D.hu>20?1.35:1))+(this.sp<1?0:1.2));const g=Math.min(1,this.sp/14),S=Math.sin(this.ph),ti=this.tauch(),nass=ti>3;
  if(nass&&g>.3&&Math.random()<dt*7)w.tropfen.neu({x:this.x+R(-7,7),y:3,z:this.z+R(-7,7),vy:R(12,26),vx:R(-12,12),vz:R(-9,9),g:90,d:.55,s0:R(.5,.9),s1:.2,c:0xdff8ff});
  for(const k of['nick','roll','kn','ky','bein','y','q'])if(!((this.zust==='purzel'||this.zust==='salto')&&k==='nick'))p[k]=weich(p[k],z[k],k==='roll'?12:9,dt);
  const atem=Math.sin(this.lz*2.4)*.014,lauf=D.watschel?0:Math.abs(S)*1.5*g;
  this.W.position.set(this.x,hebe+(nass?Math.sin(this.lz*2)*.7:0)-ti*this.gr,this.z);this.W.rotation.y=this.ry;
  this.K.position.y=D.hu+p.y+lauf;this.K.rotation.set(p.nick,0,p.roll+(D.watschel?S*.16*g:S*.035*g));this.K.scale.set(1+atem+p.q*.6,1-atem+p.q,1+atem);
  this.kopf.rotation.set(p.kn+S*.05*g-(this.zust==='geh'?.03:0),p.ky,Math.sin(this.lz*.8)*.05);
  const spr=this.w.wink&&this.zust==='steh'?0:0;this.schwanz.rotation.set(spr+Math.sin(this.lz*1.7)*.07,Math.sin(this.lz*(this.zust==='freu'?15:g>.2?6.5:2.6))*(this.id==='elefant'?.3:.34),0);
  this.blinz-=dt;if(this.blinz<-.13)this.blinz=R(1.6,4.6);const au=zu?.1:this.blinz<0?Math.max(.1,Math.abs(this.blinz+.065)/.065):1;this.augen.scale.y=weich(this.augen.scale.y,au,40,dt);
  this.beine.forEach((b,i)=>{const s=(i%2?1:-1)*(i>1?-1:1);b.rotation.x=S*s*.62*g+(hebe>3&&!D.zwei?(i>1?.7:-.7)*Math.min(1,hebe/12):0);b.scale.y=p.bein;b.position.y=D.hu+(D.zwei?0:p.y*.35);if(D.zwei&&this.id==='flamingo'&&i===1){const e=this.zust==='steh'||this.zust==='sitz'?1:0;this.ein=weich(this.ein||0,e,5,dt);b.rotation.x-=this.ein*1.25;b.scale.y=1-this.ein*.35}});
  if(this.zust==='hoch'){const s=-p.nick/1.12;this.beine[0].position.y=D.hu+15*s;this.beine[1].position.y=D.hu+15*s;this.beine[0].rotation.x=this.beine[1].rotation.x=-1.9*s+Math.sin(t*9)*.25*s;this.beine[0].position.z=this.beine[1].position.z=D.bv*(1-.45*s);this.vz=1}else if(this.vz){this.vz=0;this.beine[0].position.z=this.beine[1].position.z=D.bv}
  if(this.fluegel)this.fluegel.forEach((f,i)=>{const q=i?1:-1;f.rotation.z=q*(this.zust==='flattern'||this.zust==='freu'||this.zust==='rein'?.75+Math.sin(this.lz*24)*.7:this.zust==='rutsch'?1.1:.12+.05*Math.sin(this.lz*2)+.2*g)})}
 innen(){return Math.hypot((this.x+Math.sin(this.ry)*14-this.cx)/(this.rx+6),(this.z+Math.cos(this.ry)*14-this.cz)/(this.rz+6))<1}}
const stimme=id=>({fuchs:26,reh:25,otter:26,flamingo:17,rotpanda:18,panda:15,elefant:15,loewe:19,pinguin:14,eisbaer:16,affe:27,tiger:21})[id];
const winkel=a=>{a=(a+PI)%(PI*2);if(a<0)a+=PI*2;return a-PI};
// ---------- Besucher auf den Wegen ----------
const HAUT=[0xffd9b8,0xf0bd92,0xc98d62,0x8f5e40],HAAR=[0x5a3825,0x2f2428,0xe0ae52,0xb5532a,0x8b6a4a],KLEID=[0xe2483d,0x3f8fd6,0xffc93c,0x5bb04a,0xf0568f,0x9a6fd8,0xf58a33,0x35b5a6];
// Alle Menschen in wenigen Zeichenaufrufen. l = Spaziergänger, st = Statisten, die eine Szene führt.
class Leute{constructor(w){this.w=w;const n=this.max=100,f=(fn,k)=>{const b=new Bau();fn(b);const q=geos(b,2),a=new T.InstancedMesh(q.g,MAT,n);a.castShadow=true;a.frustumCulled=false;a.setColorAt(0,new T.Color());w.sz.add(a);let c=null;if(q.k&&k){c=new T.InstancedMesh(q.k,KON,n);c.instanceMatrix=a.instanceMatrix;c.instanceColor=a.instanceColor;c.frustumCulled=false;w.sz.add(c)}return{a,c}};
  this.r=f(b=>{b.dreh([[0,0],[6.2,0],[6.4,3],[4.6,12],[2.6,14.4],[0,14.4]],0xffffff,0,8,0,{n:11,v:.12})},1);
  this.arm=[-1,1].map(()=>f(b=>{b.stab([0,0,0],[0,-8,0],1.55,0xffffff,{n:6,v:0});b.kugel(1.7,0xffe2c8,0,-8.6,0,{n:6,v:0})}));
  this.h=f(b=>{b.kugel(7.2,0xffffff,0,28,0,{n:12,v:.06})},1);this.g=f(b=>{for(const q of[-1,1])b.kugel(1.05,0x2a1a1c,q*2.7,28.4,6.6,{n:6,sy:1.3,v:0})});
  this.hr=f(b=>{b.kugel(7.7,0xffffff,0,29.6,-1.4,{n:11,sy:.9,v:.12});b.kugel(3.4,0xffffff,0,35.4,-2.4,{n:7});for(const q of[-1,1])b.kugel(2.6,0xffffff,q*6.4,30.4,1.6,{n:6})},1);
  this.b=[-1,1].map(q=>f(b=>{b.zyl(1.9,1.8,9,0x4a5a86,0,-9,0,{n:7,v:0});b.kugel(2.3,0x5a3a2a,0,-8.6,1,{n:7,sy:.6,sz:1.3})}));
  this.ba=f(b=>{b.kugel(6.6,0xffffff,0,50,0,{n:11,sy:1.16,v:.15});b.stab([0,43,0],[0,17,0],.32,0xfffaf0,{n:4})},1);this.l=[];this.st=[];this.nr=0;this.alle=[this.r,this.h,this.g,this.hr,this.ba,...this.b,...this.arm]}
 neu(o){const i=this.nr++;return Object.assign({x:0,y:0,z:0,ry:0,s:0,d:1,v:0,ph:R(0,6),halt:0,gr:1,ba:false,geh:0,sitz:0,lieg:0,arme:null,kl:KLEID[(i*3+1)%8],ha:HAUT[i%4],hr:HAAR[(i*2)%5],bf:KLEID[(i*5+2)%8]},o)}
 statist(o){const p=this.neu(o);p.fest=true;this.st.push(p);this.frisch=true;return p}
 ohne(p){const i=this.st.indexOf(p);if(i>=0){this.st.splice(i,1);this.frisch=true}}
 // Angetippt: winken, jubeln, drehen, verbeugen oder tanzen, nie zweimal dasselbe
 stups(p){const alt=p.re&&p.re.art;if(p.re&&p.re.t<.4)return;let a=0;if(!p.sitz&&!p.lieg)do a=Math.random()*5|0;while(a===alt);p.re={art:a,t:0,d:[1.9,1.7,1.5,1.9,2.4][a]};if(!p.fest){p.halt=p.re.d+.3;p.blick=0;p.jubel=false}for(let i=0;i<3;i++)this.w.herzen.neu({x:p.x+R(-6,6),y:p.y+40*p.gr,z:p.z+3,vy:R(22,34),vx:R(-10,10),t:-i*.12,d:1.1,s0:R(.6,.9),auf:1});if(a===1||a===4)for(let i=0;i<10;i++){const w=R(0,6.3);this.w.sterne.neu({x:p.x,y:p.y+24,z:p.z,vx:Math.cos(w)*R(14,34),vz:Math.sin(w)*R(8,20),vy:R(26,56),g:80,d:R(.6,1),s0:R(.6,1.1),s1:.1,vr:R(-6,6),c:[0xffe27a,0xffffff,0xff9fc0,0x9fe4f2][i%4]})}}
 // Was die Reaktion an der Haltung ändert, die Szene dahinter läuft weiter
 regung(p,dt){const e=p.re;e.t+=dt;const u=e.t/e.d,t=e.t;if(u>=1){p.re=null;return null}const g=glatt(0,.14,u)*(1-glatt(.84,1,u)),r={g,y:0,ry:0,nick:0,kipp:0,arme:[.3,.3]};
  if(e.art===0){r.arme=[.3,2.7+Math.sin(t*13)*.38];r.y=Math.abs(Math.sin(t*6.5))*(p.sitz||p.lieg?2:6);r.kipp=-.12}
  else if(e.art===1){r.arme=[2.7+Math.sin(t*15)*.25,2.7-Math.sin(t*15)*.25];r.y=Math.abs(Math.sin(u*PI*3))*20}
  else if(e.art===2){r.arme=[1.6,1.6];r.ry=glatt(.05,.9,u)*PI*4;r.y=Math.sin(u*PI)*13}
  else if(e.art===3){r.nick=.6*Math.sin(Math.min(1,u*1.1)*PI);r.arme=[-.5,1.3]}
  else{r.kipp=Math.sin(t*8)*.3;r.y=Math.abs(Math.sin(t*8))*8;r.arme=[1.5+Math.sin(t*8)*1.1,1.5-Math.sin(t*8)*1.1];r.ry=Math.sin(t*4)*.4}return r}
 anzahl(n,bis){this.bis=bis;n=Math.min(18,n);while(this.l.length>n)this.l.pop();while(this.l.length<n){const i=this.l.length;this.l.push(this.neu({z:R(300,bis+60),s:R(-9,9),d:Math.random()<.5?1:-1,v:R(13,21),gr:i%4===3?.72:R(.92,1.06),m:0,tz:null,zry:0}));this.l[i].x=wegX(this.l[i].z)}this.frisch=true}
 farben(P){const c=Teile.c,s=(q,i,h)=>{q.a.setColorAt(i,c.set(h))};let b=0;P.forEach((p,i)=>{s(this.r,i,p.kl);s(this.arm[0],i,p.kl);s(this.arm[1],i,p.kl);s(this.h,i,p.ha);s(this.g,i,0xffffff);s(this.hr,i,p.hr);this.b.forEach(q=>s(q,i,0xffffff));if(p.ba)s(this.ba,b++,p.bf)});for(const q of this.alle)q.a.instanceColor.needsUpdate=true;this.frisch=false;this.n=P.length;this.nb=b}
 // Besucher gehen auf dem Weg bis zu einem Gehege, stellen sich an den Zaun, schauen dem Tier zu und ziehen dann weiter
 ziel(p){const w=this.w,kz=w.z,l=w.tiere.filter(t=>!t.baby&&t.a*-1*L>kz-900&&Math.abs(t.oz-p.z)>6&&t.oz>this.bis-120&&Math.abs(t.oz-kz)<620&&this.l.reduce((n,q)=>n+(q!==p&&q.g&&q.g.t===t?1:0),0)<5);p.g=null;if(l.length&&Math.random()<.8){const t=l[Math.random()*l.length|0],s=-Math.sign(t.ox);let a=0,X=0,Z=0;for(let v=0;v<9;v++){a=R(-.35,1.25);X=t.ox+s*Math.cos(a)*R(65,70);Z=t.oz+6+Math.sin(a)*R(57,62);if(!this.l.some(q=>q!==p&&q.g&&Math.hypot(q.g.x-X,q.g.z-Z)<11))break}p.g={t,x:X,z:Z};p.tz=t.oz+42;p.m=0}else{p.m=0;p.tz=Math.max(this.bis,Math.min(320,kz+R(-380,300)))}}
 lauf(p,x,z,dt){const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d<2.5)return true;const s=Math.min(d,p.v*dt);p.x+=dx/d*s;p.z+=dz/d*s;p.ph+=s*.42;p.geh=1;p.zry=Math.atan2(dx,dz);return false}
 wege(p,dt){p.arme=null;p.hopp=0;p.geh=0;p.kipp=0;
  // Wer weit aus dem Bild ist, taucht am Rand wieder auf, damit überall Leute sind
  if(Math.abs(p.z-this.w.z)>680&&this.w.z<330){p.z=Math.max(this.bis,Math.min(320,this.w.z+(Math.random()<.5?-1:.9)*R(400,560)));p.x=wegX(p.z)+p.s;p.g=null;p.tz=null;p.m=0}
  if(p.halt>0){p.halt-=dt;p.zry=p.blick}
  else if(p.tz==null)this.ziel(p);
  else if(p.m===0){const dz=p.tz-p.z;if(Math.abs(dz)<3){if(p.g)p.m=1;else{p.halt=R(1,3);p.blick=R(-.8,.8);p.tz=null}}else{const s=Math.sign(dz)*Math.min(Math.abs(dz),p.v*dt);p.z+=s;p.ph+=Math.abs(s)*.42;p.geh=1;p.x=weich(p.x,wegX(p.z)+p.s+(p.weg||0),3,dt);p.zry=dz>0?0:PI}}
  else if(p.m===1){if(this.lauf(p,p.g.x,p.g.z,dt)){p.m=2;p.schau=R(9,20);p.gest=0;p.gt=R(.5,2)}}
  else if(p.m===2){const t=p.g.t;p.schau-=dt;p.gt-=dt;p.zry=Math.atan2(t.x-p.x,t.z-p.z);if(!this.w.tiere.includes(t))p.schau=0;const los=t.zust==='freu'||t.zust===t.eigen;
   if(p.gt<0){p.gest=los?1:Math.random()*4|0;p.gt=p.gest?R(1.6,3):R(1.5,4);p.g0=p.gt;p.blitz=0}
   if(p.gest===1){p.arme=[2.6+Math.sin(p.gt*12)*.3,2.6-Math.sin(p.gt*12)*.3];p.hopp=Math.abs(Math.sin(p.gt*6))*5}
   else if(p.gest===2){p.arme=[.2,1.55+Math.sin(p.gt*5)*.12];p.kipp=-.05}
   else if(p.gest===3){p.arme=[1.95,1.95];if(!p.blitz&&p.gt<p.g0*.5){p.blitz=1;this.w.sterne.neu({x:p.x+Math.sin(p.ry)*9,y:p.y+25*p.gr,z:p.z+Math.cos(p.ry)*9,d:.22,s0:2.6,s1:.4,c:0xffffff})}}
   if(p.schau<0)p.m=3}
  else if(this.lauf(p,wegX(p.g.t.oz+42)+p.s,p.g.t.oz+42,dt)){p.g=null;p.tz=null}
  p.ry+=winkel(p.zry-p.ry)*(1-Math.exp(-6*dt));p.y=this.w.bruecke&&Math.abs(p.z+240)<48&&Math.abs(p.x-wegX(p.z))<20?15*(1-((p.z+240)/48)**2)+5:0}
 bild(dt){const al=this.w.alltag;this.l.forEach((p,i)=>{if(al&&al.heimweg(p,i,dt))return;this.wege(p,dt);if(al)al.gast(p,dt)});const P=this.l.concat(this.st).slice(0,this.max);if(this.frisch||P.length!==this.n)this.farben(P);const o=Teile.o,M=Leute.M;let bi=0;P.forEach((p,i)=>{const e=p.re?this.regung(p,dt):null,S=Math.sin(p.ph)*p.geh*(e?1-e.g:1),y=p.y+(p.hopp||0)+Math.abs(S)*1.1-(p.sitz?4.5*p.gr:0)+(e?e.y*e.g*p.gr:0),ry=e&&!p.sitz&&!p.lieg?p.ry+winkel(-p.ry)*e.g+e.ry:p.ry;
   o.position.set(p.x,y,p.z);o.rotation.set((p.lieg||0)+(e?e.nick*e.g:0),ry,S*.05+(p.kipp||0)+(e?e.kipp*e.g:0),'YXZ');o.scale.setScalar(p.gr*(e?1+.28*e.g:1)*(p.weg0==null?1:Math.max(.001,p.weg0))*(al&&p.alltag?Math.max(.001,al.da):1));o.updateMatrix();for(const q of[this.r,this.h,this.g,this.hr])q.a.setMatrixAt(i,o.matrix);if(p.ba)this.ba.a.setMatrixAt(bi++,M.copy(o.matrix).multiply(M2.makeTranslation(7.5,-2+Math.sin(p.ph*.5+i)*1.2,1)));
   this.b.forEach((b,k)=>{M2.makeRotationX(p.sitz?-1.45:S*(k?1:-1)*.75);M2.setPosition((k?1:-1)*2.7,9.4,p.sitz?2:0);b.a.setMatrixAt(i,M.copy(o.matrix).multiply(M2))});
   this.arm.forEach((b,k)=>{const q=k?1:-1,w0=p.arme?p.arme[k]:S*q*-.6,w=e?w0+(e.arme[k]-w0)*e.g:w0;E1.set(-w,0,q*((p.arme||e)&&w>1.8?.3:.42),'XYZ');M2.makeRotationFromEuler(E1);M2.setPosition(q*4.2,19.6,0);b.a.setMatrixAt(i,M.copy(o.matrix).multiply(M2))})});
  for(const q of this.alle){const n=q===this.ba?bi:P.length;q.a.count=n;if(q.c)q.c.count=n;q.a.instanceMatrix.needsUpdate=true}}}
const E1=new T.Euler();
const M2=new T.Matrix4();Leute.M=new T.Matrix4();
const herzGeo=()=>{const b=new Bau();for(const q of[-1,1])b.kugel(3.1,0xffffff,q*2.3,1.6,0,{n:9,sz:.7,v:0});b.kegel(4.9,7.4,0xffffff,0,-5.6,0,{n:12,rx:PI,sz:.62,v:0});const g=T.mergeGeometries(b.l);return g};
const wolkeGeo=()=>{const b=new Bau();for(const[x,y,z,r]of[[0,0,0,46],[-38,-8,6,32],[36,-6,8,34],[8,12,-20,34],[-14,-12,26,30],[22,-14,28,26],[-22,22,4,24],[16,26,8,22],[48,10,2,18],[-52,6,10,18],[2,4,40,24]])b.kugel(r,0xffffff,x,y,z,{n:12,v:.3});return b};
// ==================== WELT ====================
class Welt{constructor(cv){this.cv=cv;const r=this.r=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.NoToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.shadowMap.autoUpdate=false;
  const s=this.sz=new T.Scene();s.background=new T.Color(0xbfe6ea);s.fog=new T.Fog(0xbfe6ea,1500,3200);this.cam=new T.PerspectiveCamera(30,1,60,5200);s.add(this.hl=new T.HemisphereLight(0xffffff,0xc9d6a4,1.72));const l=this.li=new T.DirectionalLight(0xfff0d2,2.4);l.castShadow=true;l.shadow.bias=-.0008;l.shadow.normalBias=1.4;s.add(l,l.target);
  uN={value:rausch()};const b=this.boden=new T.Mesh(new T.PlaneGeometry(4200,6400).rotateX(-PI/2),bodenMat());b.position.z=-1700;b.receiveShadow=true;b.renderOrder=1;s.add(b);this.tmat=teichMat();this.tgeo=new T.CircleGeometry(1,40).rotateX(-PI/2);
  this.geb=[];this.tiere=[];this.teiche={};this.takt=0;this.z=0;this.x=0;this.zoom=1;this.zz=0;this.zx=0;this.zzoom=1;this.vz=0;this.stufe=0;this.anims=[];this.grenze=[0,0];this.offen=0;this.stand=null;this.bauend=null;this.quellen=[];
  const basic=c=>new T.MeshBasicMaterial({color:c==null?0xffffff:c});this.staub=new Teile(s,new T.SphereGeometry(4,8,6),toon({vertexColors:false}),110);this.tropfen=new Teile(s,new T.SphereGeometry(1.7,6,5),basic(),190);this.herzen=new Teile(s,herzGeo(),basic(0xff4f6a),40);this.sterne=new Teile(s,new T.IcosahedronGeometry(2.4,0),basic(),90);{const g=new T.CylinderGeometry(.3,.42,15,5);g.rotateZ(.05);this.regen=new Teile(s,g,new T.MeshBasicMaterial({color:0xd6ecf8,transparent:true,opacity:.55,depthWrite:false}),300)}{const g=new T.IcosahedronGeometry(2.6,1);g.scale(1,.16,.66);this.blatt=new Teile(s,g,toon({vertexColors:false}),260);this.blatt.flug=1}this.luft=new Teile(s,new T.IcosahedronGeometry(1.8,2),basic(),420);
  this.leute=new Leute(this);this.leben=window.ParkLeben?new ParkLeben(this):null;this.deko=window.ParkDeko?new ParkDeko(this):null;this.fl=this.falter();this.wolken=this.baueWolken()}
 falter(){const b=[-1,1].map(q=>{const u=new Bau();u.kugel(3.4,0xffffff,q*3,0,-.6,{sy:.12,sz:1.2,n:7,v:0});u.kugel(2.3,0xffffff,q*2.3,0,2.8,{sy:.12,n:6,v:0});const m=new T.InstancedMesh(T.mergeGeometries(u.l),MAT,8);m.frustumCulled=false;for(let i=0;i<8;i++)m.setColorAt(i,new T.Color([0xffd23c,0xff8fb0,0x6fb6f2,0xffffff][i%4]));this.sz.add(m);return m});return{b,p:Array.from({length:8},()=>({x:R(-150,150),z:0,dz:R(-260,260),t:R(0,9),v:R(.7,1.3)}))}}
 baueWolken(){const q=geos(wolkeGeo(),20),n=46,mm=toon();mm.emissive=new T.Color(0x2a3440);const a=new T.InstancedMesh(q.g,mm,n),k=q.k?new T.InstancedMesh(q.k,KON,n):{visible:0};k.instanceMatrix=a.instanceMatrix;a.frustumCulled=k.frustumCulled=false;a.receiveShadow=false;this.sz.add(a);if(q.k)this.sz.add(k);const R0=zuf(91),P=[];for(let i=0;i<n;i++)P.push({x:-560+(i%9)*140+R0()*50,z:-(i/9|0)*118-R0()*50,y:30+R0()*34+(i/9|0)*5,s:.95+R0()*.75,f:R0()*6,r:R0()*6});return{a,k,P,weg:0,z:0}}
 // Stand: gebaut[a] = Liste der Bauschritte, tiere = {id:{l}}, offen = letztes offenes Gebiet
 setze(st){this.stand=st;this.offen=st.offen;for(let a=0;a<N;a++)if(this.geb[a])this.abgleich(a);this.grenze=[20,-this.offen*L-(st.offen<N-1?70:60)];this.wolken.z=-this.offen*L-L/2-150;this.wolken.an=st.offen<N-1;this.bruecke=(st.gebaut[0]||[]).includes(3);
  let n=0;st.gebaut.forEach(g=>n+=g.length);this.leute.anzahl(n?Math.min(26,3+Math.round(n*1.3)):0,this.bruecke?-this.offen*L-200:-205);this.bauePflichten();if(this.leben)this.leben.abgleich()}
 bauePflichten(){for(const id in HEIM){const st=this.stand.tiere[id],h=HEIM[id],soll=!!st&&(this.stand.gebaut[h[0]]||[]).includes(h[1])&&!!this.geb[h[0]]&&!(this.bauend&&this.bauend.a===h[0]&&this.bauend.k===h[1]);let ist=this.tiere.find(t=>t.id===id&&!t.baby),bb=this.tiere.find(t=>t.id===id&&t.baby);
   if(soll&&!ist){ist=new Tier(this,id);this.tiere.push(ist)}if(!soll&&ist){ist.weg();this.tiere=this.tiere.filter(t=>t.id!==id);continue}
   if(ist){ist.zgr=(ist.D.s0||1)*(.94+.026*Math.min(10,st.l-1+st.p/(st.l*2)));if(!ist.da){ist.da=1;ist.gr=ist.zgr;ist.W.scale.setScalar(ist.gr)}ist.bluete(st.l>=3);if(st.l>=5&&!bb){bb=new Tier(this,id,true);bb.eltern=ist;this.tiere.push(bb)}}}}
 // Ein Gebiet anlegen: Natur am Rand, Bauwerke oder Wildnis
 // In kleinen Schritten, damit beim Schieben nichts stockt: legeBald arbeitet je Bild ein Stück, legeAn alles auf einmal
 legeAn(a){const J=this.job&&this.job.a===a?this.job:{a,g:this.legen(a)};while(!J.g.next().done);if(this.job===J)this.job=null}
 legeBald(a){if(!this.job)this.job={a,g:this.legen(a)};const t=performance.now();do if(this.job.g.next().done){this.job=null;return}while(performance.now()-t<2)}
 *legen(a){const g=new T.Group(),q=NATUR[a],r=zuf(a*991+37),o=new T.Object3D(),G={g,teile:[],inst:[]};KON0['n'+a]=[];
  const frei=(x,z,ab)=>{if(wegAb(x,z)<ab||wasserAb(x,z)<ab*.7)return false;for(let b=Math.max(0,a-1);b<Math.min(N,a+2);b++)for(let k=0;k<6;k++){const[X,Z]=ort(b,k);if(Math.hypot(x-X,(z-Z)*1.1)<78+ab*.5)return false}return true};
  const viele=(f,n,wo,gr,o2)=>{const P=[];for(let v=0;v<n*9&&P.length<n;v++){const p=wo();if(p&&(o2&&o2.egal||frei(p[0],p[1],o2&&o2.ab||22))&&!(o2&&o2.dist&&P.some(e=>Math.hypot(e[0]-p[0],e[1]-p[1])<o2.dist)))P.push(p)}if(!P.length)return;P.sort((x,y)=>Math.abs(x[0])-Math.abs(y[0]));const b=new Bau();f(b);const e=geos(b,o2&&o2.schw),wi=!o2||o2.wind!==0,A=new T.InstancedMesh(e.g,wi?WMAT:MAT,P.length);let K=null;if(e.k&&!(o2&&o2.ohne)){K=new T.InstancedMesh(e.k,wi?WKON:KON,P.length);K.instanceMatrix=A.instanceMatrix;K.frustumCulled=false}
   if(!(o2&&o2.ohne)){(KON0['n'+a]=KON0['n'+a]||[]).push(...P.map(p=>[p[0],p[1],o2&&o2.dist>40?20:17,.8]))}P.forEach((p,i)=>{o.position.set(p[0],0,p[1]);o.rotation.set(0,r()*6.3,0);o.scale.setScalar(gr[0]+r()*(gr[1]-gr[0]));o.updateMatrix();A.setMatrixAt(i,o.matrix);if(o2&&o2.farben)A.setColorAt(i,Teile.c.set(o2.farben[i%o2.farben.length]))});A.castShadow=!(o2&&o2.ohne);A.receiveShadow=true;A.frustumCulled=false;g.add(A);if(K)g.add(K);G.inst.push({A,K,duenn:!!(o2&&o2.ohne),x:P.map(p=>Math.abs(p[0])),p:P,vor:P.map((_,i)=>i).sort((u,v)=>P[v][1]-P[u][1]),m:A.instanceMatrix.array.slice(),c:A.instanceColor&&A.instanceColor.array.slice()})};
  const Zv=a?300:480,Zh=a===N-1?700:300,Z=()=>-a*L+Zv-r()*(Zv+Zh),seite=(x0,x1)=>()=>{const x=(x0+r()*(x1-x0))*(r()<.5?-1:1);return[x,Z()]};
  for(const n of q.b){yield;viele(PFL[n],24,seite(212,760),[.9,1.45],{dist:46,ab:26})}yield;viele(PFL[q.b[0]],3,()=>[(r()<.5?-1:1)*(60+r()*130),Z()],[.75,.95],{ab:20,dist:70});
  yield;viele(PFL[q.s],34,()=>r()<.45?seite(195,620)():[(r()-.5)*390,Z()],[.6,1.15],{ab:15,dist:22});yield;viele(PFL[q.f],14,()=>[(r()-.5)*(r()<.5?380:900),Z()],[.5,1.2],{ab:14,wind:0});
  if(a!==3&&a!==4){yield;viele(PFL.bluehbusch,10,()=>[(r()-.5)*420,Z()],[.7,1.1],{ab:16,dist:60});if(!a){yield;viele(PFL.bluehbusch,12,()=>[(r()-.5)*460,110+r()*330],[.7,1.25],{ab:16,dist:46});yield;viele(PFL.eiche,4,()=>[(r()<.5?-1:1)*(80+r()*110),150+r()*260],[.8,1.1],{ab:24,dist:80});yield;viele(PFL.blume,70,()=>[(r()-.5)*420,90+r()*340],[1,1.6],{ab:7,ohne:1,farben:q.bl})}}
  yield;viele(PFL.gras,230,()=>[(r()-.5)*(r()<.7?400:900),Z()],[.8,1.5],{ab:5,ohne:1,farben:[q.g]});yield;viele(PFL.blume,90,()=>{const x=(r()-.5)*400;return[x,Z()]},[.9,1.4],{ab:7,ohne:1,farben:q.bl});
  for(let k=0;k<6;k++){yield;this.stelle(a,k,G)}yield;boeden(a);yield;this.geb[a]=G;this.sz.add(g);this.breite();this.abgleich(a);this.bauePflichten();if(this.leben)this.leben.abgleich();if(this.deko)this.deko.natur()}
 breite(){const h=this.halb||300;for(const G of this.geb)if(G)for(const i of G.inst){let n=0;while(n<i.x.length&&i.x[n]<h)n++;if(i.duenn&&this.stufe)n=n*(this.stufe>1?.4:.65)|0;i.n=n}this.fz=null}
 // Nur was im Bild stehen kann, kommt zur Grafikkarte, das Vordere zuerst: Was dahinter verdeckt ist, wird dann gar nicht erst ausgemalt
 fuelle(vorn,hint){const v=Math.ceil(vorn/40)*40,h=Math.floor(hint/40)*40;for(const G of this.geb)if(G&&G.g.visible&&(G.fz0!==v||G.fz1!==h||G.fzn!==this.fz)){this.fz=this.fz||{};G.fz0=v;G.fz1=h;G.fzn=this.fz;for(const i of G.inst){const M=i.A.instanceMatrix,C=i.c&&i.A.instanceColor;let n=0;for(const q of i.vor){if(q>=i.n)continue;const z=i.p[q][1];if(z>v||z<h)continue;const a=q*16;for(let e=0;e<16;e++)M.array[n*16+e]=i.m[a+e];if(C)for(let e=0;e<3;e++)C.array[n*3+e]=i.c[q*3+e];n++}i.A.count=n;if(i.K)i.K.count=n;M.needsUpdate=true;if(C)C.needsUpdate=true}}}
 abgleich(a){for(let k=0;k<6;k++){const f=(this.stand.gebaut[a]||[]).includes(k);if(this.geb[a].teile[k].fertig!==f&&!(this.bauend&&this.bauend.a===a&&this.bauend.k===k))this.stelle(a,k)}}
 modell(a,k,f,frei){const b=new Bau();b.ohneTor=frei&&!!this.alltag;let w=null;if(f)w=B[a][k](b);else if(a===0&&k===3){const r=zuf(5);for(let i=0;i<5;i++)b.box(40+r()*8,3,9,i%2?0x9b8468:0x84705a,(r()-.5)*16,2+r()*2,-34+i*17,{ry:(r()-.5)*.7,rz:(r()-.5)*.2,r:.8});for(const q of[-1,1])for(const z of[-32,32])b.zyl(3,2.6,16+r()*8,0x84705a,q*24,-2,z,{n:7,rz:q*.2})}else if(k===0&&(a===0||a===2)){const c=a?0xb5453d:F.steind;for(const q of[-1,1]){b.box(14,24+q*8,14,c,q*42,0,0,{r:2.5,rz:q*.09});b.fels(8,F.steind,q*62,3,6);b.kugel(11,F.gruend,q*52,7,8,{n:9,v:.35});b.kugel(9,F.gruen,q*72,5,2,{n:8,v:.35})}b.box(58,7,8,0x84705a,12,2.5,16,{ry:.5,rz:.05,r:1.2})}else wild(b,a,k);b.licht=[];for(const g of b.l)if(g.userData.licht){g.computeBoundingBox();const q=g.boundingBox;b.licht.push([(q.min.x+q.max.x)/2,(q.min.y+q.max.y)/2,(q.min.z+q.max.z)/2,Math.max(q.max.x-q.min.x,q.max.y-q.min.y)])}return{b,w}}
 stelle(a,k,neu){const G=neu||this.geb[a],alt=G.teile[k];if(alt)G.g.remove(alt.g);const f=(this.stand.gebaut[a]||[]).includes(k),{b,w}=this.modell(a,k,f,true),[x,z]=ort(a,k),g=netz(b);g.position.set(x,0,z);this.wasserAn(g,a,k,w);G.g.add(g);G.teile[k]={g,fertig:f,licht:f?b.licht:[]};KON0[a+'-'+k]=fuss(b,x,z);if(!neu)boeden(a);if(this.leben)this.leben.neuLicht=true;this.li.schmutz=1}
 wasserAn(g,a,k,w){const l=[];for(const t of w||[]){const[x,z,rx,rz]=t.teich,m=new T.Mesh(this.tgeo,this.tmat);m.scale.set(rx,1,rz);m.position.set(x,t.tief,z);m.receiveShadow=true;m.userData.teich=[rx,rz];g.add(m);if(t.tief<4)l.push(t.teich)}this.teiche[a+'-'+k]=l.length?l:null}
 // Bauen: Wildnis fliegt weg, die Teile fallen von unten nach oben an ihren Platz
 baue(a,k,fn,klang){const G=this.geb[a],alt=G.teile[k],[x,z]=ort(a,k),gross=k===0&&(a===0||a===2)||PM.TIERE&&Object.values(HEIM).some(h=>h[0]===a&&h[1]===k);this.bauend={a,k};this.fahr(a,k,gross?.62:.55);const {b,w}=this.modell(a,k,true);if(this.leben)this.leben.abgleich();const g=this.bauGruppe=new T.Group();g.position.set(x,0,z);G.g.add(g);
  const teile=b.l.map(q=>{q.computeBoundingBox();return{q,y:q.boundingBox.min.y+(q.boundingBox.min.x+q.boundingBox.max.x)*.02}}).sort((u,v)=>u.y-v.y),n=Math.min(16,Math.max(5,Math.ceil(teile.length/7))),S=[];for(let i=0;i<n;i++){const l=teile.slice(Math.floor(i*teile.length/n),Math.floor((i+1)*teile.length/n)).map(e=>e.q);if(!l.length)continue;const m=new T.Mesh(T.mergeGeometries(l),MAT);m.castShadow=true;m.receiveShadow=true;m.visible=false;g.add(m);S.push(m)}
  const teich=(w||[]).map(t=>{const m=new T.Mesh(this.tgeo,this.tmat);m.position.set(t.teich[0],t.tief,t.teich[1]);m.scale.setScalar(.01);g.add(m);return{m,t}});let t=-.55,letzt=-1;const je=.13,D=1.15+n*je;
  this.anims.push(dt=>{t+=dt;if(alt){const u=glatt(0,.45,t);alt.g.scale.setScalar(Math.max(.01,1-u));alt.g.rotation.y=u*.6;if(t>0&&t<.5&&Math.random()<.8)for(let i=0;i<3;i++)this.staub.neu({x:x+R(-45,45),y:4,z:z+R(-34,34),vy:R(10,34),vx:R(-20,20),d:R(.5,.9),s0:R(1.2,2.4),s1:.2,c:0xf2e6cc});if(t>.5&&alt.g.parent)G.g.remove(alt.g)}
   const s=t-.35;S.forEach((m,i)=>{const u=(s-i*je)/.42;if(u<=0)return;m.visible=true;const e=u>=1?1:abprall(u);m.position.y=(1-e)*85;m.scale.setScalar(.7+.3*Math.min(1,u*1.6));if(u>.36&&i>letzt){letzt=i;klang&&klang(i,n);for(let j=0;j<4;j++)this.staub.neu({x:x+R(-30,30),y:3,z:z+R(-10,40),vy:R(6,20),vx:R(-26,26),d:.55,s0:R(.7,1.5),s1:.1,c:0xfff6e2})}});
   teich.forEach(({m,t:q})=>{const u=glatt(.5,1.5,s);m.scale.set(Math.max(.01,q.teich[2]*u),1,Math.max(.01,q.teich[3]*u))});
   if(s>D){G.g.remove(g);this.bauend=null;this.stand.gebaut[a]=[...new Set([...(this.stand.gebaut[a]||[]),k])];this.stelle(a,k);for(let i=0;i<42;i++){const w=R(0,6.3),v=R(20,80);this.sterne.neu({x:x+Math.cos(w)*R(10,50),y:R(8,60),z:z+Math.sin(w)*R(10,40),vx:Math.cos(w)*v,vz:Math.sin(w)*v*.6,vy:R(30,95),g:90,d:R(.7,1.4),s0:R(.8,1.7),s1:.1,vr:R(-6,6),c:[0xffe27a,0xffffff,0xff9fc0,0x9fe4f2][i%4]})}const hu=G.teile[k].g;let q=0;this.anims.push(dt=>{q+=dt;const e=Math.max(0,1-q/.5);hu.scale.set(1+Math.sin(q*22)*.05*e,1-Math.sin(q*22)*.07*e,1+Math.sin(q*22)*.05*e);return q>.5&&(hu.scale.setScalar(1),true)});fn();return true}})}
 // Mitten im Bauen verlassen: alles sofort in den fertigen Zustand
 abbruch(){this.anims=[];if(this.leben)this.leben.festEnde();this.wolken.weg=0;if(this.bauend){const{a,k}=this.bauend,G=this.geb[a];this.bauend=null;G.g.remove(this.bauGruppe);if(!G.teile[k].g.parent)G.g.add(G.teile[k].g);G.teile[k].fertig=null}}
 // Neues Tier läuft vom Weg ins Gehege
 einzug(id,fn){const h=HEIM[id];this.bauePflichten();const t=this.tiere.find(q=>q.id===id&&!q.baby);if(!t){fn();return}const q=Math.sign(t.ox),z0=t.oz+150;t.x=wegX(z0);t.z=z0;t.ry=PI;t.zust='rein';t.t=0;t.dau=99;t.pfad=[[t.ox-q*62,t.oz+42],[t.cx,t.cz]];[t.zx,t.zz]=[wegX(t.oz+44),t.oz+44];t.an=()=>{t.an=null;fn()}}
 wolkenWeg(fn){const w=this.wolken;w.weg=.001;let t=0;this.anims.push(dt=>{t+=dt/1.7;w.weg=Math.min(1,t);if(t>=1){w.weg=0;fn&&fn();return true}})}
 fahr(a,k,zoom){const[x,z]=ort(a,k);this.zx=x*.86;this.zz=z-6;this.zzoom=zoom||1;this.vz=0;this.auto=1}
 zurueck(){this.zzoom=1;this.zx=0;this.auto=1}
 zuGebiet(a,sofort){this.zz=Math.max(this.grenze[1],-a*L);this.zx=0;this.zzoom=1;this.auto=1;this.vz=0;if(sofort){this.z=this.zz;this.x=0;this.zoom=1}}
 get gebiet(){return Math.max(0,Math.min(N-1,Math.round(-this.z/L)))}
 zieh(dx,dy){this.auto=0;const k=this.proPx*this.zoom;this.zz=this.z=Math.max(this.grenze[1]-30,Math.min(this.grenze[0]+30,this.z-dy*k*1.28));if(this.zoom<.97)this.zx=this.x=Math.max(-150,Math.min(150,this.x-dx*k));this.li.schmutz=1}
 lupe(f){this.zzoom=this.zoom=Math.max(.5,Math.min(1,this.zoom*f));if(this.zoom>.97){this.zx=0}this.auto=0}
 groesse(W,H,oben,unten){this.W=W;this.H=H;const S=[[2,2048],[1.6,1536],[1.25,1024],[1,1024]][this.stufe];this.r.setPixelRatio(Math.min(S[0],devicePixelRatio||1));this.r.setSize(W,H,false);const c=this.cam;c.aspect=W/H;c.updateProjectionMatrix();const b=Math.max(1,Math.min(1.9,W/370));strich.value.set(b/W*2,b/H*2);const t=Math.tan(c.fov*PI/360);this.dist=Math.max(206/(t*c.aspect),980);this.proPx=2*t*this.dist/H;this.halb=Math.max(300,t*this.dist*c.aspect*1.55+60);this.mitte=(unten-oben)/2*this.proPx;
  const l=this.li.shadow;if(l.mapSize.x!==S[1]){l.mapSize.set(S[1],S[1]);if(l.map){l.map.dispose();l.map=null}}this.breite()}
 schirm(x,y,z){const v=Welt.v.set(x,y,z).project(this.cam);return{x:(v.x+1)/2*this.W,y:(1-v.y)/2*this.H,da:v.z<1&&Math.abs(v.x)<1.1&&Math.abs(v.y)<1.1}}
 boden3(x,y){const v=Welt.v.set(x/this.W*2-1,1-y/this.H*2,.5).unproject(this.cam),c=this.cam.position,q=-c.y/(v.y-c.y);return{x:c.x+(v.x-c.x)*q,z:c.z+(v.z-c.z)*q}}
 bauwerk(x,y){const p=this.boden3(x,y);let b=null,bd=62;for(let a=0;a<N;a++)if(this.geb[a])for(const k of this.stand.gebaut[a]||[]){const[X,Z]=ort(a,k),d=Math.hypot(p.x-X,(p.z+16-Z)*.9);if(d<bd){bd=d;b={a,k,x:X,z:Z}}}if(!b||!this.geb[b.a].teile[b.k].fertig)return null;const g=this.geb[b.a].teile[b.k].g;let q=0;this.anims.push(dt=>{q+=dt;const e=Math.max(0,1-q/.6);g.scale.set(1+Math.sin(q*20)*.05*e,1-Math.sin(q*20)*.08*e,1+Math.sin(q*20)*.05*e);return q>.6&&(g.scale.setScalar(1),true)});for(let i=0;i<16;i++){const w=R(0,6.3),v=R(16,52);this.sterne.neu({x:b.x+Math.cos(w)*R(8,40),y:R(10,50),z:b.z+Math.sin(w)*R(8,30),vx:Math.cos(w)*v,vz:Math.sin(w)*v*.5,vy:R(24,60),g:80,d:R(.6,1.1),s0:R(.7,1.3),s1:.1,vr:R(-6,6),c:[0xffe27a,0xffffff,0xff9fc0][i%3]})}if(b.a===3&&b.k===2&&this.leben){const s=this.leben.szenen.get('3-2');s&&s.jeep&&s.jeep()}return b}
 platz(a,k){const[x,z]=ort(a,k);return this.schirm(x,26,z)}
 // Welches Tier liegt unter dem Finger?
 treff(x,y){let b=null,bd=1;for(const t of this.tiere){if(!t.W.visible)continue;const h=t.hoehe()*.5,s=this.schirm(t.x,h-t.tauch(),t.z),d=Math.hypot(s.x-x,s.y-y)/Math.max(26,h*1.25/(this.proPx*this.zoom));if(d<bd){bd=d;b=t}}return b&&{d:bd,t:b}}
 mensch(x,y){let b=null,bd=1;const U=this.leute;for(const l of[U.l,U.st])for(const p of l){if(p.weg0!=null&&p.weg0<.5)continue;const s=this.schirm(p.x,p.y+(p.lieg?4:18)*p.gr,p.z);if(!s.da)continue;const d=Math.hypot(s.x-x,(s.y-y)*.8)/Math.max(23,17*p.gr/(this.proPx*this.zoom));if(d<bd){bd=d;b=p}}return b&&{d:bd,t:b}}
 almaTreff(x,y){const a=this.alma;if(a.z==null)return null;const s=this.schirm(a.x,28,a.z),d=Math.hypot(s.x-x,(s.y-y)*.8)/Math.max(28,26/(this.proPx*this.zoom));return s.da&&d<1?{d,t:a}:null}
 // Tier, Mensch oder kleines Tier: Wer am nächsten am Finger liegt, ist gemeint
 unter(x,y){const l=[['alma',this.alma&&this.almaTreff(x,y)],['tier',this.treff(x,y)],['mensch',this.mensch(x,y)],['klein',this.leben&&this.leben.treff(x,y)]].filter(e=>e[1]).sort((a,b)=>a[1].d-b[1].d)[0];return l?{art:l[0],t:l[1].t}:null}
 antippen(x,y){const u=this.unter(x,y);if(!u)return null;if(u.art==='tier'){if(!u.t.antipp())return null}else if(u.art==='alma')u.t.freu();else if(u.art==='mensch')this.leute.stups(u.t);else this.leben.stups(u.t);return u}
 bild(dt){zeit.value+=dt;this.takt++;const c=this.cam,k=this.kino?1.3:this.auto?3.4:14;if(!this.auto&&Math.abs(this.vz)>2){this.z+=this.vz*dt;this.vz*=Math.exp(-dt*3.2);this.zz=this.z=Math.max(this.grenze[1],Math.min(this.grenze[0],this.z))}else if(!this.auto){this.zz=Math.max(this.grenze[1],Math.min(this.grenze[0],this.zz))}
  this.z=weich(this.z,this.zz,k,dt);this.x=weich(this.x,this.zx,k,dt);this.zoom=weich(this.zoom,this.zzoom,k,dt);
  this.neig=weich(this.neig||0,this.zneig||0,1.2,dt);const d=this.dist*this.zoom,w=(this.stufe>2?.86:.72)-.1*(1-this.zoom)-this.neig,z=this.z+this.mitte*this.zoom*1.15,x=this.x;this.sz.fog.near=d*1.12;this.sz.fog.far=d*2.3;c.position.set(x,Math.sin(w)*d,z+Math.cos(w)*d);c.lookAt(x,0,z);c.updateMatrixWorld();
  // fehlende Gebiete nach und nach anlegen
  const g=this.gebiet;for(const a of[g,g+1,g-1])if(a>=0&&a<=Math.min(N-1,this.offen+1)&&!this.geb[a]){if(a===g)this.legeAn(a);else this.legeBald(this.job?this.job.a:a);break}
  const vorn=z+d*.3+90,hint=z-d*(.66+this.neig*2)-130;for(let a=0;a<N;a++)if(this.geb[a])this.geb[a].g.visible=-a*L-L/2-40<vorn&&-a*L+(a?L/2:480)+40>hint;this.fuelle(vorn+40,hint-40);
  // Weit hinten: keine Konturen und kein Schattenwurf, dort ist ohnehin alles weich
  for(let a=0;a<N;a++)if(this.geb[a]){const fern=-a*L+L/2<z-d*.24||-a*L-L/2>z+d*.34;const G=this.geb[a],s=(fern?1:0)+this.stufe*2;if(G.fern!==s||G.kinder!==G.g.children.length){G.fern=s;G.kinder=G.g.children.length;G.g.traverse(m=>{if(!m.isMesh)return;if(m.material===KON||m.material===WKON)m.visible=!fern&&(this.stufe<2||!m.isInstancedMesh);else{if(m.userData.wirft==null)m.userData.wirft=m.castShadow;m.castShadow=m.userData.wirft&&!fern}});for(const i of G.inst)if(i.duenn)i.A.visible=!(fern&&this.stufe)}}
  this.anims=this.anims.filter(f=>!f(dt));for(const t of this.tiere){const da=this.geb[t.a]&&this.geb[t.a].g.visible;t.W.visible=da;if(da||t.zust==='rein')t.bild(dt)}
  if(this.leben)this.leben.bild(dt,g,z);if(this.alltag)this.alltag.bild(dt);this.leute.bild(dt);if(this.alltag)this.alltag.schirme(dt);if(this.alma)this.alma.bild(dt);if(this.personal)this.personal.bild(dt);this.umwelt(dt,g,z);
  const S=this.li,e=Math.max(260,Math.min(620,this.halb))*Math.max(.7,this.zoom),sc=S.shadow.camera;if(Math.abs((this.se||0)-e)>12){this.se=e;sc.left=-e;sc.right=e;sc.top=e*1.25;sc.bottom=-e*1.1;sc.near=100;sc.far=2100;sc.updateProjectionMatrix()}
  const ra=2*this.se/S.shadow.mapSize.x*6,lz=Math.round((z-40)/ra)*ra,lx=Math.round(x/ra)*ra;const so=this.sonne||[-420,720,300];S.position.set(lx+so[0],so[1],lz+so[2]);S.target.position.set(lx,0,lz);
  if(this.takt%(this.stufe>1?3:2)===0||this.takt<4)this.r.shadowMap.needsUpdate=true;this.r.render(this.sz,c)}
 umwelt(dt,g,z){const st=this.stand,f=this.fl,o=Teile.o;f.b.forEach((m,i)=>{f.p.forEach((p,n)=>{if(!i)p.t+=dt*p.v;o.position.set(p.x+Math.sin(p.t*.9)*46,17+Math.sin(p.t*2.7)*8,z+p.dz+Math.cos(p.t*.7)*40);o.rotation.set(0,p.t*.9+PI/2,(i?1:-1)*(.35+Math.sin(p.t*19)*.75));o.scale.setScalar(1.25);o.updateMatrix();m.setMatrixAt(n,o.matrix)});m.instanceMatrix.needsUpdate=true;m.visible=g!==4});
  // Blütenblätter, Blätter, Schnee, Pollen
  if(Math.random()<dt*(g===4?16:g===2?9:5)){const c=[[0xffffff,0xf6ffd0],[0xffffff,0xe6d9ff],[0xffb7cd,0xffd6e2],[0xffe6a0,0xf2b85a],[0xffffff,0xeaf7ff],[0xb8f08a,0xffd84f]][g];this.luft.neu({x:R(-260,260),y:R(120,190),z:z+R(-420,320),vy:g===4?-34:-19,vx:R(-12,4),d:g===4?5:7,s0:R(.7,1.3),auf:1,wo:R(.1,6),vr:R(-2,2),c:c[Math.random()*2|0]})}
  const hat=(a,k)=>this.geb[a]&&this.geb[a].g.visible&&(st.gebaut[a]||[]).includes(k),wo=(a,k)=>ort(a,k);
  if(hat(1,0)&&Math.random()<dt*52){const[x,zz]=wo(1,0),w=R(0,6.3);this.tropfen.neu({x,y:58,z:zz,vx:Math.cos(w)*17,vz:Math.sin(w)*17,vy:R(42,54),g:105,d:1.25,s0:R(.8,1.3),s1:.7,c:Math.random()<.5?0xdff8ff:0x8fdcf0})}
  if(hat(5,5)&&Math.random()<dt*40){const[x,zz]=wo(5,5);this.staub.neu({x:x+R(-14,14),y:4,z:zz+R(-4,4),vy:R(5,18),vx:R(-9,9),vz:R(2,14),d:R(.5,.9),s0:R(.6,1.3),s1:.2});this.tropfen.neu({x:x+R(-12,12),y:R(40,58),z:zz-5,vy:-50,d:.7,s0:1,s1:.6,c:0xffffff})}
  for(const[a,k,x,y,z0,c]of[[4,0,20,38,2,0xffffff],[4,4,-20,84,-8,0xf2f4f8]])if(hat(a,k)&&Math.random()<dt*2.6){const[X,Z]=wo(a,k);this.staub.neu({x:X+x,y,z:Z+z0,vy:15,vx:R(1,7),d:2.2,s0:.6,s1:1.9,c})}
  const q=this.wolken;q.a.visible=q.k.visible=!!q.an&&q.z>z-this.dist*this.zoom*1.5;if(q.a.visible){q.P.forEach((p,i)=>{const e=q.weg*q.weg*(3-2*q.weg),s=p.s*(1-glatt(.45,1,q.weg));o.position.set(p.x+Math.sin(zeit.value*.35+p.f)*7+Math.sign(p.x||1)*e*420,p.y+Math.sin(zeit.value*.6+p.f)*4+e*60,q.z+p.z);o.rotation.set(0,p.r,0);o.scale.setScalar(Math.max(.001,s));o.updateMatrix();q.a.setMatrixAt(i,o.matrix)});q.a.instanceMatrix.needsUpdate=true}
  for(const t of[this.staub,this.tropfen,this.herzen,this.sterne,this.luft,this.blatt,this.regen])t.bild(dt)}
 guete(s){this.stufe=s;this.groesse(this.W,this.H,this.o1,this.o2)}}
Welt.v=new T.Vector3();Teile.o=new T.Object3D();Teile.c=new T.Color();
function abprall(u){const n=7.5625,d=2.75;if(u<1/d)return n*u*u;if(u<2/d)return n*(u-=1.5/d)*u+.75;if(u<2.5/d)return n*(u-=2.25/d)*u+.9375;return n*(u-=2.625/d)*u+.984375};
window.ParkWelt=Welt;ParkWelt.POS=POS;ParkWelt.HEIM=HEIM;ParkWelt.ort=ort;ParkWelt.Tier=Tier;ParkWelt.boden=bodenMat;Object.assign(ParkWelt,{wegAb,wasserAb,BACH,wegX,Teile,glatt,weich,winkel,abprall,R,L});
})();
