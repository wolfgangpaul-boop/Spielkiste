// Goblin-Bergwerk: Ablauf und Bedienung. Der Finger malt, der Trupp gräbt; während er gräbt, darf man schon den nächsten Stollen malen.
(function(){
'use strict';
const $=q=>document.getElementById(q),K=BergKern,{W,H}=K,R=Math.random,kl=(x,a,b)=>x<a?a:x>b?b:x,SP='spielkiste.bergwerk',cv=$('cv');
let S=K.neu();try{const a=JSON.parse(localStorage.getItem(SP));if(a&&a.v===1&&a.f&&a.f.length===W*H)S=a}catch(e){}
const store=()=>{try{localStorage.setItem(SP,JSON.stringify(S))}catch(e){}};
const w=BergWelt(cv);S.f.forEach((o,i)=>{w.sicht[i]=o});w.alle();w.sofortLicht();
const stufe={schmiede:()=>S.hacke+1,taverne:()=>1+(S.goblin>1)+(S.goblin>3),schmelze:()=>S.schmelze};for(const k in stufe)w.haus(k,stufe[k]());

// ---------- Klang ----------
const roh={},puffer={},letzt={};for(const n of['fels','stoss','jubel','holz','tief','flip2'])fetch('../sfx/tiefe/'+n+'.mp3').then(r=>r.arrayBuffer()).then(a=>{roh[n]=a}).catch(()=>{});
const knoten=()=>window.Sound&&Sound.knoten&&Sound.knoten();
function ton(n,v=1,r=1){const k=knoten();if(!k)return;if(roh[n]){const a=roh[n];roh[n]=null;k.ctx.decodeAudioData(a,b=>{puffer[n]=b},()=>{});return}const b=puffer[n],t=k.ctx.currentTime;if(!b||t-(letzt[n]||-1)<.04)return;letzt[n]=t;const q=k.ctx.createBufferSource(),g=k.ctx.createGain();q.buffer=b;q.playbackRate.value=r*(.95+R()*.1);g.gain.value=v*.6;q.connect(g).connect(k.master);q.start()}
const spiel=(n,r,v)=>Sound.play(n,{rate:r||1,vol:v==null?1:v});
// Hacke auf Stein: kurzer Schlag aus Rauschen und einem dumpfen Ton
let rausch=null;function schlag(tief,laut,dauer){const k=knoten();if(!k)return;const c=k.ctx,t=c.currentTime;if(!rausch){rausch=c.createBuffer(1,c.sampleRate,c.sampleRate);const d=rausch.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1}
 const q=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();q.buffer=rausch;f.type='lowpass';f.frequency.setValueAtTime(tief*(9+R()*5),t);f.frequency.exponentialRampToValueAtTime(tief,t+dauer);g.gain.setValueAtTime(laut,t);g.gain.exponentialRampToValueAtTime(.001,t+dauer);q.connect(f).connect(g).connect(k.master);q.start(t,R()*.5,dauer);
 const o=c.createOscillator(),h=c.createGain();o.frequency.setValueAtTime(tief*1.5,t);o.frequency.exponentialRampToValueAtTime(tief*.4,t+dauer*.7);h.gain.setValueAtTime(laut*.9,t);h.gain.exponentialRampToValueAtTime(.001,t+dauer*.8);o.connect(h).connect(k.master);o.start(t);o.stop(t+dauer)}
// Goblinstimme: zwei bis vier quäkende Silben
let sprach=-9;function quak(hoch,n){const k=knoten();if(!k)return;const c=k.ctx;let t=c.currentTime;if(t-sprach<.5)return;sprach=t;for(let i=0;i<(n||2+(R()*3|0));i++){const o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain(),h=(hoch||210)*(.85+R()*.5),l=.06+R()*.07;o.type='sawtooth';o.frequency.setValueAtTime(h,t);o.frequency.linearRampToValueAtTime(h*(.8+R()*.6),t+l);f.type='bandpass';f.Q.value=5;f.frequency.setValueAtTime(600+R()*500,t);f.frequency.linearRampToValueAtTime(900+R()*900,t+l);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.012);g.gain.linearRampToValueAtTime(0,t+l);o.connect(f).connect(g).connect(k.master);o.start(t);o.stop(t+l+.02);t+=l+.025}}

// ---------- Anzeige ----------
let gezeigt=S.gold;const gs=$('geld').lastChild;function geld(d){gezeigt+=d;gs.textContent=Math.round(gezeigt);const g=$('geld');if(d>0){g.classList.remove('pu');void g.offsetWidth;g.classList.add('pu')}knoepfe()}
const bilder=w.fotos(),KN=[...document.querySelectorAll('.kf')];for(const b of KN)b.innerHTML='<i class="voll"></i><img alt=""><b></b><span><i class="mu"></i><u style="text-decoration:none"></u></span>';
function knoepfe(){for(const b of KN){const k=b.dataset.w,p=K.preis(S,k),q=b.children;b.hidden=p==null;if(p==null)continue;const da=gezeigt>=p,neu=da&&!b.classList.contains('da');b.classList.toggle('da',da);b.classList.toggle('arm',!da);q[0].style.height=da?0:Math.min(100,gezeigt/p*100)+'%';
  const im=k==='hacke'?bilder['hacke'+(S.hacke+1)]:bilder[k];if(q[1].src!==im)q[1].src=im;q[2].textContent=k==='hacke'?['Spitzhacke','Bohrer'][S.hacke]:k==='goblin'?'Goblin':'Schmelze';q[3].lastChild.textContent=p;if(neu&&!vor)spiel('pop',1.2,.6)}}
function text(t,x,y,kl_){const e=document.createElement('div'),p=w.schirm(x,y,.5);e.className='ft '+(kl_||'');e.textContent=t;e.style.setProperty('--y',kl(p[1],110,innerHeight-170)+'px');document.body.appendChild(e);const br=e.offsetWidth/2+12;e.style.setProperty('--x',kl(p[0],br,innerWidth-br)+'px');setTimeout(()=>e.remove(),1750)}
const HAUSI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12l8-7.500 8 7.500M6.500 10.500V20h11v-9.500M10.500 20v-5h3v5"/></svg>',RUNTER='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v15M5.500 13l6.500 6.500 6.500-6.500"/></svg>';

// ---------- Trupp ----------
// pfad: Felder hintereinander, s: Stelle des Vordersten darauf. Alle anderen laufen in seiner Spur
let pfad=[4,4+W],s=1,reihe=[],akt=null,phase='',k=0,hz=0,warte=0,russ=0,jubel=0,graebt=false,schlagT=0,vor=true,zeit=0,film=null,fertigN=0;
{const N=[...K.verbunden(S)].sort((a,b)=>b-a);if(S.zuege){pfad=[N[0]];s=0}}
const jitter=[...Array(20)].map((_,i)=>({x:(R()-.5)*.24,z:-.36-(i%3)*.24-R()*.08,p:R()*6,d:R()<.5?-1:1}));
const ort=q=>{q=kl(q,0,pfad.length-1);const i=Math.floor(q),a=pfad[i],b=pfad[Math.min(pfad.length-1,i+1)],t=q-i;return[w.X(a)+(w.X(b)-w.X(a))*t,w.Y(a)+(w.Y(b)-w.Y(a))*t,w.X(b)-w.X(a),b!==a?Math.abs(w.Y(b)-w.Y(a)):0]};
const tempo=()=>[.27,.20,.10][S.hacke];
function sagSchicht(i){return K.schicht(i/W|0)}
function oeffne(i,leise){if(w.sicht[i]>=1)return;w.setze(i,1);if(!leise)w.hacken(w.X(i),w.Y(i),sagSchicht(i),S.hacke>1?7:10)}
function ereignis(e){const x=w.X(e.i),y=w.Y(e.i);
 if(e.erz!=null){spiel('ding',.8+Math.min(8,e.n)*.11+e.erz*.05,.8);w.fliege('ksar'[e.erz],x,y,0,()=>spiel('pop',1.1,.4));if(e.n>=2)text(e.n>=3?'×'+K.mal(e.n):e.n+'',x,y+.3,e.n>=3?'':'we')}
 else if(e.goblin){quak(330,5);ton('jubel',.6);jubel=1.1;w.hacken(x,y,sagSchicht(e.i),16);text('+1',x,y+.4,'we');knoepfe()}
 else if(e.ader){ton('jubel',.5);spiel('ding',.7);w.muenzen(x,y,8,3);adern.push({i:e.i,t:1})}
 else if(e.bumm){warte=Math.max(warte,.5);setTimeout(()=>{schlag(60,1.3,.75);ton('stoss',1,.7);w.bumm(x,y,sagSchicht(e.i));for(const j of e.bumm)oeffne(j,true);russ=2.6;quak(260,4)},190)}}
const adern=S.adern.map(i=>({i,t:R()*3}));
function schritt(dt){graebt=false;if(film)return;if(warte>0){warte-=dt;return}
 if(!akt){if(!reihe.length)return;akt=reihe.shift();const L=K.laufe([...w.sicht].map(x=>x>.5),pfad[Math.round(s)],akt.weg[0])||[akt.weg[0]];s=Math.round(s);pfad=pfad.slice(Math.max(0,s-14),s+1);s=pfad.length-1;pfad.push(...L.slice(1));phase='gehen';akt.v=Math.max(8,L.length/.75);k=0;quak()}
 if(phase==='gehen'){s=Math.min(pfad.length-1,s+dt*akt.v);if(s>=pfad.length-1){phase='graben';hz=0;feldFertig()}return}
 // graben
 if(s<pfad.length-1){s=Math.min(pfad.length-1,s+dt*(S.hacke>1?14:9));return}
 if(k>=akt.weg.length){auszahlen();return}
 const i=akt.weg[k];if(w.sicht[i]>=1){pfad.push(i);feldFertig();return}
 graebt=true;hz+=dt/tempo();schlagT+=dt/tempo();const teil=Math.min(2,Math.floor(hz*2));if(teil>(akt.teil||0)){akt.teil=teil;schlag([95,120,150][sagSchicht(i)]||110,.34,.11);if(R()<.4)ton('fels',.35,1.1+R()*.3);if(teil<2){w.setze(i,.42);w.hacken((w.X(i)+w.X(akt.weg[k-1]))/2,(w.Y(i)+w.Y(akt.weg[k-1]))/2,sagSchicht(i),5)}}
 if(hz>=1){hz=0;akt.teil=0;oeffne(i);pfad.push(i);feldFertig()}}
function feldFertig(){for(const e of akt.R.E[k])ereignis(e);k++;akt.k=k}
function auszahlen(){const Q=akt.R,[x,y]=ort(s);if(Q.gold){const n=Math.min(12,3+Q.gold/8|0);const best=Math.max(...Q.n.map(K.mal));text('+'+Q.gold,x,y+1.2,'gr');if(best>1){jubel=.9;ton('jubel',.45);quak(300,4)}let rest=Q.gold;for(let j=0;j<n;j++){const t=j===n-1?rest:Math.floor(Q.gold/n);rest-=t;w.fliege('m',x+(R()-.5),y+(R()-.5)*.6,j*.045,()=>{geld(t);spiel('pop',1.3+j*.05,.35)})}}
 for(const i of Q.auf)oeffne(i,true);const neu=K.nachschub(S);if(neu.length)store();const D=Q.drache;akt=null;if(D)finale()}

// ---------- Malen ----------
let mal=null,schieb=null,folge=-2.6,frei=0,hart=0;
const zeiger=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
function zuHart(i){const t=performance.now();if(t-hart<700)return;hart=t;schlag(300,.4,.09);spiel('bump',1.3,.7);text('Zu hart!',w.X(i),w.Y(i)+.3,'we');const b=KN[0];if(!b.hidden){b.classList.remove('nein');void b.offsetWidth;b.classList.add('nein')}}
function anfang(px,py){const f=w.feld(px,py);if(!f)return null;const c=kl(f.c,0,W-1);if(f.r<0||f.r>=H-1||f.c<-1||f.c>W)return null;const i=K.idx(c,f.r),N=K.verbunden(S);if(N.has(i))return[i];const L=K.hin(S,i,K.puste(S));if(L)return L;if(!K.kannst(S,i)){const r=w.schirm(w.X(i),w.Y(i));if([...N].some(j=>Math.abs(j%W-c)+Math.abs((j/W|0)-f.r)<4))zuHart(i)}return null}
function ziehe(px,py){const f=w.feld(px,py);if(!f)return;const zc=kl(f.c,0,W-1),zr=kl(f.r,0,H-2),z=K.idx(zc,zr),L=mal.weg;let da=L.indexOf(z);if(da>=0){if(da<L.length-1){L.length=da+1;rechne()}return}
 const p=K.puste(S);for(let n=0;n<24;n++){const a=L[L.length-1],c=a%W,r=a/W|0,dx=zc-c,dy=zr-r;if(!dx&&!dy)break;const wahl=Math.abs(dx)>=Math.abs(dy)?[[Math.sign(dx),0],[0,Math.sign(dy)]]:[[0,Math.sign(dy)],[Math.sign(dx),0]];let ok=false;
  for(const[x,y]of wahl){if(!x&&!y)continue;const j=K.idx(c+x,r+y);const q=L.indexOf(j);if(q>=0){if(q===L.length-2){L.length=q+1;ok=true;break}continue}if(!K.kannst(S,j)){if(K.schicht(r+y)>S.hacke)zuHart(j);continue}if(K.rechne(S,[...L,j]).kosten>p){if(!mal.leer){mal.leer=1;spiel('bump',.9,.5)}continue}L.push(j);mal.leer=0;ok=true;break}
  if(!ok)break}rechne()}
function rechne(){const Q=K.rechne(S,mal.weg),h=Q.holen.filter(i=>'ksar'.includes(S.d[i])).length;if(h>(mal.h||0)){const l=Q.E.flat().filter(e=>e.erz!=null).pop();spiel('ding',.75+Math.min(9,l?l.n:1)*.12,.55)}else if(mal.weg.length!==mal.n)spiel('tap',1.3+Q.kosten*.03,.35);mal.h=h;mal.n=mal.weg.length;mal.R=Q}
function blase(){const b=$('blase');if(!mal||!mal.R||!mal.R.kosten&&!mal.R.holen.length){b.classList.remove('an');return}const Q=mal.R,p=K.puste(S),m=Math.max(...Q.n.map(K.mal));b.classList.add('an');const q=b.firstChild.children;q[1].textContent=Q.gold;q[2].textContent=m>1?'×'+m:'';const u=b.lastChild;if(u.children.length!==p)u.innerHTML='<i></i>'.repeat(p);[...u.children].forEach((e,i)=>e.classList.toggle('v',i<p-Q.kosten));
 const l=b.offsetWidth/2;b.style.transform=`translate(${kl(mal.px,l+8,innerWidth-l-8)-l}px,${Math.max(74,mal.py-138)}px)`}
let zwei=0;cv.addEventListener('pointerdown',e=>{if(vor||film)return;if(!e.isPrimary){// zweiter Finger: nicht graben, sondern die Mine verschieben
 mal=null;blase();zwei=1;schieb=null;return}zwei=0;const[px,py]=zeiger(e);try{cv.setPointerCapture(e.pointerId)}catch(_){}const L=reihe.length<3?anfang(px,py):null;reise=null;if(L){mal={weg:L,px,py,x0:px,y0:py};rechne()}else schieb={py,y:w.blick.y}});
cv.addEventListener('pointermove',e=>{if(!e.isPrimary)return;const[px,py]=zeiger(e);if(zwei&&!schieb){schieb={py,y:w.blick.y};reise=null}if(mal){for(const q of e.getCoalescedEvents?e.getCoalescedEvents():[e]){const[a,b]=zeiger(q);ziehe(a,b)}mal.px=px;mal.py=py;ziehe(px,py)}else if(schieb){w.blick.y=grenze(schieb.y+(py-schieb.py)/w.px);frei=1}});
function los(e){if(!e.isPrimary)return;schieb=null;if(!mal)return;const L=mal.weg;mal=null;blase();if(e.type==='pointercancel')return;const Q=K.grab(S,L);if(!Q)return;reihe.push({weg:L,R:Q});frei=0;$('hand').hidden=true;lehrt=false;folge=Math.min(-w.sichtH*.10,w.Y(L[L.length-1])-w.sichtH*.10);store()}
cv.addEventListener('pointerup',los);cv.addEventListener('pointercancel',los);cv.addEventListener('wheel',e=>{if(vor||film)return;w.blick.y=grenze(w.blick.y-e.deltaY*.012);frei=1},{passive:true});
const oben=()=>w.sichtH*.12,grenze=y=>kl(y,-H+w.sichtH*.40,oben());

// ---------- Kaufen ----------
let reise=null;
function besuch(haus,txt){const n=stufe[haus]();const x={schmiede:-3,taverne:1.7,schmelze:3.2}[haus];reise={t:0,haus,n,txt,x,zu:w.blick.y,gebaut:false}}
for(const b of KN)b.addEventListener('click',()=>{const a=b.dataset.w,p=K.preis(S,a);if(vor||film||p==null)return;if(gezeigt<p){b.classList.remove('nein');void b.offsetWidth;b.classList.add('nein');spiel('bump',1,.5);return}
 const alt={taverne:stufe.taverne()};if(!K.kaufe(S,a))return;b.classList.remove('da');geld(-p);spiel('brick',.8,.9);ton('holz',.8);jubel=1.4;store();
 if(a==='hacke')besuch('schmiede',['Spitzhacke!','Bohrer!'][S.hacke-1]);else if(a==='schmelze')besuch('schmelze','Mehr Gold!');else{quak(320,4);if(stufe.taverne()!==alt.taverne)besuch('taverne','+1 Goblin');else{const[x,y]=ort(s);text('+1 Goblin',x,y+1,'we')}}});
$('nav').onclick=()=>{if(film)return;spiel('tap');reise=null;frei=1;zielY=w.blick.y<-w.sichtH*.08||frei&&w.blick.y<oben()-2&&S.tief<8?oben():folge;if(zielY===folge)frei=0};let zielY=null;

// ---------- Finale ----------
const FB={wach:0,bruell:0};
function finale(){film={t:0,stufe:0};document.body.classList.add('film');mal=null;blase();spiel('win',.9);store()}
function filmen(dt){film.t+=dt;const t=film.t;w.blick.y+=((film.stufe<3?-33.2:oben()-1)-w.blick.y)*Math.min(1,dt*(film.stufe<3?2.6:2.3));w.blick.zoom+=((film.stufe<3?1.25:1)-w.blick.zoom)*Math.min(1,dt*2);
 if(film.stufe===0&&t>1.8){film.stufe=1;FB.wach=1;ton('tief',1,.8);quak(380,5)}
 if(film.stufe===1&&t>3.1){film.stufe=2;FB.bruell=1;for(let i=0;i<5;i++)setTimeout(()=>schlag(48+i*6,1.1,.6),i*170);w.ruettel(.8)}
 if(film.stufe===2){w.ruettel(.45);if(R()<.7)w.feuer(-2.6+R()*4,-33.4+R()*1.5,2);if(t>4.3){film.stufe=3;FB.bruell=.3;russ=9;const L=K.laufe([...w.sicht].map(x=>x>.5),pfad[Math.round(s)],4)||[4];pfad=L;s=0;film.v=L.length/2.6;quak(420,6)}}
 if(film.stufe===3){s=Math.min(pfad.length-1,s+dt*film.v);const[x,y]=ort(s-3);if(R()<.8)w.feuer(x,y,2);w.blick.y=Math.max(w.blick.y,Math.min(oben()-1,ort(s)[1]));if(s>=pfad.length-1){film.stufe=4;film.t4=t;schlag(55,1.4,.9);ton('jubel',1);w.ruettel(.7);w.feuer(0,.4,26);w.muenzen(0,.5,60,6);S.gold+=1000;S.gesamt+=1000;for(let j=0;j<10;j++)w.fliege('m',R()-.5,1,.3+j*.08,()=>geld(100));FB.bruell=0;store()}}
 if(film.stufe===4){jubel=1;w.blick.y+=(oben()-1-w.blick.y)*Math.min(1,dt*3);if(t-film.t4>2.8&&$('ende').hidden){const m=Math.max(1,Math.round(S.zeit/60));$('etext').textContent=`Die Goblins sind rußig, aber reich: ${S.gesamt} Gold in ${m} ${m===1?'Minute':'Minuten'}.`;$('ende').hidden=false}}}
$('weiter').onclick=()=>{$('ende').hidden=true;film=null;document.body.classList.remove('film');FB.wach=1;folge=oben()-1;w.blick.zoom=1;spiel('tap');knoepfe()};
$('neu').onclick=()=>{S=K.neu();fertigN=1;store();location.reload()};

// ---------- Vormachen ----------
let lehrt=S.zuege===0,lt=0;const LEHRE=[13,22,31,32,41];
function lehre(dt,B){const h=$('hand');if(!lehrt||vor||mal||film){h.hidden=true;return}lt=(lt+dt)%3.1;const q=kl((lt-.35)/1.7,0,1)*(LEHRE.length-1),i=Math.floor(q),t=q-i,a=LEHRE[i],b=LEHRE[Math.min(LEHRE.length-1,i+1)],x=w.X(a)+(w.X(b)-w.X(a))*t,y=w.Y(a)+(w.Y(b)-w.Y(a))*t,p=w.schirm(x,y,.2);h.hidden=lt>2.8;h.style.transform=`translate(${p[0]-28}px,${p[1]-10}px)`;h.style.opacity=lt<.2?lt*5:lt>2.5?(2.8-lt)*3.3:1;if(lt<2.8){B.striche.push({w:LEHRE.slice(0,i+1+(t>.6?1:0)),f:0xfff4de,dick:.2,ende:0});for(const j of LEHRE.slice(0,i+1))if(S.d[j])B.huepf.set(j,1)}}

// ---------- Schleife ----------
let lz=0;function bild(t){requestAnimationFrame(bild);const dt=Math.min(.05,(t-lz)/1000||0);lz=t;zeit+=dt;lauf(dt)}
function lauf(dt){if(!vor&&!film)S.zeit+=dt;schritt(dt);russ-=dt;jubel-=dt;
 const B={S,goblins:[],striche:[],huepf:new Map(),rot:null,graebt,wach:FB.wach,bruell:FB.bruell};{const r=$('geld').getBoundingClientRect();B.zielPx=[r.left+22,r.top+26]}
 if(film)filmen(dt);else{
  // Kamera: folgt dem Ziel des letzten Strichs, steht still, solange gemalt wird
  if(mal){const o=mal.py;if(o>innerHeight-190&&w.blick.y>grenze(-99)){w.blick.y=grenze(w.blick.y-dt*(o-innerHeight+190)*.07);ziehe(mal.px,mal.py)}else if(o<100&&w.blick.y<oben()){w.blick.y=grenze(w.blick.y+dt*5);ziehe(mal.px,mal.py)}}
  else if(reise){reise.t+=dt;const q=reise;const hin=q.t<1.75;w.blick.y+=((hin?oben()-.6:folge)-w.blick.y)*Math.min(1,dt*7);if(!q.gebaut&&q.t>.5){q.gebaut=true;w.haus(q.haus,q.n,true);schlag(80,.8,.3);ton('holz',1);const z=q.haus==='taverne'?-6:-2.7;for(let j=0;j<10;j++)w.rauch(q.x+(R()-.5)*2,.3+R()*1.4,z+1.6,.28+R()*.2,0xc9ad86);text(q.txt,q.x*.6,2.6,'gr')}if(q.t>2.6)reise=null}
  else if(!vor){const z=frei&&zielY!=null?zielY:frei?null:folge;if(z!=null)w.blick.y+=(z-w.blick.y)*Math.min(1,dt*(frei?6:3));if(frei&&zielY!=null&&Math.abs(zielY-w.blick.y)<.05)zielY=null}
  else w.blick.y=folge}
 if(schieb)zielY=null;const na=w.blick.y<-w.sichtH*.02;if($('nav').dataset.a!==''+na){$('nav').dataset.a=na;$('nav').innerHTML=na?HAUSI:RUNTER;$('nav').setAttribute('aria-label',na?'Zum Dorf':'In die Mine')}
 // Striche
 if(akt)B.striche.push({w:akt.weg.slice(Math.max(0,k-1)),f:0xe9a83a,dick:.12,ende:0});for(const r of reihe)B.striche.push({w:r.weg,f:0xe9a83a,dick:.12,ende:0});
 if(mal){B.striche.push({w:mal.weg,f:mal.leer?0xffb12a:0xfff4de,dick:.2,ende:1});for(const e of mal.R.E.flat()){B.huepf.set(e.i,1);if(e.bumm)(B.rot=B.rot||[]).push(...e.bumm)}}blase();lehre(dt,B);
 // Trupp
 const n=K.koepfe(S)-offeneRettung();for(let j=0;j<n;j++){const J=jitter[j],q=s-j*(akt?.42:.5),[x,y,dx,dy]=ort(q),laeuft=(phase==='gehen'&&akt||film&&film.stufe===3)&&q>0||akt&&s<pfad.length-1,vorn=graebt&&j<Math.max(3,n*.5);const eng=q<0?(-q)*.3*(j%2?1:-1):0;const zx=akt&&akt.weg[k]!=null&&graebt?w.X(akt.weg[k])-x:dx;J.d=Math.abs(zx)>.1?Math.sign(zx):J.d;J.r=(J.r||0)+(J.d-(J.r||0))*Math.min(1,dt*10);J.p+=dt*(laeuft?17:jubel>0?12:3+j%3);
  B.goblins.push({x:kl(x+J.x+kl(eng,-.3,.3),-4.4,4.4),y:y-.47+(dy&&!laeuft?0:0),z:J.z,dreh:laeuft||graebt?J.r:J.r*.45,gang:J.p,geht:laeuft,schlag:vorn?.5+.5*Math.sin(schlagT*Math.PI*4+j*1.3):null,nr:j,zeug:S.hacke,russ:russ>0,jubel:jubel>0&&!graebt})}
 // Vorarbeiter an den Goldadern
 for(const a of adern){a.t+=dt;const x=w.X(a.i),y=w.Y(a.i);if(a.t>3){a.t=0;const g=Math.round(K.adergold(a.i)*K.faktor(S)),sicht=Math.abs(y-w.blick.y)<w.sichtH*.42;S.gold+=g;S.gesamt+=g;if(sicht&&!vor){text('+'+g,x,y+.4);w.fliege('m',x,y,0,()=>geld(g));schlag(200,.12,.08)}else geld(g)}
  B.goblins.push({x:x-.3,y:y-.47,z:-.5,dreh:.8,gang:zeit*4,geht:false,schlag:.5+.5*Math.sin(zeit*6+a.i),nr:a.i*3,zeug:1,s:1.05})}
 B.adern=adern;w.blick.x=0;w.lampe&&w.lampe(...ort(s));w.bild(dt,B)}
// Gerettete zählen erst, wenn der Trupp bei ihnen war
function offeneRettung(){let n=0;for(const r of reihe)n+=r.R.E.flat().filter(e=>e.goblin).length;if(akt)for(let j=k;j<akt.R.E.length;j++)n+=akt.R.E[j].filter(e=>e.goblin).length;return n}
function zurueck(){store();if(parent!==window)parent.postMessage('spielkiste:home','*');else location.href='../index.html'}
$('back').onclick=zurueck;if(window.Zurueck)Zurueck.an({tiefe:()=>1,schritt:zurueck});Sound.button($('snd'));
$('los').onclick=()=>{vor=false;document.body.classList.remove('vor');$('start').hidden=true;spiel('tap');quak(280,4);jubel=1;Sound.start&&Sound.start();knoepfe()};
addEventListener('resize',()=>{w.groesse()});addEventListener('pagehide',()=>{if(!fertigN)store()});document.addEventListener('contextmenu',e=>e.preventDefault());
folge=S.zuege?Math.min(-w.sichtH*.10,w.Y(pfad[pfad.length-1])-w.sichtH*.10):-w.sichtH*.10;w.blick.y=folge;gs.textContent=S.gold;knoepfe();
window.Berg={get S(){return S},w,lauf,graben(L){const Q=K.grab(S,L);if(Q){reihe.push({weg:L,R:Q});folge=Math.min(-w.sichtH*.10,w.Y(L[L.length-1])-w.sichtH*.10)}return Q},get ruhig(){return!akt&&!reihe.length&&!film},get film(){return film},geld,setS(f){f(S);for(const h in stufe)w.haus(h,stufe[h]());knoepfe()}};
requestAnimationFrame(t=>{lz=t;bild(t);$('lade').classList.add('weg')});
})();
