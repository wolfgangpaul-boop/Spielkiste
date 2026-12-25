// Zwei Burgen, Figuren und Bauteile: gezeichneter Look mit Lichtstufen und Tuscherand, Beine und Waffen bewegt der Shader.
(function(){
'use strict';
const T=THREE,PI=Math.PI,F=h=>new T.Color(h);
const uni={uRes:{value:new T.Vector2(400,800)},uPx:{value:1.6}};
// ---------- Baukasten: Teile einfärben, versetzen, zusammenlegen ----------
// g = [Art, Drehpunkt x, Drehpunkt y]: 1/2 Beine, 3 Speer, 4/5 Pferdebeine, 6 Bogenarm, 7 Lanze, 8 Katapultarm
const E=new T.Euler(),Q=new T.Quaternion(),M=new T.Matrix4();
function teil(geo,farbe,p,r,s,g){geo=geo.index?geo.toNonIndexed():geo;const k=new T.BufferGeometry();
 M.compose(new T.Vector3(...p),Q.setFromEuler(E.set(...(r||[0,0,0]))),new T.Vector3(...(s||[1,1,1])));
 k.setAttribute('position',geo.attributes.position.clone());k.setAttribute('normal',geo.attributes.normal.clone());k.applyMatrix4(M);
 const n=k.attributes.position.count,c=F(farbe),C=new Float32Array(n*3),G=new Float32Array(n*3),A=new Float32Array(n*3),po=k.attributes.position,no=k.attributes.normal,m=new Map();
 for(let i=0;i<n;i++){C.set([c.r,c.g,c.b],i*3);if(g)G.set(g,i*3);const key=[po.getX(i),po.getY(i),po.getZ(i)].map(v=>Math.round(v*200)).join();let e=m.get(key);if(!e)m.set(key,e=[0,0,0]);e[0]+=no.getX(i);e[1]+=no.getY(i);e[2]+=no.getZ(i)}
 for(let i=0;i<n;i++){const e=m.get([po.getX(i),po.getY(i),po.getZ(i)].map(v=>Math.round(v*200)).join()),l=Math.hypot(...e)||1;A.set([e[0]/l,e[1]/l,e[2]/l],i*3)}
 k.setAttribute('color',new T.BufferAttribute(C,3));k.setAttribute('aG',new T.BufferAttribute(G,3));k.setAttribute('aN',new T.BufferAttribute(A,3));return k}
const kugel=(r,a=10,b=7)=>new T.SphereGeometry(r,r<.13?5:r<.3?Math.min(a,7):Math.min(a,11),r<.13?4:r<.3?5:Math.min(b,8)),zyl=(a,b,h,n=8)=>new T.CylinderGeometry(a,b,h,n),kiste=(x,y,z)=>new T.BoxGeometry(x,y,z),kegel=(r,h,n=8)=>new T.ConeGeometry(r,h,n),halb=r=>new T.SphereGeometry(r,10,5,0,PI*2,0,PI*.55);
const TEAM=[{f:0x2c63cf,d:0x1b3d8c,h:0xfff1d2},{f:0xcf3340,d:0x86182a,h:0xfff1d2}],HAUT=0xf6c39a,STAHL=0xc9d3e0,STAHLD=0x8d9bb0,GOLD=0xffc743,GOLDD=0xd98f1c,HOLZ=0xa36a38,LEDER=0x6b4227,DUNKEL=0x33242c;
// Profile immer von unten nach oben, sonst zeigen die Flächen nach innen. Eckenzahl knapp, es stehen bis zu 80 Figuren im Bild
const dreh=(P,n=10)=>{if(P[0][1]>P[P.length-1][1])P=P.slice().reverse();return new T.LatheGeometry(P.map(p=>new T.Vector2(p[0],p[1])),Math.min(n,11))},rund=(x,y,z,r)=>new T.RoundedBoxGeometry(x,y,z,1,r),kapsel=(r,l)=>new T.CapsuleGeometry(r,l,2,6);
// Glied zwischen zwei Punkten
const U=new T.Vector3(0,1,0);
function glied(a,b,r,farbe,g){const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),l=d.length(),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(U,d.normalize()));return teil(kapsel(r,l),farbe,A.add(B).multiplyScalar(.5).toArray(),[e.x,e.y,e.z],null,g)}
// Wappenschild: oben gerade, unten spitz, mit hellem Rand und Kreuz
function schild(L,t,lv,p,r,k){const c=TEAM[t],form=q=>{const h=new T.Shape();h.moveTo(-.55*q,.6*q);h.quadraticCurveTo(0,.74*q,.55*q,.6*q);h.quadraticCurveTo(.6*q,-.3*q,0,-.85*q);h.quadraticCurveTo(-.6*q,-.3*q,-.55*q,.6*q);return h},g=(q,d)=>new T.ExtrudeGeometry(form(q),{depth:d,bevelEnabled:false,curveSegments:5});
 const rand=lv>2?GOLD:lv>1?STAHL:c.h,M=new T.Matrix4().compose(new T.Vector3(...p),new T.Quaternion().setFromEuler(new T.Euler(...r)),new T.Vector3(k,k,k));
 for(const q of[teil(g(1.12,.1),rand,[0,0,-.05]),teil(g(.94,.1),c.f,[0,0,0]),teil(rund(.16,1,.08,.03),c.h,[0,-.02,.1]),teil(rund(.74,.16,.08,.03),c.h,[0,.18,.1])]){q.applyMatrix4(M);const n=q.attributes.aN;const v=new T.Vector3();for(let i=0;i<n.count;i++){v.fromBufferAttribute(n,i).transformDirection(M);n.setXYZ(i,v.x,v.y,v.z)}L.push(q)}}
// Leib: ausgestellter Waffenrock mit hellem Saum, Gürtel, Schultern, Umhang
function rumpf(L,t,lv,y,bein){const c=TEAM[t];
 if(bein)for(const s of[-1,1]){const g=[s>0?1:2,0,.85];L.push(teil(kapsel(.17,.42),DUNKEL,[0,.5,s*.24],null,null,g),teil(rund(.5,.28,.34,.11),LEDER,[.08,.14,s*.24],null,null,g))}
 L.push(teil(dreh([[.0,0],[.66,0],[.68,.1],[.58,.16]]),c.h,[0,y,0]),teil(dreh([[.63,.12],[.47,.55],[.5,.85],[.42,1.08],[.2,1.18],[0,1.2]]),c.f,[0,y,0]),teil(dreh([[.5,0],[.535,.03],[.535,.13],[.5,.16]]),LEDER,[0,y+.46,0]),teil(rund(.1,.2,.22,.04),GOLD,[.53,y+.54,0]));
 L.push(teil(dreh([[.3,.0],[.42,.06],[.3,.2]]),lv>1?(lv>2?GOLD:STAHL):c.d,[0,y+1,0]));
 if(lv>1)for(const s of[-1,1])L.push(teil(kugel(.27,10,7),lv>2?GOLD:STAHL,[0,y+.95,s*.48],null,[1,.8,1]));
 if(lv>2)L.push(teil(dreh([[.36,1.1],[.6,.5],[.82,0]],12),c.d,[-.12,y-.12,0],null,[.9,1,.86]))}
// Kopf mit Augen, Brauen und Bart; er ist groß, damit man auch am Handy ein Gesicht sieht
function kopf(L,t,y){L.push(teil(kugel(.56,14,10),HAUT,[0,y,0]),teil(kugel(.1,8,6),0xe89f78,[.56,y-.06,0]));for(const s of[-1,1])L.push(teil(kugel(.095,8,6),0x2a1826,[.49,y+.05,s*.2],null,[.6,1.25,1]),teil(kugel(.1,7,5),0xf09a86,[.44,y-.14,s*.31],null,[.5,.7,1]));
 L.push(teil(kapsel(.085,.3),t?0x3a2420:0xb8763a,[.52,y-.2,0],[PI/2,0,0]))}
function helm(L,t,lv,y){const c=TEAM[t],m=lv>2?GOLD:STAHL,d=lv>2?GOLDD:STAHLD;
 L.push(teil(dreh([[.6,0],[.65,.04],[.6,.1],[.59,.24],[.48,.46],[.26,.6],[0,.65]]),m,[-.04,y+.17,0],[0,0,.12]),teil(dreh([[.6,.0],[.645,.03],[.645,.12],[.6,.15]]),d,[-.04,y+.24,0],[0,0,.12]),teil(rund(.12,.4,.13,.05),m,[.6,y+.1,0]));
 if(lv>1)for(const s of[-1,1])L.push(teil(rund(.42,.44,.1,.05),m,[-.02,y-.08,s*.55]));
 // Federbusch, geschwungen nach hinten, wird mit jeder Stufe größer
 const n=2+lv,k=.8+lv*.14;L.push(teil(kugel(.12,8,6),lv>2?c.h:GOLD,[-.02,y+.8,0]));for(let i=0;i<n;i++){const q=i/(n-1);L.push(teil(kugel(.25*k*(1-q*.35),9,7),i%2&&lv>1?c.h:c.f,[-.08-q*.62*k,y+.93+Math.sin(q*2.4)*.26*k-q*.1,0],[0,0,q*1.2],[1.15,.95,.62]))}}
const legen=L=>{const g=T.mergeGeometries(L);g.computeBoundingSphere();return g};
// Nach unten etwas dunkler, das gibt den Figuren Gewicht
const schatten=g=>{const p=g.attributes.position,c=g.attributes.color;for(let i=0;i<p.count;i++){const k=.74+.26*Math.min(1,Math.max(0,p.getY(i)/1.7));c.setXYZ(i,c.getX(i)*k,c.getY(i)*k,c.getZ(i)*k)}return g};
const fertig=L=>T.dicht?T.dicht(schatten(legen(L))):schatten(legen(L));
const BAU=[
 (t,lv)=>{const L=[],c=TEAM[t],w=[3,.1,1.55],m=lv>2?GOLD:STAHL;rumpf(L,t,lv,.6,1);kopf(L,t,2.2);helm(L,t,lv,2.2);
  L.push(glied([0,1.5,.48],[.5,1.3,.66],.15,c.d,w),teil(kugel(.19,9,7),HAUT,[.62,1.3,.66],null,null,w));
  L.push(teil(zyl(.07,.07,3.9,8),HOLZ,[1,1.3,.66],[0,0,-PI/2],null,w),teil(zyl(.12,.12,.2,8),GOLDD,[2.9,1.3,.66],[0,0,-PI/2],null,w),teil(kugelEck(),m,[3.35,1.3,.66],null,[1.7,.85,.4],w));
  {const f=new T.Shape();f.moveTo(0,0);f.lineTo(-1,-.12);f.lineTo(-.72,-.34);f.lineTo(-1,-.58);f.lineTo(0,-.5);L.push(teil(new T.ExtrudeGeometry(f,{depth:.05,bevelEnabled:false}),c.f,[2.78,1.26,.64],null,null,w))}
  L.push(glied([0,1.5,-.48],[.42,1.25,-.62],.15,c.d));schild(L,t,lv,[.52,1.25,-.72],[0,PI-.55,0],.92);return fertig(L)},
 (t,lv)=>{const L=[],c=TEAM[t],w=[7,0,3],m=lv>2?GOLD:STAHL,P=t?0x5b4650:0xb9733f,PD=t?0x33262e:0x5a3220,MA=t?0x1f161c:0xf3dcae;
  // Pferd: runder Leib, geschwungener Hals, lange Mähne, Decke mit Saum wie beim Turnier
  L.push(teil(kugel(.74,14,10),P,[0,1.6,0],null,[1.5,.95,.86]),teil(kugel(.62,12,9),P,[.72,1.72,0],null,[1,1.05,.9]),glied([.85,1.9,0],[1.35,2.75,0],.36,P),teil(kugel(.4,12,9),P,[1.48,2.95,0],null,[1.05,1,.85]),glied([1.55,2.9,0],[2.05,2.55,0],.24,P),teil(kugel(.27,10,8),t?0x8a737c:0xf2d3b0,[2.14,2.5,0],null,[1,.9,1]));
  for(const s of[-1,1])L.push(teil(kegel(.13,.36,7),P,[1.36,3.4,s*.18],[s*.2,0,.15]),teil(kugel(.085,8,6),0x1a1016,[1.72,2.98,s*.29],null,[1,1.3,.6]),teil(kugel(.05,6,4),PD,[2.32,2.52,s*.13]));
  for(let i=0;i<6;i++){const q=i/5;L.push(teil(kugel(.24-.02*i,8,6),MA,[1.22-q*.62,3.32-q*1.25-Math.abs(q-.4)*.1,0],[0,0,-.6],[.8,1.25,.6]))}L.push(teil(kugel(.17,8,6),MA,[1.6,3.28,0],null,[1.3,.7,.8]));
  for(let i=0;i<4;i++){const q=i/3;L.push(teil(kugel(.22+.05*Math.sin(q*3),8,6),MA,[-1.12-Math.sin(q*1.9)*.3,1.85-q*.95,0],[0,0,.3],[.75,1.25,.75]))}
  for(const s of[-1,1])for(const[x,n]of[[.68,4],[-.72,5]]){const g=[n,x,1.3];L.push(teil(dreh([[.12,0],[.13,.3],[.19,.75],[.24,1.05],[0,1.15]],9),P,[x,.22,s*.34],null,null,g),teil(dreh([[0,0],[.2,0],[.15,.26],[0,.28]],9),PD,[x,0,s*.34],null,null,g))}
  L.push(teil(dreh([[.0,.92],[.42,.86],[.7,.6],[.82,.2],[.92,-.18]],16),c.f,[-.05,1.62,0],null,[1.42,1,.92]),teil(dreh([[.9,-.14],[.955,-.2],[.965,-.34],[.9,-.34]],16),lv>2?GOLD:c.h,[-.05,1.62,0],null,[1.42,1,.92]));
  // Zaumzeug, ab Stufe 2 Rossstirn
  L.push(teil(new T.TorusGeometry(.27,.045,5,12),LEDER,[1.88,2.68,0],[0,PI/2-.0,0],[1,1.05,1]));if(lv>1)L.push(teil(rund(.75,.12,.36,.05),m,[1.85,3.02,0],[0,0,-.62]),teil(kegel(.09,.4,7),GOLD,[1.66,3.38,0],[0,0,-.3]));
  L.push(teil(rund(.8,.2,.7,.09),LEDER,[-.15,2.5,0]));rumpf(L,t,lv,2.35,0);kopf(L,t,3.95);helm(L,t,lv,3.95);
  for(const s of[-1,1])L.push(glied([.1,2.5,s*.5],[.35,1.9,s*.86],.17,DUNKEL),teil(rund(.46,.24,.26,.09),LEDER,[.42,1.68,s*.88]));
  L.push(glied([0,3.22,.48],[.42,2.95,.68],.15,c.d,w),teil(kugel(.19,9,7),HAUT,[.55,2.95,.68],null,null,w),glied([0,3.22,-.46],[.6,2.85,-.3],.14,c.d),teil(kugel(.17,8,6),HAUT,[.68,2.82,-.27]));
  // Turnierlanze mit Spiralstreifen
  for(let i=0;i<8;i++)L.push(teil(zyl(.13-.009*i,.139-.009*i,.44,8),i%2?c.h:c.f,[.1+i*.44,2.95,.68],[0,0,-PI/2],null,w));L.push(teil(dreh([[.12,0],[.4,.02],[.16,.42]],12),m,[.72,2.95,.68],[0,0,-PI/2],null,w),teil(kegel(.13,.5,8),m,[3.62,2.95,.68],[0,0,-PI/2],null,w));return fertig(L)},
 (t,lv)=>{const L=[],c=TEAM[t],w=[6,0,1.6],m=lv>2?GOLD:lv>1?STAHL:c.h;rumpf(L,t,lv,.6,1);kopf(L,t,2.2);
  // Jägerhut mit langer Feder statt Helm: von weitem zu unterscheiden
  L.push(teil(dreh([[.5,.08],[.84,-.02],[.87,.05],[.6,.16]],16),c.d,[-.06,2.46,0],[0,0,.2],[1.12,1,.92]),teil(dreh([[.6,.0],[.56,.3],[.34,.56],[0,.66]],14),c.f,[-.06,2.52,0],[0,0,.16]),teil(dreh([[.6,0],[.63,.03],[.61,.14],[.57,.16]],14),m,[-.05,2.54,0],[0,0,.13]));
  {const f=new T.Shape();f.moveTo(0,0);f.quadraticCurveTo(-.25,.75,-1.25,.95);f.quadraticCurveTo(-1,.2,0,0);L.push(teil(new T.ExtrudeGeometry(f,{depth:.07,bevelEnabled:false,curveSegments:5}),lv>2?GOLD:c.h,[.1,2.72,.5],[.15,0,-.1],[1+lv*.12,1+lv*.12,1]))}
  // Bogen mit geschwungenen Enden, Sehne, Pfeil
  const B=lv>2?GOLD:lv>1?0x8a3f22:HOLZ,Z=.6,P=[[.35,2.95],[.78,2.72],[1.08,2.2],[1.14,1.6],[1.08,1],[.78,.48],[.35,.25]];for(let i=0;i<6;i++)L.push(glied([...P[i],Z],[...P[i+1],Z],i===2||i===3?.1:.075,B,w));L.push(teil(zyl(.025,.025,1.36,4),0xfff8e6,[.18,2.27,Z],[0,0,-.25],null,w),teil(zyl(.025,.025,1.36,4),0xfff8e6,[.18,.93,Z],[0,0,.25],null,w));
  L.push(teil(zyl(.04,.04,1.6,6),0xe8c890,[.78,1.6,Z],[0,0,-PI/2],null,w),teil(kegel(.11,.32,7),STAHL,[1.7,1.6,Z],[0,0,-PI/2],null,w));
  L.push(glied([0,1.5,.45],[1,1.6,Z],.14,c.d,w),teil(kugel(.18,9,7),HAUT,[1.1,1.6,Z],null,null,w),glied([0,1.5,-.45],[.15,1.55,.35],.14,c.d),teil(kugel(.17,9,7),HAUT,[.1,1.6,.62],null,null,w));
  // Köcher
  L.push(teil(zyl(.24,.19,.95,9),LEDER,[-.6,1.45,-.1],[.25,0,.35]),teil(zyl(.26,.26,.12,9),GOLDD,[-.75,1.88,0],[.25,0,.35]));for(const[x,z]of[[0,0],[.1,.12],[-.1,-.1]])L.push(teil(rund(.08,.34,.2,.03),i3(x),[-.84+x,2.1,.05+z],[.25,0,.35]));return fertig(L)}];
const kugelEck=()=>{const g=new T.ConeGeometry(.3,.45,4),h=new T.ConeGeometry(.3,.2,4).rotateX(PI);g.translate(0,.225,0);h.translate(0,-.1,0);return T.mergeGeometries([g,h]).rotateZ(-PI/2)};
function i3(x){return x?0xfff1d2:GOLD}
// ---------- Türme: 0 Pfeilturm (oben steht ein Schütze, TURMH = Höhe der Plattform), 1 Katapult ----------
const TURMH=[3.4,4.3,5.2],MAUER=0xe6d5ae,MAUERD=0xc9b388;
function zinnen(L,r,y,n,f){for(let i=0;i<n;i++){const a=i/n*PI*2;L.push(teil(rund(.5,.6,.62,.08),f,[Math.cos(a)*r,y,Math.sin(a)*r],[0,-a,0]))}}
function fahne(L,x,y,z,c,k){const f=new T.Shape();f.moveTo(0,0);f.lineTo(-1.5,-.1);f.lineTo(-1.1,-.42);f.lineTo(-1.5,-.8);f.lineTo(0,-.75);L.push(teil(zyl(.07,.07,2.6,6),HOLZ,[x,y+1.3,z]),teil(kugel(.14),GOLD,[x,y+2.65,z]),teil(new T.ExtrudeGeometry(f,{depth:.06,bevelEnabled:false}),c.f,[x,y+2.5,z-.03],null,[k,k,1]))}
const TURMBAU=[
 (t,lv)=>{const L=[],c=TEAM[t],h=TURMH[lv-1],m=lv>2?GOLD:lv>1?STAHL:c.h;
  L.push(teil(dreh([[0,0],[1.95,0],[1.9,.35],[1.6,.55]],11),MAUERD,[0,0,0]),teil(dreh([[1.6,.5],[1.35,h-.9],[1.8,h-.35],[1.8,h],[0,h]],11),MAUER,[0,0,0]),teil(dreh([[1.8,h-.42],[1.88,h-.4],[1.88,h-.12],[1.8,h-.1]],11),m,[0,0,0]));
  zinnen(L,1.62,h+.25,8,MAUER);for(let i=0;i<9;i++){const a=i*2.4,y=.9+i%4*(h-2)/3.4;L.push(teil(rund(.12,.26,.5,.04),MAUERD,[Math.cos(a)*(1.58-y*.07),y,Math.sin(a)*(1.58-y*.07)],[0,-a,0]))}
  // Banner in Wappenfarbe nach vorn, je Stufe eins mehr
  for(let i=0;i<lv;i++){const a=[PI/2-.1,PI/2-1.25,PI/2+1.1][i],R=1.62;L.push(teil(rund(.1,1.5,.85,.04),c.f,[Math.cos(a)*R,h-1.25,Math.sin(a)*R],[0,-a,.12]),teil(rund(.12,.18,.95,.04),m,[Math.cos(a)*(R+.04),h-.56,Math.sin(a)*(R+.04)],[0,-a,0]))}
  fahne(L,-1.35,h,-.9,c,.8+lv*.15);return fertig(L)},
 (t,lv)=>{const L=[],c=TEAM[t],h=.9+lv*.35,m=lv>2?GOLD:lv>1?STAHL:LEDER,w=[8,0,h+1.5];
  L.push(teil(dreh([[0,0],[2.35,0],[2.3,.35],[2.05,.5],[1.95,h-.3],[2.2,h-.2],[2.2,h],[0,h]],11),MAUER,[0,0,0]),teil(dreh([[1.98,h-.75],[2.06,h-.72],[2.06,h-.45],[1.98,h-.42]],11),c.f,[0,0,0]));
  for(const s of[-1,1])L.push(teil(rund(3.3,.3,.3,.08),HOLZ,[0,h+.2,s*.75]),glied([-.9,h+.3,s*.75],[0,h+1.6,s*.75],.15,HOLZ),glied([.9,h+.3,s*.75],[0,h+1.6,s*.75],.15,HOLZ),teil(kugel(.24),m,[0,h+1.6,s*.9]));
  L.push(teil(zyl(.16,.16,1.9,8),LEDER,[0,h+1.5,0],[PI/2,0,0]),teil(rund(.3,.34,1.7,.08),HOLZ,[.95,h+1.25,0]),glied([.6,h+1.2,0],[-2,h+1.95,0],.17,lv>2?GOLDD:HOLZ,w),teil(rund(.7,.6,.7,.12),m,[.7,h+1.1,0],null,null,w),teil(dreh([[0,0],[.35,.05],[.62,.4],[.52,.42],[0,.2]],11),LEDER,[-2.1,h+2,0],null,null,w),teil(kugel(.46,11,8),0x6f6a78,[-2.1,h+2.45,0],null,null,w));
  fahne(L,-1.3,h,-1.5,c,.7+lv*.15);return fertig(L)}];
const turm=(art,t,lv)=>geoS['T'+art+t+lv]||(geoS['T'+art+t+lv]=TURMBAU[art](t,lv));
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
 else if(t<4.5)a=sin(aI.x)*.95*aI.y;else if(t<5.5)a=sin(aI.x+2.4)*.95*aI.y;else if(t<6.5){a=.35*aI.w;s=-aI.z*.35;}else if(t<7.5){a=(1.-aI.w)*1.05;s=aI.z*.9;}else a=-aI.z*1.45;
 float c=cos(a),k=sin(a);vec2 q=p.xy-aG.yz;q.x+=s;p.xy=vec2(q.x*c-q.y*k,q.x*k+q.y*c)+aG.yz;n.xy=vec2(n.x*c-n.y*k,n.x*k+n.y*c);}`;
function stoff(o={}){const m=new T.MeshLambertMaterial({vertexColors:!o.ohne,...(o.m||{})});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <lights_lambert_pars_fragment>',STUFEN);
  if(o.bieg)s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+BIEG).replace('#include <beginnormal_vertex>','vec3 objectNormal=normal,bP=position;bieg(bP,objectNormal);').replace('#include <begin_vertex>','vec3 transformed=bP;')};m.customProgramCacheKey=()=>'arm'+(o.bieg?1:0);return m}
function rand(o={}){return new T.ShaderMaterial({side:T.BackSide,uniforms:{uRes:uni.uRes,uPx:uni.uPx,uF:{value:F(0x2a1722)}},defines:o.bieg?{BIEG:1}:{},vertexShader:`uniform vec2 uRes;uniform float uPx;attribute vec3 aN;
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
 vec4 c=projectionMatrix*m*vec4(p,1.);vec2 d=(mat3(m)*n).xy;float l=length(d);if(l>1e-4)c.xy+=d/l*uPx*2./uRes*c.w;c.z+=.0016*c.w;gl_Position=c;}`,fragmentShader:'uniform vec3 uF;void main(){gl_FragColor=vec4(uF,1.);\n#include <colorspace_fragment>\n}'})}
const FIG=stoff({bieg:1}),FIGR=rand({bieg:1}),DING=stoff(),DINGR=rand();
// Geforscht wird bis Stufe 5, sichtbar sind drei Ausrüstungen
const vis=l=>l<2?1:l<4?2:3;
const geoS={};const figur=(a,t,l,lv=vis(l))=>geoS[a+'-'+t+'-'+lv]||(geoS[a+'-'+t+'-'+lv]=BAU[a](t,lv));
// Viele gleiche Dinge auf einmal; Umriss teilt sich Form und Lage
class Schar{constructor(sz,geo,n,o={}){geo=geo.clone();this.n=n;this.a=new T.InstancedMesh(geo,o.fig?FIG:o.stoff||DING,n);this.a.frustumCulled=false;this.a.castShadow=!o.ohneS;this.a.receiveShadow=!o.ohneE;this.a.count=0;sz.add(this.a);
  if(o.fig){this.I=new T.InstancedBufferAttribute(new Float32Array(n*4),4);geo.setAttribute('aI',this.I)}
  if(!o.ohneR){this.b=new T.InstancedMesh(geo,o.fig?FIGR:DINGR,n);this.b.instanceMatrix=this.a.instanceMatrix;this.b.frustumCulled=false;this.b.count=0;sz.add(this.b)}this.sz=sz;this.k=0}
 setz(m,p,g,s,w){if(this.k>=this.n)return;this.a.setMatrixAt(this.k,m);if(this.I)this.I.setXYZW(this.k,p,g,s,w);this.k++}
 fertig(){this.a.count=this.k;if(this.b)this.b.count=this.k;this.a.instanceMatrix.needsUpdate=true;if(this.I)this.I.needsUpdate=true;this.k=0}
 weg(){this.sz.remove(this.a);if(this.b)this.sz.remove(this.b);this.a.geometry.dispose();this.a.dispose();this.b&&this.b.dispose()}}
window.ArmeenModelle={uni,teil,legen,kugel,zyl,kiste,kegel,figur,vis,turm,TURMH,Schar,stoff,rand,FIG,FIGR,DING,DINGR,TEAM};
})();
