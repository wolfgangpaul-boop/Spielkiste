// Schatzwache: Türme, Goblins, Truhe und Landschaft aus dem Baukasten von hafen3d-modelle.js (Lichtstufen und Tuschekontur). Vorderseite zeigt nach +z.
(function(){
'use strict';
const T=THREE,M=Modelle,F=M.F,PI=Math.PI,B=()=>new M.Bau();
const flach=g=>{g=g.index?g.toNonIndexed():g;g.computeVertexNormals();return g};
const okt=(b,r,h,c,x,y,z,o)=>b.add(flach(new T.SphereGeometry(r,4,2)),c,x,y,z,Object.assign({sy:h/r,v:.34},o));
const ST=0xc9bfae,SD=0x968b80,EISEN=0x41424f,GOLD=0xffc93c,KUPFER=0xd98245;

// ---------- Türme: [Fuß, Kopf, Drehpunkt] je Stufe ----------
const TURM={
 bogen(l){const b=B(),h=[36,46,58][l],R=0xd8432f;b.zyl(43,39,l?18:9,ST,0,0,0,{n:12});if(l)b.zyl(41,41,4,SD,0,17,0,{n:12});
  for(let i=0;i<4;i++){const a=i*PI/2+PI/4;b.box(9,h,9,F.holzd,Math.cos(a)*30,l?14:6,Math.sin(a)*30,{r:1.5})}b.box(66,8,66,F.holz,0,h+6,0,{r:2});b.box(70,5,70,F.holzh,0,h+13,0,{r:2});
  for(const q of[-1,1]){b.box(6,14,70,l>1?GOLD:F.holzd,q*34,h+16,0,{r:1.5});b.box(16,26,3,R,q*18,h-18,35.5,{r:.5});b.box(9,9,3.4,GOLD,q*18,h-10,36,{r:.5})}
  const k=B(),n=l>1?2:1;k.zyl(11,9,13,F.holzd,0,0,0,{n:9});for(let j=0;j<n;j++){const y=14+j*13;k.box(11,9,64,l>1?0x9b3f33:F.holz,0,y,2,{r:2});
   for(const q of[-1,1]){k.box(34,7,8,l?GOLD:F.holzh,q*17,y+1,22,{ry:q*.42,r:2});k.box(2,2,40,0xfff4de,q*16,y+4,8,{ry:q*.95,r:0})}
   k.box(4,4,66,F.holzh,0,y+9,8,{r:.6});k.add(new T.ConeGeometry(6.5,18,6),0xd8dce8,0,y+11,48,{rx:PI/2});for(const q of[-1,1])k.box(7,2,13,R,q*4,y+11,-22,{ry:-q*.2,r:.4})}
  return[b,k,h+18]},
 kanone(l){const b=B(),h=[22,30,38][l],k=B(),r=[14,16.5,19][l],L=[50,56,62][l];b.zyl(45,41,h,ST,0,0,0,{n:14});b.zyl(47,47,6,SD,0,h-3,0,{n:14});if(l)b.zyl(46,46,5,SD,0,9,0,{n:14});
  for(let i=0;i<8;i++){const a=i*PI/4+PI/8;b.box(17,13,10,ST,Math.sin(a)*41,h+1,Math.cos(a)*41,{ry:a,r:2})}
  for(const q of[-1,1]){k.box(8,22,38,F.holzd,q*(r+4),0,-3,{r:2});k.add(new T.CylinderGeometry(13,13,7,12),F.holz,q*(r+10),12,-6,{rz:PI/2});k.add(new T.CylinderGeometry(5,5,9,9),GOLD,q*(r+10),12,-6,{rz:PI/2})}
  const y=r+13;k.add(new T.CylinderGeometry(r*.92,r*1.12,L,14),EISEN,0,y+5,L*.28,{rx:PI/2-.16,v:.3});k.kugel(r*1.15,EISEN,0,y,-L*.2,{n:12});k.kugel(5,GOLD,0,y-1,-L*.2-r*1.2,{n:8});
  const M_=L*.74;k.add(new T.CylinderGeometry(r*1.2,r*1.2,9,14),l?GOLD:0x5a5b6b,0,y+9.6,M_,{rx:PI/2-.16});k.add(new T.CylinderGeometry(r*.72,r*.72,3,12),0x120a12,0,y+10.6,M_+5,{rx:PI/2-.16,v:0});if(l>1)k.add(new T.CylinderGeometry(r*1.24,r*1.24,7,14),GOLD,0,y+3,L*.1,{rx:PI/2-.16});
  return[b,k,h+3]},
 eis(l){const b=B(),k=B(),C=[0x8fdcff,0x5ec1f2,0xc9f3ff];b.zyl(43,38,10,0xdfe9f7,0,0,0,{n:12});b.zyl(33,29,8,0xa9bfe0,0,9,0,{n:12});const n=[5,7,9][l];for(let i=0;i<n;i++){const a=i*2*PI/n+.3,h=[17,23,28][l]*(i%2?.72:1.1);okt(b,8,h,C[i%2],Math.cos(a)*30,10+h*.5,Math.sin(a)*30,{rz:-Math.cos(a)*.35,rx:Math.sin(a)*.35,ry:a})}
  okt(k,[15,18,21][l],[29,36,43][l],C[0],0,0,0);okt(k,7,13,C[2],0,3,[10,12,14][l]);if(l>1)for(let i=0;i<4;i++){const a=i*PI/2;okt(k,5.500,11,GOLD,Math.cos(a)*30,-4,Math.sin(a)*30)}return[b,k,[52,60,70][l]]},
 blitz(l){const b=B(),k=B(),h=[42,52,62][l],V=0x6d4fb0;b.zyl(43,38,10,ST,0,0,0,{n:12});b.zyl(28,16,h,V,0,8,0,{n:10,v:.3});for(let i=0;i<2+l;i++){const t=(i+.6)/(2.2+l);b.add(new T.TorusGeometry(28-12*t+3,4.200,7,16),l>1?GOLD:KUPFER,0,8+h*t,0,{rx:PI/2})}
  for(let i=0;i<4;i++){const a=i*PI/2+PI/4;b.box(7,24+l*6,7,KUPFER,Math.cos(a)*32,8,Math.sin(a)*32,{r:2});b.kugel(6,0xffe98a,Math.cos(a)*32,35+l*6,Math.sin(a)*32,{n:8,v:.1})}
  k.zyl(12,9,10,KUPFER,0,-4,0,{n:10});k.kugel([15,18,21][l],0xffe25a,0,[18,21,24][l],0,{n:14,v:.25});k.add(new T.TorusGeometry([20,24,28][l],3,6,18),l>1?GOLD:KUPFER,0,[18,21,24][l],0,{rx:PI/2-.3});return[b,k,h+9]}};

// Vier weitere Türme
TURM.drache=l=>{const b=B(),k=B(),h=[20,26,32][l],R=[0xd8432f,0xc23a2c,0x7a3fb0][l],BA=0xffd59a;b.zyl(45,38,h,ST,0,0,0,{n:12});for(let i=0;i<9;i++){const a=i*2*PI/9;b.box(24,8,9,i%2?F.holz:F.holzd,Math.sin(a)*37,h-2+i%2*3,Math.cos(a)*37,{ry:a+.35,r:3})}
  k.kugel(24,R,0,16,-8,{sy:.95,sz:1.15,n:12,v:.3});k.kugel(17,BA,0,13,7,{sy:1,n:10});k.zyl(12,10,22,R,0,24,4,{n:10,rx:.25});k.kugel(17,R,0,52,12,{sx:1.05,sy:.9,n:12,v:.3});k.box(20,12,22,R,0,39,27,{r:5});k.box(18,5,18,BA,0,35,26,{r:2});
  for(const q of[-1,1]){k.kugel(5,0xfff0a8,q*10,56,24,{n:8,v:0});k.kugel(2.4,0x1c0f16,q*10,56,28.500,{n:6});k.add(new T.ConeGeometry(5,20+l*4,7),l?GOLD:0xe8dcc0,q*10,72,2,{rx:-.5,rz:-q*.25});k.kugel(2,0x3a1f18,q*5,48,38,{n:6});k.add(new T.ConeGeometry(20+l*3,40+l*6,3),R,q*32,30,-12,{rz:-q*1.05,sz:.18,v:.25})}
  for(let i=0;i<4;i++)k.add(new T.ConeGeometry(5,12,5),l?GOLD:BA,0,44-i*11,-10-i*8,{rx:-.7,sx:.5});return[b,k,h]};
TURM.moerser=l=>{const b=B(),k=B(),r=[20,23,26][l];b.box(92,12,78,F.holzd,0,0,0,{r:4});b.box(80,8,66,F.holz,0,11,0,{r:3});for(const[x,z]of[[-36,24],[36,24],[-36,-24],[36,-24]])b.kugel(4.500,l?GOLD:EISEN,x,20,z,{n:7});for(let i=0;i<3;i++)b.kugel(9,0x33323f,-28+i*11,26+(i%2)*3,-32,{n:9,v:.4});
  for(const q of[-1,1])k.box(10,30,34,l>1?0x9b3f33:F.holzh,q*(r+9),0,0,{r:4});k.add(new T.CylinderGeometry(r*1.06,r*.95,46,14),EISEN,0,22,2,{rx:.42,v:.3});k.kugel(r*.98,EISEN,0,4,-7,{n:12});k.add(new T.CylinderGeometry(r*1.3,r*1.3,10,14),l?GOLD:0x5a5b6b,0,42,11,{rx:.42});k.add(new T.CylinderGeometry(r*.8,r*.8,3,12),0x120a12,0,47,13.500,{rx:.42,v:0});return[b,k,16]};
TURM.mine=l=>{const b=B(),k=B();b.add(flach(new T.DodecahedronGeometry(40)),0x8f8595,0,10,-10,{sy:.95,sx:1.1,v:.4});b.add(flach(new T.DodecahedronGeometry(20)),0x7a7080,-34,6,4,{v:.4});b.add(flach(new T.DodecahedronGeometry(17)),0x9d93a2,34,6,2,{v:.4});b.box(38,38,8,0x140c18,0,0,22,{r:2,v:0});for(const q of[-1,1])b.box(8,42,12,F.holz,q*21,0,24,{r:2});b.box(56,9,14,F.holzh,0,40,24,{r:2});for(const q of[-1,1])b.box(3,3,34,EISEN,q*9,0,38,{r:0});
  for(let i=0;i<3+l*2;i++)okt(b,6,9,GOLD,Math.cos(i*2.1)*30,34+Math.sin(i*3)*12,Math.sin(i*1.7)*14-6);k.box(28,16,24,l?0x9b3f33:0x5a5b6b,0,6,0,{r:3});for(let i=0;i<8+l*4;i++)k.kugel(5,i%3?0xffd23f:0xffe98a,Math.cos(i*2.4)*8,22+(i%3)*2+l*2,Math.sin(i*2.4)*7,{n:7});for(const[x,z]of[[-1,1],[1,1],[-1,-1],[1,-1]])k.add(new T.CylinderGeometry(5,5,4,9),EISEN,x*14,6,z*8,{rz:PI/2});return[b,k,0]};
TURM.trommel=l=>{const b=B(),k=B(),r=[27,30,33][l],R=[0xd8432f,0xc23a2c,0x6d4fb0][l];b.zyl(44,40,10,ST,0,0,0,{n:12});for(let i=0;i<3;i++){const a=i*2*PI/3;b.box(8,30,8,F.holzd,Math.sin(a)*22,8,Math.cos(a)*22,{r:2,rx:Math.cos(a)*.15,rz:-Math.sin(a)*.15})}
  k.zyl(r,r*.82,34,R,0,0,0,{n:14,v:.25});k.zyl(r+3,r+3,6,l?GOLD:F.holzh,0,30,0,{n:14});k.zyl(r*.84+3,r*.84+3,5,l?GOLD:F.holzh,0,0,0,{n:14});k.zyl(r-1,r-1,3,0xfff0d4,0,35,0,{n:14,v:0});for(let i=0;i<8;i++){const a=i*PI/4;k.box(3,28,3,0xfff0d4,Math.sin(a)*(r-1),4,Math.cos(a)*(r-1),{rz:i%2?.25:-.25,r:.5})}for(const q of[-1,1]){k.zyl(2.6,2,34,F.holz,q*10,42,2,{rz:q*.9,n:7});k.kugel(6,R,q*3,42,1,{n:8})}return[b,k,30]};
// Ausbauwege verändern den Turm: jede Stufe setzt ein Teil dazu, Stufe 3 und 4 sieht man von Weitem.
// b Fuß, k Kopf (dreht sich mit), l Stufe des Wegs, h Drehpunkt
const WEGF=[0xf0503a,0x3f9be8,0x6fc23a],ROT=0xd8432f,STAHL=0xc3cad8,GLUT=0xff8a2c,kegel=(b,r,h,c,x,y,z,o)=>b.add(new T.ConeGeometry(r,h,6),c,x,y,z,o||{}),rohr=(b,r,h,c,x,y,z,o)=>b.add(new T.CylinderGeometry(r,r,h,12),c,x,y,z,o||{}),flamme=(b,x,y,z,g)=>{kegel(b,6*g,20*g,GLUT,x,y+8*g,z,{v:0});kegel(b,3.4*g,12*g,0xffe25a,x,y+6*g,z+2.5*g,{v:0})},rund=(n,f,a0)=>{for(let i=0;i<n;i++){const a=i*2*PI/n+(a0||0);f(Math.sin(a),Math.cos(a),a,i)}};
const ZIER={
 bogen:[(b,k,l)=>{for(let j=1;j<=l;j++)for(const q of[-1,1]){k.box(4,4,50,F.holzh,q*j*8,24,6,{ry:q*j*.13,r:.6});kegel(k,5,14,j>2?GOLD:0xd8dce8,q*(j*8+Math.sin(j*.13)*32),26,38-j*2,{rx:PI/2,rz:-q*j*.13})}if(l>2)for(const q of[-1,1])k.box(12,26,14,ROT,q*22,4,-22,{r:3});if(l>3)rund(10,(x,z,a)=>kegel(b,5,20,GOLD,x*48,26,z*48,{rz:-x*1.2,rx:z*1.2}))},
  (b,k,l)=>{rohr(k,3.5+l*1.6,54+l*9,l>2?STAHL:F.holzd,0,24,6,{rx:PI/2});kegel(k,7+l*2.6,18+l*4,l>3?GOLD:STAHL,0,24,40+l*6,{rx:PI/2});if(l>1)for(const q of[-1,1])k.box(8,14,46,STAHL,q*12,8,0,{r:2});if(l>2)for(const q of[-1,1]){k.box(46,10,11,l>3?GOLD:STAHL,q*24,14,24,{ry:q*.5,r:3});kegel(k,6,16,ROT,q*46,20,8,{})}if(l>3)for(const q of[-1,1])kegel(k,5,24,0xe8dcc0,q*9,44,32,{rx:-.7,rz:-q*.4})},
  (b,k,l,h)=>{b.zyl(3.5,3,h+16+l*9,F.holzd,-34,0,-32,{n:7});b.box(20,10,20,F.holz,-34,h+12+l*9,-32,{r:2});if(l>1)b.add(new T.ConeGeometry(17,17,9),0x4a9a3a,-34,h+39+l*9,-32,{});if(l>2)for(const[x,z]of l>3?[[36,34],[-36,34],[36,-34]]:[[36,34],[-36,34]]){b.zyl(9,5,10,EISEN,x,h+12,z,{n:8});flamme(b,x,h+24,z,l>3?1.35:1)}}],
 kanone:[(b,k,l)=>{const y=33+l*2;for(let j=0;j<l;j++)rohr(k,19+l*2,6,j%2?GOLD:ROT,0,y+j*1.8,2+j*13,{rx:PI/2-.16});k.add(new T.CylinderGeometry(15+l*4,12+l*2,12,14),l>3?GOLD:EISEN,0,y+9,48+l*3,{rx:PI/2-.16});k.add(new T.CylinderGeometry(10+l*3,10+l*3,3,12),0x120a12,0,y+10,55+l*3,{rx:PI/2-.16,v:0});if(l>2)for(const q of[-1,1])kegel(k,6,22,0xe8dcc0,q*(18+l*2),y+16,40,{rz:-q*.7})},
  (b,k,l)=>{for(let i=0;i<l*2;i++)b.kugel(7.5,0x33323f,-44+(i%2)*13,6+(i>>1)*9,34-(i>>1)*3,{n:9,v:.4});if(l>1){k.add(new T.TorusGeometry(15,4,6,12),GOLD,-28,18,-8,{ry:PI/2});rund(6,(x,z)=>k.box(5,5,5,GOLD,-28,16+x*18,-8+z*18,{r:1}))}if(l>2)for(const q of l>3?[-1,1]:[1]){rohr(k,10,60,EISEN,q*27,36,18,{rx:PI/2-.16});rohr(k,13,8,GOLD,q*27,41,46,{rx:PI/2-.16});rohr(k,8,3,0x120a12,q*27,42,51,{rx:PI/2-.16,v:0})}},
  (b,k,l)=>{b.zyl(13+l,10+l,16+l*2,0x3a3038,40,0,28,{n:10});b.zyl(10+l,10+l,2,l>3?GLUT:0x1a1218,40,15+l*2,28,{n:10,v:0});if(l>1)b.kugel(4,0x5a4a52,44,20+l*2,30,{n:7});if(l>2){k.box(34,4,20,0x1a1218,0,44,38,{r:2});for(const q of[-1,1])k.box(5,12+l*2,5,0x1a1218,q*13,34,46,{r:2})}if(l>3){flamme(b,40,26,28,1.2);flamme(k,0,50,44,1.1);for(const q of[-1,1])flamme(k,q*17,46,20,.8)}}],
 eis:[(b,k,l)=>{okt(k,14+l*3,24+l*9,[0x8fdcff,0x6cc4f8,0x3f9be8,0x5a7bf0][l-1],0,l*2,0);if(l>2)rund(4,(x,z)=>okt(k,6,14,0xffffff,x*30,8,z*30))},
  (b,k,l)=>rund(5+l*2,(x,z,a)=>kegel(b,4.5+l,16+l*8,l>3?0xffffff:0xbff0ff,x*(36+l*3),14,z*(36+l*3),{rz:-x*1.15,rx:z*1.15})),
  (b,k,l)=>{b.zyl(46,44,5,0xffffff,0,8,0,{n:14});rund(l+1,(x,z)=>{b.zyl(3,3,30+l*10,0xa9bfe0,x*36,8,z*36,{n:6});okt(b,7+l,12+l*2,l>2?0xb79bff:0xdff6ff,x*36,44+l*10,z*36)});if(l>2)k.add(new T.TorusGeometry(30+l*3,3,6,20),0xffffff,0,0,0,{rx:PI/2})}],
 blitz:[(b,k,l)=>rund(l+1,(x,z,a)=>{k.box(5,5,28+l*3,KUPFER,x*17,12,z*17,{ry:a,r:1});k.kugel(7+l,0xffe25a,x*(32+l*3),15,z*(32+l*3),{n:9,v:.2})}),
  (b,k,l,h)=>{for(let j=0;j<l+1;j++)b.add(new T.TorusGeometry(35-j*4,4.5,7,16),j%2?GOLD:0xff6a3a,0,14+j*10,0,{rx:PI/2});k.kugel(16+l*4,l>2?0xfff6b0:0xffe25a,0,22+l*3,0,{n:14,v:.2});if(l>2)rund(8,(x,z)=>kegel(k,5,20,GOLD,x*(20+l*4),22+l*3,z*(20+l*4),{rz:-x*PI/2,rx:z*PI/2}))},
  (b,k,l,h)=>rund(3,(x,z)=>{b.box(7,h*.6+l*13,7,0x5a3f9a,x*36,6,z*36,{r:2});okt(b,7+l,13+l*2,l>2?0x6cf0ff:0xc79bff,x*36,h*.6+20+l*13,z*36,{v:.1})},.5)],
 drache:[(b,k,l)=>{for(let i=0;i<=l;i++)flamme(k,0,50-i*13,-12-i*9,.75+l*.12);if(l>1)rund(4+l,(x,z)=>okt(b,6,8,GLUT,x*42,14,z*42,{v:0}));if(l>3)for(const q of[-1,1])flamme(k,q*14,70,2,1)},
  (b,k,l)=>{k.box(18,8,18+l*8,ROT,0,42,34+l*3,{r:4});kegel(k,5,16+l*3,GOLD,0,58,44+l*4,{rx:.5});if(l>2)for(const q of l>3?[-1,1]:[1]){k.zyl(8,7,26,ROT,q*27,22,4,{n:9,rz:-q*.3});k.kugel(12,ROT,q*33,48,12,{sy:.9,n:10});k.box(14,9,16,ROT,q*33,40,24,{r:4});for(const e of[-1,1])k.kugel(3.4,0xfff0a8,q*33+e*7,52,20,{n:6,v:0});kegel(k,4,16,GOLD,q*33,62,6,{rx:-.4})}},
  (b,k,l)=>{for(const q of[-1,1]){k.add(new T.ConeGeometry(18+l*5,44+l*11,3),l>2?0x3a1f38:0x9b2a22,q*(34+l*3),34,-14,{rz:-q*1,sz:.16,v:.2});kegel(k,5+l,22+l*6,l>2?GOLD:0xe8dcc0,q*14,72,0,{rx:-.5,rz:-q*.6})}for(let i=0;i<l+1;i++)kegel(k,6,14+l*2,0x2a1a24,0,46-i*11,-14-i*8,{rx:-.8});if(l>2)for(const q of[-1,1])k.box(12,4,5,0x2a0f14,q*9,61,25,{rz:q*.5,r:1})}],
 moerser:[(b,k,l)=>{for(let i=0;i<l*2;i++)b.add(flach(new T.DodecahedronGeometry(8+l)),l>3?0x4a3038:0x9d93a2,-38+(i%4)*10,12+(i>>2)*9,34-(i%2)*8,{v:.4});k.add(new T.CylinderGeometry(24+l*4,22+l*3,12,14),l>3?GLUT:l>2?GOLD:0x5a5b6b,0,42,11,{rx:.42});k.add(new T.CylinderGeometry(17+l*3,17+l*3,3,12),0x120a12,0,48,14,{rx:.42,v:0});if(l>3)rund(5,(x,z)=>flamme(k,x*30,30,z*24,.8))},
  (b,k,l)=>{if(l<3){b.add(new T.TorusGeometry(10+l*2,3.5,6,12),GOLD,46,22,0,{ry:PI/2});b.box(6,20,6,F.holz,46,8,0,{r:1})}else for(const q of l>3?[-1,1]:[1]){k.add(new T.CylinderGeometry(15,13,38,12),EISEN,q*36,20,2,{rx:.42});k.add(new T.CylinderGeometry(18,18,8,12),GOLD,q*36,36,9,{rx:.42});k.add(new T.CylinderGeometry(11,11,3,10),0x120a12,q*36,40,11,{rx:.42,v:0})}},
  (b,k,l)=>rund(4+l,(x,z,a,i)=>{kegel(b,7+l,20+l*7,i%2?0x7a5a4a:0xa07a5c,x*50,10,z*44,{rz:-x*.5,rx:z*.5});if(l>2)okt(b,6,12,0xc79bff,x*38,18,z*34,{v:.1})})],
 mine:[(b,k,l)=>{for(let i=0;i<l*5;i++)b.add(new T.CylinderGeometry(6,6,3,9),i%3?0xffd23f:0xffe98a,-34+(i%5)*6,3+(i/5|0)*4,42-(i%2)*8,{rx:Math.sin(i)*.4});if(l>1){b.box(7,56,7,F.holzd,-34,0,-24,{r:2});b.box(6,6,40,F.holz,-34,54,-8,{r:1});b.box(2,26,2,0x33231c,-34,28,10,{r:0});b.box(14,10,14,GOLD,-34,18,10,{r:2})}if(l>2)okt(b,14+l*3,22+l*5,GOLD,8,58+l*3,-12);if(l>3){b.add(new T.TorusGeometry(17,4,6,14),GOLD,8,96,-12,{rx:PI/2});rund(6,(x,z)=>kegel(b,4,14,GOLD,8+x*17,104,-12+z*17))}},
  (b,k,l)=>{for(let j=0;j<Math.min(3,l);j++){const x=[38,-38,0][j],z=[24,26,-30][j],y=j===2?50:0;b.box(5,34,5,F.holzd,x,y,z,{r:1});b.box(28,24,4,0xfff0d4,x,y+22,z+3,{r:1});b.kugel(6,H_,x,y+36,z+5,{n:8,sz:.5});b.box(16,3,1.5,ROT,x,y+25,z+6,{r:0})}if(l>3){b.box(30,12,22,ROT,0,50,-8,{r:4});b.kugel(8,GOLD,0,68,-8,{n:9})}},
  (b,k,l)=>{b.box(40,22+l*7,34,F.holz,0,34,-14,{r:2});b.box(48,5,42,F.holzd,0,56+l*7,-14,{r:2});b.box(8,7,38,F.holzh,0,61+l*7,0,{r:1});for(const q of[-1,1])b.box(26,5,6,l>2?GOLD:F.holzh,q*13,62+l*7,12,{ry:q*.4,r:2});kegel(b,5,14,STAHL,0,64+l*7,24,{rx:PI/2});if(l>2)for(const q of[-1,1]){b.kugel(9,H_,q*17,70+l*7,-20,{n:8});b.zyl(10,8,8,STAHL,q*17,74+l*7,-20,{n:8})}}],
 trommel:[(b,k,l)=>{for(let j=0;j<Math.min(4,l+1);j++){const x=[-38,38,-26,26][j],z=[18,18,-32,-32][j],e=10+l;b.zyl(e,e*.8,18+l*2,j%2?0x3f9be8:ROT,x,4,z,{n:10});b.zyl(e+1.5,e+1.5,4,l>2?GOLD:F.holzh,x,20+l*2,z,{n:10});b.zyl(e-1,e-1,2,0xfff0d4,x,24+l*2,z,{n:10,v:0})}},
  (b,k,l)=>{for(const q of l>2?[-1,1]:[1]){b.zyl(3,3,62+l*9,F.holzd,q*34,0,-24,{n:6});b.box(26,24+l*5,3,l>2?0x9b2a22:ROT,q*34+q*2,36+l*4,-22,{r:1});b.kugel(6,GOLD,q*34,66+l*9,-24,{n:8});b.box(10,10,4,GOLD,q*36,48+l*4,-20,{rz:PI/4,r:1})}if(l>3){k.add(new T.TorusGeometry(35,4,6,16),GOLD,0,38,0,{rx:PI/2});rund(8,(x,z)=>kegel(k,4.5,15,GOLD,x*35,46,z*35))}},
  (b,k,l)=>{for(const q of l>1?[-1,1]:[1]){b.add(new T.CylinderGeometry(12+l*3,3,44+l*9,12),l>2?GOLD:KUPFER,q*36,26+l*4,16,{rz:-q*.95,rx:.35});b.box(6,20,6,F.holzd,q*28,4,12,{r:1})}if(l>3)b.add(new T.CylinderGeometry(22,4,60,12),GOLD,0,40,-30,{rx:-.6})}]};
const H_=0x86b03a;
function zier(a,b,k,w,h){w.forEach((l,i)=>{if(l)ZIER[a][i](b,k,l,h)})}

// ---------- Goblins ----------
const H=0x86b03a,HD=0x5f7d2c,TEIL={};{
 let b=B();b.zyl(3.8,3.4,9,0x5a4632,0,-9,0,{n:6});b.box(8,4.500,12,0x3b2a22,0,-12,2.5,{r:1.4});TEIL.bein=b;
 const leib=(c,g)=>{const b=B();b.kugel(10,c,0,17,0,{sy:1.05,sz:.92,n:10,v:.35});b.zyl(9.8,9.4,3.6,0x33231c,0,11.5,0,{n:10});b.box(5,5,2,g||GOLD,0,11,8.8,{r:.5});b.kugel(3.4,H,-11,13,3,{n:7});return b};
 TEIL.leib0=leib(0x8a5a32);TEIL.leib1=leib(0xc23a2c);b=leib(0x7d8496);for(const q of[-1,1])b.kugel(6,0x9aa1b4,q*10,23,0,{n:8});TEIL.leib2=b;b=leib(0x6a3f8f);for(const q of[-1,1]){b.kugel(7,EISEN,q*11,24,0,{n:8});b.add(new T.ConeGeometry(3,10,6),0xe8dcc0,q*14,30,0,{rz:-q*.5})}b.box(18,4,2,GOLD,0,20,9,{rz:.7,r:.5});TEIL.leib3=b;
 const kopf=b=>{b.kugel(11.6,H,0,0,0,{sx:1.16,sy:.94,sz:.98,n:12,v:.3});for(const q of[-1,1]){b.add(new T.ConeGeometry(5.400,21,6),H,q*20,3,-1,{rz:-q*1.3,sz:.5,v:.2});b.kugel(4.3,0xfff0a8,q*5,2.6,8.6,{n:8,v:0});b.kugel(2.1,0x1c0f16,q*4.7,2.6,12,{n:6});b.box(8,2.2,3,HD,q*5.2,6.4,9.4,{rz:q*.4,r:.5})}b.add(new T.ConeGeometry(3.6,11,6),0x9cc04c,0,-1.6,14,{rx:PI/2+.35,v:.1});b.box(10,2.4,2,0x2a1218,0,-6.8,8.8,{r:.5});for(const x of[-3,1.4])b.box(2.2,3,1.6,0xfff5d8,x,-6.2,9.8,{r:.2});return b};
 TEIL.kopf0=kopf(B());
 b=kopf(B());b.add(new T.SphereGeometry(12.8,11,6,0,PI*2,0,PI*.5),0xc23a2c,0,2.4,-1.6,{sx:1.12});b.add(new T.ConeGeometry(7,20,7),0xc23a2c,0,15,-7,{rx:-.8});TEIL.kopf1=b;
 b=kopf(B());b.zyl(13.6,10.4,14,0x9aa1b4,0,5.4,-1,{n:10});b.zyl(14.4,14.4,3,0x565c6e,0,5.5,-1,{n:10});b.zyl(3,1,9,0x565c6e,0,19,-1,{n:7});TEIL.kopf2=b;
 b=kopf(B());b.add(new T.TorusGeometry(8.6,1.9,6,14),GOLD,0,9.4,-3,{rx:PI/2-.2,v:.1});for(let i=0;i<7;i++){const a=i*2*PI/7;b.add(new T.ConeGeometry(2.3,8.5,5),GOLD,Math.sin(a)*8.8,13.6-Math.cos(a)*1.7,Math.cos(a)*8.8-3,{v:.1})}b.kugel(2.2,0xe2442f,0,8.6,6.6,{n:7});TEIL.kopf3=b;
 const arm=b=>{b.zyl(2.7,2.6,10,H,0,-9,3,{n:6,rx:-.5});b.kugel(3.6,H,0,-9.5,6.5,{n:7});return b};
 b=arm(B());b.zyl(2,4.600,24,F.holz,0,-11,8,{n:7,rx:.7});TEIL.keule=b;
 b=arm(B());b.zyl(2.6,6.6,30,F.holzd,0,-11,8,{n:8,rx:.7});for(let i=0;i<5;i++)b.add(new T.ConeGeometry(1.8,6,5),0xe8dcc0,Math.cos(i*1.26)*6,15,20+Math.sin(i*1.26)*6,{rz:-Math.cos(i*1.26)*1.3,rx:Math.sin(i*1.26)*1.3});TEIL.keule3=b;
 b=B();b.box(26,30,4,F.holz,0,-15,0,{r:2});b.box(28,5,5,0x565c6e,0,-3,0,{r:1});b.box(5,32,5,0x565c6e,0,-16,0,{r:1});b.kugel(5,0x9aa1b4,0,0,3,{n:8,sz:.6});TEIL.schild=b;
 b=B();b.kugel(13,0xe8a93a,0,0,0,{sy:1.08,n:10,v:.3});b.zyl(5,8,7,0xe8a93a,0,11,0,{n:8});b.zyl(6,6,2.6,0x9b3f33,0,11,0,{n:8});for(const[x,z]of[[-5,2],[4,4],[0,-5]])b.add(new T.CylinderGeometry(5,5,2,9),0xffe14a,x,18,z,{rx:.5,rz:x*.1});TEIL.sack=b;
 b=B();b.kugel(14,0x33323f,0,0,0,{n:12,v:.4});b.zyl(5,5,5,0x5a5b6b,0,12,0,{n:8});b.zyl(1.4,1.4,8,0xf0e2c0,0,16,0,{n:5});TEIL.bombe=b;
 // Schamane: Stab mit grünem Stein und Federn. Karren: Bretterwagen voller Goblins
 TEIL.leib4=leib(0x3f8f7d,0x8dff6a);b=kopf(B());b.add(new T.TorusGeometry(10.5,2.6,6,14),0x7a4fb0,0,6,-1,{rx:PI/2-.15});for(const[x,c]of[[-6,0xf0503a],[0,0xffcf3d],[6,0x3f9be8]])b.add(new T.ConeGeometry(3.6,20,5),c,x,18,-5,{rx:-.35,rz:-x*.05,sz:.4,v:.1});TEIL.kopf4=b;
 b=arm(B());b.zyl(1.8,2.4,46,F.holz,0,-24,8,{n:7});okt(b,6,8.500,0x8dff6a,0,28,8,{v:0});for(const q of[-1,1])b.box(2,12,3,0xe8dcc0,q*5,18,8,{rz:-q*.5,r:.5});TEIL.stab=b;
 b=B();b.box(46,22,60,F.holz,0,12,0,{r:3,v:.35});for(const y of[14,27])b.box(49,5,63,F.holzd,0,y,0,{r:1.500});for(const q of[-1,1])for(const z of[-20,20]){b.add(new T.CylinderGeometry(12,12,6,12),F.holzd,q*26,11,z,{rz:PI/2});b.add(new T.CylinderGeometry(4.500,4.500,8,8),EISEN,q*26.500,11,z,{rz:PI/2})}for(const q of[-1,0,1])b.add(new T.ConeGeometry(4,18,6),0xe8dcc0,q*14,22,34,{rx:PI/2});b.zyl(2,2,44,F.holzd,0,32,-26,{n:6});b.box(24,16,2,0xc23a2c,12,58,-26,{r:.6});b.kugel(5,0xfff0d4,12,66,-24.500,{n:7,v:0});TEIL.karren=b}

// ---------- Geschosse, Beute, Landschaft ----------
const DING={
 pfeil(){const b=B();b.box(3,3,44,F.holzh,0,-1.5,0,{r:0});b.add(new T.ConeGeometry(6,15,6),0xe4e8f2,0,0,27,{rx:PI/2});for(const q of[-1,1])b.box(9,2.4,12,0xd8432f,q*3,-1,-19,{r:0});return b},
 kugel(){const b=B();b.kugel(11,0x33323f,0,0,0,{n:11,v:.45});return b},
 fass(){const b=B();b.zyl(15,15,36,0xb5472f,0,-18,0,{n:12,v:.25});b.zyl(17.500,17.500,14,0xc8543a,0,-7,0,{n:12});for(const y of[-15,9])b.zyl(18,18,5,EISEN,0,y,0,{n:12});b.zyl(1.6,1.6,10,0xf0e2c0,0,18,0,{n:5});b.kugel(4,0xffd84a,0,29,0,{n:7,v:0});return b},
 muenze(){const b=B();b.add(new T.CylinderGeometry(1,1,.32,14),0xffcf3d,0,0,0,{rx:PI/2,v:0});b.add(new T.CylinderGeometry(.66,.66,.38,12),0xf0a81e,0,0,0,{rx:PI/2,v:0});return b},
 brocken(){const b=B();b.add(flach(new T.DodecahedronGeometry(1)),0xffffff,0,0,0,{v:.3});return b},
 splitter(){const b=B();b.add(flach(new T.SphereGeometry(1,4,2)),0xffffff,0,0,0,{sy:1.8,v:.3});return b},
 kaktus(){const b=B(),G=0x5f9e4a;b.zyl(9,8,44,G,0,0,0,{n:9});b.kugel(9,G,0,44,0,{n:9});for(const[q,y]of[[-1,18],[1,26]]){b.add(new T.CylinderGeometry(5,5,16,8),G,q*13,y,0,{rz:PI/2});b.zyl(5.5,5,16,G,q*20,y-3,0,{n:8});b.kugel(5.5,G,q*20,y+13,0,{n:8})}b.kugel(5,0xff7fae,3,53,3,{n:7,v:0});return b},
 schneemann(){const b=B();b.kugel(15,0xffffff,0,11,0,{n:12,v:.15});b.kugel(11,0xffffff,0,31,0,{n:12,v:.15});b.kugel(8.5,0xffffff,0,47,0,{n:12,v:.1});b.add(new T.ConeGeometry(2.6,13,6),0xff8a2c,0,47,12,{rx:PI/2});for(const q of[-1,1]){b.kugel(1.7,0x1c1018,q*3.4,50,7.6,{n:6});b.box(20,2.4,2.4,0x6b4125,q*17,34,0,{rz:q*.5,r:.5})}b.zyl(11,11,2.5,0x2a2430,0,53,0,{n:10});b.zyl(7.5,7.5,12,0x2a2430,0,54,0,{n:10});b.zyl(8.8,8.8,4,0xd8432f,0,38,0,{n:10});return b},
 duerr(){const b=B(),C=0x4a3a3e;b.zyl(6,3.5,46,C,0,0,0,{n:7});for(const[q,y,a]of[[-1,24,.9],[1,32,.7],[-1,38,.5]])b.add(new T.CylinderGeometry(1.4,2.8,24,6),C,q*10,y+6,0,{rz:-q*a});return b},
 knochen(){const b=B(),C=0xf0e4c8;b.kugel(10,C,0,8,0,{n:10,sy:.9});b.box(10,6,6,C,0,2,7,{r:1.5});for(const q of[-1,1])b.kugel(2.8,0x241620,q*3.8,9,8.4,{n:6});b.add(new T.CylinderGeometry(2.4,2.4,24,7),C,16,3,3,{rz:PI/2,ry:.5});return b},
 seerose(){const b=B();for(const[x,z,r]of[[0,0,14],[20,9,10],[-12,15,8]])b.zyl(r,r,2,0x5fa53a,x,0,z,{n:10});b.kugel(4.500,0xffb3cf,0,4,0,{n:7,v:0});return b},
 hoch(){const b=B();b.add(new T.ConeGeometry(13,14,4),GOLD,0,14,0,{ry:PI/4,sz:.5,v:.1});b.box(10,12,7,GOLD,0,-4,0,{r:1,v:.1});return b},
 stern(){const b=B(),s=new T.Shape();for(let i=0;i<10;i++){const a=i*PI/5,r=i%2?.45:1;s[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}b.add(new T.ExtrudeGeometry(s,{depth:.3,bevelEnabled:false}),0xffdf5a,0,0,-.15,{v:0});return b},
 tanne(){const b=B();M.tanne(b,0,0,1);return b},
 baum(){const b=B();M.baum(b,0,0,1);return b},
 busch(){const b=B();M.busch(b,0,0,13);return b},
 fels(){const b=B();b.add(flach(new T.DodecahedronGeometry(16)),0xa9a197,0,7,0,{sy:.8,v:.4});b.add(flach(new T.DodecahedronGeometry(9)),0xc4bbae,15,4,6,{sy:.8,v:.4});return b},
 pilz(){const b=B();for(const[x,z,s]of[[0,0,1],[10,4,.7],[-8,6,.6]]){b.zyl(3*s,2.4*s,9*s,0xfff0d8,x,0,z,{n:7});b.add(new T.SphereGeometry(8*s,10,5,0,PI*2,0,PI*.5),0xd8432f,x,8*s,z);b.kugel(1.8*s,0xfff6e4,x+2*s,14.5*s,z+3*s,{n:6,v:0})}return b}};
function truhe(){const b=B(),d=B(),g=B();b.zyl(60,56,8,ST,0,0,0,{n:16});b.zyl(50,50,5,0xe2d8c6,0,7,0,{n:16});
 const k=(b)=>{b.box(74,30,46,0x8f5630,0,12,0,{r:3,v:.3});for(const x of[-28,0,28])b.box(8,32,48.5,GOLD,x,11.500,0,{r:1.5});b.box(77,6,49,GOLD,0,38,0,{r:2})};k(b);b.box(70,3,42,0x3a1f18,0,41.500,0,{r:0});b.box(16,16,5,GOLD,0,26,24,{r:2});b.box(5,8,3,0x33231c,0,30,26,{r:.5});
 const h=new T.CylinderGeometry(24,24,74,12,1,false,0,PI);d.add(h,0x8f5630,0,0,24,{rz:PI/2,ry:0,v:.2});for(const x of[-28,0,28])d.add(new T.CylinderGeometry(26,26,8,12,1,false,0,PI),GOLD,x,0,24,{rz:PI/2,v:.1});
 for(let i=0;i<34;i++){const a=i*2.4,r=Math.sqrt(i/34)*30;g.add(new T.CylinderGeometry(6.500,6.500,2.400,10),i%4?0xffd23f:0xffe98a,Math.cos(a)*r,(1-(r/31)**2)*17+1,Math.sin(a)*r*.62,{rx:Math.sin(i*7)*.7,rz:Math.cos(i*5)*.7,v:.1})}g.add(new T.SphereGeometry(31,14,6,0,PI*2,0,PI*.5),0xf0a81e,0,-2,0,{sy:.52,sz:.62,v:.2});for(const[x,z,c]of[[-13,9,0xe2442f],[14,7,0x4fc3f0],[2,12,0x7bd66a]])okt(g,5.500,7,c,x,14,z);
 return[b,d,g]}
function hoehle(){const b=B();const f=(r,x,y,z,c,s)=>b.add(flach(new T.DodecahedronGeometry(r)),c,x,y,z,{sy:s||1,ry:x,rx:z,v:.45});
 f(34,-50,20,0,0x7a7080,1.2);f(34,50,20,0,0x6f6676,1.200);f(30,-34,62,-6,0x857b8b);f(30,34,64,-6,0x7a7080);f(33,0,84,-10,0x8f8595,.8);f(46,-78,24,-36,0x6f6676);f(46,78,24,-38,0x7a7080);f(56,0,66,-56,0x6f6676);f(18,-66,8,24,0x8f8595);f(16,68,7,22,0x857b8b);b.box(76,76,4,0x140c18,0,0,-26,{r:0,v:0});
 b.kugel(17,0xe8dcc0,0,86,20,{n:11,sy:.92});b.box(18,11,13,0xe8dcc0,0,64,23,{r:2});for(const q of[-1,1]){b.kugel(5,0x241620,q*6.5,86,34,{n:7});b.add(new T.ConeGeometry(6,30,7),0xcbb995,q*24,96,18,{rz:-q*.9});b.kugel(3,0x241620,q*3,73,34.500,{n:5})}return b}
const fackel=()=>{const b=B();b.zyl(4,3.4,52,F.holzd,0,0,0,{n:7});b.zyl(5,8,9,EISEN,0,48,0,{n:8});return b};
window.SchatzModelle={TURM,WEGF,zier,TEIL,DING,truhe,hoehle,fackel,flach,okt};
})();
