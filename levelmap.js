// Gemeinsame Levelkarte für alle Spiele der Spielkiste.
// Aufruf: LevelMap.open({worlds, stars, max, current, onPick, ...}) – Beschreibung siehe README.md.
(()=>{
const PROFILE=()=>{try{const id=JSON.parse(localStorage.getItem('spielkiste.profile'));const ps=JSON.parse(localStorage.getItem('spielkiste.profiles'))||{};return ps[id]||null}catch(e){return null}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// Sonderzeichen als gezeichnete Symbole (überall gleich, DESIGN.md: keine Schriftzeichen als Symbole)
const ICONS={'♛':'crown','⚷':'key','★':'star','⤢':'grow'};
const badgeHtml=b=>ICONS[b]?`<i class="ic ic-${ICONS[b]}" aria-hidden="true"></i>`:esc(b);
const snd=n=>{try{window.Sound&&Sound.play(n)}catch(e){}};
let root=null,opts=null,io=null,fpFrom=null,mapBack=null,GS=null,gsEl=null,gsBegun=false,gsBypass=false;
const began=()=>{gsBegun=true}; // fpFrom: Levelkarte, aus der das Auswahlblatt geöffnet wurde (Zurück führt dorthin)

function close(){
 if(!root)return;const r=root;root=null;if(io){io.disconnect();io=null}if(r._ro)r._ro.disconnect();
 r.classList.add('lm-out');setTimeout(()=>r.remove(),260);
 const cb=opts&&opts.onClose;opts=null;cb&&cb();
}

// Form des Wegs: ein gleichmäßiger Bachlauf (Mäander). Die Richtung pendelt als Cosinus der Weglänge, dadurch ist jeder Schwung
// gleich groß und gleich rund, und die Level liegen in genau gleichen Abständen. Jede Welt beginnt in der Mitte mit demselben Schwung.
// Ein halber Schwung hat K Level: am Handy 4, am PC 8 (breite Schwünge, eine Welt passt ungefähr auf einen Bildschirm).
const TOP=200,SUB=12; // TOP: Platz unter dem Weltbanner für die Spielfigur über Level 1; SUB: Teilstücke je Level
function bahn(W,cnt){const K=W>=900?8:W>=700?6:4,step=W>=700?118:104,L=K*step,soll=Math.min(W*.58,L*.8); // soll: Breite eines Schwungs
 const quer=o=>{let x=0;for(let i=0;i<60;i++)x+=Math.sin(o*Math.cos(Math.PI*((i+.5)/60-.5)));return x*L/60};
 let lo=.2,hi=1.72;for(let i=0;i<30;i++){const m=(lo+hi)/2;quer(m)<soll?lo=m:hi=m}
 const P=[[W/2,TOP]],nodes=[[W/2,TOP]],d=step/SUB;let x=W/2,y=TOP;
 for(let i=0;i<(cnt-1)*SUB;i++){const a=lo*Math.cos(Math.PI*(i+.5)/(K*SUB));x+=Math.sin(a)*d;y+=Math.cos(a)*d;P.push([x,y]);if(i%SUB===SUB-1)nodes.push([x,y])}
 return{P,nodes,h:Math.round(Math.max(...P.map(p=>p[1]))+110)}}

// Gemalter Weg (art/weg.webp, nahtlos kachelbar, ChatGPT 20.12.2026): folgt der Kurve in schmalen Scheiben.
// Gemalt wird nur, was in der Nähe des Bildausschnitts liegt; entfernte Welten geben ihre Leinwand wieder frei (Speicher).
// Ohne Bild bleibt der gezeichnete Weg (SVG) sichtbar.
const BASE=((document.currentScript&&document.currentScript.src)||'').replace(/levelmap\.js[^/]*$/,'');
let WEG=null;const weg=()=>{if(!WEG){WEG=new Image();WEG.src=BASE+'art/weg.webp'}return WEG};
const RW=46; // Wegbreite in px
// Pflaster als Textur entlang der Kurve: jedes Pixel holt sich die Farbe aus der Stelle des Bildes, die seinem Abstand zur Mittellinie
// (quer) und der Weglänge bis dorthin (längs) entspricht. So bleibt das Pflaster überall gleich groß, auch an Steigungen und in Kurven.
let TEX=null;function texFor(im,dpr){const H=Math.round(RW*dpr);if(TEX&&TEX.H===H&&TEX.im===im)return TEX;
 const W=Math.round(im.naturalWidth*H/im.naturalHeight),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,0,W,H);
 return TEX={im,H,W,d:g.getImageData(0,0,W,H).data}}
function paintRoad(sec){const r=sec._road,im=weg();if(!r||!r.P||!im.complete||!im.naturalWidth)return;const W=r.lane.clientWidth;if(!W)return;
 const dpr=Math.min(devicePixelRatio||1,1.5);let cv=r.cv;if(!cv){cv=r.cv=document.createElement('canvas');cv.className='lm-road';cv.setAttribute('aria-hidden','true');r.lane.insertBefore(cv,r.lane.firstChild)}
 const CW=Math.round(W*dpr),CH=Math.round(r.h*dpr);cv.width=CW;cv.height=CH;cv.style.width=W+'px';cv.style.height=r.h+'px';
 const g=cv.getContext('2d');const P=r.P;
 const T=texFor(im,dpr),td=T.d,tw=T.W,th=T.H,half=RW*dpr/2,lim=half+1;
 // Teilstücke mit Weglänge vorbereiten
 const seg=[];let S=0;for(let i=1;i<P.length;i++){const ax=P[i-1][0]*dpr,ay=P[i-1][1]*dpr,bx=P[i][0]*dpr,by=P[i][1]*dpr,dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy);if(L<.01)continue;
  seg.push({ax,ay,L,tx:dx/L,ty:dy/L,S,x0:Math.min(ax,bx)-lim,x1:Math.max(ax,bx)+lim,y0:Math.min(ay,by)-lim,y1:Math.max(ay,by)+lim});S+=L}
 // Jedes Stück rechnet nur seinen eigenen Abschnitt, an den Knicken etwas darüber hinaus (so viel, wie die Außenkurve braucht)
 seg.forEach((q,i)=>{const ov=o=>o?Math.min(lim,lim*Math.abs(Math.tan(Math.acos(Math.max(-1,Math.min(1,q.tx*o.tx+q.ty*o.ty)))/2)))+1.5:0;q.ta=i?-ov(seg[i-1]):0;q.tb=q.L+(i<seg.length-1?ov(seg[i+1]):0)});
 let X0=CW,X1=0;seg.forEach(q=>{X0=Math.min(X0,q.x0);X1=Math.max(X1,q.x1)});X0=Math.max(0,Math.floor(X0));X1=Math.min(CW-1,Math.ceil(X1));const BW=X1-X0+1;
 // in waagerechten Streifen rechnen (wenig Speicher), jeder Streifen direkt in die Leinwand
 const BH=256,best=new Float32Array(BW*BH);
 for(let Y0=0;Y0<CH;Y0+=BH){const hh=Math.min(BH,CH-Y0),out=g.createImageData(BW,hh),od=out.data;best.fill(1e9);let any=false;
  for(const q of seg){if(q.y1<Y0||q.y0>=Y0+hh)continue;any=true;const{ax,ay,L,tx,ty}=q,xa=Math.max(X0,Math.floor(q.x0)),xb=Math.min(X1,Math.ceil(q.x1)),ya=Math.max(Y0,Math.floor(q.y0)),yb=Math.min(Y0+hh-1,Math.ceil(q.y1));
   for(let y=ya;y<=yb;y++){const py=y+.5-ay,row=(y-Y0)*BW-X0;let lo=xa,hi=xb;
    // Zeile auf den Streifen |quer|<=lim und ta<=längs<=tb begrenzen
    if(Math.abs(ty)>1e-6){let p1=(py*tx-lim)/ty,p2=(py*tx+lim)/ty;if(p1>p2){const z=p1;p1=p2;p2=z}lo=Math.max(lo,Math.floor(p1+ax-.5));hi=Math.min(hi,Math.ceil(p2+ax-.5))}else if(Math.abs(py*tx)>lim)continue;
    if(Math.abs(tx)>1e-6){let p1=(q.ta-py*ty)/tx,p2=(q.tb-py*ty)/tx;if(p1>p2){const z=p1;p1=p2;p2=z}lo=Math.max(lo,Math.floor(p1+ax-.5));hi=Math.min(hi,Math.ceil(p2+ax-.5))}else if(py*ty<q.ta||py*ty>q.tb)continue;
    for(let x=lo;x<=hi;x++){const px=x+.5-ax;let t=px*tx+py*ty;
     if(t<q.ta||t>q.tb)continue;if(t<0)t=0;else if(t>L)t=L;
     const qx=px-t*tx,qy=py-t*ty,d=Math.sqrt(qx*qx+qy*qy);if(d>lim)continue;const k=row+x;if(d>=best[k])continue;best[k]=d;
     // bilinear aus der Textur (längs kachelbar, quer begrenzt)
     const v=-px*ty+py*tx;let u=(q.S+t)%tw;const w=Math.min(th-1.001,Math.max(0,v+half-.5)),ui=u|0,wi=w|0,fu=u-ui,fw=w-wi,u2=ui+1<tw?ui+1:0,r0=wi*tw,r1=r0+tw;
     const a=(ui+r0)*4,b=(u2+r0)*4,c=(ui+r1)*4,e=(u2+r1)*4,o=k*4,w00=(1-fu)*(1-fw),w10=fu*(1-fw),w01=(1-fu)*fw,w11=fu*fw;
     od[o]=td[a]*w00+td[b]*w10+td[c]*w01+td[e]*w11;od[o+1]=td[a+1]*w00+td[b+1]*w10+td[c+1]*w01+td[e+1]*w11;od[o+2]=td[a+2]*w00+td[b+2]*w10+td[c+2]*w01+td[e+2]*w11;
     const al=half+.5-d;od[o+3]=(td[a+3]*w00+td[b+3]*w10+td[c+3]*w01+td[e+3]*w11)*(al>1?1:al)}}}
  if(any)g.putImageData(out,X0,Y0)}
 // weicher Schatten unter dem Weg (darunter gelegt)
 g.save();g.globalCompositeOperation='destination-over';g.scale(dpr,dpr);g.beginPath();P.forEach(([x,y],i)=>i?g.lineTo(x,y+5):g.moveTo(x,y+5));g.lineCap=g.lineJoin='round';g.strokeStyle='rgba(40,20,5,.3)';g.lineWidth=RW+2;g.stroke();g.restore();
 sec.classList.add('lm-painted')}
function freeRoad(sec){const r=sec._road;if(r&&r.cv){r.cv.width=r.cv.height=0}sec.classList.remove('lm-painted')}

// Endlose Welten in Etappen zu je 20 Leveln teilen (gleiche Länge für Karte und Siegerfenster): so gibt es immer ein nahes Ziel.
// Gezeigt werden alle begonnenen Etappen und die nächste. w.bgs = Bilder, die sich je Etappe abwechseln.
const ETAPPE=20;
function kapitel(ws,max){const out=[];for(const w of ws){if(w.to<1e8){out.push({...w});continue}
 const n=Math.max(1,Math.floor((max-w.from)/ETAPPE)+2);
 for(let k=0;k<n;k++)out.push({...w,name:k?w.name+' '+(k+1):w.name,from:w.from+k*ETAPPE,to:w.from+(k+1)*ETAPPE-1,bg:w.bgs?w.bgs[k%w.bgs.length]:w.bg,endlos:true})}return out}

// ---------- Weg durch die Welt im Siegerfenster ----------
// Etappe.show({box, worlds, level, stars, first}): Balken unter der Überschrift füllt sich mit jedem geschafften Level,
// rechts wartet das Bild der nächsten Welt. first = Level zum ersten Mal geschafft. Ohne Angaben: Balken weg (freies Spiel, Tagesrätsel).
// Etappe.sieg(tag): einmal je Sieg, auch im freien Spiel; die Startseite zählt damit die Tagesaufgaben (tag = es war das Tagesrätsel).
const Etappe={sieg(tag){if(parent!==window)parent.postMessage({t:'spielkiste:sieg',tag:!!tag},'*')},
 hide(box){box.querySelector('.etp')?.remove()},
 show({box,worlds,level,stars,first}){Etappe.hide(box);
  const ws=kapitel(worlds,level+1),i=ws.findIndex(w=>level>=w.from&&level<=w.to);if(i<0)return;
  const w=ws[i],next=ws[i+1],all=w.to-w.from+1;let done=0;for(let n=w.from;n<=w.to;n++)if(stars(n)>0)done++;
  const end=done===all,neu=first&&end,d=document.createElement('div');d.className='etp';
  d.innerHTML='<div class="etp-t"><b></b><span></span></div><div class="etp-b"><i><u></u></i><em></em></div>';
  d.querySelector('b').textContent=w.name;d.querySelector('span').textContent=done+' / '+all;
  const u=d.querySelector('u'),em=d.querySelector('em'),pre=first?done-1:done;u.style.width=100*pre/all+'%';
  if(next&&next.bg)em.style.backgroundImage=`url("${next.bg}")`;else em.classList.add('stern');
  const h=box.querySelector('h2'),p=h.nextElementSibling;(p&&p.tagName==='P'?p:h).after(d);
  if(first)setTimeout(()=>{if(!d.isConnected)return;u.style.width=100*done/all+'%'},900);
  if(neu){if(!/(Welt|Garten|Gebiet) geschafft/.test(h.textContent))h.textContent='Welt geschafft!';setTimeout(()=>{if(!d.getClientRects().length)return;d.classList.add('fertig');snd('win')},1700)}
  else if(end)d.classList.add('fertig')}};
window.Etappe=Etappe;

function open(o){
 if(root)root.remove();
 opts=o;
 // Zurück führt dahin, woher die Karte geöffnet wurde: zum Auswahlblatt (mapBack) oder zu o.onBack (z. B. Startseite des Spiels); sonst ins Spiel
 const backTo=mapBack||o.onBack||(GS?showStart:null);mapBack=null;
 const cur=o.current||1,max=Math.max(o.max||cur,cur),starsOf=o.stars||(()=>0),spec=o.special||(()=>null);
 const unlocked=o.unlocked||(n=>n<=max);
 // Welten auf eine sichtbare Länge bringen (offene Welten: bis 10 Level hinter dem Fortschritt)
 // Feste Welten immer ganz zeigen (gesperrt), damit man sieht, was noch kommt; nur die endlose Welt wird abgeschnitten.
 const worlds=kapitel(o.worlds,max).filter((w,i)=>i===0||!w.endlos||w.from<=max+10);
 let total=0,got=0;
 for(const w of worlds){w.stars=0;w.count=w.to-w.from+1;for(let n=w.from;n<=w.to;n++)w.stars+=starsOf(n)||0;got+=w.stars;if(w.to<1e8)total+=w.count*3}
 const p=PROFILE(),pc=(p&&p.color)||'#ff5a5f',pi=((p&&p.name)||'Du').trim().charAt(0).toUpperCase()||'D';

 root=document.createElement('div');root.className='lm';root.setAttribute('role','dialog');root.setAttribute('aria-label',o.title||'Levelkarte');
 root.innerHTML=`<header class="bar lm-head"><button class="btn lm-back" aria-label="Zurück"><i class="ar" aria-hidden="true"></i>Zurück</button><b class="lm-title"></b><span class="lm-total"><i class="ic ic-star" aria-hidden="true"></i>${got}${o.totalStars?' / '+Math.max(o.totalStars,total):''}</span></header>
 <div class="lm-scroll"><div class="lm-daily-slot"></div><div class="lm-worlds"></div><div class="lm-end"></div></div><button class="lm-me" hidden>Zu mir</button>`;
 root.querySelector('.lm-title').textContent=o.title||'Levelkarte';
 const ws=root.querySelector('.lm-worlds');
 if(o.free&&!GS&&!o.onBack){const d=document.createElement('button');d.className='lm-free';d.innerHTML='<b>Freies Spiel</b>';d.onclick=()=>{snd('tap');const f=o.free.onClick,from={...o,celebrate:null};close();fpFrom=from;f&&f();fpFrom=null};root.appendChild(d)}
 if(o.daily){const d=document.createElement('button');d.className='lm-daily'+(o.daily.done?' done':'');d.innerHTML='<b></b><span></span>';d.querySelector('b').textContent=o.daily.title||'Tagesaufgabe';d.querySelector('span').textContent=o.daily.text||'';d.onclick=()=>{snd('tap');const f=o.daily.onClick;close();began();f&&f()};root.querySelector('.lm-daily-slot').appendChild(d)}

 // Beim Feiern ist das neue Level zuerst noch zu und springt dann auf.
 // Nur ein wirklich neu freigespieltes Level (noch ohne Sterne, ganz vorn) startet zu; schon geschaffte bleiben, wie sie sind.
 const fresh=o.celebrate&&o.celebrate.unlock!==false&&!(starsOf(o.celebrate.level+1)>0)&&o.celebrate.level+1>=(o.max||0)?o.celebrate.level+1:0;
 const nodeEls={};
 for(const w of worlds){
  const sec=document.createElement('section');sec.className='lm-world';sec.style.setProperty('--wc',w.color||'#2fa38f');
  if(w.bg)sec.dataset.bg=w.bg;
  const n0=w.from,cnt=w.to-w.from+1;
  const finite=true;
  sec.innerHTML=`<div class="lm-banner"><b></b><small><i class="ic ic-star" aria-hidden="true"></i>${w.stars}${finite?' / '+w.count*3:''}</small>${finite?`<i><u style="width:${Math.round(100*w.stars/(w.count*3))}%"></u></i>`:''}</div>`;
  sec.querySelector('.lm-banner b').textContent=w.name;
  // Weg und Knöpfe in einer mittigen Spur: am Handy die ganze Breite, am PC breite Schwünge in der Mitte, das Bild läuft bis an den Rand
  const lane=document.createElement('div');lane.className='lm-lane';sec.appendChild(lane);
  if(cnt>1)lane.insertAdjacentHTML('beforeend','<svg class="lm-road"><path class="lm-r0"/><path class="lm-r1"/><path class="lm-r2"/></svg>'); // nur bis der gemalte Weg da ist
  const r=sec._road={lane,cnt,sec,els:[]};
  for(let k=0;k<cnt;k++){
   const n=n0+k,st=Math.max(0,Math.min(3,starsOf(n)||0)),open=unlocked(n)&&n!==fresh,sp=spec(n);
   const b=document.createElement('button');
   b.className='lm-node'+(!open?' lock':n===cur?' cur':st||n<max?' done':' open')+(sp?' sp-'+(sp.kind||'boss'):'');
   b.dataset.n=n;b.setAttribute('aria-label','Level '+n+(open?'':' gesperrt'));
   b.innerHTML=`<span class="lm-disc"><span class="lm-num">${n}</span>${open?'':'<span class="lm-lock"></span>'}${sp&&sp.kind!=='pic'?`<span class="lm-badge">${sp.img?`<img src="${esc(sp.img)}" alt="">`:badgeHtml(sp.badge||({boss:'♛',key:'⚷',end:'★'})[sp.kind||'boss']||'♛')}</span>`:''}</span>`+
    `<span class="lm-stars${st?'':' none'}">${[0,1,2].map(i=>`<i class="${i<st?'on':''}"></i>`).join('')}</span>`; // Beschriftung als eigenes Schild unter dem Knopf, nicht im Knopf (DESIGN.md: Text bleibt im Feld)
   lane.appendChild(b);nodeEls[n]=b;const e={b};r.els.push(e);
   if(sp&&sp.label){const l=document.createElement('span');l.className='lm-label';l.textContent=sp.label;lane.appendChild(l);e.l=l}
   // Entdecktes Bild neben dem Level (z. B. Pfeilwege-Motive)
   if(sp&&sp.pic){const f=document.createElement('div');f.className='lm-pic';f.innerHTML=`<img src="${esc(sp.pic)}" alt=""><span></span>`;f.querySelector('span').textContent=sp.picName||'';lane.appendChild(f);e.f=f}
  }
  ws.appendChild(sec);
 }
 // Beschriftungen unter Sonder-Levels (z. B. "Steinriese kehrt zurück") nie über den Bildschirmrand hinaus
 const lmR=root,fitLabels=()=>{if(root!==lmR||!lmR.isConnected){removeEventListener('resize',fitLabels);return}const W=root.clientWidth||innerWidth;root.querySelectorAll('.lm-label').forEach(l=>{l.style.translate='';const r=l.getBoundingClientRect();if(!r.width)return;const dx=r.left<8?8-r.left:r.right>W-8?W-8-r.right:0;if(dx)l.style.translate=dx+'px 0'})};
 requestAnimationFrame(fitLabels);addEventListener('resize',fitLabels);document.fonts&&document.fonts.ready.then(fitLabels);
 // Spielfigur am aktuellen Level
 const pin=document.createElement('div');pin.className='lm-pin';pin.innerHTML=`<span style="background:${esc(pc)}"><b>${esc(pi)}</b></span>`;
 let pinN=cur;const place=n=>{const e=nodeEls[n];if(!e)return false;pinN=n;e.parentNode.appendChild(pin);pin.style.left=e.style.left;pin.style.top=e.style.top;
  // Die Figur steht über dem Level und neigt sich zur Seite, wenn dort schon das vorige Level liegt
  const x=parseFloat(e.style.left)||0,y=parseFloat(e.style.top)||0,W=e.parentNode.clientWidth,v=[...e.parentNode.querySelectorAll('.lm-node,.lm-pic')].filter(b=>b!==e).map(b=>[parseFloat(b.style.left)||0,parseFloat(b.style.top)||0]);
  let best=0,bd=-1;for(const g of[0,-24,24,-42,42,-60,60]){const a=g*Math.PI/180,px=x+83*Math.sin(a),py=y-83*Math.cos(a);if(px<26||px>W-26)continue;const m=Math.min(62,...v.map(q=>Math.hypot(q[0]-px,q[1]-py)));if(m>bd+2){bd=m;best=g}}
  pin.style.setProperty('--neig',best+'deg');return true};
 const startN=o.celebrate?o.celebrate.level:cur;place(startN)||place(cur);

 root.addEventListener('click',e=>{
  const b=e.target.closest('.lm-node');
  if(b){const n=+b.dataset.n;if(b.classList.contains('lock')){b.classList.remove('nope');void b.offsetWidth;b.classList.add('nope');snd('bump');return}
   snd('tap');const f=o.onPick;close();began();f&&f(n);return}
  if(e.target.closest('.lm-back')){snd('tap');close();backTo&&backTo()}
  if(e.target.closest('.lm-me'))scrollTo(cur,true);
 });
 document.body.appendChild(root);
 // Weg und Level auf die tatsächliche Breite legen (beim Öffnen und wenn sich die Fenstergröße ändert)
 const secs=[...root.querySelectorAll('.lm-world')];let breit=0;
 const legen=()=>{const W=secs[0]&&secs[0]._road.lane.clientWidth;if(!W||W===breit)return;breit=W;
  for(const s of secs){const r=s._road,{P,nodes,h}=bahn(W,r.cnt);r.P=P;r.h=h;s.style.height=h+'px';
   const d='M'+P.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L');r.lane.querySelectorAll('svg path').forEach(p=>p.setAttribute('d',d));
   const da=[];r.els.forEach(({b,l,f},k)=>{const[x,y]=nodes[k];b.style.left=x+'px';b.style.top=y+'px';if(l){l.style.left=x+'px';l.style.top=(y+38)+'px'}if(f){const t=f.lastChild;t.hidden=false;t.hidden=t.scrollWidth>t.clientWidth;bildPlatz(f,nodes,k,W,da)}})}
  place(pinN)};
 // Entdeckte Bilder dorthin, wo am meisten Platz zwischen Weg und Nachbarn ist
 const bildPlatz=(f,nodes,k,W,da)=>{const[x,y]=nodes[k],bw=f.offsetWidth/2||37,bh=f.offsetHeight/2||46;let best=null,bd=-1e9;
  for(let i=0;i<24;i++)for(const R of[0,14,30]){const a=i*Math.PI/12,px=x+Math.cos(a)*(bw+44+R),py=y+Math.sin(a)*(bh+(Math.sin(a)>0?56:42)+R)+6;if(px<bw+5||px>W-bw-5||py<TOP-80)continue;
   let m=0;nodes.forEach(([c,d],j)=>{if(j!==k)m-=Math.max(0,bw+37-Math.abs(c-px))*Math.max(0,bh+42-Math.abs(d+6-py))}); // Überdeckung mit Leveln, mit anderen Bildern
   for(const[c,d]of da)m-=Math.max(0,bw*2+3-Math.abs(c-px))*Math.max(0,bh*2+3-Math.abs(d-py));
   m-=R*4+Math.abs(Math.sin(a))*6;if(m>bd){bd=m;best=[px,py]}}
  da.push(best);f.style.left=best[0]+'px';f.style.top=best[1]+'px';f.classList.toggle('l',best[0]<x)};
 legen();
 const sc=root.querySelector('.lm-scroll'),me=root.querySelector('.lm-me');
 function scrollTo(n,smooth){const e=nodeEls[n];if(!e)return;const r=e.getBoundingClientRect(),s=sc.getBoundingClientRect();sc.scrollTo({top:sc.scrollTop+r.top-s.top-s.height/2+30,behavior:smooth?'smooth':'auto'})}
 sc.addEventListener('scroll',()=>{const e=nodeEls[cur];if(!e)return;const r=e.getBoundingClientRect(),s=sc.getBoundingClientRect();me.hidden=r.bottom>s.top&&r.top<s.bottom},{passive:true});
 // Hintergrundbilder erst laden, wenn die Welt in die Nähe kommt
 if('IntersectionObserver'in window){io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting&&x.target.dataset.bg){x.target.style.backgroundImage=`url("${x.target.dataset.bg}")`;delete x.target.dataset.bg;io.unobserve(x.target)}}),{root:sc,rootMargin:'600px 0px'});root.querySelectorAll('.lm-world[data-bg]').forEach(s=>io.observe(s))}
 else root.querySelectorAll('.lm-world[data-bg]').forEach(s=>{s.style.backgroundImage=`url("${s.dataset.bg}")`});
 // Gemalten Weg nur für Welten in der Nähe malen, weit entfernte wieder freigeben
 const roads=[...root.querySelectorAll('.lm-world')].filter(s=>s._road.cnt>1),near=new Set();
 if(roads.length){const im=weg(),go=()=>near.forEach(paintRoad);if(!im.complete)im.addEventListener('load',go,{once:true});
  if('IntersectionObserver'in window){const ro=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){near.add(x.target);paintRoad(x.target)}else{near.delete(x.target);freeRoad(x.target)}}),{root:sc,rootMargin:'500px 0px'});roads.forEach(s=>ro.observe(s));
   root._ro=ro}else roads.forEach(s=>{near.add(s);paintRoad(s)});
  let rt=0;const onR=()=>{if(!root){removeEventListener('resize',onR);return}clearTimeout(rt);rt=setTimeout(()=>{legen();go()},150)};addEventListener('resize',onR)}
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
  b.onclick=()=>{snd('tap');const f=o.resume.onClick;fpClose(true);began();f&&f()};r.querySelector('.fp-res').appendChild(b)}
 // Weg zur Levelkarte: Spiele geben map:()=>… mit; sonst zurück zur Karte, aus der das Blatt kam
 const toMap=from||GS?null:o.map;
 if(toMap||from){const b=document.createElement('button');b.className='lm-daily fp-map';b.innerHTML='<b>Levelkarte</b><span>Zu den Leveln</span>';
  b.onclick=()=>{snd('tap');if(from){fpClose(true);open(from);return}
   fpClose(false);mapBack=()=>fpOpen({...o,onClose:null});toMap();mapBack=null};r.querySelector('.fp-res').appendChild(b)}
 const gs=r.querySelector('.fp-gs'),rows=[];
 const sub=(g,row)=>{const c=chs(g).find(x=>x.v===v[g.id]);row.previousElementSibling.lastChild.textContent=!g.pics&&c&&c.sub&&!chs(g).some(x=>x.v!==c.v&&x.t===c.t)?c.sub:''};
 const fill=(g,row)=>{row.innerHTML='';sub(g,row);
  for(const c of chs(g)){const b=document.createElement('button');b.type='button';b.dataset.v=String(c.v);b.setAttribute('aria-pressed',String(v[g.id]===c.v));
   if(g.pics){b.innerHTML=(c.img?'<img alt="" loading="lazy">':'')+'<span></span>';if(c.img)b.querySelector('img').src=c.img;if(c.bg)b.style.background=c.bg;b.querySelector('span').textContent=c.t}
   else{b.innerHTML='<b></b>';const dop=c.sub&&chs(g).some(x=>x.v!==c.v&&x.t===c.t);b.querySelector('b').textContent=c.t+(dop?' '+c.sub:'');if(c.sub)b.setAttribute('aria-label',c.t+', '+c.sub)}
   b.onclick=()=>{snd('tap');v[g.id]=c.v;row.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));sub(g,row);
    rows.forEach(([g2,row2])=>{if(g2!==g&&typeof g2.choices==='function'){fix(g2);fill(g2,row2)}});o.onChange&&o.onChange({...v})};row.appendChild(b)}};
 for(const g of o.groups){const sec=document.createElement('section');sec.className='fp-g';
  sec.innerHTML='<h3><span></span><small></small></h3><div class="'+(g.pics?'fp-pics':'fp-ch')+'"></div>';sec.querySelector('h3 span').textContent=g.label;
  rows.push([g,sec.lastChild]);fill(g,sec.lastChild);gs.appendChild(sec)}
 r.querySelector('.lm-back').onclick=()=>{snd('tap');if(from){fpClose(true);open(from)}else if(GS){fpClose(true);showStart()}else fpClose(false)};
 r.querySelector('.fp-go').onclick=()=>{snd('tap');const f=o.onStart;fpClose(true);began();f&&f({...v})};
 document.body.appendChild(r);fp={root:r,o};
 // Passt eine Frage nicht in eine Zeile, laufen die Worte linksbündig weiter statt einzeln in der Mitte zu stehen
 const um=()=>{if(!r.isConnected){removeEventListener('resize',um);return}rows.forEach(([g,row])=>{if(g.pics)return;row.classList.remove('um');const k=row.children;row.classList.toggle('um',k.length>1&&k[k.length-1].offsetTop>k[0].offsetTop+8)})};
 um();document.fonts&&document.fonts.ready.then(um);addEventListener('resize',um);r.querySelector('.fp-gs').addEventListener('click',um);
 }
window.FreePlay={open:fpOpen,close:()=>fpClose(false),get isOpen(){return!!fp}};
// ---------- Startbildschirm je Spiel ----------
// GameStart.open({title, icon, label:()=>({t,sub}), play, resume, begin, map, free, daily:()=>({text,done,onClick})})
// szene(canvas, el): das Spiel malt sein Startbild selbst mit seinen eigenen Teilen (Titel, Bahn, Mauer) hinter die Knöpfe; bg darf eine Funktion sein.
// play = erster Start, resume = Weiterspielen danach (z. B. nach einem Sieg gleich das nächste Level)
// Drei klar getrennte Wege: Weiterspielen (Level), Levelkarte, Freies Spiel (und ggf. Tagesrätsel).
// Er ist das Menü des Spiels, einen eigenen Knopf „Menü“ gibt es im Level nicht (DESIGN.md: keine zwei Wege zum selben Ziel).
// Zurück im Spiel, auf der Levelkarte und im Freien Spiel führt immer hierher, Zurück von hier zur Spielkiste.
// hilfe:()=>… öffnet die Anleitung zum Nachschlagen (hilfe.js), Knopf „So geht’s“ oben rechts.
// eigen:()=>true, wenn der Zurück-Knopf gerade etwas anderes schließt.
function hideStart(){if(!gsEl)return;const e=gsEl;gsEl=null;e.classList.add('gs-out');setTimeout(()=>e.remove(),220)}
function showStart(){if(!GS)return;if(gsEl)gsEl.remove();
 const d=document.createElement('div'),bild=typeof GS.bg==='function'?GS.bg():GS.bg;d.className='gs'+(bild?' gs-bild':'')+(GS.szene?' gs-szene':'');if(bild)d.style.setProperty('--gs-bg',`url("${new URL(bild,location.href).href}")`);d.setAttribute('role','dialog');d.setAttribute('aria-label',GS.title);
 d.innerHTML=`<header class="bar gs-head"><button class="btn lm-back"><i class="ar" aria-hidden="true"></i>Zurück</button></header>
 <div class="gs-in">${GS.icon?'<img class="gs-ic" alt="">':''}<h2></h2><div class="gs-list"></div><div class="gs-wege"></div></div>`;
 if(GS.icon)d.querySelector('.gs-ic').src=GS.icon;d.querySelector('h2').textContent=GS.title;
 const list=d.querySelector('.gs-list'),wege=d.querySelector('.gs-wege');
 const card=(cls,t,sub,fn)=>{const b=document.createElement('button');b.type='button';b.className='gs-card '+cls;b.innerHTML='<span class="gs-tx"><b></b><small></small></span><i class="ic ic-chev" aria-hidden="true"></i>';
  b.querySelector('b').textContent=t;b.querySelector('small').textContent=sub||'';b.onclick=()=>{snd('tap');fn()};list.appendChild(b);return b};
 const lb=GS.label?GS.label():{t:'Spielen',sub:''};
 // Kam man aus dem Siegerfenster und das Spiel regelt das nicht selbst (resume), geht es mit dem nächsten Level weiter
 const sieg=!GS.resume&&document.querySelector('#win:not([hidden]) #next');if(sieg)lb.sub=lb.sub.replace(/^Level (\d+)$/,(q,n)=>'Level '+(+n+1));
 card('gs-play',lb.t,lb.sub,()=>{hideStart();if(!gsBegun){gsBegun=true;GS.play&&GS.play()}else if(GS.resume)GS.resume();else if(sieg)sieg.click()}).querySelector('.ic').className='gs-tri';
 // Nebenwege ohne Kasten: Symbol und Wort nebeneinander in einer Reihe
 const weg=(cls,ic,t,sub,fn)=>{const b=document.createElement('button');b.type='button';b.className='gs-weg '+cls;b.innerHTML=`<i class="ic ${ic}" aria-hidden="true"></i><b></b>`;b.querySelector('b').textContent=t;b.setAttribute('aria-label',t+(sub?', '+sub:''));b.onclick=()=>{snd('tap');fn()};wege.appendChild(b)};
 if(GS.map)weg('gs-map','ic-karte','Levelkarte','',()=>{hideStart();GS.begin&&GS.begin();GS.map()});
 if(GS.daily){const dd=GS.daily();if(dd)weg('gs-daily'+(dd.done?' done':''),dd.done?'ic-check':'ic-sonne','Tagesrätsel',dd.text||'',()=>{hideStart();GS.begin&&GS.begin();gsBegun=true;dd.onClick()})}
 if(GS.free)weg('gs-free','ic-regler','Freies Spiel',GS.freeText||'',()=>{hideStart();GS.begin&&GS.begin();GS.free()});
 d.querySelector('.lm-back').onclick=()=>{snd('tap');heim()};
 if(GS.hilfe){const b=document.createElement('button');b.type='button';b.className='btn gs-hilfe';b.textContent='So geht’s';b.onclick=()=>{snd('tap');GS.hilfe()};d.querySelector('.gs-head').append(b)}
 if(GS.szene){const cv=document.createElement('canvas');cv.className='gs-cv';cv.setAttribute('aria-hidden','true');d.prepend(cv)}
 document.body.appendChild(d);gsEl=d;if(GS.szene)GS.szene(d.querySelector('.gs-cv'),d);
 // langer Titel: kleiner setzen statt mitten im Wort umbrechen
 const h=d.querySelector('h2'),fit=()=>{if(!h.isConnected)return;h.style.fontSize='';let f=parseFloat(getComputedStyle(h).fontSize),n=0;while(h.scrollWidth>h.clientWidth+1&&f>22&&n++<40){f-=2;h.style.fontSize=f+'px'}};
 fit();document.fonts&&document.fonts.ready.then(fit)}
// Zur Spielkiste über den Zurück-Knopf des Spiels, damit es dabei speichert
function heim(){const b=document.getElementById('back');if(b){gsBypass=true;try{b.click()}finally{gsBypass=false}}else if(parent!==window)parent.postMessage('spielkiste:home','*');else location.href='../index.html'}
document.addEventListener('click',e=>{if(!GS||gsBypass||gsEl||root||fp||!e.target.closest('#back')||GS.eigen&&GS.eigen())return;
 e.stopImmediatePropagation();e.preventDefault();snd('tap');showStart()},true);
const anmelden=()=>window.Zurueck&&Zurueck.an({tiefe:()=>gsEl&&!fp&&!root&&!(window.Hilfe&&Hilfe.isOpen)?1:2,
 schritt:()=>{const b=[...document.querySelectorAll('.lm:not(.lm-out) .lm-back,.gs:not(.gs-out) .lm-back,.hilfe:not(.gs-out) .lm-back')].pop()||document.getElementById('back');b&&b.click()}});
window.GameStart={open(o){GS=o;gsBegun=false;showStart();anmelden()},show:showStart,hide:hideStart,get isOpen(){return!!gsEl},get active(){return!!gs}};

// Solange Levelkarte oder Auswahlblatt offen sind, gilt das Spiel als verdeckt (Spiele pausieren dann und malen nicht).
window.LevelMap={open,close,get isOpen(){return!!root||!!fp||!!gsEl}};
})();
