// Bienenhof in 3D: das Tal. Ein Gelände aus einem Guss, darauf eine gemalte Bodenkarte mit den Feldern, dazu Bach, Wald und Hof.
// Koordinaten wie in bienen3d-core.js: x nach rechts, y nach vorn (in der Szene z), Mitte des Tals ist 0,0.
(function(){
'use strict';
const T=THREE,C=BienenCore,M=BM,F=M.F,WALDG=window.STAND.g===1,ACKER=window.STAND.g===2,WEIN=window.STAND.g===3,ALM=window.STAND.g===4,LICHT=ACKER||WEIN||ALM,GRUND=['#7fbf55','#66ab58','#97c257','#b3bf5c','#85c274'][window.STAND.g],BB=42,HOF=[-290,712],TOR=[318,-690],FORST=[120,-850],WEISER=[352,690];
// Die Stimmung des Tals: Farben der Laubbäume, Ton des Bodens, Licht, Himmel und was durch die Luft fällt
const STIL=Object.assign({ton:[1,1,1]},{bluete:{laub:[0xffb3d0,0xff8fba,0xffd3e4,0xfff0f5],ton:[1.03,1.02,1],fall:[0xffb3d0,0xffd3e4]},herbst:{laub:[0xf08a2c,0xe05a2a,0xf6bb3a,0xc9482e],ton:[1.16,.95,.66],wild:[1.7,.95,.5],fall:[0xf08a2c,0xe05a2a,0xf6bb3a],sonne:0xffdfae},
 winter:{schnee:.5,ton:[1,1,1],fall:[0xffffff],luft:0xd6e6f2,sonne:0xfff4e6},mond:{ton:[.5,.74,1.3],sonne:0xb4c8ff,sk:.95,himmel:0x93abff,hk:1.1,luft:0x24406e,funken:1},abend:{ton:[1.02,.96,.92],sonne:0xffcf9e,sk:1.05,himmel:0xffd2c0,luft:0xf6c79a}}[C.talArt(window.STAND.tal).id]);
const glatt=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)};
const zz=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)};
const rausch=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=glatt(0,1,x-i),v=glatt(0,1,y-j);return(zz(i,j)*(1-u)+zz(i+1,j)*u)*(1-v)+(zz(i,j+1)*(1-u)+zz(i+1,j+1)*u)*v};
let same=11;const R=()=>(same=same*16807%2147483647)/2147483647;
const kurve=(P,n)=>{const o=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let k=0;k<n;k++){const t=k/n,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([f(0),f(1)])}}o.push(P[P.length-1]);return o};
// Der Bach läuft durch die Bachfelder der Karte, Zickzack wird etwas geglättet
const LP=C.K.lauf.map(i=>[C.FELD[i].x,C.FELD[i].y]),LG=LP.map((p,i)=>{const a=LP[i-1]||p,b=LP[i+1]||p;return[p[0],p[1]*.6+(a[1]+b[1])*.2]}),e0=LG[0],e1=LG[LG.length-1];
const BL=kurve([[e0[0]-1300,e0[1]+40],[e0[0]-560,e0[1]-30],[e0[0]-210,e0[1]+18],...LG,[e1[0]+210,e1[1]-18],[e1[0]+560,e1[1]+30],[e1[0]+1300,e1[1]-40]],9);
function bachAb(x,y){let m=1e9;for(let i=1;i<BL.length;i++){const[a,b]=BL[i-1],[c,d]=BL[i],u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v))),e=Math.hypot(x-a-u*t,y-b-v*t);if(e<m)m=e}return m}
function hoehe(x,y){const ba=Math.abs(y-e0[1])<520?bachAb(x,y):999,s=Math.abs(x)-500,frei=glatt(70,300,ba);
 let h=(glatt(0,320,s)*70+glatt(260,900,s)*140*rausch(x*.004+3,y*.004))*frei+glatt(-720,-1050,y)*90+glatt(-950,-1500,y)*130*rausch(x*.004,y*.004+9);
 h+=(rausch(x*.011,y*.011)-.5)*6*glatt(70,140,ba)*(s>-60||Math.abs(y)>610?1:.25);const u=glatt(BB+24,BB-10,ba);return h*(1-u)-24*u}
// ---------- Gelände mit Jahreszeiten: der Ton wechselt, im Winter deckt Schnee alles zu ----------
const TX=-1000,TY=-1080,TW=2000,TH=2500,TK=.72,jz={ton:{value:new T.Color(...STIL.ton)}};let BC,BT;const CO=new T.Color(),C2=new T.Color();
function gelaende(){const xs=[],ys=[];for(let v=-1900;v<-540;v+=Math.max(20,(-540-v)*.16))xs.push(v);for(let v=-540;v<=540;v+=15)xs.push(v);for(let v=560;v<1950;v+=Math.max(20,(v-540)*.16))xs.push(v);
 for(let v=-2100;v<-700;v+=Math.max(20,(-700-v)*.16))ys.push(v);for(let v=-700;v<800;v+=Math.abs(v-e0[1])<330?12:22)ys.push(v);for(let v=800;v<1900;v+=50)ys.push(v);
 const n=xs.length,P=[],U=[],I=[],K=[],c=new T.Color(),dk=new T.Color(.86,.93,.86);ys.forEach((y,j)=>xs.forEach((x,i)=>{const h=hoehe(x,y);P.push(x,h,y);U.push((x-TX)/TW,1-(y-TY)/TH);
  c.setScalar(rausch(x*.0042+2,y*.0055+4)>.52?1:.96);if(h<-5)c.set(.8,.78,.72);else if(h>30)c.lerp(dk,Math.min(1,(h-30)/80));K.push(c.r,c.g,c.b);if(j<ys.length-1&&i<n-1){const a=j*n+i,b=a+n;I.push(a,b,a+1,b,b+1,a+1)}}));
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setIndex(I);g.computeVertexNormals();
 const m=new T.MeshLambertMaterial({map:BT,vertexColors:true});m.onBeforeCompile=s=>{s.uniforms.uSn=M.schnee;s.uniforms.uTon=jz.ton;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform float uSn;uniform vec3 uTon;').replace('#include <color_fragment>',`#include <color_fragment>
  diffuseColor.rgb*=uTon;float fl=.5+.25*sin(vW.x*.021+sin(vW.z*.017)*2.)+.25*sin(vW.z*.026+sin(vW.x*.013)*2.3);
  vec3 we=mix(vec3(.60,.74,.90),vec3(.80,.88,.96),smoothstep(.2,.62,fl));diffuseColor.rgb=mix(diffuseColor.rgb,we,step(.01,uSn)*mix(1.,.4,smoothstep(.02,.1,diffuseColor.r-diffuseColor.g))*step(-4.,vW.y)*.93);`)};
 const o=new T.Mesh(g,m);o.receiveShadow=true;o.renderOrder=1;return o}
// ---------- Bodenkarte ----------
// Ein Weg am Talrand: vom Hof an den Feldern entlang, über den Steg und durchs Tor in den Wald. Ein zweiter Arm führt nach vorn hinaus
const [stx,sty]=BL.find(p=>p[0]>462),WEG=[[-290,770],[-190,772],[-60,726],[110,742],[250,716],[372,668],[452,560],[470,400],[448,230],[464,90],[474,-60],[stx+2,sty+110],[stx,sty],[stx-4,sty-110],[462,-440],[448,-560],[372,-628],[322,-690],[270,-770],[210,-822],[120,-822]].filter((p,k)=>k<11?p[1]>sty+170:k<14||p[1]<sty-170),ARM=[[250,716],[300,840],[270,1000],[330,1250],[335,1500]],PFAD=[WEG,ARM].map(p=>kurve(p,9));
const amWeg=(x,y,d)=>PFAD.some(P=>P.some(p=>Math.hypot(p[0]-x,p[1]-y)<d));
const klecks=(g,x,y,rx,ry,sd)=>{g.beginPath();for(let i=0;i<=40;i++){const a=i/40*Math.PI*2,k=1+.05*Math.sin(a*3+sd)+.035*Math.sin(a*5+sd*2.3)+.02*Math.sin(a*8+sd);g.lineTo(x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k)}g.fill()};
const strichZug=(g,P,b,f)=>{g.strokeStyle=f;g.lineWidth=b;g.lineCap=g.lineJoin='round';g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()};
// Ausgetretener Weg: überall ein bisschen anders breit, Gras wächst vom Rand herein, zwei Fahrspuren, Kiesel. Alle Wege werden Lage für Lage gemalt, so bleiben Kreuzungen sauber
function wege(g,PP,b){const dicht=PP.map(P=>{const o=[];for(let i=1;i<P.length;i++){const[a,c]=P[i-1],[d,e]=P[i],n=Math.max(1,Math.ceil(Math.hypot(d-a,e-c)/7));for(let k=0;k<n;k++)o.push([a+(d-a)*k/n,c+(e-c)*k/n,(e-c)/Math.hypot(d-a,e-c),-(d-a)/Math.hypot(d-a,e-c)])}return o});
 const lage=(f,w,un,sd)=>{g.fillStyle=f;dicht.forEach((D,j)=>D.forEach(([x,y,nx,ny],i)=>{const r=w*(1+un*(rausch(i*.13+sd,j*9+sd)-.5)*2),v=(rausch(i*.07+sd*3,j*5)-.5)*w*.35;g.beginPath();g.ellipse(x+nx*v,y+ny*v,r,r*.92,0,0,7);g.fill()}))};
 lage('#93b956',b*.74,.22,1);lage('#c2ab66',b*.56,.26,2);lage('#dcc084',b*.47,.24,3);lage('#ecd6a4',b*.36,.3,4);
 for(const q of[-1,1]){g.fillStyle='rgba(200,164,102,.5)';dicht.forEach((D,j)=>D.forEach(([x,y,nx,ny],i)=>{if(rausch(i*.1+q*4,j)<.3)return;g.beginPath();g.ellipse(x+nx*q*b*.2,y+ny*q*b*.2,4.6,3.4,0,0,7);g.fill()}))}
 dicht.forEach((D,j)=>D.forEach(([x,y,nx,ny],i)=>{if(rausch(i*.09+7,j+3)>.56){g.fillStyle='rgba(140,186,84,.85)';g.beginPath();g.ellipse(x+(R()-.5)*5,y+(R()-.5)*5,4+R()*3,3.4,0,0,7);g.fill()}
  if(R()<.3){const q=(R()-.5)*b*.8;g.fillStyle=R()<.5?'#f7ecd0':'#b99f6c';g.beginPath();g.ellipse(x+nx*q,y+ny*q,2+R()*3.4,1.6+R()*2,R()*3,0,7);g.fill()}
  if(R()<.5){const q=(R()<.5?-1:1)*b*(.46+R()*.24),u=x+nx*q,v=y+ny*q;halm(g,u,v,R()<.5?'#6fae48':'#8cc056')}}))}
const halm=(g,x,y,f)=>{g.strokeStyle=f;g.lineWidth=2.6;g.lineCap='round';g.beginPath();for(const q of[-4,0,4]){g.moveTo(x+q*.5,y);g.lineTo(x+q*1.5,y-9+Math.abs(q)*.5)}g.stroke()};
// Offene Wiese, je nach Lage etwas trockener oder satter, und die Erde der Beete
const TON=WALDG?{sonne:['#86c46a','#75683f'],bach:['#79bd72','#6d6a42'],wald:['#6fb163','#655f3c']}:ACKER?{sonne:['#cbd972','#8f6238'],bach:['#b2d568','#7f5a38'],wald:['#a9cf62','#7a5736']}:WEIN?{sonne:['#ddd67c','#a8794a'],bach:['#c4d26c','#97704a'],wald:['#c6c868','#8e6a42']}:ALM?{sonne:['#b3e08c','#7d7257'],bach:['#a2dca0','#6f6c58'],wald:['#9fd486','#6d674e']}:{sonne:['#b4dc68','#8a9a48'],bach:['#9fd76a','#7f9a4c'],wald:['#93cd5e','#74904a']},BUNT=WALDG?['#d8f08a','#b9e06d','#ff8a7a','#fff3dd','#a9baff','#8f9cf5','#f5a5dc','#f0f3a0','#b5dcc0','#ffd267','#8fe6f5','#e0a8ff']:ACKER?['#f2ffc0','#ffb066','#ffe27a','#ff7a62','#cfa0ea','#fff0a0','#8fd36a','#fff6b0','#ff8fa6','#ffc04a','#8fb8ff','#ffd84a']:WEIN?['#e9b8f2','#ff9a3a','#ff7fa0','#c9a2ff','#a86cc4','#e6eccb','#fff27a','#f0f9b4','#8f7cf0','#ffd25a','#ff7a70','#b79cff']:ALM?['#ffe04a','#6f8cff','#ff7a9c','#f4f6fb','#ffffff','#f0566a','#fffbe8','#f6c44a','#b58ad0','#a8ecff','#cfe6ff','#9af0d6']:['#ffb3d1','#ffe04a','#e577b4','#7f9dff','#bd8df0','#f3eaff','#ff7a62','#fff3f7','#ffb545','#9af0ea'];const TALB={bluete:['#ffc6da','#ff7fa8'],herbst:['#f0702a','#ff9a3a'],winter:['#ffffff','#b9e4ff'],mond:['#f4f1ff','#ffe98a'],abend:['#ff8f2e','#ffc93c']}[C.talArt(window.STAND.tal).id];if(window.STAND.tal>1&&TALB)BUNT.push(...TALB);
// Zwei feste Lagen werden einmal gemalt: unten der Wiesengrund, oben Halme, Ufer und Wege. Beim Setzen wird nur dazwischen neu gemalt, das geht ohne Stocken
const lage=()=>{const c=document.createElement('canvas');c.width=TW*TK;c.height=TH*TK;const g=c.getContext('2d');g.setTransform(TK,0,0,TK,-TX*TK,-TY*TK);return[c,g]};let UNTEN,OBEN;
function lagen(){const x0=TX+90,x1=TX+TW-90,y0=TY+70,y1=TY+TH-70,rx=()=>x0+R()*(x1-x0),ry=()=>y0+R()*(y1-y0);same=77;let g;[UNTEN,g]=lage();
 g.fillStyle=GRUND;g.fillRect(TX,TY,TW,TH);
 
 for(let i=0;i<26;i++){const x=rx(),y=ry();g.fillStyle=WALDG?i%2?'rgba(126,186,104,.5)':'rgba(74,138,82,.42)':i%2?'rgba(150,208,96,.55)':'rgba(104,178,74,.42)';klecks(g,x,y,90+R()*120,50+R()*60,i)}
 for(let i=0;i<230;i++){const x=rx(),y=ry(),r=16+R()*44;g.fillStyle=R()<.5?WALDG?'rgba(134,194,108,.45)':'rgba(156,214,104,.5)':WALDG?'rgba(78,142,80,.36)':'rgba(98,172,72,.34)';g.beginPath();g.ellipse(x,y,r,r*.6,0,0,7);g.fill()}
 ackerMalen(g);
 // Oben auf der Alm liegt noch Schnee
 if(ALM)for(let i=0;i<46;i++){const x=rx(),y=TY+80+Math.pow(R(),1.4)*560;g.fillStyle=i%3?'rgba(250,253,255,.92)':'rgba(222,236,248,.9)';if(!amWeg(x,y,70))klecks(g,x,y,34+R()*70,20+R()*30,i)}
 [OBEN,g]=lage();
 for(let i=0;i<1500;i++){const x=rx(),y=ry();if(imAcker(x,y,0))continue;if(Math.abs(x)<520&&Math.abs(y)<640&&i%3===0)continue;if(i%4)halm(g,x,y,R()<.5?'rgba(84,160,64,.75)':'rgba(170,218,108,.8)');else{g.fillStyle=['#fffaf0','#ffc0d0','#ffe27a'][Math.floor(R()*3)];for(const[u,v]of[[0,0],[8,3],[-6,5]]){g.beginPath();g.arc(x+u,y+v,2.6,0,7);g.fill()}}}
 // Ufer: Sand, mal breiter, mal schmaler
 for(const[f,w,sd]of[['#6fb84c',BB+32,1],['#d9bd80',BB+22,2],['#f0dca6',BB+15,3]]){g.fillStyle=f;BL.forEach((p,i)=>{const q=BL[i+1]||p,n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/9)||1;for(let k=0;k<n;k++){const x=p[0]+(q[0]-p[0])*k/n,y=p[1]+(q[1]-p[1])*k/n,r=w+(rausch(x*.03+sd,sd*7)-.5)*18;g.beginPath();g.arc(x,y+(rausch(x*.02,sd)-.5)*12,r,0,7);g.fill()}})}
 g.fillStyle='#c2ab66';klecks(g,-250,775,150,52,2);g.fillStyle='#e6cc94';klecks(g,-250,775,140,45,2);wege(g,PFAD,58);}
// Rund um den Bauernhof liegen bestellte Äcker: Mitte, halbe Breite, halbe Tiefe, Drehung, zwei Erdtöne, was darauf wächst
const AECKER=WEIN?[[-235,985,245,118,-.05,'#cdb173','#b3965a','rebe'],[-330,-850,235,112,.05,'#cdb173','#b3965a','rebe'],[-20,1245,290,92,.03,'#cdb173','#b3965a','rebe'],[740,820,190,190,.1,'#cdb173','#b3965a','rebe'],[-780,250,190,260,-.04,'#cdb173','#b3965a','rebe'],[800,-150,200,260,.05,'#cdb173','#b3965a','rebe']]:ACKER?[[-235,985,245,118,-.05,'#d9b04a','#c49a3c','weizen'],[-330,-850,235,112,.05,'#a06c40','#8a5a34','kohl'],[-20,1245,290,92,.03,'#a06c40','#8a5a34','salat'],[740,820,190,190,.1,'#d9b04a','#c49a3c','weizen'],[-780,250,190,260,-.04,'#d9b04a','#c49a3c','weizen'],[800,-150,200,260,.05,'#a06c40','#8a5a34','kohl']]:[];
const imAcker=(x,y,r)=>AECKER.some(([a,b,w,h,d])=>{const u=x-a,v=y-b,c=Math.cos(d),s=Math.sin(d);return Math.abs(u*c+v*s)<w+r&&Math.abs(v*c-u*s)<h+r});
function ackerMalen(g){for(const[x,y,w,h,d,c1,c2]of AECKER){const form=(m,sd)=>{g.beginPath();for(let i=0;i<=90;i++){const a=i/90*Math.PI*2,c=Math.cos(a),s=Math.sin(a),k=Math.pow(Math.pow(Math.abs(c),5)+Math.pow(Math.abs(s),5),-.2)*(1+.025*Math.sin(a*5+sd)+.018*Math.sin(a*11+sd));g.lineTo(c*k*(w+m),s*k*(h+m))}g.closePath()};g.save();g.translate(x,y);g.rotate(d);g.fillStyle='rgba(126,178,74,.8)';form(16,x);g.fill();g.fillStyle='#b9b562';form(7,x+1);g.fill();g.fillStyle=c1;form(0,x+2);g.fill();g.clip();g.lineWidth=11;g.strokeStyle=c2;for(let v=-h;v<h+20;v+=27){g.beginPath();for(let u=-w-20;u<=w+20;u+=14)g.lineTo(u,v+Math.sin(u*.02+v)*3);g.stroke()}g.restore()}}
function saaten(){const gr=new T.Group();for(const art of WEIN?['rebe']:['weizen','kohl','salat']){const L=[];for(const[x,y,w,h,d,,,k]of AECKER)if(k===art&&(Math.abs(x)<500||innerWidth>innerHeight*.8)){const weit=art==='weizen'?46:art==='rebe'?41:56,c=Math.cos(d),s=Math.sin(d);for(let v=-h+24;v<=h-14;v+=art==='weizen'?37:art==='rebe'?48:54)for(let u=-w+26;u<=w-22;u+=weit){const a=u+(R()-.5)*10,b=v+(R()-.5)*6;if(bachAb(x+a*c-b*s,y+a*s+b*c)>84)L.push([x+a*c-b*s,y+a*s+b*c,(art==='weizen'?1.05:1)*(.9+R()*.25)])}}
 {const m=new T.InstancedMesh(M.saatGeo(art),M.mat,L.length);L.forEach(([x,y,k],i)=>{EU.set(0,i*2.4,0);TM.compose(V.set(x,hoehe(x,y)-1,y),QU.setFromEuler(EU),S.set(k,k,k));m.setMatrixAt(i,TM)});m.receiveShadow=true;m.frustumCulled=false;m.userData.ohne=1;gr.add(m)}}return gr}
const FX=-500,FY=-640,FW=1000,FH=1280;
function boden(s){const neu=!BC;let g;if(neu){lagen();[BC]=lage();BT=new T.CanvasTexture(BC);BT.colorSpace=T.SRGBColorSpace;BT.anisotropy=4}g=BC.getContext('2d');g.save();
 if(neu)g.setTransform(1,0,0,1,0,0),g.drawImage(UNTEN,0,0);else{g.beginPath();g.rect(FX,FY,FW,FH);g.clip();g.setTransform(1,0,0,1,0,0);const q=[(FX-TX)*TK,(FY-TY)*TK,FW*TK,FH*TK];g.drawImage(UNTEN,...q,...q)}g.setTransform(TK,0,0,TK,-TX*TK,-TY*TK);
 // Zugewachsenes: dunkler Grund. Offene Wiese: die Böden gehen weich ineinander über, ohne Raster
 const E=C.FELD.map((f,i)=>({f,i})).filter(({i})=>C.K.art[i]!=='bach');
 for(const{f,i}of E)if(!s.feld[i]){g.fillStyle='rgba(78,146,58,.55)';klecks(g,f.x,f.y,84,78,i*1.7)}
 for(const[r,a]of[[110,.16],[105,.32],[100,.48],[95,.64],[90,.8],[85,1]])for(const{f,i}of E)if(s.feld[i]){g.fillStyle='#'+CO.set(GRUND).lerp(C2.set(TON[C.K.boden[i]][0]),a).getHexString();klecks(g,f.x,f.y,r,r*.93,i*1.7)}
 // Mit jeder neuen Blume wird die offene Wiese bunter: kleine Streublumen in allen Farben, die schon geblüht haben
 const eng=Math.max(0,Math.min(1,(s.feld.filter(f=>f&&f!==1).length-9)/9)); // im vollen Tal weniger, sonst flimmert der Boden zwischen den Beeten
 for(const{f,i}of E)if(s.feld[i]){let q=i*733+5;const R=()=>(q=q*16807%2147483647)/2147483647;R();for(let k=0,n=Math.round((4+s.best*5)*(1-.88*eng));k<n;k++){const a=R()*6.3,r=Math.sqrt(R())*88,x=f.x+Math.cos(a)*r,y=f.y+Math.sin(a)*r*.9,c=BUNT[Math.floor(R()*s.best)];g.fillStyle=c;for(let m=0;m<4;m++){g.beginPath();g.arc(x+[-3,3,0,0][m],y+[0,0,-3,3][m],2.7,0,7);g.fill()}g.fillStyle='#fff6c9';g.beginPath();g.arc(x,y,1.8,0,7);g.fill()}}
 // Beete, jedes für sich
 for(const[w,a]of[[1,.55],[.84,.8]]){g.globalAlpha=a;for(const{f,i}of E)if(s.feld[i]&&s.feld[i].b){g.fillStyle=TON[C.K.boden[i]][1];klecks(g,f.x,f.y+3,72*w,65*w,i*2.3)}}g.globalAlpha=1;
 g.setTransform(1,0,0,1,0,0);if(neu)g.drawImage(OBEN,0,0);else{const q=[(FX-TX)*TK,(FY-TY)*TK,FW*TK,FH*TK];g.drawImage(OBEN,...q,...q)}g.restore();
 BT.needsUpdate=true}
// ---------- Bach ----------
function bach(u){const P=[],U=[],I=[],b=BB+24;let l=0;BL.forEach((p,i)=>{const a=BL[Math.max(0,i-1)],q=BL[Math.min(BL.length-1,i+1)],dx=q[0]-a[0],dy=q[1]-a[1],n=Math.hypot(dx,dy)||1;if(i)l+=Math.hypot(p[0]-a[0],p[1]-a[1]);for(const s of[-1,0,1]){P.push(p[0]-dy/n*s*b,-7,p[1]+dx/n*s*b);U.push(l,s*b)}if(i<BL.length-1){const k=i*3;for(const e of[0,1])I.push(k+e,k+e+3,k+e+1,k+e+1,k+e+3,k+e+4)}});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('fl',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const m=new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide});
 m.onBeforeCompile=s=>{s.uniforms.uT=u;s.uniforms.uSn=M.schnee;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 fl;varying vec2 vF;').replace('#include <begin_vertex>','#include <begin_vertex>\nvF=fl;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vF;uniform float uT,uSn;float hs(float x){return fract(sin(x*12.9898+4.1)*43758.5453);}').replace('#include <color_fragment>',`
  float r=abs(vF.y)+3.*sin(vF.x*.05+uT*.8)+2.*sin(vF.x*.021);vec3 z=mix(vec3(.07,.55,.73),vec3(.14,.68,.79),step(20.,r));z=mix(z,vec3(.42,.88,.82),step(37.,r));
  for(int i=0;i<5;i++){float k=float(i),le=150.+70.*hs(k+2.),q=vF.x/le-uT*(.30+.09*hs(k+3.))+hs(k*7.),n=floor(q),p=fract(q),c=-32.+16.*k+7.*sin(vF.x*.03+k*2.1)+9.*(hs(n*3.+k)-.5),w=(2.+2.2*hs(n+k*5.))*smoothstep(.0,.5,p)*sqrt(clamp((.7-p)/.05,0.,1.));z=mix(z,hs(n*2.+k*3.)>.5?vec3(1.,.995,.96):vec3(.50,.90,.90),step(abs(vF.y-c),w)*step(.05,w));}
  z=mix(z,vec3(.80,.93,.98),step(47.-uSn*30.,r)*step(.05,uSn));z=mix(z,vec3(1.,.995,.96),step(49.+1.5*sin(vF.x*.09+uT*1.6),r));diffuseColor.rgb=z;`)};
 const o=new T.Mesh(g,m);o.receiveShadow=true;o.frustumCulled=false;return o}
// ---------- Wald: eine Baumform, viele Bäume, jeder mit eigener Herbstfarbe ----------
const TM=new T.Matrix4(),QU=new T.Quaternion(),EU=new T.Euler(),V=new T.Vector3(),S=new T.Vector3(),WALD=[];
const besetzt=(x,y)=>ALM&&y<-1010||amWeg(x,y,62)||imAcker(x,y,42)||[[HOF,125],[FORST,150],[TOR,80],[WEISER,50]].some(([p,d])=>Math.hypot(x-p[0],y-p[1])<d);
function wald(seite){same=seite?97:31;const L=[],alt=WALD.flatMap(m=>m.userData.L),ok=(x,y,d)=>L.concat(alt).every(p=>Math.hypot(p[0]-x,p[1]-y)>d)&&bachAb(x,y)>95&&!besetzt(x,y)&&(x<-478||x>520||y<-640||y>830);
 if(!seite)C.K.art.forEach((a,i)=>a==='baum'&&L.push([C.FELD[i].x,C.FELD[i].y+6,1.9])),L.push([-430,905,1.3],[-338,968,1.1],[-352,868,.9],[-110,935,1.2],[20,890,1],[90,985,1.4],[-20,1030,1.2],[420,925,1.2],[470,1010,1.4],[180,900,.9],[-230,1040,1.3],[-520,1040,1.4]);if(LICHT)for(let i=L.length;i--;)if(imAcker(L[i][0],L[i][1],42))L.splice(i,1);
 for(let i=0;i<3200&&L.length<(LICHT?seite?60:95:seite?130:190);i++){const oben=i%2,x=seite?(i%4<2?-1:1)*(760+R()*760):oben?(R()-.5)*1500:(i%4?1:-1)*(505+R()*280),y=seite?-1100+R()*2100:oben?-665-Math.pow(R(),.8)*560:-650+R()*1600;const k=y<-640?1.2+R()*.5:1+R()*.6;if(ok(x,y,LICHT?92:y<-640?66:78))L.push([x,y,k])}
 // Im Wald sind die meisten Bäume Tannen
 const BG=()=>M.baumGeo(STIL.laub),gr=new T.Group();for(const[geo,LL,nadel]of WALDG?[[M.tanneGeo(),L.filter((_,i)=>i>2&&i%4),1],[BG(),L.filter((_,i)=>i<3||i%4===0)]]:WEIN?[[M.zypGeo(),L.filter((_,i)=>i>2&&i%5<3),1],[BG(),L.filter((_,i)=>i<3||i%5>2)]]:ALM?[[M.tanneGeo(),L.filter((_,i)=>i>2),1],[BG(),L.slice(0,3)]]:[[BG(),L]]){const m=new T.InstancedMesh(geo,M.mat,LL.length);m.userData.L=LL;LL.forEach(([x,y,k],i)=>{EU.set(0,R()*6.3,0);TM.compose(V.set(x,hoehe(x,y)-3,y),QU.setFromEuler(EU),S.set(k*1.35,k*(1.25+R()*.25),k*1.35));m.setMatrixAt(i,TM);if(STIL.laub&&!nadel)m.setColorAt(i,C2.set(STIL.laub[(i*7+(i>>2))%STIL.laub.length]))});if(STIL.schnee)M.verschneit(geo);m.castShadow=true;m.frustumCulled=false;WALD.push(m);gr.add(m)}return gr}
// Was in so einem Tal eben steht und liegt. Alles klein und am Rand, nichts davon lässt sich antippen
function schmuck(){const b=new M.Bau();same=19;const S=(x,y,f,ry)=>{const n=b.l.length,m=b.g.length;f(b);for(const g of[...b.l.slice(n),...b.g.slice(m)]){if(ry)g.rotateY(ry);g.translate(x,hoehe(x,y),y)}};
 const gras=(b,k,c)=>{for(let i=0;i<k;i++){const a=i*2.4,h=13+i*5%9;b.add(new T.ConeGeometry(2.5,h,3),c||(i%2?F.laub:F.laubd),Math.cos(a)*5,h/2,Math.sin(a)*4,{rz:-Math.cos(a)*.35,rx:Math.sin(a)*.3})}},stein=(b,x,z,r)=>b.add(new T.IcosahedronGeometry(r,1),r>9?F.stein:F.steind,x,r*.25,z,{sx:1.2,sy:.75,ry:r+x,v:.35});
 for(const[x,y,r,c]of[[-450,560,17,F.rosa],[-466,430,13,0],[-470,-60,15,F.weiss],[-462,-420,18,0],[-440,-560,14,F.lila],[540,610,16,F.weiss],[545,250,17,0],[548,-300,15,F.rosa],[-420,820,16,F.lila],[60,650,13,0],[-120,-640,15,F.weiss],[120,-634,13,0],[-300,-640,17,0]])S(x,y,b=>{M.busch(b,0,0,r,c);if(r>15){M.busch(b,-r*1.3,8,r*.7,0);gras(b,5)}});
 // Gras und Steine säumen Wege und Talrand
 for(let i=0;i<170;i++){const x=(R()-.5)*1160,y=-660+R()*1520;const am=amWeg(x,y,48);if(amWeg(x,y,29)||bachAb(x,y)<72||C.FELD.some(f=>Math.hypot(f.x-x,f.y-y)<74)||Math.hypot(x-HOF[0],y-HOF[1])<90)continue;S(x,y,b=>{gras(b,3+i%4);if(am&&i%3===0||i%11===0)stein(b,10,4,4+R()*7)})}
 // alte Bäume mit Farn und Wurzelsteinen, Findlinge
 C.K.art.forEach((a,i)=>{const p=C.FELD[i];if(a==='fels')S(p.x,p.y,b=>{for(const[x,z,r]of[[-20,-8,30],[21,3,23],[-4,27,13],[35,-20,12],[-48,14,9]])stein(b,x,z,r);M.busch(b,-40,-16,10,0);gras(b,5);});if(a==='baum')S(p.x,p.y,b=>{for(let k=0;k<4;k++)stein(b,Math.cos(k*1.7+i)*44,Math.sin(k*1.7+i)*38,6+k%3*3);M.busch(b,34,18,10,0);for(const[x,z]of[[-36,20],[8,40],[-42,-8]])for(let k=0;k<5;k++)b.add(new T.ConeGeometry(4,20,3),0x5aa348,x+Math.cos(k*1.25)*8,8,z+Math.sin(k*1.25)*7,{rz:-Math.cos(k*1.25)*.9,rx:Math.sin(k*1.25)*.9,sz:.5})})});
 // Schilf, Steine und Seerosen am Bach
 for(let i=6;i<BL.length-6;i++){const[x,y]=BL[i];if(Math.abs(x)>680||Math.abs(x-stx)<52)continue;const a=BL[i-1],dx=x-a[0],dy=y-a[1],n=Math.hypot(dx,dy)||1,q=R()<.5?1:-1,e=BB+4+R()*14,u=x-dy/n*e*q,v=y+dx/n*e*q;if(R()<.3)S(u,v,b=>{for(let k=0;k<5;k++){const z=(k-2)*5;b.zyl(1.5,1,22+k*5%11,0x5fae48,z,-6,k%2*5,{n:5,rz:(k-2)*-.09});if(k%2)b.kugel(2.9,F.holzd,z+(k-2)*2.4,14+k*5%11,k%2*5,{n:7,sy:2.2})}});else S(u,v,b=>{stein(b,0,0,5+R()*7);if(R()<.5)stein(b,12,5,3+R()*4)})}
 for(const k of[.42,.45,.6]){const[x,y]=BL[Math.floor(BL.length*k)];S(x+8,y-16,b=>{b.zyl(10,10,1.6,0x4fae5a,0,17.4,0,{n:14});b.kugel(4,F.rosa,2,20.6,0,{n:8,sy:.8})})}
 // Steg aus Bohlen, wo der Weg den Bach quert
 S(stx,sty,b=>{for(let i=0;i<12;i++){const u=i/11*2-1;b.box(50,5,11.4,i%3?F.holzh:F.holz,(i*7%5-2)*.8,22+7*(1-u*u),u*62,{r:1.4,rx:u*.12})}for(const q of[-1,1]){for(const u of[-.9,0,.9])b.box(5,24,5,F.holzd,q*25,20+7*(1-u*u),u*62,{r:1.4});b.box(3.6,3.6,122,F.holz,q*25,44,0,{r:1})}});
 // Hof: Holzstoß, Schubkarre, Hackklotz, Brunnentrog, Zaun, Wegweiser
 const st=(b,x,y,z,l,r)=>{b.add(new T.CylinderGeometry(r,r,l,9),F.holz,x,y,z,{rx:Math.PI/2,v:.12});b.add(new T.CylinderGeometry(r*.8,r*.8,1.6,9),F.holzh,x,y,z+l/2,{rx:Math.PI/2,v:0})};
 S(-392,742,b=>{for(let r=0;r<3;r++)for(let i=0;i<5-r;i++)st(b,(i-2+r/2)*12,6+r*10,0,30,5.8)});S(-428,560,b=>{b.zyl(14,12,15,F.holz,0,0,0,{n:11});b.zyl(11,11,1.6,F.holzh,0,14.4,0,{n:11,v:0});stein(b,20,6,6);gras(b,4)});
 S(-168,712,b=>{b.box(54,16,24,F.holz,0,0,0,{r:3});b.box(46,3,16,0x4fc0dc,0,14.5,0,{r:1,v:0});b.box(7,34,7,F.holzd,-30,0,-4,{r:2});b.box(16,4,4,F.steind,-22,27,-4,{r:1})},.12);
 S(-500,-250,b=>{b.add(new T.CylinderGeometry(9,11,74,10),F.holz,0,8,0,{rz:Math.PI/2});b.kugel(8,F.laub,14,16,4,{n:7,sy:.5});gras(b,6)},.5);
 for(const[x,y,l,r]of[[-330,-640,200,.03],[-60,-650,210,-.04],[160,-652,150,.02],[170,628,190,-.06],[-90,640,170,.05]])S(x,y,b=>M.zaun(b,0,0,l,0),r);
 // Nichts davon steht im Bach, egal wie er in diesem Tal läuft
 const SB=(x,y,f,ry)=>bachAb(x,y)>90&&S(x,y,f,ry);
 // Trockenmauern und Fässer am Weinberg, Findlinge und Milchkannen auf der Alm
 if(WEIN){for(const[x,y,l,r]of[[-250,850,430,.05],[-330,-722,400,-.05]])SB(x,y,b=>{for(let i=0,n=Math.round(l/21);i<n;i++)for(let k=0;k<2;k++)b.box(21+i*7%5,11,15,[0xe2cfa8,0xd2bd94,0xeddcb8][(i*2+k)%3],(i-n/2+k*.5)*21,k*9,0,{r:3.4,ry:(i%3-1)*.05})},r);for(const[x,y,q]of[[-424,628,.2],[500,508,-.5],[74,846,.4]])SB(x,y,b=>{for(const[u,v]of[[-14,0],[14,2]]){b.zyl(11,11,25,F.holz,u,0,v,{n:12});for(const k of[4,17])b.zyl(12,12,2.6,F.dunkel,u,k,v,{n:12,v:0})}},q)}
 if(ALM){for(const[x,y,k]of[[-455,615,1],[505,520,1.2],[-500,-330,1.5],[-120,870,1.1],[70,1060,1.5],[-300,1000,1.7],[548,-60,1.4],[-400,1180,1.4]])SB(x,y,b=>{for(const[u,v,r]of[[0,0,24],[27,8,14],[-20,14,10]])b.add(new T.IcosahedronGeometry(r*k,1),r>20?0xb8c0cd:0xcbd1db,u*k,r*k*.4,v*k,{sy:.8,ry:u+x,v:.35});gras(b,5)});SB(-178,668,b=>{for(const x of[-10,10]){b.zyl(8,8,14,0xc3cfdc,x,0,0,{n:11});b.zyl(8,5,5,0xd5dfe9,x,14,0,{n:11,v:0})}})}
 if(ACKER){SB(-415,640,b=>{M.ballenB(b,-20,0,0,16,32,.2);M.ballenB(b,20,0,6,16,32,-.1);M.ballenB(b,0,29,3,16,32,.05)});SB(455,-600,b=>M.ballenB(b,0,0,0,17,34,.6));SB(505,505,b=>M.ballenB(b,0,0,0,17,34,-.4));for(const[x,y,l,r]of[[-250,850,430,-.05],[-330,-722,400,.05]])SB(x,y,b=>M.zaun(b,0,0,l,0),-r)}
 S(...WEISER,b=>{b.box(8,78,8,F.holzd,0,0,0,{r:2});for(const[y,q,c]of[[60,1,F.holzh],[45,-1,F.holzh],[30,1,F.holz]]){b.box(44,11,5,c,q*13,y,5,{r:1.4,ry:q*-.2});b.add(new T.ConeGeometry(7.6,10,4),c,q*39,y+5.5,5-q*0,{rz:-q*Math.PI/2,sz:.4,v:0})}gras(b,6);stein(b,-12,6,8)},-.1);
 return b.fertig()}
M.schnee.value=STIL.schnee||0;
window.Tal={STIL,PFAD,bachAb,HOF,TOR,FORST,WEISER,hoehe,boden,kurve,wald,jz,bau(s,sz){boden(s);const u={value:0};sz.add(gelaende(),bach(u),wald(),schmuck());if(AECKER.length)sz.add(saaten());if(ALM)for(const[x,y,k,r]of[[-470,-1330,2.5,0],[90,-1500,3.4,.7],[620,-1350,2.6,1.6],[-1150,-1200,2.8,2],[1250,-1150,3,.4]]){const o=M.berg(k);o.position.set(x,hoehe(x,y)-40,y);o.rotation.y=r;sz.add(o)}return{uT:u}}};
})();
