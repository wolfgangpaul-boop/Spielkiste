// Igelschleuder – Kern: Level und Physik, ohne Bildschirm.
// Läuft im Spiel und im Prüf-Rechner (Node), damit beide genau dieselbe Welt rechnen.
// Physik: planck.js (Box2D), Maße in Metern, y zeigt nach oben, Boden bei y = 0.
(function(root){
const pl=root.planck||(typeof require==='function'?require('../lib/planck.min.js'):null);
const V=pl.Vec2;
const G=10,SX=2.0,SY=2.2,MAXPULL=1.5,VMAX=12.5,WX=15.6,DT=1/60;

// Baustoffe: Dichte, Reibung, Abprall, Lebenspunkte
const MAT={
 holz:{d:1,f:.7,r:.05,hp:5},
 eis:{d:.9,f:.12,r:.1,hp:2.2},
 stein:{d:2.4,f:.85,r:.02,hp:14}};
// Igel: Radius, Dichte
// Igel kleiner als früher (Faktor .76), Dichte so erhöht, dass die Masse gleich bleibt
const HEDGE={igel:{r:.35,d:5.2},drei:{r:.35,d:5.2},stachel:{r:.335,d:5.54},kastanie:{r:.41,d:5.2},puste:{r:.335,d:3.81},klein:{r:.23,d:5.2}};
// Waschbären: klein, mittel, groß; mit Topf auf dem Kopf halten sie mehr aus
const RAC=[{r:.4,hp:3.2},{r:.52,hp:5.5},{r:.7,hp:9}];

function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

// ---------- Baukasten für Level ----------
function Builder(){
 const L={blocks:[],rac:[],hills:[],tnt:[]};
 const box=(x,y,w,h,m)=>{L.blocks.push({x,y:y+h/2,w,h,m});return y+h};
 const post=(x,y,h,m)=>box(x,y,.26,h,m);
 const beam=(x,y,w,m)=>box(x,y,w,.26,m);
 const rac=(x,y,s=0,hat=0)=>{L.rac.push({x,y:y+RAC[s].r,s,hat})};
 const hill=(x0,x1,h)=>{L.hills.push({x0,x1,h});return h};
 const tnt=(x,y)=>{L.tnt.push({x,y:y+.35});return y+.7};
 // Hütte: zwei Pfosten und ein Dach; liefert die Höhe der Dachoberkante
 const hut=(x,y,w,h,m,mr)=>{post(x-w/2+.13,y,h,m);post(x+w/2-.13,y,h,m);return beam(x,y+h,w+.24,mr||m)};
 // Säule aus Würfeln
 const col=(x,y,n,m,s=.5)=>{for(let i=0;i<n;i++)box(x,y+i*s,s,s,m);return y+n*s};
 // Pyramide aus Würfeln
 const pyr=(x,y,n,m,s=.56)=>{for(let r=0;r<n;r++)for(let i=0;i<n-r;i++)box(x+(i-(n-r-1)/2)*s,y+r*s,s,s,m);return y+n*s};
 return {L,box,post,beam,rac,hill,tnt,hut,col,pyr};
}

// ---------- Welten ----------
const WORLDS=[
 {name:'Waldwiese',neu:'',hedges:['igel']},
 {name:'Herbstwald',neu:'Neu sind die Drillinge. Tippe, während sie fliegen, dann teilen sie sich in drei.',hedges:['igel','drei']},
 {name:'Winterwald',neu:'Eis bricht leicht. Der Stachel-Igel schießt durch Holz und Eis, wenn du im Flug tippst.',hedges:['igel','stachel','drei']},
 {name:'Felsenburg',neu:'Stein ist schwer und hart. Die Kastanie knackt ihn, wenn du im Flug tippst.',hedges:['kastanie','igel','stachel']},
 {name:'Pusteblumenwiese',neu:'Die Pusteblume schwebt, wenn du im Flug tippst. Noch einmal tippen, dann fällt sie. Knallkisten explodieren, wenn man sie trifft.',hedges:['puste','igel','kastanie']},
 {name:'Das große Finale',neu:'Hier kommt alles zusammen.',hedges:['drei','stachel','kastanie','puste','igel']}];
const MAIN=60;

// Bauanleitungen. b = Baukasten, m = Baustoffe {a: Hauptstoff, b: zweiter, c: dritter}, v = Schwierigkeit 0..1
const LAYOUTS=[
 // 0 Erste Hütte
 (b,m,v)=>{b.hut(11.2,0,2.2,1.5,m.a);b.rac(11.2,0,v>.5?1:0)},
 // 1 Zwei Hütten
 (b,m,v)=>{b.hut(9.6,0,2,1.4,m.a);b.rac(9.6,0,0);b.hut(13.2,0,2.2,1.6,m.b);b.rac(13.2,0,v>.4?1:0)},
 // 2 Turm aus zwei Hütten
 (b,m,v)=>{if(v>.5)b.col(9.4,0,3,m.b==='holz'?'stein':m.b);let t=b.hut(11.5,0,2.2,1.5,m.a);b.rac(11.5,0,0);t=b.hut(11.5,t,2,1.4,m.b);b.rac(11.5,t-1.66,v>.5?1:0);if(v>.3)b.rac(11.5,t,0)},
 // 3 Mauer vor der Hütte
 (b,m,v)=>{b.col(8.8,0,3+Math.round(v*2),m.b);b.col(9.3,0,2+Math.round(v*2),m.b);b.hut(12,0,2.2,1.6,m.a);b.rac(12,0,1);b.rac(14.2,0,0)},
 // 4 Fort auf dem Hügel
 (b,m,v)=>{const h=b.hill(10.2,15.6,1.4);const t=b.hut(12.6,h,2.4,1.5,m.a);b.rac(12.6,h,1);b.rac(12.6,t,0);if(v>.4){b.hut(14.6,h,1.4,1.2,m.b);b.rac(14.6,h,0)}},
 // 5 Pyramide
 (b,m,v)=>{const n=v>.5?5:4,t=b.pyr(11.6,0,n,m.a);b.rac(11.6,t,v>.5?1:0);b.rac(14.6,0,0)},
 // 6 Brücke zwischen zwei Türmen
 (b,m,v)=>{const h=2.6;b.post(9.3,0,h,m.a);b.post(10.1,0,h,m.a);b.post(13.3,0,h,m.a);b.post(14.1,0,h,m.a);const t=b.beam(11.7,h,5.3,m.b);b.rac(11.7,t,1);b.rac(11.7,0,0);if(v>.5){b.rac(9.7,t,0);b.rac(13.7,t,0)}},
 // 7 Burg: zwei Hütten unten, eine oben
 (b,m,v)=>{b.hut(10,0,2,1.5,m.a);b.hut(13.4,0,2,1.5,m.a);b.rac(10,0,0);b.rac(13.4,0,0);const t=b.beam(11.7,1.76,5.6,m.b);const u=b.hut(11.7,t,2.2,1.4,m.a,m.b);b.rac(11.7,t,v>.5?2:1);if(v>.6)b.rac(11.7,u,0)},
 // 8 Hoher Turm
 (b,m,v)=>{if(v>.5){b.col(9.6,0,4,'stein');b.col(10.1,0,3,'stein')}let t=0;const n=v>.5?4:3;for(let i=0;i<n;i++){const y=t;t=b.hut(11.8,y,1.7-i*.08,1.25,i%2?m.b:m.a);b.rac(11.8,y,i===n-1?1:0)}b.rac(11.8,t,0)},
 // 9 Festung mit großem Waschbären
 (b,m,v)=>{b.col(8.6,0,4,m.b);const h=b.hill(10,15.6,1);b.post(10.6,h,2.2,m.a);b.post(14.6,h,2.2,m.a);b.post(12.6,h,2.2,m.c||m.a);const t=b.beam(11.6,h+2.2,2,m.b);b.beam(13.6,h+2.2,2,m.b);b.rac(11.6,h,1);b.rac(13.6,h,2,v>.5?1:0);b.rac(12.6,t,0)},
 // 10 Stelzenhaus
 (b,m,v)=>{if(v>.6)b.col(9.2,0,3,m.b);const h=2.2;b.post(10.6,0,h,m.a);b.post(12.4,0,h,m.a);b.post(14.2,0,h,m.a);const t=b.beam(12.4,h,4.1,m.b);const u=b.hut(12.4,t,2.4,1.4,m.a,m.b);b.rac(12.4,t,1);b.rac(12.4,0,0);if(v>.5)b.rac(12.4,u,0)},
 // 11 Treppe
 (b,m,v)=>{for(let i=0;i<4;i++){b.col(9.4+i*1.4,0,i+1,i%2?m.b:m.a,.6);b.col(10+i*1.4,0,i+1,i%2?m.b:m.a,.6)}b.rac(9.7,.6,0);b.rac(12.5,1.8,0);b.rac(13.9,2.4,v>.5?1:0)},
 // 12 Knallkiste im Haus
 (b,m,v)=>{b.hut(10.2,0,2,1.6,m.a);b.tnt(10.2,0);b.hut(12.8,0,2.2,1.6,m.a);b.rac(12.8,0,1);const t=b.beam(11.5,1.86,5,m.b);b.hut(11.5,t,2,1.3,m.a);b.rac(11.5,t,0);b.rac(14.6,0,0)},
 // 13 Zwei Türme hinter einer Mauer
 (b,m,v)=>{b.col(8.8,0,5,m.b);let t=b.hut(11.4,0,1.6,1.4,m.a);t=b.hut(11.4,t,1.6,1.2,m.a);b.rac(11.4,0,0);b.rac(11.4,t,0);let u=b.hut(14,0,1.6,1.4,m.c||m.a);u=b.hut(14,u,1.6,1.2,m.c||m.a);b.rac(14,0,0);b.rac(14,u,v>.5?1:0)},
 // 14 Versteck: Kasten hinter hoher Mauer
 (b,m,v)=>{b.col(9,0,6,m.b);b.col(9.5,0,5,m.b);b.post(11.4,0,1.5,m.c||m.b);b.post(14.4,0,1.5,m.c||m.b);b.beam(12.9,1.5,3.3,m.a);b.rac(12.2,0,1);b.rac(13.6,0,0)},
 // 15 Wippe auf dem Hügel mit Kugel
 (b,m,v)=>{const h=b.hill(9.6,12.2,1.8);b.hut(10.9,h,2,1.3,m.a);b.rac(10.9,h,0);b.hut(13.8,0,2.2,1.8,m.b);b.rac(13.8,0,1);b.col(15.2,0,3,m.a)},
];

// Ablauf der 60 Level: [Bauanleitung, Baustoffe, Schwierigkeit]
const H='holz',E='eis',S='stein';
const PLAN=[
 // Welt 1 Waldwiese: nur Holz
 [0,{a:H},0],[1,{a:H,b:H},0],[2,{a:H,b:H},0],[5,{a:H},.3],[3,{a:H,b:H},0],[4,{a:H,b:H},.3],[6,{a:H,b:H},.3],[10,{a:H,b:H},.3],[7,{a:H,b:H},.4],[9,{a:H,b:H},.3],
 // Welt 2 Herbstwald: Holz, erste Steine
 [1,{a:H,b:H},.6],[5,{a:H},.6],[11,{a:H,b:H},.3],[6,{a:H,b:S},.6],[2,{a:H,b:S},.6],[7,{a:H,b:S},.6],[13,{a:H,b:H},.3],[4,{a:H,b:S},.6],[8,{a:H,b:H},.3],[9,{a:H,b:S,c:H},.6],
 // Welt 3 Winterwald: Eis
 [0,{a:E},.6],[1,{a:E,b:H},.6],[3,{a:E,b:E},.6],[5,{a:E},.6],[2,{a:E,b:H},.6],[10,{a:E,b:H},.6],[13,{a:E,b:H,c:E},.6],[7,{a:E,b:H},.7],[8,{a:E,b:H},.6],[9,{a:E,b:H,c:E},.7],
 // Welt 4 Felsenburg: Stein
 [0,{a:S},.6],[2,{a:S,b:H},.6],[6,{a:S,b:S},.6],[3,{a:S,b:S},.6],[5,{a:S},.6],[10,{a:S,b:H},.7],[7,{a:H,b:S},.7],[13,{a:S,b:S,c:H},.7],[15,{a:S,b:H},.6],[9,{a:S,b:S,c:S},.8],
 // Welt 5 Pusteblumenwiese: Verstecke und Knallkisten
 [14,{a:H,b:S,c:H},.5],[12,{a:H,b:H},.5],[14,{a:E,b:S,c:E},.6],[12,{a:E,b:H},.6],[6,{a:H,b:E},.7],[14,{a:S,b:S,c:H},.7],[12,{a:S,b:H},.7],[4,{a:S,b:E},.7],[8,{a:H,b:S},.7],[9,{a:E,b:S,c:H},.8],
 // Welt 6 Das große Finale
 [7,{a:S,b:E},.8],[13,{a:E,b:S,c:H},.8],[12,{a:S,b:S},.8],[11,{a:S,b:E},.8],[10,{a:S,b:S},.8],[14,{a:S,b:S,c:S},.8],[8,{a:S,b:E},.8],[15,{a:S,b:S},.8],[6,{a:S,b:S},.9],[9,{a:S,b:S,c:S},.9]];

// Sterne-Ziel (3 Sterne) und Igelzahl je Level, ermittelt mit einem Rechenspieler, der wie ein Mensch leicht daneben zielt
// (je Level 5 Versuche mit ±3° und ±5 % Kraft). Igel = schlechtester Versuch + 3 (Welt 1) bzw. + 2 Reserve.
const PAR=[0,1,3,2,2,2,3,2,1,3,2,2,1,2,3,2,2,3,2,2,2,1,2,2,1,2,2,2,3,3,2,1,2,2,2,1,2,2,3,3,2,2,2,3,2,2,2,2,3,3,2,3,2,2,2,2,2,3,2,2,2];
const HED=[0,4,6,6,5,5,6,5,4,6,5,4,3,4,6,4,4,5,4,4,4,3,4,4,3,5,4,5,5,5,4,3,4,4,4,3,4,4,5,6,4,4,4,5,4,5,4,4,6,5,4,5,4,4,4,4,4,5,4,4,4];

function level(n){
 const k=n<=MAIN?n:(MAIN-9+((n-1)%10)),w=Math.min(5,Math.floor((k-1)/10)),[li,m,v]=PLAN[k-1],b=Builder();
 LAYOUTS[li](b,m,n>MAIN?Math.min(1,v+.1):v);
 const L=b.L;L.n=n;L.w=w;L.par=n<=MAIN?(PAR[n]||L.rac.length):PAR[k]||3;
  const cnt=n<=MAIN?HED[n]:Math.max(HED[k]||4,L.par+2);
 // Igelreihe: der Neue der Welt kommt früh, damit man ihn ausprobiert
 const kinds=WORLDS[w].hedges,r=rng(n*7919+13);L.hedges=[];
 for(let i=0;i<cnt;i++)L.hedges.push(i===0?kinds[0]:kinds[Math.floor(r()*kinds.length)]);
 if(w>=1&&!L.hedges.slice(0,2).includes(kinds[w===1?1:0]))L.hedges[1]=kinds[w===1?1:0];
 L.top=Math.max(2,...L.blocks.map(o=>o.y+o.h/2),...L.rac.map(o=>o.y+RAC[o.s].r),...L.hills.map(h=>h.h));
 return L;
}

// Freies Spiel: eigenes Level aus Bauwerk, Baustoff, Schwierigkeit, Igelzahl, Igelsorte und Welt (f = save.fp im Spiel)
const KINDS=['igel','drei','stachel','kastanie','puste'];
function freeLevel(seed,f){
 const r=rng(seed),mat=[null,H,E,S][f.mat||0],b=Builder();let li,m;
 if(mat){li=Math.floor(r()*LAYOUTS.length);m={a:mat,b:mat,c:mat}}else{const p=PLAN[Math.floor(r()*PLAN.length)];li=p[0];m=p[1]}
 LAYOUTS[li](b,m,[.3,.6,.9][f.v??1]);
 const L=b.L;L.n=seed;L.w=(f.world||0)%WORLDS.length;L.par=Math.max(1,Math.ceil(L.rac.length/2));
 const cnt=Math.max(3,L.rac.length+[1,2,4][f.hed??1]),kinds=f.kind>0?[KINDS[f.kind-1]]:KINDS;
 L.hedges=[];for(let i=0;i<cnt;i++)L.hedges.push(kinds[Math.floor(r()*kinds.length)]);
 L.top=Math.max(2,...L.blocks.map(o=>o.y+o.h/2),...L.rac.map(o=>o.y+RAC[o.s].r),...L.hills.map(h=>h.h));
 return L;
}

// ---------- Simulation ----------
function Sim(L,ev){
 const S=this;S.L=L;S.ev=ev||(()=>{});S.t=0;S.k=0;S.armed=false;S.us=[];S.kill=[];S.shot=null;S.booms=[];
 const w=S.world=new pl.World({gravity:V(0,-G)});
 const ground=w.createBody();ground.createFixture(pl.Edge(V(-40,0),V(60,0)),{friction:.9});ground.setUserData({kind:'ground'});
 for(const h of L.hills){const b=w.createBody(V((h.x0+h.x1)/2,h.h/2));b.createFixture(pl.Box((h.x1-h.x0)/2,h.h/2),{friction:.9});b.setUserData({kind:'hill',...h})}
 const add=(u,b)=>{u.b=b;b.setUserData(u);S.us.push(u);u.px=u.x=b.getPosition().x;u.py=u.y=b.getPosition().y;u.pa=u.a=b.getAngle();return u};
 for(const o of L.blocks){const M=MAT[o.m],b=w.createDynamicBody({position:V(o.x,o.y),angle:0});b.createFixture(pl.Box(o.w/2,o.h/2),{density:M.d,friction:M.f,restitution:M.r});
  add({kind:'block',m:o.m,w:o.w,h:o.h,hp:M.hp*Math.sqrt(o.w*o.h/.13)*.7,hp0:0},b)}
 for(const o of L.tnt){const b=w.createDynamicBody({position:V(o.x,o.y)});b.createFixture(pl.Box(.35,.35),{density:.8,friction:.7});add({kind:'tnt',w:.7,h:.7,hp:.6,hp0:.6},b)}
 for(const o of L.rac){const R=RAC[o.s],b=w.createDynamicBody({position:V(o.x,o.y),angularDamping:2});b.createFixture(pl.Circle(R.r),{density:.9,friction:.8,restitution:.1});add({kind:'rac',s:o.s,r:R.r,hat:o.hat,hp:R.hp+(o.hat?3:0),hp0:0},b)}
 for(const u of S.us)if(!u.hp0)u.hp0=u.hp;
 // Stachel-Igel sticht durch Holz und Eis
 w.on('pre-solve',c=>{const a=c.getFixtureA().getBody().getUserData(),b=c.getFixtureB().getBody().getUserData();
  for(const [h,o] of [[a,b],[b,a]])if(h&&h.kind==='hedge'&&h.pierce>0&&o&&!o.dead&&((o.kind==='block'&&o.m!=='stein')||o.kind==='rac'||o.kind==='tnt')){c.setEnabled(false);if(!o.dying){o.dying=1;S.kill.push(o);h.pierce--;const v=h.b.getLinearVelocity();h.b.setLinearVelocity(V(v.x*.9,v.y*.9))}}});
 // Neue Berührungen tun weh, dauerhaftes Aufliegen (Gewicht) nur bei starkem Druck
 w.on('begin-contact',c=>{c.__t=S.k});
 w.on('post-solve',(c,imp)=>{if(!S.armed)return;const n=imp.normalImpulses,I=(n[0]||0)+(n[1]||0);if(I<(S.k-(c.__t||0)>3?1.4:.3))return;
  const a=c.getFixtureA().getBody().getUserData(),b=c.getFixtureB().getBody().getUserData();hurt(a,I,b);hurt(b,I,a)});
 function hurt(u,I,o){if(!u||u.dead||u.dying||!u.hp)return;let d=I-.3;
  if(o&&o.kind==='hedge'){d*=1.25;if(o.heavy&&u.m==='stein')d*=2.6}
  if(u.kind==='rac')d*=o&&(o.kind==='ground'||o.kind==='hill')?.55:1.3;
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
Sim.prototype.explode=function(x,y){const R=2.8;this.booms.push({x,y});this.ev('boom',{x,y});
 for(const o of this.us){if(o.dead||o.dying)continue;const p=o.b.getPosition(),dx=p.x-x,dy=p.y-y,d=Math.hypot(dx,dy);if(d>R||d<1e-3)continue;const k=1-d/R,m=o.b.getMass();
  o.b.applyLinearImpulse(V(dx/d*k*11*Math.sqrt(m),(dy/d*k*11+2*k)*Math.sqrt(m)),p,true);if(o.hp&&o.kind!=='hedge')this.hurt(o,.3+k*7,null)}};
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
 for(const u of this.us){if(u.dead)continue;if(u.y<-3||u.x>WX+9||u.x<-6){if(u.kind==='hedge')this.removeU(u,true);else{u.dying=1;this.removeU(u)}}}
 if(this.us.length>200&&this.t%60===0)this.us=this.us.filter(u=>!u.dead);
 if(s&&!quiet){s.t+=DT;let mv=false;for(const u of this.us){if(u.dead||u.kind==='ground')continue;if(!u.b.isAwake())continue;const v=u.b.getLinearVelocity();if(Math.abs(v.x)+Math.abs(v.y)>.12||Math.abs(u.b.getAngularVelocity())>.25){mv=true;break}}
  s.quiet=mv?0:s.quiet+DT}
};
// Zug vorbei? (alles ruhig oder lange genug gewartet)
Sim.prototype.done=function(){const s=this.shot;if(!s)return true;if(s.us.some(u=>!u.dead&&u.sp==='glide'))return false;return s.quiet>.5||s.t>11||(s.t>6&&s.us.every(u=>u.dead||Math.hypot(u.b.getLinearVelocity().x,u.b.getLinearVelocity().y)<.4))};
Sim.prototype.endShot=function(){if(!this.shot)return;for(const u of this.us)if(u.kind==='hedge'&&!u.dead)this.removeU(u);this.shot=null};

const api={pullPos,G,SX,SY,MAXPULL,VMAX,WX,DT,MAT,HEDGE,RAC,WORLDS,MAIN,PAR,PLAN,LAYOUTS,level,freeLevel,KINDS,Sim,rng};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.IgelKern=api;
})(typeof window!=='undefined'?window:globalThis);
