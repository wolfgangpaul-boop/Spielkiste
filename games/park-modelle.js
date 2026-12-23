// Pfotenpark in 3D: Baukasten und Tiere. Gleicher Comic-Look wie Hafen, Bienenhof und Happs.
// Maße: Ein Gebiet ist 400 breit und 600 tief. Alles steht auf y = 0, vorn ist +z.
(function(){
'use strict';
const T=THREE,PI=Math.PI,dicht=T.dicht||(g=>g);
const F={weiss:0xfffaf0,creme:0xffefd2,rot:0xe2483d,orange:0xf58a33,gelb:0xffc93c,gelbh:0xffe27a,gruen:0x5bb04a,gruend:0x3f8f48,gruenh:0x9bd35a,tuerkis:0x35b5a6,blau:0x3f8fd6,blauh:0x9ed7f5,lila:0x9a6fd8,lilah:0xcbb0f2,rosa:0xff94b4,pink:0xf0568f,holz:0xb87a45,holzh:0xd9a263,holzd:0x7f5030,rinde:0x8a5b3a,stein:0xc9c2b4,steind:0x9f988c,dunkel:0x3a2a30,stroh:0xe2b95a,dach:0xd9663c,eis:0xd8f2fb,schnee:0xf6fbff,bambus:0x9cc45a,bambusd:0x6f9a3e,sand:0xe9cd92};
// ---------- Material ----------
// Weicher Verlauf von Licht zu Schatten, die Schattenseite ist ein wenig violett
const stufen=(()=>{const n=32,d=new Uint8Array(n*4);for(let i=0;i<n;i++){let u=(i/(n-1)-.36)/.5;u=Math.max(0,Math.min(1,u));u=u*u*(3-2*u);d.set([92+163*u,88+167*u,108+147*u,255],i*4)}const t=new T.DataTexture(d,n,1,T.RGBAFormat);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t})();
// Fleckiges Rauschen für Laub und handbemalte Flächen
const korn={value:(()=>{const n=64,d=new Uint8Array(n*n*4);let s=7;const z=()=>(s=(s*16807)%2147483647)/2147483647,G=[8,16].map(k=>[k,Array.from({length:k*k},z)]);for(let j=0;j<n;j++)for(let i=0;i<n;i++)G.forEach(([k,v],e)=>{const x=i/n*k,y=j/n*k,a=x|0,b=y|0,f=q=>q*q*(3-2*q),u=f(x-a),w=f(y-b),h=(X,Y)=>v[(Y%k)*k+X%k];d[(j*n+i)*4+e]=255*((h(a,b)*(1-u)+h(a+1,b)*u)*(1-w)+(h(a,b+1)*(1-u)+h(a+1,b+1)*u)*w)});for(let i=0;i<n*n;i++)d[i*4+3]=255;const t=new T.DataTexture(d,n,n,T.RGBAFormat);t.wrapS=t.wrapT=1000;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t})()};
const strich={value:new T.Vector2(.004,.002)},zeit={value:0};
// Wind: alles, was hoch steht, schwankt ein wenig
const WIND=`
 #ifdef USE_INSTANCING
 float wph=instanceMatrix[3].x*.03+instanceMatrix[3].z*.021;
 #else
 float wph=modelMatrix[3].x*.03+modelMatrix[3].z*.021;
 #endif
 float wst=transformed.y*transformed.y*uWi;transformed.x+=(sin(uT*1.5+wph)+.4*sin(uT*3.7+wph*2.))*wst;transformed.z+=cos(uT*1.2+wph)*wst*.5;`;
function toon(o,wind){const m=new T.MeshToonMaterial(Object.assign({vertexColors:true,gradientMap:stufen},o||{}));m.onBeforeCompile=s=>{s.uniforms.uK=korn;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO,vN0;varying float vH;').replace('#include <project_vertex>',`#include <project_vertex>
 vO=position;vN0=abs(normal);vec4 wO=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 wO=instanceMatrix*wO;
 #endif
 vH=(modelMatrix*wO).y;`);
  if(wind){s.uniforms.uT=zeit;s.uniforms.uWi={value:wind};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT,uWi;').replace('#include <begin_vertex>','#include <begin_vertex>\n'+WIND)}
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vO,vN0;varying float vH;uniform sampler2D uK;')
  .replace('#include <color_fragment>',`#include <color_fragment>
 vec3 kw=vN0*vN0;kw/=kw.x+kw.y+kw.z+.001;vec2 k3=texture2D(uK,vO.zy*.034).rg*kw.x+texture2D(uK,vO.xz*.034+.3).rg*kw.y+texture2D(uK,vO.xy*.034+.6).rg*kw.z;float k1=k3.r,k2=k3.g;
 float gr=smoothstep(.02,.12,diffuseColor.g-max(diffuseColor.r,diffuseColor.b));
 vec3 laub=mix(diffuseColor.rgb*vec3(.66,.76,.72),diffuseColor.rgb*vec3(1.3,1.2,.92),smoothstep(.36,.62,k2*.7+k1*.3));
 diffuseColor.rgb=mix(diffuseColor.rgb*(.93+.14*k1),laub,gr*.85);
 diffuseColor.rgb*=mix(vec3(${wind?'.84,.86,.86':'.6,.6,.72'}),vec3(1.),smoothstep(-1.,13.,vH));`)
  .replace('#include <opaque_fragment>',`
 vec3 hN=normalize(vNormal);float ra=1.-max(0.,dot(hN,normalize(vViewPosition)));outgoingLight+=diffuseColor.rgb*vec3(.5,.42,.28)*pow(ra,2.2)*smoothstep(-.1,.6,hN.y);
 #include <opaque_fragment>`)};m.customProgramCacheKey=()=>'pt'+(wind||0);return m}
function kontur(wind){const m=new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide});m.onBeforeCompile=s=>{s.uniforms.uS=strich;if(wind){s.uniforms.uT=zeit;s.uniforms.uWi={value:wind}}
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 nk;uniform vec2 uS;'+(wind?'uniform float uT,uWi;':'')).replace('#include <begin_vertex>','#include <begin_vertex>\n'+(wind?WIND:'')).replace('#include <project_vertex>',`#include <project_vertex>
 vec3 kn=nk;
 #ifdef USE_INSTANCING
 kn=mat3(instanceMatrix)*kn;
 #endif
 vec2 kd=(projectionMatrix*vec4(normalMatrix*kn,0.)).xy/uS;gl_Position.xy+=kd/max(length(kd),1e-5)*uS*gl_Position.w;gl_Position.z+=.00025*gl_Position.w;`);
 s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb*.38,vec3(.2,.1,.09),.4);')};m.customProgramCacheKey=()=>'pk'+(wind||0);return m}
const MAT=toon(),KON=kontur(),WMAT=toon(null,.00016),WKON=kontur(.00016);
// ---------- Baukasten ----------
const C=new T.Color(),M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),P=new T.Vector3(),SK=new T.Vector3();
const LAUB=c=>{C.set(c);return C.g>C.r*1.12&&C.g>C.b*1.3||C.r>.6&&C.b>.35&&C.g<C.r*.75};
// Kleiner Ball ohne die Dreiecke, die im großen Ball oder im Boden stecken
function bueschel(e,r,X,Y,Z,sx,sy,sz,y0){const g=new T.IcosahedronGeometry(e,1),p=g.attributes.position.array,n=g.attributes.normal.array,P=[],N=[];for(let i=0;i<p.length;i+=9){const x=(p[i]+p[i+3]+p[i+6])/3,y=(p[i+1]+p[i+4]+p[i+7])/3,z=(p[i+2]+p[i+5]+p[i+8])/3;if(Math.hypot((x+X*sx)/sx,(y+Y*sy)/sy,(z+Z*sz)/sz)<r*.9||y+Y*sy+y0<0)continue;for(let k=0;k<9;k++){P.push(p[i+k]);N.push(n[i+k])}}const q=new T.BufferGeometry();q.setAttribute('position',new T.BufferAttribute(new Float32Array(P.length?P:9),3));q.setAttribute('normal',new T.BufferAttribute(new Float32Array(N.length?N:9),3));return q}
class Bau{constructor(){this.l=[]}
 add(geo,col,x,y,z,o){o=o||{};for(const k of Object.keys(geo.attributes))if(k!=='position'&&k!=='normal')geo.deleteAttribute(k);
  // Ohne Kontur bleiben gemeinsame Ecken gemeinsam, das spart beim Bauen und beim Zeichnen; die Kontur braucht jedes Dreieck einzeln
  if(!PM.glatt)geo=geo.index?geo.toNonIndexed():geo;else if(!geo.index&&!dicht(geo).index)geo.setIndex(Array.from({length:geo.attributes.position.count},(_,i)=>i));
  E.set(o.rx||0,o.ry||0,o.rz||0,'YXZ');M.compose(P.set(x||0,y||0,z||0),Q.setFromEuler(E),SK.set(o.sx||o.s||1,o.sy||o.s||1,o.sz||o.s||1));geo.applyMatrix4(M);
  const p=geo.attributes.position,n=p.count,c=new Float32Array(n*3);geo.computeBoundingBox();const y0=geo.boundingBox.min.y,h=Math.max(.01,geo.boundingBox.max.y-y0),v=o.v==null?.2:o.v;
  C.set(col);for(let i=0;i<n;i++){const f=1-v+v*Math.min(1,(p.getY(i)-y0)/h*1.25);c[i*3]=C.r*f;c[i*3+1]=C.g*f;c[i*3+2]=C.b*f}
  geo.setAttribute('color',new T.BufferAttribute(c,3));geo.userData={fein:!!o.fein,licht:col===0xffe27a&&o.v===0&&!o.fein};this.l.push(geo);return this}
 box(w,h,d,col,x,y,z,o){const r=o&&o.r!=null?o.r:Math.min(w,h,d)*.2;return this.add(r<=0?new T.BoxGeometry(w,h,d):new T.RoundedBoxGeometry(w,h,d,1,r),col,x,(y||0)+h/2,z,o)}
 zyl(r0,r1,h,col,x,y,z,o){return this.add(new T.CylinderGeometry(r1,r0,h,o&&o.n||12,1,!!(o&&o.offen)),col,x,(y||0)+h/2,z,o)}
 // Laubkronen (grün, stark schattiert) bekommen Büschel, damit sie nicht wie glatte Bälle wirken
 kugel(r,col,x,y,z,o){const n=o&&o.n||12;if(PM.glatt&&o&&o.v>=.28&&r>5&&y>0&&LAUB(col)){const sx=o.sx||1,sy=o.sy||1,sz=o.sz||1,N=r>13?11:r>8?8:5;for(let i=0;i<N;i++){const h=1-(i+.5)/N*1.45,w=i*2.4+x*.3+z*.2,q=Math.sqrt(Math.max(0,1-h*h)),e=r*(i%3?.42:.5);C.set(col);const hell=.93+.2*((i*7)%5)/5;C.multiplyScalar(hell);this.add(bueschel(e,r,Math.cos(w)*q*r*.78,h*r*.8,Math.sin(w)*q*r*.78,sx,sy,sz,y),C.getHex(),x+Math.cos(w)*q*r*.78*sx,y+h*r*.8*sy,z+Math.sin(w)*q*r*.78*sz,{v:.3})}return this.add(new T.SphereGeometry(r,8,5),col,x,y,z,o)}return this.add(new T.SphereGeometry(r,n,Math.ceil(n*.66)),col,x,y,z,o)}
 fels(r,col,x,y,z,o){const g=new T.IcosahedronGeometry(r,1),p=g.attributes.position,s=(x*7+z*13+r)%9;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),k=1+.13*Math.sin(a/r*3.1+s)*Math.cos(c/r*2.7+s*2)+.07*Math.sin(b/r*4+s*3);p.setXYZ(i,a*k,b*k,c*k)}g.computeVertexNormals();return this.add(g,col,x,y,z,Object.assign({v:.34,sy:.75},o))}
 kegel(r,h,col,x,y,z,o){return this.add(new T.ConeGeometry(r,h,o&&o.n||10),col,x,(y||0)+h/2,z,o)}
 ring(R,r,col,x,y,z,o){return this.add(new T.TorusGeometry(R,r,o&&o.m||6,o&&o.n||18,o&&o.bogen||PI*2),col,x,y,z,Object.assign({rx:PI/2},o))}
 dreh(pr,col,x,y,z,o){return this.add(new T.LatheGeometry(pr.map(p=>new T.Vector2(p[0],p[1])),o&&o.n||14),col,x,y,z,o)}
 stab(a,b,r,col,o){const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length(),g=new T.CylinderGeometry(o&&o.r1!=null?o.r1:r,r,l,o&&o.n||7);d.normalize();g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d));return this.add(g,col,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,Object.assign({},o))}
 // Untergruppe verschoben, gedreht, vergrößert
 teil(f,x,y,z,o){const u=new Bau();f(u);o=o||{};E.set(o.rx||0,o.ry||0,o.rz||0,'YXZ');const m=new T.Matrix4().compose(new T.Vector3(x||0,y||0,z||0),new T.Quaternion().setFromEuler(E),new T.Vector3(o.sx||o.s||1,o.sy||o.s||1,o.sz||o.s||1));for(const g of u.l){g.applyMatrix4(m);this.l.push(g)}return this}
}
// Kontur braucht über Kanten gemittelte Richtungen
function kante(p,n){const m=new Map(),N=p.length/3,id=new Int32Array(N),S=[];for(let i=0;i<N;i++){const k=(Math.round(p[i*3]*30)+6e4)*1.44e10+(Math.round(p[i*3+1]*30)+6e4)*1.2e5+Math.round(p[i*3+2]*30)+6e4;let j=m.get(k);if(j==null){j=S.length;m.set(k,j);S.push(0,0,0)}id[i]=j;S[j]+=n[i*3];S[j+1]+=n[i*3+1];S[j+2]+=n[i*3+2]}
 const o=new Float32Array(N*3);for(let i=0;i<N;i++){const j=id[i],l=Math.hypot(S[j],S[j+1],S[j+2])||1;o[i*3]=S[j]/l;o[i*3+1]=S[j+1]/l;o[i*3+2]=S[j+2]/l}return o}
// fertige Geometrien: g = Körper, k = Kontur (nur große Teile)
function geos(b,schw){schw=schw==null?5:schw;const gross=g=>{if(g.userData.fein)return false;g.computeBoundingBox();const q=g.boundingBox;return[q.max.x-q.min.x,q.max.y-q.min.y,q.max.z-q.min.z].sort((a,b)=>b-a)[1]>schw};
 const g=T.mergeGeometries(b.l),A=b.l.filter(gross);let k=null;if(A.length&&!PM.glatt){const q=T.mergeGeometries(A);k=new T.BufferGeometry();k.setAttribute('position',q.attributes.position);k.setAttribute('color',q.attributes.color);k.setAttribute('nk',new T.BufferAttribute(kante(q.attributes.position.array,q.attributes.normal.array),3))}return{g:dicht(g),k:dicht(k)}}
function netz(b,o){o=o||{};if(typeof b==='function'){const u=new Bau();b(u);b=u}const q=geos(b,o.schw),G=new T.Group(),m=new T.Mesh(q.g,o.wind?WMAT:MAT);m.castShadow=o.schatten!==0;m.receiveShadow=o.empf!==0;G.add(m);if(q.k){const k=new T.Mesh(q.k,o.wind?WKON:KON);k.raycast=()=>{};G.add(k)}return G}

// ==================== TIERE ====================
// Jedes Tier: Rumpf, Kopf, Augen, Schwanz und Beine als eigene Teile, damit alles einzeln wippt.
const augen=(b,x,y,z,r,o)=>{o=o||{};for(const q of[-1,1]){if(o.hof)b.kugel(r*1.5,o.hof,q*x,y,z-r*.5,{n:9,sz:.6,v:0});b.kugel(r,0x2a1a1c,q*x,y,z,{n:10,sy:1.22,sz:.62,v:0});b.kugel(r*.36,0xffffff,q*x-r*.28,y+r*.5,z+r*.5,{n:6,v:0});b.kugel(r*.17,0xffffff,q*x+r*.34,y-r*.36,z+r*.52,{n:5,v:0})}};
const backen=(b,x,y,z,r,c)=>{for(const q of[-1,1])b.kugel(r,c||0xffa5a0,q*x,y,z,{n:7,sz:.35,sy:.7,v:0,ry:q*.5})};
const nase=(b,y,z,r,c)=>b.kugel(r,c||0x3a2226,0,y,z,{n:8,sy:.72,sx:1.2,v:0});
const ohr=(b,x,y,z,r,c,i,o)=>{for(const q of[-1,1]){b.kugel(r,c,q*x,y,z,Object.assign({n:10,sz:.55,v:.1},o));if(i)b.kugel(r*.62,i,q*x,y,z+r*.32,{n:8,sz:.45,v:0,fein:1})}};
const spitz=(b,x,y,z,r,h,c,i,rz)=>{for(const q of[-1,1]){b.kegel(r,h,c,q*x,y,z,{n:9,sz:.6,rz:-q*(rz||.25),v:.05});if(i)b.kegel(r*.55,h*.62,i,q*x*1.01,y+h*.08,z+r*.42,{n:7,sz:.4,rz:-q*(rz||.25),v:0,fein:1})}};
const bein=(r,l,c,c2,o)=>b=>{o=o||{};b.zyl(r*.92,r*1.08,l,c,0,-l,0,{n:9,v:.1});b.kugel(r*1.15,c2||c,0,-l+r*.55,r*.3,{n:9,sy:.62,sz:1.22,v:.1});if(o.kralle)for(const q of[-1,0,1])b.kugel(r*.24,o.kralle,q*r*.6,-l+r*.45,r*1.5,{n:5,fein:1,v:0})};
// hu = Höhe der Hüfte, bx/bv/bh = Beinabstände (seitlich, vorn, hinten)
const TIERE={
 fuchs:{hu:13,bx:6.5,bv:9,bh:-10,bein:bein(3.9,13,0xf0803a,0x4e2c26),rumpf(b){b.kugel(12.5,0xf0803a,0,3,0,{sz:1.42,sy:.94,n:14});b.kugel(9.2,F.weiss,0,1.5,9.5,{sy:1.05,n:11,v:.05});b.kugel(9,F.weiss,0,-2,-1,{sz:1.35,sy:.72,n:10,v:0,fein:1})},
  k:[0,12,15],kopf(b){b.kugel(14.4,0xf0803a,0,8,0,{sx:1.12,sy:.94,sz:.95,n:16,v:.12});for(const q of[-1,1])b.kugel(8,F.weiss,q*7.4,3.4,5.2,{n:11,sy:.82,v:0});b.kugel(6.4,F.weiss,0,3.4,11.5,{sz:1.18,sy:.72,n:11,v:0});nase(b,5.4,18.6,2.3);spitz(b,9.4,17,-1,6.2,14,0xf0803a,0x4e2c26,.3);backen(b,10.6,3.6,10.6,2.4)},au:[6.2,9.6,12.3,2.9],s:[0,6,-15],schwanz(b){b.kugel(7.6,0xf0803a,0,4,-9,{sz:1.75,rx:.6,n:12});b.kugel(6.5,F.weiss,0,12,-20,{sz:1.4,rx:.75,n:11,v:0})}},
 reh:{hu:25,bx:5.6,bv:9,bh:-10,bein(b){b.zyl(2.5,3.6,25,0xc98246,0,-25,0,{n:8,v:.1});b.zyl(3.2,2.8,5,0x4e2c26,0,-25,.6,{n:8})},rumpf(b){b.kugel(11.6,0xc98246,0,3,0,{sz:1.5,sy:.95,n:14});b.kugel(8,F.creme,0,-1.6,1,{sz:1.45,sy:.78,n:10,v:0,fein:1});for(const[x,y,z]of[[6,11,-9],[8,9,-2],[6,12.4,-3],[7,11,4],[9.6,5.6,-7],[10,5.6,3],[2,14,-6.5],[2.4,14,1]])for(const q of[-1,1])b.kugel(1.5,F.creme,q*x,y,z,{n:5,fein:1,v:0});b.stab([0,6,11],[0,20,17],6.4,0xc98246,{r1:5.4,n:11});b.kugel(5.4,F.creme,0,10,16,{sy:1.6,sz:.6,rx:-.35,n:9,v:0,fein:1})},
  k:[0,20,16],kopf(b){b.kugel(12.6,0xc98246,0,8,0,{sx:1.04,sy:.96,sz:.98,n:15,v:.12});b.kugel(6.8,F.creme,0,3.6,9.4,{sz:1.25,sy:.76,n:11,v:0});nase(b,5.6,17.2,2.4);for(const q of[-1,1]){b.kugel(5.4,0xc98246,q*15.4,14,-2,{sx:1.75,sz:.5,rz:q*.45,n:10,v:.05});b.kugel(3.4,0xffc6b4,q*15.6,14,.2,{sx:1.7,sz:.4,rz:q*.45,n:8,v:0,fein:1});b.kugel(1.5,F.creme,q*4.4,17.4,6.6,{n:5,fein:1,v:0})}backen(b,9,4.2,9.4,2.1)},au:[6.2,9.4,9.8,3.1],s:[0,8,-16],schwanz(b){b.kugel(4.2,0xc98246,0,2.4,-2,{sy:1.4,rx:-.5,n:8});b.kugel(3.2,F.weiss,0,1.6,-4,{sy:1.4,rx:-.5,n:8,v:0,fein:1})}},
 otter:{hu:8,bx:6.5,bv:9,bh:-10,flach:1,bein:bein(3.6,8,0x8a5d42,0x6b4532),rumpf(b){b.kugel(11,0x8a5d42,0,2.6,0,{sz:1.75,sy:.9,n:14});b.kugel(8.6,0xe9cfa8,0,1,5,{sz:1.45,sy:.86,n:11,v:0,fein:1})},
  k:[0,9,17],kopf(b){b.kugel(12.4,0x8a5d42,0,7,0,{sx:1.14,sy:.92,sz:.96,n:15,v:.12});for(const q of[-1,1])b.kugel(5.8,0xf2dfc0,q*4.4,2.8,8.2,{n:10,sy:.85,v:0});b.kugel(4,0xf2dfc0,0,-.6,8,{n:8,v:0});nase(b,6.2,12.8,2.8);ohr(b,11.4,14,-2,3.4,0x8a5d42,0x5c3a2a);backen(b,9.4,3,8.6,2);for(const q of[-1,1])for(const y of[2,4])b.stab([q*7,y,11.6],[q*13,y+q*0+(y-3)*.8,11],.3,0x5c3a2a,{n:4,fein:1})},au:[6.2,9.2,9.4,2.6],s:[0,3,-17],schwanz(b){b.kugel(5.4,0x8a5d42,0,0,-10,{sz:2.3,sy:.7,n:11})}},
 flamingo:{hu:30,bx:4,bv:0,bh:0,zwei:1,bein(b){b.zyl(1.3,1.6,30,0xf27ba0,0,-30,0,{n:7,v:.05});b.kugel(2.5,0xf27ba0,0,-15,0,{n:7,v:0});b.kugel(3.4,0xf27ba0,0,-29,2.4,{n:7,sy:.35,sz:1.5})},rumpf(b){b.kugel(12.6,0xff8fb2,0,5,-2,{sz:1.36,sy:.92,n:14});b.kugel(6.4,0xff6f9c,0,8,-17,{sz:1.4,rx:.5,n:9});const p=[[0,9,9],[0,17,15],[0,26,13.6],[0,33,9]];for(let i=0;i<3;i++)b.stab(p[i],p[i+1],4.4-i*.5,0xff8fb2,{r1:3.9-i*.5,n:10,v:0});for(const q of p)b.kugel(4.1,0xff8fb2,...q,{n:9,v:0})},
  k:[0,33,10],kopf(b){b.kugel(9.4,0xff8fb2,0,6,0,{n:14,v:.08});b.kugel(4.2,F.creme,0,3.4,8,{sz:1.25,n:9,v:0});b.kugel(3.5,0x3a2a30,0,.4,12,{sy:1.35,sz:1,rx:.7,n:9,v:0});for(const q of[-1,0,1])b.kugel(2.2,0xff6f9c,q*2,15.4,-2,{sy:1.6,rz:-q*.4,n:7,v:0});backen(b,6.8,3.6,6.4,1.8,0xff6f9c)},au:[4.9,8,7.2,2.3],s:[0,8,-20],schwanz(b){for(const q of[-1,0,1])b.kugel(3.4,q?0xff6f9c:0xff8fb2,q*3,2,-4,{sz:1.9,rx:.4,ry:q*.3,n:7})},fl:[11.5,8,-2],fluegel(b){b.kugel(8.6,0xff6f9c,0,-3,-2,{sx:.34,sz:1.35,sy:.82,n:11});b.kugel(5.6,0xe84f84,.8,-5,-8,{sx:.32,sz:1.4,sy:.62,n:8})}},
 rotpanda:{hu:10,bx:7,bv:9,bh:-10,bein:bein(4.6,10,0x4a2a26,0x3a2020),rumpf(b){b.kugel(13,0xc9572c,0,3.4,0,{sz:1.36,sy:.96,n:14});b.kugel(10,0x4a2a26,0,-1.8,2,{sz:1.3,sy:.72,n:10,v:0,fein:1})},
  k:[0,12,14],kopf(b){b.kugel(14.8,0xc9572c,0,8,0,{sx:1.16,sy:.92,sz:.94,n:16,v:.12});b.kugel(6.6,F.weiss,0,3,10.6,{sy:.8,n:11,v:0});for(const q of[-1,1]){b.kugel(5.4,F.weiss,q*11.4,4.6,6.6,{n:9,sy:.95,v:0,fein:1});b.kugel(2.7,F.weiss,q*6.4,15.2,9,{n:7,sy:.75,sz:.6,v:0,fein:1});b.kugel(2.6,0x8e3a20,q*8.2,3.4,10.6,{sy:1.7,sz:.4,rz:q*.4,n:7,v:0,fein:1})}nase(b,5.6,16.4,2.5);ohr(b,12,18.4,-1,5.6,F.weiss,0x4a2a26,{sy:1.1})},au:[6.2,9.2,12.4,2.7],s:[0,6,-14],schwanz(b){for(let i=0;i<6;i++)b.kugel(7.4-Math.abs(i-2.4)*.5,i%2?0xf0b070:0xb84a24,0,1+i*i*.55,-4-i*5.4,{n:11,sz:.72,v:.05})}},
 panda:{hu:10,bx:8.4,bv:9,bh:-10,bein:bein(5.8,10,0x2f2830),rumpf(b){b.kugel(15.6,F.weiss,0,4.6,0,{sz:1.22,n:15});b.kugel(15.2,0x2f2830,0,5.4,6.4,{sz:.55,sy:1.03,sx:1.03,n:14,v:.05})},
  k:[0,15,13],kopf(b){b.kugel(16.4,F.weiss,0,8.6,0,{sx:1.12,sy:.93,sz:.93,n:16,v:.12});b.kugel(6.4,F.weiss,0,3.6,12.6,{sy:.78,n:10,v:0});nase(b,5.8,18,2.8);ohr(b,13,21,-2,6,0x2f2830);for(const q of[-1,1])b.kugel(5,0x2f2830,q*7.2,8.8,11.6,{sy:1.24,sz:.55,rz:q*.45,n:10,v:0});backen(b,12,3.6,9.4,2.5)},au:[6.9,9.6,14.4,2.3],s:[0,6,-18],schwanz(b){b.kugel(4.6,F.weiss,0,0,0,{n:9})}},
 elefant:{hu:14,bx:11,bv:13,bh:-13,s0:1.22,bein(b){b.zyl(7,7.4,14,0x93a8c4,0,-14,0,{n:11,v:.15});for(const q of[-1,0,1])b.kugel(1.9,F.creme,q*4,-12.6,6,{n:6,sz:.6,v:0,fein:1})},rumpf(b){b.kugel(21,0x93a8c4,0,8,-1,{sz:1.2,sy:.95,n:16})},
  k:[0,17,18],kopf(b){b.kugel(16.6,0x93a8c4,0,8,0,{sx:1.03,sz:.96,n:16,v:.12});const p=[[0,4,14],[0,-3,20],[0,-11,22.4],[0,-17,25],[0,-18,30]];for(let i=0;i<4;i++){b.stab(p[i],p[i+1],5.7-i*.8,0x93a8c4,{r1:4.9-i*.8,n:11,v:0});b.kugel(5-i*.8,0x93a8c4,...p[i+1],{n:10,v:0})}for(const q of[-1,1]){b.kugel(14,0x93a8c4,q*20,10,-4,{sz:.3,sx:.92,sy:1.08,ry:-q*.5,n:13,v:.1});b.kugel(9.8,0xf5b6bd,q*21.4,9.4,-1,{sz:.42,sx:.9,sy:1.05,ry:-q*.5,n:11,v:0,fein:1});b.stab([q*6.4,-1,13],[q*8.4,-7,21],2.1,F.weiss,{r1:.8,n:8,fein:1})}for(const q of[-1,0,1])b.kugel(2,0x74879f,q*2,24,-1,{sy:1.8,rz:-q*.4,n:6,fein:1});backen(b,11.6,4,11,2.8)},au:[7.8,11,13,2.8],s:[0,12,-25],schwanz(b){b.stab([0,0,0],[0,-12,-4],1.5,0x93a8c4,{n:7});b.kugel(2.6,0x5b6a80,0,-13,-4.4,{n:7})}},
 loewe:{hu:14,bx:8,bv:11,bh:-12,s0:1.08,bein:bein(4.9,14,0xeeb04e,0xf6c873),rumpf(b){b.kugel(13.6,0xeeb04e,0,3.6,-1,{sz:1.5,sy:.95,n:14});b.kugel(9.4,F.creme,0,-1.4,0,{sz:1.4,sy:.74,n:10,v:0,fein:1})},
  k:[0,15,15],kopf(b){for(let i=0;i<13;i++){const a=i/13*PI*2;b.kugel(7.2,i%2?0xa8501f:0xc26428,Math.cos(a)*14.8,7+Math.sin(a)*14.4,-3,{n:9,sz:.95,v:.05})}b.kugel(15.5,0xb5581f,0,7,-5,{n:14,v:.1});b.kugel(13,0xeeb04e,0,7,2,{sx:1.07,sy:.94,n:15,v:.1});for(const q of[-1,1])b.kugel(4.9,F.creme,q*3.7,2.6,12.4,{n:9,sy:.85,v:0});b.kugel(3,F.creme,0,-.6,12,{n:8,v:0});nase(b,6.3,16.6,2.9,0x8a4034);ohr(b,12.4,18.4,1,4.6,0xeeb04e,0xc97a50);backen(b,10,3,11,2.2)},au:[5.8,9.4,13.1,2.6],s:[0,7,-19],schwanz(b){b.stab([0,0,0],[0,5,-15],2,0xeeb04e,{n:8});b.stab([0,5,-15],[0,14,-19],1.9,0xeeb04e,{n:8});b.kugel(4.6,0xa8501f,0,17,-20,{n:9,sy:1.25})}},
 pinguin:{hu:4,bx:5.6,bv:2,bh:2,zwei:1,watschel:1,bein(b){b.kugel(5,F.orange,0,-2.4,3,{n:9,sy:.42,sz:1.45})},rumpf(b){b.kugel(14.4,0x34435e,0,14,0,{sy:1.12,sz:.95,n:15});b.kugel(12.6,F.weiss,0,12.4,4,{sy:1.1,sz:.86,n:14,v:.05})},
  k:[0,26,0],kopf(b){b.kugel(12.8,0x34435e,0,7,0,{sx:1.06,sz:.98,n:15,v:.08});for(const q of[-1,1])b.kugel(7,F.weiss,q*4.7,5.8,6.4,{n:11,sy:1.02,v:0});b.kegel(3.6,7.6,F.orange,0,1.2,13.4,{rx:PI/2,n:9,sx:1.25,v:0});backen(b,9,2.6,9.2,2.2);b.kugel(2.4,0x34435e,0,20,-1,{sy:1.5,rx:.5,n:7,v:0})},au:[4.9,8,11.6,2.4],s:[0,4,-12],schwanz(b){b.kugel(4,0x34435e,0,0,-2,{sz:1.4,sy:.6,n:8})},fl:[14,20,0],fluegel(b){b.kugel(8.4,0x34435e,0,-7,0,{sx:.32,sy:1.3,sz:.72,n:10})}},
 eisbaer:{hu:13,bx:9.4,bv:12,bh:-13,s0:1.16,bein:bein(6.2,13,0xf2f4f6,0xffffff,{kralle:0x5a6272}),rumpf(b){b.kugel(17,0xf2f4f6,0,5,-1,{sz:1.4,sy:.94,n:15})},
  k:[0,14,19],kopf(b){b.kugel(14.6,0xf6f8fa,0,8,0,{sx:1.06,sy:.94,sz:.96,n:16,v:.1});b.kugel(7,0xffffff,0,3.4,11.6,{sz:1.22,sy:.78,n:11,v:0});nase(b,6,19.4,3);ohr(b,11.6,18.4,-2,4.9,0xf2f4f6,0xf5c3bd);backen(b,10.6,3.4,9.2,2.4)},au:[5.9,9.4,12.5,2.5],s:[0,7,-24],schwanz(b){b.kugel(4.6,0xf2f4f6,0,0,0,{n:9})}},
 affe:{hu:14,bx:6,bv:5,bh:-6,bein:bein(3.5,14,0x8a5638,0xe9b98c),rumpf(b){b.kugel(11.4,0x8a5638,0,5,-1,{sz:1.12,sy:1.05,n:14});b.kugel(8.2,0xe9b98c,0,3.4,4.4,{sz:.86,sy:1.05,n:11,v:0,fein:1})},
  k:[0,17,5],kopf(b){b.kugel(13.8,0x8a5638,0,8,0,{sx:1.06,n:15,v:.12});for(const q of[-1,1])b.kugel(6.6,0xf2c79c,q*4.8,9.6,8,{n:11,sy:1.05,v:0});b.kugel(8.2,0xf2c79c,0,2.6,8.4,{sx:1.16,sy:.72,sz:.86,n:12,v:0});nase(b,5.4,14.6,1.6,0x7a4530);b.ring(4.4,.7,0x7a4530,0,3,14.6,{rx:.1,rz:PI,bogen:PI,n:9,m:4,fein:1,v:0});ohr(b,15,8.4,-1,5.7,0x8a5638,0xf2c79c);b.kugel(3.4,0x6f4228,0,21,2,{sy:1.2,rx:.4,n:8});backen(b,9.4,3.4,10,2)},au:[5,10,13.6,2.5],s:[0,4,-12],schwanz(b){const p=[[0,0,0],[0,-1,-8],[0,4,-15],[0,13,-17],[0,18,-12],[0,15,-8]];for(let i=0;i<5;i++){b.stab(p[i],p[i+1],1.9,0x8a5638,{n:7,v:0});b.kugel(1.9,0x8a5638,...p[i+1],{n:7,v:0})}}},
 tiger:{hu:13,bx:7.6,bv:10.5,bh:-12,s0:1.08,bein(b){bein(4.7,13,0xf2913a,F.weiss)(b);for(const y of[-4,-7.4])b.ring(4.7,.75,0x3a2226,0,y,0,{n:12,m:4,fein:1,v:0})},rumpf(b){b.kugel(13.4,0xf2913a,0,3.6,-1,{sz:1.5,sy:.95,n:15});b.kugel(9.6,F.weiss,0,-1.2,1,{sz:1.45,sy:.74,n:10,v:0,fein:1});for(const z of[-14,-8.6,-3.2,2.4]){const r=13.4*Math.sqrt(1-Math.pow((z+1)/20.1,2));b.ring(r*.985,1.15,0x3a2226,0,3.6,z,{rx:0,rz:-.0,bogen:PI,n:16,m:5,sy:.95,fein:1,v:0})}},
  k:[0,14,16],kopf(b){b.kugel(14.4,0xf2913a,0,8,0,{sx:1.12,sy:.93,sz:.95,n:16,v:.1});for(const q of[-1,1]){b.kugel(5.2,F.weiss,q*4,3,11,{n:10,sy:.84,v:0});b.kugel(5,F.weiss,q*11.4,4.4,6.4,{n:9,v:0,fein:1});b.kugel(2.6,F.weiss,q*6.2,15,9.6,{n:7,sy:.7,sz:.6,v:0,fein:1});for(const[y,l]of[[10,5],[6.4,5]])b.box(l,1.5,1.4,0x3a2226,q*14,y,4.6,{ry:q*1.05,rz:q*.12,r:.4,fein:1,v:0})}for(const[x,h]of[[0,6],[-3.6,4.4],[3.6,4.4]])b.box(1.6,h,1.5,0x3a2226,x,17-Math.abs(x)*.2,9.2-Math.abs(x)*.2,{rx:-.72,r:.4,fein:1,v:0});nase(b,6.2,16.4,2.7,0xd9606a);ohr(b,11.4,19,-1,5,0xf2913a,F.weiss)},au:[5.9,9.6,12.7,2.7],s:[0,7,-19],schwanz(b){const p=[[0,0,0],[0,1,-8],[0,5,-15],[0,13,-18],[0,20,-16]];for(let i=0;i<4;i++){b.stab(p[i],p[i+1],2.4,i%2?0x3a2226:0xf2913a,{n:8,v:0});b.kugel(2.4,i%2?0xf2913a:0x3a2226,...p[i+1],{n:8,v:0})}}}
};
const TG={};
function tier(id,baby){const D=TIERE[id],c=TG[id]||(TG[id]={});const teil=(n,f)=>{if(!c[n]){const b=new Bau();f(b);c[n]=geos(b,3.4)}const G=new T.Group(),q=c[n],m=new T.Mesh(q.g,MAT);m.castShadow=n!=='au';m.receiveShadow=false;m.userData.tier=1;G.add(m);if(q.k&&n!=='au')G.add(new T.Mesh(q.k,KON));return G};
 const W=new T.Group(),K=new T.Group();W.add(K);K.position.y=D.hu; // W = Standplatz, K = Körper (wippt)
 const o={id,W,K,D,beine:[],baby:!!baby};o.rumpf=teil('rumpf',D.rumpf);K.add(o.rumpf);o.kopf=teil('kopf',D.kopf);o.kopf.position.set(...D.k);K.add(o.kopf);
 const[ax,ay,az,ar]=D.au;o.augen=teil('au',b=>augen(b,ax,0,az,ar));o.augen.position.y=ay;o.kopf.add(o.augen);
 o.schwanz=teil('schwanz',D.schwanz);o.schwanz.position.set(...D.s);K.add(o.schwanz);
 for(const[z,n]of D.zwei?[[D.bv,2]]:[[D.bv,2],[D.bh,2]])for(const q of[-1,1]){const l=teil('bein',D.bein);l.position.set(q*D.bx,D.hu,z);W.add(l);o.beine.push(l)}
 if(D.fl){o.fluegel=[-1,1].map(q=>{const f=teil('fl',D.fluegel);f.position.set(q*D.fl[0],D.fl[1],D.fl[2]);f.scale.x=q;K.add(f);return f})}
 o.gr=(D.s0||1)*(baby?.52:1);W.scale.setScalar(o.gr);if(baby)o.kopf.scale.setScalar(1.22);return o}
window.PM={F,Bau,geos,netz,tier,TIERE,MAT,KON,WMAT,WKON,toon,kontur,strich,zeit,stufen,T};
})();
