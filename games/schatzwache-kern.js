// Schatzwache: Regeln ohne Bild (läuft auch in Node). Ein fester Weg, Türme frei daneben, acht Türme mit je drei Ausbauwegen, zwanzig Wellen Goblins.
// Wer die Truhe erreicht, greift sich Beute und rennt denselben Weg zurück. Erst wer damit oben hinausläuft, hat sie wirklich.
// Fällt er vorher, bleibt der Sack liegen, bis ihn der nächste Goblin aufhebt oder die Welle vorbei ist.
(function(G){
'use strict';
// ---------- Karten ----------
// wege: Ecken je Höhle (gemeinsame Strecken deckungsgleich), hart: Faktor auf die Lebenspunkte
// truhe: eine Stelle je Weg (oder eine für alle). ziel: was die Karte besonders macht (karren: eigene Goldkarren kommen den Weg entlang, doppel: zwei Häuptlinge)
// neu: Gegner, die es ab hier gibt. mehr: zusätzliche Gegner je Welle. diebe: Wellen mit Meisterdieb. auf: Aufgabe für den dritten Stern [Zähler, wie viele, Text]
const KARTEN=[
 {name:'Goblinwiese',art:'wiese',hart:1.1,ziel:'truhe',neu:['goblin','flitz','panzer','boss'],auf:['fass',40,'Spreng 40 Goblins mit Fässern'],truhe:[[4.55,7]],wege:[[[-3.7,-11.4],[-3.7,-4.7],[3.7,-4.7],[3.7,1],[-3.7,1],[-3.7,4.5],[-1,4.5],[-1,-2.1],[1.8,-2.1],[1.8,6.9],[3.5,6.9]]],hinder:[[-4.25,-1.7,.95,'teich'],[4.7,3.7,.62,'fels'],[-1.2,-7.2,.6,'fels'],[-4.7,6.9,.62,'fels']]},
 {name:'Winterpass',art:'winter',hart:.95,ziel:'dieb',neu:['dieb'],diebe:[4,9,14,18],auf:['dieb',4,'Fang alle 4 Meisterdiebe'],truhe:[[-1.2,2.7]],wege:[[[3.7,-11.4],[3.7,6.5],[-3.7,6.5],[-3.7,-5],[1,-5],[1,2.7],[-.1,2.7]]],hinder:[[-.6,-7.2,.62,'fels'],[-1.6,-1.7,.95,'teich'],[-4.5,-6.9,.55,'fels']]},
 {name:'Wüstengrab',art:'wueste',hart:.75,ziel:'zwei',neu:['bombe'],auf:['frueh',10,'Starte 10 Wellen früher'],truhe:[[-1.1,7],[1.35,7]],wege:[[[-3.7,-11.4],[-3.7,-4.6],[-1.15,-4.6],[-1.15,-.6],[-3.7,-.6],[-3.7,3.2],[-1.1,3.2],[-1.1,5.9]],[[3.7,-11.4],[3.7,-4.6],[1.35,-4.6],[1.35,-.6],[3.7,-.6],[3.7,3.2],[1.35,3.2],[1.35,5.9]]],hinder:[[-4.3,5.9,.8,'teich'],[4.4,6,.62,'fels'],[.1,-7.2,.62,'fels']]},
 {name:'Feuerberg',art:'vulkan',hart:1.1,ziel:'karren',neu:['schamane'],auf:['karren',12,'Bring 12 Säcke nach Hause'],truhe:[[-.3,7.3]],wege:[[[0,-11.4],[0,-6],[-3.7,-6],[-3.7,-2.4],[3.7,-2.4],[3.7,1.2],[-3.7,1.2],[-3.7,4.6],[3.7,4.6],[3.7,7.3],[.8,7.3]]],hinder:[[2.6,-5.4,1.05,'teich'],[.6,-.6,.72,'teich'],[-1.2,2.9,.7,'teich'],[-4.3,7,.6,'fels']]},
 {name:'Pilzsumpf',art:'sumpf',hart:.98,ziel:'busch',neu:['busch'],mehr:{2:['busch',2],5:['busch',3],8:['busch',3],11:['busch',4],14:['busch',4],17:['busch',5]},auf:['busch',15,'Enttarne 15 Büsche'],truhe:[[.1,.6]],wege:[[[-3.7,-11.4],[-3.7,6.8],[3.7,6.8],[3.7,-5.2],[-1.3,-5.2],[-1.3,-2.2],[.1,-2.2],[.1,-.6]]],hinder:[[1.5,-7.3,.8,'teich'],[2,3.6,.75,'teich'],[-1.9,3.4,.7,'teich']]},
 {name:'Piratenstrand',art:'strand',hart:.88,ziel:'ballon',neu:['ballon'],mehr:{3:['ballon',3],6:['ballon',4],10:['ballon',6]},auf:['sparsam',10,'Bau höchstens 10 Türme'],truhe:[[-3.7,6.9],[3.7,6.9]],wege:[[[0,-11.4],[0,-5.8],[-3.7,-5.8],[-3.7,-1.8],[0,-1.8],[0,2],[-3.7,2],[-3.7,5.8]],[[0,-11.4],[0,-5.8],[3.7,-5.8],[3.7,-1.8],[0,-1.8],[0,2],[3.7,2],[3.7,5.8]]],hinder:[[0,6.4,1.2,'teich'],[4.4,-7.300,.6,'fels'],[-4.4,-7.300,.6,'fels']]},
 {name:'Geisterfriedhof',art:'friedhof',hart:.85,ziel:'wagen',neu:['karren'],mehr:{5:['karren',1],8:['karren',1],12:['karren',1]},auf:['split',30,'Spreng 30 vereiste Goblins'],truhe:[[1.3,6.9]],wege:[[[-3.7,-11.4],[-3.7,-1.9],[-.9,-1.9],[-.9,-5.7],[3.7,-5.7],[3.7,1.3],[-3.7,1.3],[-3.7,6.9],[.2,6.9]]],hinder:[[1.5,-2,.62,'fels'],[1.6,4.200,.8,'teich'],[-1.4,4.200,.5,'fels']]},
 {name:'Zuckerland',art:'zucker',hart:1.0,ziel:'doppel',neu:['schwein'],diebe:[14],auf:['tuer',2,'Halt sie von der Truhe fern'],truhe:[[0,-.55]],wege:[[[-3.7,-11.4],[-3.7,-5.4],[3.7,-5.4],[3.7,6.8],[-3.7,6.8],[-3.7,-2.2],[1.2,-2.2],[1.2,3.1],[-1.500,3.1],[-1.500,1.900],[-1.500,.900]]],hinder:[[.4,-7.3,.8,'teich'],[2.6,-7.300,.5,'fels']]}];
const RUND=.85,ABSTAND=1.36,FELD={x:5.4,o:-7.5,u:7.7},ENG=1.12;let KA=0,WEGE=[],TRUHE=[],HINDER=[];
function legeWeg(E){const W=[],add=(x,z)=>{const l=W[W.length-1];if(l&&Math.hypot(l.x-x,l.z-z)<1e-4)return;W.push({x,z,s:l?l.s+Math.hypot(l.x-x,l.z-z):0})};
 add(...E[0]);for(let i=1;i<E.length-1;i++){const[a,b]=E[i-1],[c,d]=E[i],[e,f]=E[i+1],u=Math.hypot(c-a,d-b),v=Math.hypot(e-c,f-d),p=[c+(a-c)/u*RUND,d+(b-d)/u*RUND],q=[c+(e-c)/v*RUND,d+(f-d)/v*RUND];
  for(let k=0;k<=8;k++){const t=k/8,w=1-t;add(w*w*p[0]+2*w*t*c+t*t*q[0],w*w*p[1]+2*w*t*d+t*t*q[1])}}add(...E[E.length-1]);return W}
const lang=p=>{const W=WEGE[p||0];return W[W.length-1].s};
function karte(i){KA=KARTEN[i]?i:0;const M=KARTEN[KA];WEGE=M.wege.map(legeWeg);TRUHE=M.truhe.map(([x,z])=>({x,z}));HINDER=M.hinder.map(([x,z,r,art])=>({x,z,r,art}))}
karte(0);
function ort(s,o,p){o=o||{};const W=WEGE[p||0];s=Math.max(0,Math.min(W[W.length-1].s,s));let a=0,b=W.length-1;while(b-a>1){const m=a+b>>1;if(W[m].s<=s)a=m;else b=m}const g=W[a],q=W[b],t=(s-g.s)/(q.s-g.s||1);o.x=g.x+(q.x-g.x)*t;o.z=g.z+(q.z-g.z)*t;o.dx=(q.x-g.x)/(q.s-g.s||1);o.dz=(q.z-g.z)/(q.s-g.s||1);return o}
// Alle Wege in Schritten abgelaufen, gemeinsame Strecken nur einmal
function spuren(d,ab){const L=[];WEGE.forEach((W,p)=>{for(let s=ab||0;s<=lang(p);s+=d){const o=ort(s,null,p);if(p&&wegAb(o.x,o.z,1)<.02)continue;o.s=s;o.p=p;L.push(o)}});return L}
// Wo gebaut werden darf: neben dem Weg mit etwas Abstand (unterhalb etwas mehr, weil der Turm im Bild nach oben ragt), nicht im Teich, auf Felsen, an Höhle und Truhe
const wegAb=(x,z,n)=>{let m=99;for(const W of WEGE.slice(0,n))for(let i=1;i<W.length;i++){const p=W[i-1],q=W[i],l=q.s-p.s,t=Math.max(0,Math.min(1,((x-p.x)*(q.x-p.x)+(z-p.z)*(q.z-p.z))/(l*l)));m=Math.min(m,Math.hypot(p.x+(q.x-p.x)*t-x,p.z+(q.z-p.z)*t-z))}return m};
function frei(S,x,z){if(Math.abs(x)>FELD.x||z<FELD.o||z>FELD.u||wegAb(x,z)<ABSTAND||wegAb(x,z-.3)<ABSTAND-.1||TRUHE.some(t=>Math.hypot(x-t.x,z-t.z)<1.55))return false;for(const h of HINDER)if(Math.hypot(h.x-x,h.z-z)<h.r+.5)return false;for(const t of S.T)if(Math.hypot(t.x-x,t.z-z)<ENG)return false;return true}
// Knapp daneben zählt: nächste freie Stelle in Daumennähe
function einrasten(S,x,z,w){if(frei(S,x,z))return{x,z};for(let r=.05;r<=(w||.8);r+=.05)for(let i=0;i<24;i++){const a=i*Math.PI/12,X=x+Math.cos(a)*r,Y=z+Math.sin(a)*r;if(frei(S,X,Y))return{x:X,z:Y}}return null}

// ---------- Türme ----------
// Jeder Turm hat drei Wege mit vier Stufen. Nur zwei Wege lassen sich beginnen, nur einer geht über Stufe 2 hinaus.
// Werte je Stufe: sch, takt mal; r, um, n, kette, brems, starr, brand, bruch, gold, kopf, bt, bs, br dazu; boss mal
const STUFEN=4,KOST=[.6,1,2.2,5],ERF=[0,0,60,200];
const TURM={
 bogen:{name:'Bogen',satz:'Schnell, trifft einen',preis:50,kf:1.35,w:{r:3.1,takt:.68,sch:10,n:1},wege:[
  ['Viele Pfeile',['Flinke Sehne',{takt:.75}],['Doppelschuss',{n:1}],['Dreifach',{n:1,takt:.85}],['Pfeilhagel',{n:3,takt:.6}]],
  ['Starke Pfeile',['Eisenspitzen',{sch:1.5,durch:1}],['Schwere Bolzen',{sch:1.6}],['Balliste',{sch:2.4,r:.4}],['Drachentöter',{sch:3,boss:2}]],
  ['Weitblick',['Ausguck',{r:.5,sicht:1}],['Adlerauge',{r:.6,sch:1.2}],['Brandpfeile',{brand:12}],['Feuerregen',{brand:30,n:1}]]]},
 kanone:{name:'Kanone',satz:'Trifft ganze Gruppen',preis:90,w:{r:2.9,takt:1.8,sch:24,um:.85,n:1},wege:[
  ['Wumms',['Mehr Pulver',{um:.2,sch:1.2}],['Großes Kaliber',{sch:1.6,um:.15}],['Haubitze',{sch:2,um:.3,starr:.3}],['Donnerbüchse',{stoss:.9,sch:2.6,um:.4,starr:.4}]],
  ['Tempo',['Eingespielt',{takt:.8}],['Zündmeister',{takt:.78}],['Doppelrohr',{n:1}],['Dauerfeuer',{takt:.5}]],
  ['Pech',['Langes Rohr',{r:.5}],['Nägel',{sch:1.4}],['Pechkugel',{lache:1,brems:.4}],['Höllenfeuer',{lache:1,brand:40,um:.2}]]]},
 eis:{name:'Eis',satz:'Bremst alle ringsum',preis:80,w:{r:2.4,takt:1.5,sch:5,brems:.38,n:1},wege:[
  ['Kälte',['Raureif',{brems:.1}],['Tiefer Frost',{brems:.1,takt:.9}],['Schockfrost',{starr:.45}],['Eiszeit',{starr:.4,takt:.8}]],
  ['Splitter',['Scharfes Eis',{sch:1.7}],['Eisnadeln',{sch:1.6}],['Eisdornen',{sch:2}],['Gletscher',{sch:3}]],
  ['Weite',['Kalter Hauch',{r:.3}],['Nordwind',{r:.3}],['Spröde',{bruch:.3}],['Schneesturm',{stoss:.45,r:.8,bruch:.3}]]]},
 blitz:{name:'Blitz',satz:'Springt von einem zum nächsten',preis:120,w:{r:2.9,takt:1.25,sch:23,kette:3,n:1},wege:[
  ['Sprünge',['Funkenflug',{kette:1}],['Kettenblitz',{kette:2}],['Gewitter',{kette:3,sch:1.2}],['Weltenblitz',{kette:6,sch:1.5}]],
  ['Starkstrom',['Kupferspule',{sch:1.4}],['Hochspannung',{sch:1.5}],['Entladung',{sch:2}],['Donnergott',{sch:2.4,boss:1.5}]],
  ['Lähmung',['Schneller laden',{takt:.85}],['Hoher Mast',{r:.4,sicht:1}],['Schock',{starr:.25}],['Starre',{starr:.35,takt:.7}]]]},
 drache:{name:'Drache',satz:'Feuer aus der Nähe',preis:130,w:{r:2.4,takt:.25,sch:5.6,brand:7,n:1},wege:[
  ['Glut',['Heißer Atem',{sch:1.4}],['Blaue Flamme',{sch:1.5}],['Lavaglut',{brand:15,sch:1.5}],['Inferno',{sch:2.2,brand:30}]],
  ['Langer Atem',['Tiefe Lunge',{r:.3}],['Feuerstrahl',{r:.3}],['Feuerwalze',{r:.4,sch:1.4}],['Feuerring',{ring:1,sch:1.5}]],
  ['Wut',['Gereizt',{takt:.85}],['Wütend',{takt:.85}],['Rasend',{takt:.75}],['Drachenzorn',{takt:.5}]]]},
 moerser:{name:'Mörser',satz:'Trifft überall auf der Karte',preis:170,w:{r:99,takt:3.4,sch:42,um:1.05,n:1},wege:[
  ['Brocken',['Dicke Brocken',{um:.2}],['Schwere Last',{sch:1.5}],['Felssturz',{um:.3,sch:1.6}],['Vulkan',{lache:2,sch:2.2,um:.4,brand:40}]],
  ['Takt',['Geölt',{takt:.82}],['Zweiter Mann',{takt:.8}],['Doppelmörser',{n:1}],['Trommelfeuer',{takt:.5}]],
  ['Erdbeben',['Erschütterung',{starr:.2}],['Zäher Schlamm',{brems:.35}],['Beben',{starr:.4}],['Erdrutsch',{starr:.5,sch:1.6}]]]},
 mine:{name:'Goldmine',satz:'Bringt Gold nach jeder Welle',preis:150,w:{r:2.3,gold:32},wege:[
  ['Stollen',['Zweite Lore',{gold:14}],['Tiefer Schacht',{gold:20}],['Goldader',{gold:50}],['Schatzkammer',{gold:120}]],
  ['Kopfgeld',['Steckbrief',{kopf:.25}],['Prämie',{kopf:.25}],['Kopfjäger',{kopf:.5}],['Königslohn',{kopf:1}]],
  ['Wache',['Nachtwächter',{wache:1,sicht:1}],['Zweite Wache',{sch:1.8}],['Wachtrupp',{sch:2,n:1}],['Leibgarde',{sch:2.4,takt:.6}]]]},
 trommel:{name:'Trommel',satz:'Feuert Türme ringsum an',preis:150,w:{r:2.2,bt:.12},wege:[
  ['Rhythmus',['Zweiter Schlag',{bt:.06}],['Marsch',{bt:.07}],['Sturmtakt',{bt:.12}],['Kriegsrausch',{bt:.18}]],
  ['Mut',['Zuruf',{bs:.1}],['Schlachtruf',{bs:.12}],['Heldenlied',{bs:.22}],['Königshymne',{bs:.45}]],
  ['Fernruf',['Große Trommel',{r:.4}],['Echo',{r:.4}],['Späher',{br:.4}],['Alphorn',{tanz:1,r:.7,br:.5}]]]}};
const PZ=q=>Math.round(q*100)+'\u00a0%';
function satz(e){const L=[];for(const k in e){const v=e[k];L.push(k==='sch'?(v>=2&&v%1===0?v+'× Schaden':'Schaden +'+PZ(v-1)):k==='takt'?'Tempo +'+PZ(1/v-1):k==='r'?'Reicht weiter':k==='um'?'Größerer Knall':k==='n'?(v>1?'+'+v+' Schüsse':'+1 Schuss'):k==='kette'?'+'+v+(v>1?' Sprünge':' Sprung'):k==='brems'?'Bremst um '+PZ(v)+' mehr':k==='starr'?'Hält kurz fest':k==='brand'?'Setzt in Brand':k==='bruch'?'Ziele leiden +'+PZ(v):k==='gold'?'+'+v+' Gold je Welle':k==='kopf'?'Beute nahe +'+PZ(v):k==='wache'?'Mine schießt':k==='bt'?'Tempo nahe +'+PZ(v):k==='bs'?'Schaden nahe +'+PZ(v):k==='br'?'Türme nahe sehen weiter':k==='durch'?'Durchschlägt Rüstung':k==='ring'?'Feuer rundum':k==='boss'?v+'× gegen Häuptling':k==='stoss'?'Stößt Goblins zurück':k==='lache'?(v>1?'Lava bleibt liegen':'Pech bleibt liegen, Feuer zündet es an'):k==='sicht'?'Erkennt Getarnte':k==='tanz'?'Goblins müssen tanzen':'')}return L.slice(0,e.lache&&e.lache<2?1:2).join(', ')}
const ZIELE=['vorn','stark','nah'],ZNAME={vorn:'Vorderster',stark:'Stärkster',nah:'Nächster'};

// Stufe 4 ist die Ultimate-Stufe: Der Turm lädt im Kampf eine eigene Kraft auf, ausgelöst wird sie von Hand
const ULADE=32,ULT={bogen:['Pfeilregen','Pfeile auf jeden Goblin'],kanone:['Bombenreihe','Sechs Kugeln auf den Weg'],eis:['Eiszauber','Alle Goblins frieren fest'],blitz:['Blitzsturm','Trifft jeden Goblin'],drache:['Feuersturm','Röstet alle weit ringsum'],moerser:['Meteor','Ein Brocken auf den dicksten Haufen'],mine:['Goldregen','Gold für dich, und die Goblins gaffen'],trommel:['Vollgas','Alle Türme schießen doppelt so schnell']};
const spitze=t=>t.w.includes(STUFEN);
function ultra(S,t){if(!t||S.aus||!(t.kraft>=1))return false;const F=S.F.filter(f=>!f.tot&&f.s>.5);if(!F.length)return false;const W=t.W,P=(W.sch||0)*(t.a==='bogen'?W.n:1)/(W.takt||1),a=t.a,E={t:'ultra',id:t.id,a,P:[]};t.kraft=0;S.E.push(E);
 if(a==='bogen')F.slice(0,45).forEach((f,i)=>S.K.push({f,x0:f.x-1.2,z0:f.z-3.5,x:f.x,z:f.z,t:-i*.03,d:.35,W:{sch:P*1.2,boss:W.boss,brand:W.brand,durch:1},von:t,a:'bogen',l:4}));
 else if(a==='kanone'){const f=F.filter(f=>!ART[f.a].luft).concat(F).slice(0,Math.max(1,F.filter(f=>!ART[f.a].luft).length)).sort((x,y)=>y.s-x.s)[0];for(let i=0;i<6;i++){ort(f.s+(2-i)*.95,O,f.p);S.K.push({x0:t.x,z0:t.z,x:O.x,z:O.z,t:-i*.13,d:.5,W:{sch:P*1.3,um:1.15,starr:.6,boss:1},von:t,a,l:4})}}
 else if(a==='moerser'){let b=F[0],bn=0;for(const f of F){if(ART[f.a].luft)continue;const n=F.filter(g=>Math.hypot(g.x-f.x,g.z-f.z)<2.2).length;if(n>bn){bn=n;b=f}}S.K.push({x0:t.x,z0:t.z,x:b.x,z:b.z,t:0,d:1,W:{sch:P*7,um:2.4,brand:W.brand,boss:1,kr:1},von:t,a,l:9})}
 else if(a==='eis')for(const f of F){const B=ART[f.a].boss;f.starr=B?1.2:3.2;f.immun=f.starr+1;f.brems=Math.max(f.brems,W.brems);f.bz=5;f.bruch=Math.max(f.bruch,.25)}
 else if(a==='mine'){S.gold+=E.g=40+2*S.welle;for(const f of F)if(!ART[f.a].boss)f.greift=Math.max(f.greift||0,2.2)}
 else if(a==='trommel')S.rausch=7;
 else for(const f of F)if(a==='blitz'||Math.hypot(f.x-t.x,f.z-t.z)<5){E.P.push([f.x,f.z,f.a]);treffe(S,f,P*(a==='blitz'?1.6:2),a,t.x,t.z,{sch:1,boss:W.boss,brand:a==='drache'?W.brand*1.5:0,durch:1},t)}
 return true}

const KRACH={bogen:9,kanone:6,moerser:4,eis:6,blitz:7,drache:24,mine:9};
// ---------- Forschung ----------
const FORSCHUNG=[
 {name:'Türme',L:[['Scharfe Klingen','Bogen trifft mit 10,8 statt 10',1,{sch:.08},'Schaden +8 %'],['Guter Ausguck','Alle Türme sehen ein Stück weiter',1,{r:.18},'Mehr Reichweite'],['Werkbank','Kanone ausbauen: 50 statt 55 Gold',2,{billig:.1},'Ausbau −10 %'],['Flinke Hände','In 10 Sekunden 16 statt 15 Pfeile',2,{takt:.08},'Tempo +8 %'],['Meisterschule','Die Stufen 3 und 4 kommen doppelt so früh',3,{lehre:1},'Lernen 2×']]},
 {name:'Fässer',L:[['Kurze Lunte','Neues Fass nach 14 statt 18 Sekunden',1,{fassT:.25},'Lädt schneller'],['Dickes Fass','Das Fass erwischt mehr Goblins auf einmal',1,{fassUm:.3},'Größerer Knall'],['Klebriges Pech','Wer den Knall überlebt, läuft kurz viel langsamer',2,{fassP:1},'Klebt fest'],['Fassvorrat','Du kannst zwei Fässer direkt nacheinander werfen',2,{fassN:1},'Zwei Fässer'],['Donnerfass','Fässer treffen viel härter',3,{fassS:.7},'Schaden +70 %']]},
 {name:'Schatz',L:[['Taschengeld','Du startest mit 230 statt 170 Gold',1,{gold:60},'Start +60 Gold'],['Guter Händler','Bogen verkaufen: 40 statt 30 Gold',1,{erloes:.2},'Verkauf 80 %'],['Fette Beute','Goblins lassen 11 statt 10 Gold fallen',2,{beute:.1},'Beute +10 %'],['Schwere Säcke','Wer Beute trägt, läuft 20 % langsamer davon',2,{dieb:.2},'Lahme Diebe'],['Zweiter Schatz','Du startest mit zwölf statt zehn Herzen',3,{saecke:2},'12 Herzen']]}];
// Neue Türme kommen auch aus der Forschung: Punkte je Turm
const TURMPUNKTE={blitz:1,drache:1,moerser:2,mine:2,trommel:2};
const bonusse=f=>{const B={};FORSCHUNG.forEach((z,i)=>z.L.forEach((q,j)=>{if(j<((f||[])[i]||0))for(const k in q[3])B[k]=(B[k]||0)+q[3][k]}));return B};
// Rang: Erfahrung je geschaffter Welle. Jeder Rang bringt einen Forschungspunkt
const rangAb=r=>r<7?50*r*(r-1):1500+(r-6)*500,rang=e=>{let r=1;while(e>=rangAb(r+1))r++;return r},
 // Bis Fassung 7 ging es mehr als doppelt so schnell: alte Erfahrung umrechnen, Rang und Balken bleiben gleich
 altAb=r=>r<7?20*r*(r-1):600+(r-6)*220,erfNeu=e=>{let r=1;while(e>=altAb(r+1))r++;return Math.ceil(rangAb(r)+(e-altAb(r))/(altAb(r+1)-altAb(r))*(rangAb(r+1)-rangAb(r)))},erfWelle=w=>10+3*w;

// ---------- Goblins ----------
const ART={goblin:{hp:32,v:1.45,gold:4,b:1},flitz:{hp:22,v:2.6,gold:4,b:1},panzer:{hp:95,v:1.02,gold:9,b:1,panzer:8},bombe:{hp:60,v:1.25,gold:8,b:1},schamane:{hp:85,v:1.15,gold:12,b:1},karren:{hp:620,v:.85,gold:28,b:2,panzer:6},busch:{hp:70,v:1.05,gold:12,b:1},schwein:{hp:70,v:2.1,gold:8,b:1},ballon:{hp:62,v:1.3,gold:10,b:1,luft:1},dieb:{hp:420,v:1.75,gold:45,b:2},boss:{hp:2600,v:.7,gold:150,b:6,boss:1}};
const WELLE=[
 [['goblin',7,1,0]],
 [['goblin',10,.7,0]],
 [['goblin',6,.7,0],['flitz',5,.6,1.5]],
 [['goblin',14,.45,0]],
 [['panzer',3,1.6,0],['goblin',9,.5,1],['busch',1,1,1]],
 [['flitz',9,.35,0],['schwein',2,1.5,1],['bombe',1,1,1],['goblin',8,.4,.3]],
 [['goblin',12,.35,0],['bombe',2,.8,.5],['panzer',4,1.1,1]],
 [['schamane',2,1.5,0],['goblin',16,.35,.2],['busch',2,2,1]],
 [['flitz',22,.25,0],['panzer',4,1,1.5],['ballon',3,.9,1]],
 [['goblin',10,.35,0],['karren',1,1,2],['flitz',10,.35,3]],
 [['panzer',9,.8,0],['schamane',2,1,.5]],
 [['bombe',6,.8,0],['schwein',4,.9,.5],['goblin',18,.25,1]],
 [['flitz',30,.18,0],['schamane',3,.8,1],['panzer',5,.8,1],['ballon',5,.8,1]],
 [['karren',2,4,0],['goblin',18,.25,2]],
 [['panzer',14,.6,0],['bombe',4,.7,1],['schamane',3,.8,.5]],
 [['goblin',34,.16,0],['busch',4,1.2,1],['flitz',14,.2,1],['ballon',6,.7,1]],
 [['karren',3,3,0],['schwein',8,.5,1],['panzer',6,.6,1]],
 [['flitz',40,.13,0],['schamane',5,.7,1],['bombe',5,.6,1],['ballon',8,.6,1]],
 [['karren',4,2.5,0],['panzer',14,.5,1],['schamane',4,.6,0]],
 [['goblin',20,.25,0],['boss',1,1,3],['karren',2,3,5],['flitz',20,.25,2],['panzer',10,.6,2],['goblin',25,.2,1]]];
// Schwierigkeit: -1 leicht, 0 normal, 1 schwer
const GRAD=h=>h<0?.78:1+.3*h;
const ST=[.108,.0155,1.35],staerke=(w,h)=>(1+ST[0]*w+ST[1]*w*w)*GRAD(h),PAUSE=9,FASS={laden:18,um:1.35};

// ---------- Spielstand ----------
function neu(h,f){const B=bonusse(f),N=10+(B.saecke||0);return{h:h||0,B,N,zeit:0,gold:170+(B.gold||0),schatz:N,weg:0,welle:0,frist:null,offen:false,plan:[],T:[],F:[],K:[],fass:1,fassN:1+(B.fassN||0),E:[],nr:0,tnr:1,aus:0,tot:0,lehre:{},P:[],L:[],W:null,z:{fass:0,dieb:0,frueh:0,karren:0,split:0,sparsam:0,tuer:0,busch:0}}}
const kopie=S=>({v:3,k:KA,h:S.h,gold:S.gold,weg:S.weg,welle:S.welle,tot:S.tot,zeit:S.zeit,Z:Object.assign({},S.z),T:S.T.map(t=>({a:t.a,x:t.x,z:t.z,w:t.w.slice(),wert:t.wert,ziel:t.ziel}))});
function laden(k,f){const S=neu(k.h,f);S.gold=k.gold;S.weg=k.weg;S.schatz=S.N-k.weg;S.welle=k.welle;S.tot=k.tot;S.zeit=k.zeit;Object.assign(S.z,k.Z||{});for(const t of k.T){if(!frei(S,t.x,t.z)){S.gold+=t.wert;continue}/* Karte hat sich geändert: Geld zurück */const n=turm(S,t.a,t.x,t.z);n.w=t.w.slice();n.wert=t.wert;n.ziel=t.ziel||'vorn';S.T.push(n)}rechne(S);if(S.T.length)S.frist=6;return S}
const turm=(S,a,x,z)=>({id:S.tnr++,a,x,z,w:[0,0,0],wert:TURM[a].preis,lad:.25,winkel:0,taub:0,ziel:'vorn',tat:0,seit:-99});
// Werte eines Turms aus Grundwerten, Ausbauten, Forschung und Trommeln in der Nähe
function werte(S,t){const W=Object.assign({n:0,um:0,kette:0,brems:0,starr:0,brand:0,bruch:0,gold:0,kopf:0,bt:0,bs:0,br:0,boss:1,durch:0,ring:0,wache:0,sch:0,takt:1,stoss:0,lache:0,tanz:0,sicht:0},TURM[t.a].w);if(t.a==='mine'){W.sch=9;W.takt=.8;W.n=1}
 t.w.forEach((l,i)=>{for(let k=1;k<=l;k++){const e=TURM[t.a].wege[i][k][1];for(const q in e)if(q==='sch'||q==='takt'||q==='boss')W[q]*=e[q];else W[q]+=e[q]}});
 W.sch*=1+(S.B.sch||0);W.takt/=1+(S.B.takt||0);if(W.r<50)W.r+=S.B.r||0;return W}
function rechne(S){for(const t of S.T)t.W=werte(S,t);const D=S.T.filter(t=>t.a==='trommel');for(const t of S.T){if(t.a==='trommel')continue;let bt=0,bs=0,br=0;for(const d of D)if(Math.hypot(d.x-t.x,d.z-t.z)<d.W.r+.3){bt=Math.max(bt,d.W.bt);bs=Math.max(bs,d.W.bs);br=Math.max(br,d.W.br)}t.W.takt/=1+bt;t.W.sch*=1+bs;if(t.W.r<50)t.W.r+=br;t.an=bt>0}}
const finde=(S,id)=>S.T.find(t=>t.id===id);
function baue(S,a,x,z){const p=TURM[a].preis;if(S.gold<p||S.aus||!frei(S,x,z))return null;S.gold-=p;const t=turm(S,a,x,z);t.seit=S.zeit;S.T.push(t);S.z.sparsam=Math.max(S.z.sparsam,S.T.length);rechne(S);if(S.frist==null&&!S.welle)S.frist=8;return t}
// Darf Weg i weiter? null = ja, sonst der Grund
function sperre(S,t,i){const l=t.w[i];if(l>=STUFEN)return'voll';if(!l&&t.w.filter(Boolean).length>1)return'zu';if(l>=2&&t.w.some((q,j)=>j!==i&&q>2))return'zu';if((S.lehre[t.a]||0)<ERF[l])return'lernen';return null}
const kostet=(S,t,i)=>Math.round(TURM[t.a].preis*(TURM[t.a].kf||1)*KOST[t.w[i]]*(1-(S.B.billig||0))/5)*5;
function steigere(S,t,i){if(sperre(S,t,i)||S.aus)return false;const p=kostet(S,t,i);if(S.gold<p)return false;S.gold-=p;t.wert+=p;t.w[i]++;if(t.w[i]===STUFEN)t.kraft=1;t.taub=0;rechne(S);return true}
// Gerade erst gesetzt und verrutscht? Dann gibt es alles zurück
const erloes=(S,t)=>S.zeit-t.seit<5&&!t.w.some(Boolean)?t.wert:Math.round(t.wert*(.6+(S.B.erloes||0)));
function verkaufe(S,t){if(S.aus)return 0;const g=erloes(S,t);S.gold+=g;S.T=S.T.filter(q=>q!==t);rechne(S);return g}
// Die Karte mischt ihre Besonderheit in die Wellen: Meisterdiebe, Goldkarren oder einen zweiten Häuptling
const WAGEN=[3,7,11,15,18];
// Was es auf dieser Karte noch nicht gibt, kommt als gleich starker Trupp aus Bekannten
const kennt=a=>KARTEN.slice(0,KA+1).some(k=>k.neu.includes(a)),STATT={bombe:[['goblin',2]],schamane:[['panzer',1]],busch:[['goblin',2]],schwein:[['flitz',3]],karren:[['panzer',3],['goblin',4]],ballon:[]},PLAN={};
const plan=w=>PLAN[KA+'.'+w]||(PLAN[KA+'.'+w]=(()=>{const M=KARTEN[KA],L=[];for(const q of WELLE[w]){if(M.ziel==='doppel'&&w===9&&q[0]==='karren')continue;const[a,n,d,v]=q;if(kennt(a)){L.push(q);continue}STATT[a].forEach(([b,m],i)=>L.push([b,n*m,Math.max(.18,d/m),i?.3:v]))}if(M.mehr&&M.mehr[w])L.push([...M.mehr[w],1.1,1]);if(M.ziel==='doppel'&&w===9)L.push(['boss',1,1,2]);return L})());
function besonderes(S){const M=KARTEN[KA];if(M.diebe&&M.diebe.includes(S.welle)&&S.schatz>0){const f=goblin(S,'dieb',S.welle-1,lang(0),0);f.zur=1;f.beute=Math.min(2,S.schatz);S.schatz-=f.beute;f.greift=.9;S.E.push({t:'dieb',f})}
 if(M.ziel==='karren'&&WAGEN.includes(S.welle)){S.W={s:0,n:4,p:0,x:WEGE[0][0].x,z:WEGE[0][0].z,dx:0,dz:1,v:0};S.E.push({t:'wagen',W:S.W})}}
// Nächste Welle; wer sie früher ruft, bekommt für die gesparte Zeit Gold
const bonus=S=>S.welle&&S.frist>1?Math.ceil(S.frist*1.5):0;
function rufe(S){if(S.welle>=WELLE.length||S.frist==null||S.aus)return false;const b=bonus(S);S.gold+=b;if(b)S.z.frueh++;let t=S.zeit;for(const[a,n,d,v]of plan(S.welle)){t+=v;for(let i=0;i<n;i++){S.plan.push([t,a,S.welle]);t+=d}}S.plan.sort((x,y)=>x[0]-y[0]);S.welle++;S.frist=null;S.offen=true;S.E.push({t:'welle',n:S.welle,b});besonderes(S);return true}
// Ist eine Welle ganz draußen, gibt es Lohn, Gold aus den Minen und Erfahrung, aufgeteilt auf die Turmarten auf dem Feld
function lohn(S){S.offen=false;heim(S);const L=[],g=20+S.welle*3;S.gold+=g;for(const t of S.T)if(t.W.gold){S.gold+=t.W.gold;L.push([t.id,t.W.gold])}const e=Math.round(erfWelle(S.welle)*(S.h>0?1.3:1)),A=[...new Set(S.T.map(t=>t.a))];for(const a of A)S.lehre[a]=(S.lehre[a]||0)+e/A.length*1.6*(1+(S.B.lehre||0));S.E.push({t:'lohn',g,L,erf:e})}
// Beute fällt auf den Weg. Wer als Nächster vorbeikommt, hebt sie auf und dreht um. Nach der Welle räumen die Bewohner auf
function verliert(S,f){const s=Math.max(.6,f.s);ort(s,O,f.p);S.L.push({p:f.p,s,x:O.x,z:O.z,n:f.beute,t:0,wer:f.nr});f.beute=0}
function hebt(S,f){for(const l of S.L)if(!l.weg&&l.wer!==f.nr&&l.t>.35&&Math.hypot(l.x-f.x,l.z-f.z)<.5){l.weg=1;f.beute=l.n;f.zur=1;f.greift=.4;S.E.push({t:'hebt',f,n:l.n});return}}
function heim(S){for(const l of S.L)if(!l.weg){S.schatz+=l.n;l.weg=1;S.E.push({t:'zurueck',x:l.x,z:l.z,p:l.p,n:l.n})}S.L=[]}
function goblin(S,a,w,s,p){const A=ART[a],hp=A.hp*(A.boss?(w<10?.42:ST[2])*GRAD(S.h):staerke(w,S.h))*KARTEN[KA].hart,wg=p==null?(A.boss?0:S.nr%WEGE.length):p;const f={nr:S.nr++,a,w,s:s||0,hp,max:hp,p:wg,x:WEGE[wg][0].x,z:WEGE[wg][0].z,dx:0,dz:1,brems:0,bz:0,starr:0,immun:0,brand:0,brz:0,bruch:0,zur:0,beute:0,stampf:5,wund:0,tarn:a==='busch'?1:0,quer:((S.nr*37)%7-3)*.08};S.F.push(f);return f}
// Nur Bogen, Blitz, Drache und Wache kommen an Ballons heran
const BODEN={kanone:1,moerser:1,eis:1,knall:1};
function treffe(S,f,d,art,x,z,W,t){if(f.tot||f.a==='ballon'&&BODEN[art])return;const A=ART[f.a];if(A.panzer&&(art==='bogen'||art==='drache')&&!(W&&W.durch))d=Math.max(d*.3,d-A.panzer*(1+.08*f.w));d*=1+f.bruch;if(S.alm)d*=1+(S.alm[f.a]||0)*.05;if(f.tarn&&art!=='eis')enttarne(S,f);
 // Vereist und dann ein dicker Schlag: der Goblin zersplittert, die Splitter treffen die Nachbarn
 let split=0;if((art==='kanone'||art==='knall')&&(f.brems>0||f.starr>0)&&!f.sp){d*=A.boss?1.15:1.5;split=1}
 if(A.boss&&W)d*=W.boss;if(t)t.tat+=Math.min(d,f.hp);f.hp-=d;f.wund=.12;
 if(W&&f.hp>0){if(W.brems){f.brems=Math.max(f.brems,W.brems);f.bz=1.7}if(W.brand){f.brand=Math.max(f.brand,W.brand);f.brz=2.5}if(W.bruch){f.bruch=Math.max(f.bruch,W.bruch);f.bz=Math.max(f.bz,1.7)}if(W.stoss&&!A.boss&&!f.tarn&&S.zeit>(f.stz||0)){f.stz=S.zeit+1.6;f.s=Math.max(.2,Math.min(lang(f.p)-.1,f.s-W.stoss*(f.zur?-1:1)));f.huepf=.3}if(W.starr&&f.immun<=0){f.starr=W.starr*(A.boss?.3:1);f.immun=f.starr+1.6}}
 if(f.hp<=0){f.tot=1;S.tot++;let k=1+(S.B.beute||0);for(const t of S.T)if(t.W.kopf&&Math.hypot(t.x-f.x,t.z-f.z)<t.W.r)k+=t.W.kopf;const g=Math.max(1,Math.round(A.gold*k*Math.max(.35,1-.035*f.w)));S.gold+=g;if(art==='knall')S.z.fass++;if(f.a==='dieb')S.z.dieb++;if(split){S.z.split++;S.E.push({t:'split',x:f.x,z:f.z});for(const g of S.F)if(g!==f&&!g.tot&&Math.hypot(g.x-f.x,g.z-f.z)<.95){g.sp=1;treffe(S,g,9*staerke(f.w,S.h),'eis');g.sp=0}}S.E.push({t:'tot',f,art:split?'eis':art,x:x==null?f.x:x,z:z==null?f.z:z,gold:g});if(f.beute&&f.wagen){S.gold+=20*f.beute;f.beute=0}if(f.beute){verliert(S,f);S.E.push({t:'liegt',f})}
  if(f.a==='karren'){['panzer','goblin','goblin','flitz','goblin','goblin'].forEach((a,i)=>{const n=goblin(S,a,f.w,Math.max(0,f.s-.9+i*.36),f.p);n.zur=f.zur;n.s=Math.min(lang(n.p),n.s)})}
  if(f.a==='schwein'){const n=goblin(S,'goblin',f.w,f.s,f.p);n.zur=f.zur;n.greift=.8;S.E.push({t:'plumps',f:n})}
  if(f.a==='bombe'){S.E.push({t:'bombe',x:f.x,z:f.z});umkreis(S,f.x,f.z,1.25,50*staerke(f.w,S.h)*.75,'knall')}}}
// Der Busch fliegt auf: vor einem Turm, der Getarnte erkennt, durch einen Treffer, einen Fingertipp oder dicht am Schatz
function enttarne(S,f,hand){if(!f.tarn)return;f.tarn=0;f.greift=.7;if(hand!=='truhe')S.z.busch++;S.E.push({t:'busch',f,hand})}
// Pech bleibt nach jedem Fass auf dem Weg liegen und bremst. Feuer steckt es an
function pech(S,x,z){S.P.push({x,z,r:.95+(S.B.fassP?.3:0),t:S.B.fassP?10:7,feuer:0})}
function zuende(S,x,z,r){for(const p of S.P)if(!p.feuer&&Math.hypot(p.x-x,p.z-z)<p.r+r){p.feuer=1;p.t=4.5;S.E.push({t:'pechfeuer',x:p.x,z:p.z,r:p.r})}}
function umkreis(S,x,z,r,d,art,W,t){let n=0;for(const f of S.F.slice())if(!f.tot){const q=Math.hypot(f.x-x,f.z-z);if(q<r+.2){treffe(S,f,d*(q<r*.5?1:.7),art,x,z,W,t);if(f.tot)n++}}return n}
function wirf(S,x,z){if(S.fass<1||S.aus)return false;S.fass--;S.K.push({fass:1,x0:x,z0:z,x,z,t:0,d:.42});S.E.push({t:'wurf',x,z});return true}
const wecke=(S,t)=>{if(!t||t.taub<=0)return false;t.taub=0;t.lad=0;return true};
// Diebe zuerst, sonst nach Wahl: der Vorderste, der Stärkste oder der Nächste
function ziele(S,t,r,n){const L=[];for(const f of S.F){if(f.tot||f.s<3||f.tarn||f.a==='ballon'&&BODEN[t.a])continue;const q=Math.hypot(f.x-t.x,f.z-t.z);if(q>r)continue;L.push([t.ziel==='stark'?f.hp+f.s*.01:t.ziel==='nah'?-q:f.beute?1e3-f.s:f.zur?-f.s-50:f.s,f])}L.sort((a,b)=>b[0]-a[0]);return L.slice(0,n).map(q=>q[1])}
const O={};
function schritt(S,dt){if(S.aus)return;S.zeit+=dt;S.fass=Math.min(S.fassN,S.fass+dt/FASS.laden*(1+(S.B.fassT||0)));
 while(S.plan.length&&S.plan[0][0]<=S.zeit){const[,a,w]=S.plan.shift();goblin(S,a,w)}
 if(!S.plan.length&&S.welle){if(S.offen&&(S.frist!=null||S.F.length<4||S.zeit-(S.ende||(S.ende=S.zeit))>7)){S.ende=0;lohn(S)}
  if(!S.offen&&S.welle<WELLE.length){if(S.frist==null)S.frist=PAUSE;if(!S.F.length)S.frist=Math.min(S.frist,4)}}
 if(S.frist!=null){S.frist-=dt;if(S.frist<=0)rufe(S)}
 // Pechlachen
 for(const p of S.P){p.t-=dt;for(const f of S.F){if(f.tot||ART[f.a].luft||Math.hypot(f.x-p.x,f.z-p.z)>p.r)continue;if(f.brz>0&&!p.feuer)zuende(S,p.x,p.z,.1);if(p.feuer){f.brand=Math.max(f.brand,(7+3*S.welle)*(ART[f.a].boss?1.4:1)/(1+.12*f.w));f.brz=Math.max(f.brz,1.2)}else if(f.brems<.35){f.brems=.35;f.bz=Math.max(f.bz,.25)}}}S.P=S.P.filter(p=>p.t>0);
 for(const l of S.L)l.t+=dt;if(S.L.length)S.L=S.L.filter(l=>!l.weg);
 // Eigener Goldkarren: rollt zur Truhe, wer ihn erreicht, reißt einen Sack herunter
 if(S.W){const W=S.W;let da=0;for(const f of S.F)if(!f.tot&&!f.zur&&!f.tarn&&Math.hypot(f.x-W.x,f.z-W.z)<.62){da=1;if(W.n>0&&!f.beute&&!ART[f.a].boss){W.n--;f.beute=1;f.wagen=1;f.zur=1;f.greift=.5;S.E.push({t:'raub',f,W})}}W.v=da?.35:1.05;W.s+=W.v*dt;ort(W.s,O,0);W.x=O.x;W.z=O.z;W.dx=O.dx;W.dz=O.dz;if(W.s>=lang(0)-.4||!W.n){S.z.karren+=W.n;const g=W.n*(12+2*S.welle);S.gold+=g;S.E.push({t:'wagenda',W,g});S.W=null}}
 // Goblins
 for(const f of S.F){if(f.tot)continue;const A=ART[f.a];f.wund-=dt;if(f.tarn){if(f.s>lang(f.p)*.8)enttarne(S,f,'truhe');else if(f.s>1.5){const t=S.T.find(t=>t.W.sicht&&t.taub<=0&&Math.hypot(t.x-f.x,t.z-f.z)<t.W.r);if(t){enttarne(S,f,'turm');S.E[S.E.length-1].id=t.id}}}f.immun-=dt;if(f.bz>0)f.bz-=dt;else{f.brems=0;f.bruch=0}if(f.brz>0){f.brz-=dt;const w=f.wund;treffe(S,f,f.brand*(1+.12*f.w)*dt,'brand');f.wund=w;if(f.tot)continue}
  if(f.a==='schamane'){f.heil=(f.heil||1)-dt;if(f.heil<=0){f.heil=1.6;let n=0;for(const g of S.F)if(g!==f&&!g.tot&&g.hp<g.max&&!ART[g.a].boss&&Math.hypot(g.x-f.x,g.z-f.z)<1.9){g.hp=Math.min(g.max,g.hp+g.max*.14);n++}if(n)S.E.push({t:'heil',f})}}
  let v=A.v*(1-Math.min(.85,f.brems)*(A.boss?.5:1))*(f.zur?(A.boss?.8:.9)*(1-(S.B.dieb||0)):1);if(f.starr>0){f.starr-=dt;v=0}if(f.greift>0){f.greift-=dt;v=0}
  else if(A.boss){f.stampf-=dt;if(f.stampf<=0){f.stampf=6.5;f.greift=.7;f.huepf=.7;const N=S.T.filter(t=>t.taub<=0).map(t=>[Math.hypot(t.x-f.x,t.z-f.z),t]).filter(q=>q[0]<2.9).sort((a,b)=>a[0]-b[0]).slice(0,3);for(const[,t]of N)t.taub=7;S.E.push({t:'stampf',x:f.x,z:f.z,n:N.length})}}
  if(f.huepf>0)f.huepf-=dt;if(f.liegt>0)f.liegt-=dt;if(f.tanzt>0)f.tanzt-=dt;
  // Manchmal stolpert ein Dieb über die eigenen Füße, und die Beute rollt zurück
  if(f.zur&&f.beute&&!A.boss&&f.a!=='dieb'&&!f.stolp&&lang(f.p)-f.s>7){f.stolp=1;if((f.nr*31+S.tot*7)%100<14){f.liegt=f.greift=1.3;const n=f.beute;if(f.wagen){S.gold+=20;f.beute=0}else verliert(S,f);S.E.push({t:'stolper',f,n})}}
  f.s+=v*dt*(f.zur?-1:1);ort(f.s,O,f.p);f.dx=O.dx*(f.zur?-1:1);f.dz=O.dz*(f.zur?-1:1);f.x=O.x-O.dz*f.quer;f.z=O.z+O.dx*f.quer;f.v=v;if(S.L.length&&!f.beute&&!f.tarn&&!A.boss&&!A.luft)hebt(S,f);
  if(!f.zur&&f.s>=lang(f.p)){f.zur=1;if(A.boss)S.z.boss=1;f.greift=.45;const n=Math.min(S.schatz,A.b);f.beute=n;S.schatz-=n;S.E.push({t:n?'klau':'leer',f,n})}
  else if(f.zur&&f.s<=0){f.tot=2;if(f.beute){if(!f.wagen)S.weg+=f.beute;S.E.push({t:'weg',f,n:f.beute});f.beute=0}}}
 // Türme
 const eil=S.rausch>0?2:1;if(S.rausch>0)S.rausch-=dt;
 for(const t of S.T){if(spitze(t)&&!(t.kraft>=1)&&S.F.length){t.kraft=(t.kraft||0)+dt/ULADE;if(t.kraft>=1)S.E.push({t:'bereit',id:t.id})}if(t.taub>0){t.taub-=dt;continue}let W=t.W;t.lad-=dt*eil;if(W.tanz&&t.lad<=0){let n=0;for(const f of S.F)if(!f.tot&&!f.tarn&&!ART[f.a].boss&&Math.hypot(f.x-t.x,f.z-t.z)<W.r){f.greift=Math.max(f.greift||0,1.2);f.tanzt=1.2;n++}t.lad=n?6:.5;if(n)S.E.push({t:'tanz',id:t.id,x:t.x,z:t.z})}if(t.a==='trommel'||t.a==='mine'&&!W.wache)continue;const Z=ziele(S,t,W.r,Math.max(1,W.n)),f=Z[0];if(f&&t.a!=='eis')t.winkel=Math.atan2(f.x-t.x,f.z-t.z);if(t.lad>0||!f)continue;t.lad=W.takt;
  // Volltreffer: jeder soundsovielte Schuss hat extra Wumms
  t.n=(t.n==null?t.id*3:t.n)+1;const kr=t.n%(KRACH[t.a]||9)===0;if(kr)W=Object.assign({},W,{sch:W.sch*2,kr:1},W.um?{um:W.um*1.25}:null,W.kette?{kette:W.kette+2}:null,t.a==='eis'?{r:W.r*1.2,starr:Math.max(W.starr||0,.5)}:null);
  if(t.a==='bogen'||t.a==='mine'){for(let i=0;i<W.n;i++){const g=Z[i%Z.length];S.K.push({f:g,x0:t.x,z0:t.z,x:g.x,z:g.z,t:-i*.05,d:Math.hypot(g.x-t.x,g.z-t.z)/12,W,von:t,a:'bogen',l:Math.max(...t.w)})}S.E.push({t:'schuss',id:t.id,kr})}
  else if(t.a==='kanone'||t.a==='moerser'){const m=t.a==='moerser',d=m?.95:.42;for(let i=0;i<W.n;i++){const g=Z[i%Z.length];ort(g.s+(g.zur?-1:1)*(g.v||0)*d-(i&&Z.length<2?.8*i:0),O,g.p);S.K.push({x0:t.x,z0:t.z,x:O.x,z:O.z,t:-i*.14,d,W,von:t,a:t.a,l:Math.max(...t.w)})}S.E.push({t:'schuss',id:t.id,kr})}
  else if(t.a==='eis'){for(const g of S.F)if(!g.tot&&Math.hypot(g.x-t.x,g.z-t.z)<W.r)treffe(S,g,W.sch,'eis',null,null,W,t);S.E.push({t:'schuss',id:t.id,kr})}
  else if(t.a==='drache'){const c=Math.cos(.5);for(const g of S.F.slice()){if(g.tot)continue;const x=g.x-t.x,z=g.z-t.z,q=Math.hypot(x,z)||.01;if(q<W.r+.15&&(W.ring||(x*Math.sin(t.winkel)+z*Math.cos(t.winkel))/q>c))treffe(S,g,W.sch,'drache',t.x,t.z,W,t)}for(const p of S.P)if(!p.feuer&&Math.hypot(p.x-t.x,p.z-t.z)<W.r+p.r*.6)zuende(S,p.x,p.z,.1);S.E.push({t:'schuss',id:t.id,kr})}
  else{const L=[f];while(L.length<W.kette){const q=L[L.length-1];let b=null,bd=q.brems>0||q.starr>0?2.6:1.7;for(const g of S.F)if(!g.tot&&!L.includes(g)){const d=Math.hypot(g.x-q.x,g.z-q.z);if(d<bd){bd=d;b=g}}if(!b)break;L.push(b)}S.E.push({t:'schuss',id:t.id,kr,P:L.map(g=>[g.x,g.z,g.a])});L.forEach((g,k)=>treffe(S,g,W.sch*Math.pow(.92,k),'blitz',null,null,W,t))}}
 // Geschosse
 for(const k of S.K){k.t+=dt;if(k.f&&!k.f.tot){k.x=k.f.x;k.z=k.f.z}if(k.t<k.d)continue;k.aus=1;if(k.fass){const w=Math.max(0,S.welle-1),n=umkreis(S,k.x,k.z,FASS.um+(S.B.fassUm||0),(12+35*staerke(w,S.h))*(1+(S.B.fassS||0)),'knall',S.B.fassP?{brems:.6,boss:1}:null);if(n>3)S.gold+=n*2;if(wegAb(k.x,k.z)<.9)pech(S,k.x,k.z);S.E.push({t:'fass',x:k.x,z:k.z,n})}
  else if(k.W.um){umkreis(S,k.x,k.z,k.W.um,k.W.sch,'kanone',k.W,k.von);S.E.push({t:'einschlag',x:k.x,z:k.z,r:k.W.um,m:k.a==='moerser',kr:k.W.kr});if(k.W.lache&&wegAb(k.x,k.z)<.9&&S.P.length<9){pech(S,k.x,k.z);S.P[S.P.length-1].t=4;if(k.W.lache>1||k.W.brand)zuende(S,k.x,k.z,.1)}}else if(k.f&&!k.f.tot){treffe(S,k.f,k.W.sch,'bogen',k.x0,k.z0,k.W,k.von);S.E.push({t:'pfeil',x:k.x,z:k.z,a:k.f.a,kr:k.W.kr})}}
 S.K=S.K.filter(k=>!k.aus);S.F=S.F.filter(f=>!f.tot);
 if(S.weg>=S.N){S.aus=-1;S.E.push({t:'verloren'})}else if(S.welle>=WELLE.length&&!S.plan.length&&!S.F.length&&!S.offen){S.aus=1;S.E.push({t:'gewonnen'})}}
// Almanach: so viele muss man erwischen, damit die Akademie drei Seiten über einen Gegner füllt. Jede Seite: 5 % mehr Schaden gegen ihn
const ALM={goblin:[50,250,1000],flitz:[40,200,800],panzer:[20,100,400],busch:[5,25,100],ballon:[5,25,100],schwein:[8,40,150],bombe:[10,50,200],schamane:[8,40,150],karren:[4,20,80],dieb:[2,10,40],boss:[1,5,20]};
const seiten=(a,n)=>ALM[a].filter(q=>(n||0)>=q).length;
// Sterne als Bits: 1 geschafft, 2 mehr als die Hälfte gerettet, 4 Zusatzaufgabe
const aufgabe=S=>{const[k,n]=KARTEN[KA].auf;return k==='sparsam'?S.z.sparsam<=n:k==='tuer'?!S.z.boss:S.z[k]>=n};
const sterne=S=>1|(S.N-S.weg>S.N/2?2:0)|(aufgabe(S)?4:0);
G.TDKern={ALM,seiten,aufgabe,sterne,enttarne,plan,WAGEN,kennt,ULT,spitze,ultra,ST,KARTEN,karte,get KA(){return KA},get WEGE(){return WEGE},get TRUHE(){return TRUHE},get HINDER(){return HINDER},lang,spuren,FELD,ABSTAND,ENG,ort,wegAb,frei,einrasten,TURM,STUFEN,ERF,satz,ZIELE,ZNAME,FORSCHUNG,TURMPUNKTE,rang,rangAb,erfNeu,erfWelle,ART,WELLE,PAUSE,FASS,neu,kopie,laden,baue,finde,sperre,kostet,steigere,verkaufe,erloes,werte,rufe,bonus,wirf,wecke,schritt};
if(typeof module!=='undefined')module.exports=G.TDKern;
})(typeof window!=='undefined'?window:globalThis);
