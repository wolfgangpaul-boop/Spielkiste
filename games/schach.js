// Schachmeister: Rätsel auf der Levelkarte, eigene Brettaufgaben, ganze Partien in acht Spielarten und Rätselsturm.
// Rechnen: schach-kern.js (Rätsel, eigene Aufgaben) und schach-spiel.js (Partien, Computergegner). Hier: Brett malen, Ablauf, Menüs.
{
const $=id=>document.getElementById(id),K=SK;
const KEY='spielkiste.schach.'+(localStorage.getItem('spielkiste.profile')||'').replace(/"/g,'');
const DAILY=1e5,FREE=1e7,isDaily=n=>n>=DAILY&&n<FREE,isFree=n=>n>=FREE;
const slow=matchMedia('(prefers-reduced-motion: reduce)').matches;
const save=Object.assign({level:1,max:1,stars:{},daily:{},free:{},par:null,pw:{},elo:0,elon:0,sturm:0,ohne:0,blind:0,mei:{},auf:null,vers:{},siege:{},mode:'lv',seen:{},gefragt:0},(()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}})());
const geloest=()=>Object.keys(save.stars).filter(k=>save.stars[k]>0).length;
function local(){try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}}
function store(){local();if(parent!==window)parent.postMessage({t:'spielkiste:save',game:'schach',save:{level:save.level,max:save.max,stars:save.stars,daily:save.daily},score:geloest()},'*')}
const today=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
const warte=ms=>new Promise(r=>setTimeout(r,slow?ms*.5:ms));

// ---------- Welten ----------
const SAETZE=['holz','marmor','eis','gold'],SATZN={holz:'Holz',marmor:'Marmor',eis:'Eis',gold:'Gold'};
const WELT=[['Kaminstube','#8a4a28'],['Bibliothek','#7a5a34'],['Försterhaus','#5f6a3a'],['Rosengarten','#9a5a6a'],['Säulenhalle','#4a8a78'],['Königssaal','#2f6a5a'],['Winterwald','#5f8fb0'],['Eispalast','#4a86c0'],['Polarnacht','#3a5a98'],['Schatzkammer','#a8803a'],['Sternwarte','#5a4a90'],['Thronsaal','#7a3a6a']];
const bild=i=>`../art/schach/tisch${i}.webp`;
const WORLDS=WELT.map((w,i)=>({name:w[0],from:i*30+1,to:i*30+30,color:w[1],bg:bild(i)})).concat([{name:'Meisterklasse',from:361,to:1e9,color:'#6a4a8a',bg:bild(11),bgs:WELT.map((_,i)=>bild((i+9)%12))}]);
const welt=n=>isDaily(n)?n%12:n>360?(9+Math.floor((n-361)/20))%12:Math.floor((n-1)/30);
const satzVon=w=>SAETZE[Math.floor(w/3)];

// ---------- Bilder ----------
const IM={};
function lade(name){let e=IM[name];if(!e){e=IM[name]=new Image();e.onload=()=>{e.ok=true;if(/^f/.test(name)&&G.q)klein(name);unten_=1;wach()};e.src='../art/schach/'+name+'.webp'}return e}
const ART='PNBRQKXS';
// Kleine Figur für Leisten und Knöpfe, aus demselben Bild wie auf dem Brett
const mini=(c,h,satz=V.satz)=>{const s=h/.88,x=ART.indexOf(c.toUpperCase()),y=c>'a'?1:0;return`<i class="fg" style="width:${(s*.56).toFixed(1)}px;height:${h}px;background:url(../art/schach/fig-${satz}.webp) ${(-(x+.22)*s).toFixed(1)}px ${(-(y+.01)*s).toFixed(1)}px/${8*s}px ${2*s}px"></i>`};

// ---------- Brett ----------
const HOCH=.829; // Reihenhöhe im Verhältnis zur Feldbreite (Kamera schräg von oben)
const V={N:8,satz:'holz',flip:false,fig:[],licht:new Map(),extra:null,letzt:[],schach:-1,wahl:-1,tipp:-1,sicht:1,funken:[],staub:[],flug:[]};
const cv=$('cv'),cx=cv.getContext('2d'),cu=$('cu'),cux=cu.getContext('2d');let unten_=1,G={u:40,x:0,y:0},an=0,raf=0,tAlt=0;
function layout(){const r=$('stage').getBoundingClientRect(),f=$('feld').getBoundingClientRect(),q=window.Perf?Perf.dpr(2.5):Math.min(devicePixelRatio||1,2.5);if(!r.width||!f.height)return;
 const W=Math.round(r.width*q),H=Math.round(r.height*q);for(const e of[cv,cu])if(e.width!==W||e.height!==H){e.width=W;e.height=H}
 const N=V.N,u=Math.min((f.width-2)/(N+1.15),(f.height-6)/((N+1.1)*HOCH+.72),r.width>700?104:76);
 G={u,q,W:r.width,H:r.height,x:f.left-r.left+f.width/2,y:f.top-r.top+f.height/2+u*.26};unten_=1;wach()}
// Figurenbilder einmal in genau der Größe auf dem Schirm vorrechnen, damit beim Ziehen und Schlagen nichts mehr umgerechnet wird
const KB=new Map();
function klein(name){const im=IM[name];if(!im||!im.ok)return null;const n=name[1]==='i'?8:6,z=Math.max(8,Math.round(1.6*1.09*G.u*G.q));let k=KB.get(name);if(k&&k.z===z)return k;const c=k?k.c:document.createElement('canvas'),m=im.width/n,h=Math.round(im.height/m);c.width=n*z;c.height=h*z;const x=c.getContext('2d');x.imageSmoothingQuality='high';for(let j=0;j<h;j++)for(let i=0;i<n;i++)x.drawImage(im,i*m,j*m,m,m,i*z,j*z,z,z);k={c,z};KB.set(name,k);return k}
const anz=i=>{const N=V.N,x=i%N,y=(i-x)/N;return V.flip?[N-1-x,N-1-y]:[x,y]};
const mitte=i=>{const[x,y]=anz(i);return[G.x+(x-(V.N-1)/2)*G.u,G.y+(y-(V.N-1)/2)*HOCH*G.u]};
function feldBei(px,py){const N=V.N,x=Math.floor((px-G.x)/G.u+N/2),y=Math.floor((py-G.y)/(HOCH*G.u)+N/2);if(x<0||y<0||x>=N||y>=N)return-1;return V.flip?(N-1-y)*N+N-1-x:y*N+x}
function sprite(c,k,satz,x,y,u,o={}){let im=lade('fig-'+satz);if(!im.ok)return;if(c===cx)im=klein('fig-'+satz).c;const s=im.height/2,j=ART.indexOf(k.toUpperCase()),r=k>'a'?1:0,g=1.6*1.09*(o.g||1)*u;if(o.fest){const q=G.q;c.setTransform(1,0,0,1,0,0);c.drawImage(im,j*s,r*s,s,s,Math.round(x*q-s/2),Math.round((y-.312*1.09*u)*q-s/2),s,s);c.setTransform(q,0,0,q,0,0);return}c.save();c.globalAlpha*=o.a??1;c.translate(x,y);if(o.dreh)c.rotate(o.dreh);if(o.sq)c.scale(1+o.sq*.5,1-o.sq);c.drawImage(im,j*s,r*s,s,s,-g/2,-g/2-.312*1.09*(o.g||1)*u,g,g);c.restore()}
// Matter König: vorab gerechnete Bilder vom Kippen bis zum Liegen (schräg auf dem eigenen Feld, berührt keinen Nachbarn)
const FALL=[0,90,165,230,290,340,385,425,470,525,570,620,700,780,870,970,1090],FALLW=[4,9,16,25,36,49,63,77,97];
const fallName=w=>`fall-${V.satz}-${w?'w':'b'}`,fallBild=w=>lade(fallName(w));
function faellt(c,f,x,y,u){const im=klein(fallName(f.c<'a')).c,t=f.fall;let n=0;while(n<FALL.length-1&&FALL[n+1]<=t)n++;const s=im.width/6,g=1.6*1.09*u,w=n<8?(FALLW[n+1]-FALLW[n])*Math.min(1,(t-FALL[n])/(FALL[n+1]-FALL[n]))*Math.PI/180*.6:0;c.save();c.translate(x+u*.06*Math.min(1,t/470),y);if(n<6)c.rotate(w);c.drawImage(im,n%6*s,Math.floor(n/6)*s,s,s,-g/2,-g/2-.312*1.09*u,g,g);c.restore()}
// Ein Feld leuchtet weich als Ganzes
function glanz(c,x,y,u,f,a){const h=HOCH*u,g=c.createRadialGradient(0,0,0,0,0,u*.75);g.addColorStop(0,`rgba(${f},${a})`);g.addColorStop(1,`rgba(${f},${a*.62})`);c.save();c.translate(x,y);c.scale(1,HOCH);c.fillStyle=g;c.fillRect(-u/2+.5,-u/2+.5,u-1,u-1);c.restore()}
const GOLD='255,205,70',ROT='235,60,40',GRUEN='110,200,90',ORANGE='255,120,40';
function brettBild(c,N,satz,x,y,u){const im=lade(`brett-${satz}-${N}`);if(im.ok){const w=(N+1.7)*u,h=w*im.height/im.width;c.drawImage(im,x-w/2,y-h/2,w,h)}}
// Brett und Beschriftung liegen auf einer eigenen Leinwand und werden nur neu gemalt, wenn sich dort etwas ändert
function malUnten(){const c=cux,{u,q}=G,N=V.N;unten_=0;c.setTransform(q,0,0,q,0,0);c.clearRect(0,0,G.W,G.H);c.imageSmoothingQuality='high';brettBild(c,N,V.satz,G.x,G.y,u);
 if(N===8&&u>30){c.fillStyle=V.satz==='eis'?'#f4fbff':'#f3dcae';c.font=`600 ${Math.max(14,Math.round(u*.27))}px Spielschrift,serif`;c.textAlign='center';c.textBaseline='middle';for(let i=0;i<8;i++){const[x]=mitte(i),y=mitte(i*8)[1];c.fillText('abcdefgh'[i],x,G.y+(4+.28)*HOCH*u);c.fillText(8-i,G.x-(4+.28)*u,y)}}}
let untenK='';
function mal(t=performance.now()){const c=cx,{u,q}=G,N=V.N,uk=V.satz+N+V.flip;if(uk!==untenK){untenK=uk;unten_=1}if(unten_)malUnten();c.setTransform(q,0,0,q,0,0);c.clearRect(0,0,G.W,G.H);
 if(V.extra)V.extra(c);
 for(const i of V.letzt)glanz(c,...mitte(i),u,GOLD,.34);
 if(V.schach>=0)glanz(c,...mitte(V.schach),u,ROT,.6);
 for(const[i,[f,a]]of V.licht)glanz(c,...mitte(i),u,f,a*(V.puls===i?.75+.25*Math.sin(t/180):1));
 V.staub=V.staub.filter(p=>t-p.t<p.d);for(const p of V.staub){const z=Math.max(0,(t-p.t)/p.d),w=1-(1-z)**3,r=u*p.r*(.5+w);c.globalAlpha=.5*(1-z);c.drawImage(staubBild(),p.x+p.vx*w*u-r,p.y+p.vy*w*u-z*u*.05-r,2*r,2*r)}c.globalAlpha=1;
 const L=V.fig.map(f=>{const[x,y]=f.p||mitte(f.i);return{f,x,y}}).sort((a,b)=>(a.f.oben||0)-(b.f.oben||0)||a.y-b.y||a.x-b.x);
 for(const{f,x,y}of L){if(!V.sicht&&f.fall==null)continue;let h=(f.h||0);if(f.i===V.wahl&&!f.p)h+=.16+.03*Math.sin(t/260);if(f.hop)h+=Math.abs(Math.sin((t-f.hop)/210*Math.PI/1.6))*.24*Math.max(0,1-(t-f.hop)/2100);if(f.fall!=null&&fallBild(f.c<'a').ok)faellt(c,f,x,y,u);else sprite(c,f.c,f.satz||V.satz,x,y-h*u,u,{a:(f.a??1)*V.sicht,g:f.g||1,sq:f.sq||0,fest:V.sicht===1&&!f.p&&!h&&!f.sq&&(f.a??1)===1&&(f.g||1)===1})}
 V.flug=V.flug.filter(f=>t-f.t<f.d);for(const f of V.flug){const z=(t-f.t)/f.d;if(z>0)sprite(c,f.c,V.satz,f.x+f.vx*z*u,f.y+(f.vy*z-f.hoch*4*z*(1-z)*.8)*u,u,{a:z<.8?1:(1-z)/.2,dreh:f.dreh*z})}
 for(const p of V.funken){const z=Math.max(0,(t-p.t)/p.d);if(z<1)Schein(c,p.x+p.vx*z*u,p.y+(p.vy*z+1.1*z*z)*u,u*p.r*(1-z*.6),p.f,.9*(1-z))}V.funken=V.funken.filter(p=>t-p.t<p.d)}
function wach(ms=0){an=Math.max(an,performance.now()+ms);if(!raf)raf=requestAnimationFrame(lauf)}
// Ein Takt für alles: erst alle Bewegungen weiterrechnen, dann einmal malen. Die Zeit kommt vom Bildschirm, sonst zittert es
function lauf(ts){raf=0;const t=ts||performance.now(),weg=LevelMap.isOpen||document.hidden;for(const b of[...BEW])b(weg?1e12:t);if(weg)return;mal(t);if(t<an||BEW.size||V.funken.length||V.staub.length||V.flug.length||V.fig.some(f=>f.hop&&t-f.hop<2100)||V.puls>=0&&V.licht.has(V.puls)||(V.wahl>=0&&!slow))raf=requestAnimationFrame(lauf)}
function funkeln(i,n=14,f='#ffd873'){if(slow)return;const[x,y]=mitte(i);for(let k=0;k<n;k++){const a=Math.random()*6.28,v=.5+Math.random()*1.2;V.funken.push({x,y:y-G.u*.35,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.8-.7,r:.12+Math.random()*.16,t:performance.now(),d:500+Math.random()*500,f})}wach()}
// Holzklänge in mehreren Fassungen, nie zweimal dieselbe hintereinander
const KL={};function klang(n,o={}){const k={gleit:3,setz:3,schlag:3,weg:2}[n];let i=1+Math.floor(Math.random()*k);if(i===KL[n])i=i%k+1;KL[n]=i;Sound.play(n+i,{rate:.96+Math.random()*.08,...o})}
const STAUB={holz:'238,214,176',marmor:'226,226,218',eis:'240,250,255',gold:'250,222,150'},WUCHT={p:.55,n:.75,b:.75,r:.9,q:1,k:1};
const summ=ms=>{try{navigator.vibrate&&Sound.mode!==2&&navigator.vibrate(ms)}catch(e){}};
// Das Brett federt kaum sichtbar nach (nur verschoben, nichts wird neu gemalt)
function stoss(k){if(slow||!cv.animate)return;for(const e of[cv,cu])e.animate([{translate:'0 0'},{translate:`0 ${(k*G.u*.022).toFixed(1)}px`,offset:.3},{translate:'0 0'}],{duration:170,easing:'ease-out'})}
let stB={};function staubBild(){let c=stB[V.satz];if(!c){c=stB[V.satz]=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,`rgba(${STAUB[V.satz]},1)`);g.addColorStop(1,`rgba(${STAUB[V.satz]},0)`);x.fillStyle=g;x.fillRect(0,0,64,64)}return c}
function stauben(i,k){if(slow)return;const[x,y]=mitte(i),n=Math.round(6+k*7);for(let j=0;j<n;j++){const a=(j+Math.random()*.7)/n*6.28,v=.32+Math.random()*.3*k;V.staub.push({x:x+Math.cos(a)*G.u*.22,y:y+Math.sin(a)*G.u*.16,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.7,r:.13+Math.random()*.12*k,t:performance.now(),d:320+Math.random()*200})}}
// Schlagen in einem Fluss: Kurz bevor die Figur aufsetzt, fliegt die geschlagene zur Seite weg; beim Aufsetzen Holz auf Holz und Staub
function wegstossen(opfer,dx){if(slow)return;const k=wucht(opfer);for(const f of opfer){const[x,y]=mitte(f.i),v=Math.abs(dx)>4?Math.sign(dx):x<G.x?-1:1,weit=(v>0?G.x+G.u*4.9-x:x-G.x+G.u*4.9)/G.u;V.flug.push({c:f.c,x,y,vx:v*weit,vy:.35,hoch:1.35-k*.3,dreh:v*(2.2+weit*.35-k*.5),t:performance.now(),d:360+weit*42})}
 setTimeout(()=>klang('weg',{rate:1.14-k*.2,vol:.35+k*.3}),500)}
const wucht=opfer=>Math.max(.5,...opfer.map(f=>WUCHT[f.c.toLowerCase()]||.5));
function aufprall(i,k){klang('schlag',{rate:1.12-k*.16+Math.random()*.05,vol:.65+k*.35});stoss(.5+k*.5);stauben(i,k);summ(Math.round(8+k*14))}
// Bewegungen: jede Figur hat höchstens eine
const BEW=new Set();
function bewege(ms,f){return new Promise(r=>{const T=slow?Math.min(ms,80):ms;let t0=0;const b=t=>{if(!t0)t0=Math.min(t,performance.now())-8;const z=Math.min(1,Math.max(0,(t-t0)/T));f(z);if(z>=1){BEW.delete(b);r()}};BEW.add(b);wach()})}
const sanft=z=>z*z*(3-2*z);
// Brett ohne Bewegung aufstellen
function stelle(b){V.fig=[];b.forEach((c,i)=>{if(c)V.fig.push({c,i})});wach()}
// Neuer Stand mit Bewegung: hin = {f, t} sagt, welche Figur wohin zieht (f=-1: neu eingesetzt); alles andere findet sich selbst (Rochade, en passant, Explosion)
async function zeige(b,hin,o={}){const alt=V.fig,neu=[],weg=[],da=new Set(),ms=o.ms||230,Z=[];let schlag=false;
 const zug=hin&&hin.f>=0?alt.find(f=>f.i===hin.f):null;
 for(const f of alt){if(f===zug)continue;if(b[f.i]===f.c&&!(hin&&hin.t===f.i&&b[f.i]!==''&&zug)&&!da.has(f.i)){da.add(f.i);neu.push(f)}else weg.push(f)}
 if(zug){da.add(hin.t);const e=b[hin.t];neu.push(zug);Z.push([zug,hin.t,e])}
 b.forEach((c,i)=>{if(!c||da.has(i))return;const j=weg.findIndex(f=>f.c===c);if(j>=0&&!(hin&&weg[j].i===hin.t)){const f=weg.splice(j,1)[0];neu.push(f);Z.push([f,i,c])}else{const f={c,i,a:0};neu.push(f);bewege(260,z=>{f.a=z;f.h=(1-sanft(z))*.8}).then(()=>klang('setz'))}});
 V.fig=neu.concat(weg);schlag=!!(zug&&weg.length&&!o.knall); // einer schlägt: mit Schwung hoch und hart herunter
 if(Z.length&&!schlag&&!o.gezogen&&zug&&zug.c.toLowerCase()!=='n'){const v=mitte(zug.i),n=mitte(hin.t),l=Math.hypot(n[0]-v[0],n[1]-v[1])/G.u;klang('gleit',{rate:1.12-Math.min(.35,l*.05),vol:.55+Math.min(.4,l*.08)})}
 let von=0,ab=false;
 await Promise.all(Z.map(([f,i,e])=>{const v=f.p||mitte(f.i),n=mitte(i),ross=f.c.toLowerCase()==='n',h0=f.h||0;if(f===zug)von=n[0]-v[0];f.i=i;f.oben=1;return bewege(f.p&&o.gezogen?90:ms+Math.min(160,Math.hypot(n[0]-v[0],n[1]-v[1])*.3),z=>{const s=sanft(z);f.p=[v[0]+(n[0]-v[0])*s,v[1]+(n[1]-v[1])*s];if(schlag&&f===zug&&z>.84&&!ab){ab=true;V.fig=V.fig.filter(f=>!weg.includes(f));wegstossen(weg,von)}f.h=o.gezogen?h0*(1-z*z):schlag&&f===zug?.46*(1-(2*z-1)**4):Math.sin(z*Math.PI)*(ross?.62:.03);if(z===1){f.p=null;f.oben=0;f.h=0;if(e)f.c=e}})}));
 if(Z.some(([f,i,e])=>!e))weg.push(...Z.filter(q=>!q[2]).map(q=>q[0]));
 if(schlag){aufprall(hin.t,wucht(weg));bewege(150,z=>{zug.sq=z<1?.07*Math.sin(z*Math.PI)*(1-z*.4):0});await warte(slow?0:110);return}
 if(Z.length)o.knall?klang('schlag'):klang('setz',o.gezogen?{vol:.9}:{});
 if(weg.length&&hin)funkeln(hin.t,34,'#ff8a3c');if(o.knall){stoss(1.3);summ(30)}
 const w=weg.map(f=>bewege(o.knall?320:200,z=>{f.a=1-z;f.g=1-z*.35}));await Promise.all(w);V.fig=V.fig.filter(f=>!weg.includes(f));wach()}
const figur=i=>V.fig.find(f=>f.i===i&&(f.a??1)>.5);
function huepf(i){const f=figur(i);if(f){f.hop=performance.now();wach()}}
// Matt: kurz Stille, dann kippt der König und schlägt auf
async function umfallen(i){const f=figur(i);if(!f)return;const im=fallBild(f.c<'a');for(let n=0;n<8&&!im.ok;n++)await warte(80);if(!im.ok)return;await warte(slow?0:340);if(!V.fig.includes(f))return;if(slow){f.fall=1090;wach();return}
 let auf=false;await bewege(1090,z=>{f.fall=z*1090;if(!auf&&f.fall>=462){auf=true;Sound.play('fall',{rate:1});stoss(1.1);stauben(f.i,.8);summ([26,90,10])}})}
function lichtAus(){V.sicht=1;V.licht.clear();V.puls=-1;V.wahl=-1;V.tipp=-1;wach()}

// ---------- Zustand ----------
let A=null,level=1,gsWon=false,started=false,ruhe=false,lauf_=0; // A = laufende Aufgabe {typ:'r'|'a'|'p'|'s', …}
// Hinweise stehen dort, wo ohnehin Text steht, und verdecken nichts: bei Rätseln unter dem Brett, sonst in der Zeile darüber
let toastT=0,sagt=false;const still=()=>{clearTimeout(toastT);if(!sagt)return;sagt=false;$('ziel').classList.remove('sagt');$('toast').classList.remove('on');if(A&&(A.typ==='r'||A.typ==='s'))leiste()};
const toast=(t,ms=2600)=>{still();sagt=true;if(!A||LevelMap.isOpen){$('toast').textContent=t;$('toast').classList.add('on')}else if(A.typ==='r'||A.typ==='s'){$('unten').className='liste';$('unten').innerHTML='<b class="wort"></b>';$('unten').firstChild.textContent=t}else{$('zm').textContent=t;$('ziel').classList.add('sagt')}toastT=setTimeout(still,ms)};
const ziel=(t,s='')=>{$('zb').innerHTML=t;$('zs').innerHTML=s};
const kopf=(a,b)=>{$('lvl').textContent=a;$('lvlz').textContent=b||''};
function satz(s,w){V.satz=s;document.documentElement.dataset.satz=s;lade('fig-'+s);lade(`brett-${s}-${V.N}`);Scene.set(bild(w))}
const SEITE=w=>w?'Weiß':'Schwarz';
const M=()=>window.SCHACHMEHR;let mehrP=null;
const mehr=()=>M()?Promise.resolve(M()):mehrP||(mehrP=new Promise((r,x)=>{const s=document.createElement('script');s.src='schach-mehr.js';s.onload=()=>r(M());s.onerror=()=>{mehrP=null;s.remove();x()};document.head.append(s)}));

// ---------- Schachrätsel ----------
const MOTIV={e:'Ersticktes Matt',a:'Anastasias Matt',r:'Arabisches Matt',b:'Bodens Matt',j:'Hakenmatt',d:'Taubenschwanz-Matt',l:'Matt mit zwei Läufern',g:'Grundreihenmatt',u:'Unterverwandlung',Z:'Zugzwang',I:'Unterbrechung',R:'Röntgenangriff',z:'Zwischenzug',c:'Linienräumung',p:'Schlagen en passant',H:'Hinlenkung',L:'Ablenkung',q:'Stiller Zug',D:'Doppelschach',A:'Abzugsangriff',S:'Spieß',B:'Verteidiger beseitigt',T:'Gefangene Figur',O:'Opfer',G:'Gabel',F:'Fesselung',U:'Umwandlung',V:'Rettender Zug',P:'Freibauer',K:'Königsangriff',k:'Offener König',h:'Ungedeckte Figur',1:'Bauernendspiel',2:'Turmendspiel',3:'Damenendspiel',4:'Läuferendspiel',5:'Springerendspiel'},MOTIVE=Object.keys(MOTIV).filter(k=>k>'9').sort((a,b)=>Object.keys(MOTIV).indexOf(a)-Object.keys(MOTIV).indexOf(b));
const zeile=s=>{const[f,z,r,m,a]=s.split('|');return{f,z:z.split(' '),r:+r,m,a,vor:1}};
const klass=i=>{const k=SCHACH.klassiker[i];return{f:k.f,z:k.z.split(' '),r:0,m:'',a:i===8?'r':'',vor:0,alt:k.alt,n:k.n,t:k.t,s:k.s}};
const FOLGE=['kette','reise','schleich','damen','wacht','frieden'],STUFE=[1,2,3,3,4,4,5,5,6,6,6,6];
const AUFG={reise:['Springerreise','Betritt mit dem Springer jedes Feld genau einmal.'],frieden:['Friedlich','Stell alle Figuren auf. Keine darf eine andere schlagen.'],damen:['Damenproblem','Stell alle Damen auf. Keine darf eine andere schlagen.'],wacht:['Wachposten','Stell alle Figuren auf. Jedes freie Feld muss bewacht sein.'],kette:['Schlagkette','Jeder Zug muss schlagen, bis nur eine Figur übrig ist.'],schleich:['Schleichweg','Geh zum Stern. Bewachte Felder sind tabu.']};
const streu=(n,m)=>((n*2654435761)>>>0)%m;
const nahR=(L,r)=>{let a=0,b=L.length;while(a<b){const m=(a+b)>>1;if(+L[m].split('|')[2]<r)a=m+1;else b=m}return a};
// Rätsel mit etwa der Schwierigkeit r aus einem Vorrat; Zuletzt gespielte kommen nicht wieder
// Was schon dran war, bleibt über das Schließen hinaus gemerkt (Kurzzeichen der Stellung, Ältestes zuerst)
const GES=KEY+'.gesehen';let ges=null;const kurz=s=>{let h=7;for(let i=0;i<s.length&&s[i]!=='|';i++)h=Math.imul(h^s.charCodeAt(i),16777619);return(h>>>0).toString(36)};
const gesehen=()=>{if(!ges)try{ges=new Set((localStorage.getItem(GES)||'').split(' ').filter(Boolean))}catch(e){ges=new Set()}return ges};
function merke1(s){const g=gesehen(),k=kurz(s);g.delete(k);g.add(k);if(g.size>9000)g.delete(g.values().next().value);try{localStorage.setItem(GES,[...g].join(' '))}catch(e){}}
const merkeRaetsel=s=>{merke1(s);return zeile(s)};
let motive=[];const motivVon=s=>{const t=s.split('|');return t[1].split(' ').length+[...t[3]].filter(k=>MOTIV[k]).sort((a,b)=>MOTIVE.indexOf(a)-MOTIVE.indexOf(b))[0]};
// Neues Rätsel nahe der Schwierigkeit r: nichts, was schon dran war, und nicht dasselbe Motiv wie eben
function ausVorrat(L,r){const g=gesehen(),nimm=s=>{motive.push(motivVon(s));if(motive.length>4)motive.shift();return merkeRaetsel(s)},w=A=>A[Math.floor(Math.random()*A.length)];
 r=Math.max(+L[0].split('|')[2],Math.min(+L[L.length-1].split('|')[2],r));
 for(const b of[60,110,180,280]){const A=L.slice(nahR(L,r-b),nahR(L,r+b+1)).filter(s=>!g.has(kurz(s)));if(A.length<(b<280?8:1))continue;const B=A.filter(s=>!motive.includes(motivVon(s)));return nimm(w(B.length?B:A))}
 const O=[...g],A=L.slice(nahR(L,r-280),nahR(L,r+281)),P=new Map(O.map((k,i)=>[k,i]));A.sort((a,b)=>P.get(kurz(a))-P.get(kurz(b)));return nimm(w(A.slice(0,Math.ceil(A.length/4))))} // alles gelöst: das, was am längsten her ist
// Feste Auswahl ohne Wiederholung: der j-te Schritt durch alle Rätsel zwischen von und bis
function schritt(L,von,bis,j){const A=L.slice(nahR(L,von),nahR(L,bis)),n=A.length;let s=Math.max(1,Math.floor(n*.618));const ggt=(a,b)=>b?ggt(b,a%b):a;while(ggt(s,n)>1)s++;return A[(j*s+(n>>1))%n]}
// Eigene Aufgabe; Schlagketten kommen aus geprüften Startzahlen, bei denen Raten nicht hilft
const eigene=(art,st,n,i)=>{const S=art==='kette'&&SCHACH.saat[st];return K.erzeuge(art,st,S?S[i%S.length]:n)};
// Je Welt eine Stellung gegen König Konrad, die übrigen kommen in der Meisterklasse
const MKARTE=[0,1,2,3,5,8,11,15,16,17,18,19],MREST=SCHACH.meister.map((d,i)=>i).filter(i=>!MKARTE.includes(i));
const MK=[['takt',2450],['m3',2400],['end',2450],['takt',2450],['m4',2400],['remis',2200],['end',2450],['takt',2450],['m2',2300]];
async function inhalt(n){ // → {r: Rätsel}, {a: eigene Aufgabe} oder {m: Stellung gegen König Konrad}
 if(n>360&&n%30===15)return{m:MREST[((n-375)/30)%MREST.length]};if(n>360){const k=n-361;if(n%5===0)return{a:eigene(FOLGE[(n/5)%6],(n/5)%6===3?4+Math.floor(n/30)%2:5+Math.floor(n/30)%2,n,12+Math.floor(k/30))};const c=k-Math.floor(k/5),q=c%9,[a,von]=MK[q],m=await mehr(),je=MK.filter(x=>x[0]===a).length,vor=MK.slice(0,q).filter(x=>x[0]===a).length;return{r:zeile(schritt(m[a],von,9999,Math.floor(c/9)*je+vor)),geheim:c%2}}
 const w=Math.floor((n-1)/30),k=(n-1)%30+1;if(k===30)return{r:klass(w)};if(k===15)return{m:MKARTE[w]};if(k%5===0)return{a:eigene(FOLGE[(w*5+k/5-1)%6],STUFE[w],n,w)};
 return{r:zeile(SCHACH.karte[w*24+k-1-Math.floor((k-1)/5)]),geheim:w>5&&k%2}}
// Das Tagesrätsel richtet sich nach dem Können; die Stufe bleibt für den Tag, wie sie beim ersten Öffnen war
async function tagesInhalt(n){if(!save.tag||save.tag[0]!==n){save.tag=[n,save.max>=211||save.elo>=1700?2:save.max>=31||save.elo>=1150?1:0];local()}const t=save.tag[1];if(n%2)return{a:eigene(FOLGE[(n>>1)%6],1+t*2+(n>>2)%2,n,60+Math.floor(n/12)%60)};
 try{const m=await mehr(),a=['m2','takt','m3','end'][(n>>1)%4];return{r:zeile(schritt(m[a],[900,1450,2100][t],[1250,1850,2550][t],n>>3))}}catch(e){return{r:zeile(SCHACH.karte[[24,72,192][t]+streu(n,24)])}}}

function starteRaetsel(p,o={}){const S=K.lese(p.f);let T=S;for(const u of p.z)T=K.zieh(T,K.ausUci(u));
 const nr=Math.ceil((p.z.length-p.vor)/2);A={typ:o.sturm?'s':'r',p,S,k:0,ich:p.vor?!S.w:S.w,matt:K.matt(T),nr,tipps:0,fehler:0,stufe:0,san:[],loesung:false,...o};
 V.N=8;V.flip=!A.ich;V.extra=null;o.sturm||still();lichtAus();if(A.matt&&!o.sturm)fallBild(!A.ich);V.letzt=[];V.schach=-1;stelle(S.b);leiste();layout();knoepfe();aufgabe();
 const id=++lauf_;ruhe=true;return(async()=>{if(p.vor){await warte(o.sturm?260:750);if(id!==lauf_)return;await gegner(id)}if(id!==lauf_)return;ruhe=false;schachLicht();if(level===1&&!save.seen.tippe&&!o.sturm){save.seen.tippe=1;setTimeout(()=>id===lauf_&&A.k<2&&huepf(K.ausUci(p.z[A.k]).f),1200)}})()}
// Oben steht immer das Ziel, darunter mit welcher Farbe man spielt und wie viele Züge es noch sind
const zielText=()=>A.geheim?'Finde den stärksten Zug':A.matt?`Setz den ${A.ich?'schwarzen':'weißen'} König matt`:A.p.a==='r'?'Rette ein Unentschieden':A.nr>1?`Finde die ${A.nr} stärksten Züge`:'Finde den stärksten Zug';
function aufgabe(){if(A.typ==='s')return sturmKopf();const n=Math.ceil((A.p.z.length-Math.max(A.k,A.p.vor))/2),erst=A.k<=A.p.vor;ziel(zielText(),`${A.p.n?A.p.n+'<br>':''}Du spielst ${SEITE(A.ich)}${A.geheim?erst?'':', es geht noch weiter':A.matt||!erst?`, ${erst?'':'noch '}${n} ${n===1?'Zug':'Züge'}`:''}`)}
// Ein Zug in Worten statt „Dd8#“
const FIG={k:'König',q:'Dame',r:'Turm',b:'Läufer',n:'Springer',p:'Bauer'},feldName=i=>'abcdefgh'[i%8]+(8-(i>>3));
function inWorten(S,z){const c=S.b[z.f].toLowerCase(),T=K.zieh(S,z),o=S.b[z.t]||(c==='p'&&z.t===S.e?'p':'');if(c==='k'&&Math.abs(z.t%8-z.f%8)===2)return'Rochade';
 return`${FIG[c]} ${o?`schlägt ${FIG[o.toLowerCase()]} auf`:'nach'} ${feldName(z.t)}${z.p?`, wird ${FIG[z.p.toLowerCase()]}`:''}${K.matt(T)?', Schachmatt':K.imSchach(T)?', Schach':''}`}
const schachLicht=()=>{if(!A||!A.S)return;V.schach=K.imSchach(A.S)?K.koenig(A.S.b,A.S.w):-1;wach()};
async function gegner(id){const z=K.ausUci(A.p.z[A.k]);await ausfuehren(z);if(id===lauf_)A.k++}
async function ausfuehren(z,o){A.san.push([A.S.b[z.f],inWorten(A.S,z)]);A.S=K.zieh(A.S,z);V.letzt=[z.f,z.t];V.wahl=-1;V.licht.clear();const p=zeige(A.S.b,z,o);leiste();const id=lauf_;await p;if(id===lauf_)schachLicht()}
function passt(z){const p=A.p,u=K.uci(z);if(u===p.z[A.k])return'ja';const T=K.zieh(A.S,z);if(K.matt(T))return'matt';
 const al=p.alt&&p.alt[Math.floor((A.k-p.vor)/2)];if(al&&al.split(' ').includes(u))return'auch';
 // Auch andere Wege gelten, solange das Matt in der verlangten Zugzahl erzwungen bleibt
 const rest=(p.z.length-A.k+1)/2;if(A.matt&&rest===2&&!p.vor0){if(K.patt(T))return'';const L=K.zuege(T);if(L.length&&L.every(a=>K.mattIn(K.zieh(T,a),1)))return'umweg'}return''}
async function zugRaetsel(z,o){const id=lauf_,art=passt(z);ruhe=true;
 if(art==='auch'){toast('Auch gut! Gesucht ist hier der berühmte Zug.');ruhe=false;V.wahl=-1;V.licht.clear();const f=figur(z.f);if(f)f.p=null;wach();return}
 if(art){await ausfuehren(z,o);if(id!==lauf_)return;
  if(art==='umweg'){A.stufe=0;await warte(260);const a=K.zuege(A.S)[0];await ausfuehren(a);if(id!==lauf_)return;const m=K.mattIn(A.S,1);A.p={...A.p,z:[K.uci(m)],vor:0};A.k=0;ruhe=false;return}
  A.k++;A.stufe=0;if(art==='matt'||A.k>=A.p.z.length)return fertig();
  aufgabe();Sound.play('ding',{rate:1+A.k*.04,vol:.35});await warte(A.typ==='s'?110:300);if(id!==lauf_)return;await gegner(id);if(id===lauf_)ruhe=false;return}
 // Falsch: Antwort zeigen, dann alles zurück
 A.fehler++;const S0=A.S,l0=V.letzt,n0=A.san.length;if(A.typ==='s')return sturmFehler(z,o,id);
 await ausfuehren(z,o);if(id!==lauf_)return;Sound.play('nein',{rate:1});const T=A.S;let text='';
 if(A.geheim&&A.matt){A.geheim=0;A.fehler--;text='Hier geht mehr: Es gibt ein Matt.'} // der erste Irrtum kostet nichts, danach steht das Ziel oben
 else if(K.patt(T))text='Patt! So wird es nur remis.';else{const a=K.antwort(T,1,9000);if(a){text=`Darauf kommt: ${inWorten(T,a)}.`;await warte(380);if(id!==lauf_)return;await ausfuehren(a);if(id!==lauf_)return}}
 toast(text||'Das reicht noch nicht.',1900);await warte(1900);if(id!==lauf_)return;A.S=S0;A.san.length=n0;V.letzt=l0;await zurueckStellen(S0.b);leiste();aufgabe();schachLicht();ruhe=false}
async function zurueckStellen(b){await bewege(150,z=>{for(const f of V.fig)f.a=1-z*.6});stelle(b);await bewege(150,z=>{for(const f of V.fig)f.a=.4+z*.6})}

// ---------- Tippen und Ziehen ----------
let griff=null;
const zuegeVon=i=>{if(A.typ==='p')return parZiele(i);if(A.typ==='r'||A.typ==='s')return K.zuege(A.S).filter(z=>z.f===i);return[]};
const eigen=i=>{if(i<0||!A||ruhe)return false;if(A.typ==='p')return parEigen(i);if(A.typ==='a')return aufgEigen(i);const c=A.S.b[i];return c&&K.weiss(c)===A.S.w&&A.S.w===A.ich};
function waehle(i){V.wahl=i;V.tipp=-1;V.puls=-1;V.licht.clear();if(i<0){wach();return}Sound.play('heb',{rate:.95+Math.random()*.1});if(A.typ==='a')return aufgWahl(i);
 for(const z of zuegeVon(i)){const t=z.t,c=V.fig.some(f=>f.i===t);V.licht.set(t,c?[ORANGE,.62]:[GOLD,.5])}wach()}
// Große Figuren ragen über ihr Feld hinaus: Ein Tipp auf den Kopf meint die Figur darunter
function treffe(px,py){const i=feldBei(px,py),u=feldBei(px,py+G.u*.62);if(V.wahl>=0||A&&A.wahlK){if(ziehbar(i))return i;if(eigen(i))return i;if(u>=0&&ziehbar(u)&&figur(u))return u;return i}
 if(!eigen(i)&&u>=0&&u!==i&&eigen(u)&&!figur(i))return u;return i}
const ziehbar=i=>V.licht.has(i)&&A&&(A.typ!=='a'||aufgKann(i));
const punkt=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
cv.addEventListener('pointerdown',e=>{if(!A||ruhe||gsWon||e.button>0)return;e.preventDefault();const[x,y]=punkt(e),i=treffe(x,y);
 if(V.wahl>=0&&i!==V.wahl&&ziehbar(i)&&!(A.typ==='a'&&A.d.art==='kette'&&!V.licht.has(i))){setzeZug(V.wahl,i);return}
 if(A.typ==='a'&&aufgTipp(i))return;if(A.typ==='p'&&A.wahlK){parSetze(i);return}
 if(eigen(i)){const war=V.wahl===i;if(!war)waehle(i);griff={i,x,y,war,f:figur(i),id:e.pointerId,zog:false};try{cv.setPointerCapture(e.pointerId)}catch(q){}}else if(V.wahl>=0){V.licht.clear();V.wahl=-1;wach()}});
cv.addEventListener('pointermove',e=>{if(!griff||e.pointerId!==griff.id||!griff.f)return;const[x,y]=punkt(e);if(!griff.zog&&Math.hypot(x-griff.x,y-griff.y)<9)return;if(A.typ==='a'&&!aufgZieh())return;griff.zog=true;griff.f.p=[x,y+G.u*(e.pointerType==='mouse'?.2:-.25)];griff.f.oben=1;griff.f.h=.12;
 const i=feldBei(x,y);if(i!==griff.z){griff.z=i}wach()});
const los=e=>{if(!griff||e.pointerId!==griff.id)return;const g=griff;griff=null;if(!g.zog){if(g.war){V.licht.clear();V.wahl=-1;wach()}return}
 const[x,y]=punkt(e),i=feldBei(x,y);if(e.type==='pointerup'&&i!==g.i&&ziehbar(i)){g.f.h=0;setzeZug(g.i,i,true);return}
 const v=g.f.p,n=mitte(g.i);bewege(160,z=>{const s=sanft(z);g.f.p=[v[0]+(n[0]-v[0])*s,v[1]+(n[1]-v[1])*s];if(z===1){g.f.p=null;g.f.oben=0;g.f.h=0}})};
cv.addEventListener('pointerup',los);cv.addEventListener('pointercancel',los);
async function setzeZug(f,t,gezogen){const o={gezogen};if(A.typ==='a')return aufgZug(f,t,o);const L=zuegeVon(f).filter(z=>z.t===t);if(!L.length)return;let z=L[0];
 if(L.length>1){ruhe=true;const id=lauf_;const p=await umwandlung(L.map(z=>z.p),A.typ==='p'?!A.P.w:A.S.w);if(id!==lauf_)return;ruhe=false;if(!p){const g=figur(f);if(g){g.p=null;g.oben=0;g.h=0}waehle(-1);return}z=L.find(q=>q.p===p)}
 if(A.typ==='p')parZug(z,o);else zugRaetsel(z,o)}
function umwandlung(L,w){return new Promise(r=>{const d=$('um'),t0=performance.now(),jung=()=>performance.now()-t0<350;d.innerHTML=''; // derselbe Tipp, der den Zug macht, darf hier nichts auslösen
 for(const p of L){const b=document.createElement('button');b.innerHTML=mini(w?p.toUpperCase():p,72);b.setAttribute('aria-label',{q:'Dame',r:'Turm',b:'Läufer',n:'Springer',k:'König'}[p]);b.onclick=()=>jung()||ende(p);d.append(b)}
 const ende=p=>{d.hidden=true;d.onclick=null;umAb=null;r(p)};umAb=()=>ende('');$('umh').onclick=()=>jung()||ende('');d.hidden=false})}
let umAb=null;

// ---------- Leiste unter dem Brett ----------
function leiste(){const e=$('unten');if(A.typ==='r'||A.typ==='s'){if(sagt)return;e.className='liste';const z=(A.typ==='r'||ST&&ST.art==='blind')&&A.san[A.san.length-1];e.innerHTML=z?mini(z[0],40)+`<span>${z[1]}</span>`:'';return}
 if(A.typ==='a')return fach();parLeiste()}

// ---------- Eigene Brettaufgaben ----------
function starteAufgabe(d,o={}){A={typ:'a',d,b:d.b.slice(),tipps:0,fehler:0,zurueck:[],...o};still();V.N=d.N;V.flip=false;lichtAus();V.letzt=[];V.schach=-1;lauf_++;ruhe=false;A.wahlK='';
 if(d.art==='reise'){A.i=d.start;A.da=[d.start]}if(d.art==='schleich'){A.i=d.ich;A.zuege=0}if(d.set){A.rest=d.set.slice();A.wahlK=A.rest[0]}
 const[n,t]=AUFG[d.art];ziel(t,d.art==='kette'&&d.b.includes('K')?'Den König darf keine schlagen.':'');A.name=n;V.extra=aufgExtra;aufgBrett();fach();layout();knoepfe();aufgLicht()}
const aufgArr=()=>{const b=A.b.slice();if(A.d.art==='reise')b[A.i]='N';if(A.d.art==='schleich'){b[A.d.ziel]=A.i===A.d.ziel?'':'S';b[A.i]=A.d.k}return b};
const aufgBrett=()=>stelle(aufgArr());
function aufgExtra(c){if(!A||A.typ!=='a')return;const d=A.d,u=G.u;if(d.art==='reise')for(const i of A.da)if(i!==A.i)glanz(c,...mitte(i),u,GOLD,.6);
 if(d.art==='wacht'){const s=K.bewacht(A.b,d.N);A.b.forEach((k,i)=>{if(!k&&s[i])glanz(c,...mitte(i),u,GRUEN,.5)})}
 if(d.art==='frieden'||d.art==='damen')for(const i of K.streit(A.b,d.N))glanz(c,...mitte(i),u,ROT,.6);
 if(d.art==='schleich'){const g=K.gefahr(A.b,d.N,-1);if(A.zeigGefahr>performance.now())g.forEach((v,i)=>{if(v&&A.b[i]!=='X')glanz(c,...mitte(i),u,ROT,.4)})}}
function fach(){const e=$('unten');if(!A.rest){e.className='';e.innerHTML='';return}e.className='fach';const Z={};for(const k of A.rest)Z[k]=(Z[k]||0)+1;for(const k of new Set(A.d.set))Z[k]=Z[k]||0;e.innerHTML='';
 for(const k of Object.keys(Z)){const b=document.createElement('button');b.innerHTML=mini(k,54)+`<span>${Z[k]}</span>`;b.disabled=!Z[k];b.className=A.wahlK===k?'an':'';b.setAttribute('aria-label',`${K.NAME[k.toLowerCase()]}, noch ${Z[k]}`);b.onclick=()=>{Sound.play('heb',{rate:1});A.wahlK=k;fach();aufgLicht()};e.append(b)}}
// Was gerade geht, leuchtet
function aufgLicht(){V.licht.clear();V.puls=-1;const d=A.d;if(d.art==='reise'){for(const t of K.ziele(A.b,d.N,A.i,'N'))if(!A.da.includes(t))V.licht.set(t,[GRUEN,.6])}
 if(d.art==='schleich')for(const t of schleichZiele())V.licht.set(t,A.b[t]?[ORANGE,.62]:[GRUEN,.55]);wach()}
const schleichZiele=()=>K.ziele(A.b,A.d.N,A.i,A.d.k);
const aufgEigen=i=>{const a=A.d.art;if(a==='reise'||a==='schleich')return i===A.i;if(a==='kette')return!!A.b[i];return false};
const aufgKann=i=>A.d.art!=='kette'||V.licht.has(i);
const aufgZieh=()=>!A.rest;
function aufgWahl(i){if(A.d.art==='kette'){for(const[f,t]of K.ketteZuege(A.b,A.d.N))if(f===i)V.licht.set(t,[ORANGE,.62])}else aufgLicht();wach()}
// true = erledigt; Ziehaufgaben ohne vorherige Auswahl, Aufstellen und Wegnehmen
function aufgTipp(i){const d=A.d;if(i<0)return false;
 if(d.art==='reise'||d.art==='schleich'){if(V.licht.has(i)&&i!==A.i){aufgZug(A.i,i,{});return true}return false}
 if(!A.rest)return false;const k=A.b[i];if(k==='X'||d.b[i]){if(k!=='X')Sound.play('nein',{rate:1,vol:.6});return true}
 merke();if(k){A.b[i]='';A.rest.push(k);A.wahlK=k;klang('setz',{vol:.5})}else if(A.wahlK&&A.rest.includes(A.wahlK)){A.b[i]=A.wahlK;A.rest.splice(A.rest.indexOf(A.wahlK),1);if(!A.rest.includes(A.wahlK))A.wahlK=A.rest[0]||''}else{A.zurueck.pop();return true}
 setzStand();return true}
const merke=()=>{A.zurueck.push({b:A.b.slice(),i:A.i,da:A.da&&A.da.slice(),rest:A.rest&&A.rest.slice(),z:A.zuege})};
async function setzStand(){V.puls=-1;const id=lauf_;fach();knoepfe();const war=V.fig;const b=A.b;V.fig=war.filter(f=>b[f.i]===f.c);b.forEach((c,i)=>{if(c&&!V.fig.some(f=>f.i===i)){const f={c,i,a:0};V.fig.push(f);bewege(190,z=>{f.a=Math.min(1,z*2);f.h=(1-sanft(z))*.7}).then(()=>klang('setz'))}});wach();
 if(!A.rest.length){const d=A.d,ok=d.art==='wacht'?!K.offen(A.b,d.N).length:K.friedlich(A.b,d.N);if(ok){ruhe=true;await warte(330);if(id===lauf_)fertig()}}}
async function aufgZug(f,t,o){const d=A.d,id=lauf_;if(ruhe)return;
 if(d.art==='schleich'&&K.gefahr(A.b.map((c,i)=>i===t?'':c),d.N,-1)[t]){ruhe=true;A.fehler++;V.wahl=-1;V.licht.clear();const b=aufgArr();b[f]='';b[t]=d.k;await zeige(b,{f,t},o);if(id!==lauf_)return;
   // die Wache, die das Feld sieht, schlägt zu
   const B=A.b.slice();B[t]='';const w=B.findIndex((c,i)=>c&&c!=='X'&&K.gefahr(B.map((q,j)=>j===i||q==='X'?q:q?'X':''),d.N,-1)[t]);Sound.play('nein',{rate:1});if(w>=0){V.licht.set(w,[ROT,.65]);huepf(w)}V.licht.set(t,[ROT,.6]);A.zeigGefahr=performance.now()+1400;toast('Dieses Feld ist bewacht.');wach();await warte(1400);if(id!==lauf_)return;aufgBrett();aufgLicht();ruhe=false;return}
 merke();ruhe=true;V.licht.clear();V.wahl=-1;
 if(d.art==='kette'){A.b[t]=A.b[f];A.b[f]='';await zeige(A.b,{f,t},o)}
 else if(d.art==='reise'){A.i=t;A.da.push(t);await zeige(aufgArr(),{f,t},o)}
 else{A.b[t]=A.b[t]&&A.b[t]!=='X'?'':A.b[t];A.i=t;A.zuege++;await zeige(aufgArr(),{f,t},o)}
 if(id!==lauf_)return;ruhe=false;knoepfe();aufgLicht();
 if(d.art==='kette'){if(A.b.filter(Boolean).length===1){ruhe=true;return fertig()}if(!K.ketteZuege(A.b,d.N).length)fest()}
 else if(d.art==='reise'){const frei=A.b.filter(c=>!c).length;if(A.da.length===frei){ruhe=true;return fertig()}if(!V.licht.size)fest()}
 else if(A.i===d.ziel){ruhe=true;return fertig()}}
const fest=()=>{Sound.play('nein',{rate:1});toast('Hier geht es nicht weiter. Nimm Züge zurück.');const b=$('undo');b.classList.remove('ruf');void b.offsetWidth;b.classList.add('ruf')};
function aufgZurueck(){const z=A.zurueck.pop();if(!z)return;A.b=z.b;A.i=z.i;if(z.da)A.da=z.da;if(z.rest){A.rest=z.rest;if(!A.rest.includes(A.wahlK))A.wahlK=A.rest[0]||''}if(z.z!=null)A.zuege=z.z;V.wahl=-1;klang('setz',{vol:.5});aufgBrett();fach();knoepfe();aufgLicht()}
// Nächster guter Schritt; null = von hier aus nicht mehr lösbar
function aufgSchritt(){const d=A.d,N=d.N;
 if(d.art==='kette'){const e=K.ketteLoesung(A.b,N,1,8e4);return e.erste&&e.erste.length?e.erste[0]:null}
 if(d.art==='reise'){const frei=A.b.map((c,i)=>!c&&!A.da.includes(i));if(A.da.every((x,i)=>x===d.weg[i]))return[A.i,d.weg[A.da.length]];const W=K.reiseWeg(N,frei,A.i,frei.filter(Boolean).length+1,null,6e4);return W?[A.i,W[1]]:null}
 if(d.art==='schleich'){const W=K.schleichWeg(A.b,N,A.i,d.k,d.ziel);return W&&W.length?[A.i,W[0]]:null}return null}
function aufgSetzen(){const d=A.d,i=d.loes.findIndex((k,i)=>k&&k!=='X'&&A.b[i]!==k);if(i<0)return;merke();const k=d.loes[i];if(A.b[i]){A.rest.push(A.b[i]);A.b[i]=''}let j=A.rest.indexOf(k);if(j>=0)A.rest.splice(j,1);else{j=A.b.findIndex((c,q)=>c===k&&!d.b[q]&&d.loes[q]!==k);A.b[j]=''}A.b[i]=k;if(!A.rest.includes(A.wahlK))A.wahlK=A.rest[0]||'';setzStand();setTimeout(()=>huepf(i),220)}
async function aufgTippHilfe(){if(A.rest)return aufgSetzen();let s=aufgSchritt(),n=0;while(!s&&A.zurueck.length){aufgZurueck();n++;s=aufgSchritt()}if(n)toast('So ging es nicht auf. Hier weiter.');if(!s)return;huepf(s[0]);if(A.d.art==='kette'){V.wahl=s[0];V.licht.clear()}V.licht.set(s[1],[GOLD,.85]);V.puls=s[1];wach()}

// ---------- Ganze Partien ----------
const ARTN=[['Normales Schach','Setz den König matt.'],['König auf den Hügel','Matt, oder dein König erreicht eins der vier Felder in der Mitte.'],['Dreimal Schach','Matt, oder du gibst dreimal Schach.'],['Räuberschach','Werde alle Figuren los. Wer schlagen kann, muss.'],['Atomschach','Beim Schlagen explodiert alles rundherum, nur Bauern halten stand. Spreng den König.'],['Horde','36 weiße Bauern gegen eine ganze Armee.'],['Königsrennen','Wer den König zuerst auf die letzte Reihe bringt, gewinnt. Schach geben ist verboten.'],['Einsetzschach','Geschlagene Figuren gehören dir und dürfen statt eines Zugs aufs Brett.'],['Schach960','Die Grundreihe ist gemischt, sonst gilt alles wie immer.']];
const GEGN=[['Bauer Bruno','übt noch','P',{tiefe:1,rausch:270,patzer:.35,ms:900}],['Springer Suse','leicht','N',{tiefe:2,rausch:95,patzer:.1,ms:900}],['Läufer Lasse','mittel','B',{tiefe:3,rausch:40,patzer:.03,ms:1500}],['Turm Thea','stark','R',{tiefe:4,rausch:15,ms:1800}],['Dame Dora','sehr stark','Q',{ms:700,tiefe:7}],['König Konrad','Meister','K',{ms:2600}]];
let arb=null,arbId=0;const arbR=new Map();
function rechne(P,v,o){return new Promise(r=>{const id=++arbId;const hier=()=>r({...(q=>q?{z:P.uci(q.z),w:q.w}:{z:null})(SS.denke(P,{...o,ms:Math.min(o.ms||800,500)}))});
 try{if(!arb){arb=new Worker('schach-spiel.js');arb.onmessage=e=>{const f=arbR.get(e.data.id);arbR.delete(e.data.id);f&&f(e.data)};arb.onerror=()=>{arb=null;for(const f of arbR.values())f(null);arbR.clear()}}
  arbR.set(id,e=>e&&e.z?r(e):hier());arb.postMessage({id,v,fen:A.fen,zuege:A.uci,o})}catch(e){hier()}})}
const von88=s=>(7-(s>>4))*8+(s&7),nach88=i=>(7-(i>>3))*16+(i&7);
const parArr=P=>{const b=[];for(let i=0;i<64;i++){const p=P.b[nach88(i)];b.push(p?SS.ZEI[p]:'')}return b};
const hv=v=>v===8?0:v;
function startePartie(o){const fen=o.fen||(o.v===8?SS.start960(Math.floor(Math.random()*960)):SS.START[o.v]||SS.GRUND),P=new SS.Partie(hv(o.v),fen);
 A={typ:'p',v:o.v,g:o.g,ich:o.ich,fen,uci:[],P,tipps:o.tipps||0,wahlK:'',ende:null,auf:o.auf};gsWon=false;$('win').hidden=true;
 for(const u of o.uci||[]){const z=P.zuege().find(z=>P.uci(z)===u);if(!z)break;P.zieh(z);A.uci.push(u)}
 still();V.N=8;V.flip=o.v!==6&&A.ich==='b';V.extra=o.v===1?c=>{for(const i of[27,28,35,36])glanz(c,...mitte(i),G.u,GOLD,.42)}:o.v===6?c=>{for(let i=0;i<8;i++)glanz(c,...mitte(i),G.u,GOLD,.36)}:null;
 lichtAus();V.letzt=[];stelle(parArr(P));const lv=o.auf&&!isFree(level),w=lv?welt(level):SAETZE.indexOf(save.pw.s||'holz')*3+(save.pw.v||0)%3;if(!o.auf)save.mode='par';satz(lv?satzVon(w):save.pw.s||'holz',w);if(o.auf)kopf(lv?'Level '+level:{e:'Endspiel',p:'Stellung',v:'Vorsprung'}[o.auf.d.a],o.auf.d.n.replace('Stellung ','Nummer '));else kopf(ARTN[o.v][0],o.g<0?'Zu zweit':'');lauf_++;ruhe=false;parLeiste();layout();knoepfe();parSichern();
 if(!A.uci.length&&o.v&&o.v!==8)toast(ARTN[o.v][1],5200);if(o.auf&&!A.uci.length)toast(o.auf.d.t||(o.auf.d.z==='s'?'Du stehst besser. Mach den Sack zu.':'Du stehst schlechter. Lass ihn nicht gewinnen.'),4200);const e=P.ergebnis();if(e)return parEnde(e);parSchach();fallBild(true);fallBild(false);parDran()}
const parSichern=()=>{if(A&&A.auf){save.auf=A.ende?null:{id:A.auf.id,uci:A.uci,tipps:A.tipps,rueck:A.auf.rueck};local()}else if(A&&A.typ==='p'){save.par=A.ende?null:{v:A.v,g:A.g,ich:A.ich,fen:A.fen,uci:A.uci,tipps:A.tipps};local()}};
// Eine Stellung, die man gegen König Konrad gewinnen oder halten muss
const HALT=25,meineZuege=()=>Math.ceil(A.uci.length/2);
function starteMeister(i,frisch){const d=SCHACH.meister[i],id=(isFree(level)?'f':level)+'.'+i,s=save.auf,w=!frisch&&s&&s.id===id?s:null;startePartie({v:0,g:5,ich:d.f.split(' ')[1],fen:d.f+' 0 1',uci:w?w.uci:[],tipps:w?w.tipps:0,auf:{i,d,id,rueck:w?w.rueck:0,matt:0}})}
// Konrad gibt auf, wenn er dreimal hintereinander hoffnungslos steht; Remis zählt nach 25 Zügen, solange er nicht auf Gewinn steht
function konrad(w){const a=A.auf,d=a.d;if(d.z==='s'){a.matt=!d.b&&w<=-(d.g||1000)?a.matt+1:0;return a.matt>=3?{e:A.ich==='w'?1:-1,g:'auf'}:null}return meineZuege()>=HALT&&w<400?{e:0,g:'halt'}:null}
async function meisterEnde(ich,e,id){const a=A.auf,ok=a.d.z==='s'?ich>0:ich>=0,st=!ok?0:A.tipps+a.rueck===0?3:A.tipps+a.rueck<=2?2:1;gsWon=true;Sound.play(ok?'win':'lose');let neu=false;
 if(ok){save.mei[a.i]=Math.max(save.mei[a.i]||0,st);delete save.vers[a.id];Etappe.sieg(false);neu=levelStern(st);for(const f of V.fig)if((f.c<'a')===(A.ich==='w')&&f.c.toLowerCase()==='k')funkeln(f.i,30)}else save.vers[a.id]=(save.vers[a.id]||0)+1;store();await warte(900);if(id!==lauf_||LevelMap.isOpen)return;
 fenster({t:ok?a.d.z==='h'&&!ich?'Gehalten!':'Gewonnen!':ich<0?'Verloren':'Nur remis',p:GRUND[e.g]||'',st,neu,meister:ok?'':isFree(level)?'Andere wählen':save.vers[a.id]>1?'Auslassen':'nein'})}
const meine=()=>A.g<0||(A.P.w?'b':'w')===A.ich;
const parEigen=i=>{const p=A.P.b[nach88(i)];return p&&(p&8)===A.P.w&&meine()&&!A.ende};
// Züge der Figur auf Feld i als {f,t,p,z}; bei der Rochade gilt das Zielfeld des Königs und das des Turms
function parZiele(i){const P=A.P,L=P.zuege().filter(z=>!(SS.artV(z)&SS.DROP)&&SS.von(z)===nach88(i)),R=[];for(const z of L)if(!(SS.artV(z)&SS.ROCHADE))R.push({f:i,t:von88(SS.nach(z)),p:SS.um(z)?SS.ZEI[SS.um(z)|8]:'',z});
 for(const z of L)if(SS.artV(z)&SS.ROCHADE){const f=SS.von(z),t=SS.nach(z),k=(f&112)+(t>f?6:2);if(k!==f&&!R.some(q=>q.t===von88(k)))R.push({f:i,t:von88(k),p:'',z});if(!R.some(q=>q.t===von88(t)))R.push({f:i,t:von88(t),p:'',z})}return R}
function parSchach(){const P=A.P;V.schach=P.schach()?von88(P.k[P.w>>3]):-1;wach()}
async function parZieh(z,o={}){const P=A.P,id=lauf_,a=SS.artV(z),drop=a&SS.DROP,f=drop?-1:von88(SS.von(z));let t=von88(SS.nach(z));if(a&SS.ROCHADE)t=von88((SS.von(z)&112)+(SS.nach(z)>SS.von(z)?6:2));
 const vor=P.anz[0]+P.anz[1];A.uci.push(P.uci(z));P.zieh(z);parSichern();V.wahl=-1;V.licht.clear();A.wahlK='';V.letzt=drop?[t]:[f,t];V.schach=-1;parLeiste();const knall=A.v===4&&P.anz[0]+P.anz[1]<vor;
 await zeige(parArr(P),drop?null:{f,t},{...o,knall});if(id!==lauf_)return false;parSchach();const e=P.ergebnis();if(e){await parEnde(e);return false}return true}
async function parZug(z,o){ruhe=true;const id=lauf_;if(await parZieh(z.z,o)&&id===lauf_){ruhe=false;parDran()}}
async function parDran(){parLeiste();knoepfe();if(meine()||A.ende){ruhe=false;return}const id=lauf_,g=GEGN[A.g],o={...g[3]};if(A.g>3&&A.uci.length<5&&(A.v===0||A.v===8)){o.tiefe=3;o.rausch=45}ruhe=true;if(A.auf)o.wert=1;const t0=performance.now(),r=await rechne(A.P,hv(A.v),o);if(id!==lauf_)return;const aus=A.auf&&konrad(r.w||0);if(aus)return parEnde(aus);await warte(Math.max(0,620-(performance.now()-t0)));if(id!==lauf_)return;
 const z=A.P.zuege().find(z=>A.P.uci(z)===r.z)||A.P.zuege()[0];if(await parZieh(z)&&id===lauf_){ruhe=false;parDran()}}
function parSetze(i){const P=A.P,k=SS.ZEI.indexOf(A.wahlK.toLowerCase())&7,z=P.zuege().find(z=>SS.artV(z)&SS.DROP&&SS.von(z)===k&&von88(SS.nach(z))===i);if(z){parZug({z},{});return}A.wahlK='';V.licht.clear();parLeiste();if(eigen(i))waehle(i);wach()}
function handLicht(){V.wahl=-1;V.licht.clear();if(A.wahlK){const k=SS.ZEI.indexOf(A.wahlK.toLowerCase())&7;for(const z of A.P.zuege())if(SS.artV(z)&SS.DROP&&SS.von(z)===k)V.licht.set(von88(SS.nach(z)),[GOLD,.45])}wach()}
// Zwei Zeilen: oben der Gegner, unten man selbst, je mit geschlagenen Figuren oder Vorrat
function parLeiste(){const P=A.P,unten=V.flip?8:0,voll=new SS.Partie(hv(A.v),A.fen);
 const zeil=s=>{const nm=A.g<0?SEITE(!s):(s?'b':'w')===A.ich?'Du':GEGN[A.g][0],dran=!A.ende&&P.w===s,denkt=dran&&A.g>=0&&!meine();let x='';
  if(A.v===7){for(let p=5;p>0;p--){const n=P.hand[s>>3][p];if(n)x+=`<button data-k="${SS.ZEI[p|s]}" class="${A.wahlK===SS.ZEI[p|s]?'an':''}" ${dran&&(A.g<0||meine())?'':'disabled'} aria-label="Einsetzen">${mini(SS.ZEI[p|s],40)}${n>1?`<span>${n}</span>`:''}</button>`}}
  else if(A.v!==4&&A.v!==5&&A.v!==6||A.v===6){const c=s^8,z={};for(let i=0;i<128;i++){if(i&0x88)continue;const a=voll.b[i],b=P.b[i];if(a&&(a&8)===c)z[a&7]=(z[a&7]||0)+1;if(b&&(b&8)===c)z[b&7]=(z[b&7]||0)-1}for(const p of[5,4,3,2,1])for(let n=0;n<(z[p]||0);n++)x+=mini(SS.ZEI[p|c],24)}
  const k=A.v===2?`${P.sch[s>>3]} von 3 Schach`:denkt?'überlegt':A.g<0&&dran?'am Zug':!denkt&&dran&&A.g>=0?'am Zug':'';
  const av=A.g>=0&&(s?'b':'w')!==A.ich?GEGN[A.g][2]:'K';return`<div class="sp${dran?' dran':''}">${mini(s?av.toLowerCase():av,44)}<b>${nm}</b><small>${k}</small><span class="beute">${x}</span></div>`};
 const noch=A.auf&&HALT-meineZuege();$('zb').textContent=!A.auf?'':A.auf.d.z==='s'?'Schlag König Konrad':`Halte das Remis${A.ende||noch<1?'':noch===1?', noch ein Zug':`, noch ${noch} Züge`}`;$('zs').innerHTML=zeil(unten^8);const e=$('unten');e.className='spieler';e.innerHTML=zeil(unten);
 for(const b of $('stage').querySelectorAll('.beute button'))b.onclick=()=>{if(ruhe)return;klang('setz',{vol:.5});A.wahlK=A.wahlK===b.dataset.k?'':b.dataset.k;parLeiste();handLicht()}}
function parZurueck(){const P=A.P;if(A.ende||!A.uci.length)return;let n=A.g<0?1:meine()?2:1;if(n>A.uci.length)return;if(A.auf){A.auf.rueck++;A.auf.matt=0}lauf_++;while(n--){P.zurueck();A.uci.pop()}A.wahlK='';lichtAus();V.letzt=[];stelle(parArr(P));klang('setz',{vol:.5});parSchach();parSichern();ruhe=false;parDran()}
async function parTipp(){if(ruhe||!meine()||A.ende)return;const id=lauf_;ruhe=true;const r=await rechne(A.P,hv(A.v),{ms:900});if(id!==lauf_)return;ruhe=false;const z=A.P.zuege().find(z=>A.P.uci(z)===r.z);if(!z)return;A.tipps++;knoepfe();parSichern();
 if(SS.artV(z)&SS.DROP){A.wahlK=SS.ZEI[SS.von(z)|A.P.w];parLeiste();V.licht.clear()}else{waehle(von88(SS.von(z)));V.licht.clear();huepf(von88(SS.von(z)))}const t=von88(SS.nach(z));if(!(SS.artV(z)&SS.DROP))for(const q of parZiele(V.wahl))V.licht.set(q.t,[GOLD,.3]);V.licht.set(t,[GOLD,.95]);V.puls=t;wach()}
const GRUND={matt:'Schachmatt.',huegel:'Der König steht auf dem Hügel.',drei:'Das war das dritte Schach.',raeuber:'Alle Figuren sind weg.',atom:'Der König ist gesprengt.',horde:'Die Horde ist geschlagen.',rennen:'Der König ist im Ziel.',patt:'Patt: kein Zug mehr möglich.',50:'50 Züge ohne Schlagen und ohne Bauernzug.',dreimal:'Dreimal dieselbe Stellung.',material:'Keiner kann mehr matt setzen.',auf:'König Konrad gibt auf.',halt:'25 Züge lang hat er es versucht.'};
async function parEnde(e){A.ende=e;ruhe=true;const id=lauf_;parSichern();parLeiste();knoepfe();const ich=A.g<0||!e.e?0:(e.e>0)===(A.ich==='w')?1:-1;if(e.g==='matt'){await umfallen(von88(A.P.k[A.P.w>>3]))}else if(e.g==='auf')await umfallen(von88(A.P.k[A.ich==='w'?1:0]));if(id!==lauf_)return;if(A.auf)return meisterEnde(ich,e,id);gsWon=true;
 Sound.play(ich<0?'lose':'win');if(ich>0){const s=save.siege[A.g]=(save.siege[A.g]||0)+1;Etappe.sieg(false)}store();if(e.e)for(const f of V.fig)if((f.c<'a')===(e.e>0)&&f.c.toLowerCase()==='k')funkeln(f.i,30);await warte(750);if(id!==lauf_||LevelMap.isOpen)return;
 fenster({t:A.g<0?e.e?SEITE(e.e>0)+' gewinnt!':'Remis':ich>0?'Gewonnen!':ich<0?'Verloren':'Remis',p:GRUND[e.g]||'',nochmal:true})}

// ---------- Rätselsturm: drei Minuten, Serien bringen Zeit, ein Fehler kostet zehn Sekunden ----------
let ST=null;
const SERIE={sturm:'Rätselsturm',ohne:'Ohne Fehler',blind:'Blind'};
async function sturm(art='sturm'){still();$('win').hidden=true;gsWon=false;save.mode='free';level=FREE;kopf(SERIE[art],'');try{await mehr()}catch(e){toast('Dafür brauchst du kurz Internet.');GameStart.show();return}
 ST={art,ende:0,n:0,serie:0,best:0,fehler:0,leben:art==='blind'?3:1,r:Math.max(500,(save.elo||900)-(art==='sturm'?300:350))};A=null;const s=save.free.satz||'holz';satz(s,SAETZE.indexOf(s)*3+1);sturmWeiter()}
// Für Blind zählt vor allem, wie viele Figuren man sich merken muss
const kopfe=f=>{let n=0;for(const c of f){if(c===' ')break;if(c>'9')n++}return n};let blindL=null;
const blindListe=n=>{const m=M();blindL=blindL||[...m.m1,...m.m2,...m.takt,...m.end].map(s=>[s,+s.split('|')[2],kopfe(s)]).sort((a,b)=>a[1]-b[1]);const a=Math.min(22,5+n*.7),b=Math.min(32,8+n*.9);return blindL.filter(x=>x[2]>=a&&x[2]<=b).map(x=>x[0])};
async function verschwinden(id){A.merken=true;sturmKopf();await warte(4000+kopfe(A.p.f)*650);if(id!==lauf_||!ST||LevelMap.isOpen&&(await bisOffen(id),id!==lauf_||!ST))return;A.merken=false;if(!ruhe)sturmKopf();await bewege(500,z=>{if(id===lauf_&&!ST?.zeigt)V.sicht=1-z});wach()}
const bisOffen=async id=>{while(LevelMap.isOpen&&id===lauf_)await warte(200)};
function sturmWeiter(){if(ST.art==='blind'){ST.zeigt=false;const p=ausVorrat(blindListe(ST.n),ST.r+ST.n*25),w=starteRaetsel(p,{sturm:true}),id=lauf_;return w.then(()=>{if(id===lauf_&&ST)verschwinden(id)})}
 const m=M(),t=ST.r+ST.n*(ST.art==='ohne'?55:46),L=ST.n<4&&t<1300?m.m1:[m.m2,m.takt,t<1500?m.m1:m.end,m.m3,m.takt,m.m2][ST.n%6];starteRaetsel(ausVorrat(L,t),{sturm:true}).then(()=>{if(ST&&ST.art==='sturm'&&!ST.ende){ST.ende=performance.now()+18e4;uhr()}})}
const zeit=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function sturmKopf(){if(!ST)return;if(ST.art!=='sturm'){ziel(zielText(),A.merken?'Merk dir die Figuren, gleich sind sie weg.':`Du spielst ${SEITE(A.ich)}`);return kopf(SERIE[ST.art],`${ST.n} gelöst${ST.art==='blind'?`, noch ${ST.leben} ${ST.leben===1?'Versuch':'Versuche'}`:''}`)}const r=ST.ende?ST.ende-performance.now():18e4;$('zb').innerHTML=`<span class="uhr${r<15e3?' knapp':''}">${zeit(r)}</span>`;const t=`${zielText()}<br>Du spielst ${SEITE(A.ich)}`;if(ST.t!==t){ST.t=t;$('zs').innerHTML=t}kopf('Rätselsturm',`${ST.n} gelöst${ST.serie>2?`, Serie ${ST.serie}`:''}`)}
let uhrT=0;function uhr(){clearTimeout(uhrT);if(!ST||ST.art!=='sturm'||!A||A.typ!=='s')return;if(LevelMap.isOpen||document.hidden){ST.pause=ST.pause||performance.now()}else if(ST.pause){ST.ende+=performance.now()-ST.pause;ST.pause=0}if(!ST.pause){sturmKopf();if(performance.now()>=ST.ende)return sturmEnde()}uhrT=setTimeout(uhr,200)}
function sturmFertig(){ST.n++;ST.serie++;ST.best=Math.max(ST.best,ST.serie);if(ST.art!=='sturm'){ST.zeigt=true;V.sicht=1;wach();sturmKopf();Sound.play('ding',{rate:1+Math.min(12,ST.n)*.04});const id=lauf_;setTimeout(()=>id===lauf_&&ST&&sturmWeiter(),ST.art==='blind'?1100:450);return}const b={5:3,12:5,20:7}[ST.serie]||(ST.serie>=30&&ST.serie%10===0?10:0);if(b){ST.ende+=b*1000;toast(`Serie ${ST.serie}: ${b} Sekunden dazu`,1300);Sound.play('win',{vol:.6})}else Sound.play('ding',{rate:1+Math.min(12,ST.serie)*.04});const id=lauf_;setTimeout(()=>id===lauf_&&ST&&sturmWeiter(),240)}
// Ohne Uhr: Der Irrtum bleibt kurz stehen, dann kommt der richtige Zug
async function irrtum(z,o,id){const S0=A.S,p=K.ausUci(A.p.z[A.k]);ST.serie=0;ST.fehler++;ST.leben--;ST.zeigt=true;A.merken=false;V.sicht=1;sturmKopf();Sound.play('nein',{rate:1});await ausfuehren(z,o);if(id!==lauf_)return;V.licht.set(z.t,[ROT,.7]);wach();await warte(700);if(id!==lauf_)return;
 A.S=S0;V.letzt=[];V.licht.clear();await zurueckStellen(S0.b);if(id!==lauf_)return;toast(`Richtig war: ${inWorten(S0,p)}`,2600);await ausfuehren(p);if(id!==lauf_)return;V.licht.set(p.t,[GRUEN,.6]);wach();await warte(1900);if(id!==lauf_||!ST)return;if(ST.leben>0)sturmWeiter();else sturmEnde()}
async function sturmFehler(z,o,id){if(ST.art!=='sturm')return irrtum(z,o,id);ST.serie=0;ST.fehler++;ST.ende-=1e4;Sound.play('nein',{rate:1});await ausfuehren(z,o);if(id!==lauf_)return;V.licht.set(z.t,[ROT,.7]);toast('10 Sekunden weg',900);wach();await warte(480);if(id===lauf_&&ST)sturmWeiter()}
function sturmEnde(){const s=ST;ST=null;clearTimeout(uhrT);lauf_++;ruhe=true;gsWon=true;const neu=s.n>(save[s.art]||0);if(neu)save[s.art]=s.n;V.sicht=1;wach();if(s.n)Etappe.sieg(false);store();Sound.play(neu?'win':'lose');umAb&&umAb();sturmZeit=s;fenster({t:neu?'Neuer Rekord!':s.art==='sturm'?'Zeit um!':'Vorbei!',p:`${s.n} Rätsel gelöst${s.art==='sturm'&&s.best>2?`, beste Serie ${s.best}`:''}.${neu?'':` Dein Rekord: ${save[s.art]||0}.`}`,sturm:true})}
let sturmZeit=null;

// ---------- Geschafft ----------
async function fertig(){const id=lauf_;ruhe=true;V.wahl=-1;V.licht.clear();if(A.typ==='s')return sturmFertig();
 if(A.loesung){A.loesung=false;return}
 gsWon=true;knoepfe();const st=A.gezeigt?1:A.fehler+A.tipps===0?3:A.fehler+A.tipps<=2?2:1;let neu=false,info='';Etappe.sieg(isDaily(level));
 if(A.typ==='r'&&K.matt(A.S)){await umfallen(K.koenig(A.S.b,A.S.w));if(id!==lauf_)return}for(const f of V.fig.filter(f=>f.c!=='X'&&(A.typ==='a'||(f.c<'a')===A.ich)))setTimeout(()=>{f.hop=performance.now()-Math.random()*200;funkeln(f.i,4);wach()},300+Math.random()*350);Sound.play('win');
 if(A.typ==='r'){const p=A.p,mo=[...p.m].filter(k=>MOTIV[k]).sort((a,b)=>MOTIVE.indexOf(a)-MOTIVE.indexOf(b))[0];info=p.t||(mo?`Motiv: ${MOTIV[mo]}`:'');
  if(A.wertung){const e=save.elo||1200,x=1/(1+10**((p.r-e)/400)),k=save.elon<10?120:save.elon<25?60:28,d=Math.round(k*((st===3?1:0)-x));save.elo=Math.max(400,e+d);save.elon++;info+=`${info?'<br>':''}Deine Wertung: ${save.elo} (${d>=0?'+':'−'}${Math.abs(d)})`}}
 if(!isFree(level)){if(isDaily(level))save.daily[level]=Math.max(save.daily[level]||0,st);else{neu=levelStern(st);if(A.typ==='r'&&st===3)save.elo=Math.max(save.elo||0,A.p.r-200)}}
 store();await warte(1250);if(id===lauf_&&!LevelMap.isOpen)fenster({t:isDaily(level)?'Tagesrätsel gelöst!':['Geschafft!','Stark!','Sehr gut!','Klasse!'][level%4],p:info,st,neu})}
function levelStern(st){if(isFree(level)||isDaily(level))return false;const neu=!save.stars[level];save.folge=st===3?(save.folge||0)+1:0;save.stars[level]=Math.max(save.stars[level]||0,st);weiterBis();return neu}
const weiterBis=()=>{save.max=Math.max(save.max,level+1);save.level=Math.min(level+1,save.max)};
function fenster(o){const w=$('win');[...$('wst').children].forEach((s,k)=>{s.className=k<(o.st||0)?'on':'';s.style.animationDelay=(200+k*240)+'ms';s.classList.add('show');if(k<(o.st||0))setTimeout(()=>Sound.play('ding',{rate:1+k*.12}),200+k*240)});$('wst').hidden=!o.st;
 $('wint').textContent=o.t;$('winp').innerHTML=o.p||'';$('winp').hidden=!o.p;Etappe.hide(w);if(o.st&&!isFree(level)&&!isDaily(level))Etappe.show({box:w,worlds:WORLDS,level,stars:n=>save.stars[n]||0,first:o.neu});$('again').hidden=o.st===3||(isFree(level)&&o.st>0&&!o.nochmal&&!o.sturm);$('schwer').hidden=!(o.st===3&&!isFree(level)&&!isDaily(level)&&save.folge>=5&&save.max<301);$('next').hidden=o.meister==='nein';$('next').textContent=o.meister||'Weiter';w.hidden=false;$($('next').hidden?'again':'next').focus({preventScroll:true})}

// ---------- Tipps ----------
async function tipp(){if(!A||ruhe||gsWon)return;Sound.play('tap');if(A.typ==='p'){if(A.tipps>=Tipps.MAX)return toast(Tipps.text);return parTipp()}
 if(A.typ==='r'&&A.stufe===1){A.stufe=2;const z=K.ausUci(A.p.z[A.k]);if(A.tipps<Tipps.MAX)A.tipps++;V.wahl=z.f;V.licht.clear();V.licht.set(z.t,[GOLD,.95]);V.puls=z.t;huepf(z.f);knoepfe();wach();return}
 if(A.tipps>=Tipps.MAX)return loesung();A.tipps++;knoepfe();
 if(A.typ==='r'){A.stufe=1;const z=K.ausUci(A.p.z[A.k]);V.wahl=-1;V.licht.clear();V.licht.set(z.f,[GOLD,.7]);V.puls=z.f;huepf(z.f);return}
 aufgTippHilfe()}
// Nach drei Tipps darf man sich die Lösung zeigen lassen und spielt sie dann selbst (ein Stern)
async function loesung(){const id=++lauf_;ruhe=true;const alt=A;A.gezeigt=true;toast('So geht es. Danach bist du dran.');
 if(A.typ==='r'){const p=A.p;while(A.k<p.z.length){await ausfuehren(K.ausUci(p.z[A.k]));if(id!==lauf_)return;A.k++;await warte(620);if(id!==lauf_)return}await warte(700);if(id!==lauf_)return;starteRaetsel(alt.p0||p,{gezeigt:true,tipps:3,wertung:alt.wertung,p0:alt.p0||p});return}
 const d=A.d;if(A.rest){A.b=d.loes.slice();stelle(A.b);A.rest=[];fach()}else{A.b=d.b.slice();if(d.art==='reise'){A.i=d.start;A.da=[d.start]}if(d.art==='schleich')A.i=d.ich;aufgBrett();V.licht.clear();
  for(let n=0;n<90;n++){const s=aufgSchritt();if(!s)break;const[f,t]=s;if(d.art==='kette'){A.b[t]=A.b[f];A.b[f]='';await zeige(A.b,{f,t})}else{if(A.da)A.da.push(t);else if(A.b[t]!=='X')A.b[t]='';A.i=t;await zeige(aufgArr(),{f,t})}if(id!==lauf_)return;if(d.art==='schleich'&&A.i===d.ziel||d.art==='kette'&&A.b.filter(Boolean).length===1)break;await warte(d.art==='reise'?90:420);if(id!==lauf_)return}}
 await warte(1700);if(id!==lauf_)return;starteAufgabe(d,{gezeigt:true,tipps:3})}
function knoepfe(){if(!A)return;const t=A.typ;$('undo').hidden=t==='r'||t==='s';$('neu').hidden=t==='s'||t==='r';$('hint').hidden=t==='s';$('raus').hidden=t!=='s';$('undo').disabled=t==='a'?!A.zurueck.length:t==='p'&&(!A.uci.length||!!A.ende);
 const n=Tipps.MAX-A.tipps,l=n<=0&&(t==='r'||t==='a')&&!A.gezeigt;$('hintT').textContent=l||(n<=0&&t!=='p'&&A.gezeigt)?'Lösung':'Tipp';Tipps.show($('hint'),n,l||A.gezeigt);if(n<=0&&t!=='p'){const b=$('hint').querySelector('.tipn');b&&(b.hidden=true);$('hint').setAttribute('aria-label','Lösung zeigen')}else{const b=$('hint').querySelector('.tipn');b&&(b.hidden=false)}}

// ---------- Laden ----------
async function load(n){$('win').hidden=true;umAb&&umAb();ST=null;clearTimeout(uhrT);gsWon=false;level=n;const id=++lauf_;ruhe=true;save.mode=isFree(n)?'free':isDaily(n)?'tag':'lv';if(!isFree(n)&&!isDaily(n))save.level=n;local();
 let c;try{c=isFree(n)?await freiInhalt():isDaily(n)?await tagesInhalt(n):await inhalt(n)}catch(e){toast('Dafür brauchst du kurz Internet.');c={r:zeile(SCHACH.karte[streu(n+Date.now(),288)])}}if(id!==lauf_)return;
 const w=isFree(n)?SAETZE.indexOf(save.free.satz||'holz')*3+n%3:welt(n);V.N=c.a?c.a.N:8;if(c.r&&!c.r.n&&n>360&&!isFree(n))merke1(c.r.f);if(c.m!=null)return starteMeister(c.m);satz(satzVon(w),w);kopf(isDaily(n)?'Tagesrätsel':isFree(n)?'Freies Spiel':'Level '+n,c.a?AUFG[c.a.art][0]:isFree(n)?c.r.n||(c.r.r?'Schwierigkeit '+c.r.r:''):isDaily(n)?'':n>360?'Meisterklasse':WELT[w][0]);
 if(c.r&&c.r.n)kopf($('lvl').textContent,'Klassiker');if(c.a)starteAufgabe(c.a);else starteRaetsel(c.r,{wertung:c.wertung,geheim:c.geheim?1:0})}
const FA={mir:'Passend zu mir',m1:'Matt in 1',m2:'Matt in 2',m3:'Matt in 3',m4:'Matt in 4 und mehr',takt:'Gewinnzug finden',end:'Endspiel',remis:'Remis retten',klass:'Klassiker',...Object.fromEntries(Object.entries(AUFG).map(([k,v])=>[k,v[0]]))};
const SR={m1:[700,1150,1650,2150],m2:[900,1450,2000,2550],m3:[1100,1600,2150,2700],m4:[1250,1750,2300,2700],takt:[1000,1550,2150,2800],end:[1000,1600,2150,2800],remis:[1100,1500,1900,2450]};
async function freiInhalt(){const f=save.free,a=f.a||'mir';if(AUFG[a])return{a:eigene(a,[1,3,5,6][f.s??1]+(Math.random()<.4&&f.s<3?1:0),1+Math.floor(Math.random()*1e9),Math.floor(Math.random()*120))};if(a==='klass')return{r:klass(f.k||0)};const m=await mehr();
 if(a==='mir'){const L=[m.takt,m.m2,m.m3,m.end,m.takt,m.m1,m.m4][Math.floor(Math.random()*7)];return{r:ausVorrat(L,(save.elo||1200)+100),wertung:true}}return{r:ausVorrat(m[a],SR[a][f.s??1]+(Math.random()-.5)*200)}}

// ---------- Menüs ----------
const weiterFrei=()=>{const f=save.free;if(f.a==='klass'){f.k=((f.k||0)+1)%SCHACH.klassiker.length;local()}load(FREE+Math.floor(Math.random()*1e6))};
$('next').onclick=()=>{$('win').hidden=true;Sound.play('tap');if(A&&A.auf&&!sturmZeit){if(isFree(level))return openHeraus();if(!save.stars[level])weiterBis();store();return load(level+1)}if(A&&A.typ==='p'&&!sturmZeit)return partie(A.ende&&A.ende.e&&(A.ende.e>0)===(A.ich==='w')&&A.g>=0?Math.min(5,A.g+1):A.g);if(sturmZeit){sturmZeit=null;return openHeraus()}if(isFree(level))return weiterFrei();if(isDaily(level))return openMap();if(level<=360&&level%30===0)return openMap({level,stars:save.stars[level]||0});load(level+1)};
$('again').onclick=()=>{$('win').hidden=true;Sound.play('tap');if(sturmZeit){const a=sturmZeit.art;sturmZeit=null;return sturm(a)}if(A.auf)return starteMeister(A.auf.i,true);if(A.typ==='p')return startePartie({v:A.v,g:A.g,ich:save.pw.f==='z'||A.g>=0&&!save.pw.f?A.ich==='w'?'b':'w':A.ich});gsWon=false;if(A.typ==='a')starteAufgabe(A.d);else starteRaetsel(A.p0||A.p)};
$('schwer').onclick=()=>{Sound.play('tap');$('win').hidden=true;frage(true)};
$('undo').onclick=()=>{if(A.typ==='p'){Sound.play('tap');return parZurueck()}if(!ruhe)aufgZurueck()};
$('neu').onclick=()=>{Sound.play('tap');if(A.auf)return gsWon||starteMeister(A.auf.i,true);if(A.typ==='p')return partie();if(gsWon)return;const g=A.gezeigt,t=A.tipps,f=A.fehler;starteAufgabe(A.d,{gezeigt:g,tipps:t,fehler:f});knoepfe()};
$('hint').onclick=tipp;$('raus').onclick=()=>{if(ST)sturmEnde()};
{const real=document.createElement('button');real.hidden=true;document.body.appendChild(real);Sound.button(real);const show=()=>{const l=real.getAttribute('aria-label')||'',m=/Ton aus/.test(l)?2:/Nur/.test(l)?1:0;$('snd').innerHTML=$('i-ton'+m).innerHTML+['Musik','Töne','Stumm'][m];$('snd').setAttribute('aria-label',l)};show();$('snd').onclick=()=>{real.click();show()}}
function openMap(celebrate){const td=DAILY+today(),ds=save.daily[td]||0;const spiel=n=>{load(n)};
 LevelMap.open({title:'Levelkarte',worlds:WORLDS,stars:n=>save.stars[n]||0,max:save.max,current:Math.min(save.max,isDaily(level)||isFree(level)||A&&A.typ==='p'?save.level:celebrate?level+1:gsWon?save.level:level),
  special:n=>n<=360&&n%30===0?{kind:'end',img:'../art/schach/m-krone.webp'}:n%30===15?{kind:'end',img:'../art/schach/g5.webp'}:n%5===0?{kind:'end',img:'../art/schach/m-springer.webp'}:null,
  daily:{title:'Tagesrätsel',text:ds?`${ds} von 3 Sternen geschafft`:'Heute noch offen',done:!!ds,onClick:()=>spiel(td)},celebrate,free:{onClick:()=>openFree()},onPick:spiel})}
$('back').onclick=()=>{store();if(parent!==window)parent.postMessage('spielkiste:home','*');else location.href='../index.html'};
const satzWahl=()=>SAETZE.map(s=>({v:s,t:SATZN[s],img:`../art/schach/s-${s}.webp`}));
function openFree(){const f=save.free,eigen=k=>!!AUFG[k];
 FreePlay.open({title:'Freies Spiel',intro:' ',value:{a:f.a||'mir',s:f.s??1,k:f.k||0,satz:f.satz||'holz'},groups:[
  {id:'a',label:'Aufgabe',choices:['mir','m1','m2','m3','m4','takt','end','remis','klass',...FOLGE].map(k=>({v:k,t:FA[k]})),def:'mir'},
  {id:'s',label:'Schwierigkeit',choices:v=>v.a==='mir'?[{v:1,t:save.elo?`Deine Wertung: ${save.elo}`:'Passt sich dir an'}]:v.a==='klass'?SCHACH.klassiker.map((k,i)=>({v:'k'+i,t:k.n})):[{v:0,t:'Leicht'},{v:1,t:'Mittel'},{v:2,t:'Schwer'},{v:3,t:'Meister'}],def:1},
  {id:'satz',label:'Figuren',pics:true,choices:satzWahl(),def:'holz'}],
  map:()=>openMap(),onStart:v=>{const k=String(v.s);save.free={a:v.a,s:k[0]==='k'?f.s??1:+v.s,k:k[0]==='k'?+k.slice(1):f.k||0,satz:v.satz};local();load(FREE+Math.floor(Math.random()*1e6))}})}
// Auswahl der Herausforderungen; bei den Stellungen ist die erste ungelöste vorgewählt
function openHeraus(){const E={a:'erste'},rek=k=>[{v:-1,t:save[k]?`Rekord: ${save[k]} gelöst`:'Noch kein Rekord'}],st=a=>{const L=SCHACH.meister.map((d,i)=>[d,i]).filter(([d])=>d.a===a);E.m=(L.find(([,i])=>!save.mei[i])||L[0])[1];return L.map(([d,i])=>({v:i,t:(save.mei[i]?'✓ ':'')+d.n,sub:a==='e'?d.t:d.z==='s'?'Gewinne gegen König Konrad.':'Halte das Remis gegen König Konrad.'}))};
 FreePlay.open({title:'Meisterprobe',intro:' ',go:'Los geht’s',value:{a:save.her||'sturm'},groups:[
  {id:'a',label:'Art',choices:[{v:'sturm',t:'Rätselsturm',sub:'Drei Minuten auf Zeit.'},{v:'ohne',t:'Ohne Fehler',sub:'Ein Irrtum, und es ist vorbei.'},{v:'blind',t:'Blind',sub:'Merk dir die Figuren, dann verschwinden sie.'},{v:'e',t:'Endspiele',sub:'Berühmt und tückisch.'},{v:'p',t:'Stellungen',sub:'Aus echten Partien.'},{v:'v',t:'Vorsprung',sub:'König Konrad spielt mit weniger Figuren.'}],def:'sturm'},
  {id:'m',label:'Aufgabe',choices:v=>SERIE[v.a]?rek(v.a):st(v.a),get def(){return E.m}}],
  onStart:v=>{started=true;save.her=v.a;local();if(SERIE[v.a])return sturm(v.a);ST=null;clearTimeout(uhrT);umAb&&umAb();level=FREE;save.mode='free';local();starteMeister(+v.m)}})}
function partie(g){const w=save.pw,P=save.par;
 FreePlay.open({title:'Partie',intro:' ',go:'Los geht’s',value:{v:w.v||0,g:g??w.g??1,f:w.f||'w',s:w.s||'holz'},
  resume:P&&P.uci.length?{title:'Weiterspielen',text:`${ARTN[P.v][0]}, ${P.g<0?'zu zweit':'gegen '+GEGN[P.g][0]}`,onClick:()=>startePartie(P)}:null,
  groups:[{id:'g',label:'Gegner',pics:true,choices:GEGN.map((x,i)=>({v:i,t:x[0].split(' ')[1]+', '+x[1],img:`../art/schach/g${i}.webp`})).concat([{v:-1,t:'Zu zweit',img:'../art/schach/g6.webp'}]),def:1},
   {id:'v',label:'Spielart',choices:[0,8,1,2,7,4,3,6,5].map(v=>({v,t:ARTN[v][0],sub:ARTN[v][1]})),def:0},
   {id:'f',label:'Du spielst',choices:v=>+v.g<0?[{v:'w',t:'Weiß beginnt'}]:[{v:'w',t:'Weiß'},{v:'b',t:'Schwarz'},{v:'z',t:'Zufall'}],def:'w'},
   {id:'s',label:'Figuren',pics:true,choices:satzWahl(),def:'holz'}],
  onStart:v=>{started=true;save.pw={v:+v.v,g:+v.g,f:v.f,s:v.s};local();level=FREE;startePartie({v:+v.v,g:+v.g,ich:v.f==='z'?Math.random()<.5?'w':'b':v.f})}})}
// Beim allerersten Spielen: Wo soll die Karte beginnen? Wem es zu leicht ist, der kann später von hier weiter nach vorne springen
const EINSTIEG=[[1,700,'Ich lerne noch'],[31,1100,'Ich kann die Regeln gut'],[211,2050,'Ich gewinne fast immer'],[301,2450,'Ich will es richtig schwer']];
function frage(schwerer){const leicht=save.max<211&&save.gefragt<2&&Object.values(save.stars).filter(n=>n===3).length>=5;if(!schwerer&&!leicht&&(save.gefragt||save.max>1))return false;
 const spring=schwerer||leicht,d=$('frage'),L=EINSTIEG.filter(e=>!spring||e[0]>save.max);$('frageT').textContent=spring?'Zu leicht?':'Wie gut spielst du Schach?';const e=$('frageB');e.innerHTML='';
 const n=schwerer?Math.min(level+1,save.max):save.level,K_=(t,u,f)=>{const b=document.createElement('button');b.className='btn';b.innerHTML=`${t}<small>${u}</small>`;b.onclick=()=>{Sound.play('tap');save.gefragt=2;save.folge=0;d.hidden=true;f();store()};e.append(b)};
 if(spring)K_('Weiter wie bisher','Level '+n,()=>load(n));
 for(const[m,elo,t]of L)K_(t,m===1?'Los geht es mit Matt in einem Zug':'Los geht es mit Level '+m,()=>{save.max=save.level=m;save.elo=Math.max(save.elo||0,elo);load(m)});d.hidden=false;return true}
addEventListener('resize',layout);new ResizeObserver(layout).observe($('feld'));document.addEventListener('visibilitychange',()=>{if(ST&&ST.ende)uhr();if(!document.hidden)wach()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&umAb)umAb()});
Sound.song({bpm:66,mel:[69,0,0,72,0,0,76,0,0,0,74,0,0,72,0,0,67,0,0,71,0,0,74,0,0,0,72,0,0,71,0,0],bass:[45,52,45,52,43,50,43,50]});

// ---------- Anleitung ----------
// Kleines Brett: Stellung als Zeilen, Züge [Zeit, von, nach], Licht (t)=>[[Feld, Farbe, Stärke]]
const feldN=(s,N)=>s.charCodeAt(0)-97+(N-s[1])*N;
function hb(N,z,zuege,o={}){const b=z.split('/').join('').split('').map(c=>c==='.'?'':c),D=o.d||(zuege.length?zuege[zuege.length-1][0]+2.4:4);return(c,t,w,h)=>{const T=t<0?(o.still??zuege.length?zuege[0]?.[0]-.1:0):t%D,u=Math.min(w/(N+1.2),h/((N+1.1)*HOCH+.7)),X=w/2,Y=h/2+u*.24,s=o.satz||'holz',P=i=>[X+(i%N-(N-1)/2)*u,Y+(Math.floor(i/N)-(N-1)/2)*HOCH*u];brettBild(c,N,s,X,Y,u);c.imageSmoothingQuality='high';
  const F=b.map((k,i)=>k?{k,i,a:1}:null).filter(Boolean);for(const[t0,f,n,um]of zuege){if(f==='@'){if(T>=t0){const z=Math.min(1,(T-t0)/.4);F.push({k:um,i:feldN(n,N),a:z,h:(1-sanft(z))*.8})}continue}const a=feldN(f,N),e=feldN(n,N),v=F.find(q=>q.i===a&&q.a>0);if(!v||T<t0)continue;const p=Math.min(1,(T-t0)/.7);const g=F.find(q=>q!==v&&q.i===e&&q.a>0);if(g)g.a=p<1?1-Math.max(0,(p-.7)/.3):0;if(p<1){v.v=[a,e,sanft(p),v.k.toLowerCase()==='n']}else{v.i=e;v.v=null;if(um)v.k=um}}
  for(const[i,f,a]of(o.licht?o.licht(T):[]))glanz(c,...P(i),u,f,a);
  if(o.hop)for(const[t0,f]of o.hop){const v=F.find(q=>q.i===feldN(f,N));if(v&&T>t0&&T<t0+.9)v.h=Math.abs(Math.sin((T-t0)/.45*Math.PI))*.22}
  F.filter(q=>q.a>0).map(q=>{let[x,y]=P(q.i);if(q.v){const A_=P(q.v[0]),B=P(q.v[1]);x=A_[0]+(B[0]-A_[0])*q.v[2];y=A_[1]+(B[1]-A_[1])*q.v[2];q.h=Math.sin(q.v[2]*Math.PI)*(q.v[3]?.55:.1)}return{q,x,y}}).sort((a,b)=>a.y-b.y).forEach(({q,x,y})=>sprite(c,q.k,s,x,y-(q.h||0)*u,u,{a:q.a}))}}
const zielL=(N,z,von)=>{const b=z.split('/').join('').split('').map(c=>c==='.'?'':c),i=feldN(von,N),k=b[i];return K.ziele(b,N,i,k).map(t=>[t,b[t]?ORANGE:GOLD,b[t]?.6:.5])};
const geh=(z,von,L,o={})=>hb(5,z,L,{licht:T=>T<L[0][0]?zielL(5,z,von):[],...o});
const teile=()=>[{t:'Tippe eine Figur an, dann ein leuchtendes Feld. Ziehen geht auch.',mal:geh('...../...../..R../...../.....','c3',[[1.8,'c3','c5']])},
 {t:'Greif den König so an, dass er nicht mehr entkommt. Das ist Matt.',mal:hb(5,'k..../..K../...../...../.Q...',[[1.2,'b1','b4']],{licht:T=>T>1.9?[[0,ROT,.6]]:[]})},
 {t:'Stimmt dein Zug nicht, siehst du die Antwort und versuchst es noch einmal.',mal:hb(5,'k.r../...../...../...../.Q..K',[[1.2,'b1','b3'],[2.6,'c5','c1']],{licht:T=>T>3.3?[[24,ROT,.6]]:[]})},
 {ueber:'Das steht oben als Ziel'},
 {n:'Setz den König matt',t:'Darunter steht, in wie vielen Zügen. Jeder deiner Züge zählt.',mal:hb(5,'k..../...../.K.../...../....R',[[1.2,'e1','e5']],{licht:T=>T>1.9?[[0,ROT,.6]]:[],satz:'marmor'})},
 {n:'Finde den stärksten Zug',t:'Gewinne eine Figur oder bring einen Bauern durch. Hier greift der Springer König und Turm zugleich an.',mal:hb(5,'k.r../...../...../...N./....K',[[1.2,'d2','b3']],{licht:T=>T>1.9?[[0,ORANGE,.6],[2,ORANGE,.6]]:[]})},
 {n:'Rette ein Unentschieden',t:'Du stehst schlechter. Verhindere, dass der andere gewinnt.',mal:hb(5,'..k../..P../...../..K../.....',[],{hop:[[.6,'c2']]})},
 {ueber:'So ziehen die Figuren'},
 {n:'König',t:'Ein Feld in jede Richtung, nie auf ein bedrohtes.',mal:geh('...../...../..K../...../.....','c3',[[1.8,'c3','d4']])},
 {n:'Dame',t:'Gerade und schräg, so weit sie will.',mal:geh('...../...../..Q../...../.....','c3',[[1.8,'c3','e5']])},
 {n:'Turm',t:'Gerade, so weit er will.',mal:geh('...../...../..R../...../.....','c3',[[1.8,'c3','c5']])},
 {n:'Läufer',t:'Schräg, so weit er will.',mal:geh('...../...../..B../...../.....','c3',[[1.8,'c3','a5']])},
 {n:'Springer',t:'Zwei Felder vor und eins zur Seite. Er springt über andere.',mal:geh('...../.ppp./..N../...../.....','c3',[[1.8,'c3','d5']])},
 {n:'Bauer',t:'Ein Feld vor, vom Start auch zwei. Er schlägt schräg nach vorn.',mal:hb(5,'...../...p./...../..P../.....',[[1.2,'c2','c3'],[2.8,'c3','d4']])},
 {ueber:'Besondere Züge'},
 {n:'Rochade',t:'Sind König und Turm noch nie gezogen, tippe den König an und dann zwei Felder weiter.',mal:hb(5,'...../...../...../...../.K..R',[[1.2,'b1','d1'],[1.5,'e1','c1']])},
 {n:'Umwandlung',t:'Kommt ein Bauer ans andere Ende, wird er eine Figur deiner Wahl.',mal:hb(5,'...../..P../...../...../.....',[[1.2,'c4','c5','Q']])},
 {n:'En passant',t:'Zieht ein Bauer zwei Felder an deinem vorbei, darfst du ihn sofort schlagen.',mal:(()=>{const a=hb(5,'...p./...../..P../...../.....',[[1,'d5','d3'],[2.4,'c3','d4']],{d:5.2}),b=hb(5,'...../...P./...../...../.....',[],{});return(c,t,w,h)=>{const T=t<0?0:t%5.2;T<3.1?a(c,T,w,h):b(c,0,w,h)}})()},
 {ueber:'Eigene Aufgaben'},
 {n:'Springerreise',t:AUFG.reise[1],mal:hb(4,'N.../..../..../....',[[.8,'a4','c3'],[2,'c3','a2'],[3.2,'a2','c1']],{licht:T=>[[0,.8],[6,2],[8,3.2]].filter(q=>T>q[1]).map(q=>[q[0],GOLD,.6])})},
 {n:'Damenproblem',t:AUFG.damen[1],mal:hb(4,'.Q../...Q/Q.../..Q.',[],{hop:[[.5,'b4'],[1.2,'d3'],[1.9,'a2'],[2.6,'c1']]})},
 {n:'Friedlich',t:AUFG.frieden[1],mal:hb(4,'R.../..../..NB/....',[],{hop:[[.5,'a4'],[1.2,'c2'],[1.9,'d2']],satz:'marmor'})},
 {n:'Wachposten',t:AUFG.wacht[1],mal:(()=>{const z='..../.Q../..../X.XX',b=z.split('/').join('').split('').map(c=>c==='.'?'':c),s=K.bewacht(b,4);return hb(4,z,[],{licht:T=>b.map((k,i)=>[i,GRUEN,.5]).filter(q=>!b[q[0]]&&s[q[0]]&&T>.6+q[0]*.12),satz:'eis'})})()},
 {n:'Schlagkette',t:AUFG.kette[1],mal:VB.kette},
 {n:'Schleichweg',t:AUFG.schleich[1],mal:VB.schleich},
 {ueber:'Partien'},
 {n:'Partie beginnen',t:'Auf dem Startbild steht „Partie“. Dort wählst du Gegner, Spielart, Farbe und Figuren. Zu zweit geht auch.',mal:hb(5,'rnkbr/ppppp/...../PPPPP/RNKBR',[[1.2,'c2','c3']],{satz:'gold'})},
 ...[8,1,2,7,4,3,6,5].map(v=>({n:ARTN[v][0],t:ARTN[v][1],mal:VB[v]})),
 {ueber:'Meisterprobe'},
 {n:'Rätselsturm',t:'Löse in drei Minuten so viele Rätsel wie möglich. Serien bringen Zeit, ein Fehler kostet zehn Sekunden.',mal:hb(5,'k.R../P..../.K.../...../.....',[],{licht:()=>[[0,ROT,.6]],hop:[[.5,'c5'],[1.6,'c5']],satz:'gold'})},
 {n:'Ohne Fehler',t:'Jedes Rätsel ist schwerer als das davor. Beim ersten Irrtum ist Schluss.',mal:hb(5,'k..../...../.K.../...../....R',[[1.2,'e1','e5']],{licht:T=>T>1.9?[[0,GRUEN,.6]]:[],satz:'marmor'})},
 {n:'Blind',t:'Merk dir, wo alle stehen. Dann verschwinden die Figuren, und du ziehst aus dem Kopf. Du hast drei Versuche.',mal:(()=>{const a=hb(5,'k..../...../.K.../...../....R',[]),b=hb(5,'...../...../...../...../.....',[],{licht:()=>[[24,GOLD,.6],[4,GOLD,.6]]});return(c,t,w,h)=>(t<0||t%4<2?a:b)(c,0,w,h)})()},
 {n:'Gegen König Konrad',t:'Gewinne die Stellung oder halte das Remis. Tipps und Rückgängig kosten Sterne. Steht er hoffnungslos, gibt er auf.',mal:hb(5,'..k../...../..K../..P../.....',[[1.2,'c3','b4'],[2.6,'c5','b5']])}];
const VB={8:hb(5,'bnkrr/ppppp/...../PPPPP/BNKRR',[],{hop:[[.5,'a1'],[.9,'b1'],[1.3,'c1'],[1.7,'d1'],[2.1,'e1']]}),1:hb(4,'..../..../.K../....',[[1.2,'b2','b3']],{licht:()=>[5,6,9,10].map(i=>[i,GOLD,.45])}),2:hb(5,'k..../...../...../...../.R...',[[1,'b1','a1']],{licht:T=>T>1.7?[[0,ROT,.6]]:[]}),
 3:hb(4,'..r./..../..../.PR.',[[1.2,'c1','c4']]),4:(()=>{const a=hb(4,'.nr./.p../..../..R.',[[1.1,'c1','c4']],{d:4.6}),b=hb(4,'..../.p../..../....',[],{});return(c,t,w,h)=>{const T=t<0?.5:t%4.6;if(T<1.8)a(c,T,w,h);else{b(c,0,w,h);const z=(T-1.8)/.7,u=Math.min(w/5.2,h/4.93);if(z<1)Schein(c,w/2+u*.5,h/2-u,u*(1+z*1.2),'#ff8a3c',.95*(1-z))}}})(),
 5:hb(5,'k.r../ppp../...../PPPPP/PPPPP',[[1.2,'d2','d3']]),6:hb(5,'...../...../k.K../...../.....',[[1.2,'c3','d4'],[2.4,'d4','d5']],{licht:()=>[0,1,2,3,4].map(i=>[i,GOLD,.4])}),7:hb(4,'k.../..n./..../..R.',[[1,'c1','c3'],[2.4,'@','b2','N']])};
const WACHE=(()=>{const z='X.S./..../rX../.R..',b=z.split('/').join('').split('').map(c=>c==='.'?'':c),g=K.gefahr(b.map(c=>c==='R'?'':c),4,-1);return{z,rot:b.map((c,i)=>g[i]&&!b[i]?[i,ROT,.42]:null).filter(Boolean)}})();
VB.kette=hb(4,'...R/..../B..n/....',[[1,'d4','d2'],[2.3,'d2','a2']]);VB.schleich=hb(4,WACHE.z,[[1,'b1','c1'],[2.3,'c1','c4']],{licht:()=>WACHE.rot});
const anleitung=()=>{for(const[s,L]of[['holz',[4,5]],['marmor',[4]],['eis',[4]],['gold',[5]]]){lade('fig-'+s);for(const n of L)lade(`brett-${s}-${n}`)}Hilfe.open({bg:bild(0),hoch:.86,teile:teile()})};

// ---------- Startbild ----------
const quer=()=>innerWidth>innerHeight*1.15;
function szene(c,el){el.classList.add('sb');const t=document.createElement('div');t.className='sb-titel';t.setAttribute('aria-hidden','true');t.textContent='Schachmeister';el.querySelector('.gs-in').prepend(t);
 const w=document.createElement('div');w.className='sb-zwei';for(const[n,f]of[['Partie',()=>partie()],['Meisterprobe',()=>openHeraus()]]){const b=document.createElement('button');b.type='button';b.innerHTML=mini(n==='Partie'?'K':'n',44,'holz')+`<span><b>${n}</b><small>${n==='Partie'?'Computer oder zu zweit':'Für Mutige'}</small></span>`;b.onclick=()=>{Sound.play('tap');GameStart.hide();f()};w.append(b)}el.querySelector('.gs-list').after(w)}
const zumLevel=()=>{if(!frage())load(save.level)};
const anfang=()=>{started=true;layout();if(A&&A.typ==='p'&&!gsWon)return wach();if(!frage()&&!A)load(save.level)};
if(save.mode==='par'&&save.par){level=FREE;startePartie(save.par)}else{save.mode='lv';level=save.level;load(save.level)}
GameStart.open({szene,title:'Schachmeister',bg:()=>`../art/schach/held-${quer()?'b':'h'}.webp`,label:()=>{const p=A&&A.typ==='p'&&!gsWon&&(!A.auf||isFree(level));return{t:save.max>1||p||geloest()?'Weiterspielen':'Spielen',sub:p?A.auf?A.auf.d.n:`Partie, ${ARTN[A.v][0]}`:A&&A.typ==='p'&&!A.auf||isFree(level)||isDaily(level)?'Level '+save.level:'Level '+(gsWon?save.level:level)}},
 play:anfang,resume:()=>{if(ST){wach();uhr();return}if(!gsWon&&A&&(A.typ==='p'||!isFree(level)&&!isDaily(level))){wach();return}sturmZeit=null;zumLevel()},begin:()=>{started=true;layout()},map:()=>openMap(),hilfe:anleitung,
 daily:()=>{const td=DAILY+today(),ds=save.daily[td]||0;return{text:ds?'Heute geschafft':'Heute noch offen',done:!!ds,onClick:()=>{started=true;load(td)}}},free:()=>openFree()});
if(location.hash==='#test')window.__sm={V,save,load,K,A:()=>A,G:()=>G,teile,mitte,startePartie,starteMeister,openHeraus,meisterEnde,konrad,sturm,partie,openFree,setzeZug,zugRaetsel,ruhe:()=>ruhe,won:()=>gsWon,inhalt,tagesInhalt,freiInhalt,ausVorrat,gesehen,frage,loesung,tipp,ST:()=>ST,anleitung,passt,aufgSetzen,aufgSchritt,aufgZug,parZiele,parEnde,zieh:z=>parZug(z,{})};
}
