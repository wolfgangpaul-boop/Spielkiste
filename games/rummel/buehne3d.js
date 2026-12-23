// Kugelwirbel – 3D-Bühne: derselbe Tisch und dieselbe Physik, aber als echter Automat mit Licht, Chrom, Glas und Schatten.
// Läuft nach draw.js und ersetzt dessen RP.draw/RP.prerender/RP.fx. Ohne WebGL (oder mit ?flach) bleibt das gemalte Bild.
// Maße: x wie am Tisch, z = y des Tisches, y = Höhe über der Platte.
(()=>{
const RP=globalThis.RP,T=globalThis.THREE;if(!T||/[?&]flach/.test(location.search))return;
const D=RP.druck,TB=RP.T,S=RP.S,W=RP.W,HT=RP.HT,Y0=TB.y0||0,OB=TB.oben,R=RP.R,PI=Math.PI,TAU=PI*2,hyp=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const cvs=document.createElement('canvas');let ren;try{ren=new T.WebGLRenderer({canvas:cvs,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){return}
cvs.id='cv3';cvs.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none';
const AND=/Android/i.test(navigator.userAgent);let guete=/[?&]guete=(\d)/.test(location.search)?+RegExp.$1:AND?1:0;const FEST=/[?&]guete=/.test(location.search);
const col=h=>new T.Color(h),B3=RP.b3={T,ren,cvs};
ren.toneMapping=T.NeutralToneMapping;ren.toneMappingExposure=1.02;ren.outputColorSpace=T.SRGBColorSpace;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;
const scene=new T.Scene();
const TH=Object.assign({key:'#cfe6ff',keyI:1.55,sky:'#a9dcff',ground:'#0b3a4c',hemi:.3,env:.8,gi:'#ffc078',giI:2.3,wand:'#0f7f8c',schl:['#ffd97a','#ff7fa0'],tisch:'#0a3a48',akzent:'#ff7f7a',grund:'#062a38'},(RP.TH||{}).d3);

// ---------- Umgebung: dunkle Halle mit Lichtleisten, darin spiegeln sich Chrom, Lack und Kugel ----------
{const w=256,h=128,d=new Uint16Array(w*h*4),half=v=>{if(v<=6e-5)return 0;const e=cl(Math.floor(Math.log2(v)),-14,15);return((e+15)<<10)|Math.min(1023,Math.round((v/Math.pow(2,e)-1)*1024))};
 const box=(u,v,cu,cv,ru,rv,s)=>{let du=Math.abs(u-cu);du=Math.min(du,1-du);return(1-sst(ru-s,ru+s,du))*(1-sst(rv-s,rv+s,Math.abs(v-cv)))};
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=i/w,v=j/h,k=(j*w+i)*4; // v=1 oben
  const up=sst(.45,.8,v),dn=1-sst(.3,.5,v);let r=.02+.05*up,g=.05+.1*up,b=.08+.15*up;
  r+=dn*.03;g+=dn*.12;b+=dn*.14; // Widerschein der Spielfläche
  const add=(q,a,x,y,z)=>{r+=q*a*x;g+=q*a*y;b+=q*a*z};
  add(box(u,v,.02,.84,.03,.05,.02),7,1,.93,.82);add(box(u,v,.5,.84,.03,.05,.02),4,.8,.92,1); // Deckenleuchten: links warm, rechts kühl
  add(box(u,v,.75,.66,.17,.014,.012),4,.75,.95,1);                                        // lange Leiste über der Rückwand
  add(box(u,v,.25,.7,.12,.03,.015),4,1,.93,.85);                                         // Fenster hinter der Spielerin
  add(box(u,v,.88,.55,.03,.03,.02),5,1,.35,.62);add(box(u,v,.62,.55,.03,.03,.02),5,.2,.9,1); // farbige Automaten nebenan
  add(box(u,v,.13,.58,.02,.05,.015),3,1,.7,.25);
  d[k]=half(r);d[k+1]=half(g);d[k+2]=half(b);d[k+3]=half(1)}
 const t=new T.DataTexture(d,w,h,T.RGBAFormat,1016);t.mapping=303;t.magFilter=t.minFilter=T.LinearFilter;t.wrapS=1000;t.needsUpdate=true;scene.environment=t;scene.environmentIntensity=TH.env}
const hemi=new T.HemisphereLight(col(TH.sky),col(TH.ground),TH.hemi);scene.add(hemi);
const key=new T.DirectionalLight(col(TH.key),TH.keyI);key.castShadow=true;key.shadow.bias=-.0006;key.shadow.normalBias=1.2;key.shadow.radius=3;scene.add(key,key.target);

// ---------- Lämpchen im Tisch ----------
// Jedes Birnchen wirft sein Licht einmal vorab auf eine kleine Karte (Wände halten es auf, das gibt echte Schatten).
// Rot = unteres Feld, Grün = Mitte, Blau = oben; so lassen sich die drei Gruppen im Spiel einzeln schalten.
const GX=-20,GZ=Y0-20,GW=W+40,GH=HT+60-Y0,GK=.5,giC=document.createElement('canvas');giC.width=GW*GK;giC.height=GH*GK;const giT=new T.CanvasTexture(giC);giT.flipY=false;
const giU={uGI:{value:giT},uGk:{value:new T.Vector3(1,1,1)},uGc:{value:col(TH.gi).multiplyScalar(TH.giI)}};B3.gi=giU.uGk.value;B3.giFarbe=giU.uGc.value;
// Werkstoff an die Lichtkarte anschließen; tiefe = wie stark das Licht mit der Höhe nachlässt
// Bewegliches Licht: Kugeln, Treffer und Scheinwerfer beleuchten, was um sie herum steht
const SN=5,spX=Array.from({length:SN},()=>new T.Vector3()),spC=Array.from({length:SN},()=>new T.Vector3()),strahlen=[];Object.assign(giU,{uSp:{value:spX},uSc:{value:spC},uSr:{value:new Float32Array(SN).fill(1)}});
B3.strahl=(c,x,y,z,r,a)=>{if(a>.02)strahlen.push([a,c,x,y,z,r])};
function strahlenSetzen(){strahlen.sort((a,b)=>b[0]-a[0]);for(let i=0;i<SN;i++){const q=strahlen[i];if(!q){spC[i].set(0,0,0);continue}const c=fc(q[1]);spC[i].set(c.r,c.g,c.b).multiplyScalar(q[0]*1.5);spX[i].set(q[2],q[3],q[4]);giU.uSr.value[i]=q[5]}strahlen.length=0}
const belicht=B3.belicht=(m,k=1,tiefe=70)=>{const alt=m.onBeforeCompile,key='gi'+k+'/'+tiefe+(m.hasOwnProperty('onBeforeCompile')?alt.toString():'');m.onBeforeCompile=(s,q)=>{if(alt)alt.call(m,s,q);Object.assign(s.uniforms,giU);
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vGw,vGn;').replace('#include <project_vertex>','#include <project_vertex>\n{vec4 gq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\ngq=instanceMatrix*gq;\n#endif\nvGw=(modelMatrix*gq).xyz;vGn=mat3(modelMatrix)*objectNormal;}');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vGw,vGn;uniform sampler2D uGI;uniform vec3 uGk,uGc,uSp['+SN+'],uSc['+SN+'];uniform float uSr['+SN+'];').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 {vec3 gn=normalize(vGn);float gh=abs(vGw.y);vec2 gu=(vGw.xz+gn.xz*(5.+gh*.25)-vec2(${GX}.,${GZ}.))/vec2(${GW}.,${GH}.);vec3 g3=texture2D(uGI,gu).rgb;float gl=dot(g3*(.35+g3),uGk)*${(1.9*k).toFixed(3)}*exp(-gh/${tiefe}.)*(.72+.28*(1.-abs(gn.y)));totalEmissiveRadiance+=(diffuseColor.rgb+${m===B3.platteM?'.009':'.0'})*uGc*gl;for(int i=0;i<${SN};i++){vec3 sd=uSp[i]-vGw;float sl=length(sd),sf=max(0.,1.-sl/uSr[i]);totalEmissiveRadiance+=(diffuseColor.rgb+.03)*uSc[i]*sf*sf*(.3+.7*max(0.,dot(gn,sd/max(sl,.01))));}}`)};m.customProgramCacheKey=()=>key;return m};
const BIRNEN=[]; // [x,z,Reichweite,Gruppe]
function lichtkarte(){const seg=[];const zu=p=>{for(let i=1;i<p.length;i++)seg.push([p[i-1][0],p[i-1][1],p[i][0],p[i][1]])};for(const w of TB.walls)if(w.style!=='rail'&&w.style!=='sling')zu(w.pts);
 const g=giC.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,giC.width,giC.height);g.globalCompositeOperation='lighter';g.save();g.scale(GK,GK);g.translate(-GX,-GZ);
 for(const[x0,z0,re,gr]of BIRNEN)for(let v=0;v<5;v++){const x=x0+(v?3.2*Math.cos(v*TAU/4):0),z=z0+(v?3.2*Math.sin(v*TAU/4):0),N=120,na=seg.filter(q=>Math.min(q[0],q[2])<x+re&&Math.max(q[0],q[2])>x-re&&Math.min(q[1],q[3])<z+re&&Math.max(q[1],q[3])>z-re);
  g.beginPath();for(let i=0;i<N;i++){const a=i/N*TAU,dx=Math.cos(a),dz=Math.sin(a);let t=re;for(const q of na){const ex=q[2]-q[0],ez=q[3]-q[1],d=dx*ez-dz*ex;if(Math.abs(d)<1e-6)continue;const u=((q[0]-x)*ez-(q[1]-z)*ex)/d,w=((q[0]-x)*dz-(q[1]-z)*dx)/d;if(u>1.5&&u<t&&w>=0&&w<=1)t=u}g.lineTo(x+dx*(t+2),z+dz*(t+2))}
  g.closePath();const c=gr===0?'255,0,0':gr===1?'0,255,0':'0,0,255',r=g.createRadialGradient(x,z,0,x,z,re);r.addColorStop(0,`rgba(${c},.17)`);r.addColorStop(.18,`rgba(${c},.115)`);r.addColorStop(.45,`rgba(${c},.055)`);r.addColorStop(.75,`rgba(${c},.017)`);r.addColorStop(1,`rgba(${c},0)`);g.fillStyle=r;g.fill()}
 g.restore();giT.needsUpdate=true}

// ---------- Werkstoffe ----------
const std=(o)=>new T.MeshStandardMaterial(o);
const M=B3.M={
 chrom:std({color:0xb9c6ce,metalness:1,roughness:.2,envMapIntensity:.95}),
 gold:std({color:0xe8b04a,metalness:1,roughness:.24,envMapIntensity:1.3}),
 lack:std({vertexColors:true,roughness:.22,metalness:.05,envMapIntensity:.9}),
 matt:std({vertexColors:true,roughness:.62,metalness:0,envMapIntensity:.6}),
 perl:std({vertexColors:true,roughness:.28,metalness:.35,envMapIntensity:1.1}),
 gummi:std({color:0xd8433f,roughness:.5,metalness:0,envMapIntensity:.6}),
 dunkel:std({color:0x031018,roughness:.9,metalness:0,envMapIntensity:.15})};
for(const k of['lack','matt','perl','gummi'])belicht(M[k],.6);belicht(M.chrom,.42);belicht(M.gold,.6);
M.dunkelblech=belicht(std({color:0x4d6470,metalness:.8,roughness:.38,envMapIntensity:.7}),.6);
M.kante=std({vertexColors:true,roughness:.2,emissive:0x1c8f98,emissiveIntensity:.35,envMapIntensity:.8});
M.birne=std({color:0xfff3d8,emissive:0xffb860,emissiveIntensity:1.5,roughness:.3});M.birne.toneMapped=true;
// Glas und Acryl: Fläche durchsichtig, Kanten und Glanzlichter bleiben kräftig
B3.glas=(c,op=.22,o={})=>{const rand=o.rand||.5;o=Object.assign({},o);delete o.rand;const m=std(Object.assign({color:col(c),roughness:.06,metalness:0,transparent:true,opacity:op,depthWrite:false,envMapIntensity:1.3},o));
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','#include <opaque_fragment>\nfloat fr=pow(1.-abs(dot(normalize(vViewPosition),normalize(normal))),2.2);float sp=dot(reflectedLight.directSpecular+reflectedLight.indirectSpecular,vec3(.33));gl_FragColor.a=clamp(gl_FragColor.a+fr*'+rand.toFixed(2)+'+sp*.8,0.,1.);')};return m};

// ---------- Formen ----------
const farbe=(g,c)=>{const n=g.attributes.position.count,a=new Float32Array(n*3);if(typeof c==='function'){const p=g.attributes.position,nn=g.attributes.normal,q=new T.Color();for(let i=0;i<n;i++){c(q,p.getX(i),p.getY(i),p.getZ(i),nn.getY(i),i);a[i*3]=q.r;a[i*3+1]=q.g;a[i*3+2]=q.b}}else{const q=col(c);for(let i=0;i<n;i++){a[i*3]=q.r;a[i*3+1]=q.g;a[i*3+2]=q.b}}g.setAttribute('color',new T.BufferAttribute(a,3));return g};
const index=g=>{if(!g.index){const n=g.attributes.position.count,a=n>65535?new Uint32Array(n):new Uint16Array(n);for(let i=0;i<n;i++)a[i]=i;g.setIndex(new T.BufferAttribute(a,1))}return g};
// Querschnitt [Seite, Höhe] an einer Linie entlangziehen
function zug(pts,prof,o={}){const P=[],I=[],U=[],n=pts.length,m=prof.length;let len=0;
 for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[i],c=pts[Math.min(n-1,i+1)];let x1=b[0]-a[0],z1=b[2]-a[2],l1=hyp(x1,z1),x2=c[0]-b[0],z2=c[2]-b[2],l2=hyp(x2,z2);if(l1<1e-6){x1=x2;z1=z2;l1=l2}if(l2<1e-6){x2=x1;z2=z1;l2=l1}x1/=l1;z1/=l1;x2/=l2;z2/=l2;
  let tx=x1+x2,tz=z1+z2;const l=hyp(tx,tz)||1;tx/=l;tz/=l;const k=Math.min(1.6,1/Math.max(.4,tx*x1+tz*z1));if(i)len+=l1;const s=o.scale?o.scale(i/(n-1),len):1;
  for(let j=0;j<m;j++){P.push(b[0]+tz*prof[j][0]*k*s,b[1]+prof[j][1]*s,b[2]-tx*prof[j][0]*k*s);U.push(len/20,j/(m-1))}}
 for(let i=0;i<n-1;i++)for(let j=0;j<m-1;j++){const a=i*m+j,b=a+1,c=a+m,d=c+1;I.push(a,b,c,b,d,c)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g}
function rohr(pts,r,k=10,zu=false){const P=[],N=[],I=[],U=[],n=pts.length;let len=0;const rr=typeof r==='function'?r:()=>r;
 for(let i=0;i<n;i++){const a=zu?pts[(i+n-2)%(n-1)]:pts[Math.max(0,i-1)],b=pts[i],c=zu?pts[(i+1)%(n-1)]:pts[Math.min(n-1,i+1)];let tx=c[0]-a[0],ty=c[1]-a[1],tz=c[2]-a[2];const l=hyp(tx,ty,tz)||1;tx/=l;ty/=l;tz/=l;let nx=tz,nz=-tx,q=hyp(nx,nz);if(q<1e-4){nx=1;nz=0;q=1}nx/=q;nz/=q;const bx=ty*nz,by=tz*nx-tx*nz,bz=-ty*nx;if(i)len+=hyp(b[0]-pts[i-1][0],b[1]-pts[i-1][1],b[2]-pts[i-1][2]);const R0=rr(i/(n-1));
  for(let j=0;j<=k;j++){const w=j/k*TAU,cc=Math.cos(w),ss=Math.sin(w),x=nx*cc+bx*ss,y=by*ss,z=nz*cc+bz*ss;P.push(b[0]+x*R0,b[1]+y*R0,b[2]+z*R0);N.push(x,y,z);U.push(len/20,j/k)}}
 const m=k+1;for(let i=0;i<n-1;i++)for(let j=0;j<k;j++){const a=i*m+j,b=a+1,c=a+m,d=c+1;I.push(a,b,c,b,d,c)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);return g}
const dreh=(prof,k=32)=>new T.LatheGeometry(prof.map(p=>new T.Vector2(p[0],p[1])).reverse(),k) /* Profil von innen oben nach außen unten */;
const at=(g,x,y,z,rx=0,ry=0,rz=0,s=1)=>{const m=new T.Matrix4();if(rx||ry||rz)m.makeRotationFromEuler(new T.Euler(rx,ry,rz));if(s!==1)m.multiply(new T.Matrix4().makeScale(s,s,s));m.setPosition(x,y,z);g.applyMatrix4(m);return g};
Object.assign(B3,{std,col,farbe,index,zug,rohr,dreh,at,mix,cl,sst,scene,TH});
// Sammelstelle: alles Feste je Werkstoff zu einem Netz verschmelzen
const topf=new Map();
const rein=B3.rein=(m,g,c)=>{index(g);if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));if(!g.attributes.normal)g.computeVertexNormals();farbe(g,c||'#fff');for(const k of Object.keys(g.attributes))if(!['position','normal','uv','color'].includes(k))g.deleteAttribute(k);if(!topf.has(m))topf.set(m,[]);topf.get(m).push(g);return g};
const spiegel=B3.spiegel=new T.Group();spiegel.scale.y=-1;scene.add(spiegel);
function backen(sp){for(const[m,l]of topf){const g=T.mergeGeometries(l);if(sp&&!m.transparent){const v=new T.Mesh(g,m);v.matrixAutoUpdate=false;spiegel.add(v)}const q=new T.Mesh(g,m);q.castShadow=!m.transparent;q.receiveShadow=!m.transparent;q.matrixAutoUpdate=false;if(m.transparent)q.renderOrder=3;scene.add(q)}topf.clear()}
B3.netz=(g,m,o={})=>{const q=new T.Mesh(g,m);q.castShadow=o.wirf!==false;q.receiveShadow=o.nimm!==false;(o.in||scene).add(q);return q};

// ---------- Platte ----------
const LOCH=B3.loch=[]; // runde Öffnungen in der Platte: [x,z,r]
let platteT=null,platte=null;const platteM=B3.platteM=std({roughness:.24,metalness:0,envMapIntensity:.4,transparent:true,opacity:.86});platteM.depthWrite=true;
function druck(){const c=B3.platte(guete>1?2:2.7);if(platteT){platteT.image=c;platteT.dispose();platteT.needsUpdate=true;return}
 platteT=new T.CanvasTexture(c);platteT.colorSpace=T.SRGBColorSpace;platteT.anisotropy=8;platteT.flipY=false;platteM.map=platteT;platteM.needsUpdate=true}
B3.neuDruck=()=>{if(gebaut)druck()};
function bauPlatte(){const s=new T.Shape();s.moveTo(-14,Y0-14);s.lineTo(W+14,Y0-14);s.lineTo(W+14,HT+30);s.lineTo(-14,HT+30);s.lineTo(-14,Y0-14);for(const[x,z,r]of LOCH){const h=new T.Shape();for(let i=0;i<=40;i++){const a=-i/40*TAU;i?h.lineTo(x+r*Math.cos(a),z+r*Math.sin(a)):h.moveTo(x+r,z)}s.holes.push(h)}
 const g=new T.ShapeGeometry(s,1),p=g.attributes.position,u=g.attributes.uv,n=g.attributes.normal;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getY(i);p.setXYZ(i,x,0,z);u.setXY(i,x/W,(z-Y0)/(HT-Y0));n.setXYZ(i,0,1,0)}const I=g.index;for(let i=0;i<I.count;i+=3){const a=I.getX(i);I.setX(i,I.getX(i+1));I.setX(i+1,a)}
 // In kleine Dreiecke teilen: Steht die Kamera tief und nah, reicht ein riesiges Dreieck bis hinter sie, und manche Grafiktreiber lassen es dann für ein Bild weg
 {const P=[...p.array],I2=[],M2=new Map(),d=(a,b)=>Math.hypot(P[a*3]-P[b*3],P[a*3+2]-P[b*3+2]),mitte=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;if(!M2.has(k)){M2.set(k,P.length/3);P.push((P[a*3]+P[b*3])/2,0,(P[a*3+2]+P[b*3+2])/2)}return M2.get(k)},St=[];for(let i=0;i<I.count;i+=3)St.push([I.getX(i),I.getX(i+1),I.getX(i+2)]);
 while(St.length){const[a,b,c]=St.pop(),x=d(a,b),y=d(b,c),z=d(c,a),m=Math.max(x,y,z);if(m<130){I2.push(a,b,c);continue}if(m===x){const q=mitte(a,b);St.push([a,q,c],[q,b,c])}else if(m===y){const q=mitte(b,c);St.push([a,b,q],[a,q,c])}else{const q=mitte(c,a);St.push([a,b,q],[q,b,c])}}
 const n3=P.length/3,U=new Float32Array(n3*2),N=new Float32Array(n3*3);for(let i=0;i<n3;i++){U[i*2]=P[i*3]/W;U[i*2+1]=(P[i*3+2]-Y0)/(HT-Y0);N[i*3+1]=1}g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setIndex(I2)}
 platte=new T.Mesh(g,platteM);platte.receiveShadow=true;platte.renderOrder=-5;scene.add(platte)}

// ---------- Leuchten: ein Netz für alle Lichtscheine und Funken ----------
const LN=260,schein=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.18,'rgba(255,255,255,.62)');r.addColorStop(.45,'rgba(255,255,255,.2)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})();
const lampM=new T.MeshBasicMaterial({map:schein,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,fog:false});
const lampen=new T.InstancedMesh(new T.PlaneGeometry(2,2),lampM,LN);lampen.frustumCulled=false;lampen.renderOrder=6;lampen.setColorAt(0,col('#fff'));scene.add(lampen);
let ln=0;const mL=new T.Matrix4(),qF=new T.Quaternion().setFromEuler(new T.Euler(-PI/2,0,0)),qB=new T.Quaternion(),vP=new T.Vector3(),vS=new T.Vector3(),cL=new T.Color(),FC={};
const fc=c=>FC[c]||(FC[c]=col(c));
// flach auf der Platte (boden) oder zur Kamera gedreht
const licht=B3.licht=(c,x,y,z,r,a=1,boden=false)=>{if(a<=.01||ln>=LN)return;mL.compose(vP.set(x,y,z),boden?qF:qB,vS.set(r,r,r));lampen.setMatrixAt(ln,mL);lampen.setColorAt(ln,cL.copy(fc(c)).multiplyScalar(a));ln++};

// ---------- Fester Aufbau, den alle Tische teilen ----------
const H=B3.H=20; // Wandhöhe
const HA=[],flips=[],drops=[],baelle=[],tafeln={};
const p3=(p,y=0)=>[p[0],typeof y==='function'?y(p):y,p[1]];
B3.pfosten=(x,z,r=4.5,h=H+2,c=TH.akzent)=>{rein(M.chrom,at(dreh([[0,h+3.4],[r*.34,h+3.2],[r*.62,h+2],[r*.66,h],[r*.42,h-1],[r*.42,1],[r*.95,.4],[r*1.05,0]],16),x,0,z));rein(M.lack,at(new T.TorusGeometry(r*.86,r*.42,10,20),x,11,z,PI/2),c);rein(M.lack,at(new T.CylinderGeometry(r*.8,r*.8,4,16),x,5,z),c)};
function waende(){const kante=(r,h)=>[[r,0],[r,h-1.6],[r*.82,h-.5],[r*.45,h],[-r*.45,h],[-r*.82,h-.5],[-r,h-1.6],[-r,0]];
 for(const w of TB.walls){const pts=w.pts.map(p=>p3(p)),a=pts[0],b=pts[pts.length-1];
  if(w.style==='sling')continue;
  if(w.style==='rail'){ // Kugelführung aus poliertem Blech mit zwei Drähten
   rein(M.dunkelblech,zug(pts,[[1.1,0],[1.1,14],[-1.1,14],[-1.1,0]]));rein(M.chrom,rohr(w.pts.map(p=>p3(p,15)),2,8));
   for(const q of[a,b])rein(M.chrom,at(new T.SphereGeometry(2.3,10,8),q[0],15.5,q[2]));continue}
  rein(M.lack,zug(pts,kante(w.r+1.2,H)),(q,x,y,z,ny)=>{if(y>H-2){q.set(TH.kante||TH.wand);if(y<H-1)q.multiplyScalar(.7)}else q.set(TH.wand).multiplyScalar(.35+.55*y/H)});
  for(const q of[a,b]){rein(M.lack,at(new T.CylinderGeometry(w.r+1.2,w.r+1.2,H,14),q[0],H/2-.1,q[2]),(c,x,y)=>c.set(y>H-2?TH.kante||TH.wand:TH.wand).multiplyScalar(y>H-2?1:.35+.55*y/H));}}
 for(const q of TB.posts)B3.pfosten(q[0],q[1],q[2]*.8);
 for(const q of TB.topPosts)B3.pfosten(q[0],q[1],4.6);
 for(const[x,z]of[[37,556],[339,556]])B3.pfosten(x,z,4.4);for(const[x,z]of B3.NASEN||[[57,357],[319,357],[108,353],[236,347],[277,353]]){rein(M.gummi,at(new T.TorusGeometry(5.6,2.6,10,22),x,10,z,PI/2));rein(M.gold,at(dreh([[0,3.4],[2.6,2.8],[4.4,0]],18),x,H,z))}
 // Tore: Drahtbügel
 for(const t of[TB.loopGate,TB.plungeGate])rein(M.chrom,rohr([[t.ax,2,t.ay],[t.ax,20,t.ay],[(t.ax+t.bx)/2,24,(t.ay+t.by)/2],[t.bx,20,t.by],[t.bx,2,t.by]],1,6))}
// Gehäuse: Seitenwangen mit Chromleiste, Kopfleiste, Schürze unten
function kasten(){const c=TH.tisch,L=HT-Y0,mz=(HT+Y0)/2-5;
 for(const s of[-1,1]){const x=s<0?-15:W+15;rein(M.lack,at(new T.RoundedBoxGeometry(24,64,L+90,3,4),x,-2,mz),c);rein(M.dunkelblech,at(new T.RoundedBoxGeometry(13,6,L+92,3,3),x,32,mz));rein(M.chrom,at(new T.CylinderGeometry(1.5,1.5,L+92,8),x-s*6,34.6,mz,PI/2));
  for(let z=30+Y0;z<HT;z+=130)rein(M.gold,at(dreh([[0,2],[2.2,1.6],[3,0]],14),x,35.4,z))}
 rein(M.lack,at(new T.RoundedBoxGeometry(W+54,64,16,3,4),W/2,-2,Y0-18),c);rein(M.chrom,at(new T.RoundedBoxGeometry(W+54,5,9,2,3),W/2,32,Y0-18));
 // Schürze: schräges Schild unter den Flippern, links Hinweistext, rechts Abschuss
 const sc=new T.Shape();sc.moveTo(12,HT+50);sc.lineTo(12,HT-64);sc.lineTo(104,HT-34);sc.lineTo(272,HT-34);sc.lineTo(362,HT-64);sc.lineTo(362,HT+50);sc.lineTo(12,HT+50);
 const g=new T.ExtrudeGeometry(sc,{depth:9,bevelEnabled:true,bevelSize:2.5,bevelThickness:2.5,bevelSegments:4});g.applyMatrix4(new T.Matrix4().makeRotationX(PI/2));g.translate(0,22,0);const I=index(g);rein(M.lack,I,c);
 rein(M.chrom,rohr([[10,24.5,HT-64],[104,24.5,HT-35.5],[272,24.5,HT-35.5],[364,24.5,HT-64]],1.7,8));
 for(const[x,z]of[[22,HT-50],[352,HT-50]])rein(M.gold,at(dreh([[0,2.2],[2.4,1.7],[3.4,0]],14),x,24,z));
}
function birnen(){for(const[x,z,r]of[[70,558,92],[92,604,84],[25,620,80],[70,675,90],[22,520,80]])BIRNEN.push([x,z,r,0],[MX(x),z,r,0]);
 for(const[x,z,r]of B3.LICHTM||[[57,380,84],[319,380,84],[108,374,78],[277,374,80],[236,368,60],[152,352,60],[224,352,50],[22,450,80],[354,450,80],[129,330,40]])BIRNEN.push([x,z,r,1]);
 for(const[x,z,r]of B3.LICHTO||[[72,205,110],[304,205,110],[112,90,96],[264,90,96],[188,150,100],[100,232,70],[290,236,70],[26,320,76],[350,320,76],[188,40,90],[256,280,50]])BIRNEN.push([x,z,r,2]);
 for(const[x,z]of BIRNEN){rein(M.birne,at(new T.SphereGeometry(1.7,12,8),x,2.4,z));rein(M.dunkelblech,at(dreh([[1.6,1.8],[2.4,1],[2.8,0]],12),x,0,z))}}
const MX=x=>376-x;
function schleudern(){TB.slingPoly.forEach((p,k)=>{const cx=(p[0][0]+p[1][0]+p[3][0])/3,cy=(p[0][1]+p[1][1]+p[3][1])/3,ein=(q,f)=>[cx+(q[0]-cx)*f,cy+(q[1]-cy)*f];
 const s=new T.Shape(),Q=[p[0],p[1],p[2],p[3]].map(q=>ein(q,.96));Q.forEach((q,i)=>i?s.lineTo(q[0],q[1]):s.moveTo(q[0],q[1]));s.lineTo(Q[0][0],Q[0][1]);
 const dk=(z,h,m,f,c)=>{const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelSize:1.6,bevelThickness:1.4,bevelSegments:3});g.applyMatrix4(new T.Matrix4().makeRotationX(PI/2));g.translate(0,z+h,0);rein(m,g,c)};
 dk(1.5,3,M.lack,1,TH.tisch);dk(H-3,2.2,M.kante,1,TH.akzent);{const g=new T.ShapeGeometry(s),p=g.attributes.position,u=g.attributes.uv,x0=Math.min(...Q.map(q=>q[0])),x1=Math.max(...Q.map(q=>q[0]));for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getY(i);u.setXY(i,k?(x1-x)/(x1-x0):(x-x0)/(x1-x0),1-(z-528)/110);p.setXYZ(i,x,H+1.75,z)}const I=g.index;for(let i=0;i<I.count;i+=3){const a=I.getX(i);I.setX(i,I.getX(i+1));I.setX(i+1,a)}g.computeVertexNormals();const m=B3.netz(g,B3.schlM[k],{wirf:false});}
 const e=[p[0],p[1],p[3]];e.forEach(q=>rein(M.chrom,at(dreh([[0,H+6],[1.8,H+5.6],[2.8,H+4],[2.4,H+2],[1.9,1],[3.6,0]],14),ein(q,.9)[0],0,ein(q,.9)[1])));
 // Gummiband
 const g0=e.map(q=>ein(q,1.03)),L=[...g0,g0[0]],P=[];for(let i=0;i<3;i++)for(let j=0;j<8;j++)P.push([mix(L[i][0],L[i+1][0],j/8),11,mix(L[i][1],L[i+1][1],j/8)]);P.push(P[0].slice());
 const q=B3.netz(rohr(P,2.7,8,true),M.gummi);HA.push({q,k,n:[k?-1:1,-.45],P0:Float32Array.from(q.geometry.attributes.position.array),t:0})})}
B3.schlM=[0,1].map(()=>std({color:0xffffff,roughness:.18,emissive:0xffffff,emissiveIntensity:.3,envMapIntensity:.6}));
B3.schlDruck=()=>{const s=schild(43,110,(g,w,h)=>{const r=g.createLinearGradient(0,0,w,h);r.addColorStop(0,TH.schl[0]);r.addColorStop(1,TH.schl[1]);g.fillStyle=r;g.fillRect(0,0,w,h);g.save();g.translate(12,80);for(let i=0;i<18;i++){g.rotate(TAU/18);g.fillStyle=i&1?'rgba(255,255,255,.28)':'rgba(120,20,60,.10)';g.beginPath();g.moveTo(0,0);g.lineTo(-20,-130);g.lineTo(20,-130);g.fill()}g.restore();g.strokeStyle='rgba(255,226,150,.95)';g.lineWidth=2.2;g.beginPath();g.moveTo(6,16);g.lineTo(6,90);g.lineTo(38,103);g.closePath();g.stroke();if(TH.schlBild)TH.schlBild(g,w,h)},10);for(const m of B3.schlM){m.map=m.emissiveMap=s.t;m.needsUpdate=true}};
function flipperBau(){for(const f of TB.flips){const g=new T.Group(),h=15,Lf=f.len,r0=f.r0,r1=f.r1,t=Math.asin((r0-r1)/Lf),form=(k)=>{const s=new T.Shape();for(let i=0;i<=16;i++){const a=PI/2+t+(PI-2*t)*i/16;s[i?'lineTo':'moveTo']((r0-k)*Math.cos(a),(r0-k)*Math.sin(a))}for(let i=0;i<=12;i++){const a=-PI/2-(-t)+(PI-2*t)*i/12;s.lineTo(Lf+(r1-k)*Math.cos(a),(r1-k)*Math.sin(a))}return s};
  const ex=(k,y,hh,b)=>{const g=new T.ExtrudeGeometry(form(k+b),{depth:hh,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:4});g.applyMatrix4(new T.Matrix4().makeRotationX(PI/2));g.translate(0,y+hh,0);return farbe(index(g),'#fff')};
  const koerper=ex(1.8,4,h-2,1.6);farbe(koerper,TH.flip||'#fff4e2');const gummi=ex(-.2,7,6,1.4);
  B3.netz(koerper,M.lack,{in:g});B3.netz(gummi,M.gummi,{in:g});B3.netz(dreh([[0,h+8],[2.6,h+7.4],[3.6,h+6],[3.8,h+3],[r0*.72,h+2.6],[r0*.72,h+1]],20),M.gold,{in:g});
  g.position.set(f.px,f.oben?OB.h:0,f.py);scene.add(g);flips.push(g)}}
// Beschriftete Fallziele
function schild(w,h,mal,sc=6){const c=document.createElement('canvas');c.width=w*sc;c.height=h*sc;const g=c.getContext('2d');g.scale(sc,sc);mal(g,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return{t,c,g,mal:f=>{g.clearRect(0,0,w,h);f(g,w,h);t.needsUpdate=true}}}
B3.schild=schild;
function zieleBau(){if(B3.schalen)return B3.schalen(drops);const wd=D.WORD;TB.drops.forEach((d,i)=>{const s=schild(14,20,(g,w,h)=>{const r=g.createLinearGradient(0,0,0,h);r.addColorStop(0,'#ffffff');r.addColorStop(1,'#ffe3cf');g.fillStyle=r;g.fillRect(0,0,w,h);g.fillStyle=TH.akzent;g.fillRect(0,0,w,2.4);g.fillRect(0,h-2.4,w,2.4);g.fillStyle='#7a2433';g.font='800 12.5px Spielschrift,serif';g.textAlign='center';g.textBaseline='middle';g.fillText(wd[i],w/2,h/2+.8)},8);
  const m=std({map:s.t,roughness:.25,envMapIntensity:.7}),box=new T.Group();B3.netz(farbe(new T.RoundedBoxGeometry(14,21,4.5,2,1.2),'#fff'),M.lack,{in:box});const v=B3.netz(new T.PlaneGeometry(12.6,18.6),m,{in:box,wirf:false});v.position.z=2.35;
  // leicht nach hinten geneigt, damit der Buchstabe von oben lesbar ist
  const top=B3.netz(new T.PlaneGeometry(12.6,4),m,{in:box,wirf:false});top.visible=false;box.position.set(d.x,11,448);box.rotation.x=-.32;scene.add(box);drops.push(box)})}
// Rampen: eigene Höhenlinie, die Kugel fährt genau darauf
const HO=B3.hoehe={};
function rampen(){const hoch=(RP.CFG||{}).rampe||58,hb={};for(const id in TB.ramps){const{path:P,crest:cr}=TB.ramps[id],top=hoch,Lg=P.len,end=20;
 hb[id]=HO[id]=s=>s<cr?top*sst(-cr*.12,cr*1.02,s)-top*sst(-cr*.12,cr*1.02,0)*(1-s/cr):mix(top,end,Math.pow((s-cr)/(Lg-cr),.8))}
 // CFG.gemein: Ab diesem Punkt laufen beide Rampen auf derselben Bahn zurück, also mit derselben Höhe und nur einmal gezeichnet
 const ge=(RP.CFG||{}).gemein;let ab=1e9;if(ge){const a=TB.ramps.A.path.len,b=TB.ramps.B.path.len,sb=RP.sNear(TB.ramps.B.path,...ge);ab=a-b+sb;HO.A=s=>{const u=sst(ab-90,ab,s);return u?mix(hb.A(s),hb.B(Math.max(sb-90,s-a+b)),u):hb.A(s)}}
 for(const id in TB.ramps){const r=TB.ramps[id],P=r.path,cr=r.crest,Lg=P.len;
 const n=Math.round(Lg/4),pt=(i,dy=0)=>{const s=i/n*Lg,p=RP.at(P,s);return[p[0],HO[id](s)+dy,p[1]]},bis=Math.round(cr/Lg*n)+(((RP.CFG||{}).glas||{})[id]??10),all=Array.from({length:n+1},(_,i)=>pt(i));
 const bahn=all.slice(0,bis+1),w=14.5,wh=14;
 const wanne=[];for(let j=0;j<=14;j++){const a=-PI/2*1.0+PI*j/14;wanne.push([w*Math.cos(a+PI/2),wh*(1-Math.sin(a+PI/2))+1])}wanne.reverse();
 const gl=B3.glas((TH.rampe||{})[id]||'#36d6cf',.6,{side:T.DoubleSide,rand:.5,envMapIntensity:.9,emissive:col((TH.rampe||{})[id]||'#36d6cf'),emissiveIntensity:.42});
 rein(gl,zug(bahn,[[w,wh+2],[w,4],[w*.72,1.2],[w*.3,.3],[-w*.3,.3],[-w*.72,1.2],[-w,4],[-w,wh+2]]));
 for(const k of[-1,1])rein(M.kante,rohr(zug(bahn,[[k*w,wh+2.6]]).attributes.position.array.reduce((o,v,i)=>{i%3?o[o.length-1].push(v):o.push([v]);return o},[]),1.7,8),(TH.rampe||{})[id]||'#36d6cf');
 // Einfahrt: Chromklappe und Bogen
 const e=RP.at(P,2),an=Math.atan2(e[2],-e[3]);const bg=[];for(let j=0;j<=16;j++){const a=PI*j/16;bg.push([Math.cos(a)*(w+4),4+Math.sin(a)*32,0])}
 const bo=rohr(bg,2.4,10);at(bo,r.mx,0,r.my-8,0,-an,0);rein(M.gold,bo);
 { // Rückweg als Drahtbahn: vier Drähte und Bügel
  const lauf=all.slice(bis-1,id==='A'&&ab<Lg?Math.round(ab/Lg*n)+2:undefined);for(const[a,b]of[[8,2.2],[-8,2.2]])rein(M.chrom,rohr(zug(lauf,[[a,b]]).attributes.position.array.reduce((o,v,i)=>{i%3?o[o.length-1].push(v):o.push([v]);return o},[]),1.7,8));
  for(let i=8;i<lauf.length;i+=17){const c=[];for(let j=0;j<=10;j++){const a=PI+PI*j/10;c.push([8*Math.cos(a),2.2+4*Math.sin(a)])}const q=[lauf[i-1],lauf[i],lauf[i+1]||lauf[i]],l=hyp(q[2][0]-q[0][0],q[2][2]-q[0][2])||1,tx=(q[2][0]-q[0][0])/l,tz=(q[2][2]-q[0][2])/l;rein(M.chrom,rohr(c.map(v=>[q[1][0]+tz*v[0],q[1][1]+v[1],q[1][2]-tx*v[0]]),1,6))}}
 // Stützen
 const st=[.34,.56,.78,.95];for(const u of st){const i=Math.round(u*n),q=all[i];if(q[1]<14)continue;rein(M.chrom,at(new T.CylinderGeometry(1.5,1.5,q[1],10),q[0]+(id==='A'?10:-10),q[1]/2,q[2]))}}}

// Tafeln: Lampeneinsätze, die an sind, liegen als leuchtende Folie auf dem Druck
const EIN=[];
function einsaetze(){const f=(kind,i,x,z,w,h,mal,licht0,r)=>{const s=schild(w,h,(g)=>{g.translate(w/2,h/2);mal(g)},5),m=new T.MeshBasicMaterial({map:s.t,transparent:true,opacity:0,depthWrite:false,toneMapped:false}),q=new T.Mesh(new T.PlaneGeometry(w,h),m);q.rotation.x=-PI/2;q.position.set(x,.35,z);q.renderOrder=1;scene.add(q);EIN.push({kind,i,x,z,m,q,c:licht0,r})};
 const I=D.insert;for(const[id,x,y,rot,c]of B3.PFEILE)f('shot',id,x,y,42,46,g=>I(g,'arrow',0,0,c,true,{rot,s:.8}),c,32);
 B3.PERLEN.forEach(([x,y],i)=>f('ride',i,x,y,44,44,g=>{I(g,'dot',0,0,D.P.rideCols[i],true,{r:14});D.icon(g,i,0,0,'#fff')},D.P.rideCols[i],34));
 for(let i=2;i<=6;i++)f('x',i,148+(i-2)*20,B3.XZ,24,24,g=>{I(g,'dot',0,0,D.C.gold,true,{r:7.5});D.label(g,i+'x',0,.5,{size:8,col:'#5a2e0c',lw:0,sp:0})},D.C.gold,14);
 f('saver',0,188,HT-134,34,34,g=>I(g,'dot',0,0,'#7ee081',true,{r:11}),'#7ee081',24);for(const k of[0,1])f('kick',k,k?350:26,HT-208,26,26,g=>I(g,'dot',0,0,D.C.red,true,{r:8}),D.C.red,20);
 TB.lanes.forEach((l,i)=>f('lane',i,l.x,l.y+26,24,24,g=>I(g,'dot',0,0,D.C.gold,true,{r:7}),D.C.gold,18))}

// ---------- Kugel: Chrom, in dem sich die Platte unter ihr mitbewegt ----------
// Wo ein Aufbau vor der Kugel steht, scheint sie hindurch: gezeichnet wird nur, was hinter etwas anderem liegt. depthFunc 6 ist GreaterDepth, der Name fehlt in unserer three-Datei
const durchM=new T.ShaderMaterial({transparent:true,depthWrite:false,depthFunc:6,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8,
 vertexShader:'varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 n;void main(){vec3 m=normalize(n);float h=.62+.38*m.y,g=pow(max(dot(m,normalize(vec3(-.35,.6,.72))),0.),24.),r=1.-m.z;gl_FragColor=vec4(vec3(.78,.88,1.)*h+g,.5+.35*r*r+.3*g);}'});
const BV=R*1.2; // Kugel etwas größer als in der Physik, damit sie immer gut zu sehen ist
function kugel(){const u={uP:{value:new T.Vector3()},uPl:{value:null}},m=std({color:0xf4f7fa,metalness:1,roughness:.2,envMapIntensity:1.15});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWn,vWp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;vWn=normalize(mat3(modelMatrix)*normal);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWn,vWp;uniform vec3 uP;uniform sampler2D uPl;').replace('#include <opaque_fragment>',`vec3 rr=reflect(normalize(vWp-cameraPosition),normalize(vWn));
   {float dn=smoothstep(.02,-.25,rr.y);vec2 h=vWp.xz+rr.xz*(vWp.y/max(.08,-rr.y));vec2 hu=(h-vec2(0.,${Y0}.))/vec2(${W}.,${HT-Y0}.);vec3 bo=texture2D(uPl,clamp(hu,0.,1.),2.).rgb*1.25+vec3(.02,.05,.06);float far=smoothstep(260.,40.,length(h-vWp.xz));outgoingLight=mix(outgoingLight,bo*far*.8+outgoingLight*.35,dn*.7);float ob=dot(normalize(vWn),normalize(vec3(-.35,.8,-.1)));outgoingLight+=vec3(.50,.54,.58)*pow(smoothstep(-.35,1.,ob),1.7)+vec3(.05,.07,.08);outgoingLight+=vec3(1.3)*smoothstep(.955,.985,ob);}
   #include <opaque_fragment>`)};
 const q=B3.netz(new T.SphereGeometry(BV,32,24),m,{nimm:false});q.visible=false;q.userData.u=u;const d=new T.Mesh(q.geometry,durchM);d.renderOrder=9;q.add(d);q.userData.durch=d;return q}

// ---------- Abschuss ----------
let feder,knauf,mess;
function abschuss(){const P=[];for(let i=0;i<=150;i++){const a=i/150*TAU*10;P.push([6.2*Math.cos(a),i/150,6.2*Math.sin(a)])}
 const g=rohr(P.map(p=>[p[0],p[2],p[1]*60]),1.1,6);feder=B3.netz(g,M.chrom);feder.position.set(TB.plunger.x,9,0);
 knauf=B3.netz(at(dreh([[0,5],[5,4.6],[8,2.6],[8.6,0],[8,-2],[0,-3]],24),0,0,0,PI/2),M.gummi);
 mess=schild(12,120,()=>{},4);mess.m=new T.Mesh(new T.PlaneGeometry(12,120),new T.MeshBasicMaterial({map:mess.t,transparent:true,toneMapped:false,depthWrite:false}));mess.m.rotation.x=-PI/2;mess.m.position.set(TB.plunger.x,24,HT-142);mess.m.renderOrder=5;scene.add(mess.m)}
// Hinweis auf der Schürze
let hin,hinK='';
function hinweis(){hin=schild(236,38,()=>{},5);const m=new T.Mesh(new T.PlaneGeometry(236,38),new T.MeshBasicMaterial({map:hin.t,transparent:true,toneMapped:false,depthWrite:false}));m.rotation.x=-PI/2;m.position.set(188,26,HT-20);m.renderOrder=2;scene.add(m);hin.m=m}
const HTX=()=>{const G=RP.G,k=RP.kbd;if(RP.tour)return[k?'Taste drücken zum Spielen':'Tippen zum Spielen',''];const w=B3.wink&&B3.wink(G);if(w)return[w,''];if(G.state==='plunge')return G.pull?[k?'Pfeil hoch nimmt Kraft weg':'Runter ist stärker, hoch sanfter',k?'Esc bricht ab':'Ganz zurück bricht ab']:[k?'Leertaste halten':'Tippen und halten','Kurz ist sanft, lang ist stark'];
 if(G.state==='play'&&G.ball===1&&S.time<9&&!k)return['Links tippen      Rechts tippen',''];return['','']};
function hinUpd(){const[a,b]=HTX(),k=a+b;if(k===hinK)return;hinK=k;hin.mal((g,w,h)=>{g.textAlign='center';g.textBaseline='middle';const f=(t,y,s,c)=>{g.font='800 '+s+'px Spielschrift,serif';while(g.measureText(t).width>w-8&&s>7){s-=.5;g.font='800 '+s+'px Spielschrift,serif'}g.fillStyle='rgba(0,16,24,.75)';g.fillText(t,w/2,y+1);g.fillStyle=c;g.fillText(t,w/2,y)};if(b){f(a,11,16,'#fff3d2');f(b,28,12.5,'#ffd98a')}else f(a,18,17,'#ffe3a0')})}
// Punkte, die aufsteigen
const POP=Array.from({length:6},()=>{const s=schild(110,30,()=>{},4),m=new T.Mesh(new T.PlaneGeometry(110,30),new T.MeshBasicMaterial({map:s.t,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));m.renderOrder=9;m.visible=false;scene.add(m);return{s,m,t:9}});let popI=0;

// ---------- Lichtspiel: Grundlicht und Einsätze reagieren auf das Spiel ----------
let show=null;const giZ=new T.Vector3(1,1,1);B3.dunkel=0;
B3.show=(art,d=1.2)=>{show={art,d,t:0}};
// Stimmung: Farbe und Helligkeit des ganzen Tisches folgen dem, was gerade passiert. Je Tisch überschreibbar (B.stimmung).
const zielF=new T.Color(),warm=col(TH.gi),AN={h:1};
B3.farben=TH.fest||['#ffb14a','#ff5f8f','#4fd8ff'];
B3.stimmung=G=>{const u=B3.uhr||0;
 if(G.tilt)return['#5a6a88',.25,.45];if(G.cup)return['#ffd27a',.6,.5];if(G.state==='bonus')return['#ffc078',.7,.7];
 if(G.mb){const f=B3.farben,k=Math.floor(u*2.2)%f.length;return[f[k],1.9+.4*Math.sin(u*13.8),.42]}
 if(G.lock)return[TH.wach||'#ff6a4a',1.5+.6*Math.sin(u*4.2),.34];
 if(G.mode)return[RP.druck.P.rideCols[G.mode.i],1.6,.55];return[TH.gi,1.25,.8]};
function stimmen(dt){const[c,g,h]=B3.stimmung(RP.G),s=Math.min(1,dt*6);zielF.copy(fc(c));if(c!==TH.gi)zielF.lerp(warm,.12);AN.g=mix(AN.g??g,g,s);AN.h=mix(AN.h,h,s);const f=giU.uGc.value,k=TH.giI*AN.g;f.r=mix(f.r,zielF.r*k,s);f.g=mix(f.g,zielF.g*k,s);f.b=mix(f.b,zielF.b*k,s);
 const q=AN.h*(1-.5*B3.dunkel);key.intensity=TH.keyI*q;hemi.intensity=TH.hemi*q;scene.environmentIntensity=TH.env*(.35+.65*q);B3.hell=q}
function lichtspiel(dt){stimmen(dt);let a=1,b=1,c=1;if(show){show.t+=dt;const u=show.t/show.d;if(u>=1)show=null;else{const e=1-u;if(show.art==='blitz'){const q=.5+.5*Math.cos(show.t*15);a=b=c=mix(1,.5+.9*q,e)}else if(show.art==='hoch'){const w=o=>mix(1,.3+1.6*Math.exp(-Math.pow((((show.t*1.5-o)%1+1)%1-.5)*4,2)),Math.min(1,e*2.5));a=w(0);b=w(.28);c=w(.56)}}}
 const k=1-B3.dunkel,s=Math.min(1,dt*22);B3.gi.lerp(giZ.set(a*k,b*k,c*k),s);M.birne.emissiveIntensity=.35+1.15*(B3.gi.x+B3.gi.y+B3.gi.z)/3}
// Welle über alle Einsätze, 0 bis 1
const welle=(z,x)=>{if(!show)return 0;const u=show.t/show.d,f=Math.min(1,(1-u)*3);if(show.art==='blitz')return f*(.5+.5*Math.cos(show.t*15+((x+z)|0)%2*PI));const p=((show.t*1.5+z/HT)%1+1)%1;return f*Math.exp(-Math.pow((p-.5)*7,2))};

// Lauflicht an den Rampenkanten: einladend, wenn die Rampe zählt, schnell hinter der Kugel her
const LAUF={};function lauflicht(dt){const G=RP.G;for(const id in TB.ramps){const r=TB.ramps[id],q=LAUF[id]=LAUF[id]||{p:0,v:0,a:0},fahrt=S.balls.some(b=>b.st==='ride'&&b.ramp===r&&!b.alt),lit=B3.rampe?B3.rampe(id):S.time<G.inT[id==='A'?1:0]||!!G.mb;
  q.v=fahrt?520:lit?170:0;q.a=mix(q.a,fahrt?1:lit?.6:0,Math.min(1,dt*6));q.p+=dt*q.v;if(q.a<.03)continue;const c=(TH.rampe||{})[id]||'#36d6cf',L=r.crest,n=4;
  for(let i=0;i<n;i++){const s=(q.p+i*L/n)%L,e=Math.min(1,s/20,(L-s)/20)*q.a;for(let k=0;k<3;k++){const t=s-k*9;if(t<2)continue;const p=RP.at(r.path,t),l=hyp(p[2],p[3])||1;for(const w of[-14.5,14.5])licht(c,p[0]-p[3]/l*w,HO[id](t)+17,p[1]+p[2]/l*w,9-k*1.8,e*(.75-k*.22))}}}}

// ---------- Kamera ----------
// TH.blick: Neigung und Öffnung der Kamera je Tisch, [quer, hochkant]
const BLICK=TH.blick||[[.5,22],[.5,22]];let NEIG=.5;const kam=new T.PerspectiveCamera(22,1,200,6000);qB.setFromEuler(new T.Euler(-PI/2+NEIG,0,0));
B3.ansicht=(/ansicht=(\w+)/.exec(location.search)||[])[1]||'ganz';
const cam=RP.cam;let vh=800,breit=0,hoehe=0,dpr=1;const maxY=0,UNT=HT-3,HI=Y0-25,OBEN=36,MX0=191,BR=211;
// Der ganze Tisch passt immer ins Bild: unten stößt er an den Rand, oben an die Kopfleiste. Auf hohen Bildschirmen schaut die Kamera steiler, dann füllt er sie auch in der Höhe
function sicht(w,h){breit=w;hoehe=h;kam.aspect=w/h;const[ng,fv]=BLICK[w/h<.68?1:0];kam.fov=fv;const v=new T.Vector3(),pr=(x,y,z)=>v.set(x,y,z).project(kam);
 const setz=(d,z=0)=>{kam.position.set(MX0,d*Math.cos(NEIG),d*Math.sin(NEIG)+z);kam.rotation.set(-PI/2+NEIG,0,0);kam.updateProjectionMatrix();kam.updateMatrixWorld()};
 // Unterkante der Platte an den unteren Bildrand schieben
 let rand=UNT;const unten=d=>{let a=-900,b=900;for(let i=0;i<30;i++){const z=(a+b)/2;setz(d,z);const q=pr(MX0,0,rand);if(q.y<-1||q.z>1)a=z;else b=z}};
 const oben=()=>Math.max(pr(MX0,OBEN,HI).y,-1);
 const passt=()=>{let lo=300,hi=6000;for(let i=0;i<26;i++){const d=(lo+hi)/2;unten(d);if(pr(MX0+BR,20,(HT+Y0)/2).x<1&&pr(397,0,HT-30).x<1&&oben()<1)hi=d;else lo=d}unten(hi);return 1-oben()};
 for(NEIG=ng;passt()>.012&&NEIG>.24;)NEIG-=.02;
 vh=HT;
 // Haltungen der Kamera: Blickpunkt auf der Platte c, sichtbare Höhe dort g, Neigung n, Öffnung f, dazu der Spielraum zur Seite x. So lässt sich zwischen allen ohne Sprung überblenden
 const hoch=w/h<.68,K=kam.userData={},halt=(x=0)=>({c:kam.position.z-kam.position.y*Math.tan(NEIG),g:2*kam.position.y/Math.cos(NEIG)*Math.tan(kam.fov*PI/360),n:NEIG,f:kam.fov,x});
 const seite=(rand,z)=>{let x=0;while(x<150&&pr(rand-x,20,z).x>1)x+=2;return x},mitteZ=(HT+Y0)/2+120;
 K.ganz=halt();
 // Ansicht nah: gleiche Neigung, näher dran. Am PC stehen auf der Schürze keine Hinweise zum Tippen, dort endet das Bild gleich unter den Flippern
 {const d=kam.position.y/Math.cos(NEIG)/(hoch?1.34:1.5);rand=RP.wide?HT-40:UNT;unten(d);const zu=kam.position.z;K.nah=halt(seite(MX0+BR,mitteZ));let a=zu-1500,b=zu;for(let i=0;i<30;i++){const m=(a+b)/2;kam.position.z=m;kam.updateMatrixWorld();if(pr(MX0,OBEN,HI).y<1)a=m;else b=m}kam.position.z=Math.min(a,zu);K.oben=halt(K.nah.x)}
 // Ansicht flach: Blick wie am echten Automaten. Am Handy so steil, dass der Tisch oben bis an die Kopfleiste reicht
 const flach=(zoom,r)=>{NEIG=hoch?.84:.94;kam.fov=hoch?42:38;rand=UNT;passt();const e=kam.position.y/Math.cos(NEIG)/zoom;rand=r;unten(e);while(!RP.wide&&oben()<.98&&NEIG>.6){NEIG-=.01;unten(e)}};
 flach(hoch?1.5:RP.wide?1.25:1.42,RP.wide?HT-50:UNT);K.flach=halt(seite(MX0+BR,mitteZ));
 // Abschuss: in jeder Ansicht flach am Tisch, die Abschussbahn ganz im Bild. Danach schwenkt die Kamera in die gewählte Ansicht
 flach(RP.wide?1:1.22,UNT);K.start=halt(seite(402,HT-24));
 // Am PC, wo der Tisch in seiner Welt steht (B.welt): Kamera tief und nah, das Spielfeld reicht vorne von Rand zu Rand. Oben gibt es eine zweite Haltung, die Kamera fährt mit der Kugel hin und her
 // Auf dem Tablet quer füllt die Welt nur die Seiten, die Kamera bleibt wie am Handy
 const breitwand=RP.wide&&B3.welt,quer=B3.welt&&w/h>.95;if(quer&&!B3.weltDa){B3.weltDa=true;B3.weltG=B3.welt()}if(B3.weltG)B3.weltG.visible=!!quer;if(breitwand){
  const fuell=(n,f,teil,z,r)=>{NEIG=n;kam.fov=f;rand=r;let lo=60,hi=3000;for(let i=0;i<30;i++){const d=(lo+hi)/2;unten(d);if(pr(MX0+BR+6,20,z).x>teil*Math.min(1,1.95/kam.aspect))lo=d;else hi=d}unten(hi);return halt()};
  K.flach=fuell(1.1,38,.97,700,HT-46);K.oben=K.nah=K.flach;K.hoch=fuell(.98,40,.82,215,385);K.dach=fuell(.78,40,.86,20,205);K.start=fuell(1.1,38,.97,735,UNT);K.viel=fuell(1.04,40,.86,700,HT-62)}
 fahrt.neu=true}
// Das Bild folgt der Kugel nur in der oberen Tischhälfte. Unten steht es still, damit man in Ruhe zielen kann. Bei mehreren Kugeln und im Becherspiel geht es auf den ganzen Tisch zurück
const fahrt={k:0,vk:0,u:1,vu:0,x:0,vx:0,q:1,vq:0,o:0,vo:0,neu:true};
function kamera(dt){const G=RP.G,K=kam.userData,P={},a=B3.ansicht;cam.y=0;RP.tour=null;if(cam.shake>0){cam.sx=(Math.random()-.5)*cam.shake;cam.sy=(Math.random()-.5)*cam.shake;cam.shake=Math.max(0,cam.shake-dt*30)}else cam.sx=cam.sy=0;
 const im=S.balls.filter(b=>b.st!=='lost'),b=im[0],start=G.state==='plunge'?1:0,nah=a!=='ganz'&&!G.mb&&!G.cup&&im.length<2&&G.state!=='over'?1:0;let zu=1,zx=0;
 const weit=K.hoch&&a==='flach';if(b&&b.st!=='plunger'){zu=b.ob||b.alt?0:weit?sst(170,400,b.y):sst(120,420,b.y);zx=cl((b.x-188)/150,-1,1)}
 if(fahrt.neu){fahrt.neu=false;Object.assign(fahrt,{k:nah,vk:0,u:zu,vu:0,x:zx,vx:0,q:start,vq:0})}
 const feder=(w,v,ziel,s)=>{const n=Math.max(1,Math.ceil(dt/.008)),h=dt/n;for(let i=0;i<n;i++){fahrt[v]+=((ziel-fahrt[w])*s*s-2*s*fahrt[v])*h;fahrt[w]+=fahrt[v]*h}};feder('k','vk',nah,3.4);feder('u','vu',zu,weit?6.5:9);feder('x','vx',zx,3.2);feder('q','vq',start,4.2);feder('o','vo',weit&&b&&b.st!=='plunger'?(b.ob||b.alt||b.y<40?1:0):0,4.5);const hoch=weit?{}:K.oben;if(weit)for(const i in K.hoch)hoch[i]=mix(K.hoch[i],K.dach[i],cl(fahrt.o,0,1));
 const u=cl(fahrt.u,0,1),q=cl(fahrt.q,0,1),unten=a==='flach'?K.flach:K.nah;for(const i in K.ganz)P[i]=mix(mix((weit?K.viel:K.ganz)[i],mix(hoch[i],unten[i],u),fahrt.k),K.start[i],q);
 const d=P.g/2/Math.tan(P.f*PI/360);if(kam.fov!==P.f){kam.fov=P.f;kam.updateProjectionMatrix()}B3.flach=cl((P.n-.6)/.5,0,1);kam.rotation.set(-PI/2+P.n,0,0);qB.setFromEuler(kam.rotation);
 kam.position.set(MX0+P.x*mix(cl(fahrt.x,-1,1),1,q)+cam.sx,d*Math.cos(P.n),P.c+d*Math.sin(P.n)+cam.sy);
 key.target.position.set(W/2,0,(HT+Y0)/2);key.position.set(W/2-260,640,(HT+Y0)/2-300);const s=key.shadow.camera;if(!s._v){s._v=1;s.left=-300;s.right=300;s.top=470-Y0/2;s.bottom=-470+Y0/2;s.near=100;s.far=1500;s.updateProjectionMatrix()}}
B3.ansichtSetzen=a=>{B3.ansicht=a;if(breit)sicht(breit,hoehe)};
B3.kam=kam;

// ---------- Effekte ----------
const funk=[],flut=[],blitze=[],blitz=B3.blitz=(c,x,z,r,a,d)=>{if(blitze.length<8)blitze.push({c,x,z,r,a,d,t:0})};let uhr=0;
RP.fx=(n,a,b,c)=>{if(RP.klangFx)RP.klangFx(n);if(n==='firework')B3.show('blitz',.9);else if(n==='modeStart'||n==='rideOn')B3.show('hoch',2.6);else if(n==='rampIn')B3.show('hoch',.8);
 if(n==='spark'||n==='splash')blitz('#ffe0a0',a,b,120,1.6,.3);else if(n==='firework')blitz('#ffd76a',a,b,240,2,.6);else if(n==='sling'){const s=TB.slings[a];blitz('#ffb45a',(s.ax+s.bx)/2,(s.ay+s.by)/2,130,1.8,.28)}else if(n==='rampIn'){const r=TB.ramps[a];blitz((TH.rampe||{})[a]||'#36d6cf',r.mx,r.my-20,170,2,.6)}
 const F=(o)=>funk.length<150&&funk.push(Object.assign({t:0,g:420},o));
 if(n==='spark')for(let i=0;i<10;i++){const w=Math.random()*TAU,v=60+Math.random()*190;F({x:a,y:14,z:b,vx:v*Math.cos(w),vz:v*Math.sin(w),vy:80+Math.random()*130,d:.4+Math.random()*.3,c:['#fff6d8','#ffd23f','#ff8f7a'][i%3],r:3.4})}
 else if(n==='firework'){const f=['#ffd23f','#ff7fc0','#6fd8ff','#8dffb0','#ffffff'][Math.random()*5|0];flut.push({x:a,z:b,r:170,c:f,t:0,d:.7,a:.5});for(let i=0;i<26;i++){const w=i*TAU/26,v=120+Math.random()*110;F({x:a,y:46,z:b,vx:v*Math.cos(w),vz:v*Math.sin(w),vy:60+Math.random()*90,d:.9+Math.random()*.5,c:f,r:4.6,g:170,zz:1.6})}}
 else if(n==='splash')for(let i=0;i<14;i++){const w=Math.random()*TAU,v=30+Math.random()*110;F({x:a,y:8,z:b,vx:v*Math.cos(w),vz:v*Math.sin(w),vy:120+Math.random()*170,d:.55+Math.random()*.35,c:'#bff4ff',r:3})}
 else if(n==='pop'){if(!c)return;const p=POP[popI++%POP.length];p.t=0;p.x=a;p.z=b;p.m.visible=true;p.s.mal((g,w,h)=>{g.font='800 21px Spielschrift,serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.strokeStyle='rgba(40,8,30,.92)';g.lineWidth=5;g.strokeText(c,w/2,h/2);g.fillStyle='#ffdf7a';g.fillText(c,w/2,h/2)})}
 else if(n==='shake')cam.shake=Math.max(cam.shake,a*.8);
 else if(n==='sling'){const q=HA[a],s=TB.slings[a];if(q)q.t=1;if(s)flut.push({x:(s.ax+s.bx)/2,z:(s.ay+s.by)/2,r:80,c:'#ffd98a',t:0,d:.35,a:.7})}
 else if(n==='rideOn'){const q=[[TB.bumpC.x,TB.bumpC.y],[RP.X(88),420],[TB.wheel.x,TB.wheel.y],[RP.X(40),600]][a];for(let i=0;i<5;i++)setTimeout(()=>RP.fx('firework',q[0]+(Math.random()-.5)*120,q[1]+(Math.random()-.5)*120),i*180)}
 if(RP.fxHook)RP.fxHook(n,a,b,c)};

// ---------- Aufbau und Größe ----------
let gebaut=false,klein=false,sz='';
const GU=[[2048,2],[1024,1.6],[1024,1.25],[0,1]];
function gueteSetzen(){const[m]=GU[guete];ren.shadowMap.enabled=m>0;key.castShadow=m>0;spiegel.visible=guete<2;platteM.opacity=guete<2?.86:1;if(m){key.shadow.mapSize.set(m,m);if(key.shadow.map){key.shadow.map.dispose();key.shadow.map=null}}scene.traverse(o=>{if(o.material)o.material.needsUpdate=true})}
function groesse(){const w=breit,h=hoehe,p=Math.min(dpr,GU[guete][1]),k=w+'x'+h+'x'+p;if(k===sz)return;sz=k;ren.setPixelRatio(p);ren.setSize(w,h,false)}
RP.prerender=(w,h,d)=>{D.merk(w,h,d);sicht(w,h);dpr=d;if(!cvs.parentNode){const c=document.getElementById('cv');c.parentNode.insertBefore(cvs,c);c.style.display='none'}
 druck();if(!gebaut){gebaut=true;belicht(platteM,2.6);B3.schlDruck();rampen();waende();schleudern();birnen();if(B3.tisch)B3.tisch(B3);bauPlatte();backen(true);kasten();backen(false);lichtkarte();flipperBau();zieleBau();einsaetze();abschuss();hinweis();for(let i=0;i<4;i++)baelle.push(kugel());baelle.forEach(b=>b.userData.u.uPl.value=platteT);gueteSetzen()}
 hinK='';groesse();cam.y=Math.min(cam.y,maxY)};
RP.view=()=>({w:breit,h:hoehe,vh:HT});
// Höhe der Kugel über der Platte
// Weiche der Rampe zur Zwischenebene: vom Scheitel hinauf auf deren Boden
B3.hoeheAlt=(r,s)=>r.alt.z?RP.hoehe(r.alt,s):mix(HO[r.id](r.divAt),OB.h+7,cl(s/r.alt.len,0,1));
function kugelY(b,x,z){if(b.st==='ride'&&b.path&&b.path.z)return RP.hoehe(b.path,b.s)+R+1;if(b.fall&&b.path)return mix(OB.h-4,(RP.CFG||{}).fall||40,(b.s/b.path.len)**2);if(b.ob)return b.st==='held'?OB.h-(OB.loch.zu?-R:5):OB.h+R+(b.oh||0);if(OB&&b.st==='ride'&&b.alt&&b.ramp)return B3.hoeheAlt(b.ramp,b.s)+R+1;if(b.st==='ride'&&b.ramp&&!b.alt&&HO[b.ramp.id])return HO[b.ramp.id](cl(b.s,0,b.path.len))+R+1;if(b.st==='held')return-2;return R}

// ---------- Tempo ----------
let mt=0,mn=0,ruhe=0;
function messen(dt){if(FEST||document.hidden||dt<=0||dt>=.05&&mn===0)return;mt+=dt;mn++;if(mn<90)return;const f=mt/mn;mt=mn=0;if(++ruhe<2)return;if(f>.03&&guete>2&&B3.weltDeko)B3.weltDeko.visible=false;if(f>.0225&&guete<3){guete++;ruhe=0;gueteSetzen();sz='';groesse()}}
B3.zahl=()=>lampen.count;
B3.info=()=>({guete,calls:ren.info.render.calls,tri:ren.info.render.triangles});

// ---------- Ein Bild ----------
let vorlauf=typeof Lade!=='undefined'; // erst nach dem Aufwärmen wird ganz gezeichnet
RP.draw=(g0,alpha,dt)=>{if(!gebaut)return;const G=RP.G;uhr+=dt;B3.uhr=uhr;ln=0;messen(dt);kamera(dt);
 // Lampen
 lichtspiel(dt);for(const e of EIN){const l=Math.max(B3.lit(e.kind,e.i),welle(e.z,e.x));e.m.opacity=l;e.q.visible=l>.01;if(l>.05){licht(e.c,e.x,.8,e.z,e.r*1.25,l*.5,true)}}
 // Flipper
 TB.flips.forEach((f,i)=>{flips[i].rotation.y=-(f.pa+(f.a-f.pa)*alpha)});
 // Fallziele
 TB.drops.forEach((d,i)=>{const q=drops[i],z=d.up?B3.schalen?0:11:B3.schalen?-34:-13;q.position.y+=(z-q.position.y)*Math.min(1,dt*(d.up?9:26))});
 // Schleudergummi schlägt aus
 for(const q of HA){if(q.t<=0&&!q.an)continue;q.an=q.t>0;B3.schlM[q.k].emissiveIntensity=.3*B3.gi.x+Math.max(0,q.t)*1.2;const a=q.q.geometry.attributes.position,s=TB.slings[q.k],dx=s.bx-s.ax,dz=s.by-s.ay,L=dx*dx+dz*dz,l=Math.sqrt(L),nx=(q.k?-1:1)*Math.abs(dz)/l,nz=-Math.abs(dx)/l,k=Math.max(0,q.t);for(let i=0;i<a.count;i++){const x=q.P0[i*3],z=q.P0[i*3+2],u=((x-s.ax)*dx+(z-s.ay)*dz)/L,ab=Math.abs((x-s.ax)*nx+(z-s.ay)*nz),v=u>0&&u<1&&ab<9?Math.sin(u*PI)*8*Math.sin(k*PI):0;a.setXYZ(i,x+nx*v,q.P0[i*3+1],z+nz*v)}a.needsUpdate=true;q.t-=dt*6}
 // Abschuss
 const pl=TB.plunger,pull=G.pull||0,kz=pl.y+R+6+pull*26;knauf.position.set(pl.x,10,kz);feder.position.z=kz+3;feder.scale.z=Math.max(.2,(HT+12-kz)/60);
 {const an=G.state==='plunge';mess.m.visible=an;if(an)mess.mal((g,w,h)=>{const y0=h-3,H1=h-8;g.fillStyle='rgba(2,16,24,.82)';g.beginPath();g.roundRect(1,1,w-2,h-2,5);g.fill();if(G.aim){const ay=y0-H1*G.aim,ah=H1*RP.AIMW;g.fillStyle='rgba(255,215,110,'+(.65+.3*Math.sin(uhr*6))+')';g.fillRect(2,ay-ah,w-4,ah*2)}
   if(pull>0){const r=g.createLinearGradient(0,y0,0,y0-H1);r.addColorStop(0,'#57e0b8');r.addColorStop(.6,'#ffd34d');r.addColorStop(1,'#ff6a4a');g.fillStyle=r;g.beginPath();g.roundRect(3.5,y0-H1*pull,w-7,H1*pull,2.5);g.fill()}})}
 hinUpd();
 lauflicht(dt);for(let i=blitze.length-1;i>=0;i--){const q=blitze[i];q.t+=dt;if(q.t>=q.d){blitze.splice(i,1);continue}const e=1-q.t/q.d;B3.strahl(q.c,q.x,34,q.z,q.r,q.a*e*e)}
 // Kugeln
 let bi=0;for(const b of S.balls){if(b.st==='lost'||bi>=baelle.length)continue;const x=b.px+(b.x-b.px)*alpha,z=b.py+(b.y-b.py)*alpha;if(b.hidden){licht('#8dffd0',x,14,z,24,.9);continue}const q=baelle[bi++],y=kugelY(b);q.userData.y=q.userData.b===b?mix(q.userData.y,y,b.st==='ride'?1:OB&&b.st==='free'&&!b.ob?Math.min(1,dt*11):.35):y;q.userData.b=b;q.visible=true;q.userData.durch.visible=(RP.wide||B3.ansicht==='flach')&&z<690&&(b.st==='free'||b.st==='ride');q.position.set(x,q.userData.y+BV-R,z);B3.strahl('#dcefff',x,q.userData.y+20,z,85,b.st==='plunger'?.3:1.1);licht('#dff6ff',x,b.st==='ride'?q.userData.y-R:b.ob?OB.h+1.6:1.2,z+1,30,.42,true);
  if(b.st==='free'){const sp=hyp(b.vx,b.vy);if(sp>750)for(let k=1;k<4;k++)licht('#bfeeff',x-b.vx*.006*k,R,z-b.vy*.006*k,11-k*2,.16)}}
 for(;bi<baelle.length;bi++)baelle[bi].visible=false;
 if(B3.bild)B3.bild(dt,G,alpha);
 // Lichtfluten und Funken
 for(let i=flut.length-1;i>=0;i--){const q=flut[i];q.t+=dt;if(q.t>=q.d){flut.splice(i,1);continue}licht(q.c,q.x,1,q.z,q.r,q.a*(1-q.t/q.d),true)}
 for(let i=funk.length-1;i>=0;i--){const p=funk[i];p.t+=dt;if(p.t>=p.d){funk.splice(i,1);continue}if(p.zz){const k=1-p.zz*dt;p.vx*=k;p.vz*=k}p.vy-=p.g*dt;p.x+=p.vx*dt;p.y=Math.max(2,p.y+p.vy*dt);p.z+=p.vz*dt;const a=1-p.t/p.d;licht(p.c,p.x,p.y,p.z,p.r*(.7+a),a)}
 for(const p of POP){if(!p.m.visible)continue;p.t+=dt;if(p.t>1){p.m.visible=false;continue}const s=p.t<.14?.5+p.t/.14*.6:1;p.m.position.set(cl(p.x,60,320),60+p.t*46,p.z-20);p.m.quaternion.copy(qB);p.m.scale.setScalar(s);p.m.material.opacity=1-sst(.65,1,p.t)}
 strahlenSetzen();lampen.count=ln;lampen.instanceMatrix.needsUpdate=true;if(lampen.instanceColor)lampen.instanceColor.needsUpdate=true;
 if(vorlauf)return;if(spaeter.length)nachbereiten();ren.render(scene,kam)};
// Beim Laden: die sichtbaren Teile des Tischs in kleinen Gruppen einmal zeichnen, damit die Grafikkarte sie kennt.
// Zwischen den Gruppen kommt das Ladebild dran, melde(0..1) zeigt den echten Fortschritt. Was erst später im Spiel auftaucht, kommt danach dran, ein Werkstoff je Bild
const zeichenbar=o=>o.isMesh||o.isPoints||o.isLine||o.isSprite,stoff=o=>(Array.isArray(o.material)?o.material[0]:o.material).uuid+(o.isInstancedMesh?'i':'')+(o.castShadow?'s':'');
const kennt=new Set(),spaeter=[];
// Nur die Teile aus G zeichnen; ein winziger Ausschnitt genügt, es geht nur ums Vorbereiten
function vorbereiten(G){const alt=[];scene.traverse(o=>{if(o.isLight||o===scene)return;alt.push([o,o.layers.mask]);if(zeichenbar(o))o.layers.mask=0});const an=[];for(const o of G){for(let q=o;q&&q!==scene;q=q.parent)if(!q.visible){q.visible=true;an.push(q)}o.layers.mask=1}
 const fc=G.map(o=>o.frustumCulled);G.forEach(o=>o.frustumCulled=false);const sch=ren.shadowMap.autoUpdate;ren.setScissor(0,0,8,8);ren.setScissorTest(true);
 try{ren.render(scene,kam)}finally{ren.setScissorTest(false);ren.shadowMap.autoUpdate=sch;G.forEach((o,i)=>o.frustumCulled=fc[i]);an.forEach(q=>q.visible=false);for(const[o,m]of alt)o.layers.mask=m}}
B3.aufwaermen=async melde=>{const A=[];scene.traverse(o=>{if(!zeichenbar(o))return;let v=true;for(let q=o;q;q=q.parent)v=v&&q.visible;const k=stoff(o);if(v){if(!kennt.has(k)){kennt.add(k);A.push(o)}}else spaeter.push(o)});
 // Die erste Gruppe bringt Schatten und Spiegelung mit und zählt deshalb extra
 const n=A.length+24;vorlauf=true;try{for(let i=0,g=4;i<A.length;){const t0=performance.now();vorbereiten(A.slice(i,i+g));ren.shadowMap.autoUpdate=false;i+=g;const t=performance.now()-t0;g=t>110?Math.max(1,g>>1):t<60?Math.min(24,g*2):g;melde((Math.min(i,A.length)+20)/n);
  await new Promise(r=>{let f=0;const h=()=>{if(!f){f=1;r()}};requestAnimationFrame(()=>setTimeout(h,0));setTimeout(h,120)})}}finally{ren.shadowMap.autoUpdate=true;vorlauf=false}};
function nachbereiten(){while(spaeter.length){const o=spaeter.pop(),k=stoff(o);if(kennt.has(k))continue;kennt.add(k);const a=ren.shadowMap.autoUpdate;ren.shadowMap.autoUpdate=false;vorbereiten([o]);ren.shadowMap.autoUpdate=a;return}}
})();
