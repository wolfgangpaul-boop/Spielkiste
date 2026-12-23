// Kugelwirbel – Spielregeln: Aufträge am Zelt, Becherspiel, Multiball, Bonus
(()=>{
const RP=globalThis.RP,T=RP.T,S=RP.S,hyp=Math.hypot;
const sfx=n=>RP.sfx&&RP.sfx(n),say=(t,o)=>RP.say&&RP.say(t,o),fx=(n,...a)=>RP.fx&&RP.fx(n,...a);
// Freies Spiel (flipper.html legt RP_FREE an): Kugelzahl, Kugelretter
RP.BALLS=(globalThis.RP_FREE&&globalThis.RP_FREE.balls)||3;const FSAVE=(globalThis.RP_FREE&&globalThis.RP_FREE.saver)||0;
const TH=RP.TH||{},RU=RP.RU=Object.assign({saver:0,kickStart:true,kickAlways:false,noTimer:false},RP.TH?null:{own:'tickets'},TH.rule);
// Alle Texte der Anzeige; jeder Tisch tauscht sie gegen seine eigene Geschichte
const TX=RP.TX=Object.assign({start:'KNOPF SAGT: MACH DIE LICHTER AN!',startAnim:'knopf',done:' LEUCHTET!',allDone:'ALLE LICHTER AN! AB INS ZELT!',next:'NAECHSTER AUFTRAG IM ZELT',finale:'FEUERWERK!',mb:'GONDEL-MULTIBALL',
 booth:'LOSBUDE OFFEN – BECHERSPIEL!',lock:'GONDEL FREI – AB INS RIESENRAD',rampA:['LOOPING','LOOPINGS'],rampAAnim:'achterbahn',rampB:'WILDWASSER!',rampBAnim:'wasser',kicks:'KANONEN GELADEN',kick:'KANONE!',
 hole:'ZELT 1.000',hub:'RADNABE 1.500',fort:'DIE WAHRSAGERIN SIEHT ...',fortAnim:'kugel',boothOpen:'LOSBUDE OFFEN',lanes:'WAHRSAGERIN WACH',bell:'GLOCKE! KANONEN GELADEN',bellAnim:'lukas',timeUp:'ZEIT UM – IM ZELT GEHT ES WEITER',
 ringJack:'RIESENRAD-JACKPOT',ringAnim:'riesenrad',bonus:['BUMPER','LOOPINGS','GONDELN','LICHTER'],word:'KNOPF',
 sBooth:'LOSBUDE: BECHERSPIEL',sLock:'GONDEL FREI',sFinale:'ZELT: FEUERWERK',sHole:'ZELT: ',cup:'BECHERSPIEL'},TH.tx);
const MODES=[
 {id:'karussell',name:'KARUSSELL',intro:'KARUSSELL-RAUSCH',hint:'BUMPER UND UMLAUFBAHN',n:10,t:60},
 {id:'achterbahn',name:'ACHTERBAHN',intro:'ACHTERBAHN-REKORD',hint:'FAHR DIE RAMPEN',n:3,t:50},
 {id:'riesenrad',name:'RIESENRAD',intro:'RIESENRAD-FAHRT',hint:'TRIFF DIE GONDELN',n:6,t:55},
 {id:'schiessbude',name:'SCHIESSBUDE',intro:'SCHIESSBUDE',hint:'TRIFF DAS BLINKLICHT',n:3,t:60}];
(TH.modes||[]).forEach((m,i)=>Object.assign(MODES[i],m));
const SHOTS=TH.shots||['orbL','A','bank','wheel','B','orbR'];
RP.MODES=MODES;RP.SHOTS=SHOTS;
const G=RP.G={};let timers=[];
const after=(t,f)=>timers.push({t,f});
function add(n){if(G.tilt)return;G.score+=Math.round(n*(G.round||1)*(S.time<(G.hot||0)?2:1)/10)*10}
RP.add=add;
RP.newGame=()=>{timers=[];if(T.oben&&T.oben.loch){T.oben.loch.on=false;(T.oben.kreise||[]).forEach(c=>c.on=true)}S.balls.length=0;Object.assign(G,{score:0,ball:1,extra:0,round:1,state:'plunge',done:[0,0,0,0],mode:null,zelt:true,loopings:0,loops:0,gondN:0,
  jack:15000,tick:0,mb:null,over:false,lastMode:-1,mbN:0,weckN:0,wegT:0,ob:{an:[0,0,0,0],offen:true,r:0,n:0,luk:false},cupRound:0,bells:0,prog:[0,0,0,0]});mitteAus();M.t=8;newBallState();serve();
 say(TX.start,{dur:3.2,anim:TX.startAnim})};
function newBallState(){Object.assign(G,{mult:1,lanes:[0,0,0],skill:1,kick:[RU.kickStart,RU.kickStart],saver:0,bumpN:0,drops:0,lose:false,shoot:T.shoot.map(()=>0),lock:false,magnet:false,combo:0,comboT:0,hot:0,chain:0,chainT:0,
  spinA:0,spinV:0,lukH:0,lukV:0,tilt:false,warn:0,nudges:[],first:true,cup:null,bonus:null,inT:[0,0],mode:null,target:null,pull:0,aim:.3+Math.random()*.5});
 T.drops.forEach(d=>{d.up=true;d.s.on=true});if(RU.neu){G.sup=false;G.jk={};maul(false)}S.gondolas.forEach(g=>g.lit=false);T.magnet.pull=false;T.flips.forEach(f=>f.down=false)}
function serve(auto){const b=RP.newBall();if(auto)after(.7,()=>{if(b.st==='plunger')RP.launch(b,.7)});else G.state='plunge';return b}
RP.AIMW=.085; // halbe Breite des Skillshot-Felds auf der Abschuss-Anzeige
RP.plunge=p=>{const b=S.balls.find(b=>b.st==='plunger');if(b&&G.state==='plunge'){RP.launch(b,p);G.state='play';if(G.aim&&Math.abs(p-G.aim)<=RP.AIMW){G.aim=0;add(10000);say('SKILLSHOT 10.000',{dur:2,big:true});sfx('win')}else G.aim=0;{const sv=Math.max(RU.saver||0,FSAVE);if(sv)G.saver=Math.max(G.saver,S.time+sv)}}};
// Besonderheit in der Tischmitte (CFG.mitte): kommt nach einer Pause, bleibt eine Weile und verschwindet wieder, damit man dazwischen in Ruhe zielen kann.
// MI: pause, dauer (Sekunden), kreise (Trefferkreise), start(M), schritt(M,dt), treffer(k,b,M), ende(M), feld(b,dt,M) wirkt auf jede freie Kugel
const MI=RP.CFG.mitte,M=RP.mitte={an:false,t:0,n:0};
if(MI){MI.K=(MI.kreise||[]).map((k,i)=>({e:.5,kick:0,on:false,...k,tag:'mitte',k:i}));Object.assign(MI,{add,say,sfx,fx,after,plus:n=>plus(n),S,G,T});if(MI.feld)T.feld=(b,dt)=>{if(M.an)MI.feld(b,dt,M)}}
function mitteAus(){if(!MI)return;const war=M.an;M.an=false;M.t=MI.pause;MI.K.forEach(k=>k.on=false);if(war&&MI.ende)MI.ende(M)}
function mitte(dt){if(!MI)return;const unten=S.balls.some(b=>b.st==='free'&&!b.ob&&b.y<T.flips[0].py+40&&b.x<366);
 if(M.an){M.t-=dt;MI.schritt(M,dt);if(M.t<=0||G.state!=='play'||G.tilt)mitteAus();return}
 if(G.state!=='play'||G.mb||G.cup||G.tilt||!unten||S.balls.some(b=>b.ob))return;
 M.t-=dt;if(M.t<=0){M.an=true;M.t=MI.dauer;M.n=0;MI.start(M)}}
// Ein Kreis darf nur auftauchen, wo gerade keine Kugel ist
RP.mitteFrei=(x,y,r)=>!S.balls.some(b=>b.st!=='lost'&&!b.ob&&hyp(b.x-x,b.y-y)<r+22);
const inPlay=()=>S.balls.filter(b=>b.st!=='lost').length;

function modeStart(){let i=(G.lastMode+1)%4;for(let k=0;k<4&&G.done[i];k++)i=(i+1)%4;const m=MODES[i];G.lastMode=i;
 G.mode={i,n:G.prog[i],t:m.t,need:m.n,fresh:true};G.zelt=false;if(m.id==='schiessbude')G.target=SHOTS[1+Math.floor(Math.random()*4)];
 if(m.id==='riesenrad')S.gondolas.forEach(g=>g.lit=false);
 say(m.intro,{dur:2.6,anim:m.anim||m.id,big:true});after(2.6,()=>G.mode&&say(m.hint,{dur:2}));sfx('win');RP.music&&RP.music('mode');fx('modeStart',i)}
function modeHit(id,x,y){const m=G.mode;if(!m||MODES[m.i].id!==id)return false;m.n++;G.prog[m.i]=m.n;add(3000);fx('pop',x,y,m.n+'/'+m.need);
 if(m.n>=m.need){G.done[m.i]=1;G.prog[m.i]=0;G.mode=null;G.target=null;add(30000);say(MODES[m.i].name+TX.done,{dur:3,anim:'lights',big:true});sfx('win');fx('rideOn',m.i);RP.music&&RP.music('main');
  after(1.5,()=>{G.zelt=true;if(G.done.every(Boolean))say(TX.allDone,{dur:3.5});else say(TX.next,{dur:2.5})})}

 if(id==='schiessbude'&&G.mode){let t;do t=SHOTS[Math.floor(Math.random()*SHOTS.length)];while(t===G.target);G.target=t}
 return true}
function shot(id,x,y){ // ein Hauptschuss wurde getroffen
 if(G.mode&&MODES[G.mode.i].id==='schiessbude'&&G.target===id)modeHit('schiessbude',x,y);
 if(G.mb&&(id==='A'||id==='B')){jackpot(x,y);if(RU.neu&&!G.sup){(G.jk=G.jk||{})[id]=1;if(G.jk.A&&G.jk.B){G.sup=true;schalen(false);maul(true);after(1.4,()=>G.sup&&say(TX.sup,{dur:2,big:true}));fx('wach')}}}
 const now=S.time;if(now<G.comboT&&G.lastShot!==id){G.combo++;add((RU.own==='express'?2500:1000)*G.combo);if(G.combo>=2)say(G.combo+'ER KOMBO',{dur:1.2})}else G.combo=0;G.comboT=now+(RU.own==='express'?8:4.5);if(RU.own==='tickets'&&++G.tick>=10){G.tick=0;add(5000);G.saver=Math.max(G.saver,now+15);after(1.3,()=>say('FREIFAHRT! KUGELRETTER',{dur:2,big:true,anim:'lights'}));sfx('win')}G.lastShot=id}
function jackpot(x,y){add(G.jack);say('JACKPOT '+fmt(G.jack),{dur:2,big:true,anim:'feuer'});G.jack+=G.mb==='krake'?500:2500;sfx('win');fx('firework',x,y);fx('shake',6)}
const fmt=n=>Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'.');RP.fmt=fmt;
function startMB(kind,b){G.mb=kind;G.jk={};G.sup=false;G.saver=S.time+(RU.neu?[12,9,6][Math.min(2,G.mbN)]:18);G.mbN++;G.jack=kind==='finale'?20000:8000;const n=kind==='finale'?2:1;
 say(kind==='finale'?TX.finale:TX.mb,{dur:3,big:true,anim:'feuer'});RP.music&&RP.music('multi');fx('shake',8);sfx('win');
 for(let i=0;i<n;i++)after(.8+i*1.1,()=>serve(true));if(kind==='finale')for(let i=0;i<8;i++)after(i*.35,()=>fx('firework',60+Math.random()*280,RP.cam?RP.cam.y+100+Math.random()*300:400))}
function endMB(){const k=G.mb;G.mb=null;if(RU.neu){G.sup=false;G.jk={};maul(false);schalen(true)}RP.music&&RP.music('main');
 if(k==='finale'){G.done=[0,0,0,0];G.prog=[0,0,0,0];G.round++;G.zelt=true;say('RUNDE '+G.round+' – ALLES ZAEHLT '+G.round+'-FACH',{dur:3.5});fx('ridesOff')}else say('MULTIBALL VORBEI',{dur:1.8})}

// ----- Becherspiel -----
function cupStart(b){G.cupRound++;const c=G.cup={b,ph:'show',t:1.3,pos:[0,1,2],ball:Math.floor(Math.random()*3),sw:null,left:4+Math.min(6,G.cupRound*2),dur:Math.max(.16,.36-.04*G.cupRound),pick:-1,press:null};
 say('',{dur:0});sfx('ding')}
function cupUpd(dt){const c=G.cup;if(!c)return;c.t-=dt;
 if(c.ph==='show'&&c.t<=0){c.ph='mix';c.t=0}
 if(c.ph==='mix'){if(c.sw){c.sw.p+=dt/c.dur;if(c.sw.p>=1){const[a,b]=c.sw.ab;[c.pos[a],c.pos[b]]=[c.pos[b],c.pos[a]];c.sw=null;c.left--;sfx('tap')}}
  if(!c.sw){if(c.left<=0){c.ph='pick';c.t=9}else{const a=Math.floor(Math.random()*3);let b=(a+1+Math.floor(Math.random()*2))%3;c.sw={ab:[a,b],p:0}}}}
 if(c.ph==='pick'){if(c.press&&S.time-c.press.t>.16){c.pick=c.press.l&&c.press.r?1:c.press.l?0:2;c.press=null}
  if(c.t<=0&&c.pick<0)c.pick=Math.floor(Math.random()*3);
  if(c.pick>=0){c.ph='show2';c.t=1.9;c.win=c.pos.indexOf(c.ball)===c.pick;if(c.win){const p=25000*Math.min(4,G.cupRound);add(p);c.prize=p;sfx('win');fx('shake',5)}else{add(2500);c.prize=2500;sfx('lose')}}}
 else if(c.ph==='show2'&&c.t<=0){const b=c.b;G.cup=null;lift(b);if(c.win){G.saver=Math.max(G.saver,S.time+10)}}}
// wo liegt welcher Becher: Position 0..2 (für die Anzeige)
RP.cupSlots=()=>{const c=G.cup,x=[0,1,2];if(c&&c.sw){const[a,b]=c.sw.ab,p=c.sw.p;x[a]=a+(b-a)*p;x[b]=b+(a-b)*p}return x};
// Neuer Aufbau (Meeresgrund): Die Krake schläft hinter ihren Schalen, wacht auf, frisst die Kugel und spuckt mehrere aus
function schalen(auf){T.drops.forEach(d=>{d.up=auf;d.s.on=auf})}
const maul=on=>{T.scoops[1].off=!on};
function weck(){G.lock=true;maul(true);G.wachT=S.time;say(TX.lock,{dur:2.6,big:true});sfx('win');fx('wach')}
function kitzel(){if(G.mode)modeHit('riesenrad',T.krake.x,T.krake.y);G.gondN++}
if(RU.neu){S.extra=[{...T.krake,e:.6,tag:'krake',on:true,k:0}]}
if(MI)S.extra=[...(S.extra||[]),...MI.K];
let kitzT=0;RP.onEvent((n,b)=>{if(n!=='krake'||G.lock||S.time<kitzT)return;kitzT=S.time+.45;fx('kitzel');sfx('ding');add(G.mb?2500:750);kitzel();if(G.mb)fx('pop',b.x,b.y,'2.500');
 if(G.mode&&G.target==='bank'&&!T.drops.length)modeHit('schiessbude',b.x,b.y);
 // Tische ohne Fallziele: Genug Treffer auf die Hauptfigur öffnen das Loch, nach jedem Multiball braucht es mehr
 if(RU.held)plus(1)});
// Treffer unten und auf der Zwischenebene zählen auf dasselbe Ziel. Wird es oben erreicht, geht dort die Luke auf
const soll=RP.heldSoll=()=>RU.held[0]+RU.held[1]*Math.min(2,G.mbN);
function plus(n){if(G.mb||G.lock)return;G.weckN+=n;if(G.weckN<soll())return say(TX.held+G.weckN+' VON '+soll(),{dur:1.6});
 G.weckN=0;weck();if(S.balls.some(b=>b.ob)){luke(true);after(1.6,()=>G.ob.luk&&S.balls.some(q=>q.ob)&&say(TX.luk,{dur:2,big:true}))}}
function lift(b){if(RU.neu){G.shoot=T.shoot.map(()=>0)}else T.drops.forEach(d=>{d.up=true;d.s.on=true});G.drops=0;G.lose=false;sfx('whoosh');RP.ride(b,T.lift,{v:900,hidden:true,done:q=>{q.vx=0;q.vy=60;sfx('cork');fx('pop',q.x,q.y,'')}})}

const TENT_OUT=[380*(T.mir?-1:1),-60];
// Blinkt das Zelt, biegt die Achterbahn dorthin ab
RP.divert=r=>RU.oben?r.id==='A'&&G.ob.offen&&!G.mb&&!G.cup&&!S.balls.some(b=>b.ob):!RU.neu&&r.id==='A'&&G.zelt&&!G.mode&&!G.mb&&!G.cup;
// ----- Ereignisse aus der Physik -----
RP.onEvent((n,b,a,c)=>{
 switch(n){
 case'launch':sfx('launch');G.first=true;b.first=true;break;
 case'wall':if(a>400)sfx('bounce');break;
 case'flipHit':break;
 case'sling':add(10);sfx('bump');fx('sling',a);break;
 case'kicker':add(50);sfx('bump');break;
 case'roof':add(50);sfx('bounce');fx('roof');break;
 case'bumper':{const k=G.mode&&MODES[G.mode.i].id==='karussell';add(k?500:100);G.bumpN++;if(RU.own==='chain'){G.chain=S.time<(G.chainT||0)?G.chain+1:1;G.chainT=S.time+2.5;add(50*G.chain);if(G.chain===8){add(5000);say(TX.own,{dur:1.8,big:true});sfx('win');G.chain=0}}S.bumpers[a].flash=1;sfx('bumper');fx('spark',b.x,b.y);if(k)modeHit('karussell',b.x,b.y);break}
 case'gondola':{const g=S.gondolas[a];g.flash=1;sfx('ding');if(!g.lit){g.lit=true;G.gondN++;add(500);if(G.mode)modeHit('riesenrad',g.x,g.y);
   if(S.gondolas.every(q=>q.lit)){add(20000);say(TX.ringJack,{dur:2.4,big:true,anim:TX.ringAnim});sfx('win');after(1.2,()=>S.gondolas.forEach(q=>q.lit=false))}}else add(100);
   if(G.mode&&MODES[G.mode.i].id==='schiessbude'&&G.target==='wheel')modeHit('schiessbude',g.x,g.y);break}
 case'drop':{const d=T.drops[a];if(!d.up)break;d.up=false;d.s.on=false;G.drops++;add(500);sfx('brick');fx('spark',d.x,d.y);
   if(G.mode&&G.target==='bank')modeHit('schiessbude',d.x,d.y);
   if(RU.neu){kitzel();if(T.drops.every(q=>!q.up)&&!G.lock&&!G.mb){ // beim ersten Mal wacht sie sofort auf, später schläft sie fester
     if(++G.weckN>Math.min(2,G.mbN)){G.weckN=0;weck()}else{say(TX.noch,{dur:2});after(1,()=>!G.lock&&!G.mb&&schalen(true))}}break}if(G.drops>=5){G.lose=true;say(TX.booth,{dur:2.4});sfx('ding')}else say([...TX.word].map((ch,i)=>T.drops[i].up?'-':ch).join(' '),{dur:1.3});break}
 case'shoot':{if(c<200)break;sfx('pop');add(300);if(!G.shoot[a]){G.shoot[a]=1;fx('spark',T.shoot[a].x,T.shoot[a].y);if(G.shoot.every(Boolean)){if(RU.neu){if(!G.lose){G.lose=true;say(TX.booth,{dur:2.4});sfx('win')}}else if(!G.lock&&!G.mb){G.lock=true;say(TX.lock,{dur:2.6})}}}break}
 case'lukas':{const s=Math.min(1,c/1000);G.lukV=Math.max(G.lukV,s*2.7);add(Math.round(s*20)*100);sfx('bump');break}
 case'rampIn':sfx('whoosh');fx('rampIn',a);break;
 case'rampFail':sfx('bump');break;
 case'rampOut':{const r=T.ramps[a];if(a==='A'){G.loopings++;add(2500+250*Math.min(G.loopings,20));say(G.loopings+' '+TX.rampA[G.loopings===1?0:1],{dur:1.5,anim:TX.rampAAnim});
    if(RU.neu?G.loopings===15||G.loopings===45:G.loopings%10===0){G.extra++;say('EXTRAKUGEL!',{dur:2.5,big:true});sfx('win')}else if(G.loopings%(RU.neu?10:5)===0&&!(G.kick[0]&&G.kick[1])){G.kick=[true,true];say(TX.kicks,{dur:1.8})}}
   else{add(2000);say(TX.rampB,{dur:1.3,anim:TX.rampBAnim});fx('splash',r.exit[0],r.exit[1]-40)}
   if(RU.brenn&&a==='A'){G.hot=S.time+RU.brenn;say(TX.brenn,{dur:1.8,big:true});fx('brenn')}
   if(S.time<G.inT[a==='A'?1:0])add(2000);modeHit('achterbahn',b.x,b.y);shot(a,b.x,b.y);sfx('ding');if(RU.oben&&!G.ob.offen&&!G.mb&&++G.ob.r>=RU.oben){G.ob.offen=true;after(1.4,()=>say(TX.obenOffen,{dur:2}));fx('obenOffen')}break}
 // Zwischenebene: hinauf über die Rampe, Laternen anzünden, Glocke läuten
 case'oben':G.loopings++;G.ob.offen=!!RU.immer;G.ob.r=0;add(5000);say(TX.oben,{dur:TX.obenWie?1.2:2,big:true});if(RU.immer)RP.slow=1.5;if(TX.obenWie&&!G.lock&&(G.ob.wie=(G.ob.wie||0)+1)<=(RU.immer?4:3))after(1.2,()=>{if(S.balls.some(q=>q.ob))say(TX.obenWie,{dur:2.6})});sfx('win');fx('oben');modeHit('achterbahn',b.x,b.y);shot('A',b.x,b.y);if(RU.held&&G.lock)luke(true);break;
 case'obenPlus':if(G.lock)break;add(1500*a);sfx('ding');fx('obenPlus',a);if(G.mode)modeHit('riesenrad',b.x,b.y);plus(a);break;
 case'kirsche':{const k=T.oben.kreise[a];k.on=false;after(6,()=>{k.on=true});add(1500);sfx('pop');fx('kirsche',a);if(G.mode)modeHit('riesenrad',b.x,b.y);if(!G.lock)plus(RU.obenWert||1);break}
 case'schub':sfx(a?'bump':'tap');fx('schub',a);break;
 case'obenHeim':sfx('ding');fx('obenHeim');break;
 case'obenAus':G.saver=Math.max(G.saver,S.time+(T.oben.gleis?7:4));say(TX.obenZu,{dur:1.4});sfx('whoosh');fx('obenAus',b.x,b.y);break;
 case'luke':{const L=G.ob.an;add(L[a]?200:1500);sfx('brick');if(L[a])break;L[a]=1;fx('luke',a);const n=L.filter(Boolean).length;if(n===4)say(TX.glocke,{dur:2.4,big:true});else say(TX.luke+n+' VON 4',{dur:1.4});break}
 case'glocke':{if(S.time<(G.ob.t||0))break;G.ob.t=S.time+.25;sfx('ding');fx('glocke');if(!G.ob.luk&&G.ob.an.every(Boolean)){const p=25000*Math.min(4,++G.ob.n);add(p);say(TX.obenJack+fmt(p),{dur:2.6,big:true,anim:'lights'});sfx('win');fx('firework',b.x,b.y);fx('shake',5);luke(true);after(.3,()=>{if(!G.lock&&!G.mb){G.weckN=0;schalen(false);weck()}after(1.6,()=>G.ob.luk&&S.balls.some(q=>q.ob)&&say(TX.luk,{dur:2,big:true}))})}else add(500);break}
 case'fass':add(150);sfx('bumper');fx('fass',a);break;
 case'obenLoch':lukeFall(b);break;
 case'scoop':scoop(b,a,c);break;
 case'magnet':if(G.magnet&&!G.cup){G.magnet=false;T.magnet.pull=false;RP.hold(b,T.magnet.x,T.magnet.y);fortune(b)}break;
 case'mitte':MI.treffer(a,b,M);break;
 case'sensor':sensor(b,a);break;
 case'drain':drain(b);break}
});
// Zwischenebene: der zweite Weg zur Hauptfigur. Am Meeresgrund hängt das Wrack über der Krake. Laternen, Glocke, Luke: Das Läuten weckt sie, durch die Luke fällt ihr die Kugel ins Maul.
// Dafür zählt der Multiball doppelt. Die Glocke schwingt nach oben, solange die Luke offen ist
function luke(auf){const O=T.oben;if(!O||!O.loch)return;G.ob.luk=auf;O.loch.on=false;if(auf)after(.9,()=>{O.loch.on=G.ob.luk});else G.ob.an=[0,0,0,0];(O.kreise||[]).forEach(c=>{if(c.tag==='glocke')c.on=!auf})}
RP.obenZiele=()=>{const O=T.oben;if(G.ob.luk)return[[O.loch.x,O.loch.y]];const L=O.segs.filter(s=>s.tag==='luke'&&!G.ob.an[s.i]);return L.length?L.map(s=>[(s.ax+s.bx)/2,(s.ay+s.by)/2]):O.kreise.filter(c=>c.tag==='glocke'||c.tag==='kirsche'&&c.on).map(c=>[c.x,c.y])};
function lukeFall(b){sfx('whoosh');fx('obenLoch');RP.slow=.4;b.fall=true;b.ob=false;RP.ride(b,T.lukeFall,{v:T.lukeFall.z?110:170,done:q=>{q.fall=false;RP.hold(q,T.krake.x,T.krake.y);scoop(q,'hub')}})}
function scoop(b,id,viaRamp){
 if(id==='zelt'){sfx('cork');if(G.mode&&G.target==='zelt')modeHit('schiessbude',b.x,b.y);
  if(G.mb){jackpot(b.x,b.y)}else if(RU.neu&&G.lose){cupStart(b);return}else if(G.zelt&&!G.mode){if(G.done.every(Boolean)){startMB('finale',b)}else modeStart()}else{add(1000);say(TX.hole,{dur:1})}
  const up=G.mode&&MODES[G.mode.i].id==='karussell'&&G.mode.fresh;if(G.mode)G.mode.fresh=false;
  after(G.mb?1:2.2,()=>{sfx('cork');if(up){sfx('whoosh');RP.ride(b,T.toTop,{v:1000,hidden:true,done:q=>{q.vx=0;q.vy=80}})}else{RP.release(b,(T.zeltAus||TENT_OUT)[0],(T.zeltAus||TENT_OUT)[1]);b.cool=.6}})}
 else if(id==='lose'){sfx('cork');add(2000);if(G.lose&&!G.mb)cupStart(b);else after(.6,()=>lift(b))}
 else if(id==='hub'&&RU.neu){maul(false);sfx('cork');fx('friss');RP.slow=.5;b.hidden=true;if(G.sup){const p=G.jack*3;G.sup=false;G.jk={};add(p);G.saver=Math.max(G.saver,S.time+5);say(TX.supJack+fmt(p),{dur:2.4,big:true,anim:'feuer'});sfx('win');for(let i=0;i<5;i++)after(i*.3,()=>fx('firework',80+Math.random()*220,240+Math.random()*240))}else{G.lock=false;const dop=T.oben&&G.ob.luk;startMB('gondel',b);if(dop){luke(false);G.jack*=2;after(2,()=>G.mb&&say(TX.doppelt,{dur:2.2,big:true}))}}after(2.4,()=>{b.hidden=false;fx('spuck');sfx('whoosh');b.y=T.krake.y+28;G.wegT=S.time+1.2;RP.release(b,(Math.random()<.5?-1:1)*(90+Math.random()*60),260);b.cool=.8})}
 else if(id==='hub'){sfx('cork');if(G.lock&&!G.mb){G.lock=false;G.shoot=T.shoot.map(()=>0);startMB('gondel',b);after(2.4,()=>RP.release(b,0,260))}
  else{add(1500);if(RU.own==='heat'){G.hot=S.time+12;say(TX.own,{dur:1.8,big:true});sfx('win')}else say(TX.hub,{dur:1});after(.7,()=>RP.release(b,40,240))}}}
const FORT=[['10.000 PUNKTE',()=>add(10000)],[TX.kicks,()=>G.kick=[true,true]],['BONUS MAL ZWEI',()=>G.mult=Math.min(6,G.mult+1)],['KUGELRETTER',()=>G.saver=S.time+20],[TX.boothOpen,()=>{if(RU.neu){G.lose=true;G.shoot=T.shoot.map(()=>1);return}T.drops.forEach(d=>{d.up=false;d.s.on=false});G.drops=5;G.lose=true}]];
function fortune(b){const f=FORT[Math.floor(Math.random()*FORT.length)];say(TX.fort,{dur:1.5,anim:TX.fortAnim});sfx('pour');
 after(1.5,()=>{f[1]();say(f[0],{dur:2,big:true});sfx('ding')});after(2.3,()=>{const l=Math.random()<.5;RP.release(b,l?-95:95,-250);b.cool=.8})}
function sensor(b,s){
 switch(s.id){
 case'lane':{sfx('ding');add(500);if(b.first&&G.first){G.first=false;b.first=false;if(s.i===G.skill){add(10000);say('VOLLTREFFER 10.000',{dur:2,big:true});sfx('win')}}
   G.lanes[s.i]=1;if(G.lanes.every(Boolean)){G.lanes=[0,0,0];G.mult=Math.min(6,G.mult+1);G.magnet=true;T.magnet.pull=true;say('BONUS MAL '+G.mult+' – '+TX.lanes,{dur:2.2})}break}
 case'spin':{const v=Math.abs(b.vy);G.spinV+=(b.vy<0?-1:1)*Math.min(60,v/22);sfx('tap');break}
 case'orbL':if(b.vy<0){b.orb=S.time;add(750);shot('orbL',b.x,b.y);if(G.mode&&MODES[G.mode.i].id==='karussell'){modeHit('karussell',b.x,b.y)}}else if(b.orbR&&S.time-b.orbR<4){b.orbR=0}break;
 case'orbR':if(b.vy>0&&b.orb&&S.time-b.orb<3.5){b.orb=0;G.loops++;add(2500);say('RUNDE '+G.loops,{dur:1.3,anim:'lights'});sfx('ding')}
   else if(b.vy<0){b.orbR=S.time;add(750);shot('orbR',b.x,b.y);if(G.mode&&MODES[G.mode.i].id==='karussell'){modeHit('karussell',b.x,b.y)}}break;
 case'inL':case'inR':{add(100);G.inT[s.id==='inL'?0:1]=S.time+4;sfx('tap');break}
 case'outL':case'outR':{const k=s.id==='outL'?0:1;if(b.vy>0&&G.kick[k]&&!G.tilt){if(!RU.kickAlways){G.kick[k]=false;if(RU.regrow)after(RU.regrow,()=>{if(!G.kick[k]&&G.state==='play'){G.kick[k]=true;sfx('ding')}})}b.vx=0;b.vy=-1750*RP.GS;say(TX.kick,{dur:1.4,big:true});sfx('launch');fx('shake',7);fx('spark',b.x,b.y)}else if(b.vy>0)sfx('lose');break}
 case'gap':if(b.vy<0)shot('wheel',b.x,b.y);break}}
function drain(b){const n=inPlay();
 if(n>=1){if(G.mb&&n===1)endMB();return}
 if(G.mb)endMB();
 if(S.time<G.saver&&!G.tilt){say('KUGEL GERETTET',{dur:1.8});sfx('ding');serve(true);return}
 // Kugel verloren: Bonus zählen
 sfx('lose');if(G.mode){G.mode=null;G.target=null;G.zelt=true;RP.music&&RP.music('main')}
 const items=[[TX.bonus[0],G.bumpN*50],[TX.bonus[1],G.loopings*500],[TX.bonus[2],G.gondN*200],[TX.bonus[3],G.done.filter(Boolean).length*5000]];
 const sum=G.tilt?0:items.reduce((s,i)=>s+i[1],0)*G.mult;G.bonus={items,sum,t:0,dur:G.tilt?1.2:4.2,mult:G.mult};G.state='bonus'}
function nextBall(){G.score+=G.bonus.sum;G.bonus=null;
 if(G.extra>0){G.extra--;say('EXTRAKUGEL',{dur:1.8})}else G.ball++;
 if(G.ball>RP.BALLS){G.state='over';G.over=true;RP.onOver&&RP.onOver(G.score);return}
 newBallState();serve();say('KUGEL '+G.ball,{dur:1.6})}

// ----- Eingaben -----
// Ein Flipper richtet sich immer nach seiner Taste: taste[] hält fest, was wirklich gedrückt ist, folgen() stellt die Flipper in jedem Schritt danach.
// So kann kein Übergang (Multiball, Kugelverlust, Becherspiel, Tilt) einen Flipper oben oder unten festhalten
const taste=RP.taste=[false,false];
function folgen(){const f=T.flips,zu=G.tilt||G.state==='over'||G.cup&&G.cup.ph==='pick';for(let i=0;i<f.length;i++)f[i].down=!zu&&taste[f[i].side??i]}
RP.flip=(side,down)=>{const alt=T.flips[side].down;taste[side]=down=!!down;folgen();
 if(G.cup&&G.cup.ph==='pick'){if(down){const p=G.cup.press||(G.cup.press={t:S.time,l:0,r:0});if(side)p.r=1;else p.l=1}return}
 const an=T.flips[side].down;if(RP.klangSeite&&an!==alt)RP.klangSeite(side,an);
 if(an&&!alt){sfx('flip');if(G.state==='plunge'||G.first)G.skill=(G.skill+(side?1:2))%3;else{const l=G.lanes;G.lanes=side?[l[2],l[0],l[1]]:[l[1],l[2],l[0]]}}};
RP.nudge=()=>{if(G.state!=='play'||G.tilt)return;const now=S.time;G.nudges=G.nudges.filter(t=>now-t<5);G.nudges.push(now);
 for(const b of S.balls)if(b.st==='free'){b.vy-=170;b.vx+=(Math.random()-.5)*150}fx('shake',9);sfx('bump');
 if(G.nudges.length>=3){G.warn++;G.nudges=[];if(G.warn>=3){G.tilt=true;T.flips.forEach(f=>f.down=false);say('TILT!',{dur:3,big:true});sfx('lose')}else say('VORSICHT! NICHT SO WILD',{dur:1.6})}};

// ----- Zeit -----
RP.update=dt=>{
 folgen();
 T.loopGate.pass=G.mode&&MODES[G.mode.i].id==='karussell'?[0,1]:[1,0];
 for(let i=timers.length-1;i>=0;i--){const t=timers[i];t.t-=dt;if(t.t<=0){timers.splice(i,1);t.f()}}
 cupUpd(dt);mitte(dt);if(RP.CFG.held)RP.CFG.held(S.extra[0],S,G,dt);
 if(G.mode&&!G.cup&&G.state==='play'&&!RU.noTimer){G.mode.t-=dt;if(G.mode.t<=0){const m=MODES[G.mode.i];G.mode=null;G.target=null;G.zelt=true;say(TX.timeUp,{dur:2.6});sfx('lose');RP.music&&RP.music('main')}}
 // Drehschild und Kraftmesser laufen aus
 if(G.spinV){const o=G.spinA;G.spinA+=G.spinV*dt;G.spinV*=Math.pow(.25,dt);if(Math.abs(G.spinV)<1.2)G.spinV=0;const turns=Math.abs(Math.floor(G.spinA/Math.PI)-Math.floor(o/Math.PI));if(turns){add(100*turns);if(Math.random()<.5)sfx('tap')}}
 if(G.lukV||G.lukH>0){G.lukH+=G.lukV*dt;G.lukV-=3.4*dt;if(G.lukH>=1){G.lukH=1;if(G.lukV>0){G.lukV=-.2;G.bells++;add(5000*Math.min(5,G.bells));G.kick=[true,true];say(TX.bell,{dur:2,big:true,anim:TX.bellAnim});sfx('ding');sfx('win');fx('spark',T.lukas.tx,T.lukas.ty1-12)}}if(G.lukH<=0){G.lukH=0;G.lukV=0}}
 for(const q of S.bumpers)if(q.flash>0)q.flash=Math.max(0,q.flash-dt*5);for(const q of S.gondolas)if(q.flash>0)q.flash=Math.max(0,q.flash-dt*4);
 // hängende Kugel lösen
 for(const b of S.balls)if(b.st==='free'&&b.still>1.5){b.vx=(Math.random()-.5)*300;b.vy=-260;b.still=0}
 if(G.bonus){G.bonus.t+=dt;if(G.bonus.t>=G.bonus.dur)nextBall()}
 if(G.state==='play'&&!S.balls.length&&!G.bonus&&!timers.length)serve(true);
};
})();
