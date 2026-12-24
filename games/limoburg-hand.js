// Limoburg: der Zitronenbaum. Tippen lässt Zitronen purzeln, Karls Presse und der Verkauf laufen von allein.
// Am Anfang steht der Baum groß vorn und jeder Tipp zählt. Später bringt er nebenbei Taler, zuletzt steht er klein am Markt.
(()=>{
'use strict';
const T=THREE,C=LK,W=LW,W45=Math.SQRT1_2,mix=(a,b,k)=>a+(b-a)*k,RD=(a,b)=>a+Math.random()*(b-a);
const TISCH=[7.28,-8.7],GROSS=[...W.S(-3.3,-17.7),1.85],KLEIN=[5.9,-11.3,1],AUF=.62,ZU=-.5;// Baumplätze mit Größe, Hebelwinkel oben und unten
// Punkt eines zur Kamera gedrehten Modells in der Stadt: x nach rechts, y nach oben, z Höhe
const am=(o,x,y,z)=>[o[0]+(x-y)*W45,o[1]+(x+y)*W45,z];
const FRUCHT=[[-.80,-.62,1.80],[.02,-1.02,1.62],[.86,-.72,1.72],[-.36,-.92,2.28],[.50,-.86,2.30],[-.98,-.26,2.36],[.16,-.52,2.86],[-.42,-1.0,1.78],[.46,-1.0,1.88],[1.08,-.36,2.12]];
const SCHALE=[[-1.0,0,1.24],[-1.28,.05,1.24],[-.74,.08,1.24],[-1.0,.28,1.26],[-1.05,-.28,1.26],[-.86,.0,1.50],[-1.15,.08,1.50],[-1.0,-.12,1.70],[-.98,.16,1.70]].map(p=>am(TISCH,...p));
const PLATZ=[[.72,-.22,1.02],[1.06,-.22,1.02],[1.40,-.22,1.02],[.72,.16,1.02],[1.06,.16,1.02],[1.40,.16,1.02]].map(p=>am(TISCH,...p));
const DREH=am(TISCH,.10,-.16,2.28),MULDE=am(TISCH,.1,-.1,1.35),ZG=.27,GG=.78,MAXFLUG=34;
let tisch,baum,heb,stem,gold,karl=[],melde=()=>{},reif=[],schale=[],glas=[],flug=[],zeit=0,hz=0,hebT=9,ruhe=9,tipps=0,sprichtBis=0;
let wackel=0,wa=0,druck=0,schwung=0,regen=0,regenN=0,bisGold=8,topf=0,topfT=0,platz=null,um=1;
const setz=(g,p)=>g.position.set(p[0],p[2],-p[1]),groesse=(g,k)=>g.scale.setScalar(k/512);
const ding=(n,k)=>{const g=W.netz(n,false);groesse(g,k);W.sz.add(g);return g};
function init(m){melde=m;tisch=W.netz('htisch');W.an(tisch,TISCH[0],TISCH[1],.08);tisch.rotation.y=Math.PI/4;
 baum=new T.Group();baum.rotation.order='YXZ';baum.rotation.y=Math.PI/4;baum.add(W.netz('zbaum'));
 reif=FRUCHT.map((p,i)=>{const g=W.netz('zitrone',false);g.position.set(p[0],p[2],-p[1]);g.rotation.set(i,i*2,.4);baum.add(g);return{g,p,r:1}});
 heb=new T.Group();heb.add(W.netz('hebel'));heb.rotation.order='YXZ';heb.rotation.y=Math.PI/4;setz(heb,DREH);stem=W.netz('hstempel');W.sz.add(tisch,baum,heb,stem);
 schale=SCHALE.map((p,i)=>{const g=ding('zitrone',.25);setz(g,p);g.rotation.set(i*1.3,i*2.1,0);g.visible=false;return g});
 glas=PLATZ.map(p=>{const g=ding('becher',GG);setz(g,p);g.visible=false;return g});
 gold=tisch.material.clone();gold.color=new T.Color(1.5,.95,.25);
 karl=['karl0','karl1'].map(n=>{const g=W.netz(n);groesse(g,1.24);W.sz.add(g);return g})}
/* ---------- Karl: erst neben dem Stand, später am Rand des Marktes ---------- */
const K={x:8.62,y:-7.25,h:-Math.PI/4,w:[]},ENDE=[15.25,-6.9];
function karlTakt(s,dt){if(!C.vonHand(s)&&!K.um){K.um=1;if(s.zeit<1||K.sofort)[K.x,K.y]=ENDE;else K.w=[[8.62,-5.1],[15.25,-5.1],ENDE]}else if(C.vonHand(s)&&K.um){K.um=0;K.x=8.62;K.y=-7.25;K.w=[]}
 let geht=false;if(K.w.length){geht=true;const[z,y]=K.w[0],dx=z-K.x,dy=y-K.y,l=Math.hypot(dx,dy),d=dt*3;if(l<=d){[K.x,K.y]=K.w.shift()}else{K.x+=dx/l*d;K.y+=dy/l*d}}
 const redet=zeit<sprichtBis;karl[0].visible=!redet;karl[1].visible=redet;for(const g of karl){g.position.set(K.x,.1+(geht?Math.abs(Math.sin(zeit*9))*.12:Math.sin(zeit*1.7)*.012),-K.y);g.rotation.y=geht?Math.atan2((K.w[0]||ENDE)[1]-K.y,(K.w[0]||ENDE)[0]-K.x):K.h}}
/* ---------- Der Baum ---------- */
const vorne=s=>s.land<2&&s.stadt<2&&!s.b.zucker||C.vonHand(s);
const mitte=(z=2)=>[platz[0],platz[1],z*platz[2]];
const astOrt=i=>am(platz,FRUCHT[i][0]*platz[2],FRUCHT[i][1]*platz[2],FRUCHT[i][2]*platz[2]);
// Trifft der Finger den Baum? Von Hand zählt der ganze Bildschirm, später ein großzügiger Kreis
function trifft(s,x,y){if(!baum.visible)return false;if(C.vonHand(s))return true;const o=W.schirm(...mitte()),r=Math.max(38,W.masstab()*1.25*platz[2]);return Math.hypot(o[0]-x,o[1]-y)<r}
const zielort=s=>C.vonHand(s)?SCHALE[Math.random()*9|0]:[W.STX[0]+RD(-.4,.4),W.STY+RD(-.2,.2),1.3];
function wirf(s,von,g=false,t=0,h=RD(1.1,2)){if(!g&&flug.length>=MAXFLUG){an(s,1,0);return}
 const m=ding('zitrone',ZG*(g?2.1:RD(1.15,1.45)));if(g)m.material=gold;flug.push({g:m,a:von,b:zielort(s),h,t:-t,T:RD(.44,.56)+(g?.16:0),rot:1,fertig:m=>{W.sz.remove(m);an(s,1,g)}})}
// Eine Zitrone ist angekommen: von Hand in die Schale, später gleich als Taler
function an(s,n,g){if(g){const w=C.goldWert(s);C.kasse(s,w);melde('gold',W.schirm(...(C.vonHand(s)?MULDE:[W.STX[0],W.STY,1.5])),w);W.paff(...(C.vonHand(s)?MULDE:[W.STX[0],W.STY,1.5]),.9);return}
 if(C.vonHand(s))C.korbDazu(s,n);else topf+=n*C.tippWert(s);melde('rein')}
function tipp(s,x,y){if(!trifft(s,x,y))return false;ruhe=0;tipps++;druck=1;wa=Math.min(.16,wa+.07);schwung=Math.min(1,schwung+.03);
 const n=regen>0?4:schwung<.25?1:schwung<.65?2:3,L=reif.map((f,i)=>i).sort((a,b)=>reif[b].r-reif[a].r+RD(-.3,.3));
 for(let i=0;i<n;i++){const j=L[i%L.length];reif[j].r=0;wirf(s,astOrt(j),false,i*.05)}
 if(--bisGold<=0){bisGold=RD(11,20)|0;wirf(s,astOrt(6),true,.06,2.6);melde('goldfall')}
 melde('pflueck');for(let i=0;i<2;i++)W.paff(...am(platz,RD(-.9,.9)*platz[2],-1*platz[2],RD(1.5,2.4)*platz[2]),.22);
 if(schwung>=1&&regen<=0){regen=4;regenN=0;schwung=0;melde('regen',W.schirm(...mitte(2.6)))}return true}
/* ---------- Takt ---------- */
function karte(s,dt){const hand=C.vonHand(s),mitBaum=hand||C.staende(s)<5,z=vorne(s)?GROSS:KLEIN;
 if(!platz){platz=[...z];um=1}else if(platz.z!==z){if(platz.z){platz.von=platz.slice(0,3);um=0}platz.z=z}
 if(um<1){um=Math.min(1,um+dt/.8);const e=um*um*(3-2*um);for(let i=0;i<3;i++)platz[i]=mix(platz.von[i],z[i],e);if(um>=1)W.schatten()}
 for(const g of[tisch,heb,stem])if(g.visible!==hand){g.visible=hand;W.schatten()}if(baum.visible!==mitBaum){baum.visible=mitBaum;W.schatten()}
 wackel+=dt*24;wa*=Math.exp(-dt*5);druck*=Math.exp(-dt*11);baum.rotation.z=Math.sin(wackel)*wa;baum.scale.set(platz[2]*(1+druck*.05),platz[2]*(1-druck*.07),platz[2]*(1+druck*.05));baum.position.set(platz[0],.05+Math.sin(um*Math.PI)*2.5,-platz[1]);
 for(const f of reif){if(f.r<1)f.r=Math.min(1,f.r+dt/.7);groesse(f.g,ZG*(f.r<1?f.r:1+Math.max(0,Math.sin(zeit*2.2+f.p[0]*9))*.05))}}
function takt(s,dt){zeit+=dt;ruhe+=dt;const hand=C.vonHand(s);karlTakt(s,dt);karte(s,dt);if(ruhe>.75)schwung=Math.max(0,schwung-dt*.35);
 // Zitronenregen: fällt vom Himmel auf den Tisch
 if(regen>0){regen-=dt;regenN+=dt*9;while(regenN>=1){regenN--;const o=zielort(s);wirf(s,[o[0]+RD(-2.6,2.6),o[1]+RD(-2.6,2.6),RD(8,10)],false,0,0)}}
 if(topf>0&&(topfT+=dt)>.35){topfT=0;C.kasse(s,topf);melde('ernte',W.schirm(W.STX[0],W.STY,2.6),topf);topf=0}
 const n=Math.floor(s.hd.korb+.001);schale.forEach((g,i)=>g.visible=hand&&i<n);
 const gu=flug.filter(f=>f.art==='glas').length,m=Math.max(0,s.hd.glas-gu);glas.forEach((g,i)=>g.visible=hand&&i<m);
 // Die Presse drückt von allein
 hebT+=dt;hz=hebT<.34?Math.sin(hebT/.34*Math.PI):0;heb.rotation.z=mix(AUF,ZU,hz);setz(stem,am(TISCH,.10,0,mix(1.98,1.44,hz)));
 for(let i=flug.length;i--;){const f=flug[i];f.t+=dt/f.T;const q=Math.min(1,f.t);f.g.visible=q>=0;if(q<0)continue;f.g.position.set(mix(f.a[0],f.b[0],q),mix(f.a[2],f.b[2],q)+Math.sin(q*Math.PI)*f.h,-mix(f.a[1],f.b[1],q));if(f.rot)f.g.rotation.x+=dt*9;if(f.t>=1){flug.splice(i,1);f.fertig&&f.fertig(f.g)}}}
/* ---------- Was der Kern meldet ---------- */
const weg=g=>W.sz.remove(g);
function gepresst(s,n){hebT=0;const h=ding('zitrone',ZG);flug.push({g:h,a:SCHALE[5],b:MULDE,h:.5,t:0,T:.13,fertig:weg});
 for(let i=0;i<Math.min(12,5+n);i++){const g=ding('zitrone',RD(.05,.1));flug.push({g,a:MULDE,b:[MULDE[0]+RD(-1,1),MULDE[1]+RD(-1,1),1],h:RD(.4,1.3),t:-RD(.35,.6),T:RD(.3,.5),fertig:weg})}
 for(let i=0;i<Math.min(n,4);i++){const g=ding('becher',GG);flug.push({art:'glas',g,a:[MULDE[0],MULDE[1],1.05],b:PLATZ[Math.min(5,i+Math.max(0,s.hd.glas-n))],h:.55,t:-.4-i*.2,T:.24,fertig:g=>{weg(g);melde('stell')}})}}
function gegeben(q,n){const k=W.kunde.get(q.id);if(!k)return;for(let i=0;i<Math.min(3,n);i++){const g=ding('becher',GG);flug.push({g,a:PLATZ[i],b:[k.x+.3,k.y+.2,1.2],h:.7,t:-i*.25,T:.24,fertig:weg})}}
// Der Finger zeigt auf den Baum, bis man es heraushat, und wieder nach einer langen Pause
function tip(s){if(!C.vonHand(s)||!platz||ruhe<(tipps<3?.5:5))return null;return W.schirm(...am(platz,.1,-1*platz[2],1.7*platz[2]))}
window.LH={init,takt,tipp,tip,gepresst,gegeben,rede(t){sprichtBis=zeit+t},sofort(){K.sofort=1;K.um=0},get schwung(){return schwung},get regen(){return regen},get flug(){return flug.length},punkt:()=>W.schirm(...mitte())};
})();
