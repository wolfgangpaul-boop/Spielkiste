// Weltkonzern (Beta): die Erdkugel für die Stufen ab „weiter raus“. Karten aus echtem Relief und Natural Earth (siehe README):
// welt.webp ganze Erde, mitte.webp Europa, nah.webp Mitteleuropa schärfer.
(()=>{
'use strict';
const T=THREE,G=Math.PI/180,mix=(a,b,k)=>a+(b-a)*k,kl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),glatt=k=>k*k*(3-2*k);
const sz=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.001,60);sz.background=new T.Color('#050a1e');
const ort=(lo,la,r=1,v=new T.Vector3())=>{const a=lo*G,b=la*G;return v.set(Math.cos(b)*Math.cos(a)*r,Math.sin(b)*r,-Math.cos(b)*Math.sin(a)*r)};
let HEIM=[11.57,48.13];
const leer=()=>{const c=document.createElement('canvas');c.width=c.height=4;return c};
const tex=(farbe,rep)=>{const t=new T.CanvasTexture(leer());t.flipY=false;t.anisotropy=8;if(farbe)t.colorSpace=T.SRGBColorSpace;if(rep)t.wrapS=1000;return t};
const TW=tex(1,1),TM=tex(1),TN=tex(1),TC=tex(0,1);let da=0,geholt=false;
const u={w:{value:TW},m:{value:TM},q:{value:TN},c:{value:TC},s:{value:new T.Vector3()},t:{value:0},zoom:{value:1},uP:{value:Array.from({length:6},()=>WK.vier())}};
function laden(){if(geholt)return;geholt=true;for(const[t,n]of[[TW,'welt'],[TM,'mitte'],[TN,'nah'],[TC,'wolken']]){const im=new Image();im.onload=()=>{t.dispose();t.image=im;t.needsUpdate=true;da++};im.onerror=()=>da++;im.src='../art/weltkonzern/'+n+'.webp?v=2'}}
const vs='varying vec3 p,v;void main(){p=position;vec4 w=modelMatrix*vec4(position,1.);v=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
const erde=new T.Mesh(new T.SphereGeometry(1,144,96),new T.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:`
varying vec3 p,v;uniform sampler2D w,m,q,c;uniform vec3 s;uniform float t,zoom;uniform vec4 uP[6];
void main(){vec3 n=normalize(p),V=normalize(v);vec2 o=vec2(atan(-n.z,n.x)*57.29578,asin(clamp(n.y,-1.,1.))*57.29578);
 vec2 k=vec2(o.x/360.+.5,.5-o.y/180.);vec2 k2=vec2(fract(k.x+.5),k.y);vec2 dx=dFdx(k),dy=dFdy(k),ex=dFdx(k2),ey=dFdy(k2);if(dot(dx,dx)>dot(ex,ex))dx=ex;if(dot(dy,dy)>dot(ey,ey))dy=ey;
 vec3 f=textureGrad(w,k,dx,dy).rgb;
 vec2 a=vec2((o.x+14.)/59.,(64.-o.y)/30.5);vec2 r=min(a,1.-a);vec2 ga=dx*vec2(360./59.,180./30.5),gb=dy*vec2(360./59.,180./30.5);f=mix(f,textureGrad(m,a,ga,gb).rgb,smoothstep(0.,.05,min(r.x,r.y)));
 a=vec2((o.x-2.5)/17.5,(57.-o.y)/13.5);r=min(a,1.-a);ga=dx*vec2(360./17.5,180./13.5);gb=dy*vec2(360./17.5,180./13.5);f=mix(f,textureGrad(q,a,ga,gb).rgb,smoothstep(0.,.07,min(r.x,r.y)));
 float me=smoothstep(.02,.12,f.b-f.r*1.15);f=mix(f,vec3(.74,.83,.9),smoothstep(76.,84.,abs(o.y)));
 // dieselbe Bildsprache wie unten: helle, ruhige Welt, das eigene Gebiet golden
 float l=dot(f,vec3(.3,.55,.15)),own=0.;for(int i=0;i<6;i++)if(uP[i].w>0.)own=max(own,1.-smoothstep(.82,1.,distance(n,uP[i].xyz)/uP[i].w+.12*(l-.2)));
 vec3 lr=mix(vec3(l),f,.45)*.8+vec3(.125,.165,.06),se=mix(f,vec3(.05,.33,.52),.5);f=mix(lr,se,me);f=mix(f,vec3(1.,.62,.07)*(.42+l*1.35),own*(1.-me)*.88);
 float tag=dot(n,s),d=smoothstep(-.14,.2,tag);
 float wo=smoothstep(.12,.9,textureGrad(c,k+vec2(t*.0005,0.),dx,dy).r)*zoom,ws=smoothstep(.12,.9,textureGrad(c,k+vec2(t*.0005+.0035,.002),dx,dy).r)*zoom;
 vec3 L=f*(.16+1.28*smoothstep(-.1,.95,tag))*(1.-.35*ws);
 vec3 h=normalize(s+V);float gz=pow(max(dot(n,h),0.),42.)*me;L+=vec3(1.,.9,.7)*gz*.4;
 L=mix(L,vec3(1.,.99,.97)*(.12+1.1*smoothstep(-.1,.8,tag)),wo*.86);
 vec3 N=dot(f,vec3(.33))*vec3(.09,.14,.34)+f*vec3(.02,.03,.07)+vec3(.004,.008,.024);N=mix(N,vec3(.05,.07,.15),wo*.5);
 vec3 e=mix(N,L,d);float rd=1.-max(dot(n,V),0.);e=mix(e,vec3(.36,.66,1.)*(.12+.95*smoothstep(-.25,.5,tag)),pow(rd,3.)*.75);
 gl_FragColor=vec4(e,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`}));sz.add(erde);
const luft=new T.Mesh(new T.SphereGeometry(1.2,64,48),new T.ShaderMaterial({uniforms:{s:u.s},side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:vs,fragmentShader:'varying vec3 p,v;uniform vec3 s;void main(){vec3 V=normalize(v),c=p+v;float b=length(cross(c,V));float x=clamp((1.2-b)/.2,0.,1.);float a=pow(x,4.)*.9+pow(x,14.)*.8;vec3 q=normalize(c-V*dot(c,V));float t=smoothstep(-.7,.7,dot(q,s));gl_FragColor=vec4(mix(vec3(.12,.3,1.),vec3(.3,.66,1.),x)*a*(.07+1.1*t),1.);\n#include <colorspace_fragment>\n}'}));sz.add(luft);
const li=new T.DirectionalLight(0xfff2d8,3.1),hl=new T.HemisphereLight(0xdfeaff,0x8d93a8,1.9);sz.add(li,li.target,hl);
// Punkte als kleine Quadrate zur Kamera
function punkte(L,o){const p=[],q=[],c=[],ix=[];L.forEach(([v,g,h],i)=>{for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){p.push(v.x,v.y,v.z);q.push(a,b,g);c.push(h)}const k=i*4;ix.push(k,k+1,k+2,k,k+2,k+3)});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('q',new T.Float32BufferAttribute(q,3));g.setAttribute('h',new T.Float32BufferAttribute(c,1));g.setIndex(ix);
 const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:!o.vorn,blending:T.AdditiveBlending,uniforms:{a:{value:1},s:u.s,g:{value:1}},vertexShader:'attribute vec3 q;attribute float h;varying vec2 u;varying float H;uniform float a,g;uniform vec3 s;void main(){u=q.xy;vec4 c=projectionMatrix*modelViewMatrix*vec4(position,1.);H=h;'+(o.stadt?'H*=smoothstep(.1,-.12,dot(normalize(position),s));':'')+'c.xy+=q.xy*q.z*g*vec2(1./a,1.)*c.w;gl_Position=c;}',fragmentShader:'varying vec2 u;varying float H;void main(){float d=length(u);if(H<.01)discard;float a=exp(-d*d*5.)*smoothstep(1.,.7,d);gl_FragColor=vec4('+o.f+'*H*a,1.);\n#include <colorspace_fragment>\n}'}));m.frustumCulled=false;m.renderOrder=o.vorn?6:1;sz.add(m);return m}
const st=[];for(let i=0;i<1100;i++){const a=Math.random()*6.283,z=Math.random()*2-1,r=Math.sqrt(1-z*z);st.push([new T.Vector3(r*Math.cos(a),z,r*Math.sin(a)).multiplyScalar(40),.0013+Math.random()**7*.006,.25+Math.random()*.75])}
const sterne=punkte(st,{f:'vec3(.8,.88,1.)'});let staedte=null;
function lichter(L){if(staedte)return;const o=[];for(const[,lo,la,e]of L){const g=Math.min(1,Math.sqrt(e/12000)),n=1+Math.round(g*6);for(let k=0;k<n;k++){const s=k?.4+g*2:0;o.push([ort(lo+(Math.random()-.5)*s*2,la+(Math.random()-.5)*s*1.4,1.0012),k?.0026:.0032+g*.005,k?.3:.3+g*.7])}}staedte=punkte(o,{stadt:1,f:'vec3(1.,.66,.28)'})}

// ---------- Stufe: Orte, Strecken, Wagen ----------
let stufe=null;
const HO=new T.Vector3(),A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),M=new T.Matrix4();
// Punkt auf dem Großkreis; hoch: Scheitel über dem Boden
const flug=(a,b,k,hoch,v)=>{ort(a[0],a[1],1,A);ort(b[0],b[1],1,B);const w=Math.acos(kl(A.dot(B),-1,1))||1e-6,s=Math.sin(w);v.copy(A).multiplyScalar(Math.sin((1-k)*w)/s).addScaledVector(B,Math.sin(k*w)/s).normalize();return v.multiplyScalar(1+.0006+hoch*4*k*(1-k))};
const NO=new T.Vector3(),steh=(o,v,vor,s,spur=0,neig=0,hub=0)=>{ // Gegenstand auf die Kugel stellen: y nach außen, x nach vorn. neig lehnt ihn nach Norden, damit man ihn von oben schräg sieht
 const y=C.copy(v).normalize();NO.set(0,1,0).addScaledVector(y,-y.y).normalize();const lift=NO.clone().copy(y);y.addScaledVector(NO,neig).normalize();const x=A.copy(vor).addScaledVector(y,-vor.dot(y)).normalize(),z=B.crossVectors(x,y);M.makeBasis(x,y,z);o.quaternion.setFromRotationMatrix(M);o.position.copy(v).addScaledVector(z,spur).addScaledVector(lift,hub*s);o.scale.setScalar(s)};
function band(a,b,hoch,br){const n=48,pos=[],uv=[],ix=[],P=new T.Vector3(),Q=new T.Vector3(),W=new T.Vector3();for(let i=0;i<=n;i++){const k=i/n;flug(a,b,k,hoch,P);flug(a,b,Math.min(1,k+.01),hoch,Q);flug(a,b,Math.max(0,k-.01),hoch,W);Q.sub(W).normalize();W.copy(P).normalize().cross(Q).normalize().multiplyScalar(br/2);pos.push(P.x+W.x,P.y+W.y,P.z+W.z,P.x-W.x,P.y-W.y,P.z-W.z);uv.push(k,0,k,1);if(i){const q=i*2;ix.push(q-2,q-1,q,q,q-1,q+1)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);const l=WK.bogen(a,b)*G;
 const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:{value:0},k:{value:0},l:{value:l/br}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float t,k,l;void main(){if(u.x>k)discard;float q=fract((u.x*l-t*3.)/2.6)*2.6-.9;float d=length(vec2(max(abs(q)-.45,0.),u.y-.5));float a=1.-smoothstep(.28,.42,d);gl_FragColor=vec4(1.,.86,.2,a);\n#include <colorspace_fragment>\n}'}));m.frustumCulled=false;m.renderOrder=3;return m}
let alt=null;
function bauen(q,weiter){if(alt)sz.remove(alt.g);alt=null;if(stufe){if(weiter){alt=stufe;alt.fest=s.h*.03}else sz.remove(stufe.g)}stufe=null;if(!q||q.i<3)return;HEIM=q.start;const g=new T.Group();sz.add(g);stufe={g,q,o:{},w:[],heim:null};if(!weiter)blickAuf(q);
 const M1=WW.M;const z=WW.modell('werk');stufe.heim=z;g.add(z);for(const k in q.o)if(q.o[k].n)oeffne(k,true)}
const mass=()=>ziel(stufe.q).h*.03; // Größe der Sachen: auf jeder Stufe gleich groß im Bild
function oeffne(k,sofort){if(!stufe||stufe.o[k])return;const o=stufe.q.o[k],q=stufe.q,h=q.i<4?0:q.i===4?.012+WK.weg(q,k)*G*.12:.03+WK.weg(q,k)*G*.13,e={t:sofort?1:0,hoch:h,m:WW.modell('stand')};e.b=band(q.start,o.ort,h,mass()*.16);stufe.g.add(e.m,e.b);
 e.l=punkte([[ort(o.ort[0],o.ort[1],1.002),.04,.22]],{vorn:1,f:'vec3(1.,.72,.2)'});sz.remove(e.l);stufe.g.add(e.l);stufe.o[k]=e}
// passender Bildausschnitt: alle Orte im Bild, der Heimatort mit drin
const ZC={};function ziel(q){if(q.i===5)return{lo:HEIM[0]+18,la:14,h:b<.8?6.2:4.6};const key=q.i+q.start.join()+b.toFixed(2);if(ZC[key])return ZC[key];let a=[q.start[0],q.start[0],q.start[1],q.start[1]];for(const k in q.o){const o=q.o[k].ort;a=[Math.min(a[0],o[0]),Math.max(a[1],o[0]),Math.min(a[2],o[1]),Math.max(a[3],o[1])]}const la=(a[2]+a[3])/2,bx=(a[1]-a[0])*Math.cos(la*G)*G,by=(a[3]-a[2])*G,t=Math.tan(15*G);const h=Math.max(bx*(q.i===3?1.500:1.320)/(2*t*Math.min(b,1.1)),by*1.75/(2*t),.3);return ZC[key]={lo:(a[0]+a[1])/2,la:la,h}}
// ---------- Kamera ----------
let b=1,W=1,H=1,zeit=0;const s={lo:11,la:48,h:.3},von={...s},nach={...s};let kt=1,kd=1,kf=null,dreh=0,sonL=null;
const setzB=z=>{Object.assign(s,z);Object.assign(nach,z);kt=1};
const blickAuf=q=>setzB(ziel(q));
function fahr(z,d,f){Object.assign(von,s);Object.assign(nach,s,z);kt=0;kd=d;kf=f||null}
const ziehen=dx=>{s.lo-=dx*(s.h/7)*.36;dreh=-dx*.36*60*.5};
function takt(dt,spiel){zeit+=dt;u.t.value=zeit;
 if(kt<1){kt=Math.min(1,kt+dt/kd);const k=kt*kt*kt*(kt*(kt*6-15)+10);s.h=Math.exp(mix(Math.log(von.h),Math.log(nach.h),k));s.lo=mix(von.lo,nach.lo,k);s.la=mix(von.la,nach.la,k);if(kt===1&&kf){const f=kf;kf=null;f()}}
 else if(spiel&&spiel.i===5){s.lo+=dreh*dt;dreh*=Math.pow(.05,dt)}
 cam.near=s.h*.2;cam.far=s.h>2?60:60;cam.updateProjectionMatrix();ort(s.lo,s.la,1+s.h,cam.position);cam.up.set(0,1,0);cam.lookAt(0,0,0);cam.updateMatrixWorld();
 // Sonne: nah kommt sie steil von links oben, weit draußen steht sie seitlich, dann sieht man Tag und Nacht
 const f=glatt(kl((s.h-1.4)/4.500));ort(s.lo-mix(26,66,f),mix(s.la-8,14,f),1,u.s.value).normalize();u.zoom.value=.35+.65*glatt(kl((s.h-.8)/3));
 li.position.copy(u.s.value).multiplyScalar(5);hl.position.copy(cam.position);
 for(const q of[sterne,staedte])if(q)q.material.uniforms.a.value=b;sterne.visible=s.h>1.500;
 if(alt){stufeBild(alt,dt,alt.fest);if(kt>=1){sz.remove(alt.g);alt=null}}if(stufe){stufeBild(stufe,dt,s.h*.03);let i=0;const zh=kt<1?s.h:ziel(stufe.q).h,setz=(o,w)=>{const p=u.uP.value[i++];ort(o[0],o[1],1,A);p.set(A.x,A.y,A.z,p.w+(w*zh-p.w)*(dt>.02?Math.min(1,dt*4):1))};setz(stufe.q.start,.062);for(const k in stufe.q.o){const o=stufe.q.o[k];if(o.n&&stufe.o[k])setz(o.ort,.04+o.n*.0056);else if(i<6)u.uP.value[i++].w=0}while(i<6)u.uP.value[i++].w=0}}
function stufeBild(stufe,dt,g){{const q=stufe.q;const up=ort(q.start[0],q.start[1]+90,1,new T.Vector3());ort(q.start[0],q.start[1],1.0005,HO);const sued=new T.Vector3().crossVectors(up,HO).multiplyScalar(1).addScaledVector(up,-1).normalize();const ng=q.i===5?.5:1.350;steh(stufe.heim,HO,sued,g*(q.i===5?.03:.042),0,ng,9);
  for(const k in stufe.o){const e=stufe.o[k],o=q.o[k];e.t=Math.min(1,e.t+dt*1.500);const p=ort(o.ort[0],o.ort[1],1.0005,new T.Vector3()),n=ort(o.ort[0],o.ort[1]+90,1,new T.Vector3());const v=new T.Vector3().crossVectors(n,p).addScaledVector(n,-1).normalize();const w=e.t-1,pl=1+2.700*w*w*w+1.700*w*w;steh(e.m,p,v,Math.max(.0001,g*(q.i===5?.17:.24)*pl*(1+.05*o.n)),0,ng,3.500);WW.ausbauBild(e.m,o.n);e.b.material.uniforms.t.value=zeit;e.b.material.uniforms.k.value=glatt(e.t);e.l.material.uniforms.a.value=b;e.l.material.uniforms.g.value=(.6+.06*o.n)*(1+.06*Math.sin(zeit*2.500+o.ort[0]))*e.t;e.l.visible=p.dot(cam.position)>1.050}
  q.wagen.forEach((w,i)=>{let m=stufe.w[i];if(!m){m=stufe.w[i]=WW.modell(q.i>3?'flieger':'laster');stufe.g.add(m)}m.visible=w.z==='hin'||w.z==='zurueck'||w.z==='aus';if(!m.visible)return;const o=q.o[w.ziel].ort,L=WK.weg(q,w.ziel),k=kl(w.d/L),e=stufe.o[w.ziel];if(!e)return;const r=w.z==='zurueck'?-1:1,P=flug(q.start,o,k,e.hoch+(q.i>3?0:0),new T.Vector3()),Q=flug(q.start,o,kl(k+.02),e.hoch,new T.Vector3()),R=flug(q.start,o,kl(k-.02),e.hoch,new T.Vector3());Q.sub(R).multiplyScalar(r);steh(m,P,Q,g*.21,g*.12,q.i>3?.35:.9,q.i>3?0:1.200);if(q.i>3){const y=new T.Vector3().copy(P).normalize(),n=Math.asin(kl(Q.normalize().dot(y),-1,1));m.rotateZ(n)}})}}
const v3=new T.Vector3();
function schirm(o,hoch=0){ort(o[0],o[1],1+hoch*(stufe?mass():.01),v3);const sicht=v3.dot(cam.position)>1.0;const n=v3.clone().project(cam);let x=(n.x+1)/2*W,y=(1-n.y)/2*H;
 if(!sicht){ // hinter dem Horizont: an den Rand der Kugel
  const c=v3.applyMatrix4(cam.matrixWorldInverse),w=Math.atan2(c.y,c.x),m=new T.Vector3(0,0,0).project(cam),r=Math.tan(Math.asin(1/(1+s.h)))/Math.tan(15*G)*H/2;x=(m.x+1)/2*W+Math.cos(w)*r;y=(1-m.y)/2*H-Math.sin(w)*r}return[x,y,sicht]}
window.WK_KUGEL={takt,malen:r=>r.render(sz,cam),laden,lichter,bauen,oeffne,fahr,setzB,ziel,schirm,ziehen,s,groesse(w,h){W=w;H=h;b=w/h;cam.aspect=b;cam.fov=30;cam.setViewOffset(w,h,0,-h*.015,w,h);cam.updateProjectionMatrix()},get da(){return da>=4},cam,get stufe(){return stufe},ausHeim(){return ort(...HEIM)}};
})();
