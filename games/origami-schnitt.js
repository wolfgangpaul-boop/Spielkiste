// Origami: Lochmuster. Das Papier faltet sich, man stanzt Löcher durch alle Lagen, beim Auffalten entsteht das Muster.
// Jedes Rätsel entsteht aus einer Zahl und ist deshalb immer gleich. Läuft auch in Node (Tests).
(function(root){
const K=typeof require!=='undefined'&&typeof module!=='undefined'?require('./origami-kern.js'):root.Kern;
const g=(x,y,a,b)=>K.mitte([x,y],[a,b]);
// Faltfolgen nach Schwierigkeit
const re=g(1,0,-1,0),un=g(0,-1,0,1),ob=g(0,1,0,-1),dl=g(1,-1,-1,1),dr=g(-1,-1,1,1);
const ecke=(x,y)=>g(x,y,0,0),FALTEN=[
 [[re],[un],[dl],[ob]],
 [[re,un],[un,re],[dl,dr],[g(1,0,0,0),g(-1,0,0,0)],[ecke(1,1),ecke(-1,-1)]],
 [[re,un,g(0,0,-1,1)],[ecke(1,1),ecke(-1,-1),ecke(1,-1),ecke(-1,1)],[g(1,0,0,0),g(-1,0,0,0),un],[un,g(1,0,-.5,0)],[re,g(0,1,0,0),g(0,-1,0,0)]],
 [[g(1,0,0,0),g(-1,0,0,0),g(0,1,0,0),g(0,-1,0,0)],[ecke(1,1),ecke(-1,-1),ecke(1,-1),ecke(-1,1),g(.5,0,-.5,0)],[re,g(0,1,0,-.4),g(-1,0,-.3,0)],[dl,g(1,1,0,0),g(-1,-1,0,0)]]];
const FORMEN=['kreis','bluete','blatt','stern','tropfen','herz','raute'];
const zufall=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// Abstand eines Punktes zum Rand eines Vielecks
const rand=(P,p)=>{let d=1e9;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],x=b[0]-a[0],y=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y||1)));d=Math.min(d,Math.hypot(p[0]-a[0]-x*t,p[1]-a[1]-y*t))}return d};
// Punkte, an denen gestanzt werden darf: gleichmäßiges Raster, fern von jeder Kante
function punkte(S,teil,r){const P=S.map(K.tisch),Q=[];for(let j=0;j<teil;j++)for(let i=0;i<teil;i++){const p=[-1+(i+.5)*2/teil,-1+(j+.5)*2/teil];if(!P.some(v=>K.drin(v,...p)))continue;if(P.every(v=>rand(v,p)>=r*1.08))Q.push(p)}return Q}
// Löcher im Papier: für jede Lage unter dem Punkt eine Abbildung von der Lochform auf das Papier
const loecher=(S,p,r)=>S.filter(l=>K.drin(K.tisch(l),...p)).map(l=>K.mal(K.inv(l.T),[r,0,0,r,p[0],p[1]]));
function level(stufe,saat){stufe=Math.max(0,Math.min(3,stufe));const z=zufall(saat*7919+stufe*131+17),F=FALTEN[stufe][Math.floor(z()*FALTEN[stufe].length)],Z=[K.start()];for(const f of F)Z.push(K.falte(Z[Z.length-1],f));const S=Z[Z.length-1];
 let teil=stufe<1?4:stufe<3?6:z()<.5?6:8,r,Q;for(;;){r=teil===4?.135:teil===6?.108:.086;Q=punkte(S,teil,r);if(Q.length>=(stufe<1?6:5)||teil===8)break;teil+=2}
 const zahl=Math.min(Q.length-1,[1+Math.floor(z()*2),2+Math.floor(z()*2),3+Math.floor(z()*2),3+Math.floor(z()*3)][stufe]),W=Q.slice();for(let i=W.length-1;i>0;i--){const j=Math.floor(z()*(i+1));[W[i],W[j]]=[W[j],W[i]]}
 return{F,Z,Q,r,ziel:W.slice(0,zahl),form:FORMEN[Math.floor(z()*FORMEN.length)]}}
// Lochform in ein Zeichenblatt legen (Einheitskreis, nur der Weg)
function weg(c,f){if(f==='bluete'){for(let i=0;i<5;i++){const a=i*Math.PI*.4+Math.PI/2;c.moveTo(Math.cos(a)*.56+.44,Math.sin(a)*.56);c.arc(Math.cos(a)*.56,Math.sin(a)*.56,.44,0,7)}c.moveTo(.45,0);c.arc(0,0,.45,0,7)}
 else if(f==='blatt'){c.moveTo(0,1.12);c.quadraticCurveTo(1.05,0,0,-1.12);c.quadraticCurveTo(-1.05,0,0,1.12)}
 else if(f==='stern'){for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,q=i%2?.5:1.1;c[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}c.closePath()}
 else if(f==='tropfen'){c.moveTo(0,1.15);c.bezierCurveTo(.35,.5,.8,.1,.8,-.3);c.bezierCurveTo(.8,-1.25,-.8,-1.25,-.8,-.3);c.bezierCurveTo(-.8,.1,-.35,.5,0,1.15)}
 else if(f==='herz'){c.moveTo(0,-1);c.bezierCurveTo(-1.5,.1,-.95,1.15,0,.5);c.bezierCurveTo(.95,1.15,1.5,.1,0,-1)}
 else if(f==='raute'){c.moveTo(0,1.1);c.lineTo(.75,0);c.lineTo(0,-1.1);c.lineTo(-.75,0);c.closePath()}
 else{c.moveTo(.9,0);c.arc(0,0,.9,0,7)}}
const api={level,loecher,weg,FALTEN,FORMEN};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Schnitt=api;
})(typeof window!=='undefined'?window:globalThis);
