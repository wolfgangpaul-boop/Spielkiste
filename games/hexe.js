// Kräuterhexe: Bedienung und Ablauf. Wald und Hof gehen ineinander über, die Stube ist ein eigenes Bild.
(function(){
'use strict';
const K=HexeKern,W=HexeWelt,ST=HexeStube,H=HexeModelle,{hx,R,pr}=W,{KRAUT,TRANK,AUSBAU,ZONE,STUBE,GAST}=K,$=i=>document.getElementById(i),hyp=Math.hypot,Z=Math.random;
const z1=n=>{n=Math.floor(n);if(n<1e4)return n.toLocaleString('de-DE');if(n<1e6)return(n/1e3).toLocaleString('de-DE',{maximumFractionDigits:n<1e5?1:0})+' T';return(n/1e6).toLocaleString('de-DE',{maximumFractionDigits:2})+' M'};
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const SP='spielkiste.hexe';
// Probestände zum Anschauen, werden nie gespeichert: #mitte, #spaet
const probe={'#mitte':1,'#spaet':2}[location.hash]||0;
let s=null;try{if(!probe)s=JSON.parse(localStorage.getItem(SP))}catch(e){}
if(!s||s.v!==1)s=K.neu();else s=Object.assign(K.neu(),s);
if(probe){const viel=(o,n)=>{for(const k of o)s.kraut[k]=n,s.fund[k]=1};s.tut=9;s.verkauft=s.verdient=probe>1?400:80;s.geld=probe>1?90000:900;s.zonen=probe>1?{tief:1,moor:1,berg:1}:{tief:1};viel(probe>1?Object.keys(KRAUT):['klee','mohn','pilz','glocke','wurz'],probe>1?60:14);for(const t in TRANK)if(TRANK[t].z.every(k=>s.fund[k])){s.rez[t]=1;s.trank[t]=probe>1?9:2}s.stufe=probe>1?{korb:4,besen:3,kessel:4,loeffel:3,theke:4,rabe:0,katze:3}:{korb:2,besen:1,kessel:1,theke:1};if(probe>1)for(const[i,k]of Object.keys(STUBE).entries()){if(i<9)s.stube[k]=i%3}s.letzt='kicher'}
const store=()=>{if(probe||!s)return;s.z=Date.now();try{localStorage.setItem(SP,JSON.stringify(s))}catch(e){}};
// Rang und Bestenliste der Spielkiste kommen erst, wenn das Spiel auf die Startseite darf

// ---------- Klang ----------
const DAT={plopp:'laternen/pop',plumps1:'igel/plumps-1',plumps2:'igel/plumps-2',plumps3:'igel/plumps-3',ruehr:'farben/pour',korken:'farben/cork',muenze:'hafen/ding',kauf:'park/win',ruelps:'happs/pop',wusch:'pfeile/whoosh',stampf:'schach/fall',bruch:'igel/holz-bruch-2',gluehn:'golf/ding',neu:'wortgarten/win',raschel:'wortgarten/pop'},puffer={},roh={};
for(const k in DAT)fetch('../sfx/'+DAT[k]+'.mp3').then(r=>r.ok?r.arrayBuffer():null).then(a=>{if(a)roh[k]=a}).catch(()=>{});
const letzt={},knoten=()=>window.Sound&&Sound.knoten&&Sound.knoten();
function ton(n,v=1,r=1){const k=knoten();if(!k)return;if(roh[n]&&!puffer[n]){const a=roh[n];roh[n]=null;k.ctx.decodeAudioData(a,b=>{puffer[n]=b;ton(n,v,r)},()=>{});return}const b=puffer[n],t=k.ctx.currentTime;if(!b||t-(letzt[n]||-1)<.035)return;letzt[n]=t;const q=k.ctx.createBufferSource(),g=k.ctx.createGain();q.buffer=b;q.playbackRate.value=r*(.96+Z()*.08);g.gain.value=v*.6;q.connect(g).connect(k.master);q.start()}
function klang(f,t,v,d,typ='sine',f2){const k=knoten();if(!k)return;const o=k.ctx.createOscillator(),g=k.ctx.createGain(),z=k.ctx.currentTime+t;o.type=typ;o.frequency.setValueAtTime(f,z);if(f2)o.frequency.exponentialRampToValueAtTime(f2,z+d);g.gain.setValueAtTime(0,z);g.gain.linearRampToValueAtTime(v,z+.006);g.gain.exponentialRampToValueAtTime(.0001,z+d);o.connect(g).connect(k.master);o.start(z);o.stop(z+d)}
// Die Brüllwurz brüllt: zwei Sägezähne durch ein wanderndes Filter
function schrei(){const k=knoten();if(!k)return;const c=k.ctx,t=c.currentTime,g=c.createGain(),b=c.createBiquadFilter();b.type='bandpass';b.Q.value=2.4;b.frequency.setValueAtTime(700,t);b.frequency.linearRampToValueAtTime(1500,t+.12);b.frequency.linearRampToValueAtTime(600,t+.62);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.34,t+.04);g.gain.setValueAtTime(.34,t+.34);g.gain.exponentialRampToValueAtTime(.001,t+.7);const v=c.createOscillator(),vg=c.createGain();v.frequency.value=17;vg.gain.value=38;v.connect(vg);const p=.9+Z()*.35;for(const d of[1,1.012]){const o=c.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(330*d*p,t);o.frequency.exponentialRampToValueAtTime(680*d*p,t+.14);o.frequency.exponentialRampToValueAtTime(240*d*p,t+.68);vg.connect(o.frequency);o.connect(b);o.start(t);o.stop(t+.72)}b.connect(g).connect(k.master);v.start(t);v.stop(t+.72)}
R.ton=ton;const LEITER=[392,440,523,587,659,784,880,1047,1175,1319,1568];

// ---------- Sinnbilder ----------
const ic=(n,g=44)=>{const p=W.symbol[n];if(!p)return`<i class="i" style="--g:${g}px"></i>`;return`<i class="i" style="--g:${g}px;--bw:${g*W.symbol.sp}px;--bh:${g*W.symbol.ze}px;--px:${-p[0]*g}px;--py:${-p[1]*g}px"></i>`};
const tr=(t,g)=>ic('tr'+t,g),kr=(k,g)=>ic('kr'+k,g),MU='<i class="mu"></i>',KREUZ='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',HERZ='<svg viewBox="0 0 24 24"><path fill="#e23a5e" d="M12 21C5 15.500 2.500 12 2.500 8.300 2.500 5.300 4.800 3.200 7.400 3.200c1.900 0 3.600 1 4.600 2.700 1-1.700 2.700-2.700 4.600-2.700 2.600 0 4.900 2.100 4.900 5.100C21.500 12 19 15.500 12 21z"/></svg>';
const HAND='<svg viewBox="0 0 48 48"><path d="M17 5c2.300 0 4 1.700 4 4v11l1-.1c.4-1.700 1.800-2.900 3.500-2.900 1.700 0 3 1 3.500 2.500.6-.6 1.500-1 2.500-1 1.700 0 3 1 3.500 2.600.5-.4 1.200-.6 2-.6 2.200 0 3.500 1.700 3.500 3.900V31c0 7.500-5 13-12.500 13-5.500 0-8.700-2.300-11.500-6.500l-6.800-10c-1.200-1.800-.8-3.900.8-5 1.600-1 3.500-.6 4.700 1L13 25V9c0-2.300 1.700-4 4-4z" fill="#fff" stroke="#281845" stroke-width="2.6" stroke-linejoin="round"/></svg>';
const katzeM=()=>{const g=new THREE.Group(),a=(n,x,y,z)=>{const m=H.netz('ka'+n,H.katze()[n],{schw:2.4});m.position.set(x,y,z);g.add(m)};a('leib',0,0,0);a('kopf',0,11,2);a('schwanz',0,3,-6);return g};
const gastM=a=>()=>{const g=new THREE.Group(),D=H.GAST[a];g.add(H.netz('gl'+a,D.leib,{schw:2.6}));for(const k of['kopf','hut']){const m=H.netz((k==='kopf'?'gk':'gh')+a,D[k],{schw:2.4});m.position.y=D.h;g.add(m)}return g};
const kesselM=()=>{const g=new THREE.Group();g.add(H.netz('ktopf',H.kessel.topf));const m=H.netz('sysud',b=>{b.zyl(11.6,11.6,1,0x7ee04e,0,28,0,{n:22,v:0});for(const[x,z,r]of[[-4,2,3],[4,3,2.2],[1,-4,2.6]])b.kugel(r,0xb8f58a,x,29.500,z,{n:10,v:0})});g.add(m);return g};
const BILDER=()=>[...Object.keys(KRAUT).map(k=>['kr'+k,H.KRAUT[k]]),...Object.keys(TRANK).map(t=>{const[n,f]=W.trankName(t);return[n,f,{ry:.2}]}),['korb',b=>H.HEXE.korb(b),{rx:.5}],['besen',H.HEXE.besen,{ry:2.300,rx:.6}],['kessel',kesselM,{rx:.5}],['loeffel',H.kessel.loeffel,{rz:-.6}],['theke',H.theke,{rx:.2}],['rabe',H.RABE.leib,{ry:.7}],['katze',katzeM,{rx:.12}],['haus',H.haus,{rx:.12,ry:.2}],['buch',b=>{b.box(26,32,7,0x7a4ab8,0,0,0,{r:1.500});b.box(24,30,5.400,0xfff3d6,1.600,1,0,{r:.5,v:0});b.kugel(5,0xffc93c,-1,16,3.800,{n:14,sz:.2,v:0});b.box(3,32.500,7.600,0xffc93c,-10,0,0,{r:.5,v:0})}],['murks',b=>{H.um(7,7,(x,z)=>b.kugel(5.4,0x8a9a5a,x,9+z*.6,-2,{n:9,v:.2}));b.kugel(7,0xa4b86a,0,9,0,{n:12});for(const q of[-1,1]){b.kugel(2.200,0xfffbe8,q*2.800,11,6.200,{n:9,v:0});b.kugel(1,0x24182c,q*2.800,11,8.200,{n:7,v:0})}b.box(6,1.200,1,0x4a5a2a,0,6,7,{r:.4,v:0})}],...Object.keys(GAST).map(a=>['ga'+a,gastM(a),{rx:.1}]),
 ...Object.keys(STUBE).flatMap(k=>[0,1,2].map(v=>['mo'+k+v,k==='tapete'?b=>{const c=[0x8a5a9c,0x3f7a58,0x2f3f7a][v],d=[0xc79ad8,0x7fc096,0xffd96a][v];b.zyl(5,5,34,c,-8,0,0,{n:16});b.box(18,32,1.500,c,2,1,3,{r:.3,v:.1});for(const[x,y]of[[-2,8],[5,14],[-2,20],[5,27]])b.kugel(1.900,d,x,y,4,{n:9,sz:.4,v:0})}:H.MOEBEL[k](v),{rx:k==='teppich'?1:k==='bild'?0:.25,ry:k==='bild'?.15:.3}]))];

// ---------- Zustand der Oberfläche ----------
let handK=null,modus='start',mix=null,blatt=null,kette=0,ketteT=0,sagT=0,warte=0,sternT=40,sag0='',handT=0,nav=0,cw=0,ch=0;
const later=[],spaeter=(f,t)=>later.push([f,t]);
function sag(t,l=4.2){if(sag0===t&&sagT>0)return;sag0=t;sagT=l;$('kat').innerHTML=ic('katze',84)+`<p>${t}</p>`;$('kat').classList.add('an')}
function ruf(sym,a,b=''){const e=$('ruf');e.innerHTML=(sym?ic(sym,150):'')+`<b>${a}</b>${b?`<span>${b}</span>`:''}`;e.classList.remove('an');void e.offsetWidth;e.classList.add('an')}
function zahl(x,y,t,c=''){if($('flug').childElementCount>26)return;const e=el('b',c,t);$('flug').append(e);const w=e.offsetWidth/2;x=Math.max(w+6,Math.min(cw-w-6,x));e.animate([{transform:`translate(${x-w}px,${y}px) scale(.5)`,opacity:0},{transform:`translate(${x-w}px,${y-22}px) scale(1.150)`,opacity:1,offset:.18},{transform:`translate(${x-w}px,${y-34}px)`,opacity:1,offset:.65},{transform:`translate(${x-w}px,${y-58}px)`,opacity:0}],{duration:1050,easing:'ease-out'}).onfinish=()=>e.remove()}
function muenzen(x,y,n){if($('flug').childElementCount>40)return;const z=$('geld').getBoundingClientRect(),X=z.left+12,Y=z.top+14;for(let i=0;i<n;i++){const e=el('i','mu');$('flug').append(e);const a=Z()*50-25,b=Z()*30-20;e.animate([{transform:`translate(${x}px,${y}px) scale(.4)`},{transform:`translate(${x+a}px,${y+b-26}px) scale(1.100)`,offset:.35},{transform:`translate(${X}px,${Y}px) scale(.8)`}],{duration:560+i*55,easing:'ease-in-out'}).onfinish=()=>{e.remove();const g=$('geld');g.classList.remove('pop');void g.offsetWidth;g.classList.add('pop');ton('muenze',.32,1+i*.05)}}}
let geldZ=s.geld;

// ---------- Fliegen ----------
let finger=null,zielP=null,weg=[],still=0;const taste={};
const greif=$('greif');greif.addEventListener('pointerdown',e=>{if(modus!=='spiel')return;finger={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now()};if(!R.daheim){zielP=null;weg=[]}try{greif.setPointerCapture(e.pointerId)}catch(q){}});
greif.addEventListener('pointermove',e=>{if(finger&&e.pointerId===finger.id){finger.x=e.clientX;finger.y=e.clientY;if(!finger.zieht&&hyp(finger.x-finger.x0,finger.y-finger.y0)>14){finger.zieht=1;zielP=null;weg=[]}}});
const los=e=>{if(!finger||e.pointerId!==finger.id)return;const f=finger;finger=null;if(e.type==='pointerup'&&!f.zieht&&performance.now()-f.t<350)tippWelt(f.x,f.y)};greif.addEventListener('pointerup',los);greif.addEventListener('pointercancel',los);
const amHof=(x,z)=>Math.abs(x)<66&&z>-14&&z<112;
// Ein Tipp daheim trifft das Nächste in der Nähe: Gast, Kessel oder Haus. Draußen fliegt die Hexe hin.
function tippWelt(x,y){if(R.daheim){let best=null,bd=68;const da=(q,f)=>{const d=hyp(q[0]-x,q[1]-y);if(d<bd){bd=d;best=f}};for(const g of s.gaeste){const o=W.gaeste.get(g.id);if(o&&g.da)da(pr(o.x,20,o.z),()=>bedien(g.id))}da(pr(W.KE.x,22,W.KE.z),ruehren);if(!best&&frei('stube'))da(pr(-2,50,-30),stubeAuf);if(best){best();return}const q=W.boden(x,y);if(!amHof(q[0],q[1]))fliegZu(q[0],q[1])}else{const q=W.boden(x,y);if(amHof(q[0],q[1])||hyp((q[0]+2)/54,(q[1]+52)/60)<1)fliegHeim();else zielP=q}}
// Autoflug: durch die Tore
const gebiet=(x,z)=>z<-318?'tief':x<-316?'moor':x>316?'berg':'wald';
function fliegZu(x,z){const a=gebiet(hx.x,hx.z),b=gebiet(x,z),L=[];if(a!==b){if(a!=='wald')L.push(W.TOR[a]);if(b!=='wald')L.push(W.TOR[b])}L.push([x,z]);zielP=L.shift();weg=L;finger=null}
const fliegHeim=()=>fliegZu(-10,84);
// Das nächste reife Kraut einer Sorte
function sucheKraut(k){if(k==='stern')return W.stern.an&&W.stern.fall>=1?W.stern:null;let b=null,bd=1e9;for(const q of W.plaetze){if(q.k!==k||q.t>0)continue;const o=W.wo(q.x,q.z);if(o!=='wald'&&!s.zonen[o])continue;if(KRAUT[k].nacht&&!K.nacht(s))continue;const d=hyp(q.x-hx.x,q.z-hx.z);if(d<bd){bd=d;b=q}}return b}
function holKraut(k){const q=k&&sucheKraut(k);if(k&&!q){sag(wo(k));ton('ruelps',.2,1.2);return}ton('wusch',.35);if(q)fliegZu(q.x,q.z);else fliegZu(0,170)}
addEventListener('keydown',e=>{taste[e.key.toLowerCase()]=1;if(e.key==='Escape')zurueck()});addEventListener('keyup',e=>{taste[e.key.toLowerCase()]=0});addEventListener('blur',()=>{for(const k in taste)taste[k]=0;finger=null});
function fliege(dt){let vx=0,vz=0;const tx=(taste.arrowright||taste.d?1:0)-(taste.arrowleft||taste.a?1:0),tz=(taste.arrowdown||taste.s?1:0)-(taste.arrowup||taste.w?1:0);
 if(finger&&finger.alt&&finger.zieht)finger.alt=0;const f=finger&&!finger.alt&&(!R.daheim||finger.zieht||performance.now()-finger.t>220)?finger:null;
 if(tx||tz){zielP=null;weg=[]}let z=f?W.boden(f.x,f.y):zielP;
 // Zieht man schräg über den Waldrand in ein offenes Gebiet, rutscht sie zum Tor statt hängen zu bleiben
 if(f&&W.rand(hx.x,hx.z)>-34){const a=W.wo(hx.x,hx.z),b=W.wo(z[0],z[1]);if(a!==b&&(a==='wald'||s.zonen[a])&&(b==='wald'||s.zonen[b])){const o=W.TOR[a==='wald'?b:a];if(o&&hyp(o[0]-hx.x,o[1]-hx.z)>30)z=o}}
 // Über einer Wurzel bremst sie nur, wenn man auch dorthin will
 const sp=K.wert(s,'besen')*(R.nah&&!(tx||tz)&&z&&hyp(z[0]-R.nah.x,z[1]-R.nah.z)<34?.35:1);
 if(tx||tz){const l=hyp(tx,tz);vx=tx/l*sp;vz=tz/l*sp}else if(z){const dx=z[0]-hx.x,dz=z[1]-hx.z,d=hyp(dx,dz),n=!f&&weg.length;if(d>(n?26:5)){const q=sp*(n?1:Math.min(1,(d-3)/34));vx=dx/d*q;vz=dz/d*q}else if(!f)zielP=weg.shift()||null}
 else if(R.daheim){const dx=-22-hx.x,dz=84-hx.z,d=hyp(dx,dz);if(d>4){const q=Math.min(80,d*2.2);vx=dx/d*q;vz=dz/d*q}}
 const k=1-Math.exp(-dt*7);hx.vx+=(vx-hx.vx)*k;hx.vz+=(vz-hx.vz)*k;hx.x+=hx.vx*dt;hx.z+=hx.vz*dt;W.schieb();
 // Gelandet wird erst, wenn man im Hof loslässt oder stehen bleibt; so springt das Bild beim Sammeln am Hof nicht um
 const lenkt=!!(tx||tz||zielP||finger&&!finger.alt&&(finger.zieht||performance.now()-finger.t>220)),im=amHof(hx.x,hx.z);
 if(R.daheim){if(lenkt){R.daheim=0;still=0;mix=null;ton('wusch',.35);kueche()}}
 else if(im){still=lenkt&&hyp(hx.vx,hx.vz)>16?0:still+dt;if(still>(lenkt?.7:.18)){R.daheim=1;still=0;if(finger){finger.alt=1;finger.x0=finger.x;finger.y0=finger.y;finger.zieht=0}zielP=null;weg=[];heim()}}else still=0}
let laden=0;function heim(){laden=.15;kette=0;if(s.korb.length)hx.jubel=.35;kueche();kuecheT=0}
function abladen(dt){if(!s.korb.length||!amHof(hx.x,hx.z))return;laden-=dt;if(laden>0)return;laden=Math.max(.035,.13-s.korb.length*.004);const k=K.abladen(s);W.krautFlug(k,W.korbOrt(),[-79,12,12],{l:.38,h:34,s0:.55,s1:.5,da:()=>{ton('raschel',.35,1+Z()*.3)}});if(!s.korb.length){kuecheT=0;if(s.tut===1&&s.kraut.klee>=2)s.tut=2}}

// ---------- Ereignisse aus Regeln und Bild ----------
function erlebe(E){for(const e of E){
 if(e.e==='kraut'){const D=KRAUT[e.k];kette=ketteT>0?kette+1:1;ketteT=2.3;const n=kette>=5?2:1,r=K.pflueck(s,e.k,n);for(let i=0;i<r.n;i++)W.krautFlug(e.k,[e.x+i*5,e.y-6,e.z],W.korbOrt,{l:.34,h:22,s0:1.1,warte:i*.07});
   if(D.art==='zerr')schrei();if(D.art==='flucht')klang(700,0,.09,.22,'triangle',1500);const f=LEITER[Math.min(10,kette-1)];klang(f,0,.16,.24,'triangle');klang(f*2,.02,.05,.3);ton('raschel',.3,1+kette*.04);
   W.puff(e.x,e.y+4,e.z,n>1?9:6,{k:n>1?1:7,f:n>1?[0xffe27a,0xffffff]:[0x7ed04a,new THREE.Color(D.f).getHex()],s:6,h:46});const p=pr(e.x,e.y+20,e.z);if(r.erst&&e.k!=='klee'){ruf('kr'+e.k,D.n);ton('neu',.45)}else zahl(p[0],p[1],'+'+r.n,n>1?'g':'');
   if(kette===5){zahl(p[0],p[1]-30,'Doppelte Ernte!','g');ton('gluehn',.6)}if(s.korb.length>=K.wert(s,'korb')){$('korb').classList.remove('voll');void $('korb').offsetWidth;$('korb').classList.add('voll');if(!s.kv){s.kv=1;sag('Voll. Ab nach Hause, der Kessel wartet.')}}}
 else if(e.e==='voll'){if(warte<=0){warte=1.6;const k=$('korb');k.classList.remove('voll');void k.offsetWidth;k.classList.add('voll');const p=pr(hx.x,40,hx.z);zahl(p[0],p[1],'Korb voll');ton('ruelps',.25,.8)}}
 else if(e.e==='gast')W.gastNeu(e.g);
 else if(e.e==='da'){if(R.daheim)klang(620,0,.05,.12);kuecheT=0}
 else if(e.e==='fertig')fertig(e.f,1);
 else if(e.e==='ansatz'){hinein(s.kes);kuecheT=0}
 else if(e.e==='verkauf'){if(e.v){W.rufeRabe();verkauft(e.v,1)}}
 else if(e.e==='katze'){const q=Object.keys(e.o);if(q.length&&!W.ka.ziel&&s.tut>5){W.ka.ziel=[-130,150];W.ka.weg=3}if(R.daheim&&q.length)q.forEach((k,i)=>W.krautFlug(k,[-100,4,80],[-79,12,12],{l:.6,h:40,s0:.6,s1:.5,warte:i*.12}));kuecheT=0}
 else if(e.e==='mode'){modeZ();if(modus==='spiel'&&R.daheim&&!s.modeS){s.modeS=1;sag(`Alle wollen ${TRANK[e.t].n}. Zahlt gerade doppelt.`)}}
 else if(e.e==='auftrag'){ton('gluehn',.5);if(!s.aufS){s.aufS=1;sag('Post vom Schloss. Großbestellung!')}}
 else if(e.e==='einschlag'){ton('gluehn',.7);if(!s.sternS){s.sternS=1;sag('Da ist was vom Himmel gefallen. Hol es, bevor es verglüht!',5)}}}}
const farbe=t=>new THREE.Color(t).getHex();
function hinein(k){const a=[-79,14,12],z=[W.KE.x,32,W.KE.z],n=Math.min(4,k.n);for(let i=0;i<n;i++)[k.a,k.b].forEach((q,j)=>W.krautFlug(q,a,z,{l:.46,h:46,s0:.6,s1:.5,warte:i*.09+j*.05,da:()=>{if(R.daheim){ton('plumps'+(1+(Z()*3|0)),.32,1.5);W.puff(z[0],33,z[2],4,{k:3,f:farbe(KRAUT[q].f),s:6,h:40})}}}));
 const c=k.t&&!k.neu?TRANK[k.t].f:KRAUT[k.b].f;W.SUD.z.set(c)}
function setzAn(a,b){if(s.kes||modus!=='spiel')return false;if(!K.ansetzen(s,a,b))return false;hinein(s.kes);ton('plopp',.4,.8);kuecheT=0;return true}
function ruehren(){if(!s.kes){const w=fehlend(),t=Object.keys(w).find(t=>K.reicht(s,t)>0)||s.letzt;if(t&&K.reicht(s,t)>0)setzAn(...TRANK[t].z);else{R.huepf=.22;ton('ruelps',.2,1.3);const b=Object.keys(bedarf())[0];if(b)holKraut(b)}return}R.ruehr=.42;ton('ruehr',.36,.9+s.kes.r*.5);klang(260+s.kes.r*260,0,.07,.16,'sine',420+s.kes.r*300);const c=farbe(s.kes.t?TRANK[s.kes.t].f:'#a4b86a');W.puff(W.KE.x,34,W.KE.z,7,{k:3,f:c,s:8,h:52,v:22});const f=K.ruehr(s,.34);if(f)fertig(f)}
function fertig(f,auto){kuecheT=0;const x=W.KE.x,z=W.KE.z;if(f.e==='trank'){const n=Math.min(6,f.n);if(R.daheim){for(let i=0;i<n;i++)W.trankFlug(f.t,[x,30,z],[W.TH.x-18+i*6.2,31,W.TH.z-5],{l:.6,h:58,s0:.5,s1:.46,warte:i*.08,da:()=>{klang(1200+i*90,0,.035,.1);regalT=0}});W.puff(x,34,z,14,{k:1,f:[farbe(TRANK[f.t].f),0xffffff],s:9,h:80,v:38});ton('korken',.6);R.huepf=.2}
   if(f.erst){ruf('tr'+f.t,TRANK[f.t].n,'Neues Rezept');ton('neu',.7);hx.jubel=1.1;W.puff(x,40,z,26,{k:1,f:[0xffe27a,0xff8fc4,0x8fdcff],s:11,h:100,v:60})}else if(!auto){const p=pr(x,52,z);zahl(p[0],p[1],'+'+f.n)}}
 else{ton('ruelps',.8,.75);R.wackel=.3;const p=pr(x,40,z);if(f.g){ruf('murks',f.m,'+'+f.g);muenzen(p[0],p[1],4)}else zahl(p[0],p[1],f.m);
  if(f.m==='Rülpswolke')W.puff(x,36,z,20,{k:2,f:[0x9ab85a,0xb8d07a],s:20,h:60,g:6,l:1.5});else if(f.m==='Schaumbad')W.puff(x,34,z,46,{k:3,f:[0xffffff,0xc8f0ff,0xffd6f0],s:15,h:90,v:60,g:22,l:2.2});else if(f.m==='Rußbombe'){W.puff(x,36,z,26,{k:2,f:[0x2a2432,0x4a4256],s:24,h:70,v:60,g:8,l:1.5});hx.russ=6}else if(f.m==='Huhn'){W.huhn();klang(600,.1,.1,.1,'triangle',900);klang(700,.26,.12,.3,'triangle',420);W.puff(x,36,z,14,{k:7,f:0xfffaf0,s:9,h:80})}else if(f.m==='Hüpfkessel')R.huepf=2.4;else{W.katzeFarbe(1);W.ka.lila=30;W.puff(-66,16,74,18,{k:1,f:[0xb88cff,0xffffff],s:9})}}}
function bedien(id){const g=s.gaeste.find(g=>g.id==id);if(!g)return;const t=g.will,Zt=TRANK[t].z;
 // Unbekannter Wunsch: das gezeigte Kraut liegt schon im Kessel, das zweite sucht man aus
 if(!s.rez[t]&&t!=='kicher'){if(s.kes){ruehren();return}if(K.hat(s.kraut,Zt[1])<1){holKraut(Zt[1]);return}mix={a:Zt[1]};ton('raschel',.5);kuecheT=0;rezepte();return}
 const v=K.bediene(s,g);if(v){verkauft(v);return}
 if(s.kes)ruehren();else if(K.reicht(s,t)>0)setzAn(...Zt);else{const o=W.gaeste.get(g.id);if(o){const p=pr(o.x,44,o.z);zahl(p[0],p[1]-40,KRAUT[Zt.find(k=>K.hat(s.kraut,k)<(Zt[0]===Zt[1]?2:1))].n+' fehlt')}holKraut(Object.keys(bedarf(g))[0])}}
function verkauft(v,auto){const o=W.gaeste.get(v.g.id);W.trinkt(v.g.id,v.g.will);regalT=0;kuecheT=0;if(R.daheim&&modus==='spiel'&&o){const p=pr(o.x,40,o.z);zahl(p[0],p[1]-14,'+'+z1(v.l),s.mode===v.g.will?'g':'');muenzen(p[0],p[1],Math.min(6,1+Math.round(Math.log2(v.l+1)/2)));ton('korken',auto?.25:.45,1.2)}if(s.tut<5&&s.verkauft>=1)s.tut=5}

// ---------- Der nächste Schritt ----------
// Was erst später auftaucht: es kommt immer nur eine Sache dazu
const frei=x=>x==='ausbau'?s.verkauft>=AUSBAU.korb.ab||!!s.stufe.korb:x==='buch'?K.bekannt(s).length>=4:s.verkauft>=K.AB[x]||x==='stube'&&K.herzen(s)>0||x==='tief'&&!!s.zonen.tief;
const sichtbar=k=>s.stufe[k]>0||s.verkauft>=AUSBAU[k].ab;
// Flaschen, die den wartenden Gästen fehlen
function fehlend(){const w={},o={};for(const g of s.gaeste)if(s.rez[g.will]||g.will==='kicher')w[g.will]=(w[g.will]||0)+g.n;for(const t in w){const n=w[t]-K.hat(s.trank,t)-(s.kes&&s.kes.t===t?s.kes.n:0);if(n>0)o[t]=n}return o}
// Kräuter, die dafür noch zu holen sind; gleich genug für einen vollen Kessel
function bedarf(nur){const b={},w=nur?{[nur.will]:1}:fehlend(),da=k=>K.hat(s.kraut,k)+s.korb.filter(q=>q===k).length;for(const t in w){const n=Math.max(w[t],Math.min(10,K.wert(s,'kessel')));for(const k of TRANK[t].z)b[k]=(b[k]||0)+n}
 for(const g of s.gaeste)if(!s.rez[g.will]&&g.will!=='kicher')for(const k of TRANK[g.will].z)if(!b[k])b[k]=1;
 const o={};for(const k in b)if(da(k)<b[k]&&K.da(s,k))o[k]=[da(k),b[k]];return o}
const kannBau=()=>Object.keys(AUSBAU).some(k=>{const p=K.preis(s,k);return sichtbar(k)&&p!=null&&p<=s.geld})||!!naechste()&&(naechste()!=='tief'||frei('tief'))&&ZONE[naechste()].k<=s.geld,kannStube=()=>Object.keys(STUBE).some(k=>s.stube[k]==null&&STUBE[k].k<=s.geld);
let jetzt={};
function naechst(){if(modus!=='spiel'||blatt||!R.daheim)return{};const da=s.gaeste.filter(g=>g.da);
 if(mix)return{k:'mix'};
 const v=da.find(g=>K.hat(s.trank,g.will)>0&&(s.rez[g.will]));if(v)return{k:'gast',id:v.id};
 if(s.kes)return{k:'kessel'};if(s.korb.length)return{};
 const w=fehlend(),t=Object.keys(w).find(t=>K.reicht(s,t)>0);if(t)return{k:'brau',t};
 const u=da.find(g=>!s.rez[g.will]&&g.will!=='kicher'&&TRANK[g.will].z.every(k=>K.hat(s.kraut,k)>0));if(u)return{k:'gast',id:u.id};
 if(frei('ausbau')&&kannBau())return{k:'ausbau'};if(frei('stube')&&kannStube())return{k:'stube'};
 return da.length?{k:'raus'}:{}}


// ---------- Küche: Rezepte unten ----------
let kuecheT=0,kuecheK='',regalT=0;
function kueche(){const zeig=R.daheim&&modus==='spiel'&&!blatt&&(s.tut>=2||s.verkauft>0);$('unten').classList.toggle('weg',!zeig);$('korb').classList.toggle('weg',!(modus==='spiel'&&!R.daheim)&&!(modus==='spiel'&&s.tut<2));$('kat').classList.toggle('kueche',zeig);$('kat').classList.toggle('korb',!zeig&&modus==='spiel')}
function rezepte(){let h='';jetzt=naechst();const J=(k,x)=>jetzt.k===k&&(x==null||jetzt.t===x)?' jetzt':'',w=fehlend();
 if(mix){h+=`<button class="rz kr" data-a="mixzu" aria-label="Zurück zu den Rezepten"><span class="rk" style="margin:auto">${KREUZ}</span></button>`;for(const k in KRAUT)if(s.fund[k]){const n=K.hat(s.kraut,k)-(mix.a===k?1:0),kk=mix.a&&K.key(mix.a,k),t=kk&&K.REZEPT[kk],alt=kk&&s.probiert[kk];if(n<1&&mix.a!==k)continue;h+=`<button class="rz kr${mix.a===k?' an':mix.a&&!alt&&!(t&&s.rez[t])?' jetzt':''}" data-a="mix" data-k="${k}" aria-label="${KRAUT[k].n}">${kr(k,52)}<b>${n+(mix.a===k?1:0)}</b>${kk&&t&&s.rez[t]?`<span class="mk">${tr(t,34)}</span>`:alt?`<span class="mk">${ic('murks',34)}</span>`:''}</button>`}}
 else{const b=Object.keys(bedarf())[0];h+=`<button class="rz${J('raus')}" data-a="raus" data-k="${b||''}">${b?`<span class="ko">${ic('korb',58)}${kr(b,34)}</span>`:ic('korb',62)}<b>Kräuter holen</b></button>`;
  // höchstens drei Tränke: was die Gäste wollen, dann der letzte; alle anderen stehen im Buch
  const L=[];for(const g of s.gaeste)if((s.rez[g.will]||g.will==='kicher')&&!L.includes(g.will))L.push(g.will);if(s.auftrag&&!L.includes(s.auftrag.t))L.push(s.auftrag.t);if(s.letzt&&!L.includes(s.letzt))L.push(s.letzt);for(const t of K.bekannt(s).reverse())if(!L.includes(t))L.push(t);
  for(const t of L.slice(0,3))h+=karte(t,J('brau',t));
  if(frei('probier'))h+=`<button class="rz" data-a="mixauf">${ic('kessel',66)}<b>Aus&shy;probieren</b></button>`}
 if(h!==kuecheK){const r=$('rez'),l=r.scrollLeft;kuecheK=h;r.innerHTML=h;r.scrollLeft=l}
 const n=(frei('ausbau')?`<button class="nv${kannBau()?' neu':''}${J('ausbau')}" data-a="ausbau">${ic('besen',34)}Ausbau</button>`:'')+(frei('stube')?`<button class="nv${kannStube()?' neu':''}${J('stube')}" data-a="stube">${ic('haus',36)}Stube</button>`:'')+(frei('buch')?`<button class="nv" data-a="buch">${ic('buch',34)}Buch</button>`:'');if(n!==nav){nav=n;$('nav').innerHTML=n}}
const karte=(t,c='')=>`<button class="rz${K.reicht(s,t)?'':' nix'}${c}" data-a="brau" data-t="${t}" aria-label="${TRANK[t].n} brauen">${tr(t,56)}<div class="zu">${TRANK[t].z.map((k,i,a)=>{const n=K.hat(s.kraut,k);return`<span class="${n<(a[0]===a[1]?2:1)?'f':''}">${kr(k,26)}${n}</span>`}).filter((x,i)=>!(i&&TRANK[t].z[0]===TRANK[t].z[1])).join('')}</div>${K.hat(s.trank,t)?`<em>${s.trank[t]}</em>`:''}</button>`;
function brau(t){if(s.kes){ruehren();return}if(setzAn(...TRANK[t].z))return;const f=TRANK[t].z.find((k,i,z)=>K.hat(s.kraut,k)<(z[0]===z[1]?2:1));if(f)holKraut(f)}
// Tippen zählt beim Loslassen, auch wenn das Bild darunter inzwischen neu gemalt wurde; wischen zählt nicht
function tipp(el,q,f){let d=null;el.addEventListener('pointerdown',e=>{const b=e.target.closest(q);d=b?{x:e.clientX,y:e.clientY,b:{...b.dataset}}:null});el.addEventListener('pointercancel',()=>{d=null});el.addEventListener('pointerup',e=>{const g=d;d=null;if(g&&hyp(e.clientX-g.x,e.clientY-g.y)<16)f(g.b)});el.addEventListener('click',e=>{if(e.detail)return;const b=e.target.closest(q);if(b)f(b.dataset)})}
tipp($('unten'),'[data-a]',d=>{const a=d.a;
 if(a==='brau')brau(d.t);else if(a==='raus')holKraut(d.k);
 else if(a==='mixauf'){mix={};ton('plopp',.4)}else if(a==='mixzu'){mix=null;ton('plopp',.3,.8)}
 else if(a==='mix'&&mix){const k=d.k;if(!mix.a){mix.a=k;ton('raschel',.5)}else if(mix.a===k&&K.hat(s.kraut,k)<2){mix.a=null}else if(s.kes)ruehren();else{const q=mix.a;mix=null;setzAn(q,k)}}
 else if(a==='ausbau')ausbau();else if(a==='stube')stubeAuf();else if(a==='buch')buch();kuecheT=0;rezepte()});
const wo=k=>({klee:'Kicherklee wächst gleich vor der Tür.',mohn:'Schnarchmohn steht im Wald. Er schläft, also leise.',pilz:'Hüpflinge rennen weg. Bleib dran, die sind schnell müde.',glocke:'Die Mondglocke geht nur nachts auf, im Tiefen Wald.',wurz:'Brüllwurz im Tiefen Wald. Kurz drüber stehen bleiben, dann kommt sie raus. Laut.',blub:'Das Blubberblatt schwimmt auf den Teichen im Moor.',irr:'Irrlichter schwirren durchs Moor.',distel:'Funkeldisteln stehen oben am Berg.',pfeffer:'Drachenpfeffer wächst am Berg. Den musst du rausziehen.',stern:'Sternkraut fällt nachts vom Himmel. Achte auf den Lichtstrahl.'})[k];

// ---------- Blätter ----------
const naechste=()=>!s.zonen.tief?'tief':!s.zonen.moor?'moor':!s.zonen.berg?'berg':null,ZKR={tief:['glocke','wurz'],moor:['blub','irr'],berg:['distel','pfeffer']},RICHT={tief:'im Norden',moor:'im Westen',berg:'im Osten'};
function zu(){if(blatt){blatt.remove();blatt=null;kueche();kuecheT=0}}
function auf(h,klar){if(blatt)blatt.remove();blatt=el('div','bl'+(klar?' klar':''),`<div>${h}</div>`);blatt.addEventListener('click',e=>{if(e.target===blatt||e.target.closest('.zu_')){ton('plopp',.3,.8);klar?moebelZu():zu()}});document.body.append(blatt);kueche();return blatt}
const X=`<button class="rk zu_" aria-label="Schließen">${KREUZ}</button>`;
// „24 → 34 Kräuter“: was in beiden Texten gleich ist, steht nur einmal da
function jetztDann(a,b){const x=a.split(' '),y=b.split(' ');let e=0,i=0;while(e<x.length-1&&e<y.length-1&&x[x.length-1-e]===y[y.length-1-e])e++;if(e&&x[x.length-e]==='s')e=0;while(i<x.length-1-e&&i<y.length-1&&x[i]===y[i])i++;return[x.slice(0,x.length-e).join(' '),y.slice(i).join(' ')].map(q=>q.replace(/ (s|km\/h)$/,'\u00a0$1'))}
function ausbau(){ton('plopp',.4);
 // was man sich leisten kann, steht oben; die Reihenfolge bleibt, solange das Blatt offen ist
 const ko=k=>{const p=K.preis(s,k);return p==null?2:p<=s.geld?0:1},reihe=Object.keys(AUSBAU).filter(sichtbar).sort((a,b)=>ko(a)-ko(b));const male=()=>{let h='';const n=naechste();if(n&&(n!=='tief'||frei('tief')))h+=`<div class="ze">${kr(ZKR[n][0],54)}<div class="t"><b>${ZONE[n].n}</b><span>neues Gebiet ${RICHT[n]}</span></div><button class="pr${s.geld>=ZONE[n].k?' ja':''}" data-z="${n}">${MU}${z1(ZONE[n].k)}</button></div>`;
  for(const k of reihe){const A=AUSBAU[k],i=s.stufe[k]||0,p=K.preis(s,k);h+=`<div class="ze">${ic(k,54)}<div class="t"><b>${A.n}</b><span>${p!=null?(q=>`${q[0]} <i>→ ${q[1]}</i>`)(jetztDann(A.t(A.w[i]),A.t(A.w[i+1]))):A.t(A.w[i])}</span></div>${p!=null?`<button class="pr${s.geld>=p?' ja':''}" data-k="${k}">${MU}${z1(p)}</button>`:'<b style="font-size:17px;padding-right:12px">Fertig</b>'}</div>`}return h};
 const b=auf(X+`<h2>Ausbau</h2><div class="roll">${male()}</div>`),r=b.querySelector('.roll');b.neu=()=>{const h=male();if(h!==b.h){b.h=h;const y=r.scrollTop;r.innerHTML=h;r.scrollTop=y}};
 r.addEventListener('click',e=>{const q=e.target.closest('button');if(!q)return;if(q.dataset.z){if(zoneAuf(q.dataset.z))zu();else ton('ruelps',.2,1.3);return}if(K.kaufe(s,q.dataset.k)){ton('kauf',.5);hx.jubel=.7;b.neu();const t=q.dataset.k;if(t==='rabe'&&s.stufe.rabe===1){zu();ruf('rabe','Der Rabe verkauft jetzt','auch wenn du unterwegs bist')}else if(t==='katze'&&s.stufe.katze===1){zu();sag('Na gut. Ich geh auch mal Kräuter holen. Ausnahmsweise.')}else if(t==='loeffel'&&s.stufe.loeffel===1){zu();ruf('loeffel','Der Löffel rührt selbst','immer den letzten Trank')}}else ton('ruelps',.2,1.3)})}
function zoneAuf(z){if(!K.zone(s,z))return false;W.offen(s.zonen);ton('bruch',.8);ton('neu',.6);R.wackel=.4;ruf('kr'+ZKR[z][0],ZONE[z].n,RICHT[z]);store();return true}
function buch(){ton('plopp',.4);let h='<div class="gi">';for(const t in TRANK)h+=s.rez[t]?`<div data-b="${t}">${tr(t,74)}<b>${TRANK[t].n.replace(/(Schlummer|Haarwuchs|Schwebe|Schrumpf|Wunsch|Blubber|Drachen|Regenbogen|Raketen|Verschwindi)(?=[a-z])/,'$1&shy;')}</b><span class="zz">${kr(TRANK[t].z[0],30)}${kr(TRANK[t].z[1],30)}</span><small>${MU}${z1(K.lohn(s,t))}</small></div>`:`<div><span class="dunkel">${tr(t,74)}</span><b>?</b><span class="zz">${s.fund[TRANK[t].z[1]]?kr(TRANK[t].z[1],30):''}</span></div>`;h+=`</div><h3>Murks ${Object.keys(s.murks).length} von 6</h3><div class="gi">${K.MURKS.map(m=>`<div>${s.murks[m]?ic('murks',62):`<span class="dunkel">${ic('murks',62)}</span>`}<b>${s.murks[m]?m:'?'}</b></div>`).join('')}</div>`;auf(X+`<h2>Rezepte ${K.bekannt(s).length} von ${Object.keys(TRANK).length}</h2><div class="roll">${h}</div>`).querySelector('.roll').addEventListener('click',e=>{const d=e.target.closest('[data-b]');if(d){zu();brau(d.dataset.b)}})}

// ---------- Stube ----------
let platz=null,zielK=null;
function stubeAuf(){ton('plopp',.5);modus='stube';mix=null;finger=zielP=null;hx.vx=hx.vz=0;ST.stelle(s);welt0();kueche();masse();herz();$('rand').hidden=true;$('korb').classList.add('weg')}
function stubeZu(){moebelZu();modus='spiel';$('herz').hidden=true;$('rand').hidden=false;welt0();kueche();kuecheT=0;masse()}
function herz(){const h=K.herzen(s),n=Object.keys(GAST).find(a=>GAST[a].ab>h);$('herz').hidden=false;$('herz').innerHTML=`${HERZ}${h}${n?`<span style="opacity:.75">/ ${GAST[n].ab}</span><span class="dunkel">${ic('ga'+n,36)}</span>`:''}`}
function moebelAuf(k){platz=k;ton('plopp',.4);const male=()=>[0,1,2].map(v=>{const p=K.moebelPreis(s,k,v),an=s.stube[k]===v;return`<button data-v="${v}" class="${an?'an':''}">${ic('mo'+k+v,84)}<b>${STUBE[k].v[v]}</b><span class="pr${s.geld>=p&&!an?' ja':''}">${an?'Steht':p?MU+z1(p):'Hinstellen'}</span></button>`}).join('');
 const b=auf(X+`<h2>${STUBE[k].n}</h2><div class="dr">${male()}</div>`,1);welt0();b.querySelector('.dr').addEventListener('click',e=>{const q=e.target.closest('button');if(!q)return;const v=+q.dataset.v;if(s.stube[k]===v)return;const war=K.herzen(s),alt=Object.keys(GAST).filter(a=>GAST[a].ab<=war).length;
  if(K.moebel(s,k,v)){ton('kauf',.6);ton('stampf',.4);ST.stelle(s);ST.jubel();herz();store();moebelZu();const L=Object.keys(GAST).filter(a=>GAST[a].ab<=K.herzen(s));if(L.length>alt){const a=L[L.length-1];ruf('ga'+a,{zwerg:'Zwerge',ritter:'Ritter',troll:'Trolle',geist:'Gespenster',koenig:'Der König'}[a]+(a==='koenig'?' kommt jetzt':' kommen jetzt'),(a==='koenig'?'zahlt ':'zahlen ')+String(GAST[a].x).replace('.',',')+'-fach');ton('neu',.6)}}
  else{ton('ruelps',.2,1.3);ST.vorschau(k,v,s);spaeter(()=>{if(modus==='stube')ST.stelle(s)},1.6)}})}
function moebelZu(){platz=null;if(blatt){blatt.remove();blatt=null}if(modus==='stube')ST.stelle(s);welt0()}

// ---------- Schilder über dem Bild ----------
const schilder=new Map();function welt0(){for(const e of schilder.values())e.remove();schilder.clear()}
function schild(id,kl,h,x,y,f){let e=schilder.get(id);if(!e){e=el(f?'button':'div',kl);e.id_=id;schilder.set(id,e);if(f){let d=null;e.addEventListener('pointerdown',q=>{d=[q.clientX,q.clientY]});e.addEventListener('pointerup',q=>{const a=d;d=null;if(a&&hyp(q.clientX-a[0],q.clientY-a[1])<20)e.f()});e.addEventListener('click',q=>{if(!q.detail)e.f()})}$('welt').append(e)}if(e.kl!==kl){e.kl=kl;e.className=kl}if(e.h!==h){e.h=h;e.innerHTML=h}e.f=f;e.da=1;e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;return e}
function schilderZ(){for(const e of schilder.values())e.da=0;
 if(modus==='stube'){let offenN=0;if(!blatt)for(const k in STUBE){const p=ST.ort(k);if(s.stube[k]==null){if(offenN++>3)continue;const ja=s.geld>=STUBE[k].k;schild('m'+k,'sl'+(ja?' ja':''),`<span class="in">${MU}${z1(STUBE[k].k)}</span>`,p[0],p[1],()=>moebelAuf(k)).setAttribute('aria-label',STUBE[k].n)}else schild('m'+k,'sl hat','<span class="in"></span>',p[0],p[1],()=>moebelAuf(k)).setAttribute('aria-label',STUBE[k].n)}}
 else if(modus==='spiel'&&!blatt){
  if(R.daheim){for(const g of s.gaeste){const o=W.gaeste.get(g.id);if(!o||!g.da)continue;const p=pr(o.x,(o.D.h+19)*o.gr,o.z),ja=K.hat(s.trank,g.will)>0,kn=s.rez[g.will]||g.will==='kicher';schild('g'+g.id,'wu'+(ja?' ja':'')+(jetzt.k==='gast'&&jetzt.id===g.id?' jetzt':''),`<span class="in">${kn?tr(g.will,48)+(g.n>1?`<b>${g.n}</b>`:''):kr(TRANK[g.will].z[1],42)+'<span class="fr">+?</span>'}</span>`,Math.max(42,Math.min(cw-42,p[0])),p[1],()=>bedien(g.id)).setAttribute('aria-label',kn?TRANK[g.will].n+' verkaufen':'Unbekannter Trank')}
   if(mix){const p=pr(W.KE.x,62,W.KE.z);schild('mx','mx',`<span class="in">${mix.a?kr(mix.a,46):'<b>?</b>'}<i>+</i><b>?</b></span>`,Math.max(88,p[0]),p[1])}
   if(s.tut>=2){const p=pr(W.KE.x,20,W.KE.z),e=schild('kb','',`<span class="in"></span>${s.kes?'<span class="r"><i></i></span>':''}`,p[0],p[1],ruehren);e.id='kb';e.setAttribute('aria-label','Rühren');if(s.kes)e.style.setProperty('--v',Math.min(1,s.kes.r).toFixed(3))}}
  else{const need=bedarf(),voll=s.korb.length>=K.wert(s,'korb'),genug=voll||!Object.keys(need).length&&s.gaeste.some(g=>g.da);
   // Pfeile am Rand; ist das Ziel im Bild, hüpft der Pfeil darüber. Tippen fliegt hin.
   const rand=(id,x,z,h,bild,an,f)=>{const p=pr(x,h,z),rx=44,drin=p[0]>20&&p[0]<cw-20&&p[1]>110&&p[1]<ch-110;if(drin){if(an)schild(id+'d','da','<svg viewBox="0 0 40 40"><path d="M8 7h24a4 4 0 013 6.600L23 33a4 4 0 01-6 0L5 13.600A4 4 0 018 7z" fill="#ffc93c" stroke="#281845" stroke-width="3" stroke-linejoin="round"/></svg>',p[0],p[1]);return}const a=Math.atan2(p[1]-ch*.46,p[0]-cw/2),q=Math.min(Math.abs((cw/2-rx)/Math.cos(a)),Math.abs((ch*.46-(Math.sin(a)<0?130:0)-(Math.sin(a)>0?-ch*.08+136:0))/Math.sin(a)));schild(id,'pf'+(an?' voll':''),`<span class="in">${bild}</span>`,cw/2+Math.cos(a)*q,ch*.46+Math.sin(a)*q,f).style.setProperty('--w',a*180/Math.PI+135+'deg')};
   rand('heim',genug?-8:0,genug?92:30,genug?34:20,ic('haus',42),genug,fliegHeim);
   if(!voll){const k0=Object.keys(need)[0];if(!k0)zielK=null;else{if(!zielK||zielK.k!==k0||zielK.t>0)zielK=sucheKraut(k0);if(zielK){const q=zielK;rand('kraut',q.x,q.z,30,kr(k0,42),1,()=>fliegZu(q.x,q.z))}}}
   if(W.stern.an&&W.stern.fall>=1)rand('stern',W.stern.x,W.stern.z,30,kr('stern',42),0,()=>fliegZu(W.stern.x,W.stern.z));
   for(const z in W.TOR)if(!s.zonen[z]&&z===naechste()&&(z!=='tief'||frei('tief'))){const o=W.TOR[z];if(hyp(hx.x-o[0],hx.z-o[1])<150){const p=pr(o[0],30,o[1]),x=Math.max(92,Math.min(cw-92,p[0])),ja=s.geld>=ZONE[z].k;schild('t'+z,'tor'+(ja?' ja':''),`<span class="in"><b>${ZONE[z].n}</b><span class="z">${ZKR[z].map(k=>kr(k,50)).join('')}</span><span class="pr">${MU}${z1(ZONE[z].k)}</span></span>`,x,Math.max(190,p[1]),()=>{if(!zoneAuf(z))ton('ruelps',.2,1.3)})}}}
  hand()}
 for(const[k,e]of schilder)if(!e.da){e.remove();schilder.delete(k)}}
// Die ersten Schritte zeigt eine Hand: hinfliegen, brauen, rühren, verkaufen
function hand(){if(finger){handT=0;return}handT+=1/60;let p=null,zieh=0;const neuling=s.verkauft<4;if(jetzt.k!==handK){handK=jetzt.k;handT=neuling?1:0}
 if(!s.verkauft&&s.korb.length<3&&s.tut<=1&&!zielP){const q0=zielK||sucheKraut('klee'),a=pr(hx.x,hx.h,hx.z),b=pr(q0.x,8,q0.z),q=(performance.now()/1700)%1,k=Math.min(1,q*1.5);p=[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];zieh=1}
 else if(R.daheim&&handT>(neuling?.6:6)){const el=q=>{const e=$('unten').querySelector(q);if(e){const r=e.getBoundingClientRect();if(r.left<cw-30)p=[r.left+r.width/2,r.top+r.height*.45]}};if(jetzt.k==='gast'){const o=W.gaeste.get(jetzt.id);if(o){p=pr(o.x,(o.D.h+22)*o.gr,o.z);p[1]-=22}}else if(jetzt.k==='kessel')p=pr(W.KE.x,24,W.KE.z);else if(['brau','raus','ausbau','stube'].includes(jetzt.k))el('.jetzt')}
 if(p)schild('hand','hand'+(zieh?' zieh':''),HAND,p[0],p[1])}

function modeZ(){const m=$('mode');m.hidden=!s.mode;if(s.mode){m.className='chip x2';m.innerHTML=tr(s.mode,44)+'×2'}}
let aufK='';function auftragZ(){const a=s.auftrag,e=$('auf');if(!a){if(!e.hidden)e.hidden=true;aufK='';return}const n=K.hat(s.trank,a.t),k=a.t+n+a.n+a.g;if(k===aufK)return;aufK=k;e.hidden=false;e.className='chip'+(n>=a.n?' ja':'');e.innerHTML=`${tr(a.t,44)}<span>${Math.min(n,a.n)}/${a.n}<small>${MU}${z1(a.g)}</small></span>`;e.setAttribute('aria-label','Großauftrag '+TRANK[a.t].n)}
$('auf').onclick=()=>{const a=K.liefern(s);if(a){const r=$('auf').getBoundingClientRect();muenzen(r.left+20,r.top+20,9);ton('kauf',.6);ruf('tr'+a.t,'+'+z1(a.g),'Das Schloss dankt');hx.jubel=.9;regalT=kuecheT=0;auftragZ()}else if(s.auftrag){ton('ruelps',.2,1.2);sag(`Das Schloss will ${s.auftrag.n}-mal ${TRANK[s.auftrag.t].n}.`)}};

// ---------- Ablauf ----------
function masse(){cw=innerWidth;ch=innerHeight;W.groesse(cw,ch,Perf.dpr(2.5));const u=()=>{const q=$('unten').getBoundingClientRect().height;return Math.min(.42,q/ch)};R.unten=s.tut<2?.05:u()*.8;ST.kamera(cw,ch,.06)}addEventListener('resize',masse);
let tZ=0,einsT=0,spT=0;
function schritt(dt){if(R.daheim&&R.unten!=null){const u=s.tut<2?.02:.24;R.unten+=(u-R.unten)*Math.min(1,dt*3)}else R.unten+=(.04-R.unten)*Math.min(1,dt*2);
 const E=[];if(modus==='spiel')fliege(dt);if(modus!=='start'||s.gaeste.length<1)K.tick(s,dt,Z,E);abladen(dt);warte-=dt;ketteT-=dt;if(ketteT<=0)kette=0;
 if(sagT>0){sagT-=dt;if(sagT<=0)$('kat').classList.remove('an')}for(let i=later.length;i--;){later[i][1]-=dt;if(later[i][1]<=0)later.splice(i,1)[0][0]()}
 // Sternschnuppe: nachts, wenn man draußen ist
 if(K.nacht(s)&&!R.daheim&&s.zonen.tief&&!W.stern.an){sternT-=dt;if(sternT<=0){sternT=70;W.sternFall();ton('gluehn',.5,1.4)}}
 R.zu=modus!=='spiel';W.update(dt,s,E);erlebe(E);
 if(s.tut===0&&modus==='spiel'){s.tut=1;sag('Kundschaft! Hol Kicherklee.',5)}
 if(s.tut===2&&s.sagK!==2){s.sagK=2;kuecheT=0;kueche();sagT=0;$('kat').classList.remove('an')}
 if(s.tut===5&&s.verkauft>=2&&!s.sagM){s.sagM=1;s.tut=6}
 if(s.zonen.tief&&K.nacht(s)&&!s.nachtS){s.nachtS=1;sag('Nacht. Jetzt blühen die Mondglocken.')}}
let vorher=0;function bild(t){requestAnimationFrame(bild);let dt=Math.min(.05,(t-vorher)/1e3||0);vorher=t;if(document.hidden||window.__halt)return;lauf(dt)}
function lauf(dt){schritt(dt);if(modus==='stube'){ST.update(dt);ST.zeichne()}else W.zeichne();schilderZ();tZ-=dt;regalT-=dt;kuecheT-=dt;
 geldZ+=(s.geld-geldZ)*Math.min(1,dt*7);if(Math.abs(s.geld-geldZ)<1)geldZ=s.geld;const g=z1(Math.round(geldZ)),e=$('geld').lastChild;if(e.textContent!==g)e.textContent=g;
 if(regalT<=0){regalT=1;W.regal(s)}if(kuecheT<=0&&modus==='spiel'){kuecheT=.3;if(R.daheim)rezepte();else jetzt={};auftragZ();modeZ()}if(blatt&&blatt.neu&&tZ<=0){blatt.neu()}
 if(tZ<=0){tZ=.25;const u=(s.uhr%K.TAG)/K.TAG,n=u>K.NACHT;$('zeit').className=n?'n':'';$('zeit').style.setProperty('--l',4+28*(n?(u-K.NACHT)/(1-K.NACHT):u/K.NACHT)+'px')}
 const w=K.wert(s,'korb');if(korbN!==s.korb.length||(korbT-=dt)<=0){korbT=.5;korbN=s.korb.length;const b=bedarf(),L=Object.keys(b).slice(0,3),kk=korbN+'/'+w+L.map(k=>k+b[k]).join();if(kk!==korbK){korbK=kk;$('korb').innerHTML=`<u></u>${ic('korb',50)}<span>${korbN}<span style="font-size:19px"> / ${w}</span></span>${L.map(k=>`<span class="br">${kr(k,38)}${b[k][0]}/${b[k][1]}</span>`).join('')}`;$('korb').style.setProperty('--v',korbN/w)}}
 spT-=dt;if(spT<=0){spT=5;store()}}
let korbK='',korbN=-1,korbT=0;
function zurueck(){if(modus==='stube'){if(blatt)moebelZu();else stubeZu();return}if(blatt){zu();return}store();if(parent!==window)parent.postMessage('spielkiste:home','*');else location.href='../index.html'}
$('back').onclick=zurueck;if(window.Zurueck)Zurueck.an({tiefe:()=>modus==='stube'||blatt?2:1,schritt:zurueck});Sound.button($('snd'));
addEventListener('pagehide',store);document.addEventListener('visibilitychange',()=>{if(document.hidden)store();vorher=performance.now()});
document.addEventListener('contextmenu',e=>e.preventDefault());

(async()=>{for(const g of s.gaeste){g.da=1}s.kes=s.kes||null;W.offen(s.zonen);W.dornenWeg(s.zonen);masse();await W.symbole(BILDER());document.documentElement.style.setProperty('--blatt',`url(${W.symbol.url})`);masse();for(const g of s.gaeste)W.gastNeu(g,1);if(s.kes)W.SUD.z.set(s.kes.t?TRANK[s.kes.t].f:KRAUT[s.kes.b].f);
 if(!s.verkauft&&!s.gaeste.length){s.gaeste.push({id:s.gid++,art:'bauer',will:'kicher',n:1,p:0,da:0});W.gastNeu(s.gaeste[0],1)}
 const st=$('start');st.hidden=false;st.innerHTML=`<h1>Kräuterhexe</h1><button class="los">${s.verkauft?'Weiterspielen':'Los geht’s'}</button>`;$('kopf').style.visibility='visible';
 st.querySelector('button').onclick=()=>{ton('plopp',.5);st.style.opacity=0;setTimeout(()=>st.remove(),400);modus='spiel';kueche();const g=probe?0:K.weg(s,(Date.now()-s.z)/1e3);if(g>0){ruf('rabe','+'+z1(g),'hat der Rabe verkauft');ton('kauf',.6);muenzen(cw/2,ch*.4,8)}s.z=Date.now()};
 requestAnimationFrame(bild);requestAnimationFrame(()=>setTimeout(()=>{$('lade').classList.add('weg');setTimeout(()=>$('lade').remove(),600)},60));
 window.__hexe={get s(){return s},get modus(){return modus},hx,W,K,ST,R,lauf,stubeAuf,ausbau,buch}})();
})();
