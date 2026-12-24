// Weltkonzern (Beta): Ablauf, Bedienung, Klänge. Regeln in weltkonzern-kern.js, Bild in weltkonzern-welt.js (Straße bis Umland) und weltkonzern-kugel.js.
(function(){
'use strict';
const TON={"pflueck":[[0.1,0.59],[0.77,0.59],[1.44,0.59]],"rein":[[2.11,0.55],[2.74,0.55],[3.37,0.55]],"plumps":[[4.0,0.6]],"stell":[[4.68,0.65],[5.41,0.65],[6.14,0.65]],"klirr":[[6.87,0.85]],"hebel":[[7.8,0.55]],"press":[[8.43,1.25],[9.76,1.25]],"kasse":[[11.09,0.75],[11.92,0.75],[12.75,0.75]],"muenze":[[13.58,0.55],[14.21,0.55],[14.84,0.55]],"plopp":[[15.47,0.55],[16.1,0.55]],"anschub":[[16.73,1.35],[18.16,1.35]],"hammer":[[19.59,1.0]],"platz":[[20.67,0.85]],"krach":[[21.6,1.55]],"horn":[[23.23,2.15]],"sieg":[[25.46,2.45],[27.99,2.45]],"land":[[30.52,3.85]],"nein":[[34.45,0.55]],"hieb":[[35.08,0.5]],"weg":[[35.66,0.85]],"tipp":[[36.59,0.35]]};
const C=WK,W=WW,K=WK_KUGEL,$=id=>document.getElementById(id),KEY='spielkiste.weltkonzern',HALT=!!window.HALT;
let s=null,gab=false;try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.v===2&&!o.fertig){s=o;gab=true}}catch(e){}
let laeuft=false,film=null,frage=false,tipps=0; // film: Kamerafahrt, das Spiel steht solange
const store=()=>{if(!s||!laeuft||s.fertig)return;s.zeit=Date.now();try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}};
const de=(n,k=0)=>n.toLocaleString('de-DE',{maximumFractionDigits:k});
const kurz=n=>{for(const[g,w]of[[1e12,'Bio'],[1e9,'Mrd'],[1e6,'Mio']])if(n>=g){const x=n/g;return de(Math.floor(x*100)/100,x<10?2:x<100?1:0)+' '+w}return de(Math.floor(n))},eur=n=>kurz(n)+' €';
const Q=()=>C.jetzt(s),aufKugel=()=>s.stufe>2;
let liste=null;const orte=fetch('../art/weltkonzern/orte.json?v=1').then(r=>r.json()).then(l=>{liste=l;return l}).catch(()=>liste=[]);

// ---------- Klänge (eine Datei von Limoburg, [Anfang, Dauer] je Fassung) ----------
let roh=null,tb=null;const letzt={};fetch('../art/limoburg/klang.mp3?v=1').then(r=>r.arrayBuffer()).then(a=>roh=a).catch(()=>{});
function ton(n,v=1,rate=1){const k=window.Sound&&Sound.knoten&&Sound.knoten(),L=TON[n];if(!k||k.ctx.state!=='running'||!L)return;if(roh){const a=roh;roh=null;k.ctx.decodeAudioData(a,b=>tb=b,()=>{})}if(!tb)return;const j=performance.now();if(j-(letzt[n]||0)<({kasse:170,muenze:130}[n]||40))return;letzt[n]=j;
 const[a,d]=L[Math.random()*L.length|0],q=k.ctx.createBufferSource(),g=k.ctx.createGain();q.buffer=tb;q.playbackRate.value=rate*(1+(Math.random()-.5)*.08);g.gain.value=v*.5;q.connect(g).connect(k.master);q.start(0,a,d+.04)}

// ---------- Zeichen ----------
const FL='<svg viewBox="0 0 20 24"><path d="M7.500 1h5v5l-.5 1v2.500c3 1.500 4.500 3.500 4.500 6V20q0 3-3 3h-7q-3 0-3-3v-4.500c0-2.500 1.500-4.500 4.500-6V7l-.5-1z" fill="#ffc61a" stroke="#1b2a4e" stroke-width="1.600" stroke-linejoin="round"/><path d="M4.500 14.500h11v4.500h-11z" fill="#fff"/></svg>',
 LE='<svg viewBox="0 0 20 24"><circle cx="10" cy="7" r="5" fill="#f0b98a" stroke="#1b2a4e" stroke-width="1.600"/><path d="M2 23c0-6 3-9 8-9s8 3 8 9z" fill="#4f8fe0" stroke="#1b2a4e" stroke-width="1.600" stroke-linejoin="round"/></svg>',
 KA='<svg viewBox="0 0 52 40"><path d="M4 12h30l-3 15H8z" fill="#c98f4e" stroke="#1b2a4e" stroke-width="2.500" stroke-linejoin="round"/><path d="M10 12V5h5v7M19 12V5h5v7" fill="#ffc61a" stroke="#1b2a4e" stroke-width="2.200"/><path d="M33 16l15-4" stroke="#1b2a4e" stroke-width="3" stroke-linecap="round"/><circle cx="18" cy="29" r="7.500" fill="#fff" stroke="#1b2a4e" stroke-width="3"/><circle cx="18" cy="29" r="2" fill="#1b2a4e"/></svg>',
 VA='<svg viewBox="0 0 52 40"><path d="M3 8h28v22H3z" fill="#ffc61a" stroke="#1b2a4e" stroke-width="2.500" stroke-linejoin="round"/><path d="M31 15h9l8 8v7H31z" fill="#fff" stroke="#1b2a4e" stroke-width="2.500" stroke-linejoin="round"/><circle cx="13" cy="31" r="5.500" fill="#fff" stroke="#1b2a4e" stroke-width="3"/><circle cx="38" cy="31" r="5.500" fill="#fff" stroke="#1b2a4e" stroke-width="3"/></svg>',
 KU='<svg viewBox="0 0 52 40"><path d="M6 20L26 5l20 15v17H6z" fill="#fff" stroke="#1b2a4e" stroke-width="2.500" stroke-linejoin="round"/><path d="M3 21L26 4l23 17" fill="none" stroke="#d65a3c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="26" cy="27" rx="8" ry="6" fill="#ffc61a" stroke="#1b2a4e" stroke-width="2.200"/></svg>',
 FA='<svg viewBox="0 0 52 40"><path d="M4 37V20l11-7v7l11-7v7l11-7V4h8v33z" fill="#f3d9a4" stroke="#1b2a4e" stroke-width="2.500" stroke-linejoin="round"/><path d="M10 26h6v5h-6zM22 26h6v5h-6zM34 26h6v5h-6z" fill="#4f8fe0" stroke="#1b2a4e" stroke-width="1.800"/></svg>',
 LA='<svg viewBox="0 0 52 40"><path d="M2 6h32v24H2z" fill="#ffc61a" stroke="#1b2a4e" stroke-width="2.500" stroke-linejoin="round"/><path d="M34 13h9l7 8v9H34z" fill="#e2483a" stroke="#1b2a4e" stroke-width="2.500" stroke-linejoin="round"/><path d="M39 16h4l4 5h-8z" fill="#cfe8f7"/><g fill="#fff" stroke="#1b2a4e" stroke-width="3"><circle cx="9" cy="31" r="5"/><circle cx="21" cy="31" r="5"/><circle cx="42" cy="31" r="5"/></g></svg>',
 FG='<svg viewBox="0 0 52 40"><path d="M20 18L12 3h6l13 15zM20 22l-8 15h6l13-15z" fill="#ffc61a" stroke="#1b2a4e" stroke-width="2.500" stroke-linejoin="round"/><path d="M4 9l6 8h31c5 0 8 2 8 3s-3 3-8 3H9c-3 0-4-2-4-4z" fill="#fff" stroke="#1b2a4e" stroke-width="2.500" stroke-linejoin="round"/></svg>',
 FR='<svg viewBox="0 0 52 40"><circle cx="26" cy="17" r="9" fill="#f0b98a" stroke="#1b2a4e" stroke-width="2.500"/><path d="M15 13c0-7 5-10 11-10s11 3 11 10l4 2H15z" fill="#4f8fe0" stroke="#1b2a4e" stroke-width="2.500" stroke-linejoin="round"/><path d="M9 39c0-8 7-12 17-12s17 4 17 12z" fill="#4f8fe0" stroke="#1b2a4e" stroke-width="2.500" stroke-linejoin="round"/></svg>',
 ST='<svg viewBox="0 0 24 24"><path d="M12 2l3 6.600 7.200.8-5.400 4.900 1.500 7.100L12 17.800l-6.300 3.600 1.500-7.100L1.800 9.400 9 8.600z" fill="#f7a80f" stroke="#1b2a4e" stroke-width="1.600" stroke-linejoin="round"/></svg>',
 PF='<svg viewBox="0 0 20 20"><path d="M10 2l8 9h-5v7H7v-7H2z" fill="currentColor"/></svg>',
 BA='<svg viewBox="0 0 86 112"><path d="M28 72l5 18M58 72l-5 18" stroke="#8a5b35" stroke-width="3"/><path d="M31 88h24l-3 20H34z" fill="#c98f4e" stroke="#1b2a4e" stroke-width="3" stroke-linejoin="round"/><path d="M43 4c5 0 7 4 11 6 15 6 25 17 25 32S64 76 43 76 7 57 7 42s10-26 25-32c4-2 6-6 11-6z" fill="#ffd021" stroke="#1b2a4e" stroke-width="3" stroke-linejoin="round"/><path d="M21 25c-5 5-7 11-7 17" fill="none" stroke="#fff3b0" stroke-width="6" stroke-linecap="round"/><path d="M45 6c3-5 11-6 17-3-3 6-11 8-17 3z" fill="#5fa63a" stroke="#1b2a4e" stroke-width="2.500" stroke-linejoin="round"/></svg>';
const wagenZ=()=>[KA,VA,LA,LA,FG,FG][s.stufe],WAGEN=['Karren','Wagen','Laster','Laster','Flugzeug','Flugzeug'],LIMO=['Mehr Limo','Größere Fabrik'];

// ---------- Schilder ----------
const welt=$('welt'),pins={};
// Ort eines Platzes auf dem Bildschirm, auf der Straße wie auf der Kugel
const punkt=(k,h)=>{if(aufKugel()){const q=Q(),o=q.o[k];const p=K.schirm(o?o.ort:q.start,h===undefined?1:h*.3);if(h===undefined&&p[2]&&s.stufe<5)p[1]-=o&&o.n?30:12;return p}const o=W.ORT[k];return W.schirm(o.stand[0],o.stand[1],h===undefined?o.pin:h*o.pin)};
const quelle=()=>s.stufe===0?'kueche':s.stufe===1?Q().werk:s.stufe===2?'stadt':'heim';
function pin(k,klasse,html,wo){let e=pins[k];if(!e){e=pins[k]=document.createElement('div');e.innerHTML='<div class="in"></div>';e.in=e.firstChild;e.st=document.createElement('span');e.st.className='stiel';e.prepend(e.st);welt.append(e)}
 klasse='pin '+klasse;if(e.k!==klasse){e.className=klasse;e.k=klasse}if(e.h!==html){e.in.innerHTML=html;e.h=html;e.b=0}
 if(!e.b){e.b=e.in.offsetWidth/2;e.hh=e.in.offsetHeight}
 const p=punkt(wo);e.x=p[0];e.y=p[1];e.p0=punkt(wo,.12);e.da=1;e.fern=p[2]===false;return e}
const oben=()=>($('ziel').offsetTop||70)+($('ziel').classList.contains('voll')?62:36)+(s.doppelt>0?40:0);
// Schilder dürfen sich nicht decken: schieben, bis alle Platz haben
function ordnen(){const L=Object.values(pins),o=oben()+16,u=innerHeight-($('fuss').classList.contains('aus')?16:$('fuss').offsetHeight+6);
 const rein=e=>{e.x=Math.max(e.b+6,Math.min(innerWidth-e.b-6,e.x));e.y=Math.max(o+e.hh,Math.min(u,e.y))};L.forEach(rein);
 for(let r=0;r<60;r++){let t=false;for(let i=0;i<L.length;i++)for(let j=0;j<i;j++){const a=L[i],b=L[j],ox=a.b+b.b+8-Math.abs(a.x-b.x),ay=a.y-a.hh/2,by=b.y-b.hh/2,oy=(a.hh+b.hh)/2+12-Math.abs(ay-by);if(ox<=0||oy<=0)continue;t=true;if(ox<oy){const d=(a.x<b.x?-1:1)*ox*.52;a.x+=d;b.x-=d}else{const d=(ay<by?-1:1)*oy*.52;a.y+=d;b.y-=d}rein(a);rein(b)}if(!t)break}
 for(const e of L){e.style.transform=`translate(${e.x.toFixed(1)}px,${e.y.toFixed(1)}px)`;const dx=e.p0[0]-e.x,dy=e.p0[1]-(e.y-e.hh/2),l=Math.hypot(dx,dy);e.st.style.transform=`translate(-2.500px,${(-e.hh/2).toFixed(1)}px) rotate(${(Math.atan2(-dx,dy)).toFixed(3)}rad) scaleY(${(e.fern?0:l/100).toFixed(3)})`}}
const stand=(e,g,p)=>{const v=Math.min(1,g/p).toFixed(2);if(e&&e.pv!==v){e.pv=v;e.style.setProperty('--p',v)}};
function schilder(){for(const k in pins)pins[k].da=0;const q=Q(),D=C.STUFE[s.stufe],g=s.geld;
 if(!q.werk)for(const k in D.werke){const p=C.standort(q,k);pin(k,'zu',`<button data-bau="${k}" class="${g>=p?'ja':''}"><b>${D.werke[k].name}</b>${eur(p)}<small>${k==='fluss'?'weiter Weg':'mittendrin'}</small></button>`,k)}
 else{for(const k in q.o){const o=q.o[k],p=C.kosten(q,k),ja=g>=p?'ja':'';
   if(!o.n){pin(k,'zu',`<button data-auf="${k}" class="${ja}"><b>${C.name(q,k)}</b>${eur(p)}</button>`,k);continue}
   const v=Math.floor(o.vorrat),voll=o.n>=C.VOLL,nam=s.stufe>1?`<h3>${C.name(q,k)}</h3>`:'',ring=`<span class="ring${voll?' voll':''}" style="--u:${o.n/C.VOLL}">${voll?ST:`<span>${o.n}</span>`}</span>`;let wg='';if(!q.auto){q.wagen.forEach(w=>{if(w.ziel===k&&w.z!=='zurueck'&&w.z!=='heim')wg+=wagenZ()});if(q.order.includes(k))wg+=wagenZ().replace('<svg','<svg class="m"')}
   // mit Fahrer ist das ganze Schild der Ausbau-Knopf, ohne Fahrer schickt die obere Hälfte einen Wagen
   const e=q.auto?pin(k,voll?'ganz':'eins',`${nam}<button class="hoch ${ja}" data-auf="${k}"><i></i>${ring}${p?`<span>${eur(p)}</span>`:''}</button>`,k):pin(k,'',`${nam}<button data-los="${k}" class="${v<1&&o.schl>3&&!wg?'leer':''}">${ring}${FL}<span class="z">${v}</span></button>${p?`<button class="hoch ${ja}" data-auf="${k}"><i></i>${PF}<span>${eur(p)}</span></button>`:''}<span class="wg">${wg}</span>`,k);
   if(p&&!ja){if(e.html2!==e.h){e.html2=e.h;e.bal=e.in.querySelector('.hoch');e.bal.pv=null}stand(e.bal,g,p)}if(!aufKugel())W.regal(k,v)}
  if(C.offen(q).length&&!q.auto){const e=pin('q'+s.stufe,'q',`${FL}<span>${Math.floor(q.lager)}</span>`,quelle())}}
 for(const k in pins){const e=pins[k];if(!e.da){e.remove();delete pins[k]}else e.classList.toggle('fern',!!e.fern)}
 ordnen()}
welt.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();if(!laeuft||film||frage)return;const d=b.dataset;if(d.bau)bau(d.bau);else if(d.auf)ausbau(d.auf);else if(d.los)Q().auto?ausbau(d.los):tipp(d.los)});

// ---------- Kopf und Fuß ----------
let zeig=0;const set=(e,h)=>{if(e.h===h)return false;e.h=h;e.innerHTML=h;return true};
function kopf(){const d=s.geld-zeig;zeig=Math.abs(d)<1?s.geld:zeig+d*.22;set($('geld'),eur(zeig));const q=Q(),n=C.summe(q),N=C.soll(q),z=$('ziel'),b=C.bereit(s);z.classList.toggle('voll',b);z.hidden=!q.werk||!n;
 const t=b?(s.stufe===5?'Einmal um die Welt':s.stufe?'Weiter raus':'Ab in die Stadt'):`Ausbau ${n} von ${N}`;if(z.children[1].textContent!==t)z.children[1].textContent=t;z.children[0].style.transform=`scaleX(${n/N})`;
 const K3=[['wagen',C.wagenPreis(q),wagenZ(),WAGEN[s.stufe]],['werk',C.werkPreis(q),s.stufe?FA:KU,'Mehr Limo'],['fahrer',C.fahrerPreis(q),FR,s.stufe>3?'Pilot':'Fahrer']];let h='';if(n&&(tipps>0||n>1))for(const[k,p,i,t]of K3)if(p)h+=`<button class="kauf ${s.geld>=p?'ja':''}" data-k="${k}"><i></i>${i}<span>${t}</span><small>${eur(p)}</small></button>`;
 set($('fuss'),h);let i=0;for(const[,p]of K3)if(p&&h)stand($('fuss').children[i++],s.geld,p);$('fuss').classList.toggle('aus',!h||!!film||frage);
 const x=$('doppelt');x.hidden=!(s.doppelt>0);if(s.doppelt>0){const t='Alles doppelt '+Math.ceil(s.doppelt)+' s';if(x.textContent!==t)x.textContent=t}}
$('fuss').addEventListener('pointerdown',e=>{const b=e.target.closest('.kauf');if(!b||!laeuft||film||frage)return;const k=b.dataset.k,ok=k==='wagen'?C.kaufWagen(s):k==='werk'?C.kaufWerk(s):C.kaufFahrer(s);if(!ok)return nein(b);ton('hammer');ton('muenze');if(k==='fahrer'){ton('sieg',.7);sagt('Ab jetzt fahren sie von allein.',4)}staub(quelle(),s.stufe?3:.7);store()});
const nein=e=>{ton('nein');e&&e.animate&&(e.in||e).animate([{translate:'0'},{translate:'-6px'},{translate:'6px'},{translate:'-3px'},{translate:'0'}],{duration:240})};
let sagtT=0;const sagt=(t,dauer=99)=>{const e=$('sagt');if(!t){e.classList.add('aus');sagtT=0;return}e.textContent=t;e.classList.remove('aus');sagtT=dauer};
const staub=(k,g)=>{if(aufKugel()||!W.ORT[k])return;const w=W.ORT[k],m=s.stufe===2?9:g;for(let i=0;i<8;i++)W.puff(w.stand[0]+(Math.random()*4-2)*m,m*.7,w.stand[1]+(Math.random()*4-2)*m,m,m,1)};

// ---------- Handgriffe ----------
const breit=()=>[1,2.600,9][s.stufe];
function bau(k){if(!C.bauWerk(s,k))return nein(pins[k]);ton('hammer');ton('platz',.8);W.zeigStand(k);W.schatten();sagt('');store()}
function ausbau(k){const q=Q(),n=C.ausbau(s,k);if(!n)return C.kosten(q,k)?nein(pins[k]):0;
 if(n===1){ton('hammer');ton('platz',.8);if(aufKugel())K.oeffne(k);else{W.zeigStand(k);W.strecke(s.stufe+k,C.pfad(q,k),breit())}if(C.offen(q).length===1){C.schick(s,k);sagt('')}}
 else{const z=C.ZIEL3.includes(n);ton('hammer',.7,1+n*.04);if(!aufKugel())W.wachs(k,n);staub(k,s.stufe?3:.5);const[x,y]=punkt(k,.4);if(z){ton('sieg',.8);muenze(x,y,12);zahl(x,y-30,n===10?'Fertig!':'+35 % je Flasche',1)}}
 store()}
function tipp(k){const r=C.schick(s,k);if(r==='los'){ton('anschub',.8);tipps++}else if(r==='merk'){ton('plopp',.7);tipps++}else ton('plopp',.4,.8);if(tipps===1)sagt('');const e=pins[k];if(e)e.in.animate([{scale:1},{scale:1.080},{scale:1}],{duration:180})}
// Tipp neben das Schild trifft den nächsten Platz; die ganze Erde lässt sich drehen
let zug=null;$('cv').addEventListener('pointerdown',e=>{zug={x:e.clientX,y:e.clientY,w:0}});
addEventListener('pointermove',e=>{if(!zug)return;const d=e.clientX-zug.x;zug.w+=Math.abs(d);zug.x=e.clientX;if(s.stufe===5&&laeuft&&!film&&!frage)K.ziehen(d)});
addEventListener('pointerup',e=>{const z=zug;zug=null;if(!z||z.w>10||!laeuft||film||frage||!Q().werk||Q().auto)return;let b=null,bd=70;for(const k of C.offen(Q())){const p=punkt(k,.2),d=Math.hypot(p[0]-e.clientX,p[1]-e.clientY);if(d<bd){bd=d;b=k}}if(b)tipp(b)});addEventListener('pointercancel',()=>zug=null);
$('ziel').addEventListener('pointerdown',()=>{if(laeuft&&!film&&!frage&&C.bereit(s))hinauf()});

// ---------- Ereignisse aus dem Kern ----------
const samm={};let neben=0,nebenT=3;
function ev(k,a,b,c){
 if(k==='kunde')W.kunde(a);else if(k==='kauf'){if(!s.stufe)for(let i=0;i<c;i++)W.gekauft(a);const q=samm[a]||(samm[a]={n:0,t:0});q.n+=b}
 else if(k==='nebenbei')neben+=b;
 else if(k==='an'){ton('stell',.6);staub(a.ziel,s.stufe?2:.45)}
 else if(k==='ab')ton('klirr',.3);
 else if(k==='stoss')ton(a==='bahnhof'?'horn':'stell',.3)}
const fl=$('flug');
function verkaufTakt(dt){const q=Q();for(const k in samm){const m=samm[k];m.t-=dt;if(m.n>0&&m.t<=0&&q.o[k]){m.t=1.100;const[x,y]=punkt(k,.3);zahl(x+30,y,'+'+kurz(m.n));muenze(x,y,1);ton('kasse',.32,1+Math.min(.5,q.o[k].kette/C.last(q)*.5));m.n=0}}
 if((nebenT-=dt)<0){nebenT=3;if(neben>0){const p=aufKugel()?punkt('heim',0):W.schirm(W.ORT[s.stufe===1?'strasse':'stadt'].stand[0],W.ORT.strasse.stand[1],0);zahl(p[0],p[1],'+'+kurz(neben));neben=0}}}
function zahl(x,y,t,gross){if(fl.childElementCount>40)return;const e=document.createElement('b');e.textContent=t;if(gross)e.style.fontSize='26px';fl.append(e);x=Math.max(8,Math.min(innerWidth-e.offsetWidth-8,x));e.animate([{transform:`translate(${x}px,${y}px) scale(.6)`,opacity:0},{transform:`translate(${x}px,${y-16}px) scale(1.1)`,opacity:1,offset:.2},{transform:`translate(${x}px,${y-46}px)`,opacity:0}],{duration:gross?1900:1000}).onfinish=()=>e.remove()}
function muenze(x,y,n){const z=$('geld').getBoundingClientRect(),X=z.left+z.width/2,Y=z.top+z.height/2;for(let i=0;i<n;i++){if(fl.childElementCount>50)return;const e=document.createElement('i');fl.append(e);const ax=x+(Math.random()-.5)*50*(n>5?2.500:1),ay=y-20-Math.random()*30*(n>5?2.500:1);e.animate([{transform:`translate(${x}px,${y}px) scale(.4)`},{transform:`translate(${ax}px,${ay}px)`,offset:.28,easing:'cubic-bezier(.5,0,.9,.6)'},{transform:`translate(${X}px,${Y}px) scale(.7)`}],{duration:620+i*50,easing:'ease-out'}).onfinish=()=>{e.remove();const g=$('geld');g.classList.remove('pop');void g.offsetWidth;g.classList.add('pop')}}}
const blatt=h=>{frage=true;const e=$('frage');e.innerHTML=h;e.hidden=false;return e},blattZu=()=>{frage=false;$('frage').hidden=true};
function wahlAuf(){const w=C.STUFE[s.stufe].wahl,k=x=>`<button class="wahl" data-x="${x}">${w[x][0]}<small>${w[x][1]}</small></button>`;ton('land',.35);const e=blatt(`<h2 style="margin-bottom:12px">${w.t}</h2><div>${k('a')}${k('b')}</div>`);e.querySelectorAll('.wahl').forEach(b=>b.onclick=()=>{C.waehle(s,b.dataset.x);ton('sieg',.7);blattZu();store()})}

// ---------- Zitronenballon: schwebt vorbei, antippen lohnt sich ----------
const ba=$('ballon');ba.innerHTML=BA;let bT=22,bF=null,bN=0;
function ballon(dt){if(!bF){if((bT-=dt)<0&&C.offen(Q()).length){bF={t:0,y:.32+Math.random()*.25,r:Math.random()<.5};ba.hidden=false}else return}
 bF.t+=dt;const k=bF.t/13,x=(bF.r?1-k:k)*(innerWidth+110)-98,y=innerHeight*bF.y+Math.sin(bF.t*1.300)*16;ba.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(Math.sin(bF.t*1.700)*5).toFixed(1)}deg)`;if(k>1)bWeg()}
const bWeg=()=>{bF=null;ba.hidden=true;bT=22+Math.random()*14};
ba.addEventListener('pointerdown',e=>{e.stopPropagation();if(!bF||!laeuft||film||frage)return;const r=ba.getBoundingClientRect(),x=r.left+43,y=r.top+40;bWeg();ton('plopp');ton('sieg',.7);muenze(x,y,14);if(++bN%3===0){s.doppelt=20;zahl(x,y,'Alles doppelt!',1)}else{const g=Math.max(s.eink*16,C.STUFE[s.stufe].f*14);s.geld+=g;zahl(x,y,'+'+eur(g),1)}store()});

// ---------- Hinauf: eine Fahrt ohne Schnitt, immer weiter raus ----------
const ANSICHT=[{x:-8,z:-7,w:37,n:52},{x:3,z:-9,w:184,n:56},{x:-8,z:-22,w:680,n:62}];
function hinauf(){if(s.stufe===1&&!s.heim)return vonWo();if(!C.hoch(s,liste||[]))return;sagt('');ton('land');fl.replaceChildren();if(bF)bWeg();for(const k in samm)delete samm[k];neben=0;s.doppelt=0;$('doppelt').hidden=true;
 $('ziel').hidden=true;$('fuss').classList.add('aus');welt.classList.add('aus');if(s.fertig)return schluss();
 const da=t=>{film=null;welt.classList.remove('aus');if(t)sagt(t,7);store()};
 if(s.stufe<3){film={takt(){}};W.fahr(ANSICHT[s.stufe],s.stufe===1?7.500:6.500,()=>{W.leer();da(s.stufe===1?'Wohin mit der Fabrik?':'')});if(s.stufe===2)K.laden();return}
 if(s.stufe>3){const a={...K.s};K.bauen(Q(),true);K.setzB(a);film={kugel:1,takt(){}};K.fahr(K.ziel(Q()),5.500,()=>da());return}
 // vom Land durch die Wolken zur Erdkugel
 K.laden();K.lichter(liste||[]);const we=$('weiss');we.style.background='#f4f8fc';W.fahr({w:5200,n:86,x:20,z:-20},7);
 film={t:0,takt(dt){this.t+=dt;const t=this.t;if(this.kugel){this.w+=dt;we.style.opacity=Math.max(0,1-this.w/1.500);return}we.style.opacity=Math.max(0,Math.min(1,(t-4.700)/1.500));
  if(t>6.300&&(K.da||t>16)){this.kugel=1;this.w=0;K.bauen(Q());const z=K.ziel(Q());K.setzB({lo:Q().start[0],la:Q().start[1],h:.07});K.fahr(z,4.800,()=>{we.style.opacity=0;da()})}}}}
function vonWo(){const e=blatt('<h2>Von wo aus weiter?</h2><p>Dein Standort bleibt auf diesem Gerät.</p><div><button class="kn zart">München</button><button class="kn">Mein Standort</button></div>'),[m,d]=e.querySelectorAll('button');
 const los=h=>{s.heim=h;blattZu();hinauf()};m.onclick=()=>{ton('tipp');orte.then(()=>los(C.HEIM.slice()))};
 d.onclick=()=>{ton('tipp');d.disabled=m.disabled=true;d.textContent='Moment …';const fehl=()=>{d.remove();m.disabled=false;e.querySelector('p').textContent='Der Standort ist nicht freigegeben.';m.className='kn';m.textContent='Dann ab München'};if(!navigator.geolocation)return fehl();
  navigator.geolocation.getCurrentPosition(p=>orte.then(l=>{const lo=p.coords.longitude,la=Math.max(-60,Math.min(66,p.coords.latitude));los([+lo.toFixed(2),+la.toFixed(2),C.naechster(lo,la,l)])}),fehl,{timeout:9000,maximumAge:6e5})}}
function schluss(){try{localStorage.removeItem(KEY)}catch(e){}ton('sieg');$('kopf').style.opacity=0;film={kugel:1,takt(dt){K.ziehen(-dt*22)}};K.fahr({h:6.900,la:18},5);const m=Math.round(s.t/60),e=$('ende');e.innerHTML=`<h2>Einmal um die Welt</h2><p>${kurz(s.verkauft)} Flaschen in ${m} Minuten</p><div class="luft"></div><button class="kn gold">Nochmal von vorn</button>`;setTimeout(()=>e.classList.add('an'),2500);e.querySelector('button').onclick=()=>location.reload()}

// ---------- Start ----------
function auf(){for(const q of s.st.slice(0,3)){if(q.werk&&q.i===1)W.zeigStand(q.werk,true);for(const k of C.offen(q)){W.zeigStand(k,true);W.wachs(k,q.o[k].n,true);W.strecke(q.i+k,C.pfad(q,k),[1,2.600,9][q.i])}}
 Object.assign(W.blick,ANSICHT[Math.min(2,s.stufe)]);if(s.stufe){W.U.uR.value=s.stufe>1?700:300;W.schatten()}if(s.stufe>1)K.laden();if(aufKugel()){K.bauen(Q());orte.then(l=>K.lichter(l))}zeig=s.geld}
function los(){laeuft=true;$('start').hidden=true;const q=Q();if(!C.offen(s.st[0]).length)sagt('Wo stellst du deinen Stand auf?');else if(!q.werk)sagt('Wohin mit der Fabrik?');tipps=C.summe(s.st[0])>2?1:0;for(const id of['kopf','ziel','welt'])$(id).style.opacity='';
 if(gab&&s.zeit&&q.auto){const dt=Math.min(7200,(Date.now()-s.zeit)/1000),g=s.eink*dt*.5;if(dt>60&&g>1){s.geld+=g;sagt('Inzwischen verdient: '+eur(g),6);ton('kasse')}}}
function start(){for(const id of['kopf','ziel'])$(id).style.opacity=0;const e=$('start');e.hidden=false;e.innerHTML=`<h1>Welt&shy;konzern</h1><p>Vom Limostand nach ganz oben</p><div class="luft"></div>${gab?'<button class="kn" id="w">Weiterspielen</button><button class="kn zart" id="n" style="margin-top:12px">Neues Spiel</button>':'<button class="kn" id="w">Losspielen</button>'}`;
 $('w').onclick=()=>{window.Sound&&Sound.start&&Sound.start();ton('tipp');los()};if(gab)$('n').onclick=()=>{try{localStorage.removeItem(KEY)}catch(e){}location.reload()}}
$('back').onclick=()=>{store();if(parent!==window)parent.postMessage('spielkiste:home','*');else location.href='../index.html'};if(window.Sound&&Sound.button)Sound.button($('snd'));

// ---------- Schleife ----------
let spar=0;
function takt(dt){if(sagtT&&sagtT<90&&(sagtT-=dt)<=0)sagt('');
 if(film)film.takt(dt);const spielt=laeuft&&!film&&!frage;
 if(spielt){for(let r=dt;r>1e-4;r-=.05)C.takt(s,Math.min(.05,r),ev);if(C.frageDa(s)&&!C.bereit(s))wahlAuf();ballon(dt);
  if(!s.stufe&&tipps===0&&$('sagt').classList.contains('aus')&&C.offen(Q()).length===1&&Q().wagen[0].z==='heim')sagt('Tipp auf den Stand, dann kommt Nachschub.')}
 if(film?film.kugel:aufKugel()){K.takt(dt,film?{i:film.fertig?0:5}:Q());K.malen(W.ren)}else{W.takt(s,frage?0:dt);W.malen()}
 if(laeuft&&!film&&!s.fertig){schilder();kopf();if(!frage)verkaufTakt(dt)}
 if((spar+=dt)>4){spar=0;store()}}
const groesse=()=>{W.groesse(96,laeuft?70:0);K.groesse(innerWidth,innerHeight);for(const k in pins)pins[k].b=0;if(s&&aufKugel()&&!film)K.setzB(K.ziel(Q()))};
addEventListener('resize',groesse);
if(!s)s=C.neu();auf();groesse();
// Startbild und Kugel vorab einmal zeichnen, sonst stockt die erste Fahrt
K.takt(.01,Q());K.malen(W.ren);if(!aufKugel()){W.takt(s,.01);W.malen()}start();
window.TEST={takt,get s(){return s},C,W,K,bau,ausbau,tipp,hinauf,get film(){return film},setz(o){Object.assign(s,o)}};
setTimeout(()=>{$('lade').classList.add('weg');setTimeout(()=>$('lade').remove(),600)},250);
if(!HALT){let l=0;const b=t=>{requestAnimationFrame(b);const dt=Math.min(.1,(t-l)/1000||.016);l=t;if(!document.hidden)takt(dt)};requestAnimationFrame(b)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)store()});
})();
