// Kugelwirbel – Zeichnen: vorgemalter Tisch, Lichter, bewegte Teile, Kugeln, Rampen, Funken
(()=>{
const RP=globalThis.RP,T=RP.T,S=RP.S,W=RP.W,HT=RP.HT,R=RP.R,PI=Math.PI,TAU=PI*2,hyp=Math.hypot;
const FONT="800 10px Spielschrift,ui-rounded,system-ui,sans-serif";
const TH=RP.TH||{},A=TH.art||{},X=RP.X,mir=T.mir,sg=mir?-1:1;
// Farben, Muster und Beschriftung kommen vom Tisch; ohne Angabe gilt der Rummelplatz
const C=Object.assign({night1:'#150c36',night2:'#2a1458',night3:'#3b1750',cream:'#fff1d0',gold:'#ffc93a',red:'#e63950',redD:'#8e1230',redL:'#ff9aa8',teal:'#2ec4b6',blue:'#5cc8ff',pink:'#ff6fb5',wood1:'#f7d9a0',wood2:'#c98a3e',woodD:'#5b3212',steel1:'#f4f6fb',steel2:'#8b93a8',insOff:'#1a0f38',clear:'#0b0620',frame:'#120826',ink:'rgba(20,8,50,.85)',hole:'#07031a'},TH.C);
const P=Object.assign({pat:'diamond',stars:true,dark:.34,darkC:'6,2,26',bg:null,pools:[[106,288,110,'rgba(255,111,181,.24)'],[230,286,120,'rgba(92,200,255,.22)'],[188,690,210,'rgba(255,201,58,.13)'],[88,420,80,'rgba(230,57,80,.2)'],[30,610,70,'rgba(255,201,58,.16)'],[170,420,90,'rgba(126,224,129,.14)']],
 orn:['rgba(255,201,58,.2)','rgba(255,241,208,.35)'],crown:['rgba(190,140,255,.38)','rgba(255,201,58,.3)'],magLbl:'#d9b8ff',mag:['#8f7ab8','#4b3780','#1d1140','#ffffff','#d8a8ff','#6a2fc0','violet'],side:[C.red,C.cream],yard:['#123a52','#0e2740'],pond:['#1c7fa8','#0e4470'],
 booth:['#2a9d57',C.cream,'#145a30'],sling:['#ffe07a','#ff9f1c','rgba(230,57,80,.9)'],flip:['#ff7b8d',C.red,'#99122c'],ballTint:'255,170,220',rampA:{k:'coaster'},rampB:{k:'flume'},lblA:'#ffb3b5',lblB:'#aef1f1',lblRing:'#bfe6ff',
 bglow:'pink',rideCols:[C.pink,C.red,C.blue,'#7ee081'],rideGlow:['pink','red','blue','green'],bulbs:['gold','pink','white'],bulbOff:'#6b5330',cannon:true,star:[220,170]},TH.pal?null:{floorFile:'rummel-platte.webp',floorFit:'slice',floorShade:'rgba(6,8,40,.18)'},TH.pal);
const LB=Object.assign({A:'ACHTERBAHN',B:'WILDWASSER',mag:'WAHRSAGERIN',hole:'ZELT',booth:'LOSBUDE',ring:'RIESENRAD',kick:'KANONE',saver:'RETTER'},TH.lbl),WORD=RP.TX.word;
let flipT=0;const inF=(g,f)=>{g.save();if(mir){g.translate(376,0);g.scale(-1,1);flipT=1}f();flipT=0;g.restore()};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const path=(g,pts,close)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));if(close)g.closePath()};
const MX=x=>376-x;
let K=1,ground,rampL,rampRuns=null,groundD=null,groundDk='',sprites={},view={w:400,h:700,scale:1,dpr:1,ox:0};
const cam=RP.cam={y:HT-700,vy:0,shake:0,sx:0,sy:0};
const parts=[],pops=[],spills=[];let slingT=[0,0],clock=0,rideGlow=[0,0,0,0],heat=0,chaseP=0; // spills: Lichtschein auf dem Boden nach Treffern; heat: wie wild gerade gespielt wird (Lichterkette läuft schneller)

// ---------- Lichter auf dem Spielfeld ----------
const SHOTC={orbL:'#ffd23f',A:'#ff5a5f',bank:'#7ee081',wheel:'#6cc5ff',B:'#4de3e3',orbR:'#ffd23f'};
// Rampenpfeile unter den Einfahrten, Bude und Rad darüber; die Umlaufpfeile (dim) erscheinen nur, wenn sie leuchten
const ARROWS=[['orbL',70,546,-.38,1],['A',X(107),549,0],['bank',X(170),512,0],['wheel',X(230),506,0],['B',X(263),549,0],['orbR',306,546,.38,1]];
const RIDES=[[126,804],[167,786],[209,786],[250,804]];
const BULBS=[];if(!(TH.pal&&TH.pal.noBulbs)){const a=RP.arc(203,205,186,PI,TAU,30);a.forEach(p=>BULBS.push(p));for(let y=235;y<=385;y+=30){BULBS.push([17,y]);BULBS.push([48,y+15]);BULBS.push([328,y+15])}}
function blink(hz,ph=0){return(clock*hz+ph)%1<.55}
function lit(kind,i){const G=RP.G;
 switch(kind){
 case'shot':{const id=i;if(G.target===id)return blink(5)?1:.15;if(G.mb&&(id==='A'||id==='B'))return blink(3,id==='A'?0:.5)?1:.2;
   if(id==='A'&&G.zelt&&!G.mode&&!G.mb)return blink(1.6)?1:.25;if(id==='bank'&&G.lose)return 1;if(id==='bank'&&!G.lose)return blink(.8)?.55:.2;if(id==='wheel'&&G.lock)return blink(2.5)?1:.2;
   if(id==='A'&&S.time<G.inT[1])return 1;if(id==='B'&&S.time<G.inT[0])return 1;
   if(G.mode){const m=RP.MODES[G.mode.i].id;if(m==='achterbahn'&&(id==='A'||id==='B'))return blink(2)?1:.3;if(m==='riesenrad'&&id==='wheel')return blink(2)?1:.3;if(m==='karussell'&&id==='orbR')return blink(2)?1:.3}
   return 0}
 case'ride':if(G.done[i])return 1;if(G.mode&&G.mode.i===i)return blink(3)?1:.15;return 0;
 case'x':return G.mult>=i?1:0;
 case'saver':return S.time<G.saver?(G.saver-S.time<4?(blink(5)?1:.1):1):G.state==='plunge'&&RP.RU.saver?1:0;
 case'kick':return G.kick[i]?1:0;
 case'lane':return G.lanes[i]?1:(G.state==='plunge'||G.first)&&G.skill===i?(blink(4)?1:.1):0;
 case'zelt':return G.zelt&&!G.mode?(blink(2)?1:.3):G.mb?(blink(4)?1:.3):0;
 case'drop':return T.drops[i].up?0:1}return 0}

// ---------- Vormalen ----------
function glowSprite(col,r){const c=mk(r*2,r*2),g=c.getContext('2d'),gr=g.createRadialGradient(r,r,0,r,r,r);gr.addColorStop(0,col);gr.addColorStop(.25,col);gr.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=.9;g.fillStyle=gr;g.fillRect(0,0,r*2,r*2);return c}
function stripes(g,poly,c1,c2,w=10,ang=.6){g.save();path(g,poly,true);g.clip();const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2,L=hyp(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys));
 g.translate(cx,cy);g.rotate(ang);for(let i=-Math.ceil(L/w);i<=Math.ceil(L/w);i++){g.fillStyle=i&1?c1:c2;g.fillRect(i*w,-L,w+.5,2*L)}g.restore()}
// gemaltes Streifenbild entlang eines Weges auflegen (hin und zurück gelesen, damit keine Naht entsteht)
function stripG(g,pts,k,w,o={}){const q=SPR[k];if(!q)return false; // gemalter Streifen entlang einer Linie, Scheibe für Scheibe auf Gehrung
 // Linie glätten und in kurze, gleich lange Stücke teilen
 const D=[];let prev=null;for(let i=0;i<pts.length;i++){const p=pts[i];if(prev){const L=hyp(p[0]-prev[0],p[1]-prev[1]);if(L<.01)continue;const n=Math.max(1,Math.round(L/3));for(let j=1;j<=n;j++)D.push([prev[0]+(p[0]-prev[0])*j/n,prev[1]+(p[1]-prev[1])*j/n])}else D.push([p[0],p[1]]);prev=p}
 if(D.length<2)return false;
 for(let it=0;it<3;it++)for(let i=1;i<D.length-1;i++){D[i]=[(D[i-1][0]+2*D[i][0]+D[i+1][0])/4,(D[i-1][1]+2*D[i][1]+D[i+1][1])/4]}
 const N=D.map((p,i)=>{const a=D[Math.max(0,i-1)],b=D[Math.min(D.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=hyp(dx,dy)||1;return[-dy/l,dx/l]});
 const hw=w/2,sc=q.h/w,tw=q.w-2;
 if(o.shadow!==0){g.save();g.translate(2.5,4.5);g.lineCap='butt';g.lineJoin='round';g.strokeStyle='rgba(4,2,18,.32)';g.lineWidth=w*.9;g.beginPath();D.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();g.restore()}
 let s=0;for(let i=1;i<D.length;i++){const a=D[i-1],b=D[i],na=N[i-1],nb=N[i],dx=b[0]-a[0],dy=b[1]-a[1],l=hyp(dx,dy);if(l<.01)continue;
  const sw=Math.max(1,l*sc),u=(s*sc)%(2*tw),sx=Math.min(tw-sw,Math.max(0,u<tw?u:2*tw-u-sw)),an=Math.atan2(dy,dx),e=.6;
  g.save();g.beginPath();g.moveTo(a[0]+na[0]*hw-dx/l*e,a[1]+na[1]*hw-dy/l*e);g.lineTo(b[0]+nb[0]*hw+dx/l*e,b[1]+nb[1]*hw+dy/l*e);g.lineTo(b[0]-nb[0]*hw+dx/l*e,b[1]-nb[1]*hw+dy/l*e);g.lineTo(a[0]-na[0]*hw-dx/l*e,a[1]-na[1]*hw-dy/l*e);g.closePath();g.clip();
  g.translate(a[0],a[1]);g.rotate(an);g.drawImage(q.c,q.pad+1+sx,q.pad,sw,q.h,-hw*.6,-hw,l+hw*1.2,w);g.restore();s+=l}
 // Abschluss: Chromkragen quer über das offene Ende
 const cap=(p,n)=>{g.save();g.translate(p[0],p[1]);g.rotate(Math.atan2(n[1],n[0]));const gr=g.createLinearGradient(0,-2.6,0,2.6);gr.addColorStop(0,'#f6f8fc');gr.addColorStop(.45,'#aeb6c8');gr.addColorStop(.55,'#5d6680');gr.addColorStop(1,'#c9d0de');g.fillStyle='rgba(4,2,18,.35)';g.beginPath();g.roundRect(-hw-1+1.5,-2.6+2.5,w+2,5.2,2.6);g.fill();g.fillStyle=gr;g.beginPath();g.roundRect(-hw-1,-2.6,w+2,5.2,2.6);g.fill();g.strokeStyle='rgba(20,24,40,.7)';g.lineWidth=.7;g.stroke();g.restore()};
 if(o.cap0)cap(D[0],N[0]);if(o.cap1)cap(D[D.length-1],N[D.length-1]);
 return true}
const WTEX={wood:['wand_holz',3.5],rail:['wand_stahl',3],rock:['wand_fels',5],fence:['wand_zaun',9]};
function rail(g,pts,style,r){
 {const t=WTEX[style];if(t&&SPR[t[0]]){g.lineCap='round';g.lineJoin='round';g.save();g.translate(2.5,4);path(g,pts);g.strokeStyle='rgba(5,2,20,.45)';g.lineWidth=r*2+2;g.stroke();g.restore();
  if(style==='wood'||style==='rail'){path(g,pts);g.strokeStyle=style==='wood'?C.woodD:'#2b3146';g.lineWidth=r*2+2;g.stroke()}stripG(g,pts,t[0],r*2+t[1]);return}} // Wand mit Schatten, Körper und Glanzlicht
 const col={wood:[C.woodD,C.wood2,C.wood1],rail:['#2b3146',C.steel2,C.steel1],booth:[C.redD,C.red,C.redL],sling:[C.redD,C.red,C.redL],...(P.walls||{})}[style]||[C.woodD,C.wood2,C.wood1];
 g.lineCap='round';g.lineJoin='round';
 g.save();g.translate(2.5,4);path(g,pts);g.strokeStyle='rgba(5,2,20,.45)';g.lineWidth=r*2+2;g.stroke();g.restore();
 path(g,pts);g.strokeStyle=col[0];g.lineWidth=r*2+2;g.stroke();g.strokeStyle=col[1];g.lineWidth=r*2;g.stroke();
 g.save();g.translate(-.7,-.9);path(g,pts);g.strokeStyle=col[2];g.lineWidth=Math.max(1.2,r*.75);g.stroke();g.restore()}
function post(g,x,y,r=4.5,rub=C.red){if(rub===C.red&&api.spr(g,'pfosten',x,y,(r+1.6)*2.5))return;g.fillStyle='rgba(5,2,20,.4)';g.beginPath();g.arc(x+2,y+3.5,r+1,0,TAU);g.fill();g.fillStyle=rub;g.beginPath();g.arc(x,y,r+1.2,0,TAU);g.fill();
 const gr=g.createRadialGradient(x-1.2,y-1.5,.3,x,y,r);gr.addColorStop(0,'#fff');gr.addColorStop(.5,'#c9cedb');gr.addColorStop(1,'#59607a');g.fillStyle=gr;g.beginPath();g.arc(x,y,r-.6,0,TAU);g.fill()}
function label(g,s,x,y,o={}){g.save();g.translate(x,y);if(o.rot)g.rotate(o.rot);if(flipT)g.scale(-1,1);g.font=FONT.replace('10px',(o.size||10)+'px');g.textAlign='center';g.textBaseline='middle';
 if('letterSpacing'in g)g.letterSpacing=(o.sp??1)+'px';g.lineJoin='round';g.strokeStyle=o.stroke||C.ink;g.lineWidth=o.lw||3;g.strokeText(s,0,0);g.fillStyle=o.col||C.cream;g.fillText(s,0,0);g.restore()}
// Aufgedruckte Schrift der Spielfeldplatte: flach, golden, mit feiner dunkler Kontur – liegt unter Lack und Bauteilen
const PF="Spielschrift,Georgia,serif",INK='#f1cd6b',INKD='rgba(34,16,2,.9)';
function ink(g,t,x,y,o={}){g.save();g.translate(x,y);if(o.rot)g.rotate(o.rot);if(flipT)g.scale(-1,1);const sz=o.size||9;g.font='700 '+sz+'px '+PF;if('letterSpacing'in g)g.letterSpacing=(sz*.16)+'px';g.textAlign=o.left?(flipT?'right':'left'):'center';g.textBaseline='middle';g.lineJoin='round';
 const w=g.measureText(t).width;g.strokeStyle=INKD;g.lineWidth=2.2;g.strokeText(t,0,0);g.fillStyle=INK;g.fillText(t,0,0);
 if(o.orn!==0)for(const d of[-1,1]){const cx=d*(w/2+sz*.95);g.beginPath();g.moveTo(cx-sz*.34,0);g.lineTo(cx,-sz*.34);g.lineTo(cx+sz*.34,0);g.lineTo(cx,sz*.34);g.closePath();g.strokeStyle=INKD;g.lineWidth=1.6;g.stroke();g.fillStyle=INK;g.fill();
  g.strokeStyle=INK;g.lineWidth=.9;g.beginPath();g.moveTo(cx+d*sz*.6,0);g.lineTo(cx+d*sz*1.9,0);g.stroke()}
 g.restore()}
function arcText(g,t,r,mid,sz,bottom){g.font='700 '+sz+'px '+PF;if('letterSpacing'in g)g.letterSpacing='0px';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';const ch=[...t],ws=ch.map(c=>g.measureText(c).width+sz*.2),tot=ws.reduce((a,b)=>a+b,0);let a=bottom?mid+tot/2/r:mid-tot/2/r;
 ch.forEach((c,i)=>{const w=ws[i],ca=bottom?a-w/2/r:a+w/2/r;g.save();g.rotate(ca);g.translate(r,0);g.rotate(bottom?-PI/2:PI/2);g.strokeStyle=INKD;g.lineWidth=2;g.strokeText(c,0,0);g.fillStyle=INK;g.fillText(c,0,0);g.restore();a+=bottom?-w/r:w/r});return tot/r}
// Schriftring um die Mittelscheibe: dunkles Band mit Goldlinien, die drei Namen laufen im Bogen mit
function inkRing(g,cx,cy,R,tA,tB,tM){g.save();g.translate(cx,cy);if(flipT)g.scale(-1,1);const r0=R+3.5,r1=R+20.5,rm=(r0+r1)/2;
 g.beginPath();g.arc(0,0,r1,0,TAU);g.arc(0,0,r0,0,TAU,true);g.fillStyle='rgba(6,6,22,.62)';g.fill();
 g.strokeStyle=INK;g.lineWidth=1.1;for(const r of[r0+.9,r1-.9]){g.beginPath();g.arc(0,0,r,0,TAU);g.stroke()}
 g.strokeStyle='rgba(241,205,107,.45)';g.lineWidth=.6;for(const r of[r0+2.8,r1-2.8]){g.beginPath();g.arc(0,0,r,0,TAU);g.stroke()}
 const aL=flipT?-PI*.25:-PI*.75,aR=flipT?-PI*.75:-PI*.25;arcText(g,tA,rm,aL,8.6);arcText(g,tB,rm,aR,8.6);arcText(g,tM,rm,PI/2,8.6,true);
 for(const a of[-PI/2,PI*.03,PI*.97]){g.save();g.rotate(a);g.translate(rm,0);g.rotate(PI/4);g.fillStyle=INK;g.fillRect(-2.2,-2.2,4.4,4.4);g.restore()}
 g.restore()}
function plate(g,t,x,y,o={}){ // Namensschild wie am Automaten: dunkel lackiert, goldene Kante, geprägte Schrift
 g.save();g.translate(x,y);if(o.rot)g.rotate(o.rot);if(flipT)g.scale(-1,1);const sz=o.size||8.5;g.font=FONT.replace('10px',sz+'px');if('letterSpacing'in g)g.letterSpacing='1.4px';const tw=g.measureText(t).width,w=tw+sz*1.5,h=sz*1.75,r=h/2;
 g.fillStyle='rgba(2,2,12,.4)';g.beginPath();g.roundRect(-w/2+1.2,-h/2+2,w,h,r);g.fill();
 const gr=g.createLinearGradient(0,-h/2,0,h/2);gr.addColorStop(0,'#3a3d52');gr.addColorStop(.5,'#12131f');gr.addColorStop(1,'#05050c');g.fillStyle=gr;g.beginPath();g.roundRect(-w/2,-h/2,w,h,r);g.fill();
 const gg=g.createLinearGradient(0,-h/2,0,h/2);gg.addColorStop(0,'#fff0b0');gg.addColorStop(.5,'#d9a02c');gg.addColorStop(1,'#8a5a10');g.strokeStyle=gg;g.lineWidth=1.1;g.stroke();
 g.fillStyle='rgba(255,255,255,.16)';g.beginPath();g.roundRect(-w/2+1.5,-h/2+1.2,w-3,h*.38,r*.6);g.fill();
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(0,0,0,.6)';g.fillText(t,.7,1.2);g.fillStyle=o.col||'#ffe9a8';g.fillText(t,.7,.4);g.restore()}
// Gemalte Lampeneinsätze (assets/flipper/lampe-{pfeil,rund}-{aus,an}.webp, neutral weiß), je Farbe einmal eingefärbt
const LAMP={},LAMPT={};if(typeof Image!=='undefined')for(const k of['pfeil-aus','pfeil-an','rund-aus','rund-an']){const im=new Image();im.onload=()=>{LAMP[k]=im;if(Object.keys(LAMP).length===4&&lastFit)RP.prerender(...lastFit)};im.src='../assets/flipper/lampe-'+k+'.webp'}
function lampTint(f,on,col){const k=f+(on?'-an':'-aus'),im=LAMP[k];if(!im||Object.keys(LAMP).length<4)return null;const key=k+col;if(LAMPT[key])return LAMPT[key];
 const c=mk(im.width,im.height),q=c.getContext('2d');q.drawImage(im,0,0);q.globalCompositeOperation='multiply';q.fillStyle=col;q.fillRect(0,0,c.width,c.height);
 if(!on){q.fillStyle='rgb(150,148,160)';q.fillRect(0,0,c.width,c.height)}else{q.globalCompositeOperation='screen';q.globalAlpha=.35;q.drawImage(im,0,0);q.globalAlpha=1}
 q.globalCompositeOperation='destination-in';q.drawImage(im,0,0);return LAMPT[key]=c}
function arrowPath(g,x,y,rot,s=1){g.save();g.translate(x,y);g.rotate(rot);g.beginPath();g.moveTo(0,-15*s);g.lineTo(11*s,3*s);g.lineTo(4*s,3*s);g.lineTo(4*s,13*s);g.lineTo(-4*s,13*s);g.lineTo(-4*s,3*s);g.lineTo(-11*s,3*s);g.closePath();g.restore()}
function insert(g,shape,x,y,col,on,o={}){ // Lampeneinsatz aus durchscheinendem Kunststoff, aus oder an
 {const L=lampTint(shape==='arrow'?'pfeil':'rund',on,col);if(L){g.save();g.translate(x,y);if(shape==='arrow'){const s=o.s||1;g.rotate(o.rot||0);const w=28.7*s,h=w*1.32;g.drawImage(L,-w/2,-h/2-s,w,h)}else{const R=o.r||8,w=2.62*R;g.drawImage(L,-w/2,-w/2,w,w)}g.restore();return}}
 g.save();const R=o.r||(shape==='arrow'?14*(o.s||1):8),body=()=>{if(shape==='arrow')arrowPath(g,x,y,o.rot||0,o.s||1);else{g.beginPath();g.arc(x,y,R,0,TAU)}};
 g.lineJoin='round';body();g.lineWidth=3.2;g.strokeStyle='rgba(0,0,0,.55)';g.stroke(); // eingelassene Kante
 body();g.fillStyle='#0b0b12';g.fill();g.save();body();g.clip();
 {const gr=g.createRadialGradient(x,y,0,x,y,R*1.15);if(on){gr.addColorStop(0,'#fff');gr.addColorStop(.3,col);gr.addColorStop(1,col)}else{gr.addColorStop(0,col);gr.addColorStop(1,'#000')}g.globalAlpha=(g.globalAlpha)*(on?1:.42);g.fillStyle=gr;g.fillRect(x-R-2,y-R-2,R*2+4,R*2+4)}
 g.globalAlpha=on?.38:.2;g.strokeStyle='#fff';g.lineWidth=.7;g.beginPath();for(let k=0;k<8;k++){const a=k*TAU/8+.2;g.moveTo(x,y);g.lineTo(x+Math.cos(a)*R*1.5,y+Math.sin(a)*R*1.5)}g.stroke(); // Linsenschliff
 g.globalAlpha=on?.75:.4;{const gr=g.createLinearGradient(x,y-R,x,y+R*.2);gr.addColorStop(0,'rgba(255,255,255,.85)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.ellipse(x-R*.15,y-R*.45,R*.62,R*.34,-.3,0,TAU);g.fill()} // Glanz
 g.restore();body();g.lineWidth=1.2;g.strokeStyle=on?'rgba(255,255,255,.95)':'rgba(255,255,255,.3)';g.stroke();
 g.restore()}
function rideIcon(g,i,x,y,col){g.save();g.translate(x,y);g.strokeStyle=col;g.fillStyle=col;g.lineWidth=1.8;g.lineCap='round';g.lineJoin='round';
 if(i===0){g.beginPath();g.moveTo(-8,-2);g.lineTo(0,-9);g.lineTo(8,-2);g.closePath();g.fill();g.beginPath();g.moveTo(-6,-2);g.lineTo(-6,7);g.moveTo(0,-2);g.lineTo(0,7);g.moveTo(6,-2);g.lineTo(6,7);g.moveTo(-8,7);g.lineTo(8,7);g.stroke()}
 else if(i===1){g.beginPath();g.moveTo(-9,6);g.bezierCurveTo(-5,-14,1,-10,2,0);g.bezierCurveTo(3,8,7,6,9,-2);g.stroke();g.fillRect(-7,-3,5,4)}
 else if(i===2){g.beginPath();g.arc(0,-1,7,0,TAU);g.stroke();for(let k=0;k<6;k++){g.beginPath();g.arc(7*Math.cos(k*TAU/6),-1+7*Math.sin(k*TAU/6),1.7,0,TAU);g.fill()}g.beginPath();g.moveTo(0,-1);g.lineTo(-5,9);g.moveTo(0,-1);g.lineTo(5,9);g.stroke()}
 else{g.beginPath();g.arc(0,0,8,0,TAU);g.stroke();g.beginPath();g.arc(0,0,4,0,TAU);g.stroke();g.beginPath();g.arc(0,0,1.4,0,TAU);g.fill()}
 g.restore()}
function knopf(g,x,y,s){if(api.spr(g,'knopf',x+3,y-4,52*s))return; // Knopf, die Aufziehmaus aus Holz (Platzhalter bis zum gemalten Bild)
 g.save();g.translate(x,y);g.scale(s,s);g.lineJoin='round';
 const wood=g.createLinearGradient(0,-20,0,24);wood.addColorStop(0,'#f3c98a');wood.addColorStop(1,'#b9773a');
 g.fillStyle='rgba(5,2,20,.35)';g.beginPath();g.ellipse(2,27,20,6,0,0,TAU);g.fill();
 g.strokeStyle='#d9a441';g.lineWidth=3;g.beginPath();g.moveTo(0,-2);g.lineTo(21,-12);g.stroke();g.beginPath();g.arc(25,-17,5,0,TAU);g.stroke();g.beginPath();g.arc(29,-9,5,0,TAU);g.stroke();
 g.strokeStyle='#6b3a14';g.lineWidth=1.6;g.fillStyle=wood;
 g.beginPath();g.ellipse(0,10,15,17,0,0,TAU);g.fill();g.stroke();
 for(const sx of[-1,1]){g.beginPath();g.arc(sx*13,-17,9,0,TAU);g.fillStyle=wood;g.fill();g.stroke();g.beginPath();g.arc(sx*13,-17,5,0,TAU);g.fillStyle='#ff9fb0';g.fill()}
 g.fillStyle=wood;g.beginPath();g.ellipse(0,-8,14,12,0,0,TAU);g.fill();g.stroke();
 g.fillStyle='#2a1458';g.beginPath();g.arc(-5,-10,2.2,0,TAU);g.arc(5,-10,2.2,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(-4.4,-10.7,.8,0,TAU);g.arc(5.6,-10.7,.8,0,TAU);g.fill();
 g.fillStyle='#e63950';g.beginPath();g.arc(0,-4,2.4,0,TAU);g.fill();g.strokeStyle='#6b3a14';g.lineWidth=1.2;g.beginPath();g.arc(0,-2,4,.3,PI-.3);g.stroke();
 g.fillStyle='#e63950';g.beginPath();g.arc(0,10,3,0,TAU);g.fill();g.beginPath();g.arc(0,19,3,0,TAU);g.fill();
 g.restore()}

function paintGround(g){
 // Nachthimmel und Platz
 const B4=P.bg||[C.night1,C.night2,'#31164f','#241047'],bg=g.createLinearGradient(0,0,0,HT);[0,.35,.7,1].forEach((t,i)=>bg.addColorStop(t,B4[i]));g.fillStyle=bg;g.fillRect(0,0,W,HT);
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 // gemalter Boden, wenn es für den Tisch ein Bild gibt; sonst ein leises Muster
 if(floor&&P.platte3d&&globalThis.THREE)g.drawImage(floor,0,0,W,HT);else if(floor&&P.floorFit==='slice'){const k=W/floor.width,ih=floor.height,hh=ih*.5*k,m0=ih*.43,mh=ih*.14,th=mh*k;g.fillStyle=P.floorBase||'#0b1140';g.fillRect(0,0,W,HT);
  let y=hh,n=0;while(y<HT-hh){g.save();if(n%2){g.translate(0,y+th);g.scale(1,-1)}else g.translate(0,y);g.drawImage(floor,0,m0,floor.width,mh,0,0,W,th+.6);g.restore();y+=th;n++}
  g.drawImage(floor,0,0,floor.width,ih*.5,0,0,W,hh);g.drawImage(floor,0,ih*.5,floor.width,ih*.5,0,HT-hh,W,hh);if(P.floorShade){g.fillStyle=P.floorShade;g.fillRect(0,0,W,HT)}}
 else if(floor){const fw=W*1.3,fh=fw*floor.height/floor.width,fx=(W-fw)/2;g.drawImage(floor,fx,0,fw,fh);if(fh<HT){g.save();g.translate(0,2*fh);g.scale(1,-1);g.drawImage(floor,fx,0,fw,fh);g.restore()}if(P.floorShade){g.fillStyle=P.floorShade;g.fillRect(0,0,W,HT)}}
 g.save();g.lineCap='round';
 if(floor&&!P.floorPat){}else if(P.pat==='diamond'){g.globalAlpha=.07;g.fillStyle='#fff';for(let y=0;y<HT;y+=44)for(let x=-22;x<W;x+=44){g.beginPath();g.moveTo(x+22,y);g.lineTo(x+44,y+22);g.lineTo(x+22,y+44);g.lineTo(x,y+22);g.fill()}}
 else if(P.pat==='meadow'){for(let i=0;i<520;i++){const x=rnd()*W,y=200+rnd()*(HT-200),h=4+rnd()*6;g.strokeStyle=`rgba(${rnd()<.5?'30,110,50':'190,235,130'},${.12+rnd()*.14})`;g.lineWidth=1.4;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+2,y-h*.6,x+(rnd()-.5)*5,y-h);g.stroke()}
  for(let i=0;i<46;i++){const x=rnd()*W,y=210+rnd()*(HT-260),c=['#fff','#ffd6e6','#fff3a0'][i%3];g.globalAlpha=.5;for(let k=0;k<5;k++){g.fillStyle=c;g.beginPath();g.arc(x+3*Math.cos(k*1.257),y+3*Math.sin(k*1.257),1.9,0,TAU);g.fill()}g.fillStyle='#ffb300';g.beginPath();g.arc(x,y,1.5,0,TAU);g.fill()}}
 else if(P.pat==='waves'){g.strokeStyle='rgba(190,240,255,.09)';g.lineWidth=2;for(let y=20;y<HT;y+=34){g.beginPath();for(let x=0;x<=W;x+=8)g.lineTo(x,y+6*Math.sin(x*.035+y*.7));g.stroke()}
  for(let i=0;i<70;i++){const x=rnd()*W,y=rnd()*HT,r=1.5+rnd()*4;g.strokeStyle=`rgba(220,250,255,${.1+rnd()*.22})`;g.lineWidth=1;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();g.fillStyle='rgba(255,255,255,.25)';g.beginPath();g.arc(x-r*.3,y-r*.3,r*.25,0,TAU);g.fill()}}
 else if(P.pat==='dunes'){for(let y=40;y<HT;y+=58){const o=rnd()*90;g.strokeStyle='rgba(120,60,20,.16)';g.lineWidth=2.5;g.beginPath();for(let x=-10;x<=W+10;x+=10)g.lineTo(x,y+14*Math.sin((x+o)*.021)+5*Math.sin((x+o)*.07));g.stroke();g.strokeStyle='rgba(255,240,200,.13)';g.lineWidth=1.5;g.beginPath();for(let x=-10;x<=W+10;x+=10)g.lineTo(x,y-3+14*Math.sin((x+o)*.021)+5*Math.sin((x+o)*.07));g.stroke()}
  for(let i=0;i<260;i++){g.fillStyle=`rgba(110,60,25,${.08+rnd()*.14})`;g.beginPath();g.arc(rnd()*W,rnd()*HT,.6+rnd(),0,TAU);g.fill()}}
 else if(P.pat==='cracks'){for(let i=0;i<26;i++){let x=rnd()*W,y=rnd()*HT,a=rnd()*TAU;const pts=[[x,y]];for(let k=0;k<7;k++){a+=(rnd()-.5)*1.5;x+=Math.cos(a)*(10+rnd()*22);y+=Math.sin(a)*(10+rnd()*22);pts.push([x,y])}
   path(g,pts);g.strokeStyle='rgba(255,70,10,.16)';g.lineWidth=5;g.stroke();g.strokeStyle='rgba(255,170,50,.3)';g.lineWidth=1.4;g.stroke()}}
 g.restore();
 // Sterne (oder Funken, Luftblasen ...)
 if(P.stars&&(!floor||P.floorPat))for(let i=0;i<150;i++){const x=rnd()*W,y=rnd()*HT,r=rnd()*1.3+.3;g.fillStyle=`rgba(255,${P.star[0]+rnd()*35|0},${P.star[1]+rnd()*80|0},${.15+rnd()*.5})`;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
 // warme Lichtinseln unter den Fahrgeschäften
 const pool=(x,y,r,col)=>{const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)};
 inF(g,()=>P.pools.forEach(q=>pool(...q)));
 if(RP.flach){}else if(A.center)A.center(g,api);else if(api.spr(g,'tuch',T.magnet.x,T.magnet.y,150)){}else{
 // Zierbögen im unteren Feld
 g.save();g.strokeStyle=P.orn[0];g.lineWidth=2;for(const r of[150,118]){g.beginPath();g.arc(188,662,r,PI*1.12,PI*1.88);g.stroke();g.beginPath();g.arc(188,662,r,PI*.12,PI*.88);g.stroke()}
 g.setLineDash([2,9]);g.strokeStyle=P.orn[1];g.lineWidth=3;g.lineCap='round';g.beginPath();g.arc(188,662,134,0,TAU);g.stroke();g.restore();
 // Wahrsagerin: Sternenkranz um die Glaskugel
 g.save();g.translate(T.magnet.x,T.magnet.y);for(let k=0;k<12;k++){g.rotate(TAU/12);g.fillStyle=P.crown[k&1];g.beginPath();g.moveTo(0,-24);g.lineTo(5,-50);g.lineTo(0,-58);g.lineTo(-5,-50);g.fill()}g.restore();
 }
 inkRing(g,T.magnet.x,T.magnet.y,P.magR||75,LB.A,LB.B,LB.mag);
 inF(g,()=>{
 // Schmuckflächen außen
 const L=[[10,385],[14,440],[28,485],[50,526],[10,690]];if(P.floorFit!=='slice')stripes(g,[[0,385],...L,[0,690]],P.side[0],P.side[1],11,.5);if(P.floorFit!=='slice')stripes(g,[[400,385],[367,385],[363,440],[349,485],[326,526],[366,690],[400,690]],P.side[0],P.side[1],11,-.5);
 // Hof unter der ersten Rampe
 const yard=[[51,347],[125,360],[125,466],[72,480],[58,440],[51,400]];g.save();path(g,yard,true);const yg=g.createLinearGradient(0,350,0,480);yg.addColorStop(0,P.yard[0]);yg.addColorStop(1,P.yard[1]);g.fillStyle=RP.flach?'rgba(2,14,26,.55)':yg;g.fill();g.clip();
 if(RP.flach){}else if(A.yard)A.yard(g,api);else if(api.spr(g,'sterneP',88,413,200,{rot:PI/2})){}else{g.strokeStyle='rgba(255,255,255,.1)';g.lineWidth=2;for(let y=330;y<500;y+=26){g.beginPath();g.moveTo(40,y);g.lineTo(140,y+44);g.moveTo(140,y);g.lineTo(40,y+44);g.stroke()}}g.restore();
 // Becken unter der zweiten Rampe
 const pond=[[251,416],[326,358],[326,430],[310,472],[251,464]];g.save();path(g,pond,true);const pg=g.createLinearGradient(0,360,0,470);pg.addColorStop(0,P.pond[0]);pg.addColorStop(1,P.pond[1]);g.fillStyle=RP.flach?'rgba(2,14,26,.55)':pg;g.fill();g.clip();
 if(RP.flach){}else if(A.pond)A.pond(g,api);else if(api.spr(g,'wasserP',288,415,200,{rot:PI/2})){}else{g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1.5;for(let y=370;y<475;y+=12){g.beginPath();for(let x=245;x<335;x+=4)g.lineTo(x,y+2*Math.sin(x*.3+y));g.stroke()}}g.restore();
 // Schussfeld vor der Bude
 if(!RP.flach){g.fillStyle='rgba(10,4,34,.45)';g.fillRect(130,450,82,64)}

 {const q=[[131,362],[209,394],[209,444],[131,444]];g.fillStyle='#0c0624';path(g,q,true);g.fill();
  // gemalter Blick in die Bude (assets/flipper/<tisch>-bude.webp), Ränder dunkel, damit Loch und Ziele lesbar bleiben
  if(BUDE.ok){g.save();path(g,q,true);g.clip();g.drawImage(BUDE,129,352,82,94);const v=g.createRadialGradient(170,412,14,170,412,58);v.addColorStop(0,'rgba(8,4,20,.18)');v.addColorStop(.55,'rgba(8,4,20,.05)');v.addColorStop(1,'rgba(8,4,20,.55)');g.fillStyle=v;g.fillRect(129,352,82,94);g.restore()}}
 if(A.ground)A.ground(g,api)});
 // Abschussbahn
 const lane=g.createLinearGradient(369,0,396,0);lane.addColorStop(0,C.clear);lane.addColorStop(.5,C.lane||'#1d1140');lane.addColorStop(1,C.clear);g.fillStyle=lane;g.fillRect(369,200,27,HT);
 // Abfluss
 const dr=g.createLinearGradient(0,1010,0,1100);dr.addColorStop(0,'rgba(0,0,0,0)');dr.addColorStop(1,'rgba(0,0,0,.75)');g.fillStyle=dr;g.fillRect(0,1010,368,90);
 // Rampenschatten
 if(!RP.flach){g.save();g.translate(5,9);g.lineCap='round';g.lineJoin='round';g.strokeStyle='rgba(4,2,18,.26)';g.lineWidth=14;for(const id in T.ramps){path(g,T.ramps[id].path.pts);g.stroke()}g.restore()}
 // Einsätze (aus)
 for(const[id,x,y,rot,dim]of ARROWS)if(!dim)insert(g,'arrow',x,y,SHOTC[id],false,{rot,s:.88});
 RIDES.forEach(([x,y],i)=>{insert(g,'dot',x,y,P.rideCols[i],false,{r:15});if(RP.flach){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.4;insert(g,'dot',x,y,P.rideCols[i],false,{r:15});g.restore()}(A.icon||rideIcon)(g,i,x,y,RP.flach?'rgba(255,255,255,.75)':'rgba(255,255,255,.4)')});
 for(let i=2;i<=6;i++){const x=148+(i-2)*20;insert(g,'dot',x,870,C.gold,false,{r:7.5});label(g,i+'x',x,870.5,{size:8,col:'rgba(255,255,255,.55)',lw:0,sp:0})}
 insert(g,'dot',188,966,'#7ee081',false,{r:11});insert(g,'dot',26,892,C.red,false,{r:8});insert(g,'dot',350,892,C.red,false,{r:8});
 T.lanes.forEach(l=>insert(g,'dot',l.x,l.y+26,C.gold,false,{r:7}));
 T.drops.forEach((d,i)=>{insert(g,'dot',d.x,470,'#7ee081',false,{r:6.5})});
 ink(g,LB.saver,188,990,{size:7.5,orn:0});ink(g,LB.kick,27,838,{size:7,rot:-Math.PI/2,orn:0});ink(g,LB.kick,349,838,{size:7,rot:Math.PI/2,orn:0});
 if(RP.flach){inF(g,()=>ink(g,LB.hole,58,590,{size:8,orn:0,left:1}));return} // die 3D-Bühne (buehne3d.js) braucht nur den Druck auf der Platte
 // Hau den Lukas: Messlatte hinter der rechten Wand
 const lk=T.lukas;g.fillStyle='#2a1140';g.beginPath();g.roundRect(lk.tx-7,lk.ty1-6,14,lk.ty0-lk.ty1+12,4);g.fill();const sc=g.createLinearGradient(0,lk.ty1,0,lk.ty0);sc.addColorStop(0,'#ff5a5f');sc.addColorStop(.5,'#ffc93a');sc.addColorStop(1,'#7ee081');g.fillStyle=sc;g.fillRect(lk.tx-4,lk.ty1,8,lk.ty0-lk.ty1);
 g.fillStyle='rgba(10,4,34,.55)';for(let k=1;k<8;k++)g.fillRect(lk.tx-4,lk.ty1+k*(lk.ty0-lk.ty1)/8,8,1.5);
 // Wände
 for(const w of T.walls)if(w.style!=='sling')rail(g,w.pts,w.style,w.r);
 // Schleudern
 T.slingPoly.forEach((p,pi)=>{if(SPR.sling){const q=SPR.sling,A0=[p[0][0]+(pi?-1:1),p[0][1]-6],B0=[p[3][0]+(pi?5:-5),p[3][1]+4],C0=[p[1][0]+(pi?-4:4),p[1][1]+9];
  // Spitze, Ecke unten außen, Ecke unten innen -> (w/2,0), (0,h), (w,h)
  const bl=pi?C0:B0,br=pi?B0:C0,a=(br[0]-bl[0])/q.w,b=(br[1]-bl[1])/q.w,tx=A0[0]-q.w/2*a,ty=A0[1]-q.w/2*b,c=(bl[0]-tx)/q.h,d=(bl[1]-ty)/q.h;g.save();g.transform(a,b,c,d,tx,ty);g.drawImage(q.c,-q.pad,-q.pad);g.restore();return}g.save();g.translate(2.5,4);path(g,p,true);g.fillStyle='rgba(5,2,20,.4)';g.fill();g.restore();path(g,p,true);const sl=g.createLinearGradient(p[0][0],840,p[1][0],950);sl.addColorStop(0,P.sling[0]);sl.addColorStop(1,P.sling[1]);g.fillStyle=sl;g.fill();g.strokeStyle='#7a3b00';g.lineWidth=1.5;g.stroke();
  const cx=(p[0][0]+p[1][0]+p[3][0])/3,cy=(p[0][1]+p[1][1]+p[3][1])/3;g.fillStyle=P.sling[2];g.beginPath();for(let k=0;k<10;k++){const a=k*TAU/10-PI/2,r=k&1?4:9;g.lineTo(cx+r*Math.cos(a),cy+r*Math.sin(a))}g.fill();[p[0],p[1],p[3]].forEach(q=>post(g,q[0],q[1],4))});
 T.posts.forEach(q=>post(g,q[0],q[1],q[2]-1));T.topPosts.forEach(q=>post(g,q[0],q[1],4.2,C.gold));T.pins.forEach(q=>A.pin?A.pin(g,q,api):post(g,q.x,q.y,q.r-1,C.gold));
 inF(g,()=>{
 [[87,518],[289,518],[127,512],[250,512],[41,862],[335,862],[212,448],[128,358],[50,526],[326,526]].forEach(q=>post(g,q[0],q[1],4.2,q[1]<200?C.gold:C.red));
 // Haus des Auftragslochs in der Seitenfläche, der Eingang liegt in der Wand
 if(A.hole)A.hole(g,api);else if(api.spr(g,'zelt',12,612,64)){}else{g.save();g.translate(12,612);g.fillStyle='rgba(5,2,20,.45)';g.beginPath();g.ellipse(4,7,32,30,0,0,TAU);g.fill();
  for(let k=0;k<16;k++){g.beginPath();g.moveTo(0,0);g.arc(0,0,30,k*TAU/16,(k+1)*TAU/16);g.closePath();g.fillStyle=k&1?C.cream:C.red;g.fill()}
  g.strokeStyle=C.redD;g.lineWidth=2;g.beginPath();g.arc(0,0,30,0,TAU);g.stroke();g.fillStyle=C.gold;g.beginPath();g.arc(0,0,4,0,TAU);g.fill();g.restore()}
 g.fillStyle=C.hole;g.beginPath();g.ellipse(33,610,9,15,.24,0,TAU);g.fill();g.strokeStyle=C.gold;g.lineWidth=2;g.stroke();
 ink(g,LB.hole,47,590,{size:8,orn:0,left:1});
 // Bude hinter den Fallzielen
 if(A.booth)A.booth(g,api);else{stripes(g,[[126,350],[214,385],[214,400],[126,365]],P.booth[0],P.booth[1],9,0);g.strokeStyle=P.booth[2];path(g,[[126,350],[214,385],[214,400],[126,365]],true);g.stroke()}
 label(g,LB.booth,170,375,{size:8.5,col:'#fff',stroke:P.booth[2],rot:.39,sp:1});
 g.fillStyle=C.hole;g.beginPath();g.arc(170,414,13,0,TAU);g.fill();g.strokeStyle='#7ee081';g.lineWidth=2;g.stroke()});
 // Knopf sitzt unten auf der Schürze
 knopf(g,188,1050,1.15);
 // Sonderteil: fester Unterbau
 const w=T.wheel;if(A.ringBase)A.ringBase(g,api);else if(w.mode==='spin'){g.save();g.lineCap='round';g.strokeStyle='rgba(5,2,20,.4)';g.lineWidth=7;g.beginPath();g.moveTo(w.x+3,w.y+5);g.lineTo(w.x-27,w.y+75);g.moveTo(w.x+3,w.y+5);g.lineTo(w.x+33,w.y+75);g.stroke();
 g.strokeStyle='#7c8aa8';g.lineWidth=5;g.beginPath();g.moveTo(w.x,w.y);g.lineTo(w.x-30,w.y+70);g.moveTo(w.x,w.y);g.lineTo(w.x+30,w.y+70);g.stroke();g.strokeStyle='#d5dcec';g.lineWidth=1.5;g.beginPath();g.moveTo(w.x-1,w.y);g.lineTo(w.x-31,w.y+70);g.moveTo(w.x-1,w.y);g.lineTo(w.x+29,w.y+70);g.stroke();g.restore()}
 ink(g,LB.ring,P.ringLbl?X(P.ringLbl[0]):Math.max(70,Math.min(300,w.x+52*sg)),P.ringLbl?P.ringLbl[1]:w.y-74,{size:9,orn:0});
 // Kanone links unten
 if(P.cannon)for(const cx of[26,350]){g.save();g.translate(cx,1040);g.fillStyle='#39405a';g.fillRect(-9,-26,18,40);g.fillStyle='#8b93a8';g.fillRect(-9,-26,5,40);g.fillStyle='#151a2e';g.beginPath();g.ellipse(0,-26,9,4,0,0,TAU);g.fill();g.fillStyle=C.wood2;g.beginPath();g.arc(-11,12,7,0,TAU);g.arc(11,12,7,0,TAU);g.fill();g.restore();}
 // Glühbirnen (aus)
 for(const b of BULBS){g.fillStyle=P.bulbOff;g.beginPath();g.arc(b[0],b[1],2.3,0,TAU);g.fill()}
 // Rahmen oben außen
 g.beginPath();g.moveTo(0,208);g.lineTo(0,0);g.lineTo(W,0);g.lineTo(W,208);g.lineTo(399,205);g.arc(203,205,196,0,PI,true);g.closePath();g.fillStyle=C.frame;g.fill();
 if(A.top)inF(g,()=>A.top(g,api));
}
function cut(P,s0,s1){const o=[];for(let i=0;i<P.pts.length;i++)if(P.cum[i]>=s0&&P.cum[i]<=s1)o.push(P.pts[i]);return o}
function sAt(P,x,y){let best=0,bd=1e9;P.pts.forEach((q,i)=>{const d=hyp(q[0]-x,q[1]-y);if(d<bd){bd=d;best=P.cum[i]}});return best}
function paintRamps(g){g.lineCap='round';g.lineJoin='round';
 // Rohr aus Metall: Schatten aufs Feld, dunkler Rand, Körper, Schattenseite und Glanzlicht
 const tube=(pts,w,dark,mid,hi,low)=>{g.save();g.translate(2.2,3.6);path(g,pts);g.strokeStyle='rgba(4,2,18,.3)';g.lineWidth=w+1.2;g.stroke();g.restore();
  path(g,pts);g.strokeStyle=dark;g.lineWidth=w+1.6;g.stroke();g.strokeStyle=mid;g.lineWidth=w;g.stroke();
  g.save();g.translate(.55,.7);path(g,pts);g.strokeStyle=low;g.lineWidth=w*.42;g.stroke();g.restore();
  g.save();g.translate(-.55,-.7);path(g,pts);g.strokeStyle=hi;g.lineWidth=Math.max(.9,w*.3);g.stroke();g.restore()};
 const ST=['#1c2233','#a9b2c6','#ffffff','#5d6680'],RD=['#3d0612','#e63950','#ffd0d6','#8e1230'];
 // Querstreben in gleichem Abstand entlang der Bahn
 const cross=(pts,gap,half,w,c,first=gap/2)=>{let acc=first;for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],dx=b[0]-a[0],dy=b[1]-a[1],l=hyp(dx,dy)||1e-6;acc-=l;if(acc>0)continue;acc+=gap;const nx=-dy/l*half,ny=dx/l*half;tube([[b[0]-nx,b[1]-ny],[b[0]+nx,b[1]+ny]],w,...c)}};
 // Drahtbahn: zwei Rohre, alle paar Handbreit ein Haltebügel
 const wire=pts=>{for(const o of[-7.5,7.5])tube(offset(pts,o),2.8,...ST);cross(pts,46,9.5,2.4,ST,20)};
 // Bauarten: Schienen mit Schwellen, offene Rinne (Wasser, Lava, Sand) oder dickes Rohr
 RP._fl=[];
 const coaster=(pts,o)=>{cross(pts,11,12,2.6,o.sl||['#2a1608','#8a5a2e','#d9a066','#5b3212']);for(const q of[-9.5,9.5])tube(offset(pts,q),3.6,...(o.c||RD))};
 const flume=(PT,s1,pts,o)=>{const c=o.c||['#0d4f80','#1c86bd','#3fb0e0','rgba(190,240,255,.35)'];g.save();g.translate(3,6);path(g,pts);g.strokeStyle='rgba(4,2,18,.35)';g.lineWidth=25;g.stroke();g.restore();
  path(g,pts);g.strokeStyle=c[0];g.lineWidth=24;g.stroke();g.strokeStyle=c[1];g.lineWidth=19;g.stroke();g.strokeStyle=c[2];g.lineWidth=10;g.stroke();g.strokeStyle=c[3];g.lineWidth=3;g.stroke();
  for(const q of[-11.5,11.5])tube(offset(pts,q),3.2,...(o.e||['#0b2c50','#8fd0f0','#ffffff','#3f7fa8']));RP._fl.push({P:PT,end:s1,col:o.rip||'235,250,255'})};
 const pipe=(pts,o)=>{tube(pts,17,...(o.c||['#143a22','#3fae6a','#c8ffd8','#1f6e40']));cross(pts,44,9.5,3.4,o.e||ST,22)};
 const strip=(pts,k,w,o)=>stripG(g,pts,k,w,o);
 const TEX={coaster:['bahn_rot',30],flume:['bahn_wasser',27],pipe:['bahn_rohr',20]};
 const lay=(o,PT,s1)=>{const pts=cut(PT,0,s1),tx=o.tex?[o.tex,o.tw||TEX[o.k||'coaster'][1]]:TEX[o.k||'coaster'];if(strip(pts,tx[0],tx[1],{cap1:1})){if(o.k==='flume'&&o.rip!==0)RP._fl.push({P:PT,end:s1,col:o.rip||'235,250,255'});return}o.k==='flume'?flume(PT,s1,pts,o):o.k==='pipe'?pipe(pts,o):coaster(pts,o)};
 const PA=T.ramps.A.path,sA=sAt(PA,X(54),400),PB=T.ramps.B.path;
 lay(P.rampB,PB,PB.len);{const wp=cut(PA,sA-2,PA.len);if(!strip(wp,'bahn_rohr',19,{cap1:1}))wire(cut(PA,sA-4,PA.len))}lay(P.rampA,PA,sA);
 // Einfahrten
 for(const id in T.ramps){const r=T.ramps[id];g.save();g.translate(r.mx,r.my);g.rotate(Math.atan2(r.dx,-r.dy));if(api.spr(g,'einfahrt',0,1,31)){g.restore();continue}const gr=g.createLinearGradient(0,-8,0,14);gr.addColorStop(0,'#e9edf5');gr.addColorStop(1,'#7c8498');g.fillStyle=gr;g.beginPath();g.moveTo(-14,12);g.lineTo(14,12);g.lineTo(11,-10);g.lineTo(-11,-10);g.closePath();g.fill();g.strokeStyle='#3a4056';g.lineWidth=1;g.stroke();g.restore()}
}
function offset(pts,o){return pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=hyp(dx,dy)||1;return[p[0]-dy/l*o,p[1]+dx/l*o]})}
function mkBall(){const s=64,c=mk(s,s),g=c.getContext('2d'),r=s/2-2;g.translate(s/2,s/2);
 let gr=g.createRadialGradient(-r*.35,-r*.4,r*.05,0,0,r);gr.addColorStop(0,'#ffffff');gr.addColorStop(.25,'#e8ecf5');gr.addColorStop(.6,'#9aa3b8');gr.addColorStop(.85,'#4b5368');gr.addColorStop(1,'#2a2f40');g.fillStyle=gr;g.beginPath();g.arc(0,0,r,0,TAU);g.fill();
 gr=g.createRadialGradient(r*.3,r*.55,0,r*.3,r*.55,r*.7);gr.addColorStop(0,`rgba(${P.ballTint},.55)`);gr.addColorStop(1,`rgba(${P.ballTint},0)`);g.fillStyle=gr;g.beginPath();g.arc(0,0,r,0,TAU);g.fill();
 g.fillStyle='rgba(255,255,255,.95)';g.beginPath();g.ellipse(-r*.38,-r*.45,r*.22,r*.13,-.6,0,TAU);g.fill();return c}
function mkBumper(hot){const s=96,c=mk(s,s),g=c.getContext('2d');g.translate(s/2,s/2);const r=40;
 g.fillStyle='rgba(5,2,20,.4)';g.beginPath();g.arc(3,6,r+2,0,TAU);g.fill();if(A.bump){A.bump(g,hot,api);return c}
 if(api.spr(g,'bumper',0,0,86)){if(hot){g.globalCompositeOperation='lighter';g.globalAlpha=.45;api.spr(g,'bumper',0,0,86)}return c}
 g.fillStyle='#fff';g.beginPath();g.arc(0,0,r+3,0,TAU);g.fill();g.fillStyle=hot?'#fff3a8':C.redD;g.beginPath();g.arc(0,0,r,0,TAU);g.fill();
 for(let k=0;k<12;k++){g.beginPath();g.moveTo(0,0);g.arc(0,0,r-3,k*TAU/12,(k+1)*TAU/12);g.closePath();g.fillStyle=k&1?(hot?'#fff':C.cream):(hot?'#ffd23f':C.pink);g.fill()}
 let gr=g.createRadialGradient(-10,-12,2,0,0,r);gr.addColorStop(0,'rgba(255,255,255,.55)');gr.addColorStop(.6,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(40,0,40,.35)');g.fillStyle=gr;g.beginPath();g.arc(0,0,r-3,0,TAU);g.fill();
 g.fillStyle=hot?'#fff':C.gold;g.strokeStyle='#8a5a00';g.lineWidth=2;g.beginPath();for(let k=0;k<10;k++){const a=k*TAU/10-PI/2,q=k&1?7:16;g.lineTo(q*Math.cos(a),q*Math.sin(a))}g.closePath();g.fill();g.stroke();return c}
function mkCarousel(){const s=300,c=mk(s,s),g=c.getContext('2d');g.translate(s/2,s/2);const r=140;if(api.spr(g,'karussell',0,0,262,{a:.9}))return c;
 for(let k=0;k<16;k++){g.beginPath();g.moveTo(0,0);g.arc(0,0,r,k*TAU/16,(k+1)*TAU/16);g.closePath();g.fillStyle=k&1?'rgba(255,241,208,.2)':'rgba(255,111,181,.24)';g.fill()}
 g.strokeStyle='rgba(255,201,58,.7)';g.lineWidth=4;g.beginPath();g.arc(0,0,r-2,0,TAU);g.stroke();g.setLineDash([3,14]);g.lineCap='round';g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=5;g.beginPath();g.arc(0,0,r-12,0,TAU);g.stroke();
 g.setLineDash([]);g.fillStyle=C.gold;g.beginPath();g.arc(0,0,16,0,TAU);g.fill();g.fillStyle=C.red;g.beginPath();g.arc(0,0,9,0,TAU);g.fill();return c}
let floor=null,lastFit=null;if(typeof Image!=='undefined'){const im=new Image();im.onload=()=>{floor=im;if(lastFit)RP.prerender(...lastFit)};im.src='../assets/flipper/'+(P.platte3d&&globalThis.THREE?P.platte3d:P.floorFile||(TH.id||'rummel')+'-boden.webp')}
// Gemalte Einzelbilder des Tisches (TH.sprites: Name -> Datei in assets/flipper). Der Schatten wird einmal eingebacken.
// Solange ein Bild fehlt, zeichnet der Tisch die Form selbst.
const SPR={};let sprT=0;
const SPRF=Object.assign({flip:'auto-flipper.webp',sling:'auto-schleuder.webp',knopf:'auto-knopf.webp',ziel:'auto-ziel.webp',pfosten:'auto-pfosten.webp',einfahrt:'auto-einfahrt.webp',bahn_rot:'bahn-auto-rot.webp',bahn_wasser:'bahn-auto-wasser.webp',bahn_rohr:'bahn-auto-draht.webp',wand_holz:'wand-auto-holz.webp',wand_stahl:'wand-auto-stahl.webp',wand_fels:'wand-auto-fels.webp',wand_zaun:'wand-auto-zaun.webp',wand_arm:'wand-auto-arm.webp'},TH.sprites||(TH.id?{}:{karussell:'auto-karussell.webp',bumper:'auto-bumper.webp',gondel:'auto-gondel.webp',zelt:'auto-zelt.webp',tuch:'auto-wahrsager.webp',sterneP:'auto-sterne.webp',wasserP:'auto-wasser.webp',rad:'auto-rad.webp',knopf:'auto-knopf.webp',flip:'auto-flipper.webp',sling:'auto-schleuder.webp',ziel:'auto-ziel.webp',pfosten:'auto-pfosten.webp',einfahrt:'auto-einfahrt.webp',loch:'auto-loch.webp',bahn_rot:'bahn-auto-rot.webp',bahn_wasser:'bahn-auto-wasser.webp',bahn_rohr:'bahn-auto-draht.webp',wand_holz:'wand-auto-holz.webp',wand_stahl:'wand-auto-stahl.webp',markise:'wand-auto-markise.webp'}));
if(typeof Image!=='undefined')for(const k in SPRF){const im=new Image();im.onload=()=>{const pad=Math.round(im.width*.08),c=mk(im.width+2*pad,im.height+2*pad),g=c.getContext('2d');
  g.shadowColor='rgba(4,2,18,.5)';g.shadowBlur=pad*.5;g.shadowOffsetX=pad*.3;g.shadowOffsetY=pad*.5;{const h=P.tint&&P.tint[k];if(h){const t=mk(im.width,im.height),q=t.getContext('2d');q.drawImage(im,0,0);const d=q.getImageData(0,0,im.width,im.height),p=d.data,a=h*PI/180,co=Math.cos(a),si=Math.sin(a),m=[.213+co*.787-si*.213,.715-co*.715-si*.715,.072-co*.072+si*.928,.213-co*.213+si*.143,.715+co*.285+si*.14,.072-co*.072-si*.283,.213-co*.213-si*.787,.715-co*.715+si*.715,.072+co*.928+si*.072];for(let i=0;i<p.length;i+=4){const r=p[i],gg=p[i+1],b=p[i+2];p[i]=m[0]*r+m[1]*gg+m[2]*b;p[i+1]=m[3]*r+m[4]*gg+m[5]*b;p[i+2]=m[6]*r+m[7]*gg+m[8]*b}q.putImageData(d,0,0);g.drawImage(t,pad,pad)}else g.drawImage(im,pad,pad)}SPR[k]={c,w:im.width,h:im.height,pad};
  clearTimeout(sprT);sprT=setTimeout(()=>{sprites.ball=null;if(lastFit)RP.prerender(...lastFit)},80)};im.src='../assets/flipper/'+SPRF[k]}
const BUDE=typeof Image!=='undefined'?new Image():{};if(BUDE.src!==undefined){BUDE.onload=()=>{BUDE.ok=1;if(lastFit)RP.prerender(...lastFit)};BUDE.src='../assets/flipper/'+(TH.id||'rummel')+'-bude.webp'}
// Tempo: die Rampen-Ebene ist großteils durchsichtig. Sie wird nur in den Abschnitten kopiert, in denen etwas ist
// (Abschnitte enden in leeren Zeilen, daher pixelgleich), statt jedes Bild die ganze Tischhöhe zu mischen.
function findRuns(cv){const w=cv.width,h=cv.height,TS=32,d=cv.getContext('2d').getImageData(0,0,w,h).data,rows=[];
 for(let y=0;y<h;y+=TS){let x0=1e9,x1=-1;const ye=Math.min(h,y+TS);for(let yy=y;yy<ye;yy++){let i=(yy*w)*4+3;for(let x=0;x<w;x++,i+=4)if(d[i]){if(x<x0)x0=x;if(x>x1)x1=x}}rows.push(x1>=0?[x0,x1]:null)}
 const runs=[];let cur=null;rows.forEach((r,k)=>{if(r){if(!cur){cur={y0:k*TS,x0:r[0],x1:r[1]};runs.push(cur)}cur.y1=Math.min(h,(k+1)*TS);cur.x0=Math.min(cur.x0,r[0]);cur.x1=Math.max(cur.x1,r[1])}else cur=null});
 for(const r of runs){r.x0=Math.max(0,r.x0-4);r.x1=Math.min(w,r.x1+5);r.y0=Math.max(0,r.y0-4);r.y1=Math.min(h,r.y1+4)}return runs}
// Boden samt Grundfarbe und Abdunklung einmal vorbereitet (ändert sich nur, wenn ein Auftrag geschafft ist)
function groundFor(dark){const k=dark>0?P.darkC+'|'+dark.toFixed(4):'0';if(groundD&&groundDk===k)return groundD;groundDk=k;
 groundD=groundD||mk(ground.width,ground.height);const q=groundD.getContext('2d');q.setTransform(1,0,0,1,0,0);q.fillStyle=C.clear;q.fillRect(0,0,groundD.width,groundD.height);q.drawImage(ground,0,0);
 if(dark>0){q.setTransform(K,0,0,K,0,0);q.fillStyle=`rgba(${P.darkC},${dark})`;q.fillRect(0,0,W,HT)}return groundD}
RP.prerender=(cssW,cssH,dpr)=>{lastFit=[cssW,cssH,dpr];const scale=Math.min(cssW/W,cssH/(RP.wide?520:cssW>520?680:600));view={w:cssW,h:cssH,scale,dpr,ox:(cssW-W*scale)/2,vh:cssH/scale};K=Math.min(3,scale*dpr);
 ground=mk(W*K,HT*K);let g=ground.getContext('2d');g.scale(K,K);paintGround(g);
 rampL=mk(W*K,HT*K);g=rampL.getContext('2d');g.scale(K,K);paintRamps(g);rampRuns=findRuns(rampL);groundD=null;
 if(!sprites.ball){sprites.ball=mkBall();sprites.bump=mkBumper(false);sprites.bumpHot=mkBumper(true);sprites.car=mkCarousel();
  for(const[n,c]of Object.entries({gold:'rgba(255,214,110,1)',red:'rgba(255,90,95,1)',blue:'rgba(110,200,255,1)',green:'rgba(126,224,129,1)',pink:'rgba(255,111,181,1)',white:'rgba(255,255,255,1)',violet:'rgba(190,140,255,1)',cyan:'rgba(77,227,227,1)'}))sprites['g_'+n]=glowSprite(c,32)}
 cam.y=Math.min(cam.y,HT-32-view.vh)};
const GLOWOF={'#ffd23f':'gold','#ff5a5f':'red','#7ee081':'green','#6cc5ff':'blue','#4de3e3':'cyan'};
function glow(g,n,x,y,r,a=1){if(a<=0)return;g.globalAlpha=Math.min(1,a);g.drawImage(sprites['g_'+n],x-r,y-r,r*2,r*2);g.globalAlpha=1}

const api={C,P,LB,PI,TAU,X,sg,mk,path,stripes,rail,post,label,insert,knopf,glow,blink,S,T,get clock(){return clock},lite:(g,f)=>{g.globalCompositeOperation='lighter';f();g.globalCompositeOperation='source-over'}};
// zeichnet das Bild k mittig auf (x,y) in Breite w; gibt false zurück, wenn es (noch) nicht da ist
api.strip=stripG;api.tex=k=>SPR[k];
api.spr=(g,k,x,y,w,o={})=>{const s=SPR[k];if(!s)return false;const f=w/s.w;g.save();g.translate(x,y);if(o.rot)g.rotate(o.rot);if(o.flip||(o.keep&&flipT))g.scale(-1,1);if(o.a!=null)g.globalAlpha=o.a;
 g.drawImage(s.c,-(s.w/2+s.pad)*f,-(s.h/2+s.pad)*f,s.c.width*f,s.c.height*f);g.restore();return true};
// ---------- Effekte ----------
RP.fx=(n,a,b,c)=>{
 if(n==='spark')for(let i=0;i<9;i++){const an=Math.random()*TAU,v=60+Math.random()*220;parts.push({x:a,y:b,vx:v*Math.cos(an),vy:v*Math.sin(an),t:0,d:.35+Math.random()*.3,c:['#fff','#ffd23f','#ff6fb5'][i%3],r:1.6})}
 else if(n==='firework'){const col=['#ffd23f','#ff6fb5','#6cc5ff','#7ee081','#fff'][Math.random()*5|0];spills.push({x:a,y:b,r:150,c:GLOWOF[col]||(col==='#ff6fb5'?'pink':'white'),t:0,d:.7,a:.32});for(let i=0;i<34;i++){const an=i*TAU/34,v=140+Math.random()*130;parts.push({x:a,y:b,vx:v*Math.cos(an),vy:v*Math.sin(an),t:0,d:.9+Math.random()*.5,c:col,r:2.2,g:160,tr:1})}}
 else if(n==='splash')for(let i=0;i<16;i++){const an=-PI/2+(Math.random()-.5)*2,v=80+Math.random()*200;parts.push({x:a,y:b,vx:v*Math.cos(an),vy:v*Math.sin(an),t:0,d:.5+Math.random()*.3,c:'#bdf0ff',r:2,g:500})}
 else if(n==='pop')pops.push({x:a,y:b,s:c,t:0});
 else if(n==='shake')cam.shake=Math.max(cam.shake,a);
 else if(n==='sling'){slingT[a]=1;const q=T.slings[a];if(q){spills.push({x:(q.ax+q.bx)/2,y:(q.ay+q.by)/2,r:95,c:'white',t:0,d:.35,a:.4});heat=Math.min(1,heat+.18)}}
 else if(n==='rideOn'){rideGlow[a]=1;const q=[[T.bumpC.x,T.bumpC.y],[X(88),420],[T.wheel.x,T.wheel.y],[X(40),600]][a];for(let i=0;i<5;i++)setTimeout(()=>RP.fx('firework',q[0]+(Math.random()-.5)*120,q[1]+(Math.random()-.5)*120),i*180)}
 else if(n==='ridesOff')rideGlow=[0,0,0,0];
 if(RP.fxHook)RP.fxHook(n,a,b,c)};

// ---------- Kamera ----------
function camUpdate(dt){const G=RP.G,vh=view.vh,maxY=HT-32-vh;let ty=maxY;
 // Überblick vor dem ersten Abschuss: einmal von oben nach unten über den Tisch fahren
 if(RP.tour){const u=RP.tour;if(maxY<80){RP.tour=null}else{u.t+=dt;const H0=1.2,H1=1.6,UP=1.3,c=u.t%(H0+u.dur+H1+UP);let p;if(c<H0)p=0;else if(c<H0+u.dur)p=(c-H0)/u.dur;else if(c<H0+u.dur+H1)p=1;else p=1-(c-H0-u.dur-H1)/UP;const e=p*p*(3-2*p);cam.y=maxY*e;cam.vy=0;cam.sx=cam.sy=0;return}}
 const live=S.balls.filter(b=>b.st!=='lost'&&!(b.st==='plunger'&&S.balls.length>1));
 if(G.cup){ty=cam.y}
 else if(live.length){ // tiefste Kugel führt; nahe den Flippern bleibt das Bild unten stehen
  let low=live[0];for(const b of live)if(b.y>low.y)low=b;
  const lead=low.st==='free'?Math.max(-90,Math.min(90,low.vy*.1)):low.st==='ride'?-40:0;
  ty=low.y+lead-vh*.52;if(low.y>HT-32-vh*.72)ty=maxY;if(low.st==='plunger')ty=maxY}
 ty=Math.max(0,Math.min(maxY,ty));
 const k=38,d=12.5;cam.vy+=((ty-cam.y)*k-cam.vy*d)*dt;cam.y+=cam.vy*dt;if(cam.y<0){cam.y=0;cam.vy=0}if(cam.y>maxY){cam.y=maxY;cam.vy=0}
 if(cam.shake>0){cam.sx=(Math.random()-.5)*cam.shake;cam.sy=(Math.random()-.5)*cam.shake;cam.shake=Math.max(0,cam.shake-dt*30)}else cam.sx=cam.sy=0}

// ---------- Ein Bild ----------
function flipper(g,f,a){const len=f.len,r0=f.r0,r1=f.r1;g.save();g.translate(f.px,f.py);g.rotate(a);
 if(SPR.flip){const q=SPR.flip,L=len+r0+r1+3,k=L/q.w,hh=(2*r0+7)/(q.h*k);if(Math.cos(a)<0)g.scale(1,-1);g.scale(1,hh);g.drawImage(q.c,-r0-1.5-q.pad*k,-(q.h/2+q.pad)*k,q.c.width*k,q.c.height*k);g.restore();return}
 const body=()=>{const t=Math.asin((r0-r1)/len);g.beginPath();g.arc(0,0,r0,PI/2+t,PI*1.5-t);g.arc(len,0,r1,PI*1.5-t,PI/2+t);g.closePath()};
 g.save();g.translate(2,5);body();g.fillStyle='rgba(5,2,20,.45)';g.fill();g.restore();
 g.save();g.scale(1,1);body();g.lineWidth=3;g.strokeStyle='#fff7e6';g.stroke();const gr=g.createLinearGradient(0,-r0,0,r0);gr.addColorStop(0,P.flip[0]);gr.addColorStop(.45,P.flip[1]);gr.addColorStop(1,P.flip[2]);g.fillStyle=gr;g.fill();g.restore();
 g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=1.6;g.lineCap='round';g.beginPath();g.moveTo(5,-r0*.45);g.lineTo(len-3,-r1*.4);g.stroke();
 const pg=g.createRadialGradient(-1,-1.5,.5,0,0,5);pg.addColorStop(0,'#fff');pg.addColorStop(1,'#8b93a8');g.fillStyle=pg;g.beginPath();g.arc(0,0,4.4,0,TAU);g.fill();g.restore()}

// ---------- Stimmung, Licht und Glas ----------
// Jeder Tisch hat ein eigenes Lichtspiel (pal.mood): Wasser, Glut, Staub, Blüten oder Nacht.
const MOOD=P.mood||(TH.id?'':'night');let caust=null,motes=null;
function mkCaustic(){const s=256,c=mk(s,s),g=c.getContext('2d');let seed=11;const r=()=>(seed=seed*16807%2147483647)/2147483647;g.lineCap='round';g.filter='blur(2.5px)';
 for(let i=0;i<26;i++){const x=r()*s,y=r()*s,rad=18+r()*30;for(const[ox,oy]of[[0,0],[s,0],[-s,0],[0,s],[0,-s]]){g.strokeStyle='rgba(200,250,255,.55)';g.lineWidth=2+r()*2;g.beginPath();g.ellipse(x+ox,y+oy,rad,rad*(.6+r()*.5),r()*3,0,TAU);g.stroke()}}return c}
function mkMotes(){const n={water:26,ember:34,dust:30,petal:18,night:22}[MOOD]||0;let seed=5;const r=()=>(seed=seed*16807%2147483647)/2147483647;return Array.from({length:n},()=>({x:r()*W,y:r()*HT,p:r()*TAU,s:.6+r()*.8,v:.5+r()}))}
function moodUnder(g,y0,y1,dt){if(!MOOD)return;
 if(MOOD==='water'){caust=caust||mkCaustic();g.save();g.globalCompositeOperation='lighter';for(const[k,a,sx,sy,z]of[[0,.13,9,5,1.5],[1,.09,-6,8,2.1]]){const ox=(clock*sx+k*90)%(256*z),oy=(clock*sy+k*40)%(256*z);g.globalAlpha=a;
   for(let y=Math.floor((y0-oy)/(256*z))*256*z+oy;y<y1;y+=256*z)for(let x=-256*z+ox;x<W;x+=256*z)g.drawImage(caust,x,y,256*z,256*z)}g.restore()}
 else if(MOOD==='ember'){g.save();g.globalCompositeOperation='lighter';const a=.05+.035*Math.sin(clock*1.3);g.fillStyle=`rgba(255,90,20,${a})`;g.fillRect(0,y0,W,y1-y0);g.restore()}
 else if(MOOD==='petal'||MOOD==='dust'){g.save();g.globalCompositeOperation='lighter';const col=MOOD==='petal'?'255,250,190':'255,225,170';for(let k=0;k<6;k++){const x=((k*97+clock*(6+k))%(W+160))-80,y=120+k*170+30*Math.sin(clock*.3+k);if(y<y0-120||y>y1+120)continue;
   const gr=g.createRadialGradient(x,y,0,x,y,110);gr.addColorStop(0,`rgba(${col},.1)`);gr.addColorStop(1,`rgba(${col},0)`);g.fillStyle=gr;g.fillRect(x-110,y-110,220,220)}g.restore()}
 else if(MOOD==='night'){g.save();g.globalCompositeOperation='lighter';for(let k=0;k<3;k++){const a=Math.sin(clock*.25+k*2.1)*.5,x=[70,200,330][k],col=['255,111,181','92,200,255','255,201,58'][k];g.save();g.translate(x,y0-40);g.rotate(a);const gr=g.createLinearGradient(0,0,0,760);gr.addColorStop(0,`rgba(${col},.1)`);gr.addColorStop(1,`rgba(${col},0)`);g.fillStyle=gr;g.beginPath();g.moveTo(-6,0);g.lineTo(6,0);g.lineTo(120,760);g.lineTo(-120,760);g.fill();g.restore()}g.restore()}}
function moodOver(g,cy,vh,dt){
 if(MOOD){motes=motes||mkMotes();g.save();for(const m of motes){m.p+=dt*m.v;
   if(MOOD==='water'){m.y-=dt*(14+10*m.v);m.x+=Math.sin(m.p)*dt*8;if(m.y<60){m.y=HT;m.x=(m.x*7+31)%W}}
   else if(MOOD==='ember'){m.y-=dt*(22+16*m.v);m.x+=Math.sin(m.p*1.7)*dt*14;if(m.y<60){m.y=HT;m.x=(m.x*7+31)%W}}
   else if(MOOD==='petal'){m.y+=dt*(16+10*m.v);m.x+=(Math.sin(m.p)*18+6)*dt;if(m.y>HT){m.y=60;m.x=(m.x*7+31)%W}if(m.x>W)m.x-=W}
   else{m.x+=dt*(5+6*m.v);m.y+=Math.sin(m.p)*dt*5;if(m.x>W)m.x=0}
   if(m.y<cy-10||m.y>cy+vh+10)continue;
   if(MOOD==='water'){g.strokeStyle='rgba(225,250,255,.5)';g.lineWidth=1;g.beginPath();g.arc(m.x,m.y,2.2*m.s,0,TAU);g.stroke();g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.arc(m.x-.8*m.s,m.y-.8*m.s,.6*m.s,0,TAU);g.fill()}
   else if(MOOD==='ember'){g.globalCompositeOperation='lighter';const a=.45+.4*Math.sin(m.p*3);g.fillStyle=`rgba(255,${140+60*m.s|0},40,${a})`;g.beginPath();g.arc(m.x,m.y,1.3*m.s,0,TAU);g.fill()}
   else if(MOOD==='petal'){g.save();g.translate(m.x,m.y);g.rotate(m.p);g.fillStyle='rgba(255,205,225,.85)';g.beginPath();g.ellipse(0,0,3.6*m.s,2*m.s*Math.abs(Math.cos(m.p*1.3))+.5,0,0,TAU);g.fill();g.restore()}
   else if(MOOD==='dust'){g.globalCompositeOperation='lighter';g.fillStyle=`rgba(255,230,180,${.18+.12*Math.sin(m.p)})`;g.beginPath();g.arc(m.x,m.y,1.4*m.s,0,TAU);g.fill()}
   else{g.globalCompositeOperation='lighter';g.fillStyle=`rgba(255,245,210,${.25+.25*Math.sin(m.p*2)})`;g.beginPath();g.arc(m.x,m.y,1.1*m.s,0,TAU);g.fill()}}g.restore()}
 // Randabdunklung und Glasschimmer liegen fest auf dem Bildschirm, nicht auf dem Tisch
 g.save();const vg=g.createLinearGradient(0,0,W,0);vg.addColorStop(0,'rgba(0,0,0,.28)');vg.addColorStop(.14,'rgba(0,0,0,0)');vg.addColorStop(.86,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.28)');g.fillStyle=vg;g.fillRect(-40,cy,W*.14+40,vh);g.fillRect(W*.86,cy,W*.14+40,vh);
 const vt=g.createLinearGradient(0,cy,0,cy+vh);vt.addColorStop(0,'rgba(0,0,0,.3)');vt.addColorStop(.16,'rgba(0,0,0,0)');vt.addColorStop(.88,'rgba(0,0,0,0)');vt.addColorStop(1,'rgba(0,0,0,.22)');g.fillStyle=vt;g.fillRect(-40,cy,W+80,vh*.16);g.fillRect(-40,cy+vh*.88,W+80,vh*.12);
 g.globalCompositeOperation='lighter';g.translate(0,cy);g.rotate(-.42);for(const[y,h,a]of[[vh*.36,46,.05],[vh*.36+70,14,.035],[vh*.95,90,.035]]){const gl=g.createLinearGradient(0,y,0,y+h);gl.addColorStop(0,'rgba(255,255,255,0)');gl.addColorStop(.5,`rgba(255,255,255,${a})`);gl.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gl;g.fillRect(-300,y,W+700,h)}
 g.restore()}
RP.draw=(g,alpha,dt)=>{const G=RP.G;clock+=dt;camUpdate(dt);
 const sc=view.scale*view.dpr,cy=cam.y+cam.sy,vh=view.vh;
 const tx=(view.ox+cam.sx*view.scale)*view.dpr,y0=Math.max(0,Math.floor(cy)-2),y1=Math.min(HT,Math.ceil(cy+vh)+2);
 // Grundfarbe nur dort, wo der Tisch nicht hinreicht (Ränder); der Tisch selbst bringt sie schon mit
 {const cw=g.canvas.width,ch=g.canvas.height,l=Math.ceil(tx)+2,r=Math.floor(tx+W*sc)-2,t=Math.ceil((y0-cy)*sc)+2,b=Math.floor((y1-cy)*sc)-2;g.setTransform(1,0,0,1,0,0);g.fillStyle=C.clear;
  if(l>0)g.fillRect(0,0,l,ch);if(r<cw)g.fillRect(r,0,cw-r,ch);if(t>0)g.fillRect(0,0,cw,t);if(b<ch)g.fillRect(0,b,cw,ch-b)}
 g.setTransform(sc,0,0,sc,tx,-cy*sc);
 const vis=(y,m=60)=>y>cy-m&&y<cy+vh+m;
 // Dunkelheit: mit jedem geschafften Auftrag wird der Platz heller (steckt im vorbereiteten Boden)
 const dn=G.done?G.done.filter(Boolean).length:0,dark=G.mb==='finale'?0:P.dark*(1-.22*dn);
 g.drawImage(groundFor(dark),0,y0*K,W*K,(y1-y0)*K,0,y0,W,y1-y0);
 moodUnder(g,y0,y1,dt);
 g.globalCompositeOperation='lighter';
 // Fahrgeschäfte leuchten, wenn ihr Auftrag geschafft ist
 const RG=[[T.bumpC.x,T.bumpC.y,120],[X(88),420,110],[T.wheel.x,T.wheel.y,130],[X(34),608,110]].map((q,i)=>[...q,P.rideGlow[i]]);
 RG.forEach(([x,y,r,c],i)=>{const on=G.done[i]||G.mb==='finale'||(G.mode&&G.mode.i===i&&blink(2));if(on&&vis(y,r))glow(g,c,x,y,r,.42+.1*Math.sin(clock*3+i))});
 // Lichterketten
 const chase=G.mb?clock*14:(chaseP+=(RP._cdt||0)*(5+heat*14)),all=dn>=4||G.mb;
 BULBS.forEach((b,i)=>{if(!vis(b[1],10))return;const on=all?(i+Math.floor(chase))%2===0:(i+Math.floor(chase))%6<1+dn;if(on){glow(g,P.bulbs[i%3],b[0],b[1],9,.9)}});
 g.globalCompositeOperation='source-over';
 // Einsätze an
 for(const[id,x,y,rot]of ARROWS){if(!vis(y))continue;const l=lit('shot',id);if(l>0){g.globalAlpha=l;insert(g,'arrow',x,y,SHOTC[id],true,{rot,s:.88});g.globalAlpha=1;g.globalCompositeOperation='lighter';glow(g,GLOWOF[SHOTC[id]],x,y,30,l*.7);g.globalCompositeOperation='source-over'}}
 RIDES.forEach(([x,y],i)=>{if(!vis(y))return;const l=lit('ride',i);if(l>0){const col=P.rideCols[i];g.globalAlpha=l;insert(g,'dot',x,y,col,true,{r:15});(A.icon||rideIcon)(g,i,x,y,'#fff');g.globalAlpha=1;g.globalCompositeOperation='lighter';glow(g,P.rideGlow[i],x,y,34,l*.8);g.globalCompositeOperation='source-over'}});
 if(vis(870))for(let i=2;i<=6;i++)if(lit('x',i)){const x=148+(i-2)*20;insert(g,'dot',x,870,C.gold,true,{r:7.5});label(g,i+'x',x,870.5,{size:8,col:'#5a2e0c',lw:0,sp:0})}
 if(vis(966)){const l=lit('saver');if(l>0){g.globalAlpha=l;insert(g,'dot',188,966,'#7ee081',true,{r:11});g.globalAlpha=1}for(const k of[0,1])if(lit('kick',k)){const x=k?350:26;insert(g,'dot',x,892,C.red,true,{r:8});g.globalCompositeOperation='lighter';glow(g,'red',x,892,22,.7);g.globalCompositeOperation='source-over'}}
 if(vis(150))T.lanes.forEach((l,i)=>{const v=lit('lane',i);if(v>0){g.globalAlpha=v;insert(g,'dot',l.x,l.y+26,C.gold,true,{r:7});g.globalAlpha=1}});
 if(vis(470))T.drops.forEach((d,i)=>{const on=lit('drop',i);if(on)insert(g,'dot',d.x,470,'#7ee081',true,{r:6.5});label(g,WORD[i],d.x,470.5,{size:8,col:on?'#0c3b16':'rgba(255,255,255,.5)',lw:0,sp:0})});
 // Zelt-Licht
 if(vis(610)){const z=lit('zelt');if(z>0){g.globalCompositeOperation='lighter';glow(g,'gold',X(36),610,44,z*.9);g.globalCompositeOperation='source-over'}}
 // Gast in der Tischmitte: dreht unter den Kugeln schon den Boden
 if(RP.gastUnder&&vis(T.magnet.y,100))RP.gastUnder(g,api);
 // Wahrsagerin
 if(vis(T.magnet.y)&&!(RP.gast&&RP.gast.ph!=='weg')){const m=T.magnet,on=G.magnet;g.save();g.translate(m.x,m.y);const gr=g.createRadialGradient(-5,-6,1,0,0,19);gr.addColorStop(0,P.mag[on?3:0]);gr.addColorStop(.4,P.mag[on?4:1]);gr.addColorStop(1,P.mag[on?5:2]);g.fillStyle=gr;g.beginPath();g.arc(0,0,19,0,TAU);g.fill();g.strokeStyle=C.gold;g.lineWidth=2.2;g.stroke();
  if(on){for(let k=0;k<5;k++){const a=clock*2+k*1.26,r=6+5*Math.sin(clock*3+k);g.fillStyle='#fff';g.beginPath();g.arc(r*Math.cos(a),r*Math.sin(a),1.5,0,TAU);g.fill()}}g.restore();
  if(on){g.globalCompositeOperation='lighter';glow(g,P.mag[6],m.x,m.y,56,.6+.25*Math.sin(clock*5));g.globalCompositeOperation='source-over'}}
 // Karussell
 if(vis(T.bumpC.y,230)){const c=T.bumpC,a=c.a,cr=c.r+c.br+7;if(c.mode==='orbit'){g.save();g.translate(c.x,c.y);g.rotate(a);g.drawImage(sprites.car,-cr,-cr,cr*2,cr*2);g.restore()}
  for(const b of S.bumpers){const s=b.r*2.5*(1+b.flash*.12);g.drawImage(b.flash>.3?sprites.bumpHot:sprites.bump,b.x-s/2,b.y-s/2,s,s);if(b.flash>0){g.globalCompositeOperation='lighter';glow(g,P.bglow,b.x,b.y,125,b.flash*.24);glow(g,P.bglow,b.x,b.y,44,b.flash);g.globalCompositeOperation='source-over'}}}
 // Schießbude: Ziele
 if(vis(608,120))T.shoot.forEach((t0,i)=>{const t={x:t0.x+3*sg,y:t0.y-2},on=G.shoot[i];if(A.target){A.target(g,t,on,api);return}if(api.spr(g,'ziel',t.x,t.y+2,21,{rot:(mir?1:-1)*1.33})){if(on){g.globalCompositeOperation='lighter';glow(g,'green',t.x,t.y+3,22,.9);g.globalCompositeOperation='source-over'}return}g.fillStyle='rgba(5,2,20,.4)';g.beginPath();g.arc(t.x+1.5,t.y+6,8.5,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(t.x,t.y+3,8.5,0,TAU);g.fill();g.fillStyle=on?'#7ee081':C.red;g.beginPath();g.arc(t.x,t.y+3,6.2,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(t.x,t.y+3,3.4,0,TAU);g.fill();g.fillStyle=on?'#7ee081':C.red;g.beginPath();g.arc(t.x,t.y+3,1.5,0,TAU);g.fill();
   if(on){g.globalCompositeOperation='lighter';glow(g,'green',t.x,t.y+3,16,.6);g.globalCompositeOperation='source-over'}});
 // Hau den Lukas
 if(vis(560,140)){const lk=T.lukas,x=lk.tx,y=lk.ty0+(lk.ty1-lk.ty0)*G.lukH;g.fillStyle='#1a0f38';g.fillRect(x-6,y-2,12,lk.ty0-y+6);g.globalAlpha=.9;const sc2=g.createLinearGradient(0,lk.ty1,0,lk.ty0);sc2.addColorStop(0,'#ff5a5f');sc2.addColorStop(.5,'#ffc93a');sc2.addColorStop(1,'#7ee081');g.fillStyle=sc2;g.fillRect(x-4,y,8,lk.ty0-y);g.globalAlpha=1;
  g.drawImage(sprites.ball,x-7,y-7,14,14);
  const ring=G.lukH>=.98;g.fillStyle=ring?'#fff7c2':C.gold;g.strokeStyle='#8a5a00';g.lineWidth=1.5;g.beginPath();g.arc(x,lk.ty1-12,8,PI,TAU);g.lineTo(x+10,lk.ty1-6);g.lineTo(x-10,lk.ty1-6);g.closePath();g.fill();g.stroke();if(ring){g.globalCompositeOperation='lighter';glow(g,'gold',x,lk.ty1-10,40,1);g.globalCompositeOperation='source-over'}
  g.strokeStyle='#7a3b00';g.lineWidth=9;g.lineCap='round';g.beginPath();g.moveTo(lk.ax,lk.ay);g.lineTo(lk.bx,lk.by);g.stroke();g.strokeStyle='#ff9f1c';g.lineWidth=6;g.stroke()}
 // Drehschild
 if(vis(330)){const h=Math.abs(Math.cos(G.spinA))*9+1.5;g.fillStyle='#39405a';g.fillRect(12,328.5,34,3);g.fillStyle=Math.cos(G.spinA)>0?C.gold:C.red;g.strokeStyle='#3b1c00';g.lineWidth=1;g.beginPath();g.roundRect(17,330-h,24,h*2,2);g.fill();g.stroke()}
 // Fallziele (Dosen der Losbude)
 if(vis(448))T.drops.forEach((d,i)=>{if(!d.up){g.fillStyle='#07031a';g.fillRect(d.x-7,445,14,6);return}g.fillStyle='rgba(5,2,20,.45)';g.fillRect(d.x-6,447,15,9);const gr=g.createLinearGradient(d.x-7,0,d.x+7,0);gr.addColorStop(0,'#c9ced9');gr.addColorStop(.35,'#ffffff');gr.addColorStop(1,'#7d859a');g.fillStyle=gr;g.beginPath();g.roundRect(d.x-7,439,14,13,2.5);g.fill();g.strokeStyle='#2b3146';g.lineWidth=1;g.stroke();g.fillStyle=C.red;g.fillRect(d.x-7,442.5,14,6);label(g,WORD[i],d.x,446,{size:7,col:'#fff',lw:0,sp:0})});
 // Sonderteil: Riesenrad, Baum, Krake ...
 if(vis(T.wheel.y,230)){const w=T.wheel;if(A.ring)A.ring(g,w,api);else if(w.mode==='spin'&&api.spr(g,'rad',w.x,w.y,w.r*2+8,{rot:w.a})){}else if(w.mode==='spin'){g.save();g.translate(w.x,w.y);g.strokeStyle='rgba(5,2,20,.35)';g.lineWidth=5;g.beginPath();g.arc(3,5,w.r,0,TAU);g.stroke();
  g.strokeStyle='#e9edf5';g.lineWidth=3;g.beginPath();g.arc(0,0,w.r,0,TAU);g.stroke();g.strokeStyle='rgba(233,237,245,.75)';g.lineWidth=1.4;g.beginPath();g.arc(0,0,w.r-9,0,TAU);g.stroke();
  for(let k=0;k<w.n;k++){const a=w.a+k*TAU/w.n;g.beginPath();g.moveTo(13*Math.cos(a),13*Math.sin(a));g.lineTo(w.r*Math.cos(a),w.r*Math.sin(a));g.stroke()}g.restore()}
  const GC=['#ff5a5f','#ffd23f','#7ee081','#6cc5ff','#ff6fb5','#ffa94d','#b197fc','#4de3e3'];
  for(const q of S.gondolas){if(A.gond){A.gond(g,q,api);continue}if(api.spr(g,'gondel',q.x,q.y,q.r*2.5)){if(q.lit||q.flash>0){g.globalCompositeOperation='lighter';glow(g,'white',q.x,q.y,22,Math.max(q.flash,q.lit?.55+.2*Math.sin(clock*6+q.k):0));g.globalCompositeOperation='source-over'}continue}g.fillStyle='rgba(5,2,20,.4)';g.beginPath();g.arc(q.x+2,q.y+4,q.r,0,TAU);g.fill();g.fillStyle=q.lit?'#fff':'#d5dcec';g.beginPath();g.arc(q.x,q.y,q.r,0,TAU);g.fill();g.fillStyle=GC[q.k];g.globalAlpha=q.lit?1:.55;g.beginPath();g.arc(q.x,q.y,q.r-2,0,TAU);g.fill();g.globalAlpha=1;g.fillStyle='rgba(255,255,255,.8)';g.beginPath();g.arc(q.x-2.5,q.y-3,2.5,0,TAU);g.fill();
   if(q.lit||q.flash>0){g.globalCompositeOperation='lighter';glow(g,'white',q.x,q.y,20,Math.max(q.flash,q.lit?.55+.2*Math.sin(clock*6+q.k):0));g.globalCompositeOperation='source-over'}}
  const hub=G.lock,hs=T.scoops[2];g.fillStyle=hs.off?'#3a3f52':C.hole;g.beginPath();g.arc(w.x,w.y,13,0,TAU);g.fill();g.strokeStyle=hub&&blink(3)?'#fff':C.gold;g.lineWidth=2.5;g.stroke();if(hub){g.globalCompositeOperation='lighter';glow(g,'blue',w.x,w.y,40,.5+.4*Math.sin(clock*8));g.globalCompositeOperation='source-over'}}
 // Schleudern (Schlag)
 for(let i=0;i<2;i++)if(slingT[i]>0&&vis(900)){const s=T.slings[i];g.strokeStyle=`rgba(255,255,255,${slingT[i]})`;g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(s.ax,s.ay);g.lineTo(s.bx,s.by);g.stroke();slingT[i]-=dt*6}
 // Tore
 if(vis(40)){const q=T.loopGate;g.strokeStyle='#c9ced9';g.lineWidth=2;g.beginPath();g.moveTo(q.ax,q.ay);g.lineTo(q.bx,q.by);g.stroke()}
 if(vis(180)){const q=T.plungeGate;g.strokeStyle='#c9ced9';g.lineWidth=2;g.beginPath();g.moveTo(q.ax,q.ay);g.lineTo(q.bx,q.by);g.stroke()}
 // Abschuss-Feder
 if(vis(1000)&&G.state==='plunge'){const p=T.plunger,pull=G.pull||0,y0=1016,h=112,x=p.x-4.5,w=9; // Abschuss-Anzeige: Füllung = Stärke, goldenes Feld = Skillshot
  g.fillStyle='rgba(4,6,18,.82)';g.beginPath();g.roundRect(x-2,y0-h-2,w+4,h+4,4);g.fill();g.strokeStyle='rgba(241,205,107,.7)';g.lineWidth=1;g.stroke();
  if(G.aim){const ay=y0-h*G.aim,ah=h*RP.AIMW;g.fillStyle='rgba(241,205,107,'+(.55+.3*Math.sin(clock*6))+')';g.fillRect(x-1,ay-ah,w+2,ah*2);g.fillStyle='#fff6d0';g.fillRect(x-4,ay-.8,w+8,1.6)}
  if(pull>0){const gr=g.createLinearGradient(0,y0,0,y0-h);gr.addColorStop(0,'#5fd27a');gr.addColorStop(.55,'#f4d24a');gr.addColorStop(1,'#ef5a3c');g.fillStyle=gr;g.globalAlpha=.9;g.beginPath();g.roundRect(x+1.5,y0-h*pull,w-3,h*pull,2);g.fill();g.globalAlpha=1}
  g.fillStyle='rgba(255,255,255,.35)';for(let k=1;k<4;k++)g.fillRect(x,y0-h*k/4-.5,w,1)}
 if(vis(1060)){const p=T.plunger,pull=G.pull||0,top=p.y+R+2+pull*26;g.strokeStyle='#8b93a8';g.lineWidth=2;g.beginPath();for(let k=0;k<=8;k++){g.lineTo(p.x+(k&1?6:-6),top+6+(1100-top-6)*k/8)}g.stroke();g.fillStyle=C.red;g.beginPath();g.roundRect(p.x-9,top,18,8,3);g.fill()}
 // Flipper
 for(const f of T.flips)if(vis(f.py,90))flipper(g,f,f.pa+(f.a-f.pa)*alpha);
 // Kugeln auf dem Feld
 const ballAt=b=>[b.px+(b.x-b.px)*alpha,b.py+(b.y-b.py)*alpha];
 const drawBall=(b,up)=>{if(b.hidden||b.st==='lost')return;const[x,y]=ballAt(b),z=(b.pz||0)+((b.z||0)-(b.pz||0))*alpha;if(!vis(y,40))return;
  const r=R*(1+.16*z);g.fillStyle=`rgba(5,2,20,${.42-.2*z})`;g.beginPath();g.ellipse(x+3+7*z,y+5+12*z,r*(1+.1*z),r*.95,0,0,TAU);g.fill();
  if(b.st==='free'){const sp=hyp(b.vx,b.vy);if(sp>700){const k=Math.min(.03,22/sp);g.strokeStyle='rgba(255,255,255,.2)';g.lineWidth=r*1.5;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(x-b.vx*k,y-b.vy*k);g.stroke()}}
  g.drawImage(sprites.ball,x-r,y-r,r*2,r*2)};
 for(const b of S.balls)if(b.st!=='ride'&&b.st!=='held')drawBall(b);
 // gehaltene Kugeln schauen aus dem Loch
 for(const b of S.balls)if(b.st==='held'&&vis(b.y)){g.globalAlpha=.85;g.drawImage(sprites.ball,b.x-R*.8,b.y-R*.8,R*1.6,R*1.6);g.globalAlpha=1}
 if(RP.gastOver&&vis(T.magnet.y,200))RP.gastOver(g,api);
 // Rampen darüber
 {const Y0=y0*K,Y1=y1*K;for(const r of rampRuns||[{x0:0,x1:rampL.width,y0:0,y1:rampL.height}]){const a=Math.max(Y0,r.y0),b=Math.min(Y1,r.y1);if(b>a)g.drawImage(rampL,r.x0,a,r.x1-r.x0,b-a,r.x0/K,a/K,(r.x1-r.x0)/K,(b-a)/K)}}
 // Rinnen fließen: kleine Wellen quer zur Bahn
 for(const f of RP._fl||[]){const B=f.P,end=f.end;g.lineCap='round';for(let s=(clock*110)%20;s<end-6;s+=20){const p=RP.at(B,s);if(!vis(p[1],20))continue;const l=hyp(p[2],p[3])||1,tx=p[2]/l,ty=p[3]/l,nx=-ty,ny=tx,w=7,k=(s/20|0)%2?1:-1;
   g.strokeStyle=`rgba(${f.col},.55)`;g.lineWidth=1.5;g.beginPath();g.moveTo(p[0]-nx*w,p[1]-ny*w);g.quadraticCurveTo(p[0]+tx*5,p[1]+ty*5,p[0]+nx*w,p[1]+ny*w);g.stroke();
   g.fillStyle=`rgba(${f.col},.5)`;g.beginPath();g.arc(p[0]+nx*4*k-tx*8,p[1]+ny*4*k-ty*8,1.1,0,TAU);g.fill()}
  if(end>=B.len-1){const p=RP.at(B,end);if(vis(p[1],30))for(let k=0;k<5;k++){const a=clock*3+k*1.3,r=4+3*Math.sin(a);g.fillStyle=`rgba(${f.col},.6)`;g.beginPath();g.arc(p[0]+7*Math.cos(k*1.26),p[1]+3+5*Math.sin(k*1.26+clock),r*.5,0,TAU);g.fill()}}}
 for(const b of S.balls)if(b.st==='ride')drawBall(b,true);
 // Rohr der Losbude: Lichtpunkt läuft mit
 for(const b of S.balls)if(b.st==='ride'&&b.hidden&&vis(b.y)){g.globalCompositeOperation='lighter';glow(g,'green',b.x,b.y,22,.9);g.globalCompositeOperation='source-over'}
 // Funken
 g.globalCompositeOperation='lighter';
 let hs=0;for(const q of S.bumpers)hs+=q.flash>.85?1:0;heat=Math.max(0,Math.min(1,heat+hs*dt*3)-dt*.35);RP._cdt=dt;
 for(let i=spills.length-1;i>=0;i--){const q=spills[i];q.t+=dt;if(q.t>=q.d){spills.splice(i,1);continue}if(vis(q.y,q.r))glow(g,q.c,q.x,q.y,q.r,q.a*(1-q.t/q.d))}
 for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t+=dt;if(p.t>=p.d){parts.splice(i,1);continue}p.vy+=(p.g||300)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.tr){p.vx*=1-1.8*dt;p.vy*=1-1.8*dt}const a=1-p.t/p.d;g.globalAlpha=a;g.fillStyle=p.c;g.beginPath();g.arc(p.x,p.y,p.r*(.5+a),0,TAU);g.fill()}
 g.globalAlpha=1;g.globalCompositeOperation='source-over';
 for(let i=pops.length-1;i>=0;i--){const p=pops[i];p.t+=dt;if(p.t>.9){pops.splice(i,1);continue}if(p.s)label(g,p.s,p.x,p.y-20-p.t*40,{size:15,col:C.gold})}
 moodOver(g,cy,vh,dt);
 // Hinweis beim ersten Abschuss
 if(RP.tour){const y=cy+vh*.9;g.globalAlpha=.9;label(g,TH.title?TH.title.toUpperCase():'RUMMELPLATZ',188,y-18,{size:15,col:C.gold,lw:5});label(g,RP.kbd?'TASTE DRÜCKEN ZUM SPIELEN':'TIPPEN ZUM SPIELEN',188,y,{size:10,col:'#fff',lw:4});g.globalAlpha=1}
 else if(G.state==='plunge'&&!G.pull){const a=.65+.35*Math.sin(clock*5);g.globalAlpha=a;label(g,RP.kbd?'LEERTASTE HALTEN':'TIPPEN UND HALTEN',246,1020,{size:13,col:'#fff',lw:4});label(g,'KURZ = SANFT · LANG = STARK',246,1038,{size:10,col:C.gold,lw:4});g.globalAlpha=1}
 else if(G.state==='plunge'&&G.pull){g.globalAlpha=.85;label(g,RP.kbd?'PFEIL HOCH = SCHWÄCHER':'RUNTER = STÄRKER · HOCH = SCHWÄCHER',238,1024,{size:10,col:'#fff',lw:4});label(g,RP.kbd?'ESC = ABBRECHEN':'GANZ ZURÜCK = ABBRECHEN',238,1040,{size:9.5,col:C.gold,lw:4});g.globalAlpha=1}
 else if(G.state==='play'&&G.ball===1&&S.time<9&&!RP.kbd){g.globalAlpha=.8;label(g,'LINKS TIPPEN',78,1030,{size:11,col:'#fff',lw:4});label(g,'RECHTS TIPPEN',298,1030,{size:11,col:'#fff',lw:4});g.globalAlpha=1}
};
// Bausteine für die 3D-Bühne
RP.druck={get boden(){return floor},merk:(...a)=>{lastFit=a},lit,insert,label,ARROWS,RIDES,SHOTC,P,C,LB,WORD,get icon(){return A.icon||rideIcon},platte(k){RP.flach=true;K=k;const c=mk(W*k,HT*k),g=c.getContext('2d');g.scale(k,k);paintGround(g);RP.flach=false;return c}};
RP.view=()=>view;
// Vorschaubild für die Tischauswahl (unterer Tischteil)
RP.thumb=(w,h,y0=380)=>{const c=mk(w,h),g=c.getContext('2d'),sh=HT-y0;g.drawImage(ground,0,y0*K,W*K,sh*K,0,0,w,h);g.drawImage(rampL,0,y0*K,W*K,sh*K,0,0,w,h);return c};
})();
