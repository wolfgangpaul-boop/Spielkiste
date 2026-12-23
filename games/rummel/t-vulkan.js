// Vulkan – der Tisch für Profis: Der kleine Drache schläft auf dem Vulkan. Wer gegen den Felsen davor schießt, treibt die Lava hoch, bis der Weg frei ist.
(()=>{const RP=globalThis.RP=globalThis.RP||{},PI=Math.PI,TAU=PI*2;
RP.CFG={g:.96,HT:790,y0:-129,rampe:42,glas:{B:2},fall:5,schuss:1250,fp:{assist:.8,fenster:.1},
 klangFx:{kitzel:[['fels',.7,.8],['tief',.3,1.5]],wach:[['stoss',.6,.7],['tief',.6,.8]],friss:[['tief',.8,.7]],spuck:[['stoss',.7,.8],['weg',.4,.8]]},
 // Von links nach rechts: Höhle, Lavastrom, Felsen vor dem Krater, Gasse zu den Brocken, Dampfrohr, Aschenweg rechts außen herum.
 // Der Lavastrom fließt hinter dem Vulkan quer über den Tisch; beide Rampen enden rechts, also kann man sie nacheinander treffen.
 bau({T,seg,wall,arc,mkPath,sNear,HT,MX}){
  const L=[[10,HT+40],[10,488],[17,470],[30,446],[33,432],[33,414],[22,388],[10,362],[10,76]],R=L.map(p=>[p[0]===10?366:MX(p[0]),p[1]]);
  const l=wall(L,{style:'wood'}),r=wall(R,{style:'wood'});
  T.shoot=[[l,4],[l,2],[r,4],[r,2]].map(([w,k],i)=>{const q=w[k];q.tag='shoot';q.i=i;q.e=.5;return{x:(q.ax+q.bx)/2,y:(q.ay+q.by)/2,i,s:q}});
  wall(arc(203,76,193,PI,TAU,40),{style:'wood',e:.2});
  wall([[396,76],[396,HT+40]],{style:'wood'});wall([[367,76],[367,HT+40]],{style:'wood',r:2.5});
  seg(369,HT-40,396,HT-40,{e:.1});
  T.plungeGate=seg(367,76,393,29,{r:2,e:.25,pass:[-.3,-.95],tag:'pgate'});
  // Höhle links: Sackgasse mit Dach
  wall([[9,194],[48,222]],{style:'wood'});wall([[48,222],[48,346],[55,358],[62,346],[62,262]],{style:'wood'});
  // Bucht des Vulkans mit dem Felsen
  wall([[98,262],[98,346],[104,354],[110,346],[110,270]],{style:'wood',e:.3});
  wall([[190,270],[190,346],[196,354],[202,346],[202,250]],{style:'wood',e:.3});
  // Innenseite des Aschenwegs rechts und die breite Insel davor
  wall([[240,250],[240,346],[246,354],[252,346],[252,262]],{style:'wood',e:.3});
  wall([[290,262],[290,346],[309,360],[328,346],[328,76],...arc(188,76,140,TAU,TAU-1.13,10).slice(1)],{style:'wood'});
  // Oben: Der Hang des Vulkans und der Boden rechts führen beide zur Gasse
  wall([[76.8,120],...arc(188,76,140,PI+.652,PI+1.13,5),[122,-99]],{style:'wood'});
  wall([[76,120],[132,141],[184,188],[202,250]],{style:'wood',e:.3});wall([[328,212],[240,250]],{style:'wood',e:.3});
  T.topPosts=[];for(const x of[126,166,210,250]){wall([[x,-43],[x,-23]],{style:'rail',r:3.5});T.topPosts.push([x,-43],[x,-23])}
  T.lanes=[146,188,230].map((x,i)=>({x,y:-32,r:12,i}));T.pins=[];T.extra=[];
  T.loopGate=seg(190,-115,190,-59,{r:2,e:.12,pass:[1,0],tag:'lgate'});
  T.bumpC={mode:'pts',br:16,x:240,y:170,w:0,a:0,pts:[[212,150,0,0,0,0],[272,148,0,0,0,0],[252,198,0,0,0,0]]};
  T.wheel={mode:'pts',pts:[],x:150,y:290,w:0,a:0,gr:10};
  T.krake={x:150,y:312,r:25};T.drops=[];
  const gl=[[37,556],[37,637.6],[106,668.5]],sl=[[80,528],[123,628],[120,638],[79,610],[79,532]];
  wall(gl,{style:'rail'});wall(gl.map(p=>[MX(p[0]),p[1]]),{style:'rail'});
  wall(sl.slice(1),{style:'sling',e:.3});wall(sl.slice(1).map(p=>[MX(p[0]),p[1]]),{style:'sling',e:.3});
  T.slings=[seg(82,532,123,627,{r:3,e:.3,kick:430,tag:'sling',i:0}),seg(MX(123),627,MX(82),532,{r:3,e:.3,kick:430,tag:'sling',i:1})];
  T.slingPoly=[sl,sl.map(p=>[MX(p[0]),p[1]])];
  T.posts=[[14,498,8],[362,498,8]];T.posts.forEach(q=>seg(q[0],q[1],q[0],q[1],{r:q[2],e:.65,pass:[0,-1]}));
  T.flips=[{px:114,py:678,len:61,rest:.42,up:-.62,r0:8.5,r1:5.5,side:0},{px:262,py:678,len:61,rest:PI-.42,up:PI+.62,r0:8.5,r1:5.5,side:1}];
  for(const f of T.flips){f.a=f.rest;f.w=0;f.down=false;f.pa=f.a}
  T.scoops=[{id:'zelt',x:28.5,y:264,r:17,need:b=>b.vy<-60},{id:'hub',x:150,y:284,r:19,off:true}];
  const A=[[80,356],[80,310],[76,262],[62,205],[60,150],[66,60],[90,-14],[138,-62],[190,-78],[250,-70],[305,-38],[340,12],[352,72],[353,180],[352,290],[352,380],[353,440],[340,506],[322,540],[316,556]],
   B=[[271,356],[271,310],[273,264],[282,222],[304,196],[332,196],[350,226],[352,290],[352,380],[353,440],[340,506],[322,540],[316,556]],P=mkPath(A),Q=mkPath(B);
  T.ramps={A:{id:'A',mx:80,my:356,hw:18,dx:0,dy:-1,vmin:520,exit:[316,556,0,200],path:P},B:{id:'B',mx:271,my:356,hw:18,dx:0,dy:-1,vmin:500,exit:[316,556,0,200],path:Q}};
  T.ramps.A.crest=sNear(P,60,150);T.ramps.B.crest=sNear(Q,332,196);
  T.toTop=mkPath([[28,264],[34,190],[50,60],[110,-50],[160,-64],[186,-55]]);T.lift=T.toTop;
  // Zwischenebene: der Feuerkessel über dem Drachen. Die Kugel kreist am steilen Rand und zündet vier Feuerschalen an. Wer unten im richtigen Moment tippt, gibt ihr Schwung.
  // Jede Schale treibt die Lava weiter hoch. Ist sie oben, läuft die Kugel durch die Rinne in den Krater
  {const C={x:188,y:84,r0:13,r1:52},an=[0,0,0,0];
   T.oben={h:54,C,an,schalen:[0,1,2,3].map(i=>PI/4+i*PI/2),loch:{x:C.x,y:C.y,r:14,on:false},schlag:0,
    start(b){b.a=PI;b.v=4.7;b.tz=0;an.fill(0)},rad:v=>C.r0+(C.r1-C.r0)*Math.min(1,Math.max(0,(v-1.7)/3.5)),
    step(b,dt,q){const O=T.oben;O.schlag=Math.max(0,O.schlag-dt*5);b.tz-=dt;b.v-=b.v*(O.loch.on?.9:.23)*dt;
     if(q.tipp&&b.tz<=0&&!O.loch.on){const gut=Math.cos(b.a-PI/2)>.68;b.tz=.35;O.schlag=1;if(gut)b.v=Math.min(6,b.v+1);q.emit('schub',b,gut?1:0)}
     const a0=b.a;b.a+=b.v*dt;const r=O.rad(b.v);b.oh=((r-C.r0)/(C.r1-C.r0))**2*24;b.x=C.x+r*Math.cos(b.a);b.y=C.y+r*Math.sin(b.a);b.vx=-b.v*r*Math.sin(b.a);b.vy=b.v*r*Math.cos(b.a);
     if(r>31)for(let i=0;i<4;i++){const w=O.schalen[i],k=Math.floor((b.a-w)/TAU);if(k!==Math.floor((a0-w)/TAU)&&!an[i]){an[i]=1;q.emit('obenPlus',b,1);if(an.every(Boolean))an.fill(0)}}
     if(b.v<1.8){if(O.loch.on){b.oh=0;RP.hold(b,C.x,C.y);q.emit('obenLoch',b)}else RP.obenAus(b,[[C.x,C.y,40],[C.x+1,C.y,4],[C.x+12,C.y+6,0],[236,112,0]],60,40)}}};
   const r=T.ramps.A;r.divAt=sNear(P,62,205);r.alt=RP.mkPath3([[62,205,35],[61,192,49],[66,180,57],[81,157,61],[93,144,70],[105,132,79],[117,120,90],[129,107,96],[139,96,88],[141.6,84,71]]);r.altEnde=(b,emit)=>{RP.release(b,0,0);b.ob=true;T.oben.start(b);emit('oben',b)}}
  T.lukeFall=RP.mkPath3([[188,84,49],[188,86,24],[189,108,22],[190,152,22],[201,177,22],[205,201,21],[213,225,21],[213,249,20],[193,273,20],[170,292,18],[153,287,0]]);
  T.sensors=[{id:'orbR',x:347,y:235,r:17},{id:'spin',x:347,y:300,r:16},{id:'inL',x:60,y:596,r:13},{id:'inR',x:316,y:596,r:13},{id:'outL',x:26,y:620,r:12},{id:'outR',x:351,y:620,r:12},{id:'gap',x:221,y:300,r:17},...T.lanes.map(q=>({id:'lane',i:q.i,x:q.x,y:q.y,r:q.r}))];
  T.magnet={x:188,y:452,r:26};
  T.aims=[[28.5,350],[80,350],[150,325],[221,346],[271,350],[347.5,350]];
  T.zeltAus=[60,190];
 },
 held(q,S,G){q.on=!(G.lock||G.sup||S.time<(G.wegT||0))}};
RP.TH={id:'vulkan',sprites:{},idx:3,title:'Vulkan',sub:'Bring dem Drachen sein Feuer zurück',
 d3:{pc:'assets/flipper/vulkan-boden.webp',key:'#ffd9b8',keyI:1.75,sky:'#8f9cff',ground:'#5a1408',hemi:.42,env:.8,gi:'#ff9a50',giI:1.15,wand:'#4a3f63',kante:'#cfc4e6',tisch:'#2b2140',akzent:'#ff4a1c',flip:'#fff0dc',schl:['#ff5a1c','#ffc83a'],grund:'#1a0c12',wach:'#ff5a1c',fest:['#ff5a1c','#ffb52e','#b06aff'],rampe:{A:'#ff6a14',B:'#8f6bff'}},
 rule:{saver:8,neu:true,held:[5,2],oben:2,brenn:9,kickStart:true},shots:['orbR','A','bank','wheel','B','zelt'],dmd:[[40,8,4],[120,24,6],[224,70,10],[255,176,64]],
 modes:[{name:'BROCKEN',intro:'LAVABROCKEN JAGEN',hint:'TRIFF DIE BROCKEN',n:10,t:55,anim:'glut'},{name:'LAVASTROM',intro:'LAVASTROM REITEN',hint:'FAHR STROM UND ROHR',n:3,t:50,anim:'glut'},
  {name:'FELSEN',intro:'FELSEN SPRENGEN',hint:'TRIFF DEN FELSEN',n:5,t:55,anim:'drache'},{name:'FUNKEN',intro:'FUNKENFLUG',hint:'TRIFF DAS BLINKLICHT',n:3,t:60,anim:'drache'}],
 tx:{start:'DER DRACHE HAT SEIN FEUER VERLOREN!',startAnim:'drache',done:' GESCHAFFT!',allDone:'VIER GLUTSTEINE! AB IN DIE HÖHLE!',next:'NÄCHSTER AUFTRAG IN DER HÖHLE',finale:'DER VULKAN BRICHT AUS!',mb:'DRACHEN-MULTIBALL',
  booth:'EIERSPIEL! AB IN DIE HÖHLE',lock:'KRATER OFFEN – KUGEL HINEIN',rampA:['LAVASTROM','LAVASTRÖME'],rampAAnim:'glut',rampB:'VOLLDAMPF!',rampBAnim:'drache',kicks:'FEUERSTOSS BEREIT',kick:'FEUERSTOSS!',brenn:'KUGEL BRENNT! ALLES DOPPELT',
  hole:'HÖHLE 1.000',hub:'KRATER 1.500',fort:'DER BODEN BEBT ...',fortAnim:'glut',boothOpen:'EIERSPIEL OFFEN',lanes:'BODEN BEBT',bell:'FEUERSTOSS BEREIT',bellAnim:'glut',timeUp:'ZEIT UM – IN DER HÖHLE GEHT ES WEITER',
  oben:'IM FEUERKESSEL!',obenWie:'TIPPEN GIBT UNTEN SCHWUNG',obenZu:'ZURÜCK AUF DEN BERG',obenOffen:'DER FEUERKESSEL IST OFFEN',luk:'AB IN DEN KRATER!',doppelt:'JACKPOTS ZÄHLEN DOPPELT',held:'LAVA STEIGT: ',sup:'AUF IN DEN KRATER!',supJack:'SUPER-JACKPOT ',sSup:'SUPER-JACKPOT IM KRATER',ringJack:'GLUT-JACKPOT',ringAnim:'glut',bonus:['BROCKEN','LAVASTRÖME','FELSEN','GLUTSTEINE'],word:'GLUT',sBooth:'HÖHLE: EIERSPIEL',sLock:'KRATER OFFEN',sFinale:'HÖHLE: VULKANAUSBRUCH',sHole:'HÖHLE: ',cup:'EIERSPIEL'},
 lbl:{A:'LAVASTROM',B:'DAMPFROHR',mag:'GLUT',hole:'HÖHLE',booth:'HÖHLE',ring:'DRACHE',kick:'STOSS'},
 help:['Tippe links oder rechts, dann schlägt der Flipper. Wenn du den Finger hältst, bleibt die Kugel liegen.','Zum <b>Abschießen</b> hältst du den Finger und lässt dann los.','Wischst du schnell nach oben, <b>rüttelst</b> du am Tisch. Aber nicht zu oft.','Schieß gegen den <b>Felsen</b> vor dem Vulkan. Mit jedem Treffer steigt die Lava. Ist sie oben, fliegt der Felsen weg. Schieß in den <b>Krater</b>, dann speit der Drache zwei Kugeln aus.','Der <b>Lavastrom</b> links setzt deine Kugel in Brand. Dann zählt neun Sekunden lang alles doppelt.','Sind mehrere Kugeln unterwegs, gibt jede <b>Rampe</b> einen Jackpot. Hast du beide getroffen, wartet im Krater der <b>Super-Jackpot</b>.','Leuchtet die Laterne am <b>Lavastrom</b>, fließt die Kugel in den <b>Feuerkessel</b> über dem Drachen und kreist dort am Rand. Tippe, wenn sie unten vorbeikommt, dann bekommt sie neuen Schwung. Jede Feuerschale, die sie anzündet, lässt die Lava steigen. Ist die Lava oben, läuft die Kugel von selbst in den Krater, und alle Jackpots zählen doppelt.','In der <b>Höhle</b> links beginnt ein Auftrag. Jeder geschaffte Auftrag bringt einen Glutstein. Bei vier Glutsteinen <b>bricht der Vulkan aus</b>, und du spielst mit drei Kugeln.','Triffst du alle vier <b>Kristalle</b> an den Seiten, wartet in der Höhle das Eierspiel.','Das ist der Tisch für Profis. Die Kugel ist hier am schnellsten, und sie wird nur kurz gerettet.'],
 C:{night1:'#0d0610',night2:'#2a0a12',cream:'#ffe9c9',gold:'#ffb52e',red:'#ff4a1c',redD:'#8a1c04',redL:'#ffb199',pink:'#ff7a3c',wood1:'#8a8090',wood2:'#4a4352',woodD:'#16121c',steel1:'#d8d0e0',steel2:'#6a6478',insOff:'#1c0c10',clear:'#070308',frame:'#0d0610',lane:'#22101a',ink:'rgba(10,2,4,.9)',hole:'#050203'},
 pal:{magR:88,floorFit:'slice',floorFile:'vulkan-platte.webp',tint:{wand_holz:275,sling:275},mood:'ember',ringLbl:[240,327],walls:{rock:['#0d0610','#3a3038','#6a5a66']},noBulbs:true,pat:'cracks',stars:true,star:[150,40],dark:.24,darkC:'6,1,2',bg:['#0d0610','#2a0a12','#3a0e0a','#1a0808'],pools:[[106,288,110,'rgba(255,90,20,.24)'],[230,286,130,'rgba(255,170,40,.2)'],[188,690,210,'rgba(255,80,20,.14)'],[30,610,80,'rgba(255,140,30,.22)']],
  orn:['rgba(255,90,20,.25)','rgba(255,200,120,.35)'],crown:['rgba(255,90,20,.45)','rgba(255,200,60,.4)'],magLbl:'#ffc9a0',mag:['#ff9a4a','#b0300a','#2a0806','#ffffff','#ffe08a','#ff5a1c','red'],side:['#2a2028','#3a2c34'],
  yard:['#3a0e0a','#1a0606'],pond:['#2a1030','#120818'],booth:['#3a2c34','#6a5868','#0d0610'],sling:['#ffc46b','#ff6a1c','rgba(255,240,160,.9)'],flip:['#ffb199','#ff4a1c','#8a1c04'],ballTint:'255,150,80',
  rampA:{tex:'bahn_lava',k:'flume',c:['#5a1004','#c9300a','#ff8a1c','rgba(255,240,160,.5)'],e:['#1a0a08','#5a5560','#a8a0b0','#2a2228'],rip:'255,230,120'},rampB:{tex:'bahn_lila',k:'pipe',c:['#1e0a3a','#7a3fd6','#e0c8ff','#3f1c80']},lblA:'#ffc9a0',lblB:'#e0c8ff',lblRing:'#ffc9a0',
  bglow:'red',rideCols:['#ff7a3c','#ff4a1c','#ffb52e','#ffe08a'],rideGlow:['red','red','gold','gold'],bulbs:['red','gold','gold'],bulbOff:'#5a2a1a',cannon:false},
 art:{
  icon(g,i,x,y,col){g.save();g.translate(x,y);g.fillStyle=col;g.strokeStyle=col;g.lineWidth=1.8;g.lineCap='round';g.lineJoin='round';
   if(i===0){g.beginPath();g.moveTo(-8,6);g.lineTo(-5,-6);g.lineTo(4,-8);g.lineTo(9,5);g.lineTo(1,9);g.closePath();g.fill()}
   else if(i===1){g.beginPath();g.moveTo(-9,2);g.quadraticCurveTo(-4.5,-7,0,2);g.quadraticCurveTo(4.5,11,9,2);g.stroke()}
   else if(i===2){g.beginPath();g.moveTo(0,-9);g.lineTo(7,0);g.lineTo(0,9);g.lineTo(-7,0);g.closePath();g.fill()}
   else{g.beginPath();for(let k=0;k<8;k++){const a=k*TAU/8,r=k&1?3:9;g.lineTo(r*Math.cos(a),r*Math.sin(a))}g.closePath();g.fill()}g.restore()}},
 anim:{
  drache(t,d){const b=Math.round(Math.sin(t*5));d.circ(13,14+b,8,3,true);d.rect(17,13+b,10,6,3);d.px(11,11+b,0);d.px(12,11+b,0);d.line(8,6+b,6,2+b,3);d.line(14,5+b,15,1+b,3);d.px(25,14+b,0);const n=(t*8|0)%4;for(let k=0;k<n;k++)d.circ(29+k*1,18+b-k*3,1,k<2?2:1,false)},
  glut(t,d){const p=Math.sin(t*6)>0?3:2;d.line(16,3,26,14,p);d.line(26,14,16,27,p);d.line(16,27,6,14,p);d.line(6,14,16,3,p);for(let y=8;y<23;y++)d.line(16-Math.min(y-5,24-y,7),y,16+Math.min(y-5,24-y,7),y,y%3?2:1);d.px(13,11,3);d.px(14,10,3);for(let k=0;k<3;k++)d.px(4+k*11,2+((t*10+k*5)%6|0),1)}}};
})();
