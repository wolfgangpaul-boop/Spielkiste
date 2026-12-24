// Weltkonzern, der Anfang: Ablauf, Bedienung, Klänge. Regeln in weltkonzern-dorf-kern.js, Bild in weltkonzern-dorf-bild.js.
// Das Spiel erklärt sich ohne Text: Bilder mit Preis stehen genau dort, wo etwas entsteht.
(function(){
'use strict';
const TON={"pflueck":[[0.1,0.59],[0.77,0.59],[1.44,0.59]],"rein":[[2.11,0.55],[2.74,0.55],[3.37,0.55]],"plumps":[[4.0,0.6]],"stell":[[4.68,0.65],[5.41,0.65],[6.14,0.65]],"klirr":[[6.87,0.85]],"hebel":[[7.8,0.55]],"press":[[8.43,1.25],[9.76,1.25]],"kasse":[[11.09,0.75],[11.92,0.75],[12.75,0.75]],"muenze":[[13.58,0.55],[14.21,0.55],[14.84,0.55]],"plopp":[[15.47,0.55],[16.1,0.55]],"anschub":[[16.73,1.35],[18.16,1.35]],"hammer":[[19.59,1.0]],"platz":[[20.67,0.85]],"krach":[[21.6,1.55]],"horn":[[23.23,2.15]],"sieg":[[25.46,2.45],[27.99,2.45]],"land":[[30.52,3.85]],"nein":[[34.45,0.55]],"hieb":[[35.08,0.5]],"weg":[[35.66,0.85]],"tipp":[[36.59,0.35]]};
const K=DK,B=DB,$=id=>document.getElementById(id),ALT='spielkiste.weltkonzern',HALT=!!window.HALT;
// Jedes Profil hat seinen eigenen Stand. #umland, #land, #nachbarn, #kontinent, #erde, #mond: Probestand ab dieser Stelle, wird nie gespeichert
let KEY=ALT;try{const p=JSON.parse(localStorage.getItem('spielkiste.profile'));if(p)KEY+='.'+p;if(KEY!==ALT){const o=localStorage.getItem(ALT);if(o){if(!localStorage.getItem(KEY))localStorage.setItem(KEY,o);localStorage.removeItem(ALT)}}}catch(e){}
const PROBE=location.hash==='#zwei'?5:['umland','land','nachbarn','kontinent','erde','mond'].indexOf(location.hash.slice(1));
let s=null,gab=false;if(PROBE<0)try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.v===3&&o.schritt>0){s=K.nach(o);gab=true}}catch(e){}
let fort=false,modus='dorf'; // dorf: Siedlung und Stadt, erde: alles ab der Stadtgrenze, besuch: von dort noch einmal in der Stadt vorbeischauen
let gemT=0;const melde=sofort=>{if(parent===window||PROBE>=0||!s||!sofort&&Date.now()-gemT<30000)return;gemT=Date.now();const n=Math.floor(s.erde?s.erde.life:s.glaeser*3);parent.postMessage({t:'spielkiste:save',game:'weltkonzern',save:{kreis:s.erde?s.erde.r.length:0,firma:s.erde?s.erde.firma:0,stars:s.erde?s.erde.stars:{}},score:n},'*')};
const uhr=[],spaeter=(f,t)=>uhr.push([t,f]); // läuft mit der Spielzeit
let laeuft=false,pause=0,ruhig=0; // pause: Kamerafahrt, in der keine Schilder stehen; ruhig: Sekunden ohne Tipp
const store=()=>{if(!laeuft||PROBE>=0||fort)return;if(s.erde)s.erde.zuletzt=Date.now();melde();const o=JSON.parse(JSON.stringify(s,(k,v)=>k==='schl'||k==='rad'?undefined:v));for(const k in o.st){const q=o.st[k];q.schl=[];q.giess=0;q.tipp=0;q.rest=0;q.zug=0}o.markt.rad=null;o.markt.liste=[];for(const w of o.wagen){if(w.k&&w.hin)o.fab.kisten=Math.min(K.RAMPE,o.fab.kisten+w.last);w.k=null}o.fest=null;try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}};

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
const N='stroke="#2a3550" stroke-linejoin="round" stroke-linecap="round"',S=(w,h,i)=>`<svg viewBox="0 0 ${w} ${h}">${i}</svg>`;
const GLAS=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M19 2l-5 13" fill="none" stroke="#b8452f" stroke-width="3.500" stroke-linecap="round"/><path d="M2 9h22l-3 27H5z" fill="#fff" ${N} stroke-width="2.400"/><path d="M4 16h18l-2 18H6z" fill="#ffd62e"/><circle cx="20" cy="10" r="6" fill="#ffe873" ${N} stroke-width="2"/></g>`;
const ZIT=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M3 15C3 7 10 2 18 2s14 4 16 9c3 1 4 2 4 4s-1 3-4 4c-2 5-8 9-16 9S3 23 3 15z" fill="#ffd62e" ${N} stroke-width="2.400"/><path d="M9 12c1-3 4-5 7-5" fill="none" stroke="#fff6bd" stroke-width="3" stroke-linecap="round"/></g>`;
const BLASE=(i,f='#fff')=>S(80,84,`<path d="M40 3c22 0 37 13 37 32S62 66 47 67L40 80l-7-13C18 66 3 54 3 35S18 3 40 3z" fill="${f}" ${N} stroke-width="2"/>${i}`);
const WUNSCH=BLASE(GLAS(26,14,1.120)),LEER=BLASE(ZIT(16,20,1.200)+'<path d="M20 18l40 34" stroke="#b8452f" stroke-width="6" stroke-linecap="round"/>');
const MUE=S(30,30,'<circle cx="15" cy="15" r="13" fill="#ffc928" stroke="#c98a10" stroke-width="2.500"/><circle cx="15" cy="15" r="8.500" fill="none" stroke="#e8a51a" stroke-width="2"/><path d="M8 11c1-3 4-5 7-5" fill="none" stroke="#fff2b0" stroke-width="2.500" stroke-linecap="round"/>');
const KOPF=(h,k)=>S(84,70,`<path d="M16 70c0-14 11-20 26-20s26 6 26 20z" fill="${h}" ${N} stroke-width="3"/><circle cx="42" cy="34" r="19" fill="#ffd3ac" ${N} stroke-width="3"/><circle cx="35" cy="35" r="2.600" fill="#2b2430"/><circle cx="49" cy="35" r="2.600" fill="#2b2430"/><path d="M36 42c3 4 9 4 12 0" fill="none" stroke="#a3473a" stroke-width="2.600" stroke-linecap="round"/><path d="M22 28c0-14 9-21 20-21s20 7 20 21z" fill="${k}" ${N} stroke-width="3"/><path d="M20 28h44" ${N} stroke-width="5"/>`);
const STAND=S(84,70,`<path d="M20 30v36M64 30v36" ${N} stroke-width="4"/><path d="M16 46h52v20H16z" fill="#edb52c" ${N} stroke-width="3"/><path d="M29 46v20M42 46v20M55 46v20" stroke="#fff" stroke-width="5"/><path d="M12 32l7-15h46l7 15z" fill="#fff" ${N} stroke-width="3"/><path d="M12 32l7-15h9l-3 15zM37 32V17h10v15zM72 32l-7-15h-9l3 15z" fill="#b8452f"/><path d="M12 32a7.500 7 0 0015 0 7.500 7 0 0015 0 7.500 7 0 0015 0 7.500 7 0 0015 0" fill="#fff" ${N} stroke-width="3"/>${ZIT(30,1,.58)}`);
const RAD=S(84,70,`<circle cx="60" cy="50" r="14" fill="none" ${N} stroke-width="4"/><circle cx="22" cy="50" r="14" fill="none" ${N} stroke-width="4"/><path d="M22 50l13-20h18l7 20M35 30l9 20 9-20M22 50h22M53 30l-3-9h8" fill="none" stroke="#b8452f" stroke-width="4.500" stroke-linejoin="round" stroke-linecap="round"/><path d="M4 12h30v20H4z" fill="#a8784a" ${N} stroke-width="3"/>${ZIT(3,2,.42)}${ZIT(17,3,.42)}`);
const EIS=S(84,70,`${GLAS(8,14,1.400)}<rect x="17" y="40" width="10" height="10" rx="2" fill="#dff4ff" ${N} stroke-width="1.800" transform="rotate(12 22 45)"/><rect x="27" y="47" width="10" height="10" rx="2" fill="#dff4ff" ${N} stroke-width="1.800" transform="rotate(-14 32 52)"/><text x="62" y="50" font-size="27" font-weight="800" text-anchor="middle" fill="#b8452f" font-family="Spielschrift,serif">×2</text>`);
const DORF=S(84,70,`<path d="M4 34l15-14 15 14v26H4z" fill="#bfe0ef" ${N} stroke-width="3"/><path d="M2 35l17-16 17 16" fill="none" stroke="#b8452f" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><path d="M28 26h26v38H28z" fill="#fbdc8a" ${N} stroke-width="3"/><path d="M34 33h5v6h-5zM44 33h5v6h-5zM34 45h5v6h-5zM44 45h5v6h-5z" fill="#4d8f98"/><path d="M50 40l15-14 15 14v24H50z" fill="#f7b79c" ${N} stroke-width="3"/><path d="M48 41l17-16 17 16" fill="none" stroke="#4d8f98" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>`);
const KISTE=S(84,70,`<g>${ZIT(10,8,.8)}${ZIT(40,8,.8)}${ZIT(25,0,.8)}</g><path d="M8 30h68l-5 34H13z" fill="#a8784a" ${N} stroke-width="3"/><path d="M10 42h64" ${N} stroke-width="2.500"/>`);
const HAND=S(60,60,`<path d="M20 4c4 0 6 3 6 6v16l17 4c6 1 9 5 8 11l-3 12c-1 4-3 5-7 5H27c-3 0-5-1-7-4L8 38c-2-3-1-6 1-7 3-2 5 0 7 2V10c0-3 1-6 4-6z" fill="#fff" ${N} stroke-width="3.500"/>`);
const HILFE={schule:KOPF('#4a7a9c','#edb52c'),bad:KOPF('#5f8a62','#edb52c'),bahn:KOPF('#76668f','#edb52c')};

// ---------- Schilder in der Welt ----------
const welt=$('welt'),da={};
function schild(id,klasse,html,pos,tun,paar){let e=da[id];if(!e){e=da[id]=document.createElement(tun?'button':'div');e.innerHTML=`<div class="in">${html}</div>`;welt.append(e);if(tun)e.addEventListener('pointerdown',ev=>{ev.stopPropagation();ruhig=0;if(laeuft&&!pause)e.tun()})}e.tun=tun;if(e.k!==klasse){e.className=e.k=klasse}
 const m=tun?(jetzt>5?52:60):44;let[x,y]=B.schirm(...pos);const br=jetzt>5?94:108;if(paar!=null){x=Math.max(br+6,x)+(paar?br/2:-br/2)}x=Math.max(m,Math.min(innerWidth-m,x));y=Math.max(tun?200:150,Math.min(innerHeight-24,y));e.x=x;e.y=y;e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;e.da=1;return e}
const ORT=a=>{if(a.was==='hilfe'){const p=B.PLATZ[a.k];return[p.x-2.300,2.600,p.z+.6]}if(a.was==='stand'){const p=B.PLATZ[a.k];return[p.x+1.200,.3,p.z]}if(a.was==='eis'){const p=B.PLATZ[a.k];return[p.eis[0]-.3,1.200,p.eis[1]]}if(a.was==='rad')return[11.500,.2,4];if(a.was==='ort'){const o=B.PUNKT[a.k];return[o.m[0],2,o.m[1]]}return{fabrik:[10,1,46],packer:[4,2.500,49],fahrer:[-1,3,45],wagen:[17,2.500,50],labor:[-18.500,1,46],land:[8,1,20]}[a.was]||[9.500,0,22]};
// Bilder des zweiten Teils
const O2=N+' stroke-width="2.600"',FLASCHE=(x,y,k,f)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M7 2h8v9c0 4 5 6 5 12v19a4 4 0 01-4 4H6a4 4 0 01-4-4V23c0-6 5-8 5-12z" fill="${f}" ${O2}/><path d="M2 27h18v10H2z" fill="#fffaf0" ${N} stroke-width="1.600"/></g>`;
const WAGEN=(f,x=0)=>`<g transform="translate(${x} 0)"><path d="M4 16h42v34H4z" fill="#f4ecdc" ${O2}/><path d="M46 26h15l10 12v12H46z" fill="${f}" ${O2}/><path d="M51 30h8l6 8H51z" fill="#9fc3d6" ${N} stroke-width="1.600"/><circle cx="18" cy="52" r="7.500" fill="#39404d" ${O2}/><circle cx="57" cy="52" r="7.500" fill="#39404d" ${O2}/></g>`;
const PFEIL='<path d="M66 34V12M57 20l9-10 9 10" fill="none" stroke="#4f8a34" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',BLITZ=(x,y,k)=>`<path transform="translate(${x} ${y}) scale(${k})" d="M14 0L2 18h9l-4 14L22 12h-9z" fill="#edb52c" ${N} stroke-width="2"/>`;
const BIB={fabrik:S(84,70,`<path d="M6 64V30l16-10v10l16-10v10l16-10v44z" fill="#a8644c" ${O2}/><path d="M58 64V6h12v58z" fill="#c07b60" ${O2}/><path d="M13 40h9v10h-9zM29 40h9v10h-9z" fill="#f0cf7c" ${N} stroke-width="1.800"/><path d="M3 64h78" ${O2}/>`),
 packer:KOPF('#a8784a','#edb52c'),fahrer:KOPF('#4d6a70','#b8452f'),labor:S(84,70,`<path d="M33 6h18M36 6v20L18 56a6 6 0 005 9h38a6 6 0 005-9L48 26V6" fill="#eef5f8" ${O2}/><path d="M27 46h30l8 13a3 3 0 01-3 4H22a3 3 0 01-3-4z" fill="#e0802c"/><circle cx="37" cy="54" r="3" fill="#fff"/><circle cx="48" cy="51" r="2.200" fill="#fff"/>`),
 wagen:S(84,70,WAGEN('#b8452f',5)),land:S(84,70,`<circle cx="42" cy="35" r="31" fill="#7fb7cf" ${O2}/><path d="M16 22c8-8 20-10 26-6s-2 9-8 11-4 9-11 9-10-8-7-14zM46 34c8-3 20-2 24 4s-6 18-14 20-8-8-12-12-2-10 2-12z" fill="#8fbf62" ${N} stroke-width="1.800"/>`)};
const ORTB={kino:S(84,70,`<path d="M10 28h60v34H10z" fill="#2a3550" ${O2}/><path d="M9 26l56-13 2 9L11 35z" fill="#f4ecdc" ${O2}/><path d="M18 24l5 8M31 21l5 8M44 18l5 8M57 15l4 8" ${N} stroke-width="5"/><path d="M34 38l15 8-15 8z" fill="#edb52c"/>`),riesen:S(84,70,`<path d="M42 32L26 66M42 32l16 34" ${N} stroke-width="4"/><circle cx="42" cy="32" r="24" fill="none" ${N} stroke-width="3"/><path d="M42 8v48M18 32h48M25 15l34 34M59 15L25 49" ${N} stroke-width="1.800"/>${[[42,8],[66,32],[42,56],[18,32],[25,15],[59,15],[59,49],[25,49]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="5.500" fill="${['#b8452f','#edb52c','#4a7a9c','#5f8a62'][i%4]}" ${N} stroke-width="1.800"/>`).join('')}`),
 hotel:S(84,70,`<path d="M18 8h48v56H18z" fill="#ece3cf" ${O2}/><path d="M26 17h8v8h-8zM38 17h8v8h-8zM50 17h8v8h-8zM26 31h8v8h-8zM38 31h8v8h-8zM50 31h8v8h-8z" fill="#f0cf7c" ${N} stroke-width="1.600"/><path d="M35 48h14v16H35z" fill="#7c3d3a" ${O2}/><path d="M10 64h64" ${O2}/>`),stadion:S(84,70,`<ellipse cx="42" cy="37" rx="38" ry="25" fill="#4a7a9c" ${O2}/><ellipse cx="42" cy="37" rx="26" ry="15" fill="#7db15a" ${O2}/><path d="M42 22v30" stroke="#fff" stroke-width="2"/><circle cx="42" cy="37" r="5" fill="none" stroke="#fff" stroke-width="2"/>`)};
const FORSCH={orange:S(84,70,`${FLASCHE(48,12,1.150,'#e0802c')}<circle cx="27" cy="42" r="19" fill="#e9923a" ${O2}/><circle cx="27" cy="42" r="13" fill="#ffd9a0"/><path d="M27 29v26M14 42h26M18 33l18 18M36 33L18 51" stroke="#e9923a" stroke-width="2.400"/>`),beere:S(84,70,`${FLASCHE(50,12,1.150,'#b8486a')}${[[18,34],[31,34],[12,45],[25,46],[38,45],[18,57],[31,57]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7.500" fill="#c65478" ${N} stroke-width="2"/>`).join('')}<path d="M25 28c-6-8-12-8-16-6 2 6 9 9 16 6zM25 28c4-9 11-10 15-8-1 6-8 10-15 8z" fill="#6a9b52" ${N} stroke-width="1.800"/>`),
 band:S(84,70,`${FLASCHE(8,6,.95,'#edb52c')}${FLASCHE(31,6,.95,'#edb52c')}${FLASCHE(54,6,.95,'#edb52c')}<path d="M4 54h70" ${N} stroke-width="6"/><path d="M60 44l12 10-12 10" fill="none" stroke="#4f8a34" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`),
 gross:S(84,70,`<g transform="translate(0 16) scale(.8)">${WAGEN('#b8452f')}</g>${PFEIL}`),strom:S(84,70,`<g transform="translate(0 14) scale(.86)">${WAGEN('#4d6a70')}</g>${BLITZ(56,2,1)}`),automat:S(84,70,`<rect x="22" y="3" width="40" height="63" rx="5" fill="#edb52c" ${O2}/><rect x="28" y="10" width="20" height="34" rx="2" fill="#2a3550"/><path d="M31 14h4v11h-4zM41 14h4v11h-4z" fill="#e0802c"/><path d="M31 29h4v11h-4zM41 29h4v11h-4z" fill="#c65478"/><path d="M53 14v10" ${N} stroke-width="3"/><rect x="28" y="50" width="28" height="9" rx="2" fill="#7d5a16"/>`)};
const BILD=a=>a.was==='hilfe'?HILFE[a.k]:a.was==='ort'?ORTB[a.k]:{stand:STAND,eis:EIS,rad:RAD,stadt:DORF}[a.was]||BIB[a.was];
const VOLLB=BLASE(FLASCHE(29,9,1.050,'#edb52c')),KISTB=BLASE(`<path d="M20 28h40l-3 24H23z" fill="#a8784a" ${O2}/>${FLASCHE(24,10,.6,'#edb52c')}${FLASCHE(43,10,.6,'#edb52c')}<path d="M20 34h40l-3 18H23z" fill="#a8784a" ${O2}/>`),FESTB=BLASE(GLAS(26,14,1.120),'#ffe9a8');
let warJa=null;
const preisB=n=>`<b${n>9999?' class="lang"':''}>${n.toLocaleString('de-DE')} €</b>`;
function zweiter(){
 if(!s.fab.auto&&s.fab.kisten<K.RAMPE)schild('fab','wunsch',VOLLB,[5,2.300,49],()=>abfuellen());
 for(const k in s.ort){const o=B.PUNKT[k];if(s.fest&&s.fest.k===k)continue;if(!s.fahrer&&K.braucht(s,k)&&s.wagen.some(w=>!w.k)&&s.fab.kisten>=2)schild('b'+k,'wunsch bring',KISTB,[o.x,4.500,o.z],()=>bringen(k))}
 if(s.probe){const p=s.probe,e=schild('probe','probe',`<span class="b">${FORSCH[p.id]}</span><span class="z"><i></i></span>`,[-18.500,5.500,45],()=>ruehren());e.style.setProperty('--v',(1-p.rest/p.zeit).toFixed(3))}
 else K.wahl(s).forEach((f,i,L)=>{const ja=s.geld>=f.preis,e=schild('f'+f.id,'kauf'+(ja?' ja':''),`<span class="b">${FORSCH[f.id]}</span><span class="p"><i></i>${preisB(f.preis)}</span>`,[-18.500,4,45],()=>forsche(f.id),L.length>1?i:null);e.style.setProperty('--v',Math.min(1,s.geld/f.preis).toFixed(2))})}
function schilder(dt){welt.classList.toggle('fern',jetzt>5);for(const k in da)da[k].da=0;
 if(laeuft&&!pause&&!s.ende){
  for(const k in s.st){const q=s.st[k],p=B.PLATZ[k];if(!q.offen)continue;
   if(q.zit<=0&&!unterwegs(k))schild('leer'+k,'wunsch rot',LEER,[p.x+.3,3.200,p.z]);
   else if(!q.hilfe&&q.schl.length&&q.schl[0].weg<=0&&q.giess<=0)schild('w'+k,'wunsch',WUNSCH,[p.x+1.700,1.950,p.z+.5])}
  const m=s.markt;if(m.da&&!m.fahrer){const z=K.wohin(s);const g=K.angebot(s);if(z&&!m.rad&&s.st[z].zit<14&&!(g&&g.was==='rad'&&s.geld>=g.preis)){const ja=s.geld>=K.zitPreis,e=schild('holen','kauf'+(ja?' ja':''),`<span class="b">${KISTE}</span><span class="p"><i></i><b>${K.zitPreis} €</b></span>`,[11.700,2.600,-3.200],()=>holen());e.style.setProperty('--v',Math.min(1,s.geld/K.zitPreis))}}
  const a=K.angebot(s);if(a){const ja=s.geld>=a.preis,id='a'+s.schritt,e=schild(id,'kauf'+(ja?' ja':''),`<span class="b">${BILD(a)}</span><span class="p"><i></i>${preisB(a.preis)}</span>`,ORT(a),()=>kaufe());const v=Math.min(1,s.geld/a.preis).toFixed(2);if(e.v!==v){e.v=v;e.style.setProperty('--v',v)}if(ja&&warJa!==id){warJa=id;ton('plopp',.8);klang(784,.05,.06,.3,'triangle');klang(1047,.15,.06,.4,'triangle')}}
  if(s.fest){const o=PKT(s.fest.k);schild('fest','wunsch fest',FESTB,[o.x+(s.ort[s.fest.k]?3:6),3.600,o.z],()=>feiern())}
  if(s.fab.da)zweiter();
  // Fingerzeig, wenn eine Weile nichts passiert: erst auf den Kauf, sonst auf den Wunsch
  ruhig+=dt;const z=welt.querySelector('.kauf.ja')||da.wschule||da.wbad||da.wbahn||da.fest||da.fab||welt.querySelector('.bring')||da.probe;if(z&&z.da&&ruhig>(s.glaeser<2?1.800:5)){let h=da.hand;if(!h){h=da.hand=document.createElement('div');h.id='hand';h.innerHTML=HAND;welt.append(h)}h.da=1;h.style.transform=`translate(${(z.x+4).toFixed(1)}px,${(z.y-(z.classList.contains('kauf')?46:34)).toFixed(1)}px)`}}
 for(const k in da)if(!da[k].da){da[k].remove();delete da[k]}}
const PKT=k=>B.PUNKT[k]||B.PLATZ[k];
const unterwegs=k=>s.markt.liste.includes(k)||s.markt.rad&&s.markt.rad.k===k&&s.markt.rad.hin;

// ---------- Handgriffe ----------
function holen(k){const r=K.hole(s,k,ev);if(r==='ja')ton('anschub',.7);else if(r==='arm')ton('nein',.5)}
const ANSICHT=[{x:1.500,z:-3.300,w:9.400,n:26,g:.12},{x:1.500,z:6,w:16.500,n:35,g:.2},{x:4,z:4,w:22,n:39,g:.24},{x:2.600,z:8.600,w:26,n:42,g:.24},
 {x:3,z:22,w:42,n:46,g:.24},{x:8.500,z:46.500,w:26,n:37,g:.2},{x:-2,z:8,w:56,n:47,g:.1,h:88},{x:-3,z:17,w:66,n:49,g:.07,h:106},{x:-3,z:14,w:150,n:52,g:.07}];
// Stand im Drehbuch -> Ansicht. Die Fabrik erst von nah, nach den ersten Kisten geht es hinaus
const sicht=()=>{const n=s.schritt;return n<1?0:n<3?1:n<5?2:n<10?3:n<11?4:n<12&&s.fab.n<4?5:n<16?6:n<21?7:8};let jetzt=0;
function dazu(n,sofort){const z=(k,t=0)=>sofort?B.zeig(k,true):spaeter(()=>{B.zeig(k);ton('platz',.6)},t/1000); // was nach Schritt n zu sehen ist
 if(n===0){B.zeig('schule',true);B.zeig('stand_schule',true)}if(n===1){z('bad',900);z('haus0',2100)}if(n===2)z('stand_bad');if(n===3){z('markt',900);z('haus1',2100)}if(n===4)z('haus2',300);if(n===5){z('eis_schule');z('bahn',1500);z('haus3',2500)}if(n===6)z('stand_bahn');if(n===7)z('haus4',300);if(n===8){z('eis_bad');z('haus5',600);z('haus6',900)}if(n===9){z('eis_bahn');z('haus7',600)}if(n===10){z('sueden',900);for(let i=8;i<20;i++)z('haus'+i,1200+i*140)}
 if(n===11)z('fabrik',500);if(n===12){z('norden');z('kino',900)}if(n===13)for(let i=20;i<23;i++)z('haus'+i,300+i*50);if(n===15)z('labor',300);if(n===16){z('riesen',900);for(let i=23;i<27;i++)z('haus'+i,1200+i*60)}if(n===18){z('hotel',300);for(let i=27;i<B.HAEUSER;i++)z('haus'+i,600+i*60)}if(n===20)z('stadion',300)}
const reise=(p,d=2.600)=>{jetzt=sicht();pause=p;spaeter(()=>B.fahr(ANSICHT[jetzt],d),.35);if(jetzt>1)ton('land',.5)};
function kaufe(){const a=K.angebot(s);if(!a)return;if(!K.kauf(s,ev))return ton('nein',.5);ton('hammer',.8);ton('sieg',.6);const n=s.schritt;dazu(n);if(a.was==='packer')ton('land',.4);
 if(s.st[a.k]&&a.was!=='stand')B.hops(a.k);if(a.was==='land'){pause=99;spaeter(()=>B.fahr(ANSICHT[8],5),.4);ton('land',.6);spaeter(hinaus,4.5);jetzt=8}else if(sicht()!==jetzt)reise(a.was==='eis'?3.600:3);store()}
function tippe(k){const q=s.st[k];ruhig=0;if(s.markt.da&&q.zit<=0)return holen(k);const r=K.tipp(s,k,ev);if(r)B.hops(k);if(r==='merk')ton('tipp',.5)}
const abfuellen=()=>{ruhig=0;const r=K.fuellen(s,ev);if(r==='voll')ton('nein',.4)};
const bringen=k=>{ruhig=0;const r=K.liefern(s,k,ev);if(r==='leer')ton('nein',.4)};
const ruehren=()=>{ruhig=0;K.ruehre(s,ev)};const feiern=()=>{ruhig=0;K.festTipp(s,ev)};
const forsche=id=>{ruhig=0;if(K.forsche(s,id,ev)){ton('hammer',.7);store()}else ton('nein',.5)};
$('cv').addEventListener('pointerdown',e=>{if(!laeuft||pause||s.ende)return;
 if(s.fab.da){const T=[[10,2,46,90,abfuellen]];if(s.probe)T.push([-18.500,2,45,70,ruehren]);for(const k in s.ort){const m=B.PUNKT[k].m;T.push([m[0],3,m[1],75,()=>s.fest&&s.fest.k===k?feiern():bringen(k)])}for(const[x,y,z,w,f]of T){const o=B.schirm(x,y,z);if(Math.hypot(o[0]-e.clientX,o[1]-e.clientY)<w)return f()}}let b=null,bd=1e9;for(const k in s.st){if(!s.st[k].offen)continue;const p=B.PLATZ[k];for(const x of[0,2.500]){const o=B.schirm(p.x+x,1.200,p.z),d=Math.hypot(o[0]-e.clientX,o[1]-e.clientY)-(s.st[k].hilfe?0:40);if(d<bd){bd=d;b=k}}}
 if(s.markt.da){const o=B.schirm(12,1.500,-7);if(Math.hypot(o[0]-e.clientX,o[1]-e.clientY)<Math.min(bd,90)){ruhig=0;if(!s.markt.fahrer)holen();return}}if(b)tippe(b)});

// ---------- Ereignisse ----------
function ev(k,a,b,c){
 const weit=s.schritt>11;
 if(k==='gast'){B.neuerGast(a,b)}
 else if(k==='abgefuellt'){B.abgefuellt();if(!s.fab.auto||ruhig<.1){ton('stell',.6);klang(523+Math.random()*200,0,.05,.2,'triangle')}}
 else if(k==='los'){ton('anschub',s.fahrer?.25:.7)}
 else if(k==='geliefert'){if(parent!==window)parent.postMessage({t:'spielkiste:sieg'},'*');ton('rein',s.fahrer?.3:.9);const o=B.PUNKT[a];for(let i=0;i<8;i++)B.puff(o.x-2.800,.6,o.z+.4,.7,.9)}
 else if(k==='verkauf'){const o=B.PUNKT[a],[x,y]=B.schirm(o.x+3,2,o.z+1);muenze(x,y,b>99?6:1);zahl(x,y-24,'+'+b+' €');reihe=reiheT>0?reihe+1:0;reiheT=1.300;spaeter(()=>muenzTon(.6),.38)}
 else if(k==='ruehr'){klang(300+Math.random()*500,0,.08,.16);klang(500+Math.random()*600,.07,.06,.14);B.puff(-16,4,44.800,.5,.7)}
 else if(k==='entdeckt')entdeckt(a)
 else if(k==='fest'){ton('sieg',.45);for(let i=0;i<5;i++)klang([523,659,784,1047,1319][i],i*.09,.06,.3,'triangle')}
 else if(k==='festkauf'){const o=PKT(a),[x,y]=B.schirm(o.x+3,2,o.z+1);muenze(x,y,12);zahl(x+20,y-30,'+'+b+' €');reihe=reiheT>0?reihe+1:0;reiheT=1.300;muenzTon(1);for(let i=0;i<3;i++)B.puff(o.x+2+Math.random()*4,2.500,o.z+1,.4,2)}
 else if(k==='automat'){const[x,y]=B.schirm(-10,2,3.700);zahl(x,y,'+'+a+' €')}
 else if(weit&&k==='verkauft'){B.verkauft(a,b,c);if(Math.random()<.3){const p=B.PLATZ[a],[x,y]=B.schirm(p.x+1.200,1.500,p.z);zahl(x,y-10,'+'+c+' €')}}
 else if(k==='giess'){rausch(0,K.GIESS,500,1500,s.st[a].hilfe?.07:.16);if(!s.st[a].hilfe)ton('klirr',.2)}
 else if(k==='verkauft'){B.verkauft(a,b,c);const p=B.PLATZ[a],hand=!s.st[a].hilfe;spaeter(()=>{klang(660,0,.03,.1);klang(880,.09,.03,.14)},1.15);const[x,y]=B.schirm(p.x+1.200,1.500,p.z+.4);muenze(x,y,c);zahl(x+14,y-20,'+'+c+' €');reihe=reiheT>0?reihe+1:0;reiheT=1.300;spaeter(()=>muenzTon(hand?1:.55),0.38)}
 else if(k==='zug'){B.zugKommt();ton('horn',.3)}
 else if(k==='kiste'){const p=B.PLATZ[a];for(let i=0;i<8;i++)B.puff(p.x-2.350,.6,p.z+1.350,.5,.8);ton('rein',.9);ton('stell',.6)}
 else if(k==='leer')ton('nein',.4)}
const fl=$('flug');
// Etwas ist erforscht: Das Bild springt groß heraus und fliegt dorthin, wo es wirkt
const WIRKT={orange:[20,3,42],band:[10,1,49],gross:[-1,1,45],strom:[8,5,43],beere:[20,3,40],automat:[-10,1,4]};
function entdeckt(id){ton('sieg',.8);const e=document.createElement('div');e.className='fund';e.innerHTML=FORSCH[id];document.body.append(e);const[x,y]=B.schirm(-18.500,3,45),[X,Y]=B.schirm(...WIRKT[id]),mx=innerWidth/2,my=innerHeight*.42;e.animate([{transform:`translate(${x}px,${y}px) scale(.1)`},{transform:`translate(${mx}px,${my}px) scale(1.1)`,offset:.28,easing:'ease-out'},{transform:`translate(${mx}px,${my}px) scale(1)`,offset:.68,easing:'ease-in'},{transform:`translate(${X}px,${Y}px) scale(.2)`}],{duration:2300,easing:'ease-out'}).onfinish=()=>{e.remove()};spaeter(()=>{B.zeig(id);ton('platz',.8);const w=WIRKT[id];for(let i=0;i<14;i++)B.puff(w[0]+(Math.random()-.5)*5,w[1],w[2]+(Math.random()-.5)*3,1.300,1.300)},2.200);store()}
function zahl(x,y,t){if(fl.childElementCount>30)return;const e=document.createElement('b');e.textContent=t;fl.append(e);x=Math.min(innerWidth-e.offsetWidth-8,x);e.animate([{transform:`translate(${x}px,${y}px) scale(.5)`,opacity:0},{transform:`translate(${x}px,${y-22}px) scale(1.15)`,opacity:1,offset:.25},{transform:`translate(${x}px,${y-34}px)`,opacity:1,offset:.7},{transform:`translate(${x}px,${y-50}px)`,opacity:0}],{duration:900}).onfinish=()=>e.remove()}
function muenze(x,y,n){const z=geldE.getBoundingClientRect(),h=$('back').getBoundingClientRect(),X=z.left+13,Y=h.top+11;for(let i=0;i<Math.min(3,1+(n>5)+(n>10));i++){if(fl.childElementCount>40)return;const e=document.createElement('i');e.innerHTML=MUE;fl.append(e);const ax=x+(Math.random()-.5)*50;e.animate([{transform:`translate(${x}px,${y}px) scale(.4)`},{transform:`translate(${ax}px,${y-60}px) scale(1.15)`,offset:.35,easing:'cubic-bezier(.5,0,.9,.6)'},{transform:`translate(${X}px,${Y}px) scale(.9)`}],{duration:620+i*70,easing:'ease-out'}).onfinish=()=>{e.remove();const g=$('geld');g.classList.remove('leer','pop');void g.offsetWidth;g.classList.add('pop')}}}
let zeig=0;const geldE=$('geld');geldE.innerHTML=MUE+'<span></span>';
function kopf(){const d=s.geld-zeig;zeig=Math.abs(d)<1?s.geld:zeig+d*.25;const t=(s.erde?EK.kurz(zeig):Math.floor(zeig).toLocaleString('de-DE'))+' €';if(geldE.lastChild.textContent!==t)geldE.lastChild.textContent=t}

// ---------- So geht's: kurze Aufnahmen aus dem Spiel ----------
const film=(f,n,t)=>({film:'../art/hilfe/welt-'+f+'.webp',n,t});
const anleitung=()=>Hilfe.open({bg:'../art/weltkonzern/mitte.webp',hoch:1.09,teile:[
 {ueber:'Der Limostand'},
 film('limo','Ausschenken','Tippe auf den Gast, der eine Limo möchte.'),
 film('hilfe','Kaufen','Ist ein Preisschild grün, reicht dein Geld. Tippe es an.'),
 film('markt','Zitronen holen','Gehen die Zitronen aus, tippst du auf den Supermarkt. Das Rad bringt neue.'),
 film('labor','Forschen','Im Labor suchst du dir etwas Neues aus. Antippen macht es schneller fertig.'),
 {ueber:'Immer weiter hinaus'},
 film('ort','Neue Orte','Mit dem Schild am Ort eröffnest du dort deinen nächsten Stand.'),
 film('ausbau','Ausbauen','Jeder Tipp auf den Pfeil macht den Ort größer. Alle paar Stufen springt er deutlich nach oben.'),
 film('bestellung','Bestellungen','Tippe auf die Sprechblase, dann fährt ein Wagen los. Sie wartet, bis du Zeit hast.'),
 film('hinaus','Weiter weg','Der Knopf unten rechts füllt sich. Leuchtet er grün, geht es ein Stück weiter hinaus. Siehst du links einen grünen Pfeil, kannst du weiter innen gerade viel ausbauen.'),
 film('luftschiff','Spezialitäten','Schick das Luftschiff dorthin, wo etwas bereitliegt, und dann in die Stadt, die es haben möchte.'),
 film('drehen','Die Erde drehen','Zieh mit dem Finger oder der Maus über die Kugel.'),
 {ueber:'Damit es schneller geht'},
 film('ideen','Schwerpunkte','Für Ausbauten bekommst du Glühbirnen. Damit entscheidest du, was deine Firma am besten kann.'),
 film('plantage','Ernten','Ist die Plantage reif, tippst du sie an. Dann verdienst du eine Weile doppelt.'),
 film('korken','Kronkorken','Ab und zu liegt einer an einem Ort. Jeder bringt dir für immer etwas mehr.'),
 film('auftrag','Großaufträge','Beim Stern hast du zwei Möglichkeiten. Verlieren kannst du dabei nichts.'),
 film('gegner','Konkurrenten','Auf der Erde kannst du sie nach und nach aufkaufen.'),
 film('bauwerk','Bauwerke','Auf der Erde suchst du aus, was gebaut wird. Tippe auf die Kisten mit Steinen, dann wächst es.'),
 film('rover','Der Rover','Auf dem Mond schickst du ihn dorthin, wo etwas glitzert. Die Glühbirnen sind für dein Schild.'),
 film('firma2','Die nächste Firma','Ist auf dem Mond genug gebaut, fängst du mit einer neuen Ware an. Jede hat etwas Eigenes, und die alte Firma behältst du.'),
]});
// ---------- Anfang und Schluss ----------
// Die Stadt ist zu klein geworden: durch die Wolken hinaus auf die Kugel
function hinaus(){for(const k in da){da[k].remove();delete da[k]}modus='erde';ERDE.auf()}
const stadt=an=>{modus=an?'besuch':'erde';jetzt=8;Object.assign(B.blick,{h:ANSICHT[7].h,...ANSICHT[7]});if(an)B.fahr(ANSICHT[6],3)};
function los(){laeuft=true;$('start').hidden=true;$('kopf').style.opacity='';if(modus==='erde')ERDE.los();if(gab)geldE.classList.remove('leer');else{spaeter(laeute,0.5);spaeter(schritte,1.3)}}
function start(){$('kopf').style.opacity=0;const e=$('start');e.hidden=false;e.innerHTML=`<h1>Welt&shy;konzern</h1><div class="luft"></div><button class="kn" id="w">${gab?'Weiterspielen':'Losspielen'}</button>${gab?'<button class="kn hell" id="n">Neues Spiel</button>':''}<button class="kn hell gs-hilfe" id="sogehts">So geht’s</button>`;$('sogehts').onclick=()=>{ton('tipp');anleitung()};$('w').onclick=()=>{window.Sound&&Sound.start&&Sound.start();ton('tipp');los()};if(gab)$('n').onclick=()=>{const b=$('n');if(b.dataset.ja){fort=true;try{localStorage.removeItem(KEY)}catch(e){}location.reload()}else{b.dataset.ja=1;b.textContent='Wirklich alles löschen?';setTimeout(()=>{delete b.dataset.ja;b.textContent='Neues Spiel'},4000)}}}
$('back').onclick=()=>{if(modus!=='dorf'&&laeuft&&ERDE.zurueck())return;store();melde(1);if(parent!==window)parent.postMessage('spielkiste:home','*');else location.href='../index.html'};if(window.Sound&&Sound.button)Sound.button($('snd'));
if(window.Zurueck)Zurueck.an({tiefe:()=>Hilfe.isOpen||modus!=='dorf'&&ERDE.blatt?2:1,schritt:()=>(document.querySelector('.hilfe:not(.gs-out) .lm-back')||$('back')).click()});

// ---------- Schleife ----------
let spar=0;
// Beim Besuch in der Stadt nur Bilder, keine Klänge und kein Geld
const evStadt=(k,a,b,c)=>{if(k==='gast')B.neuerGast(a,b);else if(k==='verkauft')B.verkauft(a,b,c);else if(k==='zug')B.zugKommt();else if(k==='abgefuellt')B.abgefuellt()};
function takt(dt){for(let i=uhr.length-1;i>=0;i--)if((uhr[i][0]-=dt)<=0){const f=uhr[i][1];uhr.splice(i,1);f()}if(pause&&pause<90&&(pause=Math.max(0,pause-dt))===0)ruhig=0;reiheT-=dt;if(modus==='erde'){ERDE.takt(dt);if(laeuft)kopf()}else{const g=s.geld;if(laeuft)for(let r=dt;r>1e-4;r-=.05)K.takt(s,Math.min(.05,r),modus==='besuch'?evStadt:ev);if(modus==='besuch'){s.geld=g;ERDE.rechne(dt)}else if(laeuft&&!pause&&sicht()!==jetzt)reise(3);B.takt(s,dt);B.malen();if(modus==='dorf')schilder(dt);if(laeuft)kopf()}if((spar+=dt)>4){spar=0;store()}}
if(!s)s=K.neu();for(let n=0;n<=s.schritt;n++)dazu(n,true);jetzt=sicht();Object.assign(B.blick,{h:ANSICHT[jetzt].w*1.350,...ANSICHT[jetzt]});for(const id of s.fertig)B.zeig(id,true);zeig=s.geld;B.groesse();addEventListener('resize',()=>{B.groesse();EB.groesse();if(modus==='erde')ERDE.neuesFormat()});
const U=window.WKU={get s(){return s},get laeuft(){return laeuft},ton,klang,rausch,muenze,zahl,spaeter,store,stadt,S,N,O2,GLAS,ZIT,STAND,RAD,KISTE,DORF,BLASE,HAND,MUE,ORTB,BIB,FORSCH,WAGEN,muenzTon,naechsterTon(){reihe=reiheT>0?reihe+1:0;reiheT=1.3},PROBE};
if(PROBE>=0){s.schritt=21;s.ende=true}window.ERDE&&ERDE.bereit(s);if(s.ende){modus='erde';for(let n=0;n<=21;n++)dazu(n,true);for(const f of K.FORSCHUNG)B.zeig(f.id,true)}takt(.01);start();if(PROBE>=0){gab=true;los()}
window.TEST={get modus(){return modus},store,abfuellen,bringen,ruehren,feiern,forsche,takt,get s(){return s},K,B,kaufe,tippe,holen,get pause(){return pause}};
setTimeout(()=>{$('lade').classList.add('weg');setTimeout(()=>$('lade').remove(),600)},150);
if(!HALT){let l=0;const b=t=>{requestAnimationFrame(b);const dt=Math.min(.1,(t-l)/1000||.016);l=t;if(!document.hidden)takt(dt)};requestAnimationFrame(b)}
document.addEventListener('visibilitychange',()=>{if(document.hidden){store();melde(1)}else if(modus!=='dorf'&&laeuft)ERDE.wieder()});
})();
