// Ablauf, Steuerung und Fenster für Minigolf (minigolf.html) und Golf (golf.html). Welches von beiden läuft, steht als data-art am html.
document.body.insertAdjacentHTML('afterbegin',`<main id="buehne"><canvas id="cv"></canvas>
<header class="bar"><button class="btn" id="back" aria-label="Zurück"><i class="ar" aria-hidden="true"></i></button><div id="kopf" class="st"><b></b><span></span></div><button class="btn" id="snd"></button></header>
<div id="lage" class="st"><span id="weit"></span><span id="wind" hidden><svg viewBox="-24 -24 48 48" aria-hidden="true"><path d="M-17-5H2V-15L20 0 2 15V5H-17Z" fill="#fffaf0" stroke="#0a2c1e" stroke-width="3.5" stroke-linejoin="round" paint-order="stroke"/></svg><em style="font-style:normal"></em></span></div>
<b id="zm" class="st" hidden></b><div id="tipp" class="st weg"></div>
<div id="fuss" class="bar" style="background:none;box-shadow:none"><div id="schl" hidden><button aria-label="Längerer Schläger"><i></i></button><div id="sn" class="st"><b></b><span></span></div><button aria-label="Kürzerer Schläger"><i></i></button></div><span id="luecke" hidden></span><button class="btn" id="ueber">Überblick</button></div>
<div id="flug"></div>
<div id="win" hidden><div class="stars"><i>★</i><i>★</i><i>★</i></div><h2 class="st" id="wint"></h2><div class="st" id="wtal"><span class="tal"></span><button id="wziel" hidden><i><u></u></i><img alt=""></button></div><button id="next"><span><b></b><em></em></span><i aria-hidden="true"></i><svg class="fa" viewBox="0 0 44 78" aria-hidden="true"><path d="M7 4C18-2 27 11 42 5V28C28 34 19 21 7 27Z" fill="#e2483d"/><path d="M4 2h5v74H4z" fill="#fffaf0"/><path d="M4 18h5v14H4zM4 46h5v14H4z" fill="#d84a40"/><circle cx="6.500" cy="3" r="3.500" fill="#ffcb3d"/></svg><img class="ba" alt=""></button><button id="again">Nochmal</button></div>
<div id="kab" role="dialog" aria-label="Umkleide" hidden><div class="kopf bar" style="background:none;box-shadow:none"><button class="btn" id="kzu"><i class="ar" aria-hidden="true"></i>Zurück</button><span class="tal st" id="kst"></span></div><h2 class="st" id="kn"></h2><div id="tabs"><button data-t="g">Figuren</button><button data-t="b">Bälle</button></div><div id="wahl"></div><button class="rasen" id="nimm"></button></div>
<div id="home"><h1 id="titel"></h1>
<div class="unten"><button id="los" class="haupt"><i aria-hidden="true"></i><span><b></b><em></em></span></button><div id="wege"><button id="alle"><img src="../art/golf/fahne.webp" alt=""><span></span></button><button id="frei"><img src="../art/golf/b-weiss.webp" alt="">Freies Spiel</button><button id="figur"><img alt="">Umkleide</button></div></div>
<div class="kopf bar" style="background:none;box-shadow:none"><button class="btn" id="hback"><i class="ar" aria-hidden="true"></i>Zurück</button><span class="tal st" id="hab"></span></div></div>
<div id="lade"><img src="../art/golf/b-weiss.webp" alt=""></div></main>`);
(async()=>{
const ART=document.documentElement.dataset.art,SPIEL=ART==='mini'?'minigolf':'golf',PR=ART==='mini'?'m':'g';
const K=GolfKern,M=GolfModelle,$=id=>document.getElementById(id),PI=Math.PI,{cl,mix,sst}=K,TEST=location.hash.startsWith('#test');
const PROF=(localStorage.getItem('spielkiste.profile')||'').replace(/"/g,''),KEY=`spielkiste.${SPIEL}.${PROF}`;
// stars: m<n> = Minigolf-Bahn, g<n> = Golfloch. Bis Dezember 2026 waren beide ein Spiel mit gemeinsamem Stand: Jedes nimmt sich daraus nur seinen Teil.
let save={[ART]:{level:1,max:1},stars:{},taler:0,figur:'fuchs',ball:'weiss',figuren:['fuchs'],baelle:['weiss'],tips:{}};try{const AK='spielkiste.golf.'+PROF,MK='spielkiste.minigolf.'+PROF,alt=JSON.parse(localStorage.getItem(AK));if(alt&&alt.mini&&!localStorage.getItem(MK))localStorage.setItem(MK,JSON.stringify({...alt,golf:undefined,art:undefined}));const s=JSON.parse(localStorage.getItem(KEY));if(s)save={...save,...s};if(ART==='golf'){delete save.mini;delete save.art}for(const k in save.stars)if(k[0]!==PR)delete save.stars[k];if(save.frei&&save.frei.a!==ART)save.frei=null}catch(e){}
const punkte=()=>save[ART].max-1,keep=()=>{save.max=buch().max;try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}};
const store=()=>{keep();if(parent!==window)parent.postMessage({t:'spielkiste:save',game:SPIEL,save,score:punkte()},'*')};
const zahl=n=>Math.floor(n).toLocaleString('de-DE'),TB='../art/bienen3d/taler.webp',TI=`<img src="${TB}" alt="Taler">`;
const figur=()=>M.GOLFER.find(l=>l.id===save.figur)||M.GOLFER[0],ballArt=()=>M.BAELLE.find(l=>l.id===save.ball)||M.BAELLE[0];
const B=new GolfWelt.Buehne($('cv')),G=B.golfer;G.zeige(figur());B.ballArt(ballArt());
let S=null,L=null,art=ART,level=1,fcfg=null,state='lade',paused=false,T=0,neu=true;
const mini=()=>art==='mini',buch=()=>save[art],Wn=()=>mini()?'Bahn':'Loch',sk=n=>(mini()?'m':'g')+n,frei=()=>K.istFrei(level);

// ---------- Schrift, die fliegt ----------
function ruf(t,cls,dauer){const e=document.createElement('b');e.className='st ruf '+(cls||'');e.textContent=t;for(const x of document.querySelectorAll('.ruf'))x.remove();$('flug').appendChild(e);let w=e.offsetWidth;const voll=innerWidth*.86;if(w>voll){e.style.fontSize=parseFloat(getComputedStyle(e).fontSize)*voll/w+'px';w=e.offsetWidth}const x=(innerWidth-w)/2,y=innerHeight*.27;e.animate([{transform:`translate(${x}px,${y+20}px) scale(.3)`,opacity:0},{transform:`translate(${x}px,${y}px) scale(1.12)`,opacity:1,offset:.14},{transform:`translate(${x}px,${y}px) scale(1)`,opacity:1,offset:.24},{transform:`translate(${x}px,${y-8}px) scale(1)`,opacity:1,offset:.82},{transform:`translate(${x}px,${y-40}px) scale(.96)`,opacity:0}],{duration:dauer||1300,easing:'ease-out'}).onfinish=()=>e.remove()}
function plus(x,y,z,n){const p=B.schirm(x,y,z),e=document.createElement('b');e.className='st ruf klein gut';e.textContent='+'+n;$('flug').appendChild(e);const w=e.offsetWidth,a=cl(p.x-w/2,8,innerWidth-w-8),b=Math.max(120,p.y-50);e.animate([{transform:`translate(${a}px,${b}px) scale(.4)`,opacity:0},{transform:`translate(${a}px,${b-24}px) scale(1.1)`,opacity:1,offset:.25},{transform:`translate(${a}px,${b-66}px)`,opacity:0}],{duration:950,easing:'ease-out'}).onfinish=()=>e.remove()}
const summ=ms=>{try{navigator.vibrate&&Sound.mode!==2&&navigator.vibrate(ms)}catch(e){}},ton=(n,r,v)=>Sound.play(n,r?{rate:r,vol:v}:undefined);

// ---------- Bahn laden ----------
const TW={mini:4,golf:8};
function load(a,n,cfg){art=a;level=n;$('win').hidden=true;$('buehne').classList.remove('fertig');if(!K.istFrei(n)){buch().level=n;save.frei=null}else{fcfg=cfg||fcfg;save.frei={a,n,...fcfg}}keep();
 L=K.level(a,n,K.istFrei(n)?fcfg:null);S=new K.Spiel(L);B.baue(L);B.ball.visible=true;stand=null;zug=null;ueb=0;ueKnopf();pauseT=0;geld=0;weg();G.jubel=G.gram=0;
 $('kopf').firstChild.textContent=K.istFrei(n)?'Freies Spiel':Wn()+' '+n;$('schl').hidden=mini();if(!mini()){const e=$('ueber');if(!e.firstElementChild){e.textContent='';const c=document.createElement('canvas'),i=new Image();c.width=112;c.height=144;i.alt='';e.append(c,i)}e.lastChild.src='../art/golf/b-'+save.ball+'.webp';GolfWelt.lochplan(e.firstChild.getContext('2d'),0,0,112,144,L)}$('luecke').hidden=!mini();$('weit').innerHTML='';$('wind').hidden=true;kopf();
 bereit(1);stelle(1)}
function kopf(hops){const s=$('kopf').lastChild;s.textContent=`Par ${L.par} · ${S.schlaege===1?'1 Schlag':S.schlaege+' Schläge'}`;if(hops){s.classList.remove('neu');void s.offsetWidth;s.classList.add('neu')}}
// Vor jedem Schlag: Blickrichtung, Schläger, Entfernung
let zi=null,maus=null,dreh=0,rein=null;let ri=[0,-1],yaw=-PI/2,kl=0,zug=null,ueb=0,ub=0,pauseT=0,geld=0,stand=null,intro=0,laufT=0,von=null;
function bereit(erst){const b=S.b;ri=L.blick&&(L.fest||Math.hypot(b.x,b.z)<.5)?L.blick:K.richtung(L,b.x,b.z);zi=null;dreh=0;rein=null;if(!mini()){const q=K.rat(S);ri=q.r;kl=q.k;schl()}state='ziel';lage();tipps(erst);$('buehne').classList.remove('leise')}
function schl(){const s=K.SCHL[kl],w=s.p?s.c:s.c*K.lageF(L,S.b,s);$('sn').firstChild.textContent=s.name;$('schl').dataset.k=kl<2?'lang':kl===6?'putter':'eisen';$('sn').lastChild.textContent=Math.round(w*2)+' m';const[a,,c]=$('schl').children;$('wind').hidden=!(L.wind.v>.15)||kl===6;a.disabled=kl<=0;c.disabled=kl>=6;G.schlaeger(kl===0?'driver':kl===1?'holz':kl===6?'putter':'eisen')}
function lage(){if(mini()){G.schlaeger('putter');$('weit').innerHTML=S.taler||L.taler.length?`${TI}${S.taler}/${L.taler.length}`:'';return}const d=Math.hypot(L.loch.x-S.b.x,L.loch.z-S.b.z)*2;$('weit').textContent=d<20?d.toFixed(1).replace('.',',')+' m':Math.round(d)+' m';const v=L.wind.v;$('wind').hidden=!(v>.15)||kl===6;if(v>.15)$('wind').lastChild.textContent=v.toFixed(1).replace('.',',')+' m/s'}
// Figur neben den Ball stellen: links vom Ball, bei Platzmangel gespiegelt rechts, sonst neben die Bahn
function platz(x,z,r){const m=mini(),q=m?.52+.3*cl((heb-.6)/.4,0,1):1.02;let s=1,y=null;if(m){const Y=zi||zug?yaw:winkel(ri)+dreh,vorn=k=>(r[1]*-Math.cos(Y)+r[0]*Math.sin(Y))*k;const ok=k=>L.D.w(x+r[1]*q*k,z-r[0]*q*k)>.1&&K.boden(L,x+r[1]*q*k,z-r[0]*q*k)!=='wasser'&&!L.hin.some(o=>o.x!=null&&o.t!=='boost'&&o.t!=='teller'&&Math.hypot(o.x-x-r[1]*q*k,o.z-z+r[0]*q*k)<.5);if(stand&&stand.s<0&&zi&&ok(-1))s=-1;else if(!ok(1))s=ok(-1)?-1:1;/* nie zwischen Kamera und Ball */if(vorn(s)>.5)s=-s;if(!ok(s))y=-.5}const X=x+r[1]*q*s,Z=z-r[0]*q*s;return{x:X,z:Z,y:y!=null?y:B.boden(X,Z),w:-Math.atan2(r[1],r[0])+(s<0?PI:0),s}}
function stelle(hart){const p=platz(S.b.x,S.b.z,ri);if(hart||!stand){stand=p;von=null}else{von={x:stand.x,y:stand.y,z:stand.z};stand=p;laufT=0;const d=Math.hypot(von.x-p.x,von.z-p.z);if(d>(mini()?14:26))von=null;else von.d=cl(d/(mini()?4.6:11),.25,1.5);if(d<.05)von=null}}
function figurBild(dt){if(L.wiege)B.wz=S.t*L.wiege;B.schwingt=!!zug||ueb>0||state==='intro'||state==='schwung'||state==='lauf'||!!von;G.W.visible=!(state==='kab'&&kabT==='b');const k=mini()?.0235:.044,W=G.W;if(!stand)return;let lauf=0;if(von){laufT+=dt/von.d;if(laufT>=1)von=null}if(von){lauf=1;const u=laufT;W.position.set(mix(von.x,stand.x,u),mix(von.y,stand.y,u),mix(von.z,stand.z,u));if(!mini())W.position.y=B.boden(W.position.x,W.position.z);W.rotation.y=PI/2-Math.atan2(stand.z-von.z,stand.x-von.x);W.scale.setScalar(k)}
 else{if(zug||state==='schwung')stand=platz(S.b.x,S.b.z,[schuss.dx,schuss.dz]);else if(zi&&state==='ziel')stand=platz(S.b.x,S.b.z,zi);W.position.set(stand.x,stand.y,stand.z);W.rotation.y=state==='kab'?kabW:state==='sieg'||state==='won'?-yaw+PI/2+PI:stand.w;W.scale.set(k*stand.s,k,k)}
 // Der Schläger geht genau so weit zurück, wie gezogen wird, trifft den Ball im tiefsten Punkt und schwingt so weit durch, wie er Kraft hatte
 const putt=mini()||kl===6,m=putt?1.2:1.9;let phi=0,hart=0,blick=0;if(zug)phi=-schuss.p*m;else if(state==='schwung'){const u=cl(schwT/schwD,0,1);phi=-schuss.p*m*(1-u*u);hart=1}else if(state==='lauf'){const t=T-schlagT,D=putt?.75:1.6;if(t<D){const e=m*(putt?.22+.7*schlagP:1.05),u=cl(t/(putt?.2:.26),0,1);phi=e*(1-(1-u)*(1-u))*(putt?1-sst(.42,.75,t):1);hart=u<1?1:0}blick=t>.12?1:0}
 G.bild(dt,{phi,hart,lauf,blick,zieht:!!zug,steht:state==='kab'||state==='lauf'&&T-schlagT>=(mini()||kl===6?.75:1.6)||state==='sieg'||state==='won',froh:state==='kab'||state==='sieg'||state==='won'})}

// ---------- Tipps: einmal, kurz, verschwinden mit dem ersten Schlag ----------
const TIP={muehle:'Warte auf die Lücke zwischen den Flügeln.',tor:'Triff, wenn das Gitter oben ist.',schieber:'Warte auf die Lücke.',pendel:'Der Weg ist frei, wenn es zur Seite schwingt.',dreh:'Warte auf die Lücke.',pilz:'Pilze federn den Ball zurück.',rohr:'Triff die Röhre.',kanone:'Roll den Ball in die Kanone.',boost:'Der Streifen macht den Ball schnell.',teller:'Die Scheibe dreht den Ball mit.',schanze:'Mit Schwung über das Wasser.',ameisen:'Durch die Lücke. Die Ameisen tragen den Ball sonst zurück.',frosch:'Der Frosch spuckt den Ball über den Teich.',schlauch:'Mit viel Schwung durch den Looping.',glocke:'Die Glocke öffnet das Tor.',raupe:'Durch, wenn der Bauch oben ist. Am Rand passt der Ball immer.',kelchmitte:'',sand:'Im Sand rollt der Ball schwer.',eis:'Auf Eis rollt er weiter.'};
let demo=0;const MAUS=matchMedia('(hover:hover) and (pointer:fine)').matches;
function tipps(erst){const t=save.tips;let s='';demo=0;if(!t[art]){s=mini()?MAUS?'Zeig auf dein Ziel, zieh zurück und lass los.':'Zieh mit dem Finger zurück und lass los.':MAUS?'Zeig auf dein Ziel, zieh zurück und lass los.':'Zieh zurück und ziele mit dem Fähnchen.';demo=1}
 else if(!mini()&&kl===6&&!t.putt){s='Achte auf das Gefälle.';t.putt=1}
 else if(!mini()&&L.wind.v>1.2&&kl<6&&!t.wind){s='Ziel ein wenig gegen den Wind.';t.wind=1;Wink(()=>{const r=$('wind').getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}},{el:()=>$('wind')})}
 else if(!mini()&&!t.schl&&level>1&&kl<6){s='Mit den Pfeilen wechselst du den Schläger.';t.schl=1}
 else if(mini()&&erst){const l=[...L.hin.map(o=>o.t==='pilz'&&L.welt.id==='winter'?'':o.m||(o.t==='schiene'?o.zu?'':o.stil:o.t)),L.sand?'sand':'',L.eis?'eis':''];for(const k of l)if(TIP[k]&&!t[k]){s=TIP[k];t[k]=1;break}}
 $('tipp').textContent=s;$('tipp').classList.toggle('weg',!s)}

// ---------- Zielen: Finger zurückziehen wie bei einer Schleuder ----------
const cv=$('cv'),schuss={dx:0,dz:-1,p:0};let schwT=0,schwD=.2,schlagT=0;
function weg(){B.bandWeg();fahne.visible=false;$('zm').hidden=true}
const fahne=(()=>{const f=M.fahne(3.2,0xffb52e,2);f.g.traverse(o=>{if(o.isMesh)o.castShadow=false});B.s.add(f.g);f.g.visible=false;return{get visible(){return f.g.visible},set visible(v){f.g.visible=v},f}})();
// Der Ball fliegt genau entgegen dem Zug, auf dem Boden gerechnet: Was man auf dem Bild sieht, stimmt auf der Bahn.
// Mit der Maus zeigt man zuerst auf das Ziel, dann zieht man den Schläger zurück. Seitliches Zittern beim Zurückziehen ändert die Richtung nur fein.
const finger=new Map();let orbit=null;const TOT=8,winkel=v=>Math.atan2(v[1],v[0]),diff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
function ballBild(cam){const b=S.b,p=B.schirm(b.x,b.y,b.z);return p}
// Zielrichtung unter dem Mauszeiger; dicht am Ball bleibt die alte Richtung
function zeige(x,y){const p=ballBild();if(Math.hypot(x-p.x,y-p.y)<26)return null;const q=B.strahl(x,y,S.b.y),dx=q[0]-S.b.x,dz=q[1]-S.b.z,l=Math.hypot(dx,dz);return l>.05?[dx/l,dz/l]:null}
function greif(id,x,y,m){const p=ballBild();zug={id,ax:x,ay:y,x,y,m,w:winkel(zi||ri),bx:p.x,by:p.y,cam:B.cam.clone(),h:[[performance.now(),x,y]],nah:!m||Math.hypot(x-p.x,y-p.y)<26};
 // so viel Weg, wie bis zum Bildrand Platz ist
 const r=nachHinten(),raum=Math.min(r[0]>.01?(innerWidth-x)/r[0]:r[0]<-.01?-x/r[0]:1e9,r[1]>.01?(innerHeight-y)/r[1]:r[1]<-.01?-y/r[1]:1e9)-10;zug.len=Math.min(m?cl(innerHeight*.36,170,320):cl(innerHeight*.25,130,215),Math.max(120,raum));zug.r=!m||zug.nah?[0,1]:r;zug.k=zug.s=0;zug.v=400;zug.lx=x;zug.ly=y;zug.lt=0;demo=0;schuss.p=0;schuss.dx=Math.cos(zug.w);schuss.dz=Math.sin(zug.w)}
// Bildrichtung vom Ziel zum Ball
function nachHinten(){const k=mini()?1:4,q=B.schirm(S.b.x+Math.cos(zug.w)*k,S.b.y,S.b.z+Math.sin(zug.w)*k),x=zug.bx-q.x,y=zug.by-q.y,l=Math.hypot(x,y)||1;return[x/l,y/l]}
cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===2&&state==='ziel'&&!zug){orbit={x:e.clientX,d:dreh,id:e.pointerId};try{cv.setPointerCapture(e.pointerId)}catch(_){}return}
 if(e.pointerType==='touch'){finger.set(e.pointerId,e.clientX);if(finger.size===2&&state==='ziel'){abbruch();orbit={x:0,d:dreh,zwei:1};orbit.x=mitte();return}}
 if(e.button>0||zug||orbit)return;if(state==='intro'){intro=0;state='ziel';return}if(state!=='ziel')return;if(ueb){ueb=0;ueKnopf();return}
 if(e.pointerType==='mouse'){maus=[e.clientX,e.clientY];const z=zeige(...maus);if(z)zi=z}greif(e.pointerId,e.clientX,e.clientY,e.pointerType==='mouse');cv.style.cursor='grabbing';try{cv.setPointerCapture(e.pointerId)}catch(_){}});
const mitte=()=>{let s=0;for(const x of finger.values())s+=x;return s/finger.size};
cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')maus=[e.clientX,e.clientY];if(finger.has(e.pointerId))finger.set(e.pointerId,e.clientX);if(orbit){dreh=orbit.d-((orbit.zwei?mitte():e.clientX)-orbit.x)*.006;return}
 if(zug&&zug.id===e.pointerId){for(const q of e.getCoalescedEvents&&e.getCoalescedEvents().length?e.getCoalescedEvents():[e]){const t=q.timeStamp||performance.now();if(!mini())fein(q.clientX,q.clientY,t);zug.h.push([performance.now(),q.clientX,q.clientY,zug.k,zug.s])}if(zug.h.length>60)zug.h.splice(0,30);zug.x=e.clientX;zug.y=e.clientY;zug.neu=1}});
function abbruch(){zug=null;weg();schuss.p=0;cv.style.cursor=''}
const hoch=e=>{finger.delete(e.pointerId);if(orbit&&(!orbit.zwei||finger.size<2)){if(!finger.size)orbit=null;return}
 if(!zug||zug.id!==e.pointerId)return;if(e.type==='pointercancel'){abbruch();return}zug.x=e.clientX;zug.y=e.clientY;
 // Beim Loslassen zuckt die Hand: Es zählt die Stelle, an der der Zug kurz vorher ruhte
 const t=performance.now(),H=zug.h;for(let i=H.length-1;i>=0;i--)if(t-H[i][0]>=70){if(Math.hypot(H[i][1]-zug.x,H[i][2]-zug.y)<(zug.m?7:13)){zug.x=H[i][1];zug.y=H[i][2];if(H[i].length>3){zug.k=H[i][3];zug.s=H[i][4]}}break}
 rechne();los()};cv.addEventListener('pointerup',hoch);cv.addEventListener('pointercancel',hoch);cv.addEventListener('pointerleave',e=>{if(!zug)maus=null});cv.addEventListener('contextmenu',e=>{e.preventDefault()});addEventListener('keydown',e=>{if(e.key==='Escape'&&zug)abbruch()});
// Golf: Weite und Richtung getrennt. Zurückziehen macht weiter, seitlich ziehen dreht. Wer langsam zieht, steuert dreimal so fein.
function fein(x,y,t){const g=zug,dx=x-g.lx,dy=y-g.ly,dt=g.lt?cl(t-g.lt,4,50):16;if(!dx&&!dy)return;g.lx=x;g.ly=y;g.lt=t;g.v+=(Math.hypot(dx,dy)/dt*1000-g.v)*(1-Math.exp(-dt/60));const f=.32+.68*sst(40,190,g.v);
 g.k+=(dx*g.r[0]+dy*g.r[1])*f;g.s+=(dx*g.r[1]-dy*g.r[0])*f;
 // Grenzen: zurück am Anfang ist immer null, ganz durchgezogen immer voll
 const roh=(x-g.ax)*g.r[0]+(y-g.ay)*g.r[1];g.k=cl(g.k,Math.min(g.len,Math.max(0,(roh-g.len)*4)),Math.min(g.len,Math.max(0,roh*2.4)))}
function rechneGolf(){const s=zug.s,w=zug.w-s*(kl===6?.0016:.0021)*(1+Math.pow(Math.abs(s)/105,1.6));schuss.dx=Math.cos(w);schuss.dz=Math.sin(w);schuss.p=cl((zug.k-TOT)/(zug.len-TOT),0,1)}
function rechne(){if(!mini()){rechneGolf();return}const x=zug.x-zug.ax,y=zug.y-zug.ay,l=Math.hypot(x,y);let k=l;
 if(l>4){const q=B.strahl(zug.bx+x,zug.by+y,S.b.y,zug.cam),d=diff(winkel([S.b.x-q[0],S.b.z-q[1]]),zug.w),g=Math.abs(d);// genau zurück = 0
  const f=zug.nah?1:.22+.78*sst(.3,1.1,g);const w=zug.w+d*f*cl((l-4)/22,0,1);schuss.dx=Math.cos(w);schuss.dz=Math.sin(w);if(!zug.nah&&g<1.1)k=l*Math.cos(g*.8)}
 schuss.p=cl((k-TOT)/(zug.len-TOT),0,1)}
function los(){weg();zug=null;cv.style.cursor='';if(schuss.p<=.012){schuss.p=0;lage();return}if(von){von=null}save.tips[art]=1;$('tipp').classList.add('weg');$('buehne').classList.add('leise');state='schwung';schwT=0;schwD=mini()||kl===6?.07+.1*schuss.p:.2;if(!mini()&&kl<6)ton('whoosh',1.15)}
let schlagP=0;
function schlag(){const p=schlagP=schuss.p;S.schlag(schuss.dx,schuss.dz,p,kl);state='lauf';schlagT=T;kopf(1);yaw=Math.atan2(schuss.dz,schuss.dx);if(mini()||kl===6){ton('flip',1.12-p*.22,.42+p*.85);summ(6+12*p);if(p>.45){B.wackel=.25*p;const b=S.b;B.streu(b.x,b.y-.05,b.z,{n:4+p*6|0,v:1.1*p*(mini()?1:2.2),s:mini()?.028:.07,f:[0xfffaf0,0xffe39a],l:.28,g:2})}}else{ton('launch',[.86,.92,1,1.04,1.1,1.2][kl]);B.wackel=.35*p;summ(18);const b=S.b,bd=K.boden(L,b.x,b.z),f=bd==='sand'?[0xf6e6bc,0xe2cf9a]:[0x7cc252,0x4f8f36,0x8a5a3a];B.streu(b.x,b.y,b.z,{n:bd==='sand'?26:9,v:3.2*p+1,s:.1,f,l:.6,hoch:1.3})}}

// ---------- Ereignisse aus dem Kern ----------
const KONF=[0xe2483d,0xffc93c,0x3f8fd6,0x58b04a,0xf0568f,0xffffff];
function ereignis(e){const b=S.b,h=B.golf?GolfWelt.GK[L.welt.id]:GolfWelt.MK[L.welt.id];
 if(e.t==='bande'){ton('brick',.85+Math.min(.45,e.v*.06),cl(.2+e.v*.17,0,1.15));if(e.v>3)B.streu(e.x,b.y,e.z,{n:4,v:1.2,s:.03,f:[h.k,h.k2],l:.35})}
 else if(e.t==='hin'){const o=e.o;if(o.bild&&o.bild.stups)o.bild.stups();if(o.t==='pilz'){ton('bumper',.95+Math.random()*.15);summ(12);B.streu(e.x,b.y+.2,e.z,{n:8,v:1.6,s:.05,f:[0xffffff,0xe2483d],l:.45})}else ton('brick',.68);if(o.ruf&&T-rufT>1.5){rufT=T;ruf(o.ruf,'',1000)}}
 else if(e.t==='boost'){ton('whoosh',1.4);B.streu(b.x,b.y,b.z,{n:14,v:1.4,s:.05,f:[0xffb52e,0xf0568f,0xfff0a0],l:.5})}
 else if(e.t==='taler'){const w=TW[art];geld+=w;ton('ding',1+S.taler*.12);const i=S.T.indexOf(e.o),m=B.tal[i];m.visible=false;m.userData.weg=1;if(e.ball){ton('pop',1.1);B.streu(e.x,e.y,e.z,{n:26,v:7,s:.28,f:KONF,l:.9,kugel:1,g:6})}else B.streu(e.x,e.y,e.z,{n:12,v:1.8,s:.05,f:[0xffd84f,0xffb52e,0xfff3c0],l:.5});plus(e.x,e.y,e.z,w);if(mini())lage();G.jubel=Math.max(G.jubel,.5)}
 else if(e.t==='platsch'||e.t==='aus'){const g=B.golf?1:.32,w=e.t==='platsch';if(w){ton('pour');B.streu(e.x,B.golf?.1:b.y-.15,e.z,{n:34,v:5.5*g,s:.16*g,f:[0xffffff,0xbfeef5,h.w||0x6fd0d8],l:.8,hoch:1.5})}else ton('lose');ruf(w?'Platsch!':'Im Aus','',1100);G.gram=1.4;pauseT=1.05;B.ball.visible=false;platschO={x:e.x,z:e.z};B.sp.length=0}
 else if(e.t==='gleit'){ton('whoosh',.9);if(e.o.zu){B.ball.visible=false;B.sp.length=0}}
 else if(e.t==='zurueck'){B.ball.visible=true;ton('lose',1.3,.5);G.gram=Math.max(G.gram,.8)}
 else if(e.t==='kegel'){e.o.bild.fall(e);ton('brick',1.1+Math.random()*.3);summ(10);B.streu(e.x,b.y+.1,e.z,{n:7,v:1.4,s:.045,f:e.o.m==='schneemann'?[0xffffff,0xe4eff8,0xd6e6f4]:[0xd9764a,0x7a4e34,0x5bb04a],l:.5})}
 else if(e.t==='alleneune'){const w=20;geld+=w;ruf(L.alle||'Alle neune!','gut',1500);ton('win');G.jubel=2;plus(e.x,b.y+.5,e.z,w)}
 else if(e.t==='glocke'){e.o.bild.knall();ton('ding',.7);ton('ding',1.05);summ(20);ruf('Das Tor ist offen','mittel',1200);B.streu(e.x,b.y+1,e.z,{n:16,v:1.6,s:.05,f:[0xffc93c,0xfff3c0],l:.7,kugel:1,g:2})}
 else if(e.t==='erwischt'){const w=5;geld+=w;ton('bumper',1.25);plus(e.x,b.y+.5,e.z,w);G.jubel=Math.max(G.jubel,.6);B.streu(e.x,b.y+.2,e.z,{n:14,v:1.8,s:.06,f:[0x7a4e34,0x9a6a48,0xffc93c],l:.6})}
 else if(e.t==='abgesetzt'){ton('bounce',1)}
 else if(e.t==='trag'){if(e.o.ruf){geld+=5;ton('whoosh',1.2);ton('ding',1.2);ruf(e.o.ruf,'mittel gut',1300);plus(e.x,b.y+.5,e.z,5);G.jubel=2}else{geld+=10;ton('ding',1.3);ton('win');ruf('Die Königin hilft','mittel gut',1500);plus(e.x,b.y+.5,e.z,10);G.jubel=2}summ(16)}
 else if(e.t==='rein'){ton('pop',.7);if(e.o.bild.lade)e.o.bild.lade();if(e.o.m==='frosch')ton('bump',1.2);B.ball.visible=false;B.sp.length=0}
 else if(e.t==='knall'){ton('bump');summ(40);B.wackel=1;if(e.o.bild.knall)e.o.bild.knall();B.ball.visible=true;B.streu(e.x,b.y+.5,e.z,{n:22,v:2.4,s:.12,f:[0xffffff,0xe6e0da,0xffc93c],l:.7,g:1,br:3,kugel:1})}
 else if(e.t==='raus'){ton('pop',1.15);B.ball.visible=true;schW=0;yaw=Math.atan2(b.vz,b.vx)}else if(e.t==='lande'){ton('bounce',.8);yaw=Math.atan2(b.vz,b.vx)}
 else if(e.t==='auf'){if(!B.golf){ton('bounce',1.1);return}const v=Math.min(1,e.v/12);if(e.b==='sand'){ton('pop',.6);B.streu(e.x,e.y,e.z,{n:26,v:2+v*4,s:.12,f:[h.s,0xe8d5a4],l:.6,hoch:1.5})}else{if(v>.08)ton('bounce',1.2-v*.35);if(v>.25)B.streu(e.x,e.y,e.z,{n:8,v:1+v*2.4,s:.09,f:[h.f,h.f2,h.r],l:.5})}if(e.erst)landeT=T}
 else if(e.t==='krone'){ton('pop',.85);B.streu(e.x,e.y,e.z,{n:24,v:3.4,s:.24,f:L.welt.id==='kirsch'?[0xffc2d6,0xff9fc0,0xffffff]:[0x5c9c42,0x7cc252,0x3f7a34],l:1.3,g:4,br:1.5,flach:1,kugel:1})}
 else if(e.t==='stamm'){ton('bump',1.5);B.wackel=Math.max(B.wackel,.3)}else if(e.t==='stange'){ton('ding',.6);ruf('An die Fahne!','gut')}else if(e.t==='kante'){ton('flip',.72,.3+.5*e.s);G.gram=Math.max(G.gram,.5);if(e.s>.35)summ(12)}
 else if(e.t==='ruhe'){ruheT=T}else if(e.t==='loch')sieg()}
let rufT=-9,platschO=null,landeT=0,ruheT=0;

// ---------- Eingelocht ----------
const lob=()=>{const n=S.schlaege,d=n-L.par;return n===1?(mini()?'Ass!':'Hole-in-one!'):d<=-3?'Albatros!':d===-2?'Eagle!':d===-1?'Birdie!':d===0?'Par!':d===1?'Bogey':'Geschafft!'},sterne=()=>{const d=S.schlaege-L.par;return S.schlaege===1||d<0?3:d===0?2:1};
let siegT=0,feuer=0,erst=false,gewinn=0;
function sieg(){state='sieg';siegH=null;siegT=T;const n=S.schlaege,d=n-L.par,s=sterne();{const e=S.b.ein,g=B.golf?1.5:1;rein={x:e.x,z:e.z,y:B.ly+B.br,vx:e.vx*.75,vz:e.vz*.75,vy:Math.min(0,e.vy)-.6*g,n:0}}setTimeout(()=>{ton('win');ruf(lob(),d<=0||n===1?'gut':'',1450)},260);feuer=n===1?7:d<0?4:d===0?2:1;Etappe.sieg();G.jubel=d<=1||n===1?3.2:1.4;
 // Figur steht zur Feier neben dem Loch
 const a=yaw+PI/2,q=mini()?.85:2.4;let X=L.loch.x+Math.cos(a)*q,Z=L.loch.z+Math.sin(a)*q;if(mini()&&L.D.w(X,Z)<.15){X=L.loch.x-Math.cos(a)*q;Z=L.loch.z-Math.sin(a)*q}stand={x:X,z:Z,y:B.boden(X,Z),w:0,s:1};von=null;
 erst=false;gewinn=geld+(mini()?1:1.6)*[8,16,28][s-1];if(!frei()){const k=sk(level),b=buch();erst=!save.stars[k];save.stars[k]=Math.max(save.stars[k]||0,s);b.max=Math.max(b.max,level+1);gewinn*=1+Math.min(2.5,level/60);b.level=level;if(!erst)gewinn*=.5}else gewinn*=.6;gewinn=Math.round(gewinn);save.taler+=gewinn;save.nach=!frei();store()}
// Wer nichts tut, landet von selbst auf der nächsten Bahn. Ein Tipp irgendwohin geht sofort weiter.
function siegBild(dt){if(feuer>0&&T-siegT>.5+(7-feuer)*.0+feuerN*.24){feuerN++;feuer--;const k=B.golf?1:.34,a=yaw+(Math.random()-.5)*1.5,d=(5+Math.random()*4)*k;B.streu(L.loch.x+Math.cos(a)*d,B.ly+(4+Math.random()*3.5)*k,L.loch.z+Math.sin(a)*d,{n:26,v:8*k,s:.2*k,f:[KONF[feuerN%5],0xffffff,KONF[feuerN%5]],l:.95,kugel:1,g:5*k,br:1.8});ton('pop',.8+Math.random()*.3)}if(T-siegT>1.7&&state==='sieg')fenster();else if(state==='won'&&!verdeckt()){weiterT+=dt;rolle(cl(weiterT/weiterD,0,1));if(weiterT>=weiterD)weiter()}}
let feuerN=0;
// Der Knopf ist selbst eine kleine Bahn: Der Ball rollt zum Loch, und wenn er hineinfällt, geht es weiter
function rolle(k){const b=$('next').lastChild,w=$('next').clientWidth-96,u=cl(k/.94,0,1),x=u*w,f=cl((k-.94)/.06,0,1);b.style.transform=`translate(${x}px,${f*9}px) rotate(${x/17}rad) scale(${1-f*.75})`;b.style.opacity=1-f*f}
let weiterT=0,weiterD=4;
function fenster(){state='won';feuerN=0;const st=sterne();$('wint').textContent=lob();if(frei())Etappe.hide($('win'));else Etappe.show({box:$('win'),worlds:welten(art,1),level,stars:n=>save.stars[sk(n)]||0,first:erst});$('win').hidden=false;$('buehne').classList.add('fertig');const e=[...document.querySelectorAll('#win .stars i')];e.forEach(x=>x.className='');e.forEach((x,k)=>setTimeout(()=>{x.className=(k<st?'on ':'')+'show';if(k<st)ton('ding',1+k*.16)},250+k*260));
 const n=frei()?0:Math.min(level+1,buch().max),w=WL[Math.floor((n-1)/K.JE)];$('next').querySelector('b').textContent=n?Wn()+' '+n:'Weiter';$('next').querySelector('em').textContent=n?(mini()?K.NAME[n-1]:K.LOECHER[n-1]&&K.LOECHER[n-1].n)||(w?w.name:'Weltreise'):'Freies Spiel';$('next').lastChild.src='../art/golf/b-'+save.ball+'.webp';weiterT=0;rolle(0);
 // Am Ende eines Platzes bleibt mehr Zeit zum Feiern
 weiterD=n&&erst&&level%K.JE===0?7:4.2;
 const t0=performance.now(),el=$('wtal').firstChild,f=t=>{const k=cl((t-t0-300)/800,0,1);el.innerHTML=TI+'+'+zahl(gewinn*k);if(k<1&&!$('win').hidden)requestAnimationFrame(f)};f(t0);wunsch()}
// Wofür die Taler sind: Das nächste Tier oder der nächste Ball wartet neben dem Gewinn, der Balken füllt sich bis zum Preis.
// Reicht es, hüpft das Bild, und ein Tipp darauf öffnet die Umkleide.
function wunsch(){const l=[...M.GOLFER.filter(g=>!save.figuren.includes(g.id)).map(l=>({l,t:'g'})),...M.BAELLE.filter(b=>!save.baelle.includes(b.id)).map(l=>({l,t:'b'}))].sort((a,b)=>a.l.p-b.l.p)[0],k=$('wziel');k.hidden=!l;if(!l)return;const{l:{id,name,p},t}=l,da=save.taler>=p,u=k.querySelector('u'),q=v=>100*cl(v/p,0,1)+'%';k.lastChild.src=`../art/golf/${t==='g'?'f':'b'}-${id}.webp`;k.className='';k.setAttribute('aria-label',da?name+' holen':name+', noch '+zahl(p-save.taler)+' Taler');u.style.transition='none';u.style.width=q(save.taler-gewinn);u.offsetWidth;u.style.transition='';setTimeout(()=>{u.style.width=q(save.taler);if(da)k.className='da'},900);k.onclick=e=>{if(!da)return;e.stopPropagation();ton('tap');home();kab();liste(t);const w=[...$('wahl').children].find(b=>b.dataset.l===id);w&&w.click()}}

// ---------- Kamera ----------
// Steht eine Bande oder eine höhere Bahn vor dem Punkt? Dann schaut die Kamera steiler hinein.
function verdecktP(px,py,pz,x,y,z){const l=Math.hypot(px-x,py-y,pz-z),n=Math.ceil(l/.09);for(let i=2;i<n;i++){const u=i/n,X=mix(x,px,u),Y=mix(y,py,u),Z=mix(z,pz,u);if(Y>py-.4)break;const d=L.D.w(X,Z);if(d>-.3&&Y<L.H.w(X,Z)+(d<.03?.24:0)||B.vor&&B.vor(X,Y,Z))return true}return false}
let heb=0,hebZ=0,hebW=0;function hebe(dt,c,s,k,y,zielen){const b=S.b,P=[[b.x,b.y-.04,b.z]];if(zielen&&stand&&!von)P.push([stand.x,stand.y+.28,stand.z]);let z=1.12,nurBall=null;for(const h of[0,.3,.6,.9]){const r=5.7*k*(1-.72*h),H=6.1*k*(1+.22*h),v=p=>verdecktP(b.x-c*r,y+H,b.z-s*r,...p);if(v(P[0]))continue;if(nurBall==null)nurBall=h;if(h<.8&&!(P[1]&&v(P[1]))){z=h;break}}if(z>1&&nurBall!=null)z=nurBall;
 // Beim Rollen nicht auf und ab pumpen: erst wieder flacher, wenn die Sicht eine Weile frei ist
 if(z>=hebZ||zielen||(hebW-=dt)<0){hebZ=z;hebW=.8}heb+=(hebZ-heb)*Math.min(1,dt*3)}
let siegH=null,kabW=0,start=1,schW=0;const WEIT=()=>B.cam.aspect>1.2;
function ueKnopf(){if(mini())$('ueber').textContent=ueb?'Zum Ball':'Überblick';else{$('ueber').classList.toggle('ball',!!ueb);$('ueber').setAttribute('aria-label',ueb?'Zum Ball':'Überblick')}$('tipp').style.visibility=$('schl').style.visibility=ueb?'hidden':''}
function uebersicht(v){const l=L.loch,s=L.start;if(mini()){const cx=(L.x0+L.x1)/2,cz=(L.z0+L.z1)/2,h=Math.max((L.z1-L.z0)*(WEIT()?1.3:.98),(L.x1-L.x0+1.5)/B.cam.aspect*1.05,6);B.blick(cx,h*.98,cz+h*.6,cx,0,cz+h*.02,v)}
 else{const dx=l.x-s.x,dz=l.z-s.z,d=Math.hypot(dx,dz)||1,u=T*.12,h=Math.max(34,d*(WEIT()?.62:.78))+(L.platz?14:0),cx=(l.x+s.x)/2,cz=(l.z+s.z)/2;const e=d*.62+(L.platz?9:0);B.blick(cx-dx/d*e+Math.sin(u)*8,h,cz-dz/d*e,cx+dx/d*d*.05,0,cz+dz/d*d*.05,v)}}
function kamera(dt){const b=S.b,w=WEIT();$('tipp').classList.toggle('zieht',!!zug&&schuss.p>.04);B.fok=null;B.intro=state==='intro';
 if(state==='kab'){const k=mini()?1:2.05,a=kabW-.12,x=stand.x,z=stand.z,y=stand.y,n=kabT==='b';if(n){const k=mini()?1:1.2;B.blick(b.x+Math.sin(a)*1.5*k,b.y+.75*k,b.z+Math.cos(a)*1.5*k,b.x,b.y-.26*k,b.z,5)}else B.blick(x+Math.sin(a)*3.1*k,y+.95*k,z+Math.cos(a)*3.1*k,x,y+(innerHeight<620?.2:.3)*k,z,5);return}
 if(state==='intro'){const D=mini()?L.hand?2.3:1.7:2.9,u=cl(1-intro/D,0,1),e=u*u*(3-2*u);intro-=dt;if(intro<=0){state='ziel';return}
  if(mini()){const x=mix(L.loch.x,b.x,e),z=mix(L.loch.z,b.z,e),r=ri,h=mix(5.4,6.2,e);B.blick(x-r[0]*(5.2+e*.8),h,z-r[1]*(5.2+e*.8),x+r[0]*2.4*e,B.boden(x,z),z+r[1]*2.4*e,7,!start&&u<.02||start);start=0;return}
  const P=L.P,q=(1-e)*(P.length-1),i=Math.min(P.length-2,q|0),t=q-i,x=mix(P[i][0],P[i+1][0],t),z=mix(P[i][1],P[i+1][1],t),j=Math.max(0,i-4),dx=P[i+1][0]-P[j][0],dz=P[i+1][1]-P[j][1],l=Math.hypot(dx,dz)||1,H=mix(9,4,e)+Math.sin(e*PI)*13;B.blick(x-dx/l*17,B.boden(x,z)+H,z-dz/l*17,x+dx/l*4,B.boden(x,z)+1,z+dz/l*4,u<.02?99:4.2,start||u<.02);start=0;return}
 if(ueb&&state==='ziel'){uebersicht(4.5);return}
 if(state==='sieg'||state==='won'){const l=L.loch,u=(T-siegT)*.35,a=yaw+PI+.35+u*.5,r=mini()?(w?4.6:4.3):11,f=innerWidth<innerHeight?.55:.2;if(siegH==null){siegH=.52;if(mini()&&stand)for(const h of[.52,.8,1.1,1.5]){siegH=h;const q=1-(h-.52)*.4;if(![a,a+.4,a+.9].some(w=>verdecktP(l.x+Math.cos(w)*r*q,B.ly+r*h,l.z+Math.sin(w)*r*q,stand.x,stand.y+.25,stand.z)))break}}const rq=r*(1-(siegH-.52)*.4);B.blick(l.x+Math.cos(a)*rq,B.ly+r*siegH,l.z+Math.sin(a)*rq,l.x,B.ly+(state==='won'?-f*r*.35:.25*r*.2),l.z,2.6);return}
 if(pauseT>0){if(!mini())return;return}
 const zielen=state==='ziel'||state==='schwung';let r=ri;
 // Beim Zielen steht das Bild still, damit Hand und Schläger zusammenpassen
 if(mini()){if(zielen&&!zug)yaw=wd(yaw,winkel(ri)+dreh,dt*(orbit?14:5));if(zug)return;
  // Auf einer Schiene schaut die Kamera schräg von der Seite, sonst sähe man den Looping nur als Strich
  const auf=S.weg&&S.weg.art==='schiene'&&!S.weg.o.zu?1:0;schW+=(auf-schW)*Math.min(1,dt*3);
  const c=Math.cos(yaw+schW*.55),s=Math.sin(yaw+schW*.55),k=(w?1.02:1.04)*(state==='lauf'?1.05:1)*(1+schW*.12),v=Math.hypot(b.vx,b.vz),vor=zielen?2.5:2.3+Math.min(1.1,v*.16);const y=S.weg?Math.max(L.H.w(b.x,b.z),b.y-.2):L.H.w(b.x,b.z);hebe(dt,c,s,k,y,zielen);/* große Figur hinter der Bahn: flacher schauen, damit man sie sieht */const tf=L.tief?(1-Math.min(1,heb))*cl((b.z-L.loch.z)/7,0,1):0,zr=5.7*k*(1-.72*heb)*(1+.3*tf),zv=vor*(1-.45*heb)+tf*3.2;B.blick(b.x-c*zr,y+6.1*k*(1+.22*heb)*(1-.2*tf),b.z-s*zr,b.x+c*zv,y,b.z+s*zv,zielen?5:3.6);return}
 // Golf
 const putt=kl===6;
 if(zielen){if(putt&&zug)return;const a0=winkel(ri)+dreh,s=zug||state==='schwung'?Math.atan2(schuss.dz,schuss.dx):a0,d=diff(s,a0);yaw=wd(yaw,a0+(putt?0:zug?Math.sign(d)*Math.max(0,Math.abs(d)-.2):d),dt*(orbit?14:4));const c=Math.cos(yaw),sn=Math.sin(yaw);
  if(putt){const D=Math.hypot(L.loch.x-b.x,L.loch.z-b.z),z=1,h=cl(3.6+D*.2,4.2,8.4)*z,k=cl(6+D*.18,6.6,9.6)*z;B.blick(b.x-c*k,b.y+h,b.z-sn*k,b.x+c*D*.42,b.y,b.z+sn*D*.42,5);return}
  if(zug&&(zug.oben||schuss.p>.02)){zug.oben=1;const g=K.SCHL[kl],C=Math.min(g.c*K.lageF(L,b,g),Math.max(30,Math.hypot(L.loch.x-b.x,L.loch.z-b.z)*1.12)),h=5+C*.3;// Der Ball steht immer knapp über den Tafeln, auch wenn es bergauf oder bergab geht
    const kk=11+C*.2,n=Math.atan2(h,kk)-Math.atan(Math.tan(B.cam.fov*PI/360)*.56);B.blick(b.x-c*kk,b.y+h,b.z-sn*kk,b.x+c*(50-kk),b.y+h-Math.tan(n)*50,b.z+sn*(50-kk),3.4);return}
  const tief=w||innerHeight<620;B.blick(b.x-c*(tief?9:7.4),b.y+(tief?3.9:3.5),b.z-sn*(tief?9:7.4),b.x+c*15,b.y-(tief?2.6:.2),b.z+sn*15,state==='schwung'?7:4);return}
 const v=Math.hypot(b.vx,b.vz),t=T-schlagT;if(v>1.2)yaw=wd(yaw,Math.atan2(b.vz,b.vx),dt*2);const c=Math.cos(yaw),s=Math.sin(yaw);
 if(putt){// ruhig bleiben: das Bild rückt nur halb so weit vor wie der Ball
  const A=S.alt,x=mix(A.x,b.x,.5),z=mix(A.z,b.z,.5),D=Math.hypot(L.loch.x-A.x,L.loch.z-A.z),k=cl(6+D*.18,6.6,9.6);B.blick(x-c*k,b.y+cl(3.6+D*.2,4.2,8.4),z-s*k,mix(b.x,L.loch.x,.45),b.y,mix(b.z,L.loch.z,.45),2.6);return}
 if(t<.42){B.zb.set(b.x,b.y,b.z);B.kv=9;return}
 const fall=b.luft?cl(-b.vy/12,0,1):1,k=mix(9.5,12,fall);B.blick(b.x-c*k,b.y+mix(2.6,6.4,fall),b.z-s*k,b.x+c*mix(3,2,fall),b.y,b.z+s*mix(3,2,fall),cl(1.6+t*1.3,1.6,5))}
const wd=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*Math.min(1,k);
let landung=null;
// Maus ohne Taste: Figur und kurze Linie drehen sich zum Zeiger
function zeiger(){const an=maus&&state==='ziel'&&!ueb&&!orbit&&!von;if(!an){if(state==='ziel')weg();return}const z=zeige(...maus);if(z)zi=z;const r=zi||ri,b=S.b,n=mini()?2.6:kl===6?4:9,P=[];for(let i=0;i<=8;i++){const u=i/8*n,x=b.x+r[0]*u,z=b.z+r[1]*u;P.push([x,B.boden(x,z)+B.br,z])}B.zeigBand(P,mini()?.09:kl===6?.1:.09,0,0);if(mini())B.bu.a.value=.5;else hell(.5)}
function hell(a){B.bu.luft.value=1;B.bu.f.value.copy(B.fHell);B.bu.a.value=a}
function zielBild(){if(demo&&state==='ziel'&&!zug&&!maus){// das Spiel macht den Zug vor: Band wächst und schrumpft
  const u=(T%2.6)/2.6,p=u<.7?sst(0,.55,u)*.62:0;schuss.dx=(zi||ri)[0];schuss.dz=(zi||ri)[1];schuss.p=p;if(p<.03){weg();return}}else if(!zug){zeiger();return}else if(zug.neu){rechne();zug.neu=0}
 if(schuss.p<=.015){weg();return}
 const P=K.vorschau(S,schuss.dx,schuss.dz,schuss.p,kl),fl=!mini()&&kl<6;if(fl)B.zeigFlug(P);else{B.zeigBand(P,mini()?.135:.11,0,schuss.p);if(!mini())hell(.85)}const e=P[P.length-1];landung={x:e[0],y:e[1],z:e[2]};fahne.visible=fl;if(!fl)B.band2.visible=false;if(fl){const g=fahne.f.g,d=Math.hypot(e[0]-B.p.x,e[2]-B.p.z);g.position.set(e[0],B.boden(e[0],e[2]),e[2]);g.scale.setScalar(cl(d/38,.7,2.6));fahne.f.bild(T,-yaw-PI/2+.35,.6)}
 marke(e,fl)}
// Weite in Metern über dem Fähnchen, beim Putten am Ende der Linie
function marke(e,fl){const m=$('zm'),an=!mini()&&!!zug;m.hidden=!an;if(!an)return;const d=Math.hypot(e[0]-S.b.x,e[2]-S.b.z)*2,h=fl?fahne.f.g.scale.x*3.5:.5,p=B.schirm(e[0],B.boden(e[0],e[2])+h,e[2]);m.textContent=(d<20?d.toFixed(1).replace('.',','):Math.round(d))+' m';m.style.transform=`translate(${cl(p.x,44,innerWidth-44)}px,${Math.max(118,p.y-14)}px) translate(-50%,-50%)`}

// ---------- Bild ----------
let last=0,rz=0;const heim=()=>!$('home').hidden,verdeckt=()=>LevelMap.isOpen||FreePlay.isOpen||heim();let heimW=0;
function frame(t){requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000||.016);last=t;if(!S||paused||LevelMap.isOpen||FreePlay.isOpen){if(rollT){rollT=0;Sound.roll(0)}return}if(heim())heimBild(dt);else schritt(dt)}
function heimBild(dt){heimW+=dt;if(S.b.ruhe&&pauseT<=0){S.schritt(dt);S.ev.length=0}if(rollT){rollT=0;Sound.roll(0)}B.spielT=S.t;B.spiel=S;const p=stand,k=mini()?.0235:.044,W=G.W;W.visible=true;von=null;W.position.set(p.x,p.y,p.z);W.scale.setScalar(k);
 const m=mini()?1:2.05,qu=innerWidth>innerHeight,a=Math.atan2(-ri[0],-ri[1])+(mini()?qu?.5:.62:.4)+Math.sin(heimW*.22)*.07,d=qu?4.6:5.2;W.rotation.y=a-.12;G.bild(dt,{froh:1});
 const c=Math.cos(a),s=Math.sin(a);B.fok=null;B.intro=false;if(mini())B.blick(p.x+s*d,p.y+2.5,p.z+c*d,p.x+ri[0]*1.1,p.y+(qu?.35:.25),p.z+ri[1]*1.1,5,start);else B.blick(p.x+s*d*m,p.y+1.5*m,p.z+c*d*m,p.x+ri[0]*1.9*m,p.y+(qu?.45:.72)*m,p.z+ri[1]*1.9*m,5,start);start=0;B.bild(dt,pauseT>0?{...S.b,ruhe:true}:S.b)}
function schritt(dt,still){T+=dt;
 if(state==='schwung'){schwT+=dt;if(schwT>=schwD)schlag()}
 if(pauseT>0){pauseT-=dt;if(pauseT<=0){B.ball.visible=true;ton('pop',1.2);if(state==='lauf')ruheT=T}}
 // Im Kern läuft die Zeit immer weiter, damit sich Mühlen und Tore drehen
 else if(state!=='home'){S.schritt(dt);for(const e of S.ev.splice(0))ereignis(e)}
 if(state==='lauf'&&S.b.ruhe&&pauseT<=0&&!S.fertig&&T-ruheT>.12){const w=von;bereit();stelle();if(!mini()&&S.schlaege&&kl===6&&!w)ruf('Auf dem Grün','mittel',1000)}
 if(state==='sieg'||state==='won')siegBild(dt);
 B.spielT=S.t;B.spiel=S;figurBild(dt);zielBild();kamera(dt);
 if(!mini()&&L.wind.v>.15&&!$('wind').hidden){const a=Math.atan2(L.wind.z,L.wind.x),k=Math.atan2(B.b.z-B.p.z,B.b.x-B.p.x);$('wind').firstChild.style.transform=`rotate(${(a-k-PI/2)*180/PI}deg)`}
 const b=S.b;if(!mini()&&state==='lauf'&&!pauseT)lage();
 rollen(b);const s=b.sink>0?Math.min(1,b.sink)*B.br*.7:0;if(rein&&S.fertig)fallen(dt);B.liegt=mini()?null:state==='lauf'?S.alt:S.b;B.bild(dt,pauseT>0?{...b,ruhe:true}:rein&&S.fertig?rein:s?{...b,y:b.y-s}:b,still)}
// Leises Rollen auf dem Filz, solange der Ball läuft
let rollT=0;function rollen(b){const v=state==='lauf'&&!b.ruhe&&!b.luft&&!pauseT&&!S.weg?Math.hypot(b.vx,b.vz):0,z=v>.15?cl(v/(mini()?9:14),0,1)**.7*(mini()||kl===6?.42:.2):0;if(z||rollT){rollT=z;Sound.roll(z)}}
function jubelKonfetti(){const l=B.golf?1:.32;B.streu(L.loch.x,B.ly+.2*l,L.loch.z,{n:46,v:7*l,s:.17*l,f:KONF,l:1.6,hoch:1.7,g:9*l,flach:1});}
// Der Ball fällt sichtbar in den Becher, klappert an der Wand und bleibt am Grund liegen
function fallen(dt){const q=rein,l=L.loch,R=(B.golf?K.GLR:K.LR)-B.br*.9,g=B.golf?17:9.8,tief=B.ly-.48+B.br;for(let i=0;i<4;i++){const h=dt/4;q.vy-=g*h;q.x+=q.vx*h;q.z+=q.vz*h;q.y+=q.vy*h;const dx=q.x-l.x,dz=q.z-l.z,d=Math.hypot(dx,dz);if(d>R){const nx=dx/d,nz=dz/d,vn=q.vx*nx+q.vz*nz;q.x=l.x+nx*R;q.z=l.z+nz*R;if(vn>0){q.vx-=1.5*vn*nx;q.vz-=1.5*vn*nz}}if(q.y<tief){q.y=tief;if(!q.n++){ton('cork');summ(30);jubelKonfetti()}q.vy=q.vy<-.5?-q.vy*.32:0;q.vx*=.6;q.vz*=.6}}q.ruhe=q.n>4}
const GK='spielkiste.golf.guete';let gu=/Android/i.test(navigator.userAgent)?1:0;try{const g=JSON.parse(localStorage.getItem(GK));if(g&&Date.now()-g.t<14*864e5)gu=g.s}catch(e){}
const DPR=[2.5,2,1.5,1.2];let gm=0,gn=0,gl=0;
// Ruckelt es zwei Sekunden lang, wird erst die Auflösung, dann der Schatten kleiner
function messen(t){requestAnimationFrame(messen);if(paused||LevelMap.isOpen||FreePlay.isOpen||!$('win').hidden){gl=0;return}if(gl&&t-gl<200){gm+=t-gl;gn++;if(gm>2000){const f=gm/gn;gm=gn=0;if(f>23&&gu<3&&!window.__noPerfAuto){gu++;try{localStorage.setItem(GK,JSON.stringify({s:gu,t:Date.now()}))}catch(e){}groesse()}}}gl=t}
function groesse(){B.guete(gu);B.groesse(innerWidth,innerHeight,Math.min(devicePixelRatio||1,DPR[gu]))}

// ---------- Menüs ----------
const KB=(a,i)=>`../art/golf/${a==='mini'?'m':'k'}${i+1}.webp`,WF={mini:['#4f9a45','#2c8f96','#7d7566','#c98d3a','#5f8fb8','#d8628c','#5a4aa0'],golf:['#3f8fa8','#4a7f3a','#c07a96','#b8793f','#5a80b0','#2a9aa0']};
// Karte: am Handy eine lange Bahn von unten nach oben, am PC ein breites Bild. klein = kleines Bild für das Siegbild
const KARTE=(a,i)=>`../art/golf/karte/${a==='mini'?'m':'k'}${i+1}${innerWidth>innerHeight*.8?'-pc':''}.webp`;
function welten(a,klein){const BG=klein?KB:KARTE;const W=a==='mini'?K.MW:K.GW,J=K.JE,w=W.map((x,k)=>({name:x.name,from:k*J+1,to:k*J+J,color:WF[a][k],bg:BG(a,k)}));w.push({name:'Weltreise',from:W.length*J+1,to:1e9,color:'#3f6f8f',bg:BG(a,3),bgs:W.map((x,k)=>BG(a,(k*5+3)%W.length))});return w}
const WL=ART==='mini'?K.MW:K.GW;
// spiel: aus einer Bahn heraus geöffnet. Dann führt Zurück von der Karte zur Spielkiste, und die laufende Bahn geht weiter, wenn man sie wieder antippt
function openMap(){const b=buch();LevelMap.open({title:mini()?'Minigolf':'Golf',worlds:welten(ART),stars:n=>save.stars[PR+n]||0,max:b.max,current:Math.min(b.level||1,b.max),totalStars:(mini()?K.MMAIN:K.GMAIN)*3,free:{onClick:openFree},onPick:n=>{ton('tap');spiel(n)},onClose:()=>{}})}
function openFree(){FreePlay.open({title:'Freies Spiel',value:save.fp||{},groups:[
  {id:'q',label:'Wie schwer?',choices:[{v:0,t:'Leicht'},{v:1,t:'Mittel'},{v:2,t:'Schwer'}],def:1},
  {id:'welt',label:'Platz',pics:true,def:-1,choices:[{v:-1,t:'Überraschung',img:'../art/'+SPIEL+'.webp',bg:'#4f9a45'},...WL.map((w,k)=>({v:k,t:w.name,img:KB(ART,k),bg:'#4f9a45'}))]}],
  onStart:v=>{save.fp=v;ton('tap');spiel(neuFrei(),{q:v.q,welt:v.welt})},onClose:()=>{}})}
const neuFrei=()=>mini()&&frei()?level+1:K.FREI+1+(Math.random()*9e6|0); // Minigolf: nächste Bahn des Orts statt zufällig dieselbe noch einmal
function spiel(n,cfg){$('home').hidden=true;$('buehne').classList.remove('heim');$('kab').hidden=true;frisch=false;load(ART,n,cfg);intro=mini()?L.hand?2.3:1.7:2.9;state='intro';start=1;last=performance.now();if(L.name)ruf(L.name,'name',2100)}
// Das Startbild ist die Bahn selbst: Die Figur wartet am Abschlag, dahinter liegt, was als Nächstes kommt
let frisch=true;
function home(){if(state==='kab')kabZu(1);const n=naechst();if(state==='sieg'||state==='won'||state==='intro'||!L){const f=save.frei;f&&f.n===n?load(ART,n,f):load(ART,n);frisch=true}
 $('win').hidden=true;$('buehne').classList.remove('fertig');$('home').hidden=false;$('buehne').classList.add('heim');zug=null;weg();heimW=0;start=1;$('hab').innerHTML=TI+zahl(save.taler);$('figur').firstChild.src='../art/golf/f-'+save.figur+'.webp';
 const w=WL[Math.floor((n-1)/K.JE)];$('los').querySelector('b').textContent=K.istFrei(n)?'Weiterspielen':Wn()+' '+n;$('los').querySelector('em').textContent=K.istFrei(n)?'Freies Spiel':w?w.name:'Weltreise'}
// Weiter geht es mit dem, was gerade läuft, sonst mit der nächsten offenen Bahn
function naechst(){const b=buch();return L&&state!=='sieg'&&state!=='won'&&state!=='lade'?level:Math.min(b.max,save.stars[PR+b.level]?b.max:b.level)}
$('titel').setAttribute('aria-label',mini()?'Minigolf':'Golf');
$('titel').innerHTML=mini()?[...'Minigolf'].map((c,i)=>`<span class="ball" style="--i:${i}" aria-hidden="true"><img src="../art/golf/b-weiss.webp" alt=""><span>${c}</span></span>`).join(''):`<svg viewBox="0 0 270 200" aria-hidden="true"><defs><linearGradient id="tuch" x1="0" x2="1"><stop offset="0" stop-color="#b52f27"/><stop offset=".28" stop-color="#e2483d"/><stop offset=".55" stop-color="#c23830"/><stop offset=".82" stop-color="#e2483d"/><stop offset="1" stop-color="#bf372e"/></linearGradient><path id="linie" d="M36 88C82 68 122 104 168 88S228 74 250 82"/></defs><path fill="url(#tuch)" d="M22 16C70-4 116 34 164 16S232 4 258 14L250 62 258 118C232 108 206 104 164 120S70 100 22 120Z"><animate attributeName="d" dur="3.6s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1" values="M22 16C70-4 116 34 164 16S232 4 258 14L250 62 258 118C232 108 206 104 164 120S70 100 22 120Z;M22 16C70 34 116-2 164 14S232 30 256 20L250 68 256 124C232 134 206 118 164 118S70 138 22 120Z;M22 16C70-4 116 34 164 16S232 4 258 14L250 62 258 118C232 108 206 104 164 120S70 100 22 120Z"/></path><text fill="#fffaf0" font-family="Spielschrift,serif" font-weight="800" font-size="78" text-anchor="middle"><textPath href="#linie" startOffset="50%">Golf</textPath><animateTransform attributeName="transform" type="translate" dur="3.6s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1" values="0 0;0 7;0 0"/></text><g><rect x="13" y="6" width="11" height="194" rx="5" fill="#fffaf0"/><path fill="#d84a40" d="M13 52h11v36H13zM13 126h11v36H13z"/><circle cx="18.500" cy="6" r="9" fill="#ffcb3d"/></g></svg>`;
$('alle').querySelector('span').textContent=mini()?'Alle Bahnen':'Alle Löcher';
$('los').onclick=()=>{ton('tap');if(frisch){const n=naechst(),f=save.frei;spiel(n,f&&f.n===n?f:null);return}$('home').hidden=true;$('buehne').classList.remove('heim');start=1;last=performance.now()};
$('alle').onclick=()=>{ton('tap');openMap()};
$('frei').onclick=()=>{ton('tap');openFree()};
// Umkleide: Antippen probiert sofort an, bezahlt wird erst mit dem Knopf
let kabT='g',probe=null,vorher='';
function kab(){vorher='ziel';ueb=0;ueKnopf();zug=null;stelle(1);state='kab';kabW=PI-yaw+PI/2+.0;kabW=-Math.atan2(ri[1],ri[0])-PI/2;$('home').hidden=true;$('buehne').classList.remove('heim');$('kab').hidden=false;$('buehne').classList.add('leise');$('kopf').style.visibility=$('lage').style.visibility=$('back').style.visibility=$('snd').style.visibility='hidden';$('tipp').classList.add('weg');last=performance.now();liste('g')}
function liste(t){kabT=t;probe=t==='g'?figur():ballArt();for(const b of $('tabs').children)b.classList.toggle('an',b.dataset.t===t);const w=$('wahl');w.innerHTML='';for(const l of t==='g'?M.GOLFER:M.BAELLE){const b=document.createElement('button');b.dataset.l=l.id;b.setAttribute('aria-label',l.name);b.innerHTML=`<img class="b" src="../art/golf/${t==='g'?'f':'b'}-${l.id}.webp" alt=""><span class="p"></span>`;b.onclick=()=>{if(probe===l)return;ton('pop');probe=l;zeigProbe()};w.appendChild(b)}zeigProbe(1)}
function zeigProbe(sofort){const g=kabT==='g',l=probe,habe=g?save.figuren:save.baelle,an=(g?save.figur:save.ball)===l.id,hat=habe.includes(l.id),ok=save.taler>=l.p;if(g){G.zeige(l);G.jubel=sofort?0:.9}else B.ballArt(l);$('kn').textContent=l.name;$('kst').innerHTML=TI+zahl(save.taler);
 for(const b of $('wahl').children){const q=(g?M.GOLFER:M.BAELLE).find(x=>x.id===b.dataset.l);b.classList.toggle('an',q===l);b.lastChild.innerHTML=habe.includes(q.id)?'':TI+zahl(q.p);if(q===l){const w=$('wahl');w.scrollTo({left:b.offsetLeft-w.offsetLeft-(w.clientWidth-b.offsetWidth)/2,behavior:sofort?'auto':'smooth'})}}
 const n=$('nimm');n.disabled=!hat&&!ok;n.innerHTML=an?'Fertig':hat?'Nehmen':ok?`Kaufen ${TI}${zahl(l.p)}`:`Noch ${TI}${zahl(l.p-save.taler)} sammeln`}
$('nimm').onclick=()=>{const g=kabT==='g',l=probe,k=g?'figuren':'baelle';if((g?save.figur:save.ball)===l.id){ton('tap');kabZu();return}if(!save[k].includes(l.id)){if(save.taler<l.p)return;save.taler-=l.p;save[k]=[...save[k],l.id];ton('win');G.jubel=2;B.streu(stand.x,stand.y+.6*(mini()?1:2),stand.z,{n:36,v:mini()?2.2:4.5,s:mini()?.055:.11,f:KONF,l:1.2,hoch:1.5,g:mini()?3:8,flach:1})}else ton('ding');if(g)save.figur=l.id;else save.ball=l.id;store();zeigProbe()};
for(const b of $('tabs').children)b.onclick=()=>{if(b.dataset.t===kabT)return;ton('tap');zurueck();liste(b.dataset.t)};
function zurueck(){G.zeige(figur());B.ballArt(ballArt())}
function kabZu(nur){zurueck();state='ziel';$('kab').hidden=true;$('buehne').classList.remove('leise');$('kopf').style.visibility=$('lage').style.visibility=$('back').style.visibility=$('snd').style.visibility='';if(!mini())schl();if(!nur)home()}
$('figur').onclick=()=>{ton('tap');kab()};$('kzu').onclick=()=>{ton('tap');kabZu()};
const raus=()=>{store();if(parent!==window)parent.postMessage('spielkiste:home','*');else location.href='../index.html'};$('back').onclick=()=>{ton('tap');zug=null;home()};$('hback').onclick=raus;
// Zurück-Taste und Wischgeste gehen dieselben Schritte wie der Knopf: Bahn, Startbild, Spielkiste; die Karte führt zum Startbild. Den Verlauf führt index.html (Zurueck in sound.js)
if(window.Zurueck)Zurueck.an({tiefe:()=>LevelMap.isOpen||FreePlay.isOpen||window.Hilfe&&Hilfe.isOpen?2:$('home').hidden?2:1,schritt:()=>{const k=LevelMap.isOpen||FreePlay.isOpen||window.Hilfe&&Hilfe.isOpen?document.querySelector('.lm-back'):null;if(k)k.click();else if(state==='kab')kabZu();else if($('home').hidden)$('back').click();else raus()}});
$('ueber').onclick=()=>{if(state!=='ziel')return;ton('whoosh',.8);ueb=ueb?0:1;ueKnopf()};
const[sl,,sr]=$('schl').children;const wechsel=d=>{if(state!=='ziel')return;kl=cl(kl+d,0,6);ton('tap');schl()};sl.onclick=()=>wechsel(-1);sr.onclick=()=>wechsel(1);
$('again').onclick=e=>{e.stopPropagation();ton('tap');const c=fcfg;load(art,level,c);start=1};
function weiter(){if(frei())spiel(neuFrei(),fcfg);else spiel(Math.min(level+1,buch().max))}
$('win').onclick=()=>{if(weiterT<.35)return;ton('tap');weiter()};
addEventListener('keydown',e=>{if(e.key!=='Enter'||e.repeat||$('win').hidden||verdeckt()||document.activeElement&&document.activeElement.matches('button'))return;e.preventDefault();$('win').click()});
Sound.button($('snd'));
Sound.song({bpm:104,mel:[67,0,64,0,60,62,64,0,65,0,69,0,67,0,0,0,64,0,67,0,72,71,69,0,67,65,64,62,60,0,0,0],bass:[36,43,40,43,41,36,43,43]});
document.addEventListener('visibilitychange',()=>{paused=document.hidden;zug=null;weg();if(document.hidden){store();if(rollT){rollT=0;Sound.roll(0)}}else last=performance.now()});
addEventListener('resize',()=>{cancelAnimationFrame(rz);rz=requestAnimationFrame(groesse)});
groesse();{const f=save.frei;f&&f.n?load(ART,f.n,{q:f.q,welt:f.welt}):load(ART,naechst())}home();
$('lade').classList.add('weg');setTimeout(()=>$('lade').remove(),500);
if(TEST)window.__h={get S(){return S},get L(){return L},get state(){return state},set state(v){state=v},get T(){return T},get kl(){return kl},get ri(){return ri},save,load,spiel:(a,n,c)=>spiel(n,c),schritt,B,G,K,home,kab,kabZu,openMap,openFree,schuss,los,ereignis,fenster,liste,
 zieh:(x,y)=>{const p=B.schirm(S.b.x,S.b.y,S.b.z);greif(-1,p.x,p.y,0);zug.x+=x;zug.y+=y;zug.k=Math.hypot(x,y);zug.s=x;zug.neu=1},get zug(){return zug},get zi(){return zi},lass:()=>{rechne();los()},schuss1:(w,p,k)=>{if(k!=null)kl=k;schuss.dx=Math.cos(w);schuss.dz=Math.sin(w);schuss.p=p;los()}};
if(!location.hash.includes('halt')){requestAnimationFrame(frame);requestAnimationFrame(messen)}
})();
