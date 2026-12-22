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
  b(b){for(const[x,y,z,r]of[[-15,36,10,5.6],[-5,46,8,6],[7,44,10,6],[17,37,9,5.6],[1,33,16,6],[-10,25,14,5],[12,26,14,5],[-1,53,-2,5.6]]){b.kugel(r,F.apfel,x,y,z,{n:7,v:.2,sy:.86});b.kugel(r*.46,0xff8fb4,x,y+r*.35,z+r*.66,{n:4,v:0})}}}};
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
  const n=l;b.box(52,5,48,F.holz,0,9,0,{r:1.4});for(let i=0;i<n;i++){b.box(44,20,38,c[(i+l)%4],0,14+i*20.6,0,{r:2.4});for(const q of[-1,1])b.box(12,3,3,F.holzd,0,24+i*20.6,q*19.6,{r:.8})}deckel(b,44,38,14+n*20.6,l>3?F.gold:F.rot);b.box(24,5,4,0x3a2320,0,15,19,{r:1});b.box(30,2.4,12,F.holzh,0,12,25,{r:.8})},
 honig(b,l){const w=[92,110,132][l-1],h=[40,48,58][l-1],d=[58,64,70][l-1],z=d/2;steinsockel(b,w,d,6);b.box(w,h,d,F.putz,0,4,0);dach(b,w,d,[34,40,46][l-1],l>2?F.honig:F.dach,0,h+2,0,{n:5+(l>1)});fenster(b,-w*.3,14,z,16,17,{laden:F.gruen,blumen:l>1});tuer(b,w*.02,z,20,33,F.gruen);
  // Honigglas als Schild
  b.zyl(11,11,17,F.honig,w*.31,10,z+5,{n:16,v:.1});b.zyl(12,12,4.6,F.rot,w*.31,27,z+5,{n:16});b.box(13,8,3,F.weiss,w*.31,13,z+15.4,{r:1});kamin(b,-w*.28,h+18,-8,32,F.ziegel);if(l>1){b.zyl(15,15,30,0xdfe6ea,w*.5+18,0,6,{n:18});b.zyl(16,16,3,F.steind,w*.5+18,28,6,{n:18});b.box(3,12,3,F.dunkel,w*.5+18,31,6);b.box(14,3,3,F.dunkel,w*.5+24,42,6);b.zyl(3,3,8,F.gold,w*.5+18,5,21,{rx:Math.PI/2,n:8})}
  if(l>2){b.box(32,26,30,F.putz,0,h+14,14,{r:2});giebeldach(b,36,38,18,F.honig,0,h+38,14,{n:3,ue:4});b.zyl(8,8,4,F.gold,0,h+22,29,{rx:Math.PI/2,n:6})}},
 saat(b,l){if(l===0)return;const w=[78,100,126][l-1],h=[30,36,42][l-1],d=[52,58,64][l-1],G=0xc9f1ee,R=l>2?F.gold:F.weiss;b.box(w+6,12,d+6,F.ziegel,0,0,0,{r:2});b.box(w,h,d,G,0,11,0,{r:1.5,v:.1});
  const s=new T.Shape();s.moveTo(-d/2-2,0);s.lineTo(d/2+2,0);s.lineTo(0,h*.72);b.add(new T.ExtrudeGeometry(s,{depth:w+2,bevelEnabled:false}),0xddf8f4,-(w+2)/2,h+11,0,{ry:Math.PI/2,v:.05});
  const n=2+l;for(let i=0;i<=n;i++){const x=-w/2+i*w/n;for(const q of[-1,1])b.box(3.6,h,3.6,R,x,11,q*d/2,{r:.8});const D=d/2+2,H=h*.72,a=Math.atan2(H,D),LL=Math.hypot(H,D);for(const q of[-1,1])b.box(3.8,3.8,LL,R,x,h+11+H/2-1,q*D/2,{rx:q*a,r:.8})}for(const q of[-1,1])b.box(w+6,4.4,4.4,R,0,h+9,q*(d/2+1),{r:1});b.box(w+8,5,6,R,0,h*1.72+9,0,{r:1.6});
  b.box(22,h-2,4,F.gruen,0,9,d/2+1,{r:1.4});b.box(14,h*.5,2,0xeafcf9,0,9+h*.34,d/2+3.4,{r:.8});
  // Setzlinge in Töpfen davor
  const P=[F.klee,F.raps,F.korn,F.lav,F.sonne,F.apfel];for(let i=0;i<l*2;i++){const x=(i%2?1:-1)*(w*.27+(i>>1)*15),z=d/2+13+(i>>1)%2*6;b.zyl(5,6.4,9,F.dach,x,0,z,{n:9});b.kugel(5.4,F.laub,x,12,z,{n:7});b.kugel(4.6,P[i],x,18,z,{n:8})}},
 markt(b,l){const w=[92,128,164][l-1],h=[46,50,56][l-1],d=46,z=d/2,S=[F.honig,F.weiss];for(const x of[-1,1]){b.box(6,h+14,6,F.holzd,x*w*.47,0,-z+4,{r:1.6});b.box(5,h+4,5,F.holzd,x*w*.47,0,2,{r:1.6})}
  b.box(w*.94,22,20,F.holzh,0,0,z+3,{r:2});b.box(w,4,30,F.holz,0,21,z+3,{r:1.4});b.box(w*.92,h*.9,4,F.holz,0,0,-z+4,{r:1.4});b.box(w*.86,3,12,F.holzh,0,h*.62,-z+10,{r:.8});
  const n=Math.round(w/13),t=34;for(let i=0;i<n;i++){const x=-w*.54+(i+.5)*w*1.08/n;b.box(w*1.08/n+.5,3.4,t,S[i%2],x,h+12,-12,{rx:.34,r:1,v:0});b.add(new T.CylinderGeometry(w*.54/n,w*.54/n,3.4,8,1,false,0,Math.PI),S[i%2],x,h+3,3.4,{rx:Math.PI/2+.1,v:0})}
  for(let i=0;i<3+l*2;i++){const x=-w*.38+i*w*.76/(2+l*2),c=[F.honig,0xffd45e,0xe07b28][i%3];b.zyl(6,6,11,c,x,25,z+7,{n:10,v:.1});b.zyl(6.5,6.5,3,i%2?F.rot:F.weiss,x,36,z+7,{n:10})}kiste(b,-w*.5-14,6,17);if(l>1)fass(b,w*.5+12,4,1.1);if(l>2)for(const q of[-1,1])laterne(b,q*(w*.5+4),z+16,40)}};
function bruecke(b,l){const L=134,n=11;if(l){for(let i=0;i<n;i++){const u=i/(n-1)*2-1,y=15*(1-u*u);b.box(54,5,L/n+1.4,i%3?F.holzh:F.holz,0,y+2,u*L/2*.93,{rx:u*.26,r:1.4})}for(const q of[-1,1]){for(let i=0;i<5;i++){const u=i/4*2-1,y=15*(1-u*u);b.box(6,24,6,F.holzd,q*27,y,u*L*.44,{r:1.6});b.kugel(4.4,F.weiss,q*27,y+26,u*L*.44,{n:8})}for(let i=0;i<8;i++){const u=(i+.5)/8*2-1;b.box(4,4,L*.88/8+2,F.holz,q*27,15*(1-u*u)+17,u*L*.44,{rx:u*.25,r:1})}}
 }else for(const e of[-1,1]){for(const q of[-1,1])b.box(7,e<0?22:28,7,F.holzd,q*26,0,e*L*.44,{r:1.6,rz:q*.12});b.box(50,5,11,F.holz,0,5,e*L*.42,{r:1.4,rz:e*.04});b.box(34,5,10,F.holzh,-6,3,e*L*.33,{r:1.4,rz:-e*.12})}}
// Imkerin: Strohhut mit Schleier
function imkerin(b,hemd,o){o=o||{};for(const q of[-1,1]){b.zyl(3.3,3.3,9,F.dunkel,q*4,0,0,{n:8});b.kugel(3.6,hemd,q*8.8,18,1.5,{n:9,sy:1.6});b.kugel(2.7,F.weiss,q*9.6,12.5,2.8,{n:8})}person(b,0,7,0,1.08,hemd,null,o);if(o.zopf)for(const q of[-1,1])b.kugel(4,o.zopf,q*8,25,-1,{n:8,sy:1.5});b.zyl(15.5,15.5,2.4,F.reet,0,36.4,-1,{n:20,v:0});b.zyl(9.4,7.6,8,F.reet,0,38,-1,{n:16});b.zyl(9.7,9.5,2.6,F.gold,0,38.6,-1,{n:16,v:0})}
const LEUTE=[[F.blau,F.gold],[F.rot,F.weiss],[F.gruen,F.reet],[F.blaud,F.rot],[F.lila,F.rosa],[F.blaud,F.weiss,{bart:1}],[F.rotd,F.holzd],[F.gruen,F.weiss]].map(([h,k,o])=>()=>{const b=new Bau();for(const q of[-1,1]){b.zyl(3.3,3.3,9,F.dunkel,q*4,0,0,{n:8});b.kugel(3.4,h,q*8.6,18,1.5,{n:8,sy:1.5});b.kugel(2.5,F.haut,q*9.2,12.5,2.5,{n:7})}person(b,0,7,0,1.08,h,k,o);return b.fertig()});
const schaf=()=>{const b=new Bau();for(const[x,z]of[[-9,-6],[-9,6],[8,-6],[8,6]])b.zyl(2.4,2.4,11,F.dunkel,x,0,z,{n:7});b.kugel(13,F.weiss,0,19,0,{sx:1.35,n:12,v:.25});for(const[x,y,z]of[[-12,24,5],[-3,29,3],[8,26,6],[-6,23,9],[6,20,10],[-14,18,-4]])b.kugel(7,0xfffdf6,x,y,z,{n:8,v:.2});b.kugel(6.6,F.dunkel,18,23,2,{sx:1.1,n:10});b.kugel(5,F.weiss,16,29,1,{n:8});for(const q of[-1,1])b.kugel(1.6,0xffffff,23,25,2+q*3.4,{n:6,v:0});return b.fertig()};
const zaun=(b,x,z,l,ry)=>{const u=new Bau(),n=Math.max(2,Math.round(l/34));for(let i=0;i<=n;i++){const X=-l/2+i*l/n;u.box(6,24,6,F.weiss,X,0,0,{r:1.6});}for(const y of[8,16])u.box(l,4,3.4,F.weiss,0,y,0,{r:1});const m=new T.Matrix4().makeRotationY(ry||0);for(const g of u.l){g.applyMatrix4(m);g.translate(x,0,z);b.l.push(g)}};
// Wildnis auf Wiesen, die noch nicht frei sind
function wild(i){const b=new Bau();let q=i*97+13;const R=()=>(q=q*16807%2147483647)/2147483647;baum(b,-58+R()*16,-24,.9+R()*.25);if(i%2)baum(b,48-R()*16,-30,.8+R()*.2);else busch(b,52,-22,17);busch(b,-6+R()*20,-6,15+R()*4,[F.rosa,F.weiss,F.lila][i%3]);busch(b,64,24,13);busch(b,-44,34,14,i%2?F.weiss:0);busch(b,18,42,12);b.add(new T.IcosahedronGeometry(12,1),F.stein,-78,4,18,{sy:.7});b.add(new T.IcosahedronGeometry(9,1),F.steind,34,3,20,{sy:.7});return b.fertig()}
const plusB=b=>{b.box(13,42,11,F.gold,0,-21,0,{r:4,v:.1});b.box(42,13,11.6,F.gold,0,-6.5,0,{r:4,v:.1})};
const pfeilB=b=>{b.add(new T.ConeGeometry(15,19,4),F.gold,0,0,0,{rx:Math.PI,ry:Math.PI/4,v:.1});b.box(9,17,9,F.gold,0,7,0,{r:2,v:.1})};
const goldB=b=>{for(let i=0;i<8;i++){const a=i*Math.PI/4;b.kugel(8,i%2?F.gold:0xffe88a,Math.cos(a)*13,0,Math.sin(a)*13,{sx:1.3,sy:.5,sz:.75,ry:-a,n:8,v:0})}b.kugel(8,0xff9d2e,0,3,0,{n:10,sy:.8,v:0})};
const talerB=b=>{b.add(new T.CylinderGeometry(20,20,6,30),F.gold,0,22,0,{rx:Math.PI/2,v:.12});b.add(new T.TorusGeometry(18,2.6,8,30),0xffe27a,0,22,3,{v:.1});for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/6;b.box(11,3.4,2,0xffe9a0,Math.cos(a)*9.6,22+Math.sin(a)*9.6-1.7,3.6,{rz:a+Math.PI/2,r:.6,v:0})}};
const mk=f=>(...a)=>{const b=new Bau();f(b,...a);return b.fertig()};
const nurG=f=>{const b=new Bau();f(b);return T.mergeGeometries(b.l)};
const bau=(id,l)=>{const b=new Bau();if(id==='haus'){wohn(b,l);for(const g of[...b.l,...b.g]){g.scale(1,1.14,.86);g.computeVertexNormals()}}else if(id==='br')bruecke(b,l);else HOF[id](b,l);return b.fertig()};
window.BM={F,mat,stufen,strich,konturMat,kante,glut,Bau,busch,baum,laterne,zaun,bau,BL,gruenGeo:k=>nurG(BL[k].g),bluetGeo:k=>nurG(BL[k].b),bieneGeo:a=>nurG(b=>biene(b,a)),fluegelGeo:q=>nurG(b=>fluegel(b,q)),goldGeo:()=>nurG(goldB),plusGeo:()=>nurG(plusB),pfeilGeo:()=>nurG(pfeilB),baumGeo:()=>nurG(b=>{b.zyl(4.4,3,20,F.holzd,0,0,0,{n:6});b.kugel(18,F.laubd,0,31,0,{n:9,v:.4});b.kugel(13,F.laub,8,40,4,{n:8,v:.3});b.kugel(12,F.laub,-9,37,5,{n:8,v:.3})}),person:i=>LEUTE[i](),imkerin:mk(imkerin),schaf,wild,
 blume:k=>mk(b=>{BL[k].g(b);BL[k].b(b)})(),taler:mk(talerB),goldbluete:mk(goldB),biene:a=>{const b=new Bau();biene(b,a);for(const q of[-1,1]){const u=new Bau();fluegel(u,q);const m=new T.Matrix4().makeRotationX(-q*.5);for(const g of u.l){g.applyMatrix4(m);g.translate(0,8,0);b.l.push(g)}}return b.fertig()}};
})();
