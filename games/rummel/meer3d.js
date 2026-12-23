// Meeresgrund in 3D: Bullauge mit Strudel, Quallen, Muscheln, Korallen, Truhe und die Krake (klein oben, groß zu Besuch)
(()=>{
const RP=globalThis.RP,B=RP.b3;if(!B)return;
const{T,std,col,farbe,index,rohr,dreh,at,mix,cl,sst,rein,netz,glas,licht,M,scene}=B,S=RP.S,TB=RP.T,PI=Math.PI,TAU=PI*2,hyp=Math.hypot;
let sa=11;const rnd=()=>(sa=sa*16807%2147483647)/2147483647;
const zeit={value:0};

// ---------- Lichtnetz der Wasseroberfläche wandert über die Platte ----------
B.platteM.onBeforeCompile=s=>{s.uniforms.uZ=zeit;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vPl;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPl=position.xz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 varying vec2 vPl;uniform float uZ;
 float netzL(vec2 p,float t){vec2 i=p;float c=1.;for(int n=0;n<3;n++){float q=t*(1.-3.5/float(n+1));i=p+vec2(cos(q-i.x)+sin(q+i.y),sin(q-i.y)+cos(q+i.x));c+=1./length(vec2(p.x/(sin(i.x+q)/.006),p.y/(cos(i.y+q)/.006)));}c/=3.;c=1.17-pow(c,1.4);return pow(abs(c),8.);}`)
 .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float k=netzL(mod(vPl*.030,6.2831)-250.,uZ*.35);totalEmissiveRadiance+=min(k,1.2)*vec3(.10,.24,.25)*(.4+diffuseColor.rgb);}')};

// ---------- Werkstoffe der Meerestiere ----------
// Haut: weich durchscheinender Rand, dazu die Leuchtpunkte aus der Karte
const haut=(o)=>{const m=std(Object.assign({roughness:.3,metalness:0,envMapIntensity:.75},o));m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','{float f=1.-abs(dot(normalize(vViewPosition),normalize(normal)));outgoingLight+=diffuseColor.rgb*vec3(1.2,.85,.7)*pow(f,2.2)*.8;}\n#include <opaque_fragment>')};return m};
const gelee=glas('#ff8fd0',.42,{roughness:.1,rand:.6}),geleeR=std({color:0xff5fb0,emissive:0xff3fa0,emissiveIntensity:.55,roughness:.3});

// ---------- Bullauge ----------
const CX=188,CY=662,BR=61;let wasser,scheibe;
function bullauge(){B.loch.push([CX,CY,BR]);
 rein(M.gold,at(dreh([[BR-3,-3],[BR-3,2.4],[BR-1,3.8],[BR+6,3.8],[BR+9,2.2],[BR+10,0]],72),CX,0,CY));
 for(let i=0;i<14;i++){const a=i/14*TAU;rein(M.chrom,at(dreh([[0,2],[1.6,1.6],[2.4,0]],10),CX+(BR+3)*Math.cos(a),3.7,CY+(BR+3)*Math.sin(a)))}
 netz(at(farbe(dreh([[BR-2,-70],[BR-2,0]],48),(q,x,y)=>q.set('#0a6a86').multiplyScalar(cl(1+y/75,.15,1))),CX,0,CY),M.lack,{wirf:false});
 // Wassertrichter
 const P=[];for(let i=0;i<=26;i++){const u=i/26,r=mix(3,BR-2,u);P.push([r,-6-58*Math.pow(1-u,2.3)])}
 const m=new T.ShaderMaterial({uniforms:{uZ:zeit,uD:{value:0},uK:{value:0}},vertexShader:`varying vec3 vP;varying vec3 vN;varying vec3 vV;void main(){vP=position;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`varying vec3 vP;varying vec3 vN;varying vec3 vV;uniform float uD,uK,uZ;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){float r=length(vP.xz)/59.,a=atan(vP.z,vP.x);float w=a+uD+2.6*log(r+.06);vec2 q=vec2(cos(w),sin(w));
   float s=n(q*3.2+vec2(r*5.,0.))*.6+n(q*7.+vec2(0.,r*11.+uZ*.5))*.4;float arm=.5+.5*sin(w*3.+s*2.6);
   vec3 tief=vec3(.0,.055,.12),mitt=vec3(.0,.36,.48),hell=vec3(.25,.85,.88);vec3 c=mix(tief,mitt,smoothstep(.08,.75,r));c=mix(c,hell,smoothstep(.35,.95,arm)*.55*smoothstep(.1,.5,r));
   float sch=smoothstep(.62,.9,arm*.6+s*.62);c=mix(c,vec3(.9,1.,1.),sch*smoothstep(.16,.6,r)*.9);
   vec3 N=normalize(vN+vec3(q.x,0.,q.y)*(s-.5)*.9);float sp=pow(max(0.,dot(reflect(-normalize(vec3(-.4,1.,-.5)),N),vV)),40.);c+=sp*.8;c*=.55+.6*smoothstep(0.,.9,r);c+=vec3(.0,.35,.38)*uK*(.35+.4*arm);
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`});
 wasser=netz(dreh(P,72),m,{wirf:false,nimm:false});wasser.position.set(CX,0,CY);const I=wasser.geometry.index;m.side=T.DoubleSide;
 scheibe=netz(new T.CircleGeometry(BR-2,48),glas('#bff4ff',.05,{roughness:.03,rand:.15}),{wirf:false,nimm:false});scheibe.rotation.x=-PI/2;scheibe.position.set(CX,.6,CY);scheibe.renderOrder=2}

// ---------- Quallen ----------
const quallen=[];
function quallenBau(){for(const b of S.bumpers){const g=new T.Group(),r=b.r;
 netz(dreh([[r+5,0],[r+5,2],[r+3.6,3.4],[r-1,3.4],[r-3,2.4]],40),M.chrom,{in:g});
 // Schirm aus klarem Gelee mit gewelltem Saum, innen ein leuchtender Kern
 const sg=new T.SphereGeometry(1,48,24,0,TAU,0,PI*.62),p=sg.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const a=Math.atan2(z,x),q=hyp(x,z),u=1-(y+.36)/1.36,w=sst(.55,1,u);const k=1+w*.09*Math.sin(a*12);p.setXYZ(i,x*(r+3.5)*k,(y*.92+.12)*(r+4)+w*1.6*Math.cos(a*12),z*(r+3.5)*k)}sg.computeVertexNormals();
 const dom=new T.Group();dom.position.y=13;g.add(dom);const s1=netz(sg,gelee,{in:dom,wirf:true,nimm:false});s1.renderOrder=4;
 const kern=netz(new T.SphereGeometry(r*.5,20,14),geleeR.clone(),{in:dom,wirf:false});kern.scale.set(1,.75,1);kern.position.y=3;
 for(let i=0;i<4;i++){const a=i/4*TAU+PI/4,q=netz(new T.TorusGeometry(r*.24,1.3,8,18),kern.material,{in:dom,wirf:false});q.position.set(Math.cos(a)*r*.44,r*.62,Math.sin(a)*r*.44);q.rotation.x=PI/2}
 for(let i=0;i<10;i++){const a=i/10*TAU,L=[];for(let j=0;j<=8;j++){const u=j/8;L.push([Math.cos(a)*(r*.74+1.8*Math.sin(u*7+i)),mix(6,-9,u),Math.sin(a)*(r*.74+1.8*Math.cos(u*7+i))])}netz(rohr(L,u=>mix(1.5,.6,u),6),kern.material,{in:dom,wirf:false})}
 scene.add(g);quallen.push({b,g,dom,kern,s1})}}

// ---------- Muscheln mit Perle ----------
function schale(R0,wolb){const g=new T.BufferGeometry(),P=[],I=[],C=[],nu=60,nv=14,q=new T.Color();for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=i/nu,v=j/nv,a=mix(-1.12,1.12,u),rip=Math.abs(Math.sin(u*PI*9)),rr=R0*v*(1+.045*(rip-.5)*v)*(1-.1*Math.pow(Math.abs(a)/1.12,3)),h=wolb*Math.sin(Math.pow(v,.75)*PI*.62)*Math.cos(a*.95)+rip*1.05*v;P.push(Math.sin(a)*rr*1.12,h,-R0*.45+Math.cos(a)*rr*1.05);
  q.set('#fff3e6').lerp(col('#ff9db4'),.25+.6*sst(.1,.9,v)*(1-rip*.55)).lerp(col('#d9568f'),(1-sst(0,.2,v))*.6);C.push(q.r,q.g,q.b)}
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+1,c=a+nv+1,d=c+1;I.push(a,b,c,b,d,c)}g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g}
const muscheln=[],schalM=std({vertexColors:true,roughness:.25,metalness:.12,envMapIntensity:1.1,side:T.DoubleSide});
const perlM=()=>std({color:0xfdf4f2,roughness:.12,metalness:.35,envMapIntensity:1.5,emissive:0xff8fd0,emissiveIntensity:0});
function muschelnBau(){for(const q of S.gondolas){const g=new T.Group(),r=q.r*1.42;netz(dreh([[r*.7,0],[r*.7,2],[r*.55,3]],24),M.gold,{in:g});
 const u=netz(schale(r,-4.5),schalM,{in:g});u.position.set(0,7,0);const o=new T.Group();o.position.set(0,7,-r*.42);g.add(o);const os=netz(schale(r,5),schalM,{in:o});os.position.set(0,0,r*.42);o.rotation.x=-1.15;
 const pe=netz(new T.SphereGeometry(q.r*.52,24,18),perlM(),{in:g});pe.position.set(0,q.r*.52+5,r*.12);scene.add(g);muscheln.push({q,g,o,pe,auf:0})}}

// ---------- Korallen, Seegras, Steine ----------
function koralle(x,z,h,c1,c2,n=7,gross=1){const A=col(c1),Z=col(c2),fc=(q,X,y)=>q.copy(A).lerp(Z,sst(h*.35,h*1.05,y));
 rein(M.matt,at(new T.SphereGeometry(h*.26*gross,14,10),x,h*.08,z),c1);
 for(let i=0;i<n;i++){const a=i/n*TAU+rnd()*.5,l=h*(i%2?.72:1)*(.85+rnd()*.3),sp=h*.42*gross*(i%2?1:.55),P=[];for(let j=0;j<=6;j++){const u=j/6;P.push([x+Math.cos(a)*sp*Math.pow(u,.8)+Math.sin(u*5+i)*.5,1+l*u,z+Math.sin(a)*sp*Math.pow(u,.8)])}
  rein(M.matt,rohr(P,u=>h*.105*(1-.25*u),8),fc);const e=P[6];rein(M.matt,at(new T.SphereGeometry(h*.125,10,8),e[0],e[1],e[2]),c2)}}
function stein(x,z,r,c='#5b7f86'){const g=new T.IcosahedronGeometry(r,2),p=g.attributes.position,w=rnd()*9;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),k=1+.13*Math.sin(X/r*3+w)+.1*Math.sin(Z/r*4+w*2)+.08*Math.sin(Y/r*5);p.setXYZ(i,X*k,Y*k*.62,Z*k)}g.computeVertexNormals();rein(M.matt,at(g,x,r*.3,z),(q,X,Y,Z,n)=>q.set(c).multiplyScalar(.62+.5*Math.max(0,n)))}
function gras(x,z,h,c='#2fbf8a'){for(let k=0;k<4;k++){const P=[],w=rnd()*6,a=rnd()*TAU,ox=(rnd()-.5)*7,oz=(rnd()-.5)*6;for(let i=0;i<=8;i++){const u=i/8;P.push([x+ox+Math.sin(u*4+w)*3*u+Math.cos(a)*u*6,h*(.7+.1*k)*u,z+oz+Math.cos(u*3+w)*2*u])}rein(M.lack,rohr(P,u=>1.7*(1-u*.85),6),(q,X,y)=>q.set('#0f6f63').lerp(col(c),sst(0,h,y)))}}
function schmuck(){for(const p of TB.pins)B.pfosten(p.x,p.y,5);
 // Randstreifen außerhalb der Bauchwände
 for(const[x,z,h,a,b]of[[8,520,22,'#d8426c','#ffb0bf'],[24,552,15,'#e08b2e','#ffe19a']])koralle(x,z,h,a,b,8);}

// ---------- Schatztruhe ----------
let truheL=0;
function truhe(){const x=17,z=611,holz='#9a5a2c',f=(q,X,Y,Z)=>q.set(Math.sin(Y*2.1)>.55?'#6f3d1a':holz);const g0=[],put=(g,c,m=M.lack)=>{at(g,0,0,0,0,PI/2+.12);at(g,x,0,z);rein(m,g,c)};
 put(at(new T.RoundedBoxGeometry(46,17,27,2,2),0,8.5,0),f);
 const de=new T.CylinderGeometry(13.5,13.5,46,24,1,false,0,PI);at(de,0,0,0,0,0,PI/2);at(de,0,20,-11,-.75);put(de,f);
 for(const k of[-17,0,17]){put(at(new T.RoundedBoxGeometry(4,18,28.6,2,1),k,8.7,0),'#fff',M.gold);const t=new T.TorusGeometry(13.9,1.5,8,20,PI);at(t,0,0,0,0,PI/2);at(t,k,20,-11,-.75);put(t,'#fff',M.gold)}
 for(let i=0;i<46;i++){const a=rnd()*38-19,b=rnd()*18-9,y=17+3.5*(1-Math.abs(a)/22)+rnd()*2.5;if(i%5===0)put(at(new T.SphereGeometry(2.7,12,10),a,y+1,b),'#fff6f2',M.perl);else put(at(new T.CylinderGeometry(3,3,.9,14),a,y,b,rnd()*.9-.45,0,rnd()*.9-.45),'#fff',M.gold)}
 // Eingang in der Wand
 const s=TB.scoops[0];rein(M.dunkel,at(new T.CylinderGeometry(12,12,.6,28),s.x-4,.5,s.y));rein(M.gold,at(new T.TorusGeometry(12.6,1.7,10,30),s.x-4,1.2,s.y,PI/2))}
// ---------- Muschelhöhle hinter den Buchstaben ----------
let hoehle;
function bude(){const s=TB.scoops[1];rein(M.dunkel,at(new T.CylinderGeometry(13,13,.6,30),s.x,.5,s.y));rein(M.gold,at(new T.TorusGeometry(13.6,1.6,10,34),s.x,1.1,s.y,PI/2));
 hoehle=new T.Group();const g=netz(schale(31,11),schalM,{in:hoehle});g.position.set(0,0,14);hoehle.position.set(168,5,388);hoehle.rotation.set(-1.2,0,0);scene.add(hoehle);
 for(const[x,z]of[[140,384],[200,408],[146,372]]){const p=netz(new T.SphereGeometry(4.2,18,14),perlM(),{});p.position.set(x,4.5,z)}}

// ---------- Nautilus: großes Schneckenhaus über der Windung der blauen Bahn, die Kugel taucht hinein und kommt vorn heraus ----------
let nautilus;function nautilusBau(){const N=150,win=2.35*TAU,P=[],rf=u=>1.6+17*Math.pow(u,1.55);for(let i=0;i<=N;i++){const u=i/N,a=-.35-win*(1-u),q=1+25*Math.pow(u,1.45);P.push([Math.cos(a)*q,9*(1-u),Math.sin(a)*q])}
 const g=rohr(P,rf,26),m=27;const cr=col('#fff0d8'),br=col('#c4431f'),go=col('#f0a94a');farbe(g,(c,x,y,z,n,i)=>{const u=Math.floor(i/m)/N,j=(i%m)/26*TAU,st=Math.sin(Math.pow(u,1.15)*64+Math.sin(j)*1.1);c.copy(cr).lerp(go,.25+.2*Math.sin(j));c.lerp(br,sst(.05,.4,st)*sst(1,.72,u)*(.55+.45*Math.sin(j)))});
 nautilus=new T.Group();const h=netz(g,M.perl,{in:nautilus});h.scale.y=.82;
 const e=P[N],w=-.35+PI/2;const ri=netz(new T.TorusGeometry(rf(1),1.7,10,34),M.gold,{in:nautilus});ri.position.set(e[0],e[1],e[2]);ri.rotation.y=-w+PI/2;ri.scale.y=.82;const du=netz(new T.CircleGeometry(rf(1)-.4,30),M.dunkel,{in:nautilus,wirf:false});du.position.copy(ri.position);du.rotation.y=-w+PI/2;du.scale.y=.82;
 nautilus.position.set(322,80,430);nautilus.rotation.y=-1.35;scene.add(nautilus)}

// ---------- Tiefenmesser rechts, Perlenziele, Drehschild ----------
let saeule,glocke,schildR;const ziele=[];
function anzeigen(){const l=TB.lukas,x=l.tx,z0=l.ty0,z1=l.ty1,L=z0-z1;const gl=glas('#c9fbff',.16,{rand:.7});const g=new T.CapsuleGeometry(5.4,L-6,8,20);at(g,x,9,(z0+z1)/2,PI/2);rein(gl,g);
 const f=new T.CylinderGeometry(3.7,3.7,1,16);at(f,0,.5,0);saeule=netz(f,std({color:0xffb347,emissive:0xff6a3a,emissiveIntensity:.9,roughness:.3}),{wirf:false});saeule.rotation.x=-PI/2;saeule.position.set(x,9,z0-4);
 for(const z of[z0,(z0+z1)/2,z1])rein(M.gold,at(new T.TorusGeometry(6,1.3,8,22),x,9,z,0,0,0));
 glocke=netz(dreh([[0,11],[2.4,10.6],[5,8.4],[6.2,4],[8.6,1],[9,0]],26),M.gold);glocke.position.set(x,7,z1-15);glocke.rotation.x=.35;
 {const P=[[l.ax,10,l.ay],[l.bx,10,l.by]];rein(M.gummi,rohr([0,.25,.5,.75,1].map(u=>[mix(P[0][0],P[1][0],u),10,mix(P[0][2],P[1][2],u)]),4.6,12))}
 for(const t of TB.shoot){const g=new T.Group(),dx=188-t.x,nx=Math.sign(dx);const nn=t.s,tx=nn.bx-nn.ax,tz=nn.by-nn.ay,ll=hyp(tx,tz);let ax=-tz/ll,az=tx/ll;if(ax*nx<0){ax=-ax;az=-az}g.position.set(t.x+ax*3,13,t.y+az*3);g.rotation.y=Math.atan2(ax,az);
  const ri=netz(new T.TorusGeometry(7,2,10,26),M.gold,{in:g});const m=perlM();m.color=col('#eafffb');m.emissive=col('#35ffb0');const p=netz(new T.SphereGeometry(5.6,20,16),m,{in:g});p.scale.z=.6;p.position.z=.6;g.rotation.x=0;scene.add(g);ziele.push({g,m,t})}
 schildR=new T.Group();const pl=netz(farbe(new T.RoundedBoxGeometry(26,18,1.6,3,.7),'#e5382f'),M.lack,{in:schildR});const e=netz(new T.TorusGeometry(5,1.3,8,18),M.gold,{in:schildR});e.position.z=.9;schildR.position.set(29,19,330);scene.add(schildR);rein(M.chrom,rohr([[12,2,330],[12,19,330],[29,19,330],[46,19,330],[46,2,330]],1.1,6))}

// ---------- Krake ----------
// Form des Kopfes als Strahl aus der Mitte: großer Mantel, eingezogene Stirn, breites Gesicht
const kopfR=(x,y,z)=>{const e=(cx,cy,cz,a,b,c)=>{const A=x*x/a/a+y*y/b/b+z*z/c/c,H=-(x*cx/a/a+y*cy/b/b+z*cz/c/c),C=cx*cx/a/a+cy*cy/b/b+cz*cz/c/c-1,q=H*H-A*C;return q<0?0:(-H+Math.sqrt(q))/A};
 const p=7,r1=e(0,.36,-.1,.98,1.02,.92),r2=e(0,-.36,.12,.92,.58,.8);return Math.pow(Math.pow(r1,p)+Math.pow(r2,p),1/p)};
const vorn=(x,y)=>{let z=.9;for(let i=0;i<12;i++){const l=hyp(x,y,z),r=kopfR(x/l,y/l,z/l);z*=1+(r/l-1)*.8}return z};
let hautK,leuchtK;
function hautKarte(){const w=1024,h=512,mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},a=mk(),b=mk(),g=a.getContext('2d'),e=b.getContext('2d');
 const l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,'#a3140f');l.addColorStop(.3,'#d92a1c');l.addColorStop(.58,'#f2512a');l.addColorStop(1,'#ffa04a');g.fillStyle=l;g.fillRect(0,0,w,h);
 e.fillStyle='#000';e.fillRect(0,0,w,h);const X=w*.25;
 const we=(x,y,r,c,ry=r)=>{g.save();g.translate(x,y);g.scale(1,ry/r);const q=g.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,c);q.addColorStop(1,'rgba(255,150,80,0)');g.fillStyle=q;g.beginPath();g.arc(0,0,r,0,TAU);g.fill();g.restore()};
 we(X,h*.66,190,'rgba(255,176,92,.8)',110);for(const s of[-1,1])we(X+s*102,h*.64,46,'rgba(255,40,70,.6)',34);
 for(let i=0;i<260;i++){const x=rnd()*w,y=h*(.03+rnd()*.72),r=(3+rnd()*13)*(y<h*.45?1:.6);if(hyp((x-X)/170,(y-h*.6)/90)<1)continue;g.fillStyle=`rgba(${rnd()<.5?'120,8,14':'90,4,20'},${.22+rnd()*.25})`;g.beginPath();g.ellipse(x,y,r/Math.max(.35,Math.sin(y/h*PI)),r,0,0,TAU);g.fill()}
 for(let i=0;i<120;i++){const x=rnd()*w,y=h*(.06+rnd()*.42),r=2+rnd()*5.5,sx=r/Math.max(.35,Math.sin(y/h*PI));if(hyp((x-X)/150,(y-h*.6)/80)<1)continue;g.fillStyle='rgba(255,214,110,.95)';g.beginPath();g.ellipse(x,y,sx*.75,r*.75,0,0,TAU);g.fill();const q=e.createRadialGradient(x,y,0,x,y,sx*1.7);q.addColorStop(0,'rgba(255,190,70,.75)');q.addColorStop(.4,'rgba(230,120,30,.35)');q.addColorStop(1,'rgba(120,20,0,0)');e.fillStyle=q;e.fillRect(x-20-sx,y-20,40+2*sx,40)}
 hautK=new T.CanvasTexture(a);leuchtK=new T.CanvasTexture(b);for(const t of[hautK,leuchtK]){t.colorSpace=T.SRGBColorSpace;t.wrapS=1000;t.anisotropy=4}}
let augeT;function augeKarte(){const s=B.schild(64,64,(g,w)=>{g.fillStyle='#fffdf8';g.fillRect(0,0,w,w)},4),g=s.g;g.fillStyle='#fffdf8';g.fillRect(0,0,64,64);
 // u=.25,v=.5 ist vorn
 const x=16,y=32,r=(R,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,R*.5,R,0,0,TAU);g.fill()};r(14.5,'#1d2b52');const q=g.createRadialGradient(x,y+4,1,x,y,13);q.addColorStop(0,'#a8fff0');q.addColorStop(.5,'#23c7c4');q.addColorStop(1,'#0a6f8c');r(13,q);r(8,'#120a26');augeT=s.t;s.t.needsUpdate=true}
class Krake{constructor(gr,arme,opt={}){this.gr=gr;const g=this.g=new T.Group(),k=this.k=new T.Group();g.add(k);k.scale.setScalar(gr);
 const m=this.haut=haut({map:hautK,emissiveMap:leuchtK,emissive:col('#ffffff'),emissiveIntensity:.9});
 const s=new T.SphereGeometry(1,72,54),p=s.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),l=hyp(x,y,z)||1,r=kopfR(x/l,y/l,z/l);p.setXYZ(i,x/l*r,y/l*r,z/l*r)}s.computeVertexNormals();{const n=s.attributes.normal,w=73;for(let j=0;j<=54;j++){const a=j*w,b=a+72,x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=hyp(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l)}}
 this.kopf=netz(s,m,{in:k});
 // Augen mit Lidern
 this.aug=[];const lidM=haut({color:0xd8341f});for(const q of[-1,1]){const x=q*.37,y=-.1,z=vorn(x,y),a=new T.Group();a.position.set(x,y,z-.12);k.add(a);const au=netz(new T.SphereGeometry(.27,28,22),std({map:augeT,roughness:.05,envMapIntensity:1.4}),{in:a});
  const gl=netz(new T.SphereGeometry(.05,10,8),new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}),{in:a,wirf:false});gl.position.set(-.08,.12,.235);
  const lo=netz(new T.SphereGeometry(.292,28,14,0,TAU,0,PI*.5),lidM,{in:a}),lu=netz(new T.SphereGeometry(.288,28,14,0,TAU,PI*.5,PI*.5),lidM,{in:a});
  const br=[];for(let i=0;i<=10;i++){const u=i/10*2-1;br.push([u*.26,.09*(1-u*u),.05*(1-u*u)])}const b=netz(rohr(br,u=>.055*(1-.55*Math.pow(Math.abs(u*2-1),2)),8),haut({color:0x7a0c12}),{in:k});b.position.set(x,y+.33,vorn(x,y+.33)+.02);
  const la=[];for(let i=0;i<=14;i++){const u=i/14*2-1;const X=x+u*.22,Y=y-.06+.2*(1-u*u);la.push([X,Y,vorn(X,Y)+.035])}const lb=netz(rohr(la,u=>.05*(1-.5*Math.pow(Math.abs(u*2-1),3)),8),std({color:0x3a0508,roughness:.4}),{in:k,wirf:false});
  this.aug.push({a,au,lo,lu,b,lb,gl,q,by:b.position.y})}
 // Münder: mürrisch, kichernd, lachend, staunend
 const mund=(f,zu,tz,lip)=>{const g=new T.Group(),n=40,A=[];for(let i=0;i<n;i++)A.push(f(i/n));if(!zu){const P=[],I=[],C=[];const cx=A.reduce((a,q)=>a+q[0],0)/n,cy=A.reduce((a,q)=>a+q[1],0)/n;const put=(x,y,d,c)=>{P.push(x,y,vorn(x,y)+d);const q=col(c);C.push(q.r,q.g,q.b)};put(cx,cy,.012,'#2b0618');for(const[s,c]of[[.6,'#3a0820'],[1,'#7a1636']])for(const q of A)put(mix(cx,q[0],s),mix(cy,q[1],s),.014,c);for(let i=0;i<n;i++){const j=(i+1)%n;I.push(0,1+i,1+j,1+i,1+n+i,1+j,1+j,1+n+i,1+n+j)}const h=new T.BufferGeometry();h.setAttribute('position',new T.Float32BufferAttribute(P,3));h.setAttribute('color',new T.Float32BufferAttribute(C,3));h.setIndex(I);h.computeVertexNormals();const qq=netz(h,std({vertexColors:true,roughness:.35,side:T.DoubleSide}),{in:g,wirf:false});
   if(tz){const y=cy-tz*.62,zu=netz(new T.SphereGeometry(tz,20,12),std({color:0xff6f8f,roughness:.3}),{in:g,wirf:false});zu.scale.set(1.25,.55,.35);zu.position.set(0,y,vorn(0,y)+.01);const ya=Math.max(...A.map(q=>q[1])),za=netz(new T.RoundedBoxGeometry(.2,.085,.05,2,.02),std({color:0xfffaf0,roughness:.2}),{in:g,wirf:false});za.position.set(.03,ya-.05,vorn(0,ya-.05)+.02)}}
  const L=(zu?A:[...A,A[0]]).map(q=>[q[0],q[1],vorn(q[0],q[1])+.02]);netz(rohr(L,zu?u=>.045*(1-.5*Math.pow(Math.abs(u*2-1),4)):lip||.042,8,!zu),zu?std({color:0x5a0a10,roughness:.4}):haut({color:0xff7a4a}),{in:g,wirf:false});k.add(g);return g};
 const yM=-.52,lach=(w,h)=>u=>{if(u<.5){const t=u*4-1;return[t*w,yM+.07*t*t]}const t=1-(u-.5)*4;return[t*w,yM+.07*t*t-h*Math.pow(Math.max(0,1-t*t),.55)]};
 this.mund=[mund(u=>{const t=u*2-1;return[t*.2,yM-.08*t*t]},true),mund(lach(.26,.2),false,.13),mund(lach(.37,.33),false,.2),mund(u=>[.13*Math.cos(u*TAU),yM-.04+.16*Math.sin(u*TAU)],false,0,.05)];
 k.rotation.x=-.98;k.position.y=gr*.62;
 // Arme
 this.arme=arme.map((a,i)=>new Arm(g,a.w0*1,a.w1,a.n||44));scene.add(g);this.f=-1;this.bl=2}
 gesicht(f){if(f===this.f)return;this.f=f;this.mund.forEach((m,i)=>m.visible=i===f);for(const a of this.aug){const z=f===2;a.a.visible=!z;a.lb.visible=z}}
 blick(tx,tz,x,z,dt,lid){const dx=cl((tx-x)/170,-1,1),dy=cl((z-tz)/170,-1,1);this.lx=mix(this.lx||0,dx,Math.min(1,dt*7));this.ly=mix(this.ly||0,dy,Math.min(1,dt*7));this.bl-=dt;let zu=0;if(this.bl<.16)zu=Math.sin(cl(this.bl/.16,0,1)*PI);if(this.bl<=0)this.bl=1.6+Math.random()*3.4;
  for(const a of this.aug){a.au.rotation.set(-this.ly*.42,this.lx*.5,0);const f=this.f,o=f===0?-.2:f===3?-1.05:-.55;a.lo.rotation.x=mix(o,.3,zu);a.lu.rotation.x=mix(f===1?.42:f===3?1:.72,.3,zu);a.lo.rotation.z=f===0?a.q*.3:0;const by=f===0?-.05:f===3?.12:.05;a.b.position.y=mix(a.b.position.y,a.by+by,.2);a.b.rotation.z=mix(a.b.rotation.z,f===0?a.q*.42:a.q*-.14,.2)}}}
// Ein Arm: Schlauch, der jedes Bild neu gelegt wird, unten heller, mit zwei Reihen Saugnäpfen
const napfG=()=>at(dreh([[.15,.1],[.5,.12],[.72,.5],[1,.42],[1.02,.1],[.8,0]],14),0,0,0);let napfM,armM;
class Arm{constructor(g,w0,w1,n){this.w0=w0;this.w1=w1;this.n=n;const k=this.kr=14,m=k+1,V=(n+1)*m,I=[],C=new Float32Array(V*3),q=new T.Color();this.P=new Float32Array(V*3);this.N=new Float32Array(V*3);
 const A=col('#cf2418'),Z=col('#f2552b'),U=col('#ffc46a'),K=col('#8a0d12');for(let i=0;i<=n;i++)for(let j=0;j<=k;j++){const u=i/n,a=j/k*TAU,h=Math.sin(a);q.copy(A).lerp(Z,u);const fl=Math.sin(i*1.7+j*2.3)*Math.sin(i*.9-j*1.1);if(h>.1&&fl>.45)q.lerp(K,.5);q.lerp(U,1-sst(-.55,-.05,h));q.toArray(C,(i*m+j)*3)}
 for(let i=0;i<n;i++)for(let j=0;j<k;j++){const a=i*m+j,b=a+1,c=a+m,d=c+1;I.push(a,b,c,b,d,c)}
 const h=this.h=new T.BufferGeometry();h.setAttribute('position',new T.BufferAttribute(this.P,3).setUsage(T.DynamicDrawUsage));h.setAttribute('normal',new T.BufferAttribute(this.N,3).setUsage(T.DynamicDrawUsage));h.setAttribute('color',new T.BufferAttribute(C,3));h.setIndex(I);
 armM=armM||haut({vertexColors:true});napfM=napfM||std({color:0xffdf9a,roughness:.3,envMapIntensity:.8});this.q=netz(h,armM,{in:g});this.q.frustumCulled=false;this.sn=2*Math.floor(n*.42);this.s=new T.InstancedMesh(napfG(),napfM,this.sn);this.s.frustumCulled=false;this.s.castShadow=false;this.s.receiveShadow=true;g.add(this.s);this.m=new T.Matrix4();this.X=new T.Vector3();this.Y=new T.Vector3();this.Z=new T.Vector3()}
 // L: Mittellinie [x,y,z] mit beliebig vielen Punkten; dreh: wohin die Saugnäpfe zeigen (+1/-1 = Seite der Einrollung)
 leg(L,f=1,seite=1){const n=this.n,k=this.kr,P=this.P,N=this.N,ln=L.length-1;let p=0,si=0;const Q=this.Q=this.Q||Array.from({length:n+1},()=>[0,0,0]);
  for(let i=0;i<=n;i++){const x=i/n*ln,a=Math.min(ln-1,Math.floor(x)),t=x-a,p0=L[Math.max(0,a-1)],p1=L[a],p2=L[a+1],p3=L[Math.min(ln,a+2)],t2=t*t,t3=t2*t;for(let c=0;c<3;c++)Q[i][c]=.5*(2*p1[c]+(p2[c]-p0[c])*t+(2*p0[c]-5*p1[c]+4*p2[c]-p3[c])*t2+(3*p1[c]-p0[c]-3*p2[c]+p3[c])*t3)}
  for(let i=0;i<=n;i++){const a=Q[Math.max(0,i-1)],b=Q[i],c=Q[Math.min(n,i+1)],u=i/n;let tx=c[0]-a[0],ty=c[1]-a[1],tz=c[2]-a[2],l=hyp(tx,ty,tz)||1;tx/=l;ty/=l;tz/=l;let nx=tz,nz=-tx,q=hyp(nx,nz)||1;nx/=q;nz/=q;const bx=ty*nz,by=tz*nx-tx*nz,bz=-ty*nx;
   const r=(i===n?.01:mix(this.w0,this.w1,Math.pow(u,.8))*Math.sqrt(Math.max(0,1-Math.pow(u,14))))*f,ro=1.4*seite; // Querschnitt so rollen, dass die helle Seite sichtbar wird
   for(let j=0;j<=k;j++){const w=j/k*TAU+ro,cc=Math.cos(w),ss=Math.sin(w),X=nx*cc+bx*ss,Y=by*ss,Z=nz*cc+bz*ss;P[p]=b[0]+X*r;P[p+1]=b[1]+Y*r;P[p+2]=b[2]+Z*r;N[p]=X;N[p+1]=Y;N[p+2]=Z;p+=3}
   if(i>=3&&i<n-1&&i%2===1&&si<this.sn-1)for(const e of[-.42,.42]){const w=-PI/2+ro+e,cc=Math.cos(w),ss=Math.sin(w);this.Y.set(nx*cc+bx*ss,by*ss,nz*cc+bz*ss);this.X.set(tx,ty,tz);this.Z.crossVectors(this.X,this.Y);const s=Math.max(.02,r*.3);this.m.makeBasis(this.X.clone().multiplyScalar(s),this.Y.clone().multiplyScalar(s),this.Z.clone().multiplyScalar(s));this.m.setPosition(b[0]+this.Y.x*r*.93,b[1]+this.Y.y*r*.93,b[2]+this.Y.z*r*.93);this.s.setMatrixAt(si++,this.m)}}
  this.s.count=si;this.s.instanceMatrix.needsUpdate=true;this.h.attributes.position.needsUpdate=true;this.h.attributes.normal.needsUpdate=true}}

let klein,gross,greif;const HUB=TB.wheel;
function kraken(){hautKarte();augeKarte();klein=new Krake(25,Array.from({length:4},()=>({w0:7,w1:2.6,n:30})));klein.g.position.set(HUB.x,0,HUB.y);
 gross=new Krake(47,[...Array.from({length:4},()=>({w0:15,w1:3.4,n:52})),...Array.from({length:4},()=>({w0:14,w1:3,n:36}))]);gross.g.position.set(CX,0,CY);gross.g.visible=false;greif=new Arm(gross.g,13,4,40);
 rein(M.gold,at(dreh([[17,1],[18,3],[21,4.4],[24,3],[24,0]],44),HUB.x,0,HUB.y));rein(M.dunkel,at(new T.CylinderGeometry(17.5,17.5,.6,32),HUB.x,.5,HUB.y))}
// Das kleine Loch, in dem die Kugel bei der Krake verschwindet, sitzt vor ihr
const ziel=(x,z)=>{let b=null,d=1e9;for(const q of S.balls)if(q.st!=='lost'){const e=hyp(q.x-x,q.y-z);if(e<d){d=e;b=q}}return b||{x:188,y:900}};

// ---------- Luftblasen ----------
let blasen,BL;function blasenBau(){const n=30;blasen=new T.InstancedMesh(new T.SphereGeometry(1,12,9),glas('#dffcff',.1,{rand:.9}),n);blasen.frustumCulled=false;blasen.renderOrder=7;scene.add(blasen);BL=Array.from({length:n},()=>({x:20+rnd()*340,z:rnd()*1100,y:rnd()*120,s:1.4+rnd()*2.6,p:rnd()*TAU,v:.6+rnd()}))}

for(const m of[schalM])B.belicht(m);
B.TH.schlBild=(g,w,h)=>{const b=RP.druck.boden;g.fillStyle='#062c3c';g.fillRect(0,0,w,h);if(b){g.save();g.translate(w/2,h*.62);g.rotate(-.35);g.drawImage(b,0,70,430,290,-66,-62,150,101);g.restore()}const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(3,30,46,.75)');q.addColorStop(.4,'rgba(3,30,46,0)');g.fillStyle=q;g.fillRect(0,0,w,h);g.strokeStyle='#ffcf6b';g.lineWidth=1.3;g.beginPath();g.moveTo(3,10);g.lineTo(3,92);g.lineTo(41,107);g.closePath();g.stroke()};
B.tisch=()=>{bullauge();quallenBau();muschelnBau();schmuck();truhe();bude();nautilusBau();anzeigen();kraken();blasenBau()};
const mB=new T.Matrix4();
B.bild=(dt,G,al)=>{const t=B.uhr;zeit.value=t;const K=RP.gast||{ph:'weg',k:0,charge:0,need:1,spin:t*.3,arms:[],face:0,wob:0},da=K.ph!=='weg'&&K.k>.01;B.dunkel=mix(B.dunkel,da&&K.ph!=='lacht'?.5:0,Math.min(1,dt*3));if(K.ph==='lacht'&&K._p!=='lacht')B.show('blitz',1.6);if(K.ph!==K._p&&K._p==='weg')B.show('hoch',1.8);K._p=K.ph;
 // Strudel
 const la=da?1:Math.min(1,K.charge/K.need);wasser.material.uniforms.uD.value=K.spin;wasser.material.uniforms.uK.value=la;wasser.position.y=da?Math.min(4,K.k*9)-1:0;wasser.scale.y=da?1-.93*K.k:1;scheibe.visible=!da;
 if(la>.3)licht('#4de3e3',CX,1.5,CY,120,(la-.3)*.5*(.8+.2*Math.sin(t*6)),true);
 // Quallen pulsieren; ein Treffer lässt sie aufleuchten und zusammenzucken
 quallen.forEach((q,i)=>{const b=q.b,f=b.flash,p=Math.sin(t*2.2+i*2);q.g.position.set(b.x,0,b.y);const s=1+f*.16;q.dom.scale.set(s+.025*p,1-f*.24-.04*p,s+.025*p);q.dom.position.y=13+p*.8;q.kern.material.emissiveIntensity=.6+.2*p+f*2.6;licht('#ff6fc0',b.x,1.2,b.y,b.r*2.5,.32+.08*p,true);if(f>.02){licht('#ff8fd0',b.x,1.4,b.y,115,f*.7,true);licht('#ffd0ec',b.x,24,b.y+4,34,f*.8)}});
 // Muscheln
 for(const m of muscheln){const q=m.q;m.g.position.set(q.x,0,q.y);const z=q.lit?1:q.flash>.3?.2:.45;m.auf+=(z-m.auf)*Math.min(1,dt*6);m.o.rotation.x=-.55-m.auf*.85;m.pe.material.emissiveIntensity=(q.lit?.55+.2*Math.sin(t*6+q.k):0)+q.flash;if(q.lit||q.flash>.02)licht('#ff8fd0',q.x,14,q.y+3,26,Math.max(q.flash,q.lit?.45:0))}
 // Ziele, Schild, Tiefenmesser
 for(const z of ziele){const on=G.shoot[z.t.i];z.m.emissiveIntensity=mix(z.m.emissiveIntensity,on?1:0,Math.min(1,dt*10));if(on)licht('#35ffb0',z.g.position.x,14,z.g.position.z,24,.5)}
 schildR.rotation.x=G.spinA||0;{const l=TB.lukas,h=G.lukH||0;saeule.scale.y=Math.max(2,(l.ty0-l.ty1-6)*h);if(h>=.98){licht('#ffd76a',l.tx,16,l.ty1-14,44,.9);glocke.rotation.z=.25*Math.sin(t*30)}else glocke.rotation.z*=.9}
 {const z=G.zelt&&!G.mode?.5+.4*Math.sin(t*4):.18;licht('#ffd76a',22,24,612,40,z)}hoehle.rotation.x=mix(hoehle.rotation.x,G.lose?-1.0:-1.35,Math.min(1,dt*4));if(G.lose)licht('#ff9fd0',170,8,412,40,.6+.2*Math.sin(t*5));
 {const k=S.balls.some(b=>b.st==='ride'&&b.ramp&&b.ramp.id==='B');nautilus.k=mix(nautilus.k||0,k?1:0,Math.min(1,dt*9));const q=1+.05*nautilus.k*Math.sin(t*24);nautilus.scale.set(q,2-q,q)}
 // kleine Krake oben, solange sie nicht unten zu Besuch ist
 klein.g.visible=!da;if(!da){const b=ziel(HUB.x,HUB.y),l=G.lock;klein.gesicht(l?3:S.gondolas.every(q=>q.lit)?2:G.bumpF>0?1:0);klein.blick(b.x,b.y,HUB.x,HUB.y,dt);klein.k.position.y=15+Math.sin(t*1.8)*.7;klein.k.rotation.z=.06*Math.sin(t*1.3);
  if(l)licht('#6fd8ff',HUB.x,30,HUB.y+6,52,.5+.35*Math.sin(t*8));
  S.gondolas.forEach((q,i)=>{const x=q.x-HUB.x,z=q.y-HUB.y,s=x<0?-1:1,L=[];for(let j=0;j<=9;j++){const u=j/9,k=Math.sin(u*PI);L.push([x*1.02*u+z*.0+s*Math.sin(u*PI*1.4)*2,3+13*k*(1-u*.4)+(1-u)*4,z*u+k*11+Math.sin(u*6+t*1.6+i)*1.6])}klein.arme[i].leg(L,1,-s)})}
 // große Krake
 gross.g.visible=da;if(da){const k=K.k,lach=K.ph==='lacht',b=ziel(CX,CY),w=K.wob;gross.gesicht(K.face);gross.blick(b.x,b.y,CX,CY,dt);
  const kk=gross.k,j=lach?Math.sin(t*30)*1.6:0,sq=w*.09*Math.sin(t*26);kk.position.set(j,mix(-62,27,k)+Math.sin(t*2)*1.2,0);kk.scale.set(47*(1+sq),47*(1-sq),47*(1+sq));kk.rotation.z=w*.1*Math.sin(t*19)+Math.sin(t*1.1)*.035;kk.rotation.x=-.98+(lach?-.12+.06*Math.sin(t*14):0);
  K.arms.forEach((a,i)=>{const n=a.pts.length-1,L=[];for(let q=0;q<=n;q+=2){const u=q/n;L.push([a.pts[q][0]-CX,mix(-26,1,k)+15*Math.sin(Math.min(1,u*2.1)*PI)*.9+mix(13,4.5,u)+sst(.72,1,u)*9,a.pts[q][1]-CY])}gross.arme[i].leg(L,cl(k*1.3,.01,1),a.s)});
  for(let i=0;i<4;i++){const a0=[-1.05,-2.09,1.15,1.99][i],s=(i%2?-1:1)*(i<2?1:-1),L=[],len=(i<2?104:98)*cl(k*1.2,.05,1);let x=0,z=0,an=a0+.1*Math.sin(t*1.4+i);for(let q=0;q<=10;q++){const u=q/10;L.push([x,mix(-26,0,k)+13*Math.sin(Math.min(1,u*2)*PI)+mix(11,4,u)+sst(.7,1,u)*8,z]);an+=s*(.02+.55*u*u)+.07*Math.sin(t*2.3-q*.6+i);x+=Math.cos(an)*len/10;z+=Math.sin(an)*len/10}gross.arme[4+i].leg(L,cl(k*1.3,.01,1),s)}
  const gb=K.grab&&K.grab.st==='ride'?K.grab:null;greif.q.visible=greif.s.visible=!!gb;if(gb){const L=[],X=gb.x-CX,Z=gb.y-CY,mx=X/2+Z*.28,mz=Z/2-X*.28;for(let q=0;q<=10;q++){const u=q/10*1.04,v=1-u;L.push([2*v*u*mx+u*u*X,12+26*Math.sin(u*PI)*.8+5*u,2*v*u*mz+u*u*Z])}greif.leg(L,1,1)}
  if(lach)licht('#ffd76a',CX,2,CY,190,.45+.12*Math.sin(t*12),true)}
 // Blasen steigen
 BL.forEach((b,i)=>{b.y+=dt*(12+14*b.v);b.p+=dt*2*b.v;if(b.y>150){b.y=0;b.x=20+(b.x*7+31)%340;b.z=(b.z*3+173)%1100}const s=b.s*Math.min(1,b.y/12)*(1-sst(130,150,b.y));mB.makeScale(s,s,s);mB.setPosition(b.x+Math.sin(b.p)*4,b.y+2,b.z);blasen.setMatrixAt(i,mB)});blasen.instanceMatrix.needsUpdate=true};
})();
