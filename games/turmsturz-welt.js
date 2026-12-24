// Turmsturz: alles, was man sieht. Landschaft, Staub und Splitter kommen aus igel-welt.js, die Werkstoffe aus igel-modelle.js.
// Geschaut wird immer gerade von hinten über das Katapult nach −z, damit das Zielen stimmt.
(function(){
'use strict';
const T=THREE,PI=Math.PI,IW=IgelWelt,IM=IgelModelle,GM=GolfModelle,K=TurmsturzKern,{hex,stoff,Teile,splitter,wuerfel}=IM,{O,sst}=IW;
const V=(a,b,c)=>new T.Vector3(a,b,c),_m=new T.Matrix4(),_q=new T.Quaternion(),_q2=new T.Quaternion(),_p=V(0,0,0),_s=V(1,1,1),_v=V(0,0,0),NULL=new T.Matrix4().makeScale(0,0,0);
const mix=(a,b,t)=>a+(b-a)*t,GOLD=hex(0xffd04a),CREME=hex(0xfff3cf),STAUB=hex(0xe6d8bd),STEINST=hex(0xc9c5bd),RAUCH=hex(0x5d4a3c),GLUT=hex(0xffa23a),EISF=hex(0xd8f3ff),SCHNEE=hex(0xf4faff);
const KATZ=13.9,CEL=window.TurmsturzCel&&TurmsturzCel.an?TurmsturzCel:null; // Standort des Katapults

// ==================== Werkstoffe ====================
// Grundlage ist der Werkstoff der Igelschleuder; dazu kommen Farbunterschiede von Klotz zu Klotz, spürbare Oberfläche und Schatten am Boden.
// Arten wie dort (0 Holz, 1 Stein, 2 Glas, 6 Eisen, 7 Lack) und neu: 10 Dachziegel, 11 warmes Fensterlicht, 12 dunkle Öffnung, 13 Fahnentuch
const uni={uDach:{value:hex(0xb8402a)},uTuch:{value:hex(0xe0a020)},uStein:{value:hex(0xe2c795)},uZeit:{value:0}};
const FARB2=`{float a=vT.x,z=fract(vZ.y*7.31+vT.y*3.7);vec3 q=vG,c=diffuseColor.rgb;
 if(a>.5&&a<1.5){float n1=texture2D(uK,q.xy*.23+q.z*.31).g,n2=texture2D(uK,q.zy*.8+q.x*.7).r,n3=texture2D(uK,q.xz*.11+q.y*.17).b;c=uStein*mix(.74,1.12,smoothstep(.15,.85,n1*.5+n3*.5));c*=.88+.24*n2;c=mix(c,c*vec3(1.12,.96,.80),z*.55);c=mix(c,vec3(.33,.42,.20)*(.7+.6*n2),smoothstep(.60,.80,n3+.16*(1.-smoothstep(0.,1.6,vWY)))*.55);c*=vT.y;}
 else if(a<.5){c=mix(c,c*vec3(1.15,.92,.72),z*.6)*(.92+.2*fract(z*5.3));}
 else if(a>1.5&&a<2.5){vec3 t=z<.34?vec3(.98,.66,.20):z<.67?vec3(.25,.72,.72):vec3(.86,.36,.42);float n=texture2D(uK,q.xy*.35+q.z*.2).b;c=mix(t,vec3(1.),.05+.22*n);}
 else if(a>9.5&&a<10.5){float n=texture2D(uK,q.xy*.9+q.z).g;c=uDach*(.72+.5*n)*vT.y;}
 else if(a>10.5&&a<11.5)c=vec3(1.,.72,.28);
 else if(a>11.5&&a<12.5)c=vec3(.10,.075,.06);
 else if(a>12.5&&a<13.5)c=uTuch*vT.y;
 c*=mix(.55,1.,smoothstep(-.05,.75,vWY));diffuseColor.rgb=c;}`;
// Relief: dieselbe Körnung kippt die Fläche ein wenig, so greift das Licht in Fugen und Maserung
const RELIEF=`#include <normal_fragment_maps>
{float a=vT.x;vec3 q=vG;float h=0.,st=0.;if(a<.5){h=texture2D(uK,vec2(q.x*.16,(q.y+q.z*1.31)*1.5)).g*.6+texture2D(uK,vec2(q.x*.3,(q.y-q.z)*3.1)).r*.4;st=.030;}
 else if(a<1.5){h=texture2D(uK,q.xy*.42+q.z*.37).g*.55+texture2D(uK,q.zy*.9+q.x*.8).r*.3+texture2D(uK,q.xz*.22).b*.5;st=.05;}
 else if(a>9.5&&a<10.5){h=texture2D(uK,q.xy*.9+q.z).g;st=.03;}
 if(st>0.){vec3 p=-vViewPosition,dx=dFdx(p),dy=dFdy(p);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float de=dot(dx,r1);vec3 g=sign(de)*(dFdx(h)*r1+dFdy(h)*r2);normal=normalize(abs(de)*normal-st*g);}}`;
function werkstoff(o,k){const m=stoff(o),alt=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{alt(s,r);Object.assign(s.uniforms,uni);s.fragmentShader=s.fragmentShader.replace('uniform sampler2D uK;','uniform sampler2D uK;uniform vec3 uDach,uTuch,uStein;').replace(' diffuseColor.rgb=c;}',' diffuseColor.rgb=c;}'+FARB2).replace('#include <normal_fragment_maps>',RELIEF).replace('#include <opaque_fragment>','if(vT.x>10.5&&vT.x<11.5)outgoingLight=diffuseColor.rgb*1.15;\n#include <opaque_fragment>')};if(k===3){const v=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{v(s,r);s.fragmentShader=s.fragmentShader.replace('c*=mix(.55,1.,smoothstep(-.05,.75,vWY));','')}}if(CEL){m.userData.bau=1;const v=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{v(s,r);CEL.bau(s,RELIEF)}}m.customProgramCacheKey=()=>(CEL?'cel':'')+'turmbau'+k;return m}
const BAU=werkstoff({},0),EIS=werkstoff({transparent:true,opacity:1},1),BODEN=werkstoff({},3);

// ==================== Klötze ====================
// Faser läuft entlang der längsten Kante: gebaut wird liegend entlang x und dann gedreht
// z = Zier: 'tor', 'fenster', 'zinne', 'fahne'. Nur Aussehen, die Rechnung kennt sie nicht
function klotz(m,w,h,d,a,z){const t=new Teile(),R=wuerfel(1+Math.round(w*97+h*13+d*31)),f=.985;
 const kasten=(l,k,b,art,o)=>{const g=new T.BoxGeometry(l,k,b);return t.add(g,art,Object.assign({ohne:1},o))};
 if(a==='fass'){fassTeile(t,w/2,h);return t.fertig()}
 if(a==='dach'){dachTeile(t,w,h,R);return t.fertig()}
 if(a==='fluegel'){for(const r of[0,1])t.box(w,.16,.1,0,{rz:r*PI/2,z:.02*r,r:.2,hell:.8});
  for(let i=0;i<4;i++){const mm=new T.Matrix4().makeRotationZ(i*PI/2);const s=new Teile();for(let k=0;k<6;k++)s.box(.5,.07,.05,0,{x:.75+k*.3,y:.22,rz:PI/2,ohne:1,hell:1.05});s.box(1.75,.07,.05,0,{x:1.5,y:.45,ohne:1});const tu=new T.BoxGeometry(1.6,.42,.02);s.add(tu,13,{x:1.5,y:.23,z:-.02,ohne:1,hell:1.1});for(const q of s.l){q.applyMatrix4(mm);t.l.push(q)}}
  const n=new T.CylinderGeometry(.2,.2,.3,14);n.rotateX(PI/2);t.add(n,6,{ohne:1});return t.fertig()}
 if(m==='glas'){ // Buntglas in Bleifassung
  t.box(w*f*.94,h*f*.96,d*f*.94,2,{r:.05,ohne:1});const b=Math.min(.09,Math.min(w,h,d)*.2);for(const x of[-1,1])for(const q of[-1,1]){kasten(b,h*f,b,6,{x:x*(w*f-b)/2,z:q*(d*f-b)/2,hell:1.7});kasten(w*f,b,b,6,{y:x*(h*f-b)/2,z:q*(d*f-b)/2,hell:1.7});kasten(b,b,d*f,6,{x:x*(w*f-b)/2,y:q*(h*f-b)/2,hell:1.7})}
  const n=Math.round(Math.max(w,h)/.5);for(let i=1;i<n;i++)for(const q of[-1,1])w>h?kasten(b*.6,h*f,b*.5,6,{x:(i/n-.5)*w,z:q*(d*f*.94)/2,hell:1.7}):kasten(w*f,b*.6,b*.5,6,{y:(i/n-.5)*h,z:q*(d*f*.94)/2,hell:1.7});return t.fertig()}
 if(m==='stein'){
  if(h<=.46&&w>1){ // Deckplatte mit vorspringendem Rand
   const n=Math.max(2,Math.round(w/.95)),b=w*f/n;kasten(w*.96,h*.86,d*.95,1,{hell:.5});for(let i=0;i<n;i++)t.box(b*.972,h*f,d*f,1,{x:(i-(n-1)/2)*b,r:.2,ohne:1,hell:R.z(.9,1.12)});return t.fertig()}
  // Mauerstein: innen Mörtel, außen behauene Quader in wechselnder Breite
  const lx=w>=d,L=lx?w:d,B=lx?d:w,ry=lx?0:PI/2;kasten(w*.965,h*.965,d*.965,1,{hell:.46});let n=Math.max(1,Math.round(L/(h*1.25)));const G=[];let su=0;for(let i=0;i<n;i++){const g=R.z(.8,1.25);G.push(g);su+=g}let x=-L/2;
  for(let i=0;i<n;i++){const b=G[i]/su*L;const two=h>.6&&b>.5&&R()<.3;for(const[y,hh]of two?[[-h/4,h/2],[h/4,h/2]]:[[0,h]]){const cx=x+b/2;t.box(b*f-.022,hh*f-.018,B*(1+.014*R()),1,{ry,x:lx?cx:0,z:lx?0:-cx,y,r:.12,ohne:1,hell:R.z(.86,1.16)})}x+=b}
  if(z==='zinne'){const k=Math.max(1,Math.round(L/.62));for(let i=0;i<k;i++){const cx=((i+.5)/k-.5)*L;t.box(L/k*.56,.3,B*1.02,1,{ry,x:lx?cx:0,z:lx?0:-cx,y:h/2+.14,r:.14,ohne:1,hell:R.z(.95,1.12)})}}
  if(z==='fenster')fenster(t,0,0,d/2,.3,Math.min(.52,h*.8));
  return t.fertig()}
 // Holz
 const mn=Math.min(w,h,d),mx=Math.max(w,h,d),nagel=(x,y,zz,r)=>{const g=new T.SphereGeometry(r||.035,6,4);t.add(g,6,{x,y,z:zz,ohne:1,hell:2})};
 if(mx/mn<1.5&&mn>.7){const b=w*.16,D=.05;t.box(w*.93,h*.93,d*.93,0,{r:.04,hell:.62,ohne:1});
  for(let s=0;s<4;s++){const ry=s*PI/2,br=s%2?d:w,ti=(s%2?w:d)/2-.022,sx=Math.sin(ry),cz=Math.cos(ry);const leg=(l,x,y,rz,hl,k)=>t.box(l,b*(k||1),D,0,{ry,rz,x:sx*ti+cz*x,z:cz*ti-sx*x,y,hell:hl,ohne:1});
   for(const q of[-1,1]){leg(br*f,0,q*(h*f-b)/2,0,1.16);leg(h*f-2*b,q*(br*f-b)/2,0,PI/2,1.05)}leg(Math.hypot(br-2*b,h-2*b)*.98,0,0,Math.atan2(h,br)*(s%2?1:-1),.95)
   // Eisenwinkel und Nägel an den Ecken
   for(const q of[-1,1])for(const e of[-1,1]){const X=q*(br*f/2-b*.62),Y=e*(h*f/2-b*.62);t.box(b*1.5,b*1.5,.03,6,{ry,x:sx*(ti+.026)+cz*X,z:cz*(ti+.026)-sx*X,y:Y,r:.3,ohne:1,hell:1.5});const g=new T.SphereGeometry(.035,6,4);t.add(g,6,{x:sx*(ti+.05)+cz*X,z:cz*(ti+.05)-sx*X,y:Y,ohne:1,hell:2.6})}}
  for(let i=0;i<4;i++)t.box(w*f,.05,d/4*.94,0,{y:h/2-.022,z:(i-1.5)*d/4,hell:1.08,ohne:1,r:.3});return t.fertig()}
 if(h===mn&&d>.8&&w>.8){ // Bohlendecke auf zwei Trägern
  const lx=w>=d,L=lx?w:d,B=lx?d:w,n=Math.max(4,Math.round(L/.34));for(let i=0;i<n;i++){const x=(i-(n-1)/2)*L*f/n;t.box(B*f*R.z(.975,1.01),h*.44,L/n*.93,0,{ry:lx?PI/2:0,x:lx?x:0,z:lx?0:x,y:h*.27,r:.16,hell:R.z(.92,1.16)})}
  for(const s of[-1,1]){t.box(L*f,h*.56,Math.min(.26,B*.2),0,{ry:lx?0:PI/2,z:lx?s*(B*f/2-.13):0,x:lx?0:s*(B*f/2-.13),y:-h*.22,r:.14,hell:.82});for(const e of[-1,1]){const X=e*(L*f/2-.2),Z=s*(B*f/2+.004);t.box(.09,h*.6,.03,6,{ry:lx?0:PI/2,x:lx?X:Z,z:lx?Z:X,y:-h*.2,ohne:1,hell:1.5});if(lx)nagel(X,-h*.2,Z+.02)}}return t.fertig()}
 // Pfosten und Balken mit Eisenbändern
 const L=mx,o=h===mx?{rz:PI/2}:d===mx?{ry:PI/2}:{},A=h===mx?w:h,C=h===mx?d:d===mx?w:d;t.box(L*f,A*f,C*f,0,Object.assign({r:.13},o));
 for(const e of[-1,1]){const x=e*(L/2-Math.min(.2,L*.14));t.box(.1,A*1.035,C*1.035,6,Object.assign({ohne:1,r:.1,hell:1.45,x:h===mx?0:d===mx?0:x,y:h===mx?x:0,z:d===mx?x:0},o));if(h===mx)nagel(0,x,C/2+.02);else if(w===mx)nagel(x,0,C/2+.02)}
 return t.fertig()}
// Rundbogenfenster mit Licht dahinter
function fenster(t,x,y,z,w,h){const bogen=(b,k,e)=>{const s=new T.Shape(),r=b/2;s.moveTo(-r,-k/2);s.lineTo(r,-k/2);s.lineTo(r,k/2-r);s.absarc(0,k/2-r,r,0,PI,false);s.lineTo(-r,-k/2);return new T.ExtrudeGeometry(s,{depth:e,bevelEnabled:false,curveSegments:8})};
 t.add(bogen(w+.16,h+.12,.05),1,{x,y:y+.01,z:z-.012,ohne:1,hell:1.25});t.add(bogen(w,h-.06,.02),11,{x,y:y-.02,z:z+.03,ohne:1});t.add(new T.BoxGeometry(.035,h-.08,.03),12,{x,y:y-.02,z:z+.05,ohne:1});t.add(new T.BoxGeometry(w,.035,.03),12,{x,y:y-.02,z:z+.05,ohne:1})}
// Ziegeldach: Reihen einzelner Ziegel auf vier Flächen, Firstkugel und Fahne
function dachTeile(t,w,h,R){const r=w/Math.SQRT2,g=new T.ConeGeometry(r*.96,h*.97,4,1).toNonIndexed();g.rotateY(PI/4);g.computeVertexNormals();t.add(g,10,{ohne:1,hell:.5,y:-.02});
 const n=Math.max(4,Math.round(Math.hypot(w/2,h)/.27)),nei=Math.atan2(h,w/2);for(let s=0;s<4;s++){const e=new T.Matrix4().makeRotationY(s*PI/2),q=new Teile();for(let i=0;i<n;i++){const u=(i+.5)/n,b=w*(1-u)*1.02,k=Math.max(1,Math.round(b/.27)),y=-h/2+u*h,zz=w/2*(1-u);for(let j=0;j<k;j++){const x=((j+.5+(i%2?.0:.0))/k-.5)*b;q.add(new T.BoxGeometry(b/k*.93,Math.hypot(w/2,h)/n*1.28,.055),10,{x,y,z:zz+.03,rx:-(PI/2-nei)+.09,ohne:1,hell:R.z(.8,1.28)})}}for(const l of q.l){l.applyMatrix4(e);t.l.push(l)}}
 for(let i=0;i<4;i++){const c=PI/4+i*PI/2,x=Math.cos(c)*r,z=Math.sin(c)*r,l=Math.hypot(r,h),q=new T.CylinderGeometry(.055,.055,l*1.01,7);q.rotateZ(PI/2);const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(1,0,0),V(x,-h,z).normalize()),'YXZ');t.add(q,10,{x:x/2,z:z/2,y:.03,rx:e.x,ry:e.y,rz:e.z,ohne:1,hell:.75})}
 t.box(w*1.05,.1,w*1.05,0,{y:-h/2+.05,ohne:1,hell:.7,r:.3});t.add(new T.SphereGeometry(.1,12,8),8,{y:h/2+.02,ohne:1})}
// Welche Zier ein Klotz trägt, ergibt sich aus seinem Platz im Bau
function zier(D){for(const u of D){if(u.m!=='stein'||u.a!=='box'||u.h<.5)continue;const auf=D.some(o=>o!==u&&o.y-o.h/2>u.y&&o.y-o.h/2<u.y+u.h/2+.2&&Math.abs(o.x-u.x)<(o.w+u.w)/2-.1&&Math.abs(o.z-u.z)<(o.d+u.d)/2-.1),vorn=!D.some(o=>o!==u&&o.a==='box'&&Math.abs(o.y-u.y)<.2&&o.z>u.z+.1&&Math.abs(o.x-u.x)<(o.w+u.w)/2-.1);
  if(!auf)u.z0='zinne';else if(vorn&&u.w>.95&&u.d<1&&u.y>1&&Math.round(u.y/u.h)%3===2)u.z0='fenster'}}
function fassTeile(t,r,h){const L=[];for(let i=0;i<=8;i++){const y=i/8-.5;L.push(new T.Vector2(r*(1-.2*4*y*y*.7),y*h))}const g=new T.LatheGeometry([new T.Vector2(0,-h/2),...L,new T.Vector2(0,h/2)],18);t.add(g,7,{ohne:1,streu:0});
 for(const y of[-.36,-.12,.12,.36]){const q=r*(1-.56*y*y)+.012,k=new T.CylinderGeometry(q,q,.07,18,1,true);t.add(k,6,{y:y*h,ohne:1})}
 for(let s=0;s<3;s++){const sh=new T.Shape();for(let i=0;i<16;i++){const w=i/16*PI*2,q=i%2?.1:.2;i?sh.lineTo(Math.cos(w)*q,Math.sin(w)*q):sh.moveTo(q,0)}const k=new T.ExtrudeGeometry(sh,{depth:.02,bevelEnabled:false}),w=s*PI*2/3;t.add(k,8,{ohne:1,ry:w,x:Math.sin(w)*r*.98,z:Math.cos(w)*r*.98})}
 t.stamm(.22,.025,4,{rz:1.2,y:h/2+.07,x:.03,ohne:1})}

// ==================== Geschosse ====================
const GG={};function kugelG(art){if(GG[art])return GG[art];const t=new Teile();if(art==='fass')fassTeile(t,1,2.1);else if(art==='feuer'){t.add(new T.IcosahedronGeometry(.9,2),7,{ohne:1,streu:0,hell:2.6});const R=wuerfel(5),n=new T.IcosahedronGeometry(1,1).attributes.position;for(let i=0;i<n.count;i+=3){const x=(n.getX(i)+n.getX(i+1)+n.getX(i+2))/3,y=(n.getY(i)+n.getY(i+1)+n.getY(i+2))/3,z=(n.getZ(i)+n.getZ(i+1)+n.getZ(i+2))/3,e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,0,1),V(x,y,z).normalize()),'YXZ');t.box(.4*R.z(.85,1.1),.36*R.z(.85,1.1),.2,12,{x:x*.97,y:y*.97,z:z*.97,rx:e.x,ry:e.y,rz:e.z,ohne:1,r:.3})}}else{const g=new T.IcosahedronGeometry(1,3),p=g.attributes.position;if(art!=='kugel')for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),k=.97+.05*Math.sin(a*3.1+1)*Math.cos(c*2.7+2)+.035*Math.sin(b*5+a*2);p.setXYZ(i,a*k,b*k,c*k)}g.computeVertexNormals();if(art==='kugel'){const n=g.attributes.normal;for(let i=0;i<p.count;i++)n.setXYZ(i,p.getX(i),p.getY(i),p.getZ(i))}t.add(g,art==='kugel'?6:1,{ohne:1,streu:0,hell:art==='kugel'?1.25:1.1});if(art==='kugel'){const b=new T.TorusGeometry(1,.07,8,28);b.rotateX(PI/2);t.add(b,6,{ohne:1,hell:2})}}return GG[art]=t.fertig()}
const kugelNetz=art=>{const m=new T.Mesh(kugelG(art),BAU);m.castShadow=true;return CEL?CEL.mitRand(m):m};

// ==================== Fahnen ====================
let _mast=null,_tuch=null;const fahnM=new T.MeshLambertMaterial({color:0xe5261a,emissive:0xb01208,emissiveIntensity:.45,side:T.DoubleSide});
function mastG(){if(_mast)return _mast;const t=new Teile(),p=new T.CylinderGeometry(.035,.045,1.25,8);t.add(p,6,{y:.62,ohne:1,hell:1.9});t.add(new T.SphereGeometry(.085,12,8),8,{y:1.29,ohne:1});return _mast=t.fertig()}
// Tuch mit Welle und Schwalbenschwanz
function tuchG(){if(_tuch)return _tuch;const g=new T.PlaneGeometry(.82,.5,14,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)/.82+.5,v=p.getY(i);let x=u*.82;if(u>.7&&Math.abs(v)<.01)x-=(u-.7)*.75;p.setXYZ(i,x+.03,v+.95-u*.05,Math.sin(u*6.5)*.075*u)}g.computeVertexNormals();return _tuch=g}

// ==================== Katapult ====================
const DREH=.86,ARM=2.12;
function katapult(){const G=new T.Group(),t=new Teile();
 for(const s of[-1,1]){t.box(3,.3,.26,0,{ry:PI/2,x:s*.56,y:.52,r:.12,hell:.95});
  for(const e of[-1,1]){const w=new T.CylinderGeometry(.44,.44,.17,20);w.rotateZ(PI/2);t.add(w,0,{x:s*.84,y:.44,z:e*1.02,mitte:1,hell:.9});const r=new T.TorusGeometry(.43,.05,6,22);r.rotateY(PI/2);t.add(r,6,{x:s*.84,y:.44,z:e*1.02,ohne:1});const n=new T.CylinderGeometry(.11,.11,.26,10);n.rotateZ(PI/2);t.add(n,6,{x:s*.88,y:.44,z:e*1.02,ohne:1,hell:1.4})}
  // Bock: zwei schräge Streben je Seite
  const st=(a,b,r)=>{const d=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length(),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(1,0,0),d.normalize()),'YXZ');t.box(l,r,r,0,{x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,z:(a[2]+b[2])/2,rx:e.x,ry:e.y,rz:e.z,r:.14})};
  st([s*.56,.6,.55],[s*.56,2.02,-.42],.22);st([s*.56,.6,-1.15],[s*.56,2.02,-.42],.2)}
 for(const z of[-1.3,1.3])t.box(1.3,.24,.22,0,{y:.52,z,r:.12});
 t.box(1.5,.24,.24,0,{y:2.05,z:-.44,r:.14});const p=new T.CylinderGeometry(.22,.22,.62,14);p.rotateZ(PI/2);t.add(p,5,{y:2.05,z:-.44,ohne:1,hell:1.3});
 // Seilbündel am Drehpunkt
 for(let i=0;i<7;i++){const r=new T.TorusGeometry(.2,.045,6,16);r.rotateY(PI/2);t.add(r,4,{x:(i-3)*.085,y:DREH,ohne:1})}for(const s of[-1,1]){const n=new T.CylinderGeometry(.27,.27,.14,14);n.rotateZ(PI/2);t.add(n,6,{x:s*.42,y:DREH,ohne:1,hell:1.3})}
 // Beschläge, Winde am Heck und Wimpel an den Böcken
 for(const s of[-1,1]){for(const z of[-1.38,-.55,.55,1.38]){t.box(.3,.34,.05,6,{ry:PI/2,x:s*.7,y:.52,z,r:.2,ohne:1,hell:1.5});for(const q of[-1,1])t.add(new T.SphereGeometry(.035,6,5),6,{x:s*.735,y:.52+q*.1,z,ohne:1,hell:2.4})}
  t.box(.3,.34,.27,6,{x:s*.56,y:2.04,z:-.43,r:.16,ohne:1,hell:1.4});t.add(new T.SphereGeometry(.1,10,8),8,{x:s*.56,y:2.27,z:-.43,ohne:1});t.box(.16,.62,.26,0,{x:s*.56,y:.92,z:1.22,r:.12,hell:.95})}
 const b=new T.Mesh(t.fertig(),BAU);b.castShadow=b.receiveShadow=true;G.add(b);
 const W=new Teile(),tr=new T.CylinderGeometry(.13,.13,.98,14);tr.rotateZ(PI/2);W.add(tr,0,{mitte:1,hell:.85});for(let i=0;i<5;i++){const r=new T.TorusGeometry(.145,.032,6,14);r.rotateY(PI/2);W.add(r,4,{x:(i-2)*.066,ohne:1})}for(const s of[-1,1]){W.box(.06,.62,.07,6,{x:s*.7,ohne:1,hell:1.6});W.box(.06,.07,.62,6,{x:s*.7,ohne:1,hell:1.6});const n=new T.CylinderGeometry(.07,.07,.44,10);n.rotateZ(PI/2);W.add(n,6,{x:s*.58,ohne:1,hell:1.3})}
 const wi=G.winde=new T.Mesh(W.fertig(),BAU);wi.position.set(0,1.1,1.22);wi.castShadow=true;G.add(wi);
 const sg=new T.CylinderGeometry(1,1,1,8,1);sg.rotateZ(PI/2);G.seil=new T.Mesh(new Teile().add(sg,4,{ohne:1,mitte:1,streu:0,hell:1.1}).fertig(),BAU);G.seil.castShadow=true;G.add(G.seil);
 const A=new T.Group();A.position.y=DREH;const u=new Teile();u.box(ARM+.25,.2,.24,0,{rz:PI/2,y:ARM/2-.1,r:.2,hell:1.12});for(const y of[.55,1.2])for(const d of[-.05,.05])u.box(.08,.25,.29,4,{rz:PI/2,y:y+d,r:.4,ohne:1});
 // Löffel
 const l=[];for(let i=0;i<=7;i++){const w=i/7*1.45;l.push(new T.Vector2(Math.sin(w)*.5,-Math.cos(w)*.5))}for(let i=7;i>=0;i--){const w=i/7*1.45;l.push(new T.Vector2(Math.sin(w)*.42,-Math.cos(w)*.42+.02))}const c=new T.LatheGeometry(l,20);c.rotateX(-PI/2);u.add(c,0,{y:ARM+.32,z:-.34,ohne:1,hell:.92,mitte:1});const ri=new T.TorusGeometry(.48,.05,6,22);u.add(ri,6,{y:ARM+.32,z:-.4,ohne:1,hell:1.4});
 const a=new T.Mesh(u.fertig(),BAU);a.castShadow=true;A.add(a);G.add(A);G.arm=A;return CEL?CEL.gruppe(G):G}

// ==================== Bühne ====================
class Welt extends IW.Welt{
 // Ruckelt es trotz kleinster Auflösung weiter, werden erst Staub, Splitter und Gras weniger, dann die Schatten seltener
 messe(ms){const p=this.pr;if(this.takt[1]===59&&ms<=200&&p<=1.001&&(this.takt[0]+ms)/60>23&&(this.stufe||0)<2){this.stufe=(this.stufe||0)+1;this.duenn()}super.messe(ms)}
 duenn(){const R=this.spiel,g=this.stufe||0;if(R&&R.gras)for(const m of R.gras)m.count=Math.round(m.voll*[1,.55,.25][g])}
 _male(R){if(CEL)CEL.uni.uRes.value.set(this.B,this.H);if((this.stufe||0)>1&&this.gross===R&&(this.dritt=(this.dritt||0)+1)%3){const c=this.r.shadowMap;const n=this.bildNr;this.bildNr=0;super._male(R);this.bildNr=n;return}super._male(R)}
 raumT(sc,x0,x1,saat){const R=this.neuerRaum(O[sc],x0,x1,saat,[]);
  // Der Boden bleibt nach vorn eben, dort steht das Katapult
  R.sz.traverse(m=>{const g=m.geometry;if(m.isMesh&&g&&g.attributes.tv&&!m.isInstancedMesh){const p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getZ(i)>-8)p.setY(i,0);g.computeVertexNormals()}});
  const c=R.so.shadow.camera;c.left=-9;c.right=9;c.bottom=-17;c.top=10;c.updateProjectionMatrix();return R}
 baue(L,sim){this.weg(this.spiel);const R=this.spiel=this.raumT(L.sc,-6,6,L.n%97),sz=R.sz;R.L=L;R.sim=sim;
  zier(sim.D);const gr=R.gruppen={};for(const u of sim.D){const k=[u.m,u.a,u.w.toFixed(2),u.h.toFixed(2),u.d.toFixed(2),u.z0].join(),g=gr[k]=gr[k]||{l:[],u};u.gi=g.l.length;g.l.push(u)}
  for(const k in gr){const g=gr[k],o=g.u,q=klotz(o.m,o.w,o.h,o.d,o.a,o.z0);q.setAttribute('zu',new T.InstancedBufferAttribute(new Float32Array(g.l.length*2).map((_,j)=>j%2?(j*.317+o.w*3.1+o.h)%1:0),2));const n=g.netz=new T.InstancedMesh(q,o.m==='glas'?EIS:BAU,g.l.length);n.castShadow=n.receiveShadow=true;n.frustumCulled=false;if(o.m==='glas')n.renderOrder=2;sz.add(n);R.weg.push(q);if(CEL)CEL.umriss(R,n,o)}
  R.kat=katapult();R.kat.position.set(0,0,KATZ);sz.add(R.kat);R.kat.traverse(m=>m.geometry&&R.weg.push(m.geometry));R.arm=1.05;R.armV=0;R.kug=new Map();
  this.lager(R,L);
  // Ziel: Fahnen am Bau, die alle fallen müssen
  R.fahnen=sim.F.map(f=>{const G=new T.Group(),m=new T.Mesh(mastG(),BAU),t=new T.Mesh(tuchG(),fahnM);m.castShadow=t.castShadow=true;if(CEL){CEL.mitRand(m);CEL.mitRand(t,1)}G.add(m,t);G.tuch=t;G.f=f;G.ort=f.v?V(0,-f.u.h/2+.05,f.u.d/2+.06):V(0,f.u.h/2-.04,0);sz.add(G);return G});R.weht=0;
  // Platz für dichten Staub
  R.sz.remove(R.staub.m);R.staub=new R.staub.constructor(sz,560,{});this.stoss=0;
  R.br={};for(const m of['holz','stein','eis']){const q=splitter[m](),n=110,i=new T.InstancedMesh(q,m==='eis'?EIS:BAU,n);q.setAttribute('zu',new T.InstancedBufferAttribute(new Float32Array(n*2).map((_,j)=>j%2?Math.random():0),2));i.castShadow=true;i.frustumCulled=false;i.count=0;sz.add(i);R.br[m]={i,l:[]};R.weg.push(q)}
  const kg=new T.SphereGeometry(1,24,16);R.knall=new T.Mesh(kg,new T.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));R.knall.visible=false;sz.add(R.knall);R.weg.push(kg,R.knall.material);
  // Das Teil, auf das gezielt wird, leuchtet golden
  {const dg=new T.ConeGeometry(Math.SQRT1_2,1,4,1);dg.rotateY(PI/4);R.markG={box:new T.BoxGeometry(1,1,1),dach:dg,fass:new T.CylinderGeometry(.5,.5,1,18)};R.mark=new T.Mesh(R.markG.box,new T.MeshBasicMaterial({color:0xffc53a,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));R.mark.visible=false;R.mark.renderOrder=5;R.mark.frustumCulled=false;sz.add(R.mark);R.weg.push(R.mark.material,...Object.values(R.markG))}
  if(CEL)CEL.szene(R);R.nah=0;this.sofort=true;return R}
 // Fahnen folgen ihrem Stück; eine gefallene wirbelt davon und verschwindet
 fahnenLauf(R,dt,al){R.weht+=dt;for(const G of R.fahnen){const f=G.f,u=f.u;if(f.da){const p=u.p||[u.x,u.y,u.z,...u.q];_q.set(p[3],p[4],p[5],p[6]).slerp(_q2.set(...u.q),al);G.quaternion.copy(_q);G.position.copy(G.ort).applyQuaternion(_q).add(_v.set(mix(p[0],u.x,al),mix(p[1],u.y,al),mix(p[2],u.z,al)))}
   else if(G.visible){if(!G.v){G.v=V((Math.random()-.5)*3,6.5,1.5+Math.random()*2);G.t=0}G.t+=dt;G.v.y-=11*dt;G.position.addScaledVector(G.v,dt);G.rotation.z+=dt*5;G.rotation.x+=dt*2.4;if(G.t>1.1)G.scale.setScalar(Math.max(.001,1-(G.t-1.1)*3));if(G.t>1.42)G.visible=false}
   G.tuch.rotation.y=-.35+Math.sin(R.weht*2.3+G.ort.y+u.x)*.22;G.tuch.scale.y=1+Math.sin(R.weht*5+u.x*2)*.05}}
 // Wiese im Vordergrund: dichtes Gras in Büscheln, Blumen in Gruppen, dazwischen niedergetretene Fahrspuren vom Katapult zum Turm
 wiese(R,L){const A=R.A,sz=R.sz,RD=K.wuerfel(L.n*7+3),stoff=R.wieseM=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});stoff.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};R.weg.push(stoff); // Halme von beiden Seiten gleich hell
  const form=(P,F)=>{const g=new T.BufferGeometry(),n=[];for(let i=0;i<P.length;i+=3)n.push(0,1,0);g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(F,3));return g};
  const halm=(P,F,x,z,h,b,nx,nz,u,o)=>{P.push(x-b,0,z,x+b,0,z,x+nx,h,z+nz);F.push(u,u,u,u,u,u,o,o,o*.92)};
  const frei=(x,z)=>!(Math.abs(x)<1.35&&z>11.5&&z<16.3)&&!(Math.abs(x)<Math.max(2.2,L.bx+.9)&&z<L.bz+1.2&&z>-4)&&!(z<12.5&&z>L.bz+1&&Math.abs(Math.abs(x+Math.sin(z*.5)*.12)-.78)<.2);
  const setz=(g,l)=>{const m=new T.InstancedMesh(g,stoff,l.length),C=new T.Color();l.forEach(([x,z,k,c],i)=>{m.setMatrixAt(i,_m.compose(_p.set(x,-.02,z),_q.setFromAxisAngle(V(0,1,0),RD()*6.28),_s.set(k,k*RD.z(.8,1.25),k)));m.setColorAt(i,C.copy(c))});m.frustumCulled=false;m.receiveShadow=true;m.voll=l.length;(R.gras=R.gras||[]).push(m);sz.add(m);R.weg.push(g)};
  // Fahrspuren: zwei weiche Bänder aus Erde
  {const P=[],F=[],e=hex(A.schnee?0xdfe9f2:0xa9865a),w=hex(A.a).lerp(e,.4),q=(x,z,c)=>{P.push(x,.012,z);F.push(c.r,c.g,c.b)};for(const s of[-1,1])for(let z=L.bz+1.3;z<12.4;z+=.5){const xa=s*.78-Math.sin(z*.5)*.12,xb=s*.78-Math.sin((z+.5)*.5)*.12,b=.17+.04*Math.sin(z*2.3+s),d=.17+.04*Math.sin((z+.5)*2.3+s);q(xa-b,z,w);q(xa+b,z,w);q(xb-d,z+.5,w);q(xa+b,z,w);q(xb+d,z+.5,w);q(xb-d,z+.5,w)}const g=form(P,F),m=new T.Mesh(g,stoff);m.receiveShadow=true;sz.add(m);R.weg.push(g)}
  if(!A.schnee){const P=[],F=[];for(let i=0;i<9;i++){const w=i*2.4,r=.03+.09*(i/9);halm(P,F,Math.cos(w)*r,Math.sin(w)*r,.17+.13*((i*5)%4)/3,.02,Math.cos(w)*.1,Math.sin(w)*.1,.78,1.22)}const a=hex(A.a),b=hex(A.b),l=[];
   for(let i=0;i<2600&&l.length<1150;i++){const x=RD.z(-9,9),z=RD.z(L.bz+.6,24);if(!frei(x,z)||Math.sin(x*1.3+L.n)+Math.sin(z*1.1+x*.4)<RD.z(-1.6,.9))continue;l.push([x,z,RD.z(.7,1.35),a.clone().lerp(b,RD()).multiplyScalar(RD.z(.92,1.12))])}setz(form(P,F),l)}
  // Blumen: Stiel, fünf Blätter, gelbe Mitte
  {const P=[],F=[],bl=(x,z,h,k)=>{halm(P,F,x,z,h,.012,0,0,.35,.5);for(let i=0;i<5;i++){const w=i/5*6.283,v=w+.55,u=w-.55,r=.075*k;P.push(x,h,z,x+Math.cos(u)*r*.8,h+.012,z+Math.sin(u)*r*.8,x+Math.cos(w)*r*1.25,h+.022,z+Math.sin(w)*r*1.25,x,h,z,x+Math.cos(w)*r*1.25,h+.022,z+Math.sin(w)*r*1.25,x+Math.cos(v)*r*.8,h+.012,z+Math.sin(v)*r*.8);for(let j=0;j<6;j++)F.push(1,1,1)}for(let i=0;i<4;i++){const w=i/4*6.283,v=w+1.571,r=.026*k;P.push(x,h+.03,z,x+Math.cos(w)*r,h+.028,z+Math.sin(w)*r,x+Math.cos(v)*r,h+.028,z+Math.sin(v)*r);for(let j=0;j<3;j++)F.push(1,.72,.12)}};bl(0,0,.24,1.15);bl(.16,.08,.18,.95);bl(-.1,.14,.2,1);
   const f=[[0xffffff,0xffd23c,0xff7d9c],[0xffffff,0xffa8d0,0xc79bff],[0xffc23c,0xff8a3c,0xffffff],[0xffffff,0xffe06a,0x9fc4ff],[0xffb0dc,0xffffff,0xffd86a]][L.sc%5].map(hex),l=[];if(!A.schnee)for(let n=0;n<26;n++){const cx=RD.z(-7,7),cz=RD.z(L.bz+2,22),c=RD.aus(f),k=RD.i(3,8);for(let i=0;i<k;i++){const x=cx+RD.z(-.8,.8),z=cz+RD.z(-.8,.8);if(frei(x,z))l.push([x,z,RD.z(.8,1.25),c])}}if(l.length)setz(form(P,F),l)}}
 // Gepflasterter Platz unter dem Turm, dahinter Palisade
 lager(R,L){const sz=R.sz,X=Math.max(2.2,L.bx+.9),Z1=L.bz+1.1,Z0=Math.min(-1.8,L.bh-1.1),RD=wuerfel(L.n*3+5);uni.uDach.value.setHex([0xc2432a,0x2f7f86,0xb4502c,0x3f6fa8,0x8c3560,0xb8402a][L.w]);uni.uTuch.value.setHex([0xf0b32a,0xf0b32a,0xe9e2cf,0xe2483d,0xf0b32a,0x3f8fd6][L.w]);uni.uStein.value.setHex([0xe2c795,0xe6d4b4,0xcfc3b0,0xdcbc8c,0xd9c0a4,0xddc9a4][L.w]);
  const st=[],t=new Teile();for(let z=Z0;z<Z1;z+=.52)for(let x=-X;x<X;x+=.62){const a=x/X,b=(z-(Z0+Z1)/2)/((Z1-Z0)/2);if(a*a*a*a+b*b*b*b>.8+RD()*.35)continue;st.push([x+RD.z(-.07,.07)+(Math.round(z/.52)%2)*.3,z+RD.z(-.05,.05),RD.z(.8,1.1),RD.z(-.25,.25)])}
  const g=new Teile().box(.58,.16,.48,1,{r:.4,ohne:1,hell:.82}).fertig();g.setAttribute('zu',new T.InstancedBufferAttribute(new Float32Array(st.length*2).map((_,j)=>j%2?RD():0),2));const p=new T.InstancedMesh(g,BODEN,st.length);st.forEach(([x,z,k,w],i)=>p.setMatrixAt(i,_m.compose(_p.set(x,-.062,z),_q.setFromAxisAngle(V(0,1,0),w),_s.set(k,1,k))));p.receiveShadow=true;p.frustumCulled=false;sz.add(p);R.weg.push(g);
  // Palisade im Bogen
  for(let i=0;i<46;i++){const w=(i/45-.5)*2.1,x=Math.sin(w)*13.5,z=2.4-Math.cos(w)*12.4;if(Math.abs(x)<1.2)continue;const h=RD.z(1.35,1.75),q=new T.CylinderGeometry(.17,.19,h,8);q.rotateZ(PI/2);t.add(q,3,{rz:PI/2,x,y:h/2-.1,z,mitte:1,hell:1.5});const k=new T.ConeGeometry(.17,.34,8);t.add(k,0,{x,y:h+.06,z,ohne:1,hell:1.15})}
  this.wiese(R,L);this.duenn();
  const mm=new T.Mesh(t.fertig(),BAU);mm.castShadow=mm.receiveShadow=true;sz.add(mm);R.weg.push(mm.geometry)}
 // Splitter im Raum: u = zerstörter Klotz
 splittern(u,n,f){n=Math.ceil(n*[1,.6,.35][this.stufe||0]);const R=this.spiel,B=R.br[u.m==='glas'?'eis':u.m==='stein'?'stein':'holz'],r=Math.random,l=u.b?_q.set(u.q[0],u.q[1],u.q[2],u.q[3]):_q.identity(),k=u.v||[0,0,0];for(let i=0;i<n;i++){if(B.l.length>=110)B.l.shift();_v.set((r()-.5)*(u.w||.4),(r()-.5)*(u.h||.4),(r()-.5)*(u.d||.4)).applyQuaternion(l);const a=r()*7,v=(1+r()*4)*f;B.l.push({x:u.x+_v.x,y:u.y+_v.y,z:u.z+_v.z,vx:Math.cos(a)*v+k[0]*.25,vy:1.5+r()*3.5*f,vz:Math.sin(a)*v+k[2]*.25,g:f>.8?.14+r()*.3:.05+r()*.1,ax:V(r()-.5,r()-.5,r()-.5).normalize(),w:r()*6,vw:(r()-.5)*18,t:0,l:1.4+r()*1})}}
 staub(x,y,z,r,o){o=o||{};const R=this.spiel;if(R.teile.length>470)return;const n=Math.ceil((o.n||4)*[1,.6,.35][this.stufe||0]);for(let i=0;i<n;i++){const a=Math.random()*7,v=(o.v||1)*(.5+Math.random());R.teile.push({k:0,x:x+Math.cos(a)*r*.5,y:Math.max(.15,y+(Math.random()-.5)*r*.5),z:z+Math.sin(a)*r*.5,vx:Math.cos(a)*v,vy:.3+Math.random()*.7+(o.vy||0),vz:Math.sin(a)*v,s:r*(.6+Math.random()*.6),f:o.f||(R.A.schnee?SCHNEE:STAUB),a:o.a||.55,w:Math.random()*6,t:0,l:(o.l||.8)+Math.random()*.7})}}
 _teile(R,dt){CEL&&R.staub.cel?CEL.teile(R,dt):super._teile(R,dt)}
 bumm(x,y,z){const R=this.spiel;if(CEL)return CEL.bumm(this,x,y,z,RAUCH,R.A.schnee?SCHNEE:STAUB);R.knall.position.set(x,y,z);R.kt=.0001;for(let i=0;i<34;i++){const a=Math.random()*7,b=Math.random()*3-1,v=4+Math.random()*9;R.teile.push({k:2,x,y,z,vx:Math.cos(a)*v,vy:b*v*.6+3,vz:Math.sin(a)*v,s:.42,f:GLUT,a:1,w:0,t:0,l:.4+Math.random()*.5,g:9})}this.staub(x,y,z,1.9,{n:12,v:3,f:RAUCH,a:.7,l:1});this.staub(x,y,z,1.3,{n:7,v:1.8,f:GLUT,a:.85})}
 sternregen(x,y,z,n){const R=this.spiel;for(let i=0;i<n;i++){const a=Math.random()*7,v=1.5+Math.random()*3.5;R.teile.push({k:1,x,y,z,vx:Math.cos(a)*v,vy:3+Math.random()*5,vz:Math.sin(a)*v,s:.26+Math.random()*.22,f:GOLD,a:1,w:Math.random()*6,vw:3,t:0,l:1.2+Math.random()*.7,g:8})}}

 // Kamera: hoch über der linken Schulter des Katapults, mit langer Brennweite. So steht der Turm frei, man sieht vorn und hinten,
 // und das Katapult bleibt klein unten links. nah 0…1 rückt an den Turm heran, dreh 1…0 ist der Schwenk zum Levelstart
 blick(rand,dt,nah,tempo,zug,dreh,kino,kt){const L=this.spiel.L,q=this.B/this.H,breit=q>1.1,yaw=breit?-.52:-.2,pit=breit?.27:.34,X=L.bx+.45,h=Math.max(L.top,5)+1.2,hin=Math.min(-1.2,L.bh-.3);this.cam.fov=q<.6?29:q<1.2?24:22;
  const P=[];for(const x of[-X,X])for(const z of[hin,L.bz+.5])for(const y of[0,h])P.push([x,y,z]);const kat=[];for(const x of[-1.1,1.1])for(const y of[.1,2.6])for(const z of[KATZ-1.6,KATZ+1.6])kat.push([x,y,z]);kat.push([-.6,.7,KATZ+2.3],[.6,.7,KATZ+2.3]);
  const a=this.lage(P.concat(kat),yaw,pit,[rand[0],rand[1],Math.max(rand[2],this.H*(breit?.2:.31)),rand[3]],this.cam.fov),w=dreh||0,k=Math.max(w*.95,nah*.85+(zug||0)*.1*(1-nah));
  if(k>0){const b=this.lage(P,yaw*.8-w*.42,pit*(.8-w*.25),[rand[0]*.9,8,this.H*.14,8],this.cam.fov);for(const n of['x','y','z','yaw','pit'])a[n]=mix(a[n],b[n],k)}
  if(kino>.001){const x=L.bx*.95,b=this.lage([[-x,.1,L.bh*.6],[x,.1,L.bz],[-x,L.top*.97,L.bz],[x,L.top*.97,L.bh*.6]],-.86+kt*.17,.07+kt*.012,[this.H*.1,0,this.H*.12,0],this.cam.fov);for(const n of['x','y','z','yaw','pit'])a[n]=mix(a[n],b[n],kino);tempo=14}
  this.kamera(a,dt,tempo||3.2);this.stoss*=Math.exp(-dt*6);if(Math.abs(this.stoss)>.002){this.cam.fov*=1-.13*this.stoss;this.cam.updateProjectionMatrix()}}

 // Brennende Balken und die Feuerkugel im Löffel
 flammen(R,dt){const r=Math.random,f=(x,y,z,s,v)=>{if(R.teile.length>440)return;R.teile.push({k:2,x,y,z,vx:(r()-.5)*.5,vy:1.1+r()*1.7*(v||1),vz:(r()-.5)*.5,s,f:GLUT,a:.95,w:0,t:0,l:.35+r()*.3,g:-1})};if(dt<=0)return;
  for(const u of R.sim.D){if(!u.brand||u.tot)continue;const n=2+Math.min(3,u.w*u.d);for(let i=0;i<n;i++)if(r()<.55){_v.set((r()-.5)*u.w,(r()-.5)*u.h,(r()-.5)*u.d).applyQuaternion(_q.set(...u.q));f(u.x+_v.x,u.y+_v.y+.1,u.z+_v.z,.2+r()*.26)}if(r()<.12)R.teile.push({k:0,x:u.x,y:u.y+u.h/2,z:u.z,vx:.3,vy:1.6,vz:0,s:.55,f:RAUCH,a:.4,w:r()*6,t:0,l:1.2})}
  if(R.ladArt==='feuer'&&R.lad&&r()<.8){R.lad.getWorldPosition(_v);f(_v.x+(r()-.5)*.4,_v.y+.25,_v.z+(r()-.5)*.4,.2+r()*.16,.7)}}

 // e: {al, art (im Löffel), zug 0…1, ziel [x,h]|null, tipp [x,h]|null, linieOk}
 zeige(e,dt){const R=this.spiel,al=e.al,sim=R.sim,le=(a,b)=>a+(b-a)*al;
  for(const k in R.gruppen){const g=R.gruppen[k];g.l.forEach((u,i)=>{if(u.tot){if(!u.fort){u.fort=1;g.netz.setMatrixAt(i,NULL)}return}const p=u.p;if(!p)g.netz.setMatrixAt(i,_m.compose(_p.set(u.x,u.y,u.z),_q.set(...u.q),_s.set(1,1,1)));else g.netz.setMatrixAt(i,_m.compose(_p.set(le(p[0],u.x),le(p[1],u.y),le(p[2],u.z)),_q.set(p[3],p[4],p[5],p[6]).slerp(_q2.set(...u.q),al),_s.set(1,1,1)))});g.netz.instanceMatrix.needsUpdate=true}
  for(const u of sim.K){let n=R.kug.get(u);if(u.tot){if(n){R.sz.remove(n);R.kug.delete(u)}continue}if(!n){n=kugelNetz(u.art);n.scale.setScalar(u.r);R.kug.set(u,n);R.sz.add(n)}const p=u.p||[u.x,u.y,u.z,...u.q];n.position.set(le(p[0],u.x),le(p[1],u.y),le(p[2],u.z));n.quaternion.set(p[3],p[4],p[5],p[6]).slerp(_q2.set(...u.q),al);
   if(!u.traf&&Math.random()<.8)R.teile.push({k:0,x:n.position.x,y:n.position.y,z:n.position.z+.2,vx:0,vy:.1,vz:0,s:u.r*.9,f:u.knall||u.feuer?RAUCH:CREME,a:.32,w:Math.random()*6,t:0,l:.45});if(u.knall||u.feuer)for(let i=0;i<(u.feuer?3:1);i++)R.teile.push({k:2,x:n.position.x+(Math.random()-.5)*u.r,y:n.position.y+(u.feuer?(Math.random()-.5)*u.r:u.r),z:n.position.z,vx:(Math.random()-.5)*2,vy:1+Math.random()*2,vz:Math.random()*3,s:u.feuer?.34:.2,f:GLUT,a:1,w:0,t:0,l:.3,g:u.feuer?-2:4})}
  // Katapult: dreht sich zum Ziel, der Arm folgt dem Zug und schnellt nach vorn
  const zi=e.ziel?-Math.atan2(e.ziel[0],KATZ):0;R.kat.rotation.y+=(zi-R.kat.rotation.y)*Math.min(1,dt*12);
  if(e.wurfT<.5){const t=e.wurfT;R.arm=t<.09?mix(R.arm0||1.4,-.02,(t/.09)**1.6):-.02+Math.exp(-(t-.09)*7)*Math.sin((t-.09)*38)*.22}else{const z=e.art?1.02+.42*(e.zug||0):.5;R.arm+=(z-R.arm)*Math.min(1,dt*(e.ziel?16:3.5));R.arm0=R.arm}
  const zg=e.zug||0,zi2=zg>.8?(zg-.8)*.09:0;R.kat.arm.rotation.x=R.arm+(Math.random()-.5)*zi2;
  {const t=e.wurfT,rs=t>.07&&t<.75?Math.exp(-(t-.07)*5):0,s=Math.sin((t-.07)*20);R.kat.position.set((Math.random()-.5)*zi2*.35,Math.max(0,rs*.3*s),KATZ+rs*.34*Math.abs(s)+zg*.12);R.kat.rotation.x=-rs*.10*s+zg*.03;R.kat.scale.set(1+zg*.02,1-zg*.035,1)}
  // Seil von der Winde zum Arm
  {const S=R.kat.seil,l=ARM*.8,ax=Math.cos(R.arm)*l+DREH,az=Math.sin(R.arm)*l,an=!!e.art;S.visible=an;R.wz=(R.wz||0)+(((R.zugAlt||0)-zg)*-9-0);R.zugAlt=zg;R.kat.winde.rotation.x=R.wz;if(an){const A=_v.set(0,1.1,1.1),dx=ax-A.y,dz=az-A.z,L2=Math.hypot(dx,dz);S.position.set(0,(ax+A.y)/2,(az+A.z)/2);S.quaternion.setFromUnitVectors(V(1,0,0),V(0,dx/L2,dz/L2));const d=.052-.014*zg;S.scale.set(L2,d,d)}}
  if(R.ladArt!==e.art){R.ladArt=e.art;if(R.lad)R.kat.arm.remove(R.lad);R.lad=null;if(e.art){const g=K.GESCHOSS[e.art],G=R.lad=new T.Group();for(let i=0;i<g.n;i++){const n=kugelNetz(e.art);n.scale.setScalar(Math.min(g.r,.46)*(g.n>1?.85:1));if(e.art==='fass')n.rotation.x=-1.15;if(g.n>1)n.position.set((i-1)*.27,i===1?.22:-.1,0);G.add(n)}G.position.set(0,ARM+.32,-.5);G.plop=0;R.kat.arm.add(G)}}
  if(R.lad){R.lad.plop=Math.min(1,R.lad.plop+dt*4);const q=R.lad.plop;R.lad.scale.setScalar(q<1?1.15*Math.sin(q*PI*.62):1)}
  // Flugbahn: wandernde Lichter bis zum ersten Treffer
  const Z=R.ziel;Z.leer();R.tr=null;const bahn=(x,h,f,gr,an)=>{const v=K.wurf(x,h,e.art||'stein'),lauf=(R.t*1.4)%1;let i=0;for(let t=.06+lauf*.045;t<3;t+=.045,i++){const px=K.AB.x+v.x*t,py=K.AB.y+v.y*t-K.G*t*t/2,pz=K.AB.z+v.z*t;if(py<.1)break;const tr=e.trifft&&e.trifft(px,py,pz);Z.neu(px,py,pz,(tr?.5+.08*Math.sin(R.t*9):.27*gr),f,tr?1:.95,tr?1:3,tr?R.t:0);if(tr){if(an)R.tr=tr;break}}};
  if(e.tipp)bahn(e.tipp[0],e.tipp[1],GOLD,1.15);if(e.ziel)bahn(e.ziel[0],e.ziel[1],CREME,1.15,1);Z.fertig();
  {const M=R.mark,u=R.tr;R.ma=(R.ma||0)+((u?1:0)-(R.ma||0))*Math.min(1,dt*14);M.visible=R.ma>.02;if(u){M.geometry=R.markG[u.a==='dach'?'dach':u.a==='fass'?'fass':'box'];M.position.set(u.x,u.y,u.z);M.quaternion.set(...u.q);M.scale.set(u.w*1.05+.05,u.h*1.05+.05,(u.d||.2)*1.05+.05)}M.material.opacity=R.ma*(.34+.1*Math.sin(R.t*8))}
  this.flammen(R,dt)
  this.fahnenLauf(R,dt,al);
  this._bruch(R,dt);this._teile(R,dt);R.staub.fertig();R.glanz.fertig();this._male(R)}
}
window.TurmsturzWelt={Welt,BAU,klotz,katapult,kugelNetz,geht:IW.geht,KATZ};
})();
// ---------- Startbild: Der Name steht auf Kisten und Steinen, die in die Landschaft fallen ----------
Object.assign(TurmsturzWelt.Welt.prototype,{
 titelT(sc){const T=THREE,{hex}=IgelModelle,{BAU}=TurmsturzWelt,PI=Math.PI;this.weg(this.start);const R=this.start=this.raumT(sc,-6,6,sc+40),sz=R.sz;R.st=[];
  const buch=(b,g,farbe,saum)=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.font='800 200px Spielschrift,serif';x.textAlign='center';x.lineJoin='round';const m=x.measureText(b),y=128+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;x.lineWidth=34;x.strokeStyle=saum;x.strokeText(b,128,y);x.fillStyle=farbe;x.fillText(b,128,y);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const mt=new T.MeshLambertMaterial({map:t,transparent:true,emissive:hex(farbe),emissiveMap:t,emissiveIntensity:.25});R.weg.push(t,mt);const n=new T.Mesh(new T.PlaneGeometry(g,g),mt);R.weg.push(n.geometry);return n};
  const teil=(m,w,h,d,a,x,y,v,b,f,s,dr)=>{const G=new T.Group(),n=new T.Mesh(TurmsturzWelt.klotz(m,w,h,d,a),BAU);n.castShadow=n.receiveShadow=true;G.add(n);R.weg.push(n.geometry);if(b){const q=buch(b,Math.min(w,h)*.94,f,s);n.geometry.computeBoundingBox();q.position.z=n.geometry.boundingBox.max.z+.012;G.add(q)}G.position.set(x,-50,0);sz.add(G);R.st.push({G,x,y,v,r0:dr||0,dr:Math.sin(x*7+y)*.6})};
  const k=1.2;[...'Sturz'].forEach((b,i)=>teil('stein',k,k,k,'box',(i-2)*k*1.02,k/2,.1+Math.abs(i-2)*.06,b,'#ffffff','#26242c'));
  teil('holz',k*5.3,.28,1.4,'box',0,k+.14,.5);[...'Turm'].forEach((b,i)=>teil('holz',k,k,k,'box',(i-1.5)*k*1.04,k+.28+k/2,.7+i*.1,b,'#fff3d4','#4a1e08',[0,.03,-.02,.06][i]));
  teil('dach',1.5,1.1,1.5,'dach',-1.5*k*1.04,2*k+.28+.55,1.35);
  R.top=2*k+.28;R.kg=TurmsturzWelt.kugelNetz('stein');R.kg.scale.setScalar(.5);sz.add(R.kg);R.bt=0;this.sofort=true;return R},
 titelBildT(dt,rand,ruhig){const PI=Math.PI,R=this.start;if(!R)return;R.bt+=dt;const t=ruhig?99:R.bt,mix=(a,b,u)=>a+(b-a)*u,hu=u=>{u=Math.max(0,Math.min(1,u));return u<.62?(u/.62)**2:1-.05*Math.sin((u-.62)/.38*PI)};
  for(const s of R.st){const u=hu((t-s.v)/.5);if(t<s.v){s.G.position.y=-50;continue}s.G.position.y=s.y+(1-u)*8;s.G.rotation.z=s.r0+(1-u)*s.dr;if(u>=.62&&!s.da){s.da=1;if(!ruhig)for(let i=0;i<4;i++)R.teile.push({k:0,x:s.x+(Math.random()-.5)*.9,y:s.y-.4,z:.9,vx:(Math.random()-.5)*2.4,vy:.4,vz:.7,s:.5,f:new THREE.Color(R.A.schnee?0xf4faff:0xe6d8bd),a:.6,w:Math.random()*6,t:0,l:.8})}}
  const u=Math.max(0,Math.min(1,(t-1.7)/.7)),x=mix(6,1.45*1.25,u),y=mix(4,R.top+.5,u)+Math.sin(u*PI)*1.4;R.kg.position.set(x,y,.1);R.kg.rotation.set(0,0,(1-u)*8);
  const q=3.35,P=[];for(const X of[-q,q])for(const Y of[0,R.top+1.25])P.push([X,Y,.8]);this.cam.fov=30;this.kamera(this.lage(P,Math.sin(t*.23)*.06,.12,rand,30),dt,3);this._teile(R,dt);R.staub.fertig();R.glanz.fertig();this._male(R)}});
