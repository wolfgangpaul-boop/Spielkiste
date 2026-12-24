// Handelsburg: die Stadt in 3D. Die Modelle stecken in art/handelsburg/stadt.bin.gz (gebaut mit Blender, Schatten vorab gerechnet).
(()=>{
'use strict';
const T=THREE,C=LK,CV=document.getElementById('cv'),TAU=Math.PI*2,mix=(a,b,k)=>a+(b-a)*k,RD=(a,b)=>a+Math.random()*(b-a);
// Bauplätze: x nach rechts unten, y nach rechts oben
const ORT={hain:[-9,0],presse:[0,9],markt:[0,0],glas:[0,-9],abfuell:[9,0],wache:[9,-9],zucker:[9,-18],eis:[18,-9],rathaus:[-11.6,11.6]};
const HOCH={hain:3.4,presse:5.6,abfuell:6.5,glas:5.6,zucker:7.4,eis:5.4,markt:4.2,wache:5,rathaus:9};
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
async function laden(){const u='../art/handelsburg/stadt.bin.gz?v=3';let b;const a=await fetch(u);if(!a.ok)throw new Error('Stadt fehlt');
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
const WEGE={'hain>presse':weg([[-6,0],[-E,0],[-E,2.2],[-2.2,E],[0,E],[0,6]]),'hain>markt':weg([[-6,0],[-E,0],[-E,-E],[0,-E],[0,-3]]),'presse>markt':weg([[0,6],[0,E],[E,E],[E,0],[3,0]]),'presse>abfuell':weg([[0,6],[0,E],[E,E],[E,0],[6,0]]),'abfuell>markt':weg([[9,-3],[9,-E],[0,-E],[0,-3]]),'glas>abfuell':weg([[3,-9],[E,-9],[E,-1.2],[6,-1.2]]),'zucker>abfuell':weg([[9,-15],[9,-F],[E,-F],[E,-E],[7.6,-E],[7.6,-3]]),'eis>abfuell':weg([[15,-9],[F,-9],[F,-E],[10.6,-E],[10.6,-3]])};
const RUND=weg([[E,E],[E,-F],[F,-F],[F,-E],[-E,-E],[-E,2.2],[-2.2,E],[E,E]]);
const TUER={hain:[[E,-F],[E,-E],[-E,-E],[-E,0],[-5.4,0]],presse:[[F,-E],[E,-E],[E,E],[0,E],[0,5.4]],abfuell:[[F,-E],[9,-E],[9,-3.6]],markt:[[F,-E],[0,-E],[0,-3.6]],glas:[[E,-F],[E,-9],[3.6,-9]],zucker:[[9,-F],[9,-14.4]],eis:[[F,-9],[14.4,-9]],wache:[[F,-9],[12.6,-9]]};
const angriffsweg=k=>weg([S(-.6,-46),S(0,-42),[F,-F],...TUER[k]]);
/* ---------- Aufbau ---------- */
let KA=null;
const haus={},fahr=[],leute=[];let fl=null,wall=null,acker={},bereit=false;
const bild_=(k,s)=>k==='rathaus'?'rathaus'+s.land:k+(s.b[k].s>=20?3:s.b[k].s>=8?2:1);
function aufbau(){for(const n of['strassen','natur','brunnen']){const m=netz(n);if(n==='brunnen'){m.scale.setScalar(.62/512);m.position.set(-4.85,.03,-4.85)}sz.add(m)}const z=S(-1,-50),q=netz('zeche');an(q,z[0],z[1]);sz.add(q);
 for(const[n,v]of[['m_gruen',1.1],['m_rot',.95],['m_blau',1.2],['m_rot',1.05],['m_gruen',.9]]){const g=laeufer(n,1);leute.push({g,v:v*1.7,d:RD(0,RUND.l),q:RD(.2,.6)*(Math.random()<.5?-1:1),r:Math.random()<.5?1:-1,p:RD(0,6),halt:0})}
 bereit=true}
let zustand='';
function abgleich(s,still){if(!bereit)return;for(const k in ORT){const[x,y]=ORT[k],gibt=k==='rathaus'||s.b[k];if(!gibt){const soll=C.BETRIEB[k].ab<=s.land;if(!acker[k]&&soll){acker[k]=an(netz('acker'),x,y);sz.add(acker[k])}continue}
  if(acker[k]){sz.remove(acker[k]);acker[k]=null}const n=bild_(k,s),h=haus[k];if(h&&h.n===n)continue;if(h)sz.remove(h.g);const g=netz(n);an(g,x,y);sz.add(g);haus[k]={g,n,x,y,z:still?0:1,box:kasten(n,x,y)};if(!still){for(let i=0;i<9;i++)paff(x+RD(-3,3),RD(.2,.8),-y+RD(-3,3),RD(.3,.55),1.2)}
  if(k==='zucker'){if(!fl){fl=netz('fluegel',false);sz.add(fl)}const st=+n.slice(-1),q={1:.85,2:1,3:1.12}[st],hh={1:3.6,2:4.6,3:5.8}[st];fl.scale.setScalar((.8+.15*st)/512);an(fl,x,y+.9-1.95*q-.1,hh*.86)}}
 const w=!s.b.wache?'':s.land>=3?'mauer':'zaun';if((wall&&wall.n||'')!==w){if(wall)sz.remove(wall);wall=null;if(w){wall=netz(w);wall.n=w;sz.add(wall)}}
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
function masse(){W=innerWidth;H=innerHeight;const p=Math.min(window.Perf&&Perf.dpr?Perf.dpr(2):Math.min(devicePixelRatio||1,2),2);ren.setPixelRatio(p);ren.setSize(W,H,false);cam3.aspect=W/H;cam3.updateProjectionMatrix();grenze()}
function grenze(){cam.zd=Math.max(60,Math.min(passt()*1.15,cam.zd));let r=(cam.zx-cam.zz)/Math.SQRT2,u=(-cam.zz-cam.zx)/Math.SQRT2;r=(cam.zx+-cam.zz)/Math.SQRT2;u=(-cam.zz-cam.zx)/Math.SQRT2;const f=Math.max(0,1-cam.zd/passt()*.9);r=Math.max(-3-18*f,Math.min(3+18*f,r));u=Math.max(KA?-40:-5-24*f,Math.min(3+22*f,u));const q=S(r,u);cam.zx=q[0];cam.zz=-q[1]}
const zu=(x,y,d)=>{cam.zx=x;cam.zz=-y;if(d)cam.zd=d;cam.vx=cam.vz=0;grenze()};
function kamera(dt){const k=1-Math.exp(-dt*(cam.fest?30:7));cam.x+=(cam.zx-cam.x)*k;cam.z+=(cam.zz-cam.z)*k;cam.d+=(cam.zd-cam.d)*k;cam.ruck=Math.max(0,cam.ruck-dt*3);const w=cam.ruck*cam.ruck*.5,o=Math.sin(performance.now()*.06)*w,c=Math.cos(NE)*cam.d*Math.SQRT1_2;cam3.position.set(cam.x+c+o,1+Math.sin(NE)*cam.d,cam.z+c-o);cam3.lookAt(cam.x+o,1,cam.z-o);cam3.updateMatrixWorld()}
const V=new T.Vector3(),RC=new T.Raycaster(),EB=new T.Plane(new T.Vector3(0,1,0),0);
const schirm=(x,y,z=0)=>{V.set(x,z,-y).project(cam3);return[(V.x+1)/2*W,(1-V.y)/2*H]};
const strahl=(px,py)=>RC.setFromCamera({x:px/W*2-1,y:1-py/H*2},cam3);
const boden=(px,py)=>{strahl(px,py);const p=RC.ray.intersectPlane(EB,V);return p?[p.x,-p.z]:null};
function treffer(px,py){strahl(px,py);let b=null;if(regenBei(px,py))return'regen';if(dieb){const q=schirm(dieb.x,dieb.y,1);if(Math.hypot(q[0]-px,q[1]-py)<46)return'dieb'}if(truhe&&truhe.g.visible){const q=schirm(truhe.x,truhe.y,.6);if(Math.hypot(q[0]-px,q[1]-py)<40)return'truhe'}if(kut){const q=schirm(kut.x,kut.y,1.4);if(Math.hypot(q[0]-px,q[1]-py)<52)return'kutsche'}
 for(const k in haus){const p=RC.ray.intersectBox(haus[k].box,V);if(p){const d=p.distanceTo(RC.ray.origin);if(!b||d<b.d)b={k,d}}}if(b)return b.k;const p=boden(px,py);if(p)for(const k in acker)if(acker[k]&&Math.abs(p[0]-ORT[k][0])<3.8&&Math.abs(p[1]-ORT[k][1])<3.8)return k;return null}
/* ---------- Überraschungen ---------- */
let truhe=null,kut=null;
function truheHin(){const O=[[E,E],[E,-E],[-E,-E],[F,-E],[E,-F],[F,-F],[E,-9],[9,-E]],p=O[Math.random()*O.length|0];if(!truhe){truhe={g:laeufer('truhe',1.6,2.2)};truhe.g.rotation.y=Math.PI/4;truhe.g.scale.setScalar(1.25)}truhe.x=p[0];truhe.y=p[1];truhe.t=0;truhe.g.visible=true;return p}
function truheWeg(){if(!truhe)return;truhe.g.visible=false;for(let i=0;i<7;i++)paff(truhe.x+RD(-.6,.6),RD(.3,1),-truhe.y+RD(-.6,.6),.5,1.2)}
const KW=weg([S(0,-44),[F,-F],[F,-E],[E,-E],[E,-1.6]]);
function kutscheAn(){if(kut)return;const g=laeufer('kutsche',2.4,4),e=laeufer('esel',1.4,2.6);kut={g,e,d:0,ph:0,x:0,y:0,t:0}}
const kutscheFort=()=>{if(kut)kut.ph=2};
/* Ein Dieb schleicht durch die Stadt und verschwindet wieder durchs Tor */
const DW=weg([S(0,-42),[F,-F],[E,-F],[E,-E],[-E,-E],[-E,2.2],[-2.2,E],[E,E],[E,-E],[F,-E],[F,-F],S(0,-42)]);let dieb=null;
function diebAn(){if(dieb)return;const g=laeufer('schlaeger',1.1),k=netz('w_zucker',false);k.scale.setScalar(.95/512);k.position.set(-.45,.8,0);g.m.add?0:0;g.add(k);g.k=k;dieb={g,d:12,x:0,y:0}}
function diebWeg(){if(!dieb)return;for(let i=0;i<8;i++)paff(dieb.x+RD(-.6,.6),RD(.3,1.4),-dieb.y+RD(-.6,.6),.5,1.3);sz.remove(dieb.g);dieb=null}
/* Zitronenregen */
let regen=[];
function regenAn(n){const B=[[-3,3],[12,-1],[12,-14],[1.5,-13]];for(let i=0;i<n;i++){const r=RD(-9,9),u=RD(-24,8),p=S(r,u),g=laeufer('zitrone',1.8);g.m.scale.setScalar(.8/512);g.visible=false;regen.push({g,x:p[0],y:p[1],t:-i*.45-RD(0,.3),z:0})}}
const regenAus=()=>{for(const q of regen)sz.remove(q.g);regen=[]};
const regenOrt=q=>schirm(q.x,q.y,q.z+1.2);
const regenBei=(x,y)=>{let b=null;for(const q of regen){if(q.t<0)continue;const o=regenOrt(q),d=Math.hypot(o[0]-x,o[1]-y);if(d<42&&(!b||d<b.d))b={q,d,o}}return b};
function regenNimm(x,y){const b=regenBei(x,y);if(!b)return null;sz.remove(b.q.g);regen.splice(regen.indexOf(b.q),1);for(let i=0;i<4;i++)paff(b.q.x+RD(-.5,.5),b.q.z+1,-b.q.y+RD(-.5,.5),.35,2);return b.o}
/* Der eigene Wagen zieht auf Reisen */
let wag=null;const RW=weg([[E,-1.6],[E,-E],[F,-E],[F,-F],S(0,-46)]);
function wagen(r){if(wag)sz.remove(wag.g);const g=laeufer('k_f',1.9,3.4),m=netz('m_gruen',false);m.position.x=2.2;g.add(m);g.mann=m;wag={g,r,d:r>0?0:RW.l}}
const wagenFort=()=>wagen(1),wagenHeim=()=>wagen(-1);
/* ---------- Bewegung ---------- */
const stelle=(g,o,z=0)=>{g.position.set(o.x,z,-o.y);g.rotation.y=o.h};
let zeit=0,rz=0;
function bewegen(s,dt,still){zeit+=dt;
 for(const f of fahr){const st=s.st&&s.st[f.k],zst=s.st&&s.st[f.z];const lauf=st&&st!=='kaputt'&&!(zst==='kaputt');const v=lauf?(st==='laeuft'?3.6:st==='voll'?2.2:1.9):0;f.t+=dt*v/f.W.l;if(f.t>=2){f.t-=2}
  // Karren einer Strecke halten Abstand
  const hin=f.t<1,d=(hin?f.t:2-f.t)*f.W.l,o=auf(f.W,d,hin?.5:-.5),g=hin?f.voll:f.leer;if(!hin)o.h+=Math.PI;f.voll.visible=hin;f.leer.visible=!hin;const rand=Math.min(1,Math.min(d,f.W.l-d)/1.1+.02);g.scale.setScalar(.92*rand);stelle(g,o);const b=v?Math.abs(Math.sin(zeit*7+f.i*2)):0;g.m.position.y=b*.05;g.mann.position.y=b*.14;g.mann.rotation.x=v?Math.sin(zeit*7+f.i*2)*.07:0}
 for(const l of leute){if(l.halt>0){l.halt-=dt;continue}l.d+=l.r*l.v*dt;if(l.d<0)l.d+=RUND.l;if(l.d>RUND.l)l.d-=RUND.l;if(Math.random()<dt*.05)l.halt=RD(1,3);const o=auf(RUND,l.d,l.q);if(l.r<0)o.h+=Math.PI;stelle(l.g,o);l.g.m.position.y=Math.abs(Math.sin(zeit*8+l.p))*.13;l.g.m.rotation.x=Math.sin(zeit*8+l.p)*.08;l.g.visible=!still}
 if(fl)fl.rotation.z-=dt*(s.st&&s.st.zucker==='laeuft'?1.1:.25);
 rz-=dt;if(rz<0){rz=.42;for(const k in haus){const r=RAUCH[haus[k].n];if(r&&(!s.st||s.st[k]!=='kaputt')&&(!s.st||s.st[k]==='laeuft'||Math.random()<.3))for(const q of r)paff(haus[k].x+q[0],q[1]+.3,-haus[k].y+q[2],.42)}const z=S(-1,-50);paff(z[0]+4.2,7.4,-z[1]+.4,.45);for(const k in haus)if(s.kaputt===k)paff(haus[k].x+RD(-1.5,1.5),2.5,-haus[k].y+RD(-1.5,1.5),.7,1)}
 if(truhe&&truhe.g.visible){truhe.t+=dt;const h=Math.max(0,1-truhe.t*2.2);truhe.g.position.set(truhe.x,h*7+Math.abs(Math.sin(truhe.t*3))*.25*(truhe.t>.6?1:0),-truhe.y)}
 if(dieb){dieb.d+=dt*3.4;if(dieb.d>=DW.l){sz.remove(dieb.g);dieb=null}else{const o=auf(DW,dieb.d,.2);stelle(dieb.g,o);dieb.x=o.x;dieb.y=o.y;const h=Math.abs(Math.sin(zeit*9));dieb.g.m.position.y=h*.22;dieb.g.k.position.y=.8+h*.22;dieb.g.m.rotation.z=Math.sin(zeit*9)*.08}}
 for(let i=regen.length;i--;){const q=regen[i];q.t+=dt;if(q.t<0)continue;const g=q.g;g.visible=true;const f=q.t;q.z=f<.8?26*(1-f*f/.64):f<1.4?Math.abs(Math.sin((f-.8)/.6*Math.PI))*2.2:.0;g.position.set(q.x,0,-q.y);g.m.position.y=q.z+.8;g.m.rotation.x=f*(f<1.4?6:0);if(f>6.5){sz.remove(g);regen.splice(i,1)}else if(f>5.5)g.visible=Math.sin(f*22)>0}
 if(wag){wag.d+=wag.r*dt*5;if(wag.d<0||wag.d>RW.l){sz.remove(wag.g);wag=null}else{const o=auf(RW,wag.d,wag.r*.45);if(wag.r<0)o.h+=Math.PI;stelle(wag.g,o);const b=Math.abs(Math.sin(zeit*7));wag.g.m.position.y=b*.05;wag.g.mann.position.y=b*.14}}
 if(kut){if(kut.ph===0){kut.d+=dt*5;if(kut.d>=KW.l-.2){kut.ph=1;kut.t=0}}else if(kut.ph===1){kut.t+=dt;if(kut.t>45)kut.ph=2}else kut.d-=dt*6;const o=auf(KW,kut.d,.4),e=auf(KW,Math.min(KW.l,kut.d+3),.4);if(kut.d<KW.l-3.1||kut.ph===2)stelle(kut.e,e);else stelle(kut.e,{...o,x:o.x+Math.cos(o.h)*3,y:o.y+Math.sin(o.h)*3});if(kut.ph===2){o.h+=0}stelle(kut.g,o);kut.x=o.x;kut.y=o.y;kut.g.m.position.y=kut.ph===1?0:Math.abs(Math.sin(zeit*6))*.08;kut.e.m.position.y=kut.ph===1?0:Math.abs(Math.sin(zeit*9))*.12;if(kut.ph===2&&kut.d<=0){sz.remove(kut.g,kut.e);kut=null}}
 for(const k in haus){const h=haus[k];if(h.z>0){h.z=Math.max(0,h.z-dt*2.4);const q=1+Math.sin((1-h.z)*Math.PI*3)*.13*h.z;h.g.scale.set((2-q)/512,q/512,(2-q)/512);if(!h.z){h.g.scale.setScalar(1/512);schatten()}}h.g.material=s.kaputt===k?GRAU:hell===k&&Math.sin(zeit*7)>0?HELL:MAT}
 let n=0;for(let i=RP.length;i--;){const p=RP[i];p.t+=dt/2.6*p.v;if(p.t>=1){RP.splice(i,1);continue}const q=p.s*(.5+p.t*1.6)*(p.t>.6?1-(p.t-.6)/.4:1);p.y+=dt*1.5*p.v;p.x+=dt*(.5+p.d)*p.v;M4.makeScale(q,q,q).setPosition(p.x,p.y,p.z);rau.setMatrixAt(n++,M4)}rau.count=n;rau.instanceMatrix.needsUpdate=true}
let hell=null;const leuchte=k=>{hell=k};
/* ---------- Angriff ---------- */
const typ=q=>q.boss?'boss':'schlaeger';
function kampfAn(K){const w=angriffsweg(K.ziel);KA={K,w,f:new Map(),m:new Map(),sch:[]};}
function kampfAus(){if(!KA)return;for(const g of[...KA.f.values(),...KA.m.values()])sz.remove(g.g);for(const x of KA.sch)sz.remove(x.g);KA=null}
const wo=x=>auf(KA.w,x*KA.w.l);
function kampfBild(dt){if(!KA)return;const{K,f,m}=KA;K.L.forEach((q,i)=>{let g=f.get(q);if(!g){g={g:laeufer(typ(q),q.boss?1.9:1.1),p:RD(0,6),q:((i%3)-1)*.62+RD(-.15,.15),weg:0,l:q.l,b:0};f.set(q,g)}
   if(q.l<g.l){g.b=.12;g.l=q.l}g.b-=dt;if(q.l<=0){g.weg+=dt*1.6;if(g.weg>=1){g.g.visible=false;return}const o=g.o;g.g.position.set(o.x-Math.cos(o.h)*g.weg*7,Math.sin(g.weg*Math.PI)*4,-(o.y-Math.sin(o.h)*g.weg*7));g.g.m.rotation.z=g.weg*9;return}
   const o=wo(Math.max(0,q.x));o.x+=Math.sin(o.h)*g.q;o.y-=Math.cos(o.h)*g.q;g.o=o;g.g.visible=q.x>-.02;stelle(g.g,o);const steht=q.x>=1||q.kampf;const s=Math.sin(zeit*(q.boss?6:10)+g.p);g.g.m.position.y=steht?0:Math.abs(s)*.2;g.g.m.rotation.set(0,0,steht?-Math.max(0,s)*.5:s*.05);g.g.m.material=g.b>0?WEISS:MAT});
  K.mein.forEach((q,i)=>{let g=m.get(q);if(!g){g={g:laeufer('soldat',1.1),p:RD(0,6)};m.set(q,g);const o=wo(q.x);for(let j=0;j<4;j++)paff(o.x+RD(-.5,.5),.5,-o.y+RD(-.5,.5),.4,1.6)}if(q.l<=0){if(g.g.visible){const o=wo(q.x);for(let j=0;j<4;j++)paff(o.x,.8,-o.y,.45,1.5)}g.g.visible=false;return}const o=wo(q.x),d=(i%3-1)*.75;o.x+=Math.sin(o.h)*d;o.y-=Math.cos(o.h)*d;o.h+=Math.PI;stelle(g.g,o);const s=Math.sin(zeit*11+g.p);g.g.m.rotation.z=-Math.max(0,s)*.35});
  for(let i=KA.sch.length;i--;){const p=KA.sch[i];p.t+=dt/p.T;if(p.t>=1){sz.remove(p.g);KA.sch.splice(i,1);p.da&&p.da();continue}const t=p.t;p.g.position.set(mix(p.a[0],p.b[0],t),mix(p.a[2],.5,t)+Math.sin(t*Math.PI)*p.h,-mix(p.a[1],p.b[1],t));p.g.rotation.x+=dt*9;p.g.rotation.z+=dt*7}}
function schuss(q){if(!KA)return;const g=KA.f.get(q);if(!g||!g.o)return;const z=netz('zitrone',false);z.scale.setScalar(.34/512);sz.add(z);const o=g.o;let a=[ORT.wache[0]+2.2,ORT.wache[1]+2.1,5];if(wall){const t=[S(-3,-27.5),S(3,-27.5)][Math.random()*2|0];if(q.x<.55)a=[t[0],t[1],5.6]}KA.sch.push({g:z,a,b:[o.x+Math.cos(o.h),o.y+Math.sin(o.h)],h:2.5,t:0,T:.4})}
function wurf(x,da){if(!KA)return;const o=wo(x),z=netz('zitrone',false);z.scale.setScalar(1.7/512);sz.add(z);KA.sch.push({g:z,a:[o.x+5,o.y-5,26],b:[o.x,o.y],h:2,t:0,T:.42,da:()=>{cam.ruck=1;for(let i=0;i<8;i++)paff(o.x+RD(-1.6,1.6),RD(.2,.8),-o.y+RD(-1.6,1.6),RD(.4,.8),1.7);da&&da(schirm(o.x,o.y,1))}})}
// Der Punkt auf dem Weg, der dem Finger am nächsten liegt
function amWeg(px,py){let b=null;for(let i=4;i<=100;i++){const o=wo(i/100),q=schirm(o.x,o.y,.6),d=Math.hypot(q[0]-px,q[1]-py);if(!b||d<b.d)b={d,x:i/100}}return b}
const feindOrt=q=>{const g=KA&&KA.f.get(q);return g&&g.o?schirm(g.o.x,g.o.y,q.boss?4.4:2.6):null};
function bild(s,dt,opt={}){if(!bereit)return;bewegen(s,dt,!!KA);kampfBild(dt);kamera(dt);if(sw>0){ren.shadowMap.needsUpdate=true;sw--}ren.render(sz,cam3)}
/* Einzelbild eines Modells für die Vorschaubilder (nur beim Bauen gebraucht) */
function portraet(n,g=256,vorn=false,z=1.12){const r=ren,s2=new T.Scene();s2.add(new T.HemisphereLight(0xe4f1ff,0xb7a56a,2.3));const l=new T.DirectionalLight(0xfff0cf,2.7);l.position.set(-6,60,46);s2.add(l);const m=netz(n);s2.add(m);const b=kasten(n,0,0),c=b.min.clone().add(b.max).multiplyScalar(.5),k=new T.PerspectiveCamera(12,1,1,900);const w=vorn?new T.Vector3(.12,.10,1):new T.Vector3(Math.cos(NE)*.707,Math.sin(NE)*.86,Math.cos(NE)*.707);w.normalize();k.position.copy(c).addScaledVector(w,300);k.lookAt(c);k.updateMatrixWorld();k.updateProjectionMatrix();const P=GEO[n].attributes.position,p=new T.Vector3();let x0=9,x1=-9,y0=9,y1=-9;for(let i=0;i<P.count;i++){p.set(P.getX(i),P.getY(i),P.getZ(i)).multiplyScalar(1/512).project(k);x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y)}const h=Math.max(x1-x0,y1-y0)/2*z;k.setViewOffset(1000,1000,((x0+x1)/2-h+1)*500,(1-(y0+y1)/2-h)*500,h*1000,h*1000);r.setPixelRatio(1);r.setSize(g,g,false);r.setClearColor(0,0);r.render(s2,k);const u=CV.toDataURL('image/png');masse();return u}
window.LW={diebAn,diebWeg,get dieb(){return dieb},regenAn,regenAus,regenNimm,get regen(){return regen},regenOrt,wagenFort,wagenHeim,ren,laden,abgleich,masse,cam,zu,grenze,passt,schirm,boden,treffer,bild,leuchte,truheHin,truheWeg,get truhe(){return truhe&&truhe.g.visible?truhe:null},kutscheAn,kutscheFort,get kutsche(){return kut},kampfAn,kampfAus,schuss,wurf,amWeg,feindOrt,paff,ORT,HOCH,MI,schatten,portraet,haus,fahr,S,get KA(){return KA}};
})();
