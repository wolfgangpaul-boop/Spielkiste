// Meeresgrund – der ruhige Tisch: Knopf taucht in der Nussschalen-Glocke. Die Krake hütet die Truhe mit den verlorenen Perlen; wer sie zum Lachen bringt, bekommt sie zurück
(()=>{const RP=globalThis.RP=globalThis.RP||{},PI=Math.PI,TAU=PI*2;
RP.CFG={g:.86,
 bump:{mode:'pts',br:15,pts:[[84,256,0,9,1.6,0],[138,270,0,9,1.6,2.1],[102,308,0,7,1.6,4.2]]},
 ring:{mode:'pts',gr:11,pts:[[186,262,6,6,1.8,0],[274,262,-6,6,1.8,1.5],[192,322,6,-5,1.8,3],[268,322,-6,-5,1.8,4.5]]}};
RP.TH={id:'meer',idx:1,title:'Meeresgrund',sub:'Bring die Krake zum Lachen',
 rule:{saver:14},dmd:[[4,22,30],[0,70,92],[0,150,182],[130,242,255]],
 modes:[{name:'QUALLEN',intro:'QUALLENTANZ',hint:'TRIFF DIE QUALLEN',n:9,t:70,anim:'qualle'},{name:'WELLEN',intro:'WELLENREITEN',hint:'FAHR WELLE UND ROHR',n:3,t:60,anim:'wasser'},
  {name:'KRAKE',intro:'KRAKE KITZELN',hint:'TRIFF IHRE ARME',n:5,t:65,anim:'krake'},{name:'FISCHE',intro:'FISCHSCHWARM',hint:'TRIFF DAS BLINKLICHT',n:3,t:70,anim:'fisch'}],
 tx:{start:'DIE KRAKE HÜTET DIE PERLEN. BRING SIE ZUM LACHEN!',done:' GESCHAFFT!',allDone:'VIER PERLEN! AB ZUR TRUHE!',next:'NÄCHSTER AUFTRAG IN DER TRUHE',finale:'DIE KRAKE LACHT!',mb:'KRAKEN-MULTIBALL',
  booth:'MUSCHELN OFFEN – MUSCHELSPIEL!',lock:'KRAKE GÄHNT – AB INS MAUL',rampA:['WELLE','WELLEN'],rampAAnim:'wasser',rampB:'BLUBB BLUBB!',rampBAnim:'fisch',kicks:'LUFTBLASEN BEREIT',kick:'LUFTBLASE!',
  hole:'TRUHE 1.000',hub:'KRAKE 1.500',fort:'DER STRUDEL DREHT ...',boothOpen:'MUSCHELN OFFEN',lanes:'STRUDEL WACH',bell:'TAUCHGLOCKE! BLASEN BEREIT',bellAnim:'qualle',timeUp:'ZEIT UM – IN DER TRUHE GEHT ES WEITER',
  ringJack:'KRAKEN-JACKPOT',ringAnim:'krake',bonus:['QUALLEN','WELLEN','ARME','PERLEN'],word:'PERLE',sBooth:'MUSCHELSPIEL WARTET',sLock:'KRAKE GÄHNT',sFinale:'TRUHE: KRAKE LACHT',sHole:'TRUHE: ',cup:'MUSCHELSPIEL'},
 lbl:{A:'WELLE',B:'STRÖMUNG',mag:'STRUDEL',hole:'TRUHE',booth:'MUSCHELN',ring:'KRAKE',kick:'BLASE'},
 help:['<b>Links und rechts tippen</b> bewegt die Flipper. Halten fängt die Kugel.','<b>Abschuss:</b> Finger halten und loslassen.','<b>Rütteln:</b> schnell nach oben wischen. Nicht zu oft!','Unter Wasser rollt die Kugel etwas langsamer.',
  'Die <b>Truhe</b> links in der Wand vergibt die Aufträge. Du triffst sie mit dem kleinen Flipper rechts oder über die <b>Welle</b>, wenn der Pfeil blinkt. Jeder geschaffte Auftrag bringt eine Perle zurück.','Vier Perlen: An der Truhe lacht die <b>Krake</b>, es gibt drei Kugeln.',
  '<b>P-E-R-L-E</b> umwerfen öffnet die Muscheln mit dem Muschelspiel.','Die <b>Strömung</b> bringt die Kugel zum kleinen Flipper. Die vier Ziele neben der Truhe lassen die Krake gähnen: Kugel ins Maul, Multiball.'],
 C:{night1:'#06283d',night2:'#0b4a5e',cream:'#e8fbff',gold:'#ffd76a',red:'#ff6b6b',redD:'#a8323a',redL:'#ffc2c2',pink:'#ff8fd0',wood1:'#f3e2b8',wood2:'#c9a86a',woodD:'#5e4a25',insOff:'#0a2c3c',clear:'#031722',frame:'#052030',lane:'#0b3a4e',ink:'rgba(2,24,36,.85)',hole:'#02121a'},
 pal:{pat:'waves',floorPat:true,stars:false,dark:.3,darkC:'2,16,28',bg:['#052235','#0a4560','#0d5a66','#0a3b4a'],pools:[[106,288,110,'rgba(255,143,208,.2)'],[230,286,125,'rgba(160,110,255,.22)'],[188,690,210,'rgba(80,230,220,.14)'],[30,610,70,'rgba(255,215,106,.18)']],
  orn:['rgba(120,240,230,.22)','rgba(220,250,255,.35)'],crown:['rgba(80,230,220,.35)','rgba(255,255,255,.25)'],magLbl:'#bff6ff',mag:['#7fd6e6','#2a7f9a','#0a2c3c','#ffffff','#9ff3ff','#2aa7c9','cyan'],side:['#0e6a7a','#0a4f62'],
  yard:['#0b5563','#083846'],pond:['#134a6b','#0b2f4a'],booth:['#ff8fa8','#ffe3ea','#a8324f'],sling:['#fff0b8','#ffc46b','rgba(255,107,107,.9)'],flip:['#ffa3a3','#ff6b6b','#a8323a'],ballTint:'150,240,255',
  rampA:{k:'flume',c:['#0a6a78','#14a3a8','#5fe0d6','rgba(230,255,250,.4)'],e:['#0b3c46','#9fe8e0','#ffffff','#3f9a94']},rampB:{k:'pipe',c:['#0b3350','#3b8fc4','#d8f4ff','#1c5a88']},lblA:'#b8fff4',lblB:'#cfeaff',lblRing:'#e3d1ff',
  bglow:'pink',rideCols:['#ff8fd0','#4de3e3','#b197fc','#ffd76a'],rideGlow:['pink','cyan','violet','gold'],bulbs:['cyan','white','blue'],bulbOff:'#3a7f90',cannon:false},
 art:{
  // Seegras im Hof
  yard(g){g.lineCap='round';for(let x=58;x<126;x+=9){const h=40+(x*7%30);g.strokeStyle=x%2?'#2fbf8a':'#1f9a72';g.lineWidth=4;g.beginPath();g.moveTo(x,478);g.bezierCurveTo(x-8,478-h*.4,x+8,478-h*.7,x-3,478-h);g.stroke()}},
  // Schatztruhe um den Eingang
  hole(g,a){g.save();g.translate(31,610);g.rotate(.24);g.fillStyle='rgba(2,12,20,.45)';g.beginPath();g.roundRect(-16,-22,34,50,7);g.fill();const w=g.createLinearGradient(-18,0,14,0);w.addColorStop(0,'#b9773a');w.addColorStop(1,'#6b3a14');g.fillStyle=w;g.strokeStyle='#3b1c06';g.lineWidth=1.5;g.beginPath();g.roundRect(-18,-25,32,50,[14,14,5,5]);g.fill();g.stroke();
   g.strokeStyle=a.C.gold;g.lineWidth=3;g.beginPath();g.moveTo(-18,-8);g.lineTo(14,-8);g.moveTo(-18,18);g.lineTo(14,18);g.stroke();g.fillStyle='#fff';for(const q of[[-12,-16],[6,-17],[-3,-20]]){g.beginPath();g.arc(q[0],q[1],2.6,0,TAU);g.fill()}g.restore()},
  // Krake: Körper fest, Arme folgen den Zielen
  ringBase(g,a){const w=a.T.wheel;g.fillStyle='rgba(2,12,20,.35)';g.beginPath();g.ellipse(w.x+4,w.y+8,36,33,0,0,TAU);g.fill()},
  ring(g,w,a){g.lineCap='round';for(const q of a.S.gondolas){const mx=(w.x+q.x)/2+(q.y-w.y)*.25,my=(w.y+q.y)/2-(q.x-w.x)*.25;g.strokeStyle='#4a2a8a';g.lineWidth=13;g.beginPath();g.moveTo(w.x,w.y);g.quadraticCurveTo(mx,my,q.x,q.y);g.stroke();g.strokeStyle='#8a5fd6';g.lineWidth=9;g.stroke()}
   const gr=g.createRadialGradient(w.x-9,w.y-12,3,w.x,w.y,32);gr.addColorStop(0,'#c9a8ff');gr.addColorStop(.6,'#8a5fd6');gr.addColorStop(1,'#4a2a8a');g.fillStyle=gr;g.beginPath();g.ellipse(w.x,w.y-4,30,32,0,0,TAU);g.fill();
   for(const s of[-1,1]){g.fillStyle='#fff';g.beginPath();g.arc(w.x+s*12,w.y-19,7,0,TAU);g.fill();g.fillStyle='#1a0f38';g.beginPath();g.arc(w.x+s*12+2*Math.sin(a.clock),w.y-18,3.2,0,TAU);g.fill()}},
  gond(g,q,a){g.fillStyle='rgba(2,12,20,.35)';g.beginPath();g.arc(q.x+2,q.y+3,q.r,0,TAU);g.fill();const gr=g.createRadialGradient(q.x-3,q.y-3,1,q.x,q.y,q.r);gr.addColorStop(0,q.lit?'#fff':'#ffd0ee');gr.addColorStop(1,q.lit?'#ff8fd0':'#b06fd8');g.fillStyle=gr;g.beginPath();g.arc(q.x,q.y,q.r,0,TAU);g.fill();g.strokeStyle='#4a2a8a';g.lineWidth=1.5;g.stroke();
   g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.arc(q.x,q.y,3.5,0,TAU);g.fill();if(q.lit||q.flash>0)a.lite(g,()=>a.glow(g,'pink',q.x,q.y,22,Math.max(q.flash,q.lit?.6:0)))},
  bump(g,hot){const gr=g.createRadialGradient(-10,-12,3,0,0,40);gr.addColorStop(0,'#fff');gr.addColorStop(.4,hot?'#ffe0f4':'#ffb3e0');gr.addColorStop(1,hot?'#ff8fd0':'#c95fa8');g.fillStyle=gr;g.beginPath();g.arc(0,0,40,0,TAU);g.fill();g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=2.5;g.stroke();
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
