// Perlenpfad in 3D: Bahn, Glasperlen, Schildkröte, Muscheln und zehn Schauplätze.
// Maße wie im Spiel: x = 0…400, z = 0…640 (das y des Spiels), y = Höhe. Die Perlenmitte liegt auf y = 0.
// Die Kamera schaut senkrecht nach unten, steht aber weiter vorn (verschobene Linse). Dadurch sieht man alles schräg von vorn,
// und die Ebene y = 0 bleibt trotzdem genau deckungsgleich mit dem Spielfeld aus perlen.html.
(function(){
'use strict';
const T=THREE,PI=Math.PI,GM=GolfModelle,zeit=GM.zeit,BR=12,HOCH=900,VOR=330;
const wuerfel=s=>{const f=()=>(s=s*16807%2147483647)/2147483647;f.z=(a,b)=>a+(b-a)*f();f.w=l=>l[f()*l.length|0];return f};
const hex=c=>new T.Color(c),sst=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};

// ---------- Schauplätze ----------
// art: Boden (0 Wiese, 1 Wasser, 2 Sand, 3 Schnee, 4 Nacht, 5 Lava, 6 Moos, 7 Wolken); a/b/c Bodenfarben
// r Rand, r2 Rand dunkel, f Rinnenboden, g Zierkante; p/p2 Panzer, h Haut der Schildkröte; m/m2 Muschel
// klein, mittel: [Modell, Breite, Gewicht]; gross stehen nur außen
const O=[
 {art:0,a:0x6fbf45,b:0x9bdc58,c:0x3f9440,r:0xfff1d2,r2:0xd9b27c,f:0x9b5c34,g:0xffc53a,p:0x3f9a52,p2:0x8fd35e,h:0xb7dd74,m:0xff9db8,m2:0xfff0e2,li:0xfff0d0,
  klein:[['e:tulpe',11,5],['e:margerite',12,7],['h:pilz',13,1]],mittel:[['p:busch',30,3],['p:bluehbusch',30,4],['p:fels',24,1]],gross:[['p:eiche',78,3],['p:birke',62,2],['p:kirsch',74,2]]},
 {art:1,a:0x2f9d8f,b:0x6fd6b4,c:0x1b6f78,r:0xe7d3a8,r2:0x9a7448,f:0x4b3a2c,g:0xa8d95a,p:0x2f7f5c,p2:0x9fd36a,h:0xa6d987,m:0xf7c3d8,m2:0xfffaf0,li:0xfff4d8,see:1,
  klein:[['blatt',22,9]],mittel:[['p:fels',26,3],['p:busch',28,2]],gross:[['p:weide',84,2],['p:birke',64,2],['p:busch',46,2]]},
 {art:2,a:0xf6dfa6,b:0xfff0c8,c:0xe3bd78,r:0xffffff,r2:0xa9dfe0,f:0x1f7f97,g:0xff8a6a,p:0x2aa39a,p2:0x9fe6d0,h:0x8fd9b8,m:0xff8a8a,m2:0xffe6d6,li:0xfff2d8,meer:1,
  klein:[['h:seestern',16,6],['h:muschel',14,6]],mittel:[['h:kokos',18,2],['p:fels',24,2],['h:krabbe',22,2]],gross:[['p:palme',88,5],['h:burg',62,1]]},
 {art:2,a:0xf0b266,b:0xffd08a,c:0xd08a45,r:0xffe2a8,r2:0xc07a36,f:0x176a86,g:0x2fc3c8,p:0xc06a2c,p2:0xffc65a,h:0xe0b56a,m:0x36b9c4,m2:0xe6fbf4,li:0xffe6b8,
  klein:[['p:savfels',15,4],['p:savbusch',17,3]],mittel:[['e:kaktus',22,4],['p:savfels',30,2],['e:katze',22,1]],gross:[['e:pyramide',110,3],['e:obelisk',34,3],['p:palme',80,3]]},
 {art:4,a:0x2a2668,b:0x4a3fa0,c:0x151340,r:0xc9c4ff,r2:0x5d54b0,f:0x16133f,g:0xffe27a,p:0x5a4fd0,p2:0xb7a8ff,h:0x9fb4ff,m:0xffe08a,m2:0xfff9e0,li:0xdcd8ff,nacht:1,
  klein:[['h:kristall',14,5],['stern',12,5]],mittel:[['h:kristall',26,4],['e:mondfels',30,3]],gross:[['h:kristall',52,3],['e:krater',70,2],['e:mondfels',60,2]]},
 {art:0,a:0x8ccf6a,b:0xb9e58a,c:0x5aa85a,r:0xe2493f,r2:0x9c2a2c,f:0x3f2028,g:0xffd257,p:0xd84a5a,p2:0xffb1c4,h:0xf0d7a8,m:0xffb3cf,m2:0xffffff,li:0xfff0ea,bluete:1,
  klein:[['e:margerite',11,4],['e:tulpe#16752582',11,4]],mittel:[['p:bluehbusch',30,3],['p:fels',24,2]],gross:[['p:kirsch',86,7],['p:bambus',54,3]]},
 {art:3,a:0xe6f3ff,b:0xffffff,c:0xb5d6f2,r:0xf2fbff,r2:0x86bce6,f:0x2c6ba6,g:0x7fe3ff,p:0x3a86c8,p2:0xbfeaff,h:0xa9cfe8,m:0x9fd6ff,m2:0xffffff,li:0xfff4e6,schnee:1,
  klein:[['p:schneefels',15,3],['h:kristall',13,3]],mittel:[['p:schneebusch',28,3],['p:schneefels',28,2],['h:pinguin',22,2]],gross:[['p:schneetanne',66,7],['e:iglu',64,1]]},
 {art:5,a:0x4a3436,b:0x6b4a46,c:0x2a1c22,r:0x8a6a66,r2:0x46302f,f:0x1f1215,g:0xff8a2a,p:0xb5402c,p2:0xff9a3c,h:0xd9a06a,m:0xff7a3a,m2:0xffe0a8,li:0xffd9b8,
  klein:[['p:savfels#6965336',16,5]],mittel:[['p:savfels#6965336',32,4],['h:kristall#16742960',22,3]],gross:[['p:savfels#6965336',72,5],['h:kristall#16742960',44,2],['p:palme',74,2]]},
 {art:6,a:0x1f5a4c,b:0x2f8a63,c:0x123a40,r:0x9fe6c8,r2:0x2f7f74,f:0x0f2f36,g:0xb8ff7a,p:0x7a4fc4,p2:0x6fe6c4,h:0x9fe0b8,m:0xb58cff,m2:0xf4e8ff,li:0xe6fff0,nacht:.6,
  klein:[['h:pilz',14,5],['p:farn',20,5]],mittel:[['h:pilz',28,3],['p:farn',34,3],['h:kristall#8060816',24,2]],gross:[['p:tanne',70,4],['p:eiche',84,3],['h:pilz',56,2]]},
 {art:7,a:0xf7c1e2,b:0xffe9f6,c:0xc79aea,r:0xffffff,r2:0xe0b8ee,f:0x7b4bb5,g:0xffcf4a,p:0xf06aa8,p2:0xffd1e6,h:0xffe2b8,m:0xffd86a,m2:0xffffff,li:0xfff0f4,
  klein:[['stern',13,5],['e:tulpe#16743078',11,4]],mittel:[['p:bluehbusch',30,3],['h:kristall#16755370',24,2]],gross:[['e:turm#16765932',48,4],['p:kirsch',78,3],['e:watte',56,2]]}
];

// ---------- Rauschen ----------
const korn=(()=>{const n=256,d=new Uint8Array(n*n*4),R=wuerfel(77),mk=k=>{const v=Array.from({length:k*k},R);return(x,y)=>{const a=x*k,b=y*k,i=a|0,j=b|0,f=q=>q*q*(3-2*q),u=f(a-i),w=f(b-j),h=(X,Y)=>v[(Y%k)*k+X%k];return(h(i,j)*(1-u)+h(i+1,j)*u)*(1-w)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*w}},A=mk(128),B=mk(32),D=mk(8),E=mk(64),G=mk(16);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=i/n,y=j/n,k=(j*n+i)*4;d[k]=255*(A(x,y)*.6+R()*.4);d[k+1]=255*(B(x,y)*.6+E(x,y)*.4);d[k+2]=255*(D(x,y)*.65+G(x,y)*.35);d[k+3]=255}
 const t=new T.DataTexture(d,n,n,T.RGBAFormat);t.wrapS=t.wrapT=1000;t.magFilter=T.LinearFilter;t.minFilter=1008;t.generateMipmaps=true;t.needsUpdate=true;return t})();

// Lambert mit eigener Farbe je Bildpunkt; danach Glanz obendrauf
function stoff(uni,farbe,glanz,att){ // att: Rinne, Abstand zur Mitte kommt je Bildpunkt aus einer Karte
 const m=new T.MeshLambertMaterial({color:0xffffff});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uK:{value:korn},uT:zeit},uni);
 const dek=Object.keys(uni).map(k=>{const v=uni[k].value;return`uniform ${v&&v.isColor||v&&v.isVector3?'vec3':v&&v.isVector4?'vec4':v&&v.isTexture?'sampler2D':'float'} ${k};`}).join('');
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW,vWn;'+(att?'varying vec2 vL;':'')).replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;vWn=normalize(mat3(modelMatrix)*normal);'+(att?'vL=position.xz;':''));
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uK;uniform float uT;varying vec3 vW,vWn;'+(att?'varying vec2 vL;':'')+dek+'vec3 ks(vec2 p,float s){return texture2D(uK,p*s).rgb;}').replace('#include <color_fragment>',farbe).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(att?'normal=normalize((viewMatrix*vec4(rn,0.)).xyz);':'')).replace('#include <opaque_fragment>',glanz+'\n#include <opaque_fragment>')};
 m.customProgramCacheKey=()=>farbe.length+'|'+glanz.length+'|'+farbe.slice(0,40);return m}

const BODEN=`vec2 p=vW.xz;vec3 n1=ks(p,.0021),n2=ks(p+37.,.0093),n3=ks(p,.031);float g=n1.b*.6+(uArt.x<.5||uArt.x>5.5&&uArt.x<6.5?n2.g:ks(p+37.,.0043).b)*.4;vec3 c=mix(uA,uB,smoothstep(.42,.62,g));c=mix(c,uC,smoothstep(.56,.36,n1.b*.5+ks(p+71.,.0035).b*.5)*.55);float wasser=uArt.y;
 if(uArt.x<.5||uArt.x>5.5&&uArt.x<6.5){float h=n3.r*.5+ks(p*vec2(1.,.45),.06).r*.5;c*=.84+.32*h;c=mix(c,uB*1.08,smoothstep(.7,.82,h)*.35);if(uArt.x>1.)c+=vec3(.1,.5,.35)*smoothstep(.62,.8,n2.b)*.35*(.7+.3*sin(uT*.8+p.x*.02));}
 else if(uArt.x<1.5)wasser=1.;
 else if(uArt.x<2.5){float w=sin(p.y*.11+n1.b*18.+p.x*.02)*.5+.5;c*=.93+.09*w;c*=.95+.1*n3.r;}
 else if(uArt.x<3.5){float w=smoothstep(.3,.7,n1.b);c=mix(uC,uB,.35+.65*w);c+=step(.985,ks(p,.11).r)*.25*(.5+.5*sin(uT*2.+p.x));}
 else if(uArt.x<4.5){vec2 i=floor(p/13.);float z=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5),z2=fract(z*57.3);vec2 q=fract(p/13.)-.2-.6*vec2(z,z2);float s=smoothstep(.09*z2+.03,0.,length(q))*step(.62,fract(z*13.7));c=mix(uC,uB,smoothstep(.35,.7,g)*.9)+vec3(.25,.05,.3)*smoothstep(.5,.75,ks(p+90.,.004).b)*.4;c+=vec3(1.,.95,.8)*s*(.6+.4*sin(uT*2.+z*50.));}
 else if(uArt.x<5.5){float k=abs(n1.g+n2.b*.5-.76),gl=smoothstep(.034,.0,k)*smoothstep(.35,.6,n1.b);c*=.8+.4*n3.r;c=mix(c,mix(vec3(1.,.28,.05),vec3(1.,.85,.35),smoothstep(.55,1.,gl)),gl);glut=gl*(.75+.25*sin(uT*1.4+p.x*.03+p.y*.02));}
 else{float w=smoothstep(.35,.65,n1.b*.6+n2.g*.4);c=mix(uC,uB,w);c=mix(c,vec3(1.),smoothstep(.62,.8,n1.b)*.6);}
 if(uMeer>.5){float u=p.y*.55+p.x*.83+sin(p.x*.013+1.)*46.+n1.b*70.;float k=smoothstep(610.,622.,u);float t=u-616.+sin(uT*.7+p.x*.01)*7.;wasser=max(wasser,smoothstep(0.,8.,t));c=mix(c,c*.82,smoothstep(-26.,0.,t));c=mix(c,vec3(1.),smoothstep(9.,2.,abs(t))*.85);}
 if(wasser>0.){float t=uT*.035;vec2 v=p*.0062+.012*vec2(sin(p.y*.05+uT*.6),cos(p.x*.045+uT*.5));float a=texture2D(uK,v+t*vec2(.4,.17)).b,b=texture2D(uK,v*1.31-t*vec2(.23,.5)+.4).b,e=1.-abs(a-b)*6.;float ca=pow(max(0.,e),4.);vec3 wa=mix(uW2,uW,smoothstep(.3,.7,n1.b*.7+a*.3));wa+=vec3(.75,1.,.95)*ca*.17;c=mix(c,wa,wasser);}
 {vec3 ru=mix(uA,uC,.22);if(wasser>0.)ru=mix(ru,mix(uW2,uW,.45),wasser);c=mix(c,ru,.62);float gr=dot(c,vec3(.3,.59,.11));c=mix(vec3(gr),c,.8)*mix(.84,1.,uNacht);}diffuseColor.rgb=c;`;

const BAHNF=`vec2 bu=(vL-uKa.xy)/uKa.zw,bs=vec2(1.6)/uKa.zw;float d=texture2D(uD,bu).r;vec2 bg=vec2(texture2D(uD,bu+vec2(bs.x,0.)).r-texture2D(uD,bu-vec2(bs.x,0.)).r,texture2D(uD,bu+vec2(0.,bs.y)).r-texture2D(uD,bu-vec2(0.,bs.y)).r)/3.2;
 float st=d<11.2?d/sqrt(max(8.,176.9-d*d)):d<13.8?6.*sin((d-11.2)/2.6*3.1416):d<17.3?.74*cos((d-13.6)/3.8*3.1416):-mix(1.2,3.6,smoothstep(17.3,19.,d));vec3 rn=normalize(vec3(-bg.x*st,1.,-bg.y*st));
vec2 p=vW.xz;vec3 n2=ks(p,.02),n3=ks(p,.09);
 float rand=smoothstep(11.6,12.6,d),gold=smoothstep(12.2,12.7,d)*smoothstep(14.4,13.9,d),aus=smoothstep(17.6,19.6,d);
 vec3 bo=uF*(.82+.36*n2.g)*(.9+.2*n3.r);bo*=mix(.62,1.12,smoothstep(12.,0.,d));
 vec3 ra=mix(uR,uR2,aus*.85)*(.93+.14*n2.g);
 vec3 c=mix(bo,ra,rand);c=mix(c,uG,gold);diffuseColor.rgb=c;`;
const BAHNG=`{vec3 n=rn;vec3 h=normalize(vec3(-.42,1.35,-.35));float s=pow(max(0.,dot(n,h)),mix(26.,70.,gold));outgoingLight+=vec3(1.,.96,.86)*s*mix(.16+.2*rand,.85,gold);outgoingLight+=uG*gold*uNacht*.55;outgoingLight+=uF*(1.-rand)*uNacht*.5;}`;

// ---------- Rinne: Höhe quer zur Bahn ----------
const QUER=d=>d<11.2?.9-Math.sqrt(Math.max(0,13.3*13.3-d*d)):d<13.6?-6.3+10.1*sst(11.2,13.8,d):d<17.4?3.8+.9*Math.sin((d-13.6)/3.8*PI):3.8-19*sst(17.2,22.4,d)-Math.max(0,d-22.4)*2;
// Netz aus dem Abstand zur Mittellinie: Kreuzungen, enge Kurven und Enden verbinden sich von selbst sauber
function rinne(linien,k){k=k||1;const c=2.1,R=27;let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(const l of linien)for(const p of l){x0=Math.min(x0,p[0]/k);x1=Math.max(x1,p[0]/k);z0=Math.min(z0,p[1]/k);z1=Math.max(z1,p[1]/k)}
 x0-=R+c;z0-=R+c;x1+=R+c;z1+=R+c;const nx=Math.ceil((x1-x0)/c)+1,nz=Math.ceil((z1-z0)/c)+1,D=new Float32Array(nx*nz).fill(99),m=Math.ceil(R/c);
 for(const l of linien)for(let q=0;q<Math.max(1,l.length-1);q++){const a=l[q],b=l[Math.min(l.length-1,q+1)],ax=a[0]/k,az=a[1]/k,ux=b[0]/k-ax,uz=b[1]/k-az,L=ux*ux+uz*uz||1e-9;
  const i0=Math.max(0,((Math.min(ax,ax+ux)-x0)/c|0)-m),i1=Math.min(nx-1,((Math.max(ax,ax+ux)-x0)/c|0)+m+1),j0=Math.max(0,((Math.min(az,az+uz)-z0)/c|0)-m),j1=Math.min(nz-1,((Math.max(az,az+uz)-z0)/c|0)+m+1);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const px=x0+i*c-ax,pz=z0+j*c-az,t=Math.max(0,Math.min(1,(px*ux+pz*uz)/L)),d=Math.hypot(px-ux*t,pz-uz*t),o=j*nx+i;if(d<D[o])D[o]=d}}
 const id=new Int32Array(nx*nz).fill(-1),P=[],A=[],N=[],I=[],e=o=>{if(id[o]<0){id[o]=A.length;const i=o%nx,j=o/nx|0,d0=D[o];/* Ecken auf gleiche Abstände ziehen: so laufen alle Kanten glatt statt in Zacken */const d=d0>9.2?10.3+Math.round((d0-10.3)/c)*c:d0;const g=(a,b)=>{const u=D[Math.max(0,Math.min(nx*nz-1,a))],v=D[Math.max(0,Math.min(nx*nz-1,b))];return u>90||v>90?0:(v-u)/(2*c)},s=(QUER(d+.4)-QUER(Math.max(0,d-.4)))/.8,hx=g(o-1,o+1),hz=g(o-nx,o+nx),hl=Math.hypot(hx,hz)||1,v=hl>.5?(d-d0)/hl:0,gx=hx*s,gz=hz*s,l=Math.hypot(gx,1,gz);P.push(x0+i*c+hx*v,QUER(d),z0+j*c+hz*v);A.push(d);N.push(-gx/l,1/l,-gz/l)}return id[o]};
 for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const o=j*nx+i;if(D[o]>R||D[o+1]>R||D[o+nx]>R||D[o+nx+1]>R)continue;const a=e(o),b=e(o+1),q=e(o+nx),r=e(o+nx+1);if(Math.abs(D[o]-D[o+nx+1])<Math.abs(D[o+1]-D[o+nx]))I.push(a,q,b,b,q,r);else I.push(a,q,r,a,r,b)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);
 const fl=new Float32Array(1),in32=new Int32Array(fl.buffer),halb=new Uint16Array(nx*nz*4);for(let i=0;i<nx*nz;i++){fl[0]=Math.max(.001,Math.min(40,D[i]));halb[i*4]=((in32[0]>>13)-(112<<10))&0x7fff}
 const kt=g.karte=new T.DataTexture(halb,nx,nz,T.RGBAFormat,1016);kt.minFilter=kt.magFilter=T.LinearFilter;kt.needsUpdate=true;g.lage={isVector4:true,x:x0-c/2,y:z0-c/2,z:nx*c,w:nz*c};
 g.abstand=(x,z)=>{const i=Math.round((x/k-x0)/c),j=Math.round((z/k-z0)/c);return i<0||j<0||i>=nx||j>=nz?99:D[j*nx+i]*k};return g}

// ---------- Glasperlen ----------
const PF=[[0xff3550,0x9a0a24,0xffb3b8],[0xffb80f,0xb35a00,0xfff2a6],[0x22c25e,0x04602c,0xb9ffce],[0x2482ff,0x0a2f9c,0xb0dcff],[0xa64dff,0x47118f,0xe9c9ff],[0xf3f1ee,0x8f8ca6,0xffffff],[0x14d3dc,0x04646f,0xc4ffff]];
const PV=`attribute vec4 aF;varying vec3 vO,vN,vP;varying vec4 vF;void main(){vO=position;vF=aF;mat3 m=mat3(instanceMatrix);vN=normalize(mat3(modelMatrix)*m*position);vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const PS=`varying vec3 vO,vN,vP;varying vec4 vF;uniform vec3 uM[7],uD[7],uL[7];uniform vec3 uHim,uGrund;uniform float uT;
 void main(){int k=int(vF.x+.5);vec3 m=uM[0],d=uD[0],l=uL[0];for(int i=1;i<7;i++)if(i==k){m=uM[i];d=uD[i];l=uL[i];}
 vec3 n=normalize(vN),v=normalize(cameraPosition-vP),o=normalize(vO),L=normalize(vec3(-.45,1.,-.42));float nv=max(0.,dot(n,v)),nl=dot(n,L);
 // Bänder im Glas, je Farbe ein anderes Muster
 float a=atan(o.z,o.x),b;if(k==0)b=sin(a*2.+o.y*5.);else if(k==1)b=sin(a*5.)*smoothstep(1.,.35,abs(o.y));else if(k==2)b=sin(o.y*9.+sin(a*2.)*1.4);else if(k==3)b=sin(a*3.-o.y*6.);else if(k==4)b=cos(length(o.xz)*11.);else if(k==5)b=sin(o.x*5.+o.y*3.+sin(o.z*5.))*.7;else b=sin(o.x*8.)*sin(o.z*8.)*1.6;
 b=smoothstep(.25,.85,b);
 float w=nl*.5+.5;vec3 c=mix(d,m,smoothstep(-.08,.55,w));c=mix(c,mix(m,l,.6),b*.34*smoothstep(.1,.6,w));
 // Licht sammelt sich auf der Seite gegenüber der Lampe
 float ge=max(0.,dot(n,normalize(vec3(.5,.35,.72))));c+=mix(m,l,.45)*pow(ge,3.)*.62;
 float f=pow(1.-nv,3.);vec3 r=reflect(-v,n);c=mix(c,mix(uGrund,uHim,smoothstep(-.15,.6,r.y)),f*.55);
 if(vF.z>.5){L=normalize(vec3(-.95,.62,-.95));c=mix(c,d,.42);}float s=dot(r,L);c+=vec3(1.)*smoothstep(.93,.975,s)*.95;c+=vec3(1.)*smoothstep(.6,1.,s)*.2;
 float s2=dot(r,normalize(vec3(.62,.75,.5)));c+=vec3(1.)*smoothstep(.975,.99,s2)*.4*(1.-vF.z);
 c*=mix(.5,1.,smoothstep(-.55,.25,n.y));c+=l*vF.y;
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`;
class Perlen{
 constructor(sz,n,uni){const g=new T.SphereGeometry(1,26,18);this.f=new T.InstancedBufferAttribute(new Float32Array(n*4),4);g.setAttribute('aF',this.f);const c=i=>PF.map(p=>hex(p[i]));this.m=new T.InstancedMesh(g,new T.ShaderMaterial({uniforms:Object.assign({uM:{value:c(0)},uD:{value:c(1)},uL:{value:c(2)}},uni),vertexShader:PV,fragmentShader:PS}),n);this.m.frustumCulled=false;this.m.renderOrder=3;sz.add(this.m);
  const q=new T.PlaneGeometry(1,1);q.rotateX(-PI/2);this.s=new T.InstancedMesh(q,new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);gl_Position.z-=.004*gl_Position.w;}',fragmentShader:'varying vec2 u;void main(){gl_FragColor=vec4(.05,.02,.06,.62*smoothstep(.5,.12,length(u)));}'}),n);this.s.frustumCulled=false;this.s.renderOrder=2;sz.add(this.s);this.n=0;this.max=n;
  this.M=new T.Matrix4();this.Q=new T.Quaternion();this.Q2=new T.Quaternion();this.P=new T.Vector3();this.S=new T.Vector3();this.X=new T.Vector3(0,0,1);this.Y=new T.Vector3(0,1,0);this.O=new T.Quaternion()}
 leer(){this.n=0}
 // w = Laufrichtung, roll = gerollter Weg / Radius
 neu(x,y,z,r,c,w,roll,hell,knopf){if(this.n>=this.max)return;const i=this.n++;this.Q.setFromAxisAngle(this.Y,-w);this.Q2.setFromAxisAngle(this.X,-roll);this.Q.multiply(this.Q2);this.m.setMatrixAt(i,this.M.compose(this.P.set(x,y,z),this.Q,this.S.set(r,r,r)));this.f.setXYZW(i,c,hell||0,knopf?1:0,0);this.s.setMatrixAt(i,this.M.compose(this.P.set(x+r*.36,y-r*.7,z+r*.42),this.O,this.S.set(r*2.7,1,r*2.7)))}
 fertig(){this.m.count=this.s.count=this.n;this.m.instanceMatrix.needsUpdate=this.s.instanceMatrix.needsUpdate=this.f.needsUpdate=true}}

// ---------- Modelle ----------
const GEO={};
function sache(k){if(GEO[k])return GEO[k];const[a,f]=k.split('#');let g;
 if(a==='blatt')g=GM.geo(b=>{const s=new T.CylinderGeometry(1,1,.12,20,1,false,.35,PI*2-.7);b.add(s,0x5fb845,0,.06,0,{v:0});b.add(new T.CylinderGeometry(.86,.86,.06,20,1,false,.42,PI*2-.84),0x86d45c,0,.15,0,{v:0});for(let i=0;i<7;i++){const w=i/7*6.28;b.kugel(.24,0xffb5d2,-.25+Math.cos(w)*.22,.28,.2+Math.sin(w)*.22,{n:7,sy:.7,sx:1.2,v:.1})}b.kugel(.15,0xffd75a,-.25,.4,.2,{n:6,v:0})});
 else if(a==='stern')g=GM.geo(b=>{const p=[];for(let i=0;i<10;i++){const w=i/10*6.28-PI/2,r=i%2?.46:1;p.push([Math.cos(w)*r,Math.sin(w)*r])}b.form(p,.3,0xffd75a,0,.2,0,{rx:-PI/2,v:0})});
 else g=GM.sache(a);
 if(f!=null){g=g.clone();const c=g.attributes.color,q=hex(+f);for(let i=0;i<c.count;i++){const l=.35+.85*(c.getX(i)*.3+c.getY(i)*.59+c.getZ(i)*.11);c.setXYZ(i,q.r*l,q.g*l,q.b*l)}}
 g.computeBoundingBox();const q=g.boundingBox;g.breite=Math.max(q.max.x-q.min.x,q.max.z-q.min.z);g.unten=q.min.y;g.hoehe=q.max.y-q.min.y;return GEO[k]=g}
// Jakobsmuschel: Rippen laufen hinten am Schloss zusammen, vorn (+x) ist sie offen
function muschel(f1,f2,gr){const nu=66,nv=18,P=[],C=[],I=[],a=hex(f1),b=hex(f2),c=new T.Color();for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu*2-1,v=j/nv,ri=Math.cos(u*PI*8.5),w=8+24*Math.sin(v*PI/2),kr=Math.sqrt(Math.max(0,1-Math.pow(Math.abs(u),2.4)));
  P.push((-36+v*(43+ri*1.8*v)-Math.abs(u)*v*7)*gr,(-15+(12+21*Math.sin(v*1.45))*kr*Math.min(1,v*3+.35)+ri*1.7*v*kr)*gr,u*w*gr);c.copy(a).lerp(b,sst(-.3,.7,ri)*.75).lerp(b,sst(.86,1,v)*.7);const s=.72+.28*v;C.push(c.r*s,c.g*s,c.b*s)}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const o=j*(nu+1)+i;I.push(o,o+1,o+nu+1,o+1,o+nu+2,o+nu+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g}
const MUMAT=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
MUMAT.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','if(!gl_FrontFacing)outgoingLight*=.35;else{vec3 q=normalize(vNormal);outgoingLight+=vec3(1.,.95,.9)*pow(max(0.,dot(q,normalize(vec3(-.35,.35,1.)))),22.)*.35;}\n#include <opaque_fragment>')};

class Kroete{
 constructor(o){const G=this.G=new T.Group(),K=this.K=new T.Group();G.add(K);const g=(f,p)=>{const m=GM.netz(f);(p||K).add(m);return m};
  // Blick nach +x. Panzer mit Wabenplatten, in der Mitte die Mulde für die nächste Perle
  g(b=>{b.kugel(25,o.p,0,-7,0,{sy:.72,n:26,v:.35});b.dreh([[24,-9],[28.5,-9.5],[29.5,-7],[27.5,-4.6],[23.5,-4]],0xfff0cc,0,0,0,{n:30,v:.05});
   for(let i=0;i<6;i++){const w=i*PI/3+PI/6;b.kugel(8.6,o.p2,Math.cos(w)*16.2,3.6,Math.sin(w)*16.2,{n:12,sy:.36,v:.06,ry:-w,rz:-.62})}for(let i=0;i<12;i++){const w=i*PI/6;b.kugel(3.2,o.p2,Math.cos(w)*25,-2.6,Math.sin(w)*25,{n:8,sy:.5,v:0})}
   b.ring(9.6,2.3,o.g===0xffffff?0xffc53a:o.g,0,11.2,0,{n:24,m:8,v:.05});b.kugel(9.4,0x3a2230,0,8.4,0,{sy:.3,n:16,v:0})});
  this.fl=[[14,-22,-.7],[14,22,.7],[-15,-19,-2.3],[-15,19,2.3]].map(([x,z,w],i)=>{const u=new T.Group();u.position.set(x,-9,z);u.rotation.y=-w;K.add(u);g(b=>{b.kugel(i<2?11:8,o.h,i<2?9:6,0,0,{sx:1.35,sy:.36,sz:.72,n:14,v:.12});for(const q of[-1,0,1])b.kugel(1.9,0xffffff,(i<2?9:6)+(i<2?13.4:10)-Math.abs(q)*1.6,.6,q*4.4,{n:6,v:0,sy:.7})},u);u.w=-w;return u});
  g(b=>b.kegel(4.4,13,o.h,-31,-12,0,{rz:PI/2,n:9}));
  const H=this.H=new T.Group();K.add(H);H.position.set(25,-1,0);
  g(b=>{b.kugel(9.5,o.h,-4,-3,0,{sx:1.4,n:14,v:.1});b.kugel(12.4,o.h,6,2,0,{sx:1.02,sy:.9,sz:1.12,n:20,v:.12});for(const q of[-1,1]){b.kugel(5.4,0xffffff,7.4,9.2,q*7,{n:14,v:0});b.kugel(3.3,0x241820,9.6,11.4,q*6.8,{n:12,v:0});b.kugel(1.25,0xffffff,8.8,14.2,q*6.8-1.3,{n:7,v:0});b.kugel(2.8,0xff9d9d,12.4,3,q*9.4,{n:8,sy:.55,v:0})}},H);
  // Lider zum Blinzeln
  this.li=new T.Group();H.add(this.li);g(b=>{for(const q of[-1,1])b.kugel(5.9,o.h,7.6,9.6,q*7,{n:14,v:0})},this.li);this.li.visible=false;
  this.t=0;this.w=-PI/2}
 bild(dt,st){this.t+=dt;const t=this.t;this.G.position.set(st.x,0,st.z);let d=st.aim-this.w;d=Math.atan2(Math.sin(d),Math.cos(d));this.w+=d*Math.min(1,dt*22);this.G.rotation.y=-this.w;
  const r=st.stoss||0,f=st.froh||0;this.K.position.set(-r*7,f?Math.abs(Math.sin(t*7))*9:0,0);this.K.rotation.z=r*.06;this.K.rotation.x=f?Math.sin(t*7)*.12:0;this.H.position.x=25-r*5;const b=1+Math.sin(t*2.2)*.012;this.K.scale.set(b,b,b);
  this.fl.forEach((u,i)=>{const s=i%2?1:-1;u.rotation.y=u.w+s*(Math.sin(t*(f?14:1.8)+(i>1?1.4:0))*(f?.4:.1)+Math.min(.5,Math.abs(d)*1.6)*Math.sin(t*16)-r*.35)});
  this.li.visible=t%3.7<.13||st.zu;this.H.rotation.y=st.bang?Math.sin(t*22)*.1:Math.sin(t*.9)*.05}}

// ==================== Bühne ====================
class Welt{
 constructor(cv){const r=this.r=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.NoToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.shadowMap.autoUpdate=false;r.autoClear=true;
  this.cam=new T.PerspectiveCamera(40,1,10,2000);this.pr=Math.min(2,devicePixelRatio||1);this.takt=[0,0];this.raum={};this.jetzt=null;this.last=0}
 // Lage: s = Bildpunkte je Einheit, l/o = linke obere Ecke des Spielfelds in der Seite
 groesse(B,H,s,l,o){this.B=B;this.H=H;this.s=s;this.l=l;this.o=o;this.r.setPixelRatio(this.pr);this.r.setSize(B,H,false)}
 _kamera(L){const c=this.cam,{B,H}=this,s=L.s,x0=-L.l/s,z0=-L.o/s,x1=x0+B/s,z1=z0+H/s,cx=(x0+x1)/2,h=HOCH,cz=(z0+z1)/2+VOR,n=60,f=n/h;c.position.set(cx+(this.ruck?this.ruck[0]:0),h,cz+(this.ruck?this.ruck[1]:0));c.rotation.set(-PI/2,0,0);c.updateMatrixWorld();c.near=n;c.far=1300;
  c.projectionMatrix.makePerspective((x0-cx)*f,(x1-cx)*f,(cz-z0)*f,(cz-z1)*f,n,1300);c.projectionMatrixInverse.copy(c.projectionMatrix).invert()}
 // Ein Raum = Schauplatz mit Bahnen. o: gebiet, linien (je Bahn sichtbare Stücke), muscheln, tore, loecher, sperr (Rechtecke/Kreise ohne Beiwerk), leisten
 baue(name,o){const alt=this.raum[name];if(alt)alt.weg();const A=O[o.gebiet],sz=new T.Scene(),L=o.lage,R=wuerfel(991+o.gebiet*77+(o.saat||0)*131),wg=[];const x0=-L.l/L.s,z0=-L.o/L.s,x1=x0+this.B/L.s,z1=z0+this.H/L.s;
  const na=A.nacht||0;sz.add(new T.HemisphereLight(na?0xc4c8ff:0xffffff,na?0x4a3f8a:0xc9d6a4,na?1.7:1.8));const l=new T.DirectionalLight(A.li,na?1.7:2.35);l.position.set((x0+x1)/2-260,620,(z0+z1)/2-230);l.target.position.set((x0+x1)/2,0,(z0+z1)/2);l.castShadow=true;const w=Math.max(x1-x0,z1-z0)*.62;Object.assign(l.shadow.camera,{left:-w,right:w,top:w,bottom:-w,near:50,far:1500});l.shadow.mapSize.set(2048,2048);l.shadow.bias=-.0012;l.shadow.normalBias=1.2;l.shadow.radius=3;sz.add(l,l.target);
  const see=A.see||A.meer,bu={uA:{value:hex(A.a)},uB:{value:hex(A.b)},uC:{value:hex(A.c)},uW:{value:hex(A.meer?0x3fd0cf:0x3fae9a)},uW2:{value:hex(A.meer?0x1590b0:0x1c7480)},uArt:{value:new T.Vector3(A.art,0,0)},uMeer:{value:A.meer?1:0},uNacht:{value:na}};
  const boden=new T.Mesh(new T.PlaneGeometry(x1-x0+500,z1-z0+500),stoff(bu,'float glut=0.;'+BODEN,'outgoingLight=mix(outgoingLight,diffuseColor.rgb*1.15,min(1.,glut*1.2));'));boden.rotation.x=-PI/2;boden.position.set((x0+x1)/2,-15,(z0+z1)/2);boden.receiveShadow=true;sz.add(boden);
  const ru=()=>({uR:{value:hex(A.r)},uR2:{value:hex(A.r2)},uF:{value:hex(A.f)},uG:{value:hex(A.g)},uNacht:{value:na}}),bms=[],felder=[];
  const rin=(lin,k,y)=>{const g=rinne(lin,k),bm=stoff(Object.assign(ru(),{uD:{value:g.karte},uKa:{value:g.lage}}),BAHNF,BAHNG,1),m=new T.Mesh(g,bm);bms.push(bm);m.scale.set(k||1,Math.min(k||1,1.12),k||1);m.position.y=y||0;m.castShadow=m.receiveShadow=true;sz.add(m);felder.push([g,k||1]);return m};
  if(o.linien.length)rin(o.linien,o.k||1);for(const q of o.leisten||[])rin([q.p],q.k,q.y);
  // Nieten nur auf den Leisten: auf der Bahn sähen sie selbst wie kleine Perlen aus
  {const k=o.k||1,P=[];
   for(const q of o.leisten||[]){const a=q.p[0],b=q.p[q.p.length-1],n=Math.floor(Math.hypot(b[0]-a[0],b[1]-a[1])/(30*q.k));for(let i=1;i<n;i++)for(const s of[-1,1]){const t=i/n,h=Math.hypot(b[0]-a[0],b[1]-a[1]);P.push([a[0]+(b[0]-a[0])*t-(b[1]-a[1])/h*s*15.8*q.k,a[1]+(b[1]-a[1])*t+(b[0]-a[0])/h*s*15.8*q.k,q.k])}}
   if(P.length){const g=GM.geo(b=>{b.kugel(2.5,A.g,0,0,0,{n:10,sy:.8,v:.1})}),m=new T.InstancedMesh(g,GM.MAT,P.length),M=new T.Matrix4();P.forEach((p,i)=>{const q=p[2]||k;m.setMatrixAt(i,M.makeScale(q,q,q).setPosition(p[0],4.6*Math.min(q,1.12),p[1]))});m.frustumCulled=false;sz.add(m)}}
  // Muscheln: aus der großen kommt die Kette, die kleinen sind Ein- und Ausgang der Tunnel
  for(const q of o.muscheln||[]){const m=new T.Mesh(muschel(q.klein?A.r2:A.m,q.klein?A.r:A.m2,q.gr||1),MUMAT);m.position.set(q.x,0,q.z);m.rotation.y=-q.w;m.castShadow=true;m.receiveShadow=true;sz.add(m);wg.push(m.geometry)}
  for(const q of o.tore||[]){const m=GM.netz(b=>{b.add(new T.TorusGeometry(17,4.6,9,22,PI),A.r2,0,-5,0,{ry:PI/2,v:.2});b.add(new T.TorusGeometry(17,1.6,6,22,PI),A.g,3.8,-5,0,{ry:PI/2,v:0})});m.position.set(q.x,0,q.z);m.rotation.y=-q.w;sz.add(m)}
  const loch=[];for(const q of o.loecher||[]){const k=q.k||1,G=new T.Group(),u={uT:zeit,uG:{value:0},uC:{value:hex(A.g)}},s=new T.Mesh(new T.CircleGeometry(21,40),new T.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 v;void main(){v=position.xy/21.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float uT,uG;uniform vec3 uC;void main(){float r=length(v),a=atan(v.y,v.x);float w=sin(a*3.+9.*pow(r,.5)-uT*(1.6+uG*4.));vec3 g=mix(uC,vec3(1.,.16,.05),uG);vec3 c=mix(vec3(.02,.01,.04),g*.55,smoothstep(.2,1.,w)*smoothstep(.1,1.,r)*(.35+.65*uG));c+=g*smoothstep(.72,1.,r)*(.25+.5*uG);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'}));s.rotation.x=-PI/2;s.position.y=.6;G.add(s);
   const ri=GM.netz(b=>{b.ring(24,5.4,A.r,0,1,0,{n:44,m:12,v:.12});b.ring(20.4,2,A.g,0,4.4,0,{n:44,m:8,v:.05});for(let i=0;i<8;i++){const w=i*PI/4;b.kugel(3,A.g,Math.cos(w)*25,6,Math.sin(w)*25,{n:9,v:.05})}});G.add(ri);G.position.set(q.x,0,q.z);G.scale.setScalar(k);sz.add(G);loch.push(u)}
  if(o.stange){const m=GM.netz(b=>{b.stab([o.stange[0],-9,o.stange[2]],[o.stange[1],-9,o.stange[2]],5,A.r2,{n:12});b.stab([o.stange[0],-6.4,o.stange[2]],[o.stange[1],-6.4,o.stange[2]],3,A.g,{n:10});for(const x of[o.stange[0],o.stange[1]])b.kugel(9,A.r,x,-7,o.stange[2],{n:14})});sz.add(m)}
  // ---- Beiwerk: innen niedrig, außen groß ----
  const sets={},/* die Abstandskarte reicht nur 27 weit, große Kreise darum in Schritten abtasten */nah=(x,z,g)=>g.abstand(x,z)<23.5,
   frei=(x,z,r)=>{for(const[g]of felder){if(nah(x,z,g))return false;for(let q=Math.min(r,20);;q=Math.min(r,q+20)){const n=q<12?6:10;for(let i=0;i<n;i++){const w=i/n*6.283;if(nah(x+Math.cos(w)*q,z+Math.sin(w)*q,g))return false}if(q>=r)break}}for(const s of o.muscheln||[])if(Math.hypot(x-s.x+Math.cos(s.w)*14,z-s.z+Math.sin(s.w)*14)<30*(s.gr||1)+r)return false;for(const s of o.sperr||[])if(s.r?Math.hypot(x-s.x,z-s.z)<s.r+r:x>s.x0-r&&x<s.x1+r&&z>s.z0-r&&z<s.z1+r)return false;return true},steht=[],leg=(k,b,x,z,o2)=>{const g=sache(k),s=b/g.breite*(o2||1);(sets[k]=sets[k]||[]).push([x,z,s,k==='blatt'||k==='stern'||/seestern/.test(k)?R()*6.28:(R()-.5)*1.2,-15-g.unten*s])},wahl=l=>{let s=0;for(const q of l)s+=q[2];let w=R()*s;for(const q of l)if((w-=q[2])<=0)return q;return l[0]};
  // Was hoch ist, neigt sich im Bild von der Kamera weg: jede Höhe einzeln prüfen, damit nie etwas eine Bahn verdeckt
  const kx=(x0+x1)/2,kz=(z0+z1)/2+VOR,hoch=(x,z,h,r)=>{for(let i=0;i<=5;i++){const y=h*i/5-15,q=y/(HOCH-y);if(!frei(x+(x-kx)*q,z+(z-kz)*q,r))return false}return true};
  const platz=(x,z,r)=>{if(steht.some(s=>Math.hypot(s[0]-x,s[1]-z)<(s[2]+r)*.86))return false;return true};
  // Ruhe im Spiel: Pflanzen stehen am Rand, in der Mitte liegt nur der Boden
  const saum=x=>!o.feld||x<x0+(x1-x0)*.13||x>x1-(x1-x0)*.13;
  const bx0=o.feld?o.feld[0]:x0,bx1=o.feld?o.feld[2]:x1,fl=(x1-x0)*(z1-z0)/256e3;
  // große Dinge dürfen nur dort stehen, wo ihre Krone (sie ragt nach oben im Bild) keine Bahn verdeckt
  for(let v=0,n=0;v<1400&&n<16*fl;v++){const q=wahl(A.gross),b=q[1]*R.z(.85,1.12),x=R.z(x0-10,x1+10),z=R.z(z0+10,z1+40),g=sache(q[0]),h=g.hoehe*b/g.breite,r=b*(/pyr|burg|iglu|krater/.test(q[0])?.74:.5);const rand=x<bx0+14||x>bx1-14||z>z1-30;if(!rand&&(o.feld||v<500))continue;if(!platz(x,z,r)||!hoch(x,z,h,r))continue;if(see&&A.meer&&z*.55+x*.83>560)continue;steht.push([x,z,r]);leg(q[0],b,x,z);n++}
  for(let v=0,n=0;v<1400&&n<(o.feld?9:22)*fl;v++){const q=wahl(A.mittel),b=q[1]*R.z(.8,1.15),x=R.z(x0,x1),z=R.z(z0,z1),g=sache(q[0]),h=g.hoehe*b/g.breite,r=b*.5;if(!saum(x)||!platz(x,z,r)||!hoch(x,z,h,r))continue;if(A.meer&&z*.55+x*.83>570)continue;steht.push([x,z,r]);leg(q[0],b,x,z);n++}
  for(let v=0,n=0;v<1600&&n<(o.feld?16:54)*fl;v++){const q=wahl(A.klein),x=R.z(x0,x1),z=R.z(z0,z1),r=q[1]*.5;if(!saum(x)||!platz(x,z,r)||!frei(x,z,r))continue;if(A.meer&&z*.55+x*.83>575)continue;steht.push([x,z,r]);leg(q[0],q[1]*R.z(.8,1.2),x,z);n++;if(q[0][0]==='e')for(let i=0;i<3;i++){const a=x+R.z(-14,14),c=z+R.z(-11,11);if(frei(a,c,4))leg(q[0],q[1]*R.z(.6,1),a,c)}}
  const M=new T.Matrix4(),Q=new T.Quaternion(),P=new T.Vector3(),S=new T.Vector3(),Y=new T.Vector3(0,1,0);
  for(const k in sets){const wi=/^(p:(?!.*fels)|e:tul|e:marg)/.test(k),m=new T.InstancedMesh(sache(k),wi?GM.WMAT:GM.MAT,sets[k].length);sets[k].forEach(([x,z,s,w,y],i)=>m.setMatrixAt(i,M.compose(P.set(x,y,z),Q.setFromAxisAngle(Y,w),S.set(s,s,s))));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;sz.add(m)}
  // Grasbüschel, Gräser und Halme als feine Struktur
  if(A.art===0||A.art===6){const p=[],n=[],c=[];const g=new T.BufferGeometry();for(let i=0;i<6;i++){const a=i*1.05,x=Math.cos(a)*2.2,z=Math.sin(a)*2.2,h=6+3*(i%3);p.push(x-1.1,0,z,x+1.1,0,z,x*2.1,h,z*2.1-1);n.push(0,1,0,0,1,0,0,1,0);c.push(.75,.75,.75,.75,.75,.75,1.25,1.25,1.1)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));const N=Math.round((o.feld?150:620)*fl),m=new T.InstancedMesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),N),C=new T.Color(),a=hex(A.a),b=hex(A.b);let i=0;for(let v=0;v<N*3&&i<N;v++){const x=R.z(x0,x1),z=R.z(z0,z1);if(!frei(x,z,2))continue;const s=R.z(.7,1.3);m.setMatrixAt(i,M.compose(P.set(x,-15,z),Q.setFromAxisAngle(Y,R()*6),S.set(s,s,s)));m.setColorAt(i,C.copy(a).lerp(b,R()));i++}m.count=i;m.frustumCulled=false;m.receiveShadow=true;sz.add(m);wg.push(g)}
  // Schwebeteilchen: Blüten, Schnee, Glühwürmchen, Funken
  const te=A.bluete?[60,0xffc4d8,5,1]:A.schnee?[90,0xffffff,3,1]:A.art===5?[50,0xffa040,2.6,-1]:na?[46,0xfff3a0,3.4,0]:A.art===0||A.art===1?[16,0xffffff,2.2,0]:null;let teil=null;
  if(te){const N=Math.round(te[0]*Math.min(2,fl)*(o.feld?.25:1)),g=new T.PlaneGeometry(1,1),q=new Float32Array(N);g.rotateX(-PI/2);teil=new T.InstancedMesh(g,new T.ShaderMaterial({uniforms:{uT:zeit,uF:{value:hex(te[1])},uP:{value:te[2]},uZ:{value:new T.Vector2(z0,z1-z0)},uV:{value:te[3]}},transparent:true,depthWrite:false,
    vertexShader:'attribute float ph;uniform float uT,uP,uV;uniform vec2 uZ;varying float a;varying vec2 u;void main(){vec3 p=instanceMatrix[3].xyz;p.z=uZ.x+mod(p.z-uZ.x+uT*uV*(16.+6.*sin(ph)),uZ.y);p.x+=sin(uT*.7+ph)*14.;p.y=30.+20.*sin(uT*.5+ph*2.);if(uV==0.)p.z+=cos(uT*.5+ph*3.)*12.;a=uV==0.?.35+.65*sin(uT*1.7+ph*5.):.9;u=uv-.5;gl_Position=projectionMatrix*viewMatrix*vec4(p+position*uP*(2.2+.8*sin(ph*7.)),1.);}',
    fragmentShader:'uniform vec3 uF;varying float a;varying vec2 u;void main(){gl_FragColor=vec4(uF,max(0.,a)*smoothstep(.5,.12,length(u)));\n#include <colorspace_fragment>\n}'}),N);
   for(let i=0;i<N;i++){teil.setMatrixAt(i,new T.Matrix4().setPosition(R.z(x0,x1),0,R.z(z0,z1)));q[i]=R()*6.28}g.setAttribute('ph',new T.InstancedBufferAttribute(q,1));teil.frustumCulled=false;teil.renderOrder=6;sz.add(teil)}
  const uni={uHim:{value:hex(na?0x8f8cff:A.art===5?0xff9a5a:0xdff4ff)},uGrund:{value:hex(A.c)},uT:zeit},perlen=new Perlen(sz,o.perlen||260,uni);
  const ra={sz,L,A,perlen,loch,o,schatten:true,sterne:[],weg(){sz.traverse(m=>{if(m.isInstancedMesh)m.dispose()});felder.forEach(f=>{f[0].karte.dispose();f[0].dispose()});bms.forEach(b=>b.dispose());boden.geometry.dispose();boden.material.dispose();wg.forEach(g=>g.dispose());l.shadow.map&&l.shadow.map.dispose()}};
  for(const q of o.sterne||[]){const m=new T.Mesh(sache('stern'),GM.MAT);m.scale.setScalar(9);m.position.set(q.x,8,q.z);sz.add(m);ra.sterne.push(m)}
  if(o.kroete){ra.kr=new Kroete(A);ra.kr.G.scale.setScalar(o.kroete.gr||.94);sz.add(ra.kr.G);ra.kr.G.traverse(m=>{m.castShadow=false});const s=new T.Mesh(new T.PlaneGeometry(92,92),new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){gl_FragColor=vec4(.04,.02,.06,.55*smoothstep(.5,.2,length(u)));}'}));s.rotation.x=-PI/2;s.position.set(8,-14.4,10);s.renderOrder=1;ra.krs=s;sz.add(s)}
  return this.raum[name]=ra}
 // Einzelne Perle als Bild (für Knöpfe und die Zielvorschau), gleiches Glas und gleiches Licht wie im Feld
 perlbild(c,px,A,knopf){const sz=new T.Scene(),na=A.nacht||0,P=new Perlen(sz,1,{uHim:{value:hex(na?0x8f8cff:A.art===5?0xff9a5a:0xdff4ff)},uGrund:{value:hex(A.c)},uT:zeit});P.s.visible=false;P.leer();P.neu(0,0,0,1,c,.5,.9,0,knopf);P.fertig();const k=new T.PerspectiveCamera(2.92,1,10,80);k.position.set(0,40,0);k.rotation.x=-PI/2;const r=this.r;r.setPixelRatio(1);r.setSize(px,px,false);r.setClearColor(0,0);r.render(sz,k);const o=document.createElement('canvas');o.width=o.height=px;o.getContext('2d').drawImage(r.domElement,0,0);P.m.geometry.dispose();P.m.material.dispose();P.s.geometry.dispose();P.s.material.dispose();r.setPixelRatio(this.pr);if(this.B)r.setSize(this.B,this.H,false);return o}
 zeige(n){if(this.jetzt!==n){this.jetzt=n;const r=this.raum[n];if(r)r.schatten=true}}
 bild(now){const r=this.raum[this.jetzt];if(!r||!this.B)return;const dt=this.last?Math.min(.05,(now-this.last)/1000):0;
  // Bleibt es zu langsam, sinkt die Auflösung schrittweise
  if(this.last){const d=now-this.last;if(d<200){this.takt[0]+=d;if(++this.takt[1]>=70){const m=this.takt[0]/70;this.takt=[0,0];if(m>23&&this.pr>1){this.pr=Math.max(1,this.pr-.3);this.r.setPixelRatio(this.pr);this.r.setSize(this.B,this.H,false)}}}}
  this.last=now;zeit.value=now/1000;if(r.schatten){r.schatten=false;this.r.shadowMap.needsUpdate=true}
  r.sterne.forEach((m,i)=>{m.position.y=9+Math.sin(now/500+i)*2;m.rotation.y=Math.sin(now/900+i)*.5});this._kamera(r.L);this.r.render(r.sz,this.cam);return dt}
}
window.PerlenWelt={Welt,O,PF,geht(){try{const c=document.createElement('canvas');return!!(window.WebGLRenderingContext&&c.getContext('webgl2'))}catch(e){return false}}};
})();
