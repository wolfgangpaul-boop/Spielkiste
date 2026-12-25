// Goblin-Bergwerk: Ablauf und Bedienung. Wischen schiebt immer nur das Bild. Unten steht ein Knopf für den nächsten Schritt, der Weg dahin ist im Berg zu sehen. Wer woanders graben will, tippt dort hin.
// Zu tun gibt es immer etwas: Goblins einstellen, Adern anfeuern (antippen), Funde aufsammeln, neue Adern anschließen.
(function(){
'use strict';
const $=q=>document.getElementById(q),K=BergKern,{W,H}=K,R=Math.random,kl=(x,a,b)=>x<a?a:x>b?b:x,SP='spielkiste.bergwerk',cv=$('cv');
let S=K.neu();try{const a=JSON.parse(localStorage.getItem(SP));if(a&&a.v===3&&a.f&&a.f.length===W*H)S=a;else if(a&&a.v===2&&a.minen&&a.minen.length)S=K.umzug(a)}catch(e){}K.ergaenze(S);
const store=()=>{S.da=Date.now();try{localStorage.setItem(SP,JSON.stringify(S));if(!vor)localStorage.setItem(SP+'.hier',JSON.stringify({t:S.da,y:w.blick.y,b:blattArt,dorf:imDorf}))}catch(e){}};
// Aus Versehen herausgewischt? Innerhalb einer Viertelstunde geht es ohne Startbild an derselben Stelle weiter
let hier=null;try{hier=JSON.parse(localStorage.getItem(SP+'.hier'));if(!hier||Date.now()-hier.t>9e5||!S.zuege&&!hier.neu&&!hier.dorf)hier=null}catch(e){}
const nichtHier=()=>{try{localStorage.removeItem(SP+'.hier')}catch(e){}};
const w=BergWelt(cv);S.f.forEach((o,i)=>{w.sicht[i]=o});w.alle();w.sofortLicht();
// Aussehen nach Stufe: 1 bis 5 klein, bis 13 mittel, bis 23 groß, danach mit goldenen Fahnen. -1: steht noch nicht, 0: Bauplatz
const ORT={lore:'taverne'},ortVon=k=>ORT[k]||k,bau=n=>n<1?0:n<6?1:n<14?2:n<24?3:4,hausstufe=k=>K.steht(S,k)?k==='lore'?Math.max(1,bau(S.lore)):bau(K.stufeVon(S,k)):-1;
const stufe={schmiede:()=>S.hacke+1,taverne:()=>Math.min(3,Math.max(1,bau(S.lore))),schmelze:()=>Math.min(3,bau(S.schmelze)),runen:()=>Math.min(3,Math.ceil(Object.keys(S.D.f).length/3))};const ERZN=K.BERGE[K.artVon(S.D.berg)].erz;for(const k in stufe){w.haus(k,stufe[k]());if(k==='runen')w.ort.haus(k,stufe[k]())}for(const k in K.HAUS)w.ort.haus(ortVon(k),hausstufe(k));w.ort.wachse(K.rang(S));
// Im Dorf oder in der Mine? Wer noch nie gegraben hat, beginnt in der Mine
let imDorf=S.zuege>0||S.D.max>0,dorfTipp=null;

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
const zf=new Intl.NumberFormat('de-DE'),zahl=n=>{if(n<1e6)return zf.format(Math.floor(n));let i=0;n/=1e6;while(n>=1000&&i<9){n/=1000;i++}return(n<100?n.toFixed(1).replace('.',','):''+Math.floor(n))+[' Mio',' Mrd',' Bio',' Brd',' Trio',' Trd',' Quad',' Qrd',' Quin',' Qurd'][i]};
const gs=$('zahl');let gsAlt=-1;function geld(puls){const t=Math.floor(S.gold);if(t!==gsAlt){gsAlt=t;gs.textContent=zahl(t)}if(puls){const g=$('geld');g.classList.remove('pu');void g.offsetWidth;g.classList.add('pu')}}
const bilder=w.fotos();
// Fußleiste: die Goblins, der nächste Schritt, das Dorf
const ZIEL=$('ziel'),DORF=$('dorf'),LEUTE=$('leute');LEUTE.querySelector('img').src=bilder.goblin;
// Gleich beim Loslassen handeln: Ein Klick geht verloren, wenn sich unter dem Finger etwas ändert. Tastatur löst weiter über Klick aus
const tipp=(e,f)=>{let an=0;e.addEventListener('pointerdown',q=>{an=1;try{e.releasePointerCapture(q.pointerId)}catch(_){}});e.addEventListener('pointerup',()=>{if(an){an=0;f()}});e.addEventListener('click',q=>{if(q.detail===0)f()})};
// Vorgemerkt: Reicht das Gold noch nicht, merkt der große Knopf sich den Schritt. 'g' = graben, 'h' = Werkzeug
let auftrag=null;const dauert=p=>{const v=K.einkommen(S)+neben;if(!v)return'';const t=Math.ceil((p-S.gold)/v);return t>5999?'':(t/60|0)+':'+String(t%60).padStart(2,'0')};
const setz=(e,t)=>{if(e.dataset.t!==t){e.dataset.t=t;e.textContent=t}};
const forschbar=()=>Object.keys(K.FORSCH).some(a=>{for(let n=1;n<=K.REIHEN;n++)if(K.kannForsche(S,a+n))return S.D.runen>=K.runenpreis(S,a+n);return false});
// Was tut der große Knopf gerade? graben: der Trupp gräbt schon, plan: Stollen, hacke: Werkzeug, bau: Ausbau der Etage, dorf: alles geschafft
function dran(){if(akt||reihe.length)return{a:'graben'};const q=K.sperre(S),bau=q&&q.v&&!K.adern(S,q.e).every(m=>zu.has(m.i))?q:null,p=K.preis(S,'hacke');
 if(plan&&(plan.da||gewaehlt!=null||auftrag==='g'||!bau))return{a:'plan',p:plan.R.kosten,da:plan.da};if(!plan&&p!=null&&(S.gold>=p||auftrag==='h'||!bau))return{a:'hacke',p,da:S.gold>=p};return bau?{a:'bau',q:bau,da:bau.hat>=bau.soll}:{a:'dorf',da:true}}
// Was bringt eine Wahl? Immer vorher und nachher, in einem Wort und zwei Zahlen
const WORT={t:'Dein Tipp',h:'Goblins',g:'Gold'},PLUS={t:'Dein Tipp +3',h:'Goblins +25 %',g:'Gold +25 %'};
function bringt(q,i){const a=q.a[i],P=K.probe(S,i);return a.w==='t'?[zahl(K.tippErz(S)),zahl(K.tippErz(P))]:a.w==='h'?[dez(q.v)+'/s',dez(q.v*K.hackt(P)/K.hackt(S))+'/s']:[dez(K.gesamt(S))+'/s',dez(K.gesamt(P))+'/s']}
const PFEIL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
const WAHL=document.createElement('div');WAHL.id='wahl';WAHL.hidden=true;WAHL.innerHTML='<button class="br"></button><button class="br"></button>';document.body.appendChild(WAHL);let wahlAb=0;
function wahlZeigen(q){const da=!!q&&!blattArt&&!imDorf&&!film&&!vor;if(WAHL.hidden===da){WAHL.hidden=!da;if(da){wahlAb=performance.now();spiel('ding',1.1,.7)}}if(!da)return;for(const i of[0,1]){const a=q.a[i],[x,y]=bringt(q,i),h=`<img alt="" src="${bilder['a_'+a.k]}"><span>${a.n}</span><b>${WORT[a.w]}</b><em>${x}${PFEIL}<strong>${y}</strong></em>`,e=WAHL.children[i];if(e.dataset.t!==h){e.dataset.t=h;e.innerHTML=h;e.setAttribute('aria-label',`${a.n}: ${WORT[a.w]} ${x} auf ${y}`)}}}
function knoepfe(){if(imDorf){wahlZeigen(null);dorfKnopf();return}const d=dran(),q=ZIEL.children,da=!!d.da,hb=S.hacke>1?bilder.hacke2:bilder.hacke1,im=d.a==='bau'?bilder.erz[K.adern(S,d.q.e)[0].t]:d.a==='hacke'?bilder['hacke'+(S.hacke+1)]:hb,voll=d.a==='graben'?akt?akt.weg.length?k/akt.weg.length:1:0:d.a==='bau'?d.q.hat/d.q.soll:d.p?S.gold/d.p:1;
 wahlZeigen(d.a==='bau'&&da?d.q:null);ZIEL.classList.toggle('da',da);q[0].style.width=da?'0':Math.min(100,voll*100)+'%';if(q[1].dataset.s!==im){q[1].dataset.s=im;q[1].src=im}
 const noch=da||!d.p?'':dauert(d.p),was=d.a==='graben'?'Goblins graben':d.a==='bau'?'Etage '+(d.q.n+1):d.a==='hacke'?['Spitzhacke','Bohrer'][S.hacke]:d.a==='dorf'?'Geschafft!':plan.ziel===DRACHE?'Zum Drachen':'Graben';ZIEL.classList.toggle('vorgemerkt',!!auftrag&&!da&&d.a!=='graben');
 setz(q[2].firstChild,noch?was+' in '+noch:was);const z=q[2].lastChild;z.firstChild.hidden=!d.p;setz(z.lastChild,d.a==='graben'?'Anfeuern!':d.a==='bau'?da?'Wähle aus!':zahl(d.q.hat)+' / '+zahl(d.q.soll):d.a==='dorf'?'Ins Dorf':d.p?zahl(d.p):'umsonst');
 DORF.classList.toggle('neu',!blattArt&&(S.D.max>(S.D.gesehen||0)||forschbar()||S.gold>=K.dorfZiel(S).p));{const u=K.umbauRat(S);LEUTE.classList.toggle('neu',!blattArt&&!!u&&S.gold>=u.p)}if(blattArt)blattNeu()}
function text(t,x,y,kl_){const e=document.createElement('div'),p=imDorf?w.ort.schirm(x,y,.6):w.schirm(x,y,.5);e.className='ft '+(kl_||'');e.textContent=t;e.style.setProperty('--y',kl(p[1],112,innerHeight-110)+'px');document.body.appendChild(e);const br=e.offsetWidth/2+12;e.style.setProperty('--x',kl(p[0],br,innerWidth-br)+'px');setTimeout(()=>e.remove(),1750)}

// ---------- Trupp ----------
// pfad: Felder hintereinander, s: Stelle des Vordersten darauf. Alle anderen laufen in seiner Spur
let pfad=[4,4+W],s=1,reihe=[],akt=null,phase='',k=0,hz=0,warte=0,russ=0,jubel=0,graebt=false,schlagT=0,vor=true,zeit=0,film=null,fertigN=0;
{const N=[...K.verbunden(S)].sort((a,b)=>b-a);if(S.zuege){pfad=[N[0]];s=0}}
const jitter=[...Array(20)].map((_,i)=>({x:(R()-.5)*.24,z:-.36-(i%3)*.24-R()*.08,p:R()*6,d:R()<.5?-1:1}));
const ort=q=>{q=kl(q,0,pfad.length-1);const i=Math.floor(q),a=pfad[i],b=pfad[Math.min(pfad.length-1,i+1)],t=q-i;return[w.X(a)+(w.X(b)-w.X(a))*t,w.Y(a)+(w.Y(b)-w.Y(a))*t,w.X(b)-w.X(a),b!==a?Math.abs(w.Y(b)-w.Y(a)):0]};
// Sekunden je Feld: tiefer ist das Gestein härter, besseres Werkzeug hilft in den oberen Schichten
const tempo=i=>{const q=Math.min(2,sagSchicht(i));return[.8,1.2,1.7][q]/(1+.6*Math.max(0,S.hacke-q))};
function sagSchicht(i){return K.schicht(i/W|0)}
function oeffne(i,leise){if(w.sicht[i]>=1)return;w.setze(i,1);if(!leise)w.hacken(w.X(i),w.Y(i),sagSchicht(i),S.hacke>1?7:10)}
function ereignis(e){const x=w.X(e.i),y=w.Y(e.i);
 if(e.ader){zu.delete(e.i);const m=S.minen.find(m=>m.i===e.i),n=S.minen.filter(q=>q.t===e.t&&!zu.has(q.i)).length;ton('jubel',.6);spiel('ding',.8+e.t*.12);quak(300,4);jubel=1;w.hacken(x,y,sagSchicht(e.i),14);w.ruettel(.18);if(K.mal(n,S)>K.mal(n-1,S))text(`${n} ${ERZN[e.t]}: ×${K.mal(n,S)}`,x,y+1.3,'mi');else text('+'+dez(K.abbau(S,m))+'/s',x,y+.8)}
 else if(e.goblin){quak(330,5);ton('jubel',.6);jubel=1.1;w.hacken(x,y,sagSchicht(e.i),16);text('+1 Goblin',x,y+.5,'we')}
 else if(e.lava){ton('jubel',.6);schlag(60,.8,.5);jubel=1;w.feuer(x,y,14);text('+25 % Gold',x,y+.5)}
 else if(e.bumm){warte=Math.max(warte,.5);setTimeout(()=>{schlag(60,1.3,.75);ton('stoss',1,.7);w.bumm(x,y,sagSchicht(e.i));for(const j of e.bumm)oeffne(j,true);russ=2.6;quak(260,4)},190)}}
let wartZ=null,daheim=S.zuege>0,heimT=0,heimweg=0,heimV=8;if(daheim){pfad=[4];s=0}
const zu=new Set(),dez=n=>n<10?n.toFixed(1).replace('.',','):zahl(n);
function schritt(dt){graebt=false;if(film)return;if(warte>0){warte-=dt;return}
 if(!akt){if(!reihe.length&&auftrag==='g'&&plan){// Vorgemerkt: schon hinlaufen und am Einstieg warten
  const z=plan.weg[0];if(wartZ!==z){wartZ=z;daheim=false;heimT=heimweg=0;const L=K.laufe([...w.sicht].map(x=>x>.5),pfad[Math.round(s)],z)||[z];pfad=L;s=0;heimV=Math.max(4.5,L.length/2.4);quak(300,3)}s=Math.min(pfad.length-1,s+dt*heimV);return}
  wartZ=null;if(!reihe.length){// Feierabend: kurz jubeln, dann hinauf ins Dorf, damit an der Ader Platz bleibt
  if(!daheim){if((heimT+=dt)>1.1){if(!heimweg){heimweg=1;const L=K.laufe([...w.sicht].map(x=>x>.5),pfad[Math.round(s)],4)||[4];pfad=L;s=0;heimV=Math.max(4,L.length/3)}s+=dt*heimV;if(s>=pfad.length-1){pfad=[4];s=0;daheim=true;heimweg=0}}}return}daheim=false;heimT=heimweg=0;akt=reihe.shift();const L=K.laufe([...w.sicht].map(x=>x>.5),pfad[Math.round(s)],akt.weg[0])||[akt.weg[0]];s=Math.round(s);pfad=pfad.slice(Math.max(0,s-14),s+1);s=pfad.length-1;pfad.push(...L.slice(1));phase='gehen';akt.v=Math.max(4.5,L.length/1.6);k=0;quak()}
 if(phase==='gehen'){s=Math.min(pfad.length-1,s+dt*akt.v);if(s>=pfad.length-1){phase='graben';hz=0;feldFertig()}return}
 // graben
 if(s<pfad.length-1){s=Math.min(pfad.length-1,s+dt*(S.hacke>1?7:5));return}
 if(k>=akt.weg.length){auszahlen();return}
 const i=akt.weg[k];if(w.sicht[i]>=1){pfad.push(i);feldFertig();return}
 const tp=tempo(i);graebt=true;hz+=dt/tp;schlagT+=dt/Math.min(.3,tp);const teil=Math.min(2,Math.floor(hz*2));if(teil>(akt.teil||0)){akt.teil=teil;schlag([95,120,150][sagSchicht(i)]||110,.34,.11);if(R()<.4)ton('fels',.35,1.1+R()*.3);if(teil<2&&k){w.setze(i,.42);w.hacken((w.X(i)+w.X(akt.weg[k-1]))/2,(w.Y(i)+w.Y(akt.weg[k-1]))/2,sagSchicht(i),5)}}
 if(hz>=1){hz=0;akt.teil=0;oeffne(i);pfad.push(i);feldFertig()}}
function feldFertig(){for(const e of akt.R.E[k])ereignis(e);k++;akt.k=k}
function auszahlen(){const Q=akt.R;for(const i of Q.auf)oeffne(i,true);for(const i of Q.holen)zu.delete(i);akt=null;if(Q.drache)finale()}

// ---------- Schieben und Graben ----------
// Klar getrennt: Ein Finger schiebt immer. Gegraben wird nur mit dem Knopf unten. Er nimmt das nächste Ziel oder das, was man angetippt hat
let plan=null,gewaehlt=null,vorschlag=null,vorKey='',schieb=null,folge=-2.6,frei=0,hart=0,schwung=0,planT=0;const DRACHE=31*W+K.SCHACHT;
const zeiger=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
function zuHart(i){const t=performance.now();if(t-hart<700)return;hart=t;{const q=K.sperre(S);if(q&&(i/W|0)>q.e){spiel('bump',1.1,.6);text('Erst Etage '+(K.ETAGEN.indexOf(q.e)+1)+'!',0,w.Y(i)+.3,'we');wackel(RIEGEL.firstChild);return}}schlag(300,.4,.09);spiel('bump',1.3,.7);text(['Erst die Spitzhacke!','Erst der Bohrer!'][S.hacke]||'Zu hart!',0,w.Y(i)+.3,'we')}
function schatzBei(px,py){let b=null,bd=42;for(const s in S.d){const i=+s,[x,y]=w.schirm(w.X(i),w.Y(i),0),d=Math.hypot(x-px,y-py);if(d<bd){bd=d;b=i}}if(b==null&&!S.ende){const[x,y]=w.schirm(0,-33.2,0);if(Math.abs(px-x)<w.px*4&&Math.abs(py-y)<w.px*1.8)b=DRACHE}return b}
function plane(i){if(film)return;reise=null;const L=K.hin(S,i,60);if(!L||L.length<2){zuHart(i);return}gewaehlt=i;auftrag=null;planT=0;planen(0);spiel('ding',.9,.55);wink(ZIEL)}
const wink=e=>{e.classList.remove('wink');void e.offsetWidth;e.classList.add('wink')};
// plan: angetipptes Ziel, sonst das billigste. Kostet das nächste Werkzeug weniger, ist es an der Reihe und es gibt keinen Plan
function planen(dt){if((planT-=dt)>0)return;planT=.2;if(gewaehlt!=null&&(gewaehlt===DRACHE?S.ende:!S.d[gewaehlt]))gewaehlt=null;let L=null,z=gewaehlt;if(z!=null)L=K.hin(S,z,60);
 if(!L||L.length<2){gewaehlt=null;const k=[S.zuege,S.hacke,S.ende,Object.keys(S.d).length,K.sperre(S)&&K.sperre(S).e].join();if(k!==vorKey){vorKey=k;vorschlag=K.naechstes(S)}L=vorschlag&&vorschlag.weg;z=vorschlag&&vorschlag.ziel}
 plan=L?{ziel:z,weg:L,R:K.rechne(S,L)}:null;const h=K.preis(S,'hacke');if(plan&&gewaehlt==null&&h!=null&&h<plan.R.kosten)plan=null;if(plan)plan.da=S.gold>=plan.R.kosten;
 if(auftrag==='g'){if(!plan)auftrag=null;else if(plan.da&&!akt&&!reihe.length&&!reise){auftrag=null;grabe();return}}else if(auftrag==='h'){const p=K.preis(S,'hacke');if(p==null)auftrag=null;else if(S.gold>=p){auftrag=null;if(kaufe('hacke')){geld();store()}}}knoepfe()}
// Zu wenig Gold: vormerken statt nur zu wackeln
function merke(a){auftrag=a;if(a==='g'){gewaehlt=plan.ziel;text('Vorgemerkt!',0,w.Y(plan.weg[0])+.6,'mi');frei=0;zielY=null;folge=Math.min(-w.sichtH*.10,w.Y(plan.ziel)+w.sichtH*.02)}else text('Vorgemerkt!',0,w.blick.y,'mi');spiel('ding',.8,.6);knoepfe()}
// Der große Knopf: immer genau ein nächster Schritt
// Jeder Tipp bringt etwas: Erz für den Ausbau, ein paar Münzen für den nächsten Stollen oder Schwung beim Graben
let tippAn=0,tippN=0,echo=0,sturm=0,sturmT=12;
// Sturmberg: Alle halbe Minute zieht zehn Sekunden lang ein Gewitter auf
function wetter(dt){if(K.artVon(S.D.berg)!==5||imDorf||vor||film)return;if(sturm>0){if((sturm-=dt)<=0){sturmT=22+R()*8;document.body.classList.remove('sturm')}return}if(!K.sperre(S)||(sturmT-=dt)>0)return;sturm=10;document.body.classList.add('sturm');schlag(52,1.2,.9);ton('stoss',.8,.6);w.ruettel(.3);text('Gewitter! Tippen ×3',0,w.blick.y+w.sichtH*.12,'mi')}
function haue(m){m.hieb=1;w.hacken(w.X(m.i),w.Y(m.i),sagSchicht(m.i),2+R()*2|0);schlag([95,120,150][sagSchicht(m.i)]||110,.3,.1);if(!(tippN++%9))quak(320,2)}
function tippGold(){const g=K.tippGold(S);if(!g)return;S.gold+=g;S.gesamt+=g;const m=S.minen[tippN%S.minen.length];haue(m);geld(1);text('+'+dez(g),(R()-.5)*3,w.blick.y-w.sichtH*.2+R(),'klein')}
function weiter(){if(vor||film)return;if(imDorf){dorfTippen();return}const t=performance.now();if(t-tippAn<70)return;tippAn=t;reise=null;planT=0;planen(0);const d=dran();
 if(d.a==='graben'){if(graebt)hz+=.34;jubel=.5;quak(330,2);schlag(140,.3,.1);return}
 if(d.a==='plan'){if(d.da)grabe();else{if(auftrag!=='g')merke('g');tippGold()}return}
 if(d.a==='hacke'){if(d.da){if(kaufe('hacke')){geld();store()}}else{if(auftrag!=='h')merke('h');tippGold()}return}
 if(d.a==='bau'){const q=d.q,A=K.adern(S,q.e).filter(m=>!zu.has(m.i)),y=w.Y(q.e*W);if(Math.abs(y-.6-w.blick.y)>w.sichtH*.3){frei=0;zielY=null;folge=Math.min(-w.sichtH*.10,y-.6)}
  if(d.da){for(const e of WAHL.children)wink(e);spiel('bump',1.3,.4);return}const ART=K.artVon(S.D.berg),zehn=ART===4&&++echo%10===0,x=K.tippe(S,zehn?10:ART===5&&sturm>0?3:1);haue(A[tippN%A.length]);if(zehn){for(const m of A)w.hacken(w.X(m.i),w.Y(m.i),sagSchicht(m.i),9);spiel('ding',1.4,.8);w.ruettel(.12);text('+'+zahl(x),0,y+.7,'mi')}else text('+'+zahl(x),(R()-.5)*2.2,y-1.0+R()*.3,'klein');knoepfe();riegeln();return}
 insDorf()}
function bauen(i){if(performance.now()-wahlAb<260)return;const q=K.baue(S,i);if(!q)return;const y=w.Y(q.e*W);spiel('brick',.9,.9);ton('holz',1);jubel=1;quak(300,3);for(let i=0;i<8;i++)w.rauch((R()-.5)*3.4,y-.3+R()*.5,-.2,.22+R()*.2,0xc9ad86);text(PLUS[q.neu.w],0,y+.75,'mi');vt=Math.min(vt,.05);store();knoepfe()}
[0,1].forEach(i=>tipp(WAHL.children[i],()=>bauen(i)));
function grabe(){if(S.gold<plan.R.kosten){merke('g');return}const L=plan.weg,Q=!akt&&!reihe.length&&K.grab(S,L);if(!Q){wackel(ZIEL);spiel('bump',1.2,.5);return}gewaehlt=null;auftrag=null;planT=0;for(const e of Q.E.flat())if(e.ader)zu.add(e.i);if(Q.kosten)spiel('pop',.8,.6);geld();reihe.push({weg:L,R:Q});frei=0;schwung=0;zielY=null;$('hand').hidden=true;lehrt=false;folge=Math.min(-w.sichtH*.10,w.Y(L[L.length-1])-w.sichtH*.10);store()}
function getippt(px,py){if(sammle(px,py))return;const i=schatzBei(px,py);if(i!=null){plane(i);return}
 let b=null,bd=36;for(const m of S.minen){if(zu.has(m.i))continue;const[x,y]=w.schirm(w.X(m.i),w.Y(m.i),0),d=Math.hypot(x-px,y-py);if(d<bd){bd=d;b=m}}if(b)anfeuern(b);else if(gewaehlt!=null){gewaehlt=null;planT=0}}
// Schilder schweben über dem Bild: Wer dort zu wischen beginnt, schiebt genauso. Nur ein ruhiges Antippen drückt sie
const schwebt=(e,f)=>{e.addEventListener('pointerdown',q=>beginne(q,f));e.addEventListener('click',q=>{if(q.detail===0)f()})};
function beginne(e,knopf){if(vor||film||!e.isPrimary)return;if(blattArt){blattZu();return}if(imDorf){if(!Wischschutz.amRand(e.clientY)||knopf)dorfTipp=[e.clientX,e.clientY,w.ort.rolle,knopf];return}const[px,py]=zeiger(e);if(!knopf&&Wischschutz.amRand(e.clientY))return;if(!knopf)try{cv.setPointerCapture(e.pointerId)}catch(_){}schieb={knopf,px,py,y:w.blick.y,t:performance.now(),lt:performance.now(),ly:py,v:0,an:false,halt:Math.abs(schwung)>1.5};schwung=0;if(schieb.halt)zielY=null}
cv.addEventListener('pointerdown',e=>beginne(e));
// Am Fenster lauschen: Am iPhone bleibt der Finger an dem Schild, auf dem er begonnen hat, die Leinwand hört ihn dann nicht
addEventListener('pointermove',e=>{if(dorfTipp&&imDorf&&e.isPrimary&&!vor){const d=e.clientY-dorfTipp[1];if(dorfTipp.an||Math.abs(d)>10){dorfTipp.an=1;w.ort.rolleAuf(dorfTipp[2]-d/w.ort.proM)}return}if(!schieb||!e.isPrimary)return;const[px,py]=zeiger(e);if(!schieb.an&&Math.hypot(px-schieb.px,py-schieb.py)>9){schieb.an=true;schieb.py=py;schieb.y=w.blick.y;reise=null;zielY=null}if(!schieb.an)return;const t=performance.now(),d=Math.max(1,t-schieb.lt)/1000;schieb.v+=((py-schieb.ly)/w.px/d-schieb.v)*Math.min(1,d*22);schieb.lt=t;schieb.ly=py;w.blick.y=grenze(schieb.y+(py-schieb.py)/w.px);frei=1});
function los(e){if(!e.isPrimary||!schieb)return;const q=schieb;schieb=null;if(q.an){schwung=performance.now()-q.lt<70?kl(q.v,-45,45):0;return}if(e.type==='pointerup'&&!q.halt&&performance.now()-q.t<600){if(q.knopf){/* Der Handybrowser zieht den Finger gern zum nächsten Schild: Liegt dort ein Fund, gilt der */if(!sammle(q.px,q.py))q.knopf()}else getippt(q.px,q.py)}}
addEventListener('pointerup',los);addEventListener('pointercancel',los);addEventListener('pointercancel',()=>{dorfTipp=null});cv.addEventListener('wheel',e=>{if(vor||film)return;if(imDorf){w.ort.rolleAuf(w.ort.rolle+e.deltaY*.01);return}w.blick.y=grenze(w.blick.y-e.deltaY*.012);frei=1;zielY=null},{passive:true});
addEventListener('keydown',e=>{if(e.key==='Escape'&&blattArt)blattZu()});
// Ader antippen: Die Goblins dort hacken eine Weile doppelt so schnell
function anfeuern(m){if(m.kalt>=1){text('Aufgetaut!',w.X(m.i),w.Y(m.i)+.5,'we');spiel('ding',1.3,.5)}m.kalt=0;if(m.froh<=0)quak(340,3);m.froh=10;m.hieb=1;{const q=K.sperre(S);if(q&&q.e===(m.i/W|0)){const x=K.tippe(S);if(x)text('+'+x,w.X(m.i),w.Y(m.i)+.4,'klein')}}schlag(130,.4,.12);w.hacken(w.X(m.i),w.Y(m.i),sagSchicht(m.i),5)}
// Funde: ab und zu glitzert Gold in einem offenen Stollen, der gerade zu sehen ist
const funde=[];let fundT=9;function sammle(px,py){let b=null,bd=34;for(const a of funde){const[x,y]=w.schirm(w.X(a.i),w.Y(a.i)-.15,0),d=Math.hypot(x-px,y-py);if(d<bd){bd=d;b=a}}if(!b)return false;funde.splice(funde.indexOf(b),1);if(K.artVon(S.D.berg)===3){const x=K.tippe(S,12);if(x){text('+'+zahl(x)+' Erz',w.X(b.i),w.Y(b.i)+.5,'we');spiel('pop',.7,.9);spiel('ding',1.3,.6);w.hacken(w.X(b.i),w.Y(b.i),0,10);knoepfe();return true}}const g=K.fund(S),x=w.X(b.i),y=w.Y(b.i);K.tippe(S,4);text('+'+zahl(g),x,y+.4);spiel('ding',1.1,.8);for(let j=0;j<5;j++)w.fliege('m',x+(R()-.5)*.4,y,j*.05,()=>{S.gold+=g/5;S.gesamt+=g/5;geld(1);spiel('pop',1.2+j*.06,.35)});return true}
function funden(dt){for(let j=funde.length-1;j>=0;j--)if((funde[j].t+=dt)>funde[j].l)funde.splice(j,1);if(vor||film||!S.minen.length||(fundT-=dt)>0||funde.length>1)return;fundT=(6+R()*6)/(K.hat(S,'g4')?2:1)/(K.artVon(S.D.berg)===3?2:1);const L=[...w.netz].filter(i=>i>W&&(i/W|0)<31&&!S.minen.some(m=>m.i===i)&&!funde.some(a=>a.i===i)&&Math.abs(w.Y(i)-w.blick.y)<w.sichtH*.28);if(L.length)funde.push({i:L[R()*L.length|0],t:0,l:13})}
const oben=()=>w.sichtH*.12,grenze=y=>kl(y,-H+w.sichtH*.40,oben());

// ---------- Dorf, Mannschaft, Kaufen ----------
let blattHaus='lore',hilf=-1,reise=null,zielY=null,blattArt=null,halt=0;const BL=$('blatt'),BI=$('blattinhalt');
const wackel=e=>{e.classList.remove('nein');void e.offsetWidth;e.classList.add('nein')};
const muenz='<i class="mu"></i>',kaufknopf=(a,p,wort)=>`<button class="kauf${S.gold>=p?' da':''}" data-a="${a}"><small>${wort}</small><span>${muenz}${zahl(p)}</span></button>`;
const vergleich=(a,b)=>`<em>${a}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M13 6l6 6-6 6"/></svg><b>${b}</b></em>`;
// Jede Zeile: Bild, Name, Zahl vorher und nachher. Keine Sätze
// Ein Haus antippen zeigt nur dieses Haus
const NUTZEN={lore:'Gold',schmelze:'Gold',bier:'Goblins hacken',schmied:'Dein Tipp',huette:'Goblins je Ader',schatz:'Funde und Lager',hort:'Gold'};
function hausBringt(h){const P=K.danach(S,h),pr=x=>'+'+Math.round(x*100)+' %',n=K.stufeVon(S,h);return h==='bier'?[pr(.08*n),pr(.08*n+.08)]:h==='schmied'?[zahl(K.tippErz(S)),zahl(K.tippErz(P))]:h==='huette'?[K.platz(S),K.platz(P)]:h==='schatz'?[pr(.25*n),pr(.25*n+.25)]:['+'+dez(K.gesamt(S))+'/s','+'+dez(K.gesamt(P))+'/s']}
function dorfBlatt(){const h=blattHaus,p=K.preis(S,h),n=K.stufeVon(S,h);return`<header><h2>${K.HAUS[h].n}</h2></header><div class="haus"><img alt="" src="${bilder[h]}"><div><h3>${NUTZEN[h]}</h3>${vergleich(...hausBringt(h))}<small class="st">Stufe ${n}</small></div></div><button class="gross kauf_${S.gold>=p?'':' arm'}" data-a="${h}">${n?'Ausbauen':'Bauen'} <i class="mu"></i>${zahl(p)}</button>`}
const RUNE='<svg class="ru" viewBox="0 0 24 24"><path d="M5 21L4 9l5-6h7l4 7-1 11z" fill="#6f7f94" stroke="#1c1016" stroke-width="2.200" stroke-linejoin="round"/><path d="M9 17V8l6 4.500L9 15" fill="none" stroke="#a8f0ff" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// Forschungsbaum: drei Äste, von oben nach unten. Auf jedem Knopf stehen Bild, Zahl und Runenpreis, ein Tipp kauft
// Zu sehen sind je Ast nur das Erforschte und die zwei nächsten Stufen
function forschBlatt(){const BI_={g:['','dyn','goblin','e0','hacke1','a_winde','goblin','hacke2','goblin'],m:['goblin','goblin','chef','goblin','bett','goblin','goblin','goblin','goblin'],o:['lore','schmelze','e1','','e3','','schmelze','','']};
 let h=`<header><h2>Forschung</h2></header><p class="sum runen">${RUNE}<b>${S.D.runen}</b><span>Etage fertig +1, Drache +5</span></p><div class="liste"><div class="baum">`;
 for(const a in K.FORSCH){h+='<div>';let n0=1;while(n0<K.REIHEN&&K.hat(S,a+n0))n0++;for(let n=1;n<=Math.min(K.REIHEN,n0+1);n++){const k=a+n,b=BI_[a][n-1],oft=n===K.REIHEN,x=K.stufen(S,k),da=x&&!oft,frei=K.kannForsche(S,k),D=K.FORSCH[a][n],p=K.runenpreis(S,k);h+=`<button class="kn${da?' hat':frei?S.D.runen>=p?' geht':' frei':' zu_'}" data-a="F${k}" aria-label="${D[0]} ${D[1]}, ${da?'erforscht':p+' Runen'}"><span class="wert">${b?`<img alt="" src="${b[0]==='e'&&b.length<3?bilder.erz[+b[1]]:bilder[b]}">`:muenz}<b>${D[1]}</b></span><span>${D[0]}${oft&&x?' '+(x+1):''}</span><i class="pr">${da?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l5 5 9-11"/></svg>':RUNE+p}</i></button>`}h+='</div>'}return h+'</div></div>'}
// Ein Knopf erscheint erst, wenn das Gold reicht. Vorher steht dort nur der Preis
const leise=(a,p,wort)=>S.gold>=p?kaufknopf(a,p,wort):`<i class="fertig rechts">${wort}<br>${zahl(p)} Gold</i>`;
function leuteBlatt(){const L=K.leute(S);const Z=[['hacke1',L.graben,'graben neue Stollen'],['goblin',L.hacken,'hacken an den Adern'],['lore',L.tragen,'tragen das Erz nach oben'],['chef',L.wachen,L.wachen===1?'ist Vorarbeiter':'sind Vorarbeiter']];
 let h=`<header><h2>${L.alle} Goblins</h2></header><div class="zaehler">${Z.map(([b,n,t],i)=>`<button data-a="t${i}" data-h="${n} ${t}" aria-label="${n} ${t}"${hilf===i?' class="an"':''}><img alt="" src="${bilder[b]}">${n}</button>`).join('')}</div><div class="liste">`;const u=K.umbauRat(S);
 if(u)h+=`<div class="zeile neu"><img alt="" src="${bilder[u.a]}"><div><h3>${K.UMBAU[u.a][0]} <small>statt Etage ${K.ETAGEN.indexOf(u.e)+1}</small></h3>${vergleich('+'+dez(K.einkommen(S))+'/s','+'+dez(u.dann)+'/s')}</div>${kaufknopf('u'+u.a+u.e,u.p,'Umbauen')}</div>`;
 K.ETAGEN.forEach((e,n)=>{const A=K.adern(S,e);if(S.um[e]){const u=K.UMBAU[S.um[e]];h+=`<div class="zeile et" data-e="${e}"><div><h3>${u[0]}</h3><em>${u[1]}</em></div><img alt="" src="${bilder[S.um[e]]}"></div>`;return}if(!A.length)return;const eis=A.filter(m=>m.kalt>=1).length;const f=K.fehlt(S,e),p=K.vorpreis(S,e),g=A.reduce((s,m)=>s+K.abbau(S,m),0);
  h+=`<div class="zeile et" data-e="${e}"><div><h3>Etage ${n+1} <small>+${dez(g)}/s${eis?', '+eis+' zugefroren':''}</small></h3><div class="erze">${A.map(m=>`<span><img alt="${ERZN[m.t]}" src="${bilder.erz[m.t]}">${m.l}</span>`).join('')}</div></div>${S.vor[e]?`<i class="chef"><img alt="Vorarbeiter" src="${bilder.chef}"></i>`:f?`<i class="fertig">noch ${f} ${f>1?'Adern':'Ader'}</i>`:leise('v'+e,p,'Vorarbeiter')}</div>`});
 return h+'</div>'}
let blattAlt='',aufT=0;function blattNeu(sofort){if(halt&&!sofort)return;const h={dorf:dorfBlatt,forschung:forschBlatt,leute:leuteBlatt}[blattArt]();if(h===blattAlt)return;const l=BI.querySelector('.liste'),y=l?l.scrollTop:0;blattAlt=h;BI.innerHTML='<button class="griff" data-a="zu" aria-label="Schließen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'+h;const m=BI.querySelector('.liste');if(m)m.scrollTop=y}
function blattAuf(a,z){if(vor||film)return;schieb=null;schwung=0;reise=null;blattArt=a;if(z)blattHaus=z;blattAlt='';halt=0;aufT=performance.now();hilf=-1;BL.hidden=$('dunkel').hidden=false;document.body.classList.add('blatt');blattNeu(1);spiel('tap');knoepfe()}
function blattZu(){if(!blattArt)return;blattArt=null;BL.hidden=$('dunkel').hidden=true;document.body.classList.remove('blatt');spiel('tap',.9);knoepfe()}
$('dunkel').addEventListener('click',()=>{if(performance.now()-aufT>350)blattZu()});
BL.addEventListener('pointerdown',()=>{halt=1});for(const t of['pointerup','pointercancel'])addEventListener(t,()=>{if(halt)setTimeout(()=>{halt=0},60)});
// Ein Haus ist gewachsen. Steigt damit der Rang, gibt es Runen und ein neues Haus oder neuen Schmuck
let altRang=K.rang(S);
function hausFertig(a){const o=ortVon(a),[x,z]=w.ort.PLATZ[o],r=K.rang(S);w.ort.haus(o,hausstufe(a),true);spiel('brick',.8,.9);ton('holz',.8);jubel=1.4;schlag(80,.8,.3);if(z>w.ort.rolle+2.6||z<w.ort.rolle-9)w.ort.rolleAuf(z-1.2);
 text(K.HAUS[a].n+' '+K.stufeVon(S,a),x*.6,z-1.2,'mi');if(r>altRang){altRang=r;setTimeout(()=>{if(vor)return;w.ort.wachse(r);let neu=null;for(const k in K.HAUS){const h=hausstufe(k);if(h>=0&&!w.ort.haeuser[ortVon(k)]){w.ort.haus(ortVon(k),h,true);neu=k}}if(neu)w.ort.rolleAuf(w.ort.PLATZ[ortVon(neu)][1]-1.2);if(imDorf){text(K.rname(r)+'!',0,w.ort.rolle+1.2,'mi');setTimeout(()=>text((neu?'Neu: '+K.HAUS[neu].n+', ':'')+'+2 Runen',0,w.ort.rolle+3.4,'we lang'),650)}ton('jubel',.8);spiel('win',1,.5);jubel=2.2;store()},900)}}
// Der große Knopf im Dorf: das nächste Haus. Reicht das Gold nicht, klopft jeder Tipp Münzen aus der Schmelze
function dorfKnopf(){const z=K.dorfZiel(S),q=ZIEL.children,da=S.gold>=z.p,im=bilder[z.k],n=K.stufeVon(S,z.k),noch=da?'':dauert(z.p);ZIEL.classList.toggle('da',da);ZIEL.classList.remove('vorgemerkt');q[0].style.width=da?'0':Math.min(100,S.gold/z.p*100)+'%';if(q[1].dataset.s!==im){q[1].dataset.s=im;q[1].src=im}
 setz(q[2].firstChild,K.HAUS[z.k].n+' '+(n+1)+(noch?' in '+noch:''));const e=q[2].lastChild;e.firstChild.hidden=false;setz(e.lastChild,zahl(z.p));const r=K.rang(S),a=K.schwelle(r),b=K.schwelle(r+1);setz(RG.firstChild,K.rname(r));RG.lastChild.firstChild.style.width=(K.groesse(S)-a)/(b-a)*100+'%';if(blattArt)blattNeu()}
function dorfTippen(){if(blattArt)return;const z=K.dorfZiel(S);if(S.gold>=z.p){if(kaufe(z.k)){geld();store();knoepfe()}return}const t=performance.now();if(t-tippAn<70)return;tippAn=t;const g=K.tippGold(S);S.gold+=g;S.gesamt+=g;geld(1);w.ort.klirr();schlag(180,.3,.1);const[x,y]=w.ort.PLATZ.schmelze;text('+'+dez(g),x+(R()-.5),kl(y,w.ort.rolle-6,w.ort.rolle+3),'klein');knoepfe()}
const RG=document.createElement('div');RG.id='rang';RG.innerHTML='<b></b><i><s></s></i>';$('mitte').appendChild(RG);
function kaufe(a){const p=K.preis(S,a);if(p==null||!K.kaufe(S,a))return false;if(a!=='hacke'){hausFertig(a);return true}const haus={hacke:'schmiede',lore:'taverne',schmelze:'schmelze'}[a],t={hacke:['Spitzhacke!','Bohrer!'][S.hacke-1],lore:'Schneller!',schmelze:'Mehr Gold!'}[a];spiel('brick',.8,.9);ton('holz',.8);jubel=1.4;reise={t:0,haus,n:stufe[haus](),txt:t,x:{schmiede:-3,taverne:1.7,schmelze:3.2}[haus],tiefe:a==='hacke'?S.hacke:0};return true}
BI.addEventListener('click',e=>{if(performance.now()-aufT<350)return; // der Tipp, der das Blatt geöffnet hat, kauft nicht gleich etwas
 const b=e.target.closest('[data-a]'),et=e.target.closest('[data-e]');if(!b){if(et){const y=w.Y(+et.dataset.e*W);blattZu();frei=1;zielY=grenze(y-w.sichtH*.08)}return}const a=b.dataset.a;if(a==='zu'){blattZu();return}
 if(a[0]==='t'){hilf=hilf===+a[1]?-1:+a[1];blattNeu(1);spiel('tap');return}
 if(a[0]==='F'){if(K.forsche(S,a.slice(1))){spiel('ding',.8);ton('jubel',.5);w.ort.haus('runen',stufe.runen(),true);text(K.FORSCH[a[1]][+a[2]].join(' '),0,w.ort.rolle+3.4,'mi');store();blattNeu(1);knoepfe()}else{wackel(b);spiel('bump',1,.5)}return}
 if(a[0]==='u'){const E=+a.slice(5);if(!K.baueUm(S,E,a.slice(1,5))){wackel(b);spiel('bump',1,.5);return}blattZu();frei=1;zielY=grenze(w.Y(E*W)-w.sichtH*.06);spiel('brick',.8,.9);ton('holz',1);setTimeout(()=>{for(let c=0;c<W;c++)if(w.sicht[E*W+c]>.5)w.rauch(w.X(c),w.Y(E*W),.1,.4,0xc9ad86);text(K.UMBAU[S.um[E]][1],0,w.Y(E*W)+.9,'mi')},350);geld();store();return}
 let ok;if(a[0]==='v'&&a!=='vor'){const E=+a.slice(1);ok=K.stelleVor(S,E);if(ok){spiel('ding',.9);quak(200,5);jubel=1}}else ok=kaufe(a);if(!ok){wackel(b);spiel('bump',1,.5);return}geld();store();halt=0;blattNeu(1);knoepfe()});
tipp(LEUTE,()=>blattAuf('leute'));tipp(DORF,()=>insDorf());tipp(ZIEL,weiter);

// ---------- Das Dorf ----------
// Alle Berge liegen rundherum: antippen führt hinein. Es sind immer die drei zu sehen, bei denen man gerade ist
if(S.D.geg==null)S.D.geg=Math.floor(S.D.berg/3);
let neben=K.nebenher(S);const gegend=()=>S.D.geg==null?Math.floor(S.D.berg/3):S.D.geg,gruppe=()=>gegend()*3,offen=b=>b<=Math.min(S.D.max,S.D.gesehen||0);
const OS={};function tafel(id,klick){const e=document.createElement('button');e.className='os';e.hidden=true;e.innerHTML='<img alt="" hidden><b></b><span></span>';schwebt(e,()=>{if(!blattArt)klick()});document.body.appendChild(e);return OS[id]=e}
for(let n=0;n<3;n++)tafel('b'+n,()=>betrete(gruppe()+n));tafel('runen',()=>blattAuf('forschung'));
// Wegweiser in die Nachbargegend: Die Seite lädt neu und zeigt das Dorf dort
function reiseNach(g){if(vor||blattArt)return;S.D.geg=g;store();try{localStorage.setItem(SP+'.hier',JSON.stringify({t:Date.now(),dorf:true,geg:1}))}catch(e){}vor=true;spiel('tap');ton('holz',.8);$('lade').classList.remove('weg');setTimeout(()=>location.reload(),420)}
tafel('vorher',()=>reiseNach(gegend()-1));tafel('weiter_',()=>reiseNach(gegend()+1));
function insDorf(){if(imDorf||film||vor)return;auftrag=null;if(blattArt)blattZu();imDorf=true;document.body.classList.add('imdorf');schieb=null;reise=null;zielY=null;$('hand').hidden=true;spiel('tap',.9);quak(260,3);dorfAn();store()}
// Ein neuer Berg taucht aus dem Nebel auf, sobald man das Dorf sieht
function dorfAn(){tafelT=0;knoepfe();w.ort.rolleAuf(S.D.max>(S.D.gesehen||0)?-.6:.7,1);neben=K.nebenher(S);for(let n=0;n<3;n++)w.ort.nebel[n]=offen(gruppe()+n)?0:1;if(S.D.max>(S.D.gesehen||0)&&Math.floor(S.D.max/3)===gegend())setTimeout(()=>{if(!imDorf||vor)return;S.D.gesehen=S.D.max;tafelT=0;ton('tief',1.1,.8);ton('jubel',.6);jubel=2;const b=w.ort.BERG[S.D.max%3];text(K.bergname(S.D.max)+'!',b.x*.4,b.h+1,'mi');store()},900)}
function betrete(b){if(!imDorf||vor||blattArt)return;if(!offen(b)){spiel('bump',1,.5);wackel(OS['b'+b%3]);return}spiel('tap');ton('holz',.8);if(b===S.D.berg){imDorf=false;document.body.classList.remove('imdorf');frei=0;knoepfe();store();return}
 // Jede Mine hat ihr eigenes Gestein, dafür lädt die Seite neu und macht drinnen weiter
 S=K.wechsle(S,b);S.D.geg=Math.floor(b/3);imDorf=false;store();try{localStorage.setItem(SP+'.hier',JSON.stringify({t:Date.now(),neu:1}))}catch(e){}vor=true;$('lade').classList.remove('weg');setTimeout(()=>location.reload(),420)}
let tafelT=0;function tafeln(dt){const da=imDorf&&!vor,g=gruppe(),gz_=da?$('geld').getBoundingClientRect().bottom+44:0;if((tafelT-=dt)<0){tafelT=.3;for(let n=0;n<3;n++){const e=OS['b'+n],b=g+n,o=offen(b),v=o?K.verdienst(S,b):0;e.classList.toggle('dunst',!o);e.classList.toggle('jetzt',o&&b===Math.min(S.D.max,S.D.gesehen||0));setz(e.children[1],o?K.bergname(b):'?');setz(e.lastChild,v?'+'+dez(v)+'/s':'');e.setAttribute('aria-label',o?K.bergname(b)+' betreten':'Noch im Nebel')}
  setz(OS.vorher.children[1],gegend()?'‹ '+K.gegend(gegend()-1):'');setz(OS.weiter_.children[1],K.gegend(gegend()+1)+' ›');OS.weiter_.classList.toggle('jetzt',S.D.max>(S.D.gesehen||0));
  OS.runen.classList.toggle('jetzt',forschbar());const r=OS.runen.children[1];if(r.dataset.t!==''+S.D.runen){r.dataset.t=''+S.D.runen;r.innerHTML=RUNE+S.D.runen}OS.runen.setAttribute('aria-label','Forschung, '+S.D.runen+' Runen')}
 for(const k in OS){const e=OS[k],gz=k==='vorher'||k==='weiter_',z_=da&&(!gz||(k==='vorher'?gegend()>0:Math.floor(S.D.max/3)>gegend()));if(e.hidden===z_)e.hidden=!z_;if(!z_)continue;if(gz){e.style.transform=`translate(${k==='vorher'?12:innerWidth-e.offsetWidth-12}px,${$('geld').getBoundingClientRect().bottom+44}px)`;continue}let p;if(k[0]==='b'&&k.length===2){const[x,y,z]=w.ort.tor(w.ort.BERG[+k[1]]);p=w.ort.schirm(x,-.1,z+.75)}else{const[x,z]=w.ort.PLATZ[k];p=w.ort.schirm(x,-.05,z+(k==='runen'?.95:1.6))}const l=e.offsetWidth/2;e.style.transform=`translate(${kl(p[0],l+6,innerWidth-l-6)-l}px,${p[1]<(gz_+30)?-200:p[1]}px)`}}
// Auch das Haus oder der Berg selbst lässt sich antippen
addEventListener('pointerup',e=>{const q=dorfTipp;dorfTipp=null;if(!q||q.an||!imDorf||vor||blattArt||e.type!=='pointerup'||Math.hypot(e.clientX-q[0],e.clientY-q[1])>10)return;if(q[3]){q[3]();return}let b=null,bd=1;for(let n=0;n<3;n++){const m=w.ort.BERG[n],[x,y]=w.ort.schirm(m.x,m.h*.42,m.z),r=Math.abs(w.ort.schirm(m.x+m.r,m.h*.42,m.z)[0]-x)*1.05,d=Math.hypot(q[0]-x,q[1]-y)/r;if(d<bd){bd=d;b=()=>betrete(gruppe()+n)}}
 for(const k of[...Object.keys(K.HAUS),'runen']){const o=ortVon(k);if(k!=='runen'&&!K.steht(S,k))continue;const[hx,hz]=w.ort.PLATZ[o],[x,y]=w.ort.schirm(hx,.7,hz),d=Math.hypot(q[0]-x,q[1]-y)/58;if(d<bd){bd=d;b=()=>k==='runen'?blattAuf('forschung'):blattAuf('dorf',k)}}if(b&&bd<.5){b();return}const t=w.ort.stups(q[0],q[1],{drachen:S.D.drachen});if(t){({drache:()=>{schlag(70,.9,.4);ton('tief',1.3,.5)},kessel:()=>spiel('pop',.6,.8),schwein:()=>quak(520,3),goblin:()=>quak(300,2)})[t]();return}if(b)b()});
function dorfSchritt(dt){const g=gruppe(),L=[0,1,2];w.dorfBild(dt,{offen:L.map(n=>offen(g+n)?1:0),foerdert:L.map(n=>offen(g+n)&&K.verdienst(S,g+n)>0?1:0),drachen:S.D.drachen,leute:K.leute(S).alle,jubel,schmelze:S.schmelze,zeug:S.D.max?2:S.hacke})}

// ---------- Finale ----------
const FB={wach:0,bruell:0};
function finale(){daheim=false;heimT=heimweg=0;film={t:0,stufe:0};document.body.classList.add('film');plan=null;gewaehlt=null;schwung=0;spiel('win',.9);store()}
function filmen(dt){film.t+=dt;const t=film.t;w.blick.y+=((film.stufe<3?-33.2:oben()-1)-w.blick.y)*Math.min(1,dt*(film.stufe<3?2.6:2.3));w.blick.zoom+=((film.stufe<3?1.25:1)-w.blick.zoom)*Math.min(1,dt*2);
 if(film.stufe===0&&t>1.8){film.stufe=1;FB.wach=1;ton('tief',1,.8);quak(380,5)}
 if(film.stufe===1&&t>3.1){film.stufe=2;FB.bruell=1;for(let i=0;i<5;i++)setTimeout(()=>schlag(48+i*6,1.1,.6),i*170);w.ruettel(.8)}
 if(film.stufe===2){w.ruettel(.45);if(R()<.7)w.feuer(-2.6+R()*4,-33.4+R()*1.5,2);if(t>4.3){film.stufe=3;FB.bruell=.3;russ=9;const L=K.laufe([...w.sicht].map(x=>x>.5),pfad[Math.round(s)],4)||[4];pfad=L;s=0;film.v=L.length/2.6;quak(420,6)}}
 if(film.stufe===3){s=Math.min(pfad.length-1,s+dt*film.v);const[x,y]=ort(s-3);if(R()<.8)w.feuer(x,y,2);w.blick.y=Math.max(w.blick.y,Math.min(oben()-1,ort(s)[1]));if(s>=pfad.length-1){film.stufe=4;film.t4=t;schlag(55,1.4,.9);ton('jubel',1);w.ruettel(.7);w.feuer(0,.4,26);w.muenzen(0,.5,60,6);{const g=Math.round(K.einkommen(S)*20);for(let j=0;j<10;j++)w.fliege('m',R()-.5,1,.3+j*.08,()=>{S.gold+=g/10;S.gesamt+=g/10;geld(1)})}FB.bruell=0;store()}}
 if(film.stufe===4){jubel=1;w.blick.y+=(oben()-1-w.blick.y)*Math.min(1,dt*3);if(t-film.t4>2.8&&$('ende').hidden){const m=Math.max(1,Math.round(S.zeit/60));$('etext').textContent=`Gold ×${K.hat(S,'o5')?4:3} und 5 Runen`;$('ende').hidden=false}}}
$('weiter').onclick=()=>{$('ende').hidden=true;film=null;pfad=[4];s=0;daheim=true;document.body.classList.remove('film');FB.wach=1;folge=oben()-1;w.blick.zoom=1;spiel('tap');knoepfe()};
$('neu').onclick=()=>{$('weiter').onclick();insDorf()};

// ---------- Vormachen ----------
let lehrt=S.zuege===0,lt=0;
// Die Hand zeigt von oben auf den Knopf, bis zum ersten Mal gegraben wurde
function lehre(dt){const h=$('hand');if(!lehrt||vor||imDorf||film||blattArt||schieb&&schieb.an){h.hidden=true;return}lt+=dt;const r=ZIEL.getBoundingClientRect(),q=Math.abs(Math.sin(lt*3.2));h.hidden=false;h.style.transform=`translate(${r.left+r.width/2-52}px,${r.top-78-q*12}px) rotate(180deg)`}

// ---------- Schleife ----------
let obenT=0,obenSumme=0,vt=1,rt=0,zielR=[180,30],st=8,lz=0;// Wird es dem Gerät zu viel, rechnet es das Bild etwas gröber statt zu ruckeln
let traege=0,fein=2;function bild(t){requestAnimationFrame(bild);const roh_=(t-lz)/1000||0,dt=Math.min(.05,roh_);lz=t;if(!vor&&roh_<.3){traege=traege*.985+(roh_>.022?1:0)*.015;if(traege>.45&&fein>1.2){fein-=.4;traege=0;w.feiner(Math.min(fein,devicePixelRatio||1))}}zeit+=dt;lauf(dt)}
function lauf(dt){if(!vor){if(neben){S.gold+=neben*dt;S.gesamt+=neben*dt}for(const a of K.betrieb(S,dt,zu)){const auf=!imDorf&&w.schirm(0,1.1,0)[1]>135&&!film;if(auf){w.fliege('m',0,.5,0,()=>spiel('pop',1.2,.2));obenSumme+=a.g}geld(1)}if((obenT-=dt)<0&&obenSumme&&!imDorf){obenT=.9;text('+'+dez(obenSumme),0,1.1);obenSumme=0}funden(dt);geld();if((vt-=dt)<0){vt=1;{const q=K.sperre(S),e=q?q.e:99;if(riegelE!=null&&e>riegelE&&!film){const n=K.ETAGEN.indexOf(riegelE)+1;if(!imDorf){text('Etage '+n+' geschafft!',0,w.Y(riegelE*W)+1.9,'mi');w.hacken(0,w.Y((riegelE+1)*W),sagSchicht(riegelE*W),22);w.ruettel(.25);planT=0}ton('jubel',.8);spiel('win',1,.5);jubel=1.4;store()}riegelE=e}for(const e of K.runen(S,zu)){if(e==='d'||imDorf)continue;text('+1 Rune',0,w.Y(e*W)-.2,'mi');spiel('ding',.7);jubel=1;store()}for(const m of K.vorarbeit(S)){m.hieb=1;w.hacken(w.X(m.i),w.Y(m.i),sagSchicht(m.i),4)}}if((rt-=dt)<0){rt=.3;neben=K.nebenher(S);const e=K.einkommen(S)+neben;setz($('rate'),e?'+'+dez(e)+'/s':'');knoepfe();const r=$('geld').getBoundingClientRect();zielR=[r.left+22,r.top+22]}if((st-=dt)<0){st=8;store()}}schritt(dt);wetter(dt);russ-=dt;jubel-=dt;tafeln(dt);if(imDorf){lehre(dt);dorfSchritt(dt);return}
 const B={S,goblins:[],minen:[],last:[],funde,striche:[],huepf:new Map(),rot:null,graebt,wach:FB.wach,bruell:FB.bruell};B.zielPx=zielR;
 if(film)filmen(dt);else{
  // Kamera: folgt dem Ziel des letzten Strichs, steht still, solange gemalt wird
  if(schwung){w.blick.y=grenze(w.blick.y+schwung*dt);schwung*=Math.exp(-dt*2.6);if(Math.abs(schwung)<.15)schwung=0}
  else if(reise){const q=reise;q.t+=dt;if(q.t<1.7&&!blattArt)w.blick.y+=((oben()-3)-w.blick.y)*Math.min(1,dt*7);if(!q.gebaut&&q.t>.25){q.gebaut=true;w.haus(q.haus,q.n,true);schlag(80,.8,.3);ton('holz',1);const z=q.haus==='taverne'?-6:-2.7;for(let j=0;j<10;j++)w.rauch(q.x+(R()-.5)*2,.3+R()*1.4,z+1.6,.28+R()*.2,0xc9ad86);text(q.txt,q.x*.6,2.6,'gr')}
   if(q.tiefe&&q.t>1.7){if(blattArt)blattZu();const z=[0,-13.5,-24.5][q.tiefe];w.blick.y+=(z-w.blick.y)*Math.min(1,dt*3.2);if(!q.da&&q.t>3){q.da=1;text('Neue Tiefe!',0,z+3,'gr');ton('tief',.8);w.ruettel(.35)}if(q.t>4.6){reise=null;folge=grenze(z)}}else if(!q.tiefe&&q.t>1.7)reise=null}

  else if(!vor){const z=frei&&zielY!=null?zielY:frei?null:folge;if(z!=null)w.blick.y+=(z-w.blick.y)*Math.min(1,dt*(frei?6:3));if(frei&&zielY!=null&&Math.abs(zielY-w.blick.y)<.05)zielY=null}
  else w.blick.y=folge}
 if(schieb)zielY=null;
 // Umgebaute Etagen: füttern, schlafen, schmieden
 for(const e in S.um)for(const c of[1,3,5,7]){if(w.sicht[e*W+c]<.5)continue;const a=S.um[e],y=w.Y(e*W)-.47,x=w.X(c),n=+e+c;if(a==='bett')B.goblins.push({x:x+.36,y:y+.24,z:-.62,dreh:0,kipp:1.5,gang:zeit*1.6+c,geht:false,schlag:null,nr:n,zeug:0,s:.74});else if(c%4===3)B.goblins.push({x:x+(a==='werk'?-.42:.4),y,z:-.45,dreh:a==='werk'?.85:-.6,gang:zeit*3+c,geht:false,schlag:.5+.5*Math.sin(zeit*(a==='werk'?6:2.4)+n),nr:n,zeug:a==='werk'?1:0,s:.85})}
 // Vorarbeiter stehen am Eingang ihrer Etage
 for(const e in S.vor)if(!S.um[e]){const A=K.adern(S,+e);if(!A.length)continue;const m=A[Math.floor(zeit/7+ +e)%A.length],x=w.X(m.i),r=x>0?1:-1;B.goblins.push({x:x-r*1.02,y:w.Y(+e*W)-.47,z:-.2,dreh:r*.8,gang:zeit*3+ +e,geht:false,schlag:null,nr:+e,zeug:'h',arm:-1.5+Math.abs(Math.sin(zeit*3.2+ +e))*.7,chef:1,s:1.1})}
 // Striche
 if(akt)B.striche.push({w:akt.weg.slice(Math.max(0,k-1)),da:1});for(const r of reihe)B.striche.push({w:r.weg,da:1});
 if(!film&&!vor){planen(dt);if(plan&&!reise&&!akt&&!reihe.length){const an=gewaehlt!=null;B.striche.push({w:plan.weg,da:plan.da||auftrag==='g',ziel:1});B.huepf.set(plan.ziel,1);if(an)for(const e of plan.R.E.flat())if(e.bumm)(B.rot=B.rot||[]).push(...e.bumm)}}lehre(dt);
 // Trupp
 const n=4+S.hacke;for(let j=0;j<n;j++){const J=jitter[j],q=s-j*(akt?.42:.5),[x,y,dx,dy]=ort(q),laeuft=!daheim&&(heimweg||wartZ!=null&&!akt&&s<pfad.length-1||phase==='gehen'&&akt||film&&film.stufe===3)&&q>0||akt&&s<pfad.length-1,vorn=graebt&&j<Math.max(3,n*.5);const eng=q<0?(-q)*.3*(j%2?1:-1):0;const zx=akt&&akt.weg[k]!=null&&graebt?w.X(akt.weg[k])-x:dx;J.d=Math.abs(zx)>.1?Math.sign(zx):J.d;J.r=(J.r||0)+(J.d-(J.r||0))*Math.min(1,dt*10);J.p+=dt*(laeuft?10:jubel>0?9:2.2+j%3);
  if(daheim&&!film){const a=n<2?0:j/(n-1),v=j%2;B.goblins.push({x:-1.0-a*1.75,y:.07,z:-.95+v*.62,dreh:(a<.5?-.7:.7)*(v?1.6:1),gang:J.p*(jubel>0?1:.4),geht:false,schlag:null,nr:j,zeug:'h',sitz:1,russ:russ>0,jubel:jubel>0||Math.sin(zeit*.6+j*1.9)>.95});if(!j)B.lager=[-1.87,.07,-.62];continue}
  B.goblins.push({x:kl(x+J.x+kl(eng,-.3,.3),-4.4,4.4),y:y-.47+(dy&&!laeuft?0:0),z:J.z,dreh:laeuft||graebt?J.r:J.r*.45,gang:J.p,geht:laeuft,schlag:vorn?.5+.5*Math.sin(schlagT*Math.PI*2.4+j*1.3):null,nr:j,zeug:S.hacke,russ:russ>0,jubel:jubel>0&&!graebt})}
 // Betrieb: Hauer an der Ader, ein Träger zwischen Ader und Schacht
 for(const m of S.minen){if(zu.has(m.i))continue;m.hieb=Math.max(0,(m.hieb||0)-dt*4);B.minen.push(m);const x=w.X(m.i),y=w.Y(m.i),froh=m.froh>0,z=zeit*(froh?1.5:.85);
  for(let j=0;j<Math.min(4,m.l);j++){const q=j%2?1:-1;B.goblins.push({x:x+q*(.38-(j>1?.1:0)),y:y-.47,z:-.55+(j>1?.38:0),dreh:-q*.85,gang:z*3+j*2,geht:false,schlag:.5+.5*Math.sin(z*4.6+m.i+j*1.7+(m.hieb||0)*1.6),nr:m.i+j,zeug:S.hacke,s:.82,kalt:m.kalt>=1})}
  const k='ksar'[m.t],L=m.w;if(m.x>0&&L){const hin=m.x<1,q=(hin?m.x:2-m.x)*(L.length-1),i=Math.min(L.length-1,Math.floor(q)),a=L[i],b=L[Math.min(L.length-1,i+1)],t=q-i,px=w.X(a)+(w.X(b)-w.X(a))*t,py=w.Y(a)+(w.Y(b)-w.Y(a))*t,dx=(w.X(b)-w.X(a))*(hin?1:-1),d=Math.sign(dx);
   B.goblins.push({x:px-d*.2,y:py-.47,z:-.12,dreh:d||.2,gang:zeit*(6.6+S.lore*1.6)+m.i,geht:true,schlag:null,nr:m.i+7,zeug:'h',arm:S.lore>0&&d!==0?-1.35:hin?-2.9:null,beide:S.lore>0&&d!==0||hin,s:.92});const karre=S.lore>0&&d!==0;if(karre)B.last.push({k,x:px+d*.32,y:py-.47,z:-.1,s:hin?.62:0,karre:1});else if(hin)B.last.push({k,x:px,y:py+.36,z:-.1,s:.6})}}
 schilder(dt);
 w.blick.x=0;w.lampe&&w.lampe(...ort(s));w.bild(dt,B)}
// Schilder liegen im Fels unter der Ader, nie über dem Stollen. Höchstens eines für einen Goblin und eines für einen Vorarbeiter, das lohnendste im Bild.
// Hat eine Etage einen Vorarbeiter, macht er das selbst. Sein eigenes Schild hängt über der fertigen Etage
const tags=new Map();let gut=new Set(),gutT=0;
function schild(k,bild,name,klick){const e=document.createElement('button');e.className='tag';e.setAttribute('aria-label',name);e.innerHTML='<img alt="" src="'+bild+'"><span></span>';schwebt(e,klick);document.body.appendChild(e);const t={e,b:0,p:-1,an:true};tags.set(k,t);return t}
function schilder(dt){if((gutT-=dt)<0){gutT=.2;const L=[];for(const m of S.minen){const p=K.goblinpreis(S,m);if(p!=null&&S.gold>=p&&!zu.has(m.i)&&!S.vor[m.i/W|0])L.push([p/K.ERZ[m.t].w,m,p])}
  L.sort((a,b)=>a[0]-b[0]);gut=new Map();for(const[,m,p]of L){if(gut.size)break;const y=w.schirm(0,w.Y(m.i)-.98,0)[1];if(y>110&&y<innerHeight-100)gut.set(m.i,p)}let chefs=0;
  for(const e of K.ETAGEN){const p=K.vorpreis(S,e);const y=w.schirm(0,w.Y(e*W)+.98,0)[1];if(!chefs&&p!=null&&S.gold>=p&&y>110&&y<innerHeight-100&&!S.minen.some(m=>(m.i/W|0)===e&&zu.has(m.i))){gut.set('v'+e,p);chefs=1}}}
 etagen();
 const aus=reise||blattArt||vor||film;for(const[k,t]of tags)if(t.an&&(aus||!gut.has(k))){t.an=false;t.e.hidden=true}if(aus)return;
 for(const[k,p]of gut){let t=tags.get(k);const chef=typeof k==='string',i=chef?+k.slice(1)*W+K.SCHACHT:k;
  if(!t)t=chef?schild(k,bilder.chef,'Vorarbeiter einstellen',()=>{if(!K.stelleVor(S,i/W|0))return;gutT=0;spiel('ding',.9);quak(200,5);w.rauch(w.X(i),w.Y(i),.2,.3);text('Holt jetzt gratis Goblins!',0,w.Y(i)+.9,'we');geld();store()}):schild(k,bilder.goblin,'Goblin einstellen',()=>{const m=S.minen.find(m=>m.i===k);if(!m||!K.stelleEin(S,m))return;gutT=0;spiel('pop',.9);quak(320,3);m.hieb=1;m.froh=Math.max(m.froh,3);w.hacken(w.X(k),w.Y(k),sagSchicht(k),8);text('+'+dez(K.abbau(S,m)/m.l)+'/s',w.X(k),w.Y(k)+.6,'we');geld();store()});
  if(!t.an){t.an=true;t.e.hidden=false}if(t.p!==p){t.p=p;t.e.lastChild.textContent=zahl(p);t.b=t.e.offsetWidth/2}
  const[x,y]=w.schirm(w.X(i)+(chef?1.5:0),w.Y(i)+(chef?.98:-.98),0);t.e.style.transform=`translate(${kl(x,t.b+6,innerWidth-t.b-6)-t.b}px,${y-16}px)`}}
// Etagen beschriften und im Kopf zeigen, wie weit der Berg erschlossen ist
const ES=K.ETAGEN.map((e,n)=>{const b=document.createElement('div');b.className='etage';b.textContent='Etage '+(n+1);b.hidden=true;document.body.appendChild(b);return b}),FO=$('fort');FO.firstChild.innerHTML='<i></i>'.repeat(9);let fortT=0,riegelE=null;
// Quer im Schacht hängt ein Brett: So viel Erz braucht die Etage noch, bis es tiefer geht
const RIEGEL=document.createElement('div');RIEGEL.id='riegel';RIEGEL.innerHTML='<div><i></i><img alt=""><b></b><u></u></div>';RIEGEL.hidden=true;document.body.appendChild(RIEGEL);
function riegeln(){const q=vor||film||imDorf?null:K.sperre(S),A=q?K.adern(S,q.e).filter(m=>!zu.has(m.i)):[];const y=q?w.schirm(0,w.Y(q.e*W)-1.22,0)[1]:0,da=!!A.length&&y>100&&y<innerHeight-86;if(RIEGEL.hidden===da)RIEGEL.hidden=!da;if(!da)return;const x=w.schirm(0,0,0)[0],E=RIEGEL.firstChild.children,b=bilder.erz[A[0].t];RIEGEL.style.transform=`translate(-50%,-50%) translate(${x}px,${y}px)`;E[0].style.width=Math.min(100,q.hat/q.soll*100)+'%';if(E[1].dataset.s!==b){E[1].dataset.s=b;E[1].src=b}setz(E[2],zahl(Math.min(q.hat,q.soll))+'/'+zahl(q.soll));const p=q.j+'/'+q.von;if(E[3].dataset.t!==p){E[3].dataset.t=p;E[3].innerHTML='<s class="an"></s>'.repeat(q.j)+'<s></s>'.repeat(q.von-q.j);E[3].setAttribute('aria-label',p+' Ausbauten')}}

function etagen(){riegeln();K.ETAGEN.forEach((e,n)=>{const b=ES[n],[x,y]=w.schirm(-1.42,w.Y(e*W)+.92,0),da=!vor&&!film&&w.sicht[e*W+K.SCHACHT]>.5&&y>100&&y<innerHeight-90;if(b.hidden===da)b.hidden=!da;if(da)b.style.transform=`translate(-50%,-50%) translate(${x}px,${y}px)`})
 if((fortT-=1)<0){fortT=15;let f=0;const hier=K.ETAGEN.reduce((a,e,n)=>Math.abs(w.Y(e*W)-w.blick.y)<Math.abs(w.Y(K.ETAGEN[a]*W)-w.blick.y)?n:a,0);K.ETAGEN.forEach((e,n)=>{const da=K.getragen(S,e);if(da)f++;const c=(da?'fertig':K.adern(S,e).length?'halb':'')+(n===hier&&w.blick.y<-1?' hier':'');if(FO.firstChild.children[n].className!==c)FO.firstChild.children[n].className=c});setz(FO.lastChild,S.ende?'Drache geschafft':f+' von 9 Etagen')}}
tipp(FO,()=>{if(!vor&&!film&&!imDorf)blattAuf('leute')});
function zurueck(){store();vor=true;nichtHier();if(parent!==window)parent.postMessage('spielkiste:home','*');else location.href='../index.html'}
// Der Pfeil geht immer nur eine Stufe zurück: Fenster zu, Mine zum Dorf, und erst im Dorf nach einer Rückfrage aus dem Spiel
function stufeZurueck(){if(blattArt){blattZu();return}if(film)return;if(!vor&&!imDorf){insDorf();return}if(!vor){$('raus').hidden=false;spiel('tap',.9);return}zurueck()}
$('raus').addEventListener('click',e=>{if(e.target.id==='rausja'){zurueck();return}if(e.target.id==='rausnein'||e.target.id==='raus'){$('raus').hidden=true;spiel('tap',.9)}});
$('back').onclick=stufeZurueck;if(window.Zurueck)Zurueck.an({tiefe:()=>1,schritt:zurueck});Sound.button($('snd'));
// Während man weg war, haben die Goblins auch an der Etage weitergearbeitet
function nachholen(){if(!S.da)return'';const v=K.sperre(S);K.schaffe(S,(Date.now()-S.da)/1000);const n=K.sperre(S);return v&&(!n||n.e>v.e)?'Etage '+(K.ETAGEN.indexOf(v.e)+1)+' ist geschafft!':''}
let verdient=0;function heim(){verdient=S.da?K.weg(S,(Date.now()-S.da)/1000):0;const et=nachholen();$('weg').hidden=!verdient;if(verdient)$('weg').innerHTML='Deine Goblins haben<br>'+zahl(verdient)+' Gold verdient.'+(et?'<br>'+et:'')}heim();{const b=$('bergname');b.hidden=true}
document.addEventListener('visibilitychange',()=>{if(vor)return;if(document.hidden)store();else{const g=S.da?K.weg(S,(Date.now()-S.da)/1000):0;nachholen();if(g){S.gold+=g;S.gesamt+=g;geld(1);text('+'+zahl(g),0,imDorf?3:w.blick.y+2,'gr')}S.da=Date.now()}});
$('los').onclick=()=>{vor=false;if(verdient){const g=verdient;S.gold+=g;S.gesamt+=g;text('+'+zahl(g),0,imDorf?3:w.blick.y+2,'gr');geld(1);store()}document.body.classList.remove('vor');$('start').hidden=true;spiel('tap');quak(280,4);jubel=1;if(imDorf)dorfAn();Sound.start&&Sound.start();knoepfe()};
addEventListener('resize',()=>{w.groesse()});addEventListener('pagehide',()=>{if(!fertigN&&!vor)store()});document.addEventListener('contextmenu',e=>e.preventDefault());
folge=S.zuege?Math.min(-w.sichtH*.10,w.Y(pfad[pfad.length-1])-w.sichtH*.10):-w.sichtH*.10;w.blick.y=folge;K.wege(S);document.body.classList.toggle('imdorf',imDorf);geld();knoepfe();
window.Berg={get S(){return S},w,funde,lauf,graben(L){const Q=K.grab(S,L);if(Q){for(const e of Q.E.flat())if(e.ader)zu.add(e.i);reihe.push({weg:L,R:Q});folge=Math.min(-w.sichtH*.10,w.Y(L[L.length-1])-w.sichtH*.10)}return Q},get ruhig(){return!akt&&!reihe.length&&!film},get film(){return film},get daheim(){return daheim},get plan(){return plan},get imDorf(){return imDorf},insDorf,betrete,geld,setS(f){f(S);for(const h in stufe){w.haus(h,stufe[h]());if(h!=='schmiede')w.ort.haus(h,stufe[h]())}knoepfe()}};
if(hier){const q=hier;vor=false;imDorf=!!q.dorf;document.body.classList.remove('vor');document.body.classList.toggle('imdorf',imDorf);$('start').hidden=true;if(verdient){S.gold+=verdient;S.gesamt+=verdient;geld(1)}knoepfe();if(imDorf)dorfAn();if(q.b&&(q.b==='leute')!==imDorf&&['leute','forschung'].includes(q.b))blattAuf(q.b);if(q.y!=null){w.blick.y=q.y;frei=1}
 // Frisch in einer Mine angekommen: Name und Regel des Bergs
 if(q.geg)setTimeout(()=>text(K.gegend(gegend())+'!',0,.4,'mi'),500);
 if(q.neu)setTimeout(()=>{text(K.bergname(S.D.berg),0,2.2,'mi');if(!S.minen.length)text(K.BERGE[K.artVon(S.D.berg)].satz,0,-3.4,'we lang')},500);
 addEventListener('pointerdown',()=>{Sound.start&&Sound.start()},{once:true})}
requestAnimationFrame(t=>{lz=t;bild(t);$('lade').classList.add('weg')});
// Die nächsten Ausbaustufen der Häuser schon auf dem Startbild bauen, sonst hakt es beim Kauf
{const L=[];for(let l=S.hacke+2;l<4;l++)L.push(['schmiede',l]);const f=()=>{const a=L.shift();if(a){w.vorbau(...a);setTimeout(f,120)}};setTimeout(f,500)}
})();
