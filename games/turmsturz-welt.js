// Turmsturz: alles, was man sieht. Landschaft, Staub und Splitter kommen aus igel-welt.js, die Werkstoffe aus igel-modelle.js.
// Geschaut wird immer gerade von hinten über das Katapult nach −z, damit das Zielen stimmt.
(function(){
'use strict';
const T=THREE,PI=Math.PI,IW=IgelWelt,IM=IgelModelle,GM=GolfModelle,K=TurmsturzKern,{hex,BAU,EIS,Teile,splitter,wuerfel}=IM,{O,sst}=IW;
const V=(a,b,c)=>new T.Vector3(a,b,c),_m=new T.Matrix4(),_q=new T.Quaternion(),_q2=new T.Quaternion(),_p=V(0,0,0),_s=V(1,1,1),_v=V(0,0,0),NULL=new T.Matrix4().makeScale(0,0,0);
const mix=(a,b,t)=>a+(b-a)*t,GOLD=hex(0xffd04a),CREME=hex(0xfff3cf),STAUB=hex(0xe6d8bd),STEINST=hex(0xc9c5bd),RAUCH=hex(0x5d4a3c),GLUT=hex(0xffa23a),EISF=hex(0xd8f3ff),SCHNEE=hex(0xf4faff);
const KATZ=13.9; // Standort des Katapults

// ==================== Klötze ====================
// Faser läuft entlang der längsten Kante: gebaut wird liegend entlang x und dann gedreht
function klotz(m,w,h,d,a){const t=new Teile(),R=wuerfel(1+Math.round(w*97+h*13+d*31)),f=.988;
 if(a==='fass'){fassTeile(t,w/2,h);return t.fertig()}
 if(a==='dach'){const g=new T.ConeGeometry(w/Math.SQRT2,h,4,3).toNonIndexed();g.rotateY(PI/4);g.computeVertexNormals();t.add(g,7,{ohne:1,streu:0});
  for(let i=0;i<4;i++){const c=PI/4+i*PI/2,x=Math.cos(c)*w/Math.SQRT2,z=Math.sin(c)*w/Math.SQRT2,l=Math.hypot(w/Math.SQRT2,h),q=new T.CylinderGeometry(.045,.045,l,6);q.rotateZ(PI/2);const dir=V(x,-h,z).normalize(),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(1,0,0),dir),'YXZ');t.add(q,7,{x:x/2,z:z/2,rx:e.x,ry:e.y,rz:e.z,ohne:1,hell:.72,streu:0})}
  t.box(w*1.02,.09,w*1.02,7,{y:-h/2+.045,ohne:1,hell:.7,r:.3});t.add(new T.SphereGeometry(.12,12,8),8,{y:h/2,ohne:1});return t.fertig()}
 if(a==='fluegel'){for(const r of[0,1])t.box(w,.16,.1,0,{rz:r*PI/2,z:.02*r,r:.2,hell:.8});
  for(let i=0;i<4;i++){const c=i*PI/2,mm=new T.Matrix4().makeRotationZ(c);const s=new Teile();for(let k=0;k<6;k++)s.box(.5,.07,.05,0,{x:.75+k*.3,y:.22,rz:PI/2,ohne:1,hell:1.05});s.box(1.75,.07,.05,0,{x:1.5,y:.45,ohne:1});for(const q of s.l){q.applyMatrix4(mm);t.l.push(q)}}
  const n=new T.CylinderGeometry(.2,.2,.3,14);n.rotateX(PI/2);t.add(n,6,{ohne:1});return t.fertig()}
 if(m==='glas'){t.box(w*f,h*f,d*f,2,{r:.09,ohne:1});return t.fertig()}
 if(m==='stein'){const L=Math.max(w,h,d);if(L>2&&h<.5){const n=Math.max(2,Math.round(w/1.1)),b=w*f/n;t.box(w*.97,h*.9,d*.96,1,{hell:.5,r:.05,ohne:1});for(let i=0;i<n;i++)t.box(b*.975,h*f,d*f,1,{x:(i-(n-1)/2)*b,r:.12,ohne:1,hell:R.z(.92,1.12)});return t.fertig()}
  t.box(w*f,h*f,d*f,1,{r:.12,ohne:1,hell:1.05});return t.fertig()}
 // Holz
 const mn=Math.min(w,h,d),mx=Math.max(w,h,d);
 if(mx/mn<1.5&&mn>.7){const b=w*.16,D=.05;t.box(w*.93,h*.93,d*.93,0,{r:.04,hell:.74,ohne:1});
  for(let s=0;s<4;s++){const ry=s*PI/2,br=s%2?d:w,ti=(s%2?w:d)/2-.022,sx=Math.sin(ry),cz=Math.cos(ry);const leg=(l,x,y,rz,hl)=>t.box(l,b,D,0,{ry,rz,x:sx*ti+cz*x,z:cz*ti-sx*x,y,hell:hl,ohne:1});
   for(const q of[-1,1]){leg(br*f,0,q*(h*f-b)/2,0,1.12);leg(h*f-2*b,q*(br*f-b)/2,0,PI/2,1.05)}leg(Math.hypot(br-2*b,h-2*b)*.98,0,0,Math.atan2(h,br)*(s%2?1:-1),.95)}
  for(let i=0;i<4;i++)t.box(w*f,.05,d/4*.94,0,{y:h/2-.022,z:(i-1.5)*d/4,hell:1.08,ohne:1,r:.3});return t.fertig()}
 if(h===mn&&d>.8&&w>.8){const n=Math.max(2,Math.round(d/.55)),lx=w>=d;for(let i=0;i<n;i++){if(lx)t.box(w*f,h*(.95+.04*(i%2)),d/n*.955,0,{z:(i-(n-1)/2)*d/n,r:.12,hell:1+.08*(i%2)});else t.box(d*f,h*(.95+.04*(i%2)),w/n*.955,0,{ry:PI/2,x:(i-(n-1)/2)*w/n,r:.12,hell:1+.08*(i%2)})}return t.fertig()}
 if(h===mx)t.box(h*f,w*f,d*f,0,{rz:PI/2,r:.12});else if(d===mx)t.box(d*f,h*f,w*f,0,{ry:PI/2,r:.12});else t.box(w*f,h*f,d*f,0,{r:.12});return t.fertig()}
function fassTeile(t,r,h){const L=[];for(let i=0;i<=8;i++){const y=i/8-.5;L.push(new T.Vector2(r*(1-.2*4*y*y*.7),y*h))}const g=new T.LatheGeometry([new T.Vector2(0,-h/2),...L,new T.Vector2(0,h/2)],18);t.add(g,7,{ohne:1,streu:0});
 for(const y of[-.36,-.12,.12,.36]){const q=r*(1-.56*y*y*4*.25*4*.25)+.004,k=new T.CylinderGeometry(q,q,.07,18,1,true);t.add(k,6,{y:y*h,ohne:1})}
 for(let s=0;s<3;s++){const sh=new T.Shape();for(let i=0;i<16;i++){const w=i/16*PI*2,q=i%2?.1:.2;i?sh.lineTo(Math.cos(w)*q,Math.sin(w)*q):sh.moveTo(q,0)}const k=new T.ExtrudeGeometry(sh,{depth:.02,bevelEnabled:false}),w=s*PI*2/3;t.add(k,8,{ohne:1,ry:w,x:Math.sin(w)*r*.98,z:Math.cos(w)*r*.98})}
 t.stamm(.22,.025,4,{rz:1.2,y:h/2+.07,x:.03,ohne:1})}

// ==================== Geschosse ====================
const GG={};function kugelG(art){if(GG[art])return GG[art];const t=new Teile();if(art==='fass')fassTeile(t,1,2.1);else{const g=new T.IcosahedronGeometry(1,3),p=g.attributes.position;if(art!=='kugel')for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),k=.97+.05*Math.sin(a*3.1+1)*Math.cos(c*2.7+2)+.035*Math.sin(b*5+a*2);p.setXYZ(i,a*k,b*k,c*k)}g.computeVertexNormals();if(art==='kugel'){const n=g.attributes.normal;for(let i=0;i<p.count;i++)n.setXYZ(i,p.getX(i),p.getY(i),p.getZ(i))}t.add(g,art==='kugel'?6:1,{ohne:1,streu:0,hell:art==='kugel'?1.25:1.1});if(art==='kugel'){const b=new T.TorusGeometry(1,.07,8,28);b.rotateX(PI/2);t.add(b,6,{ohne:1,hell:2})}}return GG[art]=t.fertig()}
const kugelNetz=art=>{const m=new T.Mesh(kugelG(art),BAU);m.castShadow=true;return m};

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
 const b=new T.Mesh(t.fertig(),BAU);b.castShadow=b.receiveShadow=true;G.add(b);
 const A=new T.Group();A.position.y=DREH;const u=new Teile();u.box(ARM+.25,.2,.24,0,{rz:PI/2,y:ARM/2-.1,r:.2,hell:1.12});for(const y of[.55,1.2])for(const d of[-.05,.05])u.box(.08,.25,.29,4,{rz:PI/2,y:y+d,r:.4,ohne:1});
 // Löffel
 const l=[];for(let i=0;i<=7;i++){const w=i/7*1.45;l.push(new T.Vector2(Math.sin(w)*.5,-Math.cos(w)*.5))}for(let i=7;i>=0;i--){const w=i/7*1.45;l.push(new T.Vector2(Math.sin(w)*.42,-Math.cos(w)*.42+.02))}const c=new T.LatheGeometry(l,20);c.rotateX(-PI/2);u.add(c,0,{y:ARM+.32,z:-.34,ohne:1,hell:.92,mitte:1});const ri=new T.TorusGeometry(.48,.05,6,22);u.add(ri,6,{y:ARM+.32,z:-.4,ohne:1,hell:1.4});
 const a=new T.Mesh(u.fertig(),BAU);a.castShadow=true;A.add(a);G.add(A);G.arm=A;return G}

// ==================== Bühne ====================
class Welt extends IW.Welt{
 raumT(sc,x0,x1,saat){const R=this.neuerRaum(O[sc],x0,x1,saat,[]);
  // Der Boden bleibt nach vorn eben, dort steht das Katapult
  R.sz.traverse(m=>{const g=m.geometry;if(m.isMesh&&g&&g.attributes.tv&&!m.isInstancedMesh){const p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getZ(i)>-8)p.setY(i,0);g.computeVertexNormals()}});
  const c=R.so.shadow.camera;c.left=-9;c.right=9;c.bottom=-17;c.top=10;c.updateProjectionMatrix();return R}
 baue(L,sim){this.weg(this.spiel);const R=this.spiel=this.raumT(L.sc,-6,6,L.n%97),sz=R.sz;R.L=L;R.sim=sim;
  const gr=R.gruppen={};for(const u of sim.D){const k=[u.m,u.a,u.w.toFixed(2),u.h.toFixed(2),u.d.toFixed(2)].join(),g=gr[k]=gr[k]||{l:[],u};u.gi=g.l.length;g.l.push(u)}
  for(const k in gr){const g=gr[k],o=g.u,q=klotz(o.m,o.w,o.h,o.d,o.a);q.setAttribute('zu',new T.InstancedBufferAttribute(new Float32Array(g.l.length*2).map((_,j)=>j%2?(j*.37)%1:0),2));const n=g.netz=new T.InstancedMesh(q,o.m==='glas'?EIS:BAU,g.l.length);n.castShadow=n.receiveShadow=true;n.frustumCulled=false;if(o.m==='glas')n.renderOrder=2;sz.add(n);R.weg.push(q)}
  R.kat=katapult();R.kat.position.set(0,0,KATZ);sz.add(R.kat);R.kat.traverse(m=>m.geometry&&R.weg.push(m.geometry));R.arm=1.05;R.armV=0;R.kug=new Map();
  // Ziel: rotes Seil mit Wimpeln rund um den Turm
  this.seil(R,L);
  R.br={};for(const m of['holz','stein','eis']){const q=splitter[m](),n=110,i=new T.InstancedMesh(q,m==='eis'?EIS:BAU,n);q.setAttribute('zu',new T.InstancedBufferAttribute(new Float32Array(n*2).map((_,j)=>j%2?Math.random():0),2));i.castShadow=true;i.frustumCulled=false;i.count=0;sz.add(i);R.br[m]={i,l:[]};R.weg.push(q)}
  const kg=new T.SphereGeometry(1,24,16);R.knall=new T.Mesh(kg,new T.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));R.knall.visible=false;sz.add(R.knall);R.weg.push(kg,R.knall.material);
  R.nah=0;this.sofort=true;return R}
 seil(R,L){const G=R.seil=new T.Group(),h=L.linie,X=Math.max(1.9,L.bx+.55),Z1=L.bz+.5,Z0=Math.min(-1.2,L.bh-.5),t=new Teile();
  for(const x of[-X,X])for(const z of[Z0,Z1]){const p=new T.CylinderGeometry(.075,.095,h+.45,10);p.rotateZ(PI/2);t.add(p,0,{rz:PI/2,x,y:(h+.45)/2,z,mitte:1,hell:1.15});t.add(new T.SphereGeometry(.13,12,8),8,{x,y:h+.5,z,ohne:1})}
  const m=new T.Mesh(t.fertig(),BAU);m.castShadow=true;G.add(m);R.weg.push(m.geometry);
  const mt=R.seilM=new T.MeshLambertMaterial({color:0xe2281c,emissive:0xe2281c,emissiveIntensity:.35,side:T.DoubleSide});R.weg.push(mt);const E=[[-X,Z1,X,Z1],[X,Z1,X,Z0],[X,Z0,-X,Z0],[-X,Z0,-X,Z1]],P=[];
  for(const[a,b,c,d]of E){const l=Math.hypot(c-a,d-b),s=new T.CylinderGeometry(.05,.05,l,8);s.rotateZ(PI/2);const n=new T.Mesh(s,mt);n.position.set((a+c)/2,h,(b+d)/2);n.rotation.y=Math.abs(d-b)>.01?PI/2:0;n.castShadow=true;G.add(n);R.weg.push(s);
   const k=Math.max(2,Math.round(l/.62));for(let i=0;i<k;i++){const u=(i+.5)/k,x=mix(a,c,u),z=mix(b,d,u),dx=(c-a)/l*.2,dz=(d-b)/l*.2;P.push(x-dx,h,z-dz,x+dx,h,z+dz,x,h-.42,z)}}
  const w=new T.BufferGeometry();w.setAttribute('position',new T.Float32BufferAttribute(P,3));w.computeVertexNormals();const n=new T.Mesh(w,mt);G.add(n);R.weg.push(w);R.sz.add(G);R.wimpel=w;R.wimpel0=Float32Array.from(P)}
 // Splitter im Raum: u = zerstörter Klotz
 splittern(u,n,f){const R=this.spiel,B=R.br[u.m==='glas'?'eis':u.m==='stein'?'stein':'holz'],r=Math.random,l=u.b?_q.set(u.q[0],u.q[1],u.q[2],u.q[3]):_q.identity(),k=u.v||[0,0,0];for(let i=0;i<n;i++){if(B.l.length>=110)B.l.shift();_v.set((r()-.5)*(u.w||.4),(r()-.5)*(u.h||.4),(r()-.5)*(u.d||.4)).applyQuaternion(l);const a=r()*7,v=(1+r()*4)*f;B.l.push({x:u.x+_v.x,y:u.y+_v.y,z:u.z+_v.z,vx:Math.cos(a)*v+k[0]*.25,vy:1.5+r()*3.5*f,vz:Math.sin(a)*v+k[2]*.25,g:f>.8?.14+r()*.3:.05+r()*.1,ax:V(r()-.5,r()-.5,r()-.5).normalize(),w:r()*6,vw:(r()-.5)*18,t:0,l:1.4+r()*1})}}
 staub(x,y,z,r,o){o=o||{};const R=this.spiel;if(R.teile.length>250)return;const n=o.n||4;for(let i=0;i<n;i++){const a=Math.random()*7,v=(o.v||1)*(.5+Math.random());R.teile.push({k:0,x:x+Math.cos(a)*r*.5,y:Math.max(.15,y+(Math.random()-.5)*r*.5),z:z+Math.sin(a)*r*.5,vx:Math.cos(a)*v,vy:.3+Math.random()*.7+(o.vy||0),vz:Math.sin(a)*v,s:r*(.6+Math.random()*.6),f:o.f||(R.A.schnee?SCHNEE:STAUB),a:o.a||.55,w:Math.random()*6,t:0,l:(o.l||.8)+Math.random()*.7})}}
 bumm(x,y,z){const R=this.spiel;R.knall.position.set(x,y,z);R.kt=.0001;for(let i=0;i<34;i++){const a=Math.random()*7,b=Math.random()*3-1,v=4+Math.random()*9;R.teile.push({k:2,x,y,z,vx:Math.cos(a)*v,vy:b*v*.6+3,vz:Math.sin(a)*v,s:.42,f:GLUT,a:1,w:0,t:0,l:.4+Math.random()*.5,g:9})}this.staub(x,y,z,1.9,{n:12,v:3,f:RAUCH,a:.7,l:1});this.staub(x,y,z,1.3,{n:7,v:1.8,f:GLUT,a:.85})}
 sternregen(x,y,z,n){const R=this.spiel;for(let i=0;i<n;i++){const a=Math.random()*7,v=1.5+Math.random()*3.5;R.teile.push({k:1,x,y,z,vx:Math.cos(a)*v,vy:3+Math.random()*5,vz:Math.sin(a)*v,s:.26+Math.random()*.22,f:GOLD,a:1,w:Math.random()*6,vw:3,t:0,l:1.2+Math.random()*.7,g:8})}}

 // Kamera: Turm und Katapult passen immer ganz ins Bild. nah 0…1 rückt an den Turm heran
 blick(rand,dt,nah,tempo){const L=this.spiel.L,q=this.B/this.H,X=Math.max(1.9,L.bx+.55)+.2,h=Math.max(L.top,6.4)+.5;this.cam.fov=q<.6?46:q<1.2?31:29;const P=[];for(const x of[-X,X])for(const y of[0,h])P.push([x,y,L.bz+.3]);const a=this.lage(P.concat([[-1.15,.1,KATZ+1.6],[1.15,.1,KATZ+1.6]]),0,.2,rand,this.cam.fov);
  if(nah>0){const b=this.lage(P,0,.13,[rand[0]*.8,8,rand[2]*1.6,8],this.cam.fov);for(const k of['x','y','z','pit'])a[k]=mix(a[k],b[k],nah*.8)}this.kamera(a,dt,tempo||3.2)}

 // e: {al, art (im Löffel), zug 0…1, ziel [x,h]|null, tipp [x,h]|null, linieOk}
 zeige(e,dt){const R=this.spiel,al=e.al,sim=R.sim,le=(a,b)=>a+(b-a)*al;
  for(const k in R.gruppen){const g=R.gruppen[k];g.l.forEach((u,i)=>{if(u.tot){if(!u.fort){u.fort=1;g.netz.setMatrixAt(i,NULL)}return}const p=u.p;if(!p)g.netz.setMatrixAt(i,_m.compose(_p.set(u.x,u.y,u.z),_q.set(...u.q),_s.set(1,1,1)));else g.netz.setMatrixAt(i,_m.compose(_p.set(le(p[0],u.x),le(p[1],u.y),le(p[2],u.z)),_q.set(p[3],p[4],p[5],p[6]).slerp(_q2.set(...u.q),al),_s.set(1,1,1)))});g.netz.instanceMatrix.needsUpdate=true}
  for(const u of sim.K){let n=R.kug.get(u);if(u.tot){if(n){R.sz.remove(n);R.kug.delete(u)}continue}if(!n){n=kugelNetz(u.art);n.scale.setScalar(u.r);R.kug.set(u,n);R.sz.add(n)}const p=u.p||[u.x,u.y,u.z,...u.q];n.position.set(le(p[0],u.x),le(p[1],u.y),le(p[2],u.z));n.quaternion.set(p[3],p[4],p[5],p[6]).slerp(_q2.set(...u.q),al);
   if(!u.traf&&Math.random()<.8)R.teile.push({k:0,x:n.position.x,y:n.position.y,z:n.position.z+.2,vx:0,vy:.1,vz:0,s:u.r*.9,f:u.knall?RAUCH:CREME,a:.32,w:Math.random()*6,t:0,l:.45});if(u.knall)R.teile.push({k:2,x:n.position.x,y:n.position.y+u.r,z:n.position.z,vx:(Math.random()-.5)*2,vy:1+Math.random()*2,vz:Math.random()*3,s:.2,f:GLUT,a:1,w:0,t:0,l:.3,g:4})}
  // Katapult: dreht sich zum Ziel, der Arm folgt dem Zug und schnellt nach vorn
  const zi=e.ziel?-Math.atan2(e.ziel[0],KATZ):0;R.kat.rotation.y+=(zi-R.kat.rotation.y)*Math.min(1,dt*12);
  if(e.wurfT<.5){const t=e.wurfT;R.arm=t<.09?mix(R.arm0||1.4,-.02,(t/.09)**1.6):-.02+Math.exp(-(t-.09)*7)*Math.sin((t-.09)*38)*.22}else{const z=e.art?1.02+.42*(e.zug||0):.5;R.arm+=(z-R.arm)*Math.min(1,dt*(e.ziel?16:3.5));R.arm0=R.arm}
  R.kat.arm.rotation.x=R.arm;R.kat.position.z=KATZ+(e.wurfT<.35?Math.sin(e.wurfT/.35*PI)*.22:0);
  if(R.ladArt!==e.art){R.ladArt=e.art;if(R.lad)R.kat.arm.remove(R.lad);R.lad=null;if(e.art){const g=K.GESCHOSS[e.art],G=R.lad=new T.Group();for(let i=0;i<g.n;i++){const n=kugelNetz(e.art);n.scale.setScalar(Math.min(g.r,.46)*(g.n>1?.85:1));if(g.n>1)n.position.set((i-1)*.27,i===1?.22:-.1,0);G.add(n)}G.position.set(0,ARM+.32,-.5);G.plop=0;R.kat.arm.add(G)}}
  if(R.lad){R.lad.plop=Math.min(1,R.lad.plop+dt*4);const q=R.lad.plop;R.lad.scale.setScalar(q<1?1.15*Math.sin(q*PI*.62):1)}
  // Flugbahn: wandernde Lichter bis zum ersten Treffer
  const Z=R.ziel;Z.leer();const bahn=(x,h,f,gr)=>{const v=K.wurf(x,h),lauf=(R.t*1.4)%1;let i=0;for(let t=.06+lauf*.045;t<3;t+=.045,i++){const px=K.AB.x+v.x*t,py=K.AB.y+v.y*t-K.G*t*t/2,pz=K.AB.z+v.z*t;if(py<.1)break;const tr=e.trifft&&e.trifft(px,py,pz);Z.neu(px,py,pz,(tr?.5+.08*Math.sin(R.t*9):.27*gr),f,tr?1:.95,tr?1:3,tr?R.t:0);if(tr)break}};
  if(e.tipp)bahn(e.tipp[0],e.tipp[1],GOLD,1.15);if(e.ziel)bahn(e.ziel[0],e.ziel[1],CREME,1);Z.fertig();
  // Wimpel flattern, das Seil wird grün, sobald der Turm darunter liegt
  {const p=R.wimpel.attributes.position,a=R.wimpel0;for(let i=2;i<p.count;i+=3)p.setZ(i,a[i*3+2]+Math.sin(R.t*4+a[i*3]*2+a[i*3+2])*.07);p.needsUpdate=true;R.ok=R.ok||0;R.ok+=((e.linieOk?1:0)-R.ok)*Math.min(1,dt*8);R.seilM.color.setHex(0xe2281c).lerp(_gr,R.ok);R.seilM.emissive.copy(R.seilM.color)}
  this._bruch(R,dt);this._teile(R,dt);R.staub.fertig();R.glanz.fertig();this._male(R)}
}
const _gr=hex(0x35b83c);
window.TurmsturzWelt={Welt,klotz,katapult,kugelNetz,geht:IW.geht,KATZ};
})();
// ---------- Startbild: Der Name steht auf Kisten und Steinen, die in die Landschaft fallen ----------
Object.assign(TurmsturzWelt.Welt.prototype,{
 titelT(sc){const T=THREE,{hex,BAU}=IgelModelle,PI=Math.PI;this.weg(this.start);const R=this.start=this.raumT(sc,-6,6,sc+40),sz=R.sz;R.st=[];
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
