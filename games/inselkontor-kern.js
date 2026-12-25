// Inselkontor, Rechenkern: Inseln, Gebäude, Waren, Schiffe, Aufträge. Ohne Bild und Ton, läuft auch in Node (Prüfspieler).
// Gebaut wird frei: Jedes Gebäude steht auf einem beliebigen Punkt (x, z in Metern ab Inselmitte). Wege, Felder und Wald richten sich danach.
(function(root){
'use strict';
const Z=10,G=2,TEMPO=5,MAXLAGER=60,hyp=Math.hypot,kl=(x,a,b)=>Math.max(a,Math.min(b,x));
// Grobe Karte, je Zeichen 10 x 10. . Wasser, s Strand, g Wiese, w Wald, r Fels, K Kontor, L Leuchtturm
const INSELN=[
 {n:'Heimat',x:0,z:0,bau:['haus','holz','fischer','korn','baecker','weber','beet','brunnen','linde'],karte:[
  '..gggg...',
  '.gggwggg.',
  '.ggwgggg.',
  '..wwgg...',
  '.wwwggrr.',
  'swwwggrgs',
  'swwgggggs',
  '.sgggwggg',
  '.sggggwwg',
  'sggggwwws',
  'sgggggwgs',
  '.gggggggs',
  '.sgKKgsL.',
  '.........',
  '.........',
  '.........']},
 {n:'Schafinsel',x:-46,z:-142,bau:['schaf'],ware:'wolle',karte:[
  '..ggs..',
  '.ggggr.',
  'sggwggs',
  'gggggg.',
  '.ggggs.',
  '..KKs..']},
 {n:'Weininsel',x:48,z:-150,bau:['wein'],ware:'wein',karte:[
  '..srg..',
  '.ggggs.',
  'sgggwgs',
  'ggggggs',
  '.sgggg.',
  '..KKg..']}];
// kost [Holz, Münzen]. nah: was nebenan den Ertrag bringt. r: Platzbedarf. feld: so viele kleine Felder bestellt der Hof
const BAU={
 haus:{n:'Haus',kost:[3,10],r:3.9},
 holz:{n:'Holzfäller',kost:[2,15],gibt:'holz',menge:5,dauer:16,nah:'wald',st:[5,8],r:4.1},
 fischer:{n:'Fischer',kost:[3,15],gibt:'fisch',menge:4,dauer:19,nah:'meer',r:4},
 korn:{n:'Kornhof',kost:[4,20],gibt:'korn',menge:2,dauer:13.5,nah:'feld',st:[18,30],feld:36,r:4.2},
 baecker:{n:'Mühle',kost:[5,30],nimmt:'korn',gibt:'brot',menge:2,dauer:10,r:4.2},
 weber:{n:'Weberei',kost:[7,60],nimmt:'wolle',gibt:'stoff',menge:2,dauer:10,r:4.2},
 schaf:{n:'Schafhof',kost:[4,30],gibt:'wolle',menge:2,dauer:13.5,nah:'feld',st:[18,30],feld:36,r:4.2},
 wein:{n:'Weingut',kost:[4,30],gibt:'wein',menge:2,dauer:14,nah:'feld',st:[18,30],feld:36,r:4.2},
 beet:{n:'Beet',kost:[1,20],schmuck:1,r:2.2},
 linde:{n:'Linde',kost:[2,35],schmuck:1,r:2.4},
 brunnen:{n:'Brunnen',kost:[4,60],schmuck:2,r:2.6}};
const STUFE=[null,{n:'Hütte',kopf:2,will:['fisch'],auf:[6,30]},{n:'Fachwerkhaus',kopf:5,will:['fisch','brot'],auf:[12,90]},{n:'Kaufmannshaus',kopf:12,will:['fisch','brot','stoff','wein'],auf:[20,260]},{n:'Palast',kopf:25,will:['fisch','brot','stoff','wein']}];
// Das große Ziel: der zerstörte Leuchtturm. Jeder Abschnitt braucht Leute und bringt den nächsten Ausbau der Häuser
const TURM=[null,{n:'Fundament',leute:10,kost:[16,50]},{n:'Mauern',leute:30,kost:[45,200]},{n:'Haube',leute:80,kost:[80,500]},{n:'Licht',leute:180,kost:[90,1000]}];
// Neues Land im Norden der Heimatinsel: liegt unter Wolken, bis man es freikauft. t: so weit muss der Leuchtturm sein
const NORD=-49,LAND=[{n:'Westwiese',t:1,kost:[20,120],x:-19,z:-66},{n:'Ostwiese',t:2,kost:[40,350],x:19,z:-66}];
// Nach jedem Abschnitt am Leuchtturm sucht man sich einen von zwei Vorteilen aus, er gilt für immer
const WAHL=[null,['axt','karren'],['ernte','markt'],['kiel','hand']],VORTEIL={axt:{n:'Scharfe Äxte',t:'Holzfäller schaffen 50 % mehr',b:'b_holz'},karren:{n:'Schnelle Karren',t:'Alle Träger laufen 40 % schneller',b:'b_lager'},ernte:{n:'Reiche Ernte',t:'Fischer und Höfe schaffen 30 % mehr',b:'b_korn'},markt:{n:'Markttag',t:'Deine Leute zahlen 30 % mehr',b:'gold'},kiel:{n:'Große Schiffe',t:'Jedes Schiff lädt 50 % mehr',b:'schiff'},hand:{n:'Flinke Hände',t:'Mühle und Weberei schaffen 50 % mehr',b:'b_baecker'}};
const hab=(s,v)=>!!s.vor&&s.vor.includes(v),offeneWahl=s=>[1,2,3].find(k=>s.turm>=k&&!WAHL[k].some(v=>hab(s,v)))||0,waehle=(s,v)=>{const k=offeneWahl(s);if(!k||!WAHL[k].includes(v))return false;(s.vor=s.vor||[]).push(v);return true};
const flink=(s,B)=>B.gibt==='holz'?hab(s,'axt')?1.5:1:B.nimmt?hab(s,'hand')?1.5:1:hab(s,'ernte')?1.3:1,trab=s=>TEMPO*(hab(s,'karren')?1.4:1),ladung=s=>LADUNG*(hab(s,'kiel')?1.5:1);
const landVon=(i,x,z)=>i||z>=NORD?-1:x<0?0:1,zuLand=(s,i,x,z)=>{const n=landVon(i,x,z);return n>=0&&!(s.land&&s.land[n])};
const PREIS={fisch:9,brot:7,stoff:10,wein:11},WAREN=['fisch','korn','brot','wolle','stoff','wein'],REISE=[10,50],SCHIFF=[12,110],LADUNG=10,FAHRT=9,TAKT=20,TRAG=3;
const MACHT={};for(const k in BAU)if(BAU[k].gibt)MACHT[BAU[k].gibt]=k;
const leer=()=>Object.fromEntries(WAREN.map(w=>[w,0]));
const neu=()=>({v:3,t:0,holz:14,gold:90,nr:1,a:0,turm:0,inseln:INSELN.map((_,i)=>({da:i===0,vorrat:leer(),b:[]})),schiffe:[{ph:'hafen',i:0,p:0,l:0}],reise:[],land:[0,0],vor:[],fl:{},flt:0,strand:22,gut:0,fest:0});
// ---------- Gelände ----------
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)},rausch=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),m=(p,q,k)=>p+(q-p)*k;return m(m(hash(i,j),hash(i+1,j),a),m(hash(i,j+1),hash(i+1,j+1),a),b)};
const zuf=n=>{let s=n*7919%2147483647||1;return(a,b)=>{s=s*16807%2147483647;return a+s/2147483647*(b-a)}};
const O=INSELN.map((I,i)=>{const H=I.karte.length,W=I.karte[0].length,o={i,W,H,land:[],fels:[],baum:[],kontor:null,turm:null},wald=[];
 I.karte.forEach((r,y)=>[...r].forEach((f,x)=>{const X=(x-W/2+.5)*Z,Y=(y-H/2+.5)*Z;if(f==='.')return;o.land.push([X,Y,f]);if(f==='r')o.fels.push([X,Y]);if(f==='w')wald.push([X,Y]);if(f==='L')o.turm=[X,Y];if(f==='K'&&!o.kontor)o.kontor=[X+5,Y]}));
 // Auf der Heimatinsel steht neben dem Kontor das Lagerhaus, davor der Platz, zu dem alle Wege führen
 o.tor=[o.kontor[0]+(i?6:7.5),o.kontor[1]-(i?6:6.5)];o.lager=i?null:[o.kontor[0]+17,o.kontor[1]-5.5];o.gw=W*5+8;o.gh=H*5+8;
 // Der Wald: lauter einzelne Bäume. Wer dort baut, rodet nur, was im Weg steht
 wald.sort((a,b)=>(a[1]<NORD)-(b[1]<NORD));const q=zuf(i*31+5);for(const[X,Y]of wald)for(const[a,b]of[[-3,-3],[.4,-3.6],[3.2,-2.4],[-3.6,.4],[.2,.2],[3.4,1],[-2.4,3.4],[1.200,3.6]])o.baum.push({x:X+a+q(-1,1),z:Y+b+q(-1,1),r:q(0,6),g:q(.82,1.15),art:q(0,1)<.55?0:1});return o});
// Abstand zum Ufer, unter 0 ist Land
function ufer(i,x,z){const I=INSELN[i];let e=0;for(const l of O[i].land){const dx=Math.max(0,Math.abs(x-l[0])-3.2),dz=Math.max(0,Math.abs(z-l[1])-3.2);if(dx>26||dz>26)continue;e+=Math.exp(-(hyp(dx,dz)-2.6)/1.7)}return e<1e-9?40:-1.7*Math.log(e)+(rausch((x+I.x)*.17,(z+I.z)*.17)-.5)*2.4}
for(const o of O){o.u=new Float32Array(o.gw*o.gh);for(let k=0;k<o.u.length;k++)o.u[k]=ufer(o.i,(k%o.gw-o.gw/2+.5)*G,(Math.floor(k/o.gw)-o.gh/2+.5)*G);o.baum=o.baum.filter(t=>ufer(o.i,t.x,t.z)<-1.6&&hyp(t.x-o.kontor[0],t.z-o.kontor[1])>13&&!(o.lager&&hyp(t.x-o.lager[0],t.z-o.lager[1])<9))}
const zelle=(o,x,z)=>{const a=Math.floor(x/G+o.gw/2),b=Math.floor(z/G+o.gh/2);return a<0||b<0||a>=o.gw||b>=o.gh?-1:b*o.gw+a},ort=(o,k)=>[(k%o.gw-o.gw/2+.5)*G,(Math.floor(k/o.gw)-o.gh/2+.5)*G];
// Wie weit es bis zum Wasser ist, in Metern (ufer selbst taugt nur nah am Strand als Abstand)
for(const o of O){const rand=[],n=o.u.length;for(let k=0;k<n;k++)if(o.u[k]>0&&[1,-1,o.gw,-o.gw].some(d=>o.u[k+d]<=0))rand.push(ort(o,k));o.tief=new Float32Array(n);for(let k=0;k<n;k++)if(o.u[k]<=0){const[x,z]=ort(o,k);let d=1e9;for(const r of rand)d=Math.min(d,hyp(r[0]-x,r[1]-z));o.tief[k]=d-1}}
const tief=(i,x,z)=>{const o=O[i],a=kl(x/G+o.gw/2-.5,0,o.gw-1.01),b=kl(z/G+o.gh/2-.5,0,o.gh-1.01),c=Math.floor(a),d=Math.floor(b),k=d*o.gw+c,p=a-c,q=b-d,t=o.tief;return(t[k]*(1-p)+t[k+1]*p)*(1-q)+(t[k+o.gw]*(1-p)+t[k+o.gw+1]*p)*q};
// ---------- Belegung: Gebäude, Felder und Wege je kleines Feld. Wird aus dem Stand abgeleitet, nicht gespeichert ----------
const dat=new WeakMap(),D=(s,i)=>{const I=s.inseln[i];let d=dat.get(I);if(!d){const n=O[i].u.length;d={feld:new Int32Array(n),bau:new Uint8Array(n),weg:new Uint8Array(n)};dat.set(I,d);ordne(s,i)}return d};
const LUFT=2.2,steht=(s,i,t)=>!s.inseln[i].b.some(b=>hyp(b.x-t.x,b.z-t.z)<BAU[b.k].r+LUFT)&&!D(s,i).feld[zelle(O[i],t.x,t.z)];
function felder(s,i,k,x,z,ohne){const n=BAU[k].feld,o=O[i],d=D(s,i),id=ohne?ohne.id:-1;if(!n)return[];let best=[];
 const ok=(X,Y)=>{const c=zelle(o,X,Y);return c>=0&&!zuLand(s,i,X,Y)&&o.tief[c]>3.4&&!d.bau[c]&&!d.weg[c]&&(!d.feld[c]||d.feld[c]===id)&&!(Math.abs(X-x)<4.4&&Math.abs(Y-z)<4.6)};
 for(const[a,b]of[[1,.15],[-1,.15],[0,-1],[.8,-.8],[-.8,-.8],[0,1]]){const cx=x+a*10.5,cz=z+b*10.5,l=[];for(let u=-9;u<=9;u+=G)for(let v=-9;v<=9;v+=G){const c=zelle(o,cx+u,cz+v);if(c<0)continue;const[X,Y]=ort(o,c);if(ok(X,Y)&&!o.baum.some(t=>Math.abs(t.x-X)<2.6&&Math.abs(t.z-Y)<2.6))l.push([X,Y,Math.max(Math.abs(X-cx),Math.abs(Y-cz))+hyp(X-x,Y-z)*.05])}
  if(l.length>best.length+4){best=l.sort((p,q)=>p[2]-q[2]);if(best.length>=n+20)break}}return best.slice(0,n).map(p=>[p[0],p[1]])}
// Alles, worum ein Weg herumführen muss: [x, z, Halbmesser]
const HOF=6.2,GASSE=2.2,hindernisse=(o,L)=>[...L.map(b=>[b.x,b.z,BAU[b.k].r-.1]),...o.fels.map(f=>[f[0],f[1],4.4]),...(o.turm?[[o.turm[0],o.turm[1],5.2]]:[]),...(o.lager?[[o.lager[0],o.lager[1],HOF]]:[])];
// Vier mögliche Türseiten, vorn kostet nichts. Der Fischer hat seine Tür immer auf der Landseite
const SEITE=[0,2.5,7,2.5],winkel=(b,k=b.d||0)=>b.k==='fischer'?b.r+Math.PI:k*Math.PI/2,punkt=(b,a,l)=>[b.x+Math.sin(a)*l,b.z+Math.cos(a)*l];
const tuer=b=>{const a=winkel(b);return[punkt(b,a,b.k==='fischer'?2.4:2.9),punkt(b,a,BAU[b.k].r+.9)]};
// Straßennetz: Jedes Haus sucht von allen vier Seiten den nächsten Punkt einer vorhandenen Straße, dreht seine Tür dorthin und schließt sich an. Wege laufen um Gebäude herum.
// zu = nächstes Feld Richtung Platz, px/pz = geglättete Lage des Feldes, gemeinsam für alle, die dort gehen
function strassen(o,d,L){const n=o.u.length,H=hindernisse(o,L),zu=new Int32Array(n).fill(-2),rest=new Float32Array(n),vor=new Map(),zoll=new Float32Array(n),[kx,kz]=o.kontor;d.weg.fill(0);d.px=d.px||new Float32Array(n);d.pz=d.pz||new Float32Array(n);
 const eng=(x,z,m)=>Math.abs(x-kx)<9.4+m&&Math.abs(z-kz)<3.4+m||H.some(h=>{const a=h[0]-x,b=h[1]-z,r=h[2]+m;return a*a+b*b<r*r});
 for(let c=0;c<n;c++){const[x,z]=ort(o,c);d.px[c]=x;d.pz[c]=z;zoll[c]=o.u[c]>.2?0:eng(x,z,.55)?60:(d.feld[c]?4:1)*(d.wald[c]?12:1)*(o.tief[c]<3?1.8:1)}
 const E=new Float64Array(n),V=new Int32Array(n),T=zelle(o,...o.tor);zu[T]=-1;d.px[T]=o.tor[0];d.pz[T]=o.tor[1];
 const nahe=v=>{let a=-1,ab=1e9;for(let x=-4;x<=4;x+=G)for(let z=-4;z<=4;z+=G){const c=zelle(o,v[0]+x,v[1]+z);if(c<0||!zoll[c])continue;const p=ort(o,c),e=hyp(p[0]-v[0],p[1]-v[1])+(zoll[c]>=60?9:0);if(e<ab){ab=e;a=c}}return[a,ab]};
 for(const b of L){if(BAU[b.k].schmuck)continue;E.fill(1e9);V.fill(-1);const Q=[],auf=(c,e)=>{let k=Q.length;Q.push([e,c]);while(k){const p=k-1>>1;if(Q[p][0]<=Q[k][0])break;[Q[p],Q[k]]=[Q[k],Q[p]];k=p}},raus=()=>{const t=Q[0],l=Q.pop();if(Q.length){Q[0]=l;let k=0;for(;;){let q=2*k+1;if(q>=Q.length)break;if(q+1<Q.length&&Q[q+1][0]<Q[q][0])q++;if(Q[k][0]<=Q[q][0])break;[Q[q],Q[k]]=[Q[k],Q[q]];k=q}}return t};
  const start=new Map();for(const k of b.k==='fischer'?[0]:[0,1,3,2]){const v=punkt(b,winkel(b,k),BAU[b.k].r+.9),[a,ab]=nahe(v);if(a<0)continue;const e=SEITE[k]/G+ab*.4+(b.d===k?-1.5:0)+2;if(e<E[a]){E[a]=e;start.set(a,k);auf(a,e)}}
  if(!start.size){const a=zelle(o,b.x,b.z);start.set(a,0);E[a]=0;auf(a,0)}
  let best=1e9,ende=-1;while(Q.length){const[e,c]=raus();if(e>=best)break;if(e>E[c])continue;if(zu[c]!==-2){const w=e+rest[c]*.25;if(w<best){best=w;ende=c}continue}
   for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const x=c%o.gw+dx,q=c+dx+dz*o.gw;if(x<0||x>=o.gw||q<0||q>=n||!zoll[q])continue;const w=e+(dx&&dz?1.414*Math.max(zoll[q],zoll[c+dx]||60,zoll[c+dz*o.gw]||60):zoll[q]);if(w<E[q]){E[q]=w;V[q]=c;auf(q,w)}}}
  let a=ende;if(ende<0){a=[...start.keys()][0];zu[a]=T;rest[a]=9}else for(;V[a]>=0;a=V[a]){const p=V[a];zu[p]=a;rest[p]=rest[a]+1;if(!vor.has(a))vor.set(a,p)}
  b.d=start.get(a)||0;if(!vor.has(a))vor.set(a,tuer(b)[1]);for(let c=a;c>=0;c=zu[c])d.weg[c]=Math.min(250,d.weg[c]+1);b.a0=a}
 // Ecken glätten, ohne einem Haus zu nahe zu kommen
 for(let k=0;k<12;k++)for(const[c,v]of vor){const q=zu[c];if(q<0)continue;const[vx,vz]=typeof v==='number'?[d.px[v],d.pz[v]]:v,x=d.px[c]*.4+(vx+d.px[q])*.3,z=d.pz[c]*.4+(vz+d.pz[q])*.3;if(zoll[c]>=60||!eng(x,z,.5)){d.px[c]=x;d.pz[c]=z}}
 const R1=v=>Math.round(v*10)/10;for(const b of L){if(BAU[b.k].schmuck)continue;const p=tuer(b);for(let c=b.a0;c>=0;c=zu[c])p.push([d.px[c],d.pz[c]]);delete b.a0;b.pf=p.map(q=>[R1(q[0]),R1(q[1])]);b.weg=laenge(b.pf)}}
const laenge=p=>{let l=0;for(let k=1;k<p.length;k++)l+=hyp(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1]);return Math.max(6,l)};
function ordne(s,i){const o=O[i],d=dat.get(s.inseln[i]),L=s.inseln[i].b;if(!d)return void D(s,i);d.bau.fill(0);d.feld.fill(0);d.wald=d.wald||new Uint8Array(o.u.length);d.wald.fill(0);
 const kreis=(x,z,r)=>{for(let a=-r;a<=r;a+=1)for(let b=-r;b<=r;b+=1)if(a*a+b*b<=r*r){const c=zelle(o,x+a,z+b);if(c>=0)d.bau[c]=1}};for(const b of L)kreis(b.x,b.z,BAU[b.k].r-.5);for(const f of o.fels)kreis(...f,4.5);if(o.turm)kreis(...o.turm,5);if(o.lager)kreis(...o.lager,HOF);for(let a=-9;a<=9;a++)for(let b=-3;b<=3;b++){const c=zelle(o,o.kontor[0]+a,o.kontor[1]+b);if(c>=0)d.bau[c]=1}
 // Ein Hof behält seine Felder, solange dort nichts anderes steht, und sucht sich für verlorene neue
 for(const b of L)if(BAU[b.k].feld&&b.f){b.f=b.f.filter(q=>{const c=zelle(o,...q);return!d.bau[c]&&!d.feld[c]});for(const q of b.f)d.feld[zelle(o,...q)]=b.id}
 for(const b of L)if(BAU[b.k].feld&&(!b.f||b.f.length<BAU[b.k].feld-6)){const n=felder(s,i,b.k,b.x,b.z,b);if(!b.f||n.length>b.f.length){for(const q of b.f||[])d.feld[zelle(o,...q)]=0;b.f=n;for(const q of n)d.feld[zelle(o,...q)]=b.id}}
 for(const t of o.baum)if(!L.some(b=>hyp(b.x-t.x,b.z-t.z)<BAU[b.k].r+LUFT))for(let a=-2;a<=2;a+=2)for(let b=-2;b<=2;b+=2){const c=zelle(o,t.x+a,t.z+b);if(c>=0&&hyp(...ort(o,c).map((v,k)=>v-(k?t.z:t.x)))<2.4)d.wald[c]=1}
 strassen(o,d,L);
 for(const b of L){if(b.f)b.f=b.f.filter(q=>!d.weg[zelle(o,...q)]);if(b.k==='haus')b.nett=Math.min(3,L.reduce((a,q)=>a+(BAU[q.k].schmuck&&q.ph!=='bau'&&hyp(q.x-b.x,q.z-b.z)<NETT?BAU[q.k].schmuck:0),0));else if(!BAU[b.k].schmuck)b.q=Math.max(1,guete(s,i,b.k,b.x,b.z,b))}}
// ---------- Bauplätze ----------
const NETT=15;
const wasWo=(s,i,x,z,ohne)=>s.inseln[i].b.find(b=>b!==ohne&&hyp(b.x-x,b.z-z)<BAU[b.k].r);
function darf(s,i,k,x,z,ohne){const B=BAU[k],o=O[i],r=B.r;if(!INSELN[i].bau.includes(k)||zuLand(s,i,x,z-r*.6))return false;if(Math.abs(x-o.kontor[0])<9.5+r*.8&&Math.abs(z-o.kontor[1])<3.6+r)return false;if(hyp(x-o.tor[0],z-o.tor[1])<r+2)return false;if(o.lager&&hyp(x-o.lager[0],z-o.lager[1])<r+HOF+1.2)return false;if(o.turm&&hyp(x-o.turm[0],z-o.turm[1])<r+6)return false;for(const f of o.fels)if(hyp(x-f[0],z-f[1])<r+4)return false;for(const b of s.inseln[i].b)if(b!==ohne&&hyp(x-b.x,z-b.z)<r+BAU[b.k].r+(B.schmuck||BAU[b.k].schmuck?.8:GASSE))return false;
 const u=tief(i,x,z);return B.nah==='meer'?u>1.2&&u<4.6:u>r+.4}
// Richtung zum offenen Wasser und der Fangplatz davor
function meerwaerts(i,x,z){let a=0,bv=-99;for(let k=0;k<24;k++){const w=k*Math.PI/12,v=Math.min(ufer(i,x+Math.sin(w)*7,z+Math.cos(w)*7),6)+Math.min(ufer(i,x+Math.sin(w)*14,z+Math.cos(w)*14),14)+Math.cos(w)*.6;if(v>bv){bv=v;a=w}}return a}
function fang(i,x,z){const r=meerwaerts(i,x,z);let best=null;for(const w of[15,12,9])for(let k=0;k<13&&!best;k++){const a=r+(k+1>>1)*(k&1?1:-1)*.26,X=x+Math.sin(a)*w,Y=z+Math.cos(a)*w;let frei=true;for(let q=.45;q<=1.15;q+=.1)if(ufer(i,x+(X-x)*q,z+(Y-z)*q)<1.6)frei=false;if(frei)best=[X,Y]}return{r,ort:best||[x+Math.sin(r)*9,z+Math.cos(r)*9]}}
// 1 bis 3: wie gut der Platz ist. Beim Schmuck: wie viele Häuser sich freuen
function guete(s,i,k,x,z,ohne){const B=BAU[k],o=O[i];if(B.schmuck)return s.inseln[i].b.filter(b=>b.k==='haus'&&hyp(b.x-x,b.z-z)<NETT).length;if(!B.gibt)return 0;if(B.nah==='meer')return 3;
 let n;if(B.nah==='wald')n=o.baum.filter(t=>hyp(t.x-x,t.z-z)<14&&hyp(t.x-x,t.z-z)>B.r+LUFT&&steht(s,i,t)).length;else if(B.nah==='feld')n=ohne&&ohne.f&&ohne.x===x&&ohne.z===z?ohne.f.length:felder(s,i,k,x,z,ohne).length;else{const l=hyp(x-o.tor[0],z-o.tor[1]);return l<24?3:l<44?2:1}return n>=B.st[1]?3:n>=B.st[0]?2:n>2?1:0}
// Nächster freier Punkt an der Fingerspitze: rutscht neben Häuser und an den Strand
function rast(s,i,k,x,z,ohne){const weit=BAU[k].nah==='meer'?14:6.5;for(let r=0;r<=weit;r+=.65){const n=r?Math.max(8,Math.round(r*5)):1;for(let j=0;j<n;j++){const a=j/n*Math.PI*2,X=Math.round((x+Math.sin(a)*r)*4)/4,Y=Math.round((z+Math.cos(a)*r)*4)/4;if(darf(s,i,k,X,Y,ohne)){const g=guete(s,i,k,X,Y,ohne);if(BAU[k].gibt&&!g)return null;return{x:X,z:Y,g}}}}return null}
// Ein guter Vorschlag für alle, die nur tippen
function vorschlag(s,i,k,ohne){const o=O[i],l=[];const B=BAU[k],luft=2.4;for(let x=-o.W*5;x<=o.W*5;x+=2.5)for(let z=-o.H*5;z<=o.H*5;z+=2.5){if(!darf(s,i,k,x,z,ohne)||s.inseln[i].b.some(b=>b!==ohne&&hyp(b.x-x,b.z-z)<BAU[b.k].r+B.r+luft))continue;let v=hyp(x-o.tor[0],z-o.tor[1]);if(B.schmuck)v=-guete(s,i,k,x,z)*30+v*.2;else{if(D(s,i).feld[zelle(o,x,z)])v+=60;if(k!=='holz'&&o.baum.some(t=>hyp(t.x-x,t.z-z)<4.5))v+=40;if(k==='haus')v+=Math.abs(v-24)*.6}l.push([v,x,z])}
 l.sort((a,b)=>a[0]-b[0]);let best=null;for(let n=0;n<l.length&&n<220;n+=n<30?1:4){const g=guete(s,i,k,l[n][1],l[n][2],ohne);if(BAU[k].gibt&&!g)continue;if(!best||g>best.g)best={x:l[n][1],z:l[n][2],g};if(!B.gibt||g===3)break}return best}
const kaufeLand=(s,n)=>{const L=LAND[n];if(s.turm<L.t||s.land&&s.land[n]||!hat(s,L.kost))return false;zahl(s,L.kost);s.land=s.land||[0,0];s.land[n]=1;return true};
const hat=(s,k)=>s.holz>=k[0]&&s.gold>=k[1],zahl=(s,k)=>{s.holz-=k[0];s.gold-=k[1]};
const stelle=(i,b)=>{if(b.k==='fischer'){const f=fang(i,b.x,b.z);b.r=f.r;b.fang=f.ort}};
function setze(s,i,k,x,z){if(!hat(s,BAU[k].kost)||!darf(s,i,k,x,z)||BAU[k].gibt&&!guete(s,i,k,x,z))return null;zahl(s,BAU[k].kost);const b={id:s.nr++,k,x,z,ph:'bau',p:0,flott:0};if(k==='haus')Object.assign(b,{st:1,froh:0,satt:{},nett:0});stelle(i,b);s.inseln[i].b.push(b);ordne(s,i);return b}
// Alte Spielstände: Was heute im Weg des Lagerhauses stünde, zieht an einen guten Platz daneben
function pruefe(s){s.inseln.forEach((I,i)=>{const o=O[i];for(const b of I.b){const r=BAU[b.k].r;if(!(b.k==='fischer'&&tief(i,b.x,b.z)>5.2||o.lager&&hyp(b.x-o.lager[0],b.z-o.lager[1])<r+HOF||hyp(b.x-o.tor[0],b.z-o.tor[1])<r+1))continue;const p=vorschlag(s,i,b.k,b);if(!p)continue;b.x=p.x;b.z=p.z;if(b.f)b.f=null;stelle(i,b);ordne(s,i)}});return s}
function versetze(s,i,b,x,z){if(!darf(s,i,b.k,x,z,b))return false;b.x=x;b.z=z;b.ph='bau';b.p=0;b.last=null;b.fehlt=null;if(b.f)b.f=null;b.d=0;b.tr=null;stelle(i,b);ordne(s,i);return true}
// ---------- Häuser wachsen, sobald sie zufrieden sind UND der Leuchtturm weit genug ist ----------
const bereit=(s,b)=>b.k==='haus'&&b.ph!=='bau'&&b.st<4&&b.froh>=2&&s.turm>=b.st;
function steige(s,b){if(!bereit(s,b)||!hat(s,STUFE[b.st].auf))return false;zahl(s,STUFE[b.st].auf);b.st++;b.froh=0;b.satt={};b.ph='heim';b.p=0;b.last=null;return true}
const haeuserAb=(s,n)=>s.inseln[0].b.filter(b=>b.k==='haus'&&b.st>=n&&b.ph!=='bau').length;
const leute=s=>s.inseln[0].b.reduce((a,b)=>a+(b.k==='haus'&&b.ph!=='bau'?STUFE[b.st].kopf:0),0),hoechste=s=>s.inseln[0].b.reduce((a,b)=>Math.max(a,b.st||0),0);
const turmBereit=s=>s.turm<4&&leute(s)>=TURM[s.turm+1].leute,baueTurm=s=>{if(!turmBereit(s)||!hat(s,TURM[s.turm+1].kost))return false;zahl(s,TURM[s.turm+1].kost);s.turm++;return true};
const reise=(s,i)=>{if(s.inseln[i].da||s.reise.includes(i)||!hat(s,REISE))return false;zahl(s,REISE);s.reise.push(i);return true};
const kaufeSchiff=s=>{if(s.schiffe.length>=4||!hat(s,SCHIFF))return false;zahl(s,SCHIFF);s.schiffe.push({ph:'hafen',i:0,p:0,l:0});return true};
// ---------- Durchblick: für wie viele Häuser reicht eine Ware, und an welchem Glied der Kette klemmt es ----------
const alle=(s,k)=>s.inseln.flatMap(I=>I.b.filter(b=>b.k===k)),ertrag=(s,b)=>{const B=BAU[b.k];return Math.min(B.menge*flink(s,B)*(B.nah?GUT[b.q]:1)/B.dauer,B.menge*TRAG/(2*b.weg/trab(s)+1.2))},haeuser=(s,k)=>Math.floor(alle(s,k).reduce((a,b)=>a+ertrag(s,b),0)*TAKT+.25);
const bedarf=(s,w)=>alle(s,'haus').filter(b=>STUFE[b.st].will.includes(w)).length;
function kette(s,w){if(w==='haus')return['haus',...(s.turm?['beet','linde','brunnen']:[])].map(k=>({k,i:0,n:alle(s,k).length}));if(w==='holz')return[{k:w,i:0,n:alle(s,w).length}];const l=[],ende=MACHT[w],B=BAU[ende],roh=B.nimmt||w,k=MACHT[roh],i=INSELN.findIndex(q=>q.bau.includes(k)),bau=(k,i)=>({k,i,n:alle(s,k).length,r:haeuser(s,k)});
 if(i&&!s.inseln[i].da)l.push({k,i,reise:s.reise.includes(i)||s.schiffe.some(c=>c.neu===i)?2:1,n:0,r:0});else l.push(bau(k,i));
 if(i&&s.inseln[i].da){const m=[1,2].filter(q=>s.inseln[q].da).length,n=s.schiffe.length;l.push({k:'schiff',i,n,r:Math.floor(n*ladung(s)/(2*FAHRT+4.5)*TAKT/m+.25)})}if(B.nimmt)l.push(bau(ende,0));return l}
const reicht=(s,w)=>Math.min(...kette(s,w).map(g=>g.r));
const engpass=(s,w)=>{if(w==='haus')return kette(s,w)[0];const l=kette(s,w),n=bedarf(s,w);return l.find(g=>g.r!=null&&g.r<n)||(l[0].r==null?l[0]:null)};
// Baumenü: je Thema (Haus, Holz oder eine Ware) die ganze Kette, vom Rohstoff bis zum fertigen Stück
const kacheln=(s,w)=>kette(s,w).map(g=>g.k==='schiff'?{k:g.k,i:0,n:s.schiffe.length,voll:s.schiffe.length>=4}:{k:g.k,i:g.i,n:g.n,reise:g.reise||0});
// Zu welchem Thema ein Gebäude gehört
const wofuer=k=>k==='haus'||BAU[k].schmuck?'haus':['holz','fisch','brot','stoff','wein'].find(w=>MACHT[w]===k||BAU[MACHT[w]].nimmt===BAU[k].gibt);
// Was als Nächstes hilft: w der Grund (haus, holz oder eine Ware), k das Gebäude dafür
const mangel=s=>themen(s).slice(2).find(w=>reicht(s,w)<bedarf(s,w))||null;
function soll(s){const A=auftrag(s),w=A&&A.w||mangel(s)||dran(s),g=w==='haus'||w==='holz'?null:engpass(s,w)||kette(s,w)[0];return{w,k:g?g.k:w}}
const themen=s=>['haus','holz','fisch',...(s.turm>0?['brot']:[]),...(s.turm>1?['stoff','wein']:[])];
function dran(s){const n=k=>alle(s,k).length;if(!n('holz'))return'holz';if(n('haus')<2)return'haus';for(const w of themen(s).slice(2))if(reicht(s,w)<bedarf(s,w))return w;if(n('holz')<Math.min(6,1+Math.floor(n('haus')/4)))return'holz';return'haus'}
// ---------- Aufträge: was zu tun ist | wofür, dazu ein Bild. zahl liefert [erreicht, gebraucht], w das passende Thema im Pult ----------
const n=(s,k)=>alle(s,k).filter(b=>b.ph!=='bau').length,L=k=>({turm:k,zahl:s=>[Math.min(leute(s),TURM[k].leute),TURM[k].leute]});
const AUF=[
 {id:'holz',t:'Bau einen Holzfäller|Holz brauchst du für alles',bild:'b_holz',zahl:s=>[n(s,'holz'),1],w:'holz',lohn:[4,0]},
 {id:'haus',t:'Bau zwei Hütten|Am Kai warten Familien',bild:'b_haus1',zahl:s=>[n(s,'haus'),2],w:'haus',lohn:[4,10]},
 {id:'fisch',t:'Bau einen Fischer|Alle haben Hunger',bild:'b_fischer',zahl:s=>[n(s,'fischer'),1],w:'fisch',lohn:[4,15]},
 {id:'l1',...L(1),t:'Hol 10 Leute her|Für das Fundament',bild:'leute',lohn:[4,10]},
 {id:'t1',turm:1,t:'Bau das Fundament|Genug Helfer sind da',bild:'b_turm1',zahl:s=>[s.turm,1],lohn:[6,20]},
 {id:'h2',t:'Bau eine Hütte aus|Mehr Platz für Leute',bild:'b_haus2',zahl:s=>[haeuserAb(s,2),1],lohn:[4,20]},
 {id:'brot',t:'Kornhof und Mühle|Alle wollen Brot',bild:'brot',zahl:s=>[Math.min(1,n(s,'korn'))+Math.min(1,n(s,'baecker')),2],w:'brot',lohn:[6,25]},
 {id:'l2',...L(2),t:'Hol 30 Leute her|Für die Mauern',bild:'leute',lohn:[6,20]},
 {id:'t2',turm:2,t:'Bau die Mauern|Genug Helfer sind da',bild:'b_turm2',zahl:s=>[s.turm,2],lohn:[8,40]},
 {id:'h3',t:'Bau ein Haus groß aus|Kaufleute wollen her',bild:'b_haus3',zahl:s=>[haeuserAb(s,3),1],lohn:[8,30]},
 {id:'stoff',t:'Hol Wolle, webe Stoff|Schafe leben in Übersee',bild:'stoff',zahl:s=>[(s.inseln[1].da?1:0)+Math.min(1,n(s,'schaf'))+Math.min(1,n(s,'weber')),3],w:'stoff',lohn:[8,50]},
 {id:'wein',t:'Hol Wein aus Übersee|Kaufleute mögen ihn',bild:'wein',zahl:s=>[(s.inseln[2].da?1:0)+Math.min(1,n(s,'wein')),2],w:'wein',lohn:[8,50]},
 {id:'l3',...L(3),t:'Hol 80 Leute her|Für die Haube',bild:'leute',lohn:[10,40]},
 {id:'t3',turm:3,t:'Setz die Haube auf|Genug Helfer sind da',bild:'b_turm3',zahl:s=>[s.turm,3],lohn:[10,60]},
 {id:'h4',t:'Bau einen Palast|Der erste auf der Insel',bild:'b_haus4',zahl:s=>[haeuserAb(s,4),1],lohn:[10,60]},
 {id:'l4',...L(4),t:'Hol 180 Leute her|Für das Leuchtfeuer',bild:'leute',lohn:[10,60]},
 {id:'t4',turm:4,t:'Zünde das Licht an|Alle sind da',bild:'b_turm4',zahl:s=>[s.turm,4],lohn:[20,100]}];
const auftrag=s=>AUF[s.a]||null;
// ---------- Ein Schritt ----------
// Was in der letzten Minute ins Lager kam und hinausging, gleitend gemessen
const GUT=[.5,.62,1,1.45],buche=(s,w,n)=>{const f=s.fl[w]||(s.fl[w]=[0,0]);f[n>0?0:1]+=Math.abs(n)},fluss=(s,w)=>{const f=s.fl&&s.fl[w]||[0,0],k=1/(1-Math.exp(-Math.max(8,s.flt||0)/60));return f.map(v=>Math.round(v*k))};
function schritt(s,dt,ev){s.t+=dt;ev=ev||[];if(!s.fl){s.fl={};s.flt=0}s.flt+=dt;{const k=Math.exp(-dt/60);for(const w in s.fl){s.fl[w][0]*=k;s.fl[w][1]*=k}}
 s.inseln.forEach((I,i)=>{if(!I.da)return;D(s,i);for(const b of I.b){const B=BAU[b.k];if(b.flott>0)b.flott-=dt;const d=dt*(b.flott>0?2:1);
  if(b.ph==='bau'){b.p+=dt/1.3;if(b.p>=1){b.p=0;b.ph=b.k==='haus'?'einzug':B.schmuck?'da':B.nimmt?'warte':'arbeit';if(B.schmuck)ordne(s,i);ev.push({e:'steht',i,b})}continue}
  if(B.schmuck)continue;
  if(b.k==='haus'){const S=STUFE[b.st];
   if(b.ph==='einzug'||b.ph==='rueck'){b.p+=d*TEMPO/b.weg;if(b.p>=1){b.p=0;const ein=b.ph==='einzug';b.ph='heim';b.last=null;if(!ein){b.fehlt=S.will.filter(w=>!(b.satt[w]>s.t));if(!b.fehlt.length&&b.st<4&&b.froh<2){b.froh++;if(bereit(s,b))ev.push({e:'bereit',i,b})}}else ev.push({e:'einzug',i,b})}}
   else if(b.ph==='heim'){b.p+=dt/(b.fehlt&&b.fehlt.length?2.5:Math.max(2,TAKT-2*b.weg/TEMPO));if(b.p>=1){b.p=0;b.ph='hin'}}
   else if(b.ph==='hin'){b.p+=d*TEMPO/b.weg;if(b.p>=1){b.p=0;b.ph='rueck';let g=0;b.last=null;for(const w of S.will)if(I.vorrat[w]>=1){b.satt[w]=s.t+46;I.vorrat[w]--;buche(s,w,-1);g+=PREIS[w]*(b.st>1?1+b.st*.12:1)*(1+.2*b.nett);b.last=w}g=Math.round(g*(hab(s,'markt')?1.3:1));if(g){s.gold+=g;buche(s,'gold',g);ev.push({e:'gold',i,b,n:g})}}}
   continue}
  // Der Betrieb arbeitet durch: aus wartet auf den Träger, ein ist gebrachter Rohstoff
  const M=B.menge,R=b.tr||(b.tr={ph:'heim',p:0,l:null,n:0});b.aus=b.aus||0;b.ein=b.ein||0;if(b.ph==='hin'||b.ph==='rueck'){b.ph=B.nimmt?'warte':'arbeit';b.p=0;b.last=null}
  // Auslastung: welchen Teil der letzten halben Minute hier wirklich gearbeitet wurde
  b.lauf=b.lauf==null?1:b.lauf+((b.ph==='arbeit'?1:0)-b.lauf)*dt/25;
  if(b.ph==='arbeit'){b.p+=d*flink(s,B)*(B.nah?GUT[b.q]:1)/B.dauer;if(b.p>=1){b.p=0;b.aus+=M;ev.push({e:'fertig',i,b});if(b.aus>=M*TRAG)b.ph='voll';else if(B.nimmt){if(b.ein>=M)b.ein-=M;else b.ph='warte'}}}
  else if(b.ph==='voll'){if(b.aus<M*TRAG)b.ph=B.nimmt?'warte':'arbeit'}
  else if(b.ein>=M){b.ein-=M;b.ph='arbeit';b.p=0;b.zeit=0;b.fehlt=null}else{b.zeit=(b.zeit||0)+dt;b.fehlt=b.zeit>12&&I.vorrat[B.nimmt]<1&&!(R.l===B.nimmt)?[B.nimmt]:null}
  if(R.ph==='heim'){R.p+=dt/1.2;if(R.p>=1&&(b.aus||B.nimmt&&b.ein<M*2&&I.vorrat[B.nimmt]>=1)){R.p=0;R.ph='hin';R.n=b.aus;R.l=b.aus?B.gibt:null;b.aus=0}}
  else{R.p+=dt*trab(s)/b.weg;if(R.p>=1){R.p=0;if(R.ph==='rueck'){if(R.l)b.ein+=R.n;R.ph='heim';R.l=null;R.n=0}
   else{R.ph='rueck';if(R.l){if(R.l==='holz')s.holz=Math.min(999,s.holz+R.n);else I.vorrat[R.l]=Math.min(MAXLAGER,I.vorrat[R.l]+R.n);if(!i)buche(s,R.l,R.n);ev.push({e:'lager',i,b,w:R.l,n:R.n})}R.l=null;R.n=0;if(B.nimmt&&b.ein<M*2){const n=Math.min(M*TRAG,I.vorrat[B.nimmt]);if(n>0){I.vorrat[B.nimmt]-=n;R.l=B.nimmt;R.n=n;buche(s,B.nimmt,-n)}}}}}}});
 for(const c of s.schiffe){
  if(c.ph==='hafen'){c.p+=dt/1.4;if(c.p<1)continue;if(s.reise.length&&!s.schiffe.some(a=>a!==c&&a.neu===s.reise[0])){c.neu=c.i=s.reise[0];c.ph='hin';c.p=0;ev.push({e:'leinen',c})}
   else{let bi=0,bv=-99;for(const i of[1,2])if(s.inseln[i].da){const v=s.inseln[i].vorrat[INSELN[i].ware]+s.inseln[i].b.length*3-s.schiffe.filter(a=>a!==c&&a.i===i&&(a.ph==='hin'||a.ph==='laden')).length*ladung(s)-s.inseln[0].vorrat[INSELN[i].ware]*.8;if(s.inseln[i].b.length&&v>bv){bv=v;bi=i}}if(bi){c.i=bi;c.ph='hin';c.p=0}}}
  else if(c.ph==='hin'){c.p+=dt/FAHRT;if(c.p>=1){c.p=0;c.ph='laden';if(c.neu){s.inseln[c.neu].da=true;s.reise=s.reise.filter(q=>q!==c.neu);ev.push({e:'land',i:c.neu});c.neu=0}}}
  else if(c.ph==='laden'){c.p+=dt;const V=s.inseln[c.i].vorrat,w=INSELN[c.i].ware,n=Math.min(V[w],ladung(s)-c.l);if(n>0){V[w]-=n;c.l+=n;c.w=w}if(c.l>=ladung(s)||c.p>(c.l?2.2:s.inseln[c.i].b.length?5:3)||s.reise.length&&c.p>1){c.ph='rueck';c.p=0}}
  else if(c.ph==='rueck'){c.p+=dt/FAHRT;if(c.p>=1){c.p=0;c.ph='hafen';if(c.l){const V=s.inseln[0].vorrat;V[c.w]=Math.min(MAXLAGER,V[c.w]+c.l);buche(s,c.w,c.l);ev.push({e:'loeschen',c,w:c.w,n:c.l})}c.l=0}}}
 // Ein Fass treibt in den Hafen, wer es antippt, bekommt etwas davon
 if(!s.gut){s.strand-=dt;if(s.strand<=0){s.gut={art:s.holz<8||s.nr%2?'holz':'gold',p:0};ev.push({e:'treibgut'})}}else{s.gut.p+=dt/26;if(s.gut.p>=1){s.gut=0;s.strand=20}}
 const A=auftrag(s);if(A){const[a,b]=A.zahl(s);if(a>=b){s.a++;s.holz+=A.lohn[0];s.gold+=A.lohn[1];ev.push({e:'erfuellt',a:A})}}
 if(!s.fest&&s.turm>=4){s.fest=1;ev.push({e:'fest'})}return ev}
const fische=s=>{if(!s.gut)return null;const g=s.gut,n=g.art==='holz'?4:18;s[g.art]+=n;s.gut=0;s.strand=24;return{art:g.art,n}};
root.Kern={LAND,WAHL,VORTEIL,hab,offeneWahl,waehle,zuLand,landVon,kaufeLand,Z,G,O,LUFT,tief,INSELN,BAU,STUFE,TURM,AUF,WAREN,MACHT,PREIS,REISE,SCHIFF,NETT,rausch,ufer,zelle,ort,belegt:D,ordne,steht,neu,laenge,darf,guete,felder,wasWo,rast,vorschlag,fang,setze,versetze,pruefe,hat,bereit,steige,turmBereit,baueTurm,leute,hoechste,reise,kaufeSchiff,alle,bedarf,ertrag,fluss,kacheln,wofuer,mangel,soll,MAXLAGER,winkel,kette,reicht,engpass,themen,dran,auftrag,schritt,fische};
})(typeof window==='undefined'?globalThis:window);
