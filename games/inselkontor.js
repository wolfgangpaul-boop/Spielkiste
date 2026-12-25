// Inselkontor, Bedienung: bauen, Blasen antippen, Schiffe aussenden. Grundsatz: Jede Blase ist eine Aufgabe, und ein Tipp darauf führt zur Lösung.
(function(){
'use strict';
const K=Kern,W=Welt,$=i=>document.getElementById(i),SP='spielkiste.inselkontor',PFEIL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M13 6l6 6-6 6"/></svg>',HOCH='<svg viewBox="0 0 24 24" fill="none" stroke="#5a2f0c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V5M5 11.500l7-7 7 7"/></svg>',KREUZ='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const TEST=location.hash.includes('test');
let s=null;try{s=JSON.parse(localStorage.getItem(SP))}catch(e){}if(!s||s.v!==1||TEST)s=K.neu();
const store=()=>{if(!TEST)try{localStorage.setItem(SP,JSON.stringify(s))}catch(e){}};
// ---------- Klang ----------
const DAT={hammer:'igel/holz-1',hammer2:'igel/holz-2',hammer3:'igel/holz-3',pop:'park/pop',muenze:'hafen/ding',plumps:'igel/plumps-1',auf:'park/win',see:'hafen/launch',nein:'schach/nein',setz:'schach/setz1',lager:'wortgarten/pop',fest:'hafen/win'},puffer={},roh={};for(const k in DAT)fetch('../sfx/'+DAT[k]+'.mp3').then(r=>r.ok?r.arrayBuffer():null).then(a=>{if(a)roh[k]=a}).catch(()=>{});
const letzt={};function ton(n,v=1,r=1){const k=window.Sound&&Sound.knoten&&Sound.knoten();if(!k)return;if(roh[n]){const a=roh[n];roh[n]=null;k.ctx.decodeAudioData(a,b=>{puffer[n]=b;ton(n,v,r)},()=>{});return}const b=puffer[n],t=k.ctx.currentTime;if(!b||t-(letzt[n]||-1)<.06)return;letzt[n]=t;const q=k.ctx.createBufferSource(),g=k.ctx.createGain();q.buffer=b;q.playbackRate.value=r*(.94+Math.random()*.12);g.gain.value=v*.6;q.connect(g).connect(k.master);q.start()}
// ---------- Zustand der Ansicht ----------
let ph='start',blick=0,bau=null,wahl=null,ruhe=0,Z0=null,leisteAlt='',warenAlt='',gesehen={};
const Zb=W.start($('cv'),s),bild=n=>`<img src="${Zb[n]}" alt="">`;
const kosten=(k,h=s.holz,g=s.gold)=>`<span class="${h<k[0]?'fehlt':''}">${bild('holz')}${k[0]}</span><span class="${g<k[1]?'fehlt':''}">${bild('gold')}${k[1]}</span>`;
const baubild=k=>Zb['b_'+(k==='haus'?'haus1':k)];
// Bei zu wenig Holz oder Münzen wackelt genau das, was fehlt
function arm(k){ton('nein',.6);[['hh',s.holz<k[0]],['hg',s.gold<k[1]]].forEach(([i,x])=>{if(x){const e=$(i);e.classList.remove('weh');void e.offsetWidth;e.classList.add('weh');setTimeout(()=>e.classList.remove('weh'),900)}})}
$('hab').innerHTML=`<span id="hh">${bild('holz')}<b></b></span><span id="hg">${bild('gold')}<b></b></span><span id="hl">${bild('leute')}<b></b></span>`;$('see').innerHTML=bild('schiff');
const zz={hh:-1,hg:-1,hl:-1};function kopf(){const L=K.leute(s);for(const[i,v]of[['hh',s.holz],['hg',s.gold],['hl',L]])if(zz[i]!==v){const e=$(i);e.lastChild.textContent=v;if(v>zz[i]&&zz[i]>=0){e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')}zz[i]=v;if(i==='hl')$('ziel').firstChild.style.width=Math.min(100,L/K.ZIEL*100)+'%'}}
function leiste(){const e=$('leiste');if(blick==='karte'){const v=s.schiffe.length<4&&s.inseln.some((q,i)=>i&&q.da),c=K.hat(s,K.SCHIFF),h='karte'+v+c+s.schiffe.length;if(h===leisteAlt)return;leisteAlt=h;e.hidden=!v;e.innerHTML=v?`<button id="kauf" class="${c?'':'arm'}" aria-label="Schiff bauen">${bild('schiff')}<div class="pr">${kosten(K.SCHIFF)}</div></button>`:'';if(v)$('kauf').onclick=()=>{if(K.kaufeSchiff(s)){ton('see',.8);leiste()}else arm(K.SCHIFF)};return}
 const l=K.INSELN[blick].bau.filter(k=>K.frei(s,k)),h=blick+l.map(k=>k+(s.holz>=K.BAU[k].kost[0]?1:0)+(s.gold>=K.BAU[k].kost[1]?1:0)).join()+(bau?bau.k:'');if(h===leisteAlt)return;leisteAlt=h;e.hidden=false;
 const alt=[...e.children].map(b=>b.dataset.k).join(),neu=l.join();if(alt!==neu){e.innerHTML=l.map(k=>`<button data-k="${k}" class="${gesehen[k]?'':'neu'}" aria-label="${K.BAU[k].n} bauen"><img src="${baubild(k)}" alt=""><div class="pr"></div></button>`).join('');l.forEach(k=>gesehen[k]=1);[...e.children].forEach(b=>b.onclick=()=>baue(b.dataset.k))}
 for(const b of e.children){const k=b.dataset.k,q=K.BAU[k].kost;b.classList.toggle('arm',!K.hat(s,q));b.classList.toggle('an',!!bau&&bau.k===k&&!bau.b);b.lastChild.innerHTML=kosten(q)}}
const zeigt=i=>i==='karte'?[]:i?[K.INSELN[i].ware]:K.WAREN.filter(w=>w==='fisch'?s.inseln[0].b.some(b=>b.k==='fischer'):w==='korn'||w==='brot'?K.frei(s,'korn'):w==='wein'?s.inseln[2].da:s.inseln[1].da);
function waren(){const l=zeigt(blick),V=blick==='karte'?{}:s.inseln[blick].vorrat,kn=new Set(blick?[]:s.inseln[0].b.flatMap(b=>b.fehlt||[])),h=blick+l.map(w=>w+V[w]+(kn.has(w)&&!V[w])).join();if(h===warenAlt)return;warenAlt=h;const e=$('waren');if([...e.children].map(b=>b.dataset.w).join()!==l.join()){e.innerHTML=l.map(w=>`<button class="holz" data-w="${w}" aria-label="${w}">${bild(w)}<b></b></button>`).join('');[...e.children].forEach(b=>b.onclick=()=>hilf(b.dataset.w))}
 for(const b of e.children){const w=b.dataset.w;b.lastChild.textContent=V[w];b.classList.toggle('knapp',kn.has(w)&&!V[w])}}
function tafel(h){const e=$('tafel');e.hidden=!h;seeKnopf();e.style.paddingRight='';if(h){e.innerHTML=h;e.style.animation='none';void e.offsetWidth;e.style.animation=''}}
const kette=k=>{const B=K.BAU[k];return B.gibt?`<div class="kette">${B.nimmt?bild(B.nimmt)+PFEIL:''}${bild(B.gibt)}</div>`:''};
// ---------- Bauen ----------
let guE=[];function guete(){guE.forEach(e=>e.remove());guE=[];if(!bau)return;const w=K.BAU[bau.k].gibt;if(!w)return;for(const p of bau.z){const e=document.createElement('div');e.className='gu';e.innerHTML=bild(w).repeat(p.g);e.p=p;$('blasen').append(e);guE.push(e)}}
function baue(k){wahl=null;if(bau&&bau.k===k&&!bau.b){fertigBau();ton('setz',.4);return}if(!K.hat(s,K.BAU[k].kost)){fertigBau();arm(K.BAU[k].kost);tafel(`<span>${K.BAU[k].n}</span>${kette(k)}`);zeitT=2.2;return}lege(k);ton('setz',.6)}
function lege(k,b){const l=K.plaetze(s,blick,k,b);let bw=-1e9,be=null;for(const p of l){const v=p.g*10-K.laenge(K.pfad(blick,p.x,p.y))*.1-(k==='haus'&&K.feld(blick,p.x,p.y)==='w'?20:0);if(v>bw){bw=v;be=p}}if(be)be.top=1;
 // Nur die besten Plätze abstecken (höchstens zehn), sonst wird die Insel zum Schilderwald. Bauen darf man trotzdem überall, wo es erlaubt ist
 const v=p=>p.g*100-K.laenge(K.pfad(blick,p.x,p.y))-(k==='haus'&&K.feld(blick,p.x,p.y)==='w'?200:0),z=[...l].sort((a,b)=>v(b)-v(a)).slice(0,10).filter((p,i,q)=>p.g===q[0].g||i<5);z.forEach(p=>p.an=1);bau={k,b,l,z};W.zeigePlaetze(blick,z);guete();zeitT=0;tafel(`<span>${K.BAU[k].n}</span>${kette(k)}<button id="ab" aria-label="Abbrechen">${KREUZ}</button>`);$('ab').onclick=()=>{ton('setz',.4);fertigBau()};leiste()}
function fertigBau(){bau=null;W.zeigePlaetze(0,null);guete();tafel('');leiste();ruhe=0}
function tippFeld(x,y){const f=W.feldAn(x,y,blick);if(!f)return;
 if(bau){// Der nächste erlaubte Platz zählt, damit niemand genau zielen muss
  let p=null,d=30;for(const q of bau.l){const m=W.pr(W.wx(blick,q.x+.5),2,W.wz(blick,q.y+.5)),e=Math.hypot(m[0]-x,m[1]-y)-(q.an?16:0);if(e<d){d=e;p=q}}if(!p){fertigBau();return}
  const k=bau.k,b=bau.b;if(b){K.versetze(s,blick,b,p.x,p.y)}else{const n=K.setze(s,blick,k,p.x,p.y);if(!n){arm(K.BAU[k].kost);return}}fertigBau();W.stand();ton('hammer',.9);setTimeout(()=>ton('hammer2',.7),230);setTimeout(()=>ton('hammer3',.8),470);kopf();store();return}
 if(W.gut){const g=W.pr(...W.gut);if(Math.hypot(g[0]-x,g[1]-y)<46){const r=K.fische(s);if(r){ton('plumps',.8);W.konfetti(W.gut[0],1,W.gut[2],8);flieg(r.art,g[0],g[1],r.art==='holz'?'hh':'hg','+'+r.n);return}}}
 // Häuser sind höher als ihr Feld: das nächste Haus unter dem Finger nehmen
 let t=null,d=38;for(const o of W.haus.values()){if(o.i!==blick||o.b.ph==='bau')continue;const m=W.pr(o.g.position.x,o.y0+3,o.g.position.z),e=Math.hypot(m[0]-x,m[1]-y);if(e<d){d=e;t=o.b}}
 if(t){wahl=t;t.flott=8;W.wipp(t);ton('lager',.7);const B=K.BAU[t.k];tafel(`<span>${B.n}</span>${t.k==='haus'?`<div class="kette">${K.STUFE[t.st].will.map(bild).join('')}</div>`:kette(t.k)}<button id="vs">Versetzen</button>`);zeitT=5;$('vs').onclick=()=>{ton('setz',.6);lege(t.k,t)}}else{wahl=null;tafel('')}}
// ---------- Hilfe bei Mangel: die Kette zurückgehen bis dorthin, wo es wirklich klemmt ----------
function wurzel(w){const k=K.MACHT[w],B=K.BAU[k];if(!B.nimmt)return w;const m=s.inseln[0].b.filter(b=>b.k===k);if(!m.length||!m.some(b=>b.fehlt))return w;return wurzel(B.nimmt)}
function hilf(w){w=wurzel(w);const k=K.MACHT[w],i=K.INSELN.findIndex(q=>q.bau.includes(k));if(i&&!s.inseln[i].da){geh('karte');return}if(!i&&!K.frei(s,k)){arm([0,0]);return}if(blick!==i)geh(i);baue(k)}
function geh(v){if(v===blick)return;fertigBau();wahl=null;blick=v;W.zeigePlaetze(0,null);leisteAlt=warenAlt='';ton('see',.45,1.2);blasenWeg();leiste();waren();W.passe(v);ruhe=0;seeKnopf()}
const seeKnopf=()=>{$('see').hidden=!K.see(s)||blick==='karte'||!$('tafel').hidden};
$('see').onclick=()=>geh('karte');
// ---------- Blasen ----------
const bl=new Map();function blasenWeg(){bl.forEach(e=>e.remove());bl.clear()}
function blase(id,typ,html,p,klick,da){let e=bl.get(id);if(!e){e=document.createElement('button');$('blasen').append(e);bl.set(id,e);e.typ=''}if(e.typ!==typ+html){e.typ=typ+html;e.className='bl '+typ;e.innerHTML='<i>'+html+'</i>'}e.onclick=klick;e.style.transform=`translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`;da.add(id)}
function blasen(){const da=new Set();if(ph==='spiel'&&!bau){if(blick==='karte')for(const i of[0,1,2]){const q=s.inseln[i],p=W.mitte(i,q.da),w=K.INSELN[i].ware;if(!i)continue;if(q.da)blase('k'+i,'weit klein',bild(w)+q.vorrat[w],p,()=>geh(i),da);else if(s.reise.includes(i))blase('k'+i,'weit',bild('schiff'),p,()=>{},da);else blase('k'+i,'weit '+(K.hat(s,K.REISE)?'geht':''),bild(w)+`<div class="pr">${kosten(K.REISE)}</div>`,p,()=>{if(K.reise(s,i)){ton('see',.9);store()}else arm(K.REISE)},da)}
  else for(const b of s.inseln[blick].b){if(b.ph==='bau')continue;const p=W.kopf(b);if(!p)continue;if(K.bereit(b)){const c=K.STUFE[b.st].auf,g=K.hat(s,c);blase(b.id,'auf'+(g?'':' arm'),HOCH,p,()=>steig(b,p),da)}else if(b.fehlt&&b.fehlt.length)blase(b.id,'',bild(b.fehlt[0]),p,()=>hilf(b.fehlt[0]),da)}}
 bl.forEach((e,id)=>{if(!da.has(id)){e.remove();bl.delete(id)}});for(const e of guE){const p=W.pr(W.wx(blick,e.p.x+.5),2.5,W.wz(blick,e.p.y+.5));e.style.transform=`translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px) translate(-50%,-50%)`}}
function steig(b,p){const c=K.STUFE[b.st].auf;if(!K.steige(s,b)){arm(c);tafel(`<img src="${Zb['b_haus'+(b.st+1)]}" width="50" height="50" alt=""><div class="kette">${bild('holz')}${c[0]}&ensp;${bild('gold')}${c[1]}</div>`);$('tafel').style.paddingRight='18px';zeitT=2.6;return}tafel('');W.stand();const o=W.haus.get(b.id);W.konfetti(o.g.position.x,o.y0+8,o.g.position.z);W.wolkeAuf(o.g.position.x,o.y0+1,o.g.position.z+2,14,1.2);ton('auf',.6,1+b.st*.05);flieg('leute',p[0],p[1],'hl','+'+(K.STUFE[b.st].kopf-K.STUFE[b.st-1].kopf));kopf();store()}
// Ein Zeichen fliegt in die Kopfleiste
function flieg(w,x,y,ziel,t){const e=document.createElement('div');e.style.cssText='position:absolute;left:0;top:0;z-index:9;pointer-events:none;display:flex;align-items:center;font:800 26px Spielschrift,serif;color:#fff4de;text-shadow:0 0 4px #3a2110,0 2px 2px #3a2110';e.innerHTML=bild(w)+t;e.firstChild.style.width=e.firstChild.style.height='42px';document.body.append(e);const r=$(ziel).getBoundingClientRect();e.animate([{transform:`translate(${x-30}px,${y-30}px) scale(.5)`},{transform:`translate(${x-34}px,${y-74}px) scale(1.1)`,offset:.3},{transform:`translate(${x-34}px,${y-80}px)`,offset:.6},{transform:`translate(${r.left}px,${r.top}px) scale(.6)`,opacity:.7}],{duration:1150,easing:'ease-in-out'}).onfinish=()=>e.remove()}
// ---------- Wink: nach kurzer Ruhe hüpft das, was jetzt am meisten hilft ----------
function rat(){if(blick==='karte')return null;if(blick)return K.INSELN[blick].bau[0];const n=k=>s.inseln[0].b.filter(b=>b.k===k).length,H=s.inseln[0].b,kann=k=>K.frei(s,k)&&K.hat(s,K.BAU[k].kost);if(!n('holz'))return'holz';if(n('haus')<2)return'haus';if(!n('fischer'))return'fischer';const f=H.flatMap(b=>b.fehlt||[]);for(const w of f){const r=wurzel(w),k=K.MACHT[r];if(K.INSELN[0].bau.includes(k)){if(kann(k))return k}else return'see'}
 if(K.see(s)&&s.inseln.some((q,i)=>i&&!q.da&&!s.reise.includes(i))&&K.hat(s,K.REISE))return'see';if(s.inseln.some((q,i)=>i&&q.da&&!q.b.length))return'see';if(kann('korn')&&!n('korn'))return'korn';if(kann('baecker')&&!n('baecker'))return'baecker';if(n('holz')<2&&kann('holz'))return'holz';if(s.holz<6&&n('holz')<4&&kann('holz'))return'holz';return kann('haus')&&n('haus')<8?'haus':null}
function wink(){const r=rat();document.querySelectorAll('.wink').forEach(e=>e.classList.remove('wink'));const e=r==='see'?$('see'):r&&document.querySelector(`#leiste [data-k="${r}"]`);if(e&&!e.hidden){void e.offsetWidth;e.classList.add('wink')}}
// ---------- Ereignisse aus dem Kern ----------
let zeitT=0,festT=0;function melde(l){for(const e of l){const hier=e.i===blick;if(e.e==='steht'){W.stand();const o=W.haus.get(e.b.id);o.wipp=1;if(hier){ton('pop',.8);W.wolkeAuf(o.g.position.x,o.y0+1,o.g.position.z+3,12,1.1)}store()}
  else if(e.e==='gold'){if(hier){W.muenze(0);ton('muenze',.2,.95+Math.random()*.25)}}else if(e.e==='bereit'){if(hier)ton('pop',.6,1.3)}else if(e.e==='leinen'){ton('see',.8)}
  else if(e.e==='land'){ton('fest',.6);const c=W.kontore[e.i].position;W.konfetti(c.x,10,c.z,40);store();if(blick==='karte')setTimeout(()=>{if(blick==='karte')geh(e.i)},1700);leisteAlt=''}
  else if(e.e==='loeschen'){if(!blick)ton('lager',.5)}else if(e.e==='fest'){festT=4.5;ton('fest',1);if(blick)geh(0);store()}}}
function feier(){const m=Math.max(1,Math.round(s.t/60)),e=$('fest');e.innerHTML=`<div><h2>Eine Stadt!</h2><img src="${Zb.b_haus4}" alt=""><p>${K.leute(s)} Leute leben auf deiner Insel, nach rund ${m} Minuten.</p><button class="haupt" id="weiter">Weiterspielen</button><button class="neben" id="nochmal">Neu anfangen</button></div>`;e.hidden=false;$('weiter').onclick=()=>{e.hidden=true};$('nochmal').onclick=()=>{e.hidden=true;anfang()}}
function anfang(){s=K.neu();blick=0;fertigBau();blasenWeg();W.setze(s);W.passe(0);leisteAlt=warenAlt='';gesehen={haus:1,holz:1,fischer:1};$('see').hidden=true;sehAn=false;store();ruhe=5}
// ---------- Eingabe ----------
$('cv').addEventListener('pointerdown',e=>{e.preventDefault();if(ph!=='spiel')return;ruhe=0;if(blick==='karte'){const i=W.inselAn(e.clientX,e.clientY);if(i>=0&&s.inseln[i].da)geh(i);return}tippFeld(e.clientX,e.clientY)});
document.addEventListener('pointerdown',()=>{ruhe=0},true);document.addEventListener('contextmenu',e=>e.preventDefault());
function zurueck(){if(ph==='spiel'&&bau){fertigBau();return}if(ph==='spiel'&&blick){geh(blick==='karte'?0:'karte');return}store();if(ph==='spiel'){ph='start';document.body.classList.add('vor');$('start').hidden=false;$('los').textContent='Weiterspielen';$('neu').hidden=false;blasenWeg();return}if(parent!==window)parent.postMessage('spielkiste:home','*');else location.href='../index.html'}
$('back').onclick=zurueck;addEventListener('keydown',e=>{if(e.key==='Escape')zurueck()});if(window.Zurueck)Zurueck.an({tiefe:()=>ph==='spiel'?blick?3:2:1,schritt:zurueck});Sound.button($('snd'));addEventListener('pagehide',store);
const los=()=>{ph='spiel';$('start').hidden=true;document.body.classList.remove('vor');gesehen=Object.fromEntries(K.INSELN[0].bau.filter(k=>K.frei(s,k)).map(k=>[k,1]));leiste();ruhe=4.5};$('los').onclick=()=>{ton('setz',.6);los()};$('neu').onclick=()=>{anfang();los()};
if(s.inseln[0].b.length){$('los').textContent='Weiterspielen';$('neu').hidden=false}
// ---------- Takt ----------
function masse(){W.rand({o:128,u:innerHeight<620?112:126,uk:126});W.masse()}addEventListener('resize',masse);masse();W.passe(0,true);
let alt=0,rest=0,sp=0,sehAn=false;function bildlauf(t){requestAnimationFrame(bildlauf);const dt=Math.min(.1,(t-alt)/1000||0);alt=t;if(document.hidden)return;const fest=!$('fest').hidden;
 if(ph==='spiel'&&!fest){rest+=dt*(TEST&&window.__tempo||1);const ev=[];while(rest>=.05){rest-=.05;K.schritt(s,.05,ev)}if(ev.length)melde(ev);ruhe+=dt;if(ruhe>5.5&&!bau){wink();ruhe=0}sp+=dt;if(sp>6){sp=0;store()}
  if(zeitT>0&&(zeitT-=dt)<=0&&!bau){tafel('');wahl=null}if(festT>0){const a=festT;festT-=dt;if((a*3|0)!==(festT*3|0)){const h=[...W.haus.values()].filter(o=>!o.i),o=h[Math.random()*h.length|0];if(o)W.konfetti(o.g.position.x,o.y0+10,o.g.position.z,22)}if(festT<=0)feier()}
  if(K.see(s)&&!sehAn){sehAn=true;seeKnopf();if(!s.inseln[1].da&&!s.inseln[2].da)$('see').classList.add('wink')}kopf();leiste();waren()}
 W.bild(dt);blasen()}
requestAnimationFrame(bildlauf);requestAnimationFrame(()=>requestAnimationFrame(()=>{$('lade').style.opacity=0;setTimeout(()=>$('lade').remove(),420)}));
if(TEST)window.__ik={get s(){return s},K,W,geh,baue,los,hilf,get blick(){return blick},get bau(){return bau},stand:n=>{s=n;W.setze(s);leisteAlt=warenAlt='';sehAn=false}};
})();
