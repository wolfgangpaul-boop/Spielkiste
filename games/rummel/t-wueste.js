// Wüstenrallye – der schnelle Tisch: Die Blechlok dampft durch die Schlucht. Jeder Treffer hängt einen Waggon an, ist der Zug voll, öffnet sich die Mine.
(()=>{const RP=globalThis.RP=globalThis.RP||{},PI=Math.PI,TAU=PI*2;
const ZUG={von:112,bis:212,y:306};
RP.CFG={g:.98,HT:790,y0:-129,rampe:42,fall:5,glas:{A:1},schuss:1250,fp:{assist:.8,fenster:.1},zug:ZUG,
 klangFx:{kitzel:[['schnapp',.5,.7],['weg',.35,1.8]],wach:[['weg',.5,1.3],['perle',.4,1.5]],friss:[['tief',.6,.9],['holz',.5,.7]],spuck:[['stoss',.6],['weg',.4,1.2]]},
 // Von links nach rechts: Piste außen herum, Düne, Schlucht mit dem Zug, Wasserrinne, Bahnhof, Piste rechts.
 // Das obere Feld fällt nach links ab und mündet durch eine Lücke in die Piste.
 bau({T,seg,wall,arc,mkPath,sNear,HT,MX}){
  const L=[[10,HT+40],[10,492],[15,476],[27,452],[31,436],[31,416],[25,392],[10,360],[10,76]],R=L.map(p=>[p[0]===10?366:MX(p[0]),p[1]]);
  const l=wall(L,{style:'wood'}),r=wall(R,{style:'wood'});
  T.shoot=[[l,4],[l,2],[r,4],[r,2]].map(([w,k],i)=>{const q=w[k];q.tag='shoot';q.i=i;q.e=.5;return{x:(q.ax+q.bx)/2,y:(q.ay+q.by)/2,i,s:q}});
  wall(arc(203,76,193,PI,TAU,40),{style:'wood',e:.2});
  wall([[396,76],[396,HT+40]],{style:'wood'});wall([[367,76],[367,HT+40]],{style:'wood',r:2.5});
  seg(369,HT-40,396,HT-40,{e:.1});
  T.plungeGate=seg(367,76,393,29,{r:2,e:.25,pass:[-.3,-.95],tag:'pgate'});
  // Piste links: Innenseite mit Lücke, durch die das obere Feld abläuft
  wall([[66,262],[66,346],[57,358],[48,346],[48,262],[66,254]],{style:'wood'});
  wall([[48,208],...arc(188,76,140,PI,PI+1.13,10)],{style:'wood'});
  // Boden des oberen Feldes: fällt bis zur Lücke
  wall([[328,196],[212,224],[112,246],[66,254]],{style:'wood',e:.3});
  // Schlucht mit dem Gleis
  wall([[103,262],[103,346],[108,354],[112,346],[112,246]],{style:'wood',e:.3});
  wall([[212,224],[212,346],[217,354],[221,346],[221,262]],{style:'wood',e:.3});
  // Bahnhof
  wall([[259,262],[259,346],[265,354],[271,346],[271,214]],{style:'wood',e:.3});
  wall([[328,76],[328,346],[320,358],[312,346],[312,202]],{style:'wood'});
  wall(arc(188,76,140,TAU,TAU-1.13,10),{style:'wood'});
  T.topPosts=[];for(const x of[126,166,210,250]){wall([[x,-43],[x,-23]],{style:'rail',r:3.5});T.topPosts.push([x,-43],[x,-23])}
  T.lanes=[146,188,230].map((x,i)=>({x,y:-32,r:12,i}));T.pins=[];T.extra=[];
  T.loopGate=seg(190,-115,190,-59,{r:2,e:.12,pass:[1,0],tag:'lgate'});
  T.bumpC={mode:'pts',br:16,x:188,y:168,w:0,a:0,pts:[[116,178,0,0,0,0],[168,160,0,0,0,0],[250,160,0,0,0,0]]};
  T.wheel={mode:'pts',pts:[],x:162,y:290,w:0,a:0,gr:10};
  T.krake={x:162,y:ZUG.y,r:18};T.drops=[];
  const gl=[[37,556],[37,637.6],[106,668.5]],sl=[[80,528],[123,628],[120,638],[79,610],[79,532]];
  wall(gl,{style:'rail'});wall(gl.map(p=>[MX(p[0]),p[1]]),{style:'rail'});
  wall(sl.slice(1),{style:'sling',e:.3});wall(sl.slice(1).map(p=>[MX(p[0]),p[1]]),{style:'sling',e:.3});
  T.slings=[seg(82,532,123,627,{r:3,e:.3,kick:430,tag:'sling',i:0}),seg(MX(123),627,MX(82),532,{r:3,e:.3,kick:430,tag:'sling',i:1})];
  T.slingPoly=[sl,sl.map(p=>[MX(p[0]),p[1]])];
  T.posts=[[14,500,8],[362,500,8]];T.posts.forEach(q=>seg(q[0],q[1],q[0],q[1],{r:q[2],e:.65,pass:[0,-1]}));
  T.flips=[{px:114,py:678,len:61,rest:.42,up:-.62,r0:8.5,r1:5.5,side:0},{px:262,py:678,len:61,rest:PI-.42,up:PI+.62,r0:8.5,r1:5.5,side:1}];
  for(const f of T.flips){f.a=f.rest;f.w=0;f.down=false;f.pa=f.a}
  T.scoops=[{id:'zelt',x:291.5,y:262,r:17,need:b=>b.vy<-60},{id:'hub',x:162,y:276,r:19,off:true}];
  const A=[[84.5,356],[84.5,310],[84,262],[80,214],[69,172],[48,152],[29,168],[25,214],[25,290],[25,380],[27,450],[38,506],[55,540],[60,556]],
   B=[[240,356],[240,310],[243,262],[256,206],[282,168],[316,158],[342,180],[351,216],[351,290],[351,380],[352,440],[340,506],[322,540],[316,556]],P=mkPath(A),Q=mkPath(B);
  T.ramps={A:{id:'A',mx:84.5,my:356,hw:18,dx:0,dy:-1,vmin:520,exit:[60,556,0,200],path:P},B:{id:'B',mx:240,my:356,hw:18,dx:0,dy:-1,vmin:520,exit:[316,556,0,200],path:Q}};
  T.ramps.A.crest=sNear(P,69,172);T.ramps.B.crest=sNear(Q,316,158);
  T.toTop=mkPath([[291,262],[320,180],[318,20],[250,-56],[196,-58]]);T.lift=T.toTop;
  // Zwischenebene: die Hängebrücke über der Schlucht. Die Düne führt immer hinauf und legt die Kugel auf den oberen linken Flipper (linke Taste).
  // Damit schießt man die Kisten von der Brücke, sie fallen auf den Zug. Wer nicht trifft, rollt über die Rinne zurück zum rechten Flipper unten
  {const s=(ax,ay,bx,by)=>({ax,ay,bx,by,r:3,e:.35,tag:null,on:true,pass:null,kick:0,i:0}),RD=[[88,134],[80,122],[80,84],[104,56],[226,56],[250,78],[250,106],[156,147]],f={px:97,py:141,len:46,rest:.55,up:-.32,r0:7,r1:4.5,side:0,mini:true,oben:true,roll:25};
   f.a=f.rest;f.w=0;f.down=false;f.pa=f.a;T.flips.push(f);
   T.oben={h:62,g:.5,vmax:560,rand:RD,segs:RD.slice(1).map((p,i)=>s(RD[i][0],RD[i][1],p[0],p[1])),flips:[f],
    kreise:[[122,78],[156,72],[190,78],[222,86]].map(([x,y],k)=>({x,y,r:9,e:.3,kick:120,tag:'kirsche',k,on:true})),loch:{x:192,y:108,r:15,on:false},
    aus:180,ausX:[120,160],gleis:'B',weg:[[150,194,60],[168,203,60],[200,204,60],[232,194,60],[258,178,60],[280,167,59],[300,161,52],[316,158,42]]};
   const r=T.ramps.A;r.divAt=r.crest;r.alt=RP.mkPath3([[69,172,42],[67,157,50],[66,140,58],[66,120,64],[72,106,68],[86,102,67],[98,104,61]]);r.altEnde=(b,emit)=>{RP.release(b,20,20);b.ob=true;emit('oben',b)}}
  T.lukeFall=RP.mkPath3([[192,108,55],[192,109,31],[197,122,27],[203,140,26],[207,165,27],[207,201,26],[211,228,25],[211,250,24],[195,273,12],[173,282,3],[162,284,0]]);
  T.sensors=[{id:'spin',x:29,y:300,r:16},{id:'orbL',x:29,y:190,r:17},{id:'orbR',x:347,y:235,r:17},{id:'inL',x:60,y:596,r:13},{id:'inR',x:316,y:596,r:13},{id:'outL',x:26,y:620,r:12},{id:'outR',x:351,y:620,r:12},...T.lanes.map(q=>({id:'lane',i:q.i,x:q.x,y:q.y,r:q.r}))];
  T.magnet={x:188,y:452,r:26};
  T.aims=[[28.5,350],[84.5,350],[162,322],[240,350],[291.5,350],[347.5,350]];
  T.zeltAus=[-20,60];
 },
 // Ausreißer: Drei Goldwagen rollen quer über das Feld. Wer einen trifft, hängt ihn an den Zug der Blechlok
 mitte:{pause:14,dauer:12,y:486,von:52,bis:324,kreise:[0,1,2].map(()=>({x:0,y:486,r:14,e:.5,kick:180})),
  start(M){M.d=M.d>0?-1:1;M.s=-40;M.weg=[0,0,0];this.say('DREI WAGEN REISSEN AUS!',{dur:2,anim:'lok'});this.sfx('whoosh')},
  schritt(M,dt){const B=this.bis-this.von;M.s+=64*dt;this.K.forEach((k,i)=>{const p=M.s-i*48;k.p=p;k.x=M.d>0?this.von+p:this.bis-p;if(M.weg[i])M.weg[i]+=dt;const da=!M.weg[i]&&p>34&&p<B-34;k.on=da&&(k.on||RP.mitteFrei(k.x,k.y,6))});if(M.s>B+110||M.weg.every(w=>w>.7))M.t=0},
  treffer(k,b,M){if(M.weg[k])return;M.weg[k]=.01;this.K[k].on=false;M.n++;const p=3000*M.n;this.add(p);this.sfx('ding');this.fx('wagen',k);this.fx('pop',b.x,b.y,p.toLocaleString('de-DE'));this.plus(1);
   if(M.n===3)this.after(.5,()=>{this.say('ALLE WAGEN GEFANGEN 25.000',{dur:2.4,big:true});this.add(25000);this.sfx('win')})},
  ende(M){}},
 // Der Zug pendelt durch die Schlucht: vorn die Lok, dahinter so viele Waggons, wie schon getroffen wurden.
 // s = Weg der Lok ab dem linken Tunnel, d = Fahrtrichtung; Teile zählen nur, solange sie zu sehen sind.
 held(q,S,G,dt){const Z=ZUG;if(!Z.w){Z.w=[q];Z.s=0;Z.d=1;for(let i=1;i<5;i++){const c={...q,r:15,k:i};Z.w.push(c);S.extra.push(c)}}
  const weg=G.lock||G.sup||S.time<(G.wegT||0),soll=RP.RU.held[0]+RP.RU.held[1]*Math.min(2,G.mbN||0);Z.n=G.mb?4:Math.min(4,Math.round((G.weckN||0)/soll*4.4));
  const lang=40+Z.n*35,B=Z.bis-Z.von;Z.v=(Z.v||0)+((weg?0:G.mb?64:46)-(Z.v||0))*Math.min(1,dt*2);
  if(weg&&Z.s>-16&&Z.s<B+lang)Z.s+=150*dt;else Z.s+=Z.v*dt;
  if(Z.s>B+lang&&!weg){Z.s=-34;Z.d=-Z.d}
  Z.w.forEach((c,i)=>{const p=Z.s-(i?5+35*i:0);c.p=p;c.x=Z.d>0?Z.von+p:Z.bis-p;c.y=Z.y;c.da=i<=Z.n;c.on=!weg&&c.da&&p>4&&p<B-4})}};
RP.TH={id:'wueste',sprites:{},idx:2,title:'Wüstenrallye',sub:'Mit der Blechlok zur Oase',
 d3:{blick:[[.66,26],[.6,34]],pc:'assets/flipper/wueste-boden.webp',key:'#ffe2b8',keyI:1.9,sky:'#b9a8ff',ground:'#7a2c10',hemi:.42,env:.8,gi:'#ffcf94',giI:.95,wand:'#14707a',kante:'#ffe9c2',tisch:'#7a2418',akzent:'#e8402a',flip:'#fff3dc',schl:['#ffb52e','#e8402a'],grund:'#3a140c',wach:'#ffd23f',fest:['#ffb52e','#ff6a3a','#4fd8d0'],rampe:{A:'#ffb21f',B:'#1fc8d8'}},
 rule:{saver:9,own:'express',neu:true,held:[5,2],oben:1,immer:true},shots:['orbL','A','bank','B','zelt','orbR'],
 modes:[{name:'KAKTEEN',intro:'KAKTEENSLALOM',hint:'TRIFF DIE KAKTEEN',n:9,t:60,anim:'kaktus'},{name:'RALLYE',intro:'WÜSTENRALLYE',hint:'FAHR BRÜCKE UND RINNE',n:3,t:50,anim:'lok'},
  {name:'KOHLEN',intro:'KOHLEN SCHIPPEN',hint:'TRIFF DEN ZUG',n:4,t:60,anim:'lok'},{name:'WASSER',intro:'WASSER HOLEN',hint:'TRIFF DAS BLINKLICHT',n:3,t:60,anim:'wasser'}],
 tx:{start:'AUF ZUR OASE! HÄNG DIE WAGGONS AN!',startAnim:'lok',done:' GESCHAFFT!',allDone:'VIER ETAPPEN! AB ZUM BAHNHOF!',next:'NÄCHSTER AUFTRAG AM BAHNHOF',finale:'SANDSTURM-RENNEN!',mb:'GOLDRAUSCH-MULTIBALL',
  booth:'HÜTCHENSPIEL! AB ZUM BAHNHOF',lock:'ZUG VOLL – AB IN DIE MINE',rampA:['BRÜCKE','BRÜCKEN'],rampAAnim:'lok',rampB:'WASSER MARSCH!',rampBAnim:'wasser',kicks:'DAMPF BEREIT',kick:'DAMPFSTOSS!',
  hole:'BAHNHOF 1.000',hub:'MINE 1.500',fort:'DIE LUFT FLIMMERT ...',fortAnim:'kaktus',boothOpen:'HÜTCHENSPIEL OFFEN',lanes:'OASE IN SICHT',bell:'DAMPF BEREIT',bellAnim:'lok',timeUp:'ZEIT UM – AM BAHNHOF GEHT ES WEITER',
  oben:'AUF DER HÄNGEBRÜCKE!',obenWie:'SCHIESS DIE KISTEN AB!',obenZu:'GLEICH RECHTS SCHIESSEN!',obenOffen:'',luk:'SCHIESS INS LOCH!',doppelt:'JACKPOTS ZÄHLEN DOPPELT',held:'WAGGON ',sup:'AUF IN DIE MINE!',supJack:'SUPER-JACKPOT ',sSup:'SUPER-JACKPOT IN DER MINE',ringJack:'ZUG-JACKPOT',ringAnim:'lok',bonus:['KAKTEEN','BRÜCKEN','WAGGONS','ETAPPEN'],word:'WAGEN',sBooth:'BAHNHOF: HÜTCHENSPIEL',sLock:'MINE OFFEN',sFinale:'BAHNHOF: SANDSTURM',sHole:'BAHNHOF: ',cup:'HÜTCHENSPIEL'},
 lbl:{A:'BRÜCKE',B:'RINNE',mag:'OASE',hole:'BAHNHOF',booth:'BAHNHOF',ring:'BLECHLOK',kick:'DAMPF'},
 help:['Tippe links oder rechts, dann schlägt der Flipper. Wenn du den Finger hältst, bleibt die Kugel liegen.','Zum <b>Abschießen</b> hältst du den Finger und lässt dann los.','Wischst du schnell nach oben, <b>rüttelst</b> du am Tisch. Aber nicht zu oft.','Die <b>Blechlok</b> fährt in der Mitte durch die Schlucht. Triffst du sie oder einen Waggon, wird der Zug länger. Ist er voll, geht dahinter die <b>Mine</b> auf. Schieß hinein, dann spielst du mit zwei Kugeln.','Ab und zu reißen drei <b>Goldwagen</b> aus und rollen quer über das Feld. Triffst du einen, hängt er sich an den Zug der Blechlok.','Triffst du verschiedene Ziele kurz hintereinander, gibt es mehr Punkte. Dafür hast du acht Sekunden.','Sind mehrere Kugeln unterwegs, gibt jede <b>Rampe</b> einen Jackpot. Hast du beide getroffen, wartet in der Mine der <b>Super-Jackpot</b>.','Die linke Rampe bringt die Kugel immer auf die <b>Hängebrücke</b>. Dort liegt sie auf einem kleinen Flipper, er gehört zur linken Seite. Schieß damit die Kisten ab, sie fallen unten auf den Zug. Danach rollt die Kugel über die Wasserrinne zurück zum rechten Flipper. Ist der Zug voll, geht in der Brücke ein Loch auf. Triffst du es, fällt die Kugel in die Mine, und alle Jackpots zählen doppelt.','Am <b>Bahnhof</b> rechts beginnt ein Auftrag. Nach vier Etappen startet dort das <b>Sandsturm-Rennen</b> mit drei Kugeln.','Nach der Wasserrinne und nach der Brücke liegt die Kugel rechts, genau richtig für den nächsten Schuss auf die Brücke.','Triffst du alle vier <b>Laternen</b> an den Seiten, wartet am Bahnhof das Hütchenspiel.'],
 C:{night1:'#3a1f5c',night2:'#b5493a',cream:'#fff1d0',gold:'#ffd23f',red:'#d9482b',redD:'#7a1f10',redL:'#ffb199',pink:'#ffb347',insOff:'#5a2a14',clear:'#1e0e08',frame:'#2a1408',lane:'#4a2412',ink:'rgba(60,24,8,.85)',hole:'#1a0a04'},
 pal:{magR:69,ringLbl:[254,182],floorFit:'slice',floorFile:'wueste-platte.webp',tint:{wand_holz:22,sling:22},mood:'dust',noBulbs:true,pat:'dunes',floorShade:'rgba(40,10,6,.1)',stars:false,dark:.26,darkC:'40,14,4',bg:['#3a1f5c','#b5493a','#e08a3c','#c9742e'],pools:[[106,288,110,'rgba(255,200,120,.22)'],[230,270,125,'rgba(255,240,200,.2)'],[188,690,210,'rgba(255,220,120,.16)'],[30,610,70,'rgba(255,214,90,.2)']],
  orn:['rgba(120,60,20,.3)','rgba(255,240,200,.4)'],crown:['rgba(60,170,120,.5)','rgba(90,200,230,.45)'],magLbl:'#d8fff0',mag:['#7fd0c0','#2a8f7a','#0f3a30','#ffffff','#a8fff0','#2ab8a0','cyan'],side:['#c9742e','#e8a85a'],
  yard:['#b5652a','#8a4518'],pond:['#d9964a','#b06a28'],booth:['#8a4a1c','#e8c48a','#4a2408'],sling:['#ffe9a8','#ffb347','rgba(217,72,43,.9)'],flip:['#ff9a7a','#d9482b','#7a1f10'],ballTint:'255,210,150',
  rampA:{tex:'bahn_gleis',tw:21,k:'coaster',c:['#1c2233','#a9b2c6','#ffffff','#5d6680']},rampB:{tex:'bahn_sand',k:'flume',c:['#8a4f1d','#c98a3e','#e8b96a','rgba(255,240,200,.4)'],e:['#4a2c12','#d9a066','#fff1d0','#8a5a2e'],rip:'120,70,30'},lblA:'#fff1d0',lblB:'#fff1d0',lblRing:'#fff1d0',
  bglow:'gold',rideCols:['#c98a5a','#ffb347','#d9482b','#5cc8ff'],rideGlow:['gold','gold','red','blue'],bulbs:['gold','white','gold'],bulbOff:'#8a5a2e',cannon:false},
 art:{
  icon(g,i,x,y,col){g.save();g.translate(x,y);g.fillStyle=col;g.strokeStyle=col;g.lineWidth=1.8;g.lineCap='round';g.lineJoin='round';
   if(i===0){g.beginPath();g.moveTo(-8,7);g.lineTo(-4,-6);g.lineTo(4,-8);g.lineTo(9,7);g.closePath();g.fill()}
   else if(i===1){g.beginPath();g.moveTo(-5,9);g.lineTo(-5,-9);g.stroke();g.beginPath();g.moveTo(-5,-9);g.lineTo(8,-5);g.lineTo(-5,0);g.closePath();g.fill()}
   else if(i===2){g.fillRect(-8,-5,16,9);g.beginPath();g.arc(-4,7,2.4,0,TAU);g.arc(4,7,2.4,0,TAU);g.fill()}
   else{g.beginPath();g.moveTo(0,-9);g.quadraticCurveTo(8,2,0,8);g.quadraticCurveTo(-8,2,0,-9);g.fill()}g.restore()}},
 anim:{
  lok(t,d){const x=2+Math.round((t*10)%8),b=Math.round(Math.sin(t*14));d.rect(x+2,12+b,14,9,3);d.rect(x+12,7+b,7,14,2);d.rect(x+4,7+b,3,5,3);d.line(x,21+b,x+21,21+b,3);for(const k of[5,15]){d.circ(x+k,24,3,3,true);d.px(x+k,24,0)}for(let k=0;k<3;k++)d.circ(x+5-k*3-((t*12)%3|0),4-k,1+k*.6,1+((k+1)%2),false);d.line(0,28,31,28,2)},
  kaktus(t,d){d.rect(14,6,5,22,3);d.rect(7,12,4,8,3);d.rect(7,18,8,3,3);d.rect(22,9,4,8,3);d.rect(18,15,8,3,3);d.line(2,28,30,28,2);if(t*3%1<.5)d.circ(26,5,3,2,true);else d.circ(26,5,3,3,false)}}};
})();
