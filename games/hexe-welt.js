// Kräuterhexe: die Welt. x nach rechts, z zum Betrachter. Das Hexenhaus steht in der Mitte, der Wald ringsum.
// Norden: Tiefer Wald, Westen: Moor, Osten: Berg. Die Kamera schaut immer aus derselben Richtung.
(function(){
'use strict';
const T=THREE,H=HexeModelle,K=HexeKern,PI=Math.PI,TAU=PI*2,mix=(a,b,k)=>a+(b-a)*k,kl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),glatt=(a,b,x)=>{x=kl((x-a)/(b-a));return x*x*(3-2*x)};
let saat=77;const Z=()=>(saat=saat*16807%2147483647)/2147483647,RD=(a,b)=>a+Z()*(b-a),hyp=Math.hypot;
const android=/Android/i.test(navigator.userAgent),touch=matchMedia('(pointer:coarse)').matches;
const ren=new T.WebGLRenderer({canvas:document.getElementById('cv'),antialias:true,powerPreference:'high-performance'});
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;ren.shadowMap.autoUpdate=false;
const sz=new T.Scene(),cam=new T.PerspectiveCamera(28,1,40,2400);sz.background=new T.Color(0x24503a);
const hemi=new T.HemisphereLight(0xffffff,0xffffff,2),so=new T.DirectionalLight(0xffffff,2);so.castShadow=true;so.shadow.mapSize.set(touch?1024:2048,touch?1024:2048);so.shadow.bias=-.0012;so.shadow.normalBias=1.2;sz.add(hemi,so,so.target);
{const c=so.shadow.camera;c.left=-230;c.right=230;c.top=260;c.bottom=-230;c.near=50;c.far=900}

// ---------- Gelände ----------
const KREIS={wald:[0,0,325],tief:[0,-560,250],moor:[-585,-40,275],berg:[585,-40,275]},TOR={tief:[0,-318],moor:[-316,-22],berg:[316,-22]};
const WEG=[[[0,34],[4,120],[-14,210],[10,300],[0,420],[6,640]],[[0,40],[-90,30],[-190,-30],[-316,-22],[-440,-30]],[[0,40],[100,30],[200,-20],[316,-22],[440,-30]],[[60,30],[92,-60],[60,-180],[0,-318],[10,-430]]];
const TEICH=[[-640,-120,62],[-520,60,50],[-690,60,56],[-560,-190,38],[-740,-50,36],[-600,150,34],[-470,-110,28]];
let offen={};
// Abstand zum Rand des Geländes: innen negativ. alle = auch gesperrte Gebiete zählen
function rand(x,z,alle){let d=1e9;for(const k in KREIS)if(k==='wald'||alle||offen[k]){const c=KREIS[k];d=Math.min(d,hyp(x-c[0],z-c[1])-c[2]);if(TOR[k])d=Math.min(d,hyp(x-TOR[k][0],z-TOR[k][1])-46)}return d}
const strecke=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=kl(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz));return hyp(x-a[0]-dx*t,z-a[1]-dz*t)};
const weich=WEG.map(w=>{const o=[];for(let i=0;i<w.length-1;i++){const p=w[Math.max(0,i-1)],a=w[i],b=w[i+1],n=w[Math.min(w.length-1,i+2)];for(let j=0;j<8;j++){const t=j/8,f=q=>.5*(2*a[q]+(b[q]-p[q])*t+(2*p[q]-5*a[q]+4*b[q]-n[q])*t*t+(3*a[q]-p[q]-3*b[q]+n[q])*t*t*t);o.push([f(0),f(1)])}}o.push(w[w.length-1]);return o});
const wegD=(x,z)=>{let d=1e9;for(const w of weich)for(let i=0;i<w.length-1;i++)d=Math.min(d,strecke(x,z,w[i],w[i+1]));return Math.min(d,Math.max(0,hyp(x*.8,(z-48)*1.25)-64))};
const teichD=(x,z)=>{let d=1e9;for(const t of TEICH)d=Math.min(d,hyp(x-t[0],(z-t[1])*1.15)-t[2]);return d};

const BW=2300,BH=1700,BX=0,BZ=-120;
{const c=document.createElement('canvas'),k=.5;c.width=BW*k;c.height=BH*k;const g=c.getContext('2d'),X=x=>(x-BX+BW/2)*k,Y=z=>(z-BZ+BH/2)*k;g.fillStyle='#000';g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='lighter';g.filter='blur(4px)';g.lineCap=g.lineJoin='round';
 g.strokeStyle='#f00';g.fillStyle='#f00';weich.forEach((w,i)=>{g.lineWidth=(i?25:36)*k;g.beginPath();w.forEach((p,j)=>g[j?'lineTo':'moveTo'](X(p[0]),Y(p[1])));g.stroke()});g.beginPath();g.ellipse(X(0),Y(48),86*k,54*k,0,0,7);g.fill();
 g.fillStyle='#0f0';for(const t of TEICH){g.beginPath();g.ellipse(X(t[0]),Y(t[1]),t[2]*k,t[2]/1.15*k,0,0,7);g.fill()}g.filter='none';
 var maske=new T.CanvasTexture(c);maske.flipY=false}
const KORN=(()=>{const n=128,d=new Uint8Array(n*n*4);let s=9;const z=()=>(s=s*16807%2147483647)/2147483647,G=[8,16,32,5].map(k=>[k,Array.from({length:k*k},z)]);for(let j=0;j<n;j++)for(let i=0;i<n;i++)G.forEach(([k,v],e)=>{const x=i/n*k,y=j/n*k,a=x|0,b=y|0,f=x-a,h=y-b,u=f*f*(3-2*f),w=h*h*(3-2*h),q=(p,r)=>v[(r%k)*k+p%k];d[(j*n+i)*4+e]=255*mix(mix(q(a,b),q(a+1,b),u),mix(q(a,b+1),q(a+1,b+1),u),w)});const t=new T.DataTexture(d,n,n,T.RGBAFormat);t.wrapS=t.wrapT=1000;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t})();
// Leben: wo schon jemandem geholfen wurde, ist die Welt bunt, sonst fahl. Eine kleine Karte, die alle Werkstoffe lesen.
const LN=128,LW=880,LD=new Uint8Array(LN*LN*4),lebT=new T.DataTexture(LD,LN,LN,T.RGBAFormat);lebT.minFilter=lebT.magFilter=T.LinearFilter;lebT.needsUpdate=true;const uL={value:lebT};
function stempel(x,z,r){const k=LN/LW,cx=(x/LW+.5)*LN-.5,cz=(z/LW+.5)*LN-.5,q=r*k;for(let j=Math.max(0,Math.ceil(cz-q));j<=Math.min(LN-1,cz+q);j++)for(let i=Math.max(0,Math.ceil(cx-q));i<=Math.min(LN-1,cx+q);i++){const v=255*(1-glatt(q*.55,q,hyp(i-cx,j-cz))),o=(j*LN+i)*4;if(v>LD[o])LD[o]=v}lebT.needsUpdate=true}
const lebt=(x,z)=>{const i=Math.round((x/LW+.5)*LN-.5),j=Math.round((z/LW+.5)*LN-.5);return i<0||j<0||i>=LN||j>=LN?1:LD[(j*LN+i)*4]/255};
const wachs=[];function belebe(x,z,r,l=1,s){if(s)s.land.push([Math.round(x),Math.round(z),r]);wachs.push({x,z,r,l,t:0})}
const uB={uL,uM:{value:maske},uN:{value:KORN},uT:{value:0},uAuf:{value:new T.Vector3()},uNa:{value:0}};
{const m=new T.MeshLambertMaterial({color:0xffffff});m.onBeforeCompile=s=>{Object.assign(s.uniforms,uB);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position.xz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec2 vP;uniform sampler2D uM,uN,uL;uniform float uT,uNa;uniform vec3 uAuf;
float st(float a,float w,float x){return smoothstep(a-w,a+w,x);}`).replace('#include <color_fragment>',`
 vec2 p=vP;vec4 n1=texture2D(uN,p*.0041),n2=texture2D(uN,p*.0078);float n=n1.r*.6+n2.g*.4,f=n2.b;
 vec2 q=p+(vec2(n2.r,n2.g)-.5)*26.+(vec2(n1.g,n1.b)-.5)*30.;
 float dT=length(q-vec2(${KREIS.tief[0]}.,${KREIS.tief[1]}.))-${KREIS.tief[2]+22}.,dM=length(q-vec2(${KREIS.moor[0]}.,${KREIS.moor[1]}.))-${KREIS.moor[2]+12}.,dB=length(q-vec2(${KREIS.berg[0]}.,${KREIS.berg[1]}.))-${KREIS.berg[2]+12}.,dW=length(q)-${KREIS.wald[2]+6}.;
 vec3 g=mix(vec3(.330,.600,.165),vec3(.420,.700,.210),st(.50,.012,n));g=mix(g,vec3(.265,.520,.150),st(.60,.012,1.-n));g=mix(g,vec3(.52,.77,.26),st(.74,.01,n2.a*.6+n1.b*.4));
 vec3 gt=mix(vec3(.115,.330,.235),vec3(.155,.410,.270),st(.50,.012,n));gt=mix(gt,vec3(.23,.24,.42),st(.62,.012,1.-n)*.55);
 vec3 gm=mix(vec3(.300,.390,.130),vec3(.385,.470,.165),st(.50,.012,n));gm=mix(gm,vec3(.235,.250,.120),st(.58,.012,1.-n));
 vec3 gb=mix(vec3(.47,.54,.78),vec3(.62,.70,.89),st(.42,.012,n));gb=mix(gb,vec3(.36,.36,.58),st(.63,.012,1.-n));
 float w=.6;g=mix(g,gt,st(0.,w,-dT));g=mix(g,gm,st(0.,w,-dM));g=mix(g,gb,st(0.,w,-dB));
 // draußen unter den Bäumen: dunkler Waldboden
 float aus=min(min(dW,dT),min(dM,dB));g=mix(g,g*vec3(.52,.62,.66),st(6.,5.,aus));
 vec4 k=texture2D(uM,(p-vec2(${BX}.,${BZ}.))/vec2(${BW}.,${BH}.)+.5);
 float r=k.r+(n2.g-.5)*.42;vec3 e=mix(vec3(.700,.520,.300),vec3(.780,.610,.375),st(.52,.015,n2.r*.5+n1.g*.5));e=mix(e,vec3(.56,.40,.23),st(.70,.01,texture2D(uN,p*.013).b));e=mix(e,vec3(.62,.60,.72),st(0.,w,-dB));e=mix(e,vec3(.40,.34,.30),st(0.,w,-dT)*.7);
 g=mix(g,g*.72,st(.36,.03,r));g=mix(g,e,st(.47,.02,r));
 float t=k.g+(n2.r-.5)*.30;vec3 wa=mix(vec3(.075,.330,.330),vec3(.110,.430,.405),st(.50,.02,texture2D(uN,p*.009+vec2(uT*.010,uT*.006)).r));
 float wl=texture2D(uN,p*vec2(.013,.030)+vec2(uT*.018,-uT*.012)).g+texture2D(uN,p*vec2(.017,.036)-vec2(uT*.014,uT*.010)).r;wa=mix(wa,vec3(.62,.93,.84),st(1.27,.010,wl)*.75);
 g=mix(g,vec3(.17,.17,.09),st(.40,.04,t));g=mix(g,vec3(.55,.62,.30),st(.47,.012,t)*(1.-st(.51,.012,t)));g=mix(g,wa,st(.51,.012,t));

 float le=smoothstep(.30,.62,texture2D(uL,p/880.+.5).r+(n2.g-.5)*.34),gu=dot(g,vec3(.35,.5,.15));
 g=mix(vec3(gu)*vec3(.96,.88,.86)*.92+.02,g,le);g+=vec3(1.,.85,.35)*le*(1.-le)*1.1;
 diffuseColor.rgb=g;`)};
 const b=new T.Mesh(new T.PlaneGeometry(BW,BH,8,6).rotateX(-PI/2).translate(BX,0,BZ),m);b.receiveShadow=true;b.renderOrder=5;sz.add(b)}

// ---------- Werkstoffe für hohe Dinge: Was die Hexe verdeckt, wird um sie herum durchscheinend ----------
const frei={value:{x:0,y:0,z:0,w:0}};
function luftig(m,name){const v=m.onBeforeCompile;m.onBeforeCompile=s=>{v(s);s.uniforms.uF=frei;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vFz;').replace('#include <project_vertex>',`#include <project_vertex>
 vec4 fq=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 fq=instanceMatrix*fq;
 #endif
 vFz=(modelMatrix*fq).z;`);
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vFz;uniform vec4 uF;').replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
 if(uF.z>0.&&vFz>uF.w){float fd=length(gl_FragCoord.xy-uF.xy)/uF.z;if(fd<1.3&&fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))))>.22+.78*smoothstep(.8,1.3,fd))discard;}`)};m.customProgramCacheKey=()=>'hx'+name;return m}
// Fahl oder bunt, je nach Leben am Standort. blume: wächst erst mit dem Leben aus dem Boden
function lebendig(m,name){const v=m.onBeforeCompile,ck=m.customProgramCacheKey?m.customProgramCacheKey():'';m.onBeforeCompile=s=>{v&&v(s);s.uniforms.uL=uL;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vLe;uniform sampler2D uL;').replace('#include <project_vertex>',`vLe=0.;
 #ifdef USE_INSTANCING
 vLe=smoothstep(.2,.8,texture2D(uL,instanceMatrix[3].xz/880.+.5).r);
 #endif
 ${name==='blume'?'transformed*=vLe*(1.+.5*sin(vLe*3.14159));':'transformed.y*=mix(.84,1.,vLe);'}
#include <project_vertex>`);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vLe;').replace('#include <opaque_fragment>','#include <opaque_fragment>\n gl_FragColor.rgb=mix(vec3(dot(gl_FragColor.rgb,vec3(.35,.5,.15)))*vec3(.96,.88,.86)*.95,gl_FragColor.rgb,vLe);')};m.customProgramCacheKey=()=>ck+'le'+name;return m}
const LM=lebendig(luftig(PM.toon(null,.0002),'m'),'baum'),LK=lebendig(luftig(PM.kontur(.0002),'k'),'baum'),GM=lebendig(PM.toon(null,.004),'gras'),BM=lebendig(PM.toon(null,.004),'blume');
// Wer bleibt, baut sich hier etwas
const HUETTE=[[100,128],[-142,84],[74,196],[-84,186],[148,58],[150,-52],[-150,-74]];

// Kopien nach Feldern sortiert, damit nur gezeichnet wird, was zu sehen ist
const M4=new T.Matrix4(),QU=new T.Quaternion(),EU=new T.Euler(),V1=new T.Vector3(),V2=new T.Vector3(),FA=new T.Color();
function pflanzen(name,f,L,o={}){const q=H.hol(name,f,o.schw),F=new Map(),feld=o.feld||330;for(const l of L){const k=Math.floor(l[0]/feld)+','+Math.floor(l[1]/feld);(F.get(k)||F.set(k,[]).get(k)).push(l)}
 for(const G of F.values()){const m=new T.InstancedMesh(q.g,o.mat||LM,G.length);G.forEach(([x,z,s=1,d=0,c],i)=>{M4.compose(V1.set(x,0,z),QU.setFromEuler(EU.set(0,d,0)),V2.set(s,s*(o.hoch||1),s));m.setMatrixAt(i,M4);if(c!=null)m.setColorAt(i,FA.set(c))});m.computeBoundingSphere();m.castShadow=!!o.schatten;sz.add(m);if(q.k&&o.kontur!==0){const k=new T.InstancedMesh(q.k,o.kon||LK,G.length);k.instanceMatrix=m.instanceMatrix;k.boundingSphere=m.boundingSphere;sz.add(k)}}}
const wo=(x,z)=>{const D=k=>hyp(x-KREIS[k][0],z-KREIS[k][1])-KREIS[k][2];return['tief','moor','berg'].map(k=>[D(k),k]).concat([[D('wald'),'wald']]).sort((a,b)=>a[0]-b[0])[0][1]};
{const L={},setz=(n,x,z,s,d,c)=>(L[n]=L[n]||[]).push([x,z,s,d,c]),AR={wald:['eiche','rund','birke','tanne','rund'],tief:['krumm','krumm','riesenpilz','tanne'],moor:['weide','tot','weide','schilf'],berg:['schneetanne','schneetanne','kristall','fels']};
 // Rand: dicht. Weiter hinten einfache Bäume
 for(let z=-960;z<520;z+=33)for(let x=-1010;x<1010;x+=35){const a=x+RD(-13,13)+(Math.round(z/33)&1)*17,b=z+RD(-12,12),d=rand(a,b,1);if(d<13||d>215)continue;if(wegD(a,b)<27)continue;const w=wo(a,b);if(d<62){const A=AR[w];setz(A[Z()*A.length|0],a,b,RD(.85,1.25),RD(0,6))}else setz(w==='berg'||Z()<.4?'fernt':'fern',a,b,RD(1,1.5),RD(0,6))}
 // innen: einzelne Bäume und Kleinkram
 const G=HUETTE.map(h=>[h[0],h[1],30]),frei=(x,z,r)=>G.every(g=>hyp(g[0]-x,g[1]-z)>g[2]+r),wurf=(w,n,arten,r,s0,s1)=>{const c=KREIS[w];for(let i=0,v=0;i<n&&v<900;v++){const a=RD(0,TAU),q=Math.sqrt(Z())*(c[2]-16),x=c[0]+Math.cos(a)*q,z=c[1]+Math.sin(a)*q;if(hyp(x,z)<130||wegD(x,z)<r+12||teichD(x,z)<r+4||!frei(x,z,r))continue;G.push([x,z,r]);setz(arten[i%arten.length],x,z,RD(s0,s1),RD(0,6));i++}};
 wurf('wald',20,['birke','rund','eiche'],24,.8,1.05);wurf('wald',18,['busch','farn','stumpf','fels','farn'],12,.7,1.1);
 wurf('tief',8,['krumm','riesenpilz'],26,.85,1.1);wurf('tief',22,['farn','farn','stumpf','busch'],11,.8,1.2);
 wurf('moor',6,['tot','weide'],24,.8,1);wurf('moor',12,['farn','stumpf','fels'],11,.7,1);
 wurf('berg',8,['schneetanne','kristall'],24,.8,1.05);wurf('berg',12,['fels','fels','kristall'],12,.45,.75);
 for(const t of TEICH)for(let i=0;i<9;i++){const a=RD(0,TAU);setz('schilf',t[0]+Math.cos(a)*(t[2]+3),t[1]+Math.sin(a)*(t[2]+3)/1.15,RD(.7,1.1),RD(0,6))}
 var baeume=['birke','rund','eiche'].flatMap(n=>(L[n]||[]).filter(b=>hyp(b[0],b[1])<300));
 for(const n in L){const fern=n.startsWith('fern');pflanzen('b'+n,H.BAUM[n],L[n],{schatten:!fern,kontur:fern?0:1})}
 var hindernis=G;
 const gr=[],bl=[],FB=[0xffffff,0xffe066,0xffa8d0,0xc8b0ff];for(let i=0;i<5200&&gr.length<1050;i++){const k=['wald','wald','tief','moor'][i%4],c=KREIS[k],a=RD(0,TAU),q=Math.sqrt(Z())*c[2],x=c[0]+Math.cos(a)*q,z=c[1]+Math.sin(a)*q;if(wegD(x,z)<16||teichD(x,z)<4)continue;gr.push([x,z,RD(.8,1.4),RD(0,6),k==='tief'?0x5fb0a0:k==='moor'?0xd0c070:0xffffff])}
 for(let i=0;i<120;i++){const a=RD(0,TAU),q=Math.sqrt(Z())*300,x=Math.cos(a)*q,z=Math.sin(a)*q,f=FB[i%4];if(wegD(x,z)<22)continue;for(let j=0;j<5;j++)bl.push([x+RD(-15,15),z+RD(-12,12),RD(.8,1.2),RD(0,6),f])}
 pflanzen('gras',H.GRAS,gr,{mat:GM,kontur:0,feld:260});pflanzen('blume',H.BLUME,bl,{mat:BM,kontur:0,feld:260})}

// ---------- Hof ----------
const stell=(name,f,x,z,o={})=>{const g=H.netz(name,f,{empf:1,...o});g.position.set(x,o.y||0,z);g.rotation.y=o.d||0;g.scale.setScalar(o.s||1);(o.in||sz).add(g);return g};
const LMO={mat:LM};
const TH={x:44,z:26},HO={x:-2,z:-44},KE={x:-45,z:30};
// Haus: Mauern stehen, die anderen Teile kommen beim Bauen dazu
const HT0={mauer:stell('hmauer',H.haus.mauer,HO.x,HO.z,{schw:3.4}),schutt:stell('hschutt',H.haus.schutt,HO.x,HO.z,{schw:3})};
for(const k of['dach','fenster','tuer','kamin','garten']){HT0[k]=stell('h'+k,H.haus[k],HO.x,HO.z,{schw:k==='dach'?4:3});HT0[k].visible=false}
const hausFall={};
function hausTeil(k,neu){HT0[k].visible=true;if(k==='dach')HT0.schutt.visible=false;if(neu)hausFall[k]=0}
// Das nächste Stück schimmert schon golden an seinem Platz
const geistM=new T.MeshBasicMaterial({color:0xffd23a,transparent:true,opacity:.4,depthWrite:false}),geist=new T.Mesh(H.hol('hfenster',H.haus.fenster,3).g,geistM);geist.position.set(HO.x,0,HO.z);geist.visible=false;sz.add(geist);
const HORT={fenster:[19,27,-20],dach:[-2,84,-30],tuer:[-2,16,-12],garten:[26,10,-14],kamin:[25,84,-54]};
function hausGeist(k){geist.visible=!!k;if(k){geist.geometry=H.hol('h'+k,H.haus[k],3).g;geist.n=k}}
function hausBild(dt,s){HT0.mauer.rotation.z=HT0.dach.visible?0:-.045;if(geist.visible){const ja=s.geld>=(K.ziel(s)||{p:1e9}).p;geistM.opacity=ja?.5+.3*Math.sin(zeit*6):.2+.06*Math.sin(zeit*2);if(Math.random()<dt*(ja?16:3)){const o=HORT[geist.n];funke({x:o[0]+RD(-22,22),y:o[1]+RD(-10,14),z:o[2]+12,k:1,f:0xffe98a,s:RD(6,11),l:.7})}}
 for(const k in hausFall){const g=HT0[k],q=hausFall[k]+=dt;if(k==='dach'||k==='kamin'){const f=q<.55?1-Math.pow(q/.55,2):0;g.position.y=f*150;const n=q>.55?Math.sin(Math.min(1,(q-.55)/.5)*PI*2.5)*.12*(1-Math.min(1,(q-.55)/.5)):0;g.scale.set(1+n,1-n,1+n);if(q>=.55&&q-dt<.55){R.wackel=.35;puff(HO.x,46,HO.z+26,22,{k:2,f:0xe8d2a8,s:18,h:30,v:70,g:20,l:1});R.ton&&R.ton('stampf')}}else{const n=Math.min(1,q/.5);g.scale.setScalar(n+Math.sin(n*PI)*.18)}if(q>1.2){g.position.y=0;g.scale.setScalar(1);delete hausFall[k]}}}
// Der Kessel und die Flasche, die gerade fertig wird
const sudM=f=>new T.ShaderMaterial({uniforms:{uC:{value:new T.Color(f)},uT:uB.uT,uN:{value:KORN},uW:{value:0}},vertexShader:'varying vec2 v;void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 v;uniform vec3 uC;uniform float uT,uW;uniform sampler2D uN;void main(){float r=length(v)/11.6,a=atan(v.y,v.x)+uT*(.5+uW)+r*(2.+uW*2.);float n=texture2D(uN,vec2(cos(a),sin(a))*r*.16+uT*.01).g,s=sin(a*3.+r*5.);vec3 c=mix(uC*.62,uC,smoothstep(-.12,.12,s+n-.5));c=mix(c,uC*1.25+.18,smoothstep(.66,.69,n));c=mix(c,uC*.35,smoothstep(.86,.98,r));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`}),sudG=new T.CircleGeometry(11.6,28).rotateX(-PI/2);
const ko=(()=>{const g=new T.Group();g.position.set(KE.x,0,KE.z);sz.add(g);stell('kfeuer',H.kessel.feuer,0,0,{in:g});const topf=stell('ktopf',H.kessel.topf,0,0,{in:g}),loeffel=stell('kloeffel',H.kessel.loeffel,0,0,{in:g}),flammen=[0,1,2].map(i=>{const q=stell('kflamme',H.kessel.flamme,[-7,0,7][i],4,{in:g,kontur:0,s:[.7,.9,.65][i],schatten:0});q.position.y=1;return q}),sud=new T.Mesh(sudG,sudM('#5a7a8a'));sud.position.y=30;g.add(sud);
 return{topf,loeffel,flammen,sud,c:new T.Color('#5a7a8a'),soll:new T.Color('#5a7a8a'),rw:0,huepf:0}})();
function kesselBild(dt,s){const o=ko,an=!!s.koch;for(const[i,f]of o.flammen.entries()){const w=.8+.25*Math.sin(zeit*(9+i*2)+i*2);f.scale.set([.7,.9,.65][i],[.7,.9,.65][i]*w*(an?1.6:.7),[.7,.9,.65][i])}
 const U=o.sud.material.uniforms;U.uW.value+=((an?5:0)-U.uW.value)*Math.min(1,dt*5);o.c.lerp(o.soll,Math.min(1,dt*9));U.uC.value.copy(o.c);o.rw+=dt*(an?12:.6);o.loeffel.position.set(Math.cos(o.rw)*5.5,26,Math.sin(o.rw)*5.5);o.loeffel.rotation.set(-Math.sin(o.rw)*.25,0,Math.cos(o.rw)*.25-.2);
 o.huepf=Math.max(0,o.huepf-dt);const b=(an?Math.sin(zeit*22)*.05:0)+(o.huepf>0?Math.sin(o.huepf*26)*.1:0);o.topf.scale.set(1+b,1-b,1+b);o.topf.position.y=an?Math.abs(Math.sin(zeit*16))*3:0;
 if(Math.random()<dt*(an?26:2)){const a=RD(0,TAU),r=RD(0,9);funke({x:KE.x+Math.cos(a)*r,y:32,z:KE.z+Math.sin(a)*r,vy:RD(14,40),k:3,f:FA.copy(o.c).lerp(c1.set(0xffffff),.35).getHex(),s:RD(3,9),l:RD(.5,1)})}}
const theke=stell('theke',H.theke,TH.x,TH.z,{schw:3});
stell('lat',H.laterne,-24,74);stell('lat',H.laterne,104,72,{d:PI});
const dornen={};for(const k in TOR){const g=new T.Group();g.position.set(TOR[k][0],0,TOR[k][1]);if(k!=='tief')g.rotation.y=PI/2;sz.add(g);for(let i=-2;i<=2;i++){const d=stell('dorn',H.BAUM.dorn,i*17,(i&1)*8,{in:g,s:1.15,d:i*.3});d.userData.i=i}g.t=0;dornen[k]=g}

// Leuchten: weiche Lichtflecken bei Nacht
const scheinT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.35,'rgba(255,255,255,.42)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const scheine=[],EB=new T.PlaneGeometry(1,1);function schein(x,y,z,r,f,a,tag=0,eltern=sz){const m=new T.Mesh(EB,new T.MeshBasicMaterial({map:scheinT,color:f,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:0}));m.position.set(x,y,z);m.scale.setScalar(r);m.userData={a,tag};m.renderOrder=20;eltern.add(m);scheine.push(m);return m}
schein(KE.x,10,KE.z+16,86,0xff8a2a,.8,.35);const fensterS=[schein(-21,24,-8,62,0xffc25a,.75),schein(17,24,-8,62,0xffc25a,.75)];schein(-17,24,76,66,0xffcf6a,.85);schein(97,24,72,66,0xffcf6a,.85);schein(TH.x,30,TH.z+12,80,0xffc25a,.5);

// ---------- Teilchen ----------
// Art: 0 weicher Punkt, 1 Stern, 2 Wolke, 3 Blase, 4 Herz, 5 Note, 6 Z, 7 Blatt, 8 Flamme
const TN=420,teil=[];const tg=new T.PlaneGeometry(1,1),tm=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`attribute vec4 aP,aC;attribute vec2 aK;varying vec2 u;varying vec4 c;varying float k;void main(){float s=sin(aK.y),o=cos(aK.y);u=position.xy*2.;c=aC;k=aK.x;vec4 p=viewMatrix*vec4(aP.xyz,1.);p.xy+=mat2(o,s,-s,o)*position.xy*aP.w;p.z+=14.;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`varying vec2 u;varying vec4 c;varying float k;float sg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
void main(){float r=length(u),a=1.,w=fwidth(r)*1.2;vec3 f=c.rgb;
 if(k<.5)a=pow(max(0.,1.-r),1.6);
 else if(k<1.5){float q=atan(u.x,u.y),z=abs(fract(q/1.2566+.5)-.5)*2.;a=smoothstep(w,-w,r-mix(.40,.95,pow(z,1.5)));f=mix(f,vec3(1.),.5*step(r,.3));}
 else if(k<2.5){float q=atan(u.y,u.x);float d=r-(.74+.12*abs(sin(q*2.5)));a=smoothstep(w,-w,d);f=mix(f*.78,f,smoothstep(.05,-.05,length(u-vec2(-.15,.2))-.6));}
 else if(k<3.5){a=smoothstep(w,-w,r-.9)*mix(.22,1.,smoothstep(.70,.80,r));a=max(a,smoothstep(w,-w,length(u-vec2(-.35,.4))-.16));f=mix(f,vec3(1.),.35);}
 else if(k<4.5){vec2 p=vec2(abs(u.x),u.y*.95+.18-abs(u.x)*.55);a=smoothstep(w,-w,length(p)-.72);}
 else if(k<5.5){float d=min(min(length((u-vec2(-.42,-.55))*vec2(.85,1.15))-.26,length((u-vec2(.42,-.40))*vec2(.85,1.15))-.26),min(sg(u,vec2(-.20,-.5),vec2(-.20,.6)),min(sg(u,vec2(.64,-.36),vec2(.64,.75)),sg(u,vec2(-.20,.6),vec2(.64,.75))-.05))-.08);a=smoothstep(w,-w,d);}
 else if(k<6.5){float d=min(sg(u,vec2(-.5,.6),vec2(.5,.6)),min(sg(u,vec2(.5,.6),vec2(-.5,-.6)),sg(u,vec2(-.5,-.6),vec2(.5,-.6))))-.14;a=smoothstep(w,-w,d);}
 else if(k<7.5){a=smoothstep(w,-w,abs(u.x)-.42*(1.-u.y*u.y));f*=u.x>0.?1.:.8;}
 else{float y=u.y+.3,b=y<0.?length(vec2(u.x,y))-.6:abs(u.x)-.6*pow(max(0.,1.-y/1.2),.8);a=smoothstep(w,-w,b);f=mix(f,vec3(1.,.95,.55),smoothstep(-.15,-.25,b));}
 a*=c.a;if(a<.01)discard;gl_FragColor=vec4(f,a);\n#include <colorspace_fragment>\n}`});
const tA=['aP','aC','aK'].map((n,i)=>{const a=new T.InstancedBufferAttribute(new Float32Array(TN*[4,4,2][i]),[4,4,2][i]);a.setUsage(T.DynamicDrawUsage);tg.setAttribute(n,a);return a});const tN=new T.InstancedMesh(tg,tm,TN);tN.frustumCulled=false;tN.renderOrder=30;tN.count=0;sz.add(tN);
function funke(o){if(teil.length<TN)teil.push({t:0,l:.7,s:4,k:0,f:0xffffff,vx:0,vy:0,vz:0,g:0,w:0,vw:0,a:1,zu:.6,...o})}
function puff(x,y,z,n,o={}){for(let i=0;i<n;i++){const a=RD(0,TAU),v=(o.v||30)*RD(.5,1);funke({x,y,z,vx:Math.cos(a)*v,vz:Math.sin(a)*v*.8,vy:RD(.3,1)*(o.h==null?36:o.h),g:o.g==null?60:o.g,s:RD(.7,1.2)*(o.s||6),l:RD(.6,1)*(o.l||.7),k:o.k||0,f:Array.isArray(o.f)?o.f[i%o.f.length]:o.f,w:o.dreh===0?0:RD(-.6,.6),vw:o.dreh===0?0:RD(-3,3),zu:o.zu==null?.6:o.zu})}}
function teilchen(dt){let n=0;const[P,C,A]=tA.map(a=>a.array);for(let i=teil.length;i--;){const p=teil[i];p.t+=dt;if(p.t>=p.l){teil[i]=teil[teil.length-1];teil.pop();continue}p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.w+=p.vw*dt;if(p.y<1&&p.vy<0){p.y=1;p.vy*=-.3}}
 for(const p of teil){const q=p.t/p.l,s=p.s*Math.min(1,p.t*12+.3)*(p.k===2||p.k===3||p.k===6?1+q*.6:q>p.zu?1-(q-p.zu)/(1-p.zu)*.8:1);P[n*4]=p.x;P[n*4+1]=p.y;P[n*4+2]=p.z;P[n*4+3]=s;FA.set(p.f);C[n*4]=FA.r;C[n*4+1]=FA.g;C[n*4+2]=FA.b;C[n*4+3]=p.a*(q>.7?(1-q)/.3:1);A[n*2]=p.k;A[n*2+1]=p.w;n++}tN.count=n;for(const a of tA)a.needsUpdate=true}

// ---------- Hexe ----------
const hexe=new T.Group(),hk=new T.Group();hexe.add(hk);sz.add(hexe);const HT={};for(const[k,x,y,z]of[['besen',0,1,0],['leib',0,2,-1],['kopf',0,15.4,-1],['hut',0,25.4,-1.4],['korb',0,-6.6,16],['laterne',0,-3.4,-20]]){const g=stell('hx'+k,H.HEXE[k],0,0,{in:hk,schw:2.4});g.position.set(x,y,z);HT[k]=g}
const hexS=schein(0,2,0,120,0xffc25a,.5,0,hexe);hexe.scale.setScalar(1.12);
const hx={x:-8,z:84,vx:0,vz:0,h:13,d:.6,russ:0,jubel:0,t:0};
// Katze
const KT={},kats=new T.Group();for(const[k,x,y,z]of[['leib',0,0,0],['kopf',0,11,2],['schwanz',0,3,-6]]){const g=stell('ka'+k,H.katze()[k],0,0,{in:kats,schw:2.4});g.position.set(x,y,z);KT[k]=g}const kaLila={leib:H.hol('klleib',H.katze(0x9a5ae0,0xc9a0ff).leib),kopf:H.hol('klkopf',H.katze(0x9a5ae0,0xc9a0ff).kopf)},kaNorm={leib:KT.leib.children[0].geometry,kopf:KT.kopf.children[0].geometry};
kats.position.set(-30,0,4);kats.scale.setScalar(1.05);sz.add(kats);const ka={x:-30,z:4,ziel:null,weg:0,lila:0};
// Rabe
const rabe=new T.Group();stell('raleib',H.RABE.leib,0,0,{in:rabe,schw:2.4});const rf=[-1,1].map(q=>{const f=stell('rafl',H.RABE.fluegel,0,0,{in:rabe,schw:2.4});f.position.set(q*2.6,6,0);f.scale.x=q;return f});rabe.scale.setScalar(1.25);rabe.position.set(TH.x-14,20,TH.z+3);rabe.visible=false;sz.add(rabe);rabe.t=0;

// ---------- Kräuter ----------
const plaetze=[];{const G=[],platz=(k,x,z)=>{if(G.every(g=>hyp(g[0]-x,g[1]-z)>17)){G.push([x,z]);plaetze.push({k,x,z,x0:x,z0:z,w:RD(0,6),da:1,t:0,zug:0,v:0,s:RD(.95,1.15),vx:0,vz:0,wach:0,muede:0});return 1}return 0};
 for(const[x,z]of[[-74,62],[-54,76],[-32,86],[-10,96],[-30,122],[-8,134],[16,140],[40,136]])platz('klee',x,z);for(const[x,z]of[[-108,58],[-104,82],[-92,104],[-74,122],[-54,136]])platz('mohn',x,z);for(const[x,z]of[[4,116],[72,134],[-112,136]])platz('pilz',x,z);
 // Bögen aus vier bis sechs Pflanzen, damit man sie in einem Schwung mitnimmt
 const bogen=(w,k,n,len)=>{const c=KREIS[w];for(let i=0,v=0;i<n&&v<600;v++){const a=RD(0,TAU),q=Math.sqrt(Z())*(c[2]-36),x=c[0]+Math.cos(a)*q,z=c[1]+Math.sin(a)*q,d=RD(0,TAU),kr=RD(-.4,.4);const L=[];let px=x,pz=z,r=d;for(let j=0;j<len;j++){L.push([px,pz]);r+=kr;px+=Math.cos(r)*23;pz+=Math.sin(r)*20}
   if(L.some(([x,z])=>rand(x,z,1)>-20||hyp(x,z-20)<118||(k==='blub'?teichD(x,z)>-7:teichD(x,z)<8)||wegD(x,z)<13||hindernis.some(h=>hyp(h[0]-x,h[1]-z)<h[2]*.55+7)||G.some(g=>hyp(g[0]-x,g[1]-z)<20)))continue;L.forEach(p=>platz(k,p[0],p[1]));i++}};
 bogen('wald','klee',7,6);bogen('wald','mohn',6,5);bogen('wald','pilz',9,1);bogen('wald','klee',7,4);
}
const KN={};for(const k in K.KRAUT){const q=H.hol('kr'+k,H.KRAUT[k],2.6),n=k==='stern'?1:plaetze.filter(p=>p.k===k).length,m=new T.InstancedMesh(q.g,PM.MAT,n),o=new T.InstancedMesh(q.k,PM.KON,n);o.instanceMatrix=m.instanceMatrix;m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=o.frustumCulled=false;m.castShadow=true;sz.add(m,o);KN[k]=[m,o]}
const stern={k:'stern',x:0,z:0,da:0,t:0,fall:0,w:0,s:1.3,zug:0,an:0};const sternS=schein(0,0,0,90,0xffe25a,1,1),sternB=new T.Mesh(new T.CylinderGeometry(5,9,260,12,1,true),new T.MeshBasicMaterial({color:0xffe98a,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));sternB.renderOrder=19;sz.add(sternB);
// Der Schweif: alles Gepflückte zieht auf der Flugbahn hinterher und schwingt nach
const spur=[],kette=[];let schwing=0;
function ketteBild(s,dt){const l=spur[0];if(!l||hyp(l[0]-hx.x,l[2]-hx.z)>3){spur.unshift([hx.x,hx.h,hx.z]);if(spur.length>170)spur.pop()}
 const L=s.last.slice(0,38),ab=L.length>14?8.5:10.5,sp=hyp(hx.vx,hx.vz);schwing+=dt*(4+sp*.03);let px=hx.x,py=hx.h,pz=hx.z,j=0,weg=0;
 for(let i=0;i<Math.max(L.length,kette.length);i++){const e=L[i];let o=kette[i];if(!o)o=kette[i]={g:new T.Group(),n:'',x:hx.x,y:12,z:hx.z,p:0},sz.add(o.g);const n=e||'';if(o.n!==n){o.n=n;while(o.g.children.length)o.g.remove(o.g.children[0]);if(e){o.g.add(H.netz('kr'+e,H.KRAUT[e],{schw:2.6}));o.p=0;o.x=hx.x;o.y=hx.h;o.z=hx.z}}if(!e)continue;
  const soll=24+i*ab;while(weg<soll&&j<spur.length){const q=spur[j],d=hyp(q[0]-px,q[2]-pz);if(weg+d>soll){const f=(soll-weg)/d;px+=(q[0]-px)*f;pz+=(q[2]-pz)*f;py+=(q[1]-py)*f;weg=soll}else{weg+=d;px=q[0];py=q[1];pz=q[2];j++}}
  let x=px,z=pz;if(weg<soll){x-=Math.sin(hx.d)*(soll-weg)*.4;z-=Math.cos(hx.d)*(soll-weg)*.4}const nx=x-o.x,nz=z-o.z,k=1-Math.exp(-dt*(15-Math.min(7,i*.22)));o.x+=nx*k;o.z+=nz*k;o.y+=(py-o.y)*k;o.p=Math.min(1,o.p+dt*4);
  const w=Math.sin(schwing-i*.55)*(1.5+Math.min(5,i*.22)),c=Math.cos(hx.d),q=Math.sin(hx.d);o.g.position.set(o.x+c*w,o.y-5+Math.cos(schwing-i*.55)*2,o.z-q*w);o.g.rotation.set(0,w*.09,Math.sin(schwing-i*.55)*.3);o.g.scale.setScalar(.86*(o.p+Math.sin(o.p*PI)*.7))}}
const ende=s=>{const o=kette[Math.min(s.last.length,38)-1];return o&&o.n?o:hx};
// Leuchtende Ringe: der nächste taucht immer voraus in Flugrichtung auf
const ringe=[];function ringSetz(r,x,z){r.x=x;r.z=z;r.t=0;r.weg=0}
function ringeAn(){for(let i=0;i<3;i++){const g=stell('ring',b=>{b.ring(17,1.9,0xffd23a,0,0,0,{rx:0,n:30,m:7,v:0});b.ring(17,.8,0xfff6c8,0,0,1.5,{rx:0,n:30,m:5,v:0})},0,0,{schw:2.4});g.position.y=17;const r={g,s:schein(0,0,0,86,0xffd86a,.85,.7),d:0};ringe.push(r);ringSetz(r,...[[-150,150],[150,150],[-60,230]][i])}}
function ringBild(dt,E){for(const r of ringe){r.t+=dt;const d=hyp(hx.x-r.x,hx.z-r.z),k=Math.min(1,r.t*2.5);if(r.weg>0){r.weg-=dt;r.g.scale.setScalar(1+(.5-r.weg)*2.4);if(r.weg<=0){// voraus, notfalls Richtung Mitte gebogen
    let a=hx.d+RD(-.55,.55),x,z,v=0;do{x=hx.x+Math.sin(a)*150;z=hx.z+Math.cos(a)*150;a+=.5*(v%2?1:-1)*++v}while(v<14&&(rand(x,z,1)>-46||hyp(x,z-10)<104||ringe.some(q=>q!==r&&hyp(q.x-x,q.z-z)<70)));ringSetz(r,x,z)}}else r.g.scale.setScalar(k*(1+.05*Math.sin(zeit*5)));
  let w=Math.atan2(hx.x-r.x,hx.z-r.z)-r.g.rotation.y;w=Math.atan2(Math.sin(w*1),Math.cos(w));if(Math.abs(w)>PI/2)w-=Math.sign(w)*PI;r.g.rotation.y+=w*Math.min(1,dt*3);r.g.position.set(r.x,17,r.z);r.s.position.set(r.x,17,r.z);if(Math.random()<dt*7)funke({x:r.x+RD(-15,15),y:RD(6,32),z:r.z,vy:10,k:1,f:0xffe98a,s:6,l:.7});
  if(!r.weg&&r.t>.35&&d<23&&!R.zu){r.weg=.5;E.push({e:'ring',x:r.x,z:r.z})}if(d>420&&!r.weg)r.weg=.02}}
// Freche Krähe: schnappt nach dem Ende des Schweifs und haut damit ab
const kr={g:new T.Group(),m:'fort',x:0,z:0,d:0,t:0,h:30,beute:[]};{stell('raleib',H.RABE.leib,0,0,{in:kr.g,schw:2.4});kr.f=[-1,1].map(q=>{const f=stell('rafl',H.RABE.fluegel,0,0,{in:kr.g,schw:2.4});f.position.set(q*2.6,6,0);f.scale.x=q;return f});kr.g.scale.setScalar(2.3);kr.g.visible=false;sz.add(kr.g);kr.last=new T.Group();kr.last.position.y=-3;kr.g.add(kr.last)}
function kraeheLos(){const a=hx.d+PI+RD(-1,1);kr.x=hx.x+Math.sin(a)*260;kr.z=hx.z+Math.cos(a)*260;kr.m='an';kr.t=0;kr.h=60;kr.beute=[];while(kr.last.children.length)kr.last.remove(kr.last.children[0]);kr.g.visible=true}
function kraeheBild(dt,s,E){if(kr.m==='fort')return;kr.t+=dt;let zx,zz,sp;if(kr.m==='an'){const o=ende(s);zx=o.x;zz=o.z;sp=188-Math.min(40,kr.t*6);if(!s.last.length||kr.t>8||R.zu)kr.m='weg'}else{const dx=kr.x-hx.x,dz=kr.z-hx.z,d=hyp(dx,dz)||1,in_=rand(kr.x,kr.z,1)>-40;zx=in_&&kr.m==='flucht'?-kr.x*.3+dz/d*200:kr.x+dx/d*90+Math.sin(kr.t*2.4)*70;zz=in_&&kr.m==='flucht'?-kr.z*.3-dx/d*200:kr.z+dz/d*90+Math.cos(kr.t*2.4)*70;sp=kr.m==='flucht'?122:210}
 let w=Math.atan2(zx-kr.x,zz-kr.z)-kr.d;w=Math.atan2(Math.sin(w),Math.cos(w));kr.d+=w*Math.min(1,dt*5);kr.x+=Math.sin(kr.d)*sp*dt;kr.z+=Math.cos(kr.d)*sp*dt;kr.h+=((kr.m==='weg'?90:kr.m==='flucht'?20:17)-kr.h)*Math.min(1,dt*1.7);
 kr.g.position.set(kr.x,kr.h+Math.sin(zeit*9)*2,kr.z);kr.g.rotation.set(.15,kr.d,-w*.4);for(const[i,f]of kr.f.entries())f.rotation.z=(i?1:-1)*Math.sin(zeit*(kr.m==='flucht'?20:15))*.95;
 const dh=hyp(kr.x-hx.x,kr.z-hx.z);
 if(kr.m!=='weg'&&dh<27&&kr.t>.6){E.push({e:'kraehe',x:kr.x,z:kr.z,b:kr.beute});kr.beute=[];kr.m='weg';kr.t=0;while(kr.last.children.length)kr.last.remove(kr.last.children[0])}
 else if(kr.m==='an'&&kr.h<34){const o=ende(s);if(hyp(o.x-kr.x,o.z-kr.z)<15){kr.beute=s.last.splice(-Math.min(4,Math.max(1,Math.round(s.last.length*.22))));kr.beute.forEach((k,i)=>{const m=H.netz('kr'+k,H.KRAUT[k],{schw:2.6});m.scale.setScalar(.42);m.position.set((i%2-.5)*4,-i*2.4,0);kr.last.add(m)});kr.m='flucht';kr.t=0;E.push({e:'raub',x:kr.x,z:kr.z,n:kr.beute.length})}}
 if(kr.m==='flucht'&&kr.t>11){kr.m='weg';kr.t=0}if(kr.m==='weg'&&kr.t>2.4){kr.m='fort';kr.g.visible=false}}
// Haarscharf an einem Baum vorbei
const baumN=new Map();function knapp(E){const v=hyp(hx.vx,hx.vz);for(const b of baeume){const d=hyp(b[0]-hx.x,b[1]-hx.z),o=baumN.get(b);if(d<36){if(o==null||d<o)baumN.set(b,d);else if(o>=0&&d>o+1.5){baumN.set(b,-1);if(v>105&&!R.zu)E.push({e:'knapp',x:b[0],z:b[1],d:o})}}else if(o!=null)baumN.delete(b)}}
// fliegende Dinge: Kraut zum Korb, vom Korb in die Truhe, in den Kessel, Flasche ins Regal
const flug=[];function flieg(name,a,ziel,o={}){const q=H.hol(name,o.f,2.6),g=new T.Mesh(q.g,PM.MAT);g.castShadow=true;sz.add(g);flug.push({g,a:[...a],ziel,t:-(o.warte||0),l:o.l||.4,h:o.h==null?26:o.h,s0:o.s0||1,s1:o.s1||.45,da:o.da});g.visible=false}
const krautFlug=(k,a,ziel,o)=>flieg('kr'+k,a,ziel,{f:H.KRAUT[k],...o}),trankName=t=>['tr'+t,H.flasche(new T.Color(K.TRANK[t].f).getHex(),K.TRANK[t].form)],trankFlug=(t,a,ziel,o)=>flieg(trankName(t)[0],a,ziel,{f:trankName(t)[1],...o});


// Flaschen im Regal hinter der Theke
const REG=[];for(let i=0;i<14;i++){const g=new T.Group();g.position.set(TH.x-19+(i%7)*6.3,i<7?19.6:30,TH.z+(i<7?3:-4.5));g.scale.setScalar(.52);g.visible=false;sz.add(g);REG.push({g,t:null})}
function regal(s){const A=[],r={...s.regal};for(let n=1;n&&A.length<14;){n=0;for(const t in r)if(r[t]>0&&A.length<14){r[t]--;A.push(t);n=1}}A.sort();REG.forEach((r,i)=>{const t=A[i]||null;if(r.t===t)return;r.t=t;r.g.visible=!!t;while(r.g.children.length)r.g.remove(r.g.children[0]);if(t)r.g.add(H.netz(...trankName(t)))})}

// ---------- Gäste ----------
const gaeste=new Map(),gehend=[],PLATZ=[[30,68],[62,72],[92,84],[48,102]];
function gastNeu(g,sofort){const D=H.GAST[g.art],W=new T.Group(),KO=new T.Group();W.add(KO);const le=stell('gl'+g.art,D.leib,0,0,{in:KO,schw:2.6}),ko=new T.Group();ko.position.y=D.h;KO.add(ko);const kf=stell('gk'+g.art,D.kopf,0,0,{in:ko,schw:2.6}),glatze=g.k==='mohn',hu=stell('gh'+g.art,D.hut,0,0,{in:ko,schw:2.4});W.scale.setScalar(1.25*(D.gr||1));const p=PLATZ[g.p%6],o={g,W,KO,le,ko,kf,hu,D,x:sofort?p[0]:RD(-6,8),z:sofort?p[1]:330,ziel:p,t:RD(0,9),d:PI,gr:1.25*(D.gr||1),not:0,hx:1.2,nh:9};if(glatze){hu.visible=false;kf.children[0].geometry=H.hol('kahl',b=>{b.kugel(6.2,0xffd0a8,0,6,0,{n:18,v:.04});b.kugel(1.5,0xffffff,-2.2,11,2.6,{n:8,sz:.5,v:0,fein:1});for(const q of[-1,1]){b.kugel(1,0x24182c,q*2.2,6,5.6,{n:8,sy:1.25,sz:.6,v:0});b.box(3,.8,.8,0x8a4a2a,q*2.3,8.2-.0,5.6,{rz:-q*.35,r:.3,v:0});b.kugel(1.3,0xffd0a8,q*6.1,5.4,0,{n:8,v:0})}b.kugel(1.5,0xeaa070,0,4.8,6.2,{n:8,v:0});b.kugel(1.3,0x7a2a3a,0,2.2,5.6,{n:8,sy:.45,sz:.4,v:0})},2.6).g}W.position.set(o.x,0,o.z);sz.add(W);gaeste.set(g.id,o);return o}
// Trank wirkt: e = Kennung des Tranks
// Wohin sie danach gehen: jeder woandershin, und wo sie gehen, blüht es
const FORT=[[-20,400],[250,330],[-260,310],[400,60],[-400,40],[290,-280],[-300,-260],[120,400],[-120,400]];let fortN=0;
const BAU={klee(b){b.zyl(17,18,17,0xf3dfb8,0,0,0,{n:18,v:.2});for(let i=0;i<5;i++)b.kegel(27-i*4.4,13,i%2?0xf0cc6a:0xdcb04e,0,15+i*6.5,0,{n:16,v:.25});b.box(8,13,2,0x8a5a3a,0,0,17,{r:1.6});b.box(6,6,1.6,0xffe27a,11,7,14.4,{ry:.65,r:.4,v:0});H.pilzchen(b,-19,0,12,1);b.kugel(4,0x74c94e,18,1,12,{n:9})},
 mohn(b){b.zyl(14,16,38,0xc4ccde,0,0,0,{n:18,v:.2});for(let i=0;i<9;i++){const a=i/9*TAU;b.box(6,7,5,0xaab4cc,Math.cos(a)*14,37,Math.sin(a)*14,{ry:-a+PI/2,r:.5})}b.box(9,14,2,0x7a4a30,0,0,15.4,{r:2});b.box(5,8,1.6,0xffe27a,0,22,14,{r:.6,v:0});b.stab([0,38,0],[0,64,0],1,0x8a5a3a);b.box(17,10,1,0xff4636,9,52,0,{r:.3,v:.1});H.pilzchen(b,17,0,9,.9)},
 pilz(b){b.dreh([[0,0],[13,0],[14,8],[11,20],[10,28],[0,28]],0xfff0d6,0,0,0,{n:20,v:.15});b.dreh([[0,22],[25,20],[26,25],[21,35],[11,43],[0,46]],0xff8a2c,0,0,0,{n:22,v:.15});for(const[x,y,z]of[[0,42,10],[-13,36,10],[13,35,11],[20,29,3],[-20,29,4],[2,33,19]])b.kugel(3.2,0xfffaf0,x,y,z,{n:9,sz:.6,v:0});b.box(8,13,2,0x7a4a30,0,0,13,{r:2.4});b.kugel(2.6,0xffe27a,-8,13,10.4,{n:10,sz:.5,v:0});H.pilzchen(b,17,0,9,1,0xff9a3c)}};
const huetten=[];function huette(i,k,neu){const[x,z]=HUETTE[i],g=stell('bau'+k,BAU[k],x,z,{schw:3});g.scale.setScalar(neu?.01:1.15);schein(x,16,z+18,58,0xffc25a,.8,.35);huetten.push({g,x,z,t:neu?0:9});if(neu){puff(x,8,z,34,{k:2,f:[0xe8d2a8,0xffffff],s:20,h:60,v:80,g:10,l:1.3});puff(x,30,z,22,{k:1,f:[0xffe27a,0xffffff],s:11,h:90,v:60});R.wackel=.25}}
function trinkt(id,s){const o=gaeste.get(id);if(!o)return;gaeste.delete(id);const t=K.KRAUT[o.g.k].w;o.e=t;o.KO.rotation.set(0,0,0);o.KO.position.y=0;o.et=0;o.los=1;gehend.push(o);{const n=s.geholfen,i=[2,4,7,9,13,18,24].indexOf(n);o.weg=i>=0?HUETTE[i]:FORT[fortN++%FORT.length];o.bau=i;o.s=null;o.lx=1e9}belebe(o.x,o.z,s.geholfen<2?125:95,1.1,s);puff(o.x,6,o.z,34,{k:1,f:[0xff8fc4,0xffe27a,0xffffff,0x9be85a],s:11,h:60,v:120,l:1.1});puff(o.x,26,o.z,8,{f:new T.Color(K.KRAUT[o.g.k].f).getHex(),k:1,s:12,h:70})}
const gastOrt=id=>{const o=gaeste.get(id);return o?[o.x,20,o.z]:[TH.x,20,TH.z+30]};
const goldM=new T.MeshToonMaterial({color:0xffc21e,gradientMap:PM.stufen});
function wirkung(o,dt,s,E){const t=o.et+=dt,e=o.e,W=o.W,KO=o.KO,g=o.gr;let v=38,h=0;const alle=(f,z)=>{if((o.pz=(o.pz||0)-dt)<=0){o.pz=z;f()}};
 if(!o.los){return}
 const kopfY=()=>W.position.y+(o.D.h+6)*W.scale.y;
 if(e==='kicher'){KO.rotation.z=Math.sin(t*22)*.16;h=Math.abs(Math.sin(t*11))*5;KO.rotation.x=-.25*Math.abs(Math.sin(t*5));alle(()=>funke({x:o.x+RD(-9,9),y:kopfY(),z:o.z,vy:24,vx:RD(-14,14),k:5,f:0x7ee04e,s:9,l:1}),.16);v=t<1.2?0:42}
 else if(e==='schlummer'){const q=glatt(.2,1,t);KO.rotation.z=q*1.45;h=q*16+Math.sin(t*2)*2*q;alle(()=>funke({x:o.x+8,y:h+20,z:o.z,vy:16,vx:8,k:6,f:0xd8c0ff,s:9,l:1.4}),.4);v=t<1?0:26}
 else if(e==='huepf'){const w=t*1.7%1;h=Math.sin(w*PI)*70;const q=w<.12||w>.9?.62:1.15;KO.scale.set(1/Math.sqrt(q),q,1/Math.sqrt(q));v=w<.1?0:86;if(w<o.w0)puff(o.x,2,o.z,6,{k:2,f:0xe8d2a8,s:9,h:10,g:10});o.w0=w}
 else if(e==='haar'){if(!o.haar){o.haar=H.netz('haar',b=>{b.kugel(9,0xa8602c,0,0,0,{n:12,v:.2});H.um(14,7,(x,z,a,i)=>b.stab([x*.8,(i%3-1)*5,z*.8],[x*1.7,(i%3-1)*5-9,z*1.7],3,i%2?0xc0703a:0x8f4f24,{r1:.5,n:6}))});o.ko.add(o.haar);o.haar.position.set(0,10,-4)}o.haar.scale.setScalar((.2+.62*glatt(0,1,t)+.03*Math.sin(t*6)));o.kf.position.z=3*glatt(0,1,t);o.hu.position.y=9*glatt(0,1,t);if(!o.bart){o.bart=H.netz('bart',b=>{for(let i=0;i<9;i++)b.stab([(i-4)*1.3,0,0],[(i-4)*1.9,-20,2.5+(i%2)*1.4],1.9,i%2?0xc0703a:0x8f4f24,{r1:.7,n:6});b.kugel(3.4,0xc0703a,-3,.6,.6,{n:9,sy:.5});b.kugel(3.4,0xc0703a,3,.6,.6,{n:9,sy:.5})});o.bart.position.set(0,3,6);o.ko.add(o.bart)}{const q=glatt(.2,1.3,t);o.bart.scale.set(.5+q*.6,.05+q*.9+.05*Math.sin(t*9)*q,.6+q*.5)}v=t<1.7?0:34;if(t<1.7)KO.rotation.y=Math.sin(t*9)*.25;h=Math.abs(Math.sin(t*7))*2}
 else if(e==='schwebe'){const q=glatt(0,.8,t);o.le.scale.set(1+q*.7,1+q*.25,1+q*.7);h=q*8+Math.max(0,t-.7)*34;KO.rotation.z=Math.sin(t*2)*.2;W.rotation.y+=dt*.8;v=0;o.x+=Math.sin(t)*6*dt;if(t>5.5)o.fort=1}
 else if(e==='leucht'){if(!o.s)o.s=schein(0,14,6,96,0xfff06a,1,1,W);o.s.material.color.setHSL(.15,1,.6+.15*Math.sin(t*9));v=t<.6?0:34;h=Math.abs(Math.sin(t*8))*3;alle(()=>funke({x:o.x+RD(-10,10),y:RD(4,26),z:o.z+4,vy:12,k:1,f:0xfff6a0,s:6}),.12)}
 else if(e==='schrumpf'){W.scale.setScalar(g*mix(1,.28,glatt(0,.6,t)));v=t<.7?0:70;h=Math.abs(Math.sin(t*20))*3}
 else if(e==='riese'){W.scale.setScalar(g*mix(1,3.1,glatt(0,.9,t)));v=t<1?0:44;const w=t*1.6%1;h=Math.abs(Math.sin(t*5))*5;KO.rotation.z=Math.sin(t*5)*.1;if(t>1&&w<o.w0){R.wackel=.35;puff(o.x,2,o.z,8,{k:2,f:0xe8d2a8,s:14,h:12,g:10,v:50});R.ton&&R.ton('stampf')}o.w0=w}
 else if(e==='blubber'){if(!o.b){o.b=new T.Mesh(new T.SphereGeometry(19,18,14),new T.MeshBasicMaterial({color:0xaef2ff,transparent:true,opacity:.34,depthWrite:false}));o.b.position.y=14;W.add(o.b)}o.b.scale.setScalar(glatt(0,.5,t)*(1+.04*Math.sin(t*5)));h=4+Math.max(0,t-.6)*15+Math.sin(t*3)*3;KO.rotation.z=t*.9;v=22;alle(()=>funke({x:o.x+RD(-16,16),y:h+RD(0,20),z:o.z,vy:20,k:3,f:0xb8f6ff,s:RD(5,9),l:1.2}),.14);if(t>6)o.fort=1}
 else if(e==='frosch'){if(!o.f){o.f=1;puff(o.x,14,o.z,14,{k:2,f:0x9be87a,s:14});o.le.visible=o.kf.visible=false;KO.add(H.netz('frosch',H.frosch));o.ko.position.y=5.6}const w=t*1.5%1;h=t<.6?0:Math.sin(w*PI)*20;v=t<.6||w<.1?0:56}
 else if(e==='unsicht'){if(!o.f&&t>.25){o.f=1;o.le.visible=o.kf.visible=false;puff(o.x,14,o.z,12,{k:1,f:0xdfe9ff,s:7})}h=Math.abs(Math.sin(t*8))*2.5;v=t<.7?0:36}
 else if(e==='liebe'){W.rotation.y+=dt*5;h=Math.abs(Math.sin(t*4))*8;v=30;alle(()=>funke({x:o.x+RD(-9,9),y:kopfY(),z:o.z+4,vy:26,vx:RD(-10,10),k:4,f:0xff4f7e,s:RD(7,12),l:1.2}),.09)}
 else if(e==='drache'){alle(()=>{for(let i=0;i<3;i++)funke({x:o.x+RD(-2,2),y:kopfY()-5,z:o.z+8,vz:90,vx:RD(-22,22),vy:RD(-6,12),k:8,f:i?0xff7a1e:0xffb52e,s:RD(9,16),l:.5})},.05);v=t<.8?0:72;h=Math.abs(Math.sin(t*15))*4}
 else if(e==='gold'){if(!o.f){o.f=1;for(const q of[o.le,o.kf,o.hu])q.children[0].material=goldM;puff(o.x,16,o.z,14,{k:1,f:0xffe27a,s:8})}const w=t*2.2%1;h=t<.6?0:Math.sin(w*PI)*7;v=t<.6?0:40;alle(()=>funke({x:o.x+RD(-9,9),y:RD(6,26),z:o.z+5,k:1,f:0xfff6c0,s:6,l:.5}),.15)}
 else if(e==='regen'){h=Math.sin(t*3)*4+12*glatt(0,.8,t);v=46;alle(()=>{for(let i=0;i<5;i++)funke({x:o.x+(i-2)*4,y:h+8,z:o.z-4,k:0,f:[0xff5a5a,0xffb02e,0xffee5a,0x5ad06a,0x5a9aff][i],s:12,l:1.5})},.045)}
 else if(e==='wunsch'){if(!o.f&&t>.4){o.f=1;puff(o.x,24,o.z,22,{k:1,f:[0xffd84a,0xff8fc4,0x8fdcff,0x9be87a],s:9,h:70});o.hu.visible=false;const k=H.netz('ghkoenig',H.GAST.koenig.hut);o.ko.add(k)}v=t<1.1?0:26;h=Math.abs(Math.sin(t*6))*2;KO.rotation.z=Math.sin(t*6)*.08}
 else if(e==='rakete'){h=t<.8?Math.sin(t*50)*1.5:Math.pow(t-.8,2)*170;KO.rotation.y=t>.8?t*9:0;v=0;alle(()=>{for(let i=0;i<3;i++)funke({x:o.x+RD(-4,4),y:Math.max(2,h-4),z:o.z,vy:-40,vx:RD(-24,24),k:i?8:2,f:i?0xff8a2a:0xf0e8e0,s:RD(10,18),l:.7})},.03);if(t>3)o.fort=1}
 const wx=o.weg[0]-o.x,wz=o.weg[1]-o.z,wd=hyp(wx,wz)||1;if(v>0){v*=1.5;o.x+=wx/wd*v*dt;o.z+=wz/wd*v*dt;if(hyp(o.x-o.lx,o.z-(o.lz||0))>34){o.lx=o.x;o.lz=o.z;if(hyp(o.x,o.z)<340&&lebt(o.x,o.z)<.85)belebe(o.x,o.z,72,.9,s)}
  if(Math.random()<dt*16)funke({x:o.x+RD(-9,9),y:3,z:o.z+RD(-6,6),vy:RD(18,34),k:1,f:[0xff8fc4,0xffe27a,0xffffff,0x9be85a][Math.random()*4|0],s:RD(5,9),l:.8})}
 if(o.bau>=0&&wd<16){s.huetten.push(o.g.k);huette(o.bau,o.g.k,1);belebe(o.weg[0],o.weg[1],105,1,s);E.push({e:'huette',x:o.weg[0],z:o.weg[1]});o.fort=1}else if(o.bau<0&&t>14)o.fort=1;
 if(o.fort&&o.bau>=0&&wd>=16){// schwebt davon, die Hütte steht trotzdem
  s.huetten.push(o.g.k);huette(o.bau,o.g.k,1);belebe(o.weg[0],o.weg[1],105,1,s);E.push({e:'huette',x:o.weg[0],z:o.weg[1]})}
 const rw=Math.atan2(wx,wz);W.position.set(o.x,h,o.z);if(e!=='liebe'&&e!=='schwebe'){let q=(v>0?rw:0)-W.rotation.y;q=Math.atan2(Math.sin(q),Math.cos(q));W.rotation.y+=q*Math.min(1,dt*7)}if(hyp(o.x,o.z)>395||o.fort){if(o.s)scheine.splice(scheine.indexOf(o.s),1);if(o.b){o.b.geometry.dispose();o.b.material.dispose()}sz.remove(W);return true}}

// ---------- Kamera, Licht ----------
const R={wackel:0,ton:null,unten:.04};let CW=1,CH=1,ziel={x:0,z:40,w:172};const kamera={x:0,z:46,w:172},NEIG=.745; // Neigung in Bogenmaß
function groesse(w,h,dpr){CW=w;CH=h;ren.setPixelRatio(dpr);ren.setSize(w,h,false);cam.aspect=w/h;PM.strich.value.set(2.1/w,2.1/h)}
function stelle(){const a=CW/CH,ho=Math.tan(cam.fov*PI/360),d=Math.max(kamera.w/2/(ho*a),(kamera.w*1.28)/2/ho);const wx=R.wackel>0?RD(-3,3)*R.wackel*3:0,wy=R.wackel>0?RD(-3,3)*R.wackel*3:0,v=d*ho*2*R.unten*.5/Math.sin(NEIG);
 cam.position.set(kamera.x+wx,d*Math.sin(NEIG)+wy,kamera.z+v+d*Math.cos(NEIG));cam.lookAt(kamera.x+wx,wy,kamera.z+v);cam.near=Math.max(20,d*.35);cam.far=d*2.4;cam.updateProjectionMatrix();cam.updateMatrixWorld()}
const pr=(x,y,z)=>{V1.set(x,y,z).project(cam);return[(V1.x+1)/2*CW,(1-V1.y)/2*CH]};
const ray=new T.Raycaster(),mv=new T.Vector2();function boden(px,py){mv.set(px/CW*2-1,1-py/CH*2);ray.setFromCamera(mv,cam);const o=ray.ray.origin,d=ray.ray.direction,t=(12-o.y)/d.y;return[o.x+d.x*t,o.z+d.z*t]}
const LI=[{h:0xfdf6ff,b:0xa8b890,hi:1.75,s:0xffeec8,si:2.5},{h:0xffd8c0,b:0x9a8a90,hi:1.55,s:0xffb070,si:2.3},{h:0x8aa4f0,b:0x44508a,hi:1.85,s:0xa8c4ff,si:1.55}],c1=new T.Color(),c2=new T.Color();
function licht(uhr){const u=(uhr%K.TAG)/K.TAG,N=K.NACHT;let a=0,b=0,q=0;if(u<N-.12){a=0;b=0}else if(u<N-.03){b=1;q=(u-N+.12)/.09}else if(u<N+.05){a=1;b=2;q=(u-N+.03)/.08}else if(u<.94){a=b=2}else{a=2;b=0;q=(u-.94)/.06}q=q*q*(3-2*q);const A=LI[a],B=LI[b];hemi.color.copy(c1.set(A.h).lerp(c2.set(B.h),q));hemi.groundColor.copy(c1.set(A.b).lerp(c2.set(B.b),q));hemi.intensity=mix(A.hi,B.hi,q);so.color.copy(c1.set(A.s).lerp(c2.set(B.s),q));so.intensity=mix(A.si,B.si,q);
 return uB.uNa.value=a===2&&b===2?1:b===2?q:a===2?1-q:b===1?q*.25:0}

// ---------- Bild je Zeitschritt ----------
let zeit=0,bild=0;
function update(dt,s,E){zeit+=dt;PM.zeit.value=zeit;uB.uT.value=zeit;R.wackel=Math.max(0,R.wackel-dt);const na=licht(s.uhr);
 // Hexe
 const v=hyp(hx.vx,hx.vz);if(v>8){const w=Math.atan2(hx.vx,hx.vz);let d=w-hx.d;d=Math.atan2(Math.sin(d),Math.cos(d));hx.d+=d*Math.min(1,dt*9);hk.rotation.z+=(kl(-d*.9,-.6,.6)-hk.rotation.z)*Math.min(1,dt*8)}else hk.rotation.z*=1-Math.min(1,dt*6);
 {const q=kl((1.5-hyp((hx.x+2)/50,(hx.z+50)/44))/.7);// übers Dach statt ums Haus
 hx.h+=((v>8?15:12)+q*q*(3-2*q)*96-hx.h)*Math.min(1,dt*(q>0?9:4))}hk.rotation.x+=((v>8?.12:0)-hk.rotation.x)*Math.min(1,dt*6);let jy=0;if(hx.jubel>0){hx.jubel-=dt;jy=Math.abs(Math.sin(hx.jubel*9))*9;hk.rotation.y=hx.jubel*8}else hk.rotation.y=0;
 hexe.position.set(hx.x,hx.h+Math.sin(zeit*2.6)*1.6+jy,hx.z);hexe.rotation.y=hx.d;HT.kopf.rotation.x=-.2;HT.hut.rotation.x=-.22-kl(v/200)*.2+Math.sin(zeit*2.6+1)*.03;HT.korb.rotation.x=Math.sin(zeit*3)*.1+kl(v/200)*.4;HT.laterne.rotation.x=kl(v/200)*.6;HT.leib.rotation.x=kl(v/200)*.12;
 for(let i=0;i<(R.tempo>.15?3:1);i++)if(v>60&&Math.random()<dt*(26+(R.tempo||0)*40))funke({x:hx.x-Math.sin(hx.d)*32+RD(-3,3),y:hx.h+RD(-3,3),z:hx.z-Math.cos(hx.d)*32,k:Math.random()<.4?1:0,f:[0xffe27a,0xc9a0ff,0xffffff][Math.random()*3|0],s:RD(3,7),l:.7});
 if(hx.russ>0){hx.russ-=dt;if(Math.random()<dt*14)funke({x:hx.x+RD(-6,6),y:hx.h+16,z:hx.z,vy:18,k:2,f:0x3a3248,s:9,l:1})}
 // Katze
 const kz=ka.ziel;if(kz){const dx=kz[0]-ka.x,dz=kz[1]-ka.z,d=hyp(dx,dz);if(d<3){if(ka.weg>0){ka.weg-=dt;kats.visible=false;if(ka.weg<=0){kats.visible=true;ka.ziel=[-30,4]}}else if(kz[0]===-30)ka.ziel=null}else{const sp=95*dt/d;ka.x+=dx*Math.min(1,sp);ka.z+=dz*Math.min(1,sp);kats.rotation.y=Math.atan2(dx,dz);kats.position.y=Math.abs(Math.sin(zeit*13))*4}}else{kats.rotation.y+=(.4-kats.rotation.y)*Math.min(1,dt*5);kats.position.y=0;KT.kopf.rotation.y=Math.sin(zeit*.7)*.4;KT.kopf.rotation.x=-.3;KT.kopf.rotation.z=Math.sin(zeit*1.3)*.08}
 kats.position.x=ka.x;kats.position.z=ka.z;KT.schwanz.rotation.y=Math.sin(zeit*2.4)*.5;if(ka.lila>0){ka.lila-=dt;if(ka.lila<=0)katzeFarbe(0)}
 // Rabe
 rabe.visible=false;if(rabe.visible){rabe.t=Math.max(0,rabe.t-dt);const fl=rabe.t>0;rabe.position.y=20+(fl?Math.sin((1-rabe.t/.5)*PI)*12:0);rabe.rotation.y=Math.sin(zeit*.9)*.3;for(const[i,f]of rf.entries())f.rotation.z=(i?1:-1)*(fl?Math.sin(zeit*40)*.9:.9)}
 for(let i=wachs.length;i--;){const w=wachs[i];w.t+=dt/w.l;const q=Math.min(1,w.t);stempel(w.x,w.z,w.r*(1-(1-q)*(1-q)));if(q>=1)wachs.splice(i,1)}for(const h of huetten)if(h.t<1){h.t+=dt*1.5;const q=Math.min(1,h.t);h.g.scale.setScalar(1.15*(q+Math.sin(q*PI*2.2)*.22*(1-q)));}else if(Math.random()<dt*.8)funke({x:h.x+4,y:52,z:h.z,vy:13,vx:4,k:2,f:0xf0ecf6,s:9,l:2,a:.7});
 ketteBild(s,dt);ringBild(dt,E);kraeheBild(dt,s,E);knapp(E);kesselBild(dt,s);hausBild(dt,s);if(HT0.kamin.visible&&Math.random()<dt*2.2)funke({x:27.4,y:92,z:-54,vy:15,vx:RD(2,7),k:2,f:0xe9e4f4,s:RD(9,14),l:2.4,a:.8});fensterS.forEach(m=>m.userData.a=HT0.fenster.visible?.95:0);
 // Gäste
 for(const o of gaeste.values()){o.t+=dt;const dx=o.ziel[0]-o.x,dz=o.ziel[1]-o.z,d=hyp(dx,dz);if(d>2){const sp=Math.min(1,(d>70?115:75)*dt/d);o.x+=dx*sp;o.z+=dz*sp;o.W.position.set(o.x,o.D.schwebt?3+Math.sin(o.t*3)*2:Math.abs(Math.sin(o.t*9))*3.4,o.z);o.KO.rotation.z=o.D.schwebt?0:Math.sin(o.t*9)*.09;o.W.rotation.y=Math.atan2(dx,dz)}else{if(!o.g.da){o.g.da=1;E.push({e:'da',g:o.g})}o.W.position.y=o.D.schwebt?3+Math.sin(o.t*2.4)*2:0;o.KO.rotation.z=0;o.KO.scale.y=1+Math.sin(o.t*3)*.015;
  if(o.g.k==='klee'){// Schluckauf: bei jedem Hicks hüpft er
   o.hx-=dt;if(o.hx<=0){o.hx=RD(1.1,1.7);o.nh=0;E.push({e:'hicks',o});funke({x:o.x+7,y:30,z:o.z+6,vy:26,vx:12,k:3,f:0x9be85a,s:9,l:.9})}o.nh+=dt;const q=o.nh/.42;if(q<1){o.W.position.y=Math.sin(q*PI)*17;o.KO.scale.y=q<.2?.8:1.12;o.ko.position.y=o.D.h+Math.sin(q*PI)*3;o.hu.position.y=Math.sin(q*PI)*9}else{o.ko.position.y=o.D.h;o.hu.position.y=0}}
  else if(o.g.k==='mohn'){// Glatze: fasst sich nach vorn und zeigt sie, es blinkt
   o.ko.rotation.x=.25+Math.sin(o.t*1.7)*.18;if(Math.random()<dt*2.2)funke({x:o.x+RD(-4,4),y:36,z:o.z+7,vy:4,k:1,f:0xffffff,s:11,l:.5})}
  else{// verschlafen: kippt weg und schreckt hoch
   const q=(o.t*.42)%1;o.KO.rotation.z=q<.86?q*.62:(1-q)*3.8;o.KO.scale.y=q<.86?1-q*.12:1.08;if(Math.random()<dt*1.6)funke({x:o.x+8,y:30,z:o.z,vy:15,vx:8,k:6,f:0xffd9a0,s:11,l:1.5})}const w=Math.atan2(TH.x-o.x,TH.z-o.z)*.0+(o.x<TH.x?.35:-.35);o.W.rotation.y+=(w-o.W.rotation.y)*Math.min(1,dt*6);o.ko.rotation.z=Math.sin(o.t*1.4)*.06;if(o.g.k!=='mohn')o.ko.rotation.x+=(-.34-o.ko.rotation.x)*Math.min(1,dt*5);o.hu.rotation.x=-.14}}
 for(let i=gehend.length;i--;)if(wirkung(gehend[i],dt,s,E))gehend.splice(i,1);
 // fliegende Dinge
 for(let i=flug.length;i--;){const f=flug[i];f.t+=dt;if(f.t<0)continue;f.g.visible=true;const q=Math.min(1,f.t/f.l),z=typeof f.ziel==='function'?f.ziel():f.ziel;f.g.position.set(mix(f.a[0],z[0],q),mix(f.a[1],z[1],q)+Math.sin(q*PI)*f.h,mix(f.a[2],z[2],q));f.g.rotation.y=f.t*9;f.g.scale.setScalar(mix(f.s0,f.s1,q));if(q>=1){sz.remove(f.g);flug.splice(i,1);f.da&&f.da()}}
 kraeuter(dt,s,E,na);
 // Dornen
 for(const k in dornen){const g=dornen[k];if(offen[k]&&g.visible){g.t+=dt;g.children.forEach(d=>{const q=kl(1-(g.t-Math.abs(d.userData.i)*.12)*1.6);d.scale.setScalar(1.15*q);d.rotation.y+=dt*3;if(Math.random()<dt*12&&q>0){V1.setFromMatrixPosition(d.matrixWorld);puff(V1.x,8,V1.z,2,{k:7,f:[0x8a7088,0xd94a78],s:8})}});if(g.t>1.4)g.visible=false}}
 // Glühwürmchen
 if(na>.4&&Math.random()<dt*7)funke({x:kamera.x+RD(-130,130),y:RD(8,30),z:kamera.z+RD(-150,120),vx:RD(-8,8),vy:RD(-3,5),vz:RD(-8,8),k:0,f:0xe4ff8a,s:RD(6,10),l:2.6});
 teilchen(dt);
 // Kamera
 ziel.w=R.schauW||205+(R.tempo||0)*62+Math.min(45,s.last.length*1.6);ziel.x=hx.x+hx.vx*.27;ziel.z=hx.z+hx.vz*.25;if(R.schau){ziel.x=R.schau[0];ziel.z=R.schau[1]}const kq2=1-Math.exp(-dt*3.6);kamera.x+=(ziel.x-kamera.x)*kq2;kamera.z+=(ziel.z-kamera.z)*kq2;kamera.w+=(ziel.w-kamera.w)*(1-Math.exp(-dt*2.2));
 stelle();const cq=cam.quaternion;for(const m of scheine){if(m.parent===sz)m.quaternion.copy(cq);else m.quaternion.copy(QU.setFromEuler(EU.set(0,-(m.parent===hexe?hx.d:m.parent.rotation.y),0)).multiply(cq));m.material.opacity=m.userData.a*Math.max(na,m.userData.tag);m.visible=m.material.opacity>.02}
 hexS.position.set(0,-6,0);
 const p=pr(hx.x,hx.h+10,hx.z),D=ren.getPixelRatio();frei.value.x=p[0]*D;frei.value.y=(CH-p[1])*D;frei.value.z=CW/CH>1?CH*.1*D:CW*.19*D;frei.value.w=hx.z+14;
 so.position.set(kamera.x-190,360,kamera.z+90);so.target.position.set(kamera.x,0,kamera.z-20);so.target.updateMatrixWorld()}
function katzeFarbe(l){const q=l?{leib:kaLila.leib.g,kopf:kaLila.kopf.g}:kaNorm;KT.leib.children[0].geometry=q.leib;KT.kopf.children[0].geometry=q.kopf}

// Kräuter: wachsen, wegrennen, gezogen werden. Meldet {e:'kraut',k,p} beim Pflücken
function kraeuter(dt,s,E,na){const zahl={};for(const k in KN)zahl[k]=0;const voll=false,mag=27,alle=plaetze;R.nah=null;
 for(const p of alle){if(!s.offen[p.k]){p.da=0;continue}const D=K.KRAUT[p.k],dx=hx.x-p.x,dz=hx.z-p.z,d=hyp(dx,dz);
  if(p.t>0){p.t-=dt;if(p.t<=0){p.x=p.x0;p.z=p.z0;p.muede=0}}else p.da=Math.min(1,p.da+dt*(D.nacht?.7:1.4));
  let soll=p.t>0?0:1;if(D.nacht)soll*=na>.5?1:.0;if(p.k==='stern'&&p.fall<1)soll=0;if(p.t>0)p.da=0;p.auf=(p.auf==null?soll:p.auf+(soll-p.auf)*Math.min(1,dt*2.4));
  let gr=p.da*p.s*(D.nacht?mix(.3,1,p.auf):p.auf),y=0,rz=0,sy=1,ry=0;if(gr<.02&&!D.nacht)continue;const sicht=Math.abs(p.x-kamera.x)<kamera.w*1.5*Math.max(1,CW/CH)&&Math.abs(p.z-kamera.z)<330;
  if(!sicht&&d>120)continue;
  const reif=p.t<=0&&p.da>.9&&p.auf>.8;y=0;sy=1+Math.sin(zeit*3+p.w)*.05;rz=Math.sin(zeit*1.7+p.w)*.07;
  if(D.art==='flucht'){if(reif&&d<64&&p.muede<2.6&&!voll){p.wach=1;const fx=-dx/(d||1),fz=-dz/(d||1),sp=88*(1-p.muede/4);p.x+=(fx+Math.sin(zeit*3+p.w)*.5)*sp*dt;p.z+=(fz+Math.cos(zeit*2.3+p.w)*.5)*sp*dt;const r=rand(p.x,p.z);if(r>-26){const c=KREIS[wo(p.x,p.z)],q=hyp(p.x-c[0],p.z-c[1])||1;p.x-=(p.x-c[0])/q*(r+26);p.z-=(p.z-c[1])/q*(r+26)}p.muede+=dt;y=Math.abs(Math.sin(zeit*11+p.w))*9;sy=1+Math.sin(zeit*22)*.12;ry=Math.atan2(fx,fz)}else{if(p.muede>=2.6){sy=.86+Math.abs(Math.sin(zeit*9))*.16;p.muede+=dt;if(p.muede>8)p.muede=0;if(Math.random()<dt*4)funke({x:p.x+RD(-5,5),y:14,z:p.z,vy:12,k:0,f:0xbfe8ff,s:4,l:.5})}else p.muede=Math.max(0,p.muede-dt*.5);const h=Math.sin(zeit*1.4+p.w);if(h>.9)y=(h-.9)*60}}
  else if(D.art==='irr'){p.x=p.x0+Math.sin(zeit*.9+p.w)*30;p.z=p.z0+Math.sin(zeit*1.3+p.w*2)*22;y=4+Math.sin(zeit*2.7+p.w)*4;if(Math.random()<dt*5)funke({x:p.x,y:y+10,z:p.z,vy:6,k:0,f:0xd8ff7a,s:8,l:.8})}
  else if(D.art==='zerr'&&reif){const an=d<25&&!voll;if(an){p.zug+=dt/.5;R.nah=p;rz=Math.sin(zeit*46)*.13;y=p.zug*7;sy=1+p.zug*.4;if(Math.random()<dt*22)funke({x:p.x+RD(-6,6),y:2,z:p.z+RD(-3,3),vy:26,vx:RD(-18,18),g:80,k:0,f:0x9a6a42,s:6,l:.5})}else p.zug=Math.max(0,p.zug-dt*2)}
  if(p.k==='glocke'&&reif&&Math.random()<dt*.8)funke({x:p.x+4,y:12,z:p.z,vy:9,k:1,f:0xbfe4ff,s:5,l:1});else if(reif&&p.k!=='irr'&&Math.random()<dt*.16)funke({x:p.x+RD(-4,4),y:15,z:p.z+3,vy:7,k:1,f:0xffffff,s:6,l:.6});
  // pflücken
  if(reif&&!R.zu){const nah=D.art==='zerr'?p.zug>=1:p.k==='stern'?d<30:d<mag+(p.k==='stern'?8:0);if(nah&&(!voll||p.k==='stern')){E.push({e:'kraut',k:p.k,p,x:p.x,y:y+8,z:p.z,laut:D.art==='zerr'});p.zug=0;p.da=0;if(p.k==='stern'){stern.an=0}else p.t=D.art==='flug'?RD(9,13):RD(12,18);continue}else if(d<mag&&voll)E.push({e:'voll'})}
  const m=KN[p.k];if(!m)continue;const g=gr*1.05;M4.compose(V1.set(p.x,y,p.z),QU.setFromEuler(EU.set(0,ry+(D.art==='flug'?p.w:0)*.15,rz)),V2.set(g,g*sy,g));m[0].setMatrixAt(zahl[p.k]++,M4)}
 for(const k in KN){KN[k][0].count=KN[k][1].count=zahl[k];KN[k][0].instanceMatrix.needsUpdate=true}
 // Sternschnuppe
 if(stern.an){if(stern.fall<1){stern.fall=Math.min(1,stern.fall+dt/1.4);const q=1-stern.fall,x=stern.x+q*260,y=q*420+8,z=stern.z-q*120;for(let i=0;i<4;i++)funke({x:x+RD(-4,4),y:y+RD(-4,4),z,k:i%2,f:i%2?0xfff6c0:0xffd84a,s:RD(9,18),l:.8});if(stern.fall>=1){puff(stern.x,8,stern.z,24,{k:1,f:[0xffe27a,0xffffff],s:11,h:70,v:60});E.push({e:'einschlag'})}}else if(Math.random()<dt*9)funke({x:stern.x+RD(-12,12),y:RD(4,24),z:stern.z,vy:18,k:1,f:0xffe98a,s:RD(5,9),l:1});stern.t2-=dt;if(stern.t2<0){stern.an=0;stern.fall=0}}
 const a=stern.an&&stern.fall>=1?1:0;sternS.position.set(stern.x,16,stern.z);sternS.userData.a=a*.8;sternB.visible=!!a;sternB.position.set(stern.x,130,stern.z);sternB.material.opacity=a*(.22+.06*Math.sin(zeit*4))}
function sternFall(){const O=['wald',...Object.keys(offen).filter(k=>offen[k])],c=KREIS[O[Math.random()*O.length|0]];for(let i=0;i<40;i++){const a=Math.random()*TAU,q=Math.sqrt(Math.random())*(c[2]-50),x=c[0]+Math.cos(a)*q,z=c[1]+Math.sin(a)*q;if(hyp(x,z)<130||teichD(x,z)<8||plaetze.some(p=>hyp(p.x-x,p.z-z)<16))continue;Object.assign(stern,{x,z,x0:x,z0:z,an:1,fall:0,da:1,auf:1,t:0,t2:55});return true}}
function schieb(){const r=rand(hx.x,hx.z);if(r>-16){// sanft zurück ins Gelände
  const e=2,gx=rand(hx.x+e,hx.z)-rand(hx.x-e,hx.z),gz=rand(hx.x,hx.z+e)-rand(hx.x,hx.z-e),l=hyp(gx,gz)||1;hx.x-=gx/l*(r+16);hx.z-=gz/l*(r+16)}}

// ---------- Sinnbilder: ein großes Blatt, einmal gemalt ----------
const symbol={};function symbole(L){const N=128,sp=10,ze=Math.ceil(L.length/sp),c=document.createElement('canvas');c.width=N*sp;c.height=N*ze;const g=c.getContext('2d'),s2=new T.Scene(),k=new T.PerspectiveCamera(20,1,1,900),h=new T.HemisphereLight(0xffffff,0xc8b8d0,2.3),l=new T.DirectionalLight(0xfff2dc,2.2);l.position.set(-.5,1,.8);s2.add(h,l);
 const pr0=ren.getPixelRatio(),alt=PM.strich.value.clone(),r2=ren;r2.setPixelRatio(1);r2.setSize(N*2,N*2,false);PM.strich.value.set(5/(N*2),5/(N*2));r2.setClearColor(0,0);const sch=r2.shadowMap.enabled;
 L.forEach(([n,f,o={}],i)=>{const G=typeof f==='function'&&f.length?H.netz('sy'+n,f,{schw:o.schw||2.4}):f(),b=new T.Group();b.add(G);b.position.y=40;b.rotation.set(o.rx==null?.32:o.rx,o.ry==null?.35:o.ry,o.rz||0);s2.add(b);b.updateMatrixWorld(true);let R0=1,c0=new T.Vector3(),mi=[1e9,1e9,1e9],ma=[-1e9,-1e9,-1e9];G.traverse(q=>{if(q.isMesh){const p=q.geometry.attributes.position;for(let j=0;j<p.count;j+=3){V1.fromBufferAttribute(p,j).applyMatrix4(q.matrixWorld);const v=[V1.x,V1.y,V1.z];for(let e=0;e<3;e++){mi[e]=Math.min(mi[e],v[e]);ma[e]=Math.max(ma[e],v[e])}}}});
  c0.set((mi[0]+ma[0])/2,(mi[1]+ma[1])/2,(mi[2]+ma[2])/2);R0=Math.max(ma[0]-mi[0],ma[1]-mi[1])/2*1.1+(ma[2]-mi[2])*.06;const d=R0/Math.tan(10*PI/180);k.position.set(c0.x,c0.y,c0.z+d);k.far=d*3;k.near=d*.2;k.updateProjectionMatrix();r2.render(s2,k);const x=i%sp*N,y=(i/sp|0)*N;g.drawImage(r2.domElement,x,y,N,N);symbol[n]=[i%sp,i/sp|0];s2.remove(b)});
 r2.setPixelRatio(pr0);PM.strich.value.copy(alt);symbol.sp=sp;symbol.ze=ze;return new Promise(z=>c.toBlob(b=>{symbol.url=URL.createObjectURL(b);z()},'image/png'))}

function zeichne(){if(++bild%2||bild<4)ren.shadowMap.needsUpdate=true;ren.render(sz,cam)}
window.HexeWelt={kette,ende,ringe,ringeAn,kr,kraeheLos,lebt,R,wo,HO,KE,HORT,ko,HT0,hausTeil,hausGeist,belebe,stempel,huette,gastOrt,flieg,sz,cam,ren,hx,ka,TH,TOR,KREIS,kamera,plaetze,stern,gaeste,gehend,groesse,update,zeichne,pr,boden,rand,schieb,offen:o=>{offen=o;for(const k in dornen)if(!o[k])dornen[k].visible=true},dornenWeg(s){for(const k in dornen)if(s[k])dornen[k].visible=false},symbole,symbol,krautFlug,trankFlug,trankName,funke,puff,regal,gastNeu,trinkt,sternFall,katzeFarbe,rabe,rufeRabe(){rabe.t=.5},schein,scheine};
})();
