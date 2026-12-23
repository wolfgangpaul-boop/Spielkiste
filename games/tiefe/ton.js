// In die Tiefe – Klang: jedes Teil hat seinen eigenen Klang, links im Bild klingt links
(()=>{
const TF=globalThis.TF,A=TF.ton={},roh={},buf={};let c=null,aus=null,mus=null,musG=null,zuletzt={};
const N={flip:'flip',flip2:'flip2',fels:'fels',qualle:'qualle',qualle2:'qualle2',schnapp:'schnapp',holz:'holz',tief:'tief',perle:'perle',stoss:'stoss',jubel:'jubel',weg:'weg',auf:'../flipper/krake-auf',hihi:'../flipper/krake-hihi',lacht:'../flipper/krake-lacht'};
for(const k in N)fetch('../sfx/tiefe/'+N[k]+'.mp3').then(r=>r.ok?r.arrayBuffer():null).then(a=>{if(a){roh[k]=a;dek()}}).catch(()=>{});
fetch('../music/meer-main.m4a').then(r=>r.ok?r.arrayBuffer():null).then(a=>{if(a){roh._mus=a;dek()}}).catch(()=>{});
A.an=localStorage.getItem('spielkiste.tiefe.ton')!=='aus';
function dek(){if(!c)return;for(const k in roh){const a=roh[k];delete roh[k];c.decodeAudioData(a,b=>{buf[k]=b;if(k==='_mus')musik()},()=>{})}}
function musik(){if(!buf._mus||mus)return;mus=c.createBufferSource();mus.buffer=buf._mus;mus.loop=true;const f=A.filter=c.createBiquadFilter();f.type='lowpass';f.frequency.value=9000;musG=c.createGain();musG.gain.value=.30;mus.connect(f);f.connect(musG);musG.connect(aus);mus.start()}
A.wecken=()=>{if(!c){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;c=new C();const k=c.createDynamicsCompressor();k.threshold.value=-14;k.ratio.value=5;k.connect(c.destination);aus=c.createGain();aus.gain.value=A.an?1:0;aus.connect(k);dek()}if(c.state==='suspended'&&!document.hidden)c.resume()};
A.schalte=()=>{A.an=!A.an;localStorage.setItem('spielkiste.tiefe.ton',A.an?'an':'aus');if(aus)aus.gain.setTargetAtTime(A.an?1:0,c.currentTime,.03);return A.an};
document.addEventListener('visibilitychange',()=>{if(!c)return;document.hidden?c.suspend():c.resume()});
// Je tiefer, desto gedämpfter klingt die Musik, wie unter Wasser
A.tiefe=k=>{if(A.filter)A.filter.frequency.setTargetAtTime([9000,2600,1100][k%3],c.currentTime,1.2)};
const spiel=A.spiel=(n,o={})=>{if(!c||!A.an||!buf[n])return;const t=c.currentTime;if(t-(zuletzt[n]||-9)<(o.min||.045))return;zuletzt[n]=t;const s=c.createBufferSource(),g=c.createGain();s.buffer=buf[n];s.playbackRate.value=(o.hoehe||1)*(1+(Math.random()-.5)*(o.streu??.06));g.gain.value=o.laut??.6;s.connect(g);if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=Math.max(-.6,Math.min(.6,(o.x||0)/7));g.connect(p);p.connect(aus)}else g.connect(aus);s.start()};
// Schiffsglocke: echte Glocken-Teiltöne, weich angeschlagen
function glocke(x,v,n){if(!c||!A.an)return;const t=c.currentTime,f0=196*Math.pow(2,[0,3,5,7,10,12][n%6]/12),g=c.createGain();g.gain.value=.17*Math.min(1,.5+v/16);g.connect(aus);for(const[r,a,d]of[[.5,.7,2.8],[1,1,2.3],[1.2,.55,1.6],[1.5,.4,1.2],[2,.5,1.0],[2.7,.2,.5]]){const o=c.createOscillator(),q=c.createGain();o.frequency.value=f0*r;q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(a,t+.006);q.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(q);q.connect(g);o.start(t);o.stop(t+d+.05)}spiel('fels',{x,laut:.5,hoehe:1.4})}
const TL=[0,2,4,7,9,12,14,16];const perle=(i,x,laut=.55)=>spiel('perle',{x,laut,hoehe:Math.pow(2,(TL[Math.min(7,i)])/12),streu:0,min:.02});
TF.hoer((n,a,b,v)=>{const S=TF.S;switch(n){
 case'flip':spiel(Math.random()<.5?'flip':'flip2',{x:a?3:-3,laut:.55,min:.02});break;
 case'los':spiel('flip',{x:a?3:-3,laut:.14,hoehe:.72,min:.02});break;
 case'tock':spiel('fels',{x:a.x,laut:Math.min(.55,.05+b*.035),hoehe:.9,streu:.2,min:.06});break;
 case'qualle':spiel(b.ph>1?'qualle':'qualle2',{x:a.x,laut:.6,hoehe:.9+Math.min(8,S.kombo)*.06});break;
 case'spitze':spiel('qualle2',{x:a.x,laut:.5,hoehe:1.3});break;
 case'fass':spiel('holz',{x:a.x,laut:.6,hoehe:.8});break;
 case'planke':spiel('holz',{x:a.x,laut:.8});spiel('schnapp',{x:a.x,laut:.4,hoehe:.8});break;
 case'muschel':spiel('schnapp',{x:a.x,laut:.5});if(b.n>=b.soll){perle(2,a.x);setTimeout(()=>perle(4,a.x),110)}else perle(0,a.x,.4);break;
 case'glocke':glocke(a.x,v,b.n);break;
 case'laterne':{const k=S.dinge.filter(q=>q.art==='laterne'&&q.n).length;perle(k,a.x);spiel('schnapp',{x:a.x,laut:.3,hoehe:1.3});break}
 case'schnarch':spiel('qualle',{x:a.x,laut:.45,hoehe:.6});break;
 case'wach':spiel('auf',{laut:.6});break;
 case'kitzel':if(b.n<b.soll)spiel('hihi',{laut:.6,min:.4});else spiel('qualle',{laut:.5});break;
 case'offen':spiel(S.ort.id==='tiefsee'?'lacht':'jubel',{laut:.55,streu:0});break;
 case'perle':perle(b-1,a.x);break;
 case'tauchen':spiel('tief',{laut:.9});setTimeout(()=>spiel('weg',{laut:.35,hoehe:.8}),250);break;
 case'blase':case'ende':spiel('weg',{laut:.6});break;
 case'stroemung':spiel('weg',{laut:.25,hoehe:1.3});break;
 case'neu':spiel('stoss',{laut:.35});A.tiefe(0);break;case'kammer':A.tiefe(S.k);break}});
})();
