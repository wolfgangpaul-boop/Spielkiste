// Kugelwirbel – Punktanzeige (128 × 32 Leuchtpunkte) mit Laufschrift, Bildern und Becherspiel
(()=>{
const RP=globalThis.RP,DW=128,DH=32,buf=new Uint8Array(DW*DH),PI=Math.PI,TAU=PI*2;
const FONT={"A":"ehhvhhh","B":"uhhuhhu","C":"ehggghe","D":"uhhhhhu","E":"vgguggv","F":"vgguggg","G":"ehgnhhe","H":"hhhvhhh","I":"e44444e","J":"72222ic","K":"hikokih","L":"ggggggv","M":"hrllhhh","N":"hplljhh","O":"ehhhhhe","P":"uhhuggg","Q":"ehhhlid","R":"uhhukih","S":"fgge11u","T":"v444444","U":"hhhhhhe","V":"hhhhha4","W":"hhhllrh","X":"hha4ahh","Y":"hha4444","Z":"v1248gv","0":"ehjlphe","1":"4c4444e","2":"eh1248v","3":"u11e11u","4":"26aiv22","5":"vgu11he","6":"egguhhe","7":"v124888","8":"ehhehhe","9":"ehhf11e"," ":"0000000",".":"00000cc",",":"0000c48","!":"4444404","?":"eh12404","-":"000v000","–":"000v000","+":"044v440",":":"0cc0cc0","/":"11248gg","'":"4400000","Ä":"hehhvhh","Ö":"hehhhhe","Ü":"h0hhhhe","x":"00ha4ah","*":"0level0","<":"248g842",">":"8421248"},GL={};
for(const ch in FONT)GL[ch]=[...FONT[ch]].map(c=>parseInt(c,32));
const px=(x,y,b=3)=>{x|=0;y|=0;if(x>=0&&x<DW&&y>=0&&y<DH)buf[y*DW+x]=b};
const rect=(x,y,w,h,b=3)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)px(x+i,y+j,b)};
function line(x0,y0,x1,y1,b=3){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))|0||1;for(let i=0;i<=n;i++)px(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),b)}
function circ(cx,cy,r,b=3,fill){if(fill){for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)if(x*x+y*y<=r*r+.5)px(cx+x,cy+y,b)}else{const n=Math.max(8,Math.ceil(r*7));for(let i=0;i<n;i++)px(Math.round(cx+r*Math.cos(i*TAU/n)),Math.round(cy+r*Math.sin(i*TAU/n)),b)}}
const tw=(s,sc=1)=>s.length*6*sc-sc;
function text(s,x,y,b=3,sc=1){x=Math.round(x);for(const ch of s){const g=GL[ch]||GL['?'];for(let r=0;r<7;r++){const row=g[r];for(let c=0;c<5;c++)if(row&(16>>c)){if(sc===1)px(x+c,y+r,b);else rect(x+c*sc,y+r*sc,sc,sc,b)}}x+=6*sc}}
const ctext=(s,y,b,sc=1)=>text(s,(DW-tw(s,sc))/2,y,b,sc);
function sprite(rows,x,y){for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){const c=rows[j].charCodeAt(i)-48;if(c>=0&&c<=3)px(x+i,y+j,c)}}
const KNOPF=[".333.........333.","32223.......32223","32123.......32123","32223333333332223",".333222222222333.","...32222222223...","...32022222023...","...32022222023...","...32222232223...","..3322223032233..",".3..322222223..3.",".....3222223.....","......33333......"];
const CUP=["....3333333333....","...322222222223...","...321222222223...","..32122222222223..","..32122222222223..",".3212222222222223.",".3212222222222223.","321222222222222223","322222222222222223","333333333333333333"];

// ----- kleine Bilder links neben dem Text -----
const ANIM={
 knopf(t){const bob=Math.round(Math.sin(t*6));sprite(KNOPF,7,9+bob);const a=t*5;line(15,8+bob,15,5+bob,2);line(15-3*Math.cos(a),4+bob,15+3*Math.cos(a),4+bob,3);px(15,3+bob,2)},
 karussell(t){for(let i=0;i<5;i++)line(16,3,4+i*6,9,i%2?3:2);line(3,10,29,10,3);line(16,10,16,26,2);for(let k=0;k<3;k++){const a=t*2.2+k*TAU/3,x=16+11*Math.cos(a),z=Math.sin(a),y=19+2*Math.sin(t*6+k);if(z>-.3){line(x,11,x,y-3,1);rect(x-2,y-2,5,3,z>0?3:2);px(x+3,y-3,3);px(x-2,y+1,2);px(x+2,y+1,2)}}line(4,27,28,27,3)},
 achterbahn(t){const f=x=>18-9*Math.sin((x-2)/28*PI)-(x>20?0:0);for(let x=2;x<=30;x++){const y=f(x);px(x,y,3);if(x%4===0)line(x,y+1,x,27,1)}const x=2+((t*22)%28),y=f(x);rect(x-2,y-4,5,3,3);px(x-1,y-5,2);px(x+1,y-5,2)},
 riesenrad(t){circ(16,14,11,2);for(let k=0;k<8;k++){const a=t*.9+k*TAU/8;if(k%2===0)line(16,14,16+11*Math.cos(a),14+11*Math.sin(a),1);rect(16+11*Math.cos(a)-1,14+11*Math.sin(a)-1,3,3,3)}line(16,14,9,29,2);line(16,14,23,29,2);px(16,14,3)},
 schiessbude(t){circ(16,15,10,2);circ(16,15,6,3);circ(16,15,2,3,true);if(t*4%1<.5){line(16,2,16,8,3);line(16,22,16,28,3);line(3,15,9,15,3);line(23,15,29,15,3)}},
 kugel(t){circ(16,13,9,3);circ(16,13,8,1,true);for(let k=0;k<4;k++){const a=t*3+k*1.7,r=3+2*Math.sin(t*2+k);px(16+r*Math.cos(a),13+r*Math.sin(a),3)}px(12,9,3);px(13,8,3);rect(9,23,15,2,3);rect(11,25,11,2,2)},
 lukas(t){rect(13,2,7,26,1);line(13,2,13,27,3);line(19,2,19,27,3);const h=Math.abs(Math.sin(t*3));rect(14,24-h*19,5,3,3);circ(16,2,3,h>.92?3:2,true);rect(8,28,17,2,3)},
 wasser(t){for(let x=1;x<31;x++){px(x,18+Math.round(2*Math.sin(x*.5+t*6)),3);px(x,23+Math.round(2*Math.sin(x*.5+t*6+2)),2)}const x=4+(t*18)%22;rect(x,13,8,4,3);rect(x+2,10,3,3,2);for(let k=0;k<3;k++)px(x+10+k*2,12-((t*20+k*3)%5),2)},
 lights(t){for(let i=0;i<8;i++){const on=(i+Math.floor(t*8))%3===0;circ(3+i*3.6,6+3*Math.sin(i/7*PI),1,on?3:1,true)}sprite(KNOPF,7,14)},
 feuer(){}
};
if(RP.TH&&RP.TH.anim){const api={px,rect,line,circ,sprite,text,KNOPF,PI,TAU};for(const k in RP.TH.anim){const f=RP.TH.anim[k];ANIM[k]=t=>f(t,api)}}
const bursts=[];
function fireworks(t,dt){if(Math.random()<dt*5)bursts.push({x:8+Math.random()*112,y:4+Math.random()*18,t:0,n:8+(Math.random()*5|0)});
 for(let i=bursts.length-1;i>=0;i--){const b=bursts[i];b.t+=dt;if(b.t>.9){bursts.splice(i,1);continue}const r=b.t*16,br=b.t<.5?3:b.t<.7?2:1;for(let k=0;k<b.n;k++){const a=k*TAU/b.n;px(b.x+r*Math.cos(a),b.y+r*Math.sin(a)+b.t*b.t*6,br);if(b.t>.2)px(b.x+r*.6*Math.cos(a),b.y+r*.6*Math.sin(a)+b.t*b.t*6,1)}}}

// ----- Meldungen -----
let cur=null,queue=[],clock=0;
// lange Meldungen groß auf zwei Zeilen verteilen, wenn beide passen
const gross2=(t,w)=>{const q=t.split(' ');for(let i=1;i<q.length;i++){const a=[q.slice(0,i).join(' '),q.slice(i).join(' ')];if(a.every(z=>tw(z,2)<=w))return a}return null};
RP.say=(t,o={})=>{if(o.dur===0){cur=null;queue=[];return}if(cur&&!cur.big&&!o.big&&cur.t.split(' ')[0]===t.split(' ')[0]&&cur.age>.16){cur.t=t;cur.dur=cur.age+(o.dur||2);return}const m={t,dur:o.dur||2,big:!!o.big,anim:o.anim||null,age:0};
 if(cur&&cur.age<.5&&!m.big&&queue.length<2)queue.push(m);else{cur=m;queue=[]}};
function fit(s,maxW){ // in höchstens zwei Zeilen umbrechen
 if(tw(s)<=maxW)return[s];const w=s.split(' ');let best=null;for(let i=1;i<w.length;i++){const a=w.slice(0,i).join(' '),b=w.slice(i).join(' '),m=Math.max(tw(a),tw(b));if(!best||m<best.m)best={m,l:[a,b]}}return best?best.l:[s]}
function drawMsg(m,dt){const G=RP.G,slide=Math.max(0,1-m.age/.16),oy=Math.round(-slide*slide*32);
 if(m.anim==='feuer')fireworks(clock,dt);
 let hasPic=m.anim&&m.anim!=='feuer'&&!!ANIM[m.anim];if(hasPic&&!(m.big&&tw(m.t,2)<=92)&&Math.max(...fit(m.t,92).map(s=>tw(s)))>92)hasPic=false;const x0=hasPic?34:0,w=DW-x0-2;
 if(hasPic&&oy===0)ANIM[m.anim](m.age);
 const zwei=m.big&&tw(m.t,2)>w&&gross2(m.t,w);if(zwei){const c=m.age%.5<.38?3:2;zwei.forEach((t,i)=>text(t,x0+(w-tw(t,2))/2+1,1+i*16,c,2))}else if(m.big&&tw(m.t,2)<=w){const blink=m.age%.5<.38;text(m.t,x0+(w-tw(m.t,2))/2+1,9+oy,blink?3:2,2)}
 else{const l=fit(m.t,w);if(l.length===1&&tw(l[0])>w){const off=Math.max(0,m.age-.4)*46;text(l[0],x0+w-off<x0?x0-(off-w)%(tw(l[0])+20)+20:x0+4-Math.min(off,tw(l[0])-w+8),12+oy,3)}
  else l.forEach((s,i)=>text(s,x0+(w-tw(s))/2+1,(l.length===1?12:7+i*10)+oy,3))}}
function drawStatus(){const G=RP.G,S=RP.S,M=RP.MODES;
 text('KUGEL '+(RP.BALLS>9?G.ball:Math.min(RP.BALLS,G.ball)),1,1,2);const r=G.mult>1?'BONUS x'+G.mult:G.extra?'EXTRA':'';text(r,DW-tw(r)-1,1,2);
 const sc=RP.fmt(G.score);ctext(sc,10,3,tw(sc,2)<=DW-2?2:1);
 let h;if(G.gast)h=G.gast;else if(G.mode){const m=M[G.mode.i];h=m.name+' '+G.mode.n+'/'+G.mode.need+(RP.RU.noTimer?'':'  '+Math.ceil(G.mode.t)+'S')}
 else if(G.sup)h=RP.TX.sSup;else if(G.mb)h='JACKPOT: RAMPEN';else if(G.state==='plunge')h=clock%2<1?'HALTEN UND LOSLASSEN':'LINKS RECHTS: ZIEL';
 else if(RP.S.balls.some(b=>b.ob)){const n=G.ob.an.filter(Boolean).length;h=G.ob.luk?RP.TX.luk:RP.RU.held?RP.TX.held+G.weckN+'/'+RP.heldSoll():n===4?RP.TX.glocke:RP.TX.luke+n+'/4'}else if(G.lose)h=RP.TX.sBooth;else if(G.lock)h=RP.TX.sLock;
 else if(G.zelt)h=G.done.every(Boolean)?RP.TX.sFinale:RP.TX.sHole+M[nextMode()].name;else h='';
 if(G.mode&&!G.gast&&!RP.RU.noTimer&&G.mode.t<10&&clock%.5<.25)return;ctext(h,25,2)}
function nextMode(){const G=RP.G;let i=(G.lastMode+1)%4;for(let k=0;k<4&&G.done[i];k++)i=(i+1)%4;return i}
function drawCup(){const c=RP.G.cup,sl=RP.cupSlots(),X=[22,64,106];
 const cx=p=>X[0]+(X[2]-X[0])*p/2;
 for(let i=0;i<3;i++){const p=sl[i],frac=c.sw&&c.sw.ab.includes(i)?c.sw.p:0,arc=c.sw&&c.sw.ab.includes(i)?Math.sin(frac*PI)*(c.sw.ab[0]===i?-5:5):0;
  let lift=0;const slot=c.pos.indexOf(c.ball);
  if(c.ph==='show'&&i===slot)lift=Math.min(8,c.t*14);if(c.ph==='show2'&&(i===slot||i===c.pick))lift=Math.min(8,(1.9-c.t)*20);
  if((c.ph==='show'||c.ph==='show2')&&i===slot){circ(cx(p),17,3,3,true);px(cx(p)-1,16,1)}
  sprite(CUP,Math.round(cx(p))-9,Math.round(10-lift+arc))}
 if(c.ph==='show')ctext('WO IST DIE KUGEL?',24,2);else if(c.ph==='mix')ctext('PASS AUF ...',24,1);
 else if(c.ph==='pick'){if(clock%.8<.6){text('LINKS',8,24,3);text('BEIDE',50,24,3);text('RECHTS',88,24,3)}ctext(RP.TX.cup,0,1)}
 else{ctext(c.win?'RICHTIG! '+RP.fmt(c.prize):'SCHADE! TROSTPREIS',24,3)}}
function drawBonus(){const b=RP.G.bonus,n=b.items.length,step=b.dur/(n+2.2),i=Math.floor(b.t/step);
 if(RP.G.tilt){ctext('TILT',9,3,2);return}
 if(i<n){ctext(b.items[i][0],4,2);ctext(RP.fmt(b.items[i][1]),15,3,2)}
 else{ctext('BONUS'+(b.mult>1?' x'+b.mult:''),3,2);const k=Math.min(1,(b.t-step*n)/(step*.9));ctext(RP.fmt(Math.round(b.sum*k/10)*10),14,3,2)}}
RP.dmdFrame=dt=>{clock+=dt;buf.fill(0);const G=RP.G;
 if(cur){cur.age+=dt;if(cur.age>=cur.dur)cur=queue.shift()||null}
 if(G.cup)drawCup();else if(G.bonus)drawBonus();else if(G.state==='over'){ctext('SPIEL VORBEI',3,2);ctext(RP.fmt(G.score),13,3,2)}
 else if(cur)drawMsg(cur,dt);else drawStatus();
 return buf};
RP.DW=DW;RP.DH=DH;
})();
