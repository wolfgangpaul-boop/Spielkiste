// Meeresgrund – der ruhige Tisch: Knopf taucht in der Nussschalen-Glocke. Die Krake hütet die Truhe mit den verlorenen Perlen; wer sie zum Lachen bringt, bekommt sie zurück
(()=>{const RP=globalThis.RP=globalThis.RP||{},PI=Math.PI,TAU=PI*2;
const arcP=(cx,cy,r,a0,a1,n)=>Array.from({length:n+1},(_,i)=>{const a=(a0+(a1-a0)*i/n)*Math.PI/180;return[cx+r*Math.cos(a),cy+r*Math.sin(a)]});
RP.CFG={g:.86,HT:790,y0:-129,rampe:42,glas:{A:1},schuss:1250,klang:{auf:'flipper/krake-auf',hihi:'flipper/krake-hihi',lacht:'flipper/krake-lacht'},klangFx:{kitzel:[['hihi',.45,1,1.6],['weich2',.4,.7]],wach:[['auf',.6]],friss:[['tief',.8,.8]],spuck:[['lacht',.55],['stoss',.4]]},fp:{assist:.8,fenster:.1},
 // Eigener Aufbau, der ganz auf den Bildschirm passt. Von links nach rechts sieben Schüsse:
 // Strömung links, Welle, Truhe, Krake hinter drei Schalen, Quallenlagune, Schneckenrohr, Strömung rechts.
 // Beide Rampen bringen die Kugel über die Umlaufbahn zurück auf den Flipper, mit dem man die andere Rampe trifft.
 bau({T,seg,wall,arc,mkPath,sNear,HT,MX}){
  // Außen: gerade Wangen mit einer Schulter je Seite, darunter die Muschelziele
  const L=[[10,HT+40],[10,484],[16,470],[25,449],[34,428],[34,410],[10,352],[10,76]],R=L.map(p=>[p[0]===10?366:MX(p[0]),p[1]]);
  const l=wall(L,{style:'wood'}),r=wall(R,{style:'wood'});
  T.shoot=[[l,3],[l,2],[r,3],[r,2]].map(([w,k],i)=>{const q=w[k];q.tag='shoot';q.i=i;q.e=.5;return{x:(q.ax+q.bx)/2,y:(q.ay+q.by)/2,i,s:q}});
  wall(arc(203,76,193,PI,TAU,40),{style:'wood',e:.2});
  wall([[396,76],[396,HT+40]],{style:'wood'});wall([[367,76],[367,HT+40]],{style:'wood',r:2.5});
  seg(369,HT-40,396,HT-40,{e:.1});
  T.plungeGate=seg(367,76,393,29,{r:2,e:.25,pass:[-.3,-.95],tag:'pgate'});
  // Innenseite der Strömung und die Nasen zwischen den Einfahrten
  wall([[66,262],[66,346],[57,358],[48,346],[48,76],...arc(188,76,140,PI,PI+1.13,10).slice(1)],{style:'wood'});
  wall([[312,262],[312,346],[320,358],[328,346],[328,76],...arc(188,76,140,TAU,TAU-1.13,10).slice(1)],{style:'wood'});
  // Lagune oben: Boden mit Gefälle zur offenen Gasse rechts neben der Krake
  wall([[48,214],[146,244],[231,262]],{style:'wood',e:.3});wall([[328,226],[273,250]],{style:'wood',e:.3});
  wall([[103,262],[103,346],[108,354],[113,346],[113,296],[145,296],[145,344]],{style:'wood',e:.3}); // Truhe
  wall([[146,244],[146,300]],{style:'wood',e:.3});
  wall([[231,262],[231,340],[236,348],[240,338],[240,262]],{style:'wood',e:.3});
  wall([[273,250],[273,346],[277,354],[280,346],[280,262]],{style:'wood',e:.3});
  // drei Bahnen oben
  T.topPosts=[];for(const x of[132,169,207,244]){wall([[x,-45],[x,-21]],{style:'rail',r:3.5});T.topPosts.push([x,-45],[x,-21])}
  T.lanes=[150.5,188,225.5].map((x,i)=>({x,y:-32,r:12,i}));T.pins=[];T.extra=[];
  T.loopGate=seg(190,-115,190,-59,{r:2,e:.12,pass:[1,0],tag:'lgate'});
  T.bumpC={mode:'pts',br:17,x:188,y:180,w:0,a:0,pts:[[124,42,3,0,1.2,0],[252,42,-3,0,1.2,0],[188,22,0,2,1.5,1]]};
  T.wheel={mode:'pts',pts:[],x:188,y:290,w:0,a:0,gr:10};
  // Krake: drei Schalen davor, dahinter der Kopf, an dem die Kugel abprallt
  T.krake={x:188,y:272,r:27};
  T.drops=[0,1,2].map(i=>{const x=150+27.4*i;return{x:x+11.5,y:340,i,up:true,s:seg(x,340,x+23,340,{r:3,e:.45,tag:'drop',i})}});
  // Unten: Schleudern, Führungen, Flipper
  const gl=[[37,556],[37,637.6],[106,668.5]],sl=[[80,528],[123,628],[120,638],[79,610],[79,532]];
  wall(gl,{style:'rail'});wall(gl.map(p=>[MX(p[0]),p[1]]),{style:'rail'});
  wall(sl.slice(1),{style:'sling',e:.3});wall(sl.slice(1).map(p=>[MX(p[0]),p[1]]),{style:'sling',e:.3});
  T.slings=[seg(82,532,123,627,{r:3,e:.3,kick:430,tag:'sling',i:0}),seg(MX(123),627,MX(82),532,{r:3,e:.3,kick:430,tag:'sling',i:1})];
  T.slingPoly=[sl,sl.map(p=>[MX(p[0]),p[1]])];
  T.posts=[[14,494,8],[362,494,8]];T.posts.forEach(q=>seg(q[0],q[1],q[0],q[1],{r:q[2],e:.65,pass:[0,-1]}));
  T.flips=[{px:114,py:678,len:60,rest:.42,up:-.62,r0:8.5,r1:5.5,side:0},{px:262,py:678,len:60,rest:PI-.42,up:PI+.62,r0:8.5,r1:5.5,side:1}];
  for(const f of T.flips){f.a=f.rest;f.w=0;f.down=false;f.pa=f.a}
  T.scoops=[{id:'zelt',x:129,y:314,r:15,need:b=>b.vy<-60},{id:'hub',x:188,y:306,r:17,off:true}];
  const A=[[84.5,356],[84.5,310],[83,262],[79,214],[68,172],[48,152],[29,168],[25,214],[25,290],[25,380],[27,450],[38,506],[55,540],[60,556]],P=mkPath(A),Q=mkPath(A.map(p=>[MX(p[0]),p[1]]));
  T.ramps={A:{id:'A',mx:84.5,my:356,hw:18,dx:0,dy:-1,vmin:520,exit:[60,556,0,200],path:P},B:{id:'B',mx:291.5,my:356,hw:18,dx:0,dy:-1,vmin:520,exit:[316,556,0,200],path:Q}};
  for(const k of['A','B']){const q=T.ramps[k];q.crest=sNear(q.path,k==='A'?68:308,172)}
  // Zwischenebene: Das Wrack hängt mitten im Tisch über dem Spielfeld, zwischen den Quallen und der Krake.
  // Vier Laternen am Rand, zwei Fässer, in der Mitte die Schiffsglocke, dahinter die Kapitänsluke, unten zwei kleine Flipper mit einer Lücke
  {const S=[],s=(ax,ay,bx,by,o={})=>S.push({ax,ay,bx,by,r:3,e:.42,tag:null,on:true,pass:null,kick:0,i:0,...o}),M=(ax,ay,bx,by,o)=>{s(ax,ay,bx,by,o);s(MX(bx),by,MX(ax),ay,{...o,...(o&&o.tag?{i:3-o.i}:{})})};
   M(80,188,80,132);M(80,132,86,126);M(86,126,106,106,{tag:'luke',i:0,e:.6});M(106,106,112,100);M(112,100,124,100);M(124,100,150,100,{tag:'luke',i:1,e:.6});s(150,100,226,100);M(80,188,136,208);
   const fl=[{px:138,py:212,len:37,rest:.42,up:-.5,r0:6.5,r1:4.5,side:0,mini:true,oben:true,roll:4},{px:238,py:212,len:37,rest:PI-.42,up:PI+.5,r0:6.5,r1:4.5,side:1,mini:true,oben:true,roll:4}];
   for(const f of fl){f.a=f.rest;f.w=0;f.down=false;f.pa=f.a;T.flips.push(f)}
   T.oben={h:72,g:.5,vmax:560,segs:S,flips:fl,kreise:[{x:188,y:148,r:11,e:.75,tag:'glocke',on:true},{x:122,y:152,r:10,e:.5,kick:330,tag:'fass',k:0,on:true},{x:254,y:152,r:10,e:.5,kick:330,tag:'fass',k:1,on:true}],loch:{x:188,y:120,r:17,on:false},aus:234,ausX:[178,196],gleis:'B',weg:[[200,244,71],[226,246,70],[258,236,64],[284,222,54],[298,204,44],[303,188,41],[308,172,42]],
    rand:[[80,188],[80,132],[112,100],[264,100],[296,132],[296,188]]};
   for(const x of[106,270])seg(x,102,x,102,{r:3,e:.5}); // Stützen hinten
   const r=T.ramps.A;r.divAt=r.crest;r.alt=RP.mkPath3([[68,172,42],[55,158,50],[47,142,58],[50,127,69],[62,122,85],[77,131,89],[92,145,73]]);r.altEnde=(b,emit)=>{RP.release(b,20,20);b.ob=true;emit('oben',b)}}
  T.lukeFall=mkPath([[188,120],[188,150],[188,200],[188,250]]);
  T.toTop=mkPath([[129,314],[129,250],[129,76],[146,-34],[160,-56],[172,-58]]);T.lift=T.toTop;
  T.sensors=[{id:'spin',x:29,y:300,r:16},{id:'orbL',x:29,y:235,r:17},{id:'orbR',x:347,y:235,r:17},{id:'inL',x:60,y:596,r:13},{id:'inR',x:316,y:596,r:13},{id:'outL',x:26,y:620,r:12},{id:'outR',x:351,y:620,r:12},{id:'gap',x:256.5,y:300,r:15},...T.lanes.map(q=>({id:'lane',i:q.i,x:q.x,y:q.y,r:q.r}))];
  T.magnet={x:188,y:452,r:26};
  T.aims=[[28,350],[84.5,350],[129,346],[188,340],[256.5,340],[291.5,350],[348,350]];
  T.zeltAus=[95,190];
 },
 // Strudel: Das Zeichen in der Tischmitte dreht sich auf. Er fängt die Kugel, nimmt sie mit herum und schleudert sie zur Krake
 mitte:{pause:16,dauer:11,x:188,y:452,r:56,
  start(M){M.fang=[];this.say('DER STRUDEL ERWACHT!',{dur:2});this.sfx('whoosh')},
  schritt(M,dt){M.fang=M.fang.filter(q=>(q.t-=dt)>0)},
  // Ziel: das offene Maul, sonst eine stehende Schale, sonst die Welle
  ziel(){const G=this.G,d=this.T.drops.filter(d=>d.up);if(G.lock||G.sup)return[188,306];if(d.length){const q=d[Math.random()*d.length|0];return[q.x,q.y]}return[84.5,350]},
  feld(b,dt,M){if(M.t<.5||M.t>this.dauer-.9||b.ob||b.st!=='free'||this.G.magnet||this.G.cup||M.fang.some(q=>q.b===b))return;const dx=b.x-this.x,dy=b.y-this.y,d=Math.hypot(dx,dy);if(d>this.r)return;
   const z=this.ziel(),a0=Math.atan2(dy,dx),R=32,P=[];let a=a0,r=d;
   // Rechts herum einwärts, dann so lange weiter, bis die Bahn genau auf das Ziel zeigt
   for(let i=0;i<190;i++){P.push([this.x+r*Math.cos(a),this.y+r*Math.sin(a)]);const px=z[0]-P[i][0],py=z[1]-P[i][1],l=Math.hypot(px,py);if(a-a0>9.2&&(-Math.sin(a)*px+Math.cos(a)*py)/l>.994)break;a+=.12;r+=(R-r)*.09}
   const e=P[P.length-1],l=Math.hypot(z[0]-e[0],z[1]-e[1]);M.n++;const n=M.n;M.fang.push({b,t:3});M.t=Math.max(M.t,2.6);this.fx('strudel');this.sfx('whoosh');
   RP.ride(b,RP.mkPath(P,2),{v:430,done:q=>{RP.release(q,(z[0]-e[0])/l*880,(z[1]-e[1])/l*880);this.add(4000*Math.min(n,3));this.fx('pop',q.x,q.y,(4000*Math.min(n,3)).toLocaleString('de-DE'));this.fx('strudelAus');this.sfx('ding');if(n===3)this.after(.4,()=>{this.say('STRUDELRITT 15.000',{dur:2.2,big:true});this.add(15000);this.sfx('win')})}})},
  ende(M){}}};
RP.TH={id:'meer',d3:{blick:[[.66,26],[.6,34]],giI:1.35,kante:'#ffcf74',wand:'#0a5f86',tisch:'#0b4a5c',akzent:'#e5382f',flip:'#fff1dc',schl:['#f2452f','#ffb52e'],rampe:{A:'#ff5a1f',B:'#25e0d0'}},sprites:{bahn_wt:'bahn-auto-tuerkis.webp',krake:'auto-meer-krake.webp',qualle:'auto-meer-qualle.webp',muschel:'auto-meer-muschel.webp',koralle:'auto-meer-koralle.webp',truhe:'auto-meer-truhe.webp',strudel:'auto-meer-strudel.webp',kopf0:'auto-meer-kopf-0.webp',kopf1:'auto-meer-kopf-1.webp',kopf2:'auto-meer-kopf-2.webp',kopf3:'auto-meer-kopf-3.webp'},idx:1,title:'Meeresgrund',sub:'Bring die Krake zum Lachen',
 rule:{saver:10,own:'chain',neu:true,oben:1,immer:true},dmd:[[4,22,30],[0,70,92],[0,150,182],[130,242,255]],
 modes:[{name:'QUALLEN',intro:'QUALLENTANZ',hint:'TRIFF DIE QUALLEN',n:9,t:70,anim:'qualle'},{name:'WELLEN',intro:'WELLENREITEN',hint:'FAHR WELLE UND ROHR',n:3,t:60,anim:'wasser'},
  {name:'KITZELN',intro:'KRAKE KITZELN',hint:'TRIFF DIE KRAKE',n:5,t:65,anim:'krake'},{name:'FISCHE',intro:'FISCHSCHWARM',hint:'TRIFF DAS BLINKLICHT',n:3,t:70,anim:'fisch'}],
 tx:{start:'BRING DIE KRAKE ZUM LACHEN!',done:' GESCHAFFT!',allDone:'VIER PERLEN! AB ZUR TRUHE!',next:'NÄCHSTER AUFTRAG IN DER TRUHE',finale:'DIE KRAKE LACHT!',mb:'KRAKEN-MULTIBALL',
  booth:'MUSCHELSPIEL! AB ZUR TRUHE',lock:'KRAKE WACH – AB INS MAUL',rampA:['WELLE','WELLEN'],rampAAnim:'wasser',rampB:'SCHNECKENROHR!',rampBAnim:'fisch',kicks:'LUFTBLASEN BEREIT',kick:'LUFTBLASE!',
  own:'PERLENKETTE 5.000',hole:'TRUHE 1.000',hub:'KRAKE 1.500',fort:'DER STRUDEL DREHT ...',boothOpen:'MUSCHELN OFFEN',lanes:'STRUDEL WACH',bell:'TAUCHGLOCKE! BLASEN BEREIT',bellAnim:'qualle',timeUp:'ZEIT UM – IN DER TRUHE GEHT ES WEITER',
  oben:'AUF DEM WRACK!',obenZu:'GLEICH RECHTS SCHIESSEN!',obenOffen:'',luke:'LATERNEN: ',glocke:'LÄUTE DIE GLOCKE!',luk:'AB DURCH DIE LUKE!',doppelt:'JACKPOTS ZÄHLEN DOPPELT',obenJack:'GELÄUTET! ',noch:'SIE BLINZELT ... NOCH MAL!',sup:'AUF INS MAUL!',supJack:'SUPER-JACKPOT ',sSup:'SUPER-JACKPOT IM MAUL',ringJack:'KRAKEN-JACKPOT',ringAnim:'krake',bonus:['QUALLEN','WELLEN','KITZLER','PERLEN'],word:'OHA',sBooth:'TRUHE: MUSCHELSPIEL',sLock:'SCHIESS INS MAUL',sFinale:'TRUHE: KRAKE LACHT',sHole:'TRUHE: ',cup:'MUSCHELSPIEL'},
 lbl:{A:'WELLE',B:'STRÖMUNG',mag:'STRUDEL',hole:'TRUHE',booth:'MUSCHELN',ring:'KRAKE',kick:'BLASE'},
 help:['Tippe links oder rechts, dann schlägt der Flipper. Wenn du den Finger hältst, bleibt die Kugel liegen.','Zum <b>Abschießen</b> hältst du den Finger und lässt dann los.','Wischst du schnell nach oben, <b>rüttelst</b> du am Tisch. Aber nicht zu oft.','Wirf die drei <b>Schalen</b> vor der <b>Krake</b> um, dann wacht sie auf. Später schläft sie fester, dann musst du sie öfter umwerfen. Schieß ihr die Kugel ins Maul, und sie spuckt mehrere Kugeln aus.','Sind mehrere Kugeln unterwegs, gibt jede <b>Rampe</b> einen Jackpot. Hast du beide Rampen getroffen, reißt die Krake das Maul auf. Dort wartet der <b>Super-Jackpot</b>.','Ab und zu dreht sich in der Mitte ein <b>Strudel</b> auf. Er fängt die Kugel, wirbelt sie herum und schleudert sie zur Krake.','In der <b>Truhe</b> beginnt ein Auftrag. Jeder geschaffte Auftrag bringt eine Perle zurück.','Hast du vier Perlen, lacht an der Truhe die Krake, und es gibt drei Kugeln.','Die <b>Welle</b> bringt die Kugel immer hinauf aufs <b>Wrack</b>. Es hängt genau über der Krake und ist der zweite Weg zu ihr. Zünde die vier Laternen an und läute die <b>Glocke</b>: Davon wacht die Krake auf, und eine Luke geht auf. Triffst du die Luke, fällt ihr die Kugel ins Maul, und alle Jackpots zählen doppelt. Fällt die Kugel vorher herunter, bleiben die Laternen an, und sie rollt durchs Rohr zurück zum rechten Flipper.','Die beiden <b>Rampen</b> legen dir die Kugel genau richtig für die andere Rampe hin.','Triffst du alle vier <b>Muscheln</b> an den Seiten, wartet in der Truhe das Muschelspiel.','Triffst du acht <b>Quallen</b> schnell hintereinander, gibt es 5.000 Punkte.'],
 C:{night1:'#06283d',night2:'#0b4a5e',cream:'#e8fbff',gold:'#ffd76a',red:'#ff6b6b',redD:'#a8323a',redL:'#ffc2c2',pink:'#ff8fd0',wood1:'#f3e2b8',wood2:'#c9a86a',woodD:'#5e4a25',insOff:'#0a2c3c',clear:'#031722',frame:'#052030',lane:'#0b3a4e',ink:'rgba(2,24,36,.85)',hole:'#02121a'},
 pal:{floorFit:'slice',floorFile:'meer-platte.webp',platte3d:'meer-platte-3d-2.webp',tint:{wand_holz:185,sling:185,flip:185,pfosten:185},ringLbl:[188,171],mood:'water',noBulbs:true,pat:'waves',stars:false,dark:.2,darkC:'2,16,28',bg:['#052235','#0a4560','#0d5a66','#0a3b4a'],pools:[[106,288,110,'rgba(255,143,208,.2)'],[230,286,125,'rgba(160,110,255,.22)'],[188,690,210,'rgba(80,230,220,.14)'],[30,610,70,'rgba(255,215,106,.18)']],
  orn:['rgba(120,240,230,.22)','rgba(220,250,255,.35)'],crown:['rgba(80,230,220,.35)','rgba(255,255,255,.25)'],magLbl:'#bff6ff',mag:['#7fd6e6','#2a7f9a','#0a2c3c','#ffffff','#9ff3ff','#2aa7c9','cyan'],side:['#0e6a7a','#0a4f62'],
  yard:['#0b5563','#083846'],pond:['#134a6b','#0b2f4a'],booth:['#ff8fa8','#ffe3ea','#a8324f'],sling:['#fff0b8','#ffc46b','rgba(255,107,107,.9)'],flip:['#ffa3a3','#ff6b6b','#a8323a'],ballTint:'150,240,255',
  rampA:{tex:'bahn_wt',k:'flume',c:['#0a6a78','#14a3a8','#5fe0d6','rgba(230,255,250,.4)'],e:['#0b3c46','#9fe8e0','#ffffff','#3f9a94']},rampB:{tex:'bahn_wasser',k:'pipe',c:['#0b3350','#3b8fc4','#d8f4ff','#1c5a88']},lblA:'#b8fff4',lblB:'#cfeaff',lblRing:'#e3d1ff',
  bglow:'pink',rideCols:['#ff8fd0','#4de3e3','#b197fc','#ffd76a'],rideGlow:['pink','cyan','violet','gold'],bulbs:['cyan','white','blue'],bulbOff:'#3a7f90',cannon:false},
 art:{
  // Korallen als Stifte
  pin(g,q,a){if(a.spr(g,'koralle',q.x,q.y,q.r*3.4,{rot:q.x}))return;g.save();g.translate(q.x,q.y);g.fillStyle='rgba(2,12,20,.35)';g.beginPath();g.arc(2,4,q.r+3,0,TAU);g.fill();for(let k=0;k<6;k++){const a=k*TAU/6+q.x;g.fillStyle=k&1?'#ff8fa8':'#ff6f8f';g.beginPath();g.arc((q.r+1)*Math.cos(a),(q.r+1)*Math.sin(a),4.2,0,TAU);g.fill()}g.fillStyle='#ffc0cf';g.beginPath();g.arc(0,0,q.r-.5,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(-1.5,-2,2,0,TAU);g.fill();g.restore()},
  // Mitte: der Strudel dreht sich als Spirale
  center(g,a){if(a.spr(g,'strudel',188,662,150,{a:.92}))return;g.save();g.translate(188,662);g.lineCap='round';for(let arm=0;arm<3;arm++){for(const[w,c]of[[9,'rgba(4,40,60,.35)'],[4,'rgba(170,240,255,.4)'],[1.4,'rgba(255,255,255,.55)']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let t=0;t<=60;t++){const a=arm*TAU/3+t*.085,r=26+t*1.75;g.lineTo(r*Math.cos(a),r*Math.sin(a))}g.stroke()}}
   let s=3;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<26;i++){const a=r()*TAU,d=40+r()*95,q=1.5+r()*4;g.strokeStyle='rgba(220,250,255,.5)';g.lineWidth=1.2;g.beginPath();g.arc(d*Math.cos(a),d*Math.sin(a),q,0,TAU);g.stroke()}g.restore()},
  // Seegras im Hof
  yard(g){g.lineCap='round';for(let x=58;x<126;x+=9){const h=40+(x*7%30);g.strokeStyle=x%2?'#2fbf8a':'#1f9a72';g.lineWidth=4;g.beginPath();g.moveTo(x,478);g.bezierCurveTo(x-8,478-h*.4,x+8,478-h*.7,x-3,478-h);g.stroke()}},
  // Schatztruhe um den Eingang
  hole(g,a){if(a.spr(g,'truhe',20,612,46,{rot:.2}))return;g.save();g.translate(31,610);g.rotate(.24);g.fillStyle='rgba(2,12,20,.45)';g.beginPath();g.roundRect(-16,-22,34,50,7);g.fill();const w=g.createLinearGradient(-18,0,14,0);w.addColorStop(0,'#b9773a');w.addColorStop(1,'#6b3a14');g.fillStyle=w;g.strokeStyle='#3b1c06';g.lineWidth=1.5;g.beginPath();g.roundRect(-18,-25,32,50,[14,14,5,5]);g.fill();g.stroke();
   g.strokeStyle=a.C.gold;g.lineWidth=3;g.beginPath();g.moveTo(-18,-8);g.lineTo(14,-8);g.moveTo(-18,18);g.lineTo(14,18);g.stroke();g.fillStyle='#fff';for(const q of[[-12,-16],[6,-17],[-3,-20]]){g.beginPath();g.arc(q[0],q[1],2.6,0,TAU);g.fill()}g.restore()},
  // Krake: Körper fest, Arme folgen den Zielen
  ringBase(g,a){const w=a.T.wheel;g.fillStyle='rgba(2,12,20,.35)';g.beginPath();g.ellipse(w.x+4,w.y+8,36,33,0,0,TAU);g.fill()},
  ring(g,w,a){if(RP.gast&&RP.gast.ph!=='weg'){a.spr(g,'strudel',w.x,w.y,54);return} // sie ist gerade unten zu Besuch
   g.lineCap='round';for(const q of a.S.gondolas){const mx=(w.x+q.x)/2+(q.y-w.y)*.25,my=(w.y+q.y)/2-(q.x-w.x)*.25;
   {const P=[];for(let t=0;t<=10;t++){const u=t/10,v=1-u;P.push([v*v*w.x+2*v*u*mx+u*u*q.x,v*v*w.y+2*v*u*my+u*u*q.y])}if(a.strip(g,P,'wand_arm',24))continue}g.strokeStyle='rgba(2,12,20,.3)';g.lineWidth=14;g.beginPath();g.moveTo(w.x+3,w.y+5);g.quadraticCurveTo(mx+3,my+5,q.x+3,q.y+5);g.stroke();g.strokeStyle='#5d3a8f';g.lineWidth=14;g.beginPath();g.moveTo(w.x,w.y);g.quadraticCurveTo(mx,my,q.x,q.y);g.stroke();g.strokeStyle='#9a72c8';g.lineWidth=10;g.stroke();g.strokeStyle='#b592dc';g.lineWidth=3;g.beginPath();g.moveTo(w.x-2,w.y-2);g.quadraticCurveTo(mx-2,my-2,q.x-2,q.y-2);g.stroke()}
   if(a.spr(g,'krake',w.x,w.y+15,88))return;
   const gr=g.createRadialGradient(w.x-9,w.y-12,3,w.x,w.y,32);gr.addColorStop(0,'#c9a8ff');gr.addColorStop(.6,'#8a5fd6');gr.addColorStop(1,'#4a2a8a');g.fillStyle=gr;g.beginPath();g.ellipse(w.x,w.y-4,30,32,0,0,TAU);g.fill();
   for(const s of[-1,1]){g.fillStyle='#fff';g.beginPath();g.arc(w.x+s*12,w.y-19,7,0,TAU);g.fill();g.fillStyle='#1a0f38';g.beginPath();g.arc(w.x+s*12+2*Math.sin(a.clock),w.y-18,3.2,0,TAU);g.fill()}},
  gond(g,q,a){if(a.spr(g,'muschel',q.x,q.y,q.r*2.5)){if(q.lit||q.flash>0)a.lite(g,()=>a.glow(g,'pink',q.x,q.y,24,Math.max(q.flash,q.lit?.6:0)));return}g.fillStyle='rgba(2,12,20,.35)';g.beginPath();g.arc(q.x+2,q.y+3,q.r,0,TAU);g.fill();const gr=g.createRadialGradient(q.x-3,q.y-3,1,q.x,q.y,q.r);gr.addColorStop(0,q.lit?'#fff':'#ffd0ee');gr.addColorStop(1,q.lit?'#ff8fd0':'#b06fd8');g.fillStyle=gr;g.beginPath();g.arc(q.x,q.y,q.r,0,TAU);g.fill();g.strokeStyle='#4a2a8a';g.lineWidth=1.5;g.stroke();
   g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.arc(q.x,q.y,3.5,0,TAU);g.fill();if(q.lit||q.flash>0)a.lite(g,()=>a.glow(g,'pink',q.x,q.y,22,Math.max(q.flash,q.lit?.6:0)))},
  bump(g,hot,a){if(a.spr(g,'qualle',0,0,84)){if(hot){g.globalCompositeOperation='lighter';g.globalAlpha=.45;a.spr(g,'qualle',0,0,84);g.globalAlpha=1;g.globalCompositeOperation='source-over'}return}const gr=g.createRadialGradient(-10,-12,3,0,0,40);gr.addColorStop(0,'#fff');gr.addColorStop(.4,hot?'#ffe0f4':'#ffb3e0');gr.addColorStop(1,hot?'#ff8fd0':'#c95fa8');g.fillStyle=gr;g.beginPath();g.arc(0,0,40,0,TAU);g.fill();g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=2.5;g.stroke();
   g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=2;for(let k=0;k<8;k++){g.beginPath();g.moveTo(8*Math.cos(k*TAU/8),8*Math.sin(k*TAU/8));g.lineTo(34*Math.cos(k*TAU/8),34*Math.sin(k*TAU/8));g.stroke()}g.fillStyle='#fff';g.beginPath();g.arc(0,0,8,0,TAU);g.fill()},
  icon(g,i,x,y,col){g.save();g.translate(x,y);g.fillStyle=col;g.strokeStyle=col;g.lineWidth=1.8;g.lineCap='round';
   if(i===0){g.beginPath();g.arc(0,-1,7,PI,0);g.fill();g.beginPath();for(const k of[-5,0,5]){g.moveTo(k,0);g.lineTo(k+1.5,8)}g.stroke()}
   else if(i===1){g.beginPath();g.moveTo(-9,2);g.quadraticCurveTo(-4.5,-7,0,2);g.quadraticCurveTo(4.5,11,9,2);g.stroke()}
   else if(i===2){g.beginPath();g.arc(0,-3,5.5,0,TAU);g.fill();g.beginPath();for(const k of[-6,-2,2,6]){g.moveTo(k*.6,1);g.lineTo(k,9)}g.stroke()}
   else{g.beginPath();g.ellipse(-1,0,7,4.5,0,0,TAU);g.fill();g.beginPath();g.moveTo(5,0);g.lineTo(10,-5);g.lineTo(10,5);g.closePath();g.fill()}g.restore()}},
 anim:{
  krake(t,d){d.circ(16,11,8,3,true);d.px(13,9,0);d.px(19,9,0);d.line(13,13,19,13,0);for(let k=0;k<5;k++){const x=6+k*5,w=Math.round(2*Math.sin(t*6+k));d.line(11+k*2.5,18,x+w,24,3);d.line(x+w,24,x-w,29,2)}},
  qualle(t,d){const y=Math.round(3*Math.sin(t*4));for(let x=-8;x<=8;x++){const h=Math.round(Math.sqrt(64-x*x));d.line(16+x,13+y-h,16+x,13+y,x%3?3:2)}for(let k=0;k<4;k++)for(let j=0;j<10;j++)d.px(10+k*4+Math.round(Math.sin(t*6+j*.7+k)),14+y+j,j<5?2:1)},
  fisch(t,d){const x=4+(t*14)%22;for(let k=0;k<2;k++){const cx=x-k*9,cy=10+k*12;d.circ(cx,cy,4,3,true);d.line(cx-5,cy,cx-8,cy-3,3);d.line(cx-5,cy,cx-8,cy+3,3);d.px(cx+2,cy-1,0)}for(let k=0;k<3;k++)d.px(26+k*2,6+((t*9+k*4)%20|0),1)}}};
})();
