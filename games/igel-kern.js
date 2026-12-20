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
 const seesaw=(x,y,w,m,ph=.8)=>{hill(x-.22,x+.22,y+ph);box(x,y+ph,w,.26,m,{pin:1});return y+ph+.26};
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
 {name:'Das große Finale',neu:'Hier kommt alles zusammen. Ganz am Ende wartet der Waschbärkönig.',hedges:['drei','stachel','kastanie','puste','igel']}];
const MAIN=60;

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
 b=>{for(let i=0;i<6;i++)b.post(8.4+i*1.15,0,2.4,H);b.rac(10.13,0,0);b.rac(12.43,0,0);b.hut(15,0,1.1,1,H);b.rac(15,0,0)},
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
 b=>{b.hill(8.8,10.6,2.8);b.ball(9.3,2.8,.42,H);b.ball(10.15,2.8,.42,H);b.ramp(10.6,13.4,2.8,0);b.hut(14.4,0,1.8,1.3,H);b.rac(14.4,0,1);b.rac(14.4,1.56,0)},
 // Brücke über die Senke
 b=>{b.hill(8.8,10,3);b.hill(14.2,15.6,3);b.beam(12.1,3,4.6,H);b.rac(11.2,3.26,0);b.rac(13,3.26,0);b.hut(12.1,0,2,1.4,H);b.rac(12.1,0,1);b.rac(15,3,1)},
 // Baumhaus
 b=>{b.post(11.3,0,3.4,H);b.post(12.9,0,3.4,H);b.beam(12.1,3.4,2.2,H);const t=b.hut(12.1,3.66,1.8,1.3,H,S);b.rac(12.1,3.66,1);b.rac(12.1,t,0);b.hut(12.1,0,1.2,1,S);b.rac(12.1,0,0);b.col(14.6,0,3,S);b.rac(14.6,1.5,0)},
 // zwei Wippen
 b=>{const t=b.seesaw(10.2,0,3.2,H);b.rac(11.5,t,0);b.box(8.9,t,.5,.5,H);const g=b.grid(13,0,2,2,1.3,1.2,'hh');b.rac(...g(0,0),0);b.rac(...g(1,0),0);b.rac(...g(1,1),0)},
 // Steinrahmen
 b=>{const g=b.grid(10.4,0,3,2,1.5,1.3,'sh');b.rac(...g(0,0),1);b.rac(...g(2,0),1);b.rac(...g(1,1),0);b.rac(12.65,g.top,0);b.pyr(8.9,0,2,H);b.rac(8.9,1.12,0)},
 // Hügel und Tal
 b=>{b.hill(9.4,11,2);b.hill(13.4,15.6,2.6);b.hut(10.2,2,1.6,1.3,H);b.rac(10.2,2,1);b.hut(12.2,0,1.6,1.3,H);b.rac(12.2,0,0);const t=b.hut(14.5,2.6,2,1.4,H);b.rac(14.5,2.6,1);b.rac(14.5,t,0)},
 // zwei Türme, eine Brücke, ein Stamm
 b=>{const a=b.hut(10,0,1.6,1.4,H),a2=b.hut(10,a,1.6,1.4,H);const c=b.hut(13.8,0,1.6,1.4,H);b.hut(13.8,c,1.6,1.4,H);const t=b.beam(11.9,a2,4.8,H);b.ball(11.9,t,.4,H);b.rac(10,0,0);b.rac(13.8,0,0);b.rac(11.9,0,1);b.rac(10,a,0);b.rac(13.8,c,0)},
 // Treppe hinauf
 b=>{b.hill(9,10.4,.8);b.hill(10.4,11.8,1.6);b.hill(11.8,13.2,2.4);b.hill(13.2,15.6,3.2);b.rac(9.7,.8,0);b.hut(11.1,1.6,1.3,1.1,H);b.rac(11.1,1.6,0);b.rac(12.5,2.4,1);b.ball(13.6,3.2,.4,H);b.hut(14.7,3.2,1.6,1.3,H);b.rac(14.7,3.2,1)},
 // Herbstburg
 b=>{b.wall(9.2,0,2,S);const g=b.grid(9.9,0,4,2,1.25,1.3,'sh');b.rac(...g(0,0),0,1);b.rac(...g(2,0),0,1);b.rac(...g(1,1),0);b.rac(...g(3,1),0);b.col(15.35,0,4,S);b.rac(15.35,2,1)},
 // ----- Welt 3 Winterwald -----
 // Eishütten in einer Reihe
 b=>{const g=b.grid(9,0,5,2,1.3,1.1,'ee');for(const [c,r] of [[0,0],[2,0],[4,0],[1,1],[3,1]])b.rac(...g(c,r),0);b.order('si')},
 // glatter Hang mit Schneeball
 b=>{b.hill(8.8,10.4,2.6,{ice:1});b.ramp(10.4,13.2,2.6,0,{ice:1});b.ball(9.9,2.6,.5,E);b.rac(9.2,2.6,0);b.hut(14,0,1.6,1.2,E);b.rac(14,0,1);b.rac(15.2,0,0)},
 // Höhle mit Eisdach
 b=>{b.hill(13.2,15.6,3.2,{ice:1});b.plat(9.8,13.2,2.8,.5,{ice:1});b.hut(12,0,2,1.3,E);b.rac(12,0,1);b.col(10.4,0,4,E);b.rac(10.6,2.8,0);b.hut(12,2.8,1.6,1.2,E);b.rac(12,2.8,0);b.rac(14.4,3.2,1)},
 // Schneeballberg
 b=>{b.hill(10.2,12.4,3,{ice:1});b.ball(10.9,3,.55,E);b.ball(11.85,3,.42,E);b.hut(13.6,0,1.6,1.3,E);b.rac(13.6,0,1);b.hut(15,0,1.2,1.1,H);b.rac(15,0,0);b.pyr(9,0,3,E);b.rac(9,1.68,0)},
 // Eispalast
 b=>{let t=0;for(let i=0;i<4;i++){const y=t;t=b.hut(12,y,2.2-i*.2,1.25,E,i%2?H:E);b.rac(12,y,0)}b.rac(12,t,1);b.col(9.8,0,4,E);b.rac(9.8,2,0);b.col(14.4,0,4,E);b.rac(14.4,2,0)},
 // gefrorener See
 b=>{const h=b.hill(9,15.6,.6,{ice:1});[9.8,11.6,13.4,15].forEach((x,i)=>{const t=b.box(x,h,.8,.8,E);b.rac(x,t,0,i%2);if(i<3)b.post(x+.9,h,1.6,S)})},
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
 b=>{b.wall(9.4,0,3.4,S);b.wall(9.9,0,2.6,S);const g=b.grid(11.6,0,1,3,1.5,1.3,'shs');b.rac(...g(0,0),1);b.rac(...g(0,1),1);b.rac(...g(0,2),0,1);const k=b.grid(13.8,0,1,2,1.5,1.3,'ss');b.rac(...k(0,0),1,1);b.rac(14.55,k.top,0)},
 // Steinpyramide
 b=>{const t=b.pyr(12.4,0,5,S,.6);b.rac(12.4,t,1,1);b.hut(9.8,0,1.6,1.3,H);b.rac(9.8,0,1);b.rac(15,0,0)},
 // zwei Höhlen übereinander
 b=>{b.hill(14,15.6,4.4);b.plat(10.6,14,1.9,.45);b.plat(11.4,14,4.2,.45);b.post(10.9,0,1.4,S);b.rac(12.8,0,1);b.post(11.7,1.9,1.4,H);b.rac(13.1,1.9,1);b.hut(12.6,4.2,1.6,1.2,H);b.rac(12.6,4.2,0);b.rac(14.8,4.4,1)},
 // Steinschlag: Brocken oben links, unten die Hütten
 b=>{b.plat(9.2,11.4,4.6,.5);b.ball(9.8,4.6,.5,S);b.ball(10.8,4.6,.5,S);const g=b.grid(11.8,0,3,1,1.25,1.3,'h');b.rac(...g(0,0),0);b.rac(...g(2,0),0,1);const k=b.grid(11.8,g.top,3,1,1.25,1.1,'s');b.rac(...k(1,0),0,1)},
 // Festung auf dem Fels
 b=>{const h=b.hill(10.6,15.6,2.4);b.ramp(9,10.6,0,2.4);b.wall(11.2,h,1.6,S);const t=b.bunker(13.2,h,2.2,1.3,S);b.rac(13.2,h,1,1);b.hut(13.2,t,1.8,1.2,H);b.rac(13.2,t,0);b.rac(15,h,1)},
 // Burg des Felsenkönigs
 b=>{b.wall(9.4,0,2.6,S);b.wall(9.9,0,2,S);const t=b.bunker(12.2,0,2.6,1.6,S);b.rac(12.2,0,2,1);const g=b.grid(11,t,2,2,1.3,1.2,'sh');b.rac(...g(0,0),0,1);b.rac(...g(1,0),0);b.rac(...g(1,1),0,1);b.col(14.8,0,5,S);b.rac(14.8,2.5,1,1)},
 // ----- Welt 5 Pusteblumenwiese -----
 // schwebende Insel
 b=>{b.plat(12.2,15.4,3.8,.5);b.hut(13.4,3.8,1.8,1.3,H);b.rac(13.4,3.8,1);b.rac(13.4,5.36,0);b.wall(9.4,0,2.8,S);b.hut(11,0,1.8,1.3,H);b.rac(11,0,1);b.order('pi')},
 // Knallkisten-Kette
 b=>{b.tnt(9.8,0);const g=b.grid(10.5,0,3,1,1.1,1.2,'s');b.rac(...g(0,0),0,1);b.tnt(...g(1,0));b.rac(...g(2,0),0,1);b.plat(11.6,13.4,3.6,.4);b.tnt(12.9,3.6);b.rac(12,3.6,0);b.hut(14.9,0,1.2,1,S);b.rac(14.9,0,0,1)},
 // hinter der Riesenmauer
 b=>{b.hill(9.4,10.2,5.4);const g=b.grid(11.2,0,3,2,1.4,1.2,'hh');b.rac(...g(0,0),1);b.tnt(...g(1,0));b.rac(...g(2,0),1);b.rac(...g(0,1),0);b.rac(...g(2,1),0,1);b.order('pp')},
 // Inselkette
 b=>{b.plat(9.6,11,2.4,.4);b.plat(11.8,13.2,3.8,.4);b.plat(14,15.6,5.2,.4);b.hut(10.3,2.4,1.2,1,H);b.rac(10.3,2.4,0);b.rac(12.5,3.8,1);b.hut(14.8,5.2,1.4,1.2,H);b.rac(14.8,5.2,1,1)},
 // Knallkiste im Turm
 b=>{const t=b.hut(12,0,2,1.4,S);b.tnt(11.6,0);b.rac(12.4,0,0);const t2=b.hut(12,t,1.8,1.4,S,H);b.rac(12,t,1);const t3=b.hut(12,t2,1.6,1.2,H);b.rac(12,t2,0);b.tnt(12,t3);b.bunker(14.6,0,2,1.3,S);b.rac(14.6,0,1)},
 // Wolkenburg
 b=>{b.plat(10.6,15.4,3.6,.5);b.wall(11.1,3.6,1.6,S);const t=b.hut(12.6,3.6,2,1.4,H,S);b.rac(12.6,3.6,1);b.rac(12.6,t,0);b.tnt(13.95,3.6);b.rac(14.75,3.6,0);b.hut(12.6,0,2,1.3,H);b.rac(12.6,0,1)},
 // Kistenlager im Steinrahmen
 b=>{b.wall(10,0,2.4,S);b.wall(15,0,2.4,S);const t=b.slab(12.5,2.4,5.6,S);b.tnt(11,0);b.rac(12,0,1);b.tnt(13,0);b.rac(14.1,0,1);b.hut(12.3,t,2,1.3,H);b.rac(12.3,t,1);b.tnt(14.4,t)},
 // Höhle mit Knallkiste
 b=>{b.hill(13.8,15.2,3.6);b.plat(10.4,13.8,2.8,.5);b.tnt(13.2,0);b.rac(12.2,0,1);b.rac(11.2,0,0);b.post(10.7,0,1.6,H);b.hut(12,2.8,1.8,1.2,H);b.rac(12,2.8,1);b.rac(14.6,3.6,1)},
 // hängende Gärten
 b=>{b.plat(10,11.6,1.6,.4);b.plat(11.6,13.2,3,.4);b.plat(13.2,15,4.4,.4);b.hut(10.8,1.6,1.4,1.2,H);b.rac(10.8,1.6,0);b.hut(12.4,3,1.4,1.2,H);b.rac(12.4,3,0);b.hut(14.1,4.4,1.6,1.3,S,H);b.rac(14.1,4.4,1,1);b.rac(12.4,0,1);b.tnt(13.6,0)},
 // Pusteblumen-Palast hinter der Säule
 b=>{b.hill(9.2,10,4.6);const t=b.hut(12.2,0,2,1.4,H,S);b.rac(12.2,0,1);const t2=b.hut(12.2,t,1.8,1.3,E);b.rac(12.2,t,0);b.tnt(12.2,t2);const u=b.bunker(14.6,0,2,1.3,S);b.rac(14.6,0,0,1);b.rac(14.6,u,1)},
 // ----- Welt 6 Das große Finale -----
 // Turm mit Knallkern
 b=>{b.wall(9.2,0,2.4,S);const t=b.bunker(11.6,0,2.4,1.4,S);b.tnt(11.3,0);b.rac(11.95,0,0,1);const g=b.grid(10.5,t,2,2,1.2,1.2,'eh');b.rac(...g(0,0),0);b.rac(...g(1,1),0,1);const k=b.grid(13.4,0,2,3,1.1,1.1,'hes');b.rac(...k(0,0),0);b.rac(...k(1,1),0);b.rac(...k(0,2),0,1);b.rac(14.5,k.top,1)},
 // Höhlenfestung mit Wippe
 b=>{b.hill(13.8,15.6,3.6);b.plat(11,13.8,2.8,.5);b.bunker(12.4,0,2.2,1.2,S);b.rac(12.4,0,1,1);const t=b.seesaw(9.4,0,2.4,H,.6);b.rac(10.4,t,0);b.tnt(8.6,t);b.hut(12.2,2.8,1.6,1.2,E);b.rac(12.2,2.8,1);b.rac(14.8,3.6,2)},
 // Brücken und Stämme
 b=>{b.hill(8.8,10,3.4);b.hill(12,12.6,3.4);b.hill(15,15.6,3.4);b.beam(11.1,3.4,2.5,H);b.beam(13.8,3.4,2.8,H);b.ball(11.1,3.66,.4,H);b.rac(13.8,3.66,1);b.hut(11.1,0,1.6,1.3,H);b.rac(11.1,0,1);b.bunker(13.8,0,1.9,1.1,S);b.rac(13.8,0,0,1);b.rac(9.3,3.4,0)},
 // Inselburg mit Knallkisten
 b=>{b.plat(11.2,15.4,4.2,.5);const t=b.bunker(12.6,4.2,2.2,1.2,S);b.rac(12.6,4.2,1,1);b.tnt(14.2,4.2);b.rac(15,4.2,0,1);b.hut(12.6,t,1.6,1.1,E);b.rac(12.6,t,0);b.hut(13.4,0,2.2,1.4,S,H);b.rac(13.4,0,1);b.wall(10,0,3,S)},
 // Lawine: Brocken und Schneebälle oben links
 b=>{b.plat(8.8,11.2,5,.5);b.ball(9.4,5,.5,S);b.ball(10.5,5,.5,E);b.hut(12.2,0,1.8,1.4,E,S);b.rac(12.2,0,1,1);const t=b.hut(14.2,0,2,1.4,S);b.rac(14.2,0,1);b.hut(14.2,t,1.6,1.2,E);b.rac(14.2,t,1);b.rac(10,0,0,1)},
 // dreifacher Bunker
 b=>{let t=b.bunker(11.2,0,2.2,1.2,S);b.rac(11.2,0,1,1);t=b.bunker(11.2,t,2,1.1,S,H);b.rac(11.2,t-1.6,0,1);b.rac(11.2,t,1);const g=b.grid(13.2,0,2,3,1.2,1.1,'ses');b.rac(...g(0,0),0,1);b.rac(...g(1,1),0);b.tnt(...g(0,2));b.rac(...g(1,2),0,1);b.tnt(9.3,0);b.rac(9.3,.7,0)},
 // Wippe mit Knallkiste
 b=>{const t=b.seesaw(10.6,0,3.6,H,1);b.tnt(9.1,t);b.rac(12,t,1,1);b.hill(13.3,15.6,2.4);const g=b.grid(13.44,2.4,2,2,1.08,1.1,'se');b.rac(...g(0,0),0,1);b.rac(...g(1,0),0);b.rac(...g(0,1),0,1);b.rac(11.4,0,0)},
 // doppelte Mauer und Höhle
 b=>{b.wall(9,0,3,S);b.wall(10.4,0,4,S);b.hill(13.8,15.6,4);b.plat(11.4,13.8,2.6,.5);b.rac(12.6,0,1,1);b.tnt(13.3,0);b.hut(12.6,2.6,1.8,1.3,S,E);b.rac(12.6,2.6,1);b.rac(14.7,4,2)},
 // Kletterwand: Felsplatten kreuz und quer
 b=>{b.plat(9.6,11.4,1.8,.4);b.plat(12.4,14.2,1.8,.4);b.plat(11,12.8,3.6,.4);b.plat(13.8,15.6,3.6,.4);b.plat(12.2,14,5.4,.4);b.rac(10.5,1.8,1);b.rac(13.3,1.8,0,1);b.rac(11.9,3.6,0);b.tnt(14.7,3.6);b.rac(13.1,5.4,1,1);b.rac(14.2,0,1);b.box(9.9,1.8,.3,1,E)},
 // Burg des Waschbärkönigs
 b=>{b.wall(9,0,2.6,S);b.wall(9.5,0,1.8,S);const t=b.bunker(12,0,3,2.1,S);b.rac(12,0,3,1);const g=b.grid(10.6,t,2,2,1.4,1.2,'eh');b.rac(...g(0,0),0,1);b.rac(...g(1,0),1);b.rac(...g(0,1),0);b.rac(...g(1,1),0,1);b.rac(12,g.top,1,1);const k=b.grid(14.2,0,1,4,1.3,1.1,'sses');b.rac(...k(0,0),0,1);b.rac(...k(0,2),0);b.tnt(14.85,k.top)},
];
// Vorposten: zweite Festung weiter hinten (x 16–23.5), die Kamera fährt hin. g = Stockwerk-Baustoffe, a = Hauptstoff
const OUT=[
 // 0 Anhöhe mit Hütte
 (b,g,a)=>{b.ramp(16.2,17,0,2.2);const h=b.hill(17,23.4,2.2);const c=b.grid(18.4,h,3,1,1.4,1.25,g);b.rac(...c(0,0),1);b.rac(...c(2,0),0,1);b.rac(c(1,0)[0],c.top,0)},
 // 1 Felsnadel mit Turm, unten ein Haus
 (b,g,a)=>{b.hill(17.4,18.4,3);b.hut(17.9,3,1.2,1,a);b.rac(17.9,3,0);const c=b.grid(20.4,0,2,1,1.3,1.2,g);b.rac(...c(0,0),0);b.rac(...c(1,0),0)},
 // 2 hinter der Schlucht: Bunker auf der Klippe
 (b,g,a)=>{const h=b.hill(18.4,23.4,2.6);b.bunker(19.8,h,2.2,1.2,S);b.rac(19.8,h,1,1);const c=b.grid(21.4,h,1,2,1.4,1.1,g);b.rac(...c(0,0),0);b.rac(...c(0,1),0)},
 // 3 Tal mit Turm zwischen zwei Hängen
 (b,g,a)=>{b.hill(16.2,17.2,2.4);b.ramp(17.2,18.6,2.4,0);const c=b.grid(19,0,1,3,1.4,1.15,g);b.rac(...c(0,0),0);b.rac(...c(0,2),0,1);b.ramp(20.8,22.2,0,2.4);b.hill(22.2,23.4,2.4);b.rac(22.8,2.4,1)},
 // 4 Höhlenberg
 (b,g,a)=>{b.hill(20.2,23.4,4.2);b.plat(18,20.2,4,.6);b.post(17.6,0,1.6,a);b.rac(18.9,0,1);b.hut(18.6,4,1.6,1.1,a);b.rac(18.6,4,0);b.rac(21.6,4.2,0,1)},
 // 5 schwebende Inseln
 (b,g,a)=>{b.plat(17,18.8,3,.4);b.plat(19.6,21.4,3.6,.4);b.plat(22,23.4,2.4,.4);b.hut(17.9,3,1.3,1,a);b.rac(17.9,3,0);b.rac(20.5,3.6,1);b.hut(22.7,2.4,1.2,1,a);b.rac(22.7,2.4,0,1)},
 // 6 Knallkisten-Lager
 (b,g,a)=>{const c=b.grid(17,0,4,1,1.4,1.2,'s');b.rac(...c(0,0),0,1);b.tnt(...c(1,0));b.rac(...c(2,0),1);b.tnt(...c(3,0));const d=b.grid(17.7,c.top,2,1,1.4,1.1,g);b.rac(...d(0,0),0);b.rac(...d(1,0),0,1)},
 // 7 Burg auf dem Hügel
 (b,g,a)=>{const h=b.hill(16.6,23.4,1.2);const c=b.grid(17.4,h,4,2,1.4,1.2,g);b.rac(...c(0,0),1);b.rac(...c(2,0),0,1);b.rac(...c(1,1),0);b.rac(...c(3,1),0,1)},
 // 8 Steinschlag-Hang: Brocken oben, unten das Lager
 (b,g,a)=>{b.hill(16.4,18,4);b.ramp(18,20.6,4,0);b.ball(16.9,4,.45,S);b.ball(17.6,4,.38,S);const c=b.grid(20.9,0,2,2,1.2,1.1,g);b.rac(...c(0,0),0,1);b.rac(...c(1,0),0);b.rac(...c(0,1),0)},
 // 9 Wippe und Turm
 (b,g,a)=>{const t=b.seesaw(18,0,3.4,H,.9);b.tnt(16.6,t);b.rac(19.3,t,0);const c=b.grid(20.6,0,2,3,1.2,1.1,g);b.rac(...c(0,0),0);b.rac(...c(1,1),0,1);b.rac(...c(0,2),0)},
 // 10 Pyramide mit Wächtern
 (b,g,a)=>{const t=b.pyr(20,0,5,a,.6);b.rac(20,t,1,1);b.hut(17.3,0,1.3,1,a);b.rac(17.3,0,0);b.hut(22.9,0,1.2,1,a);b.rac(22.9,0,0,1)},
 // 11 Bunkerreihe
 (b,g,a)=>{for(const [x,k] of [[17.4,0],[19.9,1],[22.4,0]]){const t=b.bunker(x,0,2,1.1,a);b.rac(x,0,0,k);if(k)b.rac(x,t,1)}},
];
// welcher Vorposten zu welchem Level gehört (Welt 1 bleibt auf einem Bildschirm, nur das Waldfort hat einen)
const EX={10:0,12:1,13:7,14:3,16:0,17:5,18:9,19:8,20:7,
 21:11,22:3,23:4,24:8,25:1,26:5,27:11,28:2,29:7,30:0,
 31:2,32:10,33:4,34:7,35:1,36:11,37:5,38:8,39:3,40:2,
 41:5,42:6,43:9,44:0,45:7,46:4,47:3,48:1,49:6,50:10,
 51:6,52:2,53:8,54:5,55:9,56:7,57:4,58:10,59:1,60:6};
const EXM=[['h',H],['hh',H],['ee',E],['ss',S],['sh',H],['se',S]];
// Sterne-Ziel (3 Sterne) und Igelzahl je Level, ermittelt mit dem Rechenspieler (plan/igel-tests/bot.js): er sucht je Zug den besten
// Schuss und schießt dann mit ±3°, ±5 % Kraft daneben, 4 Versuche je Level. Sterne-Ziel = Mittel, Igel = zweitschlechtester Versuch + 1 (mind. Ziel + 2).
const PAR=[0,1,3,3,2,2,3,3,3,1,6,2,4,5,4,2,5,5,5,4,5,5,4,5,4,5,5,5,5,5,4,5,6,7,4,5,7,8,6,4,6,5,6,6,6,4,6,4,7,5,8,3,6,6,5,7,5,7,9,7,4];
const HED=[0,4,6,6,5,5,6,6,6,4,9,4,6,7,6,4,7,7,7,6,7,7,6,7,6,7,7,7,7,7,6,7,8,9,6,7,9,10,8,6,8,7,8,8,8,6,8,6,9,7,10,5,8,8,7,9,7,9,11,9,6];

function finish(L){L.wx=Math.max(15.6,...L.blocks.map(o=>o.x+o.w/2+.4),...L.hills.map(h=>h.x1),...L.rac.map(o=>o.x+1));L.top=Math.max(2,...L.blocks.map(o=>o.y+o.h/2),...L.rac.map(o=>o.y+RAC[o.s].r),...L.hills.map(h=>Math.max(h.hl,h.hr)),...L.tnt.map(o=>o.y+.35));return L}
function level(n){
 const k=n<=MAIN?n:(MAIN-9+((n-1)%10)),w=Math.min(5,Math.floor((k-1)/10)),b=Builder();
 LEVELS[k-1](b);if(EX[k]!==undefined)OUT[EX[k]](b,...EXM[w]);
 const L=b.L;L.n=n;L.w=w;L.par=PAR[k]||Math.max(1,Math.ceil(L.rac.length/2));
 const cnt=Math.max(L.par+1,HED[k]||L.rac.length+1);
 // Igelreihe: vorgegebener Anfang, danach gemischt aus den Igeln der Welt; der Neue der Welt kommt früh
 const kinds=WORLDS[w].hedges,r=rng(n*7919+13),M={i:'igel',d:'drei',s:'stachel',k:'kastanie',p:'puste'},pre=(L.order||'').split('').map(c=>M[c]);
 L.hedges=[];for(let i=0;i<cnt;i++)L.hedges.push(pre[i]||(i===0?kinds[w===1?1:0]:kinds[Math.floor(r()*kinds.length)]));
 return finish(L);
}

// Freies Spiel: Bauwerk aus den Leveln, Baustoff, Schwierigkeit, Igelzahl, Igelsorte und Welt (f = save.fp im Spiel)
const KINDS=['igel','drei','stachel','kastanie','puste'];
function freeLevel(seed,f){
 const r=rng(seed),mat=[null,H,E,S][f.mat||0],b=Builder(),band=[0,20,40][f.v??1];
 LEVELS[band+Math.floor(r()*20)](b);if((f.v??1)>0&&r()<(f.v===2?1:.5))OUT[Math.floor(r()*OUT.length)](b,...EXM[1+Math.floor(r()*5)]);
 const L=b.L;if(mat)for(const o of L.blocks)o.m=mat;
 L.n=seed;L.w=(f.world||0)%WORLDS.length;L.par=Math.max(1,Math.ceil(L.rac.length/2));
 const cnt=Math.max(2,Math.ceil(L.rac.length*[.35,.45,.55][f.v??1])+[1,2,4][f.hed??1]),kinds=f.kind>0?[KINDS[f.kind-1]]:KINDS;
 L.hedges=[];for(let i=0;i<cnt;i++)L.hedges.push(kinds[Math.floor(r()*kinds.length)]);
 return finish(L);
}

// ---------- Simulation ----------
function Sim(L,ev){
 const S=this;S.L=L;S.ev=ev||(()=>{});S.t=0;S.k=0;S.armed=false;S.us=[];S.kill=[];S.shot=null;S.booms=[];
 const w=S.world=new pl.World({gravity:V(0,-G)});
 const ground=w.createBody();ground.createFixture(pl.Edge(V(-40,0),V(60,0)),{friction:.9});ground.setUserData({kind:'ground'});
 for(const h of L.hills){const b=w.createBody();b.createFixture(pl.Polygon([V(h.x0,h.bot),V(h.x1,h.bot),V(h.x1,h.hr),V(h.x0,h.hl)]),{friction:h.ice?.04:.9});b.setUserData({kind:'hill',...h})}
 const add=(u,b)=>{u.b=b;b.setUserData(u);S.us.push(u);u.px=u.x=b.getPosition().x;u.py=u.y=b.getPosition().y;u.pa=u.a=b.getAngle();return u};
 for(const o of L.blocks){const M=MAT[o.m],b=w.createDynamicBody({position:V(o.x,o.y),angle:0,angularDamping:o.round?.15:0});b.createFixture(o.round?pl.Circle(o.w/2):pl.Box(o.w/2,o.h/2),{density:M.d,friction:M.f,restitution:M.r});
  add({kind:'block',m:o.m,w:o.w,h:o.h,round:o.round,pin:o.pin,hp:M.hp*Math.sqrt(o.w*o.h*(o.round?.785:1)/.13)*.7,hp0:0},b);
  // Wippe: Brett dreht sich um seine Mitte
  if(o.pin)w.createJoint(pl.RevoluteJoint({},ground,b,V(o.x,o.y)))}
 for(const o of L.tnt){const b=w.createDynamicBody({position:V(o.x,o.y)});b.createFixture(pl.Box(.35,.35),{density:.8,friction:.7});add({kind:'tnt',w:.7,h:.7,hp:.6,hp0:.6},b)}
 for(const o of L.rac){const R=RAC[o.s],b=w.createDynamicBody({position:V(o.x,o.y),angularDamping:2});b.createFixture(pl.Circle(R.r),{density:.9,friction:.8,restitution:.1});add({kind:'rac',s:o.s,r:R.r,hat:o.hat,hp:R.hp+(o.hat?5:0),hp0:0},b)}
 for(const u of S.us)if(!u.hp0)u.hp0=u.hp;
 // Stachel-Igel sticht durch Holz und Eis
 w.on('pre-solve',c=>{const a=c.getFixtureA().getBody().getUserData(),b=c.getFixtureB().getBody().getUserData();
  for(const [h,o] of [[a,b],[b,a]])if(h&&h.kind==='hedge'&&h.pierce>0&&o&&!o.dead&&((o.kind==='block'&&o.m!=='stein')||o.kind==='rac'||o.kind==='tnt')){c.setEnabled(false);if(!o.dying){o.dying=1;S.kill.push(o);h.pierce--;const v=h.b.getLinearVelocity();h.b.setLinearVelocity(V(v.x*.9,v.y*.9))}}});
 // Neue Berührungen tun weh, dauerhaftes Aufliegen (Gewicht) nur bei starkem Druck
 w.on('begin-contact',c=>{c.__t=S.k});
 w.on('post-solve',(c,imp)=>{if(!S.armed)return;const n=imp.normalImpulses,I=(n[0]||0)+(n[1]||0);if(I<(S.k-(c.__t||0)>3?1.4:.3))return;
  const a=c.getFixtureA().getBody().getUserData(),b=c.getFixtureB().getBody().getUserData();hurt(a,I,b);hurt(b,I,a)});
 function hurt(u,I,o){if(!u||u.dead||u.dying||!u.hp)return;let d=I-.3;
  if(o&&o.kind==='hedge'){d*=1.05;if(o.heavy&&u.m==='stein')d*=2.6}
  if(u.kind==='rac')d*=!o||o.kind==='ground'||o.kind==='hill'?.55:o.kind==='hedge'?1.3:.7;
  // dem Waschbärkönig tun nur Igel und Knallkisten weh, keine Trümmer
  if(u.kind==='rac'&&u.s===3){if(o&&o.kind!=='hedge')return;if(!o)d*=.5}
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
 this.world.step(DT,8,3);this.t++;this.k++;
 for(const u of this.us){if(u.dead)continue;const p=u.b.getPosition();u.x=p.x;u.y=p.y;u.a=u.b.getAngle()}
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

const api={pullPos,G,SX,SY,MAXPULL,VMAX,WX,DT,MAT,HEDGE,RAC,WORLDS,MAIN,PAR,HED,LEVELS,Builder,level,freeLevel,KINDS,Sim,rng};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.IgelKern=api;
})(typeof window!=='undefined'?window:globalThis);
