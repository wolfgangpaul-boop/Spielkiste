// Hexenhof: säen, ernten, brauen, füttern und Leuten helfen. Ein Bild, ein Finger, alles passiert auf dem Hof selbst.
(function(){
'use strict';
const T=THREE,H=HexeModelle,K=HofKern,{KRAUT,WARE}=K,PI=Math.PI,TAU=PI*2,$=i=>document.getElementById(i),hyp=Math.hypot,kl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k,RD=(a,b)=>a+Math.random()*(b-a);
let saatz=5;const FZ=()=>(saatz=saatz*16807%2147483647)/2147483647,FR=(a,b)=>a+FZ()*(b-a);
const SP='spielkiste.hexenhof';let s=null;try{s=JSON.parse(localStorage.getItem(SP))}catch(e){}if(!s||s.v!==1)s=K.neu();
let vorlauf=0;const jetzt=()=>Date.now()+vorlauf,PROBE=location.hash==='#spaeter',store=()=>{if(!PROBE)try{localStorage.setItem(SP,JSON.stringify(s))}catch(e){}};
// #spaeter: ein weit gebauter Hof zum Anschauen, wird nie gespeichert
if(PROBE){s=K.neu();s.lv=9;s.x=K.grenze(9)+40;s.lief=60;s.geld=1500;s.bau=K.BAU.filter(b=>b.lv<=8).map(b=>b.id);for(const k in KRAUT)s.n[k]=4;s.n.stern=0;s.n.schleim=2;s.n.ei=2;s.n.quak=1;s.n.bart=2}
const NAME=k=>(KRAUT[k]||WARE[k]).n;

// ---------- Klang: nur aufgenommene Geräusche ----------
const DAT={saat:'wortgarten/pop',ernte:'farben/cork',plumps:'igel/plumps-1',fertig:'hafen/ding',muenze:'park/ding',gross:'park/win',stufe:'wortgarten/win',weh:'happs/bump',happs:'happs/pop',wusch:'pfeile/whoosh',bau:'igel/holz-2',dumpf:'schach/fall',giess:'murmeln/pour',hihi:'flipper/krake-hihi',lacht:'flipper/krake-lacht'},puffer={},roh={};for(const k in DAT)fetch('../sfx/'+DAT[k]+'.mp3').then(r=>r.ok?r.arrayBuffer():null).then(a=>{if(a)roh[k]=a}).catch(()=>{});
const letzt={};function ton(n,v=1,r=1){const k=window.Sound&&Sound.knoten&&Sound.knoten();if(!k)return;if(roh[n]){const a=roh[n];roh[n]=null;k.ctx.decodeAudioData(a,b=>{puffer[n]=b;ton(n,v,r)},()=>{});return}const b=puffer[n],t=k.ctx.currentTime;if(!b||t-(letzt[n]||-1)<.03)return;letzt[n]=t;const q=k.ctx.createBufferSource(),g=k.ctx.createGain();q.buffer=b;q.playbackRate.value=r;g.gain.value=v*.6;q.connect(g).connect(k.master);q.start()}

// ---------- Modelle, die es noch nicht gab ----------
const auge=(b,x,y,z,r)=>{b.kugel(r,0xfffbe8,x,y,z,{n:10,v:0});b.kugel(r*.5,0x24182c,x,y,z+r*.75,{n:8,v:0,fein:1})};
const NEU={
 beet(b){b.box(37,5,37,0x6b4630,0,-1,0,{r:2});for(let i=-1;i<=1;i++)b.kugel(6,0x7d5338,0,3.4,i*11,{n:10,sx:2.7,sy:.42,v:.15});for(const q of[-1,1]){b.box(40,6,3.4,q>0?0xb98052:0x9a6a44,0,0,q*19,{r:1});b.box(3.4,6,40,0xa87448,q*19,0,0,{r:1})}},
 teich(b){b.zyl(17,17,1.4,0x3fb6c8,0,0,0,{n:24,v:0});H.um(13,17.4,(x,z,a,i)=>b.fels(3.6+i%3*.7,i%2?0x9a94a8:0x756f86,x,.6,z));b.zyl(6,6,.8,0x4fae55,-8,1.3,7,{n:14,v:0});b.kugel(1.7,0xff9fc8,-8,2.8,7,{n:8,v:0});b.zyl(9,9,1,0x5fc060,2,1.3,-1,{n:16,v:0})},
 nest(b){b.zyl(16,14,5,0xc99a4a,0,0,0,{n:18});b.ring(15,2.8,0xe2b95a,0,4.4,0,{n:20});for(let i=0;i<9;i++){const a=i*.7;b.stab([Math.cos(a)*11,4,Math.sin(a)*11],[Math.cos(a+.5)*19,6+i%3,Math.sin(a+.5)*19],.6,0xf0cf78,{n:4})}},
 ofen(b){b.zyl(23,21,5,0x756f86,0,0,0,{n:20});b.dreh([[0,4],[20,4],[21,12],[17,25],[9,33],[0,35]],0x4a9a52,0,0,0,{n:20,v:.2});b.kugel(11,0x3f8a48,0,13,14,{n:14,sy:.95});b.kugel(8.4,0x2a1420,0,12,19.6,{n:14,sx:1.1,sy:.85,sz:.7,v:0});b.kugel(5.4,0xff8a1e,0,10.4,22.4,{n:12,sy:.7,sz:.6,v:-.4});b.kugel(3,0xffe25a,0,9.6,24.6,{n:10,sy:.7,sz:.5,v:0});for(let i=-2;i<=2;i++)b.kegel(1.4,3.4,0xfff6e0,i*3.4,16.6-Math.abs(i)*.9,24.6-Math.abs(i),{n:5,rx:PI,v:0});for(const q of[-1,1]){auge(b,q*7,27.6,13,4);b.kegel(3,11,0xfff0d0,q*11,31,-2,{n:8,rz:-q*.45})}for(let i=0;i<4;i++)b.kegel(3-i*.3,6,0xe2483d,0,33-i*5-(i>1?i:0),-6-i*4.4,{n:6,rx:-.5});b.stab([13,20,-10],[17,42,-12],3.4,0x3f8a48,{r1:2.8});b.ring(3.2,1.2,0x2f6b38,17,42,-12,{n:10})},
 schleim(b){b.zyl(6,6,9,0x86e04a,0,0,0,{n:16,v:.15});b.kugel(6.1,0x9bf05a,0,9.4,0,{n:14,sy:.4,v:0});b.zyl(6.8,6.8,3,0x8a5a3a,0,11,0,{n:16});for(const[x,y]of[[-2.4,4],[2,6.6],[1.4,2.8]])b.kugel(1.1,0xd6ff9a,x,y,5.6,{n:7,sz:.4,v:0,fein:1});b.stab([5.6,9,3],[6.4,1.6,3.6],1.6,0x86e04a,{r1:2})},
 ei(b){b.kugel(7,0xd9c2ff,0,8,0,{n:18,sy:1.28,v:.12});for(const[x,y,r]of[[-3,12,1.5],[3.4,9.4,1.8],[-3.4,6,1.7],[1.4,14.6,1.2],[1.6,4.4,1.3]])b.kugel(r,0x7a4ab8,x,y,Math.sqrt(Math.max(4,46-x*x-(y-8)*(y-8)*.62)),{n:9,sz:.35,v:0,fein:1})},
 quak(b){b.zyl(8,8,3,0xd99a4e,0,0,0,{n:20,rx:0});b.zyl(6.8,6.8,1,0x74cc4e,0,2.6,0,{n:20,v:0});for(const q of[-1,1]){b.kugel(2.7,0x74cc4e,q*3.6,4,-5,{n:10,v:0});b.kugel(1.3,0x24182c,q*3.6,6,-5,{n:8,v:0,fein:1})}b.stab([-3.6,3.8,1.4],[0,3.8,3],.7,0x2f6b22,{n:5,fein:1});b.stab([0,3.8,3],[3.6,3.8,1.4],.7,0x2f6b22,{n:5,fein:1})},
 flug(b){b.zyl(9,9,5,0xf7d9a0,0,0,0,{n:20});b.zyl(9.3,9.3,1.8,0xff9ac0,0,4.6,0,{n:20,v:0});b.zyl(6,6,4,0xf7d9a0,0,6.4,0,{n:18});b.zyl(6.3,6.3,1.6,0xff9ac0,0,10,0,{n:18,v:0});b.kugel(2,0xe2483d,0,12.8,0,{n:10,v:0});for(const q of[-1,1])for(let i=0;i<3;i++)b.kugel(5-i,0xffffff,q*(11+i*3),7+i*2.4,-1,{n:10,sy:.42,sz:.35,rz:q*.5,v:.05})},
 riese(b){b.dreh([[0,0],[7,0],[9.4,8],[0,8]],0x8a4ab8,0,0,0,{n:16,v:.2});b.kugel(10.6,0xf0a850,0,11.4,0,{n:16,sy:.7});b.kugel(8,0xffd28a,0,14.4,0,{n:14,sy:.6,v:0});for(const[x,z,c]of[[-4,5,0xe2483d],[4,4,0x5bb04a],[0,7,0x3f8fd6],[-6,1,0xffffff],[6,0,0xe2483d]])b.kugel(1.3,c,x,17-Math.abs(x)*.4,z,{n:7,v:0});b.kugel(2.4,0xe2483d,0,19.6,0,{n:10,v:0})}};
const BILD={kicher:H.flasche(0x7ee04e,0),schlaf:H.flasche(0xff6a5a,1),bart:H.flasche(0xb8743a,2),glotz:H.flasche(0xffa53a,3),feuer:H.flasche(0xff4a1a,1),weg:H.flasche(0x9ad4ff,2),gold:H.flasche(0xffd23a,3),schleim:NEU.schleim,ei:NEU.ei,quak:NEU.quak,flug:NEU.flug,riese:NEU.riese,...H.KRAUT};

// ---------- Szene ----------
const ren=new T.WebGLRenderer({canvas:$('cv'),antialias:true,powerPreference:'high-performance'});ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;
const sz=new T.Scene();sz.background=new T.Color(0x8d968c);const cam=new T.PerspectiveCamera(20,1,40,4000);
const so=new T.DirectionalLight(0xfff0d0,2.3);so.position.set(-150,300,170);so.castShadow=true;so.shadow.mapSize.set(1536,1536);so.shadow.bias=-.001;so.shadow.normalBias=1.2;{const c=so.shadow.camera;c.left=-210;c.right=210;c.top=230;c.bottom=-230;c.near=50;c.far=800}sz.add(new T.HemisphereLight(0xeaf2ff,0x9aa088,1.9),so,so.target);
const KORN=(()=>{const n=128,d=new Uint8Array(n*n*4),G=[8,16,32,5].map(k=>[k,Array.from({length:k*k},FZ)]);for(let j=0;j<n;j++)for(let i=0;i<n;i++)G.forEach(([k,v],e)=>{const x=i/n*k,y=j/n*k,a=x|0,b=y|0,f=x-a,h=y-b,u=f*f*(3-2*f),w=h*h*(3-2*h),q=(p,r)=>v[(r%k)*k+p%k];d[(j*n+i)*4+e]=255*mix(mix(q(a,b),q(a+1,b),u),mix(q(a,b+1),q(a+1,b+1),u),w)});const t=new T.DataTexture(d,n,n,T.RGBAFormat);t.wrapS=t.wrapT=1000;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t})();
// Leben: rund um den Hof ist die Welt bunt, weiter draußen noch fahl. Mit jeder Stufe wächst der bunte Kreis.
const uR={value:170},radius=lv=>150+lv*40,LEB='(1.-smoothstep(-22.,22.,length(q-vec2(0.,40.))-uR))',FAHL='vec3(dot(X,vec3(.35,.5,.15)))*vec3(.97,.93,.95)*.92';
{const m=new T.MeshLambertMaterial({color:0xffffff});m.onBeforeCompile=o=>{o.uniforms.uR=uR;o.uniforms.uN={value:KORN};o.vertexShader=o.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position.xz;');
 o.fragmentShader=o.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vP;uniform sampler2D uN;uniform float uR;').replace('#include <color_fragment>',`
 vec2 p=vP;vec4 a=texture2D(uN,p*.0041),b=texture2D(uN,p*.0078);float n=a.r*.6+b.g*.4;vec2 q=p+(vec2(b.r,b.g)-.5)*34.;
 vec3 g=mix(vec3(.33,.60,.165),vec3(.42,.70,.21),smoothstep(.488,.512,n));g=mix(g,vec3(.265,.52,.15),smoothstep(.588,.612,1.-n));g=mix(g,vec3(.52,.77,.26),smoothstep(.73,.75,b.a*.6+a.b*.4));
 float w=abs(q.y+66.+sin(q.x*.02)*8.)-24.;w=min(w,length(max(abs(q-vec2(0.,8.))-vec2(84.,24.),0.))-16.);w=min(w,max(abs(q.x)-17.,abs(q.y+110.)-50.));
 vec3 e=mix(vec3(.70,.52,.30),vec3(.78,.61,.375),smoothstep(.505,.535,b.r*.5+a.g*.5));g=mix(g,g*.74,smoothstep(5.,3.,w));g=mix(g,e,smoothstep(1.,-1.,w));
 float le=${LEB};vec3 X=g;g=mix(${FAHL},g,le)+vec3(1.,.85,.35)*le*(1.-le)*.9;diffuseColor.rgb=g;`)};
 const b=new T.Mesh(new T.PlaneGeometry(1700,1500).rotateX(-PI/2),m);b.receiveShadow=true;sz.add(b)}
function lebendig(m,name){const v=m.onBeforeCompile,ck=m.customProgramCacheKey();m.onBeforeCompile=o=>{v(o);o.uniforms.uR=uR;o.vertexShader=o.vertexShader.replace('#include <common>','#include <common>\nvarying float vLe;uniform float uR;').replace('#include <project_vertex>',`
 #ifdef USE_INSTANCING
 vec2 q=instanceMatrix[3].xz;
 #else
 vec2 q=modelMatrix[3].xz;
 #endif
 vLe=${LEB};${name==='blume'?'transformed*=vLe*(1.+.5*sin(vLe*3.14159));':'transformed.y*=mix(.86,1.,vLe);'}
 #include <project_vertex>`);o.fragmentShader=o.fragmentShader.replace('#include <common>','#include <common>\nvarying float vLe;').replace('#include <opaque_fragment>',`#include <opaque_fragment>
 vec3 X=gl_FragColor.rgb;gl_FragColor.rgb=mix(${FAHL},X,vLe);`)};m.customProgramCacheKey=()=>ck+'hh'+name;return m}
const LM=lebendig(PM.toon(null,.0002),'b'),LK=lebendig(PM.kontur(.0002),'b'),BM=lebendig(PM.toon(null,.004),'blume');
const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),V=new T.Vector3(),S=new T.Vector3(),FA=new T.Color();
function viele(name,f,L,o={}){if(!L.length)return;const q=H.hol(name,f,o.schw),m=new T.InstancedMesh(q.g,o.mat||LM,L.length);L.forEach(([x,z,k=1,d=0,c],i)=>{M.compose(V.set(x,0,z),Q.setFromEuler(E.set(0,d,0)),S.setScalar(k));m.setMatrixAt(i,M);if(c)m.setColorAt(i,FA.set(c))});m.castShadow=!o.flach;m.frustumCulled=false;sz.add(m);if(q.k&&!o.flach){const k=new T.InstancedMesh(q.k,LK,L.length);k.instanceMatrix=m.instanceMatrix;k.frustumCulled=false;sz.add(k)}}
{const L={},frei=(x,z)=>Math.abs(z+66)>34&&!(Math.abs(x)<112&&z>-60&&z<222)&&!(hyp(x,(z+165))<62);
 for(let z=-420;z<330;z+=38)for(let x=-560;x<560;x+=40){const a=x+FR(-14,14),b=z+FR(-13,13);if(!frei(a,b)||(z>-150&&Math.abs(a)<132)||(z>=-150&&FZ()<.35))continue;const n=['eiche','rund','birke','tanne','rund','krumm','riesenpilz'][FZ()*7|0];(L[n]=L[n]||[]).push([a,b,FR(.85,1.2),FR(0,6)])}
 for(const n in L)viele('b'+n,H.BAUM[n],L[n]);const g=[],b=[],F=[0xffffff,0xffe066,0xffa8d0,0xc8b0ff];for(let i=0;i<420;i++){const x=FR(-420,420),z=FR(-260,300);if(frei(x,z))g.push([x,z,FR(.8,1.5),FR(0,6)])}for(let i=0;i<90;i++){const x=FR(-300,300),z=FR(-240,260);for(let j=0;j<3;j++){const u=x+FR(-13,13),w=z+FR(-10,10);if(frei(u,w))b.push([u,w,FR(.9,1.4),FR(0,6),F[i%4]])}}viele('gras',H.GRAS,g,{mat:BM,flach:1});viele('blume',H.BLUME,b,{mat:BM,flach:1})}
const stell=(n,f,x,z,k=1,d=0,o={})=>{const g=H.netz(n,f,{empf:1,schw:3,...o});g.position.set(x,0,z);g.scale.setScalar(k);g.rotation.y=d;sz.add(g);return g};
// Orte
const HAUS=[0,-172],STAT={kessel:[-58,2,1.25],ofen:[58,2,1.05]},BEET=Array.from({length:12},(_,i)=>[-84+i%3*43,64+(i/3|0)*43]),TIER={frosch1:[72,66],frosch2:[72,108],huhn1:[72,152],huhn2:[72,194]},GO=[[0,-70],[-68,-66],[68,-66]];
const haus={};for(const k of['mauer','schutt','dach','fenster','tuer','kamin','garten'])haus[k]=stell('h'+k,H.haus[k],...HAUS);
stell('lat',H.laterne,-108,-34);stell('lat',H.laterne,100,-34,1,0);
const kessel=(()=>{const g=new T.Group();g.position.set(STAT.kessel[0],0,STAT.kessel[1]);g.scale.setScalar(STAT.kessel[2]);sz.add(g);const N=(n,f,o)=>{const q=H.netz(n,f,{schw:3,...o});g.add(q);return q};N('kf',H.kessel.feuer);const topf=N('kt',H.kessel.topf),l=N('kl',H.kessel.loeffel),fl=[-7,0,7].map(x=>{const q=N('kfl',H.kessel.flamme,{kontur:0,schatten:0});q.position.set(x,1,4);return q}),sud=new T.Mesh(new T.CircleGeometry(11.6,26).rotateX(-PI/2),new T.MeshBasicMaterial({color:0x5a7a8a}));sud.position.y=30;g.add(sud);return{g,topf,l,fl,sud,h:0}})();
const FARBE={kicher:0x7ee04e,schlaf:0xff6a5a,bart:0xb8743a,glotz:0xffa53a,feuer:0xff4a1a,weg:0x9ad4ff,gold:0xffd23a,quak:0x74cc4e,flug:0xff9ac0,riese:0xf0a850};
const ofen=stell('drofen',NEU.ofen,STAT.ofen[0],STAT.ofen[1],STAT.ofen[2]);ofen.h=0;
const beetM=BEET.map(p=>stell('beet',NEU.beet,...p)),platzM={};
const tiere={};for(const k in TIER){const fr=k.startsWith('frosch'),g=stell(fr?'teich':'nest',fr?NEU.teich:NEU.nest,...TIER[k]),f=H.netz(fr?'fros':'huhn',fr?H.frosch:H.huhn,{schw:2.6});f.scale.setScalar(1.35);f.position.y=fr?2:4;g.add(f);tiere[k]={g,f,h:0}}
for(const id of['b2','b3','b4','frosch1','frosch2','huhn1','huhn2','ofen']){const g=stell('bpl',H.bauplatz,0,0);g.visible=false;platzM[id]=g}
const katze=(()=>{const g=new T.Group(),k=H.katze();for(const n of['leib','kopf','schwanz']){const q=H.netz('ka'+n,k[n],{schw:2.4});q.position.set(0,n==='kopf'?10:n==='schwanz'?3:0,n==='kopf'?2:n==='schwanz'?-6:0);g.add(q)}g.position.set(38,0,-128);g.scale.setScalar(1.3);sz.add(g);return g})();
const hexe=(()=>{const g=new T.Group(),o={g,x:-18,z:14,X:-18,Z:14,h:0};for(const[k,y]of[['leib',4],['kopf',17.4],['hut',27.4]]){const q=H.netz('hx'+k,H.HEXE[k],{schw:2.6});q.position.y=y;if(k!=='leib')q.rotation.x=-.28;g.add(q);o[k]=q}g.scale.setScalar(1.15);sz.add(g);return o})();
// Pflanzen: vier je Beet
const PF={};for(const k in KRAUT){const q=H.hol('kr'+k,H.KRAUT[k],2.4),a=new T.InstancedMesh(q.g,PM.MAT,48),b=new T.InstancedMesh(q.k,PM.KON,48);b.instanceMatrix=a.instanceMatrix;a.castShadow=true;for(const m of[a,b]){m.frustumCulled=false;m.count=0;sz.add(m)}PF[k]=[a,b]}

// ---------- Kamera ----------
let cw=1,ch=1,pxE=1,fx=null,fd=1;const NEIG=.7;
function masse(){cw=innerWidth;ch=innerHeight;ren.setPixelRatio(Perf.dpr(2.5));ren.setSize(cw,ch,false);PM.strich.value.set(2/cw,2/ch);cam.aspect=cw/ch;const c=$('fx');fd=Math.min(2,devicePixelRatio||1);c.width=cw*fd;c.height=ch*fd;fx=c.getContext('2d')}
let wackel=0;function kamera(){pxE=Math.min(cw/240,(ch-150)/385);const d=ch/(pxE*2*Math.tan(cam.fov*PI/360)),z=(-26+26/pxE)/Math.sin(NEIG),w=wackel>0?wackel*8:0,x=RD(-w,w),y=RD(-w,w);cam.position.set(x,Math.sin(NEIG)*d+y,Math.cos(NEIG)*d+z);cam.lookAt(x,y,z);cam.near=d*.4;cam.far=d*2.2;cam.updateProjectionMatrix();cam.updateMatrixWorld()}
const pr=(x,y,z)=>{V.set(x,y,z).project(cam);return[(V.x+1)/2*cw,(1-V.y)/2*ch]};addEventListener('resize',masse);

// ---------- Sinnbilder ----------
const SY={};let SN=1;function symbole(){const L=Object.entries({...BILD}),N=128;SN=L.length;const c=document.createElement('canvas');c.width=N*SN;c.height=N;const g=c.getContext('2d'),s2=new T.Scene(),k=new T.PerspectiveCamera(20,1,1,900),l=new T.DirectionalLight(0xfff2dc,2.2);l.position.set(-.5,1,.8);s2.add(new T.HemisphereLight(0xffffff,0xc8b8d0,2.3),l);ren.setPixelRatio(1);ren.setSize(N*2,N*2,false);PM.strich.value.set(5/(N*2),5/(N*2));ren.setClearColor(0,0);
 L.forEach(([n,f],i)=>{const G=H.netz('sy'+n,f,{schw:2.4});G.position.y=40;G.rotation.set(n==='quak'?1:.32,.35,0);s2.add(G);G.updateMatrixWorld(true);const mi=[1e9,1e9,1e9],ma=[-1e9,-1e9,-1e9],p=G.children[0].geometry.attributes.position;for(let j=0;j<p.count;j++){V.fromBufferAttribute(p,j).applyMatrix4(G.matrixWorld);[V.x,V.y,V.z].forEach((v,e)=>{mi[e]=Math.min(mi[e],v);ma[e]=Math.max(ma[e],v)})}const R=Math.max(ma[0]-mi[0],ma[1]-mi[1])/2*1.1+(ma[2]-mi[2])*.06,d=R/Math.tan(PI/18);k.position.set((mi[0]+ma[0])/2,(mi[1]+ma[1])/2,(mi[2]+ma[2])/2+d);k.near=d*.2;k.far=d*3;k.updateProjectionMatrix();ren.render(s2,k);g.drawImage(ren.domElement,i*N,0,N,N);SY[n]=i;s2.remove(G)});
 return new Promise(z=>c.toBlob(b=>{document.documentElement.style.setProperty('--blatt',`url(${URL.createObjectURL(b)})`);document.documentElement.style.setProperty('--sn',SN);z()},'image/png'))}
const ic=(k,g=44)=>`<i class="i" style="--g:${g}px;--p:${SY[k]}"></i>`,MU='<i class="mu"></i>';

// ---------- Kleine Effekte ----------
const teil=[];function funke(x,y,n,f,o={}){for(let i=0;i<n&&teil.length<260;i++){const a=RD(0,TAU),v=RD(.3,1)*(o.v||150);teil.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(o.auf||60),g:o.g==null?380:o.g,r:RD(3,7)*(o.r||1),l:0,L:RD(.4,.9)*(o.l||1),f:Array.isArray(f)?f[i%f.length]:f,a:o.a||0,w:RD(0,6)})}}
function malFx(dt){fx.setTransform(fd,0,0,fd,0,0);fx.clearRect(0,0,cw,ch);for(let i=teil.length;i--;){const p=teil[i];p.l+=dt;if(p.l>p.L){teil[i]=teil[teil.length-1];teil.pop();continue}p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const k=1-p.l/p.L,r=p.r*Math.min(1,k*2);fx.fillStyle=p.f;fx.beginPath();if(p.a===1){for(let j=0;j<10;j++){const a=p.w+p.l*3+j/10*TAU,q=j%2?r*.5:r*1.25;fx[j?'lineTo':'moveTo'](p.x+Math.cos(a)*q,p.y+Math.sin(a)*q)}}else fx.arc(p.x,p.y,r,0,7);fx.fill()}}
const GOLD=['#ffd84a','#fff0a0','#ffb52e'];
function ruf(t,x,y,c=''){const e=document.createElement('div');e.className='ruf '+c;e.textContent=t;e.style.left=kl(x,60,cw-60)+'px';e.style.top=y+'px';document.body.append(e);setTimeout(()=>e.remove(),1500)}
// Ein Sinnbild fliegt im Bogen von a nach b
function flieg(h,a,b,o={}){const e=document.createElement('div');e.className='fl';e.innerHTML=h;document.body.append(e);const mx=(a[0]+b[0])/2+RD(-30,30),my=Math.min(a[1],b[1])-(o.h||60),z=(p,k)=>`translate(${p[0]}px,${p[1]}px) translate(-50%,-50%) scale(${k})`;const an=e.animate([{transform:z(a,o.von||.6)},{transform:z([mx,my],1.15),offset:.45,easing:'ease-in'},{transform:z(b,o.bis||.7)}],{duration:o.d||520,delay:o.w||0,fill:'both'});an.onfinish=()=>{e.remove();o.an&&o.an()}}
const mitte=q=>{const r=q&&q.getBoundingClientRect();return r&&r.width?[r.left+r.width/2,r.top+r.height/2]:[cw/2,ch-60]};

// ---------- Leute ----------
const LEUTE=['bauer','frau','zwerg','ritter','troll','geist','koenig'],leute=[null,null,null],gehend=[];
const goldM=PM.toon({vertexColors:false,color:0xffc928});
function figur(a){const g=new T.Group(),f=H.GAST[a],o={g,a,w:RD(0,6)};for(const k of['leib','kopf','hut']){o[k]=H.netz('g'+a+k,f[k],{schw:2.6});if(k!=='leib'){o[k].position.y=f.h;o[k].rotation.x=-.32}g.add(o[k])}g.scale.setScalar(1.3);sz.add(g);return o}
function kommt(i,neu){const p=s.gast[i],o=figur(p.a),l=GO[i][0]<0||(!GO[i][0]&&Math.random()<.5);o.i=i;o.x=neu?(l?-1:1)*Math.min(230,cw/pxE/2+30):GO[i][0];o.z=GO[i][1];o.da=!neu;leute[i]=o}
function leuteBild(dt){
 for(const o of leute)if(o){const zx=GO[o.i][0],d=zx-o.x,f=H.GAST[o.a];if(Math.abs(d)>1.5){o.x+=Math.sign(d)*Math.min(Math.abs(d),dt*95);o.g.rotation.y=Math.sign(d)*1.1;o.y=Math.abs(Math.sin(zeit*9+o.w))*5}else{if(!o.da){o.da=true;malWunsch()}o.g.rotation.y*=1-Math.min(1,dt*8);const fr=fertigFuer(s.gast[o.i]);o.y=fr?Math.abs(Math.sin(zeit*7+o.w))*8:f.schwebt?3+Math.sin(zeit*2)*2:0;o.kopf.rotation.z=Math.sin(zeit*1.7+o.w)*.06}o.g.position.set(o.x,o.y,o.z)}
 // Was der Trank anrichtet
 for(let i=gehend.length;i--;){const o=gehend[i],g=o.g;o.t+=dt;const t=o.t,l=t-1.7,p=()=>pr(o.x,g.position.y+36,o.z);let y=0,raus=Math.max(0,l)*(o.k==='feuer'?230:o.k==='schlaf'?55:110)*o.r;
  if(t<.35){y=0;g.scale.set(1.3*(1+Math.sin(t*18)*.1),1.3*(1-Math.sin(t*18)*.1),1.3)}else switch(o.k){
   case'schlaf':g.rotation.z=-o.r*Math.min(1,(t-.35)*3)*1.35;y=5+Math.sin(t*3)*2;if(o.p(dt,.45)){const q=p();ruf('Zzz',q[0],q[1]-10,'zz')}break;
   case'bart':if(!o.b){o.b=H.netz('bart',b=>{b.dreh([[0,-30],[4,-22],[8,-8],[7,2],[0,4]],0xb8743a,0,0,0,{n:12,sz:.6,v:.25});for(const q of[-1,1])b.kugel(3.2,0xb8743a,q*4,1,1,{n:9,sx:1.4,sy:.6})},{schw:2});o.b.position.set(0,2.4,5.4);o.kopf.add(o.b)}o.b.scale.setScalar(Math.min(1.15,(t-.35)*1.8));y=Math.abs(Math.sin(t*7))*5;break;
   case'glotz':if(!o.b){o.b=H.netz('glotz',b=>{for(const q of[-1,1])auge(b,q*5,0,0,5)},{schw:2});o.b.position.set(0,7,6);o.kopf.add(o.b)}o.b.scale.setScalar(Math.min(1.25,(t-.35)*3)*(1+Math.sin(t*12)*.12));y=Math.abs(Math.sin(t*6))*4;break;
   case'quak':if(!o.b){o.leib.visible=o.kopf.visible=false;o.b=H.netz('fros',H.frosch,{schw:2.6});o.b.scale.setScalar(1.4);g.add(o.b);o.hut.position.y=8;const q=p();funke(q[0],q[1]+30,26,['#b8f08a','#ffffff'],{v:190,g:0});ton('happs',.7)}y=Math.abs(Math.sin(t*5))*24;if(o.p(dt,.62)){const q=p();ruf('Quak!',q[0],q[1])}break;
   case'flug':y=Math.pow(Math.max(0,t-.35),1.7)*46;g.rotation.z=Math.sin(t*3)*.35;raus=Math.max(0,l)*30*o.r;break;
   case'feuer':y=Math.abs(Math.sin(t*14))*9;{const q=pr(o.x+o.r*8,g.position.y+26,o.z+8);if(t<3.4)funke(q[0],q[1],2,['#ff5a1a','#ffb52e','#ffe27a'],{v:90,auf:30,g:-120,r:1.6})}break;
   case'riese':{const k=1.3+Math.min(1.7,(t-.35)*1.8);g.scale.setScalar(k);y=Math.abs(Math.sin(t*4))*8;if(o.p(dt,.78)){wackel=.22;ton('dumpf',.7,.7)}}break;
   case'weg':o.leib.visible=o.kopf.visible=false;y=Math.abs(Math.sin(t*5))*4;break;
   case'gold':if(!o.b){o.b=1;g.traverse(m=>{if(m.isMesh&&m.material===PM.MAT)m.material=goldM})}y=Math.abs(Math.sin(t*6))*7;if(o.p(dt,.12)){const q=p();funke(q[0]+RD(-20,20),q[1]+RD(0,40),2,GOLD,{a:1,v:50,g:60})}break;
   default:y=Math.abs(Math.sin(t*13))*11;g.rotation.z=Math.sin(t*22)*.14;if(o.p(dt,.5)){const q=p();ruf('Hihi!',q[0],q[1])}}
  if(l>0&&o.k!=='schlaf')g.rotation.y=o.r*1.1;g.position.set(o.x+raus,y,o.z);if(Math.abs(o.x+raus)>cw/pxE/2+60||y>330||t>9){sz.remove(g);gehend.splice(i,1)}}}
const RUF={kicher:'hihi',glotz:'lacht',bart:'lacht'};

// ---------- Handlungen ----------
const fertigFuer=g=>g&&K.reicht(s,g.w);let zeit=0,folge=0,folgeT=0,ruhe=0,gemalt='',bar='saat',modus=null;
const beetPx=i=>pr(BEET[i][0],8,BEET[i][1]);
function erfahr(n,p){s.x+=n;if(p)flieg('<i class="st"></i>',p,mitte($('stufe')),{d:650});const l=K.stufe(s.x);if(l>s.lv){s.lv=l;setTimeout(()=>stufeAuf(l),420)}}
function stufeAuf(l){const N=[...Object.keys(KRAUT).filter(k=>KRAUT[k].lv===l),...Object.keys(WARE).filter(k=>WARE[k].lv===l)];for(const k in KRAUT)if(KRAUT[k].lv===l)s.saat=k;ton('stufe',.9);const e=$('auf');e.innerHTML=`<b>Stufe ${l}</b>${N.length?`<div>${N.map(k=>`<span>${ic(k,64)}${NAME(k)}</span>`).join('')}</div>`:''}`;e.className='';void e.offsetWidth;e.className='an';for(let i=0;i<4;i++)setTimeout(()=>funke(RD(.15,.85)*cw,ch*RD(.25,.5),18,['#ffd84a','#ff8ac0','#9be86a','#8ad0ff'],{a:1,v:230}),i*160);malBar(1);store()}
// Säen und ernten: der Finger fährt über die Beete
function anBeet(i,tippen){const b=s.beet[i],t=jetzt(),p=beetPx(i);if(!b){if(modus==='ernte')return;modus='saat';s.beet[i]={k:s.saat,t};folgeT=0;ton('saat',.5,.8+Math.min(10,folge++)*.05);funke(p[0],p[1],7,['#8a5a3a','#a87448'],{v:80});beetM[i].h=.25;return 1}
 if(K.reif(b,t)){if(modus==='saat')return;modus='ernte';s.beet[i]=null;K.gib(s,b.k,2);ton('ernte',.75,.8+Math.min(12,folge++)*.07);folgeT=0;funke(p[0],p[1]-14,12,['#9be86a','#d8ffa0','#ffe27a'],{v:170});beetM[i].h=.3;const z=mitte(document.querySelector(`#bar [data-saat="${b.k}"]`));for(let j=0;j<2;j++)flieg(ic(b.k,46),[p[0]+j*16-8,p[1]-10],z,{w:j*70,d:560,an:()=>malBar()});erfahr(1);return 1}
 if(tippen){ruf(Math.ceil((b.t+KRAUT[b.k].t*1e3-t)/1e3)+' s',p[0],p[1]-34)}}
const futter=k=>k.startsWith('frosch')?['schleim','klee']:['ei','mohn'];
function anTier(k){const[w,f]=futter(k),b=s.tier[k],t=jetzt(),p=pr(TIER[k][0],18,TIER[k][1]);if(b){if(t<b+WARE[w].t*1e3)return;s.tier[k]=0;K.gib(s,w,1);ton('happs',.7,1.1);funke(p[0],p[1],14,w==='ei'?['#d9c2ff','#ffffff']:['#9bf05a','#d6ff9a'],{v:170});flieg(ic(w,54),p,[cw/2,ch-70],{d:620});tiere[k].h=.4;erfahr(WARE[w].x,p);zeigNeu();return 1}
 if((s.n[f]||0)>0){s.n[f]--;s.tier[k]=t;flieg(ic(f,44),mitte(document.querySelector(`#bar [data-saat="${f}"]`)),p,{d:420,an:()=>{ton('plumps',.6,1.2);tiere[k].h=.4}});malBar();return 1}
 brauche(f)}
function sammle(w){const o=s[w];if(!o.f.length)return;const p=pr(STAT[w][0],14,STAT[w][1]+30);o.f.splice(0).forEach((k,i)=>{K.gib(s,k,1);const g=leute.find((l,j)=>l&&s.gast[j]&&s.gast[j].w[k]&&(s.n[k]||0)<=s.gast[j].w[k]),z=g?pr(GO[g.i][0],60,GO[g.i][1]):[cw/2,ch-70];flieg(ic(k,60),[p[0]+i*20,p[1]],z,{w:i*90,d:620,an:zeigNeu});erfahr(WARE[k].x,p)});ton('fertig',.6);funke(p[0],p[1],16,GOLD,{a:1,v:160});store();return 1}
function brau(k){const w=WARE[k].wo;if(!K.brau(s,k,jetzt())){const o=s[w];if(o.q.length>=K.PLAETZE){ton('weh',.4);return}for(const q in WARE[k].z)if((s.n[q]||0)<WARE[k].z[q]){brauche(q);break}return}
 const e=mitte(document.querySelector(`#bar [data-ware="${k}"]`)),z=pr(STAT[w][0],36,STAT[w][1]);let i=0;for(const q in WARE[k].z)for(let j=0;j<WARE[k].z[q];j++)flieg(ic(q,42),e,z,{w:i++*110,d:480,an:()=>{ton('plumps',.7,RD(.9,1.2));(w==='ofen'?ofen:kessel).h=.35;const p=pr(STAT[w][0],36,STAT[w][1]);funke(p[0],p[1],9,'#'+new T.Color(FARBE[k]).getHexString(),{v:130})}});hexe.X=STAT[w][0]+(w==='ofen'?-34:34);hexe.Z=STAT[w][1]+12;malBar();store();
 // Geht gerade nichts mehr zu brauen, kommen von selbst wieder die Samen
 if(s[w].q.length>=K.PLAETZE||!Object.keys(WARE).some(q=>WARE[q].wo===w&&K.kann(s,q)&&K.reicht(s,WARE[q].z)))setTimeout(()=>{if(bar===w){bar='saat';malBar(1)}},500)}
// Fehlt etwas, zeigt der Hof, wo es herkommt
function brauche(k){ton('weh',.45);if(KRAUT[k]){s.saat=k;bar='saat';malBar(1);const e=document.querySelector(`#bar [data-saat="${k}"]`);e&&e.animate([{transform:'none'},{transform:'scale(1.25)'},{transform:'none'}],{duration:320,iterations:2});return}const w=WARE[k].wo;const o=STAT[w]||TIER[w+'1'],p=pr(o[0],44,o[1]);ruf(NAME(k),p[0],p[1]-20);funke(p[0],p[1],16,GOLD,{a:1});if(tiere[w+'1'])tiere[w+'1'].h=tiere[w+'2'].h=.5}
function gastTipp(i){const g=s.gast[i],o=leute[i];if(!g||!o||!o.da)return;if(!fertigFuer(g)){bar='gast'+i;malBar(1);ton('saat',.3);return}
 K.nimm(s,g.w);const L=K.lohn(g.w),k=Object.keys(g.w).sort((a,b)=>WARE[b].m-WARE[a].m)[0],p=pr(o.x,34,o.z);s.geld+=L.m;s.lief++;s.gast[i]=null;s.wann[i]=jetzt()+(s.lief<2?1200:RD(2500,5000));leute[i]=null;let c=0;gehend.push(Object.assign(o,{t:0,k,r:o.x<0||(!o.x&&Math.random()<.5)?-1:1,p:(dt,n)=>(c+=dt)>=n&&(c=0,true)}));
 ton('giess',.5,1.3);setTimeout(()=>ton(RUF[k]||'gross',.8),260);funke(p[0],p[1],20,['#ff8ac0','#ffd84a','#ffffff'],{a:1,v:190});const n=kl(L.m/5|0,4,14);for(let j=0;j<n;j++)flieg(MU,p,mitte($('geld')),{w:250+j*55,d:600,h:90,an:()=>{ton('muenze',.35,1+j*.05);$('geld').classList.remove('pop');void $('geld').offsetWidth;$('geld').classList.add('pop')}});ruf('+'+L.m,p[0],p[1]-50,'gold');erfahr(L.x,p);if(bar==='gast'+i)bar='saat';malWunsch();malBar(1);store()}
function weiter(i){const o=leute[i];if(!o)return;s.gast[i]=null;s.wann[i]=jetzt()+1500;leute[i]=null;let c=0;gehend.push(Object.assign(o,{t:1.7,k:'nix',r:o.x<=0?-1:1,p:()=>false}));bar='saat';malWunsch();malBar(1);store()}
const bauOrt=id=>id[0]==='b'?[BEET[+id[1]*3-2][0],0,BEET[+id[1]*3-2][1]]:TIER[id]?[TIER[id][0],0,TIER[id][1]]:id==='ofen'?[STAT.ofen[0],0,STAT.ofen[1]]:id==='katze'?[-46,62,-165]:{dach:[0,66,-172],fenster:[-46,62,-165],tuer:[46,62,-165],kamin:[34,92,-182],garten:[46,62,-165]}[id];
function bauen(id){const b=K.BAU.find(q=>q.id===id),o=bauOrt(id),p=pr(...o);if(s.geld<b.p){ton('weh',.4);const g=$('geld');g.classList.remove('nein');void g.offsetWidth;g.classList.add('nein');return}s.geld-=b.p;for(let i=0;i<8;i++)flieg(MU,mitte($('geld')),p,{w:i*45,d:420});setTimeout(()=>{s.bau.push(id);bauT[id]=0;ton('bau',.9);ton('gross',.5);wackel=.25;funke(p[0],p[1],34,['#ffd84a','#ffffff','#e8d2a8'],{a:1,v:260});erfahr(4,p);hofStand();malWunsch();malBar(1);store()},620);s.geld=Math.max(0,s.geld)}
const bauT={};function hofStand(){const h=k=>K.hat(s,k),n=K.beete(s),A=K.angebot(s).map(b=>b.id);for(const k of['dach','fenster','tuer','kamin','garten'])haus[k].visible=h(k);haus.schutt.visible=!h('dach');ofen.visible=h('ofen');katze.visible=h('katze');beetM.forEach((b,i)=>b.visible=i<n);for(const k in tiere)tiere[k].g.visible=h(k);for(const k in platzM){platzM[k].visible=A.includes(k);const o=bauOrt(k);platzM[k].position.set(o[0],0,o[2]);platzM[k].scale.setScalar(k[0]==='b'?1.3:1.1)}}

// ---------- Anzeige ----------
let barT='';function malBar(neu){const F=K.fehlt(s);let h='';
 if(bar==='saat')h=Object.keys(KRAUT).filter(k=>s.lv>=KRAUT[k].lv).map(k=>`<button class="sa${s.saat===k?' an':''}" data-saat="${k}" aria-label="${NAME(k)}">${ic(k,52)}<b>${s.n[k]||0}</b>${F[k]?'<em>!</em>':''}</button>`).join('');
 else if(STAT[bar]){const L=Object.keys(WARE).filter(k=>WARE[k].wo===bar&&K.kann(s,k)).sort((a,b)=>(F[b]?1:0)-(F[a]?1:0)||WARE[b].lv-WARE[a].lv);h=L.map(k=>`<button class="re${K.reicht(s,WARE[k].z)?' ja':''}" data-ware="${k}" aria-label="${NAME(k)}">${F[k]?'<em>!</em>':''}${ic(k,58)}<span>${Object.entries(WARE[k].z).map(([q,n])=>`<u class="${(s.n[q]||0)>=n?'da':''}">${ic(q,28)}${Math.min(s.n[q]||0,99)}/${n}</u>`).join('')}</span></button>`).join('')}
 else{const i=+bar[4],g=s.gast[i];if(!g){bar='saat';return malBar(1)}h=Object.entries(g.w).map(([k,n])=>`<button class="re${(s.n[k]||0)>=n?' ja':''}" data-hol="${k}">${ic(k,58)}<span>${Object.keys(WARE[k].z).map(q=>`<u>${ic(q,28)}${WARE[k].z[q]}</u>`).join('')}</span></button>`).join('')+`<button class="wg" data-weg="${i}">Nächster</button>`}
 if(h!==barT){barT=h;const e=$('bar'),l=e.scrollLeft;e.innerHTML=h;e.scrollLeft=neu?0:l}}
const zeigNeu=()=>{malBar();malWunsch()};
const wuE=[0,1,2].map(i=>{const e=document.createElement('button');e.className='wu';e.hidden=true;e.setAttribute('aria-label','Wunsch');$('welt').append(e);e.addEventListener('pointerup',()=>{ruhe=0;gastTipp(i)});e.t='';return e});
function malWunsch(){s.gast.forEach((g,i)=>{const e=wuE[i],o=leute[i],an=!!(g&&o&&o.da);if(e.hidden===an)e.hidden=!an;if(!an)return;const f=fertigFuer(g),h=Object.entries(g.w).map(([k,n])=>{const d=Math.min(n,s.n[k]||0);return`<span class="${d>=n?'da':''}">${ic(k,Object.keys(g.w).length>2?38:46)}${n>1||d>=n?`<b>${d>=n?'✓':d+'/'+n}</b>`:''}</span>`}).join('')+(f?`<i class="lo">${MU}${K.lohn(g.w).m}</i>`:'');if(h!==e.t){e.t=h;e.innerHTML='<div>'+h+'</div>';e.classList.toggle('ja',!!f)}})}
const schild={};function malSchilder(){const A=K.angebot(s),d=new Set(A.map(b=>b.id));for(const k in schild)if(!d.has(k)){schild[k].remove();delete schild[k]}for(const b of A){let e=schild[b.id];if(!e){e=schild[b.id]=document.createElement('button');e.className='pr';e.innerHTML=MU+b.p;e.setAttribute('aria-label',b.n);e.addEventListener('pointerup',()=>{ruhe=0;bauen(b.id)});$('welt').append(e)}e.classList.toggle('ja',s.geld>=b.p);const o=bauOrt(b.id),p=pr(o[0],o[1]+(platzM[b.id]?4:0),o[2]);e.style.transform=`translate(${p[0]}px,${p[1]}px) translate(-50%,-50%)`}}
// Kessel und Ofen: was gerade kocht und was wartet
const stE={};for(const w in STAT){const e=stE[w]=document.createElement('div');e.className='ko';$('welt').append(e);e.t='';const f=stE[w+'f']=document.createElement('div');f.className='fe';$('welt').append(f);f.t=''}
const tiE={};for(const k in TIER){const e=tiE[k]=document.createElement('div');e.className='ti';$('welt').append(e);e.t=''}
const setz=(e,h)=>{if(e.t!==h){e.t=h;e.innerHTML=h}},ort=(e,p)=>e.style.transform=`translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`;
function malHof(t){for(const w in STAT){const an=K.offen(s,w),o=s[w],q=o.q[0];stE[w].hidden=!an||!o.q.length;stE[w+'f'].hidden=!o.f.length;if(!an)continue;setz(stE[w],o.q.map((x,i)=>`<span${i?'':' class="an"'}>${ic(x.k,i?26:38)}</span>`).join(''));if(q)stE[w].firstChild.style.setProperty('--f',kl((t-q.t)/WARE[q.k].t/1e3)*360+'deg');ort(stE[w],pr(STAT[w][0],w==='ofen'?46:50,STAT[w][1]));setz(stE[w+'f'],o.f.slice(0,4).map(k=>ic(k,50)).join(''));const p=pr(STAT[w][0],4,STAT[w][1]+30);p[1]-=Math.abs(Math.sin(zeit*4))*9;ort(stE[w+'f'],p)}
 for(const k in TIER){const e=tiE[k],an=K.hat(s,k),[w,f]=futter(k),b=s.tier[k],fe=b&&t>=b+WARE[w].t*1e3;e.hidden=!an||(b&&!fe);if(e.hidden)continue;setz(e,fe?ic(w,50):`<span>${ic(f,34)}</span>`);const p=pr(TIER[k][0]+(fe?0:14),fe?14:32,TIER[k][1]+(fe?12:0));if(fe)p[1]-=Math.abs(Math.sin(zeit*4+1))*8;ort(e,p)}}

// ---------- Finger ----------
let finger=null;const beruehrt=new Set();
function treffer(x,y){let b=null,bd=1e9;const p=(id,o,r)=>{const d=hyp(o[0]-x,o[1]-y);if(d<r*pxE&&d<bd){bd=d;b=id}};for(let i=0,n=K.beete(s);i<n;i++)p('beet'+i,beetPx(i),24);for(const k in TIER)if(K.hat(s,k))p(k,pr(TIER[k][0],10,TIER[k][1]),23);for(const w in STAT)if(K.offen(s,w)){p(w,pr(STAT[w][0],20,STAT[w][1]),34);if(s[w].f.length)p('f'+w,pr(STAT[w][0],6,STAT[w][1]+30),24)}for(const o of leute)if(o)p('gast'+o.i,pr(o.x,20,o.z),28);return b}
function wisch(x,y,tippen){const id=treffer(x,y);if(!id||beruehrt.has(id))return id;if(id.startsWith('beet')){beruehrt.add(id);if(anBeet(+id.slice(4),tippen))hexe.h=.2}else if(TIER[id]){beruehrt.add(id);anTier(id)}else if(id[0]==='f'&&STAT[id.slice(1)]){beruehrt.add(id);sammle(id.slice(1))}else if(!tippen&&STAT[id]&&s[id].f.length){beruehrt.add(id);sammle(id)}return id}
const F=$('flaeche');F.addEventListener('pointerdown',e=>{e.preventDefault();if(finger)return;try{F.setPointerCapture(e.pointerId)}catch(_){}ruhe=0;modus=null;folge=0;beruehrt.clear();finger={id:e.pointerId,x:e.clientX,y:e.clientY,z:wisch(e.clientX,e.clientY,1)};if((bar!=='saat')&&!STAT[finger.z]&&!/^gast/.test(finger.z||'')){bar='saat';malBar(1)}});
F.addEventListener('pointermove',e=>{if(!finger||e.pointerId!==finger.id)return;ruhe=0;const n=Math.ceil(hyp(e.clientX-finger.x,e.clientY-finger.y)/12);for(let i=1;i<=n;i++)wisch(mix(finger.x,e.clientX,i/n),mix(finger.y,e.clientY,i/n));if(n>1)finger.z=null;finger.x=e.clientX;finger.y=e.clientY});
const los=e=>{if(!finger||e.pointerId!==finger.id)return;const z=finger.z;finger=null;if(beruehrt.size){malBar();malWunsch();store()}if(e.type!=='pointerup'||!z)return;if(STAT[z]){if(!sammle(z)||bar!==z){bar=z;malBar(1)}}else if(z.startsWith('gast'))gastTipp(+z[4])};F.addEventListener('pointerup',los);F.addEventListener('pointercancel',los);
{const B=$('bar');let x0=0;B.addEventListener('pointerdown',e=>x0=e.clientX);B.addEventListener('pointerup',e=>{if(Math.abs(e.clientX-x0)>12)return;const b=e.target.closest('button');if(!b)return;ruhe=0;const d=b.dataset;if(d.saat){s.saat=d.saat;ton('saat',.4);malBar()}else if(d.ware)brau(d.ware);else if(d.hol)holen(d.hol);else if(d.weg)weiter(+d.weg)})}
function holen(k){const w=WARE[k].wo;if(STAT[w]){bar=w;malBar(1);ton('saat',.4)}}

// ---------- Ein Fingerzeig, wenn länger nichts passiert (am Anfang früher) ----------
function rat(){const t=jetzt(),n=K.beete(s),F=K.fehlt(s),R=[];for(const o of leute)if(o&&o.da&&fertigFuer(s.gast[o.i]))return[pr(o.x,58,o.z)];for(const w in STAT)if(s[w].f.length)return[pr(STAT[w][0],6,STAT[w][1]+30)];for(let i=0;i<n;i++)if(K.reif(s.beet[i],t))R.push(i);
 for(const k in F)if(WARE[k]&&STAT[WARE[k].wo]&&K.reicht(s,WARE[k].z)&&s[WARE[k].wo].q.length<K.PLAETZE){const w=WARE[k].wo;return[bar===w?mitte(document.querySelector(`#bar [data-ware="${k}"]`)):pr(STAT[w][0],20,STAT[w][1])]}
 if(R.length)return[beetPx(R[0]),beetPx(R[R.length-1])];for(const k in TIER)if(K.hat(s,k)&&(s.tier[k]?t>=s.tier[k]+WARE[futter(k)[0]].t*1e3:s.n[futter(k)[1]]>0))return[pr(TIER[k][0],10,TIER[k][1])];
 const L=[];for(let i=0;i<n;i++)if(!s.beet[i])L.push(i);if(L.length){const k=Object.keys(F).find(q=>KRAUT[q]);if(k&&k!==s.saat&&bar==='saat')return[mitte(document.querySelector(`#bar [data-saat="${k}"]`))];return[beetPx(L[0]),beetPx(L[L.length-1])]}return null}

// ---------- Zeitschritt ----------
let laeuft=false,geldZ=s.geld,wT=0;
function pflanzen(t,dt){const n={};for(const k in KRAUT)n[k]=0;for(let i=0;i<12;i++){const b=s.beet[i],m=beetM[i];m.h=Math.max(0,(m.h||0)-dt);m.scale.set(1+m.h*.25,1-m.h*.6,1+m.h*.25);if(!b)continue;const q=kl((t-b.t)/KRAUT[b.k].t/1e3),r=q>=1,g=(r?1.42:.3+.85*q)*(b.k==='klee'?1:.88);for(let j=0;j<4;j++){const x=BEET[i][0]+(j%2?8.6:-8.6),z=BEET[i][1]+(j>1?9:-8),w=r?Math.sin(zeit*5+i+j*1.4)*.13:Math.sin(zeit*2+i+j)*.04,h=r?1+Math.sin(zeit*5+i*2+j)*.05:1;M.compose(V.set(x,4,z),Q.setFromEuler(E.set(0,j*1.3+i,w)),S.set(g,g*h,g));PF[b.k][0].setMatrixAt(n[b.k]++,M)}
  if(r&&Math.random()<dt*.5){const p=beetPx(i);funke(p[0]+RD(-20,20),p[1]-RD(0,30),1,'#fff6b0',{a:1,v:8,auf:20,g:0})}}for(const k in KRAUT){PF[k][0].count=PF[k][1].count=n[k];PF[k][0].instanceMatrix.needsUpdate=true}}
function schritt(dt){zeit+=dt;ruhe+=dt;PM.zeit.value=zeit;wackel=Math.max(0,wackel-dt);const t=jetzt();if((folgeT+=dt)>.6)folge=0;uR.value+=(radius(s.lv)-uR.value)*Math.min(1,dt*1.3);
 for(const w in STAT){if(K.uhr(s,w,t)){ton('fertig',.7,w==='ofen'?.85:1);(w==='ofen'?ofen:kessel).h=.5;const p=pr(STAT[w][0],34,STAT[w][1]);funke(p[0],p[1],20,GOLD,{a:1,v:200});malBar();store()}}
 if(laeuft)for(let i=0,n=s.lv<2?1:s.lv<4?2:3;i<n;i++)if(!s.gast[i]&&t>=s.wann[i]){const da=s.gast.filter(Boolean).map(g=>g.a),L=LEUTE.filter((a,j)=>!da.includes(a)&&(j<3||s.lv>j-1));s.gast[i]={a:s.lief?L[Math.random()*L.length|0]:'bauer',w:K.wunsch(s,Math.random)};kommt(i,1);malBar()}
 pflanzen(t,dt);leuteBild(dt);
 // Kessel, Ofen, Tiere
 const kq=s.kessel.q[0];kessel.h=Math.max(0,kessel.h-dt);{const b=(kq?Math.sin(zeit*18)*.025:0)+kessel.h*.3*Math.sin(zeit*30);kessel.topf.scale.set(1+b,1-b,1+b)}kessel.fl.forEach((f,i)=>{const w=.75+.25*Math.sin(zeit*(9+i*2)+i*2);f.scale.set(.8,w*(kq?1.25:.55),.8)});kessel.sud.material.color.lerp(FA.set(kq?FARBE[kq.k]:s.kessel.f.length?FARBE[s.kessel.f[0]]:0x5a7a8a),Math.min(1,dt*6));const rw=zeit*(kq?5:.7);kessel.l.position.set(Math.cos(rw)*5.5,26,Math.sin(rw)*5.5);kessel.l.rotation.set(-Math.sin(rw)*.25,0,Math.cos(rw)*.25-.2);if(kq&&Math.random()<dt*9){const p=pr(STAT.kessel[0]+RD(-9,9),42,STAT.kessel[1]);funke(p[0],p[1],1,'#'+new T.Color(FARBE[kq.k]).getHexString(),{v:14,auf:50,g:-30,r:.9,l:1.3})}
 ofen.h=Math.max(0,ofen.h-dt);{const b=(s.ofen.q.length?Math.sin(zeit*9)*.03:0)+ofen.h*.3*Math.sin(zeit*26);ofen.scale.set(1.05*(1+b),1.05*(1-b),1.05*(1+b))}if(s.ofen.q.length&&Math.random()<dt*6){const p=pr(STAT.ofen[0]+18,50,STAT.ofen[1]-12);funke(p[0],p[1],1,'rgba(255,255,255,.75)',{v:10,auf:46,g:-20,r:1.8,l:1.6})}
 for(const k in tiere){const o=tiere[k];if(!o.g.visible)continue;o.h=Math.max(0,o.h-dt);const b=s.tier[k],fr=k.startsWith('frosch'),fe=b&&t>=b+WARE[futter(k)[0]].t*1e3;o.f.position.y=(fr?2:4)+(o.h?Math.sin(o.h/.4*PI)*16:fe?Math.abs(Math.sin(zeit*6))*7:!b?Math.max(0,Math.sin(zeit*2.4+TIER[k][1]))*3:0);const q=b&&!fe?1+Math.sin(zeit*7)*.05:1;o.f.scale.set(1.35*q,1.35/q,1.35*q);o.f.rotation.y=Math.sin(zeit*.6+TIER[k][1])*.4}
 for(const id in bauT){const q=bauT[id]+=dt,k=q<.45?q/.45+Math.sin(q/.45*PI)*.25:1,m=haus[id]||(id==='katze'?katze:id==='ofen'?null:tiere[id]&&tiere[id].g);if(m)m.scale.setScalar(k*(id==='katze'?1.3:1));if(id[0]==='b')for(let i=0;i<3;i++)beetM[+id[1]*3-3+i].scale.multiplyScalar(k);if(q>1)delete bauT[id]}
 hexe.h=Math.max(0,hexe.h-dt);{const dx=hexe.X-hexe.x,dz=hexe.Z-hexe.z,d=hyp(dx,dz);if(d>1){const v=Math.min(d,dt*120);hexe.x+=dx/d*v;hexe.z+=dz/d*v;hexe.g.rotation.y=Math.atan2(dx,dz)}else hexe.g.rotation.y+=((kq?-1:.2)-hexe.g.rotation.y)*Math.min(1,dt*6);hexe.g.position.set(hexe.x,d>1?Math.abs(Math.sin(zeit*12))*5:hexe.h*20,hexe.z);hexe.kopf.rotation.z=hexe.hut.rotation.z=Math.sin(zeit*1.6)*.05}
 geldZ+=(s.geld-geldZ)*Math.min(1,dt*5);if(Math.abs(geldZ-s.geld)<.6)geldZ=s.geld;const g=Math.round(geldZ).toLocaleString('de-DE'),ge=$('geld').lastChild;if(ge.textContent!==g)ge.textContent=g;const a=K.grenze(s.lv),b=K.grenze(s.lv+1),st=$('stufe');st.style.setProperty('--f',kl((s.x-a)/(b-a))*100+'%');if(st.firstElementChild.textContent!==''+s.lv)st.firstElementChild.textContent=s.lv;
 if((wT-=dt)<0){wT=.25;malWunsch();hofStand()}}
function anzeige(){const t=jetzt();if(laeuft){malHof(t);malSchilder()}for(const o of leute)if(o&&!wuE[o.i].hidden){const p=pr(o.x,44+(H.GAST[o.a].h>14?8:0),o.z),e=wuE[o.i],b=e.offsetWidth/2+6;ort(e,[kl(p[0],b,cw-b),p[1]])}
 const hd=$('hand'),z=laeuft&&!finger&&ruhe>(s.lief<2?1.6:14)?rat():null;hd.hidden=!z;if(z){const q=(zeit%1.7)/1.7,k=kl((q-.12)/.6),p=z[1]?[mix(z[0][0],z[1][0],k),mix(z[0][1],z[1][1],k)]:[z[0][0],z[0][1]+Math.abs(Math.sin(zeit*4))*9];ort(hd,p);hd.style.opacity=z[1]?Math.min(1,q*9,(1-q)*6):1}}
let vor=0;function lauf(dt){kamera();schritt(dt);ren.render(sz,cam);anzeige();malFx(dt)}
function bild(z){requestAnimationFrame(bild);const dt=Math.min(.05,(z-vor)/1e3||0);vor=z;if(document.hidden||window.__halt)return;lauf(dt)}
function zurueck(){if(bar!=='saat'){bar='saat';malBar(1);return}store();if(parent!==window)parent.postMessage('spielkiste:home','*');else location.href='../index.html'}
$('back').onclick=zurueck;if(window.Zurueck)Zurueck.an({tiefe:()=>bar!=='saat'?2:1,schritt:zurueck});Sound.button($('snd'));addEventListener('pagehide',store);document.addEventListener('contextmenu',e=>e.preventDefault());
(async()=>{await symbole();masse();kamera();hofStand();s.gast.forEach((g,i)=>g&&kommt(i));malBar(1);requestAnimationFrame(bild);$('lade').remove();$('los').onclick=()=>{$('start').remove();document.body.classList.add('an');laeuft=true;ruhe=0}})();
window.__hof={s,lauf,schritt,K,pr,rat,vor:x=>vorlauf+=x*1e3,BEET,STAT,GO,TIER,brau,bauen,gastTipp,get bar(){return bar},set bar(b){bar=b;malBar(1)},gehend,stand:hofStand,treffer};
})();
