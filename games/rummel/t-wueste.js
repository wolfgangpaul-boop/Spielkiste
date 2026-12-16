// Wüstenrallye – der schnelle Tisch: Knopf fährt mit der Blechlok durch die Wüste zur Oase, hängt Waggons an, holt Wasser und ist schneller als der Sandsturm
(()=>{const RP=globalThis.RP=globalThis.RP||{},PI=Math.PI,TAU=PI*2;
RP.CFG={g:1.06,
 bump:{mode:'pts',br:15.5,pts:[[84,250],[134,264],[102,314]]},
 ring:{mode:'pts',gr:9.5,pts:[0,1,2,3,4].map(k=>[230,286,0,40,1.1,k*.36,9.5,62,0])}};
const cactus=(g,x,y,s)=>{g.save();g.translate(x,y);g.scale(s,s);g.lineCap='round';g.strokeStyle='#1f6b3a';g.lineWidth=9;g.beginPath();g.moveTo(0,10);g.lineTo(0,-12);g.moveTo(-9,-2);g.lineTo(-9,4);g.lineTo(0,4);g.moveTo(9,-8);g.lineTo(9,-1);g.lineTo(0,-1);g.stroke();
 g.strokeStyle='#3fa35c';g.lineWidth=5;g.stroke();g.fillStyle='#ff8fb0';g.beginPath();g.arc(0,-15,2.5,0,TAU);g.fill();g.restore()};
RP.TH={id:'wueste',idx:2,title:'Wüstenrallye',sub:'Mit der Blechlok zur Oase',
 rule:{saver:6},
 modes:[{name:'FELSEN',intro:'FELSENSLALOM',hint:'TRIFF DIE FELSEN',n:10,t:50,anim:'kaktus'},{name:'RALLYE',intro:'WÜSTENRALLYE',hint:'FAHR DÜNE UND PISTE',n:4,t:50,anim:'lok'},
  {name:'WAGGONS',intro:'WAGGONS ANHÄNGEN',hint:'TRIFF DEN ZUG',n:6,t:50,anim:'lok'},{name:'WASSER',intro:'WASSER HOLEN',hint:'TRIFF DAS BLINKLICHT',n:4,t:55,anim:'wasser'}],
 tx:{start:'AUF ZUR OASE! HÄNG DIE WAGGONS AN!',startAnim:'lok',done:' GESCHAFFT!',allDone:'ZUG KOMPLETT! AB ZUM BAHNHOF!',next:'NÄCHSTER AUFTRAG AM BAHNHOF',finale:'SANDSTURM-RENNEN!',mb:'DAMPF-MULTIBALL',
  booth:'SALOON OFFEN – HÜTCHENSPIEL!',lock:'WASSERTURM OFFEN – KUGEL HINEIN',rampA:['DÜNE','DÜNEN'],rampAAnim:'lok',rampB:'VOLLGAS!',rampBAnim:'lok',kicks:'DAMPF BEREIT',kick:'DAMPFSTOSS!',
  hole:'BAHNHOF 1.000',hub:'WASSERTURM 1.500',fort:'DIE OASE FLIMMERT ...',boothOpen:'SALOON OFFEN',lanes:'OASE IN SICHT',bell:'KESSEL HEISS! DAMPF BEREIT',bellAnim:'lok',timeUp:'ZEIT UM – AM BAHNHOF GEHT ES WEITER',
  ringJack:'ZUG-JACKPOT',ringAnim:'lok',bonus:['FELSEN','DÜNEN','WAGGONS','ETAPPEN'],word:'WAGEN',sBooth:'SALOON: HÜTCHENSPIEL',sLock:'WASSERTURM OFFEN',sFinale:'BAHNHOF: SANDSTURM',sHole:'BAHNHOF: ',cup:'HÜTCHENSPIEL'},
 lbl:{A:'DÜNE',B:'PISTE',mag:'OASE',hole:'BAHNHOF',booth:'SALOON',ring:'BLECHLOK',kick:'DAMPF'},
 help:['<b>Links und rechts tippen</b> bewegt die Flipper. Halten fängt die Kugel.','<b>Abschuss:</b> Finger halten und loslassen.','<b>Rütteln:</b> schnell nach oben wischen. Nicht zu oft!','Der schnelle Tisch: Die Kugel rollt flotter, der Retter hilft nur kurz und die Aufträge haben wenig Zeit.',
  'Der <b>Bahnhof</b> links in der Wand vergibt die Aufträge. Du triffst ihn mit dem kleinen Flipper rechts oder über die <b>Düne</b>, wenn der Pfeil blinkt.','Vier Etappen geschafft: Am Bahnhof startet das <b>Sandsturm-Rennen</b> mit drei Kugeln.',
  '<b>W-A-G-E-N</b> umwerfen öffnet den Saloon mit dem Hütchenspiel.','Die <b>Piste</b> bringt die Kugel zum kleinen Flipper. Die vier Ziele neben dem Bahnhof öffnen den Wasserturm: Multiball.'],
 C:{night1:'#3a1f5c',night2:'#b5493a',cream:'#fff1d0',gold:'#ffd23f',red:'#d9482b',redD:'#7a1f10',redL:'#ffb199',pink:'#ffb347',insOff:'#5a2a14',clear:'#1e0e08',frame:'#2a1408',lane:'#4a2412',ink:'rgba(60,24,8,.85)',hole:'#1a0a04'},
 pal:{pat:'dunes',floorShade:'rgba(90,30,10,.22)',stars:false,dark:.26,darkC:'40,14,4',bg:['#3a1f5c','#b5493a','#e08a3c','#c9742e'],pools:[[106,288,110,'rgba(255,200,120,.22)'],[230,270,125,'rgba(255,240,200,.2)'],[188,690,210,'rgba(255,220,120,.16)'],[30,610,70,'rgba(255,214,90,.2)']],
  orn:['rgba(120,60,20,.3)','rgba(255,240,200,.4)'],crown:['rgba(60,170,120,.5)','rgba(90,200,230,.45)'],magLbl:'#d8fff0',mag:['#7fd0c0','#2a8f7a','#0f3a30','#ffffff','#a8fff0','#2ab8a0','cyan'],side:['#c9742e','#e8a85a'],
  yard:['#b5652a','#8a4518'],pond:['#d9964a','#b06a28'],booth:['#8a4a1c','#e8c48a','#4a2408'],sling:['#ffe9a8','#ffb347','rgba(217,72,43,.9)'],flip:['#ff9a7a','#d9482b','#7a1f10'],ballTint:'255,210,150',
  rampA:{k:'coaster',c:['#1c2233','#a9b2c6','#ffffff','#5d6680']},rampB:{k:'flume',c:['#8a4f1d','#c98a3e','#e8b96a','rgba(255,240,200,.4)'],e:['#4a2c12','#d9a066','#fff1d0','#8a5a2e'],rip:'120,70,30'},lblA:'#fff1d0',lblB:'#fff1d0',lblRing:'#fff1d0',
  bglow:'gold',rideCols:['#c98a5a','#ffb347','#d9482b','#5cc8ff'],rideGlow:['gold','gold','red','blue'],bulbs:['gold','white','gold'],bulbOff:'#8a5a2e',cannon:false},
 art:{
  yard(g){cactus(g,76,392,1);cactus(g,108,430,1.15);cactus(g,82,456,.8)},
  pond(g){g.strokeStyle='rgba(120,60,20,.35)';g.lineWidth=2;for(let y=366;y<476;y+=14){g.beginPath();for(let x=245;x<335;x+=5)g.lineTo(x,y+4*Math.sin(x*.12+y));g.stroke()}cactus(g,298,400,.8)},
  // Bahnhofshäuschen um den Eingang
  hole(g,a){g.save();g.translate(31,610);g.rotate(.24);g.fillStyle='rgba(30,10,4,.45)';g.beginPath();g.roundRect(-15,-20,34,48,4);g.fill();const w=g.createLinearGradient(-18,0,14,0);w.addColorStop(0,'#f1cf96');w.addColorStop(1,'#c98a3e');g.fillStyle=w;g.strokeStyle='#5b3212';g.lineWidth=1.5;g.beginPath();g.roundRect(-18,-22,32,46,3);g.fill();g.stroke();
   g.fillStyle=a.C.red;g.beginPath();g.roundRect(-22,-30,40,10,3);g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(-2,-25,3.4,0,TAU);g.fill();g.stroke();g.restore()},
  // Gleis unter dem Zug, Wasserturm um die Nabe
  ringBase(g,a){const w=a.T.wheel;g.save();g.lineCap='round';for(let k=0;k<40;k++){const t=k*TAU/40,c=Math.cos(t),n=Math.sin(t),x=w.x+62*c,y=w.y+40*n,l=Math.hypot(40*c,62*n),nx=40*c/l,ny=62*n/l;g.strokeStyle='#6b3f1c';g.lineWidth=4;g.beginPath();g.moveTo(x-nx*11,y-ny*11);g.lineTo(x+nx*11,y+ny*11);g.stroke()}
   for(const o of[-6.5,6.5]){g.strokeStyle='#3a4056';g.lineWidth=4;g.beginPath();g.ellipse(w.x,w.y,62+o,40+o,0,0,TAU);g.stroke();g.strokeStyle='#c9ced9';g.lineWidth=1.6;g.stroke()}
   g.fillStyle='rgba(30,10,4,.4)';g.beginPath();g.arc(w.x+4,w.y+7,25,0,TAU);g.fill();for(let k=0;k<14;k++){g.beginPath();g.moveTo(w.x,w.y);g.arc(w.x,w.y,24,k*TAU/14,(k+1)*TAU/14);g.closePath();g.fillStyle=k&1?'#b9773a':'#d99a52';g.fill()}g.strokeStyle='#5b3212';g.lineWidth=2.5;g.beginPath();g.arc(w.x,w.y,24,0,TAU);g.stroke();g.restore()},
  gond(g,q,a){g.save();g.translate(q.x,q.y);g.rotate(Math.atan2((q.x-q.x0)/62*40,-(q.y-q.y0)/40*62));g.fillStyle='rgba(30,10,4,.4)';g.beginPath();g.roundRect(-8,-6,20,17,3);g.fill();
   if(q.k===4){g.fillStyle='#2b3146';g.beginPath();g.roundRect(-10,-8,20,16,3);g.fill();g.fillStyle=a.C.red;g.fillRect(-10,-8,7,16);g.fillStyle='#8b93a8';g.beginPath();g.arc(5,0,4,0,TAU);g.fill();g.fillStyle=a.C.gold;g.beginPath();g.arc(9,0,2,0,TAU);g.fill()}
   else{g.fillStyle=q.lit?'#ffd98a':'#b9773a';g.strokeStyle='#5b3212';g.lineWidth=1.4;g.beginPath();g.roundRect(-10,-8,20,16,3);g.fill();g.stroke();g.fillStyle=q.lit?'#fff':['#5cc8ff','#7ee081','#ffb347','#ff8fb0'][q.k];g.beginPath();g.roundRect(-6,-4.5,12,9,2);g.fill()}g.restore();
   if(q.lit||q.flash>0)a.lite(g,()=>a.glow(g,'gold',q.x,q.y,20,Math.max(q.flash,q.lit?.5:0)))},
  bump(g,hot){g.beginPath();[[38,2],[30,-24],[6,-39],[-22,-32],[-39,-8],[-33,20],[-10,38],[20,34]].forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();const gr=g.createLinearGradient(-30,-30,30,30);gr.addColorStop(0,hot?'#fff6d8':'#e0b890');gr.addColorStop(1,hot?'#ffb347':'#8a5a3a');g.fillStyle=gr;g.fill();g.strokeStyle='#4a2c12';g.lineWidth=2.5;g.stroke();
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
