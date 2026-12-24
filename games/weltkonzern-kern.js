// Weltkonzern (Beta): Regeln ohne Bild. Sechs Stufen mit demselben Handgriff: Platz eröffnen, Wagen hinschicken, ausbauen.
// Entspannt: Kunden warten, niemand läuft weg, nichts geht verloren. Eine Stufe ist geschafft, wenn alle Plätze Stufe 10 haben.
(function(w){
'use strict';
const VOLL=10,ZIEL3=[4,7,10]; // Meilensteine: ab hier zahlt ein Platz spürbar mehr
// Straße und Stadt: Wege auf der Straße. Umland: Wege über Land. Ab Deutschland: Orte auf der Kugel [Länge, Breite]
const ST=(name,preis,grund,stoss,alle,weg,ort)=>({name,preis,grund,stoss,alle,dauer:3,weg,ort});
const STUFE=[
 {name:'Straße',quelle:'Küche',f:1,rate:2,last:12,tempo:9.5,laden:.35,bedien:7,
  orte:{schule:ST('Schule',2,.55,14,20,[[0,9],[0,0],[-9,0]]),bad:ST('Freibad',3,1,0,0,[[0,9],[0,-14]]),bahnhof:ST('Bahnhof',5,.3,18,26,[[0,9],[0,0],[-20,0],[-20,-27]])},
  wahl:{t:'Was kommt ins Glas?',a:['Eiswürfel','Jede Flasche bringt die Hälfte mehr','preis',1.5],b:['Strohhalme','Es kommen deutlich mehr Leute','kunden',1.8]}},
 {name:'Stadt',quelle:'Fabrik',f:26,rate:9,last:40,tempo:32,laden:.5,bedien:26,
  werke:{fluss:{name:'Am Fluss',teil:.5},bahn:{name:'Am Güterbahnhof',teil:1.6}},
  orte:{markt:ST('Jahrmarkt',2,4,0,0,{fluss:[[20,80],[20,0],[40,0],[40,-20]],bahn:[[0,-60],[0,-20],[40,-20]]}),stadion:ST('Stadion',3,1.6,50,24,{fluss:[[20,80],[20,40],[-40,40],[-40,20]],bahn:[[0,-60],[0,0],[-40,0],[-40,20]]}),buero:ST('Bürotürme',5,1.2,42,20,{fluss:[[20,80],[20,0],[-20,0],[-20,-80],[-40,-80]],bahn:[[0,-60],[-20,-60],[-20,-80],[-40,-80]]})},
  wahl:{t:'Endspiel im Stadion',a:['Freibier? Freilimo!','Es kommen deutlich mehr Leute','kunden',1.8],b:['Pfandbecher','Jede Flasche bringt die Hälfte mehr','preis',1.5]}},
 // ab hier heißen die Plätze nach echten Orten rund um den Standort (orteSuchen)
 {quelle:'',f:600,rate:11,last:40,tempo:135,laden:.5,bedien:26,
  orte:{a:ST('',2,3.5,0,0,[[20,20],[180,90],[352,150]]),b:ST('',2.6,3,0,0,[[20,60],[60,200],[92,318]]),c:ST('',3.4,1.5,40,22,[[-40,-40],[-180,-60],[-332,-108]]),d:ST('',5,1.2,42,25,[[-20,-80],[-80,-220],[-168,-366]])},
  wahl:{t:'Womit fahren wir?',a:['Schnelle Laster','Alle Wagen fahren viel schneller','tempo',1.7],b:['Anhänger','Jeder Wagen lädt viel mehr','last',1.7]}},
 {quelle:'',f:13000,rate:12,last:40,tempo:1.5,laden:.5,bedien:26,kugel:1,
  orte:{a:ST('',2,3.5,0,0),b:ST('',2.6,3,0,0),c:ST('',4,1.5,40,22),d:ST('',5,1.2,42,25)},
  wahl:{t:'Alle sollen uns kennen',a:['Fernsehwerbung','Es kommen deutlich mehr Leute','kunden',1.8],b:['Goldenes Etikett','Jede Flasche bringt die Hälfte mehr','preis',1.5]}},
 {quelle:'',f:290000,rate:14,last:40,tempo:5.2,laden:.5,bedien:26,kugel:1,
  orte:{a:ST('',2,3.5,0,0),b:ST('',2.5,3,0,0),c:ST('',3,2.5,0,0),d:ST('',4,1.5,40,22),e:ST('',5,1.2,42,25)},
  wahl:{t:'Wie kommt die Limo hin?',a:['Größere Flugzeuge','Jede Fahrt bringt viel mehr','last',1.7],b:['Nachtflüge','Alle sind viel schneller','tempo',1.7]}},
 {quelle:'',f:6.5e6,rate:15,last:40,tempo:26,laden:.5,bedien:26,kugel:1,
  orte:{a:ST('',2,3.5,0,0),b:ST('',2.5,3,0,0),c:ST('',3,2.5,0,0),d:ST('',4,1.5,40,22),e:ST('',5,1.2,42,25)},
  wahl:{t:'Jetzt kennt uns jeder',a:['Weltweites Fernsehen','Es kommen deutlich mehr Leute','kunden',1.8],b:['Limo aus Gold','Jede Flasche bringt die Hälfte mehr','preis',1.5]}}];
const neuWagen=()=>({z:'heim',ziel:null,d:0,last:0,t:0});
const neuStufe=i=>{const S=STUFE[i],o={};let j=0;for(const k in S.orte){o[k]={n:0,vorrat:0,schl:4*(i?4:1),rest:0,rate:0,uhr:S.orte[k].alle?6+j*3:0,bedien:0,kette:0};j++}return{i,werk:S.werke?null:'quelle',lager:S.last*1.5,w:0,wagen:[neuWagen()],order:[],o,auto:false,gewaehlt:null,m:{preis:1,kunden:1,tempo:1,last:1}}};
const neu=()=>({v:2,geld:30,t:0,stufe:0,st:[neuStufe(0)],verkauft:0,eink:0,fertig:false});
const jetzt=s=>s.st[s.stufe],D=q=>STUFE[q.i];
const pfad=(q,k)=>{const L=D(q).orte[k].weg;return Array.isArray(L)?L:L[q.werk||'bahn']};
const G=Math.PI/180,bogen=(a,b)=>Math.acos(Math.min(1,Math.sin(a[1]*G)*Math.sin(b[1]*G)+Math.cos(a[1]*G)*Math.cos(b[1]*G)*Math.cos((a[0]-b[0])*G)))/G; // Winkel zwischen zwei Orten in Grad
const lang=p=>p.reduce((a,q,i)=>i?a+Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]):0,0);
const weg=(q,k)=>{const S=D(q);return S.kugel?bogen(q.start,q.o[k].ort):lang(pfad(q,k))};
const name=(q,k)=>q.o[k].name||D(q).orte[k].name;
// Der weiteste Ort der Welt soll nicht viermal so lange dauern wie der nächste: Tempo wächst mit der Strecke
const tempo=(q,k)=>{const S=D(q),L=weg(q,k);return S.tempo*q.m.tempo*(S.kugel?Math.sqrt(L/(S.tempo*2)):1)};
const last=q=>Math.round(D(q).last*q.m.last),rate=q=>D(q).rate*Math.pow(1.5,q.w),cap=q=>last(q)*(3+q.w),regal=q=>last(q)*2;
const preis=(q,k,n=q.o[k].n)=>{const S=D(q);return S.orte[k].preis*S.f*q.m.preis*Math.pow(1.17,Math.max(0,n-1))*Math.pow(1.35,ZIEL3.filter(z=>n>=z).length)};
const rund=x=>{const p=Math.pow(10,Math.max(0,Math.floor(Math.log10(x))-1));return Math.round(x/p)*p};
const REIHE=[13,34,95,170,250]; // was ein Platz zur Eröffnung kostet, in Limos der Stufe
const nr=(q,k)=>Object.keys(q.o).indexOf(k);
const kosten=(q,k)=>{const n=q.o[k].n,S=D(q),b=REIHE[nr(q,k)]*S.f*(q.i?16:1.6);return n>=VOLL?0:rund(n?b*.62*Math.pow((q.i?1.27:1.31),n-1):b)};
const wagenPreis=q=>q.wagen.length>=4?0:rund(D(q).f*(q.i?16:1.6)*[45,170,480][q.wagen.length-1]);
const werkPreis=q=>q.w>=4?0:rund(D(q).f*(q.i?16:1.6)*[38,120,280,560][q.w]);
const fahrerPreis=q=>q.auto?0:rund(D(q).f*(q.i?16:1.6)*150);
const standort=(q,k)=>rund(D(q).f*13*D(q).werke[k].teil);
const offen=q=>Object.keys(q.o).filter(k=>q.o[k].n>0),summe=q=>Object.values(q.o).reduce((a,o)=>a+o.n,0),soll=q=>Object.keys(q.o).length*VOLL;
const zahl=(s,p)=>{if(!p||s.geld<p)return false;s.geld-=p;return true};
function bauWerk(s,k){const q=jetzt(s);if(q.werk||!zahl(s,standort(q,k)))return false;q.werk=k;return true}
function ausbau(s,k){const q=jetzt(s);if(!q.werk||!zahl(s,kosten(q,k)))return 0;const o=q.o[k];o.n++;return o.n}
function kaufWagen(s){const q=jetzt(s);if(!zahl(s,wagenPreis(q)))return false;q.wagen.push(neuWagen());return true}
function kaufWerk(s){const q=jetzt(s);if(!zahl(s,werkPreis(q)))return false;q.w++;return true}
function kaufFahrer(s){const q=jetzt(s);if(!zahl(s,fahrerPreis(q)))return false;q.auto=true;return true}
const frageDa=s=>{const q=jetzt(s);return !q.gewaehlt&&!!q.werk&&summe(q)>=soll(q)*.4};
function waehle(s,x){const q=jetzt(s),a=D(q).wahl[x];q.gewaehlt=x;q.m[a[2]]*=a[3]}
const unterwegs=(q,k)=>q.wagen.filter(w=>w.ziel===k&&w.z!=='heim'&&w.z!=='zurueck').length+q.order.filter(x=>x===k).length;
// Antippen: ein freier Wagen fährt los, sonst wird die Fahrt vorgemerkt
function schick(s,k,q=jetzt(s)){if(!q.werk||!q.o[k]||!q.o[k].n)return'';const w=q.wagen.find(w=>w.z==='heim');if(w&&!q.order.length){w.z='laden';w.ziel=k;w.t=D(q).laden;return'los'}
 const j=q.order.indexOf(k);if(j>=0)return'schon';if(q.order.length>=2)q.order.shift();q.order.push(k);return'merk'}
// Fahrer: hin, wo je Fahrzeit am meisten zu verdienen ist
function selbst(q){if(q.order.length||!q.wagen.some(w=>w.z==='heim'))return null;let b=null,bw=0;for(const k of offen(q)){const o=q.o[k],L=last(q),fehlt=Math.min(L,Math.max(0,o.schl+regal(q)*.5-o.vorrat-unterwegs(q,k)*L)),wert=fehlt*preis(q,k)/(weg(q,k)/tempo(q,k)*2+1);if(fehlt>=L*.3&&wert>bw){bw=wert;b=k}}return b}
function takt(s,dt,ev=()=>{}){s.t+=dt;const g0=s.geld;s.st.forEach(q=>stufeTakt(s,q,dt,ev));s.eink+=((s.geld-g0)/dt-s.eink)*Math.min(1,dt/9)}
function stufeTakt(s,q,dt,ev){if(!q.werk)return;const S=D(q),hier=q.i===s.stufe,E=hier?ev:()=>{},L=last(q);
 q.lager=Math.min(cap(q),q.lager+rate(q)*dt);
 if(q.auto){const k=selbst(q);if(k)schick(s,k,q)}
 for(const w of q.wagen){
  if(w.z==='heim'){if(q.order.length){w.ziel=q.order.shift();w.z='laden';w.t=S.laden}continue}
  if(w.z==='laden'){w.t-=dt;if(w.t<=0&&q.lager>=L*.4){w.last=Math.min(L,Math.floor(q.lager));q.lager-=w.last;w.z='hin';w.d=0;E('ab',w)}continue}
  if(w.z==='hin'){w.d+=tempo(q,w.ziel)*dt;const W=weg(q,w.ziel);if(w.d>=W){w.d=W;w.z='aus';w.t=.4;const o=q.o[w.ziel];o.vorrat+=w.last;w.last=0;o.kette=0;E('an',w)}continue}
  if(w.z==='aus'){w.t-=dt;if(w.t<=0)w.z='zurueck';continue}
  w.d-=tempo(q,w.ziel)*1.2*dt;if(w.d<=0){w.d=0;w.z='heim';w.ziel=null}}
 for(const k in q.o){const o=q.o[k],d=S.orte[k];if(!o.n)continue;const mehr=q.m.kunden*(1+.05*o.n);
  o.rate+=d.grund*mehr*dt;if(d.alle){o.uhr-=dt;if(o.uhr<=0){o.uhr+=d.alle;o.rest=d.stoss*mehr;E('stoss',k)}if(o.rest>0){const n=Math.min(o.rest,d.stoss*mehr/d.dauer*dt);o.rest-=n;o.rate+=n}}
  while(o.rate>=1){o.rate--;if(o.schl<(q.i?120:24)){o.schl++;E('kunde',k)}}
  o.bedien=Math.min(o.bedien+dt*S.bedien,q.i?4:1);let n=0;
  while(o.bedien>=1&&o.vorrat>=1&&o.schl>0){o.bedien--;o.vorrat--;o.schl--;n++}
  if(n){const p=n*preis(q,k)*(s.doppelt>0?2:1);s.geld+=p;s.verkauft+=n;o.kette+=n;hier?ev('kauf',k,p,n):ev('nebenbei',q.i,p)}}
 if(hier&&s.doppelt>0)s.doppelt-=dt}
// Echte Orte rund um den Standort: je Stufe weiter draußen, die größten zuerst, aber mit Abstand, damit sich die Schilder nicht decken
const HEIM=[11.57,48.13,'München'],WELTORTE=[['New York',-74,40.7],['Tokio',139.7,35.7],['Dubai',55.3,25.2],['São Paulo',-46.6,-23.5],['Sydney',151.2,-33.9],['Lagos',3.4,6.5],['London',-.1,51.5],['Singapur',103.8,1.3]];
function orteSuchen(s,q,liste){const h=s.heim||HEIM,K=Object.keys(q.o),n=K.length;q.start=[h[0],h[1]];const cs=Math.cos(h[1]*G),dx=(a,b)=>{let d=a[1]-b[1];d-=360*Math.round(d/360);return d*cs};let W=[];
 if(q.i===5)W=WELTORTE.filter(a=>bogen([a[1],a[2]],h)>22).slice(0,n);
 else{const H=[h[2],h[0],h[1]],R={2:[1.3,1.4],3:[4.6,6.2],4:[15,14]}[q.i];
  for(let e=1;e>.2&&W.length<n;e*=.75){W=[];for(const a of liste){if(W.length>=n)break;const x=dx(a,H),y=a[2]-H[2];if(Math.abs(x)>R[0]||Math.abs(y)>R[1]||a[0]===h[2])continue;const nah=b=>Math.hypot(dx(a,b)/(R[0]*.58*e),(a[2]-b[2])/(R[1]*.44*e))<1;if(nah(H)&&q.i>2||q.i===2&&Math.hypot(x,y)<.22||W.some(q.i===2?b=>Math.hypot(dx(a,b),a[2]-b[2])<.45*e:nah))continue;W.push(a)}}
  while(W.length<n)W.push(['Filiale '+(W.length+1),h[0]+R[0]/cs*.7*(W.length%2?1:-1),h[1]+R[1]*.7*(W.length>1?1:-1)])}
 if(q.i===2){ // vier feste Plätze im Bild: rechts unten, links unten, links oben, rechts oben (oben ist Norden)
  const S=[[1,-1],[-1,-1],[-1,1],[1,1]],H=[0,h[0],h[1]],rest=W.slice();K.forEach((k,i)=>{let b=0,w=-9;rest.forEach((a,j)=>{const x=dx(a,H),y=a[2]-h[1],v=(x*S[i][0]+y*S[i][1])/(Math.hypot(x,y)||1);if(v>w){w=v;b=j}});const a=rest.splice(b,1)[0];q.o[k].name=a[0]})}
 else{W.sort((a,b)=>bogen([a[1],a[2]],h)-bogen([b[1],b[2]],h));K.forEach((k,i)=>{q.o[k].name=W[i][0];q.o[k].ort=[W[i][1],W[i][2]]})}}
const naechster=(lo,la,liste)=>{let b=null,d=9;for(const a of liste){const e=bogen([lo,la],[a[1],a[2]])*(a[3]>90?1:1.6);if(e<d){d=e;b=a}}return b&&d<1.2?b[0]:'Zuhause'};
const bereit=s=>summe(jetzt(s))>=soll(jetzt(s));
function hoch(s,liste=[]){if(!bereit(s))return false;const q=jetzt(s);q.auto=true;if(s.stufe>=STUFE.length-1){s.fertig=true;return true}s.stufe++;s.st.push(neuStufe(s.stufe));if(s.stufe>1)orteSuchen(s,jetzt(s),liste);return true}
// Vierer für die Grafik (fehlt im three-Auszug)
const vier=()=>({x:0,y:0,z:0,w:0,set(x,y,z,w){this.x=x;this.y=y;this.z=z;this.w=w},toArray(a,o){a[o]=this.x;a[o+1]=this.y;a[o+2]=this.z;a[o+3]=this.w}});
w.WK={vier,STUFE,VOLL,ZIEL3,neu,takt,bauWerk,ausbau,kaufWagen,kaufWerk,kaufFahrer,frageDa,waehle,schick,selbst,weg,pfad,tempo,last,rate,cap,preis,kosten,wagenPreis,werkPreis,fahrerPreis,standort,offen,summe,soll,unterwegs,bereit,hoch,jetzt,name,bogen,orteSuchen,naechster,HEIM};
})(typeof window==='undefined'?globalThis:window);
