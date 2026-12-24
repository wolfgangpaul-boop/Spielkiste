// Origami: die Figuren zum Nachfalten. Alles läuft über den Rechenkern, jede Falte ist eine echte Spiegelung des Papiers.
// Schritt: {t: Satz, p: hier anfassen, q: dorthin ziehen, tu: S=>neuer Stand}. Raute = Papier steht auf der Spitze (Ecken bei ±1).
// Tusche: Augen und Striche am Ende, in Tischkoordinaten: ['a',x,y,r] Auge, ['n',x,y,r] Nase, ['s',[x,y],[cx,cy],[x,y]] Pinselstrich.
(function(root){
const K=typeof require!=='undefined'&&typeof module!=='undefined'?require('./origami-kern.js'):root.Kern;
const R=Math.SQRT1_2,raute=()=>[{p:[[-1,-1],[1,-1],[1,1],[-1,1]],T:K.mal([R,0,0,R,0,0],K.mal(K.dreh(45),[-1,0,0,1,0,0])),n:''}];
const quadrat=(rueck)=>K.start({rueck:rueck!==false});
const F=(t,p,q,o={})=>({t,p,q,o,tu:S=>K.falte(S,o.g||K.mitte(p,q),o)});
const U=(t='Dreh das Papier um.')=>({t,um:1,p:[.55,0],q:[-.55,0],tu:S=>K.wende(S)});
const D=(w,m,t='Dreh das Papier herum.')=>({t,um:2,w,mitte:m||[0,0],tu:S=>K.bewege(S,K.dreh(w,m||[0,0]))});
// Ein Teil dreht sich um einen Punkt (Hals aufrichten)
const drehe=(t,p,w,m,wer)=>({t,p,q:K.ab(K.dreh(w,m),p),dreht:{w,mitte:m},tu:S=>S.map(l=>wer.includes(l.n||'-')?{...l,T0:l.T,m:1,T:K.mal(K.dreh(w,m),l.T)}:{...l,T0:l.T,m:0})});
// Zwei gleiche Falten rechts und links
const sp=a=>[-a[0],a[1]];
const LR=(t1,t2,p,q,o={})=>[F(t1,p,q,o),F(t2,sp(p),sp(q),o)];
// Mehrere Spiegelungen je Lage: fn(Lage) liefert die Liste der Geraden; erst an allen Geraden schneiden, dann bewegen, dann nach rang ordnen
function umbau(S,schnitte,fn,wer){let L=S.map((l,i)=>({...l,T0:l.T,m:0,i}));for(const g of schnitte){const N=[];for(const l of L){if(wer&&!wer(l,l.i)){N.push(l);continue}const[a,b]=K.teile(l,g);if(a)N.push({...a});if(b)N.push({...b})}L=N}
 const O=L.map(l=>{const P=K.tisch(l),m=[0,0];for(const q of P){m[0]+=q[0]/P.length;m[1]+=q[1]/P.length}const r=(!wer||wer(l,l.i))&&fn(l,m)||{};let T=l.T;for(const g of r.g||[])T=K.mal(K.spiegel(g),T);return{...l,T,m:(r.g||[]).length?1:0,n:r.n||l.n,r:r.r===undefined?l.i:r.r}});
 return O.map((l,j)=>[l,j]).sort((a,b)=>a[0].r-b[0].r||a[1]-b[1]).map(a=>{delete a[0].i;delete a[0].r;return a[0]})}
const G=(a,b,p)=>K.durch(a,b,p);
const W2=Math.SQRT2-1; // tan 22,5°

// ---------- Kranich ----------
// Doppeltes Dreieck, zweimal zum Quadrat öffnen, zweimal lang ziehen, Hals und Schwanz, Kopf, Flügel
const kranich=(()=>{const O=[0,0],N=[0,1],Mr=[.5,.5],Ml=[-.5,.5];
 // Lagen nach zwei Falten von unten: A links, B links, B rechts, A rechts (beide rechten liegen auf der linken Hälfte)
 const oeffne=links=>S=>{const y=links?-1:1,x0={n:[y*-1,0],d:0},gl=G(O,[-.5*y,.5],[-y,0]),gr=G(O,[.5*y,.5],[y,0]);
  // oben zwei Lagen: die oberste schwingt auf die andere Seite, beide legen ihre Außenhälfte zur Spitze
  const n=S.length;return umbau(S,[gl],(l,m)=>{const d=n-1-l.i,aussen=K.seite(gl,m)>0;if(d===0)return{g:aussen?[x0,gr]:[x0],r:aussen?1003:1001};if(d===1)return{g:aussen?[gl]:[],r:aussen?1002:1000};return{}},(l,i)=>i>=n-2)};
 // Lang ziehen: obere Klappe. Offene Spitze unten T, geschlossene oben O
 const T=[0,-1],k=(Math.SQRT2-1)/Math.SQRT2,Kr=[k,-k],Kl=[-k,-k],h=G(Kr,Kl,T),tr=G(T,Kr,[.9,-.5]),tl=G(T,Kl,[-.9,-.5]);
 const lang=s=>S=>{const n=S.length;return umbau(S,[h,tr,tl],(l,m)=>{const d=n-1-l.i,unten=K.seite(h,m)>0,re=K.seite(tr,m)>0,li=K.seite(tl,m)>0;
   if(d<2){if(re||li)return{g:[re?tr:tl,h],r:4000,n:'w'+s};if(unten)return{g:[h],r:3000,n:'w'+s};return{r:2500,n:'k'+s}}
   if(d<4&&(re||li))return{g:[re?tr:tl],r:2000,n:'k'+s};if(d<4)return{r:1000,n:'k'+s};return{}},(l,i)=>i>=n-4)};
 // Beine schmaler falten: nur der Körper dieser Seite, die Falte verschwindet unter dem Flügel
 const x=Math.tan(Math.PI/16),X=x/(1+x);
 const schmal=(s,re)=>S=>{const g=G(T,[re*X,-X],[re*.9,-.5]);return umbau(S,[g],(l,m)=>K.seite(g,m)>0?{g:[g],r:S.findIndex(q=>q.n==='w'+s)-.5-l.i*1e-3}:{},l=>l.n==='k'+s)};
 // Gegenfalte nach innen: beide Hälften des Beins klappen zwischen die Körperseiten
 const innen=(re,p,q,von,nach)=>S=>{const g=K.mitte(p,q),A=S.map((l,i)=>l.n.slice(0,2)==='k1'?i:-1),mi=Math.max(...A)+.5;return umbau(S,[g],(l,m)=>K.seite(g,m)>0?{g:[g],r:mi-l.i*1e-3,n:l.n+nach}:{},l=>l.n[0]==='k'&&l.n.slice(2)===von&&(von||K.schwer([l])[0]*re>0))};
 const fl={n:[0,1],d:-.06},hals=[.36,.3],kopf=[.45,.04],schw=[-.46,.24];
 return{name:'Kranich',fluegel:{g:{n:[0,1],d:-.06},vorn:['W2'],hinten:['W1']},start:raute,tusche:[],steps:[
  F('Falte die untere Spitze nach oben.',[0,-1],[0,1]),
  F('Falte die rechte Spitze nach links.',[1,0],[-1,0]),
  {t:'Öffne die obere Tasche und drück sie flach.',p:[-1,0],q:[0,1],tu:oeffne(false)},
  U(),
  {t:'Hier genauso: Tasche öffnen und flach drücken.',p:[1,0],q:[0,1],tu:oeffne(true)},
  D(180),
  {t:'Zieh die obere Spitze lang nach oben.',p:[0,-1],q:[0,.414],tu:lang(1)},
  U(),
  {t:'Auch hier: die Spitze lang nach oben ziehen.',p:[0,-1],q:[0,.414],tu:lang(2)},
  {t:'Falte das rechte Bein schmal.',p:[k,-k],q:[0,-.235],tu:schmal(2,1)},{t:'Und das linke.',p:[-k,-k],q:[0,-.235],tu:schmal(2,-1)},U(),
  {t:'Auf dieser Seite auch: rechts schmal falten.',p:[k,-k],q:[0,-.235],tu:schmal(1,1)},{t:'Und links.',p:[-k,-k],q:[0,-.235],tu:schmal(1,-1)},U(),
  {t:'Zieh den Hals nach oben.',p:[.01,-1],q:hals,tu:innen(1,[0,-1],hals,'','h')},{t:'Zieh den Schwanz nach oben.',p:[-.01,-1],q:schw,tu:innen(-1,[0,-1],schw,'','s')},
  {t:'Knick den Kopf nach vorne.',p:hals,q:kopf,tu:innen(1,hals,kopf,'h','k')},
  {t:'Klapp den Flügel herunter.',o:{wer:l=>l.n==='w2'},p:[0,.414],q:[0,-.534],tu:S=>K.falte(S,fl,{wer:l=>l.n==='w2'}).map(l=>l.m?{...l,n:'W2'}:l)},{t:'Und den hinteren Flügel.',p:[0,.414],q:[0,-.534],tu:S=>K.falte(S,fl,{wer:l=>l.n==='w1',hinten:1}).map(l=>l.m?{...l,n:'W1'}:l)}
 ]}})();

const FIG={
 eis:{name:'Eiswaffel',start:raute,steps:[...LR('Falte die rechte Ecke zur Mitte.','Jetzt die linke Ecke zur Mitte.',[1,0],[0,W2]),F('Klapp die Spitze oben nach hinten.',[0,1],[0,.62],{hinten:1})]},
 hund:{name:'Hund',start:raute,steps:[F('Falte die obere Spitze nach unten.',[0,1],[0,-1]),...LR('Klapp das rechte Ohr herunter.','Und das linke Ohr.',[1,0],[.66,-.72]),F('Falte die Schnauze nach hinten.',[0,-1],[0,-.62],{hinten:1})],
  tusche:[['a',-.2,-.36,.05],['a',.2,-.36,.05],['n',0,-.66,.085],['s',[0,-.7],[-.02,-.78],[-.1,-.78]]]},
 katze:{name:'Katze',start:raute,steps:[F('Falte die untere Spitze nach oben.',[0,-1],[0,1]),F('Falte die Spitze herunter.',[0,1],[0,.36]),...LR('Klapp das rechte Ohr hoch.','Und das linke Ohr.',[1,0],[.5,.98]),U()],
  tusche:[['a',-.19,.38,.05],['a',.19,.38,.05],['n',0,.22,.045],['s',[-.14,.23],[-.24,.27],[-.36,.26]],['s',[-.14,.18],[-.24,.18],[-.34,.13]],['s',[.14,.23],[.24,.27],[.36,.26]],['s',[.14,.18],[.24,.18],[.34,.13]]]},
 tulpe:{name:'Tulpe',start:raute,steps:[F('Falte die untere Spitze nach oben.',[0,-1],[0,1]),...LR('Falte das rechte Blütenblatt hoch.','Und das linke.',[1,0],[.52,.98]),F('Klapp die Ecke unten nach hinten.',[0,0],[0,.16],{hinten:1})]},
 becher:{name:'Becher',start:raute,steps:[F('Falte die untere Spitze nach oben.',[0,-1],[0,1]),F('Falte die rechte Ecke zur linken Kante.',[1,0],[-W2,1-W2]),F('Falte die linke Ecke zur rechten Kante.',[-1,0],[W2,1-W2]),F('Klapp die vordere Spitze nach vorne.',[0,1],[0,2*(1-W2)-1],{nur:1}),F('Und die hintere nach hinten.',[0,1],[0,2*(1-W2)-1],{hinten:1})]},
 hase:{name:'Hase',start:raute,steps:[F('Falte die untere Spitze nach oben.',[0,-1],[0,1]),F('Falte unten einen schmalen Streifen um.',[0,0],[0,.26]),...LR('Klapp das rechte Ohr hoch.','Und das linke Ohr.',[.87,.13],[.2,.98]),U(),F('Falte das Kinn nach hinten.',[0,.13],[0,.3],{hinten:1})],
  tusche:[['a',-.15,.47,.045],['a',.15,.47,.045],['n',0,.33,.04]]},
 helm:{name:'Samuraihelm',start:raute,steps:[F('Falte die obere Spitze nach unten.',[0,1],[0,-1]),...LR('Falte die rechte Ecke nach unten.','Und die linke Ecke.',[1,0],[0,-1]),
  F('Falte die rechte Klappe wieder hoch.',[.02,-1],[.02,0],{g:{n:[0,-1],d:.5},wer:l=>K.schwer([l])[0]>0,nur:2}),F('Und die linke Klappe.',[-.02,-1],[-.02,0],{g:{n:[0,-1],d:.5},wer:l=>K.schwer([l])[0]<0,nur:2}),
  F('Zieh das rechte Horn nach außen.',[0,0],[.62,.1],{nur:2,wer:l=>K.schwer([l])[0]>0}),F('Und das linke Horn.',[0,0],[-.62,.1],{nur:2,wer:l=>K.schwer([l])[0]<0}),
  F('Falte vorne die Spitze hoch.',[0,-1],[0,-.2],{nur:1}),F('Schlag den Rand noch einmal um.',[0,-.6],[0,-.4],{nur:2}),F('Klapp die hintere Spitze nach hinten.',[0,-1],[0,0],{hinten:1})]},
 pinguin:{name:'Pinguin',start:raute,steps:[...LR('Falte den rechten Flügel zur Mitte.','Und den linken Flügel.',[1,0],[.18,.17]),F('Falte die obere Spitze als Schnabel herunter.',[0,1],[0,.3]),F('Klapp die Spitze unten nach hinten.',[0,-1],[0,-.45],{hinten:1})],tusche:[['a',-.09,.53,.03],['a',.09,.53,.03]]},
 herz:{name:'Herz',start:raute,steps:[F('Falte die obere Spitze zur Mitte.',[0,1],[0,0]),F('Falte die untere Spitze bis an die obere Kante.',[0,-1],[0,.5]),...LR('Falte die rechte Seite nach oben.','Und die linke Seite.',[1,0],[.25,.75]),
  ...LR('Rund die rechte Spitze ab.','Und die linke Spitze.',[.25,.75],[.25,.5],{hinten:1}),...LR('Falte die Ecke außen um.','Und auf der anderen Seite.',[.625,.375],[.5,.36],{hinten:1})]},
 wal:{name:'Wal',start:raute,steps:[...LR('Falte die rechte Ecke zur Mitte.','Jetzt die linke Ecke zur Mitte.',[1,0],[0,W2]),F('Falte die obere Spitze herunter.',[0,1],[0,.1]),F('Klapp alles in der Mitte zusammen.',[-.41,.41],[.41,.41]),D(90),F('Zieh den Schwanz nach oben.',[1,0],[.78,.5])],tusche:[['a',-.36,.17,.035],['s',[-.54,.09],[-.44,.04],[-.34,.07]]]},
 fuchs:{name:'Fuchs',start:raute,steps:[F('Falte die obere Spitze nach unten.',[0,1],[0,-1]),...LR('Falte die rechte Ecke nach unten.','Und die linke Ecke.',[1,0],[0,-1]),F('Klapp das rechte Ohr hoch.',[.02,-1],[.5,.3],{wer:l=>K.schwer([l])[0]>0,nur:2}),F('Klapp das linke Ohr hoch.',[-.02,-1],[-.5,.3],{wer:l=>K.schwer([l])[0]<0,nur:2})],tusche:[['a',-.163,-.5,.045],['a',.163,-.5,.045],['n',0,-.9,.06]]},
 bluete:{name:'Blüte',start:raute,steps:[F('Falte die rechte Ecke zur Mitte.',[1,0],[0,0]),F('Falte die obere Ecke zur Mitte.',[0,1],[0,0]),F('Falte die linke Ecke zur Mitte.',[-1,0],[0,0]),F('Falte die untere Ecke zur Mitte.',[0,-1],[0,0]),U(),
  F('Falte wieder alle Ecken zur Mitte.',[.5,.5],[0,0]),F('Die nächste Ecke.',[-.5,.5],[0,0]),F('Und die nächste.',[-.5,-.5],[0,0]),F('Und die letzte.',[.5,-.5],[0,0]),U(),
  ...[[1,1,'Zieh das erste Blütenblatt nach außen.'],[-1,1,'Das nächste Blütenblatt.'],[-1,-1,'Und das nächste.'],[1,-1,'Und das letzte.']].map(([x,y,t])=>F(t,[.01*x,.01*y],[.42*x,.42*y],{nur:1,wer:l=>{const m=K.schwer([l]);return m[0]*x>0&&m[1]*y>0}}))]},
 zikade:{name:'Zikade',start:raute,steps:[F('Falte die untere Spitze nach oben.',[0,-1],[0,1]),...LR('Falte die rechte Ecke hoch.','Und die linke Ecke.',[1,0],[0,1]),F('Klapp den rechten Flügel schräg herunter.',[.02,1],[.36,-.2],{nur:2,wer:l=>K.schwer([l])[0]>0}),F('Und den linken Flügel.',[-.02,1],[-.36,-.2],{nur:2,wer:l=>K.schwer([l])[0]<0}),F('Falte vorne die Spitze herunter.',[0,1],[0,.12],{nur:1}),F('Falte die zweite Spitze herunter.',[0,1],[0,.3],{nur:1}),...LR('Falte die rechte Seite nach hinten.','Und die linke Seite.',[.5,.5],[.06,.36],{hinten:1})],tusche:[['a',-.12,.58,.028],['a',.12,.58,.028]]},
 flieger:{name:'Papierflieger',start:()=>quadrat(),steps:[...LR('Falte die rechte obere Ecke zur Mitte.','Und die linke obere Ecke.',[1,1],[0,0]),...LR('Falte die rechte Kante noch einmal zur Mitte.','Und die linke Kante.',[1,0],[0,1-Math.SQRT2]),F('Klapp alles in der Mitte zusammen.',[-.4,-1],[.4,-1]),D(90),F('Falte den ersten Flügel herunter.',[.99,.41],[.99,-.25],{nur:4})]},
 schwan:{name:'Schwan',start:raute,steps:[...LR('Falte die rechte Ecke zur Mitte.','Jetzt die linke Ecke zur Mitte.',[1,0],[0,W2]),U(),...LR('Falte die rechte Seite noch einmal zur Mitte.','Und die linke Seite.',[2-Math.SQRT2,W2],[0,.531]),
  {t:'Falte die lange Spitze nach oben.',o:{},p:[0,-1],q:[0,.78],tu:S=>K.falte(S,K.mitte([0,-1],[0,.78])).map(l=>l.m?{...l,n:'h'}:l)},{t:'Falte die Spitze als Kopf herunter.',o:{wer:l=>l.n==='h'},p:[0,.78],q:[0,.44],tu:S=>K.falte(S,K.mitte([0,.78],[0,.44]),{wer:l=>l.n==='h'}).map(l=>l.n==='h'&&l.m?{...l,n:'c'}:l)},F('Klapp alles nach hinten zusammen.',[-.12,.0],[.12,.0],{hinten:1}),D(-90),
  drehe('Zieh den Hals nach oben.',[.6,0],100,[-.08,-.03],'hc'),drehe('Zieh den Kopf nach vorne.',K.ab(K.dreh(100,[-.08,-.03]),[.45,-.01]),-62,K.ab(K.dreh(100,[-.08,-.03]),[.6,-.02]),'c')],tusche:[['a',-.25,.622,.014]]},
 haus:{name:'Haus',start:()=>quadrat(),steps:[...LR('Falte die rechte obere Ecke zur Mitte.','Und die linke obere Ecke.',[1,1],[0,0]),...LR('Klapp die rechte Seite nach hinten.','Und die linke Seite.',[1,-.5],[.4,-.5],{hinten:1}),F('Klapp unten einen Streifen nach hinten.',[0,-1],[0,-.6],{hinten:1})],
  tusche:[['c','#7a3f24'],['r',0,-.58,.24,.41],['c','#e9b44a'],['r',-.42,-.36,.2,.2],['r',.42,-.36,.2,.2],['c','#7a3f24'],['r',-.42,-.36,.022,.2],['r',-.42,-.36,.2,.022],['r',.42,-.36,.022,.2],['r',.42,-.36,.2,.022],['c','#e9b44a'],['p',.07,-.58,.018]]},
 fisch:{name:'Fisch',start:raute,steps:[...LR('Falte die rechte Ecke zur Mitte.','Jetzt die linke Ecke zur Mitte.',[1,0],[0,W2]),F('Falte die Spitze unten als Flosse zur Seite.',[0,-1],[.42,-.42]),F('Klapp die Spitze oben nach hinten.',[0,1],[0,.78],{hinten:1}),D(90)],tusche:[['a',-.62,.13,.04]]},
 baer:{name:'Bär',start:raute,steps:[F('Falte die obere Spitze nach unten.',[0,1],[0,-1]),...LR('Falte das rechte Ohr nach oben.','Und das linke Ohr.',[1,0],[.58,.33]),...LR('Rund das rechte Ohr ab.','Und das linke Ohr.',[.58,.33],[.62,.09],{hinten:1}),F('Klapp das Kinn nach hinten.',[0,-1],[0,-.3],{hinten:1})],
  tusche:[['a',-.2,-.2,.045],['a',.2,-.2,.045],['n',0,-.37,.085],['s',[0,-.42],[-.03,-.53],[-.13,-.51]],['s',[0,-.42],[.03,-.53],[.13,-.51]]]},
 brief:{name:'Briefumschlag',start:raute,steps:[...LR('Falte die rechte Ecke zur Mitte.','Jetzt die linke Ecke zur Mitte.',[1,0],[.26,0]),F('Falte die untere Spitze hoch.',[0,-1],[0,.12]),F('Und die obere Spitze als Lasche herunter.',[0,1],[0,-.12])],
  tusche:[['c','#b3372f'],['p',-.047,-.03,.066],['p',.047,-.03,.066],['v',[-.108,-.056],[.108,-.056],[0,-.175]]]},
 eule:{name:'Eule',start:raute,steps:[...LR('Falte die rechte Ecke zur Mitte.','Jetzt die linke Ecke zur Mitte.',[1,0],[0,W2]),F('Falte die obere Spitze herunter.',[0,1],[0,.06]),F('Klapp die Spitze unten nach hinten.',[0,-1],[0,-.3],{hinten:1})],
  tusche:[['e',-.16,.3,.12],['e',.16,.3,.12],['c','#e9a23a'],['v',[-.065,.2],[.065,.2],[0,.05]],['c','#e6d3a4'],...[[-.14,-.08],[0,-.08],[.14,-.08],[-.07,-.21],[.07,-.21],[0,-.34]].map(([x,y])=>['s2',[x-.045,y+.03],[x,y-.06],[x+.045,y+.03]])]},
 schwein:{name:'Schwein',start:raute,steps:[F('Falte die obere Spitze nach unten.',[0,1],[0,-1]),...LR('Klapp das rechte Ohr herunter.','Und das linke Ohr.',[1,0],[.5,-.42]),F('Falte die untere Spitze ein kleines Stück hoch.',[0,-1],[0,-.7]),F('Falte die Schnauze nach oben.',[0,-.85],[0,-.43])],
  tusche:[['a',-.24,-.24,.045],['a',.24,-.24,.045],['p',-.065,-.535,.03],['p',.065,-.535,.03]]},
 frosch:{name:'Frosch',start:raute,steps:[F('Falte die untere Spitze nach oben.',[0,-1],[0,1]),F('Falte die Spitze herunter.',[0,1],[0,.3]),...LR('Falte das rechte Auge hoch.','Und das linke Auge.',[1,0],[.42,.98]),U(),...LR('Rund das rechte Auge ab.','Und das linke Auge.',[.42,.98],[.42,.72],{hinten:1})],
  tusche:[['e',-.4,.7,.075],['e',.4,.7,.075],['s',[-.36,.32],[0,.12],[.36,.32]]]},
 tanne:{name:'Tannenbaum',start:raute,steps:[...LR('Falte die rechte Ecke zur Mitte.','Jetzt die linke Ecke zur Mitte.',[1,0],[0,-W2]),F('Klapp die Spitze unten nach hinten.',[0,-1],[0,-.18],{hinten:1})],
  tusche:[['c','#f0bd4d'],['v',...Array.from({length:10},(_,i)=>{const a=(i*36+90)*Math.PI/180,r=i%2?.05:.115;return[Math.cos(a)*r,.93+Math.sin(a)*r]})],['c','#d8433a'],['p',-.05,.5,.042],['p',.13,.06,.045],['p',-.2,-.26,.045],['c','#f0bd4d'],['p',.06,.27,.042],['p',-.1,.13,.042],['p',.25,-.3,.045],['c','#f6efe0'],['p',.02,-.16,.04]]},
 kranich
};
const api={FIG,umbau,raute,quadrat};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Figuren=api;
})(typeof window!=='undefined'?window:globalThis);
