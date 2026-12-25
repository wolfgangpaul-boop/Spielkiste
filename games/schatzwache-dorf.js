// Schatzwache: das Schatzdorf. Startbild und Zuhause: Häuser wachsen mit der Forschung, der Goldhaufen mit der Erfahrung,
// am Tor stehen die eigenen Türme, auf dem Platz die goldenen Häuptlinge der gewonnenen Karten.
(function(){
'use strict';
const T=THREE,M=Modelle,A=SchatzModelle,F=M.F,PI=Math.PI,B=()=>new M.Bau();
const ST=0xc9bfae,SD=0x968b80,EISEN=0x41424f,GOLD=0xffc93c,ROT=0xd8432f,BLAU=0x3f86c8,PUTZ=0xffefd2,GLAS=0xffe08a,GLUT=0xff8a2c;
// ---------- Baukasten ----------
function dach(b,w,d,h,c,x,y,z,quer){const u=B(),n=4,ue=9,D=d/2+ue,H=h*D/(d/2),a=Math.atan2(H,D),L=Math.hypot(H,D),c2=new T.Color(c).multiplyScalar(.84),s=new T.Shape();s.moveTo(-d/2,0);s.lineTo(d/2,0);s.lineTo(0,h);u.add(new T.ExtrudeGeometry(s,{depth:w-4,bevelEnabled:false}),PUTZ,-(w-4)/2,0,0,{ry:PI/2,v:.05});
 for(const q of[1,-1])for(let i=0;i<n;i++){const t=(i+.5)/n;u.box(w+ue*2-(i%2?0:3),6,L/n+5,i%2?c:c2,0,h-H*t+1,q*(D*t+2),{rx:q*(a-.05),r:2,v:.06})}u.box(w+ue*2+4,8,11,c2,0,h+1,0,{r:3});for(const g of u.l){if(quer)g.rotateY(PI/2);g.translate(x,y,z);b.l.push(g)}}
const fenster=(b,x,y,z,w,h)=>{b.box(w+7,h+7,4,F.holzd,x,y-3.5,z,{r:1.5});b.box(w,h,5,GLAS,x,y,z+.8,{r:1,v:.15});b.box(2,h,2,F.holzd,x,y,z+3,{r:0})},
 tuer=(b,x,z,w,h,c)=>{b.box(w+9,h+6,4,F.holzd,x,0,z,{r:2});b.box(w,h,5,c,x,0,z+1.5,{r:2});b.kugel(2.2,GOLD,x+w*.3,h*.48,z+5,{n:7})},
 kegel=(b,r,h,c,x,y,z,o)=>b.add(new T.ConeGeometry(r,h,o&&o.n||10),c,x,y+h/2,z,o),
 fahne=(b,x,y,z,h,c)=>{b.zyl(2,1.6,h,F.holzd,x,y,z,{n:6});b.box(26,15,2.5,c,x+14,y+h-17,z,{r:.6});b.kugel(3.6,GOLD,x,y+h,z,{n:7})},
 fass=(b,x,y,z,s,c)=>{b.zyl(9*s,9*s,21*s,c||0xb5472f,x,y,z,{n:11,v:.25});for(const q of[3,14])b.zyl(10*s,10*s,3*s,EISEN,x,y+q*s,z,{n:11})},
 kiste=(b,x,y,z,s)=>{b.box(s,s*.8,s,F.holzh,x,y,z,{r:1.5});b.box(s*1.05,s*.16,s*1.05,F.holz,x,y+s*.32,z,{r:.5})},
 kamin=(b,x,y,z,h)=>{b.box(18,h,18,0x9d6a58,x,y,z,{r:2});b.box(24,7,24,SD,x,y+h-2,z,{r:2})};
// ---------- Häuser: Stufe 0 bis 5, jede Stufe setzt etwas dazu ----------
const HAUS=[
 // Werkstatt: baut neue Türme
 l=>{const b=B(),w=98+l*4,h=44+(l>1?14:0);b.box(w+12,7,84,SD,0,0,0,{r:3});b.box(w,h,72,l>1?PUTZ:F.holzh,0,5,0);for(const q of[-1,1])b.box(8,h,8,F.holzd,q*w/2,5,36,{r:1.5});dach(b,w,72,40,BLAU,0,h+4,0);tuer(b,-14,36,30,34,F.holz);fenster(b,28,18,36,18,17);
  b.box(46,5,20,F.holz,30,14,58,{r:1.5});for(const q of[-18,18])b.box(5,14,16,F.holzd,30+q,0,58,{r:1});b.box(4,4,34,F.holzh,26,19,58,{ry:1.2,r:.6});b.kugel(6,0x33323f,42,24,58,{n:9});kiste(b,-52,0,52,20);
  if(l>0){b.box(8,96,8,F.holzd,-w/2-10,0,20,{r:1.5});b.box(8,8,58,F.holz,-w/2-10,92,34,{r:1.5});b.box(2.5,30,2.5,0x33231c,-w/2-10,62,58,{r:0});b.zyl(12,10,18,0x33323f,-w/2-10,44,58,{n:10})}
  if(l>1){fenster(b,-28,h-12,36,14,13);b.add(new T.TorusGeometry(15,6,6,14),GOLD,8,h+22,42);for(let i=0;i<8;i++){const a=i*PI/4;b.box(7,8,7,GOLD,8+Math.cos(a)*22,h+18+Math.sin(a)*22,42,{rz:a,r:1})}}
  if(l>2){const x=-w/2-4;b.box(48,h+34,48,PUTZ,x,0,-10);dach(b,48,50,32,BLAU,x,h+34,-10,1);fenster(b,x,h+6,14.5,18,18);fenster(b,x,16,14.5,16,16)}
  if(l>3){b.zyl(21,19,h+72,ST,-6,0,-30,{n:12});b.zyl(26,26,8,SD,-6,h+70,-30,{n:12});kegel(b,29,46,BLAU,-6,h+78,-30,{n:12});fahne(b,-6,h+118,-30,34,ROT)}
  if(l>4){for(const q of[-1,1])b.kugel(8,GOLD,q*(w/2+4),h+48,0,{n:9});b.box(w+26,9,13,GOLD,0,h+45,0,{r:3});fahne(b,-w/2-4,h+68,-10,40,GOLD)}return b},
 // Schmiede: macht Türme stärker
 l=>{const b=B(),w=90+l*4,h=42+(l>3?16:0);b.box(w+12,8,84,SD,0,0,0,{r:3});b.box(w,h,72,ST,0,5,0,{r:5});for(let i=0;i<7;i++)b.box(15,8,4,SD,-w/2+14+i*(w-26)/6,10+(i*13)%30,36,{r:2});dach(b,w,72,38,ROT,0,h+4,0);b.box(42,36,6,0x2a1a1c,-16,5,35,{r:3});b.box(32,22,6,GLUT,-16,7,37,{r:3,v:.4});kamin(b,30,h+12,-8,46+l*4);
  b.box(18,14,18,F.holzd,22,0,60,{r:3});b.box(34,9,14,EISEN,22,14,60,{r:2.5});kegel(b,6,18,EISEN,45,18.5,60,{rz:-PI/2,n:7});
  if(l>0){b.zyl(17,17,8,ST,-50,18,58,{rx:PI/2,n:16});b.box(6,20,24,F.holzd,-50,0,58,{r:1})}
  if(l>1){kamin(b,-34,h+14,-12,58);for(let i=0;i<3;i++){b.box(4,34,2,0xdfe4ee,44+i*10,16,46,{r:.5});b.box(10,3,3,GOLD,44+i*10,15,46,{r:.5})}b.box(36,5,6,F.holzd,54,24,44,{r:1})}
  if(l>2){b.box(5,40,5,F.holzd,w/2+4,h-6,30,{rz:-PI/2,r:1});b.box(9,58,5,0xe4e9f2,w/2+20,h-34,40,{r:1.5});b.box(28,7,8,GOLD,w/2+20,h+14,40,{r:2});b.box(7,20,7,F.holzd,w/2+20,h+18,40,{r:2})}
  if(l>3){fenster(b,-26,h-14,36,15,14);fenster(b,22,h-14,36,15,14);b.box(40,60,40,ST,w/2+10,0,-14,{r:4});dach(b,40,42,28,ROT,w/2+10,60,-14,1);b.box(20,20,6,GLUT,w/2+10,16,6,{r:3,v:.4})}
  if(l>4){b.box(12,54,12,F.holzd,0,h+44,6,{r:3});b.box(54,30,30,GOLD,0,h+88,6,{r:6});b.box(8,34,34,0xfff0b8,20,h+86,6,{r:2})}return b},
 // Pulverturm: bessere Fässer
 l=>{const b=B(),h=58+l*9;b.zyl(46,44,10,SD,0,0,0,{n:16});b.zyl(39,34,h,ST,0,8,0,{n:16});for(let i=0;i<9;i++){const a=i*2.3;b.box(14,8,5,SD,Math.sin(a)*37,14+(i*17)%(h-14),Math.cos(a)*37,{ry:a,r:2})}b.zyl(42,42,8,F.holzd,0,h+4,0,{n:16});kegel(b,48,44,0x7a4a9a,0,h+11,0,{n:16});tuer(b,0,36,22,32,ROT);
  const P=[[44,40],[60,26],[-46,40],[-60,24],[52,56],[-52,58],[36,62],[68,46],[-68,44]];for(let i=0;i<2+l;i++)fass(b,P[i][0],0,P[i][1],1);
  if(l>0){fass(b,52,21,34,1)}if(l>1){b.zyl(8,8,34,EISEN,0,h-10,40,{rx:PI/2,n:11});b.zyl(10,10,7,GOLD,0,h-10,54,{rx:PI/2,n:11});fenster(b,0,h-34,33,13,14)}
  if(l>2){b.zyl(21,20,h-14,ST,-42,0,-14,{n:12});kegel(b,27,34,0x7a4a9a,-42,h-14,-14,{n:12});fahne(b,0,h+50,0,30,ROT)}
  if(l>3){b.box(70,7,44,F.holz,62,0,-8,{r:2});for(const q of[-1,1])b.box(6,54,6,F.holzd,62+q*30,0,10,{r:1});dach(b,66,44,20,0x7a4a9a,62,52,-8);for(let i=0;i<3;i++)fass(b,44+i*18,7,-4,1)}
  if(l>4){fass(b,0,h+36,0,2.2,ROT);b.zyl(2,2,18,0xfff0c8,0,h+81,0,{n:6});b.kugel(6,0xffe25a,0,h+99,0,{n:8,v:0})}return b},
 // Schatzkammer: mehr Gold, mehr Säcke
 l=>{const b=B(),w=112+l*7,h=46+l*4,W=l>1?0xfff4e0:l?ST:F.holzh;b.box(w+22,9,96,SD,0,0,0,{r:3});b.box(w+34,5,112,ST,0,0,0,{r:3});b.box(w,h,76,W,0,7,-4);b.box(46,h*.86,8,EISEN,0,7,34,{r:3});b.zyl(17,17,6,GOLD,0,7+h*.42,38,{rx:PI/2,n:16});b.kugel(5,EISEN,0,7+h*.42+3,42,{n:8});
  if(l<3)dach(b,w,76,40,0xd99a2c,0,h+6,-4);else{b.box(w+16,10,92,0xe8d9b8,0,h+6,-4,{r:3});b.zyl(44,42,14,W,0,h+15,-6,{n:20});b.add(new T.SphereGeometry(42,20,9,0,PI*2,0,PI/2),GOLD,0,h+28,-6,{v:.35});b.zyl(3,2,16,GOLD,0,h+68,-6,{n:7});b.kugel(6,0xe2442f,0,h+88,-6,{n:10})}
  for(const q of[-1,1])if(l<2)fenster(b,q*w*.34,20,35,16,16);if(l>1)for(const q of l>3?[-1,-.58,.58,1]:[-1,1]){const x=q*(w/2-6);b.zyl(8,7,h-4,0xfffaf0,x,9,42,{n:12});b.box(20,6,18,GOLD,x,h+2,42,{r:2});b.box(20,6,18,0xe8d9b8,x,7,42,{r:2})}
  if(l>0)for(const q of[-1,1])fahne(b,q*(w/2+12),0,40,72+l*4,l>3?GOLD:ROT);
  if(l>3)for(const q of[-1,1]){b.zyl(25,24,h+30,W,q*(w/2+18),0,-22,{n:14});b.zyl(28,28,7,GOLD,q*(w/2+18),h+28,-22,{n:14});b.add(new T.SphereGeometry(25,14,7,0,PI*2,0,PI/2),0xd99a2c,q*(w/2+18),h+34,-22,{v:.3})}
  if(l>4){b.add(new T.TorusGeometry(20,5,6,18),GOLD,0,h+76,-6,{rx:PI/2});for(let i=0;i<7;i++){const a=i*PI*2/7;kegel(b,6,22,GOLD,Math.cos(a)*20,h+76,-6+Math.sin(a)*20,{n:6});b.kugel(3.5,[0xe2442f,0x4fc3f0][i%2],Math.cos(a)*20,h+100,-6+Math.sin(a)*20,{n:7})}}return b}];
const HUETTE=i=>{const b=B(),w=[66,72,62][i%3],c=[0xc9603f,0x5f9a4a,0xd8ad5c][i%3];b.box(w,34,52,PUTZ,0,0,0);for(const q of[-1,1])b.box(6,34,6,F.holzd,q*w/2,0,26,{r:1});dach(b,w,52,34,c,0,34,0,i%2);tuer(b,-10,26,16,26,F.holz);fenster(b,17,12,26,12,12);kamin(b,w*.28,44,-6,24);return b};
function tor(){const b=B();for(const q of[-1,1]){b.box(30,84,30,ST,q*50,0,0,{r:4});b.box(38,9,38,SD,q*50,80,0,{r:3});kegel(b,29,34,ROT,q*50,89,0,{n:4,ry:PI/4});b.box(6,58,40,F.holz,q*34,0,22,{ry:q*.35,r:2})}b.box(92,12,16,F.holzd,0,70,0,{r:3});b.box(58,20,6,F.holzh,0,68,10,{r:3});b.kugel(8,GOLD,0,78,14,{n:9});return b}
function zaun(){const b=B();for(let i=0;i<4;i++){b.zyl(8,7.5,38+(i%2)*5,i%2?F.holz:F.holzh,-24+i*16,0,0,{n:8});kegel(b,7.500,12,F.holzh,-24+i*16,38+(i%2)*5,0,{n:8})}b.box(66,6,5,F.holzd,0,20,7,{r:1});return b}
// Goldener Häuptling auf dem Sockel. Vorher steht der Sockel leer
const sockel=()=>{const b=B();b.zyl(25,23,9,SD,0,0,0,{n:10});b.zyl(18,17,16,ST,0,8,0,{n:10});b.zyl(22,22,5,SD,0,23,0,{n:10});return b};
function haeuptling(){const b=B(),C=new T.Color();b.l=A.TEIL.kopf3.l.map(g=>g.clone());for(const g of b.l){const c=g.attributes.color;for(let i=0;i<c.count;i++){const h=.45+.75*(c.getX(i)*.35+c.getY(i)*.45+c.getZ(i)*.2);C.set(GOLD).multiplyScalar(Math.min(1.1,h));c.setXYZ(i,C.r,C.g,C.b)}}return b}

// ---------- Die Szene ----------
const HO=[[-3,-1.1],[3,-1.1],[-3.2,3.3],[0,-6]],HS=[1/50,1/50,1/52,1/44],HT=[[3.35,3],[-4.2,-6.3],[4.2,-6.4],[-6.8,1.4],[6.9,1.6],[-7,-3.4],[7.1,-3]],TP=[[-1.75,6.35],[1.75,6.35],[-2.95,6.35],[2.95,6.35],[-4.15,6.35],[4.15,6.35],[-2.6,-3.9],[2.6,-3.9]],SO=[[-1.05,.6],[1.05,.6],[-1.05,2.5],[1.05,2.5],[-1.05,-1.2],[1.05,-1.2],[-1.05,4.3],[1.05,4.3]];
const WEGE=[[[0,9.5],[0,1.500]],[[0,1.5],[0,-4.4]],[[0,1.2],[-3,.75]],[[0,1.2],[3,.75]],[[0,3],[-3.2,4.700]],[[0,3],[3.35,4.500]]];
window.SchatzDorf=function(W){const{geo,netz,Viele,DK,U}=W,sz=new T.Scene();sz.background=new T.Color(0x7fb34a);const s=new T.DirectionalLight(0xfff0cc,2.5);s.position.set(-5,9,6);sz.add(s,new T.HemisphereLight(0xe4ecff,0x8f8a60,1.45));
 let zf=4711;const Z=()=>{zf=zf*16807%2147483647;return zf/2147483647};
 const c=document.createElement('canvas'),q=64;c.width=18*q;c.height=24*q;const g=c.getContext('2d');g.setTransform(q,0,0,q,0,0);g.translate(9,12);g.fillStyle='#7fb34a';g.fillRect(-9,-12,18,24);
 const fleck=(x,z,r,f)=>{g.fillStyle=f;g.beginPath();for(let i=0;i<=14;i++){const a=i/14*PI*2,w=r*(.8+.22*Math.sin(a*3+x*5)+.12*Math.sin(a*5+z*3));g.lineTo(x+Math.cos(a)*w,z+Math.sin(a)*w*.72)}g.fill()};
 for(let i=0;i<46;i++)fleck((Z()-.5)*17,(Z()-.5)*23,.6+Z()*1.1,i%2?'#8fc258':'#71a441');
 const pfad=(b,f,dx)=>{g.strokeStyle=g.fillStyle=f;g.lineCap='round';g.lineWidth=b;for(const[p,r]of WEGE){g.beginPath();g.moveTo(p[0]+(dx||0),p[1]+(dx||0));g.quadraticCurveTo(r[0]*.45+p[0]*.55,r[1],r[0]+(dx||0),r[1]+(dx||0));g.stroke()}g.beginPath();g.ellipse(dx||0,1.500+(dx||0),1.2+b/2,1.35+b/2,0,0,7);g.fill()};
 pfad(1.300,'#5b8a36',.07);pfad(1.24,'#2a1a18');pfad(1.15,'#a06f3e');pfad(.98,'#dcae6c');for(let i=0;i<60;i++){const[p,r]=WEGE[i%6],t=Z();fleck(p[0]+(r[0]-p[0])*t+(Z()-.5)*.5,p[1]+(r[1]-p[1])*t+(Z()-.5)*.3,.08+Z()*.11,i%2?'#cf9c58':'#e9c488')}
 g.lineCap='round';for(let i=0;i<260;i++){const x=(Z()-.5)*17.5,z=(Z()-.5)*23.5;if(Math.abs(x)<1&&z>-3||Math.hypot(x,z-1.5)<2.3)continue;g.strokeStyle=i%3?'#55862f':'#a5d468';g.lineWidth=.035;g.beginPath();for(const k of[-1,0,1]){g.moveTo(x+k*.05,z);g.lineTo(x+k*.11,z-.16)}g.stroke();if(i%7===0){g.fillStyle=['#fff6e0','#ffd84a','#ff9db0'][i%3];for(let k=0;k<5;k++){g.beginPath();g.arc(x+.2+Math.cos(k*1.26)*.05,z+Math.sin(k*1.26)*.05,.035,0,7);g.fill()}}}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const bo=new T.Mesh(new T.PlaneGeometry(18,24),new T.MeshBasicMaterial({map:t}));bo.rotation.x=-PI/2;sz.add(bo);const ru=new T.Mesh(new T.PlaneGeometry(140,140),new T.MeshBasicMaterial({color:0x7fb34a}));ru.rotation.x=-PI/2;ru.position.y=-.02;sz.add(ru);
 const Vi=(g_,n,o)=>new Viele(g_,n,Object.assign({in:sz},o)),SCH=new T.MeshBasicMaterial({color:0x1c2a14,transparent:true,opacity:.34,depthWrite:false}),sch=Vi(W.scheibe,220,{mat:SCH,kont:false});
 const wald={tanne:Vi(DK.tanne,110),baum:Vi(DK.baum,90),busch:Vi(DK.busch,20)},zg=Vi(geo(zaun()),16),so=Vi(geo(sockel()),4),hp=Vi(geo(haeuptling()),4);const tr=netz(geo(tor()));tr.scale.setScalar(1/50);tr.position.set(0,0,7.300);sz.add(tr);
 let zn=0;const baeume=[];while(baeume.length<150&&zn++<4000){const x=(Z()-.5)*44,z=-24+Z()*38;if(Math.abs(x)<8.2&&z>-6&&z<13||Math.abs(x)<5.8&&z>-8.6||baeume.some(b=>Math.hypot(b[0]-x,b[1]-z)<1.25))continue;baeume.push([x,z]);const e=.85+Z()*.45,k=Z()<.55?'tanne':'baum';wald[k].an(x,0,z,e/32,0,Z()*6,0)}
 for(const[x,z]of[[-5.200,1.300],[5.300,1.500],[-1.900,-1.500],[2,-1.300],[5.200,4.600],[-5.300,4.800]])wald.busch.an(x,0,z,1/36,0,x*3,0);for(const k in wald)wald[k].fertig();
 for(const q of[-1,1])for(let i=0;i<7;i++)zg.an(q*(1.92+i*1.26),0,7.300,1/50);zg.fertig();
 const haus=[0,1,2,3].map(i=>({l:-1,m:null,neu:9})),huet=[];let tn=[],tk='';
 const haufen=netz(W.haufenG),truhen=[0,1,2,3].map(()=>{const g=new T.Group();g.add(...W.truhenG.map(x=>netz(x)));g.children[1].position.set(0,43,-24);g.children[1].rotation.x=-1.15;g.children[2].position.set(0,40,0);sz.add(g);return g});sz.add(haufen);const haufen2=netz(W.haufenG);sz.add(haufen2);
 // Dorfbewohner und gefangene Goblins laufen zwischen festen Punkten
 const PK=[[0,.2],[-2.700,1.300],[2.700,1.300],[0,-3.900],[0,5.200],[-2.600,4.600],[2.800,4.400],[.6,3.300]],leute=[];
 const neuL=(i,gob)=>{const p=PK[(i*3)%PK.length],o={x:p[0],z:p[1],z0:(i*3)%PK.length,ziel:(i*5+1)%PK.length,gang:i,rast:i*.7%2,dr:0,gob,g:null};if(!gob){o.g=M.person(i%8);o.g.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=false}});o.g.scale.setScalar(1/50);for(const m of[...o.g.children]){const k=new T.Mesh(m.geometry,W.KONT);o.g.add(k)}sz.add(o.g)}return o};
 function fuege(D){for(let i=0;i<4;i++){const h=haus[i];if(h.l===D.st[i])continue;if(h.m)sz.remove(h.m);h.m=netz(geo(HAUS[i](D.st[i])));h.m.position.set(HO[i][0],0,HO[i][1]);sz.add(h.m);h.neu=h.l<0?9:0;h.l=D.st[i]}
  const nh=Math.min(HT.length,1+(D.rang>>1));while(huet.length<nh){const i=huet.length,m=netz(geo(HUETTE(i)));m.scale.setScalar(1/50);m.position.set(HT[i][0],0,HT[i][1]);sz.add(m);huet.push(m)}
  const k=JSON.stringify(D.tuerme);if(k!==tk){tk=k;for(const n of tn)sz.remove(n.g);tn=D.tuerme.map(([a,w],i)=>{const n=W.turmNetz(a,w);n.i=i;n.g.position.set(TP[i][0],0,TP[i][1]);n.g.scale.setScalar(U*n.gr);sz.add(n.g);return n})}
  const nl=Math.min(8,2+D.rang),ng=D.siege.length,L=leute.filter(o=>!o.gob).length,G=leute.length-L;for(let i=L;i<nl;i++)leute.push(neuL(i));for(let i=G;i<ng;i++)leute.push(neuL(i+3,1));
  sch.leer();HO.forEach(([x,z],i)=>sch.an(x+.45,.012,z-.25,[i===3?2.200:1.6,1,1.200]));for(let i=0;i<nh;i++)sch.an(HT[i][0]+.35,.012,HT[i][1]-.2,[1,1,.8]);for(const n of tn)sch.an(TP[n.i][0]+.12,.013,TP[n.i][1]-.08,[.74,1,.62]);for(const[x,z]of SO)sch.an(x+.1,.013,z-.06,[.52,1,.42]);for(const[x,z]of baeume)if(z>-14)sch.an(x+.3,.012,z-.2,[.7,1,.55]);SN=sch.n;
  so.leer();hp.leer();SO.forEach(([x,z],i)=>so.an(x,0,z,1/52));so.fertig()}
 let SN=0,zeit=0;
 return{sz,HO,haus,neu(i){haus[i].neu=0},ort:i=>i<4?[HO[i][0],[1.2,1.2,1.3,1.4][i],HO[i][1]]:[0,1,7.300],fuege,
 bild(dt,D,H){zeit+=dt;fuege(D);const R=Math.random;
  haus.forEach((h,i)=>{h.neu+=dt;const p=Math.min(1,h.neu/.55),e=1+2.7*Math.pow(p-1,3)+1.7*Math.pow(p-1,2),s=HS[i];h.m.scale.set(s*(1+(1-e)*.3),s*(h.neu<9?Math.max(.05,e):1),s*(1+(1-e)*.3));if(h.neu<.5&&R()<.6)H.wolke(HO[i][0],.2,HO[i][1]+1,2,.4,0xe6d6b4,2.4)});
  // Rauch über der Schmiede und den Hütten, Funken aus der Esse
  if(R()<dt*(2+D.st[1]))H.neuT({k:'w',x:HO[1][0]+.6,y:2.500+D.st[1]*.1,z:HO[1][1]-.2,vx:.25,vy:.9,s:.2+R()*.14,f:0xd8d0cc,l:1.5});if(huet.length&&R()<dt*1.4){const h=HT[zeit*3%huet.length|0];H.neuT({k:'w',x:h[0]+.4,y:1.500,z:h[1]-.1,vx:.2,vy:.7,s:.13,f:0xe8e2dc,l:1.300})}if(R()<dt*(1+D.st[1]*.8))for(let i=0;i<5;i++)H.neuT({k:'f',x:HO[1][0]-.3,y:.45,z:HO[1][1]+.95,vx:(R()-.5)*3,vy:1.5+R()*2,vz:R()*1.5,s:.07,f:i%2?0xffe25a:0xff8a2c,l:.45,g:7});
  // Gold: der Haufen vor der Schatzkammer wächst mit der Erfahrung, dazu kommen Truhen
  const e=Math.min(1,Math.sqrt(D.erf/2600)),g1=.5+e*2.1;haufen.scale.set(g1/52,g1*(.7+e*.9)/52,g1/52);haufen.position.set(-1.350,.02,-3.900);const g2=Math.max(.001,e-.22)*2.500;haufen2.visible=e>.25;haufen2.scale.set(g2/52,g2*1.300/52,g2/52);haufen2.position.set(1.400,.02,-3.850);truhen.forEach((t,i)=>{t.visible=e>[.12,.4,.62,.85][i];t.scale.setScalar(1/88);t.position.set([-2.100,2.150,-.75,.8][i],0,[-4.400,-4.300,-3.300,-3.250][i]);t.rotation.y=[.4,-.4,.2,-.2][i]});
  if(R()<dt*(1+e*5))H.neuT({k:'f',x:-1.350+(R()-.5)*g1,y:.3+R()*g1*.5,z:-3.800+(R()-.5)*.8,vy:.3,s:.11,f:0xfff8d0,l:.5});
  hp.leer();SO.forEach(([x,z],i)=>{if(D.siege.includes(i))hp.an(x,.5+Math.sin(zeit*2+i)*.015,z,1/36,-.35,Math.sin(zeit*.6+i)*.25,0)});hp.fertig();
  for(const n of tn){n.w=Math.sin(zeit*.5+n.i*2)*.5;n.k.position.y=n.h;if(n.a==='eis'||n.a==='blitz')n.k.rotation.y=zeit*1.2;else if(n.a==='mine')n.k.position.set(0,2,22+Math.max(0,Math.sin(zeit*.9))*20);else if(n.a==='trommel')n.k.scale.y=1-Math.pow(Math.max(0,Math.sin(zeit*5)),4)*.1;else n.k.rotation.y=n.w}
  sch.n=SN;for(const o of leute){if(o.rast>0)o.rast-=dt;else{const p=PK[o.ziel],dx=p[0]+(o.gob?.35:-.3)-o.x,dz=p[1]-o.z,l=Math.hypot(dx,dz),v=o.gob?.95:.7;if(l<.1){o.rast=o.gob?.3:1+R()*3;o.z0=o.ziel;o.ziel=o.gob?(o.ziel===3?4:3):R()*PK.length|0;if(o.gob&&o.z0===3)H.wolke(o.x,.3,o.z,2,.12,0xffe08a,.6)}else{o.x+=dx/l*v*dt;o.z+=dz/l*v*dt;for(const[a,b]of SO){const e=o.x-a,f=o.z-b,d=Math.hypot(e,f)||.01;if(d<.68){o.x=a+e/d*.68+(e<0?-1:1)*(Math.abs(e)<.1?.02:0);o.z=b+f/d*.68}}const d=Math.atan2(dx,dz);o.dr+=Math.atan2(Math.sin(d-o.dr),Math.cos(d-o.dr))*Math.min(1,dt*8);o.gang+=dt*9}}
   const geht=o.rast<=0;if(o.gob)H.goblin({a:'goblin',x:o.x,y:.02,z:o.z,dreh:o.dr,gang:o.gang,geht,sack:o.ziel===3,s:1.05});else{o.g.position.set(o.x,geht?Math.abs(Math.sin(o.gang))*.06:0,o.z);o.g.rotation.set(0,o.dr,geht?Math.sin(o.gang)*.07:0)}sch.an(o.x+.07,.02,o.z-.04,[.26,1,.2])}sch.fertig()}}};
window.SchatzDorf.HAUS=HAUS;
})();
