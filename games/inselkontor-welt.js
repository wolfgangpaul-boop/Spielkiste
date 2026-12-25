// Inselkontor, Bild: drei Inseln im Meer, Häuser, Wege, Leute und Schiffe. Zeigt nur, was der Kern rechnet.
(function(){
'use strict';
const T=THREE,K=Kern,B=Modelle,PI=Math.PI,Zf=K.Z,hyp=Math.hypot,kl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k,glatt=(a,b,x)=>{x=kl((x-a)/(b-a));return x*x*(3-2*x)};
const zuf=n=>{let s=n*7919%2147483647||1;return(a=1,b)=>{s=s*16807%2147483647;const r=s/2147483647;return b==null?r*a:a+r*(b-a)}};
const rausch=K.rausch,hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
let ren,sz,cam,so,cw=1,ch=1,s=null;
// ---------- Gelände ----------
const I=K.INSELN.map((q,i)=>{const o=K.O[i];return{i,W:o.W,H:o.H,o,land:o.land,x:q.x,z:q.z,bx:o.W*5+11,bz:o.H*5+11}});
const wx=(i,x)=>I[i].x+x,wz=(i,z)=>I[i].z+z;
// Abstand zum Ufer: unter 0 ist Land. Runde Felder, weich verschmolzen, mit etwas Zittern
const ufer=(q,x,z)=>K.ufer(q.i,x-q.x,z-q.z);
function sorte(q,x,z){x-=q.x;z-=q.z;let a=0,g=0,w=0,r=0;for(const l of q.land){const d=Math.max(0,1-Math.abs(x-l[0])/10)*Math.max(0,1-Math.abs(z-l[1])/10);if(!d)continue;a+=d;if(l[2]==='s')g+=d;else if(l[2]==='w')w+=d;else if(l[2]==='r')r+=d}return a?{s:g/a,w:w/a,r:r/a,a:a-g}:{s:1,w:0,r:0,a:0}}
const hoch=(q,x,z)=>{const u=ufer(q,x,z);return u>0?-u*.42:1.7*glatt(0,4.2,-u)},hoehe=(i,x,z)=>{// aus dem fertigen Raster des Kerns, das wird in jedem Bild hundertfach gefragt
 const o=K.O[i],a=kl((x-I[i].x)/K.G+o.gw/2-.5,0,o.gw-1.01),b=kl((z-I[i].z)/K.G+o.gh/2-.5,0,o.gh-1.01),c=Math.floor(a),d=Math.floor(b),k=d*o.gw+c,u=mix(mix(o.u[k],o.u[k+1],a-c),mix(o.u[k+o.gw],o.u[k+o.gw+1],a-c),b-d);return u>0?-u*.42:1.7*glatt(0,4.2,-u)};
// Boden malen: 8 Bildpunkte je Einheit, grob gerechnet und fein überstrichelt
const PX=8;
function male(q){const w=q.bx*2,h=q.bz*2,g=2.5,A=document.createElement('canvas'),kw=A.width=w*g|0,kh=A.height=h*g|0,ax=A.getContext('2d'),im=ax.createImageData(kw,kh),d=im.data,U=new Float32Array(kw*kh),R=new Float32Array(kw*kh);
 // Ruhige, große Farbflächen wie mit breitem Pinsel: helle Lichtungen, sattes Grün, kühler Waldboden
 const sand=[244,224,172],sand2=[234,206,150],nass=[208,180,130],satt=[118,176,78],hell=[164,204,92],tief=[92,156,76],wald=[84,138,70],rand=[84,142,64],misch=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)];
 for(let j=0;j<kh;j++)for(let i=0;i<kw;i++){const x=q.x-q.bx+(i+.5)/g,z=q.z-q.bz+(j+.5)/g,u=ufer(q,x,z),o=sorte(q,x,z),n=rausch(x*.07+9,z*.09+3)*.7+rausch(x*.19,z*.23+7)*.3,n2=rausch(x*.42,z*.42),n3=rausch(x*.06+31,z*.07+17);U[j*kw+i]=u;
  let c=misch(satt,hell,glatt(.46,.62,n)*.85);c=misch(c,tief,glatt(.56,.72,n3)*.6);c=misch(c,wald,glatt(.3,.72,o.w)*.8);const a=o.a+(n2-.5)*.2+(n-.5)*.12;R[j*kw+i]=a;const lippe=glatt(.44,.5,a)*(1-glatt(.5,.62,a));c=misch(c,rand,lippe*.55);
  const S=misch(sand,sand2,glatt(.4,.7,n)*.6);c=misch(S,c,glatt(.45,.485,a));c=misch(c,nass,glatt(-1.1,.3,u));const p=(j*kw+i)*4;d[p]=c[0];d[p+1]=c[1];d[p+2]=c[2];d[p+3]=255}
 ax.putImageData(im,0,0);const G=document.createElement('canvas');G.width=w*PX;G.height=h*PX;const c=G.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(A,0,0,G.width,G.height);c.lineCap='round';
 // Wenige kleine Grasbüschel in Gruppen, im Sand Körnchen und Muscheln
 const Z=zuf(q.i+3),bei=(x,z)=>Math.min(kh-1,z*g|0)*kw+Math.min(kw-1,x*g|0);for(let k=0;k<w*h*.05;k++){const x0=Z(3,w-3),z0=Z(3,h-3),k0=bei(x0,z0);if(U[k0]>-1)continue;const gras=R[k0]>.6,n=gras?Z(3,7)|0:Z(2,5)|0;for(let e=0;e<n;e++){const x=x0+Z(-2.4,2.4),z=z0+Z(-1.6,1.6),kk=bei(x,z);if(U[kk]>-1||(R[kk]>.6)!==gras)continue;const X=x*PX,Y=z*PX;if(gras){c.strokeStyle=Z()<.55?'rgba(206,232,128,.6)':'rgba(66,124,56,.42)';c.lineWidth=1.9;for(const s of[-1,0,1]){c.beginPath();c.moveTo(X+s,Y);c.quadraticCurveTo(X+s*1.6,Y-3,X+s*3.4,Y-(s?4.6:6.4));c.stroke()}}else{c.fillStyle=Z()<.6?'rgba(196,160,104,.5)':'rgba(255,248,228,.85)';c.beginPath();c.ellipse(X,Y,Z(1,2.2),Z(.8,1.5),Z(3),0,7);c.fill()}}}
 return G}
const spurMat=[];
function boden(q){const g=new T.PlaneGeometry(q.bx*2,q.bz*2,Math.round(q.bx*1.15),Math.round(q.bz*1.15)).rotateX(-PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,hoch(q,p.getX(i)+q.x,p.getZ(i)+q.z));g.computeVertexNormals();
 q.grund=male(q);q.bild=document.createElement('canvas');q.bild.width=q.grund.width;q.bild.height=q.grund.height;q.tex=new T.CanvasTexture(q.bild);q.tex.colorSpace=T.SRGBColorSpace;q.tex.anisotropy=4;q.tex.generateMipmaps=false;q.tex.minFilter=T.LinearFilter;const m=new T.Mesh(g,new T.MeshLambertMaterial({map:q.tex}));m.position.set(q.x,0,q.z);m.receiveShadow=true;q.netz=m;sz.add(m)}
// Trampelpfade werden mit den Häusern breiter, Äcker bekommen Furchen
function pfade(i){const q=I[i],c=q.bild.getContext('2d'),X=x=>(x+q.bx)*PX,Y=z=>(z+q.bz)*PX,L=s.inseln[i].b;c.drawImage(q.grund,0,0);
 for(const b of L)if(b.f&&b.f.length){const g=2.5*PX;c.fillStyle=b.k==='schaf'?'#a9c45e':b.k==='wein'?'#9a6b45':'#8f6238';for(const[x,z]of b.f){c.beginPath();c.roundRect(X(x)-g/2,Y(z)-g/2,g,g,9);c.fill()}if(b.k!=='schaf'){c.strokeStyle='rgba(84,50,24,.5)';c.lineWidth=2.5;for(const[x,z]of b.f)for(const o of[-.5,.5]){c.beginPath();c.moveTo(X(x+o),Y(z)-g*.46);c.lineTo(X(x+o),Y(z)+g*.46);c.stroke()}}}
 const W0=K.belegt(s,i),d=W0.weg,zug=(p)=>{c.beginPath();c.moveTo(X(p[0][0]),Y(p[0][1]));for(let k=1;k<p.length-1;k++)c.quadraticCurveTo(X(p[k][0]),Y(p[k][1]),X((p[k][0]+p[k+1][0])/2),Y((p[k][1]+p[k+1][1])/2));const e=p[p.length-1];c.lineTo(X(e[0]),Y(e[1]));c.stroke()};c.lineCap=c.lineJoin='round';
 for(const[f,w]of[['rgba(150,112,66,.5)',2.3],['#d9bd86',1.5]]){c.strokeStyle=f;c.lineWidth=PX*w;for(const b of L)if(b.pf)zug(b.pf)}
 // Viel begangene Wege werden breiter und gepflastert, vor dem Kontor liegt ein kleiner Platz
 const Z=zuf(5),stein=(x,z)=>{const h=Z(172,208)|0;c.fillStyle=`rgb(${h},${h-10},${h-32})`;c.beginPath();c.ellipse(X(x),Y(z),3.3,2.8,Z(3),0,7);c.fill()};const o=q.o;for(let k=0;k<d.length;k++)if(d[k]>4){const x=W0.px[k],z=W0.pz[k];c.fillStyle='#b9a47c';c.beginPath();c.arc(X(x),Y(z),11,0,7);c.fill()}
 for(let k=0;k<d.length;k++)if(d[k]>4){const x=W0.px[k],z=W0.pz[k];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)stein(x+a*.8+Z(-.12,.12),z+b*.8+Z(-.12,.12))}
 if(L.length>3){const[x,z]=o.tor;c.fillStyle='#b9a47c';c.beginPath();c.ellipse(X(x),Y(z+.6),36,24,0,0,7);c.fill();for(let a=-4;a<=4;a++)for(let b=-3;b<=3;b++)if(hyp(a/4.6,b/3.4)<1)stein(x+a*.95+(b&1)*.4,z+.6+b*.85)}q.tex.needsUpdate=true}
// ---------- Meer ----------
let meerU;function meer(){const x0=-140,z0=-250,w=280,h=380,g=1/1.6,kw=w*g|0,kh=h*g|0,d=new Uint8Array(kw*kh*4);for(let j=0;j<kh;j++)for(let i=0;i<kw;i++){const x=x0+(i+.5)/g,z=z0+(j+.5)/g;let u=40;for(const q of I)if(Math.abs(x-q.x)<q.bx+22&&Math.abs(z-q.z)<q.bz+22)u=Math.min(u,ufer(q,x,z));const v=kl((u+4)/28)*255,p=(j*kw+i)*4;d[p]=d[p+1]=d[p+2]=v;d[p+3]=255}
 const t=new T.DataTexture(d,kw,kh,T.RGBAFormat);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;meerU={t:{value:0},m:{value:t}};
 const m=new T.Mesh(new T.PlaneGeometry(1400,1400).rotateX(-PI/2),new T.ShaderMaterial({uniforms:meerU,vertexShader:'varying vec2 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:`precision highp float;varying vec2 p;uniform float t;uniform sampler2D m;
 float h(vec2 q){q=fract(q*vec2(.1031,.11369));q+=dot(q,q.yx+19.19);return fract((q.x+q.y)*q.x*7.13);}
 float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){vec2 k=(p-vec2(${x0}.,${z0}.))/vec2(${w}.,${h}.);float inn=step(0.,k.x)*step(k.x,1.)*step(0.,k.y)*step(k.y,1.);float u=mix(24.,texture2D(m,clamp(k,0.,1.)).r*28.-4.,inn);
 float a=n(p*.09+vec2(t*.10,t*.06)),b=n(p*.21-vec2(t*.13,-t*.05));u+=(a-.5)*2.4;
 vec3 c=mix(vec3(.50,.83,.76),vec3(.16,.66,.71),smoothstep(0.,7.,u));c=mix(c,vec3(.08,.51,.64),smoothstep(5.,19.,u));c=mix(c,vec3(.06,.44,.59),smoothstep(17.,24.,u)*(.45+a*.55));
 float r=abs(n(p*vec2(.16,.3)+vec2(t*.22,t*.1))-n(p*vec2(.15,.31)-vec2(t*.17,-t*.08)));c+=vec3(.55,.75,.7)*smoothstep(.045,.0,r)*.11*smoothstep(2.,9.,u);
 float w=sin(u*1.5-t*1.1+b*3.);float s=smoothstep(1.5,.35,u+b*.9);s=max(s,smoothstep(.86,1.,w)*smoothstep(5.5,1.5,u)*smoothstep(.32,.6,b+.12)*.8);c=mix(c,vec3(.97,1.,.97),s*.88);
 float g=pow(n(p*.7+vec2(t*.5,0.))*n(p*.9-vec2(0.,t*.6)),11.);c+=vec3(1.,.95,.8)*g*1.6*smoothstep(4.,10.,u);gl_FragColor=vec4(c,1.);}`}));m.position.y=-.12;sz.add(m)}
// ---------- Viele gleiche Dinge ----------
const M=new T.Matrix4(),Q=new T.Quaternion(),QY=new T.Quaternion(),E=new T.Euler(),V=new T.Vector3(),S=new T.Vector3(),FA=new T.Color(),NULL=new T.Matrix4().makeScale(0,0,0);
function viele(name,f,n,o={}){const q=B.hol(name,f),m=new T.InstancedMesh(q.k,o.mat||B.MAT,n);m.frustumCulled=false;m.castShadow=o.schatten!==0;m.receiveShadow=!!o.empf;m.count=0;sz.add(m);return{m,n:0,setz(k,x,y,z,r=0,g=1,gy=g,rx=0,rz=0){M.compose(V.set(x,y,z),Q.setFromEuler(E.set(rx,r,rz,'YXZ')),S.set(g,gy,g));m.setMatrixAt(k,M)},los(){this.n=0},kipp(x,y,z,r,g,dx,dz,w,f){if(this.n>=n)return;Q.setFromAxisAngle(V.set(dz,0,-dx),w);QY.setFromAxisAngle(V.set(0,1,0),r);M.compose(V.set(x,y,z),Q.multiply(QY),S.set(g,g,g));m.setMatrixAt(this.n,M);m.setColorAt(this.n++,FA.setRGB(...f))},mehr(...a){if(this.n<n)this.setz(this.n++,...a)},farbe(k,c){m.setColorAt(k,FA.set(c))},fertig(k){m.count=k==null?this.n:k;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}}}
let tan,laub,birke,gras,kies,stu,busch,blume,schafe,puff,wolk,last={},muenz;
const wald=[];let weizen,reben,trauben,axt,karre,lampe;
function natur(){I.forEach((q,i)=>{const o=q.o;for(const t of o.baum){const x=wx(i,t.x),z=wz(i,t.z);wald.push({i,t,x,z,y:hoehe(i,x,z),r:t.r,g:t.g,art:t.art&&t.g>1.02?2:t.art,k:1,fall:0,stoss:0,warte:0,dx:0,dz:1,f:(e=>[.93+e*.14,.95+e*.08,.9+e*.12])(hash(x,z)),da:true})}for(const[x,z]of o.fels){const g=B.netz('fels',B.NATUR.fels);g.position.set(wx(i,x),1,wz(i,z));g.rotation.y=x+z;g.scale.setScalar(1.12);sz.add(g)}});
 tan=viele('tanne',B.NATUR.tanne,150);laub=viele('laub',B.NATUR.laub,150);birke=viele('birke',B.NATUR.birke,90);gras=viele('gras',B.NATUR.gras,420,{schatten:0});kies=viele('kiesel',B.NATUR.kiesel,40);stu=viele('stumpf',B.NATUR.stumpf,150,{schatten:0});busch=viele('busch',B.NATUR.busch,110);blume=viele('blume',B.NATUR.blume,150,{schatten:0});schafe=viele('lamm',B.NATUR.lamm,60);weizen=viele('weizen',B.NATUR.weizen,360,{schatten:0});reben=viele('reben',B.NATUR.reben,220);trauben=viele('trauben',B.NATUR.trauben,220,{schatten:0});axt=viele('axt',B.NATUR.axt,14);karre=viele('karre',B.NATUR.karre,60);lampe=viele('laterne',B.NATUR.laterne,40);for(const q of['mannK','mannF','frauK','frauF','bein','arm','hand','kopf','haarM','haarF','bart','stroh','kappe','tuch'])mensch[q]=viele('l_'+q,B.LEUTE[q],q==='bein'||q==='arm'||q==='hand'?260:130,{schatten:/F$|hand|bart/.test(q)?0:1});puff=viele('puff',B.NATUR.puff,160,{schatten:0,mat:new T.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.62,depthWrite:false})});muenz=viele('mz',B.WARE.gold,20);for(const w in B.WARE)if(w!=='gold'&&w!=='leute')last[w]=viele('w_'+w,B.WARE[w],40);
 wolk=viele('wolke',B.NATUR.wolke,64,{schatten:0,mat:new T.MeshLambertMaterial({vertexColors:true,emissive:0x8a94a8})})}
const RUHIG=matchMedia('(prefers-reduced-motion:reduce)').matches;let geistOrt=null;
// Bäume wiegen sich leicht im Wind, zittern unter der Axt, fallen um und wachsen später nach
function baeume(dt=0){for(const q of[tan,laub,birke,stu])q.los();for(const b of wald){if(!b.da||geistOrt&&geistOrt.i===b.i&&hyp(b.t.x-geistOrt.x,b.t.z-geistOrt.z)<geistOrt.r)continue;
  if(b.stoss>0){b.stoss*=Math.exp(-dt*3.2);if(b.stoss<.02)b.stoss=0}if(b.liegt>0&&(b.liegt-=dt)<=0){b.k=0;b.fall=0;b.warte=20;for(let k=0;k<4;k++)wolkeAuf(b.x+b.dx*k*1.3,b.y+.6,b.z+b.dz*k*1.3,2,.6)}if(b.warte>0)b.warte-=dt;else if(b.k<1)b.k=Math.min(1,b.k+dt/16);
  if(b.k>.02){const w=b.fall?b.fall*1.5:(RUHIG?0:Math.sin(zeit*1.15+b.x*.16+b.z*.11)*.016)+Math.sin(zeit*31)*b.stoss*.15;(b.art===2?birke:b.art?laub:tan).kipp(b.x,b.y-.1+b.fall*.45,b.z,b.r,b.g*b.k,b.dx,b.dz,w,b.f)}if(b.fall||b.k<.55)stu.mehr(b.x,b.y-.05,b.z,b.r,1)}
 for(const q of[tan,laub,birke,stu])q.fertig()}
// Büsche und Blumen nur auf freier Wiese, Laternen an den Straßen, sobald der Turm Mauern hat
function zierde(){for(const q of[busch,blume,lampe,gras,kies])q.los();I.forEach((q,i)=>{const Z=zuf(i*77+9),o=q.o,d=K.belegt(s,i),frei=(x,z)=>{const c=K.zelle(o,x,z);return c>=0&&o.tief[c]>3.5&&!d.bau[c]&&!d.weg[c]&&!d.feld[c]&&!d.wald[c]&&hyp(x-o.tor[0],z-o.tor[1])>7};
  // Blumen und Gras wachsen in Gruppen, Steinchen liegen einzeln
  for(let k=0;k<(i?26:46);k++){const x0=Z(-o.W*5,o.W*5),z0=Z(-o.H*5,o.H*5),was=Z(0,1),n=was<.16?1:was<.42?Z(3,6)|0:was<.5?1:Z(5,10)|0;for(let e=0;e<n;e++){const x=x0+Z(-3,3),z=z0+Z(-2.2,2.2),g=Z(.75,1.15),r=Z(0,6);if(!frei(x,z)||sorte(q,q.x+x,q.z+z).a<.62)continue;const X=wx(i,x),Y=wz(i,z);(was<.16?busch:was<.42?blume:was<.5?kies:gras).mehr(X,hoehe(i,X,Y)-.03,Y,r,g);if(was>=.16&&was<.42)blume.farbe(blume.n-1,[0xfffaf0,0xffd95a,0xf79ab0,0x9fb4f2][k%4])}}
  if(!i&&s.turm>1){const l=[];for(let k=0;k<d.weg.length;k++)if(d.weg[k]>2){const x=d.px[k],z=d.pz[k];for(const a of[2.2,-2.2]){const c=K.zelle(o,x+a,z);if(c<0||d.weg[c]||d.bau[c]||d.feld[c]||d.wald[c]||o.tief[c]<2||l.some(p=>hyp(p[0]-x-a,p[1]-z)<11))continue;l.push([x+a,z]);lampe.mehr(wx(i,x+a),hoehe(i,wx(i,x+a),wz(i,z)),wz(i,z),0,1);break}}}});for(const q of[busch,blume,lampe,gras,kies])q.fertig()}
// ---------- Gebäude ----------
const haus=new Map(),kontore=[],schiffe=[];let fahnen=[];
const name=b=>b.k==='haus'?'haus'+b.st:b.k;
function baue(i,b){const g=new T.Group(),X=wx(i,b.x),Y=wz(i,b.z),n=name(b),fi=b.k==='fischer';g.position.set(X,fi?Math.max(.4,hoehe(i,X,Y)-.5):hoehe(i,X,Y)-.05,Y);const k=B.netz(n,B.HAUS[n]);g.add(k);if(b.k==='baecker'){const f=B.netz('fluegel',B.HAUS.fluegel);f.position.set(0,6.3,1.35);k.add(f);g.userData.fl=f}
 k.rotation.y=fi?b.r:(b.d||0)*PI/2+[0,.1,-.12,.06,-.05,.13,-.09][b.id%7];const ge=B.netz('baustelle',B.NATUR.baustelle);if(K.BAU[b.k].schmuck)ge.scale.setScalar(.5);g.add(ge);const o={g,k,ge,n,d:b.d||0,x:b.x,z:b.z,i,b,wipp:0,y0:g.position.y};
 // Der Fischer hat ein eigenes Boot und ein Netz
 if(fi){const F=B.netz('kahn',B.NATUR.kahn),g2=B.netz('ruderer',B.LEUTE.ruderer);g2.position.set(0,1,-.4);g2.scale.setScalar(1.15);o.mann=new T.Group();o.mann.add(g2);F.add(o.mann);o.netz=B.netz('fischernetz',B.NATUR.fischernetz);sz.add(F,o.netz);o.kahn=F;o.r=b.r;o.steg=[X+Math.sin(b.r)*6.2+Math.cos(b.r)*3.6,Y+Math.cos(b.r)*6.2-Math.sin(b.r)*3.6];o.fang=[wx(i,b.fang[0]),wz(i,b.fang[1])]}
 pfadNeu(o);sz.add(g);haus.set(b.id,o);return o}
// Punkt vor der Tür, seitlich dx und davor dz, egal wohin das Haus schaut
const vorn=(o,dx,dz)=>{const a=(o.d||0)*PI/2,c=Math.cos(a),q=Math.sin(a);return[o.g.position.x+dx*c+dz*q,o.g.position.z-dx*q+dz*c,a]};
const pfadNeu=o=>{if(!o.b.pf)return;o.pf=o.b.pf.map(p=>[wx(o.i,p[0]),wz(o.i,p[1])]);o.pl=laengen(o.pf)};
const laengen=p=>{const l=[0];for(let k=1;k<p.length;k++)l.push(l[k-1]+hyp(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1]));return l};
const weg=(p,l,t)=>{const d=kl(t)*l[l.length-1];let k=1;while(k<l.length-1&&l[k]<d)k++;const f=(d-l[k-1])/Math.max(.01,l[k]-l[k-1]),a=p[k-1],b=p[k];return[mix(a[0],b[0],f),mix(a[1],b[1],f),Math.atan2(b[0]-a[0],b[1]-a[1])]};
function reisse(o){sz.remove(o.g);if(o.kahn)sz.remove(o.kahn,o.netz);haus.delete(o.b.id)}
// Stand neu aufbauen: nur was sich geändert hat
// Ein Baum bleibt nur stehen, wo kein Haus, kein Feld und kein Weg ist. So läuft niemand durch eine Krone
const stehtFrei=(q,i,t)=>{const o=I[i].o,d=K.belegt(s,i);if(q.b.some(b=>hyp(b.x-t.x,b.z-t.z)<K.BAU[b.k].r+K.LUFT)||hyp(t.x-o.tor[0],t.z-o.tor[1])<5)return false;for(let a=-4;a<=4;a+=2)for(let b=-4;b<=4;b+=2){const c=K.zelle(o,t.x+a,t.z+b);if(c<0||!d.weg[c]&&!d.feld[c])continue;const p=d.weg[c]?[d.px[c],d.pz[c]]:K.ort(o,c);if(hyp(p[0]-t.x,p[1]-t.z)<(d.weg[c]?3.1:2.2))return false}return true};
const sig=[];function stand(){s.inseln.forEach((q,i)=>{for(const b of q.b){const o=haus.get(b.id);if(o&&(o.x!==b.x||o.z!==b.z||o.n!==name(b)||o.d!==(b.d||0))){const nurTuer=o.x===b.x&&o.z===b.z&&o.n===name(b);reisse(o);const n=baue(i,b);if(!nurTuer)n.wipp=1}else if(!o)baue(i,b);else{o.b=b;pfadNeu(o)}}const g=q.b.map(b=>b.id+'_'+b.x+'_'+b.z).join();if(sig[i]!==g){sig[i]=g;if(!i)bummel=bummel.filter(w=>!w.p||!q.b.some(b=>w.p.some(p=>hyp(p[0]-wx(0,b.x),p[1]-wz(0,b.z))<K.BAU[b.k].r-1.6&&p!==w.p[0]&&p!==w.p[w.p.length-1])));pfade(i);for(const w of wald)if(w.i===i)w.da=stehtFrei(q,i,w.t)}});baeume();zierde();turm();sonne()}
// Der Leuchtturm wächst mit jedem Abschnitt
let tu=null,strahlen=null,tuW=0;function turm(){const n='turm'+s.turm;if(tu&&tu.n===n)return;const war=!!tu;if(tu)sz.remove(tu.g);const p=I[0].o.turm,g=new T.Group();g.add(B.netz(n,B.HAUS[n]));g.position.set(wx(0,p[0]),hoehe(0,p[0],p[1])-.6,wz(0,p[1]));sz.add(g);tu={n,g,h:[7,9,17,25,25][s.turm]};if(war)tuW=1;
 if(s.turm>3&&!strahlen){strahlen=new T.Group();for(const r of[0]){const g=new T.ConeGeometry(4.2,40,24,8,true).translate(0,-20,0),P=g.attributes.position,c=new Float32Array(P.count*3);for(let k=0;k<P.count;k++){const f=Math.pow(1+P.getY(k)/40,1.6);c[k*3]=f;c[k*3+1]=f*.88;c[k*3+2]=f*.5}g.setAttribute('color',new T.BufferAttribute(c,3));const m=new T.Mesh(g.rotateX(-PI/2),new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.34,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));m.rotation.y=r;strahlen.add(m)}strahlen.position.set(g.position.x,g.position.y+20.2,g.position.z);sz.add(strahlen)}if(strahlen)strahlen.visible=s.turm>3}
function kontor(i){const w=I[i].o.kontor,g=B.netz('kontor',B.HAUS.kontor);g.position.set(wx(i,w[0]),0,wz(i,w[1]));const f=B.netz('fahne',B.HAUS.fahne);f.position.set(8.5,8.9,-1.6);g.add(f);fahnen.push(f);sz.add(g);kontore[i]=g;if(I[i].o.lager)lagerhaus(i);return g}
// Das Lager: Vor dem Tor liegt von jeder Ware ein Stapel, der mit dem Vorrat wächst
const LR=-.42,PLATZ={holz:[-5.3,4.6],fisch:[-3.6,4.6],korn:[3.6,4.6],brot:[1.8,5.6],wolle:[5.3,4.6],stoff:[5.3,2.6],wein:[-5.3,2.6]},LAGE=[[-.36,0,.3],[.36,0,.3],[0,0,-.36],[-.18,.62,.06],[.22,.62,.06],[0,1.2,.08]];let lh=null,stapel=null,lagerAlt='';
function lagerhaus(i){const l=I[i].o.lager,x=wx(i,l[0]),z=wz(i,l[1]);lh=B.netz('lager',B.HAUS.lager);lh.position.set(x,hoehe(i,x,z)-.05,z);lh.rotation.y=LR;sz.add(lh)}
function lagerBild(){const V=s.inseln[0].vorrat,n={holz:Math.min(6,Math.ceil(s.holz/10))};for(const w of K.WAREN)n[w]=Math.min(6,Math.ceil(V[w]/8));const h=JSON.stringify(n);if(h===lagerAlt)return;lagerAlt=h;stapel=stapel||Object.fromEntries(Object.keys(PLATZ).map(w=>[w,viele('w_'+w,B.WARE[w],6)]));const c=Math.cos(LR),q=Math.sin(LR);for(const w in PLATZ){const S0=stapel[w];S0.los();for(let k=0;k<n[w];k++){const g=w==='holz'?[[0,0,-.4],[0,0,.4],[0,.72,-.4],[0,.72,.4],[0,1.44,-.4],[0,1.44,.4]][k]:LAGE[k],a=PLATZ[w][0]+g[0],b=PLATZ[w][1]+g[2];S0.mehr(lh.position.x+a*c+b*q,lh.position.y+.24+g[1],lh.position.z-a*q+b*c,LR+(w==='holz'?0:k*.5),w==='holz'?.4:.36)}S0.fertig()}}
// ---------- Schiffe: Liegeplätze und Fahrwasser ----------
const liege=(i,n=0)=>{const k=I[i].o.kontor;return[wx(i,k[0])+(i?[-9.5,9.5,-23,23]:[8.5,-10.5,-25,-40])[n%4],wz(i,k[1])+(i?14.5:15)+(n>1?7:0)]};
const ROUTE={1:[[-34,76],[-66,52],[-72,0],[-70,-70]],2:[[44,76],[66,52],[72,0],[74,-76]]};
const kurven={};function kurve(i,n){const k=i+'_'+n;if(kurven[k])return kurven[k];const p=[liege(0,n),...ROUTE[i],liege(i,n)],P=[];const at=j=>p[kl(j,0,p.length-1)];for(let j=0;j<p.length-1;j++)for(let q=0;q<12;q++){const t=q/12,a=at(j-1),b=at(j),c=at(j+1),d=at(j+2),f=e=>.5*(2*b[e]+(c[e]-a[e])*t+(2*a[e]-5*b[e]+4*c[e]-d[e])*t*t+(3*b[e]-a[e]-3*c[e]+d[e])*t*t*t);P.push([f(0),f(1)])}P.push(p[p.length-1]);return kurven[k]={p:P,l:laengen(P)}}
function boot(k){const g=new T.Group(),r=B.netz('schiff',B.schiff);r.rotation.y=-PI/2;g.add(r);g.scale.setScalar(1.12);const f=B.netz('fahne',B.HAUS.fahne);f.position.set(0,12.6,-.4);f.scale.setScalar(.6);f.rotation.y=PI/2;g.add(f);sz.add(g);schiffe[k]={g,x:0,z:0,r:PI/2,sp:0};return schiffe[k]}
// ---------- Wolken über Unbekanntem ----------
const nebel=[null,1,2].map(i=>i?{i,auf:0,w:Array.from({length:30},(_,k)=>{const Z=zuf(k*13+i*7+1),a=k*2.4,r=Math.sqrt((k+.5)/30);return{x:Math.cos(a)*r*44,z:Math.sin(a)*r*38+4,y:Z(5,11),g:Z(1.1,1.8),r:Z(6),t:Z(6)}})}:null);
// ---------- Kamera ----------
const AZ=.17,NEIG=.93,ziel={x:0,z:0,d:200},ist={x:0,z:0,d:200};const basis={x:0,z:0,d:200};let rand={o:150,u:150},blick=0,gleich=true;
const dir=new T.Vector3(Math.sin(AZ)*Math.cos(NEIG),Math.sin(NEIG),Math.cos(AZ)*Math.cos(NEIG));
const kam={};const punkte=v=>{const r=[],q=(x0,x1,z0,z1)=>r.push([x0,z0],[x1,z0],[x0,z1],[x1,z1]);if(v==='karte'){for(const a of I)q(a.x-a.W*5-6,a.x+a.W*5+6,a.z-a.H*5,a.z+a.H*5+14)}else if(v==='ganz')q(I[0].x-48,I[0].x+48,I[0].z-46,I[0].z+62);else{const k=I[v].o.kontor,x=wx(v,k[0])+(v?0:11.5),z=wz(v,k[1]);q(x-28.5,x+28.5,z-34,z+(v?16:17))}return r};
function stelle(o){cam.position.set(o.x+dir.x*o.d,dir.y*o.d,o.z+dir.z*o.d);cam.lookAt(o.x,0,o.z);cam.near=o.d*.3;cam.far=o.d*3.4;cam.updateProjectionMatrix();cam.updateMatrixWorld()}
function passe(v,sofort,neu){if(typeof blick==='number'&&blick!==v)kam[blick]={x:ziel.x,z:ziel.z,d:ziel.d};blick=v;const P=punkte(v),o={x:0,z:0,d:220};P.forEach(p=>{o.x+=p[0]/P.length;o.z+=p[1]/P.length});const T0=rand.o,T1=ch-(v==='karte'?rand.uk||rand.u:rand.u),L0=6,L1=cw-6;for(let k=0;k<26;k++){stelle(o);let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of P){const q=pr(p[0],1,p[1]);a=Math.min(a,q[0]);b=Math.max(b,q[0]);c=Math.min(c,q[1]);d=Math.max(d,q[1])}const f=Math.max((b-a)/(L1-L0),(d-c)/(T1-T0));const je=2*o.d*Math.tan(cam.fov*PI/360)/ch,mx=((a+b)/2-(L0+L1)/2)*je,my=(v!=='karte'&&d-c<T1-T0?d-T1:(c+d)/2-(T0+T1)/2)*je/Math.sin(NEIG);o.x+=Math.cos(AZ)*mx+Math.sin(AZ)*my;o.z+=-Math.sin(AZ)*mx+Math.cos(AZ)*my;o.d*=1+(f-1)*.8}Object.assign(basis,o);Object.assign(ziel,!neu&&kam[v]&&!sofort?kam[v]:o);if(sofort)Object.assign(ist,ziel);stelle(ist);sonne()}
// Kamera sanft zu einem Ort ziehen, wenn er nicht gut im Bild liegt
function zeige(x,z,immer){const X=wx(blick,x),Y=wz(blick,z),q=pr(X,1,Y);if(!immer&&q[0]>60&&q[0]<cw-60&&q[1]>rand.o+50&&q[1]<ch-rand.u-40)return;ziel.x=X;const m=(rand.u-rand.o)/2*(2*ziel.d*Math.tan(cam.fov*PI/360)/ch)/Math.sin(NEIG);ziel.x+=Math.sin(AZ)*m;ziel.z=Y+Math.cos(AZ)*m;grenze()}
const TV=new T.Vector3(),pr=(x,y,z)=>{TV.set(x,y,z).project(cam);return[(TV.x+1)/2*cw,(1-TV.y)/2*ch]};
// Schieben und Zoomen mit den Fingern, in Grenzen
const grenze=()=>{const q=I[blick];if(!q)return;ziel.x=kl(ziel.x,q.x-q.W*5,q.x+q.W*5);ziel.z=kl(ziel.z,q.z-q.H*5,q.z+q.H*5+26)},klemm=()=>{grenze();ist.x=ziel.x;ist.z=ziel.z;ist.d=ziel.d;stelle(ist)};
function schiebe(dx,dy){const je=2*ziel.d*Math.tan(cam.fov*PI/360)/ch,mx=-dx*je,my=-dy*je/Math.sin(NEIG);ziel.x+=Math.cos(AZ)*mx+Math.sin(AZ)*my;ziel.z+=-Math.sin(AZ)*mx+Math.cos(AZ)*my;klemm()}
function lupe(f){ziel.d=kl(ziel.d/f,basis.d*.55,basis.d*2.1);klemm()}
function sonne(){if(!so)return;const ka=typeof blick!=='number',r=ka?150:62,q=ka?{x:0,z:-60}:I[blick];so.target.position.set(q.x,0,q.z);so.position.set(q.x-90,150,q.z+38);const c=so.shadow.camera;c.left=-r;c.right=r;c.top=r;c.bottom=-r;c.near=20;c.far=ka?420:320;c.updateProjectionMatrix()}
function masse(){cw=innerWidth;ch=innerHeight;ren.setPixelRatio(window.Perf&&Perf.dpr?Perf.dpr(2.2):Math.min(2,devicePixelRatio));ren.setSize(cw,ch,false);cam.aspect=cw/ch;const v=masse.war?{x:ziel.x,z:ziel.z,f:ziel.d/basis.d}:null;passe(blick,true);if(v&&typeof blick==='number'){ziel.x=v.x;ziel.z=v.z;ziel.d=basis.d*v.f;Object.assign(ist,ziel);stelle(ist)}masse.war=1}
// Bildpunkt auf Feld
const strahl=new T.Raycaster(),eb=new T.Plane(new T.Vector3(0,1,0),-1.5);
function treffer(px,py){strahl.setFromCamera(new T.Vector2(px/cw*2-1,1-py/ch*2),cam);const p=strahl.ray.intersectPlane(eb,V.set(0,0,0));return p?[p.x,p.z]:null}
const inselAn=(px,py)=>{const p=treffer(px,py);if(!p)return-1;let b=-1,d=1e9;I.forEach((q,i)=>{const e=hyp((p[0]-q.x)/(q.bx+6),(p[1]-q.z)/(q.bz+10));if(e<1.15&&e<d){d=e;b=i}});return b};
// ---------- Kleine Wirkungen ----------
const staub=[],munz=[];const wolkeAuf=(x,y,z,n=10,g=1,f=0xf5e6c8)=>{for(let k=0;k<n;k++){const a=Math.random()*6.3,v=2+Math.random()*7;staub.push({x,y,z,vx:Math.cos(a)*v,vz:Math.sin(a)*v,vy:2+Math.random()*4,t:0,l:.5+Math.random()*.5,g:g*(.7+Math.random()*.8),f})}};
const KON=[0xffc93c,0xe2503f,0x4fa3c7,0x7fbf5a,0xfff4de];const konfetti=(x,y,z,n=26)=>{for(let k=0;k<n;k++){const a=Math.random()*6.3,v=3+Math.random()*11;staub.push({x,y,z,vx:Math.cos(a)*v,vz:Math.sin(a)*v,vy:14+Math.random()*14,t:0,l:1.2+Math.random()*.8,g:.42,f:KON[k%5],s:1})}};
// Das Gebäude am Finger: Vorschau in echter Größe, darunter die Fläche, die es braucht (grün geht, rot geht nicht)
let gei=null,flaeche=null,acker=null;function geist(o){const n=o?name(o):'';if(gei&&gei.n!==n){sz.remove(gei.g);gei=null}
 if(!flaeche){flaeche=new T.Mesh(new T.ShapeGeometry(rund(1,.3)).rotateX(-PI/2),new T.MeshBasicMaterial({transparent:true,opacity:.5,depthWrite:false}));acker=new T.InstancedMesh(new T.PlaneGeometry(1.8,1.8).rotateX(-PI/2),new T.MeshBasicMaterial({color:0xffd84a,transparent:true,opacity:.6,depthWrite:false}),40);acker.frustumCulled=false;sz.add(flaeche,acker)}
 flaeche.visible=acker.visible=!!o;const g0=o&&o.ok?{i:o.i,x:o.x,z:o.z,r:K.BAU[o.k].r+K.LUFT}:null,wech=JSON.stringify(g0)!==JSON.stringify(geistOrt);geistOrt=g0;if(!o)return;
 if(!gei){const g=new T.Group();const m=B.netz(n,B.HAUS[n]);g.add(m);if(o.k==='baecker'){const f=B.netz('fluegel',B.HAUS.fluegel);f.position.set(0,6.3,1.35);g.add(f)}sz.add(g);gei={g,n,m}}
 const X=o.ok?wx(o.i,o.x):o.X,Y=o.ok?wz(o.i,o.z):o.Z,h=Math.max(.2,hoehe(o.i,X,Y)),p=gei.g.position;if(gei.war){p.x=mix(p.x,X,.45);p.z=mix(p.z,Y,.45)}else{p.x=X;p.z=Y}gei.war=1;p.y=h+1.4+Math.sin(zeit*5)*.3;gei.m.rotation.y=o.r!=null?o.r:o.d||0;
 const R=K.BAU[o.k].r;flaeche.scale.set(R,1,R);flaeche.material.color.setHex(o.ok?0x8cff5a:0xe03a22);flaeche.position.set(p.x,h+.35,p.z);
 const f=o.ok&&o.f||[];f.forEach((q,k)=>{const x=wx(o.i,q[0]),z=wz(o.i,q[1]);acker.setMatrixAt(k,M.makeTranslation(x,hoehe(o.i,x,z)+.3,z))});acker.count=f.length;acker.instanceMatrix.needsUpdate=true;
 // Beim Schmuck wippen die Häuser, die sich darüber freuen
 if(o.ok&&K.BAU[o.k].schmuck&&wech)for(const e of haus.values())if(e.i===o.i&&e.b.k==='haus'&&hyp(e.x-o.x,e.z-o.z)<K.NETT&&!(e.wipp>.2))e.wipp=.7}
const rund=(a,r)=>{const q=new T.Shape();q.moveTo(-a+r,-a);q.lineTo(a-r,-a);q.quadraticCurveTo(a,-a,a,-a+r);q.lineTo(a,a-r);q.quadraticCurveTo(a,a,a-r,a);q.lineTo(-a+r,a);q.quadraticCurveTo(-a,a,-a,a-r);q.lineTo(-a,-a+r);q.quadraticCurveTo(-a,-a,-a+r,-a);return q};
// ---------- Jedes Bild ----------
let zeit=0,nr=0;const KL=[0x3f77a8,0xc4503c,0x6f9c4a,0xd99a34,0x7a5aa0,0x3f8f86,0xf0e2c4,0xa9506e];
// Acht Bewohner mit eigener Haut-, Haar- und Hosenfarbe. Beine und Arme schwingen beim Gehen
const mensch={},GANZ=1.14,TYP=[{haar:0x4a2f1f,hut:'kappe',hf:0x4b5563,hose:0x6b5a48},{frau:1,haar:0x7a4726,hut:'tuch',hf:0xf3e7cf},{haar:0x8a5a30,hut:'stroh',hose:0x4f5f6e,bart:1},{frau:1,haar:0xc08a45,haut:0xf4caa4},{frau:1,haar:0x2b1d17,haut:0xb97c52},{haar:0x2b1d17,haut:0xb97c52,hose:0x7a6a52,hut:'kappe',hf:0x7a4630},{haar:0xb9b2a6,hut:'stroh',hose:0x5a4a3c,bart:1},{frau:1,haar:0x5a3420,hut:'stroh'}];
function person(k,x,y,z,r,t,c,g=1,pose){const p=TYP[Math.max(0,KL.indexOf(c))],m=mensch,G=g*GANZ,sw=Math.sin(t*9),h=Math.abs(Math.cos(t*9))*(Math.abs(sw)<1e-6?0:.1)*G,Y=y+h,hx=Math.cos(r),hz=-Math.sin(r),hf=p.haut||0xf0bf95,eins=(q,f)=>{const e=m[q];if(e.n>=130)return;e.mehr(x,Y,z,r,G);if(f!=null)e.farbe(e.n-1,f)};
 if(p.frau){eins('frauK',c);eins('frauF')}else{eins('mannK',c);eins('mannF')}eins('kopf',hf);eins(p.frau?'haarF':'haarM',p.haar);if(p.bart&&g>.8)eins('bart',p.haar);if(p.hut&&g>.8)eins(p.hut,p.hf);
 const by=1.74*G,bw=(p.frau?.3:.52)*sw,bx=p.frau?.17:.23,ax=p.frau?.45:.57,ay=(p.frau?2.6:2.7)*G;for(const s of[-1,1]){const n=m.bein.n;if(n<260){m.bein.mehr(x+hx*s*bx*G,Y+by,z+hz*s*bx*G,r,G,G,s*bw);m.bein.farbe(n,p.frau?0x6b5a4c:p.hose)}const a=pose?pose.a[s<0?0:1]:null,w=a==null?s*sw*.5:-a,q=pose&&a!=null&&pose.zu?-s*pose.zu:s*.1;if(m.arm.n<260){m.arm.mehr(x+hx*s*ax*G,Y+ay,z+hz*s*ax*G,r,G,G,w,q);m.hand.mehr(x+hx*s*ax*G,Y+ay,z+hz*s*ax*G,r,G,G,w,q);m.hand.farbe(m.hand.n-1,hf)}}return h}
// Lasten liegen auf der Schulter, ein Arm hält sie
const TRAG={a:[null,2.75]},trage=(w,x,y,z,r,g=1)=>{const G=g*GANZ;w.mehr(x+Math.cos(r)*.72*G,y+2.86*G,z-Math.sin(r)*.72*G,r+PI/2,.5)};
function bild(dt){zeit+=dt;nr++;if(nr%12===1)lagerBild();/* Schatten nur in jedem zweiten Bild neu, das halbiert ihren Aufwand */ren.shadowMap.needsUpdate=nr%2===0;meerU.t.value=zeit;const e=gleich?1-Math.exp(-dt*4.2):1;for(const k of['x','z','d'])ist[k]=mix(ist[k],ziel[k],e);stelle(ist);
 // Gebäude
 for(const q in mensch)mensch[q].los();let np=0,ns=0,na=0,rauch=nr%14===0;karre.los();weizen.los();reben.los();trauben.los();for(const w in last)last[w].los();
 for(const o of haus.values()){const b=o.b,i=o.i;if(o.wipp>0)o.wipp=Math.max(0,o.wipp-dt*1.9);const baut=b.ph==='bau';o.ge.visible=baut&&b.p<.8;const h=baut?glatt(0,1,b.p)*.999+.001:1;const el=o.wipp>0?Math.sin(o.wipp*13)*o.wipp*.16:0,fl=b.flott>0?Math.sin(zeit*22)*.018:0;o.k.scale.set((1-el*.5)*(baut?.96:1),(1+el+fl)*h,(1-el*.5)*(baut?.96:1));if(baut&&nr%7===0)wolkeAuf(o.g.position.x+(Math.random()-.5)*6,o.y0+1,o.g.position.z+2,1,.8);
  if(o.g.userData.fl)o.g.userData.fl.rotation.z-=dt*(b.ph==='arbeit'?2.6:.25)*(b.flott>0?2:1);
  if(rauch&&!baut&&i===blick&&(b.k==='haus'&&b.st>1||b.ph==='arbeit'&&b.k!=='fischer')&&hash(b.id,nr)<.45)staub.push({x:o.g.position.x+(b.k==='haus'?1.6:-1.4),y:o.y0+(b.st===3?11:8),z:o.g.position.z-2,vx:1.2,vz:-.4,vy:2.6,t:0,l:1.9,g:.75,f:0xf2f0ea,r:1});
  const reif=b.ph==='arbeit'?b.p:b.ph==='voll'?1:0;if(b.f&&b.k!=='schaf')for(const q of b.f){const x=wx(i,q[0]),z=wz(i,q[1]),y=hoehe(i,x,z)-.1;if(b.k==='korn')weizen.mehr(x,y,z,0,1,baut?.1:.25+.85*reif);else{reben.mehr(x,y,z,0,1);if(!baut&&reif>.05)trauben.mehr(x,y,z,0,Math.min(1,.2+reif))}}
  if(b.k==='schaf'&&!baut&&b.f.length)for(let q=0;q<5;q++){const f=b.f[(q*7+3)%b.f.length],a=zeit*.16+q*2.1+b.id,x=wx(i,f[0])+Math.sin(a*1.3+q)*1.8,z=wz(i,f[1])+Math.cos(a+q*1.7)*1.8,r=Math.atan2(Math.cos(a*1.3+q)*1.3,-Math.sin(a+q*1.7));schafe.setz(ns++,x,hoehe(i,x,z),z,r,.92+.25*reif)}
  if(baut||!o.pl){if(o.kahn){o.kahn.visible=o.netz.visible=false}continue}
  // Wer hier wohnt oder arbeitet, ist unterwegs
  // Schrittlänge passt zum Tempo, deshalb zählen die Beine langsamer als die Uhr
  const c=KL[b.id%8],t=zeit*.76+b.id,L=o.pl[o.pl.length-1],R=b.k==='haus'?b:b.tr;
  if(b.k!=='haus'){if(R&&R.ph!=='heim')np=faehrt(o,b,i,R,L,t,np,dt);else o.fahrt=null}
  else if(R&&(R.ph==='hin'||R.ph==='rueck'||R.ph==='einzug')){const fort=R.ph==='hin',p=weg(o.pf,o.pl,fort?R.p:1-R.p),la=b.k==='haus'?b.last:R.l,c2=b.k==='haus'?c:KL[(b.id+4)%8];if(!fort)p[2]+=PI;p[0]+=Math.cos(p[2])*-.8;p[1]+=Math.sin(p[2])*.8;
   const y=hoehe(i,p[0],p[1]),H=person(np++,p[0],y,p[1],p[2],t,c2,1,la&&last[la]?TRAG:null);if(la&&last[la])trage(last[la],p[0],y+H,p[1],p[2]);if(R.ph==='einzug'){const y2=hoehe(i,p[0]+1.4,p[1]+1);person(np++,p[0]+1.4,y2,p[1]+1,p[2],t+.4,KL[(b.id+3)%8],.75)}
   if(b.k==='haus'&&b.st>2){const v=weg(o.pf,o.pl,kl((fort?R.p:1-R.p)-5/L));if(!fort)v[2]+=PI;person(np++,v[0]+Math.cos(v[2])*.8,hoehe(i,v[0],v[1]),v[1]-Math.sin(v[2])*.8,v[2],t+.7,KL[(b.id+5)%8],b.st>3?1:.75)}}
  if(b.k==='haus'||b.k==='fischer'){}
  else if(b.ph==='arbeit'&&b.k==='holz')na=faellt(o,b,i,c,np++,na);
  else if(b.ph==='arbeit'||b.ph==='warte'||b.ph==='voll'){let[x,z,r]=vorn(o,1.8,4.2),steh=b.ph!=='arbeit';if(!steh&&b.f&&b.f.length>1&&b.k!=='schaf'){// geht gemächlich durch die Reihen und bückt sich an jeder
     const f=b.f,u=zeit/3.4+b.id*3,k=Math.floor(u),w=glatt(.45,1,u-k),A=f[k*3%f.length],C=f[(k+1)*3%f.length];if(hyp(A[0]-C[0],A[1]-C[1])<9){x=wx(i,mix(A[0],C[0],w));z=wz(i,mix(A[1],C[1],w));r=Math.atan2(C[0]-A[0],C[1]-A[1]);steh=w<=0||w>=1}else{x=wx(i,A[0]);z=wz(i,A[1]);steh=true}}
   person(np++,x,hoehe(i,x,z),z,r,steh?PI:t,c,1,steh&&b.ph==='arbeit'?{a:[.7+Math.sin(zeit*3+b.id)*.3,.7+Math.sin(zeit*3+b.id+1)*.3]}:null)}
  if(o.kahn)fischt(o,b,i);
  if(b.k==='holz'&&b.ph!=='arbeit'&&o.baum&&!o.baum.u.fall)o.baum=null}
 if(blick===0)np=bummelt(dt,np);
 // Am Kai warten die ersten Familien, bis sie ein Dach haben
 if(s.a<2){const k=I[0].o.kontor,h=s.inseln[0].b.filter(b=>b.k==='haus').length;for(let q=h*2;q<4;q++){const x=wx(0,k[0])+[4.6,6.4,8.6,10.2][q],z=wz(0,k[1])-[6.6,8,8.6,7][q];person(np++,x,hoehe(0,x,z),z,.2+Math.sin(zeit*.6+q)*.4,q%2?PI:zeit*.5+q,KL[(q*3+1)%8],q%2?.7:1)}}
 axt.fertig(na);weizen.fertig();reben.fertig();trauben.fertig();
 for(const q in mensch)mensch[q].fertig();schafe.fertig(ns);karre.fertig();for(const w in last)last[w].fertig();
 baeume(dt);
 if(tuW>0&&tu){tuW=Math.max(0,tuW-dt*1.2);tu.g.scale.y=1+Math.sin(tuW*13)*tuW*.08}if(strahlen)strahlen.rotation.y=Math.sin(zeit*.45)*1.15;
 // Schiffe
 s.schiffe.forEach((c,k)=>{const o=schiffe[k]||boot(k);let x,z,r,f=0;if(c.ph==='hafen'){[x,z]=liege(0,k);r=PI/2}else if(c.ph==='laden'){[x,z]=liege(c.i,k);r=PI/2}else{const q=kurve(c.i,k),t=glatt(0,1,c.p)*.6+c.p*.4,w=weg(q.p,q.l,c.ph==='hin'?t:1-t);x=w[0];z=w[1];r=w[2]+(c.ph==='hin'?0:PI);f=1}
  let d=(r-o.r+PI*5)%(PI*2)-PI;if(!o.g.userData.an){o.r=r;o.g.userData.an=1}else o.r+=d*(1-Math.exp(-dt*3.5));o.x=x;o.z=z;o.g.position.set(x,.1+Math.sin(zeit*1.6+k)*.22,z);o.g.rotation.set(Math.sin(zeit*1.3+k)*.03,o.r,Math.sin(zeit*1.1+k)*.05+kl(d,-.4,.4)*.2,'YXZ');if(f&&nr%5===0)staub.push({x:x-Math.sin(o.r)*6+(Math.random()-.5)*2,y:.1,z:z-Math.cos(o.r)*6,vx:0,vz:0,vy:0,t:0,l:1.7,g:.8,f:0xa9dfe4,w:1})});
 for(const f of fahnen)f.rotation.y=Math.sin(zeit*2.1)*.22;
 // Wolken
 let nw=0;for(const q of nebel)if(q){if(s.inseln[q.i].da)q.auf=Math.min(1,q.auf+dt/2.6);if(q.auf>=1)continue;for(const w of q.w){const a=glatt(0,1,q.auf),l=hyp(w.x,w.z)||1;wolk.setz(nw++,I[q.i].x+w.x*(1+a*1.6)+Math.sin(zeit*.25+w.t)*1.6,w.y+Math.sin(zeit*.5+w.t)*.6+a*8,I[q.i].z+w.z*(1+a*1.6),w.r,w.g*(1-a),w.g*.62*(1-a))}}wolk.fertig(nw);
 // Ein Fass treibt in den Hafen
 if(s.gut&&blick===0){if(!fassN){fassN=B.netz('treibfass',B.NATUR.treibfass);sz.add(fassN)}const k=I[0].o.kontor,t=s.gut.p,e=glatt(0,.45,t),a=glatt(.8,1,t),X=wx(0,k[0])-30+e*13-a*10,Y=wz(0,k[1])+15+Math.sin(t*9)*1.2+a*12;fassN.visible=true;fassN.position.set(X,-.1+Math.sin(zeit*1.8)*.22,Y);fassN.rotation.set(Math.sin(zeit*1.3)*.1,.5+Math.sin(zeit*.4)*.3,Math.cos(zeit*1.1)*.1);gutP=[X,1.5,Y];if(nr%40===0)staub.push({x:X,y:.05,z:Y,vx:0,vz:0,vy:0,t:0,l:2,g:1.3,f:0xb5e6e6,w:1})}else{gutP=null;if(fassN)fassN.visible=false}
 // Staub, Rauch, Gischt, Münzen
 let nd=0;for(let k=staub.length-1;k>=0;k--){const p=staub[k];p.t+=dt;if(p.t>=p.l||nd>=160){staub.splice(k,1);continue}const q=p.t/p.l;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.s)p.vy-=26*dt;else if(!p.r&&!p.w)p.vy-=6*dt;const g=p.g*(p.s?1-q*.4:p.w?(.6+q*1.6):Math.sin(PI*kl(q*.86+.14)));puff.setz(nd,p.x,p.y,p.z,0,g,p.w?.06*(1-q):p.s?g*.5:g);puff.farbe(nd,p.f);nd++}puff.fertig(nd);
 let nm=0;for(let k=munz.length-1;k>=0;k--){const p=munz[k];p.t+=dt/1.1;if(p.t>=1){munz.splice(k,1);continue}if(nm<20)muenz.setz(nm++,p.x,p.y+glatt(0,.7,p.t)*6,p.z,AZ+p.t*7,.95*Math.min(1,p.t*7,(1-p.t)*5))}muenz.fertig(nm);
 ren.render(sz,cam)}
let gutP=null,fassN=null;
// Der Träger zieht einen Handkarren: voll zum Lager, zurück leer oder mit Rohstoff. Jeder bleibt auf seiner Seite, der Karren folgt der Spur
function faehrt(o,b,i,R,L,t,np,dt){const hin=R.ph==='hin',d=R.p*L,ort=(e,S)=>{const q=weg(o.pf,o.pl,kl((hin?e:L-e)/L)),r=q[2]+(hin?0:PI);return[q[0]-Math.cos(r)*S,q[1]+Math.sin(r)*S,r]},S=.95,A=ort(d,S),C=ort(Math.max(0,d-3.1),S),k=1-Math.exp(-dt*9);
 let w=o.fahrt;if(!w||hyp(w.x-A[0],w.z-A[1])>8)w=o.fahrt={x:A[0],z:A[1],r:A[2],cx:C[0],cz:C[1]};const vx=A[0]-w.x,vz=A[1]-w.z,soll=hyp(vx,vz)>.12?Math.atan2(vx,vz):A[2];w.x+=vx*k;w.z+=vz*k;w.cx=mix(w.cx,C[0],k);w.cz=mix(w.cz,C[1],k);w.r+=((soll-w.r+PI*5)%(PI*2)-PI)*(1-Math.exp(-dt*16));
 // Der Karren hängt immer gleich weit hinter dem Träger
 let dx=w.x-w.cx,dz=w.z-w.cz,l=hyp(dx,dz);if(l<.4){dx=Math.sin(w.r);dz=Math.cos(w.r);l=1}w.cx=w.x-dx/l*3;w.cz=w.z-dz/l*3;const r=Math.atan2(dx,dz),g=Math.min(1,.25+d*.4,.25+(hin?9:(L-d)*.4)),y=hoehe(i,w.x,w.z),cy=hoehe(i,w.cx,w.cz);
 person(np++,w.x,y,w.z,w.r,t,KL[(b.id+4)%8],1,{a:[-.42,-.42]});karre.mehr(w.cx,cy,w.cz,r,g);if(R.l&&last[R.l])last[R.l].mehr(w.cx,cy+1.3*g,w.cz,r,.62*g);return np}
// Der Holzfäller sucht sich einen Baum, an den er frei herankommt, möglichst von vorn, damit man ihn sieht
function suchBaum(o,b,i,x0,z0){const nahe=wald.filter(w=>w.i===i&&w.da&&w.k>.3&&!w.fall&&hyp(w.t.x-b.x,w.t.z-b.z)<19),besetzt=new Set([...haus.values()].map(h=>h.baum&&h.baum.u)),l=[],d=K.belegt(s,i);
 for(const u of nahe){if(u.k<.95||besetzt.has(u)||hyp(u.t.x-b.x,u.t.z-b.z)>15)continue;for(const[dx,dz]of[[0,1],[.6,.8],[-.6,.8],[.95,.3],[-.95,.3],[.8,-.6],[-.8,-.6]]){const x=u.x+dx*2.7,z=u.z+dz*2.7,c=K.zelle(I[i].o,x-I[i].x,z-I[i].z);if(c<0||d.bau[c]||I[i].o.tief[c]<1)continue;let eng=9;const L=hyp(x-x0,z-z0)||1;for(const w of nahe){const t=kl(((w.x-x0)*(x-x0)+(w.z-z0)*(z-z0))/(L*L));eng=Math.min(eng,hyp(w.x-x0-(x-x0)*t,w.z-z0-(z-z0)*t))}const zu=s.inseln[i].b.some(h=>{const a=wx(i,h.x)-x,e=wz(i,h.z)-z;return Math.abs(a)<4.6&&e>-1&&e<11});l.push({u,x,z,v:Math.min(eng,2.5)*16-L*2.6-(dz<0?14:0)-(zu?40:0)+Math.random()*5})}}
 return l.sort((p,q)=>q.v-p.v)[0]||null}
// ---------- Spaziergänger: gehen über die Straßen von Haus zu Haus, bleiben stehen, plaudern, Kinder laufen etwas schneller ----------
let bummel=[];
function strecke(a,b){let i=a.pf.length-1,j=b?b.pf.length-1:0;if(!b)return a.pf.slice(1);while(i>1&&j>1&&hyp(a.pf[i-1][0]-b.pf[j-1][0],a.pf[i-1][1]-b.pf[j-1][1])<.3){i--;j--}return[...a.pf.slice(1,i+1),...b.pf.slice(1,j).reverse()]}
function bummelt(dt,np){const H=[...haus.values()].filter(o=>!o.i&&o.pf&&o.b.ph!=='bau'),W0=H.filter(o=>o.b.k==='haus');if(!W0.length)return np;const soll=Math.min(34,W0.reduce((a,o)=>a+[0,.8,1.2,1.8,2.4][o.b.st],0)|0);
 while(bummel.length<soll){const o=W0[Math.random()*W0.length|0],n=bummel.length;bummel.push({o,p:null,d:0,w:Math.random()*5,kind:n%4===3,c:KL[(n*3+2)%8],t0:n*1.7,s:(n%2?1:-1)*(.7+Math.random()*.5)})}if(bummel.length>soll)bummel.length=soll;
 for(const w of bummel){if(!w.p){if((w.w-=dt)>0)continue;const a=haus.has(w.o.b.id)?haus.get(w.o.b.id):W0[0],b=Math.random()<.2?null:H[Math.random()*H.length|0];if(b===a)continue;w.p=strecke(a,b);if(w.p.length<3){w.p=null;w.w=1;continue}w.l=laengen(w.p);w.d=0;w.o=b||W0[Math.random()*W0.length|0];w.halt=Math.random()<.45?w.l[w.l.length-1]*(.25+Math.random()*.5):-1;w.steht=0}
  const L=w.l[w.l.length-1];if(w.steht>0)w.steht-=dt;else{w.d+=dt*(w.kind?4.4:3.1);if(w.halt>0&&w.d>w.halt){w.halt=-1;w.steht=3+Math.random()*4}}if(w.d>=L){w.p=null;w.w=1+Math.random()*6;continue}
  const q=weg(w.p,w.l,w.d/L);if(w.r==null)w.r=q[2];w.r+=((q[2]-w.r+PI*5)%(PI*2)-PI)*Math.min(1,dt*6);const x=q[0]+Math.cos(w.r)*w.s,z=q[1]-Math.sin(w.r)*w.s,st=w.steht>0,g=(w.kind?.7:1)*Math.min(1,w.d*.8+.2,(L-w.d)*.8+.2);
  person(np++,x,hoehe(0,x,z),z,st?w.r+Math.sin(zeit*.7+w.t0)*.5:w.r,st?PI:zeit*(w.kind?1:.56)+w.t0,w.c,g,st?{a:[.12,.45+Math.sin(zeit*2.4+w.t0)*.35]}:null)}return np}
// Hingehen, schlagen (der Baum zittert), der Baum fällt von ihm weg, dann trägt er das Holz heim
function faellt(o,b,i,c,np,na){const [x0,z0]=vorn(o,.6,4.5),q0=b.p,p=q0<.29?q0/.29*.17:q0<.62?.17+(q0-.29)/.33*.47:q0<.71?.64+(q0-.62)/.09*.19:.83+(q0-.71)/.29*.17;if(!o.baum&&p<.5)o.baum=suchBaum(o,b,i,x0,z0);const e=o.baum;if(!e){person(np,x0,hoehe(i,x0,z0),z0,.4,PI,c,1.08);return na}
 const u=e.u,k=p<.5?kl(p/.17):1-kl((p-.83)/.17),x=mix(x0,e.x,k),z=mix(z0,e.z,k);let r=Math.atan2(u.x-e.x,u.z-e.z),lauf=0,hieb=.5;
 if(p<.17){r=Math.atan2(e.x-x0,e.z-z0);lauf=zeit*.8}else if(p<.64){const w=(zeit*1.05+b.id*.3)%1;hieb=w<.55?-1.5*Math.sin(w/.55*PI/2):w<.68?-1.5+glatt(.55,.68,w)*2.7:1.2*(1-(w-.68)/.32);const trifft=w>.66&&w<.82;if(trifft&&!o.hieb){o.hieb=1;u.dx=Math.sin(r);u.dz=Math.cos(r);u.stoss=1;for(let q=0;q<5;q++)staub.push({x:u.x-u.dx*.5,y:u.y+1.5,z:u.z-u.dz*.5,vx:Math.random()*8-4,vz:Math.random()*8-4,vy:5+Math.random()*4,t:0,l:.6,g:.24,f:0xf0cf98,s:1});for(let q=0;q<4;q++)staub.push({x:u.x+Math.random()*3-1.5,y:u.y+4+Math.random(),z:u.z+Math.random()*3-1.5,vx:Math.random()*2-1,vz:Math.random()*2-1,vy:-1.5,t:0,l:1.1,g:.17,f:u.art===2?0xc8d860:0x6fae48,r:1})}if(!trifft)o.hieb=0}
 else if(p<.83){const t=kl((p-.64)/.1);u.fall=t<1?t*t*t+.001:1-Math.abs(Math.sin((p-.74)*70))*.05*Math.max(0,1-(p-.74)*20);if(t>=1&&!e.lag){e.lag=1;u.liegt=5;u.stoss=0;for(let q=1;q<5;q++)wolkeAuf(u.x+u.dx*q*1.3,u.y+.5,u.z+u.dz*q*1.3,3,.8)}}
 else{r=Math.atan2(x0-e.x,z0-e.z);lauf=zeit*.8;if(!e.lag){e.lag=1;u.fall=1;u.liegt=3}}
 const y=hoehe(i,x,z),g=1.08,G=g*GANZ;if(p>=.83){const H=person(np,x,y,z,r,lauf,c,g,TRAG);trage(last.holz,x,y+H,z,r,g);return na}
 // Beide Hände führen die Axt, der Stiel folgt den Armen
 const schlag=p>=.17&&p<.64,a=1.6-hieb*.5;person(np,x,y,z,r,lauf||PI,c,g,schlag?{a:[a,a],zu:.42}:{a:[null,.5]});const v=(schlag?Math.sin(a)*1.08:.55)*G,s=(schlag?0:.6)*G,hy=y+(schlag?2.7-Math.cos(a)*1.08:1.72)*G;axt.setz(na++,x+Math.sin(r)*v+Math.cos(r)*s,hy,z+Math.cos(r)*v-Math.sin(r)*s,r,1.12,1.12,schlag?hieb:.9);return na}
// Der Fischer rudert hinaus, wirft das Netz und holt es voll zurück
function fischt(o,b,i){const a=b.ph==='arbeit',p=a?b.p:0,aus=glatt(0,.3,p)*(1-glatt(.72,1,p)),[x0,z0]=o.steg,[x1,z1]=o.fang,l=hyp(x1-x0,z1-z0)||1,e=1-3/l,x=mix(x0,x1,aus*e),z=mix(z0,z1,aus*e),r0=Math.atan2(x1-x0,z1-z0),zr=a?p>.74?r0+PI:r0:b.r+PI/2;let d=(zr-o.r+PI*5)%(PI*2)-PI;o.r+=d*.09;o.kahn.visible=true;o.kahn.position.set(x,.1+Math.sin(zeit*1.9+b.id)*.14,z);const rudert=a&&(p<.3||p>.72);o.kahn.rotation.set(rudert?Math.sin(zeit*7)*.05:0,o.r,Math.sin(zeit*1.4+b.id)*.05,'YXZ');o.mann.visible=a;o.mann.rotation.x=rudert?Math.sin(zeit*7)*.22:p>.3&&p<.42?-.35*Math.sin((p-.3)/.12*PI):p>.56&&p<.72?-.25+Math.sin(zeit*9)*.12:0;
 if(rudert&&nr%9===0)staub.push({x:x-Math.sin(o.r)*2.6,y:.1,z:z-Math.cos(o.r)*2.6,vx:0,vz:0,vy:0,t:0,l:1.2,g:.6,f:0xb5e6e6,w:1});
 const n=o.netz,wurf=glatt(.32,.42,p),zieh=glatt(.56,.7,p);n.visible=a&&p>.32&&p<.7;if(n.visible){const q=wurf*(1-zieh);n.position.set(mix(x,x1+(x1-x)*.3,q),.25+Math.sin(wurf*PI)*4.2+zieh*1.6,mix(z,z1+(z1-z)*.3,q));n.scale.setScalar(.25+q*1.05);n.rotation.y=zeit*(1-wurf)*8;if(wurf>.98&&!o.platsch){o.platsch=1;for(let k=0;k<9;k++){const w=k*.7;staub.push({x:n.position.x+Math.sin(w)*2,y:.3,z:n.position.z+Math.cos(w)*2,vx:Math.sin(w)*3,vz:Math.cos(w)*3,vy:5,t:0,l:.6,g:.34,f:0xe6fbff,s:1})}}}else o.platsch=0;
 // Der Fang zappelt über dem Netz und liegt auf der Heimfahrt im Boot
 if(a&&p>.58)for(let k=0;k<3;k++){const h=p<.72?Math.abs(Math.sin(zeit*8+k*2))*1.6:0,q=p<.72?n.position:o.kahn.position;last.fisch.mehr(q.x+(k-1)*.7,q.y+(p<.72?.7:1.3)+h,q.z+(k%2)*.6,o.r+k,.42)}}
// ---------- Bildchen aus denselben Modellen ----------
function zeichen(){const O={},R=(n,f,gr,o={})=>{const z=new T.Scene();z.add(new T.HemisphereLight(0xffffff,0xb8a088,2.3));const l=new T.DirectionalLight(0xffe8c4,2.3);l.position.set(-4,7,6);z.add(l);const l2=new T.DirectionalLight(0x9fd8ff,.9);l2.position.set(6,3,-5);z.add(l2);const g=B.netz(n,f);if(n==='baecker'){const q=B.netz('fluegel',B.HAUS.fluegel);q.position.set(0,6.3,1.35);q.rotation.z=.4;g.add(q)}z.add(g);const d=new T.Vector3(1e9,1e9,1e9),e=new T.Vector3(-1e9,-1e9,-1e9);g.traverse(m=>{if(m.geometry){m.geometry.computeBoundingBox();const b=m.geometry.boundingBox;d.x=Math.min(d.x,b.min.x);d.y=Math.min(d.y,b.min.y);d.z=Math.min(d.z,b.min.z);e.x=Math.max(e.x,b.max.x);e.y=Math.max(e.y,b.max.y);e.z=Math.max(e.z,b.max.z)}});
  if(o.scholle){const S2=B.netz('scholle',B.NATUR.scholle),R2=Math.max(e.x-d.x,e.z-d.z)*.5+1.1;S2.scale.set(R2,R2*1.5,R2);S2.position.set((d.x+e.x)/2,d.y+.05,(d.z+e.z)/2);z.add(S2);d.x=(d.x+e.x)/2-R2;e.x=d.x+R2*2;const mz=(d.z+e.z)/2;d.z=mz-R2;e.z=mz+R2;d.y-=R2*.2}const c=new T.PerspectiveCamera(20,1,.5,300),m=[(d.x+e.x)/2,(d.y+e.y)/2,(d.z+e.z)/2],r=hyp(e.x-d.x,e.y-d.y,(e.z-d.z)*.7)/2*(o.eng||.92),q=r/Math.sin(10*PI/180),a=o.a==null?.42:o.a,h=o.h==null?.5:o.h;c.position.set(m[0]+Math.sin(a)*Math.cos(h)*q,m[1]+Math.sin(h)*q,m[2]+Math.cos(a)*Math.cos(h)*q);c.lookAt(...m);ren.setPixelRatio(1);ren.setSize(gr,gr,false);ren.shadowMap.enabled=false;ren.render(z,c);const k=document.createElement('canvas');k.width=k.height=gr;k.getContext('2d').drawImage(ren.domElement,0,0);return k.toDataURL()};
 for(const h of['haus1','haus2','haus3','haus4','holz','fischer','korn','baecker','weber','schaf','wein','beet','linde','brunnen','turm0','turm1','turm2','turm3','turm4'])O['b_'+h]=R(h,B.HAUS[h],216,h[0]==='t'?{h:.2,eng:.86}:{scholle:1,eng:.8,h:.52});O.b_lager=R('lager',B.HAUS.lager,216,{scholle:1,eng:.8,h:.5});for(const w in B.WARE)O[w]=R(w==='gold'?'mz':'w_'+w,B.WARE[w],144,{a:.25,h:.35,eng:.86});O.schiff=R('schiff',B.schiff,176,{a:.35,h:.25,eng:.86});ren.shadowMap.enabled=true;return O}
// ---------- Start ----------
function start(cv,stand0){s=stand0;ren=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});ren.setClearColor(0x0f5f80,1);ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;sz=new T.Scene();cam=new T.PerspectiveCamera(26,1,40,1200);
 ren.setClearAlpha(0);const zb=zeichen();ren.setClearColor(0x0f6f92,1);
 sz.add(new T.HemisphereLight(0xeaf4ff,0x9a8c62,1.75));ren.shadowMap.autoUpdate=false;so=new T.DirectionalLight(0xffe2b4,2.5);so.castShadow=true;so.shadow.mapSize.set(2048,2048);so.shadow.bias=-.0008;so.shadow.normalBias=.5;sz.add(so,so.target);
 meer();I.forEach(boden);natur();I.forEach((q,i)=>kontor(i));stand();s.inseln.forEach((q,i)=>{if(nebel[i]&&q.da)nebel[i].auf=1});return zb}
let gehoben=null;const heb=b=>{if(gehoben===b)return;const z=q=>{const o=q&&haus.get(q.id);if(o)o.g.visible=q!==b};const alt=gehoben;gehoben=b;z(alt);z(b)};
const welt={heb,schiebe,lupe,zeige,start,stand,bild,masse,passe,pr,inselAn,geist,treffer,konfetti,wolkeAuf,hoehe,wx,wz,haus,kontore,schiffe,rand:o=>Object.assign(rand,o),get lagerOrt(){return lh.position},setze(n){lagerAlt='';bummel=[];for(const o of[...haus.values()])reisse(o);sig.length=0;for(const k in kam)delete kam[k];for(const w of wald){w.k=1;w.fall=w.stoss=w.warte=w.liegt=0}schiffe.forEach(o=>o&&sz.remove(o.g));schiffe.length=0;nebel.forEach(q=>{if(q)q.auf=0});s=n;stand()},get blick(){return blick},get ort(){return{x:ziel.x,z:ziel.z,d:ziel.d}},set ort(o){Object.assign(ziel,o);klemm();Object.assign(ist,ziel)},get gut(){return gutP},get ren(){return ren},
 kopf(b){const o=haus.get(b.id);if(!o)return null;const h=b.k==='haus'?[0,6.5,8.5,11.5,14][b.st]:{baecker:9.5,fischer:6.5}[b.k]||7;return pr(o.g.position.x,o.y0+h,o.g.position.z)},wipp(b){const o=haus.get(b.id);if(o)o.wipp=1},
 muenze(i){const w=I[i].o.kontor;munz.push({x:wx(i,w[0])-2+Math.random()*5,y:8,z:wz(i,w[1]-.3),t:0})},turmKopf(){return tu?pr(tu.g.position.x,tu.g.position.y+tu.h,tu.g.position.z):null},get turmOrt(){return tu&&tu.g.position},mitte:(i,o)=>pr(I[i].x,6,I[i].z-(o?I[i].H*5+9:0))};
window.Welt=welt;
})();
