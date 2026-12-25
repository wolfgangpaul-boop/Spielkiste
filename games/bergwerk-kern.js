// Goblin-Bergwerk: Regeln, ohne Bild und Ton. Läuft im Browser (BergKern) und in Node (Rechenspieler).
// Der Finger malt einen Stollen durchs Gestein. Neues Gestein kostet Puste, offene Stollen sind umsonst, und jeder Stollen bleibt.
// Ab drei gleichen Erzen in einem Zug zählt jedes davon mehrfach. Härtere Schichten brauchen besseres Werkzeug.
(function(root){
'use strict';
const W=9,H=36,FELS=0,OFFEN=1;
// Schichten: Lehm, Stein, Kristallgestein, Drachenhöhle. Die Nummer ist auch das Werkzeug, das man mindestens braucht
const SCHICHT=[0,9,20,31],schicht=r=>r<9?0:r<20?1:r<31?2:3;
const ERZ=[{n:'Kupfer',w:4},{n:'Smaragd',w:7},{n:'Amethyst',w:12},{n:'Rubin',w:20}];
// Karte: . Fels, o Höhle (offen, aber noch nicht erreicht), k s a r Erze, T Dynamit, G verschütteter Goblin, A Goldader, # unzerstörbar
const KARTE=[
'....o....',
'....o....',
'.k.....s.',
'..k.kk.s.',
'.s...k..T',
'.sG.....k',
'.k.T..s.k',
'k..k.ss.A',
'k.s..k...',
// Stein
'.s..k..a.',
's.a..T..s',
'...s.a.s.',
'A.a...G..',
'..oooo.s.',
'.oooooo.a',
's..ooo.a.',
'.a...s..T',
'..s.a..s.',
'.T..a.s..',
's..a..s.a',
// Kristallgestein
'..a..r..s',
'.r..a..r.',
'a..T..r..',
'..r..a..G',
'.a..ooo.r',
'r..ooooo.',
'.a.ooooo.',
'r.r.oo.a.',
'A..a..r.T',
'.r..T.a.r',
'..a..r..a',
'.ooooooo.',
'ooooooooo',
'ooooooooo',
'ooooooooo',
'#########'];
const NACH=[[0,1],[-1,0],[1,0],[0,-1]];
const PREIS={hacke:[110,620],goblin:[35,110,260,480,800],schmelze:[70,320,850]};
const neu=()=>{const f=[],d={};KARTE.forEach((z,r)=>[...z].forEach((b,c)=>{const i=r*W+c;f.push(b==='o'?1:0);if(b!=='.'&&b!=='o'&&b!=='#')d[i]=b}));
 return{v:1,f,d,an:[4,4+W],gold:0,hacke:0,goblin:0,schmelze:0,gerettet:0,adern:[],zuege:0,tief:1,gesamt:0,zeit:0,ende:0}};
const idx=(c,r)=>r*W+c,drin=(c,r)=>c>=0&&c<W&&r>=0&&r<H;
const koepfe=S=>3+S.goblin+S.gerettet,puste=S=>6+S.goblin+S.gerettet;
const kannst=(S,i)=>{const r=i/W|0;return r<H-1&&(S.f[i]||schicht(r)<=S.hacke)};
const haerte=i=>schicht(i/W|0)>1?2:1; // Kristallgestein kostet doppelt Puste
const mal=n=>n<3?1:n<5?2:n<7?3:4; // ab drei gleichen doppelt, ab fünf dreifach, ab sieben vierfach
const faktor=S=>1+S.schmelze*.3;
function sprengung(i){const c=i%W,r=i/W|0,L=[];for(let y=-1;y<2;y++)for(let x=-1;x<2;x++)if(drin(c+x,r+y)&&r+y<H-1&&r+y>0)L.push(idx(c+x,r+y));return L}
// Was brächte dieser Weg? Liefert die Ereignisse je Feld, die Summen und die verbrauchte Puste
function rechne(S,weg){const auf=new Set(),holen=new Set(),n=[0,0,0,0],E=[];let kosten=0;
 const nimm=(i,e)=>{const d=S.d[i];if(!d||holen.has(i))return;holen.add(i);const t='ksar'.indexOf(d);if(t>=0){n[t]++;e.push({i,erz:t,n:n[t]})}else if(d==='G')e.push({i,goblin:1});else if(d==='A')e.push({i,ader:1});else if(d==='T'){const L=sprengung(i);e.push({i,bumm:L});for(const j of L){if(!S.f[j])auf.add(j);nimm(j,e)}}};
 for(const i of weg){const e=[];if(!S.f[i]&&!auf.has(i)){kosten+=haerte(i);auf.add(i)}nimm(i,e);E.push(e)}
 let gold=0;n.forEach((k,t)=>gold+=k*ERZ[t].w*mal(k));gold+=auf.size;return{kosten,n,E,auf:[...auf],holen:[...holen],gold:Math.round(gold*faktor(S))}}
// Alles Offene, das mit dem Eingang verbunden ist
function verbunden(S){const A=new Set([4]),q=[4];while(q.length){const i=q.pop();for(const[x,y]of NACH){const c=i%W+x,r=(i/W|0)+y,j=idx(c,r);if(drin(c,r)&&S.f[j]&&!A.has(j)){A.add(j);q.push(j)}}}return A}
// Kürzester Weg vom Netz zum Feld: offen kostet nichts, Fels eins. Für Finger, die mitten ins Gestein tippen
function hin(S,ziel,max){if(!kannst(S,ziel))return null;const D=new Map(),vor=new Map(),F=[[...verbunden(S)]];for(const i of F[0])D.set(i,0);
 for(let k=0;k<=max;k++){const akt=F[k]||[];for(let q=0;q<akt.length;q++){const i=akt[q];if(D.get(i)!==k)continue;if(i===ziel){const w=[i];let j=i;while(vor.has(j)){j=vor.get(j);w.unshift(j)}return w}
   for(const[x,y]of NACH){const c=i%W+x,r=(i/W|0)+y,j=idx(c,r);if(!drin(c,r)||!kannst(S,j))continue;const n=k+(S.f[j]?0:haerte(j));if(D.has(j)&&D.get(j)<=n)continue;D.set(j,n);vor.set(j,i);(F[n]=F[n]||[]).push(j)}}}return null}
// Weg durch offene Stollen
function laufe(f,a,b){if(a===b)return[a];const vor=new Map([[a,-1]]),q=[a];for(let k=0;k<q.length;k++){const i=q[k];for(const[x,y]of NACH){const c=i%W+x,r=(i/W|0)+y,j=idx(c,r);if(!drin(c,r)||vor.has(j)||!f[j]&&j!==b)continue;vor.set(j,i);if(j===b){const w=[j];let p=i;while(p>=0){w.unshift(p);p=vor.get(p)}return w}q.push(j)}}return null}
// Funkelt in den erreichbaren Schichten zu wenig, taucht neues Erz im Gestein auf. So geht das Gold nie ganz aus
function nachschub(S,zufall){const R=zufall||Math.random,neu=[];let da=0;for(const i in S.d)if('ksar'.includes(S.d[i])&&schicht(i/W|0)<=S.hacke)da++;const z=[14,18,20,20][S.hacke];if(da>=z)return neu;
 const netz=verbunden(S),frei=[];for(let i=W;i<(H-1)*W;i++){if(S.f[i]||S.d[i]||schicht(i/W|0)>S.hacke)continue;let nah=9;for(const j of netz){const a=Math.abs(i%W-j%W)+Math.abs((i/W|0)-(j/W|0));if(a<nah)nah=a}if(nah<6)frei.push(i)}
 let t=-1;for(let k=0;k<3&&frei.length&&da+k<z;k++){const i=frei.splice(R()*frei.length|0,1)[0];t=t<0?Math.min(3,schicht(i/W|0)+(R()<.5?0:1)):t;S.d[i]='ksar'[t];neu.push(i)}return neu}
function grab(S,weg){const R=rechne(S,weg);if(!R.kosten&&!R.holen.length||R.kosten>puste(S))return null;for(const i of R.auf)S.f[i]=1;for(const i of weg)S.f[i]=1;for(const i of R.holen){if(S.d[i]==='G')S.gerettet++;if(S.d[i]==='A')S.adern.push(i);delete S.d[i]}
 S.gold+=R.gold;S.gesamt+=R.gold;S.zuege++;for(const i of verbunden(S))S.tief=Math.max(S.tief,(i/W|0));R.drache=!S.ende&&S.tief>=31;if(R.drache)S.ende=1;return R}
// Sackgasse verhindern: Ist das erreichbare Gestein fast ganz abgebaut, kostet das nächste Werkzeug höchstens, was da ist
function leer(S){let n=0;for(let i=W;i<(H-1)*W;i++)if(!S.f[i]&&schicht(i/W|0)<=S.hacke)n++;return n<8}
const preis=(S,w)=>{const p=PREIS[w][S[w]];return w==='hacke'&&p!=null&&S.gold<p&&leer(S)?S.gold:p};
function kaufe(S,w){const p=preis(S,w);if(p==null||S.gold<p)return false;S.gold-=p;S[w]++;return true}
const adergold=i=>[1,3,6][schicht(i/W|0)];
const K={W,H,ERZ,PREIS,SCHICHT,schicht,neu,idx,drin,koepfe,puste,kannst,mal,faktor,sprengung,rechne,nachschub,verbunden,hin,laufe,grab,preis,kaufe,adergold,NACH};
if(typeof module!=='undefined')module.exports=K;else root.BergKern=K;
})(typeof window!=='undefined'?window:globalThis);
