// Igelschleuder – Kern: Level und Physik, ohne Bildschirm.
// Läuft im Spiel und im Prüf-Rechner (Node), damit beide genau dieselbe Welt rechnen.
// Physik: planck.js (Box2D), Maße in Metern, y zeigt nach oben, Boden bei y = 0.
(function(root){
const pl=root.planck||(typeof require==='function'?require('../lib/planck.min.js'):null);
const V=pl.Vec2;
const G=10,SX=2.0,SY=2.2,MAXPULL=1.5,VMAX=15.5,WX=15.6,DT=1/60;

// Baustoffe: Dichte, Reibung, Abprall, Lebenspunkte
const MAT={
 holz:{d:1,f:.7,r:.05,hp:5},
 eis:{d:.9,f:.12,r:.1,hp:2.2},
 stein:{d:2.4,f:.85,r:.02,hp:14}};
// Igel: Radius, Dichte
// Igel kleiner als früher (Faktor .76), Dichte so erhöht, dass die Masse gleich bleibt
const HEDGE={igel:{r:.35,d:5.2},drei:{r:.35,d:5.2},stachel:{r:.335,d:5.54},kastanie:{r:.41,d:5.2},puste:{r:.335,d:3.81},klein:{r:.23,d:5.2}};
// Waschbären: klein, mittel, groß, Riese; mit Topf auf dem Kopf halten sie mehr aus
const RAC=[{r:.4,hp:4.8},{r:.52,hp:8},{r:.7,hp:13},{r:.95,hp:26}];

function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

// ---------- Baukasten für Level ----------
// Feste Teile (hills): Hügel und Rampen stehen auf dem Boden, Felsplatten (plat) schweben; nichts davon geht kaputt.
function Builder(){
 const L={blocks:[],rac:[],hills:[],tnt:[]};
 const box=(x,y,w,h,m,o)=>{const k={x,y:y+h/2,w,h,m};if(o)Object.assign(k,o);L.blocks.push(k);return y+h};
 const post=(x,y,h,m)=>box(x,y,.26,h,m);
 const beam=(x,y,w,m)=>box(x,y,w,.26,m);
 const slab=(x,y,w,m)=>box(x,y,w,.5,m);
 const wall=(x,y,h,m)=>box(x,y,.5,h,m);
 const rac=(x,y,s=0,hat=0)=>{L.rac.push({x,y:y+RAC[s].r,s,hat});return y+2*RAC[s].r};
 const hill=(x0,x1,h,o)=>{L.hills.push({x0,x1,hl:h,hr:h,bot:0,...o});return h};
 const ramp=(x0,x1,hl,hr,o)=>{L.hills.push({x0,x1,hl,hr,bot:0,...o})};
 const plat=(x0,x1,y,t=.5,o)=>{L.hills.push({x0,x1,hl:y,hr:y,bot:y-t,...o});return y};
 const tnt=(x,y)=>{L.tnt.push({x,y:y+.35});return y+.7};
 // Kugel (Baumstamm von vorn, Schneeball, Felsbrocken)
 const ball=(x,y,r,m)=>{L.blocks.push({x,y:y+r,w:2*r,h:2*r,m,round:1});return y+2*r};
 // Hütte: zwei Pfosten und ein Dach; liefert die Höhe der Dachoberkante
 const hut=(x,y,w,h,m,mr)=>{post(x-w/2+.13,y,h,m);post(x+w/2-.13,y,h,m);return beam(x,y+h,w+.24,mr||m)};
 // Bunker: dicke Wände und dicke Decke
 const bunker=(x,y,w,h,m,mr)=>{wall(x-w/2+.25,y,h,m);wall(x+w/2-.25,y,h,m);return slab(x,y+h,w+.3,mr||m)};
 const col=(x,y,n,m,s=.5)=>{for(let i=0;i<n;i++)box(x,y+i*s,s,s,m);return y+n*s};
 const pyr=(x,y,n,m,s=.56)=>{for(let r=0;r<n;r++)for(let i=0;i<n-r;i++)box(x+(i-(n-r-1)/2)*s,y+r*s,s,s,m);return y+n*s};
 // Wippe: Brett, in der Mitte drehbar auf einem Felssockel
 const seesaw=(x,y,w,m,ph=.8)=>{hill(x-.22,x+.22,y+ph,{bock:1});box(x,y+ph,w,.26,m,{pin:1});return y+ph+.26};
 // Gitterbau: cols × rows Kammern (Breite cw, Höhe ch), Pfosten und Balken; mats = Baustoff je Stockwerk ('h','e','s'), Dächer wie das Stockwerk
 // liefert cell(c,r) = [Mitte x, Boden y] einer Kammer
 const MM={h:'holz',e:'eis',s:'stein'};
 const grid=(x0,y,cols,rows,cw,ch,mats='h')=>{const fy=r=>y+r*(ch+.26);for(let r=0;r<rows;r++){const m=MM[mats[Math.min(r,mats.length-1)]];
   for(let c=0;c<=cols;c++)post(x0+c*cw,fy(r),ch,m);for(let c=0;c<cols;c++)beam(x0+(c+.5)*cw,fy(r)+ch,cw,m)}
  const cell=(c,r)=>[x0+(c+.5)*cw,fy(r)];cell.top=fy(rows);return cell};
 const order=s=>{L.order=s};
 return {L,box,post,beam,slab,wall,rac,hill,ramp,plat,tnt,ball,hut,bunker,col,pyr,seesaw,grid,order};
}

// ---------- Welten ----------
const WORLDS=[
 {name:'Waldwiese',neu:'',hedges:['igel']},
 {name:'Herbstwald',neu:'Neu sind die Drillinge: im Flug tippen, dann teilen sie sich in drei. Auf den Hängen liegen Baumstämme, die man ins Rollen bringen kann.',hedges:['igel','drei']},
 {name:'Winterwald',neu:'Eis bricht leicht und die Hänge sind glatt. Der Stachel-Igel schießt durch Holz und Eis, wenn du im Flug tippst.',hedges:['igel','stachel','drei']},
 {name:'Felsenburg',neu:'Stein ist schwer und hart, und manche Waschbären sitzen in Höhlen. Die Kastanie knackt Stein, wenn du im Flug tippst.',hedges:['kastanie','igel','stachel']},
 {name:'Pusteblumenwiese',neu:'Die Pusteblume schwebt, wenn du im Flug tippst. Noch einmal tippen, dann fällt sie. Knallkisten reißen alles in der Nähe mit.',hedges:['puste','igel','kastanie']},
 {name:'Das große Finale',neu:'Hier kommt alles zusammen. Ganz am Ende wartet der Waschbärkönig.',hedges:['drei','stachel','kastanie','puste','igel']},
 // zweite Runde: dieselben Gegenden zu anderer Tageszeit (sc = Weltbild), neue Bauten und immer ein Vorposten
 {name:'Abendwiese',hedges:['igel','drei','stachel']},
 {name:'Lila Herbst',hedges:['drei','kastanie','igel']},
 {name:'Polarnacht',hedges:['stachel','drei','puste']},
 {name:'Mondfelsen',hedges:['kastanie','stachel','puste']},
 {name:'Morgenbrise',hedges:['puste','kastanie','drei']},
 {name:'Waschbärenreich',hedges:['drei','stachel','kastanie','puste']}];
const MAIN=120,ALT=60;

// Die 60 Level. Jede Welt bringt eigene Bauformen mit:
// Wiese: Hütten, Türme, Mauern, Dominos, Wippe, erste Höhle. Herbst: Stelzen, Baumstämme, Brücken, Täler.
// Winter: glatte Eishänge, Schneebälle, Iglus, Eisgänge. Felsenburg: Bunker, Höhlen, Felsbrocken, Steinschlag.
// Pusteblumen: schwebende Inseln, Riesenmauern, Knallkisten-Ketten. Finale: alles zusammen und der Waschbärkönig.
const H='holz',E='eis',S='stein';
const LEVELS=[
 // ----- Welt 1 Waldwiese -----
 b=>{const g=b.grid(10.6,0,2,1,1.3,1.3,'h');b.rac(...g(1,0),0)},
 b=>{b.hill(12.2,15.6,1.2);const g=b.grid(9.2,0,1,1,1.4,1.3,'h');b.rac(...g(0,0),0);const k=b.grid(12.8,1.2,2,1,1.4,1.3,'h');b.rac(...k(0,0),1);b.rac(...k(1,0),0)},
 b=>{const g=b.grid(11,0,1,3,1.5,1.25,'h');b.rac(...g(0,0),0);b.rac(...g(0,2),0);b.rac(11.75,g.top,1)},
 b=>{b.wall(9,0,3.2,H);b.wall(9.5,0,2.6,H);const g=b.grid(11.4,0,3,1,1.4,1.3,'h');b.rac(...g(0,0),1);b.rac(...g(2,0),0);b.box(g(1,0)[0],0,.5,.5,H)},
 // Baumstamm auf dem Plateau, der Hang führt zu den Waschbären hinunter
 b=>{b.hill(8.8,10.8,2.6);b.ramp(10.8,14,2.6,0);b.ball(10.1,2.6,.5,H);b.rac(9.2,2.6,0);b.hut(14.9,0,1.4,1.2,H);b.rac(14.9,0,0)},
 // Steg in der Luft
 b=>{b.plat(11,13.8,3.4,.45);b.hut(12.4,3.4,1.8,1.25,H);b.rac(12.4,3.4,1);b.hut(12.4,0,2.2,1.4,H);b.rac(12.4,0,0)},
 // Dominoreihe
 b=>{for(const x of [8.6,9.7,11.9,14.1])b.post(x,0,2.2,H);b.rac(10.7,0,0);b.rac(12.9,0,0);b.rac(15.1,0,0)},
 // Höhle im Hügel
 b=>{b.hill(13.4,15.6,3);b.plat(10.4,13.4,2.7,.55);b.post(10.9,0,1.5,H);b.post(11.3,0,1.5,H);b.rac(12.6,0,1);b.hut(11.6,2.7,1.4,1,H);b.rac(11.6,2.7,0);b.rac(14.5,3,1)},
 // Wippe
 b=>{const t=b.seesaw(11,0,4,H);b.rac(9.4,t,0);b.rac(12.6,t,0);b.hut(14.6,0,1.6,1.3,H);b.rac(14.6,0,1)},
 // Waldfort auf dem Hügel
 b=>{const h=b.hill(9.4,15.6,1);const g=b.grid(10,h,4,2,1.35,1.25,'h');b.rac(...g(0,0),0);b.rac(...g(1,0),0);b.rac(...g(2,0),1);b.rac(...g(1,1),0);b.rac(...g(3,1),0)},
 // ----- Welt 2 Herbstwald -----
 // drei Stelzenhäuschen
 b=>{for(const x of [10,12.4,14.8]){b.post(x-.5,0,2,H);b.post(x+.5,0,2,H);const t=b.beam(x,2,1.3,H);b.hut(x,t,1.2,1,H);b.rac(x,t,0)}b.order('di')},
 // Kullerberg: zwei Stämme oben, unten die Hütte
 b=>{b.hill(8.6,10.4,1.7);b.ball(9.55,1.7,.55,H);b.ramp(10.4,12.6,1.7,0);b.hut(13.5,0,1.5,1.2,H);b.rac(13.5,0,0);b.rac(13.5,1.46,1);b.order('iid')},
 // Brücke über die Senke
 b=>{b.hill(9.4,10.4,2);b.hill(14.2,15.4,2);b.beam(12.3,2,4.4,H);b.rac(11.4,2.26,0);b.rac(13.2,2.26,0);b.rac(12.3,0,1);b.rac(14.9,2,1);b.order('did')},
 // Baumhaus
 b=>{b.post(11.3,0,2.8,H);b.post(12.9,0,2.8,H);b.beam(12.1,2.8,2.2,H);const t=b.hut(12.1,3.06,1.8,1.3,H);b.rac(12.1,3.06,1);b.rac(12.1,t,0);b.rac(12.1,0,0);b.col(14.8,0,3,H);b.rac(14.8,1.5,0)},
 // zwei Wippen
 b=>{const t=b.seesaw(10.2,0,3.2,H);b.rac(11.5,t,0);b.box(8.9,t,.5,.5,H);const g=b.grid(13,0,2,2,1.3,1.2,'hh');b.rac(...g(0,0),0);b.rac(...g(1,0),0);b.rac(...g(1,1),0)},
 // Steinrahmen
 b=>{const g=b.grid(10.4,0,3,2,1.5,1.3,'sh');b.rac(...g(0,0),1);b.rac(...g(2,0),1);b.rac(...g(1,1),0);b.rac(12.65,g.top,0);b.pyr(8.9,0,2,H);b.rac(8.9,1.12,0)},
 // Hügel und Tal
 b=>{b.hill(9.4,11,1.4);b.hill(13.6,15.4,2.2);b.hut(10.2,1.4,1.6,1.3,H);b.rac(10.2,1.4,1);b.rac(12.6,0,0);const t=b.hut(14.5,2.2,1.6,1.3,H);b.rac(14.5,2.2,1);b.rac(14.5,t,0)},
 // zwei Türme, eine Brücke, ein Stamm
 b=>{const a=b.hut(10,0,1.6,1.4,H),a2=b.hut(10,a,1.6,1.4,H);const c=b.hut(13.8,0,1.6,1.4,H);b.hut(13.8,c,1.6,1.4,H);const t=b.beam(11.9,a2,4.8,H);b.ball(11.9,t,.4,H);b.rac(10,0,0);b.rac(13.8,0,0);b.rac(11.9,0,1);b.rac(10,a,0);b.rac(13.8,c,0)},
 // Treppe hinauf
 b=>{b.hill(9,10.4,.8);b.hill(10.4,11.8,1.6);b.hill(11.8,13.2,2.4);b.hill(13.2,15.6,3.2);b.rac(9.7,.8,0);b.hut(11.1,1.6,1.3,1.1,H);b.rac(11.1,1.6,0);b.rac(12.5,2.4,1);b.ball(13.6,3.2,.4,H);b.hut(14.7,3.2,1.6,1.3,H);b.rac(14.7,3.2,1)},
 // Herbstburg
 b=>{b.wall(9.2,0,1.2,H);const g=b.grid(9.9,0,4,2,1.25,1.3,'hh');b.rac(...g(0,0),0);b.rac(...g(2,0),0,1);b.rac(...g(1,1),0);b.rac(...g(3,1),0);b.box(15.7,0,1,1.6,S);b.rac(15.7,1.6,1)},
 // ----- Welt 3 Winterwald -----
 // Eishütten in einer Reihe
 b=>{const g=b.grid(9,0,5,2,1.3,1.1,'ee');for(const [c,r] of [[0,0],[2,0],[4,0],[1,1],[3,1]])b.rac(...g(c,r),0);b.order('si')},
 // glatter Hang mit Schneeball
 b=>{b.hill(8.8,10.4,2.6,{ice:1});b.ramp(10.4,13.2,2.6,0,{ice:1});b.ball(9.9,2.6,.5,E);b.rac(9.2,2.6,0);b.hut(14,0,1.6,1.2,E);b.rac(14,0,1);b.rac(15.2,0,0)},
 // Höhle mit Eisdach
 b=>{b.hill(13.6,15.4,3,{ice:1});b.plat(10.4,13.6,2.8,.5,{ice:1});b.rac(12,0,1);b.post(10.9,0,1.4,E);b.hut(12,2.8,1.6,1.2,E);b.rac(12,2.8,0);b.rac(14.6,3,1);b.order('si')},
 // Schneeballberg
 b=>{b.hill(9,10.8,1.8,{ice:1});b.ball(9.9,1.8,.55,E);b.ramp(10.8,12.4,1.8,0,{ice:1});b.hut(13.3,0,1.6,1.3,E);b.rac(13.3,0,1);b.rac(13.3,1.56,0);b.hut(15,0,1.2,1.1,H);b.rac(15,0,0);b.order('sd')},
 // Eispalast
 b=>{let t=0;for(let i=0;i<4;i++){const y=t;t=b.hut(12,y,2.2-i*.2,1.25,E,i%2?H:E);b.rac(12,y,0)}b.rac(12,t,1);b.col(9.8,0,4,E);b.rac(9.8,2,0);b.col(14.4,0,4,E);b.rac(14.4,2,0)},
 // gefrorener See
 b=>{const h=b.hill(9,15.6,.6,{ice:1});[9.8,11.6,13.4,15].forEach((x,i)=>{const t=b.box(x,h,.8,.8,E);b.rac(x,t,0);if(i<3)b.post(x+.9,h,1.2,E)})},
 // Iglu-Dorf
 b=>{for(const x of [9.8,12.2,14.6]){const t=b.bunker(x,0,2,1,E);b.rac(x,0,0);if(x===12.2)b.rac(x,t,1)}},
 // Schlucht mit Eisbrücke
 b=>{b.hill(8.6,10.4,2.4,{ice:1});b.hill(13.6,15.6,2.4,{ice:1});b.beam(12,2.4,3.6,E);b.rac(12,2.66,1);b.hut(12,0,1.8,1.3,H);b.rac(12,0,1);b.hut(14.6,2.4,1.6,1.2,E);b.rac(14.6,2.4,0);b.rac(9.5,2.4,0)},
 // langer Eisgang
 b=>{b.wall(9.2,0,1.2,S);b.wall(15.2,0,1.2,S);b.post(11.2,0,1.2,E);b.post(13.2,0,1.2,E);const t=b.slab(12.2,1.2,6.6,E);for(const x of [10.2,12.2,14.2])b.rac(x,0,0);b.hut(11,t,1.6,1.2,E);b.rac(11,t,0);b.hut(13.6,t,1.6,1.2,E);b.rac(13.6,t,1);b.order('sdi')},
 // Winterburg
 b=>{const h=b.hill(10.4,15.6,1);b.wall(9,0,2.6,S);const g=b.grid(11,h,3,3,1.4,1.2,'hee');b.rac(...g(0,0),1);b.rac(...g(2,0),1);b.rac(...g(1,1),0);b.rac(...g(0,2),0);b.rac(...g(2,2),0,1)},
 // ----- Welt 4 Felsenburg -----
 // Steinbunker
 b=>{b.bunker(12,0,2.2,1.3,S);b.rac(12,0,1,1);b.col(14.6,0,3,S);b.rac(14.6,1.5,0);b.hut(9.8,0,1.6,1.2,H);b.rac(9.8,0,0);b.order('ki')},
 // Felsbrocken auf dem Sims
 b=>{b.plat(10.4,12.6,3.8,.5);b.ball(11.3,3.8,.55,S);b.ball(12.2,3.8,.38,S);b.hut(11.5,0,1.8,1.3,H);b.rac(11.5,0,1);b.hut(13.8,0,1.6,1.3,H);b.rac(13.8,0,1);b.rac(15,0,0,1)},
 // Felshöhle
 b=>{b.hill(13.6,15.6,3.4);b.plat(10,13.6,2.6,.6);b.post(10.3,0,1.9,S);b.post(10.7,0,1.9,S);b.rac(11.8,0,1);b.rac(12.9,0,0,1);b.hut(11.4,2.6,1.6,1.2,S,H);b.rac(11.4,2.6,0);b.rac(14.6,3.4,1)},
 // Steinbrücke
 b=>{b.wall(10,0,2.2,S);b.wall(14,0,2.2,S);const t=b.slab(12,2.2,4.6,S);b.rac(12,0,2);const g=b.grid(10.6,t,2,2,1.4,1.2,'sh');b.rac(...g(0,0),1);b.rac(...g(1,0),0,1);b.rac(...g(1,1),0);b.rac(15,0,0,1)},
 // Mauer und Bergfried
 b=>{b.wall(9.6,0,2,S);const g=b.grid(11.6,0,1,3,1.5,1.3,'shs');b.rac(...g(0,0),1);b.rac(...g(0,1),1);b.rac(...g(0,2),0);const k=b.grid(13.9,0,1,2,1.5,1.3,'ss');b.rac(...k(0,1),0,1);b.rac(14.65,k.top,0);b.order('kk')},
 // Steinpyramide
 b=>{const t=b.pyr(12.4,0,5,S,.6);b.rac(12.4,t,1,1);b.hut(9.8,0,1.6,1.3,H);b.rac(9.8,0,1);b.rac(15,0,0)},
 // zwei Höhlen übereinander
 b=>{b.hill(14,15.6,3.8);b.plat(11.4,14,1.9,.45);b.plat(12.6,14,3.8,.45);b.rac(12.4,0,1);b.post(11.8,1.9,1.3,H);b.rac(13,1.9,1);b.rac(13.3,3.8,0);b.rac(14.9,3.8,1)},
 // Steinschlag: Brocken oben links, unten die Hütten
 b=>{b.plat(9.2,11.4,4.6,.5);b.ball(9.8,4.6,.5,S);b.ball(10.8,4.6,.5,S);const g=b.grid(11.8,0,3,1,1.25,1.3,'h');b.rac(...g(0,0),0);b.rac(...g(2,0),0,1);const k=b.grid(11.8,g.top,3,1,1.25,1.1,'s');b.rac(...k(1,0),0,1)},
 // Festung auf dem Fels
 b=>{const h=b.hill(10.6,15.6,2.4);b.ramp(9,10.6,0,2.4);b.wall(11.2,h,1,S);const t=b.bunker(13.2,h,2.2,1.3,S);b.rac(13.2,h,1);b.hut(13.2,t,1.8,1.2,H);b.rac(13.2,t,0);b.rac(15,h,1)},
 // Burg des Felsenkönigs
 b=>{b.wall(9.4,0,2.6,S);b.wall(9.9,0,2,S);const t=b.bunker(12.2,0,2.6,1.6,S);b.rac(12.2,0,2,1);const g=b.grid(11,t,2,2,1.3,1.2,'sh');b.rac(...g(0,0),0,1);b.rac(...g(1,0),0);b.rac(...g(1,1),0,1);b.col(14.8,0,5,S);b.rac(14.8,2.5,1,1)},
 // ----- Welt 5 Pusteblumenwiese -----
 // schwebende Insel
 b=>{b.plat(12.6,15.4,3.8,.5);b.hut(13.8,3.8,1.8,1.3,H);b.rac(13.8,3.8,1);b.rac(13.8,5.36,0);b.wall(9.4,0,1.6,S);b.hut(11,0,1.8,1.3,H);b.rac(11,0,1);b.order('pi')},
 // Knallkisten-Kette
 b=>{b.tnt(9.8,0);const g=b.grid(10.5,0,3,1,1.1,1.2,'s');b.rac(...g(0,0),0,1);b.tnt(...g(1,0));b.rac(...g(2,0),0,1);b.plat(11.6,13.4,3.6,.4);b.tnt(12.9,3.6);b.rac(12,3.6,0);b.hut(14.9,0,1.2,1,S);b.rac(14.9,0,0,1)},
 // hinter der Riesenmauer
 b=>{b.hill(8.6,9.4,4.2);const g=b.grid(11.6,0,3,2,1.4,1.2,'hh');b.rac(...g(0,0),0);b.tnt(...g(1,0));b.rac(...g(2,0),1);b.rac(...g(0,1),0);b.rac(...g(2,1),0);b.order('ppk')},
 // Inselkette
 b=>{b.plat(9.6,11,2.4,.4);b.plat(11.8,13.2,3.8,.4);b.plat(14,15.6,5.2,.4);b.hut(10.3,2.4,1.2,1,H);b.rac(10.3,2.4,0);b.rac(12.5,3.8,1);b.hut(14.8,5.2,1.4,1.2,H);b.rac(14.8,5.2,1,1)},
 // Knallkiste im Turm
 b=>{const t=b.hut(12,0,2,1.4,H);b.tnt(11.5,0);b.rac(12.4,0,0);const t2=b.hut(12,t,1.8,1.4,H);b.rac(12,t,1);const t3=b.hut(12,t2,1.6,1.2,H);b.rac(12,t2,0);b.tnt(12,t3);b.hut(14.8,0,1.6,1.2,S,H);b.rac(14.8,0,0);b.order('ikp')},
 // Wolkenburg
 b=>{b.plat(10.6,15.4,3.6,.5);b.wall(11.1,3.6,1.6,S);const t=b.hut(12.6,3.6,2,1.4,H,S);b.rac(12.6,3.6,1);b.rac(12.6,t,0);b.tnt(13.95,3.6);b.rac(14.75,3.6,0);b.hut(12.6,0,2,1.3,H);b.rac(12.6,0,1)},
 // Kistenlager im Steinrahmen
 b=>{b.wall(10,0,2.4,S);b.wall(15,0,2.4,S);const t=b.slab(12.5,2.4,5.6,S);b.tnt(11,0);b.rac(12,0,1);b.tnt(13,0);b.rac(14.1,0,1);b.hut(12.3,t,2,1.3,H);b.rac(12.3,t,1);b.tnt(14.4,t)},
 // Höhle mit Knallkiste
 b=>{b.hill(13.8,15.2,3.6);b.plat(10.4,13.8,2.8,.5);b.tnt(13.2,0);b.rac(12.2,0,1);b.rac(11.2,0,0);b.post(10.7,0,1.6,H);b.hut(12,2.8,1.8,1.2,H);b.rac(12,2.8,1);b.rac(14.6,3.6,1)},
 // hängende Gärten
 b=>{b.plat(10.2,11.6,1.6,.4);b.plat(11.8,13.2,3,.4);b.plat(13.4,15,4.4,.4);b.hut(10.9,1.6,1.3,1.1,H);b.rac(10.9,1.6,0);b.rac(12.5,3,0);b.hut(14.2,4.4,1.5,1.2,H);b.rac(14.2,4.4,1);b.rac(9.4,0,1);b.order('ip')},
 // Pusteblumen-Palast hinter der Säule
 b=>{b.hill(9.2,10,4.6);const t=b.hut(12.2,0,2,1.4,H,S);b.rac(12.2,0,1);const t2=b.hut(12.2,t,1.8,1.3,E);b.rac(12.2,t,0);b.tnt(12.2,t2);const u=b.bunker(14.6,0,2,1.3,S);b.rac(14.6,0,0,1);b.rac(14.6,u,1)},
 // ----- Welt 6 Das große Finale -----
 // Turm mit Knallkern
 b=>{b.wall(9.2,0,1.5,S);const t=b.bunker(11.6,0,2.4,1.4,S,H);b.tnt(11.2,0);b.rac(11.95,0,0);const g=b.grid(10.5,t,2,2,1.2,1.2,'eh');b.rac(...g(0,0),0);b.rac(...g(1,1),0);const k=b.grid(13.4,0,2,3,1.1,1.1,'heh');b.rac(...k(0,0),0);b.rac(...k(1,1),0);b.rac(...k(0,2),0);b.rac(14.5,k.top,1);b.order('ksd')},
 // Höhlenfestung mit Wippe
 b=>{b.hill(13.8,15.6,3.6);b.plat(11,13.8,2.8,.5);b.bunker(12.4,0,2.2,1.2,S);b.rac(12.4,0,1,1);const t=b.seesaw(9.4,0,2.4,H,.6);b.rac(10.4,t,0);b.tnt(8.6,t);b.hut(12.2,2.8,1.6,1.2,E);b.rac(12.2,2.8,1);b.rac(14.8,3.6,2)},
 // Brücken und Stämme
 b=>{b.hill(8.8,10,3.4);b.hill(12,12.6,3.4);b.hill(15,15.6,3.4);b.beam(11.1,3.4,2.5,H);b.beam(13.8,3.4,2.8,H);b.ball(11.1,3.66,.4,H);b.rac(13.8,3.66,1);b.hut(11.1,0,1.6,1.3,H);b.rac(11.1,0,1);b.bunker(13.8,0,1.9,1.1,S);b.rac(13.8,0,0,1);b.rac(9.3,3.4,0)},
 // Inselburg mit Knallkisten
 b=>{b.plat(12,15.4,3.8,.5);const t=b.bunker(13.2,3.8,2,1.2,S,H);b.rac(13.2,3.8,1);b.tnt(14.8,3.8);b.rac(13.2,t,0);b.hut(11,0,2,1.4,S,H);b.rac(11,0,1);b.rac(13.2,0,0);b.order('kip')},
 // Lawine: Brocken und Schneebälle oben links
 b=>{b.plat(8.8,11.2,5,.5);b.ball(9.4,5,.5,S);b.ball(10.5,5,.5,E);b.hut(12.2,0,1.8,1.4,E,S);b.rac(12.2,0,1,1);const t=b.hut(14.2,0,2,1.4,S);b.rac(14.2,0,1);b.hut(14.2,t,1.6,1.2,E);b.rac(14.2,t,1);b.rac(10,0,0,1)},
 // dreifacher Bunker
 b=>{let t=b.bunker(11.2,0,2.2,1.2,S);b.rac(11.2,0,1,1);t=b.bunker(11.2,t,2,1.1,S,H);b.rac(11.2,t-1.6,0,1);b.rac(11.2,t,1);const g=b.grid(13.2,0,2,3,1.2,1.1,'ses');b.rac(...g(0,0),0,1);b.rac(...g(1,1),0);b.tnt(...g(0,2));b.rac(...g(1,2),0,1);b.tnt(9.3,0);b.rac(9.3,.7,0)},
 // Wippe mit Knallkiste
 b=>{const t=b.seesaw(10.6,0,3.6,H,1);b.tnt(9.1,t);b.rac(12,t,1,1);b.hill(13.3,15.6,2.4);const g=b.grid(13.44,2.4,2,2,1.08,1.1,'se');b.rac(...g(0,0),0,1);b.rac(...g(1,0),0);b.rac(...g(0,1),0,1);b.rac(11.4,0,0)},
 // doppelte Mauer und Höhle
 b=>{b.wall(9,0,2,S);b.wall(9.5,0,1.4,S);b.hill(13.8,15.6,3.4);b.plat(11.4,13.8,2.6,.5);b.rac(12.6,0,1);b.tnt(13.3,0);b.hut(12.6,2.6,1.8,1.2,S,E);b.rac(12.6,2.6,1);b.rac(14.7,3.4,2);b.order('ksk')},
 // Kletterwand: Felsplatten kreuz und quer
 b=>{b.plat(9.8,11.2,1.6,.4);b.plat(12.6,14,1.6,.4);b.plat(11.2,12.6,3.4,.4);b.plat(14,15.4,3.4,.4);b.plat(12.6,14,5.2,.4);b.rac(10.5,1.6,1);b.rac(13.3,1.6,0);b.rac(11.9,3.4,0);b.tnt(14.9,3.4);b.rac(14.3,3.4,0);b.rac(13.3,5.2,1,1);b.order('dkp')},
 // Burg des Waschbärkönigs
 b=>{b.wall(9,0,2.6,S);b.wall(9.5,0,1.8,S);const t=b.bunker(12,0,3,2.1,S);b.rac(12,0,3,1);const g=b.grid(10.6,t,2,2,1.4,1.2,'eh');b.rac(...g(0,0),0,1);b.rac(...g(1,0),1);b.rac(...g(0,1),0);b.rac(...g(1,1),0,1);b.rac(12,g.top,1,1);const k=b.grid(14.2,0,1,4,1.3,1.1,'sses');b.rac(...k(0,0),0,1);b.rac(...k(0,2),0);b.tnt(14.85,k.top)},
];
// Vorposten: zweite Festung weiter hinten (x 16–23.5), die Kamera fährt hin. g = Stockwerk-Baustoffe, a = Hauptstoff
const OUT=[
 // 0 Anhöhe mit Hütte
 (b,g,a)=>{b.ramp(16.2,17,0,2.2);const h=b.hill(17,23.4,2.2);const c=b.grid(18.4,h,3,1,1.4,1.25,g);b.rac(...c(0,0),1);b.rac(...c(2,0),0,1);b.rac(c(1,0)[0],c.top,0)},
 // 1 Felsnadel mit Turm, unten ein Haus
 (b,g,a)=>{const c=b.grid(17.2,0,2,1,1.3,1.2,g);b.rac(...c(0,0),0);b.rac(...c(1,0),0);b.hill(21,22.2,2.6);b.hut(21.6,2.6,1.2,1,a);b.rac(21.6,2.6,0)},
 // 2 hinter der Schlucht: Bunker auf der Klippe
 (b,g,a)=>{const h=b.hill(18.4,23.2,1.8);b.bunker(19.8,h,2.2,1.2,S,H);b.rac(19.8,h,1);const c=b.grid(21.6,h,1,2,1.4,1.2,g);b.rac(...c(0,1),0);b.rac(c(0,0)[0],c.top,0)},
 // 3 Tal mit Turm zwischen zwei Hängen
 (b,g,a)=>{const c=b.grid(18.4,0,1,3,1.4,1.15,g);b.rac(...c(0,0),0);b.rac(...c(0,2),0,1);b.ramp(20.6,21.6,0,1.6);b.hill(21.6,23,1.6);b.rac(22.3,1.6,1)},
 // 4 Höhlenberg
 (b,g,a)=>{b.hill(20.4,22.8,3.2);b.plat(18,20.4,3.2,.6);b.rac(18.2,0,1);b.hut(18.8,3.2,1.4,1.1,a);b.rac(18.8,3.2,0);b.rac(21.4,3.2,0)},
 // 5 schwebende Inseln
 (b,g,a)=>{b.plat(16.8,18.4,1.4,.4);b.plat(18.9,20.4,2.6,.4);b.plat(20.9,22.4,3.4,.4);b.hut(17.6,1.4,1.3,1,a);b.rac(17.6,1.4,0);b.rac(19.6,2.6,1);b.rac(21.6,3.4,0)},
 // 6 Knallkisten-Lager
 (b,g,a)=>{const c=b.grid(17,0,4,1,1.4,1.2,'h');b.rac(...c(0,0),0);b.tnt(...c(1,0));b.rac(...c(2,0),1);b.tnt(...c(3,0));const d=b.grid(17.7,c.top,2,1,1.4,1.1,g);b.rac(...d(0,0),0);b.rac(...d(1,0),0,1)},
 // 7 Burg auf dem Hügel
 (b,g,a)=>{const h=b.hill(17,23.2,.8);const c=b.grid(17.6,h,3,2,1.4,1.2,g);b.rac(...c(0,0),1);b.rac(...c(2,0),0);b.rac(...c(1,1),0);b.rac(c(2,1)[0],c.top,0,1)},
 // 8 Steinschlag-Hang: Brocken oben, unten das Lager
 (b,g,a)=>{b.hill(16.6,18,2.4);b.ramp(18,20,2.4,0);b.ball(17.3,2.4,.5,S);const c=b.grid(20.5,0,2,2,1.2,1.1,g);b.rac(...c(0,0),0);b.rac(...c(1,1),0);b.rac(...c(0,1),0)},
 // 9 Wippe und Turm
 (b,g,a)=>{const t=b.seesaw(18,0,3.4,H,.9);b.tnt(16.6,t);b.rac(19.3,t,0);const c=b.grid(20.6,0,2,3,1.2,1.1,g);b.rac(...c(0,0),0);b.rac(...c(1,1),0,1);b.rac(...c(0,2),0)},
 // 10 Pyramide mit Wächtern
 (b,g,a)=>{b.hut(17,0,1.3,1,a);b.rac(17,0,0);b.rac(17,1.26,0);const t=b.pyr(20.6,0,5,a,.6);b.rac(20.6,t,1,1)},
 // 11 Bunkerreihe
 (b,g,a)=>{for(const [x,k] of [[17.4,0],[19.9,1],[22.4,0]]){const t=b.bunker(x,0,2,1.1,a);b.rac(x,0,0,k);if(k)b.rac(x,t,1)}},
 // 12 Zinnen: Säulen mit Wächtern, dahinter das Zelt
 (b,g,a)=>{for(let i=0;i<4;i++){const t=b.col(16.8+i*1.4,0,[2,3,3,4][i],a);b.rac(16.8+i*1.4,t,0,i===3?1:0)}},
 // 13 Doppelbrücke zwischen zwei Felsen
 (b,g,a)=>{b.hill(17,17.8,2.4);b.hill(21.4,22.8,2.4);b.beam(19.6,2.4,4,a);b.rac(18.9,2.66,0);b.rac(20.3,2.66,0);b.tnt(19.6,0);b.rac(20.6,0,0);b.rac(22.1,2.4,1)},
 // 14 Hochsitz über der Rampe
 (b,g,a)=>{b.hill(16.6,18.2,1.4);b.ramp(18.2,19.7,1.4,0);b.ball(17.8,1.4,.4,a);b.rac(17.1,1.4,0);b.post(20.2,0,2.8,a);b.post(21.6,0,2.8,a);const t=b.beam(20.9,2.8,1.8,a);b.hut(20.9,t,1.3,1,a);b.rac(20.9,t,0);b.tnt(20.9,0)},
 // 15 Kellergewölbe, vorne offen, mit Turm obenauf
 (b,g,a)=>{b.plat(18.6,22,1.9,.4);b.hill(22,22.4,1.9);b.rac(19.2,0,1);b.tnt(20.4,0);const c=b.grid(19,1.9,2,2,1.3,1.1,g);b.rac(...c(0,0),0);b.rac(...c(1,1),0,1)},
 // 16 Treppe hinauf
 (b,g,a)=>{b.hill(16.6,18.2,.8);b.hill(18.2,19.8,1.8);b.hill(19.8,21.6,2.8);b.hut(17.4,.8,1.2,1,a);b.rac(17.4,.8,0);b.rac(19,1.8,1);b.hut(20.7,2.8,1.2,1,a);b.rac(20.7,2.8,0,1)},
 // 17 zwei Inseln und der Bergfried
 (b,g,a)=>{b.plat(16.8,18.4,1.8,.4);b.hut(17.6,1.8,1.2,1,a);b.rac(17.6,1.8,0);b.rac(17.6,3.06,0);const c=b.grid(20,0,1,4,1.5,1.15,g);b.rac(...c(0,1),1);b.rac(...c(0,3),0);b.rac(20.75,c.top,0,1)},
 // 18 Heuschober: offener Holzturm auf ebenem Boden
 (b,g,a)=>{const c=b.grid(18,0,2,2,1.4,1.2,g);b.rac(...c(0,0),0);b.rac(...c(1,1),0)},
];
// Neue Bauten der zweiten Runde (zusätzlich zu den 60 oben)
const NEU=[
 // 0 drei Türme, die auseinanderstreben
 b=>{[[9.6,1],[12,3],[14.4,2]].forEach(([x,k])=>{const g=b.grid(x-.65,0,1,k,1.3,1.2,'h');for(let i=0;i<k;i++)b.rac(...g(0,i),i===k-1?1:0);})},
 // 1 Heuwagen am Hang
 b=>{b.hill(9.2,10.8,.8);b.hill(10.8,12.4,1.6);b.ball(11.9,1.6,.4,H);b.rac(10,.8,0);b.ramp(12.4,13.8,1.6,0);b.hut(14.8,0,1.2,1.1,H);b.rac(14.8,0,0);b.plat(12.8,14.6,4,.4);b.hut(13.7,4,1.4,1.1,H);b.rac(13.7,4,1)},
 // 2 Fässerlager: ein Brett hält die Fässer oben am Hang
 b=>{b.hill(8.8,11.6,1.7);for(let i=0;i<3;i++)b.ball(9.5+i*.74,1.7,.36,H);b.post(11.42,1.7,1,H);b.ramp(11.6,13.2,1.7,0);const g=b.grid(13.9,0,1,2,1.5,1.2,'h');b.rac(...g(0,0),1);b.rac(...g(0,1),0);b.rac(13.9+.75,g.top,0,1);b.plat(10.4,12,4,.4);b.hut(11.2,4,1.4,1.1,H);b.rac(11.2,4,0)},
 // 3 Pilzhäuser: schmaler Stiel, breites Dach
 b=>{for(const [x,h] of [[9.8,1.6],[12.2,2.6],[14.6,1.8]]){b.box(x,0,.6,h,H);const t=b.slab(x,h,1.7,H);b.rac(x,t,x===12.2?1:0)}b.rac(11,0,0);b.rac(13.4,0,0,1)},
 // 4 Eisturm auf Schneebällen
 b=>{b.box(10.8,0,.4,.9,E);b.box(13.8,0,.4,.9,E);b.ball(11.5,0,.42,E);b.ball(12.3,0,.42,E);b.ball(13.1,0,.42,E);const t=b.slab(12.3,.9,3.4,E);const g=b.grid(11,t,2,2,1.3,1.1,'ee');b.rac(...g(0,0),0);b.rac(...g(1,0),1);b.rac(...g(0,1),0,1);b.rac(9.4,0,0);b.rac(15.1,0,0)},
 // 5 Eiszapfenhalle
 b=>{b.plat(9.6,15,4,.5,{ice:1});b.hill(15,15.6,4,{ice:1});for(const x of [10.4,12.3,14.2])b.col(x,0,4,E);b.rac(11.35,0,1);b.rac(13.25,0,0,1);for(const x of [10.4,14.2])b.rac(x,2,0);b.hut(12.3,4,1.8,1.2,E);b.rac(12.3,4,1)},
 // 6 Mondtor
 b=>{b.wall(10.6,0,2.2,S);b.wall(14,0,2.2,S);const t=b.slab(12.3,2.2,4.2,S);b.rac(12.3,0,1);b.hut(11.2,t,1.3,1.1,H);b.rac(11.2,t,0);b.hut(13.4,t,1.3,1.1,S,H);b.rac(13.4,t,0,1);b.rac(9.4,0,0)},
 // 7 Steinkreis mit Brocken
 b=>{b.hill(8.6,9.6,2.2);b.ball(9.1,2.2,.45,S);for(const [x,n] of [[11,2],[12.8,3],[14.6,4]]){b.col(x,0,n,S,.6);b.rac(x,n*.6,n===3?1:0)}b.rac(11.9,0,0);b.rac(13.7,0,0)},
 // 8 Windmühle: Turm mit Wippe obenauf
 b=>{b.hill(11.9,12.5,2);const t=b.seesaw(12.2,2,4.4,H,.7);b.rac(10.6,t,0);b.rac(13.8,t,0);b.hut(10.2,0,1.6,1.2,H);b.rac(10.2,0,1);b.rac(14.8,0,0);b.tnt(13.7,0)},
 // 9 Himmelsleiter
 b=>{b.plat(9.2,10.6,1.4,.35);b.plat(10.8,12.2,2.8,.35);b.plat(12.4,13.8,4.2,.35);b.plat(14,15.6,5.6,.35);b.rac(9.9,1.4,0);b.hut(11.5,2.8,1.1,1,H);b.rac(11.5,2.8,0);b.rac(13.1,4.2,1);b.hut(14.8,5.6,1.3,1.1,E);b.rac(14.8,5.6,0,1);b.rac(12.6,0,1);b.tnt(13.9,0);b.rac(14.9,0,0)},
 // 10 Thronsaal
 b=>{b.wall(9.4,0,1.8,S);b.hill(10.8,14,1.5);b.rac(12.4,1.5,2,1);b.post(11.1,1.5,1.8,H);b.post(13.7,1.5,1.8,H);const t=b.beam(12.4,3.3,3.2,H);b.rac(11.7,t,0);b.rac(13.1,t,0,1);b.rac(10.3,0,0);b.rac(15,0,0)},
 // 11 letzte Festung: König im Kern, Knallkisten am Rand
 b=>{b.tnt(9.2,0);b.wall(10,0,3,S);const t=b.bunker(12.3,0,3,2.1,S);b.rac(12.3,0,3,1);const g=b.grid(10.9,t,2,2,1.4,1.2,'eh');b.rac(...g(0,0),1);b.rac(...g(1,0),0,1);b.rac(...g(0,1),0,1);b.rac(...g(1,1),0);b.rac(12.3,g.top,1,1);b.tnt(14.4,0);b.rac(15.3,0,0,1)},
];
// Level 61–120: [Bau 1–60 oder 'n'+NEU, Vorposten, Baustoffe des Vorpostens, Tausch der Baustoffe]
const SW={o:{},e:{holz:E},s:{holz:S,eis:H},h:{stein:H,holz:E},w:{eis:S,stein:E}};
const PLAN=[
 ['n0',12,0,'o'],[4,16,1,'e'],[11,14,0,'o'],[9,17,1,'o'],['n1',5,1,'o'],[17,13,0,'e'],[6,15,1,'o'],[19,9,1,'o'],[7,11,2,'h'],[10,17,4,'e'],
 ['n2',16,1,'o'],[14,12,1,'o'],[18,0,4,'e'],['n3',13,1,'o'],[15,15,4,'s'],[12,4,1,'o'],[13,10,1,'e'],[16,8,4,'h'],[28,5,2,'o'],[20,17,4,'w'],
 ['n4',12,2,'o'],[21,16,2,'o'],[24,14,2,'o'],[27,5,2,'o'],['n5',13,2,'o'],[23,15,5,'o'],[26,17,2,'o'],[29,9,2,'o'],[25,8,5,'h'],[30,2,5,'w'],
 ['n6',14,3,'o'],[31,12,3,'o'],[36,16,3,'h'],[33,13,3,'o'],['n7',17,3,'o'],[38,6,3,'o'],[32,15,4,'s'],[39,10,3,'o'],[35,5,3,'w'],[40,17,4,'o'],
 ['n8',5,1,'o'],[41,14,1,'e'],[44,17,1,'o'],[42,16,4,'h'],['n9',13,0,'o'],[46,12,3,'o'],[43,15,4,'s'],[49,8,1,'e'],[48,11,3,'o'],[50,16,5,'w'],
 ['n10',15,3,'o'],[52,13,4,'o'],[54,17,3,'o'],[51,12,3,'w'],[55,16,5,'o'],['n10',9,3,'e'],[57,14,3,'s'],[56,17,5,'o'],[58,7,5,'w'],['n11',15,4,'o']];
function runde2(b,[f,o,m,t]){
 (typeof f==='string'?NEU[+f.slice(1)]:LEVELS[f-1])(b);const T=SW[t];for(const k of b.L.blocks)if(!k.pin)k.m=T[k.m]||k.m;
 OUT[o](b,...EXM[m])}
// welcher Vorposten zu welchem Level gehört (Welt 1 bleibt auf einem Bildschirm, nur das Waldfort hat einen)
const EX={10:0,12:18,13:7,14:3,16:0,17:5,18:9,19:8,20:7,
 21:11,22:3,23:4,24:8,25:1,26:5,27:11,28:2,29:7,30:0,
 31:2,32:10,33:4,34:7,35:1,36:11,37:5,38:8,39:3,40:2,
 41:5,42:6,43:9,44:0,45:7,46:4,47:3,48:1,49:6,50:10,
 51:6,52:2,53:8,54:5,55:9,56:7,57:4,58:10,59:1,60:6};
const EXM=[['h',H],['hh',H],['ee',E],['ss',S],['sh',H],['se',S]];
// Sterne-Ziel (3 Sterne) je Level: einer weniger als das Mittel des Rechenspielers unten
const PAR=[0,1,2,1,2,1,1,3,3,2,6,1,2,4,3,2,4,4,5,3,5,6,3,5,3,3,3,4,3,6,5,5,6,7,4,5,6,6,4,3,5,4,4,6,4,4,5,3,6,5,5,3,7,4,6,4,5,6,7,5,3,5,3,4,4,4,5,4,4,4,5,5,3,5,3,5,4,4,4,3,5,3,5,2,4,4,6,2,6,2,4,3,4,4,5,6,3,7,4,5,4,5,4,5,4,4,5,5,4,6,5,4,5,6,4,5,4,4,4,6,4];
// Igelreihe je Level, abgestimmt mit einem Rechenspieler, der so ungenau zielt wie ein Mensch (plan/igel-tests/opt.js)
const REIHE='iiii iiiiii iiiiii iiiii iiiiii iiiiii iiiiii iiiiii iiiiiii iiiiiiiii did iidd didddi dddid dddi idddidd iddddd diddddd ddddi dddddid siisdsisd sddid siidddd sdddd sdidid diddd dsdsiid ssdssd sdiiidds iddisss kiikssk kikiksks ksiiiisisi sssskk kkiksks ikikkikks kikkisks kskkkks kiksik skkisikk pippkki iipkpkk ppkpkppkpi ikpkikk ikpkiki ppikipkk piikpk piiikkkik ipipppkpk kkpkkpkpi ksddsk ssssipssk kkkikk kipkkskk kddiid kkdisdk didkskpdd kskssiddppk dkpspkip ddskik dddiidi sddids diiiis siididd dddddd iisidii issddd isdsds dsdids dissdiis dikkdid ddkdi kkidddi ddiii dkddddk iidddk didkdik dkdkdi ddkdkd dddddid spdsp siddpsd sdds ssssss dsddsp siddsppdd dddd sdidddds dsdd sdddsd kskksk kissss kpskpkp pkkksspp pspkksskp sksks kkkpspkpkk sspkksk kkkpskkk kpkksss ppddkpdk pidddd pkpppdd dkkkkd ddpddd pkdpkkd ppkkddk ipdddki dkpkdkkdd pkpkpkk dkdpsss kdksdss kippdpkki ksdddd dskpsdkp dspdddd ddskpdds dssdpspk ksksddsk ddddkd'.split(' ');

function finish(L){L.wx=Math.max(15.6,...L.blocks.map(o=>o.x+o.w/2+.4),...L.hills.map(h=>h.x1),...L.rac.map(o=>o.x+1));L.top=Math.max(2,...L.blocks.map(o=>o.y+o.h/2),...L.rac.map(o=>o.y+RAC[o.s].r),...L.hills.map(h=>Math.max(h.hl,h.hr)),...L.tnt.map(o=>o.y+.35));return L}
function level(n){
 const b=Builder(),L=b.L;let w,sc;
 if(n<=ALT){w=Math.floor((n-1)/10);sc=w;LEVELS[n-1](b);if(EX[n]!==undefined)OUT[EX[n]](b,...EXM[w])}
 else if(n<=MAIN){sc=Math.floor((n-1)/10);w=sc-6;runde2(b,PLAN[n-ALT-1])}
 else{ // Bonus: jedes Level aus Bau, Vorposten und Baustoffen neu gemischt, Gegend wechselt alle 20 Level
  const r=rng(n*6151+7),k=n-MAIN-1,misch=(z,seed)=>{const a=[...Array(z).keys()],m=rng(seed);for(let i=z-1;i>0;i--){const j=Math.floor(m()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  // jeder Bau kommt in 60 Leveln einmal, jeder Vorposten in 18
  const q=misch(60,Math.floor(k/60)*37+11)[k%60];sc=Math.floor((n-MAIN-1)/20)%12;w=sc%6;
  const f=q<48?q+11:'n'+(q-48),schwer=f===23||f===28||f===40||f===51||f===56||f===60||f==='n11'; // hohe Bauten auf Bunkern: Steinaufsätze würden den Bunker zerdrücken; Eishöhlen wären mit Stein nicht zu knacken
  let o=misch(OUT.length,Math.floor(k/OUT.length)*53+3)[k%OUT.length];if(o===6&&f==='n10')o=9; // Thronsaal vor dem Steinlager ist kaum zu schaffen
  runde2(b,[f,o,1+Math.floor(r()*5),schwer?'o':'oeshw'[Math.floor(r()*5)]])}
 L.n=n;L.w=w;L.sc=sc;L.par=PAR[n]||Math.max(3,Math.round(L.rac.length*.7));
 const fest=REIHE[n-1]||'',cnt=fest.length||L.par+4;
 // Igelreihe: vorgegebener Anfang, danach gemischt aus den Igeln der Welt; der Neue der Welt kommt früh
 const kinds=n>MAIN?['igel','drei','stachel','kastanie','puste']:WORLDS[sc].hedges,r=rng(n*7919+13),M={i:'igel',d:'drei',s:'stachel',k:'kastanie',p:'puste'},pre=(fest||L.order||'').split('').map(c=>M[c]);
 L.hedges=[];for(let i=0;i<cnt;i++)L.hedges.push(pre[i]||(i===0?kinds[sc===1?1:0]:kinds[Math.floor(r()*kinds.length)]));
 return finish(L);
}

// Freies Spiel: Bauwerk aus den Leveln, Baustoff, Schwierigkeit, Igelzahl, Igelsorte und Welt (f = save.fp im Spiel)
const KINDS=['igel','drei','stachel','kastanie','puste'];
function freeLevel(seed,f){
 const r=rng(seed),mat=[null,H,E,S][f.mat||0],b=Builder(),band=[0,20,40][f.v??1];
 LEVELS[band+Math.floor(r()*20)](b);if((f.v??1)>0&&r()<(f.v===2?1:.5))OUT[Math.floor(r()*OUT.length)](b,...EXM[1+Math.floor(r()*5)]);
 const L=b.L;if(mat)for(const o of L.blocks)o.m=mat;
 L.n=seed;L.sc=(f.world||0)%WORLDS.length;L.w=L.sc%6;L.par=Math.max(1,Math.ceil(L.rac.length/2));
 const cnt=Math.max(2,Math.ceil(L.rac.length*[.35,.45,.55][f.v??1])+[1,2,4][f.hed??1]),kinds=f.kind>0?[KINDS[f.kind-1]]:KINDS;
 L.hedges=[];for(let i=0;i<cnt;i++)L.hedges.push(kinds[Math.floor(r()*kinds.length)]);
 return finish(L);
}

// ---------- Simulation ----------
const ROLL={rac:9,block:3.5};
function Sim(L,ev){
 const S=this;S.L=L;S.ev=ev||(()=>{});S.t=0;S.k=0;S.armed=false;S.us=[];S.kill=[];S.shot=null;S.booms=[];
 const w=S.world=new pl.World({gravity:V(0,-G)});
 const ground=w.createBody();ground.createFixture(pl.Edge(V(-40,0),V(60,0)),{friction:.9});ground.setUserData({kind:'ground'});
 let bock=[];for(const h of L.hills){const b=w.createBody();b.createFixture(pl.Polygon([V(h.x0,h.bot),V(h.x1,h.bot),V(h.x1,h.hr),V(h.x0,h.hl)]),{friction:h.ice?.04:.9});b.setUserData({kind:'hill',...h});if(h.bock)bock.push({x:(h.x0+h.x1)/2,b})}
 const add=(u,b)=>{u.b=b;b.setUserData(u);S.us.push(u);u.px=u.x=b.getPosition().x;u.py=u.y=b.getPosition().y;u.pa=u.a=b.getAngle();return u};
 for(const o of L.blocks){const M=MAT[o.m],b=w.createDynamicBody({position:V(o.x,o.y),angle:0,angularDamping:o.round?.15:0});b.createFixture(o.round?pl.Circle(o.w/2):pl.Box(o.w/2,o.h/2),{density:M.d,friction:M.f,restitution:M.r});
  add({kind:'block',m:o.m,w:o.w,h:o.h,round:o.round,pin:o.pin,hp:M.hp*Math.sqrt(o.w*o.h*(o.round?.785:1)/.13)*.7,hp0:0},b);
  // Wippe: Das Brett dreht sich auf seinem Bock (beide berühren sich nicht, sonst klemmt es). Eine Bremse hält es
  // waagerecht, bis etwas dagegen stößt.
  if(o.pin){const u=S.us[S.us.length-1],k=bock.find(q=>Math.abs(q.x-o.x)<.05);u.lager=w.createJoint(pl.RevoluteJoint({enableMotor:true,motorSpeed:0,maxMotorTorque:60,enableLimit:true,lowerAngle:-.62,upperAngle:.62},k?k.b:ground,b,V(o.x,o.y)))}}
 for(const o of L.tnt){const b=w.createDynamicBody({position:V(o.x,o.y)});b.createFixture(pl.Box(.35,.35),{density:.8,friction:.7});add({kind:'tnt',w:.7,h:.7,hp:.6,hp0:.6},b)}
 for(const o of L.rac){const R=RAC[o.s],b=w.createDynamicBody({position:V(o.x,o.y),angularDamping:2});b.createFixture(pl.Circle(R.r),{density:.9,friction:.8,restitution:.1});add({kind:'rac',s:o.s,r:R.r,hat:o.hat,hp:R.hp+(o.hat?5:0),hp0:0},b)}
 for(const u of S.us)if(!u.hp0)u.hp0=u.hp;
 // Stachel-Igel sticht durch Holz und Eis
 w.on('pre-solve',c=>{const a=c.getFixtureA().getBody().getUserData(),b=c.getFixtureB().getBody().getUserData();
  for(const [h,o] of [[a,b],[b,a]])if(h&&h.kind==='hedge'&&h.pierce>0&&o&&!o.dead&&((o.kind==='block'&&o.m!=='stein'&&!o.round&&!o.pin)||o.kind==='rac'||o.kind==='tnt')){c.setEnabled(false);if(!o.dying){o.dying=1;S.kill.push(o);h.pierce--;const v=h.b.getLinearVelocity();h.b.setLinearVelocity(V(v.x*.9,v.y*.9))}}});
 // Neue Berührungen tun weh, dauerhaftes Aufliegen (Gewicht) nur bei starkem Druck
 w.on('begin-contact',c=>{c.__t=S.k});
 w.on('post-solve',(c,imp)=>{if(!S.armed)return;const n=imp.normalImpulses,I=(n[0]||0)+(n[1]||0);if(I<(S.k-(c.__t||0)>3?1.4:.3))return;
  const a=c.getFixtureA().getBody().getUserData(),b=c.getFixtureB().getBody().getUserData();hurt(a,I,b);hurt(b,I,a)});
 function hurt(u,I,o){if(!u||u.dead||u.dying||!u.hp)return;let d=I-.3;
  if(o&&o.kind==='hedge'){d*=1.05;if(o.heavy&&u.m==='stein')d*=2.6}
  // Was rollt oder kippt (Stamm, Schneeball, Felsbrocken, Wippe), zerbricht nie, sondern bewegt sich
  if(u.round||u.pin){if(I>1.2){S.ev('hit',u,Math.min(I,2));if(u.pin)u.los=1}return}
  // Rollendes räumt ab, was im Weg steht
  if(o&&o.round){d=I*(u.kind==='rac'?ROLL.rac:ROLL.block)}
  else if(u.kind==='rac')d*=!o||o.kind==='ground'||o.kind==='hill'?.55:o.kind==='hedge'?1.3:.7;
  // dem Waschbärkönig tun nur Igel und Knallkisten weh, keine Trümmer
  if(u.kind==='rac'&&u.s===3){if(o&&o.kind!=='hedge')return;if(!o)d*=.5}
  // Tiefer Sturz: ab gut einem Meter tut es weh, ab etwa zweieinhalb Metern ist jeder Waschbär weg
  if(u.kind==='rac'&&o&&o.kind!=='hedge'){const v=Math.max(I/u.b.getMass(),u.fall||0);if(v>5)d+=(v-5)*u.hp0*.45}
  if(d<=0)return;u.hp-=d;u.hit=Math.min(1,(u.hit||0)+d/u.hp0);if(I>1.2)S.ev('hit',u,I);
  if(u.hp<=0){u.dying=1;S.kill.push(u)}}
 S.hurt=hurt;
}
Sim.prototype.settle=function(n=150){this.armed=false;for(let i=0;i<n;i++)this.step(true);for(const u of this.us){u.hp=u.hp0;u.hit=0;const b=u.b;if(u.kind!=='hedge'){b.setLinearVelocity(V(0,0));b.setAngularVelocity(0)}}this.armed=true;this.t=0};
Sim.prototype.alive=function(kind){return this.us.filter(u=>u.kind===kind&&!u.dead&&!u.dying).length};
Sim.prototype.spawn=function(type,x,y,vx,vy){const H=HEDGE[type],b=this.world.createDynamicBody({position:V(x,y),bullet:true,angularDamping:.6});
 b.createFixture(pl.Circle(H.r),{density:H.d,friction:.6,restitution:.25});b.setLinearVelocity(V(vx,vy));
 const u={kind:'hedge',type,r:H.r,sp:type==='igel'||type==='klein'?'none':'ready',pierce:0,t:0};u.b=b;b.setUserData(u);this.us.push(u);u.px=u.x=x;u.py=u.y=y;u.pa=u.a=0;return u};
// Abschuss: pull = Zugweite 0..1, ang = Flugrichtung (Bogenmaß)
// Der Igel startet dort, wo er in der Schleuder liegt (zurückgezogen)
const pullPos=(pull,ang)=>({x:SX-Math.cos(ang)*pull*MAXPULL,y:SY-Math.sin(ang)*pull*MAXPULL});
Sim.prototype.launch=function(type,pull,ang){const v=pull*VMAX,q=pullPos(pull,ang);
 const u=this.spawn(type,q.x,q.y,Math.cos(ang)*v,Math.sin(ang)*v);this.shot={t:0,us:[u],main:u,quiet:0};this.ev('launch',u);return u};
// Sonderkraft im Flug (Tipp)
Sim.prototype.special=function(){const s=this.shot;if(!s)return false;const u=s.main;if(!u||u.dead)return false;
 const b=u.b,p=b.getPosition(),v=b.getLinearVelocity();
 if(u.sp==='glide'){u.sp='used';u.heavy=1;b.getFixtureList().setDensity(HEDGE.puste.d*3);b.resetMassData();b.setLinearVelocity(V(v.x*.15,-16));this.ev('special',u,'drop');return true}
 if(u.sp!=='ready')return false;
 if(u.type==='drei'){u.sp='used';const sp=Math.hypot(v.x,v.y)*1.04,a=Math.atan2(v.y,v.x);this.removeU(u,true);s.us=[];
  for(const d of [-.2,0,.2]){const o=d*1.3,k=this.spawn('klein',p.x-Math.sin(a)*o,p.y+Math.cos(a)*o,Math.cos(a+d)*sp,Math.sin(a+d)*sp);s.us.push(k)}s.main=s.us[1];this.ev('special',u,'drei');return true}
 if(u.type==='stachel'){u.sp='used';u.pierce=5;const a=Math.atan2(v.y,v.x),sp=Math.max(12,Math.hypot(v.x,v.y)*1.5);b.setLinearVelocity(V(Math.cos(a)*sp,Math.sin(a)*sp));u.spikeT=1.4;this.ev('special',u,'stachel');return true}
 if(u.type==='kastanie'){u.sp='used';u.heavy=1;b.getFixtureList().setDensity(HEDGE.kastanie.d*5);b.resetMassData();b.setLinearVelocity(V(v.x*.08,-20));b.setAngularVelocity(0);this.ev('special',u,'plumps');return true}
 if(u.type==='puste'){u.sp='glide';u.glideT=0;this.ev('special',u,'glide');return true}
 return false};
Sim.prototype.removeU=function(u,silent){if(u.dead)return;u.dead=1;try{this.world.destroyBody(u.b)}catch(e){}if(!silent)this.ev('gone',u)};
Sim.prototype.explode=function(x,y){const R=2.4;this.booms.push({x,y});this.ev('boom',{x,y});
 for(const o of this.us){if(o.dead||o.dying)continue;const p=o.b.getPosition(),dx=p.x-x,dy=p.y-y,d=Math.hypot(dx,dy);if(d>R||d<1e-3)continue;const k=1-d/R,m=o.b.getMass();
  o.b.applyLinearImpulse(V(dx/d*k*9*Math.sqrt(m),(dy/d*k*9+2*k)*Math.sqrt(m)),p,true);if(o.hp&&o.kind!=='hedge')this.hurt(o,.3+k*5,null)}};
Sim.prototype.step=function(quiet){
 const s=this.shot;
 for(const u of this.us){if(u.dead)continue;u.px=u.x;u.py=u.y;u.pa=u.a;
  if(u.kind==='hedge'){u.t+=DT;if(u.sp==='glide'){u.glideT+=DT;const v=u.b.getLinearVelocity();
    // Schirm: fast schwerelos, sanftes Absinken, Luft bremst
    const vx=v.x*.992,vy=Math.max(v.y*.96-G*.12*DT,-1.6);u.b.setLinearVelocity(V(vx,vy+G*DT))}
   if(u.spikeT>0){u.spikeT-=DT;if(u.spikeT<=0)u.pierce=0}}}
 for(const u of this.us)if(u.kind==='rac'&&!u.dead)u.fall=-u.b.getLinearVelocity().y;
 this.world.step(DT,8,3);this.t++;this.k++;
 for(const u of this.us){if(u.dead)continue;const p=u.b.getPosition();u.x=p.x;u.y=p.y;u.a=u.b.getAngle()}
 for(const u of this.us)if(u.lager&&!u.frei&&(u.los||Math.abs(u.a)>.1)){u.frei=1;u.lager.setMaxMotorTorque(.4);u.b.setAwake(true)}
 // Gefallen, getroffen, aus der Welt
 while(this.kill.length){const u=this.kill.shift();if(u.dead)continue;if(u.kind==='tnt'){this.removeU(u,true);this.explode(u.x,u.y);continue}this.removeU(u)}
 for(const u of this.us){if(u.dead)continue;if(u.y<-3||u.x>this.L.wx+9||u.x<-6||(u.kind==='rac'&&u.x>this.L.wx+.8)){if(u.kind==='hedge')this.removeU(u,true);else{u.dying=1;this.removeU(u)}}}
 if(this.us.length>200&&this.t%60===0)this.us=this.us.filter(u=>!u.dead);
 if(s&&!quiet){s.t+=DT;let mv=false;for(const u of this.us){if(u.dead||u.kind==='ground')continue;if(!u.b.isAwake())continue;const v=u.b.getLinearVelocity();if(Math.abs(v.x)+Math.abs(v.y)>.12||Math.abs(u.b.getAngularVelocity())>.25){mv=true;break}}
  s.quiet=mv?0:s.quiet+DT}
};
// Zug vorbei? (alles ruhig oder lange genug gewartet)
Sim.prototype.done=function(){const s=this.shot;if(!s)return true;if(s.us.some(u=>!u.dead&&u.sp==='glide'))return false;return s.quiet>.5||s.t>11||(s.t>6&&s.us.every(u=>u.dead||Math.hypot(u.b.getLinearVelocity().x,u.b.getLinearVelocity().y)<.4))};
Sim.prototype.endShot=function(){if(!this.shot)return;for(const u of this.us)if(u.kind==='hedge'&&!u.dead)this.removeU(u);this.shot=null};

const api={pullPos,G,SX,SY,MAXPULL,VMAX,WX,DT,MAT,HEDGE,RAC,WORLDS,MAIN,PAR,REIHE,LEVELS,Builder,level,freeLevel,KINDS,Sim,rng};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.IgelKern=api;
})(typeof window!=='undefined'?window:globalThis);
