// Gemeinsame Levelkarte für alle Spiele der Spielkiste.
// Aufruf: LevelMap.open({worlds, stars, max, current, onPick, ...}) – Beschreibung siehe README.md.
(()=>{
const PROFILE=()=>{try{const id=JSON.parse(localStorage.getItem('spielkiste.profile'));const ps=JSON.parse(localStorage.getItem('spielkiste.profiles'))||{};return ps[id]||null}catch(e){return null}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// Sonderzeichen als gezeichnete Symbole (überall gleich, DESIGN.md: keine Schriftzeichen als Symbole)
const ICONS={'♛':'crown','⚷':'key','★':'star','⤢':'grow'};
const badgeHtml=b=>ICONS[b]?`<i class="ic ic-${ICONS[b]}" aria-hidden="true"></i>`:esc(b);
const snd=n=>{try{window.Sound&&Sound.play(n)}catch(e){}};
let root=null,opts=null,io=null,fpFrom=null,mapBack=null; // fpFrom: Levelkarte, aus der das Auswahlblatt geöffnet wurde (Zurück führt dorthin)

function close(){
 if(!root)return;const r=root;root=null;if(io){io.disconnect();io=null}if(r._ro)r._ro.disconnect();
 r.classList.add('lm-out');setTimeout(()=>r.remove(),260);
 const cb=opts&&opts.onClose;opts=null;cb&&cb();
}

// Knotenpositionen: Schlangenlinie über die Breite, Level 1 oben.
const STEP=104,TOP=200; // TOP: Platz unter dem Weltbanner, damit die Spielfigur über Level 1 den Weltnamen nicht verdeckt
const xOf=i=>50+30*Math.sin(i*Math.PI/3.2);

// Gemalter Weg (art/weg.webp, nahtlos kachelbar, ChatGPT 20.12.2026): folgt der Kurve in schmalen Scheiben.
// Gemalt wird nur, was in der Nähe des Bildausschnitts liegt; entfernte Welten geben ihre Leinwand wieder frei (Speicher).
// Ohne Bild bleibt der gezeichnete Weg (SVG) sichtbar.
const BASE=((document.currentScript&&document.currentScript.src)||'').replace(/levelmap\.js[^/]*$/,'');
let WEG=null;const weg=()=>{if(!WEG){WEG=new Image();WEG.src=BASE+'art/weg.webp'}return WEG};
const RW=46; // Wegbreite in px
function roadPts(pts,W){const P=[];pts.forEach(([x,y],k)=>{x=x*W/100;if(!k){P.push([x,y]);return}const px=pts[k-1][0]*W/100,py=pts[k-1][1],c1=py+STEP*.5,c2=y-STEP*.5;
 for(let i=1;i<=28;i++){const t=i/28,m=1-t;P.push([m*m*m*px+3*m*m*t*px+3*m*t*t*x+t*t*t*x,m*m*m*py+3*m*m*t*c1+3*m*t*t*c2+t*t*t*y])}});return P}
function paintRoad(sec){const r=sec._road,im=weg();if(!r||!im.complete||!im.naturalWidth)return;const W=r.lane.clientWidth;if(!W)return;
 const dpr=Math.min(devicePixelRatio||1,1.5);let cv=r.cv;if(!cv){cv=r.cv=document.createElement('canvas');cv.className='lm-road';cv.setAttribute('aria-hidden','true');r.lane.insertBefore(cv,r.lane.firstChild)}
 cv.width=Math.round(W*dpr);cv.height=Math.round(r.h*dpr);cv.style.width=W+'px';cv.style.height=r.h+'px';
 const g=cv.getContext('2d');g.scale(dpr,dpr);const P=roadPts(r.pts,W);
 // weicher Schatten unter dem Weg
 g.beginPath();P.forEach(([x,y],i)=>i?g.lineTo(x,y+5):g.moveTo(x,y+5));g.lineCap=g.lineJoin='round';g.strokeStyle='rgba(40,20,5,.3)';g.lineWidth=RW+2;g.stroke();
 // gemaltes Pflaster in 2-px-Scheiben entlang der Kurve (1 px Überlappung, damit außen in Kurven keine Fugen entstehen)
 const tw=im.naturalWidth,th=im.naturalHeight,k=th/RW,D=2;let u=0,rest=0;
 for(let i=1;i<P.length;i++){const[ax,ay]=P[i-1],[bx,by]=P[i],dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy);if(L<.01)continue;const ang=Math.atan2(dy,dx);
  let s=rest;for(;s<L;s+=D){const x=ax+dx*s/L,y=ay+dy*s/L,sx=(u*k)%tw,need=(D+1)*k,sw=Math.min(need,tw-sx);g.save();g.translate(x,y);g.rotate(ang);g.drawImage(im,sx,0,sw,th,-.5,-RW/2,sw/k,RW);if(sw<need-.01)g.drawImage(im,0,0,need-sw,th,-.5+sw/k,-RW/2,(need-sw)/k,RW);g.restore();u+=D}
  rest=s-L}
 sec.classList.add('lm-painted')}
function freeRoad(sec){const r=sec._road;if(r&&r.cv){r.cv.width=r.cv.height=0}sec.classList.remove('lm-painted')}

function open(o){
 if(root)root.remove();
 opts=o;
 // Zurück führt dahin, woher die Karte geöffnet wurde: zum Auswahlblatt (mapBack) oder zu o.onBack (z. B. Startseite des Spiels); sonst ins Spiel
 const backTo=mapBack||o.onBack||null;mapBack=null;
 const cur=o.current||1,max=Math.max(o.max||cur,cur),starsOf=o.stars||(()=>0),spec=o.special||(()=>null);
 const unlocked=o.unlocked||(n=>n<=max);
 // Welten auf eine sichtbare Länge bringen (offene Welten: bis 10 Level hinter dem Fortschritt)
 // Feste Welten immer ganz zeigen (gesperrt), damit man sieht, was noch kommt; nur die endlose Welt wird abgeschnitten.
 const worlds=o.worlds.map(w=>w.to<1e8?{...w}:{...w,to:Math.max(w.from+19,max+10)}).filter((w,i)=>i===0||w.to<1e8||w.from<=max+10);
 let total=0,got=0;
 for(const w of worlds){w.stars=0;w.count=w.to-w.from+1;for(let n=w.from;n<=w.to;n++)w.stars+=starsOf(n)||0;got+=w.stars;if(w.to<1e8)total+=w.count*3}
 const p=PROFILE(),pc=(p&&p.color)||'#ff5a5f',pi=((p&&p.name)||'Du').trim().charAt(0).toUpperCase()||'D';

 root=document.createElement('div');root.className='lm';root.setAttribute('role','dialog');root.setAttribute('aria-label',o.title||'Levelkarte');
 root.innerHTML=`<header class="bar lm-head"><button class="btn lm-back" aria-label="Zurück"><i class="ar" aria-hidden="true"></i>Zurück</button><b class="lm-title"></b><span class="lm-total"><i class="ic ic-star" aria-hidden="true"></i>${got}${o.totalStars?' / '+o.totalStars:''}</span></header>
 <div class="lm-scroll"><div class="lm-daily-slot"></div><div class="lm-worlds"></div><div class="lm-end"></div></div><button class="lm-me" hidden>Zu mir</button>`;
 root.querySelector('.lm-title').textContent=o.title||'Levelkarte';
 const ws=root.querySelector('.lm-worlds');
 if(o.free){const d=document.createElement('button');d.className='lm-free';d.innerHTML='<b>Freies Spiel</b>';d.onclick=()=>{snd('tap');const f=o.free.onClick,from={...o,celebrate:null};close();fpFrom=from;f&&f();fpFrom=null};root.appendChild(d)}
 if(o.daily){const d=document.createElement('button');d.className='lm-daily'+(o.daily.done?' done':'');d.innerHTML='<b></b><span></span>';d.querySelector('b').textContent=o.daily.title||'Tagesaufgabe';d.querySelector('span').textContent=o.daily.text||'';d.onclick=()=>{snd('tap');const f=o.daily.onClick;close();f&&f()};root.querySelector('.lm-daily-slot').appendChild(d)}

 // Beim Feiern ist das neue Level zuerst noch zu und springt dann auf.
 // Nur ein wirklich neu freigespieltes Level (noch ohne Sterne, ganz vorn) startet zu; schon geschaffte bleiben, wie sie sind.
 const fresh=o.celebrate&&o.celebrate.unlock!==false&&!(starsOf(o.celebrate.level+1)>0)&&o.celebrate.level+1>=(o.max||0)?o.celebrate.level+1:0;
 let gi=0;const nodeEls={};
 for(const w of worlds){
  const sec=document.createElement('section');sec.className='lm-world';sec.style.setProperty('--wc',w.color||'#2fa38f');
  if(w.bg)sec.dataset.bg=w.bg;
  const n0=w.from,cnt=w.to-w.from+1,h=TOP+cnt*STEP+40;sec.style.height=h+'px';
  const finite=w.to<1e8&&o.worlds.find(x=>x.from===w.from).to===w.to;
  sec.innerHTML=`<div class="lm-banner"><b></b><small><i class="ic ic-star" aria-hidden="true"></i>${w.stars}${finite?' / '+w.count*3:''}</small>${finite?`<i><u style="width:${Math.round(100*w.stars/(w.count*3))}%"></u></i>`:''}</div>`;
  sec.querySelector('.lm-banner b').textContent=w.name;
  // Weg und Knöpfe in einer mittigen Spur: am Handy die ganze Breite, am PC eine ruhige Bahn in der Mitte, das Bild läuft bis an den Rand
  const lane=document.createElement('div');lane.className='lm-lane';sec.appendChild(lane);
  // Weg
  let d='';const pts=[];for(let k=0;k<cnt;k++)pts.push([xOf(gi+k),TOP+k*STEP]);
  pts.forEach(([x,y],k)=>{if(!k){d+=`M${x} ${y}`;return}const[px,py]=pts[k-1];d+=` C${px} ${py+STEP*.5} ${x} ${y-STEP*.5} ${x} ${y}`});
  if(cnt>1){const svg=`<svg class="lm-road" viewBox="0 0 100 ${h}" preserveAspectRatio="none"><path class="lm-r0" d="${d}"/><path class="lm-r1" d="${d}"/><path class="lm-r2" d="${d}"/></svg>`;lane.insertAdjacentHTML('beforeend',svg);sec._road={pts,h,lane}}
  for(let k=0;k<cnt;k++){
   const n=n0+k,[x,y]=pts[k],st=Math.max(0,Math.min(3,starsOf(n)||0)),open=unlocked(n)&&n!==fresh,sp=spec(n);
   const b=document.createElement('button');
   b.className='lm-node'+(!open?' lock':n===cur?' cur':st||n<max?' done':' open')+(sp?' sp-'+(sp.kind||'boss'):'');
   b.style.left=x+'%';b.style.top=y+'px';b.dataset.n=n;b.setAttribute('aria-label','Level '+n+(open?'':' gesperrt'));
   b.innerHTML=`<span class="lm-disc"><span class="lm-num">${n}</span>${open?'':'<span class="lm-lock"></span>'}${sp&&sp.kind!=='pic'?`<span class="lm-badge">${sp.img?`<img src="${esc(sp.img)}" alt="">`:badgeHtml(sp.badge||({boss:'♛',key:'⚷',end:'★'})[sp.kind||'boss']||'♛')}</span>`:''}</span>`+
    `<span class="lm-stars${st?'':' none'}">${[0,1,2].map(i=>`<i class="${i<st?'on':''}"></i>`).join('')}</span>`; // Beschriftung als eigenes Schild unter dem Knopf, nicht im Knopf (DESIGN.md: Text bleibt im Feld)
   lane.appendChild(b);nodeEls[n]=b;
   if(sp&&sp.label){const l=document.createElement('span');l.className='lm-label';l.textContent=sp.label;l.style.left=x+'%';l.style.top=(y+38)+'px';lane.appendChild(l)}
   // Entdecktes Bild neben dem Level (z. B. Pfeilwege-Motive)
   if(sp&&sp.pic){const f=document.createElement('div');f.className='lm-pic'+(x<50?' r':' l');f.style.left=x+'%';f.style.top=y+'px';f.innerHTML=`<img src="${esc(sp.pic)}" alt=""><span></span>`;f.querySelector('span').textContent=sp.picName||'';lane.appendChild(f)}
  }
  gi+=cnt;ws.appendChild(sec);
 }
 // Beschriftungen unter Sonder-Levels (z. B. "Steinriese kehrt zurück") nie über den Bildschirmrand hinaus
 const fitLabels=()=>{const W=root.clientWidth||innerWidth;root.querySelectorAll('.lm-label').forEach(l=>{l.style.translate='';const r=l.getBoundingClientRect();if(!r.width)return;const dx=r.left<8?8-r.left:r.right>W-8?W-8-r.right:0;if(dx)l.style.translate=dx+'px 0'})};
 requestAnimationFrame(fitLabels);addEventListener('resize',fitLabels);document.fonts&&document.fonts.ready.then(fitLabels);
 // Spielfigur am aktuellen Level
 const pin=document.createElement('div');pin.className='lm-pin';pin.innerHTML=`<span style="background:${esc(pc)}">${esc(pi)}</span>`;
 const place=n=>{const e=nodeEls[n];if(!e)return false;e.parentNode.appendChild(pin);pin.style.left=e.style.left;pin.style.top=e.style.top;return true};
 const startN=o.celebrate?o.celebrate.level:cur;place(startN)||place(cur);

 root.addEventListener('click',e=>{
  const b=e.target.closest('.lm-node');
  if(b){const n=+b.dataset.n;if(b.classList.contains('lock')){b.classList.remove('nope');void b.offsetWidth;b.classList.add('nope');snd('bump');return}
   snd('tap');const f=o.onPick;close();f&&f(n);return}
  if(e.target.closest('.lm-back')){snd('tap');close();backTo&&backTo()}
  if(e.target.closest('.lm-me'))scrollTo(cur,true);
 });
 document.body.appendChild(root);
 const sc=root.querySelector('.lm-scroll'),me=root.querySelector('.lm-me');
 function scrollTo(n,smooth){const e=nodeEls[n];if(!e)return;const r=e.getBoundingClientRect(),s=sc.getBoundingClientRect();sc.scrollTo({top:sc.scrollTop+r.top-s.top-s.height/2+30,behavior:smooth?'smooth':'auto'})}
 sc.addEventListener('scroll',()=>{const e=nodeEls[cur];if(!e)return;const r=e.getBoundingClientRect(),s=sc.getBoundingClientRect();me.hidden=r.bottom>s.top&&r.top<s.bottom},{passive:true});
 // Hintergrundbilder erst laden, wenn die Welt in die Nähe kommt
 if('IntersectionObserver'in window){io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting&&x.target.dataset.bg){x.target.style.backgroundImage=`url("${x.target.dataset.bg}")`;delete x.target.dataset.bg;io.unobserve(x.target)}}),{root:sc,rootMargin:'600px 0px'});root.querySelectorAll('.lm-world[data-bg]').forEach(s=>io.observe(s))}
 else root.querySelectorAll('.lm-world[data-bg]').forEach(s=>{s.style.backgroundImage=`url("${s.dataset.bg}")`});
 // Gemalten Weg nur für Welten in der Nähe malen, weit entfernte wieder freigeben
 const roads=[...root.querySelectorAll('.lm-world')].filter(s=>s._road),near=new Set();
 if(roads.length){const im=weg(),go=()=>near.forEach(paintRoad);if(!im.complete)im.addEventListener('load',go,{once:true});
  if('IntersectionObserver'in window){const ro=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){near.add(x.target);paintRoad(x.target)}else{near.delete(x.target);freeRoad(x.target)}}),{root:sc,rootMargin:'500px 0px'});roads.forEach(s=>ro.observe(s));
   root._ro=ro}else roads.forEach(s=>{near.add(s);paintRoad(s)});
  let rt=0;const onR=()=>{if(!root){removeEventListener('resize',onR);return}clearTimeout(rt);rt=setTimeout(go,150)};addEventListener('resize',onR)}
 requestAnimationFrame(()=>{scrollTo(startN,false);if(o.celebrate)celebrate(o.celebrate)});

 // Nach einem Sieg: Sterne fliegen in den Knoten, Weg zum nächsten Level, Schloss springt auf, Figur hüpft weiter.
 function celebrate({level,stars}){stars=Math.max(stars||0,Math.min(3,starsOf(level)||0));
  const a=nodeEls[level],b=nodeEls[level+1];if(!a)return;
  a.querySelector('.lm-stars')?.classList.remove('none');const sEl=a.querySelectorAll('.lm-stars i');sEl.forEach(i=>i.classList.remove('on'));
  for(let i=0;i<Math.min(3,stars||0);i++)setTimeout(()=>{sEl[i].classList.add('on','pop');snd('ding')},350+i*260);
  a.classList.remove('cur','open');a.classList.add('done');
  if(!b)return;const wasLock=b.classList.contains('lock');
  setTimeout(()=>{if(wasLock){b.classList.add('unlock');snd('pop')}b.classList.remove('lock');b.classList.add('cur');b.setAttribute('aria-label','Level '+(level+1));const l=b.querySelector('.lm-lock');l&&setTimeout(()=>l.remove(),400);
   pin.classList.add('hop');place(level+1);scrollTo(level+1,true);setTimeout(()=>pin.classList.remove('hop'),700)},350+Math.min(3,stars||0)*260+250);
 }
}
// ---------- Freies Spiel: gemeinsames Auswahlblatt für alle Spiele ----------
// FreePlay.open({title, intro, groups:[{id,label,choices:[{v,t,sub,img,bg}]|(werte=>[...]),pics,def}], value:{id:v}, resume:{title,text,onClick}, go, onStart:v=>{}, onChange, onClose})
// Jede Gruppe ist eine Reihe großer Wahlknöpfe (pics:true = Bildkacheln). Gewählt wird eins je Gruppe; „Los geht's“ startet.
let fp=null;
function fpClose(started){if(!fp)return;const r=fp.root,o=fp.o;fp=null;r.classList.add('lm-out');setTimeout(()=>r.remove(),260);if(!started&&o.onClose)o.onClose()}
function fpOpen(o){
 if(fp)fp.root.remove();
 const from=fpFrom;fpFrom=null;
 const v={},chs=g=>typeof g.choices==='function'?g.choices(v):g.choices;
 // Auswahl gültig halten (choices darf eine Funktion der aktuellen Werte sein, z. B. Stufen je Größe)
 const fix=g=>{const c=chs(g),want=v[g.id]!==undefined?v[g.id]:o.value&&o.value[g.id];v[g.id]=c.some(x=>x.v===want)?want:(c.some(x=>x.v===g.def)?g.def:c[0].v)};
 for(const g of o.groups)fix(g);
 const r=document.createElement('div');r.className='lm lm-fp';r.setAttribute('role','dialog');r.setAttribute('aria-label',o.title||'Freies Spiel');
 r.innerHTML=`<header class="bar lm-head"><button class="btn lm-back"><i class="ar" aria-hidden="true"></i>Zurück</button><b class="lm-title"></b><span class="lm-sp"></span></header>
 <div class="lm-scroll"><div class="fp-in"><p class="fp-intro"></p><div class="fp-res"></div><div class="fp-gs"></div></div></div><div class="fp-foot"><button class="fp-go"></button></div>`;
 r.querySelector('.lm-title').textContent=o.title||'Freies Spiel';
 r.querySelector('.fp-intro').textContent=o.intro||'Stell dir dein Spiel selbst zusammen.';
 r.querySelector('.fp-go').textContent=o.go||'Los geht’s';
 if(o.resume){const b=document.createElement('button');b.className='lm-daily done fp-resume';b.innerHTML='<b></b><span></span>';b.querySelector('b').textContent=o.resume.title||'Weiterspielen';b.querySelector('span').textContent=o.resume.text||'';
  b.onclick=()=>{snd('tap');const f=o.resume.onClick;fpClose(true);f&&f()};r.querySelector('.fp-res').appendChild(b)}
 // Weg zur Levelkarte: Spiele geben map:()=>… mit; sonst zurück zur Karte, aus der das Blatt kam
 const toMap=from?null:o.map;
 if(toMap||from){const b=document.createElement('button');b.className='lm-daily fp-map';b.innerHTML='<b>Levelkarte</b><span>Zu den Leveln</span>';
  b.onclick=()=>{snd('tap');if(from){fpClose(true);open(from);return}
   fpClose(false);mapBack=()=>fpOpen({...o,onClose:null});toMap();mapBack=null};r.querySelector('.fp-res').appendChild(b)}
 const gs=r.querySelector('.fp-gs'),rows=[];
 const fill=(g,row)=>{row.innerHTML='';
  for(const c of chs(g)){const b=document.createElement('button');b.type='button';b.dataset.v=String(c.v);b.setAttribute('aria-pressed',String(v[g.id]===c.v));
   if(g.pics){b.innerHTML=(c.img?'<img alt="" loading="lazy">':'')+'<span></span>';if(c.img)b.querySelector('img').src=c.img;if(c.bg)b.style.background=c.bg;b.querySelector('span').textContent=c.t}
   else{b.innerHTML='<b></b>'+(c.sub?'<small></small>':'');b.querySelector('b').textContent=c.t;if(c.sub)b.querySelector('small').textContent=c.sub}
   b.onclick=()=>{snd('tap');v[g.id]=c.v;row.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    rows.forEach(([g2,row2])=>{if(g2!==g&&typeof g2.choices==='function'){fix(g2);fill(g2,row2)}});o.onChange&&o.onChange({...v})};row.appendChild(b)}};
 for(const g of o.groups){const sec=document.createElement('section');sec.className='fp-g';
  sec.innerHTML='<h3></h3><div class="'+(g.pics?'fp-pics':'fp-ch')+'"></div>';sec.querySelector('h3').textContent=g.label;
  rows.push([g,sec.lastChild]);fill(g,sec.lastChild);gs.appendChild(sec)}
 r.querySelector('.lm-back').onclick=()=>{snd('tap');if(from){fpClose(true);open(from)}else fpClose(false)};
 r.querySelector('.fp-go').onclick=()=>{snd('tap');const f=o.onStart;fpClose(true);f&&f({...v})};
 document.body.appendChild(r);fp={root:r,o};
 }
window.FreePlay={open:fpOpen,close:()=>fpClose(false),get isOpen(){return!!fp}};
// Solange Levelkarte oder Auswahlblatt offen sind, gilt das Spiel als verdeckt (Spiele pausieren dann und malen nicht).
window.LevelMap={open,close,get isOpen(){return!!root||!!fp}};
})();
