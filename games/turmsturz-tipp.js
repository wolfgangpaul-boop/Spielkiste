// Sucht im Hintergrund den besten nächsten Wurf: spielt die bisherigen Würfe nach und probiert dann ein Raster aus.
importScripts('../lib/rapier.min.js','turmsturz-kern.js?v=6','turmsturz-daten.js?v=6');
const K=self.TurmsturzKern,bereit=RAPIER.init();
// Vorschau eines Wurfs, der gerade fliegt: Räumt er alle Fahnen ab? Dann zeigt das Spiel ihn in Zeitlupe
function vorschau({id,L,w}){const s=new K.Sim(L);let b=0;w.forEach(([x,h,a,n],i)=>{s.schuss(x,h,a);const z=i<w.length-1?n:330;for(let k=0;k<z;k++){s.schritt();if(i===w.length-1&&!s.offen){b=k+1;break}}});s.frei();postMessage({id,vor:1,krit:b})}
onmessage=async e=>{await bereit;if(e.data.vor)return vorschau(e.data);const{id,L,w,art,ms}=e.data,t0=performance.now();let best=null;
 const X=Math.max(.8,L.bx-.4),R=[];for(let i=0;i<7;i++)for(let j=0;j<6;j++)R.push([(i-3)/3*X,.6+(L.top-.9)*j/5]);R.sort((a,b)=>Math.abs(a[0])+Math.abs(a[1]-L.top*.45)*.6-Math.abs(b[0])-Math.abs(b[1]-L.top*.45)*.6);
 for(const[x,h]of R){if(performance.now()-t0>ms&&best)break;const s=new K.Sim(L);for(const[a,b,c,n]of w){s.schuss(a,b,c);for(let i=0;i<n;i++)s.schritt()}
  s.schuss(x,h,art);for(let i=0;i<300;i++){s.schritt();if(i>70&&s.still>15&&!s.fliegt())break}const o=s.offen*10+s.hoch();s.frei();if(!best||o<best.o-.02)best={x,h,o};if(o<10)break}
 postMessage({id,best})};
