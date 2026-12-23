// Kirschgarten – der gemütliche Tisch: Der Igel wandert vor dem Kirschbaum hin und her. Jeder Stups schüttelt Kirschen in seinen Korb.
(()=>{const RP=globalThis.RP=globalThis.RP||{},PI=Math.PI,TAU=PI*2;
RP.CFG={g:.84,HT:790,y0:-129,rampe:42,glas:{A:1},fall:5,schuss:1250,fp:{assist:.85,fenster:.11},
 klang:{hihi:'flipper/krake-hihi'},klangFx:{kitzel:[['weich2',.5,1.25],['hihi',.32,1.45,1.6]],wach:[['stoss',.4,1.3]],friss:[['holz',.6,.7],['tief',.5,1]],spuck:[['weg',.4,1.4],['stoss',.4]]},
 // Von links nach rechts: Wiesenweg außen herum, Gasse zur Blumenwiese, Regenrinne, Igel vor dem Astloch, Bach, Vogelhaus.
 // Wer links außen herum schießt, landet oben rechts auf der Blumenwiese; die Wiese fällt nach links zur Gasse hin ab.
 bau({T,seg,wall,arc,mkPath,sNear,HT,MX}){
  const L=[[10,HT+40],[10,496],[15,482],[29,456],[31,440],[31,420],[24,396],[10,366],[10,76]],R=L.map(p=>[p[0]===10?366:MX(p[0]),p[1]]);
  const l=wall(L,{style:'wood'}),r=wall(R,{style:'wood'});
  T.shoot=[[l,4],[l,2],[r,4],[r,2]].map(([w,k],i)=>{const q=w[k];q.tag='shoot';q.i=i;q.e=.5;return{x:(q.ax+q.bx)/2,y:(q.ay+q.by)/2,i,s:q}});
  wall(arc(203,76,193,PI,TAU,40),{style:'wood',e:.2});
  wall([[396,76],[396,HT+40]],{style:'wood'});wall([[367,76],[367,HT+40]],{style:'wood',r:2.5});
  seg(369,HT-40,396,HT-40,{e:.1});
  T.plungeGate=seg(367,76,393,29,{r:2,e:.25,pass:[-.3,-.95],tag:'pgate'});
  // Innenseite des Wiesenwegs links; rechts oben ist die Wand offen, dort kommt die Kugel auf die Wiese
  wall([[66,262],[66,346],[57,358],[48,346],[48,76],...arc(188,76,140,PI,PI+1.13,10).slice(1)],{style:'wood'});
  wall(arc(188,76,140,TAU-.44,TAU-1.13,8),{style:'wood'});
  // Dach über dem Vogelhaus, darunter die Sackgasse; nach links der Boden der Wiese
  wall([[367,196],[328,222],[262,238],[147,254],[110,264]],{style:'wood',e:.28});
  wall([[328,222],[328,346],[313,358],[299,346],[299,231]],{style:'wood'});
  wall([[262,238],[262,346]],{style:'wood',e:.3});wall([[147,254],[147,346]],{style:'wood',e:.3});wall([[110,264],[110,346]],{style:'wood',e:.3});
  T.topPosts=[];for(const x of[126,166,210,250]){wall([[x,-43],[x,-23]],{style:'rail',r:3.5});T.topPosts.push([x,-43],[x,-23])}
  T.lanes=[146,188,230].map((x,i)=>({x,y:-32,r:12,i}));T.pins=[];T.extra=[];
  T.loopGate=seg(190,-115,190,-59,{r:2,e:.12,pass:[1,0],tag:'lgate'});
  T.bumpC={mode:'pts',br:17,x:150,y:180,w:0,a:0,pts:[[96,170,0,3,1.1,0],[150,200,3,0,1.1,2],[164,146,0,-3,1.3,1]]};
  T.wheel={mode:'pts',pts:[],x:205,y:290,w:0,a:0,gr:10};
  T.krake={x:205,y:316,r:25};T.drops=[]; // hier wandert der Igel (siehe held)
  const gl=[[37,556],[37,637.6],[106,668.5]],sl=[[80,528],[123,628],[120,638],[79,610],[79,532]];
  wall(gl,{style:'rail'});wall(gl.map(p=>[MX(p[0]),p[1]]),{style:'rail'});
  wall(sl.slice(1),{style:'sling',e:.3});wall(sl.slice(1).map(p=>[MX(p[0]),p[1]]),{style:'sling',e:.3});
  T.slings=[seg(82,532,123,627,{r:3,e:.3,kick:400,tag:'sling',i:0}),seg(MX(123),627,MX(82),532,{r:3,e:.3,kick:400,tag:'sling',i:1})];
  T.slingPoly=[sl,sl.map(p=>[MX(p[0]),p[1]])];
  T.posts=[[14,502,8],[362,502,8]];T.posts.forEach(q=>seg(q[0],q[1],q[0],q[1],{r:q[2],e:.65,pass:[0,-1]}));
  T.flips=[{px:114,py:678,len:61,rest:.42,up:-.62,r0:8.5,r1:5.5,side:0},{px:262,py:678,len:61,rest:PI-.42,up:PI+.62,r0:8.5,r1:5.5,side:1}];
  for(const f of T.flips){f.a=f.rest;f.w=0;f.down=false;f.pa=f.a}
  T.scoops=[{id:'zelt',x:347.5,y:262,r:17,need:b=>b.vy<-60},{id:'hub',x:205,y:284,r:19,off:true}];
  const A=[[128.5,356],[128.5,310],[125,262],[114,205],[90,162],[60,150],[34,172],[25,214],[25,290],[25,380],[24,440],[36,506],[54,540],[60,556]],
   B=[[280.5,356],[280.5,310],[283,262],[292,208],[312,170],[336,166],[350,200],[352,290],[352,380],[353,440],[340,506],[322,540],[316,556]],P=mkPath(A),Q=mkPath(B);
  T.ramps={A:{id:'A',mx:128.5,my:356,hw:18,dx:0,dy:-1,vmin:500,exit:[60,556,0,200],path:P},B:{id:'B',mx:280.5,my:356,hw:18,dx:0,dy:-1,vmin:500,exit:[316,556,0,200],path:Q}};
  T.ramps.A.crest=sNear(P,60,150);T.ramps.B.crest=sNear(Q,336,166);
  T.toTop=mkPath([[347,262],[352,150],[330,10],[260,-56],[200,-58]]);T.lift=T.toTop;
  // Zwischenebene: das Baumhaus über der Krone. Fünf Kirschen hängen über dem Boden; was hier fällt, landet unten im selben Korb wie beim Igel.
  // Ist der Korb voll, geht die Klappe auf, und die Kugel rutscht durch den hohlen Stamm ins Astloch
  {const S=[],s=(ax,ay,bx,by)=>S.push({ax,ay,bx,by,r:3,e:.42,tag:null,on:true,pass:null,kick:0,i:0}),M=(ax,ay,bx,by)=>{s(ax,ay,bx,by);s(MX(bx),by,MX(ax),ay)};
   M(80,130,80,72);M(80,72,112,38);s(112,38,264,38);M(80,130,136,150);
   const fl=[{px:138,py:154,len:37,rest:.42,up:-.5,r0:6.5,r1:4.5,side:0,mini:true,oben:true,roll:4},{px:238,py:154,len:37,rest:PI-.42,up:PI+.5,r0:6.5,r1:4.5,side:1,mini:true,oben:true,roll:4}];
   for(const f of fl){f.a=f.rest;f.w=0;f.down=false;f.pa=f.a;T.flips.push(f)}
   T.oben={h:62,g:.5,vmax:560,segs:S,flips:fl,kreise:[[108,98],[140,66],[188,56],[236,66],[268,98]].map(([x,y],k)=>({x,y,r:9.5,e:.5,kick:210,tag:'kirsche',k,on:true})),loch:{x:188,y:98,r:17,on:false},gleis:'A',weg:[[176,188,62],[150,190,63],[124,184,63],[98,170,62],[78,157,60],[60,150,42]],aus:174,ausX:[186,196],rand:[[80,130],[80,72],[112,38],[264,38],[296,72],[296,130]]};
   const r=T.ramps.A;r.divAt=r.crest;r.alt=RP.mkPath3([[60,150,42],[61,147,53],[63,137,66],[71,118,75],[80,98,76],[94,81,72],[112,76,61]]);r.altEnde=(b,emit)=>{RP.release(b,30,10);b.ob=true;emit('oben',b)}}
  T.lukeFall=RP.mkPath3([[188,98,56],[188,101,37],[190,120,34],[214,136,32],[247,148,30],[265,171,27],[267,200,25],[264,234,24],[251,262,21],[228,279,11],[205,287,0]]);T.lukeFall.von=[190,100];
  T.sensors=[{id:'spin',x:29,y:300,r:16},{id:'orbL',x:29,y:235,r:17},{id:'inL',x:60,y:596,r:13},{id:'inR',x:316,y:596,r:13},{id:'outL',x:26,y:620,r:12},{id:'outR',x:351,y:620,r:12},{id:'gap',x:88,y:300,r:17},...T.lanes.map(q=>({id:'lane',i:q.i,x:q.x,y:q.y,r:q.r}))];
  T.magnet={x:188,y:452,r:26};
  T.aims=[[28,350],[88,346],[128.5,350],[205,320],[280.5,350],[347.5,350]];
  T.zeltAus=[-70,190];
 },
 // Maulwurf: Er klaut Kirschen und schaut mal aus diesem, mal aus jenem Hügel. Jeder Treffer bringt eine Kirsche zurück in den Korb
 mitte:{pause:17,dauer:15,kreise:[[122,474],[254,474],[188,530]].map(([x,y])=>({x,y,r:17,e:.45,kick:230})),
  start(M){M.w=-1;M.h=0;M.warte=.9;this.say('EIN MAULWURF KLAUT KIRSCHEN!',{dur:2});this.sfx('tap')},
  schritt(M,dt){if(M.warte>0){M.warte-=dt;if(M.warte>0||M.t<1.2)return;const f=[0,1,2].filter(i=>i!==M.w&&RP.mitteFrei(this.K[i].x,this.K[i].y,19));if(!f.length){M.warte=.2;return}M.w=f[Math.random()*f.length|0];M.zeig=3.1;M.da=true;M.weg=false;this.sfx('pop')}
   M.zeig-=dt;const auf=M.zeig>.25&&M.t>.3;this.K[M.w].on=auf&&M.zeig<2.95;if(!auf)M.da=false;if(M.zeig<=0){this.K[M.w].on=false;M.warte=.35}},
  treffer(k,b,M){if(!M.da)return;M.n++;M.da=false;M.weg=true;M.zeig=.25;this.K[k].on=false;this.add(2500*M.n);this.sfx('ding');this.fx('maulwurf',k);this.fx('pop',b.x,b.y,this.G.mb?'KLAU!':(2500*M.n).toLocaleString('de-DE'));this.plus(1);
   if(M.n===3){this.add(15000);this.after(.5,()=>{this.say('MAULWURF VERTRIEBEN 15.000',{dur:2.4,big:true});this.sfx('win')});M.t=Math.min(M.t,.6)}},
  ende(M){M.da=false}},
 // Der Igel wandert vor dem Astloch; wer es öffnet, dem macht er Platz
 held(q,S,G){const frei=G.lock||G.sup||S.time<(G.wegT||0);q.on=!frei;if(!frei)q.x=205+25*Math.sin(S.time*.95)}};
const leaf=(g,x,y,a,s,c)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(s*.5,-s*.45,s,0);g.quadraticCurveTo(s*.5,s*.45,0,0);g.fill();g.restore()};
RP.TH={id:'kirsch',sprites:{},idx:0,title:'Kirschgarten',sub:'Hilf dem Igel bei der Kirschernte',
 d3:{blick:[[.66,26],[.6,34]],pc:'assets/flipper/kirsch-boden.webp',key:'#fff0d0',keyI:1.9,sky:'#cfe8ff',ground:'#24542c',hemi:.42,env:.75,gi:'#ffb878',giI:1.05,wand:'#8a2432',kante:'#fff0d2',tisch:'#7a1f2c',akzent:'#e0243f',flip:'#fff6e4',schl:['#ff8fb4','#ffd36a'],grund:'#1a4a2a',wach:'#ff7fa8',fest:['#ff6f9c','#ffc257','#ffe6d0'],rampe:{A:'#6fd44a',B:'#3fb8ff'}},
 rule:{saver:12,regrow:12,noTimer:true,neu:true,held:[4,2],oben:1,immer:true},shots:['wheel','A','bank','zelt','B','orbL'],
 modes:[{name:'BLÜTEN',intro:'BLÜTENTANZ',hint:'TRIFF DIE BLÜTEN',n:8,anim:'blume'},{name:'GIESSEN',intro:'ALLES GIESSEN',hint:'FAHR RINNE UND BACH',n:3,anim:'wasser'},
  {name:'KIRSCHBAUM',intro:'KIRSCHEN SCHÜTTELN',hint:'STUPS DEN IGEL',n:5,anim:'kirsche'},{name:'KÖRBE',intro:'KÖRBE TRAGEN',hint:'TRIFF DAS BLINKLICHT',n:3,anim:'kirsche'}],
 tx:{start:'DER STURM WAR DA. HILF DEM IGEL ERNTEN!',done:' GESCHAFFT!',allDone:'ALLE KÖRBE VOLL! AB INS VOGELHAUS!',next:'NÄCHSTER AUFTRAG IM VOGELHAUS',finale:'KIRSCHFEST!',mb:'KIRSCHEN-MULTIBALL',
  booth:'TOPFSPIEL! AB INS VOGELHAUS',lock:'ASTLOCH FREI – AB IN DEN BAUM',rampA:['REGENRINNE','REGENRINNEN'],rampAAnim:'wasser',rampB:'PLITSCH PLATSCH!',kicks:'HECKE DICHT',kick:'HECKE!',
  hole:'VOGELHAUS 1.000',hub:'ASTLOCH 1.500',fort:'DER IGEL SCHNUPPERT ...',fortAnim:'knopf',boothOpen:'TOPFSPIEL OFFEN',lanes:'IGEL WACH',bell:'KANNE VOLL!',bellAnim:'wasser',
  oben:'IM BAUMHAUS!',obenWie:'TRIFF DIE KIRSCHEN!',obenZu:'GLEICH LINKS SCHIESSEN!',obenOffen:'',luk:'SCHIESS INS LOCH!',doppelt:'JACKPOTS ZÄHLEN DOPPELT',held:'KIRSCHEN IM KORB: ',sup:'AUF INS ASTLOCH!',supJack:'SUPER-JACKPOT ',sSup:'SUPER-JACKPOT IM ASTLOCH',ringJack:'KIRSCHBAUM-JACKPOT',ringAnim:'kirsche',bonus:['BLÜTEN','RINNEN','KIRSCHEN','KÖRBE'],word:'ERNTE',sBooth:'VOGELHAUS: TOPFSPIEL',sLock:'ASTLOCH FREI',sFinale:'VOGELHAUS: KIRSCHFEST',sHole:'VOGELHAUS: ',cup:'TOPFSPIEL'},
 lbl:{A:'RINNE',B:'BACH',mag:'IGEL',hole:'VOGELHAUS',booth:'SCHUPPEN',ring:'KIRSCHBAUM',kick:'HECKE'},
 help:['Tippe links oder rechts, dann schlägt der Flipper. Wenn du den Finger hältst, bleibt die Kugel liegen.','Zum <b>Abschießen</b> hältst du den Finger und lässt dann los.','Der <b>Igel</b> wandert vor dem Kirschbaum hin und her. Stupst du ihn mit der Kugel, fallen Kirschen in seinen Korb.','Bei vier Kirschen macht er das <b>Astloch</b> frei. Schieß hinein, dann spielst du mit zwei Kugeln.','Sind mehrere Kugeln unterwegs, gibt jede <b>Rampe</b> einen Jackpot. Hast du beide getroffen, wartet im Astloch der <b>Super-Jackpot</b>.','Die grüne <b>Rinne</b> bringt die Kugel immer hinauf ins <b>Baumhaus</b>. Dort schießt du mit zwei kleinen Flippern die Kirschen ab, sie fallen dem Igel in den Korb. Danach rollt die Kugel zurück zum linken Flipper. Ist der Korb voll, geht im Baumhaus ein Loch auf. Triffst du es, rutscht die Kugel ins Astloch, und alle Jackpots zählen doppelt.','Ab und zu klaut ein <b>Maulwurf</b> Kirschen und schaut aus einem der Hügel in der Mitte. Triffst du ihn, kommt eine Kirsche zurück in den Korb. Nach drei Treffern haut er ab.','Im <b>Vogelhaus</b> rechts beginnt ein Auftrag. Jeder geschaffte Auftrag füllt einen Korb. Sind alle vier voll, gibt es dort das <b>Kirschfest</b> mit drei Kugeln.','Regenrinne und Bach legen dir die Kugel genau richtig für die andere Seite hin.','Triffst du alle vier <b>Sonnenblumen</b> an den Seiten, wartet im Vogelhaus das Topfspiel.','Das ist der gemütliche Tisch. Rollt die Kugel außen weg, wirft die <b>Hecke</b> sie zurück und wächst danach zwölf Sekunden lang nach. Zeitdruck gibt es nicht.'],
 C:{night1:'#3f9bd1',night2:'#58b98c',cream:'#fffbe8',gold:'#ffd34d',red:'#e0243f',redD:'#8e1230',pink:'#ff9ec4',insOff:'#1d5a34',clear:'#0f2e1c',lane:'#1f5a36',frame:'#1c4a2c',ink:'rgba(12,50,24,.85)',hole:'#0c2414'},
 pal:{magR:78,ringLbl:[103,327],floorFit:'slice',floorFile:'kirsch-platte.webp',tint:{wand_holz:110,pfosten:0},mood:'petal',walls:{fence:['#6b4a2a','#f4ead6','#ffffff']},noBulbs:true,pat:'meadow',stars:false,dark:.15,floorShade:'rgba(4,30,20,.12)',darkC:'10,40,30',bg:['#3f9bd1','#58b98c','#3f9a55','#2f7d46'],pools:[[106,288,110,'rgba(255,170,205,.3)'],[230,286,125,'rgba(255,255,255,.2)'],[188,690,210,'rgba(255,240,150,.2)'],[30,610,70,'rgba(255,214,90,.2)']],
  orn:['rgba(255,255,255,.25)','rgba(255,255,255,.45)'],crown:['rgba(255,255,255,.35)','rgba(255,214,90,.45)'],magLbl:'#fff6c9',mag:['#c9a06a','#8a5a2e','#4a2c12','#ffffff','#ffd98a','#c9772e','gold'],side:['#3d9a4a','#58b862'],
  yard:['#7a5433','#553720'],pond:['#5ec8f0','#2f8fd0'],booth:['#b5651d','#e8c48a','#6b3a14'],sling:['#fff3b0','#ffc94d','rgba(224,36,63,.9)'],flip:['#ff8a9c','#e0243f','#8e1230'],ballTint:'255,190,210',
  rampA:{tex:'bahn_gruen',k:'pipe'},rampB:{tex:'bahn_bach',k:'flume'},lblA:'#e6ffd8',lblB:'#d8f6ff',lblRing:'#ffffff',bglow:'pink',rideCols:['#ff9ec4','#3fae6a','#e0243f','#ffb347'],rideGlow:['pink','green','red','gold'],bulbs:['white','pink','gold'],bulbOff:'#dfeccd',cannon:false},
 art:{
  icon(g,i,x,y,col){g.save();g.translate(x,y);g.fillStyle=col;g.strokeStyle=col;g.lineWidth=1.8;g.lineCap='round';
   if(i===0)for(let k=0;k<5;k++){g.beginPath();g.arc(5*Math.cos(k*TAU/5),5*Math.sin(k*TAU/5),3.4,0,TAU);g.fill()}
   else if(i===1){g.beginPath();g.moveTo(0,-9);g.quadraticCurveTo(8,2,0,8);g.quadraticCurveTo(-8,2,0,-9);g.fill()}
   else if(i===2){g.beginPath();g.arc(-4,4,4,0,TAU);g.arc(5,5,4,0,TAU);g.fill();g.beginPath();g.moveTo(-4,0);g.lineTo(1,-9);g.lineTo(5,1);g.stroke()}
   else{g.beginPath();g.moveTo(-8,-1);g.lineTo(8,-1);g.lineTo(5,8);g.lineTo(-5,8);g.closePath();g.fill();g.beginPath();g.arc(0,-1,7,Math.PI,0);g.stroke()}g.restore()}},
 anim:{
  kirsche(t,d){const s=Math.round(2*Math.sin(t*5));d.line(16,4,9+s,16,2);d.line(16,4,23+s,18,2);d.circ(9+s,19,5,3,true);d.circ(23+s,21,5,3,true);d.px(7+s,17,1);d.px(21+s,19,1);d.rect(16,3,6,2,3);d.px(22,4,3)},
  blume(t,d){const a=t*2;for(let k=0;k<5;k++)d.circ(16+7*Math.cos(a+k*TAU/5),14+7*Math.sin(a+k*TAU/5),4,k%2?3:2,true);d.circ(16,14,3,1,true);d.line(16,22,16,30,2)}}};
})();
