// Bienenhof in 3D: das Tal. Ein einziges Gelände aus einem Guss mit einer gemalten Bodenkarte, Bach, Wald und Wege.
// Karte wie in bienen3d-core.js (x nach rechts, y nach vorn), in der Tiefe um ZS gestreckt.
(function(){
'use strict';
const T=THREE,C=BienenCore,M=BM,F=M.F,ZS=1.36;
const X=x=>x-552,Z=y=>(y-1000)*ZS;
const glatt=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)};
const zz=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)};
const rausch=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=glatt(0,1,x-i),v=glatt(0,1,y-j);return(zz(i,j)*(1-u)+zz(i+1,j)*u)*(1-v)+(zz(i,j+1)*(1-u)+zz(i+1,j+1)*u)*v};
let same=11;const R=()=>(same=same*16807%2147483647)/2147483647;
// ---------- Bach als weiche Linie ----------
const kurve=(P,n)=>{const o=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let k=0;k<n;k++){const t=k/n,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([f(0),f(1)])}}o.push(P[P.length-1]);return o};
const BL=kurve([[2300,560],[1700,600],...C.BACH,[-600,960],[-1200,900]],9);
function bachAb(x,y){let m=1e9;for(let i=1;i<BL.length;i++){const[a,b]=BL[i-1],[c,d]=BL[i],u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v))),e=Math.hypot(x-a-u*t,y-b-v*t);if(e<m)m=e}return m}
// ---------- Höhen: flaches Tal, Hänge rundherum, der Bach schneidet sich ein ----------
function hoehe(x,y){const ba=y<1300?bachAb(x,y):999,s=Math.max(38-x,x-1066),frei=glatt(70,300,ba);
 let h=glatt(600,140,y)*46+(glatt(0,320,s)*95+glatt(260,900,s)*150*rausch(x*.004+3,y*.004))*frei+glatt(120,-330,y)*170+glatt(-200,-700,y)*120*rausch(x*.004,y*.004+9);
 h+=(rausch(x*.011,y*.011)-.5)*7*glatt(70,140,ba);const u=glatt(C.BB+26,C.BB-10,ba);return h*(1-u)-24*u}
// ---------- Gelände ----------
const TX=-448,TY=-120,TW=2000,TH=2160,TK=.72;let BC,BT;
const GRUND='#7fbf55';
function gelaende(){const xs=[],ys=[];for(let v=-1500;v<-60;v+=Math.max(18,(-60-v)*.16))xs.push(v);for(let v=-60;v<=1164;v+=16)xs.push(v);for(let v=1180;v<2650;v+=Math.max(18,(v-1164)*.16))xs.push(v);
 for(let v=-1100;v<40;v+=Math.max(18,(40-v)*.16))ys.push(v);for(let v=40;v<1300;v+=v>600&&v<960?11:18)ys.push(v);for(let v=1300;v<2500;v+=36)ys.push(v);
 const n=xs.length,P=[],U=[],I=[],K=[],c=new T.Color(),dk=new T.Color(.86,.93,.86);ys.forEach((y,j)=>xs.forEach((x,i)=>{const h=hoehe(x,y);P.push(X(x),h,Z(y));U.push((x-TX)/TW,1-(y-TY)/TH);
  // große ruhige Farbflächen, innen wie außen gleich, damit nirgends eine Kante entsteht
  const f=rausch(x*.0042+2,y*.0055+4)>.52?1:.955;c.setScalar(f);if(h<-5)c.set(.8,.78,.72);else if(h>30)c.lerp(dk,Math.min(1,(h-30)/80));K.push(c.r,c.g,c.b);if(j<ys.length-1&&i<n-1){const a=j*n+i,b=a+n;I.push(a,b,a+1,b,b+1,a+1)}}));
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setIndex(I);g.computeVertexNormals();
 const m=new T.Mesh(g,new T.MeshLambertMaterial({map:BT,vertexColors:true}));m.receiveShadow=true;return m}
// ---------- Bodenkarte: Wiese, Wege, Beete, Ufer ----------
const WEG=[[500,1560],[490,1440],[484,1300],[486,1190],[520,1105],[640,1085],[655,1000],[640,920],[615,853],[592,780],[568,690],[590,592],[690,566],[722,500],[705,400],[600,392],[545,395]],
 STRASSE=[[1268,1950],[1256,1720],[1215,1560],[1080,1500],[880,1500],[700,1520],[500,1560],[330,1690],[190,1660]],GARTEN=[[500,1560],[640,1690],[840,1716]],
 HAUS=[[545,366],[395,344],[705,344],[245,328],[852,328],[470,226],[628,222],[786,208]];
const we=(g,P,b,f)=>{g.strokeStyle=f;g.lineWidth=b;g.lineCap=g.lineJoin='round';g.beginPath();kurve(P,8).forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()};
const klecks=(g,x,y,rx,ry,sd)=>{g.beginPath();for(let i=0;i<=40;i++){const a=i/40*Math.PI*2,k=1+.05*Math.sin(a*3+sd)+.035*Math.sin(a*5+sd*2.3)+.02*Math.sin(a*8+sd);g.lineTo(x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k)}g.fill()};
function boden(s){if(!BC){BC=document.createElement('canvas');BC.width=TW*TK;BC.height=TH*TK;BT=new T.CanvasTexture(BC);BT.colorSpace=T.SRGBColorSpace;BT.anisotropy=4}
 const g=BC.getContext('2d');same=77;g.setTransform(TK,0,0,TK,-TX*TK,-TY*TK);g.fillStyle=GRUND;g.fillRect(TX,TY,TW,TH);
 const x0=TX+90,x1=TX+TW-90,y0=TY+70,y1=TY+TH-70,rx=()=>x0+R()*(x1-x0),ry=()=>y0+R()*(y1-y0);
 for(let i=0;i<26;i++){const x=rx(),y=ry();g.fillStyle=i%2?'rgba(150,208,96,.55)':'rgba(104,178,74,.42)';klecks(g,x,y,90+R()*120,40+R()*50,i)}
 for(let i=0;i<230;i++){const x=rx(),y=ry(),r=16+R()*44;g.fillStyle=R()<.5?'rgba(156,214,104,.5)':'rgba(98,172,72,.34)';g.beginPath();g.ellipse(x,y,r,r*.5,0,0,7);g.fill()}
 const da=(x,y)=>C.FELD.some(([a,b])=>Math.hypot((x-a)/C.RX,(y-b)/C.RY)<1.12);
 for(let i=0;i<620;i++){const x=rx(),y=ry();if(da(x,y))continue;g.strokeStyle='rgba(78,156,62,.75)';g.lineWidth=2.4;g.lineCap='round';g.beginPath();for(const q of[-4,0,4]){g.moveTo(x+q*.5,y);g.lineTo(x+q*1.4,y-8+Math.abs(q)*.5)}g.stroke()}
 for(let i=0;i<230;i++){const x=rx(),y=ry();if(da(x,y))continue;g.fillStyle=['#fffaf0','#ffc0d0','#ffe27a'][Math.floor(R()*3)];for(const[u,v]of[[0,0],[8,3],[-6,5]]){g.beginPath();g.arc(x+u,y+v,2.7,0,7);g.fill()}}
 // Ufer
 we(g,BL.filter((_,i)=>!(i%6)),C.BB*2+58,'#7fbf52');we(g,BL.filter((_,i)=>!(i%6)),C.BB*2+40,'#f0d89c');
 // Wege: jenseits der Brücke erst, wenn sie steht
 const W=[STRASSE,WEG.slice(0,s.bruecke?99:8)];const D=C.haeuser(s);if(D||s.bruecke){const hx=HAUS.slice(0,Math.max(1,D)).map(p=>p[0]),a=Math.min(...hx,s.bruecke?600:999),b=Math.max(...hx,s.bruecke?705:0),gy=x=>394-Math.abs(x-552)*.075;if(b-a>20)W.push([[a,gy(a)],[(a+b)/2,gy((a+b)/2)],[b,gy(b)]]);HAUS.slice(0,D).forEach(([x,y],i)=>W.push(i<5?[[x,gy(x)],[x,y-14]]:[[x,y-14],[x-8,y+60],[x-26+(i-6)*20,gy(x)]]))}
 W.push([[500,1555],[480,1445],[380,1432],[178,1420]],[[380,1432],[590,1432]],[[190,1668],[330,1700]]);if(s.honig)W.push([[500,1560],[505,1672]]);if(s.saat)W.push(GARTEN);for(const p of W)we(g,p,40,'#d8bd7c');for(const p of W)we(g,p,33,'#f3dba4');
 g.fillStyle='#d8bd7c';klecks(g,500,1555,190,54,2);g.fillStyle='#f3dba4';klecks(g,500,1555,186,50.5,2);g.fillStyle='#d8bd7c';klecks(g,880,1492,190,40,5);g.fillStyle='#f3dba4';klecks(g,880,1492,186,36.5,5);
 for(let i=0;i<120;i++){const a=R()*6.283,q=Math.sqrt(R())*.9,h=i%2,x=(h?500:880)+Math.cos(a)*q*180,y=(h?1555:1492)+Math.sin(a)*q*(h?48:34);g.fillStyle=R()<.5?'rgba(255,247,218,.75)':'rgba(214,178,112,.5)';g.beginPath();g.ellipse(x,y,3+R()*6,2+R()*2.4,0,0,7);g.fill()}
 // Wiesen: Erde mit Furchen, bepflanzt mit dunklerem Grün
 C.FELD.forEach(([x,y,bo],f)=>{const q=s.feld[f],rx=C.RX*1.06,ry=C.RY*1.12;if(!q){g.fillStyle='rgba(104,178,72,.55)';klecks(g,x,y,rx,ry,f*1.7);return}
  if(q.b){g.fillStyle='#5fae48';klecks(g,x,y+3,rx,ry,f*1.7);g.fillStyle='#76bf50';klecks(g,x,y,rx*.965,ry*.95,f*1.7);g.save();klecks(g,x,y,rx*.965,ry*.95,f*1.7);g.clip();for(let i=-3;i<4;i++){g.strokeStyle='rgba(88,164,66,.6)';g.lineWidth=6;g.beginPath();g.moveTo(x-rx,y+i*21+5);g.quadraticCurveTo(x,y+i*21-6,x+rx,y+i*21+5);g.stroke()}g.restore()}
  else{g.fillStyle='#8a5a36';klecks(g,x,y+3,rx,ry,f*1.7);g.fillStyle='#b07a4a';klecks(g,x,y-1,rx*.965,ry*.94,f*1.7);g.save();klecks(g,x,y-1,rx*.965,ry*.94,f*1.7);g.clip();for(let i=-4;i<5;i++)for(const[d,c,l]of[[4,'#93623a',6],[-1,'#c48d59',3.4]]){g.strokeStyle=c;g.lineWidth=l;g.lineCap='round';g.beginPath();g.moveTo(x-rx,y+i*17+d+5);g.quadraticCurveTo(x,y+i*17+d-7,x+rx,y+i*17+d+5);g.stroke()}g.restore()}});
 BT.needsUpdate=true}
// ---------- Bach: klare Farbflächen, Schaum am Ufer, Schaumlinien ziehen mit ----------
function bach(u){const P=[],U=[],I=[],b=C.BB+24;let l=0;BL.forEach((p,i)=>{const a=BL[Math.max(0,i-1)],q=BL[Math.min(BL.length-1,i+1)],dx=q[0]-a[0],dy=q[1]-a[1],n=Math.hypot(dx,dy)||1;if(i)l+=Math.hypot(p[0]-a[0],p[1]-a[1]);for(const s of[-1,0,1]){P.push(X(p[0]-dy/n*s*b),-7,Z(p[1]+dx/n*s*b));U.push(l,s*b)}if(i<BL.length-1){const k=i*3;for(const e of[0,1])I.push(k+e,k+e+3,k+e+1,k+e+1,k+e+3,k+e+4)}});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('fl',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const m=new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide});
 m.onBeforeCompile=s=>{s.uniforms.uT=u;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 fl;varying vec2 vF;').replace('#include <begin_vertex>','#include <begin_vertex>\nvF=fl;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vF;uniform float uT;float hs(float x){return fract(sin(x*12.9898+4.1)*43758.5453);}').replace('#include <color_fragment>',`
  float r=abs(vF.y)+3.*sin(vF.x*.05+uT*.8)+2.*sin(vF.x*.021);vec3 z=mix(vec3(.07,.55,.73),vec3(.14,.68,.79),step(22.,r));z=mix(z,vec3(.42,.88,.82),step(40.,r));
  for(int i=0;i<5;i++){float k=float(i),le=150.+70.*hs(k+2.),q=vF.x/le-uT*(.30+.09*hs(k+3.))+hs(k*7.),n=floor(q),p=fract(q),c=-34.+17.*k+7.*sin(vF.x*.03+k*2.1)+9.*(hs(n*3.+k)-.5),w=(2.+2.2*hs(n+k*5.))*smoothstep(.0,.5,p)*sqrt(clamp((.7-p)/.05,0.,1.));z=mix(z,hs(n*2.+k*3.)>.5?vec3(1.,.995,.96):vec3(.50,.90,.90),step(abs(vF.y-c),w)*step(.05,w));}
  z=mix(z,vec3(1.,.995,.96),step(52.+1.5*sin(vF.x*.09+uT*1.6),r));diffuseColor.rgb=z;`)};
 const o=new T.Mesh(g,m);o.receiveShadow=true;o.frustumCulled=false;return o}
// ---------- Wald an den Hängen: eine Baumform, viele Bäume ----------
const TM=new T.Matrix4(),QU=new T.Quaternion(),EU=new T.Euler(),V=new T.Vector3(),S=new T.Vector3();
const BA=[];function wald(seite){same=seite?97:31;const L=[],ok1=(x,y)=>BA.every(p=>Math.hypot(p[0]-x,p[1]-y)>62)&&Math.hypot(x-1250,(y-1700)*.4)>70,ok=(x,y,d)=>L.every(p=>Math.hypot(p[0]-x,p[1]-y)>d)&&bachAb(x,y)>100&&!C.FELD.some(([a,b])=>Math.hypot((x-a)/(C.RX+42),(y-b)/(C.RY+46))<1)&&(y<1400||Math.max(20-x,x-1084)>0);
 for(const[x,y]of[[62,1105],[48,960],[1062,1090],[1078,1220],[44,640],[60,470],[1070,640],[36,1240],[1060,930],[1068,1330],[40,1330]])if(!seite)L.push([x,y,1]);
 if(seite)for(let i=0;i<1500&&L.length<120;i++){const x=i%2?1180+R()*760:-90-R()*760,y=-250+R()*2200;if(ok1(x,y)&&ok(x,y,64))L.push([x,y,1.1+R()*.6])}else
 for(let i=0;i<2600&&L.length<175;i++){const oben=i%3<2,x=oben?-330+R()*1780:(i%2?1090+R()*420:14-R()*420),y=oben?118-Math.pow(R(),.9)*620:150+R()*1700;if(oben||hoehe(x,y)>8){const k=oben?1.25+R()*.5:.95+R()*.7;if(ok(x,y,oben?66:58)&&ok1(x,y))L.push([x,y,k])}}
 if(!seite)BA.push(...L);const m=new T.InstancedMesh(M.baumGeo(),M.mat,L.length);L.forEach(([x,y,k],i)=>{EU.set(0,R()*6.3,0);TM.compose(V.set(X(x),hoehe(x,y)-3,Z(y)),QU.setFromEuler(EU),S.set(k*1.35,k*(1.25+R()*.25),k*1.35));m.setMatrixAt(i,TM)});m.castShadow=true;m.frustumCulled=false;return m}
function schmuck(){const b=new M.Bau();same=19;const S=(x,y,f)=>{const n=b.l.length,m=b.g.length;f(b);for(const g of[...b.l.slice(n),...b.g.slice(m)])g.translate(X(x),hoehe(x,y),Z(y))};
 for(const[x,y,r,c]of[[60,1480,17,F.rosa],[1046,1590,18,F.lila],[60,1660,15,F.weiss],[330,1470,11,F.rosa],[690,1455,12,F.weiss],[700,1770,14,F.rosa],[360,1775,14,F.lila],[1040,1740,16,F.weiss],[690,880,12,0],[300,745,12,F.weiss],[1035,860,14,F.rosa],[60,730,14,0],[640,430,10,F.rosa],[330,460,12,F.weiss]])S(x,y,b=>M.busch(b,0,0,r,c));
 // Steine und Schilf am Bach
 for(let i=10;i<BL.length-10;i++){const[x,y]=BL[i];if(x<-60||x>1170||Math.abs(x-615)<70)continue;const a=BL[i-1],dx=x-a[0],dy=y-a[1],n=Math.hypot(dx,dy)||1,q=i%2?1:-1,e=C.BB+8+R()*14,u=x-dy/n*e*q,v=y+dx/n*e*q;if(i%3===0)S(u,v,b=>{for(let k=0;k<4;k++){const z=(k-1.5)*5;b.zyl(1.5,1,30+k%3*7,0x5fae48,z,-6,k%2*4,{n:5,rz:(k-1.5)*-.09});if(k%2)b.kugel(2.9,F.holzd,z+(k-1.5)*3,22+k%3*7,k%2*4,{n:7,sy:2.2})}});else{const r=6+R()*7;S(u,v,b=>b.add(new T.IcosahedronGeometry(r,1),i%4?F.stein:F.steind,0,1,0,{sx:1.2+R()*.4,sy:.7,ry:R()*3,v:.35}))}}
 // Seerosen
 for(const[x,y]of[[250,806],[292,826],[905,800],[380,846]])S(x,y,b=>{b.zyl(10,10,1.6,0x4fae5a,0,17.4,0,{n:14});b.kugel(4,F.rosa,2,20.6,0,{n:8,sy:.8})});
 // Dorfbrunnen, der auf die Rückkehr der Leute wartet
 S(632,418,b=>{b.zyl(17,17,15,F.stein,0,0,0,{n:12});b.zyl(12,12,2,0x2f9fc4,0,14,0,{n:12,v:0});for(const q of[-1,1])b.box(4,34,4,F.holzd,q*15,8,0,{r:1});for(const q of[-1,1])b.box(20,4,26,F.dach,q*8,44,0,{rz:-q*.6,r:1});b.zyl(4,5,7,F.holzh,0,26,0,{n:8})});
 // Zäune
 S(300,1312,b=>M.zaun(b,0,0,300,0));S(760,1312,b=>M.zaun(b,0,0,360,0));
 return b.fertig()}
// Grundmauern des alten Dorfs, an denen wieder Häuser entstehen
function mauern(i){const b=new M.Bau();same=i*31+7;for(let k=0;k<11;k++){const u=k/11*4,e=Math.floor(u),f=u-e,[x,z]=e===0?[-38+f*76,-22]:e===1?[38,-22+f*44]:e===2?[38-f*76,22]:[-38,22-f*44];if(k%4===2)continue;const h=6+R()*9;b.box(15+R()*6,h,12,k%3?F.stein:F.steind,x,0,z,{r:2.5,ry:(e%2?1.57:0)+(R()-.5)*.3})}M.busch(b,-14+R()*20,-2,10+R()*4,[F.rosa,F.weiss,0][i%3]);M.busch(b,26,10,7);return b.fertig()}
window.Tal={wald,mauern,X,Z,ZS,hoehe,boden,kurve,WEG,STRASSE,HAUS,bachAb,bau(s,sz){boden(s);const u={value:0},g=gelaende(),w=wald(),d=schmuck();sz.add(g,bach(u),w,d);return{uT:u}}};
})();
