// Kugelwirbel – Start, Bildschirmaufbau, Eingaben, Spielschleife
(()=>{
const RP=globalThis.RP,S=RP.S,T=RP.T,G=RP.G,TH=RP.TH||{},ID=TH.id||'rummel';
const KEY='spielkiste.flipper.'+(localStorage.getItem('spielkiste.profile')||'').replace(/"/g,''),TABLE=TH.idx??4;
let save={best:0,games:0,tables:{},rec:{},table:TABLE};
try{const s=JSON.parse(localStorage.getItem(KEY));if(s)save={...save,...s,tables:{...(s.tables||{})},rec:{...(s.rec||{})}}}catch(e){}
if(ID==='rummel'&&!save.rec.rummel&&save.tables[4])save.rec.rummel=save.tables[4];
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}if(parent!==window)parent.postMessage({t:'spielkiste:save',game:'flipper',save,score:save.best},'*')};
const HELP=['Tippe links oder rechts, dann schlägt der Flipper. Wenn du den Finger hältst, bleibt die Kugel liegen.','Zum <b>Abschießen</b> hältst du den Finger und lässt dann los.','Wischst du schnell nach oben, <b>rüttelst</b> du am Tisch. Aber nicht zu oft.','Triff das <b>Zelt</b> links, wenn der rote Pfeil blinkt. Das geht mit dem kleinen Flipper rechts oder über die <b>Achterbahn</b>. Dann beginnt ein Auftrag.','Jeder geschaffte Auftrag macht ein Fahrgeschäft hell. Sind alle vier hell, gibt es im Zelt das <b>Feuerwerk</b> mit drei Kugeln.','Jeder Treffer bringt eine <b>Fahrkarte</b>. Zehn Fahrkarten geben 5.000 Punkte, und die Kugel ist 15 Sekunden lang geschützt.','Wirf <b>K-N-O-P-F</b> um, dann öffnet sich die Losbude mit dem Becherspiel.','Über das <b>Wildwasser</b> kommt die Kugel zum kleinen Flipper. Triffst du die vier Ziele der <b>Schießbude</b>, dann gibt es mehrere Kugeln auf einmal.'];
const css=document.createElement('style');css.textContent=`
body{display:flex;flex-direction:column;background:#0b0620;color:#fff;overflow:hidden}
#rphead{position:relative;z-index:3;display:flex;align-items:center;justify-content:center;gap:6px;padding:calc(6px + env(safe-area-inset-top)) max(6px,env(safe-area-inset-right)) 6px max(6px,env(safe-area-inset-left));background:linear-gradient(#3a2412,#1c0f06);box-shadow:0 3px 0 #0a0503,0 6px 14px rgba(0,0,0,.5)}
#rpdmd{display:block;flex:1 1 0;min-width:0;max-width:50vh;aspect-ratio:4/1;border-radius:8px;background:#140803;box-shadow:inset 0 0 0 2px #5b3212,inset 0 0 0 3px #000}
.rpdm{flex:1 1 0;min-width:0;display:flex;justify-content:center}
#stage{flex:1;position:relative;overflow:hidden;touch-action:none}
#cv{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
.rpbtn{flex:none;height:44px;width:44px;padding:0;border-radius:14px;font:800 24px/1 var(--disp);color:var(--k-ink);text-shadow:var(--k-ts);background:var(--k-face);border:var(--k-border);box-shadow:var(--k-sh)}
.rpbtn:active{transform:translateY(2px)}
#rpmenu i{display:block;width:20px;height:3px;margin:3px auto;border-radius:2px;background:var(--k-ink)}
#banner{position:absolute;left:0;right:0;top:30%;z-index:2;text-align:center;pointer-events:none;font:800 clamp(30px,10.5vw,52px)/1 var(--disp);color:#ffd23f;-webkit-text-stroke:2px #5a1030;paint-order:stroke fill;text-shadow:0 4px 0 #5a1030,0 0 26px rgba(255,120,160,.9);opacity:0;padding:0 10px}
#banner.on{animation:rpban 1.9s cubic-bezier(.2,1.4,.4,1) both}
@keyframes rpban{0%{opacity:0;transform:scale(.4) rotate(-4deg)}14%{opacity:1;transform:scale(1.08) rotate(1deg)}22%{transform:scale(1)}80%{opacity:1}100%{opacity:0;transform:scale(1.1) translateY(-14px)}}
.rprules{text-align:left;font-size:16px;line-height:1.35;margin:0 0 14px;padding-left:20px;color:var(--ink)}.rprules li{margin:5px 0}
.rpcol{display:grid;gap:10px}
/* Am PC: Punktanzeige, Zurück und Menü sitzen als Kopfteil mittig auf dem Tisch, sonst steht nichts im Bild. Aufträge und Tasten zeigt die Pause */
.rpinfo,#rptasten{display:none}
body.wide #rphead{align-self:center;width:max-content;padding:8px 14px;border-radius:0 0 18px 18px}
body.wide .rpdm{flex:none;width:clamp(210px,33vh,400px)}
body.wide #stage{align-self:center;width:min(100vw,190vh)}
body.wide:before{content:"";position:fixed;inset:0;z-index:-1;background:radial-gradient(ellipse 70vh 95vh at 50% 55%,rgba(6,5,16,.1),rgba(6,5,16,.86) 100%)}
body.wide #menu .box{width:min(860px,94vw);max-width:none;max-height:94vh;box-sizing:border-box;overflow:auto}
body.wide #menu .rpzwei{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:26px;align-items:center}
body.wide .rpinfo{display:block;text-align:left;font:600 17px/1.4 var(--font)}
.rpinfo .keys{display:grid;grid-template-columns:auto 1fr;gap:7px 12px;align-items:center;margin-top:14px}.rpinfo .keys .rpkey{justify-self:start}
/* Beim allerersten Spiel am PC stehen die Tasten kurz unten im Bild */
body.wide #rptasten{position:fixed;right:calc(50% + 58vh);top:50%;z-index:4;display:grid;grid-template-columns:auto auto;gap:14px 12px;align-items:center;white-space:nowrap;font:600 18px/1.3 var(--font);text-shadow:0 2px 6px rgba(0,0,0,.8);pointer-events:none;transition:opacity .8s}#rptasten .rpkey{justify-self:end}@media(max-aspect-ratio:155/100){body.wide #rptasten{display:none}}body.wide #rptasten[hidden]{display:none}#rptasten.weg{opacity:0}
.rpjob{display:flex;align-items:center;gap:10px;margin:6px 0;opacity:.6}.rpjob.on{opacity:1}.rpjob.now{opacity:1;color:#ffd23f}
.rpjob i{flex:none;width:22px;height:22px;border-radius:50%;border:2px solid rgba(255,241,208,.6);display:grid;place-items:center;font:800 14px/1 var(--font);font-style:normal}.rpjob.on i{background:#7ee081;border-color:#7ee081;color:#12301a}
.rpkey{display:inline-block;min-width:26px;padding:2px 7px;margin:0 2px;border-radius:7px;background:#f6d29a;color:#5a2e0c;font:800 14px/1.4 var(--font);text-align:center;box-shadow:0 2px 0 #8e5522}
#pausehint{position:absolute;inset:0;display:grid;place-items:center;z-index:2;background:rgba(8,4,26,.55);font:800 26px var(--disp);color:#ffd23f}`;
if(RP.b3){document.documentElement.classList.add('t3');const U=n=>'url(../assets/flipper/ui-'+ID+'-'+n+'.webp)';css.textContent+=`
/* 3D-Tische: Kopf, Knöpfe und Fenster sind Teile desselben Automaten, aus dessen Werkstoffen gerendert (plan/rummel-tests/uibau.js) */
.t3 body{background:#03131d}
.t3 #rphead{padding:calc(9px + env(safe-area-inset-top)) max(9px,env(safe-area-inset-right)) 11px max(9px,env(safe-area-inset-left));gap:8px;background:linear-gradient(#0a5365,#0a5365) center/calc(100% - 20px) calc(100% - 20px) no-repeat;border:0;border-image:${U('tafel')} 96 fill/24px;box-shadow:0 8px 18px rgba(0,8,14,.75)}
.t3 #rpdmd{margin:0;box-sizing:border-box;border-radius:14px;padding:6px;background:none;box-shadow:none;position:relative}
.t3 .rpdm{position:relative;flex:1 1 0;min-width:0;max-width:50vh;background:#02141c;border-radius:12px;padding:7px 8px}
.t3 .rpdm:after{content:'';position:absolute;inset:-1px;border:0 solid transparent;border-image:${U('rahmen')} 48/12px;border-width:12px;pointer-events:none}
.t3 .rpdm #rpdmd{display:block;width:100%;padding:0;border-radius:3px;background:#02141c}
.t3 .rpbtn{width:54px;height:54px;margin:-4px 0;background:${U('knopf-zurueck')} center/100% no-repeat;border:0;border-radius:50%;box-shadow:none;filter:drop-shadow(0 3px 3px rgba(0,10,16,.55))}
.t3 .rpbtn>*{visibility:hidden}.t3 #rpmenu{background-image:${U('knopf-menue')}}
.t3 .rpbtn:active{transform:scale(.94);filter:brightness(.82)}
.t3 .overlay{background:radial-gradient(ellipse at center,rgba(2,22,32,.42),rgba(1,10,16,.84))!important}
.t3 .overlay .box{background:none!important;border:0!important;border-image:${U('tafel')} 96 fill/28px!important;border-radius:26px!important;box-shadow:none!important;color:#e9fbff!important;padding:34px 30px 32px!important;filter:drop-shadow(0 16px 26px rgba(0,6,10,.7))!important}
.t3 .overlay .box:after,.t3 .overlay .box:before{display:none!important}
.t3 .overlay .box h2{color:#ffe3a0!important;text-shadow:0 2px 3px rgba(0,16,24,.7)!important}.t3 .overlay .box p,.t3 .rprules{color:#e3f6f8!important}.t3 .rprules{max-height:52vh;overflow:auto;overscroll-behavior:contain}.t3 .rprules b{color:#ffd98a!important}
html.t3 body .overlay .box .btn{border:0!important;border-radius:32px!important;background:none!important;border-image:${U('taste-blau')} 108 fill/27px!important;box-shadow:none!important;color:#fff!important;text-shadow:0 1px 3px rgba(0,30,40,.85)!important;min-height:58px!important;font-weight:800!important;filter:drop-shadow(0 4px 4px rgba(0,10,16,.5))!important}
html.t3 body .overlay .box .btn.big{border-image-source:${U('taste-rot')}!important;min-height:64px!important;border-image-width:30px!important;text-shadow:0 1px 3px rgba(80,0,0,.8)!important}
html.t3 body .overlay .box .btn:active{transform:translateY(2px)!important;filter:brightness(.85)!important}
.t3 #banner{color:#ffe08a;-webkit-text-stroke:0;text-shadow:0 1px 0 #d9962c,0 2px 0 #b06f14,0 3px 0 #7d4a08,0 5px 10px rgba(0,10,18,.9),0 0 34px rgba(255,170,60,.45)}
.t3 #pausehint{background:rgba(1,14,22,.6);color:#ffe08a}
.t3 .splash .blink{border:0!important;border-radius:32px!important;padding:16px 30px!important;border-image:${U('taste-rot')} 108 fill/29px!important;background:none!important;box-shadow:none!important;color:#fff!important;text-shadow:0 1px 3px rgba(80,0,0,.8)!important}
.t3 body.wide{background:url(../${(TH.d3||{}).pc||'art/tiefe/riff.webp'}) center/cover!important}
.t3 body.wide #rphead{padding:9px 14px 10px;gap:10px;margin-bottom:-6px}
.t3 body.wide .rpdm{max-width:none}
.t3 body.wide.welt #stage{position:fixed;inset:0;width:100vw;height:100vh}
.t3 body.wide.welt #rphead{position:relative;z-index:5;margin:0 auto}
.t3 body.wide.welt #rphead{transform-origin:50% 0;transition:transform .35s}.t3 body.wide.welt.becher #rphead{transform:scale(1.6)}
.t3 body.wide.welt #rptasten{right:auto;left:20px;top:12vh}
.t3 body.wide.welt .rpdm{width:clamp(190px,27vh,330px)}
.t3 .rpjob.now{color:#ffd98a}.t3 .rpjob{opacity:.85}.t3 .rpjob.on i{background:#ffc94d;border-color:#ffc94d;color:#4a2608}
.t3 .rpkey{background:none;border-image:${U('taste-blau')} 108 fill/15px;color:#fff;box-shadow:none;padding:6px 14px;text-shadow:0 1px 2px rgba(0,30,40,.9);filter:drop-shadow(0 2px 2px rgba(0,10,16,.5))}`}
document.head.appendChild(css);if(TH.C&&TH.C.clear&&!RP.b3)document.body.style.background=TH.C.clear;
document.body.innerHTML=`<div id="rphead"><button class="rpbtn" id="rpback" aria-label="Zurück zur Tischauswahl"><i class="ar" aria-hidden="true"></i></button><div class="rpdm"><canvas id="rpdmd" aria-label="Punktanzeige"></canvas></div><button class="rpbtn" id="rpmenu" aria-label="Menü und Pause"><i></i><i></i><i></i></button></div>
<main id="stage"><canvas id="cv"></canvas><div id="banner"></div></main>
<div id="rptasten" hidden><span class="rpkey">←</span><span>linker Flipper</span><span class="rpkey">→</span><span>rechter Flipper</span><span class="rpkey">Leertaste</span><span>Abschuss</span><span class="rpkey">Esc</span><span>Pause</span></div>
<div class="overlay" id="menu" hidden><div class="box"><h2>Pause</h2><p id="menurec"></p><div class="rpzwei"><div class="rpcol"><button class="btn big" id="mgo">Weiter</button><button class="btn" id="mans"></button><button class="btn" id="mrules">So geht's</button><div class="row"><button class="btn" id="msnd"></button><button class="btn" id="mtab">Anderer Tisch</button><button class="btn" id="mnew">Neu</button></div></div><div class="rpinfo"><div id="rpjobs"></div><div id="rpstat" style="margin-top:8px"></div><div class="keys"><span class="rpkey">← oder A</span><span>linker Flipper</span><span class="rpkey">→ oder L</span><span>rechter Flipper</span><span class="rpkey">Leertaste</span><span>Abschuss</span><span class="rpkey">↑</span><span>rütteln</span>${RP.b3?'<span class="rpkey">V</span><span>Ansicht</span>':''}<span class="rpkey">Esc</span><span>Pause</span></div></div></div></div></div>
<div class="overlay" id="rules" hidden><div class="box"><h2>So geht's</h2><ul class="rprules">${(TH.help||HELP).map(t=>"<li>"+t+"</li>").join("")}</ul><button class="btn big" id="rok">Alles klar</button></div></div>
<div class="overlay" id="over" hidden><div class="box"><h2>Spiel vorbei</h2><p id="overtext"></p><div class="row"><button class="btn" id="oother">Anderer Tisch</button><button class="btn big" id="oagain">Nochmal</button></div></div></div>`;
const $=id=>document.getElementById(id),cv=$('cv'),g=cv.getContext('2d'),stage=$('stage'),dm=$('rpdmd'),dg=dm.getContext('2d');
RP.sfx=n=>{try{if(RP.klang&&RP.klang(n))return;Sound.play(n)}catch(e){}};
// Musik je Spielzustand: eigene Stücke (music/rummel-*.m4a) mit weichem Übergang. Fehlen sie, läuft die Kugelwirbel-Musik schneller.
const MUS={ctx:null,out:null,buf:{},raw:{},cur:null,node:null,want:'main',on:false};
const musicOn=()=>{try{return((JSON.parse(localStorage.getItem('spielkiste.sound'))||{}).mode||0)===0}catch(e){return true}};
(TH.music||(ID==='rummel'?['main','mode','multi']:['main','mode'])).forEach(k=>fetch('../music/'+ID+'-'+k+'.m4a').then(r=>r.ok?r.arrayBuffer():null).then(a=>{if(a){MUS.raw[k]=a;musDecode()}}).catch(()=>{}));
function musDecode(){if(!MUS.ctx)return;for(const k in MUS.raw){const a=MUS.raw[k];delete MUS.raw[k];MUS.ctx.decodeAudioData(a,b=>{MUS.buf[k]=b;musApply()},()=>{})}}
function musApply(){const c=MUS.ctx;if(!c)return;const k=MUS.buf[MUS.want]?MUS.want:MUS.want==='multi'&&MUS.buf.mode?'mode':MUS.buf.main?'main':null,play=MUS.on&&musicOn()&&k,key=k+(k===MUS.want?'':'+');
 if(!play){if(MUS.node){const n=MUS.node;MUS.node=null;MUS.cur=null;n.g.gain.setTargetAtTime(0,c.currentTime,.12);setTimeout(()=>{try{n.s.stop()}catch(e){}},700)}
  if(MUS.on&&!k)try{Sound.rate(MUS.want==='main'?1:MUS.want==='mode'?1.1:1.22)}catch(e){}return}
 try{Sound.stop()}catch(e){}
 if(MUS.cur===key)return;const old=MUS.node,s=c.createBufferSource(),g=c.createGain();s.buffer=MUS.buf[k];s.loop=true;if(key!==k&&MUS.want==='multi')s.playbackRate.value=1.12;g.gain.value=0;s.connect(g);g.connect(MUS.out);s.start();
 g.gain.setTargetAtTime(1,c.currentTime,.25);if(old){old.g.gain.setTargetAtTime(0,c.currentTime,.2);setTimeout(()=>{try{old.s.stop()}catch(e){}},1200)}MUS.node={s,g};MUS.cur=key}
function musWake(){if(!MUS.ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;MUS.ctx=new C();MUS.out=MUS.ctx.createGain();MUS.out.gain.value=.38;MUS.out.connect(MUS.ctx.destination);musDecode()}
 if(MUS.ctx.state==='suspended')MUS.ctx.resume();musApply()}
// sound.js startet bei jeder Berührung seine eigene Musik neu; läuft unsere, wird sie gleich wieder angehalten.
['pointerdown','touchend','pointerup','click','keydown'].forEach(t=>addEventListener(t,()=>{if(!MUS.on)return;musWake();if(MUS.node)try{Sound.stop()}catch(e){}},true));
document.addEventListener('visibilitychange',()=>{if(!MUS.ctx)return;if(document.hidden)MUS.ctx.suspend();else MUS.ctx.resume()});
RP.music=k=>{MUS.want=k;musApply()};RP._mus=MUS;
const say0=RP.say;RP.say=(t,o={})=>{say0(t,o);if(o.big&&t&&!RP.b3){const b=$('banner');b.textContent=t.replace(/AE/g,'Ä');b.classList.remove('on');void b.offsetWidth;b.classList.add('on')}if(window.__rpLog)window.__rpLog.push(t)};

// ----- Punktanzeige -----
const small=document.createElement('canvas');small.width=RP.DW;small.height=RP.DH;const sg=small.getContext('2d'),img=sg.createImageData(RP.DW,RP.DH);let mask=null;
const COL=TH.dmd||[[44,18,6],[120,48,4],[214,108,6],[255,190,60]];
function dmdFit(){const d=Math.min(devicePixelRatio||1,3),w=Math.round(dm.clientWidth*d),h=Math.round(w/4);if(!w||dm.width===w)return;dm.width=w;dm.height=h;mask=document.createElement('canvas');mask.width=w;mask.height=h;
 const m=mask.getContext('2d'),p=w/RP.DW;m.fillStyle='#120703';m.fillRect(0,0,w,h);m.globalCompositeOperation='destination-out';for(let y=0;y<RP.DH;y++)for(let x=0;x<RP.DW;x++){m.beginPath();m.arc((x+.5)*p,(y+.5)*p,p*.43,0,7);m.fill()}}
function dmdDraw(dt){document.body.classList.toggle('becher',!!G.cup);const b=RP.dmdFrame(dt),d=img.data;for(let i=0;i<b.length;i++){const c=COL[b[i]];d[i*4]=c[0];d[i*4+1]=c[1];d[i*4+2]=c[2];d[i*4+3]=255}sg.putImageData(img,0,0);
 dg.imageSmoothingEnabled=false;dg.globalCompositeOperation='source-over';dg.globalAlpha=1;dg.drawImage(small,0,0,dm.width,dm.height);if(mask)dg.drawImage(mask,0,0);
 dg.imageSmoothingEnabled=true;dg.globalCompositeOperation='lighter';dg.globalAlpha=.32;dg.drawImage(small,0,0,dm.width,dm.height);dg.globalAlpha=1;dg.globalCompositeOperation='source-over'}

// ----- Größe -----
// PC-Ansicht: breites Fenster. Aufträge, Stand und Tasten stehen neben den Knöpfen der Pause
function wideCheck(){const w=innerWidth>=900&&innerWidth>innerHeight*1.25;if(w!==RP.wide){const neu=RP.wide!==undefined;RP.wide=w;if(neu&&!PROBE)ansicht(Ansicht.gut(save[Ansicht.feld]));document.body.classList.toggle('wide',w);document.body.classList.toggle('welt',!!(w&&RP.b3&&RP.b3.welt));if(w&&!RP.b3)document.body.style.backgroundImage="url(../assets/flipper/"+ID+"-boden.webp)";else document.body.style.backgroundImage=''}}
function infoUpd(){const M=RP.MODES||[];
 $('rpjobs').innerHTML=M.slice(0,4).map((m,i)=>'<div class="rpjob'+(G.done[i]?' on':'')+(G.mode&&G.mode.i===i?' now':'')+'"><i>'+(G.done[i]?'<b class="ic ic-check"></b>':'')+'</i>'+(m.intro||m.name)+'</div>').join('');
 $('rpstat').innerHTML='Kugel <b>'+(RP.BALLS>9?G.ball:Math.min(RP.BALLS,G.ball))+'</b>'+(RP.BALLS>9?'':' von '+RP.BALLS)+' &nbsp;·&nbsp; Bonus <b>×'+G.mult+'</b>'}
function fit(){wideCheck();const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;const d=window.Perf?Perf.dpr(3):Math.min(devicePixelRatio||1,3);if(RP.b3)cv.width=cv.height=8;else{cv.width=Math.round(w*d);cv.height=Math.round(h*d)}RP.prerender(w,h,d);dmdFit()}
new ResizeObserver(fit).observe(stage);addEventListener('resize',fit);if(document.fonts)document.fonts.ready.then(()=>{fit()});

// ----- Schleife: feste 120 Schritte je Sekunde, Bild dazwischen geglättet -----
let started=false,paused=false,last=0,acc=0;
function loop(t){requestAnimationFrame(loop);wacht();const dt=Math.min(.05,(t-last)/1000||0);last=t;if(!cv.width)return;
 if(started&&!paused){acc+=dt*(RP.slow>0?.4:1);if(RP.slow>0)RP.slow-=dt;let n=0;while(acc>=RP.TICK&&n<8){RP.tick();RP.update(RP.TICK);acc-=RP.TICK;n++}if(n===8)acc=0;
  if(pulling&&G.state==='plunge'){if(keys.up){G.pull=Math.max(0,(G.pull||0)-dt/.9);less=true}else if(!(drag&&drag.on))G.pull=Math.min(1,(G.pull||0)+dt/1.5)}}
 if(RP.klangBild)started&&!paused?RP.klangBild():RP.klangAus();
 RP.draw(g,started&&!paused?acc/RP.TICK:1,paused?0:dt);dmdDraw(paused?0:dt)}
function pause(on){if(!started||G.state==='over')return;paused=on;touches.clear();tasten.clear();upd.l=upd.r=false;RP.flip(0,false);RP.flip(1,false);pulling=false;if(on)saveProgress()}
function saveProgress(){if(window.RP_FREE)return;if(started&&G.score>(save.rec[ID]||0)){save.rec[ID]=G.score;save.best=Math.max(save.best,G.score);store()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&started&&!paused&&G.state!=='over')openMenu()});
addEventListener('pagehide',saveProgress);
RP.onOver=score=>{if(parent!==window)parent.postMessage({t:'spielkiste:sieg'},'*');save.games++;const rec=!window.RP_FREE&&score>(save.rec[ID]||0);if(rec){save.rec[ID]=score;save.best=Math.max(save.best,score)}store();
 setTimeout(()=>{$('overtext').textContent=RP.fmt(score)+' Punkte'+(rec&&!window.RP_FREE?' · Neuer Rekord!':'');$('over').dataset.win=rec?'1':'';$('over').hidden=false;RP.sfx(rec?'win':'lose')},1400)};

// ----- Eingaben -----
const touches=new Map(),swipe=new Map();let pulling=false,drag=null,less=false,block=false;const tasten=new Set();const keys={get l(){return hat(KL)},get r(){return hat(KR)},get p(){return hat(KP)},up:false},hat=f=>{for(const c of tasten)if(f({code:c}))return true;return false};
// Abschuss wie ein Kolben: halten lädt, Finger nach unten = mehr, nach oben = weniger; ganz zurückgenommen loslassen bricht ab (PC: Pfeil hoch nimmt Kraft weg, Esc bricht ab)
function cancelPull(){pulling=false;drag=null;less=false;G.pull=0;block=true}
function upd(){const v=[...touches.values()],l=v.includes(0)||keys.l,r=v.includes(1)||keys.r;if(l!==upd.l){upd.l=l;RP.flip(0,l)}if(r!==upd.r){upd.r=r;RP.flip(1,r)}
 const any=l||r||keys.p;if(!any)block=false;if(G.state==='plunge'){if(any&&!pulling&&!block){pulling=true;less=false;G.pull=0}else if(!any&&pulling){const back=(less||drag&&drag.on)&&G.pull<.05;pulling=false;drag=null;less=false;if(!back)RP.plunge(Math.max(.04,G.pull));G.pull=0}}else{pulling=false;drag=null}}
stage.addEventListener('pointerdown',e=>{if(e.target.closest('.rpbtn'))return;e.preventDefault();if(!started||paused)return;if(RP.tour){RP.tour=null;return}try{stage.setPointerCapture(e.pointerId)}catch(_){}
 const r=stage.getBoundingClientRect();touches.set(e.pointerId,e.clientX-r.left<r.width/2?0:1);swipe.set(e.pointerId,{y:e.clientY,t:performance.now(),done:false});upd();if(pulling&&!drag)drag={id:e.pointerId,y:e.clientY,on:false,p0:0}});
stage.addEventListener('pointermove',e=>{if(pulling&&drag&&drag.id===e.pointerId){let dy=e.clientY-drag.y;if(!drag.on&&Math.abs(dy)>12){drag.on=true;drag.p0=G.pull||0;drag.y=e.clientY;dy=0}if(drag.on)G.pull=Math.max(0,Math.min(1,drag.p0+dy/Math.max(90,stage.clientHeight*.2)));return}
 const q=swipe.get(e.pointerId);if(q&&!q.done&&q.y-e.clientY>56&&performance.now()-q.t<350){q.done=true;RP.nudge()}});
const up=e=>{touches.delete(e.pointerId);swipe.delete(e.pointerId);upd();if(drag&&drag.id===e.pointerId)drag=null};['pointerup','pointercancel','lostpointercapture'].forEach(t=>stage.addEventListener(t,up));
// Tasten: Pfeile oder A/L = Flipper (Umschalt und Strg gehen auch), Leertaste = Abschuss, Pfeil hoch oder X = rütteln
const KL=e=>e.code==='ShiftLeft'||e.code==='ControlLeft'||e.code==='ArrowLeft'||e.code==='KeyA',KR=e=>e.code==='ShiftRight'||e.code==='ControlRight'||e.code==='ArrowRight'||e.code==='KeyL',KP=e=>e.code==='Space'||e.code==='ArrowDown'||e.code==='Enter'||e.code==='NumpadEnter';
RP.kbd=typeof matchMedia!=='undefined'&&matchMedia('(hover:hover) and (pointer:fine)').matches;
addEventListener('keydown',e=>{if(e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;const sp=document.querySelector('.splash'),aw=Ansicht.offen();if(aw){if(e.code==='Escape'&&aw.querySelector('.azu'))aw.querySelector('.azu').click();return}
 if(sp){if(KP(e)){e.preventDefault();sp.click()}return}
 if(e.code==='Escape'){if(e.repeat)return;if(pulling&&started&&!paused)cancelPull();else openMenu();return}
 if(e.code==='KeyV'&&!e.repeat&&started&&$('rules').hidden&&$('over').hidden){ansichtWeiter();return}
 if(!started||paused||document.querySelector('.overlay:not([hidden])'))return;
 if(KL(e)||KR(e)||KP(e)||e.code==='ArrowUp'||e.code==='KeyX')e.preventDefault();if(e.repeat){if(tasten.has(e.code))seit.set(e.code,[performance.now(),1]);return}RP.kbd=true;if(RP.tour){RP.tour=null;return}
 if(e.code==='ArrowUp'||e.code==='KeyX'){if(pulling&&G.state==='plunge')keys.up=true;else RP.nudge()}umschalt(e);if(KL(e)||KR(e)||KP(e)){tasten.delete(e.code);tasten.add(e.code);seit.set(e.code,[performance.now(),0])}upd()});
addEventListener('keyup',e=>{if(e.code==='ArrowUp'||e.code==='KeyX')keys.up=false;tasten.delete(e.code);umschalt(e);upd()});
// Windows meldet das Loslassen einer Umschalttaste nicht immer: Sobald ein Ereignis sagt, dass keine mehr gedrückt ist, gilt sie als losgelassen
function umschalt(e){let weg=false;for(const[k,n,m]of[['ShiftLeft','Shift','shiftKey'],['ShiftRight','Shift','shiftKey'],['ControlLeft','Control','ctrlKey'],['ControlRight','Control','ctrlKey']])if(!e[m]&&e.code!==k&&tasten.delete(k))weg=true;return weg}
addEventListener('pointermove',e=>{if(tasten.size&&umschalt(e))upd();if(e.pointerType==='mouse'&&!e.buttons&&touches.delete(e.pointerId))upd()});
for(const t of['touchend','touchcancel'])addEventListener(t,e=>{if(!e.touches.length&&touches.size){touches.clear();upd()}});
// Unter Windows verschluckt das System bei zwei gedrückten Umschalttasten das Loslassen der ersten ganz. Nur die zuletzt gedrückte Taste wiederholt sich.
// Darum gilt eine Umschalttaste als losgelassen, wenn eine zweite dazukam (nach einem kurzen Schlag) oder wenn ihre Wiederholung ausbleibt
const seit=new Map(),WIN=/Win/.test(navigator.platform||navigator.userAgent),MOD=['ShiftLeft','ShiftRight','ControlLeft','ControlRight'];
function wacht(){if(!WIN||!tasten.size)return;const m=[...tasten].filter(c=>MOD.includes(c)),n=performance.now();let weg=false;if(m.length>1&&!wacht.g&&G.state==='play'){wacht.g=1;RP.say('NIMM LIEBER DIE PFEILTASTEN',{dur:3})}m.forEach((c,i)=>{const[t,w]=seit.get(c)||[0,0];if(i<m.length-1?n-seit.get(m[m.length-1])[0]>300:n-t>(w?250:1100)){tasten.delete(c);weg=true}});if(weg)upd()}
addEventListener('blur',()=>{tasten.clear();keys.up=false;if(pulling)cancelPull();touches.clear();upd()});
stage.addEventListener('contextmenu',e=>e.preventDefault());

// ----- Menü -----
function openMenu(){pause(true);$('menurec').textContent='Rekord: '+RP.fmt(save.rec[ID]||0)+' Punkte';infoUpd();$('menu').hidden=false}
// Beim allerersten Spiel am PC zeigt ein Streifen unten die Tasten und verschwindet von selbst
function tastenZeig(){if(!RP.wide||!RP.kbd||save.tastenGesehen)return;save.tastenGesehen=1;store();const e=$('rptasten');e.hidden=false;setTimeout(()=>e.classList.add('weg'),9000);setTimeout(()=>e.remove(),10000)}
function begin(){if(!imSpiel())try{history.pushState({kwTisch:1},'')}catch(e){}$('over').hidden=true;$('menu').hidden=true;paused=false;started=true;MUS.on=true;MUS.want='main';musWake();RP.newGame();RP.tour={t:0,dur:9};tastenZeig()}
const other=()=>{saveProgress();try{sessionStorage.removeItem('kw.free');sessionStorage.setItem('kw.pick','1')}catch(e){}location.reload()};
$('rpmenu').onclick=openMenu;$('mgo').onclick=()=>{$('menu').hidden=true;paused=false};
$('mrules').onclick=()=>{$('rules').hidden=false};$('rok').onclick=()=>{$('rules').hidden=true};
// Ansicht: ganzer Tisch, nah dran oder flach. Bleibt gemerkt; ?ansicht=… in der Adresse gilt nur für dieses eine Mal
const PROBE=/ansicht=/.test(location.search);
function ansicht(a){if(!RP.b3)return;RP.b3.ansichtSetzen(a);$('mans').textContent='Ansicht: '+Ansicht.name(a)}
function ansichtNimm(a){save[Ansicht.feld]=a;if(!Ansicht.pc)save.ansGefragt=1;store();ansicht(a)}
function ansichtWeiter(){if(!RP.b3)return;const L=Ansicht.LISTE.map(l=>l[0]);ansichtNimm(L[(L.indexOf(RP.b3.ansicht)+1)%L.length]);Sound.play('tap')}
if(RP.b3)ansicht(Ansicht.gut(PROBE?RP.b3.ansicht:save[Ansicht.feld]));else $('mans').hidden=true;$('mans').onclick=()=>{Sound.play('tap');Ansicht.frag(RP.b3.ansicht,false,ansichtNimm)};
$('mnew').onclick=begin;$('oagain').onclick=begin;$('mtab').onclick=other;$('oother').onclick=other;
// Zurück führt immer erst zur Tischauswahl, auch mit der Zurück-Geste oder -Taste des Geräts (eigener Schritt im Verlauf ab Spielbeginn)
const imSpiel=()=>!!(history.state&&history.state.kwTisch);
$('rpback').onclick=()=>{if(imSpiel())history.back();else other()};addEventListener('popstate',()=>{if(!imSpiel())other()});
Sound.button($('msnd'));$('msnd').addEventListener('click',()=>setTimeout(musApply,0));
Sound.song({bpm:126,wave:'triangle',mel:[72,0,76,79,84,0,79,76,74,0,77,81,86,0,81,77,72,0,76,79,84,0,88,84,83,0,79,74,72,0,0,0],bass:[48,55,48,55,50,57,50,57,48,55,48,55,43,50,48,55]});
fit();requestAnimationFrame(loop);RP.newGame();RP.say('',{dur:0});
Sound.splash(TH.title||'Rummelplatz',()=>{begin()},TH.sub||'Mach mit Knopf die Lichter wieder an');
if(RP.b3&&!PROBE&&!Ansicht.pc&&!save.ansGefragt)Ansicht.frag('ganz',true,ansichtNimm);
// Ladebild erst wegnehmen, wenn das Bild des Spielplans da ist und der Tisch damit einmal gezeichnet wurde
if(typeof Lade!=='undefined'){const q=RP.b3&&(TH.d3&&TH.d3.pc||'art/tiefe/riff.webp'),im=new Image(),warte=q?(im.src='../'+q,im.decode().catch(()=>{})):Promise.resolve(),frist=ms=>new Promise(r=>setTimeout(r,ms));
 Promise.race([warte,frist(9000)]).then(()=>RP.b3&&RP.b3.aufwaermen(f=>Lade.stand(.33+f*.67))).catch(()=>{}).then(()=>Promise.race([new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))),frist(1500)])).then(()=>{Lade.stand(1);return frist(120)}).then(()=>Lade.fertig())}
window.__rp=RP;RP.ctl={begin,pause,get paused(){return paused},save:()=>save};
})();
