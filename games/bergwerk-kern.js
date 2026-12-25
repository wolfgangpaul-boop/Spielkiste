// Goblin-Bergwerk: Regeln, ohne Bild und Ton. Läuft im Browser (BergKern) und in Node (Rechenspieler).
// Der Finger malt einen Stollen zu einer Erzader. Die Ader bleibt für immer: Dort arbeiten Goblins, ein Träger bringt das Erz nach oben,
// erst oben wird es zu Gold. Das läuft auch ohne Zutun und während man weg ist. Jedes gegrabene Feld kostet Gold, je Schicht immer mehr,
// darum räumt niemand den Berg leer. Tiefer geht es nur in zwei Schritten: Spitzhacke und Bohrer. Unten liegt der Drache, danach ist Schluss mit Tiefe.
(function(root){
'use strict';
const W=9,H=36,schicht=r=>r<9?0:r<20?1:r<31?2:3; // Lehm, Stein, Kristallgestein, Drachenhöhle; zugleich das nötige Werkzeug
// w: Gold je Sekunde und Goblin, p: Preis des zweiten Goblins
const ERZ=[{n:'Kupfer',w:.6,p:10},{n:'Smaragd',w:1.7,p:32},{n:'Amethyst',w:6,p:150},{n:'Rubin',w:20,p:700}];
// Karte: . Fels, o Höhle, k s a r Erzader, T Dynamit, G verschütteter Goblin, # unzerstörbar
const KARTE=['....o....','....o....','.k....k..','.........','.........','..s...G.k','.........','.........','s.T....s.',
'.........','.........','.a....k..','.........','.........','.s...oooa','.........','.........','a.G...T.s',
'.........','.........','.........','.........','.r....a.a','.........','.........','aooo..G.r','.........',
'.........','r.a...T.r','.........','.........','.ooooooo.','ooooooooo','ooooooooo','ooooooooo','#########'];
// Ordnung im Berg: ein gerader Hauptschacht mit der Leiter, davon gehen Stollen nur auf festen Etagen nach links und rechts ab
const SCHACHT=4,ETAGEN=[2,5,8,11,14,17,22,25,28],bahn=i=>i%W===SCHACHT||ETAGEN.includes(i/W|0);
const NACH=[[0,1],[-1,0],[1,0],[0,-1]],PREIS={hacke:[350,14000],lore:[100,1400,16000],schmelze:[180,2600,26000]},FELD=[3,40,900],MAX=8;
const idx=(c,r)=>r*W+c,drin=(c,r)=>c>=0&&c<W&&r>=0&&r<H;
const neu=()=>{const f=[],d={};KARTE.forEach((z,r)=>[...z].forEach((b,c)=>{f.push(b==='o'?1:0);if('ksarTG'.includes(b))d[r*W+c]=b}));
 return{v:3,f,d,minen:[],gold:0,hacke:0,lore:0,schmelze:0,gebaut:[0,0,0,0],zuege:0,tief:1,gesamt:0,zeit:0,ende:0,da:0,vor:{}}};
const kannst=(S,i)=>{const r=i/W|0;return r<H-1&&(S.f[i]||bahn(i)&&schicht(r)<=S.hacke)};
// Drei Adern gleicher Sorte in Betrieb: alle davon doppelt, ab fünf dreifach
const mal=n=>n<3?1:n<5?2:3,sorte=(S,t)=>S.minen.reduce((n,m)=>n+(m.t===t),0);
const faktor=S=>(1+S.schmelze*.5)*(S.ende?3:1);
const feldpreis=(S,q,n)=>S.minen.length?FELD[Math.min(2,q)]*Math.pow(1.055,S.gebaut[q]+n):0; // bis zur ersten Ader gräbt der Trupp umsonst
function sprengung(i){const c=i%W,r=i/W|0,L=[];for(let x=-2;x<3;x++)if(drin(c+x,r))L.push(idx(c+x,r));return L} // Dynamit reißt die Etage auf, nie Decke oder Boden
// Was kostet und bringt dieser Weg? Dynamit sprengt umsonst
function rechne(S,weg){const auf=new Set(),holen=new Set(),E=[],n=[0,0,0,0];let kosten=0;
 const nimm=(i,e)=>{const d=S.d[i];if(!d||holen.has(i))return;holen.add(i);const t='ksar'.indexOf(d);if(t>=0)e.push({i,ader:1,t});else if(d==='G')e.push({i,goblin:1});else{const L=sprengung(i);e.push({i,bumm:L});for(const j of L){if(!S.f[j])auf.add(j);nimm(j,e)}}};
 for(const i of weg){const e=[];if(!S.f[i]&&!auf.has(i)){const q=schicht(i/W|0);kosten+=feldpreis(S,q,n[q]++);auf.add(i)}nimm(i,e);E.push(e)}
 return{kosten:Math.ceil(kosten-1e-6),felder:n,E,auf:[...auf],holen:[...holen]}}
function verbunden(S){const A=new Set([4]),q=[4];while(q.length){const i=q.pop();for(const[x,y]of NACH){const c=i%W+x,r=(i/W|0)+y,j=idx(c,r);if(drin(c,r)&&S.f[j]&&!A.has(j)){A.add(j);q.push(j)}}}return A}
// Kürzester Weg vom Netz zum Feld, höchstens max neue Felder
function hin(S,ziel,max){if(!kannst(S,ziel))return null;const D=new Map(),vor=new Map(),F=[[...verbunden(S)]];for(const i of F[0])D.set(i,0);
 for(let k=0;k<=max;k++){const akt=F[k]||[];for(let q=0;q<akt.length;q++){const i=akt[q];if(D.get(i)!==k)continue;if(i===ziel){const w=[i];let j=i;while(vor.has(j)){j=vor.get(j);w.unshift(j)}return w}
   for(const[x,y]of NACH){const c=i%W+x,r=(i/W|0)+y,j=idx(c,r);if(!drin(c,r)||!kannst(S,j))continue;const n=k+(S.f[j]?0:1);if(D.has(j)&&D.get(j)<=n)continue;D.set(j,n);vor.set(j,i);(F[n]=F[n]||[]).push(j)}}}return null}
// Weg durch offene Stollen
function laufe(f,a,b){if(a===b)return[a];const vor=new Map([[a,-1]]),q=[a];for(let k=0;k<q.length;k++){const i=q[k];for(const[x,y]of NACH){const c=i%W+x,r=(i/W|0)+y,j=idx(c,r);if(!drin(c,r)||vor.has(j)||!f[j]&&j!==b)continue;vor.set(j,i);if(j===b){const w=[j];let p=i;while(p>=0){w.unshift(p);p=vor.get(p)}return w}q.push(j)}}return null}
// Wege der Träger: von jeder Ader durch die Stollen zum Schacht. Neu rechnen, sobald gegraben wurde
function wege(S){for(const m of S.minen){const w=laufe(S.f,m.i,4);if(w)m.w=w}}
const tempo=S=>1.9*(1+S.lore*.5),PACK=9; // Felder je Sekunde; ein Träger schafft höchstens, was in 9 Sekunden abgebaut wird
const abbau=(S,m)=>ERZ[m.t].w*m.l*mal(sorte(S,m.t))*faktor(S);
const runde=(S,m)=>2*(m.w?m.w.length:9)/tempo(S)+.6;
const einkommen=S=>S.minen.reduce((g,m)=>g+abbau(S,m)*Math.min(1,PACK/runde(S,m)),0);
function grab(S,weg){const R=rechne(S,weg);if(!R.auf.length&&!R.holen.length||R.kosten>S.gold)return null;S.gold-=R.kosten;for(let q=0;q<4;q++)S.gebaut[q]+=R.felder[q];for(const i of R.auf)S.f[i]=1;for(const i of weg)S.f[i]=1;
 let frei=0;for(const i of R.holen){const t='ksar'.indexOf(S.d[i]);if(t>=0)S.minen.push({i,t,l:1,p:0,x:0,last:0,froh:0});if(S.d[i]==='G')frei++;delete S.d[i]}
 while(frei-->0){const m=S.minen.filter(m=>m.l<MAX).sort((a,b)=>ERZ[b.t].w-ERZ[a.t].w)[0];if(m)m.l++}
 S.zuege++;wege(S);for(const i of verbunden(S))S.tief=Math.max(S.tief,i/W|0);R.drache=!S.ende&&S.tief>=31;if(R.drache)S.ende=1;return R}
// Eine Zeitspanne Betrieb. x läuft 0 (Ader) bis 1 (oben) mit Last und bis 2 leer zurück. zu: Adern, die im Bild noch nicht erreicht sind
function betrieb(S,dt,zu){const A=[];S.zeit+=dt;for(const m of S.minen){if(zu&&zu.has(m.i))continue;m.froh=Math.max(0,m.froh-dt);const a=abbau(S,m)*(m.froh>0?2:1);m.p=Math.min(a*PACK*1.5,m.p+a*dt);const v=tempo(S)/(m.w?m.w.length:9);
  if(m.x===0){if(m.p>=a*1.2){m.last=Math.min(m.p,a*PACK);m.p-=m.last;m.x=1e-6}}else{const alt=m.x;m.x+=v*dt;if(alt<1&&m.x>=1){S.gold+=m.last;S.gesamt+=m.last;A.push({m,g:m.last});m.last=0}if(m.x>=2)m.x=0}}return A}
const gprei=m=>Math.round(ERZ[m.t].p*Math.pow(1.9,m.l-1)),goblinpreis=m=>m.l>=MAX?null:gprei(m);
function stelleEin(S,m){const p=goblinpreis(m);if(p==null||S.gold<p)return false;S.gold-=p;m.l++;return true}
// Vorarbeiter: Ist eine Etage ganz erschlossen, stellt er dort selbst Goblins ein, sobald sie im Vergleich zum Verdienst billig sind
const VOR=[90,2500,40000],adern=(S,e)=>S.minen.filter(m=>(m.i/W|0)===e),fehlt=(S,e)=>{let n=0;for(let c=0;c<W;c++)if('ksar'.includes(S.d[e*W+c]||'-'))n++;return n};
const vorpreis=(S,e)=>S.vor[e]||fehlt(S,e)||!adern(S,e).length?null:VOR[Math.min(2,schicht(e))];
function stelleVor(S,e){const p=vorpreis(S,e);if(p==null||S.gold<p)return false;S.gold-=p;S.vor[e]=1;return true}
function vorarbeit(S){const g=einkommen(S),A=[];for(const e of ETAGEN){if(!S.vor[e])continue;const m=adern(S,e).filter(m=>m.l<MAX).sort((a,b)=>gprei(a)/ERZ[a.t].w-gprei(b)/ERZ[b.t].w)[0];if(m&&gprei(m)<=g*8&&gprei(m)<=S.gold*.5&&stelleEin(S,m))A.push(m)}return A}
const leute=S=>{const q={graben:4+S.hacke,hacken:S.minen.reduce((n,m)=>n+m.l,0),tragen:S.minen.length,wachen:Object.keys(S.vor).length};q.alle=q.graben+q.hacken+q.tragen+q.wachen;return q};
// Was brächte die nächste Stufe? Verdienst danach
const danach=(S,w)=>einkommen({...S,[w]:S[w]+1});
const preis=(S,w)=>PREIS[w][S[w]];
function kaufe(S,w){const p=preis(S,w);if(p==null||S.gold<p)return false;S.gold-=p;S[w]++;return true}
const fund=S=>Math.max(4,Math.round(einkommen(S)*10));
// Während man weg war: ein Viertel des Betriebs, bis das Lager voll ist (vier Minuten Einkommen). So bleibt der nächste Schritt ein Schritt
const weg=(S,sek)=>sek<60?0:Math.floor(einkommen(S)*Math.min(sek*.25,240));
// Spielstand der zweiten Fassung (kreuz und quer) mitnehmen: gleiche Adern, gleiche Goblins, neue Ordnung
function umzug(a){const S=neu();for(const k of['hacke','lore','schmelze'])S[k]=a[k]||0;let g=a.gold||0;const L=[...a.minen].sort((x,y)=>x.i-y.i),l=[];S.gold=1e15;
 for(const m of L){const w=Object.keys(S.d).filter(i=>S.d[i]==='ksar'[m.t]).map(i=>hin(S,+i,60)).filter(Boolean).sort((x,y)=>x.length-y.length)[0];if(w){grab(S,w);l.push([w[w.length-1],m.l])}else{const n=S.minen.find(q=>q.t===m.t&&!l.some(e=>e[0]===q.i));if(n)l.push([n.i,m.l]);else g+=ERZ[m.t].p*3}}
 if(a.ende){const w=hin(S,31*W+SCHACHT,60);if(w)grab(S,w)}for(const[i,n]of l){const m=S.minen.find(m=>m.i===i);if(m)m.l=Math.max(m.l,n)}
 for(const k of['zuege','gesamt','zeit','da'])S[k]=a[k]||0;S.ende=a.ende||0;S.gold=g;return S}
const K={VOR,adern,fehlt,vorpreis,stelleVor,vorarbeit,leute,danach,SCHACHT,ETAGEN,bahn,umzug,W,H,ERZ,PREIS,MAX,NACH,schicht,neu,idx,drin,kannst,mal,sorte,faktor,sprengung,rechne,verbunden,hin,laufe,wege,tempo,abbau,einkommen,grab,betrieb,goblinpreis,stelleEin,preis,kaufe,fund,weg};
if(typeof module!=='undefined')module.exports=K;else root.BergKern=K;
})(typeof window!=='undefined'?window:globalThis);
