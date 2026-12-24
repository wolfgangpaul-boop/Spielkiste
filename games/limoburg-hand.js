// Limoburg: Ernten auf der Plantage. Ein Tipp lässt Zitronen purzeln, sie fliegen zum Stand und bringen nebenbei Taler.
(()=>{
'use strict';
const T=THREE,C=LK,W=LW,mix=(a,b,k)=>a+(b-a)*k,RD=(a,b)=>a+Math.random()*(b-a);
// Früchte auf der Seite, die man sieht: Winkel um den Stamm, Höhenwinkel
const FRUCHT=[[-1.9,.1],[-1.2,-.15],[-.5,.05],[.25,.3],[-1.5,.75],[-.4,.8]].map(([a,e])=>[Math.cos(a)*Math.cos(e)*1.04,Math.sin(a)*Math.cos(e)*1.04,1.55+Math.sin(e)*.95]);
const ZG=.27,MAXFLUG=34;
let gold,karl=[],melde=()=>{},baeume=[],pfl=[],flug=[],zeit=0,ruhe=9,tipps=0,sprichtBis=0;
let schwung=0,regen=0,regenN=0,bisGold=8,topf=0,topfT=0;
const groesse=(g,k)=>g.scale.setScalar(k/512);
const ding=(n,k)=>{const g=W.netz(n,false);groesse(g,k);W.sz.add(g);return g};
function init(m){melde=m;
 baeume=[[-1.45,-1.45],[1.45,-1.45],[-1.45,1.45],[1.45,1.45]].map(([x,y],i)=>{const g=new T.Group(),b={g,x:W.ORT.hain[0]+x,y:W.ORT.hain[1]+y,wackel:i,wa:0,druck:0},l=W.netz('hbaum');l.rotation.y=i*1.7;g.add(l);
  b.f=FRUCHT.map((p,j)=>{const z=W.netz('zitrone',false);z.position.set(p[0],p[2],-p[1]);z.rotation.set(j,j*2+i,.4);g.add(z);return{b,g:z,p,r:1}});g.position.set(b.x,.18,-b.y);W.sz.add(g);return b});
 pfl=['m_gruen','m_blau'].map(n=>{const g=W.netz(n);W.sz.add(g);return g});
 gold=pfl[0].material.clone();gold.color=new T.Color(1.5,.95,.25);
 karl=['karl0','karl1'].map(n=>{const g=W.netz(n);groesse(g,1.24);W.sz.add(g);return g})}
/* ---------- Karl: erst neben dem Stand, später am Rand des Marktes ---------- */
const K={x:8.62,y:-7.25,h:-Math.PI/4,w:[]},ENDE=[15.25,-6.9];
function karlTakt(s,dt){if(C.staende(s)>2&&!K.um){K.um=1;if(s.zeit<1||K.sofort)[K.x,K.y]=ENDE;else K.w=[[8.62,-5.1],[15.25,-5.1],ENDE]}
 let geht=false;if(K.w.length){geht=true;const[z,y]=K.w[0],dx=z-K.x,dy=y-K.y,l=Math.hypot(dx,dy),d=dt*3;if(l<=d){[K.x,K.y]=K.w.shift()}else{K.x+=dx/l*d;K.y+=dy/l*d}}
 const redet=zeit<sprichtBis;karl[0].visible=!redet;karl[1].visible=redet;for(const g of karl){g.position.set(K.x,.1+(geht?Math.abs(Math.sin(zeit*9))*.12:Math.sin(zeit*1.7)*.012),-K.y);g.rotation.y=geht?Math.atan2((K.w[0]||ENDE)[1]-K.y,(K.w[0]||ENDE)[0]-K.x):K.h}}
/* ---------- Die Plantage ---------- */
const mitte=(z=1.6)=>[W.ORT.hain[0],W.ORT.hain[1],z];
const astOrt=f=>[f.b.x+f.p[0],f.b.y+f.p[1],f.p[2]];
// Knapp daneben zählt auch
const nah=(x,y)=>{const o=W.schirm(...mitte(1)),k=Math.max(70,W.masstab()*5);return Math.hypot(o[0]-x,(o[1]-y)*1.25)<k};
const zielort=s=>[W.STX[0]+RD(-.4,.4),W.STY+RD(-.2,.2),1.3];
function wirf(s,von,g=false,t=0,h=RD(1.4,2.6)){if(!g&&flug.length>=MAXFLUG){an(s,1,0);return}
 const m=ding('zitrone',ZG*(g?2.1:RD(1.15,1.45)));if(g)m.material=gold;flug.push({g:m,a:von,b:zielort(s),h,t:-t,T:RD(.44,.56)+(g?.16:0),rot:1,fertig:m=>{W.sz.remove(m);an(s,1,g)}})}
// Eine Zitrone ist angekommen und gleich verkauft
function an(s,n,g){if(g){const w=C.goldWert(s),o=[W.STX[0],W.STY,1.5];C.kasse(s,w);melde('gold',W.schirm(...o),w);W.paff(o[0],o[2],-o[1],.4);return}
 topf+=n*C.tippWert(s);melde('rein')}
// Ernten: Das Bäumchen, das am nächsten steht, wird geschüttelt
function tipp(s,x,y){ruhe=0;tipps++;schwung=Math.min(1,schwung+.03);const n=regen>0?4:schwung<.25?1:schwung<.65?2:3;
 let b=baeume[0],d=1e9;for(const q of baeume){const o=W.schirm(q.x,q.y,1.5),e=Math.hypot(o[0]-x,o[1]-y)*RD(.9,1.1);if(e<d){d=e;b=q}}if(d>W.masstab()*3)b=baeume[tipps%4];
 b.wa=Math.min(.2,b.wa+.09);b.druck=1;const L=[...b.f].sort((p,q)=>q.r-p.r);
 for(let i=0;i<n;i++){const f=L[i%L.length];f.r=0;wirf(s,astOrt(f),false,i*.05)}
 if(--bisGold<=0){bisGold=RD(11,20)|0;wirf(s,astOrt(L[0]),true,.06,3);melde('goldfall')}
 melde('pflueck');for(let i=0;i<2;i++)W.paff(b.x+RD(-.6,1),RD(1.1,2),-b.y+RD(-.6,1),.2);
 if(schwung>=1&&regen<=0){regen=4;regenN=0;schwung=0;melde('regen',W.schirm(...mitte(3.4)))}}
/* ---------- Takt ---------- */
function plantage(s,dt){const hand=s.b.hain.s<8;// kleine Plantage: jedes Bäumchen wackelt für sich
 if(!hand&&W.haus.hain&&ruhe===0)W.haus.hain.z=Math.max(W.haus.hain.z||0,.35);
 for(const b of baeume){if(b.g.visible!==hand){b.g.visible=hand;W.schatten()}if(!hand)continue;b.wackel+=dt*24;b.wa*=Math.exp(-dt*5);b.druck*=Math.exp(-dt*11);b.g.rotation.z=Math.sin(b.wackel)*b.wa;b.g.scale.set(1+b.druck*.07,1-b.druck*.1,1+b.druck*.07);
  for(const f of b.f){if(f.r<1)f.r=Math.min(1,f.r+dt/.7);groesse(f.g,ZG*(f.r<1?f.r:1+Math.max(0,Math.sin(zeit*2.2+f.p[0]*9))*.05))}}
 // Zwei Pflücker laufen zwischen den Reihen, immer hin und her
 const weit=hand?0:1.02;pfl.forEach((g,i)=>{const q=Math.sin(zeit*.55+i*2.1),v=Math.cos(zeit*.55+i*2.1),geht=Math.abs(v)>.35,a=weit?q*2.6:i?1.8+q*1.1:-1.8+q*1.1,o=weit?(i?-weit:weit):0;
  g.position.set(W.ORT.hain[0]+(i?a:o),.18+(geht?Math.abs(Math.sin(zeit*8+i))*.1:Math.abs(Math.sin(zeit*4))*.16),-(W.ORT.hain[1]+(i?o:a)));g.rotation.y=geht?(i?(v>0?Math.PI/2:-Math.PI/2):(v>0?Math.PI:0)):-Math.PI/4+i})}
function takt(s,dt){zeit+=dt;karlTakt(s,dt);plantage(s,dt);ruhe+=dt;if(ruhe>.75)schwung=Math.max(0,schwung-dt*.35);
 // Zitronenregen: fällt vom Himmel auf den Stand
 if(regen>0){regen-=dt;regenN+=dt*9;while(regenN>=1){regenN--;const o=zielort(s);wirf(s,[o[0]+RD(-2.6,2.6),o[1]+RD(-2.6,2.6),RD(8,10)],false,0,0)}}
 if(topf>0&&(topfT+=dt)>.35){topfT=0;C.kasse(s,topf);melde('ernte',W.schirm(W.STX[0],W.STY,2.6),topf);topf=0}
 for(let i=flug.length;i--;){const f=flug[i];f.t+=dt/f.T;const q=Math.min(1,f.t);f.g.visible=q>=0;if(q<0)continue;f.g.position.set(mix(f.a[0],f.b[0],q),mix(f.a[2],f.b[2],q)+Math.sin(q*Math.PI)*f.h,-mix(f.a[1],f.b[1],q));if(f.rot)f.g.rotation.x+=dt*9;if(f.t>=1){flug.splice(i,1);f.fertig&&f.fertig(f.g)}}}
// Der Finger zeigt auf die Plantage, bis man es heraushat
function tip(s){if(s.b.presse||tipps>=3||ruhe<.5)return null;const b=baeume[1];return W.schirm(b.x+.3,b.y-.3,1.3)}
window.LH={init,takt,tipp,nah,tip,rede(t){sprichtBis=zeit+t},sofort(){K.sofort=1},get schwung(){return schwung},get regen(){return regen},get flug(){return flug.length},punkt:()=>W.schirm(...mitte())};
})();
