// Anleitung zum Nachschlagen: Knopf „So geht’s“ auf dem Startbildschirm (GameStart-Option hilfe), dahinter ein Blatt mit kleinen,
// bewegten Bildern und je einem kurzen Satz. Jedes Spiel malt die Bilder mit seinen eigenen Teilen.
// Hilfe.open({bg:'…webp', hoch:Höhe zur Breite (1), teile:[{ueber:'Besondere Steine'}, {n:'Eis', t:'Satz', mal(c, sekunden, w, h, d)}]})
// Spiele, die nicht auf eine Leinwand malen, geben statt der Leinwand ein eigenes Element: {t, dom:()=>Element, mal(element, sekunden)}. Sekunden = -1: Standbild (wenig Bewegung gewünscht)
// Spiele, deren Szenen sich nicht einzeln malen lassen, zeigen eine kurze Aufnahme aus dem Spiel: {t, film:'…webp'}
// Solange das Blatt offen ist, ruht das verdeckte Spiel samt Startbild: keine Bildaufträge, nichts zu malen (body.hilfe-ruhe in common.css)
window.Hilfe=(()=>{let el=null,wart=0;
const ruhe=an=>{clearTimeout(wart);const F=window.__fps;if(!an){document.body.classList.remove('hilfe-ruhe');F&&F.ruhe&&F.ruhe(false);return}
 wart=setTimeout(()=>{if(!el)return;document.body.classList.add('hilfe-ruhe');F&&F.ruhe&&F.ruhe(true)},300)};
const zu=()=>{if(!el)return;const e=el;el=null;ruhe(false);e.classList.add('gs-out');setTimeout(()=>e.remove(),220);const b=document.querySelector('.gs-hilfe');b&&b.focus({preventScroll:true})};
// Aufnahme als Bild; ist wenig Bewegung gewünscht, steht nur ihr erstes Bild auf einer Leinwand
const film=(url,still)=>{const i=new Image();i.decoding='async';i.className='hi-film';if(!still){i.alt='';i.loading='lazy';i.src=url;return i}
 const c=document.createElement('canvas');c.className='hi-film';i.onload=()=>{c.width=i.naturalWidth;c.height=i.naturalHeight;c.getContext('2d').drawImage(i,0,0)};i.src=url;return c};
// Auf dem Tablet steht nichts von Maus und Computer
const ohneMaus=s=>s.replace(' oder der Maus','').replace(' Am Computer drehst du am Mausrad.','').replace(' oder mit gedrückter Maustaste','').replace('Tippe oder klicke','Tippe');
function open(o){if(el)el.remove();const d=el=document.createElement('div'),still=matchMedia('(prefers-reduced-motion:reduce)').matches,B=[];
 d.className='hilfe';d.setAttribute('role','dialog');d.setAttribute('aria-label','So geht’s');if(o.bg)d.style.setProperty('--hi-bg',`url("${new URL(o.bg,location.href).href}")`);
 d.innerHTML='<header class="bar"><button class="btn lm-back"><i class="ar" aria-hidden="true"></i>Zurück</button><h2>So geht’s</h2><span class="hi-gegen" aria-hidden="true"></span></header><div class="hi-roll" tabindex="-1"></div>';
 const R=d.querySelector('.hi-roll');let G=null;
 for(let t of o.teile){if(window.Tablet){if(t.n==='Mit der Maus')continue;if(typeof t.t==='string')t={...t,t:ohneMaus(t.t)}}
  if(t.ueber){const h=document.createElement('h3');h.textContent=t.ueber;R.append(h);G=null;continue}
  if(!G){G=document.createElement('div');G.className='hi-reihe';R.append(G)}
  const f=document.createElement('figure');const cv=t.dom?t.dom():t.film?film(t.film,still):document.createElement('canvas');cv.classList.add('hi-bild');cv.setAttribute('aria-hidden','true');f.append(cv,document.createElement('figcaption'));const k=f.lastChild;if(t.n){const b=document.createElement('b');b.textContent=t.n;k.append(b)}k.append(t.t);G.append(f);
  cv.style.aspectRatio='1 / '+(o.hoch||1);if(!t.film)B.push({cv,c:t.dom?null:cv.getContext('2d'),mal:t.mal,v:B.length*.45})}
 d.querySelector('.lm-back').onclick=()=>{window.Sound&&Sound.play('tap');zu()};
 document.body.append(d);R.focus({preventScroll:true});ruhe(true);if(!B.length)return;
 const t0=performance.now(),lauf=t=>{if(!d.isConnected)return;requestAnimationFrame(lauf);if(document.hidden)return;const q=window.Perf?Perf.dpr(2.5):Math.min(devicePixelRatio||1,2.5),H=innerHeight;
  for(const b of B){const r=b.cv.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>H)continue;const z=still?-1:Math.max(0,(t-t0)/1000-b.v);if(!b.c){b.mal(b.cv,z);continue}const w=b.cv.clientWidth,h=b.cv.clientHeight,W=Math.round(w*q),h2=Math.round(h*q);if(b.cv.width!==W||b.cv.height!==h2){b.cv.width=W;b.cv.height=h2}
   b.c.setTransform(1,0,0,1,0,0);b.c.clearRect(0,0,W,h2);b.c.setTransform(q,0,0,q,0,0);b.mal(b.c,z,w,h,q)}};lauf.immer=true;requestAnimationFrame(lauf)}
addEventListener('keydown',e=>{if(el&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();el.querySelector('.lm-back').click()}},true);
return{open,close:zu,get isOpen(){return!!el}}})();
