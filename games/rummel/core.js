// Kugelwirbel – Physik und Tischgeometrie (ohne Bildschirm, läuft auch im Test ohne Browser)
(()=>{
const RP=globalThis.RP=globalThis.RP||{};
const W=400,HT=(globalThis.RP&&globalThis.RP.CFG&&globalThis.RP.CFG.HT)||1100,R=9.5,G=950*((globalThis.RP&&globalThis.RP.CFG&&globalThis.RP.CFG.g)||1)*((globalThis.RP_FREE&&globalThis.RP_FREE.g)||1),VMAX=2600,SUB=8,DT=1/(120*SUB),PI=Math.PI,TAU=PI*2;
const hyp=Math.hypot,clamp=(v,a,b)=>v<a?a:v>b?b:v;
const GS=Math.sqrt(G/950);RP.GS=GS; // bei anderer Schwerkraft laufen feste Stöße im gleichen Bogen
RP.W=W;RP.HT=HT;RP.R=R;RP.G=G;RP.TICK=1/120;

// ---------- Bauteile ----------
const segs=[],walls=[],grid=[];const BAND=64;
function seg(ax,ay,bx,by,o={}){const s={ax,ay,bx,by,r:o.r??3,e:o.e??.38,tag:o.tag||null,on:true,pass:o.pass||null,kick:o.kick||0,i:o.i??0};segs.push(s);return s}
function wall(pts,o={}){const list=[];for(let i=0;i<pts.length-1;i++)list.push(seg(pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1],o));walls.push({pts,style:o.style||'wood',r:o.r??3,segs:list});return list}
const arc=(cx,cy,r,a0,a1,n=24)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return[cx+r*Math.cos(a),cy+r*Math.sin(a)]});
function index(){grid.length=0;for(let i=0;i<=Math.ceil(HT/BAND)+1;i++)grid.push([]);
 for(const s of segs){const y0=Math.min(s.ay,s.by)-s.r-R-4,y1=Math.max(s.ay,s.by)+s.r+R+4;for(let k=Math.max(0,Math.floor(y0/BAND));k<=Math.min(grid.length-1,Math.max(0,Math.floor(y1/BAND)));k++)grid[k].push(s)}}
// Catmull-Rom-Glättung für Rampenwege
function smooth(p,n=8){const o=[];for(let i=0;i<p.length-1;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)];
 for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t,f=(x0,x1,x2,x3)=>.5*(2*x1+(-x0+x2)*t+(2*x0-5*x1+4*x2-x3)*t2+(-x0+3*x1-3*x2+x3)*t3);o.push([f(a[0],b[0],c[0],d[0]),f(a[1],b[1],c[1],d[1])])}}o.push(p[p.length-1]);return o}
function mkPath(raw,n){const pts=smooth(raw,n),cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+hyp(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));return{pts,cum,len:cum[cum.length-1]}}
function at(path,s){const c=path.cum;s=clamp(s,0,path.len);let lo=0,hi=c.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(c[m]<=s)lo=m;else hi=m}
 const t=(s-c[lo])/((c[hi]-c[lo])||1),a=path.pts[lo],b=path.pts[hi];return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,b[0]-a[0],b[1]-a[1]]}
// Bahn mit echter Höhe: Punkte [x,y,Höhe], Länge im Raum gemessen, damit die Kugel auch senkrecht fallen kann
function mkPath3(raw,n=10){const P=[],m=raw.length;for(let i=0;i<m-1;i++){const a=raw[Math.max(0,i-1)],b=raw[i],c=raw[i+1],d=raw[Math.min(m-1,i+2)];for(let j=0;j<n;j++){const t=j/n;P.push([0,1,2].map(k=>{const v0=(c[k]-a[k])*.4,v1=(d[k]-b[k])*.4;return(2*t**3-3*t*t+1)*b[k]+(t**3-2*t*t+t)*v0+(3*t*t-2*t**3)*c[k]+(t**3-t*t)*v1}))}}P.push(raw[m-1].slice());
 const cum=[0];for(let i=1;i<P.length;i++)cum.push(cum[i-1]+Math.max(.01,Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1],P[i][2]-P[i-1][2])));return{pts:P,cum,len:cum[cum.length-1],z:true}}
RP.mkPath3=mkPath3;RP.hoehe=(p,s)=>{const c=p.cum;s=clamp(s,0,p.len);let i=1;while(i<c.length-1&&c[i]<s)i++;const t=(s-c[i-1])/(c[i]-c[i-1]);return p.pts[i-1][2]+(p.pts[i][2]-p.pts[i-1][2])*t};
RP.at=at;RP.mkPath=mkPath;RP.arc=arc;

// ---------- Tisch ----------
// Alle Tische teilen Rahmen, Flipperfeld und die sechs Schüsse. Die Tischdatei (RP.CFG) bestimmt, was oben steht,
// auf welcher Seite kleiner Flipper und Auftragsloch liegen (mir = gespiegelt), Tempo und Schwierigkeit.
const CFG=RP.CFG=RP.CFG||{},mir=!!CFG.mir,T=RP.T={mir,y0:CFG.y0||0}; // y0: Oberkante des Tisches, kleiner als 0, wenn oben Platz angebaut ist

const MX=x=>376-x,X=x=>mir?376-x:x,PS=a=>a.map(p=>[X(p[0]),p[1]]);RP.X=X;
const lerp=(a,b,ts)=>ts.map(t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);
const sNear=(P,x,y)=>{let best=0,bd=1e9;P.pts.forEach((q,i)=>{const d=hyp(q[0]-x,q[1]-y);if(d<bd){bd=d;best=P.cum[i]}});return best};RP.sNear=sNear;
// Tische mit eigenem Aufbau (CFG.bau) stellen alles selbst auf, die übrigen teilen den folgenden
if(CFG.bau)CFG.bau({T,seg,wall,arc,mkPath,smooth,sNear,HT,R,MX});else{
// Außenwände
wall([[10,HT+40],[10,690]],{style:'wood'});
// Bauchwände des unteren Feldes: auf einer Seite Ziele und das Auftragsloch, auf der anderen die Schlagfläche
{const l=wall(lerp([X(10),690],[X(50),526],[0,.04,.17,.2,.33,.4,.6,.67,.8,.83,.96,1]),{style:'wood'});l[5].e=.15;
 T.shoot=[1,3,7,9].map((k,i)=>{const q=l[k];q.tag='shoot';q.i=i;q.e=.5;return{x:(q.ax+q.bx)/2,y:(q.ay+q.by)/2,i,s:q}})}
{const l=wall(lerp([X(366),690],[X(326),526],[0,.38,.7,1]),{style:'wood'}),q=l[1];q.tag='lukas';q.e=.55;
 T.lukas={ax:q.ax,ay:q.ay,bx:q.bx,by:q.by,tx:X(357),ty0:618,ty1:496}}
wall([[50,526],[28,485],[14,440],[10,390],[10,205]],{style:'wood'});
wall(arc(203,205,193,PI,TAU,40),{style:'wood',e:.2});
wall([[396,205],[396,HT+40]],{style:'wood'});
wall([[367,205],[367,HT+40]],{style:'wood',r:2.5});
wall([[367,390],[363,440],[349,485],[326,526]],{style:'wood'});
seg(369,1060,396,1060,{e:.1});
T.plungeGate=seg(367,205,393,158,{r:2,e:.25,pass:[-.3,-.95],tag:'pgate'});
// Innenwände der Umlaufbahn
wall([[87,518],[66,475],[52,430],[48,400],[48,205],...arc(188,205,140,PI,PI+1.13,10).slice(1)],{style:'rail'});
wall([[289,518],[310,475],[324,430],[328,400],[328,205],...arc(188,205,140,TAU,TAU-1.13,10).slice(1)],{style:'rail'});
// Bahnen oben
// Einlauf oben: je Tisch eigene Schienen, Pfosten und Lichter (CFG.top); ohne Angabe drei gerade Bahnen
const TOP=CFG.top||{rails:[[[128,78],[128,150]],[[168,96],[168,150]],[[208,96],[208,150]],[[248,78],[248,150]]],lanes:[[148,124],[188,124],[228,124]]};
T.topPosts=[];(TOP.rails||[]).forEach(p=>{const q=PS(p);wall(q,{style:TOP.style||'rail',r:4});T.topPosts.push(q[0],q[q.length-1])});
// freie Pfosten und zusätzliche Wände im oberen Feld (CFG.pins, CFG.walls)
T.pins=[...(TOP.pins||[]),...(CFG.pins||[])].map(p=>({x:X(p[0]),y:p[1],r:p[2]||6}));T.pins.forEach(p=>seg(p.x,p.y,p.x,p.y,{r:p.r,e:.55}));
T.extra=(CFG.walls||[]).map(w=>{const q=PS(w.pts);wall(q,{style:w.style||'wood',r:w.r??3,e:w.e??.38,kick:w.kick||0,tag:w.tag||null});return{pts:q,style:w.style||'wood',kick:w.kick||0}});
T.loopGate=seg(190,14,190,70,{r:2,e:.12,pass:[1,0],tag:'lgate'});
T.lanes=TOP.lanes.map((p,i)=>({x:X(p[0]),y:p[1],r:p[2]||13,i})).sort((a,b)=>a.x-b.x).map((l,i)=>({...l,i}));
// Oberes Feld: Bumper und das Sonderteil (Ring aus Zielen). Der Boden führt zur Gasse in der Mitte.
// Bumper: mode 'orbit' (kreisen um x,y) oder Liste pts [x,y,ax,ay,sp,ph] (schwingen um ihren Platz)
T.bumpC=Object.assign({x:106,y:288,r:34,w:.45,a:0,br:15,mode:'orbit'},CFG.bump||{});T.bumpC.x=X(T.bumpC.x);
// Ring: mode 'spin' (n Ziele kreisen) oder Liste pts wie bei den Bumpern
T.wheel=Object.assign({x:230,y:286,r:54,gr:10,n:8,w:.35,a:0,mode:'spin'},CFG.ring||{});T.wheel.x=X(T.wheel.x);
wall(PS([[48,344],[128,358]]),{style:'wood',e:.3});
wall(PS([[128,358],[128,444],[127,512]]),{style:'wood'});
wall(PS([[128,358],[212,392],[212,448]]),{style:'booth',e:.3});
wall(PS([[328,350],[248,412],[250,512]]),{style:'wood',e:.3});
wall(PS([[70,482],[128,468]]),{style:'wood',e:.2});wall(PS([[250,468],[306,482]]),{style:'wood',e:.2});
T.drops=[0,1,2,3,4].map(i=>{const x=131.5+15.7*(mir?4-i:i);return{x:X(x+7.2),y:448,i,up:true,s:seg(X(x),448,X(x+14.4),448,{r:3,e:.45,tag:'drop',i})}});
// Unteres Feld
const guideL=[[41,862],[41,949.4],[106,978.5]],slingL=[[80,838],[123,938],[120,948],[79,920],[79,842]];
wall(guideL,{style:'rail'});wall(guideL.map(p=>[MX(p[0]),p[1]]),{style:'rail'});
wall(slingL.slice(1),{style:'sling',e:.3});wall(slingL.slice(1).map(p=>[MX(p[0]),p[1]]),{style:'sling',e:.3});
T.slings=[seg(82,842,123,937,{r:3,e:.3,kick:780,tag:'sling',i:0}),seg(MX(123),937,MX(82),842,{r:3,e:.3,kick:780,tag:'sling',i:1})];
T.posts=[[13,800,7],[363,800,7]];{const q=T.posts[1];q[0]=354;q[1]=806;q[2]=9}T.posts.forEach(q=>seg(q[0],q[1],q[0],q[1],{r:q[2],e:.65,pass:[0,-1]}));// Gummipfosten über den Auslaufbahnen: nur von oben hart, damit der Kanonenschuss nach oben frei durchkommt
T.slingPoly=[slingL,slingL.map(p=>[MX(p[0]),p[1]])];
T.flips=[
 {px:114,py:988,len:62,rest:.42,up:-.62,r0:8.5,r1:5.5,side:0},
 {px:262,py:988,len:62,rest:PI-.42,up:PI+.62,r0:8.5,r1:5.5,side:1},
 // kleiner dritter Flipper an der Bauchwand: schießt quer aufs Auftragsloch gegenüber
 mir?{px:23,py:640,len:46,rest:.7,up:-.25,r0:7,r1:5,side:0,mini:true,roll:7}:{px:353,py:640,len:46,rest:PI-.7,up:PI+.25,r0:7,r1:5,side:1,mini:true,roll:7}];
// oberer Flipper: liegt auf der Schräge am Fuß des oberen Feldes (fester Zulauf von dort), schießt auf das Loch im Mittelaufbau
if('upFlip'in CFG?CFG.upFlip:!Object.keys(CFG).length)T.flips.push(mir?{px:X(324),py:350,len:50,rest:.48,up:-.27,r0:7,r1:5,side:0,mini:true,upper:true,roll:9}:{px:324,py:350,len:50,rest:PI-.48,up:PI+.27,r0:7,r1:5,side:1,mini:true,upper:true,roll:9});
for(const f of T.flips){f.a=f.rest;f.w=0;f.down=false;f.pa=f.a}
// Fänger: Auftragsloch (in der Bauchwand), Bude hinter den Fallzielen, Nabe im Sonderteil
const hub=Object.assign({x:230,y:286,r:12,vmax:900},CFG.hub||{});hub.x=X(hub.x);
T.scoops=[{id:'zelt',x:X(42),y:610,r:16,need:b=>mir?b.vx>160:b.vx<-160},{id:'lose',x:X(170),y:414,r:15},{id:'hub',...hub}];
}
// Rampen und Rohre
const sg=mir?-1:1;
if(!CFG.bau){T.ramps={
 A:{id:'A',mx:X(107),my:514,hw:18,dx:-.22*sg,dy:-.975,vmin:560,exit:[X(60),864,0,240],
  path:mkPath(PS(CFG.pathA||[[107,514],[101,480],[100,450],[110,428],[112,408],[100,392],[82,392],[72,408],[80,424],[98,424],[110,406],[106,384],[94,368],[76,362],[62,372],[56,392],[54,420],[42,490],[30,590],[38,700],[56,800],[60,864]])),
  alt:mkPath(PS([[76,362],[58,378],[46,430],[32,520],[34,585],[42,610]]),8)},
 B:{id:'B',mx:X(269),my:514,hw:18,dx:.22*sg,dy:-.975,vmin:520,exit:[X(313),538,10*sg,110],
  path:mkPath(PS(CFG.pathB||[[269,514],[278,476],[288,442],[300,418],[320,404],[342,410],[354,436],[350,466],[338,496],[322,522],[313,536]]))}};
{const a=CFG.crestA||[94,368],d=CFG.divA||[76,362],c=CFG.crestB||[342,410];
 T.ramps.A.crest=sNear(T.ramps.A.path,X(a[0]),a[1]);T.ramps.A.divAt=sNear(T.ramps.A.path,X(d[0]),d[1]);T.ramps.B.crest=sNear(T.ramps.B.path,X(c[0]),c[1])}
T.toTop=mkPath(PS([[42,610],[28,560],[30,440],[30,330],[30,240],[60,150],[120,70],[176,60],CFG.topEnd||[188,82]]),8);
T.lift=mkPath(PS(CFG.lift||[[170,414],[166,380],[150,300],[146,200],[148,130],[148,100]]),8);
T.sensors=[{id:'spin',x:29,y:330,r:16},{id:'orbL',x:29,y:250,r:17},{id:'orbR',x:347,y:250,r:17},
 {id:'inL',x:60,y:906,r:13},{id:'inR',x:316,y:906,r:13},{id:'outL',x:26,y:930,r:12},{id:'outR',x:351,y:930,r:12},{id:'gap',x:X(230),y:430,r:16},
 ...T.lanes.map(l=>({id:'lane',i:l.i,x:l.x,y:l.y,r:l.r}))];}
T.magnet=T.magnet||{x:188,y:662,r:30};
T.plunger={x:381.5,y:HT-60};
T.walls=walls;T.segs=segs;index();

// ---------- Zustand ----------
const S=RP.S={balls:[],bumpers:[],gondolas:[],time:0,tilt:false,nudge:{x:0,y:0}};
{const c=T.bumpC,w=T.wheel;
 if(c.mode==='orbit')for(let k=0;k<3;k++)S.bumpers.push({x:0,y:0,r:c.br,k,flash:0});
 else c.pts.forEach((p,k)=>S.bumpers.push({x:X(p[0]),y:p[1],x0:X(p[0]),y0:p[1],ax:(p[2]||0)*sg,ay:p[3]||0,sp:p[4]||0,ph:p[5]||0,r:p[6]||c.br,cx:(p[7]||0)*sg,cy:p[8]||0,k,flash:0}));
 if(w.mode==='spin')for(let k=0;k<w.n;k++)S.gondolas.push({x:0,y:0,r:w.gr,k,lit:false,flash:0});
 else w.pts.forEach((p,k)=>S.gondolas.push({x:X(p[0]),y:p[1],x0:X(p[0]),y0:p[1],ax:(p[2]||0)*sg,ay:p[3]||0,sp:p[4]||0,ph:p[5]||0,r:p[6]||w.gr,cx:(p[7]||0)*sg,cy:p[8]||0,k,lit:false,flash:0}))}
const osc=(q,t)=>{if(q.sp){const s=Math.sin(t*q.sp+q.ph),c=Math.cos(t*q.sp+q.ph);q.x=q.x0+q.ax*s+q.cx*c;q.y=q.y0+q.ay*s+q.cy*c}};
function place(){const c=T.bumpC,w=T.wheel,t=S.time;
 if(c.mode==='orbit')S.bumpers.forEach(b=>{const a=c.a+b.k*TAU/3;b.x=c.x+c.r*Math.cos(a);b.y=c.y+c.r*Math.sin(a)});else for(const b of S.bumpers)osc(b,t);
 if(w.mode==='spin')S.gondolas.forEach(g=>{const a=w.a+g.k*TAU/w.n;g.x=w.x+w.r*Math.cos(a);g.y=w.y+w.r*Math.sin(a)});else for(const g of S.gondolas)osc(g,t)}
place();
const listen=[];const emit=(...a)=>{for(const f of listen)f(...a)};RP.onEvent=f=>listen.push(f);
RP.newBall=(o={})=>{const b={x:T.plunger.x,y:T.plunger.y,vx:0,vy:0,px:0,py:0,st:'plunger',z:0,in:{},age:0,still:0,...o};b.px=b.x;b.py=b.y;S.balls.push(b);return b};
RP.launch=(b,p)=>{if(b.st!=='plunger')return;b.st='free';b.vy=-((CFG.schuss||1450)+720*clamp(p,0,1))*GS;b.vx=0;b.age=0;emit('launch',b,p)};
RP.hold=(b,x,y)=>{b.st='held';b.x=x;b.y=y;b.vx=b.vy=0};
RP.release=(b,vx,vy)=>{b.st='free';b.vx=vx*GS;b.vy=vy*GS;b.z=0;b.cool=.25};
RP.ride=(b,path,o={})=>{b.st='ride';b.path=path;b.s=0;b.rv=o.v||600;b.ramp=o.ramp||null;b.hidden=!!o.hidden;b.done=o.done||null;b.alt=false};

function bounce(b,nx,ny,pen,e,sx,sy){b.x+=nx*pen;b.y+=ny*pen;const rx=b.vx-sx,ry=b.vy-sy,vn=rx*nx+ry*ny;if(vn>=0)return 0;
 const j=-(1+(vn>-70?0:e))*vn;b.vx+=j*nx;b.vy+=j*ny;
 const tx=-ny,ty=nx,vt=(b.vx-sx)*tx+(b.vy-sy)*ty,f=Math.min(.03*j,Math.abs(vt))*(vt>0?-1:1);b.vx+=f*tx;b.vy+=f*ty;return-vn}
function hitSeg(b,s){const dx=s.bx-s.ax,dy=s.by-s.ay,l2=dx*dx+dy*dy;let t=l2?((b.x-s.ax)*dx+(b.y-s.ay)*dy)/l2:0;t=t<0?0:t>1?1:t;
 const cx=s.ax+dx*t,cy=s.ay+dy*t,ex=b.x-cx,ey=b.y-cy,d2=ex*ex+ey*ey,rr=R+s.r;if(d2>=rr*rr)return;
 if(s.pass&&b.vx*s.pass[0]+b.vy*s.pass[1]>0)return;
 const d=Math.sqrt(d2)||1e-6,nx=ex/d,ny=ey/d,imp=bounce(b,nx,ny,rr-d,s.e,0,0);
 if(s.kick&&imp>110&&(s.tag==='roof'?ny<-.5:t>.12&&t<.88)){b.vx+=nx*s.kick;b.vy+=ny*s.kick;emit(s.tag||'sling',b,s.i)}
 else if(s.tag&&imp>70)emit(s.tag,b,s.i,imp);else if(imp>140)emit('wall',b,imp)}
function hitCircle(b,c,e,kick,tag){const ex=b.x-c.x,ey=b.y-c.y,d2=ex*ex+ey*ey,rr=R+c.r;if(d2>=rr*rr)return;const d=Math.sqrt(d2)||1e-6,nx=ex/d,ny=ey/d;
 const imp=bounce(b,nx,ny,rr-d,e,0,0);if(kick&&imp>40){const vn=b.vx*nx+b.vy*ny;if(vn<kick){b.vx+=nx*(kick-vn);b.vy+=ny*(kick-vn)}emit(tag,b,c.k,imp)}else if(!kick&&imp>60)emit(tag,b,c.k,imp)}
function hitFlip(b,f){const dx=Math.cos(f.a),dy=Math.sin(f.a);let t=((b.x-f.px)*dx+(b.y-f.py)*dy)/f.len;t=t<0?0:t>1?1:t;
 const cx=f.px+dx*f.len*t,cy=f.py+dy*f.len*t,ex=b.x-cx,ey=b.y-cy,d2=ex*ex+ey*ey,rr=R+f.r0+(f.r1-f.r0)*t;if(d2>=rr*rr)return;
 const d=Math.sqrt(d2)||1e-6,nx=ex/d,ny=ey/d,sx=-f.w*(cy-f.py),sy=f.w*(cx-f.px);
 const imp=bounce(b,nx,ny,rr-d,f.w?FP.eMove:FP.eRest,sx,sy);
 // Rollwiderstand, damit eine gehaltene Kugel zur Ruhe kommt
 // Genau über dem Drehpunkt eines oberen Flippers darf sie nicht liegen bleiben, von dort käme sie nicht mehr weg
 if(f.oben&&t<.12)b.vx+=Math.sign(dx)*260*DT;else if(!f.w){const tx=-ny,ty=nx,vt=b.vx*tx+b.vy*ty,k=1-(f.roll||FP.roll)*DT;b.vx-=vt*tx*(1-k);b.vy-=vt*ty*(1-k)}
 // Eine liegende Kugel wird in vielen kleinen Stößen angeschoben: Auch dann gilt der Schuss als gezielt
 if(f.w&&!f.mini&&!b.aim&&b.vy<-600)b.aim=1;
 b.onFlip=f;if(imp>260){b.aim=f.upper?3:f.mini?2:1;if(f.upper&&b.aim===3)b.ft=t;emit('flipHit',b,f.side,imp)}}
// Zielhilfe: Wer fast richtig zielt, trifft. Dreht die Flugrichtung ein Stück zur nächsten Schussmitte.
const RY=T.ramps.A.my,AIMS=T.aims||[[68,520],[X(107),514],[X(230),446],[X(269),514],[308,520]];
// Zwischenebene (T.oben): eigene Wände, Ziele und kleine Flipper über dem Tisch. Wer dort durchfällt, landet wieder auf dem Tisch
// O.step ersetzt die Flipper-Physik, wenn eine Ebene ihr eigenes Spiel hat (Feuerkessel, Hängebrücke, Trapez)
// Von der Ebene herunter: auf einer freien Bahn (Punkte mit Höhe), unten rollt die Kugel mit vx, vy weiter
RP.obenAus=(b,weg,vx=0,vy=60)=>{const h=T.oben.h+(b.oh||0)-1;b.ob=false;b.oh=0;RP.ride(b,mkPath3([[b.x,b.y,h],...weg]),{v:130,done:q=>{q.fall=false;const r=T.ramps[T.oben.gleis];if(r){q.st='ride';q.path=r.path;q.ramp=r;q.s=r.crest;q.rv=330;q.heim=true;return}q.cool=.1;q.vx=vx;q.vy=vy}});b.fall=true;emit('obenAus',b)};
// Neu gedrückte Tasten: links -1, rechts 1, sonst 0
const tast=[false,false];function druck(){let r=0;for(const i of[0,1]){const d=T.flips[i].down;if(d&&!tast[i])r=i?1:-1;tast[i]=d}return r}
function freeOben(b){const O=T.oben;if(O.step){O.step(b,DT,{emit,tipp:druck(),links:T.flips[0].down,rechts:T.flips[1].down});return}b.vy+=G*O.g*DT;b.vx+=S.nudge.x*DT;b.vy+=S.nudge.y*DT;const sp=hyp(b.vx,b.vy);if(sp>O.vmax){b.vx*=O.vmax/sp;b.vy*=O.vmax/sp}b.x+=b.vx*DT;b.y+=b.vy*DT;
 for(const s of O.segs)hitSeg(b,s);for(const c of O.kreise)if(c.on)hitCircle(b,c,c.e,c.kick||0,c.tag);for(const f of O.flips)hitFlip(b,f);if(b.aim&&!b.onFlip)assistOben(b);
 const l=O.loch;if(l&&l.on&&!b.cool&&(b.x-l.x)**2+(b.y-l.y)**2<l.r*l.r){RP.hold(b,l.x,l.y);emit('obenLoch',b);return}
 if(b.y>O.aus&&O.weg)return RP.obenAus(b,O.weg,30,60);
 if(b.y>O.aus){b.ob=false;b.cool=.1;b.y=O.aus;b.x=clamp(b.x,O.ausX[0],O.ausX[1]);b.vx*=.3;b.vy=Math.min(b.vy,120);emit('obenAus',b)}}
// Der kleine Flipper zielt aufs Zelt: Wer ungefähr richtig liegt, trifft (mit Vorhalt für die Fallkurve)
function assistMini(b){if((b.x-188)*sg<104||b.y>720)b.aim=0;const sp=hyp(b.vx,b.vy);if(sp<500||b.vx*sg>-200)return;const z=T.scoops[0],d=hyp(z.x-b.x,z.y-b.y),drop=.5*G*(d/sp)*(d/sp);
 const a=Math.atan2(b.vy,b.vx),ta=Math.atan2(z.y-drop-b.y,z.x-b.x);let df=ta-a;while(df>PI)df-=TAU;while(df<-PI)df+=TAU;
 if(Math.abs(df)<FP.miniAim){b.vx=sp*Math.cos(ta);b.vy=sp*Math.sin(ta)}}
// Der obere Flipper zielt auf das Loch im Mittelaufbau: Wer ungefähr richtig liegt, trifft
function assistUp(b){const f=T.flips[3];if(hyp(b.x-f.px,b.y-f.py)>78||b.y>425)b.aim=0;let sp=hyp(b.vx,b.vy);if(sp<300||b.vy>0)return;sp=Math.min(sp,840);
 const z=T.scoops[2],d=hyp(z.x-b.x,z.y-b.y),drop=.5*G*(d/sp)*(d/sp),a=Math.atan2(b.vy,b.vx);
 // Treffer in der Flippermitte zielt genau, zum Rand hin streut der Schuss
 const ta=Math.atan2(z.y-drop-b.y,z.x-b.x)+((b.ft||.5)-.55)*.8*sg;let df=ta-a;while(df>PI)df-=TAU;while(df<-PI)df+=TAU;
 if(Math.abs(df)<FP.upAim){b.vx=sp*Math.cos(ta);b.vy=sp*Math.sin(ta)}}
// Oben helfen die kleinen Flipper zum nächsten sinnvollen Ziel: dunkle Laterne, dann Glocke, dann Luke
function assistOben(b){b.aim=0;const sp=hyp(b.vx,b.vy);if(sp<220||b.vy>0||!RP.obenZiele)return;const a=Math.atan2(b.vx,-b.vy);let best=.3,ta=a;
 for(const q of RP.obenZiele()){const d=hyp(q[0]-b.x,q[1]-b.y),t=Math.atan2(q[0]-b.x,b.y-q[1]+.5*G*T.oben.g*(d/sp)*(d/sp)),w=Math.abs(t-a);if(w<best){best=w;ta=t}}
 const n=a+(ta-a)*.75;b.vx=sp*Math.sin(n);b.vy=-sp*Math.cos(n)}
function assist(b){if(b.aim===3)return assistUp(b);if(b.aim===2)return assistMini(b);b.aim=0;const sp=hyp(b.vx,b.vy);if(sp<900||b.vy>0)return;const a=Math.atan2(b.vx,-b.vy);let best=9,ta=0;
 for(const q of AIMS){const t=Math.atan2(q[0]-b.x,b.y-q[1]),d=Math.abs(t-a);if(d<best){best=d;ta=t}}
 if(best<FP.fenster){const n=a+(ta-a)*FP.assist;b.vx=sp*Math.sin(n);b.vy=-sp*Math.cos(n)}}
const FP=RP.FP={acc:620,wmax:26,wdown:14,eMove:.3,eRest:.22,roll:2,assist:.6,fenster:.075,miniAim:.95,upAim:1.8,...CFG.fp};
function moveFlips(){for(const f of T.flips){const dir=Math.sign(f.up-f.rest);
 if(f.down){if(f.a===f.up){f.w=0;continue}f.w=dir*Math.min(FP.wmax,Math.abs(f.w)*(Math.sign(f.w)===dir?1:0)+FP.acc*DT);f.a+=f.w*DT;if((f.a-f.up)*dir>=0){f.a=f.up;f.w=0}}
 else{if(f.a===f.rest){f.w=0;continue}f.w=-dir*FP.wdown;f.a+=f.w*DT;if((f.a-f.rest)*dir<=0){f.a=f.rest;f.w=0}}}}

function free(b){
 b.vy+=G*DT;b.vx+=S.nudge.x*DT;b.vy+=S.nudge.y*DT;
 const m=T.magnet;if(m.pull){const ex=m.x-b.x,ey=m.y-b.y,d=hyp(ex,ey);if(d<m.r+26&&!b.cool){const k=2600*DT;b.vx+=ex/(d+4)*k*8-b.vx*5*DT;b.vy+=ey/(d+4)*k*8-b.vy*5*DT;if(d<7&&hyp(b.vx,b.vy)<260){emit('magnet',b)}}}
 if(b.aim&&b.y<HT-170&&(b.aim>=2||!b.onFlip))assist(b);
 const sp=hyp(b.vx,b.vy);if(sp>VMAX){b.vx*=VMAX/sp;b.vy*=VMAX/sp}
 b.x+=b.vx*DT;b.y+=b.vy*DT;
 const k=clamp(Math.floor(b.y/BAND),0,grid.length-1),g=grid[k];for(let i=0;i<g.length;i++)if(g[i].on)hitSeg(b,g[i]);
 if(b.y<400){for(const c of S.bumpers)hitCircle(b,c,.4,560,'bumper');for(const c of S.gondolas)hitCircle(b,c,.45,0,'gondola')}
 if(S.extra)for(const c of S.extra)if(c.on)hitCircle(b,c,c.e,c.kick||0,c.tag); // Hauptfigur und was in der Tischmitte auftaucht
 if(T.feld)T.feld(b,DT);
 if(T.flips[3]&&!T.oben&&b.y>300&&b.y<420&&(b.x-188)*sg>60)hitFlip(b,T.flips[3]);
 if(b.y>HT-200){hitFlip(b,T.flips[0]);hitFlip(b,T.flips[1])}
 else if(T.flips[2]&&!T.oben&&b.y>570&&b.y<710&&(b.x-188)*sg>92)hitFlip(b,T.flips[2]);
 // Rampeneinfahrten
 if(b.y>RY-24&&b.y<RY+10&&b.vy<0&&!b.cool)for(const id in T.ramps){const r=T.ramps[id],ox=b.x-r.mx,oy=b.y-r.my,al=ox*r.dx+oy*r.dy,lat=Math.abs(-ox*r.dy+oy*r.dx),v=b.vx*r.dx+b.vy*r.dy;
  if(al>0&&al<26&&lat<r.hw&&v>r.vmin){b.st='ride';b.path=r.path;b.ramp=r;b.s=al;b.rv=v;b.alt=false;b.hidden=false;b.done=null;emit('rampIn',b,r.id);return}}
 for(const sc of T.scoops){if(sc.off||b.cool||sc.need&&!sc.need(b))continue;const ex=sc.x-b.x,ey=sc.y-b.y;if(ex*ex+ey*ey<sc.r*sc.r&&sp<(sc.vmax||1700)){RP.hold(b,sc.x,sc.y);emit('scoop',b,sc.id);return}}
}
function ride(b,dt){const r=b.ramp;
 if(r&&!b.alt){if(b.s<r.crest)b.rv-=640*dt;else b.rv+=(560-b.rv)*2.2*dt+60*dt;
  if(b.rv<0&&b.s<=2){b.st='free';b.x=r.mx;b.y=r.my+4;b.vx=-r.dx*120;b.vy=140;b.z=0;b.cool=.3;emit('rampFail',b,r.id);return}
  if(r.divAt&&b.s<r.divAt&&b.s+b.rv*dt>=r.divAt&&RP.divert&&RP.divert(r,b)){b.alt=true;b.hidden=!r.altEnde;b.path=r.alt;b.s=0;b.rv=Math.max(b.rv,420)}}
 else if(!r&&b.fall&&b.path.z)b.rv=Math.min(b.rv+520*dt,460);
 b.s+=b.rv*dt;const p=at(b.path,b.s);b.x=p[0];b.y=p[1];b.vx=p[2];b.vy=p[3];
 const L=b.path.len;b.z=r?clamp(Math.min(b.s/70,(b.alt?1e9:(L-b.s)/90)),0,1):0;
 if(b.s>=L){const done=b.done,rr=b.ramp,alt=b.alt;b.path=null;b.ramp=null;b.hidden=false;b.z=0;
  if(rr&&!alt){const e=rr.exit;b.st='free';b.x=e[0];b.y=e[1];b.vx=e[2]*GS;b.vy=e[3]*GS;b.cool=.2;if(b.heim){b.heim=false;emit('obenHeim',b)}else emit('rampOut',b,rr.id)}
  else if(rr&&alt&&rr.altEnde)rr.altEnde(b,emit);
  else if(rr&&alt){RP.hold(b,p[0],p[1]);emit('scoop',b,'zelt',true)}
  else{b.st='free';b.vx=0;b.vy=120;done&&done(b)}}}
function sensors(b){if(b.ob)return;for(const s of T.sensors){const k=s.id+(s.i??''),inn=(b.x-s.x)**2+(b.y-s.y)**2<s.r*s.r;if(inn&&!b.in[k]){b.in[k]=1;emit('sensor',b,s)}else if(!inn&&b.in[k])b.in[k]=0}}
function pairs(){const B=S.balls;for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const a=B[i],b=B[j];if(a.st!=='free'&&a.st!=='plunger'||b.st!=='free'&&b.st!=='plunger')continue;if(a.st==='plunger'&&b.st==='plunger'||!a.ob!==!b.ob)continue;
 const ex=b.x-a.x,ey=b.y-a.y,d2=ex*ex+ey*ey;if(d2>=4*R*R||!d2)continue;const d=Math.sqrt(d2),nx=ex/d,ny=ey/d,pen=(2*R-d)/2;
 if(a.st==='free'){a.x-=nx*pen;a.y-=ny*pen}if(b.st==='free'){b.x+=nx*pen;b.y+=ny*pen}
 const vn=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(vn<0){const j=-(1.9)*vn/2;if(a.st==='free'){a.vx-=j*nx;a.vy-=j*ny}if(b.st==='free'){b.vx+=j*nx;b.vy+=j*ny}}}}

// Ein Schritt = 1/120 s
RP.tick=()=>{const dt=RP.TICK;S.time+=dt;
 for(const f of T.flips)f.pa=f.a;
 T.bumpC.a+=T.bumpC.w*dt;T.wheel.a+=T.wheel.w*dt;place();if(T.scoops[2]&&T.scoops[2].cycle){const h=T.scoops[2];h.off=S.time%h.cycle>h.cycle*h.open}
 S.nudge.x*=.9;S.nudge.y*=.9;
 for(const b of S.balls){b.px=b.x;b.py=b.y;b.pz=b.z;b.age+=dt;if(b.cool){b.cool-=dt;if(b.cool<=0)b.cool=0}b.onFlip=null}
 for(let s=0;s<SUB;s++){moveFlips();for(const b of S.balls)if(b.st==='free')b.ob?freeOben(b):free(b);if(S.balls.length>1)pairs()}
 for(const b of S.balls){if(b.st==='ride')ride(b,dt);else if(b.st==='free'){sensors(b);
   const sp=hyp(b.vx,b.vy);b.still=sp<14&&!b.onFlip?b.still+dt:0;
   if(b.y>HT+R+4||b.x<-20||b.x>W+20||b.y<T.y0-40||isNaN(b.x)){b.st='lost';emit('drain',b)}}}
 for(let i=S.balls.length-1;i>=0;i--)if(S.balls[i].st==='lost')S.balls.splice(i,1);
};
RP.DT=DT;
})();
