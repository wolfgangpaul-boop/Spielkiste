// Goblin-Bergwerk: das Dorf. Ein eigener Ort von schräg oben: vorne der Platz mit den Hütten, dahinter die Berge mit ihren Mineneingängen.
// Das Dorf ist zugleich die Kartenauswahl. Was wo steht, sagen PLATZ, BERG und GLEIS. Der Boden ist ein gemaltes Bild, alles andere sind Modelle.
(function(){
'use strict';
window.BergDorf=function(q){
// Gegend 0: Tannental mit Kupfer-, Frost- und Glutberg. Gegend 1: Zauberwald mit Pilz-, Kristall- und Sturmberg. Gleiche Plätze, andere Farben und Bäume
const REG=q.reg||0,NR=n=>n+3*REG,gr=c=>REG?({'#7f9c3c':'#5f9a86','#8dab45':'#70ac96','#718e35':'#528a78','#87a440':'#68a48e','#5f7d2e':'#3f7264','#5c7a29':'#3f7a6a','#b0c95e':'#a6dcc4','#5d7a3a':'#3f7264','#55702c':'#3f7264','#3f3a2c':'#33384a'})[c]||c:c,wf=(a,b)=>REG?b:a;
const{T,M,F,U,rand,flach,drache,Viele,geo,hash,kl,sonne,goblin,lore,gem}=q,PI=Math.PI,sz=new T.Scene(),cam=new T.PerspectiveCamera(26,1,1,160),NEIG=.74,B=()=>new M.Bau();
sz.background=new T.Color(wf(0x7f9c3c,0x5f9a86));{const s=sonne.clone();s.position.set(-5,9,7);sz.add(s,new T.HemisphereLight(0xe6e8ff,0x8f8050,1.5))}
let zf=90210;const Z=()=>{zf=zf*16807%2147483647;return zf/2147483647};
const HO=0x9a6236,HD=0x6b4125,HH=0xc58a4e,FELL=0xc9a36c,FELLD=0xa67c48,KNO=0xeadfc2,EIS=0x4d5260,EISH=0x777d8f,ROT=0xb8402c,LILA=0x6f449f,ST=0xa39a8c,SD=0x7b736c,GLUT=0xff9a2a,GOLD=0xffc93c;
const PLATZ={taverne:[-2.85,1.5,.0172],schmelze:[2.95,1.9,.0172],runen:[3.05,-2.7,.0165],bier:[-2.85,8.3,.0168],schmied:[2.9,8.4,.0168],huette:[-2.9,12.5,.0166],schatz:[2.95,12.6,.0168],hort:[-2.85,-2.5,.0170]},FEUER=[-.15,3.15];
const BERG=[{x:-2.9,z:-8.6,r:2.5,h:3.8},{x:2.9,z:-11.7,r:2.6,h:4.5},{x:-2.3,z:-17.4,r:2.8,h:4.5}];
const tor=b=>[b.x,.45,b.z+b.r*.98];

// ---------- Wege und Gleise ----------
const glatt=(P,n)=>{const o=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let k=0;k<n;k++){const t=k/n,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([f(0),f(1)])}}o.push(P[P.length-1]);return o};
const ENDE=[[.42,-3.6],[.42,-2.6],[.38,-1.2],[.8,.5],[1.75,1.5]],STAMM=glatt(ENDE,12),GLEIS=[[[-2.9,-6.7],[-2.75,-5.6],[-1.3,-5.0],[.1,-4.6]],[[2.9,-9.6],[2.75,-8.3],[1.3,-6.5],[.5,-4.9]],[[-2.3,-15.2],[-2.1,-14],[-.35,-12.3],[.12,-9],[.36,-5.6]]].map(P=>{const o=glatt([...P,ENDE[0],ENDE[1]],14);return[...o.slice(0,-15),...STAMM]});
const lauf=L=>{const s=[0];for(let i=1;i<L.length;i++)s.push(s[i-1]+Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]));return{L,s,g:s[s.length-1]}},GL=GLEIS.map(lauf);
// Ort und Richtung nach u Metern, um v zur Seite versetzt
const bei=(G,u,v)=>{u=kl(u,0,G.g-.001);let i=1;while(G.s[i]<u)i++;const a=G.L[i-1],b=G.L[i],l=G.s[i]-G.s[i-1]||1,t=(u-G.s[i-1])/l,dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l;return[a[0]+(b[0]-a[0])*t-dz*(v||0),a[1]+(b[1]-a[1])*t+dx*(v||0),dx,dz]};
const PFADE=[...GLEIS,glatt([[1.75,1.5],[.3,.9],[-1.5,1.1],[-2.4,2.9]],10),glatt([[.4,-1.6],[1.8,-1.3],[3.0,-1.5]],10),glatt([[.35,-1.3],[-.8,-1.1],[-1.8,-1.3]],10),glatt([[-.1,1],[-.1,6],[-.05,11],[-.1,17]],10),...[[-2.75,9.6],[2.8,9.7],[-2.8,13.8],[2.85,13.9]].map(([x,z])=>glatt([[-.05,z+.25],[x*.5,z+.2],[x,z]],8)),glatt([[-.1,3.2],[2,3.2],[2.9,3.1]],8),glatt([[-.1,3.2],[-1.8,3.3],[-2.6,3]],8)];
const abst=(x,z)=>{let m=9;for(const L of PFADE)for(const p of L)m=Math.min(m,Math.hypot(p[0]-x,p[1]-z));return m};

// ---------- Boden: ein gemaltes Bild ----------
{const q_=60,X0=14,Z0=24,c=document.createElement('canvas');c.width=28*q_;c.height=46*q_;const g=c.getContext('2d');g.setTransform(q_,0,0,q_,X0*q_,Z0*q_);g.fillStyle=gr('#7f9c3c');g.fillRect(-X0,-Z0,28,46);g.lineCap=g.lineJoin='round';
 const fleck=(x,z,r,f,rand_)=>{g.beginPath();for(let i=0;i<=26;i++){const a=i/26*PI*2,w=r*(.84+.13*Math.sin(a*3+x*5)+.08*Math.sin(a*5+z*3)+.05*Math.sin(a*9+x));g.lineTo(x+Math.cos(a)*w,z+Math.sin(a)*w*.8)}g.closePath();if(rand_){g.strokeStyle=rand_;g.lineWidth=.1;g.stroke()}g.fillStyle=f;g.fill()};
 for(let i=0;i<160;i++)fleck((Z()-.5)*28,-24+Z()*46,.6+Z()*1.3,[gr('#8dab45'),gr('#718e35'),gr('#87a440')][i%3]);
 // Schnee, Asche und Kupfererde rund um die Berge
 const[k,s,a]=BERG;fleck(s.x+.2,s.z+.5,4.5,wf('#dfe9ef','#c9b2dc'),gr('#5d7a3a'));fleck(s.x-.4,s.z+.9,3.6,wf('#f3f8fb','#dcc8ea'));for(let i=0;i<14;i++)fleck(s.x+(Z()-.5)*7,s.z+2.6+Z()*1.9,.16+Z()*.3,wf('#eef5f9','#dcc8ea'),gr('#5d7a3a'));
 fleck(a.x,a.z+.5,4.6,wf('#6d5a4c','#66708a'),gr('#3f3a2c'));fleck(a.x-.2,a.z+.8,3.7,wf('#5b4840','#566078'));for(let i=0;i<12;i++)fleck(a.x+(Z()-.5)*7,a.z+2.5+Z()*1.6,.15+Z()*.3,wf('#5b4840','#566078'));
 fleck(k.x,k.z+.4,3.7,wf('#a9814a','#7a8a4e'),gr('#55702c'));fleck(k.x-.1,k.z+.7,3.1,wf('#b98f56','#8a9a5a'));
 // Wege: erst alle Ränder, dann alle Flächen, so laufen sie sauber zusammen
 const zug=(b,f,d)=>{g.strokeStyle=g.fillStyle=f;g.lineWidth=b;for(const L of PFADE){g.beginPath();L.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0]+d,p[1]+d));g.stroke()}g.beginPath();g.ellipse(.0+d,1.7+d,1.75+b/2-.6,2.3+b/2-.6,0,0,7);g.fill();for(const[x,z,r]of[[-2.85,2.5,1.0],[2.95,2.75,1.0],[-2.8,-1.9,1.25],[3.05,-1.9,.7],[-2.8,9.3,1.15],[2.85,9.4,1.15],[-2.85,13.5,1.2],[2.9,13.6,1.15],[-.05,10.6,.95]]){g.beginPath();g.ellipse(x+d,z+d,r+b/2-.5,r*.6+b/2-.5,0,0,7);g.fill()}};
 zug(1.62,gr('#5f7d2e'),.05);zug(1.5,'#2c1a14',0);zug(1.4,'#7d5430',0);zug(1.2,'#a87a48',-.02);
 for(let i=0;i<230;i++){const L=PFADE[i%PFADE.length],p=L[Z()*L.length|0];fleck(p[0]+(Z()-.5)*.9,p[1]+(Z()-.5)*.9,.07+Z()*.16,['#97693b','#b98a55','#8d6238'][i%3])}
 for(let i=0;i<46;i++){const x=(Z()-.5)*2.9,z=1.7+(Z()-.5)*4;fleck(x,z,.1+Z()*.24,['#97693b','#b98a55'][i%2])}
 // Pfützen
 for(const[x,z,r]of[[-1.25,-.35,.34],[1.35,3.75,.3],[-.75,-3.1,.24]]){fleck(x,z,r+.07,'#5f4226');fleck(x,z,r,'#6d8c93');fleck(x-.05,z-.04,r*.55,'#9dbcc0')}
 // Gleise: Schwellen und Schienen, hin und zurück nebeneinander
 for(const f of[0,1])for(const G of GL)for(const v of[-.27,.27]){if(!f){for(let u=.05;u<G.g-.1;u+=.27){const[x,z,dx,dz]=bei(G,u,v);for(const[b,l,c_]of[[.13,.23,'#2c1a14'],[.075,.2,'#6e4526']]){g.strokeStyle=c_;g.lineWidth=b;g.beginPath();g.moveTo(x-dz*l,z+dx*l);g.lineTo(x+dz*l,z-dx*l);g.stroke()}}}else for(const[b,c_]of[[.09,'#1f171c'],[.045,'#a5adbd']])for(const h of[-.11,.11]){g.strokeStyle=c_;g.lineWidth=b;g.beginPath();for(let u=0;u<=G.g;u+=.12){const p=bei(G,u,v+h);g.lineTo(p[0],p[1])}g.stroke()}}
 // Gras, Steinchen, Blumen
 const frei=(x,z)=>abst(x,z)>.95&&Math.hypot(x,(z-1.7)*.75)>2.1;
 for(let i=0;i<760;i++){const x=(Z()-.5)*27,z=-23+Z()*44;if(!frei(x,z)||BERG.some((b,n)=>Math.hypot(x-b.x,z-b.z-.5)<(n?4.4:3.4)))continue;g.strokeStyle=i%3?gr('#5c7a29'):gr('#b0c95e');g.lineWidth=.04;g.beginPath();for(const k of[-1,0,1]){g.moveTo(x+k*.05,z);g.lineTo(x+k*.13,z-.19+Math.abs(k)*.04)}g.stroke();if(i%9===0){g.fillStyle=['#fff3cf','#ffd04a','#e58a4a'][i%3];for(let k=0;k<5;k++){g.beginPath();g.arc(x+.25+Math.cos(k*1.26)*.055,z+Math.sin(k*1.26)*.05,.038,0,7);g.fill()}}}
 for(let i=0;i<90;i++){const L=PFADE[i%PFADE.length],p=L[Z()*L.length|0],s=Z()<.5?-1:1,x=p[0]+s*(.62+Z()*.2),z=p[1]+(Z()-.5)*.4,r=.05+Z()*.07;g.fillStyle='#2c1a14';g.beginPath();g.ellipse(x,z,r+.03,r*.75+.03,0,0,7);g.fill();g.fillStyle='#a39a8c';g.beginPath();g.ellipse(x,z,r,r*.75,0,0,7);g.fill()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(28,46),new T.MeshBasicMaterial({map:t}));m.rotation.x=-PI/2;m.position.set(0,0,-1);sz.add(m);const r=new T.Mesh(new T.PlaneGeometry(200,160),new T.MeshBasicMaterial({color:wf(0x7f9c3c,0x5f9a86)}));r.rotation.x=-PI/2;r.position.y=-.03;sz.add(r)}
// Schatten: flache dunkle Scheiben, die Sonne steht links vorn
const SCH=new Viele((()=>{const g=new T.CircleGeometry(1,20);g.rotateX(-PI/2);return g})(),420,{in:sz,mat:new T.MeshBasicMaterial({color:0x1d1c10,transparent:true,opacity:.36,depthWrite:false}),kont:false}),sO=new T.Object3D();SCH.m.renderOrder=1;
const schatten=(x,z,a,b)=>{sO.position.set(x+a*.28,.014,z-b*.22);sO.scale.set(a,1,b);sO.updateMatrix();SCH.mat(sO.matrix)};const FEST=[];

// ---------- Berge ----------
const LAGEN=[[0x6b5138,0x86613f,0xa27a4e,0xc09a68],[0x6d86a0,0x8ba6bd,0xaac3d5,0xffffff],[0x3f302f,0x5a403f,0x6f4a42,0x8f5140],[0x4c5638,0x6a7848,0x86965a,0xa4b86c],[0x6a5488,0x8a70ac,0xa88ecc,0xe4d0f6],[0x434a60,0x5a6480,0x7480a0,0xa2aec8]];
function gipfel(b,n,x0,z0,r,h,sa){const g0=new T.ConeGeometry(r,h,10,7),p=g0.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=j=>hash(Math.round(x)+j*17+sa,Math.round(y)*3+Math.round(z)*7+n*99)-.5,o=.5-y/h,ab=o>.02?1+.22*Math.sin(o*13+sa):1;p.setXYZ(i,x*(ab+k(1)*.26),y+k(2)*h*.07*(o<.98?1:0),z*(ab+k(3)*.26))}
 const g=g0.toNonIndexed(),P=g.attributes.position,L=[[],[],[],[]];for(let i=0;i<P.count;i+=3){const y=(P.getY(i)+P.getY(i+1)+P.getY(i+2))/3/h+.5+(hash(i,n+sa)-.5)*.10,k=y<.16?0:y<(n===1?.40:.48)?1:y<(n===1?.56:.78)?2:3;for(let j=0;j<3;j++)L[k].push(P.getX(i+j)+x0,P.getY(i+j)+h/2,P.getZ(i+j)+z0)}
 L.forEach((A,k)=>{if(!A.length)return;const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(A,3));e.computeVertexNormals();b.add(e,LAGEN[NR(n)][k],0,0,0,{v:.12})})}
const adern=(b,k,x,y,z,s,o)=>{for(const g of gem[k].l){const e=g.clone();e.scale(s,s,s);if(o)e.rotateZ(o);e.translate(x,y,z);b.l.push(e)}};
BERG.forEach((G,n)=>{const b=B(),r=G.r/U,h=G.h/U;gipfel(b,n,0,-r*.05,r*.92,h,3);gipfel(b,n,-r*.60,r*.12,r*.56,h*.56,11);gipfel(b,n,r*.62,r*.05,r*.54,h*.66,23);
 const z=r*.80,FE=LAGEN[NR(n)];b.box(104,72,46,FE[1],0,0,z-24,{r:14});b.add(flach(new T.DodecahedronGeometry(34)),FE[2],-46,46,z-22,{v:.2});b.add(flach(new T.DodecahedronGeometry(30)),FE[1],48,40,z-20,{v:.2});b.add(flach(new T.DodecahedronGeometry(28)),FE[2],4,76,z-26,{v:.2,sx:1.5});
 // Eingang: Balken, Schädel, Laternen, Licht aus der Tiefe
 b.box(50,54,8,0x140b10,0,0,z,{r:3});b.box(34,30,3,0x3a1c12,0,0,z+3.5,{r:4,v:0});for(const s of[-1,1]){b.box(11,64,14,HD,s*29,0,z+5,{r:2,rz:s*.06});b.box(8,20,8,HO,s*24,44,z+6,{r:1,rz:s*.8});b.box(3,12,3,EIS,s*42,46,z+12,{r:.5});b.box(10,13,10,0xffc94a,s*42,32,z+13,{glut:1,r:2});b.add(new T.ConeGeometry(8,6,4),EIS,s*42,48,z+13,{ry:PI/4})}b.box(88,14,18,HO,0,60,z+6,{r:2.5,rz:.03});b.box(74,8,16,HD,2,73,z+4,{r:2,rz:-.04});
 b.kugel(11,KNO,0,80,z+15,{n:10,sy:.9});b.box(12,8,8,KNO,0,65,z+18,{r:2});for(const s of[-1,1]){b.kugel(3.3,0x241620,s*4.4,80,z+24.5,{n:7});b.add(new T.ConeGeometry(4,19,7),KNO,s*15,88,z+14,{rz:-s*.95})}
 // Erz am Fuß und an den Hängen
 if(!REG)[[-66,10,z+4,1.7],[60,8,z+8,1.45],[-r*.44,h*.27,r*.56,1.6],[r*.50,h*.23,r*.54,1.45],[-r*.05,h*.45,r*.42,1.2]].forEach(([x,y,z_,s])=>{if(n)for(const q_ of[-1,1,0])b.add(flach(new T.ConeGeometry(7.5*s,(36-Math.abs(q_)*11)*s,5)),(n===1?[0x5fc0e6,0xc8f6ff,0x8fe4f6]:[0xd8322e,0xff8a5a,0xff5a3c])[q_+1],x+q_*9*s,y+5*s,z_+(q_?0:3),{rz:-q_*.45,rx:.2,v:.35});else adern(b,'k',x,y,z_,s*1.05)});
 else if(n===0)for(const[x,y,z_,m]of[[-74,2,z+10,1.5],[70,2,z+14,1.25],[-r*.52,h*.24,r*.62,1.7],[r*.50,h*.24,r*.58,1.5],[-r*.05,h*.46,r*.46,1.3],[r*.22,h*.62,r*.2,1.05]]){b.zyl(7*m,5*m,30*m,0xf4e8cc,x,y,z_,{n:9});b.add(new T.SphereGeometry(22*m,13,7,0,PI*2,0,PI/2),[0xe0503c,0x35c0b4,0xf0a030][Math.abs(x|0)%3],x,y+28*m,z_,{sy:.8,v:.25});for(let k=0;k<5;k++){const a=k*1.26+x;b.kugel(3.6*m,0xfff6de,x+Math.sin(a)*13*m,y+39*m,z_+Math.cos(a)*13*m,{n:7})}}
 else if(n===1)for(const[x,y,z_,m,c]of[[-72,0,z+6,2.1,0],[66,0,z+10,1.8,1],[-r*.52,h*.22,r*.58,2.5,2],[r*.54,h*.22,r*.54,2.3,0],[-r*.02,h*.44,r*.42,2.1,1],[-r*.3,h*.55,r*.12,1.7,2]])for(const k of[-1,1,0])b.add(flach(new T.CylinderGeometry(1.5*m,8*m,(40-Math.abs(k)*13)*m,6)),[[0xff7fb8,0xffb0d4,0xff98c6],[0xffd84a,0xfff0a0,0xffe478],[0x5ae0e8,0xb8fbff,0x86ecf4]][c][k+1],x+k*10*m,y+12*m,z_+(k?0:4),{rz:-k*.42,rx:.14,v:.3});
 else{for(const[x,y,z_,m]of[[-68,8,z+4,1.5],[62,6,z+8,1.35],[-r*.44,h*.27,r*.56,1.5],[r*.50,h*.23,r*.54,1.4]])for(const k of[-1,1,0])b.add(flach(new T.ConeGeometry(7*m,(34-Math.abs(k)*11)*m,4)),[0xffe23a,0xf0bc1c,0xfff08a][k+1],x+k*9*m,y+5*m,z_+(k?0:3),{rz:-k*.45,rx:.2,v:.3});
  // Gewitterwolke mit Blitz über dem Gipfel
  for(const[x,y,q_,c]of[[-46,0,30,0x59607c],[-12,8,40,0x6b7392],[30,4,36,0x5f6784],[60,-3,25,0x525a76],[8,-8,30,0x4c5470]])b.kugel(q_,c,x,h*1.0+y,r*.16,{n:14,sy:.72,v:.15});for(const[x,y,l,a]of[[10,-34,30,.35],[2,-52,26,-.5],[10,-72,30,.35]])b.box(8,l,7,0xffe23a,x,h*1.0+y,r*.42,{r:1,rz:a,v:0})}
 if(n===2&&!REG){// Lava läuft aus dem Krater
  b.add(new T.CylinderGeometry(r*.17,r*.12,14,9),0xffb52a,0,h*.90,-r*.05,{v:0});for(const[a,l]of[[.35,.62],[-.75,.42],[1.25,.36]])for(let i=0;i<7;i++){const t=.11+i/7*l*.82,w=r*.92*t*1.05;b.add(flach(new T.IcosahedronGeometry(13-i*.9)),i%2?0xff7a1e:0xffa52a,Math.sin(a+Math.sin(i*2)*.07)*w,h*(1-t),Math.cos(a)*w-r*.05,{v:0,sy:1.5})}}
 for(let i=0;i<11;i++){const a=(i<5?-.5-i*.42:.5+(i-5)*.42)+hash(i,n)*.2,e=r*(1.0+hash(i,n+4)*.12);b.add(flach(new T.DodecahedronGeometry(11+hash(i,n+5)*15)),FE[i%3],Math.sin(a)*e,5,Math.cos(a)*e*.95,{v:.3,ry:i})}
 const m=rand(b.fertig());m.scale.setScalar(U);m.position.set(G.x,-.02,G.z);sz.add(m);FEST.push([G.x+.5,G.z+.2,G.r*1.12,G.r*.95])});

// ---------- Hütten: krumm, geflickt, aus Brettern, Fellen und Knochen ----------
// Bretterwand im Kreis, jedes Brett etwas anders
const ring=(b,x,z,r,h,n,o)=>{for(let i=0;i<n;i++){const a=i/n*PI*2,k=hash(i+n,r*7|0);if(o&&Math.cos(a)>o)continue;b.box(2*PI*r/n+1.6,h*(.94+k*.12),6,[HO,HH,HD,HO,0x865430][k*5|0],x+Math.sin(a)*r,0,z+Math.cos(a)*r,{ry:a,r:1,rz:(k-.5)*.07,v:.25})}b.zyl(r*.96,r*.96,h*.9,0x3a2418,x,0,z,{n:12})};
// Spitzdach aus vier Lagen, die Spitze knickt um
const hut=(b,x,y,z,r,h,c,kn)=>{const c2=new T.Color(c).multiplyScalar(.80);for(let i=0;i<4;i++){const t=i/4,r0=r*(1.08-t*.86),r1=r*(1.08-(t+.30)*.86),d=(kn||0)*t*t*h;b.add(new T.CylinderGeometry(Math.max(1,r1),r0,h*.34,11),i%2?c2:c,x+d,y+h*t*.92+h*.17,z,{rz:-(kn||0)*t*1.5,ry:i*.4,v:.28});}};
const flicken=(b,x,y,z,c,o)=>{b.box(17,14,3,c,x,y,z,Object.assign({r:1.5},o));},knochen=(b,x,y,z,l,rz)=>{b.add(new T.CylinderGeometry(1.8,1.8,l,6),KNO,x,y,z,{rz});for(const q_ of[-1,1])b.kugel(3.4,KNO,x-Math.sin(rz)*q_*l/2,y+Math.cos(rz)*q_*l/2,z,{n:7})};
const schaedel=(b,x,y,z,s)=>{b.kugel(8*s,KNO,x,y,z,{sy:.9,n:10});b.box(9*s,6*s,7*s,KNO,x,y-11*s,z+2*s,{r:1});for(const q_ of[-1,1]){b.kugel(2.5*s,0x241620,x+q_*3.3*s,y,z+6.6*s,{n:7});b.add(new T.ConeGeometry(2.8*s,14*s,7),KNO,x+q_*11*s,y+5*s,z,{rz:-q_*.95})}};
const fahne=(b,x,y,z,h,c)=>{b.zyl(2.2,1.7,h,HD,x,y,z,{n:6});b.box(22,17,2,c,x+12,y+h-20,z,{r:.5});b.add(new T.ConeGeometry(5,10,3),c,x+25,y+h-13,z,{rz:-PI/2,sz:.3});b.kugel(3.6,KNO,x,y+h,z,{n:7})};
const tuer=(b,x,z,w,h)=>{b.box(w+10,h+7,5,HD,x,0,z,{r:2.5});b.box(w,h,5.5,0x1f1218,x,0,z+1,{r:2.5});b.box(w*.55,h*.92,3,FELLD,x-w*.24,h*.06,z+4,{r:1.5,rz:.05})},licht=(b,x,y,z,s)=>{b.box(s+7,s+6,4,HD,x,y-3,z,{r:1.5});b.box(s,s,5,0xffc94a,x,y,z+1,{glut:1,r:1});b.box(2,s,2,HD,x,y,z+3.5,{r:0})};
const amboss=(b,x,z)=>{b.zyl(11,9,15,HD,x,0,z,{n:9});b.box(27,8,12,EIS,x,15,z,{r:2});b.box(15,5,9,EIS,x,11,z,{r:1});b.add(new T.ConeGeometry(5,14,8),EIS,x+19,20,z,{rz:-PI/2})};
const rad=(b,x,y,z,r,c)=>{b.add(new T.TorusGeometry(r,r*.2,7,18),c||EIS,x,y,z);for(let i=0;i<3;i++)b.add(new T.BoxGeometry(r*.2,r*1.9,r*.2),HH,x,y,z,{rz:i*PI/3});b.kugel(r*.27,EIS,x,y,z+2,{n:8})};
const karren=(b,x,y,z,ry)=>{const u=B();u.l=lore.l.map(g=>g.clone());for(const g of u.l){g.rotateY(ry||0);g.translate(x,y,z);b.l.push(g)}};
const HAUS={
 // Karrenwerkstatt: offener Schuppen mit Felldach, Amboss davor
 taverne:l=>{const b=B();b.box(118,5,78,HD,0,0,-6,{r:2});for(let i=0;i<9;i++)b.box(13,40+hash(i,1)*7,5,[HO,HH,HD,0x865430][i%4],-52+i*13,4,-40,{r:1,rz:(hash(i,2)-.5)*.08});
  for(const x of[-1,1])for(const z of[-1,1])b.box(9,(z<0?60:50)+x*3,9,HD,x*52,0,z*34-6,{r:2,rz:x*.04});
  for(const q_ of[-1,1])for(let i=0;i<4;i++){const t=(i+.5)/4;b.box(138-(i%2)*7,7,19,[0xb5523a,0x9b4330,0xc0603f,0xa84a34][(i+(q_>0?0:2))%4],(hash(i,3+q_)-.5)*6,86-t*32,-8+q_*t*50,{rx:q_*.62,r:3,rz:(hash(i,4+q_)-.5)*.05,v:.15})}b.box(146,9,13,HD,0,86,-8,{r:3,rz:.02});for(const x of[-1,1]){b.add(new T.ConeGeometry(4.5,24,7),KNO,x*74,97,-8,{rz:-x*.5});b.box(6,40,6,HD,x*60,50,-8,{r:1})}
  flicken(b,-30,65,22,FELL,{rx:.62});flicken(b,22,72,12,0x7d8f45,{rx:.62,rz:.2});flicken(b,44,60,30,FELLD,{rx:.62,rz:-.15});schaedel(b,0,55,44,1.05);
  karren(b,-14,5,2,.25);rad(b,34,18,30,15);rad(b,46,15,38,12,EISH);amboss(b,20,58);b.zyl(10,11,16,HO,52,0,60,{n:11});b.zyl(9,9,2,0x5f8fa8,52,15,60,{n:11,v:0});b.box(26,30,4,0x1f1218,-34,8,-36,{r:2});
  if(l>1){ring(b,-66,-22,27,50,11);hut(b,-66,50,-22,34,52,FELLD,-.35);licht(b,-60,20,6,13);b.box(14,50,14,SD,-48,44,-44,{r:3});b.box(19,7,19,ST,-48,92,-44,{r:2});karren(b,-50,0,46,-.35)}
  if(l>2){b.box(9,112,9,HD,66,0,-26,{r:2});b.box(9,9,74,HO,66,106,0,{r:2});b.box(2.5,40,2.5,EIS,66,68,32,{r:0});karren(b,66,44,32,.5);fahne(b,-66,98,-22,40,ROT);fahne(b,54,58,30,42,ROT);rad(b,0,108,-8,19,GOLD)}return b},
 // Schmelze: ein Ofen mit Gesicht. Er wird größer und bekommt Hörner und Schlote
 schmelze:l=>{const b=B();if(!l){b.zyl(46,42,6,SD,0,0,0,{n:12});for(let i=0;i<9;i++){const a=i/9*PI*2;b.box(22,13+(i%3)*8,14,[0xa8553a,0xc4693f][i%2],Math.sin(a)*32,5,Math.cos(a)*26,{ry:a,r:2.5})}for(const s of[-1,1]){b.box(6,66,6,HO,s*46,0,-16,{r:1,rz:-s*.05});b.box(6,58,6,HD,s*46,0,22,{r:1})}b.box(104,6,6,HH,0,58,-16,{r:1,rz:.04});b.box(6,6,46,HH,-46,54,2,{r:1});for(let i=0;i<5;i++)b.box(20,9,12,0xc4693f,56+(i%2)*4,(i>2?9:0),44-(i%3)*15,{ry:i,r:2});return b}
  const h=52+l*13,Z_=0xb5573a;b.zyl(52,48,8,SD,0,0,0,{n:12});b.zyl(44,46,h*.45,Z_,0,6,0,{n:12,v:.35});b.zyl(47,30,h*.5,0xc4693f,0,6+h*.45,0,{n:12,v:.2});b.zyl(49,49,6,EIS,0,4+h*.42,0,{n:14});b.zyl(27,20,20+l*9,Z_,0,h+3,-2,{n:10});b.zyl(24,26,8,SD,0,h+20+l*9,-2,{n:10});
  // Gesicht
  b.box(50,34,12,SD,0,3,38,{r:7});b.box(39,25,12,GLUT,0,6,41,{glut:1,r:6});b.box(26,12,12,0xffd85a,0,6,43,{glut:1,r:4});for(const s of[-1,1]){b.add(new T.ConeGeometry(5,14,6),KNO,s*13,28,49,{rx:PI});b.add(new T.ConeGeometry(4,11,6),KNO,s*5,27,49,{rx:PI});b.kugel(8,0xffd85a,s*18,h*.45+18,38,{glut:1,n:10,sy:.75});b.box(20,6,9,EIS,s*18,h*.45+24,40,{rz:s*.35,r:2})}
  // Blasebalg und Barren
  b.box(30,20,20,HH,-60,4,18,{r:4,rz:.12});b.box(32,4,23,HD,-60,24,18,{r:1.5,rz:.24});b.add(new T.ConeGeometry(6,20,8),EIS,-42,13,20,{rz:-PI/2});for(let i=0;i<1+l*2;i++)b.box(22,9,12,i%2?0xf0a81e:GOLD,52+(i%2)*7,(i/2|0)*9,34-(i%2)*4,{r:2,ry:.25*(i%3)-.2});
  if(l>1){for(const s of[-1,1]){b.add(new T.ConeGeometry(10,40,8),KNO,s*48,h*.7+18,2,{rz:-s*.75});b.add(new T.ConeGeometry(5,20,7),KNO,s*62,h*.7+42,2,{rz:-s*.1})}b.zyl(12,10,h*.8,Z_,44,0,-34,{n:9});b.zyl(13,14,7,SD,44,h*.8,-34,{n:9})}
  if(l>2){b.zyl(13,11,h,Z_,-44,0,-34,{n:9});b.zyl(14,15,7,SD,-44,h,-34,{n:9});b.add(new T.TorusGeometry(22,5,7,14),GOLD,0,h+34+l*6,-2,{rx:PI/2});for(let i=0;i<6;i++){const a=i*PI/3;b.add(new T.ConeGeometry(5,15,6),GOLD,Math.cos(a)*22,h+45+l*6,-2+Math.sin(a)*22)}}return b},
 // Runenturm: erst ein Steinkreis, dann ein schiefer Turm mit Knickhut
 runen:l=>{const b=B(),R_=0x8fe8ff;if(!l){b.zyl(36,34,4,SD,0,0,0,{n:12});for(let i=0;i<6;i++){const a=i*PI/3+.3,k=hash(i,3);b.box(14,26+k*18,9,i%2?ST:SD,Math.sin(a)*34,0,Math.cos(a)*24,{ry:a,rz:(k-.5)*.25,r:3});b.box(4,11,2,R_,Math.sin(a)*34,12,Math.cos(a)*24+(Math.cos(a)>0?5.5:-5.5),{glut:1,r:.8})}b.kugel(9,R_,0,18,0,{glut:1,n:10});b.zyl(12,9,10,SD,0,2,0,{n:8});return b}
  const h=46+l*22;b.zyl(38,35,8,SD,0,0,0,{n:12});b.zyl(29,24,h*.6,ST,0,5,0,{n:11,v:.3});b.add(new T.CylinderGeometry(23,25,h*.5,11),0xb3aa9b,3,5+h*.82,0,{rz:-.06,v:.2});for(let i=0;i<8;i++){const a=(i-3.5)*.42,k=hash(i,6);b.box(12,7,4,SD,Math.sin(a)*27,10+k*(h-24),Math.cos(a)*26,{ry:a,r:2})}b.add(new T.CylinderGeometry(32,27,9,11),HD,5,h+4,0,{rz:-.06});hut(b,6,h+7,0,37,58+l*7,LILA,.42);b.kugel(5.5,R_,6+(58+l*7)*.42*.9,h+12+(58+l*7)*.98,0,{glut:1,n:8});
  tuer(b,-3,27,19,30);for(let i=0;i<=l;i++)b.box(9,13,4,R_,(i%2?-9:8),24+i*(h-26)/(l+.4),25-i*.6,{glut:1,r:2});b.box(24,16,14,HO,-42,0,22,{r:2});for(let i=0;i<3;i++)b.box(20-i*3,5,13,[ROT,0x3f86a8,LILA][i],-42+i,16+i*5,22,{r:1,ry:i*.3});
  if(l>1){b.add(new T.CylinderGeometry(13,9,h*.42,9),ST,32,h*.52,-2,{v:.25});hut(b,32,h*.72,-2,18,32,0x8a5abb,.3);b.box(6,8,3,R_,32,h*.5,11,{glut:1,r:1})}if(l>2){b.add(new T.TorusGeometry(46,2.6,6,28),GOLD,6,h+20,0,{rx:PI/2-.25,ry:.15});for(let i=0;i<4;i++)b.kugel(5.5,[R_,GOLD][i%2],6+Math.cos(i*PI/2+.6)*46,h+20,Math.sin(i*PI/2+.6)*46,{n:8})}return b}};
// Bierhalle: ein liegendes Riesenfass als Haus
HAUS.bier=l=>{const b=B(),fass=(x,y,z,r,t)=>{b.add(new T.CylinderGeometry(r,r,t,16),HO,x,y,z,{rx:PI/2,v:.25});for(const q_ of[-.42,0,.42])b.add(new T.CylinderGeometry(r*1.05,r*1.05,6,16),EIS,x,y,z+q_*t,{rx:PI/2});b.add(new T.CylinderGeometry(r*.88,r*.88,4,16),HH,x,y,z+t/2,{rx:PI/2,v:.15})};b.box(112,8,84,HD,0,0,-6,{r:2});fass(0,48,-8,42,84);tuer(b,0,36,24,36);for(const x of[-22,22])licht(b,x,54,36,9);
 b.box(4,34,4,HD,62,0,30,{r:1});b.box(28,5,5,HO,70,34,30,{r:1});b.zyl(9,9,16,0xffc93c,76,13,30,{n:10});b.zyl(9.6,9.6,5,0xfff6dc,76,28,30,{n:10});b.add(new T.TorusGeometry(5,1.7,6,12),0xffc93c,86,22,30);b.box(36,5,14,HH,-66,15,34,{r:1.5});for(const x of[-78,-54])b.box(5,15,11,HD,x,0,34,{r:1});for(const x of[-74,-62])b.zyl(3.4,3.4,8,0xffd25a,x,20,34,{n:8});
 if(l>1){fass(-24,110,-14,24,54);fass(24,110,-14,24,54);b.box(104,6,58,HD,0,86,-14,{r:2});b.zyl(8,7,40,SD,48,86,-34,{n:9});M.fass(b,56,50,1.2);M.fass(b,-50,56,1.2)}
 if(l>2){fass(0,152,-14,22,50);b.zyl(15,15,24,GOLD,0,176,-14,{n:14});b.zyl(16.500,16.500,9,0xfffdf0,0,199,-14,{n:14});b.add(new T.TorusGeometry(9,3,7,14),GOLD,17,188,-14);fahne(b,-54,86,-6,54,0xe0a02c);fahne(b,50,86,0,54,0xe0a02c)}return b};
// Schmiede: Steinhaus mit offener Esse, davor der Amboss, obenauf der Hammer
HAUS.schmied=l=>{const b=B(),h=44+l*8;b.box(104,h,70,ST,0,0,-14,{r:5,v:.25});for(let i=0;i<9;i++)b.box(17,9,4,SD,-42+(i%4)*27,8+(i/4|0)*17,22,{r:2});b.box(48,36,10,SD,-16,0,20,{r:4});b.box(37,29,11,GLUT,-16,2,22,{glut:1,r:4});b.box(25,16,12,0xffd85a,-16,2,23,{glut:1,r:3});tuer(b,32,20,20,31);
 for(const q_ of[-1,1])for(let i=0;i<3;i++)b.box(124-i*3,8,24,[EIS,0x5b6172,EISH][i],0,h+30-i*13,-14+q_*(12+i*17),{rx:q_*.62,r:2});b.box(130,9,12,HD,0,h+34,-14,{r:3});for(const x of[-1,1])b.add(new T.ConeGeometry(5,24,7),KNO,x*68,h+48,-14,{rz:-x*.4});b.zyl(12,10,46+l*10,SD,34,h,-34,{n:9});
 amboss(b,-46,58);b.zyl(10,11,17,HO,6,0,60,{n:11});b.zyl(9,9,2,0x5f8fa8,6,16,60,{n:11,v:0});for(let i=0;i<3;i++)b.box(3,34,3,[EISH,HH,EISH][i],54+i*8,0,30,{rz:-.16,r:.5});
 if(l>1){b.box(44,34,44,ST,-70,0,-22,{r:4,v:.2});hut(b,-70,33,-22,34,40,ROT,-.2);licht(b,-70,18,1,11);rad(b,62,28,10,24)}
 if(l>2){b.box(7,58,7,HO,0,h+38,-14,{r:1.5});b.box(46,24,24,GOLD,0,h+88,-14,{r:4});b.box(50,9,27,0xf0a81e,0,h+96,-14,{r:3});fahne(b,-54,h+20,8,46,ROT);fahne(b,46,h+20,8,46,ROT)}return b};
// Goblinhütten: ein Haufen schiefer Türmchen, der nach oben wächst
HAUS.huette=l=>{const b=B(),eine=(x,y,z,r,h,c,k)=>{ring(b,x,z,r,1,3);b.zyl(r,r*.93,h,HO,x,y,z,{n:11,v:.3});for(let i=0;i<5;i++)b.box(5,h*.9,4,[HD,HH][i%2],x+Math.sin((i-2)*.6)*r,y+1,z+Math.cos((i-2)*.6)*r,{ry:(i-2)*.6,r:1});hut(b,x,y+h-2,z,r*1.35,h*1.35,c,k);licht(b,x+r*.35,y+h*.4,z+r*.95,8)};
 b.box(118,5,76,HD,0,0,-6,{r:2});eine(-32,4,-6,29,36,0x6f8a35,.3);tuer(b,-38,24,16,24);eine(34,4,4,26,31,0xb8913f,-.3);tuer(b,34,31,15,22);
 if(l>1){eine(2,4,-34,30,72,0x9b4a33,.24);b.box(44,4,13,HH,-16,42,-20,{r:1,rz:.12});eine(62,4,-30,20,26,0x7a5aa0,-.3)}
 if(l>2){eine(-46,4,-44,24,96,0xb8913f,-.28);b.box(48,4,12,HH,-24,74,-38,{r:1,rz:-.05});eine(40,58,-34,18,24,0x6f8a35,.3);b.zyl(7,6,58,HD,40,2,-34,{n:8});fahne(b,2,150,-34,34,ROT)}return b};
// Schatzkammer: ein Gewölbe mit runder Eisentür, davor quillt das Gold heraus
HAUS.schatz=l=>{const b=B();b.zyl(56,52,9,SD,0,0,-6,{n:14});b.zyl(47,45,34,ST,0,8,-6,{n:14,v:.25});b.add(new T.SphereGeometry(47,18,9,0,PI*2,0,PI/2),l>2?GOLD:0x7f8798,0,41,-6,{sy:.72,v:l>2?.1:.25});b.zyl(49,49,6,l>1?GOLD:EIS,0,38,-6,{n:16});
 b.add(new T.CylinderGeometry(25,25,9,18),EIS,0,29,42,{rx:PI/2});b.add(new T.CylinderGeometry(19,19,11,18),EISH,0,29,43,{rx:PI/2});b.add(new T.TorusGeometry(9,2.4,7,16),GOLD,0,29,50);for(let i=0;i<3;i++)b.box(2.6,22,2.6,GOLD,0,18,50,{rz:0,r:.5}),b.l[b.l.length-1].translate(0,-29,0),b.l[b.l.length-1].rotateZ(i*PI/3),b.l[b.l.length-1].translate(0,29,0);
 for(let i=0;i<8+l*7;i++){const a=hash(i,71)*2.6-1.3,r=50+hash(i,72)*22,x=Math.sin(a)*r;b.zyl(6,6,3,i%3?GOLD:0xf0a81e,x,hash(i,73)*(6+l*2),Math.cos(a)*r*.72+10,{n:9,rx:(hash(i,74)-.5)*.6,rz:(hash(i,75)-.5)*.6})}M.kiste(b,56,34,20,0,.3);
 if(l>1)for(const x of[-1,1]){b.zyl(16,14,68,ST,x*56,0,-20,{n:10,v:.25});hut(b,x*56,66,-20,21,34,LILA,x*.12);licht(b,x*56,44,-6,8)}
 if(l>2){b.add(new T.TorusGeometry(16,4,7,14),0xffe27a,0,78,-6,{rx:PI/2});for(let i=0;i<6;i++){const a=i*PI/3;b.add(new T.ConeGeometry(4.6,15,6),0xffe27a,Math.cos(a)*16,88,-6+Math.sin(a)*16);b.kugel(3,[ROT,0x3fa8c0][i%2],Math.cos(a)*16,97,-6+Math.sin(a)*16,{n:7})}}return b};
// Drachenhort: Gold, Truhen und Säulen hinter dem Drachen
HAUS.hort=l=>{const b=B();if(!l){b.box(5,40,5,HD,60,0,34,{r:1});b.box(36,20,4,HH,60,28,36,{r:2,rz:.06});return b}for(let i=0;i<16+l*16;i++){const a=PI*.5+hash(i,81)*PI,r=40+hash(i,82)*40,x=Math.cos(a+PI/2)*r*1.05;b.zyl(6.5,6.5,3.4,i%4?GOLD:0xf0a81e,x,hash(i,83)*(5+l*5),-Math.abs(Math.sin(a+PI/2)*r)*.7-8,{n:9,rx:(hash(i,84)-.5)*.7,rz:(hash(i,85)-.5)*.7})}M.kiste(b,-74,-14,22,0,.4);M.kiste(b,74,-6,20,0,-.3);
 if(l>1)for(const x of[-1,1]){b.zyl(11,10,70,ST,x*78,0,-42,{n:9,v:.25});b.zyl(14,14,7,SD,x*78,69,-42,{n:9});b.add(new T.ConeGeometry(9,22,8),GLUT,x*78,87,-42,{glut:1});b.kugel(9,0xffd85a,x*78,79,-42,{glut:1,n:8})}
 if(l>2){b.box(182,12,14,SD,0,72,-46,{r:4});schaedel(b,0,96,-40,2.1);fahne(b,-52,78,-46,44,ROT);fahne(b,44,78,-46,44,ROT)}return b};
// Bauplatz: abgesteckt, Bretter liegen bereit
const BAUPLATZ=()=>{const b=B();for(const x of[-48,48])for(const z of[-34,30])b.box(5,22,5,HH,x,0,z,{r:1,rz:x>0?.08:-.08});for(const z of[-34,30])b.box(96,2,2,KNO,0,17,z,{r:0});for(const x of[-48,48])b.box(2,2,64,KNO,x,17,-2,{r:0});for(let i=0;i<5;i++)b.box(46,5,9,[HO,HH,HD][i%3],-14+(i%2)*4,(i>2?5:0),-14+(i%3)*11,{r:1,ry:.08*i});for(let i=0;i<4;i++)b.box(15,9,11,i%2?ST:SD,28+(i%2)*7,(i>1?9:0),6-(i%2)*13,{r:2,ry:i*.3});b.box(4,40,4,HD,0,0,34,{r:1});b.box(34,20,4,HH,0,26,36,{r:2,rz:-.05});b.box(4,15,3,EIS,-3,29,38.500,{r:.5,rz:.7});b.box(14,6,4,EIS,3,37,38.500,{r:1,rz:.7});return b};
// Wohnhütten am Rand
const HUETTE=i=>{const b=B(),r=[34,30,32][i%3],h=[36,32,40][i%3],c=[0xb8913f,0x6f8a35,0x9b4a33][i%3];ring(b,0,0,r,h,12);hut(b,0,h-2,0,r*1.32,56,c,[.34,-.36,.3][i%3]);tuer(b,-5,r,18,25);licht(b,16,14,r-2,10);flicken(b,-r*.7,h+15,r*.62,FELL,{rx:-.6,rz:.3});if(i%2)knochen(b,0,h+16,r*.98,24,1.2);else schaedel(b,-4,h+12,r+4,.7);b.zyl(8,8,17,HO,r+10,0,14,{n:10});b.zyl(9,9,2.4,EIS,r+10,4,14,{n:10});return b};
[[-4.0,5.45,0],[5.1,4.9,1],[-5.35,-1.0,2],[5.55,-.5,0]].forEach(([x,z,i])=>{const m=rand(HUETTE(i).fertig());m.scale.setScalar(U*.98);m.position.set(x,0,z);m.rotation.y=-x*.09;sz.add(m);FEST.push([x,z,.78,.62])});
// Kleinkram: Kessel, Baumstämme, Totems, Kisten, Holzstoß
const KES=rand((()=>{const b=B();for(let i=0;i<9;i++){const a=i*.7;b.box(12,9,11,i%2?ST:SD,Math.cos(a)*25,0,Math.sin(a)*22,{r:3,ry:a})}for(let i=0;i<4;i++)b.zyl(4.2,4.2,36,HD,Math.cos(i*1.6)*9,1,Math.sin(i*1.6)*9,{n:6,rz:Math.cos(i*1.6)*.8,rx:-Math.sin(i*1.6)*.8});for(const s of[-1,1]){b.box(5,64,5,HD,s*36,0,0,{r:1,rz:s*.12})}b.box(82,5,5,HO,0,58,0,{r:1.5});b.box(2,14,2,EIS,0,46,0,{r:0});b.add(new T.SphereGeometry(22,14,9,0,PI*2,PI*.32,PI*.68),EIS,0,30,0,{sy:.85});b.add(new T.TorusGeometry(19,3,6,16),EISH,0,36,0,{rx:PI/2});b.zyl(18,18,3,0x9ad04a,0,33,0,{n:14,v:0});for(const[x,z,r]of[[-6,4,4],[7,-3,5],[3,8,3]])b.kugel(r,0xc8ee6a,x,37,z,{n:8,v:0});return b.fertig()})());KES.scale.setScalar(U);KES.position.set(FEUER[0],0,FEUER[1]);sz.add(KES);FEST.push([FEUER[0],FEUER[1],.55,.42]);
{const b=B(),k=(x)=>x/U,stamm=(x,z,ry,l)=>{b.add(new T.CylinderGeometry(8,8,l,9),HO,k(x),8,k(z),{rx:PI/2,ry,v:.3});for(const s of[-1,1])b.add(new T.CylinderGeometry(6.4,6.4,1.5,9),HH,k(x)+Math.sin(ry)*s*l/2,8,k(z)+Math.cos(ry)*s*l/2,{rx:PI/2,ry,v:0})};
 stamm(FEUER[0]-1.05,FEUER[1]+.1,.25,46);stamm(FEUER[0]+1.05,FEUER[1]+.1,-.25,46);
 // Totems am Weg zu den Bergen
 for(const[x,z,c]of[[-.62,-3.75,ROT],[1.5,-3.85,0x7d8f45]]){b.zyl(9,8,46,HO,k(x),0,k(z),{n:9,v:.3});for(const y of[12,30])b.zyl(9.6,9.6,4,c,k(x),y,k(z),{n:9});schaedel(b,k(x),58,k(z),1.25);knochen(b,k(x),40,k(z)+9,26,1.35)}
 // Holzstoß, Kisten, Fässer
 for(let i=0;i<6;i++)b.add(new T.CylinderGeometry(6.5,6.5,40,8),i%2?HO:HD,k(-4.55),7+(i>2?(i>4?22:11):0),k(2.9)+((i>2?(i>4?0:i-3.5):i-1)*13),{rz:PI/2,v:.2});
 for(const[x,z,s,y,r]of[[4.4,3.0,24,0,.2],[4.8,2.95,20,0,-.3],[4.45,3.0,17,19,.6],[-1.55,3.95,20,0,.3],[-4.3,.1,22,0,.1]])M.kiste(b,k(x),k(z),s,y,r);for(const[x,z]of[[1.3,4.15],[-4.0,.35],[4.55,.75]])M.fass(b,k(x),k(z),1.15);
 // Tor vorn
 const g=rand(b.fertig());g.scale.setScalar(U);sz.add(g);for(const[x,z,a]of[[FEUER[0]-1.05,3.25,.3],[FEUER[0]+1.05,3.25,.3],[-.62,-3.75,.2],[1.5,-3.85,.2],[-4.55,2.9,.42],[4.6,3,.45],[-1.55,3.95,.2],[1.3,4.15,.16],[-4.15,.2,.3],[4.55,.75,.16]])FEST.push([x,z,a,a*.7])}

// ---------- Wald ----------
const WALD={tanne:(()=>{const b=B();b.zyl(6,4.5,18,HD,0,0,0,{n:7});[[25,30,10],[20.5,28,25],[15.5,25,40],[10,22,54]].forEach(([r,h,y],i)=>{b.add(new T.ConeGeometry(r,h,9),i%2?wf(0x4f7d3a,0x7466b4):wf(0x3c6632,0x584c94),(i%2-.5)*1.5,y+h/2,0,{ry:i*.55,v:.45,rz:(i%2-.5)*.05})});return b})(),
 hell:(()=>{const b=B();b.zyl(6.5,4.5,22,HD,0,0,0,{n:7});[[22,28,12],[17,26,29],[11,24,45]].forEach(([r,h,y],i)=>{b.add(new T.ConeGeometry(r,h,8),i%2?wf(0x86a03c,0xe08cb8):wf(0x6a8a35,0xc06a9c),(i%2-.5)*2,y+h/2,0,{ry:i*.7,v:.45})});return b})(),
 kahl:(()=>{const b=B();b.zyl(7,4,34,0x6a5142,0,0,0,{n:7,rz:.06});for(const[x,y,l,a]of[[-9,40,30,.8],[9,46,32,-.65],[2,58,30,.12],[-17,54,16,.2],[18,58,14,-.1]])b.add(new T.CylinderGeometry(1.2,3.2,l,6),0x6a5142,x,y,0,{rz:a,v:.2});return b})(),
 busch:(()=>{const b=B();for(const[x,y,z,r,c]of[[0,9,0,13,wf(0x55792f,0x3a8c84)],[-11,7,4,9.5,wf(0x6a8f38,0x4ca89c)],[11,7,3,10,wf(0x4a6e2c,0x307a74)],[2,13,5,8.5,wf(0x7fa041,0x66c4b4)]])b.add(new T.IcosahedronGeometry(r,1),c,x,y,z,{v:.4,sy:.85});for(const[x,y,z]of[[-8,13,11],[6,12,12],[13,11,10]])b.kugel(2,0xd8432f,x,y,z,{n:6});return b})(),
 pilz:(()=>{const b=B();for(const[x,z,h,r]of[[0,0,20,14],[-15,6,11,8.5],[13,8,9,7]]){b.zyl(r*.38,r*.28,h,0xf2e4c8,x,0,z,{n:8});b.add(new T.SphereGeometry(r,12,6,0,PI*2,0,PI/2),wf(0xc8402e,0x38b8b0),x,h-2,z,{sy:.85,v:.3});for(let i=0;i<4;i++){const a=i*1.7+x;b.kugel(r*.16,0xfff3dc,x+Math.sin(a)*r*.62,h-2+r*.6,z+Math.cos(a)*r*.62,{n:6})}}return b})(),
 stein:(()=>{const b=B();b.add(flach(new T.DodecahedronGeometry(13)),ST,0,7,0,{v:.35,sy:.8});b.add(flach(new T.DodecahedronGeometry(8)),SD,14,4,5,{v:.3});b.kugel(6,0x7d9440,-3,16,2,{n:8,sy:.4});return b})()},WV={};
for(const k in WALD)WV[k]=new Viele(geo(WALD[k]),k==='tanne'||k==='hell'?240:110,{in:sz});
{const L=[],nah=(x,z,d)=>L.some(p=>Math.hypot(p[0]-x,p[1]-z)<d),setz=(k,x,z,s)=>{L.push([x,z]);WV[k].an(x,0,z,U*s,0,hash(x*9|0,z*9|0)*6,0);if(Math.abs(x)<13)FEST.push([x,z,.33*s,.25*s])};
 // von Hand gesetzt, wo das Handy hinschaut
 for(const[k,x,z,s]of[['tanne',-5.0,-5.0,1.5],['hell',-5.6,-3.9,1.25],['tanne',5.0,-6.1,1.5],['hell',4.4,-5.1,1.15],['tanne',5.7,-4.7,1.4],['kahl',-1.0,-6.6,1.05],['pilz',-4.45,-3.4,1.15],['pilz',4.75,-3.2,1],['busch',-1.35,-2.95,1],['busch',1.65,-5.5,.95],['stein',4.35,-1.15,1],['pilz',-1.75,4.75,.95],['busch',1.2,5.2,1],['busch',-4.4,-.2,.9],['tanne',.75,-14.4,1.4],['kahl',.95,-16.4,1.1],['tanne',-5.4,-12.3,1.5],['hell',-4.7,-12.9,1.2],['tanne',5.4,-15.6,1.5],['tanne',4.5,-16.3,1.6],['hell',3.4,-16.4,1.4],['tanne',2.4,-16.9,1.6]])setz(k,x,z,s);
 let n=0,v=0;while(n<310&&v++<12000){const x=(Z()-.5)*46,z=-29+Z()*52;if(Math.abs(x)<5.4&&z>-7&&z<16.6||abst(x,z)<1.3||BERG.some(b=>Math.hypot(x-b.x,z-b.z)<b.r+1.0)||nah(x,z,.95)||Math.abs(x)<1.6&&z>5)continue;const e=Z();setz(e<wf(.52,.40)?'tanne':e<wf(.80,.66)?'hell':e<wf(.86,.72)?'busch':e<.90?'pilz':e<.95?'stein':'kahl',x,z,(REG&&e>=.72&&e<.9?2.1:1.15)+Z()*.5);n++}
 for(const k in WV)WV[k].fertig()}
// Spitze Pfähle: der Zaun rückt weiter hinaus, wenn das Dorf wächst
let ZAUN=null,zaunZ=6.15;
{const b=B();for(let i=0;i<4;i++){const h=34+hash(i,5)*12;b.zyl(6.5,6,h,[HO,HD,HH,HO][i],-20+i*13,0,0,{n:7,rz:(hash(i,6)-.5)*.12,v:.3});b.add(new T.ConeGeometry(6,13,7),HH,-20+i*13,h+6,0,{v:.1})}b.box(56,5,5,HD,0,16,6,{r:1,rz:.03});ZAUN=new Viele(geo(b),26,{in:sz})}

const haeuser={},cache={};
// l: -1 steht noch nicht, 0 Bauplatz, 1 bis 3 Ausbau, 4 mit goldenen Fahnen
function haus(id,l,huepf){l=Math.min(4,l);const alt=haeuser[id];if(alt&&alt.l===l&&!huepf)return;if(alt)sz.remove(alt.g);delete haeuser[id];if(l<0)return;const[x,z,s]=PLATZ[id],bau=()=>{if(!l&&!['schmelze','runen','hort'].includes(id))return BAUPLATZ();const b=HAUS[id](Math.min(3,l));if(l>3)for(const q_ of[-1,1])fahne(b,q_*72,0,38,74,GOLD);return b},g=cache[id+l]||(cache[id+l]=rand(bau().fertig()));g.position.set(x,.01,z);g.scale.setScalar(s);g.rotation.y=-x*.06;sz.add(g);haeuser[id]={g,s,l,t:huepf?0:9}}
// ---------- Schmuck: mit jedem Rang wird das Dorf schöner ----------
const SCHMUCK={},schmuck=(r,b,x,z,sh)=>{const g=rand(b.fertig());g.scale.setScalar(U);g.position.set(x,0,z);g.visible=false;sz.add(g);(SCHMUCK[r]=SCHMUCK[r]||[]).push({g,sh:sh||[]})},k_=x=>x/U;
{const lat=(L)=>{const b=B(),sh=[];for(const[x,z]of L){b.zyl(3.2,2.6,54,HD,k_(x),0,k_(z),{n:7});b.box(18,3.500,3.500,HD,k_(x)+(x<0?7:-7),50,k_(z),{r:1});b.box(10,13,10,0xffd25a,k_(x)+(x<0?13:-13),34,k_(z),{glut:1,r:2.500});b.add(new T.ConeGeometry(9,7,4),EIS,k_(x)+(x<0?13:-13),51,k_(z),{ry:PI/4});sh.push([x,z,.13,.09])}return[b,0,0,sh]};
 schmuck(2,...lat([[-1.02,5.5],[.86,5.5],[-1.02,7.7],[.9,7.7],[-1.35,-1.75]]));
 // Kürbisfeld
 {const b=B();b.box(118,3,46,0x6b4428,0,0,0,{r:3});for(let i=0;i<10;i++){const x=-46+(i%5)*23+hash(i,4)*6,z=(i>4?11:-11)+hash(i,5)*4,r=7+hash(i,6)*4;for(const q_ of[-1,0,1])b.kugel(r*.8,q_?0xe8801e:0xf29a34,x+q_*r*.55,r*.7+2,z,{n:9,sy:.85});b.zyl(1.4,1.4,6,0x5f7d2e,x,r*1.4,z,{n:5});b.kugel(4,0x6f9a35,x+r,3,z+4,{n:6,sy:.5})}schmuck(3,b,-2.95,10.55,[[-2.95,10.6,.95,.35]])}
 // Wimpelketten über dem Platz
 {const b=B(),F_=[ROT,0xe8b030,0x4f9a8a,LILA];for(const x of[-1.72,1.5])b.zyl(3.4,2.8,92,HD,k_(x),0,k_(1.05),{n:7}),b.kugel(5,GOLD,k_(x),94,k_(1.05),{n:8});for(let i=0;i<=12;i++){const t=i/12,x=k_(-1.72+t*3.22),y=88-Math.sin(t*PI)*20;b.box(17,1.6,1.6,KNO,x,y+1,k_(1.05),{r:0,rz:-Math.cos(t*PI)*.32});if(i%12)b.add(new T.ConeGeometry(6,14,3),F_[i%4],x,y-6,k_(1.05),{rx:PI,sz:.25})}schmuck(4,b,0,0,[[-1.72,1.05,.13,.08],[1.5,1.05,.13,.08]])}
 // Wachtürme am Tor
 {const b=B();for(const q_ of[-1.62,1.5]){const x=k_(q_);for(const a of[-1,1])for(const c of[-1,1])b.box(6,74,6,HD,x+a*15,0,c*13,{r:1,rz:-a*.06,rx:c*.05});b.box(44,5,40,HO,x,72,0,{r:2});b.box(44,14,4,HH,x,77,19,{r:1.500});for(const a of[-1,1])b.box(4,30,4,HD,x+a*18,77,0,{r:1});hut(b,x,105,0,31,34,ROT,.05);b.box(34,4,4,HO,x,36,14,{r:1,rz:.5})}schmuck(5,b,0,15.0,[[-1.62,15,.42,.3],[1.5,15,.42,.3]])}
 // Marktstände
 {const b=B();[[-30,ROT],[32,0x4f8a9a]].forEach(([x,c],n)=>{b.box(48,20,24,HO,x,0,0,{r:2});b.box(52,4,28,HH,x,20,0,{r:1.500});for(const a of[-1,1])b.box(4,50,4,HD,x+a*23,0,-8,{r:1});for(let i=0;i<4;i++)b.box(13.500,4,38,i%2?0xf4e6c8:c,x-20+i*13.400,51,2,{rx:.28,r:1});for(let i=0;i<7;i++)b.kugel(4.500,[[0xd8432f,0xe8b030,0x8ab83a],[0xffc93c,0xa8ecff,0xff7fb8]][n][i%3],x-18+i*6,28,(i%2)*8-3,{n:8})});schmuck(6,b,2.95,10.75,[[2.95,10.8,.95,.3]])}
 // Denkmal: ein Goblin mit erhobener Hacke, erst aus Stein, später aus Gold
 for(const[r,c,d]of[[7,0x9aa0ae,0x7d8494],[9,GOLD,0xf0a81e]]){const b=B();b.zyl(34,32,8,SD,0,0,0,{n:12});b.zyl(23,21,20,ST,0,8,0,{n:10,v:.2});b.box(22,7,4,GOLD,0,14,21,{r:1.500});for(const a of[-1,1])b.box(8,13,9,d,a*6,27,0,{r:2});b.zyl(11,12,20,c,0,38,0,{n:11});b.kugel(15,c,0,66,1,{n:14,sy:.88});for(const a of[-1,1])b.add(new T.ConeGeometry(5,24,7),c,a*22,68,0,{rz:-a*1.25});b.add(new T.ConeGeometry(3.4,10,7),d,0,64,16,{rx:PI/2});b.box(6,24,6,c,-13,40,2,{rz:.4,r:2});b.box(6,28,6,c,15,52,2,{rz:-.5,r:2});b.box(4,50,4,d,24,62,2,{rz:-.2,r:1});b.add(new T.TorusGeometry(19,3.400,6,14,PI*.8),c,27,92,2,{rz:.05});schmuck(r,b,-.05,10.6,[[-.05,10.6,.6,.42]])}
 {const[b,x,z,sh]=lat([[-1.02,9.3],[.92,9.3],[-1.02,12],[.92,12],[-1.02,14.2],[.92,14.2]]);schmuck(8,b,x,z,sh)}}
let RANG=0,rolle=.7,rollZiel=.7;const VIERTEL=[[6.15,1.7],[11.5,7.6],[15.0,12.6]];
// Das Dorf auf seinen Rang bringen: Zaun, Schmuck und wie weit man hinunterwischen kann
function wachse(r){RANG=r;for(const k in SCHMUCK)for(const q_ of SCHMUCK[k])q_.g.visible=r>=+k&&!(+k===7&&r>=9);zaunZ=VIERTEL[r<2?0:r<4?1:2][0];ZAUN.leer();for(const s of[-1,1])for(let i=0;i<5;i++)if(r<5||i)ZAUN.an(s*(1.55+i*.92),0,zaunZ,U,0,0,0);ZAUN.fertig()}
const rollMax=()=>VIERTEL[RANG<2?0:RANG<4?1:2][1],rolleAuf=(z,hart)=>{rollZiel=kl(z,-1.2,rollMax());if(hart)rolle=rollZiel};
// Bezwungene Drachen: der erste liegt am Platz auf seinem Gold, der zweite vorn, mehr werden nicht gezeigt
const DRA=[[-2.85,-2.35],[2.55,5.35]],zahme=DRA.map(([x,z],i)=>{const d=drache.clone(),k=d.children[2];k.position.y=76;k.rotation.z=0;k.children[3].visible=false;d.children[1].rotation.x=-.3;d.scale.setScalar(i?.0085:.0100);d.position.set(x,.1,z);d.visible=false;sz.add(d);return d});
// Solange noch kein Drache da ist, steht dort ein leeres Nest
const NEST=rand((()=>{const b=B();for(let i=0;i<16;i++){const a=i/16*PI*2;b.add(new T.CylinderGeometry(3.4,3.4,38,6),[HO,HD,HH][i%3],Math.sin(a)*52,6+(i%3)*3,Math.cos(a)*30,{ry:a+PI/2,rx:PI/2-.15,v:.2})}b.zyl(48,48,3,0xc9a94e,0,1,0,{n:16});for(const x of[-14,12])b.zyl(9,9,3,GOLD,x,4,x*.6,{n:10});b.box(5,44,5,HD,56,0,16,{r:1});b.box(34,22,4,HH,56,34,18,{r:2,rz:.05});b.add(new T.ConeGeometry(7,12,6),ROT,56,45,20.5,{sz:.25});return b.fertig()})());NEST.scale.setScalar(U);NEST.position.set(-2.85,0,-2.2);sz.add(NEST);

const wolke=new Viele((()=>{const g=new T.IcosahedronGeometry(1,2);M.kante(g);return g})(),130,{in:sz,mat:new T.MeshToonMaterial({color:0xffffff,gradientMap:M.stufen,emissive:0x3a3a48}),kont:q.KONT2}),karre=new Viele(geo(lore),12,{in:sz}),klump=c=>new Viele(geo((()=>{const b=B();for(const[x,y,z,r]of[[-9,24,0,8],[4,26,3,9],[11,23,-3,7],[-2,25,-6,7]])b.add(flach(new T.IcosahedronGeometry(r)),c,x,y,z,{ry:x});return b})()),6,{in:sz}),klumpen=wf([0xd07a3a,0xa8ecff,0xff5a3a],[0xf2a62c,0xff98c6,0xffe23a]).map(klump),
 barren=new Viele(geo((()=>{const b=B();b.box(24,10,13,GOLD,0,0,0,{r:2.5});b.box(16,3,7,0xfff0a0,0,9.5,0,{r:1,v:0});return b})()),6,{in:sz}),last=new Viele(geo((()=>{const b=B();M.kiste(b,0,0,20);return b})()),4,{in:sz}),funke=new Viele(new T.IcosahedronGeometry(1),90,{in:sz,mat:new T.MeshBasicMaterial({color:0xffffff}),kont:false});
// Warzenschwein und Krähen
const schwein=new Viele(geo((()=>{const b=B(),R=0xc98a72,D=0x7a4a3c;b.kugel(17,R,0,20,-2,{sx:1,sy:.92,sz:1.35,n:14,v:.15});b.kugel(13.5,R,0,25,20,{sx:1.08,sy:.95,n:14,v:.1});b.zyl(6.5,6.5,6,0xe0a48c,0,-3,0,{n:11,rx:0});b.l[b.l.length-1].rotateX(PI/2);b.l[b.l.length-1].translate(0,22,34);for(const q of[-1,1]){b.kugel(1.6,0x3a1c1c,q*2.6,22,38,{n:6,v:0});b.kugel(3,0x241418,q*6,29,31,{n:9,sy:1.25,v:0});b.kugel(1.1,0xffffff,q*6-1,30.6,33.4,{n:6,v:0});b.add(new T.ConeGeometry(4.5,11,7),D,q*10,38,16,{rz:-q*.5,sz:.5});b.add(new T.ConeGeometry(2,8,7),KNO,q*7.5,21,33,{rz:-q*.35,v:0});for(const z of[-12,10])b.zyl(4,3.4,12,D,q*8,0,z,{n:8})}for(let i=0;i<6;i++)b.add(new T.ConeGeometry(3,10,6),D,0,38-Math.abs(i-2)*1.2,14-i*7,{rx:-.4});b.add(new T.TorusGeometry(4,1.4,6,12),R,0,26,-26,{ry:PI/2});return b})()),2,{in:sz}),
 kraehe=new Viele(geo((()=>{const b=B();b.kugel(7,0x6d6884,0,0,0,{sx:1.7,sy:.85,n:10});b.kugel(5,0x6d6884,11,3,0,{n:9});b.add(new T.ConeGeometry(2.2,9,6),0xe8a02c,18,2.5,0,{rz:-PI/2,v:0});b.box(12,2,8,0x6d6884,-14,0,0,{r:1});return b})()),4,{in:sz}),schwinge=new Viele(geo((()=>{const b=B();b.box(13,2.4,22,0x59546e,0,-1,11,{r:1});b.box(8,2,10,0x6d6884,-3,-1,25,{r:1});return b})()),8,{in:sz});
const nebel=[0,0,0],schwaden=[];let funken=[],zeit=0,bw=1,bh=1,dist=40,rt=0;const V=new T.Vector3();
function groesse(w,h){bw=w;bh=h;cam.aspect=w/h;cam.updateProjectionMatrix();const t=Math.tan(cam.fov*PI/360);dist=Math.max(11/2/(t*cam.aspect),19/2/t)}
const schirm=(x,y,z)=>{V.set(x,y,z).project(cam);return[(V.x+1)/2*bw,(1-V.y)/2*bh]};
const spritz=(x,y,z,n,f)=>{for(let i=0;i<n&&funken.length<80;i++)funken.push({x,y,z,vx:(Math.random()-.5)*2.4,vy:1.4+Math.random()*1.8,vz:(Math.random()-.2)*1.8,t:0,l:.35+Math.random()*.3,s:.03+Math.random()*.03,f:f||0xffd23a})};

// ---------- Wer macht was? ----------
// Blickrichtung aus einer Strecke. goblin() rechnet dreh mal 1.12
const wer=[],froh=[];let gi=0,feuerT=5,spuck=0,ofen=0,gelock=0;
const blick=(dx,dz)=>Math.atan2(dx,dz)/1.12,G=(x,z,o)=>{const n=gi++;wer[n]=[x,z];if(z>rolle+8.5||z<rolle-15)return;if((froh[n]||0)>zeit)o=Object.assign({},o,{jubel:true,gang:zeit*9});goblin(Object.assign({x,y:.03,z,dreh:0,gang:zeit*3,geht:false,schlag:null,nr:1,zeug:'h',s:1.08},o));schatten(x,z,.26,.17)};
// Hin und her auf fester Strecke, an beiden Enden kurz anhalten. Gibt Ort, Blick und ob beladen zurück
const pendel=(W,v,ruh,ph)=>{const P=2*(W.g/v+ruh);let t=(zeit+ph*P)%P;const hin=t<P/2;if(!hin)t-=P/2;const f=Math.min(1,t*v/W.g),[x,z,dx,dz]=bei(W,hin?f*W.g:(1-f)*W.g),s=hin?1:-1;return{x,z,d:blick(dx*s,dz*s),hin,geht:f<1}};
const GOLDWEG=lauf(glatt([[1.95,2.4],[1.15,1.9],[-.35,.75],[-1.25,-.55],[-1.75,-1.55]],10)),KISTWEG=lauf(glatt([[-4.1,3.7],[-2.4,4.2],[-.1,4.6],[2.4,4.1],[3.9,3.75]],10)),WASSER=lauf(glatt([[-1.65,2.75],[-1.4,1.1],[-1.0,-.4],[-.75,-2.6]],10));
const RUNDE=lauf(glatt([[-1.15,.1],[-.2,-.35],[.55,.3],[.5,1.5],[-.2,2.15],[-1.1,1.6],[-1.45,.8],[-1.15,.1]],12)),FANGEN=lauf(glatt([[-2.5,4.35],[-1,4.95],[.9,4.75],[1.5,5.35],[.2,5.75],[-1.8,5.6],[-2.9,5.0],[-2.5,4.35]],12)),RENN=[0,0];
let ambossT=0,schippT=0;
// Das Schwein ist wieder ausgebüxt, und zwei Kinder spielen Fangen. Zwischendurch verschnaufen alle
function spass(dt){const puste=Math.sin(zeit*.35)>.72&&gelock<zeit;RENN[0]=(RENN[0]+dt*(puste?0:gelock>zeit?2.6:1.35))%RUNDE.g;const kind=Math.sin(zeit*.27+2)>.8;RENN[1]=(RENN[1]+dt*(kind?0:1.2))%FANGEN.g;
 const p=bei(RUNDE,RENN[0]),h=puste?0:Math.abs(Math.sin(zeit*13))*.07;schwein.an(p[0],.03+h,p[1],U*.92,0,Math.atan2(p[2],p[3]),puste?0:Math.sin(zeit*13)*.09);schatten(p[0],p[1],.27,.2);wer.schwein=[p[0],p[1]];
 const j=bei(RUNDE,(RENN[0]-.85+RUNDE.g)%RUNDE.g);G(j[0],j[1],{dreh:blick(j[2],j[3]),geht:!puste,gang:zeit*(puste?3:14),nr:2,arm:puste?-.3:-1.5,beide:1});
 for(const k of[0,1]){const q=bei(FANGEN,(RENN[1]-k*.75+FANGEN.g)%FANGEN.g);G(q[0],q[1],{dreh:blick(q[2],q[3]),geht:!kind,gang:zeit*(kind?9:13)+k,nr:k*4+1,s:.72,arm:k?-1.6:-2.5,beide:1,jubel:kind})}
 for(let i=0;i<3;i++){const x=((zeit*1.15+i*.8)%26)-12.5,z=-3.4-i*.75+Math.sin(zeit*.3)*1.2,y=3.3+Math.sin(zeit*.9+i)*.18,f=Math.sin(zeit*9+i*1.3)*.75;kraehe.an(x,y,z,U*.8,0,0,0);for(const q of[0,1])schwinge.an(x,y+.03,z,U*.8,q?f:-f,q?PI:0,0);schatten(x,z+.4,.13,.07)}}
// Drache: blinzelt, sieht sich um und pustet ab und zu Feuer
function drachen(dt,A){if(!A.drachen)return;if((feuerT-=dt)<0){feuerT=8+Math.random()*7;spuck=1.3}spuck-=dt;zahme.forEach((d,i)=>{if(!d.visible)return;const k=d.children[2],an=!i&&spuck>0,t=(zeit+i*1.7)%3.8;k.children[3].visible=t>3.66;k.rotation.y=-.16+Math.sin(zeit*.5+i*2)*.34;k.rotation.x+=((an?-.28:.1)-k.rotation.x)*Math.min(1,dt*7);k.children[1].rotation.x=an?.5:.06+Math.max(0,Math.sin(zeit*1.3+i))*.05;k.position.y=74+Math.sin(zeit*1.3+i)*2.5;d.children[1].rotation.z=.1+Math.sin(zeit*(an?11:1.1)+i)*(an?.22:.07);
  if(an&&spuck<1.05){const x=DRA[0][0]-.66+Math.sin(k.rotation.y)*.75,z=DRA[0][1]+1.05;for(let n=0;n<2;n++)funken.length<80&&funken.push({x,y:.95,z,vx:Math.sin(k.rotation.y)*2+(Math.random()-.5)*.9,vy:1.6+Math.random()*1.4,vz:1.2+Math.random()*.9,t:0,l:.4+Math.random()*.25,s:.09+Math.random()*.06,f:[0xffe25a,0xff9a2a,0xf0561a][n+(Math.random()*2|0)]})}})}
// Antippen: Goblins springen, das Schwein rennt los, der Drache pustet, der Kessel blubbert. Gibt zurück, wer es war
function stups(px,py,A){let b=null,bd=30;const d=(x,y,z,f,m)=>{const[a,c]=schirm(x,y,z),e=Math.hypot(a-px,c-py)/(m||1);if(e<bd){bd=e;b=f}};if(A.drachen)d(DRA[0][0],.7,DRA[0][1]+.3,()=>{spuck=1.3;feuerT=9;return'drache'},1.7);d(FEUER[0],.5,FEUER[1],()=>{spritz(FEUER[0],.8,FEUER[1],16,0x9ad04a);return'kessel'});if(wer.schwein)d(wer.schwein[0],.3,wer.schwein[1],()=>{gelock=zeit+2.5;return'schwein'},1.2);for(let i=0;i<gi;i++)d(wer[i][0],.35,wer[i][1],()=>{froh[i]=zeit+1.3;return'goblin'});return b&&b()}
function arbeit(dt,A){
 // Schmied am Amboss
 {const t=(zeit*1.25)%1,s=t<.62?t/.62*.0:(t-.62)/.38,h=t<.62?0:Math.sin(s*PI);G(-2.52,2.86,{dreh:.35,zeug:'k',nr:4,schlag:t<.55?1-Math.pow(t/.55,2):t<.68?(t-.55)/.13:1});if((ambossT-=dt)<0&&t>.66&&t<.74){ambossT=.6;spritz(-2.45,.42,2.72,7)}}
 // Heizer schaufelt Kohle in das Maul des Ofens, wenn einer steht. Sonst mauert er
 {const t=(zeit*.55)%1,x=A.schmelze?2.45:2.15,z=A.schmelze?3.12:2.75;G(x,z,{dreh:A.schmelze?2.25:1.4,zeug:A.schmelze?'s':'k',nr:7,schlag:t<.5?t*2:1-(t-.5)*2});if(A.schmelze&&(schippT-=dt)<0&&t>.45&&t<.55){schippT=1.2;spritz(2.85,.35,2.75,6,0xff9a2a)}}
 // Koch rührt im Kessel, die Hungrigen sitzen auf den Stämmen
 G(FEUER[0],FEUER[1]-.62,{chefkoch:1,zeug:'l',nr:0,arm:-1.25+Math.sin(zeit*2.4)*.28,armz:Math.cos(zeit*2.4)*.35});
 [[-1.02,-.12,1.1,2],[-1.0,.36,1.3,5],[1.02,-.12,-1.1,8],[1.0,.36,-1.3,3]].slice(0,A.leute>30?4:A.leute>12?3:2).forEach(([x,z,d,n],i)=>{const froh=A.jubel>0||Math.sin(zeit*.7+i*1.9)>.93;G(FEUER[0]+x,FEUER[1]+z,{dreh:d,nr:n,sitz:1,jubel:froh,gang:zeit*(froh?9:2)+i})});
 // Träger bringen Gold von der Schmelze zum Drachenhort
 if(A.schmelze)for(let j=0;j<(A.leute>25?3:2);j++){const p=pendel(GOLDWEG,.95,.8,j/3+.1),k=Math.abs(Math.sin(zeit*9+j))*.03;G(p.x,p.z,{dreh:p.d,geht:p.geht,gang:zeit*9+j,nr:j*3+1,arm:p.hin?-2.9:null,beide:p.hin});if(p.hin)barren.an(p.x,.86+k,p.z,U*1.05,0,p.d*1.12+PI/2,0)}
 // Kisten zwischen den Hütten, Wasser für die Schmiede
 {const p=pendel(KISTWEG,.8,1.2,.2);G(p.x,p.z,{dreh:p.d,geht:p.geht,gang:zeit*8,nr:2,arm:-2.9,beide:1});last.an(p.x,.86,p.z,U,0,p.d,0)}
 if(A.leute>18){const p=pendel(WASSER,.9,1.6,.6);G(p.x,p.z,{dreh:p.d,geht:p.geht,gang:zeit*9,nr:5,zeug:A.zeug})}
 // Runenmeister, um ihn kreisen Zeichen
 {const x=2.05,z=-1.75;G(x,z,{dreh:.1,chef:1,zeug:'z',nr:9,arm:-1.5+Math.sin(zeit*1.3)*.25,gang:zeit*2});for(let i=0;i<3;i++){const a=zeit*1.6+i*2.09;funke.an(x+Math.cos(a)*.42,.78+Math.sin(zeit*2+i)*.08,z+Math.sin(a)*.32,.055,0,a,0,0x8fe8ff)}}
 // Einer putzt den Drachen oder flicht am Nest
 G(-1.95,-1.72,{dreh:-1.75,nr:6,zeug:'h',arm:-1.55+Math.sin(zeit*6)*.4,gang:zeit*6});
}
// Die neuen Viertel: Zecher, Schmied, Wachen und Träger, sobald ihr Haus steht
const SCHATZWEG=lauf(glatt([[2.2,3.3],[.5,4.2],[-.05,6],[-.05,10],[.3,13],[2.1,14]],10)),steht=(k,l)=>haeuser[k]&&haeuser[k].l>=(l||1);let hammerT=0;
function unten(dt,A){if(rolle<-.5)return;
 if(steht('bier')){[[-3.95,9.55,.5],[-2.1,9.75,-.5],[-3.2,10.0,.1]].slice(0,1+haeuser.bier.l).forEach(([x,z,d],i)=>{const j=Math.sin(zeit*.8+i*2.1)>.55;G(x,z,{dreh:d,nr:i*3+2,arm:j?-2.5:-1.2+Math.sin(zeit*2+i)*.15,jubel:j,gang:zeit*(j?9:2)+i})})}
 if(steht('schmied')){const t=(zeit*1.4+.4)%1;G(1.95,9.55,{dreh:.5,zeug:'k',nr:8,schlag:t<.55?1-Math.pow(t/.55,2):t<.68?(t-.55)/.13:1});if((hammerT-=dt)<0&&t>.66&&t<.76){hammerT=.5;spritz(2.1,.42,9.45,6)}}
 if(steht('huette'))for(let i=0;i<Math.min(3,1+haeuser.huette.l);i++){const w=Math.sin(zeit*.5+i*2)>0;G(-3.7+i*.95,13.95+(i%2)*.3,{dreh:Math.sin(zeit*.6+i)*.8,nr:i*2+3,s:i===1?.74:1,jubel:w&&i===1,gang:zeit*(w?8:2)+i})}
 if(steht('schatz')){for(const x of[2.05,3.85])G(x,13.95,{dreh:x<3?-.15:.15,chef:1,zeug:'l',nr:6,arm:-.5});for(let j=0;j<2;j++){const p=pendel(SCHATZWEG,.95,1.2,j*.5+.2),k=Math.abs(Math.sin(zeit*9+j))*.03;G(p.x,p.z,{dreh:p.d,geht:p.geht,gang:zeit*9+j,nr:j*4+1,arm:p.hin?-2.9:null,beide:p.hin});if(p.hin)barren.an(p.x,.86+k,p.z,U*1.05,0,p.d*1.12+PI/2,0)}}
 if(RANG>=6)G(3.0+Math.sin(zeit*.3)*.6,11.35,{dreh:PI*.9,nr:5,gang:zeit*4,arm:-1.1});
 if(RANG>=5)for(const x of[-1.62,1.5])G(x,15.05,{y:1.32,dreh:Math.sin(zeit*.4+x)*.7,chef:1,nr:9,s:.95})}
// Loren: Von jeder laufenden Mine kommen volle zur Schmelze und fahren leer zurück. Alle haben denselben Takt, so begegnen sie sich nie auf einem Gleis
const LV=1.25,TAKT=2*Math.max(...GL.map(g=>g.g))/LV+3;
function loren(dt,A){A.foerdert.forEach((an,n)=>{if(!an)return;const g=GL[n],d=g.g/LV;for(let j=0;j<2;j++){const t=(zeit+d+(j*3+n)*TAKT/6)%TAKT;let u,hin=1,voll=1;if(t<d&&t+dt>=d){ofen=.5;spritz(PLATZ.schmelze[0],1.35,PLATZ.schmelze[1]+.3,12,GOLD)}if(t<d)u=t*LV;else if(t<d+1.3){u=g.g;voll=t<d+.5}else if(t<2*d+1.3){u=g.g-(t-d-1.3)*LV;hin=0;voll=0}else continue;
  const[x,z,ax,az]=bei(g,u,hin?-.27:.27),s=hin?1:-1,dx=ax*s,dz=az*s,ry=Math.atan2(-dz,dx),geht=t<d||!hin,k=u<.5&&n>=0?Math.max(.0,u/.5):1;if(k<.3)continue;karre.an(x,.03+(geht?Math.abs(Math.sin(zeit*14+j))*.012:0),z,U*1.05*k,0,ry,0);if(voll)klumpen[n].an(x,.03,z,U*1.05*k,0,ry,0);if(voll&&!geht&&Math.random()<dt*14)spritz(x+.2,.5,z,1,wf([0xd07a3a,0xa8ecff,0xff7a3a],[0xf2a62c,0xff98c6,0xffe23a])[n]);schatten(x,z,.34,.22);
  if(k>=1)G(x-dx*.47,z-dz*.47,{dreh:blick(dx,dz),geht,gang:zeit*10+j*2+n,nr:n*3+j,arm:-1.35,beide:1})}})}
// B: {offen:[1|0 je Berg], foerdert:[1|0], drachen, leute, jubel, schmelze, zeug}
function bild(dt,A){dt*=.68;zeit+=dt;rolle+=(rollZiel-rolle)*Math.min(1,dt*16);const z0=-6.6+rolle;cam.position.set(0,Math.sin(NEIG)*dist,z0+Math.cos(NEIG)*dist);cam.lookAt(0,0,z0);cam.updateMatrixWorld();
 for(const k in haeuser){const h=haeuser[k];if(h.t<.6){h.t+=dt;const a=Math.min(1,h.t/.6);h.g.scale.set(h.s*(1+Math.sin(a*PI*2)*.12*(1-a)),h.s*(a<.4?.55+a*1.5:1+Math.sin((a-.4)*8)*.13*(1-a)),h.s)}}
 if((ofen-=dt)>0&&haeuser.schmelze&&haeuser.schmelze.t>=.6){const h=haeuser.schmelze,a=Math.sin(ofen*2*PI)*.07;h.g.scale.set(h.s*(1+a),h.s*(1-a),h.s)}
 gi=0;SCH.leer();for(const[x,z,a,b]of FEST)schatten(x,z,a,b);for(const k in haeuser)if(k!=='hort'){const[x,z]=PLATZ[k],kn=k==='runen'?.72:1.05;schatten(x+.15,z-.1,kn,k==='runen'?.55:.75)}for(const k in SCHMUCK)for(const q_ of SCHMUCK[k])if(q_.g.visible)for(const[x,z,a,b]of q_.sh)schatten(x,z,a,b);for(const q_ of[-1,1])for(let i=RANG<5?0:1;i<5;i++)schatten(q_*(1.55+i*.92),zaunZ,.5,.16);NEST.visible=!A.drachen;zahme.forEach((d,i)=>{d.visible=i<A.drachen;if(d.visible){d.children[0].scale.y=1+Math.sin(zeit*1.3+i)*.018;schatten(DRA[i][0],DRA[i][1],i?1.2:1.45,i?.5:.6)}});
 const alle=[karre,...klumpen,barren,last,funke,schwein,kraehe,schwinge];for(const v of alle)v.leer();loren(dt,A);arbeit(dt,A);unten(dt,A);spass(dt);drachen(dt,A);
 funken=funken.filter(p=>(p.t+=dt)<p.l);for(const p of funken){p.vy-=9*dt;p.x+=p.vx*dt;p.y=Math.max(.03,p.y+p.vy*dt);p.z+=p.vz*dt;funke.an(p.x,p.y,p.z,p.s*(1-p.t/p.l*.6),p.t*9,p.t*7,0,p.f)}
 // Flammen unter dem Kessel
 for(let i=0;i<6;i++){const t=(zeit*1.5+i/6)%1,a=i*2.4;funke.an(FEUER[0]+Math.cos(a)*.13*(1-t*.5),.08+t*.42,FEUER[1]+.1+Math.sin(a)*.1,.115*(1-t),0,zeit*3+i,.4,t<.35?0xffe25a:t<.7?0xff9a2a:0xf0561a)}
 for(const v of alle)v.fertig();SCH.fertig();
 // Rauch und Nebel
 if((rt-=dt)<0){rt=.42;schwaden.push({x:FEUER[0]+.05,y:.95,z:FEUER[1],s:.13,t:0,f:0xd8e8b0});if(A.schmelze){const l=Math.min(3,A.schmelze);schwaden.push({x:PLATZ.schmelze[0]-.02,y:(76+l*22)*.0172,z:PLATZ.schmelze[1],s:.24,t:0,f:0xa49a96})}if(A.offen[2]&&!REG)schwaden.push({x:BERG[2].x,y:BERG[2].h-.1,z:BERG[2].z,s:.42,t:0,f:0x8a7470});if(haeuser.taverne&&haeuser.taverne.l>1)schwaden.push({x:PLATZ.taverne[0]-.85,y:1.75,z:PLATZ.taverne[1]-.7,s:.16,t:0,f:0xb0a69c})}
 wolke.leer();for(let i=schwaden.length-1;i>=0;i--){const p=schwaden[i];p.t+=dt;if(p.t>2.2){schwaden.splice(i,1);continue}const a=p.t/2.2;wolke.an(p.x+a*.45,p.y+a*1.2,p.z,p.s*(.5+a)*(a>.6?(1-a)*2.5:1),0,a*2,0,p.f)}
 for(let n=0;n<3;n++){nebel[n]+=((A.offen[n]?0:1)-nebel[n])*Math.min(1,dt*1.3);if(nebel[n]<.07)continue;const b=BERG[n];for(let i=0;i<30;i++){const a=hash(i,n+20)*PI*2,e=.25+hash(i,n+21)*.95,h=hash(i,n+22),s=(.62+hash(i,n+23)*.62)*nebel[n],weit=1+(1-nebel[n])*1.6;wolke.an(b.x+(Math.cos(a)*b.r*e*(1.2-h*.65)+Math.sin(zeit*.25+i)*.2)*weit,.35+h*b.h*.88,b.z+b.r*(.55+Math.abs(Math.sin(a))*.6)*(1.1-h*.75),s,0,i,0,i%3?0xf4f1fb:0xd6d2ea)}}wolke.fertig()}
return{sz,cam,HAUS,wachse,rolleAuf,get rolle(){return rollZiel},get proM(){return bh/(2*Math.tan(cam.fov*PI/360)*dist)*Math.sin(NEIG)},klirr(){ofen=.45;spritz(PLATZ.schmelze[0]-.35,.75,PLATZ.schmelze[1]+1,3,GOLD)},bild,stups,haus,schirm,groesse,PLATZ,BERG,tor,nebel,haeuser}};
})();
