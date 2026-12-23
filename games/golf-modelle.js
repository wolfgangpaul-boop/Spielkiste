// Golfglück: Figuren, Hindernisse, Bälle und Beiwerk. Baukasten und Tierköpfe kommen aus park-modelle.js, Pflanzen aus park-bauten.js,
// Dinge für die Minigolfplätze aus happs-modelle.js. So sieht alles aus wie aus einer Kiste.
(function(){
'use strict';
const T=THREE,PI=Math.PI,{Bau,F}=PM,um=PB.um;PM.glatt=true;
// ---------- Material: weiches Licht in Stufen, dazu Wind ----------
const zeit={value:0};
const stufen=(()=>{const n=32,d=new Uint8Array(n*4);for(let i=0;i<n;i++){let u=(i/(n-1)-.34)/.5;u=Math.max(0,Math.min(1,u));u=u*u*(3-2*u);d.set([112+143*u,110+145*u,128+127*u,255],i*4)}const t=new T.DataTexture(d,n,1,T.RGBAFormat);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t})();
function toon(wind,o){const m=new T.MeshToonMaterial(Object.assign({vertexColors:true,gradientMap:stufen},o||{}));m.onBeforeCompile=s=>{
  if(wind){s.uniforms.uT=zeit;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;').replace('#include <begin_vertex>',`#include <begin_vertex>
 #ifdef USE_INSTANCING
 float wph=instanceMatrix[3].x*.21+instanceMatrix[3].z*.17;
 #else
 float wph=0.;
 #endif
 float wst=transformed.y*transformed.y*${wind.toFixed(6)};transformed.x+=(sin(uT*1.5+wph)+.4*sin(uT*3.7+wph*2.))*wst;transformed.z+=cos(uT*1.2+wph)*wst*.5;`)}
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 hN=normalize(vNormal);float ra=1.-max(0.,dot(hN,normalize(vViewPosition)));outgoingLight+=diffuseColor.rgb*vec3(.42,.36,.26)*pow(ra,2.4)*smoothstep(-.1,.6,hN.y);
 #include <opaque_fragment>`)};m.customProgramCacheKey=()=>'gt'+(wind||0);return m}
const MAT=toon(0),WMAT=toon(.00012),GLAS=(()=>{const m=toon(0);m.transparent=true;m.opacity=.3;m.depthWrite=false;return m})(),GLUT=new T.MeshBasicMaterial({vertexColors:true});
// ein Netz aus einer Bauanleitung; k = Maßstab
// flache Form aus Eckpunkten
if(!Bau.prototype.form)Bau.prototype.form=function(P,d,c,x,y,z,o){const s=new T.Shape();P.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));return this.add(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),c,x,y,z,o)};
const geo=f=>{const b=new Bau();f(b);return T.mergeGeometries(b.l)};
const netz=(f,k,mat)=>{const m=new T.Mesh(typeof f==='function'?geo(f):f,mat||MAT);m.scale.setScalar(k||1);m.castShadow=true;m.receiveShadow=true;return m};
const dop=(m,x,y,z)=>{m.position.set(x,y,z);return m};

// ==================== Golferinnen und Golfer ====================
// Aufrecht, etwa 46 Einheiten hoch. Blick nach +z (zum Ball), das Ziel liegt links von der Figur (+x).
const GOLFER=[
 {id:'fuchs',name:'Fuchs',p:0,h:0x3f8fd6,hose:0xfff3dd,k:0xfffaf0,arm:0xf0803a,pf:0x4e2c26},
 {id:'panda',name:'Panda',p:150,h:0xe2483d,hose:0x3a2a30,k:0xe2483d,arm:0x2f2830,pf:0x2f2830},
 {id:'otter',name:'Otter',p:300,h:0xffc93c,hose:0x35b5a6,k:0x35b5a6,arm:0x8a5d42,pf:0x6b4532},
 {id:'reh',name:'Reh',p:500,h:0xff94b4,hose:0xfffaf0,k:0xff94b4,arm:0xc98246,pf:0x4e2c26},
 {id:'pinguin',name:'Pinguin',p:800,h:0xe2483d,hose:0xffc93c,k:0xffc93c,arm:0x34435e,pf:0xf58a33},
 {id:'rotpanda',name:'Rotpanda',p:1200,h:0x58b04a,hose:0xffefd2,k:0x3f8f48,arm:0x4a2a26,pf:0x3a2020},
 {id:'affe',name:'Affe',p:1700,h:0x9a6fd8,hose:0xffe27a,k:0x9a6fd8,arm:0x8a5638,pf:0xe9b98c},
 {id:'tiger',name:'Tiger',p:2300,h:0x353a5e,hose:0xfffaf0,k:0x353a5e,arm:0xf2913a,pf:0xfffaf0},
 {id:'eisbaer',name:'Eisbär',p:3000,h:0x9ed7f5,hose:0x3f8fd6,k:0x3f8fd6,arm:0xf2f4f6,pf:0xffffff},
 {id:'loewe',name:'Löwe',p:4000,h:0xfffaf0,hose:0xb5581f,k:0xe0a92a,arm:0xeeb04e,pf:0xf6c873},
 {id:'elefant',name:'Elefant',p:5200,h:0xffc93c,hose:0x9a6fd8,k:0xf0568f,arm:0x93a8c4,pf:0x93a8c4}];
const KOPFG={};
function kopfGeo(id){if(KOPFG[id])return KOPFG[id];const D=PM.TIERE[id],[ax,ay,az,ar]=D.au;const k=geo(D.kopf);const au=geo(b=>{for(const q of[-1,1]){b.kugel(ar,0x2a1a1c,q*ax,0,az,{n:10,sy:1.22,sz:.62,v:0});b.kugel(ar*.36,0xffffff,q*ax-ar*.28,ar*.5,az+ar*.5,{n:6,v:0});b.kugel(ar*.17,0xffffff,q*ax+ar*.34,-ar*.36,az+ar*.52,{n:5,v:0})}});return KOPFG[id]={k,au,ay,...mundGeo(k)}}
// Lächeln und lachender Mund: liegen genau auf der Schnauze, deshalb wird deren Form abgetastet
function mundGeo(k){const m=new T.Mesh(k,new T.MeshBasicMaterial({side:T.DoubleSide})),rc=new T.Raycaster(),o=new T.Vector3(),d=new T.Vector3(0,0,-1);m.updateMatrixWorld();
 const vorn=(x,y)=>{o.set(x,y,60);rc.set(o,d);const h=rc.intersectObject(m)[0];return h?h.point.z:null};
 // Die Nase ist der vorderste Punkt über y = 1
 let ny=4,nz=-9;for(let y=1;y<9;y+=.25){const z=vorn(0,y);if(z>nz){nz=z;ny=y}}
 const br=4.6,ob=ny-2.7,z=(x,y)=>{const q=vorn(x,y);return(q===null?nz-4:q)+.16},kurve=u=>ob-2.1+2.3*u*u,P=[];for(let i=-6;i<=6;i++){const u=i/6;P.push([u*br,kurve(u),z(u*br,kurve(u))])}
 const lin=geo(b=>{for(let i=0;i<12;i++)b.stab(P[i],P[i+1],.42,0x3a2226,{n:6,v:0});b.kugel(.5,0x3a2226,...P[0],{n:6,v:0});b.kugel(.5,0x3a2226,...P[12],{n:6,v:0})});
 const flaeche=(x0,yo,yu,c,v)=>{const N=12,M=5,a=[],f=[],ix=[],C=new T.Color(c);for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){const u=i/N*2-1,x=u*x0,y=yo(u)+(yu(u)-yo(u))*j/M;a.push(x,y,z(x,y)+v);f.push(C.r,C.g,C.b);if(i<N&&j<M){const q=i*(M+1)+j;ix.push(q,q+1,q+M+1,q+1,q+M+2,q+M+1)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('color',new T.Float32BufferAttribute(f,3));g.setIndex(ix);g.computeVertexNormals();return g};
 const oben=u=>ob-.9+1.1*u*u,unten=u=>ob-.9+1.1*u*u-3.5*Math.sqrt(Math.max(0,1-u*u));
 return{lin,lach:flaeche(br*.95,oben,unten,0x5a1f26,.4),zunge:flaeche(br*.55,()=>oben(0)-2,u=>oben(0)-2-1.2*Math.sqrt(Math.max(0,1-u*u)),0xf0767a,.75)}}
const SCHLG={ // Schlägerköpfe, Blick +x ist die Schlagrichtung
 lang:geo(b=>{b.stab([0,0,0],[0,-12,0],.62,0xd6dbe4,{n:6,v:0});b.stab([0,3,0],[0,-4,0],1.05,0x3a2a30,{n:7,v:0});b.kugel(3.5,0x8e2f2c,-.8,-12.4,1.4,{sy:.62,sz:1.15,n:10,v:.1});b.box(1,3.4,5.4,0xe8ecf2,2,-14.2,1.4,{r:.3,v:0})}),
 eisen:geo(b=>{b.stab([0,0,0],[0,-12,0],.6,0xd6dbe4,{n:6,v:0});b.stab([0,3,0],[0,-4,0],1,0x2c5a9a,{n:7,v:0});b.box(1.3,4,6,0xeef2f7,.6,-14.6,1.8,{r:.4,rz:.3,v:.1})}),
 putter:geo(b=>{b.stab([0,0,0],[0,-12,0],.6,0xd6dbe4,{n:6,v:0});b.stab([0,3,0],[0,-4.5,0],1.05,0xe2483d,{n:7,v:0});b.box(2,3,7,0xf4f6fa,.4,-14.2,1,{r:.5,v:.1});b.box(1,.5,1.2,0xe2483d,.2,-11,1,{r:0,v:0})})};
class Golfer{
 constructor(l){const W=this.W=new T.Group(),K=this.K=new T.Group(),O=this.O=new T.Group();this.g=W;W.add(K);K.add(O);K.position.y=9;
  this.beine=[-1,1].map(q=>{const m=new T.Mesh(undefined,MAT);m.castShadow=true;m.position.set(q*5,9,0);W.add(m);return m});
  this.rumpf=new T.Mesh(undefined,MAT);this.rumpf.castShadow=true;O.add(this.rumpf);this.kopf=new T.Group();O.add(this.kopf);this.kopf.position.set(0,17.5,1);this.kopf.scale.setScalar(.86);
  this.km=new T.Mesh(undefined,MAT);this.km.castShadow=true;this.au=new T.Mesh(undefined,MAT);this.kopf.add(this.km,this.au);const mm=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});this.mund=['lin','lach','zunge'].map(n=>{const m=new T.Mesh(undefined,n==='lin'?MAT:mm);this.kopf.add(m);return m});
  this.arme=[0,1].map(()=>{const m=new T.Mesh(undefined,MAT);m.castShadow=true;K.add(m);return m});this.sch=new T.Mesh(SCHLG.putter,MAT);this.sch.castShadow=true;K.add(this.sch);
  this.phi=0;this.z=0;this.jubel=0;this.gram=0;this.zeige(l)}
 zeige(l){this.l=l;const id=l.id,D=PM.TIERE[id],q=kopfGeo(id);this.km.geometry=q.k;this.au.geometry=q.au;this.au.position.y=q.ay;['lin','lach','zunge'].forEach((n,i)=>this.mund[i].geometry=q[n]);this.ay=q.ay;const dick=id==='elefant'||id==='eisbaer'||id==='panda'?1.12:1;const s={elefant:.72,loewe:.82,tiger:.86,panda:.8,pinguin:.94}[id]||.86,vor={elefant:3,loewe:1}[id]||1;this.kopf.scale.setScalar(s);this.kopf.position.z=vor;
  const alt=[this.rumpf.geometry,this.beine[0].geometry,this.arme[0].geometry];
  this.rumpf.geometry=geo(b=>{b.dreh([[0,-1],[7.4*dick,-1],[9.4*dick,2],[9.6*dick,6],[8.8*dick,12],[6.6*dick,17],[0,18]],l.h,0,0,0,{n:18,v:.16});b.dreh([[0,-2.4],[7.2*dick,-2.4],[9.7*dick,1],[9.8*dick,3.4],[0,3.4]],l.hose,0,0,0,{n:18,v:.12});b.ring(9.7*dick,.7,0x5b3a26,0,3.4,0,{m:5,n:18,v:0});
   for(const q of[-1,1])b.box(4.2,1.4,3.4,0xfffaf0,q*2.9,15.6,6,{rz:-q*.5,rx:.5,r:.4,v:0});for(const y of[9,12.4])b.kugel(.7,0xfffaf0,0,y,9.4*dick-(y-7)*.33,{n:5,v:0});
   if(id==='fuchs')b.kugel(4.6,l.arm,0,2,-13,{sz:1.7,rx:.5,n:10});if(id==='fuchs')b.kugel(3.8,0xfffaf0,0,6.6,-19,{sz:1.3,rx:.7,n:9,v:0});if(id==='rotpanda')for(let i=0;i<4;i++)b.kugel(4.4,i%2?0xf0b070:0xb84a24,0,1+i*i*.6,-10-i*3.4,{n:9,sz:.75,v:.05});if(id==='tiger'||id==='loewe'||id==='affe'){b.stab([0,1,-8],[0,2,-15],1.4,l.arm,{n:7,v:0});b.stab([0,2,-15],[0,9,-18],1.4,l.arm,{n:7,v:0});b.kugel(id==='loewe'?3:1.6,id==='loewe'?0xa8501f:id==='tiger'?0x3a2226:l.arm,0,10,-18,{n:8,v:0})}if(id==='otter')b.kugel(3.4,l.arm,0,0,-12,{sz:2,sy:.7,n:9});if(id==='reh'||id==='panda'||id==='eisbaer')b.kugel(2.7,id==='reh'?0xfffaf0:l.arm===0x2f2830?0xfffaf0:l.arm,0,3,-10.5*dick,{n:8,v:0})});
  const bg=geo(b=>{b.zyl(3.3,3.9,5.4,l.hose,0,-5.6,0,{n:10,v:.08});b.zyl(2.6,2.8,5,l.arm,0,-8.4,0,{n:9,v:.1});b.kugel(3.7,id==='pinguin'?l.pf:0xfffaf0,0,-7.4,1.3,{sy:.5,sz:1.35,n:10,v:.1});b.box(7,1.1,9.4,0x5b3a26,0,-9,1.2,{r:.5,v:0})});for(const m of this.beine)m.geometry=bg;
  const ag=geo(b=>{b.zyl(2.7,3.1,.42,l.h,0,-.42,0,{n:9,v:.05});b.zyl(2.1,2.3,.66,l.arm,0,-1,0,{n:8,v:0});b.kugel(2.7,l.arm===0xf2f4f6?0xffffff:l.arm,0,0,0,{n:5,v:0,s:.001})});for(const m of this.arme)m.geometry=ag;
  // Handschuhe
  if(!this.hand){this.hand=new T.Mesh(geo(b=>{b.kugel(2.9,0xfffaf0,0,1,0,{n:9,v:.05});b.kugel(2.9,0xfffaf0,0,-2,0,{n:9,v:.05})}),MAT);this.hand.castShadow=true;this.K.add(this.hand);this.hand2=new T.Mesh(geo(b=>{b.kugel(3.2,0xfffaf0,0,0,0,{n:10,sz:.7,v:.05});for(let i=0;i<3;i++)b.kugel(1.35,0xfffaf0,-1.9+i*1.9,3+(i===1?.5:0),0,{n:7,sy:1.35,v:0});b.kugel(1.3,0xfffaf0,-3.2,.4,.3,{n:7,v:0})}),MAT);this.K.add(this.hand2)}
  // Schirmmütze: Band und Schild, die Ohren schauen heraus
  if(this.muetze){this.km.remove(this.muetze);this.muetze.geometry.dispose()}
  const r={elefant:15.6,panda:16.2,loewe:13.2,pinguin:12.6,otter:12.8,reh:12.2,affe:13.4,rotpanda:14.6,tiger:14.2,eisbaer:14}[id]||14.2;this.muetze=new T.Mesh(geo(b=>{b.dreh([[r*1.03,0],[r*1.0,2.6],[r*.9,5.2],[r*.86,5.2],[r*.95,0]],l.k,0,0,0,{n:20,v:.1,sz:.93});b.kugel(r*.86,l.k,0,.4,r*.72,{sy:.12,sz:.86,sx:1,n:14,v:0})}),MAT);this.muetze.position.y=15.4;this.muetze.rotation.x=-.2;this.muetze.castShadow=true;this.km.add(this.muetze);
  for(const g of alt)g&&g.dispose()}
 schlaeger(k){const g=k==='driver'||k==='holz'?SCHLG.lang:k==='putter'?SCHLG.putter:SCHLG.eisen;this.sch.geometry=g;this.putt=k==='putter'}
 // phi = Schwung (− ausholen, + durchschwingen)
 bild(dt,o){o=o||{};this.z+=dt;const z=this.z,s=o.phi||0,j=this.jubel=Math.max(0,this.jubel-dt),gr=this.gram=Math.max(0,this.gram-dt),laufen=o.lauf||0;
  this.phi+=(s-this.phi)*Math.min(1,dt*(o.hart?90:o.zieht?34:14));const p=this.phi,at=Math.sin(z*2.1);
  const hu=j>0?Math.abs(Math.sin(j*7.5))*9*Math.min(1,j*1.5):laufen?Math.abs(Math.sin(z*13))*3:0;this.K.position.y=9+hu+at*.22;this.beine.forEach((b,i)=>{b.position.y=9+hu;b.rotation.x=laufen?Math.sin(z*13+i*PI)*.8:0;b.rotation.z=j>0?(i?1:-1)*.25:0});
  this.O.rotation.set((o.blick&&!j?0:.22)*(j||laufen||o.froh?0:1)+(gr>0?.25:0),p*.34,-p*.05);this.O.scale.set(1+at*.006,1-at*.008,1);
  // Kopf: schaut auf den Ball, nach dem Schlag dem Ball hinterher
  const hin=o.blick||0,kx=j>0||o.froh?-.2:gr>0?.4:hin?.02:.28,ky=hin*1.35-p*.2+(gr>0?Math.sin(gr*9)*.4:0)+(!hin&&!j&&!s?Math.sin(z*.7)*.09:0);this.kopf.rotation.x+=(kx-this.kopf.rotation.x)*Math.min(1,dt*9);this.kopf.rotation.y+=(ky-this.kopf.rotation.y)*Math.min(1,dt*8);this.kopf.rotation.z=at*.02;
  const la=j>0||o.froh;const ru=this.l.id==='elefant';/* vor dem Mund hängt der Rüssel */this.mund[0].visible=!ru&&!la&&!(gr>0);this.mund[1].visible=this.mund[2].visible=!ru&&!!la;this.hand2.visible=!!o.froh&&!(j>0);
  const zw=(z*.31)%1>.965||j>0&&(j*3%1)<.3;this.au.scale.y=zw?.12:1;
  // Hände und Schläger
  const S=[0,13.5,2],ph=p*.82,ar=11.6;let hx=Math.sin(ph)*ar,hy=S[1]-Math.cos(ph)*ar*.86,hz=S[2]+9.2-Math.abs(Math.sin(ph))*4.5;let ax=-.46+Math.abs(Math.sin(p*.6))*.35,az=p*1.18;
  if(j>0){const w=Math.sin(j*15)*.2;this._arm(0,-8,13.5,1,-13,26+w*8,2);this._arm(1,8,13.5,1,13,26-w*8,2);this.sch.position.set(13,26-w*8,2);this.sch.rotation.set(0,0,2.7+w);this.hand.position.set(13,26-w*8,2);return}
  if(o.froh){// Winkt in die Kamera und wippt dabei
   const w=Math.sin(z*7)*(Math.sin(z*.9)>-.3?1:.15);hx=-10;hy=5;hz=5;this._arm(1,8.4,13.5,1,20+w*2.4,23.5,5);this.hand2.position.set(20.8+w*2.6,24.6,5);this.hand2.rotation.z=-.45-w*.3;this._arm(0,-8.4,13.5,1,hx,hy,hz);this.sch.position.set(hx,hy,hz);this.sch.rotation.set(-.12,0,-.16);this.hand.position.set(hx,hy,hz);return}
  if(laufen||o.steht){hx=9;hy=5;hz=5;this._arm(0,-8.4,13.5,1,-10+(laufen?Math.sin(z*13)*2:0),4.6,laufen?Math.sin(z*13)*5:1.6);this._arm(1,8.4,13.5,1,hx,hy,hz);this.sch.position.set(hx,hy,hz);this.sch.rotation.set(laufen?1.9:-.12,0,laufen?0:.16);this.hand.position.set(hx,hy,hz);return}
  this._arm(0,-8,13.5,2,hx,hy+.8,hz);this._arm(1,8,13.5,2,hx,hy-1.4,hz);this.hand.position.set(hx,hy,hz);this.hand.rotation.set(ax,0,az);this.sch.position.set(hx,hy,hz);this.sch.rotation.set(ax,0,az,'ZXY')}
 _arm(i,x,y,z,X,Y,Z){const m=this.arme[i];_v.set(X-x,Y-y,Z-z);const l=_v.length();m.position.set(x,y,z);m.quaternion.setFromUnitVectors(_u,_v.divideScalar(l));m.scale.set(1,l,1)}
}
const _v=new T.Vector3(),_u=new T.Vector3(0,-1,0);

// ==================== Bälle ====================
// Muster auf einer kleinen Leinwand, damit man sieht, wie der Ball rollt
const BAELLE=[
 {id:'weiss',name:'Weißer Ball',p:0,f:'#ffffff',s:0xffffff},
 {id:'orange',name:'Orangenball',p:60,f:'#ff8c2e',s:0xffb066,m:'strich'},
 {id:'rosa',name:'Bonbonball',p:120,f:'#ff7fb0',s:0xffa9cc,m:'wirbel',f2:'#fff'},
 {id:'kaefer',name:'Glückskäfer',p:200,f:'#e23b34',s:0xff7a6e,m:'punkte',f2:'#2a1a1c'},
 {id:'melone',name:'Melone',p:320,f:'#4aa84a',s:0x8fdc74,m:'melone',f2:'#246b32'},
 {id:'fuss',name:'Fußball',p:450,f:'#ffffff',s:0xffffff,m:'fuss',f2:'#26262e'},
 {id:'biene',name:'Bienenball',p:600,f:'#ffcb2e',s:0xffe27a,m:'ringel',f2:'#3a2a1a'},
 {id:'erd',name:'Erdball',p:850,f:'#2f8fd6',s:0x86d0ff,m:'erde',f2:'#5bb04a'},
 {id:'regen',name:'Regenbogenball',p:1200,f:'#fff',s:0xffc0f0,m:'regen'},
 {id:'stern',name:'Sternenball',p:1700,f:'#2b2a63',s:0xb9a6ff,m:'sterne',f2:'#ffe27a'},
 {id:'gold',name:'Goldball',p:2500,f:'#f5c23c',s:0xffdf70,m:'gold'}];
const btex={};
function ballTex(l){if(btex[l.id])return btex[l.id];const c=document.createElement('canvas');c.width=128;c.height=64;const g=c.getContext('2d');g.fillStyle=l.f;g.fillRect(0,0,128,64);g.fillStyle=l.f2||'#fff';
 const pk=(x,y,r)=>{for(const d of[-128,0,128]){g.beginPath();g.ellipse(x+d,y,r/Math.max(.35,Math.sin(y/64*PI)),r,0,0,7);g.fill()}};
 if(l.m==='strich'){g.globalAlpha=.85;g.fillRect(0,27,128,10)}
 if(l.m==='punkte'){for(const[x,y]of[[12,20],[44,14],[76,22],[108,16],[28,38],[60,34],[92,42],[124,36],[14,54],[76,54]])pk(x,y,5.4);g.fillRect(0,0,128,5)}
 if(l.m==='ringel')for(let i=0;i<3;i++)g.fillRect(0,10+i*19,128,8);
 if(l.m==='melone')for(let i=0;i<8;i++){g.beginPath();g.moveTo(i*16,0);g.quadraticCurveTo(i*16+9,16,i*16+2,32);g.quadraticCurveTo(i*16+9,48,i*16,64);g.lineTo(i*16+5,64);g.quadraticCurveTo(i*16+14,48,i*16+7,32);g.quadraticCurveTo(i*16+14,16,i*16+5,0);g.fill()}
 if(l.m==='wirbel')for(let i=0;i<4;i++){g.beginPath();g.moveTo(i*32,0);g.lineTo(i*32+22,64);g.lineTo(i*32+36,64);g.lineTo(i*32+14,0);g.fill()}
 if(l.m==='fuss')for(const[x,y]of[[0,32],[42,32],[85,32],[21,12],[64,12],[107,12],[21,52],[64,52],[107,52]])pk(x,y,6);
 if(l.m==='erde')for(const[x,y,r]of[[20,20,9],[28,38,8],[62,18,10],[72,40,7],[96,24,8],[110,44,6],[8,48,4]]){pk(x,y,r);pk(x+7,y+5,r*.7)}
 if(l.m==='regen')['#ff5a5f','#ff9f1c','#ffd93c','#5cc95a','#3f9fe0','#9a6fd8'].forEach((f,i)=>{g.fillStyle=f;g.fillRect(0,i*10.8,128,11)});
 if(l.m==='sterne')for(let i=0;i<16;i++){const x=(i*37)%128,y=8+(i*23)%48;g.beginPath();for(let k=0;k<10;k++){const a=k*PI/5-PI/2,r=(k%2?1.6:4);g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.fill()}
 if(l.m==='gold'){for(let i=0;i<8;i++){g.fillStyle=i%2?'#ffe48a':'#d99a1c';g.fillRect(i*16,0,16,64)}g.fillStyle='#fff6c8';g.fillRect(0,28,128,5)}
 // kleine Dellen
 g.globalAlpha=.13;g.fillStyle='#000';for(let j=1;j<8;j++)for(let i=0;i<16;i++){g.beginPath();g.arc(i*8+(j%2)*4,j*8,1.5,0,7);g.fill()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return btex[l.id]=t}
function ball(l,r){const m=new T.Mesh(new T.SphereGeometry(r,20,14),new T.MeshStandardMaterial({map:ballTex(l),roughness:l.id==='gold'?.25:.42,metalness:l.id==='gold'?.35:0,emissive:new T.Color(0xffffff),emissiveMap:ballTex(l),emissiveIntensity:.24}));m.castShadow=true;return m}

// ==================== Fahne ====================
function fahne(h,f,k){const G=new T.Group(),st=netz(b=>{for(let i=0;i<4;i++)b.zyl(.032*k,.032*k,h/4,i%2?0xe2483d:0xfffaf0,0,i*h/4,0,{n:8,v:0});b.kugel(.06*k,0xffc93c,0,h,0,{n:8,v:0})});G.add(st);
 const w=h*.4,hh=h*.25,tg=new T.PlaneGeometry(w,hh,8,3),m=new T.Mesh(tg,new T.MeshLambertMaterial({color:f,side:T.DoubleSide}));tg.translate(w/2,0,0);const p0=tg.attributes.position.array.slice();m.position.y=h-hh*.6;m.castShadow=true;G.add(m);
 return{g:G,tuch:m,bild(t,ri,st){const p=tg.attributes.position;for(let i=0;i<p.count;i++){const u=p0[i*3]/w;p.setZ(i,Math.sin(t*5-u*5)*.1*w*u*(st||1));p.setY(i,p0[i*3+1]*(1-u*.35)-u*u*w*.12*(2-(st||1)))}p.needsUpdate=true;tg.computeVertexNormals();m.rotation.y=ri}}}

// ==================== Hindernisse Minigolf (1 Einheit = 1 m, darum k = 1) ====================
// Aussehen je Platz: [Körper, Hell, Akzent, Dach]
const KLEID={garten:{a:0xf6e3bd,b:0xfffaf0,c:0xe2483d,d:0x3f8fd6},pirat:{a:0xa9713f,b:0xd9a263,c:0xe2483d,d:0x3a2a30},burg:{a:0xbfb7aa,b:0xd9d3c8,c:0x9c3a3a,d:0x3f62a8},pharao:{a:0xe4b768,b:0xf4d79a,c:0x2f9aa8,d:0xd98a35},winter:{a:0xb8763f,b:0xfafdff,c:0xd8433c,d:0xf6fbff},zucker:{a:0xffc6dc,b:0xffffff,c:0xf0568f,d:0x8fd8d2},mond:{a:0x8f95b8,b:0xd8dcf0,c:0x35c5c0,d:0x5a4a9c}};
const ziegel=(b,w,h,d,c,x,y,z)=>{b.box(w,h,d,c,x,y,z,{r:.03,v:.12});for(let i=0;i<Math.floor(h/.22);i++)for(const q of[-1,1])b.box(w*.34,.05,.02,0x8d8579,x+((i%2)-.5)*w*.4,y+.12+i*.22,z+q*(d/2+.004),{r:0,v:0})};
// Jedes Hindernis: {g: Gruppe, bild(t,o,S)}; o.a zeigt in Laufrichtung (+x im Modell)
const HIN={
 muehle(o,w){const K=KLEID[w],G=new T.Group(),hb=o.hb+.12,W=o.b;G.add(netz(b=>{
   // Haus über der Bahn mit Durchgang
   for(const q of[-1,1]){b.box(1.24,.95,hb-W,K.a,0,0,q*(W+(hb-W)/2),{r:.04,v:.16});b.box(1.3,.1,hb-W+.06,K.c,0,0,q*(W+(hb-W)/2),{r:.02,v:0})}
   b.box(1.3,.34,hb*2+.06,K.a,0,.95,0,{r:.05,v:.05});for(const q of[-1,1])b.add(new T.CylinderGeometry(W+.12,W+.12,.05,16,1,false,0,PI),K.c,q*.64,.5,0,{rz:PI/2,rx:0,ry:0,v:0,sx:.001});
   b.zyl(1.02,.72,1.25,K.b,0,1.24,0,{n:14,v:.1});b.zyl(1.08,1.02,.14,K.c,0,1.24,0,{n:14,v:0});b.kegel(.98,.8,K.d,0,2.45,0,{n:14,v:.2});b.kugel(.1,0xffc93c,0,3.27,0,{n:8});
   for(const[y,z]of[[1.75,-.42],[1.75,.42]]){b.box(.06,.34,.26,0x7a4a2a,-.82,y-.17,z,{r:.02,rz:-.2,v:0});b.box(.08,.26,.18,0xffe27a,-.83,y-.13,z,{r:.02,rz:-.2,v:0})}}));
  const fl=new T.Group();const m=netz(b=>{b.kugel(.17,0xffc93c,0,0,0,{n:10});for(let i=0;i<4;i++){const u=i*PI/2;b.teil(e=>{e.box(.05,1.72,.07,0x8a5630,0,0,0,{r:0,v:0});for(let k=0;k<5;k++)e.box(.035,.05,.4,0xb87a45,0,.42+k*.29,.16,{r:0,v:0});e.box(.03,1.28,.36,w==='winter'?0xffffff:0xfffaf0,.012,.4,.17,{r:.02,v:.05});e.box(.035,.24,.36,K.c,.014,1.44,.17,{r:.02,v:0})},0,0,0,{rx:u})}});fl.add(m);fl.position.set(-1.02,1.72,0);G.add(fl);
  // Achse
  G.add(dop(netz(b=>b.stab([0,0,0],[.5,0,0],.07,0x8a5630)),-1,1.72,0));
  return{g:G,bild(t){fl.rotation.x=GolfKern.muehleW(o,t)+PI;}}},
 tor(o,w){const K=KLEID[w],G=new T.Group(),W=o.b,hb=o.hb+.15;G.add(netz(b=>{for(const q of[-1,1]){const y=q*(W+(hb-W)/2),br=hb-W;ziegel(b,.72,1.25,br,K.a,0,0,y);if(w==='mond'){b.box(.76,.1,br+.02,K.c,0,.6,y,{r:0,v:0})}b.box(.84,.14,br+.08,K.b,0,1.25,y,{r:.03});for(const z of[-1,1])b.box(.84,.2,.2,K.b,0,1.39,y+z*(br/2-.08),{r:.03})}
   b.box(.6,.34,W*2+.1,K.a,0,1.12,0,{r:.03});b.box(.66,.1,W*2+.2,K.b,0,1.46,0,{r:.03});for(const q of[-1,1]){b.stab([0,1.5,q*W],[0,2.3,q*W],.03,0x7a4a2a,{n:6});b.kegel(.16,.5,K.c,-.0,1.85,q*W+.24,{n:3,rx:PI/2,sx:.2,v:0})}}));
  const gi=netz(b=>{const c=w==='mond'?0x7af0ea:w==='pharao'?0xb98a3a:w==='zucker'?0xff7fb0:0x6b4a2c;for(let i=0;i<5;i++)b.box(.09,1.02,.1,c,0,0,-W+.12+i*(W*2-.24)/4,{r:.02,v:.05});for(const y of[.2,.62])b.box(.11,.1,W*2-.02,c,0,y,0,{r:.02,v:0});for(let i=0;i<5;i++)b.kegel(.07,.14,0xd6dbe4,0,-.1,-W+.12+i*(W*2-.24)/4,{n:4,rx:PI,v:0})});gi.position.y=.1;G.add(gi);
  return{g:G,bild(t){const h=GolfKern.torHoch(o,t);gi.position.y=.1+h*h*(3-2*h)*.95}}},
 schieber(o,w){const G=new T.Group(),m=new T.Group();G.add(m);const l=o.l,b2=o.b;let hopp=0;
  // Schiene quer über die Bahn
  G.add(netz(b=>{b.box(.12,.02,(o.A+b2)*2,0x000000,0,.004,0,{r:0,v:0})},1,new T.MeshBasicMaterial({color:0x23304a,transparent:true,opacity:.28,depthWrite:false})));
  m.add(netz(b=>{const K=KLEID[w];
   if(w==='pirat'){b.add(new T.CylinderGeometry(.27,.27,b2*2,16),0xa8683a,0,.29,0,{rx:PI/2,v:.2});for(const z of[-.8,-.25,.25,.8])b.add(new T.CylinderGeometry(.285,.285,.06,16),0x4a4650,0,.29,z*b2,{rx:PI/2,v:0});hopp=2}
   else if(w==='winter'){b.box(l*2,.1,b2*2,0xb87a45,0,.12,0,{r:.03});for(const q of[-1,1]){b.stab([q*.16,.05,-b2],[q*.16,.05,b2],.03,0xd8433c);for(const z of[-.5,.5])b.box(.04,.12,.04,0xd8433c,q*.16,.03,z*b2,{r:0})}[[0xd8433c,-.45,.26],[0x3f8fd6,.05,.32],[0x58b04a,.55,.24]].forEach(([c,z,s])=>{b.box(s,s,s,c,0,.22,z*b2,{r:.03});b.box(s+.01,s+.01,.06,0xffe27a,0,.22,z*b2,{r:0,v:0})})}
   else if(w==='pharao'){b.box(l*2,.5,b2*2,K.a,0,0,0,{r:.05});b.box(l*2+.02,.09,b2*2+.02,K.c,0,.36,0,{r:0,v:0});for(let i=-1;i<2;i++)b.kugel(.09,0xd98a35,-l,.22,i*b2*.6,{n:7,sx:.4,v:0})}
   else if(w==='garten'){// Schnecke
    b.kugel(.2,0xe8c08a,0,.12,b2*.2,{sy:.7,sz:b2*4.2,n:12});b.kugel(.17,0xe8c08a,0,.27,b2*.86,{n:10});for(const q of[-1,1]){b.stab([q*.07,.38,b2*.9],[q*.11,.6,b2*.98],.022,0xe8c08a,{n:5});b.kugel(.045,0x2a1a1c,q*.11,.62,b2*.98,{n:6,v:0})}b.kugel(.31,0xc9572c,0,.4,-b2*.18,{sx:.72,n:14});b.ring(.2,.05,0xffd9a0,.2,.4,-b2*.18,{rx:0,ry:PI/2,n:14,v:0});b.ring(.2,.05,0xffd9a0,-.2,.4,-b2*.18,{rx:0,ry:PI/2,n:14,v:0});hopp=1}
   else{b.box(l*2,.46,b2*2,K.c,0,0,0,{r:.1});b.box(l*2+.02,.12,b2*2+.02,K.b,0,.18,0,{r:.02,v:0})}}));
  return{g:G,bild(t){const v=GolfKern.schieb(o,t),g=GolfKern.schieb.v;m.position.z=v;if(hopp===2)m.children[0].rotation.y=0,m.children[0].rotation.x=0;if(hopp===1)m.rotation.y=0,m.scale.set(1,1+.05*Math.sin(t*9),(g>0?1:-1)*(1-.05*Math.sin(t*9)))}}},
 pendel(o,w){const K=KLEID[w],G=new T.Group(),H=2.3,hb=o.hb+.2;G.add(netz(b=>{const c=w==='mond'?0x8f95b8:0x8a5630;for(const q of[-1,1]){b.box(.2,H,.2,c,0,-.3,q*hb,{r:.03});b.stab([0,H-.9,q*hb],[0,H-.35,q*(hb-.5)],.07,c);b.kugel(.14,K.c,0,H-.2,q*hb,{n:8})}b.box(.22,.2,hb*2+.3,c,0,H-.42,0,{r:.03})}));
  const p=new T.Group();p.position.y=H-.36;G.add(p);const L=H-.36-.34;p.add(netz(b=>{const mt=w==='mond'?0x7af0ea:0xd6dbe4;b.stab([0,0,0],[0,-L+.2,0],.035,w==='burg'||w==='mond'?mt:0xe9cd92,{n:7});
   if(w==='pirat'){b.stab([0,-L+.34,0],[0,-L-.16,0],.06,0x5a6272);b.ring(.09,.03,0x5a6272,0,-L+.42,0,{rx:0,ry:PI/2,n:10});b.box(.07,.07,.42,0x5a6272,0,-L+.22,0,{r:.02});b.ring(.27,.065,0x5a6272,0,-L+.06,0,{rx:0,ry:PI/2,rz:0,bogen:PI,n:12});for(const q of[-1,1])b.kegel(.09,.18,0x5a6272,0,-L+.0,q*.28,{n:4,v:0});b.ring(.27,.065,0x5a6272,0,-L+.1,0,{rx:PI,ry:PI/2,rz:0,bogen:PI,n:12})}
   else{b.kugel(o.r,w==='mond'?0x35c5c0:0x4a4e60,0,-L,0,{n:14,v:.2});if(w==='burg')for(let i=0;i<10;i++){const y=1-(i+.5)/10*2,q=Math.sqrt(1-y*y),a=i*2.4;b.kegel(.07,.16,0xd6dbe4,Math.cos(a)*q*o.r*1.05,-L+y*o.r-.05,Math.sin(a)*q*o.r*1.05,{n:5,v:0})}b.ring(o.r*.99,.03,K.c,0,-L,0,{n:18,v:0})}}));
  return{g:G,bild(t){const v=GolfKern.schieb(o,t);p.rotation.x=-Math.asin(Math.max(-.95,Math.min(.95,v/L)))}}},
 dreh(o,w){const K=KLEID[w],G=new T.Group(),m=new T.Group();G.add(m);G.add(netz(b=>{b.zyl(.26,.22,.12,0x4a4650,0,0,0,{n:14});}));
  m.add(netz(b=>{if(w==='zucker'){const n=8;for(let i=0;i<n;i++)b.add(new T.CylinderGeometry(.13,.13,o.l*2/n,10),i%2?0xffffff:0xf0568f,-o.l+(i+.5)*o.l*2/n,.24,0,{rz:PI/2,v:.1});for(const q of[-1,1])b.kugel(.2,q>0?0x8fd8d2:0xffe27a,q*o.l,.24,0,{n:12})}
   else if(w==='burg'){for(const q of[-1,1]){b.box(o.l-.3,.1,.2,0xd6dbe4,q*(o.l/2+.16),.18,0,{r:.03,v:.1});b.box(o.l-.3,.12,.05,0xf4f7fb,q*(o.l/2+.16),.17,0,{r:0,v:0});b.box(.09,.14,.5,0xffc93c,q*.34,.16,0,{r:.03})}}
   else if(w==='winter'){for(const q of[-1,1]){b.stab([q*.1,.22,0],[q*o.l,.22,0],.075,0x8a5630);b.kugel(.17,0xffffff,q*o.l,.22,0,{n:9});for(const k of[.45,.75])b.stab([q*o.l*k,.22,0],[q*(o.l*k+.16),.24,.2],.035,0x8a5630,{n:5})}}
   else{b.add(new T.CylinderGeometry(o.r,o.r,o.l*2,10),K.c,0,.22,0,{rz:PI/2,v:.12});for(const q of[-1,1])b.kugel(o.r*1.4,K.b,q*o.l,.22,0,{n:10})}
   b.kugel(.22,0xffc93c,0,.3,0,{n:12,sy:.8})}));
  return{g:G,frei:1,bild(t){m.rotation.y=-(o.p+t*o.w)}}},
 pilz(o,w){const G=new T.Group(),m=netz(b=>{const r=o.r;
   if(w==='winter'){b.kugel(r,0xffffff,0,r*.85,0,{n:14,v:.14});b.kugel(r*.68,0xffffff,0,r*2.05,0,{n:12,v:.12});b.kugel(r*.5,0xffffff,0,r*2.95,0,{n:12,v:.1});b.ring(r*.5,.05,0xd8433c,0,r*2.52,0,{n:14});b.stab([-r*.45,r*2.98,0],[-r*.95,r*2.92,0],.05,0xf58a33,{r1:.01,n:7,v:0});for(const q of[-1,1])b.kugel(.035,0x2a1a1c,-r*.42,r*3.12,q*r*.2,{n:6,v:0});b.zyl(r*.5,r*.42,.2,0x353a5e,0,r*3.3,0,{n:12});b.zyl(r*.72,r*.72,.04,0x353a5e,0,r*3.3,0,{n:14})}
   else if(w==='zucker'){b.dreh([[0,0],[r*.72,0],[r,r*1.1],[0,r*1.1]],0x8fd8d2,0,0,0,{n:16});for(let i=0;i<10;i++)b.box(.02,r*1.0,.03,0xffffff,Math.cos(i*.628)*r*.88,.02,Math.sin(i*.628)*r*.88,{r:0,v:0});b.dreh([[r*1.12,r*1.0],[r*1.18,r*1.3],[r*.8,r*1.9],[r*.3,r*2.3],[0,r*2.4]],0xff94b4,0,0,0,{n:16});b.kugel(r*.28,0xe2483d,0,r*2.5,0,{n:10});for(let i=0;i<8;i++)b.kugel(.035,[0xffe27a,0xffffff,0x3f8fd6][i%3],Math.cos(i*2.4)*r*.8,r*1.75,Math.sin(i*2.4)*r*.8,{n:5,v:0})}
   else{b.zyl(r*.62,r*.5,r*1.3,0xfff3dd,0,0,0,{n:12});b.dreh([[0,r*1.0],[r*1.1,r*1.0],[r*1.22,r*1.25],[r*1.0,r*1.8],[r*.5,r*2.2],[0,r*2.3]],0xe2483d,0,0,0,{n:18});for(const[a,h,s]of[[0,1.5,.2],[1.3,1.75,.15],[2.5,1.5,.2],[3.7,1.7,.16],[5,1.48,.2],[.6,2.12,.13]])b.kugel(r*s*1.2,0xfffaf0,Math.cos(a)*r*(h>2?.42:1.02),r*h,Math.sin(a)*r*(h>2?.42:1.02),{n:8,v:0,sy:.8})}});
  G.add(m);let q=0;return{g:G,stups(){q=1},bild(t,dt){q=Math.max(0,q-dt*2.6);const s=Math.sin(q*13)*q*.26;m.scale.set(1+s,1-s,1+s)}}},
 boost(o){return{g:new T.Group(),boden:1,bild(){}}},
 teller(o,w){const K=KLEID[w],G=new T.Group(),m=netz(b=>{const n=12;for(let i=0;i<n;i++){const s=new T.Shape();s.moveTo(0,0);for(let k=0;k<=4;k++){const a=(i+k/4)/n*PI*2;s.lineTo(Math.cos(a)*o.r,Math.sin(a)*o.r)}b.add(new T.ExtrudeGeometry(s,{depth:.02,bevelEnabled:false}),i%2?K.b:K.c,0,0,0,{rx:-PI/2,v:0})}b.zyl(.16,.12,.035,0xffc93c,0,.02,0,{n:12,v:0});b.ring(o.r,.018,0xffc93c,0,.02,0,{n:40,m:5,v:0})});m.castShadow=false;G.add(m);return{g:G,frei:1,flach:1,bild(t){m.rotation.y=-t*o.w}}},
 rohr(o,w){return rohr(o,w,0)},kanone(o,w){return kanone(o,w)},schanze(){return{g:new T.Group(),bild(){}}}
};
function rohr(o,w){const K=KLEID[w],G=new T.Group(),c=w==='mond'?0x35c5c0:w==='pharao'?0xd98a35:w==='zucker'?0xf0568f:w==='burg'?0x7d7a88:0x4aa84a,h=new T.Color(c).multiplyScalar(1.25).getHex();
 const maul=b=>{b.add(new T.TorusGeometry(o.r*.98,.12,8,22),h,0,o.r*.42,0,{ry:PI/2,v:.1});b.add(new T.CylinderGeometry(o.r*.98,o.r*.98,.6,20,1,true),c,.32,o.r*.42,0,{rz:PI/2,v:.16});b.add(new T.CylinderGeometry(o.r*.9,o.r*.9,.02,20),0x14101c,.2,o.r*.42,0,{rz:PI/2,v:0})};
 const m=netz(maul);G.add(m);let q=0;return{g:G,maul:m,stups(){q=1},bild(t,dt){q=Math.max(0,q-dt*2.2);const s=Math.sin(q*12)*q*.16;m.scale.set(1-s,1+s,1+s)},aus:()=>{const n=netz(maul);n.rotation.y=PI;const g=new T.Group();g.add(n);return g}}}
function kanone(o,w){const K=KLEID[w],G=new T.Group(),D=new T.Group();G.add(D);const c=w==='mond'?0x8f95b8:w==='zucker'?0x7a4a3a:0x4a4650,r=netz(b=>{b.dreh([[0,-.52],[.2,-.5],[.36,-.36],[.4,0],[.37,.5],[.34,1.0],[.42,1.06],[.42,1.2],[.31,1.2],[.3,.6],[0,.6]],c,0,0,0,{n:18,v:.1});b.ring(.41,.045,K.c,0,.05,0,{n:18,v:0});b.ring(.375,.045,K.c,0,.62,0,{n:18,v:0});b.kugel(.1,0xffc93c,0,-.6,0,{n:8})});
 const l=netz(b=>{for(const q of[-1,1]){b.add(new T.CylinderGeometry(.34,.34,.12,16),0x8a5630,0,.32,q*.5,{rx:PI/2,v:.1});b.add(new T.CylinderGeometry(.1,.1,.16,10),0xffc93c,0,.32,q*.52,{rx:PI/2,v:0});b.box(.7,.18,.12,0xb87a45,.1,.3,q*.4,{r:.03})}});G.add(l);D.position.y=.55;D.add(r);let st=0,k=0;
 // liegt vor dem Schuss flach mit der Öffnung zum Ball, dreht sich dann zum Ziel
 return{g:G,rohr:r,lade(){st=.001},knall(){k=1},bild(t,dt){if(st>0){st+=dt;if(st>1.7)st=0}k=Math.max(0,k-dt*2.4);const u=st?Math.min(1,st/.7):0,e=u*u*(3-2*u);D.rotation.z=PI/2-.15-e*(PI-.75);r.position.y=-k*.25;r.scale.set(1+k*.12,1-k*.12,1+k*.12);l.visible=true}}}

// ==================== Beiwerk ====================
// h:… = Ding aus Happs (Mittelpunkt im Ursprung), p:… = Pflanze aus dem Pfotenpark; s = Maß, g = große Dinge nur weiter weg
const HB=id=>{const q=HappsModelle.bau(id),g=q.g.clone();g.translate(0,q.hy,0);return g};
const PB2={};
const EIG={
 gartenzwerg:b=>{b.dreh([[0,0],[.3,0],[.34,.3],[.2,.62],[0,.66]],0x3f8fd6,0,0,0,{n:14});b.kugel(.19,0xf6d2ac,0,.76,0,{n:12,v:.05});b.dreh([[.21,.82],[.16,1.0],[.05,1.32],[0,1.36]],0xe2483d,0,0,0,{n:12});b.kugel(.17,0xffffff,0,.66,.1,{sy:1.2,sz:.6,n:10,v:0});b.kugel(.045,0xf0a088,0,.77,.2,{n:7,v:0});for(const q of[-1,1])b.kugel(.026,0x2a1a1c,q*.07,.83,.17,{n:6,v:0});b.ring(.325,.03,0x3a2a30,0,.32,0,{n:16,v:0})},
 zaunteil:b=>{for(let i=0;i<4;i++){b.box(.14,.52,.05,0xfffaf0,-.45+i*.3,0,0,{r:.02,v:.12});b.kegel(.09,.1,0xfffaf0,-.45+i*.3,.52,0,{n:4,sz:.4,v:0})}for(const y of[.14,.34])b.box(1.2,.07,.04,0xfffaf0,0,y,-.03,{r:0,v:.1})},
 tulpe:b=>{b.stab([0,0,0],[0,.4,0],.02,0x4c9a40,{n:5});b.kugel(.1,0x4c9a40,.08,.14,0,{sx:.3,sy:1.6,rz:-.4,n:6});for(let i=0;i<4;i++)b.kugel(.085,0xffffff,Math.cos(i*1.57)*.045,.48,Math.sin(i*1.57)*.045,{sy:1.35,n:7,v:.15})},
 margerite:b=>{b.stab([0,0,0],[0,.3,0],.016,0x4c9a40,{n:4});for(let i=0;i<6;i++)b.kugel(.06,0xffffff,Math.cos(i*1.047)*.085,.32,Math.sin(i*1.047)*.085,{sy:.4,n:6,v:0});b.kugel(.05,0xffc93c,0,.34,0,{n:6,v:0})},
 fahnenmast:b=>{b.stab([0,0,0],[0,2.6,0],.05,0x8a5630);b.kugel(.09,0xffc93c,0,2.62,0,{n:8});b.box(.9,.55,.04,0x2b2a33,.5,1.9,0,{r:.01,v:0});b.kugel(.12,0xfffaf0,.5,2.22,.02,{n:9,sz:.4,v:0});b.box(.36,.05,.06,0xfffaf0,.5,2.0,0,{rz:.5,r:0,v:0});b.box(.36,.05,.06,0xfffaf0,.5,2.0,0,{rz:-.5,r:0,v:0})},
 truhe:b=>{b.box(.8,.4,.52,0xa8683a,0,0,0,{r:.03});b.add(new T.CylinderGeometry(.26,.26,.8,14,1,false,0,PI),0xb87a45,0,.42,-.06,{rz:PI/2,rx:-.5,v:.1});for(const x of[-.28,.28])b.box(.08,.42,.55,0xffc93c,x,0,0,{r:0,v:.1});for(let i=0;i<9;i++)b.kugel(.075,0xffd34f,-.28+i*.07,.42+(i%3)*.04,.12,{n:7,sy:.6,v:0});b.box(.12,.14,.04,0xffe27a,0,.26,.27,{r:.02,v:0})},
 fassL:b=>{b.dreh([[0,0],[.22,0],[.29,.2],[.29,.42],[.22,.62],[0,.62]],0xa8683a,0,0,0,{n:14});for(const y of[.12,.48])b.ring(.27,.025,0x4a4650,0,y,0,{n:14,v:0})},
 turm:b=>{b.zyl(.95,.85,3,0xc9c2b4,0,0,0,{n:16,v:.2});b.zyl(1.08,1.08,.36,0xd9d3c8,0,2.95,0,{n:16});for(let i=0;i<8;i++)b.box(.3,.3,.3,0xd9d3c8,Math.cos(i*.785)*.92,3.3,Math.sin(i*.785)*.92,{ry:-i*.785,r:.03});b.kegel(1.0,1.5,0x3f62a8,0,3.25,0,{n:14,v:.2});b.stab([0,4.7,0],[0,5.4,0],.03,0x7a4a2a);b.kegel(.18,.6,0xe2483d,.3,5.0,0,{n:3,rz:-PI/2,sz:.2,v:0});for(const[a,y]of[[1.2,1.2],[1.9,2.1],[2.6,1.3]])b.box(.24,.5,.1,0x4a4650,Math.cos(a)*.9,y,Math.sin(a)*.9,{ry:PI/2-a,r:.05,v:0});for(let i=0;i<14;i++)b.box(.34,.12,.06,0xb3ab9d,Math.cos(i*2.4)*.91,.2+i*.19,Math.sin(i*2.4)*.91,{ry:PI/2-i*2.4,r:.02,v:0})},
 banner:b=>{b.stab([0,0,0],[0,2.3,0],.04,0x7a4a2a);b.stab([-.32,2.15,0],[.32,2.15,0],.03,0x7a4a2a);b.form([[-.28,2.1],[.28,2.1],[.28,1.1],[0,.85],[-.28,1.1]],.03,0x9c3a3a,0,0,0,{kant:0,v:0});b.kugel(.13,0xffc93c,0,1.62,.03,{sz:.3,n:9,v:0})},
 schild:b=>{b.stab([0,0,0],[0,.9,0],.05,0x7a4a2a);b.form([[-.34,1.2],[.34,1.2],[.34,.8],[0,.4],[-.34,.8]],.08,0x3f62a8,0,0,.02,{v:.05});b.box(.1,.7,.05,0xffc93c,0,.5,.1,{r:0,v:0});b.box(.6,.1,.05,0xffc93c,0,.9,.1,{r:0,v:0})},
 pyramide:b=>{for(let i=0;i<7;i++){const w=4.4*(1-i/7.4);b.box(w,.44,w,i%2?0xe9c27c:0xf0cf90,0,i*.42,0,{r:.03,v:.14})}b.kegel(.42,.5,0xffd34f,0,2.9,0,{n:4,ry:PI/4,v:.1})},
 obelisk:b=>{b.box(.8,.26,.8,0xd9a95c,0,0,0,{r:.03});b.add(new T.CylinderGeometry(.2,.32,2.3,4),0xf0cf90,0,1.4,0,{ry:PI/4,v:.15});b.kegel(.29,.36,0xffd34f,0,2.54,0,{n:4,ry:PI/4});for(let i=0;i<4;i++)b.box(.18,.1,.02,0x2f9aa8,0,.7+i*.4,.2-i*.022,{r:0,v:0})},
 katze:b=>{const c=0x3a3550;b.box(.7,.3,.5,0xd9a95c,0,0,0,{r:.04});b.dreh([[0,.3],[.24,.3],[.26,.5],[.16,.95],[0,1.05]],c,0,0,0,{n:12});b.kugel(.17,c,0,1.14,.04,{n:12});for(const q of[-1,1]){b.kegel(.06,.18,c,q*.1,1.24,.02,{n:5});b.kugel(.028,0xffd34f,q*.065,1.17,.19,{n:6,v:0});b.stab([q*.08,.6,.16],[q*.08,.32,.24],.05,c)}b.ring(.17,.03,0xffd34f,0,.98,.02,{n:14,v:0});b.stab([0,.36,-.2],[.3,.4,-.1],.04,c)},
 kaktus:b=>{b.kugel(.24,0x4f9f58,0,.7,0,{sy:3,n:12,v:.2});for(const q of[-1,1]){b.stab([0,.6+q*.1,0],[q*.4,.62+q*.1,0],.12,0x4f9f58);b.kugel(.14,0x4f9f58,q*.42,.86+q*.1,0,{sy:2,n:9,v:.1})}b.kugel(.1,0xf0568f,0,1.44,0,{n:7,v:0})},
 lolli:b=>{b.stab([0,0,0],[0,1.5,0],.05,0xffffff,{v:0});const n=12;for(let i=0;i<n;i++){const s=new T.Shape();s.moveTo(0,0);for(let k=0;k<=3;k++){const a=(i+k/3)/n*PI*2;s.lineTo(Math.cos(a)*.52,Math.sin(a)*.52)}b.add(new T.ExtrudeGeometry(s,{depth:.14,bevelEnabled:false}),i%2?0xffffff:0xf0568f,0,1.9,-.07,{v:0})}b.ring(.52,.05,0xffd34f,0,1.9,0,{rx:0,n:22,v:0})},
 watte:b=>{b.zyl(.12,.1,1.1,0xfff3dd,0,0,0,{n:9});for(const[x,y,z,r,c]of[[0,1.7,0,.62,0xffb8d6],[-.45,1.45,.1,.42,0xffa6cb],[.45,1.5,.05,.44,0xffc8e0],[.1,2.15,0,.42,0xffd0e6],[0,1.45,.35,.4,0xffb8d6]])b.kugel(r,c,x,y,z,{n:12,v:.14})},
 gummi:b=>{const c=0xe2483d;b.kugel(.26,c,0,.34,0,{sy:1.15,n:12,v:.1});b.kugel(.2,c,0,.78,0,{n:12,v:.05});for(const q of[-1,1]){b.kugel(.08,c,q*.15,.94,0,{n:8,v:0});b.kugel(.1,c,q*.2,.12,.12,{n:8,v:.1,sz:1.4});b.kugel(.09,c,q*.25,.48,.1,{n:8,v:0});b.kugel(.022,0x5a1410,q*.07,.82,.18,{n:5,v:0})}},
 krater:b=>{b.dreh([[1.5,0],[1.15,.22],[.95,.26],[.8,.1],[0,.02]],0xb9b2d6,0,0,0,{n:22,v:.25})},
 mondfels:b=>{b.fels(.5,0xa79fc8,0,.2,0);b.fels(.26,0x8f86b8,.45,.1,.12)},
 antenne:b=>{b.zyl(.3,.2,.3,0xd8dcf0,0,0,0,{n:12});b.stab([0,.3,0],[0,1.3,0],.05,0xd8dcf0);b.dreh([[0,0],[.3,.06],[.55,.26],[.52,.3],[.28,.12],[0,.06]],0xffffff,0,1.2,.1,{n:18,rx:.8,v:.1});b.stab([0,1.25,.1],[0,1.55,.5],.02,0x8f95b8);b.kugel(.06,0xe2483d,0,1.56,.52,{n:8,v:0})},
 iglu:b=>{b.kugel(1.2,0xeaf6fd,0,0,0,{n:18,v:.18});b.add(new T.CylinderGeometry(.5,.5,.9,14),0xdff0fa,0,.1,1.15,{rx:PI/2,v:.15});b.add(new T.CylinderGeometry(.36,.36,.92,14),0x2b3a5a,0,.06,1.17,{rx:PI/2,v:0})}
};
const sache=k=>{if(PB2[k])return PB2[k];const[a,id]=k.split(':');let g;if(a==='h')g=HB(id);else if(a==='p')g=geo(PB.PFL[id]);else g=geo(EIG[id]);g.computeBoundingBox();return PB2[k]=g};
// grob = einfache Fassung für ferne Bäume
const grob={},einfach=id=>{if(!grob[id]){PM.glatt=false;try{grob[id]=geo(PB.PFL[id])}finally{PM.glatt=true}}return grob[id]};

// ---------- Taler, Ballon ----------
const talerG=geo(b=>{b.add(new T.CylinderGeometry(.17,.17,.05,20),0xffc93c,0,0,0,{rx:PI/2,v:0});b.add(new T.CylinderGeometry(.125,.125,.07,18),0xffe27a,0,0,0,{rx:PI/2,v:0});b.add(new T.CylinderGeometry(.09,.09,.085,16),0xf0a92a,0,0,0,{rx:PI/2,v:0})});
const ballonG=f=>geo(b=>{b.dreh([[0,-1.5],[.3,-1.42],[.9,-.8],[1.25,.1],[1.1,.95],[.6,1.4],[0,1.5]],f,0,0,0,{n:18,v:.12});b.kegel(.2,.25,f,0,-1.7,0,{n:8});b.stab([0,-1.7,0],[.1,-3.6,0],.025,0xfffaf0,{n:4,v:0});b.kugel(.24,0xffffff,-.5,.6,.85,{n:7,v:0,sx:.6})});
window.GolfModelle={MAT,GLAS,WMAT,GLUT,toon,zeit,geo,netz,GOLFER,Golfer,BAELLE,ball,ballTex,fahne,HIN,KLEID,sache,einfach,talerG,ballonG,F,EIG};
})();
