// Schatzwache: Regeln ohne Bild (läuft auch in Node). Ein fester Weg, elf Bauplätze, vier Türme, zehn Wellen Goblins.
// Wer die Truhe erreicht, greift sich Beute und rennt denselben Weg zurück. Erst wer damit oben hinausläuft, hat sie wirklich.
(function(G){
'use strict';
// ---------- Weg ----------
const ECKEN=[[-2.5,-9.4],[-2.5,-4.5],[2.7,-4.5],[2.7,-1.3],[-2.7,-1.3],[-2.7,1.9],[2.7,1.9],[2.7,5],[-1.5,5]],RUND=.85;
const WEG=[];{const add=(x,z)=>{const l=WEG[WEG.length-1];if(l&&Math.hypot(l.x-x,l.z-z)<1e-4)return;WEG.push({x,z,s:l?l.s+Math.hypot(l.x-x,l.z-z):0})};
 add(...ECKEN[0]);for(let i=1;i<ECKEN.length-1;i++){const[a,b]=ECKEN[i-1],[c,d]=ECKEN[i],[e,f]=ECKEN[i+1],u=Math.hypot(c-a,d-b),v=Math.hypot(e-c,f-d),p=[c+(a-c)/u*RUND,d+(b-d)/u*RUND],q=[c+(e-c)/v*RUND,d+(f-d)/v*RUND];
  for(let k=0;k<=8;k++){const t=k/8,w=1-t;add(w*w*p[0]+2*w*t*c+t*t*q[0],w*w*p[1]+2*w*t*d+t*t*q[1])}}add(...ECKEN[ECKEN.length-1])}
const LANG=WEG[WEG.length-1].s,TRUHE={x:-2.7,z:5.12};
function ort(s,o){o=o||{};s=Math.max(0,Math.min(LANG,s));let a=0,b=WEG.length-1;while(b-a>1){const m=a+b>>1;if(WEG[m].s<=s)a=m;else b=m}const p=WEG[a],q=WEG[b],t=(s-p.s)/(q.s-p.s||1);o.x=p.x+(q.x-p.x)*t;o.z=p.z+(q.z-p.z)*t;o.dx=(q.x-p.x)/(q.s-p.s||1);o.dz=(q.z-p.z)/(q.s-p.s||1);return o}
const PLATZ=[[-.6,-6.05],[1.4,-6.05],[-1.9,-2.9],[-.1,-2.9],[1.5,-2.9],[-1.4,.3],[.3,.3],[2,.3],[-1.6,3.45],[-.05,3.45],[1.5,3.45]];

// ---------- Werte ----------
const TURM={// preis: Bau, erster Ausbau, zweiter Ausbau
 bogen:{preis:[50,60,120],r:[2.6,2.8,3.1],takt:[.6,.5,.36],sch:[10,18,29]},
 kanone:{preis:[80,90,170],r:[2.5,2.65,2.9],takt:[1.7,1.55,1.35],sch:[26,48,88],um:[.85,.95,1.15]},
 eis:{preis:[70,70,130],r:[2,2.2,2.5],takt:[1.5,1.35,1.2],sch:[5,10,20],brems:[.42,.52,.62]},
 blitz:{preis:[110,120,210],r:[2.4,2.6,2.8],takt:[1.25,1.1,.95],sch:[19,33,56],kette:[3,4,6]}};
const ART={goblin:{hp:34,v:1.2,gold:5,b:1},flitz:{hp:24,v:2.15,gold:5,b:1},panzer:{hp:95,v:.85,gold:11,b:1,panzer:8},bombe:{hp:60,v:1.05,gold:9,b:1},boss:{hp:2900,v:.6,gold:150,b:10,boss:1}};
// [Art, Anzahl, Abstand in s, Pause davor]
const WELLE=[
 [['goblin',6,1.1,0]],
 [['goblin',7,.8,0],['flitz',3,.7,2]],
 [['flitz',9,.45,0],['goblin',6,.7,2]],
 [['goblin',6,.6,0],['bombe',1,1,.4],['goblin',7,.45,.2],['panzer',1,1,2]],
 [['panzer',4,1.5,0],['flitz',8,.35,2]],
 [['goblin',20,.32,0],['bombe',2,.8,1.5]],
 [['panzer',5,1.1,0],['bombe',3,.9,1],['flitz',10,.3,1.5]],
 [['goblin',12,.3,0],['bombe',2,1,.5],['panzer',5,.9,1],['goblin',12,.3,1]],
 [['flitz',18,.25,0],['panzer',8,.8,2],['bombe',4,.7,1]],
 [['goblin',10,.4,0],['boss',1,1,3],['flitz',10,.5,5],['panzer',5,1,3],['goblin',14,.4,2]]];
const ST=[.5,.16,3.2],staerke=(w,h)=>(1+ST[0]*w+ST[1]*w*w)*(1+.3*h),PAUSE=11,FASS={laden:18,um:1.45,sch:(w,h)=>12+37*staerke(w,h)};

// ---------- Spielstand ----------
function neu(h){return{h:h||0,zeit:0,gold:120,schatz:10,weg:0,welle:0,frist:null,plan:[],T:PLATZ.map(()=>null),F:[],K:[],fass:1,E:[],nr:0,aus:0,tot:0,laeuft:false}}
const kopie=S=>({v:1,h:S.h,gold:S.gold,schatz:10-S.weg,weg:S.weg,welle:S.welle,tot:S.tot,zeit:S.zeit,T:S.T.map(t=>t&&{a:t.a,l:t.l,wert:t.wert})});
function laden(k){const S=neu(k.h);Object.assign(S,{gold:k.gold,schatz:k.schatz,weg:k.weg,welle:k.welle,tot:k.tot,zeit:k.zeit});S.T=k.T.map((t,i)=>t&&turm(t.a,i,t.l,t.wert));if(S.T.some(Boolean))S.frist=6;return S}
const turm=(a,i,l,wert)=>({a,i,l:l||0,wert,x:PLATZ[i][0],z:PLATZ[i][1],lad:.25,winkel:0,taub:0});
function baue(S,i,a){const p=TURM[a].preis[0];if(S.T[i]||S.gold<p||S.aus)return false;S.gold-=p;S.T[i]=turm(a,i,0,p);if(S.frist==null&&!S.welle)S.frist=5;return true}
const ausbau=t=>t.l<2?TURM[t.a].preis[t.l+1]:null;
function steigere(S,i){const t=S.T[i],p=t&&ausbau(t);if(!p||S.gold<p||S.aus)return false;S.gold-=p;t.wert+=p;t.l++;t.taub=0;return true}
const erloes=t=>Math.round(t.wert*.6);
function verkaufe(S,i){const t=S.T[i];if(!t||S.aus)return 0;const g=erloes(t);S.gold+=g;S.T[i]=null;return g}
// Nächste Welle; wer sie früher ruft, bekommt für die gesparte Zeit Gold
const bonus=S=>S.welle&&S.frist>1?Math.ceil(S.frist*1.2):0;
function rufe(S){if(S.welle>=WELLE.length||S.frist==null||S.aus)return false;const b=bonus(S);S.gold+=b;let t=S.zeit;for(const[a,n,d,v]of WELLE[S.welle]){t+=v;for(let i=0;i<n;i++){S.plan.push([t,a,S.welle]);t+=d}}S.plan.sort((x,y)=>x[0]-y[0]);S.welle++;S.frist=null;S.E.push({t:'welle',n:S.welle,b});return true}
function treffe(S,f,d,art,x,z){if(f.tot)return;const A=ART[f.a];if(A.panzer&&art==='bogen')d=Math.max(d*.3,d-A.panzer*(1+.1*f.w));f.hp-=d;f.wund=.12;
 if(f.hp<=0){f.tot=1;S.tot++;S.gold+=A.gold;S.E.push({t:'tot',f,art,x:x==null?f.x:x,z:z==null?f.z:z,gold:A.gold});if(f.beute){S.schatz+=f.beute;S.E.push({t:'zurueck',f,n:f.beute});f.beute=0}
  if(f.a==='bombe'){S.E.push({t:'bombe',x:f.x,z:f.z});umkreis(S,f.x,f.z,1.25,50*staerke(f.w,S.h)*.75,'knall')}}}
function umkreis(S,x,z,r,d,art){let n=0;for(const f of S.F.slice())if(!f.tot){const q=Math.hypot(f.x-x,f.z-z);if(q<r+.2){treffe(S,f,d*(q<r*.5?1:.7),art,x,z);if(f.tot)n++}}return n}
function wirf(S,x,z){if(S.fass<1||S.aus)return false;S.fass=0;S.K.push({fass:1,x0:x,z0:z,x,z,t:0,d:.42});S.E.push({t:'wurf',x,z});return true}
const wecke=(S,i)=>{const t=S.T[i];if(!t||t.taub<=0)return false;t.taub=0;t.lad=0;return true};
// Zuerst der Dieb, der dem Ausgang am nächsten ist, sonst der Vorderste
function ziel(S,x,z,r){let b=null,bw=-1e9;for(const f of S.F){if(f.tot||f.s<1.7)continue;const q=Math.hypot(f.x-x,f.z-z);if(q>r)continue;const w=f.beute?1e3-f.s:f.zur?-f.s-50:f.s;if(w>bw){bw=w;b=f}}return b}
const O={};
function schritt(S,dt){if(S.aus)return;S.zeit+=dt;S.fass=Math.min(1,S.fass+dt/FASS.laden);
 while(S.plan.length&&S.plan[0][0]<=S.zeit){const[,a,w]=S.plan.shift(),A=ART[a],hp=A.hp*(A.boss?ST[2]*(1+.3*S.h):staerke(w,S.h));S.F.push({nr:S.nr++,a,w,s:0,hp,max:hp,x:ECKEN[0][0],z:ECKEN[0][1],dx:0,dz:1,brems:0,bz:0,zur:0,beute:0,stampf:5,wund:0,quer:((S.nr*37)%7-3)*.075})}
 if(!S.plan.length&&S.welle&&S.welle<WELLE.length){if(S.frist==null)S.frist=PAUSE;if(!S.F.length)S.frist=Math.min(S.frist,4)}
 if(S.frist!=null){S.frist-=dt;if(S.frist<=0)rufe(S)}
 // Goblins
 for(const f of S.F){if(f.tot)continue;const A=ART[f.a];f.wund-=dt;if(f.bz>0)f.bz-=dt;else f.brems=0;let v=A.v*(1-f.brems*(A.boss?.5:1))*(f.zur?(A.boss?.8:.9):1);if(f.greift>0){f.greift-=dt;v=0}
  if(A.boss&&!f.greift||A.boss&&f.greift<=0){f.stampf-=dt;if(f.stampf<=0){f.stampf=6.5;f.greift=.7;f.huepf=.7;const N=S.T.filter(t=>t&&t.taub<=0).map(t=>[Math.hypot(t.x-f.x,t.z-f.z),t]).filter(q=>q[0]<2.7).sort((a,b)=>a[0]-b[0]).slice(0,2);for(const[,t]of N)t.taub=7;S.E.push({t:'stampf',x:f.x,z:f.z,T:N.map(q=>q[1].i)})}}
  if(f.huepf>0)f.huepf-=dt;
  f.s+=v*dt*(f.zur?-1:1);ort(f.s,O);f.dx=O.dx*(f.zur?-1:1);f.dz=O.dz*(f.zur?-1:1);f.x=O.x-O.dz*f.quer;f.z=O.z+O.dx*f.quer;f.v=v;
  if(!f.zur&&f.s>=LANG){f.zur=1;f.greift=.45;const n=Math.min(S.schatz,A.b);f.beute=n;S.schatz-=n;S.E.push({t:n?'klau':'leer',f,n})}
  else if(f.zur&&f.s<=0){f.tot=2;if(f.beute){S.weg+=f.beute;S.E.push({t:'weg',f,n:f.beute});f.beute=0}}}
 // Türme
 for(const t of S.T){if(!t)continue;if(t.taub>0){t.taub-=dt;continue}t.lad-=dt;const W=TURM[t.a],l=t.l,f=ziel(S,t.x,t.z,W.r[l]);if(f&&t.a!=='eis')t.winkel=Math.atan2(f.x-t.x,f.z-t.z);if(t.lad>0||!f)continue;t.lad=W.takt[l];
  if(t.a==='bogen'){const d=Math.hypot(f.x-t.x,f.z-t.z)/11;S.K.push({f,x0:t.x,z0:t.z,x:f.x,z:f.z,t:0,d,sch:W.sch[l],a:'bogen',l});S.E.push({t:'schuss',i:t.i})}
  else if(t.a==='kanone'){const d=.42;ort(f.s+(f.zur?-1:1)*(f.v||0)*d,O);S.K.push({x0:t.x,z0:t.z,x:O.x,z:O.z,t:0,d,sch:W.sch[l],um:W.um[l],a:'kanone',l});S.E.push({t:'schuss',i:t.i})}
  else if(t.a==='eis'){for(const g of S.F)if(!g.tot&&Math.hypot(g.x-t.x,g.z-t.z)<W.r[l]){g.brems=Math.max(g.brems,W.brems[l]);g.bz=1.7;treffe(S,g,W.sch[l],'eis')}S.E.push({t:'schuss',i:t.i,r:W.r[l]})}
  else{const L=[f];while(L.length<W.kette[l]){const q=L[L.length-1];let b=null,bd=1.7;for(const g of S.F)if(!g.tot&&!L.includes(g)){const d=Math.hypot(g.x-q.x,g.z-q.z);if(d<bd){bd=d;b=g}}if(!b)break;L.push(b)}S.E.push({t:'schuss',i:t.i,P:L.map(g=>[g.x,g.z,g.a])});L.forEach((g,k)=>treffe(S,g,W.sch[l]*Math.pow(.88,k),'blitz'))}}
 // Geschosse
 for(const k of S.K){k.t+=dt;if(k.f&&!k.f.tot){k.x=k.f.x;k.z=k.f.z}if(k.t<k.d)continue;k.aus=1;if(k.fass){const n=umkreis(S,k.x,k.z,FASS.um,FASS.sch(Math.max(0,S.welle-1),S.h),'knall');if(n>3)S.gold+=n*2;S.E.push({t:'fass',x:k.x,z:k.z,n})}else if(k.a==='kanone'){umkreis(S,k.x,k.z,k.um,k.sch,'kanone');S.E.push({t:'einschlag',x:k.x,z:k.z,l:k.l})}else if(k.f&&!k.f.tot){treffe(S,k.f,k.sch,'bogen',k.x0,k.z0);S.E.push({t:'pfeil',x:k.x,z:k.z,a:k.f.a})}}
 S.K=S.K.filter(k=>!k.aus);S.F=S.F.filter(f=>!f.tot);
 if(S.weg>=10){S.aus=-1;S.E.push({t:'verloren'})}else if(S.welle>=WELLE.length&&!S.plan.length&&!S.F.length){S.aus=1;S.E.push({t:'gewonnen'})}}
G.TDKern={ST,ECKEN,WEG,LANG,TRUHE,ort,PLATZ,TURM,ART,WELLE,PAUSE,FASS,neu,kopie,laden,baue,ausbau,steigere,verkaufe,erloes,rufe,bonus,wirf,wecke,schritt};
if(typeof module!=='undefined')module.exports=G.TDKern;
})(typeof window!=='undefined'?window:globalThis);
