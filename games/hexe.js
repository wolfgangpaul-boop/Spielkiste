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
if(!s||s.v!==3)s=K.neu();else s=Object.assign(K.neu(),s);s.koch=null;
if(probe){s.haus=3;s.geholfen=9;s.geld=700;s.offen={klee:1,mohn:1,pilz:1};s.huetten=['klee','mohn','klee'];s.land=[[0,40,170],[100,128,100],[-142,84,100],[74,196,90],[0,-60,120]]}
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
let modus='start',blatt=null,kette=0,ketteT=0,cw=0,ch=0,ruhe=0,geldZ=s.geld;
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
 const z=finger?W.boden(finger.x,finger.y):zielP,sp=128;
 if(tx||tz){const l=hyp(tx,tz);vx=tx/l*sp;vz=tz/l*sp}else if(z){const dx=z[0]-hx.x,dz=z[1]-hx.z,d=hyp(dx,dz);if(d>5){const q=sp*Math.min(1,(d-3)/30);vx=dx/d*q;vz=dz/d*q}else if(!finger)zielP=null}
 ruhe=tx||tz||finger||zielP?0:ruhe+dt;
 const k=1-Math.exp(-dt*7);hx.vx+=(vx-hx.vx)*k;hx.vz+=(vz-hx.vz)*k;hx.x+=hx.vx*dt;hx.z+=hx.vz*dt;W.schieb()}

// ---------- Bauen: ein Tipp auf das goldene Stück ----------
let bauT=0;function baue(){if(bauT>0)return;const q=K.baue(s);if(!q){ton('ruelps',.2,1.3);const g=$('geld');g.classList.remove('pop');void g.offsetWidth;g.classList.add('pop');return}
 // Münzen fliegen vom Zähler ans Haus, dann setzt sich das Stück
 bauT=2.2;W.hausGeist(null);R.schau=[-2,q.k==='dach'||q.k==='kamin'?-10:6];const o=W.HORT[q.k],n=Math.min(16,8+s.haus*2);for(let i=0;i<n;i++)spaeter(()=>{W.flieg('muenze',[hx.x,hx.h,hx.z],[o[0]-10+Z()*20,o[1]-6+Z()*12,o[2]+14],{f:H.muenze,l:.4,h:40,s0:.9,s1:.7});ton('muenze',.3,.9+i*.05)},i*.04);
 spaeter(()=>{W.hausTeil(q.k,1);W.belebe(-2,-20,90+s.haus*14,1,s);hx.jubel=1;ton('kauf',.6);if(q.k!=='dach'&&q.k!=='kamin')ton('plopp',.6);W.puff(o[0],o[1],o[2]+14,34,{k:1,f:[0xffe27a,0xff8fc4,0x8fdcff],s:12,h:100,v:80,l:1.2});[523,659,784,1047].forEach((f,i)=>klang(f,.1+i*.09,.15,.5,'triangle'))},.65);
 spaeter(()=>{R.schau=null;geist();store()},2)}
const geist=()=>{const z=K.ziel(s);W.hausGeist(z&&z.k)};

// ---------- Ereignisse aus Regeln und Bild ----------
const blinkt={};function erlebe(E){for(const e of E){
 if(e.e==='kraut'){kette=ketteT>0?kette+1:1;ketteT=1.8;const k=e.k,f=LEITER[Math.min(10,kette-1)],d=hyp(e.x-W.KE.x,e.z-W.KE.z),z=[W.KE.x,34,W.KE.z];klang(f,0,.18,.24,'triangle');klang(f*2,.02,.05,.3);ton('raschel',.35,1+kette*.05);
   // Jede Sorte hat ihre Stimme: Klee kichert, Mohn gähnt, Hüpflinge quieken
   if(k==='klee')[0,1,2].forEach(i=>klang(900+Z()*200+i*120,.05+i*.065,.05,.07,'triangle',1300+i*150));else if(k==='mohn')klang(420,.04,.1,.5,'triangle',190);else klang(700,.03,.11,.22,'triangle',1700);
   W.puff(e.x,e.y+4,e.z,10,{k:7,f:[0x7ed04a,farbe(k)],s:7,h:60});W.puff(e.x,e.y+6,e.z,5,{k:1,f:0xffffff,s:7,h:50});
   W.krautFlug(k,[e.x,e.y,e.z],z,{l:.38+Math.min(.5,d/500),h:50+d*.12,s0:1.25,s1:.6,da(){s.topf[k]=K.hat(s.topf,k)+1;blinkt[k]=.35;const n=(s.topf[k]-1)%K.JE;ton('plumps'+(1+n),.55,1.1+n*.12);klang([523,659,784][n],0,.14,.22,'sine',[560,700,840][n]);W.ko.huepf=.3;if(!s.koch)W.ko.soll.set(KRAUT[k].f);W.puff(z[0],35,z[2],8,{k:3,f:farbe(k),s:9,h:70,v:30})}})}
 else if(e.e==='koch'){W.ko.soll.set(KRAUT[e.k].f);W.ko.c.set(KRAUT[e.k].f);ton('ruehr',.45,1.2);klang(200,0,.12,.5,'sine',760);W.puff(W.KE.x,36,W.KE.z,14,{k:3,f:farbe(e.k),s:11,h:90,v:40})}
 else if(e.e==='trank'){ton('korken',.7);W.ko.huepf=.4;W.puff(W.KE.x,38,W.KE.z,26,{k:2,f:[farbe(e.k),0xffffff],s:18,h:90,v:50,g:8,l:1});const wer=s.gaeste.find(g=>g.k===e.k&&g.da);if(!wer)W.trankFlug(e.k,[W.KE.x,40,W.KE.z],[W.TH.x,24,W.TH.z+4],{l:.5,h:50,s0:.8,s1:.52,da:()=>{W.regal(s);klang(1100,0,.07,.14,'triangle')}})}
 else if(e.e==='gast'){W.gastNeu(e.g)}
 else if(e.e==='hicks'){if(hyp(e.o.x-hx.x,e.o.z-hx.z)<260){klang(330,0,.13,.09,'square',820);const p=pr(e.o.x+10,50,e.o.z);if(modus==='spiel')zahl(p[0]+16,p[1],'Hicks!')}}
 else if(e.e==='trinkt'){const g=e.g,o=W.gastOrt(g.id),v=K.hat(s.regal,g.k)?[W.TH.x,24,W.TH.z+4]:[W.KE.x,40,W.KE.z];W.regal(s);
   W.trankFlug(g.k,v,()=>[o[0],22,o[2]+6],{l:.5,h:48,s0:.8,s1:.9,da(){W.trinkt(g.id,s);ton('korken',.5,1.4);[659,784,988,1319].forEach((f,i)=>klang(f,.05+i*.07,.13,.35,'triangle'));
     // Münzen springen heraus und der Hexe in die Tasche
     const n=Math.min(12,5+Math.round(e.l/12));let da=0;for(let i=0;i<n;i++){const m=Math.round(e.l*(i+1)/n)-Math.round(e.l*i/n),a=i/n*6.28,x=o[0]+Math.cos(a)*(14+Z()*12),q=o[2]+8+Math.sin(a)*(8+Z()*8);W.flieg('muenze',[o[0],22,o[2]],[x,3,q],{f:H.muenze,l:.42,h:46,s0:.7,s1:1,da(){ton('muenze',.18,.8+Z()*.3);W.flieg('muenze',[x,3,q],()=>[hx.x,hx.h+4,hx.z],{f:H.muenze,l:.38,h:30,s0:1,s1:.5,warte:.35+i*.045,da(){s.geld+=m;ton('muenze',.4,1+ ++da*.05);const g=$('geld');g.classList.remove('pop');void g.offsetWidth;g.classList.add('pop')}})}})}
     const p=pr(o[0],48,o[2]);zahl(p[0],p[1],'+'+e.l,'g')}})}
 else if(e.e==='huette'){ton('stampf',.7);ton('neu',.6);[392,523,659,784].forEach((f,i)=>klang(f,.1+i*.1,.13,.5,'triangle'));store()}}}

// ---------- Was als Nächstes dran ist ----------
// Das nächste Kraut, das einem Gast noch fehlt
function kraut(){for(const g of s.gaeste){if(!g.da)continue;const k=g.k;if(K.hat(s.regal,k)>0||s.koch&&s.koch.k===k||K.hat(s.topf,k)>=K.JE)continue;let b=null,bd=1e9;for(const q of W.plaetze){if(q.k!==k||q.t>0||q.da<.9)continue;const d=hyp(q.x-hx.x,q.z-hx.z);if(d<bd){bd=d;b=q}}if(b)return[b.x,b.z,22,'kr'+k]}return null}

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
function schilderZ(){for(const e of schilder.values())e.da=0;
 if(modus==='stube'){let offenN=0;if(!blatt)for(const k in STUBE){const p=ST.ort(k);if(s.stube[k]==null){if(offenN++>1)continue;const ja=s.geld>=STUBE[k].k;schild('m'+k,'sl'+(ja?' ja':''),`<span class="in">${MU}${z1(STUBE[k].k)}</span>`,p[0],p[1],()=>moebelAuf(k)).setAttribute('aria-label',STUBE[k].n)}else schild('m'+k,'sl hat','<span class="in"></span>',p[0],p[1],()=>moebelAuf(k)).setAttribute('aria-label',STUBE[k].n)}}
 else if(modus==='spiel'&&!R.schau){
  // Über dem Kessel: drei leere Plätze je Sorte, die gerade jemand braucht
  const L=Object.keys(KRAUT).filter(k=>s.offen[k]&&(s.gaeste.some(g=>g.k===k&&g.da)||K.hat(s.topf,k)>0)),p=pr(W.KE.x,58,W.KE.z);if(L.length||s.koch)schild('topf','tp',`<span class="in">${L.map(k=>{const n=Math.min(K.JE,s.koch&&s.koch.k===k?K.JE:K.hat(s.topf,k));return`<span class="rh${blinkt[k]>0?' an':''}">${[0,1,2].map(i=>`<span class="${i<n?'':'leer'}">${kr(k,34)}</span>`).join('')}</span>`}).join('')}</span>`,Math.max(66,Math.min(cw-66,p[0]-14)),p[1]);
  // Über dem Gast: was ihm hilft
  for(const g of s.gaeste){const o=W.gaeste.get(g.id);if(!o||!g.da)continue;const p=pr(o.x,(o.D.h+18)*o.gr+(g.k==='klee'?10:4),o.z);schild('g'+g.id,'wu',`<span class="in">${kr(g.k,44)}</span>`,p[0],p[1])}
  // Das nächste Stück am Haus
  const z=K.ziel(s);if(z&&s.geholfen){const o=W.HORT[z.k],p=pr(o[0],o[1],o[2]+14),ja=s.geld>=z.p;schild('bau','bp'+(ja?' ja':''),`<span class="in">${ja?HAND:''}<b>${MU}${z.p}</b></span>`,p[0],p[1],baue).setAttribute('aria-label',z.n)}
  if(W.HT0.tuer.visible){const p=pr(-2,14,-8),k=Object.keys(STUBE).find(k=>s.stube[k]==null),ja=k&&s.geld>=STUBE[k].k;if(k||!z)schild('stube','bp tu'+(ja?' ja':''),`<span class="in">${ic(k?'mo'+k+0:'htuer',52)}<b>${k?MU+STUBE[k].k:'Stube'}</b></span>`,p[0]-(z?26:0),p[1]+(z?52:22),stubeAuf).setAttribute('aria-label','Stube')}
  const q=(s.geholfen<4||ruhe>3)&&kraut();if(q){const p=pr(q[0],q[2],q[1]),im=p[0]>16&&p[0]<cw-16&&p[1]>90&&p[1]<ch-30;if(!im){const a=Math.atan2(p[1]-ch/2,p[0]-cw/2),w=Math.min(Math.abs((cw/2-44)/Math.cos(a)),Math.abs((ch/2-(Math.sin(a)<0?150:50))/Math.sin(a)));schild('rand','pf voll',`<span class="in">${ic(q[3],42)}</span>`,cw/2+Math.cos(a)*w,ch/2+Math.sin(a)*w,()=>{zielP=[q[0],q[1]]}).style.setProperty('--w',a*180/Math.PI+135+'deg')}
   // Ganz am Anfang zeigt eine Hand den Weg zum Klee
   else if(!s.geholfen&&!finger&&!zielP&&ruhe>1&&!Object.keys(s.topf).length){const a=pr(hx.x,hx.h,hx.z),t=(performance.now()/1700)%1,k=Math.min(1,t*1.5);schild('hand','hand zieh',HAND,a[0]+(p[0]-a[0])*k,a[1]+(p[1]-a[1])*k)}}}
 for(const[k,e]of schilder)if(!e.da){e.remove();schilder.delete(k)}
 // Das nächste Stück bleibt oben als Ziel stehen, auch wenn das Haus nicht im Bild ist
 const z=$('ziel'),h=K.ziel(s);z.hidden=modus!=='spiel'||!h||!s.geholfen||!!R.schau;if(!z.hidden){const v=Math.min(1,s.geld/h.p);if(z.x!==h.k){z.x=h.k;z.innerHTML=`${ic('h'+h.k,46)}<u><i></i></u>`;z.setAttribute('aria-label',h.n)}z.className=v>=1?'ja':'';z.style.setProperty('--v',v.toFixed(3))}}

// ---------- Ablauf ----------
function masse(){cw=innerWidth;ch=innerHeight;W.groesse(cw,ch,Perf.dpr(2.5));ST.kamera(cw,ch,.06)}addEventListener('resize',masse);
let spT=5;
function schritt(dt){const E=[];if(modus==='spiel'){fliege(dt);K.tick(s,dt,Z,E)}ketteT-=dt;bauT-=dt;if(ketteT<=0)kette=0;for(const k in blinkt)blinkt[k]-=dt;
 for(const q of later.slice()){q[1]-=dt;if(q[1]<=0){later.splice(later.indexOf(q),1);q[0]()}}
 R.zu=modus!=='spiel';W.update(dt,s,E);erlebe(E)}
let vorher=0;function bild(t){requestAnimationFrame(bild);let dt=Math.min(.05,(t-vorher)/1e3||0);vorher=t;if(document.hidden||window.__halt)return;lauf(dt)}
function lauf(dt){schritt(dt);if(modus==='stube'){ST.update(dt);ST.zeichne()}else W.zeichne();schilderZ();
 geldZ+=(s.geld-geldZ)*Math.min(1,dt*9);if(Math.abs(s.geld-geldZ)<1)geldZ=s.geld;const g=z1(Math.round(geldZ)),e=$('geld').lastChild;if(e.textContent!==g)e.textContent=g;spT-=dt;if(spT<=0){spT=5;store()}}
function zurueck(){if(modus==='stube'){if(blatt)moebelZu();else stubeZu();return}store();if(parent!==window)parent.postMessage('spielkiste:home','*');else location.href='../index.html'}
$('back').onclick=zurueck;if(window.Zurueck)Zurueck.an({tiefe:()=>modus==='stube'||blatt?2:1,schritt:zurueck});Sound.button($('snd'));
addEventListener('pagehide',store);document.addEventListener('visibilitychange',()=>{if(document.hidden)store();vorher=performance.now()});
document.addEventListener('contextmenu',e=>e.preventDefault());

$('ziel').onclick=()=>{if(modus==='spiel')baue()};
(async()=>{const frisch=!s.geholfen;s.gaeste=[];for(let i=0;i<s.haus;i++)W.hausTeil(K.HAUS[i].k);s.huetten.forEach((k,i)=>W.huette(i,k));for(const q of s.land)W.stempel(...q);geist();
 masse();await W.symbole(BILDER());document.documentElement.style.setProperty('--blatt',`url(${W.symbol.url})`);masse();
 if(frisch){s.gaeste.push({id:s.gid++,k:'klee',art:'bauer',p:0,da:1});W.gastNeu(s.gaeste[0],1)}W.regal(s);
 const st=$('start');st.hidden=false;st.innerHTML=`<h1>Kräuterhexe</h1><button class="los">${frisch?'Los geht’s':'Weiterspielen'}</button>`;
 st.querySelector('button').onclick=()=>{ton('plopp',.5);st.style.opacity=0;setTimeout(()=>st.remove(),400);modus='spiel'};
 requestAnimationFrame(bild);requestAnimationFrame(()=>setTimeout(()=>{$('lade').classList.add('weg');setTimeout(()=>$('lade').remove(),600)},60));
 window.__hexe={get s(){return s},get modus(){return modus},hx,W,K,ST,R,lauf,stubeAuf,kraut,baue,ziel(q){zielP=q}}})();
})();
