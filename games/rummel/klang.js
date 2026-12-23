// Kugelwirbel – Klang der Tische: Jedes Teil klingt anders, links im Bild klingt links, und die Kugel rollt hörbar.
// Lädt vor rules.js (hört die Ereignisse zuerst) und nutzt Ausgang und Tonschalter aus sound.js.
(()=>{
const RP=globalThis.RP,S=RP.S,T=RP.T,N={flip:'tiefe/flip',flip2:'tiefe/flip2',fels:'tiefe/fels',weich1:'tiefe/qualle',weich2:'tiefe/qualle2',schnapp:'tiefe/schnapp',holz:'tiefe/holz',tief:'tiefe/tief',perle:'tiefe/perle',stoss:'tiefe/stoss',weg:'tiefe/weg',...(RP.CFG&&RP.CFG.klang)};
const roh={},buf={},zul={};let c=null,aus=null,cur=null;
for(const k in N)fetch('../sfx/'+N[k]+'.mp3').then(r=>r.ok?r.arrayBuffer():null).then(a=>{if(a){roh[k]=a;dek()}}).catch(()=>{});
function dek(){if(!c)return;for(const k in roh){const a=roh[k];delete roh[k];c.decodeAudioData(a,b=>{buf[k]=b},()=>{})}}
const netz=()=>{const k=globalThis.Sound&&Sound.knoten&&Sound.knoten();if(!k)return false;if(!c){c=k.ctx;aus=c.createGain();aus.gain.value=1.15;aus.connect(k.master);dek();rollen()}return true};
const spiel=RP.klingt=(n,x=188,laut=.5,hoehe=1,o={})=>{if(!netz()||!buf[n])return false;const t=c.currentTime;if(t-(zul[n]||-9)<(o.min??.045))return true;zul[n]=t;const s=c.createBufferSource(),g=c.createGain();s.buffer=buf[n];s.playbackRate.value=hoehe*(1+(Math.random()-.5)*(o.streu??.06));g.gain.value=laut;s.connect(g);
 if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=Math.max(-.6,Math.min(.6,(x-188)/300));g.connect(p);p.connect(aus)}else g.connect(aus);s.start(t+(o.nach||0));return true};
// Töne einer Leiter, damit Treffer nacheinander eine kleine Melodie ergeben
const TL=[0,2,4,7,9,12,14,16,19],ton=(i,x,laut=.45,nach=0)=>spiel('perle',x,laut,Math.pow(2,TL[Math.max(0,Math.min(8,i))]/12),{streu:0,min:0,nach});
// Rollgeräusch: gefiltertes Rauschen, dessen Stärke und Farbe dem Tempo der Kugel folgt
let rG=null,rF=null;function rollen(){const n=c.sampleRate*2,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let q=0;for(let i=0;i<n;i++){q=q*.86+(Math.random()*2-1)*.14;d[i]=q*2.2}for(let i=0;i<2000;i++)d[i]=d[i]*i/2000+d[n-2000+i]*(1-i/2000);
 const s=c.createBufferSource();s.buffer=b;s.loop=true;s.loopEnd=(n-2000)/c.sampleRate;rF=c.createBiquadFilter();rF.type='bandpass';rF.Q.value=.8;rG=c.createGain();rG.gain.value=0;s.connect(rF);rF.connect(rG);rG.connect(aus);s.start()}
RP.klangBild=()=>{if(!rG)return;if(!netz())return RP.klangAus();let v=0,f=300;if(!RP.pause)for(const b of S.balls){let k=0,h=0;if(b.st==='ride'&&!b.hidden){k=Math.min(1,b.rv/900)*.9;h=900+b.rv*.7}else if(b.st==='free'){const s=Math.hypot(b.vx,b.vy);k=Math.min(1,s/1400)*.5;h=220+s*.35}if(k>v){v=k;f=h}}rG.gain.setTargetAtTime(v*.13,c.currentTime,.05);rF.frequency.setTargetAtTime(f,c.currentTime,.05)};
RP.klangAus=()=>{if(rG)rG.gain.setTargetAtTime(0,c.currentTime,.03)};
RP.onEvent((n,b,a,i)=>{cur={n,x:b.x,a,i,t:S.time};if(n==='wall'&&a>150)spiel('fels',b.x,Math.min(.5,.04+a/2600),.95,{streu:.22,min:.06})});
const TEIL={
 'wall:bounce':()=>1,
 'bumper:bumper':e=>spiel(e.a%2?'weich2':'weich1',e.x,.6,.9+Math.min(8,RP.G.chain||0)*.06),
 'drop:brick':e=>{spiel('schnapp',e.x,.5);return ton(T.drops.filter(d=>!d.up).length+1,e.x)},
 'shoot:pop':e=>{spiel('schnapp',e.x,.4,1.2);return ton(RP.G.shoot.filter(Boolean).length+2,e.x,.4)},
 'luke:brick':e=>{spiel('holz',e.x,.4,1.3);return ton(RP.G.ob.an.filter(Boolean).length*2+1,e.x,.45)},
 'obenPlus:ding':e=>{spiel('holz',e.x,.4,1.3);return ton(RP.G.weckN+1,e.x,.45)},
 'kirsche:pop':e=>{spiel('weich1',e.x,.5,1.4);return ton(RP.G.weckN+2,e.x,.45)},
 'schub:bump':e=>spiel('stoss',e.x,.4,1.3),
 'fass:bumper':e=>spiel('holz',e.x,.55,.75),
 'glocke:ding':e=>{ton(4,e.x,.5);ton(8,e.x,.3,.02);return ton(6,e.x,.25,.12)},
 'sling:bump':e=>spiel('holz',e.a?250:120,.5,1.35),
 'rampIn:whoosh':e=>spiel('weg',e.x,.3,1.5,{min:.2}),
 'rampFail:bump':e=>spiel('stoss',e.x,.25,1.2),
 'rampOut:ding':e=>{const k=RP.G.combo||0;ton(k+1,e.x,.45);return ton(k+3,e.x,.45,.09)},
 'scoop:cork':e=>{spiel('holz',e.x,.55,.8);return spiel('tief',e.x,.45)},
 'sensor:ding':e=>e.a.id==='lane'?ton(e.a.i+3,e.x,.4):ton(5,e.x,.4),
 'sensor:tap':e=>e.a.id==='spin'?spiel('schnapp',e.x,.16,1.7):ton(6,e.x,.16),
 'sensor:lose':e=>spiel('weg',e.x,.3,.8),
 'drain:lose':e=>spiel('weg',e.x,.5,.7)};
let seite=188;RP.klangSeite=(s,ab)=>{seite=s?290:86;if(!ab)spiel('flip',seite,.12,.72,{min:.02})};
// true = selbst gespielt, sonst spielt sound.js den üblichen Klang
RP.klang=n=>{if(!netz()||!Object.keys(buf).length)return false;if(n==='flip')return spiel(Math.random()<.5?'flip':'flip2',seite,.5,1,{min:.02});
 const e=cur&&cur.t===S.time?cur:null,f=e&&TEIL[e.n+':'+n];if(f)return!!f(e);if(n==='tap'&&!e)return RP.G.spinV?spiel('schnapp',30,.14,1.7):false;return false};
RP.klangFx=n=>{const k=RP.CFG&&RP.CFG.klangFx&&RP.CFG.klangFx[n];if(k)for(const[a,laut,h,min]of k)spiel(a,188,laut,h||1,{min:min||.1,streu:.05})};
})();
