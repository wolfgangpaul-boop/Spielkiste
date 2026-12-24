// Einfache Musik und Geräusche für alle Spiele (Web Audio, keine Dateien).
// Spielschrift (Literata) früh laden; sobald sie da ist, zeichnen die Spiele ihre Leinwand neu (resize), damit kein Ersatzschrift-Text stehen bleibt.
try{document.fonts.load('700 20px Spielschrift').then(()=>dispatchEvent(new Event('resize')))}catch(e){}
// Schnelle Bildschirme (120–165 Hz, viele Laptops) würden jedes Spiel zwei- bis dreimal so oft neu malen lassen wie nötig:
// Lüfter laufen hoch, der Rechner wird zäh. Darum bekommen alle Spiele höchstens etwa 60 Bilder pro Sekunde.
// Alle Bildaufträge eines Bildes laufen gemeinsam; bei 165 Hz wird nur jedes dritte Bild genutzt, bei 120/144 Hz jedes zweite.
// __fps.ruhe(true) hält alle Bildaufträge an, solange ein Blatt das Spiel ganz verdeckt (Anleitung). Nur Aufträge mit f.immer laufen weiter.
(()=>{const R=window.requestAnimationFrame.bind(window);let q=new Map(),cur=null,id=0,on=false,k=0,lt=0,ema=16.7,ruht=false;
 function pump(t){if(lt){const d=t-lt;if(d>2&&d<40)ema+=(d-ema)*.08}lt=t;
  const div=ema<9.5?Math.max(1,Math.round(16.667/ema)):1;
  if(++k<div){R(pump);return}k=0;on=false;cur=q;q=new Map();
  if(ruht){const warten=[...cur].filter(e=>!e[1].immer);for(const[i,f]of warten){cur.delete(i);q.set(i,f)}}
  for(const f of cur.values())try{f(t)}catch(e){setTimeout(()=>{throw e})}cur=null}
 window.requestAnimationFrame=f=>{const i=++id;q.set(i,f);if(!on&&(!ruht||f.immer)){on=true;R(pump)}return i};
 window.cancelAnimationFrame=i=>{q.delete(i);if(cur)cur.delete(i)};
 window.__fps={ruhe(an){ruht=an;if(!an){lt=0;if(!on&&q.size){on=true;R(pump)}}},get div(){return ema<9.5?Math.max(1,Math.round(16.667/ema)):1},get ms(){return ema}};
})();
(()=>{
const K='spielkiste.sound';
let st={mode:0}; // 0 = Musik + Geräusche, 1 = nur Geräusche, 2 = stumm
try{Object.assign(st,JSON.parse(localStorage.getItem(K))||{})}catch(e){}
let ctx=null,master,mus,mgain,timer=null,song=null,step=0,nextT=0,want=false;
// Echte Klänge und Musik (mit ElevenLabs erzeugt); bis sie geladen sind, springt der kleine Synthesizer ein.
const BASE=((document.currentScript&&document.currentScript.src)||location.href).replace(/[^/]*$/,'');
const NAMES=['tap','pop','whoosh','bump','pour','cork','win','lose','bounce','brick','flip','bumper','ding','launch'];
const VOL={tap:.45,flip:.55,bounce:.5,bump:.6,brick:.55,bumper:.65,ding:.6,pop:.7,whoosh:.6,launch:.7,pour:.8,cork:.7,win:.75,lose:.7};
const VARY={bounce:1,brick:1,bumper:1,pop:1,ding:1,flip:1,tap:1,whoosh:1,bump:1,pour:1,cork:1};
const MV=.27; // Musik etwas leiser als bisher (.34), Geräusche bleiben
const lastT={}; // gleicher Klang kurz hintereinander: leiser, damit nichts hämmert
const raw={},buf={};

function dec(n){const a=raw[n];if(!a||buf[n])return;delete raw[n];try{ctx.decodeAudioData(a,b=>{buf[n]=b},()=>{})}catch(e){}}
const GAME=window.SPIEL||(location.pathname.match(/games\/(\w+)\.html/)||[])[1]; // window.SPIEL: Probefassungen leihen sich Klang und Musik des Originals
if(GAME==='origami')NAMES.push('heb','zieh1','zieh2','zieh3','falz1','falz2','falz3','wende','zurueck','auf','stanz'); // Papier: anheben, ziehen, Falz glattstreichen, wenden, auffalten
if(GAME==='schach')NAMES.push('heb','gleit1','gleit2','gleit3','setz1','setz2','setz3','schlag1','schlag2','schlag3','weg1','weg2','fall','nein'); // Schachfiguren: anheben, gleiten, aufsetzen, schlagen, neben dem Brett landen, König fällt
// Am PC (breiter Bildschirm) legen die Spiele ihre Leisten links und rechts neben das Spielfeld; der Flipper regelt das selbst.
if(GAME&&GAME!=='flipper')document.documentElement.classList.add('pcwide');
if(/Android/i.test(navigator.userAgent))document.documentElement.classList.add('android');
if(GAME)document.documentElement.dataset.spiel=GAME;
// Knopf-Haut je Spiel (Farben und Material in common.css, html[data-skin=…]).
if(['laternen','bloecke','murmeln','steine','perlen','igel','farben','puzzle','malen','sudoku','wortgarten','wortschatz','zahlen','flipper','pfeile','golf','minigolf'].includes(GAME))document.documentElement.dataset.skin=GAME;
// Bühne: das gemalte Bild des Spiels liegt randlos hinter allem (auch hinter Kopf- und Fußleiste).
// Scene.set(url) wechselt das Bild, Scene.cover(el) sagt, wo das Bild relativ zu einem Element liegt
// ({x,y,w,h} in CSS-Pixeln), damit ein Spiel Dinge im Bild (z. B. die Uferlinie) treffen kann.
window.Scene=(()=>{let img=null,cur='',crop=null;const de=document.documentElement;
 // crop=[x0,y0,x1,y1] (Anteile): nur dieser saubere Ausschnitt des Bildes soll die Seite füllen (z. B. ohne Brettkante)
 function geo(){const W=innerWidth,H=innerHeight,nw=img.naturalWidth,nh=img.naturalHeight,c=crop||[0,0,1,1],
   rw=(c[2]-c[0])*nw,rh=(c[3]-c[1])*nh,k=Math.max(W/rw,H/rh),bot=!crop&&/bottom/.test(getComputedStyle(de).getPropertyValue('--scene-pos'));
  const x=W/2-(c[0]+c[2])/2*nw*k,y=bot?H-nh*k:H/2-(c[1]+c[3])/2*nh*k;return{x,y,w:nw*k,h:nh*k}}
 function apply(){if(!img||!crop){de.style.removeProperty('--scene-size');de.style.removeProperty('--scene-xy');return}const g=geo();
  de.style.setProperty('--scene-size',g.w+'px '+g.h+'px');de.style.setProperty('--scene-xy',g.x+'px '+g.y+'px')}
 addEventListener('resize',apply);
 return{set(url,onload,cr){crop=cr||null;if(url)url=new URL(url,location.href).href; // absolut, sonst löst CSS den Pfad relativ zu common.css auf
  if(!url||url===cur){apply();if(onload&&img&&img.naturalWidth)setTimeout(onload,0);return} /* nie mitten im Levelaufbau zurückrufen */cur=url;const im=new Image();
  im.onload=()=>{if(cur!==url)return;img=im;de.style.setProperty('--scene','url("'+url+'")');apply();de.classList.add('scene');onload&&onload()};im.src=url},
  get ready(){return!!(img&&img.naturalWidth)},get url(){return img&&img.naturalWidth?img.src:''},
  cover(el){if(!img||!img.naturalWidth)return null;const g=geo(),r=el?el.getBoundingClientRect():{left:0,top:0};return{x:g.x-r.left,y:g.y-r.top,w:g.w,h:g.h}}}})();
// „Neu“ in der unteren Leiste braucht einen zweiten Tipp, damit niemand aus Versehen sein Level verliert.
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('footer .btn,footer .tb');if(!b||'gleich'in b.dataset)return; // data-gleich: das Spiel kann „Neu“ selbst zurücknehmen
 if(b.dataset.armed){clearTimeout(+b.dataset.armed);delete b.dataset.armed;b.classList.remove('armed');const t=b.__lbl;if(t)t[0].nodeValue=t[1];return}
 const tn=[...b.childNodes].filter(n=>n.nodeType===3&&n.nodeValue.trim()).pop();if(!tn||!/^Neu( starten)?$/.test(tn.nodeValue.trim()))return;
 e.stopImmediatePropagation();e.preventDefault();b.__lbl=[tn,tn.nodeValue];tn.nodeValue='Sicher?';b.classList.add('armed');
 b.dataset.armed=setTimeout(()=>{delete b.dataset.armed;b.classList.remove('armed');tn.nodeValue=b.__lbl[1]},3000)},true);
// Jedes Spiel hat eigene Geräusche in sfx/<spiel>/; fehlt eins, gilt das gemeinsame aus sfx/.
const OWN={pfeile:['tap','whoosh','bump','pop','ding','win'],farben:['tap','whoosh','pour','cork','pop','ding','bump','win'],
 flipper:['flip','bumper','bounce','ding','launch','whoosh','brick','cork','tap','win','lose'],steine:['bounce','brick','bump','launch','ding','tap','cork','pop','lose','win'],
 bloecke:['tap','pop','bump','brick','ding','win','lose','cork','flip'],perlen:['flip','tap','bumper','ding','bump','bounce','whoosh','cork','pop','win','lose'],
 murmeln:['flip','bounce','ding','brick','pour','win','lose'],laternen:['pop','bump','win','lose'],sudoku:['pop','cork','bump','ding','win'],malen:['pop'],bienen:['pop','ding'],wortgarten:['pop','bump','ding','win'],park:['pop','bump','ding','win','bumper','brick','bounce','flip'],wortschatz:['pop','bump','ding','win'],zahlen:['tap','brick','ding','bump','launch','bounce','whoosh','pop','cork','win','lose'],hafen:['pop','bump','ding','cork','launch','win'],happs:['pop','bump','ding','launch','win','lose'],golf:['pop','bump','ding','launch','win','lose','flip','brick','bounce','bumper','cork','pour','whoosh'],origami:['ding','win','heb','zieh1','zieh2','zieh3','falz1','falz2','falz3','wende','zurueck','auf','stanz'],schach:['ding','win','lose','heb','gleit1','gleit2','gleit3','setz1','setz2','setz3','schlag1','schlag2','schlag3','weg1','weg2','fall','nein']};
// Spiele mit mehr als zwei Stücken: der Reihe nach, das eigene zuerst (Turmsturz auch die der Igelschleuder, Weltkonzern auch die von Limoburg)
const REIHEN={turmsturz:['turmsturz','igel','turmsturz-2','igel-2'],weltkonzern:['weltkonzern','limoburg','weltkonzern-2','limoburg-2']};
const REIHE=REIHEN[(location.pathname.match(/games\/(\w+)\.html/)||[])[1]];
const QUELLE=GAME==='minigolf'?'golf':GAME,MUSIK=REIHE?REIHE[0]:QUELLE; // Minigolf teilt sich Klänge und Musik mit Golf
const own=new Set(OWN[QUELLE]||[]);
const getA=u=>fetch(u).then(r=>r.ok?r.arrayBuffer():null);
NAMES.forEach(n=>(own.has(n)?getA(BASE+'sfx/'+QUELLE+'/'+n+'.mp3').catch(()=>null).then(a=>a||getA(BASE+'sfx/'+n+'.mp3')):getA(BASE+'sfx/'+n+'.mp3')).then(a=>{if(a){raw[n]=a;if(ctx)dec(n)}}).catch(()=>{}));
let mpause=0,mrate=1,mraw=null,mbuf=null,msrc=null,mpending=!!GAME,mLS=0,mLE=0;
// Zweites Stück im Wechsel (music/<spiel>-2.m4a), nur wo es eines gibt
const MVER=GAME==='park'||GAME==='origami'?3:2; // hochzählen, wenn Musikdateien neu sind: umgeht alte Zwischenspeicher
const TWO=['pfeile','farben','puzzle','sudoku','malen','igel','bienen','wortgarten','hafen','zahlen','happs','golf','laternen','murmeln','park','wortschatz','steine','bloecke','perlen','origami','limoburg'];let alt=null,araw=null;
// erst nach dem Start holen, damit es das Laden des Spiels nicht bremst
const holeAlt=n=>fetch(BASE+'music/'+n+'.m4a?v='+MVER).then(r=>r.ok?r.arrayBuffer():null).then(a=>{if(a){araw=a;if(ctx)adec()}}).catch(()=>{});
let platz=1; // Platz des nächsten Stücks in der Reihe
if(REIHE||TWO.includes(MUSIK))setTimeout(()=>holeAlt(REIHE?REIHE[platz]:MUSIK+'-2'),20000);
const edges=b=>{const d=b.getChannelData(0);let i=0,j=d.length-1;while(i<d.length&&Math.abs(d[i])<1e-4)i++;while(j>i&&Math.abs(d[j])<1e-4)j--;return[i/b.sampleRate,(j+1)/b.sampleRate]};
function adec(){if(!araw)return;const a=araw;araw=null;try{ctx.decodeAudioData(a,b=>{const[l,e]=edges(b);alt={b,l,e}},()=>{})}catch(e){}}
function swap(){if(!alt){if(REIHE)holeAlt(REIHE[platz]);return}const o={b:mbuf,l:mLS,e:mLE};mbuf=alt.b;mLS=alt.l;mLE=alt.e;alt=o;
 // Reihe: das gespielte Stück verwerfen und das übernächste holen, so liegen nie mehr als zwei entpackt im Speicher
 if(REIHE){alt=null;platz=(platz+1)%REIHE.length;setTimeout(()=>holeAlt(REIHE[platz]),20000)}}
if(GAME)fetch(BASE+'music/'+MUSIK+'.m4a?v='+MVER).then(r=>r.ok?r.arrayBuffer():null).then(a=>{if(a){mraw=a;if(ctx)mdec()}else mpending=false}).catch(()=>{mpending=false});
function mdec(){if(!mraw||mbuf)return;const a=mraw;mraw=null;try{ctx.decodeAudioData(a,b=>{mbuf=b;mpending=false;
 const d=b.getChannelData(0);let i=0,j=d.length-1;while(i<d.length&&Math.abs(d[i])<1e-4)i++;while(j>i&&Math.abs(d[j])<1e-4)j--;mLS=i/b.sampleRate;mLE=(j+1)/b.sampleRate;
 if(want){stopSynth();start()}},()=>{mpending=false})}catch(e){mpending=false}}
// iPhone: Ton erst nach einer echten Berührung (touchend/click) freischalten; die stille Audio-Datei
// sorgt dafür, dass der Ton auch bei eingeschaltetem Stummschalter nicht ganz verschluckt wird.
// Nur auf iPhone/iPad nötig. Die stille Datei muss eine echte Länge haben: Eine leere Datei in Dauerschleife
// springt tausendfach pro Sekunde an den Anfang zurück und hält am PC einen Prozessorkern voll beschäftigt (Lüfter, Hängen).
const IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let silent=null;
function silentWav(){const n=8000,b=new Uint8Array(44+n),v=new DataView(b.buffer),w=(o,t)=>{for(let i=0;i<t.length;i++)b[o+i]=t.charCodeAt(i)};
 w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);
 w(36,'data');v.setUint32(40,n,true);b.fill(128,44);return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))}
function unlockIOS(){
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
 if(IOS){if(!silent){silent=new Audio(silentWav());silent.loop=true;silent.setAttribute('playsinline','')}
  const p=silent.play();if(p&&p.catch)p.catch(()=>{})}
 if(ctx){const b=ctx.createBuffer(1,1,22050),src=ctx.createBufferSource();src.buffer=b;src.connect(ctx.destination);src.start(0)}
}
function ac(){
 if(!ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
  ctx=new C();master=ctx.createGain();master.gain.value=.5;master.connect(ctx.destination);
  mus=ctx.createGain();mus.gain.value=.14;mus.connect(master);mgain=ctx.createGain();mgain.gain.value=MV;mgain.connect(master);Object.keys(raw).forEach(dec);mdec();adec()}
 if(ctx.state!=='running')ctx.resume().catch(()=>{}); // auch „interrupted“ am iPhone, z. B. nach einem Anruf
 return ctx;
}
function tone(f,t,d,type,v,dest,slide){
 const o=ctx.createOscillator(),g=ctx.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);
 if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+d);
 o.connect(g);g.connect(dest||master);o.start(t);o.stop(t+d+.03);
}
const FX={
 tap:t=>tone(660,t,.08,'triangle',.25),
 pop:t=>tone(500,t,.14,'sine',.35,0,1100),
 whoosh:t=>tone(260,t,.28,'triangle',.2,0,1300),
 bump:t=>tone(150,t,.16,'square',.12,0,90),
 pour:t=>{tone(420,t,.1,'sine',.25,0,700);tone(520,t+.08,.12,'sine',.2,0,950)},
 cork:t=>{tone(1000,t,.05,'square',.12,0,500);tone(1500,t+.06,.12,'sine',.2)},
 win:t=>[523,659,784,1047].forEach((f,i)=>tone(f,t+i*.11,.32,'triangle',.3)),
 lose:t=>[392,330,262].forEach((f,i)=>tone(f,t+i*.17,.28,'triangle',.25)),
 bounce:t=>tone(440,t,.06,'square',.1),
 brick:t=>tone(650+Math.random()*350,t,.09,'square',.1),
 flip:t=>tone(170,t,.06,'square',.12,0,110),
 bumper:t=>tone(880,t,.1,'square',.13,0,1320),
 ding:t=>tone(1320,t,.25,'sine',.25),
 launch:t=>tone(200,t,.35,'sawtooth',.12,0,800)
};
function play(n,o){if(st.mode===2||!ac())return;
 if(n==='tap'&&performance.now()-druck<700){druck=-1e4;return} // der Knopf hat beim Drücken schon geklungen
 if(n==='tap'&&KNOPF[GAME]&&(!own.has('tap')||performance.now()-menueT<900)){material(MAT[KNOPF[GAME][0]]);return}
 const b=buf[n];
 if(b){const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;let v=VOL[n]||.7;if(o&&o.rate){s.playbackRate.value=o.rate*(.995+Math.random()*.01);v*=.9+Math.random()*.15}else if(VARY[n]){s.playbackRate.value=.92+Math.random()*.16;v*=.82+Math.random()*.3}
 const now=ctx.currentTime,gap=now-(lastT[n]||-9);lastT[n]=now;if(gap<.35)v*=.55+gap;if(o&&o.vol!=null)v*=o.vol;g.gain.value=v;s.connect(g);g.connect(master);s.start();return}
 if(raw[n])dec(n);if(FX[n])FX[n](ctx.currentTime)}
// ---------- Drückgefühl und Klang der Knöpfe je Spiel (DESIGN.md 5b) ----------
// Teiltöne [Hz, Ausklang in s, Lautstärke] plus Anschlag [Filterfrequenz, Dauer, Lautstärke]: so klingt ein Knopf nach seinem Material.
// Regel: Knöpfe klopfen, knacken, rascheln oder ploppen. Kein langer, hoher Ton (Pling): Teiltöne über 1500 Hz klingen höchstens 30 ms.
// Jedes Material hat mehrere Klangarten [Tonlage, Abstand eines zweiten Schlags in s oder 0], die sich abwechseln.
// t: Teiltöne [Hz, Ausklang s, Lautstärke, Beginn, Ziel-Tonhöhe als Faktor], a/a2: Geräusch [Filter Hz, Dauer s, Lautstärke, Beginn].
const HOLZ=[[230,.05,.6],[610,.03,.34],[1240,.014,.14]];
const MAT={
 stein:{t:[[190,.045,.6],[470,.03,.34]],a:[1300,.045,.6],v:[[1,0],[.86,.07],[1.12,0]]},
 stahl:{t:[[260,.05,.45],[690,.035,.3],[1410,.02,.14]],a:[2300,.03,.5],v:[[1,.055],[.88,0],[1.1,.055]]},
 glas:{t:[[300,.05,.55,0,1.9],[880,.02,.12]],a:[1700,.012,.22],v:[[1,0],[1.22,.09],[.86,0]]},
 papier:{t:[],a:[2600,.13,.6],a2:[3900,.07,.35,.07],v:[[1,0],[.8,0],[1.2,0]]},
 samt:{t:[[125,.07,.8],[250,.04,.3]],a:[480,.06,.5],v:[[1,0],[.88,0],[1.1,.1]]},
 holz:{t:HOLZ,a:[1500,.016,.4],v:[[1,0],[.86,.085],[1.14,0]]},
 rahmen:{t:HOLZ.map(m=>[m[0]*1.3,m[1]*.8,m[2]]),a:[2000,.014,.36],v:[[1,0],[1.12,.07],[.9,0]]},
 puzzle:{t:[[360,.028,.5],[820,.018,.26],[440,.03,.5,.055],[960,.018,.24,.055]],a:[2000,.012,.36],v:[[1,0],[1.1,0],[.9,0]]},
 blatt:{t:[[210,.05,.4]],a:[1900,.09,.4],a2:[3200,.05,.24,.05],v:[[1,0],[1.15,0],[.88,.09]]},
 perle:{t:[[520,.024,.5],[1080,.014,.24],[600,.024,.3,.06],[660,.02,.18,.1]],a:[2400,.008,.28],v:[[1,0],[1.1,0],[.88,0]]},
 taster:{t:[[105,.06,.7],[420,.025,.3]],a:[1900,.016,.55],v:[[1,0],[.92,.06],[1.08,0]]},
 laterne:{t:[[165,.07,.5,0,.8]],a:[850,.11,.55],a2:[1900,.05,.2,.03],v:[[1,0],[1.15,0],[.88,0]]},
 stein8:{t:[[215,.04,.6],[520,.026,.36],[1050,.012,.14]],a:[1700,.012,.36],v:[[1,0],[1.16,.06],[.88,0]]},
 planke:{t:[[150,.07,.7],[395,.04,.36],[820,.018,.16]],a:[1000,.025,.42],v:[[1,.1],[1.1,0],[.9,0]]},
 wabe:{t:[[250,.055,.6,0,.62],[500,.025,.2]],a:[900,.03,.3],v:[[1,0],[1.18,.08],[.88,0]]},
 tee:{t:[[310,.05,.6,0,.8],[620,.02,.22]],a:[520,.05,.42],v:[[1,0],[1.14,0],[.88,.09]]},
 happ:{t:[[290,.075,.75,0,.42],[150,.05,.4,.07,.8]],a:[700,.03,.3],v:[[1,0],[1.16,0],[.88,.13]]},
 pfote:{t:[[170,.05,.65,0,.8],[340,.025,.2]],a:[620,.05,.4],v:[[1,.095],[1.14,0],[.9,.095]]}
};
const KNOPF={zahlen:['stein','ruck'],steine:['stahl','klapper'],farben:['glas','schaukel'],malen:['papier','blatt'],wortschatz:['samt','sink'],sudoku:['rahmen','kipp'],puzzle:['puzzle','klick'],
 wortgarten:['blatt','wieg'],perlen:['perle','roll'],flipper:['taster','blitz'],pfeile:['holz','schub'],igel:['holz','kipp'],murmeln:['holz','kipp'],laternen:['laterne','schweb'],bloecke:['stein8','quetsch'],
 // ohne eigene Bewegung: nur der Klang (statt des gemeinsamen „tap“)
 hafen:['planke'],hafen3d:['planke'],bienen:['wabe'],bienen3d:['wabe'],happs:['happ'],golf:['planke','sink'],minigolf:['tee','sink'],schach:['holz','sink'],origami:['papier','blatt'],park:['pfote']};
const WEG={ // eigene Eigenschaften scale/rotate/translate, damit sie sich mit vorhandenem CSS nicht beißen
 ruck:[{translate:'0 0'},{translate:'-1.5px 3px'},{translate:'1.5px 3px'},{translate:'-1px 2px'},{translate:'0 0'}],
 klapper:[{rotate:'0deg',translate:'0 0'},{rotate:'-2.5deg',translate:'0 2px'},{rotate:'2deg',translate:'0 2px'},{rotate:'-1deg'},{rotate:'.6deg'},{rotate:'0deg',translate:'0 0'}],
 schaukel:[{rotate:'0deg'},{rotate:'-6deg'},{rotate:'4.5deg'},{rotate:'-2.5deg'},{rotate:'0deg'}],
 blatt:[{rotate:'0deg',scale:1,translate:'0 0'},{rotate:'-4deg',scale:.97,translate:'-2px 2px'},{rotate:'2deg',scale:1.03,translate:'1px -3px'},{rotate:'0deg',scale:1,translate:'0 0'}],
 sink:[{scale:1},{scale:.91,offset:.35},{scale:.93,offset:.55},{scale:1}],
 kipp:[{scale:1,rotate:'0deg'},{scale:.93,rotate:'-3deg'},{scale:1.02,rotate:'1.5deg'},{scale:1,rotate:'0deg'}],
 klick:[{scale:1,translate:'0 0'},{scale:1.08,translate:'0 -4px',offset:.35},{scale:.94,translate:'0 2px',offset:.6},{scale:1,translate:'0 0'}],
 wieg:[{rotate:'0deg',scale:1},{rotate:'9deg',scale:.94},{rotate:'-7deg',scale:1.04},{rotate:'3deg',scale:1},{rotate:'0deg',scale:1}],
 roll:[{translate:'0 0',scale:1},{translate:'0 3px',scale:.94},{translate:'0 -2px',scale:1.04},{translate:'0 0',scale:1}],
 blitz:[{scale:1,filter:'brightness(1)'},{scale:.92,filter:'brightness(1.9)',offset:.2},{scale:1,filter:'brightness(1.6)',offset:.5},{scale:1,filter:'brightness(1)'}],
 schub:[{translate:'0 0'},{translate:'-7px 0',offset:.3},{translate:'3px 0',offset:.65},{translate:'0 0'}],
 schweb:[{translate:'0 0',scale:1},{translate:'0 1px',scale:.95},{translate:'0 -6px',scale:1.03},{translate:'0 0',scale:1}],
 quetsch:[{scale:'1 1'},{scale:'1.08 .84'},{scale:'.95 1.08'},{scale:'1 1'}]
};
const LANG={sink:420,wieg:460,schweb:480,schaukel:460,klapper:300,ruck:220};
let rausch=null,druck=-1e4;const still=matchMedia('(prefers-reduced-motion:reduce)');
let artNr=-1;
function material(m){if(st.mode===2||!ac())return false;const V=m.v||[[1,0]];artNr=(artNr+1+(Math.random()*(V.length-1)|0))%V.length;const[lage,zwei]=V[artNr],t0=ctx.currentTime+.002;
 if(!rausch){rausch=ctx.createBuffer(1,ctx.sampleRate*.3|0,ctx.sampleRate);const d=rausch.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 schlag(m,t0,(.92+Math.random()*.16)*.62,lage*(.97+Math.random()*.06));if(zwei)schlag(m,t0+zwei,.36,lage*1.08);return true}
function schlag(m,t0,v,p){
 for(const[f,d,l,w=0,z=0]of m.t){const o=ctx.createOscillator(),g=ctx.createGain(),t=t0+w;o.frequency.setValueAtTime(f*p,t);if(z)o.frequency.exponentialRampToValueAtTime(f*p*z,t+d*1.6);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(l*v,t+.002);g.gain.exponentialRampToValueAtTime(.0008,t+d*2.2);o.connect(g).connect(master);o.start(t);o.stop(t+d*2.2+.02)}
 for(const a of[m.a,m.a2])if(a){const[f,d,l,w=0]=a,s=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain(),t=t0+w;s.buffer=rausch;b.type='bandpass';b.frequency.value=f*p;b.Q.value=.8;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(l*v,t+Math.min(.02,d*.25));g.gain.exponentialRampToValueAtTime(.0008,t+d*1.6);s.connect(b).connect(g).connect(master);s.start(t);s.stop(t+d*1.6+.02)}}
// War der letzte Druck auf einem Knopf in Leiste, Fenster, Karte oder Startbild? Dann gilt dort der Klang des Materials, sonst der des Spiels.
let menueT=-1e4;
addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('button');menueT=b&&b.closest('.bar,.gs,.lm,.fp,.overlay,.co-tip,#home')?performance.now():-1e4},true);
addEventListener('pointerdown',e=>{const k=KNOPF[GAME];if(!k||e.button>0)return;const b=e.target.closest&&e.target.closest('button');
 if(!b||b.disabled||!b.matches('.bar .btn:not(#bh):not(#bd),.bar .tb,.pg,.pp,#zbtn,.rpbtn,.gs-play,.box .btn,.fp-go,.hbig'))return;
 if(material(MAT[k[0]]))druck=performance.now();
 if(k[1]&&!still.matches&&b.animate)b.animate(WEG[k[1]],{duration:LANG[k[1]]||340,easing:'ease-out'})},true);
const mf=m=>440*2**((m-69)/12);
function sched(){
 if(!song)return;const e=60/(song.bpm*mrate)/2;
 while(nextT<ctx.currentTime+.25){
  const i=step%song.mel.length,n=song.mel[i];
  if(n)tone(mf(n),nextT,e*.9,song.wave||'triangle',.5,mus);
  if(i%2===0){const b=song.bass[(i>>1)%song.bass.length];if(b)tone(mf(b),nextT,e*1.8,'sine',.7,mus)}
  nextT+=e;step++;
 }
}
function start(){want=true;if(st.mode!==0||!ac())return;
 if(mbuf){if(msrc)return;const s=ctx.createBufferSource();s.buffer=mbuf;s.loop=true;s.loopStart=mLS;s.loopEnd=mLE;s.playbackRate.value=mrate;const t=ctx.currentTime;mgain.gain.cancelScheduledValues(t);mgain.gain.setValueAtTime(0,t);mgain.gain.linearRampToValueAtTime(MV,t+1.2);s.connect(mgain);s.start(t,mLS);msrc=s;
  if(GAME!=='flipper'){clearTimeout(mpause);s.loop=false;const dur=(mLE-mLS)/mrate;
   // Stück am Ende immer weich ausblenden: manche Dateien enden mitten im Takt (wirkte wie ein Abbruch)
   if(dur>8){mgain.gain.setValueAtTime(MV,t+dur-4);mgain.gain.linearRampToValueAtTime(0,t+dur)}
   try{s.stop(t+dur+.2)}catch(e){}
   s.onended=()=>{if(msrc!==s)return;msrc=null;swap();mpause=setTimeout(()=>{if(want)start()},window.MUSIKPAUSE?window.MUSIKPAUSE*1000:(15+Math.random()*15)*1000)}}
  return}
 if(mpending||!song||timer)return;nextT=ctx.currentTime+.08;timer=setInterval(sched,70)}
function stopSynth(){clearInterval(timer);timer=null}
function stop(){want=false;stopSynth();clearTimeout(mpause);if(msrc){const s=msrc;msrc=null;try{const t=ctx.currentTime;mgain.gain.setValueAtTime(mgain.gain.value,t);mgain.gain.linearRampToValueAtTime(0,t+.25);s.stop(t+.3)}catch(e){}}}
// Plastisch gemaltes Lautsprecher-Symbol (wie die Spielzeugtasten), keine Strichgrafik und kein Systememoji
// ink: Schriftfarbe des Knopfs, damit das Zeichen aus demselben Material ist wie Pfeil und Wort
function speaker(mode,dark,ink){
 const S=30,d=Math.min(devicePixelRatio||1,3),cv=document.createElement('canvas');cv.width=cv.height=S*d;cv.style.width=cv.style.height=S+'px';cv.className='sndico';
 const c=cv.getContext('2d');c.scale(d,d);c.lineCap='round';c.lineJoin='round';
 const body=()=>{c.beginPath();c.moveTo(4,11.5);c.lineTo(9,11.5);c.lineTo(15,6);c.quadraticCurveTo(16.5,5.2,16.5,7);c.lineTo(16.5,23);c.quadraticCurveTo(16.5,24.8,15,24);c.lineTo(9,18.5);c.lineTo(4,18.5);c.quadraticCurveTo(2.5,18.5,2.5,17);c.lineTo(2.5,13);c.quadraticCurveTo(2.5,11.5,4,11.5);c.closePath()};
 const marks=()=>{c.beginPath();if(mode===2){c.moveTo(20.5,11);c.lineTo(27.5,19);c.moveTo(27.5,11);c.lineTo(20.5,19)}else{c.arc(17,15,5.2,-.85,.85);if(mode===0){c.moveTo(17+9.6*Math.cos(-.9),15+9.6*Math.sin(-.9));c.arc(17,15,9.6,-.9,.9)}}};
 const paint=(dy,fill,stroke)=>{c.save();c.translate(0,dy);body();c.fillStyle=fill;c.fill();marks();c.strokeStyle=stroke;c.lineWidth=3.2;c.stroke();c.restore()};
 // Auf hellen Knöpfen dunkel gemalt, auf dunklen hell (DESIGN.md: nie hell auf hell)
 if(dark)paint(1.2,'rgba(255,255,255,.7)','rgba(255,255,255,.7)');else paint(1.6,'rgba(90,40,10,.55)',mode===2?'rgba(120,20,20,.55)':'rgba(90,40,10,.55)');
 let g=c.createLinearGradient(0,5,0,25);if(dark){g.addColorStop(0,'#7a4418');g.addColorStop(1,'#4a2508')}else{g.addColorStop(0,'#ffffff');g.addColorStop(1,'#efe3cf')}
 if(ink){const h=k=>Math.round(ink[k]+(255-ink[k])*(dark?.18:.4));g=c.createLinearGradient(0,5,0,25);g.addColorStop(0,`rgb(${h(0)},${h(1)},${h(2)})`);g.addColorStop(1,`rgb(${ink})`)}
 const red=c.createLinearGradient(0,10,0,20);red.addColorStop(0,'#ff7b6e');red.addColorStop(1,'#d93a32');
 c.save();body();c.fillStyle=g;c.fill();c.restore();
 c.save();marks();c.strokeStyle=mode===2?red:g;c.lineWidth=3.2;c.stroke();c.restore();
 if(!dark){c.save();c.beginPath();c.ellipse(8,12.8,3.2,1.1,-.2,0,7);c.fillStyle='rgba(255,255,255,.9)';c.fill();c.restore()}
 return cv;
}
const LBL=['Musik und Geräusche an','Nur Geräusche','Ton aus'];
// Nach einem Materialwechsel (z. B. neues Gebiet) das Zeichen passend zur neuen Schriftfarbe malen
const redraws=[],redraw=()=>redraws.forEach(f=>f());
function button(b){
 const draw=()=>{b.classList.add('sndbtn');b.textContent='';const m=getComputedStyle(b).color.match(/[\d.]+/g)||[255,255,255],dark=(.2126*m[0]+.7152*m[1]+.0722*m[2])<110;const ic=speaker(st.mode,dark,document.documentElement.dataset.skin?m.slice(0,3).map(Number):null);ic.setAttribute('aria-hidden','true');b.appendChild(ic);b.classList.toggle('off',st.mode===2);b.setAttribute('aria-label',LBL[st.mode]);b.title=LBL[st.mode]};
 draw();redraws.push(draw);
 b.addEventListener('click',()=>{st.mode=(st.mode+1)%3;try{localStorage.setItem(K,JSON.stringify(st))}catch(e){}draw();if(st.mode===0)start();else stop();if(st.mode<2)play('tap')});
}
const go=()=>{ac();unlockIOS();start()};['pointerdown','touchend','pointerup','click','keydown'].forEach(t=>addEventListener(t,go,true));
document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden){const w=want;stop();want=w;ctx.suspend()}else{ctx.resume();if(want)start()}});
// Startbild: großer Titel und blinkendes "Tippe zum Starten".
function splash(title,cb,sub,free){
 const d=document.createElement('div');d.className='splash';
 d.innerHTML=`<h2></h2>${sub?'<small></small>':''}<div class="blink">Tippe zum Starten</div>${free?'<button class="splash-free" type="button">Freies Spiel</button>':''}`;
 // zweiter Weg: „Freies Spiel“ öffnet das Auswahlblatt des Spiels statt der Level
 if(free)d.querySelector('.splash-free').addEventListener('click',e=>{e.preventDefault();e.stopPropagation();d.remove();ac();unlockIOS();start();play('tap');free()});
 d.querySelector('h2').textContent=title;if(sub)d.querySelector('small').textContent=sub;
 d.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();d.remove();ac();unlockIOS();start();play('tap');cb&&cb()},{once:true});
 document.body.appendChild(d);
 // Lange Titel nie mitten im Wort umbrechen („Farbröhrche/n“), sondern kleiner setzen
 const h=d.querySelector('h2'),fit=()=>{if(!h.isConnected)return;h.style.fontSize='';h.style.overflowWrap='normal';let f=parseFloat(getComputedStyle(h).fontSize),n=0;while(h.scrollWidth>h.clientWidth+1&&f>22&&n++<40){f-=2;h.style.fontSize=f+'px'}};
 fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('resize',fit);
}
document.addEventListener('click',e=>{if(e.target.closest('[data-board]')&&parent!==window)parent.postMessage('spielkiste:board','*')});
// Tempo der Musik (z. B. schneller je Welt); 1 = normal
function rate(x){mrate=Math.max(.5,Math.min(2,+x||1));if(msrc&&ctx)try{msrc.playbackRate.setTargetAtTime(mrate,ctx.currentTime,.3)}catch(e){msrc.playbackRate.value=mrate}}
// leises Rollgeräusch (z. B. Murmeln): Lautstärke 0..1 setzen, 0 = aus
let rollG=null;function roll(v){v=st.mode===2?0:Math.max(0,Math.min(1,v||0));if(!ctx){if(!v||!ac())return}
 if(!rollG){const n=ctx.sampleRate*2,b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);let last=0;for(let i=0;i<n;i++){last=(last+.04*(Math.random()*2-1))/1.04;d[i]=last*3.2}
  const src=ctx.createBufferSource();src.buffer=b;src.loop=true;const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=520;const f2=ctx.createBiquadFilter();f2.type='peaking';f2.frequency.value=180;f2.gain.value=6;
  rollG=ctx.createGain();rollG.gain.value=0;src.connect(f).connect(f2).connect(rollG).connect(master);src.start()}
 rollG.gain.setTargetAtTime(v*.5,ctx.currentTime,.08)}
window.Sound={play,knoten:()=>st.mode===2||!ac()?null:{ctx,master},roll,start,stop,button,redraw,splash,rate,song(s){song=s;step=0},state:()=>({sounds:Object.keys(buf).length,music:!!msrc,synth:!!timer})};
})();
// ---------- Schein: weiches Aufleuchten statt gezeichneter Ringe ----------
// f = '#rrggbb', a = Deckkraft in der Mitte. Der Schein läuft nach außen weich aus, er hat keine Kante.
window.Schein=(c,x,y,r,f,a=.6)=>{if(r<=0||a<=0)return;const n=parseInt(f.slice(1,7),16),q=(n>>16)+','+(n>>8&255)+','+(n&255),g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,`rgba(${q},${a})`);g.addColorStop(.45,`rgba(${q},${a*.45})`);g.addColorStop(1,`rgba(${q},0)`);c.save();c.globalCompositeOperation='lighter';c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.restore()};
// ---------- Wink: Das Element selbst hüpft und schwillt an, statt dass ein Punkt oder Ring darüberliegt ----------
// Wink(()=>({x,y}) im Fenster, {move:[dx,dy], el:()=>Element oder Liste, r}) → {stop, zu()}. Knöpfe und Kacheln bewegen sich
// selbst, eine Liste nacheinander (Wischweg). Bei Dingen auf der
// Leinwand schwillt der Bildausschnitt dort an (in Ruhe deckungsgleich, also unsichtbar); mit move zeigt er den Weg vor.
// Regeln: Das Element bleibt an seinem Platz, überdeckt keine Nachbarn und gibt nach drei Runden Ruhe.
// Die Bewegung wird an ein vorhandenes transform angehängt (composite 'add'). Die Eigenschaften scale/translate wären falsch:
// Sie wirken vor dem transform und schieben Dinge weg, die per translate(x,y) an ihrem Platz liegen.
window.Wink=(at,o={})=>{const T=1300,RUHE=4500,RUNDEN=3,still=matchMedia('(prefers-reduced-motion:reduce)').matches||!(window.KeyframeEffect&&'composite' in KeyframeEffect.prototype),R=o.r||38;
 let raf=0,lens=null,an=[],ziel=null,zu=false,t0=performance.now(),n=0,naechste=0;
 const frei=()=>{for(const a of an)a.cancel();an=[];ziel=null;n=0;t0=performance.now();if(lens)lens.style.display='none'};
 const unter=p=>document.elementsFromPoint(p.x,p.y).find(e=>!e.closest('.co-tip,.wink-bild')&&getComputedStyle(e).pointerEvents!=='none');
 // Um die eigene Mitte wachsen, egal wo transform-origin liegt
 const um=d=>{const[x,y]=getComputedStyle(d).transformOrigin.split(' ').map(parseFloat);let cx=d.offsetWidth/2,cy=d.offsetHeight/2;if(d.getBBox){const b=d.getBBox();cx=b.x+b.width/2;cy=b.y+b.height/2}const a=cx-x,b=cy-y;return(s,dx,dy)=>({transform:`translate(${a+(dx||0)}px,${b+(dy||0)}px) scale(${s}) translate(${-a}px,${-b}px)`})};
 const huepf=(d,i,lauf)=>{if(!d.animate)return[];
  if(still)return[d.animate([{filter:'brightness(1)'},{filter:'brightness(1.25)'},{filter:'brightness(1)'}],{duration:2200})];
  if(lauf==='f')return[d.animate([{filter:'none'},{filter:'sepia(.55) saturate(2.6)',offset:.35},{filter:'none'}],{duration:T,iterations:2})];
  const f=um(d),k=(s,dx,dy,offset,easing)=>Object.assign(f(s,dx,dy),{offset,easing:easing||'ease-in-out'});
  if(lauf==='x'){const m=o.move,q=16/Math.max(1,Math.hypot(...m)),x=m[0]*q,y=m[1]*q;return[d.animate([k(1,0,0,0),k(1,x,y,.3),k(1,-x,-y,.65),k(1,0,0,1)],{duration:1700,iterations:2,composite:'add'})]}
  return[d.animate([k(1,0,0,0,'ease-out'),k(1.07,0,-5,.24,'ease-in'),k(.98,0,0,.46,'ease-out'),k(1.03,0,-2,.62,'ease-in'),k(1,0,0,.8),k(1,0,0,1)],{duration:T,delay:i*170,iterations:2,composite:'add'})]};
 const tick=now=>{raf=requestAnimationFrame(tick);let p=null;try{p=at&&at()}catch(e){}if(!p){zu=false;frei();return}
  const e=unter(p);zu=!!(e&&e.closest('.overlay,.lm,.splash,.gs'));if(!e||zu){frei();return}
  const knopf=e.closest('button,.btn,.tb,[role=button]');let d=knopf||e;const E=o.el&&[].concat(o.el()).filter(Boolean),b=d.getBoundingClientRect();if(E&&E.length)d=E[0];
  if(d.tagName!=='CANVAS'&&(E||knopf||b.width<200&&b.height<200)){if(lens)lens.style.display='none';if(ziel!==d){frei();ziel=d;naechste=0}
   if(n>=RUNDEN||an.some(a=>a.playState!=='finished'))return;if(an.length){an=[];naechste=now+RUHE}if(now<naechste)return;
   n++;const lauf=o.move&&!(E&&E.length>1)?'x':knopf||E?'k':'f';an=(E&&E.length?E:[d]).flatMap((d,i)=>huepf(d,i,lauf));return}
  if(an.length||ziel)frei();const c=d.tagName==='CANVAS'?d:document.elementsFromPoint(p.x,p.y).find(q=>q.tagName==='CANVAS');const g0=c&&c.getContext('2d');if(!g0||still)return;
  const zeit=now-t0,runde=2*T+RUHE;if(zeit>runde*RUNDEN||zeit%runde>2*T){if(lens)lens.style.display='none';return}
  if(!lens){lens=document.createElement('canvas');lens.className='wink-bild';lens.style.cssText=`position:fixed;z-index:4;width:${R*2}px;height:${R*2}px;margin:${-R}px 0 0 ${-R}px;pointer-events:none;border-radius:50%;-webkit-mask-image:radial-gradient(circle,#000 58%,transparent 71%);mask-image:radial-gradient(circle,#000 58%,transparent 71%)`;document.body.appendChild(lens)}
  const q=c.getBoundingClientRect(),kx=c.width/q.width,ky=c.height/q.height,px=Math.round(R*2*kx);if(lens.width!==px)lens.width=lens.height=px;
  const g=lens.getContext('2d');g.clearRect(0,0,px,px);g.drawImage(c,(p.x-q.left-R)*kx,(p.y-q.top-R)*ky,R*2*kx,R*2*ky,0,0,px,px);
  const k=(zeit%runde%T)/T;let sc=1,dx=0,dy=0,al=1;
  if(o.move){const w=Math.min(1,k/.7),z=w*w*(3-2*w);dx=o.move[0]*z;dy=o.move[1]*z;al=k<.12?k/.12:k<.6?1:Math.max(0,1-(k-.6)/.25);al*=.85}
  else{const w=k/.7;if(w<1){sc=1+.13*Math.exp(-2*w)*Math.abs(Math.sin(w*Math.PI*2));dy=-4*(sc-1)/.1}}
  lens.style.display='';lens.style.left=p.x+dx+'px';lens.style.top=p.y+dy+'px';lens.style.opacity=al;lens.style.scale=sc};
 raf=requestAnimationFrame(tick);
 return{stop(){cancelAnimationFrame(raf);frei();if(lens)lens.remove()},zu:()=>zu}};
// ---------- Mini-Anleitung beim ersten Spielen (einmalig je Spiel) ----------
// Coach.run(game, steps): steps = [{id, at:()=>({x,y}) im Fenster, move:[dx,dy] für Wischen (sonst Tippen), text}]
// Das Spiel meldet ausgeführte Handgriffe mit Coach.did(id). Ein Schritt endet, wenn er gemacht wurde
// oder man auf „Verstanden“ tippt. Es gibt keinen Zeigekreis: Das gemeinte Element macht sich
// selbst bemerkbar (Wink, siehe unten), und man spielt direkt darauf.
(()=>{const KEY='spielkiste.coach';let seen={};try{seen=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
 let run=null;
 const css=`.co-tip{position:fixed;z-index:41;left:50%;transform:translateX(-50%);width:min(340px,calc(100vw - 28px));box-sizing:border-box;background:#fffaf0;color:#4a2a10;
  border-radius:20px;padding:12px 14px 10px;font:700 18px/1.3 Spielschrift,system-ui,sans-serif;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.35);animation:coIn .25s ease-out}
 .co-tip small{display:block;font-size:14px;color:#7a5a3a;margin-bottom:2px}
 .co-tip.row{display:flex;align-items:center;gap:12px;text-align:left;padding:10px 12px}.co-tip.row br,.co-tip.row small{display:none}.co-tip.row span{flex:1}.co-tip.row button{margin-top:0;flex:none}
 .co-tip button{margin-top:8px;border:0;border-radius:14px;padding:8px 18px;min-height:44px;font:800 16px Spielschrift,system-ui,sans-serif;color:#5a2e0c;background:linear-gradient(#f6d29a,#d99a52);box-shadow:0 3px 0 #8e5522}
 @keyframes coIn{from{opacity:0;transform:translate(-50%,8px)}}`;
 function el(t,c){const e=document.createElement(t);if(c)e.className=c;return e}
 function clear(){if(!run)return;run.wink&&run.wink.stop();run.tip.remove();cancelAnimationFrame(run.raf)}
 function show(){const st=run.steps[run.i];if(!st){finish();return}
  if(st.key){seen[st.key]=1;try{localStorage.setItem(KEY,JSON.stringify(seen))}catch(e){}}
  const tip=run.tip;run.wink&&run.wink.stop();run.wink=st.at&&!document.documentElement.hasAttribute('data-eigenwink')?Wink(st.at,{move:st.move,r:st.r,el:st.el}):null;
  tip.innerHTML=`${run.steps.length>1?`<small>${run.i+1} von ${run.steps.length}</small>`:''}<span>${st.text}</span><br><button type="button">Verstanden</button>`;
  tip.classList.toggle('row',(st.tip==='foot'||st.tip==='head')&&st.text.length<70);
  tip.querySelector('button').onclick=e=>{e.stopPropagation();next()};
  const place=()=>{if(!run)return;const cov=document.querySelector('.lm,.splash,.gs,#home:not([hidden]),.modescreen:not([hidden]),.overlay:not([hidden])')||run.wink&&run.wink.zu();tip.style.visibility=cov?'hidden':'';if(cov){run.raf=requestAnimationFrame(place);return}let p=null;try{p=st.at&&st.at()}catch(e){finish();return}
   const y=p?p.ty||p.y:innerHeight/2;if(st.tip==='top'||st.tip==='head'){tip.style.bottom='';tip.style.top='calc(10px + env(safe-area-inset-top))'}else if(st.tip==='foot'){tip.style.top='';tip.style.bottom='calc(10px + env(safe-area-inset-bottom))'}else if(st.tip==='bottom'){tip.style.top='';tip.style.bottom='calc(96px + env(safe-area-inset-bottom))'}else if(st.tip==='bild'||y>innerHeight*.55){tip.style.top='';tip.style.bottom=(innerHeight-y+52)+'px'}else{tip.style.bottom='';tip.style.top=(y+52)+'px'}
   run.raf=requestAnimationFrame(place)};
  cancelAnimationFrame(run.raf);place()}
 function next(){if(!run)return;run.i++;if(run.i>=run.steps.length)finish();else show()}
 function finish(){if(!run)return;seen[run.game]=1;try{localStorage.setItem(KEY,JSON.stringify(seen))}catch(e){}clear();run=null}
 window.Coach={
  run(game,steps,force){if((seen[game]&&!force)||!steps.length)return;if(run)clear();
   if(!document.getElementById('co-css')){const s=el('style');s.id='co-css';s.textContent=css;document.head.appendChild(s)}
   run={game,steps,i:0,tip:el('div','co-tip')};document.body.append(run.tip);show()},
  did(id){if(run&&!run.wait&&run.steps[run.i]&&run.steps[run.i].id===id){run.wait=1;setTimeout(()=>{if(run){run.wait=0;next()}},350)}},
  active:()=>!!run,
  // Macht das Spiel den Handgriff selbst vor? Sekunden seit Beginn, 0 = nein. Nach „dauer“ Sekunden ist Ruhe.
  zeigt(id,dauer){const st=run&&!run.wait&&run.steps[run.i];if(!st||st.id!==id||run.tip.style.visibility==='hidden')return 0;const t=performance.now();if(run.vor!==st){run.vor=st;run.vt=t}const s=(t-run.vt)/1000+.001;return s<dauer?s:0},stop(){if(run){clear();run=null}},seen:g=>!!seen[g]};
})();
// ---------- Siegmoment (gleich in allen Spielen) ----------
// Sobald ein Sieger-Fenster aufgeht (Fenster mit Sternen), strahlt hinter ihm warmes Licht mit langsam kreisenden
// Strahlen, und goldene Funken springen aus dem Fenster. Die Spiele müssen dafür nichts tun.
(()=>{if(typeof MutationObserver==='undefined')return;
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const won=o=>{if(o.hidden)return false;if(o.dataset.win==='1')return true;const s=[...o.querySelectorAll('.stars,.wst,#ostars,.rec')].find(e=>!e.hidden&&e.offsetParent!==null);return !!s};
 let cur=null;
 function start(o){stop();const box=o.querySelector('.box');if(!box)return;
  const cv=document.createElement('canvas');cv.className='cele';cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0';
  o.insertBefore(cv,o.firstChild);if(getComputedStyle(box).zIndex==='auto')box.style.zIndex='1';
  const g=cv.getContext('2d'),dpr=Math.min(2,devicePixelRatio||1),P=[];let t0=performance.now(),last=t0,raf=0;
  const fit=()=>{cv.width=cv.clientWidth*dpr;cv.height=cv.clientHeight*dpr};fit();
  const burst=(n,sp)=>{const r=box.getBoundingClientRect(),q=cv.getBoundingClientRect(),cx=r.left-q.left+r.width/2,cy=r.top-q.top+r.height*.3;
   for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=sp*(.35+Math.random()*.65);P.push({x:cx+Math.cos(a)*r.width*.3,y:cy+Math.sin(a)*r.height*.15,vx:Math.cos(a)*v,vy:Math.sin(a)*v-sp*.35,t:0,d:1.1+Math.random()*.9,s:1.5+Math.random()*2.8,c:Math.random()<.35?'255,255,255':Math.random()<.5?'255,214,110':'255,180,70',tw:Math.random()*6})}};
  if(!calm){burst(46,420);setTimeout(()=>cur&&cur.cv===cv&&burst(30,320),520);setTimeout(()=>cur&&cur.cv===cv&&burst(24,260),1080)}
  const draw=now=>{const dt=Math.min(.05,(now-last)/1000),T=(now-t0)/1000;last=now;if(cv.width!==cv.clientWidth*dpr)fit();
   const W=cv.width/dpr,H=cv.height/dpr,r=box.getBoundingClientRect(),q=cv.getBoundingClientRect(),cx=r.left-q.left+r.width/2,cy=r.top-q.top+r.height*.32;
   g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);g.globalCompositeOperation='lighter';
   const k=Math.min(1,T/.5),R=Math.hypot(W,H)*.75;
   // Strahlen
   g.save();g.translate(cx,cy);g.rotate(calm?0:T*.12);const N=14;for(let i=0;i<N;i++){g.rotate(Math.PI*2/N);const gr=g.createLinearGradient(0,0,R,0);gr.addColorStop(0,`rgba(255,220,140,${.16*k})`);gr.addColorStop(1,'rgba(255,200,100,0)');g.fillStyle=gr;g.beginPath();g.moveTo(0,0);g.lineTo(R,-R*.09);g.lineTo(R,R*.09);g.closePath();g.fill()}g.restore();
   // warmer Hof
   const pulse=calm?1:.9+.1*Math.sin(T*2.2),hr=Math.max(r.width,r.height)*.95*pulse,gr=g.createRadialGradient(cx,cy,0,cx,cy,hr);gr.addColorStop(0,`rgba(255,226,150,${.34*k})`);gr.addColorStop(.5,`rgba(255,190,90,${.14*k})`);gr.addColorStop(1,'rgba(255,170,60,0)');g.fillStyle=gr;g.beginPath();g.arc(cx,cy,hr,0,Math.PI*2);g.fill();
   // Funken
   for(let i=P.length-1;i>=0;i--){const p=P[i];p.t+=dt;if(p.t>=p.d){P.splice(i,1);continue}p.vy+=420*dt;p.vx*=1-1.2*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const a=(1-p.t/p.d)*(.6+.4*Math.sin(T*18+p.tw));
    g.fillStyle=`rgba(${p.c},${a*.35})`;g.beginPath();g.arc(p.x,p.y,p.s*2.6,0,Math.PI*2);g.fill();g.fillStyle=`rgba(${p.c},${a})`;g.beginPath();g.arc(p.x,p.y,p.s,0,Math.PI*2);g.fill()}
   g.globalCompositeOperation='source-over';
   if(cur&&cur.cv===cv&&(T<30||P.length))raf=requestAnimationFrame(draw)};
  raf=requestAnimationFrame(draw);cur={o,cv,stop:()=>{cancelAnimationFrame(raf);cv.remove()}}}
 function stop(){if(cur){cur.stop();cur=null}}
 const check=()=>{const o=[...document.querySelectorAll('.overlay')].find(won);if(o&&(!cur||cur.o!==o))start(o);else if(!o&&cur)stop()};
 const go=()=>{new MutationObserver(()=>requestAnimationFrame(check)).observe(document.body,{subtree:true,attributes:true,attributeFilter:['hidden']});check()};
 if(document.body)go();else addEventListener('DOMContentLoaded',go);
})();
// Tempo auf schwächeren Handys: Spiele holen ihre Leinwand-Auflösung über Perf.dpr(max).
// Läuft ein Spiel dauerhaft ruckelig (unter ~45 Bildern/s), senkt Perf die Auflösung in kleinen Stufen
// (nie unter 1,5) und meldet das als resize, damit das Spiel neu aufbaut. Die Stufe wird je Spiel und Gerät 14 Tage gemerkt.
window.Perf=(()=>{
 const K='spielkiste.dprcap.'+((location.pathname.match(/games\/(\w+)\.html/)||[])[1]||'start'),andr=/Android/i.test(navigator.userAgent);
 let cap=Infinity,used=0,watching=false;
 try{const s=JSON.parse(localStorage.getItem(K)||'null');if(s&&Date.now()-s.t<14*864e5)cap=s.cap}catch(e){}
 const top=()=>Math.min(devicePixelRatio||1,andr?2.5:3);
 function dpr(max){const d=Math.max(1,Math.min(max||3,top(),cap));used=Math.max(used,d);watch();return d}
 // Bildabstände messen; nur zählen, solange die Seite sichtbar ist und das Spiel läuft
 const iv=[];let last=0,calm=0,sum=0;
 function watch(){if(watching)return;watching=true;calm=performance.now()+3000;
  const tick=t=>{requestAnimationFrame(tick);
   if(document.hidden||document.querySelector('.lm,.splash,.gs,.overlay:not([hidden])')){last=0;iv.length=0;sum=0;return}
   if(last&&t>calm){iv.push(t-last);sum+=t-last;if(sum>=2000&&iv.length>=20){check();iv.length=0;sum=0}}last=t};
  requestAnimationFrame(tick);
  document.addEventListener('visibilitychange',()=>{last=0;calm=performance.now()+1500});
  addEventListener('resize',()=>{last=0;iv.length=0;sum=0;calm=performance.now()+1500})}
 function check(){const a=iv.slice().sort((x,y)=>x-y),med=a[a.length>>1];
  // iPhone/PC im Stromsparmodus laufen fest mit 30 Bildern/s: das ist kein Ruckeln, dann nichts ändern (Android drosselt so nicht)
  const locked=!andr&&a.filter(x=>x>30&&x<36).length>a.length*.7;
  if(med<22||locked||used<=1.5||window.__noPerfAuto)return;
  cap=Math.max(1.5,Math.round(used*.8*20)/20);used=0;
  try{localStorage.setItem(K,JSON.stringify({cap,t:Date.now()}))}catch(e){}
  dispatchEvent(new Event('resize'))}
 return{dpr,get cap(){return cap},reset(){cap=Infinity;try{localStorage.removeItem(K)}catch(e){}}};
})();
// Tipps: höchstens drei je Level oder Rätsel. Die Zahl der übrigen Tipps steht als Plakette auf dem Knopf.
window.Tipps={MAX:3,show(btn,left,free){if(!btn)return;left=Math.max(0,left);let b=btn.querySelector('.tipn');if(!b){b=document.createElement('b');b.className='tipn';b.setAttribute('aria-hidden','true');btn.appendChild(b);if(getComputedStyle(btn).position==='static')btn.style.position='relative'}
 b.textContent=left;btn.classList.toggle('tip-out',left<=0&&!free);btn.setAttribute('aria-label','Tipp, noch '+left)},
 text:'Alle drei Tipps sind verbraucht.'};
// Zurück in zwei Schritten: Spiel → Karte oder Auswahl des Spiels → Spielkiste, auch mit Wischgeste und Zurück-Taste.
// Ein Spiel meldet sich mit an({tiefe, schritt}) an: tiefe() ist 1 in der Auswahl, von der aus es zur Spielkiste geht, sonst 2;
// schritt() geht einen Schritt zurück wie der Knopf. Die Startseite (index.html) führt danach den Verlauf des Browsers.
window.Zurueck=(()=>{let S=null,alt=0;
 const melde=()=>{if(!S||parent===window)return;const n=S.tiefe();if(n!==alt){alt=n;parent.postMessage({t:'spielkiste:tiefe',n},'*')}},bald=()=>[0,80,500].forEach(z=>setTimeout(melde,z));
 document.addEventListener('click',bald,true);
 return{an(o){S=o;bald()},schritt(){if(!S)return;alt=0;S.schritt();bald()}}})();
