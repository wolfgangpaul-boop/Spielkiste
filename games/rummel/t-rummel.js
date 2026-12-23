// Rummelplatz – der große Jahrmarkt bei Nacht: Mitten auf dem Platz dreht sich das Riesenrad. Wer alle Gondeln anleuchtet, darf einsteigen.
// Dieser Aufbau gilt für den 3D-Automaten. Ohne WebGL läuft der frühere Tisch, der als Vorgabe in core.js und draw.js steht.
(()=>{const RP=globalThis.RP=globalThis.RP||{},PI=Math.PI,TAU=PI*2;
const RAD={x:206,y:203,r:47,n:6,a:0,v:.5};
RP.CFG={g:.92,HT:790,y0:-129,rampe:42,glas:{A:1},fall:20,schuss:1250,fp:{assist:.8,fenster:.1},rad:RAD,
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
  // Zwischenebene: die Schießbude über dem Riesenrad. Die Achterbahn führt immer hinauf und legt die Kugel auf den oberen linken Flipper.
  // Damit schießt man die vier Blechenten um, die hin und her fahren; jede zündet Lichter am Riesenrad an. Danach rollt die Kugel über das Wildwasser zurück zum rechten Flipper unten.
  // Leuchten alle Gondeln, geht ein Loch auf: Von dort hüpft die Kugel über das Trampolin ins Riesenrad
  {const s=(ax,ay,bx,by)=>({ax,ay,bx,by,r:3,e:.35,tag:null,on:true,pass:null,kick:0,i:0}),RD=[[88,114],[80,102],[80,64],[104,36],[250,36],[274,58],[274,84],[156,127]],f={px:97,py:121,len:46,rest:.55,up:-.32,r0:7,r1:4.5,side:0,mini:true,oben:true,roll:25};
   f.a=f.rest;f.w=0;f.down=false;f.pa=f.a;T.flips.push(f);
   T.oben={h:62,g:.5,vmax:560,rand:RD,segs:RD.slice(1).map((p,i)=>s(RD[i][0],RD[i][1],p[0],p[1])),flips:[f],
    kreise:[0,1,2,3].map(k=>({x:118+k*42,x0:118+k*42,y:54,r:9,e:.3,kick:120,tag:'kirsche',k,on:true})),loch:{x:206,y:84,r:15,on:false},
    aus:160,ausX:[120,160],gleis:'B',weg:[[152,172,60],[172,170,62],[206,163,65],[245,163,63],[282,167,57],[308,172,42]]};
   const r=T.ramps.A;r.divAt=r.crest;r.alt=RP.mkPath3([[68,172,42],[66,157,50],[65,138,58],[65,116,64],[71,96,68],[85,84,67],[98,84,61]]);r.altEnde=(b,emit)=>{RP.release(b,20,20);b.ob=true;emit('oben',b)}}
  T.lukeFall=RP.mkPath3([[206,84,55],[206,90,38],[206,102,31],[206,120,31],[206,130,31],[206,138,50],[206,146,75],[206,156,80],[206,172,79],[206,188,56],[206,198,26],[206,203,0]]);
  T.sensors=[{id:'spin',x:29,y:300,r:16},{id:'orbL',x:29,y:235,r:17},{id:'orbR',x:347,y:235,r:17},{id:'inL',x:60,y:596,r:13},{id:'inR',x:316,y:596,r:13},{id:'outL',x:26,y:620,r:12},{id:'outR',x:351,y:620,r:12},...T.lanes.map(q=>({id:'lane',i:q.i,x:q.x,y:q.y,r:q.r}))];
  T.magnet={x:188,y:452,r:26};
  T.aims=[[28.5,350],[84.5,350],[130.5,346],[206,250],[291.5,350],[347.5,350]];
  T.zeltAus=[30,120];
 },
 // Autoscooter: Zwei Wagen kurven über eine Fahrfläche in der Tischmitte und rempeln die Kugel an
 mitte:{pause:15,dauer:14,feld0:[126,250,456,526],kreise:[0,1].map(i=>({x:150+76*i,y:490,r:17,e:.6,kick:300})),
  start(M){M.w=this.K.map((k,i)=>({x:i?236:140,y:i?462:518,a:i?2.6:-.5,z:null,sx:0,sy:0}));this.K.forEach((k,i)=>{k.x=M.w[i].x;k.y=M.w[i].y});this.say('FREIE FAHRT!',{dur:2});this.sfx('ding')},
  schritt(M,dt){const[x0,x1,y0,y1]=this.feld0,W=M.w,los=M.t<this.dauer-.9,aus=M.t<.5;W.forEach((w,i)=>{
    // Lenken: immer ein neues Ziel anfahren, weiche Kurven
    if(!w.z||Math.hypot(w.z[0]-w.x,w.z[1]-w.y)<16||(w.zt-=dt)<0){w.z=[x0+Math.random()*(x1-x0),y0+Math.random()*(y1-y0)];w.zt=2.2}
    if(los&&!aus){let d=Math.atan2(w.z[1]-w.y,w.z[0]-w.x)-w.a;d=Math.atan2(Math.sin(d),Math.cos(d));w.a+=Math.max(-3.4*dt,Math.min(3.4*dt,d));w.x+=(Math.cos(w.a)*62+w.sx)*dt;w.y+=(Math.sin(w.a)*62+w.sy)*dt}
    w.sx*=Math.pow(.02,dt);w.sy*=Math.pow(.02,dt);w.x=Math.max(x0,Math.min(x1,w.x));w.y=Math.max(y0,Math.min(y1,w.y))});
   const[a,b]=W,dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1;if(l<37){const nx=dx/l,ny=dy/l,p=(37-l)/2;a.x-=nx*p;a.y-=ny*p;b.x+=nx*p;b.y+=ny*p;a.sx-=nx*90;a.sy-=ny*90;b.sx+=nx*90;b.sy+=ny*90;a.z=b.z=null;this.fx('scooterFunke',[(a.x+b.x)/2,(a.y+b.y)/2]);this.sfx('bounce')}
   this.K.forEach((k,i)=>{k.x=W[i].x;k.y=W[i].y;k.on=los&&!aus&&(k.on||RP.mitteFrei(k.x,k.y,8))})},
  treffer(k,b,M){const w=M.w[k],dx=w.x-b.x,dy=w.y-b.y,l=Math.hypot(dx,dy)||1;w.sx=dx/l*130;w.sy=dy/l*130;w.z=null;if(this.S.time<(w.ab||0))return;w.ab=this.S.time+.3;M.n++;const p=1500*Math.min(M.n,6);this.add(p);this.sfx('bumper');this.fx('scooter',k);this.fx('pop',b.x,b.y,p.toLocaleString('de-DE'));
   if(M.n===5){this.plus(2);this.after(.4,()=>{this.say('GROSSER RUMS 15.000',{dur:2.4,big:true});this.add(15000);this.sfx('win')})}},
  ende(M){}},
 // Die Gondeln kreisen; ist eine frei, hält das Rad an und macht Platz zum Einsteigen
 held(q,S,G,dt){const Z=RAD;for(const c of RP.T.oben.kreise)c.x=c.x0+14*Math.sin(S.time*.9);if(!Z.g){Z.g=[q];for(let i=1;i<Z.n;i++){const c={...q,k:i};Z.g.push(c);S.extra.push(c)}}
  const frei=G.lock||G.sup||S.time<(G.wegT||0),soll=RP.RU.held[0]+RP.RU.held[1]*Math.min(2,G.mbN||0);Z.an=G.mb||frei?Z.n:Math.floor((G.weckN||0)/soll*Z.n+.01);
  Z.v+=((frei?1.5:G.mb?.95:.5)-Z.v)*Math.min(1,dt*3);Z.a+=Z.v*dt;
  Z.g.forEach((c,i)=>{const a=Z.a+i*TAU/Z.n;c.x=Z.x+Z.r*Math.cos(a);c.y=Z.y+Z.r*Math.sin(a);c.on=!frei})}};
RP.TH={id:'rummel',sprites:{},idx:4,title:'Rummelplatz',sub:'Mach mit Knopf die Lichter an',
 d3:{blick:[[.66,26],[.6,34]],pc:'assets/flipper/rummel-boden.webp',key:'#ffe6d8',keyI:1.5,sky:'#8fa6ff',ground:'#3a1458',hemi:.4,env:.85,gi:'#ffbe78',giI:1.25,wand:'#3a2a8a',kante:'#ffd884',tisch:'#4a1452',akzent:'#ff3f6a',flip:'#fff3e0',schl:['#ff3f6a','#ffc93a'],grund:'#120a2c',wach:'#6fc8ff',fest:['#ff5fa8','#ffc93a','#5cc8ff'],rampe:{A:'#ff3f5a',B:'#26c8e8'}},
 rule:{saver:9,own:'tickets',neu:true,held:[8,3],oben:1,obenWert:2,immer:true},shots:['orbL','A','bank','zelt','B','orbR'],
 modes:[{hint:'TRIFF DIE KARUSSELLS',n:9,t:65},{n:3,t:55},{n:5,t:60},{n:3,t:65}],
 tx:{start:'KNOPF SAGT: MACH DIE LICHTER AN!',allDone:'ALLE LICHTER AN! AB INS ZELT!',next:'NÄCHSTER AUFTRAG IM ZELT',mb:'NACHTFAHRT-MULTIBALL',booth:'BECHERSPIEL! AB INS ZELT',lock:'EINSTEIGEN, BITTE!',hub:'RIESENRAD 1.500',boothOpen:'BECHERSPIEL OFFEN',
  oben:'ENTENSCHIESSEN!',obenWie:'SCHIESS DIE ENTEN UM!',obenZu:'GLEICH RECHTS SCHIESSEN!',obenOffen:'',luk:'SCHIESS INS LOCH!',doppelt:'JACKPOTS ZÄHLEN DOPPELT',held:'GONDELN: ',sup:'AUF INS RIESENRAD!',supJack:'SUPER-JACKPOT ',sSup:'SUPER-JACKPOT IM RAD',bonus:['KARUSSELL','LOOPINGS','GONDELN','LICHTER'],sBooth:'ZELT: BECHERSPIEL',sLock:'EINSTEIGEN INS RAD'},
 lbl:{A:'ACHTERBAHN',B:'WILDWASSER',mag:'STERN',hole:'ZELT',booth:'ZELT',ring:'RIESENRAD',kick:'KANONE'},
 help:['Tippe links oder rechts, dann schlägt der Flipper. Wenn du den Finger hältst, bleibt die Kugel liegen.','Zum <b>Abschießen</b> hältst du den Finger und lässt dann los.','Wischst du schnell nach oben, <b>rüttelst</b> du am Tisch. Aber nicht zu oft.','Triff die Gondeln am <b>Riesenrad</b>, dann gehen ihre Lichter an. Leuchten alle, darfst du einsteigen. Schieß die Kugel in die Mitte, sie fährt eine Runde mit.','Danach geht das Licht aus, und die Scheinwerfer suchen deine Kugeln. Jede <b>Rampe</b> gibt jetzt einen Jackpot. Hast du beide getroffen, wartet im Riesenrad der <b>Super-Jackpot</b>.','Die <b>Achterbahn</b> bringt die Kugel immer hinauf zum <b>Entenschießen</b>. Dort liegt sie auf einem kleinen Flipper, er gehört zur linken Seite. Schieß damit die Blechenten um, dann gehen am Riesenrad die Lichter an. Danach rollt die Kugel über das Wildwasser zurück zum rechten Flipper. Leuchten alle Gondeln, geht oben ein Loch auf. Triffst du es, hüpft die Kugel über das Trampolin ins Riesenrad, und alle Jackpots zählen doppelt.','Ab und zu kurven zwei <b>Autoscooter</b> durch die Mitte und rempeln die Kugel an. Bei fünf Remplern gehen am Riesenrad Lichter an.','Im <b>Zelt</b> beginnt ein Auftrag. Sind alle vier geschafft, gibt es dort das <b>Feuerwerk</b> mit drei Kugeln.','Achterbahn und Wildwasser legen dir die Kugel genau richtig für die andere Seite hin.','Triffst du alle vier <b>Ballons</b> an den Seiten, wartet im Zelt das Becherspiel.','Für jeden Schuss auf Rampen und Bahnen bekommst du eine Fahrkarte. Bei zehn Karten rettet dich die Freifahrt eine Weile.']};
})();
