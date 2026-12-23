// Vulkan – der Tisch für Profis: Der kleine Drache hat sein Feuer verloren. Knopf bringt ihm vier Glutsteine, dann bricht der Vulkan als Feuerwerk aus
(()=>{const RP=globalThis.RP=globalThis.RP||{},PI=Math.PI,TAU=PI*2;
const arcP=(cx,cy,r,a0,a1,n)=>Array.from({length:n+1},(_,i)=>{const a=(a0+(a1-a0)*i/n)*Math.PI/180;return[cx+r*Math.cos(a),cy+r*Math.sin(a)]});
RP.CFG={mir:true,g:1.12,
 // Drachenzähne als Einlauf, der Drache sitzt in einem Kraterring aus Fels: hinein geht es nur von unten oder durch den Spalt oben
 // Tunnel im Zickzack, Lavastrom mit Knicken
 pathA:[[107,514],[100,486],[112,462],[70,446],[112,424],[70,406],[104,384],[76,362],[62,372],[56,392],[54,420],[42,490],[30,590],[38,700],[56,800],[60,864]],crestA:[104,384],
 pathB:[[269,514],[280,470],[284,430],[300,392],[330,384],[352,402],[338,430],[356,454],[340,480],[330,508],[313,536]],crestB:[330,384],
 top:{rails:[[[168,96],[150,150]],[[208,96],[226,150]]],lanes:[[134,126],[188,126],[242,126]]},
 walls:[{pts:arcP(230,262,58,142,228,7),style:'rock',r:6.5,e:.5},{pts:arcP(230,262,58,-48,38,7),style:'rock',r:6.5,e:.5}],
 bump:{mode:'pts',br:18,pts:[[112,256,0,30,1.1,0,18,26,0]]},
 ring:{mode:'pts',x:230,y:262,gr:10,pts:[[92,186],[150,176],[290,182],[152,318]]},
 hub:{x:230,y:262,cycle:5,open:.7}};
RP.TH={id:'vulkan',sprites:{bahn_lava:'bahn-auto-lava.webp',bahn_lila:'bahn-auto-lila.webp',drache:'auto-vulkan-drache.webp',glut:'auto-vulkan-glut.webp',brocken:'auto-vulkan-brocken.webp',see:'auto-vulkan-see.webp',krater:'auto-vulkan-krater.webp'},idx:3,title:'Vulkan',sub:'Bring dem kleinen Drachen sein Feuer zurück',
 rule:{saver:3,kickStart:true,own:'heat'},dmd:[[40,8,4],[120,24,6],[224,70,10],[255,176,64]],
 modes:[{name:'BROCKEN',intro:'LAVABROCKEN JAGEN',hint:'TRIFF DEN BROCKEN',n:6,t:45,anim:'glut'},{name:'LAVASTROM',intro:'LAVASTROM REITEN',hint:'FAHR STROM UND TUNNEL',n:4,t:45,anim:'glut'},
  {name:'GLUTSTEINE',intro:'GLUTSTEINE SAMMELN',hint:'TRIFF DIE GLUTSTEINE',n:6,t:45,anim:'glut'},{name:'FUNKEN',intro:'FUNKENFLUG',hint:'TRIFF DAS BLINKLICHT',n:4,t:50,anim:'drache'}],
 tx:{start:'DER KLEINE DRACHE HAT SEIN FEUER VERLOREN!',startAnim:'drache',done:' GESCHAFFT!',allDone:'VIER GLUTSTEINE! AB ZUM KRATER!',next:'NÄCHSTER AUFTRAG IM KRATER',finale:'VULKAN-FEUERWERK!',mb:'DRACHEN-MULTIBALL',
  booth:'HÖHLE OFFEN – EIERSPIEL!',lock:'DRACHE GÄHNT – KUGEL INS MAUL',rampA:['LAVASTROM','LAVASTRÖME'],rampAAnim:'glut',rampB:'DURCH DEN TUNNEL!',rampBAnim:'drache',kicks:'FEUERSTOSS BEREIT',kick:'FEUERSTOSS!',
  own:'GLUT! ALLES DOPPELT',hole:'KRATER 1.000',hub:'DRACHE 1.500',fort:'DER LAVASEE BRODELT ...',fortAnim:'glut',boothOpen:'HÖHLE OFFEN',lanes:'LAVASEE BRODELT',bell:'BLASEBALG! FEUERSTOSS BEREIT',bellAnim:'glut',timeUp:'ZEIT UM – IM KRATER GEHT ES WEITER',
  ringJack:'GLUT-JACKPOT',ringAnim:'glut',bonus:['BROCKEN','LAVASTRÖME','GLUTSTEINE','FEUER'],word:'FUNKE',sBooth:'HÖHLE: EIERSPIEL',sLock:'DRACHE GÄHNT',sFinale:'KRATER: FEUERWERK',sHole:'KRATER: ',cup:'EIERSPIEL'},
 lbl:{A:'LAVASTROM',B:'TUNNEL',mag:'LAVASEE',hole:'KRATER',booth:'HÖHLE',ring:'DRACHE',kick:'STOSS'},
 help:['Tippe links oder rechts, dann schlägt der Flipper. Wenn du den Finger hältst, bleibt die Kugel liegen.','Zum <b>Abschießen</b> hältst du den Finger und lässt dann los.','Wischst du schnell nach oben, <b>rüttelst</b> du am Tisch. Aber nicht zu oft.','Das ist der Tisch für Profis. Die Kugel ist am schnellsten, und es gibt keinen Retter. Den <b>Feuerstoß</b> außen musst du dir erst verdienen, mit dem Blasebalg an der Wand oder mit fünf Lavaströmen.','Triffst du den Drachen im Krater, zählen zwölf Sekunden lang alle Punkte doppelt.','Triff den <b>Krater</b> rechts, wenn der Pfeil blinkt. Das geht mit dem kleinen Flipper links oder über den <b>Lavastrom</b>. Jeder Auftrag bringt einen Glutstein.','Bei vier Glutsteinen bricht der Vulkan als <b>Feuerwerk</b> aus, mit drei Kugeln.','Wirf <b>F-U-N-K-E</b> um, dann öffnet sich die Höhle mit dem Eierspiel.','Durch den <b>Tunnel</b> kommt die Kugel zum kleinen Flipper. Triffst du die vier Ziele neben dem Krater, öffnet der <b>Drache</b> sein Maul. Triff es, solange es offen ist, dann gibt es mehrere Kugeln auf einmal.'],
 C:{night1:'#0d0610',night2:'#2a0a12',cream:'#ffe9c9',gold:'#ffb52e',red:'#ff4a1c',redD:'#8a1c04',redL:'#ffb199',pink:'#ff7a3c',wood1:'#8a8090',wood2:'#4a4352',woodD:'#16121c',steel1:'#d8d0e0',steel2:'#6a6478',insOff:'#1c0c10',clear:'#070308',frame:'#0d0610',lane:'#22101a',ink:'rgba(10,2,4,.9)',hole:'#050203'},
 pal:{magR:88,floorFit:'slice',floorFile:'vulkan-platte.webp',tint:{wand_holz:275,sling:275},mood:'ember',ringLbl:[240,327],walls:{rock:['#0d0610','#3a3038','#6a5a66']},noBulbs:true,pat:'cracks',stars:true,star:[150,40],dark:.24,darkC:'6,1,2',bg:['#0d0610','#2a0a12','#3a0e0a','#1a0808'],pools:[[106,288,110,'rgba(255,90,20,.24)'],[230,286,130,'rgba(255,170,40,.2)'],[188,690,210,'rgba(255,80,20,.14)'],[30,610,80,'rgba(255,140,30,.22)']],
  orn:['rgba(255,90,20,.25)','rgba(255,200,120,.35)'],crown:['rgba(255,90,20,.45)','rgba(255,200,60,.4)'],magLbl:'#ffc9a0',mag:['#ff9a4a','#b0300a','#2a0806','#ffffff','#ffe08a','#ff5a1c','red'],side:['#2a2028','#3a2c34'],
  yard:['#3a0e0a','#1a0606'],pond:['#2a1030','#120818'],booth:['#3a2c34','#6a5868','#0d0610'],sling:['#ffc46b','#ff6a1c','rgba(255,240,160,.9)'],flip:['#ffb199','#ff4a1c','#8a1c04'],ballTint:'255,150,80',
  rampA:{tex:'bahn_lava',k:'flume',c:['#5a1004','#c9300a','#ff8a1c','rgba(255,240,160,.5)'],e:['#1a0a08','#5a5560','#a8a0b0','#2a2228'],rip:'255,230,120'},rampB:{tex:'bahn_lila',k:'pipe',c:['#1e0a3a','#7a3fd6','#e0c8ff','#3f1c80']},lblA:'#ffc9a0',lblB:'#e0c8ff',lblRing:'#ffc9a0',
  bglow:'red',rideCols:['#ff7a3c','#ff4a1c','#ffb52e','#ffe08a'],rideGlow:['red','red','gold','gold'],bulbs:['red','gold','gold'],bulbOff:'#5a2a1a',cannon:false},
 art:{
  // Mitte: der Lavasee mit Schollen
  center(g,a){if(a.spr(g,'see',188,662,176))return;g.save();g.translate(188,662);const sh=(k,m)=>{g.beginPath();for(let i=0;i<18;i++){const a=i*TAU/18,r=k*(1+.16*Math.sin(i*2.3+m)+.1*Math.sin(i*5.1))*(i&1?1:.93);g.lineTo(r*1.25*Math.cos(a),r*Math.sin(a))}g.closePath()};
   sh(78,0);g.fillStyle='#120c14';g.fill();sh(70,0);const l=g.createRadialGradient(0,0,8,0,0,84);l.addColorStop(0,'#fff0a0');l.addColorStop(.35,'#ff9a2e');l.addColorStop(.8,'#e0380c');l.addColorStop(1,'#7a1404');g.fillStyle=l;g.fill();
   for(const[x,y,k,m]of[[-52,-22,15,1],[48,-30,12,2],[58,20,16,3],[-40,34,13,4],[6,-44,9,5],[-8,46,10,6]]){g.save();g.translate(x,y);sh(k,m);g.fillStyle='#2a2028';g.fill();g.strokeStyle='rgba(255,200,80,.7)';g.lineWidth=1.3;g.stroke();g.restore()}
   g.lineCap='round';for(let k=0;k<7;k++){const a=k*TAU/7+.3;let x=92*Math.cos(a)*1.2,y=92*Math.sin(a);g.beginPath();g.moveTo(x,y);for(let j=0;j<3;j++){x+=22*Math.cos(a+(j&1?.6:-.5));y+=22*Math.sin(a+(j&1?.6:-.5));g.lineTo(x,y)}g.strokeStyle='rgba(255,90,20,.35)';g.lineWidth=5;g.stroke();g.strokeStyle='rgba(255,200,90,.6)';g.lineWidth=1.4;g.stroke()}g.restore()},
  yard(g){for(const q of[[78,390,20,12],[108,430,24,14],[80,462,16,9]]){const gr=g.createRadialGradient(q[0],q[1],1,q[0],q[1],q[2]);gr.addColorStop(0,'#ffe08a');gr.addColorStop(.5,'#ff6a1c');gr.addColorStop(1,'rgba(160,20,0,0)');g.fillStyle=gr;g.beginPath();g.ellipse(q[0],q[1],q[2],q[3],.2,0,TAU);g.fill()}},
  pond(g){g.strokeStyle='rgba(180,120,255,.3)';g.lineWidth=2;for(let r=10;r<90;r+=13){g.beginPath();g.arc(296,410,r,0,TAU);g.stroke()}},
  // Kraterrand um den Eingang
  hole(g,a){if(a.spr(g,'krater',22,610,50))return;g.save();g.translate(32,610);g.rotate(.24);g.fillStyle='rgba(0,0,0,.5)';g.beginPath();g.ellipse(2,4,22,28,0,0,TAU);g.fill();g.beginPath();for(let k=0;k<14;k++){const a=k*TAU/14,r=k&1?1:.82;g.lineTo(21*r*Math.cos(a),27*r*Math.sin(a))}g.closePath();g.fillStyle='#3a3038';g.fill();g.strokeStyle='#120c14';g.lineWidth=2;g.stroke();
   const gr=g.createRadialGradient(0,0,6,0,0,19);gr.addColorStop(0,'#ffe08a');gr.addColorStop(.6,'#ff5a1c');gr.addColorStop(1,'rgba(120,10,0,0)');g.fillStyle=gr;g.beginPath();g.ellipse(0,0,14,20,0,0,TAU);g.fill();g.restore()},
  // Drachenkopf: Die Nabe ist sein Maul
  ringBase(g,a){const w=a.T.wheel;if(a.spr(g,'drache',w.x-5,w.y-5,88,{keep:1}))return;g.save();g.translate(w.x,w.y);g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.ellipse(4,8,38,40,0,0,TAU);g.fill();
   g.fillStyle='#2f7d5a';for(const s of[-1,1]){g.beginPath();g.moveTo(s*14,-30);g.lineTo(s*30,-56);g.lineTo(s*28,-22);g.closePath();g.fill()}
   const gr=g.createRadialGradient(-10,-16,4,0,0,40);gr.addColorStop(0,'#8fe0a8');gr.addColorStop(.6,'#3fa870');gr.addColorStop(1,'#1f6a48');g.fillStyle=gr;g.beginPath();g.ellipse(0,-4,34,38,0,0,TAU);g.fill();g.strokeStyle='#124a30';g.lineWidth=2;g.stroke();
   g.fillStyle='#ffe9a8';g.beginPath();g.ellipse(0,6,22,20,0,0,TAU);g.fill();for(const s of[-1,1]){g.fillStyle='#fff';g.beginPath();g.ellipse(s*13,-22,7,8,0,0,TAU);g.fill();g.fillStyle='#2a0806';g.beginPath();g.arc(s*13,-20,3.4,0,TAU);g.fill();g.fillStyle='#124a30';g.beginPath();g.arc(s*5,-8,1.8,0,TAU);g.fill()}g.restore()},
  ring(g,w,a){const h=a.T.scoops[2];if(h.off){g.strokeStyle='#124a30';g.lineWidth=3;g.lineCap='round';g.beginPath();g.arc(w.x,w.y-3,13,.25,PI-.25);g.stroke()}},
  gond(g,q,a){if(a.spr(g,'glut',q.x,q.y,q.r*2.7)){a.lite(g,()=>a.glow(g,'gold',q.x,q.y,q.lit?26:15,Math.max(q.flash,q.lit?.7:.2+.1*Math.sin(a.clock*4+q.k))));return}const hot=q.lit||q.flash>.3;g.fillStyle='rgba(0,0,0,.45)';g.beginPath();g.arc(q.x+2,q.y+3,q.r,0,TAU);g.fill();g.beginPath();g.moveTo(q.x,q.y-q.r-2);g.lineTo(q.x+q.r,q.y);g.lineTo(q.x,q.y+q.r+2);g.lineTo(q.x-q.r,q.y);g.closePath();
   const gr=g.createLinearGradient(q.x-q.r,q.y-q.r,q.x+q.r,q.y+q.r);gr.addColorStop(0,hot?'#fff':'#ffd08a');gr.addColorStop(.5,hot?'#ffe08a':'#ff7a1c');gr.addColorStop(1,hot?'#ff9a2e':'#a82a04');g.fillStyle=gr;g.fill();g.strokeStyle='#3a0e04';g.lineWidth=1.5;g.stroke();
   a.lite(g,()=>a.glow(g,'gold',q.x,q.y,q.lit?24:15,Math.max(q.flash,q.lit?.7:.25+.1*Math.sin(a.clock*4+q.k))))},
  bump(g,hot,a){if(a.spr(g,'brocken',0,0,88)){if(hot){g.globalCompositeOperation='lighter';g.globalAlpha=.5;a.spr(g,'brocken',0,0,88);g.globalAlpha=1;g.globalCompositeOperation='source-over'}return}g.beginPath();[[39,0],[30,-25],[8,-39],[-20,-33],[-39,-10],[-34,20],[-12,38],[18,35]].forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=hot?'#5a2a1a':'#2a2028';g.fill();g.strokeStyle='#0d0610';g.lineWidth=2.5;g.stroke();
   g.lineCap='round';for(const[w,c]of[[7,'rgba(255,90,20,.6)'],[3,hot?'#fff':'#ffd060']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(8,-39);g.lineTo(-2,-8);g.lineTo(-34,20);g.moveTo(-2,-8);g.lineTo(18,35);g.moveTo(-2,-8);g.lineTo(30,-25);g.stroke()}},
  icon(g,i,x,y,col){g.save();g.translate(x,y);g.fillStyle=col;g.strokeStyle=col;g.lineWidth=1.8;g.lineCap='round';g.lineJoin='round';
   if(i===0){g.beginPath();g.moveTo(-8,6);g.lineTo(-5,-6);g.lineTo(4,-8);g.lineTo(9,5);g.lineTo(1,9);g.closePath();g.fill()}
   else if(i===1){g.beginPath();g.moveTo(-9,2);g.quadraticCurveTo(-4.5,-7,0,2);g.quadraticCurveTo(4.5,11,9,2);g.stroke()}
   else if(i===2){g.beginPath();g.moveTo(0,-9);g.lineTo(7,0);g.lineTo(0,9);g.lineTo(-7,0);g.closePath();g.fill()}
   else{g.beginPath();for(let k=0;k<8;k++){const a=k*TAU/8,r=k&1?3:9;g.lineTo(r*Math.cos(a),r*Math.sin(a))}g.closePath();g.fill()}g.restore()}},
 anim:{
  drache(t,d){const b=Math.round(Math.sin(t*5));d.circ(13,14+b,8,3,true);d.rect(17,13+b,10,6,3);d.px(11,11+b,0);d.px(12,11+b,0);d.line(8,6+b,6,2+b,3);d.line(14,5+b,15,1+b,3);d.px(25,14+b,0);const n=(t*8|0)%4;for(let k=0;k<n;k++)d.circ(29+k*1,18+b-k*3,1,k<2?2:1,false)},
  glut(t,d){const p=Math.sin(t*6)>0?3:2;d.line(16,3,26,14,p);d.line(26,14,16,27,p);d.line(16,27,6,14,p);d.line(6,14,16,3,p);for(let y=8;y<23;y++)d.line(16-Math.min(y-5,24-y,7),y,16+Math.min(y-5,24-y,7),y,y%3?2:1);d.px(13,11,3);d.px(14,10,3);for(let k=0;k<3;k++)d.px(4+k*11,2+((t*10+k*5)%6|0),1)}}};
})();
