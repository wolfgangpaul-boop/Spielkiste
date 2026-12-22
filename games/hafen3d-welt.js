// Hafen in 3D: Bucht, Wasser, Inseln, Stadtboden und Nebelwolken. Karte wie in hafenprobe-core.js (x nach rechts, y nach vorn).
(function(){
'use strict';
const T=THREE,C=ProbeCore,M=Modelle,W3=Weg3D,F=M.F,ZS=1.36,BODEN=12;
const X=x=>x-552,Z=y=>(y-1000)*ZS;
const glatt=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)};
const zz=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)};
const rausch=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=glatt(0,1,x-i),v=glatt(0,1,y-j);return(zz(i,j)*(1-u)+zz(i+1,j)*u)*(1-v)+(zz(i,j+1)*(1-u)+zz(i+1,j+1)*u)*v};
let same=11;const R=()=>(same=same*16807%2147483647)/2147483647;
// ---------- Höhen ----------
const KREIDE=C.KU===2,MOOR=C.KU===3,WINTER=C.KU===4,ART=WINTER?['fels','klippe','fels','riff','klippe']:KREIDE?['klippe','klippe','fels','riff','klippe']:MOOR?['fels','burg','fels','riff','klippe']:['sand','klippe','fels','riff','burg'];
const rand=(k,a)=>.87+.05*Math.sin(a*3+k*2)+.035*Math.sin(a*5+k*4.1)+.02*Math.sin(a*9+k);
const profil=(k,q,a)=>{switch(ART[k]){case'sand':return 17*(1-q*q)-1;case'klippe':{const n=rausch(Math.cos(a)*3+9,Math.sin(a)*3+9)*.16;return 7*glatt(1.02,.93,q)+80*glatt(.92-n*.4,.78-n,q)+48*glatt(.56-n,.44-n,q)+6*(1-q)-2}
 case'fels':return 6*glatt(1.02,.92,q)+26*glatt(.93,.76,q)-1;case'riff':return 11*glatt(1.02,.6,q)-1;default:return 6*glatt(1.02,.93,q)+34*glatt(.9,.72,q)+4*(1-q)-1}};
function insel(k,x,y){const[a,b,c,d]=C.INS[k],w=Math.atan2((y-b)/d,(x-a)/c),q=Math.hypot((x-a)/c,(y-b)/d)/rand(k,w);return q<1.15?profil(k,Math.min(q,1.02),w)-(q>1?(q-1)*60:0):-20}
const ufer=(y,s)=>KREIDE?(s>0?1168+40*Math.sin(y*.009+2)+22*Math.sin(y*.021)+(y<900?(900-y)*.3:0):-66-34*Math.sin(y*.008+1)-20*Math.sin(y*.019)-(y<800?(800-y)*.36:0)):s>0?1190+34*Math.sin(y*.006+1)+20*Math.sin(y*.015)+(y<900?(900-y)*.32:0):-86-30*Math.sin(y*.007)-18*Math.sin(y*.017+2)-(y<800?(800-y)*.38:0);
const e2=d=>Math.max(0,d);
function land(x,y){const d=Math.max(x-ufer(y,1),ufer(y,-1)-x);let h=-22;if(d>-60){const e=Math.max(0,d);h=glatt(-30,26,d)*27-15+glatt(20,260,e)*(70+60*rausch(x*.006,y*.006))+glatt(240,800,e)*140*rausch(x*.004+5,y*.004);}
 
 // Kreideküste: steile Wand direkt am Wasser, darüber Heide
 if(KREIDE&&d>-60){const n=rausch(x*.02,y*.02)*22;h=glatt(-20,4,d+n*.4)*22-15+glatt(4,30,d-n)*74+glatt(46,66,d-n*1.6)*46+glatt(66,700,e2(d))*(60+90*rausch(x*.005,y*.005))}
 const k=d>0?glatt(C.KAI-190,C.KAI,y):y>C.KAI?1:0;if(k){const a=Math.max(x-1060,44-x),r=glatt(430,760,a)*(70+50*rausch(x*.006,y*.006));h+=(BODEN+r-(y>C.KAI?2.7*glatt(420,330,a):0)-h)*k}return h}
const hoehe=(x,y)=>{let h=land(x,y);for(let k=0;k<5;k++)h=Math.max(h,insel(k,x,y));return h};
// ---------- Gelände ----------
const SAND=new T.Color(0xf7dfa6),NASS=new T.Color(0xe2bd80),GRAS=new T.Color(0x8ccb58),GRASD=new T.Color(0x78bd4e),FELS=new T.Color(0xb3a99f),FELSD=new T.Color(0x857a78),HEIDE=new T.Color(0xb79ad6),c=new T.Color();
if(KREIDE){SAND.set(0xf4ead2);NASS.set(0xddd6cc);GRAS.set(0x9ccf6a);GRASD.set(0x74b566);FELS.set(0xffffff);FELSD.set(0xd3cfe4)}
if(MOOR){SAND.set(0xd8cfd6);NASS.set(0xaea5b8);GRAS.set(0x7fc490);GRASD.set(0x5fa87c);FELS.set(0xb3a9c8);FELSD.set(0x7d7398)}
if(WINTER){SAND.set(0xf3f7ff);NASS.set(0xb9d3e8);GRAS.set(0xf8fbff);GRASD.set(0xe1ebf9);FELS.set(0xb4bed4);FELSD.set(0x7f8ba8)}
function farbe(h,ny,x,y,k){const n=rausch(x*.03,y*.03);if(h<3)c.copy(NASS).lerp(SAND,glatt(-2,3,h));else if(ny<.72&&k!=='sand'){c.copy(FELSD).lerp(FELS,glatt(0,70,h)*.7+.3*((Math.floor(h/13+n)%2)?1:.2))}else if(h<9||k==='sand'&&h<12.5||k==='riff')c.copy(k==='riff'?FELS:SAND);else{c.copy(GRASD).lerp(GRAS,n);if((KREIDE||MOOR&&h>14)&&k&&rausch(x*.021+7,y*.03+3)>.56)c.lerp(HEIDE,.85)}c.multiplyScalar(.95+.1*n);return c}
const LM=new T.MeshToonMaterial({vertexColors:true,gradientMap:M.stufen});
function faerben(g,k){g.computeVertexNormals();const p=g.attributes.position,n=g.attributes.normal,f=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){farbe(p.getY(i),n.getY(i),p.getX(i)+552,p.getZ(i)/ZS+1000,k);c.toArray(f,i*3)}g.setAttribute('color',new T.BufferAttribute(f,3));const m=new T.Mesh(g,LM);m.receiveShadow=true;return m}
function inselNetz(k){const[a,b,cx,d]=C.INS[k],nr=ART[k]==='klippe'?26:16,ns=ART[k]==='klippe'?84:60,P=[],I=[];for(let r=0;r<=nr;r++)for(let s=0;s<=ns;s++){const q=Math.pow(r/nr,.72)*1.1,w=s/ns*Math.PI*2,e=q*rand(k,w),x=a+Math.cos(w)*cx*e,y=b+Math.sin(w)*d*e;P.push(X(x),insel(k,x,y),Z(y));if(r<nr&&s<ns){const i=r*(ns+1)+s,j=i+ns+1;I.push(i,i+1,j,j,i+1,j+1)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);const m=faerben(g,ART[k]);m.castShadow=ART[k]==='klippe'||ART[k]==='fels';return m}
function kueste(s){const P=[],I=[],Y=[],xs=[];for(let i=0;i<=34;i++)xs.push(s>0?1075+Math.pow(i/34,1.35)*1500:29-Math.pow(i/34,1.35)*1500);for(let y=-420;y<2300;y+=36)Y.push(y);Y.push(C.KAI+1,C.KAI-1);Y.sort((a,b)=>a-b);const n=xs.length;
 Y.forEach((y,j)=>xs.forEach((x,i)=>{P.push(X(x),land(x,y),Z(y));if(j<Y.length-1&&i<n-1){const a=j*n+i,b=a+n;if(s>0)I.push(a,b,a+1,b,b+1,a+1);else I.push(a,a+1,b,b,a+1,b+1)}}));const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);return faerben(g,'')}
// ---------- Wasser: Farbe nach Abstand zum Ufer, Schaumlinien, Glitzern, Schatten ----------
const WX=-900,WY=-700,WW=2900,WH=2100,WNX=290,WNY=210;
function abstand(){const n=WNX*WNY,D=new Float32Array(n).fill(999),s=WW/WNX;for(let j=0;j<WNY;j++)for(let i=0;i<WNX;i++)if(hoehe(WX+(i+.5)*s,WY+(j+.5)*s)>0)D[j*WNX+i]=0;
 const f=(i,j,a,b,w)=>{const x=i+a,y=j+b;if(x>=0&&y>=0&&x<WNX&&y<WNY)D[j*WNX+i]=Math.min(D[j*WNX+i],D[y*WNX+x]+w)};
 for(let j=0;j<WNY;j++)for(let i=0;i<WNX;i++){f(i,j,-1,0,1);f(i,j,0,-1,1);f(i,j,-1,-1,1.41);f(i,j,1,-1,1.41)}for(let j=WNY;j--;)for(let i=WNX;i--;){f(i,j,1,0,1);f(i,j,0,1,1);f(i,j,1,1,1.41);f(i,j,-1,1,1.41)}
 const d=new Uint8Array(n*4);for(let i=0;i<n;i++){d[i*4]=Math.min(255,D[i]*s);d[i*4+3]=255}const t=new T.DataTexture(d,WNX,WNY,T.RGBAFormat);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t}
// Strömung: geschwungene Schaumlinien, hinten spitz und vorn rund, die mit dem Wasser ziehen. Keine eigene Fläche, nur Zeichnung auf dem Meer
function strich(B,u){const L=C.teile(B.P,22),P=[],U=[],I=[];let l=0;L.forEach((p,i)=>{const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)],dx=b[0]-a[0],dz=(b[1]-a[1])*ZS,n=Math.hypot(dx,dz)||1;if(i)l+=Math.hypot(p[0]-a[0],(p[1]-a[1])*ZS);for(const s of[-1,1]){P.push(X(p[0])-dz/n*s*B.b*1.12,1.5,Z(p[1])+dx/n*s*B.b*1.12);U.push(l,s)}if(i<L.length-1){const k=i*2;I.push(k,k+1,k+2,k+1,k+3,k+2)}});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('fl',new T.Float32BufferAttribute(U,2));g.setIndex(I);const m=new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false,side:T.DoubleSide});
 m.onBeforeCompile=s=>{s.uniforms.uT=u.uT;s.uniforms.uL={value:l};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 fl;varying vec2 vF;').replace('#include <begin_vertex>','#include <begin_vertex>\nvF=fl;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vF;uniform float uT,uL;float hs(float x){return fract(sin(x*12.9898+4.1)*43758.5453);}').replace('#include <color_fragment>',`
  float al=0.;vec3 fa=vec3(1.);float av=fwidth(vF.y)*.8;for(int i=0;i<4;i++){float k=float(i),le=330.+120.*hs(k+2.),q=vF.x/le-uT*(.10+.035*hs(k+3.))+hs(k*7.),n=floor(q),p=fract(q);
   float c=-.62+.41*k+.17*sin(vF.x*.021+k*2.1+uT*.3)+.12*(hs(n*3.+k)-.5),w=(.062+.045*hs(n+k*5.))*pow(smoothstep(.0,.62,p),1.4)*sqrt(clamp((.74-p)/.045,0.,1.));
   float a=smoothstep(w+av,w-av*.4,abs(vF.y-c))*step(.004,w);bool h2=hs(n*2.+k*3.)>.55;if(a>al){al=a;fa=h2?vec3(1.,.995,.96):vec3(.50,.90,.90);}}
  al*=smoothstep(0.,90.,vF.x)*smoothstep(uL,uL-90.,vF.x);if(al<.02)discard;diffuseColor=vec4(fa,al);`)};const o=new T.Mesh(g,m);o.renderOrder=1;o.frustumCulled=false;return o}
function wellen(){const n=128,d=new Uint8Array(n*n*4),P=[];for(let i=0;i<26;i++)P.push([R()*n,R()*n]);for(let j=0;j<n;j++)for(let i=0;i<n;i++){let a=1e9,b=1e9;for(const[x,y]of P){let u=Math.abs(x-i),v=Math.abs(y-j);u=Math.min(u,n-u);v=Math.min(v,n-v);const q=u*u+v*v;if(q<a){b=a;a=q}else if(q<b)b=q}const e=Math.sqrt(b)-Math.sqrt(a),k=(j*n+i)*4;d[k]=255*glatt(3.4,.4,e);d[k+1]=Math.min(255,Math.sqrt(a)*14);d[k+3]=255}const t=new T.DataTexture(d,n,n,T.RGBAFormat);t.wrapS=t.wrapT=1000;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t}
function wasser(){const u={uT:{value:0},uD:{value:abstand()},uW:{value:wellen()},uK:{value:0}},m=new T.MeshLambertMaterial({color:0xffffff});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vK;').replace('#include <begin_vertex>',`#include <begin_vertex>\nvK=vec2(position.x+552.,position.z/${ZS}+1000.);`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vK;uniform float uT,uK;uniform sampler2D uD,uW;').replace('#include <color_fragment>',`
  vec2 q=(vK-vec2(${WX}.,${WY}.))/vec2(${WW}.,${WH}.);float d=texture2D(uD,clamp(q,.003,.997)).r*255.;
  vec2 p=vK*vec2(.0034,.0044);vec4 a=texture2D(uW,p+vec2(uT*.010,uT*.006)),b=texture2D(uW,p*1.7+vec2(-uT*.012,uT*.009)+a.g*.06);
  float w=d+(a.g-.4)*14.+sin(vK.x*.02+uT*.7)*2.;
  // Solange es keine Kaimauer gibt, läuft das Wasser vor der Stadt auf dem Strand aus
  w=min(w,mix(999.,1311.-vK.y+5.*sin(vK.x*.021+1.)+2.5*sin(vK.x*.06),uK));float s1;{float ph=fract(w/34.-uT*.13);s1=smoothstep(.0,.06,ph)*smoothstep(.26,.10,ph)*smoothstep(48.,14.,w)*smoothstep(.12,.5,b.g+.25*sin(vK.x*.05));}
  // Comic: klare Farbflächen und gezeichnete Wellenlinien statt Verläufen
  float cw=w+3.*sin(vK.x*.018+uT*.5)+(b.g-.4)*10.;vec3 z=mix(${WINTER?'vec3(.62,.87,.94),vec3(.33,.69,.86)':'vec3(.42,.88,.82),vec3(.14,.68,.79)'},step(26.,cw));z=mix(z,${WINTER?'vec3(.16,.51,.75)':'vec3(.07,.55,.73)'},step(64.,cw));z=mix(z,${WINTER?'vec3(.09,.39,.65)':'vec3(.045,.45,.67)'},step(118.,cw));
  z+=vec3(.20,.24,.2)*smoothstep(.52,.62,a.r)*smoothstep(.42,.5,b.g)*mix(1.,.36,step(118.,cw));z=mix(z,vec3(1.,.995,.96),clamp(step(w,6.5+2.*sin(uT*1.1+vK.x*.03))+step(.35,s1),0.,1.));

  diffuseColor.rgb=z;`)};
 const g=new T.PlaneGeometry(5200,4600*ZS);g.rotateX(-Math.PI/2);g.translate(0,0,Z(200));const o=new T.Mesh(g,m);o.receiveShadow=true;o.userData.u=u;return o}
// ---------- Die Stadt wächst: erst Strand und ein Steg, dann Kaimauer, zweiter und dritter Steg ----------
const STEGE=s=>[0,C.summe(s)>3?1:9,C.summe(s)>8?2:9],MAUER=s=>C.summe(s)>4,VOLL=s=>C.REIHE.every(i=>C.offen(s,i));
// ---------- Stadtboden: Sand, der mit den Häusern zu Pflaster wird ----------
const BX0=-400,BX1=1504,BB=BX1-BX0,BY1=1960;let BC,BT,BV,MALT=null,MS=0;
// Neu gemalt wird auf einer zweiten Leinwand. nebenbei=true verteilt das auf viele Bilder (malen je Bild), sonst sofort
function boden(s,nebenbei){if(!BC){[BC,BV]=[0,1].map(()=>{const c=document.createElement('canvas');c.width=2048;c.height=Math.round((BY1-C.KAI)*2048/BB);return c});BT=new T.CanvasTexture(BC);BT.colorSpace=T.SRGBColorSpace;BT.anisotropy=4}
 MALT=bodenT(s);MS=77;if(!nebenbei)malen(1e9)}
function malen(ms){if(!MALT)return;const t=performance.now(),alt=same;same=MS;let r;do r=MALT.next();while(!r.done&&performance.now()-t<ms);MS=same;same=alt;if(r.done){MALT=null;const g=BC.getContext('2d');g.clearRect(0,0,BC.width,BC.height);g.drawImage(BV,0,0);BT.needsUpdate=true}}
function* bodenT(s){const k=2048/BB,g=BV.getContext('2d');g.setTransform(k,0,0,k,-BX0*k,-C.KAI*k);g.fillStyle=WINTER?'#eff5fd':MOOR?'#78bf8a':'#86c755';g.fillRect(BX0,C.KAI,BX1-BX0,BY1-C.KAI);
 for(let i=0;i<235;i++){const x=BX0+R()*BB,y=C.KAI+90+R()*540,r=14+R()*34;g.fillStyle=WINTER?(R()<.5?'rgba(255,255,255,.7)':'rgba(196,214,238,.42)'):R()<.5?(MOOR?'rgba(150,214,160,.35)':'rgba(150,212,98,.35)'):MOOR?'rgba(80,160,120,.28)':'rgba(98,176,74,.28)';g.beginPath();g.ellipse(x,y,r,r*.6,0,0,7);g.fill()}
 for(let i=0;i<(WINTER?90:370);i++){const x=BX0+R()*BB,y=C.KAI+95+R()*530;g.strokeStyle=WINTER?'rgba(186,158,112,.75)':MOOR?'rgba(58,134,98,.7)':'rgba(74,152,62,.7)';g.lineWidth=2.2;g.lineCap='round';g.beginPath();for(const q of[-4,0,4]){g.moveTo(x+q*.5,y);g.lineTo(x+q*1.3,y-7+Math.abs(q)*.5)}g.stroke()}
 for(let i=0;i<(WINTER?0:140);i++){const x=BX0+R()*BB,y=C.KAI+95+R()*530;g.fillStyle=(MOOR?['#fffaf0','#c9a8ee','#ffd45e']:['#fffaf0','#ff9db0','#ffd45e'])[Math.floor(R()*3)];for(const[u,v]of[[0,0],[7,3],[-5,5]]){g.beginPath();g.arc(x+u,y+v,2.6,0,7);g.fill()}}
 yield;// Strandstreifen am Kai
 const strand=x=>C.KAI-9+((MAUER(s)?1424:1438)-C.KAI+9+6*Math.sin(x*.021)+4*Math.sin(x*.05))*glatt(188,40,Math.max(x-1060,44-x));
 for(const[f,d]of WINTER?[['rgba(170,196,226,.6)',4],['#cfdeee',0],['#eaf1fa',-4]]:MOOR?[['rgba(70,140,100,.5)',4],['#b3a8b8',0],['#d8cfd6',-4]]:[['rgba(95,165,68,.5)',4],['#e3c283',0],['#f5dda6',-4]]){g.fillStyle=f;g.beginPath();g.moveTo(BX0,C.KAI-9);for(let x=BX0;x<=BX1;x+=12)g.lineTo(x,Math.max(C.KAI-9,strand(x)+d));g.lineTo(BX1,C.KAI-9);g.fill()}
 for(let i=0;i<200;i++){const x=-60+R()*1224,y=C.KAI+R()*78;g.fillStyle=WINTER?(R()<.5?'rgba(255,255,255,.8)':'rgba(178,202,230,.45)'):R()<.5?(MOOR?'rgba(240,234,240,.7)':'rgba(255,246,214,.7)'):MOOR?'rgba(160,148,172,.4)':'rgba(222,184,120,.45)';g.beginPath();g.ellipse(x,y,3+R()*8,2+R()*3,0,0,7);g.fill()}
 // Das Wegenetz wächst mit der Stadt: Trampelpfad, Kiesweg, Pflaster. Höfe ausgebauter Häuser sind schon früher gepflastert
 const su=C.summe(s),voll=VOLL(s),kies=MAUER(s),stein=su>8&&voll,ganz=su>16&&voll,auf=C.PLOTS.map((_,i)=>C.offen(s,i)),r=ganz?28:stein?25:kies?20:15,L=[],HO=[];
 L.push({P:[[555,1396],[564,1450],[549,1520],[557,1592]],r:r*1.05});
 auf.forEach((o,i)=>{if(!o)return;const[x,y]=C.PLOTS[i],v=i<4?1590:1756,q=Math.sign(x-557);L.push({P:[[557,v-6],[557+(x-557)*.3,(v+y+44)/2+4],[x-q*46,y+44],[x-q*6,y+26],[x,y+4]],r:r*.92})});
 if(auf.some((o,i)=>o&&i>3))L.push({P:[[557,1586],[549,1660],[556,1756]],r});
 // Wege hinaus: zu den Feldern links, zur Weide rechts, nach vorn aus dem Bild
 const HIN=[{P:[[212,1600],[120,1622],[10,1600],[-120,1604],[-300,1570]],r:Math.min(r,21)*.85}];if(auf[3])HIN.push({P:[[890,1600],[985,1604],[1090,1590],[1200,1596],[1400,1612]],r:Math.min(r,21)*.85});if(voll||auf[5]||auf[6])L.push({P:[[556,1752],[548,1800],[566,1880]],r:r*.95});
 if(ganz)L.push({x:557,y:1592,a:98,b:48});
 s.plots.forEach((p,i)=>{if(p&&p.l>1)HO.push({x:C.PLOTS[i][0],y:C.PLOTS[i][1]-26,a:p.l>2?112:102,b:p.l>2?76:68})});
 if(kies)HO.push({x0:24,y0:C.KAI-30,x1:1080,y1:ganz?1398:1372});
 const x0=-260,y0=C.KAI,x1=1364,y1=1880,N=yield*W3.feldT([...L,...HO,...HIN],x0,y0,x1,y1),PF=stein||HO.length?yield*W3.feldT(stein?[...L,...HO]:HO,x0,y0,x1,y1):null;
 yield*W3.maleT(g,k,N,PF,{kies,R,nass:(x,y)=>y<strand(x)+2,aus:(x,y,b)=>(b>1?glatt(strand(x)-34,strand(x)+4,y):1)*glatt(x0+6,x0+150,x)*glatt(x1-6,x1-150,x),F:KREIDE?{steine:['#efe6dc','#e2d8d2','#f7f0e6','#d8cdd0','#e9ddd4','#ddd2dc'],fuge:'#b3a3a0',erde:'#eed5ac',tritt:'#f9e8c8',rand:'#cdab7c'}:WINTER?{steine:['#cfd6e4','#bcc6d8','#dde3ee','#b0bbd0','#c8d0e0','#bac3d6'],fuge:'#e9f0fa',erde:'#cdbfae',tritt:'#ddd3c6',rand:'#b7b3bc',saum:'#dbe6f5',gras:['#ffffff','#e4edf9','#cfdcef'],kies:['#e6ebf4','#a4afc4','#c6cede','#929db6']}:MOOR?{steine:['#d3ccd9','#c3bbcd','#e0dae2','#b7aec4','#ccc4d3','#beb6c9'],fuge:'#8f86a0',erde:'#d9c3a6',tritt:'#eadcc4',rand:'#a98f7c',saum:'#4c9470',gras:['#4a9b72','#69b98a','#3d8762'],kies:['#f1eaf0','#a79db4','#cfc6d4','#948aa6']}:{}});
 {for(const[x,y]of C.BAUM){g.fillStyle=WINTER?'rgba(168,190,220,.5)':'rgba(70,132,62,.42)';W3.fleck(g,x,y,38,21,x)}{const[c,d]=[['#cfae7c','#dcc296'],['#d9cfb4','#eee6d2'],['#a99fb8','#c3bacd'],['#c3cede','#dbe4f0']][C.KU-1];g.fillStyle=c;W3.fleck(g,934,1716,86,58,3);g.fillStyle=d}W3.fleck(g,930,1714,76,49,3);for(let i=0;i<46;i++){const x=860+R()*140,y=1668+R()*92;g.fillStyle=R()<.5?'#f0e6d2':'#a99f92';g.beginPath();g.ellipse(x,y,2+R()*4,1.6+R()*2.4,0,0,7);g.fill()}}
 // Freie Bauplätze: festgetretene Erde
 s.plots.forEach((p,i)=>{if(p||!auf[i])return;const[x,y]=C.PLOTS[i];g.fillStyle=WINTER?'rgba(190,208,232,.7)':'rgba(95,165,68,.55)';W3.fleck(g,x,y-38,76,50,i);g.fillStyle='#c99d5e';W3.fleck(g,x,y-38,72,46,i);g.fillStyle='#ecc98a';W3.fleck(g,x,y-39,68,42,i);g.fillStyle='#dfb876';for(const[u,v,q]of[[-40,-58,9],[22,-30,12],[46,-64,7],[-18,-14,8],[4,-66,6],[-48,-28,5]]){g.beginPath();g.ellipse(x+u,y+v,q,q*.5,0,0,7);g.fill()}});
 // Ränder weich in die Hügel übergehen lassen
 g.globalCompositeOperation='destination-out';for(const[x0,x1]of[[BX0,BX0+190],[BX1,BX1-190]]){const q=g.createLinearGradient(x0,0,x1,0);q.addColorStop(0,'#000');q.addColorStop(.2,'#000');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(Math.min(x0,x1),C.KAI-9,190,640)}const q=g.createLinearGradient(0,BY1,0,1850);q.addColorStop(0,'#000');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(BX0,1850,BB,120);g.globalCompositeOperation='source-over'}
function kai(){let b=new M.Bau();same=5;const teile={stege:[]};// Kaimauer aus runden Steinen, Holzbohlen als Kante
 for(let i=0,x=-128;x<1218;i++){const w=46+R()*22;b.box(w-2,17,20,i%3?F.stein:F.steind,X(x+w/2),-6,Z(C.KAI)-3,{r:4});x+=w}for(let x=-128;x<1218;x+=64)b.box(62.5,5,17,x%128?F.holzh:F.reet,X(x+32),10.5,Z(C.KAI)-4,{r:1.6});
 for(const x of[220,380,540,700,845]){b.zyl(6,5,11,F.dunkel,X(x),14,Z(C.KAI)+2,{n:10});b.kugel(6.6,F.dunkel,X(x),26,Z(C.KAI)+2,{n:10,sy:.6})}
 const T0=(x,y,f)=>{const n=b.l.length,m=b.g.length;f(b);for(const g of[...b.l.slice(n),...b.g.slice(m)])g.translate(X(x),BODEN,Z(y))};
 for(const x of[136,470,640,968])T0(x,1364,b=>M.laterne(b,0,0,46));
 T0(1040,1375,b=>{b.box(40,4,14,F.holzh,0,11,0,{r:1.2});b.box(40,13,3.4,F.holzh,0,17,-7,{r:1.2});for(const q of[-15,15])b.box(4,12,12,F.dunkel,q,0,0,{r:1})});
 // Büsche und Felsen am Ende der Kaimauer, damit sie nicht einfach im Gras aufhört
 for(const q of[-1,1])T0(q<0?-132:1222,C.KAI+6,b=>{M.busch(b,q*6,8,19,F.weiss);M.busch(b,q*26,-14,15);M.busch(b,q*-14,22,12,F.rosa);b.add(new T.IcosahedronGeometry(15,1),F.steind,q*4,2,-20,{sy:.8})});
 teile.mauer=M.schneien(b,40).fertig();
 C.STEG.forEach(([x0,x1,y0],k)=>{b=new M.Bau();const a=x0+16,e=x1-16,n=Math.round((C.KAI-y0-12)*ZS/13);for(let i=0;i<n;i++)b.box(e-a,4.5,11.8,i%3?F.holzh:F.holz,X((a+e)/2)+(R()-.5)*3,10,Z(y0+14)+i*13,{r:1.4});for(let i=0;i<3;i++)for(const x of[a+2,e-2]){const z=Z(y0+18)+i*(C.KAI-y0-20)*ZS/2.2;b.zyl(4.6,4.6,36,F.holzd,X(x),-14,z,{n:9});b.zyl(5.4,5.4,4,F.weiss,X(x),20,z,{n:9})}
  [()=>T0(216,1300,b=>M.kiste(b,0,-14,14)),()=>T0(538,1290,b=>{M.fass(b,-8,0,.9);M.fass(b,9,6,.9)}),()=>T0(876,1300,b=>{M.kiste(b,-8,0,15);M.kiste(b,9,4,12)})][k]();teile.stege.push(b.fertig())});b=new M.Bau();
 // Strand vor der Stadt, solange die Kaimauer fehlt
 {const P=[],I=[],n=64;for(let j=0;j<=6;j++)for(let i=0;i<=n;i++){const u=j/6,x=-140+i/n*1370,w=5*Math.sin(x*.021+1)+2.5*Math.sin(x*.06);P.push(X(x),(BODEN+.7)*(1-u)-7*u+Math.sin(u*Math.PI)*1.6,Z(C.KAI+2-u*(38-w)));if(j<6&&i<n){const a=j*(n+1)+i,q=a+n+1;I.push(a,a+1,q,q,a+1,q+1)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const f=new Float32Array(P.length);for(let i=0;i<P.length;i+=3){c.set(WINTER?0xeaf1fa:MOOR?0xd8cfd6:0xf5dda6).lerp(NASS,glatt(4,-1,P[i+1]));c.toArray(f,i)}g.setAttribute('color',new T.BufferAttribute(f,3));teile.strand=new T.Mesh(g,LM);teile.strand.receiveShadow=true}
 return teile}
function baeume(s){const b=new M.Bau();same=s>0?31:47;let n=0;for(let i=0;i<400&&n<46;i++){const y=60+R()*2000,x=s>0?1120+R()*900:-20-R()*900,h=land(x,y);if(h<18||h>150||y>C.KAI&&Math.max(x-1060,44-x)<60)continue;n++;const a=b.l.length;M.baum(b,0,0,.85+R()*.7);for(const g of b.l.slice(a))g.translate(X(x),h-3,Z(y))}return b.fertig()}
function schmuck(){const b=new M.Bau();same=19;const S=(k,x,y,f)=>{const n=b.l.length;f(b);for(const g of b.l.slice(n))g.translate(X(x),insel(k,x,y)-1,Z(y))};
 // Felsbrocken an den Inselrändern
 [[1,22,30],[2,11,17],[3,11,17],[4,12,18],[0,4,11]].forEach(([k,n,r])=>{const[a,q,c1,d]=C.INS[k];for(let i=0;i<n;i++){const w=i/n*6.283+R()*.3,e=rand(k,w)*(.93+R()*.07),x=a+Math.cos(w)*c1*e,y=q+Math.sin(w)*d*e,s=r*(.45+R()*.6);b.add(new T.IcosahedronGeometry(s,2),WINTER?(i%3?0xb7c1d6:0xf2f7ff):KREIDE?(i%3?0xf4f0ee:0xd2cde0):MOOR?(i%3?0xa59bbb:0x887ea3):i%3?F.steind:F.stein,X(x),s*.1,Z(y),{sx:1+R()*.5,sy:.75+R()*.35,sz:.9+R()*.3,ry:R()*3,v:.35})}});
// Winterhafen: Tannen, eine Hütte mit Licht und Robben am Rand der Eislöcher
 if(WINTER){const wald=(k,n,rx,ry,v)=>{const[a,q]=C.INS[k];for(let i=0;i<n;i++){const w=i*2.4+k,e=.25+.75*Math.sqrt((i+.5)/n);S(k,a+Math.cos(w)*rx*e,q+Math.sin(w)*ry*e,b=>M.tanne(b,0,0,v+R()*.4))}};wald(0,5,70,30,.75);wald(1,10,112,56,.85);wald(4,13,172,68,.95);
  S(0,C.INS[0][0]+26,C.INS[0][1]+16,b=>{const n=b.l.length;b.box(42,24,30,F.holz,0,0,0,{r:2});b.box(52,8,42,F.schnee,0,24,0,{r:3});b.box(40,8,28,F.schnee,0,31,0,{r:3});b.box(10,17,3,F.holzd,-9,0,15.6,{r:1});b.box(11,10,3,F.glas,9,7,15.6,{glut:1,r:1});b.box(8,16,8,F.stein,13,32,-6,{r:1})});
  for(const[x,y,q]of[[815,1186,1],[958,1172,-1]])S(2,x,y,b=>M.robbe(b,0,0,1.15,q));S(3,470,606,b=>M.robbe(b,0,0,1.2,1));S(3,624,602,b=>M.robbe(b,0,0,1,-1));
  for(const[x,y]of[[852,1152],[930,1150]])S(2,x,y,b=>b.kugel(20,F.schnee,0,0,0,{sx:1.8,sy:.55,n:12}));return b.fertig()}
 if(KREIDE){for(const[k,n,rx]of[[0,7,96],[1,7,90],[4,9,110]]){const[a,q]=C.INS[k];for(let i=0;i<n;i++){const w=i*.9+k,e=.25+R()*.5;S(k,a+Math.cos(w)*rx*e,q+Math.sin(w)*46*e,b=>i%3?M.busch(b,0,0,11+R()*7,[F.lila,F.weiss,F.lila][i%3]):M.baum(b,0,0,.85+R()*.3))}}
  for(const[x,y]of[[795,1185],[968,1165],[950,1205]])S(2,x,y,b=>M.busch(b,0,0,12,F.lila));
  // Felsentor aus Kreide im offenen Wasser, darauf Möwenplätze
  S(3,775,640,b=>{const K=0xf6eee0,D=0xd8cbc2;for(const[x,r0,r1,h]of[[-62,30,21,92],[58,34,24,84]]){b.zyl(r0,r1,h,K,x,-6,0,{n:9,v:.3});b.add(new T.IcosahedronGeometry(r1+6,1),K,x,h-8,0,{sy:.8,v:.2})}b.add(new T.TorusGeometry(56,19,7,14,Math.PI),K,-2,64,0,{sy:.72,sz:1.15,v:.25});b.kugel(20,F.laub,-6,116,0,{sx:2.4,sy:.42,sz:1,n:10});b.kugel(9,F.lila,18,121,5,{sx:1.5,sy:.6,n:8});for(const[x,z,q]of[[-100,14,15],[98,18,17],[8,26,11]])b.add(new T.IcosahedronGeometry(q,1),D,x,2,z,{sy:.7})});
  // kleines Leuthaus der Küstenwache oben auf der linken Klippe
  S(0,232,880,b=>{const n=b.l.length;b.box(44,30,32,F.weiss,0,0,0,{r:2});b.box(52,9,40,F.dach,0,30,0,{r:3});b.box(40,9,26,F.dachd,0,38,0,{r:3});b.box(10,18,3,F.blau,0,0,16.5,{r:1});b.zyl(1.6,1.6,54,F.holzd,34,0,0,{n:6});b.box(22,13,1.6,F.rot,46,40,0,{r:.5})});return b.fertig()}
// Nebelinsel: Steinkreis im Moor, Tannen auf den Kuppen, eine Hütte mit Licht
 if(MOOR){const N=0xa9a0bd,M2=0x8c82a6,[a,q]=C.INS[0];for(let i=0;i<9;i++){const w=i/9*6.283+.3;if(i===2)continue;S(0,a+Math.cos(w)*84,q+Math.sin(w)*36,b=>{b.add(new T.CylinderGeometry(6.5,10,46+i%3*9,6),i%2?N:M2,0,20,0,{ry:i,rz:(i%4-1.5)*.06,sz:.72,v:.35});b.kugel(6,F.laub,0,43+i%3*4,0,{sy:.4,n:8})})}
  S(0,a,q,b=>{b.box(34,11,22,M2,0,0,0,{r:3});b.box(42,7,28,N,0,11,0,{r:3})});
  for(let i=0;i<11;i++){const w=i*.62+.2,[a,q]=C.INS[1],e=i%2?.42:.62;S(1,a+Math.cos(w)*176*e,q+Math.sin(w)*84*e-6,b=>M.baum(b,0,0,.85+R()*.45))}
  S(1,C.INS[1][0]-16,C.INS[1][1]+34,b=>{b.box(40,26,30,F.holz,0,0,0,{r:2});b.box(50,8,40,F.dachd,0,26,0,{r:3});b.box(38,8,28,F.dach,0,33,0,{r:3});b.box(10,18,3,F.holzd,-8,0,15.6,{r:1});b.box(10,10,3,F.glas,9,8,15.6,{glut:1,r:1})});
  for(let i=0;i<13;i++){const w=i*.9+.4,[a,q]=C.INS[4],e=.22+R()*.4;S(4,a+Math.cos(w)*220*e,q+Math.sin(w)*92*e,b=>M.baum(b,0,0,.9+R()*.4))}
  for(const[x,y]of[[795,1185],[968,1165],[950,1205]])S(2,x,y,b=>M.busch(b,0,0,12,F.lila));for(const[x,y]of[[110,1000],[262,995],[186,1030]])S(0,x,y,b=>M.busch(b,0,0,11,F.lila));return b.fertig()}
 for(let i=0;i<9;i++){const w=i*.7,x=885+Math.cos(w)*(90+i*9),y=850+Math.sin(w)*(34+i*3);S(1,x,y,b=>M.baum(b,0,0,.95+R()*.4))}for(const[x,y]of[[760,880],[960,905],[1010,840],[850,905]])S(1,x,y,b=>M.busch(b,0,0,13,F.weiss));
 for(const[x,y]of[[795,1185],[968,1165],[950,1205]])S(2,x,y,b=>M.busch(b,0,0,12,F.rosa));
 S(0,190,1010,b=>{b.zyl(2,2,44,F.weiss,0,0,0,{n:8});b.add(new T.ConeGeometry(30,14,12),F.rot,0,46,0,{v:.1});b.box(22,3,42,F.blau,34,4,8,{r:1,ry:.4})});S(0,270,1015,b=>M.busch(b,0,0,13));S(0,110,1025,b=>M.busch(b,0,0,11,F.rosa));S(0,235,1045,b=>{b.add(new T.CylinderGeometry(4,5,46,9),F.holzh,0,7,0,{rz:1.5,ry:.5})});
 for(const[x,y]of[[250,290],[560,300],[330,350],[520,350]])S(4,x,y,b=>M.baum(b,0,0,1.05));return b.fertig()}
// ---------- Nebel: Haufenwolken aus einem Guss, die vor dem Leuchtturmlicht zurückweichen ----------
// Jede Form ist eine Kugel, deren Radius der weich verschmolzenen Hülle mehrerer Ballen folgt. So gibt es keine Schnittkanten.
function wolkenform(sd,det){same=sd;const B=[[0,.02,0,.62]];for(let i=0;i<7;i++){const a=i/7*6.283+R()*.5;B.push([Math.cos(a)*(.62+R()*.16),-.08+R()*.1,Math.sin(a)*(.5+R()*.12),.3+R()*.16])}for(let i=0;i<5;i++){const a=i/5*6.283+R()*.6;B.push([Math.cos(a)*(.36+R()*.12),.3+R()*.12,Math.sin(a)*(.3+R()*.08),.24+R()*.12])}B.push([.04,.52,-.05,.3])
 const rad=(x,y,z)=>{let s=0;for(const[a,b,c1,r]of B){const t=x*a+y*b+z*c1,q=r*r-(a*a+b*b+c1*c1-t*t);if(q>0)s+=Math.exp(19*(t+Math.sqrt(q)))}let l=Math.log(s+1)/19;return y<0?l*(1-.35*Math.min(1,-y*1.6)):l};
 const g=new T.IcosahedronGeometry(1,det),p=g.attributes.position,n=p.count,N=new Float32Array(n*3),f=new Float32Array(n*3),u=new T.Color(0x8fa6e2),m0=new T.Color(0xe6dcf6),o=new T.Color(0xfffdf8),a=new T.Vector3(),t1=new T.Vector3(),t2=new T.Vector3(),q0=new T.Vector3(),q1=new T.Vector3(),q2=new T.Vector3(),H=.05;
 const an=(v,z)=>{v.normalize();return z.copy(v).multiplyScalar(rad(v.x,v.y,v.z))};
 for(let i=0;i<n;i++){a.fromBufferAttribute(p,i).normalize();t1.set(Math.abs(a.y)>.9?1:0,Math.abs(a.y)>.9?0:1,0).cross(a).normalize();t2.copy(a).cross(t1);const v=new T.Vector3();an(v.copy(a),q0);const r0=q0.length();let um=0;for(const[k,l]of[[1,0],[-1,0],[0,1],[0,-1]]){v.copy(a).addScaledVector(t1,k*.24).addScaledVector(t2,l*.24).normalize();um+=rad(v.x,v.y,v.z)/4}
  an(v.copy(a).addScaledVector(t1,H),q1);an(v.copy(a).addScaledVector(t2,H),q2);q1.sub(q0);q2.sub(q0);q1.cross(q2).normalize();if(q1.dot(a)<0)q1.negate();q1.toArray(N,i*3);p.setXYZ(i,q0.x,q0.y,q0.z);
  const falte=glatt(-.01,.09,um-r0);c.copy(u).lerp(m0,glatt(-.3,.12,q0.y)).lerp(o,glatt(.05,.5,q0.y));c.lerp(u,falte*.4);c.toArray(f,i*3)}
 g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('nk',new T.BufferAttribute(N.slice(),3));g.setAttribute('color',new T.BufferAttribute(f,3));g.deleteAttribute('uv');return g}
const WM=new T.MeshToonMaterial({vertexColors:true,gradientMap:(()=>{const d=new Uint8Array(32);[95,95,95,120,120,185,185,255].forEach((x,i)=>d.set([x,x,x,255],i*4));const t=new T.DataTexture(d,8,1,T.RGBAFormat);t.needsUpdate=true;return t})(),emissive:0x20264a});
function wolken(){const G=[5,23,61].map(sd=>wolkenform(sd,6)),L=[[],[],[]];same=3;let i=0;for(let y=-330;y<1300;y+=128)for(let x=-640+((y/128|0)%2)*92;x<1780;x+=184){i++;const a=x+(R()-.5)*70,b=y+(R()-.5)*46,fest=b<30,d=Math.hypot(a-C.LICHT[0],b-C.LICHT[1]);const o={x:a,y:b,r:(fest?150:108)+R()*R()*110,dr:(R()-.5)*.9+(R()<.5?Math.PI:0),h:R()*16,fest,d,ph:R()*6.3,s:null};if(d<330||land(a,b)>40&&!fest)continue;L[i%3].push(o)}
 // Nebelbänke: flache Schwaden aus denselben Wolken, dicht über dem Wasser
 C.BANK.forEach((b,k)=>{const[a,q,c1,d]=b.P,n=Math.round(c1*d/1700);for(let j=0;j<n;j++){const e=Math.sqrt((j+.5)/n)*.72,w=j*2.4+k,x=a+Math.cos(w)*c1*e,y=q+Math.sin(w)*d*e;L[(j+k)%3].push({x,y,r:80+R()*18,dr:R()*6.3,h:-18+j%3*8,d:Math.hypot(x-C.LICHT[0],y-C.LICHT[1]),ph:R()*6.3,s:null,b})}});
 const A=new T.Matrix4(),V=new T.Vector3(),MS=G.map((g,k)=>{const m=new T.InstancedMesh(g,WM,L[k].length);m.frustumCulled=false;return m});
 return{MS,setz(sicht,t,dt,BO){MS.forEach((m,k)=>{let i=0;for(const w of L[k]){const z=w.b?(w.d<sicht+50&&!w.b.an&&!w.b.vor&&!(BO&&BO.some(o=>Math.hypot(o.x-w.x,o.y+14-w.y)<78))?1:0):w.fest&&sicht>1600||w.d>sicht+w.r*.66||w.fest?1:0;if(w.s==null)w.s=z;else if(z<w.s)w.s=Math.max(z,w.s-dt*1.9);else w.s=Math.min(z,w.s+dt);
   const e=w.s>=1?1:w.s*(1+.45*Math.sin(w.s*Math.PI)),r=w.r*e||.001,at=1+.035*Math.sin(t*.6+w.ph);if(w.s<=0)continue;A.makeRotationY(w.dr);A.scale(V.set(r*at,r*(w.b?.8:.84)/at,r*at));A.setPosition(X(w.x)+Math.sin(t*.16+w.ph)*13,20+w.h+Math.sin(t*.45+w.ph)*4+(w.fest?16:0)+(1-w.s)*50,Z(w.y));m.setMatrixAt(i++,A)}m.count=i;if(m.children[0])m.children[0].count=i;m.visible=i>0;m.instanceMatrix.needsUpdate=true})}}}
// ---------- Eisdecke: jede Scholle ist die Zelle um ihren Rasterpunkt. Bricht sie, treiben drei Stücke auseinander, beim Zufrieren wachsen sie wieder zusammen ----------
const wackel=(a,b)=>{const s=Math.sin(a*12.9898+b*78.233)*43758.5453;return s-Math.floor(s)};
function eis(sz){const E=C.EIS;if(!E)return null;same=7;const P=[],N=[],F0=[],K=[],n=E.N,oben=new T.Color(),seite=new T.Color(0x86b9dc);
 E.P.forEach((p,k)=>{if(!p.eis||hoehe(p.x,p.y)>16)return;const i=k%n,j=(k/n)|0;let L=[[p.x-70,p.y-70],[p.x+70,p.y-70],[p.x+70,p.y+70],[p.x-70,p.y+70]];
  for(let b=-2;b<3;b++)for(let a=-2;a<3;a++){const q=E.P[(j+b)*n+i+a];if(!a&&!b||!q||i+a<0||i+a>=n)continue;const nx=q.x-p.x,ny=q.y-p.y,l=Math.hypot(nx,ny),t0=wackel(Math.min(k,(j+b)*n+i+a),Math.max(k,(j+b)*n+i+a)),m=(nx*(q.x+p.x)+ny*(q.y+p.y))/2-l*(!q.eis?1.5:t0<.5?0:t0<.8?.8:2.1),f=v=>v[0]*nx+v[1]*ny-m,O=[];L.forEach((v,t)=>{const u=L[(t+1)%L.length],d=f(v),e=f(u);if(d<=0)O.push(v);if(d*e<0){const s=d/(d-e);O.push([v[0]+(u[0]-v[0])*s,v[1]+(u[1]-v[1])*s])}});L=O}
  const h=5.2+R()*2.2,A=L.map(([x,y])=>[X(x),Z(y)]),c0=[X(p.x)+(R()-.5)*14,Z(p.y)+(R()-.5)*14],z={p,von:P.length/3,q:0,S:[],vor:0},m=A.length;oben.set([0xffffff,0xf7fbff,0xeff6ff][Math.floor(R()*3)]);
  const cut=[0,Math.round(m/3),Math.round(m*2/3),m];for(let t=0;t<3;t++){const W=[c0];for(let v=cut[t];v<=cut[t+1];v++)W.push(A[v%m]);if(W.length<3)continue;let cx=0,cz=0;for(const v of W){cx+=v[0]/W.length;cz+=v[1]/W.length}const von=P.length/3;
   const pt=(v,y,nx,ny,nz,c)=>{P.push(v[0],y,v[1]);N.push(nx,ny,nz);F0.push(c.r,c.g,c.b)};
   for(let v=1;v<W.length-1;v++){pt(W[0],h,0,1,0,oben);pt(W[v+1],h,0,1,0,oben);pt(W[v],h,0,1,0,oben)}
   for(let v=0;v<W.length;v++){const a=W[v],b=W[(v+1)%W.length],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,q=[dz/l,0,-dx/l];pt(a,h,...q,seite);pt(b,h,...q,seite);pt(b,-7,...q,seite);pt(a,h,...q,seite);pt(b,-7,...q,seite);pt(a,-7,...q,seite)}
   const ax=cx-c0[0],az=cz-c0[1],l=Math.hypot(ax,az)||1;z.S.push({von,bis:P.length/3,cx,cz,ax:ax/l,az:az/l,k:.3+R()*.2,w:(R()-.5)*1.5})}z.bis=P.length/3;K.push(z)});
 const g=new T.BufferGeometry(),B=new Float32Array(P),CB=new Float32Array(F0),pa=new T.BufferAttribute(new Float32Array(P),3),ca=new T.BufferAttribute(new Float32Array(F0),3);pa.setUsage(T.DynamicDrawUsage||35048);g.setAttribute('position',pa);g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',ca);
 const o=new T.Mesh(g,new T.MeshToonMaterial({vertexColors:true,gradientMap:M.stufen,side:T.DoubleSide}));o.receiveShadow=true;o.frustumCulled=false;sz.add(o);
 return{m:o,setz(dt){pa.clearUpdateRanges();ca.clearUpdateRanges();let neu=false,fn=false;for(const z of K){const p=z.p,ziel=p.auf<=0?0:Math.min(1,p.auf/14);if(Math.abs(ziel-z.q)>.004||z.q>0&&!ziel){z.q=ziel>z.q?Math.min(ziel,z.q+dt*3.4):Math.max(ziel,z.q-dt*.5);const q=z.q,e=1-(1-q)*(1-q);for(const t of z.S){const k=1-(1-t.k)*e,a=t.w*e,c=Math.cos(a)*k,s=Math.sin(a)*k,mx=t.cx+t.ax*13*e,mz=t.cz+t.az*11*e;for(let i=t.von;i<t.bis;i++){const x=B[i*3]-t.cx,y=B[i*3+2]-t.cz;pa.array[i*3]=mx+x*c+y*s;pa.array[i*3+1]=B[i*3+1]-2.6*e;pa.array[i*3+2]=mz-x*s+y*c}}pa.addUpdateRange(z.von*3,(z.bis-z.von)*3);neu=true}
   const v=p.vor?1:0;if(v!==z.vor){z.vor=v;for(let i=z.von*3;i<z.bis*3;i+=3){ca.array[i]=CB[i]*(v?.72:1);ca.array[i+1]=CB[i+1]*(v?.93:1);ca.array[i+2]=CB[i+2]}ca.addUpdateRange(z.von*3,(z.bis-z.von)*3);fn=true}}if(neu)pa.needsUpdate=true;if(fn)ca.needsUpdate=true}}}
window.Welt={wolkenform,WM,X,Z,ZS,BODEN,hoehe,boden,malen,get malt(){return!!MALT},STEGE,MAUER,VOLL,bau(sz){const w=wasser();sz.add(w);for(const q of C.STROM)sz.add(strich(q,w.userData.u));for(let k=0;k<5;k++)sz.add(inselNetz(k));const K=kai();sz.add(kueste(1),kueste(-1),K.mauer,K.strand,...K.stege,schmuck(),baeume(1),baeume(-1));
 boden(C.fresh());const g=new T.PlaneGeometry(BX1-BX0,(BY1-C.KAI)*ZS);g.rotateX(-Math.PI/2);const BK=new T.MeshToonMaterial({map:BT,gradientMap:M.stufen,transparent:true,polygonOffset:true,polygonOffsetFactor:1.5,polygonOffsetUnits:900}),b=new T.Mesh(g,BK);b.position.set(X((BX0+BX1)/2),BODEN+.6,(Z(C.KAI)+Z(BY1))/2);b.receiveShadow=true;sz.add(b);
 const wo=wolken();sz.add(...wo.MS);if(WINTER){const wr=M.wrack();wr.position.set(X(C.INS[3][0]+2),0,Z(C.INS[3][1]-8));wr.rotation.set(.16,.5,.12);wr.scale.setScalar(1.05);sz.add(wr)}else if(MOOR){const wr=M.wrack();wr.position.set(X(C.INS[3][0]+4),-2,Z(C.INS[3][1]-4));wr.rotation.set(.2,-.4,.08);wr.scale.setScalar(1.05);sz.add(wr)}else if(!KREIDE){const wr=M.wrack();wr.position.set(X(880),-4,Z(607));wr.rotation.set(.22,.35,.1);wr.scale.setScalar(1.15);const ru=M.ruine();ru.position.set(X(380),insel(4,400,285)-2,Z(285));ru.scale.setScalar(1.35);sz.add(wr,ru)}return{wasser:w,eis:eis(sz),wolken:wo,kai:K,LM,WM}}};
})();
