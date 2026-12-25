// Inselkontor, Bedienung: Das Pult sagt in einem Satz, was dran ist, zeigt die Kette dafür und wie viele Häuser versorgt sind. Getippt wird beim Loslassen, wer den Finger bewegt, schiebt nur die Karte.
(function(){
'use strict';
const K=Kern,W=Welt,$=i=>document.getElementById(i),SP='spielkiste.inselkontor',PFEIL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M13 6l6 6-6 6"/></svg>',HOCH='<svg viewBox="0 0 24 24" fill="none" stroke="#5a2f0c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V5M5 11.500l7-7 7 7"/></svg>',KREUZ='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const TEST=location.hash.includes('test');
let s=null;try{s=JSON.parse(localStorage.getItem(SP))}catch(e){}if(!s||s.v!==2||TEST)s=K.neu();
const store=()=>{if(!TEST)try{localStorage.setItem(SP,JSON.stringify(s))}catch(e){}};
// ---------- Klang ----------
const DAT={hammer:'igel/holz-1',hammer2:'igel/holz-2',hammer3:'igel/holz-3',pop:'park/pop',muenze:'hafen/ding',plumps:'igel/plumps-1',auf:'park/win',see:'hafen/launch',nein:'schach/nein',setz:'schach/setz1',lager:'wortgarten/pop',fest:'hafen/win'},puffer={},roh={};for(const k in DAT)fetch('../sfx/'+DAT[k]+'.mp3').then(r=>r.ok?r.arrayBuffer():null).then(a=>{if(a)roh[k]=a}).catch(()=>{});
const letzt={};function ton(n,v=1,r=1){const k=window.Sound&&Sound.knoten&&Sound.knoten();if(!k)return;if(roh[n]){const a=roh[n];roh[n]=null;k.ctx.decodeAudioData(a,b=>{puffer[n]=b;ton(n,v,r)},()=>{});return}const b=puffer[n],t=k.ctx.currentTime;if(!b||t-(letzt[n]||-1)<.06)return;letzt[n]=t;const q=k.ctx.createBufferSource(),g=k.ctx.createGain();q.buffer=b;q.playbackRate.value=r*(.94+Math.random()*.12);g.gain.value=v*.6;q.connect(g).connect(k.master);q.start()}
// ---------- Zustand der Ansicht ----------
let ph='start',blick=0,bau=null,info=null,thema='holz',fest=0,ruf=null,fahrt=0,heim=0,alt0='',alt1='',alt2='',alt3='',festT=0;
const Zb=W.start($('cv'),s),bild=n=>`<img src="${Zb[n]}" alt="">`,HAKEN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l5 5L19 7"/></svg>';
const kosten=k=>`<span class="${s.holz<k[0]?'fehlt':''}">${bild('holz')}${k[0]}</span><span class="${s.gold<k[1]?'fehlt':''}">${bild('gold')}${k[1]}</span>`;
const WN={haus:'Haus',holz:'Holz',fisch:'Fisch',brot:'Brot',stoff:'Stoff',wein:'Wein',korn:'Korn',wolle:'Wolle'},HN=['','Hütten','Fachwerkhäuser','Kaufleute','Paläste'];
const preis=g=>g.k==='schiff'?K.SCHIFF:g.reise?K.REISE:K.BAU[g.k].kost;
const sag=(t,z=2.6)=>{ruf={t,z}};
// Zu wenig Holz oder Münzen: sagen, was fehlt, und genau das wackeln lassen
function arm(k){const h=k[0]-s.holz,g=k[1]-s.gold;ton('nein',.6);sag('Dir fehlen noch '+[h>0?h+' Holz':'',g>0?g+(g>1?' Münzen':' Münze'):''].filter(Boolean).join(' und ')+'.');[['hh',h>0],['hg',g>0]].forEach(([i,x])=>{if(x){const e=$(i);e.classList.remove('weh');void e.offsetWidth;e.classList.add('weh');setTimeout(()=>e.classList.remove('weh'),900)}})}
$('hab').innerHTML=['hh:holz','hg:gold','hl:leute'].map(q=>{const[a,b]=q.split(':');return`<span id="${a}">${bild(b)}<b></b></span>`}).join('');
const ORT=[8,36,65,94],AB=[0,8,27,75];$('ziel').innerHTML='<u><i></i></u>'+ORT.map((x,i)=>`<img src="${Zb['b_haus'+(i+1)]}" alt="" style="left:${x}%">`).join('');
const zz={hh:-1,hg:-1,hl:-1};function kopf(){const L=K.leute(s);for(const[i,v]of[['hh',s.holz],['hg',s.gold],['hl',L]])if(zz[i]!==v){const e=$(i);e.lastChild.textContent=v;if(v>zz[i]&&zz[i]>=0){e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')}zz[i]=v}
 const h=K.hoechste(s),q=[...$('ziel').children],n=h+'_'+L;if(n===alt0)return;alt0=n;q[0].firstChild.style.width=Math.min(100,L)+'%';for(let i=1;i<5;i++)q[i].classList.toggle('da',h>=i)}
// ---------- Das Pult ----------
const reif=()=>K.alle(s,'haus').find(b=>K.bereit(b)&&K.hat(s,K.STUFE[b.st].auf));
function satz(){if(ruf)return ruf.t;if(fahrt>0)return'Dein Schiff sticht in See.';if(bau)return!bau.p?grund(bau.k,bau.voll):!zug?'Zieh das Gebäude, wohin du magst.':!bau.p.g?'Loslassen zum Bauen.':['','Hier bringt es wenig.','Ein guter Platz.','Ein sehr guter Platz!'][bau.p.g];if(info)return infoSatz(info);
 if(reif())return'Tippe auf den goldenen Pfeil!';const n=K.alle(s,thema).length,H=K.alle(s,'haus').length;if(thema==='holz')return n?'Holz brauchst du für alles.':'Zieh den Holzfäller zum Wald.';if(thema==='haus')return H<2?'Zieh Häuser auf die Insel.':'Jedes Haus bringt Leute und Münzen.';
 const d=K.bedarf(s,thema),r=Math.min(d,K.reicht(s,thema)),g=K.engpass(s,thema),w=WN[thema];if(!d)return'Noch braucht niemand '+w+'.';if(!g)return d===1?`Genug ${w} für dein Haus.`:`Genug ${w} für alle ${d} Häuser.`;if(g.reise)return g.reise===2?`Das Schiff sucht die ${K.INSELN[g.i].n}.`:`${WN[K.INSELN[g.i].ware]==='Wein'?'Trauben gibt':'Wolle gibt'} es nur in Übersee.`;if(g.k==='schiff')return'Ein Schiff allein schafft das nicht.';if(!r&&!g.n)return thema==='fisch'?'Deine Leute wollen Fisch.':`${HN[thema==='brot'?2:3]} wollen auch ${w}.`;return`${w} reicht erst für ${r} von ${d} Häusern.`}
function infoSatz(b){const B=K.BAU[b.k];if(b.k==='haus')return b.fehlt&&b.fehlt.length?'Hier fehlt '+b.fehlt.map(w=>WN[w]).join(' und ')+'.':b.st<4?'Hier sind alle zufrieden.':'Der schönste Palast der Insel.';if(b.ph==='warte')return`${B.n}: wartet auf ${WN[B.nimmt]}.`;return`${B.n}: bringt ${b.k==='wein'?'Trauben':WN[B.gibt]} ins Kontor.`}
function pult(){const t=satz();if(t!==alt1){alt1=t;$('satz').textContent=t}
 let h;const e=$('kette');if(bau)h='B'+bau.k;else if(info)h='I'+info.id;else if(fahrt>0)h='F';else{const g=K.engpass(s,thema),l=K.kette(s,thema),d=K.bedarf(s,thema),r=K.reicht(s,thema);h=JSON.stringify([thema,l,d,g&&g.k,l.map(q=>[s.holz>=preis(q)[0],s.gold>=preis(q)[1]]),K.alle(s,'haus').map(b=>b.st)])}
 if(h!==alt2&&!zug&&!griff){alt2=h;e.className=bau||info?'frei':'';if(bau||info){const b=bau?null:info,k=bau?bau.k:info.k;e.innerHTML=`<img class="bild" src="${Zb['b_'+(k==='haus'?'haus'+(b?b.st:1):k)]}" alt="">${bau?'<button class="kn" id="hin">Bauen</button>':'<button class="kn" id="vs">Versetzen</button>'}<button class="kn leise" id="ab">${bau?'Abbrechen':'Fertig'}</button>`;$('ab').onclick=()=>{ton('setz',.4);const w=blick;fertig();if(w)geh(0)};if(bau)$('hin').onclick=baueHin;else $('vs').onclick=()=>{ton('setz',.6);lege(info.k,info)}}
  else if(fahrt>0)e.innerHTML=`<img class="bild" src="${Zb.schiff}" alt="">`;else{const l=K.kette(s,thema),g=K.engpass(s,thema),d=K.bedarf(s,thema),r=K.reicht(s,thema);
   e.innerHTML=l.map(q=>{const eng=g&&g.k===q.k,ok=q.r!=null&&d&&q.r>=d,c=preis(q);return`<button class="g ${eng?'eng':''} ${eng&&K.hat(s,c)&&q.reise!==2?'geht':''}" data-k="${q.k}" aria-label="${q.reise?'Schiff aussenden':q.k==='schiff'?'Schiff bauen':K.BAU[q.k].n+' bauen'}">${q.n?`<span class="zahl">${ok?HAKEN:q.n}</span>`:''}<img src="${q.reise||q.k==='schiff'?Zb.schiff:Zb['b_'+(q.k==='haus'?'haus1':q.k)]}" alt=""><div class="pr">${q.reise===2?'':kosten(c)}</div></button>`}).join('<div class="pf">'+PFEIL+'</div>')+(l[0].r!=null&&d?'<div class="pf">'+PFEIL+`</div><div class="fuer ${d>4?'viel':''}">`+K.alle(s,'haus').filter(b=>K.STUFE[b.st].will.includes(thema)).slice(0,6).map((b,i)=>`<img class="${i<r?'satt':''}" src="${Zb['b_haus'+b.st]}" alt="">`).join('')+'</div>':'');
   [...e.querySelectorAll('.g')].forEach((b,i)=>{b.onclick=()=>{if(performance.now()>keinKlick)druck(l[i])};b.onpointerdown=v=>{const q=l[i];if(griff||zug)return;griff={id:v.pointerId,x:v.clientX,y:v.clientY,x0:v.clientX,y0:v.clientY,ox:0,oy:v.pointerType==='mouse'?0:-46,neu:q,el:b}}})}}
 const T=K.themen(s),j=T.map(w=>w+(w==='haus'||w==='holz'?'':K.reicht(s,w)<K.bedarf(s,w)?1:0)).join()+thema+!!bau;if(j!==alt3){alt3=j;$('themen').innerHTML=T.map(w=>{const u=w!=='haus'&&w!=='holz'&&K.bedarf(s,w),kn=u&&K.reicht(s,w)<K.bedarf(s,w);return`<button data-w="${w}" class="${w===thema?'an':''} ${kn?'knapp':''}" aria-label="${WN[w]}"><img src="${Zb[w==='haus'?'b_haus1':w]}" alt="">${u?`<em>${kn?'!':HAKEN}</em>`:''}</button>`}).join('');[...$('themen').children].forEach(b=>b.onclick=()=>{ton('setz',.5);const w=blick;fertig();if(w)geh(0);thema=b.dataset.w;fest=9})}}
// Das Pult springt von selbst zu dem, was fehlt, außer jemand hat gerade selbst etwas ausgesucht
function folge(){if(fest>0||bau||info)return;const d=K.dran(s);if(d)thema=d}
function druck(g){const c=preis(g);info=null;if(g.reise===2){sag('Das Schiff ist schon unterwegs.');return}if(!K.hat(s,c)){arm(c);return}
 if(g.k==='schiff'){K.kaufeSchiff(s);ton('see',.9);sag('Ein neues Schiff!');store();return}
 if(g.reise){K.reise(s,g.i);ton('see',.9);fahrt=3.6;blasenWeg();blick='karte';W.passe('karte');store();return}
 if(blick!==g.i)geh(g.i);ton('setz',.6);lege(g.k)}
// ---------- Bauen: aus dem Pult auf die Insel ziehen ----------
// bau: was gerade gesetzt wird, p ist der Platz darunter (null = hier geht es nicht). griff: Finger liegt auf, zug: er zieht
let griff=null,zug=null,keinKlick=0;
const guter=(k,b)=>{const v=p=>p.g*100-K.laenge(K.pfad(blick,p.x,p.y))-(k!=='holz'&&K.feld(blick,p.x,p.y)==='w'?200:0)-(k==='haus'&&K.feld(blick,p.x,p.y)==='g'?6:0);return[...K.plaetze(s,blick,k,b)].sort((a,c)=>v(c)-v(a))};
function lege(k,b){info=null;const l=guter(k,b);if(!l.length){sag('Dafür ist kein Platz mehr frei.');ton('nein',.6);return false}bau={k,b,l,p:b?l.find(p=>p.x===b.x&&p.y===b.y)||l[0]:l[0],X:0,Z:0};ruf=null;return true}
const ortVon=p=>W.pr(W.wx(blick,p.x+.5),1,W.wz(blick,p.y+.5));
function naechster(x,y,weit){let p=null,d=weit;for(const q of bau.l){const m=ortVon(q),e=Math.hypot(m[0]-x,m[1]-y);if(e<d){d=e;p=q}}return p}
function fuehre(){if(!bau){W.geist(null);return}if(zug){const x=zug.x+zug.ox,y=zug.y+zug.oy,p=naechster(x,y,40);if(p&&p!==bau.p)ton('setz',.25,1.3);bau.p=p;const g=W.treffer(x,y);if(g){bau.X=g[0];bau.Z=g[1]}const f=W.feldAn(x,y,blick);bau.voll=!!f&&!!(K.hier(s,blick,f[0],f[1],bau.b)||K.besitzer(s,blick,f[0],f[1],bau.b))}
 const p=bau.p;W.geist({k:bau.k,st:bau.b?bau.b.st:1,i:blick,ok:!!p,x:p&&p.x,y:p&&p.y,X:bau.X,Z:bau.Z,f:p?K.felder(s,blick,bau.k,p.x,p.y,bau.b):null})}
function baueHin(){const k=bau.k,b=bau.b,p=bau.p;if(!p)return;if(b){if(b.x!==p.x||b.y!==p.y)K.versetze(s,blick,b,p.x,p.y)}else if(!K.setze(s,blick,k,p.x,p.y)){fertig();arm(K.BAU[k].kost);return}fertig();fest=0;if(blick)heim=2.6;W.stand();ton('hammer',.9);setTimeout(()=>ton('hammer2',.7),230);setTimeout(()=>ton('hammer3',.8),470);kopf();store()}
const grund=(k,voll)=>voll?'Hier steht schon etwas.':({holz:'Der Holzfäller braucht Wald daneben.',fischer:'Der Fischer muss an den Strand.',korn:'Der Kornhof braucht Wiese daneben.',schaf:'Der Schafhof braucht Wiese daneben.',wein:'Das Weingut braucht Wiese daneben.'}[k]||'Hier geht es nicht.');
function fertig(){bau=null;info=null;zug=null;griff=null;W.geist(null)}
addEventListener('pointermove',e=>{const g=zug||griff;if(!g||g.id!==e.pointerId)return;g.x=e.clientX;g.y=e.clientY;if(zug||Math.hypot(g.x-g.x0,g.y-g.y0)<10)return;
 if(g.neu){const q=g.neu;griff=null;keinKlick=performance.now()+1e6;if(q.reise||q.k==='schiff'){druck(q);return}if(!K.hat(s,preis(q))){arm(preis(q));return}if(blick!==q.i)geh(q.i);if(!lege(q.k))return;g.el.classList.add('zieht');ton('setz',.6)}
 griff=null;zug=g});
const los1=e=>{const g=zug||griff;if(!g||g.id!==e.pointerId)return;if(keinKlick>performance.now())keinKlick=performance.now()+350;griff=null;if(!zug)return;
 // Auch bei einem schnellen Wisch zählt der Ort beim Loslassen, nicht das letzte gezeichnete Bild
 if(e.type==='pointerup'){g.x=e.clientX;g.y=e.clientY;fuehre()}zug=null;alt2='';
 if(e.type==='pointerup'&&bau&&bau.p&&(!g.neu||e.clientY<$('pult').getBoundingClientRect().top)){baueHin();return}
 // Daneben losgelassen: Neues geht zurück ins Pult, Vorhandenes bleibt stehen, wo es stand
 const k=bau&&bau.k,voll=bau&&bau.voll,runter=e.clientY>=$('pult').getBoundingClientRect().top,w=blick;fertig();if(w&&g.neu)geh(0);if(k&&!runter&&e.type==='pointerup'){ton('nein',.6);sag(grund(k,voll))}};
addEventListener('pointerup',los1);addEventListener('pointercancel',los1);
addEventListener('pointerup',()=>{if(keinKlick>performance.now()+1e4)keinKlick=performance.now()+350});
function geh(v){if(v===blick)return;fertig();blick=v;heim=0;ton('see',.35,1.2);blasenWeg();W.passe(v)}
function tipp(x,y){if(blick==='karte')return;
 // Blasen liegen für den Finger auf der Karte, damit man auch über ihnen schieben und zoomen kann
 if(!bau){let n=null,w=1e9;for(const e of bl.values()){const r=e.getBoundingClientRect(),d=Math.hypot(r.x+r.width/2-x,r.y+r.height/2-y);if(d<38&&d<w){w=d;n=e}}if(n){n.onclick();return}}
 if(bau){const m=bau.p&&ortVon(bau.p);if(m&&Math.hypot(m[0]-x,m[1]-10-y)<44){baueHin();return}const p=naechster(x,y,50);if(p){bau.p=p;ton('setz',.4)}else{ton('nein',.5);sag(grund(bau.k))}return}
 if(W.gut){const g=W.pr(...W.gut);if(Math.hypot(g[0]-x,g[1]-y)<56){const G=W.gut,r=K.fische(s);if(r){ton('plumps',.8);W.konfetti(G[0],1,G[2],8);flieg(r.art,g[0],g[1],r.art==='holz'?'hh':'hg','+'+r.n);return}}}
 let t=null,d=46;for(const o of W.haus.values()){if(o.i!==blick||o.b.ph==='bau')continue;const m=W.pr(o.g.position.x,o.y0+3.5,o.g.position.z),e=Math.hypot(m[0]-x,m[1]-y);if(e<d){d=e;t=o.b}}
 if(t){if(K.bereit(t)){steig(t,W.kopf(t));return}ruf=null;info=t;t.flott=8;W.wipp(t);ton('lager',.7)}else info=null}
// ---------- Blasen: goldener Pfeil = Haus kann wachsen, Ware = die fehlt hier ----------
const bl=new Map();function blasenWeg(){bl.forEach(e=>e.remove());bl.clear()}
function blase(id,typ,html,p,klick,da){let e=bl.get(id);if(!e){e=document.createElement('button');$('blasen').append(e);bl.set(id,e);e.typ=''}if(e.typ!==typ+html){e.typ=typ+html;e.className='bl '+typ;e.innerHTML='<i>'+html+'</i>'}e.onclick=klick;e.style.transform=`translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`;da.add(id)}
function blasen(){const da=new Set();if(ph==='spiel'&&!bau&&blick!=='karte')for(const b of s.inseln[blick].b){if(b.ph==='bau')continue;const p=W.kopf(b);if(!p)continue;if(K.bereit(b)){const g=K.hat(s,K.STUFE[b.st].auf);blase(b.id,'auf'+(g?'':' arm'),HOCH,p,()=>steig(b,p),da)}else if(b.fehlt&&b.fehlt.length){const w=b.k==='haus'?b.fehlt.find(q=>K.reicht(s,q)<K.bedarf(s,q)):b.fehlt[0];if(!w)continue;blase(b.id,'',bild(w),p,()=>{ton('setz',.5);fertig();thema=b.k==='haus'?w:K.BAU[b.k].gibt;fest=9},da)}}
 bl.forEach((e,id)=>{if(!da.has(id)){e.remove();bl.delete(id)}})}
function steig(b,p){const c=K.STUFE[b.st].auf;if(!K.steige(s,b)){arm(c);return}const neu=K.alle(s,'haus').filter(q=>q.st===b.st).length===1;W.stand();const o=W.haus.get(b.id);W.konfetti(o.g.position.x,o.y0+8,o.g.position.z);W.wolkeAuf(o.g.position.x,o.y0+1,o.g.position.z+2,14,1.2);ton('auf',.6,1+b.st*.05);flieg('leute',p[0],p[1],'hl','+'+(K.STUFE[b.st].kopf-K.STUFE[b.st-1].kopf));fest=0;if(neu){sag(['','','Dein erstes Fachwerkhaus!','Dein erstes Kaufmannshaus!','Dein erster Palast!'][b.st],2.2);const e=$('ziel').children[b.st];e.classList.remove('jetzt');void e.offsetWidth;e.classList.add('jetzt')}kopf();store()}
// Ein Zeichen fliegt in die Kopfleiste
function flieg(w,x,y,ziel,t){const e=document.createElement('div');e.style.cssText='position:absolute;left:0;top:0;z-index:9;pointer-events:none;display:flex;align-items:center;font:800 26px Spielschrift,serif;color:#fff4de;text-shadow:0 0 4px #3a2110,0 2px 2px #3a2110';e.innerHTML=bild(w)+t;e.firstChild.style.width=e.firstChild.style.height='42px';document.body.append(e);const r=$(ziel).getBoundingClientRect();e.animate([{transform:`translate(${x-30}px,${y-30}px) scale(.5)`},{transform:`translate(${x-34}px,${y-74}px) scale(1.1)`,offset:.3},{transform:`translate(${x-34}px,${y-80}px)`,offset:.6},{transform:`translate(${r.left}px,${r.top}px) scale(.6)`,opacity:.7}],{duration:1150,easing:'ease-in-out'}).onfinish=()=>e.remove()}
// ---------- Ereignisse aus dem Kern ----------
function melde(l){for(const e of l){const hier=e.i===blick;if(e.e==='steht'){W.stand();const o=W.haus.get(e.b.id);o.wipp=1;if(hier){ton('pop',.8);W.wolkeAuf(o.g.position.x,o.y0+1,o.g.position.z+3,12,1.1)}store()}
  else if(e.e==='gold'){if(hier){W.muenze(0);ton('muenze',.2,.95+Math.random()*.25)}}else if(e.e==='bereit'){if(hier)ton('pop',.6,1.3)}else if(e.e==='leinen')ton('see',.8);
  else if(e.e==='land'){ton('fest',.6);sag(K.INSELN[e.i].n+' entdeckt!',3);thema=e.i===1?'stoff':'wein';fest=8;store()}
  else if(e.e==='loeschen'){if(!blick)ton('lager',.5)}else if(e.e==='fest'){festT=4.5;ton('fest',1);if(blick)geh(0);store()}}}
function feier(){const m=Math.max(1,Math.round(s.t/60)),e=$('fest');fertig();e.innerHTML=`<div><h2>Eine Stadt!</h2><img src="${Zb.b_haus4}" alt=""><p>${K.leute(s)} Leute leben auf deiner Insel, nach rund ${m} Minuten.</p><button class="haupt" id="weiter">Weiterspielen</button><button class="neben" id="nochmal">Neu anfangen</button></div>`;e.hidden=false;$('weiter').onclick=()=>{e.hidden=true};$('nochmal').onclick=()=>{e.hidden=true;anfang()}}
function anfang(){s=K.neu();fertig();blick=0;fahrt=heim=fest=festT=0;ruf=null;thema='holz';blasenWeg();W.setze(s);W.passe(0);store()}
// ---------- Finger: antippen, schieben, mit zweien zoomen ----------
const fi=new Map();let bewegt=false,weite=0;const cv=$('cv');
cv.addEventListener('pointerdown',e=>{e.preventDefault();if(ph!=='spiel')return;if(!fi.size&&bau&&bau.p){const m=ortVon(bau.p);if(Math.hypot(m[0]-e.clientX,m[1]-10-e.clientY)<48)griff={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,ox:m[0]-e.clientX,oy:m[1]-e.clientY}}try{cv.setPointerCapture(e.pointerId)}catch(_){}fi.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY});if(fi.size===1)bewegt=false;else{bewegt=true;const[a,b]=[...fi.values()];weite=Math.hypot(a.x-b.x,a.y-b.y)}});
cv.addEventListener('pointermove',e=>{const f=fi.get(e.pointerId);if(!f||blick==='karte'||griff||zug)return;const dx=e.clientX-f.x,dy=e.clientY-f.y;if(!bewegt&&Math.hypot(e.clientX-f.x0,e.clientY-f.y0)<12)return;bewegt=true;f.x=e.clientX;f.y=e.clientY;if(fi.size===1)W.schiebe(dx,dy);else{const[a,b]=[...fi.values()],w=Math.hypot(a.x-b.x,a.y-b.y);if(weite>0)W.lupe(w/weite);weite=w;W.schiebe(dx/2,dy/2)}});
const weg=e=>{const f=fi.get(e.pointerId);fi.delete(e.pointerId);if(f&&!bewegt&&!zug&&!fi.size&&e.type==='pointerup')tipp(e.clientX,e.clientY)};cv.addEventListener('pointerup',weg);cv.addEventListener('pointercancel',weg);cv.addEventListener('wheel',e=>{if(ph==='spiel'&&blick!=='karte')W.lupe(e.deltaY<0?1.1:.9)},{passive:true});
document.addEventListener('contextmenu',e=>e.preventDefault());
function zurueck(){if(ph==='spiel'&&(bau||info||blick)&&blick!=='karte'){fertig();if(blick)geh(0);return}store();if(ph==='spiel'){ph='start';if(blick){blick=0;fahrt=0;W.passe(0)}document.body.classList.add('vor');$('start').hidden=false;$('los').textContent='Weiterspielen';$('neu').hidden=false;blasenWeg();return}if(parent!==window)parent.postMessage('spielkiste:home','*');else location.href='../index.html'}
$('back').onclick=zurueck;addEventListener('keydown',e=>{if(e.key==='Escape')zurueck()});if(window.Zurueck)Zurueck.an({tiefe:()=>ph==='spiel'?2:1,schritt:zurueck});Sound.button($('snd'));addEventListener('pagehide',store);
const los=()=>{ph='spiel';$('start').hidden=true;document.body.classList.remove('vor');folge();kopf();pult()};$('los').onclick=()=>{ton('setz',.6);los()};$('neu').onclick=()=>{anfang();los()};
if(s.inseln[0].b.length){$('los').textContent='Weiterspielen';$('neu').hidden=false}
// ---------- Takt ----------
function masse(){const n=innerHeight<=600;W.rand({o:118,u:n?150:$('pult').offsetHeight+10,uk:n?150:190});W.masse()}addEventListener('resize',masse);masse();W.passe(0,true);
let alt=0,rest=0,sp=0;function bildlauf(t){requestAnimationFrame(bildlauf);const dt=Math.min(.1,(t-alt)/1000||0);alt=t;if(document.hidden)return;
 if(ph==='spiel'&&$('fest').hidden){rest+=dt*(TEST&&window.__tempo||1);const ev=[];while(rest>=.05){rest-=.05;K.schritt(s,.05,ev)}if(ev.length)melde(ev);sp+=dt;if(sp>6){sp=0;store()}
  if(fest>0)fest-=dt;if(ruf&&(ruf.z-=dt)<=0)ruf=null;if(fahrt>0&&(fahrt-=dt)<=0)geh(0);if(heim>0&&!bau&&!griff&&(heim-=dt)<=0)geh(0);
  if(festT>0){const a=festT;festT-=dt;if((a*3|0)!==(festT*3|0)){const h=[...W.haus.values()].filter(o=>!o.i),o=h[Math.random()*h.length|0];if(o)W.konfetti(o.g.position.x,o.y0+10,o.g.position.z,22)}if(festT<=0)feier()}
  folge();kopf();pult()}
 fuehre();W.bild(dt);blasen()}
requestAnimationFrame(bildlauf);requestAnimationFrame(()=>requestAnimationFrame(()=>{masse();$('lade').style.opacity=0;setTimeout(()=>$('lade').remove(),420)}));
if(TEST)window.__ik={get s(){return s},K,W,los,get blick(){return blick},get bau(){return bau},stand:n=>{s=n;W.setze(s)}};
})();
