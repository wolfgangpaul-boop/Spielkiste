// Kirschgarten in 3D: Der Igel wandert mit seinem Korb vor dem Kirschbaum, daneben Vogelhaus, Wasserrad und Blütenwiese
(()=>{
const RP=globalThis.RP,B=RP.b3;if(!B)return;
const{T,std,col,farbe,index,rohr,dreh,at,mix,cl,sst,rein,netz,licht,M,scene,teile:K}=B,S=RP.S,TB=RP.T,PI=Math.PI,TAU=PI*2,hyp=Math.hypot,rnd=K.rnd;
B.NASEN=[[57,357],[313,357],[110,350],[147,350],[262,350]];
B.LICHTM=[[57,380,84],[313,380,84],[110,372,72],[147,372,72],[262,372,72],[165,346,60],[245,346,60],[22,455,80],[354,455,80],[88,330,46],[347,330,60]];
B.LICHTO=[[72,215,110],[104,-33,96],[272,-33,96],[188,-89,90],[215,150,110],[290,205,90],[120,235,80],[26,320,76],[180,290,60],[236,290,60]];
B.PFEILE=[['orbL',44,398,-.2,'#ffd23f'],['wheel',88,388,-.1,'#ff8fc0'],['A',128.5,390,-.05,'#8ee05a'],['bank',205,378,0,'#ff5a5f'],['B',280.5,390,.08,'#4fc3ff'],['zelt',334,398,.2,'#ffa62e']];
B.PERLEN=[[128,470],[161,492],[215,492],[248,470]];B.XZ=566;B.lit=K.lit;
const gras=new Image();gras.onload=()=>B.neuDruck&&B.neuDruck();gras.src='../assets/flipper/kirsch-boden.webp';
const kirscheM=(g,x,y,r)=>{const q=g.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);q.addColorStop(0,'#ff9aa0');q.addColorStop(.3,'#e8283f');q.addColorStop(1,'#8a0c26');g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()},blatt=(g,x,y,a,s,c)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(s*.5,-s*.42,s,0);g.quadraticCurveTo(s*.5,s*.42,0,0);g.fill();g.restore()};
B.platte=k=>{const W=RP.W,HT=RP.HT,Y0=TB.y0||0,c=document.createElement('canvas');c.width=W*k;c.height=(HT-Y0)*k;const g=c.getContext('2d');g.scale(k,k);g.translate(0,-Y0);let s=7;const R=()=>(s=s*16807%2147483647)/2147483647;
 g.fillStyle='#3f8a3a';g.fillRect(0,Y0,W,HT-Y0);if(gras.naturalWidth)g.drawImage(gras,0,40,800,1160,0,Y0,W,HT-Y0);
 g.globalCompositeOperation='multiply';let v=g.createLinearGradient(0,0,0,HT);v.addColorStop(0,'#6f9a80');v.addColorStop(.45,'#4a8a66');v.addColorStop(1,'#4a9a58');g.fillStyle=v;g.fillRect(0,Y0,W,HT-Y0);g.globalCompositeOperation='source-over';
 // Mähstreifen, Grasbüschel und Gänseblümchen am Rand, die Mitte bleibt ruhig
 let r=g.createRadialGradient(188,480,30,188,480,260);r.addColorStop(0,'rgba(8,64,46,.66)');r.addColorStop(.6,'rgba(8,60,44,.4)');r.addColorStop(1,'rgba(6,52,34,0)');g.fillStyle=r;g.fillRect(0,Y0,W,HT-Y0);
 for(let i=0;i<150;i++){const a=R()*TAU,x=188+(150+R()*50)*Math.cos(a),y=460+(250+R()*110)*Math.sin(a);if(x<8||x>366||y>640&&x>95&&x<280)continue;if(i%3){g.strokeStyle=['#2f7a36','#79c25a','#a7dc74'][i%3];g.lineWidth=1.3;g.beginPath();for(const d of[-3,0,3]){g.moveTo(x,y);g.quadraticCurveTo(x+d*.4,y-5,x+d,y-8-R()*3)}g.stroke()}else{g.fillStyle='#fffdf2';for(let j=0;j<7;j++){g.beginPath();g.ellipse(x+3.2*Math.cos(j*.9),y+3.2*Math.sin(j*.9),2,1.2,j*.9,0,TAU);g.fill()}g.fillStyle='#ffc93a';g.beginPath();g.arc(x,y,1.7,0,TAU);g.fill()}}
 // Picknickdecke unter den Flippern
 g.save();g.beginPath();g.moveTo(96,700);g.quadraticCurveTo(188,672,280,700);g.lineTo(300,HT);g.lineTo(76,HT);g.closePath();g.shadowColor='rgba(0,30,10,.6)';g.shadowBlur=10*k;g.fillStyle='#fbf1e2';g.fill();g.shadowBlur=0;g.clip();g.fillStyle='rgba(206,40,58,.5)';for(let x=70;x<310;x+=22)g.fillRect(x,660,11,140);for(let y=664;y<800;y+=22)g.fillRect(60,y,260,11);r=g.createLinearGradient(0,670,0,HT);r.addColorStop(0,'rgba(20,50,30,.42)');r.addColorStop(1,'rgba(20,50,30,.12)');g.fillStyle=r;g.fillRect(60,640,260,160);g.restore();
 // Kirschen-Zeichen in einem Blätterkranz
 g.save();g.translate(188,452);g.fillStyle='rgba(4,40,26,.8)';g.beginPath();g.arc(0,0,27,0,TAU);g.fill();for(let i=0;i<22;i++){const a=i/22*TAU;blatt(g,28*Math.cos(a),28*Math.sin(a),a+1.9,12,i%2?'#5fb84a':'#3b9440');if(i%4===0){g.fillStyle='#ffd7e6';for(let j=0;j<5;j++){g.beginPath();g.arc(29*Math.cos(a)+2.4*Math.cos(j*1.257),29*Math.sin(a)+2.4*Math.sin(j*1.257),2,0,TAU);g.fill()}}}
 g.strokeStyle='#8ecb5a';g.lineWidth=2;g.beginPath();g.moveTo(-8,6);g.quadraticCurveTo(-4,-10,6,-17);g.moveTo(9,8);g.quadraticCurveTo(9,-6,6,-17);g.stroke();blatt(g,6,-17,.3,13,'#6fd04a');kirscheM(g,-8,8,8);kirscheM(g,9,10,8);g.restore();
 K.druck(g,{rand:'rgba(4,44,24,.95)',gasse:'#173f26',namen:[['WIESE',84,414,7.5],['BAUMHAUS',131,425,7.5],['IGEL',205,406,9],['BACH',280.5,418,8],['HAUS',327,424,7.5]]});return c};

// ---------- Blüten als Schlagpilze ----------
const blueten=[];function bluetenBau(){for(const b of S.bumpers){const g=new T.Group(),r=b.r;K.pilzfuss(g,r);const k=new T.Group();k.position.y=12;g.add(k);const pm=std({color:0xff8fc0,emissive:0xff4f98,emissiveIntensity:.12,roughness:.35,envMapIntensity:.7}),cm=std({color:0xffd23f,emissive:0xffa51f,emissiveIntensity:.5,roughness:.35});B.belicht(pm,.5);
 const pg=new T.SphereGeometry(1,20,14),p=pg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);p.setXYZ(i,x*r*.62+r*.62,y*r*.2+Math.pow((x+1)/2,2)*r*.42-Math.abs(z)*2,z*r*.56*(1+.12*x))}pg.computeVertexNormals();
 for(let i=0;i<5;i++){const q=netz(pg,pm,{in:k});q.rotation.y=-i/5*TAU-PI/2}for(let i=0;i<5;i++){const q=netz(pg,pm,{in:k,wirf:false});q.rotation.y=-(i+.5)/5*TAU-PI/2;q.scale.setScalar(.66);q.position.y=4}
 netz(new T.SphereGeometry(r*.34,18,12),cm,{in:k,wirf:false}).position.y=6;for(let i=0;i<9;i++){const a=i/9*TAU,q=netz(new T.SphereGeometry(1.6,8,6),cm,{in:k,wirf:false});q.position.set(Math.cos(a)*r*.46,11,Math.sin(a)*r*.46)}
 scene.add(g);blueten.push({b,g,k,pm,cm})}}

// ---------- Der Garten rund um den Tisch (nur am PC, wo neben dem Tisch Platz ist) ----------
B.welt=()=>{const Y=-34,g=new T.Group();scene.add(g);let s=11;const R=()=>(s=s*16807%2147483647)/2147483647,W=RP.W;
 // Wiese: gemähte Bahnen, Blüten, ein Trampelpfad, um den Tisch ein weicher Schatten
 const c=document.createElement('canvas');c.width=c.height=2048;const q=c.getContext('2d'),k=2048/2600,px=x=>(x+1110)*k,pz=z=>(z+1500)*k;q.fillStyle='#2f6e38';q.fillRect(0,0,2048,2048);
 for(let i=0;i<900;i++){const x=R()*2048,y=R()*2048,r=20+R()*90,v=q.createRadialGradient(x,y,0,x,y,r),f=['70,150,64','28,92,50','104,170,72'][i%3];v.addColorStop(0,`rgba(${f},.2)`);v.addColorStop(1,`rgba(${f},0)`);q.fillStyle=v;q.fillRect(x-r,y-r,2*r,2*r)}
 for(const m of[-1,1]){q.beginPath();for(let z=-1500;z<=1100;z+=20){const x=188+m*(430+60*Math.sin(z*.006+m));z>-1500?q.lineTo(px(x),pz(z)):q.moveTo(px(x),pz(z))}q.lineCap='round';q.lineJoin='round';q.strokeStyle='rgba(126,98,58,.5)';q.lineWidth=58*k;q.stroke();q.strokeStyle='rgba(206,172,112,.75)';q.lineWidth=42*k;q.stroke()}
 q.lineWidth=1.6;for(let i=0;i<9000;i++){const x=R()*2048,y=R()*2048;q.strokeStyle=['rgba(150,214,100,.5)','rgba(18,70,38,.55)','rgba(92,168,72,.6)'][i%3];q.beginPath();q.moveTo(x,y);q.lineTo(x+R()*5-2.5,y-4-R()*5);q.stroke()}
 for(let i=0;i<2600;i++){const x=R()*2048,y=R()*2048,r=1.4+R()*1.8;q.fillStyle=['#ffd3e4','#fff8ec','#ffb7d2','#ffe58a'][i%4];for(let j=0;j<5;j++){q.beginPath();q.arc(x+r*Math.cos(j*1.257),y+r*Math.sin(j*1.257),r*.75,0,TAU);q.fill()}}
 q.save();q.shadowColor='rgba(2,20,10,.95)';q.shadowBlur=70;for(let i=0;i<2;i++){q.fillStyle='#0a2414';q.fillRect(px(-26),pz(-170),(W+52)*k,1050*k)}q.restore();
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const bo=new T.Mesh(new T.PlaneGeometry(2600,2600),std({map:t,roughness:1,envMapIntensity:.35}));bo.rotation.x=-PI/2;bo.position.set(190,Y,-200);g.add(bo);
 const L=[],zu=(G,f)=>{for(const n of Object.keys(G.attributes))if(!['position','normal'].includes(n))G.deleteAttribute(n);L.push(farbe(index(G),f))},knolle=(x,y,z,r,a,b,fl=.86)=>{const G=new T.SphereGeometry(r,20,14),p=G.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y0=p.getY(i),Z=p.getZ(i),f=1+.08*Math.sin(X*8/r+x)+.08*Math.sin(Z*9/r+Y0*6/r+z);p.setXYZ(i,X*f,Y0*f*fl,Z*f)}G.computeVertexNormals();at(G,x,y,z);zu(G,(q,X,Yy,Z,n)=>q.set(a).lerp(col(b),cl(n*.6+.35,0,1)))};
 const baumW=(x,z,h,ro)=>{zu(at(dreh([[0,h*.75],[h*.05,h*.74],[h*.07,h*.4],[h*.12,0]],12),x,Y,z),'#6b4428');const f=ro?['#e27aa6','#ffe0ec']:['#22703a','#86cf52'],n=7;for(let i=0;i<n;i++){const a=i/(n-1)*TAU+x,m=i===n-1?0:h*.27;knolle(x+Math.cos(a)*m,Y+h*(i===n-1?.98:.78)+R()*h*.07,z+Math.sin(a)*m,h*(i===n-1?.3:.25),f[0],f[1])}
  for(let i=0;i<9;i++){const a=R()*TAU,m=h*(.18+R()*.28),G=new T.SphereGeometry(ro?h*.022:h*.034,10,8);zu(at(G,x+Math.cos(a)*m,Y+h*(1.02+R()*.1)-m*.25,z+Math.sin(a)*m),ro?'#fff1f6':'#e01e36')}};
 const orte=[];const frei=(x,z,r)=>{for(const o of orte)if(hyp(o[0]-x,o[1]-z)<o[2]+r)return false;return orte.push([x,z,r])};
 // Reihe hinter dem Tisch, dann links und rechts den Pfad entlang
 for(const[x,z,h,ro]of[[-70,-330,150,1],[70,-390,170,0],[210,-350,150,1],[345,-400,175,0],[480,-330,150,1],[-215,-250,150,0],[610,-240,155,0],[-190,-20,120,1],[565,10,125,1],[-330,-420,190,1],[730,-430,190,1],[-420,-150,170,0],[815,-130,170,0],[-390,130,150,1],[790,150,150,1],[-620,-320,200,0],[1010,-300,200,0],[-640,0,180,1],[1030,10,180,1],[-160,-560,200,0],[130,-600,210,1],[420,-580,200,0],[660,-640,220,1],[-480,-660,220,0]]){orte.push([x,z,h*.42]);baumW(x,z,h,ro)}
 for(let i=0;i<150;i++){const m=R()<.5?-1:1,x=188+m*(275+R()*560),z=-560+R()*1050,a=Math.abs(x-(188+m*(430+60*Math.sin(z*.006+m))));if(a<38||!frei(x,z,17))continue;const w=R();if(w<.45){for(let j=0;j<3;j++)knolle(x+R()*18-9,Y+6,z+R()*18-9,9+R()*6,'#1f6a34','#79c44e');for(let j=0;j<5;j++)zu(at(new T.SphereGeometry(2.3,8,6),x+R()*24-12,Y+16+R()*3,z+R()*24-12),['#ff8fc0','#fff3d8','#ffd23f'][i%3])}
  else if(w<.8){for(let j=0;j<7;j++){const X=x+R()*26-13,Z=z+R()*26-13,h=8+R()*7;zu(at(new T.CylinderGeometry(.6,.8,h,5),X,Y+h/2,Z),'#3f8d3c');const G=new T.SphereGeometry(3.4,10,7);G.scale(1,.55,1);zu(at(G,X,Y+h,Z),['#ff7fb2','#ffd23f','#ffffff','#ff6a5a'][(i+j)%4]);zu(at(new T.SphereGeometry(1.3,8,6),X,Y+h+1.6,Z),'#ffb52e')}}
  else for(let j=0;j<2;j++)knolle(x+j*11,Y+3,z+j*5,9-j*3,'#6f7a78','#c9d2c8',.6)}
 // Weißer Lattenzaun außen, zwei Kisten mit Kirschen neben dem Tisch
 for(const m of[-1,1]){const X=188+m*640;for(let z=-700;z<520;z+=17){const G=new T.BoxGeometry(3,34,9);zu(at(G,X,Y+17,z),(q,x,y)=>q.set('#e9e2d2').multiplyScalar(.6+.4*cl((y-Y)/34,0,1)))}for(const y of[10,25])zu(at(new T.BoxGeometry(2.4,4,1230),X+m*2,Y+y,-95),'#d8cfba')}
 for(const[x,z,d]of[[-92,190,.35],[470,120,-.3],[476,330,.2]]){const K1=new T.Matrix4().makeRotationY(d).setPosition(x,Y,z),n=(G,f)=>{G.applyMatrix4(K1);zu(G,f)};for(const h of[5,14])for(const[X,Z,a,b]of[[0,-15,46,2.5],[0,15,46,2.5],[-22,0,2.5,30],[22,0,2.5,30]])n(new T.BoxGeometry(a,7,b).translate(X,h,Z),h>9?'#b98246':'#a06c36');n(new T.BoxGeometry(44,2,30).translate(0,8,0),'#5a3a1e');for(let i=0;i<26;i++){const G=new T.SphereGeometry(4.6,12,9);G.translate(R()*36-18,15+R()*5,R()*22-11);n(G,i%4?'#d8162f':'#f04a3c')}}
 const m=std({vertexColors:true,roughness:.85,envMapIntensity:.4});const o=new T.Mesh(T.mergeGeometries(L),m);g.add(o);
 g.traverse(x=>{x.matrixAutoUpdate=false;x.updateMatrix()})};

// ---------- Kirschbaum ----------
const BX=214,BZ=226;let krone,kirschen=[],faellt=[];const kiM=()=>std({color:0xd8142f,roughness:.12,envMapIntensity:1.3,emissive:0x8a0014,emissiveIntensity:.35});let kM;
const kirsche=(r,inn)=>{const g=new T.Group();netz(new T.SphereGeometry(r,16,12),kM,{in:g});netz(rohr([[0,r*.8,0],[r*.2,r*1.7,0],[r*.7,r*2.6,0]],r*.11,5),M.gold,{in:g,wirf:false}).material=stielM;inn.add(g);return g};let stielM;
function baum(){kM=kiM();stielM=std({color:0x5a8a2e,roughness:.7});
 // Stamm mit Astloch, davor liegt das Loch, in dem die Kugel verschwindet
 const st=dreh([[0,64],[11,62],[12,44],[13,26],[17,10],[24,0]],26),p=st.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),k=1+.09*Math.sin(a*7+y*.05)+.12*Math.max(0,Math.cos(a*5))*(1-y/64);p.setXYZ(i,x*k,y,z*k*.8)}st.computeVertexNormals();rein(M.matt,at(st,205,0,256),(q,x,y,z,n)=>q.set('#6b3f22').lerp(col('#a8713f'),.5+.5*Math.sin(Math.atan2(z-256,x-205)*14+y*.12)));
 rein(M.dunkel,at(new T.CylinderGeometry(16,16,.6,30),205,.5,284));rein(M.matt,at(new T.TorusGeometry(17,3.2,10,30),205,1.4,284,PI/2),'#8a5a2e');
 // Krone aus Blätterbüscheln
 krone=new T.Group();krone.position.set(BX,70,BZ);scene.add(krone);const L=[];const bl=[[0,14,0,27],[-24,4,4,21],[25,3,2,21],[-12,8,-18,20],[14,8,-18,20],[-14,2,18,18],[15,2,18,18],[0,-2,24,15],[-34,-3,-6,13],[36,-4,-5,13]];
 for(const[x,y,z,r]of bl){const g=new T.SphereGeometry(r,24,18),q=g.attributes.position;for(let i=0;i<q.count;i++){const X=q.getX(i),Y=q.getY(i),Z=q.getZ(i),f=1+.07*Math.sin(X*.55+x)+.07*Math.sin(Z*.6+Y*.4);q.setXYZ(i,X*f,Y*f*.86,Z*f)}g.computeVertexNormals();L.push(farbe(index(at(g,x,y,z)),(c,X,Y,Z,n)=>c.set('#1f6a30').lerp(col('#7cc84a'),cl(n*.6+.3,0,1))))}
 // einzelne Blätter geben der Krone eine gezackte Kante
 const bg=new T.SphereGeometry(1,8,5);bg.scale(5.4,1,3);for(let i=0;i<210;i++){const[x,y,z,r]=bl[i%bl.length],a=rnd()*TAU,h=.1+.9*rnd(),q=Math.sqrt(1-h*h*.8),e=new T.Euler(rnd()*.9-.45,-a,.5-h),g=bg.clone();g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(e));at(g,x+Math.cos(a)*q*r,y+h*r*.86,z+Math.sin(a)*q*r);const c=['#2f8a38','#58ae42','#8ed455','#3f9a3e'][i%4];L.push(farbe(index(g),c))}
 for(const g of L)for(const k of Object.keys(g.attributes))if(!['position','normal','color'].includes(k))g.deleteAttribute(k);netz(T.mergeGeometries(L),M.matt,{in:krone});
 for(const[x,y,z]of[[-26,14,18],[2,20,28],[26,12,20],[-10,34,6],[16,36,-2],[-34,8,-2],[38,6,2],[-4,8,38],[-20,26,-14],[24,26,-16]]){const q=kirsche(5.4,krone);q.position.set(x,y,z);kirschen.push({q,y,p:rnd()*TAU})}}

// ---------- Igel mit Korb ----------
let ig;function igel(){const g=new T.Group(),k=new T.Group(),r=new T.Group();g.add(k);k.add(r);scene.add(g);
 const fell=std({color:0xf6d9ae,roughness:.55,envMapIntensity:.5}),dkl=std({color:0x5a3520,roughness:.7}),nas=std({color:0x1c1014,roughness:.08,envMapIntensity:1.6}),rosa=std({color:0xff9a9a,roughness:.6});for(const m of[fell,dkl])B.belicht(m,.5);
 const leib=netz(new T.SphereGeometry(20,30,22),dkl,{in:r});leib.scale.set(1.08,1,1);leib.position.z=-3;
 // Gesicht: heller Bauch und Kopf vorn, die Stirn läuft in einer Spitze in die Stacheln
 const kopf=netz(new T.SphereGeometry(17.2,30,22),fell,{in:r});kopf.position.set(0,-1.5,6);kopf.scale.set(1.04,.94,.86);const sn=netz(new T.SphereGeometry(7.6,22,16),fell,{in:r});sn.position.set(0,-5,20);sn.scale.set(1.05,.82,1);const na=netz(new T.SphereGeometry(3.7,18,14),nas,{in:r});na.position.set(0,-2.6,27);na.scale.set(1.15,.9,.8);
 for(const s of[-1,1]){const w=netz(new T.SphereGeometry(3.6,14,10),rosa,{in:r,wirf:false});w.position.set(s*11.6,-6,16.4);w.scale.z=.35;w.rotation.y=s*.6;const o=netz(new T.SphereGeometry(5.6,16,12),fell,{in:r});o.position.set(s*15.4,11.5,3);o.scale.set(1,1,.5);const oi=netz(new T.SphereGeometry(3.6,14,10),rosa,{in:r,wirf:false});oi.position.set(s*15.4,11.5,5);oi.scale.set(1,1,.35);
  const f=netz(new T.SphereGeometry(5.4,14,10),fell,{in:k});f.position.set(s*10,-17,9);f.scale.set(1,.6,1.35);r.userData['f'+s]=f}
 // Stacheln: zweifarbige Kegel, vorn um das Gesicht frei
 const sg=new T.ConeGeometry(2.5,13,6);sg.translate(0,5,0);farbe(index(sg),(c,x,y)=>c.set('#4a2814').lerp(col('#f3d6a0'),sst(4,12,y)));const sm=std({vertexColors:true,roughness:.5});B.belicht(sm,.5);const D=[];for(let i=0;i<330;i++){const y=1-(i+.5)/330*2,a=i*2.39996,q=Math.sqrt(1-y*y),x=Math.cos(a)*q,z=Math.sin(a)*q;const lim=.32+.28*Math.max(0,y)-.22*Math.abs(x);if(z>lim||y<-.62)continue;D.push([x,y,z])}
 const si=new T.InstancedMesh(sg,sm,D.length),mt=new T.Matrix4(),qt=new T.Quaternion(),up=new T.Vector3(0,1,0),v=new T.Vector3(),n2=new T.Vector3();D.forEach(([x,y,z],i)=>{n2.set(x,y+.12,z-.32).normalize();qt.setFromUnitVectors(up,n2);const s=.85+.35*Math.abs(Math.sin(i*7.3));mt.compose(v.set(x*20.5,y*19,z*19-3),qt,new T.Vector3(1,s,1));si.setMatrixAt(i,mt)});si.castShadow=true;si.receiveShadow=true;r.add(si);
 const aug=[-1,1].map(s=>{const a=K.auge(5.6,'#7a4a22',fell,r);a.position.set(s*7,3.4,17.4);a.rotation.y=s*.16;return a});
 // Brauen und Münder
 const br=[-1,1].map(s=>{const q=netz(rohr([[-3.6,0,0],[0,1.3,.5],[3.6,0,0]],1.05,7),dkl,{in:r,wirf:false});q.position.set(s*7.2,11.2,17.6);return q});
 const bogen=(w,h,z)=>netz(rohr(Array.from({length:13},(_,i)=>{const t=i/6-1;return[t*w,-10.2-h*(1-t*t),24-Math.abs(t)*z]}),.75,6),nas,{in:r,wirf:false});const m0=bogen(5,2.4,3.4);const m1=new T.Group();{const s=netz(new T.SphereGeometry(4.6,18,12),std({color:0x7a1226,roughness:.4}),{in:m1,wirf:false});s.scale.set(1.15,.85,.5);const z=netz(new T.SphereGeometry(3,14,10),std({color:0xff7f92,roughness:.35}),{in:m1,wirf:false});z.position.set(0,-1.5,1.4);z.scale.set(1.1,.6,.5);m1.position.set(0,-11.4,21.6);r.add(m1)}
 // Korb in den Pfoten, füllt sich mit Kirschen
 const korb=new T.Group();k.add(korb);korb.position.set(0,-14,30);const flM=std({color:0xc98a45,roughness:.7});B.belicht(flM,.5);for(let i=0;i<5;i++)netz(new T.TorusGeometry(9.6+i*.9,1.5,7,26),flM,{in:korb}).position.y=0;korb.children.forEach((q,i)=>{q.rotation.x=PI/2;q.position.y=i*2.3-4});netz(new T.CylinderGeometry(10,9,2,22),flM,{in:korb}).position.y=-5;netz(new T.TorusGeometry(12,1.2,7,24,PI),flM,{in:korb}).position.y=5;
 const inh=Array.from({length:8},(_,i)=>{const q=kirsche(4.3,korb),a=i*2.4;q.position.set(Math.cos(a)*(i?5.6:0),3+(i>5?4:0),Math.sin(a)*(i?5.6:0));q.visible=false;return q});
 for(const s of[-1,1]){const p=netz(new T.SphereGeometry(4.2,14,10),fell,{in:k});p.position.set(s*11.5,-8,27);p.scale.set(.9,.9,1.2)}
 k.rotation.x=-.72;ig={g,k,r,aug,br,m0,m1,korb,inh,x:205,y:0,dreh:0,roll:0,voll:0,bl:2}}

// ---------- Vogelhaus, Wasserrad, Gießkanne ----------
let vogel,rad,kanne,hecke=[];function haeuser(){const rot='#d9303f',x=347.5,z=236;rein(M.dunkel,at(new T.CylinderGeometry(15,15,.6,28),x,.5,262));rein(M.gold,at(new T.TorusGeometry(15.6,1.8,10,30),x,1.2,262,PI/2));
 rein(M.lack,at(new T.RoundedBoxGeometry(34,17,24,3,3),x,21.5,z),(q,X,Y)=>q.set(rot).multiplyScalar(.86+.14*Math.sin(X*1.9)));rein(M.lack,at(new T.RoundedBoxGeometry(40,3,30,2,1.4),x,12.5,z+2),'#f4e2c0');
 for(const s of[-1,1])rein(M.matt,at(new T.RoundedBoxGeometry(24,3,32,2,1.4),x+s*10.8,29.6,z+1,0,0,-s*.36),(q,X,Y,Z)=>q.set(Math.sin(Z*.9)>0?'#8a5a34':'#a8713f'));
 rein(M.dunkel,at(new T.CylinderGeometry(6.6,6.6,1,26),x,21,z+12.2,PI/2));rein(M.lack,at(new T.TorusGeometry(7,1.4,8,26),x,21,z+12.4),'#f4e2c0');rein(M.lack,at(new T.CylinderGeometry(1.1,1.1,8,8),x,12.6,z+16,PI/2),'#f4e2c0');for(const s of[-13,13])rein(M.matt,at(new T.CylinderGeometry(2,2.4,12,8),x+s,6,z-4),'#8a5a34');
 // Meise schaut heraus, wenn hier etwas wartet
 vogel=new T.Group();const bl=std({color:0x3f8fd8,roughness:.5}),ge=std({color:0xffe07a,roughness:.5}),sw=std({color:0x1a2030,roughness:.2});netz(new T.SphereGeometry(6.4,18,14),ge,{in:vogel});const ka=netz(new T.SphereGeometry(6.6,18,10,0,TAU,0,PI*.42),bl,{in:vogel});ka.rotation.x=-.25;netz(at(new T.ConeGeometry(1.7,5,8),0,0,8,PI/2),std({color:0xff9a2e}),{in:vogel});for(const s of[-1,1])netz(new T.SphereGeometry(1.3,10,8),sw,{in:vogel}).position.set(s*2.8,1.7,5.4);vogel.position.set(x,21,z+7);vogel.scale.setScalar(.95);scene.add(vogel);
 // Wasserrad am Bach
 rad=new T.Group();const ho=std({color:0xa8713f,roughness:.6}),hd=std({color:0x7a4a28,roughness:.7});B.belicht(ho,.4);for(const s of[-1,1]){const q=netz(new T.TorusGeometry(23,2.2,8,34),ho,{in:rad});q.position.z=s*7;}for(let i=0;i<10;i++){const a=i/10*TAU,q=netz(new T.RoundedBoxGeometry(9,1.8,17,1,.6),hd,{in:rad});q.position.set(Math.cos(a)*22,Math.sin(a)*22,0);q.rotation.z=a;if(i<5){const sp=netz(new T.CylinderGeometry(1.1,1.1,46,8),ho,{in:rad});sp.rotation.z=a;sp.position.z=7}}netz(at(new T.CylinderGeometry(4,4,20,16),0,0,0,PI/2),M.gold,{in:rad});rad.position.set(368,30,-84);rad.rotation.set(-.62,-.35,0);scene.add(rad);
 // Gießkanne über der Rinne
 kanne=new T.Group();const bm=std({color:0x35b6a2,roughness:.25,metalness:.25,envMapIntensity:1});B.belicht(bm,.4);netz(dreh([[0,20],[9,20],[12,16],[13.4,0],[0,0]],26),bm,{in:kanne});netz(rohr([[10,5,0],[20,12,0],[29,24,0]],u=>mix(3.4,2.2,u),10),bm,{in:kanne});const br=netz(at(new T.CylinderGeometry(6,2.4,5,18),31,26.5,0,0,0,-.75),bm,{in:kanne});netz(rohr(Array.from({length:12},(_,i)=>{const a=PI*.62+i/11*PI*1.1;return[-9+12*Math.cos(a),12+11*Math.sin(a),0]}),1.6,8),bm,{in:kanne});netz(new T.TorusGeometry(12.6,1,8,26),M.gold,{in:kanne}).rotation.x=PI/2;kanne.children[kanne.children.length-1].position.y=9;kanne.position.set(26,20,-78);kanne.rotation.set(-.75,-.35,0);kanne.scale.setScalar(1.15);scene.add(kanne);
 // Hecken in den Außenbahnen
 for(const x of[24,352]){const g=new T.Group();for(let i=0;i<7;i++){const q=netz(new T.SphereGeometry(6.4-i%3,14,10),heM(),{in:g});q.position.set((i%3-1)*6.4,3+(i>4?6:0),(i%2)*6-3)}g.position.set(x,0,668);scene.add(g);hecke.push(g)}}
let hem;const heM=()=>hem||(hem=std({color:0x3f9a3e,roughness:.8}));
function schmuck(){const h=B.H,P=[[1,360],[8,362],[22,396],[29,420],[29,440],[13,482],[8,498],[1,498]];K.wangen(P,h,'#2f7a3a');for(const s of[0,1]){const m=x=>s?376-x:x;K.auf(h+2,()=>{K.busch(m(9),384,9,'#1f6a30','#7cc84a',7);K.blume(m(6),406,12,'#ff8fc0');K.blume(m(7),423,13,'#fff6ea');K.blume(m(6),440,12,s?'#9a7af0':'#ffb13a');K.gras(m(10),452,13);K.stein(m(8),478,7,'#a8a890');K.blume(m(11),466,11,'#ff6f7f')})}
 // Wiese oben
 K.gras(70,250,12);K.gras(196,226,10);K.blume(290,212,12,'#fff6ea');K.gras(268,222,11);K.blume(62,206,12,'#ffb13a',undefined,3.6);K.gras(312,300,18);K.busch(313,318,9,'#1f6a30','#7cc84a',7);K.blume(313,290,16,'#ff8fc0');
 // Pilze neben der Schürze
 for(const[x,z,r]of[[24,700,6],[352,704,6]]){rein(M.matt,at(dreh([[0,9],[r*.4,9],[r*.55,0]],14),x,0,z),'#fff2dc');rein(M.lack,at(dreh([[0,16],[r*.7,14.6],[r*1.2,11],[r*1.35,8],[r*.4,8]],20),x,0,z),'#e0243f');for(let i=0;i<5;i++){const a=i*1.257;rein(M.matt,at(new T.SphereGeometry(1.3,8,6),x+Math.cos(a)*r*.75,13.6,z+Math.sin(a)*r*.75),'#fff')}}}
// Blumenkästen statt Glas am Seitenziel: Sonnenblumen
const sonnenblume=g=>{const pm=std({color:0xffc42e,roughness:.45,emissive:0xff9a1f,emissiveIntensity:.15});const pg=new T.SphereGeometry(1,10,8);pg.scale(3.4,1.7,.8);pg.translate(8.2,0,0);for(let i=0;i<12;i++)netz(pg,pm,{in:g,wirf:false}).rotation.z=i/12*TAU;const m=std({color:0x6b3a18,emissive:0x7dff6a,emissiveIntensity:0,roughness:.5}),c=netz(new T.SphereGeometry(5.6,18,14),m,{in:g});c.scale.z=.55;c.position.z=1;return m};
B.TH.schlBild=(g,w,h)=>{const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#ffa3c4');q.addColorStop(1,'#e8395a');g.fillStyle=q;g.fillRect(0,0,w,h);for(let i=0;i<5;i++){const x=9+i*4.6+(i%2)*3,y=36+i*15;blatt(g,x,y,.4,11,'#5fb84a');g.fillStyle='#fff3f7';for(let j=0;j<5;j++){g.beginPath();g.arc(x+3.6*Math.cos(j*1.257),y+3.6*Math.sin(j*1.257),3,0,TAU);g.fill()}g.fillStyle='#ffc93a';g.beginPath();g.arc(x,y,2,0,TAU);g.fill()}g.strokeStyle='#fff2dc';g.lineWidth=2;g.beginPath();g.moveTo(5,14);g.lineTo(5,91);g.lineTo(39,105);g.closePath();g.stroke()};
let treib;B.tisch=()=>{bluetenBau();baum();igel();haeuser();schmuck();ebeneBau();maulwurf();K.ziele(sonnenblume,'#a8ff7a');K.drehschild(29,300,g=>{netz(farbe(new T.RoundedBoxGeometry(26,18,1.6,3,.7),'#e0243f'),M.lack,{in:g});for(const s of[-1,1])netz(new T.SphereGeometry(3.4,12,10),kM,{in:g}).position.set(s*4,-2,1.4);netz(farbe(new T.SphereGeometry(3,10,8),'#6fd04a'),M.lack,{in:g}).position.set(1,4,1)});
 const bg=new T.SphereGeometry(1,8,5);bg.scale(3,.35,2);treib=K.treiben(bg,std({color:0xffb8d4,roughness:.6,emissive:0xff7fb0,emissiveIntensity:.2}),34,{vy:-16,vx:4});
 };
let kitz=0,friss=0,spuck=0,ruck=0;const wirf=()=>{const q=kirschen[Math.random()*kirschen.length|0],g=kirsche(5,scene);g.position.set(BX+q.q.position.x,70+q.q.position.y,BZ+q.q.position.z);faellt.push({g,t:0,a:g.position.clone()})};
RP.fxHook=(n,a)=>{ebeneFx(n,a);if(n==='maulwurf'){MW[a].w=1;const g=kirsche(5,scene),q=RP.CFG.mitte.K[a];g.position.set(q.x,26,q.y);faellt.push({g,t:0,a:g.position.clone()});B.blitz('#ffd0a0',q.x,q.y,100,1.5,.35)}if(n==='kitzel'){kitz=1;ruck=1;ig.dreh=1;wirf()}else if(n==='wach'){B.show('hoch',1.8);for(let i=0;i<3;i++)setTimeout(wirf,i*120)}else if(n==='friss'){friss=2.4;B.show('blitz',2)}else if(n==='spuck'){spuck=1;ruck=1}};
// ---------- Maulwurf in der Tischmitte ----------
const MW=[];function maulwurf(){const fell=std({color:0x8d7b9c,roughness:.7}),rosa=std({color:0xff9fa8,roughness:.4}),sw=std({color:0x14101a,roughness:.1,envMapIntensity:1.5}),erde=std({vertexColors:true,roughness:.95});B.belicht(fell,.6);B.belicht(erde,.5);
 for(const k of RP.CFG.mitte.K){const g=new T.Group(),h=new T.Group(),m=new T.Group();g.add(h,m);g.position.set(k.x,0,k.y);scene.add(g);
  // aufgeworfener Hügel mit Grasbüscheln am Rand
  const p=[];for(let i=0;i<=14;i++){const u=i/14;p.push([4+u*18,9*Math.pow(Math.cos(u*PI/2),1.1)+(u<.35?-5*(1-u/.35):0)])}const hg=dreh(p,30),q=hg.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),z=q.getZ(i),a=Math.atan2(z,x);q.setY(i,q.getY(i)*(1+.22*Math.sin(a*5)+.16*Math.sin(a*9+x)))}hg.computeVertexNormals();netz(farbe(hg,(c,x,y)=>c.set('#4a2c18').lerp(col('#9a6a40'),cl(y/9,0,1))),erde,{in:h});
  for(let i=0;i<11;i++){const a=i*2.4,r=15+(i%3)*3,b=new T.IcosahedronGeometry(1.8+(i%3)*.7,1);b.translate(Math.cos(a)*r,2.4,Math.sin(a)*r);netz(farbe(index(b),i%2?'#6b4326':'#8a5c36'),erde,{in:h})}
  // Körper, Schnauze, Pfoten, Brille gegen die Sonne
  const l=netz(new T.CapsuleGeometry(11,15,10,24),fell,{in:m});l.position.y=2;const k2=new T.Group();k2.position.y=15;k2.rotation.x=-.75;m.add(k2);const s=netz(new T.SphereGeometry(6.6,18,14),fell,{in:k2});s.position.set(0,-2,9);s.scale.set(1.05,.85,1.1);const n=netz(new T.SphereGeometry(3.5,16,12),rosa,{in:k2});n.position.set(0,-.6,15.6);n.scale.set(1.2,.9,.8);
  for(const e of[-1,1]){const a=netz(new T.SphereGeometry(3.7,16,12),sw,{in:k2});a.position.set(e*4.7,4.2,9.4);a.scale.z=.5;netz(new T.TorusGeometry(3.9,.8,8,22),M.gold,{in:k2}).position.set(e*4.7,4.2,9.8);const pf=netz(new T.SphereGeometry(4.2,14,10),rosa,{in:m});pf.position.set(e*11,7,9);pf.scale.set(1,.55,1.3);for(let i=-1;i<2;i++){const c=netz(new T.SphereGeometry(1.2,8,6),rosa,{in:m});c.position.set(e*11+i*2.6,6.6,14.4)}}
  const zz=netz(new T.RoundedBoxGeometry(4.4,3.4,1,2,.4),std({color:0xffffff,roughness:.3}),{in:k2});zz.position.set(0,-6,13.4);const ks=kirsche(4.4,m);ks.position.set(12,13,12);
  g.visible=false;MW.push({g,h,m,ks,k,a:0,b:0,w:0})}}
function maulwurfBild(dt){const M=RP.mitte,t=B.uhr;MW.forEach((q,i)=>{const da=M.an&&M.da&&M.w===i,huegel=M.an&&M.w>=0&&(da||q.a>.02||q.w>0);q.a=mix(q.a,da?1:0,Math.min(1,dt*(da?11:16)));if(q.a<.01)q.a=0;q.b=mix(q.b,huegel?1:0,Math.min(1,dt*(huegel?14:5)));q.w=Math.max(0,q.w-dt*1.4);q.g.visible=q.b>.02;if(!q.g.visible)return;
  q.g.scale.setScalar(1.42);q.h.scale.set(q.b,Math.max(.01,q.b),q.b);q.m.visible=q.a>.02;q.m.position.y=-34+34*q.a+Math.abs(Math.sin(t*6))*1.6*q.a;q.m.rotation.y=.35*Math.sin(t*2.6+i);q.m.rotation.z=.08*Math.sin(t*5);q.ks.visible=!q.w;
  if(da){B.strahl('#ffeccb',q.k.x,78,q.k.y+34,150,3.4);licht('#ffc070',q.k.x,1.5,q.k.y,42,.3+.12*Math.sin(t*7),true)}})}

// ---------- Baumhaus: Zwischenebene über der Krone. Was hier von den Ästen fällt, landet unten im Korb ----------
const OB=TB.oben,BH={ki:[],gl:0};
function ebeneBau(){const h=OB.h,P=OB.rand,LO=OB.loch,borke=(c,x,y,z)=>c.set('#6b3f22').lerp(col('#b07a45'),.5+.5*Math.sin(x*.5+z*.6+y*1.3));
 const um=[...P,[240,150],[136,150]],s=new T.Shape();um.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));s.lineTo(um[0][0],um[0][1]);{const l=new T.Shape();for(let i=0;i<=28;i++){const a=-i/28*TAU,x=LO.x+LO.r*Math.cos(a),y=LO.y+LO.r*Math.sin(a);i?l.lineTo(x,y):l.moveTo(x,y)}s.holes.push(l)}
 const g=new T.ShapeGeometry(s),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getY(i);u.setXY(i,(x-80)/216,1-(z-38)/112);p.setXYZ(i,x,h,z)}for(let I=g.index,i=0;i<I.count;i+=3){const a=I.getX(i);I.setX(i,I.getX(i+1));I.setX(i+1,a)}g.computeVertexNormals();
 const t=B.schild(216,112,(q,w,H)=>{for(let i=0;i<9;i++){const y=i*12.6;q.fillStyle=i%2?'rgba(214,150,92,.5)':'rgba(190,124,70,.54)';q.fillRect(0,y,w,11.6);q.strokeStyle='rgba(90,48,20,.35)';q.lineWidth=.7;q.beginPath();q.moveTo(0,y+4+i%3);q.bezierCurveTo(70,y+7,140,y+2,w,y+6);q.stroke()}for(const x of[0,w-16]){q.fillStyle='rgba(150,92,48,.9)';q.fillRect(x,0,16,H)}},4);
 BH.m=std({map:t.t,transparent:true,roughness:.45,depthWrite:false,side:T.DoubleSide,emissiveMap:t.t,emissive:0xffd8a0,emissiveIntensity:.12});B.belicht(BH.m,.5,160);netz(g,BH.m,{wirf:false}).renderOrder=2;
 // Geländer aus krummen Ästen, Laub an den Ecken
 const W=[[136,150],...P,[240,150]],R=[];for(let i=0;i<W.length-1;i++)for(let j=0;j<8;j++){const v=j/8;R.push([mix(W[i][0],W[i+1][0],v),h+3+1.2*Math.sin(i*3+j*1.3),mix(W[i][1],W[i+1][1],v)])}R.push([240,h+3,150]);rein(M.matt,rohr(R,4.2,10),borke);rein(M.matt,rohr(R.map((q,i)=>[q[0],q[1]+7+.8*Math.sin(i*1.9),q[2]]),2.2,8),borke);
 for(const[x,z,r]of[[80,132,8],[78,72,10],[112,36,9],[264,36,9],[298,72,10],[296,132,8]]){B.hebe=h;K.busch(x,z,r,'#1f6a30','#7cc84a',8);B.hebe=0}
 // Äste, die das Haus am Baum halten, und die kleine Hütte dahinter
 for(const s of[-1,1])rein(M.matt,rohr([[205,40,232],[205+s*26,52,190],[188+s*62,h-3,146]],q=>7-3*q,10),borke);
 rein(M.lack,at(new T.RoundedBoxGeometry(46,20,12,2,1.4),188,h+10,26),(c,x)=>c.set(Math.floor(x/6)%2?'#e9c08a':'#d9a868'));const dg=new T.CylinderGeometry(.5,17,16,4,1);dg.rotateY(PI/4);dg.scale(2.5,1,.95);rein(M.lack,at(dg,188,h+27,26),(c,x,y)=>c.set(Math.floor(y/4)%2?'#e0243f':'#b81830'));
 BH.fe=std({color:0xffe0a0,emissive:0xffb040,emissiveIntensity:.5});for(const x of[-13,13])netz(new T.RoundedBoxGeometry(9,9,1.4,2,.6),BH.fe,{wirf:false}).position.set(188+x,h+12,32.6);
 // Kirschen als Ziele
 OB.kreise.forEach(k=>{const q=new T.Group(),i=kirsche(9,q);i.rotation.y=k.k*1.7;q.position.set(k.x,h+9,k.y);scene.add(q);BH.ki.push({q,k,s:1,w:0})});
 const kl=std({color:0xa8642e,roughness:.5});B.belicht(kl,.6);K.klappe(h,kl);K.rinne(.17,.93);const ast=std({color:0x9a6436,roughness:.65});B.belicht(ast,.6);K.auffahrt({name:'BAUMHAUS',breit:66,bis:.62,holz:ast,tor:[80,97,23,45],schild:['#fff4d8','#a8182e']});K.wege([188,176],M.gold)}
K.obenRuhe('#fff0b8','Jetzt die oberen Flipper','Gleich der linke Flipper');
function ebeneFx(n,a){if(n==='kirsche'){BH.ki[a].w=1;wirf();B.blitz('#ff6f8f',OB.kreise[a].x,OB.kreise[a].y,110,1.4,.35)}else if(n==='oben')B.show('hoch',1.6)}
function ebeneBild(dt,G){const t=B.uhr,da=K.obenDa();K.wegeBild(G,'#b8ff8a','#9fe8ff');K.klappeBild(dt,G,da);BH.gl=mix(BH.gl,da?1:0,Math.min(1,dt*5));BH.m.emissiveIntensity=.12+.3*BH.gl;BH.fe.emissiveIntensity=.5+BH.gl;
 for(const q of BH.ki){const an=q.k.on&&!G.ob.luk;q.s=mix(q.s,an?1:0,Math.min(1,dt*(an?4:14)));q.w=Math.max(0,q.w-dt*3);q.q.scale.setScalar(Math.max(.01,q.s*(1+.25*q.w)));q.q.visible=q.s>.03;q.q.rotation.z=.12*Math.sin(t*1.7+q.k.k);if(da&&an)licht('#ff5a78',q.k.x,OB.h+1.5,q.k.y+3,24,.4+.15*Math.sin(t*4+q.k.k),true)}
 if(da)B.strahl('#fff0c0',188,OB.h+70,100,170,.9)}
B.bild=(dt,G)=>{const t=B.uhr;B.dunkel=mix(B.dunkel,friss>0?.6:K.dunkelOben(),Math.min(1,dt*4));K.zieleBild(dt,G);ebeneBild(dt,G);maulwurfBild(dt);K.schildBild(G);treib(dt);
 blueten.forEach((q,i)=>{const b=q.b,f=b.flash;q.g.position.set(b.x,0,b.y);const s=1+f*.2+.02*Math.sin(t*2+i);q.k.scale.set(s,1-f*.3,s);q.k.rotation.y=.12*Math.sin(t*.9+i*2)+f*.5;q.pm.emissiveIntensity=.12+f*1.8;q.cm.emissiveIntensity=.5+f*2.5;licht('#ff8fc8',b.x,1.2,b.y,b.r*2.2,.25,true);if(f>.02){licht('#ffb0d8',b.x,1.4,b.y,105,f*.7,true);B.strahl('#ff8fd0',b.x,30,b.y,150,f*3)}});
 kitz=Math.max(0,kitz-dt*1.1);ruck=Math.max(0,ruck-dt*2.4);friss=Math.max(0,friss-dt);spuck=Math.max(0,spuck-dt*1.5);
 // Baum wiegt sich, ein Treffer schüttelt ihn
 krone.rotation.set(.02*Math.sin(t*1.1)+ruck*.07*Math.sin(t*31),0,.025*Math.sin(t*.8)+ruck*.09*Math.sin(t*27));for(const q of kirschen)q.q.rotation.z=.15*Math.sin(t*2+q.p)+ruck*.6*Math.sin(t*22+q.p);
 // Igel
 const e=S.extra&&S.extra[0],frei=!e||!e.on,zx=frei?165:e.x,zz=frei?300:TB.krake.y,alt=ig.x;ig.x=mix(ig.x,zx,Math.min(1,dt*(frei?6:14)));ig.z=mix(ig.z??zz,zz,Math.min(1,dt*6));ig.dreh=Math.max(0,ig.dreh-dt*1.7);const vx=(ig.x-alt)/Math.max(dt,.001),lauf=Math.min(1,Math.abs(vx)/24),d=ig.dreh,hu=Math.abs(Math.sin(t*9))*2.2*lauf*(d>0?0:1)+(d>0?Math.sin(d*PI)*16:0)+(G.mb?Math.abs(Math.sin(t*7))*5:0);
 ig.g.position.set(ig.x,31+hu,ig.z);const sc=frei?1.02:1.24,q=ruck*.12*Math.sin(t*26);ig.k.scale.set(sc*(1+q),sc*(1-q),sc*(1+q));ig.r.rotation.x=-(1-Math.pow(1-d,2))*TAU*(d>0?1:0);{const z=cl(((B.neigung||.5)-.6)/.5,0,1);ig.k.rotation.x=mix(-.72,-.22,z);ig.korb.position.y=mix(-14,-19,z)}ig.k.rotation.z=.07*Math.sin(t*9)*lauf-cl(vx/220,-.2,.2);ig.k.rotation.y=cl(vx/60,-.45,.45);
 for(const s of[-1,1])ig.r.userData['f'+s].position.z=9+3*lauf*Math.sin(t*9+(s>0?PI:0));
 const lach=G.mb||kitz>.05&&d<=.35,stau=G.lock||friss>0;ig.m0.visible=!lach&&!stau;ig.m1.visible=lach||stau;ig.m1.scale.set(stau?.7:1,stau?1.05:1,1);const b=K.ziel(ig.x,ig.z),dx=cl((b.x-ig.x)/150,-1,1),dy=cl((ig.z-b.y)/150,-1,1);ig.lx=mix(ig.lx||0,dx,Math.min(1,dt*7));ig.ly=mix(ig.ly||0,dy,Math.min(1,dt*7));ig.bl-=dt;let zu=ig.bl<.16?Math.sin(cl(ig.bl/.16,0,1)*PI):0;if(ig.bl<=0)ig.bl=1.8+Math.random()*3;if(lach&&!stau)zu=.9;
 ig.aug.forEach(a=>a.userData.blick(ig.lx,ig.ly,zu,stau?-1.05:-.75));ig.br.forEach((a,i)=>{a.position.y=11.4+(stau?2.4:lach?1.4:0);a.rotation.z=(i?-1:1)*(stau?.12:lach?-.1:.02)});
 const soll=RP.RU.held[0]+RP.RU.held[1]*Math.min(2,G.mbN||0),n=G.lock||G.mb?8:Math.min(8,Math.round((G.weckN||0)/soll*8));ig.inh.forEach((q,i)=>q.visible=i<n);
 for(let i=faellt.length-1;i>=0;i--){const f=faellt[i];f.t+=dt*1.9;if(f.t>=1){scene.remove(f.g);faellt.splice(i,1);continue}const u=f.t;f.g.position.set(mix(f.a.x,ig.x,u),mix(f.a.y,32,u*u)+Math.sin(u*PI)*16,mix(f.a.z,ig.z+18,u));f.g.rotation.z=u*9}
 // Vogelhaus, Rad, Kanne, Hecken
 const w=G.lose||G.zelt&&!G.mode;vogel.position.z=mix(vogel.position.z,w?252:240,Math.min(1,dt*6));vogel.rotation.set(-.35+(w?.1*Math.sin(t*9):0),w?.4*Math.sin(t*2.2):0,0);if(w)licht('#ffd76a',347,42,254,40,.3+.2*Math.sin(t*4));
 const fb=S.balls.some(b=>b.st==='ride'&&b.ramp&&b.ramp.id==='B'),fa=S.balls.some(b=>b.st==='ride'&&b.ramp&&b.ramp.id==='A');rad.v=mix(rad.v||.5,fb?9:.6,Math.min(1,dt*(fb?6:1.2)));rad.children.forEach(()=>0);rad.w=(rad.w||0)+dt*rad.v;rad.rotation.set(-.62,-.35,0);rad.rotateZ(-rad.w);kanne.rotation.z=mix(kanne.rotation.z,fa?-.7:-.08+.03*Math.sin(t*1.6),Math.min(1,dt*7));
 if(fa&&Math.random()<.6)licht('#9fe8ff',62+Math.random()*8,18+Math.random()*22,-74+Math.random()*14,4,.9);
 hecke.forEach((h,i)=>{const z=G.kick[i]?1:.12,s=h.s=mix(h.s??z,z,Math.min(1,dt*3));h.scale.set(s,s*(1+.04*Math.sin(t*2+i)),s)});
 B.strahl('#fff0c8',ig.x,95,ig.z+40,150,(G.lock?1.5:.9)+ruck);if(G.lock||G.sup)licht('#ffd23f',205,3,300,58,.5+.35*Math.sin(t*9),true);if(G.mb)licht('#ff9ac0',205,3,300,110,.3+.1*Math.sin(t*10),true)};
})();
