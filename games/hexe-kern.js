// Kräuterhexe: Regeln und Wirtschaft, ohne Bild. Läuft auch in Node (Rechenspieler).
(function(root){
'use strict';
// Kräuter: ort = wo es wächst, art = wie man es bekommt (flug: drüberfliegen, flucht: hüpft weg, zerr: festhalten, irr: schwirrt herum), nacht = blüht nur nachts
const KRAUT={
 klee:{n:'Kicherklee',ort:'wald',art:'flug',f:'#6fd04a'},
 mohn:{n:'Schnarchmohn',ort:'wald',art:'flug',f:'#ff5a4a'},
 pilz:{n:'Hüpfling',ort:'wald',art:'flucht',f:'#ff9a3c'},
 glocke:{n:'Mondglocke',ort:'tief',art:'flug',nacht:1,f:'#7fc4ff'},
 wurz:{n:'Brüllwurz',ort:'tief',art:'zerr',f:'#d59a5a'},
 blub:{n:'Blubberblatt',ort:'moor',art:'flug',f:'#3fd0b0'},
 irr:{n:'Irrlicht',ort:'moor',art:'irr',f:'#c6ff6a'},
 distel:{n:'Funkeldistel',ort:'berg',art:'flug',f:'#d58cff'},
 pfeffer:{n:'Drachenpfeffer',ort:'berg',art:'zerr',f:'#ff4a2a'},
 stern:{n:'Sternkraut',ort:'himmel',art:'flug',f:'#ffe25a'}};
// Tränke: z = zwei Zutaten, p = Preis, form = Flasche
const TRANK={
 kicher:{n:'Kichertee',z:['klee','klee'],p:5,f:'#7ee04e',form:0},
 schlummer:{n:'Schlummertrunk',z:['klee','mohn'],p:12,f:'#b88cff',form:1},
 huepf:{n:'Hüpfsaft',z:['klee','pilz'],p:19,f:'#ffb02e',form:2},
 haar:{n:'Haarwuchsmittel',z:['mohn','pilz'],p:30,f:'#c0703a',form:0},
 schwebe:{n:'Schwebetrank',z:['klee','glocke'],p:48,f:'#8fdcff',form:3},
 leucht:{n:'Leuchtlimo',z:['mohn','glocke'],p:64,f:'#fff06a',form:2},
 schrumpf:{n:'Schrumpfsirup',z:['klee','wurz'],p:85,f:'#ff8fc4',form:1},
 riese:{n:'Riesenbräu',z:['pilz','wurz'],p:115,f:'#4aa84a',form:3},
 wunsch:{n:'Wunschwasser',z:['klee','stern'],p:150,f:'#ffd84a',form:1},
 blubber:{n:'Blubberbrause',z:['klee','blub'],p:190,f:'#46d6d0',form:2},
 frosch:{n:'Froschkönig',z:['pilz','blub'],p:250,f:'#54c43c',form:0},
 unsicht:{n:'Verschwindibus',z:['glocke','irr'],p:390,f:'#dfe9ff',form:3},
 liebe:{n:'Liebestrank',z:['mohn','irr'],p:470,f:'#ff4f7e',form:1},
 drache:{n:'Drachenatem',z:['wurz','pfeffer'],p:900,f:'#ff5a1e',form:0},
 gold:{n:'Goldwasser',z:['irr','distel'],p:1300,f:'#ffc21e',form:3},
 regen:{n:'Regenbogensaft',z:['blub','distel'],p:1700,f:'#f07ae0',form:2},
 rakete:{n:'Raketentrunk',z:['pfeffer','stern'],p:5200,f:'#ff3a5a',form:1}};
const MURKS=['Rülpswolke','Schaumbad','Rußbombe','Huhn','Hüpfkessel','Lila Katze'];
// Ausbau: w = Wert je Stufe, k = Preis der nächsten Stufe, ab = so viele Flaschen müssen verkauft sein, bis er auftaucht
const AUSBAU={
 korb:{n:'Korb',ab:5,w:[10,16,24,34,46,62,84],k:[25,160,900,5000,26000,120000],t:w=>w+' Kräuter'},
 besen:{n:'Besen',ab:14,w:[100,125,150,175,200,225],k:[60,380,2400,14000,80000],t:w=>w+' km/h'},
 kessel:{n:'Kessel',ab:9,w:[3,5,8,12,18,26,38],k:[45,280,1500,8000,40000,170000],t:w=>w+' Flaschen'},
 loeffel:{n:'Rührlöffel',ab:26,w:[0,.12,.2,.34,.55,.9],k:[120,800,5000,28000,130000],t:w=>w?'selbst in '+Math.round(1/w)+' s':'von Hand'},
 theke:{n:'Theke',ab:20,w:[2,3,4,5,6],k:[80,700,6500,55000],t:w=>w+' Gäste'},
 rabe:{n:'Rabe',ab:34,w:[0,.14,.24,.4,.65,1],k:[220,1300,8000,42000,180000],t:w=>w?'verkauft alle '+String(Math.round(10/w)/10).replace('.',',')+' s':'schläft noch'},
 katze:{n:'Katze',ab:46,w:[0,8,16,28,46,75],k:[350,2000,11000,60000,220000],t:w=>w?w+' Kräuter je Minute':'faulenzt'}};
// ab wann andere Dinge auftauchen, ebenfalls in verkauften Flaschen
const AB={probier:3,stube:17,tief:24,mode:55,auftrag:70};
const ZONE={tief:{n:'Tiefer Wald',k:100},moor:{n:'Blubbermoor',k:2200},berg:{n:'Funkelberg',k:45000}};
// Stube: je Platz drei Ausführungen
const STUBE={
 teppich:{n:'Teppich',k:40,v:['Mond','Kleeblatt','Sterne']},
 lampe:{n:'Lampe',k:140,v:['Kürbis','Pilze','Kerzen']},
 sessel:{n:'Sessel',k:450,v:['Pflaume','Moos','Senf']},
 bild:{n:'Bild',k:1100,v:['Oma','Kröte','Vollmond']},
 pflanze:{n:'Zimmerpflanze',k:2600,v:['Schnapper','Kaktus','Augenblume']},
 ofen:{n:'Kamin',k:5500,v:['Stein','Kachel','Drache']},
 regal:{n:'Bücherregal',k:11000,v:['Eiche','Blau','Schief']},
 tapete:{n:'Tapete',k:22000,v:['Pflaume','Tanne','Nachtblau']},
 kugel:{n:'Kristallkugel',k:42000,v:['Lila','Grün','Feuer']},
 bett:{n:'Bett',k:75000,v:['Himmelbett','Moosbett','Sternenbett']},
 uhr:{n:'Standuhr',k:130000,v:['Eule','Katze','Mond']},
 korb:{n:'Katzenkorb',k:220000,v:['Samt','Kürbis','Hexenhut']}};
// Gäste: ab = Herzen in der Stube, x = zahlt das x-Fache
const GAST={bauer:{ab:0,x:1},frau:{ab:0,x:1},zwerg:{ab:2,x:1.3},ritter:{ab:4,x:1.6},troll:{ab:6,x:2},geist:{ab:8,x:2.5},koenig:{ab:11,x:4}};
const TAG=150,NACHT=.62; // Sekunden je Tag; ab diesem Anteil ist Nacht
const key=(a,b)=>[a,b].sort().join('+'),REZEPT={};for(const t in TRANK)REZEPT[key(...TRANK[t].z)]=t;

function neu(){return{v:1,geld:0,verdient:0,verkauft:0,kraut:{},fund:{},trank:{},rez:{},probiert:{},murks:{},stufe:{},zonen:{},stube:{},hat:{},korb:[],kes:null,letzt:null,gaeste:[],gid:1,gt:0,rt:0,kt:0,uhr:10,mode:null,mt:0,auftrag:null,at:30,auf:0,tut:0,z:Date.now()}}
const wert=(s,k)=>AUSBAU[k].w[s.stufe[k]||0],preis=(s,k)=>AUSBAU[k].k[s.stufe[k]||0];
const herzen=s=>Object.keys(s.stube).length;
const nacht=s=>(s.uhr%TAG)/TAG>NACHT;
const lohn=(s,t,gast,n=1)=>Math.round(TRANK[t].p*(1+.06*herzen(s))*(s.mode===t?2:1)*(gast?GAST[gast].x:1))*n;
const hat=(o,k)=>o[k]||0;
// Wie viele Flaschen gäbe es jetzt?
const reicht=(s,t)=>{const[a,b]=TRANK[t].z;return Math.min(wert(s,'kessel'),a===b?hat(s.kraut,a)>>1:Math.min(hat(s.kraut,a),hat(s.kraut,b)))};
const bekannt=s=>Object.keys(TRANK).filter(t=>s.rez[t]);
const offen=s=>Object.keys(TRANK).filter(t=>!s.rez[t]&&TRANK[t].z.every(z=>s.fund[z]));

function pflueck(s,k,n=1){const frei=wert(s,'korb')-s.korb.length;n=Math.min(n,frei);for(let i=0;i<n;i++)s.korb.push(k);const erst=n>0&&!s.fund[k];if(n>0)s.fund[k]=1;return{n,erst}}
function abladen(s){const k=s.korb.shift();if(k)s.kraut[k]=hat(s.kraut,k)+1;return k}
// Zwei Zutaten in den Kessel; liefert false, wenn etwas fehlt
function ansetzen(s,a,b){if(s.kes)return false;const n=a===b?hat(s.kraut,a)>>1:Math.min(hat(s.kraut,a),hat(s.kraut,b));if(n<1)return false;
 const t=REZEPT[key(a,b)],neuR=!t||!s.rez[t],m=neuR?1:Math.min(n,wert(s,'kessel'));s.kraut[a]-=m;s.kraut[b]-=m;s.kes={a,b,n:m,r:0,t:t||null,neu:neuR};if(t&&!neuR)s.letzt=t;return true}
const ruehr=(s,x)=>{if(!s.kes)return null;s.kes.r+=x;return s.kes.r>=1?fertig(s):null};
function fertig(s){const k=s.kes;s.kes=null;const kk=key(k.a,k.b);
 if(!k.t){const erst=!s.probiert[kk],m=MURKS[(kk.charCodeAt(0)*7+kk.charCodeAt(1)*3+kk.length*5+kk.charCodeAt(kk.length-1))%6];s.probiert[kk]=1;const neuM=!s.murks[m],g=neuM?20*(1+Object.keys(s.murks).length):0;s.murks[m]=1;s.geld+=g;return{e:'murks',m,g,erst}}
 const n=k.neu?Math.min(3,wert(s,'kessel')):k.n;s.trank[k.t]=hat(s.trank,k.t)+n;const erst=!s.rez[k.t];s.rez[k.t]=1;if(erst)s.letzt=k.t;return{e:'trank',t:k.t,n,erst}}
// Gibt es dieses Kraut gerade irgendwo?
const da=(s,k)=>k!=='stern'&&(KRAUT[k].ort==='wald'||!!s.zonen[KRAUT[k].ort])&&(!KRAUT[k].nacht||nacht(s));
const machbar=(s,t)=>hat(s.trank,t)>0||TRANK[t].z.every(k=>hat(s.kraut,k)>0||da(s,k));
// Der nächste Trank, den noch keiner kennt; ein neuer erst, wenn der letzte ein paar Mal verkauft ist
const neugier=s=>{const n=bekannt(s).length;return s.verkauft<([0,AB.probier,8,14][n]||0)?null:Object.keys(TRANK).find(t=>!s.rez[t]&&TRANK[t].z.every(k=>da(s,k)))};
// Wunsch eines neuen Gastes: meist etwas aus dem Regal, sonst etwas Bekanntes, ab und zu etwas Unbekanntes
function wunsch(s,Z){const b=bekannt(s),o=neugier(s);if(!b.length)return'kicher';
 if(o&&!s.gaeste.some(g=>!s.rez[g.will])&&Z()<(b.length<4?.75:.35))return o;
 const voll=b.filter(t=>hat(s.trank,t)>s.gaeste.filter(g=>g.will===t).length);if(voll.length&&Z()<.6)return voll[Z()*voll.length|0];
 const top=b.filter(t=>machbar(s,t)).slice(-5);if(!top.length)return'kicher';return top[Math.min(top.length-1,Math.sqrt(Z())*top.length|0)]}
function gast(s,Z){const h=herzen(s),A=Object.keys(GAST).filter(a=>GAST[a].ab<=h),w=A.map((a,i)=>i<2?1:1.2),will=wunsch(s,Z);let q=Z()*w.reduce((x,y)=>x+y,0),i=0;while((q-=w[i])>0)i++;
 const voll=s.verkauft>25&&s.rez[will]?1+(Z()*Math.min(4,1+wert(s,'theke')/2)|0):1,P=[0,1,2,3,4,5].slice(0,wert(s,'theke')),platz=P.find(p=>!s.gaeste.some(g=>g.p===p));
 const g={id:s.gid++,art:A[i],will,n:voll,p:platz,da:0};s.gaeste.push(g);return g}
function bediene(s,g){if(hat(s.trank,g.will)<1)return null;const n=Math.min(g.n,s.trank[g.will]);s.trank[g.will]-=n;const l=lohn(s,g.will,g.art,n);s.geld+=l;s.verdient+=l;s.verkauft+=n;s.gaeste.splice(s.gaeste.indexOf(g),1);return{g,l,n}}
function kaufe(s,k){const p=preis(s,k);if(p==null||s.geld<p)return false;s.geld-=p;s.stufe[k]=(s.stufe[k]||0)+1;return true}
const moebelPreis=(s,k,v)=>s.hat[k+v]?0:s.stube[k]==null?STUBE[k].k:Math.round(STUBE[k].k*.4);
function moebel(s,k,v){const p=moebelPreis(s,k,v);if(s.geld<p)return false;s.geld-=p;s.hat[k+v]=1;s.stube[k]=v;return true}
function zone(s,z){if(s.zonen[z]||s.geld<ZONE[z].k)return false;s.geld-=ZONE[z].k;s.zonen[z]=1;return true}
function auftragNeu(s,Z){const b=bekannt(s).slice(-5);if(b.length<2)return null;const t=b[Z()*b.length|0],n=Math.max(4,Math.round(wert(s,'kessel')*(1+Z()*1.2)));return s.auftrag={t,n,g:Math.round(TRANK[t].p*n*(1+.06*herzen(s))*2.6)}}
function liefern(s){const a=s.auftrag;if(!a||hat(s.trank,a.t)<a.n)return null;s.trank[a.t]-=a.n;s.geld+=a.g;s.verdient+=a.g;s.auf++;s.auftrag=null;s.at=25;return a}
// Was die Katze bringt: von dem, was sie schon kennt und wovon am wenigsten da ist
const katzeHolt=s=>Object.keys(s.fund).filter(k=>k!=='stern').sort((a,b)=>hat(s.kraut,a)-hat(s.kraut,b))[0];
// Ein Zeitschritt; E = Liste der Ereignisse für das Bild
function tick(s,dt,Z,E=[]){s.uhr+=dt;
 if(s.verkauft||!s.gaeste.length){s.gt-=dt;if(s.gt<=0&&s.gaeste.length<wert(s,'theke')){E.push({e:'gast',g:gast(s,Z)});s.gt=s.verkauft<3?2:Math.max(1.2,4.2-(s.stufe.theke||0)*.7)}}
 for(const g of s.gaeste)if(g.da&&!machbar(s,g.will)){g.w=(g.w||0)+dt;if(g.w>12){g.w=0;g.will=wunsch(s,Z)}}
 const l=wert(s,'loeffel');if(s.kes){const f=ruehr(s,Math.max(l,.09)*dt);if(f)E.push({e:'fertig',f,auto:l?1:0})}else if(l){if(s.letzt&&hat(s.trank,s.letzt)<wert(s,'kessel')*4&&reicht(s,s.letzt)>0){ansetzen(s,...TRANK[s.letzt].z);E.push({e:'ansatz',auto:1})}}
 const r=wert(s,'rabe');if(r){s.rt+=r*dt;if(s.rt>=1){const g=s.gaeste.find(g=>g.da&&hat(s.trank,g.will)>0);if(g){s.rt=0;E.push({e:'verkauf',v:bediene(s,g),auto:1})}else s.rt=1}}
 const k=wert(s,'katze');if(k){s.kt+=k/60*dt;const n=Math.floor(s.kt);if(n>=4){s.kt-=4;const o={};for(let i=0;i<4;i++){const q=katzeHolt(s);if(!q||hat(s.kraut,q)>=200)break;s.kraut[q]=hat(s.kraut,q)+1;o[q]=(o[q]||0)+1}E.push({e:'katze',o})}}
 if(s.verkauft>=AB.mode){s.mt-=dt;if(s.mt<=0){const b=bekannt(s).filter(t=>t!==s.mode);if(b.length>1){s.mode=b[Z()*b.length|0];E.push({e:'mode',t:s.mode})}s.mt=100}
  if(!s.auftrag&&s.verkauft>=AB.auftrag){s.at-=dt;if(s.at<=0){const a=auftragNeu(s,Z);s.at=25;if(a)E.push({e:'auftrag',a})}}}
 return E}
// Während man weg war: Katze, Löffel und Rabe arbeiten weiter, höchstens vier Stunden und etwas langsamer
function weg(s,sek){sek=Math.min(sek,4*3600);if(sek<60||!wert(s,'rabe')||!s.letzt)return 0;const t=s.letzt,je=Math.min(wert(s,'rabe'),wert(s,'katze')/120,wert(s,'loeffel')*wert(s,'kessel'));const g=Math.floor(sek*je*.5*TRANK[t].p*(1+.06*herzen(s)));s.geld+=g;s.verdient+=g;return g}
root.HexeKern={KRAUT,TRANK,MURKS,AUSBAU,AB,ZONE,STUBE,GAST,da,machbar,neugier,TAG,NACHT,REZEPT,key,neu,wert,preis,herzen,nacht,lohn,hat,reicht,bekannt,offen,pflueck,abladen,ansetzen,ruehr,bediene,kaufe,moebelPreis,moebel,zone,auftragNeu,liefern,tick,weg};
})(typeof window!=='undefined'?window:globalThis);
