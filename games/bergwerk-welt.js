// Goblin-Bergwerk: die Welt im schmutzigen Comic-Look. Ein Feld ist 1 breit und hoch, y = 0 ist die Erdoberfläche, z zeigt zum Betrachter.
// Das Gestein ist ein aufgeschnittener Berg: Aus der Karte der offenen Felder wird stückweise ein Netz mit ausgefransten Kanten gebaut.
(function(){
'use strict';
const T=THREE,K=BergKern,M=Modelle,{W,H}=K,PI=Math.PI,U=.0165,TIEFE=1.35,kl=(x,a,b)=>x<a?a:x>b?b:x,R=Math.random;
// Aussehen je Berg: 0 Kupferberg, 1 Frostberg, 2 Glutberg, 3 Pilzberg, 4 Kristallberg, 5 Sturmberg
let ART=0,REG=0;try{const D=(JSON.parse(localStorage.getItem('spielkiste.bergwerk'))||{}).D||{};ART=K.artVon(D.berg||0);REG=D.geg==null?Math.floor((D.berg||0)/3):D.geg}catch(e){}
const STIL=[{fels:['118.,76.,46.','143.,96.,58.','92.,57.,37.','104.,106.,92.','131.,131.,108.','78.,80.,74.','84.,74.,122.','111.,96.,154.','60.,52.,94.'],gras:['108.,128.,52.','86.,106.,44.'],boden:[0x8a6a44,0x6b7f36,0x7d9440],huegel:[0x7a7f8c,0x68794a],himmel:'vec3(.98,.60,.24),vec3(.36,.52,.66)',erz:{}},
 {fels:['112.,130.,146.','148.,168.,184.','84.,101.,119.','80.,100.,132.','108.,132.,166.','58.,74.,104.','62.,110.,126.','96.,150.,164.','44.,80.,96.'],gras:['232.,240.,248.','200.,216.,234.'],boden:[0xb0a89c,0xdde6f0,0xf0f5fa],huegel:[0x9fb2c8,0xdfe8f1],himmel:'vec3(.90,.88,.90),vec3(.38,.56,.78)',
  erz:{0xe07b2e:0x93a5b3,0xc9601f:0x6f8291,0xf09a45:0xbccbd6,0x2fae5c:0xb9c4d8,0x7fe89a:0xffffff,0xa45be0:0x3f7be8,0x8a3fce:0x2a5fc8,0xc083f2:0x83b0ff,0xff5a4e:0xdffcff,0xd01f35:0x9fe4f2,0xffb0a0:0xffffff},glanz:{k:0xe0f0ff,s:0xffffff,a:0xb8d4ff,r:0xffffff}},
 {fels:['96.,64.,60.','126.,82.,70.','68.,44.,45.','74.,66.,72.','102.,90.,92.','52.,46.,54.','110.,56.,42.','150.,82.,50.','74.,36.,36.'],gras:['98.,86.,72.','74.,62.,56.'],boden:[0x7d5a42,0x5a4a42,0x6b584c],huegel:[0x5a4650,0x7a4a3c],himmel:'vec3(.98,.46,.18),vec3(.42,.26,.34)',
  erz:{0xe07b2e:0xe0c83a,0xc9601f:0xb8991e,0xf09a45:0xf6ea80,0x2fae5c:0x453c66,0x7fe89a:0xa294e0,0xa45be0:0xff7a2a,0x8a3fce:0xdc4a18,0xc083f2:0xffb45a,0xff5a4e:0xd0f860,0xd01f35:0x6cb81e,0xffb0a0:0xf4ffc0},glanz:{k:0xfff6a0,s:0xd8ccff,a:0xffd0a0,r:0xeaffb0}},
 {fels:['88.,94.,58.','114.,122.,74.','64.,70.,45.','70.,96.,92.','94.,126.,118.','48.,70.,70.','98.,66.,96.','130.,90.,126.','68.,44.,70.'],gras:['92.,140.,104.','68.,112.,88.'],boden:[0x7a6a48,0x5c8a62,0x74a678],huegel:[0x6a7f8c,0x6a9a80],himmel:'vec3(.90,.84,.58),vec3(.30,.54,.56)',
  erz:{0xe07b2e:0xf2a62c,0xc9601f:0xd8861a,0xf09a45:0xffc95a,0x2fae5c:0x2fc0c4,0x7fe89a:0x9af4f0,0xa45be0:0xff7fb8,0x8a3fce:0xe85a9c,0xc083f2:0xffb0d4,0xff5a4e:0xe8f0ff,0xd01f35:0xb4c4ec,0xffb0a0:0xffffff},glanz:{k:0xffe0a0,s:0xd0ffff,a:0xffd8ec,r:0xffffff}},
 {fels:['112.,88.,134.','142.,114.,168.','80.,60.,100.','84.,92.,142.','112.,122.,178.','58.,64.,106.','60.,108.,118.','86.,146.,152.','42.,76.,86.'],gras:['190.,160.,206.','160.,132.,184.'],boden:[0x8c7898,0xa888b8,0xc0a0cc],huegel:[0x8f86b8,0xb094c4],himmel:'vec3(1.,.80,.86),vec3(.54,.48,.80)',
  erz:{0xe07b2e:0xd4dce8,0xc9601f:0xa8b4c6,0xf09a45:0xf4f8ff,0x2fae5c:0xffd84a,0x7fe89a:0xfff2a0,0xa45be0:0xff5a7a,0x8a3fce:0xd83a60,0xc083f2:0xff98ac,0xff5a4e:0x5af0d0,0xd01f35:0x34c0b0,0xffb0a0:0xc8fff0},glanz:{k:0xffffff,s:0xfff6c0,a:0xffc8d4,r:0xe0fff8}},
 {fels:['94.,102.,118.','122.,132.,150.','68.,74.,90.','70.,80.,110.','94.,108.,144.','48.,56.,82.','98.,92.,62.','136.,128.,82.','68.,64.,42.'],gras:['128.,150.,124.','104.,126.,106.'],boden:[0x6a6c70,0x6a806c,0x829a80],huegel:[0x586078,0x6c8078],himmel:'vec3(.70,.72,.80),vec3(.26,.30,.44)',
  erz:{0xe07b2e:0xe09a48,0xc9601f:0xbc7830,0xf09a45:0xf6c07a,0x2fae5c:0x3a6cff,0x7fe89a:0xa8c0ff,0xa45be0:0xffe23a,0x8a3fce:0xf0bc1c,0xc083f2:0xfff49a,0xff5a4e:0xff8cf0,0xd01f35:0xd860d0,0xffb0a0:0xffd0fa},glanz:{k:0xffe8c0,s:0xc8d8ff,a:0xfffcd0,r:0xffe8ff}}][ART],fa=h=>STIL.erz[h]||h,FS=i=>`m=h3(${STIL.fels[i]});h=h3(${STIL.fels[i+1]});d=h3(${STIL.fels[i+2]});`;
const X=i=>i%W-(W-1)/2,Y=i=>-(i/W|0)-.5;
const hash=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};

// ---------- Werkstoff ----------
// Kachelbare Zeichnung: R Abstand zur Fuge, G Nummer des Steins, B weiches Rauschen
function kachel(){const n=256,z=9,d=new Uint8Array(n*n*4),P=[];for(let j=0;j<z;j++)for(let i=0;i<z;i++)P.push([i+.15+hash(i,j)*.7,j+.15+hash(i+50,j)*.7,hash(i,j+90)]);
 const ra=(x,y,p)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),h=(p_,q)=>hash(((p_%p)+p)%p+p*7,((q%p)+p)%p);return(h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b};
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n*z,v=y/n*z,i=Math.floor(u),j=Math.floor(v);let a=9,b=9,id=0;for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){const k=((j+q+z)%z)*z+(i+p+z)%z,o=P[k],dx=o[0]+(i+p<0?-z:i+p>=z?z:0)-u,dy=o[1]+(j+q<0?-z:j+q>=z?z:0)-v,e=Math.hypot(dx,dy);if(e<a){b=a;a=e;id=o[2]}else if(e<b)b=e}
  const r=ra(x/n*4,y/n*4,4)*.55+ra(x/n*8,y/n*8,8)*.3+ra(x/n*16,y/n*16,16)*.15,o=(y*n+x)*4;d[o]=Math.min(255,(b-a)*255);d[o+1]=id*255;d[o+2]=r*255;d[o+3]=255}
 const t=new T.DataTexture(d,n,n,T.RGBAFormat);t.wrapS=t.wrapT=1000;t.magFilter=T.LinearFilter;t.minFilter=1008;t.generateMipmaps=true;t.needsUpdate=true;return t}
const uK={value:kachel()},LD=new Uint8Array((W+2)*(H+2)*4),lt=new T.DataTexture(LD,W+2,H+2,T.RGBAFormat);lt.magFilter=lt.minFilter=T.LinearFilter;
const uL={value:lt},uLa={value:new T.Vector3(0,0,1)},uGl={value:new T.Vector3(0,-99,0)};
const fels=new T.ShaderMaterial({uniforms:{uK,uL,uLa,uGl},vertexShader:'attribute float aV;varying vec3 vP,vN;varying float vV;void main(){vP=position;vN=normal;vV=aV;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`uniform sampler2D uK,uL;uniform vec3 uLa,uGl;varying vec3 vP,vN;varying float vV;
vec3 h3(float r,float g,float b){return pow(vec3(r,g,b)/255.,vec3(2.2));}
void main(){bool vorn=vN.z>.5&&vP.z>-.5,hinten=vN.z>.5&&!vorn;vec2 q=vN.z>.5?vP.xy:abs(vN.x)>abs(vN.y)?vP.zy:vP.xz;if(hinten)q=q*1.25+vec2(3.7,1.9);
 vec4 a=texture2D(uK,q*.085),b=texture2D(uK,q*.31+.3),g=texture2D(uK,q*vec2(.42,.05));float t=-vP.y+(a.b-.5)*2.2;
 vec3 m,h,d;float riss=1.;
 if(t<9.){${FS(0)}riss=.55;}
 else if(t<20.){${FS(3)}}
 else if(t<31.){${FS(6)}}
 else{m=h3(112.,54.,46.);h=h3(146.,74.,54.);d=h3(78.,36.,38.);}
 vec3 c=a.g<.34?d:a.g>.70?h:m;
 c=mix(c,c*.70,step(.60,b.b)*.8);c=mix(c,h*1.12,step(b.b,.335)*.55);          // Flecken
 c*=1.-.24*step(.60,g.b);                                                      // Schmutzschlieren
 c*=1.-.45*step(b.r,.10)*step(.62,b.g);                                        // Kiesel und Löcher
 float k=1.-smoothstep(.045,.075,a.r+(b.b-.5)*.09);c=mix(c,vec3(.018,.011,.016),k*riss*.92);
 float kante=smoothstep(.075,.085,a.r)*(1.-smoothstep(.125,.135,a.r));c+=h*.35*kante*riss;
 float gt=min(abs(t-9.),min(abs(t-20.),abs(t-31.)));if(vorn)c=mix(c,vec3(.02,.012,.016),1.-smoothstep(.05,.09,gt));
 vec2 lu=vec2((vP.x+${(W/2+1).toFixed(1)})/${(W+2).toFixed(1)},(-vP.y+1.)/${(H+2).toFixed(1)});float l=texture2D(uL,lu).r;
 l=max(l,uLa.z*(1.-smoothstep(.8,4.2,length(vP.xy-uLa.xy)))*.95);l=max(l,smoothstep(1.6,.2,-vP.y));
 l+=(b.b-.5)*.20+(a.g-.5)*.10;float S=.15+.20*smoothstep(.16,.18,l)+.30*smoothstep(.40,.42,l)+.35*smoothstep(.68,.70,l);
 if(l>.16&&l<.68){float f=fract((vP.x+vP.y*1.15+vP.z)*4.6+(b.b-.5)*.8);S*=1.-.34*smoothstep(.62,.68,f)*(1.-smoothstep(.93,.98,f));}
 if(vorn&&t<31.){float et=9.;${K.ETAGEN.map(e=>`et=min(et,abs(-vP.y-${e}.5));`).join('')}float sp=abs(vP.x);if(abs(vP.x)<4.5){float q=min(et,sp);c*=1.+.30*(1.-smoothstep(.36,.40,q+(b.b-.5)*.10));}}
 if(hinten)c*=.50;else if(!vorn)c*=vN.y>.35?1.35:vN.y<-.35?.42:.74;
 c*=mix(vec3(.62,.60,1.12),vec3(1.22,1.05,.80),smoothstep(.15,.95,S))*S*1.18;
 c+=vec3(1.,.28,.04)*uGl.z*(1.-smoothstep(1.,7.,length(vP.xy-uGl.xy)))*.5;
 if(vorn){float w=vV+(b.b-.5)*.05;c=mix(c,c*1.9+.015,smoothstep(-.21,-.19,w)*S);c=mix(c,vec3(.022,.012,.018),smoothstep(-.105,-.09,w));
  float gr=vP.y+.16+.30*(b.b-.3)+.07*sin(vP.x*23.)*sin(vP.x*9.);if(gr>0.){vec3 G=a.b>.5?h3(${STIL.gras[0]}):h3(${STIL.gras[1]});c=gr<.045?vec3(.02,.014,.016):G;}}
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`});

// ---------- Szene ----------
window.BergWelt=function(cv){
const rd=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});rd.toneMapping=T.NoToneMapping;
const sz=new T.Scene();sz.background=new T.Color(0x120c16);const cam=new T.PerspectiveCamera(26,1,1,120);
const sonne=new T.DirectionalLight(0xffe2b4,2.7);sonne.position.set(-4,8,9);sz.add(sonne,new T.HemisphereLight(0xcfd8ff,0x8a6a50,1.35));
const KONT=M.konturMat({f:0x120a12,m:.72,d:.22}),KONT2=M.konturMat({f:0x120a12,m:.85,d:.2,vc:false});
const flach=g=>{g=g.index?g.toNonIndexed():g;g.computeVertexNormals();return g};
// Kontur an alle Netze einer Gruppe hängen
const rand=G=>{const L=[];G.traverse(q=>q.isMesh&&!q.userData.k&&q.material===M.mat&&L.push(q));for(const q of L){M.kante(q.geometry);THREE.dicht(q.geometry);const c=new T.Mesh(q.geometry,KONT);c.userData.k=1;q.add(c)}return G};
const geo=b=>{const g=T.mergeGeometries(b.l);M.kante(g);return THREE.dicht(g)};
// Viele gleiche Dinge: ein Netz samt Kontur, jedes Bild neu gefüllt
const O=new T.Object3D(),FARBE=new T.Color();
class Viele{constructor(g,max,o){o=o||{};this.max=max;this.n=0;this.m=new T.InstancedMesh(g,o.mat||M.mat,max);this.m.frustumCulled=false;this.m.setColorAt(0,FARBE.set(0xffffff));this.m.instanceColor.array.fill(1);
  if(o.kont!==false){this.k=new T.InstancedMesh(g,o.kont||KONT,max);this.k.instanceMatrix=this.m.instanceMatrix;this.k.frustumCulled=false;this.k.instanceColor=this.m.instanceColor}(o.in||sz).add(this.m);if(this.k)(o.in||sz).add(this.k)}
 leer(){this.n=0}
 mat(A,f){if(this.n>=this.max)return;this.m.setMatrixAt(this.n,A);if(f!=null)this.m.setColorAt(this.n,FARBE.set(f));else this.m.setColorAt(this.n,FARBE.set(0xffffff));this.n++}
 an(x,y,z,s,rx,ry,rz,f){O.position.set(x,y,z);O.scale.setScalar(s);O.rotation.set(rx||0,ry||0,rz||0);O.updateMatrix();this.mat(O.matrix,f)}
 fertig(){this.m.count=this.n;this.m.visible=this.n>0;if(this.n)for(const[a,k]of[[this.m.instanceMatrix,16],[this.m.instanceColor,3]]){a.clearUpdateRanges();a.addUpdateRange(0,this.n*k);a.needsUpdate=true}if(this.k){this.k.count=this.n;this.k.visible=this.n>0}}}

// ---------- Gestein ----------
const N=5,ZE=4,sicht=new Float32Array(W*H),stuecke=[],dreck=new Set();
const wert=(gx,gy)=>{// Offenheit an einem Gitterpunkt: weich zwischen den Feldern, mit ausgefranster Kante
 const x=gx/N-.5,y=gy/N-.5,i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,s=(c,r)=>r<0?(c===4?1:0):c<0||c>=W||r>=H?0:sicht[r*W+c];
 const o=(s(i,j)*(1-u)+s(i+1,j)*u)*(1-v)+(s(i,j+1)*(1-u)+s(i+1,j+1)*u)*v;return o-.47+(hash(gx,gy)-.5)*.20};
function baue(k){const P=[],Nn=[],V=[],tr=(a,b,c)=>{for(const p of[a,b,c]){P.push(p[0],-p[1],0);Nn.push(0,0,1);V.push(p[2])}};
 const y0=k*ZE*N,y1=Math.min(H,(k+1)*ZE)*N,ox=-W/2,cache=[];for(let y=y0;y<=y1;y++){const z=[];for(let x=0;x<=W*N;x++)z.push(wert(x,y));cache.push(z)}
 for(let y=y0;y<y1;y++)for(let x=0;x<W*N;x++){const A=cache[y-y0],B=cache[y-y0+1],p=[[x,y,A[x]],[x+1,y,A[x+1]],[x+1,y+1,B[x+1]],[x,y+1,B[x]]].map(q=>[q[0]/N+ox,q[1]/N,q[2]]);
  if(p.every(q=>q[2]>=0))continue;if(p.every(q=>q[2]<0)){tr(p[0],p[2],p[1]);tr(p[0],p[3],p[2]);continue}
  const poly=[],S=[];for(let i=0;i<4;i++){const a=p[i],b=p[(i+1)%4];if(a[2]<0)poly.push(a);if(a[2]<0!==b[2]<0){const t=a[2]/(a[2]-b[2]),q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,0];poly.push(q);S.push([q,a[2]<0])}}
  for(let i=1;i<poly.length-1;i++)tr(poly[0],poly[i+1],poly[i]);
  // Wand in die Tiefe, von der Austritts- zur Eintrittskante
  for(let i=0;i<S.length;i++){if(!S[i][1])continue;const a=S[i][0],b=S[(i+1)%S.length][0],dx=b[0]-a[0],dy=-(b[1]-a[1]),l=Math.hypot(dx,dy)||1,nx=dy/l,ny=-dx/l;
   // die Normale zeigt ins Offene
   const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;let ax=0,ay=0;for(const q of p)if(q[2]>=0){ax+=q[0]-mx;ay+=-(q[1]-my)}const s=nx*ax+ny*ay<0?-1:1;
   const e=[a[0],-a[1],0],f=[b[0],-b[1],0],g=[b[0],-b[1],-TIEFE],h=[a[0],-a[1],-TIEFE];for(const q of[e,f,g,e,g,h]){P.push(...q);Nn.push(nx*s,ny*s,0);V.push(-1)}}}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));G.setAttribute('aV',new T.Float32BufferAttribute(V,1));
 if(stuecke[k]){stuecke[k].geometry.dispose();stuecke[k].geometry=G;G.computeBoundingSphere()}else{const m=new T.Mesh(G,fels);sz.add(m);stuecke[k]=m}}
fels.side=T.DoubleSide;
const platte=(x0,x1,y0,y1,z)=>{const g=new T.PlaneGeometry(x1-x0,y1-y0);g.translate((x0+x1)/2,(y0+y1)/2,z);g.setAttribute('aV',new T.BufferAttribute(new Float32Array(4).fill(-1),1));sz.add(new T.Mesh(g,fels))};
platte(-40,-W/2,-H-20,0,0);platte(W/2,40,-H-20,0,0);platte(-W/2,W/2,-H-20,-H,0);platte(-W/2,W/2,-H,0,-TIEFE);
function setze(i,v){sicht[i]=v;const c=i%W,r=i/W|0;for(const q of[r-1,r,r+1])if(q>=0&&q<H)dreck.add(q/ZE|0)}

// Licht: hell im Stollen, zwei Felder weit in den Fels, dahinter dunkel
const licht=new Float32Array((W+2)*(H+2)).fill(.04),lz=new Float32Array(licht.length).fill(.04),netz=new Set();
function lichtNeu(){netz.clear();const q=[4];netz.add(4);while(q.length){const i=q.pop();for(const[x,y]of K.NACH){const c=i%W+x,r=(i/W|0)+y,j=r*W+c;if(K.drin(c,r)&&sicht[j]>.5&&!netz.has(j)){netz.add(j);q.push(j)}}}
 lz.fill(.05);for(const i of netz){const c=i%W,r=i/W|0;for(let y=-3;y<4;y++)for(let x=-3;x<4;x++){const e=Math.hypot(x,y),C=c+x+1,Q=r+y+1;if(e>3.3||C<0||C>=W+2||Q<0||Q>=H+2)continue;const v=e<.5?1:e<1.2?.86:e<1.7?.66:e<2.3?.48:e<2.9?.31:.2,k=Q*(W+2)+C;if(v>lz[k])lz[k]=v}}}
const hell=i=>licht[((i/W|0)+1)*(W+2)+i%W+1];

// ---------- Himmel, Hügel, Boden ----------
{const g=new T.PlaneGeometry(90,34);g.translate(0,15,-34);sz.add(new T.Mesh(g,new T.ShaderMaterial({uniforms:{uK},depthWrite:false,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform sampler2D uK;varying vec3 p;void main(){float h=p.y/20.;vec3 c=mix(${STIL.himmel},smoothstep(.0,.62,floor(h*9.+.5)/9.));float n=texture2D(uK,p.xy*vec2(.012,.030)+.2).b+texture2D(uK,p.xy*vec2(.05,.09)).b*.22-abs(h-.42)*.55;c=mix(c,vec3(.98,.80,.56),step(.50,n));c=mix(c,vec3(.80,.52,.42),step(.50,n)*step(n,.535));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`})))}
{const b=new M.Bau();for(const[z,y,c,s]of[[-22,1.2,STIL.huegel[0],3],[-15,.2,STIL.huegel[1],8]])for(let i=-7;i<8;i++)b.add(new T.SphereGeometry(1,16,10),c,i*5+hash(i,s)*3,y-1.6,z+hash(i,s+1)*2,{sx:4+hash(i,s+2)*2,sy:3+hash(i,s+3)*(z<-20?4.6:1.4),sz:2,v:.3});sz.add(rand(b.fertig(false)))}
{const g=new T.PlaneGeometry(80,13,120,14);g.rotateX(-PI/2);g.translate(0,0,-6.5);const p=g.attributes.position,c=new Float32Array(p.count*3),F=new T.Color();for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),n=hash(Math.round(x*2),Math.round(z*2));p.setY(i,z>-.1?0:-.01+(-z)*.055+n*.05);const weg=Math.abs(x)<.7+n*.5||Math.abs(z+1.35)<.45+n*.3&&Math.abs(x)<4;F.set(STIL.boden[weg?0:n<.3?1:2]);c.set([F.r,F.g,F.b],i*3)}g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();sz.add(new T.Mesh(g,M.mat))}

// ---------- Das Dorf: gleiche Häuser wie im Leuchtturmhafen, nur krummer und mit Ruß ----------
const dorf=new T.Group();sz.add(dorf);
const F=M.F,GRUEN=0x7fa03c,GRUEND=0x5f7d2c;
const amboss=b=>{b.zyl(11,9,15,F.holzd,58,0,42,{n:9});b.box(26,8,12,0x4d5260,58,15,42,{r:2});b.add(new T.ConeGeometry(5,14,8),0x4d5260,76,20,42,{rz:-PI/2})};
const schaedel=(b,x,y,z,s)=>{b.kugel(8*s,0xe8dcc0,x,y,z,{sy:.9,n:10});b.box(9*s,6*s,7*s,0xe8dcc0,x,y-11*s,z+2*s,{r:1});for(const q of[-1,1]){b.kugel(2.4*s,0x241620,x+q*3.2*s,y,z+6.6*s,{n:7});b.add(new T.ConeGeometry(2.6*s,13*s,7),0xcbb995,x+q*11*s,y+5*s,z,{rz:-q*.9})}};
const HAUS={
 schmiede:l=>{const G=M.haus('lager',l),b=new M.Bau();amboss(b);b.box(20,58+l*12,20,F.ziegel,-44,20,-18,{r:3});b.box(20,20,7,0xff8a2a,-20,4,46,{glut:1,r:3});b.box(28,28,6,F.steind,-20,0,43,{r:3});schaedel(b,0,64+l*16,44,1.1);for(let i=0;i<l;i++)b.box(3,30,3,F.holz,40+i*8,0,30,{rz:-.2,r:.5});G.add(b.fertig());return G},
};
const PLATZ={schmiede:[-3.05,-2.9,.0150]},haeuser={};
const fertigH={},hausBau=(id,l)=>fertigH[id+l]||(fertigH[id+l]=rand(HAUS[id](l)));
function haus(id,l,huepf){if(id!=='schmiede')return;const[x,z,s]=PLATZ[id];if(haeuser[id])dorf.remove(haeuser[id].g);const g=hausBau(id,l);g.position.set(x,.02-z*.055,z);g.scale.setScalar(s);g.rotation.y=-x*.09;dorf.add(g);haeuser[id]={g,s,t:huepf?0:9}}
// Förderturm über dem Schacht
{const b=new M.Bau();for(const q of[-1,1])for(const z of[-1,1])b.box(6,128,6,F.holz,q*30,0,z*22-34,{rz:q*.12,rx:-z*.07,r:1});for(const y of[34,78])b.box(78-y*.3,6,5,F.holzd,0,y,-11,{r:1});b.box(60,7,5,F.holzh,0,56,-10,{rz:.62,r:1});b.box(46,8,54,F.holzd,0,122,-34,{r:2});M.kiste(b,58,-8,24);M.kiste(b,60,-6,18,20,.4);M.fass(b,-56,-10,1.1);for(const[x,y]of[[-37,0],[37,0]])b.box(12,14,40,F.steind,x,y-4,-22,{r:3});const g=rand(b.fertig());g.scale.setScalar(U);dorf.add(g);
 const r=new M.Bau();r.add(new T.TorusGeometry(19,3.4,7,20),0x4d5260,0,0,0);for(let i=0;i<4;i++)r.box(3,36,3,F.holzh,0,0,0,{rz:0}),r.l[r.l.length-1].translate(0,-18,0),r.l[r.l.length-1].rotateZ(i*PI/4);const q=rand(r.fertig());q.scale.setScalar(U);q.position.set(0,2.42,-.56);dorf.add(q);dorf.userData.rad=q}
{const b=new M.Bau();for(const[x,z,s]of[[-6.4,-3,1.5],[-5.4,-6,1.7],[5.9,-4.4,1.6],[7.4,-2.6,1.4],[-8.2,-4,1.7],[3.8,-8.4,1.5],[-3.4,-8.2,1.7],[9.4,-5,1.6]])M.baum(b,x/U,z/U,s);for(let i=0;i<9;i++)M.busch(b,(-7+i*1.75+hash(i,5))/U,(-1.1-hash(i,6)*.6-(Math.abs(i-4)<3?3.4:0))/U,7+hash(i,7)*4,i%3?0:F.gold);for(let i=0;i<7;i++){const x=(i<4?-4.4+i*.55:1.1+i*.0)/U;if(i<4)b.box(5,24+hash(i,9)*8,4,F.holzh,x,0,-22,{r:1,rz:(hash(i,8)-.5)*.3})}b.box(120,5,3,F.holz,-3.55/U,13,-19,{r:1,rz:.03});const g=rand(b.fertig());g.scale.setScalar(U);g.position.y=.05;dorf.add(g)}

// ---------- Schätze im Gestein ----------
const gem={};
{const b=()=>new M.Bau();let g=b();for(const[x,y,z,s,c]of[[-7,-3,2,11,fa(0xe07b2e)],[8,-5,3,10,fa(0xc9601f)],[1,8,2,10.5,fa(0xf09a45)],[10,8,0,6,fa(0xc9601f)]])g.add(flach(new T.DodecahedronGeometry(s)),c,x,y,z,{ry:x,rz:y,v:.25});gem.k=g;
 g=b();for(const[x,h,r,q]of[[0,30,9.5,0],[-12,19,7,.35],[12,21,7,-.32]]){g.add(flach(new T.CylinderGeometry(r,r,h,6)),fa(0x2fae5c),x,h*.12-3,q?-1:4,{rz:q,v:.3});g.add(flach(new T.CylinderGeometry(r*.55,r,r*.5,6)),fa(0x7fe89a),x-Math.sin(q)*(h/2+r*.25),h*.12-3+Math.cos(q)*(h/2+r*.25),q?-1:4,{rz:q,v:.1})}gem.s=g;
 g=b();for(const[x,h,r,q,c]of[[0,36,8,0,fa(0xa45be0)],[-9,26,7,.55,fa(0x8a3fce)],[10,27,7,-.5,fa(0xc083f2)],[-15,17,5,1.0,fa(0xa45be0)],[16,17,5,-1,fa(0x8a3fce)]])g.add(flach(new T.ConeGeometry(r,h,5)),c,x-Math.sin(q)*h*.25,-12+Math.cos(q)*h*.5,q?0:4,{rz:q,v:.35});gem.a=g;
 g=b();g.add(flach(new T.CylinderGeometry(9,17,10,8)),fa(0xff5a4e),0,7,2,{v:.1});g.add(flach(new T.CylinderGeometry(17,1,20,8)),fa(0xd01f35),0,-8,2,{v:.35});g.add(flach(new T.CylinderGeometry(8.6,8.6,1,8)),fa(0xffb0a0),0,12.4,2,{v:0});gem.r=g;
 g=b();for(let i=0;i<5;i++){const x=(i%3-1)*11+(i>2?5.5:0),y=i>2?6:-7;g.zyl(6,6,27,0xc8352b,x,y-13,i>2?2:4,{n:9,rz:0});g.zyl(6.5,6.5,4,0xf0dcae,x,y-3,i>2?2:4,{n:9})}g.box(38,5,18,F.holzd,0,-3,4,{r:1});g.zyl(1.2,1.2,12,0xf0dcae,2,19,2,{n:5,rz:-.4});g.kugel(3,0xffd23a,5,31,2,{n:7});gem.T=g;
 g=b();for(const[x,y,z,s]of[[-14,-6,2,9],[0,2,5,13],[14,-3,2,10],[7,14,1,8],[-10,11,1,8],[2,-14,2,8],[-20,4,0,5],[21,8,0,5]])g.add(flach(new T.IcosahedronGeometry(s)),s>9?0xffcf3d:0xf0a81e,x,y,z,{ry:x,v:.3});gem.A=g;
 g=b();g.add(new T.CylinderGeometry(20,17,9,12),0x3a2a2c,0,-10,2);g.add(new T.CylinderGeometry(16.5,16.5,3,12),0xff8a1e,0,-5.5,2,{v:0});for(const[x,y,r]of[[-6,0,5],[6,-1,6],[1,7,4],[4,15,2.6]])g.kugel(r,x>3?0xffd23a:0xffa52a,x,y,3,{n:8,v:0});gem.L=g}
const EZ={};for(const k in gem)EZ[k]=new Viele(geo(gem[k]),k==='T'||k==='A'||k==='L'?14:90);
// Lore: klappriger Holzkarren mit Eisenrädern
const LOREB=()=>{const b=new M.Bau();b.box(34,15,20,F.holz,0,8,0,{r:1.5});b.box(37,4,23,0x4d5260,0,20,0,{r:1});b.box(37,3,23,0x4d5260,0,9,0,{r:1});for(const q of[-1,1])for(const z of[-1,1])b.add(new T.CylinderGeometry(6,6,3.4,11),0x4d5260,q*10,6,z*10,{rx:PI/2});return b},LORE=new Viele(geo(LOREB()),24);
// Funkelsterne
const sternG=(()=>{const s=new T.Shape();for(let i=0;i<8;i++){const a=i*PI/4,r=i%2?.16:1;s[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}return new T.ShapeGeometry(s)})();
const FM=new T.MeshBasicMaterial({color:0xffffff}),funkel=new Viele(sternG,80,{mat:FM,kont:false});
const GLANZ={k:0xffc48a,s:0xb0ffc8,a:0xe6c4ff,r:0xffb8b0,A:0xfff0a0,T:0xffd060,G:0xe8ff90,L:0xffd060};Object.assign(GLANZ,STIL.glanz||{});

// ---------- Goblins ----------
const TEIL={};{const B=()=>{const b=new M.Bau(),k=b.kugel;b.kugel=function(r,f,x,y,z,o){o=Object.assign({},o);o.n=Math.max(5,Math.round((o.n||12)*.62));return k.call(this,r,f,x,y,z,o)};return b},Hd=GRUEN;
 let b=B();b.zyl(3.4,3.2,9,0x5a4632,0,-9,0,{n:7});b.box(7.5,4.5,12,0x3b2a22,0,-12,2.5,{r:1.6});TEIL.bein=b;
 b=B();b.kugel(9.6,0x7a5a36,0,17,0,{sy:1.08,sz:.9,n:12,v:.35});b.zyl(9.4,9,3.4,0x33231c,0,11.5,0,{n:12});b.box(4.6,4.6,2,F.gold,0,11,8.6,{r:.5});b.box(6,7,2,0x9b7d4c,-4,17,8,{r:.5,rz:.3});b.kugel(3,Hd,-10.5,13,3,{n:8});b.zyl(2.5,2.3,9,Hd,-10,13,1.5,{n:7,rz:-.2});TEIL.leib=b;
 const kopf=b=>{b.kugel(10.6,Hd,0,0,0,{sx:1.14,sy:.92,sz:.96,n:14,v:.3});for(const q of[-1,1]){b.add(new T.ConeGeometry(4.8,19,7),Hd,q*18,2.5,-1,{rz:-q*1.32,sz:.5,v:.2});b.kugel(3.7,0xfff0a8,q*4.6,2.2,8.2,{n:9,v:0});b.kugel(1.7,0x1c0f16,q*4.4+.4,2,11.2,{n:7});b.box(7.4,2,3,GRUEND,q*4.8,5.4,8.8,{rz:q*.38,r:.6})}b.add(new T.ConeGeometry(3.1,10,7),0x93b548,0,-1.6,13,{rx:PI/2+.35,v:.1});b.box(9.6,2.2,2,0x2a1218,0,-6.4,8.2,{r:.5});for(const x of[-3,1.4])b.box(2,2.8,1.6,0xfff5d8,x,-5.8,9.1,{r:.2})};
 b=B();kopf(b);b.add(new T.SphereGeometry(11.6,14,7,0,PI*2,0,PI*.46),0x6b6f7c,0,3.2,-1,{sx:1.08});b.zyl(13.4,13.4,2,0x4d5260,0,3,-1,{n:14});b.zyl(2.2,2.2,6,0xf0e2c0,0,13,3,{n:7});b.kugel(2.6,0xffc23a,0,21.4,3,{n:7,sy:1.5,v:0});TEIL.kopf0=b;
 b=B();kopf(b);b.zyl(11.8,8.6,12,0x8a5a34,0,5,-1,{n:10});b.zyl(12.4,12.4,2.6,0x4d5260,0,5.5,-1,{n:10});b.zyl(9.6,9.4,2.2,0x4d5260,0,14,-1,{n:10});TEIL.kopf1=b;
 b=B();kopf(b);b.add(new T.SphereGeometry(11.8,12,7,0,PI*2,0,PI*.5),0x9b3f33,0,2.2,-1.4,{sx:1.1});b.add(new T.ConeGeometry(6,17,8),0x9b3f33,0,15,-5,{rx:-.7});b.kugel(3,F.gold,0,21,-11,{n:7});TEIL.kopf2=b;
 b=B();kopf(b);b.zyl(14,14,2,0x2a2030,0,5,-1,{n:12});b.zyl(9.5,8.6,15,0x2a2030,0,6,-1,{n:12});b.zyl(9.8,9.8,3.4,F.gold,0,8,-1,{n:12});for(const q of[-1,1])b.add(new T.ConeGeometry(2.2,9,6),0xe8dcc0,q*4.6,-3.6,11,{rz:q*1.9});TEIL.kopf3=b;
 // Arm mit Werkzeug, Drehpunkt an der Schulter
 const arm=b=>{b.zyl(2.5,2.4,10,Hd,0,-9,3,{n:7,rx:-.5});b.kugel(3.2,Hd,0,-9.5,6.5,{n:8})};
 b=B();arm(b);b.zyl(1.6,1.6,20,0xb9bcc8,0,-15,8,{n:6,rx:.5});b.kugel(5,0xd3d6e0,0,7,14,{sz:.45,sy:1.4,n:9});TEIL.arm0=b;
 b=B();arm(b);b.zyl(1.9,1.9,34,F.holz,0,-14,8,{n:6,rx:.4});b.add(new T.TorusGeometry(17,2.8,6,12,PI*.62),0x9aa0b0,0,1,10,{ry:PI/2,rx:.4,rz:0});b.l[b.l.length-1].rotateX(0);TEIL.arm1=b;
 // Fürs Dorf: leere Hand, Hammer, Kelle, Schaufel, Zauberstab und die Kochmütze
 b=B();arm(b);TEIL.armh=b;b=B();arm(b);b.zyl(1.8,1.8,26,F.holz,0,-14,8,{n:6,rx:.4});b.box(10,10,19,0x8a90a2,0,9,14,{r:2,rx:.4});TEIL.armk=b;
 b=B();arm(b);b.zyl(1.6,1.6,34,F.holzh,0,-32,12,{n:6,rx:-.25});b.kugel(5,F.holz,0,-31,17,{n:8,sy:.7});TEIL.arml=b;b=B();arm(b);b.zyl(1.7,1.7,30,F.holz,0,-20,10,{n:6,rx:.9});b.box(13,3,15,0x8a90a2,0,-19,30,{r:1,rx:.3});TEIL.arms=b;
 b=B();arm(b);b.zyl(1.7,2.2,42,F.holzd,0,-22,8,{n:6});b.add(flach(new T.IcosahedronGeometry(6)),0x8fe8ff,0,24,8,{v:0});TEIL.armz=b;
 b=B();kopf(b);b.zyl(10.5,10.5,7,0xfff6e4,0,4.5,-1,{n:11});for(const[x,z]of[[-5,1],[5,1],[0,-6],[0,4]])b.kugel(7.5,0xfff6e4,x,15,z-1,{n:8});TEIL.kopfk=b;
 b=B();arm(b);b.box(11,13,20,0xc8462b,0,-14,10,{r:3});b.box(12,4,8,F.gold,0,-11,6,{r:1});b.add(flach(new T.ConeGeometry(8,24,8)),0xc3c8d6,0,-8,32,{rx:PI/2});for(let i=0;i<3;i++)b.add(new T.TorusGeometry(6.6-i*1.9,1.1,5,10),0x6b6f7c,0,-8,25+i*6);TEIL.arm2=b}
const GT={};for(const k in TEIL)GT[k]=new Viele(geo(TEIL[k]),k==='bein'?200:100);
const A0=new T.Matrix4(),A1=new T.Matrix4(),QQ=new T.Quaternion(),EU=new T.Euler(),VP=new T.Vector3(),VS=new T.Vector3();
const teil=(k,B,x,y,z,rx,ry,rz,f)=>{A1.compose(VP.set(x,y,z),QQ.setFromEuler(EU.set(rx,ry,rz)),VS.set(1,1,1)).premultiply(B);GT[k].mat(A1,f)};
// g: x y z, dreh (−1 links … 1 rechts), gang (Beinphase), geht, schlag (0..1 Ausholen), nr, zeug, russ, jubel, kipp
function goblin(g){const s=U*(1.08+hash(g.nr,3)*.26)*(g.s||1),hop=Math.abs(Math.sin(g.gang))*(g.geht?2.6:0)+(g.jubel?Math.abs(Math.sin(g.gang*1.3))*9:0),f=g.russ?0x4a3f3f:g.kalt?0x9fc8ff:null;
 A0.compose(VP.set(g.x,g.y,g.z),QQ.setFromEuler(EU.set(0,g.dreh*1.12,(g.kipp||0)+Math.sin(g.gang)*(g.geht?.09:.02))),VS.set(s,s*(1+(g.geht?0:Math.sin(g.gang*.6)*.025)),s));
 const b=g.geht?Math.sin(g.gang)*.85:0,si=g.sitz?-1.45:0;if(si)A0.multiply(A1.makeTranslation(0,3,0));teil('bein',A0,-4.4,12+hop,si?2:0,b+si,0,0,f);teil('bein',A0,4.4,12+hop,si?2:0,si-b,0,0,f);teil('leib',A0,0,hop-1,0,g.schlag?.14+g.schlag*.2:.05,0,0,f);
 teil('kopf'+(g.chef?3:g.chefkoch?'k':g.nr%3),A0,0,31.5+hop,2,(g.schlag||0)*.2+(g.geht?0:Math.sin(g.gang*.23+g.nr)*.08),g.geht?0:Math.sin(g.gang*.17+g.nr*2)*.4,0,f);
 if(g.beide)teil('armh',A0,-10.5,22+hop,1,g.arm!=null?g.arm:0,0,0,f);teil('arm'+g.zeug,A0,10.5,22+hop,1,g.arm!=null&&!g.jubel?g.arm:g.jubel?-2.4+Math.sin(g.gang*2)*.3:g.zeug===2&&g.schlag!=null?-.05+Math.sin(g.gang*9)*.1:g.schlag!=null?-1.9+g.schlag*2.1:-.45+b*.4,0,g.armz||0,f)}

// ---------- Ausbau der Stollen: Leitern, Stützen, Laternen, Pilze, Kristalle ----------
const deko={};{const B=()=>new M.Bau();let b=B();for(const q of[-1,1])b.box(4,61,4,F.holz,q*11,-30.5,0,{r:.8});for(let i=0;i<5;i++)b.box(25,3.4,3.4,F.holzh,0,-26+i*12.4,1.5,{r:.6,rz:(hash(i,1)-.5)*.16});deko.leiter=b;
 b=B();for(const q of[-1,1])b.box(6,49,7,F.holzd,q*25,-26,0,{r:1,rz:q*.04});b.box(63,7,8,F.holz,0,20,0,{r:1,rz:.03});b.box(5,16,4,F.holz,-19,8,0,{r:.8,rz:-.8});b.box(5,16,4,F.holz,19,8,0,{r:.8,rz:.8});deko.stuetze=b;
 b=B();b.zyl(.9,.9,9,F.dunkel,0,8,0,{n:5});b.zyl(5.6,3.4,4,F.dunkel,0,4,0,{n:8});b.zyl(4.2,4.6,9,0xffc94a,0,-5,0,{n:8,v:0});b.zyl(5.6,5.6,2.6,F.dunkel,0,-7.4,0,{n:8});deko.laterne=b;
 b=B();for(const[x,h,r,c]of[[-9,20,12,0x3fc4b0],[7,30,15,0x55e0c4],[18,12,8,0x3fc4b0]]){b.zyl(3.4,2.6,h,0xe4dcc0,x,-26,0,{n:8});b.add(new T.SphereGeometry(r,12,6,0,PI*2,0,PI/2),c,x,-27+h,0,{sy:.8,v:.3});for(let i=0;i<3;i++)b.kugel(r*.16,0xf4fff0,x+(i-1)*r*.5,-27+h+r*.6,r*.55,{n:6})}deko.pilz=b;
 b=B();for(const[x,h,r,q,c]of[[0,46,8,0,0x9a7bf0],[-11,30,6.5,.35,0x7a5ae0],[12,32,6.5,-.4,0xc0a4ff]])b.add(flach(new T.ConeGeometry(r,h,5)),c,x-Math.sin(q)*h*.4,-28+Math.cos(q)*h*.5,0,{rz:q,v:.35});deko.kristall=b;
 b=B();b.zyl(2.4,2.4,26,0xe6dabd,0,-13,0,{n:7});for(const y of[-13,13])for(const q of[-1,1])b.kugel(3.8,0xe6dabd,q*3,y,0,{n:8});deko.knochen=b;
 b=B();schaedel(b,0,3,0,1.2);deko.schaedel=b;
 b=B();b.box(44,5,20,F.holzd,0,-24,0,{r:1});for(const q of[-1,1])b.box(4,16,20,F.holz,q*21,-29,0,{r:1});b.box(40,5,18,0xb8482f,2,-19,0,{r:2});b.box(11,5,15,0xf0e4c8,-14,-17,0,{r:2});deko.bett=b;
 b=B();b.zyl(12,10,14,F.holzd,0,-29,0,{n:9});b.box(27,8,12,0x4d5260,0,-15,0,{r:2});b.add(new T.ConeGeometry(5,13,8),0x4d5260,18,-10,0,{rz:-PI/2});b.box(12,3,5,0xff9a2a,-3,-7,0,{r:1,v:0});deko.werk=b;
 b=B();for(const[x,h,r,q]of[[-20,30,8,.15],[-6,40,10,-.05],[9,34,9,.08],[22,26,7,-.18]])b.add(flach(new T.CylinderGeometry(r*.35,r,h,5)),x%2?0xc8ecff:0xa4d8f6,x,-29+h/2,0,{rz:q,v:.3});for(const[x,h]of[[-14,16],[2,22],[16,14]])b.add(flach(new T.ConeGeometry(4,h,5)),0xe4f6ff,x,30-h/2,0,{rx:PI,v:.1});deko.eis=b}
// Ausbauten der Etagen, alle stehen auf dem Stollenboden (y -29) und lehnen an der Rückwand
{const B=()=>new M.Bau();let b=B();b.zyl(2,2.6,40,F.holzd,0,-9,0,{n:6});b.box(24,3,3,F.holz,0,11,0,{r:.8});for(const q of[-1,1]){b.zyl(.8,.8,6,F.dunkel,q*9,7,0,{n:5});b.zyl(5.4,3.2,3.6,F.dunkel,q*9,4,0,{n:8});b.zyl(4.4,4.8,9,0xffd45a,q*9,-3,0,{n:8,v:0});b.zyl(5.4,5.4,2.4,F.dunkel,q*9,-8,0,{n:8})}deko.a_licht=b;
 b=B();b.box(30,5,16,F.holzd,0,-27,0,{r:1});b.zyl(13,13,26,0xa8703a,0,-10,0,{n:12,rz:PI/2,v:.2});for(const x of[-9,0,9])b.zyl(13.7,13.7,2.6,0x5b606e,x,-10,0,{n:12,rz:PI/2});b.box(4,4,7,F.gold,5,-17,13,{r:1});b.kugel(5,0xfff4d8,5,-25,15,{n:7,sy:.7});deko.a_fass=b;
 b=B();b.box(32,17,20,0x9a5f30,0,-20,0,{r:1.5});for(const q of[-1,1])b.box(4,18,21,F.gold,q*11,-20,0,{r:1});b.box(32,4,18,0x7a4622,0,-2,-9,{r:1.5,rx:-1.1});for(const[x,y,r]of[[-9,-9,6],[1,-7,7],[10,-9,6],[-3,-4,5]])b.kugel(r,0xffcf3d,x,y,1,{n:8,v:.2});deko.a_kiste=b;
 b=B();for(const q of[-1,1])b.box(4,20,4,F.holz,q*11,-20,0,{r:1,rz:q*.2});b.box(28,4,8,F.holzd,0,-13,0,{r:1});b.zyl(15,15,6,0xa9adba,0,-6,4,{n:14,rx:PI/2,v:.2});b.zyl(3,3,9,F.gold,0,-6,4,{n:8,rx:PI/2});b.box(3,12,3,F.holz,14,-3,7,{r:.8,rz:-.5});deko.a_stein=b;
 b=B();b.zyl(15,12,20,0xb8412f,0,-18,0,{n:12,v:.15});for(const y of[-27,-9])b.zyl(15.6,15.6,3,F.gold,0,y,0,{n:12});b.zyl(14,14,2,0xf3e4c2,0,-7,0,{n:12});for(const q of[-1,1]){b.zyl(1.3,1.3,20,F.holzh,q*7,-1,5,{n:5,rz:q*.9});b.kugel(3.2,0xf3e4c2,q*-1,-6,6,{n:7})}deko.a_trommel=b;
 b=B();for(const q of[-1,1])b.box(4,36,5,F.holz,q*15,-12,0,{r:1,rz:-q*.12});b.zyl(6.5,6.5,26,0xc99a5a,0,1,0,{n:10,rz:PI/2});b.zyl(2,2,40,F.dunkel,0,1,0,{n:6,rz:PI/2});b.box(3,12,3,F.holzh,21,-4,0,{r:.8});b.zyl(.9,.9,16,0xe8d6a8,0,-10,6,{n:5});b.zyl(8,6,10,F.holzd,0,-22,6,{n:9});b.kugel(6,0xffcf3d,0,-17,6,{n:8,sy:.6});deko.a_winde=b;
 b=B();b.zyl(1.6,2,54,F.holzd,-8,-3,0,{n:6});b.kugel(3.4,F.gold,-8,25,0,{n:7});b.box(24,25,2,0x3f9a4a,5,9,0,{r:1,rz:.03,v:.1});b.box(24,4,2.4,F.gold,5,-3,.2,{r:.8,rz:.03});schaedel(b,5,11,2.6,.62);deko.a_fahne=b}
const AUSX=[-.3,.3];
const DK={};for(const k in deko)DK[k]=new Viele(geo(deko[k]),k==='leiter'?90:k==='stuetze'||k==='laterne'?60:40);
// Plätze einer Etage: zwei je offenem Feld neben dem Schacht, von innen nach außen, nie auf einer Ader. Ab dem achten Ausbau wächst der alte an seinem Platz
const ausT={},plaetze=(S,e)=>{const L=[];for(let d=1;d<=4;d++)for(const q of[-1,1]){const i=e*W+K.SCHACHT+q*d;if(sicht[i]>.9&&!S.minen.some(m=>m.i===i))L.push(i)}const P=[];for(const x of[0,1])for(const i of L)P.push([X(i)+AUSX[(i%W<K.SCHACHT)===(x===0)?1:0],Y(i)]);return P.length?P:[[X(e*W+K.SCHACHT)-.42,Y(e*W)],[X(e*W+K.SCHACHT)+.42,Y(e*W)]]};
function ausbauten(dt,S){for(const e of K.ETAGEN){const n=K.stand(S,e);if(!n||S.um[e]||sicht[e*W+K.SCHACHT]<.9)continue;const y=Y(e*W);if(y>blick.y+sichtH*.62||y<blick.y-sichtH*.62)continue;const P=plaetze(S,e);
  for(let j=0;j<Math.min(7,n);j++){const st=j+7<n?2:1,k=e+'.'+j+'.'+st;ausT[k]=ausT[k]==null?(ausNeu?0:9):ausT[k]+dt;const t=kl(ausT[k]*3.4,0,1),pop=t>=1?1:t*(1+Math.sin(t*PI)*.7),[x,y0]=P[j%P.length],s=U*(st>1?.92:.72)*pop,a=K.ausbau(S,e,j).k;DK['a_'+a].an(x+(j>=P.length?.16:0),y0-.47+29*s,j>=P.length?-.62:-.86,s,0,a==='fahne'?Math.sin(zeit*1.6+j)*.12:0,0)}}ausNeu=true}
let ausNeu=false;
const seit=new Float32Array(W*H).fill(0); // wie lange ein Feld offen ist: der Ausbau ploppt nacheinander hinein
const HOEHLE=[...K.neu({...K.dauer(),berg:ART}).f].map(x=>x===1);
function dekoBauen(dt,B){for(const k in DK)DK[k].leer();const um=B.S.um;for(const m of B.minen)if(m.kalt>.35)DK.eis.an(X(m.i),Y(m.i)+.02,-.42,U*(.45+.6*(m.kalt-.35)/.65));const offen=i=>i>=0&&i<W*H&&sicht[i]>.9;
 for(let i=0;i<W*H;i++){if(!offen(i))continue;if(netz.has(i))seit[i]+=dt;const c=i%W,r=i/W|0,x=X(i),y=Y(i),h=hash(c,r+7),u=offen(i+W),o=r?offen(i-W):true,li=c>0&&offen(i-1),re=c<W-1&&offen(i+1),pl=a=>{const t=kl((seit[i]-a)*4.5,0,1);return t>=1?1:t<=0?0:t*(1+Math.sin(t*PI)*.45)};
  if(HOEHLE[i]&&r>1&&r<31&&!um[r]){if(!u&&h>.25)(r<20?DK.pilz:DK.kristall).an(x+(h-.5)*.3,y-.02,-.95,U*(.7+h*.5),0,h*6,0);continue}if(HOEHLE[i]&&r>1&&!um[r])continue;
  const leiter=c===K.SCHACHT&&r<31;if(um[r]&&!leiter&&c%2){const a=um[r],t=pl(.1+Math.abs(c-4)*.12);if(t)DK[a==='pilz'?'pilz':a].an(x,y-.02,a==='pilz'?-.95:-.7,U*t,0,a==='pilz'?h*6:0,0);if(!u&&!o&&c%4===1)DK.laterne.an(x+.5,y+.3,-.6,U*1.15,0,0,Math.sin(zeit*1.4+i)*.12);continue}if(leiter){const s=pl(.25);if(s)DK.leiter.an(x,y,-1.08,U*s)}
  if(li&&re&&!u&&!o&&(c+r)%2===0){const s=pl(.45);if(s)DK.stuetze.an(x,y+.02,-.85,U*.98*s,0,0,0);if(s)DK.laterne.an(x+.05,y+.2,-.5,U*s*1.15,0,0,Math.sin(zeit*1.4+i)*.12)}
  else if(!u&&!o&&(li||re)&&h>.55){const s=pl(.5);if(s)DK.laterne.an(x,y+.3,-.6,U*s*1.15,0,0,Math.sin(zeit*1.4+i)*.12)}}
 for(let i=W*2;i<W*(H-2);i++){const h=hash(i,77);if(h>.955&&!sicht[i]&&!schatz[i]&&hell(i)>.25)DK[h>.982?'schaedel':'knochen'].an(X(i),Y(i),.04,U*.8,0,0,h*400)}
 ausbauten(dt,B.S);for(const k in DK)DK[k].fertig()}

// ---------- Der Drache ----------
const drache=new T.Group(),dk={};{const rot=0xb8402c,rd2=0x8a2a26,gelb=0xe8a84a;let b=new M.Bau();
 for(let i=0;i<46;i++){const a=hash(i,31)*7,e=Math.sqrt(hash(i,32));b.zyl(9,9,3.4,i%3?0xffcf3d:0xf0a81e,Math.cos(a)*e*165,-6+(1-e)*34+hash(i,33)*6,Math.sin(a)*e*22+16,{n:9,rx:(hash(i,34)-.5)*.9,rz:(hash(i,35)-.5)*.9})}
 b.kugel(120,0xf0b42a,0,-2,2,{sx:1.4,sy:.22,sz:.2,n:20,v:.35});for(const[x,k]of[[-110,'r'],[96,'s'],[128,'a'],[-76,'a'],[70,'r']])for(const g of gem[k].l){const q=g.clone();q.translate(x,24-Math.abs(x)*.12,28);b.l.push(q)}
 // Leib: pummelig, heller Bauch, Vorderpfoten auf dem Gold. Gebaut wie die Tiere im Pfotenpark: großer runder Kopf, große Glanzaugen, helle Schnauze
 const creme=0xf7dca6,hell=0xd4583a,horn=0xf6e7c4;
 b.kugel(58,rot,30,58,-8,{sx:1.42,sy:.98,sz:.72,n:20,v:.22});b.kugel(44,creme,-6,44,12,{sx:1.15,sy:.92,sz:.72,n:16,v:.08});for(let i=0;i<4;i++)b.box(62-i*7,3,4,0xe0b877,-10+i*2,24+i*13,43-i*2.6,{r:1.5,rz:.05});
 b.kugel(36,rot,84,38,12,{sx:1.05,sy:.95,sz:.8,n:16,v:.2});b.kugel(15,hell,92,48,37,{sx:1.1,sz:.4,n:11,v:0});
 for(const[x,z]of[[-46,40],[6,46],[84,44]]){b.kugel(17,rot,x,15,z,{sx:1.15,sy:.74,sz:1.1,n:13,v:.12});for(let i=-1;i<2;i++)b.add(new T.ConeGeometry(4,11,7),horn,x+i*9,11,z+18,{rx:1.75,v:0})}
 // Schwanz schwingt vorn herum und endet in einem Herzblatt
 for(let i=0;i<15;i++){const t=i/14,a=-.5+t*2.15;b.kugel(25-t*17,rot,74+Math.cos(a)*62-t*t*46,20-t*7,Math.sin(a)*48+6,{n:12,v:.12})}b.add(flach(new T.ConeGeometry(15,28,4)),gelb,6,18,58,{rz:1.35,sz:.55});
 // Weiche runde Zacken auf dem Rücken, Tupfen an der Seite
 for(let i=0;i<8;i++){const q=i-3.2;b.add(new T.ConeGeometry(10-Math.abs(q)*.7,25-Math.abs(q)*2.2,9),gelb,-36+i*20,115-q*q*2.7,-8,{rz:-q*.15,sz:.6,v:.15})}for(const[x,y,r]of[[42,86,8],[62,74,10],[34,68,6],[72,90,5]])b.kugel(r,hell,x,y,27-(y-70)*.35,{sz:.35,n:10,v:0});dk.leib=b;
 // Flügel mit runden Bögen und Fingern
 b=new M.Bau();{const s=new T.Shape();s.moveTo(0,0);s.quadraticCurveTo(2,62,34,104);s.quadraticCurveTo(44,64,78,88);s.quadraticCurveTo(68,48,106,54);s.quadraticCurveTo(74,30,66,2);s.quadraticCurveTo(36,16,0,0);b.add(new T.ExtrudeGeometry(s,{depth:5,bevelEnabled:false}),0xe58a4a,0,0,0,{v:.25})}for(const[l,a]of[[108,-.31],[112,-.72],[104,-1.08]])b.zyl(4.2,2.2,l,rot,Math.sin(-a)*l/2,Math.cos(a)*l/2-l/2,4,{n:8,rz:a});b.kugel(9,rot,0,2,4,{n:10});b.kugel(6,gelb,33,104,4,{n:9});dk.fluegel=b;
 // Kopf: schaut nach vorn
 b=new M.Bau();b.zyl(28,24,40,rot,36,-32,-24,{n:14,rz:-.95});b.kugel(46,rot,0,10,0,{sx:1.1,sy:.94,sz:.92,n:22,v:.16});b.kugel(25,hell,0,-6,33,{sx:1.25,sy:.72,sz:.95,n:16,v:.06});for(const q of[-1,1]){b.kugel(4.4,0x4a1a1c,q*9.5,1,54,{sy:.8,sz:.6,n:9,v:0});b.kugel(8,0xf08a6a,q*37,-3,27,{sz:.45,sy:.72,ry:q*.6,n:10,v:0});b.add(new T.ConeGeometry(4,11,8),0xfffaf0,q*19,-23,43,{rx:PI,v:0});
  b.add(new T.CylinderGeometry(7,10.5,24,10),horn,q*25,56,-6,{rz:-q*.38,v:.1});b.add(new T.ConeGeometry(7,26,10),horn,q*31.5,76,-9,{rz:-q*.12,rx:-.12,v:.05});b.add(new T.ConeGeometry(14,36,9),rot,q*57,24,-8,{rz:-q*1.2,sz:.45,v:.1});b.add(new T.ConeGeometry(8,24,8),0xe58a4a,q*56,24,-3.5,{rz:-q*1.2,sz:.4,v:0});b.box(21,6.5,9,rd2,q*20,38.5,35,{rz:-q*.2,r:3})}
 for(let i=0;i<3;i++)b.add(new T.ConeGeometry(8-i,22-i*3,9),gelb,0,56-i*6,2-i*16,{rx:-.25-i*.35,sx:.65,v:.1});dk.kopf=b;
 b=new M.Bau();b.kugel(23,creme,0,-17,28,{sx:1.2,sy:.52,sz:.98,n:15,v:.06});b.kugel(13,0xb03a44,0,-9.5,34,{sx:1.2,sy:.3,n:11,v:0});dk.kiefer=b;
 b=new M.Bau();for(const q of[-1,1]){b.kugel(14.5,0xffd84a,q*20,20,33,{sz:.62,sy:1.12,n:16,v:0});b.kugel(8.6,0x2a1418,q*18.6,19.5,40,{sx:.82,sy:1.32,sz:.5,n:13,v:0});b.kugel(3.5,0xffffff,q*18.6-3,25.5,43.6,{n:8,v:0});b.kugel(1.8,0xffffff,q*18.6+3.2,14.5,43.8,{n:7,v:0})}dk.auge=b;
 b=new M.Bau();for(const q of[-1,1]){b.kugel(15.4,rot,q*20,20,33,{sz:.68,sy:1.12,n:16,v:.05});b.box(23,3,4,0x4a1a1c,q*20,8,42,{r:1.4,ry:q*.2})}dk.lid=b;
 for(const k in dk){dk[k]=rand(dk[k].fertig())}const kp=dk.kh=new T.Group();kp.add(dk.kopf,dk.kiefer,dk.auge,dk.lid);kp.position.set(-66,62,34);kp.rotation.y=-.16;dk.fluegel.scale.setScalar(1.15);dk.fluegel.position.set(34,84,-14);drache.add(dk.leib,dk.fluegel,kp);drache.scale.setScalar(.0175);drache.position.set(.25,-34.95,-.62);drache.visible=false;sz.add(drache);dk.wach=0;dk.bruell=0}

// ---------- Teilchen ----------
const brocken=new Viele(geo((()=>{const b=new M.Bau();b.add(flach(new T.DodecahedronGeometry(1)),0xffffff,0,0,0,{v:.3});return b})()),160),wolke=new Viele((()=>{const g=new T.IcosahedronGeometry(1,2);M.kante(g);return g})(),130,{mat:new T.MeshToonMaterial({color:0xffffff,gradientMap:M.stufen,emissive:0x2a2622}),kont:KONT2}),muenze=new Viele(geo((()=>{const b=new M.Bau();b.add(new T.CylinderGeometry(1,1,.32,14),0xffcf3d,0,0,0,{rx:PI/2,v:0});b.add(new T.CylinderGeometry(.66,.66,.38,12),0xf0a81e,0,0,0,{rx:PI/2,v:0});return b})()),70);
let teile=[];const neuT=p=>{if(teile.length<330)teile.push(Object.assign({t:0,vx:0,vy:0,vz:0,rx:R()*6,rz:R()*6,w:(R()-.5)*14},p))};
const STAUB=[0xb08a60,0xa8a694,0x9a8ec4,0xc07a5a],BROCK=[0x8a5c38,0x7c7d70,0x64599a,0x8a4438];
function hacken(x,y,sch,n){for(let i=0;i<n;i++)neuT({k:'b',x:x+(R()-.5)*.6,y:y+(R()-.5)*.6,z:.1+R()*.2,vx:(R()-.5)*4,vy:1.5+R()*3,vz:1+R()*2.5,s:.05+R()*.09,f:BROCK[sch],l:.7+R()*.4,g:13});for(let i=0;i<n/3;i++)neuT({k:'w',x:x+(R()-.5)*.6,y:y+(R()-.5)*.5,z:.1,vx:(R()-.5)*1.2,vy:.4+R()*.8,s:.15+R()*.13,f:STAUB[sch],l:.5+R()*.3})}
function bumm(x,y,sch){for(let i=0;i<26;i++){const a=R()*7,v=2+R()*6;neuT({k:'w',x:x+Math.cos(a)*.3,y:y+Math.sin(a)*.3,z:.2+R()*.6,vx:Math.cos(a)*v,vy:Math.sin(a)*v,s:.35+R()*.45,f:0,feuer:1,l:.55+R()*.6})}hacken(x,y,sch,34);for(let i=0;i<14;i++){const a=R()*7,v=6+R()*8;neuT({k:'b',x,y,z:.5,vx:Math.cos(a)*v,vy:Math.sin(a)*v+3,vz:2+R()*4,s:.07+R()*.12,f:BROCK[sch],l:1.1,g:14})}ruettel=Math.max(ruettel,.55)}
function feuer(x,y,n){for(let i=0;i<n;i++)neuT({k:'w',x:x+(R()-.5)*.7,y:y+(R()-.5)*.5,z:-.4+R()*.8,vx:(R()-.5)*2,vy:1+R()*3,s:.25+R()*.4,f:0,feuer:1,l:.5+R()*.5})}
function rauch(x,y,z,s,f){neuT({k:'w',x,y,z,vx:.15+R()*.2,vy:.5+R()*.3,s,f:f||0x9a8f8a,l:2.2})}
const FEU=[[.0,0xfff0a0],[.14,0xffb52a],[.32,0xf0561a],[.52,0x5a3a36],[.75,0x3a2e30]];
// Beute fliegt zu einem Punkt am Bildschirm (Goldanzeige)
const flug=[],ziel=new T.Vector3();
function fliege(k,x,y,warte,ankunft){flug.push({k,x,y,z:.3,t:-(warte||0),ankunft,dx:(R()-.5)*1.6,dy:.7+R()*.7})}

// ---------- Abgesteckter Weg ----------
// Bohlen im Fels zeigen, wo als Nächstes gegraben wird, am Ziel hackt eine Spitzhacke. Reicht das Gold noch nicht, liegt beides im Dunkeln
const LEUCHT=new Viele(geo((()=>{const b=new M.Bau();for(const[x,h,r,c]of[[-8,20,11,0x4ff0d8],[8,30,14,0x7cfff0],[17,13,7,0x4ff0d8]]){b.zyl(3.2,2.6,h,0xf4fff0,x,-24,0,{n:8,v:0});b.add(new T.SphereGeometry(r,12,6,0,PI*2,0,PI/2),c,x,-25+h,0,{sy:.85,v:0});for(let i=0;i<3;i++)b.kugel(r*.18,0xffffff,x+(i-1)*r*.5,-25+h+r*.6,r*.55,{n:6,v:0})}return b})()),4),BOHLE=new Viele(geo((()=>{const b=new M.Bau();b.box(27,15,6,0xf0b558,0,0,0,{r:1.5,v:0});b.box(3.4,15.5,6.6,0x8a5226,-7,0,0,{r:.6,v:0});return b})()),120),PICKE=new Viele(geo((()=>{const b=new M.Bau();for(const g of TEIL.arm1.l.slice(2))b.l.push(g.clone());return b})()),3),
 rot=new Viele(new T.PlaneGeometry(.9,.9),70,{mat:new T.MeshBasicMaterial({color:0xff5a2a,transparent:true,opacity:.42,depthWrite:false}),kont:false});rot.m.renderOrder=5;
function strich(w,da,ende){const f=da?0xffffff:0x9a8b94;for(let i=1;i<w.length;i++){const q=w[i],p=w[i-1];if(sicht[q]>.5)continue;const x=X(q),y=Y(q),a=X(p),b=Y(p),hz=Math.abs(x-a)>.5;for(const t of[.25,.75]){if(i===w.length-1&&t>.5&&ende)continue;const n=q*2+(t>.5?1:0);BOHLE.an(a+(x-a)*t,b+(y-b)*t,.16,U*(1+(da?.05*Math.sin(zeit*5-i*1.6-t*1.6):0)),0,0,(hz?0:Math.PI/2)+(hash(n,3)-.5)*.3,f)}}
 if(ende&&w.length){const i=w[w.length-1],k=da?Math.pow(Math.abs(Math.sin(zeit*3.4)),2):.25;PICKE.an(X(i)+.42,Y(i)+.5,.75,U*1.5,0,-1.15,.5-k*.75,f)}}

// ---------- Kamera ----------
let ort_=null,feinheit=2,zeit=0,ruettel=0,bw=1,bh=1,dist=20,sichtH=20,schatz={};const blick={y:1.2,zoom:1};
function groesse(){bw=cv.clientWidth||innerWidth;bh=cv.clientHeight||innerHeight;rd.setPixelRatio(Math.min(feinheit,devicePixelRatio||1));rd.setSize(bw,bh,false);cam.aspect=bw/bh;cam.updateProjectionMatrix();const t=Math.tan(cam.fov*PI/360);dist=Math.max(9.25/2/(t*cam.aspect),13.5/2/t);sichtH=2*dist*t;M.strich.value.set(3.1/bw,3.1/bh);if(ort_)ort_().groesse(bw,bh)}
groesse();
const ST=new T.Raycaster(),MV=new T.Vector2(),EB=new T.Plane(new T.Vector3(0,0,1),0);
function feld(px,py){MV.set(px/bw*2-1,1-py/bh*2);ST.setFromCamera(MV,cam);const p=ST.ray.intersectPlane(EB,VP);if(!p)return null;return{x:p.x+W/2,y:-p.y,c:Math.floor(p.x+W/2),r:Math.floor(-p.y)}}
const schirm=(x,y,z)=>{VP.set(x,y,z||0).project(cam);return[(VP.x+1)/2*bw,(1-VP.y)/2*bh]};
const welt=(px,py,z)=>{MV.set(px/bw*2-1,1-py/bh*2);ST.setFromCamera(MV,cam);EB.constant=-z;const p=ST.ray.intersectPlane(EB,new T.Vector3());EB.constant=0;return p};

// ---------- Jedes Bild ----------
// B: {S, goblins, striche:[{w,f,dick,ende}], rot:[Felder], huepf:Map Feld→Stärke, zielPx:[x,y]}
function bild(dt,B){zuGoblins(sz);zeit+=dt;schatz=B.S.d;if(dreck.size){lichtNeu();for(const k of dreck)baue(k);dreck.clear()}
 let neu=false;for(let i=0;i<licht.length;i++){const d=lz[i]-licht[i];if(Math.abs(d)>.002){licht[i]+=d*Math.min(1,dt*3.2);neu=true}}if(neu||zeit<1){for(let i=0;i<licht.length;i++)LD[i*4]=licht[i]*255;lt.needsUpdate=true}
 // Kamera
 ruettel=Math.max(0,ruettel-dt*1.1);const w=ruettel*ruettel*.9,D=dist/blick.zoom;cam.position.set((blick.x||0)+Math.sin(zeit*61)*w,blick.y+D*.15+Math.sin(zeit*47)*w,D);cam.lookAt((blick.x||0)+Math.sin(zeit*61)*w*.6,blick.y,0);cam.updateMatrixWorld();
 const oben=blick.y+sichtH/2+3,unten=blick.y-sichtH/2-3;dorf.visible=oben>-1;for(let k=0;k<stuecke.length;k++)stuecke[k].visible=-k*ZE>unten&&-(k+1)*ZE<oben;
 // Schätze
 for(const k in EZ)EZ[k].leer();funkel.leer();for(const s in B.S.d){const i=+s,k=B.S.d[s],y=Y(i);if(y>oben||y<unten)continue;const x=X(i),h=kl(hell(i)*1.15,.30,1),p=B.huepf&&B.huepf.get(i)||0,gr=U*(1+p*.38+(p?Math.sin(zeit*11+i)*.05:0)),f=FARBE.setRGB(h,h,kl(h*1.15,0,1)).getHex(),dr=(hash(i,4)-.5)*.5;
  if(EZ[k])EZ[k].an(x,y,.12+p*.25,gr*(k==='T'?1:1.42),0,Math.sin(zeit*.8+i)*.25,p?Math.sin(zeit*13+i)*.12:dr,f);
  else if(k==='G'){// zwei Beine und ein Arm ragen aus dem Schutt und zappeln
   const z=Math.sin(zeit*5+i);GT.kopf1.an(x-.04,y+.06+Math.abs(z)*.05,.12,U*1.05,0,Math.sin(zeit*2.3)*.35,z*.14,f);GT.arm0.an(x+.2,y+.1,.1,U*1.05,-2.5+Math.sin(zeit*9)*.3,0,-.35+Math.sin(zeit*9)*.3,f);BR.push([x,y,h])}
  const fu=Math.sin(zeit*1.7+hash(i,8)*40);if(fu>.72)funkel.an(x+(hash(i,5)-.5)*.4,y+.18+(hash(i,6)-.5)*.2,.5,(fu-.72)*.95*(h<.6?1.15:.8),0,0,zeit*.6,GLANZ[k])}
 for(const a of B.minen){const y=Y(a.i);if(y>oben||y<unten)continue;const q=1+(a.hieb||0)*.10,x=X(a.i),k='ksar'[a.t];EZ[k].an(x,y+.12,-.95,U*1.9*q,0,0,0);EZ[k].an(x-.33,y-.26,-.85,U*.9*q,0,0,.5);EZ[k].an(x+.35,y-.28,-.85,U*.8*q,0,0,-.6)}
 for(const a of B.last)if(a.y<oben&&a.y>unten){if(a.karre)LORE.an(a.x,a.y,a.z,U*.95,0,a.dreh||0,0);EZ[a.k].an(a.x,a.y+(a.karre?.30:0),a.z,U*a.s,0,a.dreh||0,0)}LORE.fertig();LORE.leer();
 // Kreide
 for(const v of[BOHLE,PICKE,rot])v.leer();for(const s of B.striche)strich(s.w,s.da,s.ziel);for(const i of B.rot||[])rot.an(X(i),Y(i),.11,1);for(const v of[BOHLE,PICKE,rot])v.fertig();
 // Goblins
 for(const g of B.goblins)if(g.y<oben&&g.y>unten-1)goblin(g);for(const k in GT){GT[k].fertig();GT[k].leer()}
 // Teilchen
 brocken.leer();wolke.leer();muenze.leer();for(const[x,y,h]of BR)for(let j=0;j<5;j++)brocken.an(x+(j-2)*.13,y-.2-(j%2)*.09,.16+(j%2)*.08,.12+hash(j,2)*.05,j,j*2,j,FARBE.setRGB(.45*h,.38*h,.3*h).getHex());BR.length=0;
 LEUCHT.leer();for(const a of B.funde){if(ART===3){const q=Math.min(1,a.t*4,(a.l-a.t)*3),p=1+Math.sin(zeit*5+a.i)*.08;LEUCHT.an(X(a.i),Y(a.i)-.47+U*24*q*p,-.05,U*.95*q*p,0,Math.sin(zeit+a.i)*.4,0);funkel.an(X(a.i)+.2,Y(a.i)+.15,.3,(.2+Math.sin(zeit*7)*.08)*q,0,0,zeit,0xb8fff0);continue}const h=Math.abs(Math.sin(zeit*3.2+a.i))*.16,q=Math.min(1,a.t*4,(a.l-a.t)*3);muenze.an(X(a.i)-.14,Y(a.i)-.3+h,-.2,.15*q,0,zeit*3,0);muenze.an(X(a.i)+.13,Y(a.i)-.32+h*.7,-.1,.13*q,0,zeit*3+1,0);muenze.an(X(a.i),Y(a.i)-.12+h,-.15,.17*q,0,zeit*3+2,0);funkel.an(X(a.i)+.1,Y(a.i)+.1+h,.3,(.2+Math.sin(zeit*7)*.08)*q,0,0,zeit,0xfff0a0)}LEUCHT.fertig();
 teile=teile.filter(p=>(p.t+=dt)<p.l);for(const p of teile){if(p.g)p.vy-=p.g*dt;else{const k=Math.exp(-dt*3);p.vx*=k;p.vy=p.vy*k+dt*.5}p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const q=p.t/p.l;
  if(p.k==='b')brocken.an(p.x,p.y,p.z,p.s*(q>.8?(1-q)*5:1),p.rx+p.w*p.t,0,p.rz+p.w*p.t,p.f);else if(p.k==='m')muenze.an(p.x,p.y,p.z,p.s*(q>.85?(1-q)*6.6:1),p.rx+p.w*p.t,p.w*p.t,0);
  else{let f=p.f;if(p.feuer){f=FEU[0][1];for(const e of FEU)if(q>=e[0])f=e[1]}wolke.an(p.x,p.y,p.z,p.s*(1-Math.pow(1-Math.min(1,q*4),3))*(q>.5?(1-q)*2:1)*(1+q*.5),0,p.rx,p.rz,f)}}
 for(let i=flug.length-1;i>=0;i--){const p=flug[i];p.t+=dt;if(p.t<0){if(EZ[p.k])EZ[p.k].an(p.x,p.y,.35,U,0,0,0);continue}const z=welt(B.zielPx[0],B.zielPx[1],4),q=Math.min(1,p.t/.62),e=q*q*(3-2*q),x=p.x+(z.x-p.x)*e+p.dx*Math.sin(q*PI),y=p.y+(z.y-p.y)*e+p.dy*Math.sin(q*PI),s=1+Math.sin(q*PI)*.5-q*.55;
  if(p.k==='m')muenze.an(x,y,.4+3.6*e,.17*s,0,zeit*9+i,0);else EZ[p.k].an(x,y,.4+3.6*e,U*s,0,zeit*8,0);if(q>=1){flug.splice(i,1);p.ankunft&&p.ankunft()}}
 for(const k in EZ)EZ[k].fertig();for(const v of[funkel,brocken,wolke,muenze])v.fertig();for(const i of B.S.quellen){const y=Y(i);if(y<oben&&y>unten)EZ.L.an(X(i),y-.22+Math.sin(zeit*3+i)*.01,-.8,U*1.35)}EZ.L.fertig();dekoBauen(dt,B);
 // Dorf
 if(dorf.visible){for(const k in haeuser){const h=haeuser[k];if(h.t<.6){h.t+=dt;const q=Math.min(1,h.t/.6);h.g.scale.set(h.s*(1+Math.sin(q*PI*2)*.12*(1-q)),h.s*(q<.4?.55+q*1.5:1+Math.sin((q-.4)*8)*.13*(1-q)),h.s)}}dorf.userData.rad.rotation.z-=dt*(B.graebt?5:.5);
  if(B.lager&&Math.random()<dt*16)neuT({k:'w',x:B.lager[0]+(R()-.5)*.16,y:B.lager[1]+.08,z:B.lager[2],vx:0,vy:.7+R()*.4,s:.13+R()*.06,f:0,feuer:1,l:.45});
  if((rt-=dt)<0){rt=.55;rauch(-3.65,1.6+B.S.hacke*.18,-3,.17,0x6a6060)}}
 // Drache
 drache.visible=unten<-29;if(drache.visible){const a=Math.sin(zeit*1.3);dk.leib.scale.y=1+a*.018;dk.wach+=((B.wach||0)-dk.wach)*Math.min(1,dt*4);dk.bruell+=((B.bruell||0)-dk.bruell)*Math.min(1,dt*9);dk.kh.position.y=36+a*2+dk.wach*46;dk.kh.rotation.z=.12-dk.wach*.1;dk.kh.rotation.x=.12-dk.wach*.12-dk.bruell*.3;dk.kiefer.rotation.x=dk.bruell*.5;dk.lid.scale.y=Math.max(.02,1-dk.wach);dk.lid.position.y=dk.wach*30;dk.lid.visible=dk.wach<.85;dk.fluegel.rotation.z=.32-dk.wach*.32+Math.sin(zeit*(3+dk.bruell*12))*.05*(1+dk.bruell*2);
  if(!B.wach&&(dr-=dt)<0){dr=1.1;rauch(-2.6,-34.1,.1,.13,0xb0a0a0)}}
 uGl.value.set(0,-33.5,.55+Math.sin(zeit*2)*.08+dk.bruell*.8);
 rd.render(sz,cam)}
let rt=0,dr=0;const BR=[];
// Bild eines Modells für die Knöpfe
function foto(b,ry,zo){const n=192,g=rand(b.fertig()),s2=new T.Scene();g.rotation.y=ry||0;g.updateMatrixWorld(true);s2.add(g,sonne.clone(),new T.HemisphereLight(0xffffff,0x9a7a60,1.6));
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;const v=new T.Vector3();g.traverse(q=>{if(!q.isMesh||q.userData.k)return;const p=q.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(q.matrixWorld);v.y-=v.z*.3;x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y)}});
 const r=Math.max(x1-x0,y1-y0)/2*1.1/(zo||1),mx=(x0+x1)/2,my=(y0+y1)/2,c=new T.PerspectiveCamera(8,1,10,9000),D=r/Math.tan(4*PI/180);c.position.set(mx,my+D*.29,D*.957);c.lookAt(new T.Vector3(mx,my,0));
 const alt=M.strich.value.clone();rd.setPixelRatio(1);rd.setSize(n,n,false);M.strich.value.set(4.5/n,4.5/n);rd.setClearColor(0,0);rd.render(s2,c);const e=document.createElement('canvas');e.width=e.height=n;e.getContext('2d').drawImage(cv,0,0);M.strich.value.copy(alt);return e.toDataURL()}
// Das Dorf ist eine eigene Szene mit eigener Kamera. Die Goblins wandern beim Umschalten mit hinüber
const ort=BergDorf({reg:REG%2,T,M,F,U,rand,flach,gem,drache,Viele,geo,hash,kl,sonne,goblin,KONT2,lore:LOREB()});ort.groesse(bw,bh);ort_=()=>ort;let goblinsIn=sz;
const zuGoblins=S=>{if(goblinsIn!==S){goblinsIn=S;for(const k in GT)S.add(GT[k].m,GT[k].k)}};
function dorfBild(dt,B){zuGoblins(ort.sz);ort.bild(dt,B);for(const k in GT){GT[k].fertig();GT[k].leer()}rd.render(ort.sz,ort.cam)}
const fotos=()=>{const b=(...k)=>{const b=new M.Bau();for(const[t,x,y,z]of k)for(const g of TEIL[t].l){const q=g.clone();q.translate(x||0,y||0,z||0);b.l.push(q)}return b};
 // Werkzeug ohne Arm: die ersten beiden Teile sind Arm und Hand
 const wz=i=>{const b=new M.Bau();for(const g of TEIL['arm'+i].l.slice(2))b.l.push(g.clone());return b};
 const F_={hacke1:foto(wz(1),-1.15),hacke2:foto(wz(2),-1.0),goblin:foto(b(['kopf0',0,31.5,2]),-.35),chef:foto(b(['kopf3',0,31.5,2]),-.35),lore:foto((()=>{const b=LOREB();for(const[x,y,r]of[[-9,25,7],[4,26,8],[12,24,6],[-2,31,6]])b.add(flach(new T.IcosahedronGeometry(r)),0xffcf3d,x,y,2,{ry:x});return b})(),-.4),schmelze:foto(ort.HAUS.schmelze(1),-.25),...Object.fromEntries(['bier','schmied','huette','schatz'].map(k=>[k,foto(ort.HAUS[k](1),-.3)])),hort:foto(ort.HAUS.hort(2),-.3),
  ...Object.fromEntries(['pilz','bett','werk',...K.AUSBAU.map(a=>'a_'+a.k)].map(k=>{const b=new M.Bau();for(const g of deko[k].l)b.l.push(g.clone());return[k,foto(b,-.4)]})),dyn:foto((()=>{const b=new M.Bau();for(const g of gem.T.l)b.l.push(g.clone());return b})(),-.3),erz:'ksar'.split('').map(k=>foto((()=>{const b=new M.Bau();for(const g of gem[k].l)b.l.push(g.clone());return b})(),0))};groesse();return F_};
return{art:ART,ort,dorfBild,bild,setze,vorbau(id,l){hausBau(id,l)},feiner(q){feinheit=q;rd.setPixelRatio(q);rd.setSize(bw,bh,false)},lampe(x,y){uLa.value.x=x;uLa.value.y=y},sicht,netz,haus,hacken,bumm,feuer,rauch,fliege,groesse,feld,schirm,blick,fotos,foto,X,Y,HOEHLE,muenzen(x,y,n,v){for(let i=0;i<n;i++)neuT({k:'m',x:x+(R()-.5)*.4,y,z:.2+R()*.5,vx:(R()-.5)*(v||4),vy:4+R()*(v||4)*1.6,vz:R()*2,s:.12+R()*.05,l:1.2+R()*.6,g:12})},ruettel(v){ruettel=Math.max(ruettel,v)},get sichtH(){return sichtH},get px(){return bh/sichtH},rd,sz,cam,alle(){for(let k=0;k<H/ZE;k++)dreck.add(k)},sofortLicht(){lichtNeu();licht.set(lz);for(const i of netz)seit[i]=9}}};
})();
