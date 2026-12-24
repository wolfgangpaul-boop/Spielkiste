// Weltkonzern, ab der Stadtgrenze: das Bild. Eine Kugel vom Umland bis zur ganzen Erde, dazu der Mond.
// Karten aus echtem Relief und Natural Earth (siehe README): welt.webp ganze Erde, mitte.webp Europa, nah.webp Mitteleuropa schärfer.
// Ganz nah kommen gerechnete Felder und Wälder dazu. Alle Modelle bestehen aus dem Baukasten von weltkonzern-dorf-bild.js.
(()=>{
'use strict';
const T=THREE,G=Math.PI/180,TAU=Math.PI*2,mix=(a,b,k)=>a+(b-a)*k,kl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),glatt=k=>k*k*(3-2*k),MO=5;
const{Bau,MAT}=DB,V3=T.Vector3,bau=f=>{const b=new Bau();f(b);return b.geo()};
const sz=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.001,60);sz.background=new T.Color('#050a1e');
const ort=(lo,la,r=1,v=new V3())=>{const a=lo*G,b=la*G;return v.set(Math.cos(b)*Math.cos(a)*r,Math.sin(b)*r,-Math.cos(b)*Math.sin(a)*r)};
const leer=()=>{const c=document.createElement('canvas');c.width=c.height=4;return c};
const tex=(farbe,rep)=>{const t=new T.CanvasTexture(leer());t.flipY=false;t.anisotropy=8;if(farbe)t.colorSpace=T.SRGBColorSpace;if(rep)t.wrapS=1000;return t};
const vier=()=>({x:0,y:0,z:0,w:0,set(x,y,z,w){this.x=x;this.y=y;this.z=z;this.w=w},toArray(a,o){a[o]=this.x;a[o+1]=this.y;a[o+2]=this.z;a[o+3]=this.w}}); // Vector4 fehlt im three-Auszug
const TW=tex(1,1),TM=tex(1),TN=tex(1),TC=tex(0,1);let da=0,geholt=false;
const u={w:{value:TW},m:{value:TM},q:{value:TN},c:{value:TC},s:{value:new V3()},t:{value:0},zoom:{value:1},nah:{value:0},heim:{value:new V3()},uP:{value:Array.from({length:9},vier)},uG:{value:Array.from({length:4},vier)}};
let SK=null;const SW=2048,SH=1024;function seeKarte(im){const c=document.createElement('canvas');c.width=SW;c.height=SH;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,SW,SH);SK=x.getImageData(0,0,SW,SH).data}
// Liegt der Punkt im Wasser?
const see=(lo,la)=>{if(!SK)return false;const x=Math.floor(((lo/360+.5)%1+1)%1*SW),y=Math.max(0,Math.min(SH-1,Math.floor((.5-la/180)*SH))),i=(y*SW+x)*4;return SK[i+2]-SK[i]*1.05>28};
function laden(){if(geholt)return;geholt=true;for(const[t,n]of[[TW,'welt'],[TM,'mitte'],[TN,'nah'],[TC,'wolken']]){const im=new Image();im.onload=()=>{if(n==='welt')seeKarte(im);t.dispose();t.image=im;t.needsUpdate=true;da++};im.onerror=()=>da++;im.src='../art/weltkonzern/'+n+'.webp?v=2'}}
const vs='varying vec3 p,v;void main(){p=position;vec4 w=modelMatrix*vec4(position,1.);v=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
const RAND='float rnd(vec3 n,vec4 P){vec2 q=vec2(dot(n-P.xyz,vec3(1.3,.2,.9)),dot(n-P.xyz,vec3(-.3,1.4,.5)))/P.w;return distance(n,P.xyz)/P.w+.75*(ra(q*2.2+P.xy*40.)-.5)+.25*(ra(q*6.)-.5);}';
const erdM=new T.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:`
varying vec3 p,v;uniform sampler2D w,m,q,c;uniform vec3 s,heim;uniform float t,zoom,nah;uniform vec4 uP[9],uG[4];
float zf(vec2 a){return fract(sin(dot(a,vec2(127.1,311.7)))*43758.5453);}
float ra(vec2 a){vec2 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(mix(zf(i),zf(i+vec2(1,0)),f.x),mix(zf(i+vec2(0,1)),zf(i+vec2(1,1)),f.x),f.y);}
${RAND}
void main(){vec3 n=normalize(p),V=normalize(v);vec2 o=vec2(atan(-n.z,n.x)*57.29578,asin(clamp(n.y,-1.,1.))*57.29578);
 vec2 k=vec2(o.x/360.+.5,.5-o.y/180.);vec2 k2=vec2(fract(k.x+.5),k.y);vec2 dx=dFdx(k),dy=dFdy(k),ex=dFdx(k2),ey=dFdy(k2);if(dot(dx,dx)>dot(ex,ex))dx=ex;if(dot(dy,dy)>dot(ey,ey))dy=ey;
 vec3 f=textureGrad(w,k,dx,dy).rgb;
 vec2 a=vec2((o.x+14.)/59.,(64.-o.y)/30.5);vec2 r=min(a,1.-a);vec2 ga=dx*vec2(360./59.,180./30.5),gb=dy*vec2(360./59.,180./30.5);f=mix(f,textureGrad(m,a,ga,gb).rgb,smoothstep(0.,.05,min(r.x,r.y)));
 a=vec2((o.x-2.5)/17.5,(57.-o.y)/13.5);r=min(a,1.-a);ga=dx*vec2(360./17.5,180./13.5);gb=dy*vec2(360./17.5,180./13.5);f=mix(f,textureGrad(q,a,ga,gb).rgb,smoothstep(0.,.07,min(r.x,r.y)));
 float me=smoothstep(.02,.12,f.b-f.r*1.15);f=mix(f,vec3(.74,.83,.9),smoothstep(76.,84.,abs(o.y)));
 if(nah>0.){ // Felder, Wälder und ein Muster aus Wegen, solange man dicht darüber ist
  vec2 g=vec2((o.x-heim.x)*heim.z,o.y-heim.y);float wa=ra(g*9.)*.6+ra(g*23.)*.4;vec2 e=mat2(.94,.34,-.34,.94)*g*15.+vec2(ra(g*5.),ra(g*5.+7.))*1.3;e.x+=step(1.,mod(floor(e.y),2.))*.5;vec2 i=floor(e),z=fract(e);float h=zf(i);
  vec3 fe=h<.3?vec3(.33,.48,.13):h<.55?vec3(.47,.55,.17):h<.75?vec3(.62,.55,.2):h<.9?vec3(.25,.4,.12):vec3(.55,.42,.2);fe*=.93+.07*step(.5,fract(z.x*7.+h*5.));fe*=.9+.2*ra(g*70.);
  float rd=min(min(z.x,1.-z.x),min(z.y,1.-z.y));fe=mix(vec3(.2,.33,.1),fe,smoothstep(.0,.05,rd));
  vec3 wd=vec3(.07,.2,.06)*(.75+.75*ra(g*160.));fe=mix(fe,wd,smoothstep(.53,.57,wa));float l0=dot(f,vec3(.3,.55,.15));f=mix(f,mix(fe,fe*l0*3.,.35),nah*(1.-me)*.92);}
 // helle, ruhige Welt, das eigene Gebiet golden, fremde Firmen violett
 float l=dot(f,vec3(.3,.55,.15)),own=0.,geg=0.;for(int i=0;i<9;i++)if(uP[i].w>0.)if(distance(n,uP[i].xyz)<uP[i].w*1.6)own=max(own,1.-smoothstep(.72,1.,rnd(n,uP[i])));for(int i=0;i<4;i++)if(uG[i].w>0.)geg=max(geg,1.-smoothstep(.8,1.,rnd(n,uG[i])));
 vec3 lr=mix(vec3(l),f,.62)*.86+vec3(.075,.1,.035),se=mix(f,vec3(.04,.29,.46),.5);f=mix(lr,se,me);f=mix(f,vec3(.5,.24,.62)*(.42+l*1.35),geg*(1.-me)*.85);f=mix(f,vec3(1.,.62,.07)*(.42+l*1.35),own*(1.-me)*mix(.86,.5,nah));
 float tag=dot(n,s),d=smoothstep(-.14,.2,tag);
 float wo=smoothstep(.12,.9,textureGrad(c,k+vec2(t*.0005,0.),dx,dy).r)*zoom,ws=smoothstep(.12,.9,textureGrad(c,k+vec2(t*.0005+.0035,.002),dx,dy).r)*zoom;
 vec3 L=f*(.16+1.28*smoothstep(-.1,.95,tag))*(1.-.35*ws);
 vec3 h=normalize(s+V);float gz=pow(max(dot(n,h),0.),42.)*me;L+=vec3(1.,.9,.7)*gz*.4*(1.-nah);
 L=mix(L,vec3(1.,.99,.97)*(.12+1.1*smoothstep(-.1,.8,tag)),wo*.86);
 vec3 N=dot(f,vec3(.33))*vec3(.09,.14,.34)+f*vec3(.02,.03,.07)+vec3(.004,.008,.024);N+=vec3(1.,.55,.12)*own*(1.-me)*.09;N=mix(N,vec3(.05,.07,.15),wo*.5);
 vec3 e=mix(N,L,d);float rf=1.-max(dot(n,V),0.);e=mix(e,vec3(.36,.66,1.)*(.12+.95*smoothstep(-.25,.5,tag)),pow(rf,3.)*.75*zoom);
 gl_FragColor=vec4(e,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`});
const erde=new T.Mesh(new T.SphereGeometry(1,144,96),erdM);sz.add(erde);
// Unter dem Heimatort ein feineres Stück Kugel, sonst sieht man ganz nah die Kanten
const flick=new T.Mesh(new T.BufferGeometry(),erdM);flick.frustumCulled=false;sz.add(flick);
function flicken(h,b){const n=40,P=[],I=[],v=new V3(),cs=Math.cos(h[1]*G);for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){ort(h[0]+(j/n-.5)*b/cs,h[1]+(i/n-.5)*b,1.00001,v);P.push(v.x,v.y,v.z);if(i&&j){const q=i*(n+1)+j;I.push(q-n-2,q-n-1,q,q-n-2,q,q-1)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);flick.geometry.dispose();flick.geometry=g}
const luft=new T.Mesh(new T.SphereGeometry(1.2,64,48),new T.ShaderMaterial({uniforms:{s:u.s},side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:vs,fragmentShader:'varying vec3 p,v;uniform vec3 s;void main(){vec3 V=normalize(v),c=p+v;float b=length(cross(c,V));float x=clamp((1.2-b)/.2,0.,1.);float a=pow(x,4.)*.9+pow(x,14.)*.8;vec3 q=normalize(c-V*dot(c,V));float t=smoothstep(-.7,.7,dot(q,s));gl_FragColor=vec4(mix(vec3(.12,.3,1.),vec3(.3,.66,1.),x)*a*(.07+1.1*t),1.);\n#include <colorspace_fragment>\n}'}));sz.add(luft);
const li=new T.DirectionalLight(0xfff0d6,3),hl=new T.HemisphereLight(0xe6eeff,0x9a937f,2);sz.add(li,li.target,hl);
// Lichtpunkte als kleine Quadrate zur Kamera
function punkte(L,o){const p=[],q=[],c=[],ix=[];L.forEach(([v,g,h],i)=>{for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){p.push(v.x,v.y,v.z);q.push(a,b,g);c.push(h)}const k=i*4;ix.push(k,k+1,k+2,k,k+2,k+3)});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('q',new T.Float32BufferAttribute(q,3));g.setAttribute('h',new T.Float32BufferAttribute(c,1));g.setIndex(ix);
 const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{a:{value:1},s:u.s,g:{value:1}},vertexShader:'attribute vec3 q;attribute float h;varying vec2 u;varying float H;uniform float a,g;uniform vec3 s;void main(){u=q.xy;vec4 c=projectionMatrix*modelViewMatrix*vec4(position,1.);H=h;'+(o.stadt?'H*=smoothstep(.1,-.12,dot(normalize(position),s));':'')+'c.xy+=q.xy*q.z*g*vec2(1./a,1.)*c.w;gl_Position=c;}',fragmentShader:'varying vec2 u;varying float H;void main(){float d=length(u);if(H<.01)discard;float a=exp(-d*d*5.)*smoothstep(1.,.7,d);gl_FragColor=vec4('+o.f+'*H*a,1.);\n#include <colorspace_fragment>\n}'}));m.frustumCulled=false;m.renderOrder=1;sz.add(m);return m}
const st=[];for(let i=0;i<1100;i++){const a=Math.random()*TAU,z=Math.random()*2-1,r=Math.sqrt(1-z*z);st.push([new V3(r*Math.cos(a),z,r*Math.sin(a)).multiplyScalar(40),.0013+Math.random()**7*.006,.25+Math.random()*.75])}
const sterne=punkte(st,{f:'vec3(.8,.88,1.)'});let staedte=null,eigen=null;
function lichter(L){if(staedte)return;const o=[];for(const[,lo,la,e]of L){const g=Math.min(1,Math.sqrt(e/12000)),n=1+Math.round(g*6);for(let k=0;k<n;k++){const s=k?.4+g*2:0;o.push([ort(lo+(Math.random()-.5)*s*2,la+(Math.random()-.5)*s*1.4,1.0012),k?.0018:.0022+g*.0035,k?.22:.25+g*.5])}}staedte=punkte(o,{stadt:1,f:'vec3(1.,.66,.28)'})}

// ---------- Mond ----------
const mond=new T.Group();mond.visible=false;sz.add(mond);let mondDa=false,erdBild=null;
function mondBauen(){if(mondDa)return;mondDa=true;const W=1024,H=512,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle='#b9b7b1';x.fillRect(0,0,W,H);let q=5;const Z=()=>{q=(q*16807)%2147483647;return q/2147483647};
 const fl=(lo,la,r,f,al)=>{const X=(lo/360+.5)*W,Y=(.5-la/180)*H,s=1/Math.max(.2,Math.cos(la*G)),R=r/180*H;for(const d of[-W,0,W]){x.save();x.translate(X+d,Y);x.scale(s,1);const g=x.createRadialGradient(0,0,R*.3,0,0,R);g.addColorStop(0,`rgba(${f},${al})`);g.addColorStop(.75,`rgba(${f},${al*.8})`);g.addColorStop(1,`rgba(${f},0)`);x.fillStyle=g;x.beginPath();x.arc(0,0,R,0,TAU);x.fill();x.restore()}};
 for(let i=0;i<240;i++)fl(Z()*360-180,Math.asin(Z()*2-1)/G,4+Z()*14,Z()<.5?'216,214,208':'150,148,144',.22);
 for(const[lo,la,r]of[[32,8,15],[32,-24,10],[-22,36,18],[18,38,13],[-18,-30,14],[-45,15,20],[52,-5,12],[59,17,8],[-38,-24,9],[-25,-10,11],[2,55,12]])for(let i=0;i<5;i++)fl(lo+(Z()-.5)*r*.8,la+(Z()-.5)*r*.7,r*(.65+Z()*.4),'108,109,116',.42);
 const kr=(lo,la,r)=>{const X=(lo/360+.5)*W,Y=(.5-la/180)*H,s=1/Math.max(.2,Math.cos(la*G)),R=r/180*H;x.save();x.translate(X,Y);x.scale(s,1);const g=x.createLinearGradient(-R,-R*.8,R,R*.8);g.addColorStop(0,'rgba(96,96,102,.75)');g.addColorStop(.55,'rgba(158,156,152,.55)');g.addColorStop(1,'rgba(226,224,217,.8)');const h=x.createLinearGradient(-R,-R*.8,R,R*.8);h.addColorStop(0,'rgba(222,220,213,.6)');h.addColorStop(1,'rgba(120,120,124,.5)');x.fillStyle=h;x.beginPath();x.arc(0,0,R*1.16,0,TAU);x.fill();x.fillStyle=g;x.beginPath();x.arc(0,0,R,0,TAU);x.fill();x.restore()};
 for(let i=0;i<520;i++)kr(Z()*360-180,Math.asin(Z()*1.9-.95)/G,.35+Z()**6*3.4);
 for(const[lo,la,r]of[[-34,6,2.6],[-11,-43,3],[-38,8,1.6]]){for(let i=0;i<14;i++){const a=i/14*TAU;fl(lo+Math.cos(a)*r*2.6,la+Math.sin(a)*r*2.2,r*1.5,'232,230,224',.28)}kr(lo,la,r)}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;mond.add(new T.Mesh(new T.SphereGeometry(1,96,64),new T.MeshLambertMaterial({map:t})));erdBild=new T.Mesh(new T.SphereGeometry(1,72,48),erdM);erdBild.scale.setScalar(.62);sz.add(erdBild);erdBild.visible=false}

// ---------- Modelle ----------
const WEISS='#f6f0e2',GRAU='#cfc9bc',DACH='#b26349',SCH='#66727f',GLAS='#7fa3b8';
// Zeichen der Ware, groß auf dem Dach
const WF={limo:'#ffd62e',eis:'#f3a9bd',schoko:'#8a5636',rad:'#4a8f8a',spiel:'#5a86c4',uhr:'#d8b25a',klavier:'#39404d',rakete:'#d9553f'};
const zeichen=(b,w,x,y,z,k)=>{const f=WF[w];
 if(w==='limo'){b.kugel(x,y+k*.8,z,k*.78,f,{s:[1.25,1,1]});b.kugel(x+k*.98,y+k*.8,z,k*.2,'#eebb18')}
 else if(w==='eis'){b.kegel(x,y+k*.9,z,k*.5,-k*.95,'#d9a05c',12);b.kugel(x,y+k*1.1,z,k*.55,f);b.kugel(x+k*.1,y+k*1.6,z,k*.38,'#fff3df')}
 else if(w==='schoko'){for(let i=0;i<3;i++)for(let j=0;j<3;j++)b.kiste(x-k*.6+i*k*.6,y+j*k*.55,z,k*.54,k*.5,k*.35,(i+j)%2?f:'#9b6542')}
 else if(w==='rad'){for(const s of[-.8,.8])b.form(new T.TorusGeometry(k*.5,k*.1,6,18),x+s*k,y+k*.6,z,'#39404d');b.kiste(x,y+k*.55,z,k*1.5,k*.14,k*.14,f);b.kiste(x-k*.2,y+k*.6,z,k*.14,k*.7,k*.14,f)}
 else if(w==='spiel'){b.kiste(x-k*.5,y,z,k*.8,k*.8,k*.8,f);b.kiste(x+k*.45,y,z,k*.8,k*.8,k*.8,'#edb52c');b.kiste(x,y+k*.8,z,k*.8,k*.8,k*.8,'#c4553f')}
 else if(w==='uhr'){b.rohr(x,y+k*.75,z-k*.15,k*.85,k*.3,f,{r:[Math.PI/2,0,0],n:22});b.rohr(x,y+k*.75,z+k*.02,k*.68,k*.3,'#fffaf0',{r:[Math.PI/2,0,0],n:22});b.kiste(x,y+k*.75,z+k*.2,k*.1,k*.5,k*.08,'#2a3550');b.kiste(x+k*.18,y+k*.7,z+k*.2,k*.36,k*.1,k*.08,'#2a3550')}
 else if(w==='klavier'){b.kiste(x,y+k*.5,z,k*1.7,k*.3,k*.9,f);for(const[a,c]of[[-.7,-.3],[.7,-.3],[0,.3]])b.kiste(x+a*k,y,z+c*k,k*.14,k*.5,k*.14,f);b.kiste(x,y+k*.78,z+k*.32,k*1.5,k*.08,k*.25,'#fffaf0');b.kiste(x,y+k*.8,z-k*.4,k*1.6,k*.8,k*.1,f,{r:[-.5,0,0]})}
 else{b.rohr(x,y+k*.25,z,k*.42,k*1.1,'#f4ecdc',{o:k*.38});b.kegel(x,y+k*1.35,z,k*.38,k*.65,f);for(const a of[0,2.1,4.2])b.kiste(x+Math.cos(a)*k*.5,y,z+Math.sin(a)*k*.5,k*.3,k*.55,k*.3,f)}};
const haus=(b,x,z,w,h,c,d)=>{b.kiste(x,0,z,w,h,w*.9,c,{k:0});b.dach(x,h,z,w*1.15,w*1.1,w*.5,d)};
const turm=(b,x,z,w,h,c)=>{b.kiste(x,0,z,w,h,w,c,{k:.04});for(let y=.35;y<h-.2;y+=.42)b.kiste(x,y,z,w*1.02,.16,w*1.02,GLAS,{k:0})};
const HP=[[-1.5,.2,.62],[1.35,.5,.56],[-.9,-1.1,.6],[.75,-1.25,.66],[1.9,-.6,.5],[-2,-.7,.52],[-1.2,1.35,.54],[1.6,1.5,.5],[.1,-2,.56],[2.4,.6,.46],[-2.5,.7,.46],[-.2,2,.5]];
const TP=[[-.75,-.5,.62,1.7],[.85,-.45,.66,2.2],[.05,-1.15,.7,2.7],[-1.6,-1,.55,2],[1.75,-1.1,.6,2.5]];
// Ort in sieben Größen: 0 noch nicht eröffnet, 1 mit Stand, bis 6 Großstadt mit eigenem Hochhaus
const ORTE={};const ortGeo=(w,n)=>ORTE[w+n]||(ORTE[w+n]=bau(b=>{const hell=n?[WEISS,'#f1dcb8','#e8c9b0','#dfe6e4']:['#dcd7cb','#d2cdc2'],H=5+n;
 for(let i=0;i<Math.min(HP.length,H);i++){const[x,z,s]=HP[i];haus(b,x*.82,z*.82,s*1.12,s*.85,hell[i%hell.length],n?(i%3?DACH:SCH):'#a39f97')}
 for(let i=0;i<n-1;i++){const[x,z,s,h]=TP[i%5];turm(b,x,z,s,h*(.55+n*.09),hell[(i+1)%4])}
 if(n){const k=.5+n*.09,h=n>3?1.5+n*.35:.62;if(n>3)turm(b,.1,.75,.85,h,'#f4d9a0');else{b.kiste(.1,0,.75,1.1,h,.9,'#fffaf0',{k:.05});for(let i=0;i<4;i++)b.kiste(-.32+i*.28,.3,1.22,.14,.34,.12,i%2?'#fffaf0':'#b8452f',{k:0})}zeichen(b,w,.1,h,.75,k)}
 for(const[x,z]of[[-1.9,1.3],[1.95,.95],[-2.3,-.2],[.8,1.95],[2.1,-1.3],[-1.5,-1.6]]){b.rohr(x,0,z,.05,.3,'#6d5138',{n:5});b.kugel(x,.5,z,.32,'#5b8b48',{grob:1})}}));
// Mondstationen: Kuppeln statt Häuser
const MONDE={};const mondGeo=(w,n)=>MONDE[w+n]||(MONDE[w+n]=bau(b=>{const K=[[0,-.6,.9],[-1.3,.1,.6],[1.35,0,.65],[-.7,1.1,.5],[1,-1.4,.55],[-1.6,-1.2,.55],[1.9,1,.5]];for(let i=0;i<Math.min(7,1+n);i++){const[x,z,r]=K[i];b.kugel(x,0,z,r,n?'#dce8ee':'#a9a9ac');b.rohr(x,0,z,r*1.06,.16,n?'#edb52c':'#8d8d92')}
 if(n){b.rohr(.15,0,1,.12,.9,'#f4ecdc');zeichen(b,w,.15,.9,1,.45+n*.08)}for(let i=0;i<n-2;i++){b.kiste(-1.7+i*1.1,.35,-1.75,.9,.05,.7,'#35508a',{r:[.5,0,0],k:0});b.kiste(-1.7+i*1.1,0,-1.75,.07,.4,.07,'#d5d5d8',{k:0})}}));
const WERKE={};const werkGeo=(w,n)=>WERKE[w+n]||(WERKE[w+n]=bau(b=>{haus(b,-2.5,.9,.6,.5,WEISS,DACH);haus(b,2.5,1,.6,.5,'#f1dcb8',DACH);haus(b,-2.6,-.6,.55,.45,'#dfe6e4',SCH);haus(b,2.6,-.5,.6,.5,WEISS,SCH);for(let i=0;i<=n;i++){const x=-1.2+(i%3)*1.2,z=i<3?0:-1.3;b.kiste(x,0,z,1.15,1+(i>2?.5:0),1.2,'#b0694e',{k:.03});b.dach(x,1+(i>2?.5:0),z,1.2,1.3,.4,SCH);b.kiste(x,.35,z+.61,.7,.35,.05,'#f3d58a',{k:0})}for(let i=0;i<1+Math.floor(n/2);i++){b.rohr(-1.5+i*1.1,0,-.75-(i>1?1.2:0),.2,2.3,'#c98468',{o:.15,n:10});b.rohr(-1.5+i*1.1,2.1,-.75-(i>1?1.2:0),.19,.2,'#fffaf0',{n:10})}zeichen(b,w,1.1,1.35,.1,.75+n*.05);for(const[x,z]of[[-1.9,1.7],[1.8,1.8],[3.2,.2]]){b.rohr(x,0,z,.05,.3,'#6d5138',{n:5});b.kugel(x,.5,z,.34,'#5b8b48',{grob:1})}}));
// Fahrzeuge schauen nach +x
const FZ={};const fahrGeo=(r,w,gold)=>{const id=r+w+(gold?1:0);return FZ[id]||(FZ[id]=bau(b=>{const f=gold?'#f0a91c':WF[w],R=(x,z,s=.16)=>b.rohr(x,.02,z,s,.12,'#2f3540',{r:[Math.PI/2,0,0],n:10});
 if(r===0){b.kiste(-.2,.15,0,1.1,.75,.72,'#fffaf0');b.kiste(-.2,.4,0,1.12,.2,.74,f,{k:0});b.kiste(.6,.15,0,.55,.5,.68,f);b.kiste(.72,.42,0,.3,.2,.6,GLAS,{k:0});for(const x of[-.5,.6])for(const z of[-.36,.36])R(x,z)}
 else if(r===1){b.kiste(-.45,.2,0,1.9,.95,.8,'#fffaf0');b.kiste(-.45,.5,0,1.92,.28,.82,f,{k:0});b.kiste(.85,.2,0,.55,.75,.78,f);b.kiste(1,.58,0,.27,.26,.7,GLAS,{k:0});for(const x of[-1.1,-.75,.2,.85])for(const z of[-.4,.4])R(x,z,.18)}
 else if(r===2){b.kiste(1.5,.15,0,1.3,.85,.72,f,{k:.2});b.kiste(1.95,.6,0,.3,.22,.6,GLAS,{k:0});for(const x of[.1,-1.3,-2.7]){b.kiste(x,.15,0,1.25,.75,.7,'#fffaf0');b.kiste(x,.4,0,1.27,.2,.72,f,{k:0})}for(const x of[1.9,1.1,.5,-.3,-.9,-1.7,-2.3,-3.1])for(const z of[-.36,.36])R(x,z)}
 else if(r<5){b.rohr(0,0,0,.3,2.6,'#fffaf0',{r:[0,0,-Math.PI/2],n:14});b.kugel(1.3,1.3,0,.3,'#fffaf0',{s:[1.7,1,1]});b.kegel(-1.7,1.3,0,.01,.01,f);b.form(new T.BoxGeometry(.8,.09,3.4),-.05,1.22,0,f);b.form(new T.BoxGeometry(.45,.08,1.3),-1.15,1.36,0,f);b.form(new T.BoxGeometry(.5,.75,.09),-1.2,1.75,0,f);for(const z of[-.8,.8])b.form(new T.CylinderGeometry(.15,.15,.5,10),.15,1.08,z,'#66727f',{r:[0,0,Math.PI/2]})}
 else{b.form(new T.CylinderGeometry(.34,.4,1.8,14),0,.6,0,'#fffaf0',{r:[0,0,-Math.PI/2]});b.form(new T.ConeGeometry(.34,.8,14),1.3,.6,0,f,{r:[0,0,-Math.PI/2]});for(const a of[0,2.1,4.2])b.form(new T.BoxGeometry(.6,.5,.08),-.8,.6+Math.cos(a)*.5,Math.sin(a)*.5,f,{r:[a,0,0]});b.form(new T.ConeGeometry(.26,.9,10),-1.35,.6,0,'#ffb52e',{r:[0,0,Math.PI/2]})}}))};
const HAIN={};const hainGeo=(reif,w)=>HAIN[reif+w]||(HAIN[reif+w]=bau(b=>{b.kiste(0,-.02,0,5,.06,3.6,'#a9835a',{k:0});for(let i=0;i<4;i++)for(let j=0;j<3;j++){const x=-1.8+i*1.2,z=-1.1+j*1.1;b.rohr(x,0,z,.07,.4,'#6d5138',{n:5});b.kugel(x,.75,z,.5,'#4f8a45',{grob:1});if(reif)for(const[a,h]of[[.3,.9],[1.5,.62],[2.6,.95]])b.kugel(x+Math.cos(a)*.42,h,z+Math.sin(a)*.42,.15,WF[w],{grob:1})}}));
const FREMD=bau(b=>{for(let i=0;i<4;i++)turm(b,-1.2+i*.85,(i%2)*.7-.4,.7,1.5+((i*5)%3)*.7,i%2?'#a58bb8':'#8a6fa3');b.kiste(0,0,1.1,2.4,.7,.8,'#6b4b86')});

// ---------- Ein Kreis: Orte, Strecken, Fahrzeuge ----------
let kreis=null,alt=null;const A=new V3(),B=new V3(),C=new V3(),D=new V3(),M=new T.Matrix4();
const FELD=EK.FELD,breite=r=>r<4?FELD[r][0]*2*G:.92;
const bogen=(a,b,k,hoch,v)=>{ort(a[0],a[1],1,A);ort(b[0],b[1],1,B);const w=Math.acos(kl(A.dot(B),-1,1))||1e-6,s=Math.sin(w);v.copy(A).multiplyScalar(Math.sin((1-k)*w)/s).addScaledVector(B,Math.sin(k*w)/s).normalize();return v.multiplyScalar(1.00012+hoch*4*k*(1-k))};
// Straßen und Schienen schwingen leicht aus, damit sie nicht wie mit dem Lineal gezogen aussehen
const strecke=(K,j,k,v)=>{const o=K.e.o[j].ort,h=K.heim,r=K.r;if(K.luft[j])return bogen(h,o,k,K.hoch[j],v);const cs=Math.cos(h[1]*G),x=(o[0]-h[0]),y=o[1]-h[1],q=Math.sin(k*Math.PI)*(j%2?.14:-.14)+Math.sin(k*TAU)*.05;return ort(h[0]+x*k-y*q/cs,h[1]+y*k+x*cs*q,1.00012,v)};
const steh=(o,P,vor,s,hub=0)=>{const y=C.copy(P).normalize(),x=A.copy(vor).addScaledVector(y,-vor.dot(y)).normalize(),z=B.crossVectors(x,y);M.makeBasis(x,y,z);o.quaternion.setFromRotationMatrix(M);o.position.copy(P).addScaledVector(y,hub*s);o.scale.setScalar(Math.max(1e-6,s))};
const osten=(lo,v)=>v.set(-Math.sin(lo*G),0,-Math.cos(lo*G));
const BF=[['vec3(.93,.9,.8)',0],['vec3(.98,.86,.55)',0],['vec3(.2,.21,.27)',1],['vec3(1.,.86,.3)',2],['vec3(1.,.86,.3)',2],['vec3(1.,.84,.35)',2]];
function band(K,j){const n=44,pos=[],uv=[],ix=[],P=new V3(),Q=new V3(),W=new V3(),br=K.b*(K.luft[j]?.009:.013);let l=0;for(let i=0;i<=n;i++){const k=i/n;strecke(K,j,k,P);strecke(K,j,Math.min(1,k+.01),Q);strecke(K,j,Math.max(0,k-.01),W);if(i)l+=D.distanceTo(P);D.copy(P);Q.sub(W).normalize();W.copy(P).normalize().cross(Q).normalize().multiplyScalar(br/2);pos.push(P.x+W.x,P.y+W.y,P.z+W.z,P.x-W.x,P.y-W.y,P.z-W.z);uv.push(k,0,k,1);if(i){const q=i*2;ix.push(q-2,q-1,q,q,q-1,q+1)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);const[f,art]=BF[K.luft[j]?Math.max(3,K.r):K.r];
 const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:{value:0},k:{value:0},l:{value:l/br}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;uniform float t,k,l;void main(){if(u.x>k)discard;float a=1.,y=abs(u.y-.5);vec3 f=${f};`+(art===2?'float q=fract((u.x*l-t*3.)/3.2)*3.2-1.1;float d=length(vec2(max(abs(q)-.7,0.),u.y-.5));a=1.-smoothstep(.26,.42,d);':art?'float q=fract(u.x*l*.7);f=mix(vec3(.5,.42,.33),f,step(.24,y)*step(y,.4));a=max(step(q,.45),step(.24,y)*step(y,.4));':'f=mix(f,vec3(.5,.47,.42),smoothstep(.3,.42,y));a=1.-smoothstep(.45,.5,y);')+'gl_FragColor=vec4(f,a);\n#include <colorspace_fragment>\n}'}));m.frustumCulled=false;m.renderOrder=3;return m}
const stufe=(r,n)=>n?Math.min(6,1+Math.floor(n/EK.KREIS[r].L*5.01)):0;
function baue(e,r,mitAlt){if(alt)sz.remove(alt.g);alt=null;if(kreis){if(mitAlt)alt=kreis;else sz.remove(kreis.g)}const g=new T.Group();sz.add(g);
 const heim=r===MO?[4,-2]:e.heim.slice(0,2),K=kreis={r,g,e:e.r[r],all:e,heim,b:breite(r),o:[],hoch:[],luft:[],amb:[],best:[],hain:null,fremd:[]};K.e.o.forEach((o,j)=>{K.luft[j]=r>2;if(r<3&&r>0){let n=0;const v=new V3();for(let i=2;i<=28;i++){strecke(K,j,i/30,v);if(see(Math.atan2(-v.z,v.x)/G,Math.asin(kl(v.y,-1,1))/G))n++}K.luft[j]=n>2}K.hoch[j]=r<3?EK.bogen(heim,o.ort)*G*.12:r===3?EK.bogen(heim,o.ort)*G*.1:r===4?.03+EK.bogen(heim,o.ort)*G*.13:.05+EK.bogen(heim,o.ort)*G*.2});
 K.werk=new T.Mesh(r===MO?mondGeo(e.ware,6):werkGeo(e.ware,0),MAT);g.add(K.werk);K.e.o.forEach((o,j)=>{const m=new T.Mesh(ortGeo(e.ware,0),MAT);g.add(m);K.o[j]={m,s:-1,t:1,b:null,puls:0}});
 K.hainM=new T.Mesh(hainGeo(0,e.ware),MAT);K.hainM.visible=false;g.add(K.hainM);K.hainOrt=hainPlatz(e,r);if(r===4)EK.GEGNER.forEach(a=>{const m=new T.Mesh(FREMD,MAT);g.add(m);K.fremd.push(m)});
 if(r===MO)mondBauen();u.heim.value.set(e.heim[0],e.heim[1],Math.cos(e.heim[1]*G));if(r<2)flicken(e.heim,r?14:5);flick.visible=r<2;eigenLicht(e);return K}
// Die Plantage liegt dort, wo im Ausschnitt am meisten Platz ist
function hainPlatz(e,r){if(r===MO)return[8,-48];if(r===4)return[e.heim[0]+4,e.heim[1]>0?e.heim[1]-17:e.heim[1]+15];const h=e.heim,R=FELD[r],cs=Math.cos(h[1]*G),L=[[0,0],...e.r[r].o.map(o=>[(o.ort[0]-h[0])*cs/R[0],(o.ort[1]-h[1])/R[1]])];let b=[.6,-.6],w=-1;for(let x=-.75;x<=.76;x+=.25)for(let y=-.8;y<=.81;y+=.16){const d=Math.min(...L.map(a=>Math.hypot((a[0]-x)*1,(a[1]-y)*1.7)));if(d>w&&!see(h[0]+x*R[0]/cs,h[1]+y*R[1])){w=d;b=[x,y]}}return[h[0]+b[0]*R[0]/cs,h[1]+b[1]*R[1]]}
function eigenLicht(e){if(eigen){sz.remove(eigen);eigen.geometry.dispose()}const L=[],r=kreis.r,add=(o,g,h)=>L.push([ort(o[0],o[1],1.001),g,h]);if(r<MO){e.r.forEach((k,i)=>{if(i<r&&i<4)k.o.forEach(o=>o.n&&add(o.ort,.012,.8))});for(const f of e.alt)for(const o of f.orte)add(o,.016,.7)}eigen=L.length?punkte(L,{stadt:1,f:'vec3(1.,.7,.2)'}):null}

// ---------- Kamera ----------
// lo, la: Punkt am Boden in der Bildmitte; d: Abstand; n: Neigung (90 = senkrecht von oben)
let W=1,H=1,ap=1;const s={lo:11,la:48,d:.1,n:60},von={...s},nach={...s};let kt=1,kd=1,kf=null,dreh=0,zeit=0;
const NEIG=[56,60,66,78,90,90];
function ziel(e,r){if(r>=4){const d=ap<.8?7*Math.max(1,.46/ap):4.5;return r===MO?{lo:4,la:3,d,n:90}:{lo:e.heim[0]+10,la:16,d,n:90}}const f=Math.tan(15*G),R=FELD[r],n=NEIG[r];const d=Math.max(R[0]*G*1.2/(f*ap),R[1]*G*1.1*Math.sin(n*G)/f);return{lo:e.heim[0],la:e.heim[1]+R[1]*(ap<1?.07:-.02),d,n}}
const setz=z=>{Object.assign(s,z);Object.assign(nach,z);kt=1};
function fahr(z,d,f){Object.assign(von,s);Object.assign(nach,s,z);while(nach.lo-von.lo>180)von.lo+=360;while(nach.lo-von.lo<-180)von.lo-=360;kt=0;kd=d;kf=f||null}
const P0=new V3(),N0=new V3(),E0=new V3();
function stell(){ort(s.lo,s.la,1,P0);osten(s.lo,E0);N0.crossVectors(P0,E0).normalize();const n=s.n*G;cam.position.copy(P0).addScaledVector(P0,Math.sin(n)*s.d).addScaledVector(N0,-Math.cos(n)*s.d);cam.up.copy(N0).multiplyScalar(Math.sin(n)).addScaledVector(P0,Math.cos(n));cam.near=s.d*.15;cam.far=Math.max(60,s.d*4);cam.lookAt(P0);cam.updateProjectionMatrix();cam.updateMatrixWorld()}
function groesse(w=innerWidth,h=innerHeight){W=w;H=h;ap=W/H;cam.aspect=ap;cam.setViewOffset(w,h,0,-h*.012,w,h)}
const ziehen=dx=>{if(!kreis||kreis.r<4)return;s.lo-=dx*.32;nach.lo=s.lo;dreh=-dx*.32*50};
const zeigAuf=lo=>fahr({lo},.9);
const v3=new V3();
// Punkt auf dem Bildschirm; hinter dem Horizont der Rand der Kugel
function schirm(o,hoch=0){ort(o[0],o[1],1+hoch*(kreis?kreis.b*.02:.01),v3);const sicht=v3.dot(cam.position)>1.02;const n=v3.clone().project(cam);let x=(n.x+1)/2*W,y=(1-n.y)/2*H;if(!sicht&&kreis&&kreis.r>3){const c=v3.applyMatrix4(cam.matrixWorldInverse),w=Math.atan2(c.y,c.x),m=new V3().project(cam),r=Math.tan(Math.asin(1/(1+s.d)))/Math.tan(15*G)*H/2;x=(m.x+1)/2*W+Math.cos(w)*r;y=(1-m.y)/2*H-Math.sin(w)*r}return[x,y,sicht||kreis&&kreis.r<4]}
const heimOrt=()=>kreis.heim;

// ---------- Takt ----------
const puls=j=>{const q=j<0?kreis:kreis.o[j];if(q)q.puls=1};
const pops=k=>{const w=k-1;return 1+2.7*w*w*w+1.7*w*w};
function kreisBild(K,dt,gr){const e=K.all,r=K.r,sc=K.b*(r<4?.03:r===4?.034:.045)*gr;ort(K.heim[0],K.heim[1],1.00012,P0);osten(K.heim[0],E0);K.puls=Math.max(0,(K.puls||0)-dt*3);if(r!==MO){const w=Math.min(5,Math.floor(K.e.h/EK.KREIS[r].z*5.01));if(K.ws!==w){K.ws=w;K.werk.geometry=werkGeo(e.ware,w)}}steh(K.werk,P0,E0,sc*1.15*(1+Math.sin(K.puls*Math.PI)*.16));
 K.e.o.forEach((o,j)=>{const q=K.o[j],n=stufe(r,o.n);if(q.s!==n){q.neu=q.s>=0;q.s=n;q.t=q.neu?0:1;q.m.geometry=(r===MO?mondGeo:ortGeo)(e.ware,n)}q.t=Math.min(1,q.t+dt*1.7);q.puls=Math.max(0,q.puls-dt*3.4);ort(o.ort[0],o.ort[1],1.00012,A);const P=D.copy(A).clone();osten(o.ort[0],E0);steh(q.m,P,E0,sc*(n?1+n*.045:.82)*(q.neu?pops(q.t):1)*(1+Math.sin(q.puls*Math.PI)*.14));
  if(o.n&&!q.b){q.b=band(K,j);q.bt=q.neu?0:1;K.g.add(q.b)}if(q.b){q.bt=Math.min(1,q.bt+dt*1.1);q.b.material.uniforms.k.value=glatt(q.bt);q.b.material.uniforms.t.value=zeit}});
 // Fahrzeuge: die eigenen fahren von selbst, Bestellungen mit goldenem Wagen
 const offen=K.e.o.map((o,j)=>j).filter(j=>K.e.o[j].n&&K.o[j].bt>=1),soll=offen.length?Math.min(9,1+Math.floor(offen.length/2)+Math.floor(K.e.w/EK.KREIS[r].z*5)):0;
 while(K.amb.length<soll){const m=new T.Mesh(fahrGeo(r,e.ware,false),MAT);K.g.add(m);K.amb.push({m,j:offen[K.amb.length%offen.length],t:Math.random(),hin:Math.random()<.5,v:.16+Math.random()*.07})}
 const P=new V3(),Q=new V3(),fs=sc*(r<3?.72:.8),leg=(m,j,k,hin,g,bg)=>{const fl=K.luft[j],G0=fahrGeo(fl?Math.max(3,r):r,e.ware,!!bg);if(m.geometry!==G0)m.geometry=G0;strecke(K,j,k,P);strecke(K,j,Math.min(1,k+.01),A);const a=A.clone();strecke(K,j,Math.max(0,k-.01),B);Q.copy(a).sub(B);if(!hin)Q.negate();if(!fl)P.addScaledVector(a.copy(P).cross(Q).normalize(),(hin?-1:1)*K.b*.003);steh(m,P,Q,fs*g,fl?-1:0);if(fl){const y=C.copy(P).normalize();m.rotateZ(Math.asin(kl(Q.normalize().dot(y),-1,1)))}};
 for(const a of K.amb){a.t+=dt*a.v;if(a.t>=1){a.t=0;a.hin=!a.hin;if(a.hin)a.j=offen[Math.floor(Math.random()*offen.length)]}leg(a.m,a.j,a.hin?a.t:1-a.t,a.hin,1)}
 const F=K===kreis&&e.ring===r?e.fahrt:[];while(K.best.length<F.length){const m=new T.Mesh(fahrGeo(r,e.ware,true),MAT);K.g.add(m);K.best.push(m)}K.best.forEach((m,i)=>{const f=F[i];m.visible=!!f&&!!K.o[f.j].b;if(m.visible)leg(m,f.j,kl(f.hin?glatt(f.t):1-glatt(f.t)),f.hin,1.45,1)});
 if(e.plan&&r>1){K.hainM.visible=true;const reif=e.plan.t<=0?1:0;if(K.hr!==reif){K.hr=reif;K.hainM.geometry=hainGeo(reif,e.ware)}ort(K.hainOrt[0],K.hainOrt[1],1.00012,A);const p=A.clone();osten(K.hainOrt[0],E0);steh(K.hainM,p,E0,sc*(r===4?1:.8)*(reif?1+Math.sin(zeit*4)*.03:1))}
 K.fremd.forEach((m,i)=>{const da=!e.gegner.includes(i),o=EK.GEGNER[i].ort;m.visible=da;ort(o[0],o[1],1.00012,A);const p=A.clone();osten(o[0],E0);steh(m,p,E0,sc*1.05)})}
function takt(e,dt){zeit+=dt;u.t.value=zeit;const K=kreis,r=K.r;
 if(kt<1){kt=Math.min(1,kt+dt/kd);const k=kt*kt*kt*(kt*(kt*6-15)+10);s.d=Math.exp(mix(Math.log(von.d),Math.log(nach.d),k));for(const q of['lo','la','n'])s[q]=mix(von[q],nach[q],k);if(kt===1&&kf){const f=kf;kf=null;f()}}else if(r>3&&Math.abs(dreh)>.1){s.lo+=dreh*dt;dreh*=Math.pow(.04,dt)}
 stell();const mo=r===MO;mond.visible=mo;erde.visible=luft.visible=!mo;if(staedte)staedte.visible=!mo&&s.d>.6;
 // Sonne: nah steht sie steil links oben, weit draußen seitlich, dann sieht man Tag und Nacht
 const f=glatt(kl((s.d-1.4)/3.5));ort(s.lo-mix(28,58,f),mix(s.la+12,18,f),1,u.s.value).normalize();u.zoom.value=mo?.9:.8*glatt(kl((s.d-.35)/2.5));u.nah.value=mo?0:1-glatt(kl((s.d-.09)/.35));
 li.position.copy(u.s.value).multiplyScalar(5);hl.position.copy(cam.position).normalize();
 if(erdBild){erdBild.visible=mo;if(mo){ort(s.lo,0,1,A);osten(s.lo,E0);erdBild.position.copy(A).multiplyScalar(-3.4).addScaledVector(E0,-.75*Math.min(1,ap*1.7)).add(new V3(0,2.35,0));erdBild.rotation.y=zeit*.02}}
 for(const q of[sterne,staedte,eigen])if(q)q.material.uniforms.a.value=ap;sterne.visible=s.d>1;
 if(alt){kreisBild(alt,dt,kl(1-kt*1.3,0,1));if(kt>=1){sz.remove(alt.g);alt=null}}kreisBild(K,dt,1);
 // eigenes und fremdes Gebiet
 let i=0;const b=K.b,P=u.uP.value,setzP=(o,w)=>{const p=P[i++];ort(o[0],o[1],1,A);p.set(A.x,A.y,A.z,p.w+(w-p.w)*(dt>.02||dt===0?1:Math.min(1,dt*4)))};if(!mo){setzP(e.heim,b*(r?.15:.12));for(const o of K.e.o)if(i<9)setzP(o.ort,o.n?b*(.075+.13*o.n/EK.KREIS[r].L)*(r===4?1.4:1):0)}else for(const o of e.r[4].o)setzP(o.ort,.22);while(i<9)P[i++].w=0;
 EK.GEGNER.forEach((g,q)=>{const p=u.uG.value[q];ort(g.ort[0],g.ort[1],1,A);p.set(A.x,A.y,A.z,r===4&&!e.gegner.includes(q)?.26:0)})}
window.EB={see,takt,malen:()=>DB.ren.render(sz,cam),laden,lichter,baue,fahr,setz,ziel,schirm,ziehen,zeigAuf,s,groesse,puls,heimOrt,get kreis(){return kreis},get da(){return da>=4},get faehrt(){return kt<1},cam};
})();
