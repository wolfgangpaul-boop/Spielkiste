// Igelschleuder in 3D: Landschaft, Kamera, Licht und alles, was sich bewegt.
// Gerechnet wird weiter in igel-kern.js auf der Ebene z = 0 (x nach rechts, y nach oben, Meter). Hier wird nur gezeigt.
(function(){
'use strict';
const T=THREE,PI=Math.PI,GM=GolfModelle,IM=IgelModelle,{hex,wuerfel,korn,licht,bauteil,splitter,BAU,EIS,SCH}=IM,K=IgelKern;
const sst=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const V=(a,b,c)=>new T.Vector3(a,b,c),_m=new T.Matrix4(),_q=new T.Quaternion(),_q2=new T.Quaternion(),_p=V(0,0,0),_s=V(1,1,1),_z=V(0,0,1),_y=V(0,1,0),_x=V(1,0,0),_v=V(0,0,0),NULL=new T.Matrix4().makeScale(0,0,0);

// ---------- Schauplätze: 0–5 am Tag, 6–11 dieselben Gegenden zu anderer Zeit ----------
// h Himmel oben, d Dunst am Horizont, a/b Gras, w Weg, e/e2 Erde, li Sonne, st Sonnenstärke, hi/hb Himmelslicht oben/unten, hs seine Stärke
// b1 Bäume, b2 kleines Beiwerk, bl Blüten, te Schwebeteilchen
const O=[
 {h:0x5fb4ea,d:0xd9eee6,a:0x5f9e3c,b:0x88bf4e,w:0xb5b266,e:0x8a5a34,e2:0x5f3a22,r1:0x9cc7b4,r2:0xb8d8cd,li:0xfff0cf,st:2.3,hi:0xe4f3ff,hb:0x8fa86a,hs:1.5,b1:['p:eiche','p:birke','p:tanne'],b2:['p:busch'],bl:['e:margerite']},
 {h:0x86b6dc,d:0xf6dfb8,a:0xa8953c,b:0xd0b24e,w:0xc9a35c,e:0x8b5230,e2:0x5e3420,r1:0xd2b48e,r2:0xe6cfa9,li:0xffe1ae,st:2.4,hi:0xfff0dc,hb:0xb08a5a,hs:1.4,b1:['p:eiche#14385190','p:birke#14724650','p:tanne'],b2:['p:busch#13204530'],bl:['h:pilz'],te:[0xd9762a,16,1]},
 {h:0x86bfe6,d:0xe9f3fa,a:0xdfeaf4,b:0xfafdff,w:0xcddcea,e:0x7f8ea3,e2:0x596980,r1:0xb9d0e2,r2:0xd2e2ee,li:0xfff3e0,st:1.7,hi:0xeef6ff,hb:0xb9cbe2,hs:1.45,b1:['p:schneetanne'],b2:['p:schneebusch'],bl:[],te:[0xffffff,46,.8],schnee:1},
 {h:0x7fa9cf,d:0xe6e2d8,a:0x7f9458,b:0xa3ad6b,w:0xb3a78c,e:0x7c7872,e2:0x55524f,r1:0xaab2ba,r2:0xc6cbcd,li:0xfff0d8,st:2.3,hi:0xeef2fa,hb:0x9c988a,hs:1.4,b1:['p:tanne','p:fels','p:tanne'],b2:['p:fels'],bl:[],fels:1},
 {h:0x63bdeb,d:0xf2f3d8,a:0x7ab144,b:0xa8d25c,w:0xc6c06c,e:0x966238,e2:0x673f24,r1:0xacd3b0,r2:0xc9e4c8,li:0xfff3d0,st:2.35,hi:0xe9f6ff,hb:0xa2b872,hs:1.5,b1:['p:birke','p:kirsch','p:eiche'],b2:['p:bluehbusch'],bl:['e:margerite','e:tulpe'],te:[0xffffff,18,.25]},
 {h:0x4a4f9e,d:0xf6b48c,a:0x5d7a4a,b:0x84955a,w:0xa98a68,e:0x744c3c,e2:0x4b3030,r1:0xb98694,r2:0xdba38f,li:0xffc58c,st:2.5,hi:0xd8c8ee,hb:0x8a6a68,hs:1.35,b1:['p:tanne','p:eiche'],b2:['p:busch'],bl:['e:margerite']},
 {h:0x5b7fc4,d:0xffcf96,a:0x6d9240,b:0x9db04c,w:0xc0a35e,e:0x85522f,e2:0x59351f,r1:0xc7a690,r2:0xe9bf98,li:0xffcb84,st:2.6,hi:0xf4e2dc,hb:0x9c8458,hs:1.35,b1:['p:eiche','p:birke'],b2:['p:busch'],bl:['e:margerite']},
 {h:0x5f5aa8,d:0xf0bcd4,a:0x8d7a58,b:0xb89a68,w:0xbf9672,e:0x7a4a40,e2:0x51302e,r1:0xb795bb,r2:0xd9adc9,li:0xffcfc0,st:2.3,hi:0xe8d8f4,hb:0x9a7a80,hs:1.45,b1:['p:kirsch#11888334','p:eiche#12079240','p:tanne'],b2:['p:busch#11561100'],bl:['h:pilz'],te:[0xc986d0,14,1]},
 {h:0x131c4c,d:0x4a6ba8,a:0xa9bfe4,b:0xd6e4fa,w:0x8ea9d6,e:0x5b6d98,e2:0x3c4b74,r1:0x344f88,r2:0x41609c,li:0xd2e0ff,st:1.7,hi:0xb4c8ff,hb:0x6478b0,hs:1.35,b1:['p:schneetanne'],b2:['p:schneebusch'],bl:[],te:[0xffffff,40,.7],schnee:1,nacht:1},
 {h:0x171a42,d:0x6a6a9c,a:0x5b6a72,b:0x84928c,w:0x9a98a8,e:0x6a6a80,e2:0x464659,r1:0x474b7a,r2:0x57598a,li:0xdde2ff,st:1.9,hi:0xb8c0f0,hb:0x6a6a8a,hs:1.35,b1:['p:tanne','p:fels'],b2:['p:fels'],bl:[],fels:1,nacht:1},
 {h:0x6fc3dc,d:0xffe6c4,a:0x6fae58,b:0xa4d27a,w:0xcfc58a,e:0x8f6140,e2:0x613e2a,r1:0x9fcfc4,r2:0xc9e0cc,li:0xffe6b8,st:2.3,hi:0xe6f8f8,hb:0x94b488,hs:1.5,b1:['p:kirsch','p:birke'],b2:['p:bluehbusch'],bl:['e:tulpe','e:margerite'],te:[0xffffff,18,.25]},
 {h:0x2c2560,d:0xd9707c,a:0x5a5a58,b:0x80745e,w:0x9a7462,e:0x64424a,e2:0x412a34,r1:0x7e4a72,r2:0xa85a74,li:0xffb48c,st:2.4,hi:0xc8b4ec,hb:0x7a5868,hs:1.4,b1:['p:tanne','p:fels'],b2:['p:fels'],bl:[],fels:1,nacht:.4}];

// ---------- Beiwerk aus der gemeinsamen Kiste, Laub umgefärbt ----------
const SA={};function sache(k){if(SA[k])return SA[k];const[a,f]=k.split('#');let q=GM.sache(a);if(f!=null){q=q.clone();const c=q.attributes.color,z=hex(+f);for(let i=0;i<c.count;i++){const r=c.getX(i),n=c.getY(i),b=c.getZ(i);if(n>r*1.02||r>.5&&b>.3&&n<r*.8){const l=.45+1.15*(r*.3+n*.59+b*.11);c.setXYZ(i,z.r*l,z.g*l,z.b*l)}}}
 q.computeBoundingBox();const e=q.boundingBox;q.hoehe=e.max.y-e.min.y;q.unten=e.min.y;q.breite=e.max.x-e.min.x;return SA[k]=q}

// ---------- Boden und Hügel ----------
const hoehe=(x,z)=>{const w=sst(-7,-34,z);return w*(1.6+1.3*Math.sin(x*.11+1)+.8*Math.sin(x*.23+z*.1))+sst(5,16,z)*-.6};
function lambert(uni,vor,farbe,nach){const m=new T.MeshLambertMaterial({color:0xffffff});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uK:{value:korn}},licht,uni);const dek=Object.keys(uni).map(k=>`uniform ${uni[k].value.isColor?'vec3':'float'} ${k};`).join('');
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float tv;varying float vTv;varying vec3 vW,vWn;').replace('#include <project_vertex>','#include <project_vertex>\nvTv=tv;vW=(modelMatrix*vec4(transformed,1.)).xyz;vWn=normalize(mat3(modelMatrix)*normal);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uK;uniform vec3 uL,uLi;varying float vTv;varying vec3 vW,vWn;'+dek+vor).replace('#include <color_fragment>','#include <color_fragment>\n{'+farbe+'}').replace('#include <opaque_fragment>',(nach||'')+'\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>farbe;return m}
const RASEN=`vec3 rasen(vec2 p){float n1=texture2D(uK,p*.018).b,n2=texture2D(uK,p*.11).g,n3=texture2D(uK,p*vec2(.62,.3)).r;vec3 c=mix(uA,uB,smoothstep(.25,.75,n1*.6+n2*.4));float h=smoothstep(.45,.8,n3)-smoothstep(.55,.2,n3);return c*(1.+h*.10*(1.-uS*.7));}`;
const bodenStoff=A=>lambert({uA:{value:hex(A.a)},uB:{value:hex(A.b)},uC:{value:hex(A.w)},uS:{value:A.schnee||0}},RASEN,
 `vec3 c=rasen(vW.xz);float n=texture2D(uK,vW.xz*.09).g,r=abs(vW.z+.1+.35*sin(vW.x*.4))-1.15+(n-.5)*1.3;float w=smoothstep(.5,-.35,r);vec3 we=uC*(.86+.28*texture2D(uK,vW.xz*.4).r);c=mix(c,we,w*.8);diffuseColor.rgb=c;`);
const erdStoff=(A,eis)=>lambert({uA:{value:hex(eis?0xbfe4f8:A.a)},uB:{value:hex(eis?0xf2fbff:A.b)},uE:{value:hex(A.e)},uE2:{value:hex(A.e2)},uS:{value:A.schnee||0},uF:{value:A.fels||0},uEi:{value:eis?1:0}},RASEN,
 `vec3 n=normalize(vWn);vec2 q=abs(n.z)>.5?vW.xy:vW.zy;float n1=texture2D(uK,q*vec2(.13,.2)).g,n2=texture2D(uK,q*.47).r,n3=texture2D(uK,q*vec2(.05,.09)).b;
 vec3 e=mix(uE2,uE,smoothstep(.2,.8,n1*.55+n3*.45));e*=.86+.28*n2;float sch=sin(q.y*5.2+n3*7.);e*=1.+.07*sch;
 if(uF>.5){float k=abs(n1-.5);e*=1.-.45*smoothstep(.035,.0,k);}
 float gr=.17+.16*texture2D(uK,vec2(q.x*.33,.2)).g+.07*texture2D(uK,vec2(q.x*1.7,.6)).r;float g=smoothstep(gr+.02,gr-.02,vTv);e*=1.-.38*smoothstep(gr+.22,gr,vTv)*(1.-g);
 vec3 c=mix(e,rasen(vW.xz+vec2(0.,vTv*3.))*(abs(n.y)<.5?.93:1.04),max(g,step(.6,n.y)*step(vTv,.12)));diffuseColor.rgb=c;`,
 `if(uEi>.5&&vTv<.3){vec3 v=normalize(vViewPosition),m=normalize(vNormal);outgoingLight+=vec3(.8,.95,1.)*pow(max(0.,dot(reflect(-v,m),uL)),24.)*.5;}`);
const HT=1.7; // halbe Tiefe der Hügel
const rau=(x,y,z)=>.5*Math.sin(x*2.1+y*1.3+z)+.3*Math.sin(x*4.3-y*3.1+z*2.)+.2*Math.sin(y*6.1+x*1.7);
function huegel(h){const w=h.x1-h.x0,bot=h.bot||0,hm=Math.max(h.hl,h.hr)-bot,nx=Math.max(3,Math.ceil(w/.22)),ny=Math.max(3,Math.ceil(hm/.24)),nz=9,g=new T.BoxGeometry(1,1,1,nx,ny,nz),p=g.attributes.position,tv=new Float32Array(p.count),fl=bot>0,sa=h.x0*3.7,tf=Math.min(HT,.35+w*1.1);
 for(let i=0;i<p.count;i++){const u=p.getX(i)+.5,v=p.getY(i)+.5,s=p.getZ(i)*2,x=h.x0+u*w,top=mix(h.hl,h.hr,u);let y=mix(bot,top,v),z=s*tf;tv[i]=(top-y)*(fl?1:sst(.12,.5,top-bot));const d=rau(x,y,sa),k=Math.abs(s);
  z+=Math.sign(s)*k*k*(fl?1:sst(.6,1.5,top-bot))*(d*.13+(fl?-.75*(1-sst(0,.9,v)):.28*(1-sst(0,.5,v)*(hm>1?1:0))));if(v>.99)y-=.07*sst(.75,1,k);if(v<.01&&!fl)y=-.25*Math.min(1,(top-bot)*2)-.01;p.setXYZ(i,x+(u===0||u===1?0:0),y,z)}
 g.setAttribute('tv',new T.BufferAttribute(tv,1));g.computeVertexNormals();return g}

// ---------- Schwebende Punkte: Staub, Sterne, Leuchten, Ziellinie ----------
class Punkte{constructor(sz,n,o){const g=new T.PlaneGeometry(1,1);this.a=new T.InstancedBufferAttribute(new Float32Array(n*4),4);this.c=new T.InstancedBufferAttribute(new Float32Array(n*4),4);this.k=new T.InstancedBufferAttribute(new Float32Array(n*2),2);g.setAttribute('aP',this.a);g.setAttribute('aC',this.c);g.setAttribute('aK',this.k);
  const m=this.m=new T.InstancedMesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:o.tief!==0,blending:o.hell?T.AdditiveBlending:1,uniforms:{uK:{value:korn}},
   vertexShader:'attribute vec4 aP,aC;attribute vec2 aK;varying vec2 u;varying vec4 c;varying float k;void main(){float s=sin(aK.y),o=cos(aK.y);u=position.xy*2.;c=aC;k=aK.x;vec4 p=viewMatrix*vec4(aP.xyz,1.);p.xy+=mat2(o,s,-s,o)*position.xy*aP.w;gl_Position=projectionMatrix*p;}',
   fragmentShader:`varying vec2 u;varying vec4 c;varying float k;uniform sampler2D uK;void main(){float r=length(u),a;vec3 f=c.rgb;if(k<.5){float n=texture2D(uK,u*.09+c.a*.05+f.r).g;a=smoothstep(1.,.25,r+(n-.5)*.7);f*=.82+.3*smoothstep(-.8,.8,u.y+u.x*-.4);}
    else if(k<1.5){float w=atan(u.x,u.y),q=.5+.5*cos(w*5.);float R=mix(.46,.98,pow(q,1.3));a=smoothstep(R,R-.1,r);f=mix(f*.62,mix(f,vec3(1.),.35*smoothstep(-.6,.8,u.y)),smoothstep(R,R-.24,r));}
    else if(k<2.5)a=pow(max(0.,1.-r),2.);
    else{a=smoothstep(1.,.9,r);f=mix(vec3(.24,.13,.05),f,smoothstep(.8,.68,r));}
    gl_FragColor=vec4(f,a*c.a);\n#include <colorspace_fragment>\n}`}),n);m.frustumCulled=false;m.renderOrder=o.ro||5;sz.add(m);this.n=0;this.max=n}
 leer(){this.n=0}
 neu(x,y,z,s,f,al,art,w){if(this.n>=this.max)return;const i=this.n++;this.a.setXYZW(i,x,y,z,s);this.c.setXYZW(i,f.r,f.g,f.b,al);this.k.setXY(i,art,w||0)}
 fertig(){this.m.count=this.n;this.a.needsUpdate=this.c.needsUpdate=this.k.needsUpdate=true}}
const WEISS=hex(0xffffff),CREME=hex(0xfff6e0),GOLD=hex(0xffc93c),GLUT=hex(0xffa23a),STAUB=hex(0xe6d8bd),RAUCH=hex(0x5d4a3c),SCHNEE=hex(0xf4faff);

// Landschaft in eine Szene bauen; x0…x1 ist der Teil, in dem gespielt wird
function landschaft(sz,A,x0,x1,saat){const R=wuerfel(311+saat*53),weg=[];
 sz.fog=new T.Fog(A.d,30,90);const hem=new T.HemisphereLight(A.hi,A.hb,A.hs);sz.add(hem);
 const so=new T.DirectionalLight(A.li,A.st),mx=(x0+x1)/2,w=(x1-x0)/2+5;so.position.set(mx-13,24,17);so.target.position.set(mx,1,0);so.castShadow=true;Object.assign(so.shadow.camera,{left:-w,right:w,top:Math.min(w,15),bottom:-9,near:4,far:62});so.shadow.mapSize.set(2048,w>13?1024:1024);so.shadow.bias=-.0009;so.shadow.normalBias=.035;so.shadow.radius=2.5;sz.add(so,so.target);
 // Himmel als Fläche hinter allem
 const hu={uO:{value:hex(A.h)},uD:{value:hex(A.d)},uH:{value:0},uX:{value:0},uV:{value:1},uN:{value:A.nacht||0},uK:{value:korn},uWo:{value:hex(A.nacht?A.r2:0xffffff).lerp(hex(A.d),.25)}};
 const hi=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthWrite:false,uniforms:hu,vertexShader:'varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy,.99999,1.);}',fragmentShader:`varying vec2 u;uniform vec3 uO,uD,uWo;uniform float uH,uX,uV,uN;uniform sampler2D uK;void main(){float h=(u.y-uH)*.5;vec3 c=mix(uD,uO,smoothstep(.02,.42,h));vec2 p=vec2(u.x*uV*.5+uX,h);
   float n=texture2D(uK,p*vec2(.32,.95)+vec2(.13,.2)).b*.65+texture2D(uK,p*vec2(1.1,2.6)).b*.35;float w=smoothstep(.57,.74,n)*smoothstep(.03,.16,h)*smoothstep(1.,.45,h);c=mix(c,uWo,w*mix(.6,.28,uN));
   if(uN>.7){vec2 z=p*26.,i=floor(z),f=fract(z)-.5;float r=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5);c+=vec3(1.,.97,.85)*smoothstep(.09,.02,length(f+vec2(r-.5,fract(r*57.)-.5)*.6))*step(.8,r)*smoothstep(.06,.3,h)*(1.-w);}
   gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`}));hi.frustumCulled=false;hi.renderOrder=-10;sz.add(hi);
 // Boden
 {const X0=x0-46,X1=x1+80,nx=110,nz=78,g=new T.PlaneGeometry(1,1,nx,nz),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=mix(X0,X1,p.getX(i)+.5),v=p.getY(i)+.5,z=mix(44,-64,Math.pow(v,1.25));p.setXYZ(i,x,hoehe(x,z),z)}g.setAttribute('tv',new T.BufferAttribute(new Float32Array(p.count),1));g.computeVertexNormals();const m=new T.Mesh(g,bodenStoff(A));m.receiveShadow=true;sz.add(m);weg.push(g,m.material)}
 // zwei Bergrücken im Dunst
 for(const[z,f,h0,s]of[[-70,A.r1,3.4,1],[-96,A.r2,6.4,2.3]]){const n=90,P=[],I=[];for(let i=0;i<=n;i++){const x=mix(x0-110,x1+170,i/n),y=h0+(A.fels||A.schnee?2.6:1.5)*(Math.sin(x*.045+s)+.55*Math.sin(x*.11+s*3))+(A.fels?1.6*Math.abs(Math.sin(x*.16+s)):0);P.push(x,y,z,x,-14,z);if(i<n)I.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);const mt=new T.MeshBasicMaterial({color:f,fog:false,side:T.DoubleSide});sz.add(new T.Mesh(g,mt));weg.push(g,mt)}
 // Bäume in Gruppen, erst mit Abstand zum Spielfeld; davor nur niedriges Beiwerk
 const sets={},leg=(k,h,x,z)=>{const q=sache(k),s=h/q.hoehe;(sets[k]=sets[k]||[]).push([x,hoehe(x,z)-q.unten*s-.05,z,s,R()*6.28])},steht=[],frei=(x,z,r)=>{if(steht.some(s=>Math.hypot(s[0]-x,s[1]-z)<s[2]+r))return false;steht.push([x,z,r]);return true};
 for(let i=0,n=0;i<900&&n<58;i++){const v=Math.pow(R(),.75),z=mix(-15,-48,v),x=mix(x0-20,x1+48,R()),gr=Math.sin(x*.21+saat*2)+Math.sin(z*.3+x*.07);if(gr<.05)continue;const k=A.b1[Math.min(A.b1.length-1,(R()*A.b1.length)|0)],h=/fels/.test(k)?R.z(1.4,2.8):R.z(3.6,5.8);if(!frei(x,z,/fels/.test(k)?1.6:1.5))continue;leg(k,h,x,z);n++}
 for(let i=0,n=0;i<260&&n<12;i++){const z=R.z(-14,-8.5),x=mix(x0-9,x1+16,R());if(!frei(x,z,1.7))continue;leg(A.b2[(R()*A.b2.length)|0],R.z(.55,1),x,z);n++}
 if(A.bl.length)for(let i=0,n=0;i<200&&n<20;i++){const vo=R()<.45,z=vo?R.z(2.7,7):R.z(-6,-2.6),x=mix(x0-3,x1+6,R());if(!frei(x,z,.55))continue;leg(A.bl[(R()*A.bl.length)|0],R.z(.2,.32),x,z);n++}
 for(let i=0,n=0;i<100&&n<12;i++){const z=R()<.5?R.z(2.6,6):R.z(-5,-2.4),x=mix(x0-4,x1+6,R());if(!frei(x,z,.5))continue;leg(A.schnee?'p:schneefels':'p:fels',R.z(.16,.34),x,z);n++}
 for(const k in sets){const wi=/p:(?!.*fels)/.test(k),m=new T.InstancedMesh(sache(k),wi?GM.WMAT:GM.MAT,sets[k].length);sets[k].forEach(([x,y,z,s,w],i)=>m.setMatrixAt(i,_m.compose(_p.set(x,y,z),_q.setFromAxisAngle(_y,w),_s.set(s,s,s))));m.castShadow=!/p:(eiche|birke|tanne|kirsch|schneetanne)/.test(k);m.receiveShadow=false;m.frustumCulled=false;sz.add(m);weg.push(m)}
 return{so,hu,A,weg,R}}
// Grasbüschel: niedrig, neben dem Weg und auf den Kanten der Hügel
function gras(sz,A,x0,x1,hills,R){if(A.schnee)return null;const p=[],n=[],c=[];for(let i=0;i<5;i++){const a=i*1.26,x=Math.cos(a)*.07,z=Math.sin(a)*.05,h=.16+.05*(i%3);p.push(x-.028,0,z,x+.028,0,z,x*2.3,h,z*2.2);n.push(0,1,0,0,1,0,0,1,0);c.push(.82,.82,.82,.82,.82,.82,1.16,1.16,1.05)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));
 const L=[];for(let i=0;i<520;i++){const z=R()<.55?R.z(1.5,8):R.z(-9,-1.5);L.push([mix(x0-6,x1+10,R()),0,z])}for(const h of hills)for(let x=h.x0+.12;x<h.x1-.08;x+=R.z(.1,.24)){const y=mix(h.hl,h.hr,(x-h.x0)/(h.x1-h.x0))-.05;if(h.x1-h.x0<1.3)continue;L.push([x,y,HT*R.z(.86,.97)]);if(R()<.4)L.push([x,y,-HT*R.z(.6,.95)])}
 const m=new T.InstancedMesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),L.length),C=new T.Color(),a=hex(A.a),b=hex(A.b);L.forEach(([x,y,z],i)=>{const s=R.z(.8,1.5);m.setMatrixAt(i,_m.compose(_p.set(x,y+(y?0:hoehe(x,z)),z),_q.setFromAxisAngle(_y,R()*.8-.4),_s.set(s,s,s)));m.setColorAt(i,C.copy(a).lerp(b,R()))});m.frustumCulled=false;m.receiveShadow=true;sz.add(m);return m}

const GD=.62; // die Gabel steht etwas gedreht, damit man beide Arme sieht
// ==================== Bühne ====================
class Welt{
 constructor(cv){const r=this.r=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:false,powerPreference:'high-performance'});r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.NoToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.shadowMap.autoUpdate=false;
  this.cv=cv;this.pr=Math.min(2,devicePixelRatio||1);this.takt=[0,0];this.k={yaw:.2,pit:.2,cx:0,cy:0,d:20,x:0,y:0,z:20};this.cam=new T.PerspectiveCamera(30,1,1,220);this.raum=null;this.B=this.H=1;this.wackel=0;this.bildNr=0}
 groesse(B,H){this.B=B;this.H=H;this.r.setPixelRatio(this.pr);this.r.setSize(B,H,false);this.cam.aspect=B/H;this.sofort=true}
 // Kamera so stellen, dass alle Punkte [x,y,z] zwischen die Ränder passen (rand: oben, rechts, unten, links in Bildpunkten)
 lage(P,yaw,pit,rand,fov){const c=Math.cos(yaw),s=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit),r=[c,0,s],f=[s*cp,-sp,-c*cp],u=[s*sp,cp,-c*sp],t=Math.tan(fov/2*PI/180),{B,H}=this,ta=t*B/H;
  const tr=ta*(1-2*rand[1]/B),tl=ta*(1-2*rand[3]/B),to=t*(1-2*rand[0]/H),tu=t*(1-2*rand[2]/H),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];let AR=-1e9,AL=1e9,AO=-1e9,AU=1e9;
  for(const p of P){const z=dot(p,f),x=dot(p,r),y=dot(p,u);AR=Math.max(AR,x-tr*z);AL=Math.min(AL,x+tl*z);AO=Math.max(AO,y-to*z);AU=Math.min(AU,y+tu*z)}
  const cf=Math.min((AL-AR)/(tr+tl),(AU-AO)/(to+tu)),fx=(AL-tl*cf+AR+tr*cf)/2,fy=AU-tu*cf; // unten bündig, Luft bleibt oben
  return{x:r[0]*fx+u[0]*fy+f[0]*cf,y:r[1]*fx+u[1]*fy+f[1]*cf,z:r[2]*fx+u[2]*fy+f[2]*cf,yaw,pit}}
 kamera(z,dt,tempo){const k=this.k,e=this.sofort?1:1-Math.exp(-dt*(tempo||3));this.sofort=false;for(const n of['x','y','z','yaw','pit'])k[n]+=(z[n]-k[n])*e;const c=this.cam,w=this.wackel;c.position.set(k.x+(w?(Math.random()-.5)*w*.02:0),Math.max(.5,k.y+(w?(Math.random()-.5)*w*.02:0)),k.z);c.rotation.set(-k.pit,-k.yaw,0,'YXZ');c.updateMatrixWorld();c.updateProjectionMatrix()}
 // Weltpunkt → Bildpunkte der Seite
 px(x,y,z){_v.set(x,y,z||0).project(this.cam);return{x:(_v.x*.5+.5)*this.B,y:(.5-_v.y*.5)*this.H}}

 weg(R){if(!R)return;for(const o of R.weg)o&&o.dispose&&o.dispose();R.sz.traverse(m=>{if(m.isInstancedMesh)m.dispose()});R.so.shadow.map&&R.so.shadow.map.dispose()}
 neuerRaum(A,x0,x1,saat,hills){const sz=new T.Scene(),R=Object.assign({sz},landschaft(sz,A,x0,x1,saat));const G=gras(sz,A,x0,x1,hills||[],R.R);if(G)R.weg.push(G.geometry,G.material);
  licht.uL.value.set(-.38,.72,.52).normalize();licht.uLi.value.copy(hex(A.li));
  R.staub=new Punkte(sz,260,{});R.glanz=new Punkte(sz,120,{hell:1,ro:6});R.ziel=new Punkte(sz,260,{tief:0,ro:20});R.teile=[];R.x0=x0;R.x1=x1;R.t=0;
  if(A.te)R.flocken=Array.from({length:A.te[1]},()=>[R.R.z(x0-6,x1+10),R.R()*11,R.R.z(-8,5),R.R()*6.28]);return R}

 // ---------- Level ----------
 baue(L,sim){this.weg(this.spiel);const A=O[L.sc||0],R=this.spiel=this.neuerRaum(A,-2,L.wx,L.n%97,L.hills),sz=R.sz;R.L=L;R.sim=sim;
  const es=erdStoff(A),ee=L.hills.some(h=>h.ice)?erdStoff(A,1):null;R.weg.push(es,ee);for(const h of L.hills){const m=new T.Mesh(huegel(h),h.ice?ee:es);m.castShadow=m.receiveShadow=true;sz.add(m);R.weg.push(m.geometry)}
  // Bauteile gleicher Form teilen sich ein Netz
  const gr=R.gruppen={};for(const u of sim.us){if(u.kind!=='block'&&u.kind!=='tnt')continue;const steh=u.h>u.w*1.8,a=steh?u.h:u.w,b=steh?u.w:u.h,art=u.kind==='tnt'?'tnt':u.round?'kugel':steh?'steh':'lieg',k=[u.m||'tnt',a.toFixed(2),b.toFixed(2),art].join();const g=gr[k]=gr[k]||{l:[],m:u.m,a,b,art,steh};u.gk=g;u.gi=g.l.length;g.l.push(u)}
  let nr=0;for(const k in gr){const g=gr[k],q=bauteil(g.m||'holz',g.a,g.b,g.art);g.zu=new T.InstancedBufferAttribute(new Float32Array(g.l.length*2),2);g.l.forEach((u,i)=>g.zu.setXY(i,0,(nr++*.37)%1));q.setAttribute('zu',g.zu);g.netz=new T.InstancedMesh(q,g.m==='eis'&&g.art!=='kugel'?EIS:BAU,g.l.length);g.netz.castShadow=g.netz.receiveShadow=true;g.netz.frustumCulled=false;if(g.m==='eis')g.netz.renderOrder=2;sz.add(g.netz);R.weg.push(q)}
  R.wb=sim.us.filter(u=>u.kind==='rac').map((u,i)=>new IM.Waschbaer(sz,u,i));
  // Schleuder
  const S=R.schl={g:IM.schleuder(),l:IM.schlaufe(),b:[0,1].map(()=>new T.Mesh(IM.GEO.band||(IM.GEO.band=IM.bandGeo()),BAU))};S.g.position.x=K.SX;S.g.rotation.y=GD;S.l.castShadow=true;S.b.forEach(m=>m.castShadow=true);sz.add(S.g,S.l,...S.b);R.weg.push(S.g.geometry,S.l.geometry);
  R.igel={};R.warte=[];
  // Bruchstücke
  R.br={};for(const m of['holz','stein','eis']){const q=splitter[m](),n=90,i=new T.InstancedMesh(q,m==='eis'?EIS:BAU,n);q.setAttribute('zu',new T.InstancedBufferAttribute(new Float32Array(n*2).map((_,j)=>j%2?Math.random():0),2));i.castShadow=true;i.frustumCulled=false;i.count=0;sz.add(i);R.br[m]={i,l:[]};R.weg.push(q)}
  const kg=new T.SphereGeometry(1,24,16);R.knall=new T.Mesh(kg,new T.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));R.knall.visible=false;sz.add(R.knall);R.weg.push(kg,R.knall.material);
  this.sofort=true;return R}
 bruch(u,n,f){const R=this.spiel;if(!R||!R.br[u.m])return;const B=R.br[u.m],r=Math.random;for(let i=0;i<n;i++){if(B.l.length>=90)B.l.shift();const a=r()*7,v=(1+r()*3.4)*f,g=f>.8?(.16+r()*.3)*Math.min(1.3,.75+Math.max(u.w,u.h)*.22):.05+r()*.09;B.l.push({x:u.x+(r()-.5)*u.w*Math.abs(Math.cos(u.a||0))+(r()-.5)*u.h*Math.abs(Math.sin(u.a||0)),y:u.y+(r()-.5)*(u.w*Math.abs(Math.sin(u.a||0))+u.h*Math.abs(Math.cos(u.a||0))),z:(r()-.5)*1.3,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.7+2,vz:(r()-.5)*4.6*f,g,ax:V(r()-.5,r()-.5,r()-.5).normalize(),w:r()*6,vw:(r()-.5)*16,t:0,l:1.5+r()*.9})}}
 puff(x,y,r,o){o=o||{};const R=this.spiel;if(!R||R.teile.length>330)return;const n=o.n||4;for(let i=0;i<n;i++){const a=Math.random()*7,v=(o.v||.8)*(.5+Math.random());R.teile.push({k:0,x:x+Math.cos(a)*r*.4,y:y+Math.sin(a)*r*.3,z:(Math.random()-.5)*r*1.4+(o.z||0),vx:Math.cos(a)*v+(o.vx||0),vy:.35+Math.random()*.6+(o.vy||0),vz:(Math.random()-.5)*v*1.4,s:r*(.55+Math.random()*.6),f:o.f||(R.A.schnee?SCHNEE:STAUB),a:o.a||.6,w:Math.random()*6,t:0,l:.7+Math.random()*.6})}}
 sterne(x,y,r){const R=this.spiel;if(!R)return;for(let i=0;i<8;i++){const a=i/8*PI*2+Math.random()*.4;R.teile.push({k:1,x,y,z:.7,vx:Math.cos(a)*(2+Math.random()),vy:Math.sin(a)*2.2+1.6,vz:.6,s:.3+Math.random()*.16,f:GOLD,a:1,w:Math.random()*6,vw:3,t:0,l:.95,g:4})}}
 knall(x,y){const R=this.spiel;if(!R)return;R.knall.position.set(x,y,0);R.kt=.0001;for(let i=0;i<30;i++){const a=Math.random()*7,v=3+Math.random()*8;R.teile.push({k:2,x,y,z:0,vx:Math.cos(a)*v,vy:Math.sin(a)*v+1,vz:(Math.random()-.5)*8,s:.32,f:GLUT,a:1,w:0,t:0,l:.4+Math.random()*.5,g:9})}this.puff(x,y,1.7,{n:12,v:2.6,f:RAUCH,a:.75});this.puff(x,y,1.2,{n:7,v:1.6,f:GLUT,a:.85})}

 _teile(R,dt){const P=R.staub,G=R.glanz;P.leer();G.leer();R.t+=dt;R.teile=R.teile.filter(p=>(p.t+=dt)<p.l);for(const p of R.teile){if(p.g)p.vy-=p.g*dt;else{const k=Math.exp(-dt*2.2);p.vx*=k;p.vz*=k;p.vy*=Math.exp(-dt*.8)}p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.vw)p.w+=p.vw*dt;const q=p.t/p.l;if(p.k===2)G.neu(p.x,p.y,p.z,p.s*(1-q*.5),p.f,1-q,2);else if(p.k===1)P.neu(p.x,p.y,p.z,p.s*Math.min(1,p.t*9)*(q>.7?(1-q)/.3:1),p.f,1,1,p.w);else P.neu(p.x,p.y,p.z,p.s*(1+q*1.5),p.f,p.a*(1-q)*(1-q),0,p.w)}
  if(R.flocken){const[f,,v]=R.A.te,c=R.fc||(R.fc=hex(f));for(const o of R.flocken){const y=((o[1]-R.t*v*.8)%11+11)%11;P.neu(o[0]+Math.sin(R.t*.6+o[3])*.5,y,o[2],v===1?.17:v<.5?.13:.1,c,.85*Math.min(1,y),v===1?1:0,R.t*.8+o[3])}}
  if(R.kt>0){R.kt+=dt;const q=R.kt/.32;R.knall.visible=q<1;R.knall.scale.setScalar(.5+2*Math.sqrt(Math.min(1,q)));R.knall.material.opacity=Math.max(0,.9*(1-q));if(q>=1)R.kt=0}}
 _bruch(R,dt){for(const m in R.br){const B=R.br[m];B.l=B.l.filter(p=>(p.t+=dt)<p.l);B.l.forEach((p,i)=>{p.vy-=10*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.w+=p.vw*dt;const bo=p.g*.3;if(p.y<bo){p.y=bo;if(p.vy<0)p.vy*=-.32;p.vx*=.72;p.vz*=.72;p.vw*=.55}const k=p.g*Math.min(1,(p.l-p.t)/.35);B.i.setMatrixAt(i,_m.compose(_p.set(p.x,p.y,p.z),_q.setFromAxisAngle(p.ax,p.w),_s.set(k,k,k)))});B.i.count=B.l.length;B.i.instanceMatrix.needsUpdate=true}}

 // e: {al, state, held:{type,x,y,pull}, spr:{x,y}, queue:[type], qPos, bahn:[[x,y]], spur, alteSpur, blick, launch}
 zeige(e,dt){const R=this.spiel;if(!R)return;const al=e.al,le=(a,b)=>a+(b-a)*al,sim=R.sim,z=R.t;
  for(const k in R.gruppen){const g=R.gruppen[k];g.l.forEach((u,i)=>{if(u.dead){if(!u.fort){u.fort=1;g.netz.setMatrixAt(i,NULL)}return}g.netz.setMatrixAt(i,_m.compose(_p.set(le(u.px,u.x),le(u.py,u.y),0),_q.setFromAxisAngle(_z,le(u.pa,u.a)+(g.steh?PI/2:0)),_s.set(1,1,1)));if(u.kind==='block'){const d=u.hp<u.hp0*.34?1:u.hp<u.hp0*.67?.5:0;if(g.zu.getX(i)!==d){g.zu.setX(i,d);g.zu.needsUpdate=true}}});g.netz.instanceMatrix.needsUpdate=true}
  for(const w of R.wb){const u=w.u;if(u.dead){if(!w.fort){w.fort=1;w.weg()}continue}const v=u.b.getLinearVelocity(),f=Math.abs(v.x)+Math.abs(v.y);u.hit=Math.max(0,(u.hit||0)-dt*.25);w.bild(dt,le(u.px,u.x),le(u.py,u.y),le(u.pa,u.a)*.4,e.state==='lost'?'lacht':u.hit>.25||f>2.4?'au':e.blick&&Math.hypot(e.blick[0]-u.x,e.blick[1]-u.y)<4.5?'angst':'',e.blick)}
  // fliegende Igel
  for(const u of sim.us){if(u.kind!=='hedge')continue;if(u.dead){if(u.n3){R.sz.remove(u.n3);u.n3=null}continue}if(!u.n3){u.n3=IM.igelNetz(u.type);R.sz.add(u.n3)}
   const G=u.n3,x=le(u.px,u.x),y=le(u.py,u.y),r=u.r*1.05,gl=u.sp==='glide',t=u.t;G.position.set(x,y,0);const vx=u.x-u.px,vy=u.y-u.py,ri=Math.atan2(vy,vx||1e-6),st=t<.3?Math.sin(Math.min(1,t/.3)*PI)*.2:u.pierce>0?.22:0;
   _q.setFromAxisAngle(_z,ri);_q2.setFromAxisAngle(_z,-ri);G.rotation.set(0,0,0);G.k.rotation.set(0,-.3,0);if(gl){G.k.rotation.z=Math.sin(z*3)*.1;G.schirm.visible=true;G.schirm.rotation.z=Math.sin(z*3)*.1;G.schirm.position.y=.7;G.schirm.scale.setScalar(Math.min(1,(u.glideT||0)*5))}else{if(G.schirm)G.schirm.visible=false;if(u.pierce>0)G.rotation.z=ri;else G.rotation.z=le(u.pa,u.a)}G.scale.set(r*(1+st),r*(1-st*.5),r);
   if(u.pierce>0){R.glanz.neuS=1;R.teile.push({k:2,x:x-Math.cos(ri)*.3,y:y-Math.sin(ri)*.3,z:.1,vx:0,vy:0,vz:0,s:1,f:hex(0x9fc4ff),a:1,w:0,t:0,l:.22,g:.01})}}
  // Schlaufe und Bänder
  const S=R.schl,hp=e.held||e.spr,ra=e.held?K.HEDGE[e.held.type].r:.3,dx=K.SX-hp.x,dy=K.SY-hp.y,L0=Math.hypot(dx,dy);let wx=dx/(L0||1),wy=dy/(L0||1);const kk=sst(0,.5,L0);{wx=mix(.45,wx,kk);wy=mix(.9,wy,kk);const n=Math.hypot(wx,wy)||1;wx/=n;wy/=n}
  const wi=Math.atan2(wy,wx),rs=Math.max(ra,.28);S.l.position.set(hp.x,hp.y,0);S.l.rotation.set(0,0,wi);S.l.scale.set(rs,rs*(1-.12*Math.min(1,L0)),rs);S.g.rotation.z=-Math.min(.05,L0*.03)*Math.sign(dx||1)*(e.held?1:0);
  S.b.forEach((m,i)=>{const s=i?1:-1,a=V(K.SX+Math.sin(GD)*s*SCH.tz,SCH.ty-.2,Math.cos(GD)*s*SCH.tz),b=V(hp.x-wx*rs*.18+s*rs*.25,hp.y-wy*rs*.18,s*rs*1.1),l=a.distanceTo(b),d=mix(.062,.036,Math.min(1,L0/1.5));m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(_x,b.sub(a).normalize());m.scale.set(l,d*1.5,d)});
  // Igel in der Schlaufe
  const hal=t=>{if(R.ht!==t){if(R.hn)R.sz.remove(R.hn);R.hn=t?IM.igelNetz(t):null;R.ht=t;if(R.hn)R.sz.add(R.hn)}return R.hn};const hn=hal(e.held?e.held.type:null);
  if(hn){const h=e.held,r=ra*1.05,q=Math.min(1,L0/K.MAXPULL),zi=q>.93?.018:0;hn.position.set(h.x+(Math.random()-.5)*zi,h.y+(Math.random()-.5)*zi,0);hn.rotation.set(0,-.3*(1-q),h.sprung?-h.sprung*PI*2:L0>.12?wi:Math.sin(z*1.7)*.06);hn.scale.set(r*(1-.14*q),r*(1+.07*q),r*(1+.07*q))}
  // Warteschlange
  while(R.warte.length>e.queue.length){R.sz.remove(R.warte.shift().n)}e.queue.forEach((t,i)=>{let w=R.warte[i];if(!w||w.t!==t){if(w)R.sz.remove(w.n);w=R.warte[i]={t,n:IM.igelNetz(t),x:e.qPos(i).x};R.sz.add(w.n)}const q=e.qPos(i),r=K.HEDGE[t].r*.95,hu=e.state==='won'?Math.abs(Math.sin(z*6+i))*.35:Math.max(0,Math.sin(z*2.2-i*.9))**6*.12;w.x+=(q.x-w.x)*Math.min(1,dt*7);w.n.position.set(w.x,r*.9+hu,(i%2?-.28:.22));w.n.scale.set(r,r*(1+hu*.3),r);w.n.rotation.y=-.45+Math.sin(z*.8+i*2)*.15});
  // Ziellinie und Spuren
  const Z=R.ziel;Z.leer();const klein=Math.max(.85,Math.min(2,this.k.weit||1));
  // Tipp: goldene Bahn, Sterne zeigen, wo man tippt
  if(e.weiser){const B=e.weiser.bahn;for(let i=5;i<B.length;i+=3)Z.neu(B[i][0],B[i][1],0,(.2+.05*Math.sin(z*5-i*.16))*klein,GOLD,.95,3);e.weiser.tipp.forEach(([x,y])=>Z.neu(x,y,.1,(.72+.08*Math.sin(z*4))*klein,GOLD,1,1,Math.sin(z*1.6)*.2))}
if(e.alteSpur)e.alteSpur.forEach(p=>Z.neu(p.x,p.y,0,.13*klein,WEISS,.42,3));if(e.spur)e.spur.slice(0,-3).forEach(p=>Z.neu(p.x,p.y,0,.16*klein,WEISS,.8,3));if(e.bahn)e.bahn.forEach(([x,y],i)=>Z.neu(x,y,0,(.3-.12*i/e.bahn.length)*klein,CREME,1-.35*i/e.bahn.length,3));Z.fertig();
  this._bruch(R,dt);this._teile(R,dt);R.staub.fertig();R.glanz.fertig();this._male(R)}
 _male(R){const c=this.cam,k=this.k;GM.zeit.value+=1/60;_v.set(k.x+Math.sin(k.yaw)*1e4,k.y,k.z-Math.cos(k.yaw)*1e4).project(c);R.hu.uH.value=_v.y;R.hu.uX.value=k.yaw*.8+k.x*.004;R.hu.uV.value=this.B/this.H;const d=Math.hypot(k.y,k.z)/Math.cos(k.yaw);R.sz.fog.near=d+4;R.sz.fog.far=d+56;
  if(this.pr>1.2||++this.bildNr%2===0||this.gross!==R){this.gross=R;this.r.shadowMap.needsUpdate=true}this.r.render(R.sz,c)}
 // Bleibt es zu langsam, sinkt die Auflösung schrittweise
 messe(ms){if(ms>200)return;this.takt[0]+=ms;if(++this.takt[1]<60)return;const m=this.takt[0]/60;this.takt=[0,0];if(m>23&&this.pr>1){this.pr=Math.max(1,this.pr-.3);this.r.setPixelRatio(this.pr);this.r.setSize(this.B,this.H,false)}}

 // ---------- Startbild: Name aus Kisten und Steinen in derselben Landschaft ----------
 titel(sc){this.weg(this.start);const R=this.start=this.neuerRaum(O[sc],-6,6,sc+40,[]),sz=R.sz;R.st=[];
  const buch=(b,g,farbe,saum)=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.font='800 200px Spielschrift,serif';x.textAlign='center';x.lineJoin='round';const m=x.measureText(b),y=128+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;x.lineWidth=34;x.strokeStyle=saum;x.strokeText(b,128,y);x.fillStyle=farbe;x.fillText(b,128,y);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const mt=new T.MeshLambertMaterial({map:t,transparent:true,emissive:hex(farbe),emissiveMap:t,emissiveIntensity:.25});R.weg.push(t,mt);const n=new T.Mesh(new T.PlaneGeometry(g,g),mt);R.weg.push(n.geometry);return n};
  const teil=(m,L,H,art,x,y,v,b,f,s)=>{const G=new T.Group(),n=new T.Mesh(bauteil(m,L,H,art),BAU);n.castShadow=n.receiveShadow=true;G.add(n);R.weg.push(n.geometry);if(b){const q=buch(b,Math.min(L,H)*.92,f,s);n.geometry.computeBoundingBox();q.position.z=n.geometry.boundingBox.max.z+.012;G.add(q)}G.position.set(x,-50,0);sz.add(G);R.st.push({G,x,y,v,dr:(Math.sin(x*7+y)*.5)})};
  const k=.66,g=1.36;[...'schleuder'].forEach((b,i)=>teil('stein',k,k,'lieg',(i-4)*k,k/2,.1+Math.abs(i-4)*.05,b,'#ffffff','#26242c'));for(const s of[-1,1])teil('holz',k*4.5,.26,'lieg',s*k*2.25,k+.13,.5);[...'Igel'].forEach((b,i)=>teil('holz',g,g,'buch',(i-1.5)*g*1.02,k+.26+g/2,.75+i*.12,b,'#fff3d4','#4a1e08'));
  R.top=k+.26+g;R.ig=IM.igelNetz('igel');sz.add(R.ig);R.ig.scale.setScalar(.56);R.wa=new IM.Waschbaer(sz,{r:.6,s:1,hat:0},1);R.wa.dreh=0;R.bt=0;R.sc=sc;this.sofort=true;return R}
 titelBild(dt,rand,ruhig){const R=this.start;if(!R)return;R.bt+=dt;const t=ruhig?99:R.bt,hu=u=>{u=Math.max(0,Math.min(1,u));if(u<.62)return(u/.62)**2;return 1-.05*Math.sin((u-.62)/.38*PI)};
  for(const s of R.st){const u=hu((t-s.v)/.5);if(t<s.v){s.G.position.y=-50;continue}s.G.position.y=s.y+(1-u)*7;s.G.rotation.z=(1-u)*s.dr;if(u>=.62&&!s.da){s.da=1;if(!ruhig)for(let i=0;i<3;i++)R.teile.push({k:0,x:s.x+(Math.random()-.5)*.6,y:s.y-.3,z:.9,vx:(Math.random()-.5)*2,vy:.4,vz:.6,s:.4,f:R.A.schnee?SCHNEE:STAUB,a:.6,w:Math.random()*6,t:0,l:.7})}}
  const u=Math.max(0,Math.min(1,(t-1.45)/.85)),x=mix(-8,.68,u),y=mix(.4,R.top+.5,u)+Math.sin(u*PI)*1.7,at=Math.sin(t*2.4)*.02;R.ig.position.set(x,y,.1);R.ig.rotation.set(0,u<1?-.3:-.75+Math.sin(t*.7)*.12,u<1?-(1-u)*9:0);R.ig.scale.set(.56*(1-at),.56*(1+at),.56);
  // Der Waschbär lugt hinter den Kisten hervor, sobald der Igel sitzt
  const w=sst(2.6,3.1,t)*(1-sst(.86,.93,((t-2.6)/7)%1)*(1-sst(.95,.99,((t-2.6)/7)%1)));R.wa.bild(dt,-1.42,R.top-.75+w*1.12,0,'',[x+3,y]);R.wa.W.position.z=-.9;
  const br=this.B>this.H*1.1?3.6:3.05,P=[];for(const X of[-br,br])for(const Y of[0,R.top+1.35])P.push([X,Y,.8]);this.kamera(this.lage(P,.1+Math.sin(t*.23)*.05,.13,rand,30),dt,3);this._teile(R,dt);R.staub.fertig();R.glanz.fertig();this._male(R)}
}
window.IgelWelt={Welt,O,sst,geht(){try{const c=document.createElement('canvas');return!!(window.WebGLRenderingContext&&c.getContext('webgl2'))}catch(e){return false}}};
})();
