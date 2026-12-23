// In die Tiefe – Ablauf: Eingabe, Anzeige, Verbindung von Regeln, Bild und Klang
(()=>{
const TF=globalThis.TF,S=TF.S,V=TF.bild,A=TF.ton,$=i=>document.getElementById(i),FMT=n=>Math.round(n).toLocaleString('de-DE');
let laeuft=false,pause=false,letzt=0,rest=0,zeit=0,anzeige=0,best={m:0,p:0};try{best=Object.assign(best,JSON.parse(localStorage.getItem('spielkiste.tiefe')||'{}'))}catch(e){}
let zt=0;function sag(t,d=2.6){const z=$('ziel');z.textContent=t;z.classList.add('da');clearTimeout(zt);zt=setTimeout(()=>z.classList.remove('da'),d*1000)}
function plus(v,x,y,k){if(v<100&&k<3)return;const e=document.createElement('div');e.className='plus st';e.textContent='+'+FMT(v);const s=innerHeight/V.sicht,m=innerWidth>innerHeight?8.35:8.9;e.style.left=innerWidth/2+x*s+'px';e.style.top=innerHeight/2-(y-m)*s-26+'px';if(v>=500)e.style.fontSize='30px';document.body.appendChild(e);setTimeout(()=>e.remove(),950)}
const FARBE={qualle:'#ff9ad0',fass:'#ffc983',spitze:'#ffb08a',muschel:'#ffd9e6',glocke:'#ffe08a',laterne:'#ffbe5a',planke:'#d9b080',kitzel:'#ffc09a'};
TF.hoer((n,a,b,v)=>{
 if(FARBE[n]&&b){V.funken(b.x,b.y,n==='muschel'||n==='glocke'||n==='laterne'?20:9,FARBE[n]);V.blasen(a.x,a.y,n==='planke'?8:3,.6)}
 switch(n){
 case'punkte':plus(a,b,v,S.kombo);break;
 case'glocke':V.ruckeln(.9);if(b.n<b.soll)sag(b.soll-b.n===1?'Noch einmal':'Noch '+(b.soll-b.n)+'-mal',1.1);break;
 case'planke':V.ruckeln(.5);break;
 case'wach':sag('Jetzt kitzle die Krake');V.ruckeln(1);break;
 case'kitzel':V.ruckeln(.4);if(b.n>=b.soll)V.krakeLacht();break;
 case'offen':sag('Unten ist es offen. Lass dich fallen!',3.4);V.ruckeln(1);break;
 case'perle':V.funken(a.x,a.y,8,'#ffffff',4);plus(250,a.x,a.y,3);break;
 case'tauchen':$('ziel').classList.remove('da');V.tauchfahrt(a,()=>{TF.weiter();V.zuKammer();sag(S.ort.ziel)});break;
 case'blase':V.rettung(a,()=>TF.retten());if(S.gratis)break;sag(S.luft===0?'Letzte Luft':S.luft===1?'Noch eine Luftblase':'Noch '+S.luft+' Luftblasen',1.5);break;
 case'ende':ende();break}});
function ende(){laeuft=false;$('kopf').style.opacity=0;TF.flip(0,false);TF.flip(1,false);const m=TF.meter(),neu=m>best.m;best.m=Math.max(best.m,m);best.p=Math.max(best.p,S.punkte);try{localStorage.setItem('spielkiste.tiefe',JSON.stringify(best))}catch(e){}
 $('eM').textContent=m+' m';$('eP').innerHTML=FMT(S.punkte)+' Punkte<br>'+(neu?'So tief warst du noch nie':'Am tiefsten warst du bei '+best.m+' m');setTimeout(()=>{$('ende').hidden=false},900)}
function los(){A.wecken();$('start').hidden=true;$('ende').hidden=true;$('kopf').style.opacity=1;TF.neu();V.zuKammer();V.spielt=true;laeuft=true;anzeige=0;sag(S.ort.ziel)}
// Eingabe: linke Bildhälfte linker Flipper, rechte Hälfte rechter; Pfeiltasten, A und D
const finger=new Map();const ab=(s,an)=>{if(S.phase==='spiel'||!an)TF.flip(s,an)};
const stand=()=>{const v=[...finger.values()];ab(0,v.includes(0));ab(1,v.includes(1))};
addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;e.preventDefault();A.wecken();if(!laeuft){if(!$('start').hidden&&bereit)los();return}finger.set(e.pointerId,e.clientX<innerWidth/2?0:1);stand()},{passive:false});
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{finger.delete(e.pointerId);stand()});
const T={ArrowLeft:0,KeyA:0,ShiftLeft:0,ArrowRight:1,KeyD:1,ShiftRight:1};
addEventListener('keydown',e=>{if(e.repeat)return;A.wecken();if(!laeuft){if((e.code==='Space'||e.code==='Enter'||e.code in T)&&bereit&&(!$('start').hidden||!$('ende').hidden)){e.preventDefault();los()}return}if(e.code in T){finger.set(e.code,T[e.code]);stand();e.preventDefault()}});
addEventListener('keyup',e=>{if(finger.delete(e.code))stand()});addEventListener('blur',()=>{finger.clear();stand()});
addEventListener('contextmenu',e=>e.preventDefault());
$('nochmal').onclick=los;$('ton').onclick=()=>{A.wecken();$('ton').toggleAttribute('data-aus',!A.schalte())};$('ton').toggleAttribute('data-aus',!A.an);
$('back').onclick=()=>{if(history.length>1&&document.referrer)history.back();else location.href='../'};
document.addEventListener('visibilitychange',()=>{pause=document.hidden;letzt=0});
addEventListener('resize',()=>V.groesse());
function bild(t){requestAnimationFrame(bild);if(pause)return;const dt=letzt?Math.min(.05,(t-letzt)/1000):0;if(letzt&&t-letzt<9)return;letzt=t;zeit+=dt;
 if(laeuft){rest+=dt;let n=0;while(rest>=TF.TICK&&n<8){TF.tick();rest-=TF.TICK;n++}if(n===8)rest=0;anzeige+=(S.punkte-anzeige)*Math.min(1,dt*9);if(S.punkte-anzeige<1)anzeige=S.punkte;const p=FMT(anzeige),m=(S.phase==='tauchen'?S.tiefe:TF.meter())+' m';if($('punkte').textContent!==p)$('punkte').textContent=p;if($('meter').textContent!==m)$('meter').textContent=m}else if(S.phase==='warten'){S.zeit+=dt;TF.ruhig&&TF.ruhig(dt)}
 V.zeichne(dt)}
let bereit=false;V.start().then(()=>{bereit=true;TF.bereit=true;requestAnimationFrame(bild);setTimeout(()=>$('lade').classList.add('weg'),350)});
})();
