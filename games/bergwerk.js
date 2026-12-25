// Goblin-Bergwerk: Ablauf und Bedienung. Der Finger malt, der Trupp gräbt zur Ader, dort läuft der Betrieb von allein weiter.
// Zu tun gibt es immer etwas: Goblins einstellen, Adern anfeuern (antippen), Funde aufsammeln, neue Adern anschließen.
(function(){
'use strict';
const $=q=>document.getElementById(q),K=BergKern,{W,H}=K,R=Math.random,kl=(x,a,b)=>x<a?a:x>b?b:x,SP='spielkiste.bergwerk',cv=$('cv');
let S=K.neu();try{const a=JSON.parse(localStorage.getItem(SP));if(a&&a.v===3&&a.f&&a.f.length===W*H)S=a;else if(a&&a.v===2&&a.minen&&a.minen.length)S=K.umzug(a)}catch(e){}S.vor=S.vor||{};
const store=()=>{S.da=Date.now();try{localStorage.setItem(SP,JSON.stringify(S))}catch(e){}};
const w=BergWelt(cv);S.f.forEach((o,i)=>{w.sicht[i]=o});w.alle();w.sofortLicht();
const stufe={schmiede:()=>S.hacke+1,taverne:()=>Math.min(3,1+S.lore),schmelze:()=>S.schmelze};for(const k in stufe)w.haus(k,stufe[k]());

// ---------- Klang ----------
const roh={},puffer={},letzt={};for(const n of['fels','stoss','jubel','holz','tief','flip2'])fetch('../sfx/tiefe/'+n+'.mp3').then(r=>r.arrayBuffer()).then(a=>{roh[n]=a}).catch(()=>{});
const knoten=()=>window.Sound&&Sound.knoten&&Sound.knoten();
function ton(n,v=1,r=1){const k=knoten();if(!k)return;if(roh[n]){const a=roh[n];roh[n]=null;k.ctx.decodeAudioData(a,b=>{puffer[n]=b},()=>{});return}const b=puffer[n],t=k.ctx.currentTime;if(!b||t-(letzt[n]||-1)<.04)return;letzt[n]=t;const q=k.ctx.createBufferSource(),g=k.ctx.createGain();q.buffer=b;q.playbackRate.value=r*(.95+R()*.1);g.gain.value=v*.6;q.connect(g).connect(k.master);q.start()}
const spiel=(n,r,v)=>Sound.play(n,{rate:r||1,vol:v==null?1:v});
// Hacke auf Stein: kurzer Schlag aus Rauschen und einem dumpfen Ton
let rausch=null;function schlag(tief,laut,dauer){const k=knoten();if(!k)return;const c=k.ctx,t=c.currentTime;if(!rausch){rausch=c.createBuffer(1,c.sampleRate,c.sampleRate);const d=rausch.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1}
 const q=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();q.buffer=rausch;f.type='lowpass';f.frequency.setValueAtTime(tief*(9+R()*5),t);f.frequency.exponentialRampToValueAtTime(tief,t+dauer);g.gain.setValueAtTime(laut,t);g.gain.exponentialRampToValueAtTime(.001,t+dauer);q.connect(f).connect(g).connect(k.master);q.start(t,R()*.5,dauer);
 const o=c.createOscillator(),h=c.createGain();o.frequency.setValueAtTime(tief*1.5,t);o.frequency.exponentialRampToValueAtTime(tief*.4,t+dauer*.7);h.gain.setValueAtTime(laut*.9,t);h.gain.exponentialRampToValueAtTime(.001,t+dauer*.8);o.connect(h).connect(k.master);o.start(t);o.stop(t+dauer)}
// Goblinstimme: zwei bis vier quäkende Silben
let sprach=-9;function quak(hoch,n){const k=knoten();if(!k)return;const c=k.ctx;let t=c.currentTime;if(t-sprach<.5)return;sprach=t;for(let i=0;i<(n||2+(R()*3|0));i++){const o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain(),h=(hoch||210)*(.85+R()*.5),l=.06+R()*.07;o.type='sawtooth';o.frequency.setValueAtTime(h,t);o.frequency.linearRampToValueAtTime(h*(.8+R()*.6),t+l);f.type='bandpass';f.Q.value=5;f.frequency.setValueAtTime(600+R()*500,t);f.frequency.linearRampToValueAtTime(900+R()*900,t+l);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.012);g.gain.linearRampToValueAtTime(0,t+l);o.connect(f).connect(g).connect(k.master);o.start(t);o.stop(t+l+.02);t+=l+.025}}

// ---------- Anzeige ----------
const zf=new Intl.NumberFormat('de-DE'),zahl=n=>n<1e6?zf.format(Math.floor(n)):(n/1e6).toFixed(1).replace('.',',')+' Mio';
const gs=$('zahl');let gsAlt=-1;function geld(puls){const t=Math.floor(S.gold);if(t!==gsAlt){gsAlt=t;gs.textContent=zahl(t)}if(puls){const g=$('geld');g.classList.remove('pu');void g.offsetWidth;g.classList.add('pu')}}
const bilder=w.fotos();
// Fußleiste: die Goblins, das nächste Ziel in der Tiefe, das Dorf
const ZIEL=$('ziel'),DORF=$('dorf'),LEUTE=$('leute');LEUTE.querySelector('img').src=bilder.goblin;
// Gleich beim Loslassen handeln: Ein Klick geht verloren, wenn sich unter dem Finger etwas ändert. Tastatur löst weiter über Klick aus
const tipp=(e,f)=>{let an=0;e.addEventListener('pointerdown',q=>{an=1;try{e.releasePointerCapture(q.pointerId)}catch(_){}});e.addEventListener('pointerup',()=>{if(an){an=0;f()}});e.addEventListener('click',q=>{if(q.detail===0)f()})};
const setz=(e,t)=>{if(e.dataset.t!==t){e.dataset.t=t;e.textContent=t}};
function knoepfe(){const p=K.preis(S,'hacke'),da=p!=null&&S.gold>=p,q=ZIEL.children;ZIEL.hidden=p==null&&!!S.ende;ZIEL.classList.toggle('da',da);q[0].style.width=p==null?'0':Math.min(100,S.gold/p*100)+'%';const im=p==null?bilder.hacke2:bilder['hacke'+(S.hacke+1)];if(q[1].dataset.s!==im){q[1].dataset.s=im;q[1].src=im}
 setz(q[2].firstChild,p==null?'Zum Drachen':'Tiefer graben');setz(q[2].lastChild,p==null?'Ganz unten':zahl(p)+' Gold');setz($('kopfzahl'),''+K.leute(S).alle);
 const n=['lore','schmelze'].filter(k=>{const p=K.preis(S,k);return p!=null&&S.gold>=p}).length;DORF.classList.toggle('neu',n>0&&blattArt!=='dorf');if(blattArt)blattNeu()}
function text(t,x,y,kl_){const e=document.createElement('div'),p=w.schirm(x,y,.5);e.className='ft '+(kl_||'');e.textContent=t;e.style.setProperty('--y',kl(p[1],96,innerHeight-110)+'px');document.body.appendChild(e);const br=e.offsetWidth/2+12;e.style.setProperty('--x',kl(p[0],br,innerWidth-br)+'px');setTimeout(()=>e.remove(),1750)}

// ---------- Trupp ----------
// pfad: Felder hintereinander, s: Stelle des Vordersten darauf. Alle anderen laufen in seiner Spur
let pfad=[4,4+W],s=1,reihe=[],akt=null,phase='',k=0,hz=0,warte=0,russ=0,jubel=0,graebt=false,schlagT=0,vor=true,zeit=0,film=null,fertigN=0;
{const N=[...K.verbunden(S)].sort((a,b)=>b-a);if(S.zuege){pfad=[N[0]];s=0}}
const jitter=[...Array(20)].map((_,i)=>({x:(R()-.5)*.24,z:-.36-(i%3)*.24-R()*.08,p:R()*6,d:R()<.5?-1:1}));
const ort=q=>{q=kl(q,0,pfad.length-1);const i=Math.floor(q),a=pfad[i],b=pfad[Math.min(pfad.length-1,i+1)],t=q-i;return[w.X(a)+(w.X(b)-w.X(a))*t,w.Y(a)+(w.Y(b)-w.Y(a))*t,w.X(b)-w.X(a),b!==a?Math.abs(w.Y(b)-w.Y(a)):0]};
const tempo=()=>[.27,.20,.10][S.hacke];
function sagSchicht(i){return K.schicht(i/W|0)}
function oeffne(i,leise){if(w.sicht[i]>=1)return;w.setze(i,1);if(!leise)w.hacken(w.X(i),w.Y(i),sagSchicht(i),S.hacke>1?7:10)}
function ereignis(e){const x=w.X(e.i),y=w.Y(e.i);
 if(e.ader){zu.delete(e.i);const m=S.minen.find(m=>m.i===e.i),n=S.minen.filter(q=>q.t===e.t&&!zu.has(q.i)).length;ton('jubel',.6);spiel('ding',.8+e.t*.12);quak(300,4);jubel=1;w.hacken(x,y,sagSchicht(e.i),14);w.ruettel(.18);if(n===3||n===5)text(`${n} × ${K.ERZ[e.t].n}: ${n===3?'doppelt':'dreifach'}!`,x,y+1.3,'mi');else text('+'+dez(K.abbau(S,m))+'/s',x,y+.8)}
 else if(e.goblin){quak(330,5);ton('jubel',.6);jubel=1.1;w.hacken(x,y,sagSchicht(e.i),16);text('+1 Goblin',x,y+.5,'we')}
 else if(e.bumm){warte=Math.max(warte,.5);setTimeout(()=>{schlag(60,1.3,.75);ton('stoss',1,.7);w.bumm(x,y,sagSchicht(e.i));for(const j of e.bumm)oeffne(j,true);russ=2.6;quak(260,4)},190)}}
let daheim=S.zuege>0,heimT=0,heimweg=0,heimV=8;if(daheim){pfad=[4];s=0}
const zu=new Set(),dez=n=>n<10?n.toFixed(1).replace('.',','):zahl(n);
function schritt(dt){graebt=false;if(film)return;if(warte>0){warte-=dt;return}
 if(!akt){if(!reihe.length){// Feierabend: kurz jubeln, dann hinauf ins Dorf, damit an der Ader Platz bleibt
  if(!daheim){if((heimT+=dt)>1.1){if(!heimweg){heimweg=1;const L=K.laufe([...w.sicht].map(x=>x>.5),pfad[Math.round(s)],4)||[4];pfad=L;s=0;heimV=Math.max(7,L.length/1.6)}s+=dt*heimV;if(s>=pfad.length-1){pfad=[4];s=0;daheim=true;heimweg=0}}}return}daheim=false;heimT=heimweg=0;akt=reihe.shift();const L=K.laufe([...w.sicht].map(x=>x>.5),pfad[Math.round(s)],akt.weg[0])||[akt.weg[0]];s=Math.round(s);pfad=pfad.slice(Math.max(0,s-14),s+1);s=pfad.length-1;pfad.push(...L.slice(1));phase='gehen';akt.v=Math.max(8,L.length/.75);k=0;quak()}
 if(phase==='gehen'){s=Math.min(pfad.length-1,s+dt*akt.v);if(s>=pfad.length-1){phase='graben';hz=0;feldFertig()}return}
 // graben
 if(s<pfad.length-1){s=Math.min(pfad.length-1,s+dt*(S.hacke>1?14:9));return}
 if(k>=akt.weg.length){auszahlen();return}
 const i=akt.weg[k];if(w.sicht[i]>=1){pfad.push(i);feldFertig();return}
 graebt=true;hz+=dt/tempo();schlagT+=dt/tempo();const teil=Math.min(2,Math.floor(hz*2));if(teil>(akt.teil||0)){akt.teil=teil;schlag([95,120,150][sagSchicht(i)]||110,.34,.11);if(R()<.4)ton('fels',.35,1.1+R()*.3);if(teil<2&&k){w.setze(i,.42);w.hacken((w.X(i)+w.X(akt.weg[k-1]))/2,(w.Y(i)+w.Y(akt.weg[k-1]))/2,sagSchicht(i),5)}}
 if(hz>=1){hz=0;akt.teil=0;oeffne(i);pfad.push(i);feldFertig()}}
function feldFertig(){for(const e of akt.R.E[k])ereignis(e);k++;akt.k=k}
function auszahlen(){const Q=akt.R;for(const i of Q.auf)oeffne(i,true);for(const i of Q.holen)zu.delete(i);akt=null;if(Q.drache)finale()}

// ---------- Malen ----------
let teuer=null,mal=null,schieb=null,folge=-2.6,frei=0,hart=0;
const zeiger=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
function zuHart(i){const t=performance.now();if(t-hart<700)return;hart=t;schlag(300,.4,.09);spiel('bump',1.3,.7);text(['Erst die Spitzhacke!','Erst der Bohrer!'][S.hacke]||'Zu hart!',0,w.Y(i)+.3,'we');wackel(ZIEL)}
// Der Finger rastet auf dem Schacht oder der nächsten Etage ein. Daneben im Fels wird nicht gegraben, sondern geschoben
function rast(f,streng){const c=kl(f.c,0,W-1),r=kl(f.r,0,H-2);if(streng&&(f.y<0||f.r>=H-1||f.x<-.6||f.x>W+.6))return null;if(r>30)return K.idx(c,r);
 const e=K.ETAGEN.reduce((a,b)=>Math.abs(f.y-b-.5)<Math.abs(f.y-a-.5)?b:a),de=Math.abs(f.y-e-.5),ds=Math.abs(f.x-K.SCHACHT-.5);if(ds<.5||ds<1.1&&de>.5||r===30)return K.idx(K.SCHACHT,r);return streng&&de>.85?null:K.idx(c,e)}
function anfang(px,py){const f=w.feld(px,py),i=f&&rast(f,true);if(i==null)return null;const N=K.verbunden(S);if(N.has(i))return[i];const L=K.hin(S,i,14);if(L){const p=K.rechne(S,L).kosten;if(p<=S.gold)return L;teuer={x:w.X(i),y:w.Y(i),p,t:performance.now()};return null}if(!K.kannst(S,i)&&[...N].some(j=>Math.abs(j%W-i%W)+Math.abs((j/W|0)-(i/W|0))<4))zuHart(i);return null}
// Ein Strich ist immer ein Stollen: vom offenen Netz auf den Bahnen bis zum Finger, höchstens so weit das Gold reicht
function ziehe(px,py){const f=w.feld(px,py);if(!f)return;const z=rast(f);if(z===mal.z)return;mal.z=z;if(!K.kannst(S,z)){if(K.schicht(z/W|0)>S.hacke)zuHart(z);return}
 const L=K.hin(S,z,40);if(!L)return;let kurz=0;while(L.length>1&&K.rechne(S,L).kosten>S.gold){L.pop();kurz=1}if(kurz&&!mal.leer)spiel('bump',.9,.5);mal.leer=kurz;mal.weg=L;rechne()}
function rechne(){const Q=K.rechne(S,mal.weg),h=Q.holen.length;if(h>(mal.h||0))spiel('ding',.9,.55);else if(mal.weg.length!==mal.n)spiel('tap',1.3+Math.min(20,mal.weg.length)*.03,.35);mal.h=h;mal.n=mal.weg.length;mal.R=Q}
function blase(){const b=$('blase');if(!mal||!mal.R||!mal.R.kosten){b.classList.remove('an');return}b.classList.add('an');const q=b.firstChild.children;q[1].textContent='−'+zahl(mal.R.kosten);b.firstChild.style.color=mal.leer?'#ff9a7a':'';
 const l=b.offsetWidth/2;b.style.transform=`translate(${kl(mal.px,l+8,innerWidth-l-8)-l}px,${Math.max(74,mal.py-120)}px)`}
let zwei=0;cv.addEventListener('pointerdown',e=>{if(vor||film)return;if(blattArt){if(blattArt==='dorf'&&e.isPrimary){const x=(zeiger(e)[0]/innerWidth-.5)*9.25;zeige(x<-1.4?'hacke':x<2.3?'lore':'schmelze')}else blattZu();return}if(!e.isPrimary){// zweiter Finger: nicht graben, sondern die Mine verschieben
 mal=null;blase();zwei=1;schieb=null;return}zwei=0;const[px,py]=zeiger(e);try{cv.setPointerCapture(e.pointerId)}catch(_){}if(sammle(px,py))return;teuer=null;const L=reihe.length<3?anfang(px,py):null;reise=null;if(L){mal={weg:L,px,py,x0:px,y0:py};rechne()}else schieb={py,y:w.blick.y,p0:py}});
cv.addEventListener('pointermove',e=>{if(!e.isPrimary)return;const[px,py]=zeiger(e);if(zwei&&!schieb){schieb={py,y:w.blick.y};reise=null}if(mal){for(const q of e.getCoalescedEvents?e.getCoalescedEvents():[e]){const[a,b]=zeiger(q);ziehe(a,b)}mal.px=px;mal.py=py;ziehe(px,py)}else if(schieb){w.blick.y=grenze(schieb.y+(py-schieb.py)/w.px);frei=1}});
function los(e){if(!e.isPrimary)return;if(teuer&&performance.now()-teuer.t<350&&schieb&&Math.abs(zeiger(e)[1]-schieb.p0)<12){text('−'+zahl(teuer.p),teuer.x,teuer.y+.4,'we');spiel('bump',1.2,.5)}teuer=null;schieb=null;if(!mal)return;const L=mal.weg;mal=null;blase();if(e.type==='pointercancel')return;if(L.length===1){const m=S.minen.find(m=>m.i===L[0]&&!zu.has(m.i));if(m){anfeuern(m);return}}const Q=K.grab(S,L);if(!Q)return;for(const e of Q.E.flat())if(e.ader)zu.add(e.i);if(Q.kosten)spiel('pop',.8,.6);geld();reihe.push({weg:L,R:Q});frei=0;$('hand').hidden=true;lehrt=false;folge=Math.min(-w.sichtH*.10,w.Y(L[L.length-1])-w.sichtH*.10);store()}
cv.addEventListener('pointerup',los);cv.addEventListener('pointercancel',los);cv.addEventListener('wheel',e=>{if(vor||film||blattArt==='dorf')return;w.blick.y=grenze(w.blick.y-e.deltaY*.012);frei=1},{passive:true});
// Ader antippen: Die Goblins dort hacken eine Weile doppelt so schnell
function anfeuern(m){if(m.froh<=0)quak(340,3);m.froh=6;m.hieb=1;schlag(130,.4,.12);w.hacken(w.X(m.i),w.Y(m.i),sagSchicht(m.i),5)}
// Funde: ab und zu glitzert Gold in einem offenen Stollen, der gerade zu sehen ist
const funde=[];let fundT=9;function sammle(px,py){let b=null,bd=34;for(const a of funde){const[x,y]=w.schirm(w.X(a.i),w.Y(a.i)-.15,0),d=Math.hypot(x-px,y-py);if(d<bd){bd=d;b=a}}if(!b)return false;funde.splice(funde.indexOf(b),1);const g=K.fund(S),x=w.X(b.i),y=w.Y(b.i);text('+'+zahl(g),x,y+.4);spiel('ding',1.1,.8);for(let j=0;j<5;j++)w.fliege('m',x+(R()-.5)*.4,y,j*.05,()=>{S.gold+=g/5;S.gesamt+=g/5;geld(1);spiel('pop',1.2+j*.06,.35)});return true}
function funden(dt){for(let j=funde.length-1;j>=0;j--)if((funde[j].t+=dt)>funde[j].l)funde.splice(j,1);if(vor||film||!S.minen.length||(fundT-=dt)>0||funde.length>1)return;fundT=6+R()*6;const L=[...w.netz].filter(i=>i>W&&(i/W|0)<31&&!S.minen.some(m=>m.i===i)&&!funde.some(a=>a.i===i)&&Math.abs(w.Y(i)-w.blick.y)<w.sichtH*.28);if(L.length)funde.push({i:L[R()*L.length|0],t:0,l:13})}
const oben=()=>w.sichtH*.12,grenze=y=>kl(y,-H+w.sichtH*.40,oben());

// ---------- Dorf, Mannschaft, Kaufen ----------
let reise=null,zielY=null,blattArt=null,halt=0;const BL=$('blatt'),BI=$('blattinhalt');
const wackel=e=>{e.classList.remove('nein');void e.offsetWidth;e.classList.add('nein')};
const muenz='<i class="mu"></i>',kaufknopf=(a,p,wort)=>`<button class="kauf${S.gold>=p?' da':''}" data-a="${a}"><small>${wort}</small><span>${muenz}${zahl(p)}</span></button>`;
const vergleich=(a,b)=>`<em>${a}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M13 6l6 6-6 6"/></svg><b>${b}</b></em>`;
// Jede Zeile sagt: wozu, wie es jetzt ist und wie es danach ist
function dorfBlatt(){const e=K.einkommen(S),z=(w,name,satz,vgl,wort)=>{const p=K.preis(S,w);return`<div class="zeile" data-z="${w}"><img alt="" src="${w==='hacke'?bilder['hacke'+Math.min(2,S.hacke+1)]:bilder[w]}"><div><h3>${name}</h3><p>${satz}</p>${p==null?'':vgl}</div>${p==null?'<i class="fertig">Fertig</i>':kaufknopf(w,p,wort)}</div>`},v=w=>vergleich('+'+dez(e)+'/s','+'+dez(K.danach(S,w))+'/s');
 return'<header><h2>Dorf</h2><button class="zu" data-a="zu">Zur Mine</button></header><div class="liste">'+
 z('hacke','Schmiede',['Grabt tiefer, bis zum Amethyst.','Grabt bis zum Rubin und zum Drachen.','Euer Bohrer schafft jeden Fels.'][S.hacke],vergleich(['Erde','Stein'][S.hacke],['Stein','Kristall'][S.hacke]),['Spitzhacke','Bohrer'][S.hacke])+
 z('lore','Lorenhalle',S.lore>2?'Schneller geht es nicht.':S.lore?'Die Träger werden schneller.':'Träger bekommen Karren und werden schneller.',v('lore'),'Stufe '+(S.lore+1))+
 z('schmelze','Schmelze',S.schmelze>2?'Mehr holt keiner heraus.':'Jedes Erz bringt mehr Gold.',v('schmelze'),'Stufe '+(S.schmelze+1))+'</div>'}
function leuteBlatt(){const L=K.leute(S);let h=`<header><h2>${L.alle} Goblins</h2><button class="zu" data-a="zu">Zur Mine</button></header><p class="sum">${L.graben} graben, ${L.hacken} hacken, ${L.tragen} tragen${L.wachen?', '+L.wachen+(L.wachen>1?' sind':' ist')+' Vorarbeiter':''}</p><div class="liste">`,zuE=0;
 K.ETAGEN.forEach((e,n)=>{const A=K.adern(S,e);if(!A.length){zuE++;return}const f=K.fehlt(S,e),p=K.vorpreis(S,e),g=A.reduce((s,m)=>s+K.abbau(S,m),0);
  h+=`<div class="zeile et" data-e="${e}"><b class="nr">${n+1}</b><div><div class="erze">${A.map(m=>`<span><img alt="${K.ERZ[m.t].n}" src="${bilder.erz[m.t]}">${m.l}</span>`).join('')}</div><p>+${dez(g)}/s</p></div>${S.vor[e]?`<i class="chef"><img alt="" src="${bilder.chef}">baut selbst aus</i>`:f?`<i class="fertig">noch ${f} ${f>1?'Adern':'Ader'}</i>`:kaufknopf('v'+e,p,'Vorarbeiter')}</div>`});
 return h+(zuE?`<p class="sum">${zuE===9?'Male einen Stollen zu einer Ader, dann arbeiten hier Goblins.':zuE>1?zuE+' Etagen warten noch.':'Eine Etage wartet noch.'}</p>`:'')+'</div>'}
let blattAlt='',aufT=0;function blattNeu(sofort){if(halt&&!sofort)return;const h=blattArt==='dorf'?dorfBlatt():leuteBlatt();if(h===blattAlt)return;const l=BI.querySelector('.liste'),y=l?l.scrollTop:0;blattAlt=h;BI.innerHTML=h;const m=BI.querySelector('.liste');if(m)m.scrollTop=y}
function blattAuf(a,z){if(vor||film)return;mal=null;schieb=null;reise=null;blattArt=a;blattAlt='';halt=0;aufT=performance.now();BL.hidden=false;document.body.classList.add('blatt');blattNeu(1);spiel('tap');if(z)zeige(z);knoepfe()}
function blattZu(){if(!blattArt)return;const d=blattArt==='dorf';blattArt=null;BL.hidden=true;document.body.classList.remove('blatt');if(d){frei=0}spiel('tap',.9);knoepfe()}
function zeige(z){const e=BI.querySelector(`[data-z="${z}"]`);if(!e)return;e.classList.remove('hier');void e.offsetWidth;e.classList.add('hier')}
const dorfY=()=>{const o=BL.offsetTop;return(o-34-innerHeight/2)/w.px};
BL.addEventListener('pointerdown',()=>{halt=1});for(const t of['pointerup','pointercancel'])addEventListener(t,()=>{if(halt)setTimeout(()=>{halt=0},60)});
function kaufe(a){const p=K.preis(S,a);if(p==null||!K.kaufe(S,a))return false;const haus={hacke:'schmiede',lore:'taverne',schmelze:'schmelze'}[a],t={hacke:['Spitzhacke!','Bohrer!'][S.hacke-1],lore:'Schneller!',schmelze:'Mehr Gold!'}[a];spiel('brick',.8,.9);ton('holz',.8);jubel=1.4;reise={t:0,haus,n:stufe[haus](),txt:t,x:{schmiede:-3,taverne:1.7,schmelze:3.2}[haus],tiefe:a==='hacke'?S.hacke:0};return true}
BI.addEventListener('click',e=>{if(performance.now()-aufT<350)return; // der Tipp, der das Blatt geöffnet hat, kauft nicht gleich etwas
 const b=e.target.closest('[data-a]'),et=e.target.closest('[data-e]');if(!b){if(et){const y=w.Y(+et.dataset.e*W);blattZu();frei=1;zielY=grenze(y-w.sichtH*.08)}return}const a=b.dataset.a;if(a==='zu'){blattZu();return}
 let ok;if(a[0]==='v'&&a!=='vor'){const E=+a.slice(1);ok=K.stelleVor(S,E);if(ok){spiel('ding',.9);quak(200,5);jubel=1}}else ok=kaufe(a);if(!ok){wackel(b);spiel('bump',1,.5);return}geld();store();halt=0;blattNeu(1);knoepfe()});
tipp(LEUTE,()=>blattAuf('leute'));tipp(DORF,()=>blattAuf('dorf'));tipp(ZIEL,()=>{if(vor||film)return;if(K.preis(S,'hacke')!=null)blattAuf('dorf','hacke');else{spiel('tap');frei=1;zielY=grenze(-27)}});

// ---------- Finale ----------
const FB={wach:0,bruell:0};
function finale(){daheim=false;heimT=heimweg=0;film={t:0,stufe:0};document.body.classList.add('film');mal=null;blase();spiel('win',.9);store()}
function filmen(dt){film.t+=dt;const t=film.t;w.blick.y+=((film.stufe<3?-33.2:oben()-1)-w.blick.y)*Math.min(1,dt*(film.stufe<3?2.6:2.3));w.blick.zoom+=((film.stufe<3?1.25:1)-w.blick.zoom)*Math.min(1,dt*2);
 if(film.stufe===0&&t>1.8){film.stufe=1;FB.wach=1;ton('tief',1,.8);quak(380,5)}
 if(film.stufe===1&&t>3.1){film.stufe=2;FB.bruell=1;for(let i=0;i<5;i++)setTimeout(()=>schlag(48+i*6,1.1,.6),i*170);w.ruettel(.8)}
 if(film.stufe===2){w.ruettel(.45);if(R()<.7)w.feuer(-2.6+R()*4,-33.4+R()*1.5,2);if(t>4.3){film.stufe=3;FB.bruell=.3;russ=9;const L=K.laufe([...w.sicht].map(x=>x>.5),pfad[Math.round(s)],4)||[4];pfad=L;s=0;film.v=L.length/2.6;quak(420,6)}}
 if(film.stufe===3){s=Math.min(pfad.length-1,s+dt*film.v);const[x,y]=ort(s-3);if(R()<.8)w.feuer(x,y,2);w.blick.y=Math.max(w.blick.y,Math.min(oben()-1,ort(s)[1]));if(s>=pfad.length-1){film.stufe=4;film.t4=t;schlag(55,1.4,.9);ton('jubel',1);w.ruettel(.7);w.feuer(0,.4,26);w.muenzen(0,.5,60,6);{const g=Math.round(K.einkommen(S)*20);for(let j=0;j<10;j++)w.fliege('m',R()-.5,1,.3+j*.08,()=>{S.gold+=g/10;S.gesamt+=g/10;geld(1)})}FB.bruell=0;store()}}
 if(film.stufe===4){jubel=1;w.blick.y+=(oben()-1-w.blick.y)*Math.min(1,dt*3);if(t-film.t4>2.8&&$('ende').hidden){const m=Math.max(1,Math.round(S.zeit/60));$('etext').textContent=`Und jetzt? Heizt er eure Schmelze. Ab sofort gibt es dreimal so viel Gold.`;$('ende').hidden=false}}}
$('weiter').onclick=()=>{$('ende').hidden=true;film=null;pfad=[4];s=0;daheim=true;document.body.classList.remove('film');FB.wach=1;folge=oben()-1;w.blick.zoom=1;spiel('tap');knoepfe()};
$('neu').onclick=()=>{S=K.neu();fertigN=1;store();location.reload()};

// ---------- Vormachen ----------
let lehrt=S.zuege===0,lt=0;const LEHRE=[13,22,23,24];
function lehre(dt,B){const h=$('hand');if(!lehrt||vor||mal||film||blattArt){h.hidden=true;return}lt=(lt+dt)%3.1;const q=kl((lt-.35)/1.7,0,1)*(LEHRE.length-1),i=Math.floor(q),t=q-i,a=LEHRE[i],b=LEHRE[Math.min(LEHRE.length-1,i+1)],x=w.X(a)+(w.X(b)-w.X(a))*t,y=w.Y(a)+(w.Y(b)-w.Y(a))*t,p=w.schirm(x,y,.2);h.hidden=lt>2.8;h.style.transform=`translate(${p[0]-28}px,${p[1]-10}px)`;h.style.opacity=lt<.2?lt*5:lt>2.5?(2.8-lt)*3.3:1;if(lt<2.8){B.striche.push({w:LEHRE.slice(0,i+1+(t>.6?1:0)),f:0xfff4de,dick:.2,ende:0});for(const j of LEHRE.slice(0,i+1))if(S.d[j])B.huepf.set(j,1)}}

// ---------- Schleife ----------
let obenT=0,obenSumme=0,vt=1,rt=0,zielR=[180,30],st=8,lz=0;// Wird es dem Gerät zu viel, rechnet es das Bild etwas gröber statt zu ruckeln
let traege=0,fein=2;function bild(t){requestAnimationFrame(bild);const roh_=(t-lz)/1000||0,dt=Math.min(.05,roh_);lz=t;if(!vor&&roh_<.3){traege=traege*.985+(roh_>.022?1:0)*.015;if(traege>.45&&fein>1.2){fein-=.4;traege=0;w.feiner(Math.min(fein,devicePixelRatio||1))}}zeit+=dt;lauf(dt)}
function lauf(dt){if(!vor){for(const a of K.betrieb(S,dt,zu)){const auf=w.schirm(0,1.1,0)[1]>135&&!film;if(auf){w.fliege('m',0,.5,0,()=>spiel('pop',1.2,.2));obenSumme+=a.g}geld(1)}if((obenT-=dt)<0&&obenSumme){obenT=.9;text('+'+dez(obenSumme),0,1.1);obenSumme=0}funden(dt);geld();if((vt-=dt)<0){vt=1;for(const m of K.vorarbeit(S)){m.hieb=1;w.hacken(w.X(m.i),w.Y(m.i),sagSchicht(m.i),4)}}if((rt-=dt)<0){rt=.3;const e=K.einkommen(S);setz($('rate'),e?'+'+dez(e)+'/s':'');knoepfe();const r=$('geld').getBoundingClientRect();zielR=[r.left+22,r.top+22]}if((st-=dt)<0){st=8;store()}}schritt(dt);russ-=dt;jubel-=dt;
 const B={S,goblins:[],minen:[],last:[],funde,striche:[],huepf:new Map(),rot:null,graebt,wach:FB.wach,bruell:FB.bruell};B.zielPx=zielR;
 if(film)filmen(dt);else{
  // Kamera: folgt dem Ziel des letzten Strichs, steht still, solange gemalt wird
  if(mal){const o=mal.py;if(o>innerHeight-125&&w.blick.y>grenze(-99)){w.blick.y=grenze(w.blick.y-dt*(o-innerHeight+125)*.07);ziehe(mal.px,mal.py)}else if(o<100&&w.blick.y<oben()){w.blick.y=grenze(w.blick.y+dt*5);ziehe(mal.px,mal.py)}}
  else if(reise){const q=reise;q.t+=dt;if(blattArt==='dorf')w.blick.y+=(dorfY()-w.blick.y)*Math.min(1,dt*7);if(!q.gebaut&&q.t>.25){q.gebaut=true;w.haus(q.haus,q.n,true);schlag(80,.8,.3);ton('holz',1);const z=q.haus==='taverne'?-6:-2.7;for(let j=0;j<10;j++)w.rauch(q.x+(R()-.5)*2,.3+R()*1.4,z+1.6,.28+R()*.2,0xc9ad86);text(q.txt,q.x*.6,2.6,'gr')}
   if(q.tiefe&&q.t>1.7){if(blattArt)blattZu();const z=[0,-13.5,-24.5][q.tiefe];w.blick.y+=(z-w.blick.y)*Math.min(1,dt*3.2);if(!q.da&&q.t>3){q.da=1;text('Neue Tiefe!',0,z+3,'gr');ton('tief',.8);w.ruettel(.35)}if(q.t>4.6){reise=null;folge=grenze(z)}}else if(!q.tiefe&&q.t>1.7)reise=null}
  else if(blattArt==='dorf')w.blick.y+=(dorfY()-w.blick.y)*Math.min(1,dt*8);
  else if(!vor){const z=frei&&zielY!=null?zielY:frei?null:folge;if(z!=null)w.blick.y+=(z-w.blick.y)*Math.min(1,dt*(frei?6:3));if(frei&&zielY!=null&&Math.abs(zielY-w.blick.y)<.05)zielY=null}
  else w.blick.y=folge}
 if(schieb)zielY=null;
 // Vorarbeiter stehen am Eingang ihrer Etage
 for(const e in S.vor)B.goblins.push({x:.72*(e%2?1:-1),y:w.Y(+e*W)-.47,z:-.35,dreh:e%2?.5:-.5,gang:zeit*2+ +e,geht:false,schlag:null,nr:+e,zeug:S.hacke,chef:1,s:1.12,jubel:Math.sin(zeit*.7+ +e)>.93});
 // Striche
 if(akt)B.striche.push({w:akt.weg.slice(Math.max(0,k-1)),f:0xe9a83a,dick:.12,ende:0});for(const r of reihe)B.striche.push({w:r.weg,f:0xe9a83a,dick:.12,ende:0});
 if(mal){B.striche.push({w:mal.weg,f:mal.leer?0xffb12a:0xfff4de,dick:.2,ende:1});for(const e of mal.R.E.flat()){B.huepf.set(e.i,1);if(e.bumm)(B.rot=B.rot||[]).push(...e.bumm)}}blase();lehre(dt,B);
 // Trupp
 const n=4+S.hacke;for(let j=0;j<n;j++){const J=jitter[j],q=s-j*(akt?.42:.5),[x,y,dx,dy]=ort(q),laeuft=!daheim&&(heimweg||phase==='gehen'&&akt||film&&film.stufe===3)&&q>0||akt&&s<pfad.length-1,vorn=graebt&&j<Math.max(3,n*.5);const eng=q<0?(-q)*.3*(j%2?1:-1):0;const zx=akt&&akt.weg[k]!=null&&graebt?w.X(akt.weg[k])-x:dx;J.d=Math.abs(zx)>.1?Math.sign(zx):J.d;J.r=(J.r||0)+(J.d-(J.r||0))*Math.min(1,dt*10);J.p+=dt*(laeuft?17:jubel>0?12:3+j%3);
  if(daheim&&!film){B.goblins.push({x:-.85-j*.42,y:.07,z:-.75-(j%2)*.35,dreh:.5,gang:J.p,geht:false,schlag:null,nr:j,zeug:S.hacke,russ:russ>0,jubel:jubel>0});continue}
  B.goblins.push({x:kl(x+J.x+kl(eng,-.3,.3),-4.4,4.4),y:y-.47+(dy&&!laeuft?0:0),z:J.z,dreh:laeuft||graebt?J.r:J.r*.45,gang:J.p,geht:laeuft,schlag:vorn?.5+.5*Math.sin(schlagT*Math.PI*4+j*1.3):null,nr:j,zeug:S.hacke,russ:russ>0,jubel:jubel>0&&!graebt})}
 // Betrieb: Hauer an der Ader, ein Träger zwischen Ader und Schacht
 for(const m of S.minen){if(zu.has(m.i))continue;m.hieb=Math.max(0,(m.hieb||0)-dt*4);B.minen.push(m);const x=w.X(m.i),y=w.Y(m.i),froh=m.froh>0,z=zeit*(froh?2:1);
  for(let j=0;j<Math.min(4,m.l);j++){const q=j%2?1:-1;B.goblins.push({x:x+q*(.38-(j>1?.1:0)),y:y-.47,z:-.55+(j>1?.38:0),dreh:-q*.85,gang:z*4+j*2,geht:false,schlag:.5+.5*Math.sin(z*6.5+m.i+j*1.7),nr:m.i+j,zeug:S.hacke,s:.82})}
  const k='ksar'[m.t],L=m.w;if(m.x>0&&L){const hin=m.x<1,q=(hin?m.x:2-m.x)*(L.length-1),i=Math.min(L.length-1,Math.floor(q)),a=L[i],b=L[Math.min(L.length-1,i+1)],t=q-i,px=w.X(a)+(w.X(b)-w.X(a))*t,py=w.Y(a)+(w.Y(b)-w.Y(a))*t,dx=(w.X(b)-w.X(a))*(hin?1:-1),d=Math.sign(dx);
   B.goblins.push({x:px-d*.2,y:py-.47,z:-.12,dreh:d||.2,gang:zeit*(11+S.lore*2)+m.i,geht:true,schlag:null,nr:m.i+7,zeug:S.hacke,s:.92});const karre=S.lore>0&&d!==0;if(karre)B.last.push({k,x:px+d*.32,y:py-.47,z:-.1,s:hin?.62:0,karre:1});else if(hin)B.last.push({k,x:px,y:py+.42,z:-.1,s:.6})}}
 schilder(dt);
 w.blick.x=0;w.lampe&&w.lampe(...ort(s));w.bild(dt,B)}
// Schilder liegen im Fels unter der Ader, nie über dem Stollen. Höchstens vier zugleich, die lohnendsten im Bild.
// Hat eine Etage einen Vorarbeiter, macht er das selbst. Sein eigenes Schild hängt über der fertigen Etage
const tags=new Map();let gut=new Set(),gutT=0;
function schild(k,bild,name,klick){const e=document.createElement('button');e.className='tag';e.setAttribute('aria-label',name);e.innerHTML='<img alt="" src="'+bild+'"><span></span>';tipp(e,klick);document.body.appendChild(e);const t={e,b:0,p:-1,an:true};tags.set(k,t);return t}
function schilder(dt){if((gutT-=dt)<0){gutT=.2;const L=[];for(const m of S.minen){const p=K.goblinpreis(m);if(p!=null&&S.gold>=p&&!zu.has(m.i)&&!S.vor[m.i/W|0])L.push([p/K.ERZ[m.t].w,m,p])}
  L.sort((a,b)=>a[0]-b[0]);gut=new Map();for(const[,m,p]of L){if(gut.size>3)break;const y=w.schirm(0,w.Y(m.i)-.98,0)[1];if(y>84&&y<innerHeight-100)gut.set(m.i,p)}
  for(const e of K.ETAGEN){const p=K.vorpreis(S,e);if(p!=null&&S.gold>=p&&!S.minen.some(m=>(m.i/W|0)===e&&zu.has(m.i)))gut.set('v'+e,p)}}
 const aus=mal||reise||blattArt||vor||film;for(const[k,t]of tags)if(t.an&&(aus||!gut.has(k))){t.an=false;t.e.hidden=true}if(aus)return;
 for(const[k,p]of gut){let t=tags.get(k);const chef=typeof k==='string',i=chef?+k.slice(1)*W+K.SCHACHT:k;
  if(!t)t=chef?schild(k,bilder.chef,'Vorarbeiter einstellen',()=>{if(!K.stelleVor(S,i/W|0))return;gutT=0;spiel('ding',.9);quak(200,5);w.rauch(w.X(i),w.Y(i),.2,.3);text('Baut jetzt selbst aus!',0,w.Y(i)+.9,'we');geld();store()}):schild(k,bilder.goblin,'Goblin einstellen',()=>{const m=S.minen.find(m=>m.i===k);if(!m||!K.stelleEin(S,m))return;gutT=0;spiel('pop',.9);quak(320,3);m.hieb=1;m.froh=Math.max(m.froh,3);w.hacken(w.X(k),w.Y(k),sagSchicht(k),8);text('+'+dez(K.abbau(S,m)/m.l)+'/s',w.X(k),w.Y(k)+.6,'we');geld();store()});
  if(!t.an){t.an=true;t.e.hidden=false}if(t.p!==p){t.p=p;t.e.lastChild.textContent=zahl(p);t.b=t.e.offsetWidth/2}
  const[x,y]=w.schirm(w.X(i)+(chef?1.5:0),w.Y(i)+(chef?.98:-.98),0);t.e.style.transform=`translate(${kl(x,t.b+6,innerWidth-t.b-6)-t.b}px,${y-16}px)`}}
function zurueck(){store();if(parent!==window)parent.postMessage('spielkiste:home','*');else location.href='../index.html'}
$('back').onclick=zurueck;if(window.Zurueck)Zurueck.an({tiefe:()=>1,schritt:zurueck});Sound.button($('snd'));
let verdient=0;function heim(){verdient=S.da?K.weg(S,(Date.now()-S.da)/1000):0;$('weg').hidden=!verdient;if(verdient)$('weg').innerHTML='Deine Goblins haben<br>'+zahl(verdient)+' Gold verdient.'}heim();
document.addEventListener('visibilitychange',()=>{if(vor)return;if(document.hidden)store();else{const g=S.da?K.weg(S,(Date.now()-S.da)/1000):0;if(g){S.gold+=g;S.gesamt+=g;geld(1);text('+'+zahl(g),0,w.blick.y+2,'gr')}S.da=Date.now()}});
$('los').onclick=()=>{vor=false;if(verdient){const g=verdient;S.gold+=g;S.gesamt+=g;text('+'+zahl(g),0,w.blick.y+2,'gr');geld(1);store()}document.body.classList.remove('vor');$('start').hidden=true;spiel('tap');quak(280,4);jubel=1;Sound.start&&Sound.start();knoepfe()};
addEventListener('resize',()=>{w.groesse()});addEventListener('pagehide',()=>{if(!fertigN&&!vor)store()});document.addEventListener('contextmenu',e=>e.preventDefault());
folge=S.zuege?Math.min(-w.sichtH*.10,w.Y(pfad[pfad.length-1])-w.sichtH*.10):-w.sichtH*.10;w.blick.y=folge;K.wege(S);geld();knoepfe();
window.Berg={get S(){return S},w,lauf,graben(L){const Q=K.grab(S,L);if(Q){for(const e of Q.E.flat())if(e.ader)zu.add(e.i);reihe.push({weg:L,R:Q});folge=Math.min(-w.sichtH*.10,w.Y(L[L.length-1])-w.sichtH*.10)}return Q},get ruhig(){return!akt&&!reihe.length&&!film},get film(){return film},get daheim(){return daheim},geld,setS(f){f(S);for(const h in stufe)w.haus(h,stufe[h]());knoepfe()}};
requestAnimationFrame(t=>{lz=t;bild(t);$('lade').classList.add('weg')});
// Die nächsten Ausbaustufen der Häuser schon auf dem Startbild bauen, sonst hakt es beim Kauf
{const L=[];for(let l=S.hacke+2;l<4;l++)L.push(['schmiede',l]);for(let l=S.lore+2;l<4;l++)L.push(['taverne',l]);for(let l=S.schmelze+1;l<4;l++)L.push(['schmelze',l]);const f=()=>{const a=L.shift();if(a){w.vorbau(...a);setTimeout(f,120)}};setTimeout(f,500)}
})();
