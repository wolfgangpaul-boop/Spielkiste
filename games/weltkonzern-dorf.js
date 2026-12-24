// Weltkonzern, der Anfang: Ablauf, Bedienung, Klänge. Regeln in weltkonzern-dorf-kern.js, Bild in weltkonzern-dorf-bild.js.
// Das Spiel erklärt sich ohne Text: Bilder mit Preis stehen genau dort, wo etwas entsteht.
(function(){
'use strict';
const TON={"pflueck":[[0.1,0.59],[0.77,0.59],[1.44,0.59]],"rein":[[2.11,0.55],[2.74,0.55],[3.37,0.55]],"plumps":[[4.0,0.6]],"stell":[[4.68,0.65],[5.41,0.65],[6.14,0.65]],"klirr":[[6.87,0.85]],"hebel":[[7.8,0.55]],"press":[[8.43,1.25],[9.76,1.25]],"kasse":[[11.09,0.75],[11.92,0.75],[12.75,0.75]],"muenze":[[13.58,0.55],[14.21,0.55],[14.84,0.55]],"plopp":[[15.47,0.55],[16.1,0.55]],"anschub":[[16.73,1.35],[18.16,1.35]],"hammer":[[19.59,1.0]],"platz":[[20.67,0.85]],"krach":[[21.6,1.55]],"horn":[[23.23,2.15]],"sieg":[[25.46,2.45],[27.99,2.45]],"land":[[30.52,3.85]],"nein":[[34.45,0.55]],"hieb":[[35.08,0.5]],"weg":[[35.66,0.85]],"tipp":[[36.59,0.35]]};
const K=DK,B=DB,$=id=>document.getElementById(id),KEY='spielkiste.weltkonzern',HALT=!!window.HALT;
let s=null,gab=false;try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.v===3&&!o.ende&&o.schritt>0){s=o;gab=true}}catch(e){}
const uhr=[],spaeter=(f,t)=>uhr.push([t,f]); // läuft mit der Spielzeit
let laeuft=false,pause=0,ruhig=0; // pause: Kamerafahrt, in der keine Schilder stehen; ruhig: Sekunden ohne Tipp
const store=()=>{if(!laeuft||s.ende)return;const o=JSON.parse(JSON.stringify(s,(k,v)=>k==='schl'||k==='rad'?undefined:v));for(const k in o.st){const q=o.st[k];q.schl=[];q.giess=0;q.tipp=0;q.rest=0;q.zug=0}o.markt.rad=null;o.markt.liste=[];try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}};

// ---------- Klänge: Datei von Limoburg, dazu Glocke, Einschenken und Schritte gerechnet ----------
let roh=null,tb=null;const letzt={};fetch('../art/limoburg/klang.mp3?v=1').then(r=>r.arrayBuffer()).then(a=>roh=a).catch(()=>{});
const knoten=()=>{const k=window.Sound&&Sound.knoten&&Sound.knoten();return k&&k.ctx.state==='running'?k:null};
function ton(n,v=1,rate=1){const k=knoten(),L=TON[n];if(!k||!L)return;if(roh){const a=roh;roh=null;k.ctx.decodeAudioData(a,b=>tb=b,()=>{})}if(!tb)return;const j=performance.now();if(j-(letzt[n]||0)<60)return;letzt[n]=j;const[a,d]=L[Math.random()*L.length|0],q=k.ctx.createBufferSource(),g=k.ctx.createGain();q.buffer=tb;q.playbackRate.value=rate;g.gain.value=v*.5;q.connect(g).connect(k.master);q.start(0,a,d+.04)}
function klang(f,t,v,d,typ='sine'){const k=knoten();if(!k)return;const o=k.ctx.createOscillator(),g=k.ctx.createGain(),z=k.ctx.currentTime+t;o.type=typ;o.frequency.value=f;g.gain.setValueAtTime(0,z);g.gain.linearRampToValueAtTime(v,z+.006);g.gain.exponentialRampToValueAtTime(.0001,z+d);o.connect(g).connect(k.master);o.start(z);o.stop(z+d)}
const laeute=()=>{B.laeute();for(let i=0;i<7;i++)for(const[m,v,d]of[[1,.09,1.300],[2.010,.05,.9],[2.990,.035,.5],[4.200,.02,.3]])klang(880*m,i*.34,v*(1-i*.1),d)};
let nb=null;function rausch(t,d,f0,f1,v,q=3){const k=knoten();if(!k)return;const c=k.ctx;if(!nb){nb=c.createBuffer(1,c.sampleRate,c.sampleRate);const a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),z=c.currentTime+t;n.buffer=nb;n.loop=true;f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(f0,z);f.frequency.exponentialRampToValueAtTime(f1,z+d);g.gain.setValueAtTime(0,z);g.gain.linearRampToValueAtTime(v,z+d*.2);g.gain.linearRampToValueAtTime(0,z+d);n.connect(f).connect(g).connect(k.master);n.start(z,Math.random()*.5);n.stop(z+d)}
const schritte=()=>{for(let i=0;i<14;i++)rausch(i*.11+Math.random()*.06,.05,500+Math.random()*500,300,.05*(.4+i/14),1.500)};
let reihe=0,reiheT=0;const LEITER=[523,587,659,784,880,1047,1175,1319];
const muenzTon=laut=>{const f=LEITER[Math.min(7,reihe)];klang(f*2,0,.07*laut,.35,'triangle');klang(f*3,.05,.045*laut,.4)};

// ---------- Bilder ----------
const N='stroke="#1b2a4e" stroke-linejoin="round" stroke-linecap="round"',S=(w,h,i)=>`<svg viewBox="0 0 ${w} ${h}">${i}</svg>`;
const GLAS=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M19 2l-5 13" fill="none" stroke="#e4503a" stroke-width="3.500" stroke-linecap="round"/><path d="M2 9h22l-3 27H5z" fill="#fff" ${N} stroke-width="2.400"/><path d="M4 16h18l-2 18H6z" fill="#ffd62e"/><circle cx="20" cy="10" r="6" fill="#ffe873" ${N} stroke-width="2"/></g>`;
const ZIT=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M3 15C3 7 10 2 18 2s14 4 16 9c3 1 4 2 4 4s-1 3-4 4c-2 5-8 9-16 9S3 23 3 15z" fill="#ffd62e" ${N} stroke-width="2.400"/><path d="M9 12c1-3 4-5 7-5" fill="none" stroke="#fff6bd" stroke-width="3" stroke-linecap="round"/></g>`;
const BLASE=(i,f='#fff')=>S(80,84,`<path d="M40 3c22 0 37 13 37 32S62 66 47 67L40 80l-7-13C18 66 3 54 3 35S18 3 40 3z" fill="${f}" ${N} stroke-width="3"/>${i}`);
const WUNSCH=BLASE(GLAS(26,14,1.120)),LEER=BLASE(ZIT(16,20,1.200)+'<path d="M20 18l40 34" stroke="#e4503a" stroke-width="6" stroke-linecap="round"/>');
const MUE=S(30,30,'<circle cx="15" cy="15" r="13" fill="#ffc928" stroke="#c98a10" stroke-width="2.500"/><circle cx="15" cy="15" r="8.500" fill="none" stroke="#e8a51a" stroke-width="2"/><path d="M8 11c1-3 4-5 7-5" fill="none" stroke="#fff2b0" stroke-width="2.500" stroke-linecap="round"/>');
const KOPF=(h,k)=>S(84,70,`<path d="M16 70c0-14 11-20 26-20s26 6 26 20z" fill="${h}" ${N} stroke-width="3"/><circle cx="42" cy="34" r="19" fill="#ffd3ac" ${N} stroke-width="3"/><circle cx="35" cy="35" r="2.600" fill="#2b2430"/><circle cx="49" cy="35" r="2.600" fill="#2b2430"/><path d="M36 42c3 4 9 4 12 0" fill="none" stroke="#a3473a" stroke-width="2.600" stroke-linecap="round"/><path d="M22 28c0-14 9-21 20-21s20 7 20 21z" fill="${k}" ${N} stroke-width="3"/><path d="M20 28h44" ${N} stroke-width="5"/>`);
const STAND=S(84,70,`<path d="M20 30v36M64 30v36" ${N} stroke-width="4"/><path d="M16 46h52v20H16z" fill="#ffcf26" ${N} stroke-width="3"/><path d="M29 46v20M42 46v20M55 46v20" stroke="#fff" stroke-width="5"/><path d="M12 32l7-15h46l7 15z" fill="#fff" ${N} stroke-width="3"/><path d="M12 32l7-15h9l-3 15zM37 32V17h10v15zM72 32l-7-15h-9l3 15z" fill="#e4503a"/><path d="M12 32a7.500 7 0 0015 0 7.500 7 0 0015 0 7.500 7 0 0015 0 7.500 7 0 0015 0" fill="#fff" ${N} stroke-width="3"/>${ZIT(30,1,.58)}`);
const RAD=S(84,70,`<circle cx="60" cy="50" r="14" fill="none" ${N} stroke-width="4"/><circle cx="22" cy="50" r="14" fill="none" ${N} stroke-width="4"/><path d="M22 50l13-20h18l7 20M35 30l9 20 9-20M22 50h22M53 30l-3-9h8" fill="none" stroke="#e4503a" stroke-width="4.500" stroke-linejoin="round" stroke-linecap="round"/><path d="M4 12h30v20H4z" fill="#cf935a" ${N} stroke-width="3"/>${ZIT(3,2,.42)}${ZIT(17,3,.42)}`);
const EIS=S(84,70,`${GLAS(8,14,1.400)}<rect x="17" y="40" width="10" height="10" rx="2" fill="#dff4ff" ${N} stroke-width="1.800" transform="rotate(12 22 45)"/><rect x="27" y="47" width="10" height="10" rx="2" fill="#dff4ff" ${N} stroke-width="1.800" transform="rotate(-14 32 52)"/><text x="62" y="50" font-size="27" font-weight="800" text-anchor="middle" fill="#e4503a" font-family="Spielschrift,serif">×2</text>`);
const DORF=S(84,70,`<path d="M4 34l15-14 15 14v26H4z" fill="#bfe0ef" ${N} stroke-width="3"/><path d="M2 35l17-16 17 16" fill="none" stroke="#e4503a" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><path d="M28 26h26v38H28z" fill="#fbdc8a" ${N} stroke-width="3"/><path d="M34 33h5v6h-5zM44 33h5v6h-5zM34 45h5v6h-5zM44 45h5v6h-5z" fill="#4d8f98"/><path d="M50 40l15-14 15 14v24H50z" fill="#f7b79c" ${N} stroke-width="3"/><path d="M48 41l17-16 17 16" fill="none" stroke="#4d8f98" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>`);
const KISTE=S(84,70,`<g>${ZIT(10,8,.8)}${ZIT(40,8,.8)}${ZIT(25,0,.8)}</g><path d="M8 30h68l-5 34H13z" fill="#cf935a" ${N} stroke-width="3"/><path d="M10 42h64" ${N} stroke-width="2.500"/>`);
const HAND=S(60,60,`<path d="M20 4c4 0 6 3 6 6v16l17 4c6 1 9 5 8 11l-3 12c-1 4-3 5-7 5H27c-3 0-5-1-7-4L8 38c-2-3-1-6 1-7 3-2 5 0 7 2V10c0-3 1-6 4-6z" fill="#fff" ${N} stroke-width="3.500"/>`);
const HILFE={schule:KOPF('#3f9fe0','#ffcf26'),bad:KOPF('#5bb85a','#ffcf26'),bahn:KOPF('#a86fd6','#ffcf26')};

// ---------- Schilder in der Welt ----------
const welt=$('welt'),da={};
function schild(id,klasse,html,pos,tun){let e=da[id];if(!e){e=da[id]=document.createElement(tun?'button':'div');e.innerHTML=`<div class="in">${html}</div>`;welt.append(e);if(tun)e.addEventListener('pointerdown',ev=>{ev.stopPropagation();ruhig=0;if(laeuft&&!pause)e.tun()})}e.tun=tun;if(e.k!==klasse){e.className=e.k=klasse}
 const m=tun?60:44;let[x,y]=B.schirm(...pos);x=Math.max(m,Math.min(innerWidth-m,x));y=Math.max(tun?200:150,Math.min(innerHeight-24,y));e.x=x;e.y=y;e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;e.da=1;return e}
const ORT=a=>{if(a.was==='hilfe'){const p=B.PLATZ[a.k];return[p.x-2.300,2.600,p.z+.6]}if(a.was==='stand'){const p=B.PLATZ[a.k];return[p.x+1.200,.3,p.z]}if(a.was==='eis'){const p=B.PLATZ[a.k];return[p.eis[0]-.3,1.200,p.eis[1]]}if(a.was==='rad')return[11.500,.2,4];return[9.500,0,22]};
const BILD=a=>a.was==='hilfe'?HILFE[a.k]:{stand:STAND,eis:EIS,rad:RAD,stadt:DORF}[a.was];
let warJa=null;
function schilder(dt){for(const k in da)da[k].da=0;
 if(laeuft&&!pause&&!s.ende){
  for(const k in s.st){const q=s.st[k],p=B.PLATZ[k];if(!q.offen)continue;
   if(q.zit<=0&&!unterwegs(k))schild('leer'+k,'wunsch rot',LEER,[p.x+.3,3.200,p.z]);
   else if(!q.hilfe&&q.schl.length&&q.schl[0].weg<=0&&q.giess<=0)schild('w'+k,'wunsch',WUNSCH,[p.x+1.700,1.950,p.z+.5])}
  const m=s.markt;if(m.da&&!m.fahrer){const z=K.wohin(s);const g=K.angebot(s);if(z&&!m.rad&&s.st[z].zit<14&&!(g&&g.was==='rad'&&s.geld>=g.preis)){const ja=s.geld>=K.zitPreis,e=schild('holen','kauf'+(ja?' ja':''),`<span class="b">${KISTE}</span><span class="p"><i></i><b>${K.zitPreis} €</b></span>`,[11.700,2.600,-3.200],()=>holen());e.style.setProperty('--v',Math.min(1,s.geld/K.zitPreis))}}
  const a=K.angebot(s);if(a){const ja=s.geld>=a.preis,id='a'+s.schritt,e=schild(id,'kauf'+(ja?' ja':''),`<span class="b">${BILD(a)}</span><span class="p"><i></i><b>${a.preis} €</b></span>`,ORT(a),()=>kaufe());const v=Math.min(1,s.geld/a.preis).toFixed(2);if(e.v!==v){e.v=v;e.style.setProperty('--v',v)}if(ja&&warJa!==id){warJa=id;ton('plopp',.8);klang(784,.05,.06,.3,'triangle');klang(1047,.15,.06,.4,'triangle')}}
  // Fingerzeig, wenn eine Weile nichts passiert: erst auf den Kauf, sonst auf den Wunsch
  ruhig+=dt;const z=welt.querySelector('.kauf.ja')||da.wschule||da.wbad||da.wbahn;if(z&&z.da&&ruhig>(s.glaeser<2?1.800:5)){let h=da.hand;if(!h){h=da.hand=document.createElement('div');h.id='hand';h.innerHTML=HAND;welt.append(h)}h.da=1;h.style.transform=`translate(${(z.x+4).toFixed(1)}px,${(z.y-(z.classList.contains('kauf')?46:34)).toFixed(1)}px)`}}
 for(const k in da)if(!da[k].da){da[k].remove();delete da[k]}}
const unterwegs=k=>s.markt.liste.includes(k)||s.markt.rad&&s.markt.rad.k===k&&s.markt.rad.hin;

// ---------- Handgriffe ----------
function holen(k){const r=K.hole(s,k,ev);if(r==='ja')ton('anschub',.7);else if(r==='arm')ton('nein',.5)}
const ANSICHT=[{x:1.500,z:-3.300,w:9.400,n:26,g:.12},{x:1.500,z:6,w:16.500,n:35,g:.2},{x:4,z:4,w:22,n:39,g:.24},{x:2.600,z:8.600,w:26,n:42,g:.24},{x:2,z:9,w:62,n:46,g:.26}];
const sicht=n=>n<1?0:n<3?1:n<5?2:n<10?3:4; // Schritt im Drehbuch -> Ansicht
function dazu(n,sofort){const z=(k,t=0)=>sofort?B.zeig(k,true):spaeter(()=>{B.zeig(k);ton('platz',.6)},t/1000); // was nach Schritt n zu sehen ist
 if(n===0){B.zeig('schule',true);B.zeig('stand_schule',true)}if(n===1){z('bad',900);z('haus0',2100)}if(n===2)z('stand_bad');if(n===3){z('markt',900);z('haus1',2100)}if(n===4)z('haus2',300);if(n===5){z('eis_schule');z('bahn',1500);z('haus3',2500)}if(n===6)z('stand_bahn');if(n===7)z('haus4',300);if(n===8){z('eis_bad');z('haus5',600);z('haus6',900)}if(n===9){z('eis_bahn');z('haus7',600)}if(n===10)for(let i=8;i<B.HAEUSER;i++)z('haus'+i,1200+i*170)}
function kaufe(){const a=K.angebot(s);if(!a)return;if(!K.kauf(s,ev))return ton('nein',.5);ton('hammer',.8);ton('sieg',.6);const n=s.schritt,v=sicht(n)!==sicht(n-1);dazu(n);
 if(a.k&&a.was!=='stand')B.hops(a.k);if(v){pause=a.was==='stadt'?99:a.was==='eis'?3.600:3;spaeter(()=>B.fahr(ANSICHT[sicht(n)],a.was==='stadt'?6:2.600),0.35);if(sicht(n)>1)ton('land',.5)}
 if(a.was==='stadt')spaeter(schluss,6.2);store()}
function tippe(k){const q=s.st[k];ruhig=0;if(s.markt.da&&q.zit<=0)return holen(k);const r=K.tipp(s,k,ev);if(r)B.hops(k);if(r==='merk')ton('tipp',.5)}
$('cv').addEventListener('pointerdown',e=>{if(!laeuft||pause||s.ende)return;let b=null,bd=1e9;for(const k in s.st){if(!s.st[k].offen)continue;const p=B.PLATZ[k];for(const x of[0,2.500]){const o=B.schirm(p.x+x,1.200,p.z),d=Math.hypot(o[0]-e.clientX,o[1]-e.clientY)-(s.st[k].hilfe?0:40);if(d<bd){bd=d;b=k}}}
 if(s.markt.da){const o=B.schirm(12,1.500,-7);if(Math.hypot(o[0]-e.clientX,o[1]-e.clientY)<Math.min(bd,90)){ruhig=0;if(!s.markt.fahrer)holen();return}}if(b)tippe(b)});

// ---------- Ereignisse ----------
function ev(k,a,b,c){
 if(k==='gast'){B.neuerGast(a,b)}
 else if(k==='giess'){rausch(0,K.GIESS,500,1500,s.st[a].hilfe?.07:.16);if(!s.st[a].hilfe)ton('klirr',.2)}
 else if(k==='verkauft'){B.verkauft(a,b,c);const p=B.PLATZ[a],hand=!s.st[a].hilfe;spaeter(()=>{klang(660,0,.03,.1);klang(880,.09,.03,.14)},1.15);const[x,y]=B.schirm(p.x+1.200,1.500,p.z+.4);muenze(x,y,c);zahl(x+14,y-20,'+'+c+' €');reihe=reiheT>0?reihe+1:0;reiheT=1.300;spaeter(()=>muenzTon(hand?1:.55),0.38)}
 else if(k==='zug'){B.zugKommt();ton('horn',.3)}
 else if(k==='kiste'){const p=B.PLATZ[a];for(let i=0;i<8;i++)B.puff(p.x-2.350,.6,p.z+1.350,.5,.8);ton('rein',.9);ton('stell',.6)}
 else if(k==='leer')ton('nein',.4)}
const fl=$('flug');
function zahl(x,y,t){if(fl.childElementCount>30)return;const e=document.createElement('b');e.textContent=t;fl.append(e);x=Math.min(innerWidth-e.offsetWidth-8,x);e.animate([{transform:`translate(${x}px,${y}px) scale(.5)`,opacity:0},{transform:`translate(${x}px,${y-22}px) scale(1.15)`,opacity:1,offset:.25},{transform:`translate(${x}px,${y-34}px)`,opacity:1,offset:.7},{transform:`translate(${x}px,${y-50}px)`,opacity:0}],{duration:900}).onfinish=()=>e.remove()}
function muenze(x,y,n){const z=geldE.getBoundingClientRect(),h=$('back').getBoundingClientRect(),X=z.left+13,Y=h.top+11;for(let i=0;i<Math.min(3,1+(n>5)+(n>10));i++){if(fl.childElementCount>40)return;const e=document.createElement('i');e.innerHTML=MUE;fl.append(e);const ax=x+(Math.random()-.5)*50;e.animate([{transform:`translate(${x}px,${y}px) scale(.4)`},{transform:`translate(${ax}px,${y-60}px) scale(1.15)`,offset:.35,easing:'cubic-bezier(.5,0,.9,.6)'},{transform:`translate(${X}px,${Y}px) scale(.9)`}],{duration:620+i*70,easing:'ease-out'}).onfinish=()=>{e.remove();const g=$('geld');g.classList.remove('leer','pop');void g.offsetWidth;g.classList.add('pop')}}}
let zeig=0;const geldE=$('geld');geldE.innerHTML=MUE+'<span></span>';
function kopf(){const d=s.geld-zeig;zeig=Math.abs(d)<1?s.geld:zeig+d*.25;const t=Math.floor(zeig).toLocaleString('de-DE')+' €';if(geldE.lastChild.textContent!==t)geldE.lastChild.textContent=t}

// ---------- Anfang und Schluss ----------
function schluss(){try{localStorage.removeItem(KEY)}catch(e){}const e=$('ende');e.innerHTML=`<h2>${s.glaeser} Gläser Limo</h2><div class="luft"></div><button class="kn">Nochmal</button>`;e.classList.add('an');$('kopf').style.opacity=0;e.querySelector('button').onclick=()=>location.reload()}
function los(){laeuft=true;$('start').hidden=true;$('kopf').style.opacity='';if(gab)geldE.classList.remove('leer');else{spaeter(laeute,0.5);spaeter(schritte,1.3)}}
function start(){$('kopf').style.opacity=0;const e=$('start');e.hidden=false;e.innerHTML=`<h1>Welt&shy;konzern</h1><div class="luft"></div><button class="kn" id="w">${gab?'Weiterspielen':'Losspielen'}</button>${gab?'<button class="kn" id="n" style="margin-top:12px;background:#fffaf0;color:#1b2a4e;text-shadow:none">Neues Spiel</button>':''}`;$('w').onclick=()=>{window.Sound&&Sound.start&&Sound.start();ton('tipp');los()};if(gab)$('n').onclick=()=>{try{localStorage.removeItem(KEY)}catch(e){}location.reload()}}
$('back').onclick=()=>{store();if(parent!==window)parent.postMessage('spielkiste:home','*');else location.href='../index.html'};if(window.Sound&&Sound.button)Sound.button($('snd'));

// ---------- Schleife ----------
let spar=0;
function takt(dt){for(let i=uhr.length-1;i>=0;i--)if((uhr[i][0]-=dt)<=0){const f=uhr[i][1];uhr.splice(i,1);f()}if(pause&&pause<90&&(pause=Math.max(0,pause-dt))===0)ruhig=0;reiheT-=dt;if(laeuft)for(let r=dt;r>1e-4;r-=.05)K.takt(s,Math.min(.05,r),ev);B.takt(s,dt);B.malen();schilder(dt);if(laeuft)kopf();if((spar+=dt)>4){spar=0;store()}}
if(!s)s=K.neu();for(let n=0;n<=s.schritt;n++)dazu(n,true);Object.assign(B.blick,ANSICHT[sicht(s.schritt)]);zeig=s.geld;B.groesse();addEventListener('resize',B.groesse);takt(.01);start();
window.TEST={takt,get s(){return s},K,B,kaufe,tippe,holen,get pause(){return pause}};
setTimeout(()=>{$('lade').classList.add('weg');setTimeout(()=>$('lade').remove(),600)},150);
if(!HALT){let l=0;const b=t=>{requestAnimationFrame(b);const dt=Math.min(.1,(t-l)/1000||.016);l=t;if(!document.hidden)takt(dt)};requestAnimationFrame(b)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)store()});
})();
