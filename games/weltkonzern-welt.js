// Weltkonzern (Beta): das Bild. Straße und Stadt sind eine einzige Szene, die Kamera steigt nur höher.
// Achsen: x nach rechts unten, z nach links unten, y nach oben. Die Kamera schaut immer aus derselben Richtung,
// darum haben Häuser nur die beiden sichtbaren Wände.
(()=>{
'use strict';
const T=THREE,CV=document.getElementById('cv'),TAU=Math.PI*2,mix=(a,b,k)=>a+(b-a)*k,kl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),glatt=k=>k*k*(3-2*k);
let saat=7;const Z=()=>{saat=(saat*16807)%2147483647;return saat/2147483647},RD=(a,b)=>a+Z()*(b-a),W1=L=>L[Z()*L.length|0]; // fester Zufall: die Stadt sieht immer gleich aus
const ren=new T.WebGLRenderer({canvas:CV,antialias:true,powerPreference:'high-performance'});ren.toneMapping=T.NeutralToneMapping;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;ren.shadowMap.autoUpdate=false;
const sz=new T.Scene();sz.background=new T.Color('#8fbf55');
const hemi=new T.HemisphereLight(0xe6f2ff,0xc2a878,2.15),so=new T.DirectionalLight(0xffeccb,3);so.castShadow=true;so.shadow.mapSize.set(2048,2048);so.shadow.bias=-.0007;so.shadow.radius=2;sz.add(hemi,so,so.target);
const cam=new T.PerspectiveCamera(22,1,5,900);

// ---------- Werkstoff ----------
// Farbe je Ecke; Alpha sagt, was es ist: 1 fest, 0.5 bekommt die Farbe der Kopie, 0 ist ein Fenster und leuchtet nachts
const U={uR:{value:80},uN:{value:0},uQ:{value:0},uP:{value:Array.from({length:9},()=>WK.vier())}};
// Bildsprache: je weiter draußen, desto ruhiger und heller die Welt. Nur das eigene Gebiet (uP: Mitte, Radius) behält volle Farbe und wächst mit dem Ausbau
const REVIER='uniform float uQ;uniform vec4 uP[9];\nfloat rev(vec2 p){float m=0.;for(int i=0;i<9;i++){vec4 q=uP[i];if(q.z>1.)m=max(m,1.-smoothstep(.8,1.,length(p-q.xy)/q.z));}return m;}\nvec3 ruhig(vec3 c,float o,float gold){float l=dot(c,vec3(.3,.55,.15));float wa=smoothstep(.04,.16,c.b-c.r*1.3);vec3 h=mix(mix(vec3(l),c,.5)*.78+vec3(.2,.215,.125),mix(c,vec3(.2,.56,.74),.45),wa);vec3 e=mix(c,vec3(1.,.66,.1)*(.35+l*1.1),gold);return mix(c,mix(h,e,o),uQ);}\n';
const mitRevier=q=>{q.uniforms.uQ=U.uQ;q.uniforms.uP=U.uP};
function stoff(welle,o={}){const m=new T.MeshLambertMaterial({vertexColors:true,...o});m.onBeforeCompile=q=>{q.uniforms.uR=U.uR;q.uniforms.uN=U.uN;if(welle)mitRevier(q);
 q.vertexShader=(welle?WELLE+REVIER+'varying float vO;\n':'')+q.vertexShader.replace('#include <color_vertex>','vColor=color;\n#ifdef USE_INSTANCING_COLOR\nif(color.a>.25&&color.a<.75)vColor.rgb*=sqrt(instanceColor.rgb);\n#endif').replace('#include <begin_vertex>','#include <begin_vertex>\n'+(welle?'transformed.y*=hub(mitte);vO=rev(mitte);':''));
 q.fragmentShader='uniform float uN;\n'+(welle?REVIER+'varying float vO;\n':'')+q.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb*=vColor.rgb*vColor.rgb;'+(welle?'diffuseColor.rgb=ruhig(diffuseColor.rgb,vO,0.);':'')).replace('#include <opaque_fragment>','if(vColor.a<.25){outgoingLight+=vec3(1.,.68,.26)*uN*1.7;}\n#include <opaque_fragment>')};
 m.customProgramCacheKey=()=>'wk'+(welle?1:0);return m}
const WELLE='uniform float uR;attribute vec2 mitte;\nfloat hub(vec2 p){float k=clamp((uR-length(p+vec2(8.)))/14.,0.,1.);float e=k-1.;return k<=0.?.001:1.+e*e*(2.2*e+1.2);}\n';
const MAT=stoff(false),VORN=stoff(false,{polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-90000}),STADT=stoff(true),TIEFE=new T.ShaderMaterial({uniforms:{uR:U.uR},vertexShader:WELLE+'void main(){vec3 p=position;p.y*=hub(mitte);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}',side:T.DoubleSide});

// ---------- Baukasten ----------
const FA={},farbe=h=>FA[h]||(FA[h]=(()=>{const c=new T.Color(h);return[Math.sqrt(c.r),Math.sqrt(c.g),Math.sqrt(c.b)]})());
class Bau{constructor(){this.p=[];this.n=[];this.c=[];this.i=[];this.m=[];this.o=[0,0]}
 v(x,y,z,nx,ny,nz,f,a,s=1){this.p.push(x,y,z);this.n.push(nx,ny,nz);this.c.push(f[0]*s*255,f[1]*s*255,f[2]*s*255,a*255);this.m.push(this.o[0],this.o[1]);return this.p.length/3-1}
 vier(A,B,C,D,h,a=1,su=1,so=1){const ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],wx=D[0]-A[0],wy=D[1]-A[1],wz=D[2]-A[2];let x=uy*wz-uz*wy,y=uz*wx-ux*wz,z=ux*wy-uy*wx;const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;const f=farbe(h),q=[this.v(...A,x,y,z,f,a,su),this.v(...B,x,y,z,f,a,su),this.v(...C,x,y,z,f,a,so),this.v(...D,x,y,z,f,a,so)];this.i.push(q[0],q[1],q[2],q[0],q[2],q[3])}
 drei(A,B,C,h,a=1){this.vier(A,B,C,C,h,a);this.i.length-=3}
 // Quader, x/z ist die Mitte, y der Boden; alle sechs Seiten nur, wenn sich das Teil dreht
 kiste(x,y,z,w,h,d,c,o={}){const a=o.a==null?1:o.a,x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,y1=y+h,s=o.ao==null?.93:o.ao;
  this.vier([x0,y,z1],[x1,y,z1],[x1,y1,z1],[x0,y1,z1],c,a,s);this.vier([x1,y,z1],[x1,y,z0],[x1,y1,z0],[x1,y1,z1],c,a,s);this.vier([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],o.oben||c,a);
  if(o.rund){this.vier([x1,y,z0],[x0,y,z0],[x0,y1,z0],[x1,y1,z0],c,a,s);this.vier([x0,y,z0],[x0,y,z1],[x0,y1,z1],[x0,y1,z0],c,a,s)}}
 // fertige three-Form einfügen
 form(g,x,y,z,c,o={}){const M=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(...(o.r||[0,0,0]))),new T.Vector3(...(o.s||[1,1,1]))),k=g.clone();k.applyMatrix4(M);const P=k.attributes.position,N=k.attributes.normal,f=farbe(c),b=this.p.length/3,a=o.a==null?1:o.a;for(let i=0;i<P.count;i++)this.v(P.getX(i),P.getY(i),P.getZ(i),N.getX(i),N.getY(i),N.getZ(i),f,a);const I=k.index;for(let i=0;i<(I?I.count:P.count);i++)this.i.push(b+(I?I.getX(i):i))}
 kugel(x,y,z,r,c,o={}){this.form(o.fein?KF:KG,x,y,z,c,{...o,s:(o.s||[1,1,1]).map(q=>q*r)})}
 rohr(x,y,z,r,h,c,o={}){this.form(new T.CylinderGeometry(o.o==null?r:o.o*r,r,h,o.n||10,1,!!o.offen),x,y+h/2,z,c,o)}
 kegel(x,y,z,r,h,c,n=10){this.form(new T.ConeGeometry(r,h,n),x,y+h/2,z,c)}
 geo(welle){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(this.p),3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(this.n.map(q=>q*127)),3,true));g.setAttribute('color',new T.BufferAttribute(new Uint8Array(this.c),4,true));if(welle)g.setAttribute('mitte',new T.BufferAttribute(new Int16Array(this.m),2));g.setIndex(new T.BufferAttribute(this.p.length/3>65535?new Uint32Array(this.i):new Uint16Array(this.i),1));g.computeBoundingSphere();return g}
 netz(m=MAT,wirft=true){const o=new T.Mesh(this.geo(m===STADT),m);o.castShadow=wirft;o.receiveShadow=true;return o}}
const KG=new T.IcosahedronGeometry(1,1),KF=new T.SphereGeometry(1,14,10);
{const n=KG.attributes.position;KG.setAttribute('normal',n.clone())} // weiche Kugel statt Kanten
const bau=f=>{const b=new Bau();f(b);return b};

// ---------- Häuser und Bäume ----------
const WAND=['#f8e4c0','#f4b095','#b7d9ea','#c4e0b8','#f9d57c','#fcf6ea','#eebfc0','#e8d2ae'],DACH=['#d65a3c','#bd4631','#c96a3e','#5f7292','#a63f35','#48818a'],GLAS='#5b7fa6',LAUB=['#5fa63a','#4b9340','#78b83f','#3f8648'];
const flaechen=[]; // Grundrisse, damit der gemalte Boden rundherum dunkler wird
function fenster(b,x0,z0,x1,z1,y0,stock,sh,o={}){ // Reihe Fenster auf einer Wand von (x0,z0) nach (x1,z1); Außenseite rechts der Laufrichtung
 const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.floor(L/(o.ab||1.7))),dx=(x1-x0)/L,dz=(z1-z0)/L,nx=-dz,nz=dx;const w=o.w||.72,h=o.h||1.05;
 for(let s=0;s<stock;s++)for(let i=0;i<n;i++){const m=(i+.5)/n*L,y=y0+s*sh+sh*.32,F=(e,v,c,a)=>{const A=m-w/2-e,B=m+w/2+e,q=(t,yy)=>[x0+dx*t-nx*v*-1,yy,z0+dz*t+nz*v];b.vier(q(A,y-e),q(B,y-e),q(B,y+h+e),q(A,y+h+e),c,a)};if(o.tuer&&!s&&i===(n>>1)){const g=o.tuer,A=m-.5,B=m+.5,q=(t,yy)=>[x0+dx*t+nx*.05,yy,z0+dz*t+nz*.05];b.vier(q(A,0),q(B,0),q(B,1.7),q(A,1.7),g);continue}if(!o.glatt)F(.13,.03,'#fffaf0',1);F(0,.06,GLAS,0)}}
const waende=(b,x,z,w,d,y,stock,sh,o)=>{fenster(b,x-w/2,z+d/2,x+w/2,z+d/2,y,stock,sh,o);fenster(b,x+w/2,z+d/2,x+w/2,z-d/2,y,stock,sh,{...o,tuer:null})};
function giebel(b,x,y,z,w,d,h,c,wand,laengs){const u=.35;if(laengs){ // First in x-Richtung
  const X0=x-w/2-u,X1=x+w/2+u,Z0=z-d/2-u,Z1=z+d/2+u,yu=y-u*h/(d/2);b.vier([X0,yu,Z1],[X1,yu,Z1],[X1,y+h,z],[X0,y+h,z],c,1,.92);b.vier([X1,yu,Z0],[X0,yu,Z0],[X0,y+h,z],[X1,y+h,z],c,1,.92);b.drei([x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x+w/2,y+h,z],wand)}
 else{const X0=x-w/2-u,X1=x+w/2+u,Z0=z-d/2-u,Z1=z+d/2+u,yu=y-u*h/(w/2);b.vier([X1,yu,Z1],[X1,yu,Z0],[x,y+h,Z0],[x,y+h,Z1],c,1,.92);b.vier([X0,yu,Z0],[X0,yu,Z1],[x,y+h,Z1],[x,y+h,Z0],c,1,.92);b.drei([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x,y+h,z+d/2],wand)}}
function haus(b,x,z,w,d,stock,o={}){b.o=[x,z];const sh=2.3,h=stock*sh,wand=o.wand||W1(WAND);flaechen.push([x,z,w,d]);b.kiste(x,0,z,w,h,d,wand,{ao:.86});b.kiste(x,0,z,w+.16,.35,d+.16,'#b9a98f');
 waende(b,x,z,w,d,0,stock,sh,{tuer:W1(['#8a4b2c','#2f6b76','#a53a2f','#3f5a86']),ab:o.ab});
 if(o.flach){b.kiste(x,h,z,w+.3,.35,d+.3,'#e9e0cf',{oben:'#a9a59c'});b.kiste(x-w*.2,h+.35,z-d*.1,w*.25,.9,d*.25,'#cfc6b4')}
 else{const l=o.laengs==null?w>=d:o.laengs,r=Math.min(l?d:w,7)*.48;giebel(b,x,h,z,w,d,r,o.dach||W1(DACH),wand,l);if(Z()<.6)b.kiste(x+(l?w*.25:-w*.2),h+r*.35,z+(l?-d*.18:d*.25),.55,r*.8,.55,'#b65f46')}
 return h}
const baum=(b,x,z,s=1,c)=>{b.o=[x,z];c=c||W1(LAUB);b.rohr(x,0,z,.2*s,1.2*s,'#8a5b35',{n:5});b.kugel(x,2.1*s,z,1.15*s,c);b.kugel(x+.55*s,1.65*s,z+.45*s,.75*s,c);b.kugel(x-.5*s,1.7*s,z+.4*s,.7*s,c)};
const busch=(b,x,z,s=.6)=>b.kugel(x,s*.5,z,s,W1(LAUB),{s:[1,.8,1]});
const lampe=(b,x,z)=>{b.o=[x,z];b.rohr(x,0,z,.09,3.1,'#38465f',{n:5});b.kugel(x,3.2,z,.26,'#fff1bd',{a:0})};
const bank=(b,x,z,q)=>{b.kiste(x,.35,z,q?.5:1.6,.12,q?1.6:.5,'#a9713f');b.kiste(x-(q?.22:0),.4,z-(q?0:.22),q?.1:1.6,.6,q?1.6:.1,'#a9713f')};
const auto=(b,x,z,q,c)=>{b.o=[x,z];const f=(a,y,h,w,d,k,e)=>q?b.kiste(x,y,z+a,d,h,w,k,{a:e}):b.kiste(x+a,y,z,w,h,d,k,{a:e});f(0,.3,.6,3,1.35,c);f(-.1,.9,.5,1.6,1.2,'#bcd7e8');f(-.1,1.36,.08,1.65,1.24,c)};

// ---------- Boden ----------
const BL=20,fluss=z=>100-.28*(z+20)+6*Math.sin(z/28),FB=8;
const GROSS=[[-4,0],[-4,-5],[2,-2],[1,3],[0,-4]]; // Plätze über zwei mal zwei Blöcke, ohne Straße dazwischen
const inGross=(i,j)=>GROSS.some(([a,b])=>i>=a&&i<=a+1&&j>=b&&j<=b+1);
const amFluss=(i,j)=>Math.abs(fluss(j*BL+10)-(i*BL+10))<FB+13;
const drueben=(i,j)=>i*BL+10>fluss(j*BL+10);
const rand=(i,j)=>Math.hypot(i*BL+18,j*BL+18);
const BLOCK={'0,0':'kueche','-1,0':'schule','0,-1':'bad','-1,-1':'park','-2,-2':'bahnhof','-3,-2':'gleis','-1,-2':'platz'};
const N=11,art={};
for(let i=-N;i<N;i++)for(let j=-N;j<N;j++){const k=i+','+j,r=rand(i,j);let a=BLOCK[k];if(!a){if(inGross(i,j))a='gross';else if(amFluss(i,j))a='ufer';else{const q=Z();a=r>205||r>150&&q<(r-150)/60||drueben(i,j)&&q<.45?'wiese':q<.07&&r>50?'park2':r<115?'dicht':'locker'}}art[k]=a}
const bebaut=(i,j)=>!['wiese',undefined].includes(art[i+','+j]);
function malBoden(c,k,x0,z0,fein){const X=x=>(x-x0)*k,Y=z=>(z-z0)*k,R=(x,z,w,d,f)=>{c.fillStyle=f;c.fillRect(X(x),Y(z),w*k,d*k)},RR=(x,z,w,d,r,f)=>{c.fillStyle=f;c.beginPath();c.roundRect(X(x),Y(z),w*k,d*k,r*k);c.fill()};
 const s0=saat;saat=99;for(let i=0;i<900;i++){const x=RD(-230,230),z=RD(-230,230);c.fillStyle=Z()<.5?'rgba(255,255,170,.05)':'rgba(40,110,40,.05)';c.beginPath();c.arc(X(x),Y(z),RD(3,14)*k,0,TAU);c.fill()}
 // Fluss
 for(const[w,f]of[[FB*2+5,'#d9cc9c'],[FB*2,'#3f9fd0'],[FB*1.5,'#4fb2df']]){c.strokeStyle=f;c.lineWidth=w*k;c.lineJoin='round';c.beginPath();for(let z=-320;z<=320;z+=6)c.lineTo(X(fluss(z)),Y(z));c.stroke()}
 // Gehwege und Blöcke
 for(let i=-N;i<N;i++)for(let j=-N;j<N;j++){const a=art[i+','+j];if(a==='wiese'||a==='ufer')continue;const x=i*BL,z=j*BL;RR(x-2.9,z-2.9,BL+5.8,BL+5.8,1.5,'#e4dac6')}
 // Straßen
 const st=(q)=>{for(let i=-N;i<=N;i++)for(let j=-N;j<N;j++){ // senkrecht (x fest) und waagrecht
   const x=i*BL,z=j*BL,g=(a,b,cc,d)=>inGross(a,b)&&inGross(cc,d)&&GROSS.some(([m,n])=>a>=m&&a<=m+1&&cc>=m&&cc<=m+1&&b>=n&&b<=n+1&&d>=n&&d<=n+1);
   if((bebaut(i-1,j)||bebaut(i,j))&&!g(i-1,j,i,j)&&Math.abs(fluss(z+10)-x)>FB+3)q(x,z,1);
   if(j!==-2&&(bebaut(j2=i,j-1)||bebaut(i,j))&&!g(i,j-1,i,j)&&Math.abs(fluss(z)-(x+10))>FB+3)q(x,z,0);
   else if(j%3===0&&j!==-2&&i<N&&Math.abs(fluss(z)-(x+10))<=FB+14)q(x,z,2)}};let j2;
 st((x,z,s)=>s===1?RR(x-2,z-2,4,BL+4,.4,'#7d8494'):RR(x-2,z-2,BL+4,4,.4,s===2?'#8d8f98':'#7d8494'));
 st((x,z,s)=>{c.fillStyle='rgba(255,255,255,.6)';for(let t=4;t<17;t+=3)s===1?c.fillRect(X(x-.09),Y(z+t),.18*k,1.5*k):c.fillRect(X(x+t),Y(z-.09),1.5*k,.18*k);if(fein)for(let t=-1.6;t<1.7;t+=.8)s===1?(c.fillRect(X(x+t-.2),Y(z+2.3),.42*k,1.2*k),c.fillRect(X(x+t-.2),Y(z+16.500),.42*k,1.2*k)):(c.fillRect(X(x+2.3),Y(z+t-.2),1.2*k,.42*k),c.fillRect(X(x+16.500),Y(z+t-.2),1.2*k,.42*k))});
 // Blockinneres
 const IN={kueche:'#a5cf66',schule:'#d9b98a',bad:'#a5cf66',park:'#8fc455',park2:'#8fc455',bahnhof:'#d8ccb6',gleis:'#cbbfa9',platz:'#e8dcc4',dicht:'#cfc4ad',locker:'#9fca60'};
 for(const q in art){const[i,j]=q.split(',').map(Number),f=IN[art[q]];if(f)RR(i*BL+3,j*BL+3,14,14,.6,f)}
 for(const[i,j]of GROSS)RR(i*BL+3,j*BL+3,34,34,1.2,i===-4&&j===0?'#b9c98f':i===2?'#d9c08c':i===-4?'#d5d2c8':'#c9c3b5');
 // Bahn: Schotter, Schwellen, Schienen
 R(-230,-43,460,6,'#a89d8c');c.fillStyle='#7b6248';for(let x=-230;x<230;x+=1.1)c.fillRect(X(x),Y(-41.500),.4*k,3*k);for(const z of[-40.900,-39.200])R(-230,z,460,.22,'#d9dde2');
 // Straßenstück: Einzelheiten
 RR(-17,5.500,9,7,.3,'#c86f4a');c.strokeStyle='#fff';c.lineWidth=.14*k;c.strokeRect(X(-16.500),Y(6),8*k,6*k);c.beginPath();c.arc(X(-12.500),Y(9),1.3*k,0,TAU);c.stroke(); // Schulhof
 RR(6,-16,11,8.500,.5,'#f3ead6');RR(6.900,-15.100,9.200,6.700,1,'#37b5dc');RR(7.300,-14.700,8.400,5.900,.8,'#54cbe9');c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=.1*k;for(let z=-13.300;z<-9.500;z+=1.4){c.beginPath();c.moveTo(X(7.500),Y(z));c.lineTo(X(15.500),Y(z));c.stroke()}
 RR(2.900,-15.500,2.200,3,.3,'#efe3cb');RR(-10.800,2.900,3.600,2.200,.3,'#efe3cb');RR(-25,-29,2.200,4,.3,'#efe3cb');
 RR(2.900,6.500,6,5,.4,'#cbb894'); // Hof der Küche
 c.strokeStyle='#ecdcb6';c.lineWidth=1.5*k;c.beginPath();c.moveTo(X(-17),Y(-17));c.lineTo(X(-3),Y(-3));c.moveTo(X(-3),Y(-17));c.lineTo(X(-17),Y(-3));c.stroke();c.fillStyle='#ecdcb6';c.beginPath();c.arc(X(-10),Y(-10),3.700*k,0,TAU);c.fill();
 // weiche Schatten am Hausfuß
 for(const[x,z,w,d]of flaechen)for(const e of[.8,.5,.25])RR(x-w/2-e,z-d/2-e,w+2*e,d+2*e,e,'rgba(60,50,40,.11)');
 saat=s0}

// ---------- Stadt bauen ----------
const teile={};const chunk=(x,z)=>{const k=Math.floor((x+230)/115)+','+Math.floor((z+230)/115);return teile[k]||(teile[k]=new Bau())};
function block(i,j,a){const x=i*BL,z=j*BL,b=chunk(x+10,z+10),r=rand(i,j);
 if(a==='dicht'||a==='platz'){const hoch=r<75?3:r<100?2:2;const flachB=Z()<.25;
  // Häuserzeile an allen vier Straßen, Hof in der Mitte
  const L=[[6,5.8,6.4,5.4],[14,5.8,6.4,5.4],[5.8,13.9,5.6,6],[14.2,13.9,5.600,6]];for(const[px,pz,w,d]of L)haus(b,x+px,z+pz,w,d,hoch+(Z()*2|0),{flach:flachB&&Z()<.6,laengs:pz<8});if(Z()<.8)baum(b,x+10,z+10,1.1);if(a==='dicht'&&r<60){lampe(b,x+2.3+.4,z+2.700);lampe(b,x+17.300,z+17.300)}}
 else if(a==='locker'){const n=Z()<.5?4:3;const P=[[6,6],[14,6],[6,14],[14,14]];for(let q=0;q<4;q++){const[px,pz]=P[q];if(q<n)haus(b,x+px,z+pz,RD(4.2,5.2),RD(4,5),1+(Z()*2|0),{});else{baum(b,x+px-1,z+pz,1.2);baum(b,x+px+1.5,z+pz+1.200,1)}if(Z()<.5)baum(b,x+px+RD(2.6,3),z+pz+RD(2,3),.8)}}
 else if(a==='park2'){for(let q=0;q<9;q++)baum(b,x+RD(4,16),z+RD(4,16),RD(1,1.500))}
 else if(a==='wiese'&&Z()<.5&&r<240&&!amFluss(i,j)){for(let q=0;q<5;q++)baum(b,x+RD(2,18),z+RD(2,18),RD(1.100,1.900))}}
for(const q in art){const[i,j]=q.split(',').map(Number);block(i,j,art[q])}
// Unsere Straße
{const b=chunk(-8,-8);
 // Küche: Haus mit offenem Tor zum Hof
 const h=haus(b,12.200,10,6.500,10,2,{wand:'#fbe7b4',dach:'#d65a3c',laengs:false});b.kiste(7.300,0,9,3.600,2.700,5,'#fff6df');b.vier([9.110-3.4,2.700,11.900],[5.500,2.700,6.300],[9.100,3.700,6.300],[9.100,3.700,11.900],'#ffd21f');b.kiste(6,0,11.300,1,.8,1,'#c98f4e',{oben:'#ffd84a'});b.kiste(6,0,6.800,1,.8,1,'#c98f4e',{oben:'#ffd84a'});b.kiste(6,.8,6.800,.9,.7,.9,'#c98f4e',{oben:'#ffd84a'});
 b.kugel(9.100,5.200,12.400,.9,'#ffd21f',{fein:1,s:[1.250,1,1]});b.rohr(9.100,3.400,12.400,.12,1.200,'#8a5b35',{n:5});for(const[x,z]of[[5,15.500],[9,16.300],[15.500,16.300],[16.400,4]]){baum(b,x,z,.95,'#5fa63a');for(let q=0;q<4;q++)b.kugel(x+RD(-.9,1.100),RD(1.700,2.700),z+RD(.7,1.150),.22,'#ffd21f')}
 // Schule
 const s=flaechen.length;b.kiste(-10,0,15.500,13,6.200,4.500,'#f6c987',{ao:.86});waende(b,-10,15.500,13,4.500,0,2,2.900,{ab:1.700,w:1,h:1.500,tuer:'#7d3f2a'});giebel(b,-10,6.200,15.500,13,4.500,2,'#b8452f','#f6c987',true);flaechen.push([-10,15.500,13,4.500]);
 b.kiste(-10,6,15.700,2.600,4.200,2.600,'#fbe6c2');b.kegel(-10,10.200,15.700,2.300,2.200,'#b8452f',4);b.rohr(-10,8.700,17.050,.85,.1,'#fff',{r:[Math.PI/2,0,0],n:16});b.form(new T.CylinderGeometry(.85,.85,.1,16),-8.680,8.700,15.700,'#ffffff',{r:[0,0,Math.PI/2]});b.kiste(-8.600,8.700,15.700,.06,.6,.1,'#333');b.kiste(-8.600,8.650,15.500,.06,.1,.5,'#333');
 for(const x of[-17.300,-2.800])baum(b,x,16,1.100);baum(b,-3.200,5.200,1);b.rohr(-5,0,11,.08,4.500,'#dfe5ea',{n:5});b.vier([-5,3.500,11],[-3.400,3.500,11],[-3.400,4.400,11],[-5,4.400,11],'#e2483a');b.kiste(-16.200,0,8.900,.15,2.600,.15,'#8893a5');b.kiste(-16,2.200,8.900,.1,1,1.400,'#fff');
 // Freibad
 b.kiste(4.700,0,-5.200,3.200,2.500,3,'#fff',{oben:'#e2483a'});b.vier([6.350,.900,-4],[6.350,.900,-6.400],[6.350,2,-6.400],[6.350,2,-4],'#4fc3e0');flaechen.push([4.700,-5.200,3.200,3]);
 const schirm=(x,z,c)=>{b.rohr(x,0,z,.07,2,'#eee',{n:5});b.kegel(x,1.800,z,1.300,.7,c,8);b.kiste(x+.9,.25,z+.300,1.700,.14,.65,'#fff')};schirm(8,-5.600,'#ff7a5a');schirm(11,-5.200,'#ffd21f');schirm(14,-5.700,'#4fb2df');schirm(16.300,-4.200,'#ff7a5a');schirm(4,-9.800,'#ffd21f');
 b.kiste(15.500,0,-16.800,1,3.200,1,'#ffb52e');b.vier([15,3,-16.300],[16,3,-16.300],[16,.5,-12],[15,.5,-12],'#ff7a5a');b.vier([16,3,-16.300],[15,3,-16.300],[15,.5,-12],[16,.5,-12],'#ff7a5a');b.kiste(6.600,0,-12,.3,1.300,1,'#dfe5ea');b.kiste(7.300,1.200,-12,1.700,.12,.7,'#fff');for(const x of[4,8,12])busch(b,x,-17.200,.8);baum(b,16.800,-17,1.200);
 for(const[x,z,c]of[[9,-12.500,'#ffd21f'],[12.500,-10.500,'#ff7a5a'],[14,-13.500,'#ffb0c0']]){b.form(new T.TorusGeometry(.42,.17,6,12),x,.12,z,c,{r:[Math.PI/2,0,0]});b.kugel(x,.35,z,.3,'#f1c39b')}
 // Park mit Brunnen
 b.rohr(-10,0,-10,2.300,.6,'#d8d2c4',{n:18});b.rohr(-10,.45,-10,2,.2,'#4fc3e0',{n:18});b.rohr(-10,.5,-10,.35,1.500,'#d8d2c4');b.rohr(-10,1.900,-10,.4,.25,'#d8d2c4',{o:2.600,n:12});b.rohr(-10,2.100,-10,.9,.1,'#7fdcef',{n:12});
 for(const[x,z,s]of[[-16,-10,1.300],[-14.500,-6,1.100],[-5.500,-14,1.200],[-10,-16,1.300],[-10,-4.200,1.050],[-4.200,-10,1.150],[-14,-14.500,1]])baum(b,x,z,s);bank(b,-13,-10,1);bank(b,-10,-6.500,0);bank(b,-6.700,-9.500,1);for(const[x,z]of[[-15.500,-3.600],[-3.600,-15.500],[-3.700,-4.500]])lampe(b,x,z);
 for(let q=0;q<26;q++){const w=q/26*TAU;b.kugel(-10+Math.cos(w)*3.050,.18,-10+Math.sin(w)*3.050,.2,W1(['#ff6f8e','#ffd21f','#fff','#ff8b4a']))}
 // Bahnhof mit Bahnsteig
 b.kiste(-31,0,-31.500,11,5,5,'#f1dfc0',{ao:.86});flaechen.push([-31,-31.500,11,5]);fenster(b,-36.500,-29,-25.500,-29,0,1,4,{ab:2.200,w:1.300,h:2.200});fenster(b,-25.500,-29,-25.500,-34,0,1,4,{ab:2.200,w:1.300,h:2.200});giebel(b,-31,5,-31.500,11,5,2,'#48818a','#f1dfc0',true);b.kiste(-31,5,-30,3.600,3,3,'#f1dfc0');b.kegel(-31,8,-30,2.900,2,'#48818a',4);b.rohr(-31,6.600,-28.480,.85,.1,'#ffffff',{r:[Math.PI/2,0,0],n:16});b.kiste(-31,6.500,-28.380,.1,.6,.06,'#333');b.kiste(-30.800,6.500,-28.380,.5,.1,.06,'#333');
 b.kiste(-30,0,-36.300,30,.5,2.200,'#d9d1c0',{oben:'#cfc6b3'});for(let x=-42;x<=-18;x+=6){b.rohr(x,.5,-36,.1,2.700,'#48818a',{n:5})}b.kiste(-30,3.200,-36,27,.2,2.600,'#48818a',{oben:'#5fa3ab'});
 bank(b,-34,-25.500,0);bank(b,-29,-25.500,0);baum(b,-36,-24.500,1);baum(b,-25.200,-23.500,.9);lampe(b,-32,-23.500);
 // parkende Autos und Laternen am Straßenrand
 for(const[x,z,q,c]of[[-1.200,14,1,'#e2483a'],[1.200,-7,1,'#4fa3ea'],[-14,-1.200,0,'#fbfbf5'],[12,1.200,0,'#5bb35a'],[-21.200,-10,1,'#ffb52e'],[-18.800,-33,1,'#7a6fc9'],[-6,18.800,0,'#4fa3ea'],[15,-18.800,0,'#e2483a'],[-28,1.200,0,'#5bb35a']])auto(b,x,z,q,c);
 for(const[x,z]of[[2.500,2.700],[-2.600,-2.700],[2.600,-17],[-17.300,2.600],[-22.600,-17],[2.600,17.300]])lampe(b,x,z)}
// Autos am Straßenrand der übrigen Stadt
for(let q=0;q<260;q++){const i=(RD(-9,9)|0),j=(RD(-9,9)|0),x=i*BL,z=j*BL;if(!bebaut(i,j)||inGross(i,j)||rand(i,j)<45||amFluss(i,j)||j===-2||j===-3)continue;const s=Z()<.5;s?auto(chunk(x,z+9),x+1.200,z+RD(5,15),1,W1(['#e2483a','#4fa3ea','#fbfbf5','#ffb52e','#5bb35a'])):auto(chunk(x+9,z),x+RD(5,15),z+1.200,0,W1(['#e2483a','#4fa3ea','#fbfbf5','#ffb52e','#5bb35a']))}
// Stadion
{const b=chunk(-60,20),O=[];b.o=[-60,20];const cx=-60,cz=20,n=40,ri=[[11,8,.2],[16.500,13.500,6],[17.200,14.200,6],[17.200,14.200,0]];for(let q=0;q<n;q++){const a=q/n*TAU,a2=(q+1)/n*TAU,P=(k,w)=>[cx+Math.cos(w)*ri[k][0],ri[k][2],cz+Math.sin(w)*ri[k][1]];b.vier(P(0,a2),P(0,a),P(1,a),P(1,a2),['#e2483a','#fbf6ea'][(q>>1)%2]);b.vier(P(1,a2),P(1,a),P(2,a),P(2,a2),'#fbf6ea');b.vier(P(3,a2),P(3,a),P(2,a),P(2,a2),'#e6ecf2');const M=(a+a2)/2;if(q%2)b.vier(...[[a+.03,1.200],[a+.03,4.600],[a2-.03,4.600],[a2-.03,1.200]].map(([w,y])=>[cx+Math.cos(w)*17.260,y,cz+Math.sin(w)*14.260]),GLAS,0)}
 for(let s=0;s<6;s++)b.vier([cx-9+s*3,.1,cz+6],[cx-6+s*3,.1,cz+6],[cx-6+s*3,.1,cz-6],[cx-9+s*3,.1,cz-6],s%2?'#5fb043':'#6fc04e');b.kiste(cx,.1,cz,.2,.05,12,'#fff');
 for(const[x,z]of[[-15,-13],[15,-13],[-15,13],[15,13]]){b.rohr(cx+x,0,cz+z,.35,13,'#dfe6ee',{n:6});b.kiste(cx+x,13,cz+z,3.200,2,1,'#f4f7fa');b.vier([cx+x-1.400,13.200,cz+z+.55],[cx+x+1.400,13.200,cz+z+.55],[cx+x+1.400,14.800,cz+z+.55],[cx+x-1.400,14.800,cz+z+.55],'#fff7d0',0)}flaechen.push([cx,cz,33,27])}
// Bürotürme
{const b=chunk(-60,-80);for(const[x,z,w,h,c]of[[-72,-92,9,30,'#8fb9d6'],[-59,-93,8,22,'#e9e2d3'],[-47,-91,8,34,'#6f9cc4'],[-73,-78,9,20,'#efe6d6'],[-60,-79,7,40,'#a9cfe3'],[-48,-77,8,18,'#8fb9d6'],[-71,-66,8,14,'#8fb9d6'],[-54,-66,9,12,'#e9e2d3']]){b.o=[x,z];b.kiste(x,0,z,w,h,w,c,{oben:'#c6ccd2'});flaechen.push([x,z,w,w]);waende(b,x,z,w,w,.6,Math.floor(h/2.300)-1,2.300,{ab:1.350,w:.95,h:1.500,glatt:1});b.kiste(x,h,z,w*.5,1.300,w*.5,'#d5dade');if(h>32)b.rohr(x,h+1.300,z,.15,5,'#e2483a',{n:5})}for(const[x,z]of[[-65,-72],[-44,-66],[-66,-86],[-53,-85]])baum(b,x,z,1.200)}
// Jahrmarkt: Zelte und Buden (das Riesenrad dreht sich und steht extra)
{const b=chunk(60,-20);const zelt=(x,z,r,h,c)=>{b.o=[x,z];b.rohr(x,0,z,r,h*.5,'#fff6e2',{n:12});b.form(new T.ConeGeometry(r*1.120,h*.8,12),x,h*.9,z,c);b.kugel(x,h*1.350,z,.4,'#ffd21f');flaechen.push([x,z,r*1.700,r*1.700])};zelt(49,-30,5.500,8,'#e2483a');zelt(50,-10,4,6,'#4fa3ea');zelt(73,-6.500,3.500,5,'#ffb52e');for(const[x,z,c]of[[60,-6,'#ff7a5a'],[64.500,-6,'#ffd21f'],[45.500,-19,'#5bb35a'],[60,-34.500,'#ff7a5a'],[74,-33,'#4fa3ea']]){b.kiste(x,0,z,3,2,2.400,'#fff6e2');b.vier([x-1.800,2,z+2],[x+1.800,2,z+2],[x+1.800,3,z-1.300],[x-1.800,3,z-1.300],c)}for(const[x,z]of[[44,-36],[77,-12],[55,-4],[70,-36]])baum(b,x,z,1.200)}
const UMLAND={a:[375,163],b:[99,339],c:[-354,-113],d:[-177,-389]};
for(const k in UMLAND){const[cx,cz]=UMLAND[k],b=new Bau(),n0=flaechen.length;for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const x=cx+i*21+RD(-3,3),z=cz+j*21+RD(-3,3),d=Math.hypot(i,j)+RD(-.5,.5);if(d>3.300||Math.abs(i)<1&&Math.abs(j)<1)continue;if(d>2.600&&Z()<.6)baum(b,x,z,RD(3,4.500));else haus(b,x,z,RD(9,12),RD(8,11),d<2?4:2+(Z()*2|0),{ab:3.500})}
 b.o=[cx,cz];const kx=cx-24,kz=cz-4;b.kiste(kx,0,kz,9,24,9,'#fbf6ea');b.kegel(kx,24,kz,7.500,17,'#48818a',4);flaechen.length=n0;teile['u'+k]=b}
for(const k in teile){const m=teile[k].netz(STADT);m.customDepthMaterial=TIEFE;m.frustumCulled=true;sz.add(m)}

// ---------- Boden: großes Bild für die Stadt, scharfes für die Straße, Land als Rechenbild ----------
// Nachts leuchten die Straßen
function bodenStoff(t){const m=new T.MeshLambertMaterial({map:t,transparent:true,depthWrite:false});m.onBeforeCompile=q=>{mitRevier(q);q.uniforms.uN=U.uN;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=(modelMatrix*vec4(position,1.)).xz;');q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vP;uniform float uN;'+REVIER).replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=ruhig(diffuseColor.rgb,rev(vP),.4);').replace('#include <opaque_fragment>','vec2 g=abs(mod(vP+10.,20.)-10.);float fl=100.-.28*(vP.y+20.)+6.*sin(vP.y/28.);float gw=(exp(-g.x*.42)*(.25+1.5*exp(-g.y*.5))+exp(-g.y*.42)*(.25+1.5*exp(-g.x*.5)))*smoothstep(215.,150.,length(vP+8.))*smoothstep(9.,20.,abs(vP.x-fl));outgoingLight+=vec3(1.,.55,.17)*gw*uN*.42;\n#include <opaque_fragment>')};return m}
function bild(px,x0,z0,b,fein,weich){const c=document.createElement('canvas');c.width=c.height=px;const x=c.getContext('2d');malBoden(x,px/b,x0,z0,fein);x.globalCompositeOperation='destination-in';const m=px/2;if(weich==='rund'){const g=x.createRadialGradient(m,m,m*.86,m,m,m*.99);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,px,px)}else{for(const[a,b2]of[[0,1],[1,0]]){const g=x.createLinearGradient(0,0,a*px,b2*px);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.04,'#000');g.addColorStop(.96,'#000');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,px,px)}}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const o=new T.Mesh(new T.PlaneGeometry(b,b).rotateX(-Math.PI/2),bodenStoff(t));o.position.set(x0+b/2,0,z0+b/2);o.receiveShadow=true;return o}
const boden=bild(2048,-240,-240,480,false,'rund');boden.position.y=0;boden.renderOrder=-3;
const nahB=bild(2048,-48,-48,76,true,'eckig');nahB.position.y=.01;nahB.renderOrder=-2;
const RAUSCH='float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return nn(p)*.5+nn(p*2.1+7.)*.3+nn(p*4.3+3.)*.2;}\n';
const lm=new T.MeshLambertMaterial({color:0xffffff});lm.onBeforeCompile=q=>{mitRevier(q);q.uniforms.uN=U.uN;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position.xz;');
 q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vP;uniform float uN;'+REVIER+RAUSCH).replace('#include <color_fragment>',`
 float r=length(vP);vec3 wi=vec3(.305,.53,.105);
 vec2 g=vP+18.*vec2(nn(vP*.012),nn(vP*.012+9.));float w=.35*floor(nn(vP*.0016)*4.);mat2 M=mat2(cos(w),-sin(w),sin(w),cos(w));g=M*g;vec2 z=vec2(58.,36.),id=floor(g/z),f=fract(g/z);id.x+=step(.5,hh(id.yy))*.37;
 float h=hh(id+3.1);vec3 c=h<.3?vec3(.36,.56,.12):h<.5?vec3(.62,.55,.16):h<.66?vec3(.24,.45,.10):h<.8?vec3(.74,.62,.24):h<.9?vec3(.42,.27,.13):vec3(.45,.62,.17);
 c*=.93+.1*step(.5,fract(g.y*.16+h));float ra=min(min(f.x,1.-f.x)*z.x,min(f.y,1.-f.y)*z.y);c=mix(vec3(.2,.38,.09),c,smoothstep(.4,2.4,ra));
 vec3 L=mix(wi,c,smoothstep(205.,265.,r+30.*nn(vP*.03)));
 float wa=smoothstep(.56,.6,fb(vP*.0042+2.))*smoothstep(230.,300.,r);L=mix(L,vec3(.075,.2,.06)*(.75+.6*nn(vP*.14)),wa);
 float fl=abs(vP.x-(100.-.28*(vP.y+20.)+6.*sin(vP.y/28.)+smoothstep(200.,700.,abs(vP.y))*160.*sin(vP.y/330.)));L=mix(L,vec3(.62,.55,.3),(1.-smoothstep(9.,12.,fl)));L=mix(L,vec3(.045,.29,.55),1.-smoothstep(8.,9.,fl));
 L=mix(L,mix(wi*1.15,L,.5),uQ*(1.-smoothstep(.0,.02,L.b-L.g)));
 // Landstraßen und Dörfer
 float st=min(abs(vP.x+vP.y*.25+30.*sin(vP.y*.006)),abs(vP.y-vP.x*.35+40.*sin(vP.x*.005)));L=mix(L,vec3(.5,.5,.52),(1.-smoothstep(1.6,2.6,st))*smoothstep(215.,235.,r)*(1.-uN*.5));
 vec2 dz=vP/330.,di=floor(dz);vec2 dm=(di+.25+.5*vec2(hh(di),hh(di+5.)))*330.;float dr=length(vP-dm),dg=26.+34.*hh(di+8.);float da=(1.-smoothstep(dg*.6,dg,dr+14.*nn(vP*.08)))*smoothstep(300.,380.,r)*step(.35,hh(di+2.))*step(12.,fl);
 vec2 hz=floor(vP/6.5),hf=fract(vP/6.5);float ho=hh(hz);vec3 hc=ho<.4?vec3(.6,.13,.06):ho<.6?vec3(.42,.12,.07):ho<.75?vec3(.8,.72,.58):vec3(.25,.42,.1);float hq=step(.14,hf.x)*step(hf.x,.8)*step(.18,hf.y)*step(hf.y,.78);L=mix(L,mix(vec3(.55,.5,.42),hc,hq),da);
 diffuseColor.rgb*=ruhig(L,rev(vP),.5);float licht=uN*(da*hq*step(.45,ho)*2.6+(1.-smoothstep(.8,3.,st))*step(300.,r)*.5);`).replace('#include <opaque_fragment>','outgoingLight+=vec3(1.,.62,.24)*licht;\n#include <opaque_fragment>')};
const land=new T.Mesh(new T.PlaneGeometry(24000,24000).rotateX(-Math.PI/2),lm);land.position.y=-.05;land.renderOrder=-4;sz.add(land,boden,nahB);
// Landstraßen zu den Städtchen
for(const k in UMLAND){const p=WK.STUFE[2].orte[k].weg,P=[];for(let i=1;i<p.length;i++)for(let t=0;t<=20;t++){const q=[mix(p[i-1][0],p[i][0],t/20),mix(p[i-1][1],p[i][1],t/20)];if(Math.hypot(q[0],q[1])>165)P.push(q)}const g=bandGeo(P,9),o=new T.Mesh(g,new T.MeshLambertMaterial({color:'#8d929e'}));o.position.y=.03;o.renderOrder=-1;o.receiveShadow=true;sz.add(o)}
// kleine Brücken
{const b=new Bau();for(const j of[-9,-6,-3,0,3,6,9]){const z=j*BL,x=fluss(z);if(j===-2)continue;b.kiste(x,.05,z,FB*2+7,.45,5,'#c9bfae',{oben:'#8d8f98'});b.kiste(x,.5,z+2.300,FB*2+7,.6,.3,'#e8dfce');b.kiste(x,.5,z-2.300,FB*2+7,.6,.3,'#e8dfce')}const m=b.netz(STADT);m.customDepthMaterial=TIEFE;sz.add(m)}

// ---------- Eigene Sachen: Stände, Werke, Wagen ----------
const flasche=(b,x,y,z,s=1)=>{b.rohr(x,y,z,.16*s,.42*s,'#ffd21f',{n:7});b.rohr(x,y+.42*s,z,.07*s,.2*s,'#ffe98a',{n:6});b.rohr(x,y+.6*s,z,.09*s,.07*s,'#e2483a',{n:6})};
const standBau=bau(b=>{b.kiste(0,0,0,1.500,1.100,3.200,'#fff6df',{rund:1,oben:'#c98f4e'});for(let q=0;q<4;q++)b.vier([.77,.1,1.600-q*.8],[.77,.1,1.200-q*.8],[.77,1,1.200-q*.8],[.77,1,1.600-q*.8],'#ffcf2a');for(let q=0;q<4;q++)b.vier([-.700+q*.35,.1,1.620],[-.530+q*.35,.1,1.620],[-.530+q*.35,1,1.620],[-.700+q*.35,1,1.620],'#ffcf2a');
 for(const[x,z]of[[-.65,-1.500],[.65,-1.500],[-.65,1.500],[.65,1.500]])b.rohr(x,1,z,.06,1.700,'#8a5b35',{n:5});for(let q=0;q<8;q++){const z=-1.800+q*.45,c=q%2?'#fff':'#ffc81f';b.vier([1.350,2.450,z+.45],[1.350,2.450,z],[0,3.150,z],[0,3.150,z+.45],c);b.vier([-1.350,2.450,z],[-1.350,2.450,z+.45],[0,3.150,z+.45],[0,3.150,z],c);b.vier([1.350,2.200,z+.45],[1.350,2.200,z],[1.350,2.450,z],[1.350,2.450,z+.45],c)}b.drei([1.350,2.450,1.800],[0,3.150,1.800],[-1.350,2.450,1.800],'#ffe07a');
 b.kugel(0,3.700,0,.62,'#ffd21f',{fein:1,s:[1,.8,1.250]});b.kugel(.1,4.200,-.1,.2,'#5fa63a',{s:[1.600,.5,1]})});
const standF=bau(b=>{for(let q=0;q<4;q++)for(let r=0;r<2;r++)flasche(b,-.25+r*.5,1.100,-1.100+q*.7,1.100)});
// Ausbau: Tische und Schirme, dann Fahnen und Kühlwagen, zuletzt der goldene Stern
const ausbau1=bau(b=>{for(const z of[-3.100,3.100]){b.rohr(-.2,0,z,.07,2.100,'#fff',{n:5});b.kegel(-.2,1.900,z,1.250,.6,'#ffd21f',8);b.rohr(-.2,.75,z,.6,.1,'#fff6df',{n:10});for(const[x,q]of[[.7,.2],[-1,-.2]])b.rohr(x-.1,0,z+q,.24,.5,'#e2483a',{n:7})}}),
 ausbau2=bau(b=>{b.kiste(-2.200,0,0,1.500,2.400,3,'#4fa3ea',{rund:1,oben:'#cfe6f7'});b.vier([-1.440,.4,1.200],[-1.440,.4,-1.200],[-1.440,1.900,-1.200],[-1.440,1.900,1.200],'#eaf6fd');for(const z of[-4.300,4.300]){b.rohr(.6,0,z,.07,4.600,'#dfe6ee',{n:5});b.vier([.6,3.300,z],[1.900,3.300,z],[1.900,4.500,z],[.6,4.500,z],'#e2483a')}}),
 ausbau3=bau(b=>{const n=10,P=(i,r)=>{const a=i/n*TAU+Math.PI/2;return[Math.cos(a)*r*.707,5.900+Math.sin(a)*r,-Math.cos(a)*r*.707]};b.rohr(0,3.900,0,.08,1.200,'#d98f0c',{n:5});for(let i=0;i<n;i++){const r1=i%2?.55:1.250,r2=i%2?1.250:.55,A=P(i,r1),B=P(i+1,r2),C=[.3,5.900,.3],D=[-.3,5.900,-.3];b.drei(A,B,C,'#ffd21f');b.drei(B,A,D,'#f0a90c')}});
const karre=bau(b=>{b.kiste(0,.55,0,1.900,.18,1.200,'#a9713f',{rund:1});b.kiste(0,.73,.55,1.900,.35,.1,'#c98f4e',{rund:1});b.kiste(0,.73,-.55,1.900,.35,.1,'#c98f4e',{rund:1});for(const z of[-.72,.72])b.form(new T.TorusGeometry(.45,.11,6,14),-.200,.5,z,'#38465f');b.kiste(1.350,.6,.35,1,.09,.09,'#8a5b35',{rund:1});b.kiste(1.350,.6,-.35,1,.09,.09,'#8a5b35',{rund:1})});
const ladung=bau(b=>{for(let q=0;q<4;q++)for(let r=0;r<2;r++)flasche(b,-.65+q*.44,.74,-.26+r*.52,1.350)});
const lieferwagen=bau(b=>{b.kiste(-.45,.45,0,2.500,1.900,1.600,'#ffd21f',{rund:1,oben:'#ffe36b'});b.kiste(1.200,.45,0,.95,1.250,1.550,'#fff6df',{rund:1});for(const z of[-1,1]){const q=z>0;for(const x of[-1,1.150])b.form(new T.CylinderGeometry(.4,.4,.25,12),x,.4,z*.76,'#2d3647',{r:[Math.PI/2,0,0]})}for(const s of[1,-1]){const z=s*.79;b.vier(...(s>0?[[.95,1.050,z],[1.550,1.050,z],[1.550,1.550,z],[.95,1.550,z]]:[[1.550,1.050,z],[.95,1.050,z],[.95,1.550,z],[1.550,1.550,z]]),GLAS,0);b.kugel(-.45,1.450,s*.8,.5,'#fff',{s:[1,1,.15]})}b.vier([1.690,1.050,.65],[1.690,1.050,-.65],[1.690,1.600,-.65],[1.690,1.600,.65],GLAS,0);b.kiste(-.45,2.350,0,.3,.5,.3,'#8a5b35',{rund:1});b.kugel(-.45,3,0,.5,'#ffd21f',{fein:1,s:[1.300,1,1],})});
const flieger=bau(b=>{b.form(new T.CapsuleGeometry(.5,3.200,4,12),0,.6,0,'#fffaf0',{r:[0,0,Math.PI/2]});b.kugel(2.050,.6,0,.45,'#ffd21f',{fein:1});b.kiste(.1,.5,0,1,.12,5.800,'#ffd21f',{rund:1});b.kiste(-1.900,.7,0,.7,.1,2.200,'#ffd21f',{rund:1});b.kiste(-1.950,.7,0,.8,1.300,.12,'#e2483a',{rund:1});for(const z of[-1.500,1.500])b.form(new T.CylinderGeometry(.24,.24,.9,8),.4,.25,z,'#e2483a',{r:[0,0,Math.PI/2]})});
const fabrik=(w)=>bau(b=>{const x=0,z=0;b.kiste(-3,0,-4,24,7,14,'#f3d9a4',{ao:.86});fenster(b,-15,3,9,3,.5,2,3.200,{ab:2.400,w:1.500,h:1.700});fenster(b,9,3,9,-11,.5,2,3.200,{ab:2.400,w:1.500,h:1.700});for(let q=0;q<4;q++){const X=-15+q*6;b.vier([X,7,3],[X+6,7,3],[X+6,10,3],[X+6,10,3],'#f3d9a4');b.vier([X+6,7,3],[X+6,7,-11],[X+6,10,-11],[X+6,10,3],GLAS,0);b.vier([X,7,3],[X+6,10,3],[X+6,10,-11],[X,7,-11],'#c9573c')}
 for(const X of[-11,-6]){b.rohr(X,7,-7,1.250,13,'#d8694a',{o:.75,n:14});b.rohr(X,18.500,-7,1.100,1.200,'#fff6df',{n:14})}b.rohr(12.500,0,-8,2.600,9,'#dfe6ee',{n:16});b.form(new T.SphereGeometry(2.600,16,8,0,TAU,0,Math.PI/2),12.500,9,-8,'#c3cfdb');b.kiste(4,0,9,12,4.500,8,'#fff6df',{oben:'#c9573c'});for(let q=0;q<3;q++)b.vier([-.8+q*3.900,0,13.050],[2.200+q*3.900,0,13.050],[2.200+q*3.900,3.400,13.050],[-.8+q*3.900,3.400,13.050],'#5f7292');for(let q=0;q<2;q++)b.vier([10.050,0,12.500-q*3.800],[10.050,0,9.700-q*3.800],[10.050,3.400,9.700-q*3.800],[10.050,3.400,12.500-q*3.800],'#5f7292');
 // die große Flasche auf dem Dach
 b.rohr(5,9.500,-5,2.300,6,'#ffd21f',{n:18});b.form(new T.SphereGeometry(2.300,18,8,0,TAU,0,Math.PI/2),5,15.500,-5,'#ffd21f');b.rohr(5,17,-5,.95,3,'#ffe98a',{n:14});b.rohr(5,20,-5,1.150,.9,'#e2483a',{n:14});b.rohr(5,11,-5,2.360,2.700,'#fffaf0',{n:18,offen:1});for(let q=0;q<5;q++)b.kiste(-13+q*2.200,0,12.500-(q%2)*2,1.700,1.300,1.700,'#c98f4e',{oben:'#ffd84a'})});
const lok=bau(b=>{for(let q=0;q<3;q++){const x=-9.500*q;b.kiste(x,.6,0,9,2.700,2.300,q?'#fff6df':'#e2483a',{rund:1,oben:'#c6ccd2'});b.kiste(x,.6,0,9.040,.8,2.340,'#e2483a',{rund:1});fenster(b,x-4.300,1.150,x+4.300,1.150,1,1,2,{ab:1.500,w:1,h:1,glatt:1});b.kiste(x,.2,0,8,.4,1.800,'#38465f',{rund:1})}});
const radB=bau(b=>{const n=12;for(const z of[-.8,.8]){b.form(new T.TorusGeometry(9,.22,6,36),0,0,z,'#fff');for(let q=0;q<n;q++){const a=q/n*TAU;b.kiste(0,0,z,.16,0,.1,'#fff');b.form(new T.BoxGeometry(.18,9,.14),Math.cos(a)*4.500,Math.sin(a)*4.500,z,'#e2483a',{r:[0,0,a-Math.PI/2]})}}});
const gondel=bau(b=>{b.kiste(0,-1.500,0,1.600,1.100,1.700,'#ffffff',{a:.5,rund:1});b.kegel(0,-.25,0,1.350,.7,'#fff6df',8)});
const mensch=bau(b=>{b.kiste(-.13,0,.13,.2,.55,.2,'#3f4d6b',{rund:1});b.kiste(.13,0,-.13,.2,.55,.2,'#3f4d6b',{rund:1});b.form(new T.CapsuleGeometry(.33,.45,2,8),0,.95,0,'#ffffff',{a:.5});b.kugel(.03,1.620,0,.32,'#f3c9a2');b.kugel(-.09,1.740,0,.31,'#5a3a22',{s:[1,.84,1.030]})});
const KM=new Bau();KM.kiste(0,0,0,1,1,1,'#fff');

const schg=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(40,40,50,.5)');g.addColorStop(1,'rgba(40,40,50,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
function bandGeo(R,br){const pos=[],nor=[],ix=[];for(let i=0;i<R.length;i++){const a=R[Math.max(0,i-1)],b=R[Math.min(R.length-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/d*br/2,nz=(b[0]-a[0])/d*br/2;pos.push(R[i][0]+nx,0,R[i][1]+nz,R[i][0]-nx,0,R[i][1]-nz);nor.push(0,1,0,0,1,0);if(i){const q=i*2;ix.push(q-2,q,q-1,q,q+1,q-1)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setIndex(ix);return g}
const flGeo=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),flMat=new T.MeshBasicMaterial({map:schg,transparent:true,depthWrite:false});
const schat=new T.InstancedMesh(flGeo,flMat,420);schat.frustumCulled=false;schat.renderOrder=-1;sz.add(schat);let nS=0;
const inst=(b,n,m=MAT)=>{const o=new T.InstancedMesh(b.geo(),m,n);o.frustumCulled=false;o.count=0;o.receiveShadow=true;for(let i=0;i<n;i++)o.setColorAt(i,new T.Color(1,1,1));sz.add(o);return o};
const leute=inst(mensch,260),flInst=inst(bau(b=>flasche(b,0,0,0,1.100)),260);
const autoI=inst(bau(b=>{auto(b,0,0,0,'#ffffff');for(let i=3;i<b.c.length;i+=4);}),60);
{const c=autoI.geometry.attributes.color;for(let i=0;i<c.count;i++)if(c.getX(i)>250&&c.getY(i)>250)c.setW(i,127);} // Lack der fahrenden Autos färbbar
const M=new T.Matrix4(),Q=new T.Quaternion(),V=new T.Vector3(),SK=new T.Vector3(),AY=new T.Vector3(0,1,0),EU=new T.Euler();
const setz=(o,i,x,y,z,w,s=1,kipp=0,sy=s)=>{EU.set(0,w,kipp,'YXZ');Q.setFromEuler(EU);V.set(x,y,z);SK.set(s,sy,s);M.compose(V,Q,SK);o.setMatrixAt(i,M)};
const fleck=(x,z,w,d=w)=>{if(nS>=420)return;Q.identity();V.set(x,.05,z);SK.set(w,1,d);M.compose(V,Q,SK);schat.setMatrixAt(nS++,M)};

// ---------- Plätze ----------
// stand: Ort des Stands, schl: Anfang der Schlange und Richtung, her: woher Leute kommen, hin: wohin sie gehen
const ORT={schule:{stand:[-9,3.800],dreh:0,schl:[-7.300,3.700,1,0],her:[[-9,13],[-10.500,13]],hin:[[-19,3],[-2.500,14],[-14,8]],pin:4.800},
 bad:{stand:[3.900,-14],dreh:0,schl:[5.800,-14,.35,.94],her:[[6.500,-6],[9,-6.500]],hin:[[3,-17],[17,-7],[9,-6.500]],pin:4.800},
 bahnhof:{stand:[-23.900,-27],dreh:0,schl:[-25.700,-27,-1,.12],her:[[-25,-35.500],[-29,-35.500],[-22.500,-34]],hin:[[-37,-22.500],[-22.500,-19],[-34,-28]],pin:4.800},
 markt:{stand:[43.500,-20],gross:5.200,schl:[46,-20,1,0],her:[],hin:[],pin:21},stadion:{stand:[-43.300,20],gross:5.200,her:[],hin:[],pin:21},buero:{stand:[-43.500,-84],gross:5.200,her:[],hin:[],pin:21},
 ...Object.fromEntries(Object.entries(UMLAND).map(([k,p])=>[k,{stand:[p[0]+4,p[1]+4],gross:15,her:[],hin:[],pin:62}])),stadt:{stand:[-8,-8],pin:60},fluss:{stand:[40,80],pin:14,werk:1},bahn:{stand:[20,-60],pin:14,werk:1},kueche:{stand:[5.500,9],pin:5.500},strasse:{stand:[-8,-6],pin:20}};
const staende={};
const plus=g=>{g.plus=[ausbau1,ausbau2,ausbau3].map(b=>{const m=b.netz(MAT);m.visible=false;g.add(m);return m})};
const ausbauBild=(g,n)=>g.plus&&g.plus.forEach((m,i)=>m.visible=n>=[4,7,10][i]);
// Kopien für die Weltkugel
const modell=n=>{const g=new T.Group();if(n==='stand'){g.add(standBau.netz(MAT,false),standF.netz(MAT,false));plus(g)}else if(n==='werk'){const f=fabrik().netz(MAT,false);g.add(f)}else g.add((n==='flieger'?flieger:lieferwagen).netz(MAT,false));return g};
for(const k in ORT){const o=ORT[k];if(o.werk){const g=new T.Group();const f=fabrik().netz(MAT);f.position.set(-1,0,-1);g.add(f);g.position.set(o.stand[0],0,o.stand[1]);g.visible=false;sz.add(g);staende[k]={g,t:-1};continue}if(k==='kueche'||k==='strasse')continue;const g=new T.Group(),m=standBau.netz(MAT),f=standF.netz(MAT,false);g.add(m,f);const S=o.gross>1?o.gross:o.gross?3.600:1;g.scale.setScalar(S);g.position.set(o.stand[0],0,o.stand[1]);if(k==='bahnhof'||k==='markt')g.rotation.y=0;g.visible=false;sz.add(g);plus(g);staende[k]={g,f,t:-1,S}}
const rad=new T.Group();{const m=radB.netz(MAT);rad.add(m);rad.g=[];for(let q=0;q<12;q++){const o=gondel.netz(MAT,false);const f=new T.Color(['#ff7a5a','#ffd21f','#4fa3ea','#5bb35a'][q%4]);const i=new T.InstancedMesh(o.geometry,MAT,1);i.setMatrixAt(0,new T.Matrix4());i.setColorAt(0,f);i.frustumCulled=false;rad.add(i);rad.g.push(i)}rad.position.set(68,11,-21);rad.rotation.y=Math.PI/4;const s=bau(b=>{for(const z of[-1.500,1.500])for(const x of[-4,4])b.form(new T.BoxGeometry(.4,12,.4),x/2,-5.500,z,'#4fa3ea',{r:[0,0,x>0?.35:-.35]});b.kugel(0,0,0,.8,'#ffd21f')}).netz(MAT);const G=new T.Group();G.add(s);G.position.copy(rad.position);G.rotation.y=Math.PI/4;sz.add(G,rad);rad.st=G}
const zug=lok.netz(MAT);zug.position.set(-200,0,-40);sz.add(zug);
// Rauch und Funken
const rauchI=new T.InstancedMesh(new T.IcosahedronGeometry(1,2),new T.MeshLambertMaterial({color:0xffffff,emissive:0x8a98ac,emissiveIntensity:.5}),70);rauchI.frustumCulled=false;rauchI.count=0;sz.add(rauchI);const puffs=[];
const puff=(x,y,z,s,v=1,l=2.600)=>{if(puffs.length<70)puffs.push({x,y,z,s,v,t:0,l,dx:Math.random()-.5,dz:Math.random()-.5})};

// ---------- Strecken: fließende Punkte auf der Straße ----------
const strecken={};
function strecke(id,p,br){if(strecken[id])return;const P=[];let L=0;const pos=[],uv=[],ix=[];
 // Ecken runden
 const R=[p[0]];for(let i=1;i<p.length-1;i++){const a=p[i-1],b=p[i],c=p[i+1],l1=Math.hypot(b[0]-a[0],b[1]-a[1]),l2=Math.hypot(c[0]-b[0],c[1]-b[1]),r=Math.min(br*2.200,l1/2,l2/2);const A=[b[0]+(a[0]-b[0])/l1*r,b[1]+(a[1]-b[1])/l1*r],C=[b[0]+(c[0]-b[0])/l2*r,b[1]+(c[1]-b[1])/l2*r];for(let t=0;t<=6;t++){const k=t/6;R.push([mix(mix(A[0],b[0],k),mix(b[0],C[0],k),k),mix(mix(A[1],b[1],k),mix(b[1],C[1],k),k)])}}R.push(p[p.length-1]);
 for(let i=0;i<R.length;i++){const a=R[Math.max(0,i-1)],b=R[Math.min(R.length-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/d*br/2,nz=(b[0]-a[0])/d*br/2;if(i)L+=Math.hypot(R[i][0]-R[i-1][0],R[i][1]-R[i-1][1]);pos.push(R[i][0]+nx,0,R[i][1]+nz,R[i][0]-nx,0,R[i][1]-nz);uv.push(L,0,L,1);if(i){const q=i*2;ix.push(q-2,q-1,q,q,q-1,q+1)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:br<2,side:T.DoubleSide,uniforms:{t:{value:0},k:{value:0},l:{value:L},b:{value:br},n:U.uN},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float t,k,l,b,n;void main(){if(u.x>k*l)discard;float s=b*2.4,q=fract((u.x-t*b*3.)/s)*2.4-.7;vec2 p=vec2(q,(u.y-.5));float d=length(vec2(max(abs(p.x)-.35,0.),p.y));float a=1.-smoothstep(.26,.36,d);gl_FragColor=vec4(mix(vec3(1.,.84,.12),vec3(1.,.95,.6),n),a*.95);\n#include <colorspace_fragment>\n}'});
 const o=new T.Mesh(g,m);o.position.y=.06;o.renderOrder=br<2?0:2;o.frustumCulled=false;sz.add(o);strecken[id]={o,m,t:0}}
const weich=(p)=>{const L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return L};
const auf=(p,d)=>{const L=weich(p),g=L[L.length-1];d=kl(d,0,g);const an=q=>{q=kl(q,0,g);let i=1;while(i<L.length-1&&L[i]<q)i++;const k=(q-L[i-1])/(L[i]-L[i-1]||1);return[mix(p[i-1][0],p[i][0],k),mix(p[i-1][1],p[i][1],k)]};const a=an(d-.9),b=an(d+.9),m=an(d);return{x:(a[0]+b[0]+m[0])/3,z:(a[1]+b[1]+m[1])/3,w:Math.atan2(-(b[1]-a[1]),b[0]-a[0])}};

// ---------- Leute ----------
const HEMD=['#e2483a','#4fa3ea','#5bb35a','#ffb52e','#a56fd0','#ff8fa8','#38a3a5','#f4f1e8'],HAAR=['#5a3a22','#2c2320','#c98f4e','#e8c46a','#8d8d92'];
const schlangen={schule:[],bad:[],bahnhof:[]},frei=[],spazier=[];
const person=(x,z)=>({x,z,w:0,hemd:new T.Color(HEMD[Math.random()*HEMD.length|0]),g:.92+Math.random()*.16,ph:Math.random()*9,v:2.600+Math.random(),fl:false,ziel:null,t:0});
function kunde(k){const o=ORT[k],L=schlangen[k];if(!L)return;const h=o.her[Math.random()*o.her.length|0],p=person(h[0]+(Math.random()-.5)*2,h[1]+(Math.random()-.5)*1.500);p.v=k==='bahnhof'?4.600:4;if(k==='schule'){p.g*=.8}L.push(p)}
function gekauft(k){const p=schlangen[k]&&schlangen[k].shift();if(!p)return;p.fl=true;p.hops=1;gehWeg(k,p)}
const gehWeg=(k,p)=>{const h=ORT[k].hin,q=h[Math.random()*h.length|0];p.ziel=[q[0]+(Math.random()-.5)*3,q[1]+(Math.random()-.5)*3];p.t=9;frei.push(p)};
const slot=(k,i)=>{const[x,z,dx,dz]=ORT[k].schl,r=i/9|0,q=i%9;return[x+dx*q*.95-dz*r*1.100,z+dz*q*.95+dx*r*1.100]};
const geh=(p,x,z,dt)=>{const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d>.08){const s=Math.min(d,p.v*dt);p.x+=dx/d*s;p.z+=dz/d*s;const w=Math.atan2(-dz,dx);let e=w-p.w;e=Math.atan2(Math.sin(e),Math.cos(e));p.w+=e*Math.min(1,dt*10);p.lauf=1}else p.lauf=0;return d<.15};
for(let i=0;i<16;i++){const p=person(0,0);p.pf=[[[-2.600,-30],[-2.600,-2.600],[-30,-2.600]],[[2.600,17],[2.600,2.600],[30,2.600]],[[-17.400,18],[-17.400,2.600],[-34,2.600]],[[-22.600,-17],[-22.600,-2.600],[-2.600,-2.600],[-2.600,-17]],[[17.400,-3],[2.600,-2.600],[2.600,-18]],[[-10,-6.500],[-6,-10],[-10,-13.500],[-14,-10]]][i%6];p.i=i%2;p.v=1.500+Math.random()*.6;const a=p.pf[0];p.x=a[0]+Math.random()*6-3;p.z=a[1]+Math.random()*6;spazier.push(p)}
// fahrende Autos
const autos=[];const LX=[-160,-140,-120,-100,-20,0,20,120,140],LZ=[-160,-140,-120,-100,-20,0,40,60,120,140];
for(let i=0;i<54;i++){const q=Math.random()<.5,l=q?LX:LZ,a=l[Math.random()*l.length|0];autos.push({q,a,s:Math.random()<.5?1:-1,p:Math.random()*320-160,v:7+Math.random()*4});autoI.setColorAt(i,new T.Color(['#e2483a','#4fa3ea','#fbfbf5','#ffb52e','#5bb35a','#8d96a8'][i%6]))}

// ---------- Kamera ----------
const blick={x:-8,z:-6,w:36,n:52},von={...blick},nach={...blick};let kt=1,kd=1,kf=null,breite=1,hoehe=1,oben=0,unten=0;
const fahr=(z,d=1.200,f)=>{Object.assign(von,blick);Object.assign(nach,blick,z);kt=0;kd=d;kf=f||null};
const R0=new T.Vector3();
function stelle(){const n=blick.n*Math.PI/180,a=breite/hoehe,f=cam.fov*Math.PI/360,d=Math.max(blick.w*1.950/2/Math.tan(f),blick.w/2/Math.tan(f)/a);const c=Math.cos(n)*d*Math.SQRT1_2;cam.near=Math.max(1,d*.25);cam.far=d*2.600+500;cam.position.set(blick.x+c,Math.sin(n)*d,blick.z+c);cam.up.set(0,1,0);if(n>1.55)cam.up.set(-1,0,-1).normalize();cam.lookAt(blick.x,0,blick.z);cam.setViewOffset(breite,hoehe,0,(unten-oben)/2,breite,hoehe);cam.updateMatrixWorld();return d}
let schW=0;function schattenRahmen(w){const r=Math.min(w*1.350,215);if(Math.abs(r-schW)/r<.12&&schW)return;schW=r;const c=so.shadow.camera;c.left=-r;c.right=r;c.top=r;c.bottom=-r;c.near=10;c.far=700;c.updateProjectionMatrix();so.shadow.normalBias=r>90?.35:.08;ren.shadowMap.needsUpdate=true}
const schatten=()=>{ren.shadowMap.needsUpdate=true};
const schirm=(x,z,y=0)=>{R0.set(x,y,z).project(cam);return[(R0.x+1)/2*breite,(1-R0.y)/2*hoehe]};
function groesse(o,u){breite=innerWidth;hoehe=innerHeight;oben=o;unten=u;const d=window.Perf?Perf.dpr(2):Math.min(2,devicePixelRatio);ren.setPixelRatio(d);ren.setSize(breite,hoehe,false);cam.aspect=breite/hoehe;cam.updateProjectionMatrix();stelle();WK_KUGEL.groesse(breite,hoehe)}

// ---------- Wolken beim Aufstieg ----------
const wt=new T.CanvasTexture(schg.image);const wolken=[];{const im=new Image();im.onload=()=>{wt.dispose();wt.image=im;wt.wrapS=wt.wrapT=T.RepeatWrapping||1000;wt.needsUpdate=true};im.src='../art/weltkonzern/wolken.webp'}
for(const[h,s,o]of[[900,2600,.6],[1900,5200,.85],[3800,11000,1]]){const m=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,uniforms:{b:{value:wt},t:{value:0},a:{value:0},n:U.uN,v:{value:h*.0007}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D b;uniform float t,a,n,v;void main(){float c=texture2D(b,u*3.2+v+vec2(t*.004,0.)).r;c=smoothstep(.12,.8,c*1.2);float r=1.-smoothstep(.3,.5,length(u-.5));gl_FragColor=vec4(mix(vec3(1.,.99,.97),vec3(.33,.38,.6),n),c*a*r);\n#include <colorspace_fragment>\n}'});const g=new T.Mesh(new T.PlaneGeometry(s*4,s*4).rotateX(-Math.PI/2),m);g.position.set(-8,h,-6);g.rotation.y=h;g.renderOrder=9;g.visible=false;g.h=h;g.o=o;sz.add(g);wolken.push(g)}

// ---------- Takt ----------
let zeit=0,zugT=99,s=null;const bereitS=new Set();
const TAG={h:new T.Color(0xe6f2ff),g:new T.Color(0xc2a878),s:new T.Color(0xffeccb)},AB={h:new T.Color(0x5a6fc0),g:new T.Color(0x2c2a50),s:new T.Color(0x8f9be8)};
function takt(st,dt){s=st;zeit+=dt;gebiet(dt);
 if(kt<1){kt=Math.min(1,kt+dt/kd);const k=kd>2.500?kt*kt*kt*(kt*(kt*6-15)+10):glatt(kt);blick.w=Math.exp(mix(Math.log(von.w),Math.log(nach.w),k));/* Schwenk im Takt der Höhe, sonst rutscht der Boden weg */const q=von.w===nach.w?k:(blick.w-von.w)/(nach.w-von.w);blick.x=mix(von.x,nach.x,q);blick.z=mix(von.z,nach.z,q);blick.n=mix(von.n,nach.n,k);if(kt===1&&kf){const f=kf;kf=null;f()}}
 const d=stelle();const H=cam.position.y;
 if(H<9000){const zr=Math.max(blick.w*.9,40);const zR=kt<1?Math.min(700,zr):blick.w>90?Math.min(blick.w>300?700:420,U.uR.value+dt*150):0;if(U.uR.value<zR){U.uR.value=zR;if(zR<240&&(takt.n=(takt.n||0)+1)%3===0)schatten()}land.visible=blick.w>70;schattenRahmen(blick.w);so.target.position.set(kl(blick.x,-60,60),0,kl(blick.z,-60,60));so.position.set(so.target.position.x-120,250,so.target.position.z+150);so.target.updateMatrixWorld()}
 const n=U.uN.value;hemi.color.copy(TAG.h).lerp(AB.h,n);hemi.groundColor.copy(TAG.g).lerp(AB.g,n);hemi.intensity=mix(2.150,.95,n);so.color.copy(TAG.s).lerp(AB.s,n);so.intensity=mix(3,.5,n);
 for(const w of wolken){const e=H-w.h,sicht=blick.w>780;w.visible=sicht&&e>20;if(w.visible){w.material.uniforms.a.value=w.o*kl(e/(w.h*.35));w.material.uniforms.t.value=zeit}}
 nS=0;const nahe=blick.w<130;let nL=0,nF=0;
 const zeigP=p=>{const h=p.hops?Math.abs(Math.sin(zeit*9+p.ph))*.35:p.lauf?Math.abs(Math.sin(zeit*9+p.ph))*.13:Math.sin(zeit*2+p.ph)*.02+.02;setz(leute,nL,p.x,h,p.z,p.w,p.g*1.080,p.lauf?Math.sin(zeit*9+p.ph)*.07:0);leute.setColorAt(nL,p.hemd);if(p.fl){setz(flInst,nF++,p.x+Math.cos(p.w)*.3-Math.sin(p.w)*-.3,h+1,p.z-Math.sin(p.w)*.3+.2,0,.95)}nL++;fleck(p.x,p.z,1.150)};
 if(nahe){for(const k in schlangen){const L=schlangen[k];for(let i=0;i<L.length;i++){const p=L[i],q=slot(k,i);if(geh(p,q[0],q[1],dt)){const o=ORT[k].stand;p.w=Math.atan2(-(o[1]-p.z),o[0]-p.x)}zeigP(p)}}
  for(let i=frei.length-1;i>=0;i--){const p=frei[i];p.t-=dt;if(p.hops)p.hops=Math.max(0,p.hops-dt);if(geh(p,p.ziel[0],p.ziel[1],dt)||p.t<0)frei.splice(i,1);else zeigP(p)}
  for(const p of spazier){const z=p.pf[p.i];if(geh(p,z[0],z[1],dt))p.i=(p.i+1)%p.pf.length;zeigP(p)}}
 leute.count=nL;flInst.count=nF;leute.instanceMatrix.needsUpdate=flInst.instanceMatrix.needsUpdate=true;if(leute.instanceColor)leute.instanceColor.needsUpdate=true;
 // Autos
 let nA=0;const gA=blick.w>90?1.700:1;for(const a of autos){a.p+=a.v*a.s*dt*(gA>1?1.500:1);if(a.p>165)a.p=-165;if(a.p<-165)a.p=165;const x=a.q?a.a-a.s*.95:a.p,z=a.q?a.p:a.a+a.s*.95;if(Math.hypot(x+8,z+8)>U.uR.value||nahe&&Math.abs(x)<5&&Math.abs(z)<30||z<-120&&a.q&&false)continue;const m=[Math.floor(x/BL),Math.floor(z/BL)];if(Math.abs(fluss(z)-x)<14||!(bebaut(m[0],m[1])))continue;setz(autoI,nA,x,0,z,a.q?(a.s>0?-Math.PI/2:Math.PI/2):(a.s>0?0:Math.PI),gA);nA++;fleck(x,z,3.600*gA,3*gA)}autoI.count=nA;autoI.instanceMatrix.needsUpdate=true;
 // Wagen
 if(st)for(const q of st.st)if(q.werk&&q.i<3)wagenBild(q,dt);
 // Zug: fährt ein, wenn die Leute kommen
 if(st){const b=st.st[0].o.bahnhof,D=WK.STUFE[0].orte.bahnhof;const t=b.n>0?(b.uhr<3?-b.uhr:D.alle-b.uhr):zeit%30-3;zug.position.x=t<0?-21+t*t*-14*1.6:t<6?-21:-21+(t-6)*(t-6)*7;zug.visible=zug.position.x>-190&&zug.position.x<200;if(zug.visible)fleck(zug.position.x-9,-40,32,4)}
 rad.rotation.z=0;rad.children[0].rotation.z=zeit*.25;rad.g.forEach((g,q)=>{const a=q/12*TAU+zeit*.25;g.position.set(Math.cos(a)*9,Math.sin(a)*9,0)});rad.visible=rad.st.visible=U.uR.value>95;
 for(const k in staende){const e=staende[k];if(e.t<0)continue;if(e.t<1){e.t=Math.min(1,e.t+dt*1.700);const k2=e.t,g=1+2.700*Math.pow(k2-1,3)+1.700*Math.pow(k2-1,2),S=(e.S||1)*(1+.03*((s&&s.st.find(q=>q.o[k])||{o:{}}).o[k]||{n:1}).n);e.g.scale.set(S*mix(1.250,1,g),S*Math.max(.01,g),S*mix(1.250,1,g));schatten()}}
 if(st){const w=st.st[1]&&st.st[1].werk;if(w&&Math.random()<dt*2.500){const o=ORT[w].stand;puff(o[0]-12+(Math.random()<.5?0:5),20,o[1]-8,1.500,3,4)}}
 let nP=0;for(let i=puffs.length-1;i>=0;i--){const p=puffs[i];p.t+=dt;if(p.t>p.l){puffs.splice(i,1);continue}const k=p.t/p.l;V.set(p.x+p.dx*p.t+p.t*.6*p.v*.4,p.y+p.v*p.t,p.z+p.dz*p.t);SK.setScalar(p.s*(.5+k*1.300)*(1-k*k));Q.identity();M.compose(V,Q,SK);rauchI.setMatrixAt(nP++,M)}rauchI.count=nP;rauchI.instanceMatrix.needsUpdate=true;
 for(const k in strecken){const e=strecken[k];e.t+=dt;e.m.uniforms.t.value=zeit;e.m.uniforms.k.value=glatt(kl(e.t/1.300))}
 schat.count=nS;schat.instanceMatrix.needsUpdate=true}
const wg=[[],[],[]];
function wagenBild(q,dt){const L=wg[q.i];q.wagen.forEach((w,i)=>{let g=L[i];if(!g){g=new T.Group();if(q.i){const m=lieferwagen.netz(VORN,false);g.add(m);g.s=q.i===2?15:4.400}else{const m=karre.netz(MAT,false),f=ladung.netz(MAT,false);g.add(m,f);g.f=f;g.s=1.150;g.p=person(0,0);g.p.hemd=new T.Color(['#4ba524','#1f5fae','#cf2f1d'][i%3]);g.p.g=1.050;const pm=new T.InstancedMesh(leute.geometry,MAT,1);pm.setMatrixAt(0,new T.Matrix4());pm.setColorAt(0,g.p.hemd);pm.frustumCulled=false;pm.position.set(1.700,0,0);g.add(pm);g.pm=pm}sz.add(g);L[i]=g;g.w=0;g.x=null}
  const p=w.ziel?WK.pfad(q,w.ziel):WK.pfad(q,Object.keys(q.o)[q.i?0:0]);let o=auf(p,w.d);const spur=q.i===2?4:q.i?1.900:.85;let W=o.w;if(w.z==='zurueck')W+=Math.PI;const rx=Math.sin(W),rz=Math.cos(W);let x=o.x+rx*spur,z=o.z+rz*spur;
  if(w.z==='heim'||w.z==='laden'){if(q.i===2){x=o.x;z=o.z}else if(q.i){x=o.x-2;z=o.z+8-i*9;W=Math.PI/2}else{x=2.700+0;z=11.500-i*2.500;W=Math.PI}}
  if(g.x===null){g.x=x;g.z=z;g.w=W}const f=Math.min(1,dt*9);g.x+=(x-g.x)*f;g.z+=(z-g.z)*f;let e=W-g.w;e=Math.atan2(Math.sin(e),Math.cos(e));g.w+=e*Math.min(1,dt*8);const l=w.z==='hin'||w.z==='zurueck';g.position.set(g.x,l&&q.i?Math.abs(Math.sin(zeit*11+i))*.12:0,g.z);g.rotation.y=g.w;g.scale.setScalar(g.s);if(g.f)g.f.visible=w.last>0;if(g.pm)g.pm.position.y=l?Math.abs(Math.sin(zeit*10+i))*.15:0;g.visible=q.i===2?w.z!=='heim'&&w.z!=='laden':blick.w<400&&!(q.i===0&&blick.w>150&&false);fleck(g.x,g.z,q.i===2?0:q.i?11:3.400,q.i===2?0:q.i?9:3)})}
function regal(k,v,voll){const e=staende[k];if(e&&e.f)e.f.visible=v>=1}
function zeigStand(k,sofort){const e=staende[k];if(!e)return;e.g.visible=true;e.t=sofort?.99:0;if(!sofort){const o=ORT[k].stand,g=e.S||(ORT[k].werk?5:1);for(let i=0;i<10;i++){const a=i/10*TAU;puff(o[0]+Math.cos(a)*2*g*(ORT[k].werk?.6:1),.4*g,o[1]+Math.sin(a)*2*g*(ORT[k].werk?.6:1),.6*Math.min(g,4),.5,.9)}}schatten()}
const malen=()=>ren.render(sz,cam);
// Ausbau: der Stand hüpft, wird größer und bekommt neue Teile
function wachs(k,n,sofort){const e=staende[k];if(!e||!e.plus&&!e.g.plus)return;ausbauBild(e.g,n);if(!sofort){e.t=.45;schatten()}}
// Eigenes Gebiet: Straße, Werk und jeder Platz, größer mit jeder Stufe
const ziele=()=>{const L=[];if(!s)return L;const u=s.st.length>2;L.push([-8,-8,u?222:46]);const q=s.st[1];if(q&&!u){if(q.werk)L.push([...ORT[q.werk].stand,26]);for(const k in q.o)if(q.o[k].n)L.push([...ORT[k].stand,18+q.o[k].n*3.400])}if(u)for(const k in s.st[2].o){const n=s.st[2].o[k].n;if(n)L.push([UMLAND[k][0],UMLAND[k][1],58+n*7])}return L};
function gebiet(dt){U.uQ.value=glatt(kl((blick.w-48)/90));const L=ziele();U.uP.value.forEach((p,i)=>{const z=L[i];if(!z){p.z=0;return}if(p.x!==z[0]||p.y!==z[1]){p.x=z[0];p.y=z[1];p.z=dt>.02&&i?1:z[2]}p.z+=(z[2]-p.z)*Math.min(1,dt*4)})}
window.WW={wachs,modell,ausbauBild,staende,M:MAT,takt,malen,fahr,blick,schirm,groesse,ORT,zeigStand,strecke,strecken,kunde,gekauft,regal,U,ren,cam,schatten,puff,stelle,get faehrt(){return kt<1},leer(){for(const k in schlangen)schlangen[k].length=0}};
})();
