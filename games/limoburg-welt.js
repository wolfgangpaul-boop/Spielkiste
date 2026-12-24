// Limoburg: die Welt in 3D. Gelände, Wald, Wolken, Siedlung, Figuren, Kampfbilder und Kamera. Regeln kommen aus limoburg-kern.js.
(function(){
'use strict';
const T=THREE,C=Limo,F=LM.F,PI=Math.PI,NORD=-C.LAENDER*C.RH*C.FELD;
const glatt=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)},mix=(a,b,t)=>a+(b-a)*t;
const zz=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)},rausch=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=glatt(0,1,x-i),v=glatt(0,1,y-j);return(zz(i,j)*(1-u)+zz(i+1,j)*u)*(1-v)+(zz(i,j+1)*(1-u)+zz(i+1,j+1)*u)*v};
const zufall=q=>()=>(q=q*16807%2147483647)/2147483647;
const ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches;
const FZ=C.pz(C.FLUSS),flussZ=x=>FZ+glatt(36,90,Math.abs(x))*(Math.sin(x*.045)*16);
function hoehe(x,z){const s=Math.abs(x),f=Math.abs(z-flussZ(x)),frei=glatt(6,26,f);let h=(glatt(38,95,s)*7+glatt(80,190,s)*30*rausch(x*.018+4,z*.018))*frei;h+=glatt(NORD-34,NORD-120,z)*34*(.4+rausch(x*.02,z*.02+7))+glatt(26,120,z)*5*rausch(x*.02,z*.03);h+=(rausch(x*.11,z*.11)-.5)*1.2*glatt(38,55,s)*frei;const u=glatt(5.6,3.2,f);return h*(1-u)-2.6*u}
// ---------- Bühne ----------
const cv=document.getElementById('cv'),ren=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;ren.shadowMap.autoUpdate=false;
const sz=new T.Scene();sz.background=new T.Color(0xbfe3ee);sz.fog=new T.Fog(0xbfe3ee,500,1100);
sz.add(new T.HemisphereLight(0xe8f4ff,0x9a8a5a,1.75));const sonne=new T.DirectionalLight(0xfff0cf,2.55);sonne.castShadow=true;sonne.shadow.bias=-.0006;sonne.shadow.normalBias=.35;sz.add(sonne,sonne.target);
const kam=new T.PerspectiveCamera(28,1,10,1400);
// ---------- Boden: Weg, Höfe und Pfade stehen als Abstandsfeld in einer kleinen Karte, die Kanten zeichnet der Shader gestochen scharf ----------
const MX=-60,MW=120,MZ=NORD-50,MH=-MZ+30,PX=3,TW=MW*PX,TH=MH*PX,feld=new Uint8Array(TW*TH*4),wegT=new T.DataTexture(feld,TW,TH,T.RGBAFormat);wegT.magFilter=wegT.minFilter=T.LinearFilter;
function stempel(k,x,z,r,plus){const R=8,a=Math.max(0,Math.floor((x-R-MX)*PX)),b=Math.min(TW-1,Math.ceil((x+R-MX)*PX)),c=Math.max(0,Math.floor((z-R-MZ)*PX)),d=Math.min(TH-1,Math.ceil((z+R-MZ)*PX));for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){const D=Math.hypot(MX+(i+.5)/PX-x,MZ+(j+.5)/PX-z)+(plus||0),v=Math.max(0,255*(1-D/R))|0,q=(j*TW+i)*4+k;if(v>feld[q])feld[q]=v}}
for(let s=0;s<C.LANG;s+=.9){const o=C.ort(s);stempel(0,o.x,o.z)}
function hoefe(s){for(let i=1;i<feld.length;i+=4)feld[i]=0;
 const kasten=(x,z,w,d)=>{const a=Math.floor((x-w-6-MX)*PX),b=Math.ceil((x+w+6-MX)*PX),c=Math.floor((z-d-6-MZ)*PX),e=Math.ceil((z+d+6-MZ)*PX);for(let j=Math.max(0,c);j<=Math.min(TH-1,e);j++)for(let i=Math.max(0,a);i<=Math.min(TW-1,b);i++){const dx=Math.max(0,Math.abs(MX+(i+.5)/PX-x)-w+2),dz=Math.max(0,Math.abs(MZ+(j+.5)/PX-z)-d+2),D=Math.hypot(dx,dz)+1.5,v=Math.max(0,255*(1-D/8))|0,q=(j*TW+i)*4+1;if(v>feld[q])feld[q]=v}};
 kasten(0,-5,12+s.herz*.6,8.4);for(const[k,b]of Object.entries(s.b)){const[c,r]=k.split(',').map(Number),x=C.px(c),z=C.pz(r);kasten(x,z+.3,4.4,4.2);
  // Pfad von der Tür zum nächsten Stück Weg
  let m=1e9,u=null;for(const p of C.P){const d=Math.hypot(p[0]-x,p[1]-z-4)+(p[1]<z-6?3:0);if(d<m){m=d;u=p}}if(m<26){const n=Math.ceil(m/1.1);for(let i=0;i<=n;i++){const t=i/n;stempel(1,x+(u[0]-x)*t+Math.sin(t*PI)*1.1,z+4+(u[1]-z-4)*t,8,1.9)}}}
 wegT.needsUpdate=true}
const zell=new Uint8Array(C.SP*C.LAENDER*C.RH*4),zellT=new T.DataTexture(zell,C.SP,C.LAENDER*C.RH,T.RGBAFormat);zellT.magFilter=zellT.minFilter=T.NearestFilter;
const U={uWeg:{value:wegT},uZell:{value:zellT},uZeig:{value:0},uFront:{value:-60},uT:{value:0},uReich:{value:new T.Vector3(0,0,0)},uReichK:{value:0}};
const NOISE=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float rn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`;
(function boden(){const xs=[],zs=[];for(let v=-420;v<-60;v+=Math.max(7,(-60-v)*.12))xs.push(v);for(let v=-60;v<=60;v+=5)xs.push(v);for(let v=67;v<420;v+=Math.max(7,(v-60)*.12))xs.push(v);
 for(let v=-820;v<NORD-20;v+=Math.max(7,(NORD-20-v)*.1))zs.push(v);for(let v=NORD-20;v<150;v+=Math.abs(v-FZ)<40?1.6:7)zs.push(v);const n=xs.length,P=[],I=[];zs.forEach((z,j)=>xs.forEach((x,i)=>{P.push(x,hoehe(x,z),z);if(j<zs.length-1&&i<n-1){const a=j*n+i;I.push(a,a+n,a+1,a+n,a+n+1,a+1)}}));
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const m=new T.MeshLambertMaterial({color:0xffffff});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vW;uniform sampler2D uWeg,uZell;uniform float uZeig,uFront,uT,uReichK;uniform vec3 uReich;${NOISE}
vec3 gruen(float z){float r=(-z-5.+5.)/60.;vec3 a=vec3(.235,.565,.075),b=vec3(.150,.460,.085),c=vec3(.420,.540,.120),d=vec3(.200,.570,.140),e=vec3(.500,.500,.130);vec3 o=mix(a,b,smoothstep(.9,1.06,r));o=mix(o,c,smoothstep(1.9,2.06,r));o=mix(o,d,smoothstep(2.9,3.06,r));return mix(o,e,smoothstep(3.9,4.06,r));}`).replace('#include <color_fragment>',`#include <color_fragment>
vec2 p=vW.xz;float n1=rn(p*.055),n2=rn(p*.16+7.),n3=rn(p*.9),n4=rn(p*2.6);vec3 g=gruen(p.y+(n2-.5)*9.);
g*=mix(.86,1.1,smoothstep(.42,.5,n1));g*=mix(1.,1.09,smoothstep(.55,.6,n2));g*=mix(.97,1.03,n3);g=mix(g,g*.80,smoothstep(3.,16.,vW.y)*.6);
vec2 uv=vec2((p.x-(${MX}.))/${MW}.,(p.y-(${MZ}.))/${MH}.);vec4 w=vec4(0.);if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.)w=texture2D(uWeg,uv);
// Bauplätze: helle Rasenstücke, nur solange man etwas aufstellt
vec2 ce=vec2(p.x+35.,5.-p.y)/10.,cf=abs(fract(ce)-.5);if(uZeig>.01&&ce.x>0.&&ce.x<7.&&ce.y>0.&&ce.y<30.){float fr=texture2D(uZell,vec2(ce.x/7.,ce.y/30.)).r;float d=length(max(cf-.33,0.))-.09;g=mix(g,vec3(.62,.80,.22),fr*uZeig*(1.-smoothstep(-.012,.012,d))*(.72+.18*sin(uT*3.)));}
float a=max(w.r,w.g*.97)+(n3-.5)*.05+(n4-.5)*.03;
g=mix(g,g*.80,smoothstep(.53,.55,a));vec3 sand=mix(vec3(.80,.56,.27),vec3(.88,.67,.36),smoothstep(.45,.55,n2));sand*=mix(.93,1.05,smoothstep(.4,.6,n4));
float spur=smoothstep(.035,.0,abs(w.r-.80))*smoothstep(.35,.6,n2+n3*.3);sand*=1.-.13*spur;sand=mix(sand,vec3(.95,.86,.66),step(.93,h21(floor(p*1.7)))*step(.25,h21(floor(p*1.7)+3.))*.55);
if(uReichK>.01)sand=mix(sand,vec3(1.,.80,.16),uReichK*smoothstep(uReich.z+.4,uReich.z-.4,distance(p,uReich.xy))*step(.6,w.r));
g=mix(g,sand,smoothstep(.585,.60,a));
g=mix(g,vec3(.86,.72,.42),smoothstep(-.1,-.7,vW.y));g=mix(g,vec3(.35,.52,.45),smoothstep(-1.1,-2.4,vW.y));
// Noch nicht erobertes Land liegt im Schatten des Waldes
float dk=smoothstep(uFront+1.,uFront-5.,p.y+(n2-.5)*4.);g=mix(g,g*vec3(.60,.74,.78),dk);
diffuseColor.rgb=g;`)};
 const o=new T.Mesh(g,m);o.receiveShadow=true;o.frustumCulled=false;o.renderOrder=2;sz.add(o)})();
// Fluss
(()=>{const P=[],I=[];let k=0;for(let x=-420;x<=420;x+=6,k++){const z=flussZ(x);P.push(x,-.95,z-7,x,-.95,z+7);if(k)I.push(k*2-2,k*2-1,k*2,k*2-1,k*2+1,k*2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const m=new T.MeshLambertMaterial({color:0xffffff});
 m.onBeforeCompile=s=>{s.uniforms.uT=U.uT;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform float uT;'+NOISE).replace('#include <color_fragment>',`float q=rn(vec2(vW.x*.09-uT*.55,vW.z*.7)),q2=rn(vec2(vW.x*.2-uT*.9,vW.z*1.3+5.));vec3 c=mix(vec3(.06,.42,.62),vec3(.12,.56,.72),smoothstep(.45,.55,q));c=mix(c,vec3(.85,.97,1.),smoothstep(.77,.80,q2));diffuseColor.rgb=c;`)};
 const o=new T.Mesh(g,m);o.receiveShadow=true;o.frustumCulled=false;sz.add(o);const b=LM.ding(LM.bruecke);b.position.set(C.px(3),.1,FZ);sz.add(b)})();
// ---------- Wald ----------
const TM=new T.Matrix4(),QU=new T.Quaternion(),EU=new T.Euler(),V=new T.Vector3(),SK=new T.Vector3(),CO=new T.Color();
function viele(geo,L,o){o=o||{};if(!L.length)return null;const m=new T.InstancedMesh(LM.geo(geo),LM.mat,L.length);L.forEach(([x,z,k,f],i)=>{EU.set(0,(x*7+z*3)%6.28,0);TM.compose(V.set(x,hoehe(x,z)-.15,z),QU.setFromEuler(EU),SK.set(k,k*(.92+((x*13+z)%1+1)%1*.2),k));m.setMatrixAt(i,TM);m.setColorAt(i,CO.setScalar(f||1))});m.castShadow=!o.flach;m.receiveShadow=true;m.computeBoundingSphere();return m}
(()=>{const R=zufall(41);for(let a=60;a>NORD-150;a-=70){const L={baum:[],tanne:[],fels:[],busch:[]};for(let i=0;i<150;i++){const q=R(),x=(R()<.5?-1:1)*(39+Math.pow(R(),1.5)*150),z=a-R()*70;if(Math.abs(z-flussZ(x))<9)continue;const l=C.land(-z/10),p=R();if(Object.values(L).some(M=>M.some(e=>Math.hypot(e[0]-x,e[1]-z)<5.4)))continue;const t=l<=0?(p<.75?'baum':p<.86?'busch':p<.95?'tanne':'fels'):l===1?(p<.75?'tanne':p<.93?'baum':'fels'):l===2?(p<.35?'fels':p<.7?'tanne':'baum'):l===3?(p<.6?'baum':p<.8?'busch':'tanne'):(p<.68?'tanne':'fels');L[t].push([x,z,t==='busch'?1.3+R():t==='fels'?1.2+R()*1.6:1.25+R()*.75,.86+R()*.2])}
  // hinter dem letzten Land und vor dem ersten steht Wald über die ganze Breite
  if(a<NORD+20||a>10)for(let i=0;i<60;i++){const x=(R()-.5)*76,z=a-R()*70;if((z>NORD-26&&z<20)||Object.values(L).some(M=>M.some(e=>Math.hypot(e[0]-x,e[1]-z)<6))||C.P.some(p=>Math.hypot(p[0]-x,p[1]-z)<6))continue;L[z>0?'baum':'tanne'].push([x,z,1.3+R()*.7,.9+R()*.15])}
  for(const t in L){const m=viele(t,L[t]);m&&sz.add(m)}}
 // Gras und Blumen auf den Wiesen
 for(let l=0;l<C.LAENDER;l++){const G=[],B=[];for(let i=0;i<230;i++){const x=(R()-.5)*92,z=6-l*60-R()*60;if(C.P.some(p=>Math.hypot(p[0]-x,p[1]-z)<3.4)||Math.abs(z-FZ)<7||Math.abs(x)<15&&z>-17)continue;(R()<.8?G:B).push([x,z,.8+R()*.6,1])}for(const[t,L]of[['gras',G],['blume',B]]){const m=viele(t,L,{flach:1});m&&sz.add(m)}}})();
// Waldstücke auf fremdem Land: verschwinden, wenn das Land dazukommt
const fremd=[];(()=>{const R=zufall(97);for(let l=1;l<C.LAENDER;l++){const La=C.ort(C.LAGER[l+0]),L=[];for(let r=l*6;r<l*6+6;r++)for(let c=0;c<7;c++)if(C.istBauland(c,r)&&!C.NATUR[C.key(c,r)])for(let i=0;i<2;i++){const x=C.px(c)+(R()-.5)*8,z=C.pz(r)+(R()-.5)*7;if(Math.hypot(x-La.x,z-La.z)<15||C.P.some(p=>Math.hypot(p[0]-x,p[1]-z)<5.2)||(l===4&&z<C.pz(27)))continue;L.push([x,z,1.05+R()*.5,.72+R()*.12])}const m=viele(l===2||l===4?'tanne':l===1?'tanne':'baum',L);if(m){m.userData={L,l};sz.add(m);fremd[l]=m}}})();
// ---------- Wolken über dem unbekannten Norden ----------
const wolken=[];(()=>{const R=zufall(5),g=new T.SphereGeometry(1,12,8),m=new T.MeshLambertMaterial({color:0xffffff,emissive:0x8fb4cc,emissiveIntensity:.5});for(let l=2;l<=C.LAENDER;l++){const L=[],a=l===C.LAENDER?NORD-34:-l*60+2,t=l===C.LAENDER?120:60;for(let i=0;i<(l===C.LAENDER?70:46);i++){const r=7+R()*8;L.push([(R()-.5)*210,8+R()*8,a-R()*t,r,(R()-.5)*2,R()*6])}const q=new T.InstancedMesh(g,m,L.length);q.userData={L,weg:0,l};q.frustumCulled=false;sz.add(q);wolken[l]=q}})();
function wolkeSetz(q,t){const k=q.userData.weg,L=q.userData.L;q.visible=k<1;if(k>=1)return;L.forEach(([x,y,z,r,w,ph],i)=>{const s=r*(1-glatt(.35,1,k));V.set(x+Math.sin(t*.12+ph)*2+Math.sign(x||1)*k*k*90,y+k*10,z-k*24);TM.compose(V,QU.identity(),SK.set(s*1.35,s*.62,s));q.setMatrixAt(i,TM)});q.instanceMatrix.needsUpdate=true}
// ---------- Siedlung ----------
const bauten=new Map(),dinge=new Map(),tore=[],lagerM=[],anim=[];
let S=null,herzM=null,herzL=0;
const wachse=(g,wie)=>{g.userData.t0=zeit;g.userData.wie=wie||'neu'};
const animiere=(d,f,e)=>anim.push({t:0,d,f,e});
function kopfDazu(g,id,l){const q=LM.kopf(id,l);if(q){q.position.y=g.userData.h;q.rotation.order='YXZ';g.add(q);g.userData.kopf=q}}
function stell(k,b,wie){const alt=bauten.get(k);if(alt)sz.remove(alt.g);const g=LM.haus(b.id,b.l),[c,r]=k.split(',').map(Number);g.position.set(C.px(c),0,C.pz(r));kopfDazu(g,b.id,b.l);sz.add(g);bauten.set(k,{g,id:b.id,l:b.l});if(wie){wachse(g,wie);staub(g.position.x,g.position.z,wie==='neu'?16:20)}return g}
function herzStell(wie){if(herzM)sz.remove(herzM);herzM=LM.haus('herz',S.herz);const k=[1.15,1.05,1,.9,.96,.98][S.herz-1];herzM.scale.setScalar(k);herzM.userData.k=k;herzM.position.set(0,0,-4.4);herzL=S.herz;sz.add(herzM);if(wie){wachse(herzM,'aus');staub(0,2,40)}}
function torStell(k,wie){if(tore[k])sz.remove(tore[k].g);const l=S.tor[k],p=C.TOR[k],g=new T.Group(),m=LM.ding(b=>{const x=p.x;LM.mauer(b,l,-39-x,l>1?-4.6:-3.6);LM.mauer(b,l,l>1?4.6:3.6,39-x);LM.tor(b,l)}),f=LM.ding(LM.torfluegel,l);g.add(m,f);g.position.set(p.x,0,p.z);sz.add(g);tore[k]={g,f,l,auf:0};if(wie){wachse(g,'aus');for(let x=-34;x<35;x+=9)staub(x,p.z,5)}}
function natur(){for(const k in C.NATUR){const[c,r]=k.split(',').map(Number),da=!S.weg[k];if(da&&!dinge.has(k)){const g=new T.Group(),R=zufall(c*31+r*17+3),t=C.NATUR[k],x=C.px(c),z=C.pz(r),art=t==='f'?'fels':C.land(r)===1||C.land(r)===4?'tanne':'baum';for(let i=0;i<(t==='f'?1:3);i++){const m=new T.Mesh(LM.geo(art),LM.mat),s=t==='f'?1.75:1+R()*.35;m.scale.setScalar(s);m.position.set(t==='f'?0:[-2.4,2.3,0][i]+R()*.6,0,t==='f'?0:[-1.6,-1,2.2][i]);m.rotation.y=R()*6;m.castShadow=m.receiveShadow=true;g.add(m)}g.position.set(x,0,z);sz.add(g);dinge.set(k,g)}else if(!da&&dinge.has(k)&&!dinge.get(k).userData.f){sz.remove(dinge.get(k));dinge.delete(k)}}}
function fallen(k){const g=dinge.get(k);if(!g)return;g.userData.f=1;const fels=g.children.length===1,p=g.position;if(fels)brocken(p.x,1.5,p.z,18,F.stein);else brocken(p.x,3.5,p.z,16,F.laub);animiere(.6,t=>{g.children.forEach((m,i)=>{if(fels)m.scale.setScalar(1.75*(1-t));else{m.rotation.z=(i%2?-1:1)*t*t*1.5;m.position.y=-t*t*1.5;if(t>.75)m.scale.setScalar(Math.max(.01,(1-t)*4))}})},()=>{sz.remove(g);dinge.delete(k)})}
function lagerStell(){for(let l=1;l<=5;l++){const soll=!S.frei&&(l===S.land||l===S.land+1&&l<5&&false);if(soll&&!lagerM[l]){const g=LM.ding(LM.lager,l+1>5?5:l+1),o=C.ort(C.LAGER[l]);g.position.set(o.x,0,o.z-3);g.scale.setScalar(.92);sz.add(g);lagerM[l]=g}else if(!soll&&lagerM[l]&&!lagerM[l].userData.f){sz.remove(lagerM[l]);lagerM[l]=null}}}
function zellen(an){let n=0;for(let r=0;r<C.LAENDER*C.RH;r++)for(let c=0;c<C.SP;c++){const f=C.frei(S,c,r);if(f)n++;zell[(r*C.SP+c)*4]=f?255:0}zellT.needsUpdate=true;zeigSoll=an?1:0;return n}
let zeigSoll=0,reichSoll=0;
function abgleich(s,sofort){S=s;for(const k in s.b){const a=bauten.get(k),b=s.b[k];if(!a||a.id!==b.id||a.l!==b.l)stell(k,b,sofort?0:a&&a.id===b.id?'aus':'neu')}for(const[k,a]of bauten)if(!s.b[k]){sz.remove(a.g);bauten.delete(k)}
 if(herzL!==s.herz)herzStell(!sofort&&herzL);for(let k=0;k<Math.min(5,s.land);k++)if(!tore[k]||tore[k].l!==s.tor[k])torStell(k,!sofort&&tore[k]);natur();lagerStell();hoefe(s);if(sofort){U.uFront.value=frontZ();for(let l=1;l<C.LAENDER;l++)if(fremd[l])fremd[l].visible=l>=s.land;for(let l=2;l<=5;l++)wolken[l].userData.weg=l<=s.land?1:0}schatten=3;leuteSoll();postenSetzen()}
const frontZ=()=>S.land>=C.LAENDER&&S.frei?NORD-90:-S.land*60+5;
// Neues Land: Lager fällt, Wald weicht, Wolken ziehen fort
function erobert(alt){const g=lagerM[alt];if(g){g.userData.f=1;staub(g.position.x,g.position.z,40);animiere(.9,t=>{g.scale.set(.92*(1+t*.2),.92*Math.max(.02,1-t*t),.92*(1+t*.2));g.rotation.z=t*.1},()=>{sz.remove(g);lagerM[alt]=null;lagerStell()})}
 const a=U.uFront.value,b=frontZ(),m=fremd[alt];animiere(3,t=>{U.uFront.value=mix(a,b,glatt(0,1,t));if(m){const z=U.uFront.value;m.userData.L.forEach(([x,Z,k],i)=>{const q=glatt(z+6,z-2,Z);EU.set(0,(x*7+Z*3)%6.28,(1-q)*1.3);TM.compose(V.set(x,-(1-q)*2,Z),QU.setFromEuler(EU),SK.setScalar(Math.max(.001,k*q)));m.setMatrixAt(i,TM)});m.instanceMatrix.needsUpdate=true}schatten=2},()=>{if(m)m.visible=false});
 const w=wolken[alt+1];if(w&&alt<C.LAENDER)animiere(3.4,t=>{w.userData.weg=t})}
// ---------- Teilchen ----------
const TN=420,tl=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial({color:0xffffff}),TN),TD=[];tl.frustumCulled=false;tl.setColorAt(0,CO.set(1,1,1));sz.add(tl);let tn=0;for(let i=0;i<TN;i++)TD.push({t:0,d:0});
function teil(x,y,z,vx,vy,vz,d,r,col,g,w){const p=TD[tn];p.x=x;p.y=y;p.z=z;p.vx=vx;p.vy=vy;p.vz=vz;p.t=0;p.d=d;p.r=r;p.g=g==null?-26:g;p.w=w||0;tl.setColorAt(tn,CO.set(col));tl.instanceColor.needsUpdate=true;tn=(tn+1)%TN}
const RD=(a,b)=>a+Math.random()*(b-a);
const staub=(x,z,n)=>{for(let i=0;i<n;i++){const a=RD(0,6.28),v=RD(3,9);teil(x+Math.cos(a)*3,.6,z+Math.sin(a)*3,Math.cos(a)*v,RD(1,5),Math.sin(a)*v,RD(.5,.9),RD(.5,1.2),i%3?0xf0dcb0:0xffffff,-4,1)}};
const brocken=(x,y,z,n,col)=>{for(let i=0;i<n;i++){const a=RD(0,6.28),v=RD(3,11);teil(x+RD(-1,1),y,z+RD(-1,1),Math.cos(a)*v,RD(4,13),Math.sin(a)*v,RD(.5,.9),RD(.2,.55),i%4?col:0xffffff)}};
const platsch=(x,z,r,gross)=>{for(let i=0;i<(gross?46:18);i++){const a=RD(0,6.28),v=RD(4,gross?20:12);teil(x+Math.cos(a)*r*.2,.8,z+Math.sin(a)*r*.2,Math.cos(a)*v,RD(5,gross?20:12),Math.sin(a)*v,RD(.45,.85),RD(.3,gross?.95:.6),i%4===0?0xffffff:i%4===1?0xffee9a:F.gelb)}};
function teilchen(dt){let n=0;for(let i=0;i<TN;i++){const p=TD[i];if(p.d<=0){if(p.leer)continue;p.leer=1;TM.makeScale(0,0,0);tl.setMatrixAt(i,TM);n++;continue}p.leer=0;p.t+=dt;if(p.t>=p.d){p.d=0;continue}p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.1&&p.g<-5){p.y=.1;p.vy*=-.3;p.vx*=.6;p.vz*=.6}if(p.w){p.vx*=1-2.5*dt;p.vz*=1-2.5*dt}const u=p.t/p.d,s=p.r*(p.w?Math.sin(Math.min(1,u*1.2+.15)*PI*.9):1-u*u);TM.makeScale(s,s,s);TM.setPosition(p.x,p.y,p.z);tl.setMatrixAt(i,TM);n++}if(n)tl.instanceMatrix.needsUpdate=true}
// ---------- Lebensbalken: je Figur eine kleine Tafel, immer zur Kamera gedreht ----------
const BN=80,bg=new T.PlaneGeometry(1,1),bf=new T.InstancedBufferAttribute(new Float32Array(BN*4),4),bM=new T.ShaderMaterial({transparent:true,depthTest:false,vertexShader:'attribute vec4 bd;varying vec2 u;varying vec4 b;void main(){u=uv;b=bd;vec4 c=viewMatrix*vec4(instanceMatrix[3].xyz,1.);c.xy+=position.xy*vec2(bd.x,bd.x*.17+.18);gl_Position=projectionMatrix*c;}',fragmentShader:'varying vec2 u;varying vec4 b;void main(){vec3 k=vec3(.13,.10,.18);vec2 q=u*vec2(b.x,b.x*.17+.18),h=vec2(b.x,b.x*.17+.18)*.5;float r=h.y,d=length(max(abs(q-h)-h+r,0.))-r;if(d>0.)discard;vec3 c=k;float i=d+.13;if(i<0.){float f=(q.x-.13)/(b.x-.26);vec3 v=b.z<.5?vec3(.93,.30,.26):b.z<1.5?vec3(.36,.78,.30):vec3(1.,.77,.18);c=f<b.y?v*(u.y>.5?1.12:.94):vec3(.27,.22,.33);}gl_FragColor=vec4(pow(c,vec3(1.)),1.);}'}),bal=new T.InstancedMesh(bg,bM,BN);bg.setAttribute('bd',bf);bal.frustumCulled=false;bal.renderOrder=9;sz.add(bal);let bn=0;
function balken(x,y,z,w,f,art){if(bn>=BN)return;TM.makeTranslation(x,y,z);bal.setMatrixAt(bn,TM);bf.setXYZW(bn,w,Math.max(0,f),art,0);bn++}
// ---------- Figuren ----------
const pool={},figur=typ=>{const p=pool[typ]||(pool[typ]=[]),m=p.pop()||new T.Mesh(LM.geo(typ),LM.mat);m.castShadow=true;m.receiveShadow=false;m.userData.typ=typ;m.material=LM.mat;m.scale.setScalar(1);m.rotation.set(0,0,0,'YXZ');sz.add(m);return m},gib=m=>{sz.remove(m);pool[m.userData.typ].push(m)};
// Leute im Alltag
const leute=[];function leuteSoll(){const n=Math.min(16,2+Math.floor(C.einwohner(S)/11));while(leute.length<n){const m=figur('leute'+leute.length%4);leute.push({m,s:RD(4,40),z:RD(4,60),q:RD(-1.7,1.7),v:RD(2.6,4.4),w:RD(0,3),ph:RD(0,9),da:0})}}
function leuteLauf(dt,krieg){const max=C.TOR[Math.min(S.land,5)-1].s-14;for(const l of leute){if(krieg){l.z=0;if(l.s<=3.2){l.da=Math.max(0,l.da-dt*4)}else l.da=1}else l.da=Math.min(1,l.da+dt*2);if(l.w>0&&!krieg){l.w-=dt;if(l.w<=0)l.z=RD(3,max)}else{const d=l.z-l.s,v=l.v*(krieg?3.4:1);if(Math.abs(d)<.5)l.w=RD(1,5);else l.s+=Math.sign(d)*Math.min(Math.abs(d),v*dt);l.r=Math.sign(d)}const o=C.ort(l.s,l.q),g=l.w<=0||krieg;l.ph+=dt*l.v*(krieg?5:2.6);l.m.position.set(o.x,g&&!ruhig?Math.abs(Math.sin(l.ph))*.45:0,o.z);l.m.rotation.y=Math.atan2(o.dx*(l.r||1),o.dz*(l.r||1));l.m.rotation.z=g?Math.sin(l.ph)*.1:0;l.m.scale.setScalar(Math.max(.001,l.da))}}
// Wachen und Ritter stehen im Frieden vor dem Tor
const posten=[];function postenSetzen(){const f=Math.min(S.land,5)-1,L=C.alle(S,'kaserne').reduce((a,b)=>a+b.l,0),n=1+(L?1+L:0);while(posten.length<n)posten.push({m:figur(posten.length?'wache':'held'),ph:RD(0,9),s:-1});while(posten.length>n)gib(posten.pop().m);posten.forEach((p,i)=>{p.zs=C.TOR[f].s+(i?4-Math.floor((i-1)/4)*-3-(0):8);if(i)p.zs=C.TOR[f].s+4+0*i;p.q=i?(((i-1)%4)-1.5)*2.3+(i%2?.5:-.5):0;if(i)p.zs+=0-Math.floor((i-1)/4)*0+((i-1)>>2)*3;if(p.s<0)p.s=p.zs})}
function postenLauf(dt){for(const p of posten){const d=p.zs-p.s,g=Math.abs(d)>.2;if(g)p.s+=Math.sign(d)*Math.min(Math.abs(d),14*dt);p.ph+=dt*(g?12:1.7);const o=C.ort(p.s,p.q),r=g?Math.sign(d):1;p.m.visible=true;p.m.position.set(o.x,g?Math.abs(Math.sin(p.ph))*.5:0,o.z);p.m.rotation.set(0,Math.atan2(o.dx*r,o.dz*r)+(g?0:Math.sin(p.ph*.4)*.35),g?Math.sin(p.ph)*.1:0,'YXZ');p.m.scale.set(1,g?1:1+Math.sin(p.ph)*.012,1)}}
// ---------- Kampfbilder ----------
let K=null;const fig=new Map(),wfig=new Map(),flieg=[],schuss=new Map();let wackel=0,lagerZ=0;
function kampfAn(k){K=k;for(const p of posten)p.m.visible=false}
function kampfAus(){for(const f of fig.values())gib(f.m);fig.clear();for(const f of wfig.values())gib(f.m);wfig.clear();for(const f of schuss.values())gib(f.m);schuss.clear();for(const t of tore){if(t){t.g.rotation.z=0;t.f.visible=true;t.f.rotation.x=0;t.f.position.set(0,0,0)}}for(const p of posten){p.s=C.TOR[Math.min(S.land,5)-1].s+6}K=null}
const BR={strolch:2,flitzer:1.8,werfer:2,brocken:3.4,ramme:4,boss:5.4},BH={strolch:4.1,flitzer:4,werfer:4.1,brocken:6.1,ramme:6,boss:8.6};
function kampfBild(dt,now){if(!K)return;
 for(const e of K.f){let f=fig.get(e.id);if(!f){f={m:figur(e.typ),ph:RD(0,6),h:0,da:0};fig.set(e.id,f)}f.da=Math.min(1,f.da+dt*4);const o=C.ort(e.s,e.q),lauf=!e.haut&&!e.warte;f.ph+=dt*(lauf?e.v*(1-e.lf)*1.7:3);const w=e.typ==='ramme',hau=e.haut?Math.max(0,1-(1-Math.min(1,Math.max(0,e.t)))*3.2):0,st=e.haut&&e.t>.55?Math.sin(Math.min(1,(1.05-e.t)*3)*PI):0;
  f.x=o.x;f.z=o.z;f.m.position.set(o.x-o.dx*st*1.1,lauf&&!w?Math.abs(Math.sin(f.ph))*.5*(e.typ==='boss'?.6:1):0,o.z-o.dz*st*1.1);f.m.rotation.set(st*.45,Math.atan2(-o.dx,-o.dz),lauf&&!w?Math.sin(f.ph)*.12:0,'YXZ');f.m.scale.setScalar(f.da*(e.blitz>0?1.12:1));f.m.material=e.blitz>.045?LM.weiss:LM.mat;if(e.lf>0&&Math.random()<dt*5)teil(o.x+RD(-.6,.6),.8,o.z+RD(-.6,.6),0,1,0,.5,.28,F.sirup,-6);if(e.hp<e.max)balken(o.x,BH[e.typ],o.z,BR[e.typ],e.hp/e.max,0)}
 for(const w of K.w){let f=wfig.get(w.id);if(!f){f={m:figur(w.held?'held':'wache'),ph:RD(0,6),k:0,s:w.s};wfig.set(w.id,f)}const da=!(w.tot>0)&&!w.aus&&w.hp>0;f.k+=((da?1:0)-f.k)*Math.min(1,dt*9);f.m.visible=f.k>.03;const o=C.ort(w.s,w.q),v=(w.s-f.s)/Math.max(dt,.001);f.s=w.s;const lauf=Math.abs(v)>1&&!w.haut;f.ph+=dt*(lauf?13:2);const st=w.haut&&w.t>.5?Math.sin(Math.min(1,(.95-w.t)*2.4)*PI):0,r=lauf&&v<0?-1:1;f.m.position.set(o.x+o.dx*st*1.2,lauf?Math.abs(Math.sin(f.ph))*.5:0,o.z+o.dz*st*1.2);f.m.rotation.set(st*.5,Math.atan2(o.dx*r,o.dz*r),lauf?Math.sin(f.ph)*.1:0,'YXZ');f.m.scale.setScalar(Math.max(.01,f.k));if(w.mut>0&&Math.random()<dt*5)teil(o.x+RD(-1,1),1,o.z+RD(-1,1),0,5,0,.6,.24,F.gelb,-2);if(da&&(w.hp<w.max||w.held))balken(o.x,w.held?6:4.5,o.z,w.held?3.2:2,w.hp/w.max,1)}
 for(const t of K.tor){const M=tore[t.k];if(!M)continue;if(t.hp<t.max&&t.hp>0){const p=C.TOR[t.k];balken(p.x,LM.mauerH[M.l]+(M.l?5.5:3),p.z+1,6,t.hp/t.max,2)}const auf=t.hp<=0;M.auf+=((auf?1:0)-M.auf)*Math.min(1,dt*6);M.f.rotation.x=M.auf*1.45;M.f.position.y=M.auf*.3;if(!auf)M.f.position.z=M.stoss>0?Math.sin(M.stoss*40)*.25:0;if(M.stoss>0)M.stoss-=dt}
 if(K.lager&&K.lager.hp>0){const o=C.ort(K.sLager);balken(o.x,12.5,o.z-4,9,K.lager.hp/K.lager.max,0);const g=lagerM[K.land];if(g){lagerZ=Math.max(0,lagerZ-dt*5);g.scale.set(.92*(1+lagerZ*.05),.92*(1-lagerZ*.08),.92)}}
 // Tor geht im Sturm auf
 if(K.sturm&&tore[K.land-1]){const M=tore[K.land-1];M.f.visible=false}
 for(const g of K.sch){let f=schuss.get(g);if(!f){const art=g.art==='riese'||g.art==='zitrone'?'zitrone':g.art;f={m:figur(art)};schuss.set(g,f);if(g.art==='pfeil'||g.art==='zitrone'){const b=[...bauten.values()].find(b=>b.g.position.x===g.x0&&b.g.position.z===g.z0);f.h=b?b.g.userData.h+(g.art==='pfeil'?1.4:2):8}}
  const u=1-Math.max(0,g.t)/g.T,m=f.m;if(g.art==='riese'){m.scale.setScalar(4.2);m.position.set(g.x+(1-u)*14,3+(1-u*u)*62,g.z+(1-u)*18);m.rotation.set(u*5,u*3,0)}
  else if(g.art==='zitrone'){m.scale.setScalar(1.25+.1*g.l);m.position.set(mix(g.x0,g.x,u),mix(f.h,.6,u)+Math.sin(u*PI)*11,mix(g.z0,g.z,u));m.rotation.set(u*9,u*4,0)}
  else if(g.art==='pfeil'){const e=fig.get(g.ziel),x=e?e.x:f.lx||g.x0,z=e?e.z:f.lz||g.z0;f.lx=x;f.lz=z;m.scale.setScalar(1.25);m.position.set(mix(g.x0,x,u),mix(f.h,1.7,u)+Math.sin(u*PI)*1.6,mix(g.z0,z,u));m.rotation.set(Math.atan2(f.h-1.7,Math.hypot(x-g.x0,z-g.z0))*(.3+u),Math.atan2(x-g.x0,z-g.z0),0,'YXZ')}
  else if(g.art==='stein'){const w=wfig.get(g.w),a=C.ort(g.s,g.q),p=w?w.m.position:a;m.position.set(mix(a.x,p.x,u),2+Math.sin(u*PI)*5,mix(a.z,p.z,u));m.rotation.set(u*9,u*7,0)}}
 for(const[g,f]of schuss)if(!K.sch.includes(g)){gib(f.m);schuss.delete(g)}
 for(const[id,f]of fig)if(!K.f.some(e=>e.id===id)&&!f.weg){gib(f.m);fig.delete(id)}}
// Meldungen aus dem Kern in Bilder umsetzen; Töne und Zahlen macht limoburg.js
function ereignis(v){if(v.e==='weg'){const f=fig.get(v.id);if(!f)return;fig.delete(v.id);const gross=v.typ==='boss'||v.typ==='brocken'||v.typ==='ramme';f.m.material=LM.mat;flieg.push({m:f.m,t:0,vx:RD(-14,14),vy:RD(24,34)*(gross?.8:1),vz:-RD(16,30),r:RD(-9,9)});for(let i=0;i<(gross?12:5);i++)teil(f.x,2,f.z,RD(-6,6),RD(6,13),RD(-6,6),RD(.5,.8),RD(.25,.6),0xffffff,-14);return[f.x,3,f.z]}
 if(v.e==='trinkt'){const f=fig.get(v.id);if(f){fig.delete(v.id);flieg.push({m:f.m,t:0,vx:0,vy:2,vz:-10,r:0,lauf:1})}for(let i=0;i<8;i++)teil(RD(-2,2),3,0,RD(-4,4),RD(5,9),RD(-2,5),.7,.35,0xfff0a8);return}
 if(v.e==='platsch'){platsch(v.x,v.z,v.r,v.art==='riese');if(v.art==='riese')wackel=.35;return}
 if(v.e==='tor'){const M=tore[v.k];if(M){M.stoss=.3;const p=C.TOR[v.k];for(let i=0;i<4;i++)teil(p.x+RD(-2,2),RD(1,3),p.z-1,RD(-4,4),RD(2,7),RD(-6,0),.5,.25,M.l>1?F.stein:F.holz)}return}
 if(v.e==='torweg'){const p=C.TOR[v.k];brocken(p.x,2,p.z,30,tore[v.k]&&tore[v.k].l>1?F.stein:F.holz);wackel=.4;return}
 if(v.e==='lager'){lagerZ=1;const o=C.ort(K.sLager);for(let i=0;i<3;i++)teil(o.x+RD(-5,5),RD(1,4),o.z,RD(-4,4),RD(3,8),RD(0,5),.5,.3,F.lila);return}
 if(v.e==='wegw'||v.e==='wieder'){const f=wfig.get(v.w);if(f)for(let i=0;i<8;i++)teil(f.m.position.x,1.5,f.m.position.z,RD(-5,5),RD(2,6),RD(-5,5),.5,.6,0xffffff,-3,1);return}
 if(v.e==='schuss'){const b=bauten.get(v.k);if(!b)return;const g=b.g,q=g.userData.kopf,p=g.position;if(q)q.userData.ziel=Math.atan2(v.x-p.x,v.z-p.z);g.userData.ruck=1;if(v.id==='sprudel'){const dx=v.x-p.x,dz=v.z-p.z,l=Math.hypot(dx,dz)||1;for(let i=0;i<34;i++){const u=i/34;teil(p.x+dx/l*3,3.8,p.z+dz/l*3,dx/l*RD(50,64)+RD(-3,3),RD(-6,3),dz/l*RD(50,64)+RD(-3,3),RD(.25,.62),RD(.3,.75),i%3?0x7fdcf2:0xffffff,-10)}}
  if(v.id==='sirup')for(let i=0;i<14;i++){const a=RD(0,6.28),r=RD(10,30);teil(p.x,g.userData.h+1,p.z,Math.cos(a)*r,RD(4,9),Math.sin(a)*r,RD(.6,.9),RD(.25,.55),F.sirup)}return}
 if(v.e==='trank'){for(const f of wfig.values())for(let i=0;i<10;i++)teil(f.m.position.x+RD(-1,1),RD(0,3),f.m.position.z+RD(-1,1),0,RD(4,9),0,.8,.3,i%2?F.gelb:0xffffff,-4)}}
function fliegend(dt){for(let i=flieg.length;i--;){const f=flieg[i];f.t+=dt;if(f.lauf){f.m.scale.setScalar(Math.max(.01,1-f.t*2.4))}else{f.vy-=34*dt;f.m.position.x+=f.vx*dt;f.m.position.y+=f.vy*dt;f.m.position.z+=f.vz*dt;f.m.rotation.x+=f.r*dt;f.m.rotation.z+=f.r*.7*dt;f.m.scale.setScalar(Math.max(.01,Math.min(1,2.4-f.t*1.7)))}if(f.t>1.4||f.lauf&&f.t>.4){gib(f.m);flieg.splice(i,1)}}}
// ---------- Fundsache ----------
let fund=null;function fundHin(c,r){fundWeg();const m=figur('sack');m.position.set(C.px(c),0,C.pz(r));fund={m,c,r,t:0}}function fundWeg(){if(fund){gib(fund.m);fund=null}}
// ---------- Kamera ----------
const cam={x:0,z:-22,d:300,zx:0,zz:-22,zd:300,vx:0,vz:0,W:1,H:1,flug:0},NEIG=51*PI/180,TG=Math.tan(14*PI/180);
let oben=70,unten=110;
const passt=()=>{const a=cam.W/cam.H,q=Math.min(38/(TG*a),62/TG);return Math.max(205,q)};
const grenze=()=>{const p=passt();cam.zd=Math.max(p*.42,Math.min(p*1.3,cam.zd));const h=cam.zd*TG,wx=Math.max(0,40-h*cam.W/cam.H*.8);cam.zx=Math.max(-wx,Math.min(wx,cam.zx));const n=S?-Math.min(5,S.land)*60-22+h*.35:-60;cam.zz=Math.max(n,Math.min(-h*.62+24,cam.zz))};
function masse(){const w=cv.clientWidth||innerWidth,h=cv.clientHeight||innerHeight;cam.W=w;cam.H=h;ren.setPixelRatio(window.Perf?Perf.dpr(2):Math.min(2,devicePixelRatio||1));ren.setSize(w,h,false);kam.aspect=w/h;kam.updateProjectionMatrix();const n=w<700?1536:2048;if(sonne.shadow.mapSize.x!==n){sonne.shadow.mapSize.set(n,n);if(sonne.shadow.map){sonne.shadow.map.dispose();sonne.shadow.map=null}}grenze();schatten=3}
let schatten=3,sx=1e9,szz=0,sd=0;
function kamera(dt){if(cam.flug>0){cam.flug-=dt}const k=1-Math.exp(-dt*(cam.flug>0?4.2:16));cam.x+=(cam.zx-cam.x)*k;cam.z+=(cam.zz-cam.z)*k;cam.d+=(cam.zd-cam.d)*k;let x=cam.x,z=cam.z;if(wackel>0){wackel-=dt;if(!ruhig){x+=Math.sin(wackel*70)*wackel*1.6;z+=Math.cos(wackel*83)*wackel*1.2}}
 kam.position.set(x,Math.sin(NEIG)*cam.d,z+Math.cos(NEIG)*cam.d);kam.lookAt(x,0,z);const h=cam.d*TG,b=h*cam.W/cam.H;
 if(Math.abs(cam.x-sx)>4||Math.abs(cam.z-szz)>4||Math.abs(cam.d-sd)>12){sx=cam.x;szz=cam.z;sd=cam.d;const e=Math.min(150,Math.max(b,h*1.35)+16);sonne.position.set(cam.x-60,115,cam.z+62);sonne.target.position.set(cam.x,0,cam.z);sonne.target.updateMatrixWorld();const q=sonne.shadow.camera;q.left=-e;q.right=e;q.top=e;q.bottom=-e;q.near=5;q.far=360;q.updateProjectionMatrix();schatten=2}}
const RC=new T.Raycaster(),EB=new T.Plane(new T.Vector3(0,1,0),0),V2=new T.Vector2();
function bodenBei(px,py,y){V2.set(px/cam.W*2-1,1-py/cam.H*2);RC.setFromCamera(V2,kam);EB.constant=-(y||0);return RC.ray.intersectPlane(EB,V)?{x:V.x,z:V.z}:null}
function schirm(x,y,z){V.set(x,y,z).project(kam);return[(V.x+1)/2*cam.W,(1-V.y)/2*cam.H]}
// Was liegt unter dem Finger? Hohe Häuser zuerst, dann das Feld
function treffer(px,py){V2.set(px/cam.W*2-1,1-py/cam.H*2);RC.setFromCamera(V2,kam);const L=[];for(const[k,b]of bauten)L.push([b.g,'haus',k]);if(herzM)L.push([herzM,'herz']);tore.forEach((t,k)=>t&&L.push([t.g,'tor',k]));if(fund)L.push([fund.m,'fund']);for(const l in lagerM)if(lagerM[l])L.push([lagerM[l],'lager',l]);for(const[k,g]of dinge){if(C.land(+k.split(',')[1])<S.land)L.push([g,'natur',k])}
 let best=null,m=1e9;for(const[g,art,k]of L){const h=RC.intersectObject(g,true)[0];if(h&&h.distance<m){m=h.distance;best={art,k}}}
 const p=bodenBei(px,py),c=Math.round(p.x/10)+3,r=Math.round(-p.z/10);if(best&&best.art==='tor'&&S.b[C.key(c,r)]&&Math.abs(p.z-C.pz(r))<3)best=null;if(best)return best;const q=C.key(c,r);if(S.b[q])return{art:'haus',k:q};if(C.natur(S,c,r))return{art:'natur',k:q};if(C.frei(S,c,r))return{art:'frei',c,r};return{art:'nichts',c,r}}
const zu=(x,z,d,t)=>{cam.zx=x;cam.zz=z;if(d)cam.zd=passt()*d;cam.flug=t||1.4;grenze()};
// ---------- Schleife ----------
let zeit=0,rauchT=0;
function bild(dt,krieg){zeit+=dt;U.uT.value=zeit;bn=0;
 for(let i=anim.length;i--;){const a=anim[i];a.t+=dt/a.d;a.f(Math.min(1,a.t));schatten=Math.max(schatten,1);if(a.t>=1){anim.splice(i,1);a.e&&a.e()}}
 for(const g of[...[...bauten.values()].map(b=>b.g),herzM,...tore.map(t=>t&&t.g)]){if(!g)continue;const u=g.userData;if(u.t0!=null){const t=(zeit-u.t0)/.62,k=u.k||1;schatten=Math.max(schatten,1);if(t>=1){g.scale.setScalar(k);u.t0=null}else{const e=1-Math.pow(2,-9*t)*Math.cos(t*13),q=u.wie==='neu'?0:.78;g.scale.set(k*(1+(1-e)*(u.wie==='neu'?-.25:.18)),k*Math.max(.02,q+(1-q)*e),k*(1+(1-e)*(u.wie==='neu'?-.25:.18)))}}
  if(u.wink>0){u.wink-=dt;const t=u.wink%.8;g.position.y=!ruhig&&t>.4?Math.sin((t-.4)/.4*PI)*1.5:0;schatten=Math.max(schatten,1)}
  if(u.kopf){const q=u.kopf;if(q.userData.ziel!=null){let d=q.userData.ziel-q.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));q.rotation.y+=d*Math.min(1,dt*14)}if(u.ruck>0){u.ruck=Math.max(0,u.ruck-dt*2.6)}const b=bauten.get(C.key(Math.round(g.position.x/10)+3,Math.round(-g.position.z/10)));if(b&&b.id==='schleuder')q.rotation.x=u.ruck>0?1.15*Math.sin(Math.pow(u.ruck,.6)*PI*.5):0;else if(b&&b.id==='sprudel')q.position.z=-(u.ruck||0)*.8}}
 U.uZeig.value+=(zeigSoll-U.uZeig.value)*Math.min(1,dt*9);U.uReichK.value+=(reichSoll-U.uReichK.value)*Math.min(1,dt*9);
 for(let l=2;l<=5;l++)if(wolken[l].visible||wolken[l].userData.weg<1)wolkeSetz(wolken[l],zeit);
 // Rauch aus Schmiede und Häusern
 rauchT-=dt;if(rauchT<0&&!ruhig){rauchT=.5;const L=[...bauten.values()].filter(b=>b.id==='schmiede');if(L.length){const b=L[Math.random()*L.length|0],p=b.g.position,s=b.id==='schmiede';for(let i=0;i<(s?2:1);i++)teil(p.x+(s?-2:2),s?9.5:[0,7.5,11.5,12,12.4][b.l-1],p.z-(s?2.2:1),RD(.4,1.2),RD(2,3),0,RD(1.6,2.4),RD(.5,.85),s?0xb8b4c0:0xffffff,.6,1)}}
 if(fund){fund.t+=dt;const t=fund.t%2.6;fund.m.position.y=t<.5?Math.sin(t/.5*PI)*1.4:0;fund.m.rotation.z=t<.5?Math.sin(t*25)*.1:0}
 leuteLauf(dt,krieg);if(!K)postenLauf(dt);kampfBild(dt,zeit);fliegend(dt);teilchen(dt);bal.count=bn;bal.instanceMatrix.needsUpdate=true;bf.needsUpdate=true;kamera(dt);
 // Schatten: im Kampf jedes zweite Bild, sonst nur, wenn sich etwas ändert
 takt++;if(schatten>0||takt%(K?2:3)===0){ren.shadowMap.needsUpdate=true;if(schatten>0)schatten--}
 ren.render(sz,kam)}
let takt=0;
const wink=(art,k,n)=>{const g=art==='herz'?herzM:art==='tor'?tore[k]&&tore[k].g:bauten.get(k)&&bauten.get(k).g;if(g)g.userData.wink=(n||3)*.8-.01};
const naturWink=k=>{const g=dinge.get(k);if(g)animiere(1.6,t=>{g.rotation.z=Math.sin(t*20)*.12*(1-t)},()=>{g.rotation.z=0})};
window.LW={abgleich,erobert,fallen,zellen,natur,masse,bild,kampfAn,kampfAus,ereignis,treffer,bodenBei,schirm,cam,zu,passt,grenze,staub,brocken,teil,wink,naturWink,fundHin,fundWeg,get fund(){return fund},reich(x,z,r){if(r){U.uReich.value.set(x,z,r);reichSoll=1}else reichSoll=0},get K(){return K},ren,sz,kam,bauten,haus:k=>bauten.get(k),hebe(k,x,z){const b=bauten.get(k);if(b){b.g.position.set(x,1.4,z);schatten=2}},schattenNeu(){schatten=3}};
})();
