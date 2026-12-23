// Meeresgrund in 3D: Spielplan, Quallen, Schalen, Korallen, Truhe, Schneckenrohr und in der Mitte die große Krake
(()=>{
const RP=globalThis.RP,B=RP.b3;if(!B)return;
const{T,std,col,farbe,index,rohr,dreh,at,mix,cl,sst,rein,netz,glas,licht,M,scene}=B,S=RP.S,TB=RP.T,PI=Math.PI,TAU=PI*2,hyp=Math.hypot;
let sa=11;const rnd=()=>(sa=sa*16807%2147483647)/2147483647;
const zeit={value:0};

// ---------- Lichtnetz der Wasseroberfläche wandert über die Platte ----------
B.platteM.onBeforeCompile=s=>{s.uniforms.uZ=zeit;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vPl;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPl=position.xz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 varying vec2 vPl;uniform float uZ;
 float netzL(vec2 p,float t){vec2 i=p;float c=1.;for(int n=0;n<3;n++){float q=t*(1.-3.5/float(n+1));i=p+vec2(cos(q-i.x)+sin(q+i.y),sin(q-i.y)+cos(q+i.x));c+=1./length(vec2(p.x/(sin(i.x+q)/.006),p.y/(cos(i.y+q)/.006)));}c/=3.;c=1.17-pow(c,1.4);return pow(abs(c),8.);}`)
 .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float k=netzL(mod(vPl*.030,6.2831)-250.,uZ*.35);totalEmissiveRadiance+=min(k,1.2)*vec3(.10,.24,.25)*(.4+diffuseColor.rgb);}')};

// ---------- Werkstoffe der Meerestiere ----------
// Haut: weich durchscheinender Rand, dazu die Leuchtpunkte aus der Karte
const haut=(o)=>{const m=std(Object.assign({roughness:.3,metalness:0,envMapIntensity:.75},o));m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','{float f=1.-abs(dot(normalize(vViewPosition),normalize(normal)));outgoingLight+=diffuseColor.rgb*vec3(1.2,.85,.7)*pow(f,2.2)*.8;}\n#include <opaque_fragment>')};return m};
const gelee=glas('#ff8fd0',.42,{roughness:.1,rand:.6}),geleeR=std({color:0xff5fb0,emissive:0xff3fa0,emissiveIntensity:.55,roughness:.3});

// ---------- Spielplan ----------
const CX=188,GOLD='#ffd98a';
B.PFEILE=[['orbL',44,398,-.2,'#ffd23f'],['A',84.5,392,-.08,'#ff5a5f'],['zelt',129,384,-.04,'#ffa62e'],['bank',188,378,0,'#7ee081'],['wheel',256,380,.06,'#ff8fd0'],['B',291.5,392,.08,'#4de3e3'],['orbR',332,398,.2,'#ffd23f']];
B.PERLEN=[[128,470],[161,492],[215,492],[248,470]];B.XZ=566;
const riff=new Image();riff.onload=()=>B.neuDruck&&B.neuDruck();riff.src='../art/tiefe/riff.webp';
B.platte=k=>{const D=RP.druck,W=RP.W,HT=RP.HT,c=document.createElement('canvas');Y0=TB.y0||0;c.width=W*k;c.height=(HT-Y0)*k;const g=c.getContext('2d');g.scale(k,k);g.translate(0,-Y0);
 const v=g.createLinearGradient(0,0,0,HT);v.addColorStop(0,'#1fb8d8');v.addColorStop(.5,'#0c6fb0');v.addColorStop(1,'#0a2f66');g.fillStyle=v;g.fillRect(0,Y0,W,HT-Y0);
 if(riff.naturalWidth){const h=W*riff.naturalHeight/riff.naturalWidth;const H=Math.max(h*1.12,HT-Y0+4),B=Math.max(W+12,H*(W+12)/(h*1.12));g.drawImage(riff,(W-B)/2,HT-H,B,H);const o=g.createLinearGradient(0,0,0,380);o.addColorStop(0,'rgba(6,64,140,.74)');o.addColorStop(.6,'rgba(6,64,140,.5)');o.addColorStop(1,'rgba(6,64,140,0)');g.fillStyle=o;g.fillRect(0,Y0,W,380-Y0)}
 // Ruhe in der Mitte, damit die Kugel zu sehen ist; unten sandiger Grund
 let r=g.createRadialGradient(CX,470,30,CX,470,250);r.addColorStop(0,'rgba(4,44,92,.72)');r.addColorStop(.6,'rgba(4,44,92,.4)');r.addColorStop(1,'rgba(4,44,92,0)');g.fillStyle=r;g.fillRect(0,0,W,HT);
 // Strahlen, die zu den Schüssen führen
 g.save();g.globalCompositeOperation='screen';for(const[,x,y,,f]of B.PFEILE){const q=g.createLinearGradient(x,y,CX+(x-CX)*.25,640);q.addColorStop(0,f+'38');q.addColorStop(.75,f+'00');g.fillStyle=q;g.beginPath();g.moveTo(x-13,y+8);g.lineTo(x+13,y+8);g.lineTo(CX+(x-CX)*.25+3,650);g.lineTo(CX+(x-CX)*.25-3,650);g.fill()}g.restore();
 // Sand unter den Flippern
 r=g.createRadialGradient(CX,830,20,CX,830,240);r.addColorStop(0,'#ffe2a6');r.addColorStop(.45,'rgba(240,182,104,.9)');r.addColorStop(.72,'rgba(190,120,90,.35)');r.addColorStop(1,'rgba(120,80,90,0)');g.fillStyle=r;g.fillRect(0,560,W,HT-560);
 g.lineCap='round';for(let i=0;i<9;i++){g.strokeStyle=i%2?'rgba(150,84,40,.22)':'rgba(255,246,214,.3)';g.lineWidth=2;g.beginPath();for(let x=20;x<=356;x+=6){const y=690+i*11+5*Math.sin(x*.045+i*1.3)+Math.pow((x-CX)/60,2)*2.4;x===20?g.moveTo(x,y):g.lineTo(x,y)}g.stroke()}
 const stern=(x,y,R,w,a,b)=>{g.save();g.translate(x,y);g.rotate(w);g.beginPath();for(let i=0;i<10;i++){const q=i*PI/5,e=i%2?R*.42:R;g.lineTo(Math.sin(q)*e,-Math.cos(q)*e)}g.closePath();g.lineJoin='round';g.lineWidth=R*.42;g.strokeStyle='#4a1a2a';g.stroke();g.lineWidth=R*.28;g.strokeStyle=a;g.stroke();g.fillStyle=a;g.fill();g.fillStyle=b;for(let i=0;i<5;i++){const q=i*TAU/5;for(const e of[.25,.5,.75]){g.beginPath();g.arc(Math.sin(q)*R*e,-Math.cos(q)*R*e,R*.07,0,TAU);g.fill()}}g.restore()};
 stern(158,724,13,.3,'#ff6f4a','#ffd9a0');stern(226,738,9,-.4,'#ffb03a','#fff0c0');
 // Strudel-Zeichen in der Mitte mit goldenem Tau
 g.save();g.translate(CX,452);g.fillStyle='rgba(3,34,74,.75)';g.beginPath();g.arc(0,0,27,0,TAU);g.fill();for(let a=0;a<3;a++){g.strokeStyle='#7fe9ee';g.lineWidth=5;g.beginPath();for(let t=0;t<=30;t++){const w=a*TAU/3+t*.1,q=3+t*.68;g.lineTo(q*Math.cos(w),q*Math.sin(w))}g.stroke()}g.lineWidth=5;g.strokeStyle='#6a3a10';g.beginPath();g.arc(0,0,28.5,0,TAU);g.stroke();g.lineWidth=3.4;g.strokeStyle=GOLD;g.stroke();g.lineWidth=1.2;g.strokeStyle='#a8691c';for(let i=0;i<40;i++){const w=i/40*TAU;g.beginPath();g.moveTo(27*Math.cos(w),27*Math.sin(w));g.lineTo(30*Math.cos(w+.09),30*Math.sin(w+.09));g.stroke()}g.restore();
 // Perlenbogen
 g.strokeStyle='rgba(255,217,138,.55)';g.lineWidth=1.6;g.beginPath();g.arc(CX,432,69,.25,PI-.25);g.stroke();
 for(const[id,x,y,rot,f]of B.PFEILE)D.insert(g,'arrow',x,y,f,false,{rot,s:.8});
 B.PERLEN.forEach(([x,y],i)=>{D.insert(g,'dot',x,y,D.P.rideCols[i],false,{r:14});g.globalAlpha=.75;D.icon(g,i,x,y,'#fff');g.globalAlpha=1});
 for(let i=2;i<=6;i++){D.insert(g,'dot',148+(i-2)*20,B.XZ,D.C.gold,false,{r:7.5});D.label(g,i+'x',148+(i-2)*20,B.XZ+.5,{size:8,col:'#ffe9b8',lw:2,sp:0})}
 D.insert(g,'dot',CX,HT-134,'#7ee081',false,{r:11});for(const x of[26,350])D.insert(g,'dot',x,HT-208,D.C.red,false,{r:8});TB.lanes.forEach(l=>D.insert(g,'dot',l.x,l.y+26,D.C.gold,false,{r:7}));
 for(const[t,x,y,s]of[['WRACK',84.5,420,8],['TRUHE',129,411,8],['KRAKE',CX,406,9],['ROHR',291.5,420,8]])D.label(g,t,x,y,{size:s,col:'#fff3d2',stroke:'rgba(2,24,56,.9)',lw:3});
 g.fillStyle='#0a2440';g.fillRect(368,80,30,HT);return c};
const blink=(f,p=0)=>((B.uhr*f+p)%1)<.5;
B.lit=(k,i)=>{const G=RP.G,m=G.mode&&RP.MODES[G.mode.i].id;if(k!=='shot')return RP.druck.lit(k,i);if(G.target===i)return blink(5)?1:.15;
 if(i==='zelt')return G.mb?(blink(3,.5)?1:.2):G.lose||G.zelt&&!G.mode?(blink(1.6)?1:.2):0;
 if(i==='bank')return G.lock||G.sup?(blink(4)?1:.1):m==='riesenrad'?(blink(2)?1:.3):G.mb?0:.55;
 if(i==='A'||i==='B'){if(G.mb)return G.jk&&G.jk[i]?.15:blink(3,i==='A'?0:.5)?1:.2;if(S.time<G.inT[i==='A'?1:0])return 1;if(m==='achterbahn')return blink(2)?1:.3}
 if(m==='karussell'&&(i==='wheel'||i==='orbR'||i==='orbL'))return blink(2)?1:.3;return G.state==='plunge'?.25+.75*Math.pow(.5+.5*Math.sin(B.uhr*3-B.PFEILE.findIndex(p=>p[0]===i)*.8),4):.42};

// ---------- Quallen ----------
const quallen=[];
function quallenBau(){for(const b of S.bumpers){const g=new T.Group(),r=b.r;
 netz(dreh([[r+5,0],[r+5,2],[r+3.6,3.4],[r-1,3.4],[r-3,2.4]],40),M.chrom,{in:g});
 // Schirm aus klarem Gelee mit gewelltem Saum, innen ein leuchtender Kern
 const sg=new T.SphereGeometry(1,48,24,0,TAU,0,PI*.62),p=sg.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const a=Math.atan2(z,x),q=hyp(x,z),u=1-(y+.36)/1.36,w=sst(.55,1,u);const k=1+w*.09*Math.sin(a*12);p.setXYZ(i,x*(r+3.5)*k,(y*.92+.12)*(r+4)+w*1.6*Math.cos(a*12),z*(r+3.5)*k)}sg.computeVertexNormals();
 const dom=new T.Group();dom.position.y=13;g.add(dom);const s1=netz(sg,gelee,{in:dom,wirf:true,nimm:false});s1.renderOrder=4;
 const kern=netz(new T.SphereGeometry(r*.5,20,14),geleeR.clone(),{in:dom,wirf:false});kern.scale.set(1,.75,1);kern.position.y=3;
 for(let i=0;i<4;i++){const a=i/4*TAU+PI/4,q=netz(new T.TorusGeometry(r*.24,1.3,8,18),kern.material,{in:dom,wirf:false});q.position.set(Math.cos(a)*r*.44,r*.62,Math.sin(a)*r*.44);q.rotation.x=PI/2}
 for(let i=0;i<10;i++){const a=i/10*TAU,L=[];for(let j=0;j<=8;j++){const u=j/8;L.push([Math.cos(a)*(r*.74+1.8*Math.sin(u*7+i)),mix(6,-9,u),Math.sin(a)*(r*.74+1.8*Math.cos(u*7+i))])}netz(rohr(L,u=>mix(1.5,.6,u),6),kern.material,{in:dom,wirf:false})}
 scene.add(g);quallen.push({b,g,dom,kern,s1})}}

// ---------- Muscheln mit Perle ----------
function schale(R0,wolb){const g=new T.BufferGeometry(),P=[],I=[],C=[],nu=60,nv=14,q=new T.Color();for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=i/nu,v=j/nv,a=mix(-1.12,1.12,u),rip=Math.abs(Math.sin(u*PI*9)),rr=R0*v*(1+.045*(rip-.5)*v)*(1-.1*Math.pow(Math.abs(a)/1.12,3)),h=wolb*Math.sin(Math.pow(v,.75)*PI*.62)*Math.cos(a*.95)+rip*1.05*v;P.push(Math.sin(a)*rr*1.12,h,-R0*.45+Math.cos(a)*rr*1.05);
  q.set('#fff3e6').lerp(col('#ff9db4'),.25+.6*sst(.1,.9,v)*(1-rip*.55)).lerp(col('#d9568f'),(1-sst(0,.2,v))*.6);C.push(q.r,q.g,q.b)}
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+1,c=a+nv+1,d=c+1;I.push(a,b,c,b,d,c)}g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g}
const schalM=std({vertexColors:true,roughness:.25,metalness:.12,envMapIntensity:1.1,side:T.DoubleSide});
const perlM=()=>std({color:0xfdf4f2,roughness:.12,metalness:.35,envMapIntensity:1.5,emissive:0xff8fd0,emissiveIntensity:0});
B.schalen=drops=>{TB.drops.forEach((d,i)=>{const g=new T.Group(),q=netz(schale(19,5),schalM,{in:g});q.scale.y=-1;q.rotation.x=-PI/2-.62;q.position.set(0,12,3);netz(new T.SphereGeometry(3.4,16,12),M.gold,{in:g}).position.set(0,3,3);g.position.set(d.x,0,340);scene.add(g);drops.push(g)})};

// ---------- Korallen, Seegras, Steine ----------
function koralle(x,z,h,c1,c2,n=7,gross=1){const A=col(c1),Z=col(c2),fc=(q,X,y)=>q.copy(A).lerp(Z,sst(h*.35,h*1.05,y-(B.hebe||0)));
 const y0=B.hebe||0;rein(M.matt,at(new T.SphereGeometry(h*.26*gross,14,10),x,y0+h*.08,z),c1);
 for(let i=0;i<n;i++){const a=i/n*TAU+rnd()*.5,l=h*(i%2?.72:1)*(.85+rnd()*.3),sp=h*.42*gross*(i%2?1:.55),P=[];for(let j=0;j<=6;j++){const u=j/6;P.push([x+Math.cos(a)*sp*Math.pow(u,.8)+Math.sin(u*5+i)*.5,y0+1+l*u,z+Math.sin(a)*sp*Math.pow(u,.8)])}
  rein(M.matt,rohr(P,u=>h*.105*(1-.25*u),8),fc);const e=P[6];rein(M.matt,at(new T.SphereGeometry(h*.125,10,8),e[0],e[1],e[2]),c2)}}
function stein(x,z,r,c='#5b7f86'){const g=new T.IcosahedronGeometry(r,2),p=g.attributes.position,w=rnd()*9;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),k=1+.13*Math.sin(X/r*3+w)+.1*Math.sin(Z/r*4+w*2)+.08*Math.sin(Y/r*5);p.setXYZ(i,X*k,Y*k*.62,Z*k)}g.computeVertexNormals();rein(M.matt,at(g,x,(B.hebe||0)+r*.3,z),(q,X,Y,Z,n)=>q.set(c).multiplyScalar(.62+.5*Math.max(0,n)))}
function gras(x,z,h,c='#2fbf8a'){for(let k=0;k<4;k++){const P=[],w=rnd()*6,a=rnd()*TAU,ox=(rnd()-.5)*7,oz=(rnd()-.5)*6;for(let i=0;i<=8;i++){const u=i/8;P.push([x+ox+Math.sin(u*4+w)*3*u+Math.cos(a)*u*6,(B.hebe||0)+h*(.7+.1*k)*u,z+oz+Math.cos(u*3+w)*2*u])}rein(M.lack,rohr(P,u=>1.7*(1-u*.85),6),(q,X,y)=>q.set('#0f6f63').lerp(col(c),sst(0,h,y-(B.hebe||0))))}}
// Kunststoffplatten über den Inseln, darauf Korallen und Steine
function insel(P,h,c){const s=new T.Shape();P.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));s.lineTo(P[0][0],P[0][1]);const g=new T.ExtrudeGeometry(s,{depth:2.4,bevelEnabled:true,bevelSize:1,bevelThickness:1,bevelSegments:3});g.applyMatrix4(new T.Matrix4().makeRotationX(PI/2));g.translate(0,h+2.4,0);rein(M.lack,g,c)}
function schmuck(){const h=B.H,K=[['#d8426c','#ffb8c4'],['#e08b2e','#ffe19a'],['#7a4fd0','#d9b8ff'],['#18a79a','#b6fff0']];
 for(const s of[0,1]){const m=x=>s?376-x:x;insel([[1,352],[8,352],[32,410],[32,428],[8,484],[1,484]].map(p=>[m(p[0]),p[1]]),h,'#0c5f7a');
  const auf=(f)=>{const y0=h+2;const z=B.hebe;B.hebe=y0;f();B.hebe=z};
  for(const[x,z,l,f]of[[11,388,17,0],[20,416,22,1],[11,444,18,2]])auf(()=>koralle(m(x),z,l,...K[(f+s*2)%4],8));auf(()=>stein(m(8),466,8));auf(()=>gras(m(8),368,22))}
 // Boden der Lagune
 for(const[x,z,l,f]of[[118,262,19,2],[62,238,16,1]])koralle(x,z,l,...K[f],8);koralle(256,238,0.01,...K[0],3);koralle(302,254,16,...K[0],8);
 stein(126,274,9);gras(300,300,24);gras(112,286,18)}

// ---------- Schatztruhe ----------
let truheL=0;
function truhe(){const x=129,z=286,holz='#9a5a2c',f=(q,X,Y,Z)=>q.set(Math.sin(Y*2.1)>.55?'#6f3d1a':holz);const g0=[],put=(g,c,m=M.lack)=>{at(g,0,0,0,0,0,0,.74);at(g,x,21,z);rein(m,g,c)};
 put(at(new T.RoundedBoxGeometry(46,17,27,2,2),0,8.5,0),f);
 const de=new T.CylinderGeometry(13.5,13.5,46,24,1,false,0,PI);at(de,0,0,0,0,0,PI/2);at(de,0,20,-11,-.75);put(de,f);
 for(const k of[-17,0,17]){put(at(new T.RoundedBoxGeometry(4,18,28.6,2,1),k,8.7,0),'#fff',M.gold);const t=new T.TorusGeometry(13.9,1.5,8,20,PI);at(t,0,0,0,0,PI/2);at(t,k,20,-11,-.75);put(t,'#fff',M.gold)}
 for(let i=0;i<46;i++){const a=rnd()*38-19,b=rnd()*18-9,y=17+3.5*(1-Math.abs(a)/22)+rnd()*2.5;if(i%5===0)put(at(new T.SphereGeometry(2.7,12,10),a,y+1,b),'#fff6f2',M.perl);else put(at(new T.CylinderGeometry(3,3,.9,14),a,y,b,rnd()*.9-.45,0,rnd()*.9-.45),'#fff',M.gold)}
 rein(M.dunkel,at(new T.CylinderGeometry(13,13,.6,28),129,.5,312));rein(M.gold,at(new T.TorusGeometry(13.4,1.7,10,30),129,1.2,312,PI/2))}
// ---------- Nautilus: großes Schneckenhaus über der Windung der blauen Bahn, die Kugel taucht hinein und kommt vorn heraus ----------
let nautilus;function nautilusBau(){const N=150,win=2.35*TAU,P=[],rf=u=>1.6+17*Math.pow(u,1.55);for(let i=0;i<=N;i++){const u=i/N,a=-.35-win*(1-u),q=1+25*Math.pow(u,1.45);P.push([Math.cos(a)*q,9*(1-u),Math.sin(a)*q])}
 const g=rohr(P,rf,26),m=27;const cr=col('#fff0d8'),br=col('#c4431f'),go=col('#f0a94a');farbe(g,(c,x,y,z,n,i)=>{const u=Math.floor(i/m)/N,j=(i%m)/26*TAU,st=Math.sin(Math.pow(u,1.15)*64+Math.sin(j)*1.1);c.copy(cr).lerp(go,.25+.2*Math.sin(j));c.lerp(br,sst(.05,.4,st)*sst(1,.72,u)*(.55+.45*Math.sin(j)))});
 nautilus=new T.Group();const h=netz(g,M.perl,{in:nautilus});h.scale.y=.82;
 const e=P[N],w=-.35+PI/2;const ri=netz(new T.TorusGeometry(rf(1),1.7,10,34),M.gold,{in:nautilus});ri.position.set(e[0],e[1],e[2]);ri.rotation.y=-w+PI/2;ri.scale.y=.82;const du=netz(new T.CircleGeometry(rf(1)-.4,30),M.dunkel,{in:nautilus,wirf:false});du.position.copy(ri.position);du.rotation.y=-w+PI/2;du.scale.y=.82;
 nautilus.position.set(322,66,164);nautilus.rotation.y=-1.35;nautilus.scale.setScalar(.95);scene.add(nautilus)}

// ---------- Tiefenmesser rechts, Perlenziele, Drehschild ----------
let schildR;const ziele=[];
function anzeigen(){
 for(const t of TB.shoot){const g=new T.Group(),dx=188-t.x,nx=Math.sign(dx);const nn=t.s,tx=nn.bx-nn.ax,tz=nn.by-nn.ay,ll=hyp(tx,tz);let ax=-tz/ll,az=tx/ll;if(ax*nx<0){ax=-ax;az=-az}g.position.set(t.x+ax*3,13,t.y+az*3);g.rotation.y=Math.atan2(ax,az);
  const ri=netz(new T.TorusGeometry(7,2,10,26),M.gold,{in:g});const m=perlM();m.color=col('#eafffb');m.emissive=col('#35ffb0');const p=netz(new T.SphereGeometry(5.6,20,16),m,{in:g});p.scale.z=.6;p.position.z=.6;g.rotation.x=0;scene.add(g);ziele.push({g,m,t})}
 schildR=new T.Group();const pl=netz(farbe(new T.RoundedBoxGeometry(26,18,1.6,3,.7),'#e5382f'),M.lack,{in:schildR});const e=netz(new T.TorusGeometry(5,1.3,8,18),M.gold,{in:schildR});e.position.z=.9;schildR.position.set(29,19,300);scene.add(schildR);rein(M.chrom,rohr([[12,2,300],[12,19,300],[29,19,300],[46,19,300],[46,2,300]],1.1,6))}

// ---------- Krake ----------
// Form des Kopfes als Strahl aus der Mitte: großer Mantel, eingezogene Stirn, breites Gesicht
const kopfR=(x,y,z)=>{const e=(cx,cy,cz,a,b,c)=>{const A=x*x/a/a+y*y/b/b+z*z/c/c,H=-(x*cx/a/a+y*cy/b/b+z*cz/c/c),C=cx*cx/a/a+cy*cy/b/b+cz*cz/c/c-1,q=H*H-A*C;return q<0?0:(-H+Math.sqrt(q))/A};
 const p=7,r1=e(0,.36,-.1,.98,1.02,.92),r2=e(0,-.36,.12,.92,.58,.8);return Math.pow(Math.pow(r1,p)+Math.pow(r2,p),1/p)};
const vorn=(x,y)=>{let z=.9;for(let i=0;i<12;i++){const l=hyp(x,y,z),r=kopfR(x/l,y/l,z/l);z*=1+(r/l-1)*.8}return z};
let hautK,leuchtK;
function hautKarte(){const w=1024,h=512,mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},a=mk(),b=mk(),g=a.getContext('2d'),e=b.getContext('2d');
 const l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,'#a3140f');l.addColorStop(.3,'#d92a1c');l.addColorStop(.58,'#f2512a');l.addColorStop(1,'#ffa04a');g.fillStyle=l;g.fillRect(0,0,w,h);
 e.fillStyle='#000';e.fillRect(0,0,w,h);const X=w*.25;
 const we=(x,y,r,c,ry=r)=>{g.save();g.translate(x,y);g.scale(1,ry/r);const q=g.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,c);q.addColorStop(1,'rgba(255,150,80,0)');g.fillStyle=q;g.beginPath();g.arc(0,0,r,0,TAU);g.fill();g.restore()};
 we(X,h*.66,190,'rgba(255,176,92,.8)',110);for(const s of[-1,1])we(X+s*102,h*.64,46,'rgba(255,40,70,.6)',34);
 for(let i=0;i<260;i++){const x=rnd()*w,y=h*(.03+rnd()*.72),r=(3+rnd()*13)*(y<h*.45?1:.6);if(hyp((x-X)/170,(y-h*.6)/90)<1)continue;g.fillStyle=`rgba(${rnd()<.5?'120,8,14':'90,4,20'},${.22+rnd()*.25})`;g.beginPath();g.ellipse(x,y,r/Math.max(.35,Math.sin(y/h*PI)),r,0,0,TAU);g.fill()}
 for(let i=0;i<120;i++){const x=rnd()*w,y=h*(.06+rnd()*.42),r=2+rnd()*5.5,sx=r/Math.max(.35,Math.sin(y/h*PI));if(hyp((x-X)/150,(y-h*.6)/80)<1)continue;g.fillStyle='rgba(255,214,110,.95)';g.beginPath();g.ellipse(x,y,sx*.75,r*.75,0,0,TAU);g.fill();const q=e.createRadialGradient(x,y,0,x,y,sx*1.7);q.addColorStop(0,'rgba(255,190,70,.75)');q.addColorStop(.4,'rgba(230,120,30,.35)');q.addColorStop(1,'rgba(120,20,0,0)');e.fillStyle=q;e.fillRect(x-20-sx,y-20,40+2*sx,40)}
 hautK=new T.CanvasTexture(a);leuchtK=new T.CanvasTexture(b);for(const t of[hautK,leuchtK]){t.colorSpace=T.SRGBColorSpace;t.wrapS=1000;t.anisotropy=4}}
let augeT;function augeKarte(){const s=B.schild(64,64,(g,w)=>{g.fillStyle='#fffdf8';g.fillRect(0,0,w,w)},4),g=s.g;g.fillStyle='#fffdf8';g.fillRect(0,0,64,64);
 // u=.25,v=.5 ist vorn
 const x=16,y=32,r=(R,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,R*.5,R,0,0,TAU);g.fill()};r(14.5,'#1d2b52');const q=g.createRadialGradient(x,y+4,1,x,y,13);q.addColorStop(0,'#a8fff0');q.addColorStop(.5,'#23c7c4');q.addColorStop(1,'#0a6f8c');r(13,q);r(8,'#120a26');augeT=s.t;s.t.needsUpdate=true}
class Krake{constructor(gr,arme,opt={}){this.gr=gr;const g=this.g=new T.Group(),k=this.k=new T.Group();g.add(k);k.scale.setScalar(gr);
 const m=this.haut=haut({map:hautK,emissiveMap:leuchtK,emissive:col('#ffffff'),emissiveIntensity:.9});
 const s=new T.SphereGeometry(1,72,54),p=s.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),l=hyp(x,y,z)||1,r=kopfR(x/l,y/l,z/l);p.setXYZ(i,x/l*r,y/l*r,z/l*r)}s.computeVertexNormals();{const n=s.attributes.normal,w=73;for(let j=0;j<=54;j++){const a=j*w,b=a+72,x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=hyp(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l)}}
 this.kopf=netz(s,m,{in:k});
 // Augen mit Lidern
 this.aug=[];const lidM=haut({color:0xd8341f});for(const q of[-1,1]){const x=q*.37,y=-.1,z=vorn(x,y),a=new T.Group();a.position.set(x,y,z-.12);k.add(a);const au=netz(new T.SphereGeometry(.27,28,22),std({map:augeT,roughness:.05,envMapIntensity:1.4}),{in:a});
  const gl=netz(new T.SphereGeometry(.05,10,8),new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}),{in:a,wirf:false});gl.position.set(-.08,.12,.235);
  const lo=netz(new T.SphereGeometry(.292,28,14,0,TAU,0,PI*.5),lidM,{in:a}),lu=netz(new T.SphereGeometry(.288,28,14,0,TAU,PI*.5,PI*.5),lidM,{in:a});
  const br=[];for(let i=0;i<=10;i++){const u=i/10*2-1;br.push([u*.26,.09*(1-u*u),.05*(1-u*u)])}const b=netz(rohr(br,u=>.055*(1-.55*Math.pow(Math.abs(u*2-1),2)),8),haut({color:0x7a0c12}),{in:k});b.position.set(x,y+.33,vorn(x,y+.33)+.02);
  const la=[];for(let i=0;i<=14;i++){const u=i/14*2-1;const X=x+u*.22,Y=y-.06+.2*(1-u*u);la.push([X,Y,vorn(X,Y)+.035])}const lb=netz(rohr(la,u=>.05*(1-.5*Math.pow(Math.abs(u*2-1),3)),8),std({color:0x3a0508,roughness:.4}),{in:k,wirf:false});
  this.aug.push({a,au,lo,lu,b,lb,gl,q,by:b.position.y})}
 // Münder: mürrisch, kichernd, lachend, staunend
 const mund=(f,zu,tz,lip)=>{const g=new T.Group(),n=40,A=[];for(let i=0;i<n;i++)A.push(f(i/n));if(!zu){const P=[],I=[],C=[];const cx=A.reduce((a,q)=>a+q[0],0)/n,cy=A.reduce((a,q)=>a+q[1],0)/n;const put=(x,y,d,c)=>{P.push(x,y,vorn(x,y)+d);const q=col(c);C.push(q.r,q.g,q.b)};put(cx,cy,.012,'#2b0618');for(const[s,c]of[[.6,'#3a0820'],[1,'#7a1636']])for(const q of A)put(mix(cx,q[0],s),mix(cy,q[1],s),.014,c);for(let i=0;i<n;i++){const j=(i+1)%n;I.push(0,1+i,1+j,1+i,1+n+i,1+j,1+j,1+n+i,1+n+j)}const h=new T.BufferGeometry();h.setAttribute('position',new T.Float32BufferAttribute(P,3));h.setAttribute('color',new T.Float32BufferAttribute(C,3));h.setIndex(I);h.computeVertexNormals();const qq=netz(h,std({vertexColors:true,roughness:.35,side:T.DoubleSide}),{in:g,wirf:false});
   if(tz){const y=cy-tz*.62,zu=netz(new T.SphereGeometry(tz,20,12),std({color:0xff6f8f,roughness:.3}),{in:g,wirf:false});zu.scale.set(1.25,.55,.35);zu.position.set(0,y,vorn(0,y)+.01);const ya=Math.max(...A.map(q=>q[1])),za=netz(new T.RoundedBoxGeometry(.2,.085,.05,2,.02),std({color:0xfffaf0,roughness:.2}),{in:g,wirf:false});za.position.set(.03,ya-.05,vorn(0,ya-.05)+.02)}}
  const L=(zu?A:[...A,A[0]]).map(q=>[q[0],q[1],vorn(q[0],q[1])+.02]);netz(rohr(L,zu?u=>.045*(1-.5*Math.pow(Math.abs(u*2-1),4)):lip||.042,8,!zu),zu?std({color:0x5a0a10,roughness:.4}):haut({color:0xff7a4a}),{in:g,wirf:false});k.add(g);return g};
 const yM=-.52,lach=(w,h)=>u=>{if(u<.5){const t=u*4-1;return[t*w,yM+.07*t*t]}const t=1-(u-.5)*4;return[t*w,yM+.07*t*t-h*Math.pow(Math.max(0,1-t*t),.55)]};
 this.mund=[mund(u=>{const t=u*2-1;return[t*.2,yM-.08*t*t]},true),mund(lach(.26,.2),false,.13),mund(lach(.37,.33),false,.2),mund(u=>[.13*Math.cos(u*TAU),yM-.04+.16*Math.sin(u*TAU)],false,0,.05)];
 k.rotation.x=-.98;k.position.y=gr*.62;
 // Arme
 this.arme=arme.map((a,i)=>new Arm(g,a.w0*1,a.w1,a.n||44));scene.add(g);this.f=-1;this.bl=2}
 gesicht(f){if(f===this.f)return;this.f=f;this.mund.forEach((m,i)=>m.visible=i===f);for(const a of this.aug){const z=f===2;a.a.visible=!z;a.lb.visible=z}}
 blick(tx,tz,x,z,dt,lid){const dx=cl((tx-x)/170,-1,1),dy=cl((z-tz)/170,-1,1);this.lx=mix(this.lx||0,dx,Math.min(1,dt*7));this.ly=mix(this.ly||0,dy,Math.min(1,dt*7));this.bl-=dt;let zu=0;if(this.bl<.16)zu=Math.sin(cl(this.bl/.16,0,1)*PI);if(this.bl<=0)this.bl=1.6+Math.random()*3.4;
  for(const a of this.aug){a.au.rotation.set(-this.ly*.42,this.lx*.5,0);const f=this.f,o=f===0?-.2:f===3?-1.05:-.55;zu=Math.max(zu,lid||0);a.lo.rotation.x=mix(o,.5,zu);a.lu.rotation.x=mix(f===1?.42:f===3?1:.72,.36,zu);a.lo.rotation.z=f===0?a.q*.3:0;const by=f===0?-.05:f===3?.12:.05;a.b.position.y=mix(a.b.position.y,a.by+by,.2);a.b.rotation.z=mix(a.b.rotation.z,f===0?a.q*.42:a.q*-.14,.2)}}}
// Ein Arm: Schlauch, der jedes Bild neu gelegt wird, unten heller, mit zwei Reihen Saugnäpfen
const napfG=()=>at(dreh([[.15,.1],[.5,.12],[.72,.5],[1,.42],[1.02,.1],[.8,0]],14),0,0,0);let napfM,armM;
class Arm{constructor(g,w0,w1,n){this.w0=w0;this.w1=w1;this.n=n;const k=this.kr=14,m=k+1,V=(n+1)*m,I=[],C=new Float32Array(V*3),q=new T.Color();this.P=new Float32Array(V*3);this.N=new Float32Array(V*3);
 const A=col('#cf2418'),Z=col('#f2552b'),U=col('#ffc46a'),K=col('#8a0d12');for(let i=0;i<=n;i++)for(let j=0;j<=k;j++){const u=i/n,a=j/k*TAU,h=Math.sin(a);q.copy(A).lerp(Z,u);const fl=Math.sin(i*1.7+j*2.3)*Math.sin(i*.9-j*1.1);if(h>.1&&fl>.45)q.lerp(K,.5);q.lerp(U,1-sst(-.55,-.05,h));q.toArray(C,(i*m+j)*3)}
 for(let i=0;i<n;i++)for(let j=0;j<k;j++){const a=i*m+j,b=a+1,c=a+m,d=c+1;I.push(a,b,c,b,d,c)}
 const h=this.h=new T.BufferGeometry();h.setAttribute('position',new T.BufferAttribute(this.P,3).setUsage(T.DynamicDrawUsage));h.setAttribute('normal',new T.BufferAttribute(this.N,3).setUsage(T.DynamicDrawUsage));h.setAttribute('color',new T.BufferAttribute(C,3));h.setIndex(I);
 armM=armM||haut({vertexColors:true});napfM=napfM||std({color:0xffdf9a,roughness:.3,envMapIntensity:.8});this.q=netz(h,armM,{in:g});this.q.frustumCulled=false;this.sn=2*Math.floor(n*.42);this.s=new T.InstancedMesh(napfG(),napfM,this.sn);this.s.frustumCulled=false;this.s.castShadow=false;this.s.receiveShadow=true;g.add(this.s);this.m=new T.Matrix4();this.X=new T.Vector3();this.Y=new T.Vector3();this.Z=new T.Vector3()}
 // L: Mittellinie [x,y,z] mit beliebig vielen Punkten; dreh: wohin die Saugnäpfe zeigen (+1/-1 = Seite der Einrollung)
 leg(L,f=1,seite=1){const n=this.n,k=this.kr,P=this.P,N=this.N,ln=L.length-1;let p=0,si=0;const Q=this.Q=this.Q||Array.from({length:n+1},()=>[0,0,0]);
  for(let i=0;i<=n;i++){const x=i/n*ln,a=Math.min(ln-1,Math.floor(x)),t=x-a,p0=L[Math.max(0,a-1)],p1=L[a],p2=L[a+1],p3=L[Math.min(ln,a+2)],t2=t*t,t3=t2*t;for(let c=0;c<3;c++)Q[i][c]=.5*(2*p1[c]+(p2[c]-p0[c])*t+(2*p0[c]-5*p1[c]+4*p2[c]-p3[c])*t2+(3*p1[c]-p0[c]-3*p2[c]+p3[c])*t3)}
  for(let i=0;i<=n;i++){const a=Q[Math.max(0,i-1)],b=Q[i],c=Q[Math.min(n,i+1)],u=i/n;let tx=c[0]-a[0],ty=c[1]-a[1],tz=c[2]-a[2],l=hyp(tx,ty,tz)||1;tx/=l;ty/=l;tz/=l;let nx=tz,nz=-tx,q=hyp(nx,nz)||1;nx/=q;nz/=q;const bx=ty*nz,by=tz*nx-tx*nz,bz=-ty*nx;
   const r=(i===n?.01:mix(this.w0,this.w1,Math.pow(u,.8))*Math.sqrt(Math.max(0,1-Math.pow(u,14))))*f,ro=1.4*seite; // Querschnitt so rollen, dass die helle Seite sichtbar wird
   for(let j=0;j<=k;j++){const w=j/k*TAU+ro,cc=Math.cos(w),ss=Math.sin(w),X=nx*cc+bx*ss,Y=by*ss,Z=nz*cc+bz*ss;P[p]=b[0]+X*r;P[p+1]=b[1]+Y*r;P[p+2]=b[2]+Z*r;N[p]=X;N[p+1]=Y;N[p+2]=Z;p+=3}
   if(i>=3&&i<n-1&&i%2===1&&si<this.sn-1)for(const e of[-.42,.42]){const w=-PI/2+ro+e,cc=Math.cos(w),ss=Math.sin(w);this.Y.set(nx*cc+bx*ss,by*ss,nz*cc+bz*ss);this.X.set(tx,ty,tz);this.Z.crossVectors(this.X,this.Y);const s=Math.max(.02,r*.3);this.m.makeBasis(this.X.clone().multiplyScalar(s),this.Y.clone().multiplyScalar(s),this.Z.clone().multiplyScalar(s));this.m.setPosition(b[0]+this.Y.x*r*.93,b[1]+this.Y.y*r*.93,b[2]+this.Y.z*r*.93);this.s.setMatrixAt(si++,this.m)}}
  this.s.count=si;this.s.instanceMatrix.needsUpdate=true;this.h.attributes.position.needsUpdate=true;this.h.attributes.normal.needsUpdate=true}}

let gross;const KR=TB.krake,KZ=KR.y-2;
function kraken(){hautKarte();augeKarte();gross=new Krake(41,Array.from({length:8},(_,i)=>({w0:i<4?14:12,w1:3,n:40})));gross.g.position.set(KR.x,0,KZ);
 rein(M.dunkel,at(new T.CylinderGeometry(15,15,.6,30),KR.x,.5,KR.y+36))}
// Das kleine Loch, in dem die Kugel bei der Krake verschwindet, sitzt vor ihr
const ziel=(x,z)=>{let b=null,d=1e9;for(const q of S.balls)if(q.st!=='lost'){const e=hyp(q.x-x,q.y-z);if(e<d){d=e;b=q}}return b||{x:188,y:900}};

// ---------- Das Wrack: Zwischenebene aus Glas und Holz mit Laternen, Glocke und Luke, hängt über der Krake ----------
const OB=TB.oben,WR={lat:[],gl:0,glv:0};
B.teile.obenRuhe('#9fd8ff','Jetzt die oberen Flipper','Gleich der rechte Flipper');
function wrackBau(){const h=OB.h,P=OB.rand,holz=(a,b)=>(q,x,y,z)=>q.set(Math.sin((x*.35+z*1.1)+y*1.7)>.35?a:b),cx=188,LO=OB.loch;
 // Boden: klares Glas, damit man Kugel und Spielfeld darunter sieht; Planken nur am Rand
 const um=[...P,[240,208],[136,208]],s=new T.Shape();um.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));s.lineTo(um[0][0],um[0][1]);
 {const l=new T.Shape();for(let i=0;i<=28;i++){const a=-i/28*TAU,x=LO.x+LO.r*Math.cos(a),y=LO.y+LO.r*Math.sin(a);i?l.lineTo(x,y):l.moveTo(x,y)}s.holes.push(l)}
 const g=new T.ShapeGeometry(s),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getY(i);u.setXY(i,(x-80)/216,1-(z-100)/108);p.setXYZ(i,x,h,z)}for(let I=g.index,i=0;i<I.count;i+=3){const a=I.getX(i);I.setX(i,I.getX(i+1));I.setX(i+1,a)}g.computeVertexNormals();
 const t=B.schild(216,108,(q,w,H)=>{q.fillStyle='rgba(60,170,200,.16)';q.fillRect(0,0,w,H);const pl=(x,b)=>{for(let i=0;i<b;i++){q.fillStyle=i%2?'rgba(214,138,74,.92)':'rgba(180,106,54,.94)';q.fillRect(x+i*9,0,8.4,H)}};pl(0,2);pl(w-18,2);q.fillStyle='rgba(180,106,54,.9)';q.fillRect(0,0,w,7);
  q.strokeStyle='rgba(200,245,255,.22)';q.lineWidth=.8;for(let i=1;i<5;i++){q.beginPath();q.moveTo(18+i*36,7);q.lineTo(18+i*36,H);q.stroke()}},4);
 const gm=std({map:t.t,transparent:true,roughness:.1,envMapIntensity:.6,depthWrite:false,side:T.DoubleSide,emissiveMap:t.t,emissive:0xffc890,emissiveIntensity:.12});B.belicht(gm,.5,160);WR.gm=gm;const bo=netz(g,gm,{wirf:false});bo.renderOrder=2;
 // Bordwand: Holz mit goldener Reling
 const wand=[[136,208],...P,[240,208]].map(q=>[q[0],h,q[1]]);rein(M.lack,B.zug(wand,[[4,-7],[4,7],[2.5,8.5],[-2.5,8.5],[-4,7],[-4,-7]]),holz('#7a4420','#a5622f'));rein(M.gold,rohr(wand.map(q=>[q[0],h+9,q[2]]),1.8,8));
 for(const q of[wand[0],wand[wand.length-1]])rein(M.gold,at(new T.SphereGeometry(3.2,14,10),q[0],h+9,q[2]));
 // Stützen
 for(const[x,z]of[[106,102],[270,102]])rein(M.gold,at(new T.CylinderGeometry(2.4,2.8,h-6,12),x,(h-6)/2,z));
 // Auffahrt von der Welle und Rückweg zum Rohr
 {const hz=std({color:0xb06a34,roughness:.5,emissive:0xff9040,emissiveIntensity:.05});B.belicht(hz,.6);B.teile.auffahrt({name:'WRACK',bis:.84,holz:hz,tor:[80,134,15,26],schild:['#fff0cc','#0d4a66']});B.teile.wege([188,234],M.gold)}
 // Laternen hinter den Zielen
 OB.segs.filter(q=>q.tag==='luke').sort((a,b)=>a.i-b.i).forEach(q=>{const x=(q.ax+q.bx)/2,z=(q.ay+q.by)/2,dx=q.bx-q.ax,dz=q.by-q.ay,l=hyp(dx,dz);let nx=dz/l,nz=-dx/l;if(nx*(x-cx)+nz*(z-170)<0){nx=-nx;nz=-nz}
  const zi=netz(farbe(new T.RoundedBoxGeometry(l*.86,11,3.4,2,1.2),'#ffce62'),M.lack);zi.position.set(x-nx*4,h+7,z-nz*4);zi.rotation.y=Math.atan2(nx,nz);
  const g=new T.Group(),m=std({color:0xffe9b8,emissive:0xff9a2a,emissiveIntensity:.05,roughness:.2,transparent:true,opacity:.92}),X=x+nx*7,Z=z+nz*7;netz(new T.CylinderGeometry(5,5.6,10,14),m,{in:g});netz(new T.ConeGeometry(7,5,14),M.gold,{in:g}).position.y=7.5;netz(new T.CylinderGeometry(6.6,6.6,2,14),M.gold,{in:g}).position.y=-5.6;netz(new T.TorusGeometry(2.4,.7,6,14),M.gold,{in:g}).position.y=11.4;g.position.set(X,h+17,Z);g.rotation.x=-.3;scene.add(g);WR.lat.push({m,x:X,z:Z,zi,l:0,nx,nz,bx:x-nx*4,bz:z-nz*4,s:0})});
 // Zwei Fässer, die die Kugel zurückstoßen
 WR.fass=OB.kreise.filter(k=>k.tag==='fass').map(k=>{const f=new T.Group();netz(dreh([[0,0],[k.r-2,0],[k.r+.6,6],[k.r+1,9],[k.r+.6,12],[k.r-2,18],[k.r-3.4,18],[k.r-3.4,16.6],[0,16.6]],26),std({color:0xb06a34,roughness:.5}),{in:f});for(const y of[4,14])netz(new T.TorusGeometry(k.r-.1,1.1,8,30),M.gold,{in:f}).rotation.x=PI/2;f.position.set(k.x,h,k.y);scene.add(f);return{g:f,k,s:0}});
 // Glocke am Balken; ist die Luke offen, schwingt sie nach hinten hoch
 const K=OB.kreise[0],gk=WR.gk=new T.Group();netz(dreh([[0,17],[4,16.5],[6.2,13],[7.2,6],[9.2,1.5],[11.4,-1],[11.4,-2.4],[9.6,-2.4]],34),M.gold,{in:gk});netz(new T.TorusGeometry(2.8,.9,8,16),M.gold,{in:gk}).position.y=19;netz(new T.SphereGeometry(3,14,10),M.chrom,{in:gk}).position.y=-3;gk.position.set(K.x,h+5,K.y);scene.add(gk);WR.gy=K.y;
 // Luke: goldener Ring, zwei Holzklappen, darunter grünes Licht wie beim offenen Maul
 rein(M.gold,at(new T.TorusGeometry(LO.r+1.5,1.7,10,40).rotateX(PI/2),LO.x,h+.8,LO.y));
 const kl=std({color:0xa8642e,roughness:.45});B.belicht(kl,.6);WR.klappen=[-1,1].map(k=>{const a=new T.Group(),f=new T.Shape();for(let i=0;i<=16;i++){const w=-PI/2+PI*i/16,x=LO.r*Math.cos(w)-LO.r,y=LO.r*Math.sin(w);i?f.lineTo(x*1,y):f.moveTo(x,y)}
  const d=netz(new T.ShapeGeometry(f),kl,{in:a});kl.side=T.DoubleSide;d.rotation.x=-PI/2;if(k<0)d.rotation.z=PI;a.position.set(LO.x+k*LO.r,h+1.2,LO.y);scene.add(a);return{a,k}});WR.auf=0}
function wrackBild(dt,G){const o=G.ob,t=B.uhr,da=S.balls.some(b=>b.ob||b.alt),voll=o.an.every(Boolean);WR.lat.forEach((q,i)=>{const an=o.an[i];q.l=mix(q.l,an?1:da?(.18+.16*Math.sin(t*5+i)):.04,Math.min(1,dt*9));q.s=Math.max(0,q.s-dt*5);q.m.emissiveIntensity=q.l*2.4;q.zi.position.x=q.bx+q.nx*q.s*4;q.zi.position.z=q.bz+q.nz*q.s*4;if(q.l>.1){licht('#ffb040',q.x,OB.h+20,q.z,28,q.l*.55);licht('#ffb040',q.bx-q.nx*10,OB.h+1.5,q.bz-q.nz*10,24,q.l*.3,true)}});
 for(const f of WR.fass){f.s=Math.max(0,f.s-dt*5);f.g.scale.set(1+f.s*.16,1-f.s*.14,1+f.s*.16);if(f.s>.05)licht('#ffd28a',f.k.x,OB.h+12,f.k.y,44,f.s*.7)}
 WR.auf=mix(WR.auf,o.luk?1:0,Math.min(1,dt*6));WR.klappen.forEach(q=>q.a.rotation.z=-q.k*1.45*WR.auf);WR.gk.position.set(188,OB.h+5+WR.auf*20,WR.gy-WR.auf*54);
 WR.glv+=(-WR.gl*90-WR.glv*2.2)*dt;WR.gl+=WR.glv*dt;WR.gk.rotation.set(-.35+WR.gl*.4,0,WR.gl);if(voll&&!o.luk){licht('#ffe08a',188,OB.h+18,WR.gy,54,.5+.3*Math.sin(t*9));if(da)B.strahl('#ffd23f',188,OB.h+50,WR.gy,120,1.6)}
 if(o.luk){licht('#7ee081',OB.loch.x,OB.h-6,OB.loch.y,46,.6+.35*Math.sin(t*9));if(da)B.strahl('#7ee081',OB.loch.x,OB.h+40,OB.loch.y,90,1.4)}
 WR.gm.emissiveIntensity=mix(WR.gm.emissiveIntensity,da?.4:.14,Math.min(1,dt*5));B.teile.wegeBild(G,'#ffb08a','#8ff0ff');
 if(da)B.strahl('#ffe2b0',188,OB.h+70,160,170,.9)}

// ---------- Luftblasen ----------
let blasen,BL;function blasenBau(){const n=30;blasen=new T.InstancedMesh(new T.SphereGeometry(1,12,9),glas('#dffcff',.1,{rand:.9}),n);blasen.frustumCulled=false;blasen.renderOrder=7;scene.add(blasen);BL=Array.from({length:n},()=>({x:20+rnd()*340,z:rnd()*RP.HT,y:rnd()*120,s:1.4+rnd()*2.6,p:rnd()*TAU,v:.6+rnd()}))}

// ---------- Strudel in der Tischmitte ----------
// Drei gemalte Wasserscheiben übereinander, jede dreht anders schnell; innen dunkel wie ein Trichter, außen Schaum
const STR={k:0,w:0,s:0};function strudelBau(){const q=RP.CFG.mitte,maler=(art)=>{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.translate(256,256);
  if(art===0){const f=g.createRadialGradient(0,0,10,0,0,250);f.addColorStop(0,'rgba(0,14,34,1)');f.addColorStop(.3,'rgba(2,48,84,.98)');f.addColorStop(.7,'rgba(10,120,150,.9)');f.addColorStop(.92,'rgba(40,190,200,.55)');f.addColorStop(1,'rgba(40,190,200,0)');g.fillStyle=f;g.beginPath();g.arc(0,0,250,0,TAU);g.fill()}
  // Schaumarme: breite, spitz zulaufende Bänder nach innen
  const n=art===2?5:4;for(let i=0;i<n;i++){const w0=i*TAU/n+art*.5,P=[],Q=[];for(let j=0;j<=60;j++){const u=j/60,r=26+214*Math.pow(u,.85),w=w0+(1-u)*(art===2?4.4:3.6),b=(art===2?.05:art?.12:.2)*Math.sin(Math.min(1,u*1.12)*PI)*(1.2-u*.3);P.push([r*Math.cos(w),r*Math.sin(w)]);Q.push([r*Math.cos(w+b*2.4),r*Math.sin(w+b*2.4)])}
   g.beginPath();P.forEach((p,j)=>j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));Q.reverse().forEach(p=>g.lineTo(p[0],p[1]));g.closePath();const f=g.createRadialGradient(0,0,20,0,0,245);f.addColorStop(0,art===2?'rgba(210,255,255,.2)':'rgba(60,190,215,.25)');f.addColorStop(.75,art===2?'rgba(245,255,255,.95)':'rgba(110,235,235,.7)');f.addColorStop(1,art===2?'rgba(255,255,255,.5)':'rgba(110,235,235,0)');g.fillStyle=f;g.fill()}
  if(art===2)for(let i=0;i<150;i++){const r=150+rnd()*92,w=rnd()*TAU;g.fillStyle='rgba(240,255,255,'+(.25+rnd()*.6)+')';g.beginPath();g.arc(r*Math.cos(w),r*Math.sin(w),1.5+rnd()*4.5,0,TAU);g.fill()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
 STR.l=[0,1,2].map(i=>{const m=new T.MeshBasicMaterial({map:maler(i),transparent:true,depthWrite:false,opacity:0}),d=new T.Mesh(new T.CircleGeometry(q.r+5-i*1.5,48).rotateX(-PI/2),m);d.position.set(q.x,1+i*.7,q.y);d.renderOrder=3+i;d.visible=false;scene.add(d);return d})}
function strudelBild(dt){const m=RP.mitte,q=RP.CFG.mitte;STR.k=mix(STR.k,m.an?1:0,Math.min(1,dt*(m.an?2.6:4)));STR.s=Math.max(0,STR.s-dt*1.1);const an=STR.k>.02;STR.w+=dt*(2+4.5*STR.k+5*STR.s);
 STR.l.forEach((d,i)=>{d.visible=an;if(!an)return;d.rotation.y=-STR.w*[.6,.85,1.15][i];d.scale.setScalar(.35+.65*STR.k+.03*STR.s);d.material.opacity=STR.k*[.96,.8,.85][i]});
 if(an)licht('#5ff5ff',q.x,14,q.y,70,STR.k*(.12+.25*STR.s))}

for(const m of[schalM])B.belicht(m);
B.TH.schlBild=(g,w,h)=>{const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#ff9a3c');q.addColorStop(1,'#f0452f');g.fillStyle=q;g.fillRect(0,0,w,h);g.save();g.translate(2,96);for(let i=0;i<7;i++){g.fillStyle=i%2?'rgba(255,236,180,.55)':'rgba(255,255,255,.12)';g.beginPath();g.moveTo(0,0);g.arc(0,0,120,-PI/2+i*.2,-PI/2+i*.2+.2);g.fill()}g.restore();g.strokeStyle='#fff0c4';g.lineWidth=2;g.beginPath();g.moveTo(5,14);g.lineTo(5,91);g.lineTo(39,105);g.closePath();g.stroke()};
// Rückwand mit dem Namen des Tisches
B.tisch=()=>{quallenBau();schmuck();truhe();nautilusBau();anzeigen();kraken();blasenBau();wrackBau();strudelBau()};
const mB=new T.Matrix4();let kitz=0,ruck=0,friss=0,spuck=0,wachS=0,schl=1;
RP.fxHook=(n,a)=>{if(n==='strudel')STR.s=1;else if(n==='strudelAus')B.blitz('#7ff5ff',188,452,130,1.5,.35);if(n==='glocke'){WR.glv=(Math.random()<.5?-1:1)*7;B.blitz('#ffe08a',188,150,130,1.6,.4)}else if(n==='fass'){WR.fass[a].s=1}else if(n==='luke'){WR.lat[a].s=1;B.blitz('#ffb040',WR.lat[a].x,WR.lat[a].z,120,1.6,.4)}else if(n==='oben')B.show('hoch',1.6);if(n==='kitzel'){kitz=.9;ruck=1}else if(n==='wach')B.show('hoch',1.8);else if(n==='friss'){friss=2.4;B.show('blitz',2)}else if(n==='spuck'){spuck=1;ruck=1}};
B.bild=(dt,G,al)=>{const t=B.uhr;zeit.value=t;wrackBild(dt,G);strudelBild(dt);B.dunkel=mix(B.dunkel,friss>0?.75:B.teile.dunkelOben(),Math.min(1,dt*4));
 // Quallen pulsieren; ein Treffer lässt sie aufleuchten und zusammenzucken
 quallen.forEach((q,i)=>{const b=q.b,f=b.flash,p=Math.sin(t*2.2+i*2);q.g.position.set(b.x,0,b.y);const s=1+f*.16;q.dom.scale.set(s+.025*p,1-f*.24-.04*p,s+.025*p);q.dom.position.y=13+p*.8;q.kern.material.emissiveIntensity=.6+.2*p+f*2.6;licht('#ff6fc0',b.x,1.2,b.y,b.r*2.3,.3+.08*p,true);if(f>.02){licht('#ff8fd0',b.x,1.4,b.y,105,f*.7,true);B.strahl('#ff6fd0',b.x,30,b.y,150,f*3);licht('#ffd0ec',b.x,24,b.y+4,34,f*.8)}});
 for(const z of ziele){const on=G.shoot[z.t.i];z.m.emissiveIntensity=mix(z.m.emissiveIntensity,on?1:0,Math.min(1,dt*10));if(on)licht('#35ffb0',z.g.position.x,14,z.g.position.z,24,.5)}
 schildR.rotation.x=G.spinA||0;if(G.lose||G.zelt&&!G.mode)licht('#ffd76a',129,34,292,46,.4+.25*Math.sin(t*4));
 {const k=S.balls.some(b=>b.st==='ride'&&b.ramp&&b.ramp.id==='B');nautilus.k=mix(nautilus.k||0,k?1:0,Math.min(1,dt*9));const q=.95*(1+.05*nautilus.k*Math.sin(t*24));nautilus.scale.set(q,1.9-q,q)}
 // Krake: schläft, blinzelt bei Treffern, wacht auf, frisst die Kugel, lacht im Multiball
 kitz=Math.max(0,kitz-dt);ruck=Math.max(0,ruck-dt*2.6);friss=Math.max(0,friss-dt);spuck=Math.max(0,spuck-dt*1.5);const mb=!!G.mb,wach=G.lock||mb||kitz>0||friss>0;
 schl=mix(schl,wach?0:TB.drops.some(d=>!d.up)?.45:1,Math.min(1,dt*7));wachS=mix(wachS,G.lock||mb?1:0,Math.min(1,dt*4));
 const f=friss>0?(friss>2||spuck>0?3:1):spuck>0?3:G.lock||G.sup?3:kitz>0?2:mb?1:0,b=ziel(KR.x,KZ),kk=gross.k,lach=f===2;gross.gesicht(f);gross.blick(b.x,b.y,KR.x,KZ,dt,schl);
 const atm=Math.sin(t*(wach?2.4:1.3)),sq=ruck*.1*Math.sin(t*28)+atm*.018+(friss>0?.03*Math.sin(t*12):0);
 kk.scale.set(41*(1+sq),41*(1-sq),41*(1+sq));kk.position.set(lach?Math.sin(t*30)*1.3:0,27+wachS*5+atm*.9,(friss>2?6:0)+spuck*4);kk.rotation.x=-.86+.42*(B.flach||0)+(schl>.5?.10:0)+(lach?.05*Math.sin(t*14):0);kk.rotation.z=(1-schl)*.05*Math.sin(t*1.3)+ruck*.09*Math.sin(t*21);
 // Arme: vorn zwei um die Schalen, seitlich über die Kunststoffinseln, hinten in die Lagune; wach heben sie sich
 const RI=[[2.35,74,1],[.79,74,-1],[2.95,70,1],[.24,98,-1],[3.55,92,1],[-.41,92,-1],[4.3,56,-1],[-1.16,56,1]];
 RI.forEach(([a0,len,s],i)=>{const L=[];let x=Math.cos(a0)*12,z=Math.sin(a0)*8+4,an=a0+.07*Math.sin(t*1.2+i);const hb=wachS*(8+6*Math.sin(t*3.2+i*1.7))+(mb?5*Math.sin(t*7+i):0),l=len*(1+.1*wachS);for(let q=0;q<=10;q++){const u=q/10;L.push([x,24+10*Math.sin(Math.min(1,u*1.8)*PI)*(1-u*.4)+hb*u+sst(.75,1,u)*7,z]);an+=s*(.02+.52*u*u)+.06*Math.sin(t*2-q*.6+i)*(1+wachS);x+=Math.cos(an)*l/10;z+=Math.sin(an)*l/10}gross.arme[i].leg(L,1,s)});
 B.strahl(G.lock?'#ffb27a':'#ffe0c0',KR.x,95,KZ+42,150,(friss>0?2.6:G.lock?2.1:mb?1.7:schl>.6?.45:.9)+ruck);if(G.sup)licht('#ffd23f',KR.x,3,KR.y+44,70,.6+.4*Math.sin(t*12),true);if(G.lock)licht('#7ee081',KR.x,3,KR.y+44,60,.5+.35*Math.sin(t*9),true);if(mb)licht('#ffd76a',KR.x,3,KZ+20,120,.3+.1*Math.sin(t*10),true);
 BL.forEach((b,i)=>{b.y+=dt*(12+14*b.v);b.p+=dt*2*b.v;if(b.y>150){b.y=0;b.x=20+(b.x*7+31)%340;b.z=(b.z*3+173)%RP.HT}const s=b.s*Math.min(1,b.y/12)*(1-sst(130,150,b.y));mB.makeScale(s,s,s);mB.setPosition(b.x+Math.sin(b.p)*4,b.y+2,b.z);blasen.setMatrixAt(i,mB)});blasen.instanceMatrix.needsUpdate=true};
})();
