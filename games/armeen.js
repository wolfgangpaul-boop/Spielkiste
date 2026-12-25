// Zwei Burgen: Bild, Klang, Bedienung. Gerechnet wird in armeen-kern.js, die Figuren stehen in armeen-modelle.js.
(function(){
'use strict';
const T=THREE,K=ArmeenKern,A=ArmeenModelle,{Schar,teil,legen,kugel,zyl,kiste,kegel,TEAM}=A,PI=Math.PI,Z=Math.random,$=i=>document.getElementById(i),RD=(a,b)=>a+Z()*(b-a),kl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k;
const ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches,GR=1.42;// GR: Figuren größer als gerechnet, damit man sie am Handy erkennt
const SP='spielkiste.armeen';let s=null;try{s=JSON.parse(localStorage.getItem(SP))}catch(e){}if(!s||s.v!==1)s={v:1,nr:1,lv:[1,1,1],pech:0};const store=()=>{try{localStorage.setItem(SP,JSON.stringify(s))}catch(e){}};

// ---------- Klang ----------
// Nur Aufnahmen, warm und hölzern wie Spielfiguren auf dem Tisch, nichts Schrilles. Geliehen von Schach, Happs, Igelschleuder und Parktiefe
const DAT={schritt:['schach/setz1','schach/setz2','schach/setz3'],hieb:['schach/schlag1','schach/schlag2','schach/schlag3','tiefe/holz'],fall:['schach/weg1','schach/weg2','igel/plumps-3'],gepolter:['schach/fall'],trommel:['happs/bump'],pfeil:['whoosh'],steckt:['park/bump'],muenze:['schach/ding'],nein:['schach/nein'],stein:['igel/stein-2','igel/stein-3'],bruch:['igel/stein-bruch-1','igel/stein-bruch-2','igel/stein-bruch-3']};
const puffer={},roh={};for(const n in DAT)for(const f of DAT[n])fetch('../sfx/'+f+'.mp3').then(r=>r.ok?r.arrayBuffer():null).then(a=>{if(a)(roh[n]=roh[n]||[]).push(a)}).catch(()=>{});
const kn=()=>window.Sound&&Sound.knoten&&Sound.knoten(),zul={};let tempo=1;
const frei=(n,t,d)=>{if(zul[n]&&t-zul[n]<d)return false;zul[n]=t;return true};
function auspacken(){const k=kn();if(!k)return;for(const n in roh){for(const a of roh[n].splice(0))k.ctx.decodeAudioData(a,b=>(puffer[n]=puffer[n]||[]).push(b),()=>{})}}
// Alle Geräusche laufen durch einen weichen Filter und einen Begrenzer, damit auch 60 Soldaten nicht scheppern
let bus=null;function weg(k){if(!bus||bus.context!==k.ctx){bus=k.ctx.createBiquadFilter();bus.type='lowpass';bus.frequency.value=4200;bus.Q.value=.4;const c=k.ctx.createDynamicsCompressor();c.threshold.value=-18;c.ratio.value=4;bus.connect(c).connect(k.master)}return bus}
function ton(n,v=1,r=1,ab=.08,z=0){const k=kn(),L=puffer[n];if(!k||!L||!L.length)return;const t=k.ctx.currentTime;if(!z&&!frei(n,t,ab))return;let i=Z()*L.length|0;if(L.length>1&&i===ton[n])i=(i+1)%L.length;ton[n]=i;const q=k.ctx.createBufferSource(),g=k.ctx.createGain();q.buffer=L[i];q.playbackRate.value=r*RD(.93,1.07)*(tempo<.6?.75:1);g.gain.value=v*RD(.8,1)*.6;q.connect(g).connect(weg(k));q.start(t+z)}
// Kleine Handylautsprecher geben tiefe Töne kaum wieder: Trommel höher stimmen, Anschlag aus Holz dazu
function trommel(v,r,ab,z=0){ton('trommel',v*.8,r,ab,z);ton('hieb',v*.35,.85,ab,z+.001)}
let rausch=null;function rumms(v,f,l){const k=kn();if(!k)return;const a=k.ctx,t=a.currentTime;if(!frei('r',t,.07))return;if(!rausch){rausch=a.createBuffer(1,a.sampleRate*1.4,a.sampleRate);const d=rausch.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){b=b*.97+(Z()*2-1)*.03;d[i]=b*9}}
 const n=a.createBufferSource(),q=a.createBiquadFilter(),g=a.createGain();n.buffer=rausch;q.type='lowpass';q.frequency.value=f*3.2;g.gain.setValueAtTime(v*.4,t);g.gain.exponentialRampToValueAtTime(.001,t+l);n.connect(q).connect(g).connect(weg(k));n.start(t);n.stop(t+l);
 const o=a.createOscillator(),h=a.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.42,t+l*.6);h.gain.setValueAtTime(v*.32,t);h.gain.exponentialRampToValueAtTime(.001,t+l*.75);o.connect(h).connect(weg(k));o.start(t);o.stop(t+l)}
const brumm=m=>{try{!ruhig&&navigator.vibrate&&navigator.vibrate(m)}catch(e){}};

// ---------- Welt ----------
const ren=new T.WebGLRenderer({canvas:$('cv'),antialias:true,alpha:true,powerPreference:'high-performance'});ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;
const sz=new T.Scene();sz.background=new T.Color(0x9ad4f2);sz.fog=new T.Fog(0x9ad4f2,120,260);const cam=new T.PerspectiveCamera(30,1,1,400);
const hemi=new T.HemisphereLight(0xe4efff,0x93a27a,1.55),so=new T.DirectionalLight(0xfff0cf,2.3);so.position.set(-26,44,20);so.castShadow=true;so.shadow.mapSize.set(2048,2048);so.shadow.bias=-.0015;so.shadow.normalBias=.06;{const c=so.shadow.camera;c.left=-34;c.right=34;c.top=26;c.bottom=-26;c.near=5;c.far=110}sz.add(hemi,so);
{// Boden: Wiese in zwei Grüntönen, ausgetretener Weg, Steine
 const c=document.createElement('canvas'),G=2048,P=G/110;c.width=c.height=G;const x=c.getContext('2d'),fl=(f,X,Y,r,n)=>{x.fillStyle=f;x.beginPath();for(let i=0;i<=n;i++){const a=i/n*2*PI,q=r*RD(.75,1.2);x.lineTo((X+55+Math.cos(a)*q*1.4)*P,(Y+55+Math.sin(a)*q)*P)}x.fill()};
 x.fillStyle='#7cc04a';x.fillRect(0,0,G,G);for(let i=0;i<70;i++)fl(i%2?'#70b441':'#8acb55',RD(-55,55),RD(-55,55),RD(2,6),11);
 const weg=(w,f)=>{x.fillStyle=f;x.beginPath();for(let i=-27;i<=27;i+=1.5)x.lineTo((i+55)*P,(55-w+Math.sin(i*.7)*.4+RD(-.3,.3))*P);for(let i=27;i>=-27;i-=1.5)x.lineTo((i+55)*P,(55+w+Math.sin(i*.6+1)*.4+RD(-.3,.3))*P);x.fill()};weg(6.6,'#5f9c38');weg(6.2,'#d9b272');for(let i=0;i<46;i++)fl(i%3?'#cda362':'#e4c388',RD(-24,24),RD(-4.6,4.6),RD(.4,1.3),8);
 for(let i=0;i<130;i++){const X=RD(-50,50),Y=RD(-50,50);if(Math.abs(Y)<8)continue;x.strokeStyle='#4f8d30';x.lineWidth=3;x.beginPath();for(const d of[-.3,0,.3]){x.moveTo((X+55+d)*P,(Y+55)*P);x.lineTo((X+55+d*1.7)*P,(Y+54.4)*P)}x.stroke()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(110,110).rotateX(-PI/2),new T.MeshLambertMaterial({map:t}));m.receiveShadow=true;sz.add(m);const w=new T.Mesh(new T.CircleGeometry(300,40).rotateX(-PI/2),new T.MeshLambertMaterial({color:0x7cc04a}));w.position.y=-.1;sz.add(w)}
{// Bäume, Büsche, Steine am Rand
 const baum=legen([teil(zyl(.35,.5,1.8,7),0x7a4a26,[0,.9,0]),teil(kugel(1.7,9,7),0x3f9a3c,[0,3.1,0],null,[1,1.05,1]),teil(kugel(1.2,9,7),0x58b548,[-.5,4.3,.3])]),tanne=legen([teil(zyl(.3,.4,1.2,6),0x7a4a26,[0,.6,0]),teil(kegel(1.8,2.6,8),0x2e7d46,[0,2.2,0]),teil(kegel(1.35,2.3,8),0x3a9150,[0,3.7,0]),teil(kegel(.85,1.8,8),0x4aa55c,[0,5.1,0])]),stein=legen([teil(new T.IcosahedronGeometry(1,0),0xa9aeb8,[0,.4,0],null,[1.2,.8,1]),teil(new T.IcosahedronGeometry(.6,0),0xbfc4cc,[1,.25,.5])]);
 const M=new T.Matrix4(),lege=(g,L)=>{const S=new Schar(sz,g,L.length);for(const[x,z,k]of L){M.makeRotationY(x*3).scale(new T.Vector3(k,k,k)).setPosition(x,0,z);S.setz(M)}S.fertig()};
 const B=[],N=[],S=[];for(let i=0;i<150;i++){const x=RD(-52,52),z=RD(-50,42);if(z>-11&&z<9.5||z>9&&z<36&&Math.abs(x)<44||Math.abs(x)>19&&Math.abs(z)<15)continue;(Z()<.5?B:N).push([x,z,RD(.8,1.35)])}for(let i=0;i<16;i++)S.push([RD(-18,18),Z()<.5?RD(-9.5,-7.6):RD(7.6,9),RD(.4,.9)]);lege(baum,B);lege(tanne,N);lege(stein,S)}

// ---------- Burgen aus einzelnen Steinen, die von oben herausbrechen ----------
const V=new T.Vector3(),Q=new T.Quaternion(),E=new T.Euler(),S3=new T.Vector3(),M=new T.Matrix4(),STEIN=[0xe9d9b6,0xdcc79c,0xf3e6c8];
class Burg{
 constructor(t){this.t=t;const d=t?1:-1;this.d=d;this.L=[];const X=K.TOR+1.4,add=(x,r,z,rows,w=2,l=2,h=1.4,art=0)=>this.L.push({x:d*(X+x),y:(r+.5)*h,z,w,h:h,l,k:(r+1)/rows+Z()*.6/rows,art,st:0,r:[0,0,0],f:Z()*3|0});
  for(let r=0;r<4;r++)for(let z=-5;z<=5;z+=2)if(!(r<3&&Math.abs(z)<2))add(0,r,z,5);for(const z of[-5,-1,3])add(0,4,z+.5,5,1.6,1.1,1);
  for(const m of[-7.4,7.4]){for(let r=0;r<6;r++)for(const a of[-1.05,1.05])for(const b of[-1.05,1.05])add(a+.2,r,m+b,7,2.1,2.1);this.dach(d*(X+.2),6*1.4,m,2.5,3.6,1.02)}
  for(let r=0;r<8;r++)for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(a||b)add(6+a*2,r,b*2,9);this.dach(d*(X+6),8*1.4,0,4.1,5,1.0,1);
  this.L.sort((a,b)=>b.k-a.k);this.nr=this.L.filter(b=>b.y>1.4).length;this.fort=0;const n=this.L.length;
  const g=legen([teil(kiste(1,1,1),0xffffff,[0,0,0])]);this.S=new Schar(sz,g,n);const c=new T.Color();let i=0;for(const b of this.L)if(!b.g){b.i=i++;this.S.a.setColorAt(b.i,c.set(STEIN[b.f]))}this.tor()}
 dach(x,y,z,r,h,k,fahne){const L=[teil(kegel(r,h,9),TEAM[this.t].f,[0,h/2,0]),teil(zyl(r*1.04,r*1.04,.35,9),TEAM[this.t].d,[0,0,0])];if(fahne)L.push(teil(zyl(.12,.12,3.4,6),0x9b6330,[0,h+1.2,0]),teil(kiste(2.3,1.3,.12),TEAM[this.t].f,[1.2,h+2.2,0]),teil(kiste(2.3,.35,.14),TEAM[this.t].h,[1.2,h+2.2,0]));
  const g=legen(L),G=new T.Group(),a=new T.Mesh(g,A.DING),b=new T.Mesh(g,A.DINGR);a.castShadow=true;G.add(a,b);G.position.set(x,y,z);sz.add(G);this.L.push({g:G,x,y,z,w:r,h:.8,l:r,k:1+k*.2,st:0,r:[0,0,0]})}
 tor(){const L=[teil(kiste(.5,4.2,4.1),0x7a4a26,[0,2.1,0])];for(const z of[-1.3,0,1.300])L.push(teil(kiste(.6,4.2,.12),0x553018,[0,2.1,z]));for(const y of[.9,3.2])L.push(teil(kiste(.66,.3,4.1),0x5a5f6b,[0,y,0]));const g=legen(L);this.T=new T.Group();const a=new T.Mesh(g,A.DING);a.castShadow=true;this.T.add(a,new T.Mesh(g,A.DINGR));this.T.position.set(this.d*(K.TOR+1.2),0,0);sz.add(this.T)}
 // rest 1 = heil, 0 = weg
 stand(rest,z0){const soll=rest<=0?this.L.length:Math.floor((1-rest)*this.nr*.8);let n=0;while(this.fort<soll){this.los(this.L[this.fort++],rest<=0,z0);n++}return n}
 los(b,alles){b.st=1;const k=alles?RD(.8,1.9):RD(.6,1.2);b.vx=-this.d*RD(alles?-7:2,9)*k;b.vy=RD(5,12)*k;b.vz=RD(-7,7)*k+b.z*.3;b.w3=[RD(-6,6),RD(-6,6),RD(-6,6)];if(b.g&&alles)b.vy+=6}
 lauf(dt){let i=0;this.wackel=Math.max(0,(this.wackel||0)-dt*3);const wk=this.wackel*.22;for(const b of this.L){if(b.st===1){b.vy-=26*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;for(let j=0;j<3;j++)b.r[j]+=b.w3[j]*dt;const u=b.h*.45;if(b.y<u&&b.vy<0){b.y=u;if(b.vy<-7){staub(b.x,.3,b.z,.9,2);ton('stein',.3,.75,.13)}b.vy*=-.32;b.vx*=.6;b.vz*=.6;b.w3=b.w3.map(v=>v*.55);if(Math.abs(b.vy)<1.2){b.st=2;b.t=0}}}
   else if(b.st===2){b.t+=dt;if(b.t>2.5&&!this.aus)b.y-=dt*.6}
   const wx=b.st?0:RD(-wk,wk);if(b.g){b.g.position.set(b.x+wx,b.y,b.z);b.g.rotation.set(...b.r);b.g.visible=b.y>-3;continue}
   M.compose(V.set(b.x+wx,b.y,b.z),Q.setFromEuler(E.set(...b.r)),S3.set(b.y<-1.5?0:b.w*.985,b.h*.985,b.l*.985));this.S.setz(M)}this.S.fertig();if(this.aus)this.T.rotation.z=this.d*Math.min(1.5,-this.T.rotation.z*this.d*-1+dt*3);this.T.position.x=this.d*(K.TOR+1.2)+(wk?RD(-wk,wk)*1.5:0)}
 weg(){this.S.weg();for(const b of this.L)if(b.g){sz.remove(b.g);b.g.children[0].geometry.dispose()}sz.remove(this.T)}}

// ---------- Staub, Funken, Pfeile ----------
const wolke=legen([teil(new T.IcosahedronGeometry(1,1),0xf0dcb4,[0,0,0])]),staubS=new Schar(sz,wolke,170,{ohneS:1,ohneE:1}),ST=[];
function staub(x,y,z,g,n=3,v=2){for(let i=0;i<n&&ST.length<170;i++){const a=Z()*7;ST.push({x,y:y+RD(0,.4),z,vx:Math.cos(a)*v*RD(.4,1.2),vy:RD(.6,2)*v*.6,vz:Math.sin(a)*v*RD(.4,1.2),g:g*RD(.6,1.1),t:0,l:RD(.4,.8)})}}
const funkS=new Schar(sz,legen([teil(kiste(.5,.13,.13),0xffd34a,[0,0,0])]),110,{ohneS:1,ohneE:1}),FU=[];
function funken(x,y,z,n){for(let i=0;i<n&&FU.length<110;i++){const a=Z()*7,v=RD(5,13);FU.push({x,y,z,vx:Math.cos(a)*v,vy:RD(2,11),vz:Math.sin(a)*v,t:0,l:RD(.25,.5)})}}
const pfeilG=lv=>legen([teil(zyl(.06,.06,1.7,5),lv>1?0x6a2a10:0x9b6330,[0,0,0],[0,0,-PI/2]),teil(kegel(lv>1?.34:.18,lv>1?.9:.45,6),lv>1?0xff8a1a:0xdfe6ee,[.9,0,0],[0,0,-PI/2]),teil(kiste(.4,.36,.06),lv>1?0xffe05a:0xffffff,[-.75,0,0])]);

// ---------- Kamera ----------
let cw=1,ch=1,basis={d:80,sx:0,sy:0,g:.8,e:.8},wackel=0,nah=0,nahZ=0,fx=0,fz=0,FX=0,FZ=0;
const richt=()=>V.set(-Math.sin(basis.g)*Math.cos(basis.e),Math.sin(basis.e),Math.cos(basis.g)*Math.cos(basis.e));
function masse(){const qu=innerHeight>innerWidth,bs=document.body;cw=qu?innerHeight:innerWidth;ch=qu?innerWidth:innerHeight;bs.classList.toggle('dreh',qu);bs.classList.toggle('flach',ch<352);bs.style.width=cw+'px';bs.style.height=ch+'px';bs.style.transform=qu?`translateX(${ch}px) rotate(90deg)`:'';ren.setPixelRatio(Perf.dpr(2.5));ren.setSize(cw,ch,false);A.uni.uRes.value.set(cw,ch);A.uni.uPx.value=ch<500?1.35:2;basis.g=.2;basis.e=.56;
 // So nah heran, dass beide Tore und der Sammelplatz zwischen Kopf und Knöpfen liegen
 const oben=1-2*(56/ch),unten=-1+2*(Math.min(92,ch*.24)/ch);let lo=20,hi=260;const P=[];for(const s of[-1,1])for(const z of[-5.5,5.5])for(const y of[0,5])P.push([s*(K.TOR+1),y,z]);
 const test=d=>{setz(0,0,d,0,0,0);let x0=9,x1=-9,y0=9,y1=-9;for(const p of P){V.set(...p).project(cam);x0=Math.min(x0,V.x);x1=Math.max(x1,V.x);y0=Math.min(y0,V.y);y1=Math.max(y1,V.y)}return[x0,x1,y0,y1]};
 for(let i=0;i<24;i++){const m=(lo+hi)/2,[x0,x1,y0,y1]=test(m);x1-x0>1.92||y1-y0>oben-unten?lo=m:hi=m}basis.d=hi;const[x0,x1,y0,y1]=test(hi);basis.sx=-(x0+x1)/2;basis.sy=(oben+unten)/2-(y0+y1)/2}
function setz(x,z,d,sx,sy,w){cam.aspect=cw/ch;cam.near=d*.25;cam.far=d+240;const r=richt(),wx=w?RD(-w,w):0,wy=w?RD(-w,w):0;cam.position.set(x+r.x*d+wx,r.y*d+wy,z+r.z*d);cam.lookAt(x+wx,wy,z);cam.updateProjectionMatrix();cam.projectionMatrix.elements[8]-=sx;cam.projectionMatrix.elements[9]-=sy;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();cam.updateMatrixWorld()}
function kamera(dt){nah+=(nahZ-nah)*Math.min(1,dt*(nahZ>nah?7:3.2));fx+=(FX-fx)*Math.min(1,dt*8);fz+=(FZ-fz)*Math.min(1,dt*8);wackel*=Math.exp(-dt*7);const n=nah;setz(fx*n,fz*n,basis.d*(1-n*.5),basis.sx*(1-n),basis.sy*(1-n*.7),ruhig?0:wackel)}
const pr=(x,y,z)=>{V.set(x,y,z).project(cam);return[(V.x+1)/2*cw,(1-V.y)/2*ch]};

// ---------- Bildchen für Knöpfe: dieselben Figuren, unten liegt, wen sie schlagen ----------
const bilder={};
function bild(a,t,lv,opfer){const key=[a,t,lv,opfer].join();if(bilder[key])return bilder[key];const b=new T.Scene(),c=new T.PerspectiveCamera(22,1,1,60),l=so.clone();l.castShadow=false;l.position.set(-6,12,14);b.add(new T.HemisphereLight(0xe4efff,0xa3a29a,1.7),l);
 const f=new Schar(b,A.figur(a,t,lv),1,{fig:1});M.makeRotationY(t?PI+.62:-.62).setPosition(0,opfer?.75:0,0);f.setz(M,.9,a===1?.55:.35,0,a===1?.6:.42);f.fertig();
 if(opfer){const g=new Schar(b,A.figur(K.schlaegt(a),1-t,1),1,{fig:1});M.compose(V.set(a===1?1.5:1.7,.45,1.3),Q.setFromEuler(E.set(-PI/2+.25,.15,.2)),S3.setScalar(.68));g.setz(M,1,.7,0,.2);g.fertig()}
 const y=a===1?2.55:1.95,w=a===1?17.5:14;c.position.set(0,y+3.4,w);c.lookAt(0,y,0);const pw=A.uni.uRes.value.clone(),px=A.uni.uPx.value;ren.setPixelRatio(1);ren.setSize(384,384,false);A.uni.uRes.value.set(384,384);A.uni.uPx.value=4;ren.setClearColor(0,0);ren.render(b,c);const u=ren.domElement.toDataURL();A.uni.uRes.value.copy(pw);A.uni.uPx.value=px;masse();return bilder[key]=u}

// ---------- Schlacht ----------
let g=null,burg=[],F={},pf=[],leichen=[],zeit=1,zeitZ=1,starr=0,lupe=0,acc=0,ph='start',phT=0,kinoP=-9,echt=0,jubel=-1,hinweis=0,totR=[];
const tr=[...document.querySelectorAll('.tr')],kommt=$('kommt'),vr=$('gold');for(let i=0;i<K.VOLL;i++)vr.append(document.createElement('i'));
function neu(){for(const b of burg)b.weg();burg=[new Burg(0),new Burg(1)];for(const k in F)F[k].weg();F={};pf.forEach(p=>p.weg());leichen=[];g=new K.Spiel(s.nr,s.lv,ev);if(s.pech){g.S={...g.S,r:g.S.r*Math.pow(.92,Math.min(4,s.pech))};g.burg[0].max=g.burg[0].hp+=5*Math.min(4,s.pech)}
 for(const t of[0,1])for(const a of[0,1,2])F[t+''+a]=new Schar(sz,A.figur(a,t,g.lv[t][a]),80,{fig:1});pf=[0,1].map(t=>new Schar(sz,pfeilG(g.lv[t][2]),60,{ohneE:1}));
 tr.forEach((b,a)=>b.firstChild.src=bild(a,0,s.lv[a],1));hinweis=s.nr===1?99:s.nr===2||s.pech?3:0;zeit=zeitZ=1;lupe=starr=acc=0;jubel=-1;nahZ=0;phT=0;balken();document.body.classList.remove('kino')}
function balken(){[...document.querySelectorAll('.bk')].forEach((b,i)=>{const q=Math.max(0,g.burg[i].hp/g.burg[i].max);for(const e of b.children)e.style.transform=`scaleX(${q})`})}
const v=u=>u.v||(u.v={x:u.x,z:u.z,ph:Z()*6,rot:u.ri>0?-.3:PI+.3,low:0,t:0,hop:0,g:0,wt:Z()*.12});
function ev(e,o){
 if(e==='neu'){v(o);staub(o.x,.2,o.z,.45,2,1.3);if(!o.s){if(o.a===1){ton('schritt',.5,.72,.05);ton('schritt',.35,.85,.05,.09)}else ton('schritt',.6,1.15,.05);brumm(8)}else ton('schritt',.13,.8,.12)}
 else if(e==='kommt'){kommt.firstChild.src=bild(o.a,1,g.lv[1][o.a],0);kommt.hidden=false;kommt.classList.remove('an');void kommt.offsetWidth;kommt.classList.add('an');kommt.bis=1e9;trommel(.4,1.36,.1);if(hinweis>0){hinweis--;hopp(K.gegen(o.a))}}
 else if(e==='los'){if(o.s){kommt.bis=echt+.9;}else{trommel(.9,1.7,.1);trommel(.75,1.9,.1,.16);if(o.n>5)trommel(1,1.53,.1,.32);wackel=Math.max(wackel,.1+o.n*.015);brumm(20)}for(const u of g.U)if(u.s===o.s&&u.a===o.a&&Math.abs(u.x)>10)staub(u.x,.2,u.z,.5,2,2)}
 else if(e==='schuss'){o.v.kick=1;ton('pfeil',.2,1,.14)}
 else if(e==='treff'){o.u.v&&(o.u.v.hit=1);if(o.von.a!==2)ton('hieb',.34,1,.13);else ton('steckt',.3,1.1,.12);if(Z()<.5)funken(o.u.x,2.4,o.u.z,2)}
 else if(e==='tot'){const u=o.u,r=o.von.s?-1:1,w=v(u),k=o.wucht;leichen.push({s:u.s,a:u.a,x:u.x,y:.3,z:u.z,vx:r*RD(4,10)*k,vy:RD(8,15)*k*(u.a===1?.75:1),vz:RD(-6,6)*k,rot:w.rot,r:0,q:0,wr:RD(5,11)*-r*(w.rot>1?-1:1),wq:RD(-4,4),t:0,ph:w.ph});if(leichen.length>70)leichen.shift();
  ton('fall',.5,1,.14);staub(u.x,.6,u.z,.7,3,2.6);funken(u.x,2.5,u.z,4);wackel=Math.max(wackel,.16);totR.push(echt);totR=totR.filter(t=>echt-t<.45);if(totR.length===4){rumms(.9,70,.7);wackel=.5;starr=Math.max(starr,.05)}}
 else if(e==='gold'){const p=pr(o.x,2.5,o.z),f=$('fuss'),m=document.createElement('i');m.className='mu flug';document.body.append(m);const zx=f.offsetLeft+vr.offsetLeft+vr.offsetWidth*Math.min(.95,g.gold/K.VOLL)-10,zy=f.offsetTop+vr.offsetTop+4,w=()=>{m.remove();ton('muenze',.16,1.12,.12)};if(m.animate)m.animate([{transform:`translate(${p[0]}px,${p[1]}px) scale(.4)`},{transform:`translate(${p[0]}px,${p[1]-46}px) scale(1.5)`,offset:.35,easing:'ease-in'},{transform:`translate(${zx}px,${zy}px)`}],{duration:620}).onfinish=w;else w()}
 else if(e==='prall'){rumms(1,62,.9);ton('gepolter',.9,1,.3);funken(o.x,2.5,o.z,26);staub(o.x,.5,o.z,1.2,10,5);starr=.09;wackel=.65;brumm([30,20,50]);
  // Große Treffer in Zeitlupe, aber nicht dauernd, sonst nervt es
  if(!ruhig&&!o.s&&o.n>=5&&o.g>=4&&echt-kinoP>11){kinoP=echt;lupe=1.15;FX=o.x;FZ=0;fx=o.x;fz=0;nahZ=.72}}
 else if(e==='tor'){const b=burg[o.s];b.stand(o.rest);b.wackel=1;staub(b.d*K.TOR,1.5,o.u.z*.5,1.3,5,4);ton('bruch',.6,o.s?.8:.65,.12);rumms(.8,o.s?60:48,.6);wackel=Math.max(wackel,.38);brumm(o.s?15:[25,25,25]);balken();if(!o.s)blitz('#e0402c',.22)}
 else if(e==='ende'){ph='fall';phT=0;const b=burg[1-o.s];b.aus=1;FX=fx=b.d*(K.TOR-2);FZ=fz=0;nahZ=.42;lupe=2.1;starr=.16;wackel=1.3;blitz('#fff',.8);jubel=o.s;rumms(1,42,2);ton('bruch',1,.6,0);ton('gepolter',1,.7,0);setTimeout(()=>{ton('bruch',1,.5,0);zul.r=0;rumms(1,38,1.8)},380);brumm([60,40,120]);for(let i=0;i<16;i++)staub(b.d*RD(K.TOR,K.TOR+9),RD(1,8),RD(-8,8),1.5,2,7);funken(b.d*K.TOR,5,0,50);document.body.classList.add('kino');loslassen();kommt.hidden=true;hopp(-1)}}
function blitz(f,a){const b=$('blitz');b.style.background=f;if(b.animate&&!ruhig)b.animate([{opacity:a},{opacity:0}],{duration:320,easing:'ease-out'})}
function leer(){vr.classList.remove('leer');void vr.offsetWidth;vr.classList.add('leer');ton('nein',.5)}
const hopp=a=>tr.forEach((b,i)=>b.classList.toggle('hopp',i===a));

// ---------- Bedienung: halten sammelt, loslassen stürmt ----------
let finger=null;
function druck(a,id){if(ph!=='kampf'||finger)return;if(g.gold<K.PREIS[a]){leer();return}finger={a,id};g.halte(0,a);tr[a].classList.add('an');hopp(-1);auspacken();brumm(12)}
function loslassen(){if(!finger)return;tr[finger.a].classList.remove('an');finger=null;if(g)g.los(0)}
tr.forEach((b,a)=>{b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}druck(a,e.pointerId)});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,e=>{if(finger&&finger.id===e.pointerId)loslassen()})});
addEventListener('keydown',e=>{const a='123'.indexOf(e.key);if(a>=0&&!e.repeat)druck(a,'k'+a)});addEventListener('keyup',e=>{const a='123'.indexOf(e.key);if(finger&&finger.id==='k'+a)loslassen()});addEventListener('blur',loslassen);document.addEventListener('visibilitychange',()=>{if(document.hidden)loslassen()});

function schluss(){ph='blatt';const sieg=g.sieger===0,e=$('ende'),h=e.querySelector('h1'),k=$('karten'),w=$('weiter');h.textContent=sieg?'Sieg!':'Knapp!';h.className='auf';k.replaceChildren();const nr=s.nr;
 if(sieg){Sound.play('win');const lv=s.lv.slice(),wahl=[0,1,2].filter(a=>lv[a]<3);s.nr++;s.pech=0;store();
  const weiter=()=>{e.hidden=true;start()};if(!wahl.length){w.hidden=false;w.textContent='Weiter';w.onclick=weiter}
  else{w.hidden=true;for(const a of wahl){const b=document.createElement('button');b.className='ka';b.innerHTML=`<svg viewBox="0 0 24 24"><path d="M12 2L22 13H16V22H8V13H2Z" fill="#6cc644" stroke="#2a1826" stroke-width="2" stroke-linejoin="round"/></svg><img alt=""><b>${['Speere','Reiter','Bogen'][a]}</b>`;b.querySelector('img').src=bild(a,0,lv[a]+1,0);b.onclick=()=>{if(s.nr!==nr+1||s.lv[a]!==lv[a])return;s.lv[a]++;store();ton('hieb',.7);ton('muenze',.4,1,0,.08);weiter()};k.append(b)}}}
 else{s.pech++;store();Sound.play('lose');w.hidden=false;w.textContent='Nochmal';w.onclick=()=>{e.hidden=true;start()}}e.hidden=false}
function start(){neu();ph='kampf';$('fuss').hidden=$('balken').hidden=false;$('luecke').hidden=true}

// ---------- Bild für Bild ----------
const PW=[1.05,.62,1.1];
function figuren(dt,al){for(const u of g.U){const w=v(u);w.t+=dt;const x=mix(w.px??u.x,u.x,al),z=mix(w.pz??u.z,u.z,al),geht=u.lauf>0&&!u.sam&&Math.hypot(u.x-(w.px??u.x),u.z-(w.pz??u.z))>.02;
  w.g+=((geht?1:0)-w.g)*Math.min(1,dt*10);w.ph+=dt*(u.a===1?13:11)*(w.g*.9+.1);const zr=u.ri>0?-.3:PI+.3;w.rot+=(zr-w.rot)*Math.min(1,dt*9);const kampf=g.t-u.hieb<1.2||u.a!==2&&w.g>.5;w.low+=((kampf?1:0)-w.low)*Math.min(1,dt*7);
  const h=(g.t-u.hieb),hi=h<.3?Math.sin(h/.3*PI):0;w.hit=Math.max(0,(w.hit||0)-dt*6);const auf=w.t<.28?kl(1-Math.pow(1-w.t/.28,3)*1)*(1+.25*Math.sin(w.t/.28*PI)):1,jb=jubel===u.s?Math.abs(Math.sin(echt*7+w.wt*40))*1.3:0;
  const y=(w.t<.28?Math.sin(w.t/.28*PI)*1.1:0)+Math.abs(Math.sin(w.ph))*.22*w.g+jb+(u.sam?Math.max(0,Math.sin(echt*9+w.wt*50))*.12:0),lean=-.13*w.g-hi*.12+w.hit*.25;
  M.compose(V.set(x,y,z),Q.setFromEuler(E.set(0,w.rot,lean,'YXZ')),S3.set(GR*auf*(1+w.hit*.12),GR*auf*(1-w.hit*.16),GR*auf*(1+w.hit*.12)));F[u.s+''+u.a].setz(M,w.ph,w.g*(u.a===1?.9:1),hi,jubel===u.s?0:w.low)}
 for(let i=leichen.length;i--;){const l=leichen[i];l.t+=dt;if(!l.liegt){l.vy-=30*dt;l.x+=l.vx*dt;l.y+=l.vy*dt;l.z+=l.vz*dt;l.r+=l.wr*dt;l.q+=l.wq*dt;if(l.y<.35&&l.vy<0){l.y=.35;if(l.vy<-9){l.vy*=-.35;l.vx*=.55;l.vz*=.55;l.wr*=.5;staub(l.x,.2,l.z,.5,2,1.6);ton('steckt',.35,.85,.12)}else{l.liegt=l.t;l.r=(Math.round(l.r/PI-.5)+.5)*PI}}}
  const z=l.liegt?l.t-l.liegt:0;if(z>2.2){leichen.splice(i,1);continue}const k=GR*(z>1.7?1-(z-1.7)/.5:1);M.compose(V.set(l.x,l.y+(l.liegt?.35:0),l.z),Q.setFromEuler(E.set(l.q*(l.liegt?0:1),l.rot,l.r,'YXZ')),S3.setScalar(Math.max(.001,k)));F[l.s+''+l.a].setz(M,l.ph+l.t*16,l.liegt?0:1,0,.4)}
 for(const k in F)F[k].fertig();
 for(const p of g.P){const q=kl((p.t+al*K.DT)/p.l),bo=1.2+p.l*4.2,x=mix(p.x,p.u.x,q),z=mix(p.z,p.u.z,q),y=2.3+Math.sin(q*PI)*bo-q*.6,dx=p.u.x-p.x,dz=p.u.z-p.z,st=Math.atan2(Math.cos(q*PI)*PI*bo,Math.hypot(dx,dz)||1);M.compose(V.set(x,y,z),Q.setFromEuler(E.set(0,Math.atan2(-dz,dx),st,'YXZ')),S3.setScalar(1.35));pf[p.v.s].setz(M)}pf.forEach(p=>p.fertig())}
function teilchen(dt){for(let i=ST.length;i--;){const p=ST[i];p.t+=dt;if(p.t>=p.l){ST[i]=ST[ST.length-1];ST.pop();continue}const q=p.t/p.l;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vx*=.95;p.vz*=.95;const k=p.g*Math.sin(Math.sqrt(q)*PI);M.makeScale(k,k,k).setPosition(p.x,p.y,p.z);staubS.setz(M)}staubS.fertig();
 for(let i=FU.length;i--;){const p=FU[i];p.t+=dt;if(p.t>=p.l){FU[i]=FU[FU.length-1];FU.pop();continue}p.vy-=24*dt;p.x+=p.vx*dt;p.y=Math.max(.1,p.y+p.vy*dt);p.z+=p.vz*dt;M.compose(V.set(p.x,p.y,p.z),Q.setFromEuler(E.set(0,Math.atan2(-p.vz,p.vx),Math.atan2(p.vy,Math.hypot(p.vx,p.vz)))),S3.setScalar(1.3*(1-p.t/p.l)));funkS.setz(M)}funkS.fertig()}
let hufT=0;
function schritt(dr){echt+=dr;starr=Math.max(0,starr-dr);if(lupe>0){lupe-=dr;if(lupe<=0&&ph!=='fall')nahZ=0}zeitZ=lupe>0?.2:1;zeit+=(zeitZ-zeit)*Math.min(1,dr*(zeitZ<zeit?22:5));tempo=zeit;const dt=starr>0?0:dr*zeit;
 if(ph!=='start'&&ph!=='blatt'||ph==='blatt'){if(dt){acc+=dt;while(acc>=K.DT){acc-=K.DT;for(const u of g.U){const w=v(u);w.px=u.x;w.pz=u.z}g.schritt()}}}
 for(const b of burg)b.lauf(dt);figuren(dt,acc/K.DT);teilchen(dt);
 if(ph==='kampf'){// Hufe und Schritte
  hufT-=dt;if(hufT<0){hufT=.42;const r=g.U.some(u=>u.a===1&&u.lauf>.2&&!u.sam);if(r)for(const z of[0,.1,.2])ton('schritt',z?.16:.24,.6,0,z+.001)}
  const n=Math.floor(g.gold+1e-6);if(vr.n!==n){vr.n=n;[...vr.children].forEach((e,i)=>e.className=i<n?'da':'');tr.forEach((b,a)=>b.classList.toggle('arm',n<K.PREIS[a]&&!(finger&&finger.a===a)))}
  if(finger&&!finger.leer&&n<K.PREIS[finger.a]){finger.leer=1;leer()}
  if(!kommt.hidden){if(echt>kommt.bis)kommt.hidden=true;else{const p=pr(K.PLATZ-1,5.6,0);kommt.style.transform=`translate(${kl(p[0],54,cw-70)}px,${Math.max(p[1],150)}px)`}}}
 if(ph==='fall'){phT+=dr;if(phT>1.9)nahZ=.12;if(phT>3.3)schluss()}
 kamera(dr);ren.render(sz,cam)}
let vor=0;function bildlauf(z){requestAnimationFrame(bildlauf);const d=Math.min(.05,(z-vor)/1e3||0);vor=z;if(document.hidden||window.__halt)return;schritt(d)}
const zurueck=()=>{store();if(parent!==window)parent.postMessage('spielkiste:home','*');else location.href='../index.html'};
$('back').onclick=zurueck;if(window.Zurueck)Zurueck.an({tiefe:()=>1,schritt:zurueck});Sound.button($('snd'));document.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('resize',masse);masse();neu();
// Startbild: zwei Trupps rennen schon aufeinander zu
for(const[t,a]of[[0,1],[1,2]]){g.sam[t].a=a;g.sam[t].nx=0;for(let i=0;i<(a===1?6:8);i++)g.stell(t,a);g.sam[t].a=-1;g.sam[t].n=0}g.ki.t=1e9;
$('los').onclick=()=>{$('start').remove();auspacken();start();setTimeout(()=>{trommel(.9,1.7,0);trommel(.8,1.9,0,.2)},250)};
requestAnimationFrame(bildlauf);setTimeout(()=>$('lade').remove(),200);
window.__arm={s,schritt,ev,start,neu,druck,loslassen,ren,get g(){return g},get lupe(){return lupe},get ph(){return ph},burg:()=>burg};
})();
