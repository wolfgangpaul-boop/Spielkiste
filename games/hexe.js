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
if(probe){const viel=(o,n)=>{for(const k of o)s.kraut[k]=n,s.fund[k]=1};s.tut=9;s.verkauft=s.verdient=60;s.geld=probe>1?90000:900;s.zonen=probe>1?{tief:1,moor:1,berg:1}:{tief:1};viel(probe>1?Object.keys(KRAUT):['klee','mohn','pilz','glocke','wurz'],probe>1?60:14);for(const t in TRANK)if(TRANK[t].z.every(k=>s.fund[k])){s.rez[t]=1;s.trank[t]=probe>1?9:2}s.stufe=probe>1?{korb:4,besen:3,kessel:4,loeffel:3,theke:4,rabe:0,katze:3}:{korb:2,besen:1,kessel:1,theke:1};if(probe>1)for(const[i,k]of Object.keys(STUBE).entries()){if(i<9)s.stube[k]=i%3}s.letzt='kicher'}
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
let modus='start',mix=null,blatt=null,kette=0,ketteT=0,sagT=0,warte=0,sternT=40,sag0='',handT=0,nav=0,cw=0,ch=0;
const later=[],spaeter=(f,t)=>later.push([f,t]);
function sag(t,l=4.2){if(sag0===t&&sagT>0)return;sag0=t;sagT=l;$('kat').innerHTML=ic('katze',84)+`<p>${t}</p>`;$('kat').classList.add('an')}
function ruf(sym,a,b=''){const e=$('ruf');e.innerHTML=(sym?ic(sym,150):'')+`<b>${a}</b>${b?`<span>${b}</span>`:''}`;e.classList.remove('an');void e.offsetWidth;e.classList.add('an')}
function zahl(x,y,t,c=''){if($('flug').childElementCount>26)return;const e=el('b',c,t);$('flug').append(e);const w=e.offsetWidth/2;x=Math.max(w+6,Math.min(cw-w-6,x));e.animate([{transform:`translate(${x-w}px,${y}px) scale(.5)`,opacity:0},{transform:`translate(${x-w}px,${y-22}px) scale(1.150)`,opacity:1,offset:.18},{transform:`translate(${x-w}px,${y-34}px)`,opacity:1,offset:.65},{transform:`translate(${x-w}px,${y-58}px)`,opacity:0}],{duration:1050,easing:'ease-out'}).onfinish=()=>e.remove()}
function muenzen(x,y,n){if($('flug').childElementCount>40)return;const z=$('geld').getBoundingClientRect(),X=z.left+12,Y=z.top+14;for(let i=0;i<n;i++){const e=el('i','mu');$('flug').append(e);const a=Z()*50-25,b=Z()*30-20;e.animate([{transform:`translate(${x}px,${y}px) scale(.4)`},{transform:`translate(${x+a}px,${y+b-26}px) scale(1.100)`,offset:.35},{transform:`translate(${X}px,${Y}px) scale(.8)`}],{duration:560+i*55,easing:'ease-in-out'}).onfinish=()=>{e.remove();const g=$('geld');g.classList.remove('pop');void g.offsetWidth;g.classList.add('pop');ton('muenze',.32,1+i*.05)}}}
let geldZ=s.geld;

// ---------- Fliegen ----------
let finger=null,zielP=null,ruheT=0;const taste={};
const greif=$('greif');greif.addEventListener('pointerdown',e=>{if(modus!=='spiel')return;finger={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now()};zielP=null;try{greif.setPointerCapture(e.pointerId)}catch(q){}});
greif.addEventListener('pointermove',e=>{if(finger&&e.pointerId===finger.id){finger.x=e.clientX;finger.y=e.clientY}});
const los=e=>{if(!finger||e.pointerId!==finger.id)return;if(performance.now()-finger.t<260&&hyp(finger.x-finger.x0,finger.y-finger.y0)<14)zielP=W.boden(finger.x,finger.y);finger=null};greif.addEventListener('pointerup',los);greif.addEventListener('pointercancel',los);
addEventListener('keydown',e=>{taste[e.key.toLowerCase()]=1;if(e.key==='Escape')zurueck()});addEventListener('keyup',e=>{taste[e.key.toLowerCase()]=0});addEventListener('blur',()=>{for(const k in taste)taste[k]=0;finger=null});
function fliege(dt){let vx=0,vz=0;const sp=K.wert(s,'besen')*(R.nah?.35:1);const tx=(taste.arrowright||taste.d?1:0)-(taste.arrowleft||taste.a?1:0),tz=(taste.arrowdown||taste.s?1:0)-(taste.arrowup||taste.w?1:0);
 if(tx||tz){const l=hyp(tx,tz);vx=tx/l*sp;vz=tz/l*sp;zielP=null}else{const z=finger?W.boden(finger.x,finger.y):zielP;if(z){const dx=z[0]-hx.x,dz=z[1]-hx.z,d=hyp(dx,dz);if(d>5){const q=sp*Math.min(1,(d-3)/34);vx=dx/d*q;vz=dz/d*q}else if(!finger)zielP=null}}
 if(R.daheim&&!finger&&!zielP&&!tx&&!tz){ruheT+=dt;if(ruheT>.7){const dx=-22-hx.x,dz=84-hx.z,d=hyp(dx,dz);if(d>4){const q=Math.min(70,d*2.2);vx=dx/d*q;vz=dz/d*q}}}else ruheT=0;
 const k=1-Math.exp(-dt*7);hx.vx+=(vx-hx.vx)*k;hx.vz+=(vz-hx.vz)*k;hx.x+=hx.vx*dt;hx.z+=hx.vz*dt;W.schieb();
 // nicht durchs Haus: außen herum
 {const dx=(hx.x+2)/50,dz=(hx.z+52)/44,d=hyp(dx,dz);if(d<1&&d>.01){hx.x=-2+dx/d*50;hx.z=-52+dz/d*44}}
 const da=R.daheim;if(da){if(Math.abs(hx.x)>76||hx.z>124||hx.z<-60){R.daheim=0;ton('wusch',.35);mix=null;kueche()}}else if(Math.abs(hx.x)<60&&hx.z>-14&&hx.z<104){R.daheim=1;heim()}}
let laden=0;function heim(){laden=.15;kette=0;if(s.korb.length)hx.jubel=.35;kueche();kuecheT=0}
function abladen(dt){if(!s.korb.length||!R.daheim)return;laden-=dt;if(laden>0)return;laden=Math.max(.035,.13-s.korb.length*.004);const k=K.abladen(s);W.krautFlug(k,W.korbOrt(),[-79,12,12],{l:.38,h:34,s0:.55,s1:.5,da:()=>{ton('raschel',.35,1+Z()*.3)}});if(!s.korb.length){kuecheT=0;if(s.tut===1&&s.kraut.klee>=2)s.tut=2}}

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
function ruehren(){if(!s.kes){if(s.letzt&&K.reicht(s,s.letzt)>0){setzAn(...TRANK[s.letzt].z)}else{R.huepf=.22;ton('ruelps',.2,1.3)}return}R.ruehr=.42;ton('ruehr',.36,.9+s.kes.r*.5);klang(260+s.kes.r*260,0,.07,.16,'sine',420+s.kes.r*300);const c=farbe(s.kes.t?TRANK[s.kes.t].f:'#a4b86a');W.puff(W.KE.x,34,W.KE.z,7,{k:3,f:c,s:8,h:52,v:22});const f=K.ruehr(s,.26);if(f)fertig(f)}
function fertig(f,auto){kuecheT=0;const x=W.KE.x,z=W.KE.z;if(f.e==='trank'){const n=Math.min(6,f.n);if(R.daheim){for(let i=0;i<n;i++)W.trankFlug(f.t,[x,30,z],[W.TH.x-18+i*6.2,31,W.TH.z-5],{l:.6,h:58,s0:.5,s1:.46,warte:i*.08,da:()=>{klang(1200+i*90,0,.035,.1);regalT=0}});W.puff(x,34,z,14,{k:1,f:[farbe(TRANK[f.t].f),0xffffff],s:9,h:80,v:38});ton('korken',.6);R.huepf=.2}
   if(f.erst){ruf('tr'+f.t,TRANK[f.t].n,'Neues Rezept');ton('neu',.7);hx.jubel=1.1;W.puff(x,40,z,26,{k:1,f:[0xffe27a,0xff8fc4,0x8fdcff],s:11,h:100,v:60})}else if(!auto){const p=pr(x,52,z);zahl(p[0],p[1],'+'+f.n)}}
 else{ton('ruelps',.8,.75);R.wackel=.3;const p=pr(x,40,z);if(f.g){ruf('murks',f.m,'+'+f.g);muenzen(p[0],p[1],4)}else zahl(p[0],p[1],f.m);
  if(f.m==='Rülpswolke')W.puff(x,36,z,20,{k:2,f:[0x9ab85a,0xb8d07a],s:20,h:60,g:6,l:1.5});else if(f.m==='Schaumbad')W.puff(x,34,z,46,{k:3,f:[0xffffff,0xc8f0ff,0xffd6f0],s:15,h:90,v:60,g:22,l:2.2});else if(f.m==='Rußbombe'){W.puff(x,36,z,26,{k:2,f:[0x2a2432,0x4a4256],s:24,h:70,v:60,g:8,l:1.5});hx.russ=6}else if(f.m==='Huhn'){W.huhn();klang(600,.1,.1,.1,'triangle',900);klang(700,.26,.12,.3,'triangle',420);W.puff(x,36,z,14,{k:7,f:0xfffaf0,s:9,h:80})}else if(f.m==='Hüpfkessel')R.huepf=2.4;else{W.katzeFarbe(1);W.ka.lila=30;W.puff(-66,16,74,18,{k:1,f:[0xb88cff,0xffffff],s:9})}}}
function bedien(id){const g=s.gaeste.find(g=>g.id==id);if(!g)return;if(!s.rez[g.will]){const z=TRANK[g.will].z;ton('plopp',.3);sag(`Da gehört ${KRAUT[z[1]].n} rein. Und noch was. Probier es aus.`);return}const v=K.bediene(s,g);if(!v){ton('ruelps',.2,1.2);const o=W.gaeste.get(g.id);if(o){const p=pr(o.x,44,o.z);zahl(p[0],p[1]-40,K.reicht(s,g.will)?'Erst brauen':'Erst sammeln')}return}verkauft(v)}
function verkauft(v,auto){const o=W.gaeste.get(v.g.id);W.trinkt(v.g.id,v.g.will);regalT=0;kuecheT=0;if(R.daheim&&modus==='spiel'&&o){const p=pr(o.x,40,o.z);zahl(p[0],p[1]-14,'+'+z1(v.l),s.mode===v.g.will?'g':'');muenzen(p[0],p[1],Math.min(6,1+Math.round(Math.log2(v.l+1)/2)));ton('korken',auto?.25:.45,1.2)}if(s.tut<5&&s.verkauft>=1)s.tut=5}

// ---------- Küche: Rezepte unten ----------
let kuecheT=0,kuecheK='',regalT=0;
function kueche(){const zeig=R.daheim&&modus==='spiel'&&!blatt&&s.tut>=2;$('unten').classList.toggle('weg',!zeig);$('korb').classList.toggle('weg',!(modus==='spiel'&&!R.daheim)&&!(modus==='spiel'&&s.tut<2));$('kat').classList.toggle('kueche',zeig);$('kat').classList.toggle('korb',!zeig&&modus==='spiel')}
function rezepte(){let h='';const will={};for(const g of s.gaeste)if(g.da)will[g.will]=(will[g.will]||0)+g.n;
 if(mix){h+=`<button class="rz kr" data-a="mixzu" aria-label="Zurück zu den Rezepten"><span class="rk" style="margin:auto">${KREUZ}</span></button>`;for(const k in KRAUT)if(s.fund[k]){const n=K.hat(s.kraut,k)-(mix.a===k?1:0),kk=mix.a&&K.key(mix.a,k),t=kk&&K.REZEPT[kk],alt=kk&&s.probiert[kk];h+=`<button class="rz kr${mix.a===k?' an':''}${n<1?' nix':''}" data-a="mix" data-k="${k}" aria-label="${KRAUT[k].n}">${kr(k,52)}<b>${n+(mix.a===k?1:0)}</b>${kk&&t&&s.rez[t]?`<span class="mk">${tr(t,34)}</span>`:alt?`<span class="mk">${ic('murks',34)}</span>`:''}</button>`}}
 else{const L=K.bekannt(s).reverse();if(!s.rez.kicher)L.push('kicher');L.sort((a,b)=>(will[b]&&K.hat(s.trank,b)<will[b]&&K.reicht(s,b)>0?1:0)-(will[a]&&K.hat(s.trank,a)<will[a]&&K.reicht(s,a)>0?1:0));
  if(s.verkauft>=2)h+=`<button class="rz${s.verkauft>=3&&K.offen(s).length&&!s.kes?' will':''}" data-a="mixauf">${ic('kessel',66)}<b>Aus&shy;probieren</b></button>`;
  for(const t of L){const r=K.reicht(s,t),w=will[t]&&K.hat(s.trank,t)<will[t];h+=`<button class="rz${r?'':' nix'}${w&&r&&!s.kes?' will':''}" data-a="brau" data-t="${t}" aria-label="${TRANK[t].n} brauen">${tr(t,56)}<div class="zu">${TRANK[t].z.map((k,i,a)=>{const n=K.hat(s.kraut,k);return`<span class="${n<(a[0]===a[1]?2:1)?'f':''}">${kr(k,26)}${n}</span>`}).filter((x,i)=>!(i&&TRANK[t].z[0]===TRANK[t].z[1])).join('')}</div>${K.hat(s.trank,t)?`<em>${s.trank[t]}</em>`:''}</button>`}}
 if(h!==kuecheK){const r=$('rez'),l=r.scrollLeft;kuecheK=h;r.innerHTML=h;r.scrollLeft=l}
 const kann=Object.keys(AUSBAU).some(k=>{const p=K.preis(s,k);return p!=null&&p<=s.geld})||naechste()&&ZONE[naechste()].k<=s.geld,st=Object.keys(STUBE).some(k=>s.stube[k]==null&&STUBE[k].k<=s.geld),n=(s.verdient>=20||s.stufe.korb?`<button class="nv${kann?' neu':''}" data-a="ausbau">${ic('besen',34)}Ausbau</button>`:'')+(s.verdient>=35||s.stube.teppich!=null?`<button class="nv${st?' neu':''}" data-a="stube">${ic('haus',36)}Stube</button>`:'')+(K.bekannt(s).length>1?`<button class="nv" data-a="buch">${ic('buch',34)}Buch</button>`:'');if(n!==nav){nav=n;$('nav').innerHTML=n}}
$('unten').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
 if(a==='brau'){const t=b.dataset.t;if(s.kes){const p=pr(W.KE.x,50,W.KE.z);zahl(p[0],p[1],'Erst rühren');ton('ruelps',.2,1.3)}else if(!setzAn(...TRANK[t].z)){ton('ruelps',.2,1.2);const f=TRANK[t].z.find((k,i,z)=>K.hat(s.kraut,k)<(z[0]===z[1]?2:1));if(f)sag(wo(f))}}
 else if(a==='mixauf'){mix={};ton('plopp',.4)}else if(a==='mixzu'){mix=null;ton('plopp',.3,.8)}
 else if(a==='mix'){const k=b.dataset.k;if(!mix.a){if(K.hat(s.kraut,k)<1){sag(wo(k));return}mix.a=k;ton('raschel',.5)}else if(mix.a===k&&K.hat(s.kraut,k)<2){mix.a=null}else if(K.hat(s.kraut,k)<1)sag(wo(k));else if(s.kes){const p=pr(W.KE.x,50,W.KE.z);zahl(p[0],p[1],'Erst rühren')}else{const q=mix.a;mix=null;setzAn(q,k)}}
 else if(a==='ausbau')ausbau();else if(a==='stube')stubeAuf();else if(a==='buch')buch();kuecheT=0;rezepte()});
const wo=k=>({klee:'Kicherklee wächst gleich vor der Tür.',mohn:'Schnarchmohn steht im Wald. Er schläft, also leise.',pilz:'Hüpflinge rennen weg. Bleib dran, die sind schnell müde.',glocke:'Die Mondglocke geht nur nachts auf, im Tiefen Wald.',wurz:'Brüllwurz im Tiefen Wald. Kurz drüber stehen bleiben, dann kommt sie raus. Laut.',blub:'Das Blubberblatt schwimmt auf den Teichen im Moor.',irr:'Irrlichter schwirren durchs Moor.',distel:'Funkeldisteln stehen oben am Berg.',pfeffer:'Drachenpfeffer wächst am Berg. Den musst du rausziehen.',stern:'Sternkraut fällt nachts vom Himmel. Achte auf den Lichtstrahl.'})[k];

// ---------- Blätter ----------
const naechste=()=>!s.zonen.tief?'tief':!s.zonen.moor?'moor':!s.zonen.berg?'berg':null,ZKR={tief:['glocke','wurz'],moor:['blub','irr'],berg:['distel','pfeffer']},RICHT={tief:'im Norden',moor:'im Westen',berg:'im Osten'};
function zu(){if(blatt){blatt.remove();blatt=null;kueche();kuecheT=0}}
function auf(h,klar){if(blatt)blatt.remove();blatt=el('div','bl'+(klar?' klar':''),`<div>${h}</div>`);blatt.addEventListener('click',e=>{if(e.target===blatt||e.target.closest('.zu_')){ton('plopp',.3,.8);klar?moebelZu():zu()}});document.body.append(blatt);kueche();return blatt}
const X=`<button class="rk zu_" aria-label="Schließen">${KREUZ}</button>`;
// „24 → 34 Kräuter“: was in beiden Texten gleich ist, steht nur einmal da
function jetztDann(a,b){const x=a.split(' '),y=b.split(' ');let e=0,i=0;while(e<x.length-1&&e<y.length-1&&x[x.length-1-e]===y[y.length-1-e])e++;if(e&&x[x.length-e]==='s')e=0;while(i<x.length-1-e&&i<y.length-1&&x[i]===y[i])i++;return[x.slice(0,x.length-e).join(' '),y.slice(i).join(' ')].map(q=>q.replace(/ (s|km\/h)$/,'\u00a0$1'))}
function ausbau(){ton('plopp',.4);const male=()=>{let h='';const n=naechste();if(n)h+=`<div class="ze">${kr(ZKR[n][0],54)}<div class="t"><b>${ZONE[n].n}</b><span>neues Gebiet ${RICHT[n]}</span></div><button class="pr${s.geld>=ZONE[n].k?' ja':''}" data-z="${n}">${MU}${z1(ZONE[n].k)}</button></div>`;
  for(const k in AUSBAU){const A=AUSBAU[k],i=s.stufe[k]||0,p=K.preis(s,k);if((k==='rabe'||k==='loeffel')&&s.verkauft<6||k==='katze'&&s.verkauft<15)continue;h+=`<div class="ze">${ic(k,54)}<div class="t"><b>${A.n}</b><span>${p!=null?(q=>`${q[0]} <i>→ ${q[1]}</i>`)(jetztDann(A.t(A.w[i]),A.t(A.w[i+1]))):A.t(A.w[i])}</span></div>${p!=null?`<button class="pr${s.geld>=p?' ja':''}" data-k="${k}">${MU}${z1(p)}</button>`:'<b style="font-size:17px;padding-right:12px">Fertig</b>'}</div>`}return h};
 const b=auf(X+`<h2>Ausbau</h2><div class="roll">${male()}</div>`),r=b.querySelector('.roll');b.neu=()=>{const h=male();if(h!==b.h){b.h=h;const y=r.scrollTop;r.innerHTML=h;r.scrollTop=y}};
 r.addEventListener('click',e=>{const q=e.target.closest('button');if(!q)return;if(q.dataset.z){if(zoneAuf(q.dataset.z))zu();else ton('ruelps',.2,1.3);return}if(K.kaufe(s,q.dataset.k)){ton('kauf',.5);hx.jubel=.7;b.neu();const t=q.dataset.k;if(t==='rabe'&&s.stufe.rabe===1){zu();ruf('rabe','Der Rabe verkauft jetzt','auch wenn du unterwegs bist')}else if(t==='katze'&&s.stufe.katze===1){zu();sag('Na gut. Ich geh auch mal Kräuter holen. Ausnahmsweise.')}else if(t==='loeffel'&&s.stufe.loeffel===1){zu();ruf('loeffel','Der Löffel rührt selbst','immer den letzten Trank')}}else ton('ruelps',.2,1.3)})}
function zoneAuf(z){if(!K.zone(s,z))return false;W.offen(s.zonen);ton('bruch',.8);ton('neu',.6);R.wackel=.4;ruf('kr'+ZKR[z][0],ZONE[z].n,RICHT[z]);store();return true}
function buch(){ton('plopp',.4);let h='<div class="gi">';for(const t in TRANK)h+=s.rez[t]?`<div>${tr(t,74)}<b>${TRANK[t].n.replace(/(Schlummer|Haarwuchs|Schwebe|Schrumpf|Wunsch|Blubber|Drachen|Regenbogen|Raketen|Verschwindi)(?=[a-z])/,'$1&shy;')}</b><span class="zz">${kr(TRANK[t].z[0],30)}${kr(TRANK[t].z[1],30)}</span><small>${MU}${z1(K.lohn(s,t))}</small></div>`:`<div><span class="dunkel">${tr(t,74)}</span><b>?</b><span class="zz">${s.fund[TRANK[t].z[1]]?kr(TRANK[t].z[1],30):''}</span></div>`;h+=`</div><h3>Murks ${Object.keys(s.murks).length} von 6</h3><div class="gi">${K.MURKS.map(m=>`<div>${s.murks[m]?ic('murks',62):`<span class="dunkel">${ic('murks',62)}</span>`}<b>${s.murks[m]?m:'?'}</b></div>`).join('')}</div>`;auf(X+`<h2>Rezepte ${K.bekannt(s).length} von ${Object.keys(TRANK).length}</h2><div class="roll">${h}</div>`)}

// ---------- Stube ----------
let platz=null;
function stubeAuf(){ton('plopp',.5);modus='stube';mix=null;finger=zielP=null;hx.vx=hx.vz=0;ST.stelle(s);welt0();kueche();masse();herz();$('rand').hidden=true;$('korb').classList.add('weg')}
function stubeZu(){moebelZu();modus='spiel';$('herz').hidden=true;$('rand').hidden=false;welt0();kueche();kuecheT=0;masse()}
function herz(){const h=K.herzen(s),n=Object.keys(GAST).find(a=>GAST[a].ab>h);$('herz').hidden=false;$('herz').innerHTML=`${HERZ}${h}${n?`<span style="opacity:.75">/ ${GAST[n].ab}</span><span class="dunkel">${ic('ga'+n,36)}</span>`:''}`}
function moebelAuf(k){platz=k;ton('plopp',.4);const male=()=>[0,1,2].map(v=>{const p=K.moebelPreis(s,k,v),an=s.stube[k]===v;return`<button data-v="${v}" class="${an?'an':''}">${ic('mo'+k+v,84)}<b>${STUBE[k].v[v]}</b><span class="pr${s.geld>=p&&!an?' ja':''}">${an?'Steht':p?MU+z1(p):'Hinstellen'}</span></button>`}).join('');
 const b=auf(X+`<h2>${STUBE[k].n}</h2><div class="dr">${male()}</div>`,1);welt0();b.querySelector('.dr').addEventListener('click',e=>{const q=e.target.closest('button');if(!q)return;const v=+q.dataset.v;if(s.stube[k]===v)return;const war=K.herzen(s),alt=Object.keys(GAST).filter(a=>GAST[a].ab<=war).length;
  if(K.moebel(s,k,v)){ton('kauf',.6);ton('stampf',.4);ST.stelle(s);ST.jubel();herz();store();moebelZu();const L=Object.keys(GAST).filter(a=>GAST[a].ab<=K.herzen(s));if(L.length>alt){const a=L[L.length-1];ruf('ga'+a,{zwerg:'Zwerge',ritter:'Ritter',troll:'Trolle',geist:'Gespenster',koenig:'Der König'}[a]+(a==='koenig'?' kommt jetzt':' kommen jetzt'),'zahlen '+String(GAST[a].x).replace('.',',')+'-fach');ton('neu',.6)}}
  else{ton('ruelps',.2,1.3);ST.vorschau(k,v,s);spaeter(()=>{if(modus==='stube')ST.stelle(s)},1.6)}})}
function moebelZu(){platz=null;if(blatt){blatt.remove();blatt=null}if(modus==='stube')ST.stelle(s);welt0()}

// ---------- Schilder über dem Bild ----------
const schilder=new Map();function welt0(){for(const e of schilder.values())e.remove();schilder.clear()}
function schild(id,kl,h,x,y,f){let e=schilder.get(id);if(!e){e=el(f?'button':'div',kl);e.id_=id;schilder.set(id,e);if(f)e.addEventListener('click',()=>e.f());$('welt').append(e)}if(e.kl!==kl){e.kl=kl;e.className=kl}if(e.h!==h){e.h=h;e.innerHTML=h}e.f=f;e.da=1;e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;return e}
function schilderZ(){for(const e of schilder.values())e.da=0;
 if(modus==='stube'){let offenN=0;if(!blatt)for(const k in STUBE){const p=ST.ort(k);if(s.stube[k]==null){if(offenN++>3)continue;const ja=s.geld>=STUBE[k].k;schild('m'+k,'sl'+(ja?' ja':''),`<span class="in">${MU}${z1(STUBE[k].k)}</span>`,p[0],p[1],()=>moebelAuf(k)).setAttribute('aria-label',STUBE[k].n)}else schild('m'+k,'sl hat','<span class="in"></span>',p[0],p[1],()=>moebelAuf(k)).setAttribute('aria-label',STUBE[k].n)}}
 else if(modus==='spiel'&&!blatt){
  if(R.daheim){for(const g of s.gaeste){const o=W.gaeste.get(g.id);if(!o||!g.da)continue;const p=pr(o.x,(o.D.h+19)*o.gr,o.z),ja=K.hat(s.trank,g.will)>0,kn=s.rez[g.will]||g.will==='kicher';schild('g'+g.id,'wu'+(ja?' ja':''),`<span class="in">${kn?tr(g.will,48)+(g.n>1?`<b>${g.n}</b>`:''):kr(TRANK[g.will].z[1],42)+'<span class="fr">+?</span>'}</span>`,Math.max(42,Math.min(cw-42,p[0])),p[1],()=>bedien(g.id)).setAttribute('aria-label',kn?TRANK[g.will].n+' verkaufen':'Unbekannter Trank')}
   if(s.tut>=2){const p=pr(W.KE.x,20,W.KE.z),e=schild('kb','',`<span class="in"></span>${s.kes?'<span class="r"><i></i></span>':''}`,p[0],p[1],ruehren);e.id='kb';e.setAttribute('aria-label','Rühren');if(s.kes)e.style.setProperty('--v',Math.min(1,s.kes.r).toFixed(3))}}
  else{const h=pr(0,20,30),rx=44,m=(h[0]<0||h[0]>cw||h[1]<70||h[1]>ch-60);if(m){const a=Math.atan2(h[1]-ch*.46,h[0]-cw/2),x=Math.max(rx,Math.min(cw-rx,cw/2+Math.cos(a)*2e3)),q=Math.min(Math.abs((cw/2-rx)/Math.cos(a)),Math.abs((ch*.46-(Math.sin(a)<0?130:0)-(Math.sin(a)>0?-ch*.08+126:0))/Math.sin(a)));const e=schild('heim','pf'+(s.korb.length>=K.wert(s,'korb')?' voll':''),`<span class="in">${ic('haus',42)}</span>`,cw/2+Math.cos(a)*q,ch*.46+Math.sin(a)*q);e.style.setProperty('--w',a*180/Math.PI+135+'deg')}
   if(W.stern.an&&W.stern.fall>=1){const p=pr(W.stern.x,20,W.stern.z);if(p[0]<0||p[0]>cw||p[1]<0||p[1]>ch){const a=Math.atan2(p[1]-ch*.46,p[0]-cw/2),q=Math.min(Math.abs((cw/2-rx)/Math.cos(a)),Math.abs((ch*.46-130)/Math.sin(a)));schild('stern','pf',`<span class="in">${kr('stern',42)}</span>`,cw/2+Math.cos(a)*q,ch*.46+Math.sin(a)*q).style.setProperty('--w',a*180/Math.PI+135+'deg')}}
   for(const z in W.TOR)if(!s.zonen[z]&&(z===naechste()||z==='tief')){const o=W.TOR[z];if(hyp(hx.x-o[0],hx.z-o[1])<150){const p=pr(o[0],30,o[1]),x=Math.max(92,Math.min(cw-92,p[0])),ja=s.geld>=ZONE[z].k;schild('t'+z,'tor'+(ja?' ja':''),`<span class="in"><b>${ZONE[z].n}</b><span class="z">${ZKR[z].map(k=>kr(k,50)).join('')}</span><span class="pr">${MU}${z1(ZONE[z].k)}</span></span>`,x,Math.max(190,p[1]),()=>{if(!zoneAuf(z))ton('ruelps',.2,1.3)})}}}
  hand()}
 for(const[k,e]of schilder)if(!e.da){e.remove();schilder.delete(k)}}
// Die ersten Schritte zeigt eine Hand: hinfliegen, brauen, rühren, verkaufen
function hand(){if(finger){handT=0;return}handT+=1/60;let p=null,zieh=0;if(s.tut<=1&&s.korb.length<4){const a=pr(hx.x,hx.h,hx.z),b=pr(6,8,150),q=(performance.now()/1700)%1,k=Math.min(1,q*1.5);p=[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];zieh=1}else if(s.tut<=1){}
 else if(s.tut<5&&R.daheim){const g=s.gaeste.find(g=>g.da&&K.hat(s.trank,g.will)>0),o=g&&W.gaeste.get(g.id);if(o){p=pr(o.x,(o.D.h+22)*o.gr,o.z);p[1]-=22}else if(s.kes)p=pr(W.KE.x,24,W.KE.z);else{const b=$('rez').querySelector('.will');if(b){const r=b.getBoundingClientRect();p=[r.left+r.width/2,r.top+r.height*.45]}}}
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
 if(s.tut===0&&modus==='spiel'){s.tut=1;sag('Kundschaft! Die will Kichertee. Flieg los und hol Kicherklee.',7)}
 if(s.tut===2&&s.sagK!==2){s.sagK=2;kuecheT=0;kueche();sagT=0;$('kat').classList.remove('an')}
 if(s.tut===5&&s.verkauft>=2&&!s.sagM){s.sagM=1;s.tut=6}
 if(s.tut===6&&!s.sagN&&K.offen(s).length&&R.daheim){s.sagN=1;sag('Im Kessel geht mehr als Tee. Wirf zwei Sachen rein und schau, was passiert.',5)}
 if(s.zonen.tief&&K.nacht(s)&&!s.nachtS){s.nachtS=1;sag('Nacht. Jetzt blühen die Mondglocken.')}}
let vorher=0;function bild(t){requestAnimationFrame(bild);let dt=Math.min(.05,(t-vorher)/1e3||0);vorher=t;if(document.hidden||window.__halt)return;lauf(dt)}
function lauf(dt){schritt(dt);if(modus==='stube'){ST.update(dt);ST.zeichne()}else W.zeichne();schilderZ();tZ-=dt;regalT-=dt;kuecheT-=dt;
 geldZ+=(s.geld-geldZ)*Math.min(1,dt*7);if(Math.abs(s.geld-geldZ)<1)geldZ=s.geld;const g=z1(Math.round(geldZ)),e=$('geld').lastChild;if(e.textContent!==g)e.textContent=g;
 if(regalT<=0){regalT=1;W.regal(s)}if(kuecheT<=0&&modus==='spiel'){kuecheT=.6;if(R.daheim)rezepte();auftragZ();modeZ()}if(blatt&&blatt.neu&&tZ<=0){blatt.neu()}
 if(tZ<=0){tZ=.25;const u=(s.uhr%K.TAG)/K.TAG,n=u>K.NACHT;$('zeit').className=n?'n':'';$('zeit').style.setProperty('--l',4+28*(n?(u-K.NACHT)/(1-K.NACHT):u/K.NACHT)+'px')}
 const w=K.wert(s,'korb'),kk=s.korb.length+'/'+w;if(kk!==korbK){korbK=kk;$('korb').innerHTML=`<u></u>${ic('korb',50)}<span>${s.korb.length}<span style="font-size:19px"> / ${w}</span></span>`;$('korb').style.setProperty('--v',s.korb.length/w)}
 spT-=dt;if(spT<=0){spT=5;store()}}
let korbK='';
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
