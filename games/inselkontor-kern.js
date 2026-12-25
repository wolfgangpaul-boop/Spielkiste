// Inselkontor, Rechenkern: Inseln, Gebäude, Waren, Schiffe. Ohne Bild und Ton, läuft auch in Node (Prüfspieler).
// Alles, was unterwegs ist, trägt wirklich jemand: Arbeiter und Bewohner laufen auf den Wegen zum Kontor und zurück.
(function(root){
'use strict';
const Z=10,TEMPO=15,MAXLAGER=60,ZIEL=100;
// ~ Fischschwarm, . Wasser, s Strand, g Wiese, w Wald, r Fels, K Kontor
// Wenige, große Felder: Am Handy in Safari bleiben nur etwa 390 x 660 Punkte, ein Feld muss trotzdem unter den Finger passen
const INSELN=[
 {n:'Heimat',x:0,z:0,bau:['haus','holz','fischer','korn','baecker','weber'],karte:[
  '.wwr.',
  'wwwg~',
  'sgggs',
  '~gggs',
  'sgggg',
  'ggggs',
  '.KKg.']},
 {n:'Schafinsel',x:-32,z:-92,bau:['schaf'],ware:'wolle',karte:[
  '.grs.',
  'ggggs',
  'sgwgg',
  '.gggs',
  '.KKs.']},
 {n:'Weininsel',x:36,z:-108,bau:['wein'],ware:'wein',karte:[
  '.srg.',
  'sgggg',
  'ggwgs',
  '.gggs',
  '.KKs.']}];
// kost [Holz, Münzen]. nah: was nebenan den Ertrag bringt. feld: nimmt sich freie Wiesen als Feld
const BAU={
 haus:{n:'Haus',kost:[3,10]},
 holz:{n:'Holzfäller',kost:[2,10],gibt:'holz',menge:2,dauer:4.2,nah:'wald',st:[2,3]},
 fischer:{n:'Fischer',kost:[3,15],gibt:'fisch',menge:2,dauer:4.4,nah:'meer',st:[2,4],ufer:1},
 korn:{n:'Kornhof',kost:[4,20],gibt:'korn',menge:2,dauer:4.6,nah:'feld',st:[1,2],feld:2},
 baecker:{n:'Mühle',kost:[5,30],nimmt:'korn',gibt:'brot',menge:2,dauer:3.6},
 weber:{n:'Weberei',kost:[7,60],nimmt:'wolle',gibt:'stoff',menge:2,dauer:3.6},
 schaf:{n:'Schafhof',kost:[4,30],gibt:'wolle',menge:2,dauer:4.6,nah:'feld',st:[1,2],feld:2},
 wein:{n:'Weingut',kost:[4,30],gibt:'wein',menge:2,dauer:5,nah:'feld',st:[1,2],feld:2}};
const STUFE=[null,{kopf:2,will:['fisch'],auf:[4,25]},{kopf:5,will:['fisch','brot'],auf:[8,60]},{kopf:12,will:['fisch','brot','stoff','wein'],auf:[14,200]},{kopf:25,will:['fisch','brot','stoff','wein']}];
const PREIS={fisch:8,brot:9,stoff:10,wein:12},WAREN=['fisch','korn','brot','wolle','stoff','wein'],REISE=[10,50],SCHIFF=[12,110],LADUNG=8,FAHRT=7,TAKT=14;
const MACHT={};for(const k in BAU)if(BAU[k].gibt)MACHT[BAU[k].gibt]=k;
const leer=()=>Object.fromEntries(WAREN.map(w=>[w,0]));
const neu=()=>({v:2,t:0,holz:14,gold:90,nr:1,inseln:INSELN.map((_,i)=>({da:i===0,vorrat:leer(),b:[]})),schiffe:[{ph:'hafen',i:0,p:0,l:0}],reise:[],strand:14,gut:0,fest:0,ruf:{}});
const feld=(i,x,y)=>{const r=INSELN[i].karte[y];return r&&r[x]||'.'},land=(i,x,y)=>!'.~'.includes(feld(i,x,y));
const um=(x,y)=>[[x-1,y-1],[x,y-1],[x+1,y-1],[x-1,y],[x+1,y],[x-1,y+1],[x,y+1],[x+1,y+1]];
const hier=(s,i,x,y,ohne)=>s.inseln[i].b.find(b=>b!==ohne&&b.x===x&&b.y===y),besitzer=(s,i,x,y,ohne)=>s.inseln[i].b.find(b=>b!==ohne&&b.f&&b.f.some(q=>q[0]===x&&q[1]===y));
// ---------- Wege: auf den Linien zwischen den Feldern, alle führen zum Kontor. Gemeinsame Strecken werden dadurch von allein zu Straßen ----------
const WEG=INSELN.map((I,i)=>{const H=I.karte.length,W=I.karte[0].length;let ky=0,kx=0;I.karte.forEach((r,y)=>{const q=r.indexOf('K');if(q>=0){ky=y;kx=q}});
 const key=(x,y)=>x+','+y,tor=[kx+1,ky],von={[key(...tor)]:null},tiefe={[key(...tor)]:0},q=[tor];
 while(q.length){const[x,y]=q.shift();for(const[dx,dy]of[[0,-1],[-1,0],[1,0],[0,1]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>W||Y>H||key(X,Y)in von)continue;
  const a=dx?[Math.min(x,X),y-1]:[x-1,Math.min(y,Y)],b=dx?[Math.min(x,X),y]:[x,Math.min(y,Y)];if(!land(i,...a)||!land(i,...b))continue;von[key(X,Y)]=[x,y];tiefe[key(X,Y)]=tiefe[key(x,y)]+1;q.push([X,Y])}}
 return{tor,von,tiefe,kx,ky,W,H,key}});
// Punkte vom Haus zum Kontor in Feldmaß
const pfad=(i,x,y)=>{const w=WEG[i];let best=null,bd=99;for(const e of[[x,y+1],[x+1,y+1],[x,y],[x+1,y]]){const d=w.tiefe[w.key(...e)];if(d!=null&&d<bd){bd=d;best=e}}const p=[[x+.5,y+.62]];if(!best)return[...p,[...w.tor]];if(best[1]>y)p.push([x+.5,y+1]);else p.push([best[0],y+.62]);let e=best;while(e){p.push([...e]);e=w.von[w.key(...e)]}return p};
const laenge=p=>{let l=0;for(let k=1;k<p.length;k++)l+=Math.hypot(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1]);return l*Z};
// ---------- Bauplätze ----------
const wiesen=(s,i,x,y,ohne)=>um(x,y).filter(([X,Y])=>feld(i,X,Y)==='g'&&!hier(s,i,X,Y,ohne)&&!besitzer(s,i,X,Y,ohne)).sort((a,b)=>Math.abs(a[0]-x)+Math.abs(a[1]-y)-Math.abs(b[0]-x)-Math.abs(b[1]-y));
const darf=(s,i,k,x,y,ohne)=>{const f=feld(i,x,y),B=BAU[k];if(!INSELN[i].bau.includes(k)||hier(s,i,x,y,ohne)||besitzer(s,i,x,y,ohne))return false;return B.ufer?f==='s':f==='g'||f==='w'||(f==='s'&&k==='haus')};
// 1 bis 3: wie gut der Platz ist
function guete(s,i,k,x,y,ohne){const B=BAU[k];if(!B.gibt)return 0;let n;if(B.nah==='wald')n=um(x,y).filter(([X,Y])=>feld(i,X,Y)==='w'&&!hier(s,i,X,Y,ohne)).length;else if(B.nah==='meer')n=um(x,y).reduce((a,[X,Y])=>a+(feld(i,X,Y)==='~'?3:land(i,X,Y)?0:1),0);else if(B.nah==='feld')n=wiesen(s,i,x,y,ohne).length;
 else{const l=laenge(pfad(i,x,y));return l<26?3:l<44?2:1}return n>=B.st[1]?3:n>=B.st[0]?2:n>0?1:0}
const felder=(s,i,k,x,y,ohne)=>BAU[k].feld?wiesen(s,i,x,y,ohne).slice(0,BAU[k].feld):[];
const plaetze=(s,i,k,ohne)=>{const w=WEG[i],r=[];for(let y=0;y<w.H;y++)for(let x=0;x<w.W;x++)if(darf(s,i,k,x,y,ohne)){const g=guete(s,i,k,x,y,ohne);if(g||k==='haus')r.push({x,y,g})}return r};
const hat=(s,k)=>s.holz>=k[0]&&s.gold>=k[1],zahl=(s,k)=>{s.holz-=k[0];s.gold-=k[1]};
const richte=(s,i,b)=>{const B=BAU[b.k];b.q=guete(s,i,b.k,b.x,b.y,b);b.weg=laenge(pfad(i,b.x,b.y));if(B.feld)b.f=wiesen(s,i,b.x,b.y,b).slice(0,B.feld).map(q=>[...q])};
function setze(s,i,k,x,y){if(!hat(s,BAU[k].kost)||!plaetze(s,i,k).some(p=>p.x===x&&p.y===y))return null;zahl(s,BAU[k].kost);const b={id:s.nr++,k,x,y,ph:'bau',p:0,flott:0};if(k==='haus')Object.assign(b,{st:1,froh:0,satt:{},los:0});richte(s,i,b);s.inseln[i].b.push(b);nachbarn(s,i);return b}
function versetze(s,i,b,x,y){if(!plaetze(s,i,b.k,b).some(p=>p.x===x&&p.y===y))return false;b.x=x;b.y=y;b.ph='bau';b.p=0;b.last=null;b.fehlt=null;richte(s,i,b);nachbarn(s,i);return true}
// Neue Häuser nehmen dem Wald Bäume weg: Holzfäller neu bewerten. Felder bleiben, wem sie gehören
const nachbarn=(s,i)=>{for(const b of s.inseln[i].b)if(b.k==='holz')b.q=Math.max(1,guete(s,i,'holz',b.x,b.y,b))};
const bereit=b=>b.k==='haus'&&b.ph!=='bau'&&b.st<4&&b.froh>=2;
function steige(s,b){if(!bereit(b)||!hat(s,STUFE[b.st].auf))return false;zahl(s,STUFE[b.st].auf);b.st++;b.froh=0;b.satt={};b.ph='heim';b.p=0;b.last=null;return true}
const leute=s=>s.inseln[0].b.reduce((a,b)=>a+(b.k==='haus'&&b.ph!=='bau'?STUFE[b.st].kopf:0),0),hoechste=s=>s.inseln[0].b.reduce((a,b)=>Math.max(a,b.st||0),0);
const frei=(s,k)=>k==='korn'||k==='baecker'?hoechste(s)>=2:k==='weber'?hoechste(s)>=3:true,see=s=>hoechste(s)>=3||s.inseln[1].da||s.inseln[2].da||s.reise.length>0;
const reise=(s,i)=>{if(s.inseln[i].da||s.reise.includes(i)||!hat(s,REISE))return false;zahl(s,REISE);s.reise.push(i);return true};
const kaufeSchiff=s=>{if(s.schiffe.length>=4||!hat(s,SCHIFF))return false;zahl(s,SCHIFF);s.schiffe.push({ph:'hafen',i:0,p:0,l:0});return true};
// ---------- Durchblick: für wie viele Häuser reicht eine Ware, und an welchem Glied der Kette klemmt es ----------
const alle=(s,k)=>s.inseln.flatMap(I=>I.b.filter(b=>b.k===k)),ertrag=b=>{const B=BAU[b.k],v=B.nah?[.5,.62,1,1.45][b.q]:1;return B.menge/(B.dauer/v+2*b.weg/TEMPO)},haeuser=(s,k)=>Math.floor(alle(s,k).reduce((a,b)=>a+ertrag(b),0)*TAKT+.25);
const bedarf=(s,w)=>alle(s,'haus').filter(b=>STUFE[b.st].will.includes(w)).length;
function kette(s,w){if(w==='haus'||w==='holz')return[{k:w,i:0,n:alle(s,w).length}];const l=[],ende=MACHT[w],B=BAU[ende],roh=B.nimmt||w,k=MACHT[roh],i=INSELN.findIndex(q=>q.bau.includes(k)),bau=(k,i)=>({k,i,n:alle(s,k).length,r:haeuser(s,k)});
 if(i&&!s.inseln[i].da)l.push({k,i,reise:s.reise.includes(i)||s.schiffe.some(c=>c.neu===i)?2:1,n:0,r:0});else l.push(bau(k,i));
 if(i&&s.inseln[i].da){const m=[1,2].filter(q=>s.inseln[q].da).length,n=s.schiffe.length;l.push({k:'schiff',i,n,r:Math.floor(n*LADUNG/(2*FAHRT+4.5)*TAKT/m+.25)})}if(B.nimmt)l.push(bau(ende,0));return l}
const reicht=(s,w)=>Math.min(...kette(s,w).map(g=>g.r));
const engpass=(s,w)=>{const l=kette(s,w),n=bedarf(s,w);return l.find(g=>g.r!=null&&g.r<n)||(l[0].r==null?l[0]:null)};
const themen=s=>['haus','holz','fisch',...(hoechste(s)>1?['brot']:[]),...(hoechste(s)>2?['stoff','wein']:[])];
// Was jetzt dran ist
function dran(s){const n=k=>alle(s,k).length;if(!n('holz'))return'holz';if(n('haus')<2)return'haus';for(const w of themen(s).slice(2))if(reicht(s,w)<bedarf(s,w))return w;if(n('haus')<4)return'haus';if(n('holz')<2)return'holz';return null}
// ---------- Ein Schritt ----------
function schritt(s,dt,ev){s.t+=dt;ev=ev||[];
 s.inseln.forEach((I,i)=>{if(!I.da)return;for(const b of I.b){const B=BAU[b.k];if(b.flott>0)b.flott-=dt;const d=dt*(b.flott>0?2:1);
  if(b.ph==='bau'){b.p+=dt/1.3;if(b.p>=1){b.p=0;b.ph=b.k==='haus'?'einzug':B.nimmt?'warte':'arbeit';ev.push({e:'steht',i,b})}continue}
  if(b.k==='haus'){const S=STUFE[b.st];
   if(b.ph==='einzug'||b.ph==='rueck'){b.p+=d*TEMPO/b.weg;if(b.p>=1){b.p=0;const ein=b.ph==='einzug';b.ph='heim';b.last=null;if(!ein){b.fehlt=S.will.filter(w=>!(b.satt[w]>s.t));if(!b.fehlt.length&&b.st<4){b.froh++;if(b.froh===2)ev.push({e:'bereit',i,b})}}else ev.push({e:'einzug',i,b})}}
   else if(b.ph==='heim'){b.p+=dt/(b.fehlt&&b.fehlt.length?2.5:Math.max(2,TAKT-2*b.weg/TEMPO));if(b.p>=1){b.p=0;b.ph='hin'}}
   else if(b.ph==='hin'){b.p+=d*TEMPO/b.weg;if(b.p>=1){b.p=0;b.ph='rueck';let g=0;const n=1;b.last=null;for(const w of S.will){const ok=I.vorrat[w]>=n;if(ok){b.satt[w]=s.t+32;I.vorrat[w]-=n;g+=PREIS[w]*n*(b.st>1?1+b.st*.12:1);b.last=w}}g=Math.round(g);if(g){s.gold+=g;ev.push({e:'gold',i,b,n:g})}}}
   continue}
  if(b.ph==='arbeit'){const v=B.nah?[.5,.62,1,1.45][b.q]:1;b.p+=d*v/B.dauer;if(b.p>=1){b.p=0;b.ph='hin';b.last=B.gibt;ev.push({e:'fertig',i,b})}}
  else if(b.ph==='hin'){b.p+=d*TEMPO/b.weg;if(b.p>=1){b.p=0;b.ph='rueck';if(b.last){if(b.last==='holz')s.holz=Math.min(999,s.holz+B.menge);else I.vorrat[b.last]=Math.min(MAXLAGER,I.vorrat[b.last]+B.menge);ev.push({e:'lager',i,b,w:b.last,n:B.menge})}b.last=null;if(B.nimmt&&I.vorrat[B.nimmt]>=B.menge){I.vorrat[B.nimmt]-=B.menge;b.last=B.nimmt}}}
  else if(b.ph==='rueck'){b.p+=d*TEMPO/b.weg;if(b.p>=1){b.p=0;b.ph=!B.nimmt||b.last?'arbeit':'warte';b.last=null;b.zeit=0}}
  else if(b.ph==='warte'){b.zeit=(b.zeit||0)+dt;b.fehlt=b.zeit>1.5?[B.nimmt]:null;if(I.vorrat[B.nimmt]>=B.menge){b.fehlt=null;b.ph='hin';b.p=0;b.last=null}}}});
 for(const c of s.schiffe){
  if(c.ph==='hafen'){c.p+=dt/1.4;if(c.p<1)continue;if(s.reise.length&&!s.schiffe.some(a=>a!==c&&a.neu===s.reise[0])){c.neu=c.i=s.reise[0];c.ph='hin';c.p=0;ev.push({e:'leinen',c})}
   else{let bi=0,bv=-99;for(const i of[1,2])if(s.inseln[i].da){const v=s.inseln[i].vorrat[INSELN[i].ware]+s.inseln[i].b.length*3-s.schiffe.filter(a=>a!==c&&a.i===i&&(a.ph==='hin'||a.ph==='laden')).length*LADUNG-s.inseln[0].vorrat[INSELN[i].ware]*.8;if(s.inseln[i].b.length&&v>bv){bv=v;bi=i}}if(bi){c.i=bi;c.ph='hin';c.p=0}}}
  else if(c.ph==='hin'){c.p+=dt/FAHRT;if(c.p>=1){c.p=0;c.ph='laden';if(c.neu){s.inseln[c.neu].da=true;s.reise=s.reise.filter(q=>q!==c.neu);ev.push({e:'land',i:c.neu});c.neu=0}}}
  else if(c.ph==='laden'){c.p+=dt;const V=s.inseln[c.i].vorrat,w=INSELN[c.i].ware,n=Math.min(V[w],LADUNG-c.l);if(n>0){V[w]-=n;c.l+=n;c.w=w}if(c.l>=LADUNG||c.p>(c.l?2.2:s.inseln[c.i].b.length?5:3)||s.reise.length&&c.p>1){c.ph='rueck';c.p=0}}
  else if(c.ph==='rueck'){c.p+=dt/FAHRT;if(c.p>=1){c.p=0;c.ph='hafen';if(c.l){const V=s.inseln[0].vorrat;V[c.w]=Math.min(MAXLAGER,V[c.w]+c.l);ev.push({e:'loeschen',c,w:c.w,n:c.l})}c.l=0}}}
 // Treibgut: schwimmt vorbei, wer es antippt, bekommt etwas davon
 if(!s.gut){s.strand-=dt;if(s.strand<=0){s.gut={art:s.holz<8||s.nr%2?'holz':'gold',p:0};ev.push({e:'treibgut'})}}else{s.gut.p+=dt/18;if(s.gut.p>=1){s.gut=0;s.strand=9}}
 if(!s.fest&&leute(s)>=ZIEL){s.fest=1;ev.push({e:'fest'})}return ev}
const fische=s=>{if(!s.gut)return null;const g=s.gut,n=g.art==='holz'?4:18;s[g.art]+=n;s.gut=0;s.strand=14;return{art:g.art,n}};
root.Kern={Z,INSELN,BAU,STUFE,WAREN,MACHT,PREIS,REISE,SCHIFF,ZIEL,WEG,neu,feld,land,um,hier,besitzer,pfad,laenge,darf,guete,felder,plaetze,setze,versetze,hat,bereit,steige,leute,hoechste,frei,see,reise,kaufeSchiff,alle,bedarf,kette,reicht,engpass,themen,dran,schritt,fische};
})(typeof window==='undefined'?globalThis:window);
