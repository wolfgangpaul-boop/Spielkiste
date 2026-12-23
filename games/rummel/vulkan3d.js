// Vulkan in 3D: Der kleine Drache liegt auf dem Krater, unter ihm steigt die Lava, der Lavastrom fließt hinter dem Berg quer über den Tisch
(()=>{
const RP=globalThis.RP,B=RP.b3;if(!B)return;
const{T,std,col,farbe,index,zug,rohr,dreh,at,mix,cl,sst,rein,netz,licht,M,scene,teile:K}=B,S=RP.S,TB=RP.T,PI=Math.PI,TAU=PI*2,hyp=Math.hypot,rnd=K.rnd;
B.NASEN=[[55,357],[104,353],[196,353],[246,353],[309,359]];
B.LICHTM=[[55,382,84],[104,376,74],[196,376,74],[246,374,74],[309,382,90],[126,346,56],[174,346,56],[22,455,80],[354,455,80],[28,330,60],[221,330,50]];
B.LICHTO=[[104,-33,90],[272,-33,96],[188,-89,90],[238,150,110],[296,190,90],[210,205,80],[350,320,76],[290,236,70]];
B.PFEILE=[['zelt',44,398,-.2,'#ffc02e'],['A',82,390,-.12,'#ff6a1f'],['bank',150,384,-.04,'#ff3f3f'],['wheel',221,388,.06,'#ffe07a'],['B',271,390,.1,'#a98bff'],['orbR',332,398,.2,'#ff9ad0']];
B.PERLEN=[[128,470],[161,492],[215,492],[248,470]];B.XZ=566;B.lit=K.lit;
const boden=new Image();boden.onload=()=>B.neuDruck&&B.neuDruck();boden.src='../assets/flipper/vulkan-boden.webp';
let sr=5;const R=()=>(sr=sr*16807%2147483647)/2147483647;
const riss=(g,x,y,a,l,w,n=0)=>{const P=[[x,y]];for(let i=0;i<7;i++){a+=(R()-.5)*1.1;x+=Math.cos(a)*l/7;y+=Math.sin(a)*l/7;P.push([x,y]);if(n<2&&R()<.28)riss(g,x,y,a+(R()<.5?-1:1)*.9,l*.45,w*.65,n+1)}g.lineCap=g.lineJoin='round';for(const[k,c]of[[5,'rgba(255,70,10,.16)'],[2.2,'rgba(255,110,20,.5)'],[.8,'#ffd27a']]){g.strokeStyle=c;g.lineWidth=w*k;g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()}};
B.platte=k=>{const W=RP.W,HT=RP.HT,Y0=TB.y0||0,c=document.createElement('canvas');c.width=W*k;c.height=(HT-Y0)*k;const g=c.getContext('2d');g.scale(k,k);g.translate(0,-Y0);sr=5;
 g.fillStyle='#3a2f45';g.fillRect(0,Y0,W,HT-Y0);if(boden.naturalWidth){g.drawImage(boden,0,0,800,1200,0,Y0,W,HT-Y0);g.globalCompositeOperation='screen';g.fillStyle='#120a24';g.fillRect(0,Y0,W,HT-Y0);g.globalCompositeOperation='source-over'}
 // Glut am Rand, die Mitte bleibt dunkel und ruhig
 for(const[x,y,r,c1]of[[0,560,150,'255,80,14'],[376,560,150,'255,80,14'],[188,790,190,'255,96,18'],[262,170,150,'255,110,40'],[60,250,110,'150,60,220']]){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${c1},.34)`);q.addColorStop(1,`rgba(${c1},0)`);g.fillStyle=q;g.fillRect(0,Y0,W,HT-Y0)}
 for(const q of[[12,520,1,90],[364,540,2.2,90],[14,640,.6,60],[362,650,2.6,60],[60,730,-.4,70],[316,730,3.5,70],[300,215,2.4,60],[205,110,1.2,46]])riss(g,q[0],q[1],q[2],q[3],1.3);
 // Lavasee unter den Flippern
 g.save();g.beginPath();g.moveTo(104,706);g.bezierCurveTo(130,684,160,702,188,690);g.bezierCurveTo(216,702,250,684,272,706);g.lineTo(300,HT);g.lineTo(76,HT);g.closePath();g.shadowColor='rgba(255,90,20,.8)';g.shadowBlur=16*k;let v=g.createLinearGradient(0,690,0,HT);v.addColorStop(0,'#ff8a24');v.addColorStop(.4,'#d23a0c');v.addColorStop(1,'#7a1606');g.fillStyle=v;g.fill();g.shadowBlur=0;g.clip();for(let i=0;i<16;i++){const x=80+R()*216,y=704+R()*80,r=8+R()*13;g.fillStyle='rgba(40,14,20,.82)';g.beginPath();for(let j=0;j<7;j++){const a=j/7*TAU,d=r*(.75+R()*.4);g.lineTo(x+d*1.3*Math.cos(a),y+d*.7*Math.sin(a))}g.closePath();g.fill()}g.restore();
 // Zeichen: Flamme in einem Ring aus Steinen
 g.save();g.translate(188,452);g.fillStyle='rgba(16,8,18,.86)';g.beginPath();g.arc(0,0,28,0,TAU);g.fill();for(let i=0;i<14;i++){const a=i/14*TAU;g.save();g.rotate(a);g.translate(29,0);g.rotate(R());g.fillStyle=i%2?'#6b5d80':'#51456a';g.beginPath();for(let j=0;j<6;j++){const b=j/6*TAU,d=5.6+R()*1.8;g.lineTo(d*Math.cos(b),d*Math.sin(b))}g.closePath();g.fill();g.restore()}
 const fl=(s,f)=>{g.fillStyle=f;g.beginPath();g.moveTo(0,17*s);g.bezierCurveTo(-17*s,17*s,-15*s,-2*s,-6*s,-8*s);g.bezierCurveTo(-6*s,-2*s,-2*s,-2*s,-1*s,-6*s);g.bezierCurveTo(0,-14*s,-3*s,-17*s,4*s,-22*s);g.bezierCurveTo(4*s,-12*s,16*s,-6*s,14*s,6*s);g.bezierCurveTo(13*s,14*s,7*s,17*s,0,17*s);g.fill()};fl(1,'#ff4a14');g.translate(0,3);fl(.68,'#ffa01f');g.translate(0,3);fl(.38,'#ffe68a');g.restore();
 K.druck(g,{rand:'rgba(20,6,14,.95)',gasse:'#1c1424',namen:[['HÖHLE',60,425,7],['KESSEL',92,414,7],['FELSEN',150,412,8.5],['GASSE',216,416,7.5],['ROHR',268,418,7.5],['ASCHE',322,424,7.5]]});return c};

// ---------- Lava: ein Werkstoff, dessen Glut fließt ----------
const lavaU={uZ:{value:0},uF:{value:1}};
const lava=(o={})=>{const m=std({color:0x2a0a06,roughness:.55,emissive:0xffffff,emissiveIntensity:o.hell||1});m.onBeforeCompile=s=>{Object.assign(s.uniforms,lavaU,{uL:o.pegel||{value:2}});
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vLw;varying vec2 vLu;').replace('#include <project_vertex>','#include <project_vertex>\nvLw=(modelMatrix*vec4(transformed,1.)).xyz;vLu=uv;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vLw;varying vec2 vLu;uniform float uZ,uF,uL;
float lh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float ln2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(lh(i),lh(i+vec2(1,0)),f.x),mix(lh(i+vec2(0,1)),lh(i+vec2(1,1)),f.x),f.y);}`)
 .replace('#include <emissivemap_fragment>',`{vec2 q=${o.strom?'vec2(vLu.x*2.2-uZ*'+o.strom+',vLu.y*3.)':'vLw.xz*.09+vec2(uZ*.12,uZ*.2)'};float a=ln2(q)+.5*ln2(q*2.3+uZ*.2);float h=smoothstep(.35,1.25,a);vec3 l=mix(vec3(.62,.05,.01),vec3(1.,.33,.03),smoothstep(.0,.55,h));l=mix(l,vec3(1.,.86,.36),smoothstep(.6,1.,h));float an=${o.pegel?'smoothstep(uL+.02,uL-.06,vLu.x)':'1.'};totalEmissiveRadiance*=l*mix(.05,1.,an)*uF;}`)};m.customProgramCacheKey=()=>'lava'+JSON.stringify([!!o.pegel,o.strom||0]);return m};
const pegel={value:0},seeM=lava({hell:1.25}),stromM=lava({hell:1.35,strom:1.4,pegel}),rinneM=lava({hell:.95,strom:-.9});
const steinT=(()=>{const s=B.schild(128,64,()=>{},4),g=s.g;g.fillStyle='#000';g.fillRect(0,0,128,64);sr=17;for(let i=0;i<9;i++)riss(g,R()*128,8+R()*48,R()*TAU,46,1);s.t.needsUpdate=true;return s.t})();
const glutstein=(h=.8)=>{const m=std({color:0x4a3a52,roughness:.6,emissive:0xffffff,emissiveMap:steinT,emissiveIntensity:h,envMapIntensity:.6});B.belicht(m,.6);return m};
const brocken=(r,flach=1,sd=1)=>{const g=new T.SphereGeometry(r,26,18),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/r,y=p.getY(i)/r,z=p.getZ(i)/r,k=1+.09*Math.sin(x*4.1+sd)+.08*Math.sin(z*4.7+sd*2)+.07*Math.sin(y*5.3+x*2+sd)+.03*Math.sin(x*11+z*9);p.setXYZ(i,x*r*k,y*r*k*flach,z*r*k)}g.computeVertexNormals();return g};

// ---------- Lavabrocken als Schlagpilze ----------
const br=[];function brockenBau(){S.bumpers.forEach((b,i)=>{const g=new T.Group();K.pilzfuss(g,b.r);const m=glutstein(1),k=netz(brocken(b.r*1.02,.82,i*3+1),m,{in:g});k.position.y=15;const ri=netz(new T.TorusGeometry(b.r+1.2,2.3,10,30),std({color:0xffb52e,emissive:0xff6a14,emissiveIntensity:.5,roughness:.3}),{in:g,wirf:false});ri.rotation.x=PI/2;ri.position.y=6;scene.add(g);br.push({b,g,k,m,ri})})}

// ---------- Vulkan ----------
const VX=143,VZ=222,VH=74;let see;
const hang=(a,u)=>{const k=1+.07*Math.sin(a*5+1)+.05*Math.sin(a*9+u*4),r=mix(23,1,0)+(1-Math.pow(1-u,1.55)*1)*36;return[VX+Math.cos(a)*r*k*.98,VH*(1-u)*(1-.1*Math.sin(a*3)*u),VZ+Math.sin(a)*r*k*1.12]};
function vulkan(){const N=72,L=14,P=[],I=[];for(let j=0;j<=L;j++)for(let i=0;i<=N;i++){const a=i/N*TAU,q=hang(a,j/L),e=1.6*Math.sin(a*23+j*1.7)*(j/L);P.push(q[0]+Math.cos(a)*e,q[1],q[2]+Math.sin(a)*e)}for(let j=0;j<L;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;I.push(a,b,c,b,d,c)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();rein(M.matt,g,(c,x,y,z)=>{const a=Math.atan2(z-VZ,x-VX);c.set('#4b3c5e').lerp(col('#8d76a0'),.35+.35*Math.sin(a*11+y*.12)).lerp(col('#e0641e'),.75*sst(VH-16,VH,y))});
 rein(M.matt,at(new T.TorusGeometry(23.5,4.4,10,40),VX,VH,VZ,PI/2),(c,x,y,z)=>c.set('#7a4a52').lerp(col('#ffa050'),.4+.3*Math.sin(x*.7+z)));
 see=netz(new T.CylinderGeometry(22,22,1,36),seeM,{wirf:false});see.position.set(VX,VH-14,VZ);
 // drei Ströme, die mit jedem Treffer weiter hinunterlaufen
 for(const[a,w]of[[1.95,5.6],[.62,5],[2.75,4.6]]){const n=22,Q=[];for(let i=0;i<=n;i++){const u=i/n*.97,q=hang(a+.13*Math.sin(u*6),u);Q.push([q[0],q[1]+1.4,q[2]])}const s=zug(Q,[[w,-1.5],[w*.7,1],[0,1.9],[-w*.7,1],[-w,-1.5]],{scale:u=>.75+.5*u}),uv=s.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,Math.floor(i/5)/n);netz(s,stromM,{wirf:false})}
 // Glut im Lavastrom: fließt in der Rinne der linken Rampe
 {const r=TB.ramps.A,n=46,Q=[];for(let i=0;i<=n;i++){const l=i/n*(r.crest+28),q=RP.at(r.path,l);Q.push([q[0],B.hoehe.A(l)+2.2,q[1]])}const s=zug(Q,[[10.5,3],[7,.6],[0,0],[-7,.6],[-10.5,3]]),uv=s.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,1-Math.floor(i/5)/n*1.6);netz(s,rinneM,{wirf:false})}
 // Kraterloch vorn am Fuß
 rein(M.dunkel,at(new T.CylinderGeometry(17,17,.6,30),150,.5,284));for(let i=0;i<11;i++){const a=i/11*TAU;if(Math.sin(a)>.82)continue;K.stein(150+Math.cos(a)*20,284+Math.sin(a)*17,6+2*Math.abs(Math.sin(i*3)),'#6a587c')}}

// ---------- Felsen vor dem Krater ----------
let fels;function felsBau(){const g=new T.Group(),m=glutstein(.3),k=(m.color.set(0x7d6690),netz)(brocken(24,.86,4),m,{in:g});scene.add(g);fels={g,k,m,h:1,dr:0}}

// ---------- Drache ----------
let dr;function drache(){const g=new T.Group(),k=new T.Group();g.add(k);scene.add(g);
 const gr=std({color:0x43b04c,roughness:.38,envMapIntensity:.7}),dk=std({color:0x2a7f3e,roughness:.45}),ba=std({color:0xffe0a0,roughness:.5}),li=std({color:0x8a3fd0,roughness:.35,side:T.DoubleSide,envMapIntensity:.7}),ho=std({color:0xfff0d0,roughness:.3}),sw=std({color:0x1a0c18,roughness:.3});for(const m of[gr,dk,ba,li,ho])B.belicht(m,.6,160);
 const ku=(m,r,x,y,z,s,inn=k,o)=>{const q=netz(new T.SphereGeometry(r,24,18),m,Object.assign({in:inn},o));q.position.set(x,y,z);if(s)q.scale.set(...s);return q};
 // Schweif rund um den Krater mit Zacken
 const sch=new T.Group();g.add(sch);const SP=[];for(let i=0;i<=40;i++){const u=i/40,a=-.35-u*4.35;SP.push([Math.cos(a)*(26+2*u),4+2*Math.sin(u*9),Math.sin(a)*(25+2*u)])}netz(rohr(SP,u=>mix(10.5,2,Math.pow(u,1.25)),14),gr,{in:sch});for(let i=3;i<38;i+=3){const q=SP[i],u=i/40,z=netz(new T.ConeGeometry(3.6*(1-u*.6),9*(1-u*.55),4),li,{in:sch,wirf:false});z.position.set(q[0],q[1]+mix(10.5,2,Math.pow(u,1.25))+2,q[2])}const sp=netz(new T.ConeGeometry(5.5,11,4),li,{in:sch});{const q=SP[40],p=SP[38];sp.position.set(q[0],q[1],q[2]);sp.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize())}
 // Kopf
 const kopf=new T.Group();k.add(kopf);ku(gr,17,0,0,0,[1.1,.98,1],kopf);ku(gr,11.5,0,-5.5,13.5,[1.18,.74,1],kopf);ku(ba,10.6,0,-9.6,12.4,[1.12,.52,1],kopf);ku(gr,3.6,-6,.6,22,[1,.8,.9],kopf);ku(gr,3.6,6,.6,22,[1,.8,.9],kopf);for(const s of[-1,1])ku(sw,1.5,s*6,1.6,25,[1,.8,.5],kopf,{wirf:false});
 for(const s of[-1,1]){ku(std({color:0xff9a7a,roughness:.6}),3.8,s*14,-5.4,9,[.6,.8,.9],kopf,{wirf:false});
  netz(rohr([[s*8,13,-3],[s*11.5,21,-7],[s*11,29,-13],[s*8,34,-17]],u=>mix(3.7,.6,u),10),ho,{in:kopf});
  // Ohrflossen
  const f=new T.Shape();f.moveTo(0,-4);f.quadraticCurveTo(10,-7,21,-1);f.quadraticCurveTo(14,0,17,7);f.quadraticCurveTo(10,5,9,12);f.quadraticCurveTo(4,8,0,5);const fg=new T.ExtrudeGeometry(f,{depth:1.6,bevelEnabled:true,bevelSize:.8,bevelThickness:.8,bevelSegments:2}),fl=netz(fg,li,{in:kopf});fl.position.set(s*15,1,-3);fl.rotation.set(-.2,s<0?PI:0,.25);if(s<0)fl.rotation.set(.2,PI,.25);kopf.userData['o'+s]=fl;
  const za=netz(new T.ConeGeometry(1.7,4.6,8),ho,{in:kopf,wirf:false});za.position.set(s*8.4,-10.4,19.6);za.rotation.x=PI}
 for(let i=0;i<4;i++){const q=netz(new T.ConeGeometry(3.8-i*.4,10-i,4),li,{in:kopf});q.position.set(0,16.5-i*2.6,2-i*6.4);q.rotation.x=-.25-i*.42}
 const aug=[-1,1].map(s=>{const a=K.auge(6.4,'#8a3fd0',gr,kopf);a.position.set(s*7.8,7,12.6);a.rotation.y=s*.2;return a}),brau=[-1,1].map(s=>{const q=netz(rohr([[-5,0,0],[0,1.6,.6],[5,0,0]],1.5,7),dk,{in:kopf,wirf:false});q.position.set(s*8,14.6,14.2);return q});
 const m0=netz(rohr(Array.from({length:15},(_,i)=>{const t=i/7-1;return[t*9.6,-8.4-2.2*(1-t*t),24.4-Math.abs(t*t)*7]}),.85,6),sw,{in:kopf,wirf:false}),m1=new T.Group();kopf.add(m1);ku(std({color:0x8a1424,roughness:.4}),7,0,0,0,[1.15,.72,.5],m1,{wirf:false});ku(std({color:0xff7f7a,roughness:.35}),4.4,0,-1.8,2,[1.2,.55,.5],m1,{wirf:false});m1.position.set(0,-10.6,21.6);
 // Pfoten auf dem Kraterrand
 for(const s of[-1,1]){ku(gr,7,s*19,-14,9,[1,.8,1.15],k);for(let i=-1;i<2;i++){const c=netz(new T.ConeGeometry(1.8,6,8),ho,{in:k});c.position.set(s*19+i*4,-15.4,17);c.rotation.x=PI/2}}
 // Flügel
 const fluegel=[-1,1].map(s=>{const w=new T.Group(),f=new T.Shape();f.moveTo(0,0);f.quadraticCurveTo(16,20,40,24);f.quadraticCurveTo(38,12,42,2);f.quadraticCurveTo(32,4,28,-8);f.quadraticCurveTo(20,-3,14,-13);f.quadraticCurveTo(8,-6,0,-7);const q=netz(new T.ExtrudeGeometry(f,{depth:1.2,bevelEnabled:true,bevelSize:.6,bevelThickness:.6,bevelSegments:2}),li,{in:w});q.position.z=-.6;netz(rohr([[0,0,0],[16,14,.6],[40,24,.6]],u=>mix(3,1.3,u),8),gr,{in:w});netz(rohr([[17,15,.8],[24,4,1],[28,-8,.8]],u=>mix(1.7,.6,u),6),gr,{in:w,wirf:false});const h=new T.Group();h.add(w);h.position.set(s*13,-4,-9);h.scale.x=s;k.add(h);return{h,w}});
 g.position.set(VX,VH+2,VZ);k.position.set(0,16,16);k.rotation.x=-.62;dr={g,k,kopf,aug,brau,m0,m1,fluegel,sch,bl:2,wachS:0,lx:0,ly:0}}

// ---------- Höhle, Kessel, Rand ----------
let glut=[],ei,kessel,zeiger;function bauten(){const hx=28.5,hz=264;rein(M.dunkel,at(new T.CylinderGeometry(16,16,.6,28),hx,.5,hz));
 for(const[x,z,r,y]of[[13,262,8,0],[45,262,7,0],[13,246,10,2],[45,246,9,2],[17,236,11,10],[40,236,11,10],[28,232,13,16],[28,214,12,6],[16,216,10,4],[41,220,8,5]]){B.hebe=y;K.stein(x,z,r,'#7a6890',.8)}B.hebe=0;
 for(let i=0;i<4;i++){const m=std({color:0xff8a2a,emissive:0xff5a10,emissiveIntensity:.1,roughness:.12,envMapIntensity:1.4}),q=netz(new T.IcosahedronGeometry(5.6,0),m);q.scale.y=1.35;q.position.set(12+i*11,28+(i%3?6:0),226-(i%3?6:0));glut.push({q,m,e:0})}
 ei=new T.Group();const em=std({color:0xfff0cf,roughness:.35});B.belicht(em,.5);const e=netz(new T.SphereGeometry(9,24,18),em,{in:ei}),p=e.geometry.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setXYZ(i,p.getX(i)*(1-y*.022),y*1.22,p.getZ(i)*(1-y*.022))}e.geometry.computeVertexNormals();const fm=std({color:0x9a5ae0,roughness:.4});for(const[a,h,r]of[[.4,3,2.6],[-.5,-1,2],[1.3,-3,2.4],[-1.2,4,1.8],[0,7,1.6],[.1,-5,2]]){const q=netz(new T.SphereGeometry(r,12,10),fm,{in:ei,wirf:false}),c=Math.sqrt(Math.max(.1,1-h*h/121))*8.7;q.position.set(Math.sin(a)*c,h,Math.cos(a)*c);q.scale.z=.4;q.rotation.y=a}ei.position.set(hx,12,hz-10);scene.add(ei);
 // Dampfkessel auf der breiten Insel
 const ku=std({color:0xd9824a,metalness:.85,roughness:.26,envMapIntensity:1.2});B.belicht(ku,.6);kessel=new T.Group();netz(dreh([[0,34],[8,33],[14,28],[16,18],[16,6],[14,0]],30),ku,{in:kessel});for(const y of[7,24])netz(new T.TorusGeometry(y>20?15.2:16.3,1.3,8,30),M.gold,{in:kessel}).rotation.x=PI/2,kessel.children[kessel.children.length-1].position.y=y;netz(dreh([[0,44],[5,44],[6,42],[4,40],[4,32]],18),M.gold,{in:kessel});
 const uhr=B.schild(24,24,(g,w)=>{g.fillStyle='#fff4dc';g.beginPath();g.arc(12,12,12,0,TAU);g.fill();for(let i=0;i<9;i++){const a=PI*.8+i/8*PI*1.4;g.strokeStyle=i>5?'#e03a1c':'#3a2a3a';g.lineWidth=1.6;g.beginPath();g.moveTo(12+7.5*Math.cos(a),12+7.5*Math.sin(a));g.lineTo(12+10.4*Math.cos(a),12+10.4*Math.sin(a));g.stroke()}}),uq=netz(new T.CircleGeometry(8,28),std({map:uhr.t,roughness:.2}),{in:kessel,wirf:false});uq.position.set(0,31,12.5);uq.rotation.x=-.85;const ur=netz(new T.TorusGeometry(8.4,1.2,8,28),M.gold,{in:kessel});ur.position.copy(uq.position);ur.rotation.x=-.85;zeiger=new T.Group();netz(at(new T.BoxGeometry(1,7,.6),0,2.8,.5),M.gummi,{in:zeiger,wirf:false});zeiger.position.copy(uq.position);zeiger.rotation.x=-.85;kessel.add(zeiger);kessel.position.set(309,0,306);scene.add(kessel);
 rein(M.gold,rohr([[309,14,292],[309,18,276],[306,24,262],[300,26,250]],3.2,10));
 // Seitenwangen aus Stein mit Kristallen
 const h=B.H,P=[[1,352],[8,358],[20,386],[31,414],[31,434],[14,472],[8,490],[1,490]];K.wangen(P,h,'#3d3154');for(const s of[0,1]){const m=x=>s?376-x:x;K.auf(h+2,()=>{K.stein(m(8),376,8,'#7a6890');K.stein(m(18),402,6,'#5f5078');K.stein(m(9),462,8,'#7a6890')});for(const[x,z,r,n]of[[8,400,4.4,15],[4,414,3.8,13],[6,428,5,18],[5,446,3.6,12]]){const c=new T.ConeGeometry(r,n,5);rein(kriM,at(c,m(x),h+3+n/2,z,(rnd()-.5)*.4,rnd(),(rnd()-.5)*.5),s?'#ff8a3a':'#b27aff')}}
 // Felsen zwischen Bahn und Berg, oben und unten
 for(const[x,z,r]of[[104,310,5],[196,300,5],[246,296,5],[55,300,6],[55,276,6],[104,284,6],[22,176,11],[36,186,8],[88,150,8],[100,132,7]])K.stein(x,z,r,'#6a587c');for(const[x,z,r]of[[23,704,7],[353,706,7],[31,712,4],[346,716,4]])K.stein(x,z,r,'#7a6890')}
const kriM=std({vertexColors:true,roughness:.14,envMapIntensity:1.3,emissive:0x5a2a80,emissiveIntensity:.35});B.belicht(kriM,.6);
const kristall=g=>{const m=std({color:0xc79bff,roughness:.12,emissive:0xb060ff,emissiveIntensity:.1,envMapIntensity:1.3});for(const[x,y,s,r]of[[0,0,1,0],[-7,-3,.62,.35],[7,-3,.66,-.35]]){const q=netz(new T.ConeGeometry(4.6*s,17*s,6),m,{in:g});q.position.set(x,y+2,0);q.rotation.z=r}return m};
B.TH.schlBild=(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#3a1830');q.addColorStop(1,'#8a1c10');g.fillStyle=q;g.fillRect(0,0,w,h);sr=29;for(let i=0;i<4;i++)riss(g,8+R()*12,20+i*22,.6+R(),40,.9);g.strokeStyle='#ffb52e';g.lineWidth=2;g.beginPath();g.moveTo(5,14);g.lineTo(5,91);g.lineTo(39,105);g.closePath();g.stroke()};
let treib;B.tisch=()=>{brockenBau();vulkan();felsBau();drache();bauten();ebeneBau();quellenBau();K.ziele(kristall,'#d9a8ff');
 K.drehschild(347,300,g=>{netz(farbe(new T.RoundedBoxGeometry(26,18,2.4,3,1),'#6a587c'),M.lack,{in:g});for(const s of[-1,1]){const q=netz(new T.ConeGeometry(3.6,9,4),std({color:0xffa02e,emissive:0xff5a10,emissiveIntensity:.8}),{in:g,wirf:false});q.position.set(s*5,0,1.4);q.scale.z=.4}});
 treib=K.treiben(new T.SphereGeometry(1.1,6,5),new T.MeshBasicMaterial({color:0xff9a3a,toneMapped:false}),30,{vy:20,vx:3,hoch:120});
 };
// ---------- Dampfstöße aus dem Boden ----------
const QU=[];function quellenBau(){RP.CFG.mitte.quellen.forEach(([x,y],i)=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.translate(128,128);g.scale(3.4,3.4);sr=41+i*17;const w0=R()*TAU;
  // Aufgebrochener Boden: dunkles Loch mit gezackter Kante, Glut darin, Risse nach außen
  for(let j=0;j<6;j++)riss(g,0,0,w0+j*TAU/6+R()*.5,24+R()*9,1.15,1);const zack=(r,f)=>{g.fillStyle=f;g.beginPath();for(let j=0;j<13;j++){const a=w0+j/13*TAU,d=r*(.72+.5*((j*7+i*3)%5)/4);g.lineTo(d*Math.cos(a)*1.25,d*Math.sin(a))}g.closePath();g.fill()};zack(13,'#2a1a30');zack(11,'#ff6a14');zack(8,'#ffc04a');zack(4.6,'#fff0c0');
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,opacity:0}),d=new T.Mesh(new T.PlaneGeometry(76,76).rotateX(-PI/2),m);d.position.set(x,1.1,y);d.renderOrder=3;d.visible=false;scene.add(d);QU.push({d,m,x,y,g:0,s:0,h:0})})}
function quellenBild(dt){const m=RP.mitte,t=B.uhr;QU.forEach((q,i)=>{const mein=m.an&&m.w===i;q.g=mix(q.g,mein&&m.ph?1:0,Math.min(1,dt*(mein&&m.ph?5:3)));q.s=mix(q.s,mein&&m.ph==='stoss'?1:0,Math.min(1,dt*(mein&&m.ph==='stoss'?14:5)));q.h=Math.max(0,q.h-dt*2.5);q.d.visible=q.g>.02;
  if(q.d.visible){const beb=(1-q.s)*q.g;q.d.position.x=q.x+Math.sin(t*70)*beb*.7;q.m.opacity=q.g;q.d.scale.setScalar(.6+.4*q.g);licht('#ff6a14',q.x,1.5,q.y,46,q.g*(.3+.15*Math.sin(t*16)),true)}
  // Säule aus Ballen: unten schmal und heiß, oben breit und blass
  if(q.s>.03){for(let k=0;k<18;k++){const u=(t*1.7+k/18)%1,w=k*2.4+t*2;licht(u<.18?'#ffd9b0':'#cfc4e6',q.x+Math.cos(w)*(2+u*20),6+u*100,q.y+Math.sin(w)*(2+u*15),8+u*24,q.s*(.26+.25*q.h)*(1-u)*Math.min(1,u*9))}B.strahl('#e8dcff',q.x,60,q.y,120,q.s*(1.1+1.4*q.h))}})}
let ruck=0,friss=0,spuck=0,feuer=0,stueck=0;
RP.fxHook=(n,a)=>{ebeneFx(n,a);if(n==='dampfHit')QU[a].h=1;if(n==='kitzel'){ruck=1;feuer=Math.max(feuer,.25)}else if(n==='wach'){B.show('hoch',1.8);ruck=1.4;stueck=1;RP.fx('firework',150,300)}else if(n==='friss'){friss=2.4;B.show('blitz',2)}else if(n==='spuck'){spuck=1;feuer=1}else if(n==='brenn')B.show('blitz',.7)};
const flamme=(x,y,z,r,a)=>{licht('#ff5a14',x,y,z,r,a*.7);licht('#ffc24a',x,y+r*.1,z,r*.55,a)};
// ---------- Feuerkessel: Zwischenebene über dem Drachen. Rechts schlägt der obere Flipper, jede getroffene Feuerschale lodert auf ----------
const OB=TB.oben,FK={sch:[],gl:0};K.obenRuhe('#ff9a5a','Jetzt der rechte Flipper','Gleich noch mal rechts');
function ebeneBau(){const h=OB.h,P=OB.rand,LO=OB.loch,um=[...P,[219,158],[262,136]];
 const ku=std({color:0xd9824a,metalness:.9,roughness:.24,envMapIntensity:1.25,emissive:0xff5a1a,emissiveIntensity:.04});B.belicht(ku,.6);FK.ku=ku;const kup=(L,r,s=10)=>netz(rohr(L,r,s),ku);
 // Boden: dunkler Stein mit glühenden Rissen, durch den man die Kugel unten noch sieht
 FK.m=K.deck(um,h,(g,x0,z0,w,d)=>{g.fillStyle='rgba(58,38,62,.66)';g.fillRect(x0,z0,w,d);const q=g.createRadialGradient(LO.x,LO.y,8,LO.x,LO.y,95);q.addColorStop(0,'rgba(255,130,40,.5)');q.addColorStop(.5,'rgba(255,90,20,.14)');q.addColorStop(1,'rgba(255,90,20,0)');g.fillStyle=q;g.fillRect(x0,z0,w,d);let s=5;const R=()=>(s=s*16807%2147483647)/2147483647;g.lineCap='round';for(let i=0;i<9;i++){let a=i/9*TAU+.3,x=LO.x+17*Math.cos(a),y=LO.y+17*Math.sin(a);const Q=[[x,y]];for(let j=0;j<6;j++){a+=(R()-.5)*1.1;x+=16*Math.cos(a);y+=13*Math.sin(a);Q.push([x,y])}for(const[b,c]of[[4,'rgba(255,90,20,.3)'],[1.3,'rgba(255,190,90,.9)']]){g.strokeStyle=c;g.lineWidth=b;g.beginPath();Q.forEach((p,j)=>j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()}}},0xff9a50,.2);
 // Kupferwand mit Nieten
 const W=[];for(let i=0;i<P.length-1;i++)for(let j=0;j<4;j++)W.push([mix(P[i][0],P[i+1][0],j/4),mix(P[i][1],P[i+1][1],j/4)]);W.push(P[P.length-1]);kup(W.map(q=>[q[0],h+3,q[1]]),3.6);kup(W.map(q=>[q[0],h+11,q[1]]),2.2);for(let i=2;i<W.length;i+=4)netz(new T.SphereGeometry(2,10,8),M.gold,{wirf:false}).position.set(W[i][0],h+7,W[i][1]);for(const q of[W[0],W[W.length-1]])netz(new T.SphereGeometry(4,14,10),ku).position.set(q[0],h+11,q[1]);
 // Ketten zu den Tischwänden tragen den Kessel
 for(const[a,b]of[[[105,94],[49,84]],[[275,92],[327,96]],[[128,36],[92,-30]],[[250,37],[290,-22]]]){const n=Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/6);for(let i=0;i<=n;i++){const u=i/n,q=new T.TorusGeometry(2.6,.8,6,12);if(i%2)q.rotateX(PI/2);rein(M.dunkelblech,at(q,mix(a[0],b[0],u),mix(h+4,B.H+4,u)-14*u*(1-u),mix(a[1],b[1],u),0,-Math.atan2(b[1]-a[1],b[0]-a[0])))}}
 // vier Feuerschalen: die Ziele
 OB.kreise.forEach(c=>{const q=netz(dreh([[0,2],[5,3],[8,8],[9.4,8.6],[9.6,7],[8,2],[5,0],[0,0]],26),ku);q.position.set(c.x,h+1,c.y);const k=std({color:0x3a1a14,emissive:0xff6a1c,emissiveIntensity:.1,roughness:.6}),kh=netz(new T.SphereGeometry(7,16,8,0,TAU,0,PI/2),k,{wirf:false});kh.scale.y=.5;kh.position.set(c.x,h+7,c.y);FK.sch.push({x:c.x,y:h+9,z:c.y,k,c,e:0})});
 // Auffahrt aus Lava, danach die Kupferbahn außen um den Kessel, unten die Bahn zum Dampfrohr
 const A=TB.ramps.A.alt,L=[];K.auffahrt({name:'KESSEL',bis:.33,holz:ku,schild:['#3a1426','#ffc24a'],offen:9});for(let i=0;i<=54;i++){const s=(.32+.65*i/54)*A.len,q=RP.at(A,s);L.push([q[0],RP.hoehe(A,s),q[1]])}K.draht(L,8,M.gold);K.wege([213,168],M.gold);
 K.rinne(.13,.9,M.dunkelblech);
 const kl=std({color:0x6a5870,roughness:.5});B.belicht(kl,.6);K.klappe(h,kl)}
function ebeneFx(n,a){if(n==='kirsche'){const q=FK.sch[a];B.blitz('#ff8a2a',q.x,q.z,130,1.7,.4);ruck=Math.max(ruck,.6)}else if(n==='oben')B.show('hoch',1.2)}
function ebeneBild(dt,G){const t=B.uhr,da=K.obenDa(),f=OB.flips[0];K.klappeBild(dt,G,da);K.wegeBild(G,'#ff9a3a','#d9a8ff');FK.gl=mix(FK.gl,da?1:0,Math.min(1,dt*5));FK.m.emissiveIntensity=.2+FK.gl*(.35+.08*Math.sin(t*3));FK.ku.emissiveIntensity=.04+.12*FK.gl;
 FK.sch.forEach((q,i)=>{const an=!q.c.on||G.ob.luk&&da;q.e=mix(q.e,an?1:0,Math.min(1,dt*8));q.k.emissiveIntensity=.7+.5*FK.gl*(1+Math.sin(t*5+i))+q.e*2;if(da&&q.c.on&&!G.ob.luk)licht('#ff9a3a',q.x,OB.h+1.5,q.z+3,27,.45+.2*Math.sin(t*5+i),true);if(q.e>.05)for(let j=0;j<4;j++){const u=(t*1.9+j/4+i*.3)%1;flamme(q.x+Math.sin(j*4+t*8)*2,q.y+u*20,q.z-u*5,15-u*8,q.e*(1-u)*.9)}});
 if(da){B.strahl('#fff0c8',f.px-22,OB.h+45,f.py+12,95,2);B.strahl('#ffb070',185,OB.h+75,70,150,1.2)}}
B.bild=(dt,G)=>{const t=B.uhr;lavaU.uZ.value=t;B.dunkel=mix(B.dunkel,friss>0?.6:K.dunkelOben(),Math.min(1,dt*4));K.zieleBild(dt,G);ebeneBild(dt,G);quellenBild(dt);K.schildBild(G);treib(dt);
 ruck=Math.max(0,ruck-dt*2);friss=Math.max(0,friss-dt);spuck=Math.max(0,spuck-dt*1.4);feuer=Math.max(0,feuer-dt*.8);
 br.forEach((q,i)=>{const b=q.b,f=b.flash;q.g.position.set(b.x,0,b.y);q.k.rotation.y+=dt*(.25+f*6);const s=1+f*.16;q.k.scale.set(s,s*.98,s);q.m.emissiveIntensity=.95+.25*Math.sin(t*2.4+i*2)+f*3;q.ri.material.emissiveIntensity=.4+f*2.5;licht('#ff6a1c',b.x,1.2,b.y,b.r*2.3,.4,true);if(f>.02){licht('#ffb060',b.x,1.4,b.y,110,f*.8,true);B.strahl('#ff8a3a',b.x,32,b.y,150,f*3.2)}});
 // Lava steigt mit jedem Treffer
 const soll=RP.RU.held[0]+RP.RU.held[1]*Math.min(2,G.mbN||0),offen=G.lock||G.sup||G.mb,p=offen?1:Math.min(1,(G.weckN||0)/soll);pegel.value=mix(pegel.value,p*1.08+(p>0?.05:0),Math.min(1,dt*3));see.position.y=VH-14+11*pegel.value+Math.sin(t*2)*.6;lavaU.uF.value=(.75+.35*pegel.value+.12*Math.sin(t*3)+ruck*.3)*(.55+.45*(B.hell??1));
 licht('#ff6a1c',VX,VH+2,VZ,46,.28+.3*pegel.value);B.strahl('#ff6a1c',VX,VH+22,VZ+20,190,.7+1.5*pegel.value);
 // Felsen: bebt, glüht, fliegt weg
 const e=S.extra[0],da=e.on?1:0;fels.h=mix(fels.h,da,Math.min(1,dt*(da?7:5)));fels.dr+=dt*(1-fels.h)*7;fels.g.position.set(150+ruck*1.8*Math.sin(t*61),18+(1-fels.h)*190,312-(1-fels.h)*70);fels.g.scale.setScalar(.2+.8*fels.h);fels.g.visible=fels.h>.04;fels.k.rotation.set(fels.dr,.4,fels.dr*.6);fels.m.emissiveIntensity=.5+1.5*p+ruck*2.4;if(da&&p>0)licht('#ff5a14',150,1,322,44,.25+.4*p,true);
 // Drache: schläft, bis die Lava steigt
 const d=dr,wach=offen||friss>0||spuck>0?1:p>0||ruck>0?.72:.0;d.wachS=mix(d.wachS,wach,Math.min(1,dt*4));const w=d.wachS,at0=Math.sin(t*(1.5+w*1.6)),b=K.ziel(VX,300);d.lx=mix(d.lx,cl((b.x-VX)/150,-1,1),Math.min(1,dt*6));d.ly=mix(d.ly,cl((VZ+40-b.y)/170,-1,1),Math.min(1,dt*6));
 d.k.position.set(0,14+w*5+at0*1.1+Math.sin(cl(spuck,0,1)*PI)*8,17+(friss>0?10:0));d.k.scale.setScalar(1.32+.03*at0*(1-w)+ruck*.05*Math.sin(t*34));d.kopf.rotation.set(.18*(1-w)-(spuck>0?.3:0),d.lx*.34*w,(1-w)*.16+.05*Math.sin(t*.9)*w);
 d.bl-=dt;let zu=d.bl<.16?Math.sin(cl(d.bl/.16,0,1)*PI):0;if(d.bl<=0)d.bl=1.8+Math.random()*3;zu=Math.max(zu,1-sst(.1,.6,w));const auf=feuer>.3||friss>0||!!G.mb&&Math.sin(t*3)>.2;d.aug.forEach(a=>a.userData.blick(d.lx,d.ly,zu,offen?-1.05:-.72));d.brau.forEach((a,i)=>{a.position.y=14.4+w*1.4;a.rotation.z=(i?-1:1)*(.05-.2*w)});d.m0.visible=!auf;d.m1.visible=auf;d.m1.scale.setScalar(auf?1.1+.1*Math.sin(t*15):1);
 const fs=offen?.32*Math.sin(t*7):.06*at0;d.fluegel.forEach(f=>{f.w.rotation.set(-.35,.55-.5*w-fs,.1+w*.18+fs*.5)});d.sch.rotation.y=.05*Math.sin(t*1.2);for(const s of[-1,1])d.kopf.userData['o'+s].rotation.z=.25+.12*Math.sin(t*2.1)+ruck*.3;
 // Rauch im Schlaf, Feuer im Spiel
 const mx=VX+d.lx*9,mz=VZ+42;if(w<.3)for(let i=0;i<3;i++){const u=(t*.35+i/3)%1;licht('#b9a8d0',mx+(i%2?7:-7)+Math.sin(u*7+i)*3,VH+24+u*40,mz-u*14,5+u*10,.2*(1-u))}
 const fe=Math.max(feuer>.25?feuer:0,G.mb&&auf?.6:0);if(fe>0)for(let i=0;i<9;i++){const u=(t*2.4+i/9)%1;flamme(mx+d.lx*u*50+Math.sin(i*4+t*9)*u*9,VH+12-u*40,mz+u*66,9+u*19,fe*(1-u))}if(fe>0)B.strahl('#ff8a2a',mx,60,mz+40,190,fe*3);
 // Höhle
 const wa=G.lose||G.zelt&&!G.mode;glut.forEach((q,i)=>{const an=G.done[i]?1:G.mode&&G.mode.i===i?.5+.4*Math.sin(t*6):0;q.e=mix(q.e,an,Math.min(1,dt*6));q.m.emissiveIntensity=.12+q.e*1.9;q.q.rotation.y+=dt*(.3+q.e*1.5);if(q.e>.1)licht('#ff8a2a',q.q.position.x,34,q.q.position.z+4,17,q.e*.6)});
 ei.position.y=mix(ei.position.y,wa?15:4,Math.min(1,dt*6));ei.rotation.set(-.5,.4,wa?.16*Math.sin(t*11)*Math.max(0,Math.sin(t*2)):0);if(wa)licht('#ffb04a',28,3,272,44,.35+.2*Math.sin(t*4),true);
 // Kessel dampft, wenn die Kugel durchs Rohr fährt
 const fb=S.balls.some(b=>b.st==='ride'&&b.ramp&&b.ramp.id==='B');kessel.d=mix(kessel.d||0,fb?1:0,Math.min(1,dt*(fb?8:1.2)));const kd=kessel.d;kessel.scale.set(1+.05*kd*Math.sin(t*30),1,1+.05*kd*Math.sin(t*30));zeiger.rotation.z=1.9-3.4*kd-.25*Math.sin(t*2.3)*(1-kd);for(let i=0;i<5;i++){const u=(t*(.4+kd)+i/5)%1;licht('#d8d0f0',309+Math.sin(u*6+i)*5,46+u*54,306-u*18,6+u*15,(.13+.45*kd)*(1-u))}
 // Kugel brennt
 if(S.time<(G.hot||0)){const re=Math.min(1,(G.hot-S.time)/1.5);for(const b of S.balls){if(b.hidden||b.st==='plunger'||b.st==='lost')continue;const y=b.st==='ride'?70:12;const f=b.st==='free'?1:0,v=hyp(b.vx,b.vy)||1,l=Math.min(1,v/500)*f,ux=l?b.vx/v*l:0,uz=l?b.vy/v*l:1;for(let i=0;i<9;i++)flamme(b.x-ux*i*7+Math.sin(t*21+i*2.1)*(1.5+i*.5),y+13+i*1.4,b.y-uz*i*7*(f?1:.5)-(1-l)*i*2,(26-i*2)*(1+.12*Math.sin(t*33+i)),re*(1-i/10)*.62);licht('#ff6a14',b.x,1.3,b.y,64,.6*re,true);B.strahl('#ff7a1c',b.x,y+16,b.y,130,2.2*re)}}
 if(G.lock||G.sup){licht('#ffd23f',150,3,300,56,.55+.35*Math.sin(t*9),true)}if(G.mb)licht('#ff7a2a',150,3,310,110,.3+.1*Math.sin(t*10),true)};
})();
