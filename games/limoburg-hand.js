// Limoburg: die Handarbeit am Marktstand. Zitronen vom Bäumchen ziehen, am Hebel pressen, Gläser hinübergeben.
// Später bleibt das Bäumchen stehen und bringt nebenbei ein Trinkgeld. Dazu Karl, der als Figur am Stand steht.
(()=>{
'use strict';
const T=THREE,C=LK,W=LW,H=C.HAND,W45=Math.SQRT1_2,mix=(a,b,k)=>a+(b-a)*k,RD=(a,b)=>a+Math.random()*(b-a);
const TISCH=[7.28,-8.7],BAUM=[5.9,-11.3],AUF=.62,ZU=-.5;// Hebelwinkel oben und unten
// Punkt eines zur Kamera gedrehten Modells in der Stadt: x nach rechts, y nach oben, z Höhe
const am=(o,x,y,z)=>[o[0]+(x-y)*W45,o[1]+(x+y)*W45,z];
const FRUCHT=[[-.80,-.62,1.80],[.02,-1.02,1.62],[.86,-.72,1.72],[-.36,-.92,2.28],[.50,-.86,2.30],[-.98,-.26,2.36],[.16,-.52,2.86]].map(p=>am(BAUM,...p));
const SCHALE=[[-1.0,0,1.24],[-1.28,.05,1.24],[-.74,.08,1.24],[-1.0,.28,1.26],[-1.05,-.28,1.26],[-.86,.0,1.50],[-1.15,.08,1.50],[-1.0,-.12,1.70],[-.98,.16,1.70]].map(p=>am(TISCH,...p));
const PLATZ=[[.72,-.22,1.02],[1.06,-.22,1.02],[1.40,-.22,1.02],[.72,.16,1.02],[1.06,.16,1.02],[1.40,.16,1.02]].map(p=>am(TISCH,...p));
const DREH=am(TISCH,.10,-.16,2.28);
let tisch,baum,heb,stem,karl=[],melde=()=>{},reif=[],schale=[],glas=[],flug=[],boden=[],griff=null,zeit=0,hz=0,gepresst=false,ruhe=0,sprichtBis=0;
const setz=(g,p)=>g.position.set(p[0],p[2],-p[1]),groesse=(g,k)=>g.scale.setScalar(k/512);
const ding=(n,k)=>{const g=W.netz(n,false);groesse(g,k);W.sz.add(g);return g};
const ZG=.27,GG=.78;
function init(m){melde=m;tisch=W.netz('htisch');W.an(tisch,TISCH[0],TISCH[1],.08);baum=W.netz('zbaum');W.an(baum,BAUM[0],BAUM[1],.05);for(const g of[tisch,baum])g.rotation.y=Math.PI/4;
 heb=new T.Group();heb.add(W.netz('hebel'));heb.rotation.order='YXZ';heb.rotation.y=Math.PI/4;setz(heb,DREH);stem=W.netz('hstempel');W.sz.add(tisch,baum,heb,stem);
 reif=FRUCHT.map((p,i)=>{const g=ding('zitrone',ZG);setz(g,p);g.rotation.set(i,i*2,.4);return{g,p,r:1}});
 schale=SCHALE.map((p,i)=>{const g=ding('zitrone',.25);setz(g,p);g.rotation.set(i*1.3,i*2.1,0);g.visible=false;return g});
 glas=PLATZ.map(p=>{const g=ding('becher',GG);setz(g,p);g.visible=false;return g});
 karl=['karl0','karl1'].map(n=>{const g=W.netz(n);groesse(g,1.24);W.sz.add(g);return g})}
/* ---------- Karl: erst neben dem Stand, später am Rand des Marktes ---------- */
const K={x:8.62,y:-7.25,h:-Math.PI/4,w:[]},ENDE=[15.25,-6.9];
function karlTakt(s,dt){if(!C.vonHand(s)&&!K.um){K.um=1;if(s.zeit<1||K.sofort)[K.x,K.y]=ENDE;else K.w=[[8.62,-5.1],[15.25,-5.1],ENDE]}else if(C.vonHand(s)&&K.um){K.um=0;K.x=8.62;K.y=-7.25;K.w=[]}
 let geht=false;if(K.w.length){geht=true;const[z,y]=K.w[0],dx=z-K.x,dy=y-K.y,l=Math.hypot(dx,dy),d=dt*3;if(l<=d){[K.x,K.y]=K.w.shift()}else{K.x+=dx/l*d;K.y+=dy/l*d}}
 const redet=zeit<sprichtBis;karl[0].visible=!redet;karl[1].visible=redet;for(const g of karl){g.position.set(K.x,.1+(geht?Math.abs(Math.sin(zeit*9))*.12:Math.sin(zeit*1.7)*.012),-K.y);g.rotation.y=geht?Math.atan2((K.w[0]||ENDE)[1]-K.y,(K.w[0]||ENDE)[0]-K.x):K.h}}
/* ---------- Takt ---------- */
const flieg=(g,a,b,h,t,fertig)=>flug.push({g,a,b,h,t:0,T:t,fertig});
let gezeigt=0,sGlas=0;
function takt(s,dt){zeit+=dt;ruhe+=dt;const hand=C.vonHand(s),mitBaum=C.staende(s)<5;karlTakt(s,dt);
 for(const g of[tisch,heb,stem])if(g.visible!==hand){g.visible=hand;W.schatten()}if(baum.visible!==mitBaum){baum.visible=mitBaum;W.schatten()}
 for(const f of reif){if(f.r<1)f.r=Math.min(1,f.r+dt/(hand?2.6:16));f.g.visible=mitBaum&&f.r>0;const q=f.r<1?.25+.75*f.r:1+Math.max(0,Math.sin(zeit*2.2+f.p[0]*9))*.04;groesse(f.g,ZG*q);f.g.position.y=f.p[2]+(f.r>=1?Math.sin(zeit*1.6+f.p[1]*5)*.015:0)}
 // Schale und Gläser: was noch fliegt, liegt noch nicht da
 const unter=flug.filter(f=>f.art==='schale').length,n=Math.max(0,Math.floor(s.hd.korb+.001)-unter);schale.forEach((g,i)=>g.visible=hand&&i<n);
 const gu=flug.filter(f=>f.art==='glas').length,m=Math.max(0,s.hd.glas-gu);sGlas=m;glas.forEach((g,i)=>g.visible=hand&&i<m&&!(griff&&griff.art==='glas'&&i===m-1));
 // Hebel federt zurück, sobald man loslässt
 if(!(griff&&griff.art==='hebel')){hz=Math.max(0,hz-dt*4.5);if(hz<.35)gepresst=false}
 heb.rotation.z=mix(AUF,ZU,hz);const sp=am(TISCH,.10,0,mix(1.98,1.44,hz));setz(stem,sp);
 for(let i=flug.length;i--;){const f=flug[i];f.t+=dt/f.T;const q=Math.min(1,f.t);f.g.position.set(mix(f.a[0],f.b[0],q),mix(f.a[2],f.b[2],q)+Math.sin(q*Math.PI)*f.h,-mix(f.a[1],f.b[1],q));if(f.rot)f.g.rotation.x+=dt*9;if(f.t>=1){flug.splice(i,1);f.fertig&&f.fertig(f.g)}}
 for(let i=boden.length;i--;){const b=boden[i];if(b.z>.24||b.v>0){b.v-=dt*14;b.z+=b.v*dt;if(b.z<=.24){b.z=.24;b.v=b.v<-2?-b.v*.42:0;if(b.v)melde('plumps')}b.x+=b.vx*dt;b.y+=b.vy*dt;b.g.rotation.x+=dt*5}b.t+=dt;setz(b.g,[b.x,b.y,b.z]);if(b.t>14||!hand&&b.t>3){W.sz.remove(b.g);boden.splice(i,1)}}
 if(griff&&griff.L){let[x,y,z]=griff.z;griff.L.forEach((q,i)=>{const k=1-Math.exp(-dt*(26-i*4));q.x=mix(q.x,x,k);q.y=mix(q.y,y,k);q.h=mix(q.h,z,k);setz(q.g,[q.x,q.y,q.h]);x=q.x-.26;y=q.y+.12;z=q.h-.10})}}
/* ---------- Greifen, Ziehen, Loslassen ---------- */
const FINGER=30,nahe=(p,x,y)=>{const o=W.schirm(p[0],p[1],p[2]);return Math.hypot(o[0]-x,o[1]-y)};
const fang=()=>Math.max(34,Math.min(60,W.masstab()*.62));// Fangweite in Bildpunkten, wächst mit dem Zoom
const ort=(x,y,z=2.3)=>{const p=W.ebene(x,y-FINGER,z);return p?[p[0],p[1],z]:[TISCH[0],TISCH[1],z]};
function pfluecke(x,y,r){let b=null;for(const f of reif)if(f.g.visible&&f.r>=1){const d=nahe(f.p,x,y);if(d<r&&(!b||d<b.d))b={f,d}}
 for(const f of boden){const d=nahe([f.x,f.y,f.z],x,y);if(d<r&&f.t>.15&&(!b||d<b.d))b={b:f,d}}if(!b)return null;
 const g=ding('zitrone',ZG*1.1);let p;if(b.f){p=b.f.p;b.f.r=0;melde('pflueck');W.paffLaub&&W.paffLaub(p)}else{p=[b.b.x,b.b.y,b.b.z];W.sz.remove(b.b.g);boden.splice(boden.indexOf(b.b),1);melde('plumps')}return{g,x:p[0],y:p[1],h:p[2]}}
function greif(s,x,y){ruhe=0;const hand=C.vonHand(s);
 if(!hand){if(!baum.visible)return false;const q=pfluecke(x,y,fang()*.8);if(!q)return false;griff={art:'ernte'};ernte(q);return true}
 if(sGlas>0){const i=sGlas-1;let d=1e9;for(let j=0;j<sGlas;j++){const p=PLATZ[j];d=Math.min(d,nahe([p[0],p[1],p[2]+.3],x,y))}if(d<fang()*.75){const g=ding('becher',GG*1.15),p=PLATZ[i];griff={art:'glas',L:[{g,x:p[0],y:p[1],h:p[2]}],z:ort(x,y)};melde('klirr');return true}}
 const kn=hebelKnauf(),dh=nahe(kn,x,y),dm=nahe(am(TISCH,.1,0,1.6),x,y);if(dh<fang()*1.15||dm<fang()*.7){griff={art:'hebel',y0:y,h0:hz};melde('quietsch');return true}
 const q=pfluecke(x,y,fang());if(q){griff={art:'zitrone',L:[q],z:ort(x,y)};return true}return false}
const hebelKnauf=()=>{const w=mix(AUF,ZU,hz);return am(TISCH,.10+Math.cos(w)*1.32,-.16,2.28+Math.sin(w)*1.32)};
function ernte(q){melde('ernte',W.schirm(q.x,q.y,q.h));W.sz.remove(q.g)}
function zieh(s,x,y){if(!griff)return;ruhe=0;
 if(griff.art==='ernte'){const q=pfluecke(x,y,fang()*.7);if(q)ernte(q);return}
 if(griff.art==='hebel'){hz=Math.max(0,Math.min(1,griff.h0+(y-griff.y0)/Math.max(70,W.masstab()*1.9)));if(hz<.4)gepresst=false;if(hz>.94&&!gepresst){gepresst=true;press(s)}return}
 griff.z=ort(x,y);if(griff.art==='zitrone'&&griff.L.length<5){const q=pfluecke(x,y-FINGER*.4,fang()*.72);if(q)griff.L.push(q)}}
function press(s){const vor=s.hd.glas,n=C.presseHand(s);if(!n){melde(s.hd.glas>=H.glas?'glasvoll':'leer',W.schirm(...am(TISCH,.1,0,2.6)));return}
 melde('press',n);const o=am(TISCH,.1,-.3,1.3);for(let i=0;i<9;i++){const g=ding('zitrone',RD(.05,.09));flug.push({g,a:o,b:[o[0]+RD(-.8,.8),o[1]+RD(-.8,.8),1],h:RD(.3,1),t:-RD(0,.1),T:RD(.3,.5),fertig:g=>W.sz.remove(g)})}
 for(let i=0;i<n;i++){const g=ding('becher',GG);g.visible=true;flug.push({art:'glas',g,a:[o[0],o[1],1.05],b:PLATZ[Math.min(5,vor+i)],h:.55,t:-i*.16,T:.34,fertig:g=>{W.sz.remove(g);melde('stell')}})}}
function vorn(s,x,y){let b=null;for(const q of s.kd||[]){if(q.ph!=='wart')continue;const g=W.kunde.get(q.id);if(!g)continue;const o=W.schirm(g.x,g.y,1.3),d=Math.hypot(o[0]-x,o[1]-y);if(!b||d<b.d)b={q,d}}return b}
function wirf(q,x=0){boden.push({g:q.g,x:q.x,y:q.y,z:q.h,v:1,vx:RD(-.5,.5)+x,vy:RD(-.5,.3),t:0})}
function los(s,x,y){const g=griff;griff=null;ruhe=0;if(!g)return;
 if(g.art==='zitrone'){const M=am(TISCH,-.75,0,1.4),d=nahe(M,x,y-FINGER*.6),k=vorn(s,x,y-FINGER);
  if(d<Math.max(80,W.masstab()*1.9)){let frei=H.korb-Math.ceil(s.hd.korb);g.L.forEach((q,i)=>{if(frei-->0){s.hd.korb++;const z=SCHALE[Math.min(8,Math.max(0,Math.floor(s.hd.korb)-1))];const f={art:'schale',g:q.g,a:[q.x,q.y,q.h],b:z,h:.5,t:-i*.07,T:.22,rot:1,fertig:g=>{W.sz.remove(g);melde('rein')}};flug.push(f)}else{wirf(q);if(frei===-1)melde('voll',W.schirm(...M))}});melde('gelegt')}
  else{g.L.forEach(q=>wirf(q));if(k&&k.d<48)melde('sauer',W.schirm(...ortK(k.q)))}return}
 if(g.art==='glas'){const q=g.L[0],k=vorn(s,x,y-FINGER);if(k&&k.d<Math.max(90,W.masstab()*2)&&geben(s,k.q,[q.x,q.y,q.h],q.g))return;const p=PLATZ[Math.max(0,sGlas-1)];const f={g:q.g,a:[q.x,q.y,q.h],b:p,h:.2,t:0,T:.2,fertig:g=>{W.sz.remove(g);melde('stell')}};flug.push(f)}}
const ortK=q=>{const g=W.kunde.get(q.id);return[g.x,g.y,2.6]};
// Ein Glas fliegt das letzte Stück in die Hand des Kunden
function geben(s,q,von,g){if(!C.gibHand(s,q,melde))return false;const k=W.kunde.get(q.id);g=g||ding('becher',GG);flug.push({g,a:von,b:[k.x+.3,k.y+.2,1.2],h:.6,t:0,T:.2,fertig:g=>W.sz.remove(g)});return true}
const gebenTipp=(s,q)=>{if(s.hd.glas<1)return false;return geben(s,q,PLATZ[Math.max(0,s.hd.glas-1)])};
/* ---------- Der Finger zeigt immer genau den nächsten Handgriff vor ---------- */
const WEG=(a,b,t)=>{const k=Math.min(1,Math.max(0,(t%1.9-.25)/1.1)),e=k*k*(3-2*k);return[mix(a[0],b[0],e),mix(a[1],b[1],e)]};
function tip(s){if(!C.vonHand(s)||griff||ruhe<(s.hd.n<2?.5:5))return null;const k=!s.hd.karl&&(s.kd||[]).find(q=>q.ph==='wart');
 if(sGlas>0&&k&&!s.hd.karl){const p=PLATZ[sGlas-1];return WEG(W.schirm(p[0],p[1],1.3),W.schirm(...ortK(k).slice(0,2),1.2),zeit)}
 if(s.hd.korb>=(s.hd.n?1:3)&&s.hd.glas<4){const a=W.schirm(...am(TISCH,.1+Math.cos(AUF)*1.32,-.16,2.28+Math.sin(AUF)*1.32));return WEG(a,[a[0],a[1]+Math.max(70,W.masstab()*1.9)],zeit)}
 if(s.hd.korb<H.korb-2&&!s.b.hain){const f=reif.find(f=>f.r>=1&&f.g.visible);if(f)return WEG(W.schirm(...f.p),W.schirm(...am(TISCH,-1,0,1.4)),zeit)}return null}
window.LH={init,takt,greif,zieh,los,tip,gebenTipp,TISCH,BAUM,get griff(){return griff},get hz(){return hz},rede(t){sprichtBis=zeit+t},sofort(){K.sofort=1;K.um=0},punkt:{frucht:i=>W.schirm(...FRUCHT[i]),schale:()=>W.schirm(...am(TISCH,-1,0,1.4)),knauf:()=>W.schirm(...hebelKnauf()),glas:()=>{const p=PLATZ[Math.max(0,sGlas-1)];return W.schirm(p[0],p[1],1.3)}}};
})();
