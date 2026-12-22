// Bienenhof: die großen Bauwerke. Ab dem zweiten Tal wächst in jedem Tal eines, Etappe für Etappe (Namen in bienen3d-core.js, WUNDER).
// Jede Zeile einer Liste ist eine Etappe und baut auf den vorherigen auf. Vorderseite nach +z, Fuß auf y = 0, etwa 220 breit
(function(){
'use strict';
const T=THREE,M=BM,F=M.F;
const kegel=(b,r,h,c,x,y,z,o)=>b.add(new T.ConeGeometry(r,h,o&&o.n||16),c,x,y+h/2,z,Object.assign({v:.2},o));
const kuppel=(b,r,c,x,y,z,o)=>b.add(new T.SphereGeometry(r,20,9,0,Math.PI*2,0,Math.PI/2),c,x,y,z,Object.assign({v:.18},o));
const fenst=(b,x,y,z,o)=>{const k=o&&o.k||1;b.box(13*k,19*k,4,o&&o.c||0xfff6df,x,y-2,z,{r:1.5,ry:o&&o.ry||0});b.box(8.5*k,14*k,5,F.glas,x,y,z+.8,{glut:1,r:1,ry:o&&o.ry||0})};
const bogentor=(b,x,y,z,w,h,c,rahmen)=>{b.box(w+10,h,8,rahmen,x,y,z-1,{r:2});b.add(new T.CylinderGeometry(w/2+5,w/2+5,8,20),rahmen,x,y+h,z-1,{rx:Math.PI/2});b.box(w,h,8,c,x,y,z+1.5,{r:1.5});b.add(new T.CylinderGeometry(w/2,w/2,8,20),c,x,y+h,z+1.5,{rx:Math.PI/2})};
const fahne=(b,x,y,z,c,s)=>{s=s||1;b.zyl(1.6*s,1.6*s,24*s,F.holzd,x,y,z,{n:5});b.box(20*s,11*s,2,c,x+11*s,y+12*s,z,{r:.6,v:0});b.kugel(2.6*s,F.gold,x,y+25*s,z,{n:7})};
const platz=(b,r,c1,c2)=>{b.zyl(r+7,r+3,7,c2,0,0,0,{n:34,sz:1});b.zyl(r,r-3,5,c1,0,6,0,{n:34})};
const turm=(b,x,z,r,h,wand,dach,dh,y)=>{y=y||9;b.zyl(r*1.12,r*1.08,9,F.stein,x,y,z,{n:16});b.zyl(r,r*.93,h,wand,x,y,z,{n:16,v:.1});b.zyl(r*1.2,r*1.2,7,F.stein,x,y+h-2,z,{n:16});kegel(b,r*1.36,dh,dach,x,y+h+4,z);b.kugel(r*.17,F.gold,x,y+h+dh+5,z,{n:8});fenst(b,x,y+h*.42,z+r*.96);fenst(b,x,y+h*.74,z+r*.94,{k:.8})};
const kranz=(n,r,f,a0)=>{for(let i=0;i<n;i++){const a=(a0||0)+i/n*Math.PI*2;f(Math.cos(a)*r,Math.sin(a)*r,i,a)}};
const beet=(b,x,z,C)=>{b.kugel(13,F.laub,x,9,z,{sy:.6,n:9,v:.3});for(let i=0;i<6;i++)b.kugel(4,C[i%C.length],x+Math.cos(i*1.05+.3)*8,17+(i%2)*3,z+Math.sin(i*1.05+.3)*7,{n:7,v:.1})};
const stern=(b,r,c,x,y,z,n)=>{b.kugel(r*.42,c,x,y,z,{n:10});for(let i=0;i<n;i++){const a=i/n*Math.PI*2;b.add(new T.ConeGeometry(r*.24,r*.8,6),c,x+Math.sin(a)*r*.62,y+Math.cos(a)*r*.62,z,{rz:-a,v:0})}};
const L={
 bluete:[
  b=>{platz(b,104,0xffe3ea,0xe9b4c4)},
  b=>{b.box(104,62,56,0xfff1f4,0,9,-18,{r:4,v:.1});b.box(112,8,64,0xffd0dd,0,68,-18,{r:3});for(const x of[-36,-18,18,36]){fenst(b,x,38,11)}for(const x of[-50,-25,0,25,50])b.box(12,11,60,0xfff1f4,x,74,-18,{r:2})},
  b=>turm(b,-64,-6,21,86,0xffe6ee,0xf07ba6,46),b=>turm(b,64,-6,21,86,0xffe6ee,0xf07ba6,46),
  b=>{bogentor(b,0,9,15,24,26,0xb5653f,0xffc2d4);for(let i=0;i<9;i++){const a=i/8*Math.PI,x=Math.cos(a)*22,y=36+Math.sin(a)*22;b.kugel(5.5,i%2?0xf0507e:0xff9dbd,x,y,20,{n:8});b.kugel(4,F.laub,x*1.13,y+2,18,{n:6})}b.box(40,4,26,0xf3dcc8,0,7,32,{r:1.5})},
  b=>{b.zyl(27,25,58,0xfff1f4,0,76,-22,{n:18,v:.1});b.zyl(32,32,8,0xffd0dd,0,130,-22,{n:18});kegel(b,37,62,0xe85f93,0,137,-22,{n:18});b.kugel(5,F.gold,0,201,-22,{n:9});fenst(b,-11,100,2.5);fenst(b,11,100,2.5)},
  b=>{for(const[x,z]of[[-74,52],[-46,72],[46,72],[74,52],[-90,24],[90,24]])beet(b,x,z,[0xf0507e,0xffa9c5,0xfffaf0])},
  b=>{for(const[x,z,s]of[[-92,-44,1.05],[92,-44,1.05],[-40,-82,1.1],[40,-82,1.1]]){b.zyl(5,3.6,34*s,0x8a5a4a,x,6,z,{n:8});for(const[p,q,r,c]of[[0,46,22,0xff9cc0],[-13,38,15,0xffb8d2],[13,40,16,0xffcbdf],[2,58,14,0xffdfeb]])b.kugel(r*s,c,x+p,6+q*s,z+4,{n:10,v:.25})}},
  b=>{fahne(b,-64,150,-6,0xffc93c,.9);fahne(b,64,150,-6,0xffc93c,.9);for(const x of[-50,50])fahne(b,x,84,8,0x6cb8e8,.8)},
  b=>{b.zyl(3,3,16,F.gold,0,196,-22,{n:7});for(let r=0;r<3;r++)for(let i=0;i<6;i++){const a=i*1.047+r*.5;b.kugel(11-r*2.2,r%2?0xffe07a:F.gold,Math.cos(a)*(13-r*5),216+r*5,-22+Math.sin(a)*(13-r*5),{sy:.8,n:9,v:.15})}b.kugel(6,0xfff0b0,0,232,-22,{n:9})}],
 herbst:[
  b=>platz(b,104,0xe8d2a4,0xb99a68),
  b=>{b.box(100,46,72,0xe3d3b4,-6,9,-12,{r:4,v:.14});for(let i=0;i<14;i++)b.box(13,8,3,i%2?0xc9b48e:0xd6c39f,-48+(i*37)%88,14+(i*13)%34,24.5,{r:1.5});bogentor(b,-6,9,25,22,20,0x9a5a34,0xc9a06a);for(const x of[-40,28])fenst(b,x,28,25)},
  b=>{b.zyl(35,24,92,0xfff0d2,-6,54,-14,{n:16,v:.1});for(const y of[62,96])b.zyl(36-(y-54)*.12+1,35-(y-54)*.12,5,0xb87a45,-6,y,-14,{n:16});fenst(b,-6,104,15);fenst(b,-6,74,19)},
  b=>{b.zyl(29,27,7,0xb87a45,-6,144,-14,{n:16});kegel(b,31,38,0xd9572f,-6,150,-14,{n:16})},
  b=>{b.add(new T.CylinderGeometry(7,7,26,12),0x7f5030,-6,146,18,{rx:Math.PI/2});for(let i=0;i<4;i++){const a=i*Math.PI/2+.5,c=Math.cos(a),s=Math.sin(a);b.box(84,5,4,0x8a5a34,-6+c*42,146+s*42-2.5,31,{rz:a,r:1});b.box(58,20,2.4,i%2?0xfff3da:0xf0b04a,-6+c*54-s*12,146+s*54+c*12-10,31,{rz:a,r:1,v:0});for(let k=0;k<4;k++)b.box(2,21,3.4,0x8a5a34,-6+c*(30+k*16)-s*12,146+s*(30+k*16)+c*12-10.5,31.6,{rz:a,r:0})}b.kugel(9,F.gold,-6,146,33,{n:10})},
  b=>{b.zyl(24,24,58,0xc9603f,72,9,-28,{n:16});for(const y of[22,42])b.zyl(25,25,4,0x8f3f2a,72,y,-28,{n:16});kegel(b,31,30,0xe9a03c,72,67,-28);b.box(16,20,5,0x7f5030,72,9,-3,{r:2})},
  b=>{b.box(40,5,54,0x4fb8dc,-78,5,14,{r:2,v:0});b.add(new T.TorusGeometry(26,4,8,24),0x8a5a34,-66,36,14,{ry:Math.PI/2});b.add(new T.TorusGeometry(26,4,8,24),0x8a5a34,-80,36,14,{ry:Math.PI/2});for(let i=0;i<10;i++){const a=i/10*6.283;b.box(18,4,13,0xb87a45,-73,34+Math.sin(a)*25,14+Math.cos(a)*25,{rx:-a,r:1})}b.add(new T.CylinderGeometry(5,5,30,10),0x7f5030,-70,36,14,{rz:Math.PI/2})},
  b=>{for(const[x,z,r]of[[-32,72,12],[-10,82,9],[34,70,13],[56,56,9],[78,30,11]]){for(const q of[-.6,0,.6])b.kugel(r,q?0xf08a24:0xffa53a,x+q*r,6+r*.75,z,{sx:.75,sy:.8,n:10,v:.25});b.zyl(2,1.6,7,0x5f8a3a,x,6+r*1.45,z,{n:6})}},
  b=>{for(const[x,z,c]of[[-88,-46,[0xe0572a,0xf08a2c,0xf6bb3a]],[20,-86,[0xf08a2c,0xf6bb3a,0xe0572a]],[-34,-84,[0xc9482e,0xe0572a,0xf08a2c]],[92,16,[0xf6bb3a,0xf08a2c,0xffd25a]]]){b.zyl(5.5,3.8,34,0x7a4a34,x,5,z,{n:8});for(const[i,p,q,r]of[[0,0,50,23],[1,-14,41,16],[1,14,43,17],[2,3,62,15]])b.kugel(r,c[i],x+p,q,z+4,{n:10,v:.25})}},
  b=>{b.zyl(2.2,2.2,30,F.gold,-6,184,-14,{n:7});b.box(34,3,3,F.gold,-6,196,-14,{r:1});b.kugel(9,F.gold,-6,218,-14,{sx:1.5,n:10});b.kugel(5.5,F.gold,6,227,-14,{n:9});for(let i=0;i<3;i++)b.kugel(5,0xffdf7a,-20-i*2,220+i*6,-14,{sx:1.5,n:7});b.kugel(2.6,0xe0402e,8,234,-14,{n:7});kegel(b,2.4,7,0xf08a24,14,223,-14,{rz:-1.57,n:6})}],
 winter:[
  b=>{platz(b,104,0xd6f0ff,0x9ccbe8)},
  b=>{b.box(96,54,54,0xc6e8fb,0,9,-18,{r:5,v:.16});b.box(104,8,62,0xf4fbff,0,60,-18,{r:3.5});for(const x of[-36,-20,20,36])fenst(b,x,34,10,{c:0xf4fbff});bogentor(b,0,9,11,22,22,0x4f8fc4,0xf4fbff)},
  b=>turm(b,-62,-8,20,88,0xb4def8,0x5a9fd6,56),b=>turm(b,62,-8,20,88,0xb4def8,0x5a9fd6,56),
  b=>{for(let i=0;i<4;i++)b.box(58-i*8,5,12,i%2?0xe6f6ff:0xcdeaff,0,5+i*5-4,50-i*11,{r:1.5});for(const x of[-34,34]){b.zyl(6,5,22,0xe6f6ff,x,6,42,{n:10});b.kugel(8,0xaadcff,x,34,42,{n:10})}},
  b=>{b.zyl(27,23,64,0xd2edfd,0,66,-22,{n:8,v:.16});b.zyl(30,30,8,0xf4fbff,0,126,-22,{n:8});kegel(b,33,76,0x6cb2e4,0,133,-22,{n:8});fenst(b,0,94,3,{c:0xf4fbff});for(const[x,z]of[[-24,-2],[24,-2]]){b.zyl(6,5,26,0xe6f6ff,x,118,z,{n:8});kegel(b,9,24,0x6cb2e4,x,143,z,{n:8})}},
  b=>{for(const[x,z,h]of[[-82,42,38],[-70,56,26],[-94,54,22],[82,42,38],[70,56,26],[94,54,22]]){b.add(new T.CylinderGeometry(5,9,h,6),0x8fd4fb,x,5+h/2,z,{rz:x*.002,v:.3});kegel(b,5,14,0xd8f3ff,x,5+h,z,{n:6})}},
  b=>{for(const[x,z,s]of[[-92,-40,1],[92,-40,1],[-42,-84,1.15],[42,-84,1.15]]){b.zyl(5,4,14,0x7a5238,x,5,z,{n:7});for(let i=0;i<3;i++){kegel(b,(25-i*6)*s,26*s,0x3a8f6c,x,14+i*16*s,z,{n:9});kegel(b,(16-i*4)*s,14*s,0xf6fbff,x,27+i*16*s,z,{n:9})}}},
  b=>{for(const[x,z]of[[-50,68],[50,68],[-100,8],[100,8],[-20,84],[20,84]])M.laterne(b,x,z,30)},
  b=>{stern(b,26,F.gold,0,224,-22,8);b.kugel(7,0xfff3b0,0,224,-14,{n:9})}],
 mond:[
  b=>{platz(b,106,0x9fb8c9,0x6f86a0);b.zyl(90,72,16,0x7fae7a,0,8,-8,{n:30})},
  b=>{b.zyl(54,52,46,0xefe6d6,0,22,-14,{n:24,v:.12});b.zyl(58,58,7,0xb9a8d8,0,66,-14,{n:24});kranz(9,53,(x,z,i,a)=>{if(z>-20)b.box(6,44,6,0xfffaf0,x,22,z-14,{r:1.5})});for(const x of[-32,32])fenst(b,x,40,28)},
  b=>{for(let i=0;i<5;i++)b.box(40-i*2,5,10,i%2?0xe4ddf2:0xcfc4e6,0,4+i*4.5,78-i*8.5,{r:1.2});bogentor(b,0,22,39,20,18,0x5b4a9a,0xfffaf0)},
  b=>{b.zyl(38,35,54,0xf6eee0,0,72,-14,{n:22,v:.1});b.zyl(43,43,8,0xb9a8d8,0,124,-14,{n:22});for(const x of[-14,14])fenst(b,x,92,22)},
  b=>{kuppel(b,40,0x5f6fc4,0,131,-14);b.zyl(41,41,5,F.gold,0,129,-14,{n:24});b.add(new T.TorusGeometry(40.5,2,6,20,Math.PI),0x8d9be6,0,131,-14,{ry:0})},
  b=>{b.box(15,44,12,0x2f3a7a,0,136,18,{r:2,rx:-.5});b.add(new T.CylinderGeometry(10,8,56,14),0xe8c25a,0,172,30,{rx:.85});b.add(new T.CylinderGeometry(12.5,12.5,10,14),0xb87a45,0,190,51,{rx:.85});b.add(new T.CylinderGeometry(9.5,9.5,3,14),0xbfe9ff,0,194,55.5,{rx:.85,v:0,glut:1})},
  b=>{for(const[x,z]of[[-66,48],[-46,66],[46,66],[66,48],[-86,22],[86,22]])beet(b,x,z,[0xb9c6ff,0xfff3c0,0xd9a8ff])},
  b=>{for(const[x,z]of[[-28,86],[28,86],[-88,46],[88,46]])M.laterne(b,x,z,36)},
  b=>{for(const x of[-74,74]){b.zyl(20,19,34,0xefe6d6,x,20,-24,{n:16});b.zyl(22,22,5,F.gold,x,52,-24,{n:16});kuppel(b,20.5,0x7a86d8,x,56,-24);b.kugel(3.4,F.gold,x,79,-24,{n:8});fenst(b,x,34,-5,{k:.9})}},
  b=>{b.zyl(2.6,2.6,22,F.gold,0,168,-20,{n:7});const f=new T.Shape();f.absarc(0,0,23,.7,5.58,false);f.absarc(11,0,17.5,5.0,1.28,true);b.add(new T.ExtrudeGeometry(f,{depth:8,bevelEnabled:true,bevelSize:1.6,bevelThickness:1.6,bevelSegments:2,curveSegments:16}),F.gold,0,210,-24,{v:.1})}],
 abend:[
  b=>platz(b,106,0xf3d9a8,0xcf9f6c),
  b=>{b.zyl(26,20,92,0xfff0d8,-58,9,-24,{n:16,v:.1});for(const y of[30,62])b.zyl(26-(y)*.06,25.6-y*.06,8,0xe0603f,-58,y,-24,{n:16});b.zyl(29,29,6,0xb87a45,-58,100,-24,{n:16});b.zyl(17,17,18,F.glas,-58,106,-24,{n:14,glut:1});kegel(b,26,28,0xe0603f,-58,123,-24);fenst(b,-58,44,1);b.box(15,22,5,0x7f5030,-58,9,1.5,{r:2})},
  b=>{b.box(92,6,34,0xd9a263,8,58,-24,{r:1.5});for(const x of[-16,16,48])for(const z of[-38,-10]){b.zyl(3.4,3.4,52,0x8a5a34,x,8,z,{n:7})}for(let i=0;i<5;i++)b.zyl(1.8,1.8,14,0xf0d6a0,-28+i*20,63,-9,{n:5});b.box(86,3,3,0xf0d6a0,10,76,-9,{r:.5})},
  b=>{b.box(34,24,28,0xb87a45,38,66,24,{r:3});b.box(38,5,32,0xe9c07a,38,87,24,{r:2});for(const x of[24,52])for(const z of[13,35])b.zyl(1.4,1.4,34,0x6b4a3a,x,90,z,{n:5})},
  b=>{for(let i=0;i<12;i++)b.add(new T.SphereGeometry(47,4,14,i*Math.PI/6,Math.PI/6,0,Math.PI),[0xf2703f,0xffc93c,0xfff3da][i%3],38,168,24,{sy:1.12,v:.2});b.zyl(16,25,16,0xc9482e,38,112,24,{n:16})},
  b=>{for(const[x,z,c]of[[-64,52,0xe0603f],[-26,72,0x4f9fd0]]){b.box(36,24,26,0xfff3da,x,6,z,{r:2});for(let i=0;i<6;i++)b.box(6.6,4,34,i%2?0xfffaf0:c,x-17+i*6.8,31,z+1,{r:1,rx:.16,v:0});b.box(26,10,4,0xd9a263,x,8,z+14,{r:1});for(let i=0;i<4;i++)b.kugel(3.4,[0xf08a24,0xe0402e,0xffd23a,0x7fb84a][i],x-9+i*6,20,z+14,{n:7})}},
  b=>{for(const[a,c,h0,h1]of[[[-58,-24],[-96,44],128,40],[[-58,-24],[20,86],128,40]]){for(let i=1;i<9;i++){const u=i/9,x=a[0]+(c[0]-a[0])*u,z=a[1]+(c[1]-a[1])*u,y=h0+(h1-h0)*u-Math.sin(u*Math.PI)*16;b.add(new T.ConeGeometry(5,11,3),KON[i%5],x,y,z,{rx:Math.PI,v:0});b.box(12,1.6,1.6,0x6b4a3a,x,y+5,z,{r:0})}b.zyl(2.4,2,40,0x8a5a34,c[0],5,c[1],{n:6})}},
  b=>{b.box(20,14,17,0xb87a45,-92,150,-46,{r:2.5});for(const x of[-100,-84])b.zyl(1.2,1.2,22,0x6b4a3a,x,162,-46,{n:5});for(let i=0;i<10;i++)b.add(new T.SphereGeometry(27,4,12,i*Math.PI/5,Math.PI/5,0,Math.PI),[0x6a5cc4,0xff9db0][i%2],-92,204,-46,{sy:1.12,v:.2})},
  b=>{for(const[x,z]of[[62,70],[88,40],[92,-4]]){b.zyl(4,6,16,0x8a7a86,x,5,z,{n:10});b.zyl(6,12,8,0x6b5a6a,x,20,z,{n:12});kegel(b,8,18,0xff8a2a,x,27,z,{n:8,glut:1});kegel(b,4.6,12,0xffe07a,x,28,z+4,{n:8,glut:1})}},
  b=>{b.zyl(2.4,2.4,18,F.gold,-58,148,-24,{n:7});stern(b,24,F.gold,-58,182,-24,12);b.kugel(13,0xffdf7a,-58,182,-20,{n:12})}],
 sommer:[
  b=>platz(b,104,0xf3e3bd,0xd0b27e),
  b=>{b.zyl(72,74,18,0xe6dcc8,0,9,-4,{n:30});b.zyl(64,64,3,0xf6a821,0,25,-4,{n:30,v:0})},
  b=>{b.zyl(15,11,62,0xfffaf0,0,24,-4,{n:14});for(const y of[30,78])b.zyl(17,17,6,F.gold,0,y,-4,{n:14})},
  b=>{b.zyl(16,42,16,0xe6dcc8,0,84,-4,{n:24});b.zyl(38,38,3,0xffb92e,0,98,-4,{n:24,v:0});kranz(8,41,(x,z,i)=>{b.zyl(3.4,2.6,66,0xffb01f,x*1.06,28,z*1.06-4,{n:7,v:.1})})},
  b=>{for(let i=0;i<5;i++)b.add(new T.TorusGeometry([15,19,18,14,8][i],7,8,18),i%2?0xe2951c:0xf6b63a,0,108+i*11,-4,{rx:Math.PI/2});b.kugel(8,F.honig,0,160,-4,{n:10})},
  b=>{for(const[x,z]of[[-88,20],[88,20],[-34,84],[34,84]])M.laterne(b,x,z,34)},
  b=>{for(const[x,z]of[[-66,60],[66,60],[-94,-14],[94,-14],[0,92],[-60,-72],[60,-72]])beet(b,x,z,[0xffa9cb,0xffdc2e,0xa66be6])},
  b=>{for(const[x,a]of[[-48,.5],[48,-.5]]){b.box(34,5,13,F.holz,x,15,76,{r:1.5,ry:a});for(const q of[-12,12])b.box(4,10,11,F.holzd,x+q*Math.cos(a),6,76-q*Math.sin(a),{r:1,ry:a})}},
  b=>{for(const[x,s]of[[-78,1],[78,-1]]){b.zyl(12,10,20,0xe6dcc8,x,6,44,{n:12});b.kugel(12,0xffc62e,x,36,44,{sx:1.35,n:12});b.zyl(12.4,12.4,5,0x5a3a26,x,33.5,44,{rz:Math.PI/2,n:12});for(const q of[-1,1])b.kugel(9,0xeaf5fb,x,49,44+q*8,{sy:1.1,sx:.55,sz:.4,rx:q*.5,n:9})}},
  b=>{b.kugel(17,F.gold,0,192,-4,{sx:1.35,n:14});for(const x of[-9,4])b.zyl(17.4,17.4,4.5,0x8a5a1c,x,190,-4,{rz:Math.PI/2,n:14});b.kugel(10,0xffe07a,23,196,-4,{n:10});for(const q of[-1,1])b.kugel(14,0xfff3c4,-2,213,-4+q*12,{sy:1.1,sx:.6,sz:.35,rx:q*.5,n:10});b.zyl(2.6,2.6,16,F.gold,0,164,-4,{n:7})}]};
const KON=[0xdd5140,0xffc93c,0x3d86b8,0x67b84a,0xff9db0];
window.Wunder={bau(id,n){const b=new M.Bau();L[id].slice(0,Math.max(0,n)).forEach(f=>f(b));return b.fertig()},L};
})();
