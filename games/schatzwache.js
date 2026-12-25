// Schatzwache: Ablauf, Klang und Bedienung. Gerechnet wird in schatzwache-kern.js, gezeichnet in schatzwache-welt.js.
(function(){
'use strict';
const $=q=>document.getElementById(q),K=TDKern,R=Math.random,kl=(x,a,b)=>x<a?a:x>b?b:x,SP='spielkiste.schatzwache',cv=$('cv'),NAME={bogen:'Bogen',kanone:'Kanone',eis:'Eis',blitz:'Blitz'},ARTEN=Object.keys(NAME),TEST=location.hash==='#test';
let merk={v:1,h:0,stand:null,pech:0};try{const a=JSON.parse(localStorage.getItem(SP));if(a&&a.v===1&&!TEST)merk=a}catch(e){}const store=()=>{if(!TEST)try{localStorage.setItem(SP,JSON.stringify(merk))}catch(e){}};
const w=SchatzWelt(cv),bilder=w.fotos();

// ---------- Klang ----------
const roh={},puffer={},letzt={};const lade=(n,u)=>fetch(u).then(r=>r.ok?r.arrayBuffer():null).then(a=>{if(a)(roh[n]=roh[n]||[]).push(a)}).catch(()=>{});
for(const n of['holz','holz-bruch','stein','knall','abschuss','eis','eis-bruch'])for(let i=1;i<4;i++)lade(n,'../sfx/igel/'+n+'-'+i+'.mp3');for(const n of['jubel','tief'])lade(n,'../sfx/tiefe/'+n+'.mp3');
const knoten=()=>window.Sound&&Sound.knoten&&Sound.knoten();let vor=true,tempo=1;
const frei=(n,t,d)=>{if(letzt[n]&&t-letzt[n]<d)return false;letzt[n]=t;return true};
function auspacken(){const k=knoten();if(!k)return;for(const n in roh)for(const a of roh[n].splice(0))k.ctx.decodeAudioData(a,b=>(puffer[n]=puffer[n]||[]).push(b),()=>{})}
function ton(n,v,r,ab){const k=knoten(),L=puffer[n];if(vor||!k||!L||!L.length)return;const t=k.ctx.currentTime;if(!frei(n,t,ab||.06))return;const q=k.ctx.createBufferSource(),g=k.ctx.createGain();q.buffer=L[R()*L.length|0];q.playbackRate.value=(r||1)*(.93+R()*.14)*(tempo<.6?.75:1);g.gain.value=(v==null?1:v)*.6;q.connect(g).connect(k.master);q.start()}
const spiel=(n,r,v)=>Sound.play(n,{rate:r||1,vol:v==null?1:v});
let rausch=null;function rauschen(c){if(!rausch){rausch=c.createBuffer(1,c.sampleRate,c.sampleRate);const d=rausch.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1}return rausch}
function schlag(tief,laut,dauer,ab){const k=knoten();if(vor||!k)return;const c=k.ctx,t=c.currentTime;if(!frei('s'+(tief>100),t,ab||.05))return;const q=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();q.buffer=rauschen(c);f.type='lowpass';f.frequency.setValueAtTime(tief*(9+R()*5),t);f.frequency.exponentialRampToValueAtTime(tief,t+dauer);g.gain.setValueAtTime(laut,t);g.gain.exponentialRampToValueAtTime(.001,t+dauer);q.connect(f).connect(g).connect(k.master);q.start(t,R()*.3,dauer);
 const o=c.createOscillator(),h=c.createGain();o.frequency.setValueAtTime(tief*1.5,t);o.frequency.exponentialRampToValueAtTime(tief*.4,t+dauer*.7);h.gain.setValueAtTime(laut*.9,t);h.gain.exponentialRampToValueAtTime(.001,t+dauer*.8);o.connect(h).connect(k.master);o.start(t);o.stop(t+dauer)}
// Pfeil: kurzes Schnalzen der Sehne. Blitz: knisterndes Zischen
function sehne(){const k=knoten();if(vor||!k)return;const c=k.ctx,t=c.currentTime;if(!frei('sehne',t,.07))return;const o=c.createOscillator(),g=c.createGain(),h=300+R()*70;o.type='triangle';o.frequency.setValueAtTime(h,t);o.frequency.exponentialRampToValueAtTime(h*.45,t+.09);g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+.1);o.connect(g).connect(k.master);o.start(t);o.stop(t+.11)}
function zisch(){const k=knoten();if(vor||!k)return;const c=k.ctx,t=c.currentTime;if(!frei('zisch',t,.1))return;const q=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();q.buffer=rauschen(c);f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(2600,t);f.frequency.exponentialRampToValueAtTime(500,t+.2);for(let i=0;i<5;i++){g.gain.setValueAtTime(.26*(1-i/6),t+i*.04);g.gain.linearRampToValueAtTime(.03,t+i*.04+.03)}g.gain.linearRampToValueAtTime(0,t+.24);q.connect(f).connect(g).connect(k.master);q.start(t,R()*.5,.25)}
// Goblinstimme: quäkende Silben
let sprach=-9;function quak(hoch,n){const k=knoten();if(vor||!k)return;const c=k.ctx;let t=c.currentTime;if(t-sprach<.45)return;sprach=t;for(let i=0;i<(n||2);i++){const o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain(),h=hoch*(.85+R()*.5),l=.06+R()*.07;o.type='sawtooth';o.frequency.setValueAtTime(h,t);o.frequency.linearRampToValueAtTime(h*(.8+R()*.6),t+l);f.type='bandpass';f.Q.value=5;f.frequency.setValueAtTime(600+R()*500,t);f.frequency.linearRampToValueAtTime(900+R()*900,t+l);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.15,t+.012);g.gain.linearRampToValueAtTime(0,t+l);o.connect(f).connect(g).connect(k.master);o.start(t);o.stop(t+l+.02);t+=l+.025}}
// Kriegshorn vor jeder Welle
function horn(tief){const k=knoten();if(vor||!k)return;const c=k.ctx,t=c.currentTime;for(const[a,d,h]of tief?[[0,1.3,82]]:[[0,.22,147],[.26,.6,196]])for(const m of[1,1.006,2]){const o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain();o.type='sawtooth';o.frequency.setValueAtTime(h*m*.94,t+a);o.frequency.linearRampToValueAtTime(h*m,t+a+.07);f.type='lowpass';f.frequency.setValueAtTime(300,t+a);f.frequency.linearRampToValueAtTime(900,t+a+.12);g.gain.setValueAtTime(0,t+a);g.gain.linearRampToValueAtTime(m===2?.03:.085,t+a+.05);g.gain.setValueAtTime(m===2?.03:.085,t+a+d*.6);g.gain.linearRampToValueAtTime(0,t+a+d);o.connect(f).connect(g).connect(k.master);o.start(t+a);o.stop(t+a+d+.02)}}

// ---------- Stand ----------
let S,wahl=-1,karte=null,zug=null,unterwegs=0,zeit=0,haltT=0,zeitlupe=0,fassGezeigt=false,vorfuehr=true,schluss=0,huT=0,gerettetT=-9;
function demo(){S=K.neu(0);[['bogen',3,2],['kanone',6,1],['blitz',9,1],['eis',4,1],['bogen',1,1],['kanone',10,2]].forEach(([a,i,l])=>{S.gold=9e3;K.baue(S,i,a);for(let k=0;k<l;k++)K.steigere(S,i)});S.gold=0;S.welle=0;S.frist=0;for(let i=0;i<300;i++)K.schritt(S,1/30);S.E.length=0}

// ---------- Anzeige ----------
const fuss=$('fuss'),KN={};for(const a of ARTEN){const b=document.createElement('button');b.className='kf';b.innerHTML=`<img alt="" src="${bilder[a][0]}"><b>${NAME[a]}</b><span><i class="mu"></i>${K.TURM[a].preis[0]}</span>`;KN[a]=b}
{const b=document.createElement('button');b.className='kf';b.id='fass';b.innerHTML=`<img alt="" src="${bilder.fass}"><div class="lad"><i></i></div><b>Fass</b>`;KN.fass=b;const u=document.createElement('button');u.className='kf';u.id='ausbau';u.innerHTML='<img alt=""><b></b><span><i class="mu"></i><u style="text-decoration:none"></u></span>';KN.ausbau=u;const v=document.createElement('button');v.className='kf';v.id='weg';v.innerHTML='<b>Verkaufen</b><span><i class="mu"></i><u style="text-decoration:none"></u></span>';KN.weg=v}
for(const k of['ausbau','weg',...ARTEN,'fass'])fuss.appendChild(KN[k]);
const setze=(e,t)=>{if(e.textContent!==String(t))e.textContent=t},klasse=(e,k,an)=>{if(e.classList.contains(k)!==!!an)e.classList.toggle(k,!!an)};
// Bewegungen der Leisten laufen im Spieltakt. Als CSS-Animation hielt der Browser beim ersten Mal eine halbe Sekunde lang alles an
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,BEW=new Map(),ART_={pu:[.18,q=>`scale(${1+.1*Math.sin(q*Math.PI)})`],nein:[.4,q=>`translateX(${Math.sin(q*Math.PI*4)*6*(1-q)}px)`],weh:[.5,q=>`translateX(${Math.sin(q*Math.PI*5)*7*(1-q)}px)`],hu:[3.3,q=>`translateY(${-10*Math.max(0,Math.sin(Math.min(1,q*3%1/.6)*Math.PI))}px)`]};
const wackel=(b,k)=>{if(!(still&&k==='hu'))BEW.set(b,{t:0,k})};
function bewege(dt){for(const[b,m]of BEW){m.t+=dt;if(m.f){if(m.f(m.t)){b.remove();BEW.delete(b)}continue}const[d,f]=ART_[m.k];if(m.t>=d){b.style.transform='';BEW.delete(b)}else b.style.transform=(b.classList.contains('an')?'translateY(-12px) ':'')+f(m.t/d)}}
let wn=-1;function anzeige(){const g=Math.max(0,Math.round(S.gold-unterwegs));setze($('geld').lastChild,g);setze($('schatz').lastChild,10-S.weg-S.F.reduce((a,f)=>a+f.beute,0));
 const t=wahl>=0?S.T[wahl]:null;for(const k in KN)KN[k].hidden=k==='ausbau'||k==='weg'?!t:!!t&&k!=='fass';
 for(const a of ARTEN){klasse(KN[a],'arm',S.gold<K.TURM[a].preis[0]);klasse(KN[a],'an',karte===a)}
 klasse(KN.fass,'arm',S.fass<1);klasse(KN.fass,'an',karte==='fass');KN.fass.children[1].firstChild.style.height=(1-S.fass)*100+'%';
 if(t){const p=K.ausbau(t),b=KN.ausbau;klasse(b,'voll',!p);klasse(b,'arm',p&&S.gold<p);const src=bilder[t.a][Math.min(2,t.l+1)];if(b.dataset.s!==t.a+t.l){b.dataset.s=t.a+t.l;b.firstChild.src=src}setze(b.children[1],p?'Ausbauen':'Voll ausgebaut');if(p)setze(b.lastChild.lastChild,p);setze(KN.weg.lastChild.lastChild,K.erloes(t))}
 // Schild mit der nächsten Welle
 const W=$('welle'),nr=S.frist!=null?S.welle:Math.max(0,S.welle-1),da=S.frist!=null;if(wn!==nr){wn=nr;const L=[...new Set(K.WELLE[nr].map(q=>q[0]))].sort((a,b)=>(b==='boss')-(a==='boss')).slice(0,3);W.children[2].innerHTML=L.map(a=>`<img alt="" src="${bilder[a]}">`).join('');setze(W.children[1],'Welle '+(nr+1))}
 klasse(W,'da',da);const b=K.bonus(S);const txt=!da?'':b?'+'+b:'Los!';if(W.dataset.t!==txt){W.dataset.t=txt;W.children[3].innerHTML=b?'<i class="mu"></i>'+txt:txt}W.children[3].hidden=!da;W.firstChild.style.height=da&&S.welle?kl(1-S.frist/K.PAUSE,0,1)*100+'%':'0';W.hidden=S.welle>=K.WELLE.length&&!da}
function text(t,x,y,z,k){if(vor)return;const e=document.createElement('div'),p=w.schirm(x,y,z);e.className='ft '+(k||'');e.textContent=t;document.body.appendChild(e);const b=e.offsetWidth/2+10;const X=kl(p[0],b,innerWidth-b),Y=kl(p[1],100,innerHeight-150),D=/gr/.test(k)?1.8:1.25;
 const f=t=>{const q=t/D,g=q<.14?.3+.9*q/.14:q<.24?1.2-.2*(q-.14)/.1:1,h=q<.72?0:(q-.72)/.28;e.style.opacity=q<.1?q*10:1-h;e.style.transform=`translate(${X}px,${Y}px) translate(-50%,${-60-130*h*h}%) scale(${g})`;return q>=1};f(0);BEW.set(e,{t:0,f})}

// ---------- Ereignisse aus dem Kern ----------
function geldZiel(){const r=$('geld').getBoundingClientRect();return[r.left+22,r.top+26]}
function ereignis(e){switch(e.t){
 case'schuss':{const t=S.T[e.i];if(!t)break;w.ruck(e.i);const m=w.muendung(e.i);if(t.a==='bogen')sehne();else if(t.a==='kanone'){schlag(95,.42,.22);ton('abschuss',.3,.8);w.wolke(...m,5,.2,0xe9e2da,1.2)}else if(t.a==='eis'){ton('eis',.4,1.1,.15);w.eisstoss(t.x,t.z,e.r)}else{zisch();w.blitz(t.x,w.kopfhoehe(e.i)+.35,t.z,e.P)}break}
 case'pfeil':if(e.a==='panzer')schlag(260,.12,.05);break;
 case'einschlag':w.bumm(e.x,e.z,.6+e.l*.13);ton('knall',.36,1.15);schlag(80,.4,.25);break;
 case'wurf':spiel('whoosh',.8,.7);break;
 case'fass':w.bumm(e.x,e.z,1.35,true);ton('knall',1,.8,.01);schlag(46,1.25,.8,.01);haltT=.07;if(e.n>3){text('×'+e.n,e.x,1.4,e.z,'gr');spiel('ding',1.2,.8)}break;
 case'bombe':w.bumm(e.x,e.z,1.05,true);ton('knall',.8,1,.01);schlag(58,.9,.5,.01);haltT=.04;break;
 case'tot':{const f=e.f,boss=f.a==='boss';w.falle(f,e.art,e.x,e.z);if(e.art==='eis')ton('eis-bruch',.45);if(R()<.35||boss)quak(boss?110:f.a==='panzer'?190:320,boss?7:2);if(!vor){const n=boss?16:Math.min(3,1+e.gold/5|0);unterwegs+=e.gold;let rest=e.gold;for(let j=0;j<n;j++){const g=j===n-1?rest:Math.floor(e.gold/n);rest-=g;w.fliege('m',f.x,.6,f.z,j*.05,geldZiel(),()=>{unterwegs-=g;wackel($('geld'),'pu');if(knoten()&&frei('mz',knoten().ctx.currentTime,.05))spiel('pop',1.4+R()*.2,.28)})}}
  if(boss){zeitlupe=1.1;schlag(42,1.4,1,.01);w.bumm(f.x,f.z,1.6,true);w.muenzregen(f.x,f.z,46);text('Häuptling besiegt!',0,1.5,f.z)}break}
 case'klau':w.truheHupf();quak(360,4);ton('jubel',.45);wackel($('schatz'),'weh');if(!vor)text('−'+e.n,K.TRUHE.x,1.7,K.TRUHE.z,'ro');break;
 case'zurueck':w.fliege('sack',e.f.x,.8,e.f.z,.1,null,()=>{w.truheHupf();spiel('ding',1.1,.7)});if(!vor&&zeit-gerettetT>2.5){gerettetT=zeit;text('Gerettet!',e.f.x,1.3,e.f.z,'we')}break;
 case'weg':spiel('lose',1.3,.5);wackel($('schatz'),'weh');break;
 case'stampf':w.wolke(e.x,.1,e.z,16,.42,0xd9c096,3);w.ruettel(.45);schlag(50,1,.5);if(e.T.length)ton('holz-bruch',.7);break;
 case'welle':if(vor)break;horn(e.n===K.WELLE.length);if(e.b){text('+'+e.b,2,1,-5.4);spiel('ding',.9,.6)}text(e.n===K.WELLE.length?'Der Häuptling!':'Welle '+e.n,0,1,-1.5,'gr we');{const k=K.kopie(S);k.welle=e.n-1;merk.stand=k;store()}break;
 case'verloren':schluss=.001;Sound.stop&&Sound.stop();spiel('lose',.8);break;
 case'gewonnen':if(vor)break;schluss=.001;spiel('win');for(let i=0;i<3;i++)setTimeout(()=>w.muenzregen(K.TRUHE.x+i*1.6,K.TRUHE.z-i*2,18),i*260);break}}

// ---------- Ende ----------
const STERN='<svg viewBox="0 0 34 34"><path d="M17 3l4.300 9 9.700 1.300-7.100 6.800 1.800 9.900L17 25.200 8.300 30l1.800-9.900L3 13.300l9.700-1.300z"/></svg>';
function ende(){const g=S.aus>0,D=$('ende'),n=10-S.weg,m=Math.max(1,Math.round(S.zeit/60)),st=n>9?3:n>5?2:1;document.body.classList.add('aus');$('sterne').innerHTML=g?STERN.repeat(3):'';[...$('sterne').children].forEach((s,i)=>{if(i<st){s.classList.add('v');s.style.animationDelay=.2+i*.22+'s'}});D.querySelector('h2').textContent=g?'Schatz gerettet!':'Der Schatz ist weg!';
 D.querySelector('p').textContent=g?`${S.tot} Goblins verjagt, ${n===10?'der ganze Schatz ist':n+' von 10 Säcken sind'} noch da.`:`In Welle ${S.welle} waren sie schneller.`;$('weiter').textContent=g?'Nochmal, aber härter':'Nochmal ab Welle '+S.welle;$('neu').textContent=g?'Genauso nochmal':'Von vorn';D.hidden=false;if(g){merk.stand=null;store()}}
function zu(){$('ende').hidden=true;document.body.classList.remove('aus');schluss=0;wahl=-1;karte=null;unterwegs=0;w.leeren();wn=-1;spiel('tap');Sound.start&&Sound.start()}
$('weiter').onclick=()=>{if(S.aus>0){merk.h=S.h+1;merk.pech=0;S=K.neu(merk.h)}else{merk.pech++;const k=Object.assign({},merk.stand);k.weg=Math.min(k.weg,5);k.schatz=10-k.weg;k.gold+=40*Math.min(3,merk.pech);S=K.laden(k);if(S.frist==null)S.frist=6}store();zu()};
$('neu').onclick=()=>{const h=S.h;merk.stand=null;merk.pech=0;store();S=K.neu(h);zu()};

// ---------- Bedienung ----------
const zeiger=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
function baue(i,a){if(K.baue(S,i,a)){karte=null;wahl=-1;const p=K.PLATZ[i];ton('holz',.9);schlag(90,.6,.2);w.wolke(p[0],.1,p[1],9,.26,0xe6d6b4,1.7);return true}wackel(KN[a],'nein');wackel($('geld'),'nein');spiel('bump',1,.5);return false}
function wirf(x,z){if(K.wirf(S,x,z)){karte=null;return true}wackel(KN.fass,'nein');spiel('bump',1,.5);return false}
const wegNah=q=>{let b=null,d=1.15;for(let s=0;s<K.LANG;s+=.2){const o=K.ort(s),e=Math.hypot(o.x-q.x,o.z-q.z);if(e<d){d=e;b=[o.x,o.z]}}return b};
cv.addEventListener('pointerdown',e=>{if(vor||schluss||S.aus||!e.isPrimary)return;const[px,py]=zeiger(e),i=w.platzBei(px,py,S),q=w.feld(px,py);
 if(karte==='fass'){if(q)wirf(q.x,q.z);return}
 if(i>=0){const t=S.T[i];if(t){if(K.wecke(S,i)){spiel('ding',1.4,.6);w.ruck(i,1);w.wolke(t.x,1,t.z,5,.16,0xfff0b0,1);return}karte=null;wahl=wahl===i?-1:i;spiel('tap')}else if(karte)baue(i,karte);else{wahl=wahl===i?-1:i;spiel('tap',1.2);if(wahl>=0)for(const a of ARTEN)if(S.gold>=K.TURM[a].preis[0])wackel(KN[a],'hu')}return}
 if(wahl>=0||karte){wahl=-1;karte=null;return}
 const n=q&&wegNah(q);if(n&&S.fass>=1&&S.F.length)wirf(q.x,q.z)});
// Karten antippen oder gleich aufs Feld ziehen
for(const k of[...ARTEN,'fass']){const b=KN[k];b.addEventListener('pointerdown',e=>{if(!e.isPrimary)return;try{b.setPointerCapture(e.pointerId)}catch(_){}zug={k,x:e.clientX,y:e.clientY,weit:false,ziel:-1}});
 b.addEventListener('pointermove',e=>{if(!zug||zug.k!==k)return;if(!zug.weit&&Math.hypot(e.clientX-zug.x,e.clientY-zug.y)>16){if(k==='fass'?S.fass<1:S.gold<K.TURM[k].preis[0]){zug=null;wackel(b,'nein');spiel('bump',1,.5);return}zug.weit=true;wahl=-1;karte=k}
  if(zug.weit){const px=e.clientX,py=e.clientY-44;zug.p=[px,py];if(k==='fass'){const q=w.feld(px,py);zug.ort=q}else zug.ziel=w.platzBei(px,py,S,true,2.2)}});
 const los=e=>{const z=zug;zug=null;if(!z||z.k!==k||vor||schluss)return;if(e.type==='pointercancel'){karte=null;return}
  if(z.weit){karte=null;const unten=e.clientY>innerHeight-90;if(k==='fass'){if(z.ort&&!unten)wirf(z.ort.x,z.ort.z)}else if(z.ziel>=0&&!unten)baue(z.ziel,k);return}
  if(k==='fass'){if(S.fass<1){wackel(b,'nein');spiel('bump',1,.5);return}wahl=-1;karte=karte==='fass'?null:'fass';spiel('tap');return}
  if(wahl>=0&&!S.T[wahl]){baue(wahl,k);return}if(S.gold<K.TURM[k].preis[0]){wackel(b,'nein');wackel($('geld'),'nein');spiel('bump',1,.5);return}karte=karte===k?null:k;spiel('tap')};
 b.addEventListener('pointerup',los);b.addEventListener('pointercancel',los);b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){zug={k,weit:false};los({type:'pointerup'})}})}
KN.ausbau.onclick=()=>{const t=S.T[wahl];if(!t)return;if(!K.ausbau(t))return;if(K.steigere(S,wahl)){ton('stein',.8);schlag(80,.7,.25);spiel('ding',.8+t.l*.2,.6);w.wolke(t.x,.1,t.z,12,.3,0xffe9a8,2);w.brocken(t.x,.6,t.z,8,[0xffcf3d,0xfff3b0],3);if(t.l>1)wahl=-1}else{wackel(KN.ausbau,'nein');wackel($('geld'),'nein');spiel('bump',1,.5)}};
KN.weg.onclick=()=>{const t=S.T[wahl];if(!t)return;const g=K.verkaufe(S,wahl);w.wolke(t.x,.3,t.z,12,.32,0xd9c9b0,1.6);ton('holz-bruch',.8);unterwegs+=g;for(let j=0;j<4;j++)w.fliege('m',t.x,.6,t.z,j*.05,geldZiel(),()=>{unterwegs-=g/4;wackel($('geld'),'pu')});wahl=-1};
$('welle').onclick=()=>{if(vor||S.frist==null||S.aus)return;K.rufe(S)};

// ---------- Schleife ----------
function lauf(dt){zeit+=dt;bewege(dt);zeitlupe=Math.max(0,zeitlupe-dt);tempo+=((zeitlupe>0?.25:1)-tempo)*Math.min(1,dt*12);let d=dt*tempo;if(haltT>0){haltT-=dt;d*=.08}
 if(!S.aus){if(S.frist!=null&&!S.welle&&!vor&&!S.T.some(Boolean))S.frist=null;K.schritt(S,d)}
 if(vor&&S.frist==null&&!S.plan.length&&!S.F.length||vor&&(S.aus||S.welle>7))demo();
 for(const e of S.E.splice(0))ereignis(e);
 if(schluss){const a=schluss;schluss+=dt;if(a<1.7&&schluss>=1.7)ende()}
 if(wahl>=0&&S.T[wahl]===undefined)wahl=-1;
 const B={wahl,huepf:null,reichweite:null,reich:null};
 if(!vor){const leer=!S.T.some(Boolean),alle=()=>new Set(K.PLATZ.map((_,i)=>i).filter(i=>!S.T[i]));if(karte&&karte!=='fass')B.huepf=alle();else if(leer&&wahl<0&&!S.welle)B.huepf=new Set([2,3,4,5,6,7]);
  if(leer&&!S.welle&&wahl>=0){huT-=dt;if(huT<0){huT=2.600;wackel(KN.bogen,'hu')}}
  if(!fassGezeigt&&S.fass>=1&&S.F.filter(f=>f.s>4).length>4&&wahl<0){fassGezeigt=true;wackel(KN.fass,'hu')}
  const zi=zug&&zug.weit&&zug.k!=='fass'?zug.ziel:-1,ga=zug&&zug.weit&&zi>=0?zug.k:null;w.geist(ga,zi);
  if(ga){const p=K.PLATZ[zi];B.reichweite={x:p[0],z:p[1],r:K.TURM[ga].r[0]}}else if(zug&&zug.weit&&zug.k==='fass'&&zug.ort)B.reichweite={x:zug.ort.x,z:zug.ort.z,r:K.FASS.um};else if(karte==='fass')B.reichweite={x:0,z:0,r:30};else if(wahl>=0){const t=S.T[wahl],p=K.PLATZ[wahl];B.reichweite={x:p[0],z:p[1],r:t?K.TURM[t.a].r[t.l]:2.5}}
  if(wahl<0&&!karte)B.reich=new Set(S.T.filter(t=>t&&K.ausbau(t)&&S.gold>=K.ausbau(t)).map(t=>t.i));anzeige()}else w.geist(null,-1);
 w.bild(d,S,B)}
let lz=0;function bild(t){requestAnimationFrame(bild);const dt=Math.min(.05,(t-lz)/1000||0);lz=t;if(!TEST||!window.Wache.halt)lauf(dt)}
function groesse(){const r=parseFloat(getComputedStyle($('kopf')).paddingTop)||8,u=parseFloat(getComputedStyle(fuss).paddingBottom)||12;w.groesse(r+58,u+112)}
function starten(neu){if(neu){merk.stand=null;merk.pech=0;store()}vor=false;S=merk.stand&&!neu?K.laden(merk.stand):K.neu(merk.h);wn=-1;w.leeren();document.body.classList.remove('vor');$('start').hidden=true;Sound.start&&Sound.start();auspacken();spiel('tap');quak(280,3)}
function zurueck(){if(!vor){vor=true;wahl=-1;karte=null;schluss=0;unterwegs=0;$('ende').hidden=true;document.body.classList.remove('aus');document.body.classList.add('vor');$('start').hidden=false;startbild();demo();w.leeren();return}if(parent!==window)parent.postMessage('spielkiste:home','*');else location.href='../index.html'}
const startbild=()=>{const s=merk.stand;$('los').textContent=s?'Weiter mit Welle '+(s.welle+1):'Los geht’s';$('nochneu').hidden=!s};
$('back').onclick=()=>{spiel('tap');zurueck()};if(window.Zurueck)Zurueck.an({tiefe:()=>vor?1:2,schritt:zurueck});Sound.button($('snd'));
$('los').onclick=()=>starten(false);$('nochneu').onclick=()=>starten(true);addEventListener('pointerdown',()=>setTimeout(auspacken,50));
addEventListener('resize',groesse);document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('gesturestart',e=>e.preventDefault());
startbild();demo();groesse();w.aufwaermen();if(TEST)window.Wache={get S(){return S},set S(x){S=x},K,w,lauf,starten,halt:false,get wahl(){return wahl},merk};
requestAnimationFrame(t=>{lz=t;bild(t);$('lade').classList.add('weg')});
})();
