// Bienenhof in 3D: alle Modelle aus einem Baukasten. Eine Farbpalette, runde Kanten, ein Material, ein Licht.
// Der Baukasten (Bau, Kontur, Dach, Fenster, Figuren) ist aus hafen3d-modelle.js übernommen, damit beide Spiele gleich aussehen.
// Jedes Modell steht mit der Vorderseite nach +z auf y = 0. Maße in Kartenpunkten (wie bienen3d-core.js).
(function(){
'use strict';
const T=THREE;
const F={putz:0xffefd2,weiss:0xfffaf0,rot:0xdd5140,streif:0xdd5140,rotd:0xb83c35,dach:0xe9743a,dachd:0xcf5c2e,blau:0x3d86b8,blaud:0x2f6c9c,holz:0xb87a45,holzh:0xd9a263,holzd:0x7f5030,stein:0xd3cabb,steind:0xa9a197,gruen:0x3f8f6b,gold:0xffc93c,glas:0xffe08a,reet:0xd8ad5c,ziegel:0xc9603f,dunkel:0x4a3a38,rosa:0xff9db0,lila:0xa98be0,laub:0x67b84a,laubd:0x4b9a40,klee:0xffc2da,raps:0xffdc2e,korn:0x3f6be0,lav:0x9a63d8,sonne:0xffa51f,kern:0x7a4326,apfel:0xfff0f4,stiel:0x4fa53c,honig:0xf6a821,biene:0xffc62e,haut:0xf4c39a,fisch:0x9fc3dc,fischh:0xeaf5fb,thun:0x3f74b5};
// Comic-Look: drei Lichtstufen, farbige Konturen
const stufen=(()=>{const v=[70,70,70,70,165,165,255,255],d=new Uint8Array(32);v.forEach((x,i)=>d.set([x,x,x,255],i*4));const t=new T.DataTexture(d,8,1,T.RGBAFormat);t.needsUpdate=true;return t})();
const mat=new T.MeshToonMaterial({vertexColors:true,gradientMap:stufen});
// Schnee liegt im Winter auf allem, was nach oben zeigt
const schnee={value:0};mat.onBeforeCompile=s=>{s.uniforms.uSn=schnee;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vO;').replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
 vec3 no=objectNormal;
 #ifdef USE_INSTANCING
 no=mat3(instanceMatrix)*no;
 #endif
 vO=normalize(mat3(modelMatrix)*no).y;`);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vO;uniform float uSn;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.97,1.),step(1.02-uSn*.75,vO));')};
// Kontur: dieselbe Form noch einmal von hinten, am Bildschirm um eine feste Strichbreite nach außen geschoben
const strich={value:new T.Vector2(.004,.002)};
function konturMat(o){const m=new T.MeshBasicMaterial({vertexColors:!o||o.vc!==false,side:T.BackSide}),u={uS:strich,uF:{value:new T.Color(o&&o.f!=null?o.f:0x1a1440)},uM:{value:o&&o.m!=null?o.m:.3},uD:{value:o&&o.d||.3}};
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 nk;uniform vec2 uS;').replace('#include <project_vertex>',`#include <project_vertex>
 vec3 kn=nk;
 #ifdef USE_INSTANCING
 kn=mat3(instanceMatrix)*kn;
 #endif
 vec2 kd=(projectionMatrix*vec4(normalMatrix*kn,0.)).xy/uS;gl_Position.xy+=kd/max(length(kd),1e-5)*uS*gl_Position.w;gl_Position.z+=.00035*gl_Position.w;`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uF;uniform float uM,uD;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb*uD,uF,uM);')};return m}
// gemittelte Richtungen, damit die Kontur an harten Kanten nicht aufreißt
function kante(g){if(g.attributes.nk)return g;const p=g.attributes.position.array,n=g.attributes.normal.array;if(g.index){g.setAttribute('nk',new T.BufferAttribute(n.slice(),3));return g}
 const m=new Map(),N=p.length/3,id=new Int32Array(N),S=[];for(let i=0;i<N;i++){const k=(Math.round(p[i*3]*20)+3e4)*3.6e9+(Math.round(p[i*3+1]*20)+3e4)*6e4+Math.round(p[i*3+2]*20)+3e4;let j=m.get(k);if(j==null){j=S.length;m.set(k,j);S.push(0,0,0)}id[i]=j;S[j]+=n[i*3];S[j+1]+=n[i*3+1];S[j+2]+=n[i*3+2]}
 const o=new Float32Array(N*3);for(let i=0;i<N;i++){const j=id[i],l=Math.hypot(S[j],S[j+1],S[j+2])||1;o[i*3]=S[j]/l;o[i*3+1]=S[j+1]/l;o[i*3+2]=S[j+2]/l}g.setAttribute('nk',new T.BufferAttribute(o,3));return g}
const glut=new T.MeshBasicMaterial({vertexColors:true});
const C=new T.Color(),M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),P=new T.Vector3(),SK=new T.Vector3();
// Baukasten: sammelt Teile und verschmilzt sie zu höchstens zwei Netzen (Körper und leuchtende Fenster)
class Bau{constructor(){this.l=[];this.g=[]}
 add(geo,col,x,y,z,o){o=o||{};geo=geo.index?geo.toNonIndexed():geo;for(const k of Object.keys(geo.attributes))if(k!=='position'&&k!=='normal')geo.deleteAttribute(k);
  E.set(o.rx||0,o.ry||0,o.rz||0,'YXZ');M.compose(P.set(x||0,y||0,z||0),Q.setFromEuler(E),SK.set(o.sx||o.s||1,o.sy||o.s||1,o.sz||o.s||1));geo.applyMatrix4(M);
  const p=geo.attributes.position,n=p.count,c=new Float32Array(n*3);geo.computeBoundingBox();const y0=geo.boundingBox.min.y,h=Math.max(1,geo.boundingBox.max.y-y0),v=o.v==null?.16:o.v;
  for(let i=0;i<n;i++){C.set(col);const f=1-v+v*Math.min(1,(p.getY(i)-y0)/h*1.3);c[i*3]=C.r*f;c[i*3+1]=C.g*f;c[i*3+2]=C.b*f}
  geo.setAttribute('color',new T.BufferAttribute(c,3));(o.glut?this.g:this.l).push(geo);return this}
 box(w,h,d,col,x,y,z,o){const r=Math.min(w,h,d)*.5,k=o&&o.r!=null?o.r:Math.min(4,r*.45);return this.add(k<.8?new T.BoxGeometry(w,h,d):new T.RoundedBoxGeometry(w,h,d,Math.min(w,h,d)>22?2:1,k),col,x,(y||0)+h/2,z,o)}
 zyl(r0,r1,h,col,x,y,z,o){return this.add(new T.CylinderGeometry(r1,r0,h,o&&o.n||18,1,o&&o.offen),col,x,(y||0)+h/2,z,o)}
 kugel(r,col,x,y,z,o){return this.add(new T.SphereGeometry(r,o&&o.n||14,o&&o.n?Math.ceil(o.n*.7):10),col,x,y,z,o)}
 fertig(sch){const G=new T.Group();for(const[L,m]of[[this.l,mat],[this.g,glut]])if(L.length){// Große Teile zuerst: nur sie bekommen im Comic-Look eine Kontur, Sprossen und Stäbe nicht
  const gross=g=>{g.computeBoundingBox();const b=g.boundingBox;return[b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z].sort((a,b)=>b-a)[1]>7},A=L.filter(gross),B=L.filter(g=>!A.includes(g)),q=new T.Mesh(T.mergeGeometries([...A,...B]),m);q.userData.kn=A.reduce((s,g)=>s+g.attributes.position.count,0);q.castShadow=m!==glut&&sch!==false;q.receiveShadow=m!==glut;G.add(q)}return G}}
// Satteldach: First läuft in x-Richtung, Ziegelreihen liegen als Stufen übereinander
function dach(b,w,d,h,col,x,y,z,o){o=o||{};const n=o.n||5,ue=o.ue||9,W=w+ue*2,D=d/2+ue,H=h*(D/(d/2)),a=Math.atan2(H,D),L=Math.hypot(H,D);const c1=new T.Color(col),c2=new T.Color(col).multiplyScalar(.86);
 const s=new T.Shape();s.moveTo(-d/2,0);s.lineTo(d/2,0);s.lineTo(0,h);b.add(new T.ExtrudeGeometry(s,{depth:w-4,bevelEnabled:false}),o.giebel||F.putz,x-(w-4)/2,y,z,{ry:Math.PI/2,v:.05});
 for(const q of[1,-1])for(let i=0;i<n;i++){const t=(i+.5)/n,yy=y+h-H*t,zz=z+q*D*t;b.box(W-(i%2?0:3),6,L/n+5,i%2?c1:c2,x,yy-1+2.5*Math.cos(a),zz+q*2.5*Math.sin(a),{rx:q*(a-.05),r:2.2,v:.06})}
 b.box(W+4,8,11,c2,x,y+h+1,z,{r:3.5})}
// Giebeldach zum Betrachter (First in z-Richtung)
function giebeldach(b,w,d,h,col,x,y,z,o){const u=new Bau();dach(u,d,w,h,col,0,0,0,o);for(const g of u.l){g.rotateY(Math.PI/2);g.translate(x,y,z);b.l.push(g)}}
const fenster=(b,x,y,z,w,h,o)=>{o=o||{};b.box(w+7,h+7,4,o.rahmen||F.weiss,x,y-3.5,z,{r:1.5});b.box(w,h,4.6,F.glas,x,y,z+.6,{glut:1,r:1,v:.25});b.box(1.8,h,1.4,o.rahmen||F.weiss,x,y,z+3,{r:0});b.box(w,1.8,1.4,o.rahmen||F.weiss,x,y+h/2-1,z+3,{r:0});if(o.laden){for(const s of[-1,1])b.box(w*.42,h+3,3.4,o.laden,x+s*(w*.75+3),y-1.5,z+1,{r:1.2})}if(o.blumen){b.box(w+9,6,7,F.holzd,x,y-10,z+4,{r:1.5});for(let i=-1;i<2;i++)b.kugel(4.2,[F.rosa,F.weiss,F.lila][i+1],x+i*w*.32,y-2.5,z+5,{n:8})}};
const tuer=(b,x,z,w,h,col,o)=>{b.box(w+8,h+5,4,o&&o.rahmen||F.weiss,x,0,z,{r:2});b.box(w,h,5,col,x,0,z+1,{r:2});b.kugel(1.7,F.gold,x+w*.3,h*.48,z+4.5,{n:8});b.box(w+12,4,10,F.stein,x,0,z+5,{r:1.5})};
const kamin=(b,x,y,z,h,col)=>{b.box(15,h,15,col||F.ziegel,x,y,z,{r:2});b.box(20,6,20,F.stein,x,y+h-2,z,{r:2})};
const fass=(b,x,z,s)=>{s=s||1;b.zyl(6.5*s,6.5*s,15*s,F.holz,x,0,z,{n:12});for(const y of[3,10])b.zyl(7.3*s,7.3*s,2*s,F.dunkel,x,y*s,z,{n:12})};
const kiste=(b,x,z,s,y,ry)=>{b.box(s,s*.8,s,F.holzh,x,y||0,z,{r:1.5,ry:ry||0});b.box(s*1.05,s*.16,s*1.05,F.holz,x,(y||0)+s*.32,z,{r:.5,ry:ry||0})};
const stamm=(b,x,y,z,l,r,o)=>{o=o||{};b.add(new T.CylinderGeometry(r,r,l,12),F.holz,x,y,z,{rz:Math.PI/2,ry:o.ry||0,v:.12});const c=Math.cos(o.ry||0),s=-Math.sin(o.ry||0);for(const q of[-1,1])b.add(new T.CylinderGeometry(r*.82,r*.82,1.6,12),F.holzh,x+q*l/2*c,y,z+q*l/2*s,{rz:Math.PI/2,ry:o.ry||0,v:0})};
const markise=(b,x,y,z,w,t,c)=>{const n=Math.max(4,Math.round(w/9));for(let i=0;i<n;i++){const X=x-w/2+(i+.5)*w/n;b.box(w/n+.4,3,t,i%2?F.weiss:c,X,y,z+t*.42,{rx:.42,r:.6,v:0});b.add(new T.CylinderGeometry(w/n/2,w/n/2,3,10,1,false,0,Math.PI),i%2?F.weiss:c,X,y-t*.18,z+t*.86,{rx:Math.PI/2+.05,rz:0,ry:0,v:0})}};
const laterne=(b,x,z,h)=>{h=h||44;b.zyl(3.2,2,h,F.dunkel,x,0,z,{n:8});b.zyl(5,4,4,F.dunkel,x,0,z,{n:10});b.box(9,11,9,F.glas,x,h,z,{glut:1,r:2});b.add(new T.ConeGeometry(8,7,4),F.dunkel,x,h+14,z,{ry:Math.PI/4})};
const busch=(b,x,z,r,bl)=>{b.kugel(r,F.laub,x,r*.7,z,{n:10,v:.3});b.kugel(r*.75,F.laubd,x+r*.7,r*.5,z+r*.2,{n:9,v:.3});if(bl)for(let i=0;i<5;i++)b.kugel(r*.2,bl,x+Math.cos(i*2.3)*r*.7,r*(1+.3*Math.sin(i*3)),z+Math.sin(i*2.3)*r*.5+r*.35,{n:6})};
const baum=(b,x,z,s)=>{b.zyl(4*s,3*s,20*s,F.holzd,x,0,z,{n:8});b.kugel(17*s,F.laubd,x,30*s,z,{n:10,v:.35});b.kugel(13*s,F.laub,x+8*s,38*s,z+4*s,{n:9,v:.3});b.kugel(12*s,F.laub,x-9*s,37*s,z+3*s,{n:9,v:.3})};
const steinsockel=(b,w,d,h)=>b.box(w+6,h||8,d+6,F.steind,0,0,0,{r:3});
function wohn(b,l){const w=[92,104,138][l-1],h=[40,52,84][l-1],d=[66,70,76][l-1],z=d/2;steinsockel(b,w,d,6);b.box(w,h,d,F.weiss,0,4,0);
 if(l===1){dach(b,w,d,44,F.reet,0,h,0,{n:4,ue:11,giebel:F.weiss});b.box(w+20,11,17,F.reet,0,h+42,0,{r:5});fenster(b,-24,14,z,16,16,{laden:F.blau});tuer(b,18,z,18,32,F.blau);kamin(b,28,h+22,-6,30);fass(b,w*.5+4,z+4);busch(b,-w*.5-2,z+4,9,F.rosa);return}
 dach(b,w,d,l>2?44:42,F.dach,0,h+2,0,{n:6,giebel:F.weiss});kamin(b,w*.32,h+20,-8,32);
 if(l===2){fenster(b,-30,15,z,17,18,{laden:F.blau,blumen:1});fenster(b,30,15,z,17,18,{laden:F.blau,blumen:1});tuer(b,0,z,18,33,F.blau);b.box(28,22,28,F.weiss,0,h+10,16,{r:2});giebeldach(b,32,34,17,F.dach,0,h+30,16,{n:3,ue:4,giebel:F.weiss});fenster(b,0,h+15,30,11,11,{laden:F.blau});busch(b,-w*.5-4,z,10,F.lila);busch(b,w*.5+4,z,10,F.rosa);return}
 b.box(46,h+34,10,F.weiss,0,0,z-2);b.zyl(23,23,10,F.weiss,0,h+34-5,z-2,{rx:Math.PI/2,n:22});for(const x of[-50,-28,28,50]){fenster(b,x,14,z,12,16,{laden:F.blau});fenster(b,x,50,z,12,16,{laden:F.blau,blumen:Math.abs(x)>40})}fenster(b,0,52,z+3,18,20,{laden:F.blau});b.add(new T.CylinderGeometry(7,7,5,16),F.glas,0,h+30,z+3,{rx:Math.PI/2,glut:1});tuer(b,0,z+3,24,34,F.blau);
 b.zyl(15,14,24,F.weiss,0,h+40,0,{n:12});b.zyl(12,12,12,F.glas,0,h+48,1.6,{n:12,glut:1});b.add(new T.SphereGeometry(17,16,8,0,Math.PI*2,0,Math.PI/2),F.blau,0,h+63,0);b.zyl(1.6,1.6,20,F.gold,0,h+78,0,{n:6});b.kugel(3.5,F.gold,0,h+98,0,{n:8});kamin(b,-w*.32,h+20,-8,32);laterne(b,-22,z+14,36);laterne(b,22,z+14,36);busch(b,-w*.5-2,z+2,11,F.rosa);busch(b,w*.5+2,z+2,11,F.lila)}
const person=(b,x,y,z,s,hemd,hut,o)=>{o=o||{};b.zyl(7.5*s,6*s,15*s,hemd,x,y,z,{n:12});b.kugel(6*s,hemd,x,y+15*s,z,{n:10});b.kugel(8*s,F.haut,x,y+24*s,z,{n:12,v:.05});if(hut!=null){b.add(new T.SphereGeometry(8.3*s,12,6,0,7,0,1.45),hut,x,y+26.5*s,z-1.2*s,{v:0,rx:o.vz==null?-.35:0});b.add(new T.CylinderGeometry(10.5*s,10.5*s,1.8*s,14),hut,x,y+26.5*s,z-1.2*s,{v:0,rx:o.vz==null?-.35:0})}if(o.bart)b.kugel(4.8*s,F.weiss,x+(o.vx||0),y+20*s,z+(o.vz==null?5.5*s:o.vz),{n:8});if(o.vz==null)for(const q of[-1,1])b.kugel(1.1*s,F.dunkel,x+q*3*s,y+24.5*s,z+7.4*s,{n:6,v:0})};
// ---------- Blumen: grün = Stiele und Blätter, blüte = was der Schwarm abfliegt ----------
const blatt=(b,x,y,z,r,a,o)=>b.kugel(r,o&&o.c||F.stiel,x,y,z,Object.assign({sx:1.7,sy:.42,sz:.8,ry:a,rz:.35,n:6,v:.2},o));
const stiel=(b,x,z,h,r)=>b.zyl(r||2,r||1.6,h,F.stiel,x,0,z,{n:4});
const BL={
 klee:{g(b){for(const[x,z,r]of[[-13,-5,10],[12,-8,10],[0,9,11],[-20,10,7],[21,8,7]])b.kugel(r,F.laub,x,3,z,{sy:.55,n:7,v:.35});for(const[x,z]of[[-12,-4],[11,-9],[1,9],[19,7]])stiel(b,x,z,17)},
  b(b){for(const[x,z,r]of[[-12,-4,9],[11,-9,8.4],[1,9,9.6],[19,7,6.6]]){b.kugel(r,F.klee,x,20,z,{n:10,sy:.92,v:.25});b.kugel(r*.62,0xfff4f8,x,20+r*.52,z+r*.1,{n:7,v:0})}}},
 raps:{g(b){for(const[x,z,h]of[[-13,-4,30],[1,-9,37],[13,-1,31],[-3,8,28]]){stiel(b,x,z,h);blatt(b,x+5,h*.35,z+2,6,.6);blatt(b,x-5,h*.55,z+1,5,2.6)}},
  b(b){for(const[x,z,h]of[[-13,-4,31],[1,-9,38],[13,-1,32],[-3,8,29]])for(let i=0;i<5;i++){const a=i*1.257+x;b.kugel(i<4?5:5.6,i%2?F.raps:0xffe86a,x+(i<4?Math.cos(a)*5:0),h+(i<4?2+i%2*3:9),z+(i<4?Math.sin(a)*4.4:0),{n:6,v:.12})}}},
 korn:{g(b){for(const[x,z,h]of[[-13,-5,25],[12,-7,29],[2,8,24]]){stiel(b,x,z,h);blatt(b,x-5,h*.4,z+1,6,2.7,{c:0x5fae62});blatt(b,x+5,h*.55,z+1,5,.4,{c:0x5fae62});b.kugel(4,0x4b9a40,x,h-1,z,{n:7})}},
  b(b){for(const[x,z,h]of[[-13,-5,28],[12,-7,32],[2,8,27]]){for(let i=0;i<8;i++){const a=i*Math.PI/4;b.add(new T.ConeGeometry(4.6,12,5),i%2?F.korn:0x5f8cff,x+Math.cos(a)*7,h+3.4,z+Math.sin(a)*7,{rz:Math.PI/2*1.18,ry:-a,sz:.8,v:0})}b.kugel(4.4,0x2a3fa8,x,h+3,z,{n:8,v:0})}}},
 lav:{g(b){for(let i=0;i<7;i++){const a=i*.9,r=i?11:0,x=Math.cos(a)*r,z=Math.sin(a)*r*.8;b.zyl(1.6,1.3,24,0x6fae7a,x*.6,0,z*.6,{n:5,rz:-x*.018,rx:z*.018})}b.kugel(12,0x7dba84,0,3,0,{sy:.6,n:10,v:.35})},
  b(b){for(let i=0;i<7;i++){const a=i*.9,r=i?14:0,x=Math.cos(a)*r,z=Math.sin(a)*r*.8;for(let j=0;j<3;j++)b.kugel(5-j*1,j%2?0xb98af0:F.lav,x*(1+j*.09),24+j*6.4+(i?0:4),z*(1+j*.09),{n:6,sy:1.05,v:.1})}}},
 sonne:{g(b){for(const[x,z,h]of[[-11,-6,44],[12,3,34]]){stiel(b,x,z,h,2.6);blatt(b,x-8,h*.36,z+2,8,2.8);blatt(b,x+8,h*.55,z+2,7.4,.3)}},
  b(b){for(const[x,z,h,q]of[[-11,-6,50,1],[12,3,39,.86]]){const u=new Bau();for(let i=0;i<11;i++){const a=i/11*6.283;u.kugel(5.6*q,i%2?F.sonne:0xffc53a,Math.cos(a)*12.6*q,Math.sin(a)*12.6*q,0,{sx:1.5,sy:.72,sz:.4,rz:a,n:5,v:0})}u.add(new T.CylinderGeometry(9.4*q,9.4*q,5*q,12),F.kern,0,0,1.6,{rx:Math.PI/2,v:0});u.add(new T.CylinderGeometry(5*q,5*q,1.4,12),0x9a5a34,0,0,4.6*q,{rx:Math.PI/2,v:0});
   const m=new T.Matrix4().makeRotationX(-.62);for(const g of u.l){g.applyMatrix4(m);g.translate(x,h,z+2);b.l.push(g)}}}},
 apfel:{g(b){b.zyl(4.4,3.2,20,F.holzd,0,0,0,{n:8});b.kugel(17,F.laubd,0,33,-2,{n:10,v:.35});b.kugel(12,F.laub,-11,29,4,{n:9,v:.3});b.kugel(12.6,F.laub,11,31,3,{n:9,v:.3})},
  b(b){for(const[x,y,z,r]of[[-15,36,10,5.6],[-5,46,8,6],[7,44,10,6],[17,37,9,5.6],[1,33,16,6],[-10,25,14,5],[12,26,14,5],[-1,53,-2,5.6]]){b.kugel(r,F.apfel,x,y,z,{n:7,v:.2,sy:.86});b.kugel(r*.46,0xff8fb4,x,y+r*.35,z+r*.66,{n:4,v:0})}}},
 heide:{g(b){for(const[x,z,r]of[[-12,-5,11],[11,-7,11],[0,9,12]])b.kugel(r,0x5c8f4a,x,4,z,{sy:.7,n:7,v:.35})},
  b(b){for(let i=0;i<11;i++){const a=i*2.4,r=4+i*1.75,x=Math.cos(a)*r,z=Math.sin(a)*r*.8;b.add(new T.ConeGeometry(4,17,5),i%3?0xe0559f:0xf58ac4,x,17+i%3*3,z,{rz:-x*.02,rx:z*.02,v:.25})}}},
 krokus:{g(b){for(const[x,z]of[[-13,-5],[11,-8],[1,9]]){stiel(b,x,z,12,2.4);for(const q of[-1,1])b.box(2.6,17,2,F.stiel,x+q*5,0,z,{rz:-q*.35,r:.6})}},
  b(b){for(const[x,z]of[[-13,-5],[11,-8],[1,9]]){for(let i=0;i<5;i++){const a=i*1.257+x;b.kugel(5.4,i%2?0xf4ecff:0xd9c6ff,x+Math.cos(a)*4.4,20,z+Math.sin(a)*4.4,{sy:1.9,sz:.8,ry:-a,rz:-.22,n:6,v:.25})}b.kugel(3.4,0xff8a1e,x,26,z,{n:6,sy:1.4,v:0})}}},
 mohn:{g(b){for(const[x,z,h]of[[-13,-5,27],[12,-7,32],[2,8,24]]){stiel(b,x,z,h);blatt(b,x-5,h*.35,z+1,6,2.7);blatt(b,x+5,h*.5,z+1,5,.4)}},
  b(b){for(const[x,z,h]of[[-13,-5,30],[12,-7,35],[2,8,27]]){for(let i=0;i<4;i++){const a=i*Math.PI/2+.5;b.kugel(7.4,i%2?0xe8392f:0xff5a45,x+Math.cos(a)*5.4,h+1.5,z+Math.sin(a)*5.4,{sy:.62,n:7,v:.2})}b.kugel(4,0x2e2030,x,h+4.4,z,{n:7,sy:.7,v:0})}}},
 stern:{g(b){for(const[x,z,h]of[[-11,-5,30],[12,4,24]]){stiel(b,x,z,h,2.4);blatt(b,x-6,h*.35,z+1,7,2.7,{c:0x3fae8a});blatt(b,x+6,h*.5,z+1,6,.4,{c:0x3fae8a})}},
  b(b){for(const[x,z,h,q]of[[-11,-5,34,1],[12,4,28,.85]]){const u=new Bau();for(let i=0;i<6;i++){const a=i*Math.PI/3;u.add(new T.ConeGeometry(5.6*q,17*q,4),i%2?0x48d6d2:0xa6f3ea,Math.cos(a)*9*q,Math.sin(a)*9*q,0,{rz:a-Math.PI/2,sz:.55,v:0})}u.kugel(5.6*q,F.gold,0,0,3,{n:8,sz:.7,v:0});const m=new T.Matrix4().makeRotationX(-.75);for(const g of u.l){g.applyMatrix4(m);g.translate(x,h,z);b.l.push(g)}}}}};
// ---------- Was im Wald wächst ----------
const tanneB=(b,x,z,k,c1,c2)=>{b.zyl(4*k,3*k,14*k,F.holzd,x,0,z,{n:7});for(const[r,h,y]of[[19,22,10],[15.5,20,23],[11,18,35]])b.add(new T.ConeGeometry(r*k,h*k,9),y===23?c2:c1,x,(y+h/2)*k,z,{v:.35})};
Object.assign(BL,{
 moos:{g(b){for(const[x,z,r]of[[-13,-4,13],[11,-8,12],[3,9,14],[-20,10,8],[21,7,9]])b.kugel(r,0x7fb83e,x,2,z,{sy:.7,n:9,v:.45})},
  b(b){for(const[x,y,z]of[[-15,14,-2],[-6,13,3],[9,14,-6],[16,12,-2],[1,15,10],[8,13,14],[-19,10,13]]){b.zyl(.8,.8,7,0xc9e07a,x,y-5,z,{n:4});b.kugel(3,0xffe27a,x,y+4,z,{n:6})}}},
 farn:{g(b){for(let i=0;i<9;i++){const a=i*.698,l=i%2?1:.82;for(let k=0;k<4;k++){const u=(k+.6)/4;b.kugel(7.5*(1.15-u*.75)*l,k%2?0x4fa84a:0x63bd55,Math.cos(a)*27*u*l,6+Math.sin(u*2.5)*21*l,Math.sin(a)*24*u*l,{sx:1.25,sy:.35,sz:.95,ry:-a,rz:.5-u*1.2,n:6,v:.2})}}},
  b(b){for(const[x,z,h]of[[-4,2,26],[5,-3,31],[2,6,21]]){b.zyl(1.8,1.6,h,0x9ccf5c,x,0,z,{n:5});b.add(new T.TorusGeometry(4.4,2,5,10,5),0xb9e06d,x+4,h,z,{rz:.5})}}},
 erdbeer:{g(b){for(const[x,z,r]of[[-14,-3,11],[12,-7,11],[0,8,12],[21,9,7],[-21,11,7]]){b.kugel(r,0x4f9f3f,x,5,z,{sy:.6,n:7,v:.4});b.kugel(r*.7,0x6cbb4c,x+3,10,z+2,{sy:.5,n:6,v:.3})}},
  b(b){for(const[x,y,z,r]of[[-15,14,6,6.4],[-3,15,15,7],[11,14,3,6.6],[19,11,14,5.8],[-20,11,16,5.4],[3,18,-3,6]]){b.add(new T.ConeGeometry(r,r*2,8),0xf0323c,x,y,z,{rx:Math.PI,v:.1});b.kugel(r*.98,0xf0323c,x,y+r*.8,z,{n:8,sy:.6,v:0});b.kugel(r*.6,0x7ed050,x,y+r*1.45,z,{n:5,sy:.45,v:0})}for(const[x,y,z]of[[-8,16,2],[13,18,-9]]){b.kugel(4.6,F.weiss,x,y,z,{n:7,sy:.5,v:0});b.kugel(2,F.gold,x,y+2,z,{n:5,v:0})}}},
 pilz:{g(b){for(const[x,z,h,r]of[[-10,-4,20,7],[13,2,14,5.4],[0,14,10,4.2]]){b.zyl(r,r*.72,h,0xfff3dd,x,0,z,{n:10});b.zyl(r*1.1,r*.9,3,0xffe3bd,x,h*.62,z,{n:10})}b.kugel(9,0x7fb83e,6,1,-6,{sy:.5,n:7,v:.4})},
  b(b){for(const[x,z,h,r]of[[-10,-4,18,18],[13,2,12,13.5],[0,14,8,10]]){b.add(new T.SphereGeometry(r,14,7,0,7,0,1.6),0xe8332f,x,h,z,{sy:.86,v:.15});for(let i=0;i<7;i++){const a=i*2.4+x,q=i?.62+i%3*.1:0,y=Math.sqrt(1-q*q);b.kugel(r*.15,0xffffff,x+Math.cos(a)*q*r,h+y*r*.86,z+Math.sin(a)*q*r,{n:6,sy:.7,v:0})}}}},
 glocke:{g(b){for(const[x,z,h]of[[-12,-5,33],[11,-7,38],[1,9,28]]){stiel(b,x,z,h,2);blatt(b,x-5,h*.25,z+1,7,2.7);blatt(b,x+5,h*.35,z+1,6,.4)}},
  b(b){for(const[x,z,h]of[[-12,-5,33],[11,-7,38],[1,9,28]])for(const[dx,dy,dz]of[[-7,-3,3],[7,-6,3],[0,-12,7],[0,1,-1]]){b.add(new T.CylinderGeometry(3,7,10,8,1),0x6a86f5,x+dx,h+dy,z+dz,{rz:dx*.03,v:.3});b.kugel(3.4,0x8fa6ff,x+dx,h+dy+5,z+dz,{n:7,v:0})}}},
 heidel:{g(b){for(const[x,y,z,r]of[[-11,11,-4,14],[11,10,-5,14],[0,12,7,15],[20,7,9,9],[-20,7,10,9]])b.kugel(r,x>0?0x3f8a4a:0x4d9c50,x,y,z,{n:8,v:.4})},
  b(b){for(let i=0;i<15;i++){const a=i*2.4,q=7+i*1.35;b.kugel(5,i%3?0x4353c9:0x6c7cf0,Math.cos(a)*q,25-q*.45+i%2*2,Math.sin(a)*q*.8+6,{n:7,v:.15})}}},
 finger:{g(b){for(const[x,z,h]of[[-11,-4,44],[11,1,36]]){stiel(b,x,z,h,2.6);for(const a of[.4,2.7,1.5])blatt(b,x+Math.cos(a)*8,5,z+Math.sin(a)*6,8,a)}},
  b(b){for(const[x,z,h]of[[-11,-4,46],[11,1,38]])for(let i=0;i<12;i++){const a=i*2.4,q=1-i/15;b.add(new T.CylinderGeometry(2.2,5.4*q+1,9*q+2,7),i%3?0xe25bb8:0xf58ed2,x+Math.cos(a)*6.4*q,h*.42+i*h*.052,z+Math.sin(a)*5.6*q+1,{rz:Math.cos(a)*1,rx:-Math.sin(a)*1,v:.2})}}},
 birke:{g(b){b.zyl(4.2,3,34,0xfbf6ea,0,0,0,{n:9,v:.05});for(const[y,a]of[[7,0],[14,2],[21,1],[27,3]])b.box(5,2,3,0x4a3a38,Math.cos(a)*2,y,2.6,{r:.5,v:0});b.kugel(13,0x7cc04a,0,38,-4,{n:9,v:.35})},
  b(b){for(const[x,y,z,r]of[[-10,36,3,11],[10,38,2,11.5],[0,49,0,12.5],[0,33,9,9]])b.kugel(r,y>45?0xd3ec62:0xb4dc50,x,y,z,{n:9,v:.3})}},
 tanne:{g(b){tanneB(b,-6,-4,1,0x2f8a58,0x3a9c63)},b(b){tanneB(b,15,9,.62,0x46ab6c,0x55ba78);for(const[x,y,z]of[[-16,17,9],[0,20,13],[-10,31,10],[4,33,6],[-7,43,6]])b.kugel(3.4,0xd98a4a,x,y,z,{n:6,sy:1.6})}},
 eiche:{g(b){b.zyl(8,5.4,24,0x8a5a34,0,0,0,{n:9});for(const q of[-1,1])b.zyl(3,2.4,16,0x8a5a34,q*8,16,0,{n:6,rz:-q*.6})},
  b(b){for(const[x,y,z,r,c]of[[-15,36,0,14,0xffb52a],[15,37,-1,14,0xffa51f],[0,47,-3,17,0xffcf45],[-5,33,11,12,0xffc23a],[9,34,11,11,0xffd95e]])b.kugel(r,c,x,y,z,{n:9,v:.32});for(const[x,y,z]of[[-17,27,11],[4,25,20],[18,28,10]]){b.kugel(3.6,0xb8763a,x,y,z,{n:7,sy:1.35});b.kugel(3.9,0x7f5030,x,y+3.4,z,{n:7,sy:.5})}}}});
// ---------- Was auf dem Bauernhof wächst ----------
const krone=(b,c1,c2)=>{b.kugel(16,c1,0,37,-3,{n:10,v:.38});b.kugel(12,c2,-12,33,4,{n:9,v:.3});b.kugel(12.4,c2,12,34,3,{n:9,v:.3})};
Object.assign(BL,{
 salat:{g(b){for(const[x,z,k]of[[-12,-5,1],[13,-3,.95],[1,12,.9]])for(let i=0;i<7;i++){const a=i*.898;b.kugel(8*k,i%2?0x6cc24a:0x85d45a,x+Math.cos(a)*7.5*k,5,z+Math.sin(a)*7*k,{sx:1,sy:.5,sz:1.1,ry:-a,rz:.6,n:7,v:.3})}},
  b(b){for(const[x,z,k]of[[-12,-5,1],[13,-3,.95],[1,12,.9]]){b.kugel(7*k,0xb6ec7c,x,9,z,{n:8,sy:.85,v:.3});b.kugel(4*k,0xdcf8a6,x+1,13*k,z+1,{n:6,sy:.7,v:0})}}},
 moehre:{g(b){for(const[x,z]of[[-14,-5],[1,-9],[14,-1],[-4,10]])for(let i=0;i<6;i++){const a=i*1.05;b.add(new T.ConeGeometry(2.6,19,4),i%2?0x4fae3f:0x71c753,x+Math.cos(a)*4.4,19,z+Math.sin(a)*4.4,{rz:-Math.cos(a)*.42,rx:Math.sin(a)*.42})}},
  b(b){for(const[x,z]of[[-14,-5],[1,-9],[14,-1],[-4,10]]){b.zyl(4.6,6.4,10,0xff8a24,x,0,z,{n:9});b.kugel(6.3,0xff9a3c,x,10,z,{n:9,sy:.45,v:0})}}},
 weizen:{g(b){for(let i=0;i<9;i++){const a=i*2.4,q=4+i*2;b.zyl(1.4,1.2,28,0xd9b64e,Math.cos(a)*q,0,Math.sin(a)*q*.8,{n:4,rz:-Math.cos(a)*.12,rx:Math.sin(a)*.1})}},
  b(b){for(let i=0;i<9;i++){const a=i*2.4,q=5+i*2.4,x=Math.cos(a)*q,z=Math.sin(a)*q*.8;b.kugel(4.2,i%3?0xf4c542:0xffdc73,x,33+i%3*3,z,{n:6,sy:2.2,rz:-Math.cos(a)*.35,v:.25});b.add(new T.ConeGeometry(1.8,11,4),0xffe79a,x*1.16,44+i%3*3,z*1.16,{rz:-Math.cos(a)*.4,v:0})}}},
 tomate:{g(b){for(const[x,z]of[[-11,-4],[11,3]]){b.zyl(1.6,1.6,46,F.holzh,x,0,z,{n:5});for(const[y,r]of[[10,10],[22,10],[33,8]])b.kugel(r,y===22?0x5cb34a:0x4a9c3e,x,y,z-1,{n:8,sy:.72,v:.35})}},
  b(b){for(const[x,z]of[[-11,-4],[11,3]])for(const[dx,y,dz,r]of[[-7,13,6,5.6],[6,10,8,5.8],[1,22,9,5.6],[-8,28,4,4.8],[7,31,5,4.8],[0,40,2,4.4]]){b.kugel(r,0xee3b2b,x+dx,y,z+dz,{n:8,sy:.88,v:.2});b.kugel(r*.45,0x7ed050,x+dx,y+r*.8,z+dz,{n:5,sy:.4,v:0})}}},
 kohl:{g(b){for(const[x,z,k]of[[-12,-5,1],[13,-4,.95],[1,12,.92]])for(let i=0;i<6;i++){const a=i*1.047;b.kugel(9*k,i%2?0x6f9a92:0x86b0a0,x+Math.cos(a)*8.6*k,5,z+Math.sin(a)*8*k,{sy:.38,ry:-a,rz:.5,n:7,v:.3})}},
  b(b){for(const[x,z,k]of[[-12,-5,1],[13,-4,.95],[1,12,.92]]){b.kugel(10.5*k,0x8b3fb0,x,10,z,{n:10,sy:.9,v:.35});for(let i=0;i<3;i++){const a=i*2.1+x;b.kugel(6.4*k,0xb067d2,x+Math.cos(a)*4.4,14*k,z+Math.sin(a)*4.4,{n:7,sy:.62,v:.1})}}}},
 mais:{g(b){for(const[x,z,h]of[[-13,-5,52],[2,-9,58],[13,3,48],[-3,10,44]]){b.zyl(2.6,1.8,h,0x5caf46,x,0,z,{n:5});for(let i=0;i<4;i++){const a=i*1.7+x;b.kugel(9,i%2?0x55a843:0x74c455,x+Math.cos(a)*7,h*(.22+i*.18),z+Math.sin(a)*6,{sx:1.35,sy:.24,sz:.42,ry:-a,rz:.55,n:6,v:.2})}}},
  b(b){for(const[x,z,h]of[[-13,-5,52],[2,-9,58],[13,3,48],[-3,10,44]]){b.kugel(5,0xffd23a,x+4,h*.62,z+4,{n:8,sy:1.9,rz:-.25,v:.15});b.kugel(4.6,0x9bd862,x+3,h*.62-7,z+4,{n:7,sy:1.1,v:.1});for(let i=0;i<4;i++)b.add(new T.ConeGeometry(1.5,12,4),0xf2dc94,x+Math.cos(i*1.57)*3,h+4,z+Math.sin(i*1.57)*3,{rz:-Math.cos(i*1.57)*.5,rx:Math.sin(i*1.57)*.5,v:0})}}},
 melone:{g(b){for(const[x,z,a]of[[-21,-9,1],[20,-11,2],[-3,-15,0],[22,12,3],[-19,14,2],[2,20,1]])blatt(b,x,5,z,9,a,{c:0x5aa845,sy:.35})},
  b(b){for(const[x,z,r]of[[-10,-1,13],[12,-5,11.5]]){b.kugel(r,0x2f8a45,x,r*.85,z,{n:11,v:.2});for(let i=0;i<5;i++)b.add(new T.TorusGeometry(r*.985,1.5,3,11),0x9ddc6a,x,r*.85,z,{ry:i*.628,v:0})}
   b.add(new T.CylinderGeometry(12,12,6,14,1,false,0,Math.PI),0x3f9c4f,5,3,17,{rx:Math.PI/2-.35,rz:0,ry:Math.PI/2*0,v:0});b.add(new T.CylinderGeometry(10,10,7,14,1,false,0,Math.PI),0xf54a50,5,3.6,17,{rx:Math.PI/2-.35,v:0})}},
 birne:{g(b){b.zyl(4.4,3.2,22,F.holzd,0,0,0,{n:8});krone(b,0x5fae48,0x7cc455)},
  b(b){for(const[x,y,z]of[[-16,34,13],[-5,45,10],[8,41,12],[18,34,11],[1,30,17],[-10,24,14],[12,25,14]]){b.kugel(4.8,0xffdf45,x,y,z,{n:8,sy:1.05,v:.2});b.kugel(3,0xffe978,x,y+5,z,{n:7,v:0});b.box(1.2,4,1.2,F.holzd,x,y+7,z,{r:0})}}},
 kirsche:{g(b){b.zyl(4.6,3.2,22,0x7a4234,0,0,0,{n:8});krone(b,0x2f7d43,0x43995a)},
  b(b){for(const[x,y,z]of[[-16,35,13],[-4,47,9],[8,43,11],[18,35,11],[2,32,17],[-9,25,15],[12,25,14],[-11,43,6]])for(const q of[-1,1]){b.kugel(3.8,0xd6163c,x+q*3.6,y-2,z,{n:7,v:.15});b.zyl(.7,.7,7,0x9ccf5c,x+q*1.8,y,z,{n:3,rz:q*.5})}}},
 riese:{g(b){for(const[x,z,a]of[[-25,-4,1],[25,-6,2],[-17,17,0],[21,16,3]])blatt(b,x,6,z,11,a,{c:0x5aa845,sy:.35});b.zyl(4.4,3,13,0x5f9a3e,0,32,0,{n:7,rz:.25})},
  b(b){for(let i=0;i<9;i++){const a=i*.698;b.kugel(14,i%2?0xffa21f:0xffb73a,Math.cos(a)*11,18,Math.sin(a)*11,{n:10,sy:1.18,sx:.95,v:.3})}b.zyl(9,9,3,F.gold,0,32,0,{n:12,v:0})}}});
// ---------- Was am Weinberg wächst ----------
const olK=(b,c1,c2)=>{b.zyl(5,3.4,20,0x8a7458,0,0,0,{n:7,rz:.12});b.kugel(15,c1,1,33,-3,{n:9,v:.38});b.kugel(11.5,c2,-12,29,4,{n:8,v:.3});b.kugel(12,c2,12,31,3,{n:8,v:.3})};
const spalier=b=>{for(const x of[-21,21])b.zyl(2,2,40,F.holzd,x,0,0,{n:5});for(const y of[20,33])b.box(46,1.6,1.6,F.holz,0,y,0,{r:0});b.zyl(2.8,2,22,0x7a5a3c,0,0,0,{n:5});for(const[x,y,z,r]of[[-16,32,-2,9],[-3,37,-1,10],[11,34,-2,10],[19,28,0,8],[-10,24,-3,8]])b.kugel(r,x%2?0x5fae48:0x7cc04a,x,y,z,{n:7,sy:.8,v:.35})};
const trauben=(b,c1,c2)=>{for(const[x,y]of[[-15,26],[-2,30],[12,27],[4,17],[-9,15]])for(const[u,v,w]of[[-3.4,0,0],[3.4,0,0],[0,.4,3],[-2,-5.4,1],[2,-5.4,1],[0,-10,1]])b.kugel(3.7,(u+v)%2?c1:c2,x+u,y+v,8+w,{n:6,v:.15})};
Object.assign(BL,{
 thymian:{g(b){for(const[x,z,r]of[[-13,-4,12],[12,-6,12],[0,9,13],[21,8,7],[-21,9,7]])b.kugel(r,0x7ba05c,x,2,z,{sy:.7,n:8,v:.4})},
  b(b){for(let i=0;i<17;i++){const a=i*2.4,q=3+i*1.4;b.kugel(3.7,i%3?0xd79be8:0xf3c9f7,Math.cos(a)*q,12-q*.18,Math.sin(a)*q*.8,{n:5,v:.1})}}},
 ringel:{g(b){for(const[x,z,h]of[[-13,-5,20],[11,-7,24],[2,9,18]]){stiel(b,x,z,h);blatt(b,x-5,h*.35,z+1,7,2.7);blatt(b,x+5,h*.45,z+1,6,.4)}},
  b(b){for(const[x,z,h]of[[-13,-5,21],[11,-7,25],[2,9,19]]){for(let k=0;k<2;k++)for(let i=0;i<9;i++){const a=i*.698+k*.35,q=k?5:8.5;b.kugel(4.2,k?0xffb52e:0xff8a1c,x+Math.cos(a)*q,h+k*2.4,z+Math.sin(a)*q,{sx:1.3,sy:.4,sz:.8,ry:-a,n:5,v:0})}b.kugel(3.6,0x9a4a1e,x,h+4,z,{n:7,sy:.6,v:0})}}},
 rose:{g(b){for(const[x,y,z,r]of[[-11,11,-4,14],[11,10,-5,14],[0,12,7,15],[20,6,9,8],[-20,6,10,8]])b.kugel(r,x>0?0x3f8a4a:0x357a40,x,y,z,{n:8,v:.4})},
  b(b){for(const[x,y,z,r]of[[-14,22,3,7.4],[2,27,2,8],[15,21,2,7.4],[-3,17,18,7],[11,14,14,6],[-17,13,14,5.6]]){b.kugel(r,0xf0507e,x,y,z,{n:9,sy:.85,v:.3});b.add(new T.TorusGeometry(r*.55,r*.26,4,9),0xff86a6,x,y+r*.62,z+r*.2,{rx:Math.PI/2-.3,v:0});b.kugel(r*.32,0xffb6c8,x,y+r*.8,z+r*.25,{n:5,v:0})}}},
 arti:{g(b){for(const[x,z,h]of[[-12,-4,24],[12,1,19]]){stiel(b,x,z,h,2.8);for(let i=0;i<6;i++){const a=i*1.047;b.kugel(10,i%2?0x86a894:0x9dbca6,x+Math.cos(a)*9,6,z+Math.sin(a)*8,{sx:1.3,sy:.24,sz:.5,ry:-a,rz:.6,n:6,v:.2})}}},
  b(b){for(const[x,z,h]of[[-12,-4,27],[12,1,22]]){b.kugel(9.4,0x7fa85c,x,h,z,{n:9,v:.3});for(let k=0;k<2;k++)for(let i=0;i<7;i++){const a=i*.898+k*.45;b.add(new T.ConeGeometry(3.6,9,4),k?0xa8c878:0x92b868,x+Math.cos(a)*(8-k*2),h+k*5,z+Math.sin(a)*(8-k*2),{rz:-Math.cos(a)*.5,rx:Math.sin(a)*.5,v:.2})}for(let i=0;i<8;i++){const a=i*.785;b.add(new T.ConeGeometry(1.9,11,4),i%2?0xa45cf0:0xc48cff,x+Math.cos(a)*3.4,h+13,z+Math.sin(a)*3.4,{rz:-Math.cos(a)*.4,rx:Math.sin(a)*.4,v:0})}}}},
 feige:{g(b){olK(b,0x3f7f45,0x559a4e)},b(b){for(const[x,y,z]of[[-16,32,13],[-4,42,9],[9,39,10],[19,32,10],[2,29,17],[-9,22,14],[12,22,14]]){b.kugel(5,0x7a3f9c,x,y,z,{n:8,v:.3});b.add(new T.ConeGeometry(2.4,5,5),0xa86cc4,x,y+5.4,z,{v:0})}}},
 olive:{g(b){olK(b,0x7f9a6c,0xa3b88a)},b(b){for(let i=0;i<15;i++){const a=i*2.4,q=5+i*.95;b.kugel(3.3,i%3?0x4f5d2a:0x2f3348,Math.cos(a)*q,40-q*.8+i%3*2,8+Math.abs(Math.sin(a))*8,{n:6,sy:1.35,v:.15})}}},
 zitrone:{g(b){olK(b,0x3f8f45,0x5cb04e)},b(b){for(const[x,y,z]of[[-16,33,13],[-4,43,9],[9,40,11],[19,33,10],[2,30,17],[-9,22,14],[12,22,14]]){b.kugel(5,0xfff04a,x,y,z,{n:8,sx:1.25,rz:.5,v:.12});b.kugel(1.8,0xffe01e,x+5.6,y+3,z,{n:5,v:0})}}},
 weiss:{g:spalier,b(b){trauben(b,0xd3ec6c,0xe9f79c)}},
 blau:{g:spalier,b(b){trauben(b,0x5b45c4,0x7d66e6)}},
 goldt:{g:spalier,b(b){trauben(b,0xffbb1e,0xffdc62);for(const[x,y]of[[-15,36],[12,38]])b.add(new T.SphereGeometry(3.6,4,2),0xfff6c0,x,y,10,{sy:1.5,v:0})}},
// ---------- Was auf der Bergalm wächst ----------
 zahn:{g(b){for(const[x,z,h]of[[-13,-5,18],[11,-7,22],[2,9,15],[21,8,24]]){stiel(b,x,z,h,1.6);for(let i=0;i<4;i++)blatt(b,x+Math.cos(i*1.6)*6,3,z+Math.sin(i*1.6)*5,6,-i*1.6)}},
  b(b){for(const[x,z,h]of[[-13,-5,19],[11,-7,23],[2,9,16]]){b.kugel(7.4,0xffc81e,x,h,z,{n:9,sy:.55,v:.1});for(let i=0;i<8;i++)b.kugel(2.8,0xffe25a,x+Math.cos(i*.785)*5,h+3,z+Math.sin(i*.785)*5,{n:5,v:0})}b.kugel(6.6,0xf4f8ff,21,27,8,{n:9,v:.1})}},
 enzian:{g(b){for(const[x,z]of[[-13,-5],[11,-8],[1,9]])for(let i=0;i<5;i++)blatt(b,x+Math.cos(i*1.257)*6,4,z+Math.sin(i*1.257)*5,7,-i*1.257)},
  b(b){for(const[x,z,k]of[[-13,-5,1],[11,-8,1.05],[1,9,.95]]){b.add(new T.CylinderGeometry(9*k,3.4,20,10),0x2f4fe0,x,14,z,{v:.3});b.add(new T.CylinderGeometry(6*k,5*k,1.6,10),0x17267e,x,24,z,{v:0});for(let i=0;i<5;i++){const a=i*1.257;b.add(new T.ConeGeometry(4.2,9,4),0x5c7cff,x+Math.cos(a)*10*k,24.6,z+Math.sin(a)*10*k,{rz:-Math.cos(a)*1.25,rx:Math.sin(a)*1.25,v:0})}}}},
 alpen:{g(b){for(const[x,y,z,r]of[[-12,8,-4,14],[11,8,-5,14],[0,9,8,15]])b.kugel(r,0x3f7f4a,x,y,z,{n:8,sy:.85,v:.4})},
  b(b){for(let i=0;i<13;i++){const a=i*2.4,q=5+i*1.55,x=Math.cos(a)*q,z=Math.sin(a)*q*.8+2,y=22-q*.42;b.kugel(5,i%3?0xe83e6e:0xff7a9c,x,y,z,{n:6,sy:.75,v:.2});b.kugel(1.8,0xffe0a0,x,y+3.6,z+1,{n:4,v:0})}}},
 distel:{g(b){for(const[x,z]of[[-13,-4],[13,3]])for(let i=0;i<9;i++){const a=i*.698;b.add(new T.ConeGeometry(3.4,17,3),i%2?0x7f9f86:0x93b498,x+Math.cos(a)*10,4,z+Math.sin(a)*9,{rz:-Math.cos(a)*1.25,rx:Math.sin(a)*1.25,v:.2})}},
  b(b){for(const[x,z]of[[-13,-4],[13,3]]){for(let i=0;i<14;i++){const a=i*.449;b.add(new T.ConeGeometry(2.6,13,3),i%2?0xf2f4fa:0xd4dcea,x+Math.cos(a)*8,11,z+Math.sin(a)*8,{rz:-Math.cos(a)*1.05,rx:Math.sin(a)*1.05,v:.15})}b.kugel(6.4,0xe8c98a,x,11,z,{n:9,sy:.6,v:.1});b.kugel(3,0xb98a5c,x,14,z,{n:6,sy:.5,v:0})}}},
 glocken:{g(b){for(const[x,z,h]of[[-13,-5,28],[11,-7,32],[1,9,25],[-2,-6,22]]){stiel(b,x,z,h,1.7);for(const q of[-1,1])b.box(3,20,2,0x5aa84f,x+q*5,0,z,{rz:-q*.3,r:.6})}},
  b(b){for(const[x,z,h]of[[-13,-5,28],[11,-7,32],[1,9,25],[-2,-6,22]]){b.kugel(3,0x8fd05a,x+4,h,z+2,{n:6,v:0});for(let i=0;i<3;i++){const a=i*2.09+.5;b.kugel(4.6,i?0xfafcff:0xe6eefc,x+5+Math.cos(a)*3,h-7,z+3+Math.sin(a)*3,{n:7,sy:1.75,rz:Math.cos(a)*.25,v:.1})}}}},
 preisel:{g(b){for(const[x,y,z,r]of[[-12,7,-4,13],[12,7,-5,13],[0,8,8,14],[21,5,9,8],[-21,5,10,8]])b.kugel(r,x>0?0x4f8f3f:0x3f7f3a,x,y,z,{n:8,sy:.85,v:.4})},
  b(b){for(let i=0;i<16;i++){const a=i*2.4,q=6+i*1.4;b.kugel(4.5,i%4?0xe0203a:0xff5a5a,Math.cos(a)*q,20-q*.42+i%2*2,Math.sin(a)*q*.8+4,{n:6,v:.2})}}},
 edel:{g(b){for(const[x,z,h]of[[-12,-5,20],[13,-2,24],[0,11,15]]){b.zyl(2,1.7,h,0x9fbf98,x,0,z,{n:5});blatt(b,x-5,h*.35,z,7,2.7,{c:0x9fbf98});blatt(b,x+5,h*.5,z,6,.4,{c:0x9fbf98})}},
  b(b){for(const[x,z,h]of[[-12,-5,22],[13,-2,26],[0,11,17]]){for(let i=0;i<8;i++){const a=i*.785,q=i%2?9:7;b.kugel(5.6,i%2?0xffffff:0xe4ecf2,x+Math.cos(a)*q,h,z+Math.sin(a)*q,{sx:1.45,sy:.36,sz:.62,ry:-a,rz:.15,n:6,v:0})}for(let i=0;i<5;i++)b.kugel(2.7,i?0xffd84a:0xf0b92e,x+(i?Math.cos(i*1.57)*3.4:0),h+2.6,z+(i?Math.sin(i*1.57)*3.4:0),{n:5,v:0})}}},
 laerche:{g(b){b.zyl(4.4,3.2,18,0x9a6a44,0,0,0,{n:7})},b(b){for(const[r,h,y,c]of[[21,24,11,0xe9a92c],[17,22,25,0xf4bf3e],[12,20,39,0xffd45c]])b.add(new T.ConeGeometry(r,h,9),c,0,y+h/2,0,{v:.35})}},
 zirbe:{g(b){b.zyl(6,4,20,0x7a5238,0,0,0,{n:7});for(const[x,y,z,r]of[[0,22,0,18],[-9,33,3,13],[10,35,1,13],[0,46,0,12]])b.kugel(r,y>30?0x3f8f7c:0x2f7a6c,x,y,z,{n:9,sy:.8,v:.4})},b(b){for(const[x,y,z]of[[-14,26,13],[3,24,18],[15,28,11],[-9,39,13],[9,42,11],[0,54,7]]){b.kugel(4.4,0x8a4fae,x,y,z,{n:7,sy:1.4,v:.35});b.kugel(3,0xeaf6ff,x,y+5,z,{n:5,sy:.5,v:0})}}},
 kristall:{g(b){for(const[x,z]of[[-11,-4],[13,4]]){stiel(b,x,z,22,2.4);for(let i=0;i<4;i++)blatt(b,x+Math.cos(i*1.57)*7,5,z+Math.sin(i*1.57)*6,8,-i*1.57,{c:0x5fb8b0})}},
  b(b){for(const[x,z,h,k]of[[-11,-4,26,1.1],[13,4,20,.9]]){for(let j=0;j<2;j++)for(let i=0;i<6;i++){const a=i*1.047+j*.52,q=(j?5:10)*k;b.add(new T.SphereGeometry(5*k,4,2),j?0xd8f8ff:i%2?0x6cc8ff:0x9ae4ff,x+Math.cos(a)*q,h+(j?8:2)*k,z+Math.sin(a)*q,{sy:2,rz:-Math.cos(a)*(j?.35:.9),rx:Math.sin(a)*(j?.35:.9),v:.15})}b.add(new T.SphereGeometry(5*k,4,2),0xffffff,x,h+14*k,z,{sy:1.8,v:0})}}}});
// ---------- Bienen: dick, gestreift, große Augen. Vorn ist +x ----------
function biene(b,art){const G=art==='wespe',K=G?0xff8a1e:F.biene,D=0x3a2620;b.kugel(10,K,0,0,0,{sx:1.3,sy:1,sz:1.02,n:11,v:.12});for(const x of[-7.4,.2])b.add(new T.TorusGeometry(x<-5?7.9:9.9,2.5,5,12),D,x,0,0,{ry:Math.PI/2,v:0});
 b.kugel(7.6,G?K:0xffd95e,11,1.2,0,{n:9,v:.05});for(const q of[-1,1]){b.kugel(3,G?0xffffff:D,15.4,3.4,q*4.2,{n:7,v:0});if(G){b.kugel(1.5,D,17.6,3,q*4,{n:7,v:0});b.box(6,1.8,2,D,16,6.4,q*4.2,{r:.5,rz:.1,rx:q*.55})}else b.kugel(1.05,0xffffff,17.2,4.8,q*4,{n:4,v:0});b.zyl(.9,.7,8,D,13,7,q*3,{n:3,rz:-.5,rx:q*.3});b.kugel(1.8,D,15.4,15,q*4.4,{n:4,v:0})}
 b.add(new T.ConeGeometry(2.4,6,6),D,-15.5,0,0,{rz:Math.PI/2,v:0})}
function fluegel(b,q){b.kugel(8,0xffffff,-2,0,q*9,{sx:.72,sy:.14,sz:1.25,n:10,v:0,ry:q*.35});b.kugel(5.4,0xe6f4ff,-8,-.6,q*7,{sx:.7,sy:.14,sz:1.15,n:8,v:0,ry:q*.8})}
// ---------- Hof ----------
const deckel=(b,w,d,y,c)=>{b.box(w+9,6,d+9,c,0,y,0,{r:2.4});b.box(w-6,3,d-6,c,0,y+5,0,{r:1.4})};
const HOF={
 stock(b,l){const c=[F.reet,F.weiss,0x8fd0e8,F.gold];for(const x of[-15,15])b.box(6,10,34,F.holzd,x,0,0,{r:1.4});if(l===0){b.box(44,5,38,F.holz,0,9,0,{r:1.4});return}
  if(l===1){for(let i=0;i<5;i++)b.add(new T.TorusGeometry([20,22,20,15,8][i],6,8,20),i%2?F.reet:F.holzh,0,17+i*8.4,0,{rx:Math.PI/2,v:.15});b.kugel(17,F.reet,0,36,0,{n:14,sy:1.05});b.box(48,5,42,F.holz,0,9,0,{r:1.4});b.kugel(6.4,0x3a2320,0,20,24,{sz:.5,n:10,v:0});return}
  const n=l;b.box(52,5,48,F.holz,0,9,0,{r:1.4});for(let i=0;i<n;i++){b.box(44,20,38,c[(i+l)%4],0,14+i*20.6,0,{r:2.4});for(const q of[-1,1])b.box(12,3,3,F.holzd,0,24+i*20.6,q*19.6,{r:.8})}deckel(b,44,38,14+n*20.6,l>3?F.gold:F.rot);b.box(24,5,4,0x3a2320,0,15,19,{r:1});b.box(30,2.4,12,F.holzh,0,12,25,{r:.8})}};
// Stöcke im Wald: ausgehöhlte Baumstämme mit einem Dach, das mit jeder Stufe prächtiger wird
HOF.klotz=(b,l)=>{const h=[30,42,50,58,66][l-1],r=17+l,loch=y=>{b.kugel(6.4,0x3a2320,0,y,r-1,{sz:.4,n:10,v:0});b.box(20,2.6,9,F.holzh,0,y-9,r+2,{r:.8})};b.zyl(r+2,r-1,h,0x9a6a3e,0,0,0,{n:11,v:.25});for(let i=0;i<9;i++){const a=i*.698+.3;b.box(2.6,h-6,2.6,F.holzd,Math.cos(a)*r,2,Math.sin(a)*r,{r:.8,ry:-a})}for(let i=0;i<4;i++)b.kugel(7,0x7fb83e,Math.cos(i*1.7+.4)*(r+2),2,Math.sin(i*1.7+.4)*(r+2),{sy:.6,n:7,v:.4});loch(l>3?h*.32+4:h*.55);if(l>3)loch(h*.74);
 if(l===1){b.zyl(r+1,r+1,3,F.holzh,0,h,0,{n:14,v:0});b.zyl(r*.55,r*.55,3.6,0xc58a50,0,h,0,{n:12,v:0});b.kugel(6,0x7fb83e,-8,h+3,5,{sy:.6,n:7});return}
 const c=[0,0x7fb83e,0xe8332f,0xe8332f,F.gold][l-1];b.add(new T.SphereGeometry(r+11,16,7,0,7,0,1.6),c,0,h-3,0,{sy:l===2?.55:.8,v:.2});if(l>2)for(let i=0;i<8;i++){const a=i*2.4,q=i?.55+i%3*.14:0,y=Math.sqrt(1-q*q);b.kugel(3.6,0xffffff,Math.cos(a)*q*(r+11),h-3+y*(r+11)*.8,Math.sin(a)*q*(r+11),{n:7,sy:.7,v:0})}};
// Stöcke auf dem Bauernhof: erst ein Strohballen, dann ein Häuschen, zuletzt eine kleine Windmühle
const ballenB=(b,x,y,z,r,l,ry)=>{b.add(new T.CylinderGeometry(r,r,l,16),0xf0c758,x,y+r,z,{rz:Math.PI/2,ry:ry||0,v:.18});const c=Math.cos(ry||0),s=-Math.sin(ry||0);for(const q of[-1,1]){b.add(new T.CylinderGeometry(r*.84,r*.84,1.4,16),0xffe08a,x+q*l/2*c,y+r,z+q*l/2*s,{rz:Math.PI/2,ry:ry||0,v:0});b.add(new T.CylinderGeometry(r*.42,r*.42,2.2,12),0xe0b040,x+q*l/2*c,y+r,z+q*l/2*s,{rz:Math.PI/2,ry:ry||0,v:0});b.add(new T.CylinderGeometry(r*1.03,r*1.03,2.4,16),F.rot,x+q*l*.24*c,y+r,z+q*l*.24*s,{rz:Math.PI/2,ry:ry||0,v:0})}};
HOF.kate=(b,l)=>{const loch=(y,z)=>{b.kugel(6,0x3a2320,0,y,z,{sz:.4,n:10,v:0});b.box(20,2.6,9,F.holzh,0,y-9,z+3,{r:.8})};
 if(l===1){ballenB(b,0,0,0,18,40);loch(17,18);return}
 if(l===2){b.box(44,30,34,0xf0c758,0,0,0,{r:5});for(const q of[-1,1])b.box(3,31,35,F.rot,q*13,0,0,{r:1,v:0});dach(b,42,34,20,F.dach,0,30,0,{n:3,ue:6,giebel:0xf0c758});loch(18,17);return}
 if(l<5){const h=l===3?36:50,w=l===3?44:50;b.box(w+6,5,42,F.steind,0,0,0,{r:2});b.box(w,h,36,F.rot,0,4,0,{r:2});for(const q of[-1,1])b.box(4,h,3,F.weiss,q*(w/2-2),4,18,{r:.8});b.box(w,4,3,F.weiss,0,h,18,{r:.8});dach(b,w,36,22,l===3?0x8d8f9e:F.gold,0,h+3,0,{n:3,ue:6,giebel:F.rot});loch(20,18.5);if(l===4)loch(38,18.5);return}
 b.zyl(27,24,8,F.steind,0,0,0,{n:12});b.zyl(23,16,58,F.weiss,0,6,0,{n:12});b.zyl(24,24,3,F.holzh,0,26,0,{n:12});b.add(new T.ConeGeometry(22,24,12),F.gold,0,75,0,{v:.2});loch(17,21);for(let i=0;i<4;i++){const a=i*Math.PI/2+.5;b.box(34,3,2.4,F.holzd,Math.cos(a)*18,62.5+Math.sin(a)*18-1.5+1.5,24,{r:.6,rz:a});b.box(27,10,1.6,i%2?F.rot:F.weiss,Math.cos(a)*22-Math.sin(a)*5,58+Math.sin(a)*22+Math.cos(a)*5,23,{r:.6,rz:a,v:0})}b.kugel(4.4,F.gold,0,63,26,{n:8})};
// Stöcke am Weinberg: vom Tonkrug über das Fass bis zum Türmchen
HOF.fass=(b,l)=>{const loch=(y,z)=>{b.kugel(6,0x3a2320,0,y,z,{sz:.4,n:10,v:0});b.box(20,2.6,9,F.holzh,0,y-9,z+3,{r:.8})},R=(x,y,z,r,h)=>{b.zyl(r*.86,r,h/2,F.holz,x,y,z,{n:13,v:.1});b.zyl(r,r*.86,h/2,F.holz,x,y+h/2,z,{n:13,v:0});for(const v of[.16,.8])b.zyl(r*.98,r*.98,3.4,F.dunkel,x,y+h*v,z,{n:13,v:0})};
 if(l===1){b.zyl(12,20,16,0xd07a4a,0,0,0,{n:14});b.zyl(20,11,16,0xd98a58,0,16,0,{n:14,v:0});b.zyl(14,14,5,0xc26a3c,0,31,0,{n:14});for(const q of[-1,1])b.add(new T.TorusGeometry(6,2,6,10),0xc26a3c,q*18,25,0,{});loch(18,18);return}
 const h=[0,0,42,46,50,0][l]||44,r=20;if(l<5){R(0,0,0,r,h);loch(h*.5,r-1);if(l===2){b.zyl(18,18,2,F.holzh,0,h-1,0,{n:13,v:0});return}
  if(l===4){for(const q of[-1,1])R(q*27,0,-6,11,24);}b.add(new T.ConeGeometry(28,20,12),l===4?F.gold:F.ziegel,0,h+10,0,{v:.2});b.kugel(4,l===4?F.rot:F.gold,0,h+21,0,{n:7});return}
 b.zyl(27,25,7,F.steind,0,0,0,{n:12});b.zyl(21,19,62,F.putz,0,6,0,{n:12});b.zyl(22.5,22.5,4,F.ziegel,0,36,0,{n:12,v:0});b.add(new T.ConeGeometry(26,28,12),F.gold,0,82,0,{v:.2});loch(20,20);loch(52,18);for(let i=0;i<9;i++)b.kugel(6,i%3?0x5fae48:0x7a4fc0,Math.cos(i*.5+.6)*21,8+i*5,Math.sin(i*.5+.6)*21,{n:6,v:.2});b.kugel(4,F.rot,0,97,0,{n:7})};
// Stöcke auf der Alm: Milchkanne, Bottich, Hütten, zuletzt ein Türmchen mit goldener Glocke
HOF.alm=(b,l)=>{const loch=(y,z)=>{b.kugel(6,0x3a2320,0,y,z,{sz:.4,n:10,v:0});b.box(20,2.6,9,F.holzh,0,y-9,z+3,{r:.8})};
 if(l===1){b.zyl(17,17,26,0xc3cfdc,0,0,0,{n:14});b.zyl(17,10,9,0xd5dfe9,0,26,0,{n:14,v:0});b.zyl(11.5,11.5,5,0xaebccb,0,35,0,{n:12});b.zyl(17.8,17.8,3,F.rot,0,20,0,{n:14,v:0});loch(12,16);return}
 if(l===2){b.zyl(21,18,28,F.holzh,0,0,0,{n:13});for(const y of[4,20])b.zyl(21.4-y*.1,21.4-y*.1,3,F.holzd,0,y,0,{n:13,v:0});b.add(new T.ConeGeometry(27,18,10),F.holzd,0,37,0,{v:.2});loch(15,19);return}
 const w=l===3?42:50,h=l===3?28:42;b.box(w+6,9,42,F.stein,0,0,0,{r:3});for(let i=0;i<Math.round(h/8);i++)b.box(w,8.4,36,i%2?F.holz:F.holzh,0,8+i*8,0,{r:2.6});dach(b,w,36,18,l===5?F.gold:l===4?F.rot:F.holzd,0,h+8,0,{n:3,ue:9,giebel:F.holzh});loch(21,19);if(l>3){loch(39,19);for(const q of[-1,1]){b.box(9,9,3,F.weiss,q*17,34,18,{r:.6});b.kugel(3,F.rot,q*17,32,21,{n:6,v:0})}}
 if(l===5){b.box(15,14,15,F.weiss,0,h+22,0,{r:1.6});b.add(new T.ConeGeometry(14,16,4),F.rot,0,h+44,0,{ry:Math.PI/4,v:.2});b.kugel(4.6,F.gold,0,h+29,8,{n:9,v:0})}};
// Imkerin: Strohhut mit Schleier
function imkerin(b,hemd,o){o=o||{};for(const q of[-1,1]){b.zyl(3.3,3.3,9,F.dunkel,q*4,0,0,{n:8});b.kugel(3.6,hemd,q*8.8,18,1.5,{n:9,sy:1.6});b.kugel(2.7,F.weiss,q*9.6,12.5,2.8,{n:8})}person(b,0,7,0,1.08,hemd,null,o);if(o.zopf)for(const q of[-1,1])b.kugel(4,o.zopf,q*8,25,-1,{n:8,sy:1.5});b.zyl(15.5,15.5,2.4,F.reet,0,36.4,-1,{n:20,v:0});b.zyl(9.4,7.6,8,F.reet,0,38,-1,{n:16});b.zyl(9.7,9.5,2.6,F.gold,0,38.6,-1,{n:16,v:0})}
const mk0=f=>()=>{const b=new Bau();f(b);return b.fertig()};
const schaf=()=>{const b=new Bau();for(const[x,z]of[[-9,-6],[-9,6],[8,-6],[8,6]])b.zyl(2.4,2.4,11,F.dunkel,x,0,z,{n:7});b.kugel(13,F.weiss,0,19,0,{sx:1.35,n:12,v:.25});for(const[x,y,z]of[[-12,24,5],[-3,29,3],[8,26,6],[-6,23,9],[6,20,10],[-14,18,-4]])b.kugel(7,0xfffdf6,x,y,z,{n:8,v:.2});b.kugel(6.6,F.dunkel,18,23,2,{sx:1.1,n:10});b.kugel(5,F.weiss,16,29,1,{n:8});for(const q of[-1,1])b.kugel(1.6,0xffffff,23,25,2+q*3.4,{n:6,v:0});return b.fertig()};
const kuh=()=>{const b=new Bau(),D=0x8a5034;for(const[x,z]of[[-13,-7],[-13,7],[12,-7],[12,7]])b.zyl(3.2,3.2,14,F.weiss,x,0,z,{n:7});b.kugel(14,F.weiss,0,23,0,{sx:1.55,n:13,v:.25});for(const[x,y,z,r]of[[-10,31,4,8],[7,30,-5,9],[4,24,11,7],[-14,22,9,6]])b.kugel(r,D,x,y,z,{n:9,sy:.8,v:.1});b.kugel(5,F.rosa,-6,12,0,{n:8});b.kugel(9,F.weiss,24,31,1,{n:11,sx:1.05});b.kugel(6,F.rosa,31,28,1,{n:9,sy:.8,v:0});for(const q of[-1,1]){b.kugel(3.6,D,20,36,1+q*9,{n:7,sy:.6});b.add(new T.ConeGeometry(2,7,6),0xffe9c4,22,41,1+q*5,{v:0});b.kugel(1.7,F.dunkel,29,34,1+q*4.6,{n:6,v:0})}b.zyl(1.2,1.2,17,F.weiss,-23,13,0,{n:5,rz:-.25});b.kugel(3,D,-25,13,0,{n:6});return b.fertig()};
const huhn=c=>{const b=new Bau();for(const q of[-1,1])b.zyl(1.1,1.1,7,F.gold,0,0,q*3,{n:4});b.kugel(9,c,0,13,0,{sx:1.2,n:11,v:.2});b.kugel(6,c,-9,18,0,{n:8,sx:1.1});b.kugel(6,c,8,22,0,{n:9,v:0});for(const q of[-1,1]){b.kugel(5,0xf4dcc0,-1,14,q*7.6,{sx:1.3,sz:.4,n:7});b.kugel(1.1,F.dunkel,12.4,23.4,q*2.8,{n:5,v:0})}for(const[x,y]of[[5,28],[8.4,29],[11.4,27.6]])b.kugel(2.4,F.rot,x,y,0,{n:6,v:0});b.add(new T.ConeGeometry(2.2,5.4,5),F.gold,15.6,21.6,0,{rz:-Math.PI/2,v:0});b.kugel(2,F.rot,13.6,18,0,{n:6,v:0});return b.fertig()};
const eiB=b=>{b.kugel(9,0xf0c758,0,2,0,{sx:1.5,sy:.42,sz:1.3,n:11,v:.2});b.kugel(7.4,0xfff1da,0,10,0,{sy:1.25,n:12,v:.15});for(const[x,y,z]of[[-3,12,6],[3,9,6.6],[1,15,5]])b.kugel(1,0xe0b48a,x,y,z,{n:5,v:0})};
const traktor=b=>{for(const q of[-1,1]){b.add(new T.CylinderGeometry(15,15,8,16),F.dunkel,-14,15,q*17,{rx:Math.PI/2});b.add(new T.CylinderGeometry(8,8,9,14),F.gold,-14,15,q*17,{rx:Math.PI/2,v:0});b.add(new T.CylinderGeometry(9,9,7,14),F.dunkel,22,9,q*14,{rx:Math.PI/2});b.add(new T.CylinderGeometry(4.6,4.6,8,12),F.gold,22,9,q*14,{rx:Math.PI/2,v:0})}b.box(42,17,20,F.gruen,14,13,0,{r:4});b.box(26,15,26,F.gruen,-15,13,0,{r:4});for(const x of[-25,-4])for(const q of[-1,1])b.box(2.6,24,2.6,F.weiss,x,27,q*10,{r:.6});b.box(30,4,28,F.weiss,-14,50,0,{r:1.6});b.zyl(2,2,16,F.dunkel,24,29,0,{n:7});b.kugel(3,F.glas,35,24,-6,{n:7,v:0});b.kugel(3,F.glas,35,24,6,{n:7,v:0});b.box(11,8,16,F.holzd,-15,28,0,{r:2})};
// Weinberg: ein Bottich, der sich mit Trauben füllt. Alm: Schafe, denen die Wolle nachwächst
const bottich=mk0(b=>{b.zyl(20,24,20,F.holz,0,0,0,{n:15});for(const y of[3,14])b.zyl(21+y*.2,21+y*.2,3,F.dunkel,0,y,0,{n:15,v:0});b.zyl(21,21,1.6,0x5a3a28,0,19,0,{n:15,v:0})}),lese=b=>{for(let i=0;i<19;i++){const a=i*2.4,q=i*1.05;b.kugel(5.4,i%4?0x6a4fc8:0x9a7cf0,Math.cos(a)*q,24+(19-i)*.55,Math.sin(a)*q,{n:7,v:.15})}blatt(b,-10,33,6,7,2.6);blatt(b,8,34,4,7,.5)};
const schafK=mk0(b=>{for(const[x,z]of[[-9,-5],[-9,5],[8,-5],[8,5]])b.zyl(2.4,2.4,12,F.dunkel,x,0,z,{n:7});b.kugel(9.5,0xffe3d2,0,18,0,{sx:1.6,n:11,v:.2});b.kugel(6.6,F.dunkel,18,23,2,{sx:1.1,n:10});for(const q of[-1,1]){b.kugel(1.6,0xffffff,23,25,2+q*3.4,{n:6,v:0});b.kugel(2.6,F.dunkel,16,27,2+q*6,{n:6,sy:.6})}}),wolle=b=>{b.kugel(14,F.weiss,-1,20,0,{sx:1.35,n:11,v:.25});for(const[x,y,z]of[[-14,24,6],[-4,31,3],[8,27,7],[-7,22,11],[6,19,12],[-16,18,-4],[4,30,-6],[13,31,1]])b.kugel(7.6,0xfffdf6,x,y,z,{n:8,v:.2})};
const zaun=(b,x,z,l,ry)=>{const u=new Bau(),n=Math.max(2,Math.round(l/34));for(let i=0;i<=n;i++){const X=-l/2+i*l/n;u.box(6,24,6,F.weiss,X,0,0,{r:1.6});}for(const y of[8,16])u.box(l,4,3.4,F.weiss,0,y,0,{r:1});const m=new T.Matrix4().makeRotationY(ry||0);for(const g of u.l){g.applyMatrix4(m);g.translate(x,0,z);b.l.push(g)}};
// Wildnis auf einem zugewachsenen Feld
function wild(b,i){let q=i*97+13;const R=()=>(q=q*16807%2147483647)/2147483647;const klein=(x,z,r,c)=>{b.kugel(r,c||F.laub,x,r*.6,z,{n:7,v:.35})};
 b.zyl(4,3,18,F.holzd,-20,0,-20,{n:6});b.kugel(20,F.laubd,-20,32,-20,{n:8,v:.4});b.kugel(14,F.laub,-10,42,-15,{n:7,v:.3});klein(26,-24,19,F.laubd);klein(38,-8,14);klein(-42,10,16);klein(-26,26,17,F.laubd);klein(6,14,18);klein(30,24,15,F.laubd);klein(4,38,11);for(let k=0;k<4;k++)b.kugel(3.4,[F.rosa,F.weiss,F.lila][i%3],-30+R()*66,19+R()*6,14+R()*18,{n:5});b.add(new T.IcosahedronGeometry(10,1),F.stein,48,3,16,{sy:.7})}
// Im Wald stehen dort junge Tannen, Farn und Totholz
function wildW(b,i){tanneB(b,-22,-20,.95,0x2f8a58,0x3a9c63);tanneB(b,24,-16,.75+i*.1,0x357f4e,0x43985e);tanneB(b,i?30:-34,18,.55,0x3f9a62,0x50ab70);for(const[x,z]of[[-6,16],[8,32]])for(let k=0;k<7;k++){const a=k*.9;b.kugel(7,k%2?0x4fa84a:0x63bd55,x+Math.cos(a)*9,7,z+Math.sin(a)*8,{sx:1.5,sy:.35,sz:.7,ry:-a,rz:.4,n:5})}b.add(new T.IcosahedronGeometry(9,1),F.steind,44,3,20,{sy:.7});if(i===1)b.add(new T.CylinderGeometry(6,7,42,8),F.holz,-28,6,32,{rz:Math.PI/2,ry:.3})}
// Auf dem Bauernhof: hohes trockenes Gras, alte Hecken und ein vergessener Ballen
function wildH(b,i){let q=i*61+17;const R=()=>(q=q*16807%2147483647)/2147483647;for(const[x,z,r]of[[-26,-20,18],[-4,-24,15],[28,-14,17]]){b.kugel(r,F.laubd,x,r*.75,z,{n:8,v:.4});b.kugel(r*.7,F.laub,x+7,r*1.25,z+4,{n:7,v:.3})}for(const[x,z]of[[-34,12],[-8,8],[16,18],[38,10],[-20,32],[6,36]])for(let k=0;k<6;k++){const a=k*1.05+x;b.add(new T.ConeGeometry(2.8,20+R()*10,3),k%2?0xe2c968:0xb9c95c,x+Math.cos(a)*6,11,z+Math.sin(a)*5,{rz:-Math.cos(a)*.35,rx:Math.sin(a)*.3})}if(i===1)ballenB(b,28,0,30,11,20,.4);else b.add(new T.IcosahedronGeometry(9,1),F.stein,40,3,26,{sy:.7})}
// Die Äcker ringsum stehen voll, darum dort ganz schlichte Pflanzen
const SAAT={weizen(b){for(let i=0;i<7;i++){const a=i*2.4,q=5+i*2.8;b.add(new T.ConeGeometry(4.4,34+i%3*5,4),i%3?0xe9b93c:0xffd66a,Math.cos(a)*q,17,Math.sin(a)*q*.8,{rz:-Math.cos(a)*.15,v:.4})}},
 rebe(b){b.box(3,24,3,F.holzd,0,0,0,{r:0});b.kugel(15,0x5fae48,0,25,0,{n:7,sx:1.35,sy:.75,v:.4});for(const[x,z]of[[-10,10],[4,12],[13,8]])b.kugel(5,0x7a4fc0,x,18,z,{n:5,sy:1.3,v:.2})},
 kohl(b){for(const[x,z]of[[-13,-2],[13,3]]){b.kugel(13,0x86b0a0,x,3,z,{n:7,sy:.45,v:.3});b.kugel(9,0x9a4cc0,x,9,z,{n:7,sy:.9,v:.4})}},
 salat(b){for(const[x,z]of[[-13,-2],[13,3]]){b.kugel(13,0x6cc24a,x,3,z,{n:7,sy:.5,v:.3});b.kugel(8,0xb6ec7c,x,8,z,{n:7,sy:.8,v:.3})}}};
// Am Weinberg: trockene Büsche, Steine und Zypressen. Auf der Alm: Findlinge, Latschen und Schneereste
const zypB=(b,x,z,k)=>{b.zyl(3*k,3*k,10*k,F.holzd,x,0,z,{n:6});b.kugel(11*k,0x2f6f48,x,36*k,z,{n:9,sy:2.7,v:.4})};
function wildV(b,i){zypB(b,-26,-20,.8+i*.08);for(const[x,z,r]of[[4,-22,15],[30,-10,16],[-8,14,12]]){b.kugel(r,0x8a9a50,x,r*.6,z,{n:8,v:.4});b.kugel(r*.6,0xa6b464,x+6,r,z+4,{n:7,v:.3})}for(const[x,z,r]of[[24,26,12],[38,20,8],[12,34,7],[-34,22,9]])b.add(new T.IcosahedronGeometry(r,1),0xe2cfa8,x,r*.35,z,{sy:.7,ry:x,v:.3});for(let k=0;k<3;k++)b.kugel(3.4,[0xd79be8,0xffb52e,0xf0507e][i],-14+k*9,14,20+k%2*6,{n:5})}
function wildA(b,i){for(const[x,z,r]of[[-22,-14,24],[10,-22,18],[i?30:-36,16,13],[2,24,9]]){b.add(new T.IcosahedronGeometry(r,1),x<0?0xb4bccb:0xc8ced9,x,r*.4,z,{sx:1.15,sy:.85,ry:x+i,v:.35});if(r>14)b.kugel(r*.72,0xffffff,x,r*.98,z,{sy:.32,n:9,v:.05})}for(const[x,z]of[[34,-8],[-6,8],[22,28]]){b.kugel(12,0x3f8060,x,6,z,{n:8,sy:.7,v:.4});b.kugel(8,0x559a72,x+6,10,z+3,{n:7,sy:.7,v:.3})}}
const plusB=b=>{b.box(13,42,11,F.gold,0,-21,0,{r:4,v:.1});b.box(42,13,11.6,F.gold,0,-6.5,0,{r:4,v:.1})};
const pfeilB=b=>{b.add(new T.ConeGeometry(15,19,4),F.gold,0,0,0,{rx:Math.PI,ry:Math.PI/4,v:.1});b.box(9,17,9,F.gold,0,7,0,{r:2,v:.1})};
// Tor zum Wald: auf ist es offen
function tor(b,auf){for(const q of[-1,1]){b.zyl(9,8,74,F.holzd,q*52,0,0,{n:9});b.kugel(9,F.holzh,q*52,76,0,{n:9,sy:.5})}b.box(132,13,13,F.holz,0,66,0,{r:3});b.box(74,24,6,F.holzh,0,80,2,{r:3});b.kugel(7,F.laub,-20,94,6,{n:8});b.kugel(8.6,F.laubd,-10,95,6,{n:8});b.box(3,10,3,F.holzd,-14,82,6);b.kugel(7,F.laub,14,94,6,{n:8});b.box(3,10,3,F.holzd,14,82,6);
 for(const q of[-1,1]){const u=new Bau();for(let i=0;i<4;i++)u.box(9,42-i*3,5,F.holzh,-q*(7+i*11.5),4,0,{r:1.4});for(const y of[12,32])u.box(44,5,4,F.holz,-q*24,y,3,{r:1});const m=new T.Matrix4().makeRotationY(auf?q*1.35:0);for(const g of u.l){g.applyMatrix4(m);g.translate(q*47,0,0);b.l.push(g)}}}
function forsthaus(b){const w=98,h=44,d=64,z=d/2;steinsockel(b,w,d,8);for(let i=0;i<5;i++)b.box(w,9.4,d,i%2?F.holz:F.holzh,0,5+i*9,0,{r:3});dach(b,w,d,44,F.gruen,0,h+5,0,{n:5,giebel:F.holzh});kamin(b,-28,h+22,-6,32);fenster(b,-24,17,z,17,17,{laden:F.rot});tuer(b,20,z,19,34,F.rot);for(let i=0;i<6;i++)stamm(b,w*.5+20,6+(i>2?(i>4?20:10):0),[-14,0,14,-7,7,0][i],34,6)}
// Scheune für den Bauernhof, Almhütte, Weinstock, Berg
function scheune(b){const w=104,h=48,d=76,z=d/2;steinsockel(b,w,d,6);b.box(w,h,d,F.rot,0,4,0);for(const x of[-50,-26,26,50])b.box(5,h,4,F.weiss,x,4,z,{r:1});b.box(w,5,4,F.weiss,0,h-2,z,{r:1});dach(b,w,d,46,0x8d8f9e,0,h+3,0,{n:5,giebel:F.rot});b.box(42,40,5,F.weiss,0,4,z,{r:1});b.box(36,36,6,F.rotd,0,4,z,{r:1});for(const q of[-1,1])b.box(4,47,7,F.weiss,0,1,z,{r:1,rz:q*.77});b.zyl(17,17,78,0xd8dbe6,76,0,-6,{n:16});b.add(new T.SphereGeometry(18,14,6,0,7,0,1.57),0x8d8f9e,76,78,-6);b.zyl(13,13,20,F.gold,-70,13,22,{n:14,rx:Math.PI/2})}
function huette(b){const w=84,d=60;steinsockel(b,w,d,16);b.box(w-4,30,d-4,F.holz,0,12,0,{r:2});dach(b,w,d,34,F.holzd,0,42,0,{n:4,ue:14,giebel:F.holzh});kamin(b,-22,56,-6,28,F.stein);fenster(b,-22,20,d/2-2,15,14,{laden:F.rot,blumen:1});tuer(b,18,d/2-2,17,28,F.gruen)}
function rebe(b){b.zyl(2.4,2,34,F.holzd,0,0,0,{n:6});for(const[x,y,z,r]of[[0,34,0,11],[-9,27,2,9],[9,28,1,9]])b.kugel(r,x?0x5fae48:0x7cc04a,x,y,z,{n:8,v:.35});for(const[x,z]of[[-8,9],[7,10]])for(let i=0;i<5;i++)b.kugel(3.4,i%2?0x7a4fc0:0x9a6fe0,x+[-3,3,0,-1,1][i],[24,24,20,17,26][i],z,{n:6,v:.1})}
function berg(b,k){b.add(new T.ConeGeometry(100*k,150*k,7),0x9aa3b8,0,75*k,0,{ry:.4,v:.35});b.add(new T.ConeGeometry(43*k,64*k,7),0xffffff,0,119.5*k,0,{ry:.4,v:.05});b.add(new T.ConeGeometry(62*k,84*k,6),0x8892aa,68*k,42*k,20*k,{ry:1,v:.35});b.add(new T.ConeGeometry(25*k,34*k,6),0xffffff,68*k,68*k,20*k,{ry:1,v:.05})}
// Weingut mit rundem Turm
function weingut(b){const w=104,h=50,d=64,z=d/2;steinsockel(b,w,d,7);b.box(w,h,d,F.putz,0,4,0,{r:3});dach(b,w,d,34,F.ziegel,0,h+3,0,{n:5,giebel:F.putz});for(const x of[-32,-8])fenster(b,x,20,z,14,18,{laden:F.gruen,blumen:1});tuer(b,20,z,20,34,F.gruen);kamin(b,-30,h+16,-6,28);b.zyl(24,22,84,F.putz,58,0,4,{n:14});b.zyl(24,24,5,F.steind,58,46,4,{n:14,v:0});b.add(new T.ConeGeometry(29,32,14),F.ziegel,58,100,4,{v:.2});fenster(b,58,58,27,11,14,{});for(const x of[-62,-76]){b.add(new T.CylinderGeometry(11,11,24,13),F.holz,x,11,20,{rx:Math.PI/2});b.add(new T.CylinderGeometry(9,9,2,13),F.holzh,x,11,32.4,{rx:Math.PI/2,v:0})}for(let i=0;i<6;i++)b.kugel(7,i%3?F.laub:0x7a4fc0,-52+i%2*3,10+i*8,z+1,{n:6,v:.3})}
// Zeichen des Honigbaums, je Ast eines. Mitte auf y = 0
const muenze=(b,x,y,z,r)=>{b.zyl(r,r,5,F.gold,x,y-2.5,z,{n:18,rx:Math.PI/2});b.zyl(r*.7,r*.7,6,0xffe07a,x,y-3,z,{n:16,rx:Math.PI/2,v:0})};
const versetzt=(b,f,x,y,z,k,c)=>{const u=new Bau();f(u);for(const g of u.l){g.scale(k,k,k);g.translate(x,y,z);if(c){const a=g.attributes.color,q=new T.Color(c);for(let i=0;i<a.count;i++)a.setXYZ(i,q.r*(.6+a.getX(i)*.4),q.g*(.6+a.getY(i)*.4),q.b*(.6+a.getZ(i)*.4))}b.l.push(g)}};
const ganzB=(u,a)=>{biene(u,a);for(const q of[-1,1]){const w=new Bau();fluegel(w,q);const m=new T.Matrix4().makeRotationX(-q*.5);for(const g of w.l){g.applyMatrix4(m);g.translate(0,8,0);u.l.push(g)}}};
const ZEICHEN={
 flink:b=>{versetzt(b,ganzB,4,2,0,1.35);for(const y of[-10,2,14])b.box(16,3.4,3.4,F.weiss,-34,y,0,{r:1.4})},
 saat:b=>{for(const x of[-13,13]){b.kugel(13,0x9a6a3e,x,-20,0,{sy:.55,n:10});versetzt(b,u=>{stiel(u,0,0,22,3);blatt(u,-9,20,0,9,2.9);blatt(u,9,23,0,9,.2)},x,-17,0,1.25)}},
 rosa:b=>versetzt(b,u=>imkerin(u,F.gruen,{zopf:0xb5652f}),0,-26,0,1.15),
 holz:b=>versetzt(b,u=>HOF.klotz(u,3),0,-32,0,.8),
 gold:b=>{versetzt(b,ganzB,0,4,0,1.5,0xffc93c);muenze(b,-20,-20,8,9);muenze(b,17,-22,10,8)},
 ordnung:b=>{b.box(5,44,5,F.holz,8,-10,0,{r:2,rz:-.4});for(let i=0;i<7;i++)b.add(new T.ConeGeometry(4.6,24,5),i%2?F.reet:0xe8c272,-5+(i-3)*4,-18,i%2*3,{rz:(i-3)*.09-.35});b.box(24,5,9,F.rot,-1,-9,0,{r:2,rz:-.4})},
 wind:b=>{b.zyl(2.6,2.2,50,F.holz,0,-32,-3,{n:7});for(let i=0;i<4;i++){const a=i*Math.PI/2+.3;b.kugel(12,[F.rot,F.gold,F.blau,F.weiss][i],Math.cos(a)*14,14+Math.sin(a)*14,2,{sx:1.15,sy:.62,sz:.3,rz:a+.5,n:9,v:0})}b.kugel(4,F.gold,0,14,6,{n:8})},
 markt:b=>{b.box(50,18,24,F.holzh,0,-26,0,{r:2});for(const q of[-1,1])b.zyl(2,2,46,F.holzd,q*22,-26,9,{n:6});markise(b,0,18,-8,56,26,F.rot);for(let i=0;i<3;i++)b.zyl(5.5,5.5,10,F.honig,-14+i*14,-8,6,{n:9})},
 nacht:b=>{b.zyl(10,12,5,F.dunkel,0,-26,0,{n:10});b.zyl(12,12,26,F.gold,0,-21,0,{n:12,v:.1});b.add(new T.ConeGeometry(16,14,10),F.dunkel,0,12,0);b.add(new T.TorusGeometry(6,2,6,12),F.dunkel,0,23,0);b.kugel(8,0xfff4c0,0,-8,7,{n:9,v:0})},
 keller:b=>{b.add(new T.CylinderGeometry(20,20,40,16),F.holz,0,-2,0,{rx:Math.PI/2});for(const z of[-14,14])b.add(new T.CylinderGeometry(21.5,21.5,5,16),F.dunkel,0,-2,z,{rx:Math.PI/2});b.add(new T.CylinderGeometry(16,16,3,16),F.holzh,0,-2,20,{rx:Math.PI/2,v:0});b.box(5,5,12,F.gold,0,-14,26,{r:1})},
 duenger:b=>{b.kugel(20,0xb98a5c,0,-8,0,{sy:1.05,n:12});b.zyl(9,13,9,0xb98a5c,0,10,0,{n:12});b.add(new T.TorusGeometry(9.5,2.4,6,14),F.rot,0,10,0,{rx:Math.PI/2});blatt(b,-6,-6,19,8,2.7);blatt(b,6,-3,19,8,.4)},
 schwarm:b=>{for(const[x,y,z,k]of[[-15,12,0,1],[15,6,2,1.05],[-3,-15,6,1.1]])versetzt(b,ganzB,x,y,z,k,0xffc93c)},
 flink2:b=>{for(const[x,y,z,r]of[[-15,-6,0,13],[2,0,0,18],[18,-5,0,12],[0,-10,6,13]])b.kugel(r,F.weiss,x,y,z,{n:10,v:.15});for(const[x,y]of[[-14,-26],[4,-28]])b.box(24,3.6,3.6,0x8fd0e8,x,y,0,{r:1.5})},
 gipfel:b=>{versetzt(b,u=>berg(u,.34),-6,-28,0,1);b.zyl(1.4,1.4,20,F.holzd,-6,20,0,{n:5});b.box(15,9,2,F.rot,2,30,0,{r:.6})},
 quelle:b=>{b.zyl(15,19,28,F.holz,0,-22,0,{n:14});for(const y of[-17,-3])b.zyl(17+y*.1+3,17+y*.1+3,3.4,F.dunkel,0,y,0,{n:14});b.zyl(17,17,2,0x4fc0dc,0,4.6,0,{n:14,v:0});b.add(new T.TorusGeometry(17,1.8,6,16,Math.PI),F.dunkel,0,6,0)},
 krone:b=>{b.zyl(20,22,16,F.gold,0,-16,0,{n:16});for(let i=0;i<8;i++){const a=i*Math.PI/4;b.add(new T.ConeGeometry(6.4,20,5),F.gold,Math.cos(a)*20,8,Math.sin(a)*20);b.kugel(3.4,i%2?F.rosa:0x8fd0e8,Math.cos(a)*20,19,Math.sin(a)*20,{n:7})}}};
// Honigglas über den Stöcken: Deckel und Innenleben getrennt, damit es sich füllen kann. Boden auf y = 0
const deckelB=b=>{b.zyl(11,11,7,F.gold,0,27,0,{n:16});b.zyl(12.2,12.2,2.6,0xffb01f,0,27,0,{n:16,v:0})};
const mk=f=>(...a)=>{const b=new Bau();f(b,...a);return b.fertig()};
const nurG=f=>{const b=new Bau();f(b);return T.mergeGeometries(b.l)};
const bau=(id,l)=>{const b=new Bau();if(id==='tor')tor(b,l);else if(id==='forst')forsthaus(b);else if(id==='haus'){wohn(b,l);for(const g of[...b.l,...b.g]){g.scale(1,1.14,.86);g.computeVertexNormals()}}else if(id==='scheune')scheune(b);else if(id==='weingut')weingut(b);else if(id==='huette')huette(b);else HOF[id](b,l);return b.fertig()};
window.BM={zeichen:k=>mk(ZEICHEN[k])(),deckelGeo:()=>nurG(deckelB),tanneGeo:()=>nurG(b=>tanneB(b,0,0,1.25,0x2f8a58,0x3a9c63)),rebeGeo:()=>nurG(rebe),berg:k=>mk(b=>berg(b,k))(),F,mat,stufen,strich,konturMat,kante,glut,Bau,busch,baum,laterne,zaun,bau,BL,gruenGeo:k=>nurG(BL[k].g),bluetGeo:k=>nurG(BL[k].b),bieneGeo:a=>nurG(b=>biene(b,a)),fluegelGeo:q=>nurG(b=>fluegel(b,q)),plusGeo:()=>nurG(plusB),pfeilGeo:()=>nurG(pfeilB),baumGeo:()=>nurG(b=>{b.zyl(4.4,3,20,F.holzd,0,0,0,{n:6});b.kugel(18,F.laubd,0,31,0,{n:9,v:.4});b.kugel(13,F.laub,8,40,4,{n:8,v:.3});b.kugel(12,F.laub,-9,37,5,{n:8,v:.3})}),imkerin:mk(imkerin),schaf,schnee,kuh,huhn,traktor,ballenB,bottich,schafK,fundGeo:g=>nurG([,,eiB,lese,wolle][g]),zypGeo:()=>nurG(b=>zypB(b,0,0,1.1)),saatGeo:k=>nurG(SAAT[k]),wildGeo:(i,g)=>nurG(b=>[wild,wildW,wildH,wildV,wildA][g](b,i)),
 blume:k=>mk(b=>{BL[k].g(b);BL[k].b(b)})(),biene:a=>{const b=new Bau();biene(b,a);for(const q of[-1,1]){const u=new Bau();fluegel(u,q);const m=new T.Matrix4().makeRotationX(-q*.5);for(const g of u.l){g.applyMatrix4(m);g.translate(0,8,0);b.l.push(g)}}return b.fertig()}};
})();
