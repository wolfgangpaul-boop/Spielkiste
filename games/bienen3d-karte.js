// Bienenhof in 3D: zwei Ausblicke mit eigener Szene. Das Land mit seinen fünf Gebieten und der Honigbaum mit seinen Ästen.
// Beide werden erst gebaut, wenn man sie zum ersten Mal öffnet, und nutzen dieselben Modelle wie das Tal.
(function(){
'use strict';
const T=THREE,C=BienenCore,M=BM,F=M.F;
const glatt=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)};
let same=5;const R=()=>(same=same*16807%2147483647)/2147483647;
function licht(sz,w,h,y){const so=new T.DirectionalLight(0xffeccb,3.05);so.position.set(-700,1300+y,800);so.target.position.set(0,y,0);so.castShadow=true;so.shadow.mapSize.set(1024,1024);Object.assign(so.shadow.camera,{left:-w,right:w,top:h,bottom:-h,near:50,far:3600});so.shadow.bias=-.0006;so.shadow.normalBias=2.4;sz.add(so,so.target,new T.HemisphereLight(0xd4e8ff,0xe0bf96,1.8))}
const netz=(g,m)=>{const o=new T.Mesh(g,m||M.mat);o.castShadow=o.receiveShadow=true;return o};
function viele(geo,L,h){const m=new T.InstancedMesh(geo,M.mat,L.length),q=new T.Object3D();L.forEach(([x,y,k],i)=>{q.position.set(x,h(x,y)-2,y);q.rotation.y=i*2.4;q.scale.setScalar(k);q.updateMatrix();m.setMatrixAt(i,q.matrix)});m.castShadow=m.receiveShadow=true;m.frustumCulled=false;return m}
const wolkenM=new T.MeshToonMaterial({color:0xffffff,emissive:0x3a3f52,gradientMap:M.stufen});
// Kamera so weit zurück, dass ein Rechteck aus Punkten ganz ins Bild passt. oben und unten bleiben für die Leisten frei
function fassen(cam,P,neig,ziel,VW,VH,oben,unten){const v=new T.Vector3(),c=ziel.clone();cam.aspect=VW/VH;let D=2000;for(let i=0;i<16;i++){cam.near=D*.2;cam.far=D*4;cam.updateProjectionMatrix();cam.position.set(c.x,c.y+Math.sin(neig)*D,c.z+Math.cos(neig)*D);cam.lookAt(c);cam.updateMatrixWorld();let a=9,b=-9,d=9,e=-9;for(const p of P){v.copy(p).project(cam);a=Math.min(a,v.x);b=Math.max(b,v.x);d=Math.min(d,v.y);e=Math.max(e,v.y)}const hoch=2-(oben+unten)/VH*2,f=Math.max((b-a)/1.96,(e-d)/hoch),k=D*Math.tan(cam.fov*Math.PI/360),my=(d+e)/2+(oben-unten)/VH*(f);c.x+=(a+b)/2*k*cam.aspect;c.y+=my*k*Math.cos(neig);c.z-=my*k*Math.sin(neig);D*=f}}

// ---------- Das Land ----------
// Vorn die Imkerei, dann geht es am Fluss entlang hinauf bis zu den Bergen
const ORT=[[-175,400],[190,215],[-190,-10],[195,-205],[-70,-470]];
const hoch=(x,y)=>glatt(-330,-760,y)*150+Math.exp(-((x-215)**2/36000+(y+215)**2/20000))*70+glatt(380,900,Math.abs(x))*120*(.6+.4*Math.sin(y*.006+x*.004))+Math.sin(x*.011+1)*Math.sin(y*.013)*7;
const kurve=P=>Tal.kurve(P,10).map(p=>({x:p[0],z:p[1]}));
function landbild(){const W=1024,H=1024,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.setTransform(W/1500,0,0,H/1900,W/2,H*1050/1900);
 const fleck=(x,y,rx,ry,f,s)=>{g.fillStyle=f;g.beginPath();for(let i=0;i<=50;i++){const a=i/50*6.283,k=1+.08*Math.sin(a*3+s)+.05*Math.sin(a*5+s*2);g.lineTo(x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k)}g.fill()},zug=(P,b,f)=>{g.strokeStyle=f;g.lineWidth=b;g.lineCap=g.lineJoin='round';g.beginPath();P.forEach((p,i)=>i?g.lineTo(p.x,p.z):g.moveTo(p.x,p.z));g.stroke()};
 g.fillStyle='#7fbf55';g.fillRect(-800,-1100,1600,2000);for(let i=0;i<70;i++)fleck((R()-.5)*1400,-950+R()*1700,60+R()*90,34+R()*50,i%2?'rgba(156,214,104,.4)':'rgba(98,172,72,.35)',i);
 const [im,wa,ho,we,al]=ORT;fleck(...im,170,118,'#9fdc66',1);fleck(...im,130,84,'#b4e878',2);for(let i=0;i<150;i++){const a=R()*6.3,q=Math.sqrt(R())*140;fleck(im[0]+Math.cos(a)*q,im[1]+Math.sin(a)*q*.7,4.5,4.5,['#ffb3d1','#ffe04a','#bd8df0','#fffaf0'][i%4],i)}
 fleck(...wa,190,120,'#5fa554',3);fleck(...wa,150,90,'#4d9049',4);
 fleck(...ho,175,112,'#b9d667',5);[['#e9c95a','#d9b344'],['#8fc95a','#74b046'],['#c98c55','#b0733f']].forEach(([a,b],k)=>{const x=ho[0]-20+k*62,y=ho[1]+52;g.save();g.translate(x,y);g.rotate(-.12);g.fillStyle=a;g.fillRect(-28,-30,56,62);g.fillStyle=b;for(let i=0;i<5;i++)g.fillRect(-28+i*12,-30,5,62);g.restore()});
 fleck(...we,175,108,'#a8d65e',6);fleck(...we,140,80,'#c0b066',7);fleck(al[0],al[1]+20,240,110,'#a5d98c',8);fleck(al[0],al[1]-150,420,120,'#c3ccd8',9);
 const FL=kurve([[60,-760],[95,-430],[30,-250],[20,-110],[-20,90],[40,270],[10,420],[90,560],[130,760]]);zug(FL,58,'#d9bd80');zug(FL,46,'#f0dca6');zug(FL,34,'#fffaf0');zug(FL,28,'#3fbdd8');zug(FL.map(p=>({x:p.x-5,z:p.z})),8,'#8fe6ea');
 const WE=kurve([[im[0]+40,im[1]+50],[20,370],[150,300],[wa[0]-70,wa[1]+60],[70,140],[-60,80],[ho[0]+70,ho[1]+20],[-40,-70],[80,-140],[we[0]-70,we[1]+50],[70,-290],[-20,-370],[al[0]+30,al[1]+50]]);
 zug(WE,25,'#93b956');zug(WE,19,'#dcc084');zug(WE,12,'#ecd6a4');
 g.setTransform(1,0,0,1,0,0);g.strokeStyle='#7fbf55';g.lineWidth=6;g.strokeRect(0,0,W,H);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return{t,WE,FL}}
function land(kleid){const sz=new T.Scene();sz.background=new T.Color(0xbfe0c4);sz.fog=new T.Fog(0xbfe0c4,3400,5600);licht(sz,760,900,0);same=5;const{t,WE,FL}=landbild();
 // Das Bild deckt die Mitte, nach außen läuft sein grüner Rand weiter bis in den Dunst
 const g=new T.PlaneGeometry(5200,4200,150,120);g.rotateX(-Math.PI/2);g.translate(0,0,-800);const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){p.setY(i,hoch(p.getX(i),p.getZ(i)));uv.setXY(i,(p.getX(i)+750)/1500,1-(p.getZ(i)+1050)/1900)}g.computeVertexNormals();const bo=new T.Mesh(g,new T.MeshLambertMaterial({map:t}));bo.receiveShadow=true;sz.add(bo);
 const da=(o,x,y,k,ry)=>{o.position.set(x,hoch(x,y),y);o.scale.setScalar(k);o.rotation.y=ry||0;sz.add(o);return o},[im,wa,ho,we,al]=ORT;
 da(M.bau('haus',2),im[0]-62,im[1]-34,.86,.2);for(const[x,y,l]of[[20,-46,2],[66,-22,1],[98,18,3]])da(M.bau('stock',l),im[0]+x,im[1]+y,.95,-.1);['klee','lav','raps','sonne','korn','mohn','klee'].forEach((k,i)=>da(M.blume(k),im[0]-105+i*36,im[1]+34+(i%2)*28,.95));
 da(M.bau('forst',1),wa[0]+16,wa[1]-6,.72,-.1);['pilz','farn','finger'].forEach((k,i)=>da(M.blume(k),wa[0]-20+i*42,wa[1]+58,.9));
 da(M.bau('scheune',1),ho[0]-46,ho[1]-34,.86,.15);['mais','riese','weizen'].forEach((k,i)=>da(M.blume(k),ho[0]-10+i*42,ho[1]+34,.95));da(M.kuh(),ho[0]+72,ho[1]-46,.9,.4);da(M.kuh(),ho[0]+104,ho[1]-26,.9,2.4);
 const RB=[];for(let r=0;r<4;r++)for(let i=0;i<7;i++)RB.push([we[0]-104+i*32+r*6,we[1]-22+r*26,.82]);sz.add(viele(M.rebeGeo(),RB,hoch));da(M.bau('weingut',1),we[0]+26,we[1]-70,.62,-.1);
 for(const[x,y,k,r]of[[-250,-660,1.5,0],[60,-720,1.9,.7],[270,-650,1.4,1.6],[-440,-600,1.2,2]])da(M.berg(k),x,y,1,r);da(M.bau('huette',1),al[0]-20,al[1]+6,.92,.12);da(M.schaf(),al[0]+76,al[1]+38,.9,.3);
 const TA=[],LA=[];for(let i=0;i<900&&TA.length+LA.length<190;i++){const x=(R()-.5)*1300,y=-820+R()*1560,iw=Math.hypot((x-wa[0])/1.25,y-wa[1]);if(iw<118?Math.hypot(x-wa[0]-16,y-wa[1]-6)<66||y>wa[1]+34:ORT.some(([a,b])=>Math.hypot((x-a)/1.5,y-b)<112))continue;if(WE.some(q=>Math.hypot(q.x-x,q.z-y)<34)||FL.some(q=>Math.hypot(q.x-x,q.z-y)<50)||[...TA,...LA].some(q=>Math.hypot(q[0]-x,q[1]-y)<42))continue;(iw<118||y<-330||i%4===0?TA:LA).push([x,y,.85+R()*.35])}
 for(let i=0;i<150;i++){const x=(i%2?1:-1)*(660+R()*900),y=-900+R()*1700;(i%3?LA:TA).push([x,y,1+R()*.5])}
 sz.add(viele(M.tanneGeo(),TA,hoch),viele(M.baumGeo(),LA,hoch));
 // Über Gebieten, die noch verschlossen sind, hängen Wolken
 const WO=ORT.map(([x,y],n)=>{const m=new T.InstancedMesh(new T.IcosahedronGeometry(1,3),wolkenM,18),L=[];for(let i=0;i<18;i++){const a=i*2.4,q=Math.sqrt(i/18);L.push([Math.cos(a)*q*150,62+(1-q)*46+R()*14,Math.sin(a)*q*82,38+R()*20*(1.2-q)])}m.userData={L,x,y,k:1};m.castShadow=true;m.frustumCulled=false;sz.add(m);return m});
 const cam=new T.PerspectiveCamera(24,1,300,9000),q=new T.Object3D(),pf=netz(M.pfeilGeo());pf.castShadow=false;sz.add(pf);kleid(sz);
 return{sz,cam,layout(VW,VH){fassen(cam,[[-330,VW>VH?590:470],[330,VW>VH?590:470],[-330,-330],[330,-330],[0,-640]].map(([x,y])=>new T.Vector3(x,hoch(x,y),y)),.93,new T.Vector3(0,0,-60),VW,VH,66,24)},
  schritt(zeit,dt,s){WO.forEach((m,n)=>{const u=m.userData,z=n>=s.auf?1:0;u.k+=(z-u.k)*Math.min(1,dt*1.6);m.visible=u.k>.02;if(!m.visible)return;u.L.forEach(([a,h,b,r],i)=>{q.position.set(u.x+a*(2-u.k)+Math.sin(zeit*.3+i+n)*7,hoch(u.x,u.y)+h,u.y+b);q.scale.set(r*u.k*1.15,r*u.k*.8,r*u.k);q.updateMatrix();m.setMatrixAt(i,q.matrix)});m.instanceMatrix.needsUpdate=true});const[x,y]=ORT[s.g];pf.position.set(x,hoch(x,y)+165+Math.abs(Math.sin(zeit*3))*18,y);pf.scale.setScalar(1.7);pf.rotation.x=-.4},
  neu(g){WO[g].userData.k=1},ort:n=>{const[x,y]=ORT[n],b=y+[92,88,92,78,74][n];return new T.Vector3(x,hoch(x,b),b)}}}

// ---------- Der Honigbaum: unten die Äste der Imkerei, oben die der Bergalm. Gekaufte Äste stehen in voller Blüte ----------
const HOCH=[205,375,545,715,885],XY=[[-152,22,20],[0,-34,78],[152,22,20]],schatten=new T.MeshBasicMaterial({color:0x4d7a68});
function baum(kleid){const sz=new T.Scene();sz.background=new T.Color(0xcdebd2);licht(sz,520,820,560);same=9;const b=new M.Bau();
 // Hügel, Stamm und Äste
 const HU=new M.Bau();HU.kugel(900,0x8fd05a,0,-870,-60,{n:40,sy:1,v:.1});for(const[x,z,r,c]of[[-520,-900,420,0xa5dba0],[430,-1000,500,0xb2e0ac],[0,-1300,620,0xbfe6bd],[-1500,-1300,760,0xb2e0ac],[1500,-1300,820,0xa5dba0]])HU.kugel(r,c,x,-120,z,{n:26,v:.1});sz.add(HU.fertig(false));
 let x0=0;for(let i=0;i<10;i++){const y=i*104,r=62-i*5,x1=Math.sin(i*.9+.6)*13,l=Math.hypot(112,x1-x0);b.zyl(r+3,r-3,l+8,i%2?0xa06b3d:0x9a663a,(x0+x1)/2,y-8,0,{n:13,rz:-(x1-x0)/104,v:.12});x0=x1}
 for(const a of[-1.2,-.4,.5,1.3])b.add(new T.ConeGeometry(26,120,7),0x8a5a34,Math.sin(a)*66,14,Math.cos(a)*46,{rz:-Math.sin(a)*1.1,rx:Math.cos(a)*1});
 for(const h of HOCH)for(const q of[-1,1]){b.add(new T.CylinderGeometry(9,20,170,9),0x9a663a,q*82,h-22,4,{rz:-q*1.12,v:.12});b.add(new T.CylinderGeometry(4,8,64,7),0xa06b3d,q*128,h+34,-4,{rz:-q*.35})}
 for(let i=0;i<26;i++){const a=i*2.4,q=8+i*6.4;b.kugel(64+R()*26,i%2?F.laub:F.laubd,Math.cos(a)*q,1075+Math.sin(a)*q*.42+(i<8?46:0),Math.sin(a)*46-20,{n:10,v:.35})}
 sz.add(b.fertig());for(const[k,x,z,g]of[['klee',-150,150,1.3],['raps',-215,90,1.3],['lav',165,140,1.3],['mohn',235,80,1.3],['klee',90,190,1.2]]){const o=M.blume(k);o.position.set(x,-870+Math.sqrt(810000-x*x-(z+60)**2)-2,z);o.scale.setScalar(g);sz.add(o)}
 const ro=M.imkerin(F.gruen,{zopf:0xb5652f});ro.position.set(-92,18,150);ro.scale.setScalar(1.7);ro.rotation.y=.3;sz.add(ro);
 // Äste mit ihrem Zeichen
 const laub=n=>{const u=new M.Bau();for(let i=0;i<9;i++){const a=i*.7+n,q=54+i%3*9;u.kugel(27+i%3*5,i%2?F.laub:F.laubd,Math.cos(a)*q*1.02,Math.sin(a)*q*.72,-34-i%2*10,{n:9,v:.35})}for(let i=0;i<13;i++){const a=i*.483+n,q=57+i%3*15;for(const[c,r,z]of[[[0xffc2da,0xfffaf0,0xffe27a][i%3],7,0],[F.gold,3,5]])u.kugel(r,c,Math.cos(a)*q,Math.sin(a)*q*.72,-8+z+i%3*3,{n:7,sz:.6,v:0})}return u.fertig()};
 const E=[...C.BAUM.map((a,i)=>({a,x:XY[i%3][0],y:HOCH[a.g]+XY[i%3][1],z:XY[i%3][2]})),{a:{id:'krone',g:9},x:0,y:1092,z:104}].map((e,i)=>{const o=M.zeichen(e.a.id);o.position.set(e.x,e.y,e.z);o.scale.setScalar(e.a.id==='krone'?1.7:1.42);o.rotation.y=-.3;sz.add(o);const l=e.a.id==='krone'?null:laub(i);if(l){l.position.set(e.x,e.y,e.z);sz.add(l)}return Object.assign(e,{o,l,k:-1})});
 kleid(sz);const echt=new Map();for(const e of E)e.o.traverse(q=>q.isMesh&&echt.set(q,q.material));const cam=new T.PerspectiveCamera(20,1,300,9000);
 return{sz,cam,E,layout(VW,VH){fassen(cam,[[-222,0],[222,0],[-222,1180],[222,1180]].map(([x,y])=>new T.Vector3(x,y,40)),.06,new T.Vector3(0,600,0),VW,VH,62,26)},
  schritt(zeit,dt,s){E.forEach((e,i)=>{const an=C.hat(s,e.a.id),zu=e.a.g>=s.auf;if(e.zu!==zu){e.zu=zu;for(const[q,m]of echt){let p=q;while(p&&p!==e.o)p=p.parent;if(!p)continue;if(q.userData.kontur)q.visible=!zu;else q.material=zu?schatten:m}}
    if(e.k<0)e.k=an?1:0;e.k+=((an?1:0)-e.k)*Math.min(1,dt*3);if(e.l){e.l.visible=e.k>.02;e.l.scale.setScalar(Math.max(.01,e.k*(1+Math.sin(e.k*3.14)*.3)))}
    const frei=!an&&!zu&&s.t>=C.preisA(s,e.a);e.o.rotation.z=frei?Math.sin(zeit*5+i)*.09:0;e.o.rotation.y=-.3+Math.sin(zeit*.8+i)*.16;e.o.position.y=e.y+(zu?0:Math.sin(zeit*1.6+i)*3)})},
  ort:n=>new T.Vector3(E[n].x,E[n].y-46,E[n].z)}}
window.Karten={land,baum};
})();
