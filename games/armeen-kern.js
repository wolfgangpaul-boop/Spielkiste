// Zwei Burgen, Rechenkern: Halten sammelt Soldaten vor dem Tor, Loslassen schickt sie los. Läuft auch in Node (Rechenspieler).
// Speer schlägt Reiter, Reiter schlägt Bogen, Bogen schlägt Speer. Wer durchkommt, stürmt ins Tor und reißt ein Stück Burg heraus.
(function(root){
'use strict';
const DT=1/30,TOR=20,PLATZ=15.5,VOLL=14,START=9,NACH=1.05,BEUTE=.5,PREIS=[1,2,1];// Gold: höchstens VOLL, je Sekunde kommt NACH dazu, je passend besiegtem Gegner BEUTE
// 0 Speer, 1 Reiter, 2 Bogen
const W=[{hp:10,dmg:3.2,cd:.7,reich:2.8,v:4.8,rate:7.5,max:12,ab:1.65},{hp:17,dmg:5.2,cd:.65,reich:2.4,v:9.5,rate:5.5,max:9,ab:2.3},{hp:7,dmg:2.5,cd:1.05,reich:11.5,v:4.5,rate:7,max:11,ab:1.65}];
const schlaegt=a=>(a+1)%3,gegen=a=>(a+2)%3;// schlaegt(0)=1; gegen(a) schlägt a
const mult=(a,b)=>schlaegt(a)===b?3.4:schlaegt(b)===a?.35:1;
const stark=l=>1+.28*(l-1);
// Schlachten: hp = Soldaten, die durchkommen müssen; r = wie schnell der Gegner sammelt; n = Truppgröße; p = Pause; klug = wie oft er
// passend kontert; dop = wie oft gleich ein zweiter Trupp folgt; lv = Ausrüstung je Truppe; folge = fester Anfang zum Lernen
const SCHLACHT=[
 {hp:20,ich:30,r:.6,n:[3,5],p:[2,2.8],klug:0,dop:0,lv:[1,1,1],folge:[1,0,2,1,2,0]},
 {hp:24,ich:28,r:.7,n:[4,6],p:[1.9,2.7],klug:.1,dop:.1,lv:[1,1,1],folge:[2,1,0]},
 {hp:28,ich:28,r:.8,n:[4,7],p:[1.8,2.6],klug:.15,dop:.2,lv:[1,2,1]},
 {hp:30,ich:28,r:.85,n:[5,7],p:[1.8,2.6],klug:.2,dop:.25,lv:[2,1,2]},
 {hp:32,ich:28,r:.9,n:[5,8],p:[1.8,2.6],klug:.25,dop:.25,lv:[2,2,2]}];
const schlacht=n=>{if(n<=SCHLACHT.length)return SCHLACHT[n-1];const k=n-SCHLACHT.length,s=SCHLACHT[SCHLACHT.length-1];return{...s,hp:Math.min(60,s.hp+k*2),r:Math.min(1.2,s.r+k*.02),klug:Math.min(.7,s.klug+k*.04),lv:[k>2?3:2,k>4?3:2,k>1?3:2]}};
class Spiel{
 constructor(nr,lv,ev,Z){this.nr=nr;this.S=schlacht(nr);this.ev=ev||(()=>{});this.Z=Z||Math.random;this.t=0;this.U=[];this.P=[];this.id=0;this.lv=[lv.slice(),this.S.lv];
  this.burg=[{hp:this.S.ich,max:this.S.ich},{hp:this.S.hp,max:this.S.hp}];this.sam=[{a:-1,n:0,nx:0},{a:-1,n:0,nx:0}];this.ki={t:1.2,a:-1,ziel:0,i:0,letzt:-1,reihe:0,dop:0};this.sieger=-1;this.prallT=-9;this.gold=START;this.beute=0}
 rd(a,b){return a+this.Z()*(b-a)}
 max(s,a){return W[a].max+2*(this.lv[s][a]-1)}
 // Halten und Loslassen
 halte(s,a){const q=this.sam[s];if(q.a===a||this.sieger>=0)return;if(q.a>=0)this.los(s);q.a=a;q.n=0;q.nx=Math.max(q.nx,this.t)}
 los(s){const q=this.sam[s];if(q.a<0)return;const a=q.a,n=q.n;q.a=-1;q.n=0;let k=0;for(const u of this.U)if(u.s===s&&u.sam){u.sam=0;k++}if(k)this.ev('los',{s,a,n:k})}
 stell(s,a){const q=this.sam[s],w=W[a],i=q.n++,spalten=a===1?3:4,r=i/spalten|0,c=i%spalten,di=s?1:-1,lv=this.lv[s][a],h=w.hp*stark(lv);
  const u={id:++this.id,s,a,lv,x:di*(PLATZ-3+r*w.ab)+this.rd(-.15,.15),z:(c-(spalten-1)/2)*(a===1?2.5:1.9)+(r%2?.4:-.4)+this.rd(-.2,.2),hp:h,max:h,cd:0,sam:1,t0:this.t,lauf:0,hieb:-9,treff:-9,ri:-di,erst:1};
  u.z0=u.z;this.U.push(u);this.ev('neu',u)}
 sammeln(s,f){const q=this.sam[s];if(q.a<0)return;while(q.n<this.max(s,q.a)&&this.t>=q.nx&&(s||this.gold>=PREIS[q.a])){if(!s)this.gold-=PREIS[q.a];this.stell(s,q.a);q.nx=Math.max(q.nx,this.t-DT)+1/(W[q.a].rate*f*(1+.1*(this.lv[s][q.a]-1)))}}
 denke(){const k=this.ki,S=this.S,q=this.sam[1];if(q.a>=0){if(q.n>=k.ziel){k.halt-=DT;if(k.halt<=0){this.los(1);k.t=this.t+(k.dop?.15:this.rd(S.p[0],S.p[1]))}}return}
  if(this.t<k.t)return;let a;const f=S.folge;if(f&&k.i<f.length)a=f[k.i];
  else{const z=[0,0,0];for(const u of this.U)if(!u.s)z[u.a]++;const m=z.indexOf(Math.max(...z));if(z[m]>1&&this.Z()<S.klug)a=gegen(m);else{a=this.Z()*3|0;if(a===k.letzt&&this.Z()<.6)a=(a+1+(this.Z()*2|0))%3}}
  k.i++;k.letzt=a;k.ziel=Math.min(this.max(1,a),Math.round(this.rd(S.n[0],S.n[1])*(a===1?.65:1)));k.halt=.35;k.dop=k.dop?0:this.Z()<S.dop?1:0;this.halte(1,a);this.ev('kommt',{a})}
 schaden(v,u,d){const m=mult(v.a,u.a);u.hp-=d*m;u.treff=this.t;if(m>2&&this.t-this.prallT>2.2){let n=0,g=0;for(const o of this.U){if(Math.abs(o.x-u.x)<7){if(o.s===v.s&&o.a===v.a)n++;if(o.s===u.s&&o.a===u.a)g++}}if(n>=3&&g>=3){this.prallT=this.t;this.ev('prall',{x:u.x,z:u.z,s:v.s,a:v.a,n,g})}}
  if(u.hp<=0&&!u.tot){u.tot=1;if(!v.s&&m>2){this.beute+=BEUTE*PREIS[u.a];while(this.beute>=1){this.beute--;this.gold=Math.min(VOLL,this.gold+1);this.ev('gold',u)}}this.ev('tot',{u,von:v,wucht:(v.a===1&&v.lauf>1?1.6:1)*(m>2?1.25:.8)})}else this.ev('treff',{u,von:v,m})}
 schritt(){this.t+=DT;const U=this.U,t=this.t;if(this.sieger<0){this.gold=Math.min(VOLL,this.gold+NACH*DT);this.denke();this.sammeln(0,1);this.sammeln(1,this.S.r*.5)}
  for(let i=this.P.length;i--;){const p=this.P[i];p.t+=DT;if(p.t>=p.l){this.P[i]=this.P[this.P.length-1];this.P.pop();if(!p.u.tot)this.schaden(p.v,p.u,p.d)}}
  for(const u of U){if(u.tot)continue;const w=W[u.a],vor=u.s?-1:1;u.cd-=DT;let best=null,bd=1e9;const sicht=u.a===2?w.reich:u.a===1?8:7;
   for(const o of U){if(o.s===u.s||o.tot)continue;const dx=o.x-u.x,dz=o.z-u.z;let d=Math.hypot(dx,dz);if(d>sicht)continue;if(dx*vor<-1)d+=5;if(d<bd){bd=d;best=o}}
   let vx=0,vz=0;
   if(best){const dx=best.x-u.x,dz=best.z-u.z,d=Math.hypot(dx,dz)||1;u.ri=dx>=0?1:-1;
    if(d<=w.reich){if(u.cd<=0){u.cd=w.cd*this.rd(.85,1.15);u.hieb=t;const dm=w.dmg*stark(u.lv)*this.rd(.8,1.2);if(u.a===2){this.P.push({v:u,u:best,d:dm,t:0,l:.22+d/24,x:u.x,z:u.z});this.ev('schuss',u)}else{const st=u.a===1&&u.erst&&u.lauf>.6?1.8:1;u.erst=0;this.schaden(u,best,dm*st)}}u.lauf=Math.max(0,u.lauf-DT*3)}
    else if(!u.sam){vx=dx/d;vz=dz/d}}
   else if(!u.sam){u.ri=vor;vx=vor;const nah=TOR-Math.abs(u.x);vz=nah<6&&u.x*vor>0?-u.z*.35:(u.z0-u.z)*.2}
   if(vx||vz){u.lauf=Math.min(2,u.lauf+DT);const v=w.v*(u.a===1?.6+.4*Math.min(1,u.lauf*1.6):1);u.x+=vx*v*DT;u.z+=vz*v*DT}else if(!best)u.lauf=0;
   if(!u.sam&&this.sieger<0&&u.x*vor>=TOR-1){u.tot=2;const b=this.burg[1-u.s];b.hp-=1;this.ev('tor',{u,s:1-u.s,rest:Math.max(0,b.hp/b.max)});if(b.hp<=0){this.sieger=u.s;this.sam[0].a=this.sam[1].a=-1;for(const o of U)o.sam=0;this.ev('ende',{s:u.s});}}}
  // Abstand halten
  for(let i=0;i<U.length;i++){const a=U[i];if(a.tot)continue;for(let j=i+1;j<U.length;j++){const b=U[j];if(b.tot)continue;const m=a.a===1||b.a===1?1.7:1.25,dx=b.x-a.x,dz=b.z-a.z;if(Math.abs(dx)>m||Math.abs(dz)>m)continue;const d=Math.hypot(dx,dz)||.01;if(d<m){const k=(m-d)/d*.16;if(!a.sam){a.x-=dx*k;a.z-=dz*k}if(!b.sam){b.x+=dx*k;b.z+=dz*k}}}a.z=Math.max(-5.2,Math.min(5.2,a.z))}
  if(U.some(u=>u.tot))this.U=U.filter(u=>!u.tot)}
}
root.ArmeenKern={VOLL,PREIS,DT,TOR,PLATZ,W,Spiel,schlacht,schlaegt,gegen,SCHLACHT};
})(typeof window!=='undefined'?window:globalThis);
