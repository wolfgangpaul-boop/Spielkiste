// Meeresgrund – die Krake kommt zu Besuch: Gute Schüsse drehen den Strudel in der Tischmitte immer schneller,
// dann taucht sie dort groß auf und versperrt den Weg. Jeder Treffer an Kopf oder Arm kitzelt sie, bis sie loslacht
// und zwei weitere Kugeln hergibt. Unterwegs schnappt sie sich einmal die Kugel und legt sie auf einen Flipper.
(()=>{
const RP=globalThis.RP,T=RP.T,S=RP.S,G=RP.G,PI=Math.PI,TAU=PI*2,hyp=Math.hypot;
const CX=188,CY=662,HR=36,N=20,NEED=7,NEXT=22,STAY=34,SAFE=14;
const say=(t,o)=>RP.say&&RP.say(t,o),sfx=n=>ton(n),fx=(...a)=>RP.fx&&RP.fx(...a);
// eigene Stimme (sfx/flipper/krake-*.mp3), läuft über den Tonausgang der Tischmusik und achtet auf den Ton-Knopf
const ROH={},TON={};if(typeof document!=='undefined')for(const n of['auf','hihi','lacht'])fetch('../sfx/flipper/krake-'+n+'.mp3').then(r=>r.ok?r.arrayBuffer():null).then(a=>{if(a)ROH[n]=a}).catch(()=>{});
function ton(n){const c=RP._mus&&RP._mus.ctx,k=n.slice(6);if(!c)return;try{if(((JSON.parse(localStorage.getItem('spielkiste.sound'))||{}).mode||0)===2)return}catch(e){}
 const los=b=>{const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.playbackRate.value=k==='hihi'?.92+Math.random()*.2:1;g.gain.value=.8;s.connect(g);g.connect(c.destination);s.start()};
 if(TON[k])los(TON[k]);else if(ROH[k]){const a=ROH[k];delete ROH[k];c.decodeAudioData(a,b=>{TON[k]=b;los(b)},()=>{})}}
// Zustand: ph = weg | kommt | da | lacht | geht; k = wie weit aufgetaucht (0..1)
const K=RP.gast={ph:'weg',t:0,k:0,charge:0,need:NEED,hits:0,face:0,faceT:0,wob:0,grab:null,grabbed:false,cool:0,spin:0,spinV:.25,visits:0,
 arms:[[-.35,1],[PI+.35,-1],[.55,1],[PI-.55,-1]].map(([a,s],i)=>({a,s,i,out:0,rest:0,pts:Array.from({length:N+1},()=>[CX,CY]),tip:{x:CX,y:CY,r:11,e:.5,k:10+i,tag:'krake',on:false}}))};
const head={x:CX,y:CY,r:HR,e:.72,k:0,tag:'krake',on:false};
S.extra=[head,...K.arms.map(a=>a.tip)];
const ziel=()=>Math.min(10,4+2*K.visits); // erster Besuch sechs Treffer, danach acht, dann zehn
const up=()=>K.ph!=='weg';

// Ein Arm als Kette kurzer Glieder: unten kräftig, zur Spitze hin eingerollt; dieselbe Kette dient Bild und Physik
function pose(a){const len=5.9*a.out*Math.min(1,K.k*1.2),tm=S.time;let x=CX,y=CY+4,w=a.a+.13*Math.sin(tm*1.5+a.i*1.9);
 for(let i=0;i<=N;i++){a.pts[i][0]=x;a.pts[i][1]=y;const u=i/N;w+=a.s*(.03-.5*u*u*u)+.1*Math.sin(tm*2.6-i*.42+a.i*2.3)*(.4+u);x+=Math.cos(w)*len;y+=Math.sin(w)*len}
 const p=a.pts[Math.round(N*.8)];a.tip.x=p[0];a.tip.y=p[1];a.tip.on=(K.ph==='da')&&a.out>.8}

function charge(n){if(up())return;K.charge+=n}
const near=r=>S.balls.some(b=>(b.st==='free'||b.st==='held')&&hyp(b.x-CX,b.y-CY)<r);
function come(){K.ph='kommt';K.t=0;K.hits=0;K.face=0;K.grabbed=false;K.visits++;K.charge=0;K.arms.forEach(a=>{a.out=0;a.rest=0});T.magnet.pull=false;
 sfx('krake-auf');fx('shake',7);say('DIE KRAKE KOMMT!',{dur:2.2,big:true,anim:'krake'});RP.music&&!G.mode&&!G.mb&&RP.music('mode')}
function leave(){if(K.ph==='geht'||!up())return;K.ph='geht';K.t=0;K.need=NEXT+4*Math.min(4,K.visits);K.grab=null;head.on=false;if(RP.music&&!G.mb&&!G.mode)RP.music('main')}
function laugh(){K.ph='lacht';K.t=0;K.face=2;K.grab=null;RP.slow=.55;RP.add(25000);sfx('krake-lacht');fx('shake',9);fx('firework',CX,CY-30);
 say('SIE LACHT! 25.000',{dur:2.6,big:true,anim:'krake'})}
// Sie gibt zwei Kugeln her (höchstens drei gleichzeitig im Spiel)
function gift(){for(const s of[-1,1]){if(S.balls.length>=3)break;const b=RP.newBall({x:CX+s*46,y:CY-40});b.st='free';b.vx=s*190;b.vy=-430;fx('splash',b.x,b.y)}
 if(S.balls.length>1){if(!G.mb){G.mb='krake';G.jack=4000}G.saver=Math.max(G.saver,S.time+10);RP.music&&RP.music('multi')}}
function tickle(b,k){if(K.ph!=='da'||K.cool>0)return;K.cool=.28;K.hits++;K.wob=1;RP.add(1000+250*K.hits);fx('splash',b.x,b.y);sfx('krake-hihi');
 if(k>=10){const a=K.arms[k-10];a.rest=7} // der gekitzelte Arm zieht sich ein und gibt den Weg frei
 const left=ziel()-K.hits;K.face=1;K.faceT=1.1;
 if(left<=0){laugh();return}
 fx('pop',CX,CY-34,'HIHI!');say(left===1?'NOCH EINMAL KITZELN':'NOCH '+left+'-MAL KITZELN',{dur:1.6});
 if(!K.grabbed&&K.hits>=3&&b.st==='free'){ // einmal je Besuch schnappt sie sich die Kugel
  K.grabbed=true;K.face=3;K.faceT=2;const s=b.x<CX?-1:1,a0=Math.atan2(b.y-CY,b.x-CX),P=[[b.x,b.y]];
  for(let i=1;i<=7;i++){const a=a0-s*i*.8;P.push([CX+70*Math.cos(a),CY+62*Math.sin(a)])}
  const end=P[P.length-1][0]<CX?60:316;P.push([end===60?92:284,770],[end,862]);
  K.grab=b;RP.slow=.3;RP.ride(b,RP.mkPath(P,8),{v:430,done:q=>{K.grab=null;q.vx=0;q.vy=110;q.cool=.2}});say('GESCHNAPPT!',{dur:1.3,big:true})}}

RP.onEvent((n,b,a)=>{
 if(n==='krake')tickle(b,a);
 else if(n==='rampOut'||n==='scoop')charge(1);
 else if(n==='drop'||n==='shoot')charge(.4);
 else if(n==='sensor'&&(a.id==='orbL'||a.id==='orbR')&&b.vy<0)charge(1)});

const new0=RP.newGame;RP.newGame=()=>{Object.assign(K,{ph:'weg',t:0,k:0,charge:0,need:NEED,hits:0,grab:null,wob:0,visits:0,cool:0});S.extra.forEach(c=>c.on=false);G.gast='';new0()};
const upd0=RP.update;RP.update=dt=>{const m0=G.mode,t0=m0&&m0.t;upd0(dt);
 if(up()&&m0&&G.mode===m0)m0.t=t0; // solange sie da ist, steht die Uhr des Auftrags
 K.t+=dt;K.cool=Math.max(0,K.cool-dt);K.wob=Math.max(0,K.wob-dt*1.6);if(K.faceT>0&&(K.faceT-=dt)<=0&&K.ph==='da')K.face=0;
 const f=Math.min(1,K.charge/K.need),v=up()?5.5:.25+f*f*4;K.spinV+=(v-K.spinV)*Math.min(1,dt*2);K.spin+=K.spinV*dt;
 if(K.ph==='weg'){if(K.charge>=K.need&&G.state==='play'&&!G.cup&&!G.mb&&!G.tilt&&!near(92))come()}
 else if(K.ph==='kommt'){const u=Math.min(1,Math.max(0,(K.t-.7)/.8));K.k=u<1?1-Math.pow(1-u,3)*(1+.4*Math.sin(u*9)):1;
  if(K.t>.7&&!K.sp){K.sp=1;for(let i=0;i<4;i++)fx('splash',CX+(i-1.5)*26,CY-10)}
  if(K.t>1.7&&!near(HR+12)){K.ph='da';K.t=0;K.sp=0;head.on=true;say('KITZLE SIE!',{dur:2,big:true})}}
 else if(K.ph==='da'){head.on=true;if(K.t<SAFE&&!G.tilt)G.saver=Math.max(G.saver,S.time+3);if(K.t>STAY&&!K.grab){say('SIE TAUCHT WIEDER AB',{dur:2});leave()}}
 else if(K.ph==='lacht'){K.wob=1;if(K.t>1&&!K.gave){K.gave=1;gift()}if(K.t>2.6){K.gave=0;leave()}}
 else if(K.ph==='geht'){K.k=Math.max(0,1-K.t/.8);if(K.t>=.8){K.ph='weg';K.k=0;fx('splash',CX,CY);if(G.magnet)T.magnet.pull=true}}
 if(up()&&(G.state!=='play'||G.tilt)&&K.ph!=='geht'){K.gave=0;K.sp=0;leave()}
 G.gast=K.ph==='da'?'KITZLE DIE KRAKE '+K.hits+'/'+ziel():'';
 if(up()){T.magnet.pull=false;for(const a of K.arms){if(a.rest>0)a.rest-=dt;const w=a.rest>0?.38:1;a.out+=(w-a.out)*Math.min(1,dt*(a.rest>0?7:3));pose(a)}}
 else for(const c of S.extra)c.on=false};

// ---------- Zeichnen ----------
const armTex=(g,api,pts,w0,w1)=>{const q=api.tex('wand_arm');if(!q)return;const n=pts.length-1,sc=q.h/w0;
 g.lineCap='round';g.lineJoin='round';g.strokeStyle='rgba(2,10,22,.3)';g.lineWidth=(w0+w1)*.5;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0]+5,p[1]+9):g.moveTo(p[0]+5,p[1]+9));g.stroke();
 let s=0;for(let i=0;i<n;i++){const a=pts[i],b=pts[i+1],dx=b[0]-a[0],dy=b[1]-a[1],l=hyp(dx,dy);if(l<.2)continue;const u=i/n,w=w0+(w1-w0)*Math.pow(u,1.25);
  g.save();g.translate(a[0],a[1]);g.rotate(Math.atan2(dy,dx));g.drawImage(q.c,q.pad+s%(q.w-l*sc-8),q.pad,(l+2)*sc,q.h,-1,-w/2,l+2.4,w);g.restore();s+=l*sc}
 const e=pts[n];g.fillStyle='#a417b4';g.beginPath();g.arc(e[0],e[1],w1/2,0,TAU);g.fill()};
RP.gastUnder=(g,api)=>{ // der Strudel dreht sich, je mehr gute Schüsse, desto schneller
 const q=api.tex('strudel');if(!q)return;g.save();g.beginPath();g.arc(CX,CY,63,0,TAU);g.clip();g.translate(CX,CY);g.rotate(K.spin);const f=150/q.w;g.drawImage(q.c,-(q.w/2+q.pad)*f,-(q.h/2+q.pad)*f,q.c.width*f,q.c.height*f);g.restore();
 const c=up()?1:Math.min(1,K.charge/K.need);if(c>.3)api.lite(g,()=>api.glow(g,'cyan',CX,CY,95,(c-.3)*.5*(.8+.2*Math.sin(api.clock*6))))};
RP.gastOver=(g,api)=>{if(!up()||K.k<=.01)return;const k=K.k,lach=K.ph==='lacht',tm=api.clock;
 if(lach)api.lite(g,()=>api.glow(g,'gold',CX,CY,150,.5+.15*Math.sin(tm*12)));
 for(const a of K.arms)armTex(g,api,a.pts,28*Math.min(1,k),7);
 if(K.grab&&K.grab.st==='ride'){const b=K.grab,P=[];const mx=(CX+b.x)/2+(b.y-CY)*.28,my=(CY+b.y)/2-(b.x-CX)*.28;for(let i=0;i<=22;i++){const u=i/22,v=1-u;P.push([v*v*CX+2*v*u*mx+u*u*b.x,v*v*CY+2*v*u*my+u*u*b.y])}armTex(g,api,P,28,11)}
 const bob=Math.sin(tm*2)*1.6,j=lach?Math.sin(tm*34)*2.2:0,w=K.wob,sx=1+w*.1*Math.sin(tm*26),sy=1-w*.1*Math.sin(tm*26);
 g.save();g.fillStyle='rgba(2,10,22,.34)';g.beginPath();g.ellipse(CX+5,CY+13,HR*1.08*k,HR*.95*k,0,0,TAU);g.fill();
 g.translate(CX+j,CY+bob+(1-k)*16);g.rotate(w*.09*Math.sin(tm*19)+Math.sin(tm*1.1)*.03);g.scale(sx*k,sy*k);
 api.spr(g,'kopf'+K.face,0,0,HR*2.42);g.restore()};
})();
