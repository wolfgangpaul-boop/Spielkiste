// Schatzwache: Bild. Zeichnet den Stand aus schatzwache-kern.js, dazu Teilchen, Blitze, umfallende Goblins und die Kamera.
window.SchatzWelt=function(cv){
'use strict';
const T=THREE,K=TDKern,M=Modelle,A=SchatzModelle,PI=Math.PI,R=Math.random,kl=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,k)=>a+(b-a)*k,ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches;
const U=1/70,UG=.0195,rd=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});rd.toneMapping=T.NoToneMapping;
const sz=new T.Scene();sz.background=new T.Color(0x7fb34a);const cam=new T.PerspectiveCamera(27,1,1,140);
const sonne=new T.DirectionalLight(0xfff0cc,2.5);sonne.position.set(-5,9,6);sz.add(sonne,new T.HemisphereLight(0xe4ecff,0x8f8a60,1.45));
const KONT=M.konturMat({f:0x1c1018,m:.72,d:.22}),KONT2=M.konturMat({f:0x1c1018,m:.8,d:.25,vc:false});
const geo=b=>{const g=T.mergeGeometries([...b.l,...b.g]);M.kante(g);return T.dicht(g)};
const netz=(g,o)=>{const m=new T.Mesh(g,M.mat);if(!o)m.add(new T.Mesh(g,KONT));return m};
const O=new T.Object3D(),FA=new T.Color();
class Viele{constructor(g,max,o){o=o||{};this.max=max;this.n=0;this.m=new T.InstancedMesh(g,o.mat||M.mat,max);this.m.frustumCulled=false;this.m.setColorAt(0,FA.set(0xffffff));this.m.instanceColor.array.fill(1);if(o.ord)this.m.renderOrder=o.ord;
  if(o.kont!==false){this.k=new T.InstancedMesh(g,o.kont||KONT,max);this.k.instanceMatrix=this.m.instanceMatrix;this.k.frustumCulled=false;this.k.instanceColor=this.m.instanceColor}this.in(o.in||sz)}
 in(s){s.add(this.m);if(this.k)s.add(this.k)}
 leer(){this.n=0}
 mat(m,f){if(this.n>=this.max)return;this.m.setMatrixAt(this.n,m);this.m.setColorAt(this.n,Array.isArray(f)?FA.setRGB(f[0],f[1],f[2]):FA.set(f==null?0xffffff:f));this.n++}
 an(x,y,z,s,rx,ry,rz,f){O.position.set(x,y,z);if(s.length)O.scale.set(s[0],s[1],s[2]);else O.scale.setScalar(s);O.rotation.set(rx||0,ry||0,rz||0);O.updateMatrix();this.mat(O.matrix,f)}
 fertig(){this.m.count=this.n;this.m.visible=this.n>0;this.m.instanceMatrix.needsUpdate=true;this.m.instanceColor.needsUpdate=true;if(this.k){this.k.count=this.n;this.k.visible=this.n>0}}}
let zufall=77;const Z=()=>{zufall=zufall*16807%2147483647;return zufall/2147483647};

// ---------- Landschaften: gemalt wie eine Comic-Karte ----------
// boden, flecken, rand (Schatten am Weg), gras, erde (Tuscherand innen, Spur, Krümel), wasser (Ufer, tief, hell, Glanz), baum: Modelle mit Farbton
const LAND={
 wiese:{bg:0x7fb34a,boden:'#7fb34a',fl:['#8fc258','#71a441'],rand:'#5b8a36',gras:['#55862f','#a5d468'],bl:['#fff6e0','#ffd84a','#ff9db0'],weg:['#a06f3e','#dcae6c','#cf9c58','#e9c488'],stein:'#cfc4b2',w:['#d9c79c','#2f86b8','#4db3dc','#c9f1ff'],b:[['tanne',null],['baum',null]],d:[['busch',1],['pilz',1],['busch',.9]],rose:1},
 winter:{bg:0xe4edf4,boden:'#e4edf4',fl:['#f6fbff','#cfdde9'],rand:'#a9bfd2',gras:['#a8bccd','#ffffff'],bl:['#ffffff','#d6ecff','#ffffff'],weg:['#8b7a72','#c3b3a6','#ab9a8d','#dccfc4'],stein:'#f2f7fb',w:['#ffffff','#7fb9dc','#b5e2f7','#ffffff'],b:[['tanne',[11,3,14]],['tanne',[4.5,2,7]]],d:[['schneemann',1],['fels',.8],['schneemann',.8]],fels:[1.25,1.3,1.45]},
 wueste:{bg:0xe9c983,boden:'#e9c983',fl:['#f2d899','#dcb76c'],rand:'#c09a52',gras:['#b98f48','#f7e4b2'],bl:['#f7e4b2','#c98f4a','#f7e4b2'],weg:['#9a5f3a','#cf8f5c','#b97848','#e3ab78'],stein:'#f0dcb4',w:['#7fae48','#2a8fa8','#4cc3cf','#d5fbf4'],b:[['kaktus',null],['kaktus',[1.05,1.1,.9]]],d:[['kaktus',.8],['fels',.8],['knochen',1]],fels:[1.25,1,.75],rose:1},
 vulkan:{bg:0x5d4b55,boden:'#5d4b55',fl:['#6b5761','#4f3f49'],rand:'#3a2c36',gras:['#3f313a','#7d6670'],bl:['#ff9a3c','#ffcf4a','#ff7a3c'],weg:['#6d4a44','#a5806f','#8d695a','#bd9886'],stein:'#8a7a84',w:['#2a1c22','#e2481c','#ff9a2c','#ffe98a'],b:[['duerr',null],['fels',[.62,.52,.6]]],d:[['fels',.9],['duerr',.9],['knochen',1]],fels:[.7,.58,.66],tier:'echse'},
 sumpf:{bg:0x5f8f62,boden:'#5f8f62',fl:['#6c9e6a','#527f58'],rand:'#3f6448',gras:['#3f6d45','#92c47a'],bl:['#d9a7f0','#bdf06a','#d9a7f0'],weg:['#5d4a3a','#9c8260','#86704f','#b49a74'],stein:'#a8b39a',w:['#7d9150','#35614e','#5a9a5c','#c3f09a'],b:[['schirmpilz',null],['baum',[.7,.95,.85]]],d:[['schirmpilz',.7],['schilf',1],['pilz',1]],fels:[.75,.9,.75],rose:1,tier:'frosch'},
 strand:{bg:0xf2dba0,boden:'#f2dba0',fl:['#f9e8ba','#e6ca88'],rand:'#caa865',gras:['#cfae68','#fff6d8'],bl:['#ff9d8a','#ffffff','#ffd0b0'],weg:['#a8794c','#d9a56c','#c69159','#ecc18c'],stein:'#fff2d8',w:['#fff4cf','#1f93b5','#45c4d6','#e2fdff'],b:[['palme',null],['palme',[1.05,1.1,.85]]],d:[['palme',.7],['fels',.8],['busch',.8]],fels:[1.2,1.08,.9],tier:'krebs'},
 friedhof:{bg:0x59628a,boden:'#59628a',fl:['#656f99','#4d5579'],rand:'#3a4062',gras:['#3f4668','#8d98c4'],bl:['#cdd6ff','#a9f0d0','#cdd6ff'],weg:['#544a5c','#8f8296','#7a6e84','#aba0b2'],stein:'#c3c6dc',w:['#454a68','#2f7f78','#4cc0a4','#c8ffe6'],b:[['duerr',[1.1,1.1,1.6]],['tanne',[.65,.6,1.25]]],d:[['grab',.95],['grab',.85],['knochen',1]],fels:[.95,.95,1.35],tier:'geist'},
 zucker:{bg:0xf9c4d6,boden:'#f9c4d6',fl:['#fdd6e3','#f1b0c8'],rand:'#d98ba9',gras:['#e58fb0','#ffffff'],bl:['#ffffff','#8fdcf2','#fff0a0'],weg:['#7a4a34','#b57a52','#9e6643','#cf9a70'],stein:'#fff6ee',w:['#fff6ee','#7a4326','#a5623a','#e8b88e'],b:[['lolli',null],['stange',null]],d:[['bonbon',1.1],['lolli',.7],['bonbon',1]],fels:[1.9,1.2,1.5],tier:'gummi'}};
 LAND.wiese.tier='huhn';LAND.winter.tier='pinguin';LAND.wueste.tier='kaefer';
let L_=LAND.wiese;const BX=9,BZ=12,cB=document.createElement('canvas'),qB=Math.min(86,(rd.capabilities.maxTextureSize||4096)/BZ/2);cB.width=BX*2*qB;cB.height=BZ*2*qB;const tB=new T.CanvasTexture(cB);tB.colorSpace=T.SRGBColorSpace;tB.anisotropy=4;
{const b=new T.Mesh(new T.PlaneGeometry(BX*2,BZ*2),new T.MeshBasicMaterial({map:tB}));b.rotation.x=-PI/2;sz.add(b)}
const rundum=new T.Mesh(new T.PlaneGeometry(140,140),new T.MeshBasicMaterial({color:0x7fb34a}));rundum.rotation.x=-PI/2;rundum.position.y=-.02;sz.add(rundum);
const scheibe=(()=>{const g=new T.CircleGeometry(1,18);g.rotateX(-PI/2);return g})(),SCHM=new T.MeshBasicMaterial({color:0x1c2a14,transparent:true,opacity:.34,depthWrite:false});
const fest=new Viele(scheibe,260,{mat:SCHM,kont:false}),schatten=new Viele(scheibe,260,{mat:SCHM,kont:false,ord:1});
const DK={};for(const k in A.DING)DK[k]=geo(A.DING[k]());
const wald={};for(const[k,n]of[['tanne',150],['baum',110],['kaktus',150],['duerr',110],['busch',40],['fels',130],['pilz',16],['seerose',3],['schneemann',10],['knochen',10],['palme',150],['schirmpilz',110],['schilf',10],['grab',10],['lolli',110],['stange',110],['bonbon',10]])wald[k]=new Viele(DK[k],n);
const hoehlen=[0,1].map(()=>{const h=netz(geo(A.hoehle()));h.scale.setScalar(1/58);h.visible=false;sz.add(h);return h});
const fackeln=[],FG=[];for(let i=0;i<6;i++){const f=netz(geo(A.fackel()));f.scale.setScalar(U*1.15);f.visible=false;sz.add(f);FG.push(f)}
const TT=A.truhe().map(b=>netz(geo(b))),truhen=[0,1].map(i=>{const g=new T.Group(),L=i?TT.map(t=>netz(t.geometry)):TT;g.add(...L);g.scale.setScalar(1/52);L[1].position.set(0,43,-24);L[2].position.set(0,40,0);g.L=L;g.deckel=0;sz.add(g);return g}),wagenN=netz(geo(A.goldkarren()));wagenN.scale.setScalar(UG);wagenN.visible=false;sz.add(wagenN);
const RMAX=1100,rg=new T.BufferGeometry(),rc=new Float32Array(RMAX*8);rg.setAttribute('position',new T.BufferAttribute(new Float32Array(RMAX*6),3));rg.setAttribute('color',new T.BufferAttribute(rc,4));let RN=0;
function land(){L_=LAND[K.KARTEN[K.KA].art];zufall=77+K.KA*991;const SP=K.spuren(.25),nah=(x,z)=>{let m=99;for(const o of SP)m=Math.min(m,Math.hypot(o.x-x,o.z-z));return m};
 sz.background.set(L_.bg);rundum.material.color.set(L_.bg);const css='#'+L_.bg.toString(16).padStart(6,'0');document.documentElement.style.background=document.body.style.background=css;
 fest.leer();for(const k in wald)wald[k].leer();const hx=K.WEGE.map(W=>W[0].x);
 const baeume=[];let n=0;while(baeume.length<150&&n++<3000){const x=(Z()-.5)*46,z=-24+Z()*39;if(nah(x,z)<1.35||hx.some(h=>Math.hypot(x-h,z+10.4)<2.5)||Math.abs(x)<6.5&&z>-8.3&&z<10||baeume.some(b=>Math.hypot(b.x-x,b.z-z)<1.25))continue;const[a,f]=L_.b[Z()<.55?0:1],e=.8+Z()*.45;baeume.push({x,z});wald[a].an(x,0,z,e/34*(a==='fels'?.7:1),0,Z()*6,0,f);fest.an(x+.3,.012,z-.2,[e*.62,1,e*.5])}
 {const g=cB.getContext('2d');g.setTransform(qB,0,0,qB,0,0);g.translate(BX,BZ);
 g.fillStyle=L_.boden;g.fillRect(-BX,-BZ,BX*2,BZ*2);const fleck=(x,z,r,f)=>{g.fillStyle=f;g.beginPath();for(let i=0;i<=14;i++){const a=i/14*PI*2,w=r*(.8+.22*Math.sin(a*3+x*5)+.12*Math.sin(a*5+z*3));g.lineTo(x+Math.cos(a)*w,z+Math.sin(a)*w*.72)}g.fill()};
 for(let i=0;i<46;i++){const x=(Z()-.5)*17,z=(Z()-.5)*23;fleck(x,z,.6+Z()*1.1,L_.fl[i%2])}
 // Weg: Tuscherand, dunkle Erde, helle Fahrspur
 const FS=K.spuren(.05),spur=(b,f,w)=>{g.fillStyle=f;for(const o of FS){const r=b+w*(Math.sin(o.s*3.1)*.5+Math.sin(o.s*7.7+1)*.5);g.beginPath();g.arc(o.x,o.z,r,0,7);g.fill()}};
 g.save();g.translate(.05,.09);spur(.7,L_.rand,.05);g.restore();spur(.665,'#2a1a18',.045);spur(.615,L_.weg[0],.045);spur(.52,L_.weg[1],.05);
 for(const o of K.spuren(.42,.4)){const d=(Z()-.5)*.6,x=o.x-o.dz*d,z=o.z+o.dx*d;fleck(x,z,.10+Z()*.13,L_.weg[Z()<.5?2:3])}
 for(const o of K.spuren(.9,1)){const q=Z()<.5?-1:1,d=q*(.56+Z()*.1),x=o.x-o.dz*d,z=o.z+o.dx*d,r=.07+Z()*.07;g.fillStyle='#2a1a18';g.beginPath();g.ellipse(x,z,r+.03,r*.8+.03,0,0,7);g.fill();g.fillStyle=L_.stein;g.beginPath();g.ellipse(x,z,r,r*.8,0,0,7);g.fill()}
 g.lineCap='round';for(let i=0;i<330;i++){const x=(Z()-.5)*17.5,z=(Z()-.5)*23.5;if(nah(x,z)<.85||K.HINDER.some(h=>h.art==='teich'&&h.r*1.25>Math.hypot(x-h.x,z-h.z)))continue;g.strokeStyle=L_.gras[i%3?0:1];g.lineWidth=.035;g.beginPath();for(const k of[-1,0,1]){g.moveTo(x+k*.05,z);g.lineTo(x+k*.11,z-.13-(k?0:.05))}g.stroke();if(i%9===0){g.fillStyle=L_.bl[i/9%3|0];for(let k=0;k<5;k++){g.beginPath();g.arc(x+.2+Math.cos(k*1.26)*.05,z+Math.sin(k*1.26)*.05,.035,0,7);g.fill()}if(L_===LAND.wiese){g.fillStyle='#e0862a';g.beginPath();g.arc(x+.2,z,.03,0,7);g.fill()}}}
 // Teich, Eis, Oase oder Lava: Tuscherand, Ufer, tief, hell, Glanz
 for(const h of K.HINDER){if(h.art!=='teich')continue;fleck(h.x+.05,h.z+.1,h.r*1.3,L_.rand);fleck(h.x,h.z,h.r*1.24,'#2a1a18');fleck(h.x,h.z,h.r*1.19,L_.w[0]);fleck(h.x,h.z,h.r*1.02,L_.w[1]);fleck(h.x+.03,h.z+.05,h.r*.86,L_.w[2]);g.strokeStyle=L_.w[3];g.lineWidth=.05;for(const[x,z,l]of[[-.3,-.2,.3],[.15,.25,.36],[-.1,.02,.2]]){g.beginPath();g.moveTo(h.x+x-l/2,h.z+z);g.quadraticCurveTo(h.x+x,h.z+z-.08,h.x+x+l/2,h.z+z);g.stroke()}if(L_.rose)wald.seerose.an(h.x+.28,.02,h.z-.3,1/70,0,.6,0)}
 tB.needsUpdate=true}
 tiereNeu();let m=0;for(let i=0;i<90&&m<10;i++){const q=Z()<.5?-1:1,x=q*(5.85+Z()*.35),z=-7+Z()*15.5;if(nah(x,z)<1.3||K.TRUHE.some(t=>Math.hypot(x-t.x,z-t.z)<1.7)||K.HINDER.some(h=>Math.hypot(h.x-x,h.z-z)<h.r+.6))continue;const[k,e]=L_.d[m++%3];wald[k].an(x,0,z,e/36,0,k==='schneemann'?-x*.12:x*3,0,k==='fels'?L_.fels:null);fest.an(x+.1,.012,z-.06,[.42*e,1,.32*e])}
 for(const h of K.HINDER)if(h.art==='fels'){wald.fels.an(h.x-.1,0,h.z,h.r/20,0,h.x*2,0,L_.fels);fest.an(h.x+.1,.012,h.z-.08,[h.r*1.05,1,h.r*.85])}
 hoehlen.forEach((h,i)=>{h.visible=i<hx.length;if(h.visible)h.position.set(hx[i],0,-10)});fackeln.length=0;const t=K.TRUHE[0],tq=t.x<-3?-1:1,FP=K.TRUHE.length>1?[[t.x+tq*1.1,t.z-.9],[K.TRUHE[1].x-tq*1.1,K.TRUHE[1].z-.9]]:[[t.x+(t.x>4?1:1.25),t.z-.9],[t.x+(t.x>4?1.05:1.25),t.z+.9]];for(const x of hx)FP.push([x-1.35,-8.7],[x+1.35,-8.7]);FG.forEach((f,i)=>{const p=FP[i];f.visible=!!p;if(p){f.position.set(p[0],0,p[1]);fackeln.push(p);fest.an(p[0]+.08,.012,p[1]-.05,[.16,1,.12])}});
 truhen.forEach((g,i)=>{const t=K.TRUHE[i];g.visible=!!t;if(t){g.position.set(t.x,0,t.z);fest.an(t.x+.2,.012,t.z-.12,[1.15,1,1.05])}});fest.fertig();for(const k in wald)wald[k].fertig();
 // Band für die Reichweite
 const RW=K.spuren(.12),I=[],p=rg.attributes.position.array;RN=RW.length;rc.fill(0);RW.forEach((o,i)=>{for(const q of[0,1]){const w=q?.54:-.54;p[(i*2+q)*3]=o.x-o.dz*w;p[(i*2+q)*3+1]=.018;p[(i*2+q)*3+2]=o.z+o.dx*w;rc.set([1,.93,.35,0],(i*2+q)*4)}if(i&&RW[i-1].p===o.p)I.push(i*2-2,i*2,i*2-1,i*2-1,i*2,i*2+1)});rg.setIndex(I);rg.attributes.position.needsUpdate=true}
// ---------- Türme ----------
const TG={},stufe=w=>[0,1,1,2,2][Math.max(...w)],NW=[0,0,0];
const tgeo=(a,w)=>{const k=a+w.join('');return TG[k]||(TG[k]=(()=>{const[f,q,h]=A.TURM[a](stufe(w));A.zier(a,f,q,w,h);return{f:geo(f),k:geo(q),h}})())};
let TU=new Map();
function turmNetz(a,w){const q=tgeo(a,w),g=new T.Group(),f=netz(q.f),k=netz(q.k);k.position.y=q.h;g.add(f,k);g.scale.setScalar(U);return{g,k,h:q.h,a,key:a+w.join(''),gr:1+.045*Math.max(...w)+(w.includes(4)?.1:0),neu:0,ruck:0,w:0}}
function tuerme(S,dt,B){const da=new Set(S.T.map(t=>t.id));for(const[id,n]of TU)if(!da.has(id)){sz.remove(n.g);TU.delete(id)}
 for(const t of S.T){const i=t.id;let n=TU.get(i);if(n&&(n.key!==t.a+t.w.join('')||n.x!==t.x||n.z!==t.z)){sz.remove(n.g);n=null}
  if(!n){n=turmNetz(t.a,t.w);n.x=t.x;n.z=t.z;n.g.position.set(t.x,0,t.z);n.w=t.winkel;TU.set(i,n);sz.add(n.g)}
  schatten.an(t.x+.1,.016,t.z-.07,[.68,1,.58]);
  const wucht=t.a==='kanone'||t.a==='moerser';n.neu+=dt;n.ruck=Math.max(0,n.ruck-dt*(wucht?2.6:6));const p=kl(n.neu/.32,0,1),e=1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2),an=n.gr*(B.wahl===i?1.07+Math.sin(zeit*6)*.015:1),taub=t.taub>0;
  n.g.scale.set(U*an*(1+(1-e)*.4),U*an*e,U*an*(1+(1-e)*.4));let d=t.winkel-n.w;d=Math.atan2(Math.sin(d),Math.cos(d));if(!taub)n.w+=d*Math.min(1,dt*16);n.g.rotation.z=taub?Math.sin(zeit*9)*.05:0;
  const kr=n.k;if(t.a==='eis'){kr.rotation.y=zeit*(taub?.2:1.1)+i;kr.position.y=n.h+(taub?-10:Math.sin(zeit*2.2+i)*3);kr.scale.setScalar(1+n.ruck*.28)}else if(t.a==='blitz'){kr.rotation.y=zeit*(taub?.3:2.4);kr.scale.setScalar(1+n.ruck*.22);kr.position.y=n.h}
  else if(t.a==='mine'){const f=Math.max(0,Math.sin(zeit*.9+i));kr.position.set(0,2,22+f*20);kr.scale.setScalar(1+n.ruck*.2)}else if(t.a==='trommel'){const q=taub?0:Math.pow(Math.max(0,Math.sin(zeit*7+i)),4);kr.scale.set(1+q*.07,1-q*.1,1+q*.07);kr.position.y=n.h}
  else{kr.rotation.set(taub?.35:t.a==='drache'?Math.sin(zeit*2+i)*.05:0,n.w,0,'YXZ');const z=t.a==='drache'?-n.ruck*4:n.ruck*(wucht?13:6);kr.position.set(-Math.sin(n.w)*z,n.h,-Math.cos(n.w)*z)}
  // Ultimate: goldener Schein am Boden und kreisende Sterne, voll aufgeladen heller
  if(K.spitze(t)&&!taub){const v=t.kraft>=1;V.frost.an(t.x,.022,t.z,(v?.95:.8)+Math.sin(zeit*5+i)*.05,0,0,0,v?0xffd23f:0xffb84a);for(let j=0;j<3;j++){const a=zeit*(v?2.600:1.300)+j*PI*2/3+i;V.stern.an(t.x+Math.cos(a)*.66,.35+Math.sin(zeit*2+j*2)*.12,t.z+Math.sin(a)*.5,v?.11:.075,-.6,0,a)}}
  if(taub)for(let j=0;j<4;j++){const a=zeit*3.4+j*PI/2;V.stern.an(t.x+Math.cos(a)*.5,(n.h+44)*U,t.z+Math.sin(a)*.35,.12,-.6,0,a)}
  else if(B.reich&&B.reich.has(i))V.hoch.an(t.x+.46,(n.h+34)*U+Math.sin(zeit*4+i)*.05,t.z+.1,U*.95,-.5,0,0)}}
// Turm am Finger: farbig, wo er stehen darf, rot, wo nicht
const ROT=M.mat.clone();ROT.color=new T.Color(0xff5a48);let geistN=null;
function geist(a,x,z,ok,dt){if(geistN&&geistN.a!==a){sz.remove(geistN.g);geistN=null}if(!a)return;if(!geistN){geistN=turmNetz(a,NW);sz.add(geistN.g);geistN.x=x;geistN.z=z}const k=Math.min(1,(dt||.016)*30);geistN.x+=(x-geistN.x)*k;geistN.z+=(z-geistN.z)*k;geistN.g.position.set(geistN.x,.12+Math.sin(zeit*7)*.03,geistN.z);if(geistN.ok!==ok){geistN.ok=ok;for(const m of geistN.g.children)m.material=ok?M.mat:ROT}schatten.an(geistN.x,.02,geistN.z,.62)}

// Reichweite: Der Weg leuchtet dort auf, wo der Turm hintrifft
const reichM=new T.Mesh(rg,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide}));reichM.frustumCulled=false;sz.add(reichM);
// Dazu eine blasse Scheibe: Beim freien Bauen muss man sehen, wie weit ein Turm reicht (bewusste Ausnahme von der Regel „keine Kreise am Boden“, ohne Rand und Linie)
const kreis=new T.Mesh((()=>{const g=new T.CircleGeometry(1,48);g.rotateX(-PI/2);return g})(),new T.MeshBasicMaterial({color:0xfff3c0,transparent:true,opacity:.17,depthWrite:false}));kreis.position.y=.014;kreis.visible=false;sz.add(kreis);
function reichweite(z,dt){let an=0;kreis.visible=!!z&&z.r<20&&!z.weg;if(kreis.visible){kreis.position.x=z.x;kreis.position.z=z.z;kreis.scale.set(z.r,1,z.r);kreis.material.color.set(z.rot?0xff6a50:0xfff3c0)}if(z&&z.rot)z=null;for(let i=0;i<RN*2;i++){const x=rg.attributes.position.getX(i),y=rg.attributes.position.getZ(i),w=z?kl((z.r-Math.hypot(x-z.x,y-z.z))*5,0,1)*.62:0;rc[i*4+3]+=(w-rc[i*4+3])*Math.min(1,dt*14);if(rc[i*4+3]>.01)an=1}reichM.visible=!!an;rg.attributes.color.needsUpdate=true}

// ---------- Dinge in großer Zahl ----------
const billig=(f,o)=>new T.MeshBasicMaterial(Object.assign({color:f},o));
const wolkeG=(()=>{const g=new T.IcosahedronGeometry(1,2);M.kante(g);return g})(),blatt=new T.PlaneGeometry(1,1);
const V={pfeil:new Viele(DK.pfeil,90),kugel:new Viele(DK.kugel,40),fass:new Viele(DK.fass,3),muenze:new Viele(DK.muenze,110),brocken:new Viele(DK.brocken,150),splitter:new Viele(DK.splitter,150),hoch:new Viele(DK.hoch,40),stern:new Viele(DK.stern,140),
 wolke:new Viele(wolkeG,150,{mat:new T.MeshToonMaterial({color:0xffffff,gradientMap:M.stufen,emissive:0x2a2622}),kont:KONT2}),flamme:new Viele(wolkeG,70,{mat:billig(0xffffff)}),
 b1:new Viele(new T.BoxGeometry(1,1,1),110,{mat:billig(0x9a6bff),kont:false}),b2:new Viele(new T.BoxGeometry(1,1,1),110,{mat:billig(0xffffff),kont:false}),pech:new Viele(scheibe,60,{mat:billig(0x2b1c2c),kont:false}),pechg:new Viele(scheibe,40,{mat:billig(0x5b4560),kont:false}),frost:new Viele(scheibe,44,{mat:billig(0xd8f6ff,{transparent:true,opacity:.42,depthWrite:false}),kont:false}),
 l1:new Viele(blatt,110,{mat:billig(0x1c1018,{depthTest:false}),kont:false,ord:8}),l2:new Viele(blatt,110,{mat:billig(0xffffff,{depthTest:false}),kont:false,ord:9})};
const GT={};for(const k in A.TEIL)GT[k]=new Viele(geo(A.TEIL[k]),k==='bein'?260:k==='karren'?8:130);
const A0=new T.Matrix4(),A1=new T.Matrix4(),Q=new T.Quaternion(),Q2=new T.Quaternion(),E=new T.Euler(),P=new T.Vector3(),SK=new T.Vector3(),EINS=new T.Vector3(1,1,1);
const teil=(k,x,y,z,rx,ry,rz,f)=>{A1.compose(P.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),EINS).premultiply(A0);GT[k].mat(A1,f)};
const TYP={goblin:[1,'leib0','kopf0','keule'],flitz:[.86,'leib1','kopf1','keule'],panzer:[1.24,'leib2','kopf2','keule'],bombe:[1.05,'leib0','kopf0',null],schamane:[1.1,'leib4','kopf4','stab'],karren:[1.25],boss:[2.6,'leib3','kopf3','keule3'],busch:[1.08,'leib0','kopf0','keule'],schwein:[1.05,'leib1','kopf0','keule'],dieb:[1.35,'leib5','kopf5',null],ballon:[1,'leib0','kopf0',null]};
// g: a, x y z, dreh, gang, geht, sack, f (Farbe), quer (Drehachse beim Fliegen), s, haut (Schlag 0..1)
function goblin(g){const Y=TYP[g.a],s=UG*Y[0]*(g.s==null?1:g.s),hop=g.geht?Math.abs(Math.sin(g.gang))*3.400:0,b=g.geht?Math.sin(g.gang)*.9:0,f=g.f;
 Q2.setFromEuler(E.set(g.kx||0,g.dreh,(g.kz||0)+(g.geht?Math.sin(g.gang)*.1:0),'YXZ'));E.order='XYZ';const q=g.quetsch||0;A0.compose(P.set(g.x,g.y,g.z),Q2,SK.set(s*(1+q*.3),s*(1-q*.35),s*(1+q*.3)));
 if(g.a==='karren'){const w=g.geht?Math.sin(g.gang*1.3)*.04:0;teil('karren',0,0,0,w,0,w,f);for(const[x,z,k]of[[-11,14,0],[11,12,1],[-9,-12,0],[10,-14,0]]){const h=Math.abs(Math.sin(g.gang*.7+x))*4;teil('leib0',x,20+h,z,0,0,0,f);teil(k?'kopf1':'kopf0',x,50+h,z+2,-.2,Math.sin(g.gang*.2+z)*.6,0,f)}if(g.sack)teil('sack',0,52,-2,0,0,0,null);return}
 if(g.tarn){const w=g.geht?Math.sin(g.gang)*.12:0;if(g.geht){teil('bein',-4.6,12,0,b,0,0,f);teil('bein',4.6,12,0,-b,0,0,f)}teil('tarn',0,g.geht?3+hop:-2,0,0,0,w,f);return}
 if(g.a==='ballon'){const q=Math.sin(g.gang*.45),y=34+q*4,k=q*.12;teil('bein',-4.6,12+y,0,.5+b*.4,0,0,f);teil('bein',4.6,12+y,0,.5-b*.4,0,0,f);teil('leib0',0,y-1,0,0,0,k,f);teil('kopf0',0,32+y,3,-.3,Math.sin(g.gang*.2)*.5,k,f);teil('ballon',0,54+y,0,0,0,-k,f);if(g.sack)teil('sack',0,y-12,2,0,0,k,null);return}
 if(g.a==='schwein'){const w=g.geht?Math.sin(g.gang*1.4)*.13:0;teil('schwein',0,hop*1.5,0,w,0,0,f);teil('leib1',0,20+hop*2,-4,0,0,0,f);teil('kopf0',0,53+hop*2.200,-1,-.2,0,Math.sin(g.gang)*.12,f);teil('keule',11,46+hop*2,0,-1.700+Math.sin(g.gang)*.5,0,0,f);if(g.sack)teil('sack',0,64+hop*2,-16,-.3,0,0,null);return}
 teil('bein',-4.6,12+hop,0,b,0,0,f);teil('bein',4.6,12+hop,0,-b,0,0,f);teil(Y[1],0,hop-1,0,g.geht?(g.a==='flitz'?.28:.12):.04,0,0,f);
 teil(Y[2],0,32+hop,3,-.26+(g.geht?Math.sin(g.gang*2)*.07:0),g.geht?0:Math.sin(g.gang*.3)*.5,0,f);
 if(g.a==='bombe')teil('bombe',0,58+hop,2,0,0,Math.sin(g.gang)*.12,f);else if(Y[3])teil(Y[3],11,22+hop,1,g.haut?-2.3+g.haut*2:-.5+b*.6,0,0,f);
 if(g.a==='busch')teil('laub',0,34+hop,2,-.2,0,0,f);if(g.a==='panzer')teil('schild',-9,24+hop,12,0,-.25,0,f);if(g.sack){const k=g.a==='boss'?.8:1;A1.makeScale(k,k,k);teil('sack',0,g.a==='bombe'?30:44+hop,-14,-.3,0,Math.sin(g.gang)*.16,null)}}

// ---------- Teilchen ----------
let teile=[],leichen=[],blitze=[],frost=[],flug=[];const neuT=p=>{if(teile.length<360)teile.push(Object.assign({t:0,vx:0,vy:0,vz:0,rx:R()*6,rz:R()*6,w:(R()-.5)*14},p))};
const FEU=[[0,0xfff3b0],[.13,0xffb52a],[.32,0xf0561a],[.5,0x6a4a44],[.75,0x4a3c40]];
function wolke(x,y,z,n,s,f,v){for(let i=0;i<n;i++){const a=R()*7;neuT({k:'w',x:x+Math.cos(a)*s*.4,y:y+R()*s*.4,z:z+Math.sin(a)*s*.4,vx:Math.cos(a)*(v||.6)*R(),vy:.4+R()*.7,vz:Math.sin(a)*(v||.6)*R(),s:s*(.5+R()*.6),f,l:.45+R()*.35})}}
function brocken(x,y,z,n,f,v){for(let i=0;i<n;i++){const a=R()*7,q=v*(.4+R()*.7);neuT({k:'b',x,y,z,vx:Math.cos(a)*q,vy:2+R()*v*1.1,vz:Math.sin(a)*q,s:.05+R()*.09,f:f[i%f.length],l:.8+R()*.5,g:13})}}
function bumm(x,z,r,dick){for(let i=0;i<(dick?24:12);i++){const a=R()*7,v=r*(1.2+R()*2.6);neuT({k:'w',feuer:1,x:x+Math.cos(a)*.15,y:.25+R()*.4,z:z+Math.sin(a)*.15,vx:Math.cos(a)*v,vy:1+R()*3*r,vz:Math.sin(a)*v,s:r*(.24+R()*.26),l:.5+R()*.45,b:4.500})}brocken(x,.2,z,dick?26:12,[0x8a5c38,0xb98a54,0x6fa03f],dick?6:4);ruettel=Math.max(ruettel,dick?.5:.13)}
const EISF=[0xbff0ff,0x7fd3fa,0xffffff];
function funken(x,y,z,n,f){for(let i=0;i<n;i++)neuT({k:'f',x,y,z,vx:(R()-.5)*7,vy:1.500+R()*4,vz:(R()-.5)*7,s:.07+R()*.07,f:f[i%f.length],l:.35+R()*.3,g:9})}
function eisstoss(x,z,r){frost.push({x,z,r,t:0});for(let i=0;i<13;i++){const a=i/13*PI*2+R()*.3,v=r*2.5;neuT({k:'s',x:x+Math.cos(a)*.5,y:.3,z:z+Math.sin(a)*.5,vx:Math.cos(a)*v,vy:.9+R(),vz:Math.sin(a)*v,s:.07+R()*.06,f:EISF[i%3],l:.36+R()*.12,g:3})}}
function blitz(x,y,z,L){const N=[[x,y,z],...L.map(p=>[p[0],p[2]==='boss'?1.6:p[2]==='ballon'?1.300:.6,p[1]])];for(let i=1;i<N.length;i++){const a=N[i-1],b=N[i],n=Math.max(3,Math.ceil(Math.hypot(a[0]-b[0],a[2]-b[2])*3.2));blitze.push({a,b,n,t:-(i-1)*.03})}for(const p of N.slice(1))for(let i=0;i<4;i++)neuT({k:'f',x:p[0],y:p[1],z:p[2],vx:(R()-.5)*5,vy:1+R()*3,vz:(R()-.5)*5,s:.06+R()*.05,f:i%2?0xffffff:0xffe25a,l:.25+R()*.2,g:8})}
// Feueratem: Flammenballen in Blickrichtung oder rundum
function feuer(m,x,z,r,ring){const n=ring?9:4;for(let i=0;i<n;i++){const a=ring?R()*7:Math.atan2(m[0]-x,m[2]-z)+(R()-.5)*.75,v=r*(1.9+R()*.9);neuT({k:'w',feuer:1,x:ring?x+Math.sin(a)*.5:m[0],y:m[1]-.05,z:ring?z+Math.cos(a)*.5:m[2],vx:Math.sin(a)*v,vy:-.4+R()*.5,vz:Math.cos(a)*v,s:.17+R()*.16,l:.38+R()*.14,b:.8})}}
function heilung(x,z){for(let i=0;i<14;i++){const a=i/14*PI*2;neuT({k:'f',x:x+Math.cos(a)*.3,y:.7,z:z+Math.sin(a)*.3,vx:Math.cos(a)*3,vy:1,vz:Math.sin(a)*3,s:.12,f:i%2?0x8dff6a:0xeaffd8,l:.5})}}
// Gefallene fliegen weg, je nachdem was sie getroffen hat
function falle(f,art,x,z){if(f.a==='ballon'){brocken(f.x,2,f.z,12,[0xe2442f,0xff9a86],3);wolke(f.x,2,f.z,4,.2,0xffffff,1);falle({a:'goblin',x:f.x,z:f.z,dx:f.dx,dz:f.dz},art,x,z);const l=leichen[leichen.length-1];if(l){l.y=1;l.vy=1.500;l.l=1.300}return}const Y=TYP[f.a],dx=f.x-x,dz=f.z-z,l=Math.hypot(dx,dz)||1,w=art==='knall'?4.4:art==='kanone'?3:art==='bogen'?1.6:.7,boss=f.a==='boss',c=boss?.3:f.a==='panzer'?.7:1;
 if(art==='eis'){for(let i=0;i<(boss?50:14);i++)neuT({k:'s',x:f.x+(R()-.5)*.4*Y[0],y:.2+R()*.8*Y[0],z:f.z+(R()-.5)*.4,vx:(R()-.5)*4,vy:1+R()*3,vz:(R()-.5)*4,s:.07+R()*.1,f:EISF[i%3],l:.6+R()*.4,g:12});if(!boss)return}
 leichen.push({a:f.a,x:f.x,y:.05,z:f.z,vx:dx/l*w*c*(.7+R()*.6)+(R()-.5),vy:(art==='knall'?6.2:art==='kanone'?4.6:3)*(boss?1.25:c)*(.85+R()*.3),vz:dz/l*w*c*(.7+R()*.6)+(R()-.5),dreh:Math.atan2(f.dx,f.dz),kx:0,kz:0,wx:(R()<.5?-1:1)*(boss?2.6:6+R()*7),wz:(R()-.5)*8,t:0,l:boss?1.6:.85+R()*.25,f:art==='blitz'||art==='brand'||art==='drache'?0x3a3034:art==='knall'||art==='kanone'?0x7a6a62:null,gang:R()*6})}
// Dinge, die zu einem Punkt am Bildschirm oder zur Truhe fliegen
function fliege(k,x,y,z,warte,ziel,an){flug.push({k,x,y,z,t:-(warte||0),ziel,an,dx:(R()-.5)*1.4,dz:(R()-.5)*1.2,dy:.8+R()*.8})}

// ---------- Kamera ----------
let zeit=0,ruettel=0,bw=1,bh=1,dist=20;let PITCH=57*PI/180;const BL=new T.Vector3(0,0,0),eck=(x,a,b)=>[-x,x].flatMap(q=>[a,b].map(z=>new T.Vector3(q,0,z)));
// Zwei Sichten: die Karte im Spiel und das Dorf am Start
const SICHT={karte:{E:eck(5.8,-8.1,8.1),g0:57,g1:74},dorf:{E:eck(6.75,-9.2,8.7),g0:46,g1:56}};let modus='karte';
const stelle=(d,rx,ry)=>{cam.position.set(BL.x+(rx||0),BL.y+Math.sin(PITCH)*d+(ry||0),BL.z+Math.cos(PITCH)*d);cam.lookAt(BL.x+(rx||0),BL.y+(ry||0),BL.z);cam.updateMatrixWorld()};
let ver=0,VON=null,NACH=null;
function groesse(oben,unten,weich){const alt=[PITCH,dist,ver];oben=oben||64;unten=unten||112;const N=SICHT[modus];bw=cv.clientWidth||innerWidth;bh=cv.clientHeight||innerHeight;rd.setPixelRatio(Math.min(2,devicePixelRatio||1));rd.setSize(bw,bh,false);cam.clearViewOffset();cam.aspect=bw/bh;cam.updateProjectionMatrix();BL.set(0,0,0);
 const mass=()=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const e of N.E){P.copy(e).project(cam);a=Math.min(a,P.x);b=Math.max(b,P.x);c=Math.min(c,-P.y);d=Math.max(d,-P.y)}return[(b-a)/2*bw,(d-c)/2*bh,((c+d)/2+1)/2*bh]};
 // Auf hohen Handys schaut die Kamera steiler, damit die Karte die Höhe nutzt
 let q;for(let g=N.g0;g<=N.g1;g+=1){PITCH=g*PI/180;let u=6,o=110;for(let i=0;i<24;i++){const m=(u+o)/2;stelle(m);q=mass();if(q[0]>bw||q[1]>bh-oben-unten)u=m;else o=m}dist=o;stelle(dist);q=mass();if(q[1]>bh-oben-unten-24)break}ver=q[2]-(oben+(bh-oben-unten)/2);NACH=[PITCH,dist,ver];VON=weich&&!ruhig?{a:alt,t:0}:null;if(VON)gleite(0);else cam.setViewOffset(bw,bh,0,ver,bw,bh);M.strich.value.set(2.9/bw,2.9/bh)}
// ---------- Dorf ----------
let dorf=null,fahrt=9,blick=-1,blickT=0,na=0;const BZ_=new T.Vector3();
// Weicher Übergang zwischen Kartenwahl und Spiel
function gleite(dt){VON.t=Math.min(1,VON.t+dt/.7);const t=VON.t,e=t*t*(3-2*t);[PITCH,dist,ver]=NACH.map((b,i)=>mix(VON.a[i],b,e));cam.setViewOffset(bw,bh,0,ver,bw,bh);if(t>=1)VON=null}
function sicht(n){if(modus===n)return;modus=n;if(n==='dorf'&&!dorf)dorf=SchatzDorf({geo,netz,Viele,DK,U,scheibe,turmNetz,KONT,haufenG:TT[2].geometry,truhenG:TT.map(t=>t.geometry)});const z=n==='dorf'?dorf.sz:sz;for(const L of[V,GT])for(const k in L)L[k].in(z);teile=[];leichen=[];blitze=[];frost=[];BL.set(0,0,0)}
const DH={wolke,get neuT(){return neuT},goblin:g=>goblin(g),falle:(f,a,x,z)=>falle(f,a,x,z),blitz:(...a)=>blitz(...a),feuer:(...a)=>feuer(...a),eisstoss:(...a)=>eisstoss(...a),
 ton(a){if(dorfE.length<9)dorfE.push(a)},knall(x,z){dorfE.push('bumm');for(let i=0;i<9;i++){const a=R()*7,v=.8+R()*1.6;neuT({k:'w',feuer:1,x,y:.25+R()*.3,z,vx:Math.cos(a)*v,vy:1+R()*2,vz:Math.sin(a)*v,s:.16+R()*.16,l:.45+R()*.35,b:4.5})}brocken(x,.2,z,6,[0x8a5c38,0x6fa03f],3)},laub:(x,z)=>brocken(x,.6,z,16,[0x55933a,0x6fae43,0xff9db0],4),
 pfeil(x,y,z,d,n){O.rotation.set(n,d,0,'YXZ');O.position.set(x,y,z);O.scale.setScalar(.012);O.updateMatrix();O.rotation.order='XYZ';V.pfeil.mat(O.matrix)},kugel(x,y,z,s){V.kugel.an(x,y,z,.0112*(s||1))},sack(x,y,z,d){GT.sack.an(x,y,z,UG*.85,0,d,0)}};
// D: st (Stufen der Häuser), erf, tuerme [[a,w]], siege, rang. Die Kamera fährt am Anfang langsam aus dem Gold heraus
function dorfbild(dt,D){zeit+=dt;fahrt+=dt;const f=kl(fahrt/4.6,0,1),e=ruhig?1:f*f*(3-2*f);blickT=Math.max(0,blickT-dt);na+=((blickT>0?1:0)-na)*Math.min(1,dt*4);if(blickT>0)BZ_.set(dorf.ort(blick)[0]*.8,.6,dorf.ort(blick)[2]*.9);BL.set(BZ_.x*na,mix(.6*(1-e),BZ_.y,na),mix(-4.200*(1-e),BZ_.z,na));if(!ruhig)BL.x+=Math.sin(zeit*.22)*.12;ruettel=Math.max(0,ruettel-dt*1.5);stelle(dist*mix(mix(.36,1,e),.6,na),0,Math.sin(zeit*47)*ruettel*ruettel*.6);
 for(const k in V)V[k].leer();for(const k in GT)GT[k].leer();schatten.leer();dorf.bild(dt,D,DH);leichenlauf(dt);teilchen(dt);lichter(dt);for(const k in V)V[k].fertig();for(const k in GT)GT[k].fertig();rd.render(dorf.sz,cam)}
const ST=new T.Raycaster(),MV=new T.Vector2(),EB=new T.Plane(new T.Vector3(0,1,0),0);
function feld(px,py){MV.set(px/bw*2-1,1-py/bh*2);ST.setFromCamera(MV,cam);const p=ST.ray.intersectPlane(EB,new T.Vector3());return p&&{x:p.x,z:p.z}}
const schirm=(x,y,z)=>{P.set(x,y,z).project(cam);return[(P.x+1)/2*bw,(1-P.y)/2*bh]};
// Welcher Turm ist gemeint? Turmspitze zählt genauso wie der Boden
function turmBei(px,py,S){let b=null,bd=Math.max(27,schirm(.62,0,0)[0]-schirm(0,0,0)[0]);for(const t of S.T)for(const y of[.05,.5,.95]){const s=schirm(t.x,y,t.z),d=Math.hypot(s[0]-px,s[1]-py);if(d<bd){bd=d;b=t}}return b}
const zielpunkt=z=>{MV.set(z[0]/bw*2-1,1-z[1]/bh*2);ST.setFromCamera(MV,cam);return ST.ray.at(dist*.62,new T.Vector3())};

// ---------- Ein Bild ----------
function teilchen(dt){teile=teile.filter(p=>(p.t+=dt)<p.l);for(const p of teile){const b=p.b||0,q=p.t/p.l;if(b){const e=Math.exp(-b*dt);p.vx*=e;p.vz*=e;p.vy*=e}p.vy-=(p.g||0)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.g&&p.y<.05){p.y=.05;p.vy*=-.35;p.vx*=.6;p.vz*=.6}p.rx+=p.w*dt;p.rz+=p.w*.7*dt;
  if(p.k==='w'){const s=p.s*Math.sin(Math.min(1,q*2.6)*PI/2)*(q>.55?1-(q-.55)/.45:1);let f=p.f;if(p.feuer)for(const[a,c]of FEU)if(q>=a)f=c;if(s>.01)V.wolke.an(p.x,p.y,p.z,s,0,p.rx,0,f)}else if(p.k==='b')V.brocken.an(p.x,p.y,p.z,p.s*kl((1-q)*4,0,1),p.rx,0,p.rz,p.f);else if(p.k==='s')V.splitter.an(p.x,p.y,p.z,p.s*kl((1-q)*3,0,1),p.rx,0,p.rz,p.f);else if(p.k==='m')V.muenze.an(p.x,p.y,p.z,p.s,p.rx,p.rz,0);else V.b2.an(p.x,p.y,p.z,p.s*(1-q),p.rx,0,p.rz,p.f)}}
function leichenlauf(dt){leichen=leichen.filter(l=>(l.t+=dt)<l.l);for(const l of leichen){l.vy-=13*dt;l.x+=l.vx*dt;l.y+=l.vy*dt;l.z+=l.vz*dt;l.kx+=l.wx*dt;l.kz+=l.wz*dt;if(l.y<.12&&l.vy<0){if(!l.lag){l.lag=1;wolke(l.x,.05,l.z,2,.16*TYP[l.a][0],0xd9c096)}l.y=.12;l.vy*=-.32;l.vx*=.5;l.vz*=.5;l.wx*=.3;l.wz*=.3}goblin({a:l.a,x:l.x,y:l.y,z:l.z,dreh:l.dreh,kx:l.kx,kz:l.kz,gang:l.gang,f:l.f,s:kl((l.l-l.t)*5,0,1)});schatten.an(l.x,.02,l.z,.24*TYP[l.a][0]*kl((l.l-l.t)*5,0,1))}}
function lichter(dt){frost=frost.filter(f=>(f.t+=dt)<.42);for(const f of frost){const q=f.t/.42;V.frost.an(f.x,.03,f.z,f.r*Math.sin(Math.min(1,q*1.6)*PI/2)*(q>.6?1-(q-.6)*.5:1),0,0,0,q>.5?0x9ec88a:0xffffff)}
 blitze=blitze.filter(b=>(b.t+=dt)<.17);for(const b of blitze){if(b.t<0)continue;let v=b.a;const d=.2*(1-b.t/.2);for(let i=1;i<=b.n;i++){const t=i/b.n,e=i<b.n?.26:0,w=[mix(b.a[0],b.b[0],t)+(R()-.5)*e,mix(b.a[1],b.b[1],t)+(R()-.5)*e,mix(b.a[2],b.b[2],t)+(R()-.5)*e];const l=Math.hypot(w[0]-v[0],w[1]-v[1],w[2]-v[2])||.01;O.position.set((v[0]+w[0])/2,(v[1]+w[1])/2,(v[2]+w[2])/2);O.rotation.set(0,0,0);O.up.set(0,1,0);O.lookAt(w[0],w[1],w[2]);O.scale.set(d*.8,d*.8,l+.05);O.updateMatrix();V.b1.mat(O.matrix);O.scale.set(d*.34,d*.34,l+.07);O.updateMatrix();V.b2.mat(O.matrix)}}}
let haufen=1;const dorfE=[];
// Bewohner: laufen auf freien Stellen herum, erschrecken bei Wumms und hüpfen, wenn man sie antippt
let tiere=[];const TI={};
function tierplatz(){for(let i=0;i<40;i++){const x=(R()-.5)*10.4,z=-6.6+R()*14;if(K.wegAb(x,z)>.95&&!K.TRUHE.some(t=>Math.hypot(t.x-x,t.z-z)<1.3)&&!K.HINDER.some(h=>Math.hypot(h.x-x,h.z-z)<h.r+.35)&&![...TU.values()].some(t=>Math.hypot(t.x-x,t.z-z)<.75))return[x,z]}return null}
function tiereNeu(){tiere=[];for(const k in TI){TI[k].leer();TI[k].fertig()}const a=L_.tier;if(!TI[a])TI[a]=new Viele(DK[a],6);for(let i=0;i<4;i++){const p=tierplatz();if(p)tiere.push({a,x:p[0],z:p[1],zx:p[0],zz:p[1],d:R()*6,warte:R()*4,h:0,g:R()*6})}}
function tierlauf(dt){if(!tiere.length)return;const M_=TI[L_.tier],fl=L_.tier==='geist';M_.leer();for(const t of tiere){t.g+=dt*9;t.h=Math.max(0,t.h-dt*1.7);if(ruettel>.3&&!t.h&&R()<.3)t.h=1;const dx=t.zx-t.x,dz=t.zz-t.z,l=Math.hypot(dx,dz);let geht=0;if(l>.06){geht=1;const v=(t.h?1.6:.55)*dt;t.x+=dx/l*Math.min(l,v);t.z+=dz/l*Math.min(l,v);const d=Math.atan2(dx,dz)-t.d;t.d+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,dt*7)}else if((t.warte-=dt)<0){t.warte=1.500+R()*4;
   // Nur dorthin, wo der gerade Weg nicht über die Goblinstraße führt; Geister dürfen überall durch
   const p=tierplatz();if(p){let ok=Math.hypot(p[0]-t.x,p[1]-t.z)<3.500;for(let i=1;i<8&&ok&&!fl;i++)if(K.wegAb(t.x+(p[0]-t.x)*i/8,t.z+(p[1]-t.z)*i/8)<.85)ok=false;if(ok){t.zx=p[0];t.zz=p[1]}}}
  const y=(fl?.22+Math.sin(t.g*.25)*.08:geht?Math.abs(Math.sin(t.g))*.07:0)+Math.sin(t.h*PI)*.9;M_.an(t.x,y,t.z,UG*.95,0,t.d+(t.h?t.h*PI*2:0),geht&&!fl?Math.sin(t.g)*.1:0);schatten.an(t.x+.05,.02,t.z-.03,[.24,1,.19])}M_.fertig()}
function tierBei(px,py){let b=null,bd=30;for(const t of tiere){const q=schirm(t.x,.25,t.z),d=Math.hypot(q[0]-px,q[1]-py);if(d<bd){bd=d;b=t}}if(b&&!b.h)b.h=1;return b}
function pechbild(S,dt){for(const p of S.P){const e=kl(p.t*1.5,0,1),n=p.x*7+p.z*3;for(let i=0;i<5;i++){const a=i*1.257+n,d=i?p.r*.42:0,q=p.r*(i?.46+.12*Math.sin(n+i*2):.72)*e;V.pech.an(p.x+Math.cos(a)*d,.021+i*.0006,p.z+Math.sin(a)*d*.8,[q,1,q*.8])}if(!p.feuer)for(let i=0;i<2;i++)V.pechg.an(p.x-.2+i*.42,.026,p.z-.16+i*.3,[.16*e,1,.06*e]);else{for(let i=0;i<7;i++){const a=i*2.4+n,d=p.r*.75*Math.sqrt(i/7),h=(.26+.13*Math.sin(zeit*13+i*3))*e;V.flamme.an(p.x+Math.cos(a)*d,h*.7,p.z+Math.sin(a)*d*.8,[.15*e,h,.15*e],0,0,0,i%2?0xffb52a:0xf0561a)}if(R()<dt*14)neuT({k:'w',feuer:1,x:p.x+(R()-.5)*p.r,y:.4,z:p.z+(R()-.5)*p.r,vy:1.500,s:.17,l:.6})}}}
function wagenbild(S){const W=S.W;wagenN.visible=!!W;if(!W)return;const d=Math.atan2(W.dx,W.dz);wagenN.d=wagenN.d==null||W.s<.2?d:wagenN.d+Math.atan2(Math.sin(d-wagenN.d),Math.cos(d-wagenN.d))*.12;const h=Math.abs(Math.sin(zeit*9))*.04,D=wagenN.d;wagenN.position.set(W.x,h,W.z);wagenN.rotation.set(0,D,Math.sin(zeit*9)*.03,'YXZ');schatten.an(W.x+.08,.02,W.z-.05,[.62,1,.55]);for(let i=0;i<W.n;i++){const x=(i%2-.5)*.36,z=-.28+(i>1?-.18:.18);GT.sack.an(W.x+Math.cos(D)*x+Math.sin(D)*z,.72+h,W.z-Math.sin(D)*x+Math.cos(D)*z,UG*.85,0,i,0)}}
function bild(dt,S,B){zeit+=dt;ruettel=Math.max(0,ruettel-dt*1.5);if(VON)gleite(dt);const rw=ruhig||B.ruhe?0:ruettel*ruettel*1.3;stelle(dist*(B.zoom||1),Math.sin(zeit*61)*rw,Math.sin(zeit*47)*rw);
 for(const k in V)V[k].leer();for(const k in GT)GT[k].leer();schatten.leer();
 tierlauf(dt);pechbild(S,dt);wagenbild(S);tuerme(S,dt,B);const Gh=B.geist;geist(Gh&&Gh.a,Gh&&Gh.x,Gh&&Gh.z,Gh&&Gh.ok,dt);reichweite(B.reichweite,dt);
 // Truhe: Deckel klappt, der Haufen schrumpft mit
 haufen+=(S.schatz/S.N-haufen)*Math.min(1,dt*6);for(const g of truhen){const L=g.L;L[2].visible=haufen>.03;L[2].scale.set(.55+.45*haufen,.15+.95*haufen,.55+.45*haufen);L[1].rotation.x=-1.15-Math.sin(zeit*1.7)*.02;g.deckel=Math.max(0,g.deckel-dt*2.5);g.scale.setScalar(1/52*(1+Math.sin(g.deckel*PI)*.12))}
 if(!ruhig&&L_===LAND.winter&&R()<.35)neuT({k:'f',x:(R()-.5)*11,y:4,z:(R()-.5)*17,vx:.3,vy:-1.3,s:.07,f:0xffffff,l:3});if(!ruhig&&(L_===LAND.sumpf||L_===LAND.friedhof)&&R()<.12)neuT({k:'f',x:(R()-.5)*10,y:.4+R(),z:(R()-.5)*15,vx:(R()-.5)*.6,vy:.25,vz:(R()-.5)*.6,s:.09,f:L_===LAND.sumpf?0xd8ff7a:0xa9f0d0,l:2.4});if(!ruhig&&L_===LAND.vulkan&&R()<.3){const h=K.HINDER[R()*3|0];neuT({k:'f',x:h.x+(R()-.5)*h.r,y:.1,z:h.z+(R()-.5)*h.r*.7,vy:1.1+R(),s:.1,f:R()<.5?0xffb52a:0xff6a2a,l:.9})}
 fackeln.forEach(([x,z],i)=>{for(let j=0;j<2;j++)V.flamme.an(x,1.12+j*.13+Math.sin(zeit*11+i)*.02,z,[(j?.08:.13)+Math.sin(zeit*13+i*2+j)*.015,(j?.17:.19)+Math.sin(zeit*17+i)*.03,j?.08:.13],0,0,0,j?0xffe25a:0xf77f22)});
 // Goblins
 for(const f of S.F){const Y=TYP[f.a],boss=f.a==='boss';f.gang=(f.gang||f.nr)+dt*(f.v>0?4+f.v*(boss?6:5.6)/Math.sqrt(Y[0]):3);const d=Math.atan2(f.dx,f.dz);f.dr=f.dr==null?d:f.dr+Math.atan2(Math.sin(d-f.dr),Math.cos(d-f.dr))*Math.min(1,dt*11);
  const h=f.huepf>0?Math.sin(f.huepf/.7*PI)*.75:0;goblin({a:f.a,x:f.x,y:.02+h,z:f.z,dreh:f.dr+(f.tanzt>0?zeit*9:0),gang:f.gang,geht:f.v>0||f.tanzt>0,tarn:f.tarn,kx:f.liegt>0?Math.min(1.45,(1.3-f.liegt)*9,f.liegt*5):0,sack:f.beute>0,f:f.wund>0?0xffb0a0:f.starr>0?0xa8e0ff:f.brems>0?0xc4ecff:f.brz>0?0xffd0a8:null,haut:f.greift>0?kl(f.greift*2,.01,1):0,quetsch:f.wund>0?.25:0});schatten.an(f.x+.07,.02,f.z-.04,[.3*Y[0],1,.25*Y[0]]);
  if(f.a==='bombe'&&R()<.5){neuT({k:'f',x:f.x,y:1.62,z:f.z,vx:(R()-.5)*1.5,vy:.6+R(),vz:(R()-.5)*1.5,s:.05,f:0xffd84a,l:.25})}if(f.brz>0&&R()<.16)neuT({k:'w',feuer:1,x:f.x+(R()-.5)*.35,y:.4+R()*.5,z:f.z+.1,vy:1.1,s:.13+R()*.08,l:.4});if(f.a==='schamane'&&R()<.25)neuT({k:'f',x:f.x+(R()-.5)*.5,y:1+R()*.3,z:f.z,vy:.7,s:.06,f:0x8dff6a,l:.4});if(f.beute&&R()<.12)neuT({k:'f',x:f.x+(R()-.5)*.5,y:1+R()*.4,z:f.z,vy:.5,s:.07,f:0xfff3b0,l:.35});if(f.brems>0&&R()<.06)neuT({k:'s',x:f.x+(R()-.5)*.4,y:.5,z:f.z,vy:.5,s:.05,f:0xffffff,l:.4});
  if(f.hp<f.max&&!f.tarn){const w=boss?1.7:.62*Math.sqrt(Y[0]),hh=boss?.17:.115,y=boss?2.9:(f.a==='bombe'?1.75:f.a==='ballon'?2.800:f.a==='schwein'?1.500:1.22)*Y[0]+.1,t=kl(f.hp/f.max,0,1);O.quaternion.copy(cam.quaternion);O.position.set(f.x,y+h,f.z);O.scale.set(w+.07,hh+.07,1);O.updateMatrix();V.l1.mat(O.matrix);O.translateX(-w*(1-t)/2);O.scale.set(w*t,hh,1);O.updateMatrix();V.l2.mat(O.matrix,t>.5?0x9be04a:t>.25?0xffc23a:0xf0503a)}}
 // Säcke, die liegen geblieben sind, und ein roter Schein unter jedem, der Beute trägt
 for(const l of S.L){if(l.weg)continue;const h=Math.max(0,.3-l.t)*3,q=1+Math.sin(zeit*5+l.s)*.05;GT.sack.an(l.x,.26+h,l.z,UG*1.300*q,0,l.s,0);schatten.an(l.x+.05,.021,l.z-.03,[.36,1,.28]);V.frost.an(l.x,.024,l.z,.5+Math.sin(zeit*5+l.s)*.06,0,0,0,0xffd23f);if(R()<.15)neuT({k:'f',x:l.x+(R()-.5)*.5,y:.5+R()*.4,z:l.z,vy:.5,s:.08,f:0xfff3b0,l:.4})}
 for(const f of S.F)if(f.beute&&!f.wagen)V.frost.an(f.x,.023,f.z,(f.a==='boss'?1:.55)+Math.sin(zeit*10+f.nr)*.09,0,0,0,0xff2a1a);
 leichenlauf(dt);
 // Geschosse
 for(const k of S.K){if(k.t<0)continue;const t=k.t/k.d,m=k.a==='moerser',x=mix(k.x0,k.x,t),z=mix(k.z0,k.z,t);if(k.a==='bogen'){const y=mix(1.25,k.f&&k.f.a==='ballon'?1.500:.5,t),d=Math.atan2(k.x-k.x0,k.z-k.z0);O.rotation.set(.35*(t+.3),d,0,'YXZ');O.position.set(x,y,z);O.scale.setScalar(.012*(1+k.l*.12));O.updateMatrix();O.rotation.order='XYZ';V.pfeil.mat(O.matrix)}
  else if(k.fass){const y=mix(5.500,.3,t*t);V.fass.an(k.x+(1-t)*.8,y,k.z+(1-t)*.6,.027,t*5,0,t*3);schatten.an(k.x,.02,k.z,.2+.35*t)}
  else{const y=mix(.95,.1,t)+Math.sin(t*PI)*(m?4:1.1);V.kugel.an(x,y,z,.0112*(m?1.5:1)*(1+k.l*.14));schatten.an(x,.02,z,.17);if(R()<.7)neuT({k:'w',x,y,z,s:.07+R()*.05,f:0xcfc6c0,l:.25})}}
 teilchen(dt);
 lichter(dt);
 flug=flug.filter(f=>{f.t+=dt;if(f.t<0){(f.k==='m'?V.muenze:GT.sack).an(f.x,f.y,f.z,f.k==='m'?.14:UG,0,zeit*4,0);return true}const D=.55,t=f.t/D;if(t>=1){f.an&&f.an();return false}const z=Array.isArray(f.ziel)?zielpunkt(f.ziel):Object.assign({y:.9},K.TRUHE[Math.min(f.ziel||0,K.TRUHE.length-1)]),e=t*t*(3-2*t),b=Math.sin(t*PI);const x=mix(f.x,z.x,e)+f.dx*b,y=mix(f.y,z.y,e)+f.dy*b,zz=mix(f.z,z.z,e)+f.dz*b;if(f.k==='m')V.muenze.an(x,y,zz,.17,0,zeit*12+f.dx*9,0);else GT.sack.an(x,y,zz,UG*1.15,0,t*7,0);return true});
 for(const k in V)V[k].fertig();for(const k in GT)GT[k].fertig();schatten.fertig();rd.render(sz,cam)}

// ---------- Bilder für die Knöpfe ----------
function foto(L,ry,zo){const n=176,s2=new T.Scene(),g=new T.Group();for(const[q,x,y,z]of L){const m=netz(q);m.position.set(x||0,y||0,z||0);g.add(m)}g.rotation.y=ry||0;s2.add(g,sonne.clone(),new T.HemisphereLight(0xffffff,0x9a8a70,1.6));g.updateMatrixWorld(true);
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;const v=new T.Vector3();for(const m of g.children){const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);v.y=v.y*.9-v.z*.44;x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y)}}
 const r=Math.max(x1-x0,y1-y0)/2*1.08/(zo||1),mx=(x0+x1)/2,my=(y0+y1)/2/.9,c=new T.PerspectiveCamera(8,1,10,9000),D=r/Math.tan(4*PI/180);c.position.set(mx,my+D*.44,D*.9);c.lookAt(mx,my,0);
 const alt=M.strich.value.clone();rd.setPixelRatio(1);rd.setSize(n,n,false);M.strich.value.set(4.2/n,4.2/n);rd.setClearColor(0,0);rd.render(s2,c);const e=document.createElement('canvas');e.width=e.height=n;e.getContext('2d').drawImage(cv,0,0);M.strich.value.copy(alt);return e.toDataURL()}
function fotos(){const F_={};for(const a in A.TURM)F_[a]=[[0,0,0],[1,0,0],[3,0,0]].map(w=>{const[f,k,h]=A.TURM[a](stufe(w)),q={f:geo(f),k:geo(k),h};return foto([[q.f],[q.k,0,q.h,a==='mine'?34:0]],-.6)});F_.fass=foto([[DK.fass]],.3);F_.truhe=foto([[TT[0].geometry],[TT[2].geometry,0,38,0]],-.4);F_.wagen=foto([[geo(A.goldkarren())]],-.7);F_.ballon=foto([[geo(A.TEIL.ballon),0,20,0],[geo(A.TEIL.kopf0)]],-.25);F_.sack=foto([[geo(A.TEIL.sack)]],0);
 const kopf=k=>foto([[geo(A.TEIL[k])]],-.25,1.45);F_.goblin=kopf('kopf0');F_.flitz=kopf('kopf1');F_.panzer=kopf('kopf2');F_.schamane=kopf('kopf4');F_.karren=foto([[geo(A.TEIL.karren)]],-.7);F_.boss=kopf('kopf3');F_.dieb=kopf('kopf5');F_.busch=foto([[geo(A.TEIL.tarn)]],-.25);F_.schwein=foto([[geo(A.TEIL.schwein)]],-.6);F_.bombe=foto([[geo(A.TEIL.bombe)]],0);return F_}
// Alles einmal winzig zeichnen, solange der Vorhang zu ist: sonst ruckelt es beim ersten Blitz oder ersten Treffer
function aufwaermen(){for(const L of[V,GT])for(const k in L){L[k].leer();L[k].an(0,-9,0,.001);L[k].fertig()}schatten.leer();schatten.an(0,-9,0,.001);schatten.fertig();const s=reichM.visible;reichM.visible=kreis.visible=true;const N=[];for(const a in A.TURM){const n=turmNetz(a,NW);n.g.scale.setScalar(1e-4);sz.add(n.g);N.push(n.g)}for(const o of sz.children)o.userData.fc=o.frustumCulled,o.frustumCulled=false;rd.render(sz,cam);for(const o of sz.children)o.frustumCulled=o.userData.fc;for(const g of N)sz.remove(g);reichM.visible=kreis.visible=s}
function hausfotos(){return SchatzDorf.HAUS.map((h,i)=>foto([[geo(h([1,1,0,3,2][i]))]],-.35))}
land();
// Die großen Kräfte der Ultimate-Türme
function ultra(e,t){const h=kopf(t);for(let i=0;i<26;i++){const a=R()*7,v=2+R()*4;neuT({k:'f',x:t.x,y:h,z:t.z,vx:Math.cos(a)*v,vy:2+R()*4,vz:Math.sin(a)*v,s:.1+R()*.09,f:i%2?0xffd23f:0xffffff,l:.5+R()*.4,g:7})}ruettel=Math.max(ruettel,.55);
 if(e.a==='eis')for(const o of K.spuren(1.500,2))eisstoss(o.x,o.z,1.300);else if(e.a==='blitz')e.P.slice(0,40).forEach((p,i)=>blitz(p[0]+(R()-.5)*1.500,7,p[1]-1,[p]));else if(e.a==='drache')for(let k=0;k<5;k++)feuer([t.x,h,t.z],t.x,t.z,4.600-k*.6,1);else if(e.a==='mine')for(let i=0;i<50;i++)neuT({k:'m',x:(R()-.5)*10,y:5+R()*6,z:(R()-.5)*14,vy:-2,s:.15,l:1.600+R(),g:7})}
const kopf=t=>TU.has(t.id)?TU.get(t.id).h*U+.4:1;
return{ultra,land,dorfE,bild,dorfbild,sicht,hausfotos,fahre(t){fahrt=t||0},fahrt:()=>fahrt,dorfneu(i){dorf.neu(i);const o=dorf.ort(i);for(let k=0;k<14;k++)neuT({k:'m',x:o[0],y:1.6,z:o[2]+.4,vx:(R()-.5)*6,vy:4+R()*5,vz:R()*4,s:.12,l:1.1+R()*.6,g:13})},goldregen(){for(let i=0;i<40;i++)neuT({k:'m',x:(R()-.5)*3,y:4+R()*5,z:-3.800+R()*1.200,vx:0,vy:-1,vz:0,s:.13,l:2.500+R(),g:6})},blicke(i,t){blick=i;blickT=t||2},hausort:i=>{const o=dorf.ort(i);return schirm(o[0],i<5?o[1]:1,o[2])},dorftipp(px,py){return dorf.tipp((x,y,z)=>{const q=schirm(x,y,z);return Math.hypot(q[0]-px,q[1]-py)},DH)},dorfmensch:()=>dorf.mensch(),hausfuss:i=>{const o=dorf.ort(i);return schirm(o[0],0,o[2]+[1.4,1.4,1.3,1.5,1.35,.5][i])},aufwaermen,groesse,feld,tierBei,splitter(x,z){for(let i=0;i<16;i++){const a=R()*7,v=2+R()*4;neuT({k:'s',x,y:.4+R()*.5,z,vx:Math.cos(a)*v,vy:1.500+R()*3,vz:Math.sin(a)*v,s:.08+R()*.11,f:EISF[i%3],l:.6+R()*.4,g:12})}},laub(x,z){brocken(x,.6,z,16,[0x55933a,0x6fae43,0xff9db0],4)},schirm,turmBei,fotos,bumm,blitz,eisstoss,falle,fliege,wolke,brocken,truheHupf(i){truhen[i||0].deckel=1},ruck(i,v){const n=TU.get(i);if(n)n.ruck=v||1},kopfhoehe:i=>TU.has(i)?TU.get(i).h*U:0,feuer,heilung,
 muendung(i){const n=TU.get(i);if(!n)return[0,1,0];const l={kanone:.85,drache:.62,moerser:.3}[n.a]||.6;return[n.x+Math.sin(n.w)*l,n.h*U+(n.a==='moerser'?.75:.45),n.z+Math.cos(n.w)*l]},
 muenzregen(x,z,n){for(let i=0;i<n;i++)neuT({k:'m',x:x+(R()-.5)*.5,y:.8,z:z+(R()-.5)*.5,vx:(R()-.5)*7,vy:5+R()*7,vz:(R()-.5)*7,s:.12+R()*.05,l:1.3+R()*.9,g:13})},funken,ruettel(v){ruettel=Math.max(ruettel,v)},leeren(){for(const n of TU.values())sz.remove(n.g);TU.clear();leichen=[];teile=[];flug=[];blitze=[]},rd,cam,sz};
};
