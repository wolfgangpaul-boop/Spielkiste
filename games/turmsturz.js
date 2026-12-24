// Turmsturz: Ablauf, Bedienung, Klang. Gerechnet wird in turmsturz-kern.js, gezeigt in turmsturz-welt.js.
(async()=>{
'use strict';
await RAPIER.init();
const K=TurmsturzKern,{DT,WELTEN,HAND}=K,$=id=>document.getElementById(id),greif=$('greif');
const KEY='spielkiste.turmsturz.'+(localStorage.getItem('spielkiste.profile')||'').replace(/"/g,'');
let save={level:1,max:1,stars:{},neu:{}};try{const s=JSON.parse(localStorage.getItem(KEY));if(s)save={...save,...s}}catch(e){}
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}if(parent!==window)parent.postMessage({t:'spielkiste:save',game:'turmsturz',save,score:save.max-1},'*')};
const gl=document.createElement('canvas');gl.id='gl';document.body.prepend(gl);
let W3;try{W3=new TurmsturzWelt.Welt(gl)}catch(e){$('lade').innerHTML='<b style="color:#fff;font-size:19px;padding:24px;text-align:center">Dieses Gerät kann die 3D-Bilder leider nicht zeigen.</b>';$('lade').style.pointerEvents='auto';return}
const ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- Klang: Aufnahmen aus sfx/igel, tiefes Rumpeln selbst erzeugt ----------
let ac=null,aus=null;const stumm=()=>{try{return /"mode":2/.test(localStorage.getItem('spielkiste.sound')||'')}catch(e){return false}};
function A(){if(stumm())return null;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(!aus){aus=ac.createDynamicsCompressor();aus.threshold.value=-16;aus.ratio.value=5;aus.attack.value=.002;aus.release.value=.16;const g=ac.createGain();g.gain.value=1.35;aus.connect(g).connect(ac.destination)}if(ac.state==='suspended')ac.resume();return ac}catch(e){return null}}
const SB={};let geladen=false;function laden(){if(geladen)return;const a=A();if(!a)return;geladen=true;for(const n of['holz','holz-bruch','stein','stein-bruch','eis','eis-bruch','abschuss','spannen','knall'])for(let i=1;i<=3;i++)fetch('../sfx/igel/'+n+'-'+i+'.mp3').then(r=>r.ok?r.arrayBuffer():null).then(b=>b&&a.decodeAudioData(b,d=>{(SB[n]=SB[n]||[]).push(d)},()=>{})).catch(()=>{})}
const zul={};function ton(n,v,rate){const a=A(),L=SB[n];if(!a||!L||!L.length||v<.03)return;const t=a.currentTime;if(zul[n]&&t-zul[n]<.05)return;zul[n]=t;const s=a.createBufferSource(),g=a.createGain();s.buffer=L[Math.random()*L.length|0];s.playbackRate.value=(rate||1)*(.92+Math.random()*.16)*(zeit<.6?.8:1);g.gain.value=Math.min(1,v);s.connect(g).connect(aus);s.start(t)}
let rausch=null;function rumms(v,f,l){const a=A();if(!a)return;const t=a.currentTime;if(zul.r&&t-zul.r<.07)return;zul.r=t;if(!rausch){rausch=a.createBuffer(1,a.sampleRate*1.4,a.sampleRate);const d=rausch.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){b=b*.97+(Math.random()*2-1)*.03;d[i]=b*9}}
 const n=a.createBufferSource(),q=a.createBiquadFilter(),g=a.createGain();n.buffer=rausch;q.type='lowpass';q.frequency.value=f*3.2;g.gain.setValueAtTime(v*.8,t);g.gain.exponentialRampToValueAtTime(.001,t+l);n.connect(q).connect(g).connect(aus);n.start(t);n.stop(t+l);
 const o=a.createOscillator(),h=a.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.42,t+l*.6);h.gain.setValueAtTime(v*.75,t);h.gain.exponentialRampToValueAtTime(.001,t+l*.75);o.connect(h).connect(aus);o.start(t);o.stop(t+l)}

// Sperrklinke beim Spannen, Wusch beim Wurf, Geröll beim Einsturz
function klick(p){const a=A();if(!a)return;const t=a.currentTime,o=a.createOscillator(),g=a.createGain(),q=a.createBiquadFilter();o.type='square';o.frequency.setValueAtTime(230+p*210,t);o.frequency.exponentialRampToValueAtTime(90,t+.035);q.type='bandpass';q.frequency.value=900+p*700;q.Q.value=1.6;g.gain.setValueAtTime(.34,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);o.connect(q).connect(g).connect(aus);o.start(t);o.stop(t+.06)}
function luft(v,f0,f1,l){const a=A();if(!a)return;const t=a.currentTime,b=a.createBuffer(1,a.sampleRate*l,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const n=a.createBufferSource(),q=a.createBiquadFilter(),g=a.createGain();n.buffer=b;q.type='bandpass';q.Q.value=1.1;q.frequency.setValueAtTime(f0,t);q.frequency.exponentialRampToValueAtTime(f1,t+l*.8);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(v,t+l*.25);g.gain.exponentialRampToValueAtTime(.001,t+l);n.connect(q).connect(g).connect(aus);n.start(t)}
// Eisen auf Stein: verstimmte Obertöne, die schnell verklingen
function glocke(){const a=A();if(!a)return;const t=a.currentTime;for(const[f,v,l]of[[196,.3,.9],[437,.2,.6],[741,.13,.42],[1180,.08,.25]]){const o=a.createOscillator(),g=a.createGain();o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+l);o.connect(g).connect(aus);o.start(t);o.stop(t+l)}}
function geroell(m,n){for(let i=0;i<n;i++)setTimeout(()=>{ton(m,.5-.05*i,.75+Math.random()*.7)},90+i*(70+Math.random()*80))}
const brumm=m=>{try{!ruhig&&navigator.vibrate&&navigator.vibrate(m)}catch(e){}};

// ---------- Zustand ----------
let kino=0,kinoT=0,kinoG=0,kritisch=0,wurfNr=0,schwenk=0,endeT=0,L=null,sim=null,level=1,stand='bereit',vorrat=[],i0=0,art=null,ziel=null,zug=null,tipp=null,wurfT=9,offen=null,zeit=1,starr=0,lupe=0,lupeWert=1,acc=0,letzt=0,started=false,pause=false,nah=0,wuerfe=[],schritte=0,getroffen=false,unterT=false,stoesse=0,altH=0,neuS=false,pech=0,ende=0;const GB=a=>'../art/turmsturz/c-'+a+'.webp?v=8';
const frei=n=>n>=1e7;let fcfg={g:0,w:1,sc:0};
function ev(e,u,F){
 if(e==='stoss'){const v=Math.min(1,F/2600),m=u.m==='glas'?'eis':u.m==='stein'||u.m==='dach'?'stein':'holz';if(F>160)ton(m,.18+v*.8,u.m==='stein'?.85:1);if(F>900)rumms(Math.min(1,.3+v),58,.6);if(F>700)W3.wackel=Math.min(26,W3.wackel+3+v*9);if(F>300&&stoesse++<7){const tief=u.y<1.3;W3.staub(u.x,tief?.25:u.y-u.h/2,u.z,.45+v*.75,{n:tief?4:2,v:1.2+v*1.6,l:tief?1.3:.7,a:.62})}if(F>1500&&u.m!=='glas')W3.splittern(u,3,.55)}
 else if(e==='treffer'){W3.wackel=Math.max(W3.wackel,u.art==='kugel'?34:24);rumms(1,66,.9);if(u.art==='kugel')glocke();if(u.feuer)luft(.7,900,240,.8);ton('stein-bruch',1,u.art==='drei'?1.05:.75);ton('holz',1,.7);W3.staub(u.x,u.y,u.z+.3,.95,{n:11,v:3.2,a:.7});W3.splittern({x:u.x,y:u.y,z:u.z+.3,m:'stein',q:[0,0,0,1]},9,1);if(!getroffen){getroffen=true;starr=kino?.13:.075;W3.stoss=kino?.4:1;lupe=.5;lupeWert=.22;brumm(45);geroell('stein',5)}}
 else if(e==='weg'){if(u.ku){if(u.knall)knall(u);return}if(u.m==='tnt'){knall(u);return}if(Math.abs(u.x)>15||Math.abs(u.z)>12)return;const m=u.m==='glas'?'eis':u.m==='stein'?'stein':'holz';ton(m+'-bruch',.95);W3.splittern(u,u.m==='glas'?16:13,1);W3.staub(u.x,u.y,u.z,.75,{n:5,v:1.6})}
 else if(e==='brand'){luft(.28,1400,420,.5);W3.staub(u.x,u.y,u.z,.5,{n:2,v:1,a:.4})}
 else if(e==='fahne'){Sound.play('ding',{rate:.9+.12*(sim?sim.F.filter(f=>!f.da).length:0)});brumm(18);W3.sternregen(u.u.x,u.u.y+u.u.h/2+.8,u.u.z+.3,7);zeigFahnen()}
 else if(e==='boden'){rumms(.8,66,.6);W3.staub(u.x,.2,u.z,.7,{n:6,v:2})}}
function knall(u){ton('knall',1,.8);zul.r=0;rumms(1,46,1.6);W3.wackel=58;W3.stoss=1.5;starr=Math.max(starr,.06);brumm([30,20,90]);geroell('holz',6);W3.bumm(u.x,u.y,u.z);lupe=Math.max(lupe,.34);lupeWert=.3;const b=document.body;if(!ruhig)b.animate&&gl.animate([{filter:'brightness(1.35)'},{filter:'none'}],{duration:110})}

function lade(n){level=n;if(!frei(n))save.level=n;if(frei(n)){const D=globalThis.TurmsturzDaten,b=HAND+1+(n%Math.max(1,D.length-HAND));L=K.level(b);L.n=n;L.sc=fcfg.sc;const g=['','stein','fass','drei','kugel','feuer'][fcfg.g],z=[L.par,L.par+2,L.par+4][fcfg.w];L.muni=Array.from({length:z},(_,i)=>g||L.muni[i%L.muni.length])}else L=K.level(n);
 if(sim)sim.frei();sim=new K.Sim(L,ev);W3.baue(L,sim);vorrat=L.muni.slice();i0=0;art=vorrat[0];stand='bereit';ziel=zug=tipp=offen=null;wurfT=9;zeit=1;lupe=0;acc=0;nah=0;wuerfe=[];schritte=0;ende=0;unterT=false;schwenk=1;kritisch=0;kinoG=0;kinoAus();denkt=0;tipps=0;Tipps.show($('hint'),Tipps.MAX);
 $('lvl').textContent=frei(n)?'Freies Spiel':'Level '+n;$('win').hidden=$('lose').hidden=true;zeigVorrat();zeigFahnen();if(started)hinweise()}
function zeigFahnen(){const v=$('fahnen'),n=sim.F.length;if(v.children.length!==n)v.replaceChildren(...sim.F.map(()=>document.createElement('i')));const um=sim.F.filter(f=>!f.da).length;[...v.children].forEach((e,i)=>e.className=i<um?'um':'');v.setAttribute('aria-label',`Noch ${n-um} Fahnen`)}
function zeigVorrat(){const v=$('vorrat');if(v.dataset.k!==vorrat.join()+level){v.dataset.k=vorrat.join()+level;v.replaceChildren(...vorrat.map(a=>{const i=new Image();i.alt='';i.src=GB(a);return i}))}
 [...v.children].forEach((e,i)=>e.onclick=()=>tausche(i));[...v.children].forEach((e,i)=>{e.className=i<i0?'weg':i===i0&&stand!=='gewonnen'?'da':''});v.setAttribute('aria-label',`Noch ${vorrat.length-i0} Würfe`)}
// Antippen legt ein anderes Geschoss in den Löffel
function tausche(i){if(stand!=='bereit'||zug||i<=i0||vorrat[i]===vorrat[i0])return;[vorrat[i0],vorrat[i]]=[vorrat[i],vorrat[i0]];art=vorrat[i0];tipp=null;denkt=0;ton('holz',.6,1.2);brumm(10);zeigVorrat()}
const SAG={fass:'Das Pulverfass knallt beim ersten Treffer.',drei:'Jetzt fliegen drei Steine auf einmal.',kugel:'Die Eisenkugel fliegt flach und bricht sogar Stein.',feuer:'Die Feuerkugel steckt Holz in Brand.',glas:'Glas zerspringt sofort.',tnt:'Triff das rote Fass im Turm.'};
function hinweise(){if(!window.Coach)return;if(!Coach.seen('turmsturz')){Coach.run('turmsturz',[{id:'wurf',tip:'bottom',text:'Zieh das Katapult nach unten und lass los. Alle Fahnen müssen fallen.'}]);return}
 save.neu=save.neu||{};const k=[...new Set(vorrat),...L.teile.map(o=>o.m)].find(a=>SAG[a]&&!save.neu[a]);if(k){save.neu[k]=1;store();setTimeout(()=>toast(SAG[k],4200),500)}}
let tt=0;function toast(t,ms){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),ms||3000)}

// ---------- Zielen: irgendwo hinlegen, zurückziehen, loslassen ----------
greif.addEventListener('pointerdown',e=>{if(!started||pause)return;A();laden();if(kino){kinoAus();return}if(stand!=='bereit'||zug||!art)return;$('toast').classList.remove('on');const H=innerHeight,W=innerWidth;zug={id:e.pointerId,x:e.clientX,y:e.clientY,py:Math.max(95,Math.min(H*.32,300,H-e.clientY-12)),px:Math.min(170,W*.34)};try{greif.setPointerCapture(e.pointerId)}catch(_){}});
greif.addEventListener('pointermove',e=>{if(!zug||e.pointerId!==zug.id)return;const dx=e.clientX-zug.x,dy=e.clientY-zug.y,p=Math.max(0,Math.min(1,(dy-14)/zug.py));
 if(dy<14){ziel=null;zug.p=0;return}const X=L.bx+1.3;ziel=[Math.max(-X,Math.min(X,-dx/zug.px*X)),.35+p*(L.top+.4)];zug.p=p;const r=Math.floor(p*12);if(r!==zug.r){if(zug.r!=null||r){klick(p);brumm(7)}if(r>(zug.r||0)&&r%4===1)ton('spannen',.4,.75+p*.45);zug.r=r}});
const los=e=>{if(!zug||e&&e.pointerId!==zug.id)return;const z=ziel;zug=null;ziel=null;if(z&&e)werfen(z[0],z[1])};
greif.addEventListener('pointerup',los);greif.addEventListener('pointercancel',()=>{zug=null;ziel=null});
function werfen(x,h){if(stand!=='bereit'||!art)return;stand='wurf';offen=[x,h,art];wurfT=0;tipp=null;denkt=0;getroffen=false;altH=sim.hoch();ton('abschuss',1,.8);rumms(1,78,.5);luft(.5,350,1900,.55);brumm(28);W3.wackel=11;W3.stoss=-.55;for(const s of[-1,1])W3.staub(s*.9,.2,14.6,.42,{n:4,v:1.2,a:.5});W3.spiel.wurfZ=[x,h];if(window.Coach)Coach.did('wurf')}
function trifft(x,y,z){if(z>L.bz+2.5)return null;for(const u of sim.D){if(u.tot)continue;const dx=x-u.x,dy=y-u.y,dz=z-u.z;if(dx*dx+dy*dy+dz*dz>(u.w*u.w+u.h*u.h+u.d*u.d)/4+.8)continue;const[a,b,c,w]=u.q,ix=w*dx-b*dz+c*dy,iy=w*dy-c*dx+a*dz,iz=w*dz-a*dy+b*dx,iw=a*dx+b*dy+c*dz,X=ix*w+iw*a+iy*c-iz*b,Y=iy*w+iw*b+iz*a-ix*c,Z=iz*w+iw*c+ix*b-iy*a,r=.3;if(Math.abs(X)<u.w/2+r&&Math.abs(Y)<u.h/2+r&&Math.abs(Z)<u.d/2+r)return u}return null}

// ---------- Tipp ----------
let rechner=null,denkt=0,tnr=0,tipps=0;
function helfer(){if(!rechner)try{rechner=new Worker('turmsturz-tipp.js?v=8');rechner.onmessage=e=>{if(e.data.vor){if(e.data.id===wurfNr&&e.data.krit&&stand==='flug')kritisch=1;return}if(e.data.id!==denkt)return;denkt=0;if(stand==='bereit'&&e.data.best)zeigTipp([e.data.best.x,e.data.best.h])}}catch(e){}return rechner}
const folge=()=>wuerfe.map((q,i)=>[...q.slice(0,3),(i+1<wuerfe.length?wuerfe[i+1][3]:schritte)-q[3]]);
function tippen(){if(stand!=='bereit'||denkt)return;if(tipp)return toast('Zieh, bis deine Punkte auf der goldenen Bahn liegen.');if(tipps>=Tipps.MAX){Sound.play('bump');toast(Tipps.text);return}Sound.play('tap');
 if(!wuerfe.length&&L.tipp&&!frei(level)&&art===L.muni[0])return zeigTipp(L.tipp);
 if(!helfer())return;
 denkt=++tnr;toast('Mal sehen …',5000);rechner.postMessage({id:denkt,L,w:folge(),art,ms:3500})}
function zeigTipp(z){tipps++;Tipps.show($('hint'),Tipps.MAX-tipps);tipp=z;Sound.play('ding');toast('Zieh, bis deine Punkte auf der goldenen Bahn liegen.',4500)}

// ---------- Ablauf ----------
// Entscheidender Treffer: kurz vor dem Aufprall wird es langsam, die Kamera fährt tief und nah um den Turm. Antippen beendet das
function kinoAn(){if(kino||ruhig)return;kino=1;kinoT=0;document.body.classList.add('kino');luft(.4,240,90,1.1)}
function kinoAus(){if(!kino)return;kino=0;document.body.classList.remove('kino')}
function kinoLauf(dt){if(kritisch&&!kino&&stand==='flug'){const u=sim.K[sim.K.length-1];if(u&&(u.tot||u.traf||u.z<L.bz+3.4)){kritisch=0;kinoAn()}}
 if(kino){kinoT+=dt;const traf=sim.treffer>0;lupe=0;const z=!traf?.3:kinoT<1.9?.2:.42;zeit+=(z-zeit)*Math.min(1,dt*14);if(kinoT>3.9||stand==='gewonnen'&&kinoT>2.6&&sim.t-endeT>1)kinoAus()}
 kinoG+=((kino?1:0)-kinoG)*Math.min(1,dt*(kino?5.5:3))}
function schritt(){schritte++;stoesse=Math.max(0,stoesse-.5);sim.schritt();if(stand!=='flug'&&stand!=='gewonnen')return;const s=sim;
 // Sackt der Bau schnell, quillt unten eine Wolke heraus
 if(schritte%5===0){const f=(altH-s.hoehe)*12;altH=s.hoehe;if(f>2.2){const w=Math.min(1,f/9);for(let i=0;i<2+w*3;i++){const a=Math.random()*7;W3.staub(Math.cos(a)*(L.bx+.2),.35,Math.sin(a)*(L.bz+.3),.8+w*.7,{n:2,v:1.8+w*2,l:1.5,a:.55})}W3.wackel=Math.min(30,W3.wackel+w*7);if(w>.45){rumms(w,50,.9)}}}
 if(stand!=='flug')return;
 if(!s.offen){if(!unterT){unterT=true;lupe=Math.max(lupe,.6);lupeWert=.28;endeT=s.t}if(s.t-endeT>.55)return gewonnen();return}
 if(s.seit>1.25&&!s.fliegt()&&(s.still>12||s.seit>(i0<vorrat.length?3.6:7.5))){if(i0<vorrat.length){stand='bereit';art=vorrat[i0];unterT=false}else verloren()}}
function gewonnen(){stand='gewonnen';const da=()=>{if(stand!=='gewonnen')return;if(kino)return setTimeout(da,120);fenster()};pech=0;Etappe.sieg();const n=i0,st=n<=L.par?3:n===L.par+1?2:1;if(!frei(level)){neuS=!save.stars[level];save.stars[level]=Math.max(save.stars[level]||0,st);save.max=Math.max(save.max,level+1);save.level=save.max}store();Sound.play('win');W3.sternregen(0,2,L.bz+.6,26);
 setTimeout(da,1500);function fenster(){$('wint').textContent=st===3?'Großartig!':st===2?'Sehr gut!':'Geschafft!';if(frei(level))Etappe.hide($('win'));else Etappe.show({box:$('win'),worlds:welten(),level,stars:n=>save.stars[n]||0,first:neuS});$('next').textContent=frei(level)?'Neues Spiel':'Weiter';$('win').hidden=false;
  const S=[...document.querySelectorAll('#win .stars i')];S.forEach(e=>e.className='');S.forEach((e,k)=>setTimeout(()=>{e.className=(k<st?'on ':'')+'show';if(k<st)Sound.play('ding',{rate:1+k*.12})},250+k*260))}}
function verloren(){stand='verloren';pech++;Sound.play('lose');setTimeout(()=>{if(stand==='verloren')$('lose').hidden=false},900)}
function rand(){return[$('back').closest('.bar').getBoundingClientRect().bottom+2,8,18,8]}
function bild(now){requestAnimationFrame(bild);let dt=Math.min(.05,(now-letzt)/1000);const roh=now-letzt;letzt=now;if(pause||!started||LevelMap.isOpen||!L)return;W3.messe(roh);rechne(dt)}
function rechne(dt){if(W3.B!==innerWidth||W3.H!==innerHeight)W3.groesse(innerWidth,innerHeight);
 kinoLauf(dt);if(kino);else if(lupe>0){lupe-=dt;zeit+=(lupeWert-zeit)*Math.min(1,dt*30)}else zeit+=(1-zeit)*Math.min(1,dt*7);if(ruhig)zeit=1;let d=dt*zeit;if(starr>0){starr-=dt;d=0}
 wurfT+=dt;if(offen&&wurfT>.08){const[x,h,a]=offen;offen=null;sim.schuss(x,h,a);wuerfe.push([x,h,a,schritte]);i0++;art=null;stand='flug';zeigVorrat();kritisch=0;wurfNr++;if(!ruhig&&helfer())rechner.postMessage({vor:1,id:wurfNr,L,w:folge()})}
 acc+=d;let n=0;while(acc>=DT&&n<4){schritt();acc-=DT;n++}if(n===4)acc=0;
 const z=stand==='flug'&&sim.seit>.22||stand==='gewonnen'||stand==='verloren'?1:0;nah+=(z-nah)*Math.min(1,dt*(z?3.2:3.5));W3.wackel*=Math.exp(-dt*7);if(ruhig)W3.wackel=0;
 if(schwenk>0)schwenk=zug||stand!=='bereit'?Math.max(0,schwenk-dt*3):Math.max(0,schwenk-dt/2.1);W3.blick(rand(),dt,nah,9,zug&&zug.p||0,ruhig?0:schwenk*schwenk*(3-2*schwenk),kinoG,kinoT);W3.zeige({al:Math.min(1,acc/DT),art,zug:zug&&zug.p||0,ziel:ziel||(offen||wurfT<.5?W3.spiel.wurfZ:null)&&ziel,tipp,wurfT,trifft},d)}

// ---------- Menüs ----------
const FARBE=['#6d9a3c','#4f9fae','#7a7f86','#c08a3e','#a5527a','#3f6fb0'];
function welten(){return WELTEN.map((w,i)=>({name:w.name,from:w.from,to:w.to,color:FARBE[i],bg:'../art/igel/karte3d-'+(w.sc[0]+1)+'.webp',...(i===5?{bgs:w.sc.map(s=>'../art/igel/karte3d-'+(s+1)+'.webp')}:{})}))}
function karte(){LevelMap.open({title:'Levelkarte',worlds:welten(),stars:n=>save.stars[n]||0,max:save.max,current:frei(level)?save.level:level,totalStars:HAND*3,free:{onClick:()=>freiesSpiel()},special:n=>n<=HAND&&n%6===0?{kind:'end'}:null,onPick:n=>{Sound.play('tap');started=true;lade(n)},onClose:()=>{}})}
function freiesSpiel(onClose){const N=['Wiese','Herbst','Winter','Felsen','Blüten','Abend'];FreePlay.open({map:()=>karte(),title:'Freies Spiel',intro:'Jedes Mal ein anderer Turm.',value:save.fp,groups:[
  {id:'g',label:'Geschosse',pics:true,choices:[{v:0,t:'Gemischt',bg:'linear-gradient(135deg,#ffd36b,#ef8a3c)'},...[['stein','Stein'],['fass','Pulverfass'],['drei','Drei Steine'],['kugel','Eisenkugel'],['feuer','Feuerkugel']].map(([a,t],i)=>({v:i+1,t,img:GB(a),bg:'#d9c08e'}))]},
  {id:'w',label:'Würfe',choices:[{v:0,t:'Knapp'},{v:1,t:'Normal'},{v:2,t:'Reichlich'}],def:1},
  {id:'sc',label:'Landschaft',pics:true,choices:N.map((t,k)=>({v:k,t,img:'../art/igel/karte3d-'+(k+1)+'.webp',bg:'#6a8a4a'}))}],
  onStart:v=>{save.fp=v;fcfg={...fcfg,...v};started=true;lade(1e7+(Math.random()*9e6|0))},onClose})}
// „So geht's“: kurze Aufnahmen aus dem Spiel (art/hilfe/turmsturz-*.webp)
const FILM='../art/hilfe/turmsturz-',anleitung=()=>Hilfe.open({bg:'../art/igel/karte3d-'+(L.sc+1)+'.webp',hoch:1,teile:[
 {film:FILM+'zug.webp?v=8',t:'Zieh das Katapult nach unten und lass los. Je weiter du ziehst, desto höher trifft der Stein.'},
 {film:FILM+'fahnen.webp?v=8',t:'Das Teil, das du triffst, leuchtet. Alle Fahnen müssen fallen.'},
 {film:FILM+'tausch.webp?v=8',t:'Links liegt dein Vorrat. Tippe auf eine Kugel, dann kommt sie als Nächste dran.'},
 {ueber:'Die fünf Kugeln'},
 {n:'Stein',film:FILM+'stein.webp?v=8',t:'Er geht durch Holz und Glas.'},
 {n:'Pulverfass',film:FILM+'fass.webp?v=8',t:'Es knallt beim ersten Treffer.'},
 {n:'Drei Steine',film:FILM+'drei.webp?v=8',t:'Sie fliegen nebeneinander und treffen in die Breite.'},
 {n:'Eisenkugel',film:FILM+'kugel.webp?v=8',t:'Sie fliegt flach und bricht sogar Mauern.'},
 {n:'Feuerkugel',film:FILM+'feuer.webp?v=8',t:'Sie steckt Holz in Brand. Das Feuer springt weiter.'}]});
$('back').onclick=()=>{store();if(parent!==window)parent.postMessage('spielkiste:home','*');else location.href='../index.html'};
$('hint').onclick=tippen;for(const k of['redo','again','retry'])$(k).onclick=()=>{Sound.play('tap');lade(level);if(k==='retry'&&pech>1)setTimeout(()=>{toast('Der Tipp zeigt dir eine Bahn, die passt.',4200);window.Wink&&Wink($('hint'))},900)};
$('lmap').onclick=()=>{Sound.play('tap');$('lose').hidden=true;karte()};
$('next').onclick=()=>{Sound.play('tap');if(frei(level)){$('win').hidden=true;freiesSpiel();return}lade(level+1)};
Sound.button($('snd'));document.addEventListener('visibilitychange',()=>{pause=document.hidden;letzt=performance.now()});
if(save.fp)fcfg={...fcfg,...save.fp};
W3.groesse(innerWidth,innerHeight);lade(Math.max(1,Math.min(save.level||1,save.max||1)));
function szene(cv,el){cv.remove();el.prepend(gl);let la=0,sc=-1;const lauf=t=>{if(!el.isConnected||el.classList.contains('gs-out')){if(gl.parentNode===el)document.body.prepend(gl);return}requestAnimationFrame(lauf);if(document.hidden)return;if(document.fonts&&document.fonts.status!=='loaded'&&!la)return;
  if(sc!==L.sc){sc=L.sc;W3.titelT(sc)}if(W3.B!==innerWidth||W3.H!==innerHeight)W3.groesse(innerWidth,innerHeight);const O=el.getBoundingClientRect().top-el.scrollTop,Z=el.querySelector('.lm-back').getBoundingClientRect().bottom-O;let y=0,e=el.querySelector('.gs-play');while(e&&e!==el){y+=e.offsetTop;e=e.offsetParent}
  const dt=la?Math.min(.05,(t-la)/1000):.016;la=t;W3.titelBildT(dt,[Z*.7,14,Math.max(40,innerHeight-y+16),14],ruhig);$('lade').classList.add('weg')};requestAnimationFrame(lauf)}
if(location.hash.startsWith('#test'))window.__ts={W3:()=>W3,sim:()=>sim,L:()=>L,lade:n=>{started=true;GameStart.hide();document.body.prepend(gl);$('lade').classList.add('weg');lade(n)},werfen,rechne,ziel:(z,p)=>{ziel=z;zug=z?{p,id:-1}:null},setz:a=>{vorrat[i0]=art=a;zeigVorrat()},stand:()=>stand,tipp:z=>{tipp=z},halt:()=>{pause=true},save:()=>save};
GameStart.open({title:'Turmsturz',szene,bg:()=>'../art/igel/karte3d-'+(L.sc+1)+'.webp',label:()=>({t:started||level>1?'Weiterspielen':'Spielen',sub:frei(level)?'Freies Spiel':'Level '+level}),play:()=>{started=true;W3.sofort=true;hinweise()},begin:()=>{started=true},map:()=>karte(),free:()=>freiesSpiel(),hilfe:anleitung});
requestAnimationFrame(bild);
})();
