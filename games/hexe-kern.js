// Kräuterhexe: Regeln, ohne Bild. Leute kommen mit einer Not, drei gleiche Kräuter ergeben den Trank dagegen.
(function(root){
'use strict';
// Kräuter: f = Farbe von Kraut und Trank, w = Wirkung im Bild, p = Lohn, ab = so vielen muss schon geholfen sein, art = wie man es bekommt
const KRAUT={
 klee:{n:'Kicherklee',art:'flug',f:'#62d83e',w:'kicher',form:0,p:15,ab:0},
 mohn:{n:'Schnarchmohn',art:'flug',f:'#ff4636',w:'haar',form:1,p:30,ab:4},
 pilz:{n:'Hüpfling',art:'flucht',f:'#ff9a2c',w:'huepf',form:2,p:50,ab:10}};
const TRANK={};for(const k in KRAUT)TRANK[k]=KRAUT[k];
const JE=3; // Kräuter je Trank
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

// topf = Kräuter im Kessel, regal = fertige Tränke auf der Theke, koch = was gerade blubbert
const neu=()=>({v:3,geld:0,geholfen:0,topf:{},regal:{},koch:null,offen:{klee:1},haus:0,huetten:[],land:[],stube:{},hat:{},gaeste:[],gid:1,gt:1,vt:0,uhr:10,z:Date.now()});
const herzen=s=>Object.keys(s.stube).length,nacht=s=>(s.uhr%TAG)/TAG>NACHT,hat=(o,k)=>o[k]||0;
const lohn=(s,k)=>Math.round(KRAUT[k].p*(1+.1*herzen(s)));
const ziel=s=>HAUS[s.haus]||null;
function baue(s){const q=ziel(s);if(!q||s.geld<q.p)return null;s.geld-=q.p;s.haus++;return q}
const moebelPreis=(s,k,v)=>s.hat[k+v]?0:s.stube[k]==null?STUBE[k].k:Math.round(STUBE[k].k*.4);
function moebel(s,k,v){const p=moebelPreis(s,k,v);if(s.geld<p)return false;s.geld-=p;s.hat[k+v]=1;s.stube[k]=v;return true}
// Ein neues Leiden kommt, sobald genug Leuten geholfen ist, und dann gleich als Nächstes
function gast(s,Z){const L=Object.keys(KRAUT).filter(k=>s.geholfen>=KRAUT[k].ab),frisch=L.find(k=>!s.offen[k]);let k=frisch;
 if(!k){const n=q=>s.gaeste.filter(g=>g.k===q).length,m=Math.min(...L.map(n)),A=L.filter(q=>n(q)===m);k=A[Z()*A.length|0]}
 s.offen[k]=1;const p=[0,1,2,3].find(p=>!s.gaeste.some(g=>g.p===p)),g={id:s.gid++,k,art:k==='klee'?(Z()<.5?'bauer':'frau'):k==='mohn'?'ritter':'zwerg',p,da:0};s.gaeste.push(g);return{g,frisch:!!frisch}}
const plaetze=s=>s.geholfen<2?1:s.geholfen<5?2:s.geholfen<10?3:4;
// Ein Zeitschritt; E = Liste der Ereignisse für das Bild
function tick(s,dt,Z,E=[]){s.uhr+=dt;
 if(s.koch){s.koch.t+=dt/.55;if(s.koch.t>=1){const k=s.koch.k;s.koch=null;s.regal[k]=hat(s.regal,k)+1;E.push({e:'trank',k})}}
 else{const k=Object.keys(s.topf).find(k=>s.topf[k]>=JE);if(k){s.topf[k]-=JE;s.koch={k,t:0};E.push({e:'koch',k})}}
 s.gt-=dt;if(s.gt<=0&&s.gaeste.length<plaetze(s)){E.push({e:'gast',...gast(s,Z)});s.gt=.8}
 s.vt-=dt;if(s.vt<=0){const g=s.gaeste.find(g=>g.da&&hat(s.regal,g.k)>0);if(g){s.vt=.5;s.regal[g.k]--;s.geholfen++;s.gaeste.splice(s.gaeste.indexOf(g),1);E.push({e:'trinkt',g,l:lohn(s,g.k)})}}
 return E}
root.HexeKern={KRAUT,TRANK,JE,HAUS,STUBE,TAG,NACHT,neu,herzen,nacht,hat,lohn,ziel,baue,moebelPreis,moebel,tick};
})(typeof window!=='undefined'?window:globalThis);
