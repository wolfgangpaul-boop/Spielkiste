// Bienenhof in 3D: Szene, Bedienung und Fenster. Regeln in bienen3d-core.js, Modelle in bienen3d-modelle.js, Tal in bienen3d-welt.js
{
document.documentElement.classList.remove('pcwide');document.documentElement.dataset.skin='bienen';
const T3=THREE,C=BienenCore,M=BM,F=M.F,{X,Z,ZS,hoehe}=Tal,$=id=>document.getElementById(id),cv=$('cv'),A='../art/bienen3d/';
const KEY='spielkiste.bienen3d',TEST=location.hash.includes('test'),HALT=location.hash.includes('halt'),ss=sessionStorage;
if(location.hash.includes('neu')){localStorage.removeItem(KEY);history.replaceState(null,'',location.pathname+location.search+location.hash.replace(/-?neu/,'').replace(/^#-?$/,''))}
let s=null;try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.v===1)s=Object.assign(C.fresh(),o)}catch(e){}
s=s||C.fresh();const gleich=!!ss.getItem('b3d');ss.removeItem('b3d');let fort=0,T=0,start=!gleich&&!!s.fluege&&!HALT;
for(const q of s.feld)if(q)delete q.roh;if(!s.fluege)s.tips={};
const zuhause=C.weg(s,(Date.now()-s.at)/1000);
const store=()=>{if(fort)return;s.at=Date.now();try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}};
let w=C.welt(s);
const fmt=n=>{n=Math.floor(n);return n<1e5?n.toLocaleString('de-DE'):n<1e6?Math.floor(n/1e3)+' Tsd.':(n/1e6).toLocaleString('de-DE',{maximumFractionDigits:1})+' Mio.'};
// ---------- Szene: eine Sonne für alles ----------
const rd=new T3.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});rd.toneMapping=T3.NeutralToneMapping;rd.toneMappingExposure=1.04;rd.shadowMap.enabled=true;rd.shadowMap.type=T3.PCFShadowMap;rd.shadowMap.autoUpdate=false;
const sz=new T3.Scene(),LUFT=0xbfe0c4;sz.background=new T3.Color(LUFT);sz.fog=new T3.Fog(LUFT,4200,8200);
const cam=new T3.PerspectiveCamera(24,1,300,11000);
const sonne=new T3.DirectionalLight(0xffeccb,3.05);sonne.position.set(X(552)-900,1500,Z(950)+760);sonne.target.position.set(X(552),0,Z(950));sonne.castShadow=true;Object.assign(sonne.shadow.camera,{left:-860,right:860,top:1150,bottom:-1050,near:100,far:4400});sonne.shadow.bias=-.0006;sonne.shadow.normalBias=2.2;sonne.shadow.radius=2.5;
sz.add(sonne,sonne.target,new T3.HemisphereLight(0xd4e8ff,0xe0bf96,1.75));
const welt=Tal.bau(s,sz),neuBoden=()=>Tal.boden(Object.assign({},s,{feld:s.feld.map(q=>q&&(q.roh?{b:null}:q))}));
// ---------- Comic-Look: farbige Konturen um alle Teile ----------
const TC=new T3.MeshToonMaterial({color:0xffffff,emissive:0x222222,gradientMap:M.stufen}),KONT=new Map([[M.mat,M.konturMat()],[TC,M.konturMat({vc:false,f:0x8d7f9c,m:.55,d:.5})]]);
const linie=()=>st<3;
function kleid(o){const L=[];o.traverse(q=>q.isMesh&&!q.userData.kontur&&!q.userData.ohne&&L.push(q));for(const q of L){const k=q.children.find(c=>c.userData.kontur),m=KONT.get(q.material);if(linie()&&m&&!k){M.kante(q.geometry);let c;if(q.isInstancedMesh){c=new T3.InstancedMesh(q.geometry,m,1);c.instanceMatrix=q.instanceMatrix;c.instanceColor=q.instanceColor;c.count=q.count}else{let g=q.geometry;if(q.userData.kn!=null){if(!q.userData.kn)continue;g=new T3.BufferGeometry();for(const a in q.geometry.attributes)g.setAttribute(a,q.geometry.attributes[a]);g.setDrawRange(0,q.userData.kn);g.boundingSphere=q.geometry.boundingSphere}c=new T3.Mesh(g,m)}c.frustumCulled=q.frustumCulled;c.userData.kontur=1;q.add(c)}else if(k)k.visible=linie()}return o}
// ---------- Tempo: läuft das Gerät nicht flüssig, sinken Auflösung und Schatten stufenweise ----------
const STUFEN=[[2,2048,2],[1.6,1536,2],[1.25,1024,3],[1,1024,4]];let st=/Android/.test(navigator.userAgent)?1:0;try{const o=JSON.parse(localStorage.getItem(KEY+'.stufe'));if(o&&Date.now()-o.t<12096e5)st=Math.max(st,Math.min(3,o.st))}catch(e){}
let VW=1,VH=1,wahl=null;const guete=()=>{const g=STUFEN[st];M.strich.value.set(2.7/VW,2.7/VH).multiplyScalar(VW>900?1.05:.95);rd.setPixelRatio(Math.min(g[0],devicePixelRatio||1));rd.setSize(VW,VH,false);if(sonne.shadow.mapSize.x!==g[1]){sonne.shadow.mapSize.set(g[1],g[1]);if(sonne.shadow.map){sonne.shadow.map.dispose();sonne.shadow.map=null}}rd.shadowMap.needsUpdate=true};
let mess=0,mz=0,warm=0;function tempo(ms){if(HALT||ms>250)return;if(++warm<60)return;mess+=ms;if(++mz<100)return;const d=mess/mz;mess=mz=0;if(d>25&&st<3){st++;warm=0;try{localStorage.setItem(KEY+'.stufe',JSON.stringify({st,t:Date.now()}))}catch(e){}guete();if(st===3)kleid(sz)}}
// ---------- Kamera: das ganze Tal, nie Leere am Rand ----------
const NEIG=46*Math.PI/180;let ruhe=0;const kam={x:0,z:0,d:3000,auf:1,schub:0},v3=new T3.Vector3();
function kamera(d,z){const n=NEIG-ruhe*.17,x=Math.sin(T*.13)*150*ruhe;d*=1-ruhe*.05;z-=ruhe*40;cam.position.set(x*2,Math.sin(n)*d,z+Math.cos(n)*d);cam.lookAt(x*.4,ruhe*60,z);cam.updateMatrixWorld()}
const px=(x,y,h)=>{v3.set(X(x),hoehe(x,y)+(h||0),Z(y)).project(cam);return{x:(v3.x+1)/2*VW,y:(1-v3.y)/2*VH}};
function layout(){const r0=ruhe;ruhe=0;VW=innerWidth;VH=innerHeight;cam.aspect=VW/VH;cam.updateProjectionMatrix();guete();
 const zf=d=>{let a=-1800,b=1800;for(let i=0;i<24;i++){const m=(a+b)/2;kamera(d,m);if(px(552,1775).y>VH)a=m;else b=m}return b};let a=900,b=9000;for(let i=0;i<22;i++){const d=(a+b)/2,z=zf(d);kamera(d,z);if(px(1030,1560).x<=VW&&px(74,1560).x>=0&&px(552,70).y>=46)b=d;else a=d}kam.d=b;kam.z=zf(b);kamera(b,kam.z);
 cam.near=Math.max(100,b*.35);cam.far=b*2+5000;sz.fog.near=b*1.3;sz.fog.far=b*2.2+900;cam.updateProjectionMatrix();ruhe=r0;kamera(kam.d,kam.z);if(wahl!==null)platz()}
// Die Menüwolke: Ballen rund um den Inhalt, erst Kontur, dann Schattenton, dann Creme etwas höher
function wolke(W,H,id){id=id||'wolke';const K=[];let q=W*7+H;const z=()=>(q=q*16807%2147483647)/2147483647,nx=Math.round(W/58),ny=Math.max(2,Math.round(H/58));for(let i=0;i<=nx;i++)for(const u of[0,1])K.push([24+(W-48)*i/nx,u?H-24:24,(i===0||i===nx?25:29)+z()*6]);for(let j=1;j<ny;j++)for(const u of[0,1])K.push([u?W-24:24,24+(H-48)*j/ny,27+z()*7]);
 const B=d=>K.map(([x,y,r])=>`<circle cx="${x.toFixed(1)}" cy="${(y-d).toFixed(1)}" r="${r.toFixed(1)}"/>`).join('')+`<rect x="24" y="${24-d}" width="${W-48}" height="${H-48}"/>`;$(id).innerHTML=`<clipPath id="k${id}">${B(0)}</clipPath><g fill="#2b2a63" stroke="#2b2a63" stroke-width="7">${B(0)}</g><g fill="#d9d0f3">${B(0)}</g><g fill="#fffaf0" clip-path="url(#k${id})">${B(7)}</g>`}
// Das Fenster steht über oder unter der angetippten Stelle, nie darauf
function platz(){const e=$('wahl'),h=e.offsetHeight,[x,y,o]=ort(wahl),a=px(x,y,o),b=px(x,y+30,0),oben=a.y-h-22,unten=b.y+44;wolke(e.offsetWidth,h);let t=oben>=66?oben:unten+h<VH-14?unten:a.y>VH/2?66:VH-h-16;e.style.top=t+'px';
 if(VW>=1000)e.style.left=Math.max(200,Math.min(VW-200,a.x))+'px';else e.style.left=''}
const ray=new T3.Raycaster(),eb=new T3.Plane(new T3.Vector3(0,1,0),0),v2=new T3.Vector2();
// Bildpunkt zur Karte, der Hang wird in zwei Schritten eingerechnet
const karte=(a,b)=>{v2.set(a/VW*2-1,1-b/VH*2);ray.setFromCamera(v2,cam);let p=[552,1000];eb.constant=0;for(let i=0;i<3;i++){if(!ray.ray.intersectPlane(eb,v3))break;p=[v3.x+552,v3.z/ZS+1000];eb.constant=-Math.max(0,hoehe(p[0],p[1]))}return p};
// ---------- Schwärme gleicher Teile: je Sorte nur ein Zeichenaufruf ----------
const MX=new T3.Matrix4(),QU=new T3.Quaternion(),EU=new T3.Euler(),SC=new T3.Vector3(),CO=new T3.Color();
class Schar{constructor(geo,mat,n,o){o=o||{};this.m=new T3.InstancedMesh(geo,mat,n);this.m.frustumCulled=false;this.m.castShadow=!!o.sch;this.m.receiveShadow=!!o.emp;this.m.renderOrder=o.ord||0;if(o.ohne)this.m.userData.ohne=1;this.n=n;this.i=0;if(o.col)this.m.setColorAt(0,CO.set(0xffffff));this.m.count=0;sz.add(this.m)}
 an(){this.i=0}setz(x,y,z,s,rx,ry,rz,c,sy,szz){if(this.i>=this.n)return;EU.set(rx||0,ry||0,rz||0,'YXZ');MX.compose(v3.set(x,y,z),QU.setFromEuler(EU),SC.set(s,sy==null?s:sy,szz==null?s:szz));this.m.setMatrixAt(this.i,MX);if(c!=null)this.m.setColorAt(this.i,c.isColor?c:CO.set(c));this.i++}
 aus(){this.m.count=this.i;const k=this.m.children[0];if(k){k.count=this.i;k.instanceColor=this.m.instanceColor}this.m.visible=this.i>0;this.m.instanceMatrix.needsUpdate=true;if(this.m.instanceColor)this.m.instanceColor.needsUpdate=true}}
const hell=o=>new T3.MeshBasicMaterial(Object.assign({color:0xffffff},o)),sternG=(()=>{const f=new T3.Shape();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?.2:1;f[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}return new T3.ShapeGeometry(f)})();
const FARBE={klee:0xffa9cb,raps:0xffdc2e,korn:0x4f7cf5,lav:0xa66be6,sonne:0xffa51f,apfel:0xffe3ec,gold:0xffd23a},GR={},BT={};for(const k of C.ART){GR[k]=new Schar(M.gruenGeo(k),M.mat,99,{sch:k==='apfel',emp:1,ohne:k!=='apfel'});BT[k]=new Schar(M.bluetGeo(k),M.mat,99,{sch:1,col:1})}
const fluegelM=hell({transparent:true,opacity:.82,depthWrite:false});
const bienen=new Schar(M.bieneGeo(),M.mat,64,{sch:1}),wespen=new Schar(M.bieneGeo('wespe'),M.mat,3,{sch:1}),flug=[1,-1].map(q=>new Schar(M.fluegelGeo(q),fluegelM,68,{ord:3})),pollen=new Schar(new T3.IcosahedronGeometry(1,2),TC,60,{col:1}),goldS=new Schar(M.goldGeo(),M.mat,1,{sch:1}),funkeln=new Schar(sternG,hell({side:T3.DoubleSide}),60,{col:1}),teil=new Schar(new T3.IcosahedronGeometry(1,2),TC,260,{col:1,sch:1}),plus=new Schar(M.plusGeo(),M.mat,16,{sch:1}),pfeil=new Schar(M.pfeilGeo(),M.mat,2,{sch:1}),falter=new Schar((()=>{const g=new T3.CircleGeometry(1,10);g.rotateX(-Math.PI/2);g.scale(1,1,.75);g.translate(0,0,.8);return g})(),hell({side:T3.DoubleSide}),24,{col:1});
// Teilchen: Staub, Blütenstaub, Rauch, Konfetti
const TE=[];const wurf=(n,f)=>{for(let i=0;i<n&&TE.length<250;i++)TE.push(Object.assign({t:0,vx:0,vy:0,vz:0,g:0,r:6,c:0xffffff,L:1},f(i)))};
const zu01=()=>Math.random(),spr=a=>(zu01()-.5)*2*a;
function teilchen(dt){teil.an();for(let i=TE.length;i--;){const p=TE[i];p.t+=dt;const u=p.t/p.L;if(u>=1){TE.splice(i,1);continue}p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.t<0)continue;const r=p.r*(p.wachs?(.45+u*1.3)*Math.min(1,(1-u)*2.6):Math.min(1,(1-u)*2.2));teil.setz(p.x,p.y,p.z,r,0,p.t*4,p.dreh?p.t*9:0,p.c,p.flach?r*.25:r)}teil.aus()}
const staub=(x,y,z,n,r,c)=>wurf(n,i=>{const a=i/n*6.283;return{x:x+Math.cos(a)*r*.6,y:y+5,z:z+Math.sin(a)*r*.4,vx:Math.cos(a)*r*1.3,vy:24+zu01()*30,vz:Math.sin(a)*r,g:30,r:12+zu01()*9,c:c||0xfff0cf,L:.8,wachs:1}});
const KON=[0xdd5140,0xffc93c,0x3d86b8,0x67b84a,0xff9db0,0xfffaf0];
const konfetti=(x,y,z,n)=>wurf(n,i=>({x:x+spr(20),y,z:z+spr(16),vx:spr(190),vy:190+zu01()*230,vz:spr(130),g:420,r:4.6+zu01()*3,c:KON[i%6],L:1.5+zu01()*.5,flach:1,dreh:1}));
// ---------- Wiesen ----------
const ZU=new T3.Color(0xa9c98c),WE=new T3.Color(0xffffff),BI=1.12,G1=new T3.Color();
function wiesen(){for(const k of C.ART){GR[k].an();BT[k].an()}goldS.an();funkeln.an();w.feld.forEach((Q,f)=>Q.forEach((b,i)=>{if(b.z<0)return;const x=X(b.x),z=Z(b.y),y=b.h==null?b.h=hoehe(b.x,b.y):b.h,g=b.jung||b.klein?Math.min(1,.15+b.z*1.1):1;if(b.jung)b.klein=1;else if(b.z>=1)b.klein=0;
  const wi=Math.sin(T*1.6+b.x*.02+b.y*.013)*.045,o=b.z>=1,q=b.stups!=null?Math.max(0,1-(T-b.stups)/.5):0,fed=Math.sin(q*13)*q*.22,ry=(i*2.4+f)%6.28,kr=b.b==='sonne'||b.b==='apfel'?((i*7+f)%5-2)*.09:ry;if(o&&!b.auf){b.auf=1;if(b.sah)b.stups=T}if(!o)b.auf=0,b.sah=1;
  GR[b.b].setz(x,y,z,BI*g,0,kr,wi+fed*.5,null,BI*g*(1-fed));const e=o?1:.28+.3*b.z;BT[b.b].setz(x,y+(o?0:(1-e)*(b.b==='klee'?16:b.b==='apfel'?30:26)*g),z,BI*g*e*(1+fed),0,kr,wi+fed*.5,o?WE:G1.copy(ZU));
  if(w.gold&&w.gold.b===b){goldS.setz(x,y+72+Math.sin(T*3)*5,z,1.25*Math.min(1,w.gold.t),.5,T*1.5,0);for(let j=0;j<5;j++){const u=(T*.8+j*.2)%1;funkeln.setz(x+Math.sin(j*2.4+T)*34,y+50+u*50,z+Math.cos(j*2.4+T)*20,Math.sin(u*Math.PI)*13,-.78,0,u,0xffe88a)}}}));
 for(const k of C.ART){GR[k].aus();BT[k].aus()}goldS.aus();funkeln.aus()}
// ---------- Bienen ----------
const SW=[],OB=new T3.Object3D();let zug=null;
function schwaerme(dt){bienen.an();wespen.an();pollen.an();flug.forEach(q=>q.an());
 const fl=(x,y,z,k,ry,rz,n)=>{const a=Math.sin(T*62+n*2.1)*.75;flug.forEach((S,j)=>{const q=j?-1:1;S.setz(x,y+8.5*k,z,k,q*(a-.35),ry,rz)})};
 w.sw.forEach(q=>{if(!q)return;const o=SW[q.i]=SW[q.i]||{B:[],h:0},n=Math.round(4+C.cap(s,q.i)*.62),[hx,hy]=C.STOCK[q.i],zh=q.st==='ruht';while(o.B.length<n){const i=o.B.length;o.B.push({x:X(hx),y:30,z:Z(hy),a:zu01()*6.28,v:1.7+zu01()*1.6,r:zu01(),ry:0,k:0})}
  o.B.forEach((b,i)=>{b.a+=dt*b.v*(i%2?1:-1);let tx,ty,tz,k=1;const da=q.st==='da';
   if(da||zh){const R=44+b.r*26;tx=X(hx)+Math.cos(b.a)*R;tz=Z(hy)+10+Math.sin(b.a)*R*.85;ty=hoehe(hx,hy)+54+Math.sin(b.a*1.7)*20;if(i%2||zh&&(i%4||q.r>2.4)){tx=X(hx);tz=Z(hy)+18;ty=22;k=0}}
   else{const R=16+44*Math.sqrt(b.r);tx=X(q.x)+Math.cos(b.a)*R;tz=Z(q.y)+Math.sin(b.a)*R;ty=hoehe(q.x,q.y)+66+Math.sin(b.a*1.3+i)*15}
   const e=1-Math.exp(-dt*(da||zh?3.2:11-i%5*1.6)),ax=b.x,az=b.z;b.x+=(tx-b.x)*e;b.y+=(ty-b.y)*e;b.z+=(tz-b.z)*e;b.k+=(k-b.k)*Math.min(1,dt*6);
   if(dt){const vx=(b.x-ax)/dt,vz=(b.z-az)/dt;if(Math.hypot(vx,vz)>14){let d=-Math.atan2(vz,vx)-b.ry;d=Math.atan2(Math.sin(d),Math.cos(d));b.ry+=d*Math.min(1,dt*9)}}
   if(b.k<.05)return;const gr=.94*b.k,y=b.y+Math.sin(T*5+i*1.9)*3;bienen.setz(b.x,y,b.z,gr,0,b.ry,.08);fl(b.x,y,b.z,gr,b.ry,.08,i);
   const L=q.L;for(let j=i;j<L.length;j+=n){const u=j>=n?-1:1;pollen.setz(b.x+Math.cos(b.ry)*2,y-9.5*gr,b.z-Math.sin(b.ry)*2+u*6,5.4*gr,0,0,0,FARBE[L[j]])}});
  // Blütenstaub rieselt hinter dem vollen Schwarm
  if((q.st==='flug'||q.st==='heim')&&q.L.length&&dt){o.sp=(o.sp||0)+dt;if(o.sp>.05){o.sp=0;const c=FARBE[q.L[Math.floor(zu01()*q.L.length)]];wurf(1,()=>({x:X(q.x)+spr(26),y:hoehe(q.x,q.y)+54,z:Z(q.y)+spr(20),vy:-12,g:40,r:3.4+zu01()*2,c,L:.9}))}}});
 for(const v of w.wespe){const x=X(v.x),z=Z(v.y),y=hoehe(v.x,v.y)+64+Math.sin(T*3+v.a)*8,vx=v.x-(v.ox==null?v.x:v.ox),vy=v.y-(v.oy==null?v.y:v.oy);v.ox=v.x;v.oy=v.y;if(vx||vy){let d=-Math.atan2(vy*ZS,vx)-(v.ry||0);d=Math.atan2(Math.sin(d),Math.cos(d));v.ry=(v.ry||0)+d*Math.min(1,dt*7)}wespen.setz(x,y,z,1.7,0,v.ry||0,0);fl(x,y,z,1.7,v.ry||0,0,v.a)}
 bienen.aus();wespen.aus();pollen.aus();flug.forEach(q=>q.aus())}
const FAL=[0xfffaf0,0xffa9cb,0x8fc8ff,0xffe27a,0xffb066,0xc9a5f5].map((c,i)=>({c,i,x:200+i*150,y:[1100,640,1250,520,1000,1300][i]}));
function faltern(){falter.an();for(const f of FAL){const a=T*(.22+f.i*.03)+f.i*2,x=f.x+Math.sin(a)*120+Math.sin(a*2.7)*30,y=f.y+Math.cos(a*1.3)*70,h=hoehe(x,y)+46+Math.sin(T*2.2+f.i)*16,k=Math.sin(T*13+f.i)*.95,ry=a*1.4;for(const q of[-1,1]){OB.rotation.set(0,ry,0);falter.setz(X(x),h,Z(y),8.5,-q*(.35+Math.abs(k)),ry+(q>0?0:Math.PI)*0,0,f.c,8.5,q*10)}}falter.aus()}
// ---------- Bauten: fallen beim Bauen vom Himmel und federn nach ----------
const HA={},geistM=M.mat.clone();geistM.transparent=true;geistM.opacity=.62;const geistG=M.glut.clone();geistG.transparent=true;geistG.opacity=.62;let geist=null,geistN=null;
const BAUI=['haus','honig','saat','markt','br','s0','s1','s2'],DREH={haus:.14,honig:.04,saat:-.12,markt:-.05,br:0,s0:.12,s1:.02,s2:-.08},GROSS={haus:1.12,honig:1.12,saat:1.05,markt:1.05,br:1.3,s0:1.06,s1:1.06,s2:1.06};
const weg=o=>{if(!o)return;sz.remove(o);o.traverse(q=>q.isMesh&&q.geometry.dispose())};
// Ort eines Bauplatzes: Mitte und Höhe für Marke und Fenster
const HOCH={haus:100,honig:110,saat:86,markt:100,br:50,s0:92,s1:92,s2:92};
function ort(i){if(i[0]==='f'){const[x,y]=C.FELD[+i.slice(1)];return[x,y,s.feld[+i.slice(1)]?60:70]}if(i==='br')return[...C.BRUECKE,HOCH.br];if(/^s\d/.test(i))return[...C.STOCK[+i[1]],HOCH[i]];const[x,y]=C.BAUTEN[i].p;return[x,y-32,HOCH[i]]}
const netz=(i,l)=>{const o=i==='br'?M.bau('br',l):/^s\d/.test(i)?M.bau('stock',l):M.bau(i,i==='saat'?Math.min(3,l):l);const[x,y]=ort(i);o.position.set(X(x),i==='br'?0:hoehe(x,y),Z(y));o.rotation.y=DREH[i];o.scale.setScalar(GROSS[i]);return o};
let bodenAlt=0;function stellen(neu){for(const i of BAUI){const l=C.stufe(s,i),k=i+l;if(HA[i]&&HA[i].k===k)continue;if(HA[i]||neu)bodenAlt=1;weg(HA[i]);HA[i]=null;if(!l&&i!=='br'&&!(i[0]==='s'&&i!=='saat'&&s.stock[+i[1]-1].l))continue;const o=HA[i]=netz(i,l);o.k=k;o.s0=GROSS[i];if(neu===i)o.neu=T;sz.add(kleid(o))}wildnis(neu);dorf(neu==='dorf');if(bodenAlt&&(neu==='honig'||neu==='saat'))neuBoden();bodenAlt=0}
const WI=C.FELD.map(([x,y],i)=>{const o=M.wild(i);o.position.set(X(x),hoehe(x,y),Z(y));sz.add(kleid(o));return o});
function wildnis(neu){WI.forEach((o,i)=>{const da=!s.feld[i];if(!da&&o.visible){if(neu==='f'+i){if(!o.geht)o.geht=T}else o.visible=false}})}
// Das Dorf: jedes Haus gehört einem zufriedenen Kunden, ältere wachsen mit
const MA=Tal.HAUS.map(([x,y],i)=>{const o=Tal.mauern(i);o.position.set(X(x),hoehe(x,y),Z(y-25));o.scale.setScalar(.95);sz.add(kleid(o));return o});
const DO=[],DF=[0xe9743a,0x3d86b8,0x3f8f6b,0xdd5140,0xa98be0,0xf6a821,0x3d86b8,0xe9743a];
function dorf(neu){const n=C.haeuser(s);MA.forEach((o,i)=>{if(!neu||i<n-1)o.visible=i>=n});for(let i=0;i<n;i++){const l=i===0&&n>7?3:n>i+2?2:1,k=i+'-'+l;if(DO[i]&&DO[i].k===k)continue;const war=!!DO[i];weg(DO[i]);const a=F.dach;F.dach=DF[i];const o=DO[i]=M.bau('haus',l);F.dach=a;const[x,y]=Tal.HAUS[i];o.k=k;o.s0=l===3?.86:.82;o.position.set(X(x),hoehe(x,y),Z(y-25));o.rotation.y=(i%3-1)*.12;o.scale.setScalar(o.s0);if(neu){o.neu=T+(war?.9:.5);if(!war)o.gross=1}sz.add(kleid(o))}}
function federn(o){if(o.y0==null)o.y0=o.position.y;const s0=o.s0;if(o.neu==null){if(o.stups!=null){const u=(T-o.stups)/.5;if(u>=1){o.stups=null;o.scale.setScalar(s0)}else{const q=Math.sin(u*15)*Math.exp(-u*4)*.12;o.scale.set(s0*(1+q),s0*(1-q),s0*(1+q))}}return}
 const u=T-o.neu,f=.3;o.visible=u>0;if(u<=0)return;if(u<f){o.position.y=o.y0+(1-(u/f)*(u/f))*330;o.scale.set(s0*.94,s0*1.1,s0*.94)}else{if(!o.auf){o.auf=1;const p=o.position;staub(p.x,o.y0,p.z+18,22,95);konfetti(p.x,o.y0+70,p.z+30,30);kam.schub=1;Sound.play('bump')}o.position.y=o.y0;const v=u-f,q=Math.cos(v*15)*Math.exp(-v*5)*.34;o.scale.set(s0*(1+q*.62),s0*(1-q),s0*(1+q*.62));if(v>1.4){o.neu=null;o.scale.setScalar(s0)}}}
function bauten(){for(const i of BAUI){const o=HA[i];if(!o)continue;o.visible=true;federn(o);if(geistN&&geistN.i===i)o.visible=false}DO.forEach((o,i)=>{federn(o);if(o.auf||o.neu==null)MA[i].visible=false});WI.forEach(o=>{if(!o.geht)return;const u=(T-o.geht)/.45;if(u>=1){o.geht=0;o.visible=false;staub(o.position.x,o.position.y,o.position.z,14,80);neuBoden()}else o.scale.setScalar(Math.max(.01,(1-u)*(1+1.4*u)))});if(geistN)geistN.position.y=geistN.y0+5+Math.sin(T*4)*4}
function geistZeig(){weg(geistN);geistN=null;if(!geist||geist.b||geist.i[0]==='f')return;const i=geist.i,l=C.stufe(s,i)+1;if(C.kosten(s,i)==null)return;geistN=netz(i,l);geistN.i=i;geistN.y0=geistN.position.y;geistN.traverse(q=>{if(q.isMesh)q.material=q.material===M.glut?geistG:geistM});sz.add(geistN)}
// Goldenes Plus, wo man gerade bauen kann, und der Pfeil, mit dem Rosa auf eine Stelle zeigt
let zeigt=null;
function marken(){plus.an();if(!zug&&wahl===null&&!start&&!(zeigt&&zeigt.pfad))for(const i of C.LISTE.concat('f'+s.feld.findIndex(q=>!q)))if(C.kann(s,i)){const[x,y,h]=ort(i);if(i[0]==='s'&&i!=='saat'&&w.sw[+i[1]]&&w.sw[+i[1]].st==='flug')continue;plus.setz(X(x)+(i[0]==='f'||!C.stufe(s,i)?0:HOCH[i]*.52),hoehe(x,y)+h*(i[0]==='f'?.8:1.02)+6,Z(y)+22,(i[0]==='f'?1.15:.85)*(1+.17*Math.sin(T*4.6)),-.62)}
 plus.aus();pfeil.an();if(zeigt&&!zug&&wahl===null){const z=zeigt;if(z.pfad){const u=Math.min(1,(T*.42%1)*1.25),q=u*(z.pfad.length-1),i=Math.min(z.pfad.length-2,Math.floor(q)),f=q-i,a=z.pfad[i],b=z.pfad[i+1],x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f;pfeil.setz(X(x),hoehe(x,y)+74,Z(y)+10,1.7*Math.min(1,u*8+.05),-.35,0,0)}else pfeil.setz(X(z.x),hoehe(z.x,z.y)+z.h+Math.abs(Math.sin(T*3))*16,Z(z.y)+10,1.75,-.35,0,0)}pfeil.aus()}
function rauch(dt){const n=[HA.honig&&HA.honig.neu==null&&[HA.honig,s.honig>0?-.28*[92,110,132][s.honig-1]:0,96,.5],...DO.map(o=>[o,26,86,1.5])];n.forEach((q,i)=>{if(!q||!q[0])return;const o=q[0];o.ra=(o.ra||zu01())+dt;if(o.ra<q[3])return;o.ra=0;const p=o.position;wurf(1,()=>({x:p.x+q[1]*o.s0,y:p.y+q[2]*o.s0,z:p.z-8,vx:12+zu01()*8,vy:30,vz:-5,r:9,c:0xf6efe8,L:2,wachs:1}))})}
// ---------- Leute: Rosa, die Helfer, Kunden und Dorfbewohner ----------
const KP=[[662,1512],[826,1522],[990,1512]],LE=[],KU=[null,null,null];
function figur(o,x,y,k){o.k0=k||1.2;o.scale.setScalar(o.k0);o.x=x;o.y=y;o.a=0;o.w=1;sz.add(kleid(o));LE.push(o);return o}
const rosa=figur(M.imkerin(F.gruen,{zopf:0xb5652f}),300,1690,1.35);rosa.fest=[[300,1700],[380,1560],[640,1600],[470,1480]];const HE=[];
function leute(){const n=C.helfer(s);if(n>0&&!HE[0])HE[0]=figur(M.imkerin(F.blau,{bart:1}),C.STOCK[0][0]+62,1428,1.25),HE[0].steht=1;if(n>1&&!HE[1])HE[1]=figur(M.imkerin(F.rot,{zopf:0x4a3a38}),C.STOCK[1][0]+62,1444,1.25),HE[1].steht=1;
 const d=Math.min(6,C.haeuser(s)),da=LE.filter(o=>o.dorf).length;for(let i=da;i<d;i++){const o=figur(M.person(i*3%8),Tal.HAUS[i][0]+20,Tal.HAUS[i][1]+14,1.1);o.dorf=1;o.fest=[[Tal.HAUS[i][0]+20,Tal.HAUS[i][1]+14],[545,394],[330,366],[760,372],[640,392]]}}
function kunden(){for(let i=0;i<3;i++){const c=s.kunden[i];if(c&&(!KU[i]||KU[i].c!==c)){const o=KU[i]=figur(M.person(c.p||0),1235,1590+i*40);o.c=c;o.z=KP[i];o.v=230;if(HALT||T<.1){o.x=KP[i][0];o.y=KP[i][1];o.z=null}}else if(!c&&KU[i]){const o=KU[i];KU[i]=null;o.z=[1240,1610];o.v=200;o.geht=1;o.hops=T;o.c=null}}}
function laufen(dt){kunden();for(let i=LE.length;i--;){const o=LE[i];if(o.w>0)o.w-=dt;if(o.hops!=null&&T-o.hops>.8)o.hops=null;const war=!!o.z;if(o.z){const dx=o.z[0]-o.x,dy=o.z[1]-o.y,d=Math.hypot(dx,dy),r=(o.v||34)*dt;o.ziel=Math.atan2(dx,dy*ZS);if(d<=r){[o.x,o.y]=o.z;o.z=null;o.ziel=spr(.25);o.w=2+zu01()*5;if(o.geht){sz.remove(o);o.traverse(q=>q.isMesh&&q.geometry.dispose());LE.splice(i,1);continue}}else{o.x+=dx/d*r;o.y+=dy/d*r}}else if(o.fest&&o.w<=0)o.z=o.fest[Math.floor(zu01()*o.fest.length)].map(v=>v+spr(8));
  let d=(o.ziel||0)-o.a;d=Math.atan2(Math.sin(d),Math.cos(d));o.a+=d*Math.min(1,dt*8);const h=o.hops!=null?Math.abs(Math.sin((T-o.hops)/.8*Math.PI*2))*24:0;o.position.set(X(o.x),hoehe(o.x,o.y)+(war?Math.abs(Math.sin(T*9+i))*4:0)+h,Z(o.y));o.rotation.set(0,o.a,war?Math.sin(T*9+i)*.09:Math.sin(T*2+i)*.02)}}
const SCH=[[330,440],[1010,650],[120,700]].map(([x,y],i)=>{const o=M.schaf();o.scale.setScalar(1.15);o.rotation.y=[.4,2.6,-.5][i];o.position.set(X(x),hoehe(x,y),Z(y));o.x=x;o.y=y;sz.add(kleid(o));return o});
function schafe(){SCH.forEach((o,i)=>{const u=(T*.25+i*.37)%1;o.position.y=hoehe(o.x,o.y)+(u<.12?Math.sin(u/.12*Math.PI)*9:0);o.rotation.x=u>.5&&u<.85?.16:0})}
// ---------- Bilder: Glas mit der Farbe seiner Blumen ----------
const HG={klee:'#ffc6d8',raps:'#ffd83a',korn:'#7d9bf2',lav:'#b88ae8',sonne:'#ff9f2a',apfel:'#ffd9c2',wiese:'#f2b04a'};
const glasBild=(k,leer)=>{const[a,b]=k.split('+'),c=leer?'#d9b98a':HG[a],d=leer?'#d9b98a':HG[b||a];return`<svg viewBox="0 0 60 80" aria-hidden="true"><g stroke="#2b2a63" stroke-width="3.6" stroke-linejoin="round"><path d="M13 20h34q9 4 9 14v32q0 10-10 10H14Q4 76 4 66V34q0-10 9-14z" fill="${c}"/>${b||leer?'':`<path d="M7 50q23-9 46 0" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="4"/>`}${b?`<path d="M4 50q13-8 26 0t26 0v16q0 10-10 10H14Q4 76 4 66z" fill="${d}"/>`:''}<rect x="9" y="5" width="42" height="16" rx="5" fill="${leer?'#c59f6c':'#fffaf0'}"/></g>${leer?'':'<path d="M13 32v14" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>'}</svg>`};
const bild=(n,alt)=>`<img src="${A+n}.webp" alt="${alt||''}">`;
// ---------- Kundenwünsche über den Köpfen ----------
const WU=[0,1,2].map(()=>{const e=document.createElement('div');e.style.display='none';$('leute').append(e);return e});
function wuensche(){KU.forEach((o,i)=>{const e=WU[i],c=o&&o.c,an=c&&!o.z&&!start&&!(geist&&ort(geist.i)[1]>1390&&geist.i==='markt');e.style.display=an?'':'none';if(!an){e.k='';return}const L=zug?w.sw[zug.i].L:null,will=!!(L&&L.length>2&&C.sorte(L)===c.k),k=c.k+c.h+will;if(e.k!==k){e.k=k;e.className=will?'will':'';e.innerHTML=`<i>${c.k.split('+').map(b=>bild(b,C.BLUMEN[b].n)).join('')}</i>${c.h}/${c.n}`;e.bx=0}if(!e.bx||e.vw!==VW){e.vw=VW;e.bx=e.offsetWidth;e.by=e.offsetHeight}const p=px(o.x,o.y,72);e.style.transform=`translate(${Math.max(3,Math.min(VW-e.bx-3,p.x-e.bx/2)).toFixed(1)}px,${(p.y-e.by-7).toFixed(1)}px)`})}
// ---------- Nächstes Ziel und Ladung ----------
const NAME=i=>i==='br'?C.BR.n:i[0]==='f'?'Neue Wiese':/^s\d/.test(i)?'Bienenstock':C.BAUTEN[i].n,BILD=(i,l)=>i==='br'?'bruecke':i[0]==='f'?'wiese':/^s\d/.test(i)?'stock'+l:i==='haus'?(l===2?'karl':'mina'):i+(i==='saat'?Math.min(3,l):l);
let zk='';function zielZeig(){const z=C.ziel(s),e=$('ziel');e.hidden=!z||wahl!==null||!s.fluege;if(!z)return;const ok=C.kann(s,z.i),k=z.i+z.l+(ok?'ok':Math.ceil(z.c-s.t));if(k===zk)return;zk=k;e.classList.toggle('bereit',ok);e.setAttribute('aria-label',NAME(z.i));e.innerHTML=bild(BILD(z.i,z.l))+(ok?NAME(z.i):`noch <span>${fmt(Math.ceil(z.c-s.t))}${bild('taler')}</span>`)}
$('ziel').onclick=()=>{const z=C.ziel(s);if(z)auswahl(z.i)};
let kbn=-1;function regalKnopf(){const n=Object.keys(s.entd).length;$('kb').hidden=!n||wahl!==null;if(n===kbn)return;if(kbn>=0){$('kb').classList.remove('pop');void $('kb').offsetWidth;$('kb').classList.add('pop')}kbn=n;$('kb').innerHTML=glasBild('klee+sonne')+n+'/'+C.SORTEN.length}
let fpos=null;function fangZeig(){const f=$('fang');if(!zug){f.hidden=true;return}const q=w.sw[zug.i],L=q.L,c=C.cap(s,zug.i),k=L.join()+c;if(f.k!==k){f.k=k;const z={};for(const b of L)z[b]=(z[b]||0)+1;const so=L.length>2?C.sorte(L):null;f.innerHTML=(L.length?Object.entries(z).map(([b,n])=>`${bild(b)}${b==='gold'?'':n}`).join('&nbsp;'):'')+`<span class="k">${L.filter(x=>x!=='gold').length}/${c}</span>`+(so?`<b>${C.sname(so)}</b>`:'')}
 f.hidden=false;const p=px(q.x,q.y,120),W=f.offsetWidth;f.style.transform=`translate(${Math.max(6,Math.min(VW-W-6,p.x-W/2))}px,${Math.max(60,p.y-50)}px)`}
// ---------- Kopfzeile und fliegende Beute ----------
let hat=-1;function kopf(){const n=Math.floor(s.t);if(n!==hat){const e=$('ht');if(hat>=0&&n>hat+2){e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')}hat=n;e.lastElementChild.textContent=fmt(n)}zielZeig();regalKnopf();wuensche();fangZeig()}
const bogen=(e,a,b,h,ms,v,s1)=>{$('flug').append(e);const K=[];for(let i=0;i<=8;i++){const u=i/8,q=u*u*(3-2*u);K.push({transform:`translate(${a.x+(b.x-a.x)*q-17}px,${a.y+(b.y-a.y)*q-17-Math.sin(u*Math.PI)*h}px) scale(${1+(s1-1)*u})`})}e.style.transform='translate(-99px,-99px)';e.animate(K,{duration:ms,delay:v,fill:'backwards'}).onfinish=()=>e.remove()};
const img=b=>{const e=new Image();e.src=A+b+'.webp';return e},glasEl=k=>{const e=document.createElement('div');e.style.width='34px';e.innerHTML=glasBild(k);return e};
function fliegt(b,a,ziel,n,v){const r=$(ziel).firstElementChild.getBoundingClientRect(),z={x:r.left+r.width/2,y:r.top+r.height/2};for(let i=0;i<Math.min(n,8);i++)bogen(img(b),{x:a.x+(i%3-1)*18,y:a.y+(i%2)*10},z,60,760,v+i*65,.8)}
function ruf(txt,a,ms,gr,html){const e=document.createElement('b');if(gr)e.style.fontSize=gr+'px';if(html)e.innerHTML=html;else e.textContent=txt;$('flug').append(e);const x=Math.max(10+e.offsetWidth/2,Math.min(VW-10-e.offsetWidth/2,a.x)),t=(y,k)=>`translate(${x}px,${a.y+y}px) translate(-50%,-50%) scale(${k})`;e.animate([{transform:t(0,.4),opacity:0},{transform:t(-16,1.2),opacity:1,offset:.16},{transform:t(-22,1),opacity:1,offset:.3},{transform:t(-34,1),opacity:1,offset:.75},{transform:t(-52,.95),opacity:0}],{duration:ms||1500}).onfinish=()=>e.remove()}
// ---------- Fenster: bauen, ausbauen, säen ----------
const preis=c=>`<span class="${s.t>=c?'':'fehlt'}">${bild('taler')}${fmt(c)}</span>`;
function zu(){wahl=null;geist=null;geistZeig();$('wahl').hidden=true}
const PFEIL='<svg class="pf" viewBox="0 0 34 26" aria-label="danach"><path d="M2 9h15V2l15 11-15 11v-7H2z" fill="#ffc93c" stroke="#2b2a63" stroke-width="2.6" stroke-linejoin="round"/></svg>';
function vergleich(o){const neu=o.n!=null,z=(v,c)=>o.art==='blumen'?`<span class="see ${c}">${v.map(b=>bild(b,C.BLUMEN[b].n)).join('')}</span>`:`<span class="${c}">${o.art==='taler'?(Math.round(v*10)/10).toLocaleString('de-DE'):v}${bild(o.art==='taler'?'taler':o.art==='kunden'?'kunde':'klee')}</span>`;return`<p>${o.t}</p><div class="vgl">${z(o.a,neu?'':'dann')}${neu?PFEIL+z(o.n,'dann'):''}</div>`}
const zeig=(id,html)=>{const e=$(id);e.hidden=!html;if(html)e.innerHTML=html};
function auswahl(i){if(start)return;Sound.play('tap');wahl=i;geist={i};if(HA[i]&&HA[i].neu==null)HA[i].stups=T;$('wahl').hidden=false;zeig('wie');zeig('mehr');$('reihe').innerHTML='';$('reihe').style.display='none';$('reihe').className='';$('tun').hidden=false;
 const f=i[0]==='f'?+i.slice(1):-1;if(f>=0&&s.feld[f]){saeWahl(f);return}
 const l=C.stufe(s,i),c=C.kosten(s,i),n=C.nutzen(s,i);$('was').textContent=NAME(i);
 if(i==='br')zeig('wie',s.bruecke?'Führt zu den Wiesen am Dorf.':'Führt zu fünf neuen Wiesen.');
 else if(f>=0)zeig('wie',`Platz für neue Blumen ${C.BODEN[C.FELD[f][2]]}.`);
 else if(i==='haus'){if(c==null)zeig('wie','Hier wohnst du mit Karl und Mina.');else{$('reihe').className='bild';$('reihe').style.display='';$('reihe').innerHTML=`<button class="an" tabindex="-1">${bild(l===1?'karl':'mina')}</button>`;$('was').textContent=l===1?'Karl zieht ein':'Mina zieht ein';zeig('wie',`Fliegt mit ${l===1?'dem ersten':'dem zweiten'} Schwarm deinen letzten Flug nach.`)}}
 else if(i==='saat'&&!l){zeig('wie','Hier ziehst du neue Blumen.');zeig('mehr',vergleich(n))}
 else if(l)zeig('mehr',vergleich(n));else zeig('wie',/^s\d/.test(i)?'Ein weiterer Schwarm zieht ein.':C.BAUTEN[i].was);
 geist.c=c;$('tun').hidden=c==null;geistZeig();knopf(true);platz()}
function saeWahl(f){const q=s.feld[f],L=C.blumen(s);$('reihe').style.display='';for(const b of L){const e=document.createElement('button');e.innerHTML=bild(b,C.BLUMEN[b].n);e.dataset.b=b;e.onclick=()=>{Sound.play('tap');nimm(f,b)};$('reihe').append(e)}
 const wunsch=s.kunden.filter(Boolean).flatMap(c=>c.k.split('+')).find(b=>!s.feld.some(q=>q&&q.b===b)&&L.includes(b));nimm(f,!q.b&&s.fluege<4&&L.includes('raps')?'raps':wunsch||L.find(b=>b!==q.b&&C.liebt(f,b))||L.find(b=>b!==q.b))}
function nimm(f,b){geist={i:'f'+f,b,c:C.saeKosten(s,f,b)};const li=C.liebt(f,b),da=s.feld[f].b===b;$('was').textContent=C.BLUMEN[b].n;zeig('mehr',`<p>${li?`Wächst ${C.BODEN[C.FELD[f][2]]} besonders dicht`:`Wächst ${C.BODEN[C.BLUMEN[b].mag]} dichter`}</p><div class="vgl"><span class="${li?'dann':''}">${C.plaetze(f,b).length}${bild(b)}</span></div>`);geist.da=da;knopf(true);platz()}
let kz='';function knopf(neu){if(!geist)return;const c=geist.c,ok=c!=null&&s.t>=c&&!geist.da,z=ok+'|'+c;if(z===kz&&!neu)return;kz=z;const e=$('tun');e.disabled=!ok;e.innerHTML=geist.da?'<b>Wächst hier schon</b>':(ok?`<b>${geist.b?'Säen':geist.i==='haus'?'Einladen':geist.i[0]==='f'?'Anlegen':'Bauen'}</b>`:'')+(c!=null?preis(c):'');for(const q of $('reihe').children)if(q.dataset.b){q.classList.toggle('an',q.dataset.b===geist.b);q.classList.toggle('geht',s.t>=C.BLUMEN[q.dataset.b].c)}}
$('tun').onclick=()=>{const g=geist;if(!g)return;const i=g.i,f=i[0]==='f'?+i.slice(1):-1;
 if(g.b){if(!C.saeen(s,w,f,g.b))return;zu();s.feld[f].roh=1;neuBoden();const[x,y]=C.FELD[f];staub(X(x),hoehe(x,y),Z(y),12,80,0xb98a5c);Sound.play('bump',{rate:1.2});tippWeg('sae');kopf();anleitung();return}
 if(!C.bau(s,i))return;zu();stellen(i);if(/^s\d/.test(i)&&C.stufe(s,i)===1)C.schwarm(w,+i[1]);if(f<0)Sound.play(i==='br'?'win':'ding');else Sound.play('whoosh');if(i==='br')neuBoden();leute();if(i==='haus'){const o=HE[s.haus-2];if(o)o.hops=T+.4}tippWeg('bau');store();kopf()};
// ---------- Säen: der Finger zieht über die Erde ----------
const rohDa=()=>s.feld.findIndex(q=>q&&q.roh);
function saePunkt(p){let n=0;s.feld.forEach((q,f)=>{if(!q||!q.roh)return;for(const b of w.feld[f])if(b.z<0&&C.dist(b.x,b.y,p[0],p[1])<46){b.z=0;b.jung=1;b.stups=T;n++;const x=X(b.x),z=Z(b.y),h=hoehe(b.x,b.y);wurf(5,()=>({x:x+spr(10),y:h+30,z:z+spr(8),vx:spr(50),vy:60+zu01()*50,vz:spr(40),g:300,r:3.4,c:FARBE[b.b],L:.6}));Sound.play('pop',{rate:.9+w.feld[f].filter(b=>b.z>=0).length*.07})}
  if(w.feld[f].every(b=>b.z>=0)){delete q.roh;neuBoden();tippWeg('zieh');store()}})}
// ---------- Finger: ziehen führt einen Schwarm oder sät, tippen baut ----------
let tip=null;const nah=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y),HEB=e=>e.pointerType==='mouse'?0:Math.min(54,VH*.065);
const frei=q=>q&&(q.st==='da'||q.st==='heim'&&q.L.length<C.cap(s,q.i)||q.st==='flug'&&q.auto);
function greif(){// erst der angetippte, dann der größte bereite Schwarm, zuletzt einer der Helfer
 let b=null,bw=-1e9;w.sw.forEach(q=>{if(!frei(q))return;const d=Math.min(nah(px(q.x,q.y,50),tip.a),nah(px(...C.STOCK[q.i],40),tip.a)),v=(d<54?1000-d:0)+(q.st==='da'?100:0)+C.cap(s,q.i)-(q.i<C.helfer(s)?60:0);if(v>bw){bw=v;b=q}});
 if(!b||!C.start(s,w,b.i))return false;zug={i:b.i};Sound.play('launch',{rate:1.5});return true}
cv.addEventListener('pointerdown',e=>{if(start||tip||e.button>0)return;const q={x:e.clientX,y:e.clientY},p=karte(q.x,q.y);tip={id:e.pointerId,a:q,q,p,hebt:HEB(e)};tip.sae=s.feld.some((f,i)=>f&&f.roh&&Math.hypot((p[0]-C.FELD[i][0])/C.RX,(p[1]-C.FELD[i][1])/C.RY)<1.35);if(tip.sae&&wahl===null)saePunkt(p);try{cv.setPointerCapture(e.pointerId)}catch(x){}});
cv.addEventListener('pointermove',e=>{if(!tip||e.pointerId!==tip.id)return;tip.q={x:e.clientX,y:e.clientY};if(!tip.zieht){if(nah(tip.q,tip.a)<9)return;tip.zieht=1;if(wahl!==null)zu()}if(tip.sae)saePunkt(karte(e.clientX,e.clientY))});
function fuehre(){if(!tip||!tip.zieht||tip.sae)return;if(!zug){if(tip.satt||!greif())return}const q=w.sw[zug.i];if(q.st!=='flug'){zug=null;tip.satt=1;return}const p=karte(tip.q.x,tip.q.y-tip.hebt);C.lenke(w,zug.i,p[0],p[1])}
function ende(e){if(!tip||e.pointerId!==tip.id)return;const t=tip;tip=null;if(zug){C.heim(w,zug.i);zug=null;return}if(e.type!=='pointerup'||t.zieht||t.sae)return;
 const q=t.a,p=t.p;let best=null,bd=1e9;for(const i of C.LISTE){const da=C.stufe(s,i)>0,c=C.kosten(s,i);if(!da&&c==null)continue;const[x,y,h]=ort(i),b=i==='br'?46:i[0]==='s'&&i!=='saat'?38:62,a=px(x-b,y+26,0),z=px(x+b,y-20,da?h:h*.7);if(q.x>a.x&&q.x<z.x&&q.y<a.y&&q.y>z.y){const d=nah(q,px(x,y,h*.4));if(d<bd){bd=d;best=i}}}
 if(!best)C.FELD.forEach(([a,b],i)=>{if(Math.hypot((p[0]-a)/C.RX,(p[1]-b)/C.RY)<1.12&&(s.feld[i]||C.frei(s,i)))best='f'+i});
 if(best){if(wahl===best)zu();else auswahl(best);return}if(wahl!==null){zu();return}
 for(const o of LE)if(nah(px(o.x,o.y,30),q)<28){o.hops=T;Sound.play('pop',{rate:1.4});return}for(const o of SCH)if(nah(px(o.x,o.y,20),q)<28){Sound.play('pop',{rate:.6});wurf(4,()=>({x:o.position.x+spr(10),y:40,z:o.position.z,vx:spr(40),vy:60,g:120,r:5,c:0xffffff,L:.8}));return}}
cv.addEventListener('pointerup',ende);cv.addEventListener('pointercancel',ende);
// ---------- Ablauf ----------
function ereignisse(){for(const v of w.ev){const hand=!v.auto;if(v.e==='nimm'){const x=X(v.x),z=Z(v.y),h=hoehe(v.x,v.y),b=w.feld.flat().find(b=>b.x===v.x&&b.y===v.y);if(b)b.stups=T;wurf(7,()=>({x:x+spr(8),y:h+34,z:z+spr(8),vx:spr(90),vy:90+zu01()*80,vz:spr(70),g:330,r:3.4+zu01()*2.4,c:FARBE[v.b],L:.7}));if(hand)Sound.play('pop',{rate:.8+v.n*.06})}
  else if(v.e==='gold'){if(hand){Sound.play('ding',{rate:1.3});ruf('×2',px(v.x,v.y,90),1200)}konfetti(X(v.x),hoehe(v.x,v.y)+60,Z(v.y),14)}
  else if(v.e==='voll'){if(hand)Sound.play('ding',{rate:1.1})}
  else if(v.e==='wespe'){Sound.play('bump',{rate:1.4});const a=px(v.x,v.y,80);ruf('−'+v.n,a,1100);wurf(10,()=>({x:X(v.x),y:hoehe(v.x,v.y)+60,z:Z(v.y),vx:spr(150),vy:60+zu01()*90,vz:spr(120),g:260,r:5,c:0xffc62e,L:.7}));sag('wespe',()=>({x:v.x,y:v.y,h:-900}),'Wespen naschen Nektar. Flieg um sie herum.',6)}
  else if(v.e==='heim'){const[hx,hy]=C.STOCK[v.i],a=px(hx,hy,80);if(HA['s'+v.i])HA['s'+v.i].stups=T;if(document.hidden)continue;if(v.gk&&KU[v.kunde]){const z=px(KU[v.kunde].x,KU[v.kunde].y,50);for(let i=0;i<v.gk;i++)bogen(glasEl(v.k),a,z,70,800,i*130,1);KU[v.kunde].hops=T+.8}if(v.t>0){ruf('+'+fmt(v.t),{x:a.x,y:a.y-6},1500,hand?0:19);fliegt('taler',a,'ht',hand?Math.min(7,v.n):2,150)}
   if(hand){Sound.play(v.k==='wiese'||v.n<3?'cork':'ding');if(v.neu){entdeckt(v.k);if(C.PAAR[v.k])tippWeg('misch')}tippWeg('flug');store()}}
  else if(v.e==='neukunde')Sound.play('tap',{rate:.8});
  else if(v.e==='kunde'){const p=KP[v.p],a=px(p[0],p[1],90);konfetti(X(p[0]),80,Z(p[1]),28);Sound.play('win');if(!document.hidden){fliegt('taler',a,'ht',8,150);ruf('+'+fmt(v.t),a,2200)}if(v.haus){leute();dorf(true);neuBoden()}store()}}w.ev.length=0}
function entdeckt(k){const a={x:VW/2,y:VH*.36},r=$('kb').getBoundingClientRect();ruf('',a,2300,25,`<span style="display:inline-block;width:64px;vertical-align:middle">${glasBild(k)}</span> ${C.sname(k)}`);setTimeout(()=>{if(!document.hidden&&r)bogen(glasEl(k),{x:a.x-60,y:a.y-30},{x:VW-90,y:88},40,600,0,.8)},1700)}
// ---------- Rosa führt durch die ersten Minuten. Was sie schon gesagt hat, steht im Spielstand ----------
let tk=null;const sag=(k,wo,text,dauer,id,knopfId)=>{if((s.tips=s.tips||{})[k]||tk&&tk.k!==k)return false;s.tips[k]=1;tk={k,wo,id:id||k,t0:T,dauer,kn:knopfId};$('tipp').lastElementChild.textContent=text;if(knopfId)$(knopfId).classList.add('puls');return true};
function tippWeg(id){if(!tk||id&&tk.id!==id)return;if(tk.kn)$(tk.kn).classList.remove('puls');tk=null;zeigt=null}
function tippBild(){if(tk&&tk.dauer&&T-tk.t0>tk.dauer)tippWeg();const an=!!tk&&wahl===null&&!start&&$('regal').hidden&&$('anfang').hidden;if($('tipp').hidden===an)$('tipp').hidden=!an;zeigt=an&&tk.wo?tk.wo():null}
function anleitung(){if(start||ruhe>.05||tk||zug||kam.auf>0||wahl!==null||!$('anfang').hidden||!$('regal').hidden)return;const t=s.tips;
 if(!s.fluege){if(!t.los){$('anfang').hidden=false;wolke($('anfang').offsetWidth,$('anfang').offsetHeight,'wolke2');return}const[a,b]=C.STOCK[0];delete t.flug;sag('flug',()=>w.sw[0].st==='da'?{pfad:[[a,b],[215,1270],[268,1165],[330,1158],[395,1170],[380,1215],[300,1220]]}:null,'Führ die Bienen mit dem Finger durch den Klee.');return}
 const r=rohDa(),F0=f=>C.FELD[f];if(r>=0){const[x,y]=F0(r);delete t.zieh;sag('zieh',()=>({pfad:[[x-75,y-28],[x+60,y-34],[x+70,y],[x-70,y+4],[x-50,y+34],[x+60,y+34]]}),'Zieh mit dem Finger über die Erde.');return}
 const c0=s.kunden.find(Boolean);if(c0&&sag('kunde',()=>KU[0]&&!KU[0].z?{x:KP[0][0],y:KP[0][1],h:150}:null,'Ein Kunde! Über seinem Kopf siehst du, welchen Honig er möchte.',7))return;
 const leer=s.feld.findIndex(q=>q&&!q.b);if(leer>=0&&s.t>=C.BLUMEN.raps.c&&s.fluege<9){const[x,y]=F0(leer);if(sag('sae',()=>({x,y,h:50}),'Hier ist Platz für neue Blumen. Tippe auf die Erde.'))return}
 const paar=s.kunden.find(c=>c&&c.k.includes('+')&&c.k.split('+').every(b=>s.feld.some(q=>q&&q.b===b)));if(paar&&sag('misch',()=>{const[A,B]=paar.k.split('+').map(b=>C.FELD[s.feld.findIndex(q=>q&&q.b===b)]);return w.sw[0].st==='da'?{pfad:[C.STOCK[0],[A[0]-60,A[1]+48],[A[0]+20,A[1]+52],[(A[0]+B[0])/2,(A[1]+B[1])/2+52],[B[0]-40,B[1]+40],[B[0]+50,B[1]+40]]}:null},'Nimm ein paar Blüten von beiden Blumen. Das gibt eine neue Honigsorte.',0))return;
 const z=C.ziel(s);if(z&&C.kann(s,z.i)&&s.bed>0&&sag('bau',null,'Hier oben steht, was wir als Nächstes bauen. Tippe darauf.',0,'bau','ziel'))return;
 if(Object.keys(s.entd).length>2&&sag('regal',null,'In deinem Regal steht jede Honigsorte, die du gefunden hast.',8,'regal','kb'))return;
 if(C.haeuser(s)>1&&sag('dorf',()=>({x:Tal.HAUS[1][0],y:Tal.HAUS[1][1],h:110}),'Zufriedene Kunden ziehen ins Dorf. Jedes Haus macht deinen Honig wertvoller.',9))return;
 if(w.gold&&sag('gold',()=>w.gold?{x:w.gold.b.x,y:w.gold.b.y,h:110}:null,'Eine goldene Blüte! Sie verdoppelt, was der Flug bringt.',9))return;
 if(s.haus>1&&s.stock[0].P&&sag('karl',()=>({x:HE[0].x,y:HE[0].y,h:80}),'Karl fliegt deinen letzten Flug nach. Kunden bedienst du selbst.',9))return}
$('los').onclick=()=>{Sound.play('tap');$('anfang').hidden=true;s.tips.los=1;rosa.hops=T;anleitung()};
// ---------- Honigregal ----------
function regalAuf(){zu();Sound.play('tap');tippWeg('regal');const da=C.blumen(s);$('brett').innerHTML=C.SORTEN.map(k=>{const B=k.split('+'),auf=!!s.entd[k],kennt=B.every(b=>da.includes(b));return`<div>${glasBild(k,!auf)}<div class="bo"></div><span>${auf?C.sname(k).replace('blumenhonig','blumen&shy;honig').replace('blütenhonig','blüten&shy;honig'):kennt?B.map(b=>bild(b,C.BLUMEN[b].n)).join(''):'?'}</span></div>`}).join('');$('regal').scrollTop=0;$('regal').hidden=false}
function regalZu(){$('regal').hidden=true;last=performance.now();Sound.play('tap')}
$('kb').onclick=regalAuf;
// ---------- Startbild: das eigene Tal, weiterspielen oder von vorn ----------
function startZeig(){zu();store();start=true;$('sw').hidden=false;$('sf').hidden=true;$('start').hidden=false}
$('weiter').onclick=()=>{Sound.play('launch',{rate:.8});start=false;$('start').hidden=true};
$('vorn').onclick=()=>{Sound.play('tap');$('sw').hidden=true;$('sf').hidden=false};$('nein').onclick=()=>{Sound.play('tap');$('sw').hidden=false;$('sf').hidden=true};
$('ja').onclick=()=>{fort=1;Sound.play('launch',{rate:.7});localStorage.removeItem(KEY);ss.setItem('b3d','vorn');$('lade').classList.remove('weg');$('lade').style.zIndex=9;setTimeout(()=>location.reload(),650)};
addEventListener('hashchange',()=>{store();fort=1;location.reload()});addEventListener('pageshow',e=>{if(e.persisted&&location.hash.includes('neu'))location.reload()});
let last=0,takt=0,sek=0,nt=0;
function schritt(dt){T+=dt;ruhe+=((start?1:0)-ruhe)*Math.min(1,dt*(start?3:2.6));if(!start&&ruhe<.002)ruhe=0;fuehre();w.halt=!!zug;if($('anfang').hidden)C.tick(s,w,dt);ereignisse();laufen(dt);schwaerme(dt);teilchen(dt);rauch(dt);if(kam.auf>0)kam.auf=Math.max(0,kam.auf-dt/2.4);kam.schub*=Math.exp(-dt*5);
 if((sek+=dt)>.5){sek=0;knopf();anleitung();if(++nt%16===0)store()}}
function zeichne(){takt++;const e=kam.auf*kam.auf*kam.auf;kamera(kam.d*(1+e*.4-kam.schub*.02),kam.z-e*420+Math.sin(T*46)*kam.schub*5);welt.uT.value=T;bauten();wiesen();faltern();schafe();tippBild();marken();if(takt%STUFEN[st][2]===0||takt<3)rd.shadowMap.needsUpdate=true;rd.render(sz,cam);kopf()}
function lauf(t){if(fort)return;requestAnimationFrame(lauf);const ms=t-last,dt=Math.min(.1,ms/1000||0);last=t;if(document.hidden||!$('regal').hidden)return;schritt(dt);zeichne();tempo(ms)}
addEventListener('resize',layout);document.addEventListener('visibilitychange',()=>{warm=mess=mz=0;if(document.hidden)store();else{const z=C.weg(s,(Date.now()-s.at)/1000);if(z)heim(z);s.at=Date.now();last=performance.now()}});addEventListener('pagehide',store);
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();store()});cv.addEventListener('webglcontextrestored',()=>location.reload());
function heim(z){setTimeout(()=>{const a={x:VW/2,y:VH*.46};ruf('Karl war fleißig',a,2600);fliegt('taler',{x:a.x,y:a.y+40},'ht',8,500);ruf('+'+fmt(z),{x:a.x,y:a.y+50},2600)},900)}
$('back').onclick=()=>{if(!$('regal').hidden){regalZu();return}if(!start&&s.fluege){Sound.play('tap');startZeig();return}store();location.href='../index.html'};Sound.button($('snd'));
if(HALT)kam.auf=0;else kam.auf=start?0:s.fluege?.45:1;if(start){ruhe=1;$('start').hidden=false}
layout();if(VW>VH*.8){sz.add(Tal.wald(1));Object.assign(sonne.shadow.camera,{left:-1700,right:1700});sonne.shadow.camera.updateProjectionMatrix()}stellen();leute();kleid(sz);schritt(0);zeichne();requestAnimationFrame(()=>$('lade').classList.add('weg'));if(zuhause)heim(zuhause);
if(TEST)window.__b={C,M,get s(){return s},get w(){return w},rd,sz,cam,schritt,zeichne,px,ort,layout,auswahl,nimm,zu,karte,kleid,get zug(){return zug},get stufe(){return st},startZeig,regalAuf,regalZu,setz(o){Object.assign(s,o);w=C.welt(s);stellen();leute();neuBoden();DO.forEach(o=>o.neu=null)}};
if(!HALT)requestAnimationFrame(lauf);
}
