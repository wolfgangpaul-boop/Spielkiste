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
// Ausbauwege zeigen sich als Wimpel: je Weg eine Farbe, je Stufe länger. Stufe 4 trägt eine goldene Spitze
const WEGF=[0xf0503a,0x3f9be8,0x6fc23a];
function wimpel(b,w){w.forEach((l,i)=>{if(!l)return;const x=[-36,36,0][i],z=[26,26,-40][i],h=44+l*13;b.zyl(2.4,2.4,h,F.holzd,x,0,z,{n:6});for(let k=0;k<l;k++)b.box(16+k*1.5,9,2.500,WEGF[i],x+(i===0?-1:1)*(9+k*.7),h-11-k*11,z,{r:.6,v:.1});if(l>3)okt(b,7,10,GOLD,x,h+8,z);else b.kugel(4,0xfff0d4,x,h+2,z,{n:7})})}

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
window.SchatzModelle={TURM,WEGF,wimpel,TEIL,DING,truhe,hoehle,fackel,flach,okt};
})();
