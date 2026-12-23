// Pfotenpark: Alma. Ihr Opa hat den Park gebaut, sie hat den Schlüssel aufgehoben.
// Sie sagt kurz etwas, wenn etwas Neues da ist, und verschwindet dann wieder. Nichts davon muss man wegklicken.
(function(){
'use strict';
// ---------- Was sie sagt ----------
const TEXT={
 hallo:['Da bist du ja. Ich bin Alma, mein Opa hat diesen Park gebaut.','Seit Jahren war keiner mehr hier. Spiel ein Level, dann holen wir uns die ersten Herzen.'],
 spaeter:['Hallo, ich bin Alma. Mein Opa hat diesen Park gebaut.','Schön, dass du schon angefangen hast. Ich bleibe jetzt hier und helfe mit.'],
 hammer:'Das reicht fürs Eingangstor. Tippe auf den Hammer.',
 // vor dem Bauen, sobald die Herzen reichen
 vor:[
  ['Das reicht fürs Eingangstor.','Das reicht fürs Fuchsgehege. Ich habe da schon jemanden schleichen sehen.','Für das Blumenbeet habe ich noch Samen in der Tasche.','Die Brücke ist morsch. Sollen wir sie neu bauen?','Hinter den Büschen steht ein Reh und traut sich nicht. Bauen wir ihm eine Lichtung?','Ohne Pavillon keine Musik. Die Herzen haben wir.'],
  ['Der alte Brunnen ist ganz zugewachsen. Den kriegen wir wieder hin.','Im Bach schwimmt ein Otter herum. Der braucht einen richtigen Teich.','Was hältst du von einem Marktstand? Ich bekomme langsam Hunger.','Flamingos mögen es flach und warm. Da hinten wäre Platz.','Das Bootshaus hat kein Dach mehr. Das ändern wir.','Wollen wir den Aussichtsturm wieder aufbauen? Ich halte die Leiter.'],
  ['Hier stand mal ein rotes Tor. Die Teile liegen noch im Schuppen.','Für den Roten Panda brauchen wir einen Baum zum Klettern.','Einen Steingarten hätte ich gern. Das Harken übernehme ich.','Bambus haben wir genug. Fehlt nur der Panda.','Mir wäre nach einer Tasse Tee. Bauen wir das Teehaus?','Ich habe Opas Notizen zum Koi-Teich gefunden. Wir können anfangen.'],
  ['In der Savanne brauchen wir zuerst Schatten. Die Hütte wäre gut.','Der Elefant braucht viel Platz. Den haben wir hier.','Unter der Plane steht noch der alte Geländewagen. Ob der noch fährt?','Ein Löwe will oben liegen. Also bauen wir ihm einen Felsen.','Von hier sieht man den Sonnenuntergang am besten. Da gehört ein Holzdeck hin.','Einen Affenbrotbaum pflanzt man nicht jeden Tag. Machst du mit?'],
  ['Mir frieren die Finger ein. Zuerst den Kakaostand, bitte.','Pinguine brauchen Eis und etwas zum Rutschen. Das bekommen wir hin.','Der See ist zugefroren. Daraus machen wir eine Eislaufbahn.','Der Eisbär badet gern. Sein Becken darf ruhig groß werden.','Eine Hütte mit Ofen, das wäre jetzt was.','Zum Winterland gehört ein Tannenbaum. Die Lichterkette habe ich schon entwirrt.'],
  ['Bei der Hitze brauchen wir etwas Kaltes. Wie wäre die Saftbar?','In den Bäumen kichert es schon. Bauen wir den Affen ihren Wald?','Für das Glashaus habe ich alle Scheiben geputzt. Das hat gedauert.','Der Tiger mag Schatten und viel Platz. Das steht so in Opas Buch.','Vom alten Tempel stehen noch ein paar Stufen. Den bauen wir wieder auf.','Bleibt noch der Wasserfall. Daran hat Opa bis zuletzt gebaut.']],
 // wenn es steht
 da:[
  ['Das Tor geht wieder auf! Opa hat jeden Morgen davor gefegt, auch im Regen.','Ein Fuchs! Pass auf dein Pausenbrot auf.','Riechst du das? Da kommen bestimmt bald die Hummeln.','Endlich trockene Füße. Ich bin als Kind hier zweimal in den Bach gefallen.','Ganz leise. Das Reh ist noch ein bisschen scheu.','Hier hat sonntags die Blaskapelle gespielt. Ziemlich schief, aber alle haben getanzt.'],
  ['Er läuft! Wirf ruhig eine Münze rein, ich schaue weg.','Der Otter ist kaum da und hat schon alles nass gemacht.','Der Marktstand hat wieder auf. Die Kürbisse sind schwerer, als sie aussehen.','Der Flamingo steht schon wieder auf einem Bein. Ich falle da nach drei Sekunden um.','Hier saß ich früher mit Opa beim Angeln. Gefangen haben wir nie etwas.','Von da oben sieht man den ganzen Park. Geh du vor, meine Knie brauchen etwas länger.'],
  ['Das Tor hat Opa aus Japan mitgebracht. In vierzehn Kisten.','Der Rote Panda sitzt oben im Baum und tut so, als wären wir nicht da.','Den Sand habe ich selbst geharkt. Bitte nicht durchlaufen.','Der Panda ist da und frisst. Er frisst eigentlich immer.','Der Tee ist fertig. Setz dich, die Arbeit läuft uns nicht weg.','Der große Orangefarbene kommt immer zuerst. Ich nenne ihn Kapitän.'],
  ['Die Hütte steht. Drinnen hängt noch Opas alter Hut.','Der Elefant ist da! Halt lieber Abstand, er duscht gern andere mit.','Er springt an! Beim dritten Versuch, aber er springt an.','Der Löwe schläft gleich wieder ein. Wecken würde ich ihn nicht.','Hier bleibe ich bis zum Sonnenuntergang. Bringst du mir was zu trinken mit?','Unter so einem Baum hat Opa immer Mittag gemacht. Meistens ist er dabei eingeschlafen.'],
  ['Kakao! Für mich mit Sahne. Viel Sahne.','Der Pinguin ist ausgerutscht und hat gleich ein Spiel daraus gemacht.','Das Eis hält. Und meine alten Schlittschuhe passen noch.','Der Eisbär ist gleich ins Wasser gesprungen. Mir wird schon vom Zusehen kalt.','Der Ofen brennt. Komm rein und mach die Tür zu.','Der Baum leuchtet! Den Stern wollte ich als Kind immer selbst aufsetzen.'],
  ['Einmal Mango für mich. Was nimmst du?','Der Affe hat meine Brille. Gib mir eine Minute.','Im Glashaus machen meine Haare, was sie wollen.','Der Tiger schaut uns an. Schau lieber freundlich zurück.','Alle Besucher dachten, der Tempel ist uralt. Opa hat nie etwas gesagt.','Da ist er, der Wasserfall. Opa ist damit nie fertig geworden. Wir schon.']],
 fertig:['Das ganze Waldtor steht wieder. Ich muss mich kurz setzen.','Der Seerosenteich sieht aus wie früher. Heute bleibe ich länger.','Der Bambusgarten ist fertig. Hör mal, wie es raschelt.','Die Savanne ist fertig. Und ich habe überall Sand in den Schuhen.','Das Winterland ist fertig. Meine Nase ist eiskalt.','Jetzt ist alles wieder da. Opa hätte dich gemocht.'],
 neu:['','Da ist er, der Seerosenteich. Ein bisschen zugewachsen, aber das kennen wir ja.','Der Bambusgarten! Hier habe ich immer Verstecken gespielt.','Willkommen in der Savanne. Die Jacke kannst du ausziehen.','Hier schneit es das ganze Jahr. Frag mich nicht, wie Opa das gemacht hat.','Der Dschungel. Den hat Opa als Letztes angefangen.'],
 ende:'Den Schlüssel teilen wir uns ab jetzt. Ich schließe morgen früh auf.',
 futter:'Satte Tiere helfen dir im Level schneller. Eine Portion kostet ein Herz.',
 baby:'Da ist ja ein Junges! Wie klein das noch ist.',
 // kleine Geschichten im Park, jede nur beim ersten Mal
 alltag:{regen:'Es regnet. Die Enten haben beste Laune.',buex:'Jonas! Dir läuft da jemand davon!',besuch:'Schau, da geht jemand die Nachbarn besuchen.',klasse:'Eine Schulklasse! Gleich wird es laut.',maler:'Da malt jemand unsere Tiere. Ich schaue später heimlich mal drüber.',morgen:'Guten Morgen! Ich schließe schnell auf.',abend:'Feierabend für heute. Die Tiere brauchen auch mal Ruhe.'},
 // wenn man sie antippt
 plausch:['Ich schaue nur kurz nach dem Rechten.','Opa hat morgens immer zuerst die Tiere begrüßt und dann uns.','Den Schlüssel hatte ich all die Jahre in der Küchenschublade.','Meine Schwester glaubt mir kein Wort. Ich schicke ihr heute ein Foto.','Früher hat der Eintritt zwanzig Pfennig gekostet.','Die Leute winken zurück, wenn du sie antippst.','Setz dich ruhig eine Weile auf die Bank. Mache ich auch.','Hast du den Vogel gehört? Der singt immer dasselbe Lied.','Ich wollte nur kurz vorbeischauen. Das war heute Morgen.','Gestern hat jemand gefragt, ob wir auch Dinosaurier haben.','Jonas füttert alle der Reihe nach. Vordrängeln versuchen sie trotzdem.','Kaum ist der Weg gefegt, liegt wieder Laub da.'],
 nacht:['So spät noch hier? Ich auch.','Abends mag ich den Park am liebsten.','Ich drehe noch eine Runde und mache dann Feierabend.']};

// ---------- Sprechblase ----------
const Alma={TEXT,figur:null};
let Q=[],jetzt=null,uhr=0,box=null;
const el=()=>{if(box)return box;box=document.createElement('button');box.id='alma';box.hidden=true;box.innerHTML='<img src="../art/pfoten/alma.webp" alt="Alma"><span aria-live="polite"></span>';box.onclick=()=>{if(!jetzt)return;Sound.play('tap');weiter()};document.body.append(box);return box};
const dauer=t=>2600+t.length*62;
const zeig=()=>{const b=el();jetzt=Q.shift()||null;clearTimeout(uhr);document.body.classList.toggle('redet',!!jetzt);if(!jetzt){b.hidden=true;return}b.querySelector('span').textContent=jetzt.t;b.classList.toggle('hoch',!!jetzt.hoch);b.hidden=false;b.classList.remove('neu');void b.offsetWidth;b.classList.add('neu');for(let i=0;i<3;i++)setTimeout(()=>Sound.play('pop',{rate:1.25+[.1,.32,.18][i],volume:.4}),i*95);if(Alma.figur)Alma.figur.rede(dauer(jetzt.t)/1000);uhr=setTimeout(weiter,dauer(jetzt.t))};
const weiter=()=>{const f=jetzt&&jetzt.fn;zeig();f&&f()};
// Neues verdrängt, was noch wartet. o.dazu hängt hinten an.
Alma.sag=(t,o={})=>{const l=(Array.isArray(t)?t:[t]).filter(Boolean).map(t=>({t,hoch:o.hoch}));if(!l.length)return;if(o.fn)l[l.length-1].fn=o.fn;if(o.dazu){Q.push(...l);if(!jetzt)zeig()}else{Q=l;zeig()}};
Alma.still=()=>{Q=[];if(jetzt){jetzt=null;zeig()}};
Alma.weiter=()=>jetzt&&weiter();
Object.defineProperty(Alma,'spricht',{get:()=>!!jetzt});

// ---------- Figur ----------
const PI=Math.PI,KLEID=0x3f7fa8,SCHUERZE=0xfff0cf,HAUT=0xffd9b8,GRAU=0xe4e0dc,HUT=0xe8c477;
Alma.koerper=b=>{const F=PM.F;b.dreh([[0,0],[7.4,0],[7.8,2],[5.6,10],[4.2,16],[2.6,18.6],[0,18.6]],KLEID,0,4.5,0,{n:32,v:.12});for(const q of[-1,1])b.kugel(2.6,0x7a4a34,q*3,2,1.6,{sz:1.4,sy:.75,n:10});
 b.dreh([[6.6,0],[7.5,1.5],[5.8,8],[4.7,13]],SCHUERZE,0,6,1,{n:32,v:.06,sx:.86,sz:1});b.box(5.4,3.4,.9,SCHUERZE,0,12.4,6,{r:.6,v:.05});b.ring(1.1,.42,F.gelb,0,14.2,6.9,{rx:0,n:12,m:5,v:0});b.box(.8,2.6,.6,F.gelb,0,10.6,6.8,{r:.2,v:0})};
Alma.kopf=b=>{const F=PM.F;b.kugel(7.3,HAUT,0,0,0,{n:22,sy:.97,v:.05});b.kugel(7.7,GRAU,0,.4,-1.6,{n:22,sy:.86,v:.12});for(const q of[-1,1]){b.kugel(3,GRAU,q*6,1.4,2.2,{n:12,sy:1.3,v:.1});b.kugel(1.7,0xffa9a0,q*4.1,-2.3,5,{n:10,sz:.35,sy:.75,v:0,fein:1});
  b.ring(2,.3,0x8a4b2e,q*2.75,.3,7.2,{rx:0,ry:q*.3,n:20,m:6,v:0,fein:1});b.kugel(.95,0x2a1a1c,q*2.6,.2,6.75,{n:10,sy:1.3,sz:.5,v:0,fein:1});b.kugel(.3,0xffffff,q*2.6+.35,.75,7.25,{n:6,v:0,fein:1})}
 b.stab([-.8,.5,7.5],[.8,.5,7.5],.28,0x8a4b2e,{n:6,v:0,fein:1});b.kugel(.95,0xf5b99a,0,-1.3,7.3,{n:10,v:0,fein:1});b.ring(1.9,.32,0xb5503f,0,-2.5,6.4,{rx:0,rz:PI+.35,bogen:PI-.7,n:12,m:6,v:0,fein:1});
 b.kugel(3.4,GRAU,0,2.6,-8.4,{n:14,v:.15});
 b.zyl(12.6,12.2,1.1,HUT,0,4.6,-.8,{n:28,rx:-.12,v:.08});b.dreh([[0,6.2],[3.6,5.9],[6.3,4],[7.3,0]],HUT,0,5.2,-1.2,{n:22,rx:-.12,v:.12});b.zyl(7.6,7.3,1.8,F.rot,0,5.4,-1.2,{n:22,rx:-.12,v:0});for(const[x,c]of[[4.2,F.gelb],[5.8,F.weiss]])b.kugel(1.4,c,x,7,4.2-(x-4)*.8,{n:9,v:0})};
Alma.arm=b=>{b.kugel(2.3,KLEID,0,0,0,{n:14,v:0});b.stab([0,0,0],[0,-7,0],2.2,KLEID,{n:14,v:0,r1:1.8});b.kugel(2,HAUT,0,-8,0,{n:14,v:0})};

Alma.modell=()=>{const g=new THREE.Group(),k=new THREE.Group(),kopf=PM.netz(Alma.kopf);kopf.position.y=30;k.add(PM.netz(Alma.koerper),kopf);const arme=[-1,1].map(q=>{const a=PM.netz(Alma.arm);a.position.set(q*3.5,20.4,.4);a.rotation.z=q*.38;k.add(a);return a});g.add(k);return{g,k,kopf,arme}};
// Sie wartet am nächsten Bauplatz auf dem Weg und geht hin, wenn er sich ändert
class Figur{constructor(w){Object.assign(this,Alma.modell());this.w=w;this.gr=1.4;this.g.scale.setScalar(this.gr);w.sz.add(this.g);this.t=0;this.z=null;this.ziel=0;this.red=0;this.jub=0;this.ph=0;this.ry=0;this.x=0;w.alma=this}
 hin(z,sofort){this.ziel=z;if(this.z==null||sofort||Math.abs(this.z-z)>520)this.z=z}
 rede(s){this.red=s}
 freu(){this.jub=2.2;this.w.herzen.neu({x:this.x,y:62,z:this.z,vy:28,d:1.2,s0:.9,auf:1})}
 bild(dt){if(this.z==null)return;this.t+=dt;const t=this.t,P=ParkWelt,dz=this.ziel-this.z,geht=Math.abs(dz)>2;if(geht){const s=Math.sign(dz)*Math.min(Math.abs(dz),52*dt);this.z+=s;this.ph+=dt*10}
  this.x=P.wegX(this.z)+(geht?0:12);const auf=this.w.bruecke&&Math.abs(this.z+240)<48?15*(1-((this.z+240)/48)**2)+5:0;this.x0=this.x0==null?this.x:P.weich(this.x0,this.x,3,dt);this.x=this.x0;
  this.red=Math.max(0,this.red-dt);this.jub=Math.max(0,this.jub-dt);const ry=geht?(dz>0?0:PI):Math.sin(t*.4)*.35;this.ry+=P.winkel(ry-this.ry)*Math.min(1,dt*6);
  const h=this.jub>0?Math.abs(Math.sin(t*8))*11:geht?Math.abs(Math.sin(this.ph))*2.4:0,k=this.red>0?Math.sin(t*9)*.05:0;this.g.position.set(this.x,auf+h,this.z);this.g.rotation.y=this.ry;this.k.rotation.z=geht?Math.sin(this.ph)*.07:k*.5;this.k.scale.y=1+Math.sin(t*2.2)*.012;this.kopf.rotation.set(k,Math.sin(t*.7)*.15,k*.8);
  const w=[.25,.25];if(this.jub>0)w[0]=w[1]=2.7+Math.sin(t*14)*.25;else if(this.red>0)w[1]=1.3+Math.sin(t*5)*.45;else if(geht){w[0]=.3+Math.sin(this.ph)*.2;w[1]=.3-Math.sin(this.ph)*.2}
  this.arme.forEach((a,i)=>{const q=i?1:-1;a.rotation.z=P.weich(a.rotation.z,q*Math.max(.3,w[i]),10,dt)})}}
Alma.Figur=Figur;window.Alma=Alma;
})();
