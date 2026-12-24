// Origami: das Papier in 3D. Bekommt Stände aus dem Rechenkern und zeigt sie ruhend, beim Umklappen (klapp) oder
// gebogen am Finger (bieg). Muster werden hier gemalt, Knicke bleiben als feine Linien im Papier sichtbar.
window.Papier=(()=>{
const K=Kern,TG=1024;
// ---------- Papiermuster ----------
// Jedes Muster: Name, Grundfarbe, Malfunktion auf g (Kantenlänge TG). r() = fester Zufall
const zufall=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const kreis=(g,x,y,r)=>{g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const wellen=(g,a,b,c)=>{const R=TG/12;for(let j=-1;j<27;j++)for(let i=-1;i<14;i++){const x=(i+(j&1)/2)*R*1.0*2/2*1,y=j*R/2;for(let k=0;k<4;k++){g.fillStyle=[a,b,a,c][k];kreis(g,x*1,y+R/2,R*(.5-.125*k)*1.02)}}};
const bluete=(g,x,y,r,f,m,w)=>{g.save();g.translate(x,y);g.rotate(w);g.fillStyle=f;for(let i=0;i<5;i++){g.rotate(Math.PI*2/5);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(r*.75,-r*.35,r*.62,-r*1.08,r*.12,-r);g.lineTo(0,-r*.86);g.lineTo(-r*.12,-r);g.bezierCurveTo(-r*.62,-r*1.08,-r*.75,-r*.35,0,0);g.fill()}
 g.strokeStyle=m;g.lineWidth=r*.045;for(let i=0;i<10;i++){g.rotate(Math.PI/5);g.beginPath();g.moveTo(0,-r*.1);g.lineTo(0,-r*.42);g.stroke();g.fillStyle=m;kreis(g,0,-r*.44,r*.05)}g.restore()};
const ahorn=(g,x,y,r,f,w)=>{g.save();g.translate(x,y);g.rotate(w);g.fillStyle=f;g.beginPath();const S=[[0,1],[52,.93],[-52,.93],[100,.7],[-100,.7]];for(const[a,l]of S){const q=a*Math.PI/180,x1=Math.sin(q)*r*l,y1=-Math.cos(q)*r*l,b=.2*r*l;g.moveTo(0,0);g.quadraticCurveTo(x1*.45+Math.cos(q)*b,y1*.45+Math.sin(q)*b,x1,y1);g.quadraticCurveTo(x1*.45-Math.cos(q)*b,y1*.45-Math.sin(q)*b,0,0)}g.fill();g.strokeStyle=f;g.lineWidth=r*.05;g.beginPath();g.moveTo(0,0);g.lineTo(0,r*.5);g.stroke();g.restore()};
const asanoha=(g,f)=>{const a=TG/8,h=a*Math.sqrt(3)/2;g.strokeStyle=f;g.lineWidth=3.2;g.lineCap='round';const H=TG/Math.round(TG/h);for(let j=-1;j<TG/H+1;j++)for(let i=-1;i<10;i++){const x=(i+(j&1)/2)*a,y=j*H;for(const[u,v,w]of[[[x,y],[x+a,y],[x+a/2,y+H]],[[x+a/2,y+H],[x+a*1.5,y+H],[x+a,y]]]){const m=[(u[0]+v[0]+w[0])/3,(u[1]+v[1]+w[1])/3];g.beginPath();for(const p of[u,v,w]){g.moveTo(...m);g.lineTo(...p)}g.moveTo(...u);g.lineTo(...v);g.lineTo(...w);g.closePath();g.stroke()}}};
const M={
 wellen:{n:'Meereswellen',f:'#1f5f8f',m(g){wellen(g,'#245f8c','#e8f1f2','#3f86b0')}},
 kirsch:{n:'Kirschblüten',f:'#d9566f',m(g,r){for(let i=0;i<26;i++){const x=(i*.618%1)*TG,y=(i+.5)/26*TG,s=48+r()*46;for(const dx of[-TG,0,TG])bluete(g,x+dx,y,s,i%3?'#ffe3e6':'#f9b8c3',i%3?'#c23c58':'#fff1f0',r()*6)}}},
 stern:{n:'Hanfstern',f:'#b3372f',m(g){asanoha(g,'rgba(255,226,170,.85)')}},
 gruen:{n:'Hanfstern grün',f:'#2f6b57',m(g){asanoha(g,'rgba(228,240,214,.8)')}},
 ahorn:{n:'Ahorn',f:'#e39a34',m(g,r){const F=['#a8321f','#c9502a','#8a2a1c','#f4c765'];for(let i=0;i<30;i++)ahorn(g,(i*.618%1)*TG,(i+.5)/30*TG,46+r()*44,F[i%4],r()*6)}},
 nacht:{n:'Goldregen',f:'#22284a',m(g,r){g.fillStyle='#e6bd62';for(let i=0;i<330;i++){const s=2+r()*r()*13;g.save();g.translate(r()*TG,r()*TG);g.rotate(r()*3);g.globalAlpha=.55+r()*.45;g.fillRect(-s/2,-s*.35,s,s*.7);g.restore()}}},
 fuchs:{n:'Fuchsrot',f:'#d2692c',m(g,r){faser(g,r,'rgba(255,214,160,.35)',160)}},
 braun:{n:'Kastanie',f:'#a56a3c',m(g,r){faser(g,r,'rgba(255,226,180,.3)',160)}},
 grau:{n:'Nebelgrau',f:'#8a93a0',m(g,r){faser(g,r,'rgba(255,255,255,.35)',160)}},
 weiss:{n:'Schneeweiß',f:'#f4f0e8',m(g,r){faser(g,r,'rgba(170,150,120,.28)',150)}},
 rosa:{n:'Rosenrot',f:'#cf3f56',m(g,r){g.fillStyle='rgba(255,220,214,.5)';for(let j=0;j<24;j++)for(let i=0;i<24;i++)kreis(g,(i+(j&1)/2)*TG/24,(j+.5)*TG/24,6)}},
 schwein:{n:'Rosa',f:'#e79aa3',m(g,r){faser(g,r,'rgba(255,240,236,.4)',160)}},
 frosch:{n:'Grasgrün',f:'#6f9f46',m(g,r){faser(g,r,'rgba(236,250,200,.35)',160)}},
 gold:{n:'Gold',f:'#d9a83e',m(g){asanoha(g,'rgba(255,246,214,.75)')}},
 waffel:{n:'Waffel',f:'#dd9a4c',m(g){for(const[f,o]of[['#b06a28',0],['#f4c785',7]]){g.strokeStyle=f;g.lineWidth=7;g.beginPath();for(let i=0;i<=11;i++){const v=i*TG/11+o;g.moveTo(v,0);g.lineTo(v,TG);g.moveTo(0,v);g.lineTo(TG,v)}g.stroke()}}},
 karo:{n:'Schachbrett',f:'#5a4a8c',m(g){g.fillStyle='#8d7fc0';const s=TG/14;for(let j=0;j<14;j++)for(let i=0;i<14;i++)if((i+j)&1)g.fillRect(i*s,j*s,s,s)}},
 bambus:{n:'Bambus',f:'#7ea35a',m(g,r){for(let i=0;i<15;i++){const x=(i+.5)*TG/15,w=TG/15*.5;g.fillStyle=i&1?'#a9c77e':'#5f8745';g.fillRect(x-w/2,0,w,TG);g.fillStyle='rgba(40,66,28,.55)';for(let y=(i*.37%1)*190;y<TG;y+=190)g.fillRect(x-w/2-2,y,w+4,7)}}}
};
function faser(g,r,f,n){g.strokeStyle=f;g.lineCap='round';for(let i=0;i<n;i++){const x=r()*TG,y=r()*TG,w=r()*7,l=20+r()*70;g.lineWidth=.8+r()*1.6;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(w)*l*.5+r()*16-8,y+Math.sin(w)*l*.5+r()*16-8,x+Math.cos(w)*l,y+Math.sin(w)*l);g.stroke()}}
const bilder={};
function bild(id,gr){const k=id+(gr||TG);if(bilder[k])return bilder[k];const c=document.createElement('canvas');c.width=c.height=gr||TG;const g=c.getContext('2d');g.scale((gr||TG)/TG,(gr||TG)/TG);const r=zufall(id.length*977+id.charCodeAt(0)*31);
 if(id==='innen'){g.fillStyle='#f3e9d3';g.fillRect(0,0,TG,TG);faser(g,r,'rgba(176,146,98,.20)',240);faser(g,r,'rgba(255,255,255,.55)',160)}
 else{const m=M[id]||M.stern;g.fillStyle=m.f;g.fillRect(0,0,TG,TG);m.m(g,r);faser(g,r,'rgba(255,255,255,.10)',140);faser(g,r,'rgba(0,0,0,.06)',120)}
 return bilder[k]=c}

// ---------- Ansicht ----------
function bauen(cv){
 const R=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'high-performance'});R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.NoToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.setClearColor(0,0);
 const sz=new THREE.Scene(),cam=new THREE.PerspectiveCamera(24,1,.5,40),modell=new THREE.Group();sz.add(modell);
 sz.add(new THREE.HemisphereLight(0xffffff,0xc9b69c,2.05));
 const so=new THREE.DirectionalLight(0xfff0d8,1.75);so.position.set(-2.2,2.9,4.6);so.castShadow=true;so.shadow.mapSize.set(2048,2048);const sc=so.shadow.camera;sc.left=sc.bottom=-1.75;sc.right=sc.top=1.75;sc.near=1;sc.far=12;so.shadow.radius=3.2;so.shadow.bias=-.0004;so.shadow.normalBias=.0015;sz.add(so,so.target);
 const boden=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.ShadowMaterial({opacity:.4,color:0x140a04}));boden.receiveShadow=true;boden.position.z=-.004;sz.add(boden);
 // eine Geometrie für alles, wird bei jedem Bild neu gefüllt
 const MAX=9000,pos=new Float32Array(MAX*3),nor=new Float32Array(MAX*3),uv=new Float32Array(MAX*2),geo=new THREE.BufferGeometry();
 const aP=new THREE.BufferAttribute(pos,3),aN=new THREE.BufferAttribute(nor,3),aU=new THREE.BufferAttribute(uv,2);for(const a of[aP,aN,aU])a.setUsage(THREE.DynamicDrawUsage);geo.setAttribute('position',aP);geo.setAttribute('normal',aN);geo.setAttribute('uv',aU);
 const tex=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
 const kc=document.createElement('canvas');kc.width=kc.height=TG;const kg=kc.getContext('2d');kg.fillStyle='#808080';kg.fillRect(0,0,TG,TG);const kt=new THREE.CanvasTexture(kc);kt.anisotropy=8;
 const uni={mapB:{value:tex(bild('innen'))},knick:{value:kt}};
 const mat=new THREE.MeshStandardMaterial({map:tex(bild('stern')),roughness:.86,metalness:0,side:THREE.DoubleSide,shadowSide:THREE.DoubleSide});
 mat.onBeforeCompile=s=>{Object.assign(s.uniforms,uni);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D mapB;uniform sampler2D knick;').replace('#include <map_fragment>',`vec4 pf=gl_FrontFacing?texture2D(map,vMapUv):texture2D(mapB,vMapUv);
  float kn=texture2D(knick,vMapUv).r*2.;vec2 rd=min(vMapUv,1.-vMapUv);float ra=smoothstep(0.,.006,min(rd.x,rd.y));diffuseColor.rgb*=pf.rgb*kn*mix(.8,1.,ra);`)};
 const netz=new THREE.Mesh(geo,mat);netz.castShadow=netz.receiveShadow=true;netz.frustumCulled=false;modell.add(netz);
 // Tusche liegt als eigene, durchsichtige Schicht auf der fertigen Figur
 const tc=document.createElement('canvas');tc.width=tc.height=1024;const tt=tex(tc),tm=new THREE.MeshBasicMaterial({map:tt,transparent:true,depthWrite:false,opacity:0}),tu=new THREE.Mesh(new THREE.PlaneGeometry(2.4,2.4),tm);tu.visible=false;modell.add(tu);
 let n=0,W=1,H=1,dz=.01;
 const P3=(x,y,z,nx,ny,nz,u)=>{if(n>=MAX)return;const i=n*3;pos[i]=x;pos[i+1]=y;pos[i+2]=z;nor[i]=nx;nor[i+1]=ny;nor[i+2]=nz;uv[n*2]=(u[0]+1)/2;uv[n*2+1]=(u[1]+1)/2;n++};
 const auf=()=>{geo.setDrawRange(0,n);aP.needsUpdate=aN.needsUpdate=aU.needsUpdate=true};
 const dicke=h=>{const m=Math.max(1,...h);dz=Math.min(.012,.13/m)};
 // Vieleck als Fächer; V = Liste [x,y,z], Normale aus der Fläche oder je Ecke
 function vieleck(V,U,N){let nx=0,ny=0,nz=0;if(!N){for(let i=1;i<V.length-1;i++){const a=V[0],b=V[i],c=V[i+1],ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];nx+=uy*vz-uz*vy;ny+=uz*vx-ux*vz;nz+=ux*vy-uy*vx}const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l}
  for(let i=1;i<V.length-1;i++)for(const j of[0,i,i+1]){const q=N?N[j]:null;P3(V[j][0],V[j][1],V[j][2],q?q[0]:nx,q?q[1]:ny,q?q[2]:nz,U[j])}}
 function ruhe(S,h){h=h||K.hoehen(S);dicke(h);n=0;S.forEach((l,i)=>vieleck(l.p.map(p=>{const q=K.ab(l.T,p);return[q[0],q[1],h[i]*dz]}),l.p));auf();return h}
 // Klappen von T0 nach T: jeder Punkt läuft auf seinem Halbkreis, benachbarte Lagen bleiben dabei verbunden.
 // o.h0/o.h1 = Höhen vorher und nachher je Lage, um = ganze Figur wenden, dreht = flach drehen, hinten = nach unten weg
 function klapp(S,t,o){const c=(1-Math.cos(Math.PI*t))/2,s=Math.sin(Math.PI*t),{h0,h1}=o;dicke([...h0,...h1]);n=0;let heb=0;
  if(o.um||o.hinten)for(const l of S)if(l.m)for(const p of l.p){const a=K.ab(l.T0,p),b=K.ab(l.T,p);heb=Math.max(heb,Math.hypot(a[0]-b[0],a[1]-b[1])/2)}
  S.forEach((l,i)=>{const z0=h0[i]*dz,z1=h1[i]*dz;vieleck(l.p.map(p=>{const a=K.ab(l.T0,p),b=K.ab(l.T,p);
   if(o.dreht&&l.m){const m=o.dreht.mitte,q=K.ab(K.dreh(o.dreht.w*c,m),a);return[q[0],q[1],z0+(z1-z0)*c+.05*s*(o.dreht.w===180?1:.5)]}
   const L=Math.hypot(a[0]-b[0],a[1]-b[1])/2;let z=z0+(z1-z0)*c;if(l.m)z+=o.um?(a[0]>b[0]?1:-1)*L*s+heb*s:o.hinten?heb*s*1.05-L*s:L*s;else if(o.hinten)z+=heb*s*1.05;return[a[0]+(b[0]-a[0])*c,a[1]+(b[1]-a[1])*c,z]}),l.p)});auf()}
 // Papier am Finger: Punkt P liegt gerade bei F, dazwischen rollt es sich um einen Zylinder mit Halbmesser r
 function bieg(S,h,P,F,o={}){dicke([...h,Math.max(...h)+1]);const top=(Math.max(...h)+1.6)*dz,x=F[0]-P[0],y=F[1]-P[1],L=Math.hypot(x,y);if(L<.004)return ruhe(S,h);
  const r=Math.max(top*.62,Math.min(o.r===undefined?.13:o.r,L*.3)),nx=-x/L,ny=-y/L,D=Math.min(L/2+Math.PI*r/2,L*.98),g={n:[nx,ny],d:nx*P[0]+ny*P[1]-D};
  const N=K.falte(S,g,o.wahl||{}),hn=K.hoehen(N.map(l=>({...l,T:l.T0})));n=0;const zone=Math.PI*r,ST=10;
  N.forEach((l,i)=>{const z0=hn[i]*dz,up=K.vorn({T:l.T0})?1:-1;if(!l.m){vieleck(l.p.map(p=>{const q=K.ab(l.T0,p);return[q[0],q[1],z0]}),l.p);return}
   let rest={p:l.p,T:l.T0};const zeig=t=>vieleck(...(()=>{const V=[],NN=[];for(const p of t.p){const q=K.ab(l.T0,p),d=K.seite(g,q);let a,al,z;if(d<zone){const w=Math.max(0,d)/r;al=(r-z0)*Math.sin(w);z=r-(r-z0)*Math.cos(w);a=w}else{al=-(d-zone);z=2*r-z0;a=Math.PI}
      V.push([q[0]+nx*(al-d),q[1]+ny*(al-d),Math.max(0,z)]);NN.push([-nx*Math.sin(a)*up,-ny*Math.sin(a)*up,Math.cos(a)*up])}return[V,t.p,NN]})());
   for(let k=1;k<=ST&&rest;k++){const[a,b]=K.teile(rest,{n:g.n,d:g.d+zone*k/ST});if(a)zeig(a);rest=b}if(rest)zeig(rest)});auf();return g}
 // Fertiger Kranich: Flügel um ihre Falte angehoben. a = 0 liegt an, 1 steht waagerecht ab; ohne Tisch, für das schräg gehaltene Modell; g = Faltlinie, vorn/hinten = Lagen der Flügel
 function fluegel(S,h,f,a){dicke(h);n=0;const w=a*1.35,co=Math.cos(w),si=Math.sin(w),mi=Math.max(...h)*dz/2;S.forEach((l,i)=>{const s=f.vorn.includes(l.n)?1:f.hinten.includes(l.n)?-1:0;vieleck(l.p.map(p=>{const q=K.ab(l.T,p),d=s?K.seite(f.g,q):0,z=h[i]*dz-mi;if(!s||d>=0)return[q[0],q[1],z];const e=-d;return[q[0]+f.g.n[0]*e*(1-co),q[1]+f.g.n[1]*e*(1-co),z+s*e*si]}),l.p)});auf()}
 const neigung=(x,y,z)=>modell.rotation.set(x,y,z);
 // Knicke ins Papier zeichnen: Rand jeder Lage als feine Rille mit hellem Grat
 function knicke(S,neu){if(S===lz&&!neu)return;kg.fillStyle='#808080';kg.fillRect(0,0,TG,TG);const L=[];for(const l of S)for(let i=0;i<l.p.length;i++){const a=l.p[i],b=l.p[(i+1)%l.p.length];L.push([(a[0]+1)/2*TG,(1-a[1])/2*TG,(b[0]+1)/2*TG,(1-b[1])/2*TG])}
  kg.lineCap='round';for(const[w,f]of[[16,'rgba(0,0,0,.05)'],[8,'rgba(0,0,0,.09)'],[3.4,'rgba(0,0,0,.2)'],[1.6,'rgba(255,255,255,.5)']]){kg.strokeStyle=f;kg.lineWidth=w;kg.beginPath();for(const[a,b,c,d]of L){kg.moveTo(a,b);kg.lineTo(c,d)}kg.stroke()}if(LO){kg.save();kg.setTransform(TG/2,0,0,-TG/2,TG/2,TG/2);kg.lineJoin='round';for(const M of LO.M){kg.save();kg.transform(...M);kg.beginPath();Schnitt.weg(kg,LO.f);kg.restore();for(const[w,f]of[[.03,'rgba(0,0,0,.10)'],[.014,'rgba(0,0,0,.22)']]){kg.strokeStyle=f;kg.lineWidth=w;kg.stroke()}}kg.restore()}lz=S;kt.needsUpdate=true}
 // Gestanzte Löcher: M = Abbildungen von der Lochform auf das Papier, f = Form. Leere Liste schließt alle
 const lc=document.createElement('canvas');let lg=null,lt=null,LO=null,lz=null;
 function loecher(M,f){if(!M||!M.length){if(mat.alphaMap){mat.alphaMap=null;mat.alphaTest=0;mat.needsUpdate=true}LO=null}else{if(!lg){lc.width=lc.height=TG;lg=lc.getContext('2d');lt=new THREE.CanvasTexture(lc);lt.anisotropy=8}LO={M,f};lg.setTransform(1,0,0,1,0,0);lg.fillStyle='#fff';lg.fillRect(0,0,TG,TG);lg.setTransform(TG/2,0,0,-TG/2,TG/2,TG/2);lg.fillStyle='#000';for(const m of M){lg.save();lg.transform(...m);lg.beginPath();Schnitt.weg(lg,f);lg.restore();lg.fill()}lt.needsUpdate=true;if(!mat.alphaMap){mat.alphaMap=lt;mat.alphaTest=.5;mat.needsUpdate=true}}if(lz)knicke(lz,true)}
 function papier(id){mat.map=tex(bild(id));mat.needsUpdate=true}
 function tusche(L,hoch,f){tu.visible=!!(L&&L.length);if(!tu.visible)return;const g=tc.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,1024,1024);g.setTransform(1024/2.4,0,0,-1024/2.4,512,512);g.fillStyle=g.strokeStyle=f||'#1d1512';g.lineCap=g.lineJoin='round';
  for(const[a,...w]of L){if(a==='a'){const[x,y,r]=w;kreis(g,x,y,r);g.fillStyle='#fff';kreis(g,x-r*.3,y+r*.35,r*.3);g.fillStyle=f||'#1d1512'}
   else if(a==='c'){f=w[0];g.fillStyle=f}
   else if(a==='v'){g.beginPath();w.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.fill()}
   else if(a==='r'){const[x,y,b,h]=w;g.beginPath();g.rect(x-b/2,y-h/2,b,h);g.fill()}
   else if(a==='p'){const[x,y,r]=w;kreis(g,x,y,r)}
   else if(a==='e'){const[x,y,r]=w;g.fillStyle='#fff6e4';kreis(g,x,y,r);g.fillStyle='#1d1512';kreis(g,x,y,r*.6);g.fillStyle='#fff';kreis(g,x-r*.18,y+r*.22,r*.18);g.fillStyle=f||'#1d1512'}
   else if(a==='n'){const[x,y,r]=w;g.beginPath();g.moveTo(x-r,y+r*.55);g.quadraticCurveTo(x,y+r*.95,x+r,y+r*.55);g.quadraticCurveTo(x+r*.7,y-r*.4,x,y-r*.8);g.quadraticCurveTo(x-r*.7,y-r*.4,x-r,y+r*.55);g.fill()}
   else{const[p,q,s]=w;const N=90;for(let i=0;i<=N;i++){const t=i/N,u=1-t;kreis(g,u*u*p[0]+2*u*t*q[0]+t*t*s[0],u*u*p[1]+2*u*t*q[1]+t*t*s[1],a==='s2'?.011:.0125*(1-.75*t))}}}
  tt.needsUpdate=true;tu.position.z=hoch*dz+.004}
 // Kamera: Mitte (x,y) des Tisches liegt im Bild bei (px,py) in CSS-Punkten, eine Einheit ist e Punkte lang; neig = Blickwinkel in Grad
 const A={x:0,y:0,px:0,py:0,e:100,neig:9};
 function groesse(w,h,q){W=w;H=h;R.setPixelRatio(q);R.setSize(w,h,false);cam.aspect=w/h;blick()}
 function blick(o){Object.assign(A,o||{});const d=H/A.e/2/Math.tan(cam.fov*Math.PI/360),a=A.neig*Math.PI/180;cam.position.set(A.x,A.y-d*Math.sin(a),d*Math.cos(a));cam.up.set(0,1,0);cam.lookAt(A.x,A.y,0);cam.near=Math.max(.2,d-6);cam.far=d+12;cam.setViewOffset(W,H,W/2-A.px,H/2-A.py,W,H);cam.updateProjectionMatrix();cam.updateMatrixWorld()}
 const v=new THREE.Vector3(),ra=new THREE.Raycaster(),v2=new THREE.Vector2(),eb=new THREE.Plane(new THREE.Vector3(0,0,1),0);
 const proj=(p,z=0)=>{v.set(p[0],p[1],z).project(cam);return[(v.x+1)/2*W,(1-v.y)/2*H]};
 const punkt=(x,y)=>{v2.set(x/W*2-1,1-y/H*2);ra.setFromCamera(v2,cam);ra.ray.intersectPlane(eb,v);return[v.x,v.y]};
 return{loecher,fluegel,neigung,ruhe,klapp,bieg,knicke,papier,tusche,groesse,blick,proj,punkt,modell,netz,boden,tu,tm,A,R,get dz(){return dz},malen(){R.render(sz,cam)},sz,cam}}
return{bauen,bild,M,TG,zufall}})();
