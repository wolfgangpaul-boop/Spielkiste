// Limoburg: die Stadt in 3D. Die Modelle stecken in art/limoburg/stadt.bin.gz (gebaut mit Blender, Schatten vorab gerechnet).
(()=>{
'use strict';
const T=THREE,C=LK,CV=document.getElementById('cv'),TAU=Math.PI*2,mix=(a,b,k)=>a+(b-a)*k,RD=(a,b)=>a+Math.random()*(b-a);
// Bauplätze: x nach rechts unten, y nach rechts oben
const ORT={hain:[0,-9],presse:[9,0],markt:[10.4,-9.05],glas:[-9,0],abfuell:[0,0],zucker:[9,-18],eis:[0,9],rathaus:[-11.6,11.6],werk:[-4.85,4.85],tor:[19.45,-19.45]};
const HOCH={hain:3.4,presse:5.2,abfuell:5.6,glas:5.2,zucker:6.6,eis:5,markt:3.4,rathaus:8,werk:6.4,tor:4.6};
const S=(r,u)=>[(r-u)/Math.SQRT2,(r+u)/Math.SQRT2];
const ren=new T.WebGLRenderer({canvas:CV,antialias:true,powerPreference:'high-performance'});ren.toneMapping=T.NeutralToneMapping;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;ren.shadowMap.autoUpdate=false;
const sz=new T.Scene();sz.background=new T.Color('#8cc84a');
sz.add(new T.HemisphereLight(0xe4f1ff,0xb7a56a,2.1));const so=new T.DirectionalLight(0xfff0cf,2.9);so.position.set(-6,60,46);so.castShadow=true;Object.assign(so.shadow.camera,{left:-46,right:46,top:46,bottom:-46,near:1,far:190});so.shadow.mapSize.set(2048,2048);so.shadow.bias=-.0006;so.shadow.normalBias=.06;so.shadow.radius=2;sz.add(so);
const cam3=new T.PerspectiveCamera(20,1,10,420),NE=48*Math.PI/180;
/* Werkstoff: Farbe, Glanz und weicher Schatten stehen in jeder Ecke */
const blitz={value:0};
function stoff(o={}){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0,side:T.DoubleSide,...o});m.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <color_fragment>','vec4 vc=vColor;diffuseColor.rgb*=vc.rgb*vc.rgb;').replace('#include <roughnessmap_fragment>','float roughnessFactor=vc.a;').replace('#include <opaque_fragment>','float ra=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),3.);outgoingLight+=diffuseColor.rgb*vec3(1.,.95,.8)*ra*.3;\n#include <opaque_fragment>')};return m}
const MAT=stoff(),HELL=stoff({emissive:0xfff2c0,emissiveIntensity:.35}),WEISS=new T.MeshBasicMaterial({color:0xffffff}),GRAU=stoff({color:0x8a8a94});
const GEO={},RAUCH={};
async function laden(){const u='../art/limoburg/stadt.bin.gz?v=9';let b;const a=await fetch(u);if(!a.ok)throw new Error('Stadt fehlt');
 if(window.DecompressionStream)b=await new Response(a.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();else{await new Promise((j,n)=>{const s=document.createElement('script');s.src='../lib/gunzip.js';s.onload=j;s.onerror=n;document.head.append(s)});b=gunzip(new Uint8Array(await a.arrayBuffer())).buffer}
 const n=new DataView(b).getUint32(0,true),K=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o=4+n;
 for(const k of K){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Int16Array(b,o+k.o[0],k.v*4),4));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(b,o+k.o[1],k.v*4),4,true));g.setAttribute('color',new T.BufferAttribute(new Uint8Array(b,o+k.o[2],k.v*4),4,true));g.setIndex(new T.BufferAttribute(k.v>65535?new Uint32Array(b,o+k.o[3],k.i):new Uint16Array(b,o+k.o[3],k.i),1));g.computeBoundingBox();g.computeBoundingSphere();GEO[k.n]=g;if(k.r)RAUCH[k.n]=k.r}
 aufbau()}
const netz=(n,wirft=true,m=MAT)=>{const o=new T.Mesh(GEO[n],m);o.scale.setScalar(1/512);o.castShadow=wirft;o.receiveShadow=true;return o};
const kasten=(n,x,y)=>{const g=GEO[n];if(!g.boundingBox)g.computeBoundingBox();const a=g.boundingBox.min,b=g.boundingBox.max;return{min:new T.Vector3(a.x/512+x,a.y/512,a.z/512-y),max:new T.Vector3(b.x/512+x,b.y/512,b.z/512-y)}};
const an=(o,x,y,z=0)=>(o.position.set(x,z,-y),o);
/* Wiese */
const gm=new T.MeshStandardMaterial({color:0x93c052,roughness:1});gm.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;');q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}').replace('#include <color_fragment>','#include <color_fragment>\nfloat w=nn(vW.xz*.2);diffuseColor.rgb*=mix(vec3(.95,.97,.95),vec3(1.10,1.08,.92),smoothstep(.35,.65,w));')};
const wiese=new T.Mesh(new T.PlaneGeometry(260,260).rotateX(-Math.PI/2),gm);wiese.receiveShadow=true;sz.add(wiese);
/* Runde Schatten unter allem, was sich bewegt */
const flk=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,4,32,32,31);g.addColorStop(0,'rgba(30,45,20,.55)');g.addColorStop(1,'rgba(30,45,20,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const fm=new T.MeshBasicMaterial({map:flk,transparent:true,depthWrite:false}),fg=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
const laeufer=(n,b,l)=>{const g=new T.Group(),m=netz(n,false),f=new T.Mesh(fg,fm);f.scale.set(l||b,1,b);f.position.set(0,.14,0);f.renderOrder=1;g.add(f,m);g.m=m;sz.add(g);return g};
/* Rauch */
const RG=new T.SphereGeometry(1,10,8),RM=new T.MeshStandardMaterial({color:0xffffff,roughness:1,emissive:0x9fb4d0,emissiveIntensity:.35}),RN=64,rau=new T.InstancedMesh(RG,RM,RN),RP=[];rau.frustumCulled=false;rau.count=0;sz.add(rau);const M4=new T.Matrix4();
const paff=(x,y,z,s=1,v=1)=>{if(RP.length<RN)RP.push({x,y,z,s,t:0,v,d:RD(-.2,.2)})};
/* ---------- Straßen ---------- */
const weg=p=>{const L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return{p,L,l:L[L.length-1]}};
const auf=(w,d,q=0)=>{d=Math.max(0,Math.min(w.l,d));let i=1;while(i<w.L.length-1&&w.L[i]<d)i++;const a=w.p[i-1],b=w.p[i],k=(d-w.L[i-1])/(w.L[i]-w.L[i-1]||1),h=Math.atan2(b[1]-a[1],b[0]-a[0]);return{x:mix(a[0],b[0],k)+Math.sin(h)*q,y:mix(a[1],b[1],k)-Math.cos(h)*q,h}};
const E=4.5,F=13.5;
const WEGE={'hain>hand':weg([[3,-9],[E,-9],[6.1,-8.6]]),'hain>presse':weg([[3,-9],[E,-9],[E,-E],[9,-E],[9,-3]]),'hain>markt':weg([[3,-9],[E,-9],[E,-E],[10,-E],[10,-5.5]]),'presse>markt':weg([[9,-3],[9,-E],[11,-E],[11,-5.5]]),'presse>abfuell':weg([[6,0],[3,0]]),'abfuell>markt':weg([[0,-3],[0,-E],[9.5,-E],[9.5,-5.5]]),'glas>abfuell':weg([[-6,0],[-3,0]]),'zucker>abfuell':weg([[9,-15],[9,-F],[E,-F],[E,-E],[1.2,-E],[1.2,-3]]),'eis>abfuell':weg([[0,6],[0,3]])};
const RUND=weg([[E,E],[E,-E],[-E,-E],[-E,1.4],[-1.4,E],[E,E]]);
/* ---------- Aufbau ---------- */
const haus={},fahr=[],leute=[];let fl=null,acker={},bereit=false;
const bild_=(k,s)=>k==='rathaus'?'rathaus'+s.land:k==='werk'?'werk':k+(s.b[k].s>=20?3:s.b[k].s>=8?2:1);
function aufbau(){for(const n of['strassen','natur'])sz.add(netz(n));for(let i=0;i<4;i++)leute.push({m:i*2,v:RD(1.6,2.1),d:RD(0,RUND.l),q:RD(.2,.6)*(i%2?-1:1),r:i%2?1:-1,p:RD(0,6),halt:0});
 for(let m=0;m<8;m++){VOLK[m]=[];for(let p=0;p<3;p++){const o=new T.InstancedMesh(GEO['b'+m+p],MAT,24);o.frustumCulled=false;o.receiveShadow=true;o.count=0;sz.add(o);VOLK[m].push(o)}}
 VS=new T.InstancedMesh(fg,fm,70);VS.renderOrder=1;VT=new T.InstancedMesh(GEO.flasche,MAT,50);VK=new T.InstancedMesh(GEO.flasche,DUNKEL,20);for(const o of[VS,VT,VK]){o.frustumCulled=false;o.count=0;sz.add(o)}
 krallS=netz('krallstand');an(krallS,...KP);krallS.visible=false;sz.add(krallS);krallM=netz('boss');krallM.scale.setScalar(.8/512);an(krallM,KP[0],KP[1]+1.15);krallM.rotation.y=-Math.PI/2;krallM.visible=false;sz.add(krallM);
 wimpel=netz('wimpel',false);an(wimpel,...ORT.markt);wimpel.visible=false;sz.add(wimpel);const q=S(-3.9,-23.4);kapelle=netz('kapelle');an(kapelle,q[0],q[1]);kapelle.visible=false;sz.add(kapelle);
 bereit=true}
/* ---------- Marktvolk: alle Leute zusammen brauchen nur wenige Zeichenbefehle ---------- */
const VOLK=[],STX=[10.1,12,8.2,13.9,6.3],STY=-6.75,KP=[18.35,-9.1],FRONT=-12.75;let VS,VT,VK,krallS,krallM,wimpel,kapelle;const DUNKEL=stoff({color:0x55505e});
const stD=[],kunde=new Map(),TOR=S(0,-34),PM=new T.Matrix4(),PQ=new T.Quaternion(),PE=new T.Euler(),PP=new T.Vector3(),PS=new T.Vector3();
let zahlV=[],nS=0,nT=0,nK=0;
function mensch(m,x,y,h,geht,ph,t,ware,gr=1.22){const s=geht?Math.sin(ph):0,p=geht?(s>.25?1:s<-.25?2:0):0,o=VOLK[m][p],i=zahlV[m*3+p]++;if(i>=24)return;const z=geht?Math.abs(Math.cos(ph))*.1:Math.abs(Math.sin(t*1.7+m))*.025;
 PE.set(geht?s*.05:0,h,0);PQ.setFromEuler(PE);PP.set(x,.1+z,-y);PS.setScalar(gr/512);PM.compose(PP,PQ,PS);o.setMatrixAt(i,PM);if(nS<70){PM.makeScale(1.25,1,1.25).setPosition(x,.15,-y);VS.setMatrixAt(nS++,PM)}
 if(ware){const c=Math.cos(h),d=Math.sin(h);PP.set(x+c*.5+d*.3,1.15+z,-(y+d*.5-c*.3));PS.setScalar((ware===1?warG:.62)/512);PM.compose(PP,PQ,PS);if(ware===1){if(nT<50)VT.setMatrixAt(nT++,PM)}else if(nK<20)VK.setMatrixAt(nK++,PM)}}
const WAREN={zitrone:['becher',.8],saft:['w_saft',.7],limo:['flasche',.66]};let warG=.6;
function marktvolk(s,dt,zeit){const wa=WAREN[C.verkauft(s)];if(VT.geometry!==GEO[wa[0]])VT.geometry=GEO[wa[0]];warG=wa[1];zahlV=new Array(24).fill(0);nS=nT=nK=0;const da=new Set(),reihe={};
 for(const q of s.kd||[]){da.add(q.id);let g=kunde.get(q.id);if(!g){g={x:TOR[0]+RD(-.7,.7),y:TOR[1]+RD(-.7,.7),h:3*Math.PI/4,w:[],alt:'',ph:RD(0,6)};if(q.ph==='wart'){g.x=STX[Math.max(0,q.st)];g.y=FRONT}kunde.set(q.id,g)}
  const art=q.ph+q.st;if(q.ph==='hin'||q.ph==='wart'){const i=q.st<0?0:(reihe[q.st]=(reihe[q.st]||0)+1)-1;const zx=q.st<0?KP[0]+((q.id%3)-1)*.9:STX[q.st],zy=q.st<0?KP[1]-1.7:STY-1.35-Math.min(i,5)*.98;
   if(g.alt!==art){if(q.ph==='hin'){const j=RD(-.6,.6);g.w=q.um?[[15.6,-12.6]]:[[F+j,-F-Math.abs(j)]];if(q.st>=0)g.w.push([STX[q.st]+.05,FRONT+.2*j]);else g.w.push([16.4,-12.6])}g.alt=art}g.z=[zx,zy]}
  else if(q.ph==='krall'){g.alt=art}else if(g.alt!==art){g.alt=art;const j=RD(-.7,.7);g.w=q.hat===2?[[16.4,-12.8]]:[[g.x+.9,g.y-.15],[g.x+.9,FRONT-.3]];g.w.push([F+.5+j,-F-.4+j]);g.z=[TOR[0]+j,TOR[1]+j]}
  // Tempo so, dass alle pünktlich ankommen
  let weit=0,ax=g.x,ay=g.y;for(const w of[...g.w,g.z||[g.x,g.y]]){weit+=Math.hypot(w[0]-ax,w[1]-ay);ax=w[0];ay=w[1]}
  const rest=q.ph==='hin'?Math.max(.4,(s.tag?C.HIN*.6:C.HIN)-q.t):q.ph==='weg'?Math.max(.4,C.HIN-q.t):0;let v=q.ph==='wart'?3.2:q.ph==='krall'?3:Math.min(7,weit/rest),d=v*dt;g.geht=weit>.06;
  while(d>0){const w=g.w[0]||g.z;if(!w)break;const dx=w[0]-g.x,dy=w[1]-g.y,l=Math.hypot(dx,dy);if(l>.04){const h=Math.atan2(dy,dx);let u=h-g.h;u=Math.atan2(Math.sin(u),Math.cos(u));g.h+=u*Math.min(1,dt*11)}if(l<=d){g.x=w[0];g.y=w[1];d-=l;if(g.w.length)g.w.shift();else break}else{g.x+=dx/l*d;g.y+=dy/l*d;d=0}}
  if(!g.geht&&q.ph!=='weg'){let u=Math.PI/2-g.h;u=Math.atan2(Math.sin(u),Math.cos(u));g.h+=u*Math.min(1,dt*9)}g.ph+=dt*(4+v*2.2);g.q=q;mensch(q.m,g.x,g.y,g.h,g.geht,g.ph,zeit,q.ph==='weg'?q.hat:0)}
 for(const k of kunde.keys())if(!da.has(k))kunde.delete(k);
 for(const l of leute){if(l.halt>0)l.halt-=dt;else{l.d+=l.r*l.v*dt;if(l.d<0)l.d+=RUND.l;if(l.d>RUND.l)l.d-=RUND.l;l.p+=dt*8;if(Math.random()<dt*.05)l.halt=RD(1,3)}const o=auf(RUND,l.d,l.q);mensch(l.m,o.x,o.y,o.h+(l.r<0?Math.PI:0),l.halt<=0,l.p,zeit,0)}
 for(let i=s.b.presse?0:1;i<stD.length;i++)mensch([3,1,4,6,2][i],STX[i],STY+.05,-Math.PI/2,false,0,zeit,0,1.15);
 for(let m=0;m<8;m++)for(let p=0;p<3;p++){const o=VOLK[m][p];o.count=Math.min(24,zahlV[m*3+p]);if(o.count)o.instanceMatrix.needsUpdate=true}VS.count=nS;VT.count=nT;VK.count=nK;for(const o of[VS,VT,VK])o.instanceMatrix.needsUpdate=true;
 if(krallM.visible)krallM.position.y=Math.abs(Math.sin(zeit*(s.tag?5:1.4)))*.06;const f=!!s.tag;if(wimpel.visible!==f){wimpel.visible=kapelle.visible=f;schatten()}if(f)kapelle.position.y=Math.abs(Math.sin(zeit*6))*.12}
// Vorderster Kunde je Stand und alle, die zu Krall wollen
const kundeOrt=(id,z=3)=>{const g=kunde.get(id);return g?schirm(g.x,g.y,z):null};
function kundeBei(px,py){let b=null;for(const[id,g]of kunde){if(!g.q||g.q.ph==='weg'||(g.q.ph==='hin'&&g.q.st>=0))continue;for(const z of[1,g.q.st<0||g.vorn?3.5:1.8]){const o=schirm(g.x,g.y,z),d=Math.hypot(o[0]-px,o[1]-py);if(d<34&&(!b||d<b.d))b={id,d}}}return b&&b.id}
/* ---------- Erfindungen: Modell, Platz und Bewegung ---------- */
const ERF={rad:{o:[13.75,-1.7],bau(g){g.add(netz('bock'));const r=netz('hrad'),h=netz('hamster');r.position.y=1.75;h.scale.setScalar(.92/512);h.position.y=.42;g.add(r,h);g.r=r;g.h=h},tun(g,dt){g.r.rotation.z-=dt*4.2;g.h.position.y=.42+Math.abs(Math.sin(zeit*13))*.12;g.h.rotation.z=Math.sin(zeit*13)*.1}},
 kanone:{o:[2.5,-13.55],h:1.12,bau(g){g.add(netz('kanone'));g.n=1},tun(g,dt){g.n-=dt;const k=Math.max(0,g.n-1.35)/.35;g.children[0].position.x=-k*.5;if(g.n<=0){g.n=1.7;const o=ERF.kanone.o;for(let i=0;i<4;i++)paff(o[0]+.6+RD(-.2,.2),2.5,-o[1]-1.1,.45,1.5);const z=netz('zitrone');z.scale.setScalar(.5/512);sz.add(z);FLUG.push({g:z,a:[o[0]+.5,o[1]+1.1,2.3],b:[8.2,-.4],h:8,t:0,T:1.25})}}},
 orgel:{o:S(5.4,-22.6),bau(g){g.add(netz('orgel'))},tun(g,dt){const q=Math.sin(zeit*5.5);g.scale.set(1+q*.02,1-q*.03,1+q*.02);if(Math.random()<dt*5)paff(ERF.orgel.o[0]+RD(-1.2,1.2),3.4,-ERF.orgel.o[1],RD(.15,.3),1.4)}},
 geist:{o:S(-9.4,.2),h:.785,bau(g){g.add(netz('geistfl'));g.f=netz('geist');g.add(g.f)},tun(g){g.f.position.set(Math.sin(zeit*1.1)*.18,1.75+Math.sin(zeit*2)*.22,0);g.f.rotation.z=Math.sin(zeit*1.4)*.07}},
 krake:{o:S(9.6,0),h:.785,bau(g){g.add(netz('krakeb'));g.f=netz('krakek');g.add(g.f);g.a=[];for(let i=0;i<8;i++){const a=netz('krakea',i%2>0);a.position.set(Math.cos(i*Math.PI/4+.39)*.75,1.5,Math.sin(i*Math.PI/4+.39)*.75);a.rotation.order='YXZ';a.rotation.y=-(i*Math.PI/4+.39);g.add(a);g.a.push(a)}},tun(g){g.f.position.y=Math.sin(zeit*2.2)*.12;g.f.rotation.z=Math.sin(zeit*1.3)*.06;g.a.forEach((a,i)=>{a.rotation.z=.12+Math.sin(zeit*4+i*2.4)*.26})}},
 zeppelin:{o:S(0,-6),frei:1,bau(g){g.f=netz('zeppelin');g.p=netz('propell',false);g.p.position.set(-3.1,3,0);g.p.scale.setScalar(.9/512);g.add(g.f,g.p);g.t=0},tun(g,dt){g.p.rotation.x+=dt*14;g.t+=dt*.075;const a=g.t,r=10*Math.cos(a),u=1+11*Math.sin(a),o=S(r,u),w=S(-10*Math.sin(a),11*Math.cos(a));g.position.set(o[0],8.5+Math.sin(zeit*.9)*.35,-o[1]);g.rotation.y=Math.atan2(w[1],w[0])}},
 yeti:{o:S(10.5,10),h:.785,bau(g){g.f=netz('yeti');g.add(g.f)},tun(g,dt){const q=Math.abs(Math.sin(zeit*2.6));g.f.position.y=q*.18;g.f.rotation.z=Math.sin(zeit*2.6)*.07;if(Math.random()<dt*2)paff(ERF.yeti.o[0]+RD(-1,1),RD(.3,1),-ERF.yeti.o[1]+RD(0,1.4),RD(.12,.22),.8)}},
 wolke:{o:S(-9.7,-14.9),h:.785,bau(g){g.add(netz('melker'));g.f=netz('wolke');g.add(g.f);g.n=0},tun(g,dt){const q=Math.sin(zeit*3);g.f.position.set(Math.sin(zeit*.7)*.25,4+Math.sin(zeit*1.5)*.18,0);g.f.scale.set((1+q*.03)/512,(1-q*.045)/512,(1+q*.03)/512);g.n-=dt;if(g.n<0){g.n=.55;const f=ERF.wolke.o;paff(f[0],1.1,-f[1],.2,.6)}}},
 robo:{o:S(-2.6,-16.6),frei:1,bau(g){g.f=netz('robo');g.add(g.f)},tun(g){const v=Math.cos(zeit*.5),o=S(-2.6+Math.sin(zeit*.5)*2.2,-16.6+Math.sin(zeit)*.7);g.position.set(o[0],.1,-o[1]);g.rotation.y=.785+v*.7;g.f.rotation.z=-v*.09+Math.sin(zeit*7)*.015}},
 vulkan:{o:S(-10.2,14.4),h:.785,bau(g){g.add(netz('vulkan'));g.n=1},tun(g,dt){g.n-=dt;if(g.n<1)g.scale.set(1+Math.sin(zeit*40)*.012,1,1+Math.cos(zeit*37)*.012);if(g.n<=0){g.n=4.2;g.scale.setScalar(1);const o=ERF.vulkan.o;for(let i=0;i<5;i++)paff(o[0]+RD(-.7,.7),4,-o[1]+RD(-.7,.7),RD(.35,.6),1.6);for(let i=0;i<5;i++){const z=netz('zitrone',false),a=RD(0,6.28);z.scale.setScalar(.42/512);sz.add(z);FLUG.push({g:z,a:[o[0],o[1],3.8],b:[o[0]+Math.cos(a)*4,o[1]+Math.sin(a)*4],h:RD(3.5,6),t:-i*.07,T:1.2})}}}},
 fluester:{o:S(-10.3,-9.9),h:.95,bau(g){g.f=netz('fluester');g.add(g.f)},tun(g){g.f.rotation.y=Math.sin(zeit*.8)*.25;g.f.rotation.z=-.05-Math.max(0,Math.sin(zeit*1.6))*.1}},
 laser:{o:S(10,15.6),bau(g){g.add(netz('laser'));g.k=new T.Group();g.k.position.y=4.25;g.k.add(netz('laserk'));g.add(g.k);const m=new T.MeshBasicMaterial({color:0x9dffff,transparent:true,opacity:.75,depthWrite:false});g.s=new T.Mesh(new T.CylinderGeometry(.16,.16,1,8).rotateZ(Math.PI/2).translate(.5,0,0),m);g.s.position.x=2;g.k.add(g.s);const o=ERF.laser.o,d=[10.5-o[0],-6.6-o[1]];g.k.rotation.order='YXZ';g.k.rotation.y=Math.atan2(d[1],d[0]);g.l=Math.hypot(d[0],d[1],2)-2.4;g.k.rotation.z=-Math.asin(1.6/g.l);g.n=0},tun(g,dt){g.n=(g.n+dt)%5;const an=g.n>3.9,q=g.n>3.1&&!an?1:0;g.k.children[0].position.x=an?-.18:q?Math.sin(zeit*60)*.03:0;g.s.visible=an;if(an){g.s.scale.set(g.l,1+Math.sin(zeit*50)*.35,1+Math.sin(zeit*50)*.35);if(Math.random()<dt*16)paff(10.5+RD(-1,1),2.2,6.6+RD(-.6,.6),RD(.15,.35),1.8)}}}};
const erf={},FLUG=[];
function erfAbgleich(s,still){for(const k in ERF){if(!C.hatE(s,k)||erf[k])continue;const E_=ERF[k],g=new T.Group();E_.bau(g);an(g,E_.o[0],E_.o[1],.08);if(E_.frei)E_.tun(g,0);if(E_.h)g.rotation.y=E_.h;sz.add(g);erf[k]=g;if(!still)for(let i=0;i<14;i++)paff(E_.o[0]+RD(-1.6,1.6),RD(.2,2),-E_.o[1]+RD(-1.6,1.6),RD(.4,.8),1.3);schatten()}}
let zustand='';
function abgleich(s,still){if(!bereit)return;for(const k in ORT){const[x,y]=ORT[k],gibt=k==='rathaus'?s.land>1:k==='werk'?s.sieg>0||s.stadt>1:s.b[k];if(!gibt){const soll=k==='rathaus'?s.reif:k!=='werk'&&C.frei(s,k);if(!acker[k]&&soll){acker[k]=an(netz('acker'),x,y);sz.add(acker[k]);schatten()}continue}
  if(acker[k]){sz.remove(acker[k]);acker[k]=null}const n=bild_(k,s),h=haus[k];if(h&&h.n===n)continue;if(h)sz.remove(h.g);const g=netz(n);an(g,x,y);let box=kasten(n,x,y);if(k==='tor'){g.rotation.y=Math.PI/4;box={min:new T.Vector3(x-3.6,0,-y-3.6),max:new T.Vector3(x+3.6,5.5,-y+3.6)}}sz.add(g);haus[k]={g,n,x,y,z:still?0:1,box};if(!still){for(let i=0;i<9;i++)paff(x+RD(-3,3),RD(.2,.8),-y+RD(-3,3),RD(.3,.55),1.2)}
  if(k==='zucker'){if(!fl){fl=netz('fluegel',false);sz.add(fl)}const st=+n.slice(-1),q={1:.85,2:1,3:1.12}[st],hh={1:3.6,2:4.6,3:5.8}[st];fl.scale.setScalar((.8+.15*st)/512);an(fl,x,y+.9-1.95*q-.1,hh*.86)}}
 for(let i=stD.length;i<C.staende(s);i++){const g=netz('stand'+[1,2,3,2,3][i]);an(g,STX[i],STY);sz.add(g);stD.push(g);if(!still){for(let j=0;j<8;j++)paff(STX[i]+RD(-1,1),RD(.2,1),-STY+RD(-1,1),.5,1.3);g.neu=1}}
 krallS.visible=krallM.visible=!!s.b.abfuell||s.stadt>1;erfAbgleich(s,still);
 // Karren: ein bis drei je Strecke
 const soll={};for(const k in s.b){const z=C.ziel(s,k);if(z)soll[k+'>'+z]=Math.min(3,s.w[k]||1)+(s.b[k].s>=20?1:0)}
 for(let i=fahr.length;i--;){const f=fahr[i];if(!soll[f.w]||f.i>=soll[f.w]){sz.remove(f.voll,f.leer);fahr.splice(i,1)}}
 for(const w in soll)for(let i=0;i<soll[w];i++)if(!fahr.some(f=>f.w===w&&f.i===i)){const[a]=w.split('>'),art={hain:'z',presse:'saft',glas:'glasl',abfuell:'f',zucker:'zucker',eis:'eis'}[a],W=WEGE[w];const voll=laeufer('k_'+art,1.9,3.4),leer=laeufer('k_leer',1.9,3.4);for(const g of[voll,leer]){const m=netz('m_blau',false);m.position.x=2.2;g.add(m);g.mann=m}fahr.push({w,k:a,z:w.split('>')[1],i,n:soll[w],W,t:(i/soll[w])*2,voll,leer})}
 for(const f of fahr)f.n=soll[f.w];schatten()}
let sw=2;const schatten=()=>{sw=Math.max(sw,2)};
/* ---------- Kamera ---------- */
const MI=S(0,-1.2);
const cam={x:MI[0],z:-MI[1],zx:MI[0],zz:-MI[1],d:150,zd:130,vx:0,vz:0,ruck:0};let W=1,H=1;
const TG20=Math.tan(10*Math.PI/180);
const passt=()=>{const h=Math.max(300,H-(W<900?210:120)),b=W/H;return Math.max(24.5/(2*TG20*b),43/(2*TG20)*H/h)};
// Am Anfang nah am Marktstand, mit jedem neuen Betrieb etwas weiter
// Solange von Hand gearbeitet wird, ist nur zu sehen, was man anfasst: Bäumchen, Presse, Stand
const eng=(b,h)=>Math.max(b/(2*TG20*W/H),h/(2*TG20));
const blick=s=>{if(C.vonHand(s))return s.b.hain?{o:S(-2.6,-11.6),d:eng(15.5,19)}:s.hd.karl?{o:S(-1.5,-12.2),d:eng(12.2,16)}:{o:S(-.75,-12.3),d:eng(9.7,13.5)};const n=Object.keys(s.b).length-3,f=[.64,.68,.76,.82,.86,.9][Math.min(5,Math.max(0,n))],u=[-13,-12.5,-10,-9,-8,-6][Math.min(5,Math.max(0,n))];return{o:S(n<1?.5:n<2?.8:0,u),d:Math.max(W>H?passt()*.62:0,passt()*f)}};
function masse(){W=innerWidth;H=innerHeight;const p=Math.min(window.Perf&&Perf.dpr?Perf.dpr(2):Math.min(devicePixelRatio||1,2),2);ren.setPixelRatio(p);ren.setSize(W,H,false);cam3.aspect=W/H;cam3.updateProjectionMatrix();grenze()}
function grenze(){cam.zd=Math.max(32,Math.min(passt()*1.15,cam.zd));let r=(cam.zx-cam.zz)/Math.SQRT2,u=(-cam.zz-cam.zx)/Math.SQRT2;r=(cam.zx+-cam.zz)/Math.SQRT2;u=(-cam.zz-cam.zx)/Math.SQRT2;const f=Math.max(0,1-cam.zd/passt()*.9);r=Math.max(-3-18*f,Math.min(3+18*f,r));u=Math.max(-9-24*f,Math.min(3+22*f,u));const q=S(r,u);cam.zx=q[0];cam.zz=-q[1]}
const zu=(x,y,d)=>{cam.zx=x;cam.zz=-y;if(d)cam.zd=d;cam.vx=cam.vz=0;grenze()};
function kamera(dt){const k=1-Math.exp(-dt*(cam.fest?30:7));cam.x+=(cam.zx-cam.x)*k;cam.z+=(cam.zz-cam.z)*k;cam.d+=(cam.zd-cam.d)*k;cam.ruck=Math.max(0,cam.ruck-dt*3);const w=cam.ruck*cam.ruck*.5,o=Math.sin(performance.now()*.06)*w,c=Math.cos(NE)*cam.d*Math.SQRT1_2;cam3.position.set(cam.x+c+o,1+Math.sin(NE)*cam.d,cam.z+c-o);cam3.lookAt(cam.x+o,1,cam.z-o);cam3.updateMatrixWorld()}
const V=new T.Vector3(),RC=new T.Raycaster(),EB=new T.Plane(new T.Vector3(0,1,0),0);
const schirm=(x,y,z=0)=>{V.set(x,z,-y).project(cam3);return[(V.x+1)/2*W,(1-V.y)/2*H]};
const strahl=(px,py)=>RC.setFromCamera({x:px/W*2-1,y:1-py/H*2},cam3);
// Bildpunkte je Meter auf dem Markt, und der Punkt unter dem Finger in einer bestimmten Höhe
const masstab=()=>H/(2*TG20*cam.d),EH=new T.Plane(new T.Vector3(0,1,0),0),ebene=(px,py,h)=>{strahl(px,py);EH.constant=-h;const p=RC.ray.intersectPlane(EH,V);return p?[p.x,-p.z]:null};
const boden=(px,py)=>{strahl(px,py);const p=RC.ray.intersectPlane(EB,V);return p?[p.x,-p.z]:null};
function treffer(px,py){strahl(px,py);let b=null;const kd=kundeBei(px,py);if(kd)return'kunde:'+kd;if(regenBei(px,py))return'regen';if(dieb){const q=schirm(dieb.x,dieb.y,1);if(Math.hypot(q[0]-px,q[1]-py)<46)return'dieb'}if(truhe&&truhe.g.visible){const q=schirm(truhe.x,truhe.y,.6);if(Math.hypot(q[0]-px,q[1]-py)<40)return'truhe'}if(kut){const q=schirm(kut.x,kut.y,1.4);if(Math.hypot(q[0]-px,q[1]-py)<52)return'kutsche'}
 for(const k in haus){const p=RC.ray.intersectBox(haus[k].box,V);if(p){const d=p.distanceTo(RC.ray.origin);if(!b||d<b.d)b={k,d}}}if(b)return b.k;const p=boden(px,py);if(p)for(const k in acker)if(acker[k]&&Math.abs(p[0]-ORT[k][0])<3.8&&Math.abs(p[1]-ORT[k][1])<3.8)return k;return null}
/* ---------- Überraschungen ---------- */
let truhe=null,kut=null;
function truheHin(){const O=[[E,-9],[E,-F],[F,-F],[E,-E],[8,-F]],p=O[Math.random()*O.length|0];if(!truhe){truhe={g:laeufer('truhe',1.6,2.2)};truhe.g.rotation.y=Math.PI/4;truhe.g.scale.setScalar(1.25)}truhe.x=p[0];truhe.y=p[1];truhe.t=0;truhe.g.visible=true;return p}
function truheWeg(){if(!truhe)return;truhe.g.visible=false;for(let i=0;i<7;i++)paff(truhe.x+RD(-.6,.6),RD(.3,1),-truhe.y+RD(-.6,.6),.5,1.2)}
const KW=weg([S(0,-44),[F,-F],[E,-F],[E,-8.6]]);
function kutscheAn(){if(kut)return;const g=laeufer('kutsche',2.4,4),e=laeufer('esel',1.4,2.6);kut={g,e,d:0,ph:0,x:0,y:0,t:0}}
const kutscheFort=()=>{if(kut)kut.ph=2};
/* Ein Dieb schleicht durch die Stadt und verschwindet wieder durchs Tor */
const DW=weg([S(0,-42),[F,-F],[E,-F],[E,-E],[-E,-E],[-E,2.2],[-2.2,E],[E,E],[E,-E],[E,-F],[F,-F],S(0,-42)]);let dieb=null;
function diebAn(){if(dieb)return;const g=laeufer('b30',1.3),k=netz('w_zucker',false);k.scale.setScalar(.95/512);k.position.set(-.45,.8,0);g.m.scale.setScalar(1.3/512);g.add(k);g.k=k;dieb={g,d:12,x:0,y:0}}
function diebWeg(){if(!dieb)return;for(let i=0;i<8;i++)paff(dieb.x+RD(-.6,.6),RD(.3,1.4),-dieb.y+RD(-.6,.6),.5,1.3);sz.remove(dieb.g);dieb=null}
/* Zitronenregen */
let regen=[];
function regenAn(n){const B=[[-3,3],[12,-1],[12,-14],[1.5,-13]];for(let i=0;i<n;i++){const r=RD(-9,9),u=RD(-24,8),p=S(r,u),g=laeufer('zitrone',1.8);g.m.scale.setScalar(.8/512);g.visible=false;regen.push({g,x:p[0],y:p[1],t:-i*.45-RD(0,.3),z:0})}}
const regenAus=()=>{for(const q of regen)sz.remove(q.g);regen=[]};
const regenOrt=q=>schirm(q.x,q.y,q.z+1.2);
const regenBei=(x,y)=>{let b=null;for(const q of regen){if(q.t<0)continue;const o=regenOrt(q),d=Math.hypot(o[0]-x,o[1]-y);if(d<42&&(!b||d<b.d))b={q,d,o}}return b};
function regenNimm(x,y){const b=regenBei(x,y);if(!b)return null;sz.remove(b.q.g);regen.splice(regen.indexOf(b.q),1);for(let i=0;i<4;i++)paff(b.q.x+RD(-.5,.5),b.q.z+1,-b.q.y+RD(-.5,.5),.35,2);return b.o}
/* Der eigene Wagen zieht auf Reisen */
let wag=null;const RW=weg([[0,-3],[0,-E],[E,-E],[E,-F],[F,-F],S(0,-46)]);
function wagen(r){if(wag)sz.remove(wag.g);const g=laeufer('k_f',1.9,3.4),m=netz('m_gruen',false);m.position.x=2.2;g.add(m);g.mann=m;wag={g,r,d:r>0?0:RW.l}}
const wagenFort=()=>wagen(1),wagenHeim=()=>wagen(-1);
/* ---------- Bewegung ---------- */
const stelle=(g,o,z=0)=>{g.position.set(o.x,z,-o.y);g.rotation.y=o.h};
let zeit=0,rz=0;
function bewegen(s,dt,still){zeit+=dt;
 for(const f of fahr){const st=s.st&&s.st[f.k],zst=s.st&&s.st[f.z];const lauf=st&&st!=='kaputt'&&!(zst==='kaputt');const v=lauf?(st==='laeuft'?3.6:st==='voll'?2.2:1.9):0;f.t+=dt*v/f.W.l;if(f.t>=2){f.t-=2}
  // Karren einer Strecke halten Abstand
  const hin=f.t<1,d=(hin?f.t:2-f.t)*f.W.l,o=auf(f.W,d,hin?.5:-.5),g=hin?f.voll:f.leer;if(!hin)o.h+=Math.PI;f.voll.visible=hin;f.leer.visible=!hin;const rand=Math.min(1,Math.min(d,f.W.l-d)/1.1+.02);g.scale.setScalar(.92*rand);stelle(g,o);const b=v?Math.abs(Math.sin(zeit*7+f.i*2)):0;g.m.position.y=b*.05;g.mann.position.y=b*.14;g.mann.rotation.x=v?Math.sin(zeit*7+f.i*2)*.07:0}
 if(!still)marktvolk(s,dt,zeit);for(const k in erf)ERF[k].tun(erf[k],dt);
 for(let i=FLUG.length;i--;){const p=FLUG[i];p.t+=dt/p.T;p.g.visible=p.t>0;if(p.t<0)continue;if(p.t>=1){sz.remove(p.g);FLUG.splice(i,1);for(let j=0;j<3;j++)paff(p.b[0]+RD(-.4,.4),1.6,-p.b[1]+RD(-.4,.4),.35,1.6);continue}const q=p.t;p.g.position.set(mix(p.a[0],p.b[0],q),mix(p.a[2],1.4,q)+Math.sin(q*Math.PI)*p.h,-mix(p.a[1],p.b[1],q));p.g.rotation.x+=dt*8}
 if(s.bau&&haus.werk&&Math.random()<dt*7)paff(haus.werk.x+RD(-1.4,1.4),RD(1,5),-haus.werk.y+RD(-1.4,1.4),RD(.25,.6),1.4);
 for(const g of stD)if(g.neu){g.neu=Math.max(0,g.neu-dt*2.2);const q=1+Math.sin((1-g.neu)*Math.PI*3)*.16*g.neu;g.scale.set((2-q)/512,q/512,(2-q)/512);if(!g.neu)schatten()}
 if(fl)fl.rotation.z-=dt*(s.st&&s.st.zucker==='laeuft'?1.1:.25);
 rz-=dt;if(rz<0){rz=.42;for(const k in haus){const r=RAUCH[haus[k].n];if(r&&(!s.st||s.st[k]!=='kaputt')&&(!s.st||s.st[k]==='laeuft'||Math.random()<.3))for(const q of r)paff(haus[k].x+q[0],q[1]+.3,-haus[k].y+q[2],.42)}for(const n of['orgel','laser']){const o=erf[n]&&RAUCH[n];if(o)for(const q of o)paff(ERF[n].o[0]+q[0],q[1],-ERF[n].o[1]+q[2],.3)}for(const k in haus)if(s.kaputt===k)paff(haus[k].x+RD(-1.5,1.5),2.5,-haus[k].y+RD(-1.5,1.5),.7,1)}
 if(truhe&&truhe.g.visible){truhe.t+=dt;const h=Math.max(0,1-truhe.t*2.2);truhe.g.position.set(truhe.x,h*7+Math.abs(Math.sin(truhe.t*3))*.25*(truhe.t>.6?1:0),-truhe.y)}
 if(dieb){dieb.d+=dt*3.4;if(dieb.d>=DW.l){sz.remove(dieb.g);dieb=null}else{const o=auf(DW,dieb.d,.2);stelle(dieb.g,o);dieb.x=o.x;dieb.y=o.y;const h=Math.abs(Math.sin(zeit*9));dieb.g.m.position.y=h*.22;dieb.g.k.position.y=.8+h*.22;dieb.g.m.rotation.z=Math.sin(zeit*9)*.08}}
 for(let i=regen.length;i--;){const q=regen[i];q.t+=dt;if(q.t<0)continue;const g=q.g;g.visible=true;const f=q.t;q.z=f<.8?26*(1-f*f/.64):f<1.4?Math.abs(Math.sin((f-.8)/.6*Math.PI))*2.2:.0;g.position.set(q.x,0,-q.y);g.m.position.y=q.z+.8;g.m.rotation.x=f*(f<1.4?6:0);if(f>6.5){sz.remove(g);regen.splice(i,1)}else if(f>5.5)g.visible=Math.sin(f*22)>0}
 if(wag){wag.d+=wag.r*dt*5;if(wag.d<0||wag.d>RW.l){sz.remove(wag.g);wag=null}else{const o=auf(RW,wag.d,wag.r*.45);if(wag.r<0)o.h+=Math.PI;stelle(wag.g,o);const b=Math.abs(Math.sin(zeit*7));wag.g.m.position.y=b*.05;wag.g.mann.position.y=b*.14}}
 if(kut){if(kut.ph===0){kut.d+=dt*5;if(kut.d>=KW.l-.2){kut.ph=1;kut.t=0}}else if(kut.ph===1){kut.t+=dt;if(kut.t>45)kut.ph=2}else kut.d-=dt*6;const o=auf(KW,kut.d,.4),e=auf(KW,Math.min(KW.l,kut.d+3),.4);if(kut.d<KW.l-3.1||kut.ph===2)stelle(kut.e,e);else stelle(kut.e,{...o,x:o.x+Math.cos(o.h)*3,y:o.y+Math.sin(o.h)*3});if(kut.ph===2){o.h+=0}stelle(kut.g,o);kut.x=o.x;kut.y=o.y;kut.g.m.position.y=kut.ph===1?0:Math.abs(Math.sin(zeit*6))*.08;kut.e.m.position.y=kut.ph===1?0:Math.abs(Math.sin(zeit*9))*.12;if(kut.ph===2&&kut.d<=0){sz.remove(kut.g,kut.e);kut=null}}
 for(const k in haus){const h=haus[k];if(h.z>0){h.z=Math.max(0,h.z-dt*2.4);const q=1+Math.sin((1-h.z)*Math.PI*3)*.13*h.z;h.g.scale.set((2-q)/512,q/512,(2-q)/512);if(!h.z){h.g.scale.setScalar(1/512);schatten()}}h.g.material=s.kaputt===k?GRAU:hell===k&&Math.sin(zeit*7)>0?HELL:MAT}
 let n=0;for(let i=RP.length;i--;){const p=RP[i];p.t+=dt/2.6*p.v;if(p.t>=1){RP.splice(i,1);continue}const q=p.s*(.5+p.t*1.6)*(p.t>.6?1-(p.t-.6)/.4:1);p.y+=dt*1.5*p.v;p.x+=dt*(.5+p.d)*p.v;M4.makeScale(q,q,q).setPosition(p.x,p.y,p.z);rau.setMatrixAt(n++,M4)}rau.count=n;rau.instanceMatrix.needsUpdate=true}
let hell=null;const leuchte=k=>{hell=k};
function bild(s,dt,opt={}){if(!bereit)return;bewegen(s,dt,opt.still);kamera(dt);if(sw>0){ren.shadowMap.needsUpdate=true;sw--}ren.render(sz,cam3)}
/* Einzelbild eines Modells für die Vorschaubilder (nur beim Bauen gebraucht) */
function portraet(n,g=256,vorn=false,z=1.12,rot=0){const r=ren,s2=new T.Scene();s2.add(new T.HemisphereLight(0xe4f1ff,0xb7a56a,2.3));const l=new T.DirectionalLight(0xfff0cf,2.7);l.position.set(-6,60,46);s2.add(l);const m=netz(n);m.rotation.y=rot;s2.add(m);const b=kasten(n,0,0),c=b.min.clone().add(b.max).multiplyScalar(.5),k=new T.PerspectiveCamera(12,1,1,900);const w=vorn?new T.Vector3(.12,.10,1):new T.Vector3(Math.cos(NE)*.707,Math.sin(NE)*.86,Math.cos(NE)*.707);w.normalize();k.position.copy(c).addScaledVector(w,300);k.lookAt(c);k.updateMatrixWorld();k.updateProjectionMatrix();const P=GEO[n].attributes.position,p=new T.Vector3();let x0=9,x1=-9,y0=9,y1=-9;for(let i=0;i<P.count;i++){p.set(P.getX(i),P.getY(i),P.getZ(i)).multiplyScalar(1/512).applyAxisAngle(new T.Vector3(0,1,0),rot).project(k);x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y)}const h=Math.max(x1-x0,y1-y0)/2*z;k.setViewOffset(1000,1000,((x0+x1)/2-h+1)*500,(1-(y0+y1)/2-h)*500,h*1000,h*1000);r.setPixelRatio(1);r.setSize(g,g,false);r.setClearColor(0,0);r.render(s2,k);const u=CV.toDataURL('image/png');masse();return u}
window.LW={netz,an,sz,masstab,ebene,diebAn,diebWeg,get dieb(){return dieb},regenAn,regenAus,regenNimm,get regen(){return regen},regenOrt,wagenFort,wagenHeim,kunde,kundeOrt,kundeBei,STX,STY,KP,ERF,blick,ren,laden,abgleich,masse,cam,zu,grenze,passt,schirm,boden,treffer,bild,leuchte,truheHin,truheWeg,get truhe(){return truhe&&truhe.g.visible?truhe:null},kutscheAn,kutscheFort,get kutsche(){return kut},paff,ORT,HOCH,MI,schatten,portraet,haus,fahr,S};
})();
