// Inselkontor, Bild: drei Inseln im Meer, Häuser, Wege, Leute und Schiffe. Zeigt nur, was der Kern rechnet.
(function(){
'use strict';
const T=THREE,K=Kern,B=Modelle,PI=Math.PI,Zf=K.Z,hyp=Math.hypot,kl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k,glatt=(a,b,x)=>{x=kl((x-a)/(b-a));return x*x*(3-2*x)};
const zuf=n=>{let s=n*7919%2147483647||1;return(a=1,b)=>{s=s*16807%2147483647;const r=s/2147483647;return b==null?r*a:a+r*(b-a)}};
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)},rausch=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return mix(mix(hash(i,j),hash(i+1,j),a),mix(hash(i,j+1),hash(i+1,j+1),a),b)};
let ren,sz,cam,so,cw=1,ch=1,s=null;
// ---------- Gelände ----------
const I=K.INSELN.map((q,i)=>{const H=q.karte.length,W=q.karte[0].length,land=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(K.land(i,x,y))land.push([q.x+(x-W/2+.5)*Zf,q.z+(y-H/2+.5)*Zf,K.feld(i,x,y)]);return{i,W,H,land,x:q.x,z:q.z,bx:W*5+11,bz:H*5+11}});
const wx=(i,x)=>I[i].x+(x-I[i].W/2)*Zf,wz=(i,y)=>I[i].z+(y-I[i].H/2)*Zf;
// Abstand zum Ufer: unter 0 ist Land. Runde Felder, weich verschmolzen, mit etwas Zittern
function ufer(q,x,z){let e=0;for(const l of q.land){const dx=Math.max(0,Math.abs(x-l[0])-3.2),dz=Math.max(0,Math.abs(z-l[1])-3.2);e+=Math.exp(-(hyp(dx,dz)-2.6)/1.7)}return e<1e-9?40:-1.7*Math.log(e)+(rausch(x*.17,z*.17)-.5)*2.4}
function sorte(q,x,z){let a=0,g=0,w=0,r=0;for(const l of q.land){const d=Math.max(0,1-Math.abs(x-l[0])/10)*Math.max(0,1-Math.abs(z-l[1])/10);if(!d)continue;a+=d;if(l[2]==='s')g+=d;else if(l[2]==='w')w+=d;else if(l[2]==='r')r+=d}return a?{s:g/a,w:w/a,r:r/a,a:a-g}:{s:1,w:0,r:0,a:0}}
const hoch=(q,x,z)=>{const u=ufer(q,x,z);return u>0?-u*.42:1.7*glatt(0,4.2,-u)},hoehe=(i,x,z)=>hoch(I[i],x,z);
// Boden malen: 8 Bildpunkte je Einheit, grob gerechnet und fein überstrichelt
const PX=8;
function male(q){const w=q.bx*2,h=q.bz*2,g=2.5,A=document.createElement('canvas'),kw=A.width=w*g|0,kh=A.height=h*g|0,ax=A.getContext('2d'),im=ax.createImageData(kw,kh),d=im.data,U=new Float32Array(kw*kh);
 const sand=[240,216,160],nass=[205,176,124],gr=[126,176,72],gr2=[160,196,84],wald=[84,140,64],fels=[160,160,112];
 for(let j=0;j<kh;j++)for(let i=0;i<kw;i++){const x=q.x-q.bx+(i+.5)/g,z=q.z-q.bz+(j+.5)/g,u=ufer(q,x,z),o=sorte(q,x,z),n=rausch(x*.22+9,z*.22),n2=rausch(x*.9,z*.9);U[j*kw+i]=u;
  let c=gr.map((v,k)=>mix(v,gr2[k],glatt(.3,.8,n)));c=c.map((v,k)=>mix(v,wald[k],glatt(.35,.8,o.w)*.75));c=c.map((v,k)=>mix(v,fels[k],glatt(.4,.8,o.r)*.7));
  const st=1-glatt(.4,.56,o.a+(n2-.5)*.28+(n-.5)*.1);c=c.map((v,k)=>mix(v,sand[k],kl(st)));c=c.map((v,k)=>mix(v,nass[k],glatt(-.9,.4,u)));const l=.95+n2*.09;const p=(j*kw+i)*4;d[p]=c[0]*l;d[p+1]=c[1]*l;d[p+2]=c[2]*l;d[p+3]=255}
 ax.putImageData(im,0,0);const G=document.createElement('canvas');G.width=w*PX;G.height=h*PX;const c=G.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(A,0,0,G.width,G.height);
 const Z=zuf(q.i+3),N=w*h*2.6|0;for(let k=0;k<N;k++){const x=Z(w),z=Z(h),u=U[Math.min(kh-1,z*g|0)*kw+Math.min(kw-1,x*g|0)];if(u>-.4)continue;const o=sorte(q,q.x-q.bx+x,q.z-q.bz+z),sa=o.a<.5,X=x*PX,Y=z*PX;
  if(sa){c.fillStyle=Z()<.5?'rgba(255,240,200,.35)':'rgba(160,120,70,.22)';c.beginPath();c.ellipse(X,Y,Z(1,3.4),Z(.8,2),0,0,7);c.fill()}
  else{c.strokeStyle=Z()<.5?'rgba(196,222,104,.38)':'rgba(52,104,40,.28)';c.lineWidth=Z(1,2.2);const l=Z(3,8),r=Z(-3,3);c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X+r*.3,Y-l*.6,X+r,Y-l);c.stroke()}}
 return G}
const spurMat=[];
function boden(q){const g=new T.PlaneGeometry(q.bx*2,q.bz*2,Math.round(q.bx*1.15),Math.round(q.bz*1.15)).rotateX(-PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,hoch(q,p.getX(i)+q.x,p.getZ(i)+q.z));g.computeVertexNormals();
 q.grund=male(q);q.bild=document.createElement('canvas');q.bild.width=q.grund.width;q.bild.height=q.grund.height;q.tex=new T.CanvasTexture(q.bild);q.tex.colorSpace=T.SRGBColorSpace;q.tex.anisotropy=4;q.tex.generateMipmaps=false;q.tex.minFilter=T.LinearFilter;const m=new T.Mesh(g,new T.MeshLambertMaterial({map:q.tex}));m.position.set(q.x,0,q.z);m.receiveShadow=true;q.netz=m;sz.add(m)}
// Trampelpfade werden mit den Häusern breiter, Äcker bekommen Furchen
function pfade(i){const q=I[i],c=q.bild.getContext('2d'),X=x=>x*Zf*PX+(q.bx-q.W*5)*PX,Y=y=>y*Zf*PX+(q.bz-q.H*5)*PX;c.drawImage(q.grund,0,0);const n=new Map(),L=[];
 for(const b of s.inseln[i].b){if(b.f)for(const[x,y]of b.f){const x0=X(x)+4,y0=Y(y)+4,g=Zf*PX-8;c.fillStyle=b.k==='schaf'?'rgba(150,196,84,.6)':b.k==='wein'?'rgba(150,104,66,.75)':'rgba(140,96,54,.9)';c.beginPath();c.roundRect(x0,y0,g,g,12);c.fill();if(b.k==='korn'){c.strokeStyle='rgba(98,62,32,.55)';c.lineWidth=3;for(let k=1;k<7;k++){c.beginPath();c.moveTo(x0+k*g/7,y0+5);c.lineTo(x0+k*g/7,y0+g-5);c.stroke()}}}
  const p=K.pfad(i,b.x,b.y);for(let k=1;k<p.length;k++){const a=p[k-1],e=p[k],id=[...a,...e].join();if(!n.has(id)){n.set(id,0);L.push([a,e,id])}n.set(id,n.get(id)+(b.k==='haus'?1+b.st*.5:1))}}
 for(const[f,dz]of[['rgba(150,112,66,.55)',3.5],['#d9bd86',0]]){c.strokeStyle=f;c.lineCap='round';for(const[a,e,id]of L){c.lineWidth=PX*(1+Math.min(1.5,n.get(id)*.16))+dz*2;c.beginPath();c.moveTo(X(a[0]),Y(a[1]));c.lineTo(X(e[0]),Y(e[1]));c.stroke()}}
 // viel begangene Wege werden gepflastert
 const Z=zuf(5);for(const[a,e,id]of L){const v=n.get(id);if(v<5)continue;const l=hyp(e[0]-a[0],e[1]-a[1]),m=Math.round(l*Zf*1.6),br=1+Math.min(1.5,v*.16);for(let k=0;k<m;k++)for(let r=-1;r<=1;r++){const t=(k+.5+(r&1)*.4)/m,qx=(e[1]-a[1])/l,qy=(e[0]-a[0])/l,o=r*br*PX*.3,h=Z(168,206)|0;c.fillStyle=`rgb(${h},${h-10},${h-32})`;c.beginPath();c.ellipse(X(mix(a[0],e[0],t))+qx*o+Z(-.7,.7),Y(mix(a[1],e[1],t))+qy*o+Z(-.7,.7),2.5,2.2,0,0,7);c.fill()}}q.tex.needsUpdate=true}
// ---------- Meer ----------
let meerU;function meer(){const x0=-150,z0=-270,w=300,h=400,g=1/1.6,kw=w*g|0,kh=h*g|0,d=new Uint8Array(kw*kh*4);for(let j=0;j<kh;j++)for(let i=0;i<kw;i++){const x=x0+(i+.5)/g,z=z0+(j+.5)/g;let u=40;for(const q of I)if(Math.abs(x-q.x)<q.bx+22&&Math.abs(z-q.z)<q.bz+22)u=Math.min(u,ufer(q,x,z));const v=kl((u+4)/28)*255,p=(j*kw+i)*4;d[p]=d[p+1]=d[p+2]=v;d[p+3]=255}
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
const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),V=new T.Vector3(),S=new T.Vector3(),FA=new T.Color(),NULL=new T.Matrix4().makeScale(0,0,0);
function viele(name,f,n,o={}){const q=B.hol(name,f),m=new T.InstancedMesh(q.k,o.mat||B.MAT,n);m.frustumCulled=false;m.castShadow=o.schatten!==0;m.receiveShadow=!!o.empf;m.count=0;sz.add(m);return{m,n:0,setz(k,x,y,z,r=0,g=1,gy=g,rx=0,rz=0){M.compose(V.set(x,y,z),Q.setFromEuler(E.set(rx,r,rz,'YXZ')),S.set(g,gy,g));m.setMatrixAt(k,M)},los(){this.n=0},mehr(...a){if(this.n<n)this.setz(this.n++,...a)},farbe(k,c){m.setColorAt(k,FA.set(c))},fertig(k){m.count=k==null?this.n:k;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}}}
let tan,laub,stu,busch,blume,schafe,fisch,kleid,rest,puff,wolk,last={},muenz;
const wald=[];
function natur(){let n=0;I.forEach((q,i)=>{const Z=zuf(i*31+5);q.felder={};K.INSELN[i].karte.forEach((r,y)=>[...r].forEach((f,x)=>{const X=wx(i,x+.5),Y=wz(i,y+.5);if(f==='w'){const l=[];for(const[a,b]of[[-2.6,-2.5],[2.2,-2.7],[-.2,.1],[-2.8,2.4],[2.7,2.2],[.3,-3.6]]){const px=X+a+Z(-.7,.7),pz=Y+b+Z(-.7,.7);l.push({x:px,z:pz,y:hoehe(i,px,pz),r:Z(6),g:Z(.82,1.12),art:Z()<.55?0:1,k:1,fall:0})}wald.push({i,x,y,l})}
  else if(f==='r'){const g=B.netz('fels',B.NATUR.fels);g.position.set(X,1,Y);g.rotation.y=Z(6);g.scale.setScalar(Z(1,1.25));sz.add(g)}}))});
 tan=viele('tanne',B.NATUR.tanne,140);laub=viele('laub',B.NATUR.laub,140);stu=viele('stumpf',B.NATUR.stumpf,140,{schatten:0});busch=viele('busch',B.NATUR.busch,90);blume=viele('blume',B.NATUR.blume,90,{schatten:0});schafe=viele('lamm',B.NATUR.lamm,60);fisch=viele('fischlein',B.NATUR.fischlein,40,{schatten:0});kleid=viele('kleid',B.LEUTE.kleid,90);rest=viele('rest',B.LEUTE.rest,90);puff=viele('puff',B.NATUR.puff,160,{schatten:0});muenz=viele('mz',B.WARE.gold,20);for(const w in B.WARE)if(w!=='gold'&&w!=='leute')last[w]=viele('w_'+w,B.WARE[w],40);
 wolk=viele('wolke',B.NATUR.wolke,64,{schatten:0,mat:new T.MeshLambertMaterial({vertexColors:true,emissive:0x8a94a8})})}
let geistZelle='';function baeume(){tan.los();laub.los();stu.los();for(const w of wald){if(K.hier(s,w.i,w.x,w.y)||geistZelle===w.i+'_'+w.x+'_'+w.y)continue;for(const b of w.l){if(b.k>.02)(b.art?laub:tan).mehr(b.x,b.y-.1,b.z,b.r,b.g*b.k,b.g*b.k,b.fall*1.5);if(b.k<.6)stu.mehr(b.x,b.y,b.z,b.r,1)}}tan.fertig();laub.fertig();stu.fertig()}
// Büsche und Blumen nur auf freier Wiese
function zierde(){busch.los();blume.los();I.forEach((q,i)=>{const Z=zuf(i*77+9);K.INSELN[i].karte.forEach((r,y)=>[...r].forEach((f,x)=>{for(let k=0;k<2;k++){const a=Z(-3.6,3.6),b=Z(-3.6,3.6),g=Z(.7,1.1),art=Z();if(f!=='g'||K.hier(s,i,x,y)||K.besitzer(s,i,x,y))continue;const X=wx(i,x+.5)+a,Y=wz(i,y+.5)+b;(art<.35?busch:blume).mehr(X,hoehe(i,X,Y),Y,a,g)}}))});busch.fertig();blume.fertig()}
// ---------- Gebäude ----------
const haus=new Map(),kontore=[],schiffe=[];let fahnen=[];
const name=b=>b.k==='haus'?'haus'+b.st:b.k;
function baue(i,b){const g=new T.Group(),q=I[i],X=wx(i,b.x+.5),Y=wz(i,b.y+.5),n=name(b);g.position.set(X,b.k==='fischer'?Math.max(.4,hoehe(i,X,Y)-.5):hoehe(i,X,Y)-.05,Y);const k=B.netz(n,B.HAUS[n]);g.add(k);if(b.k==='baecker'){const f=B.netz('fluegel',B.HAUS.fluegel);f.position.set(0,6.3,1.35);k.add(f);g.userData.fl=f}
 if(b.k==='haus')k.rotation.y=[0,.08,-.1,.05][b.id%4];const ge=B.netz('baustelle',B.NATUR.baustelle);g.add(ge);const o={g,k,ge,n,x:b.x,y:b.y,i,b,wipp:0,felder:[],pf:K.pfad(i,b.x,b.y).map(p=>[wx(i,p[0]),wz(i,p[1])]),y0:g.position.y};o.pl=laengen(o.pf);
 for(const[x,y]of b.f||[]){const fx=wx(i,x+.5),fz=wz(i,y+.5),F=new T.Group();F.position.set(fx,hoehe(i,fx,fz)-.1,fz);if(b.k==='korn'){const w=B.netz('weizen',B.NATUR.weizen);F.add(w);F.userData.w=w}if(b.k==='wein'){F.add(B.netz('reben',B.NATUR.reben));const w=B.netz('trauben',B.NATUR.trauben);F.add(w);F.userData.t=w}sz.add(F);o.felder.push(F)}
 sz.add(g);haus.set(b.id,o);return o}
const laengen=p=>{const l=[0];for(let k=1;k<p.length;k++)l.push(l[k-1]+hyp(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1]));return l};
const weg=(p,l,t)=>{const d=kl(t)*l[l.length-1];let k=1;while(k<l.length-1&&l[k]<d)k++;const f=(d-l[k-1])/Math.max(.01,l[k]-l[k-1]),a=p[k-1],b=p[k];return[mix(a[0],b[0],f),mix(a[1],b[1],f),Math.atan2(b[0]-a[0],b[1]-a[1])]};
function reisse(o){sz.remove(o.g);o.felder.forEach(f=>sz.remove(f));haus.delete(o.b.id)}
// Stand neu aufbauen: nur was sich geändert hat
function stand(){s.inseln.forEach((q,i)=>{for(const b of q.b){const o=haus.get(b.id);if(o&&(o.x!==b.x||o.y!==b.y||o.n!==name(b))){reisse(o);const n=baue(i,b);n.wipp=1;n.da=o.n!==name(b)}else if(!o)baue(i,b);else o.b=b}});I.forEach((q,i)=>pfade(i));baeume();zierde();sonne()}
function kontor(i){const w=K.WEG[i],g=B.netz('kontor',B.HAUS.kontor);g.position.set(wx(i,w.kx+1),0,wz(i,w.ky+.5));const f=B.netz('fahne',B.HAUS.fahne);f.position.set(8.5,8.9,-1.6);g.add(f);fahnen.push(f);sz.add(g);kontore[i]=g;return g}
// ---------- Schiffe: Liegeplätze und Fahrwasser ----------
const liege=(i,n=0)=>[wx(i,K.WEG[i].kx+1)+(i?-1:-1)+[8.5,-10.5,22,-24][n%4]*(i?1:1),wz(i,K.WEG[i].ky)+(i?19.5:20)+(n>1?7:0)];
const ROUTE={1:[[-26,54],[-43,30],[-47,-10],[-46,-44]],2:[[26,54],[44,30],[50,-18],[50,-60]]};
const kurven={};function kurve(i,n){const k=i+'_'+n;if(kurven[k])return kurven[k];const p=[liege(0,n),...ROUTE[i],liege(i,n)],P=[];const at=j=>p[kl(j,0,p.length-1)];for(let j=0;j<p.length-1;j++)for(let q=0;q<12;q++){const t=q/12,a=at(j-1),b=at(j),c=at(j+1),d=at(j+2),f=e=>.5*(2*b[e]+(c[e]-a[e])*t+(2*a[e]-5*b[e]+4*c[e]-d[e])*t*t+(3*b[e]-a[e]-3*c[e]+d[e])*t*t*t);P.push([f(0),f(1)])}P.push(p[p.length-1]);return kurven[k]={p:P,l:laengen(P)}}
function boot(k){const g=new T.Group(),r=B.netz('schiff',B.schiff);r.rotation.y=-PI/2;g.add(r);g.scale.setScalar(1.12);const f=B.netz('fahne',B.HAUS.fahne);f.position.set(0,12.6,-.4);f.scale.setScalar(.6);f.rotation.y=PI/2;g.add(f);sz.add(g);schiffe[k]={g,x:0,z:0,r:PI/2,sp:0};return schiffe[k]}
// ---------- Wolken über Unbekanntem ----------
const nebel=[null,1,2].map(i=>i?{i,auf:0,w:Array.from({length:20},(_,k)=>{const Z=zuf(k*13+i*7+1),a=k*2.4,r=Math.sqrt((k+.5)/20);return{x:Math.cos(a)*r*36,z:Math.sin(a)*r*30+4,y:Z(5,11),g:Z(1.1,1.8),r:Z(6),t:Z(6)}})}:null);
// ---------- Kamera ----------
const AZ=.17,NEIG=.93,ziel={x:0,z:0,d:200},ist={x:0,z:0,d:200};const basis={x:0,z:0,d:200};let rand={o:150,u:150},blick=0,gleich=true;
const dir=new T.Vector3(Math.sin(AZ)*Math.cos(NEIG),Math.sin(NEIG),Math.cos(AZ)*Math.cos(NEIG));
const punkte=v=>{const r=[],q=i=>{const w=I[i].W*5+(v==='karte'?8:-1),h=I[i].H*5;r.push([I[i].x-w,I[i].z-h],[I[i].x+w,I[i].z-h],[I[i].x-w,I[i].z+h],[I[i].x+w,I[i].z+h]);if(v==='karte')r.push([wx(i,K.WEG[i].kx+1),I[i].z+h+17])};if(v==='karte'){q(0);q(1);q(2)}else q(v);return r};
function stelle(o){cam.position.set(o.x+dir.x*o.d,dir.y*o.d,o.z+dir.z*o.d);cam.lookAt(o.x,0,o.z);cam.near=o.d*.3;cam.far=o.d*3.4;cam.updateProjectionMatrix();cam.updateMatrixWorld()}
function passe(v,sofort){blick=v;const P=punkte(v),o={x:0,z:0,d:220};P.forEach(p=>{o.x+=p[0]/P.length;o.z+=p[1]/P.length});const T0=rand.o,T1=ch-(v==='karte'?rand.uk||rand.u:rand.u),L0=6,L1=cw-6;for(let k=0;k<26;k++){stelle(o);let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of P){const q=pr(p[0],1,p[1]);a=Math.min(a,q[0]);b=Math.max(b,q[0]);c=Math.min(c,q[1]);d=Math.max(d,q[1])}const f=Math.max((b-a)/(L1-L0),(d-c)/(T1-T0));const je=2*o.d*Math.tan(cam.fov*PI/360)/ch,mx=((a+b)/2-(L0+L1)/2)*je,my=((c+d)/2-(T0+T1)/2)*je/Math.sin(NEIG);o.x+=Math.cos(AZ)*mx+Math.sin(AZ)*my;o.z+=-Math.sin(AZ)*mx+Math.cos(AZ)*my;o.d*=1+(f-1)*.8}Object.assign(ziel,o);Object.assign(basis,o);if(sofort)Object.assign(ist,o);stelle(ist);sonne()}
const TV=new T.Vector3(),pr=(x,y,z)=>{TV.set(x,y,z).project(cam);return[(TV.x+1)/2*cw,(1-TV.y)/2*ch]};
// Schieben und Zoomen mit den Fingern, in Grenzen
const klemm=()=>{const q=I[blick]||{x:0,z:-40},f=basis.d/ziel.d,g=22+26*Math.max(0,f-1);ziel.x=kl(ziel.x,basis.x-g,basis.x+g);ziel.z=kl(ziel.z,basis.z-g*1.3,basis.z+g*1.3);ist.x=ziel.x;ist.z=ziel.z;ist.d=ziel.d;stelle(ist)};
function schiebe(dx,dy){const je=2*ziel.d*Math.tan(cam.fov*PI/360)/ch,mx=-dx*je,my=-dy*je/Math.sin(NEIG);ziel.x+=Math.cos(AZ)*mx+Math.sin(AZ)*my;ziel.z+=-Math.sin(AZ)*mx+Math.cos(AZ)*my;klemm()}
function lupe(f){ziel.d=kl(ziel.d/f,basis.d*.5,basis.d*1.25);klemm()}
function sonne(){if(!so)return;const r=blick==='karte'?150:54,q=blick==='karte'?{x:0,z:-70}:I[blick];so.target.position.set(q.x,0,q.z);so.position.set(q.x-90,150,q.z+38);const c=so.shadow.camera;c.left=-r;c.right=r;c.top=r;c.bottom=-r;c.near=20;c.far=blick==='karte'?420:300;c.updateProjectionMatrix()}
function masse(){cw=innerWidth;ch=innerHeight;ren.setPixelRatio(window.Perf&&Perf.dpr?Perf.dpr(2.2):Math.min(2,devicePixelRatio));ren.setSize(cw,ch,false);cam.aspect=cw/ch;passe(blick,true)}
// Bildpunkt auf Feld
const strahl=new T.Raycaster(),eb=new T.Plane(new T.Vector3(0,1,0),-1.5);
function treffer(px,py){strahl.setFromCamera(new T.Vector2(px/cw*2-1,1-py/ch*2),cam);const p=strahl.ray.intersectPlane(eb,V.set(0,0,0));return p?[p.x,p.z]:null}
function feldAn(px,py,i){const p=treffer(px,py);return p?[Math.floor((p[0]-I[i].x)/Zf+I[i].W/2),Math.floor((p[1]-I[i].z)/Zf+I[i].H/2)]:null}
const inselAn=(px,py)=>{const p=treffer(px,py);if(!p)return-1;let b=-1,d=1e9;I.forEach((q,i)=>{const e=hyp((p[0]-q.x)/(q.bx+6),(p[1]-q.z)/(q.bz+10));if(e<1.15&&e<d){d=e;b=i}});return b};
// ---------- Kleine Wirkungen ----------
const staub=[],munz=[];const wolkeAuf=(x,y,z,n=10,g=1,f=0xf5e6c8)=>{for(let k=0;k<n;k++){const a=Math.random()*6.3,v=2+Math.random()*7;staub.push({x,y,z,vx:Math.cos(a)*v,vz:Math.sin(a)*v,vy:2+Math.random()*4,t:0,l:.5+Math.random()*.5,g:g*(.7+Math.random()*.8),f})}};
const KON=[0xffc93c,0xe2503f,0x4fa3c7,0x7fbf5a,0xfff4de];const konfetti=(x,y,z,n=26)=>{for(let k=0;k<n;k++){const a=Math.random()*6.3,v=3+Math.random()*11;staub.push({x,y,z,vx:Math.cos(a)*v,vz:Math.sin(a)*v,vy:14+Math.random()*14,t:0,l:1.2+Math.random()*.8,g:.42,f:KON[k%5],s:1})}};
// Das Gebäude am Finger: Vorschau in echter Größe, darunter die Fläche, die es braucht (grün geht, rot geht nicht)
let gei=null;const flaeche=[];function geist(o){const n=o?name(o):'';if(gei&&gei.n!==n){sz.remove(gei.g);gei=null}
 if(!flaeche.length)for(let k=0;k<3;k++){const m=new T.Mesh(new T.PlaneGeometry(Zf-.5,Zf-.5).rotateX(-PI/2),new T.MeshBasicMaterial({transparent:true,opacity:.5,depthWrite:false}));sz.add(m);flaeche.push(m)}
 flaeche.forEach(m=>m.visible=false);const alt=geistZelle;geistZelle=o&&o.ok?o.i+'_'+o.x+'_'+o.y:'';if(alt!==geistZelle)baeume();if(!o)return;
 if(!gei){const g=new T.Group();g.add(B.netz(n,B.HAUS[n]));if(o.k==='baecker'){const f=B.netz('fluegel',B.HAUS.fluegel);f.position.set(0,6.3,1.35);g.add(f)}sz.add(g);gei={g,n}}
 const X=o.ok?wx(o.i,o.x+.5):o.X,Y=o.ok?wz(o.i,o.y+.5):o.Z,h=Math.max(.2,hoehe(o.i,X,Y)),p=gei.g.position;if(o.ok&&gei.war){p.x=mix(p.x,X,.4);p.z=mix(p.z,Y,.4)}else{p.x=X;p.z=Y}gei.war=1;p.y=h+1.6+Math.sin(zeit*5)*.35;
 const leg=(m,x,z,f)=>{m.visible=true;m.material.color.setHex(f);m.position.set(x,Math.max(.2,hoehe(o.i,x,z))+.35,z)};leg(flaeche[0],X,Y,o.ok?0x8cff5a:0xe03a22);if(o.ok)(o.f||[]).forEach((q,k)=>flaeche[k+1]&&leg(flaeche[k+1],wx(o.i,q[0]+.5),wz(o.i,q[1]+.5),0xffd84a))}
// ---------- Jedes Bild ----------
let zeit=0,nr=0;const KL=[0x3f77a8,0xc4503c,0x6f9c4a,0xd99a34,0x7a5aa0,0x3f8f86,0xf0e2c4,0xa9506e];
function person(k,x,y,z,r,t,c,g=1){const h=Math.abs(Math.sin(t*9))*.32;kleid.setz(k,x,y+h,z,r,g,g,0,Math.sin(t*9)*.07);rest.setz(k,x,y+h,z,r,g,g,0,Math.sin(t*9)*.07);kleid.farbe(k,c);return h}
function bild(dt){zeit+=dt;nr++;meerU.t.value=zeit;const e=gleich?1-Math.exp(-dt*4.2):1;for(const k of['x','z','d'])ist[k]=mix(ist[k],ziel[k],e);stelle(ist);
 // Gebäude
 let np=0,ns=0,rauch=nr%14===0;for(const w in last)last[w].los();
 for(const o of haus.values()){const b=o.b,i=o.i;if(o.wipp>0)o.wipp=Math.max(0,o.wipp-dt*1.9);const baut=b.ph==='bau';o.ge.visible=baut&&b.p<.8;const h=baut?glatt(0,1,b.p)*.999+.001:1;const el=o.wipp>0?Math.sin(o.wipp*13)*o.wipp*.16:0,fl=b.flott>0?Math.sin(zeit*22)*.018:0;o.k.scale.set((1-el*.5)*(baut?.96:1),(1+el+fl)*h,(1-el*.5)*(baut?.96:1));if(baut&&nr%7===0)wolkeAuf(o.g.position.x+(Math.random()-.5)*6,o.y0+1,o.g.position.z+2,1,.8);
  if(o.g.userData.fl)o.g.userData.fl.rotation.z-=dt*(b.ph==='arbeit'?2.6:.25)*(b.flott>0?2:1);
  if(rauch&&!baut&&i===blick&&(b.k==='haus'&&b.st>1||b.ph==='arbeit'&&b.k!=='fischer')&&hash(b.id,nr)<.45)staub.push({x:o.g.position.x+(b.k==='haus'?1.6:-1.4),y:o.y0+(b.st===3?11:8),z:o.g.position.z-2,vx:1.2,vz:-.4,vy:2.6,t:0,l:1.9,g:.75,f:0xf2f0ea,r:1});
  const reif=b.ph==='arbeit'?b.p:b.ph==='hin'?.15*(1-b.p):0;for(const f of o.felder){if(f.userData.w)f.userData.w.scale.y=baut?.1:.22+.85*reif;if(f.userData.t)f.userData.t.scale.setScalar(baut?.01:.02+reif)}
  if(b.k==='schaf'&&!baut)b.f.forEach((_,j)=>{const F=o.felder[j].position;for(let q=0;q<3;q++){const a=zeit*.16+q*2.1+b.id+j,x=F.x+Math.sin(a*1.3+q)*2.9,z=F.z+Math.cos(a+q*1.7)*2.9,r=Math.atan2(Math.cos(a*1.3+q)*1.3,-Math.sin(a+q*1.7));schafe.setz(ns++,x,hoehe(i,F.x,F.z),z,r,.92+.25*reif)}});
  if(baut)continue;
  // Wer hier wohnt oder arbeitet, ist unterwegs
  const c=KL[b.id%8],t=zeit+b.id,L=o.pl[o.pl.length-1];let p=null,la=null;
  if(b.ph==='hin'||b.ph==='rueck'||b.ph==='einzug'){p=weg(o.pf,o.pl,b.ph==='hin'?b.p:1-b.p);if(b.ph!=='hin')p[2]+=PI;const sx=Math.cos(p[2])*-.8,sz2=Math.sin(p[2])*.8;p[0]+=sx;p[1]+=sz2;la=b.last;
   const y=hoehe(i,p[0],p[1]),H=person(np++,p[0],y,p[1],p[2],t,c);if(la&&last[la])last[la].mehr(p[0],y+H+3.3,p[1],p[2]+PI/2,.62);if(b.ph==='einzug'){const y2=hoehe(i,p[0]+1.4,p[1]+1);person(np++,p[0]+1.4,y2,p[1]+1,p[2],t+.4,KL[(b.id+3)%8],.75)}
   if(b.k==='haus'&&b.st>2){const v=weg(o.pf,o.pl,kl((b.ph==='hin'?b.p:1-b.p)-5/L));if(b.ph!=='hin')v[2]+=PI;person(np++,v[0]+Math.cos(v[2])*.8,hoehe(i,v[0],v[1]),v[1]-Math.sin(v[2])*.8,v[2],t+.7,KL[(b.id+5)%8],b.st>3?1:.75)}}
  else if(b.ph==='arbeit'||b.ph==='warte'){const n=B.WARE?b.k:'',F=o.felder[Math.floor(zeit/3)%Math.max(1,o.felder.length)];let x=o.g.position.x+1.8,z=o.g.position.z+3.4,r=.4;if(b.ph==='arbeit'&&F&&b.k!=='schaf'){x=F.position.x+Math.sin(zeit*.9)*3;z=F.position.z+3.9;r=PI/2*Math.sign(Math.cos(zeit*.9))}else if(b.k==='holz'&&o.baum){x=o.baum.x+1.5;z=o.baum.z+.9;r=-1.9}
   person(np++,x,b.k==='fischer'?o.y0+1:hoehe(i,x,z),z,r,b.ph==='warte'?t*.0+PI:t*(b.flott>0?1.6:.8),c)}
  // Der Holzfäller fällt wirklich einen Baum
  if(b.k==='holz'){if(b.ph==='arbeit'){if(!o.baum){const l=wald.filter(w=>w.i===i&&Math.abs(w.x-b.x)<=1&&Math.abs(w.y-b.y)<=1&&!K.hier(s,i,w.x,w.y)).flatMap(w=>w.l).filter(q=>q.k>.8);o.baum=l.length?l[Math.random()*l.length|0]:null}if(o.baum&&b.p>.72){o.baum.fall=glatt(.72,1,b.p);o.dreck=1}}else if(o.baum){wolkeAuf(o.baum.x,o.baum.y+1,o.baum.z+3,4,.7);o.baum.k=0;o.baum.fall=0;o.baum=null}}}
 kleid.fertig(np);rest.fertig(np);schafe.fertig(ns);for(const w in last)last[w].fertig();
 let wuchs=false;for(const w of wald)for(const b of w.l)if(b.k<1){b.k=Math.min(1,b.k+dt/14);wuchs=true}else if(b.fall)wuchs=true;if(wuchs&&nr%2===0)baeume();
 // Fischschwärme
 let nf=0;I.forEach((q,i)=>K.INSELN[i].karte.forEach((r,y)=>[...r].forEach((f,x)=>{if(f!=='~')return;const X=wx(i,x+.5),Y=wz(i,y+.5);for(let k=0;k<6;k++){const a=zeit*.7+k*1.05,g=2.2+k%3*.7,spr=k===0?Math.max(0,Math.sin(zeit*.9+x+y)-.86)*16:0;fisch.setz(nf++,X+Math.cos(a)*g,.15+spr,Y+Math.sin(a)*g,-a,1.35,1.35,spr?-.7:0)}})));fisch.fertig(nf);
 // Schiffe
 s.schiffe.forEach((c,k)=>{const o=schiffe[k]||boot(k);let x,z,r,f=0;if(c.ph==='hafen'){[x,z]=liege(0,k);r=PI/2}else if(c.ph==='laden'){[x,z]=liege(c.i,k);r=PI/2}else{const q=kurve(c.i,k),t=glatt(0,1,c.p)*.6+c.p*.4,w=weg(q.p,q.l,c.ph==='hin'?t:1-t);x=w[0];z=w[1];r=w[2]+(c.ph==='hin'?0:PI);f=1}
  let d=(r-o.r+PI*5)%(PI*2)-PI;if(!o.g.userData.an){o.r=r;o.g.userData.an=1}else o.r+=d*(1-Math.exp(-dt*3.5));o.x=x;o.z=z;o.g.position.set(x,.1+Math.sin(zeit*1.6+k)*.22,z);o.g.rotation.set(Math.sin(zeit*1.3+k)*.03,o.r,Math.sin(zeit*1.1+k)*.05+kl(d,-.4,.4)*.2,'YXZ');if(f&&nr%5===0)staub.push({x:x-Math.sin(o.r)*6+(Math.random()-.5)*2,y:.1,z:z-Math.cos(o.r)*6,vx:0,vz:0,vy:0,t:0,l:1.7,g:.8,f:0xa9dfe4,w:1})});
 for(const f of fahnen)f.rotation.y=Math.sin(zeit*2.1)*.22;
 // Wolken
 let nw=0;for(const q of nebel)if(q){if(s.inseln[q.i].da)q.auf=Math.min(1,q.auf+dt/2.6);if(q.auf>=1)continue;for(const w of q.w){const a=glatt(0,1,q.auf),l=hyp(w.x,w.z)||1;wolk.setz(nw++,I[q.i].x+w.x*(1+a*1.6)+Math.sin(zeit*.25+w.t)*1.6,w.y+Math.sin(zeit*.5+w.t)*.6+a*8,I[q.i].z+w.z*(1+a*1.6),w.r,w.g*(1-a),w.g*.62*(1-a))}}wolk.fertig(nw);
 // Treibgut
 if(s.gut&&blick!=='karte'){const g=gutNetz(s.gut.art),q=I[blick],t=s.gut.p,X=mix(q.x-q.bx*.95,q.x+q.bx*.95,t),Zz=q.z-q.H*5-7-Math.sin(t*PI)*2;g.visible=true;g.position.set(X,.35+Math.sin(zeit*2)*.3,Zz);g.rotation.set(Math.sin(zeit*1.7)*.16,zeit*.35,Math.cos(zeit*1.4)*.16);gutP=[X,1.5,Zz]}else gutP=null;for(const k in gn)if(!s.gut||blick==='karte'||s.gut.art!==k)gn[k].visible=false;
 // Staub, Rauch, Gischt, Münzen
 let nd=0;for(let k=staub.length-1;k>=0;k--){const p=staub[k];p.t+=dt;if(p.t>=p.l||nd>=160){staub.splice(k,1);continue}const q=p.t/p.l;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.s)p.vy-=26*dt;else if(!p.r&&!p.w)p.vy-=6*dt;const g=p.g*(p.s?1-q*.4:p.w?(.6+q*1.6):Math.sin(PI*kl(q*.86+.14)));puff.setz(nd,p.x,p.y,p.z,0,g,p.w?.06*(1-q):p.s?g*.5:g);puff.farbe(nd,p.f);nd++}puff.fertig(nd);
 let nm=0;for(let k=munz.length-1;k>=0;k--){const p=munz[k];p.t+=dt/1.1;if(p.t>=1){munz.splice(k,1);continue}if(nm<20)muenz.setz(nm++,p.x,p.y+glatt(0,.7,p.t)*6,p.z,AZ+p.t*7,.95*Math.min(1,p.t*7,(1-p.t)*5))}muenz.fertig(nm);
 ren.render(sz,cam)}
const gn={};let gutP=null;const gutNetz=a=>gn[a]||(gn[a]=(()=>{const g=B.netz('gut'+a,a==='holz'?B.NATUR.treibholz:B.NATUR.kiste);g.scale.setScalar(1.5);sz.add(g);return g})());
// ---------- Bildchen aus denselben Modellen ----------
function zeichen(){const O={},R=(n,f,gr,o={})=>{const z=new T.Scene();z.add(new T.HemisphereLight(0xffffff,0xb8a088,2.3));const l=new T.DirectionalLight(0xffe8c4,2.3);l.position.set(-4,7,6);z.add(l);const g=B.netz(n,f);if(n==='baecker'){const q=B.netz('fluegel',B.HAUS.fluegel);q.position.set(0,6.3,1.35);q.rotation.z=.4;g.add(q)}z.add(g);const d=new T.Vector3(1e9,1e9,1e9),e=new T.Vector3(-1e9,-1e9,-1e9);g.traverse(m=>{if(m.geometry){m.geometry.computeBoundingBox();const b=m.geometry.boundingBox;d.x=Math.min(d.x,b.min.x);d.y=Math.min(d.y,b.min.y);d.z=Math.min(d.z,b.min.z);e.x=Math.max(e.x,b.max.x);e.y=Math.max(e.y,b.max.y);e.z=Math.max(e.z,b.max.z)}});
  const c=new T.PerspectiveCamera(20,1,.5,300),m=[(d.x+e.x)/2,(d.y+e.y)/2,(d.z+e.z)/2],r=hyp(e.x-d.x,e.y-d.y,(e.z-d.z)*.7)/2*(o.eng||.92),q=r/Math.sin(10*PI/180),a=o.a==null?.42:o.a,h=o.h==null?.5:o.h;c.position.set(m[0]+Math.sin(a)*Math.cos(h)*q,m[1]+Math.sin(h)*q,m[2]+Math.cos(a)*Math.cos(h)*q);c.lookAt(...m);ren.setPixelRatio(1);ren.setSize(gr,gr,false);ren.shadowMap.enabled=false;ren.render(z,c);const k=document.createElement('canvas');k.width=k.height=gr;k.getContext('2d').drawImage(ren.domElement,0,0);return k.toDataURL()};
 for(const h of['haus1','haus2','haus3','haus4','holz','fischer','korn','baecker','weber','schaf','wein'])O['b_'+h]=R(h,B.HAUS[h],176);for(const w in B.WARE)O[w]=R(w==='gold'?'mz':'w_'+w,B.WARE[w],112,{a:.25,h:.35,eng:.86});O.schiff=R('schiff',B.schiff,176,{a:.35,h:.25,eng:.86});ren.shadowMap.enabled=true;return O}
// ---------- Start ----------
function start(cv,stand0){s=stand0;ren=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});ren.setClearColor(0x0f5f80,1);ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;sz=new T.Scene();cam=new T.PerspectiveCamera(26,1,40,1200);
 ren.setClearAlpha(0);const zb=zeichen();ren.setClearColor(0x0f6f92,1);
 sz.add(new T.HemisphereLight(0xeaf4ff,0x9a8c62,1.75));so=new T.DirectionalLight(0xffe2b4,2.5);so.castShadow=true;so.shadow.mapSize.set(1536,1536);so.shadow.bias=-.0008;so.shadow.normalBias=.5;sz.add(so,so.target);
 meer();I.forEach(boden);natur();I.forEach((q,i)=>kontor(i));stand();s.inseln.forEach((q,i)=>{if(nebel[i]&&q.da)nebel[i].auf=1});return zb}
const welt={schiebe,lupe,start,stand,bild,masse,passe,pr,feldAn,inselAn,geist,treffer,konfetti,wolkeAuf,hoehe,wx,wz,haus,kontore,schiffe,rand:o=>Object.assign(rand,o),setze(n){for(const o of[...haus.values()])reisse(o);schiffe.forEach(o=>o&&sz.remove(o.g));schiffe.length=0;nebel.forEach(q=>{if(q)q.auf=0});s=n;stand()},get blick(){return blick},get gut(){return gutP},get ren(){return ren},
 kopf(b){const o=haus.get(b.id);if(!o)return null;const h=b.k==='haus'?[0,6.5,8.5,11.5,14][b.st]:{baecker:9.5,fischer:6.5}[b.k]||7;return pr(o.g.position.x,o.y0+h,o.g.position.z)},wipp(b){const o=haus.get(b.id);if(o)o.wipp=1},
 muenze(i){const w=K.WEG[i];munz.push({x:wx(i,w.kx+1)-2+Math.random()*5,y:8,z:wz(i,w.ky+.2),t:0})},mitte:(i,o)=>pr(I[i].x,6,I[i].z-(o?I[i].H*5+9:0))};
window.Welt=welt;
})();
