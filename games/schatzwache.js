// Schatzwache: Ablauf, Klang und Bedienung. Gerechnet wird in schatzwache-kern.js, gezeichnet in schatzwache-welt.js.
(function(){
'use strict';
const $=q=>document.getElementById(q),K=TDKern,R=Math.random,kl=(x,a,b)=>x<a?a:x>b?b:x,ICH=(localStorage.getItem('spielkiste.profile')||'').replace(/"/g,''),ALT='spielkiste.schatzwache',SP=ALT+'.'+ICH,cv=$('cv'),ARTEN=Object.keys(K.TURM),TEST=location.hash.startsWith('#test');
// Bleibt über alle Partien: Erfahrung (erf), was jede Turmart gelernt hat (lehre), freie Türme (offen, davon gratis: aus der Fassung vor der Turmforschung), Forschung (f).
// Je Karte k: begonnene Partie (staende), Sterne (Bits wie K.sterne), Schwierigkeit (hs: -1, 0, 1), auf Schwer geschafft (krone). gesehen: Gegner, die schon vorgestellt sind. zier: bester Ausbau je Turmart, so stehen die Türme im Dorf
// Spielstand je Profil. Der Stand aus der Probezeit (ohne Profil) geht einmal an das Profil, das zuerst spielt, außer es ist schon weiter
const lies=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},weite=a=>a?Object.keys(a.sterne||{}).length*1e6+(a.erf||0):-1;
function nimmStand(){const a=lies(SP),p=TEST||!ICH?null:lies(ALT);if(!p||p.v!==2||p.weg)return a;const m=weite(p)>weite(a)?p:a;try{localStorage.setItem(SP,JSON.stringify(m));localStorage.setItem(ALT,JSON.stringify({...p,weg:1}))}catch(e){}return m}
let merk={v:2,k:0,staende:{},sterne:{},hs:{},pech:0,erf:0,lehre:{},offen:['bogen','kanone','eis'],gratis:[],f:[0,0,0],zier:{},alm:{},almNeu:[],gesehen:{},krone:{},schnell:false};try{const q=nimmStand(),a=q;if(a&&a.v===2&&!TEST){merk=Object.assign(merk,a);if(!a.staende){merk.gratis=a.offen.slice(3);if(a.stand)merk.staende[0]=a.stand;if(a.h){merk.hs[0]=a.h;merk.sterne[0]=1}delete merk.stand;delete merk.h}if(!a.bits)for(const k in merk.sterne)merk.sterne[k]=merk.sterne[k]>1?3:merk.sterne[k];merk.bits=1;if(!a.kurve)merk.erf=K.erfNeu(merk.erf||0);if(!a.gesehen){for(const k in merk.alm)if(!'goblin busch ballon'.includes(k))merk.gesehen[k]=1;for(const k in merk.hs)merk.hs[k]=Math.min(1,merk.hs[k]);for(const k in merk.staende)merk.staende[k].h=Math.min(1,merk.staende[k].h||0)}}}catch(e){}merk.kurve=1;if(location.hash==='#test')for(const a in K.ART)merk.gesehen[a]=1;
// level und max für die Startseite, stars zählt dort für den Rang, best entscheidet beim Abgleich zweier Geräte, welcher Stand weiter ist
const store=()=>{if(TEST)return;const n=Object.keys(merk.sterne).length;merk.level=merk.max=Math.min(K.KARTEN.length,n+1);merk.stars={};let z=0;for(const k in merk.sterne)z+=merk.stars[+k+1]=bits(merk.sterne[k]);merk.best=n*1e6+Math.round(merk.erf);
 try{localStorage.setItem(SP,JSON.stringify(merk))}catch(e){}if(parent!==window)parent.postMessage({t:'spielkiste:save',game:'schatzwache',save:JSON.parse(JSON.stringify(merk)),score:z},'*')},melde=()=>{if(parent!==window&&!TEST)parent.postMessage({t:'spielkiste:sieg'},'*')};
// Ziel je Karte: Überschrift, Satz zu Beginn, kurz für die Kartenwahl, Bild
const ZIEL={truhe:['Rette das Gold!','Goblins holen Gold aus der Truhe und rennen damit zurück zur Höhle.','Goblins wollen dein Gold','truhe'],dieb:['Haltet den Dieb!','Meisterdiebe starten mit vollen Taschen direkt an der Truhe.','Diebe starten an der Truhe','dieb'],zwei:['Zwei Truhen!','Die Goblins kommen von links und von rechts.','Zwei Wege, zwei Truhen','truhe'],karren:['Dein Goldkarren kommt!','Er rollt über den Goblinweg nach Hause. Jeder Sack bringt Gold.','Dein Goldkarren muss durch','wagen'],busch:['Da läuft ein Busch!','Goblins tarnen sich. Ein Bogen mit Ausguck erkennt sie.','Goblins tarnen sich','busch'],ballon:['Sie fliegen!','Ballons schweben über Kanonen hinweg. Der Bogen holt sie runter.','Goblins kommen im Ballon','ballon'],wagen:['Volle Karren!','In jedem Goblinkarren sitzen sechs. Halte Fässer bereit.','Volle Goblinkarren rollen an','karren'],doppel:['Zwei Häuptlinge!','Einer kommt in Welle 10, sein großer Bruder in Welle 20.','Zwei Häuptlinge kommen','boss']};
const GRADN={'-1':'Leicht',0:'Normal',1:'Schwer'},offenK=k=>!k||!!(merk.sterne[k-1]||merk.sterne[k]||merk.staende[k]);while(!offenK(merk.k))merk.k--;
const zielArt=()=>ZIEL[K.KARTEN[K.KA].ziel],bits=n=>(n&1)+(n>>1&1)+(n>>2&1);
const stand=()=>merk.staende[merk.k]||null,setzeStand=s=>{if(s)merk.staende[merk.k]=s;else delete merk.staende[merk.k]},haerte=()=>merk.hs[merk.k]||0;
const rang=()=>K.rang(merk.erf),punkte=()=>rang()-1-K.FORSCHUNG.reduce((a,z,i)=>a+z.L.slice(0,merk.f[i]).reduce((q,k)=>q+k[2],0),0)-merk.offen.slice(3).reduce((a,t)=>a+(merk.gratis.includes(t)?0:K.TURMPUNKTE[t]),0);
K.karte(merk.k);
const w=SchatzWelt(cv),bilder=w.fotos();bilder.haus=w.hausfotos();

// ---------- Klang ----------
const roh={},puffer={},letzt={};const lade=(n,u)=>fetch(u).then(r=>r.ok?r.arrayBuffer():null).then(a=>{if(a)(roh[n]=roh[n]||[]).push(a)}).catch(()=>{});
for(const n of['holz','holz-bruch','stein','stein-bruch','knall','abschuss','plumps','eis','eis-bruch'])for(let i=1;i<4;i++)lade(n,'../sfx/igel/'+n+'-'+i+'.mp3');lade('pfeil','../sfx/whoosh.mp3');lade('trommel','../sfx/happs/bump.mp3');for(const n of['jubel','tief'])lade(n,'../sfx/tiefe/'+n+'.mp3');
// Alles läuft durch einen weichen Filter und einen Begrenzer, damit zwanzig Türme nicht scheppern
let bus=null,pegel=null,imDorf=false;const stumm=()=>vor&&!imDorf||imDorf&&!$('forsch').hidden;const knoten=()=>{const k=window.Sound&&Sound.knoten&&Sound.knoten();if(!k)return k;if(!bus||bus.context!==k.ctx){bus=k.ctx.createBiquadFilter();bus.type='lowpass';bus.frequency.value=4600;bus.Q.value=.4;const c=k.ctx.createDynamicsCompressor();c.threshold.value=-18;c.ratio.value=4;pegel=k.ctx.createGain();bus.connect(c).connect(pegel).connect(k.master)}pegel.gain.value=imDorf?.4:1;return{ctx:k.ctx,master:bus}};let vor=true,tempo=1;
const frei=(n,t,d)=>{if(letzt[n]&&t-letzt[n]<d)return false;letzt[n]=t;return true};
function auspacken(){const k=knoten();if(!k)return;for(const n in roh)for(const a of roh[n].splice(0))k.ctx.decodeAudioData(a,b=>(puffer[n]=puffer[n]||[]).push(b),()=>{})}
function ton(n,v,r,ab){const k=knoten(),L=puffer[n];if(stumm()||!k||!L||!L.length)return;const t=k.ctx.currentTime;if(!frei(n,t,ab||.06))return;const q=k.ctx.createBufferSource(),g=k.ctx.createGain();q.buffer=L[R()*L.length|0];q.playbackRate.value=(r||1)*(.93+R()*.14)*(tempo<.6?.75:1);g.gain.value=(v==null?1:v)*.6;q.connect(g).connect(k.master);q.start()}
const spiel=(n,r,v)=>Sound.play(n,{rate:r||1,vol:v==null?1:v});
let rausch=null;function rauschen(c){if(!rausch){rausch=c.createBuffer(1,c.sampleRate,c.sampleRate);const d=rausch.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1}return rausch}
function schlag(tief,laut,dauer,ab){const k=knoten();if(stumm()||!k)return;const c=k.ctx,t=c.currentTime;if(!frei('s'+(tief>100),t,ab||.05))return;const q=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();q.buffer=rauschen(c);f.type='lowpass';f.frequency.setValueAtTime(tief*(9+R()*5),t);f.frequency.exponentialRampToValueAtTime(tief,t+dauer);g.gain.setValueAtTime(laut,t);g.gain.exponentialRampToValueAtTime(.001,t+dauer);q.connect(f).connect(g).connect(k.master);q.start(t,R()*.3,dauer);
 const o=c.createOscillator(),h=c.createGain();o.frequency.setValueAtTime(tief*1.5,t);o.frequency.exponentialRampToValueAtTime(tief*.4,t+dauer*.7);h.gain.setValueAtTime(laut*.9,t);h.gain.exponentialRampToValueAtTime(.001,t+dauer*.8);o.connect(h).connect(k.master);o.start(t);o.stop(t+dauer)}
// Satter Stoß aus Rauschen und einem fallenden Dreieckton. Bleibt bewusst zwischen 150 und 900 Hz: tiefer kann ein Handylautsprecher nicht
function stoss(n,hoch,tief,dauer,laut,ab){const k=knoten();if(stumm()||!k)return;const c=k.ctx,t=c.currentTime;if(!frei('st'+n,t,ab||.07))return;laut*=daempf();const o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.setValueAtTime(hoch,t);o.frequency.exponentialRampToValueAtTime(tief,t+dauer*.6);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(laut,t+.004);g.gain.exponentialRampToValueAtTime(.001,t+dauer);o.connect(g).connect(k.master);o.start(t);o.stop(t+dauer);
 const q=c.createBufferSource(),f=c.createBiquadFilter(),h=c.createGain();q.buffer=rauschen(c);f.type='lowpass';f.Q.value=.8;f.frequency.setValueAtTime(hoch*7,t);f.frequency.exponentialRampToValueAtTime(tief*3,t+dauer);h.gain.setValueAtTime(laut*1.1,t);h.gain.exponentialRampToValueAtTime(.001,t+dauer);q.connect(f).connect(h).connect(k.master);q.start(t,R()*.4,dauer)}
// Je mehr Türme zugleich schießen, desto leiser jeder einzelne
let dicht=0;const daempf=()=>1/(1+dicht*.13);
// Jeder Turm klingt eigen. kr: Volltreffer
const SCHUSS={
 bogen(kr){ton('abschuss',.6*daempf(),1.35,.08);ton('pfeil',.42*daempf(),kr?1.1:1.55,.08);if(kr)stoss('b',420,150,.16,.5)},
 mine(kr){SCHUSS.bogen(kr)},
 kanone(kr){ton('knall',.85*daempf(),kr?.85:1.2,.08);stoss('k',kr?300:360,kr?90:120,kr?.42:.26,kr?1:.7);schlag(kr?70:95,kr?.7:.4,kr?.4:.22)},
 moerser(kr){ton('plumps',1*daempf(),.7,.1);stoss('m',250,95,.32,.75);schlag(60,.5,.3)},
 eis(kr){ton('eis',1*daempf(),kr?.75:1.05,.12);ton('eis-bruch',(kr?1:.3)*daempf(),kr?.8:1.4,.12);hauch(kr?900:1500,.3,.16)},
 blitz(kr){zisch(kr);ton('holz-bruch',.6*daempf(),kr?1:1.6,.1);stoss('z',520,170,kr?.3:.13,kr?.8:.4)},
 drache(kr){fauch(kr);if(kr)stoss('d',260,110,.4,.8)}};
function hauch(f0,d,v){const k=knoten();if(stumm()||!k)return;const c=k.ctx,t=c.currentTime;if(!frei('hauch',t,.15))return;const q=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();q.buffer=rauschen(c);f.type='bandpass';f.Q.value=.7;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f0*.4,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*daempf(),t+d*.25);g.gain.linearRampToValueAtTime(0,t+d);q.connect(f).connect(g).connect(k.master);q.start(t,R()*.5,d)}
function zisch(kr){const k=knoten();if(stumm()||!k)return;const c=k.ctx,t=c.currentTime;if(!frei('zisch',t,.1))return;const q=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();q.buffer=rauschen(c);f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(2600,t);f.frequency.exponentialRampToValueAtTime(500,t+.2);for(let i=0;i<5;i++){g.gain.setValueAtTime((kr?.75:.5)*daempf()*(1-i/6),t+i*.04);g.gain.linearRampToValueAtTime(.03,t+i*.04+.03)}g.gain.linearRampToValueAtTime(0,t+.24);q.connect(f).connect(g).connect(k.master);q.start(t,R()*.5,.25)}
// Goblinstimme: quäkende Silben
let sprach=-9;function quak(hoch,n){const k=knoten();if(stumm()||!k)return;const c=k.ctx;let t=c.currentTime;if(t-sprach<.45)return;sprach=t;for(let i=0;i<(n||2);i++){const o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain(),h=hoch*(.85+R()*.5),l=.06+R()*.07;o.type='sawtooth';o.frequency.setValueAtTime(h,t);o.frequency.linearRampToValueAtTime(h*(.8+R()*.6),t+l);f.type='bandpass';f.Q.value=5;f.frequency.setValueAtTime(600+R()*500,t);f.frequency.linearRampToValueAtTime(900+R()*900,t+l);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.15,t+.012);g.gain.linearRampToValueAtTime(0,t+l);o.connect(f).connect(g).connect(k.master);o.start(t);o.stop(t+l+.02);t+=l+.025}}
// Kriegstrommeln vor jeder Welle, beim Häuptling länger und tiefer
function horn(tief){(tief?[0,300,600,750,900,1200]:[0,170,340]).forEach((t,i)=>setTimeout(()=>{ton('trommel',1.3,(tief?.6:.8)-(i%3===2?.12:0),.01);schlag(tief?62:80,.45,.22,.01)},t))}
// Drachenfeuer: kurzes Fauchen
function fauch(kr){const k=knoten();if(stumm()||!k)return;const c=k.ctx,t=c.currentTime;if(!frei('fauch',t,.22))return;const q=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();q.buffer=rauschen(c);f.type='bandpass';f.Q.value=.6;f.frequency.setValueAtTime(420,t);f.frequency.linearRampToValueAtTime(900,t+.12);f.frequency.linearRampToValueAtTime(300,t+.32);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime((kr?.95:.55)*daempf(),t+.05);g.gain.linearRampToValueAtTime(0,t+.33);q.connect(f).connect(g).connect(k.master);q.start(t,R()*.5,.34)}

// ---------- Stand ----------
let S,wahl=0,karte=null,zug=null,unterwegs=0,zeit=0,haltT=0,zeitlupe=0,fassGezeigt=false,vorfuehr=true,schluss=0,gerettetT=-9,pause=false,mal=1;
const beste=(S,r)=>{let b=null,bn=-1;const L=K.spuren(.5,3);for(let x=-4.6;x<=4.6;x+=.2)for(let z=-6.5;z<=6.4;z+=.2){if(!K.frei(S,x,z))continue;let n=0;for(const o of L)if(Math.hypot(o.x-x,o.z-z)<r)n++;if(n>bn){bn=n;b={x,z}}}return b};
function demo(){S=K.neu(0);S.lehre=Object.fromEntries(ARTEN.map(a=>[a,999]));[['bogen',[4,2,0]],['kanone',[0,3,0]],['blitz',[3,0,0]],['drache',[3,0,1]],['eis',[0,0,2]],['moerser',[2,0,0]],['trommel',[1,1,0]]].forEach(([a,W])=>{S.gold=9e3;const o=beste(S,2.4),t=o&&K.baue(S,a,o.x,o.z);if(t)W.forEach((n,i)=>{for(let k=0;k<n;k++){S.gold=9e3;K.steigere(S,t,i)}})});S.gold=0;S.welle=0;S.frist=0;for(let i=0;i<420;i++)K.schritt(S,1/30);S.E.length=0}
const stehen=()=>{S.lehre=merk.lehre;S.alm=Object.fromEntries(Object.keys(K.ALM).map(a=>[a,K.seiten(a,merk.alm[a])]))};

// ---------- Anzeige ----------
const HERZ='<svg viewBox="0 0 34 34"><path d="M17 30C8 23 3 18 3 11.500 3 6.500 6.800 3.500 10.500 3.500c3 0 5.200 1.700 6.500 4 1.300-2.300 3.500-4 6.500-4 3.700 0 7.500 3 7.500 8C31 18 26 23 17 30z" fill="#e8392c" stroke="#1c1018" stroke-width="2.600" stroke-linejoin="round"/><path d="M9 8.500c-1.500.7-2.300 2-2.200 3.600" fill="none" stroke="#ffc2b4" stroke-width="2.600" stroke-linecap="round"/></svg>',KRONE='<svg class="v" viewBox="0 0 34 34"><path d="M4 26L3 10l8 6 6-10 6 10 8-6-1 16z" fill="#ffcf3d" stroke="#1c1018" stroke-width="2.600" stroke-linejoin="round"/></svg>',STERN='<svg viewBox="0 0 34 34"><path d="M17 3l4.300 9 9.700 1.300-7.100 6.800 1.800 9.900L17 25.200 8.300 30l1.800-9.900L3 13.300l9.700-1.300z"/></svg>';
const PF='<svg class="pf" viewBox="0 0 14 16"><path d="M2 2l10 6-10 6z" fill="#fff4de" stroke="#1c1018" stroke-width="2" stroke-linejoin="round"/></svg>',fuss=$('fuss'),KN={},MU='<i class="mu"></i>',SCHLOSS='<svg class="sl" viewBox="0 0 24 24"><path d="M7 11V8a5 5 0 0110 0v3" fill="none" stroke="#1c1018" stroke-width="3"/><rect x="4.500" y="10.500" width="15" height="11" rx="2.500" fill="#e9a026" stroke="#1c1018" stroke-width="2"/></svg>';
for(const a of ARTEN){const b=document.createElement('button');b.className='kf';b.setAttribute('aria-label',K.TURM[a].name);b.innerHTML=`<img alt="" src="${bilder[a][0]}"><span>${MU}${K.TURM[a].preis}</span>`;KN[a]=b}
{const b=document.createElement('button');b.className='kf';b.id='fass';b.setAttribute('aria-label','Pulverfass');b.innerHTML=`<img alt="" src="${bilder.fass}"><div class="lad"><i></i></div><span></span>`;KN.fass=b}
for(const k of[...ARTEN,'fass'])fuss.appendChild(KN[k]);fuss.appendChild($('welle'));
const setze=(e,t)=>{if(e.textContent!==String(t))e.textContent=t},klasse=(e,k,an)=>{if(e.classList.contains(k)!==!!an)e.classList.toggle(k,!!an)},setzeH=(e,t)=>{if(e._h!==t){e._h=t;e.innerHTML=t}};
// Bewegungen der Leisten laufen im Spieltakt. Als CSS-Animation hielt der Browser beim ersten Mal eine halbe Sekunde lang alles an
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,BEW=new Map(),ART_={pu:[.18,q=>`scale(${1+.1*Math.sin(q*Math.PI)})`],nein:[.4,q=>`translateX(${Math.sin(q*Math.PI*4)*6*(1-q)}px)`],weh:[.5,q=>`translateX(${Math.sin(q*Math.PI*5)*7*(1-q)}px)`],hu:[3.3,q=>`translateY(${-9*Math.max(0,Math.sin(Math.min(1,q*3%1/.6)*Math.PI))}px)`]};
const wackel=(b,k)=>{if(!(still&&k==='hu'))BEW.set(b,{t:0,k})};
function bewege(dt){for(const[b,m]of BEW){m.t+=dt;if(m.f){if(m.f(m.t)){if(!m.bleibt)b.remove();BEW.delete(b)}continue}const[d,f]=ART_[m.k];if(m.t>=d){b.style.transform='';BEW.delete(b)}else b.style.transform=f(m.t/d)}}
// Trennstellen für schmale Handys
const trenn=n=>n.replace(/(Donner|Hoch|Erschüt|Doppel|Trommel|Schatz|Eisen|Drachen|Zünd|Schnee|Kupfer|Nacht|Kriegs|Königs|Taschen|Meister)(?=[a-zäöü]{3})/,'$1\u00ad');
function leiste(){let n=0;for(const a of ARTEN){const an=merk.offen.includes(a);KN[a].hidden=!an;if(an)n++}klasse(document.body,'zwei',n+2>5)}
// Bild zur Aufgabe für den dritten Stern
const bild1=q=>`<img alt="" src="${Array.isArray(q)?q[0]:q}">`,AUFB=k=>k==='frueh'?'<svg viewBox="0 0 34 34"><path d="M4 6l12 11L4 28zM18 6l12 11-12 11z" fill="#ffcf3d" stroke="#1c1018" stroke-width="2.600" stroke-linejoin="round"/></svg>':bild1(bilder[{fass:'fass',dieb:'dieb',karren:'sack',busch:'busch',sparsam:'bogen',split:'eis',tuer:'boss'}[k]]);
let merkA=0,wn=-1;function anzeige(){const g=Math.max(0,Math.round(S.gold-unterwegs));setze($('geld').lastChild,g);setze($('schatz').lastChild,Math.max(0,S.N-S.weg));{const los=S.F.some(f=>f.beute&&!f.wagen);$('schatz').firstChild.style.transform=los&&!still?`scale(${1.08+Math.sin(zeit*9)*.14})`:''}kraftKnoepfe();
 for(const a of ARTEN){klasse(KN[a],'arm',S.gold<K.TURM[a].preis);klasse(KN[a],'an',karte===a)}
 klasse(KN.fass,'arm',S.fass<1);klasse(KN.fass,'an',karte==='fass');KN.fass.children[1].firstChild.style.height=(1-Math.min(1,S.fass))*100+'%';setze(KN.fass.lastChild,S.fassN>1&&S.fass>=1?'×'+Math.floor(S.fass):'');
 setze($('runde').firstChild,'Welle '+Math.max(1,S.welle)+' von '+K.WELLE.length);
 {const[k,n]=K.KARTEN[K.KA].auf,z=S.z[k],gut=K.aufgabe(S),e=$('runde').lastChild;setzeH(e,AUFB(k)+(k==='tuer'?(gut?'Abgewehrt':'Zu spät'):(k==='sparsam'?z:Math.min(z,n))+'/'+n)+STERN);klasse(e,'v',gut);if(gut&&!merkA&&k!=='sparsam'&&k!=='tuer'){merkA=1;text('Stern verdient!',0,1,0,'gr');spiel('win',1.2,.6)}}
 // Unten rechts: nächste Welle rufen, sonst Tempo
 const W=$('welle'),da=S.frist!=null,nr=da?S.welle:Math.max(0,S.welle-1);if(wn!==nr){wn=nr;const L=[...new Set(K.plan(nr).map(q=>q[0]))].sort((a,b)=>'boss karren ballon busch schwein schamane bombe panzer flitz goblin'.split(' ').indexOf(a)-'boss karren ballon busch schwein schamane bombe panzer flitz goblin'.split(' ').indexOf(b)).slice(0,3);W.children[2].innerHTML=L.map(a=>`<img alt="" src="${bilder[a]}">`).join('');setze(W.children[1],nr+1===K.WELLE.length?'Finale':'Welle '+(nr+1))}
 klasse(W,'da',da);const b=K.bonus(S);setzeH(W.children[3],!da?(S.welle?(merk.schnell?PF+PF:PF):''):b?MU+'+'+b:'Los!');W.firstChild.style.height=da&&S.welle?kl(1-S.frist/K.PAUSE,0,1)*100+'%':'0';
 // Gewählte Karte: Name und Wirkung in einer Zeile
 const I=$('info'),kk=karte||(zug&&zug.weit&&zug.k);I.hidden=!kk;if(kk)setzeH(I,kk==='fass'?'<b>Fass</b> Tippe auf den Weg':`<b>${K.TURM[kk].name}</b> ${K.TURM[kk].satz}`);
 tafel()}
// ---------- Tafel am Turm: drei Wege, einer bis zur Spitze ----------
const TA=$('tafel');let tw=0;
TA.innerHTML='<div class="tk"><img alt=""><b></b><button class="kl" id="ziel"></button><button class="kl" id="weg"></button><button class="kl zu" id="tzu" aria-label="Schließen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="wege"></div><p></p>';
const WB=[0,1,2].map(i=>{const b=document.createElement('button');b.className='wk w'+i;b.innerHTML='<i class="st"></i><b></b><em></em><span></span>';TA.children[1].appendChild(b);b.onclick=()=>steigere(i);return b});
function tafel(){const t=wahl?K.finde(S,wahl):null;TA.hidden=!t;klasse(document.body,'tafel',t);if(!t){wahl=0;tw=0;return}
 if(tw!==t.id){tw=t.id;const y=w.schirm(t.x,0,t.z)[1];klasse(TA,'oben',y>innerHeight-TA.offsetHeight-60)}
 const k=TA.firstChild,T=K.TURM[t.a],hoch=Math.max(...t.w);const src=bilder[t.a][hoch>2?2:hoch?1:0];if(k.children[0]._s!==src)k.children[0].src=k.children[0]._s=src;setze(k.children[1],T.name);
 $('ziel').hidden=t.a==='trommel'||t.a==='eis'||t.a==='mine'&&!t.W.wache;setzeH($('ziel'),'<small>Zielt auf</small>'+K.ZNAME[t.ziel]);setzeH($('weg'),'<small>Verkaufen</small><u>'+MU+K.erloes(S,t)+'</u>');
 let frei=0;WB.forEach((b,i)=>{const l=t.w[i],z=K.sperre(S,t,i),W=T.wege[i];klasse(b,'dicht',z==='zu');klasse(b,'lern',z==='lernen');klasse(b,'voll',z==='voll');if(!z)frei++;
  const arm=!z&&S.gold<K.kostet(S,t,i);klasse(b,'arm',arm);setzeH(b.children[0],[1,2,3,4].map(q=>`<i class="${q<=l?'an':''}"></i>`).join(''));
  const n=W[Math.min(4,l+1)];setze(b.children[1],trenn(n[0]));klasse(b,'ult',l>=3&&z!=='zu');setze(b.children[2],z==='voll'?K.ULT[t.a][0]:z==='zu'?(l?'Hier ist Schluss':'Weg verschlossen'):K.satz(n[1]));
  setzeH(b.children[3],z==='voll'?'':z==='zu'?SCHLOSS:z==='lernen'?`<q><i style="width:${Math.min(100,(S.lehre[t.a]||0)/K.ERF[l]*100)|0}%"></i></q>`:MU+K.kostet(S,t,i))});
 const an=t.w.filter(Boolean).length,z2=t.w.filter(q=>q===2).length;setze(TA.lastChild,K.spitze(t)?'Ultimate! '+(t.kraft>=1?K.ULT[t.a][0]+' ist bereit: Tippe links auf den Stern.':K.ULT[t.a][0]+' lädt im Kampf: '+Math.floor((t.kraft||0)*100)+'\u00a0%'):hoch===3&&!K.sperre(S,t,t.w.indexOf(3))?'Als Nächstes: Ultimate mit '+K.ULT[t.a][0]+'. '+K.ULT[t.a][1]+'.':WB.some(b=>b.classList.contains('lern'))?T.name+' lernt mit jeder Welle dazu. Ist der Balken voll, geht es weiter.':hoch>2?'Entschieden: '+T.wege[t.w.indexOf(hoch)][0]+'.':z2===2?'Jetzt entscheiden: Nur ein Weg führt bis zur Spitze.':an===2?'Der dritte Weg ist zu. Einer von beiden führt zur Spitze.':an===1?'Noch ein zweiter Weg ist möglich, dann ist der dritte zu.':'Wähle: Zwei Wege kannst du gehen, einen bis zur Spitze.')}
function steigere(i){const t=K.finde(S,wahl);if(!t||schluss)return;const z=K.sperre(S,t,i),b=WB[i];if(z||!K.steigere(S,t,i)){wackel(b,'nein');if(!z)wackel($('geld'),'nein');spiel('bump',1,.5);return}
 const l=t.w[i];ton('stein',.8);schlag(80,.7,.25);spiel('ding',.7+l*.17,.6);w.wolke(t.x,.1,t.z,12,.3,0xffe9a8,2);w.brocken(t.x,.6,t.z,8,[SchatzModelle.WEGF[i],0xfff3b0],3);if(l>3){wahl=0;zeitlupe=.9;w.ultra({a:'',P:[]},t);w.muenzregen(t.x,t.z,30);spiel('win',1,.9);stoss('u',300,80,.7,1.3,.01);text('Ultimate!',0,1,-1.500,'gr');setTimeout(()=>text(K.TURM[t.a].wege[i][4][0],0,1,.4,'gr we'),350)}else if(l>2){w.ruettel(.3);text(K.TURM[t.a].wege[i][l][0]+'!',t.x,1.4,t.z,'gr')}}
function text(t,x,y,z,k){if(vor)return;const e=document.createElement('div'),p=w.schirm(x,y,z);e.className='ft '+(k||'');e.textContent=t;if(/herz/.test(k))e.innerHTML+=HERZ;document.body.appendChild(e);const b=e.offsetWidth/2+10;const X=kl(p[0],b,innerWidth-b),Y=kl(p[1],100,innerHeight-150),D=/gr/.test(k)?1.8:1.25;
 const f=t=>{const q=t/D,g=q<.14?.3+.9*q/.14:q<.24?1.2-.2*(q-.14)/.1:1,h=q<.72?0:(q-.72)/.28;e.style.opacity=q<.1?q*10:1-h;e.style.transform=`translate(${X}px,${Y}px) translate(-50%,${-60-130*h*h}%) scale(${g})`;return q>=1};f(0);BEW.set(e,{t:0,f})}

// Der Häuptling schimpft aus der Höhle, wenn es für ihn schlecht läuft
const ZETERN={fass:['Wer hat da Fässer?!','Aua! Das war mein Lieblingsgoblin!'],karren:['Mein Karren! Nagelneu!'],split:['Nicht einfrieren lassen, ihr Eiszapfen!'],busch:['Du bist ein Busch, kein Tänzer!'],stolper:['Schnürsenkel zubinden!','Links, rechts, links! So schwer ist das nicht!'],schwein:['Wer hat Berta gehauen?!'],klau:['Haha! Weiter so!','Mein Gold! Also bald!'],feuer:['Es brennt! Wer hat hier gekocht?!'],welle:['Alle mir nach! Also ohne mich!','Diesmal klappt es. Bestimmt.','Ich zähle bis drei! Weiter kann ich nicht.','Nicht drängeln! Doch, drängeln!','Wer zuletzt kommt, wäscht ab!','Nehmt den Sack und lauft!','Mama schaut heute zu!'],dieb:['Lauf, Fiete, lauf!','Schleichen, hab ich gesagt!'],wagen:['Da rollt mein Abendessen!']};
let zeterT=0,zeterN={};function zeter(k){if(vor||S.aus||zeit<zeterT)return;const L=ZETERN[k],n=zeterN[k]=(zeterN[k]==null?R()*L.length|0:zeterN[k]+1)%L.length;zeterT=zeit+9;const h=K.WEGE[0][0].x;blase(L[n],h,1.2,-8.3);quak(130,5)}
function blase(t,x,y,z,o){const dorf=imDorf;const e=document.createElement('div');e.className='sb';e.innerHTML=(dorf?'':`<img alt="" src="${bilder.boss}">`)+'<span></span>';if(dorf)e.classList.add('dorfs');e.lastChild.textContent=t;document.body.appendChild(e);const p=w.schirm(x,y,z),b=e.offsetWidth/2+8,X=kl(p[0],b,innerWidth-b),Y=dorf?Math.max(76,p[1]-e.offsetHeight):Math.max(p[1],$('runde').getBoundingClientRect().bottom+8),D=o&&o.kurz?1:2.7;const f=t=>{const g=t<.16?.4+t*4.2:t<.26?1.07-(t-.16)*.7:1;e.style.opacity=t>D?Math.max(0,1-(t-D)*4):1;e.style.transform=`translate(${X}px,${Y}px) translate(-50%,0) scale(${g}) rotate(${Math.sin(t*22)*Math.max(0,1-t)*3}deg)`;return t>D+.3||dorf!==imDorf||!dorf&&vor||dorf&&!$('forsch').hidden};f(0);BEW.set(e,{t:0,f})}
let seltenT={};const selten=(k,s)=>{if(zeit<(seltenT[k]||0))return false;seltenT[k]=zeit+s;return true};
// ---------- Ereignisse aus dem Kern ----------
function geldZiel(){const r=$('geld').getBoundingClientRect();return[r.left+22,r.top+26]}
const muenzen=(x,z,g,n)=>{if(vor)return;unterwegs+=g;let rest=g;for(let j=0;j<n;j++){const q=j===n-1?rest:Math.floor(g/n);rest-=q;w.fliege('m',x,.6,z,j*.05,geldZiel(),()=>{unterwegs-=q;wackel($('geld'),'pu');if(knoten()&&frei('mz',knoten().ctx.currentTime,.05))spiel('pop',1.4+R()*.2,.28)})}};
const ti=f=>Math.min(f.p,K.TRUHE.length-1),TR=f=>K.TRUHE[ti(f)];
const KRW={bogen:'Volltreffer!',kanone:'Wumms!',moerser:'Rumms!',eis:'Klirr!',blitz:'Zapp!'};
function ereignis(e){switch(e.t){
 case'schuss':{const t=K.finde(S,e.id);if(!t)break;const kr=e.kr,a=t.a;dicht++;w.ruck(e.id,kr?1.6:1);const m=w.muendung(e.id);if(SCHUSS[a])SCHUSS[a](kr);
  if(a==='kanone'||a==='moerser'){w.wolke(...m,kr?12:5,kr?.27:.18,0xe9e2da,kr?2:1.2);w.funken(...m,kr?14:5,[0xffe25a,0xff8a2c]);if(kr)w.ruettel(.2)}else if(a==='eis'){w.eisstoss(t.x,t.z,t.W.r*(kr?1.2:1));if(kr){w.splitter(t.x,t.z);w.ruettel(.16)}}else if(a==='drache'){w.feuer(m,t.x,t.z,t.W.r,t.W.ring);if(kr){w.feuer(m,t.x,t.z,t.W.r*1.25,t.W.ring);w.feuer(m,t.x,t.z,t.W.r*.8,t.W.ring);w.ruettel(.14)}}else if(a==='blitz'){const h=w.kopfhoehe(e.id)+.3;w.blitz(t.x,h,t.z,e.P);if(kr){w.blitz(t.x,h,t.z,e.P);w.funken(t.x,h,t.z,16,[0xffffff,0xffe25a,0x9fe6ff]);w.ruettel(.2)}}else if(kr)w.funken(...m,8,[0xffffff,0xffd23f]);
  if(kr&&a!=='drache'&&a!=='mine'&&selten('kr',3.5))text(KRW[a],t.x,1.900,t.z,'we');break}
 case'pfeil':if(e.kr){w.funken(e.x,.6,e.z,12,[0xffffff,0xffd23f,0xff8a2c]);w.wolke(e.x,.4,e.z,4,.16,0xfff0c8,1.2);ton('stein-bruch',.6*daempf(),1,.1)}else if(e.a==='panzer'||e.a==='karren')stoss('t',700,300,.06,.16,.08);break;
 case'einschlag':w.bumm(e.x,e.z,e.r*(e.kr?.95:.72),!!e.kr);if(e.kr)w.funken(e.x,.4,e.z,14,[0xffe25a,0xff8a2c]);ton('knall',(e.kr?1.2:.8)*daempf(),e.kr?.7:e.m?.85:1.05);ton('stein-bruch',.45*daempf(),e.m?.7:.9,.12);stoss('e',e.m?270:330,95,e.kr?.5:.3,e.kr?1.1:.7);schlag(e.m?60:80,e.kr?.9:.45,.28);if(e.kr)haltT=Math.max(haltT,.035);break;
 case'wurf':spiel('whoosh',.8,.7);break;
 case'fass':w.bumm(e.x,e.z,1.35,true);ton('knall',1,.8,.01);schlag(46,1.25,.8,.01);stoss('f',290,80,.7,1.4,.01);haltT=.07;if(e.n>3){text('×'+e.n,e.x,1.4,e.z,'gr');spiel('ding',1.2,.8);if(e.n>5)zeter('fass')}break;
 case'bombe':w.bumm(e.x,e.z,1.05,true);ton('knall',.8,1,.01);schlag(58,.9,.5,.01);stoss('f',320,90,.45,1.1,.01);haltT=.04;break;
 case'tanz':{horn();const t=K.finde(S,e.id);if(t)w.ruck(e.id,1);text('Tanzpause!',e.x,1.500,e.z,'we');break}
 case'heil':w.heilung(e.f.x,e.f.z);break;
 case'tot':{const f=e.f,boss=f.a==='boss';if(!vor)gezaehlt(f.a);w.falle(f,e.art,e.x,e.z);if(f.a==='karren'){w.brocken(f.x,.5,f.z,22,[0xa8683a,0x8f5630,0xd9a05c],5);w.wolke(f.x,.3,f.z,8,.3,0xd9c096,2);ton('holz-bruch',.9);w.ruettel(.25);zeter('karren')}if(f.a==='dieb'){text('Dieb gefasst!',f.x,1.4,f.z,'gr');w.muenzregen(f.x,f.z,14)}if(e.art==='eis')ton('eis-bruch',.45);if(R()<.3||boss)quak(boss?110:f.a==='panzer'?190:320,boss?7:2);muenzen(f.x,f.z,e.gold,boss?16:Math.min(3,1+e.gold/5|0));
  if(boss){zeitlupe=1.1;schlag(42,1.4,1,.01);w.bumm(f.x,f.z,1.6,true);w.muenzregen(f.x,f.z,46);text('Häuptling besiegt!',0,1.5,f.z,'gr')}break}
 case'klau':w.truheHupf(ti(e.f));zeter('klau');quak(360,4);ton('jubel',.45);if(!vor&&selten('klau',3))text('Gold geklaut!',TR(e.f).x,1.7,TR(e.f).z,'ro');break;
 case'liegt':ton('plumps',.6,1.300);if(!vor&&selten('liegt',4))text('Sack verloren!',e.f.x,1.300,e.f.z,'we');break;
 case'hebt':quak(430,2);if(!vor&&selten('hebt',2.5))text('Meins!',e.f.x,1.400,e.f.z,'ro');break;
 case'bereit':spiel('ding',.8,.3);break;
 case'ultra':{const t=K.finde(S,e.id);if(!t)break;w.ultra(e,t);w.ruck(e.id,1.600);haltT=.09;if(!vor){text(K.ULT[e.a][0]+'!',kl(t.x,-3,3),1.8,Math.max(-3.5,t.z));blitzlicht('#fff3c0',.2)}stoss('u',340,85,.6,1.300,.01);schlag(55,1,.6,.01);if(e.a==='trommel')horn(true);else if(SCHUSS[e.a])SCHUSS[e.a](true);if(e.g)muenzen(t.x,t.z,e.g,12);break}
 case'zurueck':w.fliege('sack',e.x,.4,e.z,.1,ti(e),()=>{w.truheHupf(ti(e));spiel('ding',1.1,.7)});if(!vor&&zeit-gerettetT>2.5){gerettetT=zeit;text('Gerettet!',e.x,1.3,e.z,'we')}break;
 case'split':w.splitter(e.x,e.z);ton('eis-bruch',.8,1,.08);if(selten('split',2.5))text('Klirr!',e.x,1.3,e.z,'we');if(R()<.12)zeter('split');break;
 case'busch':w.laub(e.f.x,e.f.z);quak(420,3);text(e.hand==='truhe'?'!':'Enttarnt!',e.f.x,1.3,e.f.z,'we');if(e.hand!=='truhe')spiel('ding',1.3,.7);zeter('busch');break;
 case'plumps':w.wolke(e.f.x,.1,e.f.z,8,.24,0xd9c096,1.6);quak(480,2);zeter('schwein');break;
 case'stolper':quak(500,4);w.wolke(e.f.x,.1,e.f.z,7,.22,0xd9c096,1.4);text('Hoppla!',e.f.x,1.3,e.f.z,'we');zeter('stolper');break;
 case'pechfeuer':ton('knall',.4,.6);fauch();w.wolke(e.x,.2,e.z,8,.3,0xffb52a,1.5);if(selten('feuer',3))text('Es brennt!',e.x,1.3,e.z,'gr');if(R()<.4)zeter('feuer');break;
 case'dieb':w.truheHupf();quak(360,5);text('Haltet den Dieb!',e.f.x,1.6,e.f.z,'gr ro');zeterT=0;setTimeout(()=>zeter('dieb'),1600);break;
 case'wagen':spiel('ding',.8,.7);text('Dein Goldkarren!',0,1,-4,'gr');setTimeout(()=>zeter('wagen'),1800);break;
 case'raub':quak(400,3);text('Sack weg!',e.f.x,1.4,e.f.z,'ro');break;
 case'wagenda':if(e.W.n){muenzen(e.W.x,e.W.z,e.g,12);w.truheHupf();w.muenzregen(e.W.x,e.W.z,20);text(e.W.n===4?'Alles da! +'+e.g:e.W.n+' Säcke! +'+e.g,e.W.x,1.5,e.W.z,'gr');spiel('win',1.3,.5)}break;
 case'weg':if(e.f.wagen||!e.n||vor)break;// Jetzt ist wirklich etwas verloren: das muss man sehen, hören und spüren
  spiel('lose',1.3,.7);stoss('w',240,80,.5,1.2,.01);wackel($('schatz'),'weh');blitzlicht('#e8392c',.6);w.ruettel(.5);text('−'+e.n,K.WEGE[e.f.p][0].x,1.500,-7.600,'gr herz');w.wolke(e.f.x,.4,-8.6,12,.35,0xffb0a0,2);if(selten('weg',12))setTimeout(()=>text('Dieb entkommen!',0,1,-4.800,'ro'),350);break;
 case'stampf':w.wolke(e.x,.1,e.z,16,.42,0xd9c096,3);w.ruettel(.45);schlag(50,1,.5);if(e.n)ton('holz-bruch',.7);break;
 case'lohn':if(vor)break;muenzen(K.TRUHE[0].x,K.TRUHE[0].z,e.g,5);for(const[id,g]of e.L){const t=K.finde(S,id);if(t){muenzen(t.x,t.z,g,4);text('+'+g,t.x,1.3,t.z);w.ruck(id,1)}}{const r=rang();merk.erf+=e.erf;store();if(rang()>r){text('Rang '+rang()+'!',0,1,0,'gr');setTimeout(()=>text('+1 Punkt fürs Dorf',0,1,1.6),500);spiel('win',1.3,.5)}}break;
 case'welle':if(vor)break;horn(e.n===K.WELLE.length);if(e.b){text('+'+e.b,2.5,1,7);spiel('ding',.9,.6)}text(e.n===K.WELLE.length?'Der Häuptling!':'Welle '+e.n,0,1,-1.5,'gr we');if(e.n>1&&e.n%2===0)setTimeout(()=>zeter('welle'),1500);{const k=K.kopie(S);k.welle=e.n-1;setzeStand(k);for(const t of S.T){const a=merk.zier[t.a],m=q=>q.reduce((x,y)=>x+y*y,0);if(!a||m(t.w)>m(a))merk.zier[t.a]=t.w.slice()}store()}break;
 case'verloren':schluss=.001;Sound.stop&&Sound.stop();spiel('lose',.8);break;
 case'gewonnen':if(vor)break;schluss=.001;spiel('win');for(let i=0;i<3;i++)setTimeout(()=>w.muenzregen(K.TRUHE[0].x-i*1.6,K.TRUHE[0].z-i*2,18),i*260);break}}

// Kurzes farbiges Licht über dem Bild
function blitzlicht(f,v){if(still)return;const e=$('licht');e.style.background=`radial-gradient(circle,transparent 30%,${f})`;e.hidden=false;BEW.set(e,{t:0,bleibt:1,f:t=>{e.style.opacity=v*Math.max(0,1-t/.7);if(t>.7){e.hidden=true;return true}}})}
// Neuer Gegner: Das Spiel hält kurz an und stellt ihn vor. Was macht er, worauf achten?
const WAS={goblin:['Holt Gold aus der Truhe und rennt damit zurück zur Höhle.','Entkommt er, verlierst du ein Herz.'],flitz:['Rennt fast doppelt so schnell.','Eis macht ihn langsam.'],panzer:['An seinem Topf prallen Pfeile ab.','Kanonen und Eisenspitzen helfen.'],boss:['Hält sehr viel aus und betäubt deine Türme.','Tippe einen betäubten Turm an, dann schießt er wieder.'],dieb:['Startet mit Gold direkt an der Truhe.','Fang ihn, bevor er in der Höhle ist.'],bombe:['Platzt, wenn du ihn triffst, und reißt andere mit.','Triff ihn mitten in der Horde.'],schamane:['Heilt alle Goblins um sich herum.','Lass einen Turm auf den Stärksten zielen.'],busch:['Er ist getarnt. Türme schießen nicht auf ihn.','Baue den Bogen mit Ausguck aus, der erkennt ihn.'],ballon:['Fliegt über Kanone, Mörser und Eis hinweg.','Bogen, Blitz und Drache holen ihn runter.'],karren:['Bringt sechs Goblins auf einmal.','Halte ein Fass bereit, wenn er platzt.'],schwein:['Reitet schnell. Ohne Schwein läuft er zu Fuß weiter.','Bremse ihn mit Eis.']};
let neuT=0;function vorstellen(){if(pause||zug||legen||schluss)return;const f=S.F.find(f=>!f.tot&&!merk.gesehen[f.a]&&(f.s>2.5||f.a==='dieb'));if(!f)return;merk.gesehen[f.a]=1;store();pause=true;neuT=zeit;wahl=0;karte=null;const e=$('wesen');e.querySelector('img').src=bilder[f.a];setze(e.querySelector('b'),WESEN[f.a][0]);const p=e.querySelectorAll('p');setze(p[0],WAS[f.a][0]);setze(p[1],WAS[f.a][1]);$('auftrag').hidden=true;e.hidden=false;quak(f.a==='boss'?110:360,4);spiel('ding',.7,.7)}
$('wesen').onclick=()=>{if(zeit-neuT<.35)return;$('wesen').hidden=true;pause=false;spiel('tap')};
// Ultimate-Kräfte: ein einziger kleiner Knopf am linken Rand sammelt alle aufgeladenen Türme und löst jeweils die nächste Kraft aus
const KB=$('kraft'),KRQ=[];function kraftKnoepfe(){const L=karte||zug||wahl||pause||schluss||vor?[]:S.T.filter(t=>K.spitze(t)&&t.kraft>=1);
 // Wer zuerst voll war, ist zuerst dran
 for(let i=KRQ.length;i--;)if(!S.T.some(t=>t.id===KRQ[i]&&t.kraft>=1))KRQ.splice(i,1);for(const t of L)if(!KRQ.includes(t.id))KRQ.push(t.id);
 KB.hidden=!L.length;if(!L.length)return;const n=naechste();setzeH(KB,STERN+`<img alt="" src="${bilder[n.a][2]}">`+(L.length>1?`<b>${L.length}</b>`:''));KB.setAttribute('aria-label',K.ULT[n.a][0]);klasse(KB,'ruht',!S.F.some(f=>!f.tot&&f.s>.5))}
// Der Drache reicht nicht überall hin: Er kommt erst dran, wenn Goblins bei ihm sind
const naechste=()=>{const L=KRQ.map(i=>K.finde(S,i)).filter(Boolean);return L.find(t=>t.a!=='drache'||S.F.some(f=>!f.tot&&Math.hypot(f.x-t.x,f.z-t.z)<4.5))||L[0]};
KB.onpointerdown=e=>{e.preventDefault();e.stopPropagation();const t=naechste();if(!t||!K.ultra(S,t)){wackel(KB,'nein');spiel('bump',1,.5)}};

// ---------- Almanach ----------
const WESEN={goblin:['Gemeiner Goblin','Rennt los, bevor er weiß, wohin. Kann bis drei zählen, nur nicht in dieser Reihenfolge.','Verträgt nichts.'],flitz:['Flitzer','Hat es immer eilig. Warum, hat er unterwegs vergessen.','Eis macht ihn langsam.'],panzer:['Topfritter','Trägt Mamas besten Kochtopf. Mama sucht ihn noch.','Pfeile prallen ab. Kanone, Blitz und Eisenspitzen helfen.'],busch:['Buschgoblin','Hält sich für unsichtbar. Grüßt trotzdem jeden.','Der Bogen mit Ausguck erkennt ihn, der Blitz mit hohem Mast auch.'],ballon:['Ballongoblin','Hat Höhenangst. Fiel ihm leider erst oben ein.','Bogen, Blitz und Drache holen ihn runter.'],schwein:['Schweinereiter','Das Schwein heißt Berta. Berta bestimmt, wo es langgeht.','Ohne Berta läuft er zu Fuß weiter.'],bombe:['Bombenträger','Soll die Bombe werfen. Den Teil mit dem Loslassen hat er verpasst.','Triff ihn mitten in der Horde.'],schamane:['Schamane','Heilt die anderen mit Schneckensuppe. Danach rennen alle freiwillig weiter.','Schalte ihn zuerst aus.'],karren:['Goblinkarren','Sechs Goblins, ein Sitzplatz. Lenken kann keiner.','Halte ein Fass bereit, wenn er platzt.'],dieb:['Meisterdieb','Klaut alles, was glänzt. Zuletzt drei Türklinken und einen Löffel.','Bremse ihn mit Eis, bevor er die Höhle erreicht.'],boss:['Häuptling','Brüllt lauter, als er denkt. Fürchtet nur seine Mama.','Drachentöter und Donnergott treffen ihn besonders hart.']};
const WART=Object.keys(WESEN);
function gezaehlt(a){const v=merk.alm[a]||0,n=merk.alm[a]=v+1,s=K.seiten(a,n);if(!v||s>K.seiten(a,v)){if(!merk.almNeu.includes(a))merk.almNeu.push(a);if(S.alm)S.alm[a]=s;if(selten('alm',4))text(v?'Neue Seite im Almanach!':'Neu im Almanach!',0,1,3,'we')}}
const almSeiten=()=>WART.reduce((q,a)=>q+K.seiten(a,merk.alm[a]),0),akaStufe=()=>[1,4,9,16,24].filter(q=>almSeiten()>=q).length;
let almAuf=null;const PIP=(n)=>'<u class="pip">'+[1,2,3,4,5].map(i=>`<i class="${i<=n?'an':''}"></i>`).join('')+'</u>';
function almanach(L){const T=almSeiten();for(const a of WART){const n=merk.alm[a]||0,s=K.seiten(a,n),W=WESEN[a],A=K.ART[a],e=document.createElement('button'),auf=almAuf===a&&n;e.className='zeile alm '+(n?s>2?'hat':'dran':'zu')+(auf?' auf':'');const ziel=K.ALM[a][Math.min(2,s)];
  e.innerHTML=`<img alt="" src="${bilder[a]}"><div><b>${n?W[0]:'???'}</b><span>${n?n+' erwischt'+(s<3?', nächste Seite bei '+ziel:', alles erforscht'):'Noch nie erwischt'}</span></div><em>${[0,1,2].map(i=>STERN.replace('<svg','<svg class="'+(i<s?'v':'')+'"')).join('')}</em>`+(auf?`<section><p>${W[1]}</p><p><b>Tipp:</b> ${W[2]}</p><div class="wt"><span>Leben ${PIP(A.boss?5:A.hp>400?4:A.hp>80?3:A.hp>50?2:1)}</span><span>Tempo ${PIP(A.v>2.3?5:A.v>1.6?4:A.v>1.2?3:A.v>.9?2:1)}</span></div><p class="bo">${s?`Deine Türme treffen ihn ${s*5}\u00a0% härter.`:`Ab ${ziel} treffen deine Türme ihn 5\u00a0% härter.`}</p></section>`:'');
  if(merk.almNeu.includes(a))e.classList.add('frisch');e.onclick=()=>{if(!n){wackel(e,'nein');spiel('bump',1,.5);return}almAuf=auf?null:a;spiel('tap');merk.almNeu=merk.almNeu.filter(q=>q!==a);store();const P=$('forsch').firstChild,y=P.scrollTop,y2=$('forsch').scrollTop;forschung();P.scrollTop=y;$('forsch').scrollTop=y2};L.appendChild(e)}}

// ---------- Forschung: jedes Haus im Dorf hat seine Liste, jede Zeile sagt, was sie bringt ----------
const FT=ARTEN.slice(3),PKT=n=>n+(n===1?' Punkt':' Punkte'),HAUS=['Werkstatt','Schmiede','Pulverturm','Schatzkammer','Akademie'],SATZ=['Baut dir neue Türme.','Macht alle Türme stärker.','Macht deine Fässer besser.','Bringt dir mehr Gold.','Erforscht Goblins. Gründlich.'],
 HAKEN='<svg class="hk" viewBox="0 0 20 20"><path d="M4 11l4 4 8-10" fill="none" stroke="#2f6b1c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// Zeilen eines Hauses: [Bild, Titel, Wirkung, Kosten, hat, offen, kaufen]
const zeilen=h=>h===4?[]:h===0?FT.map(t=>[bilder[t][0],K.TURM[t].name,K.TURM[t].satz+'.',K.TURMPUNKTE[t],merk.offen.includes(t),true,()=>merk.offen.push(t)]):K.FORSCHUNG[h-1].L.map((q,j)=>[null,q[4].replace(' %','\u00a0%'),q[1]+'.',q[2],j<merk.f[h-1],j<=merk.f[h-1],()=>merk.f[h-1]++]);
const stufen=()=>[merk.offen.length-3,...merk.f,akaStufe()],machbar=h=>{if(h===4)return merk.almNeu.length;const p=punkte();return zeilen(h).filter(z=>!z[4]&&z[5]&&z[3]<=p).length};
let hf=0;
function forschung(h){if(h!=null)hf=h;const D=$('forsch'),p=punkte();D.hidden=false;setze(D.querySelector('h2'),HAUS[hf]);setze(D.querySelector('.fr'),SATZ[hf]);D.querySelector('.fp').innerHTML=hf===4?`<b>${almSeiten()}</b> von ${WART.length*3}<br>Seiten`:`<b>${p}</b> ${p===1?'Punkt':'Punkte'}`;
 const L=D.querySelector('.zeilen');L.innerHTML='';if(hf===4)almanach(L);for(const z of zeilen(hf)){const kann=!z[4]&&z[5]&&z[3]<=p,e=document.createElement('button');e.className='zeile '+(z[4]?'hat':kann?'dran':'zu');e.innerHTML=(z[0]?`<img alt="" src="${z[0]}">`:'')+`<div><b>${z[1]}</b><span>${z[2]}</span></div><em>${z[4]?HAKEN:PKT(z[3])}</em>`;e.onclick=()=>{if(!kann){if(!z[4]){wackel(e,'nein');spiel('bump',1,.5)}return}erforsche(z)};L.appendChild(e)}
 const T=D.querySelector('.ft2');T.textContent=p?'':'Punkte bekommst du mit jedem neuen Rang.';T.hidden=!!p||hf===4;$('zurueckf').hidden=hf===0||hf===4||!merk.f.some(Boolean)}
function erforsche(z){z[6]();store();spiel('win',1.4,.5);
 // Fenster zu, hinschauen, das Haus wächst
 $('forsch').hidden=true;const h=hf;w.blicke(h,2.3);dorfT={t:.55,f:()=>{w.dorfneu(h);w.ruettel(.35);ton('holz',1);schlag(70,.8,.35);spiel('ding',1,.6)}};dorfschild()}
$('zurueckf').onclick=()=>{merk.f=[0,0,0];store();spiel('tap');forschung()};
const forschZu=()=>{$('forsch').hidden=true;spiel('tap');dorfschild()};$('fzu').onclick=forschZu;

// ---------- Schatzdorf ----------
let dorfT=null;const SCH=[];for(let i=0;i<5;i++){const b=document.createElement('button');b.className='hs';b.innerHTML=`<b>${HAUS[i]}</b><i></i>`;b.onclick=()=>{spiel('tap');forschung(i)};$('dorf').appendChild(b);SCH.push(b)}
const dorfstand=()=>({st:stufen(),erf:merk.erf,rang:rang(),siege:K.KARTEN.map((_,i)=>i).filter(i=>merk.sterne[i]),tuerme:merk.offen.map(a=>[a,merk.zier[a]||[0,0,0]])});let DS=null;
function dorfschild(){DS=dorfstand();const r=rang(),a=K.rangAb(r),b=K.rangAb(r+1);SCH.forEach((e,i)=>{const n=machbar(i);klasse(e,'neu',n)});setzeH($('rangb'),`<b>Rang ${r}</b><q><i style="width:${(merk.erf-a)/(b-a)*100|0}%"></i></q>`)}
function insDorf(sieg){// Zwischen zwei Wellen bleibt alles stehen, was gebaut ist. Mitten in der Welle gilt der Stand von ihrem Anfang
 if(!vor&&S&&!S.aus&&S.frist!=null&&(S.T.length||S.welle)){setzeStand(K.kopie(S));store()}
 vor=true;imDorf=true;wahl=0;karte=null;zug=legen=null;schluss=0;unterwegs=0;pause=false;for(const k of['ende','tafel','info','start','auftrag','wesen','licht'])$(k).hidden=true;KB.hidden=true;document.body.classList.remove('aus','tafel','sperr');document.body.classList.add('vor','dorf');$('dorf').hidden=false;w.leeren();w.sicht('dorf');groesse();dorfschild();w.fahre();if(sieg)w.goldregen()}
function ausDorf(){imDorf=false;document.body.classList.remove('dorf');$('dorf').hidden=true;w.sicht('karte');groesse()}

function zurKarte(){ausDorf();$('start').hidden=false;w.leeren();demo();startbild();groesse()}
function dorflauf(dt){bewege(dt);zeit+=dt;if(dorfT&&(dorfT.t-=dt)<=0){dorfT.f();dorfT=null}w.dorfbild(dt,DS);for(const a of w.dorfE.splice(0)){dicht++;if(a==='bumm'){ton('knall',.7*daempf(),1.1);stoss('e',330,95,.3,.6)}else if(SCHUSS[a])SCHUSS[a]()}if((dorfT2-=dt)<0&&$('forsch').hidden){dorfT2=11+R()*8;const m=w.dorfmensch();if(m)blase(DSPRUCH[dorfN++%DSPRUCH.length],...m)}const zu=!$('forsch').hidden;SCH.forEach((e,i)=>{const q=w.hausfuss(i),b=e.offsetWidth/2;e.style.transform=`translate(${kl(q[0],b+4,innerWidth-b-4)-b}px,${q[1]-8}px)`;e.style.opacity=zu?0:kl(w.fahrt()-2.8,0,1)});const t=$('titel'),o=w.fahrt();t.style.opacity=kl((3.4-o)*1.4,0,1)}
function dorfton(T){if(T.k==='gob'){spiel('pop',.7,.8);spiel('bump',.8,.5)}else if(T.k==='busch'){spiel('ding',1.3,.7);blase('Erwischt!',T.x,1.200,T.z,{kurz:1})}else spiel('pop',1.300+R()*.4,.5);if(T.k==='mensch'&&R()<.6||T.k==='huhn'&&R()<.3)dorfT2=Math.max(dorfT2,8),blase(T.k==='huhn'?'Gack!':DSPRUCH[R()*DSPRUCH.length|0],T.x,1.200,T.z,{kurz:T.k==='huhn'})}
const DSPRUCH=['Schon wieder Goblins? Vor dem Frühstück?','Die Mauer hält. Meistens.','Wer hat den Esel gefüttert?','Da läuft ein Busch. Ganz normal.','Der Professor hat wieder gezündelt.','Hat jemand meinen Kochtopf gesehen?','Das Huhn schaut mich komisch an.','Gold zählen macht müde.','Heute rennen sie aber schön geradeaus.','Ich wollte Bäcker werden.'];let dorfT2=7,dorfN=R()*10|0;
cv.addEventListener('pointerdown',e=>{if(!imDorf||!e.isPrimary||Wischschutz.amRand(e.clientY))return;const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let b=-1,bd=70;{const T=w.dorftipp(x,y);if(T){dorfton(T);return}}for(let i=0;i<6;i++){const q=w.hausort(i),d=Math.hypot(q[0]-x,q[1]-y);if(d<bd){bd=d;b=i}}if(b===5){spiel('tap');zurKarte()}else if(b>=0){spiel('tap');forschung(b)}});
$('mission').onclick=()=>{spiel('tap');zurKarte()};

// ---------- Ende ----------
function ende(){const g=S.aus>0,D=$('ende'),n=S.N-S.weg,st=g?K.sterne(S):0,auf=K.KARTEN[K.KA].auf,p=punkte();document.body.classList.add('aus');$('sterne').innerHTML=g?STERN.repeat(3):'';[...$('sterne').children].forEach((s,i)=>{if(st>>i&1){s.classList.add('v');s.style.animationDelay=.2+i*.22+'s'}});D.querySelector('h2').textContent=g?'Schatz gerettet!':'Der Schatz ist weg!';
 D.querySelector('p').textContent=(g?`${S.tot} Goblins verjagt, ${n===S.N?'kein einziges Herz verloren':n+' von '+S.N+' Herzen übrig'}.`+(merk.k+1<K.KARTEN.length&&!offenK(merk.k+1)?` Neue Karte: ${K.KARTEN[merk.k+1].name}!`:'')+(S.h>0?' Krone für Schwer!':''):`In Welle ${S.welle} waren sie schneller.`);setzeH($('eforsch'),'Ins Dorf'+(p>0?`<b>${p}</b>`:''));$('eforsch').hidden=g;$('weiter').textContent=g?'Gold ins Dorf bringen':'Nochmal ab Welle '+S.welle;$('neu').textContent=g?(S.h<1?'Nochmal auf '+GRADN[S.h+1]:'Nochmal'):'Von vorn';setzeH($('sternl'),g?[['Karte geschafft',1],['Mehr als die Hälfte der Herzen',2],[auf[2],4]].map(([t,b])=>`<li class="${st&b?'v':''}">${STERN}${t}</li>`).join(''):'');D.hidden=false;if(!g){// Wer verloren hat, bekommt für die letzte Welle etwas Hilfe
  const k=stand();if(k){merk.pech++;k.weg=Math.min(k.weg,5);k.gold+=60*Math.min(4,merk.pech);if(k.frist==null)k.frist=8;store()}}
 if(g){setzeStand(null);merk.sterne[merk.k]=(merk.sterne[merk.k]||0)|st;if(S.h>0)merk.krone[merk.k]=1;store();melde()}}
function zu(){merkA=K.aufgabe(S)?1:0;seltenT={};$('ende').hidden=true;document.body.classList.remove('aus');schluss=0;wahl=0;karte=null;unterwegs=0;stehen();w.leeren();wn=-1;spiel('tap');Sound.start&&Sound.start()}
$('eforsch').onclick=()=>{spiel('tap');insDorf()};
$('weiter').onclick=()=>{if(S.aus>0){merk.k=Math.min(K.KARTEN.length-1,merk.k+1);merk.pech=0;store();insDorf(true);K.karte(merk.k);w.land();return}S=K.laden(stand(),merk.f);zu()};
$('neu').onclick=()=>{if(S.aus>0)merk.hs[merk.k]=Math.min(1,S.h+1);setzeStand(null);merk.pech=0;store();S=K.neu(haerte(),merk.f);zu();ziel()};

// ---------- Bedienung ----------
const zeiger=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
function baue(a,q){const o=q&&K.einrasten(S,q.x,q.z),t=o&&K.baue(S,a,o.x,o.z);if(t){karte=null;wahl=0;ton('holz',.9);schlag(90,.6,.2);w.wolke(t.x,.1,t.z,9,.26,0xe6d6b4,1.7);return true}wackel(KN[a],'nein');if(S.gold<K.TURM[a].preis)wackel($('geld'),'nein');spiel('bump',1,.5);return false}
function wirf(x,z){if(K.wirf(S,x,z)){karte=null;return true}wackel(KN.fass,'nein');spiel('bump',1,.5);return false}
// Tippen setzt oder wählt; mit gewählter Karte darf der Finger auch liegen bleiben und schieben
let legen=null;
cv.addEventListener('pointerdown',e=>{if(vor||schluss||S.aus||pause||!e.isPrimary)return;const[px,py]=zeiger(e),q=w.feld(px,py);
 if(karte==='fass'){if(q)wirf(q.x,q.z);return}
 // Ein Busch, der läuft? Antippen und er fliegt auf
 if(!karte){let b=null,bd=36;for(const f of S.F){if(!f.tarn||f.tot)continue;const o=w.schirm(f.x,.4,f.z),d=Math.hypot(o[0]-px,o[1]-py);if(d<bd){bd=d;b=f}}if(b){K.enttarne(S,b,'hand');return}}
 // Mit gewählter Karte einen Turm angetippt: dann ist der Turm gemeint
 const t=w.turmBei(px,py,S);if(t)karte=null;
 if(karte){try{cv.setPointerCapture(e.pointerId)}catch(_){}legen={q,weit:false,x:px,y:py};return}
 if(t){if(K.wecke(S,t)){spiel('ding',1.4,.6);w.ruck(t.id,1);w.wolke(t.x,1,t.z,5,.16,0xfff0b0,1);return}wahl=wahl===t.id?0:t.id;spiel('tap');return}
 if(wahl){wahl=0;return}
 // Tiere hüpfen beim Antippen und lassen einmal je Welle eine Münze fallen
 {const a=w.tierBei(px,py);if(a){quak(620+R()*200,2);if(a.lohn!==S.welle){a.lohn=S.welle;S.gold+=2;muenzen(a.x,a.z,2,1)}return}}
 if(q&&K.wegAb(q.x,q.z)<.8&&S.fass>=1&&S.F.length)wirf(q.x,q.z)});
cv.addEventListener('pointermove',e=>{if(!legen)return;const[px,py]=zeiger(e);if(!legen.weit&&Math.hypot(px-legen.x,py-legen.y)>14)legen.weit=true;legen.q=w.feld(px,legen.weit?py-HUB:py)});
const ablegen=e=>{const l=legen;legen=null;if(l&&karte&&karte!=='fass'&&e.type==='pointerup')baue(karte,l.q)};cv.addEventListener('pointerup',ablegen);cv.addEventListener('pointercancel',ablegen);
// Karten antippen oder gleich aufs Feld ziehen. Der Turm schwebt über dem Finger, damit man ihn sieht
const HUB=62;
for(const k of[...ARTEN,'fass']){const b=KN[k];b.addEventListener('pointerdown',e=>{if(!e.isPrimary||pause)return;try{b.setPointerCapture(e.pointerId)}catch(_){}zug={k,x:e.clientX,y:e.clientY,weit:false}});
 b.addEventListener('pointermove',e=>{if(!zug||zug.k!==k)return;if(!zug.weit&&Math.hypot(e.clientX-zug.x,e.clientY-zug.y)>14){if(k==='fass'?S.fass<1:S.gold<K.TURM[k].preis){zug=null;wackel(b,'nein');if(k!=='fass')wackel($('geld'),'nein');spiel('bump',1,.5);return}zug.weit=true;wahl=0;karte=null}
  if(zug.weit){zug.ort=w.feld(e.clientX,e.clientY-HUB);zug.unten=e.clientY>fuss.getBoundingClientRect().top+10}});
 const los=e=>{const z=zug;zug=null;if(!z||z.k!==k||vor||schluss||pause)return;if(e.type==='pointercancel')return;
  if(z.weit){if(z.unten||!z.ort)return;if(k==='fass')wirf(z.ort.x,z.ort.z);else baue(k,z.ort);return}
  if(k==='fass'?S.fass<1:S.gold<K.TURM[k].preis){wackel(b,'nein');if(k!=='fass')wackel($('geld'),'nein');spiel('bump',1,.5);return}wahl=0;karte=karte===k?null:k;spiel('tap')};
 b.addEventListener('pointerup',los);b.addEventListener('pointercancel',los);b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){zug={k,weit:false};los({type:'pointerup'})}})}
$('weg').onclick=()=>{const t=K.finde(S,wahl);if(!t)return;const g=K.verkaufe(S,t);w.wolke(t.x,.3,t.z,12,.32,0xd9c9b0,1.6);ton('holz-bruch',.8);muenzen(t.x,t.z,g,4);wahl=0};
$('ziel').onclick=()=>{const t=K.finde(S,wahl);if(!t)return;t.ziel=K.ZIELE[(K.ZIELE.indexOf(t.ziel)+1)%K.ZIELE.length];spiel('tap',1.2)};$('tzu').onclick=()=>{wahl=0;spiel('tap')};
$('welle').onclick=()=>{if(vor||S.aus||pause)return;if(S.frist==null){if(!S.welle)return;merk.schnell=!merk.schnell;store();spiel('tap',merk.schnell?1.3:.9);wackel($('welle'),'pu')}else K.rufe(S)};

// ---------- Schleife ----------
let tipp=null;
function lauf(dt){dicht*=Math.exp(-dt*5);if(imDorf)return dorflauf(dt);zeit+=dt;bewege(dt);zeitlupe=Math.max(0,zeitlupe-dt);tempo+=((zeitlupe>0?.25:1)-tempo)*Math.min(1,dt*12);let d=dt*tempo;if(haltT>0){haltT-=dt;d*=.08}if(pause)d=0;
 const x2=!vor&&merk.schnell&&zeitlupe<=0?2:1;
 if(!S.aus&&!pause)for(let i=0;i<x2;i++){if(S.frist!=null&&!S.welle&&!vor&&!S.T.length)S.frist=null;K.schritt(S,d)}
 if(vor&&(S.aus||S.welle>6||S.frist==null&&!S.plan.length&&!S.F.length&&!S.offen))demo();
 for(const e of S.E.splice(0))ereignis(e);
 if(schluss){const a=schluss;schluss+=dt;if(a<1.7&&schluss>=1.7)ende()}
 const B={ruhe:vor,wahl,reichweite:null,reich:null,geist:null};
 if(!vor){const ga=zug&&zug.weit?zug.k:legen&&legen.weit?karte:null,o=zug&&zug.weit?zug.ort:legen&&legen.q;
  if(ga&&ga!=='fass'&&o&&!(zug&&zug.unten)){const p=K.einrasten(S,o.x,o.z),q=p||o;B.geist={a:ga,x:q.x,z:q.z,ok:!!p};B.reichweite={x:q.x,z:q.z,r:K.TURM[ga].w.r+(K.TURM[ga].w.r<50?S.B.r||0:0),rot:!p}}
  else if(ga==='fass'&&o)B.reichweite={x:o.x,z:o.z,r:K.FASS.um+(S.B.fassUm||0)};else if(karte==='fass')B.reichweite={x:0,z:0,r:30};
  else if(wahl){const t=K.finde(S,wahl);if(t)B.reichweite={x:t.x,z:t.z,r:t.W.r}}
  // Vor dem ersten Turm: ein Bogen schwebt von der Karte zu einer guten Stelle, bis man es nachmacht
  if(!S.T.length&&!S.welle&&!ga&&!pause){tipp=tipp||beste(S,3.1);const q=zeit%2.8/2.8,e=kl(q*1.7,0,1),m=e*e*(3-2*e),r=KN[karte&&karte!=='fass'?karte:'bogen'].getBoundingClientRect(),v=w.feld(r.left+r.width/2,r.top)||tipp;if(q<.9)B.geist={a:karte&&karte!=='fass'?karte:'bogen',x:v.x+(tipp.x-v.x)*m,z:v.z+(tipp.z-v.z)*m,ok:true};if(q>.5&&q<.9)B.reichweite={x:tipp.x,z:tipp.z,r:3.1}}
  if(!fassGezeigt&&S.fass>=1&&S.F.filter(f=>f.s>5).length>4&&!wahl){fassGezeigt=true;wackel(KN.fass,'hu')}
  if(!wahl&&!karte&&!ga)vorstellen(),B.reich=new Set(S.T.filter(t=>[0,1,2].some(i=>!K.sperre(S,t,i)&&S.gold>=K.kostet(S,t,i))).map(t=>t.id));anzeige()}
 w.bild(d*x2,S,B)}
let lz=0;function bild(t){requestAnimationFrame(bild);const dt=Math.min(.05,(t-lz)/1000||0);lz=t;if(!TEST||!window.Wache.halt)lauf(dt)}
function groesse(weich){leiste();$('info').style.bottom=innerHeight-fuss.getBoundingClientRect().top+10+'px';const r=parseFloat(getComputedStyle($('kopf')).paddingTop)||8;const u=(imDorf?$('mission'):$('start').hidden?fuss:$('kwahl')).getBoundingClientRect().top;w.groesse(r+54,innerHeight-u+4,weich===true)}
function starten(neu){if(neu){setzeStand(null);merk.pech=0;store()}vor=false;const a=stand();S=a?K.laden(a,merk.f):K.neu(haerte(),merk.f);stehen();wn=-1;tipp=null;merkA=K.aufgabe(S)?1:0;zeterT=zeit+6;seltenT={};w.leeren();document.body.classList.remove('vor');$('start').hidden=true;groesse(true);Sound.start&&Sound.start();auspacken();spiel('tap');quak(280,3);if(!a)ziel()}
// Auftrag zu Beginn: ein Satz, der von selbst wieder geht
function ziel(){const e=$('auftrag');const Z=zielArt(),A=K.KARTEN[K.KA].auf;let ab=null;e.innerHTML=`<b>${Z[0]}</b>${Z[1]}<i>${AUFB(A[0])}${A[2]}${STERN}</i>`;e.hidden=false;BEW.set(e,{t:0,f:t=>{if(ab==null&&(t>4.6||S.T.length||S.welle))ab=t;e.style.opacity=ab!=null?Math.max(0,1-(t-ab)*3):Math.min(1,t*4);if(ab!=null&&t>ab+.35||vor){e.hidden=true;return true}return false},bleibt:1})}
function zurueck(){if(!$('forsch').hidden){forschZu();return}if(!imDorf){insDorf();return}if(parent!==window)parent.postMessage('spielkiste:home','*');else location.href='../index.html'}
// Startbild: hinter der Kartenwahl spielt sich die gewählte Karte schon selbst
function karteWahl(d){const n=K.KARTEN.length;merk.k=(merk.k+d+n)%n;merk.pech=0;store();K.karte(merk.k);w.leeren();w.land();demo();startbild()}
const startbild=()=>{const s=stand(),k=$('kwahl'),M=K.KARTEN[merk.k],auf=offenK(merk.k),n=merk.sterne[merk.k]||0,Z=zielArt();setze($('los'),!auf?'Verschlossen':s?'Weiter: Welle\u00a0'+(s.welle+1):'Los geht’s');klasse($('los'),'zu',!auf);$('nochneu').hidden=!s||!auf;$('grad').hidden=!!s||!auf;setzeH($('grad'),'<small>Stufe</small>'+GRADN[haerte()]);klasse(document.body,'sperr',!auf);
 setze(k.querySelector('b'),M.name);setzeH(k.querySelector('span'),[1,2,4].map(i=>STERN.replace('<svg','<svg class="'+(n&i?'v':'')+'"')).join('')+(merk.krone[merk.k]?KRONE:''));setze(k.querySelector('em'),s?GRADN[s.h||0]:`${merk.k+1} von ${K.KARTEN.length}`);
 setzeH($('kziel'),auf?`<span>${bild1(bilder[Z[3]])}<i>${Z[2]}</i></span><span>${AUFB(M.auf[0])}<i>${M.auf[2]}</i>${STERN.replace('<svg','<svg class="'+(n&4?'v':'')+'"')}</span>`:`<span>${SCHLOSS}<i>Schaffe zuerst: ${K.KARTEN[merk.k-1].name}</i></span>`)};
$('grad').onclick=()=>{merk.hs[merk.k]=haerte()>0?-1:haerte()+1;store();spiel('tap',1+haerte()*.2);startbild();wackel($('grad'),'pu')};
$('kl').onclick=()=>{spiel('tap');karteWahl(-1)};$('kr').onclick=()=>{spiel('tap');karteWahl(1)};
$('back').onclick=()=>{spiel('tap');zurueck()};if(window.Zurueck)Zurueck.an({tiefe:()=>imDorf&&$('forsch').hidden?1:2,schritt:zurueck});Sound.button($('snd'));
$('los').onclick=()=>{if(offenK(merk.k))starten(false);else{wackel($('los'),'nein');spiel('bump',1,.5)}};$('nochneu').onclick=()=>starten(true);addEventListener('pointerdown',()=>setTimeout(auspacken,50));
addEventListener('resize',()=>groesse());document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('gesturestart',e=>e.preventDefault());
// Weiter, wo man war: Wer innerhalb einer Viertelstunde zurückkommt, steht wieder im selben Haus oder auf derselben Karte
const HIER=ALT+'-hier.'+ICH;let hier=null;try{hier=JSON.parse(localStorage.getItem(HIER));if(!hier||Date.now()-hier.t>9e5)hier=null}catch(e){}
function merkeOrt(){if(TEST)return;if(!vor&&S&&!S.aus&&S.frist!=null&&(S.T.length||S.welle))setzeStand(K.kopie(S));store();try{localStorage.setItem(HIER,JSON.stringify({t:Date.now(),wo:!vor&&!S.aus?'karte':imDorf?'dorf':'wahl',haus:$('forsch').hidden?-1:hf}))}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)merkeOrt()});addEventListener('pagehide',merkeOrt);addEventListener('message',e=>{if(e.data==='spielkiste:leave')merkeOrt()});
groesse();w.aufwaermen();insDorf();if(hier&&!TEST){if(hier.wo==='karte'){zurKarte();starten(false);addEventListener('pointerdown',()=>Sound.start&&Sound.start(),{once:true})}else{w.fahre(9);if(hier.wo==='wahl')zurKarte();else if(hier.haus>=0)forschung(hier.haus)}}if(TEST)window.Wache={klang:{SCHUSS,ton,stoss,schlag,letzt,puffer,auspacken,ereignis},get S(){return S},set S(x){S=x},K,w,lauf,starten,halt:false,get wahl(){return wahl},set wahl(x){wahl=x},merk,forschung,punkte,insDorf,dorfschild,startbild,offenK};
store();requestAnimationFrame(t=>{lz=t;bild(t);$('lade').classList.add('weg')});
})();
