// Origami: Papier falten, bis es genau in die Linie passt, dazwischen echte Figuren Schritt für Schritt. Ohne Uhr.
// Rechnen: origami-kern.js, Figuren: origami-figuren.js, Papier in 3D: origami-papier.js, Formen: origami-daten.js. Hier: Ablauf, Hand, Menüs.
{
const $=id=>document.getElementById(id),K=Kern,FIG=Figuren.FIG;document.documentElement.dataset.spiel='origami';
const KEY='spielkiste.origami.'+(localStorage.getItem('spielkiste.profile')||'').replace(/"/g,'');
const DAILY=1e5,FREE=1e7,isDaily=n=>n>=DAILY&&n<FREE,isFree=n=>n>=FREE;
const slow=matchMedia('(prefers-reduced-motion: reduce)').matches;
const save=Object.assign({level:1,max:1,stars:{},daily:{},fig:{},free:{}},(()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}})());
const geloest=()=>Object.keys(save.stars).filter(k=>save.stars[k]>0).length;
function local(){try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}}
function store(){local();if(parent!==window)parent.postMessage({t:'spielkiste:save',game:'origami',save:{level:save.level,max:save.max,stars:save.stars,daily:save.daily,fig:save.fig},score:geloest()},'*')}
const today=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
const warte=ms=>new Promise(r=>setTimeout(r,slow?ms*.5:ms)),klemm=(x,a,b)=>Math.max(a,Math.min(b,x)),sanft=t=>t*t*(3-2*t),mische=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];

// ---------- Gärten ----------
const WELT=[['Kirschgarten','kirsch','#c9566f',30,['kirsch','stern','rosa']],['Bambushain','bambus','#5f7f43',40,['gruen','bambus','wellen']],['Ahorntal','ahorn','#b3562a',40,['ahorn','fuchs','stern']],['Abendgarten','abend','#9a5a4a',40,['wellen','rosa','karo']],['Schneegarten','schnee','#5f7f9a',50,['wellen','stern','gruen']],['Mondgarten','nacht','#3f4a7c',50,['nacht','kirsch','karo']]];
const bild=k=>`../art/origami/${k}.webp`;
let ab_=1;const WORLDS=WELT.map(w=>{const o={name:w[0],from:ab_,to:ab_+w[3]-1,color:w[2],bg:bild(w[1])};ab_+=w[3];return o});WORLDS.push({name:'Garten der Stille',from:251,to:1e9,color:'#7a6a4a',bg:bild('kirsch'),bgs:WELT.map(w=>bild(w[1]))});
const welt=n=>isDaily(n)?n%6:isFree(n)?(save.free.w=((save.free.w||0)+1)%6):n>250?Math.floor((n-251)/20)%6:WORLDS.findIndex(w=>n<=w.to);
const FOLGE=['tanne','hund','eis','haus','katze','fisch','tulpe','brief','herz','schwein','becher','eule','fuchs','baer','wal','pinguin','hase','frosch','flieger','bluete','zikade','helm','schwan','kranich'];
const FP={eis:'waffel',hund:'braun',katze:'grau',tulpe:'rosa',herz:'stern',becher:'wellen',fuchs:'fuchs',wal:'wellen',pinguin:'nacht',hase:'weiss',flieger:'karo',bluete:'kirsch',zikade:'gruen',helm:'nacht',schwan:'weiss',haus:'stern',fisch:'ahorn',baer:'braun',brief:'wellen',eule:'nacht',schwein:'schwein',frosch:'frosch',tanne:'gruen',kranich:'stern'};
const DEIN={eis:'Deine Eiswaffel',hund:'Dein Hund',katze:'Deine Katze',tulpe:'Deine Tulpe',herz:'Dein Herz',becher:'Dein Becher',fuchs:'Dein Fuchs',wal:'Dein Wal',pinguin:'Dein Pinguin',hase:'Dein Hase',flieger:'Dein Papierflieger',bluete:'Deine Blüte',zikade:'Deine Zikade',helm:'Dein Samuraihelm',schwan:'Dein Schwan',kranich:'Dein Kranich',haus:'Dein Haus',fisch:'Dein Fisch',baer:'Dein Bär',brief:'Dein Briefumschlag',eule:'Deine Eule',schwein:'Dein Schwein',frosch:'Dein Frosch',tanne:'Dein Tannenbaum'};
// Figuren über alle Gärten verteilt, am Ende jedes Gartens steht immer eine
const figPos=[3,5,9,13,18,24,30,37,45,53,62,70,80,90,100,110,121,134,150,165,180,200,224,250];
// Figur dieses Levels oder null. Nach Level 250 kommt jedes zehnte Mal wieder eine, dann aus anderem Papier
const figur=n=>n<=250?FOLGE[figPos.indexOf(n)]||null:n%10===0?FOLGE[(n/10*7)%24]:null;
// Lochmuster: jedes vierte Level; Stufe 0 bis 3 steigt mit den Gärten
const lochStufe=n=>n>250?n%4===1?1+streu(n,3):-1:n>6&&n%4===3&&!figur(n)?n<24?0:n<84?1:n<172?2:3:-1;
const streu=(s,m)=>{let x=Math.imul(s^0x9E3779B9,0x85EBCA6B);x^=x>>>13;x=Math.imul(x,0xC2B2AE35);return((x^x>>>16)>>>0)%m};
// Rätsel lesen: erste Zahl = Muster zählt mit, dann je Falte x,y nach x,y in Tausendsteln
const lies=o=>({farbe:o[0]?2:0,F:Array.from({length:(o.length-1)/4},(_,i)=>o.slice(1+i*4,5+i*4).map(v=>v/1000))});
const FSTUFE=[2,3,4,5];const nachK={};FORMEN.mehr.forEach((o,i)=>{const k=Math.min(5,Math.max(2,(o.length-1)/4));(nachK[k]=nachK[k]||[]).push(i)});

// Form dieses Levels. Wo früher eine Figur stand, rückt die nächstgelegene Form nach, die einer Figur oder einem Lochmuster gewichen ist
const ersatz={};{const frei=FORMEN.karte.map((o,i)=>o&&(figur(i+1)||lochStufe(i+1)>=0)?i+1:0).filter(Boolean);FORMEN.karte.forEach((o,i)=>{if(o||figur(i+1)||lochStufe(i+1)>=0)return;let b=0;frei.forEach((f,j)=>{if(Math.abs(f-i-1)<Math.abs(frei[b]-i-1))b=j});ersatz[i+1]=frei.splice(b,1)[0]})}
const form=n=>n>250?FORMEN.mehr[(n-251)*7%1200]:FORMEN.karte[(ersatz[n]||n)-1];

// ---------- Ansicht ----------
const CV=$('cv'),V=Papier.bauen(CV),cu=$('cu'),ux=cu.getContext('2d');let G={W:1,H:1,q:1,x:0,y:0,s:1},papierId='';
const nimmPapier=id=>{if(id!==papierId){papierId=id;V.papier(id)}};
let blickZ=null;
function layout(){const r=$('stage').getBoundingClientRect(),f=$('feld').getBoundingClientRect(),q=window.Perf?Perf.dpr(2.5):Math.min(devicePixelRatio||1,2.5);if(r.width<50||f.height<50)return;
 const s=Math.floor(Math.min(f.width-20,f.height-16,900));G={W:r.width,H:r.height,q,s,x:f.left-r.left+f.width/2,y:f.top-r.top+f.height/2};
 const b=$('brett').style;b.width=b.height=s+'px';b.left=G.x-s/2+'px';b.top=G.y-s/2+'px';cu.width=Math.round(G.W*q);cu.height=Math.round(G.H*q);
 if(!szeneAn){V.groesse(G.W,G.H,q);blickAuf(true)}zielBild();wach()}
// Papier füllt das Brett; eine kleiner werdende Figur rückt sanft näher
function blickZiel(){let x=0,y=0,e=G.s*.425;if(A&&A.typ==='s'){const k=K.kasten(A.S),l=Math.max(k[2]-k[0],k[3]-k[1]);return{x:(k[0]+k[2])/2,y:(k[1]+k[3])/2,e:Math.min(G.s*.86/l,G.s*.66)}}if(A&&A.typ==='f'){const k=K.kasten(A.S),l=Math.max(k[2]-k[0],k[3]-k[1]);x=(k[0]+k[2])/2;y=(k[1]+k[3])/2;e=Math.min(G.s*.43,G.s*.8/l,G.s*.74);const n=A.f.steps[A.i];if(!n)e=Math.min(G.s*1.05,G.s*.74/l);if(n&&n.p){/* Zielpunkt soll im Bild bleiben */const w=Math.max(Math.abs(n.q[0]-x),Math.abs(n.q[1]-y),l/2);e=Math.min(e,G.s*.46/w)}}return{x,y,e}}
function blickAuf(sofort){const z=blickZiel();if(sofort||!blickZ||slow){blickZ=z;V.blick({...z,px:G.x,py:G.y,neig:9});return}
 const v=blickZ,id=lauf_;if(Math.abs(v.e-z.e)+Math.hypot(v.x-z.x,v.y-z.y)*100<1)return;anim(520,t=>{const u=sanft(t);blickZ={x:v.x+(z.x-v.x)*u,y:v.y+(z.y-v.y)*u,e:v.e+(z.e-v.e)*u};V.blick(blickZ)},id)}
// Bilder nur, solange sich etwas bewegt
let raf=0,wink=0;const laeufe=new Set();
function wach(){if(!raf)raf=requestAnimationFrame(bildlauf)}
function bildlauf(t){raf=0;if(szeneAn||LevelMap.isOpen||document.hidden)return;let weiter=false;for(const l of[...laeufe]){if(l.t0===null)l.t0=t;const u=Math.min(1,(t-l.t0)/l.ms);if(l.id!==lauf_){laeufe.delete(l);l.fertig(false);continue}l.fn(u);if(u>=1){laeufe.delete(l);l.fertig(true)}else weiter=true}
 if(winken(t))weiter=true;V.malen();linien();if(weiter||laeufe.size)wach()}
function anim(ms,fn,id=lauf_){return new Promise(r=>{laeufe.add({ms:slow?Math.min(ms,120):ms,fn,id,t0:null,fertig:r});wach()})}

// Zeichnung über dem Papier: Umriss des Ziels, Faltlinie
function strich(P,zu,a=1,breit=1,farbe='#fff3d6',muster=[11*breit,8*breit]){const D=()=>{ux.beginPath();P.forEach((p,i)=>i?ux.lineTo(...p):ux.moveTo(...p));if(zu)ux.closePath()};ux.save();ux.globalAlpha=a;ux.lineJoin='round';ux.lineCap='round';ux.setLineDash([]);ux.strokeStyle='rgba(38,18,8,.55)';ux.lineWidth=5.2*breit;D();ux.stroke();ux.strokeStyle=farbe;ux.lineWidth=2.8*breit;ux.setLineDash(muster);D();ux.stroke();ux.restore()}
const L={faltung:null,umriss:1};
function linien(){ux.setTransform(G.q,0,0,G.q,0,0);ux.clearRect(0,0,G.W,G.H);if(!A)return;const h=A.hoch||0;
 if(A.typ==='p'&&L.umriss>0)for(const z of A.umriss)strich(z.map(p=>V.proj(p,h)),true,L.umriss);
 if(A.typ==='s')lochPunkte(h);
 if(L.glanz){const{a,b,u}=L.glanz,p=V.proj(a,h),q=V.proj(b,h),g=ux.createLinearGradient(...p,...q),m=-.25+1.5*u;for(const[o,f]of[[-.22,0],[0,.95],[.1,0]])g.addColorStop(klemm(m+o,0,1),`rgba(255,250,232,${m+o<0||m+o>1?0:f})`);ux.save();ux.lineCap='round';ux.strokeStyle=g;ux.lineWidth=5;ux.beginPath();ux.moveTo(...p);ux.lineTo(...q);ux.stroke();ux.restore()}
 if(L.faltung){const[a,b]=L.faltung;strich([V.proj(a,h),V.proj(b,h)],false,.95,.8,'#ffc861',[3,6])}}
// Nach dem Falten streicht ein Licht über den frischen Falz
function glanz(S,g){const f=!slow&&g&&faltlinie(S,g);if(f)anim(460,u=>{L.glanz=u<1?{a:f[0],b:f[1],u}:null}).then(()=>L.glanz=null)}
// Faltlinie auf das Papier begrenzen
function faltlinie(S,g){let a=1e9,b=-1e9;const u=[-g.n[1],g.n[0]];for(const l of S){const P=K.tisch(l);for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],s=K.seite(g,p),t=K.seite(g,q);if(s*t<=0&&s!==t){const w=s/(s-t),x=p[0]+(q[0]-p[0])*w,y=p[1]+(q[1]-p[1])*w,k=x*u[0]+y*u[1];a=Math.min(a,k);b=Math.max(b,k)}}}
 return a<b?[[g.n[0]*g.d+u[0]*a,g.n[1]*g.d+u[1]*a],[g.n[0]*g.d+u[0]*b,g.n[1]*g.d+u[1]*b]]:null}

// ---------- Kleine Bilder (Zielkarte, Anleitung) ----------
function flach(c,S,id,x,y,u,o={}){c.save();c.translate(x,y);c.scale(u,-u);for(const l of S){const P=l.p;c.save();c.transform(...l.T);c.beginPath();P.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.save();c.clip();
  const v=K.vorn(l)||o.einfach;c.scale(1,-1);c.drawImage(Papier.bild(v?id:'innen',256),-1,-1,2,2);c.restore();c.lineWidth=1.3/u;c.lineJoin='round';c.strokeStyle='rgba(60,28,10,.38)';if(!o.einfach)c.stroke();if(o.loch){c.save();c.beginPath();P.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.clip();c.fillStyle='#4b2f22';for(const m of o.loch.M){c.save();c.transform(...m);c.beginPath();Schnitt.weg(c,o.loch.f);c.restore();c.fill()}c.restore()}c.restore()}c.restore()}
function schattenflach(c,S,id,x,y,u,o){c.save();c.shadowColor='rgba(40,22,8,.45)';c.shadowBlur=u*.12*(o&&o.q||1);c.shadowOffsetX=u*.03*(o&&o.q||1);c.shadowOffsetY=u*.06*(o&&o.q||1);c.fillStyle='#caa';for(const z of K.randkanten(S)){c.beginPath();z.forEach((p,i)=>i?c.lineTo(x+p[0]*u,y-p[1]*u):c.moveTo(x+p[0]*u,y-p[1]*u));c.fill()}c.restore();flach(c,S,id,x,y,u,o)}
// Aufgefaltetes Papier mit Löchern, von oben
function lochBild(id,M,f,gr){const k=document.createElement('canvas');k.width=k.height=gr;const g=k.getContext('2d');g.drawImage(Papier.bild(id,512),0,0,gr,gr);g.setTransform(gr/2,0,0,-gr/2,gr/2,gr/2);g.globalCompositeOperation='destination-out';for(const m of M){g.save();g.transform(...m);g.beginPath();Schnitt.weg(g,f);g.restore();g.fill()}return k}
function zielBild(){const z=$('zc');if(!A||A.typ==='f')return;const w=z.clientWidth||84,q=G.q||2;z.width=z.height=Math.round(w*q);const c=z.getContext('2d');c.setTransform(q,0,0,q,0,0);c.clearRect(0,0,w,w);const u=w*.425,I=/nacht|schnee/.test(document.documentElement.dataset.welt)?BL:BI;if(I.complete&&I.naturalWidth)c.drawImage(I,20,20,960,960,0,0,w,w);else{c.fillStyle='#5a4034';c.fillRect(0,0,w,w)}if(A.typ==='s'){c.shadowColor='rgba(20,10,4,.6)';c.shadowBlur=6*q;c.shadowOffsetX=q;c.shadowOffsetY=2*q;c.drawImage(lochBild(A.papier,A.ziel,A.L.form,Math.round(w*q*.9)),w*.05,w*.05,w*.9,w*.9);return}schattenflach(c,A.Z,A.papier,w/2,w/2,u,{einfach:!A.farbe,q})}

// ---------- Falten ----------
const BI=new Image(),BL=new Image();BI.onload=BL.onload=()=>zielBild();BI.src='../art/origami/brett-nuss.webp';BL.src='../art/origami/brett-lack.webp';
let A=null,level=1,lauf_=0,ruhe=true,gsWon=false,gsWert=0,szeneAn=false,toastT=0;
function toast(t,ms=2600){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),ms)}
const Snd=(n,o)=>Sound.play(n,o),zwei=(n,k)=>n+(1+Math.floor(Math.random()*k));
const summ=ms=>{try{navigator.vibrate&&Sound.mode!==2&&navigator.vibrate(ms)}catch(e){}};
// Höhe jeder neuen Lage vor dem Schritt: Jeder Punkt des Papiers liegt vorher in genau einer Lage
function vorher(S0,h0,N){return N.map(l=>{let x=0,y=0;for(const p of l.p){x+=p[0]/l.p.length;y+=p[1]/l.p.length}let b=0;for(let i=0;i<S0.length;i++)if(K.drin(S0[i].p,x,y)){b=h0[i];break}return b})}
function lege(S){if(A.steht||!V.boden.visible){A.steht=false;V.boden.visible=true;V.neigung(0,0,0)}A.S=S;A.h=V.ruhe(S);A.hoch=Math.max(...A.h)*V.dz+.012;V.knicke(A.kn||S)}
// Bewegung von S0 nach N, u von 0 bis 1
function schritt(S0,N,s){const h0=K.hoehen(S0),h1=K.hoehen(N),v=vorher(S0,h0,N),o={h0:v,h1,um:s.um===1,hinten:s.o&&s.o.hinten,dreht:s.um===2?{w:s.w,mitte:s.mitte}:s.dreht};return u=>V.klapp(N,u,o)}
const einfach=s=>s.o&&!s.o.hinten&&!s.o.g;
// Stand eines Figurenschritts bei u: einfache Falten rollen am Finger, alles andere klappt
function zeigeSchritt(s,u){if(u<=.002){V.ruhe(A.S,A.h);return}if(einfach(s))V.bieg(A.S,A.h,s.p,mische(s.p,s.q,u),{wahl:s.o,r:.13*Math.min(1,(1-u)*4+.15)});else{if(!A.gang)A.gang=schritt(A.S,A.N=s.tu(A.S),s);A.gang(u)}}
const kante=s=>s.um||s.dreht?null:s.o?s.o.g||K.mitte(s.p,s.q):K.mitte(s.p,s.q);

// Rätsel: Griff und Rastpunkte
function rastpunkte(g){const Q=K.ziele(A.S,A.griffe,g).map(z=>({q:z.q,s:1})),next=A.hist.length<A.loes.length&&aufWeg()?A.hist.length:-1;
 A.loes.forEach((ge,i)=>{if(i<A.hist.length&&next<0||K.seite(ge,g.p)<.05)return;const M=K.spiegel(ge),q=K.ab(M,g.p),alt=Q.find(z=>K.nah(z.q,q,.02));if(alt){if(i===next){alt.s=1.6;alt.q=q}}else if(i===next)Q.push({q,s:1.6})});return Q}
const gleich=(a,b)=>Math.abs(a.n[0]*b.n[0]+a.n[1]*b.n[1]-1)<2e-3&&Math.abs(a.d-b.d)<.012;
const aufWeg=()=>A.hist.every((h,i)=>gleich(h.g,A.loes[i]));

// Anfasspunkte; der nächste Punkt der Lösung ist immer dabei
function griffe(){A.griffe=K.griffe(A.S);const z=aufWeg()&&A.zug[A.hist.length];if(z&&!A.griffe.some(g=>K.nah(g.p,z[0],.02)))A.griffe.push({p:z[0],a:'e'})}
let hand=null;
const ort=e=>{const r=$('stage').getBoundingClientRect();return V.punkt(e.clientX-r.left,e.clientY-r.top)};
$('greif').addEventListener('pointerdown',e=>{if(!A||ruhe||gsWon||hand||e.button>0)return;const p=ort(e);
 if(A.typ==='s'){e.preventDefault();return stanze(p)}
 if(A.typ==='f'){const s=A.f.steps[A.i];if(!s||s.um)return;hand={id:e.pointerId,p,u:0,s};A.gang=null}
 else{if(A.hist.length>=A.loes.length)return voll();let b=null,d=1e9;for(const g of A.griffe){const w=Math.hypot(g.p[0]-p[0],g.p[1]-p[1])+(g.a==='k'?.1:0);if(w<d){d=w;b=g}}if(d>.62)return;
  hand={id:e.pointerId,p,g:b,off:[b.p[0]-p[0],b.p[1]-p[1]],Q:rastpunkte(b),F:b.p,z:null,weg:0}}
 winkAus();try{$('greif').setPointerCapture(e.pointerId)}catch(x){}Snd('heb');e.preventDefault()});
$('greif').addEventListener('pointermove',e=>{if(!hand||e.pointerId!==hand.id)return;const p=ort(e),h=hand;
 if(h.s){const dx=h.s.q[0]-h.s.p[0],dy=h.s.q[1]-h.s.p[1],l=dx*dx+dy*dy;let u;if(h.s.dreht){const m=h.s.dreht.mitte,w=Math.atan2(h.s.p[1]-m[1],h.s.p[0]-m[0]),z=Math.atan2(h.s.p[1]-m[1]+p[1]-h.p[1],h.s.p[0]-m[0]+p[0]-h.p[0]);let d=(z-w)*180/Math.PI;d=((d+540)%360)-180;u=d/h.s.dreht.w}else u=((p[0]-h.p[0])*dx+(p[1]-h.p[1])*dy)/l;
  u=klemm(u,0,1);if(u>.12&&!h.ton){h.ton=1;Snd(zwei('zieh',3))}h.u=u;zeigeSchritt(h.s,u);wach();if(u>=.985)loslassen();return}
 let F=[p[0]+h.off[0],p[1]+h.off[1]];const w=Math.hypot(F[0]-h.g.p[0],F[1]-h.g.p[1]);if(w>.25&&!h.ton){h.ton=1;Snd(zwei('zieh',3))}
 if(h.g.a==='k'){const t=(F[0]-h.g.p[0])*h.g.n[0]+(F[1]-h.g.p[1])*h.g.n[1];F=[h.g.p[0]+h.g.n[0]*Math.max(0,t),h.g.p[1]+h.g.n[1]*Math.max(0,t)]}
 let z=null,d=.115;for(const q of h.Q){const x=Math.hypot(q.q[0]-F[0],q.q[1]-F[1])/q.s;if(x<d){d=x;z=q}}
 if(z&&z!==h.z)summ(8);h.z=z;h.F=z?z.q:F;h.weg=w;zeigHand();wach()});
function zeigHand(){const h=hand,l=Math.hypot(h.F[0]-h.g.p[0],h.F[1]-h.g.p[1]);if(l<.02){V.ruhe(A.S,A.h);L.faltung=null;return}V.bieg(A.S,A.h,h.g.p,h.F,{r:h.z?.07:.13});L.faltung=h.z?faltlinie(A.S,K.mitte(h.g.p,h.F)):null}
const ende=e=>{if(hand&&e.pointerId===hand.id)loslassen()};
$('greif').addEventListener('pointerup',ende);$('greif').addEventListener('pointercancel',ende);
async function loslassen(){const h=hand;hand=null;L.faltung=null;if(!h)return;if(h.s)return figLos(h);
 let z=h.z;if(!z&&h.weg>.3){let d=.3;for(const q of h.Q){const x=Math.hypot(q.q[0]-h.F[0],q.q[1]-h.F[1])/q.s;if(x<d){d=x;z=q}}}
 if(!z||h.weg<.1){const F0=h.F;ruhe=true;const id=lauf_;await anim(200,u=>V.bieg(A.S,A.h,h.g.p,mische(F0,h.g.p,sanft(u))));if(id!==lauf_)return;V.ruhe(A.S,A.h);ruhe=false;wach();return}
 falteRaetsel(h.g.p,z.q,h.F)}
async function falteRaetsel(p,q,F0=p,ms=0){const id=lauf_;ruhe=true;const g0=K.mitte(p,q),g=A.loes.find(x=>gleich(x,g0))||g0,l=Math.hypot(q[0]-F0[0],q[1]-F0[1]),S=A.S,h=A.h;if(ms){Snd('heb');Snd(zwei('zieh',3))}
 await anim(ms||Math.min(330,150+l*400),u=>V.bieg(S,h,p,mische(F0,q,sanft(u)),{r:.13*(1-u)**1.3*(F0===p?1:.6)}));if(id!==lauf_)return;
 A.hist.push({S,h,g});Snd(zwei('falz',3));summ(14);lege(K.falte(S,g));glanz(S,g);griffe();knoepfe();wach();
 const M=K.passt(A.S,A.Z,A.farbe);if(M)return geschafftForm(M);await warte(120);if(id!==lauf_)return;ruhe=false;if(A.hist.length>=A.loes.length&&!A.zeigt)voll()}
function voll(){$('z1').textContent='Passt noch nicht';$('z2').textContent='Nimm eine Faltung zurück';ruf($('undoH'))}
const ruf=e=>{e.classList.remove('ruf');void e.offsetWidth;e.classList.add('ruf')};
async function zurueck(leise){if(!A.hist.length)return;const id=lauf_;ruhe=true;winkAus();const v=A.hist.pop(),N=A.S,g=schritt(v.S,N,v.s||{});if(!leise)Snd('zurueck');if(A.typ==='f'){V.tm.opacity=0;V.tu.visible=false;A.gang=null}await anim(leise?200:300,u=>g(1-sanft(u)));if(id!==lauf_)return;lege(v.S);if(A.typ==='f'){A.i=v.i;blickAuf()}else griffe();knoepfe();wach();ruhe=false}

// Eine Ecke hebt sich von selbst: im ersten Level, beim Tipp und bei jedem Figurenschritt
let W=null;
function winkAus(){if(W){W=null;L.faltung=null;if(A&&!hand)V.ruhe(A.S,A.h)}}
function winkAn(p,q,o={}){W={p,q,t0:0,weit:o.weit||.24,s:o.s,pause:o.pause||1500,mal:o.mal||1e9};wach()}
function winken(t){if(!W||hand||ruhe||gsWon)return false;if(!W.t0)W.t0=t+(W.s?250:0);const D=1500,x=t-W.t0,n=Math.floor(x/(D+W.pause)),r=x-n*(D+W.pause);const s=W.s;L.faltung=W.linie===undefined?(W.linie=(()=>{const g=s?kante(s):K.mitte(W.p,W.q);return g?faltlinie(s&&s.o&&s.o.wer?A.S.filter(s.o.wer):A.S,g):null})()):W.linie;if(x<0)return true;if(n>=W.mal){winkAus();return false}
 if(r<D){const u=Math.sin(Math.PI*r/D)**2*(slow?0:W.weit);W.still=false;if(s){zeigeSchritt(s,u)}else V.bieg(A.S,A.h,W.p,mische(W.p,W.q,u))}else if(!W.still){W.still=true;V.ruhe(A.S,A.h)}
 // in der Pause nicht rechnen
 if(W.still){clearTimeout(W.uhr);W.uhr=setTimeout(wach,Math.max(30,D+W.pause-r));return false}return true}

// ---------- Rätsel ----------
function starteForm(o,id){const r=lies(o);A={typ:'p',farbe:r.farbe,papier:id,hist:[],tipps:0,o};let S=K.start();A.loes=[];A.zug=[];for(const f of r.F){const g=K.mitte(f.slice(0,2),f.slice(2));A.loes.push(g);A.zug.push([f.slice(0,2),f.slice(2)]);S=K.falte(S,g)}A.Z=S;A.umriss=K.randkanten(S);
 nimmPapier(id);V.tusche(null);V.loecher(null);lege(K.start());griffe();L.umriss=1;L.faltung=null;$('ziel').className='zettel';$('zc').hidden=false;layout();blickAuf(true);knoepfe();ruhe=false;wach()}
function knoepfe(){if(!A)return;const f=A.typ==='f',s_=A.typ==='s';$('undo').disabled=!A.hist.length;$('neu').disabled=!A.hist.length;$('hintH').hidden=f;
 if(f){const s=A.f.steps[A.i];$('z1').textContent=s?s.t:'Fertig!';$('z2').textContent=s?`Schritt ${A.i+1} von ${A.f.steps.length}`:'';return}
 if(s_){const n=A.L.ziel.length-A.hist.length;$('z1').textContent=n===1?'Noch ein Loch':n>0?`Noch ${n} Löcher`:'Aufgefaltet';$('z2').textContent='So soll das Papier aufgefaltet aussehen'}
 else{const n=A.loes.length-A.hist.length;$('z1').textContent=n===1?'Noch eine Faltung':n?`Noch ${n} Faltungen`:'Gefaltet';$('z2').textContent=level<3?'Falte das Papier in die Linie':A.farbe?'Das Muster muss auch stimmen':'Nur die Form zählt'}
 const t=Tipps.MAX-A.tipps;$('hintT').textContent=t>0||A.gezeigt?'Tipp':'Lösung';Tipps.show($('hint'),t,true);const b=$('hint').querySelector('.tipn')||$('hintH').querySelector('.tipn');if(b){if(b.parentNode!==$('hintH')){const alt=$('hintH').querySelector(':scope>.tipn');alt&&alt.remove();$('hintH').append(b)}b.textContent=Math.max(0,t);b.hidden=t<=0}if(t<=0)$('hint').setAttribute('aria-label','Lösung zeigen')}
async function geschafftForm(M){const id=lauf_;gsWon=true;ruhe=true;winkAus();const st=A.gezeigt?1:Math.max(1,3-A.tipps);
 // gedreht oder verschoben gefaltet: gleitet auf die Linie
 if(M[0]*M[3]-M[1]*M[2]>0&&Math.hypot(M[0]-1,M[1],M[4],M[5])>.01){const w=Math.atan2(M[1],M[0]),m=K.schwer(A.S),z=K.ab(M,m),S0=A.S,h=A.h;await anim(420,u=>{const s=sanft(u),R=K.dreh(w*s*180/Math.PI,m),c=mische(m,z,s);V.ruhe(S0.map(l=>{const T=K.mal(R,l.T);return{...l,T:[T[0],T[1],T[2],T[3],T[4]+c[0]-m[0],T[5]+c[1]-m[1]]}}),h)});if(id!==lauf_)return}
 Snd('win');streue(8);await anim(900,u=>{L.umriss=1-u;V.modell.position.z=.16*Math.sin(Math.PI*u)});if(id!==lauf_)return;V.modell.position.z=0;sieg(st)}

// ---------- Lochmuster ----------
// Papier faltet sich von selbst, dann stanzt man; sind alle Löcher gesetzt, faltet es sich auf und zeigt das Muster
const alleLoecher=()=>A.hist.flatMap(p=>Schnitt.loecher(A.L.Z[A.L.F.length],p,A.L.r)),lochNeu=()=>V.loecher(alleLoecher(),A.L.form);
async function falteZu(ms){const id=lauf_,{Z}=A.L;for(let i=1;i<Z.length;i++){const g=schritt(Z[i-1],Z[i],{});Snd(zwei('zieh',3));await anim(ms,u=>g(sanft(u)));if(id!==lauf_)return false;Snd(zwei('falz',3));lege(Z[i]);glanz(Z[i-1],A.L.F[i-1]);await warte(ms*.3);if(id!==lauf_)return false}blickAuf();return true}
async function falteAuf(ms){const id=lauf_,{Z}=A.L;A.offen=true;for(let i=Z.length-2;i>=0;i--){const g=schritt(Z[i],Z[i+1],{});Snd('auf');A.S=Z[i];blickAuf();await anim(ms,u=>g(1-sanft(u)));if(id!==lauf_)return false;lege(Z[i])}return true}
async function starteSchnitt(l,papier,alt){const id=lauf_;A={typ:'s',L:l,papier,hist:alt?alt.hist:[],tipps:alt?alt.tipps:0,gezeigt:alt&&alt.gezeigt,offen:true,ziel:l.ziel.flatMap(p=>Schnitt.loecher(l.Z[l.F.length],p,l.r))};ruhe=true;L.umriss=0;L.faltung=L.glanz=null;nimmPapier(papier);V.tusche(null);lochNeu();$('ziel').className='zettel loch';$('zc').hidden=false;
 if(alt){A.kn=l.Z[l.F.length];A.offen=false;lege(A.kn)}else lege(l.Z[0]);layout();blickAuf(true);knoepfe();wach();if(!alt){await warte(650);if(id!==lauf_||!await falteZu(560)||id!==lauf_)return;A.kn=A.S;A.offen=false}ruhe=false;wach()}
const amPunkt=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.02;
function stanze(p){let b=null,d=1e9;for(const q of A.L.Q){const w=Math.hypot(q[0]-p[0],q[1]-p[1]);if(w<d){d=w;b=q}}if(!b||d*blickZ.e>Math.max(30,A.L.r*1.6*blickZ.e))return;const i=A.hist.findIndex(q=>amPunkt(q,b));
 if(A.tippP&&amPunkt(A.tippP,b))A.tippP=null;if(i>=0){A.hist.splice(i,1);Snd('zurueck')}else{A.hist.push(b);Snd('stanz');summ(18);A.neu={p:b};anim(260,u=>{if(A.neu)A.neu.u=u}).then(()=>{if(A)A.neu=null})}lochNeu();knoepfe();wach();if(A.hist.length>=A.L.ziel.length)pruefe()}
const stimmt=p=>A.L.ziel.some(z=>amPunkt(z,p));
async function pruefe(){const id=lauf_;ruhe=true;A.tippP=null;await warte(420);if(id!==lauf_||!await falteAuf(560)||id!==lauf_)return;const gut=A.hist.every(stimmt);
 if(gut){gsWon=true;Snd('win');streue(10);await anim(900,u=>{V.modell.position.z=.16*Math.sin(Math.PI*u)});if(id!==lauf_)return;V.modell.position.z=0;await warte(500);if(id!==lauf_)return;return sieg(A.gezeigt?1:Math.max(1,3-A.tipps))}
 const F=A.L.Z[A.L.F.length],M=ps=>ps.flatMap(p=>Schnitt.loecher(F,p,A.L.r));A.pruef={zuviel:M(A.hist.filter(p=>!stimmt(p))),fehlt:M(A.L.ziel.filter(z=>!A.hist.some(p=>amPunkt(p,z))))};$('z1').textContent='Fast! Schau genau hin';$('z2').textContent='Gestrichelt fehlt noch, Rot ist zu viel';wach();await warte(2600);if(id!==lauf_)return;A.pruef=null;
 if(!await falteZu(360)||id!==lauf_)return;A.offen=false;ruhe=false;knoepfe();$('z1').textContent='Passt noch nicht';$('z2').textContent='Tippe auf ein Loch, dann schließt es sich';wach()}
// Punkte zum Stanzen, Tippkreis und nach dem Auffalten der Vergleich
function lochPunkte(h){const e=blickZ?blickZ.e:100;if(A.pruef){const o=V.proj([0,0],h),a=V.proj([1,0],h),b=V.proj([0,1],h);for(const[L_,f,m]of[[A.pruef.fehlt,'#fff3d6',[7,5]],[A.pruef.zuviel,'#e2382c',[]]])for(const M of L_){ux.save();ux.beginPath();ux.save();ux.transform(a[0]-o[0],a[1]-o[1],b[0]-o[0],b[1]-o[1],o[0],o[1]);ux.transform(...M);ux.scale(1.18,1.18);Schnitt.weg(ux,A.L.form);ux.restore();ux.lineJoin='round';ux.strokeStyle='rgba(38,18,8,.75)';ux.lineWidth=5.5;ux.stroke();ux.strokeStyle=f;ux.lineWidth=3;ux.setLineDash(m);ux.stroke();ux.restore()}return}
 if(A.offen)return;const kreis=(p,r,f)=>{ux.fillStyle=f;ux.beginPath();ux.arc(...p,r,0,7);ux.fill()};for(const q of A.L.Q){if(A.hist.some(z=>amPunkt(z,q)))continue;const p=V.proj(q,h);const r=klemm(e*.018,4.2,8);kreis(p,r*1.55,'rgba(38,18,8,.6)');kreis(p,r,'#fff3d6')}
 const ring=(q,r,a,f)=>{ux.save();ux.globalAlpha=a;ux.strokeStyle='rgba(38,18,8,.7)';ux.lineWidth=7;ux.beginPath();ux.arc(...V.proj(q,h),r,0,7);ux.stroke();ux.strokeStyle=f;ux.lineWidth=4;ux.stroke();ux.restore()};
 if(A.neu)ring(A.neu.p,e*A.L.r*(1+.9*(A.neu.u||0)),1-(A.neu.u||0),'#fff3d6');if(A.tippP)ring(A.tippP,Math.max(17,e*A.L.r*1.15),1,'#ffc861')}
async function lochTipp(){Snd('tap');const id=lauf_;if(A.tipps>=Tipps.MAX){ruhe=true;A.gezeigt=true;A.tippP=null;toast('So geht es. Danach bist du dran.');A.hist=[];lochNeu();for(const p of A.L.ziel){await warte(500);if(id!==lauf_)return;A.hist.push(p);Snd('stanz');lochNeu();wach()}await warte(500);if(id!==lauf_||!await falteAuf(560)||id!==lauf_)return;await warte(1500);if(id!==lauf_||!await falteZu(360)||id!==lauf_)return;A.hist=[];lochNeu();A.offen=false;ruhe=false;knoepfe();wach();return}
 A.tipps++;const n=A.hist.length;A.hist=A.hist.filter(stimmt);if(A.hist.length<n){toast(n-A.hist.length>1?'Diese Löcher passen nicht. Hier geht es weiter.':'Ein Loch passt nicht. Hier geht es weiter.');Snd('zurueck');lochNeu()}A.tippP=A.L.ziel.find(z=>!A.hist.some(p=>amPunkt(p,z)));knoepfe();wach()}

// ---------- Figuren ----------
function starteFigur(name,id){const f=FIG[name];A={typ:'f',f,name,papier:id||FP[name],hist:[],i:0,tipps:0};nimmPapier(A.papier);V.tusche(null);V.loecher(null);lege(f.start());L.umriss=0;L.faltung=null;$('ziel').className='zettel figur';$('zc').hidden=true;layout();blickAuf(true);knoepfe();ruhe=false;weiterFigur()}
async function weiterFigur(){const s=A.f.steps[A.i],id=lauf_;if(!s)return figurFertig();if(s.um){ruhe=true;await warte(650);if(id!==lauf_)return;Snd('wende');const N=s.tu(A.S),g=schritt(A.S,N,s);await anim(900,u=>g(u));if(id!==lauf_)return;weiterGelegt(s,N);return}winkAn(s.p,s.q,{s})}
function weiterGelegt(s,N){A.hist.push({S:A.S,h:A.h,i:A.i,s});A.gang=null;lege(N);A.i++;knoepfe();ruhe=false;blickAuf();wach();weiterFigur()}
async function figLos(h){const id=lauf_,s=h.s,u0=h.u;ruhe=true;const hin=u0>.42;await anim(hin?120+(1-u0)*420:140+u0*300,u=>zeigeSchritt(s,hin?u0+(1-u0)*sanft(u):u0*(1-sanft(u))));if(id!==lauf_)return;
 if(!hin){V.ruhe(A.S,A.h);A.gang=null;ruhe=false;winkAn(s.p,s.q,{s,weit:.4});return}Snd(zwei('falz',3));summ(14);const N=A.N&&A.gang?A.N:s.tu(A.S),gl=kante(s);if(gl)glanz(s.o&&s.o.wer?A.S.filter(s.o.wer):A.S,gl);weiterGelegt(s,N)}
// Die fertige Figur so, wie sie daliegt, als Bild für das Siegerfenster
function bildAuf(){const b=V.boden.visible,c=document.createElement('canvas'),z=CV,k=K.kasten(A.S),p=V.proj([k[0],k[3]]),q=V.proj([k[2],k[1]]),l=A.steht?G.s*.86:Math.max(q[0]-p[0],q[1]-p[1])*1.06,mx=A.steht?G.x:(p[0]+q[0])/2,my=A.steht?G.y:(p[1]+q[1])/2;c.width=c.height=360;V.boden.visible=false;V.malen();const f=z.width/G.W;c.getContext('2d').drawImage(z,(mx-l/2)*f,(my-l/2)*f,l*f,l*f,0,0,360,360);V.boden.visible=b;V.malen();$('wbild').src=c.toDataURL()}
async function figurFertig(){const id=lauf_;ruhe=true;gsWon=true;winkAus();save.fig[A.name]=A.papier;await warte(300);if(id!==lauf_)return;
 if(A.f.tusche&&A.f.tusche.length){V.tusche(A.f.tusche,Math.max(...A.h),/nacht|wellen/.test(A.papier)?'#fff6e4':null);await anim(700,u=>V.tm.opacity=u);if(id!==lauf_)return}
 Snd('win');streue(16);$('z1').textContent=DEIN[A.name];if(A.name==='kranich'&&!slow){const o=V.boden.material.opacity,b0={...blickZ};await anim(2600,u=>{const k=sanft(Math.min(1,u*2.4));V.blick({x:b0.x+(.03-b0.x)*k,y:b0.y+(0-b0.y)*k,e:b0.e+(G.s*.86-b0.e)*k,neig:9*(1-k)});V.boden.material.opacity=o*Math.max(0,1-u*5);V.fluegel(A.S,A.h,A.f.fluegel,k*(.98+.2*Math.sin(Math.max(0,u-.35)*22)*(1-u)*1.5));V.neigung(.55*k,.5*k,0)});if(id!==lauf_)return;V.boden.visible=false;V.boden.material.opacity=o;A.steht=true}
 else await anim(2300,u=>{const k=Math.sin(Math.PI*Math.min(1,u*1.02))**.8||0;V.modell.position.z=.5*k;V.neigung(-.16*k,.42*k*Math.sin(u*Math.PI*2),.04*k*Math.sin(u*Math.PI*2))});if(id!==lauf_)return;V.modell.position.z=0;if(!A.steht)V.neigung(0,0,0);bildAuf();await warte(350);if(id!==lauf_)return;sieg(3)}

// ---------- Geschafft ----------
const LOB=['Geschafft!','Schön gefaltet!','Sehr sauber!','Klasse!','Wunderschön!'];
function sieg(st){const f=A.typ==='f';let neu=false;gsWert=st;Etappe.sieg(isDaily(level));
 if(isDaily(level))save.daily[level]=Math.max(save.daily[level]||0,st);else if(!isFree(level)){neu=!save.stars[level];save.stars[level]=Math.max(save.stars[level]||0,st);save.max=Math.max(save.max,level+1);save.level=Math.min(level+1,save.max)}
 store();if(LevelMap.isOpen)return;const w=$('win');$('wst').hidden=false;[...$('wst').children].forEach((s,k)=>{s.className=k<st?'on':'';s.style.animationDelay=200+k*240+'ms';s.classList.add('show');if(k<st)setTimeout(()=>!w.hidden&&Snd('ding',{rate:1+k*.12}),200+k*240)});
 $('wint').textContent=isDaily(level)?'Tagesrätsel gelöst!':f?'Wunderschön!':st<3?'Geschafft!':LOB[level%5];$('winp').hidden=!f;$('winp').textContent=f?DEIN[A.name]+' ist fertig. In deiner Sammlung: '+FOLGE.filter(k=>save.fig[k]).length+' von 24.':'';$('wbild').hidden=!f;
 Etappe.hide(w);if(!isFree(level)&&!isDaily(level))Etappe.show({box:w,worlds:WORLDS,level,stars:n=>save.stars[n]||0,first:neu});$('again').hidden=st===3&&!f;w.hidden=false;$('next').focus({preventScroll:true})}

// ---------- Tipps ----------
async function tipp(){if(!A||ruhe||gsWon||A.typ==='f')return;if(A.typ==='s')return lochTipp();Snd('tap');if(A.tipps>=Tipps.MAX)return loesung();A.tipps++;const id=lauf_;let n=0;while(A.hist.length&&!(aufWeg()&&A.hist.length<A.loes.length)){await zurueck(n++>0);if(id!==lauf_)return}
 if(n)toast('So ging es nicht auf. Hier geht es weiter.');knoepfe();const z=A.zug[A.hist.length];winkAn(z[0],z[1],{weit:.62,pause:700})}
// Nach drei Tipps darf man zusehen und faltet dann selbst (ein Stern)
async function loesung(){const id=lauf_;ruhe=true;winkAus();A.gezeigt=true;A.zeigt=true;toast('So geht es. Danach bist du dran.');while(A.hist.length){await zurueck(true);if(id!==lauf_)return}ruhe=true;
 for(const[p,q]of A.zug){await warte(450);if(id!==lauf_)return;const g=K.mitte(p,q),S=A.S,h=A.h;Snd(zwei('zieh',3));await anim(900,u=>V.bieg(S,h,p,mische(p,q,sanft(u)),{r:.13*(1-u*u)}));if(id!==lauf_)return;A.hist.push({S,h,g});Snd(zwei('falz',3));lege(K.falte(S,g));wach()}
 await warte(1300);if(id!==lauf_)return;while(A.hist.length){await zurueck(true);if(id!==lauf_)return}A.zeigt=false;knoepfe();ruhe=false}

// ---------- Laden ----------
const BLATT={kirsch:['#f7c3cd','#e58aa0'],bambus:['#a9c46a','#6f8f3c'],ahorn:['#d8542c','#e39a34'],abend:['#d98a5a','#b3563a'],schnee:['#e58aa0','#c23c58'],nacht:['#c9c2e8','#8f86c4']};
const blatt=(k,f)=>{const s=k==='bambus'?'M2 22C8 16 16 6 30 2C26 14 14 22 2 22Z':k==='ahorn'?'M16 2L19 11L29 9L22 16L26 26L16 20L6 26L10 16L3 9L13 11Z':'M16 3C25 6 28 17 16 29C4 17 7 6 13 3L16 7Z';return`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><path fill='${f}' d='${s}'/></svg>`)}")`};
// Zum Fertigwerden weht ein Schwung Blätter über das Brett
function streue(n){if(slow)return;const k=document.documentElement.dataset.welt||'kirsch',b=document.createElement('div');b.className='streu';for(let i=0;i<n;i++){const e=document.createElement('i'),g=14+Math.random()*16;e.style.cssText=`left:${Math.random()*100}%;width:${g}px;height:${g}px;--x:${(Math.random()*.6-.1)*60|0}vw;--r:${(Math.random()*900-450)|0}deg;animation-duration:${1.7+Math.random()*1.3}s;animation-delay:${Math.random()*.5}s`;e.style.backgroundImage=blatt(k,BLATT[k][i%2]);b.append(e)}$('stage').append(b);setTimeout(()=>b.remove(),3600)}
function wind(k){const w=$('wind');if(w.dataset.k===k)return;w.dataset.k=k;w.innerHTML='';BLATT[k].forEach((f,i)=>{const e=document.createElement('i');e.style.setProperty('--bl',blatt(k,f));e.style.left=[18,72][i]+'%';e.style.animationDuration=[17,23][i]+'s';e.style.animationDelay=[-4,-14][i]+'s';w.append(e)})}
function kopf(a,b){$('lvl').textContent=a;$('lvlz').textContent=b||''}
function garten(i){const k=WELT[i][1];document.documentElement.dataset.welt=k;Scene.set(bild(k));wind(k)}
function load(n){$('win').hidden=true;Coach.stop();lauf_++;hand=null;W=null;gsWon=false;level=n;V.modell.position.z=0;V.neigung(0,0,0);L.glanz=null;if(!isFree(n)&&!isDaily(n))save.level=n;local();szeneAus();
 const w=welt(n);garten(w);const P=WELT[w][4];
 if(isFree(n)){const f=save.free,a=f.a||'kranich';if(FIG[a]){kopf(FIG[a].name,'');return starteFigur(a,f.p==='auto'||!f.p?null:f.p)}if(a[0]==='s'){kopf('Lochmuster','');return starteSchnitt(Schnitt.level(+a[1],n%99991),!f.p||f.p==='auto'?P[n%3]:f.p)}const L_=nachK[FSTUFE[+a]]||nachK[3];kopf('Freies Spiel','');return starteForm(FORMEN.mehr[L_[Math.floor(Math.random()*L_.length)]],!f.p||f.p==='auto'||f.p==='weiss'?P[n%3]:f.p)}
 if(isDaily(n)){kopf('Tagesrätsel','');if(n%3===1)return starteSchnitt(Schnitt.level(2,n),P[n%3]);return starteForm(FORMEN.mehr[streu(n,FORMEN.mehr.length)],P[n%3])}
 const g=figur(n);if(g){kopf('Level '+n,FIG[g].name);starteFigur(g,n>250?['kirsch','stern','gruen','ahorn','nacht','wellen','rosa','karo'][n/10%8]:null)}
 else{kopf('Level '+n,WORLDS.find(w=>n<=w.to).name);const st=lochStufe(n);if(st>=0)starteSchnitt(Schnitt.level(st,n),P[(n>>2)%3]);else starteForm(form(n),P[n%3])}
 lehre(n)}
function lehre(n){const R=()=>$('stage').getBoundingClientRect(),id=lauf_;
 if(n===1&&!save.stars[1]){winkAn(A.zug[0][0],A.zug[0][1],{weit:.45,pause:900});setTimeout(()=>{if(id===lauf_&&!LevelMap.isOpen&&!Coach.seen('origami'))Coach.run('origami',[{id:'falt',at:()=>{const p=V.proj([-1,-1.0]),r=R();return{x:r.left+G.x,y:r.top+p[1]}},tip:'bottom',text:'Zieh die Ecke über das Papier, bis sie in die gestrichelte Linie passt.'}])},700)}
 else if(A.typ==='s'&&!isFree(n)&&!save.loch){save.loch=1;setTimeout(()=>{if(id===lauf_&&!LevelMap.isOpen&&!Coach.seen('origami-loch'))Coach.run('origami-loch',[{id:'loch',at:()=>{const p=V.proj(A.L.ziel[0]),r=R();return{x:r.left+p[0],y:r.top+p[1]}},tip:'bottom',text:'Tippe auf einen Punkt, das stanzt ein Loch durch alle Lagen. Aufgefaltet soll das Papier so aussehen wie oben.'}])},650+A.L.F.length*740+500)}
 else if(n===3&&!save.stars[3])setTimeout(()=>{if(id===lauf_&&!LevelMap.isOpen&&!Coach.seen('origami-figur'))Coach.run('origami-figur',[{id:'fig',at:()=>{const r=R(),p=V.proj([0,-1]);return{x:r.left+G.x,y:r.top+p[1]}},tip:'bottom',text:'Jetzt entsteht eine Figur. Zieh immer das Stück, das sich bewegt.'}])},900)}
$('greif').addEventListener('pointerdown',()=>{Coach.did('falt');Coach.did('fig');Coach.did('loch')});

// ---------- Menüs ----------
$('next').onclick=()=>{$('win').hidden=true;Snd('tap');if(isFree(level)){if(FIG[save.free.a||'kranich'])return openFree();return load(FREE+Math.floor(Math.random()*1e6))}if(isDaily(level))return openMap();if(WORLDS.some(w=>w.to===level))return openMap({level,stars:save.stars[level]||0});load(level+1)};
$('again').onclick=()=>{$('win').hidden=true;Snd('tap');nochmal()};
function nochmal(){const a=A;lauf_++;gsWon=false;V.modell.position.z=0;V.neigung(0,0,0);L.glanz=null;if(a.typ==='f')starteFigur(a.name,a.papier);else if(a.typ==='s')starteSchnitt(a.L,a.papier);else starteForm(a.o,a.papier)}
$('undo').onclick=async()=>{if(!A||ruhe||gsWon||!A.hist.length)return;if(A.typ==='s'){A.hist.pop();Snd('zurueck');lochNeu();knoepfe();return wach()}const id=lauf_;await zurueck();if(id!==lauf_||A.typ!=='f')return;while(A.i>0&&A.f.steps[A.i].um&&A.hist.length){await zurueck(true);if(id!==lauf_)return}weiterFigur()};
$('neu').onclick=async()=>{if(!A||ruhe||gsWon||!A.hist.length)return;const id=lauf_,t=A.tipps,g=A.gezeigt;Snd('auf');if(A.typ==='f')return nochmal();if(A.typ==='s'){A.hist=[];lochNeu();knoepfe();return wach()}while(A.hist.length){await zurueck(true);if(id!==lauf_)return}A.tipps=t;A.gezeigt=g;knoepfe()};
$('hint').onclick=tipp;
{const real=document.createElement('button');real.hidden=true;document.body.appendChild(real);Sound.button(real);const show=()=>{const l=real.getAttribute('aria-label')||'',m=/Ton aus/.test(l)?2:/Nur/.test(l)?1:0;$('snd').innerHTML=$('i-ton'+m).innerHTML+['Musik','Töne','Stumm'][m];$('snd').setAttribute('aria-label',l)};show();$('snd').onclick=()=>{real.click();show()}}
const fbild=k=>`../art/origami/f-${k}.webp`;
function openMap(celebrate){const td=DAILY+today(),ds=save.daily[td]||0;
 LevelMap.open({title:'Levelkarte',worlds:WORLDS,stars:n=>save.stars[n]||0,max:save.max,current:Math.min(save.max,isDaily(level)||isFree(level)?save.level:celebrate?level+1:gsWon?save.level:level),
  special:n=>{const g=figur(n);return g?{kind:'end',img:fbild(g)}:null},daily:{title:'Tagesrätsel',text:ds?`${ds} von 3 Sternen geschafft`:'Heute noch offen',done:!!ds,onClick:()=>load(td)},celebrate,free:{onClick:()=>openFree()},onPick:n=>load(n)})}
// Sammlung: jede fertige Figur steht auf ihrem Brett, die anderen warten noch
function sammlung(){if($('samm'))return;GameStart.hide();const d=document.createElement('div'),n=FOLGE.filter(k=>save.fig[k]).length;d.id='samm';d.setAttribute('role','dialog');d.setAttribute('aria-label','Sammlung');d.innerHTML=`<header class="bar"><span class="huelle"><button class="btn"><i class="ar" aria-hidden="true"></i>Zurück</button></span><div class="ttl"><span class="zettel"><span class="innen"><b>Sammlung</b><span id="samz">${n} von 24 Figuren</span></span></span></div><span class="gegen" aria-hidden="true"></span></header><div class="regal"></div>`;
 const R=d.lastChild;FOLGE.forEach((k,i)=>{const da=save.fig[k],b=document.createElement('button');b.className=da?'da':'zu';b.innerHTML=`<span class="b"><img alt="" src="${fbild(k)}"></span><b></b>`;b.lastChild.textContent=da?FIG[k].name:'Level '+figPos[i];b.disabled=!da;b.onclick=()=>{Snd('tap');d.remove();save.free={...save.free,a:k,p:'auto'};load(FREE+Math.floor(Math.random()*1e6))};R.append(b)});
 d.querySelector('.btn').onclick=()=>{Snd('tap');sammZu()};document.body.append(d)}
function sammZu(){const d=$('samm');if(!d)return false;d.remove();GameStart.show();return true}
$('back').onclick=()=>{if(sammZu())return;store();if(parent!==window)parent.postMessage('spielkiste:home','*');else location.href='../index.html'};
const pbild={};const pimg=id=>pbild[id]||(pbild[id]=Papier.bild(id,128).toDataURL('image/jpeg',.85));
const lochProbe=i=>pbild['l'+i]||(pbild['l'+i]=(()=>{const l=Schnitt.level([0,1,3][i],[7,12,31][i]);return lochBild(['kirsch','wellen','gruen'][i],l.ziel.flatMap(p=>Schnitt.loecher(l.Z[l.F.length],p,l.r)),l.form,200).toDataURL()})());
function openFree(){const f=save.free;FreePlay.open({title:'Freies Spiel',intro:' ',value:{a:f.a||'kranich',p:f.p||'auto'},groups:[
  {id:'a',label:'Was möchtest du falten?',pics:true,def:'kranich',choices:[...FOLGE].reverse().map(k=>({v:k,t:FIG[k].name,img:fbild(k)})).concat([['0','Form, leicht'],['1','Form, mittel'],['2','Form, schwer'],['3','Form, knifflig']].map(([v,t])=>({v,t,img:`../art/origami/form${v}.webp`})),[['s0','Lochmuster, leicht'],['s1','Lochmuster, mittel'],['s3','Lochmuster, knifflig']].map(([v,t],i)=>({v,t,img:lochProbe(i)})))},
  {id:'p',label:'Papier',pics:true,def:'auto',choices:[{v:'auto',t:'Passend',img:'../art/origami/bunt.webp'},...Object.entries(Papier.M).map(([k,m])=>({v:k,t:m.n,img:pimg(k)}))]}],
  map:()=>openMap(),onStart:v=>{save.free={...save.free,a:v.a,p:v.p};local();load(FREE+Math.floor(Math.random()*1e6))}})}
addEventListener('resize',()=>{layout();szeneNeu&&szeneNeu()});new ResizeObserver(layout).observe($('feld'));document.addEventListener('visibilitychange',()=>{if(!document.hidden)wach()});
Sound.song({bpm:60,mel:[76,0,0,77,76,0,72,0,71,0,69,0,0,0,0,0,72,0,71,0,0,69,0,0,65,0,0,64,0,0,0,0],bass:[45,52,41,48,43,50,40,47]});

// ---------- Startbild ----------
// Der Kranich aus dem Spiel schlägt ruhig mit den Flügeln, davor ein Streifen Papier, der sich mit dem Namen auffaltet
let szeneNeu=null;const quer=()=>innerWidth>innerHeight*1.15;
function szeneAus(){if(!szeneAn)return;szeneAn=false;szeneNeu=null;CV.removeAttribute('style');$('stage').insertBefore(CV,cu);V.boden.visible=true;V.neigung(0,0,0)}
function szene(c,el){el.classList.add('sb');const sb=document.createElement('button');sb.type='button';sb.className='gs-weg gs-samm';sb.innerHTML='<i class="ic" aria-hidden="true"></i><b>Sammlung</b>';sb.onclick=()=>{Snd('tap');sammlung()};el.querySelector('.gs-wege').append(sb);lauf_++;hand=null;szeneAn=true;V.boden.visible=false;const x=c.getContext('2d'),f=FIG.kranich;let S=f.start();for(const s of f.steps)S=s.tu(S);const h=K.hoehen(S);nimmPapier('stern');V.tusche(null);V.loecher(null);V.knicke(S);L.faltung=null;let w=0,H=0,q=1,ks=0,t0=0,last=0;
 let szeneMass={},fertig=false,schatten=null;const mess=()=>{w=innerWidth;H=innerHeight;q=window.Perf?Perf.dpr(2):Math.min(2,devicePixelRatio||1);c.width=Math.round(w*q);c.height=Math.round(H*q);const li=el.querySelector('.gs-list').getBoundingClientRect(),oben=70,unten=li.top||H*.66;ks=Math.min(w*(quer()?.6:1),(unten-oben)*.95,760);V.groesse(ks,ks,q);V.blick({x:.03,y:-.02,px:ks/2,py:ks*.5,e:ks*.74,neig:0});szeneMass={oben,unten};CV.style.cssText=`left:${w/2-ks/2}px;top:${oben+(unten-oben)*.40-ks/2}px;right:auto;bottom:auto;width:${ks}px;height:${ks}px`;fertig=false;schatten=null};mess();szeneNeu=mess;
 // Der Kranich bleibt in seiner eigenen Leinwand, die nur verschoben wird. Schatten und Namensstreifen werden nach dem Auffalten nicht mehr neu gemalt
 el.insertBefore(CV,c.nextSibling);
 // weicher Schatten durch Verkleinern, weil ältere iPads keinen Filter auf Leinwänden können
 const malSchatten=()=>{const o=document.createElement('canvas');o.width=o.height=64;const g=o.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(CV,0,0,64,64);g.globalCompositeOperation='source-in';g.fillStyle='rgba(40,22,8,.42)';g.fillRect(0,0,64,64);return o};
 const lauf=t=>{if(!el.isConnected||!szeneAn)return;requestAnimationFrame(lauf);if(document.hidden||window.Hilfe&&Hilfe.isOpen||t-last<30&&t0)return;last=t;t0=t0||t;const T=(t-t0)/1000,{oben,unten}=szeneMass,ky=oben+(unten-oben)*.40-ks/2;
  V.fluegel(S,h,f.fluegel,slow?1:.98+.2*Math.sin(T*1.6));V.neigung(.55,slow?.5:.5+.12*Math.sin(T*.5),0);V.malen();CV.style.transform=`translate3d(0,${slow?0:Math.sin(T*1.5-.6)*5}px,0)`;
  if(fertig)return;if(!schatten)schatten=malSchatten();x.setTransform(q,0,0,q,0,0);x.clearRect(0,0,w,H);x.drawImage(schatten,w/2-ks/2+20,ky+58,ks,ks);streifen(x,w/2,unten-Math.min(64,(unten-oben)*.13)-16,Math.min(w*.84,440),Math.min(104,(unten-oben)*.22),slow?9:T);fertig=T>1.6||slow};lauf.immer=true;requestAnimationFrame(lauf);document.fonts&&document.fonts.ready.then(()=>{last=0;fertig=false})}
let nameBild=null;
function streifen(x,mx,my,b,h,T){const N=6,q=2;if(!nameBild||nameBild.w!==b||nameBild.f!==document.fonts.check('800 40px Spielschrift')){const n=document.createElement('canvas');n.width=b*q;n.height=h*q;const g=n.getContext('2d');g.scale(q,q);const p=Papier.bild('innen',512);for(let i=0;i<b;i+=256)g.drawImage(p,i,0,256,256);g.fillStyle='#a5302a';g.fillRect(0,5,b,3);g.fillRect(0,h-8,b,3);let z=h*.72;g.font=`800 ${z}px Spielschrift,serif`;z*=Math.min(1,b*.84/g.measureText('Origami').width);g.font=`800 ${z}px Spielschrift,serif`;g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle='#2a1a12';g.fillText('Origami',b/2,h/2+z*.27);n.w=b;n.f=document.fonts.check('800 40px Spielschrift');nameBild=n}
 // Ziehharmonika: zuerst eng gefaltet, dann öffnet sie sich zur Mitte hin
 const auf=1-Math.pow(1-klemm((T-.25)/1.1,0,1),3),w=Math.acos(klemm(.12+.873*auf,0,1)),pb=b/N*Math.cos(w),x0=mx-pb*N/2;x.save();x.shadowColor='rgba(40,22,8,.5)';x.shadowBlur=22;x.shadowOffsetY=12;x.shadowOffsetX=5;x.fillStyle='#eadfc6';x.fillRect(x0+2,my-h/2+3,pb*N-4,h-6);x.restore();
 for(let i=0;i<N;i++){const l=i%2?1:-1,d=Math.sin(w)*h*.10;const X=x0+i*pb;x.save();x.transform(1,l*d/Math.max(1,pb),0,1,X,my-h/2-(l>0?d/2:-d/2));x.drawImage(nameBild,i*b/N*q,0,b/N*q,h*q,0,0,pb+.5,h);x.fillStyle=i%2?`rgba(70,40,15,${.05+.16*Math.sin(w)})`:`rgba(255,255,255,${.05+.12*Math.sin(w)})`;x.fillRect(0,0,pb+.5,h);const g=x.createLinearGradient(0,0,pb,0);g.addColorStop(0,'rgba(80,45,15,.16)');g.addColorStop(.1,'rgba(80,45,15,0)');g.addColorStop(.9,'rgba(80,45,15,0)');g.addColorStop(1,'rgba(80,45,15,.13)');x.fillStyle=g;x.fillRect(0,0,pb+.5,h);x.restore()}}

// ---------- Anleitung ----------
// Kleine Fassung des Faltens: Falten [von, nach], jede klappt nacheinander um und bleibt kurz liegen
function vorfuehr(F,id,o={}){let S=o.start?o.start():K.start();const Z=[S],Gs=[];for(const f of F){const g=f.g||K.mitte(...f);S=f.tu?f.tu(S):K.falte(S,g);Z.push(S);Gs.push(g)}const zu=o.ziel?o.ziel():S,um=o.linie===false?[]:K.randkanten(zu),D=1.5,LG=F.length*D+1.6;
 return(c,t,w,h)=>{const T=t<0?LG-1:t%LG,i=Math.min(F.length,Math.floor(T/D)),u=Math.min(w,h)*(o.gross||.39),r=T-i*D;const bret=Math.min(w,h)*.94;if(BI.complete&&BI.naturalWidth){c.save();c.shadowColor='rgba(30,16,6,.5)';c.shadowBlur=14;c.shadowOffsetY=5;c.drawImage(BI,w/2-bret/2,h/2-bret/2,bret,bret);c.restore()}
  const oy=h/2+(o.dy||0)*u;let a=Z[i];if(i<F.length&&r>.35){const k=sanft(klemm((r-.35)/.9,0,1)),N=Z[i+1],ci=Math.cos(Math.PI*k);a=N.map(l=>{if(!l.m)return{...l,T:l.T0};const g=Gs[i],T=l.T0,n=g.n,fk=(1-ci);/* Klappen von oben gesehen: Abstand zur Faltlinie schrumpft und wächst drüben wieder */const M=[1-fk*n[0]*n[0],-fk*n[0]*n[1],-fk*n[0]*n[1],1-fk*n[1]*n[1],fk*g.d*n[0],fk*g.d*n[1]];return{...l,T:K.mal(Math.abs(ci)<.02?M.map((v,j)=>j<4?v+.001:v):M,T)}})}
  schattenflach(c,Z[i<F.length&&r>.35?i+1:i]&&a,id,w/2,oy,u,{q:1.5});if(um.length){c.save();c.lineJoin='round';for(const z of um)for(const[f,b,d]of[['rgba(38,18,8,.55)',4,[]],['#fff3d6',2.2,[8,6]]]){c.strokeStyle=f;c.lineWidth=b;c.setLineDash(d);c.beginPath();z.forEach((p,j)=>j?c.lineTo(w/2+p[0]*u,oy-p[1]*u):c.moveTo(w/2+p[0]*u,oy-p[1]*u));c.closePath();c.stroke()}c.restore()}
  if(o.nach)o.nach(c,T,w,h,u)}}
// Lochmuster vorführen: zufalten, stanzen, auffalten
function vorloch(F,ps,f,id){const Z=[K.start()];for(const g of F)Z.push(K.falte(Z[Z.length-1],g));const n=F.length,E=Z[n],M=ps.map(p=>Schnitt.loecher(E,p,.15)),D=1.1,t1=n*D,t2=t1+ps.length*.7+.5,t3=t2+n*D,LG=t3+2.2;
 const klapp=(i,k)=>Z[i+1].map(l=>{if(!l.m)return{...l,T:l.T0};const g=F[i],q=g.n,c=Math.cos(Math.PI*k),h=1-(Math.abs(c)<.02?.02:c);return{...l,T:K.mal([1-h*q[0]*q[0],-h*q[0]*q[1],-h*q[0]*q[1],1-h*q[1]*q[1],h*g.d*q[0],h*g.d*q[1]],l.T0)}});
 return(c,t,w,h)=>{const T=t<0?LG-.5:t%LG,u=Math.min(w,h)*.39,b=Math.min(w,h)*.94;if(BI.complete&&BI.naturalWidth){c.save();c.shadowColor='rgba(30,16,6,.5)';c.shadowBlur=14;c.shadowOffsetY=5;c.drawImage(BI,w/2-b/2,h/2-b/2,b,b);c.restore()}let S,z=0;const s=v=>sanft(klemm(v,0,1));
  if(T<t1){const i=Math.floor(T/D);S=klapp(i,s((T-i*D-.3)/.7))}else if(T<t2){S=E;z=Math.min(ps.length,Math.floor((T-t1)/.7+.3))}else{z=ps.length;if(T<t3){const j=Math.floor((T-t2)/D),i=n-1-j;S=klapp(i,1-s((T-t2-j*D)/.8))}else S=Z[0]}
  schattenflach(c,S,id,w/2,h/2,u,{q:1.5,loch:{M:M.slice(0,z).flat(),f}});if(T>=t1&&T<t2)ps.forEach((p,i)=>{if(i<z)return;c.fillStyle='rgba(38,18,8,.6)';c.beginPath();c.arc(w/2+p[0]*u,h/2-p[1]*u,6,0,7);c.fill();c.fillStyle='#fff3d6';c.beginPath();c.arc(w/2+p[0]*u,h/2-p[1]*u,4,0,7);c.fill()})}}
function teile(){const hd=FIG.hund.steps.slice(0,3),e=[1,1],m=[0,0];return[
 {t:'Zieh eine Ecke oder eine Kante über das Papier. Lass los, wenn sie richtig liegt.',mal:vorfuehr([[e,m]],'kirsch')},
 {t:'Das Papier muss genau in die gestrichelte Linie passen.',mal:vorfuehr([[e,m],[[-1,1],m]],'stern')},
 {t:'Oben steht, wie viele Faltungen du hast. Gehen sie nicht auf, nimmst du eine zurück.',mal:vorfuehr([[[-1,0],[1,0]],[[0,1],[0,-1]]].map(f=>f),'gruen')},
 {n:'Mit Muster',t:'Zeigt das Bild oben Muster und helles Papier, muss beides stimmen.',mal:vorfuehr([[e,m],[[-1,-1],m]],'wellen')},
 {n:'Lochmuster',t:'Tippe auf die Punkte und stanze Löcher durch das gefaltete Papier. Aufgefaltet soll es so aussehen wie das Bild oben.',mal:vorloch([K.mitte([1,0],[-1,0]),K.mitte([0,-1],[0,1])],[[-.3,.3],[-.7,.7]],'bluete','kirsch')},
 {t:'Ein Loch zu viel? Tippe noch einmal darauf, dann schließt es sich.',mal:vorloch([K.mitte([1,-1],[-1,1])],[[-.45,.35]],'herz','wellen')},
 {n:'Figuren',t:'Hier hebt sich immer das Stück, das du als Nächstes ziehst. Fertige Figuren stehen in deiner Sammlung.',mal:vorfuehr(hd.map(s=>{const f=[s.p,s.q];f.g=K.mitte(s.p,s.q);f.tu=s.tu;return f}),'braun',{start:FIG.hund.start,linie:false,gross:.44,dy:-.1})},
 {n:'Tipp',t:'Die richtige Ecke hebt sich von selbst. Drei Tipps hast du, jeder kostet einen Stern.',mal:(()=>{const S=K.start(),Z=K.falte(S,K.mitte([1,-1],[0,1]));return vorfuehr([[[1,-1],[0,1]]],'ahorn')})()}]}
const anleitung=()=>{Hilfe.open({bg:bild('kirsch'),teile:teile()})};

// ---------- Los ----------
const zumLevel=()=>load(save.level);level=save.level;
GameStart.open({szene,title:'Origami',bg:()=>bild('kirsch'),label:()=>({t:save.max>1?'Weiterspielen':'Spielen',sub:'Level '+(gsWon||isDaily(level)||isFree(level)?save.level:level)}),
 play:zumLevel,resume:()=>{if(A&&!gsWon&&!isDaily(level)&&!isFree(level)){szeneAus();lauf_++;const a=A;if(a.typ==='s')return starteSchnitt(a.L,a.papier,a.hist.length<a.L.ziel.length?a:{...a,hist:[]});nimmPapier(a.papier);A.gang=null;while(A.hist.length&&!A.S)A.S=A.hist.pop().S;lege(A.S);if(a.typ==='p')griffe();layout();blickAuf(true);knoepfe();ruhe=false;if(a.typ==='f')weiterFigur();else if(a.hist.length>=a.loes.length)voll();return}zumLevel()},
 eigen:()=>!!$('samm'),begin:()=>szeneAus(),map:()=>openMap(),hilfe:anleitung,
 daily:()=>{const td=DAILY+today(),ds=save.daily[td]||0;return{text:ds?'Heute geschafft':'Heute noch offen',done:!!ds,onClick:()=>load(td)}},free:()=>openFree()});
if(location.hash==='#test')window.__og={V,K,save,load,A:()=>A,G:()=>G,won:()=>gsWon,ruhe:()=>ruhe,figur,falteRaetsel,stanze,lochStufe,form,ersatz,figPos,sammlung,streue,tipp,loesung,openFree,anleitung,FOLGE,FP,lege,layout,schattenflach,vorfuehr,nimmPapier};
}
