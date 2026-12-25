// Zwei Burgen, Figuren und Bauteile: gezeichneter Look mit Lichtstufen und Tuscherand, Beine und Waffen bewegt der Shader.
(function(){
'use strict';
const T=THREE,PI=Math.PI,F=h=>new T.Color(h);
const uni={uRes:{value:new T.Vector2(400,800)},uPx:{value:1.6}};
// ---------- Baukasten: Teile einfärben, versetzen, zusammenlegen ----------
// g = [Art, Drehpunkt x, Drehpunkt y]: 1/2 Beine, 3 Speer, 4/5 Pferdebeine, 6 Bogenarm, 7 Lanze
const E=new T.Euler(),Q=new T.Quaternion(),M=new T.Matrix4();
function teil(geo,farbe,p,r,s,g){geo=geo.index?geo.toNonIndexed():geo;const k=new T.BufferGeometry();
 M.compose(new T.Vector3(...p),Q.setFromEuler(E.set(...(r||[0,0,0]))),new T.Vector3(...(s||[1,1,1])));
 k.setAttribute('position',geo.attributes.position.clone());k.setAttribute('normal',geo.attributes.normal.clone());k.applyMatrix4(M);
 const n=k.attributes.position.count,c=F(farbe),C=new Float32Array(n*3),G=new Float32Array(n*3),A=new Float32Array(n*3),po=k.attributes.position,no=k.attributes.normal,m=new Map();
 for(let i=0;i<n;i++){C.set([c.r,c.g,c.b],i*3);if(g)G.set(g,i*3);const key=[po.getX(i),po.getY(i),po.getZ(i)].map(v=>Math.round(v*200)).join();let e=m.get(key);if(!e)m.set(key,e=[0,0,0]);e[0]+=no.getX(i);e[1]+=no.getY(i);e[2]+=no.getZ(i)}
 for(let i=0;i<n;i++){const e=m.get([po.getX(i),po.getY(i),po.getZ(i)].map(v=>Math.round(v*200)).join()),l=Math.hypot(...e)||1;A.set([e[0]/l,e[1]/l,e[2]/l],i*3)}
 k.setAttribute('color',new T.BufferAttribute(C,3));k.setAttribute('aG',new T.BufferAttribute(G,3));k.setAttribute('aN',new T.BufferAttribute(A,3));return k}
const kugel=(r,a=10,b=7)=>new T.SphereGeometry(r,a,b),zyl=(a,b,h,n=8)=>new T.CylinderGeometry(a,b,h,n),kiste=(x,y,z)=>new T.BoxGeometry(x,y,z),kegel=(r,h,n=8)=>new T.ConeGeometry(r,h,n),halb=r=>new T.SphereGeometry(r,10,5,0,PI*2,0,PI*.55);
const TEAM=[{f:0x2f74e0,d:0x1d4a9e,h:0xe9f1ff},{f:0xe0402c,d:0x952016,h:0xffe3c8}],HAUT=0xf2b98a,HELM=[0x9a6236,0xc4ccd8,0xffc93c],HOLZ=0x9b6330,EISEN=0xdfe6ee,DUNKEL=0x3a2a2a;
function rumpf(L,t,lv,y,bein){const c=TEAM[t];
 if(bein)for(const s of[-1,1])L.push(teil(kiste(.34,.75,.34),DUNKEL,[.02,.4,s*.27],null,null,[s>0?1:2,0,.8]),teil(kiste(.5,.22,.36),0x5b3a22,[.1,.11,s*.27],null,null,[s>0?1:2,0,.8]));
 L.push(teil(zyl(.42,.62,1.05,9),c.f,[0,y+.5,0]),teil(zyl(.56,.58,.16,9),0x5b3a22,[0,y+.32,0]),teil(kugel(.5),HAUT,[.02,y+1.42,0]));
 // Gesicht: zwei Augen, damit man sieht, wohin es geht
 for(const s of[-1,1])L.push(teil(kugel(.075,6,4),0x2a1826,[.47,y+1.42,s*.17]));
 if(lv>1)L.push(teil(zyl(.5,.56,.3,9),lv>2?0xffc93c:EISEN,[0,y+.85,0]))}
function helm(L,t,lv,y){const c=TEAM[t];L.push(teil(halb(.57),HELM[lv-1],[-.02,y+1.5,0]),teil(zyl(.62,.62,.1,10),lv>2?0xf09a1a:c.d,[-.02,y+1.5,0]));
 L.push(teil(kiste(.8,.34,.16),c.f,[-.1,y+2.1,0]));if(lv>1)L.push(teil(kiste(.5,.3,.18),c.h,[-.22,y+2.35,0]))}
const legen=L=>{const g=T.mergeGeometries(L);g.computeBoundingSphere();return g};
const BAU=[
 (t,lv)=>{const L=[],c=TEAM[t],w=[3,.25,1.35];rumpf(L,t,lv,.7,1);helm(L,t,lv,.7);
  L.push(teil(zyl(.075,.075,4.1,6),HOLZ,[.95,1.35,.62],[0,0,-PI/2],null,w),teil(kegel(.24,.75,6),lv>2?0xffc93c:EISEN,[3.3,1.35,.62],[0,0,-PI/2],null,w),teil(kiste(.6,.3,.06),c.f,[2.55,1.2,.62],null,null,w),teil(kugel(.2,7,5),HAUT,[.5,1.35,.62],null,null,w));
  // Schild
  L.push(teil(zyl(.62,.62,.14,10),c.f,[.45,1.25,-.5],[0,.5,PI/2]),teil(zyl(.3,.3,.2,8),lv>1?(lv>2?0xffc93c:EISEN):c.h,[.5,1.25,-.5],[0,.5,PI/2]));return legen(L)},
 (t,lv)=>{const L=[],c=TEAM[t],P=t?0x4a3438:0xa8683a,w=[7,0,2.75];
  L.push(teil(new T.CapsuleGeometry(.62,1.35,3,9),P,[0,1.55,0],[0,0,PI/2]),teil(zyl(.32,.5,1.25,8),P,[1.15,2.2,0],[0,0,-.55]),teil(kiste(.95,.5,.44),P,[1.75,2.72,0],[0,0,-.35]),teil(kiste(.35,.42,.46),0xe8d2b8,[2.15,2.55,0],[0,0,-.35]),teil(kiste(.2,1.15,.2),DUNKEL,[.88,2.5,0],[0,0,-.55]),teil(kegel(.24,1.1,6),DUNKEL,[-1.45,1.35,0],[0,0,-.5]));
  for(const s of[-1,1]){L.push(teil(kegel(.12,.3,5),P,[1.45,3.05,s*.15]),teil(kugel(.08,6,4),0x1a1016,[1.85,2.85,s*.22]));L.push(teil(kiste(.3,1.15,.28),P,[.72,.62,s*.36],null,null,[4,.72,1.2]),teil(kiste(.36,.26,.34),DUNKEL,[.74,.13,s*.36],null,null,[4,.72,1.2]),teil(kiste(.3,1.15,.28),P,[-.75,.62,s*.36],null,null,[5,-.75,1.2]),teil(kiste(.36,.26,.34),DUNKEL,[-.73,.13,s*.36],null,null,[5,-.75,1.2]))}
  // Decke, ab Stufe 2 mit Stirnplatte
  L.push(teil(zyl(.72,.8,1.05,9),c.f,[-.05,1.52,0],[0,0,PI/2]),teil(zyl(.76,.76,.14,9),lv>1?(lv>2?0xffc93c:EISEN):c.h,[.5,1.55,0],[0,0,PI/2]));if(lv>1)L.push(teil(kiste(.8,.16,.5),lv>2?0xffc93c:EISEN,[1.72,2.98,0],[0,0,-.35]));
  rumpf(L,t,lv,2.05,0);helm(L,t,lv,2.05);for(const s of[-1,1])L.push(teil(kiste(.34,.8,.26),DUNKEL,[.12,1.75,s*.72]));
  L.push(teil(zyl(.07,.13,4,6),lv>2?0xffc93c:c.h,[1.3,2.7,.66],[0,0,-PI/2],null,w),teil(kegel(.2,.7,6),EISEN,[3.6,2.7,.66],[0,0,-PI/2],null,w),teil(kegel(.34,.5,8),c.f,[.65,2.7,.66],[0,0,-PI/2],null,w));return legen(L)},
 (t,lv)=>{const L=[],c=TEAM[t],w=[6,0,1.5];rumpf(L,t,lv,.7,1);
  // Spitze Kapuze statt Helm: von weitem zu unterscheiden
  L.push(teil(kegel(.68,1.25,9),c.d,[-.12,2.55,0],[0,0,.28]),teil(zyl(.66,.7,.2,9),lv>1?HELM[lv-1]:c.f,[-.03,2.12,0]));if(lv>1)L.push(teil(kiste(.12,.7,.2),c.h,[-.1,2.75,.42],[0,0,.5]));
  L.push(teil(new T.TorusGeometry(1.15,.085,5,12,PI*.86),lv>2?0xffc93c:0x7a4420,[.42,1.55,.35],[0,0,-PI*.43],null,w),teil(zyl(.02,.02,2.15,4),0xfff6de,[.72,1.55,.35],null,null,w),teil(kugel(.2,7,5),HAUT,[1.45,1.55,.35],null,null,w),teil(zyl(.045,.045,1.7,5),HOLZ,[1.2,1.55,.35],[0,0,-PI/2],null,w));
  L.push(teil(zyl(.2,.16,1,7),0x7a4420,[-.55,1.55,-.15],[0,0,.35]),teil(kiste(.2,.3,.3),c.h,[-.78,2.1,-.15],[0,0,.35]));return legen(L)}];
// ---------- Stoffe ----------
const STUFEN=`#include <lights_lambert_pars_fragment>
#undef RE_Direct
void RE_Direct_Cel(const in IncidentLight directLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in LambertMaterial material,inout ReflectedLight reflectedLight){
 float d=dot(geometryNormal,directLight.direction),b=.55*smoothstep(.03,.08,d)+.45*smoothstep(.5,.55,d);
 reflectedLight.directDiffuse+=b*directLight.color*BRDF_Lambert(material.diffuseColor);}
#define RE_Direct RE_Direct_Cel`;
const BIEG=`attribute vec3 aG;attribute vec4 aI;
void bieg(inout vec3 p,inout vec3 n){float t=aG.x,a=0.,s=0.;if(t<.5)return;
 if(t<1.5)a=sin(aI.x)*.85*aI.y;else if(t<2.5)a=-sin(aI.x)*.85*aI.y;else if(t<3.5){a=(1.-aI.w)*1.25;s=aI.z*1.3;}
 else if(t<4.5)a=sin(aI.x)*.95*aI.y;else if(t<5.5)a=sin(aI.x+2.4)*.95*aI.y;else if(t<6.5){a=.35*aI.w;s=-aI.z*.35;}else{a=(1.-aI.w)*1.05;s=aI.z*.9;}
 float c=cos(a),k=sin(a);vec2 q=p.xy-aG.yz;q.x+=s;p.xy=vec2(q.x*c-q.y*k,q.x*k+q.y*c)+aG.yz;n.xy=vec2(n.x*c-n.y*k,n.x*k+n.y*c);}`;
function stoff(o={}){const m=new T.MeshLambertMaterial({vertexColors:!o.ohne,...(o.m||{})});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <lights_lambert_pars_fragment>',STUFEN);
  if(o.bieg)s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+BIEG).replace('#include <beginnormal_vertex>','vec3 objectNormal=normal,bP=position;bieg(bP,objectNormal);').replace('#include <begin_vertex>','vec3 transformed=bP;')};m.customProgramCacheKey=()=>'arm'+(o.bieg?1:0);return m}
function rand(o={}){return new T.ShaderMaterial({side:T.BackSide,uniforms:{uRes:uni.uRes,uPx:uni.uPx,uF:{value:F(0x2a1826)}},defines:o.bieg?{BIEG:1}:{},vertexShader:`uniform vec2 uRes;uniform float uPx;attribute vec3 aN;
 #ifdef BIEG
 ${BIEG}
 #endif
 void main(){vec3 p=position,n=aN;
 #ifdef BIEG
 bieg(p,n);
 #endif
 mat4 m=modelViewMatrix;
 #ifdef USE_INSTANCING
 m=m*instanceMatrix;
 #endif
 vec4 c=projectionMatrix*m*vec4(p,1.);vec2 d=(mat3(m)*n).xy;float l=length(d);if(l>1e-4)c.xy+=d/l*uPx*2./uRes*c.w;c.z+=.0004*c.w;gl_Position=c;}`,fragmentShader:'uniform vec3 uF;void main(){gl_FragColor=vec4(uF,1.);\n#include <colorspace_fragment>\n}'})}
const FIG=stoff({bieg:1}),FIGR=rand({bieg:1}),DING=stoff(),DINGR=rand();
const geoS={};const figur=(a,t,lv)=>geoS[a+'-'+t+'-'+lv]||(geoS[a+'-'+t+'-'+lv]=BAU[a](t,lv));
// Viele gleiche Dinge auf einmal; Umriss teilt sich Form und Lage
class Schar{constructor(sz,geo,n,o={}){geo=geo.clone();this.n=n;this.a=new T.InstancedMesh(geo,o.fig?FIG:o.stoff||DING,n);this.a.frustumCulled=false;this.a.castShadow=!o.ohneS;this.a.receiveShadow=!o.ohneE;this.a.count=0;sz.add(this.a);
  if(o.fig){this.I=new T.InstancedBufferAttribute(new Float32Array(n*4),4);geo.setAttribute('aI',this.I)}
  if(!o.ohneR){this.b=new T.InstancedMesh(geo,o.fig?FIGR:DINGR,n);this.b.instanceMatrix=this.a.instanceMatrix;this.b.frustumCulled=false;this.b.count=0;sz.add(this.b)}this.sz=sz;this.k=0}
 setz(m,p,g,s,w){if(this.k>=this.n)return;this.a.setMatrixAt(this.k,m);if(this.I)this.I.setXYZW(this.k,p,g,s,w);this.k++}
 fertig(){this.a.count=this.k;if(this.b)this.b.count=this.k;this.a.instanceMatrix.needsUpdate=true;if(this.I)this.I.needsUpdate=true;this.k=0}
 weg(){this.sz.remove(this.a);if(this.b)this.sz.remove(this.b);this.a.geometry.dispose();this.a.dispose();this.b&&this.b.dispose()}}
window.ArmeenModelle={uni,teil,legen,kugel,zyl,kiste,kegel,figur,Schar,stoff,rand,FIG,FIGR,DING,DINGR,TEAM};
})();
