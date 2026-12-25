// Hexenhof: Waren, Wünsche, Stufen und Ausbau. Alles rechnet mit der Uhrzeit, deshalb wächst es auch weiter, wenn man weg ist.
(function(root){
'use strict';
// t = Sekunden, lv = ab Stufe, x = Erfahrung, m = Münzen, z = Zutaten, wo = wo es entsteht, v = Verkaufswert, tut = was der Trank anrichtet
const KRAUT={
 klee:{n:'Kicherklee',t:6,v:0.4,lv:1},mohn:{n:'Schnarchmohn',t:12,v:0.5,lv:2},pilz:{n:'Glotzpilz',t:20,v:0.8,lv:4},
 pfeffer:{n:'Feuerpfeffer',t:30,v:1.2,lv:7},glocke:{n:'Tarnglocke',t:40,v:1.6,lv:9},stern:{n:'Sternkraut',t:60,v:2.5,lv:10}};
const WARE={
 kicher:{n:'Kichertrank',tut:'Alle müssen kichern',wo:'kessel',z:{klee:2},t:4,lv:1,m:8,x:2},
 nies:{n:'Niespulver',tut:'Hatschi, und weg',wo:'muehle',z:{klee:1,mohn:1},t:6,lv:2,m:12,x:3},
 schlaf:{n:'Schnarchtrank',tut:'Macht Schlafwandler',wo:'kessel',z:{mohn:2},t:7,lv:2,m:13,x:3},
 schleim:{n:'Froschschleim',tut:'Vom Frosch',wo:'frosch',z:{klee:1},t:8,lv:3,m:9,x:2},
 bart:{n:'Barttrank',tut:'Bart bis zum Boden',wo:'kessel',z:{schleim:1,klee:1},t:9,lv:3,m:24,x:5},
 socken:{n:'Tanzsocken',tut:'Die Füße tanzen von allein',wo:'spinne',z:{klee:2,mohn:1},t:9,lv:3,m:21,x:4},
 glotz:{n:'Glotztrank',tut:'Augen wie Teller',wo:'kessel',z:{pilz:2,klee:1},t:12,lv:4,m:27,x:5},
 quak:{n:'Quakkeks',tut:'Schwupp, ein Frosch',wo:'ofen',z:{klee:2,mohn:1},t:10,lv:4,m:22,x:5},
 eis:{n:'Schlottereis',tut:'Brrr, blau vor Kälte',wo:'keller',z:{pilz:1,mohn:1},t:12,lv:4,m:27,x:5},
 glitzer:{n:'Glitzerstaub',tut:'Funkelt von Kopf bis Fuß',wo:'muehle',z:{pilz:1,klee:2},t:12,lv:5,m:30,x:6},
 ei:{n:'Spukei',tut:'Vom Spukhuhn',wo:'huhn',z:{mohn:1},t:12,lv:6,m:14,x:3},
 flug:{n:'Flugtorte',tut:'Hebt einfach ab',wo:'ofen',z:{ei:1,pilz:2},t:18,lv:6,m:48,x:8},
 feuer:{n:'Drachentrank',tut:'Spuckt Feuer',wo:'kessel',z:{pfeffer:2,schleim:1},t:16,lv:7,m:52,x:9},
 riese:{n:'Riesenmuffin',tut:'Wird riesengroß',wo:'ofen',z:{ei:2,pilz:1,mohn:1},t:24,lv:8,m:74,x:12},
 dampf:{n:'Pfeffereis',tut:'Dampft aus den Ohren',wo:'keller',z:{pfeffer:2,klee:2},t:18,lv:8,m:58,x:10},
 weg:{n:'Tarnumhang',tut:'Wird unsichtbar',wo:'spinne',z:{glocke:2,ei:1},t:22,lv:9,m:82,x:13},
 gold:{n:'Goldtrank',tut:'Wird zu Gold',wo:'kessel',z:{stern:1,glocke:1,pfeffer:1},t:30,lv:10,m:120,x:18}};
const STUFE=[0,28,125,330,660,1130,1760,2560,3560,4850],stufe=x=>{let i=1;while(x>=grenze(i+1))i++;return i},grenze=n=>n<=STUFE.length?STUFE[n-1]:Math.round(4850+(n-10)*1400+(n-10)*(n-10)*120);
// Was man für Münzen bauen kann. d = Bauzeit in Sekunden (die ersten schnell, später bis 45 Minuten). was = ein Satz, wozu es gut ist. trink = Prozent mehr Münzen von jedem Gast.
// Betriebe: jeder macht seine eigenen Sachen. Spinnstube und Eiskeller findet man beim Freiräumen.
const WERKE=['kessel','muehle','ofen','spinne','keller'],WO={kessel:'Kessel',muehle:'Knallmühle',ofen:'Drachenofen',spinne:'Spinnstube',keller:'Eiskeller',frosch:'Froschteich',huhn:'Spukhuhn'};
const BAU=[
 {id:'dach',d:15,p:20,lv:1,n:'Dach',was:'In ein schönes Haus kommen die Leute lieber. Sie zahlen mehr.',trink:5},
 {id:'aushang',d:12,p:25,lv:2,n:'Aushang',was:'Hier hängen Bestellungen. Du suchst dir aus, was du machst, der Rabe trägt es aus.'},
 {id:'muehle',d:20,p:35,lv:2,n:'Knallmühle',was:'Mahlt Kräuter zu Pulver. Ein neuer Betrieb neben dem Kessel.',gibt:'nies'},
 {id:'frosch1',d:40,p:50,lv:3,n:'Froschteich',was:'Der Frosch frisst Kicherklee und gibt Schleim.',gibt:'schleim'},
 {id:'fenster',d:80,p:110,lv:3,n:'Fenster',was:'Es wird hell im Haus. Die Leute zahlen mehr.',trink:5},
 {id:'gaertner',d:4,p:170,lv:4,n:'Gärtner',was:'Gießt die Beete, dann wächst alles schneller. Was liegen bleibt, erntet er.'},
 {id:'ofen',d:90,p:150,lv:4,n:'Drachenofen',was:'Der Drache backt mit seinem eigenen Feuer.',gibt:'quak'},
 {id:'tuer',d:240,p:260,lv:5,n:'Haustür',was:'Endlich zieht es nicht mehr. Die Leute zahlen mehr.',trink:5},
 {id:'huhn1',d:300,p:300,lv:6,n:'Spukhuhn',was:'Das Huhn frisst Schnarchmohn und legt Spukeier.',gibt:'ei'},
 {id:'frosch2',d:420,p:380,lv:6,n:'Zweiter Froschteich',was:'Doppelt so viel Schleim.',gibt:'schleim'},
 {id:'magd',d:4,p:450,lv:6,n:'Stallmagd',was:'Füttert Frosch und Huhn und holt ab, was sie geben.'},
 {id:'kamin',d:720,p:560,lv:7,n:'Kamin',was:'Gemütlich warm. Die Leute zahlen mehr.',trink:10},
 {id:'koch',d:4,p:480,lv:6,n:'Kesselkoch',was:'Holt Fertiges aus allen Betrieben in die Truhe und rührt den Kessel schneller.'},
 {id:'huhn2',d:1200,p:950,lv:8,n:'Zweites Spukhuhn',was:'Doppelt so viele Eier.',gibt:'ei'},
 {id:'garten',d:1800,p:1200,lv:9,n:'Vorgarten',was:'Pilze, Blumen, Efeu. Die Leute zahlen mehr.',trink:10},
 {id:'katze',d:4,p:1600,lv:10,n:'Katze',was:'Alle wollen die Katze sehen und zahlen mehr.',trink:15},
 {id:'turm',d:2700,p:2200,lv:10,n:'Hexenturm',was:'Den sieht man weit. Es hängt immer ein Auftrag mehr am Aushang.'}];
// Zum Hinstellen: p = Münzen, w und d = Platz am Boden. Jede neue Art bringt ein Prozent mehr von den Leuten.
const DEKO=[{id:'zaun',n:'Zaun',p:8,lv:3,w:30,d:8},{id:'blumen',n:'Blumenbeet',p:15,lv:3,w:26,d:16},{id:'kuerbis',n:'Kürbislicht',p:30,lv:3,w:20,d:18},{id:'laterne',n:'Laterne',p:40,lv:4,w:14,d:12},{id:'bank',n:'Bank',p:60,lv:4,w:34,d:18},{id:'pilz',n:'Riesenpilz',p:90,lv:5,w:26,d:22},{id:'scheuche',n:'Vogelscheuche',p:130,lv:6,w:26,d:14},{id:'kugel',n:'Hexenkugel',p:200,lv:7,w:26,d:24},{id:'brunnen',n:'Brunnen',p:350,lv:8,w:38,d:34},{id:'statue',n:'Froschkönig',p:600,lv:9,w:32,d:28},
 {id:'steine',n:'Steinkreis',p:150,lv:99,w:46,d:42},{id:'wrack',n:'Altes Boot',p:150,lv:99,w:46,d:24}];
const hat=(s,id)=>s.bau.includes(id),imBau=(s,id)=>s.werk.find(w=>w.id===id);
// Zuerst das, was neue Rezepte bringt. Nie mehr als drei Schilder zugleich.
const wichtig=b=>b.id==='aushang'?2:b.gibt&&!b.id.endsWith('2')?1:0,angebot=s=>BAU.filter(b=>!hat(s,b.id)&&!imBau(s,b.id)&&s.lv>=b.lv).sort((a,b)=>wichtig(b)-wichtig(a)).slice(0,3);
const trink=s=>BAU.reduce((n,b)=>n+(b.trink&&hat(s,b.id)?b.trink:0),new Set((s.deko||[]).map(d=>d.k)).size);
// Truhe: Kräuter und Waren haben jeweils eigenen Platz, damit zu viele Kräuter nie die Tränke blockieren
const platz=(s,n=s.tr)=>80+40*n,truhePreis=s=>Math.round(12*Math.pow(1.6,s.tr))*5,mengeK=s=>Object.keys(KRAUT).reduce((a,k)=>a+(s.n[k]||0),0),mengeW=s=>Object.keys(WARE).reduce((a,k)=>a+(s.n[k]||0),0),menge=s=>mengeK(s)+mengeW(s),vollK=s=>mengeK(s)+2>platz(s),freiW=s=>Math.max(0,platz(s)-mengeW(s)),erloes=(k,n)=>Math.floor(n*(KRAUT[k]?KRAUT[k].v:WARE[k].m*.6)+1e-6);
const neu=()=>({v:2,lv:1,x:0,geld:0,lief:0,saat:'klee',bau:[],werk:[],tr:0,n:{},kennt:{},freund:[],beet:Array(30).fill(null),kessel:{q:[],f:[]},muehle:{q:[],f:[]},ofen:{q:[],f:[]},spinne:{q:[],f:[]},keller:{q:[],f:[]},kraft:{},weiss:{},tier:{},gast:[null,null],wann:[0,0],auf:[],merk:0,letzt:'',ort:{},deko:[],beetN:3,land:[],rod:null});
// Alte Stände weiterführen: Stufe und Bauten bleiben, zu viele Kräuter werden Münzen
const heb=s=>{if(!s||(s.v!==1&&s.v!==2))return neu();if(s.v===2){return feld(s)}s=Object.assign(neu(),s,{v:2,x:grenze(s.lv),gast:s.gast.slice(0,2),wann:[0,0]});if(s.lv>1&&!hat(s,'aushang'))s.bau.push('aushang');for(const k in s.n)if(s.n[k]>12&&KRAUT[k]){s.geld+=erloes(k,s.n[k]-12);s.n[k]=12}for(const k in WARE)if(kann(s,k))s.kennt[k]=1;return feld(s)};
// Früher kamen Beete in Dreierblöcken
function feld(s){if(!s.ort||s.beetN==null||s.bau.includes('b2'))s.beetN=3+3*['b2','b3','b4'].filter(b=>hat(s,b)||imBau(s,b)).length;const w=q=>q!=='b2'&&q!=='b3'&&q!=='b4';s.bau=s.bau.filter(w);s.werk=s.werk.filter(q=>w(q.id));while(s.beet.length<MAXB)s.beet.push(null);s.ort=s.ort||{};s.deko=(s.deko||[]).filter(d=>DEKO.some(q=>q.id===d.k));s.land=s.land||[];s.rod=s.rod||null;s.x=Math.max(s.x,grenze(s.lv));for(const w of WERKE)s[w]=s[w]||{q:[],f:[]};s.kraft=s.kraft||{};s.weiss=s.weiss||{};
 // Was es nur noch in einem Betrieb gibt, den man noch nicht hat, verlangt auch keiner mehr
 const geht=a=>!a||!a.w||Object.keys(a.w).every(k=>kann(s,k));s.gast=s.gast.map(g=>geht(g)?g:null);s.auf=s.auf.map(a=>geht(a)?a:{bis:0});return s}
// Beete kauft man einzeln und legt sie selbst an
const MAXB=30,beete=s=>s.beetN,beetMax=(s,lv=s.lv)=>lv<2?3:Math.min(MAXB,6+Math.floor((lv-2)*1.6)),beetPreis=s=>Math.round(12*Math.pow(1.19,s.beetN-3));
// Land: ringsum ist alles zugewachsen. Stück für Stück wird es frei, immer eins nach dem anderen.
const landPreis=s=>Math.round(12*Math.pow(1.42,s.land.length))*5,landZeit=s=>[20,60,150,300,480,720,900,1200,1500,1800][s.land.length]||2700,landOffen=s=>s.lv>=3&&!s.rod&&s.land.length<(s.lv-2)*2;
const offen=(s,w)=>w==='kessel'||hat(s,WERKE.includes(w)?w:w+'1');
// Steckt etwas vom Frosch oder Huhn darin?
const tierisch=k=>k==='schleim'||k==='ei'||!!WARE[k]&&Object.keys(WARE[k].z).some(tierisch);
// Darf man es schon herstellen, mit allem, was dazu gehört?
const kann=(s,k)=>KRAUT[k]?s.lv>=KRAUT[k].lv:s.lv>=WARE[k].lv&&offen(s,WARE[k].wo)&&Object.keys(WARE[k].z).every(q=>kann(s,q));
const reicht=(s,z)=>Object.keys(z).every(k=>(s.n[k]||0)>=z[k]),nimm=(s,z)=>{for(const k in z)s.n[k]-=z[k]},gib=(s,k,n)=>{s.n[k]=(s.n[k]||0)+n};
const dauer=(s,k)=>WARE[k].t*1e3*(WARE[k].wo==='kessel'&&hat(s,'koch')?.7:1);
const reif=(b,t)=>b&&t>=b.t+KRAUT[b.k].t*1e3,PLAETZE=3;
const uhr=(s,w,t)=>{const o=s[w];let neuF=0;while(o.q.length&&t>=o.q[0].t+dauer(s,o.q[0].k)){const e=o.q.shift();o.f.push(e.k);neuF++;if(o.q[0])o.q[0].t=e.t+dauer(s,e.k)}return neuF};
const brau=(s,k,t)=>{const o=s[WARE[k].wo];if(o.q.length>=PLAETZE||!reicht(s,WARE[k].z))return false;nimm(s,WARE[k].z);o.q.push({k,t});return true};
const wunsch=(s,Z)=>{let L=Object.keys(WARE).filter(k=>!['schleim','ei'].includes(k)&&kann(s,k));
 // Am Anfang wartet nie mehr als ein Gast auf etwas von den Tieren, der andere geht immer sofort
 if(s.lv<8&&s.gast.some(g=>g&&Object.keys(g.w).some(tierisch)))L=L.filter(k=>!tierisch(k));if(!s.lief){s.kennt.kicher=1;return{kicher:1}};if(s.lief<3&&L.length<2)return{kicher:s.lief===1?1:2};
 // Ein neues Rezept wird gleich beim nächsten Gast verlangt, einzeln
 for(const k of L)if(!s.kennt[k]){s.kennt[k]=1;s.letzt=k;return{[k]:1}}
 // Das Neueste wird am liebsten bestellt, aber nicht zweimal nacheinander von allen
 const schon=s.gast.filter(Boolean).flatMap(g=>Object.keys(g.w)),w={},arten=s.lv<5?1:1+(Z()<(s.lv<8?.3:.55));for(let i=0;i<arten;i++){const g=L.filter(k=>!w[k]).map(k=>[k,(1+WARE[k].lv*.6)*(schon.includes(k)?.35:1)*(k===s.letzt?.5:1)]);if(!g.length)break;let r=Z()*g.reduce((a,b)=>a+b[1],0),k=g[g.length-1][0];for(const q of g)if((r-=q[1])<=0){k=q[0];break}w[k]=1+(Z()<(WARE[k].lv<s.lv-2?.55:.25))}s.letzt=Object.keys(w)[0];return w};
const lohn=(w,s)=>{let m=0,x=2,a=0;for(const k in w){m+=WARE[k].m*w[k];x+=WARE[k].x*w[k];a++}return{m:Math.round(m*(1+.12*a)*(1+trink(s)/100)),x}};
// Aushang: jeder Zettel ist eine Bestellung, auch für Kräuter und Zutaten. Weggeworfene und gelieferte kommen nach einer Weile neu.
const WER=['bauer','frau','zwerg','ritter','troll','geist','koenig'],zettel=s=>2+(s.lv>=5)+(s.lv>=8)+hat(s,'turm');
const auftrag=(s,Z)=>{const ti=s.auf.filter(a=>a&&a.w&&Object.keys(a.w).some(tierisch)).length,T=Object.keys(WARE).filter(k=>kann(s,k)&&!(s.lv<7&&(k==='schleim'||k==='ei'))&&!(tierisch(k)&&ti>=(s.lv<7?1:zettel(s)-1))),R=Object.keys(KRAUT).filter(k=>s.lv>=KRAUT[k].lv),w={},n=1+(Z()*(s.lv<5?1:s.lv<8?1.8:2.7)|0);for(let i=0;i<n;i++){const kr=Z()<(i?.45:.3),L=(kr?R:T).filter(k=>!w[k]);if(!L.length)continue;const k=L[Math.min(L.length-1,L.length*Math.pow(Z(),.75)|0)];w[k]=kr?3+(Z()*(3+Math.min(5,s.lv*.6))|0):1+(Z()*(WARE[k].lv<s.lv-3?3:WARE[k].lv<s.lv?2:1.3)|0)}return{a:WER[Z()*WER.length|0],w}};
const zahlt=(w,s)=>{let m=0,a=0;for(const k in w){m+=w[k]*(KRAUT[k]?KRAUT[k].v*4:WARE[k].m*1.1);a++}m=Math.round(m*(1+.1*a)*(1+trink(s)/100));return{m:Math.max(3,m),x:Math.max(2,Math.round(m*.2))}};
// Was fehlt noch für alle Wünsche? Läuft die Ketten hinunter bis zum Kraut.
const fehlt=s=>{const v={...s.n},o={};for(const w of WERKE){for(const q of s[w].q)v[q.k]=(v[q.k]||0)+1;for(const k of s[w].f)v[k]=(v[k]||0)+1}for(const k in s.tier){const q=futter(k)[0],o=tier(s,k);v[q]=(v[q]||0)+o.q+o.f}for(const b of s.beet)if(b)v[b.k]=(v[b.k]||0)+2;
 const geh=(k,n)=>{const d=Math.min(n,v[k]||0);v[k]=(v[k]||0)-d;n-=d;if(n<=0)return;o[k]=(o[k]||0)+n;if(WARE[k])for(const q in WARE[k].z)geh(q,WARE[k].z[q]*n)};for(const g of[...s.gast,s.auf[s.merk]])if(g&&g.w)for(const k in g.w)geh(k,g.w[k]);return o};
const nurZutat=k=>k==='schleim'||k==='ei';
// Tiere fressen bis zu drei Portionen auf Vorrat und arbeiten sie nacheinander ab
const futter=k=>k.startsWith('frosch')?['schleim','klee']:['ei','mohn'],SATT=3,tier=(s,k)=>s.tier[k]&&typeof s.tier[k]==='object'?s.tier[k]:(s.tier[k]={q:0,f:s.tier[k]?1:0,t:0});
const tierUhr=(s,k,t)=>{const o=tier(s,k),T=WARE[futter(k)[0]].t*1e3;let n=0;while(o.q&&t>=o.t+T){o.q--;o.f++;o.t+=T;n++}return n};
const fuettern=(s,k,t)=>{const o=tier(s,k),f=futter(k)[1],n=Math.min(SATT-o.q-o.f,s.n[f]||0);if(n<=0)return 0;if(!o.q)o.t=t;o.q+=n;s.n[f]-=n;return n};
// Kräuter, die gerade niemand braucht: von jeder Sorte bleiben zwölf
const uebrig=s=>{const o={};for(const k in KRAUT)if((s.n[k]||0)>12)o[k]=s.n[k]-12;return o};
root.HofKern={WERKE,WO,mengeK,mengeW,vollK,freiW,futter,tier,tierUhr,fuettern,uebrig,SATT,DEKO,MAXB,beetMax,beetPreis,landPreis,landZeit,landOffen,nurZutat,KRAUT,WARE,BAU,PLAETZE,stufe,grenze,hat,imBau,angebot,trink,platz,truhePreis,menge,erloes,neu,heb,dauer,zettel,auftrag,zahlt,beete,offen,kann,reicht,nimm,gib,reif,uhr,brau,wunsch,lohn,fehlt};
})(typeof window!=='undefined'?window:globalThis);
