// Startbilder „aus einem Guss“ (DESIGN.md 5c): Der Name des Spiels steckt in den Teilen, mit denen man gleich spielt,
// und kommt so herein, wie sich die Teile im Spiel bewegen. Aufruf: GameStart.open({szene:Titel.sudoku, …})
window.Titel=(()=>{
const wurzel=new URL('.',document.currentScript.src).href,bilder={},ruhig=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const bild=n=>{let m=bilder[n];if(!m){m=bilder[n]=new Image();m.src=wurzel+'art/'+n+'.webp'}return m.complete&&m.naturalWidth?m:null};
const sanft=u=>1-Math.pow(1-Math.max(0,Math.min(1,u)),3),huepf=u=>{u=Math.max(0,Math.min(1,u));if(u<.62)return(u/.62)**2;const v=(u-.62)/.38;return 1-.07*Math.sin(v*Math.PI)};
const zufall=s=>()=>(s=s*16807%2147483647)/2147483647;
// Buchstabe: saum = Umriss (auf buntem Grund), sonst helle Kante wie eingeschnitzt
function schrift(c,b,x,y,g,farbe,saum){c.font=`800 ${g}px Spielschrift,serif`;c.textAlign='center';c.textBaseline='alphabetic';c.lineJoin='round';const yy=y+g*.33;if(saum){c.lineWidth=g*.2;c.strokeStyle=saum;c.strokeText(b,x,yy)}else{c.fillStyle='rgba(255,255,255,.65)';c.fillText(b,x,yy+Math.max(1,g*.04))}c.fillStyle=farbe;c.fillText(b,x,yy)}
// Name in ganzen Wörtern, so groß, wie der Platz es erlaubt: g = Wunschgröße, b = größte Breite
const passt=(c,w,g,b)=>{c.font=`800 ${g}px Spielschrift,serif`;return g*Math.min(1,b/c.measureText(w).width)};
const mitte=(c,m,x,y,w,h)=>c.drawImage(m,x-w/2,y-h/2,w,h);
function schatten(c,k,f){c.save();c.shadowColor='rgba(10,6,2,.45)';c.shadowBlur=k*c.getTransform().a;c.shadowOffsetY=k*.5*c.getTransform().a;f();c.restore()}
// Rahmen: 9 Felder, Ecken behalten ihre Form
function neun(c,m,x,y,w,h,r,R){const W=m.naturalWidth,H=m.naturalHeight,X=[0,r,W-r,W],Y=[0,r,H-r,H],U=[x,x+R,x+w-R,x+w],V=[y,y+R,y+h-R,y+h];for(let i=0;i<3;i++)for(let j=0;j<3;j++)c.drawImage(m,X[i],Y[j],X[i+1]-X[i],Y[j+1]-Y[j],U[i]-.3,V[j]-.3,U[i+1]-U[i]+.6,V[j+1]-V[j]+.6)}
// Gemeinsamer Ablauf: Platz zwischen Zurück-Knopf und Startknopf messen, malen, solange das Startbild offen ist.
// ruhe = Sekunden, bis alles an seinem Platz ist. Danach wird nur noch alle takt Millisekunden gemalt (sanftes Wiegen), ohne takt gar nicht mehr
function szene(namen,male,ruhe,takt){return(cv,el)=>{const c=cv.getContext('2d');let t0=0,url='',fertig='',zuletzt=0;const mal=t=>{if(!cv.isConnected||el.classList.contains('gs-out'))return;requestAnimationFrame(mal);if(document.hidden)return;
  if(window.Scene&&Scene.url&&Scene.url!==url){url=Scene.url;el.style.setProperty('--gs-bg',`url("${url}")`)}
  const w=el.clientWidth,h=el.clientHeight,d=Math.min(devicePixelRatio||1,2.5),I=namen.map(bild);if(!w||I.some(m=>!m))return;
  if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d);cv.style.width=w+'px';cv.style.height=h+'px';fertig=''}
  if(!t0)t0=t;const O=el.getBoundingClientRect().top-el.scrollTop,oben=el.querySelector('.lm-back').getBoundingClientRect().bottom-O+8,B=el.querySelector('.gs-play');let y=0,e=B;while(e&&e!==el){y+=e.offsetTop;e=e.offsetParent}const unten=y-14,lage=[w,h,d,oben,unten,document.fonts.status].join();
  if(fertig===lage&&(t-t0)/1000>ruhe+.1&&!(takt&&t-zuletzt>=takt))return;fertig=lage;zuletzt=t;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.setTransform(d,0,0,d,0,0);male(c,ruhig()?99:(t-t0)/1000,{w,h,d,oben,unten,m:(oben+unten)/2,H:unten-oben},I)};requestAnimationFrame(mal)}}
// Kopf einer Startseite mit Liste (Bilderpuzzle, Malen, Blockregen): gleiche Idee als Streifen, der mit der Seite scrollt.
// hoehe(b) nennt die Höhe zur Breite, male malt; nach dauer Sekunden steht das Bild still und kostet nichts mehr
function band(platz,name,hoehe,male,dauer,I){let d=platz.querySelector(':scope>.titelband');if(d)d.remove();d=document.createElement('h2');d.className='titelband';d.setAttribute('aria-label',name);const cv=document.createElement('canvas');d.append(cv);platz.prepend(d);
 const c=cv.getContext('2d');let t0=0,gr='';const mal=t=>{if(!d.isConnected)return;requestAnimationFrame(mal);const w=d.clientWidth;if(document.hidden||!w)return;const B=I?I():[];if(B.some(m=>!m))return;
  const q=Math.min(devicePixelRatio||1,2.5),h=Math.round(hoehe(w)),neu=w+'|'+q;if(!t0)t0=t;const z=ruhig()?99:(t-t0)/1000;if(gr===neu&&d.fertig)return;if(gr!==neu){gr=neu;cv.width=Math.round(w*q);cv.height=h*q;cv.style.height=h+'px'}
  d.fertig=z>dauer;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.setTransform(q,0,0,q,0,0);male(c,z,w,h,B)};requestAnimationFrame(mal)}
// Kante eines Puzzleteils von (0,0) nach (l,0), n = Nase nach oben (1), unten (-1) oder gerade (0)
function nase(c,l,n){if(!n){c.lineTo(l,0);return}const v=-n*l;c.lineTo(l*.38,0);c.bezierCurveTo(l*.44,0,l*.45,v*.05,l*.41,v*.1);c.bezierCurveTo(l*.35,v*.18,l*.41,v*.25,l*.5,v*.25);c.bezierCurveTo(l*.59,v*.25,l*.65,v*.18,l*.59,v*.1);c.bezierCurveTo(l*.55,v*.05,l*.56,0,l*.62,0);c.lineTo(l,0)}
function teil(c,x,y,z,e){c.beginPath();c.save();c.translate(x,y);c.moveTo(0,0);nase(c,z,e[0]);c.translate(z,0);c.rotate(Math.PI/2);nase(c,z,e[1]);c.translate(z,0);c.rotate(Math.PI/2);nase(c,z,e[2]);c.translate(z,0);c.rotate(Math.PI/2);nase(c,z,e[3]);c.closePath();c.restore()}
// Blockbuchstaben, vier Felder breit, fünf hoch
const PIX={B:'1110100111101001111 0'.replace(' ',''),L:'10001000100010001111',O:'01101001100110010110',C:'01111000100010000111',K:'10011010110010101001',R:'11101001111010101001',E:'11111000111010001111',G:'01111000101110010111',N:'10011101101110011001'};
return{bild,
 // Zwölf Holzteile rasten zum Namen ein: ruhige Fläche, dunkle Buchstaben
 puzzle(platz){const br=w=>w>760,mass=w=>br(w)?Math.min((w-20)/12,96):Math.min((w-8)/6,92);
  band(platz,'Bilderpuzzle',w=>mass(w)*(br(w)?1:2)+34,(c,t,w,h)=>{const n=br(w)?12:6,r=12/n,z=mass(w),x0=(w-n*z)/2,y0=14,W='BILDERPUZZLE',q=zufall(23),wa=(i,j)=>(i*7+j*3)%2?1:-1,F=[];
   for(let k=0;k<12;k++){const i=k%n,j=k/n|0,a=q()*6.28,v=.1+q()*.9;F.push([k,i,j,a,sanft((t-v)/.8)])}F.sort((a,b)=>b[4]-a[4]);
   for(const[k,i,j,a,u]of F){if(u<=0)continue;const e=[j?-wa(i,j+4):0,i<n-1?wa(i,j):0,j<r-1?wa(i,j+5):0,i?-wa(i-1,j):0],f=1-u,x=x0+i*z,y=y0+j*z;c.save();c.translate(x+z/2+Math.cos(a)*f*w*.7,y+z/2+Math.sin(a)*f*h);c.rotate(f*(a-3)*.5);c.translate(-x-z/2,-y-z/2);
    schatten(c,4+f*10,()=>{teil(c,x,y,z,e);c.fillStyle='#f0cd97';c.fill()});c.lineWidth=2;c.strokeStyle='#a8733c';c.stroke();schrift(c,W[k],x+z/2,y+z/2,z*.68,'#4a2208');c.restore()}},2.2)},
 // Ein Blatt Papier: unten füllt sich eine Landschaft Feld für Feld, darüber wird der Name gemalt
 malen(platz){band(platz,'Malen nach Zahlen',w=>w>760?200:Math.min(w*.56,220),(c,t,w,h)=>{const B=Math.min(w-10,620),H=h-26,x=(w-B)/2,y=8;c.save();
   schatten(c,14,()=>{c.fillStyle='#fdf8ec';c.fillRect(x,y,B,H+9)});c.beginPath();c.rect(x,y,B,H+9);c.clip();
   const P=(a,...l)=>{const p=new Path2D();p.moveTo(x,y+H*a);for(let i=0;i<l.length;i+=4)p.quadraticCurveTo(x+B*l[i],y+H*l[i+1],x+B*l[i+2],y+H*l[i+3]);p.lineTo(x+B,y+H+9);p.lineTo(x,y+H+9);p.closePath();return p};
   [[P(.84,.2,.66,.5,.8,.8,.93,1,.76),'#8fc58a',1,.93,.9],[P(.96,.3,1.05,.55,.94,.8,.84,1,.95),'#4f9f63',2,.07,1]].forEach(([p,f,n,a,b],i)=>{c.save();c.clip(p);c.fillStyle='#fdf8ec';c.fillRect(x,y,B,H+9);const u=sanft((t-.25-i*.5)/.9);c.fillStyle=f;c.fillRect(x,y,B*u,H+9);c.restore();c.lineWidth=1.2;c.strokeStyle='#8b7d6a';c.stroke(p)});
   [['Malen',.25],['nach Zahlen',.58]].forEach(([s,yy],j)=>{const g=passt(c,s,H*.34,B*.84),X=w/2,Y=y+H*yy,u=sanft((t-.5-j*.6)/.9);c.font=`800 ${g}px Spielschrift,serif`;c.textAlign='center';c.lineJoin='round';const b=c.measureText(s).width;c.lineWidth=1.4;c.strokeStyle='#8b7d6a';c.strokeText(s,X,Y+g*.33);c.save();c.beginPath();c.rect(X-b/2-4,Y-g,(b+8)*u,g*2);c.clip();c.fillStyle='#8a2f22';c.fillText(s,X,Y+g*.33);c.restore()});
   c.restore()},2.4)},
 // Der Name fällt Buchstabe für Buchstabe als Stein ins Feld; stein(farbe, größe) kommt aus dem Spiel
 bloecke(platz,stein,F){const br=w=>w>760,mass=w=>Math.floor(Math.min((w-4)/(br(w)?50:25),20));band(platz,'Blockregen',w=>mass(w)*(br(w)?7:13),(c,t,w,h)=>{const z=mass(w),Z=br(w)?['BLOCKREGEN']:['BLOCK','REGEN'];let n=0;
   for(let j=Z.length-1;j>=0;j--)[...Z[j]].forEach((b,i)=>{const x0=Math.round((w-(Z[j].length*5-1)*z)/2)+i*5*z,y0=(1+j*6)*z,v=.1+(j?0:.75)+((i*3)%5)*.13+(i>4?.3:0),u=huepf((t-v)/.55);if(t<v)return;const d=Math.round((1-u)*(h+6*z)/z)*z,m=stein(F[(br(w)?i>4:j)?0:1],z);[...PIX[b]].forEach((p,k)=>{if(p==='1')c.drawImage(m,x0+k%4*z,y0+(k/4|0)*z-d,z,z)})})},2.4)},
 // Das Rätsel ist schon halb gefüllt, die Steine mit dem Namen fallen in die mittlere Reihe
 sudoku:szene(['sudoku/rahmen','sudoku/stein'],(c,t,P,[ra,st])=>{const z=Math.floor(Math.min((Math.min(P.w,560)-52)/6,(P.H-34)/5)),B=z*6,H=z*5,x=P.w/2-B/2,y=P.m-H/2,R=z*.2;
  schatten(c,16,()=>neun(c,ra,x-R,y-R,B+2*R,H+2*R,34,R));c.strokeStyle='#c9a878';for(let i=1;i<6;i++){c.lineWidth=i===3?3:1.2;c.beginPath();c.moveTo(x+i*z,y);c.lineTo(x+i*z,y+H);c.stroke()}for(let i=1;i<5;i++){c.lineWidth=i===2||i===3?3:1.2;c.beginPath();c.moveTo(x,y+i*z);c.lineTo(x+B,y+i*z);c.stroke()}
  const Z=['5.3.1.','.6..42','','2..5.3','.41.6.'];Z.forEach((r,j)=>[...r].forEach((b,i)=>{if(b!=='.'){c.globalAlpha=.8;schrift(c,b,x+(i+.5)*z,y+(j+.5)*z,z*.56,'#7a5a3a')}c.globalAlpha=1}));
  [...'SUDOKU'].forEach((b,i)=>{const u=huepf((t-.25-i*.13)/.5);if(t<.25+i*.13)return;const Y=y+2.5*z-(1-u)*(P.H*.7+z*3);schatten(c,6,()=>mitte(c,st,x+(i+.5)*z,Y,z*.98,z*.98));schrift(c,b,x+(i+.5)*z,Y,z*.64,'#5a2408')})},1.6),
 // Zwei Reihen Goldsteine mit dem Namen rutschen herein, darüber liegen drei Edelsteine
 zahlen:szene(['zahlen/gold','zahlen/rubin','zahlen/smaragd','zahlen/saphir'],(c,t,P,[go,...E])=>{const z=Math.floor(Math.min((Math.min(P.w,540)-24)/6,P.H/3.3)),x=P.w/2-3*z,y=P.m-z*.55;
  ['ZAHLEN','SCHATZ'].forEach((w,j)=>[...w].forEach((b,i)=>{const v=.1+(1-j)*.35+i*.07,u=huepf((t-v)/.55);if(t<v)return;const X=x+(i+.5)*z,Y=y+(j+.5)*z-(1-u)*(P.H+z*2);schatten(c,6,()=>mitte(c,go,X,Y,z*.97,z*.97));schrift(c,b,X,Y,z*.66,'#4a1f00')}));
  E.forEach((m,i)=>{const u=huepf((t-1.1-i*.12)/.5);if(t<1.1+i*.12)return;const g=z*(i===1?.78:.62);schatten(c,6,()=>mitte(c,m,P.w/2+(i-1)*z*1.05,y-z*.55-(1-u)*P.H,g,g*m.naturalHeight/m.naturalWidth))})},2),
 // Zwei Reihen Buchstabensteine im Beet, daneben gehen ein paar Blüten auf
 wortgarten:szene(['wortgarten/kachel','wortgarten/bluete1','wortgarten/bluete6'],(c,t,P,[k,b1,b2])=>{const z=Math.min((Math.min(P.w,560)-26)/6,P.H/3.2),q=z*1.1;let n=0;
  [[-2.62,-.62,1.1,b1],[2.62,-.62,.8,b2]].forEach(([a,b,g,m],i)=>{const u=sanft((t-1.5-i*.2)/.6);if(u<=0)return;c.save();c.translate(P.w/2+a*z,P.m+b*q);c.rotate((1-u)*2+Math.sin(t*.8+i)*.05);schatten(c,5,()=>mitte(c,m,0,0,z*g*u,z*g*u));c.restore()});
  ['WORT','GARTEN'].forEach((w,j)=>[...w].forEach((b,i)=>{const u=sanft((t-.1-n++*.11)/.35);if(u<=0)return;const X=P.w/2+(i-(w.length-1)/2)*z,Y=P.m+(j-.5)*q,s=z*.95*(.4+.6*u);c.globalAlpha=u;schatten(c,6,()=>mitte(c,k,X,Y,s,s));schrift(c,b,X,Y,s*.7,'#2f4a16');c.globalAlpha=1}))},2.5,100),
 // Samtfächer warten, die Holzsteine springen von unten hinein
 wortschatz:szene(['wortschatz/fach','wortschatz/stein'],(c,t,P,[f,s])=>{const z=Math.min((Math.min(P.w,560)-22)/6,(P.H-20)/2.5),W=['WORT','SCHATZ'];let n=0;W.forEach((w,j)=>[...w].forEach((b,i)=>{const X=P.w/2+(i-(w.length-1)/2)*z,Y=P.m+(j-.5)*z*1.18,v=.35+n++*.11,u=sanft((t-v)/.45);schatten(c,6,()=>mitte(c,f,X,Y,z*.97,z*.97));if(u<=0)return;const yy=Y+(1-u)*(P.unten-Y+40)-Math.sin(u*Math.PI)*z*.5,g=z*(.78+.14*Math.sin(u*Math.PI));schatten(c,5,()=>mitte(c,s,X,yy,g,g));schrift(c,b,X,yy-g*.03,g*.68,'#4a2408')}))},2),
 // Der Name leuchtet warm am Nachthimmel, darüber steigen drei Laternen auf
 laternen:szene(['laternen/lan0'],(c,t,P,I)=>{const b=Math.min(P.w-36,560),g1=passt(c,'Laternen',P.H*.34,b),y=P.m+P.H*.1;
  [[-.3,0,.8],[0,-.07,1],[.3,.02,.72]].forEach(([a,dy,k],i)=>{const u=sanft((t-i*.25)/1.8),g=P.H*.27*k,X=P.w/2+a*b+Math.sin(t*.6+i*2)*3,Y=y-g1*.95-P.H*.14+dy*P.H+Math.sin(t*.9+i)*3+(1-u)*P.h;c.save();c.globalCompositeOperation='lighter';const gr=c.createRadialGradient(X,Y,0,X,Y,g*.8);gr.addColorStop(0,'rgba(255,170,70,.34)');gr.addColorStop(1,'rgba(255,140,40,0)');c.fillStyle=gr;c.fillRect(X-g,Y-g,2*g,2*g);c.restore();mitte(c,I[0],X,Y,g,g)});
  const name=c=>['Laternen','fest'].forEach((w,j)=>{const u=sanft((t-.5-j*.35)/1);c.save();c.globalAlpha=u;c.shadowColor='rgba(255,150,50,.75)';c.shadowBlur=g1*.4*c.getTransform().a;schrift(c,w,P.w/2,y+(j?g1*.62:-g1*.36),g1,'#ffe9bd','rgba(70,22,24,.9)');c.restore()});
  if(t<2){name(c);return}
  // Steht der Name, kommt er mit seinem Schein aus einem fertigen Bild
  const o=Math.max(0,Math.floor((y-g1*1.9)*P.d)),k=[P.w,P.h,P.d,P.oben,P.unten,document.fonts.status].join();let N=bilder.laternenname;if(!N||N.k!==k){N=bilder.laternenname=document.createElement('canvas');N.k=k;N.width=Math.round(P.w*P.d);N.height=Math.ceil(g1*4*P.d);const x=N.getContext('2d');x.setTransform(P.d,0,0,P.d,0,-o);name(x)}
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(N,0,o);c.restore()},2.6,50),
 // Der Name steht groß im Holz, darunter rollen drei Murmeln über die Bahn
 murmeln:szene(['murmeln/bahn','murmeln/m0','murmeln/m2','murmeln/m4'],(c,t,P,[ba,...m])=>{const b=Math.min(P.w-36,560),g=passt(c,'Murmel',P.H*.4,b*.94),D=Math.min(P.H*.2,g*.72),y=P.m-P.H*.13;
  ['Murmel','bahn'].forEach((w,j)=>{c.globalAlpha=sanft((t-.1-j*.25)/.7);schrift(c,w,P.w/2,y+(j?g*.5:-g*.42),g,'#ffeccb','rgba(46,20,6,.92)');c.globalAlpha=1});
  c.save();c.translate(P.w/2,y+g*1.12+D*.6);c.rotate(.045);schatten(c,8,()=>c.drawImage(ba,-P.w*.62,D*.42,P.w*1.24,D*.42));
  m.forEach((k,i)=>{const u=sanft((t-.5-(2-i)*.25)/1.7),X=(i-1)*D*1.12-(1-u)*(P.w+D),r=X/(D/2);c.save();c.translate(X,0);schatten(c,5,()=>{c.rotate(r);mitte(c,k,0,0,D,D)});c.restore()});c.restore()},2.9),
 // Kisten und Steine stapeln sich zum Turm, der Igel landet obendrauf
 igel:szene(['igel/holz-kurz','igel/stein-kurz','igel/holz-lang','igel/igel'],(c,t,P,[ho,st,la,ig])=>{const B=Math.min(P.w,560)-14,k=B/9,g=Math.min(B/5.2,P.H*.27),y3=P.unten-6-k,yb=y3-g*.34,x0=P.w/2;const fall=(v,f)=>{const u=huepf((t-v)/.5);if(t>=v)f(-(1-u)*(P.H+120))};
  [...'schleuder'].forEach((b,i)=>fall(.1+Math.abs(i-4)*.05,d=>{const X=x0+(i-4)*k;mitte(c,st,X,y3+k/2+d,k,k);schrift(c,b,X,y3+k/2+d,k*.74,'#fff','rgba(28,26,34,.9)')}));
  fall(.55,d=>{for(const s of[-1,1])c.drawImage(la,x0+(s-1)/2*g*2.3,yb+d,g*2.3,g*.34)});
  [...'Igel'].forEach((b,i)=>fall(.8+i*.12,d=>{const X=x0+(i-1.5)*g*1.0;mitte(c,ho,X,yb-g/2+d,g,g);schrift(c,b,X,yb-g/2+d,g*.7,'#fff6df','rgba(66,28,8,.92)')}));
  const u=Math.max(0,Math.min(1,(t-1.45)/.75)),q=g*1.05,zy=yb-g-q*.41,zx=x0+g*.55;if(u>0){const x=-60+(zx+60)*u,y=zy-Math.sin(u*Math.PI)*P.H*.12+(1-u)*P.H*.5,a=u<1?(u-1)*7:0,s=u<1?1:1+.018*Math.sin(t*2.4);c.save();c.translate(x,y+q*.4);c.scale(1,s);c.translate(0,-q*.4);c.rotate(a);schatten(c,6,()=>mitte(c,ig,0,0,q,q*ig.naturalHeight/ig.naturalWidth));c.restore()}},2.4,40),
 // Vier Gläser im Regal füllen sich, der Name steht groß darunter
 farben:szene(['farben/teile/glas','farben/teile/brett'],(c,t,P,[gl,br])=>{const B=Math.min(P.w-36,560),F=[['#ff5a5f','#c22a3c'],['#ffd23f','#d99a06'],['#3fc46a','#16864a'],['#3f86f5','#1c4fbd']],V=gl.naturalHeight/gl.naturalWidth,g=passt(c,'röhrchen',P.H*.27,B),hg=P.H-g*1.95-26,wg=Math.min(B/6,hg/2.3),a=wg*1.35,yu=P.oben+hg+2;
  schatten(c,8,()=>c.drawImage(br,P.w/2-a*2.35,yu-3,a*4.7,Math.max(12,P.H*.045)));
  F.forEach((f,i)=>{const X=P.w/2+(i-1.5)*a,yo=yu-hg,u=sanft((t-.15-i*.16)/1.2),r=wg*.43,yy=yu-3-hg*(.52+.1*((i*2)%3))*u;
   c.save();c.beginPath();c.moveTo(X-r,yo+4);c.lineTo(X-r,yu-r-3);c.arc(X,yu-r-3,r,Math.PI,0,true);c.lineTo(X+r,yo+4);c.closePath();c.fillStyle='rgba(200,230,255,.14)';c.fill();c.clip();const q=c.createLinearGradient(X-r,0,X+r,0);q.addColorStop(0,f[1]);q.addColorStop(.35,f[0]);q.addColorStop(.75,f[0]);q.addColorStop(1,f[1]);c.fillStyle=q;c.fillRect(X-r,yy,2*r,hg);c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.ellipse(X,yy,r,r*.24,0,0,7);c.fill();c.restore();
   /* Rand und Kuppe des Glases behalten ihre Form, nur die Mitte dehnt sich */const s=wg/gl.naturalWidth,E=230,eh=E*s;c.drawImage(gl,0,0,380,E,X-wg/2,yo,wg,eh);c.drawImage(gl,0,E,380,1456-2*E,X-wg/2,yo+eh-.3,wg,hg-2*eh+.6);c.drawImage(gl,0,1456-E,380,E,X-wg/2,yu-eh,wg,eh)});
  ['Farb','röhrchen'].forEach((w,j)=>{c.globalAlpha=sanft((t-.5-j*.25)/.7);schrift(c,w,P.w/2,yu+26+g*(.45+j*.88),g,'#fff4dc','rgba(8,38,40,.95)');c.globalAlpha=1})},2.2),
 // Auf dem Brett liegen Pfeile; einer nach dem anderen fährt hinaus und gibt den Namen frei
 pfeile:szene(['pfeile/brett'],(c,t,P,[br])=>{const z=Math.floor(Math.min((Math.min(P.w,540)-54)/6,(P.H-44)/5)),B=z*6,H=z*5,x=P.w/2-B/2,y=P.m-H/2,R=z*.42;schatten(c,16,()=>neun(c,br,x-R,y-R,B+2*R,H+2*R,70,R*.95));
  c.save();c.beginPath();c.rect(0,0,P.w,P.h);c.clip();[['Pfeil',1.72],['wege',3.12]].forEach(([w,j])=>{const g=z*1.5;c.font=`800 ${g}px Spielschrift,serif`;schrift(c,w,x+B/2,y+j*z,g,'#6b3410')});
  // [Farbe, dunkel, Felder…]; der letzte Schritt gibt die Richtung vor
  const A=[['#3f86f5','#1f4fae',[[0,1],[1,1],[1,0]]],['#36b45c','#17713a',[[2,0],[2,1],[3,1],[4,1],[5,1]]],['#ff9a2e','#b85a08',[[5,3],[5,2],[4,2],[3,2],[2,2],[1,2],[0,2]]],['#f0548c','#a62357',[[3,4],[3,3],[2,3],[1,3],[0,3]]],['#9b5cf0','#5b2aa8',[[4,3],[4,4],[5,4]]],['#26b3bd','#0b6c78',[[0,4],[1,4],[2,4]]],['#e8443c','#97201c',[[3,0],[4,0],[5,0]]]];
  const bleib=[5,6];A.forEach(([f,dk,S],i)=>{const v=.7+i*.34,raus=!bleib.includes(i),s=raus?Math.max(0,t-v)**2*z*22:0,n=S.length,l=S[n-1],o=S[n-2],dx=l[0]-o[0],dy=l[1]-o[1],T=S.map(p=>[p[0]*z,p[1]*z]);if(s>P.w+P.h)return;
   // Weg des Pfeils ist sein eigener Verlauf plus gerade hinaus; gezeigt wird ein Stück gleicher Länge
   const L=[...T,[T[n-1][0]+dx*3e3,T[n-1][1]+dy*3e3]],len=(n-1)*z,Q=[];let a=0;for(let k=0;k<L.length-1;k++){const h=Math.hypot(L[k+1][0]-L[k][0],L[k+1][1]-L[k][1]),p=q=>{const u=(q-a)/h;return[L[k][0]+(L[k+1][0]-L[k][0])*u,L[k][1]+(L[k+1][1]-L[k][1])*u]};if(s>=a&&s<a+h)Q.push(p(s));if(a>s&&a<s+len)Q.push(L[k]);if(s+len>a&&s+len<=a+h)Q.push(p(s+len));a+=h}
   const e=Q[Q.length-1],b=z*.27,lin=(w,col,oy)=>{c.lineWidth=w;c.strokeStyle=col;c.beginPath();Q.forEach((p,k)=>k?c.lineTo(p[0],p[1]+oy):c.moveTo(p[0],p[1]+oy));c.stroke()},kopf=(g,col,oy)=>{c.fillStyle=col;c.strokeStyle=col;c.lineWidth=z*.08;c.beginPath();c.moveTo(e[0]+dx*g*.95,e[1]+dy*g*.95+oy);c.lineTo(e[0]-dy*g-dx*g*.25,e[1]+dx*g+oy-dy*g*.25);c.lineTo(e[0]+dy*g-dx*g*.25,e[1]-dx*g+oy-dy*g*.25);c.closePath();c.fill();c.stroke()};
   c.save();c.translate(x+z/2,y+z/2);c.lineCap='round';c.lineJoin='round';lin(b*1.35,'rgba(50,20,0,.3)',z*.09);lin(b*1.35,dk,z*.03);kopf(z*.33,dk,z*.03);lin(b,f,0);kopf(z*.27,f,0);lin(b*.26,'rgba(255,255,255,.5)',-b*.2);c.restore()});c.restore()},5)
}})();
