// Happs: die Bühne. Boden je Welt, Happs selbst (Rand, Augen, Hut), Licht, Rand der Fläche, Icons der Dinge.
(function(){
'use strict';
const T=THREE,HM=HappsModelle,{D,F,Bau}=HM,PI=Math.PI;
const stufen=(()=>{const v=[118,118,118,186,190,236,255,255],d=new Uint8Array(32);v.forEach((x,i)=>d.set([x,x,x,255],i*4));const t=new T.DataTexture(d,8,1,T.RGBAFormat);t.needsUpdate=true;return t})();
// Freie Sicht: Was zwischen Kamera und Happs steht, wird um ihn herum durchscheinend. uF = Bildpunkt x, y, Radius, Tiefe im Feld (z)
const frei={value:{x:0,y:0,z:0,w:0}},FREI=`
 if(uF.z>0.&&vWz>uF.w&&vWy>.6){float fd=length((gl_FragCoord.xy-uF.xy)*vec2(1.,1.15))/uF.z;
  if(fd<1.35&&fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))))>.16+.84*smoothstep(.85,1.35,fd))discard;}`;
const strich={value:new T.Vector2(.004,.002)},tief={value:new T.Color(0x1d1238)};
// Comic-Material: drei Lichtstufen, dazu ein kleiner Glanzpunkt. Unter dem Boden (im Loch) wird alles dunkel
function toon(o){const m=new T.MeshToonMaterial(Object.assign({vertexColors:true,gradientMap:stufen},o||{}));
 m.onBeforeCompile=s=>{s.uniforms.uTief=tief;s.uniforms.uF=frei;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vWy;varying float vWz;').replace('#include <project_vertex>',`#include <project_vertex>
 vec4 wq=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 wq=instanceMatrix*wq;
 #endif
 wq=modelMatrix*wq;vWy=wq.y;vWz=wq.z;`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vWy;varying float vWz;uniform vec3 uTief;uniform vec4 uF;').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>'+FREI).replace('#include <opaque_fragment>',`
 vec3 hN=normalize(vNormal),hH=normalize(normalize(vViewPosition)+normalize(vec3(-.35,.8,.5)));
 outgoingLight+=vec3(.2)*smoothstep(.955,.975,dot(hN,hH))*step(-.05,vWy);
 outgoingLight=mix(outgoingLight,uTief,smoothstep(.1,-3.,vWy)*.93);
 #include <opaque_fragment>`)};return m}
function kontur(){const m=new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide});m.onBeforeCompile=s=>{s.uniforms.uS=strich;s.uniforms.uTief=tief;s.uniforms.uF=frei;
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 nk;uniform vec2 uS;varying float vWy;varying float vWz;').replace('#include <project_vertex>',`#include <project_vertex>
 vec3 kn=nk;vec4 wq=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 kn=mat3(instanceMatrix)*kn;wq=instanceMatrix*wq;
 #endif
 wq=modelMatrix*wq;vWy=wq.y;vWz=wq.z;
 vec2 kd=(projectionMatrix*vec4(normalMatrix*kn,0.)).xy/uS;gl_Position.xy+=kd/max(length(kd),1e-5)*uS*gl_Position.w;gl_Position.z+=.0002*gl_Position.w;`);
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vWy;varying float vWz;uniform vec4 uF;').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>'+FREI).replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb*.28,vec3(.1,.07,.24),.42);')};return m}
const MAT=toon(),KON=kontur();

// ---------- gemalte Böden ----------
const zz=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)};
function leinwand(n){const c=document.createElement('canvas');c.width=c.height=n;return c}
let same=5;const R=()=>(same=same*16807%2147483647)/2147483647;
// weiche Farbflecken, an den Kanten nahtlos
function flecken(g,n,anz,r0,r1,farben,a){for(let i=0;i<anz;i++){const x=R()*n,y=R()*n,r=r0+R()*(r1-r0),f=farben[R()*farben.length|0];for(const dx of[-n,0,n])for(const dy of[-n,0,n]){if(x+dx+r<0||x+dx-r>n||y+dy+r<0||y+dy-r>n)continue;const q=g.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,r);q.addColorStop(0,`rgba(${f},${a})`);q.addColorStop(1,`rgba(${f},0)`);g.fillStyle=q;g.fillRect(x+dx-r,y+dy-r,r*2,r*2)}}}
function korn(g,n,st){const d=g.getImageData(0,0,n,n),p=d.data;for(let i=0;i<p.length;i+=4){const v=(R()-.5)*st;p[i]+=v;p[i+1]+=v;p[i+2]+=v}g.putImageData(d,0,0)}
const dielen=(g,n,basis,k)=>{const b=n/k;for(let i=0;i<k;i++){const v=R()*22-11;g.fillStyle=`rgb(${basis.map(c=>c+v|0)})`;g.fillRect(i*b,0,b,n);for(let j=0;j<9;j++){g.strokeStyle=`rgba(80,40,15,${.05+R()*.08})`;g.lineWidth=1+R()*2;g.beginPath();const x=i*b+8+R()*(b-16);g.moveTo(x,0);g.bezierCurveTo(x+R()*14-7,n*.3,x+R()*14-7,n*.7,x,n);g.stroke()}
 g.fillStyle='rgba(60,28,10,.5)';g.fillRect(i*b,0,3,n);g.fillStyle='rgba(255,235,200,.25)';g.fillRect(i*b+3,0,2.4,n);const y=(i*.37%1)*n;g.fillStyle='rgba(60,28,10,.45)';g.fillRect(i*b,y,b,3)}};
const MAL={
 tisch(g,n){g.fillStyle='#fdf6e9';g.fillRect(0,0,n,n);const k=8,b=n/k;for(let i=0;i<k;i+=2){g.fillStyle='rgba(222,84,78,.42)';g.fillRect(i*b,0,b,n);g.fillRect(0,i*b,n,b)}
  g.globalAlpha=.09;for(let i=0;i<n;i+=4){g.fillStyle=i&4?'#7a3a30':'#fff';g.fillRect(i,0,2,n);g.fillRect(0,i,n,2)}g.globalAlpha=1;
  for(let i=1;i<k;i+=2)for(let j=1;j<k;j+=2){const x=(i+.5)*b,y=(j+.5)*b;g.fillStyle='rgba(222,84,78,.5)';for(let q=0;q<4;q++){g.beginPath();g.ellipse(x+Math.cos(q*PI/2)*9,y+Math.sin(q*PI/2)*9,9,5,q*PI/2,0,7);g.fill()}g.fillStyle='rgba(240,180,60,.9)';g.beginPath();g.arc(x,y,4.4,0,7);g.fill()}flecken(g,n,14,90,220,['255,255,255','190,120,90'],.12);korn(g,n,7)},
 holz(g,n){dielen(g,n,[186,122,70],6);flecken(g,n,10,120,260,['255,220,170','90,45,20'],.14);korn(g,n,8)},
 parkett(g,n){dielen(g,n,[214,160,100],8);flecken(g,n,10,120,260,['255,235,200','120,70,30'],.13);korn(g,n,7)},
 schnee(g,n){g.fillStyle='#e9f3fb';g.fillRect(0,0,n,n);flecken(g,n,40,60,200,['255,255,255','186,212,238','205,214,246'],.5);for(let i=0;i<140;i++){g.fillStyle=`rgba(255,255,255,${.5+R()*.5})`;const x=R()*n,y=R()*n,s=1+R()*2.4;g.fillRect(x,y,s,s)}
  g.strokeStyle='rgba(150,185,220,.45)';g.lineCap='round';for(let i=0;i<16;i++){const x=R()*n,y=R()*n;g.lineWidth=4;g.beginPath();g.arc(x,y,20+R()*34,R()*6,R()*6+1.4);g.stroke()}korn(g,n,5)},
 teppich(g,n){g.fillStyle='#4f8fc4';g.fillRect(0,0,n,n);const b=n/4;for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=(i+.5)*b,y=(j+.5)*b,q=(i+j)&1;g.fillStyle=q?'#66a6d6':'#f0d9a6';g.beginPath();g.arc(x,y,b*.36,0,7);g.fill();g.fillStyle=q?'#f2c14e':'#e2705a';g.beginPath();g.arc(x,y,b*.23,0,7);g.fill();g.fillStyle=q?'#fdf3dc':'#fdf3dc';g.beginPath();g.arc(x,y,b*.1,0,7);g.fill()}
  g.globalAlpha=.16;for(let i=0;i<9000;i++){g.strokeStyle=R()<.5?'#fff':'#1c3a5c';g.lineWidth=1.4;const x=R()*n,y=R()*n;g.beginPath();g.moveTo(x,y);g.lineTo(x+R()*7-3.5,y+7);g.stroke()}g.globalAlpha=1;korn(g,n,12)},
 wiese(g,n){g.fillStyle='#82c457';g.fillRect(0,0,n,n);const b=n/4;for(let i=0;i<4;i+=2){g.fillStyle='rgba(170,222,110,.4)';g.fillRect(i*b,0,b,n)}flecken(g,n,26,60,170,['190,232,120','70,150,60','235,235,130'],.24);
  for(let i=0;i<1500;i++){const x=R()*n,y=R()*n,h=6+R()*9;g.strokeStyle=R()<.5?'rgba(60,135,50,.5)':'rgba(195,236,125,.6)';g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+2,y-h*.6,x+R()*8-4,y-h);g.stroke()}
  for(let i=0;i<34;i++){const x=20+R()*(n-40),y=20+R()*(n-40),f=['#fff','#ffe27a','#ffb0cc'][i%3];for(let q=0;q<5;q++){g.fillStyle=f;g.beginPath();g.arc(x+Math.cos(q*1.257)*4.6,y+Math.sin(q*1.257)*4.6,3.6,0,7);g.fill()}g.fillStyle='#f0a030';g.beginPath();g.arc(x,y,2.8,0,7);g.fill()}korn(g,n,7)},
 wald(g,n){MAL.wiese(g,n);g.fillStyle='rgba(30,90,50,.34)';g.fillRect(0,0,n,n)},
 sand(g,n){g.fillStyle='#f3d79a';g.fillRect(0,0,n,n);flecken(g,n,24,70,200,['255,240,200','222,176,110'],.32);g.lineCap='round';for(let j=0;j<22;j++){const y=(j+.5)*n/22;g.strokeStyle='rgba(200,150,85,.26)';g.lineWidth=5;g.beginPath();for(let x=0;x<=n;x+=16){const v=y+Math.sin(x/n*PI*4+j*.7)*9;x?g.lineTo(x,v):g.moveTo(x,v)}g.stroke()}for(let i=0;i<500;i++){g.fillStyle=R()<.5?'rgba(165,115,65,.45)':'rgba(255,255,255,.6)';g.fillRect(R()*n,R()*n,2.4,2.4)}korn(g,n,9)},
 wasser(g,n){g.fillStyle='#3fb6cf';g.fillRect(0,0,n,n);flecken(g,n,26,60,190,['120,225,230','30,130,180'],.32);g.strokeStyle='rgba(235,255,255,.55)';g.lineCap='round';g.lineWidth=5;for(let i=0;i<30;i++){const x=R()*n,y=R()*n;g.beginPath();g.moveTo(x-18,y);g.quadraticCurveTo(x-9,y-9,x,y);g.quadraticCurveTo(x+9,y+9,x+18,y);g.stroke()}},
 pflaster(g,n){g.fillStyle='#b9ad9c';g.fillRect(0,0,n,n);const k=8,b=n/k;for(let j=0;j<k;j++)for(let i=-1;i<k;i++){const v=R()*20-10,x=(i+(j&1)*.5)*b;g.fillStyle=`rgb(${[222,210,190].map(c=>c+v|0)})`;const p=new Path2D;p.roundRect(x+3,j*b+3,b-6,b-6,10);g.fill(p);g.fillStyle='rgba(255,255,255,.28)';g.fillRect(x+10,j*b+5,b-20,4);if(i<0||i===k-1){}}flecken(g,n,16,80,200,['255,245,220','120,105,90'],.14);korn(g,n,8)},
 mond(g,n){g.fillStyle='#8f86b8';g.fillRect(0,0,n,n);flecken(g,n,30,60,190,['190,180,225','95,85,145','215,190,225'],.34);for(let i=0;i<20;i++){const x=70+R()*(n-140),y=70+R()*(n-140),r=14+R()*40;g.fillStyle='rgba(78,66,125,.5)';g.beginPath();g.ellipse(x,y,r,r*.94,0,0,7);g.fill();g.strokeStyle='rgba(226,214,248,.65)';g.lineWidth=5;g.beginPath();g.arc(x,y+2,r+1,.3,PI-.3);g.stroke();g.fillStyle='rgba(130,118,175,.55)';g.beginPath();g.ellipse(x,y+r*.16,r*.74,r*.66,0,0,7);g.fill()}korn(g,n,10)},
 sterne(g,n){g.fillStyle='#1b1546';g.fillRect(0,0,n,n);flecken(g,n,14,120,280,['80,60,170','150,60,150','40,90,180'],.3);for(let i=0;i<260;i++){g.fillStyle=`rgba(255,${230+R()*25|0},${190+R()*65|0},${.4+R()*.6})`;g.beginPath();g.arc(R()*n,R()*n,1+R()*R()*4.4,0,7);g.fill()}}};
const WELT={
 tisch:{innen:'tisch',aussen:'holz',ma:7,mb:11,rand:0xa86a3c,wand:0xb57847,licht:0xfff0d8,himmel:0xb57847,zaun:'loeffel',deko:['teekanne','honig','milch','apfel']},
 winter:{innen:'schnee',aussen:'schnee',ma:11,mb:13,rand:0xb8d3ea,wand:0xa9c6e2,licht:0xfff3e2,himmel:0xcfe2f2,zaun:'schneewall',deko:['tanne','tanne','lebhaus','schneemann','laterne'],schnee:1,abd:.86},
 spiel:{innen:'teppich',aussen:'parkett',ma:12,mb:12,rand:0xf0d9a6,wand:0xc98a4e,licht:0xfff2dc,himmel:0xd6a064,zaun:'stifte',deko:['ball','teddy','schaukel','lok']},
 garten:{innen:'wiese',aussen:'wald',ma:12,mb:12,rand:0x6b4a2c,wand:0x7a5030,licht:0xfff4d2,himmel:0x6fae5a,zaun:'zaun',deko:['apfelbaum','apfelbaum','heu','tanne']},
 strand:{innen:'sand',aussen:'wasser',ma:12,mb:16,rand:0xfffaf0,wand:0xd9ad6c,licht:0xfff6dc,himmel:0x3fb6cf,zaun:'steine',deko:['boot'],wasser:1},
 stadt:{innen:'pflaster',aussen:'wiese',ma:7,mb:14,rand:0x8f8576,wand:0x7d7368,licht:0xfff2da,himmel:0x86bf66,zaun:'hecke',deko:['haus','haus','baum','baum']},
 all:{innen:'mond',aussen:'sterne',ma:14,mb:18,rand:0xc9b8ff,wand:0x5a4a8c,licht:0xf0e6ff,himmel:0x1b1546,zaun:'lichter',deko:['planet','ufo','raketeg'],schweb:1}};
const TEX={};function textur(id){if(TEX[id])return TEX[id];const c=leinwand(1024),g=c.getContext('2d',{willReadFrequently:true});same=id.length*977+id.charCodeAt(1);MAL[id](g,1024);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=1000;t.anisotropy=4;return TEX[id]=t}

// Umrandung: ein Stück Zaun je Welt, 2 Weltmaß lang (x-Richtung)
const ZAUN={
 loeffel:b=>{b.box(2,.34,.5,0xc98a52,0,0,0,{r:.1});b.box(2,.1,.56,0xe8b67c,0,.3,0,{r:.04})},
 schneewall:b=>{for(const[x,r]of[[-.7,.46],[.05,.58],[.74,.44]])b.kugel(r,0xf7fbff,x,.08,0,{n:10,sy:.8,v:.14})},
 stifte:b=>{const f=[F.rot,F.gelb,F.gruen,F.blau,F.orange];for(let i=0;i<5;i++){b.zyl(.17,.17,.75,f[i],-.8+i*.4,0,0,{n:7});b.zyl(.17,.03,.28,F.keksh,-.8+i*.4,.75,0,{n:7})}},
 zaun:b=>{for(const x of[-.75,-.25,.25,.75]){b.box(.24,.86,.12,0xfaf3e4,x,0,0,{r:.04});b.zyl(.12,.01,.16,0xfaf3e4,x,.84,0,{n:4,ry:PI/4})}for(const y of[.26,.6])b.box(2,.12,.08,0xe9dcc4,0,y,-.09,{r:.02})},
 steine:b=>{for(const[x,r,c]of[[-.72,.34,0xcfc4b4],[-.1,.42,0xb8aea0],[.6,.36,0xd9cfc0]])b.kugel(r,c,x,.06,0,{n:8,sy:.7})},
 hecke:b=>{b.box(2,.72,.6,0x4f9e48,0,0,0,{r:.2});for(let i=0;i<4;i++)b.kugel(.3,i&1?0x6fbd58:0x5cab4e,-.75+i*.5,.66,(i&1)*.12,{n:8,sy:.7})},
 lichter:b=>{b.box(2,.16,.2,0x5a4a9c,0,.34,0,{r:.05});b.zyl(.14,.1,.5,0x7a68c0,0,0,0,{n:8});b.kugel(.2,F.gelbh,0,.62,0,{n:9,v:0});b.kugel(.11,0x9ee8ff,-1,.44,0,{n:7,v:0})}};

const geoVon=b=>{const g=T.mergeGeometries(b.l),n=g.attributes.normal.array.slice();g.setAttribute('nk',new T.BufferAttribute(n,3));return T.dicht?T.dicht(g):g};

// ---------- Aussehen von Happs ----------
const HUT={
 zipfel:b=>{b.zyl(.36,.3,.16,F.weiss,0,0,0,{n:12});b.zyl(.3,.12,.42,F.rot,0,.14,0,{n:11});b.stab([0,.5,0],[.26,.66,0],.13,F.rot,{r1:.07});b.kugel(.12,F.weiss,.32,.66,0,{n:8})},
 koch:b=>{b.zyl(.27,.27,.26,F.weiss,0,0,0,{n:12});for(const[x,z]of[[-.16,0],[.16,0],[0,.14],[0,-.14]])b.kugel(.23,F.weiss,x,.38,z,{n:9})},
 krone:b=>{b.zyl(.3,.33,.2,F.gelb,0,0,0,{n:12});for(let i=0;i<6;i++){const a=i*PI/3;b.zyl(.09,.01,.22,F.gelb,Math.cos(a)*.28,.18,Math.sin(a)*.28,{n:5});b.kugel(.05,i&1?F.rot:F.blau,Math.cos(a)*.32,.1,Math.sin(a)*.32,{n:6})}},
 schleife:b=>{for(const s of[-1,1])b.kugel(.24,F.pink,s*.24,.18,0,{sy:.75,sz:.5,rz:s*.3,n:9});b.kugel(.12,F.rosa,0,.18,.06,{n:8})},
 zylinder:b=>{b.zyl(.46,.46,.07,F.dunkel,0,0,0,{n:14});b.zyl(.28,.32,.5,F.dunkel,0,.05,0,{n:14});b.zyl(.3,.305,.12,F.rot,0,.08,0,{n:14})},
 party:b=>{for(let i=0;i<4;i++)b.zyl(.3-i*.07,.23-i*.07,.17,[F.tuerkis,F.gelb,F.pink,F.tuerkis][i],0,i*.17,0,{n:11});b.kugel(.11,F.gelb,0,.72,0,{n:8})},
 blumen:b=>{for(let i=0;i<7;i++){const a=i/7*PI*2;b.kugel(.13,[F.pink,F.gelb,F.weiss,F.lila][i%4],Math.cos(a)*.3,.1,Math.sin(a)*.3,{n:7});b.kugel(.05,F.gelbh,Math.cos(a)*.38,.16,Math.sin(a)*.38,{n:5})}b.ring(.28,.05,F.gruend,0,.06,0,{n:14,m:5})},
 pirat:b=>{b.kugel(.42,F.dunkel,0,.06,0,{sy:.72,sz:.72,n:12});b.box(1,.26,.1,F.dunkel,0,.02,.27,{r:.05});b.kugel(.1,F.weiss,0,.2,.33,{n:8,sz:.5});b.box(.26,.05,.04,F.weiss,0,.08,.33,{r:.01})},
 fuehler:b=>{for(const s of[-1,1]){b.stab([s*.1,0,0],[s*.26,.5,0],.04,F.gruen);b.kugel(.12,F.gelb,s*.27,.56,0,{n:8})}},
 propeller:b=>{b.kugel(.34,F.blau,0,.04,0,{sy:.8,n:12});b.zyl(.04,.04,.2,F.gelb,0,.3,0,{n:6});b.box(.8,.04,.13,F.rot,0,.48,0,{r:.02})}};
const LOOKS=[
 {id:'happs',name:'Happs',a:0x8a5bd6,b:0xb58cf0},{id:'erdbeer',name:'Erdbeere',a:0xe2483d,b:0xff8f86,hut:'schleife',m:'punkte',p:300},{id:'koch',name:'Chefkoch',a:0xf58a33,b:0xffc78a,hut:'koch',p:600},
 {id:'wichtel',name:'Wichtel',a:0x3b8a45,b:0x8fd07a,hut:'zipfel',m:'streifen',p:1000},{id:'blume',name:'Blümchen',a:0xf0568f,b:0xffb0cc,hut:'blumen',p:1600},{id:'pirat',name:'Pirat',a:0x2c62ab,b:0x7ab4ea,hut:'pirat',m:'streifen',p:2400},
 {id:'party',name:'Partyhupe',a:0x35b5a6,b:0xffe27a,hut:'party',m:'streifen',p:3500},{id:'graf',name:'Graf Happs',a:0x4a3f66,b:0xcf4f5a,hut:'zylinder',p:5000},{id:'mars',name:'Marsmampf',a:0x58b04a,b:0xc8f08a,hut:'fuehler',m:'punkte',p:7000},
 {id:'flieger',name:'Propeller',a:0xffc93c,b:0xe2483d,hut:'propeller',m:'streifen',p:9500},{id:'koenig',name:'König Happs',a:0xd99a1f,b:0xffe27a,hut:'krone',p:13000}];

// Ein Loch mit Gesicht: Wand, Lippe (zeigt das Wachsen), Augen, Hut. Gebaut für Radius 1
class Gesicht{constructor(look){this.g=new T.Group();this.v=0;
  const wand=new T.CylinderGeometry(1,.94,3.6,40,1,true);wand.translate(0,-1.8,0);
  this.wm=new T.ShaderMaterial({side:T.BackSide,uniforms:{uO:{value:new T.Color(0xb57847)},uT:tief},vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 vP;uniform vec3 uO,uT;void main(){float y=-vP.y;float b=step(.16,y)*.14+step(.34,y+.03*sin(atan(vP.z,vP.x)*9.))*.12;vec3 c=uO*(1.02-b);c*=.82+.18*smoothstep(-1.,1.,-vP.z);c=mix(c,uT,smoothstep(.1,1.7,y));gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`});this.wand=new T.Mesh(wand,this.wm);this.g.add(this.wand);
  const bod=new T.Mesh(new T.CircleGeometry(1,28).rotateX(-PI/2),new T.MeshBasicMaterial({color:tief.value}));bod.position.y=-3.5;this.g.add(bod);
  this.rm=toon({vertexColors:true});this.rand=new T.Mesh(new T.BufferGeometry(),this.rm);this.randK=new T.Mesh(new T.BufferGeometry(),KON);this.g.add(this.rand,this.randK);
  this.kopf=new T.Group();this.g.add(this.kopf);this.augen=[];
  for(const s of[-1,1]){const a=new T.Group(),bb=new Bau();bb.kugel(.3,F.weiss,0,0,0,{n:16,v:.1});const ge=geoVon(bb);a.add(new T.Mesh(ge,MAT),new T.Mesh(ge,KON));const p=new Bau();p.kugel(.155,0x1f1836,0,0,0,{n:12,v:0});p.kugel(.05,F.weiss,-.05,.08,.11,{n:6,v:0});const pu=new T.Mesh(geoVon(p),MAT);a.add(pu);a.position.set(s*.34,.26,-1.04);this.kopf.add(a);
   const lid=new T.Mesh(new T.SphereGeometry(.325,14,8,0,PI*2,0,PI/2),null);a.add(lid);this.augen.push({a,pu,lid})}
  this.hut=new T.Group();this.hut.position.set(0,.5,-1.12);this.kopf.add(this.hut);this.zeige(look||LOOKS[0]);this.bl=2;this.bx=0;this.bz=0;this.freu=0}
 zeige(L){this.look=L;this.lk=1;const n=48,ca=new T.Color(L.a),cb=new T.Color(L.b),g=new T.TorusGeometry(1.05,.095,8,n).rotateX(PI/2);const p=g.attributes.position,c=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),k=L.m==='streifen'?(Math.floor((a+PI)/(PI*2)*16+.01)&1):L.m==='punkte'?(Math.sin(a*12)>.72&&p.getY(i)>.02?1:0):p.getY(i)>.045?.8:0,q=ca.clone().lerp(cb,k);c.set([q.r,q.g,q.b],i*3)}
  g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('nk',new T.BufferAttribute(g.attributes.normal.array.slice(),3));g.scale(1,1.3,1);this.rand.geometry.dispose();this.rand.geometry=this.randK.geometry=g;this.rand.position.y=this.randK.position.y=.03;
  const lm=new T.MeshToonMaterial({color:L.a,gradientMap:stufen,side:T.DoubleSide});for(const e of this.augen)e.lid.material=lm;
  while(this.hut.children.length)this.hut.remove(this.hut.children[0]);if(L.hut){const b=new Bau();HUT[L.hut](b);const q=geoVon(b);this.hut.add(new T.Mesh(q,MAT),new T.Mesh(q,KON));this.hut.scale.setScalar(1.15)}}
 // Die Lippe wächst langsamer als das Loch: groß bleibt sie ein schmaler Rand am Boden
 schmal(R){const k=Math.pow(Math.max(1,R),-.62);if(Math.abs(k-this.lk)<.02)return;this.lk=k;const g=this.rand.geometry,p=g.attributes.position,b=g.userData.b||(g.userData.b=p.array.slice()),a=p.array;for(let i=0;i<a.length;i+=3){const x=b[i],z=b[i+2],l=Math.hypot(x,z)||1,q=(1.05+(l-1.05)*k-(1-k)*.05)/l;a[i]=x*q;a[i+1]=b[i+1]*k;a[i+2]=z*q}p.needsUpdate=true}
 // h = Loch aus dem Kern; bx/bz = Blickziel; t = Zeit
 setze(x,z,R,an,bx,bz,dt,t){this.g.position.set(x,0,z);const s=R*(1+Math.sin(this.freu*16)*.05*this.freu);this.g.scale.set(s,Math.max(.8,Math.pow(R,.75)),s);this.freu=Math.max(0,this.freu-dt*1.6);
  // Augen wachsen langsamer als das Loch, bleiben aber am Rand sitzen
  const k=Math.pow(R,-.22);this.schmal(R);
  const f=1-Math.exp(-dt*9);this.bx+=(bx-this.bx)*f;this.bz+=(bz-this.bz)*f;this.bl-=dt;if(this.bl<-.16)this.bl=1.6+Math.random()*3;const zu=this.bl<0?Math.sin(-this.bl/.16*PI):0;
  this.augen.forEach((e,i)=>{e.a.scale.setScalar(k*(1+this.freu*.25));const d=new T.Vector3(this.bx*.8,.5-Math.abs(this.bz)*.1+(this.bz<0?.25:-.1),.75+this.bz*.35).normalize().multiplyScalar(.19);e.pu.position.copy(d);e.pu.lookAt(e.a.getWorldPosition(new T.Vector3()).addScaledVector(d,3));e.lid.rotation.x=-1.12+zu*2.2;e.lid.visible=true});
  this.kopf.position.y=Math.abs(Math.sin(t*7))*.03*Math.hypot(bx,bz)+this.freu*.1}
}

// ---------- Bühne ----------
class Buehne{
 constructor(cv){const r=this.r=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.NoToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.shadowMap.autoUpdate=false;this.nr=0;
  this.s=new T.Scene();this.cam=new T.PerspectiveCamera(34,1,1,160);this.hl=new T.HemisphereLight(0xffffff,0xcdb8e0,1.75);this.s.add(this.hl);
  const l=this.l=new T.DirectionalLight(0xfff0d8,2.5);l.castShadow=true;l.shadow.bias=-.0012;l.shadow.normalBias=.03;this.s.add(l,l.target);
  this.loch=[{value:new T.Vector3(0,0,-1)},{value:new T.Vector3(0,0,-1)}];this.sets={};this.lev=null;this.fx=[];this.blick={x:0,z:0,b:9};this.wackel=0;this.stufe=0;this.zeit={value:0}}
 // Boden, Rand und Umgebung für ein Level
 baue(L){if(this.lev){this.s.remove(this.lev);this.lev.traverse(o=>{if(o.isMesh&&o.userData.frei)o.geometry.dispose();if(o.isInstancedMesh)o.dispose()})}
  const G=this.lev=new T.Group(),W=WELT[L.welt.id];this.W=W;this.L=L;this.s.background=new T.Color(W.himmel);this.s.fog=new T.Fog(W.himmel,60,130);this.l.color.set(W.licht);
  const g=new T.PlaneGeometry(150,150,1,1).rotateX(-PI/2),m=new T.MeshLambertMaterial({color:0xffffff}),st=L.strasse;
  const u={uA:{value:textur(W.innen)},uB:{value:textur(W.aussen)},uM:{value:new T.Vector2(1/W.ma,1/W.mb)},uG:{value:new T.Vector2(L.ax+.45,L.az+.45)},uRd:{value:new T.Color(W.rand)},uL0:this.loch[0],uL1:this.loch[1],uZ:this.zeit,uS:{value:st?new T.Vector3(st.x,st.z,st.b):new T.Vector3(0,0,0)},uW:{value:W.wasser?1:0},uAb:{value:W.abd||1}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vB;').replace('#include <begin_vertex>','#include <begin_vertex>\nvB=position.xz;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec2 vB;uniform sampler2D uA,uB;uniform vec2 uM,uG;uniform vec3 uRd,uL0,uL1,uS;uniform float uZ,uW,uAb;
float kasten(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}`).replace('#include <color_fragment>',`
float d0=distance(vB,uL0.xy)-uL0.z,d1=distance(vB,uL1.xy)-uL1.z,dl=min(d0,d1);if(dl<0.)discard;
float dk=kasten(vB,uG,1.2);
vec3 ci=texture2D(uA,vB*uM.x).rgb,ca;
if(uW>.5){vec2 w=vB*uM.y+vec2(sin(vB.y*.5+uZ*.7),cos(vB.x*.45+uZ*.6))*.02;ca=texture2D(uB,w).rgb;float f=dk-.5-.35*sin(uZ*1.1+vB.x*.35+vB.y*.3);ca=mix(ca,vec3(.55,.9,.9),smoothstep(5.,.2,dk)*.55);ca=mix(ca,vec3(1.),smoothstep(.55,.35,abs(f-.2)));}else ca=texture2D(uB,vB*uM.y).rgb*uAb;
if(uS.z>0.){float ds=abs(kasten(vB,uS.xy,1.))-uS.z;vec3 cs=vec3(.36,.36,.43)+.03*sin(vB.x*31.)*sin(vB.y*29.);float len=abs(vB.x)>uS.x-.6?vB.y:vB.x;cs=mix(cs,vec3(.98,.95,.85),step(abs(ds+uS.z),.07)*step(.5,fract(len*.55)));cs=mix(cs,vec3(.93,.9,.84),step(-.16,ds));ci=mix(cs,ci,step(0.,ds));}
vec3 cc=dk<0.?ci:ca;cc=mix(cc,uRd,smoothstep(.34,.28,abs(dk-.05))*(1.-uW));cc*=1.-.3*smoothstep(1.1,0.,dk)*step(.35,dk)*(1.-uW);
cc*=mix(.72,1.,smoothstep(0.,.34+uL0.z*.12,dl));diffuseColor.rgb*=cc;`)};
  const b=new T.Mesh(g,m);b.receiveShadow=true;b.userData.frei=1;b.renderOrder=1;G.add(b);
  // Zaun rundherum
  const zb=new Bau();ZAUN[W.zaun](zb);const zg=geoVon(zb),P=[],X=L.ax+.75,Z=L.az+.75,nx=Math.round((X*2-1)/2),nz=Math.round((Z*2-1)/2);for(let i=0;i<nx;i++)for(const s of[-1,1])P.push([(-nx/2+i+.5)*(X*2-1)/nx,s*Z,0,(X*2-1)/nx/2]);for(let i=0;i<nz;i++)for(const s of[-1,1])P.push([s*X,(-nz/2+i+.5)*(Z*2-1)/nz,PI/2,(Z*2-1)/nz/2]);
  const o=new T.Object3D(),zi=new T.InstancedMesh(zg,MAT,P.length),zk=new T.InstancedMesh(zg,KON,P.length);P.forEach((p,i)=>{o.position.set(p[0],0,p[1]);o.rotation.set(0,p[2],0);o.scale.set(p[3],1,1);o.updateMatrix();zi.setMatrixAt(i,o.matrix);zk.setMatrixAt(i,o.matrix)});zi.castShadow=true;zi.receiveShadow=true;zi.frustumCulled=zk.frustumCulled=false;G.add(zi,zk);
  // Umgebung: ein paar große Dinge außerhalb
  const rn=HappsKern.wuerfel(L.n*31+5);for(const id of new Set(W.deko)){const q=HM.bau(id),an=W.deko.filter(x=>x===id).length*5,M1=new T.InstancedMesh(q.g,MAT,an),M2=new T.InstancedMesh(q.k,KON,an);for(let i=0;i<an;i++){const s=(1.15+rn()*.6)*(D[id].k<4?2:1),r=q.r*s;const seite=rn()*4|0,w=rn()*2-1,ab=r+1.5+rn()*5;let x,z;if(seite<2){x=(seite?1:-1)*(L.ax+ab);z=w*(L.az+5)}else{z=(seite&1?1:-1)*(L.az+ab);x=w*(L.ax+5);if(z>0&&q.hy>1)z+=2.5}
   o.position.set(x,W.schweb?q.hy*s-2-rn()*4:q.hy*s-(W.wasser?.5:0),z);o.rotation.set(0,rn()*6.3,W.schweb?rn()*.8-.4:0);o.scale.setScalar(s);o.updateMatrix();M1.setMatrixAt(i,o.matrix);M2.setMatrixAt(i,o.matrix)}M1.castShadow=!W.schweb;M1.frustumCulled=M2.frustumCulled=false;G.add(M1,M2)}
  // Schneefall
  if(W.schnee){const n=70,fg=new T.SphereGeometry(.07,5,4),fm=new T.InstancedMesh(fg,new T.MeshBasicMaterial({color:0xffffff}),n);fm.frustumCulled=false;this.flocken={m:fm,p:Array.from({length:n},()=>[Math.random()*2-1,Math.random(),Math.random()*2-1,Math.random()*6])};G.add(fm)}else this.flocken=null;
  this.s.add(G)}
 // Dinge des Levels: je Art ein Netz für alle Stücke
 dinge(S){for(const k in this.sets){const q=this.sets[k];this.s.remove(q.a,q.b);q.a.dispose();q.b.dispose()}this.sets={};const z={};for(const o of S.D)z[o.id]=(z[o.id]||0)+1;const c=new T.Color();
  for(const id in z){const q=HM.bau(id),a=new T.InstancedMesh(q.g,MAT,z[id]),b=new T.InstancedMesh(q.k,KON,z[id]);a.instanceMatrix.setUsage(T.DynamicDrawUsage);b.instanceMatrix=a.instanceMatrix;a.castShadow=true;a.receiveShadow=HM.D[id].k>2;a.frustumCulled=b.frustumCulled=false;const f=HM.D[id].farben;
   if(f){a.setColorAt(0,c.set(0xffffff));b.instanceColor=a.instanceColor;a.instanceColor.setUsage(T.DynamicDrawUsage)}
   this.sets[id]={a,b,n:0,f:f&&f.map(x=>new T.Color(x))};this.s.add(a,b)}
  for(const o of S.D){o.set=this.sets[o.id];o.j=o.set.n++;o.M=new Float32Array(16);o.sk=0;o.neu=1}this.S=S}
 // Nur was im Bild liegt, kommt an die Grafikkarte: spart auf dem Handy rund die Hälfte der Dreiecke
 sichte(){const q={x:this.blick.x,b:this.blick.b,z:this.blick.z+(this.heb||0)*this.blick.b},h=q.b*Math.tan(this.cam.fov*PI/360),w=h*this.cam.aspect*1.32+1.5,v=h*1.62+2,u=h*1.25+1.5;for(const k in this.sets)this.sets[k].n=0;
  for(const o of this.S.D){if(!(o.sk>0)||o.weg)continue;const r=o.m.r+o.m.hy;if(Math.abs(o.x-q.x)>w+r||o.z<q.z-v-r||o.z>q.z+u+r)continue;const s=o.set,n=s.n++;s.a.instanceMatrix.array.set(o.M,n*16);if(s.f){const c=s.f[o.j%s.f.length],A=s.a.instanceColor.array;A[n*3]=c.r;A[n*3+1]=c.g;A[n*3+2]=c.b}}
  for(const k in this.sets){const s=this.sets[k];s.a.count=s.b.count=s.n;s.a.visible=s.b.visible=s.n>0;s.a.instanceMatrix.needsUpdate=true;if(s.f)s.a.instanceColor.needsUpdate=true}}
 lege(o,t){const A=o.M,i=0,s=o.sk;const[x,y,z,w]=o.q,X=x+x,Y=y+y,Z=z+z;
  A[i]=(1-y*Y-z*Z)*s;A[i+1]=(x*Y+w*Z)*s;A[i+2]=(x*Z-w*Y)*s;A[i+4]=(x*Y-w*Z)*s;A[i+5]=(1-x*X-z*Z)*s;A[i+6]=(y*Z+w*X)*s;A[i+8]=(x*Z+w*Y)*s;A[i+9]=(y*Z-w*X)*s;A[i+10]=(1-x*X-y*Y)*s;A[i+12]=o.x;A[i+13]=o.y+(t||0);A[i+14]=o.z;A[i+3]=A[i+7]=A[i+11]=0;A[i+15]=1}
 groesse(W,H,dpr){this.r.setPixelRatio(dpr);this.r.setSize(W,H,false);this.cam.aspect=W/H;this.cam.updateProjectionMatrix();const b=Math.max(1.5,Math.min(2.6,H/360));strich.value.set(b/W*2,b/H*2);this.VW=W;this.VH=H}
 guete(s){this.stufe=s;this.nr=0;const m=[2048,1024,1024,0][s];this.r.shadowMap.enabled=!!m;this.l.castShadow=!!m;if(m&&this.l.shadow.mapSize.x!==m){this.l.shadow.mapSize.set(m,m);if(this.l.shadow.map){this.l.shadow.map.dispose();this.l.shadow.map=null}}MAT.needsUpdate=true}
 // Kamera folgt Happs und weicht zurück, wenn er wächst
 kamera(x,z,R,dt,frei,hebe){const L=this.L,q=this.blick,asp=this.VW/this.VH,breit=(5.6+R*4.1+Math.max(0,R-1.8)*2.4)*(frei||1),hoch=breit*1.35;const f=dt?1-Math.exp(-dt*5):1;const tan=Math.tan(this.cam.fov*PI/360);
  const mx=Math.max(0,L.ax-breit*.36*Math.max(1,asp*.9)),X=Math.max(-mx,Math.min(mx,x));q.x+=(X-q.x)*f;const b=Math.max(breit/(2*tan*asp),hoch/(2*tan));
  // Am vorderen Rand bleibt das Feld im Bild, sonst sieht man dort fast nur Fußboden
  const Z=hebe?z:Math.min(z,Math.max(0,L.az+1.5-b*tan*.62));q.z+=(Z-q.z)*f;q.b+=(b-q.b)*(dt?1-Math.exp(-dt*2.6):1);
  this.heb=(this.heb||0)+((hebe||0)-(this.heb||0))*(dt?1-Math.exp(-dt*3.2):1);const dz=this.heb*q.b; // hebt das Bild an, solange unten das Menü steht
  this.s.fog.near=Math.max(60,q.b*1.7);this.s.fog.far=Math.max(130,q.b*3.4);if(Math.abs(this.cam.far-Math.max(160,q.b*3.6))>12){this.cam.far=Math.max(160,q.b*3.6);this.cam.updateProjectionMatrix()}
  const w=this.wackel;this.wackel=Math.max(0,w-dt*2.4);const wx=Math.sin(this.zeit.value*61)*w*w*.3,wy=Math.cos(this.zeit.value*53)*w*w*.3,a=.98;
  this.cam.position.set(q.x+wx,Math.sin(a)*q.b+wy,q.z+dz+Math.cos(a)*q.b);this.cam.lookAt(q.x+wx,0,q.z+dz-q.b*.012);
  const e=breit*Math.max(.85,Math.min(1.6,asp*1.1))+1.5,sc=this.l.shadow.camera;if(Math.abs((this.se||0)-e)>.6){this.se=e;sc.left=-e;sc.right=e;sc.top=e;sc.bottom=-e;sc.near=5;sc.far=90;sc.updateProjectionMatrix()}
  // Schatten rastet auf Bildpunkten ein, sonst flimmern die Kanten beim Fahren
  const ra=2*this.se/1024*4,lx=Math.round(q.x/ra)*ra,lz=Math.round(q.z/ra)*ra;this.l.position.set(lx-11,30,lz+9);this.l.target.position.set(lx,0,lz)}
 bild(dt){this.zeit.value+=dt;const f=this.flocken;if(f){const o=new T.Object3D(),q=this.blick,b=q.b*.42;f.p.forEach((p,i)=>{p[1]-=dt*.16;if(p[1]<0)p[1]+=1;o.position.set(q.x+p[0]*b+Math.sin(this.zeit.value+p[3])*.6,p[1]*b*.9,q.z+p[2]*b*1.4);o.updateMatrix();f.m.setMatrixAt(i,o.matrix)});f.m.instanceMatrix.needsUpdate=true}
  this.sichte();if(++this.nr%2||this.sL!==this.lev){this.sL=this.lev;this.r.shadowMap.needsUpdate=true}this.r.render(this.s,this.cam)}
 sicht(h,R,an){if(!an){frei.value.z=0;return}const p=this.schirm(h.x,0,h.z-R*.35),q=this.schirm(h.x+R,0,h.z),d=this.r.getPixelRatio();frei.value.x=p.x*d;frei.value.y=(this.VH-p.y)*d;frei.value.z=Math.max(q.x-p.x,14)*1.2*d;frei.value.w=h.z+R*1.25}
 schirm(x,y,z){const v=new T.Vector3(x,y,z).project(this.cam);return{x:(v.x+1)/2*this.VW,y:(1-v.y)/2*this.VH}}
}

// ---------- kleine Bilder der Dinge für Aufgaben und Knöpfe ----------
let ir=null;const ICON={};
// Zeigehand für den ersten Start
const HAND=b=>{const h=0xfffaf0;b.box(5.4,5,2.4,h,0,0,0,{r:1.1});b.stab([-1.7,4,0],[-1.7,11.4,0],1.05,h,{n:10});b.kugel(1.05,h,-1.7,11.4,0,{n:10});for(let i=0;i<3;i++)b.kugel(1.1,h,.1+i*1.15,4.9-i*.35,.5,{n:9,sz:1.1});b.stab([2.2,1.4,.3],[4.4,4.6,.6],1,h,{n:9});b.kugel(1,h,4.4,4.6,.6,{n:9});b.box(5,2.2,2.7,0xe2483d,0,-2,0,{r:.7})};
function icon(id,look){const key=look?'look-'+look.id:id;if(ICON[key])return ICON[key];const N=168;if(!ir){const c=leinwand(N);ir={r:new T.WebGLRenderer({canvas:c,antialias:true,alpha:true,preserveDrawingBuffer:true}),c,s:new T.Scene(),k:new T.PerspectiveCamera(20,1,.1,100)};ir.r.setSize(N,N,false);ir.r.setClearColor(0,0);ir.s.add(new T.HemisphereLight(0xffffff,0xcdb8e0,1.75));const l=new T.DirectionalLight(0xfff0d8,2.5);l.position.set(-3,8,5);ir.s.add(l)}
 const alt=strich.value.clone(),fz=frei.value.z;strich.value.set(5/N,5/N);frei.value.z=0;const G=new T.Group();let r=1;
 if(look){const h=new Gesicht(look);h.setze(0,0,1,0,0,.1,.016,0);h.wand.visible=false;h.g.children[1].position.y=-.02;G.add(h.g);r=1.55;G.position.y=-.25}
 else if(id==='hand'){const b=new Bau();HAND(b);const g=geoVon(b);g.translate(0,-5,0);G.add(new T.Mesh(g,MAT),new T.Mesh(g,KON));G.rotation.set(-.45,0,.18);r=8}
 else{const q=HM.bau(id),m=new T.Mesh(q.g,MAT);if(D[id].farben){m.material=toon();m.material.color.set(D[id].farben[0])}G.add(m,new T.Mesh(q.k,KON));G.rotation.y=D[id].form==='box'?.5:.2;r=q.g.boundingSphere.radius}
 ir.s.add(G);const d=r*6.1;ir.k.position.set(0,d*(look?.72:.5),d*(look?.7:.87));ir.k.lookAt(0,0,0);ir.r.render(ir.s,ir.k);ir.s.remove(G);strich.value.copy(alt);frei.value.z=fz;return ICON[key]=ir.c.toDataURL()}

window.HappsWelt={Buehne,Gesicht,LOOKS,icon,WELT,MAT,KON,toon,geoVon,textur};
})();
