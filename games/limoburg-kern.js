// Limoburg: Regeln, Karte, Wirtschaft und Kampf. Reines Rechnen ohne Bild, läuft auch in Node (Rechenspieler).
// Karte: 7 Spalten, je Land 6 Reihen, ein Feld ist 10 Einheiten breit. x nach rechts, z nach Süden (Norden ist negativ).
(function(root){
'use strict';
const FELD=10,SP=7,RH=6,LAENDER=5;
const LAND=[{n:'Waldrand'},{n:'Holzgrund'},{n:'Steinbruch'},{n:'Flusstal'},{n:'Burgberg'}];
// Der Weg der Räuber, vom Limonadenstand aus gezählt
const WEG=[[[3,2],[4,2],[5,2],[5,3],[5,4],[4,4],[3,4],[2,4],[1,4],[1,5]],
 [[1,6],[1,7],[2,7],[3,7],[4,7],[5,7],[5,8],[5,9],[4,9],[3,9],[3,10],[3,11]],
 [[3,12],[3,13],[2,13],[1,13],[1,14],[1,15],[2,15],[3,15],[4,15],[5,15],[5,16],[5,17]],
 [[5,18],[5,19],[4,19],[3,19],[3,20],[3,21],[3,22],[2,22],[1,22],[1,23]],
 [[1,24],[1,25],[2,25],[3,25],[4,25],[5,25],[5,26],[5,27],[4,27],[3,27],[3,28],[3,29],[3,30],[3,31],[3,32]]];
const FLUSS=20,px=c=>(c-3)*FELD,pz=r=>-r*FELD,key=(c,r)=>c+','+r;
const AUFWEG=new Set(WEG.flat().map(([c,r])=>key(c,r)));
// Runder Weg mit Längenmaß
const P=(()=>{const K=[[px(3),pz(1)+2],...WEG.flat().map(([c,r])=>[px(c),pz(r)])],o=[];
 for(let i=0;i<K.length-1;i++){const a=K[Math.max(0,i-1)],b=K[i],c=K[i+1],d=K[Math.min(K.length-1,i+2)];for(let k=0;k<8;k++){const t=k/8,f=j=>{const m0=(c[j]-a[j])*.5,m1=(d[j]-b[j])*.5,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*b[j]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*c[j]+(t3-t2)*m1};o.push([f(0),f(1),0])}}
 o.push([...K[K.length-1],0]);for(let i=1;i<o.length;i++)o[i][2]=o[i-1][2]+Math.hypot(o[i][0]-o[i-1][0],o[i][1]-o[i-1][1]);return o})();
const LANG=P[P.length-1][2];
function ort(s,q){s=Math.max(0,Math.min(LANG-.01,s));let a=0,b=P.length-1;while(b-a>1){const m=a+b>>1;P[m][2]<=s?a=m:b=m}const A=P[a],B=P[b],l=B[2]-A[2]||1,t=(s-A[2])/l,dx=(B[0]-A[0])/l,dz=(B[1]-A[1])/l;
 return{x:A[0]+(B[0]-A[0])*t-dz*(q||0),z:A[1]+(B[1]-A[1])*t+dx*(q||0),dx,dz}}
const sBei=(c,r)=>{let m=1e9,s=0;for(const p of P){const d=Math.hypot(p[0]-px(c),p[1]-pz(r));if(d<m){m=d;s=p[2]}}return s};
// Tor am Nordrand jedes Landes (zwischen letzter Reihe und nächstem Land), Räuberlager im nächsten Land
const TOR=[0,1,2,3,4].map(k=>{const z=pz(k*RH+5)-5;let s=0,m=1e9;for(const p of P){const d=Math.abs(p[1]-z);if(d<m){m=d;s=p[2]}}const[c]=WEG[k][WEG[k].length-(k===4?4:1)];return{s,x:px(c),z}});
const LAGER=[null,sBei(4,7),sBei(1,14),sBei(4,19),sBei(4,27),sBei(3,32)-1]; // LAGER[k] steht im Land k und muss dafür fallen
// Bäume und Steine auf Bauland: b = Baum, f = Fels
const NATUR=(()=>{const o={};const setz=(k,t,l)=>l.forEach(([c,r])=>{if(!AUFWEG.has(key(c,k*RH+r)))o[key(c,k*RH+r)]=t});
 setz(0,'b',[[0,5],[6,5],[0,0],[6,0],[3,5],[6,3],[0,2]]);
 setz(1,'b',[[0,0],[3,0],[4,0],[6,0],[0,2],[2,2],[6,3],[0,4],[1,4],[6,5],[4,5],[0,5]]);setz(1,'f',[[5,5],[3,2]]);
 setz(2,'f',[[0,0],[5,0],[6,1],[4,2],[6,4],[0,4],[2,5],[1,5]]);setz(2,'b',[[1,0],[6,0],[0,5],[3,2]]);
 setz(3,'b',[[0,0],[1,0],[6,0],[0,5],[5,5],[6,5],[6,3]]);setz(3,'f',[[0,3],[5,4]]);
 setz(4,'f',[[0,0],[6,0],[3,2],[0,3],[6,5],[0,5],[1,4]]);setz(4,'b',[[4,0],[6,1],[0,2],[5,5]]);return o})();
const HERZ=new Set(['2,0','3,0','4,0','2,1','3,1','4,1']);
const land=r=>Math.floor(r/RH);
const istBauland=(c,r)=>c>=0&&c<SP&&r>=0&&r<LAENDER*RH&&!AUFWEG.has(key(c,r))&&!HERZ.has(key(c,r))&&r!==FLUSS;

// ---------- Gebäude ----------
// p = Preis [Taler, Holz, Stein] der ersten Stufe, w = Faktor je Stufe, max = erlaubte Zahl je Stufe des Limonadenstands
const HAUS={
 haus:{n:'Wohnhaus',was:'Hier ziehen Leute ein. Sie zahlen Steuern.',p:[25,0,0],w:2.9,je:1.4,max:[4,6,8,10,12,14],art:'wirtschaft'},
 bogen:{n:'Bogenturm',was:'Schießt schnell auf einzelne Räuber.',p:[45,0,0],w:2.75,je:1.42,max:[2,3,5,6,8,10],art:'wehr'},
 holz:{n:'Holzfäller',was:'Bringt laufend Holz.',p:[60,0,0],w:2.7,je:1.9,max:[1,2,3,4,4,5],art:'wirtschaft'},
 hain:{n:'Zitronenhain',was:'Mehr Zitronen, mehr Limonade. Der Stand verdient dadurch mehr.',p:[70,25,0],w:2.9,je:1.8,max:[1,2,3,4,5,6],art:'wirtschaft'},
 kaserne:{n:'Wachhaus',was:'Schickt Wachen vor das Tor. Sie stürmen auch die Räuberlager.',p:[120,50,0],w:2.8,je:3,max:[0,1,1,1,2,2],art:'wehr'},
 schleuder:{n:'Zitronenschleuder',was:'Trifft mehrere Räuber auf einmal.',p:[150,70,0],w:2.7,je:1.6,max:[0,1,2,3,4,5],art:'wehr'},
 stein:{n:'Steinhauer',was:'Bringt laufend Stein.',p:[260,120,0],w:2.7,je:1.9,max:[0,0,2,3,3,4],art:'wirtschaft'},
 sirup:{n:'Sirupturm',was:'Klebriger Sirup bremst alle Räuber in der Nähe.',p:[300,110,20],w:2.6,je:1.7,max:[0,0,1,2,3,3],art:'wehr'},
 schmiede:{n:'Schmiede',was:'Türme und Wachen schlagen härter zu.',p:[420,140,40],w:3.4,je:3,max:[0,0,1,1,1,1],art:'wehr'},
 markt:{n:'Marktplatz',was:'Alles in der Siedlung bringt mehr ein.',p:[900,260,90],w:3.2,je:3,max:[0,0,0,1,1,1],art:'wirtschaft'},
 sprudel:{n:'Sprudelkanone',was:'Ein Strahl Sprudel schiebt die Räuber zurück.',p:[1100,280,140],w:2.6,je:1.6,max:[0,0,0,1,2,3],art:'wehr'}};
const REIHE=Object.keys(HAUS),MAXSTUFE=5;
const HERZN=['Limonadenstand','Limonadenbude','Limonadenhaus','Saftkelterei','Rathaus','Burg'];
const HERZP=[null,[150,40,0],[1300,420,0],[8500,1700,420],[48000,7000,2600],[260000,30000,13000]];
const HERZT=[1,2.2,4.6,9.5,19,38];
const HP_TOR=[90,300,1000,3400],TORP=[null,[150,90,0],[2200,420,240],[26000,3200,2600]],TORN=['Lattenzaun','Palisade','Steinmauer','Burgmauer'];
const T_HAUS=[.4,1,2.3,5,10.5],T_HOLZ=[.4,1,2.5,6,14],T_STEIN=[.25,.65,1.7,4.2,10],M_HAIN=[.25,.5,.8,1.15,1.6];
const LEUTE={haus:[4,7,11,16,22]};

const neu=()=>({v:1,t:60,h:0,st:0,herz:1,land:1,siege:0,runde:0,b:{},weg:{},tor:[0,0,0,0,0],ziel:0,zeit:0,zuletzt:0,best:0,ton:0});
function laden(o){const s=neu();if(o&&o.v===1)Object.assign(s,o);s.tor=[...(s.tor||[]),0,0,0,0,0].slice(0,5);return s}
const alle=(s,id)=>Object.values(s.b).filter(b=>b.id===id);
const zahl=(s,id)=>alle(s,id).length;
const erlaubt=(s,id)=>HAUS[id].max[s.herz-1];
const ab=id=>HAUS[id].max.findIndex(m=>m>0)+1; // ab welcher Stufe des Stands
function preis(s,id,st){const H=HAUS[id],f=Math.pow(H.w,(st||1)-1)*(st>1?1.15:Math.pow(H.je,zahl(s,id)));return H.p.map(p=>rund(p*f))}
const rund=x=>{if(x<20)return Math.round(x);const e=Math.pow(10,Math.floor(Math.log10(x))-1);return Math.round(x/e)*e};
const kann=(s,p)=>s.t>=p[0]&&s.h>=p[1]&&s.st>=p[2];
const zahle=(s,p)=>{s.t-=p[0];s.h-=p[1];s.st-=p[2]};
const frei=(s,c,r)=>istBauland(c,r)&&land(r)<s.land&&!s.b[key(c,r)]&&(!NATUR[key(c,r)]||s.weg[key(c,r)]);
const natur=(s,c,r)=>land(r)<s.land&&!s.weg[key(c,r)]&&NATUR[key(c,r)]||null;
function bauen(s,id,c,r){if(!frei(s,c,r)||zahl(s,id)>=erlaubt(s,id))return false;const p=preis(s,id);if(!kann(s,p))return false;zahle(s,p);s.b[key(c,r)]={id,l:1};return true}
const ausbauP=(s,b)=>b.l>=MAXSTUFE?null:preis(s,b.id,b.l+1);
const ausbauOk=(s,b)=>b.l<MAXSTUFE&&b.l<s.herz+1;
function ausbauen(s,k){const b=s.b[k];if(!b||!ausbauOk(s,b))return false;const p=ausbauP(s,b);if(!kann(s,p))return false;zahle(s,p);b.l++;return true}
const herzOk=s=>s.herz<6&&s.herz<=s.land;
function herzAus(s){if(!herzOk(s)||!kann(s,HERZP[s.herz]))return false;zahle(s,HERZP[s.herz]);s.herz++;return true}
const torOk=(s,k)=>s.tor[k]<3&&s.tor[k]<s.herz;
function torAus(s,k){const l=s.tor[k];if(k>=s.land||!torOk(s,k)||!kann(s,TORP[l+1]))return false;zahle(s,TORP[l+1]);s.tor[k]++;return true}
function versetzen(s,k,c,r){if(!s.b[k]||!frei(s,c,r))return false;s.b[key(c,r)]=s.b[k];delete s.b[k];return true}
const LOHN=k=>Math.round(12*Math.pow(1.9,k));
function roden(s,c,r){const t=natur(s,c,r);if(!t)return null;s.weg[key(c,r)]=1;const n=LOHN(land(r));if(t==='b'){s.h+=n;return[0,n,0]}s.st+=n;return[0,0,n]}
function einkommen(s){let t=0,h=0,st=0,hain=1;for(const b of Object.values(s.b)){const l=b.l-1;if(b.id==='haus')t+=T_HAUS[l];else if(b.id==='holz')h+=T_HOLZ[l];else if(b.id==='stein')st+=T_STEIN[l];else if(b.id==='hain')hain+=M_HAIN[l]}
 t+=HERZT[s.herz-1]*hain;const m=1+.15*alle(s,'markt').reduce((a,b)=>a+b.l,0);return[t*m,h*m,st*m]}
function einwohner(s){let n=[2,6,14,28,50,90][s.herz-1];for(const b of Object.values(s.b))n+=b.id==='haus'?LEUTE.haus[b.l-1]:b.l;return n}
function lauf(s,dt){const e=einkommen(s);s.t+=e[0]*dt;s.h+=e[1]*dt;s.st+=e[2]*dt;s.zeit+=dt}
// Abwesend: bis zu acht Stunden zählen, zu einem Teil des Tempos, damit das Dabeisein lohnt
function weggewesen(s,sek){const e=einkommen(s),n=Math.min(sek,8*3600),f=n<600?.5:(300+(n-600)*.12)/n;const g=e.map(x=>Math.floor(x*n*f));s.t+=g[0];s.h+=g[1];s.st+=g[2];return g}

// ---------- Kampf ----------
const FEIND={
 strolch:{n:'Strolch',hp:26,v:6.2,d:4,r:1,w:1},
 flitzer:{n:'Flitzer',hp:17,v:11,d:3,r:.85,w:1},
 werfer:{n:'Steinewerfer',hp:24,v:5.6,d:5,r:1,w:1.3,weit:24},
 brocken:{n:'Brocken',hp:120,v:3.9,d:13,r:1.55,w:3},
 ramme:{n:'Rammbock',hp:190,v:3.6,d:34,r:1.9,w:4,tor:1},
 boss:{n:'Räuberhauptmann',hp:520,v:3.4,d:24,r:2.2,w:9}};
const BOSSN=['','Langfinger-Lutz','Tannen-Toni','Brocken-Berta','Brücken-Bruno','Räuberkönig Rudi'];
const PRO=5; // Angriffe je Land, danach das Lager
// Nummer des Kampfes: 1…5 im ersten Land, 6 = Lager stürmen usw., nach allen Ländern endlos
const nummer=s=>s.land<=LAENDER&&!s.frei?(s.land-1)*(PRO+1)+s.siege+1:(LAENDER)*(PRO+1)+s.runde+1;
const sturm=s=>!s.frei&&s.siege>=PRO;
const zaeh=n=>Math.pow(n>30?1.12:1.168,Math.min(n,30)-1)*(n>30?Math.pow(1.168/1.12,29)*Math.pow(1.09,n-30):1)*(n<4?[.75,.85,.95][n-1]:1);
function truppe(s){const n=nummer(s),k=s.land,F=[],add=(typ,z,t0,ab)=>{for(let i=0;i<z;i++)F.push({typ,t:t0+i*ab})};
 if(sturm(s)){add('strolch',3+k,0,.01);if(k>1)add('werfer',k,0,.01);for(let j=0;j<3;j++){add('strolch',2+k,9+j*13,1.5);if(k>1)add('flitzer',1+k,15+j*13,1);if(k>2)add('brocken',k-2,18+j*13,3)}add('boss',1,24,1);return F.sort((a,b)=>a.t-b.t)}
 // Drei Schübe mit kleinen Atempausen, jeder etwas dichter
 const i=s.frei?s.runde%5:s.siege,g=s.frei?6+Math.min(5,s.runde/6|0):k;
 if(n===1){add('strolch',3,0,2.6);return F}
 if(n===2){add('strolch',3,0,2);add('strolch',3,11,1.6);return F}
 for(let j=0;j<3;j++){const t=j*(n<6?11:13.5);add('strolch',2+(g>>1)+(i+j>>1),t,1.3);
  if(i===1||i===4||n===3)add('flitzer',1+g+(j>1?2:0),t+5,.8);
  if(k>1&&(i===2||i===4))add('werfer',1+(g>>1),t+3,1.6);
  if((i===3||k>1&&i===4||k>2&&i!==1)&&(j||k>2))add('brocken',Math.max(1,g+j-1>>1),t+6,3);
  if(k>2&&(i===3||i===1)&&j)add('ramme',g>4?2:1,t+8,4)}
 if(s.frei&&i===4)add('boss',1,34,1);
 return F.sort((a,b)=>a.t-b.t)}
function beute(s){const n=nummer(s),e=einkommen(s),f=sturm(s)?2:1,b=34*Math.pow(1.2,n-1)*f;return[rund(b+e[0]*22*f),rund((n<3?12:b*.36+e[1]*20*f)),s.herz>2||s.land>1?rund(b*.17+e[2]*20*f):0]}
const TURM={bogen:{weit:33,d:8.5,takt:.8,x:1.55},schleuder:{weit:44,d:19,takt:2.7,x:1.6,r:9.5},sirup:{weit:25,d:2.2,takt:.9,x:1.6,brems:[.38,.45,.51,.56,.6]},sprudel:{weit:31,d:17,takt:2.5,x:1.6,schub:6}};
const kraft=s=>1+.14*alle(s,'schmiede').reduce((a,b)=>a+b.l,0);
const TK=.16,rr=(()=>{let q=7;const f=()=>(q=q*16807%2147483647)/2147483647;f.setz=x=>{q=(x*7919+13)%2147483647||7};return f})();
function kampf(s){const n=nummer(s),st=sturm(s),k=s.frei?LAENDER:s.land,f=k-1,kr=kraft(s);rr.setz(n);
 const K={n,sturm:st,t:0,ende:0,f:[],w:[],sch:[],ev:[],flaschen:10,rest:truppe(s),zaeh:zaeh(n)*Math.pow(.86,Math.min(4,s.pech||0))*(st?[1,1,.6,.3,.25][k-1]:1),kr,tor:[],tuerme:[],lager:null,sLager:LAGER[k]||LAGER[5],wurf:3,wurfT:0,trank:0,id:1,gesamt:0,weg:0,land:k,wurfD:26*Math.pow(1.6,s.herz-1)*Math.sqrt(kr)};
 K.gesamt=K.rest.length;
 for(let i=0;i<k;i++){const m=HP_TOR[s.tor[i]];K.tor.push({k:i,s:TOR[i].s,hp:m,max:m})}
 for(const[q,b]of Object.entries(s.b))if(TURM[b.id]){const[c,r]=q.split(',').map(Number),U=TURM[b.id];K.tuerme.push({k:q,id:b.id,l:b.l,x:px(c),z:pz(r),t:rr()*.5,weit:U.weit*(1+.05*(b.l-1)),d:U.d*Math.pow(U.x,b.l-1)*kr})}
 const post=TOR[f].s+7,L=alle(s,'kaserne').reduce((a,b)=>a+b.l,0),nw=L?1+L:0,ml=L?Math.max(...alle(s,'kaserne').map(b=>b.l)):1;
 const wache=(held,i)=>{const m=held?130*Math.pow(1.95,s.herz-1):58*Math.pow(1.85,ml-1),q=held?0:((i%4)-1.5)*2.3+(i%2?.5:-.5);return{id:K.id++,held,hp:m*(st?1.5:1),max:m*(st?1.5:1),d:(held?12*Math.pow(1.8,s.herz-1):6.5*Math.pow(1.75,ml-1))*kr,s:post-(held?0:3+Math.floor(i/4)*3),q,post:post-(held?0:3+Math.floor(i/4)*3),t:0,tot:0,leben:st?2:99,v:8}};
 K.w.push(wache(true,0));for(let i=0;i<nw;i++)K.w.push(wache(false,i));
 if(st){const m=230*K.zaeh*(1+.12*k);K.lager={hp:m*(s.lager||1),max:m,t:2}}
 return K}
function treff(K,e,d,art){if(e.weg)return;e.hp-=d;e.blitz=.09;K.ev.push({e:'treff',id:e.id,art});if(e.hp<=0){e.weg=1;K.weg++;K.ev.push({e:'weg',id:e.id,typ:e.typ,s:e.s,q:e.q,art})}}
function flaeche(K,x,z,r,d,art){let n=0;for(const e of K.f){if(e.weg)continue;const o=ort(e.s,e.q),a=Math.hypot(o.x-x,o.z-z);if(a<r+FEIND[e.typ].r){treff(K,e,d*(a<r*.5?1:.65),art);n++}}return n}
// Der Spieler wirft eine Riesenzitrone
function wirf(K,x,z){if(K.ende||K.wurf<1)return false;K.wurf--;K.sch.push({art:'riese',x,z,t:.55,T:.55,r:12,d:K.wurfD});K.ev.push({e:'wurf',x,z});return true}
function trank(K){if(K.ende||K.trank>0)return false;K.trank=22;for(const w of K.w){if(w.tot>0){w.tot=.01;w.hp=w.max*.6}else w.hp=Math.min(w.max,w.hp+w.max*.6);w.mut=6}K.ev.push({e:'trank'});return true}
function schritt(K,dt){if(K.ende)return;K.t+=dt;const hell=K.sturm?1:1;
 while(K.rest.length&&K.rest[0].t<=K.t){const r=K.rest.shift(),U=FEIND[r.typ],h=U.hp*K.zaeh*(r.typ==='boss'?K.sturm?.55+.12*K.land:.5:1);const vorn=K.sturm&&r.t<1;K.f.push({id:K.id++,typ:r.typ,hp:h,max:h,s:K.sLager-(vorn?12+rr()*8:2),q:(rr()-.5)*(U.r>1.4?1.5:5.5),v:U.v*(.93+rr()*.14),d:U.d*Math.pow(K.zaeh,.85),t:0,lt:0,lf:0,warte:vorn?1:0,schub:0});K.ev.push({e:'neu',typ:r.typ})}
 K.wurf=Math.min(3,K.wurf+dt/6.5);if(K.trank>0)K.trank=Math.max(0,K.trank-dt);
 const lebt=K.w.filter(w=>!(w.tot>0)&&!w.aus);
 // Räuber
 for(const e of K.f){if(e.weg)continue;const U=FEIND[e.typ];if(e.blitz>0)e.blitz-=dt;if(e.lt>0){e.lt-=dt}else e.lf=0;e.t-=dt;e.haut=0;
  if(e.schub>0){const d=Math.min(e.schub,26*dt);e.schub-=d;e.s=Math.min(K.sLager-1,e.s+d);continue}
  let z=null,m=1e9;if(!U.tor)for(const w of lebt){const d=e.s-w.s;if(d>-3&&d<(U.weit||3.2+U.r)&&d<m){m=d;z=w}}
  if(z){e.haut=1;e.warte=0;if(e.t<=0){e.t=U.weit?1.5:1;if(U.weit)K.sch.push({art:'stein',von:e.id,w:z.id,t:.6,T:.6,s:e.s,q:e.q,d:e.d});else{z.hp-=e.d;K.ev.push({e:'hieb',w:z.id,id:e.id})}}continue}
  if(e.warte){if(lebt.some(w=>e.s-w.s<20)||K.t>12)e.warte=0;else continue}
  const T0=K.tor.find(t=>t.hp>0&&e.s>t.s-1&&e.s-t.s<(U.weit?16:2.2+U.r));if(T0){e.haut=1;if(e.t<=0){e.t=U.tor?1.6:1;T0.hp-=e.d;K.ev.push({e:'tor',k:T0.k,id:e.id});if(T0.hp<=0)K.ev.push({e:'torweg',k:T0.k})}continue}
  if(K.sturm&&!lebt.length)continue;
  e.s-=e.v*(1-e.lf)*dt;
  if(e.s<9&&!e.weg){e.weg=2;K.weg++;K.flaschen-=e.typ==='boss'?5:1;K.ev.push({e:'trinkt',id:e.id});if(K.flaschen<=0){K.ende=-1;K.ev.push({e:'aus'});return}}}
 // Wachen
 for(const w of K.w){if(w.aus)continue;if(w.mut>0)w.mut-=dt;if(w.tot>0){w.tot-=dt;if(w.tot<=0){w.tot=0;w.hp=Math.max(w.hp,w.max);w.s=K.sturm?TOR[K.land-1].s+3:w.post;K.ev.push({e:'wieder',w:w.id})}continue}
  if(w.hp<=0){w.leben--;w.hp=0;w.tot=w.held?9:11;if(K.sturm&&w.leben<=0){w.aus=1}K.ev.push({e:'wegw',w:w.id});continue}
  w.t-=dt;w.haut=0;let z=null,m=1e9;const sicht=K.sturm?6:15;for(const e of K.f){if(e.weg)continue;const d=e.s-w.s,a=Math.abs(d);if(d>-6&&a<sicht&&a<m){m=a;z=e}}
  const v=w.v*(w.mut>0?1.35:1);
  if(z){const nah=2.4+FEIND[z.typ].r;if(m>nah)w.s+=Math.sign(z.s-w.s)*v*dt;else{w.haut=1;w.auf=z.id;if(w.t<=0){w.t=w.held?.8:.95;if(w.mut>0)w.t*=.7;treff(K,z,w.d,'hieb')}}}
  else if(K.sturm){const ziel=K.sLager-7-(w.held?0:2);if(w.s<ziel)w.s+=v*.8*dt;else if(K.lager.hp>0){w.haut=1;w.auf=-1;if(w.t<=0){w.t=1;K.lager.hp-=w.d;K.ev.push({e:'lager'})}}}
  else if(Math.abs(w.s-w.post)>.4)w.s+=Math.sign(w.post-w.s)*v*.8*dt;
  if(!K.sturm&&w.hp<w.max)w.hp=Math.min(w.max,w.hp+w.max*.02*dt)}
 // Türme
 for(const t of K.tuerme){t.t-=dt;if(t.t>0)continue;const U=TURM[t.id];let z=null,m=1e9;for(const e of K.f){if(e.weg||e.s>K.sLager-3&&!K.sturm)continue;const o=ort(e.s,e.q),d=Math.hypot(o.x-t.x,o.z-t.z);if(d<t.weit&&e.s<m){m=e.s;z=e;t.zx=o.x;t.zz=o.z}}
  if(!z){t.t=.12;continue}t.t=U.takt;
  if(t.id==='bogen')K.sch.push({art:'pfeil',x0:t.x,z0:t.z,ziel:z.id,t:.28,T:.28,d:t.d,l:t.l});
  else if(t.id==='schleuder'){const o=ort(z.s-(z.haut?0:z.v*(1-z.lf)*.8),z.q);K.sch.push({art:'zitrone',x0:t.x,z0:t.z,x:o.x,z:o.z,t:.8,T:.8,r:U.r,d:t.d,l:t.l})}
  else if(t.id==='sirup'){for(const e of K.f){if(e.weg)continue;const o=ort(e.s,e.q);if(Math.hypot(o.x-t.x,o.z-t.z)<t.weit){e.lt=1.3;e.lf=Math.max(e.lf,U.brems[t.l-1]*(e.typ==='boss'?.5:1));treff(K,e,t.d,'sirup')}}}
  else{const dx=t.zx-t.x,dz=t.zz-t.z,l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l;for(const e of K.f){if(e.weg)continue;const o=ort(e.s,e.q),a=(o.x-t.x)*ux+(o.z-t.z)*uz,b=Math.abs((o.x-t.x)*uz-(o.z-t.z)*ux);if(a>0&&a<t.weit+3&&b<3.6){treff(K,e,t.d,'sprudel');if(e.typ!=='boss')e.schub=U.schub/(FEIND[e.typ].r>1.4?2:1)}}}
  K.ev.push({e:'schuss',k:t.k,id:t.id,x:t.zx,z:t.zz})}
 // Geschosse
 for(const g of K.sch){g.t-=dt;if(g.t>0)continue;g.fertig=1;
  if(g.art==='pfeil'){const e=K.f.find(e=>e.id===g.ziel);if(e)treff(K,e,g.d,'pfeil')}
  else if(g.art==='stein'){const w=K.w.find(w=>w.id===g.w);if(w&&!(w.tot>0)){w.hp-=g.d;K.ev.push({e:'hieb',w:w.id,id:g.von})}}
  else{flaeche(K,g.x,g.z,g.r,g.d,g.art);K.ev.push({e:'platsch',x:g.x,z:g.z,art:g.art,r:g.r});if(g.art==='riese'&&K.lager&&K.lager.hp>0){const o=ort(K.sLager);if(Math.hypot(o.x-g.x,o.z-g.z)<g.r+6){K.lager.hp-=g.d*.6;K.ev.push({e:'lager'})}}}}
 K.sch=K.sch.filter(g=>!g.fertig);K.f=K.f.filter(e=>!e.weg);
 if(K.sturm){if(K.lager.hp<=0&&!K.f.some(e=>e.typ==='boss')&&!K.rest.some(r=>r.typ==='boss')){K.ende=1;for(const e of K.f){e.weg=1;K.ev.push({e:'weg',id:e.id,typ:e.typ,s:e.s,q:e.q,art:'flucht'})}K.f=[];K.ev.push({e:'sieg'})}else if(K.w.every(w=>w.aus)){K.ende=-1;K.ev.push({e:'aus'})}}
 else if(!K.rest.length&&!K.f.length){K.ende=1;K.ev.push({e:'sieg'})}}
// Ergebnis verbuchen. Nach einer Niederlage bleibt alles, wie es war, ein Trostpreis kommt dazu, und der nächste Versuch wird etwas leichter
function abrechnen(s,K){const b=beute(s),war=K.sturm;s.gek=(s.gek||0)+1;if(K.ende<0){s.pech=(s.pech||0)+1;if(war)s.lager=Math.max(.15,K.lager.hp/K.lager.max);const g=b.map(x=>rund(x*.35*Math.min(1,K.weg/Math.max(1,K.gesamt))));s.t+=g[0];s.h+=g[1];s.st+=g[2];return{sieg:false,beute:g}}
 s.t+=b[0];s.h+=b[1];s.st+=b[2];s.gew=(s.gew||0)+1;s.pech=0;if(war){s.siege=0;s.lager=0;if(s.land<LAENDER)s.land++;else{s.frei=1}return{sieg:true,beute:b,land:s.frei?0:s.land,frei:!!s.frei}}
 if(s.frei)s.runde++;else s.siege++;return{sieg:true,beute:b}}

// ---------- Aufgaben: führen durch den Anfang und nennen immer das Nächste ----------
const hat=(id,n,l)=>s=>alle(s,id).filter(b=>b.l>=(l||1)).length>=n;
const ZIEL=[
 {t:'Baue ein Wohnhaus',ok:hat('haus',1),bau:'haus',g:[20,0,0]},
 {t:'Baue einen Bogenturm am Weg',ok:hat('bogen',1),bau:'bogen',g:[25,0,0]},
 {t:'Wehr den ersten Angriff ab',ok:s=>(s.gew||0)>=1,auf:'kampf',g:[30,0,0]},
 {t:'Fälle einen Baum',ok:s=>Object.keys(s.weg).length>=1,auf:'baum',g:[20,10,0]},
 {t:'Baue einen Holzfäller',ok:hat('holz',1),bau:'holz',g:[30,10,0]},
 {t:'Baue 3 Wohnhäuser',ok:hat('haus',3),bau:'haus',g:[40,10,0]},
 {t:'Bau den Limonadenstand aus',ok:s=>s.herz>=2,auf:'herz',g:[80,20,0]},
 {t:'Baue ein Wachhaus',ok:hat('kaserne',1),bau:'kaserne',g:[60,40,0]},
 {t:'Baue eine Zitronenschleuder',ok:hat('schleuder',1),bau:'schleuder',g:[90,30,0]},
 {t:'Erobere den Holzgrund',ok:s=>s.land>=2,auf:'kampf',g:[200,80,20]},
 {t:'Baue eine Palisade',ok:s=>s.tor.some(t=>t>=1),auf:'tor',g:[100,60,0]},
 {t:'Baue einen Zitronenhain',ok:hat('hain',1),bau:'hain',g:[150,60,0]},
 {t:'Bau die Limonadenbude aus',ok:s=>s.herz>=3,auf:'herz',g:[260,90,40]},
 {t:'Baue einen Steinhauer',ok:hat('stein',1),bau:'stein',g:[200,80,40]},
 {t:'Baue einen Sirupturm',ok:hat('sirup',1),bau:'sirup',g:[300,100,50]},
 {t:'Erobere den Steinbruch',ok:s=>s.land>=3,auf:'kampf',g:[900,260,140]},
 {t:'Baue eine Schmiede',ok:hat('schmiede',1),bau:'schmiede',g:[500,160,80]},
 {t:'Baue eine Steinmauer',ok:s=>s.tor.some(t=>t>=2),auf:'tor',g:[600,160,120]},
 {t:'Bau das Limonadenhaus aus',ok:s=>s.herz>=4,auf:'herz',g:[1500,400,200]},
 {t:'Baue eine Sprudelkanone',ok:hat('sprudel',1),bau:'sprudel',g:[1200,300,150]},
 {t:'Erobere das Flusstal',ok:s=>s.land>=4,auf:'kampf',g:[4000,900,500]},
 {t:'Baue einen Marktplatz',ok:hat('markt',1),bau:'markt',g:[2500,600,300]},
 {t:'Bau die Saftkelterei aus',ok:s=>s.herz>=5,auf:'herz',g:[6000,1500,800]},
 {t:'150 Einwohner',ok:s=>einwohner(s)>=150,bau:'haus',g:[6000,1500,800]},
 {t:'Erobere den Burgberg',ok:s=>s.land>=5,auf:'kampf',g:[15000,3500,2000]},
 {t:'Baue eine Burgmauer',ok:s=>s.tor.some(t=>t>=3),auf:'tor',g:[9000,2000,1500]},
 {t:'Bau dir eine Burg',ok:s=>s.herz>=6,auf:'herz',g:[20000,5000,3000]},
 {t:'Vertreib den Räuberkönig',ok:s=>!!s.frei,auf:'kampf',g:[50000,12000,8000]},
 {t:'300 Einwohner',ok:s=>einwohner(s)>=300,bau:'haus',g:[50000,12000,8000]}];
function zielFertig(s){const z=ZIEL[s.ziel];if(!z||!z.ok(s))return null;s.ziel++;s.t+=z.g[0];s.h+=z.g[1];s.st+=z.g[2];return z}
const api={FELD,SP,RH,LAENDER,LAND,WEG,FLUSS,P,LANG,ort,TOR,LAGER,NATUR,HERZ,AUFWEG,px,pz,key,land,istBauland,HAUS,REIHE,MAXSTUFE,HERZN,HERZP,HERZT,HP_TOR,TORP,TORN,T_HAUS,T_HOLZ,T_STEIN,M_HAIN,TURM,FEIND,BOSSN,PRO,neu,laden,alle,zahl,erlaubt,ab,preis,kann,zahle,frei,natur,bauen,ausbauP,ausbauOk,ausbauen,herzOk,herzAus,torOk,torAus,versetzen,roden,einkommen,einwohner,lauf,weggewesen,nummer,sturm,truppe,beute,kraft,kampf,schritt,wirf,trank,flaeche,abrechnen,ZIEL,zielFertig,rund};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Limo=api;
})(typeof window!=='undefined'?window:globalThis);
