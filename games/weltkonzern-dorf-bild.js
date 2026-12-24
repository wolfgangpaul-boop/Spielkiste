// Weltkonzern, der Anfang: das Bild. x geht nach rechts, z zum Betrachter, y nach oben.
// Straße, Stand und Schule stehen von Anfang an, alles andere wächst erst, wenn es gebraucht wird (zeig).
(()=>{
'use strict';
const T=THREE,TAU=Math.PI*2,mix=(a,b,k)=>a+(b-a)*k,kl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),glatt=k=>k*k*(3-2*k);
let saat=11;const Z=()=>{saat=(saat*16807)%2147483647;return saat/2147483647},RD=(a,b)=>a+Z()*(b-a);
const ren=new T.WebGLRenderer({canvas:document.getElementById('cv'),antialias:true,powerPreference:'high-performance'});ren.toneMapping=T.NeutralToneMapping;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;
const sz=new T.Scene();sz.background=new T.Color('#a8cb77');sz.fog=new T.Fog('#c3d2ac',60,150);
sz.add(new T.HemisphereLight(0xeaf2fb,0xc4b794,2.25));const so=new T.DirectionalLight(0xffecd0,2.9);so.castShadow=true;so.shadow.mapSize.set(2048,2048);so.shadow.bias=-.0006;so.shadow.normalBias=.03;so.shadow.radius=3;sz.add(so,so.target);
const cam=new T.PerspectiveCamera(24,1,1,400);

// ---------- Werkstoff und Baukasten (Farbe je Ecke; Alpha .5 bekommt die Farbe der Kopie) ----------
const stoff=()=>{const m=new T.MeshLambertMaterial({vertexColors:true});m.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <color_vertex>','vColor=color;\n#ifdef USE_INSTANCING_COLOR\nif(color.a>.25&&color.a<.75)vColor.rgb*=sqrt(instanceColor.rgb);\n#endif');q.fragmentShader=q.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb*=vColor.rgb*vColor.rgb;')};return m};
const MAT=stoff(),FA={},farbe=h=>FA[h]||(FA[h]=(()=>{const c=new T.Color(h);return[Math.sqrt(c.r),Math.sqrt(c.g),Math.sqrt(c.b)]})());
const KU=new T.SphereGeometry(1,16,11),KK=new T.SphereGeometry(1,8,6);
class Bau{constructor(){this.p=[];this.n=[];this.c=[];this.i=[]}
 form(g,x,y,z,c,o={}){const M=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(...(o.r||[0,0,0]))),new T.Vector3(...(o.s||[1,1,1]))),k=g.clone();k.applyMatrix4(M);const P=k.attributes.position,N=k.attributes.normal,f=farbe(c),b=this.p.length/3,a=o.a==null?1:o.a;for(let i=0;i<P.count;i++){this.p.push(P.getX(i),P.getY(i),P.getZ(i));const l=Math.hypot(N.getX(i),N.getY(i),N.getZ(i))||1;this.n.push(N.getX(i)/l*127,N.getY(i)/l*127,N.getZ(i)/l*127);this.c.push(f[0]*255,f[1]*255,f[2]*255,a*255)}const I=k.index;for(let i=0;i<(I?I.count:P.count);i++)this.i.push(b+(I?I.getX(i):i));return this}
 kiste(x,y,z,w,h,d,c,o={}){const r=o.k==null?Math.min(.12,w/3,h/3,d/3):o.k;return this.form(r?r<.1?new T.BoxGeometry(w,h,d):new T.RoundedBoxGeometry(w,h,d,r>.2?2:1,r):new T.BoxGeometry(w,h,d),x,y+h/2,z,c,o)}
 kugel(x,y,z,r,c,o={}){return this.form(o.grob?KK:KU,x,y,z,c,{...o,s:(o.s||[1,1,1]).map(q=>q*r)})}
 rohr(x,y,z,r,h,c,o={}){return this.form(new T.CylinderGeometry(o.o==null?r:o.o,r,h,o.n||16),x,y+h/2,z,c,o)}
 kegel(x,y,z,r,h,c,n=16){return this.form(new T.ConeGeometry(r,h,n),x,y+h/2,z,c)}
 // Satteldach, First in x-Richtung
 dach(x,y,z,w,d,h,c,g){const s=new T.Shape();s.moveTo(-d/2,0);s.lineTo(0,h);s.lineTo(d/2,0);s.lineTo(d/2-.28,-.1);s.lineTo(0,h-.34);s.lineTo(-d/2+.28,-.1);const e=new T.ExtrudeGeometry(s,{depth:w,bevelEnabled:false});this.form(e,x-w/2,y,z,c,{r:[0,Math.PI/2,0]});if(g){const q=new T.Shape();q.moveTo(-d/2+.4,0);q.lineTo(0,h-.32);q.lineTo(d/2-.4,0);this.form(new T.ExtrudeGeometry(q,{depth:w-.8,bevelEnabled:false}),x-w/2+.4,y-.05,z,g,{r:[0,Math.PI/2,0]})}return this}
 geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(this.p),3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(this.n),3,true));g.setAttribute('color',new T.BufferAttribute(new Uint8Array(this.c),4,true));g.setIndex(new T.BufferAttribute(new Uint32Array(this.i),1));g.computeBoundingSphere();return g}
 netz(s=true){const m=new T.Mesh(this.geo(),MAT);m.castShadow=s;m.receiveShadow=true;return m}}
const bau=f=>{const b=new Bau();f(b);return b};
const GLAS='#6d9ab3',ROT='#b8452f',GELB='#edb52c',CREME='#f4ecdc',HOLZ='#8f6239',DACH='#b26349',SCHIEFER='#66727f',PUTZ='#efe6d3',STEIN='#cfc6b4';
const zitrone=(b,x,y,z,r,o={})=>{b.kugel(x,y,z,r,'#ffd62e',{s:[1.250,1,1],...o});if(!o.r)b.kugel(x+r*1.200,y,z,r*.28,'#f2bd17')};
const fenster=(b,x,y,z,w=1,h=1.200,seite)=>{const f=(q,e,c)=>seite?b.kiste(x+q,y-e/2,z,.1,h+e,w+e,c,{k:.02}):b.kiste(x,y-e/2,z+q,w+e,h+e,.1,c,{k:.02});f(0,.28,'#ffffff');f(.05,0,GLAS);if(seite)b.kiste(x+.090,y,z,.05,h,.09,'#ffffff',{k:0});else{b.kiste(x,y,z+.090,.09,h,.05,'#ffffff',{k:0});b.kiste(x,y+h*.5,z+.090,w,.08,.05,'#ffffff',{k:0})}};
const baumB=(c1,c2,c3)=>bau(b=>{b.rohr(0,0,0,.2,1.900,'#6d5138',{o:.12,n:7});for(const[a,h,l]of[[.6,.9,.9],[2.600,1,.8],[4.700,.8,.85]])b.form(new T.CylinderGeometry(.05,.09,l,5),Math.cos(a)*.3,1.500+h*.3,Math.sin(a)*.3,'#6d5138',{r:[Math.sin(a)*.7,0,-Math.cos(a)*.7]});b.kugel(0,2.700,0,1.020,c1,{grob:1});for(let q=0;q<13;q++){const a=q*2.400,h=q/12,R=(1-Math.abs(h-.35)*.95)*1.080;b.kugel(Math.cos(a)*R,1.850+h*1.900,Math.sin(a)*R,.52+((q*7)%5)*.045,[c1,c2,c3][(q+(h>.6?1:0))%3],{grob:1,s:[1,.88,1]})}});

// ---------- Boden ----------
const WEGE={strasse:6.700,seite:-6};
function malen(px,x0,z0,b){const c=document.createElement('canvas');c.width=c.height=px;const x=c.getContext('2d'),k=px/b,X=q=>(q-x0)*k,Y=q=>(q-z0)*k;const R=(a,z,w,d,f,r=0)=>{x.fillStyle=f;x.beginPath();x.roundRect(X(a),Y(z),w*k,d*k,r*k);x.fill()};
 x.fillStyle='#9cc267';x.fillRect(0,0,px,px);saat=77;for(let i=0;i<700;i++){const a=RD(-52,52)*(.4+.6*Z()),z=RD(-52,52)*(.4+.6*Z()),r=RD(1,5);const g=x.createRadialGradient(X(a),Y(z),0,X(a),Y(z),r*k);const f=Z()<.5?'184,216,120':'122,170,82';g.addColorStop(0,`rgba(${f},.35)`);g.addColorStop(1,`rgba(${f},0)`);x.fillStyle=g;x.fillRect(X(a-r),Y(z-r),2*r*k,2*r*k)}
 // Sandplätze unter den Ständen, Wege
 const S='#d6c9ab',P=(a,z,w,d)=>R(a,z,w,d,S,.9);P(-4.200,-2,12.500,5.300);P(1.500,-6,2.600,5);
 // Straße mit Gehweg
 R(-70,3.700,140,6,'#cfc8ba',.2);R(-70,4.600,140,4.200,'#7c828d',.1);
 x.fillStyle='#fff';for(let q=-70;q<70;q+=2.600)if(q<.4||q>3.700)x.fillRect(X(q),Y(6.620),1.200*k,.16*k);for(let q=0;q<5;q++)x.fillRect(X(1.700),Y(4.850+q*.8),2*k,.42*k);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(b,b).rotateX(-Math.PI/2),new T.MeshLambertMaterial({map:t}));m.position.set(x0+b/2,0,z0+b/2);m.receiveShadow=true;return m}
const weit=malen(2048,-60,-60,120),nah=malen(2048,-12,-13,26);nah.position.y=.012;// Felder und Wälder weit draußen, zu sehen, wenn die Kamera hoch hinausfährt
{const b=new Bau(),F=['#c9b867','#8fae5a','#b7c27a','#d6c682','#7f9f55'],Q=[];saat=91;for(const[z,d]of[[-172,44],[-118,40],[-62,42],[-9,22],[38,22],[86,44],[140,42],[192,40]])for(const x of[-176,-124,-72,-33,24,66,118,170]){if(Math.abs(x)<60&&z>-90&&z<110||Z()<.22)continue;const w=Math.abs(x)<60?RD(28,38):RD(36,44),c=F[Z()*5|0],e=F[Z()*5|0];Q.push([x-w/2-2,z-d/2-2,x+w/2+2,z+d/2+2]);for(let q=0;q<6;q++)b.kiste(x-w/2+(q+.5)*w/6,-.02,z,w/6,.05,d,q%2?c:e,{k:0})}
 // Schiene und Hauptstraße laufen bis zum Horizont weiter
 for(const s of[-1,1]){b.kiste(s*170,-.02,6.700,220,.04,6,'#cfc8ba',{k:0});b.kiste(s*170,0,6.700,220,.05,4.200,'#7c828d',{k:0})}sz.add(b.netz(false));
 const w=bau(b=>{b.rohr(0,0,0,.25,1.500,'#6d5138',{n:5});b.kugel(0,2.600,0,1.700,'#5b8b48',{grob:1});b.kugel(.8,2,.6,1.100,'#6a9b52',{grob:1});b.kugel(-.8,2.200,.3,1.100,'#4f7f4b',{grob:1})}),o=new T.InstancedMesh(w.geo(),MAT,260),m=new T.Matrix4();o.count=0;o.frustumCulled=false;for(let q=0;q<900&&o.count<260;q++){const cx=RD(-190,190),cz=RD(-190,200);if(Math.abs(cx)<50&&cz>-56&&cz<94||[-28,6.700,20.500,54].some(a=>Math.abs(cz-a)<8)||Math.abs(cx+6)<8||Q.some(f=>cx>f[0]&&cx<f[2]&&cz>f[1]&&cz<f[3]))continue;const s=RD(1,1.700);m.makeScale(s,s,s);m.setPosition(cx,0,cz);o.setMatrixAt(o.count++,m)}sz.add(o)}
const rest=new T.Mesh(new T.PlaneGeometry(900,900).rotateX(-Math.PI/2),new T.MeshLambertMaterial({color:'#9cc267'}));rest.position.y=-.05;sz.add(rest,weit,nah);

// ---------- Dinge, die wachsen ----------
// flache Stücke Boden, die mit ihrem Ort erscheinen
const fleck=(k,x,z,w,d,c,r,h=.03)=>{const s=new T.Shape(),a=w/2,b=d/2;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);const m=new T.Mesh(new T.ShapeGeometry(s,8).rotateX(-Math.PI/2),new T.MeshLambertMaterial({color:c}));m.receiveShadow=true;m.position.y=h;ding(k,x,z,m).flach=true};
const teile={};
const ding=(k,x,z,m,o={})=>{const g=new T.Group();g.add(...[].concat(m));g.position.set(x,0,z);g.rotation.y=o.dreh||0;g.visible=false;g.t=-1;g.w=o.warte||0;g.gr=o.gr||1;sz.add(g);(teile[k]=teile[k]||[]).push(g);return g};
const schule=bau(b=>{b.kiste(0,0,0,9.600,.35,5.600,'#bdb4a3');b.kiste(0,.2,0,9,3.600,5,PUTZ);b.dach(0,3.750,0,10,6.200,2.300,DACH,PUTZ);
 for(const x of[-3.300,-1.900,1.900,3.300])fenster(b,x,1.300,2.520);for(const z of[-1.200,1.200])fenster(b,4.520,1.300,z,1.200,1.200,1);
 b.kiste(0,.2,2.700,2.300,3.900,.7,CREME);b.dach(0,4.050,2.700,2.900,1.500,.9,DACH,PUTZ);b.kiste(-.42,.35,3.080,.78,2,.1,'#44697f',{k:.04});b.kiste(.42,.35,3.080,.78,2,.1,'#44697f',{k:.04});b.kiste(0,0,3.600,2.600,.2,1.400,'#bdb4a3');
 // Uhr und Glockenturm
 b.form(new T.CylinderGeometry(.55,.55,.12,24),0,3.150,3.100,'#ffffff',{r:[Math.PI/2,0,0]});b.kiste(0,3.150,3.170,.07,.36,.04,'#2b3a5a',{k:0});b.kiste(.13,3.110,3.170,.3,.07,.04,'#2b3a5a',{k:0});
 for(const[x,z]of[[-.6,-.6],[.6,-.6],[-.6,.6],[.6,.6]])b.kiste(x,5.500,z,.2,2,.2,'#ffffff',{k:.03});b.kiste(0,5.400,0,1.600,.5,1.600,CREME);b.form(new T.ConeGeometry(1.350,1.500,4,1,false,Math.PI/4),0,8.200,0,SCHIEFER)});
const glocke=bau(b=>{b.rohr(0,-.75,0,.48,.7,'#ffc21f',{o:.2,n:16});b.kugel(0,-.8,0,.13,'#a9701a')}).netz();glocke.position.set(0,7.250,0);
ding('schule',2.800,-8.800,[schule.netz(),glocke]);
// Zaun und Hecke rahmen die Schule
{const b=new Bau();for(const x of[-2.900,6.300,7.500,8.700]){b.kiste(x,0,-5.600,.9,.75,.6,'#6a954f',{k:.25})}ding('schule',0,0,b.netz())}
// Der Stand: Verkäufer links hinter der Theke, Kundschaft rechts, so sieht man beide von der Seite
const standB=bau(b=>{b.kiste(0,0,0,1.050,1.150,3,CREME,{k:.05});for(let q=0;q<5;q++)b.kiste(0,.12,-1.250+q*.62,1.090,.9,.31,GELB,{k:.02});for(let q=0;q<2;q++)b.kiste(-.27+q*.52,.12,0,.26,.9,3.040,GELB,{k:.02});b.kiste(0,1.120,0,1.300,.14,3.250,HOLZ,{k:.05});
 for(const[x,z]of[[-.95,-1.500],[.5,-1.500],[-.95,1.500],[.5,1.500]])b.rohr(x,0,z,.06,3.250,'#ffffff',{n:8});
 // Markise: Streifen quer, runde Zipfel an der Seite zur Kundschaft
 const n=8;for(let q=0;q<n;q++){const z=-1.750+(q+.5)*3.500/n,c=q%2?'#ffffff':ROT;b.kiste(-.1,3.260,z,1.800,.12,3.500/n,c,{k:0,r:[0,0,-.12]});b.form(new T.CylinderGeometry(3.500/n/2,3.500/n/2,.1,16),.76,3.100,z,c,{r:[0,0,Math.PI/2]})}
 b.rohr(-.1,3.300,0,.05,.4,'#ffffff',{n:6});zitrone(b,-.1,4.010,0,.4);b.kugel(.1,4.390,.02,.16,'#567f3a',{s:[1.700,.45,.9],r:[0,0,.4]})});
const krug=bau(b=>{b.rohr(0,0,0,.25,.58,'#ffe04a',{o:.2});b.rohr(0,.58,0,.2,.26,'#e8f6ff',{o:.23});b.kiste(.24,.72,0,.14,.1,.16,'#e8f6ff',{k:0});b.form(new T.TorusGeometry(.2,.045,8,16),-.27,.45,0,'#e8f6ff');b.rohr(.05,.3,.21,.13,.04,'#fff9c9',{n:12,r:[1.570,0,0]})});
const kisteB=bau(b=>{for(const[x,z,w,d]of[[0,.5,1.500,.1],[0,-.5,1.500,.1],[.72,0,.1,1],[-.72,0,.1,1]])b.kiste(x,0,z,w,.6,d,'#a8784a',{k:.02});b.kiste(0,0,0,1.400,.1,1,'#7d5530',{k:0})});
const eisB=bau(b=>{b.rohr(0,0,0,.09,3.200,'#ffffff',{n:8});const n=8;for(let q=0;q<n;q++){const s=new T.ConeGeometry(1.700,.8,6,1,true,q/n*TAU,TAU/n);b.form(s,0,3.250,0,q%2?'#ffffff':'#3f7f9c')}b.kugel(0,3.700,0,.12,GELB);b.rohr(0,.95,0,.62,.1,'#ffffff');for(const a of[.6,2.700,4.800])b.rohr(Math.cos(a)*1.050,0,Math.sin(a)*1.050,.26,.55,ROT);b.rohr(.2,1.050,.1,.13,.36,'#ffdf57');b.rohr(-.2,1.050,-.05,.13,.36,'#ffdf57')});
const PLATZ={schule:{x:0,z:0},bad:{x:-1.200,z:16},bahn:{x:-1.200,z:27.200}},staende={};
for(const k in PLATZ){const p=PLATZ[k],kr=krug.netz(),ki=kisteB.netz();kr.position.set(.05,1.260,.35);ki.position.set(-2.350,0,1.350);const g=ding('stand_'+k,p.x,p.z,[standB.netz(),kr,ki]);g.krug=kr;ding('eis_'+k,p.x-2.700,p.z-1.700,eisB.netz(),{warte:.1});p.eis=[p.x-2.700,p.z-1.700];staende[k]=g}
// Freibad: Becken, Rutsche, Sonnenschirme
const wasserT=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#4fa9bf';x.fillRect(0,0,256,256);x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=5;x.lineCap='round';saat=5;for(let i=0;i<26;i++){const a=RD(20,236),b=RD(12,244);x.beginPath();x.moveTo(a-14,b);x.quadraticCurveTo(a-7,b-9,a,b);x.quadraticCurveTo(a+7,b+9,a+14,b);x.stroke()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=1000;return t})();
const wasser=new T.Mesh(new T.PlaneGeometry(8.400,4).rotateX(-Math.PI/2),new T.MeshLambertMaterial({map:wasserT}));wasser.position.set(0,.22,0);wasserT.repeat.set(2.100,1);
const badB=bau(b=>{b.kiste(0,0,0,11,.12,6,'#e9e2d2',{k:.05});for(const[x,z,w,d]of[[0,2.250,9.200,.5],[0,-2.250,9.200,.5],[4.450,0,.5,4.900],[-4.450,0,.5,4.900]])b.kiste(x,.05,z,w,.3,d,'#ffffff');
 for(const[x,z]of[[3.300,-2.900],[4,-2.900]])b.rohr(x,0,z,.05,2.900,'#dfe6ee',{n:6});for(let q=0;q<5;q++)b.kiste(3.650,.5+q*.5,-2.900,.7,.07,.12,'#dfe6ee',{k:0});b.kiste(3.650,2.700,-2.500,1,.14,.9,GELB);b.kiste(3.650,1.550,-1.250,.85,.14,2.900,GELB,{r:[.82,0,0]});for(const x of[3.200,4.100])b.kiste(x,1.700,-1.250,.1,.3,2.900,'#d79a26',{r:[.82,0,0],k:.03});
 for(const[x,c]of[[-3.800,ROT],[-1.200,'#3f7f9c']]){b.rohr(x,0,-3.300,.06,2.300,'#fff',{n:6});b.kegel(x,2,-3.300,1.250,.65,c,10);b.kiste(x+.9,.12,-3.500,.75,.22,1.700,'#ffffff');b.kiste(x+.9,.3,-4.150,.75,.5,.2,'#ffffff',{r:[-.5,0,0]})}});
fleck('bad',2.300,16.500,13,4.800,'#d6c9ab',.9);fleck('bad',-6,168.700,5.400,320,'#cfc8ba',.2,.035);fleck('bad',-6,168.200,3.600,320,'#7c828d',.1,.05);fleck('bahn',2.500,27.700,13.500,4.800,'#d6c9ab',.9);fleck('markt',11.300,-.4,3.400,8.200,'#d6c9ab',.3);
ding('bad',4.500,11.900,[badB.netz(),wasser]);
// Supermarkt
const marktB=bau(b=>{b.kiste(0,0,0,9.400,.3,5.600,'#bdb4a3');b.kiste(0,.2,0,8.800,3.700,5,'#ffffff');b.kiste(0,3.800,0,9.200,.45,5.400,'#3f7a52');b.kiste(0,2.750,2.620,8.800,.16,1.200,'#3f7a52',{r:[.25,0,0]});for(let q=0;q<9;q+=2)b.kiste(-3.900+q*.98,2.780,2.640,.98,.17,1.220,'#ffffff',{r:[.25,0,0],k:0});
 for(const x of[-2.900,2.900]){b.kiste(x,.6,2.520,2.500,1.900,.1,GLAS,{k:.02})}b.kiste(0,.2,2.530,1.700,2.300,.12,'#cdeafa',{k:.02});b.kiste(0,.2,2.600,.08,2.300,.08,'#ffffff',{k:0});fenster(b,4.420,1.200,0,2.600,1.400,1);
 for(const x of[-3.200,-1.800,2.200,3.400]){b.kiste(x,0,3.700,1.200,.75,.9,'#a8784a',{k:.04});for(let q=0;q<7;q++)b.kugel(x-.42+(q%4)*.28,.82+(q>3?.16:0),3.500+(q>3?.15:(q%2)*.35),.17,x<0?'#ffd62e':x<3?'#f08a24':'#e2483a',{grob:1})}
 // Zitrone auf dem Dach
 b.kiste(0,4.200,2.300,4.600,1.500,.18,'#2f5c3e',{k:.05});zitrone(b,-1.300,4.950,2.420,.42);for(const[w,y]of[[2.200,5.100],[1.500,4.700]])b.kiste(.75,y,2.420,w,.16,.05,'#f4ecdc',{k:0});b.kugel(-1.100,5.340,2.430,.17,'#567f3a',{s:[1.700,.45,.9],r:[0,0,.4]});0});
ding('markt',12.300,-8,marktB.netz());
// Bahnhof: Bahnsteig, Dach, Gleis; der Zug fährt ein
const gleisB=bau(b=>{b.kiste(0,0,0,560,.16,2.900,'#aaa291',{k:0});for(let x=-130;x<131;x+=1.300)b.kiste(x,.12,0,.5,.12,2.300,'#8a6a4a',{k:0});for(const z of[-.75,.75])b.kiste(0,.22,z,560,.14,.13,'#dfe4ea',{k:0})});ding('bahn',0,20.500,gleisB.netz());
const bahnB=bau(b=>{b.kiste(0,0,0,13,.55,2.200,'#c9c1b1');b.kiste(0,.52,-.95,13,.06,.22,'#ffffff',{k:0});for(const x of[-4,0,4])b.rohr(x,.5,.4,.12,2.700,'#4d6a70',{n:8});b.dach(0,3.300,.3,10,2.800,.9,'#5f858b');b.kiste(-2,.55,.6,1.700,.12,.5,HOLZ);b.kiste(2,.55,.6,1.700,.12,.5,HOLZ);b.form(new T.CylinderGeometry(.5,.5,.14,20),5.300,3.100,.4,'#ffffff',{r:[Math.PI/2,0,0]});b.rohr(5.300,.5,.4,.07,2.300,'#3d5459',{n:8})});ding('bahn',4.300,23.200,bahnB.netz(),{warte:.25});
const zugB=bau(b=>{for(let q=0;q<3;q++){const x=-q*7.200;b.kiste(x,.5,0,6.900,2.700,2.200,q?CREME:ROT,{k:.3});b.kiste(x,.55,0,6.950,.9,2.260,ROT,{k:.2});b.kiste(x,3.100,0,6.500,.25,1.900,'#e8edf2');for(let w=0;w<4;w++)b.kiste(x-2.400+w*1.600,1.650,1.090,1.100,1,.08,GLAS,{k:.02});for(const w of[-2.200,2.200])b.kiste(x+w,.2,0,1.700,.5,1.700,'#3a4558')}b.kiste(3.440,1.700,0,.1,1.100,1.700,GLAS,{k:.03})}),zug=zugB.netz();zug.position.set(-90,0,20.500);sz.add(zug);zug.visible=false;let zugT=99;
// Häuser der Siedlung: kommen einzeln dazu
const HAUS=[['#e9d9c3','#56616e'],['#dfe3e2','#a65138'],['#f1ebde','#8f4a38'],['#e8d3a6','#566a7c'],['#e2cdbf','#56616e'],['#f3f0e8','#a5633f']];
const hausB=i=>bau(b=>{const[w,d]=HAUS[i%6];b.kiste(0,0,0,5,.3,4.400,'#bdb4a3');b.kiste(0,.15,0,4.600,2.900,4,w);b.dach(0,3,0,5.400,5,2,d,w);b.kiste(1.300,3.800,-.8,.55,1.700,.55,'#c9785a',{k:.04});b.kiste(-.9,.2,2.030,.95,1.950,.12,HOLZ,{k:.04});b.kugel(-.6,1.150,2.130,.06,GELB,{grob:1});fenster(b,1.100,1.050,2.020,1.250,1.100);fenster(b,2.320,1.050,0,1.250,1.100,1);for(let q=0;q<4;q++)b.kugel(.6+q*.35,.95,2.250,.14,[ROT,GELB,'#ff8fb0','#fff'][q],{grob:1});b.kiste(1.100,.65,2.200,1.500,.25,.3,HOLZ,{k:.03})});
// Flächen, auf denen nichts anderes stehen darf: [links, oben, rechts, unten]
const BELEGT=[[-70,3.700,70,9.700],[-8.700,9,-3.300,130],[-75,18.700,75,22.300],[-4.800,-3.200,8.700,3.800],[-2.800,-12.600,8.400,-3],[-5.500,8.700,10.700,19.500],[-5,24.700,11,31],[-2.500,21.500,11,24.700],[7,-12,17.500,-4.500],[9.300,-5,13.500,4],
 [-8.700,-130,-3.300,3.700],[-75,-30.700,75,-25.300],[-75,51.300,75,56.700],[-3,-44,19,-30.700],[-29,-44,-9.500,-30.700],[-2,39.500,22,51.300],[-27,39.500,-10,51.300],[-31,56.700,-10,78],[-2.500,56.700,27,80]];
const HP=[[-12,-8.500],[-13,1],[15.500,13.500],[17,28],[-13.500,14],[-13,25.200],[23,-7],[-20,-9],[6,34.500],[-13,35],[22,14],[-22,.8],[18,34.500],[-23,14],[-22,25],[32,-8],[25,25],[2,-19.500],[10,-19.500],[-15,-19.500],[20,-19.500],[32,14],[-32,-8],[-32,14],[30,45],[-35,46],[28,-38],[-37,-36],[38,64],[-40,65],[36,28],[-34,30],[34,-20],[-30,-20]];
const steht=[]; // alles, was fest steht: [Name, x, z, halbe Breite, halbe Tiefe]
const passt=(x,z,a,b=a)=>!BELEGT.some(q=>x+a>q[0]&&x-a<q[2]&&z+b>q[1]&&z-b<q[3])&&!steht.some(q=>Math.abs(x-q[1])<a+q[3]&&Math.abs(z-q[2])<b+q[4]);
HP.forEach((p,i)=>{steht.push(['haus'+i,p[0],p[1],2.700,2.500]);ding('haus'+i,p[0],p[1],hausB(i).netz())});
// Bäume, Büsche, Blumen: nur dort, wo nie etwas davor steht
const BP=[[-6.500,-9.500],[-8.500,-4.500],[-5.500,-13],[10.500,-13.500],[8.500,-14.500],[-1,-15],[4,-15.500],[-10,-14],[18.500,-3],[19,-12],[-17.500,-3],[-17,8.500],[17.500,9.800],[18.500,19],[-17.500,19.500],[-9.500,19],[11.500,33],[22,31],[-9.700,30],[-17.500,30.500],[25,1],[-26,-3],[26,20],[-27,20],[1,37],[-8.500,38],[26,32],[-26,33],[14,-22],[-9,-22],[24,38],[-31,38],[25,-34],[-32,-44],[1,-47],[13,-48],[-19,-48],[32,72],[-36,72],[5,84],[-14,84],[22,86],[-28,84],[36,52],[40,40],[-42,38],[42,8],[-42,10],[42,-12],[-42,-14],[24,-24],[-24,-24],[33,84]];
{const A=[baumB('#5b8b48','#6a9b52','#7dab5f'),baumB('#4f7f4b','#5e8f54','#6f9e5d')].map(b=>{const o=new T.InstancedMesh(b.geo(),MAT,BP.length);o.count=0;o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;sz.add(o);return o});const m=new T.Matrix4();saat=21;BP.forEach((p,i)=>{const o=A[i%2],s=RD(.95,1.300),R=1.500*s,w=Z()*6;let[x,z]=p;for(let q=0;q<60&&!passt(x,z,R);q++){const a=q*2.400,d=.35*q;x=p[0]+Math.cos(a)*d;z=p[1]+Math.sin(a)*d}if(!passt(x,z,R))return;steht.push(['baum'+i,x,z,R,R]);m.compose(new T.Vector3(x,0,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),w),new T.Vector3(s,s,s));o.setMatrixAt(o.count++,m)})}
const frei=(x,z)=>passt(x,z,.35);
{const gr=bau(b=>{for(const[x,z,r]of[[0,0,.25],[.12,.08,-.3],[-.1,.1,.05]])b.form(new T.ConeGeometry(.055,.42,4),x,.2,z,'#779c50',{r:[r,0,r*.8]})}),bl=bau(b=>{b.rohr(0,0,0,.02,.3,'#5fa63a',{n:4});for(let q=0;q<5;q++){const a=q/5*TAU;b.kugel(Math.cos(a)*.1,.33,Math.sin(a)*.1,.075,'#ffffff',{a:.5,grob:1,s:[1,.5,1]})}b.kugel(0,.35,0,.06,'#ffc21f',{grob:1})});
 const m=new T.Matrix4();for(const[b,n,s0]of[[gr,420,1.200],[bl,170,1]]){const o=new T.InstancedMesh(b.geo(),MAT,n);o.receiveShadow=true;o.frustumCulled=false;saat=n;let c=0;while(c<n){const w=c<n*.4?14:32,x=RD(-w,w),z=RD(-14,c<n*.4?12:34);if(!frei(x,z))continue;const s=s0*RD(.8,1.300);m.compose(new T.Vector3(x,0,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Z()*6),new T.Vector3(s,s,s));o.setMatrixAt(c,m);o.setColorAt(c,new T.Color(['#ffffff','#ff9fc0','#ffd84a','#c9a4f2'][c%4]));c++}sz.add(o)}}
function zeig(k,sofort){for(const g of teile[k]||[]){if(g.t>=0)continue;g.t=sofort?1:-g.w;g.an=true;if(!sofort)g.staub=true;else{g.visible=true;g.scale.setScalar(1)}}}

// ---------- Leute ----------
const MAX=150,inst=(b,n=MAX,s=true)=>{const o=new T.InstancedMesh(b.geo?b.geo():b,MAT,n);o.count=0;o.castShadow=s;o.receiveShadow=true;o.frustumCulled=false;for(let i=0;i<n;i++)o.setColorAt(i,new T.Color(1,1,1));sz.add(o);return o};
const HAUT=['#f0c6a0','#e2b088','#b98259','#8a5c3e'];
const L={bein:inst(bau(b=>{b.form(new T.CapsuleGeometry(.1,.5,3,8),0,-.35,0,'#ffffff',{a:.5});b.kiste(.05,-.8,0,.3,.12,.17,'#3a3532',{k:.05})}),MAX*2),
 rumpf:inst(bau(b=>{b.form(new T.CapsuleGeometry(.235,.4,4,14),0,.32,0,'#ffffff',{a:.5,s:[.82,1,1.080]})})),
 kopf:inst(bau(b=>{b.rohr(0,-.1,0,.085,.2,'#ffffff',{a:.5,n:8});b.kugel(0,.26,0,.25,'#ffffff',{a:.5,s:[.95,1.120,.92]});for(const z of[-.09,.09])b.kugel(.225,.29,z,.03,'#2b2430',{grob:1,s:[.6,1.200,1]});b.kugel(.245,.22,0,.034,'#ffffff',{a:.5,grob:1})})),
 haar:inst(bau(b=>{b.form(new T.SphereGeometry(.275,18,12,0,TAU,0,Math.PI*.54),-.025,.29,0,'#ffffff',{a:.5,r:[0,0,.45],s:[1,1.060,.96]})})),
 zopf:inst(bau(b=>{b.kugel(-.24,.2,0,.13,'#ffffff',{a:.5,grob:1,s:[.8,1.500,.9]})})),
 kappe:inst(bau(b=>{b.form(new T.SphereGeometry(.28,18,10,0,TAU,0,Math.PI*.44),0,.31,0,'#ffffff',{a:.5});b.kiste(.27,.35,0,.24,.04,.32,'#ffffff',{a:.5,k:.02})})),
 ranzen:inst(bau(b=>{b.kiste(-.31,.12,0,.2,.46,.4,'#ffffff',{a:.5,k:.07});b.kiste(-.42,.16,0,.04,.18,.28,'#d9cfae',{k:.02})})),
 schuerze:inst(bau(b=>{b.kiste(.2,-.1,0,.05,.62,.36,'#f4f1e8',{k:.02})}),8),
 arm:inst(bau(b=>{b.form(new T.CapsuleGeometry(.07,.36,3,8),0,-.2,0,'#ffffff',{a:.5})}),MAX*2),
 hand:inst(bau(b=>{b.kugel(0,-.47,0,.078,'#ffffff',{a:.5,grob:1})}),MAX*2),
 glas:inst(bau(b=>{b.rohr(0,0,0,.12,.34,'#ffd93d',{o:.15,n:12});b.rohr(.05,.2,.03,.02,.4,ROT,{n:5})}))};
const zitI=inst(bau(b=>zitrone(b,0,0,0,.17,{grob:1})),160);
const HEMD=['#b4513f','#4a7a9c','#5f8a62','#d9a441','#76668f','#c98a86','#e6dfd0','#3f5a63'],HOSE=['#4a6180','#776351','#5b606b','#94886f'],HAAR=['#5a3a22','#2c2320','#d79a4e','#f0cf6a','#a5472a'];
const W1=L=>L[Math.random()*L.length|0],fa=h=>FC[h]||(FC[h]=new T.Color(h)),FC={};
const person=(x,z,kind)=>({x,z,y:0,w:0,hemd:W1(HEMD),hose:W1(HOSE),haar:W1(HAAR),haut:W1(HAUT),ranzen:kind?W1(HEMD):null,zopf:Math.random()<.4,g:kind?.82+Math.random()*.1:1.040+Math.random()*.1,ph:Math.random()*9,lauf:0,arm:[0,0],glas:0,nick:0,quet:1});
const mR=new T.Matrix4(),mT=new T.Matrix4(),q1=new T.Quaternion(),v1=new T.Vector3(),v2=new T.Vector3(),eu=new T.Euler();
const setz=(o,x,y,z,rx,rz,s,c)=>{if(o.count>=o.instanceMatrix.count)return;eu.set(rx,0,rz,'YXZ');q1.setFromEuler(eu);mT.compose(v1.set(x,y,z),q1,v2.set(s,s,s)).premultiply(mR);o.setMatrixAt(o.count,mT);if(c)o.setColorAt(o.count,fa(c));o.count++};
function malPerson(p,t){const s=Math.sin(t*(p.kipp||11)+p.ph),l=p.lauf,h=l*Math.abs(s)*.09+(l?0:Math.sin(t*2.400+p.ph)*.012);eu.set(0,p.w,0);q1.setFromEuler(eu);const g=p.g*.96;mR.compose(v1.set(p.x,p.y+h*g,p.z),q1,v2.set(g*(2-p.quet),g*p.quet,g));
 for(const d of[-1,1])setz(L.bein,0,.86,d*.12,0,l*s*d*.6,1,p.hose);setz(L.rumpf,0,.82,0,0,-.05*l,1,p.hemd);setz(L.kopf,0,1.480,0,Math.sin(t*1.300+p.ph)*.05,p.nick,1,p.haut);if(p.kappe)setz(L.kappe,0,1.480,0,0,p.nick,1,p.kappe);else{setz(L.haar,0,1.480,0,0,p.nick,1,p.haar);if(p.zopf)setz(L.zopf,0,1.480,0,0,p.nick,1,p.haar)}
 if(p.ranzen)setz(L.ranzen,0,.82,0,0,0,1,p.ranzen);if(p.schuerze)setz(L.schuerze,0,.95,0,0,0,1);
 // Arme schwingen beim Gehen, arm[1] hebt den rechten Arm (0 unten, 1 waagrecht, 1.8 am Mund)
 const a=p.arm[1],r0=p.arm[0]*1.570-l*s*.6,r1=a*1.570+l*s*.6*(a?0:1),q=a>1?-.45*(a-1):0;setz(L.arm,0,1.360,-.28,0,r0,1,p.hemd);setz(L.hand,0,1.360,-.28,0,r0,1,p.haut);setz(L.arm,0,1.360,.28,q,r1,1,p.hemd);setz(L.hand,0,1.360,.28,q,r1,1,p.haut);
 if(p.glas>0){const r=a*1.570;setz(L.glas,Math.sin(r)*.46+.08,1.360-Math.cos(r)*.46-.08,.28-(a>1?(a-1)*.28:0),0,a>1.200?(a-1.200)*1.300:0,.9)}}

// ---------- Verkäufer, Gäste ----------
const gaeste={schule:[],bad:[],bahn:[]},gehen=[],wer={};
const TUER={schule:[[2.800,-5.100],[2.800,-2.600]],bad:[[9.300,13.600],[8.300,15.200]],bahn:[[8.500,23.600],[8.300,25.500]]},WEG={schule:[[8.500,3.900],[16,4.100]],bad:[[2.500,19.500],[6,14.700]],bahn:[[9,30],[16,30.500]]};
const slot=(k,i)=>{const p=PLATZ[k];return[p.x+1.420+i*.98,p.z+.45+(i%2)*.16-(i>6?1.100:0)-(i>6?0:0)]};
function neuerGast(k,gast){const t=TUER[k][0],p=person(t[0]+(Math.random()-.5)*(k==='bahn'?7:.8),t[1]+(Math.random()-.5)*.5,k==='schule');p.gast=gast;p.pf=[TUER[k][1]];if(k==='bad'){p.hose=W1(['#3f7f9c','#ef5a43','#ffb32e']);p.kappe=Math.random()<.3?W1(HEMD):null}p.v=k==='bahn'?5.500:4;gast.p=p;gaeste[k].push(p)}
const geh=(p,x,z,dt,v)=>{const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d>.05){const s=Math.min(d,v*dt);p.x+=dx/d*s;p.z+=dz/d*s;dreh(p,Math.atan2(-dz,dx),dt*11);p.lauf=Math.min(1,p.lauf+dt*8)}else p.lauf=Math.max(0,p.lauf-dt*8);return d<.12};
const dreh=(p,w,k)=>{let e=w-p.w;e=Math.atan2(Math.sin(e),Math.cos(e));p.w+=e*Math.min(1,k)};
// Verkauft: der Gast nimmt das Glas, geht einen Schritt nach vorn, trinkt, freut sich, geht
function verkauft(k,gast,geld){const p=gast.p;gaeste[k]=gaeste[k].filter(x=>x!==p);p.z0=PLATZ[k].z+2.050+(gehen.length%2)*.75;p.x0=PLATZ[k].x+1.900+(gehen.length%3)*1.050;p.t=0;p.k=k;p.glas=1;p.arm[1]=1;gehen.push(p);const w=wer[k];if(w)w.freu=.3}
const wink={};
function hilfe(k,sofort){const p=PLATZ[k],h=person(p.x-1.050,p.z-.1,false);h.hemd={schule:'#4a7a9c',bad:'#5f8a62',bahn:'#76668f'}[k];h.kappe=GELB;h.schuerze=true;h.g=1.120;wer[k]=h}
// du selbst: steht dort, wo noch niemand hilft
const ich=person(0,0,false);Object.assign(ich,{hemd:ROT,hose:'#3b5a8c',haar:'#5a3a22',zopf:false,schuerze:true,g:1.150,kappe:null});
// Rad mit Kiste
const radB=bau(b=>{for(const x of[-.75,.8])b.form(new T.TorusGeometry(.4,.07,8,20),x,.42,0,'#2f3a50');b.kiste(0,.75,0,1.300,.1,.1,ROT,{k:.03});b.kiste(.65,.6,0,.09,.8,.09,ROT,{k:.03});b.kiste(.62,1.350,0,.09,.09,.75,'#2f3a50',{k:.03});b.kiste(-.35,.75,0,.09,.45,.09,ROT,{k:.03});b.kiste(-.35,1.150,0,.42,.12,.28,'#2f3a50');for(const z of[-.35,.35])b.form(new T.TorusGeometry(.3,.06,8,18),-1.950,.32,z*1.700,'#2f3a50');b.kiste(-1.950,.5,0,1.350,.5,1,'#a8784a',{k:.04});b.kiste(-1.050,.55,0,.8,.07,.07,'#2f3a50',{k:0})}).netz();radB.visible=false;sz.add(radB);
const fahrer=person(0,0,false);Object.assign(fahrer,{kappe:'#3f7a52',hemd:'#3f7a52',haar:'#2c2320',zopf:false});
// Staub, Herzen, Spritzer
const puffI=new T.InstancedMesh(new T.IcosahedronGeometry(1,2),new T.MeshLambertMaterial({color:0xffffff,emissive:0x9aa6b5,emissiveIntensity:.4}),90);puffI.count=0;puffI.frustumCulled=false;sz.add(puffI);const puffs=[];
const puff=(x,y,z,s,v=1)=>{if(puffs.length<90)puffs.push({x,y,z,s,t:0,dx:(Math.random()-.5)*3*v,dy:(.5+Math.random())*1.400*v,dz:(Math.random()-.5)*3*v})};

// ---------- Die Stadt: Fabrik, Labor, Orte, Wagen ----------
fleck('norden',-6,-163.200,5.400,333.800,'#cfc8ba',.2,.035);fleck('norden',-6,-163,3.600,333.400,'#7c828d',.1,.05);
for(const[k,z]of[['norden',-28],['sueden',54]]){fleck(k,0,z,560,5.400,'#cfc8ba',.2,.036);fleck(k,0,z,560,3.600,'#7c828d',.1,.052)}
{const m=(k,z)=>{const b=new Bau();for(let x=-120;x<121;x+=3)if(Math.abs(x+6)>4)b.kiste(x,.055,z,1.300,.012,.16,'#eef0ee',{k:0});ding(k,0,0,b.netz(false))};m('norden',-28);m('sueden',54)}
// Bahnübergang: Bohlen zwischen den Schienen und zwei Schranken
const bohlen=bau(b=>{for(const z of[-1.250,0,1.250])b.kiste(0,.2,z,3.600,.12,z?.8:1.250,'#8d8578',{k:0})});ding('bahn',-6,20.500,bohlen.netz(false));
const schranken=[[-8.600,17.600,1],[-3.400,23.400,-1]].map(([x,z,d])=>{const p=bau(b=>{b.kiste(0,0,0,.4,1.200,.4,'#e8e6df')}).netz(),a=bau(b=>{for(let q=0;q<6;q++)b.kiste(.4+q*.85,-.08,0,.85,.16,.12,q%2?'#f4f2ec':ROT,{k:0})}).netz();a.position.y=1.100;a.rotation.y=d<0?Math.PI:0;ding('bahn',x,z,[p,a]);return a});let schrankeW=1.250;
// Fabrik: Backsteinhalle mit Sägezahndach, Schornstein, davor das Band und die Rampe
const ZIEGEL='#a8644c';const fabB=bau(b=>{b.kiste(0,0,0,17.600,.35,8.200,STEIN);b.kiste(0,.2,-.4,17,4.600,7,ZIEGEL,{k:.05});for(let q=0;q<5;q++){const x=-6.800+q*3.400;b.kiste(x,.2,3.150,.45,4.600,.25,'#8f523d',{k:0});if(q<4){const X=x+1.700;b.kiste(X,1.400,3.110,2.500,2.700,.1,'#f0ece2',{k:0});b.kiste(X,1.500,3.150,2.300,2.500,.1,GLAS,{k:0});for(const d of[-.6,0,.6])b.kiste(X+d,1.500,3.210,.07,2.500,.04,'#f0ece2',{k:0});b.kiste(X,2.700,3.210,2.300,.07,.04,'#f0ece2',{k:0})}}
 for(let q=0;q<5;q++){const s=new T.Shape();s.moveTo(0,0);s.lineTo(3.400,0);s.lineTo(0,1.700);const e=new T.ExtrudeGeometry(s,{depth:7,bevelEnabled:false});b.form(e,-8.500+q*3.400,4.800,-3.900,SCHIEFER);b.kiste(-8.530+q*3.400,5,-.4,.06,1.400,6.200,GLAS,{k:0})}
 b.rohr(7,4.500,-2.600,.75,7.500,ZIEGEL,{o:.55});b.rohr(7,11.600,-2.600,.62,.4,'#e9e2d2');b.kiste(-3.600,4,3.300,7,1.150,.16,'#2f5c3e',{k:.04});zitrone(b,-6.200,4.580,3.420,.36);for(const[x,w]of[[-3.100,4.400]])b.kiste(x,4.500,3.400,w,.16,.05,CREME,{k:0})});
const tank=c=>bau(b=>{b.rohr(0,.9,0,1.100,3.600,'#dfe3e4');b.kugel(0,4.500,0,1.100,'#dfe3e4',{s:[1,.45,1]});b.rohr(0,2,0,1.130,1.300,c);for(const a of[.8,2.400,3.900,5.500])b.rohr(Math.cos(a)*.8,0,Math.sin(a)*.8,.09,1,'#6b7480',{n:6})}).netz();
const FX=10,FZ=44.300;ding('fabrik',FX,FZ,fabB.netz());fleck('fabrik',8.600,49.800,23.600,3.400,'#b9b5ab',.3);fleck('fabrik',-.9,44.800,4.600,7.600,'#b9b5ab',.3,.032);ding('fabrik',FX+10.600,FZ+.6,tank('#edb52c'),{warte:.2});ding('orange',FX+10.600,FZ-2,tank('#e0802c'));ding('beere',FX+10.600,FZ-4.600,tank('#b8486a'));
const bandB=bau(b=>{b.kiste(0,.55,0,12,.16,.75,'#4b525c',{k:.03});for(let x=-5.500;x<6;x+=1.830)b.kiste(x,0,0,.14,.6,.6,'#8b929b',{k:0});for(const z of[-.42,.42])b.kiste(0,.72,z,12,.1,.06,'#aeb4bb',{k:0});b.kiste(4.600,.4,0,1.600,2,1.500,'#4d6a70',{k:.08});b.kiste(4.600,1.400,.77,1,.6,.05,'#edb52c',{k:.02})});ding('fabrik',10.500,48.900,bandB.netz(),{warte:.3});
const solarB=bau(b=>{for(let q=0;q<5;q++)for(let w=0;w<3;w++)b.kiste(-6.750+q*3.400,5.860,-2.800+w*2.100,3,.09,1.850,'#27405f',{r:[0,0,-.464],k:0})});ding('strom',FX,FZ,solarB.netz());
const hatFlasche=inst(bau(b=>{b.rohr(0,0,0,.15,.42,'#ffffff',{a:.5,n:10});b.rohr(0,.42,0,.13,.2,'#ffffff',{a:.5,o:.055,n:10});b.rohr(0,.6,0,.065,.1,'#f4f1e8',{n:8})}),40);
const kistI=inst(bau(b=>{b.kiste(0,0,0,.95,.5,.7,'#a8784a',{k:.03});b.kiste(0,.36,0,.85,.24,.6,'#ffffff',{a:.5,k:0})}),110);
let schub=0;const abgefuellt=()=>{schub=Math.min(1.600,schub+.8)};
// Labor: Glashaus mit Kuppel, darin blubbert der Kolben
const laborB=bau(b=>{b.kiste(0,0,0,10,.35,7.600,STEIN);b.kiste(-2.400,.2,-.3,4.600,3.400,5.800,PUTZ);b.kiste(-2.400,3.550,-.3,5,.3,6.200,SCHIEFER);fenster(b,-3.400,1.200,2.620);fenster(b,-1.500,1.200,2.620);b.kiste(2.500,.2,-.3,4.600,.5,5.800,'#e9e2d2');for(const x of[.25,1.800,3.300,4.750])for(const z of[-3.150,2.550])b.kiste(x,.6,z,.12,2.700,.12,'#f0ece2',{k:0});for(const z of[-3.150,2.550])b.kiste(2.500,3.250,z,4.700,.14,.14,'#f0ece2',{k:0});for(const x of[.25,4.750])b.kiste(x,3.250,-.3,.14,.14,5.800,'#f0ece2',{k:0});b.kiste(2.500,.7,-.2,3,.8,1.300,'#8f6239',{k:.04})});
const kolbenB=bau(b=>{b.kugel(0,.75,0,.75,'#ffffff',{a:.5});b.rohr(0,1.300,0,.24,.8,'#dfeaf0');b.rohr(0,2.060,0,.32,.1,'#dfeaf0')}),kolben=inst(kolbenB,3);
ding('labor',-18.500,45,laborB.netz());fleck('labor',-18.500,50,6,2.800,'#cfc8ba',.3);
const FF={orange:'#e0802c',band:'#8b98a6',gross:'#a8784a',strom:'#4a7a9c',beere:'#b8486a',automat:'#edb52c'};
// Kino
const kinoB=bau(b=>{b.kiste(0,0,0,15,.35,10,STEIN);b.kiste(0,.2,-.5,14,6.500,8.400,'#7c3d3a',{k:.06});b.kiste(0,6.600,-.5,14.600,.4,9,'#e9e2d2');b.kiste(0,.2,3.650,12,3,.3,GLAS,{k:.03});for(let q=0;q<7;q++)b.kiste(-6+q*2,.2,3.800,.14,3,.14,'#e9e2d2',{k:0});b.kiste(0,3.300,4.400,13,.9,2.200,'#f4ecdc',{k:.05});for(let q=0;q<13;q++)b.kugel(-6+q,3.300,5.520,.15,'#ffd86b',{grob:1});b.kiste(0,4.300,4,8,2.400,.3,'#2a3550',{k:.05});
 // Filmklappe als Zeichen
 b.kiste(0,4.600,4.200,2.300,1.300,.12,'#f4ecdc',{k:.03});for(let q=0;q<4;q++)b.kiste(-.85+q*.57,6,4.200,.3,.34,.13,q%2?'#f4ecdc':'#1c2436',{k:0,r:[0,0,-.3]});b.kiste(6.200,3.600,4.200,1.100,5,.5,'#c9963a',{k:.06});for(let q=0;q<5;q++)b.kugel(6.200,4.200+q*.95,4.520,.2,'#fff3c9',{grob:1})});
// Hotel
const hotelB=bau(b=>{b.kiste(0,0,0,13,.35,9.400,STEIN);b.kiste(0,.2,-.6,12,11,7.400,'#ece3cf',{k:.06});b.kiste(0,11.100,-.6,12.600,.5,8,SCHIEFER);b.kiste(0,.2,-.6,12.200,.9,7.600,'#c3b79f',{k:0});for(let h=0;h<4;h++)for(let q=0;q<5;q++){const x=-4.600+q*2.300;b.kiste(x,1.500+h*2.500,3.110,1.200,1.500,.08,'#ffffff',{k:0});b.kiste(x,1.580+h*2.500,3.150,1.020,1.340,.08,(h*3+q*2)%5?GLAS:'#f0cf7c',{k:0});if(h)b.kiste(x,1.150+h*2.500,3.350,1.700,.12,.6,'#5a6470',{k:0})}b.kiste(0,.2,3.200,2.600,2.600,.2,GLAS,{k:.03});b.kiste(0,2.900,4,4.400,.25,2.200,'#7c3d3a');for(const x of[-2,2])b.rohr(x,.2,4.900,.09,2.700,'#c9963a',{n:8});for(const x of[-3.200,3.200]){b.kugel(x,.9,4,.6,'#5b8b48',{grob:1});b.rohr(x,0,4,.35,.5,'#8f523d')}});
// Riesenrad: der Kranz dreht sich, die Gondeln bleiben gerade
const RR=7.800;
const speichen=new Bau();for(let q=0;q<12;q++)for(const z of[-.8,.8]){const a=q/12*TAU;speichen.form(new T.BoxGeometry(.09,RR,.09),Math.sin(a)*-RR/2,Math.cos(a)*RR/2,z,'#d5dadd',{r:[0,0,a]})}
const kranz=new T.Group();{const b=new Bau();for(const z of[-.8,.8]){b.form(new T.TorusGeometry(RR,.13,6,48),0,0,z,'#eceff0');b.form(new T.TorusGeometry(RR*.6,.08,5,36),0,0,z,'#eceff0')}b.form(new T.CylinderGeometry(.6,.6,2.400,16),0,0,0,ROT,{r:[Math.PI/2,0,0]});kranz.add(b.netz(),speichen.netz())}kranz.position.y=RR+2.200;
const gondel=inst(bau(b=>{b.kiste(0,-1.500,0,1.500,.8,1.200,'#ffffff',{a:.5,k:.15});b.kiste(0,-.2,0,1.700,.14,1.400,'#f4ecdc',{k:.04});for(const x of[-.65,.65])b.kiste(x,-.8,0,.06,.7,.06,'#e9e2d2',{k:0})}),12);
const gestell=bau(b=>{b.kiste(0,0,0,11,.4,6,STEIN);for(const z of[-1.500,1.500])for(const d of[-1,1])b.form(new T.CylinderGeometry(.18,.26,RR+3.300,8),d*2.100,(RR+2.200)/2+.1,z,'#8b98a6',{r:[0,0,d*.4]});b.kiste(4,.3,2,2,1.800,1.400,'#edb52c');b.kiste(4,2.100,2,2.500,.25,1.900,ROT)});ding('riesen',-20,65,[gestell.netz(),kranz]);
// Stadion
const stadB=bau(b=>{b.kiste(0,0,0,26,.3,19,STEIN);b.kiste(0,.2,0,16,.2,10,'#6fa04f',{k:0});for(let q=0;q<4;q++)b.kiste(-6+q*4,.3,0,2,.12,10,'#7db15a',{k:0});for(const[x,z,w,d]of[[0,0,.12,10],[0,-4.900,16,.12],[0,4.900,16,.12],[-7.900,0,.12,10],[7.900,0,.12,10]])b.kiste(x,.34,z,w,.1,d,'#ffffff',{k:0});for(const x of[-7.900,7.900]){b.kiste(x,.3,-1.200,.12,1.300,.12,'#ffffff',{k:0});b.kiste(x,.3,1.200,.12,1.300,.12,'#ffffff',{k:0});b.kiste(x,1.500,0,.12,.12,2.500,'#ffffff',{k:0})}
 const C=['#4a7a9c','#e6dfd0'];for(let h=0;h<5;h++){const y=.4+h*.75,o=h*.75;b.kiste(0,y-.3,-6.200-o,17+o*1.500,.8,.8,C[h%2],{k:0});if(h<2)b.kiste(0,y-.3,6.200+o,17+o*1.500,.8,.8,C[h%2],{k:0});for(const s of[-1,1])b.kiste(s*(9.200+o),y-.3,0,.8,.8,11+o*1.300,C[h%2],{k:0})}b.kiste(0,6.200,-8.600,20,.25,4,'#f0ece2',{r:[.12,0,0]});for(const x of[-9,-3,3,9])b.kiste(x,.2,-10,.25,6.200,.25,'#8b98a6',{k:0});for(const[x,z]of[[-12,-8.500],[12,-8.500]]){b.rohr(x,0,z,.16,9.500,'#8b98a6',{n:8});b.kiste(x,9.200,z,2.200,1.200,.3,'#fff6d8',{k:.05})}});
ding('kino',8,-37.200,kinoB.netz());fleck('kino',8,-31.200,15,2.600,'#cfc8ba',.3);ding('hotel',-19.500,-37.500,hotelB.netz());fleck('hotel',-19.500,-31.400,13,2.800,'#cfc8ba',.3);fleck('riesen',-20,58.500,12,4,'#d6c9ab',.8);ding('stadion',13,69.500,stadB.netz());fleck('stadion',13,58,16,2.800,'#cfc8ba',.3);
// Unser Kiosk steht an jedem Ort, daneben stapeln sich die Kisten
const STADT={kino:{x:0,z:-31.300,m:[8,-34],h:8},hotel:{x:-12.300,z:-31.600,m:[-19.500,-34],h:13},riesen:{x:-14.500,z:59.300,m:[-20,65],h:17},stadion:{x:4,z:58.800,m:[13,66],h:8}};
const kioskB=bau(b=>{b.kiste(0,0,0,2.800,1.300,1.900,CREME,{k:.05});for(let q=0;q<5;q++)b.kiste(-1.100+q*.55,.1,.96,.28,1.100,.04,GELB,{k:0});b.kiste(0,1.250,0,3,.14,2.100,HOLZ);for(const x of[-1.300,1.300])for(const z of[-.85,.85])b.kiste(x,1.200,z,.1,1.700,.1,'#ffffff',{k:0});for(let q=0;q<6;q++)b.kiste(-1.375+q*.55,2.850,.15,.55,.14,2.600,q%2?'#ffffff':ROT,{k:0,r:[.12,0,0]});zitrone(b,0,3.350,0,.38)});
for(const k in STADT){const o=STADT[k];ding(k,o.x,o.z,kioskB.netz(),{warte:.5})}
// Getränkeautomaten an den Häusern
const autoB=bau(b=>{b.kiste(0,0,0,1.100,2.100,.8,GELB,{k:.06});b.kiste(-.12,.75,.4,.7,1.100,.05,'#2a3550',{k:0});for(let q=0;q<6;q++)b.kiste(-.32+(q%3)*.2,.85+(q>2?.5:0),.43,.11,.32,.04,['#edb52c','#e0802c','#b8486a'][q%3],{k:0})}),AUTO=[1,3,5,6,8,12,14,16].map(i=>[HP[i][0]+2.050,HP[i][1]+2.750]);AUTO.forEach((p,i)=>ding('automat',p[0],p[1],autoB.netz(),{warte:i*.15}));
// Lieferwagen, nach der Forschung größer und mit Strom
const wagenB=(g,e)=>bau(b=>{const c=e?'#4d6a70':ROT,l=g?4.600:3.200;b.kiste(1.500,.45,0,1.500,1.700,1.800,c,{k:.18});b.kiste(2.180,1.250,0,.16,.75,1.500,GLAS,{k:.03});for(const z of[-.92,.92])b.kiste(1.650,1.250,z,.8,.65,.04,GLAS,{k:0});b.kiste(.7-l/2,.45,0,l,g?2.300:1.900,2,CREME,{k:.08});for(const z of[-1.020,1.020]){b.kiste(.7-l/2,.7,z,l-.3,.35,.03,e?'#5f8a62':GELB,{k:0});b.kugel(.7-l/2,1.600,z,.42,'#edb52c',{s:[1.250,1,.12]})}for(const x of g?[1.500,-1.400,-2.700]:[1.500,-1.300])for(const z of[-.9,.9])b.form(new T.CylinderGeometry(.42,.42,.3,14),x,.42,z,'#2b2f36',{r:[Math.PI/2,0,0]})});
const wagenN=[0,1,2,3].map(i=>inst(wagenB(i&1,i&2),4));
const wagenBei=(w)=>{const f=w.hin?w.t:1-w.t,a=DK.ort(w.k,f),b=DK.ort(w.k,f+.015),c=DK.ort(w.k,f-.015),r=w.hin?1:-1,dx=(b[0]-c[0])*r,dz=(b[1]-c[1])*r,l=Math.hypot(dx,dz)||1;return[a[0]-dz/l*.85,a[1]+dx/l*.85,Math.atan2(-dz,dx)]};
// Leute, die an den Orten herumstehen; beim Fest kommen viele dazu
const PUB={};const publikum=(k,n)=>{const o=STADT[k],P=PUB[k]=PUB[k]||[];while(P.length<n){const i=P.length,p=person(o.x+(i%2?9:-3)+Math.random()*4,o.z+2.200,false);p.zx=o.x+2+(i%6)*.95+Math.random()*.4;p.zz=o.z+.4+((i/6|0)*.95)+Math.random()*.3;p.wt=3+Math.random()*9;P.push(p)}};
function stadt(s,dt){const z=DK.zu(s);schrankeW+=((z?0:1.250)-schrankeW)*Math.min(1,dt*4);schranken[0].rotation.z=schrankeW;schranken[1].rotation.z=schrankeW;
 hatFlasche.count=kistI.count=kolben.count=gondel.count=0;for(const w of wagenN)w.count=0;if(!s.fab.da)return;const steh=k=>teile[k]&&teile[k][0].t>.7;
 // Band: Flaschen laufen nach rechts, gelb, orange, rot je nach Sorten
 const V=['#edb52c'];if(DK.hat(s,'orange'))V.push('#e0802c');if(DK.hat(s,'beere'))V.push('#b8486a');if(steh('fabrik')){const lauf=s.fab.auto&&s.fab.kisten<DK.RAMPE?(DK.hat(s,'band')?2.300:1):0;schub=Math.max(0,schub-dt*1.500);bandS+=dt*(lauf*2.400+schub*5);mR.identity();const L0=10;for(let i=0;i<13;i++){const x=(bandS+i*.77)%L0;setz(hatFlasche,5+x,.72,48.900,0,0,1.500,V[(i+Math.floor((bandS+i*.77)/L0)*1)%V.length])}
  for(let i=0;i<s.fab.kisten;i++)setz(kistI,17.700+(i%4)*1.100,(i/8|0)*.62,49.300+((i/4|0)%2)*.85,0,0,1,V[i%V.length]);
  if(s.fab.auto&&(rauchT-=dt)<0){rauchT=.45;puff(17,56.300-14.600,41.700,.7,.5);puffs[puffs.length-1].y=12.600;puffs[puffs.length-1].lang=1}}
 if(steh('labor')){mR.identity();const p=s.probe,q=p?1-p.rest/p.zeit:0;setz(kolben,-16,1.850,44.800,p?Math.sin(zeit*9)*.05:0,0,p?1.150+Math.sin(zeit*7)*.04:1,p?FF[p.id]:s.fertig.length?FF[s.fertig[s.fertig.length-1]]:'#dfeaf0');if(p&&(blasT-=dt)<0){blasT=.22;puff(-16+(Math.random()-.5)*.5,4.200,44.800,.32,.5)}}
 if(teile.riesen[0].visible){kranz.rotation.z=-zeit*.16;if(steh('riesen')){mR.identity();for(let i=0;i<12;i++){const a=i/12*TAU-zeit*.16;setz(gondel,-20+Math.cos(a)*RR,RR+2.200+Math.sin(a)*RR,65,0,Math.sin(zeit*2+i)*.05,1,['#b4513f','#edb52c','#4a7a9c','#5f8a62'][i%4])}}}
 const g=DK.hat(s,'gross')?1:0,e=DK.hat(s,'strom')?2:0;s.wagen.forEach((w,i)=>{mR.identity();if(w.k){const[x,zz,r]=wagenBei(w);w.w=w.w==null?r:w.w;let d=r-w.w;d=Math.atan2(Math.sin(d),Math.cos(d));w.w+=d*Math.min(1,dt*8);eu.set(0,w.w,0);mR.makeRotationFromEuler(eu);mR.setPosition(x,w.halt?0:Math.abs(Math.sin(zeit*12+i))*.03,zz);setz(wagenN[g+e],0,.05,0,0,0,1)}else{w.w=Math.PI;eu.set(0,Math.PI,0);mR.makeRotationFromEuler(eu);mR.setPosition(-.9,0,42.400+(i%3)*2.700);setz(wagenN[g+e],0,.05,0,0,0,1)}});
 for(const k in s.ort){if(!steh(k))continue;const o=s.ort[k],O=STADT[k],P0=s.fest&&s.fest.k===k;mR.identity();for(let i=0;i<Math.min(12,o.vorrat);i++)setz(kistI,O.x-2.300-(i%2)*1.050,(i/4|0)*.62,O.z+((i%4)>1?.8:0)-.2,0,0,1,V[i%V.length]);
  publikum(k,P0?16:5);const P=PUB[k];if(!P0&&P.length>5&&!P[P.length-1].weg)for(let i=5;i<P.length;i++)P[i].weg=true;for(let i=P.length-1;i>=0;i--){const p=P[i];if(p.weg){if(geh(p,O.x+14,O.z+1.600,dt,5)){P.splice(i,1);continue}p.y=0;p.arm[1]=p.arm[0]=0}else if(geh(p,p.zx,p.zz,dt,4)){dreh(p,P0?-Math.PI/2:Math.PI-.5,dt*6);p.y=P0?Math.abs(Math.sin(zeit*6+p.ph))*.35:0;p.arm[0]=p.arm[1]=P0?2.500:0;p.glas=P0?0:i%2;if(!P0){p.arm[1]=i%2?1:0;if((p.wt-=dt)<0){p.wt=4+Math.random()*9;p.zx=O.x+2+Math.random()*5.500;p.zz=O.z+.4+Math.random()*1.500}}}malPerson(p,zeit)}}
 for(const i of[hatFlasche,kistI,kolben,gondel,...wagenN]){i.instanceMatrix.needsUpdate=true;if(i.instanceColor)i.instanceColor.needsUpdate=true}}
let bandS=0,rauchT=0,blasT=0;

// ---------- Kamera ----------
const blick={x:1.500,z:-3.300,w:9.400,n:26,g:.12,h:12.700},von={...blick},nach={...blick};let kt=1,kd=1,W=1,H=1,ruck=0;
const fahr=(z,d=2.400)=>{Object.assign(von,blick);Object.assign(nach,{h:z.w*1.350,...z});kt=0;kd=d};
function stelle(){const n=blick.n*Math.PI/180,a=W/H,f=cam.fov*Math.PI/360,d=Math.max(blick.w/2/Math.tan(f)/a,(blick.h||blick.w*1.350)/2/Math.tan(f)),gi=blick.g;cam.near=Math.max(1,d*.2);cam.far=d*3+200;sz.fog.near=d*1.500;sz.fog.far=d*3.500+90;cam.position.set(blick.x+Math.cos(n)*Math.sin(gi)*d,Math.sin(n)*d,blick.z+Math.cos(n)*Math.cos(gi)*d);cam.lookAt(blick.x,1,blick.z);cam.updateProjectionMatrix();cam.updateMatrixWorld()}
const P0=new T.Vector3(),schirm=(x,y,z)=>{P0.set(x,y,z).project(cam);return[(P0.x+1)/2*W,(1-P0.y)/2*H]};
function groesse(){W=innerWidth;H=innerHeight;ren.setPixelRatio(window.Perf?Perf.dpr(2):Math.min(2,devicePixelRatio));ren.setSize(W,H,false);cam.aspect=W/H;stelle()}

// ---------- Takt ----------
let zeit=0,glockeT=9;
const elast=k=>k<=0?0:k>=1?1:1+Math.pow(2,-9*k)*Math.sin((k*3.200-.25)*TAU/1.050)*-1*(k<.05?k*20:1);
let bildNr=0;function takt(s,dt){zeit+=dt;const nahe=blick.w<40;for(const k in L)L[k].castShadow=nahe;ren.shadowMap.autoUpdate=nahe;if(!nahe&&++bildNr%2)ren.shadowMap.needsUpdate=true;if(kt<1){kt=Math.min(1,kt+dt/kd);const k=glatt(kt);for(const q of['x','z','n','g','h'])blick[q]=mix(von[q],nach[q],k);blick.w=Math.exp(mix(Math.log(von.w),Math.log(nach.w),k))}stelle();
 const r=Math.max(11,blick.w*1.150);so.target.position.set(blick.x,0,blick.z);so.position.set(blick.x-32,66,blick.z+34);so.target.updateMatrixWorld();const c=so.shadow.camera;if(c.right!==r){c.left=-r;c.right=r;c.top=r;c.bottom=-r;c.near=1;c.far=220;c.updateProjectionMatrix()}
 for(const k in teile)for(const g of teile[k]){if(!g.an||g.t>=1&&g.fertig)continue;g.t+=dt*1.150;if(g.t<0)continue;g.visible=true;if(g.staub){g.staub=false;if(!g.flach)for(let i=0;i<14;i++){const a=i/14*TAU,R=k.startsWith('stand')||k.startsWith('eis')?1.700:3.800;puff(g.position.x+Math.cos(a)*R,.3,g.position.z+Math.sin(a)*R*.7,R*.32,1)}}const e=elast(kl(g.t));if(g.flach){const f=Math.max(.01,glatt(kl(g.t*1.500)));g.scale.set(f,1,f)}else g.scale.set(mix(1.120,1,kl(g.t*2)),Math.max(.01,e),mix(1.120,1,kl(g.t*2)));if(g.t>=1){g.fertig=true;g.scale.setScalar(1)}}
 for(const k in L)L[k].count=0;zitI.count=0;mR.identity();
 // Glocke läutet
 glockeT+=dt;glocke.rotation.z=glockeT<3.200?Math.sin(glockeT*9)*.75*(1-glockeT/3.200):0;
 wasserT.offset.set(zeit*.03,Math.sin(zeit*.5)*.04);
 for(const k in s.st){const q=s.st[k];if(!q.offen)continue;const p=PLATZ[k],g=staende[k];
  // Zitronen in der Kiste
  mR.identity();const n=Math.min(20,Math.ceil(q.zit*20/DK.KISTE));for(let i=0;i<n;i++){const l=i<12?0:i<18?1:2,j=l?l===1?i-12:i-18:i,b=l?3:4;setz(zitI,p.x-2.350+(j%b-(b-1)/2)*.36,.26+l*.24,p.z+1.350+((j/b|0)-(l?.5:1))*.3,0,(i*37%7)*.2,1)}
  // Verkäufer
  const w=q.hilfe?wer[k]||(hilfe(k),wer[k]):ich;if(!q.hilfe){w.x=p.x-1.050;w.z=p.z-.1}w.y=.12;const gi=q.giess>0?1-q.giess/DK.GIESS:-1;w.arm[1]=gi>=0?1.050+Math.sin(gi*Math.PI)*.35:q.zit<=0?0:.55;w.arm[0]=q.zit<=0?0:.5;w.nick=gi>=0?-.18:0;w.freu=Math.max(0,(w.freu||0)-dt);w.quet=1+Math.sin(w.freu*20)*.05;dreh(w,q.zit<=0?-1.200:-.42,dt*8);malPerson(w,zeit);
  // Krug kippt beim Einschenken, das Glas füllt sich
  const kr=g.krug;const kipp=gi>=0?Math.sin(Math.min(1,gi*1.150)*Math.PI):0;kr.position.set(.0+kipp*.12,1.260+kipp*.5,.15+.2*(1-kipp));kr.rotation.z=-kipp*1.250;if(gi>=0){mR.identity();setz(L.glas,.5+p.x,1.260,p.z+.15,0,0,.5+.6*gi)}
  gaeste[k].forEach((a,i)=>{const g=a.gast;if(a.pf.length){if(geh(a,a.pf[0][0],a.pf[0][1],dt,a.v))a.pf.shift()}else{const[x,z]=slot(k,i);if(geh(a,x,z,dt,Math.max(a.v,Math.hypot(x-a.x,z-a.z)/Math.max(.1,g.weg)*.9)))dreh(a,-Math.PI+.5,dt*9)}a.arm[1]=i===0&&g.weg<=0?1:a.arm[1]*Math.max(0,1-dt*6);a.quet=1;const fe=s.fest&&s.fest.k===k&&!a.lauf;a.y=fe?Math.abs(Math.sin(zeit*6+a.ph))*.35:0;if(fe)a.arm[0]=2.500;else a.arm[0]=0;malPerson(a,zeit)})}
 for(let i=gehen.length-1;i>=0;i--){const p=gehen[i];p.t+=dt;if(p.t<.45){geh(p,p.x0,p.z0,dt,5);p.arm[1]=1}else if(p.t<1.150){p.lauf=0;dreh(p,-Math.PI/2+.3,dt*12);p.arm[1]=mix(p.arm[1],1.850,Math.min(1,dt*12));p.nick=.28}else if(p.t<1.750){p.glas=0;p.nick=0;const k=(p.t-1.150)/.6;p.y=Math.abs(Math.sin(k*TAU))*.42;p.arm[0]=p.arm[1]=2.600;p.quet=1+Math.sin(k*TAU*2)*.08}else{p.y=0;p.quet=1;p.arm[0]=p.arm[1]=0;p.wp=p.wp||WEG[p.k].slice();if(!p.wp.length||p.t>9){gehen.splice(i,1);continue}if(geh(p,p.wp[0][0]+(p.ph-4)*.12,p.wp[0][1],dt,3.600))p.wp.shift()}malPerson(p,zeit)}
 // Rad
 const m=s.markt,rr=m.rad;radB.visible=m.da&&(teile.markt[0].t>.6);if(radB.visible){let x=10.800,z=-3.500,w=-Math.PI/2;const P=rr;if(rr){const k=rr.hin?rr.t:1-rr.t,a=DK.ort(rr.k,k),b=DK.ort(rr.k,k+.02),c=DK.ort(rr.k,k-.02);x=a[0];z=a[1];w=Math.atan2(-(b[1]-c[1]),b[0]-c[0])+(rr.hin?0:Math.PI)}radB.w=radB.w==null?w:radB.w;let e=w-radB.w;e=Math.atan2(Math.sin(e),Math.cos(e));radB.w+=e*Math.min(1,dt*9);radB.position.set(x,rr?Math.abs(Math.sin(zeit*13))*.05:0,z);radB.rotation.y=radB.w;
  if(m.fahrer||rr){Object.assign(fahrer,{x:x-Math.cos(radB.w)*.3,z:z+Math.sin(radB.w)*.3,y:.36,w:radB.w,lauf:rr?.8:0,arm:[1,1],kipp:9});malPerson(fahrer,zeit)}
  if(rr&&rr.hin){for(let i=0;i<9;i++){mR.identity();const a=-1.950+(i%3-1)*.36,b=((i/3|0)-1)*.28;setz(zitI,x+Math.cos(radB.w)*a+Math.sin(radB.w)*b,1.050,z-Math.sin(radB.w)*a+Math.cos(radB.w)*b,0,i,1)}}}
 stadt(s,dt);
 // Badende
 if(teile.bad[0].visible)for(let i=0;i<5;i++){const a=zeit*(.18+i*.03)+i*1.700,b=BADE[i];b.x=4.500+Math.cos(a)*2.900;b.z=11.900+Math.sin(a*1.300+i)*1.350;b.y=-.98+Math.sin(zeit*2.200+i)*.06;b.w=-a-Math.PI/2;b.lauf=0;malPerson(b,zeit)}
 // Zug: fährt ein, hält, fährt weiter
 zugT+=dt;const zx=zugT<1.500?mix(-70,15.200,1-(1-zugT/1.500)**3):zugT<5.500?15.200:15.200+(zugT-5.500)**2*5;zug.position.x=zx;zug.visible=zugT<10;
 for(const k in L){L[k].instanceMatrix.needsUpdate=true;if(L[k].instanceColor)L[k].instanceColor.needsUpdate=true}zitI.instanceMatrix.needsUpdate=true;
 let n=0;for(let i=puffs.length-1;i>=0;i--){const p=puffs[i];p.t+=dt*(p.lang?.45:1.500);if(p.t>=1){puffs.splice(i,1);continue}const k=p.t;mT.makeScale(1,1,1);const g=p.s*(.4+k*1.100)*(1-k*k);mT.compose(v1.set(p.x+p.dx*k,p.y+p.dy*k,p.z+p.dz*k),q1.identity(),v2.set(g,g,g));puffI.setMatrixAt(n++,mT)}puffI.count=n;puffI.instanceMatrix.needsUpdate=true}
const BADE=[0,1,2,3,4].map(()=>person(0,0,true));BADE.forEach(b=>b.ranzen=null);
const vorn=k=>gaeste[k][0];
window.DB={Bau,MAT,vorn,PUNKT:STADT,abgefuellt,FF,hops(k){const g=staende[k];g.t=.35;g.fertig=false;g.staub=false},takt,malen:()=>ren.render(sz,cam),groesse,fahr,blick,schirm,zeig,neuerGast,verkauft,puff,PLATZ,HAEUSER:HP.length,steht,BELEGT,laeute(){glockeT=0},zugKommt(){zugT=0},get faehrt(){return kt<1},ren,leere(){for(const k in gaeste)gaeste[k]=[];gehen.length=0}};
})();
