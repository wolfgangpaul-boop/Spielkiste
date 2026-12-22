// Bienenhof in 3D: Szene, Bedienung und Fenster. Regeln in bienen3d-core.js, Modelle in bienen3d-modelle.js, Tal in bienen3d-welt.js
{
document.documentElement.classList.remove('pcwide');document.documentElement.dataset.skin='bienen';
const T3=THREE,C=BienenCore,M=BM,F=M.F,{hoehe}=Tal,$=id=>document.getElementById(id),cv=$('cv'),A='../art/bienen3d/',s=window.STAND;
const KEY='spielkiste.bienen3d',TEST=location.hash.includes('test'),HALT=location.hash.includes('halt'),ss=sessionStorage;
const gleich=!!ss.getItem('b3d');ss.removeItem('b3d');let fort=0,T=0,start=!gleich&&s.schub>0&&!HALT;
const store=()=>{if(fort)return;s.at=Date.now();try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}};
// ---------- Szene: eine Sonne für alles ----------
const rd=new T3.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});rd.toneMapping=T3.NeutralToneMapping;rd.toneMappingExposure=1.04;rd.shadowMap.enabled=true;rd.shadowMap.type=T3.PCFShadowMap;rd.shadowMap.autoUpdate=false;
const sz=new T3.Scene(),LUFT=0xbfe0c4;sz.background=new T3.Color(LUFT);sz.fog=new T3.Fog(LUFT,4200,8200);
const cam=new T3.PerspectiveCamera(24,1,300,11000);
const sonne=new T3.DirectionalLight(0xffeccb,3.05);sonne.position.set(-900,1500,760);sonne.target.position.set(0,0,0);sonne.castShadow=true;Object.assign(sonne.shadow.camera,{left:-860,right:860,top:1050,bottom:-1050,near:100,far:4400});sonne.shadow.bias=-.0006;sonne.shadow.normalBias=2.2;sonne.shadow.radius=2.5;
const himmel=new T3.HemisphereLight(0xd4e8ff,0xe0bf96,1.75);sz.add(sonne,sonne.target,himmel);
const welt=Tal.bau(s,sz);
// ---------- Comic-Look: farbige Konturen um alle Teile ----------
const TC=new T3.MeshToonMaterial({color:0xffffff,emissive:0x222222,gradientMap:M.stufen}),KONT=new Map([[M.mat,M.konturMat()],[TC,M.konturMat({vc:false,f:0x8d7f9c,m:.55,d:.5})]]);
const linie=()=>st<3;
function kleid(o){const L=[];o.traverse(q=>q.isMesh&&!q.userData.kontur&&!q.userData.ohne&&L.push(q));for(const q of L){const k=q.children.find(c=>c.userData.kontur),m=KONT.get(q.material);if(linie()&&m&&!k){M.kante(q.geometry);let c;if(q.isInstancedMesh){c=new T3.InstancedMesh(q.geometry,m,1);c.instanceMatrix=q.instanceMatrix;c.instanceColor=q.instanceColor;c.count=q.count}else{let g=q.geometry;if(q.userData.kn!=null){if(!q.userData.kn)continue;g=new T3.BufferGeometry();for(const a in q.geometry.attributes)g.setAttribute(a,q.geometry.attributes[a]);g.setDrawRange(0,q.userData.kn);g.boundingSphere=q.geometry.boundingSphere}c=new T3.Mesh(g,m)}c.frustumCulled=q.frustumCulled;c.userData.kontur=1;q.add(c)}else if(k)k.visible=linie()}return o}
// ---------- Tempo: läuft das Gerät nicht flüssig, sinken Auflösung und Schatten stufenweise ----------
const STUFEN=[[2,2048,2],[1.6,1536,2],[1.25,1024,3],[1,1024,4]];let st=/Android/.test(navigator.userAgent)?1:0;try{const o=JSON.parse(localStorage.getItem(KEY+'.stufe'));if(o&&Date.now()-o.t<12096e5)st=Math.max(st,Math.min(3,o.st))}catch(e){}
let VW=1,VH=1,offen=null;const guete=()=>{const g=STUFEN[st];M.strich.value.set(2.7/VW,2.7/VH).multiplyScalar(VW>900?1.05:.95);rd.setPixelRatio(Math.min(g[0],devicePixelRatio||1));rd.setSize(VW,VH,false);if(sonne.shadow.mapSize.x!==g[1]){sonne.shadow.mapSize.set(g[1],g[1]);if(sonne.shadow.map){sonne.shadow.map.dispose();sonne.shadow.map=null}}rd.shadowMap.needsUpdate=true};
let mess=0,mz=0,warm=0;function tempo(ms){if(HALT||ms>250)return;if(++warm<60)return;mess+=ms;if(++mz<100)return;const d=mess/mz;mess=mz=0;if(d>25&&st<3){st++;warm=0;try{localStorage.setItem(KEY+'.stufe',JSON.stringify({st,t:Date.now()}))}catch(e){}guete();if(st===3)kleid(sz)}}

// ---------- Kamera: zeigt, was schon offen ist, und geht mit dem Tal auf. Bei vollem Tal ist alles bis zum Waldtor im Bild ----------
const NEIG=52*Math.PI/180;let ruhe=0;const kam={x:0,z:0,d:3000,zx:0,zz:0,zd:3000,auf:1},v3=new T3.Vector3();
function kamera(d,x,z){const n=NEIG-ruhe*.2,u=Math.sin(T*.13)*130*ruhe;d*=1-ruhe*.05;z-=ruhe*60;cam.position.set(x+u*2,Math.sin(n)*d,z+Math.cos(n)*d);cam.lookAt(x+u*.4,ruhe*60,z);cam.updateMatrixWorld()}
const px=(x,y,h)=>{v3.set(x,hoehe(x,y)+(h||0),y).project(cam);return{x:(v3.x+1)/2*VW,y:(1-v3.y)/2*VH}};
function rahmen(){let a=1e9,b=-1e9,c=1e9,d=-1e9,n=0;C.FELD.forEach((f,i)=>{if(s.feld[i]){n++;a=Math.min(a,f.x);b=Math.max(b,f.x);c=Math.min(c,f.y);d=Math.max(d,f.y)}});if(waldblick)return[-260,440,-960,-420];const m=150;let R=[Math.max(-485,a-m),Math.min(515,b+m),Math.max(-740,c-190),Math.min(755,d+120)];if(R[1]-R[0]<640){const q=(640-R[1]+R[0])/2;R[0]-=q;R[1]+=q;if(R[0]<-485){R[1]+=-485-R[0];R[0]=-485}if(R[1]>515){R[0]-=R[1]-515;R[1]=515}}return n>24||start?[-485,515,-740,755]:R}
let waldblick=0;
function blick(gleich){const r0=ruhe,R=rahmen(),cx=(R[0]+R[1])/2,ob=112,un=VH-$('beet').offsetHeight-14;ruhe=0;const zf=d=>{let a=-2200,b=2200;for(let i=0;i<22;i++){const m=(a+b)/2;kamera(d,cx,m);if(px(cx,R[3]).y>un)a=m;else b=m}return b};let a=700,b=9000;for(let i=0;i<20;i++){const d=(a+b)/2;kamera(d,cx,zf(d));if(px(R[1],R[3]-150).x<=VW&&px(R[0],R[3]-150).x>=0&&px(cx,R[2]).y>=ob)b=d;else a=d}
 // Ist seitlich Luft, sitzt das Tal mittig zwischen den Leisten
 let z=zf(b);kamera(b,cx,z);const frei=px(cx,R[2]).y-ob;if(frei>0){let lo=z,hi=z+1500;for(let i=0;i<20;i++){const m=(lo+hi)/2;kamera(b,cx,m);if(px(cx,R[2]).y-ob>frei*.5)lo=m;else hi=m}z=lo}
 kam.zd=b;kam.zx=cx;kam.zz=z;if(gleich){kam.d=b;kam.x=cx;kam.z=z}ruhe=r0;kamera(kam.d,kam.x,kam.z)}
function layout(){VW=innerWidth;VH=innerHeight;cam.aspect=VW/VH;cam.near=300;cam.far=14000;cam.updateProjectionMatrix();guete();blick(1);cam.near=Math.max(100,kam.zd*.25);cam.far=9500;sz.fog.near=5200;sz.fog.far=9200;cam.updateProjectionMatrix();if(offen)platz()}
// Die Menüwolke: Ballen rund um den Inhalt, erst Kontur, dann Schattenton, dann Creme etwas höher
function wolke(W,H,id){id=id||'wolke';const K=[];let q=W*7+H;const z=()=>(q=q*16807%2147483647)/2147483647,nx=Math.round(W/58),ny=Math.max(2,Math.round(H/58));for(let i=0;i<=nx;i++)for(const u of[0,1])K.push([24+(W-48)*i/nx,u?H-24:24,(i===0||i===nx?25:29)+z()*6]);for(let j=1;j<ny;j++)for(const u of[0,1])K.push([u?W-24:24,24+(H-48)*j/ny,27+z()*7]);
 const B=d=>K.map(([x,y,r])=>`<circle cx="${x.toFixed(1)}" cy="${(y-d).toFixed(1)}" r="${r.toFixed(1)}"/>`).join('')+`<rect x="24" y="${24-d}" width="${W-48}" height="${H-48}"/>`;$(id).innerHTML=`<clipPath id="k${id}">${B(0)}</clipPath><g fill="#2b2a63" stroke="#2b2a63" stroke-width="7">${B(0)}</g><g fill="#d9d0f3">${B(0)}</g><g fill="#fffaf0" clip-path="url(#k${id})">${B(7)}</g>`}

const ray=new T3.Raycaster(),eb=new T3.Plane(new T3.Vector3(0,1,0),0),v2=new T3.Vector2();
const karte=(a,b)=>{v2.set(a/VW*2-1,1-b/VH*2);ray.setFromCamera(v2,cam);return ray.ray.intersectPlane(eb,v3)?[v3.x,v3.z]:[9e9,9e9]};
const feldBei=(a,b)=>{const[x,y]=karte(a,b);let n=-1,d=88;C.FELD.forEach((f,i)=>{const q=Math.hypot(f.x-x,f.y-y);if(q<d){d=q;n=i}});return n};
// ---------- Schwärme gleicher Teile: je Sorte nur ein Zeichenaufruf ----------
const MX=new T3.Matrix4(),QU=new T3.Quaternion(),EU=new T3.Euler(),SC=new T3.Vector3(),CO=new T3.Color();
class Schar{constructor(geo,mat,n,o){o=o||{};this.m=new T3.InstancedMesh(geo,mat,n);this.m.frustumCulled=false;this.m.castShadow=!!o.sch;this.m.receiveShadow=!!o.emp;this.m.renderOrder=o.ord||0;if(o.ohne)this.m.userData.ohne=1;this.n=n;this.i=0;if(o.col)this.m.setColorAt(0,CO.set(0xffffff));this.m.count=0;sz.add(this.m)}
 an(){this.i=0}setz(x,y,z,s,rx,ry,rz,c,sy,szz){if(this.i>=this.n)return;EU.set(rx||0,ry||0,rz||0,'YXZ');MX.compose(v3.set(x,y,z),QU.setFromEuler(EU),SC.set(s,sy==null?s:sy,szz==null?s:szz));this.m.setMatrixAt(this.i,MX);if(c!=null)this.m.setColorAt(this.i,c.isColor?c:CO.set(c));this.i++}
 aus(){this.m.count=this.i;const k=this.m.children[0];if(k){k.count=this.i;k.instanceColor=this.m.instanceColor}this.m.visible=this.i>0;this.m.instanceMatrix.needsUpdate=true;if(this.m.instanceColor)this.m.instanceColor.needsUpdate=true}}
const hell=o=>new T3.MeshBasicMaterial(Object.assign({color:0xffffff},o)),sternG=(()=>{const f=new T3.Shape();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?.2:1;f[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}return new T3.ShapeGeometry(f)})();

const FARBE={raps:0xffdc2e,klee:0xffa9cb,heide:0xe0559f,korn:0x4f7cf5,lav:0xa66be6,krokus:0xe9dcff,mohn:0xff5a45,apfel:0xffe3ec,sonne:0xffa51f,stern:0x7de8e0},GR={},BT={};for(const k of C.ART){GR[k]=new Schar(M.gruenGeo(k),M.mat,200,{sch:k==='apfel',emp:1,ohne:k!=='apfel',col:1});BT[k]=new Schar(M.bluetGeo(k),M.mat,200,{sch:1,col:1})}
const kugelG=new T3.IcosahedronGeometry(1,2),fluegelM=hell({transparent:true,opacity:.82,depthWrite:false}),feldG=(()=>{const f=new T3.Shape();for(let k=0;k<=36;k++){const a=k/36*Math.PI*2,r=.95+.05*Math.sin(a*3+1)+.035*Math.sin(a*5);f[k?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r*.93)}const g=new T3.ShapeGeometry(f);g.rotateX(-Math.PI/2);return g})();
const bienen=new Schar(M.bieneGeo(),M.mat,64,{sch:1}),flug=[1,-1].map(q=>new Schar(M.fluegelGeo(q),fluegelM,64,{ord:3})),teil=new Schar(kugelG,TC,260,{col:1,sch:1}),plus=new Schar(M.plusGeo(),M.mat,40,{sch:1}),pfeil=new Schar(M.pfeilGeo(),M.mat,1,{sch:1}),flecken=new Schar(feldG,hell({color:0xf1ff9a,transparent:true,opacity:.4,depthWrite:false}),50,{ord:1,ohne:1}),falter=new Schar((()=>{const g=new T3.CircleGeometry(1,10);g.rotateX(-Math.PI/2);g.scale(1,1,.75);g.translate(0,0,.8);return g})(),hell({side:T3.DoubleSide}),24,{col:1});
const WILD=[0,1,2].map(i=>new Schar(M.wildGeo(i),M.mat,40,{sch:1,emp:1}));
// Teilchen: Staub, Blütenstaub, Rauch, Konfetti
const TE=[];const wurf=(n,f)=>{for(let i=0;i<n&&TE.length<250;i++)TE.push(Object.assign({t:0,vx:0,vy:0,vz:0,g:0,r:6,c:0xffffff,L:1},f(i)))};
const zu01=()=>Math.random(),spr=a=>(zu01()-.5)*2*a;
function teilchen(dt){teil.an();for(let i=TE.length;i--;){const p=TE[i];p.t+=dt;const u=p.t/p.L;if(u>=1){TE.splice(i,1);continue}p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.t<0)continue;const r=p.r*(p.wachs?(.45+u*1.3)*Math.min(1,(1-u)*2.6):Math.min(1,(1-u)*2.2));teil.setz(p.x,p.y,p.z,r,0,p.t*4,p.dreh?p.t*9:0,p.c,p.flach?r*.25:r)}teil.aus()}
const staub=(x,y,z,n,r,c)=>wurf(n,i=>{const a=i/n*6.283;return{x:x+Math.cos(a)*r*.6,y:y+5,z:z+Math.sin(a)*r*.4,vx:Math.cos(a)*r*1.3,vy:24+zu01()*30,vz:Math.sin(a)*r,g:30,r:12+zu01()*9,c:c||0xfff0cf,L:.8,wachs:1}});
const KON=[0xdd5140,0xffc93c,0x3d86b8,0x67b84a,0xff9db0,0xfffaf0];
const konfetti=(x,y,z,n)=>wurf(n,i=>({x:x+spr(20),y,z:z+spr(16),vx:spr(190),vy:190+zu01()*230,vz:spr(130),g:420,r:4.6+zu01()*3,c:KON[i%6],L:1.5+zu01()*.5,flach:1,dreh:1}));

// ---------- Blumen: jedes Beet steht ein wenig anders, das gezogene Beet hängt am Finger ----------
const PLATZ=C.FELD.map((f,i)=>{let q=i*911+77;const R=()=>(q=q*16807%2147483647)/2147483647;R();return[0,1,2,3,4,5,6,7,8].map(k=>{const a=k<5?k*1.57+R()*.5+i:k*1.57+.8+R()*.4+i,r=k?k<5?33+R()*10:46+R()*10:R()*8;return{dx:Math.cos(a)*r,dy:Math.sin(a)*r*.88,k:1.04+R()*.3,a:R()*6.3}})});
const BLU=C.FELD.map(()=>({t0:-9,hop:-9})),art=l=>C.ART[l-1];let zieh=null;
const huepf=i=>{const u=(T-BLU[i].hop)/.6;return u>=0&&u<1?Math.abs(Math.sin(u*Math.PI*2))*(1-u)*17:0},ist=(i,k)=>!!(s.feld[i]&&s.feld[i][k]);
function blumen(){for(const k of C.ART){GR[k].an();BT[k].an()}C.FELD.forEach((f,i)=>{if(!ist(i,'b'))return;const b=art(s.feld[i].b),z=zieh&&zieh.weg&&zieh.i===i,X=z?zieh.wx:f.x,Y=z?zieh.wy:f.y,baum=b==='apfel',hop=huepf(i)+(z?26:0),lockt=zieh&&zieh.weg&&!z&&C.gleich(s.feld[i],s.feld[zieh.i])?1+Math.sin(T*9+i)*.09:1;
  for(let j=0,n=baum?6:Math.min(9,4+Math.ceil(s.feld[i].b/2));j<n;j+=baum?2:1){const p=PLATZ[i][j],u=Math.max(0,Math.min(1,(T-BLU[i].t0-j*.06)/.5)),g=u<1?(u===0?0:1+Math.sin(u*9)*(1-u)*.28)*Math.min(1,u*2.2):1;if(!g)continue;const k=p.k*(baum?1.3:1)*g*lockt,x=X+p.dx,y=Y+p.dy,wi=Math.sin(T*1.5+x*.02+y*.013)*(z?.12:.04),kr=baum||b==='sonne'||b==='stern'?(j%3-1)*.2:p.a,h=hop+(z?hoehe(x,y):p.h==null?p.h=hoehe(x,y):p.h);GR[b].setz(x,h,y,k,0,kr,wi,0xffffff);BT[b].setz(x,h,y,k,0,kr,wi,0xffffff)}});for(const k of C.ART){GR[k].aus();BT[k].aus()}}
// Wildnis auf zugewachsenen Feldern
const WEG=C.FELD.map(()=>0);
function wildnis(){WILD.forEach(q=>q.an());C.FELD.forEach((f,i)=>{if(C.K.art[i]||s.feld[i]&&!WEG[i])return;let k=1;if(WEG[i]){const u=(T-WEG[i])/.4;if(u>=1){WEG[i]=0;return}k=(1-u)*(1+1.4*u)}const q=i*2.399;WILD[i*7%3].setz(f.x+Math.sin(q*3)*15,hoehe(f.x,f.y)-2,f.y+Math.cos(q*5)*13,(.96+i*3%5*.08)*k,0,Math.sin(q)*.9)});WILD.forEach(q=>q.aus())}
// ---------- Stöcke und Bienen ----------
const HA={},lauf0=C.welt(),weg=o=>{if(!o)return;sz.remove(o);o.traverse(q=>q.isMesh&&q.geometry.dispose())};
function stoecke(neu){for(const i in HA)if(!ist(i,'s')||HA[i].l!==s.feld[i].s){weg(HA[i]);delete HA[i]}for(const i of C.liste(s,'s'))if(!HA[i]){const l=s.feld[i].s,o=M.bau('stock',l),f=C.FELD[i];o.l=l;o.position.set(f.x,hoehe(f.x,f.y),f.y);o.rotation.y=(i%3-1)*.16;o.s0=1.14+l*.03;o.scale.setScalar(o.s0);o.y0=o.position.y;if(neu===i)o.neu=T;sz.add(kleid(o));HA[i]=o}}
function federn(o,i){const k=o.s0,f0=C.FELD[i],z=zieh&&zieh.weg&&zieh.i===+i;if(z){o.position.set(zieh.wx,hoehe(zieh.wx,zieh.wy)+30,zieh.wy);o.scale.setScalar(k*1.06);return}o.position.x=f0.x;o.position.z=f0.y;if(o.neu==null){o.position.y=o.y0+huepf(i);if(zieh&&zieh.weg&&C.gleich(s.feld[i],s.feld[zieh.i])){o.scale.setScalar(k*(1+Math.sin(T*9)*.08));return}if(o.stups==null){const v=lauf0.voll[i]>=1?Math.sin(T*8)*.025:0;o.scale.set(k*(1+v),k*(1-v),k*(1+v))}}if(o.neu!=null){const u=T-o.neu,f=.28;if(u<f){o.position.y=o.y0+(1-(u/f)*(u/f))*300;o.scale.set(k*.94,k*1.1,k*.94)}else{if(!o.auf){o.auf=1;staub(o.position.x,o.y0,o.position.z+14,16,70);Sound.play('bump')}o.position.y=o.y0;const v=u-f,q=Math.cos(v*15)*Math.exp(-v*5)*.34;o.scale.set(k*(1+q*.62),k*(1-q),k*(1+q*.62));if(v>1.4){o.neu=null;o.scale.setScalar(k)}}}else if(o.stups!=null){const u=(T-o.stups)/.5;if(u>=1){o.stups=null;o.scale.setScalar(k)}else{const q=Math.sin(u*15)*Math.exp(-u*4)*.12;o.scale.set(k*(1+q),k*(1-q),k*(1+q))}}}
// Jede Biene pendelt zwischen ihrem Stock und den nächsten Beeten. Wo Bienen fliegen, wird gesammelt
const BI={};let ziele={};function wege(){ziele={};const B=C.liste(s,'b');for(const i of C.liste(s,'s')){const f=C.FELD[i];ziele[i]=B.slice().sort((a,b)=>Math.hypot(C.FELD[a].x-f.x,C.FELD[a].y-f.y)-Math.hypot(C.FELD[b].x-f.x,C.FELD[b].y-f.y)).slice(0,6)}}
function schwarm(dt){bienen.an();flug.forEach(q=>q.an());for(const i in HA){const f=C.FELD[i],q=(ziele[i]||[]).filter(j=>ist(j,'b')&&!(zieh&&zieh.weg&&zieh.i===j)),L=BI[i]=BI[i]||[],n=zieh&&zieh.weg&&zieh.i===+i?0:Math.min(8,3+HA[i].l);while(L.length<8)L.push({x:f.x,y:24,z:f.y+14,u:L.length/8+zu01()*.08,v:.15+zu01()*.06,ry:0,k:0});
  L.forEach((b,j)=>{const an=j<n&&HA[i].neu==null;b.u+=dt*b.v;let u=b.u%1,x,y,z,k=1;if(!an){x=f.x;z=f.y+16;y=26;k=0}else if(!q.length){const a=T*.9+j*3;x=f.x+Math.cos(a)*44;z=f.y+Math.sin(a)*34;y=52+Math.sin(a*2)*8}else{const m=q[(j+Math.floor(b.u))%q.length],c=C.FELD[m],P=PLATZ[m][(j*5+Math.floor(b.u))%5],e=u<.3?u/.3:u<.72?1:1-(u-.72)/.28,w=e*e*(3-2*e);x=f.x+(c.x+P.dx-f.x)*w+(e===1?Math.cos(T*2.2+j)*9:0);z=f.y+16+(c.y+P.dy-f.y-10)*w+(e===1?Math.sin(T*2.6+j)*7:0);y=30+Math.sin(e*Math.PI)*46+w*26+Math.sin(T*5+j)*3;if(e<.06)k=e/.06}
   const g=1-Math.exp(-dt*7),ax=b.x,az=b.z;b.x+=(x-b.x)*g;b.y+=(y-b.y)*g;b.z+=(z-b.z)*g;b.k+=(k-b.k)*Math.min(1,dt*6);if(dt){const vx=(b.x-ax)/dt,vz=(b.z-az)/dt;if(Math.hypot(vx,vz)>16){let d=-Math.atan2(vz,vx)-b.ry;d=Math.atan2(Math.sin(d),Math.cos(d));b.ry+=d*Math.min(1,dt*8)}}if(b.k<.05)return;
   const gr=.86*b.k;bienen.setz(b.x,b.y,b.z,gr,0,b.ry,.08);const a=Math.sin(T*62+j*2.1)*.75;flug.forEach((S,m)=>S.setz(b.x,b.y+8.5*gr,b.z,gr,(m?-1:1)*(a-.35),b.ry,.08))})}bienen.aus();flug.forEach(q=>q.aus())}
const FAL=[0xfffaf0,0xffa9cb,0x8fc8ff,0xffe27a,0xffb066,0xc9a5f5].map((c,i)=>({c,i,x:-350+i*140,y:[100,-360,250,-480,0,480][i]}));
function faltern(){falter.an();for(const f of FAL){const a=T*(.22+f.i*.03)+f.i*2,x=f.x+Math.sin(a)*120+Math.sin(a*2.7)*30,y=f.y+Math.cos(a*1.3)*70,h=hoehe(x,y)+46+Math.sin(T*2.2+f.i)*16,k=Math.sin(T*13+f.i)*.95,ry=a*1.4;for(const q of[-1,1]){falter.setz(x,h,y,8.5,-q*(.35+Math.abs(k)),ry+(q>0?0:Math.PI)*0,0,f.c,8.5,q*10)}}falter.aus()}
// ---------- Hof, Tor, Rosa und die Schafe ----------
const steh=(o,[x,y],k,ry)=>{o.position.set(x,hoehe(x,y),y);o.scale.setScalar(k);o.rotation.y=ry||0;sz.add(kleid(o));return o};
const HAUS=steh(M.bau('haus',2),Tal.HOF,1.12,.12);steh(M.bau('forst',1),Tal.FORST,1.15,.1);let tor=null;const torBau=()=>{weg(tor);tor=steh(M.bau('tor',s.gebiet>0),Tal.TOR,1.05,-.55)};torBau();
const rosa=steh(M.imkerin(F.gruen,{zopf:0xb5652f}),[-180,770],1.3);Object.assign(rosa,{x:-180,y:770,a:0,ziel:0,w:2});const ROSA=[[-180,770],[-60,730],[110,744],[-230,776]];
function gehen(dt){const o=rosa;if(o.hops!=null&&T-o.hops>.8)o.hops=null;o.w-=dt;if(o.z){const dx=o.z[0]-o.x,dy=o.z[1]-o.y,d=Math.hypot(dx,dy),r=36*dt;o.ziel=Math.atan2(dx,dy);if(d<=r){[o.x,o.y]=o.z;o.z=null;o.ziel=0;o.w=4+zu01()*6}else{o.x+=dx/d*r;o.y+=dy/d*r}}else if(o.w<0)o.z=ROSA[Math.floor(zu01()*4)];let d=o.ziel-o.a;d=Math.atan2(Math.sin(d),Math.cos(d));o.a+=d*Math.min(1,dt*8);o.position.set(o.x,hoehe(o.x,o.y)+(o.z?Math.abs(Math.sin(T*9))*4:0)+(o.hops!=null?Math.abs(Math.sin((T-o.hops)/.8*Math.PI*2))*24:0),o.y);o.rotation.set(0,o.a,o.z?Math.sin(T*9)*.08:0)}
const SCH=[[440,770],[505,735],[-560,70]].map((p,i)=>Object.assign(steh(M.schaf(),p,1.1,[.4,2.6,.8][i]),{x:p[0],y:p[1]}));
function schafe(){SCH.forEach((o,i)=>{const u=(T*.25+i*.37)%1;o.position.y=hoehe(o.x,o.y)+(u<.12?Math.sin(u/.12*Math.PI)*9:0);o.rotation.x=u>.5&&u<.85?.16:0})}
let ra=0;function rauch(dt){if((ra+=dt)<.6)return;ra=0;for(const[x,y,h]of[[Tal.HOF[0]+36,Tal.HOF[1]-8,116],[Tal.FORST[0]-32,Tal.FORST[1]-8,104]])wurf(1,()=>({x,y:hoehe(x,y)+h,z:y,vx:12+zu01()*8,vy:30,vz:-5,r:9,c:0xf6efe8,L:2,wachs:1}))}
// ---------- Bilder und Zahlen ----------
const bild=(n,alt,c)=>`<img src="${A+n}.webp" alt="${alt||''}"${c?` class="${c}"`:''}>`,zahl=n=>n<1e4?Math.floor(n).toLocaleString('de-DE'):n<1e6?(n/1e3).toLocaleString('de-DE',{maximumFractionDigits:n<1e5?1:0})+' Tsd.':(n/1e6).toLocaleString('de-DE',{maximumFractionDigits:1})+' Mio.';
const WIESE='<svg viewBox="0 0 60 46" aria-hidden="true"><g stroke="#2b2a63" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M4 28Q6 14 30 14t26 14Q54 42 30 42T4 28z" fill="#a8d65e"/><path d="M14 27l3-9 3 9m18 8l3-9 3 9" fill="none" stroke="#4b9a40"/><path d="M27 4h8v9h9v8h-9v9h-8v-9h-9v-8h9z" fill="#ffc93c"/></g></svg>',WALDB='<svg viewBox="0 0 60 46" aria-hidden="true"><g stroke="#2b2a63" stroke-width="3" stroke-linejoin="round"><path d="M4 42l12-24 12 24z" fill="#4b9a40"/><path d="M20 42L37 4l19 38z" fill="#2f7a3a"/></g></svg>';
// ---------- Über jedem Stock ein Glas, das sich füllt. Voll pulsiert es und lässt sich antippen ----------
const BL=[],glas=v=>`<svg viewBox="0 0 30 38"><path d="M6 11h18q4 2 4 7v13q0 5-5 5H7q-5 0-5-5V18q0-5 4-7z" fill="#fff"/><path class="ho" d="M3.500 14h23v16q0 4.500-4.500 4.500H8q-4.500 0-4.500-4.500z" fill="#f6a821"/><g fill="none" stroke="#2b2a63" stroke-width="3" stroke-linejoin="round"><path d="M6 11h18q4 2 4 7v13q0 5-5 5H7q-5 0-5-5V18q0-5 4-7z"/><path d="M4 3h22v8H4z" fill="#ffc93c"/></g></svg>`;
function blasen(){const L=start||offen&&offen.fest?[]:C.liste(s,'s').filter(i=>HA[i]&&HA[i].neu==null&&!(zieh&&zieh.weg&&zieh.i===i));L.forEach((i,n)=>{let e=BL[n];if(!e){e=BL[n]=document.createElement('div');e.innerHTML=glas();e.ho=e.querySelector('.ho');$('leute').append(e)}const v=Math.min(1,lauf0.voll[i]||0),f=C.FELD[i],p=px(f.x,f.y,58+HA[i].l*20),k=v>=1?1.12+Math.sin(T*8)*.1:.82;if(e.v!==(v*40|0)){e.v=v*40|0;e.ho.style.transform=`scaleY(${v})`}e.style.display='';e.style.transform=`translate(${(p.x-15).toFixed(1)}px,${(p.y-36).toFixed(1)}px) scale(${k.toFixed(3)})`});for(let n=L.length;n<BL.length;n++)BL[n].style.display='none'}
// ---------- Leisten ----------
const cls=(e,c,an)=>e.classList.toggle(c,!!an),K3=['blume','stock','land'];let tz=s.t,hk='',kk='',land0=-1;
$('karten').innerHTML=K3.map(k=>`<button id="k-${k}"><span class="b"></span><em></em></button>`).join('');
const preis=k=>k==='blume'?C.preisB(s):k==='stock'?C.preisS(s):C.preisL(s),kann=k=>preis(k)!=null&&s.t>=preis(k)&&(k==='land'||C.frei(s).length>0);
// Der Zähler läuft den Talern weich hinterher
function zaehler(dt){tz=Math.abs(s.t-tz)<1?s.t:tz+(s.t-tz)*Math.min(1,dt*7);const h=zahl(tz)+'|'+zahl(C.jeSek(s)*60);if(h!==hk){hk=h;$('hab').innerHTML=bild('taler','Taler')+`<b>${zahl(tz)}</b>`}
 const q=K3.map(k=>preis(k)+(kann(k)?'j':'n')).join()+C.saat(s)+s.gebiet;if(q!==kk){kk=q;const B={blume:bild(art(C.saat(s))),stock:bild('stock1'),land:s.land<C.STUECK.length?WIESE:WALDB},N={blume:C.BLUMEN[art(C.saat(s))]+' pflanzen',stock:'Bienenstock aufstellen',land:s.land<C.STUECK.length?'Wiese freiräumen':'Wald öffnen'};for(const k of K3){const e=$('k-'+k),p=preis(k);e.hidden=p==null;if(p==null)continue;cls(e,'zu',!kann(k));e.setAttribute('aria-label',N[k]);if(e.b!==B[k])e.firstChild.innerHTML=e.b=B[k];e.lastChild.innerHTML=bild('taler')+(p<1e4?zahl(p):p<1e6?Math.ceil(p/1e3)+' Tsd.':zahl(p))}}}
function leisten(){const n=C.STUECK.length+1,a=s.land-1+s.gebiet;$('ziel').innerHTML=`${WALDB}<span class="balk"><i style="width:${a/(n-1)*100}%"></i></span>`;$('ziel').setAttribute('aria-label','Weg zum Wald');
 const x=Math.min(C.ART.length,s.best+1);$('kb').innerHTML=s.best<C.ART.length?`<img class="schatten" src="${A+art(x)}.webp" alt="">${s.best}/${C.ART.length}`:bild(art(x))+s.best+'/'+C.ART.length;cls($('beet'),'zu',offen&&offen.fest);if(land0!==s.land+s.gebiet*99){land0=s.land+s.gebiet*99;blick()}}
const bogen=(e,a,b,h,ms,v,s1)=>{$('flug').append(e);const K=[];for(let i=0;i<=8;i++){const u=i/8,q=u*u*(3-2*u);K.push({transform:`translate(${a.x+(b.x-a.x)*q-17}px,${a.y+(b.y-a.y)*q-17-Math.sin(u*Math.PI)*h}px) scale(${1+(s1-1)*u})`})}e.style.transform='translate(-99px,-99px)';e.animate(K,{duration:ms,delay:v,fill:'backwards'}).onfinish=()=>e.remove()};
function ruf(txt,a,ms,gr,html){const e=document.createElement('b');if(gr)e.style.fontSize=gr+'px';if(html)e.innerHTML=html;else e.textContent=txt;$('flug').append(e);const x=Math.max(10+e.offsetWidth/2,Math.min(VW-10-e.offsetWidth/2,a.x)),t=(y,k)=>`translate(${x}px,${a.y+y}px) translate(-50%,-50%) scale(${k})`;e.animate([{transform:t(0,.4),opacity:0},{transform:t(-16,1.2),opacity:1,offset:.16},{transform:t(-22,1),opacity:1,offset:.3},{transform:t(-34,1),opacity:1,offset:.75},{transform:t(-52,.95),opacity:0}],{duration:ms||1500}).onfinish=()=>e.remove()}
// ---------- Fenster ----------
// o: {x,y} Feld oder nichts (dann oben mittig), html, kn: [[Text, Funktion, leise]], fest: nur über den Knopf zu schließen
function platz(){const e=$('wahl'),h=e.offsetHeight,o=offen;wolke(e.offsetWidth,h);let t=Math.max(66,(VH-h)*.38);e.style.left='';if(o.x!=null){const a=px(o.x,o.y,110),b=px(o.x,o.y+70,0),un=VH-$('beet').offsetHeight-8;t=a.y-h-26>=62?a.y-h-26:b.y+18+h<VH-8?b.y+18:a.y>VH/2?62:un-h;if(VW>=1000)e.style.left=Math.max(200,Math.min(VW-200,a.x))+'px'}e.style.top=t+'px'}
function fenster(o){offen=o;$('inhalt').innerHTML=o.html+(o.kn?'<div class="kn"></div>':'');if(o.kn)for(const[t,f,l]of o.kn){const b=document.createElement('button');b.className='tun'+(l?' leise':'');b.innerHTML=t;b.onclick=()=>{Sound.play('tap');zu();f&&f()};$('inhalt').lastElementChild.append(b)}$('wahl').hidden=false;$('wahl').style.animation='none';void $('wahl').offsetWidth;$('wahl').style.animation='';platz();leisten()}
$('wahl').onclick=e=>{if(offen&&!offen.fest&&!e.target.closest('button'))zu()};
function zu(){if(!offen)return;offen=null;$('wahl').hidden=true;leisten()}
// Das Land mit seinen fünf Gebieten
function landFenster(neu){const G=C.GEBIETE,P=[[168,214],[82,156],[236,142],[92,88],[212,56]],FA=['#a8d65e','#4b9a40','#e9c95a','#a98be0','#cfe3ee'],da=i=>i===0||i<=s.gebiet;
 const bilder=[`<image href="${A}stock1.webp" x="-22" y="-32" width="44" height="44"/>`,'<path d="M-20 10l12-24 12 24zM-2 12L14-20l16 32z" fill="#2f7a3a"/>','<path d="M-20 10V-6L0-20 20-6v16z" fill="#dd5140"/><path d="M-6 10V-4H6v14z" fill="#fffaf0"/>','<path d="M-22 10V-14M-4 10v-24M14 10v-24" fill="none"/><g fill="#7a4fc0"><circle cx="-16" cy="-6" r="6"/><circle cx="-11" cy="2" r="6"/><circle cx="2" cy="-6" r="6"/><circle cx="7" cy="2" r="6"/><circle cx="20" cy="-6" r="6"/></g>','<path d="M-34 14L-8-26 6-6 16-18 38 14z" fill="#9aa7b8"/><path d="M-16-13L-8-26 0-14l-8 4z" fill="#fff"/>'];
 fenster({fest:neu,html:`<h2>${neu?'Der Wald gehört dir!':'Dein Land'}</h2><svg id="land" viewBox="0 0 312 262"><g stroke="#2b2a63" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M22 70Q40 8 150 12q120-2 140 62 18 70-20 130-36 52-120 48-100 0-126-62-14-50-2-120z" fill="#8cc85a"/><path d="M286 96Q210 112 168 104t-90 18-62 4" fill="none" stroke="#2b2a63" stroke-width="15"/><path d="M286 96Q210 112 168 104t-90 18-62 4" fill="none" stroke="#4fc0dc" stroke-width="9"/><path d="M168 226Q110 206 84 166M168 214q50-20 66-62M84 156q-10-30 8-56M100 92q50-4 100-24" fill="none" stroke="#f3dba4" stroke-width="7"/>${G.map((g,i)=>`<g transform="translate(${P[i]})" opacity="${da(i)?1:.5}"><ellipse cx="0" cy="6" rx="46" ry="25" fill="${da(i)?FA[i]:'#b9c9a6'}"/><g stroke-width="2.6">${bilder[i]}</g></g>`).join('')}</g>${G.map((g,i)=>`<text x="${P[i][0]}" y="${P[i][1]+34}" opacity="${da(i)?1:.7}">${g.n}</text>`).join('')}</svg><p>${neu||s.gebiet?'Er wird gerade noch gebaut. Bis dahin summt es in deinem Tal weiter.':'Räum Stück für Stück das Tal frei. Dahinter liegt der Wald.'}</p>`,kn:neu?[['Weiter',()=>{waldblick=0;blick()}]]:[['Gut']]})}
// ---------- Handgriffe ----------
const bodenNeu=()=>Tal.boden(s);let ruheT=0;
function nachher(){wege();bodenNeu();leisten();store();ruheT=T}
function kauf(k){if(start||offen&&offen.fest)return;if(!kann(k)){Sound.play('tap');const voll=k!=='land'&&s.t>=preis(k);$('k-'+k).animate([{transform:'translateX(0)'},{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'translateX(0)'}],{duration:220});if(voll){for(let i=0;i<C.N;i++)if(s.feld[i]&&s.feld[i]!==1&&C.zwilling(s,i)>=0)BLU[i].hop=T;delete s.tips.voll;tippWeg();sag('voll',null,'Alles ist bepflanzt. Schieb Gleiches zusammen, dann wird Platz frei.',6)}return}
 tippWeg(k);if(k==='land'){const L=C.kaufL(s);if(s.gebiet&&!L.length){nachher();waldEin();return}L.forEach((i,n)=>{const f=C.FELD[i];WEG[i]=T;staub(f.x,4,f.y,12,70)});Sound.play('whoosh');Sound.play('ding');nachher();return}
 const i=k==='blume'?C.kaufB(s):C.kaufS(s),f=C.FELD[i];if(k==='blume')spriess(i);else{lauf0.voll[i]=0;stoecke(i)}nachher()}
// Beim Loslassen kaufen: Der Browser verschluckt sonst einzelne Klicks, wenn man schnell zwischen Tal und Knöpfen wechselt. Klick ohne Zeiger = Tastatur
for(const k of K3){const e=$('k-'+k);let da=null;e.onpointerdown=q=>{da=q.pointerId};e.onpointercancel=()=>{da=null};e.onpointerup=q=>{const r=e.getBoundingClientRect();if(q.pointerId===da&&q.clientX>r.left-12&&q.clientX<r.right+12&&q.clientY>r.top-12&&q.clientY<r.bottom+12)kauf(k);da=null};e.onclick=q=>{if(!q.detail)kauf(k)}}
function spriess(i,ton){const f=C.FELD[i],b=art(s.feld[i].b);BLU[i].t0=T;staub(f.x,2,f.y,7,50,0xb98a5c);wurf(8,()=>({x:f.x+spr(30),y:30,z:f.y+spr(26),vx:spr(80),vy:90+zu01()*80,vz:spr(60),g:300,r:4,c:FARBE[b],L:.8}));if(!ton)Sound.play('bump',{rate:1.3})}
function schieben(a,b){const r=C.schieb(s,a,b);if(!r)return;const f=C.FELD[b],v=lauf0.voll,x=v[a]||0;if(r.art==='zug'){v[a]=v[b]||0;v[b]=x;delete BI[a];delete BI[b];stoecke();Sound.play('tap');nachher();return}
 tippWeg('schub');v[b]=Math.max(x,v[b]||0);v[a]=0;delete BI[a];Sound.play('pop',{rate:.9+r.l*.06});
 if(r.k==='b'){spriess(b);for(const i of r.mit)if(i!==b)spriess(i,1)}else{stoecke();if(HA[b])HA[b].stups=T;staub(f.x,6,f.y,12,60)}
 if(r.erst){konfetti(f.x,60,f.y,30);Sound.play('ding',{rate:1+r.l*.04});const p=px(f.x,f.y,120),n=r.k==='b'?C.BLUMEN[art(r.l)]:'Größerer Stock';ruf('',p,1900,25,r.k==='b'?bild(art(r.l),'','neu')+n:n);if(r.k==='b'){const e=new Image();e.src=A+art(r.l)+'.webp';bogen(e,p,{x:VW-70,y:86},60,700,900,.8)}}nachher()}
function ernte(i){const t=C.verkauf(s,lauf0,i,1);if(!t)return false;tippWeg('voll1');return true}
// Was gerade passiert ist, zeigt sich dort, wo es passiert: Taler fliegen vom Stock zum Zähler
function ereignisse(){for(const e of lauf0.ev.splice(0)){const f=C.FELD[e.i];if(e.e==='wind'){spriess(e.i,1);wurf(9,k=>({x:f.x-150-k*9,y:120+spr(20),z:f.y+spr(30),vx:190,vy:-60,vz:0,r:4,c:0xfffaf0,L:.8}));wege();bodenNeu();store();sag('wind',()=>({x:f.x,y:f.y,h:80}),'Der Wind hat dir eine Blume mitgebracht. Das macht er ab und zu.',7);continue}
  if(start||document.hidden)continue;const p=px(f.x,f.y,90);if(HA[e.i])HA[e.i].stups=T;ruf('+'+zahl(e.t),p,1200,e.hand?27:20);const n=e.hand?4:1;for(let k=0;k<n;k++){const m=new Image();m.src=A+'taler.webp';bogen(m,{x:p.x+spr(12),y:p.y},{x:VW/2,y:28},30,560,k*70,.7)}if(e.hand){Sound.play('pop',{rate:1.2});wurf(8,()=>({x:f.x+spr(12),y:60,z:f.y,vx:spr(110),vy:120+zu01()*80,vz:spr(70),g:380,r:4,c:0xffb01f,L:.7}))}}}
// Ziehen: das Beet hängt über dem Finger, Zwillinge winken. Neben einem Zwilling losgelassen rastet es ein
const ort=(e)=>{const h=e.pointerType==='mouse'?0:30,[x,y]=karte(e.clientX,e.clientY-h);zieh.wx=x;zieh.wy=y;const T1=C.FELD.map((f,i)=>i).filter(i=>i!==zieh.i&&C.gleich(s.feld[i],s.feld[zieh.i])).map(i=>[i,Math.hypot(C.FELD[i].x-x,C.FELD[i].y-y)]).sort((a,b)=>a[1]-b[1])[0];zieh.nach=T1&&T1[1]<125?T1[0]:feldBei(e.clientX,e.clientY-h)};
let tip=null;cv.addEventListener('pointerdown',e=>{if(start||tip||e.button>0||offen&&offen.fest)return;const i=feldBei(e.clientX,e.clientY);tip={id:e.pointerId,x:e.clientX,y:e.clientY,i};try{cv.setPointerCapture(e.pointerId)}catch(x){}if(!offen&&(ist(i,'b')||ist(i,'s')))zieh={i,wx:C.FELD[i].x,wy:C.FELD[i].y,weg:0,nach:-1}});
cv.addEventListener('pointermove',e=>{if(!tip||e.pointerId!==tip.id||!zieh)return;if(!zieh.weg){if(Math.hypot(e.clientX-tip.x,e.clientY-tip.y)<11)return;zieh.weg=1;Sound.play('tap',{rate:1.2})}ort(e)});
cv.addEventListener('pointerup',e=>{if(!tip||e.pointerId!==tip.id)return;const t=tip,z=zieh;tip=zieh=null;ruheT=T;if(z&&z.weg){if(z.nach>=0&&s.feld[z.nach]&&z.nach!==z.i)schieben(z.i,z.nach);else BLU[z.i].hop=T}else if(Math.hypot(e.clientX-t.x,e.clientY-t.y)<22)tipp(t)});cv.addEventListener('pointercancel',()=>tip=zieh=null);
function tipp(q){if(offen){if(!offen.fest)zu();return}
 // Das volle Glas über dem Stock zählt mit, man muss nicht genau treffen
 const v=C.liste(s,'s').filter(i=>lauf0.voll[i]>=1).map(i=>{const f=C.FELD[i],a=px(f.x,f.y,58+HA[i].l*20),b=px(f.x,f.y,20);return[i,Math.min(Math.hypot(a.x-q.x,a.y-18-q.y),Math.hypot(b.x-q.x,b.y-q.y))]}).sort((a,b)=>a[1]-b[1])[0];if(v&&v[1]<40){ernte(v[0]);return}
 for(const[p,h]of[[Tal.TOR,50],[Tal.WEISER,40]]){const a=px(...p,h);if(Math.hypot(a.x-q.x,a.y-q.y)<34){Sound.play('tap');landFenster();return}}
 const i=feldBei(q.x,q.y);if(i<0||C.K.art[i]){const a=px(rosa.x,rosa.y,30);if(Math.hypot(a.x-q.x,a.y-q.y)<32){rosa.hops=T;Sound.play('pop',{rate:1.4})}return}
 if(!s.feld[i]){kauf('land');return}if(s.feld[i]===1){if(kann('blume'))kauf('blume');return}
 BLU[i].hop=T;const j=C.zwilling(s,i);if(j>=0)BLU[j].hop=T+.12;Sound.play('tap')}
const PLAN=[];const dann=(t,f)=>PLAN.push([T+t,f]);
function waldEin(){waldblick=1;blick();torBau();const[x,y]=Tal.TOR;dann(1.6,()=>{konfetti(x,90,y,40);Sound.play('win')});dann(3.2,()=>landFenster(1))}
// ---------- Zeichen in der Szene ----------
let zeigt=null;
function marken(){flecken.an();plus.an();pfeil.an();if(!start&&!(offen&&offen.fest)){if(zieh&&zieh.weg)C.FELD.forEach((f,i)=>{if(i!==zieh.i&&(i===zieh.nach&&s.feld[i]||C.gleich(s.feld[i],s.feld[zieh.i])))flecken.setz(f.x,hoehe(f.x,f.y)+5,f.y,i===zieh.nach?84:72,0,i*2.4)});
  else if(s.land<C.STUECK.length&&kann('land'))for(const i of C.STUECK[s.land]){const f=C.FELD[i];plus.setz(f.x,hoehe(f.x,f.y)+78,f.y+10,.86*(1+.15*Math.sin(T*4.6)),-.62)}
  if(zeigt)pfeil.setz(zeigt.x,hoehe(zeigt.x,zeigt.y)+zeigt.h+Math.abs(Math.sin(T*3))*(zeigt.still?3:16),zeigt.y+10,1.6,-.45)}
 flecken.aus();plus.aus();pfeil.aus()}
// ---------- Rosa führt durch die ersten Minuten. Was sie schon gesagt hat, steht im Spielstand ----------
let tk=null;const sag=(k,wo,text,dauer,id,knopfId)=>{if((s.tips=s.tips||{})[k]||tk&&tk.k!==k)return false;s.tips[k]=1;tk={k,wo,id:id||k,t0:T,dauer,kn:knopfId};$('tipp').lastElementChild.textContent=text;if(knopfId)$(knopfId)?.classList.add('puls');return true};
function tippWeg(id){if(!tk||id&&tk.id!==id)return;if(tk.kn)$(tk.kn)?.classList.remove('puls');tk=null;zeigt=null}
function tippBild(){if(tk&&tk.dauer&&T-tk.t0>tk.dauer)tippWeg();const an=!!tk&&!offen&&!start&&$('regal').hidden&&$('anfang').hidden;if($('tipp').hidden===an)$('tipp').hidden=!an;zeigt=an&&tk.wo&&!(zieh&&zieh.weg)?tk.wo():null;if(an)$('tipp').style.bottom=$('beet').offsetHeight+14+'px'}
// Der Pfeil macht den Handgriff vor: vom einen Beet zum anderen
const vormachen=k=>()=>{const L=C.liste(s,k).filter(i=>C.zwilling(s,i)>=0);if(!L.length)return null;const a=C.FELD[L[0]],b=C.FELD[C.zwilling(s,L[0])],u=Math.min(1,T%2.2/1.3),w=u*u*(3-2*u);return{x:a.x+(b.x-a.x)*w,y:a.y+(b.y-a.y)*w,h:k==='s'?105:62,still:1}};
function anleitung(){if(start||ruhe>.05||tk||offen||zieh||kam.auf>0||!$('anfang').hidden||!$('regal').hidden)return;const t=s.tips,paar=k=>C.liste(s,k).some(i=>C.zwilling(s,i)>=0),voll=C.liste(s,'s').find(i=>lauf0.voll[i]>=1);
 if(!t.los){$('anfang').hidden=false;wolke($('anfang').offsetWidth,$('anfang').offsetHeight,'wolke2');return}
 if(!s.schub){if(paar('b')){delete t.schub;sag('schub',vormachen('b'),'Schieb den Klee auf den anderen Klee.')}return}
 if(!t.voll1){if(voll!=null)sag('voll1',()=>{const i=C.liste(s,'s')[0];return{x:C.FELD[i].x,y:C.FELD[i].y,h:140}},'Das Glas ist voll. Tipp es an, dann gibt es doppelt Taler.');return}
 if(kann('blume')&&s.nb<1){delete t.blume;sag('blume',null,'Hier holst du neue Blumen.',0,'blume','k-blume');return}
 if(s.nb>1&&sag('allein',null,'Du musst nichts antippen. Die Bienen verkaufen ihren Honig auch von allein.',7))return;
 if(kann('stock')&&s.ns<1&&sag('stock',null,'Ein zweiter Stock sammelt mit.',0,'stock','k-stock'))return;
 if(s.bs<2&&paar('s')&&sag('zwei',vormachen('s'),'Auch zwei gleiche Stöcke kannst du zusammenschieben.',0,'schub'))return;
 if(s.land<2&&kann('land')&&sag('land',null,'Räum ein Stück Wiese frei, dann hast du Platz für neue Beete.',0,'land','k-land'))return;
 // Wer länger nichts tut, sieht ein Paar kurz winken
 if(T-ruheT>10){ruheT=T-4;const p=C.paar(s);if(p){BLU[p[0]].hop=T;BLU[p[1]].hop=T+.12}}}
$('los').onclick=()=>{Sound.play('tap');$('anfang').hidden=true;s.tips.los=1;rosa.hops=T;anleitung()};
$('ziel').onclick=()=>{if(offen&&offen.fest)return;Sound.play('tap');landFenster()};
// ---------- Alle Blumen, die schon geblüht haben ----------
function regalAuf(){if(offen&&offen.fest)return;zu();Sound.play('tap');$('blumen').innerHTML=C.ART.map((b,i)=>`<div>${i<s.best?bild(b)+C.BLUMEN[b]:`<img class="schatten" src="${A+b}.webp" alt="Noch unbekannt">?`}</div>`).join('');$('stoecke').innerHTML=[1,2,3,4].map(l=>`<div>${l<=s.bs?bild('stock'+l,'Bienenstock'):`<img class="schatten" src="${A}stock${l}.webp" alt="Noch unbekannt">`}</div>`).join('');$('regal').scrollTop=0;$('regal').hidden=false}
function regalZu(){$('regal').hidden=true;last=performance.now();Sound.play('tap')}
$('kb').onclick=regalAuf;
// Wer zurückkommt, sieht, was die Bienen inzwischen verdient haben
let fern=0;function heim(sek){const t=C.weg(s,sek);if(!t)return;fern+=t;if(!start)heimFenster()}
function heimFenster(){if(!fern||offen)return;const t=fern;fern=0;tz=s.t-t;fenster({fest:1,html:`<h2>Deine Bienen waren fleißig</h2><p>Während du weg warst, haben sie Honig verkauft:</p><div class="gross">${bild('taler')}${zahl(t)}</div>`,kn:[['Schön!',()=>{Sound.play('ding');store()}]]})}
// ---------- Startbild: das eigene Tal, weiterspielen oder von vorn ----------
function startZeig(){zu();store();start=true;blick();$('sw').hidden=false;$('sf').hidden=true;$('start').hidden=false}
$('weiter').onclick=()=>{Sound.play('launch',{rate:.8});start=false;$('start').hidden=true;blick();leisten();ruheT=T;heimFenster()};
$('vorn').onclick=()=>{Sound.play('tap');$('sw').hidden=true;$('sf').hidden=false};$('nein').onclick=()=>{Sound.play('tap');$('sw').hidden=false;$('sf').hidden=true};
$('ja').onclick=()=>{fort=1;Sound.play('launch',{rate:.7});localStorage.setItem(KEY,JSON.stringify(C.fresh()));ss.setItem('b3d','vorn');$('lade').classList.remove('weg');$('lade').style.zIndex=9;setTimeout(()=>location.reload(),650)};
addEventListener('hashchange',()=>{store();fort=1;location.reload()});addEventListener('pageshow',e=>{if(e.persisted&&location.hash.includes('neu'))location.reload()});
let last=0,takt=0,sek=0,sich=0;
function schritt(dt){T+=dt;ruhe+=((start?1:0)-ruhe)*Math.min(1,dt*(start?3:2.6));if(!start&&ruhe<.002)ruhe=0;for(let i=0;i<PLAN.length;i++)if(PLAN[i][0]<=T){const f=PLAN[i][1];PLAN.splice(i--,1);f()}
 const k=1-Math.exp(-dt*1.7);kam.d+=(kam.zd-kam.d)*k;kam.x+=(kam.zx-kam.x)*k;kam.z+=(kam.zz-kam.z)*k;if(!$('anfang').hidden||offen&&offen.fest){}else C.tick(s,lauf0,dt);ereignisse();zaehler(dt);blumen();schwarm(dt);gehen(dt);teilchen(dt);rauch(dt);if(kam.auf>0)kam.auf=Math.max(0,kam.auf-dt/2.4);if((sich+=dt)>8){sich=0;store()}if((sek+=dt)>.4){sek=0;anleitung()}}
function zeichne(){takt++;const e=kam.auf*kam.auf*kam.auf;kamera(kam.d*(1+e*.4),kam.x,kam.z-e*300);welt.uT.value=T;for(const i in HA)federn(HA[i],i);wildnis();faltern();schafe();tippBild();marken();if(takt%STUFEN[st][2]===0||takt<3)rd.shadowMap.needsUpdate=true;rd.render(sz,cam);blasen()}
function lauf(t){if(fort)return;requestAnimationFrame(lauf);const ms=t-last,dt=Math.min(.1,ms/1000||0);last=t;if(document.hidden||!$('regal').hidden)return;schritt(dt);zeichne();tempo(ms)}
addEventListener('resize',layout);document.addEventListener('visibilitychange',()=>{warm=mess=mz=0;if(document.hidden)store();else{last=performance.now();heim((Date.now()-s.at)/1e3)}});addEventListener('pagehide',store);
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();store()});cv.addEventListener('webglcontextrestored',()=>location.reload());
$('back').onclick=()=>{if(!$('regal').hidden){regalZu();return}if(!start&&s.schub>0&&!(offen&&offen.fest)){Sound.play('tap');startZeig();return}store();location.href='../index.html'};Sound.button($('snd'));
if(HALT)kam.auf=0;else kam.auf=start?0:s.tips.los?.45:1;if(start){ruhe=1;$('start').hidden=false}
heim((Date.now()-s.at)/1e3);stoecke();wege();leisten();layout();if(VW>VH*.8){sz.add(Tal.wald(1));Object.assign(sonne.shadow.camera,{left:-1700,right:1700});sonne.shadow.camera.updateProjectionMatrix()}kleid(sz);schritt(0);zeichne();requestAnimationFrame(()=>$('lade').classList.add('weg'));
if(TEST)window.__b={C,M,s,rd,sz,cam,schritt,zeichne,px,kauf,schieben,welt:lauf0,waldEin,landFenster,heim,get offen(){return offen},get stufe(){return st},setz(o){Object.assign(s,JSON.parse(JSON.stringify(o)));tz=s.t;tippWeg();stoecke();for(const i in HA)HA[i].neu=null;wege();Tal.boden(s);leisten();blick(1)}};
if(!HALT)requestAnimationFrame(lauf);
}
