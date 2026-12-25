// Zwei Burgen: Bild, Klang, Bedienung. Gerechnet wird in armeen-kern.js, die Figuren stehen in armeen-modelle.js.
(function(){
'use strict';
const T=THREE,K=ArmeenKern,A=ArmeenModelle,{Schar,teil,legen,kugel,zyl,kiste,kegel,TEAM}=A,PI=Math.PI,Z=Math.random,$=i=>document.getElementById(i),RD=(a,b)=>a+Z()*(b-a),kl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k;
const ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches,GR=1.42;// GR: Figuren größer als gerechnet, damit man sie am Handy erkennt
// Spielstand je Profil. Der Stand aus der Probezeit (ohne Profil) geht einmal an das Profil, das zuerst spielt
const ICH=(localStorage.getItem('spielkiste.profile')||'').replace(/"/g,''),ALT='spielkiste.armeen',SP=ALT+'.'+ICH;let s=null;try{s=JSON.parse(localStorage.getItem(SP));if(!s){const a=JSON.parse(localStorage.getItem(ALT));if(a&&a.v===1&&!a.weg){s={...a,nr:Math.min(a.nr,13)};localStorage.setItem(SP,JSON.stringify(s));localStorage.setItem(ALT,JSON.stringify({...a,weg:1}))}}}catch(e){}if(!s||s.v!==1)s={v:1,nr:1,lv:[1,1,1],pech:0};
s.kr??=0;s.fo??=[1,1,1];s.lehre??=0;s.ges??=0;s.letzt??=-1;/* kr Juwelen, ges alle je verdienten, fo Forschung für Türme, Schatz, Burg; lv die drei Truppen; stars Sterne je Schlacht; letzt = Truppe, an der es zuletzt lag */if(!s.stars){s.stars={};for(let i=1;i<s.nr;i++)s.stars[i]=1}
// level und max für die Startseite, best entscheidet beim Abgleich zweier Geräte, welcher Stand weiter ist
const store=()=>{s.level=s.max=s.nr;s.best=s.nr*1e4+s.ges;try{localStorage.setItem(SP,JSON.stringify(s))}catch(e){}if(parent!==window)parent.postMessage({t:'spielkiste:save',game:'armeen',save:{...s},score:s.nr-1},'*')};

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
const hemi=new T.HemisphereLight(0xe4efff,0x93a27a,1.55),so=new T.DirectionalLight(0xfff0cf,2.3);so.position.set(-26,44,20);so.castShadow=true;so.shadow.mapSize.set(2048,2048);so.shadow.bias=-.0015;so.shadow.normalBias=.06;{const c=so.shadow.camera;c.left=-46;c.right=46;c.top=36;c.bottom=-36;c.near=5;c.far=110}sz.add(hemi,so);
// Landschaft: Boden und Bewuchs werden für jede Karte neu gemalt, der Weg folgt der Karte
const WELT={
 wiese:{h:0x9ad4f2,b:['#7cc04a','#70b441','#8acb55'],r:'#5f9c38',w:['#d9b272','#cda362','#e4c388'],halm:'#4f8d30'},
 herbst:{h:0xf4d9a8,b:['#b9ab4c','#ab9a40','#c9b85c'],r:'#8c7a30',w:['#d2a468','#c39257','#e0b981'],halm:'#a8622a'},
 winter:{h:0xc2dcf0,b:['#e8f0f8','#d8e4f0','#f8fbff'],r:'#b4c6d8',w:['#c3ab8e','#b39a7d','#d6c2a8'],halm:'#a9bccd'},
 wueste:{h:0xf7dcae,b:['#efcb88','#e5bd76','#f7d99c'],r:'#a56c35',w:['#c98c4e','#c08549','#dcaa70'],halm:'#a58a3c'},
 vulkan:{h:0xd98a6a,b:['#6b5a66','#5f4f5c','#786672'],r:'#3b2c38',w:['#c9a58c','#b8937b','#d8b8a0'],halm:'#3f313c',lava:1}};
const G=2048,P=G/110,bc=document.createElement('canvas');bc.width=bc.height=G;const bt=new T.CanvasTexture(bc);bt.colorSpace=T.SRGBColorSpace;bt.anisotropy=8;
const boden=new T.Mesh(new T.PlaneGeometry(110,110).rotateX(-PI/2),new T.MeshLambertMaterial({map:bt})),fern=new T.Mesh(new T.CircleGeometry(300,40).rotateX(-PI/2),new T.MeshLambertMaterial());boden.receiveShadow=true;fern.position.y=-.1;sz.add(boden,fern);
const laub=(a,b)=>()=>legen([teil(zyl(.35,.5,1.8,7),0x7a4a26,[0,.9,0]),teil(kugel(1.7,9,7),a,[0,3.1,0],null,[1,1.05,1]),teil(kugel(1.2,9,7),b,[-.5,4.3,.3])]),nadel=(a,b,c)=>()=>legen([teil(zyl(.3,.4,1.2,6),0x7a4a26,[0,.6,0]),teil(kegel(1.8,2.6,8),a,[0,2.2,0]),teil(kegel(1.35,2.3,8),b,[0,3.7,0]),teil(kegel(.85,1.8,8),c,[0,5.1,0])]);
const fels=(a,b)=>()=>legen([teil(new T.IcosahedronGeometry(1,0),a,[0,.4,0],null,[1.2,.8,1]),teil(new T.IcosahedronGeometry(.6,0),b,[1,.25,.5])]);
const kaktus=()=>legen([teil(new T.CapsuleGeometry(.5,2.8,3,8),0x4f9a56,[0,1.7,0]),...[-1,1].flatMap(d=>[teil(new T.CapsuleGeometry(.28,.7,3,7),0x4f9a56,[d*.75,1.5+d*.3,0],[0,0,PI/2]),teil(new T.CapsuleGeometry(.28,.8,3,7),0x62ad66,[d*1.15,2.1+d*.3,0])]),teil(kugel(.24),0xff6f91,[0,3.7,0])]);
// Vulkanland: verkohlte Bäume und kleine Feuerberge
const kohle=()=>legen([teil(zyl(.22,.42,3.6,6),0x3a2b33,[0,1.8,0]),teil(zyl(.1,.2,1.9,5),0x3a2b33,[.7,2.900,0],[0,0,-.9]),teil(zyl(.09,.18,1.6,5),0x46353f,[-.55,2.4,.1],[0,0,.85]),teil(zyl(.07,.14,1.3,5),0x46353f,[.1,3.9,.3],[.5,0,.1])]),krater=()=>legen([teil(zyl(.75,2.1,2.700,9),0x54434f,[0,1.35,0]),teil(zyl(.6,.6,.12,9),0xffb02e,[0,2.720,0]),teil(kegel(.3,1.1,6),0xff7a1a,[.62,2.050,.5],[2.700,0,-.5]),teil(kegel(.24,1.5,6),0xff9a2a,[-.7,1.8,.66],[2.700,0,.45])]);
const palme=()=>{const L=[];for(let i=0;i<5;i++)L.push(teil(zyl(.24-.02*i,.32-.02*i,1,7),i%2?0xa8743e:0x966434,[i*i*.05,.5+i*.92,0],[0,0,-.1*i]));for(let i=0;i<7;i++){const a=i/7*PI*2;L.push(teil(kugel(1,8,5),i%2?0x5da544:0x74b84f,[.9+Math.cos(a)*1.25,4.9,Math.sin(a)*1.25],[0,-a,-.42],[1.45,.14,.42]))}return legen(L)};
const WUCHS={wiese:[laub(0x3f9a3c,0x58b548),nadel(0x2e7d46,0x3a9150,0x4aa55c),fels(0xa9aeb8,0xbfc4cc)],herbst:[laub(0xd9702a,0xf0963a),laub(0xb8402c,0xd95c36),fels(0xa79f94,0xc0b8aa)],winter:[nadel(0x3c7a68,0x7fae9f,0xf4faff),nadel(0x2f6a5c,0xdfecf4,0xffffff),fels(0xb9c4d2,0xffffff)],wueste:[kaktus,palme,fels(0xc07a4c,0xd9966a)],vulkan:[kohle,krater,fels(0x4a3b48,0x5d4c5a)]};
let wuchs=[],gemalt='';
function landschaft(){const k=g.karte;if(gemalt===k.name)return;gemalt=k.name;const w=WELT[k.welt],x=bc.getContext('2d'),X=v=>(v+55)*P;sz.background.set(w.h);sz.fog.color.set(w.h);document.body.style.background='#'+sz.background.getHexString();document.documentElement.style.background=w.b[0];fern.material.color.set(w.b[0]);
 const fl=(f,a,b,r,n)=>{x.fillStyle=f;x.beginPath();for(let i=0;i<=n;i++){const c=i/n*2*PI,q=r*RD(.75,1.2);x.lineTo(X(a+Math.cos(c)*q*1.4),X(b+Math.sin(c)*q))}x.fill()};
 x.fillStyle=w.b[0];x.fillRect(0,0,G,G);for(let i=0;i<70;i++)fl(w.b[1+i%2],RD(-55,55),RD(-55,55),RD(2,6),11);
 const L=[];for(let i=-g.TOR-5;i<=g.TOR+5;i+=.5)L.push(g.weg.ort(i));const zug=(b,f,z)=>{x.strokeStyle=f;x.lineWidth=b*2*P;x.lineJoin=x.lineCap='round';x.beginPath();for(const p of L)x.lineTo(X(p[0]),X(p[1]));x.stroke();L.forEach((p,i)=>{if(i%4===0)for(const s of[-1,1])fl(f,p[0]-p[3]*s*(b-.6),p[1]+p[2]*s*(b-.6),RD(.7,1.1)*z,8)})};
 zug(4.75,w.r,1.35);zug(4.55,w.w[0],1);for(let i=0;i<60;i++){const p=g.weg.ort(RD(-g.TOR,g.TOR),RD(-3.6,3.6));fl(w.w[i%3?1:2],p[0],p[1],RD(.4,1.2),8)}
 const S=[];for(let i=-g.TOR-11;i<=g.TOR+11;i++){const p=g.weg.ort(i);S.push([p[0],p[1],Math.abs(i)>g.TOR?i<0?10.5:7+g.gr*3.5:6])}const BP=[...g.plaetze,...g.gplaetze].map(q=>g.weg.ort(q.x,q.z));for(const p of BP)S.push([p[0],p[1],3.6]);
 const weit=(a,b,d)=>S.every(p=>Math.hypot(p[0]-a,p[1]-b)>p[2]+d);
 if(w.lava)for(let i=0;i<26;i++){const a=RD(-52,52),b=RD(-46,40);if(!weit(a,b,1.6))continue;const r=RD(1,2.6);fl('#3b2c38',a,b,r*1.35,11);fl('#ff7a1a',a,b,r,11);fl('#ffc23a',a,b,r*.55,9)}
 for(const p of BP){fl(w.r,p[0],p[1],2.9,12);fl(w.w[0],p[0],p[1],2.6,12)}
 for(let i=0;i<150;i++){const a=RD(-50,50),b=RD(-50,50);if(!weit(a,b,0))continue;x.strokeStyle=w.halm;x.lineWidth=3;x.beginPath();for(const d of[-.3,0,.3]){x.moveTo(X(a+d),X(b));x.lineTo(X(a+d*1.7),X(b-.6))}x.stroke()}bt.needsUpdate=true;
 // Bäume nie dort, wo sie Weg, Burgen oder Bauplätze verdecken; vorn unten bleibt frei für die Knöpfe
 wuchs.forEach(s=>s.weg());const W3=[[],[],[]];for(let i=0;i<260;i++){const a=RD(-54,54),b=RD(-52,34);if(!weit(a,b,.6)||S.some(p=>Math.abs(p[0]-a)<p[2]&&b>p[1]&&b-p[1]<p[2]+6.5)||b>12&&Math.abs(a)<46||b>0&&a>4&&a<46)continue;W3[Z()<.5?0:1].push([a,b,RD(.8,1.35)])}
 for(let i=0;i<60&&W3[2].length<16;i++){const a=RD(-26,26),b=RD(-17,17);if(weit(a,b,-.2))W3[2].push([a,b,RD(.4,.9)])}
 wuchs=WUCHS[k.welt].map((f,i)=>{const s=new Schar(sz,f(),Math.max(1,W3[i].length));for(const[a,b,q]of W3[i]){M.makeRotationY(a*3).scale(S3.set(q,q,q)).setPosition(a,0,b);s.setz(M)}s.fertig();return s})}

// ---------- Burgen aus einzelnen Steinen, die von oben herausbrechen ----------
const V=new T.Vector3(),Q=new T.Quaternion(),E=new T.Euler(),S3=new T.Vector3(),M=new T.Matrix4(),STEIN=[0xe9d9b6,0xdcc79c,0xf3e6c8];
class Burg{
 constructor(t,gr){this.t=t;/* gr 1 bis 3: höhere Mauern, mehr Türme */const d=t?1:-1,o=g.weg.ort(d*g.TOR);this.d=d;this.ex=Math.abs(o[0]);this.cz=o[1];this.L=[];const cz=o[1],X=this.ex+1.4,add=(x,r,z,rows,w=2,l=2,h=1.4,art=0)=>this.L.push({x:d*(X+x),y:(r+.5)*h,z:z+cz,w,h:h,l,k:(r+1)/rows+Z()*.6/rows,art,st:0,r:[0,0,0],f:Z()*3|0});
  const wh=3+gr;for(let r=0;r<wh;r++)for(let z=-5;z<=5;z+=2)if(!(r<3&&Math.abs(z)<2))add(0,r,z,wh+1);for(const z of[-5,-1,3])add(0,wh*1.4,z+.5,wh+1,1.6,1.1,1);
  const turm=(a0,m,n,k=1)=>{for(let r=0;r<n;r++)for(const a of[-1.05,1.05])for(const b of[-1.05,1.05])add(a+a0,r,m+b,n+1,2.1,2.1);this.dach(d*(X+a0),n*1.4,m+cz,2.5*k,3.6*k,1.02)};
  if(gr>1)for(const m of[-7.4,7.4])turm(7,m,6+gr);if(gr>2)for(const v of[-1,1]){for(let r=0;r<4;r++)for(const z of[9.6,11.6])add(1.2,r,v*z,5);turm(1.2,v*14,7)}
  for(const m of[-7.4,7.4])turm(.2,m,5+gr);const kh=6+gr*2;
  for(let r=0;r<kh;r++)for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(a||b)add(6+a*2,r,b*2,kh+1);this.dach(d*(X+6),kh*1.4,cz,4.1,5,1.0,1);
  this.L.sort((a,b)=>b.k-a.k);this.nr=this.L.filter(b=>b.y>1.4).length;this.fort=0;const n=this.L.length;
  const ge=legen([teil(kiste(1,1,1),0xffffff,[0,0,0])]);this.S=new Schar(sz,ge,n);const c=new T.Color();let i=0;for(const b of this.L)if(!b.g){b.i=i++;this.S.a.setColorAt(b.i,c.set(STEIN[b.f]))}this.tor()}
 dach(x,y,z,r,h,k,fahne){const L=[teil(kegel(r,h,9),TEAM[this.t].f,[0,h/2,0]),teil(zyl(r*1.04,r*1.04,.35,9),TEAM[this.t].d,[0,0,0])];if(fahne)L.push(teil(zyl(.12,.12,3.4,6),0x9b6330,[0,h+1.2,0]),teil(kiste(2.3,1.3,.12),TEAM[this.t].f,[1.2,h+2.2,0]),teil(kiste(2.3,.35,.14),TEAM[this.t].h,[1.2,h+2.2,0]));
  const g=legen(L),G=new T.Group(),a=new T.Mesh(g,A.DING),b=new T.Mesh(g,A.DINGR);a.castShadow=true;G.add(a,b);G.position.set(x,y,z);sz.add(G);this.L.push({g:G,x,y,z,w:r,h:.8,l:r,k:1+k*.2,st:0,r:[0,0,0]})}
 tor(){const L=[teil(kiste(.5,4.2,4.1),0x7a4a26,[0,2.1,0])];for(const z of[-1.3,0,1.300])L.push(teil(kiste(.6,4.2,.12),0x553018,[0,2.1,z]));for(const y of[.9,3.2])L.push(teil(kiste(.66,.3,4.1),0x5a5f6b,[0,y,0]));const g=legen(L);this.T=new T.Group();const a=new T.Mesh(g,A.DING);a.castShadow=true;this.T.add(a,new T.Mesh(g,A.DINGR));this.T.position.set(this.d*(this.ex+1.2),0,this.cz);sz.add(this.T)}
 // rest 1 = heil, 0 = weg
 stand(rest,z0){const soll=rest<=0?this.L.length:Math.floor((1-rest)*this.nr*.8);let n=0;while(this.fort<soll){this.los(this.L[this.fort++],rest<=0,z0);n++}return n}
 los(b,alles){b.st=1;const k=alles?RD(.8,1.9):RD(.6,1.2);b.vx=-this.d*RD(alles?-7:2,9)*k;b.vy=RD(5,12)*k;b.vz=RD(-7,7)*k+(b.z-this.cz)*.3;b.w3=[RD(-6,6),RD(-6,6),RD(-6,6)];if(b.g&&alles)b.vy+=6}
 lauf(dt){let i=0;this.wackel=Math.max(0,(this.wackel||0)-dt*3);const wk=this.wackel*.22;for(const b of this.L){if(b.st===1){b.vy-=26*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;for(let j=0;j<3;j++)b.r[j]+=b.w3[j]*dt;const u=b.h*.45;if(b.y<u&&b.vy<0){b.y=u;if(b.vy<-7){staub(b.x,.3,b.z,.9,2);ton('stein',.3,.75,.13)}b.vy*=-.32;b.vx*=.6;b.vz*=.6;b.w3=b.w3.map(v=>v*.55);if(Math.abs(b.vy)<1.2){b.st=2;b.t=0}}}
   else if(b.st===2){b.t+=dt;if(b.t>2.5&&!this.aus)b.y-=dt*.6}
   const wx=b.st?0:RD(-wk,wk);if(b.g){b.g.position.set(b.x+wx,b.y,b.z);b.g.rotation.set(...b.r);b.g.visible=b.y>-3;continue}
   M.compose(V.set(b.x+wx,b.y,b.z),Q.setFromEuler(E.set(...b.r)),S3.set(b.y<-1.5?0:b.w*.985,b.h*.985,b.l*.985));this.S.setz(M)}this.S.fertig();if(this.aus)this.T.rotation.z=this.d*Math.min(1.5,-this.T.rotation.z*this.d*-1+dt*3);this.T.position.x=this.d*(this.ex+1.2)+(wk?RD(-wk,wk)*1.5:0)}
 weg(){this.S.weg();for(const b of this.L)if(b.g){sz.remove(b.g);b.g.children[0].geometry.dispose()}sz.remove(this.T)}}

// ---------- Staub, Funken, Pfeile ----------
const wolke=legen([teil(new T.IcosahedronGeometry(1,1),0xf0dcb4,[0,0,0])]),staubS=new Schar(sz,wolke,170,{ohneS:1,ohneE:1}),ST=[];
function staub(x,y,z,g,n=3,v=2){for(let i=0;i<n&&ST.length<170;i++){const a=Z()*7;ST.push({x,y:y+RD(0,.4),z,vx:Math.cos(a)*v*RD(.4,1.2),vy:RD(.6,2)*v*.6,vz:Math.sin(a)*v*RD(.4,1.2),g:g*RD(.6,1.1),t:0,l:RD(.4,.8)})}}
const funkS=new Schar(sz,legen([teil(kiste(.5,.13,.13),0xffd34a,[0,0,0])]),110,{ohneS:1,ohneE:1}),FU=[];
function funken(x,y,z,n){for(let i=0;i<n&&FU.length<110;i++){const a=Z()*7,v=RD(5,13);FU.push({x,y,z,vx:Math.cos(a)*v,vy:RD(2,11),vz:Math.sin(a)*v,t:0,l:RD(.25,.5)})}}
const pfeilG=lv=>legen([teil(zyl(.06,.06,1.7,5),lv>1?0x6a2a10:0x9b6330,[0,0,0],[0,0,-PI/2]),teil(kegel(lv>1?.34:.18,lv>1?.9:.45,6),lv>1?0xff8a1a:0xdfe6ee,[.9,0,0],[0,0,-PI/2]),teil(kiste(.4,.36,.06),lv>1?0xffe05a:0xffffff,[-.75,0,0])]);

const steinS=new Schar(sz,legen([teil(kugel(.62,9,7),0x6f6a78,[0,0,0])]),24),truS=new Schar(sz,legen([teil(kiste(1,1,1),0xe6d5ae,[0,0,0])]),90),TB=[];
function truemmer(x,z,h,n){for(let i=0;i<n&&TB.length<90;i++){const a=Z()*7,v=RD(2,9);TB.push({x:x+Math.cos(a),y:RD(.4,h),z:z+Math.sin(a),vx:Math.cos(a)*v,vy:RD(5,14),vz:Math.sin(a)*v,k:RD(.5,1.15),r:[Z()*6,Z()*6,Z()*6],w:RD(-8,8),t:0})}}
// Lebensbalken über angeschlagenen Türmen
const lbS=[0x2a1826,TEAM[0].f,TEAM[1].f].map(f=>new Schar(sz,legen([teil(kiste(1,1,1),f,[.5,0,0])]),8,{ohneS:1,ohneE:1,ohneR:1,stoff:new T.MeshBasicMaterial({vertexColors:true})}));

// ---------- Kamera ----------
let cw=1,ch=1,basis={d:80,sx:0,sy:0,g:.8,e:.8},wackel=0,nah=0,nahZ=0,fx=0,fz=0,FX=0,FZ=0;
const richt=()=>V.set(-Math.sin(basis.g)*Math.cos(basis.e),Math.sin(basis.e),Math.cos(basis.g)*Math.cos(basis.e));
// Gedreht wird nur auf Geräten mit Fingerbedienung. Am PC bleibt das Bild gerade; in hohen, schmalen Fenstern liegt der Weg über den Knöpfen
const FINGER=matchMedia('(pointer:coarse)').matches;
function masse(){const qu=FINGER&&innerHeight>innerWidth,bs=document.body;cw=qu?innerHeight:innerWidth;ch=qu?innerWidth:FINGER?innerHeight:Math.min(innerHeight,Math.round(cw*1.45));const rand=qu?0:Math.round((innerHeight-ch)/2);bs.classList.toggle('dreh',qu);bs.classList.toggle('flach',ch<352);bs.classList.toggle('hoch',cw<560);bs.style.setProperty('--ch',ch+'px');bs.style.width=cw+'px';bs.style.height=ch+'px';bs.style.transform=qu?`translateX(${ch}px) rotate(90deg)`:rand?`translateY(${rand}px)`:'';ren.setPixelRatio(Perf.dpr(2.5));ren.setSize(cw,ch,false);A.uni.uRes.value.set(cw,ch);A.uni.uPx.value=ch<500?1.2:1.9;basis.g=.14;basis.e=.68;if(!g)return;
 // So weit weg, dass der ganze Weg mit beiden Burgen und allen Türmen ins Bild passt
 const oben=1-2*(52/ch),unten=-1+2*((ch>cw*.75?170:14)/ch);let lo=20,hi=260;const P=[];for(let i=-g.TOR;i<=g.TOR;i+=2)for(const z of[-5,5]){const o=wo(i,z);P.push([o[0],z<0?3:0,o[1]])}for(const s of[-1,1]){const o=wo(s*g.TOR,0);const w=s<0?4:2+g.gr*3;P.push([o[0]+s*w,s<0?10:7+g.gr*3,o[1]],[o[0]+s*w,0,o[1]+(s<0?5:0)])}for(const q of g.plaetze){const o=wo(q.x,q.z);P.push([o[0],5,o[1]],[o[0],0,o[1]+2])}
 const test=d=>{setz(0,0,d,0,0,0);let x0=9,x1=-9,y0=9,y1=-9;for(const p of P){V.set(...p).project(cam);x0=Math.min(x0,V.x);x1=Math.max(x1,V.x);y0=Math.min(y0,V.y);y1=Math.max(y1,V.y)}return[x0,x1,y0,y1]};
 for(let i=0;i<24;i++){const m=(lo+hi)/2,[x0,x1,y0,y1]=test(m);x1-x0>1.8||y1-y0>oben-unten?lo=m:hi=m}basis.d=hi;sz.fog.near=hi*1.35;sz.fog.far=hi*2.9;const[x0,x1,y0,y1]=test(hi);basis.sx=-(x0+x1)/2;basis.sy=(oben+unten)/2-(y0+y1)/2}
function setz(x,z,d,sx,sy,w){cam.aspect=cw/ch;cam.near=d*.25;cam.far=d+240;const r=richt(),wx=w?RD(-w,w):0,wy=w?RD(-w,w):0;cam.position.set(x+r.x*d+wx,r.y*d+wy,z+r.z*d);cam.lookAt(x+wx,wy,z);cam.updateProjectionMatrix();cam.projectionMatrix.elements[8]-=sx;cam.projectionMatrix.elements[9]-=sy;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();cam.updateMatrixWorld()}
function kamera(dt){nah+=(nahZ-nah)*Math.min(1,dt*(nahZ>nah?7:3.2));fx+=(FX-fx)*Math.min(1,dt*8);fz+=(FZ-fz)*Math.min(1,dt*8);wackel*=Math.exp(-dt*7);const n=nah;setz(fx*n,fz*n,basis.d*(1-n*.5),basis.sx*(1-n),basis.sy*(1-n*.7),ruhig?0:wackel)}
// Der Kern rechnet entlang des Wegs, wo() macht daraus die Stelle auf der Karte
function wo(x,z){return g.weg.ort(x,z)}
const pr=(x,y,z)=>{V.set(x,y,z).project(cam);return[(V.x+1)/2*cw,(1-V.y)/2*ch]};

// ---------- Bildchen für Knöpfe: dieselben Figuren, unten liegt, wen sie schlagen ----------
const bilder={};
function bild(a,t,lv,opfer){const key=[a,t,lv,opfer].join();if(bilder[key])return bilder[key];const b=new T.Scene(),c=new T.PerspectiveCamera(22,1,1,60),l=so.clone();l.castShadow=false;l.position.set(-6,12,14);b.add(new T.HemisphereLight(0xe4efff,0xa3a29a,1.7),l);
 const f=new Schar(b,A.figur(a,t,lv),1,{fig:1});M.makeRotationY(t?PI+.62:-.62).setPosition(0,opfer?.75:0,0);f.setz(M,.9,a===1?.55:.35,0,a===1?.6:.42);f.fertig();
 if(opfer){const g=new Schar(b,A.figur(K.schlaegt(a),1-t,1),1,{fig:1});M.compose(V.set(a===1?1.5:1.7,.45,1.3),Q.setFromEuler(E.set(-PI/2+.25,.15,.2)),S3.setScalar(.68));g.setz(M,1,.7,0,.2);g.fertig()}
 const y=a===1?2.55:1.95,w=a===1?17.5:14;c.position.set(0,y+3.4,w);c.lookAt(0,y,0);const pw=A.uni.uRes.value.clone(),px=A.uni.uPx.value;ren.setPixelRatio(1);ren.setSize(384,384,false);A.uni.uRes.value.set(384,384);A.uni.uPx.value=4;ren.setClearColor(0,0);ren.render(b,c);const u=ren.domElement.toDataURL();A.uni.uRes.value.copy(pw);A.uni.uPx.value=px;masse();return bilder[key]=u}

function bildT(art,lv){const key='T'+art+lv;if(bilder[key])return bilder[key];const b=new T.Scene(),c=new T.PerspectiveCamera(22,1,1,60),l=so.clone();l.castShadow=false;l.position.set(-6,12,14);b.add(new T.HemisphereLight(0xe4efff,0xa3a29a,1.7),l);const h=art?0:A.TURMH[lv-1],f=new Schar(b,A.turm(art,0,lv),1,{fig:1});M.makeRotationY(-.5);f.setz(M,0,0,0,1);f.fertig();
 if(!art){const q=new Schar(b,A.figur(2,0,lv),1,{fig:1});M.makeRotationY(-.6).scale(S3.setScalar(1.05)).setPosition(0,h,0);q.setz(M,0,0,0,1);q.fertig()}
 const y=art?2.1:h*.5+1.3,w=art?17:h*2.6+11;c.position.set(0,y+w*.3,w);c.lookAt(0,y,0);const pw=A.uni.uRes.value.clone(),px=A.uni.uPx.value;ren.setPixelRatio(1);ren.setSize(384,384,false);A.uni.uRes.value.set(384,384);A.uni.uPx.value=4;ren.setClearColor(0,0);ren.render(b,c);const u=ren.domElement.toDataURL();A.uni.uRes.value.copy(pw);A.uni.uPx.value=px;masse();return bilder[key]=u}
function bildG(key,geo,y,w,rot,rand=4){if(bilder[key])return bilder[key];const b=new T.Scene(),c=new T.PerspectiveCamera(22,1,1,60),l=so.clone();l.castShadow=false;l.position.set(-6,12,14);b.add(new T.HemisphereLight(0xe4efff,0xa3a29a,1.7),l);const f=new Schar(b,geo(),1);M.makeRotationY(rot);f.setz(M);f.fertig();c.position.set(0,y+w*.28,w);c.lookAt(0,y,0);const pw=A.uni.uRes.value.clone(),px=A.uni.uPx.value;ren.setPixelRatio(1);ren.setSize(384,384,false);A.uni.uRes.value.set(384,384);A.uni.uPx.value=4;ren.setClearColor(0,0);ren.render(b,c);const u=ren.domElement.toDataURL();A.uni.uRes.value.copy(pw);A.uni.uPx.value=px;masse();return bilder[key]=u}

// ---------- Schlacht ----------
let akt=s.nr,g=null,burg=[],F={},pf=[],leichen=[],zeit=1,zeitZ=1,starr=0,lupe=0,acc=0,ph='start',phT=0,kinoP=-9,echt=0,jubel=-1,hinweis=0,totR=[];
const tr=[...document.querySelectorAll('.tr')],kommt=$('kommt'),vr=$('gold');for(let i=0;i<K.VOLL;i++)vr.append(document.createElement('i'));
function neu(){for(const b of burg)b.weg();for(const k in F)F[k].weg();F={};pf.forEach(p=>p.weg());leichen=[];TB.length=0;g=null;g=new K.Spiel(akt,[...s.lv,...s.fo],ev);landschaft();burg=[new Burg(0,s.fo[2]>7?3:s.fo[2]>3?2:1),new Burg(1,g.gr)];if(s.pech&&akt===s.nr){const h=Math.min(akt>K.KARTEN.length?5:3,s.pech);g.S={...g.S,r:g.S.r*Math.pow(.93,h)};g.burg[0].max=g.burg[0].hp+=5*h}
 for(const t of[0,1])for(const a of[0,1,2])F[t+''+a]=new Schar(sz,A.figur(a,t,g.lv[t][a]),80,{fig:1});pf=[0,1].map(t=>new Schar(sz,pfeilG(A.vis(g.lv[t][2])),60,{ohneE:1}));
 tr.forEach((b,a)=>b.firstChild.src=bild(a,0,A.vis(s.lv[a]),1));hinweis=akt===1?99:akt===2||s.pech?3:0;zeit=zeitZ=1;lupe=starr=acc=0;jubel=-1;nahZ=0;phT=0;balken();plaetze();masse();document.body.classList.remove('kino')}
function balken(){[...document.querySelectorAll('.bk')].forEach((b,i)=>{const q=Math.max(0,g.burg[i].hp/g.burg[i].max);for(const e of b.children)e.style.transform=`scaleX(${q})`})}
const dreh=(tx,tz)=>Math.atan2(-(tz+.3),tx),winkel=(a,b,k)=>{let d=(b-a)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return a+d*k};
const v=u=>u.v||(u.v={x:u.x,z:u.z,ph:Z()*6,rot:(o=>dreh(o[2]*u.ri,o[3]*u.ri))(wo(u.x,u.z)),low:0,t:0,hop:0,g:0,wt:Z()*.12});
function ev(e,o){if(!g)return;const S=o.u||o,[ox,oz,otx,otz]=S.x!=null?wo(S.x,S.z):[0,0,1,0];
 if(e==='neu'){v(o);staub(ox,.2,oz,.45,2,1.3);if(!o.s){if(o.a===1){ton('schritt',.5,.72,.05);ton('schritt',.35,.85,.05,.09)}else ton('schritt',.6,1.15,.05);brumm(8)}else ton('schritt',.13,.8,.12)}
 else if(e==='kommt'){if(L.lehre.schritt>=0&&L.lehre.schritt<5)return;kommt.firstChild.src=bild(o.a,1,g.lv[1][o.a],0);kommt.hidden=false;kommt.classList.remove('an');void kommt.offsetWidth;kommt.classList.add('an');kommt.bis=1e9;trommel(.4,1.36,.1);if(hinweis>0){hinweis--;hopp(K.gegen(o.a))}}
 else if(e==='los'){if(o.s){kommt.bis=echt+.9;}else{trommel(.9,1.7,.1);trommel(.75,1.9,.1,.16);if(o.n>5)trommel(1,1.53,.1,.32);wackel=Math.max(wackel,.1+o.n*.015);brumm(20)}for(const u of g.U)if(u.s===o.s&&u.a===o.a&&Math.abs(u.x)>10){const q=wo(u.x,u.z);staub(q[0],.2,q[1],.5,2,2)}}
 else if(e==='turm'||e==='ausbau'){v(o).t=0;staub(ox,.3,oz,1.1,8,4);ton('gepolter',.5,1.1,.1);ton('hieb',.7,.7,0,.1);wackel=Math.max(wackel,.22);brumm(25);if(!o.s&&e==='turm'&&!s.bau){s.bau=1;store()}}
 else if(e==='schuss'){if(o.a===3&&o.art){ton('hieb',.5,.62,.1);ton('pfeil',.3,.6,.1)}else ton('pfeil',.2,1,.14)}
 else if(e==='einschlag'){const q=o.ziel;staub(q[0],.3,q[1],1,7,4.5);funken(q[0],.8,q[1],6);rumms(.5,66,.45);ton('stein',.4,.9,.1);wackel=Math.max(wackel,.2)}
 else if(e==='treff'){o.u.v&&(o.u.v.hit=1);if(o.u.a===3)ton('stein',.28,1.1,.14);else if(o.von.a<2)ton('hieb',.34,1,.13);else ton('steckt',.3,1.1,.12);if(Z()<.5)funken(ox,2.4,oz,2)}
 else if(e==='tot'&&o.u.a===3){const u=o.u;truemmer(ox,oz,u.art?2:A.TURMH[u.lv-1],22);staub(ox,1,oz,1.4,12,5);funken(ox,2,oz,14);rumms(1,48,1.1);ton('bruch',.9,.7,.05);starr=.07;wackel=.7;brumm([25,20,50]);if(menue>=0)zu();
  if(u.s&&!ruhig){lupe=.7;FX=fx=ox;FZ=fz=oz;nahZ=.4}}
 else if(e==='tot'){const u=o.u,r=o.von.s?-1:1,w=v(u),k=o.wucht;const la=r*RD(4,10)*k,lb=RD(-6,6)*k;leichen.push({s:u.s,a:u.a,x:ox,y:.3,z:oz,vx:otx*la-otz*lb,vy:RD(8,15)*k*(u.a===1?.75:1),vz:otz*la+otx*lb,rot:w.rot,r:0,q:0,wr:RD(5,11)*-r*u.ri,wq:RD(-4,4),t:0,ph:w.ph});if(leichen.length>70)leichen.shift();
  ton('fall',.5,1,.14);staub(ox,.6,oz,.7,3,2.6);funken(ox,2.5,oz,4);wackel=Math.max(wackel,.16);totR.push(echt);totR=totR.filter(t=>echt-t<.45);if(totR.length===4){rumms(.9,70,.7);wackel=.5;starr=Math.max(starr,.05)}}
 else if(e==='gold'){const p=pr(ox,2.5,oz),f=$('fuss'),m=document.createElement('i');m.className='mu flug';document.body.append(m);const zx=f.offsetLeft+vr.offsetLeft+vr.offsetWidth*Math.min(.95,g.gold/K.VOLL)-10,zy=f.offsetTop+vr.offsetTop+4,w=()=>{m.remove();ton('muenze',.16,1.12,.12)};if(m.animate)m.animate([{transform:`translate(${p[0]}px,${p[1]}px) scale(.4)`},{transform:`translate(${p[0]}px,${p[1]-46}px) scale(1.5)`,offset:.35,easing:'ease-in'},{transform:`translate(${zx}px,${zy}px)`}],{duration:620}).onfinish=w;else w()}
 else if(e==='prall'){rumms(1,62,.9);ton('gepolter',.9,1,.3);funken(ox,2.5,oz,26);staub(ox,.5,oz,1.2,10,5);starr=.09;wackel=.65;brumm([30,20,50]);
  // Große Treffer in Zeitlupe, aber nicht dauernd, sonst nervt es
  if(!ruhig&&!o.s&&o.n>=5&&o.g>=4&&echt-kinoP>11){kinoP=echt;lupe=1.15;FX=fx=ox;FZ=fz=oz;nahZ=.66}}
 else if(e==='tor'){const b=burg[o.s];b.stand(o.rest);b.wackel=1;staub(ox,1.5,oz,1.3,5,4);ton('bruch',.6,o.s?.8:.65,.12);rumms(.8,o.s?60:48,.6);wackel=Math.max(wackel,.38);brumm(o.s?15:[25,25,25]);balken();if(!o.s)blitz('#e0402c',.22)}
 else if(e==='ende'){ph='fall';phT=0;const b=burg[1-o.s];b.aus=1;FX=fx=b.d*(b.ex-1);FZ=fz=b.cz;nahZ=.45;zu();lupe=2.1;starr=.16;wackel=1.3;blitz('#fff',.8);jubel=o.s;rumms(1,42,2);ton('bruch',1,.6,0);ton('gepolter',1,.7,0);setTimeout(()=>{ton('bruch',1,.5,0);zul.r=0;rumms(1,38,1.8)},380);brumm([60,40,120]);for(let i=0;i<16;i++)staub(b.d*RD(b.ex,b.ex+9),RD(1,8),b.cz+RD(-8,8),1.5,2,7);funken(b.d*b.ex,5,b.cz,50);document.body.classList.add('kino');loslassen();kommt.hidden=true;hopp(-1)}}
function blitz(f,a){const b=$('blitz');b.style.background=f;if(b.animate&&!ruhig)b.animate([{opacity:a},{opacity:0}],{duration:320,easing:'ease-out'})}
function leer(){vr.classList.remove('leer');void vr.offsetWidth;vr.classList.add('leer');ton('nein',.5)}
const hopp=a=>tr.forEach((b,i)=>b.classList.toggle('hopp',i===a));

// ---------- Bauplätze: antippen, Turm wählen; steht einer, baut derselbe Knopf ihn aus ----------
let menue=-1,bps=[];const bau=$('bau'),tb=[...bau.children],HAMMER='<svg viewBox="0 0 24 24" stroke="#2a1826" stroke-width="1.8" stroke-linejoin="round"><path d="M10.500 9.500L13.500 12.500L6 21.500L2.500 18Z" fill="#b87a42"/><path d="M8 5.500L12 2.500L21 11L17.500 15L14.500 12.500L13 13L9.500 9.500L10.500 8Z" fill="#c9d3e0"/></svg>',HOCH='<svg viewBox="0 0 24 22"><path d="M12 1.500L22 12H16.500V20.500H7.500V12H2Z" fill="#6cc644" stroke="#2a1826" stroke-width="2" stroke-linejoin="round"/></svg>';
tb.forEach((b,a)=>{b.querySelector('b').textContent=K.TURM[a].preis;b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(ph!=='kampf'||menue<0||!L.lehre.darfBau())return;if(g.baue(menue,a))zu();else leer()})});
function zu(){menue=-1;bau.hidden=true}
function plaetze(){zu();bps=g.plaetze.map((p,i)=>{const b=document.createElement('button');b.className='bp';b.innerHTML='<span></span>';b.addEventListener('pointerdown',e=>{e.preventDefault();if(ph!=='kampf'||!L.lehre.darfBau())return;auspacken();const u=turmAuf(p);if(L.lehre.schritt===3&&u)return;if(u){if(!g.baue(i))leer();return}if(menue===i){zu();return}menue=i;ton('hieb',.4,1.2);tb.forEach((t,a)=>t.firstChild.src=bildT(a,1));bau.hidden=false});return b});$('plaetze').replaceChildren(...bps)}
// Steht der Turm hinter dem Weg, sitzt sein Knopf über ihm, sonst darunter: So verdeckt er nie die Soldaten
const oben=p=>p.oben??(p.oben=wo(p.x,p.z)[1]<wo(p.x,0)[1]);
const turmAuf=p=>p.u&&!p.u.tot?p.u:null;
function plaetzeStellen(){const da=[];g.plaetze.forEach((p,i)=>{const b=bps[i],u=turmAuf(p),st=u?u.lv:0;if(b.st!==st){b.st=st;b.classList.toggle('auf',!!u);b.setAttribute('aria-label',u?'Turm ausbauen':'Turm bauen');b.firstChild.innerHTML=u?HOCH+`<i class="pr"><i class="mu"></i>${K.TURM[u.art].preis}</i>`:HAMMER}
  b.hidden=st===3||ph!=='kampf'||!L.lehre.darfBau();if(b.hidden)return;const[x,z]=wo(p.x,p.z),q=u?(oben(p)?pr(x,(u.art?4.4:A.TURMH[u.lv-1]+4.2),z):pr(x,0,z+2.6)):pr(x,0,z);if(u&&oben(p))q[1]=Math.max(q[1]-30,84);q[1]=Math.min(q[1],ch-36);da.push([b,q,i]);b.classList.toggle('arm',g.gold<(u?K.TURM[u.art].preis:4));b.classList.toggle('hopp',i===0&&menue<0&&(L.lehre.schritt<0?!s.bau&&g.t>1:L.lehre.schritt===3||L.lehre.schritt===4));});
  // Nahe Knöpfe rücken auseinander, damit der Daumen immer nur einen trifft
  for(let n=0;n<6;n++)for(let i=0;i<da.length;i++)for(let j=i+1;j<da.length;j++){const a=da[i][1],b=da[j][1],x=60-Math.abs(a[0]-b[0]),y=62-Math.abs(a[1]-b[1]);if(x<=0||y<=0)continue;const k=x<y?0:1,d=(k?y:x)/2*(a[k]<=b[k]?-1:1);a[k]+=d;b[k]-=d}
  // Unter den Truppenknöpfen und dem Goldbalken liegt nie ein Bauplatz: Er weicht nach links oder oben aus, wohin es näher ist
  if(da.length){let x=0,y=0;for(let e=vr;e&&e!==document.body;e=e.offsetParent)y+=e.offsetTop;for(let e=tr[0];e&&e!==document.body;e=e.offsetParent)x+=e.offsetLeft;x=Math.min(x,cw)-32;y-=32;for(const[,q]of da)if(q[0]>x&&q[1]>y){if(q[0]-x<q[1]-y)q[0]=x;else q[1]=y}}
  for(const[b,q,i]of da){b.style.transform=`translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px)`;if(menue===i)bau.style.transform=`translate(${kl(q[0]-96,10,cw-202)}px,${Math.max(q[1]-146,64)}px)`}
  if(menue>=0)tb.forEach((t,a)=>t.classList.toggle('arm',g.gold<K.TURM[a].preis))}
$('cv').addEventListener('pointerdown',zu);

// ---------- Bedienung: jeder Tipp ein Soldat, kurz danach stürmt der Trupp. Wer den Finger liegen lässt, sammelt fortlaufend ----------
let finger=null;
function druck(a,id){if(ph!=='kampf'||!L.lehre.darf(a))return;if(finger)loslassen();if(!g.tippe(a)){leer();return}zu();finger={a,id,t:echt};tr[a].classList.add('an');hopp(-1);auspacken();brumm(12)}
function loslassen(){if(!finger)return;tr[finger.a].classList.remove('an');finger=null;if(!g)return;const q=g.sam[0];if(q.hand||L.lehre.wartet()){q.hand=1;q.bis=g.t+K.WARTE}else g.los(0)}
tr.forEach((b,a)=>{b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}druck(a,e.pointerId)});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,e=>{if(finger&&finger.id===e.pointerId)loslassen()})});
addEventListener('keydown',e=>{const a='123'.indexOf(e.key);if(a>=0&&!e.repeat)druck(a,'k'+a)});addEventListener('keyup',e=>{const a='123'.indexOf(e.key);if(finger&&finger.id==='k'+a)loslassen()});addEventListener('blur',loslassen);document.addEventListener('visibilitychange',()=>{if(document.hidden)loslassen()});

function schluss(){ph='blatt';$('uhr').hidden=true;zu();const sieg=g.sieger===0,e=$('ende'),h=e.querySelector('h1'),w=$('weiter'),w2=$('andere'),ueb=L.lehre.an_,neuw=!ueb&&akt===s.nr;h.textContent=sieg?'Sieg!':'Knapp!';h.className='auf';L.lehre.aus();
 // Kristalle gibt es für jede Schlacht, für neue Siege am meisten. So kommt auch weiter, wer hängen bleibt
 const st=K.sterne(Math.max(0,g.burg[0].hp/g.burg[0].max),g.t,akt),nst=st.filter(Boolean).length,alt=s.stars[akt]||0,mehr=!ueb&&sieg?Math.max(0,nst-alt):0,l=ueb?sieg&&!s.lehre?3:0:K.lohn(akt,neuw,sieg)+mehr;s.kr+=l;s.ges+=l;if(ueb&&sieg)s.lehre=1;if(!ueb){if(sieg){s.stars[akt]=Math.max(alt,nst);if(neuw){s.nr++;s.pech=0;s.letzt=-1}if(parent!==window)parent.postMessage({t:'spielkiste:sieg'},'*')}else{const d=g.durch,m=Math.max(...d);s.letzt=m?d.indexOf(m):-1;if(neuw)s.pech++}}store();
 $('sterne').hidden=ueb||!sieg;if(!ueb&&sieg)$('sterne').innerHTML=[['Sieg'],['Burg heil'],['Unter '+uhr(K.zeitZiel(akt))]].map(([t],i)=>`<span class="${st[i]?'da':''}" style="--n:${i}">${STERN}<b>${t}</b></span>`).join('');
 const hilft=!sieg&&!ueb?K.rat(s.nr,[...s.lv,...s.fo],s.letzt):-1;$('hilft').hidden=hilft<0;if(hilft>=0)$('hilft').innerHTML=L.hilft(hilft);Sound.play(sieg?'win':'lose');$('lohn').innerHTML=l?L.KRIST.repeat(Math.min(5,l))+`<b>+${l}</b>`:'';$('lohn').hidden=!l;
 const geh=(b,t,f)=>{b.textContent=t;b.onclick=()=>{e.hidden=true;f()}},kann=[...s.lv,...s.fo].some(v=>v<K.HOECHST&&K.KOSTEN[v-1]<=s.kr);
 if(!sieg){if(kann&&!ueb){geh(w,'Zum Lager',lager);geh(w2,'Nochmal',start)}else{geh(w,'Nochmal',ueb?uebung:start);geh(w2,'Karten',()=>auswahl())}}else if(kann){geh(w,'Zum Lager',lager);geh(w2,'Karten',()=>auswahl())}else{geh(w,'Weiter',()=>auswahl());geh(w2,'Lager',lager)}e.hidden=false;
 // Die Juwelen springen aus den Trümmern auf das Siegblatt
 const o=sieg?pr(burg[1].ex+2,2,burg[1].cz):[cw/2,ch];if(!ruhig)[...$('lohn').querySelectorAll('img')].forEach((m,i)=>{let x=m.offsetWidth/2,y=x;for(let q=m;q&&q!==document.body;q=q.offsetParent){x+=q.offsetLeft;y+=q.offsetTop}const dx=o[0]-x,dy=o[1]-y,d=i*120;m.animate([{transform:`translate(${dx}px,${dy}px) scale(.2) rotate(-200deg)`,opacity:0},{transform:`translate(${dx*.55}px,${dy*.5-ch*.24}px) scale(1.5) rotate(-60deg)`,opacity:1,offset:.5,easing:'ease-in'},{transform:'scale(1.25,.8)',offset:.86},{transform:'none'}],{duration:760,delay:d,fill:'backwards',easing:'ease-out'});ton('muenze',.22,.8+i*.05,0,(d+640)/1e3)})}
function start(){neu();ph='kampf';uhrT=-1;$('fuss').hidden=$('balken').hidden=false;$('luecke').hidden=true;tr.forEach(b=>b.classList.remove('aus'))}

// ---------- Bild für Bild ----------
const PW=[1.05,.62,1.1];
// Türme: Schar je Art, Farbe und Stufe, oben auf dem Pfeilturm steht ein Schütze
const TU={};
function turmBild(u,dt){const w=v(u),k='T'+u.art+u.s+u.lv,[x,z,tx,tz]=wo(u.x,u.z);w.t+=dt;w.hit=Math.max(0,(w.hit||0)-dt*6);const F1=TU[k]||(TU[k]=new Schar(sz,A.turm(u.art,u.s,u.lv),5,{fig:1})),h=g.t-u.hieb,hi=u.art?(h<.12?h/.12:h<1.5?1-(h-.12)/1.38:0):h<.3?Math.sin(h/.3*PI):0,q=Math.min(1,w.t/.35),a=q<1?1-Math.pow(1-q,3)+.18*Math.sin(q*PI):1,wk=w.hit*RD(-.1,.1);
 const p=u.ziel;if(p)w.rot=winkel(w.rot,Math.atan2(-(p[1]-z),p[0]-x),Math.min(1,dt*10));const R=u.art?w.rot:u.s?.35:-.35;
 M.compose(V.set(x+wk,0,z),Q.setFromEuler(E.set(0,R,0)),S3.set(1.12*(2-a),1.12*a,1.12*(2-a)));F1.setz(M,0,0,hi,1);
 if(!u.art){const jb=jubel===u.s?Math.abs(Math.sin(echt*7))*1.2:0;M.compose(V.set(x+wk,A.TURMH[u.lv-1]*1.12*a+jb,z),Q.setFromEuler(E.set(0,w.rot,0)),S3.setScalar(1.25*a));F[u.s+'2'].setz(M,0,0,hi,jb?0:1)}
 if(u.hp<u.max){const y=wo(u.x,0)[1]>z?-.2:u.art?5.4:A.TURMH[u.lv-1]+5,b=3.6,q=Math.max(0,u.hp/u.max);Q.setFromEuler(E.set(-basis.e,basis.g*-1,0,'YXZ'));const ex=Math.cos(basis.g),ez=Math.sin(basis.g);M.compose(V.set(x-ex*(b/2+.14),y,z-ez*(b/2+.14)),Q,S3.set(b+.28,.72,.1));lbS[0].setz(M);M.compose(V.set(x-ex*b/2-.1*ez,y+.1,z-ez*b/2+.12),Q,S3.set(b*q,.44,.1));lbS[1+u.s].setz(M)}}
function figuren(dt,al){for(const u of g.U){if(u.a===3){turmBild(u,dt);continue}const w=v(u);w.t+=dt;const[x,z,tx,tz]=wo(mix(w.px??u.x,u.x,al),mix(w.pz??u.z,u.z,al)),geht=u.lauf>0&&!u.sam&&Math.hypot(u.x-(w.px??u.x),u.z-(w.pz??u.z))>.02;
  w.g+=((geht?1:0)-w.g)*Math.min(1,dt*10);w.ph+=dt*(u.a===1?13:11)*(w.g*.9+.1);w.rot=winkel(w.rot,dreh(tx*u.ri,tz*u.ri),Math.min(1,dt*9));const kampf=g.t-u.hieb<1.2||u.a!==2&&w.g>.5;w.low+=((kampf?1:0)-w.low)*Math.min(1,dt*7);
  const h=(g.t-u.hieb),hi=h<.3?Math.sin(h/.3*PI):0;w.hit=Math.max(0,(w.hit||0)-dt*6);const auf=w.t<.28?kl(1-Math.pow(1-w.t/.28,3)*1)*(1+.25*Math.sin(w.t/.28*PI)):1,jb=jubel===u.s?Math.abs(Math.sin(echt*7+w.wt*40))*1.3:0;
  const y=(w.t<.28?Math.sin(w.t/.28*PI)*1.1:0)+Math.abs(Math.sin(w.ph))*.22*w.g+jb+(u.sam?Math.max(0,Math.sin(echt*9+w.wt*50))*.12:0),lean=-.13*w.g-hi*.12+w.hit*.25;
  M.compose(V.set(x,y,z),Q.setFromEuler(E.set(0,w.rot,lean,'YXZ')),S3.set(GR*auf*(1+w.hit*.12),GR*auf*(1-w.hit*.16),GR*auf*(1+w.hit*.12)));F[u.s+''+u.a].setz(M,w.ph,w.g*(u.a===1?.9:1),hi,jubel===u.s?0:w.low)}
 for(let i=leichen.length;i--;){const l=leichen[i];l.t+=dt;if(!l.liegt){l.vy-=30*dt;l.x+=l.vx*dt;l.y+=l.vy*dt;l.z+=l.vz*dt;l.r+=l.wr*dt;l.q+=l.wq*dt;if(l.y<.35&&l.vy<0){l.y=.35;if(l.vy<-9){l.vy*=-.35;l.vx*=.55;l.vz*=.55;l.wr*=.5;staub(l.x,.2,l.z,.5,2,1.6);ton('steckt',.35,.85,.12)}else{l.liegt=l.t;l.r=(Math.round(l.r/PI-.5)+.5)*PI}}}
  const z=l.liegt?l.t-l.liegt:0;if(z>2.2){leichen.splice(i,1);continue}const k=GR*(z>1.7?1-(z-1.7)/.5:1);M.compose(V.set(l.x,l.y+(l.liegt?.35:0),l.z),Q.setFromEuler(E.set(l.q*(l.liegt?0:1),l.rot,l.r,'YXZ')),S3.setScalar(Math.max(.001,k)));F[l.s+''+l.a].setz(M,l.ph+l.t*16,l.liegt?0:1,0,.4)}
 for(const k in F)F[k].fertig();for(const k in TU)TU[k].fertig();lbS.forEach(s=>s.fertig());
 for(const p of g.P){const q=kl((p.t+al*K.DT)/p.l),tu=p.v.a===3,[ax,az]=p.von||(p.von=wo(p.x,p.z)),[bx,bz]=p.kreis?p.ziel:wo(p.u.x,p.u.z);if(tu)p.v.ziel=[bx,bz];
  if(p.kreis){const y=mix(4.6,.4,q)+Math.sin(q*PI)*7.5;M.makeScale(1.15,1.15,1.15).setPosition(mix(ax,bx,q),y,mix(az,bz,q));steinS.setz(M);continue}
  const y0=tu?A.TURMH[p.v.lv-1]+2:2.3,bo=(tu?.4:1.2)+p.l*(tu?2:4.2),x=mix(ax,bx,q),z=mix(az,bz,q),y=mix(y0,1.7,q)+Math.sin(q*PI)*bo,dx=bx-ax,dz=bz-az,st=Math.atan2(Math.cos(q*PI)*PI*bo-(y0-1.7),Math.hypot(dx,dz)||1);M.compose(V.set(x,y,z),Q.setFromEuler(E.set(0,Math.atan2(-dz,dx),st,'YXZ')),S3.setScalar(1.35));pf[p.v.s].setz(M)}steinS.fertig();
 for(let i=TB.length;i--;){const p=TB[i];p.t+=dt;if(p.t>3){TB.splice(i,1);continue}p.vy-=28*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<p.k*.4&&p.vy<0){p.y=p.k*.4;p.vy*=-.3;p.vx*=.5;p.vz*=.5;p.w*=.4}p.r[0]+=p.w*dt;p.r[2]+=p.w*dt;M.compose(V.set(p.x,p.y,p.z),Q.setFromEuler(E.set(...p.r)),S3.setScalar(p.k*Math.min(1,(3-p.t)*2)));truS.setz(M)}truS.fertig();
 pf.forEach(p=>p.fertig())}
function teilchen(dt){for(let i=ST.length;i--;){const p=ST[i];p.t+=dt;if(p.t>=p.l){ST[i]=ST[ST.length-1];ST.pop();continue}const q=p.t/p.l;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vx*=.95;p.vz*=.95;const k=p.g*Math.sin(Math.sqrt(q)*PI);M.makeScale(k,k,k).setPosition(p.x,p.y,p.z);staubS.setz(M)}staubS.fertig();
 for(let i=FU.length;i--;){const p=FU[i];p.t+=dt;if(p.t>=p.l){FU[i]=FU[FU.length-1];FU.pop();continue}p.vy-=24*dt;p.x+=p.vx*dt;p.y=Math.max(.1,p.y+p.vy*dt);p.z+=p.vz*dt;M.compose(V.set(p.x,p.y,p.z),Q.setFromEuler(E.set(0,Math.atan2(-p.vz,p.vx),Math.atan2(p.vy,Math.hypot(p.vx,p.vz)))),S3.setScalar(1.3*(1-p.t/p.l)));funkS.setz(M)}funkS.fertig()}
let hufT=0;
function schritt(dr){echt+=dr;starr=Math.max(0,starr-dr);if(lupe>0){lupe-=dr;if(lupe<=0&&ph!=='fall')nahZ=0}zeitZ=lupe>0?.2:menue>=0?.35:1;zeit+=(zeitZ-zeit)*Math.min(1,dr*(zeitZ<zeit?22:5));tempo=zeit;const dt=starr>0?0:dr*zeit;
 if(ph==='lager'){ren.render(...L.zeig(dr,echt,cw,ch,ruhig));return}
 if(ph==='kampf'&&L.lehre.an_){L.lehre.tick(dt);const h=L.lehre.hopp();if(h!==null)hopp(h);tr.forEach((b,a)=>b.classList.toggle('aus',!L.lehre.darf(a)&&!(finger&&finger.a===a)))}
 if(ph!=='start'&&ph!=='pause'){if(dt){acc+=dt;while(acc>=K.DT){acc-=K.DT;for(const u of g.U){const w=v(u);w.px=u.x;w.pz=u.z}g.schritt()}}}
 for(const b of burg)b.lauf(dt);figuren(dt,acc/K.DT);teilchen(dt);
 if(ph==='kampf'){// Uhr für den dritten Stern
  const ut=L.lehre.an_?0:Math.max(0,Math.ceil(K.zeitZiel(akt)-g.t));if(ut!==uhrT){uhrT=ut;$('uhr').hidden=!ut;$('uhr').lastChild.textContent=uhr(ut)}
  // Hufe und Schritte
  hufT-=dt;if(hufT<0){hufT=.42;const r=g.U.some(u=>u.a===1&&u.lauf>.2&&!u.sam);if(r)for(const z of[0,.1,.2])ton('schritt',z?.16:.24,.6,0,z+.001)}
  const n=Math.floor(g.gold+1e-6);if(vr.n!==n){vr.n=n;[...vr.children].forEach((e,i)=>e.className=i<n?'da':'');tr.forEach((b,a)=>b.classList.toggle('arm',n<K.PREIS[a]&&!(finger&&finger.a===a)))}
  if(finger&&g.sam[0].hand){g.sam[0].bis=g.t+K.WARTE;if(echt-finger.t>.35)g.dauer()}
  if(finger&&!g.sam[0].hand&&!finger.leer&&n<K.PREIS[finger.a]){finger.leer=1;leer()}
  if(!kommt.hidden){if(echt>kommt.bis)kommt.hidden=true;else{const b=burg[1],p=pr(b.ex+4.5,4,b.cz);kommt.style.transform=`translate(${kl(p[0],54,cw-56)}px,${Math.max(p[1],142)}px)`}}}
 if(ph==='fall'){phT+=dr;if(phT>1.9)nahZ=.12;if(phT>3.3)schluss()}
 kamera(dr);plaetzeStellen();ren.render(sz,cam)}
const uhr=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');let uhrT=-1;
let vor=0;function bildlauf(z){requestAnimationFrame(bildlauf);const d=Math.min(.05,(z-vor)/1e3||0);vor=z;if(document.hidden||window.__halt)return;schritt(d)}
const heim=()=>{store();if(parent!==window)parent.postMessage('spielkiste:home','*');else location.href='../index.html'};
// ---------- Lager, Übung, Spickzettel (armeen-lager.js) ----------
const L=ArmeenLager({s,store,ton,trommel,bild,bildT,bildG,g:()=>g,akt:()=>s.nr,menue:()=>menue,baum:WUCHS.wiese[0],tanne:WUCHS.wiese[1]});
const STERN='<svg viewBox="0 0 26 25"><path d="M13 2L16.300 9L24 9.900L18.300 15.100L19.900 22.700L13 18.900L6.100 22.700L7.700 15.100L2 9.900L9.700 9Z" stroke="#2a1826" stroke-width="2.4" stroke-linejoin="round"/></svg>',SCHLOSS='<svg class="schl" viewBox="0 0 40 44"><path d="M11 20V13a9 9 0 0 1 18 0v7" fill="none" stroke="#2a1826" stroke-width="9"/><path d="M11 20V13a9 9 0 0 1 18 0v7" fill="none" stroke="#c9d3e0" stroke-width="4"/><rect x="4" y="18" width="32" height="23" rx="6" fill="#ffd34a" stroke="#2a1826" stroke-width="3.500"/><path d="M20 26v7" stroke="#2a1826" stroke-width="4.500" stroke-linecap="round"/></svg>';
const seiten=['titel','start','lager','zettel','halt','ende'],seite=n=>{loslassen();zu();L.lehre.aus();seiten.forEach(i=>$(i).hidden=i!==n);$('fuss').hidden=$('balken').hidden=$('uhr').hidden=kommt.hidden=true;$('luecke').hidden=false;document.body.classList.remove('kino');hopp(-1)};
// Im Hintergrund stehen zwei Trupps bereit
function kulisse(nr){akt=nr;neu();for(const[t,a]of[[0,1],[1,2]]){for(let i=0;i<(a===1?6:8);i++)g.stell(t,a);g.sam[t].n=0}kommt.hidden=true;hopp(-1)}
// ---------- Kartenauswahl: fünf Welten mit je drei Karten. Geschaffte bleiben spielbar, die nächste hüpft; danach beginnt der endlose Feldzug ----------
const FEST=K.KARTEN.length,sternR=n=>`<span class="srn" role="img" aria-label="${n} von 3 Sternen">${[1,2,3].map(i=>STERN.replace('<svg','<svg class="'+(i<=n?'da':'')+'"')).join('')}</span>`;
// Schildchen: womit der Gegner am liebsten kommt und wie stark er ist. Ein Pfeil nach oben heißt: vorher im Lager ausbauen
const gegner=nr=>{const S=K.schlacht(nr),a=S.lieb>=0?S.lieb:S.lv.indexOf(Math.max(...S.lv)),eng=S.lv[a]>s.lv[K.gegen(a)];return`<span class="geg${eng?' eng':''}"><img alt="Gegner mit vielen ${['Speeren','Reitern','Bogen'][a]}, Stufe" src="${bild(a,1,A.vis(S.lv[a]),0)}"><b>${S.lv[a]}</b></span>`};
function auswahl(w=-1){if(w<0)w=s.nr>FEST?K.WELTEN.length:K.WELTEN.findIndex(x=>x[0]===K.karteVon(s.nr).welt);const zug=w===K.WELTEN.length,I=zug?[]:[0,1,2].map(j=>w*3+j),nrs=I.map(i=>i+1),zeig=zug?s.nr:nrs.includes(s.nr)?s.nr:nrs[0];
 seite('start');ph='start';kulisse(zeig);$('start').classList.toggle('zug',zug);$('angriff').hidden=!zug;$('zumlager').classList.toggle('zwei',zug);
 $('welten').replaceChildren(...[...K.WELTEN.map(([,t],i)=>[t,s.nr>i*3]),['Feldzug',s.nr>FEST]].map(([t,offen],i)=>{const b=document.createElement('button');b.className='wt'+(i===w?' an':'');b.disabled=!offen;b.innerHTML=(offen?'':SCHLOSS)+`<span>${t}</span>`;b.onclick=()=>{if(i!==w){ton('hieb',.4,1.2);auswahl(i)}};return b}));
 const los=nr=>()=>{if(ph!=='start')return;akt=nr;auspacken();$('start').hidden=true;start();fanfare()};
 if(zug){// Feldzug: die nächste Schlacht steht schon auf der Karte im Hintergrund, davor der Weg bis zur nächsten Festung
  const k=K.karteVon(s.nr),x=s.nr-FEST-1,ab=x-x%5,d=document.createElement('div');d.id='zug';d.innerHTML=`<h2>${k.titel}</h2><div class="weg">${[0,1,2,3,4].map(i=>{const nr=FEST+1+ab+i;return`<i class="${nr<s.nr?'da':nr===s.nr?'jetzt':''}${i===4?' fest':''}">${i===4?FESTUNG:nr<s.nr?sternR(s.stars[nr]||1):nr}</i>`}).join('')}</div><div class="zz">${gegner(s.nr)}<span class="zl">${L.KRIST}<b>+${K.lohn(s.nr,1,1)}</b></span></div>`;
  $('angriff').onclick=los(s.nr);$('kw').replaceChildren(d)}
 else $('kw').replaceChildren(...I.map((i,j)=>{const k=K.KARTEN[i],nr=i+1,auf=nr<=s.nr,b=document.createElement('button');b.className='kk'+(nr===s.nr?' neu':'');b.style.setProperty('--n',j);b.disabled=!auf;b.innerHTML=`<img class="kb" alt="" src="../art/armeen/${k.name}.webp"><b class="kt">${k.titel}</b>`+(auf?(nr<s.nr?sternR(s.stars[nr]||1):'')+gegner(nr):SCHLOSS);b.setAttribute('aria-label',k.titel+(auf?nr<s.nr?`, geschafft mit ${s.stars[nr]||1} Sternen`:', neu':', noch gesperrt'));b.onclick=los(nr);return b}));
 const z=$('zumlager'),f=[...s.lv,...s.fo],i=K.rat(s.nr,f,s.letzt);z.innerHTML=`Lager ${L.KRIST}<span>${s.kr}</span>`;z.classList.toggle('lockt',i>=0&&s.kr>=K.KOSTEN[f[i]-1])}
const FESTUNG='<svg viewBox="0 0 34 34"><path d="M4 31V9H9V13H13V9H21V13H25V9H30V31H21V23H13V31Z" fill="#e0402c" stroke="#2a1826" stroke-width="2.600" stroke-linejoin="round"/><path d="M17 9V2L24 4.500L17 7" fill="#ffd34a" stroke="#2a1826" stroke-width="2" stroke-linejoin="round"/></svg>';
const fanfare=()=>setTimeout(()=>{trommel(.9,1.7,0);trommel(.8,1.9,0,.2)},250);
function lager(){seite('lager');L.auf();ph='lager'}
function titel(){seite('titel');ph='start';kulisse(1)}
function uebung(){auspacken();seite('');akt=1;start();L.lehre.an();fanfare()}
$('los').onclick=uebung;$('nochueben').onclick=uebung;$('zumlager').onclick=()=>{auspacken();lager()};$('zukarten').onclick=()=>auswahl();$('frage').onclick=()=>{L.zettel();$('start').hidden=true;$('zettel').hidden=false};$('zu').onclick=()=>auswahl();
$('skip').onclick=()=>{if(!s.lehre){s.lehre=1;s.kr+=3;s.ges+=3;store()}auswahl()};
// Zurück: Schlacht oder Lager, dann Kartenauswahl, dann nach Hause
const oben0=()=>ph==='start'&&$('zettel').hidden,zurueck=()=>{if(oben0())heim();else if(s.lehre)auswahl();else titel()};$('back').onclick=zurueck;if(window.Zurueck)Zurueck.an({tiefe:()=>oben0()?1:2,schritt:zurueck});Sound.button($('snd'));document.addEventListener('contextmenu',e=>e.preventDefault());
// Aus Versehen herausgewischt? Innerhalb einer Viertelstunde steht die Schlacht wieder genauso da und wartet auf „Weiter“
const HIER='spielkiste.armeen-hier.'+ICH;
function sichern(){loslassen();if(ph==='fall')schluss();const z={t:Date.now(),f:8,lager:ph==='lager'};
 if((ph==='kampf'||ph==='pause')&&!L.lehre.an_){const id=p=>p.u&&!p.u.tot?p.u.id:0,{t,gold,beute,sam,ki,burg,id:n}=g;z.nr=akt;z.g={t,gold,beute,sam,ki,burg,id:n};z.U=g.U.filter(u=>!u.tot).map(({v,...u})=>u);z.p=g.plaetze.map(id);z.q=g.gplaetze.map(id)}
 try{localStorage.setItem(HIER,JSON.stringify(z))}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)sichern()});addEventListener('pagehide',sichern);addEventListener('message',e=>{if(e.data==='spielkiste:leave')sichern()});
function zurueckgekehrt(){let z=null;try{z=JSON.parse(localStorage.getItem(HIER))}catch(e){}if(!z||z.f!==8||!s.lehre||Date.now()-z.t>9e5)return false;
 if(z.lager){lager();return true}if(!z.g)return false;
 seite('halt');akt=z.nr;start();ph='pause';Object.assign(g,z.g);g.U=z.U;const mit=id=>g.U.find(u=>u.id===id)||null;g.plaetze.forEach((p,i)=>p.u=mit(z.p[i]));g.gplaetze.forEach((p,i)=>p.u=mit(z.q[i]));
 burg.forEach((b,i)=>{b.stand(g.burg[i].hp/g.burg[i].max);for(const q of b.L)if(q.st){q.st=2;q.t=9;q.y=-9}});balken();[...vr.children].forEach((e,i)=>e.className=i<Math.floor(g.gold+1e-6)?'da':'');
 $('weiterspielen').onclick=()=>{auspacken();$('halt').hidden=true;ph='kampf';const a=g.sam[1].a;if(a>=0)ev('kommt',{a})};return true}
addEventListener('resize',masse);masse();let da=false;try{da=zurueckgekehrt()}catch(e){}if(!da){if(s.lehre)auswahl();else titel()}
requestAnimationFrame(bildlauf);setTimeout(()=>$('lade').remove(),200);
window.__arm={s,auswahl,lager,uebung,L,karte(n){akt=n;neu()},schritt,ev,start,neu,druck,loslassen,ren,get g(){return g},wo,pr,get lupe(){return lupe},get ph(){return ph},burg:()=>burg};
})();
