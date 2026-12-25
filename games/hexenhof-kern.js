// Hexenhof: Waren, Wünsche, Stufen und Ausbau. Alles rechnet mit der Uhrzeit, deshalb wächst es auch weiter, wenn man weg ist.
(function(root){
'use strict';
// t = Sekunden, lv = ab Stufe, x = Erfahrung, m = Münzen, z = Zutaten, wo = wo es entsteht
const KRAUT={
 klee:{n:'Kicherklee',t:6,lv:1},mohn:{n:'Schnarchmohn',t:12,lv:2},pilz:{n:'Glotzpilz',t:20,lv:4},
 pfeffer:{n:'Feuerpfeffer',t:30,lv:7},glocke:{n:'Tarnglocke',t:40,lv:9},stern:{n:'Sternkraut',t:60,lv:10}};
const WARE={
 kicher:{n:'Kichertrank',wo:'kessel',z:{klee:2},t:4,lv:1,m:8,x:2},
 schlaf:{n:'Schnarchtrank',wo:'kessel',z:{mohn:2},t:7,lv:2,m:13,x:3},
 schleim:{n:'Froschschleim',wo:'frosch',z:{klee:1},t:12,lv:3,m:9,x:2},
 bart:{n:'Barttrank',wo:'kessel',z:{schleim:1,klee:1},t:9,lv:3,m:24,x:5},
 glotz:{n:'Glotztrank',wo:'kessel',z:{pilz:2,klee:1},t:12,lv:4,m:27,x:5},
 quak:{n:'Quakkeks',wo:'ofen',z:{schleim:1,klee:2},t:12,lv:5,m:32,x:6},
 ei:{n:'Spukei',wo:'huhn',z:{mohn:1},t:18,lv:6,m:14,x:3},
 flug:{n:'Flugtorte',wo:'ofen',z:{ei:1,pilz:2},t:18,lv:6,m:48,x:8},
 feuer:{n:'Drachentrank',wo:'kessel',z:{pfeffer:2,schleim:1},t:16,lv:7,m:52,x:9},
 riese:{n:'Riesenmuffin',wo:'ofen',z:{ei:2,pilz:1,mohn:1},t:24,lv:8,m:74,x:12},
 weg:{n:'Tarntrank',wo:'kessel',z:{glocke:2,ei:1},t:22,lv:9,m:82,x:13},
 gold:{n:'Goldtrank',wo:'kessel',z:{stern:1,glocke:1,pfeffer:1},t:30,lv:10,m:120,x:18}};
const STUFE=[0,20,60,130,230,370,560,810,1130,1530],stufe=x=>{let i=1;while(x>=grenze(i+1))i++;return i},grenze=n=>n<=STUFE.length?STUFE[n-1]:Math.round(1530+(n-10)*480+(n-10)*(n-10)*40);
// Was man für Münzen bauen kann. Es stehen nie mehr als zwei Schilder zugleich da.
const BAU=[
 {id:'dach',p:20,lv:1,n:'Dach'},{id:'b2',p:35,lv:2,n:'Drei Beete'},{id:'frosch1',p:50,lv:3,n:'Frosch'},{id:'fenster',p:90,lv:3,n:'Fenster'},
 {id:'b3',p:120,lv:4,n:'Drei Beete'},{id:'ofen',p:190,lv:5,n:'Drachenofen'},{id:'tuer',p:240,lv:5,n:'Tür'},{id:'huhn1',p:300,lv:6,n:'Spukhuhn'},
 {id:'frosch2',p:380,lv:6,n:'Zweiter Frosch'},{id:'kamin',p:520,lv:7,n:'Kamin'},{id:'b4',p:700,lv:8,n:'Drei Beete'},{id:'huhn2',p:850,lv:8,n:'Zweites Huhn'},{id:'garten',p:1100,lv:9,n:'Vorgarten'},{id:'katze',p:1500,lv:10,n:'Katze'}];
const hat=(s,id)=>s.bau.includes(id),angebot=s=>BAU.filter(b=>!hat(s,b.id)&&s.lv>=b.lv).slice(0,2);
const neu=()=>({v:1,lv:1,x:0,geld:0,lief:0,saat:'klee',bau:[],n:{},beet:Array(12).fill(null),kessel:{q:[],f:[]},ofen:{q:[],f:[]},tier:{},gast:[null,null,null],wann:[0,0,0],letzt:''});
const beete=s=>3+3*(hat(s,'b2')+hat(s,'b3')+hat(s,'b4')),offen=(s,w)=>w==='kessel'||(w==='ofen'?hat(s,'ofen'):hat(s,w+'1'));
// Darf man es schon herstellen, mit allem, was dazu gehört?
const kann=(s,k)=>KRAUT[k]?s.lv>=KRAUT[k].lv:s.lv>=WARE[k].lv&&offen(s,WARE[k].wo)&&Object.keys(WARE[k].z).every(q=>kann(s,q));
const reicht=(s,z)=>Object.keys(z).every(k=>(s.n[k]||0)>=z[k]),nimm=(s,z)=>{for(const k in z)s.n[k]-=z[k]},gib=(s,k,n)=>{s.n[k]=(s.n[k]||0)+n};
const reif=(b,t)=>b&&t>=b.t+KRAUT[b.k].t*1e3,PLAETZE=3;
const uhr=(s,w,t)=>{const o=s[w];let neuF=0;while(o.q.length&&t>=o.q[0].t+WARE[o.q[0].k].t*1e3){const e=o.q.shift();o.f.push(e.k);neuF++;if(o.q[0])o.q[0].t=e.t+WARE[e.k].t*1e3}return neuF};
const brau=(s,k,t)=>{const o=s[WARE[k].wo];if(o.q.length>=PLAETZE||!reicht(s,WARE[k].z))return false;nimm(s,WARE[k].z);o.q.push({k,t});return true};
const wunsch=(s,Z)=>{const L=Object.keys(WARE).filter(k=>!['schleim','ei'].includes(k)&&kann(s,k));if(!s.lief)return{kicher:1};if(s.lief<3&&L.length<2)return{kicher:s.lief===1?1:2};
 // Das Neueste wird am liebsten bestellt, aber nicht zweimal nacheinander von allen
 const schon=s.gast.filter(Boolean).flatMap(g=>Object.keys(g.w)),w={},arten=s.lv<3?1:s.lv<7?1+(Z()<.45):1+(Z()*2.6|0);for(let i=0;i<arten;i++){const g=L.filter(k=>!w[k]).map(k=>[k,(1+WARE[k].lv*.6)*(schon.includes(k)?.35:1)*(k===s.letzt?.5:1)]);if(!g.length)break;let r=Z()*g.reduce((a,b)=>a+b[1],0),k=g[g.length-1][0];for(const q of g)if((r-=q[1])<=0){k=q[0];break}w[k]=1+(Z()<(WARE[k].lv<s.lv-2?.55:.25))}s.letzt=Object.keys(w)[0];return w};
const lohn=w=>{let m=0,x=2,a=0;for(const k in w){m+=WARE[k].m*w[k];x+=WARE[k].x*w[k];a++}return{m:Math.round(m*(1+.12*a)),x}};
// Was fehlt noch für alle Wünsche? Läuft die Ketten hinunter bis zum Kraut.
const fehlt=s=>{const v={...s.n},o={};for(const w of['kessel','ofen']){for(const q of s[w].q)v[q.k]=(v[q.k]||0)+1;for(const k of s[w].f)v[k]=(v[k]||0)+1}for(const k in s.tier)if(s.tier[k]){const q=k.startsWith('frosch')?'schleim':'ei';v[q]=(v[q]||0)+1}for(const b of s.beet)if(b)v[b.k]=(v[b.k]||0)+2;
 const geh=(k,n)=>{const d=Math.min(n,v[k]||0);v[k]=(v[k]||0)-d;n-=d;if(n<=0)return;o[k]=(o[k]||0)+n;if(WARE[k])for(const q in WARE[k].z)geh(q,WARE[k].z[q]*n)};for(const g of s.gast)if(g)for(const k in g.w)geh(k,g.w[k]);return o};
root.HofKern={KRAUT,WARE,BAU,PLAETZE,stufe,grenze,hat,angebot,neu,beete,offen,kann,reicht,nimm,gib,reif,uhr,brau,wunsch,lohn,fehlt};
})(typeof window!=='undefined'?window:globalThis);
