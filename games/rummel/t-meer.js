// Meeresgrund – der ruhige Tisch: Knopf taucht in der Nussschalen-Glocke. Die Krake hütet die Truhe mit den verlorenen Perlen; wer sie zum Lachen bringt, bekommt sie zurück
(()=>{const RP=globalThis.RP=globalThis.RP||{},PI=Math.PI,TAU=PI*2;
const arcP=(cx,cy,r,a0,a1,n)=>Array.from({length:n+1},(_,i)=>{const a=(a0+(a1-a0)*i/n)*Math.PI/180;return[cx+r*Math.cos(a),cy+r*Math.sin(a)]});
RP.CFG={g:.86,
 // Alles rund und gespiegelt: zwei Muschelbögen als Einlauf mit einer Perle in der Mitte, die Krake sitzt mittig, Quallen und Korallen paarweise
 pathA:[[107,514],[110,480],[104,446],[90,420],[84,394],[94,372],[84,362],[76,362],[62,372],[56,392],[54,420],[42,490],[30,590],[38,700],[56,800],[60,864]],crestA:[94,372],
 pathB:[[269,514],[276,476],[284,440],[300,410],[326,402],[346,420],[346,446],[326,460],[304,450],[298,428],[312,408],[336,410],[350,436],[348,470],[334,504],[313,536]],crestB:[326,402],
 top:{rails:[arcP(118,121,36,-52,52,8),arcP(258,121,36,232,128,8)],pins:[[188,112,8]],lanes:[[124,124],[188,146,12],[252,124]]},
 lift:[[170,414],[166,380],[150,300],[130,220],[118,150],[116,112]],
 pins:[[84,200,6.5],[292,200,6.5],[112,172,6.5],[264,172,6.5]],
 bump:{mode:'pts',br:15,pts:[[94,276,5,0,1.2,0],[282,276,-5,0,1.2,0],[188,322,0,4,1.5,1]]},
 hub:{x:188,y:216},
 ring:{mode:'pts',x:188,y:216,gr:10,pts:[[130,212,0,9,1.6,0],[246,212,0,9,1.6,0],[152,270,8,0,1.3,.7],[224,270,-8,0,1.3,.7]]}};
RP.TH={id:'meer',sprites:{bahn_wt:'bahn-auto-tuerkis.webp',krake:'auto-meer-krake.webp',qualle:'auto-meer-qualle.webp',muschel:'auto-meer-muschel.webp',koralle:'auto-meer-koralle.webp',truhe:'auto-meer-truhe.webp',strudel:'auto-meer-strudel.webp',kopf0:'auto-meer-kopf-0.webp',kopf1:'auto-meer-kopf-1.webp',kopf2:'auto-meer-kopf-2.webp',kopf3:'auto-meer-kopf-3.webp'},idx:1,title:'Meeresgrund',sub:'Bring die Krake zum Lachen',
 rule:{saver:8,own:'chain'},dmd:[[4,22,30],[0,70,92],[0,150,182],[130,242,255]],
 modes:[{name:'QUALLEN',intro:'QUALLENTANZ',hint:'TRIFF DIE QUALLEN',n:9,t:70,anim:'qualle'},{name:'WELLEN',intro:'WELLENREITEN',hint:'FAHR WELLE UND ROHR',n:3,t:60,anim:'wasser'},
  {name:'PERLEN',intro:'PERLEN SAMMELN',hint:'TRIFF DIE PERLEN OBEN',n:5,t:65,anim:'krake'},{name:'FISCHE',intro:'FISCHSCHWARM',hint:'TRIFF DAS BLINKLICHT',n:3,t:70,anim:'fisch'}],
 tx:{start:'BRING DIE KRAKE ZUM LACHEN!',done:' GESCHAFFT!',allDone:'VIER PERLEN! AB ZUR TRUHE!',next:'NÄCHSTER AUFTRAG IN DER TRUHE',finale:'DIE KRAKE LACHT!',mb:'KRAKEN-MULTIBALL',
  booth:'MUSCHELN OFFEN – MUSCHELSPIEL!',lock:'KRAKE GÄHNT – AB INS MAUL',rampA:['WELLE','WELLEN'],rampAAnim:'wasser',rampB:'BLUBB BLUBB!',rampBAnim:'fisch',kicks:'LUFTBLASEN BEREIT',kick:'LUFTBLASE!',
  own:'PERLENKETTE 5.000',hole:'TRUHE 1.000',hub:'KRAKE 1.500',fort:'DER STRUDEL DREHT ...',boothOpen:'MUSCHELN OFFEN',lanes:'STRUDEL WACH',bell:'TAUCHGLOCKE! BLASEN BEREIT',bellAnim:'qualle',timeUp:'ZEIT UM – IN DER TRUHE GEHT ES WEITER',
  ringJack:'KRAKEN-JACKPOT',ringAnim:'krake',bonus:['QUALLEN','WELLEN','ARME','PERLEN'],word:'PERLE',sBooth:'MUSCHELSPIEL WARTET',sLock:'KRAKE GÄHNT',sFinale:'TRUHE: KRAKE LACHT',sHole:'TRUHE: ',cup:'MUSCHELSPIEL'},
 lbl:{A:'WELLE',B:'STRÖMUNG',mag:'STRUDEL',hole:'TRUHE',booth:'MUSCHELN',ring:'KRAKE',kick:'BLASE'},
 help:['Tippe links oder rechts, dann schlägt der Flipper. Wenn du den Finger hältst, bleibt die Kugel liegen.','Zum <b>Abschießen</b> hältst du den Finger und lässt dann los.','Wischst du schnell nach oben, <b>rüttelst</b> du am Tisch. Aber nicht zu oft.','Unter Wasser rollt die Kugel etwas langsamer.','Gute Schüsse drehen den <b>Strudel</b> schneller. Dann taucht die <b>Krake</b> auf. Triff sie ein paarmal, dann lacht sie und gibt dir zwei Kugeln dazu.','Triffst du acht <b>Quallen</b> schnell hintereinander, gibt es 5.000 Punkte.','Triff die <b>Truhe</b> links, wenn der Pfeil blinkt. Das geht mit dem kleinen Flipper rechts oder über die <b>Welle</b>. Jeder geschaffte Auftrag bringt eine Perle zurück.','Hast du vier Perlen, lacht an der Truhe die <b>Krake</b>, und es gibt drei Kugeln.','Wirf <b>P-E-R-L-E</b> um, dann öffnen sich die Muscheln mit dem Muschelspiel.','Über die <b>Strömung</b> kommt die Kugel zum kleinen Flipper. Triffst du die vier Ziele neben der Truhe, gähnt die Krake. Schieß die Kugel in ihr Maul, dann gibt es mehrere Kugeln auf einmal.'],
 C:{night1:'#06283d',night2:'#0b4a5e',cream:'#e8fbff',gold:'#ffd76a',red:'#ff6b6b',redD:'#a8323a',redL:'#ffc2c2',pink:'#ff8fd0',wood1:'#f3e2b8',wood2:'#c9a86a',woodD:'#5e4a25',insOff:'#0a2c3c',clear:'#031722',frame:'#052030',lane:'#0b3a4e',ink:'rgba(2,24,36,.85)',hole:'#02121a'},
 pal:{floorFit:'slice',floorFile:'meer-platte.webp',tint:{wand_holz:185,sling:185,flip:185,pfosten:185},ringLbl:[188,171],mood:'water',noBulbs:true,pat:'waves',stars:false,dark:.2,darkC:'2,16,28',bg:['#052235','#0a4560','#0d5a66','#0a3b4a'],pools:[[106,288,110,'rgba(255,143,208,.2)'],[230,286,125,'rgba(160,110,255,.22)'],[188,690,210,'rgba(80,230,220,.14)'],[30,610,70,'rgba(255,215,106,.18)']],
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
