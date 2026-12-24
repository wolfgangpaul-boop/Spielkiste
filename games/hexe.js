// Kräuterhexe: Bedienung und Ablauf. Wald und Hof gehen ineinander über, die Stube ist ein eigenes Bild.
(function(){
'use strict';
const K=HexeKern,W=HexeWelt,ST=HexeStube,H=HexeModelle,{hx,R,pr}=W,{KRAUT,TRANK,STUBE}=K,$=i=>document.getElementById(i),hyp=Math.hypot,Z=Math.random;
const z1=n=>{n=Math.floor(n);if(n<1e4)return n.toLocaleString('de-DE');if(n<1e6)return(n/1e3).toLocaleString('de-DE',{maximumFractionDigits:n<1e5?1:0})+' T';return(n/1e6).toLocaleString('de-DE',{maximumFractionDigits:2})+' M'};
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const SP='spielkiste.hexe';
// Probestand zum Anschauen, wird nie gespeichert: #mitte
const probe=location.hash==='#mitte';
let s=null;try{if(!probe)s=JSON.parse(localStorage.getItem(SP))}catch(e){}
if(!s||s.v!==4)s=K.neu();else s=Object.assign(K.neu(),s);s.koch=null;s.last=[];
if(probe){s.haus=3;s.geholfen=9;s.knalle=4;s.rekord=14;s.geld=700;s.offen={klee:1,mohn:1,pilz:1};s.huetten=['klee','mohn','klee'];s.land=[[0,40,170],[100,128,100],[-142,84,100],[74,196,90],[0,-60,120]]}
const store=()=>{if(probe||!s||modus==='start')return;s.z=Date.now();try{localStorage.setItem(SP,JSON.stringify(s))}catch(e){}};
// Rang und Bestenliste der Spielkiste kommen erst, wenn das Spiel auf die Startseite darf

// ---------- Klang ----------
const DAT={plopp:'laternen/pop',plumps1:'igel/plumps-1',plumps2:'igel/plumps-2',plumps3:'igel/plumps-3',ruehr:'farben/pour',korken:'farben/cork',muenze:'hafen/ding',kauf:'park/win',ruelps:'happs/pop',wusch:'pfeile/whoosh',stampf:'schach/fall',bruch:'igel/holz-bruch-2',gluehn:'golf/ding',neu:'wortgarten/win',raschel:'wortgarten/pop'},puffer={},roh={};
for(const k in DAT)fetch('../sfx/'+DAT[k]+'.mp3').then(r=>r.ok?r.arrayBuffer():null).then(a=>{if(a)roh[k]=a}).catch(()=>{});
const letzt={},knoten=()=>window.Sound&&Sound.knoten&&Sound.knoten();
function ton(n,v=1,r=1){const k=knoten();if(!k)return;if(roh[n]&&!puffer[n]){const a=roh[n];roh[n]=null;k.ctx.decodeAudioData(a,b=>{puffer[n]=b;ton(n,v,r)},()=>{});return}const b=puffer[n],t=k.ctx.currentTime;if(!b||t-(letzt[n]||-1)<.035)return;letzt[n]=t;const q=k.ctx.createBufferSource(),g=k.ctx.createGain();q.buffer=b;q.playbackRate.value=r*(.96+Z()*.08);g.gain.value=v*.6;q.connect(g).connect(k.master);q.start()}
function klang(f,t,v,d,typ='sine',f2){const k=knoten();if(!k)return;const o=k.ctx.createOscillator(),g=k.ctx.createGain(),z=k.ctx.currentTime+t;o.type=typ;o.frequency.setValueAtTime(f,z);if(f2)o.frequency.exponentialRampToValueAtTime(f2,z+d);g.gain.setValueAtTime(0,z);g.gain.linearRampToValueAtTime(v,z+.006);g.gain.exponentialRampToValueAtTime(.0001,z+d);o.connect(g).connect(k.master);o.start(z);o.stop(z+d)}
R.ton=ton;const LEITER=[392,440,523,587,659,784,880,1047,1175,1319,1568];

// ---------- Sinnbilder ----------
const ic=(n,g=44)=>{const p=W.symbol[n];if(!p)return`<i class="i" style="--g:${g}px"></i>`;return`<i class="i" style="--g:${g}px;--bw:${g*W.symbol.sp}px;--bh:${g*W.symbol.ze}px;--px:${-p[0]*g}px;--py:${-p[1]*g}px"></i>`};
const tr=(t,g)=>ic('tr'+t,g),kr=(k,g)=>ic('kr'+k,g),MU='<i class="mu"></i>',KREUZ='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',HERZ='<svg viewBox="0 0 24 24"><path fill="#e23a5e" d="M12 21C5 15.500 2.500 12 2.500 8.300 2.500 5.300 4.800 3.200 7.400 3.200c1.900 0 3.600 1 4.600 2.700 1-1.700 2.700-2.700 4.600-2.700 2.600 0 4.900 2.100 4.900 5.100C21.500 12 19 15.500 12 21z"/></svg>';
const HAND='<svg viewBox="0 0 48 48"><path d="M17 5c2.300 0 4 1.700 4 4v11l1-.1c.4-1.700 1.800-2.900 3.500-2.900 1.700 0 3 1 3.500 2.500.6-.6 1.500-1 2.500-1 1.700 0 3 1 3.500 2.600.5-.4 1.200-.6 2-.6 2.200 0 3.500 1.700 3.500 3.900V31c0 7.500-5 13-12.500 13-5.500 0-8.700-2.300-11.500-6.500l-6.800-10c-1.200-1.800-.8-3.900.8-5 1.600-1 3.500-.6 4.700 1L13 25V9c0-2.300 1.700-4 4-4z" fill="#fff" stroke="#281845" stroke-width="2.6" stroke-linejoin="round"/></svg>';
const BILDER=()=>[...Object.keys(KRAUT).map(k=>['kr'+k,H.KRAUT[k]]),...Object.keys(TRANK).map(t=>{const[n,f]=W.trankName(t);return[n,f,{ry:.2}]}),...['dach','fenster','kamin','garten','tuer'].map(k=>['h'+k,k==='fenster'?b=>{b.box(30,34,3,0x5e3b2c,0,0,0,{r:3});b.box(24,28,3,0xffe27a,0,3,1,{r:2,v:0});b.box(2,28,3,0x5e3b2c,0,3,2,{r:0,v:0});b.box(24,2,3,0x5e3b2c,0,16,2,{r:0,v:0})}:H.haus[k],{rx:.15,ry:k==='kamin'?.4:.1}]),['haus',H.haus.ganz,{rx:.12,ry:.2}],...Object.keys(STUBE).flatMap(k=>[0,1,2].map(v=>['mo'+k+v,k==='tapete'?b=>{const c=[0x8a5a9c,0x3f7a58,0x2f3f7a][v],d=[0xc79ad8,0x7fc096,0xffd96a][v];b.zyl(5,5,34,c,-8,0,0,{n:16});b.box(18,32,1.500,c,2,1,3,{r:.3,v:.1});for(const[x,y]of[[-2,8],[5,14],[-2,20],[5,27]])b.kugel(1.900,d,x,y,4,{n:9,sz:.4,v:0})}:H.MOEBEL[k](v),{rx:k==='teppich'?1:k==='bild'?0:.25,ry:k==='bild'?.15:.3}]))];

// ---------- Zustand der Oberfläche ----------
let modus='start',blatt=null,tempo=0,ringN=0,ringT=0,kraeheT=6,schuett=null,lupe=0,zeigT=0,cw=0,ch=0,ruhe=0,geldZ=s.geld;
const later=[],spaeter=(f,t)=>later.push([f,t]);
function ruf(sym,a,b=''){const e=$('ruf');e.innerHTML=(sym?ic(sym,150):'')+`<b>${a}</b>${b?`<span>${b}</span>`:''}`;e.classList.remove('an');void e.offsetWidth;e.classList.add('an')}
function zahl(x,y,t,c=''){if($('flug').childElementCount>26)return;const e=el('b',c,t);$('flug').append(e);const w=e.offsetWidth/2;x=Math.max(w+6,Math.min(cw-w-6,x));e.animate([{transform:`translate(${x-w}px,${y}px) scale(.5)`,opacity:0},{transform:`translate(${x-w}px,${y-22}px) scale(1.15)`,opacity:1,offset:.18},{transform:`translate(${x-w}px,${y-34}px)`,opacity:1,offset:.65},{transform:`translate(${x-w}px,${y-58}px)`,opacity:0}],{duration:1050,easing:'ease-out'}).onfinish=()=>e.remove()}
const farbe=k=>new THREE.Color(KRAUT[k].f).getHex();

// ---------- Fliegen ----------
let finger=null,zielP=null;const taste={};
const greif=$('greif');greif.addEventListener('pointerdown',e=>{if(modus!=='spiel')return;finger={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now()};zielP=null;try{greif.setPointerCapture(e.pointerId)}catch(q){}});
greif.addEventListener('pointermove',e=>{if(finger&&e.pointerId===finger.id){finger.x=e.clientX;finger.y=e.clientY}});
// Kurz getippt: sie fliegt allein dorthin
const los=e=>{if(!finger||e.pointerId!==finger.id)return;const f=finger;finger=null;if(e.type==='pointerup'&&hyp(f.x-f.x0,f.y-f.y0)<14&&performance.now()-f.t<350)zielP=W.boden(f.x,f.y)};greif.addEventListener('pointerup',los);greif.addEventListener('pointercancel',los);
addEventListener('keydown',e=>{taste[e.key.toLowerCase()]=1;if(e.key==='Escape')zurueck()});addEventListener('keyup',e=>{taste[e.key.toLowerCase()]=0});addEventListener('blur',()=>{for(const k in taste)taste[k]=0;finger=null});
function fliege(dt){let vx=0,vz=0;const tx=(taste.arrowright||taste.d?1:0)-(taste.arrowleft||taste.a?1:0),tz=(taste.arrowdown||taste.s?1:0)-(taste.arrowup||taste.w?1:0);if(tx||tz)zielP=null;
 const z=finger?W.boden(finger.x,finger.y):zielP,sp=148*(1+tempo*.95);
 if(tx||tz){const l=hyp(tx,tz);vx=tx/l*sp;vz=tz/l*sp}else if(z){const dx=z[0]-hx.x,dz=z[1]-hx.z,d=hyp(dx,dz);if(d>5){const q=sp*Math.max(tempo>.3?.55:0,Math.min(1,(d-3)/30));vx=dx/d*q;vz=dz/d*q}else if(!finger)zielP=null}
 ruhe=tx||tz||finger||zielP?0:ruhe+dt;
 tempo=Math.max(0,tempo-dt/2.3);R.tempo=tempo;const k=1-Math.exp(-dt*6);hx.vx+=(vx-hx.vx)*k;hx.vz+=(vz-hx.vz)*k;hx.x+=hx.vx*dt;hx.z+=hx.vz*dt;W.schieb()}

// ---------- Bauen: ein Tipp auf das goldene Stück ----------
let bauT=0;function baue(){if(bauT>0)return;const q=K.baue(s);if(!q){ton('ruelps',.2,1.3);const g=$('geld');g.classList.remove('pop');void g.offsetWidth;g.classList.add('pop');return}
 // Münzen fliegen vom Zähler ans Haus, dann setzt sich das Stück
 bauT=2.2;W.hausGeist(null);R.schau=[-2,q.k==='dach'||q.k==='kamin'?-10:6];const o=W.HORT[q.k],n=Math.min(16,8+s.haus*2);for(let i=0;i<n;i++)spaeter(()=>{W.flieg('muenze',[hx.x,hx.h,hx.z],[o[0]-10+Z()*20,o[1]-6+Z()*12,o[2]+14],{f:H.muenze,l:.4,h:40,s0:.9,s1:.7});ton('muenze',.3,.9+i*.05)},i*.04);
 spaeter(()=>{W.hausTeil(q.k,1);W.belebe(-2,-20,90+s.haus*14,1,s);hx.jubel=1;ton('kauf',.6);if(q.k!=='dach'&&q.k!=='kamin')ton('plopp',.6);W.puff(o[0],o[1],o[2]+14,34,{k:1,f:[0xffe27a,0xff8fc4,0x8fdcff],s:12,h:100,v:80,l:1.2});[523,659,784,1047].forEach((f,i)=>klang(f,.1+i*.09,.15,.5,'triangle'))},.65);
 spaeter(()=>{R.schau=null;geist();store()},2)}
const geist=()=>{const z=K.ziel(s);W.hausGeist(z&&z.k)};

// ---------- Ereignisse aus Regeln und Bild ----------
const caw=(v=.16)=>{[0,.17].forEach(q=>klang(760,q,v,.13,'sawtooth',380))},SKALA=i=>LEITER[i%7]*Math.pow(2,Math.min(2,i/7|0))*.5;
const schwung=x=>{tempo=Math.min(1,tempo+x)};
function dazu(k,x,y,z){s.last.push(k);const n=s.last.length;zeigT=.3;klang(SKALA(n-1),0,.17,.26,'triangle');klang(SKALA(n-1)*2,.02,.05,.3);ton('raschel',.35,1+Math.min(n,24)*.03);
 if(k==='mohn')klang(420,.04,.07,.4,'triangle',190);else if(k==='pilz')klang(700,.03,.1,.22,'triangle',1700);W.puff(x,y+4,z,10,{k:7,f:[0x7ed04a,farbe(k)],s:7,h:60});W.puff(x,y+6,z,5,{k:1,f:0xffffff,s:7,h:50});
 if(n===10||n===20||n===30){const p=pr(hx.x,70,hx.z);zahl(p[0],p[1],['','Lang!','Riesig!','Wahnsinn!'][n/10],'g');[659,784,988].forEach((f,i)=>klang(f,i*.06,.12,.3,'triangle'))}}
function erlebe(E){for(const e of E){
 if(e.e==='kraut')dazu(e.k,e.x,e.y,e.z);
 else if(e.e==='ring'){ringN=ringT>0?ringN+1:1;ringT=4;schwung(.75);ton('wusch',.6,1+ringN*.06);[0,1,2].forEach(i=>klang(LEITER[Math.min(10,ringN+i*2)],i*.05,.15,.35,'triangle'));W.puff(e.x,17,e.z,26,{k:1,f:[0xffe27a,0xffffff],s:11,h:60,v:100,l:.8});if(ringN>1){const p=pr(e.x,50,e.z);zahl(p[0],p[1],ringN+' Ringe','g')}}
 else if(e.e==='knapp'){schwung(.38);ton('wusch',.45,1.4);klang(500,0,.07,.25,'sine',1100);W.puff(e.x,34,e.z,12,{k:7,f:[0x9be85a,0x6fc04a],s:9,h:40,v:50})}
 else if(e.e==='raub'){caw(.2);ton('ruelps',.4,1.5);W.puff(e.x,20,e.z,12,{k:7,f:[0x2a2432,0x4a4256],s:9,h:50});const p=pr(e.x,44,e.z);zahl(p[0],p[1],'−'+e.n);R.wackel=.15}
 else if(e.e==='kraehe'){caw(.1);ton('plopp',.7);ton('stampf',.35,1.5);schwung(.4);W.puff(e.x,20,e.z,22,{k:7,f:[0x2a2432,0x4a4256,0x6a5a8a],s:11,h:80,v:70});const L=[...e.b,...(s.last.length||e.b.length?['klee']:[])];if(e.b.length){const p=pr(e.x,50,e.z);zahl(p[0],p[1],'Hab dich!','g')}L.forEach((k,i)=>spaeter(()=>{if(!schuett)dazu(k,hx.x,hx.h,hx.z)},i*.07))}
 else if(e.e==='gast')W.gastNeu(e.g);
 else if(e.e==='hicks'){if(hyp(e.o.x-hx.x,e.o.z-hx.z)<130&&modus==='spiel'&&!schuett){klang(330,0,.08,.09,'square',820);const p=pr(e.o.x+10,50,e.o.z);zahl(p[0]+16,p[1],'Hicks!')}}
 else if(e.e==='huette'){ton('stampf',.7);[392,523,659,784].forEach((f,i)=>klang(f,.1+i*.1,.13,.5,'triangle'));store()}}}

// ---------- Der große Moment: der ganze Schweif prasselt in den Kessel ----------
function kesselZeit(dt){const z=[W.KE.x,34,W.KE.z];
 if(!schuett){if(s.last.length&&hyp(hx.x-z[0],hx.z-z[2])<40){schuett={L:[],n:s.last.length,t:0,i:0,um:0};s.koch={};R.schau=[W.KE.x+16,W.KE.z+6];R.schauW=165;ton('wusch',.6,.8)}else return}
 const q=schuett;q.t-=dt;
 while(s.last.length&&q.t<=0){q.t+=Math.max(.028,.085-q.i*.003);const o=W.kette[0],i=q.i++,k=s.last.shift();q.L.push(k);// der Schweif rückt nach, statt neu anzufangen
  if(W.kette.length>1){W.kette.push(W.kette.shift());o.n='';while(o.g.children.length)o.g.remove(o.g.children[0])}
  W.krautFlug(k,[o.x,o.y,o.z],z,{l:.3,h:52,s0:1,s1:.6,da:()=>{q.um++;W.ko.soll.set(KRAUT[k].f);W.ko.huepf=.3;ton('plumps'+(1+i%3),.5,.9+Math.min(i,30)*.035);klang(SKALA(i),0,.14,.2,'triangle');W.puff(z[0],35,z[2],5,{k:3,f:farbe(k),s:8+Math.min(8,i*.3),h:70,v:30});R.wackel=Math.min(.3,.03+i*.01)}})}
 if(!s.last.length&&q.um>=q.n){q.ruhe=(q.ruhe||0)+dt;if(!q.zisch){q.zisch=1;klang(120,0,.2,.42,'sawtooth',620);W.ko.huepf=.6}W.ko.c.lerp(new THREE.Color(0xffffff),Math.min(1,dt*7));if(q.ruhe>.42)knall(q)}}
function knall(q){const n=q.n,x=W.KE.x,z=W.KE.z,g=Math.min(1,n/26),{l,neu}=K.knall(s,q.L),F=[...new Set(q.L)].map(farbe);schuett=null;s.koch=null;R.schauW=0;
 lupe=n>=8?.25+g*.4:0;R.wackel=.25+g*.9;R.schau=n>=8?[-10,40]:null;R.schauW=n>=8?215+g*90:0;spaeter(()=>{R.schau=null;R.schauW=0},n>=8?.9+g*.5:.1);
 ton('stampf',1,.9-g*.35);ton('bruch',.4+g*.6,.7);klang(150-g*60,0,.35+g*.2,.6+g*.7,'sine',30);klang(90,0,.12+g*.14,.5+g*.6,'sawtooth',28);[392,523,659,784,1047,1319].slice(0,2+Math.round(g*4)).forEach((f,i)=>klang(f,.12+i*.07,.14,.6,'triangle'));
 W.puff(x,44,z,Math.round(16+g*50),{k:2,f:[...F,0xffffff],s:18+g*20,h:110+g*120,v:60+g*130,g:12,l:1.2+g*.7});W.puff(x,46,z,Math.round(14+g*70),{k:1,f:[...F,0xffe27a,0xffffff],s:10+g*8,h:130+g*170,v:90+g*190,l:1.1+g*.6});for(let i=0;i<4+g*8;i++)W.puff(x,30+i*16,z,3,{k:8,f:F,s:18,h:60,v:20,l:.6});
 W.ko.huepf=1;W.ko.soll.set('#5a7a8a');hx.jubel=.5+g*.6;tempo=Math.min(1,.3+g);W.belebe(x,z,70+n*6,1,s);
 const p=pr(x,95,z);zahl(p[0],p[1],'+'+z1(l),'g');if(neu)ruf('kessel',n+' Kräuter','Dein längster Schweif');else if(n>=10)ruf(null,['Wumm!','Rumms!','Kawumm!'][Math.min(2,n/10-1|0)]);
 // Münzen regnen herunter und fliegen der Hexe zu
 const m=Math.min(26,4+n);let da=0;for(let i=0;i<m;i++){const w=Math.round(l*(i+1)/m)-Math.round(l*i/m),a=i*2.4,r=24+Math.random()*(30+g*70),X=x+Math.cos(a)*r,Y=z+16+Math.sin(a)*r*.7;W.flieg('muenze',[x,40,z],[X,3,Y],{f:H.muenze,l:.55+g*.3,h:70+g*90,s0:.8,s1:1.1,warte:i*.012,da(){ton('muenze',.16,.8+Z()*.4);W.flieg('muenze',[X,3,Y],()=>[hx.x,hx.h+4,hx.z],{f:H.muenze,l:.4,h:30,s0:1.1,s1:.5,warte:.3+i*.03,da(){s.geld+=w;ton('muenze',.38,1+Math.min(18,++da)*.045);const e=$('geld');e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')}})}})}
 // Je länger der Schweif, desto mehr Tränke fliegen heraus: zu den Wartenden und in die fahlen Ecken der Welt
 let f=Math.max(1,Math.round(n/3));for(const w of s.gaeste.filter(w=>w.da).slice(0,f)){f--;s.gaeste.splice(s.gaeste.indexOf(w),1);const o=W.gastOrt(w.id);W.trankFlug(w.k,[x,44,z],[o[0],22,o[2]+6],{l:.6,h:80,s0:.9,s1:.9,warte:.1*f,da(){s.geholfen++;W.trinkt(w.id,s);ton('korken',.5,1.4)}})}
 for(let i=0;i<Math.min(9,f);i++){let X=0,Y=0,b=2;for(let v=0;v<12;v++){const a=Z()*6.28,r=110+Z()*190,u=Math.cos(a)*r,w=Math.sin(a)*r,c=W.lebt(u,w)+r/900;if(c<b){b=c;X=u;Y=w}}const k=q.L[i*3%n];W.trankFlug(k,[x,44,z],[X,4,Y],{l:.9+hyp(X-x,Y-z)/420,h:170,s0:1.3,s1:1.5,warte:i*.07,da(){W.belebe(X,Y,88,.9,s);W.puff(X,8,Y,26,{k:1,f:[farbe(k),0xffffff,0xffe27a],s:13,h:80,v:90});ton('korken',.35,.8+Z()*.4);klang(LEITER[3+i%7],0,.1,.4,'triangle')}})}
 if(s.knalle===1)W.ringeAn();kraeheT=3;store()}

// ---------- Was als Nächstes dran ist ----------
// Kurzer Schweif: das nächste Kraut. Langer Schweif: der Kessel
function hin(){if(s.last.length>=(s.knalle?12:6))return[W.KE.x,W.KE.z,52,'kessel'];let b=null,bd=1e9;for(const q of W.plaetze){if(!s.offen[q.k]||q.t>0||q.da<.9)continue;const d=hyp(q.x-hx.x,q.z-hx.z);if(d<bd){bd=d;b=q}}return b&&[b.x,b.z,22,'kr'+b.k]}

// ---------- Stube ----------
function auf(h){if(blatt)blatt.remove();blatt=el('div','bl klar',`<div>${h}</div>`);blatt.addEventListener('click',e=>{if(e.target.closest('.zu_')){ton('plopp',.3,.8);moebelZu()}});document.body.append(blatt);return blatt}
const X=`<button class="rk zu_" aria-label="Schließen">${KREUZ}</button>`;
function stubeAuf(){ton('plopp',.5);modus='stube';finger=zielP=null;hx.vx=hx.vz=0;ST.stelle(s);welt0();masse();$('ziel').hidden=true}
function stubeZu(){moebelZu();modus='spiel';welt0();masse()}
function moebelAuf(k){ton('plopp',.4);const male=()=>[0,1,2].map(v=>{const p=K.moebelPreis(s,k,v),an=s.stube[k]===v;return`<button data-v="${v}" class="${an?'an':''}">${ic('mo'+k+v,84)}<b>${STUBE[k].v[v]}</b><span class="pr${s.geld>=p&&!an?' ja':''}">${an?'Steht':p?MU+z1(p):'Hinstellen'}</span></button>`}).join('');
 const b=auf(X+`<h2>${STUBE[k].n}</h2><div class="dr">${male()}</div>`);welt0();b.querySelector('.dr').addEventListener('click',e=>{const q=e.target.closest('button');if(!q)return;const v=+q.dataset.v;if(s.stube[k]===v)return;
  if(K.moebel(s,k,v)){ton('kauf',.6);ton('stampf',.4);ST.stelle(s);ST.jubel();[523,659,784,1047].forEach((f,i)=>klang(f,i*.08,.14,.4,'triangle'));store();moebelZu()}
  else{ton('ruelps',.2,1.3);ST.vorschau(k,v,s);spaeter(()=>{if(modus==='stube')ST.stelle(s)},1.6)}})}
function moebelZu(){if(blatt){blatt.remove();blatt=null}if(modus==='stube')ST.stelle(s);welt0()}

// ---------- Schilder über dem Bild ----------
const schilder=new Map();function welt0(){for(const e of schilder.values())e.remove();schilder.clear()}
function schild(id,kl,h,x,y,f){let e=schilder.get(id);if(!e){e=el(f?'button':'div',kl);e.id_=id;schilder.set(id,e);if(f){let d=null;e.addEventListener('pointerdown',q=>{d=[q.clientX,q.clientY]});e.addEventListener('pointerup',q=>{const a=d;d=null;if(a&&hyp(q.clientX-a[0],q.clientY-a[1])<20)e.f()});e.addEventListener('click',q=>{if(!q.detail)e.f()})}$('welt').append(e)}if(e.kl!==kl){e.kl=kl;e.className=kl}if(e.h!==h){e.h=h;e.innerHTML=h}e.f=f;e.da=1;e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;return e}
const PFEIL='<svg viewBox="0 0 40 40"><path d="M8 7h24a4 4 0 013 6.6L23 33a4 4 0 01-6 0L5 13.6A4 4 0 018 7z" fill="#ffc93c" stroke="#281845" stroke-width="3" stroke-linejoin="round"/></svg>';
// Anzeiger am Bildrand für etwas, das nicht zu sehen ist
function rand(id,p,h,kl){const a=Math.atan2(p[1]-ch/2,p[0]-cw/2),w=Math.min(Math.abs((cw/2-44)/Math.cos(a)),Math.abs((ch/2-(Math.sin(a)<0?150:50))/Math.sin(a)));schild(id,kl,`<span class="in">${h}</span>`,cw/2+Math.cos(a)*w,ch/2+Math.sin(a)*w).style.setProperty('--w',a*180/Math.PI+135+'deg')}
function schilderZ(){for(const e of schilder.values())e.da=0;
 if(modus==='stube'){let offenN=0;if(!blatt)for(const k in STUBE){const p=ST.ort(k);if(s.stube[k]==null){if(offenN++>1)continue;const ja=s.geld>=STUBE[k].k;schild('m'+k,'sl'+(ja?' ja':''),`<span class="in">${MU}${z1(STUBE[k].k)}</span>`,p[0],p[1],()=>moebelAuf(k)).setAttribute('aria-label',STUBE[k].n)}else schild('m'+k,'sl hat','<span class="in"></span>',p[0],p[1],()=>moebelAuf(k)).setAttribute('aria-label',STUBE[k].n)}}
 else if(modus==='spiel'&&!R.schau){
  // Über der Hexe: wie lang der Schweif ist
  if(s.last.length>1&&!schuett){const n=s.last.length,p=pr(hx.x,hx.h+44,hx.z),e=schild('zahl','sz'+(n>=20?' g3':n>=10?' g2':''),`<span class="in">${n}</span>`,p[0],p[1]);e.firstChild.style.scale=1+Math.max(0,zeigT)*1.6}
  if(W.kr.m==='an'||W.kr.m==='flucht'){const p=pr(W.kr.x,W.kr.h,W.kr.z);if(p[0]<10||p[0]>cw-10||p[1]<70||p[1]>ch-10)rand('krd',p,ic('rabe',42),'pf kr')}
  // Das nächste Stück am Haus
  const z=K.ziel(s);if(z&&s.knalle){const o=W.HORT[z.k],p=pr(o[0],o[1],o[2]+14),ja=s.geld>=z.p;schild('bau','bp'+(ja?' ja':''),`<span class="in">${ja?HAND:''}<b>${MU}${z.p}</b></span>`,p[0],p[1],baue).setAttribute('aria-label',z.n)}
  if(W.HT0.tuer.visible){const p=pr(-2,14,-8),k=Object.keys(STUBE).find(k=>s.stube[k]==null),ja=k&&s.geld>=STUBE[k].k;if(k||!z)schild('stube','bp tu'+(ja?' ja':''),`<span class="in">${ic(k?'mo'+k+0:'htuer',52)}<b>${k?MU+STUBE[k].k:'Stube'}</b></span>`,p[0]-(z?26:0),p[1]+(z?52:22),stubeAuf).setAttribute('aria-label','Stube')}
  const q=(s.knalle<2||ruhe>3||s.last.length>7)&&hin();if(q){const p=pr(q[0],q[2],q[1]),im=p[0]>16&&p[0]<cw-16&&p[1]>90&&p[1]<ch-30;if(!im)rand('rand',p,ic(q[3],42),'pf voll');else if(q[3]==='kessel')schild('da','da',PFEIL,p[0],p[1]);
   // Ganz am Anfang zeigt eine Hand den Weg zum Klee
   else if(!s.knalle&&!finger&&!zielP&&ruhe>1&&!s.last.length){const a=pr(hx.x,hx.h,hx.z),t=(performance.now()/1700)%1,k=Math.min(1,t*1.5);schild('hand','hand zieh',HAND,a[0]+(p[0]-a[0])*k,a[1]+(p[1]-a[1])*k)}}}
 for(const[k,e]of schilder)if(!e.da){e.remove();schilder.delete(k)}
 // Das nächste Stück bleibt oben als Ziel stehen, auch wenn das Haus nicht im Bild ist
 const z=$('ziel'),h=K.ziel(s);z.hidden=modus!=='spiel'||!h||!s.knalle||!!R.schau;if(!z.hidden){const v=Math.min(1,s.geld/h.p);if(z.x!==h.k){z.x=h.k;z.innerHTML=`${ic('h'+h.k,46)}<u><i></i></u>`;z.setAttribute('aria-label',h.n)}z.className=v>=1?'ja':'';z.style.setProperty('--v',v.toFixed(3))}}

// ---------- Ablauf ----------
function masse(){cw=innerWidth;ch=innerHeight;W.groesse(cw,ch,Perf.dpr(2.5));ST.kamera(cw,ch,.06)}addEventListener('resize',masse);
let spT=5;
function schritt(dt){const E=[];if(modus==='spiel'){fliege(dt);K.tick(s,dt,Z,E);kesselZeit(dt);if(s.knalle>1&&!schuett&&s.last.length>5&&W.kr.m==='fort'&&(kraeheT-=dt)<=0){kraeheT=Math.max(5,13-s.last.length*.3)+Z()*4;W.kraeheLos();caw()}}bauT-=dt;ringT-=dt;zeigT-=dt;
 for(const q of later.slice()){q[1]-=dt;if(q[1]<=0){later.splice(later.indexOf(q),1);q[0]()}}
 R.zu=modus!=='spiel'||!!schuett;W.update(dt,s,E);erlebe(E)}
let vorher=0;function bild(t){requestAnimationFrame(bild);let dt=Math.min(.05,(t-vorher)/1e3||0);vorher=t;if(document.hidden||window.__halt)return;lauf(dt)}
function lauf(dt){if(lupe>0){lupe-=dt;dt*=.28}schritt(dt);if(modus==='stube'){ST.update(dt);ST.zeichne()}else W.zeichne();schilderZ();
 geldZ+=(s.geld-geldZ)*Math.min(1,dt*9);if(Math.abs(s.geld-geldZ)<1)geldZ=s.geld;const g=z1(Math.round(geldZ)),e=$('geld').lastChild;if(e.textContent!==g)e.textContent=g;spT-=dt;if(spT<=0){spT=5;store()}}
function zurueck(){if(modus==='stube'){if(blatt)moebelZu();else stubeZu();return}store();if(parent!==window)parent.postMessage('spielkiste:home','*');else location.href='../index.html'}
$('back').onclick=zurueck;if(window.Zurueck)Zurueck.an({tiefe:()=>modus==='stube'||blatt?2:1,schritt:zurueck});Sound.button($('snd'));
addEventListener('pagehide',store);document.addEventListener('visibilitychange',()=>{if(document.hidden)store();vorher=performance.now()});
document.addEventListener('contextmenu',e=>e.preventDefault());

$('ziel').onclick=()=>{if(modus==='spiel')baue()};
(async()=>{const frisch=!s.knalle;if(!frisch)W.ringeAn();s.gaeste=[];for(let i=0;i<s.haus;i++)W.hausTeil(K.HAUS[i].k);s.huetten.forEach((k,i)=>W.huette(i,k));for(const q of s.land)W.stempel(...q);geist();
 masse();await W.symbole(BILDER());document.documentElement.style.setProperty('--blatt',`url(${W.symbol.url})`);masse();
 if(frisch){s.gaeste.push({id:s.gid++,k:'klee',art:'bauer',p:0,da:1});W.gastNeu(s.gaeste[0],1)}
 const st=$('start');st.hidden=false;st.innerHTML=`<h1>Kräuterhexe</h1><button class="los">${frisch?'Los geht’s':'Weiterspielen'}</button>`;
 st.querySelector('button').onclick=()=>{ton('plopp',.5);st.style.opacity=0;setTimeout(()=>st.remove(),400);modus='spiel'};
 requestAnimationFrame(bild);requestAnimationFrame(()=>setTimeout(()=>{$('lade').classList.add('weg');setTimeout(()=>$('lade').remove(),600)},60));
 window.__hexe={get s(){return s},get modus(){return modus},hx,W,K,ST,R,lauf,stubeAuf,hin,baue,tempo(){return tempo},ziel(q){zielP=q}}})();
})();
