// Igelschleuder in 3D: Bauteile aus Holz, Stein und Eis, Igel, Waschbären und die Schleuder.
// Maße in Metern wie im Kern (igel-kern.js). Baukasten und Comic-Licht kommen aus golf-modelle.js.
(function(){
'use strict';
const T=THREE,PI=Math.PI,GM=GolfModelle;
const wuerfel=s=>{const f=()=>(s=s*16807%2147483647)/2147483647;f.z=(a,b)=>a+(b-a)*f();return f};
const hex=c=>new T.Color(c);

// ---------- Rauschen (kachelt) ----------
const korn=(()=>{const n=256,d=new Uint8Array(n*n*4),R=wuerfel(4711),mk=k=>{const v=Array.from({length:k*k},R);return(x,y)=>{const a=x*k,b=y*k,i=a|0,j=b|0,f=q=>q*q*(3-2*q),u=f(a-i),w=f(b-j),h=(X,Y)=>v[(Y%k)*k+X%k];return(h(i,j)*(1-u)+h(i+1,j)*u)*(1-w)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*w}},A=mk(128),B=mk(32),D=mk(8),E=mk(64),G=mk(16);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=i/n,y=j/n,k=(j*n+i)*4;d[k]=255*(A(x,y)*.6+R()*.4);d[k+1]=255*(B(x,y)*.6+E(x,y)*.4);d[k+2]=255*(D(x,y)*.65+G(x,y)*.35);d[k+3]=255}
 const t=new T.DataTexture(d,n,n,T.RGBAFormat);t.wrapS=t.wrapT=1000;t.magFilter=T.LinearFilter;t.minFilter=1008;t.generateMipmaps=true;t.needsUpdate=true;return t})();

// ==================== Werkstoffe ====================
// Jeder Eckpunkt trägt gp (Lage im Holz, x = Faserrichtung) und te (Art, Helligkeit, Stirnseite).
// Art: 0 Holz, 1 Stein, 2 Eis, 3 Rinde, 4 Seil, 5 Leder, 6 Eisen, 7 roter Lack, 8 gelber Lack, 9 Schnee
const KOPF=`#include <common>
attribute vec3 gp,te;
#ifdef USE_INSTANCING
attribute vec2 zu;
#endif
varying vec3 vG,vT;varying vec2 vZ;varying vec3 vWN;varying float vWY;`;
const MITTE=`#include <project_vertex>
vG=gp;vT=te;
#ifdef USE_INSTANCING
vZ=zu;vG+=vec3(zu.y*7.3,zu.y*3.1,0.);vWN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);vWY=(modelMatrix*instanceMatrix*vec4(transformed,1.)).y;
#else
vZ=vec2(0.);vWN=normalize(mat3(modelMatrix)*normal);vWY=(modelMatrix*vec4(transformed,1.)).y;
#endif`;
const FARBE=`#include <color_fragment>
{vec3 q=vG;float a=vT.x;vec3 c;
 if(a<.5||a>2.5&&a<3.5){ // Holz und Rinde
  float g1=texture2D(uK,vec2(q.x*.09,(q.y+q.z*1.31)*.62)).g,g2=texture2D(uK,vec2(q.x*.22,(q.y-q.z*1.17)*2.1)).r,g3=texture2D(uK,vec2(q.x*.35,(q.y+q.z)*.5)+.37).b;
  float fa=.5+.5*sin((q.y+q.z*.8)*34.+g1*17.+g3*9.);
  c=mix(vec3(.38,.17,.055),vec3(.72,.41,.16),smoothstep(.12,.78,g1*.55+fa*.28+g2*.17));c=mix(c,vec3(.86,.56,.26),smoothstep(.62,.9,g3)*.45);c*=.86+.28*g2;
  if(a>2.5){float r=texture2D(uK,vec2(q.x*.28,(atan(q.z,q.y))*.48)).g;c=mix(vec3(.10,.050,.025),vec3(.34,.185,.09),smoothstep(.28,.7,r))*(.8+.4*g2);}
  float r=length(q.yz)+(g3-.5)*.05;float ri=.5+.5*sin(r*92.+g1*4.);vec3 e=mix(vec3(.50,.26,.09),vec3(.84,.58,.29),ri*.75+.15);c=mix(c,e,vT.z);
 }else if(a<1.5){float n1=texture2D(uK,q.xy*.31+q.z*.17).g,n2=texture2D(uK,q.zy*.9+q.x*.6).r,n3=texture2D(uK,q.xz*.12+q.y*.21).b;c=mix(vec3(.23,.245,.28),vec3(.52,.51,.50),smoothstep(.2,.8,n1*.6+n3*.4));c*=.84+.32*n2;c=mix(c,vec3(.29,.35,.19),smoothstep(.56,.76,n3)*smoothstep(.3,.9,vWN.y)*.55);}
 else if(a<2.5){float n=texture2D(uK,q.xy*.24+q.z*.11).b;c=mix(vec3(.28,.62,.86),vec3(.66,.88,.98),n);}
 else if(a<4.5){float s=.5+.5*sin((q.x+q.y)*95.);c=mix(vec3(.42,.28,.12),vec3(.80,.62,.33),s);}
 else if(a<5.5){float n=texture2D(uK,q.xy*1.1+q.z).g;c=mix(vec3(.20,.075,.035),vec3(.40,.165,.07),n);}
 else if(a<6.5)c=vec3(.16,.17,.20)*(.8+.4*texture2D(uK,q.xy*.7).g);
 else if(a<7.5){float n=texture2D(uK,vec2(q.x*.12,(q.y+q.z)*.8)).g;c=mix(vec3(.50,.035,.03),vec3(.80,.10,.055),n);}
 else if(a<8.5)c=vec3(.95,.62,.08);
 else c=mix(vec3(.72,.83,.95),vec3(1.),texture2D(uK,q.xy*.3+q.z*.2).g);
 c*=vT.y;
 // Risse: je mehr Schaden, desto breiter und dichter
 if(vZ.x>.05&&(a<3.5||a>6.5)){float n=texture2D(uK,q.xy*vec2(.34,.5)+q.z*.23).b*.72+texture2D(uK,q.xy*.62+q.z*.4).b*.28,k=abs(n-.5);float w=mix(.012,.026,vZ.x);float ri=smoothstep(w,w*.35,k)+smoothstep(w*.8,w*.2,abs(n-.39))*step(.5,vZ.x);ri=min(1.,ri);c=a>1.5&&a<2.5?mix(c,vec3(.97,1.,1.),ri*.9):mix(c*(1.-.2*vZ.x),c*.12,ri*.9);}
 diffuseColor.rgb=c;}`;
const GLANZ=`{vec3 n=normalize(vWN);float k=1.-max(max(abs(n.x),abs(n.y)),abs(n.z));outgoingLight+=diffuseColor.rgb*smoothstep(.02,.28,k)*.32;
 vec3 v=normalize(vViewPosition),m=normalize(vNormal);float f=pow(1.-max(0.,dot(m,v)),3.);
 float s=pow(max(0.,dot(reflect(-v,m),uL)),vT.x>1.5&&vT.x<2.5?60.:vT.x>5.5?34.:14.);
 float g=vT.x<.5?.07:vT.x<1.5?.05:vT.x<2.5?.9:vT.x>5.5&&vT.x<8.5?.4:.03;outgoingLight+=uLi*s*g;
 if(vT.x>1.5&&vT.x<2.5){outgoingLight=mix(outgoingLight,vec3(.95,1.,1.),f*.7+smoothstep(.04,.3,k)*.35);diffuseColor.a=min(1.,.62+f*.5+k*.8);}}
#include <opaque_fragment>`;
const licht={uL:{value:new T.Vector3(-.4,.8,.5)},uLi:{value:hex(0xfff2dc)}};
function stoff(o){const m=new T.MeshLambertMaterial(Object.assign({color:0xffffff},o||{}));m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uK:{value:korn}},licht);
  s.vertexShader=s.vertexShader.replace('#include <common>',KOPF).replace('#include <project_vertex>',MITTE);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uK;uniform vec3 uL,uLi;varying vec3 vG,vT;varying vec2 vZ;varying vec3 vWN;varying float vWY;').replace('#include <color_fragment>',FARBE).replace('#include <opaque_fragment>',GLANZ)};
 m.customProgramCacheKey=()=>'igelbau';return m}
const BAU=stoff(),EIS=stoff({transparent:true,opacity:1});

// ---------- Teile mit Maserung ----------
class Teile{constructor(){this.l=[];this.r=wuerfel(97)}
 // geo liegt mit der Faser entlang x; o: Lage und Drehung, art, hell
 add(g,art,o){o=o||{};g=g.index?g.toNonIndexed():g;const p=g.attributes.position,n=g.attributes.normal,N=p.count,gp=new Float32Array(N*3),te=new Float32Array(N*3),ox=this.r()*9,oy=o.mitte?0:this.r()*5;
  for(let i=0;i<N;i++){gp[i*3]=p.getX(i)+ox;gp[i*3+1]=p.getY(i)+oy;gp[i*3+2]=p.getZ(i);te[i*3]=art;te[i*3+1]=(o.hell||1)*(o.streu===0?1:.93+.14*((ox*7)%1));te[i*3+2]=Math.abs(n.getX(i))>.8&&!o.ohne?1:0}
  const q=new T.BufferGeometry();q.setAttribute('position',p.clone());q.setAttribute('normal',n.clone());q.setAttribute('gp',new T.BufferAttribute(gp,3));q.setAttribute('te',new T.BufferAttribute(te,3));
  const m=new T.Matrix4().compose(new T.Vector3(o.x||0,o.y||0,o.z||0),new T.Quaternion().setFromEuler(new T.Euler(o.rx||0,o.ry||0,o.rz||0,'YXZ')),new T.Vector3(1,1,1));q.applyMatrix4(m);this.l.push(q);return this}
 box(w,h,d,art,o){const r=Math.min(w,h,d)*(o&&o.r!=null?o.r:.16);return this.add(new T.RoundedBoxGeometry(w,h,d,1,r),art,o)}
 // runder Stamm entlang x
 stamm(l,r,art,o){const g=new T.CylinderGeometry(r,r,l,o&&o.n||14,1);g.rotateZ(PI/2);return this.add(g,art,Object.assign({mitte:1},o))}
 fertig(){const g=T.mergeGeometries(this.l);return T.dicht?T.dicht(g):g}}

// Bauteil: L = lange Seite (liegt entlang x), H = kurze Seite, m = Baustoff. Tiefe je nach Form.
const TIEF=1.5;
function bauteil(m,L,H,art){const t=new Teile(),R=wuerfel(1+Math.round(L*97+H*13)),f=.985;
 if(art==='kugel'){const r=L/2;
  if(m==='holz'){t.stamm(TIEF,r*.985,3,{ry:PI/2,n:22});for(const s of[-1,1]){const g=new T.CylinderGeometry(r*.9,r*.9,.03,22);g.rotateZ(PI/2);t.add(g,0,{ry:PI/2,z:s*(TIEF/2+.012),mitte:1})}}
  else{const g=new T.IcosahedronGeometry(r,m==='eis'?3:2),p=g.attributes.position;if(m==='stein')for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),k=.97+.055*Math.sin(a/r*3.1+1)*Math.cos(c/r*2.7+2)+.03*Math.sin(b/r*5);p.setXYZ(i,a*k,b*k,c*k)}if(m==='eis'){const n=g.attributes.normal;for(let i=0;i<p.count;i++)n.setXYZ(i,p.getX(i)/r,p.getY(i)/r,p.getZ(i)/r)}else g.computeVertexNormals();t.add(g,m==='eis'?9:1,{ohne:1})}
  return t.fertig()}
 if(art==='tnt'){t.box(L*f,H*f,L*f,7,{r:.08,ohne:1});for(const y of[-1,1])t.box(L*1.03,.09,L*1.03,6,{y:y*(H/2-.1),r:.2,ohne:1});
  for(const s of[0,1,2,3]){const sh=new T.Shape();for(let i=0;i<16;i++){const w=i/16*PI*2,r=i%2?.105:.21;i?sh.lineTo(Math.cos(w)*r,Math.sin(w)*r):sh.moveTo(r,0)}const g=new T.ExtrudeGeometry(sh,{depth:.02,bevelEnabled:false});t.add(g,8,{ohne:1,ry:s*PI/2,x:Math.sin(s*PI/2)*L*.5,z:Math.cos(s*PI/2)*L*.5})}
  t.stamm(.2,.025,4,{rz:1.2,y:H/2+.06,x:.03,ohne:1});return t.fertig()}
 const lang=L/H>1.8;
 if(m==='holz'){
  if(!lang){const D=Math.max(.9,L*1.25);t.box(L*.94,H*.94,D*.94,0,{r:.04,hell:.72,ohne:1}); // Kiste mit Rahmen
   for(const s of[-1,1]){const b=L*.17;for(const q of[-1,1]){t.box(L*f,b,.06,0,{y:q*(H*f-b)/2,z:s*(D/2-.02),hell:1.12,ohne:1});t.box(H*f-2*b,b,.06,0,{rz:PI/2,x:q*(L*f-b)/2,z:s*(D/2-.02),hell:1.05,ohne:1})}if(art!=='buch')t.box(Math.hypot(L-2*b,H-2*b)*.98,b*.8,.045,0,{rz:Math.atan2(H,L)*s,z:s*(D/2-.022),hell:.95,ohne:1})}
   for(const s of[-1,1])for(const q of[-1,1])t.box(D*f,L*.17,.05,0,{ry:PI/2,x:s*(L/2-.022),y:q*(H*f-L*.17)/2,hell:1.05,ohne:1});
   for(let i=0;i<4;i++)t.box(L*f,.05,D/4*.94,0,{y:H/2-.022,z:(i-1.5)*D/4,hell:1.08,ohne:1,r:.3});return t.fertig()}
  if(H<=.32)return art==='steh'?(()=>{for(const s of[-1,1])t.box(L*f,H*f,H*1.05,0,{z:s*.52,r:.14,hell:1.02});return t.fertig()})()
   :(()=>{for(let i=0;i<3;i++)t.box(L*f,H*(.96+.03*(i%2)),TIEF/3*.95,0,{z:(i-1)*TIEF/3,x:R.z(-.012,.012),r:.14,hell:1+.07*(i-1)});return t.fertig()})();
  // dicke Wand oder Decke: drei runde Stämme mit Seil
  for(let i=0;i<3;i++)t.stamm(L*f,H/2*.99,0,{z:(i-1)*H*.97,hell:1.02+.05*(i-1)});for(const x of L>1.4?[-L/2+.34,L/2-.34]:[0])for(const d of[-.045,.045]){t.box(.075,H*1.05,H*2.95,4,{x:x+d,r:.45,ohne:1})}return t.fertig()}
 if(m==='stein'){
  if(!lang){const D=Math.max(.85,L*1.2);t.box(L*f,H*f,D,1,{r:.13,ohne:1});return t.fertig()}
  if(H<=.32){if(art==='steh'){for(const s of[-1,1]){t.box(L*f-.24,H*.86,H*.95,1,{z:s*.5,ohne:1,r:.2});for(const e of[-1,1])t.box(.14,H*f,H*1.25,1,{x:e*(L*f/2-.07),z:s*.5,ohne:1,r:.14,hell:1.08})}}else t.box(L*f,H*f,TIEF*.96,1,{r:.16,ohne:1});return t.fertig()}
  // Mauerwerk aus einzelnen Quadern
  t.box(L*.96,H*.9,1.22,1,{hell:.45,r:.05,ohne:1});const n=Math.max(2,Math.round(L/.56)),a=L*f/n;for(let i=0;i<n;i++){const v=i%2;for(const[z,d]of v?[[-.33,.64],[.33,.64]]:[[0,.62],[-.5,.32],[.5,.32]])t.box(a*.965,H*f,d*.965,1,{x:(i-(n-1)/2)*a,z,r:.1,ohne:1,hell:R.z(.88,1.12)})}return t.fertig()}
 // Eis
 if(!lang)t.box(L*f,H*f,Math.max(.85,L*1.15),2,{r:.12,ohne:1});
 else if(H<=.32&&art==='steh')for(const s of[-1,1])t.box(L*f,H*f,H*1.2,2,{z:s*.5,ohne:1,r:.22});
 else t.box(L*f,H*f,H<=.32?TIEF*.95:1.2,2,{ohne:1,r:.16});return t.fertig()}

// Bruchstücke
const splitter={
 holz:()=>{const t=new Teile();t.box(1,.3,.42,0,{r:.1});return t.fertig()},
 stein:()=>{const g=new T.IcosahedronGeometry(.5,0),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)*.75);g.computeVertexNormals();return new Teile().add(g,1,{ohne:1}).fertig()},
 eis:()=>{const g=new T.IcosahedronGeometry(.5,0),p=g.attributes.position;for(let i=0;i<p.count;i++){p.setX(i,p.getX(i)*1.25);p.setY(i,p.getY(i)*.6)}g.computeVertexNormals();return new Teile().add(g,2,{ohne:1}).fertig()}};

// ==================== Igel (Radius 1, Blick nach +x) ====================
const RG=GM.geo;
const V=(a,b,c)=>new T.Vector3(a,b,c);
// Stacheln gleichmäßig über den Rücken: o = Länge, Dicke, Farben, frei = wie weit das Gesicht frei bleibt
function stacheln(b,n,o){const u=V(0,1,0),d=V(0,0,0),R=wuerfel(n+3);for(let i=0;i<n;i++){const y=1-(i+.5)/n*2,w=i*2.39996,q=Math.sqrt(1-y*y);d.set(Math.cos(w)*q,y,Math.sin(w)*q);if(d.x>o.frei-.25*Math.max(0,d.y)||d.y<-.62)continue;
  d.x-=.38;d.y+=.16;d.normalize();const l=o.l*R.z(.85,1.18),m=o.r;const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(u,d),'YXZ');
  const s=V(Math.cos(w)*q,y,Math.sin(w)*q).multiplyScalar(m);const at=(k)=>[s.x+d.x*k,s.y+d.y*k,s.z+d.z*k];
  const zw=(g,c,k)=>{const p=at(k);b.add(g,c,p[0],p[1],p[2],{rx:e.x,ry:e.y,rz:e.z,v:0})};
  zw(new T.CylinderGeometry(o.d*.5,o.d,l*.62,5,1,true),i%3?o.f1:o.f2,l*.25);zw(new T.ConeGeometry(o.d*.5,l*.42,5,1,true),o.f3,l*.77)}}
const auge=(b,x,y,z,r,ry)=>{for(const q of[-1,1]){b.kugel(r,0x1c1210,x,y,q*z,{n:12,sy:1.2,sx:.75,v:0});b.kugel(r*.38,0xffffff,x+r*.58,y+r*.48,q*z+r*.2,{n:7,v:0});b.kugel(r*.18,0xffffff,x+r*.62,y-r*.4,q*z-r*.24,{n:5,v:0})}};
function gesicht(b,haut,wange,nase,o){o=o||{};b.kugel(.62,haut,.42,-.08,0,{n:16,sy:.92,sz:1.08,v:.08});b.kugel(.31,haut,.88,-.16,0,{n:12,sx:1.25,sy:.86,v:.05});b.kugel(.135,nase||0x2a1614,1.22,-.09,0,{n:10,sy:.85,v:0});b.kugel(.045,0xffffff,1.3,-.03,.045,{n:5,v:0});
 auge(b,.86,.16,.3,.15);for(const q of[-1,1]){b.kugel(.12,wange||0xff9f8f,.86,-.2,q*.42,{n:8,sx:.5,sy:.75,v:0});b.kugel(.2,o.ohr||haut,.36,.56,q*.5,{n:10,sx:.55,v:.1});b.kugel(.12,wange||0xffb3a2,.45,.56,q*.51,{n:8,sx:.4,v:0});}
 b.add(new T.TorusGeometry(.12,.028,5,10,PI),0x5a2a22,1.03,-.27,0,{rz:PI,ry:PI/2,v:0});
 for(const q of[-1,1]){b.kugel(.17,o.fuss||haut,.42,-.8,q*.36,{n:9,sx:1.4,sy:.62,v:.1});b.kugel(.17,o.fuss||haut,-.32,-.82,q*.36,{n:9,sx:1.4,sy:.6,v:.1});b.kugel(.14,o.fuss||haut,.72,-.45,q*.46,{n:8,sy:1.1,v:.1})}}
const IGEL={
 igel:b=>{b.kugel(.86,0x5a3a26,-.08,0,0,{n:18,v:.2});stacheln(b,230,{l:.42,d:.085,r:.78,f1:0x6b4529,f2:0x4a2d1b,f3:0xf0d6a8,frei:.42});gesicht(b,0xf2cf9e)},
 klein:b=>{b.kugel(.84,0xb8321f,-.08,0,0,{n:16,v:.2});stacheln(b,130,{l:.38,d:.11,r:.76,f1:0xf0552e,f2:0xd23a20,f3:0xffdf9a,frei:.42});gesicht(b,0xffe2b4,0xff9c8c)},
 stachel:b=>{b.kugel(.82,0x38297e,-.08,0,0,{n:18,v:.2});stacheln(b,190,{l:.7,d:.095,r:.72,f1:0x6f55e0,f2:0x5440b8,f3:0xeef0ff,frei:.4});gesicht(b,0xc9cbe2,0xff9fb0,0x1a1a2a);for(const q of[-1,1])b.box(.05,.06,.3,0x1c1a30,.98,.32,q*.3,{rx:q*.42,r:.02,v:0})},
 kastanie:b=>{b.kugel(.88,0x5f9c1c,-.1,0,0,{n:18,v:.2});stacheln(b,170,{l:.3,d:.1,r:.84,f1:0x86cc2a,f2:0x62a81c,f3:0xe6f99a,frei:.3});b.add(new T.TorusGeometry(.76,.1,8,26),0xe9e6b4,.36,-.02,0,{ry:PI/2,v:.05});b.kugel(.76,0x8a4420,.2,-.02,0,{n:18,v:.12});gesicht(b,0xb8673a,0xff9a6a,0x2a120a,{fuss:0x7a3c1c})},
 puste:b=>{b.kugel(.76,0xffc928,-.08,0,0,{n:16,v:.1});const R=wuerfel(5),n=120;for(let i=0;i<n;i++){const y=1-(i+.5)/n*2,w=i*2.4,q=Math.sqrt(1-y*y),x=Math.cos(w)*q,z=Math.sin(w)*q;if(x>.42-.2*Math.max(0,y)||y<-.7)continue;const l=R.z(1.02,1.16);b.stab([x*.6-.08,y*.6,z*.6],[x*l-.08,y*l,z*l],.016,0xe9c65a,{n:3,v:0});b.kugel(.105,0xffffff,x*l-.08,y*l,z*l,{n:6,v:.12})}gesicht(b,0xf7ddb8,0xffa79a)}};
const DREI=b=>{const k=.6;b.teil?0:0;for(const[x,y,z,ry]of[[-.5,-.34,.2,.35],[.42,-.36,-.12,-.1],[-.02,.46,.04,.2]]){const u=RG(IGEL.klein);u.applyMatrix4(new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,-ry,0)),V(k,k,k)));b.l.push(u)}};
const SCHIRM=b=>{for(let i=0;i<26;i++){const w=i/26*PI*2,r=1.25+.12*(i%2);b.stab([0,0,0],[Math.cos(w)*r,1.35+.16*(i%3),Math.sin(w)*r],.018,0xf2ead8,{n:3,v:0});b.kugel(.15,0xffffff,Math.cos(w)*r,1.4+.16*(i%3),Math.sin(w)*r,{n:7,v:.1})}for(let i=0;i<12;i++){const w=i/12*PI*2,r=.6;b.stab([0,0,0],[Math.cos(w)*r,1.72,Math.sin(w)*r],.018,0xf2ead8,{n:3,v:0});b.kugel(.15,0xffffff,Math.cos(w)*r,1.78,Math.sin(w)*r,{n:7,v:.1})}b.kugel(.15,0xffffff,0,1.86,0,{n:7,v:.1})};

// ==================== Waschbär (Radius 1, Blick nach +z) ====================
const WB={g:0x8c909c,gd:0x5f636f,h:0xd9dade,m:0x2c2a33,w:0xfaf6ee};
const WASCH={
 rumpf:b=>{b.kugel(.68,WB.g,0,-.36,-.06,{n:18,sy:.96,sx:1.08,v:.18});b.kugel(.5,WB.h,0,-.36,.24,{n:14,sy:1.02,v:.05});for(const q of[-1,1]){b.kugel(.23,WB.m,q*.38,-.86,.3,{n:10,sy:.6,sz:1.35,v:.05})}
  for(let i=0;i<6;i++){const w=.35+i*.36;b.kugel(.25-i*.012,i%2?WB.m:WB.g,.62+Math.sin(w)*.36,-.72+i*.19,-.34+Math.cos(w)*.1,{n:10,sy:.62,rz:-w*.3,v:.05})}},
 arm:b=>{b.stab([0,0,0],[0,-.42,.06],.15,WB.g,{r1:.13,n:9,v:.05});b.kugel(.17,WB.m,0,-.48,.09,{n:9,v:.05})},
 kopf:b=>{b.kugel(.62,WB.g,0,0,0,{n:20,sx:1.2,sy:.94,sz:.95,v:.12});for(const q of[-1,1]){b.kugel(.24,WB.gd,q*.5,.48,-.08,{n:12,sz:.55,v:.1});b.kugel(.16,WB.w,q*.5,.47,.02,{n:9,sz:.4,v:0});
   b.kugel(.36,WB.w,q*.44,.02,.24,{n:12,sy:.95,sz:.8,v:0});b.kugel(.3,WB.m,q*.27,.03,.36,{n:14,sx:1.16,sy:.84,sz:.82,rz:-q*.45,v:0});b.kugel(.17,WB.w,q*.22,.3,.42,{n:10,sx:1.35,sy:.5,sz:.7,rz:q*.25,v:0})}
  b.kugel(.27,WB.w,0,-.2,.5,{n:14,sx:1.08,sy:.72,sz:1.05,v:0});b.kugel(.095,0x1b1416,0,-.1,.77,{n:9,sx:1.25,sy:.8,v:0});b.box(.13,.5,.1,WB.gd,0,.02,.49,{rx:-.42,r:.05,v:0})},
 auge:b=>{for(const q of[-1,1]){b.kugel(.135,0xffffff,q*.26,.05,.56,{n:12,sz:.6,v:0});b.kugel(.095,0x1a1216,q*.245,.05,.62,{n:10,sz:.55,v:0});b.kugel(.034,0xffffff,q*.245-.03,.095,.675,{n:6,v:0})}b.add(new T.TorusGeometry(.09,.022,5,9,PI),0x5a2f2c,0,-.24,.73,{rz:PI,rx:-.2,v:0})},
 au:b=>{for(const q of[-1,1])for(const s of[-1,1])b.box(.2,.05,.05,0xffffff,q*.26,.03+s*.045,.62,{rz:q*s*.5,r:.02,v:0});b.kugel(.09,0x4a1a1e,0,-.27,.72,{n:9,sy:.9,sz:.5,v:0})},
 lacht:b=>{for(const q of[-1,1])b.add(new T.TorusGeometry(.1,.032,6,10,PI),0xffffff,q*.26,.02,.62,{v:0});b.kugel(.15,0x5a1a20,0,-.27,.69,{n:12,sy:.78,sz:.5,v:0});b.kugel(.09,0xff8a86,0,-.32,.74,{n:9,sy:.5,sz:.4,v:0})},
 topf:b=>{b.dreh([[.62,0],[.66,.05],[.6,.42],[.5,.5],[0,.52]],0x9aa6b8,0,0,0,{n:22,v:.3});b.ring(.64,.045,0xd3dce8,0,.03,0,{n:24,m:6,v:0});for(const q of[-1,1])b.add(new T.TorusGeometry(.14,.04,6,12),0x4a4f5c,q*.72,.2,0,{v:0});b.kugel(.08,0x4a4f5c,0,.55,0,{n:8,v:0})},
 krone:b=>{b.dreh([[.42,0],[.45,.03],[.45,.2],[.4,.2],[.38,0]],0xffc22e,0,0,0,{n:24,v:.1});for(let i=0;i<7;i++){const w=i/7*PI*2;b.kegel(.11,.3,0xffc22e,Math.sin(w)*.42,.16,Math.cos(w)*.42,{n:7,v:0});b.kugel(.06,i%2?0xe2483d:0x3f8fd6,Math.sin(w)*.43,.48,Math.cos(w)*.43,{n:8,v:0});b.kugel(.05,i%2?0x3f8fd6:0xe2483d,Math.sin(w)*.46,.1,Math.cos(w)*.46,{n:7,v:0})}},
 mantel:b=>{b.dreh([[.34,.1],[.62,-.1],[.86,-.7],[.92,-.95],[.8,-.95],[.55,-.1]],0xb8232f,0,0,-.12,{n:22,v:.3});b.ring(.42,.14,0xfffaf0,0,.02,.02,{n:20,m:8,v:.05})}};
const GEO={};const g=(n,f,k)=>GEO[n]||(GEO[n]=RG(f));

class Waschbaer{
 constructor(sz,u,i){this.u=u;const W=this.W=new T.Group();this.R=u.r;W.scale.setScalar(u.r);this.K=new T.Group();W.add(this.K);const n=(k,p)=>{const m=new T.Mesh(g(k,WASCH[k]),GM.MAT);m.castShadow=true;m.receiveShadow=true;(p||this.K).add(m);return m};
  n('rumpf');if(u.s===3)n('mantel').position.y=.05;const H=this.H=new T.Group();H.position.set(0,.34,.08);this.K.add(H);n('kopf',H);this.a=n('auge',H);this.au=n('au',H);this.la=n('lacht',H);for(const m of[this.a,this.au,this.la])m.castShadow=false;this.au.visible=this.la.visible=false;
  this.arme=[-1,1].map(q=>{const m=n('arm');m.position.set(q*.56,-.18,.12);m.q=q;return m});
  if(u.s===3){const k=n('krone',H);k.position.set(0,.46,0);k.rotation.x=-.12}else if(u.hat){this.hut=n('topf',H);this.hut.position.set(0,.36,-.02);this.hut.rotation.x=-.14}
  this.z=i*1.7;this.dreh=-.62;sz.add(W)}
 // blick: [x,y] wohin geschaut wird; stimmung: '', 'au', 'lacht', 'angst'
 bild(dt,x,y,a,st,blick){this.z+=dt;const z=this.z,K=this.K,H=this.H,u=this.u;this.W.position.set(x,y,0);this.W.rotation.z=a;const hu=st==='lacht'?Math.abs(Math.sin(z*7))*.22:0,at=Math.sin(z*2.3)*.018;K.position.y=hu;K.scale.set(1-at+(st==='lacht'?-hu*.15:0),1+at+hu*.2,1-at);K.rotation.y=this.dreh;
  let gy=0,gx=0;if(blick){gy=Math.max(-.7,Math.min(.5,-Math.atan2(blick[0]-x,2.6)*.7-.55));gx=-Math.max(-.6,Math.min(.6,Math.atan2(blick[1]-y,Math.abs(blick[0]-x)+1.5)))*.8}else gy=Math.sin(z*.6)*.18;if(blick)gy=blick[0]<x?-.35:.9;
  H.rotation.y+=(gy-H.rotation.y)*Math.min(1,dt*6);H.rotation.x+=(gx-H.rotation.x)*Math.min(1,dt*6);H.rotation.z=Math.sin(z*1.3)*.05;
  const zu=(z*.27)%1>.965;this.a.visible=st!=='au'&&st!=='lacht';this.au.visible=st==='au';this.la.visible=st==='lacht';this.a.scale.y=zu?.15:1;
  for(const m of this.arme){const w=st==='lacht'?2.5+Math.sin(z*14+m.q)*.3:st==='angst'?2.2+Math.sin(z*24)*.12:.28+Math.sin(z*2.3+m.q)*.06;m.rotation.z+=(m.q*w-m.rotation.z)*Math.min(1,dt*14)}}
 weg(){this.W.parent&&this.W.parent.remove(this.W)}}

function igelNetz(type){const k='i'+type,m=new T.Mesh(GEO[k]||(GEO[k]=RG(type==='drei'?DREI:IGEL[type])),GM.MAT);m.castShadow=true;m.receiveShadow=false;const G=new T.Group();G.add(m);G.k=m;if(type==='puste'){const s=new T.Mesh(g('schirm',SCHIRM),GM.MAT);s.castShadow=true;s.visible=false;G.add(s);G.schirm=s}return G}

// ==================== Schleuder ====================
const SCH={gy:1.28,ty:2.34,tz:.62};
function schleuder(){const t=new Teile(),st=(a,b,r0,r1,art,o)=>{const d=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length(),q=new T.CylinderGeometry(r0,r1,l,14,6);const p=q.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),w=Math.atan2(p.getZ(i),p.getX(i)),k=1+.06*Math.sin(y*7+w*2)+.05*Math.sin(w*3+y*3);if(Math.abs(y)<l/2-.001){p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}}q.computeVertexNormals();q.rotateZ(PI/2);d.normalize();const u=new T.Quaternion().setFromUnitVectors(V(-1,0,0),d),e=new T.Euler().setFromQuaternion(u,'YXZ');t.add(q,art,Object.assign({mitte:1,x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,z:(a[2]+b[2])/2,rx:e.x,ry:e.y,rz:e.z},o))};
 const{gy,ty,tz}=SCH;st([0,-.2,0],[0,gy,0],.17,.24,0,{hell:.86});const g0=new T.SphereGeometry(.2,14,10);t.add(g0,0,{y:gy,ohne:1,hell:.86});
 for(const s of[-1,1]){st([0,gy-.02,0],[0,gy+.42,s*tz*.8],.14,.175,0,{hell:.9});t.add(new T.SphereGeometry(.143,12,8),0,{y:gy+.42,z:s*tz*.8,ohne:1,hell:.9});st([0,gy+.42,s*tz*.8],[0,ty,s*tz],.115,.14,0,{hell:.95});
  for(let i=0;i<4;i++){const r=new T.TorusGeometry(.132,.032,6,16);r.rotateX(PI/2);t.add(r,5,{y:ty-.12-i*.055,z:s*tz*.985,ohne:1})}}
 for(let i=0;i<5;i++){const r=new T.TorusGeometry(.215,.035,6,18);r.rotateX(PI/2);t.add(r,4,{y:.62+i*.06,ohne:1})}
 const R=wuerfel(8);for(let i=0;i<9;i++){const w=i/9*PI*2,g1=new T.IcosahedronGeometry(R.z(.13,.23),1);t.add(g1,1,{x:Math.cos(w)*.4,z:Math.sin(w)*.36,y:.05,ry:w,ohne:1,hell:R.z(.9,1.15)})}
 const m=new T.Mesh(t.fertig(),BAU);m.castShadow=m.receiveShadow=true;return m}
// Lederschlaufe: Mulde hinter dem Igel, offen nach +x
function schlaufe(){const n=16,h=6,P=[],I=[];for(let j=0;j<=h;j++)for(let i=0;i<=n;i++){const u=(i/n*2-1),v=j/h*2-1,w=u*1.35,b=(1-.45*u*u)*.62;P.push(-Math.cos(w)*1.08*Math.sqrt(1-v*v*b*b*.6),v*b,Math.sin(w)*1.12)}for(let j=0;j<h;j++)for(let i=0;i<n;i++){const o=j*(n+1)+i;I.push(o,o+1,o+n+1,o+1,o+n+2,o+n+1)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setIndex(I);q.computeVertexNormals();return new T.Mesh(new Teile().add(q,5,{ohne:1,streu:0,hell:1.25}).fertig(),(()=>{const m=stoff({side:T.DoubleSide});return m})())}
const bandGeo=()=>{const q=new T.CylinderGeometry(1,1,1,8,1);q.rotateZ(PI/2);return new Teile().add(q,5,{ohne:1,mitte:1,streu:0,hell:1.5}).fertig()};

window.IgelModelle={T,hex,wuerfel,korn,licht,stoff,BAU,EIS,Teile,bauteil,splitter,Waschbaer,igelNetz,schleuder,schlaufe,bandGeo,SCH,GEO,IGEL,TIEF};
})();
