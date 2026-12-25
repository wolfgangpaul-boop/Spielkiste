// Hexenhof: Beete, Ofen, Tiere, Truhe, Helfer und alles, was es in hexe-modelle.js noch nicht gab.
(function(){
'use strict';
const T=THREE,H=HexeModelle,PI=Math.PI;
const auge=(b,x,y,z,r)=>{b.kugel(r,0xfffbe8,x,y,z,{n:10,v:0});b.kugel(r*.5,0x24182c,x,y,z+r*.75,{n:8,v:0,fein:1})};
// Beet: dunkle Erde in Furchen, Rand aus runden Stämmen. Je drei Beete haben eigenen Schmuck in den Ecken.
const beet=art=>b=>{
 b.box(38,5,38,0x4f3022,0,-1.4,0,{r:2});
 for(let i=-1;i<=1;i++){b.kugel(6.4,0x7b4c31,0,2.6,i*11.4,{n:14,sx:2.75,sy:.62,v:.45});for(let j=0;j<5;j++)b.kugel(1.5+(j*7+i+3)%3*.4,0x96623f,-14+j*7+(i&1)*2,6.1-Math.abs(j-2)*.45,i*11.4+((j*5+i)%3-1)*2.2,{n:6,sy:.6,v:0,fein:1})}
 for(const q of[-1,1]){b.stab([-20.5,2.6,q*19.6],[20.5,2.6,q*19.6],3.1,q>0?0xa8703f:0x8a5a34,{n:9});b.stab([q*20,3,-19],[q*20,3,19],2.5,0x9a6638,{n:9});
  for(const u of[-1,1]){b.zyl(3.7,3.4,8.4,0x7a4d2c,q*20.4,0,u*19.6,{n:10});b.zyl(3.1,3.1,.9,0xe0b27a,q*20.4,8.1,u*19.6,{n:10,v:0});b.ring(1.6,.35,0xb07f4c,q*20.4,9.1,u*19.6,{n:9,m:4,v:0,fein:1})}}
 b.box(37,5.4,1.6,0x4a2c1a,0,6,20.6,{r:.6,v:0});
 b.kugel(3.4,0x74b83e,-23,1,12,{n:8,sy:.8});b.kugel(2.6,0x8fd050,-22.6,1,7.6,{n:8,sy:.8});
 if(art===0){H.pilzchen(b,23.5,0,14,1);H.pilzchen(b,24.6,0,8.6,.62)}
 else if(art===1){b.fels(3.4,0x9a94a8,23.5,1,-12);b.fels(2.4,0x756f86,24,1,-7);for(const[x,z,c]of[[-23,-10,0xff8fc4],[-24,-5,0xffe066]]){b.stab([x,0,z],[x,5,z],.5,0x4c9f45);b.kugel(1.9,c,x,6,z,{n:8,v:0})}}
 else if(art===2){b.stab([20.4,8,-19.6],[20.4,17,-19.6],.9,0x5e3b2c);b.kugel(4.4,0xff9a2e,20.4,19.6,-19.6,{n:12,sy:.86,v:.15});for(const q of[-1,1])b.kugel(.8,0x3a1c10,20.4+q*1.6,20.2,-15.8,{n:6,v:0,fein:1});b.kegel(.9,2.6,0x4c9f45,20.4,22.6,-19.6,{n:6})}
 else{H.pilzchen(b,-23.5,0,-11,.9,0x7a4ab8);for(let i=0;i<4;i++){const a=i*1.57;b.kegel(1.2,6-i*.7,i%2?0xc27cf4:0xe6b4ff,23.6+Math.cos(a)*1.8,0,-9+Math.sin(a)*1.8,{n:5})}}};
const M={auge,
 beet0:beet(0),beet1:beet(1),beet2:beet(2),beet3:beet(3),
 keim(b){b.stab([0,0,0],[0,4.6,0],.6,0x6fae3e);for(const q of[-1,1])b.kugel(2.7,0x9be04a,q*2.6,5.4,0,{n:9,sy:.4,sz:.75,rz:q*.45,v:.1});b.kugel(1,0xd6f58a,0,5.4,0,{n:6,v:0,fein:1})},
 teich(b){b.zyl(17,17,1.4,0x3fb6c8,0,0,0,{n:24,v:0});b.zyl(12,12,.4,0x6fd6de,-2,1.3,2,{n:20,v:0});H.um(13,17.4,(x,z,a,i)=>b.fels(3.6+i%3*.7,i%2?0x9a94a8:0x756f86,x,.6,z));b.zyl(6,6,.8,0x4fae55,-8,1.6,7,{n:14,v:0});b.kugel(1.7,0xff9fc8,-8,3,7,{n:8,v:0});b.zyl(9,9,1,0x5fc060,2,1.6,-1,{n:16,v:0});for(const[x,z,h]of[[-14,-12,17],[-11,-14,21],[-16,-8,13]]){b.stab([x,0,z],[x-1,h,z],.7,0x5a9a3a);b.kugel(1.5,0x8a5a3a,x-1,h,z,{n:7,sy:2.4})}b.zyl(4.6,3.6,4,0xb98052,15,0,14,{n:12});b.zyl(3.8,3.8,.6,0x62cf45,15,3.7,14,{n:10,v:0})},
 nest(b){b.zyl(16,14,5,0xc99a4a,0,0,0,{n:18});b.ring(15,2.8,0xe2b95a,0,4.4,0,{n:20});for(let i=0;i<9;i++){const a=i*.7;b.stab([Math.cos(a)*11,4,Math.sin(a)*11],[Math.cos(a+.5)*19,6+i%3,Math.sin(a+.5)*19],.6,0xf0cf78,{n:4})}
  for(const q of[-1,1])b.stab([q*15,0,-13],[q*15,27,-13],1.7,0x7a4d2c);b.teil(u=>{u.box(22,2.4,20,0x7a4ab8,-9.4,0,0,{rz:.5,r:.8});u.box(22,2.4,20,0x5f3896,9.4,0,0,{rz:-.5,r:.8})},0,27,-12);b.zyl(4.6,3.6,4,0xb98052,16,0,13,{n:12});b.zyl(3.8,3.8,.6,0xf2483c,16,3.7,13,{n:10,v:0})},
 ofen(b){b.zyl(27,25,2.4,0x9a94a8,0,0,0,{n:22});b.zyl(23,21,5,0x756f86,0,0,0,{n:20});b.dreh([[0,4],[20,4],[21,12],[17,25],[9,33],[0,35]],0x4a9a52,0,0,0,{n:20,v:.2});b.kugel(11,0x3f8a48,0,13,14,{n:14,sy:.95});b.kugel(8.4,0x2a1420,0,12,19.6,{n:14,sx:1.1,sy:.85,sz:.7,v:0});b.kugel(5.4,0xff8a1e,0,10.4,22.4,{n:12,sy:.7,sz:.6,v:-.4});b.kugel(3,0xffe25a,0,9.6,24.6,{n:10,sy:.7,sz:.5,v:0});for(let i=-2;i<=2;i++)b.kegel(1.4,3.4,0xfff6e0,i*3.4,16.6-Math.abs(i)*.9,24.6-Math.abs(i),{n:5,rx:PI,v:0});for(const q of[-1,1]){auge(b,q*7,27.6,13,4);b.kegel(3,11,0xfff0d0,q*11,31,-2,{n:8,rz:-q*.45});b.kugel(5,0x3f8a48,q*17,4,14,{n:10,sy:.6,sz:1.2});for(const j of[-1,0,1])b.kegel(1,2.6,0xfff6e0,q*17+j*2.6,1.6,20,{n:5,rx:PI/2,v:0})}for(let i=0;i<4;i++)b.kegel(3-i*.3,6,0xe2483d,0,33-i*5-(i>1?i:0),-6-i*4.4,{n:6,rx:-.5});for(let i=0;i<4;i++)b.kugel(1.7,0x6fc070,-12+i*8,20+(i%2)*4,14-Math.abs(i-1.5)*2,{n:7,sz:.5,v:0,fein:1});b.stab([13,20,-10],[17,42,-12],3.4,0x3f8a48,{r1:2.8});b.ring(3.2,1.2,0x2f6b38,17,42,-12,{n:10});for(let i=0;i<4;i++)b.stab([-31,2+i*3.4-(i>2?3.4:0),-8+(i%2)*6+(i>2?3:0)],[-31+13,2+i*3.4-(i>2?3.4:0),-8+(i%2)*6+(i>2?3:0)],1.8,i%2?0xa8703f:0x8a5a34)},
 schleim(b){b.zyl(6,6,9,0x86e04a,0,0,0,{n:16,v:.15});b.kugel(6.1,0x9bf05a,0,9.4,0,{n:14,sy:.4,v:0});b.zyl(6.8,6.8,3,0x8a5a3a,0,11,0,{n:16});for(const[x,y]of[[-2.4,4],[2,6.6],[1.4,2.8]])b.kugel(1.1,0xd6ff9a,x,y,5.6,{n:7,sz:.4,v:0,fein:1});b.stab([5.6,9,3],[6.4,1.6,3.6],1.6,0x86e04a,{r1:2})},
 ei(b){b.kugel(7,0xd9c2ff,0,8,0,{n:18,sy:1.28,v:.12});for(const[x,y,r]of[[-3,12,1.5],[3.4,9.4,1.8],[-3.4,6,1.7],[1.4,14.6,1.2],[1.6,4.4,1.3]])b.kugel(r,0x7a4ab8,x,y,Math.sqrt(Math.max(4,46-x*x-(y-8)*(y-8)*.62)),{n:9,sz:.35,v:0,fein:1})},
 quak(b){b.zyl(8,8,3,0xd99a4e,0,0,0,{n:20,rx:0});b.zyl(6.8,6.8,1,0x74cc4e,0,2.6,0,{n:20,v:0});for(const q of[-1,1]){b.kugel(2.7,0x74cc4e,q*3.6,4,-5,{n:10,v:0});b.kugel(1.3,0x24182c,q*3.6,6,-5,{n:8,v:0,fein:1})}b.stab([-3.6,3.8,1.4],[0,3.8,3],.7,0x2f6b22,{n:5,fein:1});b.stab([0,3.8,3],[3.6,3.8,1.4],.7,0x2f6b22,{n:5,fein:1})},
 flug(b){b.zyl(9,9,5,0xf7d9a0,0,0,0,{n:20});b.zyl(9.3,9.3,1.8,0xff9ac0,0,4.6,0,{n:20,v:0});b.zyl(6,6,4,0xf7d9a0,0,6.4,0,{n:18});b.zyl(6.3,6.3,1.6,0xff9ac0,0,10,0,{n:18,v:0});b.kugel(2,0xe2483d,0,12.8,0,{n:10,v:0});for(const q of[-1,1])for(let i=0;i<3;i++)b.kugel(5-i,0xffffff,q*(11+i*3),7+i*2.4,-1,{n:10,sy:.42,sz:.35,rz:q*.5,v:.05})},
 riese(b){b.dreh([[0,0],[7,0],[9.4,8],[0,8]],0x8a4ab8,0,0,0,{n:16,v:.2});b.kugel(10.6,0xf0a850,0,11.4,0,{n:16,sy:.7});b.kugel(8,0xffd28a,0,14.4,0,{n:14,sy:.6,v:0});for(const[x,z,c]of[[-4,5,0xe2483d],[4,4,0x5bb04a],[0,7,0x3f8fd6],[-6,1,0xffffff],[6,0,0xe2483d]])b.kugel(1.3,c,x,17-Math.abs(x)*.4,z,{n:7,v:0});b.kugel(2.4,0xe2483d,0,19.6,0,{n:10,v:0})},
 // Die Truhe frisst alles, was man erntet
 truhe(b){b.box(36,15,24,0xa8622f,0,1.6,0,{r:2,v:.3});for(const y of[5.4,10.6])b.box(36.6,.7,24.6,0x6e3c1c,0,y,0,{r:0,v:0,fein:1});for(const x of[-13,13])b.box(4,16,25.4,0xd9a53a,x,1.3,0,{r:.7});b.box(33,1.6,21,0x4a1626,0,15.4,0,{r:.4,v:0});for(const q of[-1,1])for(const z of[-8,8])b.zyl(2.8,2.2,3,0x6e3c1c,q*14,-.2,z,{n:9});for(let i=0;i<7;i++)b.kegel(1.7,4,0xfff6e0,-13.5+i*4.5,16,10.8,{n:6,v:0});b.kugel(5,0xf0568f,4,16.4,8,{n:12,sy:.35,sz:1.7,v:0});b.kugel(4.4,0xf0568f,4.4,11.6,14,{n:12,sy:1.2,sz:.4,v:.1})},
 deckel(b){b.add(new T.CylinderGeometry(12,12,36,18,1,false,0,PI),0xb8703a,0,0,12,{rz:PI/2,rx:0,v:.3});for(const x of[-13,13])b.add(new T.CylinderGeometry(12.7,12.7,4,18,1,false,0,PI),0xd9a53a,x,0,12,{rz:PI/2,v:.2});for(let i=0;i<6;i++)b.kegel(1.6,3.8,0xfff6e0,-11.2+i*4.5,-3.4,23,{n:6,rx:PI,v:0});for(const q of[-1,1]){auge(b,q*6,9.4,21,4);b.box(8,1.8,3,0x6e3c1c,q*6.4,13.4,21.6,{rz:-q*.22,r:.5,v:0})}},
 // Helfer: lebendige Wurzeln, jede mit eigenem Hut und Werkzeug
 wurzel(b){b.kugel(5.6,0xc98a52,0,6.4,0,{n:14,sy:1.2,v:.25});b.kugel(4.4,0xdba56e,0,12.4,0,{n:13,v:.1});for(const q of[-1,1]){auge(b,q*1.9,13.2,3.5,1.35);b.stab([q*2.4,3,0],[q*3.2,.6,1.6],1.7,0xa86c3a,{r1:1.4});b.stab([q*4.4,8,0],[q*8,5.4,2.4],1.3,0xb87a45,{r1:.9})}b.kugel(1.1,0xb06a3a,0,11.6,4.4,{n:7,v:0});b.ring(1.5,.35,0x7a2a3a,0,10.6,3.9,{rx:0,rz:PI,bogen:PI,n:7,m:4,v:0,fein:1});for(const[x,y]of[[-2,8],[2.6,5.6],[.4,3.4]])b.stab([x-1.4,y,5],[x+1.4,y+.2,5],.3,0x9a6234,{n:4,fein:1})},
 hutGaertner(b){b.dreh([[0,0],[8.4,-.6],[8.6,.3],[4.4,1.3],[4,4.6],[0,5.2]],0xf0cc6a,0,0,0,{n:18});b.ring(4.4,.7,0x4c9f45,0,1.8,0,{n:14,v:0});b.kugel(1.5,0xff8fc4,3,2.4,3.2,{n:7,v:0})},
 hutMagd(b){b.kugel(5,0xe2566e,0,.6,-.4,{n:14,sy:.85,v:.1});for(const[x,y,z]of[[-2,3.6,2.4],[2.4,3.2,2.4],[0,4.4,.4]])b.kugel(.8,0xfff3d6,x,y,z,{n:6,v:0,fein:1});b.kegel(1.8,4,0xe2566e,0,-2.6,-4.6,{n:7,rx:-2.2})},
 hutKoch(b){b.zyl(4.2,4.4,3.4,0xfffaf0,0,0,0,{n:14,v:.1});H.um(5,2.7,(x,z)=>b.kugel(2.8,0xfffaf0,x,5.4,z,{n:9,v:.08}));b.kugel(3,0xfffaf0,0,6.8,0,{n:9,v:0})},
 hutBau(b){b.kugel(5.2,0xffc02e,0,.4,0,{n:16,sy:.86,v:.12});b.zyl(6.4,6.4,.9,0xffc02e,0,-.4,.6,{n:16,v:0});b.box(1.8,1.4,9.6,0xfff0a0,0,4,0,{r:.5,v:0})},
 kanne(b){b.zyl(3.4,3,5.4,0x4a9ac0,0,-3,0,{n:12});b.stab([2.6,-1.6,0],[8,3,0],.9,0x4a9ac0,{r1:.7});b.zyl(1,1.9,1.4,0x6fc0e0,8.4,2.8,0,{n:9,rz:-.8});b.ring(2.6,.6,0x35789a,-2.4,.6,0,{rx:0,n:12})},
 eimer(b){b.zyl(2.8,3.8,5.4,0xb98052,0,-5.4,0,{n:12});b.ring(3.7,.5,0x756f86,0,-.6,0,{n:12});b.ring(3.4,.35,0x756f86,0,-.6,0,{rx:0,bogen:PI,n:10,m:4});b.kugel(3.2,0x74cc4e,0,-.8,0,{n:9,sy:.5,v:0})},
 loeffel(b){b.stab([0,-9,0],[0,8,0],.9,0xb98052);b.kugel(2.4,0xb98052,0,-9.6,0,{n:9,sy:1.3,sz:.5})},
 hammer(b){b.stab([0,-1,0],[0,9,0],.8,0xb98052);b.box(8,4.4,4.4,0x8a93aa,0,8,0,{r:.7})},
 stein(b){b.fels(3.4,0xb4adbd,0,0,0)},
 haufen(b){for(const[x,y,z,q]of[[-5,1.6,0,4],[3,1.6,2,4.4],[0,1.6,-5,3.6],[-1,6,-1,3.6],[8,1,-3,2.8]])b.fels(q,x>0?0x9a94a8:0xb4adbd,x,y,z);for(let i=0;i<3;i++)b.box(20,1.8,4,i%2?0xb98052:0xa8703f,-1,i*1.9,11+i*.6,{ry:.06*(i-1),r:.4})},
 leiter(b){for(const q of[-1,1])b.stab([q*3.4,0,0],[q*3.4,34,-9],.9,0xb98052);for(let i=1;i<7;i++)b.stab([-3.4,i*5,-i*1.3],[3.4,i*5,-i*1.3],.7,0xe0b27a)},
 aushang(b){for(const q of[-1,1]){b.stab([q*20,0,0],[q*20,37,0],2.1,0x7a4d2c,{n:9});b.fels(3.4,0x9a94a8,q*21,.6,3);b.kugel(2.2,0x74b83e,q*17,1,4,{n:8})}b.box(38,23,2.4,0xc98f55,0,9,0,{r:.8,v:.15});for(let i=1;i<4;i++)b.box(37,.6,.5,0x9a6638,0,9+i*5.7,1.3,{r:0,v:0,fein:1});for(const y of[8,31.4])b.box(42,2.6,4,0x8a5a34,0,y,0,{r:.8});for(let j=0;j<2;j++)for(let i=0;i<8;i++)b.box(6.4,1.6,7.4,(i+j)%2?0x7a4ab8:0x5f3896,-22.4+i*6.4,36+j*3.4,5-j*5,{rx:.62,r:.6});b.box(4,3,3,0xb98052,0,42,-1,{r:.5})},
 zettel(b){b.box(8.4,9.6,.5,0xfff6de,0,0,0,{r:.2,v:.06});for(const y of[3,5])b.box(5.4,.7,.2,0xb8a68a,0,y,.4,{r:0,v:0,fein:1});b.kugel(.95,0xe2483d,0,8.8,.7,{n:7,v:0})},
 turm(b){for(let j=0;j<9;j++)H.um(9,14.6-j*.28,(x,z,a,i)=>b.box(8.6,6.2,5,(i*7+j*3)%3?((i+j)%2?0xb4adbd:0x9a94a8):0x8f86a0,x,j*6,z,{ry:-a+PI/2,r:1,v:.12}),j%2*.35);b.box(9,15,3,0x5e3b2c,0,0,14.4,{r:2});b.box(6.6,12.6,3,0x3f8f72,0,0,15.2,{r:1.6,v:.1});for(const y of[27,42])b.teil(u=>{u.box(7.4,9.4,1.6,0x5e3b2c,0,-1,0,{r:.5});u.box(5,7,1.4,0xffe27a,0,0,.6,{r:.3,v:0})},0,y,14.6);for(let j=0;j<6;j++){const q=17.4-j*2.7;H.um(Math.max(6,Math.round(q*.75)),q,(x,z)=>b.kugel(3.6-j*.2,(j%2)?0x7a4ab8:0x5f3896,x,56+j*5,z,{n:8,sy:.75,v:.1}),j*.3)}b.kegel(4.4,12,0x5f3896,0,84,0,{n:10});b.kugel(2,0xffc93c,0,97,0,{n:9,v:0})},
 // Schlafmütze und ausgestreckte Arme für Schlafwandler
 muetze(b){b.dreh([[6,0],[5.2,3.4],[3,8],[0,9]],0x5a7ad8,0,0,-.4,{n:14,v:.1});b.ring(5.8,1.2,0xfffaf0,0,.6,-.4,{n:14,v:0});b.stab([0,7,-.4],[5,8,1],2.4,0x5a7ad8,{r1:1.4});b.stab([5,8,1],[8.6,3.4,2.4],1.4,0x5a7ad8,{r1:.8});b.kugel(2.1,0xfffaf0,9,2,2.6,{n:9,v:0})},
 lider(b){for(const q of[-1,1]){b.kugel(2,0xf0b888,q*2,6,4.7,{n:9,sz:.5,v:0});b.stab([q*2-1.6,5.4,5.8],[q*2+1.6,5.4,5.8],.35,0x24182c,{n:4,fein:1})}},
 arme(b){for(const q of[-1,1]){b.stab([q*4,13,1],[q*4,13.6,12],1.9,0xe8e2f4);b.kugel(1.9,0xf6c79a,q*4,13.4,13,{n:9})}},
 bart(b){b.dreh([[0,-30],[4,-22],[8,-8],[7,2],[0,4]],0xb8743a,0,0,0,{n:12,sz:.6,v:.25});for(const q of[-1,1])b.kugel(3.2,0xb8743a,q*4,1,1,{n:9,sx:1.4,sy:.6})},
 glotz(b){for(const q of[-1,1])auge(b,q*5,0,0,5)},
 fluegel(b){b.kugel(2.6,0xffffff,2.2,0,-1,{n:8,sy:.12,sz:1.1,v:0});b.kugel(1.8,0xffffff,1.8,0,1.8,{n:8,sy:.12,v:0})}};
window.HofModelle=M;
})();
