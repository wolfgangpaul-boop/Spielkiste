// Kirschgarten – der leichte Tisch: Der Sturm hat die Kirschen verstreut, Knopf hilft dem Igel bei der Ernte fürs Kirschfest
(()=>{const RP=globalThis.RP=globalThis.RP||{},TAU=Math.PI*2;
RP.CFG={mir:true,g:.9,
 // Blumentöpfe statt Schienen, zwei Gartenzäune als Terrassen: Die Kugel kullert im Zickzack durch den Garten zum Baum
 // Gartenschlauch liegt in zwei Windungen
 pathA:[[107,514],[104,486],[112,462],[104,442],[84,440],[72,456],[84,470],[102,460],[108,436],[98,414],[78,410],[66,424],[76,438],[94,430],[102,408],[98,384],[76,362],[62,372],[56,392],[54,420],[42,490],[30,590],[38,700],[56,800],[60,864]],crestA:[98,384],
 top:{rails:[],pins:[[168,120,8],[208,120,8]],lanes:[[148,124],[188,124],[228,124]]},
 walls:[{pts:[[48,206],[176,238]],style:'fence',r:3.5,e:.3},{pts:[[328,262],[276,278]],style:'fence',r:3.5,e:.3}],
 bump:{mode:'pts',br:15,pts:[[86,160],[140,178],[100,296]]},
 hub:{x:230,y:304},
 ring:{mode:'pts',x:230,y:304,gr:9.5,pts:[[272,170,0,4,1.4,0],[288,216,0,4,1.4,1],[232,184,0,4,1.4,2],[196,268,0,4,1.4,3],[160,300,0,4,1.4,4]]}};
const leaf=(g,x,y,a,s,c)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(s*.5,-s*.45,s,0);g.quadraticCurveTo(s*.5,s*.45,0,0);g.fill();g.restore()};
RP.TH={id:'kirsch',sprites:{bahn_gruen:'bahn-auto-gruen.webp',bahn_bach:'bahn-auto-bach.webp',baum:'auto-kirsch-baum.webp',bluete:'auto-kirsch-bluete.webp',kirsche:'auto-kirsch-kirsche.webp',topf:'auto-kirsch-topf.webp',haus:'auto-kirsch-haus.webp',beet:'auto-kirsch-beet.webp'},idx:0,title:'Kirschgarten',sub:'Hilf dem Igel bei der Kirschernte',
 rule:{saver:15,regrow:12,noTimer:true},
 modes:[{name:'BLÜTEN',intro:'BLÜTENTANZ',hint:'TRIFF DIE BLÜTEN',n:8,anim:'blume'},{name:'GIESSEN',intro:'ALLES GIESSEN',hint:'FAHR SCHLAUCH UND BACH',n:3,anim:'wasser'},
  {name:'KIRSCHBAUM',intro:'KIRSCHEN PFLÜCKEN',hint:'TRIFF DIE KIRSCHEN',n:5,anim:'kirsche'},{name:'KÖRBE',intro:'KÖRBE TRAGEN',hint:'TRIFF DAS BLINKLICHT',n:3,anim:'kirsche'}],
 tx:{start:'DER STURM WAR DA. HILF DEM IGEL ERNTEN!',done:' GESCHAFFT!',allDone:'ALLE KÖRBE VOLL! AB INS VOGELHAUS!',next:'NÄCHSTER AUFTRAG IM VOGELHAUS',finale:'KIRSCHFEST!',mb:'KIRSCHEN-MULTIBALL',
  booth:'SCHUPPEN OFFEN – TOPFSPIEL!',lock:'ASTLOCH FREI – AB IN DEN BAUM',rampA:['GIESSKANNE','GIESSKANNEN'],rampAAnim:'wasser',rampB:'PLITSCH PLATSCH!',kicks:'HECKE DICHT',kick:'HECKE!',
  hole:'VOGELHAUS 1.000',hub:'ASTLOCH 1.500',fort:'DER IGEL SCHNUPPERT ...',fortAnim:'knopf',boothOpen:'SCHUPPEN OFFEN',lanes:'IGEL WACH',bell:'KANNE VOLL!',bellAnim:'wasser',
  ringJack:'KIRSCHBAUM-JACKPOT',ringAnim:'kirsche',bonus:['BLÜTEN','GIESSKANNEN','KIRSCHEN','KÖRBE'],word:'ERNTE',sBooth:'SCHUPPEN: TOPFSPIEL',sLock:'ASTLOCH FREI',sFinale:'VOGELHAUS: KIRSCHFEST',sHole:'VOGELHAUS: ',cup:'TOPFSPIEL'},
 lbl:{A:'GARTENSCHLAUCH',B:'BACH',mag:'IGEL',hole:'VOGELHAUS',booth:'SCHUPPEN',ring:'KIRSCHBAUM',kick:'HECKE'},
 help:['Tippe links oder rechts, dann schlägt der Flipper. Wenn du den Finger hältst, bleibt die Kugel liegen.','Zum <b>Abschießen</b> hältst du den Finger und lässt dann los.','Das ist der gemütliche Tisch. Rollt die Kugel außen weg, wirft die <b>Hecke</b> sie zurück. Danach wächst die Hecke zwölf Sekunden lang nach. Zeitdruck gibt es hier nicht.','Triff das <b>Vogelhaus</b> rechts, wenn der Pfeil blinkt. Das geht mit dem kleinen Flipper links oder über den <b>Gartenschlauch</b>. Dann beginnt ein Auftrag.','Jeder Auftrag füllt einen Korb. Sind alle vier voll, beginnt im Vogelhaus das <b>Kirschfest</b> mit drei Kugeln.','Wirf <b>E-R-N-T-E</b> um, dann öffnet sich der Schuppen mit dem Topfspiel.','Über den <b>Bach</b> kommt die Kugel zum kleinen Flipper. Triffst du die vier Ziele neben dem Vogelhaus, öffnet sich das Astloch im <b>Kirschbaum</b>. Dann gibt es mehrere Kugeln auf einmal.'],
 C:{night1:'#3f9bd1',night2:'#58b98c',cream:'#fffbe8',gold:'#ffd34d',red:'#e0243f',redD:'#8e1230',pink:'#ff9ec4',insOff:'#1d5a34',clear:'#0f2e1c',lane:'#1f5a36',frame:'#1c4a2c',ink:'rgba(12,50,24,.85)',hole:'#0c2414'},
 pal:{magR:78,ringLbl:[103,327],floorFit:'slice',floorFile:'kirsch-platte.webp',tint:{wand_holz:110,pfosten:0},mood:'petal',walls:{fence:['#6b4a2a','#f4ead6','#ffffff']},noBulbs:true,pat:'meadow',stars:false,dark:.15,floorShade:'rgba(4,30,20,.12)',darkC:'10,40,30',bg:['#3f9bd1','#58b98c','#3f9a55','#2f7d46'],pools:[[106,288,110,'rgba(255,170,205,.3)'],[230,286,125,'rgba(255,255,255,.2)'],[188,690,210,'rgba(255,240,150,.2)'],[30,610,70,'rgba(255,214,90,.2)']],
  orn:['rgba(255,255,255,.25)','rgba(255,255,255,.45)'],crown:['rgba(255,255,255,.35)','rgba(255,214,90,.45)'],magLbl:'#fff6c9',mag:['#c9a06a','#8a5a2e','#4a2c12','#ffffff','#ffd98a','#c9772e','gold'],side:['#3d9a4a','#58b862'],
  yard:['#7a5433','#553720'],pond:['#5ec8f0','#2f8fd0'],booth:['#b5651d','#e8c48a','#6b3a14'],sling:['#fff3b0','#ffc94d','rgba(224,36,63,.9)'],flip:['#ff8a9c','#e0243f','#8e1230'],ballTint:'255,190,210',
  rampA:{tex:'bahn_gruen',k:'pipe'},rampB:{tex:'bahn_bach',k:'flume'},lblA:'#e6ffd8',lblB:'#d8f6ff',lblRing:'#ffffff',bglow:'pink',rideCols:['#ff9ec4','#3fae6a','#e0243f','#ffb347'],rideGlow:['pink','green','red','gold'],bulbs:['white','pink','gold'],bulbOff:'#dfeccd',cannon:false},
 art:{
  // Blumentöpfe als Pfosten
  pin(g,q,a){if(a.spr(g,'topf',q.x,q.y,q.r*3))return;g.save();g.translate(q.x,q.y);g.fillStyle='rgba(5,20,10,.35)';g.beginPath();g.arc(2,4,q.r+2,0,TAU);g.fill();g.fillStyle='#c9673a';g.strokeStyle='#7a3414';g.lineWidth=1.5;g.beginPath();g.arc(0,0,q.r+1,0,TAU);g.fill();g.stroke();g.fillStyle='#5b3212';g.beginPath();g.arc(0,0,q.r-2,0,TAU);g.fill();
   for(let k=0;k<5;k++){g.fillStyle='#fff3a0';g.beginPath();g.arc(3.2*Math.cos(k*1.257),3.2*Math.sin(k*1.257),2.6,0,TAU);g.fill()}g.fillStyle='#ff8fb0';g.beginPath();g.arc(0,0,1.8,0,TAU);g.fill();g.restore()},
  // Mitte: der Igel im runden Beet, drumherum Trittsteine
  center(g,a){if(a.spr(g,'beet',188,662,156))return;g.save();g.translate(188,662);for(let k=0;k<14;k++){const a=k*TAU/14+.2;g.save();g.translate(124*Math.cos(a),124*Math.sin(a));g.rotate(a+1.57);g.fillStyle='rgba(20,60,25,.35)';g.beginPath();g.ellipse(1.5,3,15,9,0,0,TAU);g.fill();g.fillStyle=k&1?'#cfd3c4':'#b9bfae';g.beginPath();g.ellipse(0,0,15,9,0,0,TAU);g.fill();g.restore()}
   g.fillStyle='rgba(60,34,14,.55)';g.beginPath();g.arc(0,0,74,0,TAU);g.fill();g.strokeStyle='rgba(244,234,214,.6)';g.lineWidth=3;g.setLineDash([7,6]);g.stroke();g.setLineDash([]);
   for(let k=0;k<10;k++){const a=k*TAU/10,x=58*Math.cos(a),y=58*Math.sin(a);leaf(g,x,y,a+2.4,11,'#4caf50');leaf(g,x,y,a-2.4,11,'#6fcf6a');g.fillStyle=['#ff8fb0','#fff3a0','#ffffff'][k%3];for(let j=0;j<5;j++){g.beginPath();g.arc(x+4*Math.cos(j*1.257),y+4*Math.sin(j*1.257),3,0,TAU);g.fill()}g.fillStyle='#f5a800';g.beginPath();g.arc(x,y,2.2,0,TAU);g.fill()}
   g.fillStyle='#6b4321';g.beginPath();for(let k=0;k<=18;k++){const a=Math.PI*1.02+k*(Math.PI*.96)/18,r=k&1?42:25;g.lineTo(r*Math.cos(a),r*Math.sin(a))}g.closePath();g.fill();g.fillStyle='#e8c48a';g.beginPath();g.ellipse(-27,7,9,6,0,0,TAU);g.ellipse(27,7,9,6,0,0,TAU);g.fill();g.restore()},
  // Beet: Reihen mit kleinen Pflanzen
  yard(g){for(let y=366;y<480;y+=19){g.strokeStyle='rgba(40,22,8,.5)';g.lineWidth=5;g.beginPath();g.moveTo(52,y);g.lineTo(126,y+10);g.stroke();for(let x=60;x<124;x+=13){leaf(g,x,y+(x-52)*.135-2,-2.2,7,'#6fcf6a');leaf(g,x,y+(x-52)*.135-2,-.9,7,'#4caf50')}}},
  // Vogelhaus um den Eingang in der Wand
  hole(g,a){if(a.spr(g,'haus',22,606,46,{rot:.2}))return;g.save();g.translate(31,610);g.rotate(.24);g.fillStyle='rgba(5,20,10,.4)';g.beginPath();g.roundRect(-15,-17,32,46,6);g.fill();const w=g.createLinearGradient(-17,0,13,0);w.addColorStop(0,'#f1cf96');w.addColorStop(1,'#b9773a');g.fillStyle=w;g.strokeStyle='#6b3a14';g.lineWidth=1.5;g.beginPath();g.roundRect(-17,-20,30,44,5);g.fill();g.stroke();
   g.fillStyle=a.C.red;g.strokeStyle='#8e1230';g.beginPath();g.moveTo(-23,-17);g.lineTo(-2,-37);g.lineTo(19,-17);g.closePath();g.fill();g.stroke();g.fillStyle='#6b3a14';g.beginPath();g.arc(-2,19,2.4,0,TAU);g.fill();g.restore()},
  // Baum: Stamm und Krone unter den Kirschen
  ringBase(g,a){const w=a.T.wheel;if(a.spr(g,'baum',w.x,w.y,150))return;g.save();g.translate(w.x,w.y);g.fillStyle='rgba(5,20,10,.3)';g.beginPath();g.ellipse(5,10,74,62,0,0,TAU);g.fill();
   const tr=g.createLinearGradient(-9,0,9,0);tr.addColorStop(0,'#a0703f');tr.addColorStop(1,'#6b4321');g.fillStyle=tr;g.beginPath();g.moveTo(-9,20);g.lineTo(9,20);g.lineTo(14,84);g.lineTo(-14,84);g.closePath();g.fill();
   [[0,-6,58,'#2f8f46'],[-44,6,34,'#39a352'],[44,6,34,'#39a352'],[-24,-36,36,'#43b35c'],[26,-36,36,'#43b35c'],[0,-12,40,'#4fc267']].forEach(q=>{g.fillStyle=q[3];g.beginPath();g.arc(q[0],q[1],q[2],0,TAU);g.fill()});
   let s=5;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<46;i++){const an=r()*TAU,d=r()*62;leaf(g,d*Math.cos(an),-8+d*.8*Math.sin(an),r()*TAU,9,r()<.5?'#2c8a42':'#66d07c')}g.restore()},
  gond(g,q,a){if(a.spr(g,'kirsche',q.x+1,q.y-4,q.r*2.9)){if(q.lit||q.flash>0)a.lite(g,()=>a.glow(g,'white',q.x,q.y,22,Math.max(q.flash,q.lit?.55:0)));return}g.strokeStyle='#3b7a2a';g.lineWidth=1.6;g.beginPath();g.moveTo(q.x,q.y-q.r+2);g.quadraticCurveTo(q.x+3,q.y-q.r-6,q.x-2,q.y-q.r-9);g.stroke();leaf(g,q.x-2,q.y-q.r-9,-.5,8,'#5fd06f');
   g.fillStyle='rgba(5,20,10,.35)';g.beginPath();g.arc(q.x+2,q.y+3,q.r,0,TAU);g.fill();const gr=g.createRadialGradient(q.x-3,q.y-4,1,q.x,q.y,q.r);gr.addColorStop(0,q.lit?'#fff':'#ff9aa8');gr.addColorStop(.35,q.lit?'#ff5a6e':'#e0243f');gr.addColorStop(1,'#8e1230');g.fillStyle=gr;g.beginPath();g.arc(q.x,q.y,q.r,0,TAU);g.fill();
   if(q.lit||q.flash>0)a.lite(g,()=>a.glow(g,'white',q.x,q.y,20,Math.max(q.flash,q.lit?.5:0)))},
  bump(g,hot,a){if(a.spr(g,'bluete',0,0,88)){if(hot){g.globalCompositeOperation='lighter';g.globalAlpha=.45;a.spr(g,'bluete',0,0,88);g.globalAlpha=1;g.globalCompositeOperation='source-over'}return}for(let k=0;k<5;k++){const an=k*TAU/5-Math.PI/2;g.fillStyle=hot?'#fff':'#ffd0e2';g.strokeStyle='#d96a9a';g.lineWidth=2;g.beginPath();g.ellipse(22*Math.cos(an),22*Math.sin(an),19,15,an,0,TAU);g.fill();g.stroke()}
   const c=g.createRadialGradient(-4,-5,2,0,0,17);c.addColorStop(0,'#fff8c0');c.addColorStop(1,hot?'#ffe14d':'#f5a800');g.fillStyle=c;g.beginPath();g.arc(0,0,16,0,TAU);g.fill();g.strokeStyle='#a36a00';g.stroke()},
  icon(g,i,x,y,col){g.save();g.translate(x,y);g.fillStyle=col;g.strokeStyle=col;g.lineWidth=1.8;g.lineCap='round';
   if(i===0)for(let k=0;k<5;k++){g.beginPath();g.arc(5*Math.cos(k*TAU/5),5*Math.sin(k*TAU/5),3.4,0,TAU);g.fill()}
   else if(i===1){g.beginPath();g.moveTo(0,-9);g.quadraticCurveTo(8,2,0,8);g.quadraticCurveTo(-8,2,0,-9);g.fill()}
   else if(i===2){g.beginPath();g.arc(-4,4,4,0,TAU);g.arc(5,5,4,0,TAU);g.fill();g.beginPath();g.moveTo(-4,0);g.lineTo(1,-9);g.lineTo(5,1);g.stroke()}
   else{g.beginPath();g.moveTo(-8,-1);g.lineTo(8,-1);g.lineTo(5,8);g.lineTo(-5,8);g.closePath();g.fill();g.beginPath();g.arc(0,-1,7,Math.PI,0);g.stroke()}g.restore()}},
 anim:{
  kirsche(t,d){const s=Math.round(2*Math.sin(t*5));d.line(16,4,9+s,16,2);d.line(16,4,23+s,18,2);d.circ(9+s,19,5,3,true);d.circ(23+s,21,5,3,true);d.px(7+s,17,1);d.px(21+s,19,1);d.rect(16,3,6,2,3);d.px(22,4,3)},
  blume(t,d){const a=t*2;for(let k=0;k<5;k++)d.circ(16+7*Math.cos(a+k*TAU/5),14+7*Math.sin(a+k*TAU/5),4,k%2?3:2,true);d.circ(16,14,3,1,true);d.line(16,22,16,30,2)}}};
})();
