// Wegemaler für die 3D-Spiele: Trampelpfad, Kiesweg und Pflaster auf einer Bodenleinwand.
// Aus Mittellinien und Plätzen wird ein Abstandsfeld (innen negativ). Es läuft an Kreuzungen weich zusammen,
// darauf werden Belag, Rand, Steine und Grasbüschel gemalt.
(function(){
'use strict';
const glatt=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)};
// Kurve durch alle Punkte, alle paar Einheiten ein Punkt
function kurve(P,st){const o=[];st=st||6;for(let i=0;i<P.length-1;i++){const a=P[i-1]||P[i],b=P[i],c=P[i+1],d=P[i+2]||c,n=Math.max(1,Math.round(Math.hypot(c[0]-b[0],c[1]-b[1])/st));for(let j=0;j<n;j++){const t=j/n,u=t*t,v=u*t,f=q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*u+(3*b[q]-a[q]-3*c[q]+d[q])*v);o.push([f(0),f(1)])}}o.push(P[P.length-1].slice(0,2));return o}
const wackel=(x,y)=>Math.sin(x*.061+y*.043)*.5+Math.sin(x*.023-y*.071+2)*.35+Math.sin(x*.13+y*.11+4)*.15;
const weich=(a,b,k)=>{const h=Math.max(0,k-Math.abs(a-b))/k;return Math.min(a,b)-h*h*k*.25};
/* Feld aus Formen: {P,r} Weg mit halber Breite r, {x,y,a,b} runder Platz, {x0,y0,x1,y1} Fläche mit runden Ecken */
function* feldT(L,x0,y0,x1,y1,o){const st=4,W=Math.ceil((x1-x0)/st)+2,H=Math.ceil((y1-y0)/st)+2,D=new Float32Array(W*H).fill(60),k=o&&o.k||16;
 for(const f of L){const E=new Float32Array(W*H).fill(60);let ax,ay,bx,by;const P=f.P&&kurve(f.P);
  if(P){let z=0;for(const[px,py]of P){if(++z%12===0)yield;const r=f.r*(1+.14*wackel(px*1.7,py*1.7)),q=r+k+8;for(let j=Math.max(0,Math.floor((py-q-y0)/st));j<=Math.min(H-1,(py+q-y0)/st);j++)for(let i=Math.max(0,Math.floor((px-q-x0)/st));i<=Math.min(W-1,(px+q-x0)/st);i++){const d=Math.hypot(x0+i*st-px,y0+j*st-py)-r;if(d<E[j*W+i])E[j*W+i]=d}}}
  else for(let j=0;j<H;j++){if(j%24===0)yield;for(let i=0;i<W;i++){const x=x0+i*st,y=y0+j*st;let d;if(f.a){const u=(x-f.x)/f.a,v=(y-f.y)/f.b,q=Math.hypot(u,v);d=(q-1)*Math.min(f.a,f.b)}else{const u=Math.max(f.x0-x,x-f.x1)+14,v=Math.max(f.y0-y,y-f.y1)+14;d=Math.hypot(Math.max(u,0),Math.max(v,0))+Math.min(0,Math.max(u,v))-14}if(d<60)E[j*W+i]=d}}
  for(let n=0;n<D.length;n++)if(E[n]<60)D[n]=weich(D[n],E[n],k);yield}
 return{x0,y0,x1,y1,st,W,H,D,an(x,y){const u=(x-x0)/st,v=(y-y0)/st,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=W-1||j>=H-1)return 60;const a=u-i,b=v-j,n=j*W+i,d=(D[n]*(1-a)+D[n+1]*a)*(1-b)+(D[n+W]*(1-a)+D[n+W+1]*a)*b;return d>11||d<-19?d:d+1.6*wackel(x*3.1,y*3.1)}}}
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const FARBEN={erde:'#efd09a',tritt:'#f8e2b4',rand:'#cfa768',saum:'#5fa544',fuge:'#b99f78',steine:['#ead9bb','#e0cda9','#f1e3c8','#d6c3a3','#e5d3b6','#dccdb9'],kies:['#fff3d6','#cdb48a','#e3cda3','#b9a07a'],gras:['#5cac45','#79c653','#4d9a3d']};
/* g: Kontext in Karteneinheiten, k: Pixel je Einheit, N: Feld aller Wege, B: Feld des Pflasters (oder null)
   o: {kies:0..1, R:Zufall, F:Farben, nass:(x,y)=>true wo kein Gras wächst} */
// Alles Malen läuft in kleinen Schritten (…T sind Generatoren), damit ein Neubau das Spiel nicht anhält.
const ganz=G=>{let r;do r=G.next();while(!r.done);return r.value};
let puffer=null;
function* maleT(g,k,N,B,o){k*=.62;/* Flächen gröber rechnen, Steine und Gras bleiben scharf */const F=Object.assign({},FARBEN,o.F),R=o.R,W=Math.ceil((N.x1-N.x0)*k),H=Math.ceil((N.y1-N.y0)*k),offen=o.nass||(()=>false);
 puffer=puffer||document.createElement('canvas');puffer.width=W;puffer.height=H;const q=puffer.getContext('2d'),I=q.createImageData(W,H),A=I.data,e=hex(F.erde),t=hex(F.tritt),r=hex(F.rand),s=hex(F.saum),f=hex(F.fuge);
 for(let j=0;j<H;j++){if(j%6===0)yield;for(let i=0;i<W;i++){const x=N.x0+i/k,y=N.y0+j/k;const d=N.an(x,y);if(d>7){if(d>24)i+=(d-10)*k*.7|0;continue}const n=(j*W+i)*4,in_=glatt(.7,-.7,d),kern=d<-17?1:d>-3?0:glatt(-6,-13,d+3*wackel(x*1.3+50,y*1.3)),ra=glatt(-4.6,-2.8,d);let c0=e[0]+(t[0]-e[0])*kern,c1=e[1]+(t[1]-e[1])*kern,c2=e[2]+(t[2]-e[2])*kern;
  if(B){const b=glatt(1,-1,B.an(x,y));c0+=(f[0]-c0)*b;c1+=(f[1]-c1)*b;c2+=(f[2]-c2)*b}
  c0+=(r[0]-c0)*ra;c1+=(r[1]-c1)*ra;c2+=(r[2]-c2)*ra;
  // außen ein schmaler dunkler Saum, als läge der Weg etwas tiefer im Gras
  const sa=offen(x,y)?0:.55*glatt(6.5,1.5,d);A[n]=s[0]+(c0-s[0])*in_;A[n+1]=s[1]+(c1-s[1])*in_;A[n+2]=s[2]+(c2-s[2])*in_;A[n+3]=255*Math.max(in_,sa)*(o.aus?o.aus(x,y,B?B.an(x,y):9):1)}}
 yield;q.putImageData(I,0,0);g.drawImage(puffer,N.x0,N.y0,W/k,H/k);yield;
 const fl=(N.x1-N.x0)*(N.y1-N.y0);
 // Trittspuren und Kies
 for(let i=0,m=fl/(o.kies?85:330);i<m;i++){if(i%300===299)yield;const x=N.x0+R()*(N.x1-N.x0),y=N.y0+R()*(N.y1-N.y0),a=R(),b=R(),d=N.an(x,y);if(d>-6||B&&B.an(x,y)<3||o.aus&&o.aus(x,y,9)<.6)continue;if(o.kies){g.fillStyle='rgba(140,108,66,.35)';g.beginPath();g.ellipse(x+.6,y+1,1.6+a*1.9,1.2+a*1.2,b*3,0,7);g.fill();g.fillStyle=F.kies[Math.floor(b*4)]}else g.fillStyle=b<.5?'rgba(255,247,222,.75)':'rgba(203,163,100,.5)';g.beginPath();g.ellipse(x,y,o.kies?1.5+a*1.9:2.5+a*5,o.kies?1.1+a*1.2:1.6+a*1.8,o.kies?b*3:0,0,7);g.fill()}
 if(B)yield*steineT(g,B,F,R);
 if(o.gras!==0)yield*saumT(g,N,F,R,offen)}
// Rundliche Pflastersteine in leicht geschwungenen Reihen, am Rand fehlt mal einer
function* steineT(g,B,F,R){let j=0;for(let y=B.y0-6;y<B.y1+6;y+=14.5,j++){yield;let x=B.x0-10-R()*20;while(x<B.x1+10){const w=15+R()*11,cx=x+w/2,cy=y+7+3.5*Math.sin(cx*.021+1)+(R()-.5)*1.6,a=R(),b=R(),c=R(),d=B.an(cx,cy);x+=w+1.6;if(d>-5||d>-10&&a<.3)continue;
  const u=w/2,v=6.3+c*.7,P=(dx,dy,z)=>{g.beginPath();g.roundRect(cx-u+dx+z,cy-v+dy+z,2*u-2*z,2*v-2*z,[5+b*2,6.5-b*2,5+a*2,6-a]);g.fill()};g.fillStyle='rgba(122,96,62,.55)';P(.4,1.5,0);g.fillStyle=F.steine[Math.floor(b*F.steine.length)];P(0,0,0);if(c<.55){g.fillStyle='rgba(255,255,255,.32)';g.beginPath();g.ellipse(cx-u*.22,cy-v*.42,u*.5,1.7,-.06,0,7);g.fill()}}}}
// Grasbüschel, ein paar Blümchen und Randsteine wachsen über die Kante
function* saumT(g,N,F,R,offen){for(let i=0,m=(N.x1-N.x0)*(N.y1-N.y0)/70;i<m;i++){if(i%300===299)yield;const x=N.x0+R()*(N.x1-N.x0),y=N.y0+R()*(N.y1-N.y0),a=R(),b=R(),d=N.an(x,y);if(d<-.8||d>4||offen(x,y))continue;
  if(a<.06){g.fillStyle='rgba(70,110,50,.45)';g.beginPath();g.ellipse(x+1,y+2,5,3,0,0,7);g.fill();g.fillStyle=b<.5?'#e6dccb':'#cdbfae';g.beginPath();g.ellipse(x,y,4.6,3.4,b,0,7);g.fill();g.fillStyle='rgba(255,255,255,.45)';g.beginPath();g.ellipse(x-1,y-1.2,2,1,0,0,7);g.fill();continue}
  g.lineCap='round';g.lineWidth=2;for(const z of[-1,0,1]){g.strokeStyle=F.gras[(i+z+3)%3];g.beginPath();g.moveTo(x+z*2.4,y+2);g.quadraticCurveTo(x+z*2.8,y-3,x+z*(4+a*2),y-6-b*4+Math.abs(z)*2);g.stroke()}
  if(a>.93){g.fillStyle=b<.5?'#fffaf0':'#ffd45e';for(const[u,v]of[[-3,-7],[4,-5]]){g.beginPath();g.arc(x+u,y+v,2.1,0,7);g.fill()}}}}
// Weicher, leicht unregelmäßiger Fleck
function fleck(g,x,y,a,b,s){g.beginPath();for(let i=0;i<=48;i++){const w=i/48*Math.PI*2,k=(1+.045*Math.sin(w*3+s)+.03*Math.sin(w*5+s*2.3))/Math.pow(Math.pow(Math.abs(Math.cos(w)),3)+Math.pow(Math.abs(Math.sin(w)),3),1/3);g.lineTo(x+Math.cos(w)*a*k,y+Math.sin(w)*b*k)}g.fill()}
window.Weg3D={kurve,feldT,maleT,feld:(...a)=>ganz(feldT(...a)),male:(...a)=>ganz(maleT(...a)),ganz,fleck,FARBEN};
})();
