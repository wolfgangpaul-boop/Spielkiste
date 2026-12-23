// In die Tiefe – Bild: ein durchgehender Schacht im Meer. Der Fels wächst genau aus der Kante, an der die Kugel abprallt.
// Je tiefer, desto dunkler: unten leuchtet fast nur noch die Kugel selbst (eigenes Kugellicht in jedem Werkstoff, siehe nass()).
(()=>{
const TF=globalThis.TF,T=globalThis.THREE,S=TF.S,PI=Math.PI,TAU=PI*2,R=TF.R,TIEF=TF.TIEF,hyp=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const V=TF.bild={},cvs=document.getElementById('cv'),col=h=>new T.Color(h),AND=/Android/i.test(navigator.userAgent);
const ren=new T.WebGLRenderer({canvas:cvs,antialias:true,powerPreference:'high-performance'});V.ren=ren;
let guete=/[?&]guete=(\d)/.test(location.search)?+RegExp.$1:AND?1:0;const FEST=/[?&]guete=/.test(location.search);
ren.toneMapping=T.NeutralToneMapping;ren.outputColorSpace=T.SRGBColorSpace;ren.shadowMap.enabled=guete<3;ren.shadowMap.type=T.PCFShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,1,120);scene.background=col('#04101c');V.scene=scene;V.cam=cam;
let saat=7;const rnd=()=>(saat=saat*16807%2147483647)/2147483647;
// Stimmung je Ort: Sonne, Himmelslicht, Dunst, Kugellicht
const ORT={riff:{sonne:'#ffe9c4',sI:2.5,oben:'#8fe6ff',unten:'#1b5f86',hI:1.25,env:.8,dunst:'#1f8fc4',kugel:.25,strahl:.5,kaust:.55,bild:1.0},
 wrack:{sonne:'#b8f0e6',sI:1.15,oben:'#5fc0c4',unten:'#123a44',hI:.75,env:.5,dunst:'#0f4a55',kugel:1.3,strahl:.22,kaust:.18,bild:1.15},
 tiefsee:{sonne:'#7d8cff',sI:.32,oben:'#3b4aa8',unten:'#160f38',hI:.42,env:.28,dunst:'#0b0d33',kugel:2.7,strahl:0,kaust:0,bild:1.25}};
for(const k in ORT)for(const f of['sonne','oben','unten','dunst'])ORT[k][f]=col(ORT[k][f]);

// ---------- Umgebung zum Spiegeln: helles Wasser oben, dunkler Grund ----------
{const w=128,h=64,d=new Uint16Array(w*h*4),hf=v=>{if(v<=6e-5)return 0;const e=cl(Math.floor(Math.log2(v)),-14,15);return((e+15)<<10)|Math.min(1023,Math.round((v/Math.pow(2,e)-1)*1024))};
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=i/w,v=j/h,k=(j*w+i)*4,o=sst(.5,.95,v),s=Math.exp(-(((Math.abs(u-.75)<.5?u-.75:0)*7)**2+((v-.86)*9)**2))*9,fl=.75+.25*Math.sin(u*40+Math.sin(v*30)*2);
  const l=Math.exp(-(((u-.55)*9)**2+((v-.72)*14)**2))*2.4;d[k]=hf(.04+o*.5*fl+s+l);d[k+1]=hf(.10+o*1.0*fl+s*.95+l);d[k+2]=hf(.18+o*1.25*fl+s*.8+l*.9);d[k+3]=hf(1)}
 const t=new T.DataTexture(d,w,h,T.RGBAFormat,1016);t.mapping=303;t.magFilter=t.minFilter=T.LinearFilter;t.wrapS=1000;t.needsUpdate=true;scene.environment=t}
const hemi=new T.HemisphereLight(0xffffff,0,1);scene.add(hemi);
const sonne=new T.DirectionalLight(0xffffff,2);sonne.castShadow=true;sonne.shadow.bias=-.0008;sonne.shadow.normalBias=.05;sonne.shadow.radius=3;sonne.shadow.mapSize.set(guete?1024:2048,guete?1024:2048);
{const c=sonne.shadow.camera;c.left=-9;c.right=9;c.top=14;c.bottom=-14;c.near=1;c.far=50;c.updateProjectionMatrix()}scene.add(sonne,sonne.target);

// ---------- Eigenes Licht im Wasser: Kugel, Laternen und Lichtblitze ----------
const NL=7,U={uL:{value:Array.from({length:NL},()=>new T.Vector3(0,-999,0))},uLc:{value:Array.from({length:NL},()=>new T.Vector3())},uD:{value:col('#1f8fc4')},uT:{value:0},uKa:{value:.5}};
const nass=(m,o={})=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
 s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
  varying vec3 vWq,vWm;uniform float uT;${o.wieg?'attribute vec2 aW;varying float vGl;':''}`).replace('#include <begin_vertex>',`#include <begin_vertex>
  ${o.wieg?'vGl=aW.y;{float w=aW.x;transformed.x+=w*(sin(uT*1.1+position.y*.9+position.x)*.22+sin(uT*.6+position.x*2.)*.12);transformed.z+=w*cos(uT*.9+position.y)*.12;}':''}`).replace('#include <project_vertex>',`#include <project_vertex>
  {vec4 q=vec4(transformed,1.);vec3 no=objectNormal;
  #ifdef USE_INSTANCING
  q=instanceMatrix*q;no=mat3(instanceMatrix)*no;
  #endif
  vWq=(modelMatrix*q).xyz;vWm=mat3(modelMatrix)*no;}`);
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
  varying vec3 vWq,vWm;uniform vec3 uL[${NL}],uLc[${NL}],uD;uniform float uT,uKa;${o.wieg?'varying float vGl;':''}
  float kau(vec2 p){float t=uT*.55;vec2 i=p;float c=1.;for(int n=0;n<3;n++){float q=t*(1.-.3/float(n+1));i=p+vec2(cos(q-i.x)+sin(q+i.y),sin(q-i.y)+cos(q+i.x));c+=1./length(vec2(p.x/(sin(i.x+q)*180.),p.y/(cos(i.y+q)*180.)));}c=1.17-pow(c/3.,1.4);return pow(abs(c),8.);}`)
 .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
  {vec3 wn=normalize(vWm);vec3 su=vec3(0.);for(int i=0;i<${NL};i++){vec3 d=uL[i]-vWq;float l2=dot(d,d);float w=max(0.,dot(wn,d)/sqrt(l2+.01)*.7+.3);su+=uLc[i]*w/(1.+l2*.30);}
  totalEmissiveRadiance+=diffuseColor.rgb*su;
  ${o.wieg?'totalEmissiveRadiance+=diffuseColor.rgb*vGl*(1.5+.5*sin(uT*1.3+vWq.x*3.+vWq.y));':''}
  if(uKa>.01)totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.96,.8)*uKa*clamp(kau(vWq.xy*.85+vWq.z*.4),0.,2.5)*max(0.,wn.y*.6+.45);}`)
 .replace('#include <opaque_fragment>',`{float f=1.-exp(-max(0.,.6-vWq.z)*.20);outgoingLight=mix(outgoingLight,uD*.55,f*${(o.dunst??1).toFixed(2)});}
  #include <opaque_fragment>`)};m.customProgramCacheKey=()=>'nass'+(o.wieg?1:0)+(o.dunst??1);return m};
const std=(o,n)=>nass(new T.MeshStandardMaterial(o),n);
const lade=(u,wieder)=>{const t=new T.CanvasTexture(document.createElement('canvas'));t.colorSpace=T.SRGBColorSpace;if(wieder)t.wrapS=t.wrapT=1000;t.anisotropy=8;const i=new Image();i.onload=()=>{t.image=i;t.needsUpdate=true};i.src='../art/tiefe/'+u+'.webp';return t};
const M={riff:std({map:lade('fels-riff',1),roughness:.86,envMapIntensity:.5}),tief:std({map:lade('fels-tief',1),roughness:.72,envMapIntensity:.6}),
 lebt:std({vertexColors:true,roughness:.55,envMapIntensity:.6},{wieg:true}),farb:std({vertexColors:true,roughness:.5,envMapIntensity:.7}),glatt:std({vertexColors:true,roughness:.22,envMapIntensity:1}),
 eisen:std({color:0x5d6468,metalness:.8,roughness:.42,envMapIntensity:1}),gold:std({color:0xd9a045,metalness:1,roughness:.3,envMapIntensity:1.5}),holz:std({vertexColors:true,roughness:.7,envMapIntensity:.5}),
 perle:new T.MeshStandardMaterial({color:0xffe9e4,roughness:.14,metalness:.45,envMapIntensity:1.3,emissive:0xffb0c8,emissiveIntensity:.12})};

// ---------- Formen ----------
const wert=(()=>{const p=new Float32Array(4096);let s=99;for(let i=0;i<4096;i++){s=s*16807%2147483647;p[i]=s/2147483647}const h=(x,y,z)=>p[(x*73+y*179+z*283)&4095],f=t=>t*t*(3-2*t);
 return(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),u=f(x-X),v=f(y-Y),w=f(z-Z);const L=(a,b,t)=>a+(b-a)*t;return L(L(L(h(X,Y,Z),h(X+1,Y,Z),u),L(h(X,Y+1,Z),h(X+1,Y+1,Z),u),v),L(L(h(X,Y,Z+1),h(X+1,Y,Z+1),u),L(h(X,Y+1,Z+1),h(X+1,Y+1,Z+1),u),v),w)*2-1}})();
const faerb=(g,f,wieg,gl=0)=>{const p=g.attributes.position,n=g.attributes.normal,c=new Float32Array(p.count*3),a=new Float32Array(p.count*2),q=col('#fff');for(let i=0;i<p.count;i++){if(typeof f==='function')f(q,p.getX(i),p.getY(i),p.getZ(i),n.getY(i));else q.set(f);c[i*3]=q.r;c[i*3+1]=q.g;c[i*3+2]=q.b;a[i*2]=typeof wieg==='function'?wieg(p.getX(i),p.getY(i)):wieg||0;a[i*2+1]=typeof gl==='function'?gl(p.getX(i),p.getY(i)):gl}
 g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('aW',new T.BufferAttribute(a,2));g.deleteAttribute('uv');return g.index?g.toNonIndexed():g};
const an=(g,x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1)=>{g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(s,s,s)));return g};
const netz=(g,m,ziel,o={})=>{const q=new T.Mesh(g,m);q.castShadow=o.wirft!==false;q.receiveShadow=o.nimmt!==false;ziel&&ziel.add(q);return q};
function rohr(P,rf,seg=8,geo){const n=P.length,g=geo||new T.BufferGeometry(),pos=geo?g.attributes.position.array:new Float32Array(n*seg*3),nor=geo?g.attributes.normal.array:new Float32Array(n*seg*3);let ux=0,uy=0,uz=1;
 for(let i=0;i<n;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)];let tx=b[0]-a[0],ty=b[1]-a[1],tz=b[2]-a[2],l=hyp(tx,ty,tz)||1;tx/=l;ty/=l;tz/=l;let d=ux*tx+uy*ty+uz*tz;ux-=d*tx;uy-=d*ty;uz-=d*tz;l=hyp(ux,uy,uz)||1;ux/=l;uy/=l;uz/=l;const vx=ty*uz-tz*uy,vy=tz*ux-tx*uz,vz=tx*uy-ty*ux,r=rf(i/(n-1));
  for(let k=0;k<seg;k++){const w=k/seg*TAU,c=Math.cos(w),s=Math.sin(w),j=(i*seg+k)*3,nx=ux*c+vx*s,ny=uy*c+vy*s,nz=uz*c+vz*s;pos[j]=P[i][0]+nx*r;pos[j+1]=P[i][1]+ny*r;pos[j+2]=P[i][2]+nz*r;nor[j]=nx;nor[j+1]=ny;nor[j+2]=nz}}
 if(geo){g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true;return g}
 const ix=[];for(let i=0;i<n-1;i++)for(let k=0;k<seg;k++){const a=i*seg+k,b=i*seg+(k+1)%seg,c=a+seg,d=b+seg;ix.push(a,b,c,b,d,c)}
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*seg*2),2));g.setIndex(ix);return g}
const dreh=(p,n=32)=>new T.LatheGeometry(p.map(q=>new T.Vector2(q[0],q[1])),n);

// ---------- Fels: wächst aus der Abprallkante nach hinten, über eine runde Lippe nach vorn und dann nach außen ----------
function fels(kante,s,m){const P=[];for(let i=0;i<kante.length-1;i++){const a=kante[i],b=kante[i+1],n=Math.max(1,Math.round(hyp(b[0]-a[0],b[1]-a[1])/.17));for(let k=0;k<n;k++)P.push([mix(a[0],b[0],k/n),mix(a[1],b[1],k/n)])}P.push(kante[kante.length-1]);
 // n zeigt in den Fels hinein (die Kante läuft von unten nach oben)
 const N=P.length,no=P.map((p,i)=>{const a=P[Math.max(0,i-3)],b=P[Math.min(N-1,i+3)],l=hyp(b[0]-a[0],b[1]-a[1])||1;return[s*(b[1]-a[1])/l,-s*(b[0]-a[0])/l]}),wei=no.map((_,i)=>{let x=0,y=0;for(let k=-14;k<=14;k++){const n=no[cl(i+k,0,N-1)],w=15-Math.abs(k);x+=n[0]*w;y+=n[1]*w}const l=hyp(x,y)||1;return[x/l,y/l]});
 const PR=[];for(const z of[-4,-2.6,-1.4,-.6,0])PR.push([0,z,0]);for(let k=1;k<=5;k++){const a=k/5*PI/2;PR.push([.42*(1-Math.cos(a)),.12+.42*Math.sin(a),.12*k/5])}
 for(let k=1;k<=22;k++){const u=k/22;PR.push([.42+3.5*Math.sin(u*PI/2*1.02)-(u>.8?0:0),.54+.62*sst(0,.3,u)-6.5*Math.pow(sst(.42,1.15,u),1.35),Math.min(1,.12+k*.17)])}
 const K=PR.length,g=new T.BufferGeometry(),pos=new Float32Array(N*K*3),uv=new Float32Array(N*K*2);let L=0;
 for(let i=0;i<N;i++){if(i)L+=hyp(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);const[px,py]=P[i];let[nx,ny]=no[i];
  for(let k=0;k<K;k++){const[o,z,b]=PR[k],w=sst(0,.8,o),w2=sst(.5,2.4,o)*.8,[ex,ey]=wei[i];let dx=mix(mix(nx,ex,w),s,w2),dy=mix(mix(ny,ey,w),0,w2);const l=hyp(dx,dy)||1;dx/=l;dy/=l;let x=px+dx*o,y=py+dy*o;
   const n1=wert(x*.55+9,y*.55,z*.4),n2=wert(x*1.5,y*1.5+4,z*1.2),n3=wert(x*3.4+2,y*3.4,z*2.4),B=b*(n1*.75+n2*.36+n3*.13),tief=k<5?wert(x*2,y*2,z*2)*.16*sst(-.3,-1.4,z):0;
   const j=(i*K+k)*3;pos[j]=x+dx*(tief+B*.25);pos[j+1]=y+dy*tief;pos[j+2]=z+B;uv[(i*K+k)*2]=(k<6?z*.8+px:x)*.17;uv[(i*K+k)*2+1]=y*.17}}
 const ix=[];for(let i=0;i<N-1;i++)for(let k=0;k<K-1;k++){const a=i*K+k,b=a+1,c=a+K,d=c+1;s<0?ix.push(a,c,b,b,c,d):ix.push(a,b,c,b,d,c)}
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 return{g,P,no}}

// ---------- Bewuchs ----------
const deko=(()=>{const F={};
 F.ast=(L,x,y,z,h,a,b,lean=0,gl=0)=>{const A=col(a),B=col(b),zweig=(p,d,l,r,t)=>{const Q=[];for(let i=0;i<=5;i++){const u=i/5;Q.push([p[0]+d[0]*l*u,p[1]+d[1]*l*u+.12*l*u*u,p[2]+d[2]*l*u])}const f=(q,X,Y)=>q.copy(A).lerp(B,sst(y,y+h,Y));L.push(faerb(rohr(Q,u=>r*(1-.3*u),7),f,(X,Y)=>.25*sst(y,y+h,Y),(X,Y)=>gl*sst(y,y+h,Y)));const e=Q[5];L.push(faerb(an(new T.SphereGeometry(r*.86,8,6),...e),b,.25,gl));
   if(t>0)for(let i=0;i<(t>1?3:2);i++){const w=(i-(t>1?1:.5))*1.05+(rnd()-.5)*.4;const c=Math.cos(w),s=Math.sin(w);zweig(Q[4],[d[0]*c-d[1]*s,d[0]*s+d[1]*c,d[2]*.5+(rnd()-.3)*.7],l*.68,r*.74,t-1)}};
  for(let i=0;i<3;i++){const w=lean+(i-1)*.62;zweig([x,y-.1,z],[Math.sin(w),Math.cos(w),.25+rnd()*.3],h*.42,h*.085,2)}};
 F.roehren=(L,x,y,z,h,a,b,gl=0)=>{for(let i=0;i<5;i++){const w=i/5*TAU,q=h*(.55+rnd()*.45),r=h*.13*(.8+rnd()*.4),X=x+Math.cos(w)*h*.2,Z=z+Math.sin(w)*h*.16+.1,n=(Math.cos(w))*-.25;const g=dreh([[r*.7,0],[r*.85,q*.3],[r*.8,q*.6],[r*1.05,q*.94],[r*1.1,q],[r*.86,q*1.005],[r*.6,q*.8],[0,q*.62]],14);L.push(faerb(an(g,X,y-.15,Z,.18,0,n),(c,X2,Y)=>c.set(a).lerp(col(b),sst(y+q*.4,y+q,Y)),0,(X2,Y)=>gl*sst(y+q*.6,y+q,Y)))}};
 F.kraut=(L,x,y,z,h,a,b)=>{for(let i=0;i<5;i++){const Q=[],w=rnd()*6,o=(rnd()-.5)*.6,l=h*(.6+rnd()*.5);for(let k=0;k<=10;k++){const u=k/10;Q.push([x+o+Math.sin(u*5+w)*.12,y-.1+l*u,z+(rnd()-.5)*.05+i*.08])}const g=rohr(Q,u=>.10*Math.sin(PI*Math.min(1,.18+u*.86))+.008,6),p=g.attributes.position;L.push(faerb(g,(c,X,Y)=>c.set(a).lerp(col(b),sst(y,y+l,Y)),(X,Y)=>1.5*sst(y,y+l,Y)))}};
 F.hirn=(L,x,y,z,r,a,b)=>{const g=new T.IcosahedronGeometry(r,5),p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),q=1+.05*Math.sin(wert(X/r*2.2,Y/r*2.2,Z/r*2.2)*16);p.setXYZ(i,X*q,Y*q*.8,Z*q)}const gg=g;gg.computeVertexNormals();L.push(faerb(an(gg,x,y,z),(c,X,Y,Z)=>{const k=Math.sin(wert((X-x)/r*2.2,(Y-y)/r*2.75,(Z-z)/r*2.2)*16);c.set(a).lerp(col(b),sst(-.6,.8,k))}))};
 F.teller=(L,x,y,z,r,a,b,n=3)=>{for(let i=0;i<n;i++){const q=r*(1-.2*i),g=dreh([[0,0],[q*.3,.02],[q*.8,.12],[q,.22],[q*.97,.28],[q*.75,.19],[0,.09]],26),p=g.attributes.position;for(let j=0;j<p.count;j++){const w=Math.atan2(p.getZ(j),p.getX(j)),rr=hyp(p.getX(j),p.getZ(j));p.setY(j,p.getY(j)+.07*rr*Math.sin(w*7+i))}g.computeVertexNormals();L.push(faerb(an(g,x+(rnd()-.5)*.3,y+i*.24,z,.3,rnd()*6,(rnd()-.5)*.2),(c,X,Y,Z)=>c.set(a).lerp(col(b),sst(r*.35,r*.95,hyp(X-x,Z-z)))))}};
 F.anemone=(L,x,y,z,r,a,b,gl=0)=>{for(let i=0;i<20;i++){const w=i*2.4,q=Math.sqrt(i/20)*r*.7,Q=[];for(let k=0;k<=6;k++){const u=k/6;Q.push([x+Math.cos(w)*q*(1+u*.9),y+r*(1.15-.5*q/r)*u,z+Math.sin(w)*q*(1+u*.6)])}const yt=y+r;L.push(faerb(rohr(Q,u=>r*.1*(u>.85?1.25:1-.35*u),6),(c,X,Y)=>c.set(a).lerp(col(b),sst(y+r*.5,yt,Y)),(X,Y)=>.9*sst(y,yt,Y),(X,Y)=>gl*sst(y+r*.5,yt,Y)))}};
 return F})();
const FA={riff:[['#d8485a','#ffb3a0'],['#e07a2a','#ffd98a'],['#8a4fc0','#e2b4ff'],['#d9a21e','#fff0a0'],['#c93f86','#ffb8dc']],wrack:[['#8a4a3a','#e0a27a'],['#3f7a68','#a8dcb8'],['#6a5a8a','#b8a8d8'],['#9a7a34','#e4cf8c']],tiefsee:[['#3a2a7a','#a08cff'],['#14566e','#7fe6ff'],['#7a3a1e','#ffb45a'],['#5a2470','#e08cff']]};
function bewachsen(K,L,P,no,s){const id=K.id,F=FA[id],gl=id==='tiefsee'?1.1:0;let letzt=-9,z=0;
 for(let i=4;i<P.length-4;i++){const[x,y]=P[i],n=no[i];if(y<4||y>14.6)continue;if(Math.abs(y-letzt)<1.05)continue;letzt=y+rnd()*.5;const f=F[(z+(s>0?2:0))%F.length],o=.55+rnd()*.35,X=x+n[0]*o,Z=.95+rnd()*.35,art=(z*5+(s>0?3:0))%7,g=.8+rnd()*.35;z++;
  if(art===0||art===5)deko.ast(L,X,y,Z,1.25*g,f[0],f[1],-s*.25,gl);else if(art===1)deko.roehren(L,X,y,Z,1.15*g,f[0],f[1],gl);else if(art===2)deko.hirn(L,X+s*.2,y,Z-.1,.55*g,f[0],f[1]);else if(art===3)deko.teller(L,X+s*.15,y,Z,.7*g,f[0],f[1]);else if(art===4)deko.anemone(L,X,y-.1,Z,.62*g,f[0],f[1],gl);else deko.kraut(L,X+s*.3,y-.4,Z,2.1*g,id==='riff'?'#1f7a4a':id==='wrack'?'#2f5a3a':'#1c2f6a',id==='riff'?'#b8e06a':id==='wrack'?'#8aa85a':'#5a7ae0')}
 // zweite Reihe weiter außen (PC und breite Bildschirme), dichter und größer
 for(let r=0;r<9;r++){const x=s*(6.2+rnd()*.6),y=3.8+(r+rnd()*.5)*1.25,Z=.75-rnd()*.3,f=F[Math.floor(rnd()*F.length)],q=Math.floor(rnd()*5);if(q===0)deko.ast(L,x,y,Z,1.9,f[0],f[1],0,gl);else if(q===1)deko.roehren(L,x,y,Z,1.6,f[0],f[1],gl);else if(q===2)deko.hirn(L,x,y,Z-.4,.9,f[0],f[1]);else if(q===3)deko.teller(L,x,y,Z,1.1,f[0],f[1]);else deko.kraut(L,x,y,Z,3,id==='riff'?'#1f7a4a':'#24483a',id==='riff'?'#b8e06a':'#7a9a5a')}}

// ---------- Spielteile ----------
const klapp=(r,flach)=>{ // Jakobsmuschel: gerippte Schale, Scharnier bei y=0, öffnet nach +y
 const nA=44,nR=12,pos=[],ix=[],c=[],A=col('#c23a6a'),B=col('#ffd9cf'),q=col('#fff');for(let i=0;i<=nA;i++)for(let j=0;j<=nR;j++){const w=(i/nA-.5)*2.5,u=j/nR,ri=Math.cos((i/nA-.5)*PI*22),e=r*2*Math.cos(w*.52)*(1+.02*ri*u),h=Math.sin(PI*Math.pow(u,.62))*flach*r*(.72+.28*Math.cos(w*1.2))+.05*r*ri*u;pos.push(Math.sin(w)*e*u,Math.cos(w)*e*u,h);q.copy(A).lerp(B,sst(-.4,.9,ri)*.55+.35*sst(.75,1,u)).multiplyScalar(.8+.3*u);c.push(q.r,q.g,q.b)}
 for(let i=0;i<nA;i++)for(let j=0;j<nR;j++){const a=i*(nR+1)+j,b=a+1,d=a+nR+1,e=d+1;ix.push(a,d,b,b,d,e)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();return g};
const schalM=std({vertexColors:true,roughness:.32,envMapIntensity:1,side:T.DoubleSide});
const TEILE={
 muschel(d,G){const g=new T.Group(),r=d.r;const u=netz(klapp(r,-.55),schalM,g),o=new T.Group();netz(klapp(r,.55),schalM,o);g.add(o);const p=netz(new T.SphereGeometry(r*.42,24,18),M.perle.clone(),g);p.position.set(0,r*.98,0);const sch=netz(an(new T.SphereGeometry(r*.3,14,10),0,0,0),M.gold,g);sch.scale.set(1.5,.55,.8);G.add(g);let auf=0;
  return(t,dt)=>{const z=d.n>=d.soll?1:d.n/d.soll*.35;auf+=(z-auf)*Math.min(1,dt*7);const w=.10+auf*.62+.05*Math.sin(t*1.6+d.x)+d.puls*.18;g.position.set(d.x,d.y,0);g.rotation.z=d.w*1.1;
   u.rotation.x=w*.95;o.rotation.x=-w*.95;g.children[0].position.y=o.position.y=-r*1.0;p.position.y=0;sch.position.y=-r*1.0;p.scale.setScalar(.35+.65*auf);p.material.emissiveIntensity=.08+auf*.4;if(auf>.5)V.licht(d.x,d.y,.9,1,.62,.72,auf*1.5);const s=1+d.puls*.1;g.scale.set(s,s,s)}},
 qualle(d,G){const g=new T.Group(),r=d.r,H=new T.Group();g.add(H);const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{c:{value:col('#ff8fc4')},k:{value:1}},vertexShader:'varying vec3 n,v,p;void main(){vec4 q=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-q.xyz;p=position;gl_Position=projectionMatrix*q;}',fragmentShader:'varying vec3 n,v,p;uniform vec3 c;uniform float k;void main(){vec3 N=normalize(n),W=normalize(v);float f=pow(1.-abs(dot(N,W)),1.7),s=pow(max(0.,dot(reflect(-W,N),normalize(vec3(-.3,.85,.45)))),24.),st=.5+.5*cos(atan(p.z,p.x)*8.);vec3 q=c*(.35+.55*st*smoothstep(1.,.0,p.y)+f*1.25)*k+vec3(1.,.95,.9)*s*.9;gl_FragColor=vec4(q,clamp(.30+f*.75+s+.14*st,0.,1.));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
  const P=[];for(let i=0;i<=14;i++){const a=i/14*PI*.56;P.push([Math.sin(a)*r*1.08,Math.cos(a)*r*.98])}P.push([r*.98,-.22*r],[r*.8,-.1*r]);P.reverse();netz(dreh(P,40),m,H,{wirft:false,nimmt:false}).renderOrder=3;
  const kern=std({color:0xffd0e4,roughness:.4,emissive:0xff5fa8,emissiveIntensity:.7});for(let i=0;i<4;i++){const a=i/4*TAU+.4;const q=netz(new T.TorusGeometry(r*.17,r*.07,8,16),kern,H,{wirft:false});q.position.set(Math.cos(a)*r*.32,r*.32,Math.sin(a)*r*.32);q.rotation.x=1.2}
  const L=[];for(let i=0;i<9;i++){const a=i/9*TAU,Q=[],l=r*(1.5+(i%3)*.45);for(let k=0;k<=9;k++)Q.push([Math.cos(a)*r*(.72-.012*k)+Math.sin(k*.9+i)*.05,-.1-l*k/9,Math.sin(a)*r*.5]);L.push(faerb(rohr(Q,u=>r*.055*(1-u*.8),5),'#ffb4d8',(X,Y)=>-Y*1.1,.25))}netz(T.mergeGeometries(L),M.lebt,g,{wirft:false});G.add(g);
  return(t)=>{const p=Math.sin(t*2.3+d.ph*2),z=d.puls;g.position.set(d.x,d.y,0);H.scale.set(1+.05*p+z*.22,1-.07*p-z*.3,1+.05*p+z*.22);m.uniforms.k.value=(S.ort&&V.dunkel?.9:1)+z*1.3;kern.emissiveIntensity=.6+z*2.5;g.rotation.z=.12*Math.sin(t*.9+d.ph);if(z>.02)V.licht(d.x,d.y,1,1,.45,.75,z*2.2)}},
 glocke(d,G){const g=new T.Group(),P=[[0,1.02],[.3,1.0],[.46,.86],[.5,.5],[.58,.1],[.74,-.35],[.98,-.72],[1.06,-.82],[1.0,-.9],[.88,-.82],[.66,-.4],[.5,.1],[.0,.7]].reverse();netz(dreh(P,48),M.gold,g);for(const[y,r]of[[-.55,.88],[.34,.55],[.24,.56]]){const q=netz(new T.TorusGeometry(r,.035,8,48),M.gold,g);q.rotation.x=PI/2;q.position.y=y}const kl=netz(new T.SphereGeometry(.24,16,12),M.gold,g);kl.position.y=-.95;const oe=netz(new T.TorusGeometry(.2,.07,10,20),M.gold,g);oe.position.y=1.15;
  const seil=netz(faerb(rohr([[0,1.2,0],[0,1.9,0],[0,2.6,0],[0,3.3,0]],()=>.075,8),'#c8ad7c'),M.holz,g);const dreher=new T.Group();dreher.add(g);g.position.y=-d.l;dreher.position.set(d.px,d.py,0);G.add(dreher);
  const bal=netz(faerb(new T.RoundedBoxGeometry(5.6,.5,.7,4,.1),(c,X,Y)=>c.set('#6a4a2e').multiplyScalar(.8+.25*Math.sin(Y*26+Math.sin(X*2)*2))),M.holz,G);bal.position.set(0,16.15,-.75);bal.rotation.z=.03;
  return()=>{dreher.rotation.z=d.a;kl.position.x=-Math.sin(d.w*.12)*.5;const z=d.puls;if(z>.02)V.licht(d.x,d.y,1.4,1,.72,.3,z*3);V.licht(d.x+1.2,d.y+.8,2.4,1,.8,.5,.5)}},
 planke(d,G){const g=netz(faerb(new T.RoundedBoxGeometry(1.46,.36,.62,3,.07),(c,X,Y,Z)=>c.set('#94603a').lerp(col('#4e6a4a'),.35+.35*wert(X*3+d.i*7,Y*5,Z*3)).multiplyScalar(.75+.3*Math.sin(Y*34+Math.sin(X*3+d.i)*2.4))),M.holz,G);g.rotation.z=(d.i%2?-.05:.06);let f=0;for(const x of[-.55,.55]){const n=netz(new T.SphereGeometry(.07,10,8),M.gold,g);n.position.set(x,0,.32)}
  return(t,dt)=>{if(d.an){f=0;g.visible=true;g.position.set(d.x,d.y,0);g.rotation.set(0,0,(d.i%2?-.05:.06))}else{f+=dt;g.position.set(d.x+(d.i-1.5)*f*.6,d.y-f*f*2.2,.0+f*2.2);g.rotation.set(f*2.6,f*.8,f*(d.i%2?2:-2));g.visible=f<2.4}}},
 fass(d,G){const g=new T.Group(),r=d.r,P=[];for(let i=0;i<=12;i++){const u=i/12*2-1;P.push([r*(.98-.2*u*u),u*r*1.02])}netz(faerb(dreh([[0,-r*1.02],...P,[0,r*1.02]],30),(c,X,Y,Z)=>{const w=Math.atan2(Z,X)/TAU*14;c.set('#a8622c').multiplyScalar(.72+.38*sst(.0,.16,Math.abs(w-Math.round(w)))+.12*wert(X*5,Y*2,Z*5))}),M.holz,g);for(const u of[-.7,.7,-.36,.36]){const q=netz(new T.TorusGeometry(r*(.97-.2*u*u),.03,8,40),M.eisen,g);q.rotation.x=PI/2;q.position.y=u*r;q.scale.z=2.4}g.rotation.x=.45;const h=new T.Group();h.add(g);G.add(h);let dr=0;
  return(t,dt)=>{dr+=(d.puls*9+.25)*dt;h.position.set(d.x,d.y,0);h.rotation.z=.5*Math.sin(t*.7+d.ph)+d.ph*.3;g.rotation.y=dr;const s=1+d.puls*.14;h.scale.set(s,s,s);if(d.puls>.02)V.licht(d.x,d.y,1.2,1,.7,.35,d.puls*1.6)}},
 laterne(d,G){const g=new T.Group(),r=d.r;const glas=std({color:0x2a3040,roughness:.15,envMapIntensity:1.4,emissive:0xff8a1f,emissiveIntensity:0});netz(new T.SphereGeometry(r*.8,24,18),glas,g);for(let i=0;i<3;i++){const q=netz(new T.TorusGeometry(r*.88,.045,8,36),M.gold,g);q.rotation.y=i*PI/3}const eq=netz(new T.TorusGeometry(r*.9,.06,8,36),M.gold,g);eq.rotation.x=PI/2;for(const y of[-1,1]){const k=netz(dreh([[0,.18],[.12,.16],[r*.5,.02],[r*.55,-.05],[0,-.06]],24),M.gold,g);k.position.y=y*r*.86;if(y<0)k.rotation.x=PI}
  const s=d.x<0?-1:1;const Q=[];for(let i=0;i<=8;i++){const u=i/8;Q.push([s*u*1.3,r+.1+Math.sin(u*PI*.6)*.8,-.3*u])}netz(faerb(rohr(Q,()=>.09,8),'#4a3a6a'),M.holz,g);G.add(g);let an=0;
  return(t,dt)=>{an+=((d.n?1:0)-an)*Math.min(1,dt*5);g.position.set(d.x,d.y,0);g.rotation.z=.07*Math.sin(t*1.2+d.x)+d.puls*.3*Math.sin(t*26);const fl=.92+.08*Math.sin(t*9+d.y);glas.emissiveIntensity=an*1.25*fl+(d.n?0:.10+.10*Math.sin(t*2.4+d.y));V.licht(d.x,d.y,1.3,1,.62,.24,an*3.6*fl+(d.n?0:.18)+d.puls*2)}},
 spitze(d,G){const g=netz(faerb(new T.SphereGeometry(d.r*.96,24,18),(c,X,Y)=>c.set('#ff8a5a').lerp(col('#ffd0a8'),sst(.1,-.35,Y))),M.glatt,G);return()=>{const s=1+d.puls*.15;g.position.set(d.x,d.y,0);g.scale.set(s,s,s)}}};
// Krake: großer weicher Kopf, Augen mit Lidern, sechs Arme; zwei davon enden in den Spitzen, an denen die Kugel abprallt
function krake(d,G){const g=new T.Group();G.add(g);const haut=(c,X,Y,Z)=>{c.set('#e0452f').lerp(col('#ff9a4d'),sst(-.2,1.2,-Y+wert(X*2,Y*2,Z*2)*.6)*.6);if(wert(X*3.1+5,Y*3.1,Z*3.1)>.42)c.lerp(col('#8a1f3a'),.55)};
 const kg=new T.SphereGeometry(1.5,56,42),p=kg.attributes.position;for(let i=0;i<p.count;i++){let X=p.getX(i),Y=p.getY(i),Z=p.getZ(i);const o=sst(-.6,1.2,Y/1.5);X*=.86+.2*o;Y=Y*(1+.22*o);Z*=.8+.12*o;p.setXYZ(i,X,Y,Z)}kg.computeVertexNormals();const kopf=netz(faerb(kg,haut),M.glatt,g);
 const auge=[],weiss=std({color:0xfffaf0,roughness:.12,envMapIntensity:1.3}),iris=std({color:0x2fc4c0,roughness:.2}),schw=std({color:0x08060c,roughness:.08,envMapIntensity:1.6}),glanz=new T.MeshBasicMaterial({color:0xffffff});
 for(const s of[-1,1]){const a=new T.Group();a.position.set(s*.52,-.12,1.02);const w=netz(new T.SphereGeometry(.42,28,20),weiss,a,{wirft:false});const b=new T.Group();a.add(b);const i=netz(new T.SphereGeometry(.27,24,16),iris,b,{wirft:false});i.position.z=.285;i.scale.z=.62;const q=netz(new T.SphereGeometry(.17,20,14),schw,b,{wirft:false});q.position.z=.385;q.scale.z=.62;const gl=netz(new T.SphereGeometry(.05,10,8),glanz,b,{wirft:false});gl.position.set(.07,.08,.475);
  const lid=new T.Group();a.add(lid);netz(faerb(new T.SphereGeometry(.46,28,16,0,TAU,0,PI/2),'#c93a30'),M.glatt,lid,{wirft:false});const lu=new T.Group();a.add(lu);const l2=netz(faerb(new T.SphereGeometry(.455,28,16,0,TAU,0,PI/2),'#ef7a45'),M.glatt,lu,{wirft:false});l2.rotation.x=PI;g.add(a);auge.push({a,b,lid,lu,s})}
 const mundM=std({color:0x5a1020,roughness:.4}),mund=netz(new T.SphereGeometry(.3,24,16),mundM,g,{wirft:false});mund.position.set(0,-.82,.98);mund.scale.set(1,.2,.3);const zunge=netz(new T.SphereGeometry(.17,16,12),std({color:0xff8a9a,roughness:.3}),g,{wirft:false});zunge.position.set(0,-.95,1.05);zunge.scale.set(1,.4,.4);
 for(const s of[-1,1]){const w=netz(faerb(new T.SphereGeometry(.17,16,12),'#ff9f8a'),M.glatt,g,{wirft:false});w.position.set(s*.9,-.55,.86);w.scale.set(1,.65,.35)}
 const arme=[];for(let i=0;i<6;i++){const sp=i<2?S.dinge.filter(q=>q.art==='spitze')[i]:null,P=Array.from({length:23},(_,j)=>[j*.1,0,0]),geo=rohr(P,()=>.3,12),n=geo.attributes.position.count,c=new Float32Array(n*3),q=col('#fff');for(let j=0;j<n;j++){const u=Math.floor(j/12)/22,k=j%12,sn=Math.abs(k-3)<=1&&Math.floor(j/12)%2;q.set('#d63f30').lerp(col('#ff9a4d'),.25+.3*Math.sin(k/12*TAU));if(sn)q.set('#ffe0b8');q.multiplyScalar(1-.15*u);c.set([q.r,q.g,q.b],j*3)}geo.setAttribute('color',new T.BufferAttribute(c,3));const m=netz(geo,M.glatt,G);m.frustumCulled=false;arme.push({geo,P,sp,i,naepfe:[]})}
 const sg=new T.SphereGeometry(.1,10,8),sm=std({color:0xffe2c0,roughness:.35}),NA=6,naepf=new T.InstancedMesh(sg,sm,6*NA*2);naepf.frustumCulled=false;G.add(naepf);const mm=new T.Matrix4();
 let wach=0,lach=0,blick=[0,0];V.krakeLacht=()=>{lach=1.6};
 return(t,dt)=>{wach+=((d.wach?1:0)-wach)*Math.min(1,dt*3);if(lach>0)lach-=dt;const l=lach>0?1:0,at=Math.sin(t*1.1),z=d.puls;g.position.set(d.x,d.y+(l?.12*Math.abs(Math.sin(t*13)):0),-.35);const q=1+.025*at+z*.09;g.scale.set(q+.03*at,q-.03*at-z*.1,q);g.rotation.z=.05*Math.sin(t*.7)+z*.12*Math.sin(t*30);
  const b=S.balls[0];if(b){blick[0]+=(cl((b.x-d.x)*.13,-.6,.6)-blick[0])*dt*8;blick[1]+=(cl((d.y-b.y)*.09,-.45,.5)-blick[1])*dt*8}const zu=1-wach,bl=Math.sin(t*.8)>.985?1:0;for(const a of auge){a.b.rotation.set(blick[1],blick[0],0);const k=Math.max(zu,bl,l*.72);a.lid.rotation.x=mix(-.95,.62,k);a.lu.rotation.x=mix(.7,-.1,l?.9:k*.4);a.lid.rotation.z=a.s*-.08}
  const off=l?.85+.3*Math.sin(t*26):wach*(.22+z*.6)+(1-wach)*(.12+.1*at);mund.scale.set(.85+off*.5,Math.max(.08,off),.35);mund.position.y=-.8-off*.12;zunge.visible=off>.4;zunge.position.y=-.93-off*.16;
  let ni=0;for(const A of arme){const i=A.i,s=i%2?1:-1,P=A.P,N=P.length-1;let ex,ey,ez;if(A.sp){ex=A.sp.x;ey=A.sp.y;ez=0}else{const h=i<4?0:1;ex=s*(3.1+h*.7+.25*Math.sin(t*.8+i));ey=d.y-(h?-2.0:1.6)+.45*Math.sin(t*.9+i*2)+l*.5*Math.sin(t*14+i);ez=-1.6}
   const x0=d.x+s*(.45+(i>>1)*.22),y0=d.y-1.05,x1=x0+s*(A.sp?.9:1.4),y1=y0-(A.sp?.8:1.0),x2=A.sp?ex+s*.95:ex,y2=A.sp?ey+.9:ey-1.3;
   for(let j=0;j<=N;j++){const u=j/N,v=1-u,w=Math.sin(u*7-t*2.2+i)*.10*u*(1-u)*3;P[j][0]=v*v*v*x0+3*v*v*u*x1+3*v*u*u*x2+u*u*u*ex+w;P[j][1]=v*v*v*y0+3*v*v*u*y1+3*v*u*u*y2+u*u*u*ey+w*.6;P[j][2]=mix(-.5,ez,u)}
   const re=A.sp?A.sp.r*.94:.12;rohr(P,u=>A.sp?mix(.46,re*.72,u):mix(.46,.05,Math.pow(u,.8)),12,A.geo);
   for(let j=0;j<NA;j++){const u=.3+j/NA*.64,w=P[Math.round(u*N)],r=mix(.46,re,u);for(const s2 of[0,1]){const e=s2?.42:-.42;mm.makeScale(1,1,.6);mm.setPosition(w[0]+e*r,w[1]-r*.25,w[2]+r*.88);naepf.setMatrixAt(ni++,mm)}}}
  naepf.count=ni;naepf.instanceMatrix.needsUpdate=true;V.licht(d.x,d.y-1.4,2.2,1,.45,.3,wach*1.5+z*1.5)}}
TEILE.krake=krake;

// ---------- Flipper: rot lackierte Flossen mit heller Gummikante und Goldbolzen ----------
const flosse=(()=>{const f=(r0,r1,l,h,b,z)=>{const s=new T.Shape(),a=Math.asin((r0-r1)/l);s.moveTo(Math.sin(a)*r0,Math.cos(a)*r0);for(let i=0;i<=12;i++){const w=PI/2-a-i/12*(PI-2*a);s.lineTo(l+Math.cos(w)*r1,Math.sin(w)*r1)}for(let i=0;i<=20;i++){const w=-PI/2+a-i/20*(PI+2*a);s.lineTo(Math.cos(w)*r0,Math.sin(w)*r0)}const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:4,curveSegments:10});g.translate(0,0,z);return g};
 return()=>{const g=new T.Group();netz(faerb(f(.26,.16,1.95,.5,.04,-.25),'#fff2dc'),M.farb,g);netz(faerb(f(.2,.10,1.95,.2,.05,.24),(c,X)=>c.set('#e2352c').lerp(col('#ff7a4a'),sst(.2,2,X))),M.glatt,g);const b=netz(dreh([[0,.2],[.07,.19],[.13,.12],[.15,0]],24),M.gold,g);b.rotation.x=PI/2;b.position.z=.48;return g}})();

// ---------- Ein Ort: Fels, Bewuchs, Spielteile, Hintergrund ----------
const orte={};
function ortBau(i){const K=TF.KAMMERN[i],o=orte[K.id]={G:new T.Group(),K,teile:[]};saat=77+i*991;const m=K.id==='riff'?M.riff:M.tief,L=[];
 [-1,1].forEach((s,j)=>{const f=fels(K.kanten[j],s,m);netz(f.g,m,o.G);bewachsen(K,L,f.P,f.no,s)});
 netz(T.mergeGeometries(L.map(g=>{for(const k of Object.keys(g.attributes))if(!['position','normal','color','aW'].includes(k))g.deleteAttribute(k);return g})),M.lebt,o.G);
 const t=lade(K.id),bm=new T.ShaderMaterial({depthWrite:false,uniforms:{m:{value:t},h:{value:ORT[K.id].bild}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D m;uniform float h;void main(){float a=smoothstep(0.,.13,u.y)*smoothstep(1.,.87,u.y);vec4 c=texture2D(m,u);gl_FragColor=vec4(c.rgb*h,a);\n#include <colorspace_fragment>\n}',transparent:true});
 o.hg=netz(new T.PlaneGeometry(1,1),bm,o.G,{wirft:false,nimmt:false});o.hg.renderOrder=-5;o.hg.position.set(0,6.9,-13);
 // Vor-Kammer aufbauen: die Teile hängen an den Regeln, die Regeln an S.dinge
 scene.add(o.G);return o}
function teileBau(){const o=orte[S.ort.id];if(o.dinge)o.G.remove(o.dinge);o.dinge=new T.Group();o.G.add(o.dinge);o.teile=S.dinge.map(d=>TEILE[d.art](d,o.dinge));o.fuer=S.k}
const flG=[flosse(),flosse()];const flO=new T.Group();flO.add(...flG);scene.add(flO);
const flO2=new T.Group(),fl2=[flosse(),flosse()];flO2.add(...fl2);scene.add(flO2);fl2.forEach((g,i)=>{const s=i?1:-1;g.position.set(s*2.56,2.62,0);g.rotation.z=i?PI+.46:-.46});

// ---------- Kugel, Rettungsblase, Funken, Blasen, Strahlen, Schwebteilchen ----------
const kugM=new T.MeshStandardMaterial({color:0xf4f0ff,metalness:.55,roughness:.1,envMapIntensity:1.5,emissive:0xbfe8ff,emissiveIntensity:.1});const kug=netz(new T.SphereGeometry(R,36,26),kugM,scene);
const rund=(f)=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');f(g);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
const scheinT=rund(g=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,255,255,.42)');r.addColorStop(.55,'rgba(255,255,255,.12)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
const blaseT=rund(g=>{const r=g.createRadialGradient(64,64,30,64,64,60);r.addColorStop(0,'rgba(255,255,255,.03)');r.addColorStop(.7,'rgba(255,255,255,.14)');r.addColorStop(.93,'rgba(255,255,255,.75)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128);g.fillStyle='rgba(255,255,255,.95)';g.beginPath();g.ellipse(44,40,11,7,-.7,0,TAU);g.fill()});
const flM=(t,add)=>new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:1,color:0xffffff});
const schein=netz(new T.PlaneGeometry(1,1),flM(scheinT,true),scene,{wirft:false,nimmt:false});schein.renderOrder=4;
const huelle=netz(new T.PlaneGeometry(1,1),flM(blaseT),scene,{wirft:false,nimmt:false});huelle.renderOrder=6;huelle.visible=false;
const NT=220;function schwarm(t,add){const m=new T.InstancedMesh(new T.PlaneGeometry(1,1),flM(t,add),NT);m.frustumCulled=false;m.renderOrder=5;m.count=0;m.setColorAt(0,col('#fff'));scene.add(m);return{m,l:[]}}
const funk=schwarm(scheinT,true),blas=schwarm(blaseT,false),HQ=new T.Matrix4(),hc=col('#fff');
V.funken=(x,y,n,c,v=5,g=.24)=>{for(let i=0;i<n&&funk.l.length<NT-40;i++){const a=rnd()*TAU,q=v*(.35+rnd()*.65);funk.l.push({x,y:y-S.k*TIEF,z:.5+rnd()*.5,vx:Math.cos(a)*q,vy:Math.sin(a)*q,s:g*(.6+rnd()*.8),t:0,d:.45+rnd()*.5,c})}};
V.blasen=(x,y,n,br=.5,abs)=>{for(let i=0;i<n&&blas.l.length<NT;i++)blas.l.push({x:x+(rnd()-.5)*br,y:(abs?y:y-S.k*TIEF)+(rnd()-.5)*br,z:.2+rnd()*.8,vx:(rnd()-.5)*.6,vy:1.4+rnd()*2.2,s:.09+rnd()*rnd()*.34,t:0,d:1.4+rnd()*1.6,w:rnd()*6})};
const staub=schwarm(scheinT,true);for(let i=0;i<70;i++)staub.l.push({x:(rnd()-.5)*16,y:rnd()*30,z:-5+rnd()*6.5,s:.05+rnd()*.10,w:rnd()*6});
const strahlen=[];{const m=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{k:{value:0},t:U.uT,p:{value:rnd()*6}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float k,t,p;void main(){float x=(u.x-.5)/(.35+.65*(1.-u.y));float a=smoothstep(.5,.0,abs(x))*smoothstep(0.,.55,u.y)*smoothstep(1.,.93,u.y);a*=.55+.45*sin(x*11.+t*.35+p)*sin(x*5.-t*.22+p);gl_FragColor=vec4(vec3(1.,.95,.78)*a*k,1.);}'});
 for(let i=0;i<5;i++){const q=netz(new T.PlaneGeometry(3.2+i%2*1.6,24),m(),scene,{wirft:false,nimmt:false});q.renderOrder=2;q.userData={x:-4.4+i*2.1,z:-3.5+i%3*1.9};q.rotation.z=.20-.02*i;strahlen.push(q)}}
// Fischschwarm: zieht hinten vorbei, weicht der Kugel aus
const fische=(()=>{const L=[];const k=new T.SphereGeometry(.2,10,8);k.scale(1.5,.72,.42);L.push(faerb(k,(c,X,Y)=>c.set('#ffb53a').lerp(col('#fff2c0'),sst(.02,-.12,Y))));const f=new T.ConeGeometry(.16,.24,4);f.rotateZ(-PI/2);f.scale(1,1,.25);f.translate(-.36,0,0);L.push(faerb(f,'#ff8a3a'));const m=new T.InstancedMesh(T.mergeGeometries(L),M.lebt,16);m.frustumCulled=false;scene.add(m);const F=Array.from({length:16},(_,i)=>({o:rnd()*6,x:(rnd()-.5)*3.2,y:(rnd()-.5)*1.8,z:-2.6-rnd()*1.6,s:.7+rnd()*.5,ax:0,ay:0}));const q=new T.Object3D();
 return(t,dt)=>{m.visible=S.ort.id!=='tiefsee';if(!m.visible)return;const w=t*.16+S.k,cx=Math.sin(w)*7.5,cy=9.5+Math.sin(w*1.7)*3-S.k*TIEF,rt=Math.cos(w)>0?1:-1;const b=S.balls[0];F.forEach((f,i)=>{let x=cx+f.x+.2*Math.sin(t*1.7+f.o),y=cy+f.y+.15*Math.sin(t*2.1+f.o*2);if(b){const dx=x-b.x,dy=y-(b.y-S.k*TIEF),l=hyp(dx,dy);if(l<2){f.ax+=dx/l*(2-l)*dt*8;f.ay+=dy/l*(2-l)*dt*8}}f.ax*=1-dt*1.6;f.ay*=1-dt*1.6;q.position.set(x+f.ax,y+f.ay,f.z);q.rotation.set(0,rt>0?0:PI,.12*Math.sin(t*2+f.o));q.scale.setScalar(f.s);q.updateMatrix();m.setMatrixAt(i,q.matrix)});m.instanceMatrix.needsUpdate=true}})();
// Luftvorrat: drei Blasen, die oben im Bild schweben
const luft=[0,1,2].map(()=>{const q=netz(new T.PlaneGeometry(1,1),flM(blaseT),scene,{wirft:false,nimmt:false});q.renderOrder=9;q.material.depthTest=false;q.userData={s:1};return q});
// Sammelperlen
const pmesh=Array.from({length:8},()=>{const q=netz(new T.SphereGeometry(.3,22,16),M.perle,scene);q.visible=false;return q});
// Sog: Lichtschein aus der Tiefe, wenn der Weg offen ist
const glut=netz(new T.PlaneGeometry(1,1),flM(scheinT,true),scene,{wirft:false,nimmt:false});glut.renderOrder=3;glut.material.color.set('#9ff0ff');
// Deckel: Seeanemone schließt den Einstieg
const deckel=(()=>{const L=[];for(const s of[-1,1])for(let i=0;i<13;i++){const Q=[],y0=.42-(i%5)*.2+rnd()*.1,l=1.15+rnd()*.65,h=-.15-rnd()*.5;for(let k=0;k<=9;k++){const u=k/9;Q.push([s*(1.62-u*l),y0+h*u*u+Math.sin(u*PI)*.22,-.8+(i%7)*.25])}L.push(faerb(rohr(Q,u=>u>.99?.02:.10*(u>.8?1.35:1-.3*u),8),(c,X)=>c.set('#c93f86').lerp(col('#ffc0e0'),sst(1.2,.2,Math.abs(X))),(X)=>.3*sst(1.5,.2,Math.abs(X)),.05))}const g=netz(T.mergeGeometries(L),M.lebt,scene);return g})();let dz=0;

// ---------- Licht je Bild ----------
let nl=0;V.licht=(x,y,z,r,g,b,k)=>{if(nl>=NL||k<=.01)return;U.uL.value[nl].set(x,y-lichtK*TIEF,z);U.uLc.value[nl].set(r*k,g*k,b*k);nl++};let lichtK=0;
let kx=0,ky=0,kamY=8.6,ruck=0,sicht=24,W=1,H=1;V.ruckeln=k=>{ruck=Math.max(ruck,k)};
function groesse(){W=innerWidth;H=innerHeight;const dpr=Math.min(devicePixelRatio||1,[2,1.6,1.25,1][guete]);ren.setPixelRatio(dpr);ren.setSize(W,H,false);cam.aspect=W/H;sicht=cam.aspect>.75?23.4:Math.max(20.6,11.3/cam.aspect);cam.updateProjectionMatrix();V.sicht=sicht;
 for(const k in orte){const o=orte[k],d=sicht/2/Math.tan(PI/12)+13,h=2*d*Math.tan(PI/12),b=Math.max(h*cam.aspect*1.12,(h+3)*.5625*1.1);o.hg.scale.set(b,Math.max(b/.5625,29),1);}}
V.groesse=groesse;
V.zuKammer=()=>{lichtK=S.k;const o=orte[S.ort.id];o.G.position.y=-S.k*TIEF;teileBau();flO.position.y=-S.k*TIEF;const n=(S.k+1)%3,q=orte[TF.KAMMERN[n].id];q.G.position.y=-(S.k+1)*TIEF;flO2.position.y=-(S.k+1)*TIEF;if(S.k===0){const p=orte.tiefsee;p.G.position.y=2*TIEF}};
let fahrt=null;V.tauchfahrt=(b,fertig)=>{fahrt={t:0,x:b.x,y:b.y,fertig,licht:0}};let rett=null;V.rettung=(b,fertig)=>{rett={t:0,x:b.x,y:-1.5,fertig}};
const miD=(a,b,t,f)=>{const r=hc;return r.copy(a[f]).lerp(b[f],t)};
let uhr=0;V.zeichne=(dt)=>{uhr+=dt;const t=uhr;U.uT.value=t;const k=S.k,yo=-k*TIEF;let b=S.balls[0],bx=0,by=30,bz=0,zeig=!!b&&S.phase!=='ende',tf=0;
 if(b){bx=b.x;by=b.y}
 if(fahrt){fahrt.t+=dt;const u=cl(fahrt.t/2.5,0,1),e=u*u*(3-2*u);tf=e;const w=e;bx=mix(fahrt.x,0,sst(0,.35,u))+Math.sin(u*9)*.2*u*(1-u)*4;by=mix(fahrt.y,18.8-TIEF,w)+Math.sin(u*PI)*.8;if(Math.random()<dt*45)V.blasen(bx,by,1,.5);if(u>=1){const f=fahrt.fertig;fahrt=null;f();return V.zeichne(0)}}
 if(rett){rett.t+=dt;const u=cl(rett.t/1.55,0,1),z=S.ort.id==='riff'?12.2:8.6;zeig=true;bx=mix(rett.x,0,sst(0,.8,u))+Math.sin(u*10)*.35*(1-u);by=mix(-1.5,z,sst(0,1,u));huelle.visible=true;huelle.position.set(bx,by+yo,.6);const s=1.75*(1+.06*Math.sin(t*11));huelle.scale.set(s,1.75*2-s,1);if(u>=1){const f=rett.fertig;rett=null;huelle.visible=false;V.blasen(bx,by,14,1);f()}}
 // Stimmung zwischen zwei Kammern überblenden
 const A=ORT[S.ort.id],B=ORT[TF.KAMMERN[(k+1)%3].id],m=f=>mix(A[f],B[f],tf);V.dunkel=S.ort.id==='tiefsee';
 sonne.color.copy(A.sonne).lerp(B.sonne,tf);sonne.intensity=m('sI');hemi.color.copy(A.oben).lerp(B.oben,tf);hemi.groundColor.copy(A.unten).lerp(B.unten,tf);hemi.intensity=m('hI');U.uD.value.copy(A.dunst).lerp(B.dunst,tf);U.uKa.value=guete<3?m('kaust'):0;scene.environmentIntensity=m('env');scene.background.copy(U.uD.value).multiplyScalar(.35);
 // Lichter
 nl=0;const kl=m('kugel');if(zeig)V.licht(bx,by,.95,.78,.93,1,kl*1.25);const o=orte[S.ort.id];if(o.fuer===k)for(const f of o.teile)f(t,dt);if(S.offen)V.licht(0,-1.5,1,.5,.95,1,2.4+Math.sin(t*3)*.4);while(nl<NL){U.uL.value[nl].set(0,-9999,0);U.uLc.value[nl].set(0,0,0);nl++}
 // Kugel
 kug.visible=schein.visible=zeig;kug.position.set(bx,by+yo,bz);kug.rotation.z-=(b?b.vx:0)*dt/R;kugM.emissiveIntensity=.04+.27*kl;kugM.envMapIntensity=1.3+kl;schein.position.set(bx,by+yo,-.45);const sz=2.0+kl*1.0;schein.scale.set(sz,sz,1);schein.material.color.setRGB(.55*(.35+kl*.24),.85*(.35+kl*.24),.35+kl*.24);
 if(b&&zeig&&!fahrt&&hyp(b.vx,b.vy)>7&&Math.random()<dt*26)V.blasen(bx,by,1,.3);
 // Flipper
 S.flips.forEach((f,i)=>{flG[i].position.set(f.x,f.y,0);flG[i].rotation.z=f.a});if(guete<3)flO2.visible=!!fahrt;
 // Sog
 const go=S.offen?1:0;glut.visible=go>0;if(go){const p=1+.12*Math.sin(t*3);glut.position.set(0,-.6+yo,-.4);glut.scale.set(7.5*p,8.5*p,1);if(Math.random()<dt*14)V.blasen((Math.random()-.5)*2,-1.6,1,.5)}
 S.perlen.forEach((p,i)=>{const q=pmesh[i];q.visible=p.da;q.position.set(p.x+.06*Math.sin(t*2+i),p.y+yo+.1*Math.sin(t*2.4+i*2),0)});M.perle.emissiveIntensity=.12+kl*.14;if(!S.perlen.length)pmesh.forEach(q=>q.visible=false);
 dz+=((S.deckel.zu?1:0)-dz)*Math.min(1,dt*9);deckel.position.set(0,17+yo,0);deckel.scale.set(1,1,1);deckel.position.y+=(1-dz)*1.2;deckel.visible=dz>.05&&!fahrt;deckel.scale.y=Math.max(.05,dz);
 // Teilchen
 for(const s of[funk,blas]){let n=0;for(let i=s.l.length-1;i>=0;i--){const p=s.l[i];p.t+=dt;if(p.t>p.d){s.l.splice(i,1);continue}p.x+=(p.vx+(p.w?Math.sin(t*4+p.w)*.5:0))*dt;p.y+=p.vy*dt;if(s===funk){p.vx*=1-3*dt;p.vy*=1-3*dt}}for(const p of s.l){const u=p.t/p.d,q=s===funk?p.s*(1-u)*(1.4):p.s*Math.min(1,p.t*6)*(u>.92?1.4:1);HQ.makeScale(q,q,1);HQ.setPosition(p.x,p.y,p.z);s.m.setMatrixAt(n,HQ);hc.set(p.c||'#e8fbff');s.m.setColorAt(n,hc);n++}s.m.count=n;s.m.instanceMatrix.needsUpdate=true;if(s.m.instanceColor)s.m.instanceColor.needsUpdate=true}
 // Kamera: ruhig, folgt der Kugel nur einen Hauch
 ruck*=Math.pow(.002,dt);kx+=(cl(bx,-5,5)*.10-kx)*Math.min(1,dt*2.5);ky+=((cl(by,0,17)-8.5)*.05-ky)*Math.min(1,dt*2.5);const mitte=W>H?9.0:8.9,y=yo-tf*TIEF+mitte+(fahrt?0:ky),d=sicht/2/Math.tan(PI/12);const rx=ruck*Math.sin(t*61)*.12,ry=ruck*Math.cos(t*53)*.12;
 cam.position.set(kx*3+rx,y+1.1+ry,d);cam.lookAt(kx*.35+rx,y+ry,0);
 sonne.position.set(-5,y+17,15);sonne.target.position.set(0,y,0);sonne.target.updateMatrixWorld();
 for(let i=0;i<staub.l.length;i++){const p=staub.l[i];let Y=((p.y+t*.07-y)%30+30)%30-15+y;HQ.makeScale(p.s,p.s,1);HQ.setPosition(p.x+.3*Math.sin(t*.4+p.w),Y,p.z);staub.m.setMatrixAt(i,HQ);hc.setRGB(.5,.75,.8);staub.m.setColorAt(i,hc)}staub.m.count=guete<2?staub.l.length:30;staub.m.instanceMatrix.needsUpdate=true;if(staub.m.instanceColor)staub.m.instanceColor.needsUpdate=true;
 for(const q of strahlen){q.material.uniforms.k.value=m('strahl')*.42;q.visible=m('strahl')>.01&&guete<3;q.position.set(q.userData.x,y+3.2,q.userData.z)}
 for(const kk in orte){const q=orte[kk];q.hg.position.y=y-q.G.position.y-(y-q.G.position.y-mitte)*.35+(W>H?0:.3)}
 luft.forEach((q,i)=>{q.visible=V.spielt;const da=i<S.luft?1:0;q.userData.s+=(da-q.userData.s)*Math.min(1,dt*6);const g=W>H?.8:sicht*.031,s=g*Math.max(.001,q.userData.s)*(1+.05*Math.sin(t*2.4+i*2));q.position.set(cam.position.x*.0+kx*.35+(i-1)*g*1.12,y+sicht/2-(V.luftOben||sicht*(W>H?.125:.112))+.07*Math.sin(t*1.7+i),.8);q.scale.set(s,s,1);q.material.opacity=da?1:q.userData.s});
 fische(t,dt);
 // nur nahe Orte zeichnen
 for(const kk in orte){const q=orte[kk];q.G.visible=Math.abs(-q.G.position.y-(k+tf)*TIEF)<TIEF*(fahrt?1.2:.9)||(q!==o&&Math.abs(q.G.position.y-yo+TIEF)<1&&(sicht>21.5||!!fahrt))}
 ren.render(scene,cam);messen(dt)};
let mz=0,mn=0;function messen(dt){if(FEST||!dt)return;mz+=dt;mn++;if(mz>3){const f=mn/mz;mz=mn=0;if(f<44&&guete<3){guete++;ren.shadowMap.enabled=guete<3;groesse()}}}
V.start=async()=>{for(let i=0;i<3;i++){ortBau(i);await new Promise(r=>setTimeout(r))}groesse();V.zuKammer()};
V.info=()=>({guete,calls:ren.info.render.calls,dreiecke:ren.info.render.triangles});
})();
