// Turmsturz: Regeln, Bauten und Physik (Rapier). Läuft auch in Node, damit der Rechenspieler jedes Level prüfen kann.
// Maße in Metern. Der Turm steht um den Nullpunkt, das Katapult bei z = +14, geworfen wird nach −z.
(function(root){
'use strict';
const PI=Math.PI,G=15,DT=1/60,AB={x:0,y:2.9,z:13.6};
const wuerfel=s=>{s=(s*7919+13)%2147483647||1;const f=()=>(s=s*16807%2147483647)/2147483647;f();f();f.z=(a,b)=>a+(b-a)*f();f.i=(a,b)=>a+Math.floor(f()*(b-a+1));f.aus=l=>l[Math.floor(f()*l.length)];return f};
const DICHTE={holz:.55,stein:1.5,glas:.9,tnt:.7,dach:.5};
// Bruchfestigkeit über der Ruhelast (Kraft im Rechenschritt)
const FEST={holz:1500,stein:7600,glas:150,tnt:260,dach:1200};

// ==================== Geschosse ====================
// r Radius, d Dichte, n Anzahl; knall = platzt beim ersten Treffer, feuer = steckt Holz an
// v schneller und flacher, durch = Tempo, das nach einem zerschlagenen Klotz bleibt, wucht = Stoß auf alles rund um den Treffer
const GESCHOSS={stein:{r:.46,d:17,n:1,v:0,durch:.76,wucht:3.6},fass:{r:.46,d:6,n:1,v:-1,durch:.5,wucht:0,knall:1},drei:{r:.35,d:15,n:3,v:0,durch:.7,wucht:1.8},
 kugel:{r:.56,d:32,n:1,v:4,durch:.92,wucht:6},feuer:{r:.42,d:12,n:1,v:1,durch:.6,wucht:2,feuer:1}};

// ==================== Baukasten ====================
class Bau{
 constructor(){this.l=[]}
 // y = Unterkante
 box(m,w,h,d,x,y,z,o){this.l.push(Object.assign({m,w,h,d,x,y:y+h/2,z,a:'box'},o));return y+h}
 fass(x,y,z){this.l.push({m:'tnt',w:.8,h:1,d:.8,x,y:y+.5,z,a:'fass'});return y+1}
 dach(x,y,z,w,h){this.l.push({m:'dach',w,h:h||w*.8,d:w,x,y:y+(h||w*.8)/2,z,a:'dach'});return y+(h||w*.8)}
 // Kisten übereinander
 kisten(m,x,z,y,n,s){s=s||1.1;for(let i=0;i<n;i++)y=this.box(m,s,s,s,x,y,z);return y}
 // Stockwerke: vier Pfosten und eine Platte
 stock(mp,mb,x,z,y,w,d,ph,n){const t=.38;for(let i=0;i<n;i++){for(const a of[-1,1])for(const b of[-1,1])this.box(mp,t,ph,t,x+a*(w/2-t/2-.06),y,z+b*(d/2-t/2-.06));y=this.box(mb,w,.3,d,x,y+ph,z)}return y}
 // Balken kreuzweise
 kreuz(m,x,z,y,w,n,t){t=t||.5;for(let i=0;i<n;i++){const q=(w-t)/2;for(const s of[-1,1])i%2?this.box(m,t,t,w,x+s*q,y,z):this.box(m,w,t,t,x,y,z+s*q);y+=t}return y}
 // Gemauerter viereckiger Turm, je Lage vier Steine im Verband
 ring(m,x,z,y,w,n,h,t){h=h||.65;t=t||.55;for(let i=0;i<n;i++){const q=(w-t)/2,k=w-2*t;for(const s of[-1,1]){if(i%2){this.box(m,t,h,w,x+s*q,y,z);this.box(m,k,h,t,x,y,z+s*q)}else{this.box(m,w,h,t,x,y,z+s*q);this.box(m,t,h,k,x+s*q,y,z)}}y+=h}return y}
 // Wand aus Steinen quer zum Wurf
 wand(m,x,z,y,w,n,h,t,l){h=h||.6;t=t||.7;l=l||1.2;const k=Math.round(w/l);for(let i=0;i<n;i++){if(i%2){this.box(m,l/2,h,t,x-w/2+l/4,y,z);for(let j=0;j<k-1;j++)this.box(m,l,h,t,x-w/2+l*(j+1),y,z);this.box(m,l/2,h,t,x+w/2-l/4,y,z)}else for(let j=0;j<k;j++)this.box(m,l,h,t,x-w/2+l*(j+.5),y,z);y+=h}return y}
 pyramide(m,x,z,y,n,s){s=s||1;for(let i=n;i>0;i--){for(let j=0;j<i;j++)this.box(m,s*.98,s,s,x+(j-(i-1)/2)*s,y,z);y+=s}return y}
}
const kr=(...a)=>a.flatMap(s=>{const[k,n]=s.split('*');return Array(+(n||1)).fill(k)});

// ==================== Handgebaute Level ====================
// [Bau, Geschosse der Reihe nach, Zahl der Würfe für drei Sterne]
const H=[
// Wiese: Holz
[b=>{b.kisten('holz',0,0,0,4,1.25)},'stein',1],
[b=>{b.pyramide('holz',0,0,0,3,1.3)},'stein',2],
[b=>{let y=b.stock('holz','holz',0,0,0,2.8,2.2,1.5,2);b.kisten('holz',0,0,y,1,1.1)},'fass',1],
[b=>{for(const s of[-1,1])b.kisten('holz',s*1.5,0,0,3,1.1);let y=b.box('holz',4.4,.4,1.1,0,3.3,0);b.kisten('holz',0,0,y,2,1)},'drei',2],
[b=>{let y=b.kreuz('holz',0,0,0,2.4,10,.5);b.dach(0,y,0,1.9,1.4)},'feuer stein',2],
[b=>{let y=b.stock('holz','holz',0,0,0,3,2.4,1.5,3);b.dach(0,y,0,2.4,1.6)},'kugel stein',2],
// Glashaus: Glas zerspringt, das Fass kommt dazu
[b=>{let y=b.stock('glas','holz',0,0,0,2.8,2.4,1.5,3)},'stein',1],
[b=>{let y=b.kisten('glas',0,0,0,1,1.3);y=b.kisten('holz',0,0,y,1,1.3);y=b.kisten('glas',0,0,y,1,1.3);b.kisten('holz',0,0,y,2,1.3);for(const s of[-1,1])b.kisten('holz',s*1.9,0,0,2,1.2)},'drei stein',2],
[b=>{let y=b.ring('holz',0,0,0,2.6,6,.7);b.dach(0,y,0,2.5,1.8)},'fass',1],
[b=>{for(const s of[-1,1]){let y=b.stock('glas','holz',s*1.75,0,0,1.7,1.9,1.5,2);b.kisten('holz',s*1.75,0,y,1,1)}b.box('holz',5.4,.35,1.2,0,4.6,0)},'feuer fass',2],
[b=>{let y=b.kreuz('glas',0,0,0,2.5,4,.55);y=b.kreuz('holz',0,0,y,2.5,6,.5);b.dach(0,y,0,1.8,1.4)},'stein feuer',2],
[b=>{let y=b.stock('holz','glas',0,0,0,3.6,2.4,1.4,1);for(const s of[-1,1])b.stock('glas','holz',s*1,0,y,1.5,1.9,1.3,2);y=b.box('holz',3.6,.35,2,0,y+3.2,0);b.dach(0,y,0,2,1.5)},'fass kugel',2],
// Felsental: Stein, Pulverfässer im Turm, Dreierwurf
[b=>{let y=b.ring('stein',0,0,0,2.4,5,.7);b.fass(0,0,0);b.kisten('holz',0,0,y,1,1.6)},'kugel stein',2],
[b=>{for(const x of[-1.7,0,1.7]){const y=b.kisten('stein',x,0,0,x?3:4,1);b.dach(x,y,0,1.1,1)}},'drei stein',2],
[b=>{let y=b.stock('stein','holz',0,0,0,3,2.4,1.5,1);b.fass(0,0,0);y=b.stock('holz','holz',0,0,y,3,2.4,1.5,1);b.fass(0,y-1.8,0);y=b.stock('stein','holz',0,0,y,3,2.4,1.5,1);b.dach(0,y,0,2,1.4)},'stein feuer',2],
[b=>{let y=b.wand('stein',0,0,0,4.8,5,.65,.9,1.2);for(const x of[-1.8,0,1.8])b.kisten('holz',x,0,y,1,.9)},'fass drei',3],
[b=>{let y=b.ring('stein',0,0,0,2.7,4,.65);y=b.box('holz',3.2,.35,3,0,y,0);y=b.stock('glas','stein',0,0,y,2.6,2.3,1.4,1);b.kisten('stein',0,0,y,1,1.2)},'stein fass',2],
[b=>{for(const s of[-1,1]){let y=b.ring('stein',s*1.75,0,0,1.6,5,.7,.5);b.dach(s*1.75,y,0,1.7,1.4)}b.fass(0,0,0);b.box('holz',1.8,.4,1.2,0,1,0);b.fass(0,1.4,0);b.box('holz',1.7,.4,1.2,0,2.4,0)},'stein drei fass',2],
// Brücken
[b=>{for(const s of[-1,1])b.ring('stein',s*2,0,0,1.5,4,.65,.5);let y=b.box('holz',5.6,.4,1.5,0,2.6,0);for(const s of[-1,0,1])b.kisten('holz',s*1.6,0,y,s?1:2,1)},'feuer stein',2],
[b=>{for(const x of[-2.2,0,2.2])b.stock('stein','holz',x,0,0,1.3,1.6,2,1);let y=2.3;for(const s of[-1,1])b.box('holz',2.5,.35,1.4,s*1.28,y,0);y+=.35;b.wand('holz',0,0,y,4.8,3,.7,.6,1.2)},'drei kugel',2],
[b=>{for(const s of[-1,1]){let y=b.stock('holz','stein',s*1.9,0,0,1.6,1.9,1.7,2);b.dach(s*1.9,y,0,1.5,1.3)}b.box('stein',5.4,.3,.9,0,4,-1.5);for(const s of[-1,1])b.box('stein',.6,4,.7,s*1.9,0,-1.5);},'stein feuer',2],
[b=>{for(const s of[-1,1])b.kreuz('holz',s*1.8,0,0,1.7,6,.45);let y=b.box('stein',5.4,.45,1.8,0,2.7,0);for(const s of[-1,1])b.kreuz('holz',s*1.1,0,y,1.5,5,.42);y=b.box('stein',3.8,.4,1.6,0,y+2.1,0);b.fass(0,3.15,0);b.dach(0,y,0,1.7,1.2)},'fass feuer',2],
[b=>{for(const x of[-2.1,0,2.1])b.kisten(x?'stein':'glas',x,0,0,3,1.05);let y=b.box('stein',5.4,.4,1.3,0,3.15,0);y=b.stock('glas','holz',0,0,y,3.4,1.4,1.3,1);b.kisten('holz',0,0,y,2,1)},'stein drei',2],
[b=>{for(const s of[-1,1]){b.ring('stein',s*1.9,0,0,1.6,3,.7,.5);b.fass(s*1.9,0,0)}let y=b.box('holz',5.6,.4,1.6,0,2.1,0);for(const s of[-1,1])b.ring('stein',s*1.9,0,y,1.5,3,.65,.5);y=b.box('holz',5.4,.4,1.5,0,y+1.95,0);b.dach(-1.9,y,0,1.5,1.3);b.dach(1.9,y,0,1.5,1.3)},'fass drei feuer',3],
// Burgen
[b=>{b.wand('stein',0,.2,0,3.6,4,.65,.7,1.2);for(const s of[-1,1]){let y=b.ring('stein',s*2.4,0,0,1.3,6,.7,.45);b.dach(s*2.4,y,0,1.5,1.4)}},'stein kugel',3],
[b=>{let y=b.ring('stein',0,0,0,3.2,3,.8,.6);y=b.box('holz',3.5,.35,3.3,0,y,0);y=b.ring('stein',0,0,y,2.4,3,.7,.5);y=b.box('holz',2.8,.35,2.6,0,y,0);b.dach(0,y,0,2.5,2)},'kugel fass',2],
[b=>{b.windmuehle(0,0)},'feuer fass',2],
[b=>{for(const s of[-1,1]){let y=b.stock('stein','stein',s*2.1,0,0,1.5,1.9,1.5,2);y=b.kisten('holz',s*2.1,0,y,1,1);b.dach(s*2.1,y,0,1.3,1.1)}let y=b.stock('glas','holz',0,0,0,2.2,1.9,1.5,3);b.fass(0,0,0);b.dach(0,y,0,1.9,1.6)},'drei kugel',2],
[b=>{let y=b.kreuz('stein',0,0,0,3,4,.6);b.fass(0,0,0);y=b.box('holz',3.3,.35,3,0,y,0);y=b.stock('glas','stein',0,0,y,2.9,2.4,1.4,1);y=b.kreuz('holz',0,0,y,2.3,4,.5);b.dach(0,y,0,2,1.5)},'stein fass kugel',2],
[b=>{b.wand('stein',0,.3,0,2.4,4,.65,.6,1.2);for(const s of[-1,1]){let y=b.ring('stein',s*2.1,0,0,1.5,5,.7,.5);b.fass(s*2.1,0,0);b.dach(s*2.1,y,0,1.7,1.5)}let y=b.ring('stein',0,-1.6,0,1.9,8,.7,.5);b.dach(0,y,-1.6,2.1,1.8)},'kugel fass feuer',3]
];
// Vorposten: kleine Bauten neben oder vor dem Turm, jeder mit eigener Fahne. [Seite, z, Art]
const PO={6:[[-1,0,0]],7:[[1,.4,0]],9:[[1,0,1]],10:[[-1,1,0]],11:[[-1,0,1]],12:[[1,.3,0]],13:[[1,0,2]],15:[[-1,0,2]],16:[[0,3,0]],17:[[-1,.5,2]],20:[[0,2.8,1]],22:[[0,2.9,0]],24:[[0,3,2]],26:[[-1,0,2],[1,0,1]],27:[[1,.6,1]],29:[[-1,.4,2]]};
Bau.prototype.posten=function(L){const w=Math.max(...this.l.filter(o=>o.a!=='fluegel').map(o=>Math.abs(o.x)+o.w/2)),q=this.l.length;for(const[s,z,a]of L){const x=s*(w+.95);if(a===0)this.kisten('holz',x,z,0,2,1.05);else if(a===1){const y=this.kreuz('holz',x,z,0,1.3,5,.42);this.box('holz',1.45,.22,1.45,x,y,z)}else{let y=0;for(let i=0;i<3;i++)y=this.box('stein',1.1,.8,1.1,x,y,z)}}for(let i=q;i<this.l.length;i++)this.l[i].p=1};
Bau.prototype.windmuehle=function(x,z){let y=this.ring('stein',x,z,0,2.8,3,.75,.55);y=this.box('holz',3,.3,2.9,x,y,z);y=this.ring('holz',x,z,y,2.3,4,.65,.5);y=this.box('holz',2.5,.3,2.4,x,y,z);this.l.push({m:'holz',a:'fluegel',w:4.8,h:4.8,d:.2,x,y:y-1.3,z:z+1.75});y=this.dach(x,y,z,2.5,1.9);return y};

const WELTEN=[
 {name:'Dorfwiese',from:1,to:6,sc:[0,4]},{name:'Glashaus',from:7,to:12,sc:[4,10]},{name:'Felsental',from:13,to:18,sc:[3,1]},{name:'Brückenland',from:19,to:24,sc:[1,6]},{name:'Burgenberg',from:25,to:30,sc:[5,7]},{name:'Weite Welt',from:31,to:1e9,sc:[2,0,8,3,6,10,1,9,4,5,7,11]}];
const HAND=H.length;

// ==================== Erzeugte Level ====================
function misch(n){const R=wuerfel(n*31+7),b=new Bau(),st=Math.min(1,(n-31)/120),MA=()=>R.aus(['holz','holz','stein','glas']);
 const saeule=(x,w,ziel,boden)=>{let y=0,k=0;while(y<ziel&&b.l.length<52){const m=MA(),v=R();if(v<.3){const ph=R.z(1.2,1.7);y=b.stock(m,m==='glas'?R.aus(['holz','stein']):R.aus(['holz','holz','stein']),x,0,y,w,Math.min(2.4,w+.2),ph,1);if(k===0&&w>1.9&&R()<.35)b.fass(x,0,0)}
   else if(v<.6){const l=R.i(2,4);y=b.ring(m==='glas'?'holz':m,x,0,y,w-.1,l,.65,Math.min(.55,w*.3));if(R()<.4)y=b.box('holz',w+.15,.3,w,x,y,0)}
   else if(v<.85)y=b.kreuz(m,x,0,y,w-.1,R.i(3,5),.46);else{const s=Math.min(1.25,w*.8);y=b.kisten(m,x,0,y,R.i(1,2),s)}k++}return y};
 const art=n%4;
 if(art===0){const y=saeule(0,R.z(2.3,3),R.z(4.6,5.6+st));b.dach(0,y,0,R.z(1.7,2.2),R.z(1.2,1.7))}
 else if(art===1){const w=R.z(1.45,1.7),h=R.z(3,4.4);const p=b.l.length;saeule(-1.75,w,h);const T=b.l.slice(p).map(o=>Object.assign({},o,{x:-o.x}));b.l.push(...T);const y=Math.max(...T.map(o=>o.y+o.h/2));const q=b.box(R.aus(['holz','stein']),5.3,.38,1.5,0,y,0);if(R()<.6)b.kisten(MA(),0,0,q,R.i(1,2),1);else for(const s of[-1,1])b.dach(s*1.75,q,0,1.5,1.2)}
 else if(art===2){const w=1.45,q=b.l.length;let y=saeule(-2.1,w,R.z(2.6,3.6));b.dach(-2.1,y,0,1.5,1.2);const T=b.l.slice(q).map(o=>Object.assign({},o,{x:-o.x}));b.l.push(...T);y=saeule(0,2.1,R.z(4.4,5.6));b.dach(0,y,0,1.8,1.5)}
 else{const f=R.i(2,4);let y=b.wand(R.aus(['stein','holz']),0,0,0,4.8,f,.65,.9,1.2);y=b.box('holz',5,.3,1.8,0,y,0);const q=b.l.length;for(const s of[-1,1])b.kreuz(R.aus(['holz','glas']),s*1.3,0,y,1.5,4,.45);y=b.box('holz',4.3,.35,1.6,0,y+1.8,0);b.kisten(MA(),0,0,y,1,1.1)}
 if(n%17===0){b.l.length=0;b.windmuehle(0,0)}
 if(b.l.length&&R()<.7){const w=Math.max(...b.l.filter(o=>o.a!=='fluegel').map(o=>Math.abs(o.x)+o.w/2));b.posten(w<2.1?[[R.aus([-1,1]),R.z(-.3,.8),R.i(0,2)]]:[[0,3,R.i(0,2)]])}
 const mu=['stein','fass','drei','kugel','feuer'];const L=[R.aus(mu),R.aus(mu),R.aus(mu)];return{b,g:L.join(' ')}}

// ==================== Fahnen ====================
// Ziel des Spiels: alle Fahnen müssen fallen. Erst kommen freie Dächer und Spitzen, von oben nach unten und gut verteilt,
// danach Fahnen vorn an der Mauer auf halber Höhe. {i Teil, v: 1 = vorn befestigt}
function fahnen(l,n){const top=Math.max(...l.map(o=>o.y+o.h/2)),F=[],ort=o=>[o.x,o.y+o.h/2],gut=(o,min)=>F.every(f=>{const q=l[f.i],a=ort(o),b=ort(q);return Math.hypot(a[0]-b[0],a[1]-b[1])>min});
 const breit=o=>o.a!=='fluegel'&&o.m!=='glas'&&o.m!=='tnt',frei=l.map((o,i)=>({o,i})).filter(({o})=>breit(o)&&!l.some(q=>q!==o&&q.y-q.h/2>=o.y+o.h/2-.05&&Math.abs(q.x-o.x)<(q.w+o.w)/2-.05&&Math.abs(q.z-o.z)<(q.d+o.d)/2-.05));
 frei.sort((a,b)=>(b.o.y+b.o.h/2)-(a.o.y+a.o.h/2)||a.o.x-b.o.x);
 // Erst die Turmspitze, dann die Vorposten, dann der Rest
 if(frei.length)frei.splice(0,frei.length,frei[0],...frei.slice(1).filter(f=>f.o.p),...frei.slice(1).filter(f=>!f.o.p));for(const{o,i}of frei){if(F.length>=n)break;if(o.y+o.h/2>1.4&&gut(o,1.15))F.push({i,v:0})}
 const vorn=l.map((o,i)=>({o,i})).filter(({o})=>breit(o)&&o.a==='box'&&!o.p&&o.y>.7&&o.y<top*.72&&!l.some(q=>q!==o&&q.z>o.z+.1&&Math.abs(q.x-o.x)<(q.w+o.w)/2-.1&&Math.abs(q.y-o.y)<(q.h+o.h)/2+.5));
 for(const min of[2,1.4]){vorn.sort((a,b)=>Math.abs(a.o.y-top*.45)-Math.abs(b.o.y-top*.45)||a.o.x-b.o.x);for(const{o,i}of vorn){if(F.length>=n)break;if(!F.some(f=>f.i===i)&&gut(o,min))F.push({i,v:1})}}
 return F}

// Tabelle vom Rechenspieler: je Level [Zahl der Fahnen, Würfe für drei Sterne, bester erster Wurf x, h] (turmsturz-daten.js), dahinter bei erzeugten Leveln die Bauzahl
function level(n){let nn=n;const D=root.TurmsturzDaten||[];if(n>HAND&&D.length>HAND)nn=HAND+1+(n-HAND-1)%(D.length-HAND);
 let b,g,ziel=0;if(nn<=HAND){const h=H[nn-1];b=new Bau();h[0](b);if(PO[nn])b.posten(PO[nn]);g=h[1];ziel=h[2]}else{const m=misch(D[nn-1]&&D[nn-1][4]||nn);b=m.b;g=m.g}
 const w=WELTEN.findIndex(w=>n<=w.to),W=WELTEN[w],top=Math.max(...b.l.map(o=>o.y+o.h/2)),d=D[nn-1];
 const par=d?d[1]:ziel||2,zahl=par+(par>2?1:2),f=g.split(' '),mu=Array.from({length:zahl},(_,i)=>f[i%f.length]);
 const gross=b.l.filter(o=>o.a!=='fluegel'),bx=Math.max(...gross.map(o=>Math.abs(o.x)+o.w/2)),bz=Math.max(...gross.map(o=>o.z+o.d/2)),bh=Math.min(...gross.map(o=>o.z-o.d/2));
 return{n,w,sc:W.sc[Math.floor((n-W.from)/(w===5?4:3))%W.sc.length],teile:b.l,top,fahnen:fahnen(b.l,d?d[0]:2),par,muni:mu,tipp:d?[d[2],d[3]]:null,bx,bz,bh,ziel}}

// ==================== Wurf ====================
// x, h = Punkt in der Ebene z = 0, durch den das Geschoss fliegt. Weiter ausholen = schneller und höher.
function wurf(x,h,art){const dx=x-AB.x,dz=AB.z,D=Math.hypot(dx,dz),dy=h-AB.y;let v=14.6+.9*Math.max(-1,h)+(art?GESCHOSS[art].v:0),q;while((q=v**4-G*(G*D*D+2*dy*v*v))<0)v+=.5;const t=Math.atan((v*v-Math.sqrt(q))/(G*D)),c=v*Math.cos(t);return{x:c*dx/D,y:v*Math.sin(t),z:-c*dz/D}}
const bahn=(x,h,t,art)=>{const v=wurf(x,h,art);return{x:AB.x+v.x*t,y:AB.y+v.y*t-G*t*t/2,z:AB.z+v.z*t}};

// ==================== Rechnung ====================
const grp=(m,f)=>(m<<16|f)>>>0;
class Sim{
 constructor(L,ev){const RA=root.RAPIER;this.L=L;this.ev=ev||(()=>{});this.t=0;this.aktiv=false;const w=this.w=new RA.World({x:0,y:-G,z:0});w.timestep=DT;this.q=new RA.EventQueue(true);
  w.createCollider(RA.ColliderDesc.cuboid(60,1,60).setTranslation(0,-1,0).setFriction(.85).setRestitution(.05));
  this.D=[];this.K=[];this.nach=new Map();this.weg=[];this.wucht=[];
  L.teile.forEach((o,i)=>{const fl=o.a==='fluegel',b=w.createRigidBody(RA.RigidBodyDesc.dynamic().setTranslation(o.x,o.y+.001,o.z).setLinearDamping(.05).setAngularDamping(.25));
   const u={i,m:o.m,a:o.a,w:o.w,h:o.h,d:o.d,b,x:o.x,y:o.y,z:o.z,q:[0,0,0,1],p:null,ruhe:0,tot:0};
   const setz=c=>{c.setDensity(DICHTE[o.m]).setFriction(o.m==='glas'?.5:.72).setRestitution(.03).setActiveEvents(RA.ActiveEvents.CONTACT_FORCE_EVENTS).setContactForceEventThreshold(20);const k=w.createCollider(c,b);this.nach.set(k.handle,u)};
   if(fl){for(const r of[0,1]){const c=RA.ColliderDesc.cuboid(o.w/2,.32,.07);if(r)c.setRotation({x:0,y:0,z:Math.SQRT1_2,w:Math.SQRT1_2});setz(c)}
    const anker=w.createRigidBody(RA.RigidBodyDesc.fixed().setTranslation(o.x,o.y,o.z)),j=w.createImpulseJoint(RA.JointData.revolute({x:0,y:0,z:0},{x:0,y:0,z:0},{x:0,y:0,z:1}),anker,b,true);j.configureMotorVelocity(1.1,14);u.gelenk=j;u.frei=1}
   else setz(o.a==='fass'?RA.ColliderDesc.cylinder(o.h/2,o.w/2):o.a==='dach'?RA.ColliderDesc.convexHull(new Float32Array([[-1,-1],[1,-1],[1,1],[-1,1]].flatMap(([a,c])=>[a*o.w/2,-o.h/2,c*o.d/2]).concat([0,o.h/2,0]))):RA.ColliderDesc.cuboid(o.w/2-.004,o.h/2,o.d/2-.004));
   this.D.push(u)});this.F=[];this.offen=L.fahnen.length;
  for(let i=0;i<50;i++)this.schritt();for(const u of this.D){u.p=null;if(!u.gelenk)u.b.sleep()}this.F=L.fahnen.map(f=>{const u=this.D[f.i];return{u,v:f.v,y0:u.y,da:1}});this.aktiv=true;this.still=99;this.t=0}
 lies(u){const p=u.b.translation(),q=u.b.rotation();u.p=u.p||[p.x,p.y,p.z,q.x,q.y,q.z,q.w];u.p[0]=u.x;u.p[1]=u.y;u.p[2]=u.z;u.p[3]=u.q[0];u.p[4]=u.q[1];u.p[5]=u.q[2];u.p[6]=u.q[3];u.x=p.x;u.y=p.y;u.z=p.z;u.q=[q.x,q.y,q.z,q.w]}
 oben(u){const[x,y,z,w]=u.q,a=Math.abs(2*(x*y+w*z)),b=1-2*(x*x+z*z),c=Math.abs(2*(y*z-w*x));if(u.a==='dach')return u.y+Math.max(b*u.h/2,-b*u.h/2+(a*u.w+c*u.d)/2);return u.y+(a*u.w+Math.abs(b)*u.h+c*u.d)/2}
 // Eine Fahne ist gefallen, wenn ihr Stück zerbricht, deutlich absackt oder kippt
 steh(){let n=0;for(const f of this.F){if(!f.da)continue;const u=f.u,[x,,z]=u.q;if(u.tot||u.y<f.y0-Math.min(1,f.y0*.35)||1-2*(x*x+z*z)<.55){f.da=0;this.ev('fahne',f)}else n++}return n}
 // höchste Stelle des Bauwerks; die Windmühlenflügel zählen nicht
 hoch(){let m=0;for(const u of this.D)if(!u.tot&&u.a!=='fluegel')m=Math.max(m,this.oben(u));return m}
 schuss(x,h,art){const RA=root.RAPIER,g=GESCHOSS[art],v=wurf(x,h,art);const L=[];for(let i=0;i<g.n;i++){const s=g.n>1?i-1:0,b=this.w.createRigidBody(RA.RigidBodyDesc.dynamic().setTranslation(AB.x+s*.5,AB.y+(s?0:.25)*(g.n>1),AB.z).setLinvel(v.x+s*.85,v.y+(g.n>1&&!s?.6:0),v.z).setAngvel({x:-6,y:s,z:0}).setCcdEnabled(true).setAngularDamping(.6));
   const k=this.w.createCollider(RA.ColliderDesc.ball(g.r).setDensity(g.d).setFriction(.6).setRestitution(.04).setActiveEvents(RA.ActiveEvents.CONTACT_FORCE_EVENTS).setContactForceEventThreshold(10),b);
   const u={ku:1,art,r:g.r,b,x:0,y:0,z:0,q:[0,0,0,1],p:null,t:0,knall:g.knall,feuer:g.feuer,g,v:[v.x,v.y,v.z],tot:0};const p=b.translation();u.x=p.x;u.y=p.y;u.z=p.z;this.nach.set(k.handle,u);this.K.push(u);L.push(u)}
  this.still=0;this.seit=0;this.treffer=0;return L}
 tote(u){if(u.tot)return;u.tot=1;this.weg.push(u)}
 kraft(h1,h2,F){const a=this.nach.get(h1),b=this.nach.get(h2);if(!this.aktiv){if(a&&!a.ku)a.ruhe=Math.max(a.ruhe,F);if(b&&!b.ku)b.ruhe=Math.max(b.ruhe,F);return}
  for(const[u,o]of[[a,b],[b,a]]){if(!u||u.tot)continue;
   if(u.ku){if(o&&!u.traf){u.traf=1;this.treffer++;this.ev('treffer',u,F);if(u.g.wucht)this.wucht.push(u)}if(o&&u.feuer&&o.m==='holz')this.zuende(o,0);if(u.knall&&(o||u.y<u.r+.1))this.tote(u);continue}
   const ku=o&&o.ku,lim=u.ruhe*1.6+FEST[u.m];
   if(F>lim||u.m==='tnt'&&ku||u.m==='glas'&&ku&&F>60){this.tote(u);if(ku&&!o.knall&&u.m!=='tnt'){const k=u.m==='glas'?Math.min(.97,o.g.durch+.14):u.m==='stein'?o.g.durch*.7:o.g.durch;o.b.setLinvel({x:o.v[0]*k,y:o.v[1]*k,z:o.v[2]*k},true)}}
   else if(F>u.ruhe*1.3+70)this.ev('stoss',u,F);
   if(u.gelenk&&ku&&u.frei){u.frei=0;this.w.removeImpulseJoint(u.gelenk,true);u.gelenk=null}}}
 // Feuer: das Holz brennt, gibt es zweimal an Nachbarn weiter und bricht dann weg
 zuende(u,n){if(u.tot||u.brand||u.m!=='holz'||u.a==='fluegel')return;u.brand=.001;u.glied=n;this.ev('brand',u)}
 brennt(){for(const u of this.D){if(!u.brand||u.tot)continue;const a=u.brand;u.brand+=DT;if(a<.55&&u.brand>=.55&&u.glied<2){let z=0;for(const o of this.D)if(o!==u&&!o.tot&&(o.m==='holz'||o.m==='tnt')&&z<4){const q=.18;if(Math.abs(o.x-u.x)<(o.w+u.w)/2+q&&Math.abs(o.y-u.y)<(o.h+u.h)/2+q&&Math.abs(o.z-u.z)<(o.d+u.d)/2+q){if(o.m==='tnt')this.tote(o);else if(!o.brand){this.zuende(o,u.glied+1);z++}}}}
  if(u.brand>1.5)this.tote(u)}}
 // Wucht des Aufschlags: alles rund um den Treffer bekommt einen Stoß in Flugrichtung
 stossen(u){const w=u.g.wucht,l=Math.hypot(...u.v)||1,R=1.1+w*.17;for(const o of this.D){if(o.tot||o.gelenk)continue;const d=Math.hypot(Math.max(0,Math.abs(o.x-u.x)-o.w/2),Math.max(0,Math.abs(o.y-u.y)-o.h/2),Math.max(0,Math.abs(o.z-u.z)-o.d/2));if(d>R)continue;const m=o.b.mass(),k=(1-d/R)*w*Math.min(m,1.3);o.b.applyImpulse({x:u.v[0]/l*k+(o.x-u.x)*k*.12,y:k*.12,z:u.v[2]/l*k},true)}}
 // Druckwelle
 druck(x,y,z){const R=3.9;this.ev('knall',{x,y,z});for(const u of this.D){if(u.tot)continue;const dx=u.x-x,dy=u.y-y,dz=u.z-z,d=Math.hypot(dx,dy,dz);if(d>R)continue;if(u.gelenk){this.w.removeImpulseJoint(u.gelenk,true);u.gelenk=null;u.frei=0}
   if(u.m==='tnt'){u.zuend=6;continue}if(d<2.9&&u.m==='glas'||d<1.6&&u.m==='holz'){this.tote(u);continue}
   const k=(1-d/R*.75)*13,m=u.b.mass(),f=Math.min(1,1.6/Math.sqrt(m))*m*k,e=1/(d||1);u.b.applyImpulse({x:dx*e*f,y:(dy*e*.8+.45)*f,z:(dz*e-.15)*f},true);u.b.applyTorqueImpulse({x:-dz*f*.12,y:0,z:-dx*f*.12},true)}}
 schritt(){this.t+=DT;this.w.step(this.q);this.q.drainContactForceEvents(e=>this.kraft(e.collider1(),e.collider2(),e.totalForceMagnitude()));
  while(this.wucht.length)this.stossen(this.wucht.shift());this.brennt();
  for(const u of this.D)if(u.zuend&&--u.zuend===0&&!u.tot)this.tote(u);
  while(this.weg.length){const u=this.weg.shift();const p=u.b.translation();if(u.gelenk){this.w.removeImpulseJoint(u.gelenk,true);u.gelenk=null}this.ev('weg',u);this.w.removeRigidBody(u.b);if(u.knall||u.m==='tnt')this.druck(p.x,p.y,p.z)}
  let v=0;for(const u of this.D){if(u.tot)continue;this.lies(u);if(u.a==='fluegel'&&u.gelenk)continue;if(!u.b.isSleeping()){const l=u.b.linvel();v=Math.max(v,Math.abs(l.x)+Math.abs(l.y)+Math.abs(l.z))}if(Math.abs(u.x)>16||u.z<-16||u.z>12.5){this.tote(u)}}
  for(const u of this.K){if(u.tot)continue;u.t+=DT;this.lies(u);const l=u.b.linvel();u.v=[l.x,l.y,l.z];if(u.z<-22||Math.abs(u.x)>20||u.t>7){u.tot=1;this.ev('fort',u);this.w.removeRigidBody(u.b)}else if(!u.traf&&u.y<u.r+.03&&u.t>.3){u.traf=1;this.ev('boden',u);if(u.knall)this.tote(u)}}
  this.tempo=v;this.seit=(this.seit||0)+DT;if(this.aktiv){this.still=v<.25&&!this.D.some(u=>u.brand&&!u.tot)?this.still+1:0;this.hoehe=this.hoch();this.offen=this.steh()}}
 frei(){this.w.free();this.q.free()}
 fliegt(){return this.K.some(u=>!u.tot&&!u.traf)}
}
const api={level,Sim,Bau,wurf,bahn,WELTEN,HAND,GESCHOSS,AB,G,DT,wuerfel,misch};api.fahnen=fahnen;root.TurmsturzKern=api;if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
