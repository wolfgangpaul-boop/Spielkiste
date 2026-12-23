// Wüstenrallye – der schnelle Tisch: Knopf fährt mit der Blechlok durch die Wüste zur Oase, hängt Waggons an, holt Wasser und ist schneller als der Sandsturm
(()=>{const RP=globalThis.RP=globalThis.RP||{},PI=Math.PI,TAU=PI*2;
RP.CFG={upFlip:true,g:1.06,
 // Schlucht als Einlauf, der Zug fährt einmal um das ganze obere Feld, Felsen und Wasserturm stehen im Gleisoval
 // Düne in Serpentinen, Piste als S-Kurve
 pathA:[[107,514],[104,490],[86,476],[66,466],[62,448],[78,438],[102,434],[114,420],[108,402],[88,396],[70,390],[64,374],[76,362],[62,372],[56,392],[54,420],[42,490],[30,590],[38,700],[56,800],[60,864]],crestA:[70,390],
 pathB:[[269,514],[276,476],[282,440],[296,402],[318,382],[340,390],[346,412],[330,428],[304,432],[292,448],[300,466],[322,472],[342,482],[344,506],[328,526],[313,536]],crestB:[340,390],
 top:{rails:[[[128,78],[162,146]],[[248,78],[214,146]]],pins:[[188,104,6]],lanes:[[170,150,10],[188,150,10],[206,150,10]]},
 lift:[[170,414],[166,380],[150,300],[150,200],[160,140],[164,118]],
 bump:{mode:'pts',br:15.5,pts:[[120,252],[168,230],[172,282]]},
 hub:{x:232,y:256},
 ring:{mode:'pts',x:232,y:256,gr:9.5,pts:[0,1,2,3,4].map(k=>[188,254,0,54,.8,k*.3,9.5,114,0])}};
const cactus=(g,x,y,s)=>{g.save();g.translate(x,y);g.scale(s,s);g.lineCap='round';g.strokeStyle='#1f6b3a';g.lineWidth=9;g.beginPath();g.moveTo(0,10);g.lineTo(0,-12);g.moveTo(-9,-2);g.lineTo(-9,4);g.lineTo(0,4);g.moveTo(9,-8);g.lineTo(9,-1);g.lineTo(0,-1);g.stroke();
 g.strokeStyle='#3fa35c';g.lineWidth=5;g.stroke();g.fillStyle='#ff8fb0';g.beginPath();g.arc(0,-15,2.5,0,TAU);g.fill();g.restore()};
RP.TH={id:'wueste',sprites:{bahn_gleis:'bahn-auto-gleis.webp',bahn_sand:'bahn-auto-sand.webp',lok:'auto-wueste-lok.webp',waggon:'auto-wueste-waggon.webp',fels:'auto-wueste-fels.webp',turm:'auto-wueste-turm.webp',bahnhof:'auto-wueste-bahnhof.webp',oase:'auto-wueste-oase.webp'},idx:2,title:'Wüstenrallye',sub:'Mit der Blechlok zur Oase',
 rule:{saver:6,own:'express'},
 modes:[{name:'FELSEN',intro:'FELSENSLALOM',hint:'TRIFF DIE FELSEN',n:10,t:50,anim:'kaktus'},{name:'RALLYE',intro:'WÜSTENRALLYE',hint:'FAHR DÜNE UND PISTE',n:4,t:50,anim:'lok'},
  {name:'WAGGONS',intro:'WAGGONS ANHÄNGEN',hint:'TRIFF DEN ZUG',n:6,t:50,anim:'lok'},{name:'WASSER',intro:'WASSER HOLEN',hint:'TRIFF DAS BLINKLICHT',n:4,t:55,anim:'wasser'}],
 tx:{start:'AUF ZUR OASE! HÄNG DIE WAGGONS AN!',startAnim:'lok',done:' GESCHAFFT!',allDone:'ZUG KOMPLETT! AB ZUM BAHNHOF!',next:'NÄCHSTER AUFTRAG AM BAHNHOF',finale:'SANDSTURM-RENNEN!',mb:'DAMPF-MULTIBALL',
  booth:'SALOON OFFEN – HÜTCHENSPIEL!',lock:'WASSERTURM OFFEN – KUGEL HINEIN',rampA:['DÜNE','DÜNEN'],rampAAnim:'lok',rampB:'VOLLGAS!',rampBAnim:'lok',kicks:'DAMPF BEREIT',kick:'DAMPFSTOSS!',
  hole:'BAHNHOF 1.000',hub:'WASSERTURM 1.500',fort:'DIE OASE FLIMMERT ...',boothOpen:'SALOON OFFEN',lanes:'OASE IN SICHT',bell:'KESSEL HEISS! DAMPF BEREIT',bellAnim:'lok',timeUp:'ZEIT UM – AM BAHNHOF GEHT ES WEITER',
  ringJack:'ZUG-JACKPOT',ringAnim:'lok',bonus:['FELSEN','DÜNEN','WAGGONS','ETAPPEN'],word:'WAGEN',sBooth:'SALOON: HÜTCHENSPIEL',sLock:'WASSERTURM OFFEN',sFinale:'BAHNHOF: SANDSTURM',sHole:'BAHNHOF: ',cup:'HÜTCHENSPIEL'},
 lbl:{A:'DÜNE',B:'PISTE',mag:'OASE',hole:'BAHNHOF',booth:'SALOON',ring:'BLECHLOK',kick:'DAMPF'},
 help:['Tippe links oder rechts, dann schlägt der Flipper. Wenn du den Finger hältst, bleibt die Kugel liegen.','Zum <b>Abschießen</b> hältst du den Finger und lässt dann los.','Wischst du schnell nach oben, <b>rüttelst</b> du am Tisch. Aber nicht zu oft.','Das ist der schnelle Tisch. Die Kugel rollt flotter, der Retter hilft nur kurz, und für die Aufträge bleibt wenig Zeit.','Triffst du verschiedene Ziele kurz hintereinander, gibt es mehr Punkte. Dafür hast du acht Sekunden.','Triff den <b>Bahnhof</b> links, wenn der Pfeil blinkt. Das geht mit dem kleinen Flipper rechts oder über die <b>Düne</b>. Dann beginnt ein Auftrag.','Nach vier Etappen startet am Bahnhof das <b>Sandsturm-Rennen</b> mit drei Kugeln.','Wirf <b>W-A-G-E-N</b> um, dann öffnet sich der Saloon mit dem Hütchenspiel.','Über die <b>Piste</b> kommt die Kugel zum kleinen Flipper. Triffst du die vier Ziele neben dem Bahnhof, öffnet sich der Wasserturm. Dann gibt es mehrere Kugeln auf einmal.'],
 C:{night1:'#3a1f5c',night2:'#b5493a',cream:'#fff1d0',gold:'#ffd23f',red:'#d9482b',redD:'#7a1f10',redL:'#ffb199',pink:'#ffb347',insOff:'#5a2a14',clear:'#1e0e08',frame:'#2a1408',lane:'#4a2412',ink:'rgba(60,24,8,.85)',hole:'#1a0a04'},
 pal:{magR:69,ringLbl:[254,182],floorFit:'slice',floorFile:'wueste-platte.webp',tint:{wand_holz:22,sling:22},mood:'dust',noBulbs:true,pat:'dunes',floorShade:'rgba(40,10,6,.1)',stars:false,dark:.26,darkC:'40,14,4',bg:['#3a1f5c','#b5493a','#e08a3c','#c9742e'],pools:[[106,288,110,'rgba(255,200,120,.22)'],[230,270,125,'rgba(255,240,200,.2)'],[188,690,210,'rgba(255,220,120,.16)'],[30,610,70,'rgba(255,214,90,.2)']],
  orn:['rgba(120,60,20,.3)','rgba(255,240,200,.4)'],crown:['rgba(60,170,120,.5)','rgba(90,200,230,.45)'],magLbl:'#d8fff0',mag:['#7fd0c0','#2a8f7a','#0f3a30','#ffffff','#a8fff0','#2ab8a0','cyan'],side:['#c9742e','#e8a85a'],
  yard:['#b5652a','#8a4518'],pond:['#d9964a','#b06a28'],booth:['#8a4a1c','#e8c48a','#4a2408'],sling:['#ffe9a8','#ffb347','rgba(217,72,43,.9)'],flip:['#ff9a7a','#d9482b','#7a1f10'],ballTint:'255,210,150',
  rampA:{tex:'bahn_gleis',tw:21,k:'coaster',c:['#1c2233','#a9b2c6','#ffffff','#5d6680']},rampB:{tex:'bahn_sand',k:'flume',c:['#8a4f1d','#c98a3e','#e8b96a','rgba(255,240,200,.4)'],e:['#4a2c12','#d9a066','#fff1d0','#8a5a2e'],rip:'120,70,30'},lblA:'#fff1d0',lblB:'#fff1d0',lblRing:'#fff1d0',
  bglow:'gold',rideCols:['#c98a5a','#ffb347','#d9482b','#5cc8ff'],rideGlow:['gold','gold','red','blue'],bulbs:['gold','white','gold'],bulbOff:'#8a5a2e',cannon:false},
 art:{
  // Felsnadel in der Schlucht
  pin(g,q,a){if(a.spr(g,'fels',q.x,q.y,q.r*3.2,{rot:2}))return;g.save();g.translate(q.x,q.y);g.fillStyle='rgba(30,10,4,.4)';g.beginPath();g.arc(2,4,q.r+2,0,TAU);g.fill();g.beginPath();for(let k=0;k<7;k++){const a=k*TAU/7,r=(q.r+1.5)*(k&1?1:.8);g.lineTo(r*Math.cos(a),r*Math.sin(a))}g.closePath();g.fillStyle='#c9a27a';g.fill();g.strokeStyle='#4a2c12';g.lineWidth=1.5;g.stroke();g.restore()},
  // Mitte: die Oase mit Wasserloch und Palmen
  center(g,a){if(a.spr(g,'oase',188,662,138))return;g.save();g.translate(188,662);g.fillStyle='rgba(80,40,10,.3)';g.beginPath();g.ellipse(3,6,86,62,0,0,TAU);g.fill();g.fillStyle='#e8c07a';g.beginPath();g.ellipse(0,0,86,62,0,0,TAU);g.fill();g.fillStyle='#7cc46a';g.beginPath();g.ellipse(0,0,72,50,0,0,TAU);g.fill();
   const w=g.createRadialGradient(0,0,6,0,0,54);w.addColorStop(0,'#bff3ff');w.addColorStop(.6,'#3fb0e0');w.addColorStop(1,'#1c7fb0');g.fillStyle=w;g.beginPath();g.ellipse(0,0,54,36,0,0,TAU);g.fill();g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=1.3;for(const q of[40,26]){g.beginPath();g.ellipse(0,0,q,q*.66,0,.4,2.4);g.stroke()}
   for(const[x,y,s]of[[-66,-34,1],[62,-40,1.15],[70,30,.9],[-58,40,1.05]]){g.save();g.translate(x,y);g.scale(s,s);g.fillStyle='rgba(40,20,5,.3)';g.beginPath();g.arc(3,5,15,0,TAU);g.fill();for(let k=0;k<7;k++){g.save();g.rotate(k*TAU/7);g.fillStyle=k&1?'#2f8f46':'#43b35c';g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(10,-7,22,0);g.quadraticCurveTo(10,5,0,0);g.fill();g.restore()}g.fillStyle='#8a5a2e';g.beginPath();g.arc(0,0,3.5,0,TAU);g.fill();g.restore()}
   for(let k=0;k<3;k++){g.strokeStyle='rgba(120,60,20,.22)';g.lineWidth=2;g.beginPath();g.ellipse(0,0,104+k*16,78+k*13,0,k*.7,k*.7+2.2);g.stroke()}g.restore()},
  yard(g){cactus(g,76,392,1);cactus(g,108,430,1.15);cactus(g,82,456,.8)},
  pond(g){g.strokeStyle='rgba(120,60,20,.35)';g.lineWidth=2;for(let y=366;y<476;y+=14){g.beginPath();for(let x=245;x<335;x+=5)g.lineTo(x,y+4*Math.sin(x*.12+y));g.stroke()}cactus(g,298,400,.8)},
  // Bahnhofshäuschen um den Eingang
  hole(g,a){if(a.spr(g,'bahnhof',21,606,48,{rot:.2}))return;g.save();g.translate(31,610);g.rotate(.24);g.fillStyle='rgba(30,10,4,.45)';g.beginPath();g.roundRect(-15,-20,34,48,4);g.fill();const w=g.createLinearGradient(-18,0,14,0);w.addColorStop(0,'#f1cf96');w.addColorStop(1,'#c98a3e');g.fillStyle=w;g.strokeStyle='#5b3212';g.lineWidth=1.5;g.beginPath();g.roundRect(-18,-22,32,46,3);g.fill();g.stroke();
   g.fillStyle=a.C.red;g.beginPath();g.roundRect(-22,-30,40,10,3);g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(-2,-25,3.4,0,TAU);g.fill();g.stroke();g.restore()},
  // Gleis unter dem Zug, Wasserturm um die Nabe
  ringBase(g,a){const w=a.T.wheel;g.save();g.lineCap='round';for(let k=0;k<64;k++){const t=k*TAU/64,c=Math.cos(t),n=Math.sin(t),x=188+114*c,y=254+54*n,l=Math.hypot(54*c,114*n),nx=54*c/l,ny=114*n/l;g.strokeStyle='#6b3f1c';g.lineWidth=4;g.beginPath();g.moveTo(x-nx*11,y-ny*11);g.lineTo(x+nx*11,y+ny*11);g.stroke()}
   for(const o of[-6.5,6.5]){g.strokeStyle='#3a4056';g.lineWidth=4;g.beginPath();g.ellipse(188,254,114+o,54+o,0,0,TAU);g.stroke();g.strokeStyle='#c9ced9';g.lineWidth=1.6;g.stroke()}
   if(a.spr(g,'turm',w.x,w.y,58)){g.restore();return}
   g.fillStyle='rgba(30,10,4,.4)';g.beginPath();g.arc(w.x+4,w.y+7,25,0,TAU);g.fill();for(let k=0;k<14;k++){g.beginPath();g.moveTo(w.x,w.y);g.arc(w.x,w.y,24,k*TAU/14,(k+1)*TAU/14);g.closePath();g.fillStyle=k&1?'#b9773a':'#d99a52';g.fill()}g.strokeStyle='#5b3212';g.lineWidth=2.5;g.beginPath();g.arc(w.x,w.y,24,0,TAU);g.stroke();g.restore()},
  gond(g,q,a){const ro=Math.atan2((q.x-q.x0)/114*54,-(q.y-q.y0)/54*114);if(a.spr(g,q.k===4?'lok':'waggon',q.x,q.y,34,{rot:ro})){if(q.lit||q.flash>0)a.lite(g,()=>a.glow(g,'gold',q.x,q.y,22,Math.max(q.flash,q.lit?.5:0)));return}
   g.save();g.translate(q.x,q.y);g.rotate(ro);g.fillStyle='rgba(30,10,4,.4)';g.beginPath();g.roundRect(-8,-6,20,17,3);g.fill();
   if(q.k===4){g.fillStyle='#2b3146';g.beginPath();g.roundRect(-10,-8,20,16,3);g.fill();g.fillStyle=a.C.red;g.fillRect(-10,-8,7,16);g.fillStyle='#8b93a8';g.beginPath();g.arc(5,0,4,0,TAU);g.fill();g.fillStyle=a.C.gold;g.beginPath();g.arc(9,0,2,0,TAU);g.fill()}
   else{g.fillStyle=q.lit?'#ffd98a':'#b9773a';g.strokeStyle='#5b3212';g.lineWidth=1.4;g.beginPath();g.roundRect(-10,-8,20,16,3);g.fill();g.stroke();g.fillStyle=q.lit?'#fff':['#5cc8ff','#7ee081','#ffb347','#ff8fb0'][q.k];g.beginPath();g.roundRect(-6,-4.5,12,9,2);g.fill()}g.restore();
   if(q.lit||q.flash>0)a.lite(g,()=>a.glow(g,'gold',q.x,q.y,20,Math.max(q.flash,q.lit?.5:0)))},
  bump(g,hot,a){if(a.spr(g,'fels',0,0,86)){if(hot){g.globalCompositeOperation='lighter';g.globalAlpha=.45;a.spr(g,'fels',0,0,86);g.globalAlpha=1;g.globalCompositeOperation='source-over'}return}g.beginPath();[[38,2],[30,-24],[6,-39],[-22,-32],[-39,-8],[-33,20],[-10,38],[20,34]].forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();const gr=g.createLinearGradient(-30,-30,30,30);gr.addColorStop(0,hot?'#fff6d8':'#e0b890');gr.addColorStop(1,hot?'#ffb347':'#8a5a3a');g.fillStyle=gr;g.fill();g.strokeStyle='#4a2c12';g.lineWidth=2.5;g.stroke();
   g.strokeStyle='rgba(74,44,18,.5)';g.lineWidth=2;g.beginPath();g.moveTo(6,-39);g.lineTo(-4,-6);g.lineTo(-33,20);g.moveTo(-4,-6);g.lineTo(20,34);g.moveTo(-4,-6);g.lineTo(30,-24);g.stroke()},
  icon(g,i,x,y,col){g.save();g.translate(x,y);g.fillStyle=col;g.strokeStyle=col;g.lineWidth=1.8;g.lineCap='round';g.lineJoin='round';
   if(i===0){g.beginPath();g.moveTo(-8,7);g.lineTo(-4,-6);g.lineTo(4,-8);g.lineTo(9,7);g.closePath();g.fill()}
   else if(i===1){g.beginPath();g.moveTo(-5,9);g.lineTo(-5,-9);g.stroke();g.beginPath();g.moveTo(-5,-9);g.lineTo(8,-5);g.lineTo(-5,0);g.closePath();g.fill()}
   else if(i===2){g.fillRect(-8,-5,16,9);g.beginPath();g.arc(-4,7,2.4,0,TAU);g.arc(4,7,2.4,0,TAU);g.fill()}
   else{g.beginPath();g.moveTo(0,-9);g.quadraticCurveTo(8,2,0,8);g.quadraticCurveTo(-8,2,0,-9);g.fill()}g.restore()}},
 anim:{
  lok(t,d){const x=2+Math.round((t*10)%8),b=Math.round(Math.sin(t*14));d.rect(x+2,12+b,14,9,3);d.rect(x+12,7+b,7,14,2);d.rect(x+4,7+b,3,5,3);d.line(x,21+b,x+21,21+b,3);for(const k of[5,15]){d.circ(x+k,24,3,3,true);d.px(x+k,24,0)}for(let k=0;k<3;k++)d.circ(x+5-k*3-((t*12)%3|0),4-k,1+k*.6,1+((k+1)%2),false);d.line(0,28,31,28,2)},
  kaktus(t,d){d.rect(14,6,5,22,3);d.rect(7,12,4,8,3);d.rect(7,18,8,3,3);d.rect(22,9,4,8,3);d.rect(18,15,8,3,3);d.line(2,28,30,28,2);if(t*3%1<.5)d.circ(26,5,3,2,true);else d.circ(26,5,3,3,false)}}};
})();
