// Kräuterhexe: Regeln, ohne Bild. Gepflücktes zieht als Schweif hinterher; je länger er am Kessel ist, desto mehr bringt er.
(function(root){
'use strict';
// Kräuter: f = Farbe von Kraut und Trank, w = Wirkung im Bild, p = Wert, ab = so oft muss es schon geknallt haben, art = wie man es bekommt
const KRAUT={
 klee:{n:'Kicherklee',art:'flug',f:'#62d83e',w:'kicher',form:0,p:2,ab:0},
 mohn:{n:'Schnarchmohn',art:'flug',f:'#ff4636',w:'haar',form:1,p:3,ab:1},
 pilz:{n:'Hüpfling',art:'flucht',f:'#ff9a2c',w:'huepf',form:2,p:6,ab:3}};
const TRANK={};for(const k in KRAUT)TRANK[k]=KRAUT[k];
// Was am Haus gebaut wird, der Reihe nach. Hinter der Tür liegt die Stube.
const HAUS=[{k:'fenster',n:'Fenster',p:15},{k:'dach',n:'Dach',p:75},{k:'tuer',n:'Tür',p:180},{k:'garten',n:'Garten',p:320},{k:'kamin',n:'Schornstein',p:500}];
const STUBE={
 lampe:{n:'Lampe',k:120,v:['Kürbis','Pilze','Kerzen']},
 korb:{n:'Katzenkorb',k:180,v:['Samt','Kürbis','Hexenhut']},
 teppich:{n:'Teppich',k:260,v:['Mond','Kleeblatt','Sterne']},
 sessel:{n:'Sessel',k:380,v:['Pflaume','Moos','Senf']},
 bild:{n:'Bild',k:540,v:['Oma','Kröte','Vollmond']},
 pflanze:{n:'Zimmerpflanze',k:750,v:['Schnapper','Kaktus','Augenblume']},
 ofen:{n:'Kamin',k:1000,v:['Stein','Kachel','Drache']},
 regal:{n:'Bücherregal',k:1350,v:['Eiche','Blau','Schief']},
 kugel:{n:'Kristallkugel',k:1800,v:['Lila','Grün','Feuer']},
 tapete:{n:'Tapete',k:2400,v:['Pflaume','Tanne','Nachtblau']},
 bett:{n:'Bett',k:3100,v:['Himmelbett','Moosbett','Sternenbett']},
 uhr:{n:'Standuhr',k:4000,v:['Eule','Katze','Mond']}};
const TAG=150,NACHT=.62; // Sekunden je Tag; ab diesem Anteil ist Nacht

// last = der Schweif, knalle = wie oft schon gebraut, rekord = längster Schweif
const neu=()=>({v:4,geld:0,geholfen:0,last:[],knalle:0,rekord:0,koch:null,offen:{klee:1},haus:0,huetten:[],land:[],stube:{},hat:{},gaeste:[],gid:1,gt:1,uhr:10,z:Date.now()});
const herzen=s=>Object.keys(s.stube).length,nacht=s=>(s.uhr%TAG)/TAG>NACHT,hat=(o,k)=>o[k]||0;
// Jedes Kraut mehr macht auch alle anderen wertvoller
const lohn=(s,L)=>Math.round(L.reduce((a,k)=>a+KRAUT[k].p,0)*(1+L.length/12)*(1+.1*herzen(s)));
const ziel=s=>HAUS[s.haus]||null;
function baue(s){const q=ziel(s);if(!q||s.geld<q.p)return null;s.geld-=q.p;s.haus++;return q}
const moebelPreis=(s,k,v)=>s.hat[k+v]?0:s.stube[k]==null?STUBE[k].k:Math.round(STUBE[k].k*.4);
function moebel(s,k,v){const p=moebelPreis(s,k,v);if(s.geld<p)return false;s.geld-=p;s.hat[k+v]=1;s.stube[k]=v;return true}
// Neue Leiden kommen nach und nach dazu
function gast(s,Z){const L=Object.keys(KRAUT).filter(k=>s.offen[k]),n=q=>s.gaeste.filter(g=>g.k===q).length,m=Math.min(...L.map(n)),A=L.filter(q=>n(q)===m),k=A[Z()*A.length|0],p=[0,1,2,3].find(p=>!s.gaeste.some(g=>g.p===p)),g={id:s.gid++,k,art:k==='klee'?(Z()<.5?'bauer':'frau'):k==='mohn'?'ritter':'zwerg',p,da:0};s.gaeste.push(g);return g}
// Der Schweif ist im Kessel: Lohn, Rekord und neue Kräuter
function knall(s,L){const l=lohn(s,L),alt=s.rekord;s.knalle++;s.rekord=Math.max(alt,L.length);for(const k in KRAUT)if(s.knalle>=KRAUT[k].ab)s.offen[k]=1;return{l,neu:alt>0&&L.length>alt}}
function tick(s,dt,Z,E=[]){s.uhr+=dt;s.gt-=dt;if(s.gt<=0&&s.gaeste.length<Math.min(4,1+s.knalle)){E.push({e:'gast',g:gast(s,Z)});s.gt=1.2}return E}
root.HexeKern={KRAUT,TRANK,HAUS,STUBE,TAG,NACHT,neu,herzen,nacht,hat,lohn,ziel,baue,moebelPreis,moebel,knall,tick};
})(typeof window!=='undefined'?window:globalThis);
