// Kräutergold: ein Haufen Kräuter, ein Preis, ein Tipp. Wer im richtigen Moment verkauft, wird steinreich.
(function(root){
'use strict';
// ---------- Preis ----------
// Jedes Kraut hat seine Laune. an = Länge und Größe eines Anstiegs, ab = wie tief ein Rücksetzer geht,
// sturz = wie leicht es nach einem Anstieg abstürzt, still = verrät den Sturz durch Stille statt durch Zittern
const KRAUT={
 klee:{f:'#7be84e',an:[1.7,3,1.18,1.5],ab:[.8,.93],sturz:.2},
 mohn:{f:'#ff5a4a',an:[2.8,4.4,1.35,1.75],ab:[.86,.96],sturz:.27,still:1},
 pilz:{f:'#ffa040',an:[.7,1.3,1.22,1.75],ab:[.62,.84],sturz:.17},
 stern:{f:'#ffe25a',an:[1.1,2.4,1.5,2.7],ab:[.55,.8],sturz:.17}};
const HZ=30;
// Eine Runde: v = Preis je Schritt (1 = Einkauf), h = wie nervös der Markt ist, gipfel = Schritt des höchsten Preises
function kurve(art,Z){const A=KRAUT[art],v=[],h=[],rd=(a,b)=>a+Z()*(b-a);let p=1,zt=0,w=0;
 const leg=(sek,ziel,form,hitze,ruhig)=>{const n=Math.max(3,Math.round(sek*HZ)),a=p;for(let i=1;i<=n;i++){const q=i/n,e=form==='steil'?Math.pow(q,1.7):form==='fall'?1-Math.pow(1-q,1.5):q*q*(3-2*q);zt++;w+=(Z()-.5)*.03-w*.12;const zi=hitze*(Math.sin(zt*1.9)*.018+Math.sin(zt*3.1)*.013);v.push(Math.max(.12,a*Math.pow(ziel/a,e)*(1+(ruhig?0:w+zi))));h.push(hitze)}p=ziel};
 leg(rd(.8,1.6),rd(.9,1.1),'weich',0);let legs=0;
 for(let lauf=0;lauf<3;lauf++){let k=0;for(;;){k++;legs++;const g=rd(A.an[2],A.an[3]),sek=rd(A.an[0],A.an[1]),st=k>(lauf?0:1)&&(p>25||Z()<A.sturz+.035*k);
   // Vor dem Sturz wird es meistens heiß, manchmal täuscht es
   const heiss=Z()<(st?.8:.2),H=heiss?rd(.65,1):rd(0,.3);leg(sek,p*g,heiss?'steil':'weich',A.still?0:H);
   if(A.still&&heiss)leg(rd(.55,.95),p*rd(.995,1.01),'weich',0,1);
   if(st){leg(rd(1.1,1.7),Math.max(.3,Math.min(p*rd(.2,.34),1.3)),'fall',.4);break}
   leg(rd(.45,1),p*rd(A.ab[0],A.ab[1]),'weich',H*.5);if(legs>16)break}
  // unten dümpeln, dann vielleicht noch ein Anlauf
  leg(rd(1.8,3.2),p*rd(.9,1.15),'weich',0);if(Z()<.45)break}
 for(let i=0;i<6;i++)leg(rd(2,3.4),rd(.45,.95),'weich',0);
 let g=0;v.forEach((x,i)=>{if(x>v[g])g=i});return{v,h,gipfel:g}}
root.Kurve={kurve,KRAUT,HZ};if(typeof document==='undefined')return;

// ---------- Werkzeug ----------
const T=THREE,H=HexeModelle,PI=Math.PI,Z=Math.random,$=i=>document.getElementById(i),hyp=Math.hypot,kl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k,RD=(a,b)=>a+Z()*(b-a);
const zf=n=>{n=Math.round(n);const d=(q,e)=>q.toLocaleString('de-DE',{maximumFractionDigits:q<10?2:q<100?1:0})+e;return n<1e5?n.toLocaleString('de-DE'):n<1e6?d(n/1e3,' Tsd.'):n<1e9?d(n/1e6,' Mio.'):n<1e12?d(n/1e9,' Mrd.'):d(n/1e12,' Bio.')};
const SP='spielkiste.kraeutergold';let s=null;try{s=JSON.parse(localStorage.getItem(SP))}catch(e){}if(!s||s.v!==1)s={v:1,gold:0,runde:0};s.gold+=s.offen||0;s.offen=0;// wer mitten in einer Runde geht, bekommt seinen Einsatz zurück
const store=()=>{try{localStorage.setItem(SP,JSON.stringify(s))}catch(e){}};
const DAT={muenze:'hafen/ding',plumps:'igel/plumps-1',haufen:'wortgarten/pop',knall:'schach/fall',gross:'park/win',weh:'happs/pop',wusch:'pfeile/whoosh',giessen:'murmeln/pour'},puffer={},roh={};for(const k in DAT)fetch('../sfx/'+DAT[k]+'.mp3').then(r=>r.ok?r.arrayBuffer():null).then(a=>{if(a)roh[k]=a}).catch(()=>{});
const letzt={},knoten=()=>window.Sound&&Sound.knoten&&Sound.knoten();
function ton(n,v=1,r=1){const k=knoten();if(!k)return;if(roh[n]){const a=roh[n];roh[n]=null;k.ctx.decodeAudioData(a,b=>{puffer[n]=b;ton(n,v,r)},()=>{});return}const b=puffer[n],t=k.ctx.currentTime;if(!b||t-(letzt[n]||-1)<.03)return;letzt[n]=t;const q=k.ctx.createBufferSource(),g=k.ctx.createGain();q.buffer=b;q.playbackRate.value=r;g.gain.value=v*.6;q.connect(g).connect(k.master);q.start()}
function klang(f,t,v,d,typ='sine',f2){const k=knoten();if(!k)return;const o=k.ctx.createOscillator(),g=k.ctx.createGain(),z=k.ctx.currentTime+t;o.type=typ;o.frequency.setValueAtTime(f,z);if(f2)o.frequency.exponentialRampToValueAtTime(f2,z+d);g.gain.setValueAtTime(0,z);g.gain.linearRampToValueAtTime(v,z+.006);g.gain.exponentialRampToValueAtTime(.0001,z+d);o.connect(g).connect(k.master);o.start(z);o.stop(z+d+.02)}
// Der Preis ist zu hören: je höher, desto höher der Ton
const LEI=[0,2,4,7,9],hoch=p=>{const n=Math.round(kl(Math.log2(p)*7+7,0,30));return 196*Math.pow(2,(n/5|0)+LEI[n%5]/12)};

// ---------- Bild: Hexenhaus, Goldberg, Kräuterhaufen ----------
const ren=new T.WebGLRenderer({canvas:$('cv'),antialias:true,powerPreference:'high-performance'});ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;
const sz=new T.Scene();sz.background=new T.Color(0x241a4a);const cam=new T.PerspectiveCamera(24,1,40,2400);
const hemi=new T.HemisphereLight(0xcfc4ff,0x5a5a80,1.7),so=new T.DirectionalLight(0xffe0b0,2.1);so.position.set(-140,260,220);so.castShadow=true;so.shadow.mapSize.set(1024,1024);so.shadow.bias=-.0012;so.shadow.normalBias=1.1;{const c=so.shadow.camera;c.left=-150;c.right=150;c.top=150;c.bottom=-120;c.near=50;c.far=700}sz.add(hemi,so,so.target);
const wiese=new T.Mesh(new T.CircleGeometry(250,60).rotateX(-PI/2),new T.MeshLambertMaterial({color:0x3f8a4e}));wiese.receiveShadow=true;sz.add(wiese);const platz=new T.Mesh(new T.CircleGeometry(96,48).rotateX(-PI/2).scale(1.25,1,.8),new T.MeshLambertMaterial({color:0xc79a66}));platz.position.set(0,.4,22);platz.receiveShadow=true;sz.add(platz);
const stell=(n,f,x,z,k=1,d=0)=>{const g=H.netz(n,f,{empf:1,schw:3});g.position.set(x,0,z);g.scale.setScalar(k);g.rotation.y=d;sz.add(g);return g};
stell('haus',H.haus.ganz,-44,-48,.86,.2);stell('lat',H.laterne,-96,24);[['tanne',-128,-60,1],['rund',98,-84,1.1],['tanne',52,-116,1.1],['eiche',138,-46,1],['tanne',-14,-128,1.05],['rund',-150,-10,.8],['tanne',150,20,.8]].forEach(([n,x,z,k])=>stell('b'+n,H.BAUM[n],x,z,k,x));
[[-112,52],[104,60],[-84,78],[120,30]].forEach(([x,z],i)=>stell('p'+i,b=>H.pilzchen(b,0,0,0,1.4,i%2?0xff9a3c:0xe2483d),x,z));
// Hexe, steht neben dem Haufen und fiebert mit
const hexe=new T.Group(),HT={};for(const[k,y]of[['leib',4],['kopf',17.4],['hut',27.4]]){const g=H.netz('hx'+k,H.HEXE[k],{schw:2.6});g.position.y=y;hexe.add(g);HT[k]=g}hexe.position.set(-50,0,50);hexe.rotation.y=.35;hexe.scale.setScalar(1.25);sz.add(hexe);
// Berge aus vielen gleichen Dingen: der i-te Platz liegt auf der nächsten Schale eines Kegels
const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),V=new T.Vector3(),S=new T.Vector3();
function schale(i,c,steil){const h=c*Math.cbrt(i+1),r=Math.sqrt(Z())*h/steil,a=i*2.399+Z()*.7;return[Math.cos(a)*r,Math.max(0,h-r*steil)*.92,Math.sin(a)*r*.85,a]}
const inst=(name,f,n,schw)=>{const q=H.hol(name,f,schw||1.8),a=new T.InstancedMesh(q.g,PM.MAT,n),b=new T.InstancedMesh(q.k,PM.KON,n);b.instanceMatrix=a.instanceMatrix;for(const m of[a,b]){m.frustumCulled=false;m.count=0;sz.add(m)}a.castShadow=true;a.receiveShadow=true;return{a,b,zeig(k){a.count=b.count=k;a.instanceMatrix.needsUpdate=true}}};
const GN=700,GX=46,GZ=-6,berg=inst('mz',H.muenze,GN),bergP=Array.from({length:GN},(_,i)=>schale(i,7,.78));bergP.forEach((p,i)=>{M.compose(V.set(GX+p[0],p[1]+.4,GZ+p[2]),Q.setFromEuler(E.set(RD(-.45,.45),RD(0,6),RD(-.45,.45))),S.setScalar(1));berg.a.setMatrixAt(i,M)});
const bergN=g=>g<1?0:Math.min(GN,Math.round(6+Math.pow(Math.log10(g+1),2.35)*9)),bergH=()=>7*Math.cbrt(bergIst+1);let bergIst=bergN(s.gold);
// Der Kräuterhaufen
const HN=44,HX=0,HZ0=66,haufen={};for(const k in KRAUT)haufen[k]=inst('kr'+k,H.KRAUT[k],HN,2.4);const hp=Array.from({length:HN},(_,i)=>{const p=schale(i,6.2,1.05);return{x:p[0],y:p[1],z:p[2],a:p[3],n:RD(-.5,.5),w:Z()*6}});
// Regen aus Münzen und fliegende Kräuter
const RN=260,regenI=inst('mzr',H.muenze,RN),regen=[];

const TV=new T.Vector3(),pr=(x,y,z)=>{TV.set(x,y,z).project(cam);return[(TV.x+1)/2*cw,(1-TV.y)/2*ch]};
let cw=1,ch=1,kx=null,dpr=1;
function masse(){cw=innerWidth;ch=innerHeight;dpr=Perf.dpr(2.5);ren.setPixelRatio(dpr);ren.setSize(cw,ch,false);PM.strich.value.set(2.1/cw,2.1/ch);cam.aspect=cw/ch;const c=$('kurve');c.width=cw*dpr;c.height=ch*dpr;kx=c.getContext('2d')}
let wackel=0;function kamera(){const a=cw/ch,f=Math.tan(cam.fov*PI/360),W=a<.8?172:215,d=Math.max(W/2/(f*a),250/2/f),n=.33,w=()=>wackel>0?RD(-1,1)*wackel*7:0,vis=2*d*f;// die Szene sitzt in der unteren Bildhälfte
 const y=vis*.305;cam.position.set(w(),y+d*Math.sin(n)+w(),d*Math.cos(n)+20);cam.lookAt(0,y,20);cam.near=d*.3;cam.far=d*3;cam.updateProjectionMatrix();cam.updateMatrixWorld()}
addEventListener('resize',masse);

// ---------- Ablauf ----------
// kommt: der neue Haufen fällt herein. lauf: der Preis läuft. weg: verkauft, die Kurve zeigt, was noch gekommen wäre
let ph='start',t=0,zeit=0,K=null,art='klee',ein=10,pos=0,vk=null,ghost=0,maxY=2.2,goldZ=s.gold,urteil=0,tick=0,flug=null,seltenT=0;
const wert=()=>{const i=Math.min(K.v.length-1,pos);return mix(K.v[i|0],K.v[Math.min(K.v.length-1,(i|0)+1)],i%1)},heiss=()=>K.h[Math.min(K.h.length-1,pos|0)]||0;
function neu(){ph='kommt';t=0;s.runde++;const n=s.runde;art=n<=3?'klee':n===4?'mohn':n===6?'pilz':n===5||(n>8&&Z()<.12)?'stern':['klee','mohn','pilz'][Z()*(n<6?2:3)|0];
 // Die Hälfte vom Gold steckt im nächsten Haufen, der Rest ist sicher
 ein=s.gold<40?10:Math.round(s.gold*.5);if(s.gold>=40){s.gold-=ein;s.offen=ein;for(let i=0;i<14;i++)wirf(GX+RD(-14,14),bergH()*.6,GZ,HX+RD(-14,14),2,HZ0+RD(-6,8),.45+i*.02,i*.02,1);ton('wusch',.3)}
 do{K=kurve(art,Z)}while(n<=2&&(K.v[K.gipfel]<2.3||K.v[K.gipfel]>5));pos=0;maxY=2.2;vk=null;urteil=0;$('urteil').className='';flug=null;
 for(const k in haufen)haufen[k].zeig(0);if(art==='stern'){seltenT=2;$('selten').className='an';[523,659,784,1047,1319].forEach((f,i)=>klang(f,i*.09,.14,.6,'triangle'))}}
// Eine Münze im Bogen von a nach b
function wirf(x,y,z,X,Y,ZZ,l,warte,s1=1,da){if(regen.length<RN)regen.push({x,y,z,X,Y,Z:ZZ,l,t:-warte,h:RD(20,50),d:RD(4,12),s:s1,da})}
function verkaufe(){const m=wert(),l=Math.max(1,Math.round(ein*m)),bis=Math.max(...K.v.slice(0,(pos|0)+1));ph='weg';t=0;vk={p:pos,m,l,ende:0};ghost=pos;
 // Wie gut war der Moment? Gemessen am Gipfel des ganzen Verlaufs
 const g=K.v[K.gipfel],q=m/g;vk.q=q;vk.frueh=K.gipfel>pos;vk.g=g;const gut=kl((m-.8)/3);
 flug=0;ton('giessen',.5,1.2);wackel=.12+gut*.5;ton('knall',.5+gut*.5,1.1-gut*.4);klang(130,0,.2+gut*.2,.5,'sine',40);[0,1,2,3].slice(0,1+Math.ceil(gut*3)).forEach(i=>klang(hoch(m)*[1,1.25,1.5,2][i],i*.05,.17,.5,'triangle'));
 const n=Math.round(16+gut*150),alt=bergIst,ziel=bergN(s.gold+l),H1=bergH()+8;s.gold+=l;s.offen=0;let da=0;for(let i=0;i<n;i++){const a=Z()*6.28,r=Z()*(12+H1*.7);wirf(HX+RD(-10,10),18,HZ0,GX+Math.cos(a)*r,Math.max(2,H1-r*.8),GZ+Math.sin(a)*r*.8,.75+Z()*.35,i*(.9/n)*(.6+gut),1,()=>{da++;bergIst=Math.round(mix(alt,ziel,da/n));goldZ=mix(s.gold-l,s.gold,da/n);if(da%3===1)ton('muenze',.34,.85+da/n*.7+Z()*.05)})}
 if(!n)goldZ=s.gold;const e=$('plus');e.textContent='+'+zf(l);e.className='';void e.offsetWidth;e.className='an'+(gut>.6?' gross':'');store()}
function tipp(){if(ph==='lauf'&&t>.25)verkaufe();else if(ph==='weg'&&urteil&&t>vk.ende+.35)neu()}
$('flaeche').addEventListener('pointerdown',e=>{e.preventDefault();tipp()});addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat&&ph!=='start'){e.preventDefault();tipp()}if(e.key==='Escape')zurueck()});

// ---------- Kurve ----------
const sterne=Array.from({length:34},()=>[Z(),Z(),Z(),1+Z()*2]),gruen=[125,240,110],rot=[255,95,90],goldF=[255,210,70],misch=(a,b,k)=>`rgb(${a.map((x,i)=>Math.round(mix(x,b[i],k))).join()})`;
function male(){const c=kx;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,cw,ch);for(const q of sterne){const y=q[1]*ch*.33;c.globalAlpha=.35+.3*Math.sin(zeit*q[3]+q[2]*9);c.fillStyle='#fff3d0';c.beginPath();c.arc(q[0]*cw,y,1+q[2],0,7);c.fill()}c.globalAlpha=1;if(!K||ph==='start')return;const B=Math.min(cw,900),L=(cw-B)/2+10,oben=130,unten=ch*.50,b=B-20,kopf=ph==='weg'?Math.max(ghost,vk.p):pos;
 const sicht=ph==='weg'?Math.max(9*HZ,kopf):9*HZ,s0=Math.max(0,kopf-sicht),X=i=>L+(i-s0)/sicht*b*(ph==='weg'?.94:.72),Y=v=>unten-v/maxY*(unten-oben);
 let m=2.2;for(let i=s0|0;i<=kopf;i+=2)m=Math.max(m,(K.v[i]||0)*1.16);maxY+=(m-maxY)*.12;
 // Einkauf: darüber gewinnt man, darunter verliert man
 const y1=Y(1);c.setLineDash([3,9]);c.lineCap='round';c.lineWidth=3;c.strokeStyle='rgba(255,240,200,.55)';c.beginPath();c.moveTo(L,y1);c.lineTo(L+b,y1);c.stroke();c.setLineDash([]);
 const zieh=(a,e,f)=>{c.beginPath();for(let i=Math.max(a,s0);i<e;i++){const x=X(i),y=Y(K.v[i|0]);i===Math.max(a,s0)?c.moveTo(x,y):c.lineTo(x,y)}const y=Y(mix(K.v[Math.min(K.v.length-1,e|0)],K.v[Math.min(K.v.length-1,(e|0)+1)],e%1));c.lineTo(X(e),y);return y};
 const echt=vk?vk.p:pos,v=vk?vk.m:wert(),hz=vk?0:heiss(),f=v<1?misch(goldF,rot,kl((1-v)*2.5)):misch(gruen,goldF,kl((v-1)/2.5));
 if(vk&&ghost>vk.p){zieh(vk.p,Math.min(ghost,K.v.length-1));c.strokeStyle='rgba(215,205,255,.5)';c.lineWidth=5;c.lineJoin='round';c.setLineDash([2,10]);c.stroke();c.setLineDash([])}
 let y=zieh(s0,echt);c.lineJoin='round';const xe=X(echt);c.save();c.lineTo(xe,unten+6);c.lineTo(X(s0),unten+6);c.closePath();const g=c.createLinearGradient(0,Y(maxY),0,unten);g.addColorStop(0,f.replace('rgb','rgba').replace(')',',.42)'));g.addColorStop(1,f.replace('rgb','rgba').replace(')',',0)'));c.fillStyle=g;c.fill();c.restore();
 zieh(s0,echt);c.strokeStyle='rgba(20,10,45,.75)';c.lineWidth=12;c.stroke();zieh(s0,echt);c.strokeStyle=f;c.lineWidth=6;c.stroke();
 // Kopf der Linie
 const pu=1+(vk?0:Math.sin(zeit*(8+hz*22))*(.08+hz*.22));let r=11*pu;c.fillStyle=f.replace('rgb','rgba').replace(')',',.3)');c.beginPath();c.arc(xe,y,r*2.1,0,7);c.fill();c.fillStyle='#fff8e0';c.beginPath();c.arc(xe,y,r*.8,0,7);c.fill();
 // Gipfel zeigen, wenn man ihn verpasst hat
 if(vk&&urteil&&vk.q<.93){const gx=X(K.gipfel),gy=Y(vk.g);if(gx>L-4){c.fillStyle='#ffd84a';c.strokeStyle='#281845';c.lineWidth=5;c.beginPath();c.arc(gx,gy,8,0,7);c.stroke();c.fill();c.font='800 22px Spielschrift,serif';c.textAlign='center';const tx=kl(gx,L+50,L+b-50);c.lineWidth=6;c.strokeText(zf(ein*vk.g),tx,gy-18);c.fillText(zf(ein*vk.g),tx,gy-18)}}
 // Was der Haufen jetzt bringt
 const e=$('wert');if(ph==='lauf'){const w=zf(ein*v);if(e.textContent!==w)e.textContent=w;const h=hz*2.4,ho=e.offsetHeight||50,gz=1+kl((v-1)/8,0,.4),br=e.offsetWidth/2,bz=br*gz+10,x=kl(xe,bz,cw-bz);e.style.transform=`translate(${(x-br+RD(-h,h)).toFixed(1)}px,${Math.max(118,y-ho-24+RD(-h,h)).toFixed(1)}px) scale(${gz.toFixed(3)})`;e.style.color=f;e.style.opacity=1}else e.style.opacity=0}

// ---------- Zeitschritt ----------
function schritt(dt){zeit+=dt;t+=dt;wackel=Math.max(0,wackel-dt);if(seltenT>0&&(seltenT-=dt)<=0)$('selten').className='';PM.zeit.value=zeit;const I=haufen[art];let jy=0,zitter=0;
 if(ph==='kommt'){if(t>.15&&t-dt<=.15)ton('haufen',.6,.8);if(t>.95){ph='lauf';t=0}}
 else if(ph==='lauf'){const v0=wert();pos=Math.min(K.v.length-2,pos+dt*HZ);const v=wert(),hz=heiss();zitter=hz;
  // Töne im Takt des Preises, bei Nervosität schneller
  tick-=dt;if(tick<=0){const st=KRAUT[art].still&&Math.abs(K.v[Math.min(K.v.length-1,(pos|0)+3)]/v-1)<.004;tick=st?.3:.2-.1*hz;if(!st)klang(hoch(v),0,.075+.05*hz,.22,'triangle');if(hz>.5)klang(70,0,.16,.1,'sine',45)}
  if(v<v0*.985&&!(tick>9)){hexe.weh=.5}if(v<v0*.97&&zeit-(schritt.w||0)>1.4){schritt.w=zeit;klang(520,0,.14,.6,'triangle',130);ton('weh',.35,.7)}
  jy=v>1?Math.abs(Math.sin(zeit*(4+v)))*Math.min(9,(v-1)*4):0}
 else if(ph==='weg'){// die Kurve läuft geisterhaft weiter bis zum Gipfel oder ein Stück danach
  if(!vk.ende){const bis=Math.min(K.v.length-2,Math.max(K.gipfel+HZ*.8,vk.p+HZ*3)),sp=Math.max(HZ*3.2,(bis-vk.p)/2);if(t>.45)ghost=Math.min(bis,Math.max(ghost,vk.p)+dt*sp);
   if(ghost>=bis&&t>1.5){vk.ende=t;urteil=1;const u=$('urteil'),q=vk.q;u.textContent=q>=.93?'Spitze!':q>=.75?'Gut!':vk.frueh?'Zu früh!':'Zu spät!';u.className='an '+(q>=.93?'top':q>=.75?'gut':'weh');if(q>=.93){ton('gross',.8);wackel=.3;for(let i=0;i<90;i++)wirf(RD(-90,90),RD(190,260),RD(-40,40),RD(-95,95),1,RD(-10,90),.9+Z()*.6,Z()*.8,1)}else if(q<.75){klang(330,0,.13,.25,'triangle',300);klang(262,.2,.13,.45,'triangle',230)}else klang(784,0,.14,.4,'triangle')}}
  jy=vk.q>.75?Math.abs(Math.sin(zeit*9))*11:0;if(vk.m<1||urteil&&vk.q<.5)hexe.weh=.3;if(vk.ende&&t>vk.ende+1.7&&!regen.some(r=>r.da))neu()}
 // Haufen: fällt herein, wippt mit dem Preis, fliegt beim Verkauf davon
 if(ph!=='start'){const vv=ph==='lauf'?wert():1,n=Math.min(HN,20+s.runde*3+bergIst/20|0),gr=(1.02+Math.min(.35,n/200));if(flug!=null)flug+=dt;for(let i=0;i<n;i++){const p=hp[i];let x=p.x*gr,y=p.y*gr,z=p.z*gr,k=gr*.95;if(ph==='kommt'){const q=kl((t-.1-i*.006)/.38);y+=(1-q*q)*150;if(q<=0)k=0}else if(ph==='lauf'){y+=Math.max(0,Math.sin(zeit*(6+zitter*24)+p.w))*(.3+zitter*2.6)+(vv>1?Math.min(3,(vv-1))*Math.abs(Math.sin(zeit*5+p.w)):0);if(vv<1)k*=mix(.8,1,vv)}else if(flug!=null){const q=flug*1.6;y+=q*130+q*q*160;x+=p.x*q*3.2+Math.sin(p.w)*q*18;z+=p.z*q*2;k*=Math.max(0,1-q*.8)}
   M.compose(V.set(HX+x,y,HZ0+z),Q.setFromEuler(E.set(p.n*.7,p.a+(flug||0)*8,p.n)),S.setScalar(Math.max(.001,k)));I.a.setMatrixAt(i,M)}I.zeig(n)}
 let j=0;for(let i=regen.length;i--;){const r=regen[i];r.t+=dt;if(r.t<0)continue;const q=Math.min(1,r.t/r.l);if(q>=1){regen[i]=regen[regen.length-1];regen.pop();r.da&&r.da();continue}M.compose(V.set(mix(r.x,r.X,q),mix(r.y,r.Y,q)+Math.sin(q*PI)*r.h,mix(r.z,r.Z,q)),Q.setFromEuler(E.set(r.t*r.d,r.t*3,r.t*r.d*.7)),S.setScalar(1.25*r.s));regenI.a.setMatrixAt(j++,M)}regenI.zeig(j);
 berg.zeig(Math.min(GN,bergIst));hexe.weh=Math.max(0,(hexe.weh||0)-dt);const w=hexe.weh>0;hexe.position.y+=((w?0:jy)-hexe.position.y)*Math.min(1,dt*16);HT.kopf.rotation.x+=((w?.4:-.18)-HT.kopf.rotation.x)*Math.min(1,dt*10);HT.kopf.rotation.y=w?Math.sin(zeit*13)*.3:.15;HT.hut.rotation.x=HT.kopf.rotation.x;hexe.rotation.z=zitter*Math.sin(zeit*40)*.05;hexe.scale.y=1.25*(w?.93:1);
 if(ph!=='weg')goldZ+=(s.gold-goldZ)*Math.min(1,dt*6);if(Math.abs(goldZ-s.gold)<.6)goldZ=s.gold;const g=zf(goldZ),e=$('geld').lastChild;if(e.textContent!==g)e.textContent=g;
 // Beim allerersten Mal zeigt eine Hand auf den Haufen, sobald es sich lohnt
 const hd=$('hand'),an=ph==='lauf'&&s.runde<=2&&wert()>1.55;hd.hidden=!an;if(an){const p=pr(HX+6,14,HZ0+10);hd.style.transform=`translate(${p[0]}px,${p[1]}px)`}}
let vor=0;function lauf(dt){schritt(dt);kamera();ren.render(sz,cam);male()}
function bild(z){requestAnimationFrame(bild);const dt=Math.min(.05,(z-vor)/1e3||0);vor=z;if(document.hidden||window.__halt)return;lauf(dt)}
function zurueck(){store();if(parent!==window)parent.postMessage('spielkiste:home','*');else location.href='../index.html'}
$('back').onclick=zurueck;if(window.Zurueck)Zurueck.an({tiefe:()=>1,schritt:zurueck});Sound.button($('snd'));addEventListener('pagehide',store);document.addEventListener('contextmenu',e=>e.preventDefault());
masse();requestAnimationFrame(bild);$('los').onclick=()=>{$('start').remove();neu()};setTimeout(()=>$('lade').remove(),200);
window.__kg={s,lauf,schritt,berg:()=>bergIst=bergN(s.gold),tipp,get ph(){return ph},get pos(){return pos},get K(){return K},wert:()=>wert(),get vk(){return vk},neu,setz(a){art=a}};
})(typeof window!=='undefined'?window:globalThis);
