// In die Tiefe – Physik und Regeln (ohne Bildschirm, läuft auch in Node)
// Die Welt ist ein Schacht im Meer. Jede Kammer ist 22 Einheiten tiefer als die vorige, x läuft von -5 bis 5, y nach oben.
// Eine Kammer lösen heißt: unten geht der Weg auf. Vorher kostet das Durchfallen eine Luftblase, danach ist es das Ziel.
(()=>{
const TF=globalThis.TF=globalThis.TF||{},PI=Math.PI,TAU=PI*2,hyp=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v;
const R=.37,G=15.5,SUB=8,TICK=1/120,DT=TICK/SUB,VMAX=34,TIEF=22;
Object.assign(TF,{R,G,TICK,TIEF});
function glatt(p,n=7){const o=[];for(let i=0;i<p.length-1;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)];for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3);o.push([f(0),f(1)])}}o.push(p[p.length-1]);return o}

// ---------- Felswände: linke Kante von unten nach oben, rechts eigene oder gespiegelt ----------
const UNTEN=[[-1.45,-4.2],[-1.7,-2.2],[-2.5,-.2],[-3.15,1.25],[-3.05,2.1],[-2.6,2.66],[-3.25,3.02],[-4.1,3.62],[-4.55,4.5]];
const OBEN=[[-3.9,15.4],[-2.6,16.5],[-1.5,17.1],[-1.4,17.7]];
const KAMMERN=[
 {id:'riff',ziel:'Öffne die drei Muscheln',links:[[-4.65,6.2],[-4.35,8],[-4.6,10],[-4.75,12.2],[-4.6,14]],rechts:[[4.6,6],[4.75,7.6],[4.3,9.4],[4.55,11.4],[4.75,13],[4.55,14.2]]},
 {id:'wrack',ziel:'Schlag die Schiffsglocke',links:[[-4.75,6],[-4.7,8],[-4.35,9.8],[-4.7,11.6],[-4.7,13.8]],rechts:[[4.7,6],[4.4,8.2],[4.7,10],[4.75,12],[4.65,14]]},
 {id:'tiefsee',ziel:'Mach die vier Laternen an',links:[[-4.6,6],[-4.75,8],[-4.6,10],[-4.75,12],[-4.7,14]],rechts:[[4.6,6],[4.75,8],[4.6,10],[4.75,12],[4.7,14]]}];
function kanten(K){const re=p=>[-p[0],p[1]];const l=glatt([...UNTEN,...K.links,...OBEN]),r=glatt([...UNTEN.map(re),...K.rechts,...OBEN.map(re)]);return[l,r]}
KAMMERN.forEach(K=>K.kanten=kanten(K));TF.KAMMERN=KAMMERN;TF.UNTEN=UNTEN;

const S=TF.S={ball:null,balls:[],k:0,t:0,luft:3,punkte:0,tiefe:0,phase:'warten',flips:[],dinge:[],perlen:[],offen:false,stufe:0,kombo:0,komboT:0,zeit:0};
const hoeren=[],ruf=(...a)=>{for(const f of hoeren)f(...a)};TF.hoer=f=>hoeren.push(f);
let segs=[];
const kreis=(o)=>Object.assign({art:'kreis',r:.6,e:.5,kick:0,an:true,puls:0,x:0,y:0},o);

// ---------- Aufbau einer Kammer (S.k zählt weiter, die drei Orte wiederholen sich und werden schwerer) ----------
function bau(k){const K=KAMMERN[k%3],st=Math.floor(k/3);S.k=k;S.stufe=st;S.ort=K;S.offen=false;S.perlen=[];S.dinge=[];S.t=0;S.anteil=0;segs=[];S.sog=0;S.gekitzelt=0;
 for(const p of K.kanten)for(let i=0;i<p.length-1;i++)segs.push({ax:p[i][0],ay:p[i][1],bx:p[i+1][0],by:p[i+1][1],r:.02,e:.34});
 S.deckel={ax:-1.5,ay:17,bx:1.5,by:17,r:.1,e:.3,zu:false}; // schließt sich, sobald die Kugel in der Kammer ist
 S.flips=[-1,1].map(s=>({s,x:s*2.56,y:2.62,l:1.95,a:0,w:0,ab:false,r0:.3,r1:.2}));S.flips.forEach(f=>f.a=ruhe(f));
 if(K.id==='riff'){
  for(const[x,y,w]of[[-3.6,9.3,-.5],[3.45,10.7,.5],[0,14.2,0]])S.dinge.push(kreis({art:'muschel',x,y,r:.82,w,e:.45,kick:3.5,auf:0,n:0,soll:2+Math.min(2,st)}));
  for(const[x,y,ax,ph]of[[-1.5,11.2,.55,0],[1.45,8.6,.6,2],[0,6.4+.5,.9,4]])S.dinge.push(kreis({art:'qualle',x,y,x0:x,y0:y,ax:ax*(1+st*.3),ay:.22,ph,sp:.8+.15*st,r:.72,kick:11,e:.4}));
 }else if(K.id==='wrack'){
  S.dinge.push(kreis({art:'glocke',x:0,y:13.2,px:0,py:16.2,l:3,a:0,w:0,r:1.02,e:.55,kick:2,n:0,soll:4+st}));
  for(let i=0;i<4;i++)S.dinge.push(kreis({art:'planke',x:-2.35+i*1.57,y:10.75+(i%2?.12:-.08),hb:.7,r:.17,e:.3,n:0,soll:1,i}));
  S.dinge.push(kreis({art:'fass',x:-2.9,y:8,x0:-2.9,y0:8,ax:.25,ay:.2,ph:0,sp:1.1,r:.8,kick:11,e:.4}),kreis({art:'fass',x:2.9,y:7.4,x0:2.9,y0:7.4,ax:.25,ay:.2,ph:2,sp:1.1,r:.8,kick:11,e:.4}));
  S.dinge.push(kreis({art:'fass',x:3.2,y:13.4,x0:3.2,y0:13.4,ax:.15,ay:.25,ph:1,sp:1,r:.66,kick:9,e:.4}),kreis({art:'fass',x:-3.2,y:13.1,x0:-3.2,y0:13.1,ax:.15,ay:.25,ph:3,sp:1,r:.66,kick:9,e:.4}));
 }else{
  S.dinge.push(kreis({art:'krake',x:0,y:12.6,x0:0,y0:12.6,ax:.35,ay:.18,ph:0,sp:.5,r:1.5,e:.55,kick:4,wach:0,n:0,soll:3+st}));
  for(const[x,y]of[[-3.55,8],[3.55,8.6],[-3.45,13.9],[3.45,13.6]])S.dinge.push(kreis({art:'laterne',x,y,r:.56,e:.55,kick:4,n:0,soll:1}));
  for(const[x,ph]of[[-1.35,0],[1.35,PI]])S.dinge.push(kreis({art:'spitze',x,y:9.1,x0:x,y0:9.1,ax:.55,ay:.45,ph,sp:1.2+.2*st,r:.42,e:.8,kick:7}));
 }
 bewege(0)}
const ruhe=f=>f.s<0?-.46:PI+.46,hoch=f=>f.s<0?.55:PI-.55;
function bewege(dt){const t=S.zeit;for(const d of S.dinge){if(d.sp){const q=Math.sin(t*d.sp+d.ph);d.x=d.x0+d.ax*q;d.y=d.y0+d.ay*Math.sin(t*d.sp*1.7+d.ph*1.3)}
  if(d.art==='glocke'){d.w+=(-9*Math.sin(d.a)-d.w*.55)*dt;d.a=cl(d.a+d.w*dt,-.75,.75);d.x=d.px+d.l*Math.sin(d.a);d.y=d.py-d.l*Math.cos(d.a)}
  if(d.puls>0)d.puls=Math.max(0,d.puls-dt*2.6);if(d.sperr>0)d.sperr-=dt}}

// ---------- Kugel ----------
TF.neu=()=>{S.zeit=0;S.punkte=0;S.luft=3;S.tiefe=0;S.kombo=0;bau(0);S.balls=[];einlass();ruf('neu')};
function einlass(){S.deckel.zu=false;S.balls=[{x:.35*(Math.random()-.5),y:18.8,vx:(Math.random()<.5?-1:1)*(1.2+Math.random()),vy:-3,spur:0}];S.phase='spiel'}
TF.weiter=()=>{if(S.luft<3)S.luft++;bau(S.k+1);einlass();ruf('kammer')}; // nach der Tauchfahrt
function treffer(p,x,y){S.kombo=S.zeit<S.komboT?S.kombo+1:1;S.komboT=S.zeit+2.2;const v=p*Math.min(8,S.kombo);S.punkte+=v;ruf('punkte',v,x,y,S.kombo)}
function stoss(b,nx,ny,tief,e,sx=0,sy=0){b.x+=nx*tief;b.y+=ny*tief;const vn=(b.vx-sx)*nx+(b.vy-sy)*ny;if(vn>=0)return 0;const j=-(1+(vn>-1.4?0:e))*vn;b.vx+=j*nx;b.vy+=j*ny;const tx=-ny,vt=(b.vx-sx)*tx+(b.vy-sy)*nx,f=Math.min(.03*j,Math.abs(vt))*(vt>0?-1:1);b.vx+=f*tx;b.vy+=f*nx;return-vn}
function anSeg(b,s,r=s.r){const dx=s.bx-s.ax,dy=s.by-s.ay,l=dx*dx+dy*dy,t=l?cl(((b.x-s.ax)*dx+(b.y-s.ay)*dy)/l,0,1):0,ex=b.x-s.ax-dx*t,ey=b.y-s.ay-dy*t,d2=ex*ex+ey*ey,q=R+r;if(d2>=q*q)return 0;const d=Math.sqrt(d2)||1e-6;return stoss(b,ex/d,ey/d,q-d,s.e)}
function anKreis(b,d){const ex=b.x-d.x,ey=b.y-d.y,d2=ex*ex+ey*ey,q=R+d.r;if(d2>=q*q)return 0;const l=Math.sqrt(d2)||1e-6,nx=ex/l,ny=ey/l,v=stoss(b,nx,ny,q-l,d.e);if(d.kick&&v>.3){const vn=b.vx*nx+b.vy*ny;if(vn<d.kick){b.vx+=nx*(d.kick-vn);b.vy+=ny*(d.kick-vn)}}return v}
function anFlip(b,f){const dx=Math.cos(f.a),dy=Math.sin(f.a),t=cl(((b.x-f.x)*dx+(b.y-f.y)*dy)/f.l,0,1),cx=f.x+dx*f.l*t,cy=f.y+dy*f.l*t,ex=b.x-cx,ey=b.y-cy,q=R+f.r0+(f.r1-f.r0)*t,d2=ex*ex+ey*ey;if(d2>=q*q)return;const d=Math.sqrt(d2)||1e-6;
 const v=stoss(b,ex/d,ey/d,q-d,f.w?.25:.2,-f.w*(cy-f.y),f.w*(cx-f.x));if(!f.w){b.vx*=1-.9*DT;b.vy*=1-.9*DT}if(v>5&&f.w)ruf('flipHit',b,f.s,v)}
function loesen(){if(S.offen)return;S.offen=true;S.t=0;S.punkte+=1000*(S.k+1);S.sog=0;for(let i=0;i<8;i++){const a=i/8*TAU;S.perlen.push({x:Math.cos(a)*2.3,y:9.6+Math.sin(a)*2.5,r:.34,da:true})}ruf('offen')}
function anteil(){const D=S.dinge,z=D.filter(d=>d.art==='muschel'||d.art==='glocke'||d.art==='laterne'||d.art==='krake');S.anteil=z.reduce((s,d)=>s+Math.min(1,d.n/d.soll),0)/z.length;return S.anteil>=.999}
function beruehrt(b,d,v){if(v<.5||d.sperr>0)return;d.sperr=.12;d.puls=1;
 if(d.art==='qualle'||d.art==='fass'||d.art==='spitze'){treffer(50,d.x,d.y);ruf(d.art,b,d,v)}
 else if(d.art==='muschel'){if(d.n<d.soll){d.n++;d.auf=d.n/d.soll;treffer(500,d.x,d.y);ruf('muschel',b,d,v);if(anteil())loesen()}else{treffer(50,d.x,d.y);ruf('tock',b,v)}}
 else if(d.art==='glocke'){const nx=(b.x-d.x)/(R+d.r);d.w-=cl(nx*Math.max(5,v)*.26,-3.4,3.4);if(v>2.5){d.sperr=.5;if(d.n<d.soll)d.n++;treffer(500,d.x,d.y);ruf('glocke',b,d,v);if(anteil())loesen()}}
 else if(d.art==='laterne'){if(!d.n){d.n=1;treffer(500,d.x,d.y);ruf('laterne',b,d,v);anteil();if(S.dinge.every(q=>q.art!=='laterne'||q.n)){const kr=S.dinge.find(q=>q.art==='krake');kr.wach=1;ruf('wach',kr)}}else{treffer(50,d.x,d.y);ruf('tock',b,v)}}
 else if(d.art==='krake'){d.sperr=.35;if(d.wach){d.n++;treffer(250,d.x,d.y);ruf('kitzel',b,d,v);if(anteil())loesen()}else{treffer(100,d.x,d.y);ruf('schnarch',b,d,v)}}}
function schritt(b){
 b.vy-=(G+S.sog)*DT;b.vx*=1-.05*DT;b.vy*=1-.05*DT;const sp=hyp(b.vx,b.vy);if(sp>VMAX){b.vx*=VMAX/sp;b.vy*=VMAX/sp}b.x+=b.vx*DT;b.y+=b.vy*DT;
 for(const s of segs){if(Math.min(s.ay,s.by)-.5>b.y||Math.max(s.ay,s.by)+.5<b.y)continue;const v=anSeg(b,s);if(v>1.6)ruf('tock',b,v)}
 if(S.deckel.zu){const v=anSeg(b,S.deckel);if(v>1.6)ruf('tock',b,v)}
 for(const d of S.dinge){if(!d.an)continue;if(d.art==='planke'){const v=anSeg(b,{ax:d.x-d.hb,ay:d.y,bx:d.x+d.hb,by:d.y,r:d.r,e:d.e});if(v>1){d.an=false;treffer(100,d.x,d.y);ruf('planke',b,d,v)}continue}
  const v=anKreis(b,d);if(v)beruehrt(b,d,v)}
 if(b.y<5.5)for(const f of S.flips)anFlip(b,f)}
TF.tick=()=>{const dt=TICK;S.zeit+=dt;S.t+=dt;if(S.phase!=='spiel'){bewege(dt);return}
 if(S.offen&&S.t>25)S.sog=Math.min(6,S.sog+dt*2);
 bewege(dt);
 for(let i=0;i<SUB;i++){for(const f of S.flips){const z=f.ab?hoch(f):ruhe(f),r=Math.sign(z-f.a);if(Math.abs(z-f.a)<1e-6){f.w=0;continue}f.w=f.ab?r*Math.min(25,Math.abs(f.w)+560*DT):r*12;f.a+=f.w*DT;if((z-f.a)*r<=0){f.a=z;f.w=0}}
  for(const b of S.balls)schritt(b)}
 for(const b of S.balls){if(!S.deckel.zu&&b.y<15.6){S.deckel.zu=true;ruf('drin')}
  for(const p of S.perlen)if(p.da&&hyp(p.x-b.x,p.y-b.y)<p.r+R){p.da=false;S.punkte+=250;ruf('perle',p,8-S.perlen.filter(q=>q.da).length)}
  // Hängt die Kugel oben irgendwo fest, spült eine Strömung sie zur Mitte
  if(b.ax===undefined||hyp(b.x-b.ax,b.y-b.ay)>.9||b.y<4.6&&S.flips.some(f=>f.ab)){b.ax=b.x;b.ay=b.y;b.haengt=0}else if((b.haengt+=dt)>(b.y<4.6?4:1.6)){b.vx=(b.x>0?-1:1)*(4+Math.random()*3);b.vy=5;b.ax=undefined;ruf('stroemung',b)}
  if(b.y<.4)unten(b)}};
function unten(b){if(S.offen){S.phase='tauchen';S.tiefe=(S.k+1)*40;S.punkte+=500;ruf('tauchen',b);return}
 const frei=S.t<8;if(!frei)S.luft--;S.kombo=0;S.gratis=frei;if(S.luft<0){S.luft=0;S.phase='ende';ruf('ende');return}
 S.phase='blase';ruf('blase',b)}
TF.retten=()=>{S.balls=[{x:0,y:12.2,vx:(Math.random()-.5)*4,vy:1,spur:0}];if(S.ort.id!=='riff')S.balls[0]={x:0,y:8.6,vx:(Math.random()<.5?-1:1)*3,vy:3,spur:0};S.phase='spiel'};
TF.flip=(s,ab)=>{const f=S.flips[s];if(!f||f.ab===ab)return;f.ab=ab;ruf(ab?'flip':'los',s)};
TF.meter=()=>{const b=S.balls[0];return Math.max(0,Math.round(S.k*40+(b?cl((17-b.y)/17,0,1)*36:0)))};
TF.ruhig=dt=>bewege(dt); // Startbild: alles schwimmt, nichts zählt
bau(0);
if(typeof module!=='undefined')module.exports=TF;
})();
