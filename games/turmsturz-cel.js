// Turmsturz im gezeichneten Look: Licht in klaren Stufen, Umrisse, flächige Farben, gemalte Wolken und Flammen.
// Umrisse sind einfache, etwas größere Hüllen, von denen nur die Rückseite gezeichnet wird. Klötze gleicher Form teilen sich eine Hülle.
(function(){
'use strict';
const T=THREE,PI=Math.PI,IM=IgelModelle,{hex}=IM;
const an=/cel/.test(location.hash);
const TINTE=hex(0x2a1826),uni={uRes:{value:new T.Vector2(400,800)},uPx:{value:1}};

// ---------- Licht in Stufen ----------
const STUFEN=`#include <lights_lambert_pars_fragment>
#undef RE_Direct
void RE_Direct_Cel(const in IncidentLight directLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in LambertMaterial material,inout ReflectedLight reflectedLight){
 float d=dot(geometryNormal,directLight.direction),b=.52*smoothstep(.03,.07,d)+.34*smoothstep(.43,.47,d)+.30*smoothstep(.70,.74,d);
 reflectedLight.directDiffuse+=b*directLight.color*BRDF_Lambert(material.diffuseColor);}
#define RE_Direct RE_Direct_Cel`;
const gestuft=s=>{s.fragmentShader=s.fragmentShader.replace('#include <lights_lambert_pars_fragment>',STUFEN)};
// Fremde Stoffe (Boden, Gras, Fahnen) bekommen dieselben Lichtstufen und klare Farbflecken statt weicher Verläufe
function licht(m){if(m.userData.cel)return;m.userData.cel=1;const v=m.onBeforeCompile,k=m.customProgramCacheKey;m.onBeforeCompile=function(s,r){v.call(this,s,r);gestuft(s);
  s.fragmentShader=s.fragmentShader.replace('smoothstep(.25,.75,n1*.6+n2*.4)','(.5*smoothstep(.44,.46,n1*.6+n2*.4)+.5*smoothstep(.56,.58,n1*.6+n2*.4))').replace('return c*(1.+h*.10*(1.-uS*.7));','return c*1.06;').replace('float w=smoothstep(.5,-.35,r);','float w=smoothstep(.12,.05,r);')};
 m.customProgramCacheKey=function(){return'cel'+v.toString()+k.call(this)};m.needsUpdate=true}
function szene(R){R.sz.traverse(o=>{const m=o.material;if(!m)return;if(m.isMeshLambertMaterial&&!m.userData.bau)licht(m);
  if(m.isShaderMaterial&&/uWo/.test(m.fragmentShader))m.fragmentShader=m.fragmentShader.replace('smoothstep(.57,.74,n)*smoothstep(.03,.16,h)','(.55*smoothstep(.575,.585,n)+.45*smoothstep(.63,.64,n))*smoothstep(.05,.10,h)')});
 R.so.shadow.radius=.8;for(const n of['staub','glanz','ziel'])if(R[n])wolken(R[n],n)}

// ---------- Werkstoff der Klötze ----------
const FARBE=`#include <color_fragment>
{vec3 q=vG,c;float a=vT.x,z=fract(vZ.y*7.31+vT.y*3.7);
 if(a<.5||a>2.5&&a<3.5){float g=texture2D(uK,vec2(q.x*.055,(q.y+q.z*1.31)*.75)).g;c=mix(vec3(.66,.30,.085),vec3(.86,.47,.15),step(.5,z));if(a>2.5)c=vec3(.36,.17,.07);
  c*=1.-.30*smoothstep(.60,.615,g)+.16*smoothstep(.40,.385,g);if(vT.z>.5){float r=length(q.yz);c=mix(vec3(.93,.62,.28),vec3(.70,.38,.13),smoothstep(.45,.55,fract(r*7.)));}}
 else if(a<1.5){float n=texture2D(uK,q.xy*.19+q.z*.27+vZ.y).g,m=texture2D(uK,q.xz*.11+q.y*.17).b;c=uStein*1.12;c=mix(c,c*vec3(1.10,.90,.70),step(.62,z));c*=1.-.17*smoothstep(.57,.58,n)+.10*smoothstep(.40,.39,n);c=mix(c,vec3(.25,.46,.12),smoothstep(.62,.63,m+.16*(1.-smoothstep(0.,1.6,vWY)))*.75);}
 else if(a<2.5){c=z<.34?vec3(1.,.60,.10):z<.67?vec3(.12,.68,.74):vec3(.95,.24,.34);float s=fract((q.x+q.y*.8)*.9);c=mix(c,vec3(1.),.75*(step(.42,s)*step(s,.54)+step(.60,s)*step(s,.64)));}
 else if(a<4.5)c=mix(vec3(.50,.31,.11),vec3(.86,.66,.33),smoothstep(-.1,.1,sin((q.x+q.y)*70.)));
 else if(a<5.5)c=vec3(.36,.12,.05);
 else if(a<6.5)c=vec3(.15,.17,.23);
 else if(a<7.5)c=vec3(.86,.07,.04);
 else if(a<8.5)c=vec3(1.,.62,.05);
 else if(a<9.5)c=vec3(.95);
 else if(a<10.5)c=uDach*1.2;
 else if(a<11.5)c=vec3(1.,.74,.24);
 else if(a<12.5)c=vec3(.09,.05,.05);
 else c=uTuch;
 c*=vT.y;
 if(vZ.x>.05&&a<3.5){float n=texture2D(uK,q.xy*vec2(.34,.5)+q.z*.23).b*.72+texture2D(uK,q.xy*.62+q.z*.4).b*.28,w=mix(.008,.02,vZ.x);c=mix(c,a>1.5&&a<2.5?vec3(1.):vec3(.10,.045,.05),smoothstep(w,w*.8,abs(n-.5)));}
 c*=mix(.72,1.,smoothstep(.12,.16,vWY));diffuseColor.rgb=c;}`;
// Lichtrand an den Kanten und harte Glanzflecken auf Eisen, Lack und Glas
const GLANZ=`{vec3 n=normalize(vWN);float k=1.-max(max(abs(n.x),abs(n.y)),abs(n.z));outgoingLight+=diffuseColor.rgb*smoothstep(.07,.10,k)*step(0.,dot(n,normalize(vec3(-.45,.8,.35))))*.55;
 vec3 v=normalize(vViewPosition),m=normalize(vNormal);float a=vT.x;if(a>5.5&&a<8.5||a>1.5&&a<2.5){float s=dot(reflect(-v,m),normalize(uL));outgoingLight+=uLi*(smoothstep(.90,.91,s)*.45+smoothstep(.70,.71,s)*.10);}
 if(a>5.5&&a<7.5)outgoingLight+=diffuseColor.rgb*smoothstep(.30,.27,dot(m,v))*1.4;
 if(a>1.5&&a<2.5)diffuseColor.a=.86;if(a>10.5&&a<11.5)outgoingLight=diffuseColor.rgb*1.15;}
#include <opaque_fragment>`;
function bau(s,relief){const f=s.fragmentShader,i=f.indexOf('#include <color_fragment>'),e=f.lastIndexOf('diffuseColor.rgb=c;}')+20;let g=f.slice(0,i)+FARBE+f.slice(e);g=g.split(relief).join('#include <normal_fragment_maps>');
 const o=g.indexOf('{vec3 n=normalize(vWN)'),p=g.indexOf('#include <opaque_fragment>',o)+26;g=g.slice(0,o)+GLANZ+g.slice(p);s.fragmentShader=g.replace('if(vT.x>10.5&&vT.x<11.5)outgoingLight=diffuseColor.rgb*1.15;','');gestuft(s)}

// ---------- Umrisse: überall gleich dick auf dem Bildschirm ----------
const strich=(px,zu,seite)=>new T.ShaderMaterial({side:seite||T.BackSide,uniforms:{uRes:uni.uRes,uPx:uni.uPx,uF:{value:TINTE}},vertexShader:`uniform vec2 uRes;uniform float uPx;attribute vec3 aN;void main(){
 #ifdef USE_INSTANCING
 mat4 m=modelViewMatrix*instanceMatrix;
 #else
 mat4 m=modelViewMatrix;
 #endif
 vec4 p=m*vec4(position,1.);p.xyz-=normalize(p.xyz)*${(-zu).toFixed(3)};vec4 c=projectionMatrix*p;vec2 n=mat2(m)*aN.xy+vec2(m[2][0],m[2][1])*aN.z;float l=length(n);if(l>1e-5)c.xy+=n/l*uPx*${px.toFixed(2)}*2./uRes*c.w;gl_Position=c;}`,
 fragmentShader:'uniform vec3 uF;void main(){gl_FragColor=vec4(uF,1.);\n#include <colorspace_fragment>\n}'});
const KLOTZ=strich(1.7,-.05),DING=strich(1.5,.02),TUCH=strich(1.6,.16,T.DoubleSide);
// Gleiche Ecken bekommen eine gemeinsame Richtung, sonst reißt die Hülle an den Kanten auf
function huelle(g){g=g.index?g.toNonIndexed():g;const p=g.attributes.position,E=new Map(),P=[],N=[],I=[];const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
 for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);const n=b.clone().sub(a).cross(c.clone().sub(a));if(n.lengthSq()<1e-14)continue;n.normalize();for(const v of[a,b,c]){const k=Math.round(v.x*500)+','+Math.round(v.y*500)+','+Math.round(v.z*500);let j=E.get(k);if(j===undefined){E.set(k,j=P.length/3);P.push(v.x,v.y,v.z);N.push(0,0,0)}N[j*3]+=n.x;N[j*3+1]+=n.y;N[j*3+2]+=n.z;I.push(j)}}
 const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('aN',new T.Float32BufferAttribute(N,3));q.setIndex(I);return q}
const kiste=(w,h,d,x,y,z)=>{const g=new T.BoxGeometry(w,h,d).toNonIndexed();g.deleteAttribute('uv');g.translate(x||0,y||0,z||0);return g},eine=l=>{const G=l.map(huelle),P=[],N=[],I=[];for(const g of G){const o=P.length/3;P.push(...g.attributes.position.array);N.push(...g.attributes.aN.array);for(const i of g.index.array)I.push(i+o)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('aN',new T.Float32BufferAttribute(N,3));q.setIndex(I);return q};
function klotzHuelle(o){const{w,h,d,a}=o,f=.985;
 if(a==='dach'){const g=new T.ConeGeometry(w/Math.SQRT2*1.06,h*1.04,4,1);g.rotateY(PI/4);g.translate(0,.03,0);return eine([g,kiste(w*1.05,.1,w*1.05,0,-h/2+.05,0)])}
 if(a==='fass')return eine([new T.CylinderGeometry(w/2*.86,w/2*.86,h,16),new T.CylinderGeometry(w/2*1.01,w/2*1.01,h*.5,16)]);
 if(a==='fluegel')return eine([kiste(w,.16,.1),kiste(.16,w,.1),...[0,1,2,3].map(i=>{const g=kiste(1.72,.46,.05,1.5,.24,-.01);g.rotateZ(i*PI/2);return g})]);
 const l=[kiste(w*f,h*f,d*f)];if(o.z0==='zinne'){const lx=w>=d,L=lx?w:d,B=lx?d:w,k=Math.max(1,Math.round(L/.62));for(let i=0;i<k;i++){const c=((i+.5)/k-.5)*L;l.push(kiste(lx?L/k*.56:B*1.02,.3,lx?B*1.02:L/k*.56,lx?c:0,h/2+.14,lx?0:-c))}}return eine(l)}
function umriss(R,netz,o){const g=klotzHuelle(o),m=new T.InstancedMesh(g,KLOTZ,netz.count);m.instanceMatrix=netz.instanceMatrix;m.frustumCulled=false;R.sz.add(m);R.weg.push(g)}
const HG=new WeakMap(),mitRand=(n,tuch)=>{let g=HG.get(n.geometry);if(!g){if(tuch){g=n.geometry.clone();const p=g.attributes.position,q=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i)-.94;q[i*3]=(x-.42)*.6;q[i*3+1]=y}g.setAttribute('aN',new T.BufferAttribute(q,3))}else g=huelle(n.geometry);HG.set(n.geometry,g)}const m=new T.Mesh(g,tuch?TUCH:DING);n.add(m);return n};
const gruppe=(G,ohne)=>{const l=[];G.traverse(m=>{if(m.isMesh&&!l.includes(m))l.push(m)});for(const m of l)if(m!==ohne)mitRand(m);return G};

// ---------- Gezeichnete Wolken, Flammen, Sterne ----------
// Art 0 Wolke, 1 Stern, 2 Flamme, 3 Punkt, 4 Blitz, 5 Feuerball, der zu Rauch wird. c.a = verbleibendes Leben
const FORM=`varying vec2 u;varying vec4 c;varying float k,sa;uniform sampler2D uK;
float wolke(vec2 p){float w=atan(p.y,p.x);return length(p)-(.70+.13*abs(sin(w*2.5+sa*3.))+.07*abs(sin(w*4.+sa*7.)));}`;
const ECKE=(gr,tiefe)=>`attribute vec4 aP,aC;attribute vec2 aK;varying vec2 u;varying vec4 c;varying float k,sa;void main(){float w=aK.x>1.5&&aK.x<2.5?0.:aK.y,s=sin(w),o=cos(w);u=position.xy*2.4;c=aC;k=aK.x;sa=fract(aK.y*1.7)*6.;vec4 p=viewMatrix*vec4(aP.xyz,1.);p.xy+=mat2(o,s,-s,o)*position.xy*1.2*aP.w;${tiefe}gl_Position=projectionMatrix*p;}`;
function wolken(P,n){const m=P.m.material;if(n==='ziel'||P.cel)return;P.cel=1;
 const neu=new T.ShaderMaterial({uniforms:m.uniforms,alphaToCoverage:true,vertexShader:ECKE(1,''),fragmentShader:FORM+`
void main(){float r=length(u),d;vec3 f=c.rgb;float ab=1.-c.a,n=texture2D(uK,u*.10+sa).b;
 if(k<.5||k>4.5){d=wolke(u);vec2 lu=vec2(-.42,.5);
  if(k>4.5){vec3 h=ab<.10?vec3(1.,.93,.55):ab<.24?vec3(1.,.62,.08):ab<.42?vec3(.93,.22,.03):vec3(.17,.12,.13);vec3 i=ab<.10?vec3(1.):ab<.24?vec3(1.,.90,.35):ab<.42?vec3(1.,.55,.06):vec3(.32,.25,.25);f=mix(h,i,step(r+(n-.5)*.7,.62-ab*.25));if(ab>.42)f=mix(f,i,smoothstep(.02,-.02,length(u-vec2(-.18,.24))-.52));}
  else f=mix(f*.66,f,smoothstep(.02,-.02,length(u-vec2(-.20,.26))-.66));
  if(ab>.5&&n<(ab-.5)*1.25)discard;}
 else if(k<1.5){float w=atan(u.x,u.y),q=.5+.5*cos(w*5.);d=r-mix(.46,.98,pow(q,1.3));f=d>-.13?vec3(.30,.13,.05):mix(f,vec3(1.,.95,.6),step(0.,u.y-u.x*.5));}
 else if(k<2.5){float y=u.y+.25,b=y<0.?length(vec2(u.x,y))-.62:abs(u.x+.10*sin(y*5.+sa))-.62*pow(max(0.,1.-y/1.2),.8);d=b;f=ab<.35?vec3(1.,.62,.06):ab<.7?vec3(.98,.33,.03):vec3(.70,.10,.04);if(b<-.20)f=ab<.35?vec3(1.,.96,.6):vec3(1.,.72,.12);}
 else if(k<3.5){d=r-.9;f=d>-.22?vec3(.24,.13,.05):f;}
 else{float w=atan(u.y,u.x),q=abs(fract(w*1.4324+sa)-.5)*2.;d=r-mix(.50,1.15,pow(q,1.6));f=d<-.28?vec3(1.):vec3(1.,.86,.30);}
 float a=1.-smoothstep(-.5,.5,d/max(fwidth(d),1e-4));if(a<.05)discard;gl_FragColor=vec4(f,a);\n#include <colorspace_fragment>\n}`});
 m.dispose();P.m.material=neu;P.m.renderOrder=1;
 // dunkler Rand: dieselben Wolken, etwas größer und ein Stück weiter hinten, so bleibt nur der Umriss des ganzen Haufens
 const rand=new T.ShaderMaterial({uniforms:m.uniforms,alphaToCoverage:true,vertexShader:ECKE(1,'p.xy+=position.xy*0.;p.xyz+=normalize(p.xyz)*min(.55,aP.w*.5);'),fragmentShader:FORM+`uniform vec3 uF;
void main(){if(k>.5&&k<1.5||k>2.5&&k<3.5)discard;float ab=1.-c.a,d,n=texture2D(uK,u*.10+sa).b;if(k>1.5&&k<2.5){float y=u.y+.25;d=y<0.?length(vec2(u.x,y))-.62:abs(u.x+.10*sin(y*5.+sa))-.62*pow(max(0.,1.-y/1.2),.8);d-=.10;}
 else if(k>3.5&&k<4.5){float w=atan(u.y,u.x),q=abs(fract(w*1.4324+sa)-.5)*2.;d=r_(u)-mix(.50,1.15,pow(q,1.6))-.08;}else{d=wolke(u)-.085;if(ab>.5&&n<(ab-.5)*1.25-.03)discard;}
 float a=1.-smoothstep(-.5,.5,d/max(fwidth(d),1e-4));if(a<.05)discard;gl_FragColor=vec4(k>1.5&&k<2.5||k>3.5&&k<4.5?vec3(.45,.06,.03):mix(c.rgb*.22,vec3(.06,.03,.05),.4),a);\n#include <colorspace_fragment>\n}`.replace('r_(u)','length(u)')});
 const h=new T.InstancedMesh(P.m.geometry,rand,P.max);h.frustumCulled=false;P.rand=h;P.m.parent.add(h);const alt=P.fertig;P.fertig=function(){alt.call(this);h.count=this.n}}
// Bewegung wie bisher; Größe: schnell auf, dann langsam weiter. Das Auflösen macht die Zeichnung selbst
function teile(R,dt){const P=R.staub;P.leer();R.glanz.leer();R.t+=dt;R.teile=R.teile.filter(p=>(p.t+=dt)<p.l);for(const p of R.teile){if(p.g)p.vy-=p.g*dt;else{const k=Math.exp(-dt*2.2);p.vx*=k;p.vz*=k;p.vy*=Math.exp(-dt*.8)}p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.vw)p.w+=p.vw*dt;const q=p.t/p.l,auf=1-Math.pow(1-Math.min(1,q*4),3);
  const s=p.k===2?p.s*1.5*(1-q*.75):p.k===1?p.s*Math.min(1,p.t*9)*(q>.7?(1-q)/.3:1):p.k===4?p.s*(.6+.4*auf):p.k===5?p.s*(.45+.55*auf+q*.25):p.s*(.55+.5*auf)*(p.a<.45?.7:1);P.neu(p.x,p.y,p.z,s,p.f,1-q,p.k,p.w)}}
// Explosion: kurzer Blitz, Feuerbälle, die zu Rauch werden, Funken und eine Staubwelle, die über den Boden davonläuft
function bumm(W,x,y,z,fRauch,fStaub){const R=W.spiel,r=Math.random,m=[1,.7,.45][W.stufe||0],T_=R.teile;T_.push({k:4,x,y,z:z+1,vx:0,vy:0,vz:0,s:5.6,f:fStaub,a:1,w:r()*6,t:0,l:.10});
 for(let i=0;i<Math.round(17*m);i++){const a=r()*7,b=r()*1.9-.55,v=2.5+r()*5.5;T_.push({k:5,x:x+Math.cos(a)*.3,y:Math.max(.4,y+b*.4),z:z+Math.sin(a)*.3,vx:Math.cos(a)*v,vy:b*v*.8+1.6,vz:Math.sin(a)*v,s:1.15+r()*1.15,f:fRauch,a:1,w:r()*6,t:0,l:.75+r()*.65})}
 for(let i=0;i<Math.round(16*m);i++){const a=r()*7,v=6+r()*8;T_.push({k:2,x,y,z,vx:Math.cos(a)*v,vy:4+r()*7,vz:Math.sin(a)*v,s:.2+r()*.22,f:fStaub,a:1,w:0,t:0,l:.45+r()*.4,g:14})}
 const n=Math.round(20*m);for(let i=0;i<n;i++){const a=i/n*PI*2+r()*.2,v=9+r()*2;T_.push({k:0,x:x+Math.cos(a)*.8,y:.3,z:z+Math.sin(a)*.8,vx:Math.cos(a)*v,vy:.35,vz:Math.sin(a)*v,s:.75+r()*.5,f:fStaub,a:.8,w:r()*6,t:0,l:.7+r()*.3})}}
window.TurmsturzCel={an,uni,bau,licht,szene,umriss,mitRand,gruppe,teile,bumm};
})();
