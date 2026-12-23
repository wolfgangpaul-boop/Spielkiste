// Rummelplatz – der große Jahrmarkt bei Nacht: Mitten auf dem Platz dreht sich das Riesenrad. Wer alle Gondeln anleuchtet, darf einsteigen.
// Dieser Aufbau gilt für den 3D-Automaten. Ohne WebGL läuft der frühere Tisch, der als Vorgabe in core.js und draw.js steht.
(()=>{const RP=globalThis.RP=globalThis.RP||{},PI=Math.PI,TAU=PI*2;
const RAD={x:206,y:203,r:47,n:6,a:0,v:.5};
RP.CFG={g:.92,HT:790,y0:-129,rampe:42,fall:20,schuss:1250,fp:{assist:.8,fenster:.1},rad:RAD,
 klangFx:{kitzel:[['perle',.45,1.2],['weich1',.4,1.2]],wach:[['perle',.5,1.5],['stoss',.3,1.4]],friss:[['schnapp',.5,.8],['holz',.4,.8]],spuck:[['stoss',.6,1.1],['weg',.4,1.4]]},
 // Von links nach rechts: Umlaufbahn, Achterbahn, Zelt, der offene Platz mit dem Riesenrad, Wildwasser, Umlaufbahn.
 // Die Mitte hat keinen Boden: Die Kugel fliegt hinauf ans Rad und fällt von dort wieder zu den Flippern.
 bau({T,seg,wall,arc,mkPath,sNear,HT,MX}){
  const L=[[10,HT+40],[10,490],[16,474],[28,450],[32,434],[32,416],[24,390],[10,358],[10,76]],R=L.map(p=>[p[0]===10?366:MX(p[0]),p[1]]);
  const l=wall(L,{style:'wood'}),r=wall(R,{style:'wood'});
  T.shoot=[[l,4],[l,2],[r,4],[r,2]].map(([w,k],i)=>{const q=w[k];q.tag='shoot';q.i=i;q.e=.5;return{x:(q.ax+q.bx)/2,y:(q.ay+q.by)/2,i,s:q}});
  wall(arc(203,76,193,PI,TAU,40),{style:'wood',e:.2});
  wall([[396,76],[396,HT+40]],{style:'wood'});wall([[367,76],[367,HT+40]],{style:'wood',r:2.5});
  seg(369,HT-40,396,HT-40,{e:.1});
  T.plungeGate=seg(367,76,393,29,{r:2,e:.25,pass:[-.3,-.95],tag:'pgate'});
  wall([[66,264],[66,346],[57,358],[48,346],[48,76],...arc(188,76,140,PI,PI+1.13,10).slice(1)],{style:'wood'});
  wall([[310,264],[310,346],[319,358],[328,346],[328,76],...arc(188,76,140,TAU,TAU-1.13,10).slice(1)],{style:'wood'});
  // Zelt: Nische links neben dem Platz, darüber fällt der Boden zur Mitte ab
  wall([[48,228],[148,256]],{style:'wood',e:.3});wall([[103,264],[103,346],[108,354],[113,346],[113,247]],{style:'wood',e:.3});
  wall([[148,256],[148,342]],{style:'wood',e:.3});
  // Wildwasser rechts neben dem Platz
  wall([[328,226],[268,252]],{style:'wood',e:.3});wall([[268,252],[264,266],[264,346],[269,354],[273,346],[273,264]],{style:'wood',e:.3});
  T.topPosts=[];for(const x of[126,166,210,250]){wall([[x,-45],[x,-25]],{style:'rail',r:3.5});T.topPosts.push([x,-45],[x,-25])}
  T.lanes=[146,188,230].map((x,i)=>({x,y:-34,r:12,i}));T.pins=[];T.extra=[];
  T.loopGate=seg(190,-115,190,-59,{r:2,e:.12,pass:[1,0],tag:'lgate'});
  T.bumpC={mode:'pts',br:15,x:110,y:170,w:0,a:0,pts:[[92,199,0,0,0,0],[112,148,0,0,0,0],[291,146,0,0,0,0,14]]};
  T.wheel={mode:'pts',pts:[],x:RAD.x,y:RAD.y,w:0,a:0,gr:10};
  T.krake={x:RAD.x,y:RAD.y+30,r:11};T.drops=[];
  const gl=[[37,556],[37,637.6],[106,668.5]],sl=[[80,528],[123,628],[120,638],[79,610],[79,532]];
  wall(gl,{style:'rail'});wall(gl.map(p=>[MX(p[0]),p[1]]),{style:'rail'});
  wall(sl.slice(1),{style:'sling',e:.3});wall(sl.slice(1).map(p=>[MX(p[0]),p[1]]),{style:'sling',e:.3});
  T.slings=[seg(82,532,123,627,{r:3,e:.3,kick:430,tag:'sling',i:0}),seg(MX(123),627,MX(82),532,{r:3,e:.3,kick:430,tag:'sling',i:1})];
  T.slingPoly=[sl,sl.map(p=>[MX(p[0]),p[1]])];
  T.posts=[[14,500,8],[362,500,8]];T.posts.forEach(q=>seg(q[0],q[1],q[0],q[1],{r:q[2],e:.65,pass:[0,-1]}));
  T.flips=[{px:114,py:678,len:61,rest:.42,up:-.62,r0:8.5,r1:5.5,side:0},{px:262,py:678,len:61,rest:PI-.42,up:PI+.62,r0:8.5,r1:5.5,side:1}];
  for(const f of T.flips){f.a=f.rest;f.w=0;f.down=false;f.pa=f.a}
  T.scoops=[{id:'zelt',x:130.5,y:300,r:15,need:b=>b.vy<-60},{id:'hub',x:RAD.x,y:RAD.y,r:20,off:true}];
  const A=[[84.5,356],[84.5,310],[83,262],[79,214],[68,172],[48,152],[29,168],[25,214],[25,290],[25,380],[27,450],[38,506],[55,540],[60,556]],P=mkPath(A),Q=mkPath(A.map(p=>[MX(p[0]),p[1]]));
  T.ramps={A:{id:'A',mx:84.5,my:356,hw:18,dx:0,dy:-1,vmin:520,exit:[60,556,0,200],path:P},B:{id:'B',mx:291.5,my:356,hw:18,dx:0,dy:-1,vmin:520,exit:[316,556,0,200],path:Q}};
  for(const k of['A','B']){const q=T.ramps[k];q.crest=sNear(q.path,k==='A'?68:308,172)}
  T.toTop=mkPath([[130,300],[120,230],[70,120],[90,-20],[140,-56],[176,-60]]);T.lift=T.toTop;
  // Zwischenebene: das Trapez über dem Riesenrad. Die Kugel schwingt hin und her; Tippen lässt sie los. Je näher sie an der Mitte auf den Trommeln landet, desto mehr Gondeln gehen an.
  // Nach drei Würfen fällt sie herunter. Leuchten alle Gondeln, wird aus der mittleren Trommel der Einstieg ins Riesenrad
  {const P={x:RAD.x,y:10,l:58},w0=2.2,g=300,YT=134,TR=[[-90,1],[-46,2],[0,3],[46,2],[90,1]].map(([d,n])=>({x:P.x+d,y:YT,n,s:0}));
   T.oben={h:46,P,TR,wurf:0,th:-1.05,om:0,loch:{x:P.x,y:YT,r:20,on:false,zu:true},
    start(b){const O=T.oben;O.wurf=0;O.th=-1.05;O.om=0;b.z1='hang';b.t=0},
    step(b,dt,q){const O=T.oben;for(const t of TR)t.s=Math.max(0,t.s-dt*3);
     O.om-=w0*w0*Math.sin(O.th)*dt;O.th+=O.om*dt;b.t+=dt;const hx=P.x+P.l*Math.sin(O.th),hy=P.y+P.l*Math.cos(O.th);
     if(b.z1==='hang'){b.x=hx;b.y=hy;b.vx=P.l*O.om*Math.cos(O.th);b.vy=-P.l*O.om*Math.sin(O.th);b.oh=8;
      if(q.tipp&&b.t>.25||b.t>12){b.z1='flug';b.t=0;O.wurf++;q.emit('schub',b,1)}}
     else if(b.z1==='flug'){b.vy+=g*dt;b.x+=b.vx*dt;if(Math.abs(b.x-P.x)>104){b.x=P.x+104*Math.sign(b.x-P.x);b.vx*=-.4}b.y+=b.vy*dt;b.oh=Math.max(0,b.oh-12*dt);if(b.y<YT)return;
      if(O.loch.on&&Math.abs(b.x-P.x)<22){b.oh=0;RP.hold(b,P.x,YT);return q.emit('obenLoch',b)}
      const t=TR.find(t=>Math.abs(b.x-t.x)<22);if(!t||(O.wurf>=3&&!G0().ob.luk))return O.ab(b,t,q);
      t.s=1;q.emit('obenPlus',b,t.n);if(G0().ob.luk&&O.wurf>1)O.wurf=1;b.z1='hoch';b.t=0;b.fx=b.x}
     else{const u=Math.min(1,b.t/.75);b.x=b.fx+(hx-b.fx)*u;b.y=YT+(hy-YT)*u;b.vx=b.vy=0;b.oh=8*u+30*Math.sin(u*PI);if(u>=1){b.z1='hang';b.t=0}}},
    ab(b,t,q){if(t){t.s=1;q.emit('obenPlus',b,t.n);if(G0().ob.luk){T.oben.wurf=1;b.z1='hoch';b.t=0;b.fx=b.x;return}}RP.obenAus(b,b.x<P.x?[[(b.x+138)/2,146,56],[138,158,48],[138,172,26],[139,190,5],[147,201,0]]:[[(b.x+267)/2,146,56],[268,160,46],[268,172,24],[269,190,4],[276,207,0]],b.x<P.x?-30:30,50)}};
   const G0=()=>RP.G,r=T.ramps.A;r.divAt=r.crest;r.alt=RP.mkPath3([[68,172,42],[68,162,54],[72,144,61],[78,122,61],[92,97,59],[115,74,58],[138,51,57],[155.7,38.9,53]]);r.altEnde=(b,emit)=>{RP.release(b,0,0);b.ob=true;T.oben.start(b);emit('oben',b)}}
  T.lukeFall=RP.mkPath3([[RAD.x,134,45],[RAD.x,142,60],[RAD.x,156,70],[RAD.x,174,68],[RAD.x,190,50],[RAD.x,200,24],[RAD.x,RAD.y,0]]);
  T.sensors=[{id:'spin',x:29,y:300,r:16},{id:'orbL',x:29,y:235,r:17},{id:'orbR',x:347,y:235,r:17},{id:'inL',x:60,y:596,r:13},{id:'inR',x:316,y:596,r:13},{id:'outL',x:26,y:620,r:12},{id:'outR',x:351,y:620,r:12},...T.lanes.map(q=>({id:'lane',i:q.i,x:q.x,y:q.y,r:q.r}))];
  T.magnet={x:188,y:452,r:26};
  T.aims=[[28.5,350],[84.5,350],[130.5,346],[206,250],[291.5,350],[347.5,350]];
  T.zeltAus=[30,120];
 },
 // Die Gondeln kreisen; ist eine frei, hält das Rad an und macht Platz zum Einsteigen
 held(q,S,G,dt){const Z=RAD;if(!Z.g){Z.g=[q];for(let i=1;i<Z.n;i++){const c={...q,k:i};Z.g.push(c);S.extra.push(c)}}
  const frei=G.lock||G.sup||S.time<(G.wegT||0),soll=RP.RU.held[0]+RP.RU.held[1]*Math.min(2,G.mbN||0);Z.an=G.mb||frei?Z.n:Math.floor((G.weckN||0)/soll*Z.n+.01);
  Z.v+=((frei?1.5:G.mb?.95:.5)-Z.v)*Math.min(1,dt*3);Z.a+=Z.v*dt;
  Z.g.forEach((c,i)=>{const a=Z.a+i*TAU/Z.n;c.x=Z.x+Z.r*Math.cos(a);c.y=Z.y+Z.r*Math.sin(a);c.on=!frei})}};
RP.TH={id:'rummel',sprites:{},idx:4,title:'Rummelplatz',sub:'Mach mit Knopf die Lichter an',
 d3:{pc:'assets/flipper/rummel-boden.webp',key:'#ffe6d8',keyI:1.5,sky:'#8fa6ff',ground:'#3a1458',hemi:.4,env:.85,gi:'#ffbe78',giI:1.25,wand:'#3a2a8a',kante:'#ffd884',tisch:'#4a1452',akzent:'#ff3f6a',flip:'#fff3e0',schl:['#ff3f6a','#ffc93a'],grund:'#120a2c',wach:'#6fc8ff',fest:['#ff5fa8','#ffc93a','#5cc8ff'],rampe:{A:'#ff3f5a',B:'#26c8e8'}},
 rule:{saver:9,own:'tickets',neu:true,held:[8,3],oben:2},shots:['orbL','A','bank','zelt','B','orbR'],
 modes:[{hint:'TRIFF DIE KARUSSELLS',n:9,t:65},{n:3,t:55},{n:5,t:60},{n:3,t:65}],
 tx:{start:'KNOPF SAGT: MACH DIE LICHTER AN!',allDone:'ALLE LICHTER AN! AB INS ZELT!',next:'NÄCHSTER AUFTRAG IM ZELT',mb:'NACHTFAHRT-MULTIBALL',booth:'BECHERSPIEL! AB INS ZELT',lock:'EINSTEIGEN, BITTE!',hub:'RIESENRAD 1.500',boothOpen:'BECHERSPIEL OFFEN',
  oben:'AM TRAPEZ!',obenWie:'TIPPEN LÄSST DIE KUGEL LOS',obenZu:'ZURÜCK AUF DEN PLATZ',obenOffen:'DAS TRAPEZ IST FREI',luk:'AB INS RIESENRAD!',doppelt:'JACKPOTS ZÄHLEN DOPPELT',held:'GONDELN: ',sup:'AUF INS RIESENRAD!',supJack:'SUPER-JACKPOT ',sSup:'SUPER-JACKPOT IM RAD',bonus:['KARUSSELL','LOOPINGS','GONDELN','LICHTER'],sBooth:'ZELT: BECHERSPIEL',sLock:'EINSTEIGEN INS RAD'},
 lbl:{A:'ACHTERBAHN',B:'WILDWASSER',mag:'STERN',hole:'ZELT',booth:'ZELT',ring:'RIESENRAD',kick:'KANONE'},
 help:['Tippe links oder rechts, dann schlägt der Flipper. Wenn du den Finger hältst, bleibt die Kugel liegen.','Zum <b>Abschießen</b> hältst du den Finger und lässt dann los.','Wischst du schnell nach oben, <b>rüttelst</b> du am Tisch. Aber nicht zu oft.','Triff die Gondeln am <b>Riesenrad</b>, dann gehen ihre Lichter an. Leuchten alle, darfst du einsteigen. Schieß die Kugel in die Mitte, sie fährt eine Runde mit.','Danach geht das Licht aus, und die Scheinwerfer suchen deine Kugeln. Jede <b>Rampe</b> gibt jetzt einen Jackpot. Hast du beide getroffen, wartet im Riesenrad der <b>Super-Jackpot</b>.','Leuchtet die Laterne an der <b>Achterbahn</b>, schwingt die Kugel am <b>Trapez</b> über dem Riesenrad. Tippe, dann lässt sie los. Landet sie auf der mittleren Trommel, gehen drei Gondeln an, daneben zwei, ganz außen eine. Du hast drei Würfe. Leuchten alle Gondeln, triff die Mitte, dann steigt die Kugel ein, und alle Jackpots zählen doppelt.','Im <b>Zelt</b> beginnt ein Auftrag. Sind alle vier geschafft, gibt es dort das <b>Feuerwerk</b> mit drei Kugeln.','Achterbahn und Wildwasser legen dir die Kugel genau richtig für die andere Seite hin.','Triffst du alle vier <b>Ballons</b> an den Seiten, wartet im Zelt das Becherspiel.','Für jeden Schuss auf Rampen und Bahnen bekommst du eine Fahrkarte. Bei zehn Karten rettet dich die Freifahrt eine Weile.']};
})();
