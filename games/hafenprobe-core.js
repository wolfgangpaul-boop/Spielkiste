// Hafen, neue Spielweise (Probe): Regeln und Wege ohne Bild und Ton. Läuft im Browser (ProbeCore) und in Node (Rechenspieler).
// Man malt jedem Boot einen Weg übers Meer. Es sammelt ein, was am Weg liegt, lädt im Hafen aus und fährt den Weg wieder.
// Der Leuchtturm vertreibt den Nebel, gebaut wird auf den acht Plätzen im Bild.
(function(root){
'use strict';
const W=1104,H=1860,KAI=1335;
// Hindernisse: Inseln als Ellipsen [x,y,rx,ry], Stege als Rechtecke [x0,x1,y0]
const INS=[[200,1020,200,84],[885,860,305,142],[885,1172,180,84],[885,607,122,56],[405,300,232,104]];
const STEG=[[170,262,1228],[502,572,1228],[830,922,1238]];
const PLATZ=[[300,1318],[458,1318],[620,1318],[780,1318]];// Liegeplätze der vier Boote
const LICHT=[590,1340],NEBEL=[340,620,770,930,1700];// so weit reicht die Sicht je Leuchtturmstufe
const BOOTE=[{n:'Ruderboot',cap:4,v:72,weit:900,L:132},{n:'Segelkutter',cap:6,v:98,weit:1500,L:150},{n:'Fischkutter',cap:9,v:120,weit:2200,L:165},{n:'Dampfkutter',cap:14,v:142,weit:3200,L:185}];
// Bauplätze: Mitte und Unterkante
const PLOTS=[[223,1545],[443,1545],[667,1545],[878,1545],[215,1708],[446,1708],[680,1708],[902,1708]];
const HAUS={
 saege:{n:'Sägewerk',c:[[15,2,0],[180,15,5],[1200,50,22]],v:[1,2,3,5],t:v=>`Jeder Stamm gibt ${v} Holz`},
 markt:{n:'Fischmarkt',c:[[40,4,0],[220,16,8],[1500,50,25]],v:[1,1.6,2.4,3.5],t:v=>`Ein Hering bringt ${Math.round(5*v)} Taler`},
 wohn:{n:'Wohnhaus',viele:1,c:[[50,6,0],[250,18,10],[1400,50,26]],v:[0,2,4,7],t:v=>`${v} Bewohner zahlen Miete`},
 lager:{n:'Lagerhaus',c:[[60,8,0],[300,22,12],[1800,60,30]],v:[0,2,4,7],t:v=>`Jedes Boot trägt ${v} mehr`},
 werft:{n:'Werft',c:[[80,10,0],[500,30,20],[3000,90,45]],v:[0,1,2,3],t:v=>`Neues Boot: ${BOOTE[v].n}`},
 raeu:{n:'Räucherei',c:[[150,12,6],[600,30,25],[2400,70,36]],v:[1,2,3,5],t:v=>`Thunfisch bringt ${v}-mal so viel`}};
const TURM={n:'Leuchtturm',c:[[25,4,0],[200,18,8],[900,45,28],[4000,110,60]]};
const MIETE=.3;
// Was im Meer liegt: k Art, x, y. w = Sekunden bis es nachwächst
const ART={hering:{w:15},holz:{w:22},stein:{w:24},thun:{w:32},perle:{w:45},truhe:{w:130},gold:{w:1e9}};
const ORTE=[['hering',335,1200],['hering',470,1125],['hering',610,1085],['hering',450,1045],['hering',650,1190],['holz',545,1015],['holz',300,1140],['holz',560,1215],
 ['holz',430,955],['holz',300,905],['holz',455,890],['hering',560,890],['hering',500,800],['hering',560,960],['stein',650,985],['stein',760,1025],['stein',860,1036],['stein',955,1032],
 ['perle',200,725],['perle',285,755],['perle',345,695],['thun',560,650],['thun',470,735],['thun',610,745],['hering',420,820],['stein',560,850],
 ['truhe',948,682],['thun',760,540],['thun',600,520],['thun',700,640],['perle',235,640],['truhe',420,432],
 ['thun',800,300],['thun',930,400],['thun',720,240],['perle',170,480],['truhe',680,330],['thun',950,230]].map(([k,x,y])=>({k,x,y}));
const dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
const sicht=s=>s.nebel==null?NEBEL[s.turm]:s.nebel;
const hell=(s,x,y,r)=>dist(x,y,LICHT[0],LICHT[1])<sicht(s)-(r||0);
// ---------- Wasser und Wege ----------
function frei(x,y){if(x<34||x>W-34||y<70||y>KAI)return false;
 for(const[a,b,c,d]of INS){const u=(x-a)/c,v=(y-b)/d;if(u*u+v*v<1)return false}
 for(const[a,b,c]of STEG)if(x>a&&x<b&&y>c)return false;return true}
// Punkt ins nächste freie Wasser schieben, bei s auch aus dem Nebel
function schieb(x,y,s){for(let i=0;i<5;i++){
  if(s){const R=sicht(s)-30,d=dist(x,y,...LICHT);if(d>R){x=LICHT[0]+(x-LICHT[0])*R/d;y=LICHT[1]+(y-LICHT[1])*R/d}}
  x=Math.max(36,Math.min(W-36,x));y=Math.max(72,Math.min(KAI-1,y));
  for(const[a,b,c,d]of INS){let u=(x-a)/c,v=(y-b)/d,q=Math.hypot(u,v);if(q<1.02){if(q<.01){u=0;v=1;q=1}x=a+u/q*1.04*c;y=b+v/q*1.04*d}}
  for(const[a,b,c]of STEG)if(x>a-2&&x<b+2&&y>c-2){const l=x-a,r=b-x,o=y-c;if(o<Math.min(l,r))y=c-4;else x=l<r?a-4:b+4}
  if(frei(x,y))break}return[x,y]}
function klar(a,b){const n=Math.ceil(dist(...a,...b)/10);for(let i=1;i<n;i++)if(!frei(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true}
const Z=24,GX=Math.ceil(W/Z),GY=Math.ceil(KAI/Z);let GR=null;
function netz(){if(GR)return GR;GR=new Uint8Array(GX*GY);for(let j=0;j<GY;j++)for(let i=0;i<GX;i++)GR[j*GX+i]=frei((i+.5)*Z,(j+.5)*Z)?1:0;return GR}
function naechst(p){const g=netz();let b=-1,bd=1e9;const ci=p[0]/Z-.5,cj=p[1]/Z-.5;for(let j=Math.max(0,Math.floor(cj)-4);j<Math.min(GY,cj+5);j++)for(let i=Math.max(0,Math.floor(ci)-4);i<Math.min(GX,ci+5);i++)if(g[j*GX+i]){const d=Math.hypot(i-ci,j-cj);if(d<bd){bd=d;b=j*GX+i}}return b}
// kürzester Weg im Wasser von a nach b, danach geglättet
function pfad(a,b){if(klar(a,b))return[a,b];const g=netz(),A=naechst(a),B=naechst(b);if(A<0||B<0)return[a,b];
 const D=new Float32Array(GX*GY).fill(1e9),V=new Int32Array(GX*GY).fill(-1),bi=B%GX,bj=(B/GX)|0,q=[[0,A]];D[A]=0;
 while(q.length){let m=0;for(let i=1;i<q.length;i++)if(q[i][0]<q[m][0])m=i;const c=q.splice(m,1)[0][1];if(c===B)break;const ci=c%GX,cj=(c/GX)|0;
  for(let dj=-1;dj<2;dj++)for(let di=-1;di<2;di++){if(!di&&!dj)continue;const i=ci+di,j=cj+dj;if(i<0||j<0||i>=GX||j>=GY)continue;const n=j*GX+i;if(!g[n]||di&&dj&&(!g[cj*GX+i]||!g[j*GX+ci]))continue;
   const d=D[c]+(di&&dj?1.414:1);if(d<D[n]-1e-4){D[n]=d;V[n]=c;q.push([d+Math.hypot(i-bi,j-bj),n])}}}
 const P=[b];for(let c=B;c>=0;c=V[c])P.push([(c%GX+.5)*Z,((c/GX|0)+.5)*Z]);P.push(a);P.reverse();
 const o=[P[0]];let i=0;while(i<P.length-1){let j=P.length-1;while(j>i+1&&!klar(P[i],P[j]))j--;o.push(P[j]);i=j}return o}
const laenge=P=>{let l=0;for(let i=1;i<P.length;i++)l+=dist(...P[i-1],...P[i]);return l};
function teile(P,st){const o=[P[0].slice(0,2)];let r=0;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l=dist(...a,...b);let t=st-r;while(t<l){o.push([a[0]+(b[0]-a[0])*t/l,a[1]+(b[1]-a[1])*t/l]);t+=st}r=l-(t-st)}const e=P[P.length-1];if(dist(...o[o.length-1],...e)>1)o.push(e.slice(0,2));return o}
function glatt(P,n){for(;n--;){const o=[P[0]];for(let i=1;i<P.length-1;i++)o.push([(P[i-1][0]+2*P[i][0]+P[i+1][0])/4,(P[i-1][1]+2*P[i][1]+P[i+1][1])/4]);o.push(P[P.length-1]);P=o}return P}
// aus Fingerpunkten eine fahrbare Strecke machen
function fahrbar(P){const Q=[P[0]];for(let i=1;i<P.length;i++){const s=pfad(Q[Q.length-1],P[i]);for(let j=1;j<s.length;j++)Q.push(s[j])}return glatt(teile(Q,14),5).map((p,i,A)=>i&&i<A.length-1?schieb(p[0],p[1]):p)}
// ---------- Spielstand ----------
const fresh=()=>({v:1,t:12,h:0,s:0,turm:0,plots:[null,null,null,null,null,null,null,null],boote:[{}],rate:[0,0,0],zeit:0,at:Date.now()});
const stufe=(s,id)=>s.plots.reduce((m,p)=>p&&p.id===id?Math.max(m,p.l):m,0);
const wert=(s,id)=>HAUS[id].v[stufe(s,id)];
const cap=(s,i)=>BOOTE[i].cap+wert(s,'lager');
const leute=s=>s.plots.reduce((a,p)=>a+(p&&p.id==='wohn'?HAUS.wohn.v[p.l]:0),0);
const miete=s=>leute(s)*MIETE*(1+.5*s.turm);
const summe=s=>s.plots.reduce((a,p)=>a+(p?p.l:0),0);
const kann=(s,c)=>!!c&&s.t>=c[0]&&s.h>=c[1]&&s.s>=c[2];
const zahl=(s,c)=>{s.t-=c[0];s.h-=c[1];s.s-=c[2]};
const wahl=s=>Object.keys(HAUS).filter(id=>HAUS[id].viele||!stufe(s,id));
function bau(s,i,id){const p=s.plots[i],l=p?p.l:0;id=p?p.id:id;if(!p&&!wahl(s).includes(id))return false;const c=HAUS[id].c[l];if(!kann(s,c))return false;zahl(s,c);s.plots[i]={id,l:l+1};
 while(s.boote.length<1+stufe(s,'werft'))s.boote.push({});return true}
function bauTurm(s){const c=TURM.c[s.turm];if(!kann(s,c))return false;zahl(s,c);s.turm++;return true}
function lohn(s,k){switch(k){case'hering':return[Math.round(5*wert(s,'markt')),0,0];case'thun':return[Math.round(16*wert(s,'markt')*wert(s,'raeu')),0,0];
 case'perle':return[45*(1+s.turm*.5),0,0];case'truhe':return[260*(s.turm-1),0,0];case'gold':return[Math.round(40*Math.pow(2.2,s.turm)*wert(s,'markt')),0,0];
 case'holz':return[0,wert(s,'saege'),0];case'stein':return[0,0,1+(s.turm>2?1:0)+(s.turm>3?1:0)]}}
// ---------- Laufendes Spiel (nicht gespeichert): Dinge im Meer und fahrende Boote ----------
function welt(s,rnd){rnd=rnd||Math.random;const w={rnd,z:0,dinge:ORTE.map(o=>({k:o.k,ox:o.x,oy:o.y,x:o.x,y:o.y,da:1,t:0})),boote:[],zug:{t:0,x:0,y:0},gold:35,ev:[]};
 for(let i=0;i<4;i++)w.dinge.push({k:'hering',zug:1,x:-99,y:-99,da:0,t:2+i});w.dinge.push({k:'gold',x:-99,y:-99,da:0,t:0,rest:0});
 w.dinge.forEach(d=>!d.zug&&d.k!=='gold'&&streu(d,w));s.boote.forEach((b,i)=>bootNeu(s,w,i));return w}
function streu(d,w){for(let i=0;i<8;i++){const x=d.ox+(w.rnd()-.5)*56,y=d.oy+(w.rnd()-.5)*44;if(frei(x,y)||d.k==='stein'){d.x=x;d.y=y;return}}d.x=d.ox;d.y=d.oy}
function bootNeu(s,w,i){const b={i,x:PLATZ[i][0],y:PLATZ[i][1],a:-Math.PI/2,st:'liegt',t:1.2,fr:[],P:null,p:0};w.boote[i]=b;return b}
const zeig=(s,d)=>d.da&&hell(s,d.x,d.y,36);
// Neuer Weg: gemalte Punkte. Liegt das Boot im Hafen, fährt es gleich los, sonst biegt es sofort auf den neuen Weg ein.
function schick(s,w,i,pts){const b=w.boote[i],Q=pts.map(p=>schieb(p[0],p[1],s));s.boote[i].weg=Q.map(p=>[Math.round(p[0]),Math.round(p[1])]);los(s,w,i,true);w.ev.push({e:'los',i})}
function los(s,w,i,jetzt){const b=w.boote[i],Q=s.boote[i].weg;if(!Q)return;const st=jetzt?[b.x,b.y]:PLATZ[i];b.P=fahrbar([st,...Q,PLATZ[i]]);b.p=0;b.st='faehrt'}
function wasser(w,s){for(let i=0;i<40;i++){const x=200+w.rnd()*690,y=140+w.rnd()*1130;if(frei(x,y)&&hell(s,x,y,90)&&!STEG.some(q=>Math.abs(x-(q[0]+q[1])/2)<70&&y>1190))return[x,y]}return[500,1150]}
function tick(s,w,dt){w.z+=dt;s.zeit+=dt;s.t+=miete(s)*dt;
 // Der wandernde Schwarm zieht alle drei Minuten weiter
 w.zug.t-=dt;if(w.zug.t<=0){w.zug.t=170;[w.zug.x,w.zug.y]=wasser(w,s);w.dinge.forEach(d=>{if(d.zug){d.da=0;d.t=w.rnd()*2}})}
 for(const d of w.dinge){if(d.k==='gold'){if(d.da){d.rest-=dt;d.x+=Math.sin(w.z*.5)*5*dt;if(d.rest<=0){d.da=0;w.gold=70+w.rnd()*50}}else{w.gold-=dt;if(w.gold<=0){[d.x,d.y]=wasser(w,s);d.da=1;d.rest=45;w.ev.push({e:'gold'})}}continue}
  if(d.da)continue;d.t-=dt;if(d.t<=0){d.da=1;d.neu=w.z;if(d.zug){for(let i=0;i<12;i++){const x=w.zug.x+(w.rnd()-.5)*190,y=w.zug.y+(w.rnd()-.5)*140;if(frei(x,y)){d.x=x;d.y=y;break}}if(d.x<0){d.da=0;d.t=3}}else streu(d,w)}}
 for(const b of w.boote){const B=BOOTE[b.i];if(b.st==='liegt'){b.t-=dt;if(b.t<=0&&s.boote[b.i].weg)los(s,w,b.i);continue}
  let r=B.v*dt;while(r>0&&b.p<b.P.length-1){const q=b.P[b.p+1],d=dist(b.x,b.y,...q);if(d<=r){b.x=q[0];b.y=q[1];b.p++;r-=d}else{b.x+=(q[0]-b.x)*r/d;b.y+=(q[1]-b.y)*r/d;r=0}}
  const n=b.P[Math.min(b.P.length-1,b.p+3)];if(dist(b.x,b.y,...n)>4)b.ziel=Math.atan2(n[1]-b.y,n[0]-b.x);
  let da=(b.ziel||0)-b.a;da=Math.atan2(Math.sin(da),Math.cos(da));b.a+=da*Math.min(1,dt*5);
  for(const d of w.dinge)if(d.da&&(b.fr.length<cap(s,b.i)||d.k==='gold')&&dist(b.x,b.y,d.x,d.y)<(d.k==='stein'||d.k==='truhe'?78:62)&&hell(s,d.x,d.y,20)){d.da=0;d.t=ART[d.k].w;if(d.k==='gold')w.gold=80+w.rnd()*50;b.fr.push(d.k);w.ev.push({e:'nimm',i:b.i,k:d.k,x:d.x,y:d.y})}
  if(b.p>=b.P.length-1){const g=[0,0,0];for(const k of b.fr){const l=lohn(s,k);g[0]+=l[0];g[1]+=l[1];g[2]+=l[2]}
   s.t+=g[0];s.h+=g[1];s.s+=g[2];if(g[0]||g[1]||g[2]||b.fr.length)w.ev.push({e:'lade',i:b.i,fr:b.fr,g});
   s.sum=(s.sum||[0,0,0]).map((v,j)=>v+g[j]);b.fr=[];b.st='liegt';b.t=1.6}}
 // Ertrag je Sekunde merken (für die Zeit ohne Spieler)
 w.mess=(w.mess||0)+dt;if(w.mess>=60){const x=s.sum||[0,0,0];s.rate=s.rate.map((v,j)=>v?v*.6+.4*x[j]/w.mess:x[j]/w.mess);s.sum=[0,0,0];w.mess=0}}
// Zeit ohne Spieler: halber Ertrag, bis zu vier Stunden, mit Lagerhaus länger
function weg(s,sek){sek=Math.min(sek,(4+2*stufe(s,'lager'))*3600);if(sek<90)return null;const g=s.rate.map((r,j)=>Math.floor((r+(j?0:miete(s)*2))*sek*.5));g.forEach((x,j)=>{if(j===0)s.t+=x;else if(j===1)s.h+=x;else s.s+=x});return g[0]+g[1]+g[2]?g:null}
// Vorschau beim Malen: was sammelt das Boot auf diesem Weg gerade ein
function vorschau(s,w,i,P){const c=cap(s,i),o=[],F=teile(P.length>1?P:[P[0],P[0]],16);const gem=new Set();for(const p of F)for(const d of w.dinge)if(!gem.has(d)&&zeig(s,d)&&dist(p[0],p[1],d.x,d.y)<(d.k==='stein'||d.k==='truhe'?78:62)&&(o.length<c||d.k==='gold')){gem.add(d);o.push(d)}return o}
const api={W,H,KAI,INS,STEG,PLATZ,LICHT,NEBEL,BOOTE,PLOTS,HAUS,TURM,ART,ORTE,dist,sicht,hell,frei,schieb,klar,pfad,laenge,teile,fahrbar,fresh,stufe,wert,cap,leute,miete,summe,kann,wahl,bau,bauTurm,lohn,welt,bootNeu,zeig,schick,tick,weg,vorschau};
if(typeof module!=='undefined')module.exports=api;else root.ProbeCore=api;
})(this);
