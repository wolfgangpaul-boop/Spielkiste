// Pfotenpark: Knall, Rauch, Splitter und Druckwellen auf dem Spielbrett.
// Alles sind kleine vorgemalte Bilder, damit auch viele Teilchen auf Handys flüssig bleiben.
window.ParkFX=(()=>{
'use strict';
const TAU=Math.PI*2,Z=(a,b)=>a+Math.random()*(b-a);
const malen=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);return c};
const hof=(...st)=>malen(96,(x,n)=>{const r=x.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);st.forEach(([o,c])=>r.addColorStop(o,c));x.fillStyle=r;x.fillRect(0,0,n,n)});
// Rauchballen: mehrere weiche Kugeln mit Licht von oben links
const ballen=(hell,dunkel)=>malen(128,(x,n)=>{for(const[a,b,r]of[[.5,.52,.3],[.33,.5,.2],[.66,.46,.22],[.45,.33,.2],[.58,.68,.2]]){const q=x.createRadialGradient((a-r*.35)*n,(b-r*.4)*n,0,a*n,b*n,r*n);q.addColorStop(0,hell);q.addColorStop(.55,dunkel);q.addColorStop(1,dunkel.replace(/[\d.]+\)$/,'0)'));x.fillStyle=q;x.beginPath();x.arc(a*n,b*n,r*n,0,TAU);x.fill()}});
let B=null;const bilder=()=>B||(B={
 glut:hof([0,'rgba(255,255,235,1)'],[.25,'rgba(255,225,120,.95)'],[.55,'rgba(255,140,40,.55)'],[1,'rgba(230,60,10,0)']),
 licht:hof([0,'rgba(255,255,240,.95)'],[.35,'rgba(255,235,160,.5)'],[1,'rgba(255,215,110,0)']),
 rauch:ballen('rgba(255,248,232,.95)','rgba(196,170,140,.85)'),ruß:ballen('rgba(150,120,98,.9)','rgba(84,62,50,.8)'),
 // Druckwelle: dünner heller Ring, innen weich
 welle:malen(256,(x,n)=>{const r=x.createRadialGradient(n/2,n/2,n*.3,n/2,n/2,n/2);r.addColorStop(0,'rgba(255,220,150,0)');r.addColorStop(.62,'rgba(255,220,140,.28)');r.addColorStop(.84,'rgba(255,252,232,.95)');r.addColorStop(.92,'rgba(255,214,120,.5)');r.addColorStop(1,'rgba(255,190,80,0)');x.fillStyle=r;x.fillRect(0,0,n,n)}),
 glanz:malen(64,(x,n)=>{x.translate(n/2,n/2);x.fillStyle='#fffbe6';x.beginPath();for(let i=0;i<8;i++){const r=i%2?n*.13:n*.48,a=i*Math.PI/4;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.fill()}),
 schweif:malen(128,(x,n)=>{const r=x.createLinearGradient(0,0,n,0);r.addColorStop(0,'rgba(255,120,30,0)');r.addColorStop(.6,'rgba(255,190,70,.75)');r.addColorStop(1,'rgba(255,255,225,1)');x.fillStyle=r;x.beginPath();x.moveTo(0,n/2);x.quadraticCurveTo(n*.6,n*.18,n,n*.3);x.lineTo(n,n*.7);x.quadraticCurveTo(n*.6,n*.82,0,n/2);x.fill()})});
// p: b=Bild, q=[sx,sy,sw,sh] Ausschnitt, x,y,vx,vy, r,vr Drehung, s0→s1 Größe, t,d Zeit, g Schwerkraft, l=leuchtend, a Deckkraft
let P=[],W=[],BL=[],guete=1,zeit=0;
const MAX=()=>guete>.8?320:guete>.5?190:100;
function dazu(p){if(P.length<MAX())P.push(Object.assign({x:0,y:0,vx:0,vy:0,r:0,vr:0,t:0,d:.5,g:0,a:1,z:0},p))}
const menge=n=>Math.max(1,Math.round(n*guete));
function knall(x,y,C,k=1){const b=bilder();
 for(let i=0,n=menge(7+k*4);i<n;i++){const w=Z(0,TAU),v=C*Z(1.2,4.2)*k;dazu({b:b.rauch,x,y,vx:Math.cos(w)*v,vy:Math.sin(w)*v-C*.6,r:w,vr:Z(-2,2),s0:C*.4*k,s1:C*Z(1,1.7)*k,d:Z(.45,.85),br:4,a:.85,z:0})}
 for(let i=0,n=menge(5+k*3);i<n;i++){const w=Z(0,TAU),v=C*Z(.6,3)*k;dazu({b:b.glut,x,y,vx:Math.cos(w)*v,vy:Math.sin(w)*v,s0:C*1.35*k,s1:C*.35,d:Z(.24,.46),br:5,f:1})}
 for(let i=0,n=menge(10+k*8);i<n;i++){const w=Z(0,TAU),v=C*Z(5,12)*Math.sqrt(k);dazu({b:b.schweif,x,y,vx:Math.cos(w)*v,vy:Math.sin(w)*v,s0:C*Z(.3,.55),s1:C*.08,d:Z(.3,.6),g:C*9,br:2.2,l:1,flug:1,dünn:.35})}
 welle(x,y,C*(1.9+k*1.5),.42);druck(x,y,C*.3*Math.min(1.6,k),C);blitz(x,y,C*3.4*k)}
function welle(x,y,r,d=.45){W.push({x,y,r,t:0,d})}
// Druck: schiebt Früchte in der Nähe kurz weg, zeichnet nichts
const DR=[];function druck(x,y,k,C){if(DR.length>6)DR.shift();DR.push({x,y,k,C,t:0})}
function schub(x,y){let dx=0,dy=0;for(const d of DR){const X=x-d.x,Y=y-d.y,r=Math.hypot(X,Y)||1,f=d.t*d.C*15,u=(r-f)/(d.C*1.3),k=d.k*1.5*Math.exp(-u*u)*Math.max(0,1-r/(d.C*7));dx+=X/r*k;dy+=Y/r*k}return[dx,dy]}
// kurzes helles Aufleuchten über dem ganzen Brett
const sanft=matchMedia('(prefers-reduced-motion: reduce)').matches;let HE=0,heT=0;function hell(a){const n=performance.now();if(sanft||n-heT<420)return;heT=n;HE=Math.min(.45,Math.max(HE,a))}
// Tiefer Schlag: im Browser erzeugt, dazu ein kurzes Brummen auf Handys, die das können
let AC=null,RA=null;const stumm=()=>{try{return JSON.parse(localStorage.getItem('spielkiste.sound')||'{}').mode===2}catch(e){return false}};
const wecke=()=>{try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;if(!AC){AC=new A();const n=AC.sampleRate*.5|0;RA=AC.createBuffer(1,n,AC.sampleRate);const d=RA.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.4)}if(AC.state!=='running')AC.resume().catch(()=>{})}catch(e){}};
addEventListener('pointerup',wecke,{passive:true});
let letzt=0;function wumms(k){const n=performance.now();if(n-letzt<45||stumm())return;letzt=n;if(k>=.55)try{navigator.vibrate&&navigator.vibrate(Math.min(60,14+k*24|0))}catch(e){}
 if(!AC||AC.state!=='running')return;const t=AC.currentTime,v=Math.min(1,.3+k*.5),L=.16+k*.26,o=AC.createOscillator(),a=AC.createGain(),r=AC.createBufferSource(),f=AC.createBiquadFilter(),b=AC.createGain();
 o.type='triangle';o.frequency.setValueAtTime(210-k*50,t);o.frequency.exponentialRampToValueAtTime(48,t+L);a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(.42*v,t+.006);a.gain.exponentialRampToValueAtTime(.001,t+L);o.connect(a).connect(AC.destination);o.start(t);o.stop(t+L+.02);
 r.buffer=RA;f.type='lowpass';f.frequency.setValueAtTime(700+k*900,t);f.frequency.exponentialRampToValueAtTime(140,t+L*1.2);b.gain.setValueAtTime(.34*v*Math.min(1,k+.2),t);b.gain.exponentialRampToValueAtTime(.001,t+L*1.4);r.connect(f).connect(b).connect(AC.destination);r.start(t);r.stop(t+L*1.45)}
function blitz(x,y,s){if(BL.length<26)BL.push({x,y,s,t:0,d:.2})}
// Frucht zerplatzt: vier Stücke und Saft
function platz(img,farbe,x,y,C,k=1){if(!img||!img.naturalWidth)return;const w=img.naturalWidth/2,h=img.naturalHeight/2;
 for(let i=0;i<4;i++){if(guete<.6&&i%2)continue;const a=i%2,b=i>>1,vx=(a-.5)*C*Z(3,7)*k,vy=(b-.5)*C*Z(2,4)*k-C*Z(1.5,3.5);dazu({b:img,q:[a*w,b*h,w,h],x:x+(a-.5)*C*.35,y:y+(b-.5)*C*.35,vx,vy,r:0,vr:Z(-9,9),s0:C*.5,s1:C*.24,d:Z(.45,.7),g:C*20,z:1})}
 for(let i=0,n=menge(7*k);i<n;i++){const u=Z(0,TAU),v=C*Z(1.5,5.5)*k;dazu({c:farbe,x:x+Math.cos(u)*C*.28,y:y+Math.sin(u)*C*.28,vx:Math.cos(u)*v,vy:Math.sin(u)*v-C*1.5,s0:C*Z(.1,.22),s1:C*.03,d:Z(.3,.55),g:C*17,z:1})}}
// Frucht wird vom Knall ganz weggeschleudert
function schleuder(img,x,y,von,C,k=1){const X=x-von.x,Y=y-von.y,r=Math.hypot(X,Y)||1,v=C*Z(7,12)*k,q=von.quer?Z(-1,1)*C*5:0;
 dazu({b:img,x,y,vx:(r<C*.3?Z(-1,1):X/r)*v+(von.quer==='v'?0:q),vy:(r<C*.3?-1:Y/r)*v-C*Z(3,6),r:0,vr:Z(-14,14),s0:C*.88,s1:C*Z(1,1.5),d:Z(.6,.85),g:C*24,z:2,spaet:1})}
const SPL={kiste:['#c98a4a','#9b6431','#e0ab69'],stein:['#b9b6ab','#8d8a80','#6f7d4a'],eis:['#e2f8ff','#a8def5','#ffffff'],honig:['#ffc23c','#f29a1c','#ffe28a'],knospe:['#ff9ac0','#ffc6da','#7cc24a'],laub:['#e0632a','#f0a32e','#c9461f'],ranke:['#7cc24a','#4f8f35','#a5da6c'],saft:['#fff']};
function splitter(art,x,y,C,k=1){const F=SPL[art]||SPL.kiste;for(let i=0,n=menge(9*k);i<n;i++){const w=Z(0,TAU),v=C*Z(2,6.5);dazu({c:F[i%F.length],form:art==='kiste'?'latte':art==='honig'?0:art==='laub'||art==='ranke'||art==='knospe'?'blatt':'scherbe',x:x+Z(-.2,.2)*C,y:y+Z(-.2,.2)*C,vx:Math.cos(w)*v,vy:Math.sin(w)*v-C*2.5,r:w,vr:Z(-12,12),s0:C*Z(.12,.24),s1:C*.1,d:Z(.45,.8),g:art==='laub'?C*5:C*20,z:1})}
 if(art==='kiste'||art==='stein')for(let i=0;i<menge(3);i++)dazu({b:bilder().rauch,x,y,vx:Z(-2,2)*C,vy:Z(-2,.5)*C,r:Z(0,6),vr:Z(-1,1),s0:C*.4,s1:C*1.1,d:.5,br:4,a:.6})}
function glitzer(x,y,C,n=6,k=1){for(let i=0;i<menge(n);i++){const w=Z(0,TAU),v=C*Z(1,3.6)*k;dazu({b:bilder().glanz,x,y,vx:Math.cos(w)*v,vy:Math.sin(w)*v,r:Z(0,1),vr:Z(-3,3),s0:C*Z(.25,.5),s1:0,d:Z(.35,.7),br:3,l:1,z:2})}}
function schein(x,y,C){dazu({b:bilder().glanz,x,y,r:0,vr:2,s0:C*.05,s1:C*.05,mitte:C*.55,d:.5,l:1,z:2})}
// Licht fließt in ein besonderes Teil hinein
function sammle(x,y,C,d,k=1){for(let i=0,n=menge(9*k);i<n;i++){const w=Z(0,TAU),r=C*Z(1.1,2.1)*Math.sqrt(k),t=d*Z(.7,1)*.78;dazu({b:bilder().schweif,x:x+Math.cos(w)*r,y:y+Math.sin(w)*r,vx:-Math.cos(w)*r/t,vy:-Math.sin(w)*r/t,s0:C*Z(.16,.3),s1:C*.34,d:t,l:1,flug:1,dünn:.3})}}
// Goldstaub, der nach dem Knall langsam herunterrieselt
function nachglanz(x,y,C,n,k){for(let i=0,m=menge(n);i<m;i++){const w=Z(0,TAU),r=Math.sqrt(Math.random())*C*1.3;dazu({b:bilder().glanz,x:x+Math.cos(w)*r*(k==='v'?.3:1),y:y+Math.sin(w)*r*(k==='h'?.3:1),vx:Math.cos(w)*C*Z(.2,1),vy:-C*Z(.1,1),r:Z(0,1),vr:Z(-3,3),s0:0,s1:0,mitte:Math.min(C,46)*Z(.22,.5),d:Z(.5,1.1),g:Math.min(C,46)*Z(1.5,4),l:1,z:2})}}
const glut=(x,y,C,vx=0,vy=0)=>dazu({b:bilder().glut,x,y,vx:vx+Z(-1,1)*C*.5,vy:vy+Z(-1,1)*C*.5,s0:C*Z(.3,.55),s1:C*.06,d:Z(.18,.38),f:1});
const qualm=(x,y,C)=>dazu({b:bilder().rauch,x,y,vx:Z(-.4,.4)*C,vy:Z(-.8,.1)*C,r:Z(0,6),vr:Z(-1,1),s0:C*.22,s1:C*.75,d:Z(.35,.6),a:.7});
function schritt(dt,echt){HE=Math.max(0,HE-echt*1.5);dt*=.78;zeit+=dt;if(echt>0){guete+=(echt>.026?-.35:.12)*echt;guete=Math.max(.35,Math.min(1,guete))}
 for(let i=P.length-1;i>=0;i--){const p=P[i];p.t+=dt;if(p.t>=p.d){P[i]=P[P.length-1];P.pop();continue}p.vy+=p.g*dt;if(p.br){const f=Math.exp(-p.br*dt);p.vx*=f;p.vy*=f}p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt}
 for(const L of[W,BL,DR])for(let i=L.length-1;i>=0;i--){L[i].t+=dt;if(L[i].t>(L[i].d||.6))L.splice(i,1)}}
function einer(g,p,m){const u=p.t/p.d,s=p.mitte?p.mitte*Math.sin(u*Math.PI):p.s0+(p.s1-p.s0)*(p.b&&!p.l&&!p.f&&!p.q?1-(1-u)*(1-u):u);if(s<=.3)return;g.globalAlpha=p.a*(p.q||p.spaet||p.c?Math.min(1,(1-u)*3):p.mitte?1:1-u*u);
 const r=p.flug?Math.atan2(p.vy,p.vx):p.r,c=Math.cos(r),q=Math.sin(r);g.setTransform(m.a*c,m.a*q,-m.a*q,m.a*c,m.a*p.x+m.e,m.a*p.y+m.f);
 if(p.c){g.fillStyle=p.c;if(p.form==='latte')g.fillRect(-s,-s*.28,s*2,s*.56);else{g.beginPath();if(p.form==='scherbe'){g.moveTo(-s*.7,-s*.4);g.lineTo(s*.5,-s*.7);g.lineTo(s*.8,s*.4);g.lineTo(-s*.3,s*.7)}else if(p.form==='blatt'){g.moveTo(-s,0);g.quadraticCurveTo(0,-s*.9,s,0);g.quadraticCurveTo(0,s*.9,-s,0)}else g.arc(0,0,s,0,TAU);g.fill()}return}
 const h=s*(p.dünn||1)*(p.flug?1:1);if(p.q)g.drawImage(p.b,p.q[0],p.q[1],p.q[2],p.q[3],-s/2,-s/2,s,s);else if(p.flug)g.drawImage(p.b,-s*1.6,-h/2,s*2,h);else g.drawImage(p.b,-s/2,-s/2,s,s)}
function zeichne(g){if(HE>.01){g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=HE;const hv=g.createLinearGradient(0,0,0,g.canvas.height);hv.addColorStop(0,'rgba(255,243,207,0)');hv.addColorStop(.25,'rgba(255,243,207,1)');hv.addColorStop(.75,'rgba(255,243,207,1)');hv.addColorStop(1,'rgba(255,243,207,0)');g.fillStyle=hv;g.fillRect(0,0,g.canvas.width,g.canvas.height);g.restore()}if(!P.length&&!W.length&&!BL.length)return;const m=g.getTransform(),b=bilder();g.save();
 for(const p of P)if(!p.l&&!p.f&&p.z<2)einer(g,p,m);
 for(const p of P)if(p.f)einer(g,p,m);g.setTransform(m);
 for(const w of W){const u=w.t/w.d,r=w.r*(1-(1-u)**3);g.globalAlpha=(1-u)*.9;g.drawImage(b.welle,w.x-r,w.y-r,r*2,r*2)}
 g.globalCompositeOperation='lighter';for(const p of P)if(p.l)einer(g,p,m);g.setTransform(m);
 for(const q of BL){const u=q.t/q.d;g.globalAlpha=(1-u)*.85;const s=q.s*(.7+u*.5);g.drawImage(b.licht,q.x-s/2,q.y-s/2,s,s)}
 g.globalCompositeOperation='source-over';for(const p of P)if(!p.l&&!p.f&&p.z===2)einer(g,p,m);g.setTransform(m);g.globalAlpha=1;g.restore()}
return{sammle,nachglanz,hell,wumms,knall,welle,druck,schub,blitz,platz,schleuder,splitter,glitzer,schein,glut,qualm,schritt,zeichne,bilder,leer(){P=[];W=[];BL=[];HE=0;DR.length=0},get n(){return P.length},get guete(){return guete},set guete(v){guete=v}}})();
