// Zwei Burgen, Basislager und Übung. Im Lager forscht man mit Juwelen aus gewonnenen Schlachten; die Übung erklärt am Anfang, wer wen schlägt.
// P sind die Werkzeuge aus armeen.js (Bilder, Klang, Speicher).
(function(){
'use strict';
const T=THREE,A=ArmeenModelle,K=ArmeenKern,{teil,legen,kugel,zyl,kiste,kegel,Schar,TEAM}=A,PI=Math.PI,$=i=>document.getElementById(i);
// Juwel: geschliffener Stein aus derselben Werkstatt wie die Figuren, jede Fläche mit eigener Farbe
function juwel(){const n=8,P=[],C=[],p=(r,y,i)=>{const w=(i+.5)*2*PI/n;return[Math.cos(w)*r,y,Math.sin(w)*r]},f=(c,...q)=>{for(let j=1;j<q.length-1;j++){P.push(...q[0],...q[j+1],...q[j]);C.push(c)}};
 for(let i=0;i<n;i++){f(i%2?0xf3dcff:0xe6c0ff,[0,.62,0],p(.6,.62,i),p(.6,.62,i+1));f([0xc887ff,0xa04cf0][i%2],p(.6,.62,i),p(1.05,.16,i),p(1.05,.16,i+1),p(.6,.62,i+1));f([0x8a35e0,0xb468ff,0x6d22c4,0x9d4cf2][i%4],p(1.05,.16,i),[0,-1.05,0],p(1.05,.16,i+1))}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();const k=teil(g,0xffffff,[0,0,0]),c=new T.Color(),F=k.attributes.color;C.forEach((x,i)=>{c.set(x);for(let j=0;j<3;j++)F.setXYZ(i*3+j,c.r,c.g,c.b)});return k}
const truhe=()=>legen([teil(kiste(2.6,1.2,1.7),0x9b5a2c,[0,.6,0]),teil(zyl(.85,.85,2.6,12),0xb06a36,[0,1.2,0],[0,0,PI/2]),...[-.95,.95].flatMap(x=>[teil(kiste(.26,1.26,1.78),0xffc743,[x,.62,0]),teil(zyl(.89,.89,.26,12),0xffc743,[x,1.2,0],[0,0,PI/2])]),teil(kiste(.5,.6,.2),0xffe894,[0,1.15,.86]),teil(kugel(.34),0xffd34a,[-1.5,.3,1]),teil(kugel(.3),0xffc02e,[1.4,.28,1.1]),teil(kugel(.3),0xffd34a,[.2,.28,1.4])]);
const burg=lv=>{const L=[],h=1.6+lv*.22,t=TEAM[0];L.push(teil(kiste(3.4,h,1.2),0xe9d9b6,[0,h/2,0]),teil(kiste(1,1.25,1.3),0x6b4227,[0,.62,.02]));for(let i=-1;i<2;i++)L.push(teil(kiste(.6,.45,1.25),0xf3e6c8,[i*1.1,h+.2,0]));for(const s of[-1,1])L.push(teil(zyl(.85,.95,h+1.1,10),0xdcc79c,[s*2,(h+1.1)/2,0]),teil(kegel(1.12,1.5,10),t.f,[s*2,h+1.8,0]));if(lv>2)L.push(teil(zyl(1,1.1,h+2.6,10),0xe9d9b6,[0,(h+2.6)/2,-1.3]),teil(kegel(1.3,1.8,10),t.f,[0,h+3.4,-1.3]));if(lv>3)for(const s of[-1,1])L.push(teil(kugel(.26),0xffc743,[s*2,h+2.6,0]));return legen(L)};
const zelt=f=>legen([teil(kegel(2.6,3.2,8),f,[0,1.9,0]),teil(zyl(2.62,2.5,.5,8),0xfff1d2,[0,.35,0]),teil(kegel(.95,2,4),0x33242c,[0,.9,1.75],[-.5,0,0]),teil(zyl(.08,.08,1.4,6),0x9b6330,[0,3.9,0]),teil(kiste(.9,.5,.06),0xffd34a,[.5,4.3,0])]);

window.ArmeenLager=P=>{const{s,store,ton,trommel}=P;
const krist=()=>`<img class="kr" alt="" src="${P.bildG('juwel',juwel,-.12,6.4,.2,13)}">`;
// ---------- Das Lager: hinten Turm, Burg und Schatz, vorn die Armee. An jedem Ding hängt sein Schild ----------
const ART=[['Speere','Speere stärker!',-16.5,9],['Reiter','Reiter stärker!',0,9.5],['Bogen','Bogen stärker!',16.5,9],['Türme','Türme stärker!',-16.5,-8.5],['Schatz','Mehr Gold!',16.5,-8.5],['Burg','Burg hält länger!',0,-9.5]],wert=i=>i<3?s.lv[i]:s.fo[i-3];
let sz=null,cam,FG=[{},{},{}],feuer,sprung=[0,0,0,0,0,0],stand='',turmS=null,burgM=null,goldM=null,SCH=[];const M=new T.Matrix4(),V=new T.Vector3(),Q=new T.Quaternion(),E=new T.Euler(),S=new T.Vector3();
const pfahl=()=>legen([teil(zyl(.42,.46,2.6,7),0xa36a38,[0,1.3,0]),teil(kegel(.42,.8,7),0xc98f55,[0,3,0])]);
const staender=()=>legen([teil(kiste(3,.22,.22),0x7a4a26,[0,1.7,0]),...[-1.3,1.3].map(x=>teil(kiste(.24,1.9,.5),0x8a5630,[x,.95,0])),...[-.8,0,.8].flatMap(x=>[teil(zyl(.07,.07,3.6,6),0xb98248,[x,1.8,.2],[-.12,0,0]),teil(kegel(.2,.6,5),0xc9d3e0,[x,3.8,-.03],[-.12,0,0])])]);
const haufen=l=>{const L=[teil(kegel(1.2+l*.28,.5+l*.3,9),0xf7b52c,[0,(.5+l*.3)/2,0])];for(let i=0;i<8+l*3;i++){const w=i*2.4,r=(1.2+l*.28)*(.35+.65*((i*.37)%1));L.push(teil(zyl(.3,.3,.14,8),i%3?0xffd34a:0xffe894,[Math.cos(w)*r,.12+(1-r/(1.2+l*.28))*(.5+l*.3),Math.sin(w)*r],[Math.sin(i*5)*.5,0,Math.cos(i*3)*.5]))}return legen(L)};
function bauen(){sz=new T.Scene();sz.background=new T.Color(0x9ad4f2);sz.fog=new T.Fog(0x9ad4f2,55,120);cam=new T.PerspectiveCamera(26,1,1,400);const l=new T.DirectionalLight(0xfff0cf,2.3);l.position.set(-18,34,20);l.castShadow=true;l.shadow.mapSize.set(2048,2048);l.shadow.normalBias=.05;l.shadow.bias=-.0015;Object.assign(l.shadow.camera,{left:-42,right:42,top:34,bottom:-34,near:4,far:100});sz.add(l,new T.HemisphereLight(0xe4efff,0x93a27a,1.55));
 const flach=(r,f,x,z,y,k=1)=>{const m=new T.Mesh(new T.CircleGeometry(r,30).rotateX(-PI/2).scale(1,1,k),new T.MeshLambertMaterial({color:f}));m.position.set(x,y,z);m.receiveShadow=true;sz.add(m)};
 flach(260,0x7cc04a,0,0,0);for(const[x,z,r]of[[-34,14,7],[33,17,8],[-20,28,6],[24,34,7],[-36,-6,5]])flach(r,0x8fd05a,x,z,.01,.6);flach(29.5,0x5f9c38,0,0,.02,.68);flach(29,0xd9b272,0,0,.03,.68);for(let i=0;i<7;i++)flach(5.6-i*.1,i%2?0xd9b272:0xd6ae6c,Math.sin(i*.9)*2,19+i*6,.03,1);
 for(const[,,x,z]of ART)flach(6.2,0xcda362,x,z,.04,.62);
 const stell=(g,L)=>{const q=new Schar(sz,g,L.length);for(const[x,z,k,r]of L){M.compose(V.set(x,0,z),Q.setFromEuler(E.set(0,r||0,0)),S.setScalar(k));q.setz(M)}q.fertig()};
 // Zaun aus Pfählen, nach vorn offen
 const Z=[];for(let i=0;i<82;i++){const w=PI*.93+i/81*PI*1.14;Z.push([Math.cos(w)*30.5,Math.sin(w)*20.5,1+.12*Math.sin(i*4),i])}stell(pfahl(),Z);
 stell(zelt(TEAM[0].f),[[-8.6,-14.5,1.2,.15],[25.5,-1.5,1.15,-.6]]);stell(zelt(0xf0dcae),[[8.8,-14.7,1.2,-.1],[-25.5,-1.5,1.15,.6]]);stell(staender(),[[-8.4,-2.5,1.1,.25],[24.5,6.5,1,-.5]]);
 const B=[],N=[];for(let i=0;i<60;i++){const w=PI*.9+i/59*PI*1.2,r=1.22+.55*Math.abs(Math.sin(i*2.7));(i%2?B:N).push([Math.cos(w)*31*r,Math.sin(w)*22*r-1,1+.45*Math.abs(Math.sin(i*5)),i])}for(let i=0;i<22;i++){const x=(i%2?1:-1)*(13+Math.abs(Math.sin(i*3.1))*22);(i%3?B:N).push([x,23+i*1.8,1+.4*Math.abs(Math.cos(i*4)),i])}stell(P.baum(),B);stell(P.tanne(),N);
 stell(legen([0,1,2,3].map(i=>teil(kiste(1.9,.3,.32),0x7a4a26,[0,.2,0],[0,i*PI/4,0]))),[[8.4,-1.5,1.4]]);feuer=new Schar(sz,legen([teil(kegel(.62,1.9,7),0xff8a1a,[0,1.1,0]),teil(kegel(.4,1.3,7),0xffe05a,[.05,.95,.25])]),1);stell(truhe(),[[17.8,-9.3,1.9,-.3]])}
// Trupps wachsen mit jeder Stufe
const zahl=a=>a===1?2+wert(1):3+wert(a);
function malen(){const f=[...s.lv,...s.fo],k=f.join();if(stand===k)return;stand=k;FG.forEach((F,a)=>{if(F.s)F.s.weg();F.s=new Schar(sz,A.figur(a,0,f[a]),10,{fig:1})});for(const q of[turmS,burgM,goldM])if(q)q.weg();turmS=new Schar(sz,A.turm(0,0,A.vis(f[3])),1,{fig:1});burgM=new Schar(sz,burg(f[5]),1);goldM=new Schar(sz,haufen(f[4]),1)}
// Kasten [halbe Breite, Höhe, halbe Tiefe] je Ding, damit alles ganz ins Bild passt
const mass=i=>i<3?[i===1?6:4.6,6,3.2]:i===3?[3,A.TURMH[A.vis(wert(3))-1]*1.7+2,2]:i===4?[5.4,4.6,2.4]:[5.6,wert(5)>2?(1.6+wert(5)*.22+4.4)*1.75:(1.6+wert(5)*.22+2.6)*2.1,2.4];
const PR=(x,y,z)=>V.set(x,y,z).applyMatrix4(cam.matrixWorldInverse).applyMatrix4(cam.projectionMatrix);
function blick(cw,ch){const a=cw/ch,hoch=cw<560,o=70,u=hoch?150:58,seite=16,w=(cw-2*seite)/cw*2,h=(ch-o-u)/ch*2;cam.aspect=a;let lo=20,hi=330,B;
 for(let i=0;i<13;i++){const d=(lo+hi)/2;cam.position.set(0,d*.56,d*.83);cam.lookAt(0,0,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();B=[9,-9,9,-9];ART.forEach(([,,x,z],n)=>{const[bx,by,bz]=mass(n);for(const sx of[-bx,bx])for(const y of[0,by])for(const sz0 of[-bz,bz]){PR(x+sx,y,z+sz0);B[0]=Math.min(B[0],V.x);B[1]=Math.max(B[1],V.x);B[2]=Math.min(B[2],V.y);B[3]=Math.max(B[3],V.y)}});B[1]-B[0]>w||B[3]-B[2]>h?lo=d:hi=d}
 // Bildmitte zwischen Kopfzeile und Knopf rücken
 cam.projectionMatrix.elements[8]+=(B[0]+B[1])/2;cam.projectionMatrix.elements[9]+=(B[2]+B[3])/2-(u-o)/ch;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();sz.fog.near=hi+30;sz.fog.far=hi+130}
function zeig(dt,zt,cw,ch,ruhig){for(let i=0;i<6;i++)sprung[i]=Math.max(0,sprung[i]-dt*1.6);const hopp=(i,j=0)=>Math.abs(Math.sin(sprung[i]*PI*2+j))*1.6*Math.min(1,sprung[i]*3);
 FG.forEach((F,a)=>{const n=zahl(a),b=a===1?3:4,ab=a===1?3.7:2.25;for(let i=0;i<n;i++){const r=i/b|0,m=Math.min(b,n-r*b),x=ART[a][2]+(i%b-(m-1)/2)*ab,z=ART[a][3]+(n>b?1.5:0)-r*(a===1?4:2.9),ph=zt*1.9+i*1.3+a,h=(zt*.3+i*.21+a*.4)%1,hi=h<.06?Math.sin(h/.06*PI):0;M.compose(V.set(x,Math.abs(Math.sin(ph))*.07+hopp(a,i*.7),z),Q.setFromEuler(E.set(0,-PI/2+[.45,.55,-.45][a]+Math.sin(i*3)*.1,0)),S.setScalar(1.3));F.s.setz(M,ph,.06,hi,a===2?1:hi)}
  // Zwei Wachen gehen ihre Runde
  if(a===0)for(const v of[0,PI]){const w=(ruhig?0:zt*.13)+v,x=Math.cos(w)*21,z=Math.sin(w)*2.2-.4;M.compose(V.set(x,0,z),Q.setFromEuler(E.set(0,Math.atan2(-Math.cos(w)*2.2,-Math.sin(w)*21),0)),S.setScalar(1.25));F.s.setz(M,zt*8+v,.7,0,0)}F.s.fertig()});
 M.compose(V.set(ART[3][2],hopp(3),ART[3][3]),Q.identity(),S.setScalar(1.7));turmS.setz(M,0,0,0,1);turmS.fertig();M.compose(V.set(ART[5][2],hopp(5),ART[5][3]),Q.identity(),S.setScalar(wert(5)>2?1.75:2.1));burgM.setz(M);burgM.fertig();M.compose(V.set(12.9,hopp(4),-7.8),Q.identity(),S.setScalar(1));goldM.setz(M);goldM.fertig();const k=1+Math.sin(zt*13)*.09;M.compose(V.set(8.4,0,-1.5),Q.setFromEuler(E.set(0,zt*2,0)),S.set(1.4/k,1.4*k,1.4/k));feuer.setz(M);feuer.fertig();
 blick(cw,ch);SCH.forEach((b,i)=>{const[,,x,z]=ART[i];PR(x,0,z+(i<3?3.2:2.6));
  // Schilder berühren sich nie und bleiben im Bild
  const bw=b.offsetWidth,X=Math.sign(x)*Math.min(cw/2-bw/2-8,Math.max(Math.abs(V.x)*cw/2,x?bw+7:0))+cw/2;b.style.transform=`translate(-50%,-50%) translate(${X.toFixed(1)}px,${((1-V.y)/2*ch+(i<3?14:12)).toFixed(1)}px)`});return[sz,cam]}

// ---------- Schilder: ein Tipp verbessert ----------
function karten(){$('krs').innerHTML=krist()+`<b>${s.kr}</b>`;SCH=ART.map(([n,w],i)=>{const l=wert(i),voll=l>4,p=K.KOSTEN[l-1],b=document.createElement('button');b.className='ls'+(voll?' voll':s.kr<p?' arm':'');b.innerHTML=`<span><b>${n}</b><span class="st">${[1,2,3,4,5].map(j=>`<i class="${j<=l?'da':''}"></i>`).join('')}</span></span><em>${voll?'Voll':krist()+p}</em>`;b.setAttribute('aria-label',`${n} verbessern, Stufe ${l} von 5${voll?'':`, kostet ${p} Juwelen`}`);
 b.onclick=()=>{if(voll){sprung[i]=1;return}if(s.kr<p){b.classList.remove('nein');void b.offsetWidth;b.classList.add('nein');ton('nein',.5);return}s.kr-=p;i<3?s.lv[i]++:s.fo[i-3]++;store();sprung[i]=1;ton('hieb',.7,.9);ton('muenze',.35,1,0,.1);trommel(.5,1.6,0,.06);const o=b.style.transform;malen();karten();SCH.forEach(q=>q.style.transform=o);SCH[i].classList.add('neu');
  const r=document.createElement('div');r.className='ruf';r.textContent=w;$('lager').append(r);r.animate([{transform:o+' translateY(-40px) scale(.6)',opacity:0},{transform:o+' translateY(-72px) scale(1.1)',opacity:1,offset:.2},{transform:o+' translateY(-84px)',opacity:1,offset:.75},{transform:o+' translateY(-100px)',opacity:0}],{duration:1400}).onfinish=()=>r.remove()};return b});$('fk').replaceChildren(...SCH)}
function auf(){if(!sz)bauen();malen();karten()}

// ---------- Übung: drei Angriffe zum Kontern, dann Turm bauen und ausbauen, dann die Burg ----------
const N=['Speere','Reiter','Bogen'],WELLE=[{a:1,n:4,mit:0,ziel:5,gut:'Die langen Speere halten Pferde auf.'},{a:2,n:4,mit:1,ziel:3,gut:'Pferde sind schneller als Pfeile.'},{a:0,n:5,mit:2,ziel:6,gut:'Pfeile treffen, bevor der Speer da ist.'}];
let u=null;
const sag=(t,l,r)=>{const b=$('sag'),k=t+l+r;if(b.k===k)return;b.k=k;b.hidden=!t;if(!t)return;b.innerHTML=(l?`<img alt="" src="${l}">`:'')+`<p>${t}</p>`+(r?`<img class="r" alt="" src="${r}">`:'');b.classList.remove('an');void b.offsetWidth;b.classList.add('an')};
const lehre={
 an(){u={k:0,ph:0,t:.6,rest:WELLE[0].n,w:0};const g=P.g();g.ki.t=1e9;g.S={...g.S,bau:0};g.burg.forEach(b=>b.hp=b.max=999);g.gold=K.VOLL;$('sag').k='';$('skip').hidden=false},
 aus(){u=null;$('sag').hidden=true;$('skip').hidden=true},
 get an_(){return!!u},get schritt(){return u?u.k:-1},
 darf:a=>!u||u.k>4||u.k<3&&u.ph===0&&a===WELLE[u.k].mit,darfBau:()=>!u||u.k>2,
 wartet:()=>!!u&&u.k<3&&P.g().sam[0].n<WELLE[u.k].ziel,
 hopp:()=>!u||u.k>4?null:u.k<3?(u.ph===0&&P.g().sam[0].n<WELLE[u.k].ziel&&u.rest<1?WELLE[u.k].mit:-1):-1,
 tick(dt){if(!u)return;$('sag').classList.toggle('unten',u.k===3||u.k===4);$('skip').hidden=u.k>2;const g=P.g(),feind=g.U.filter(q=>q.s&&q.a<3);
  if(u.k<3){const w=WELLE[u.k],B=P.bild(w.mit,0,1,0),R=P.bild(w.a,1,1,0);
   if(u.ph===0){if(u.rest>0&&(u.t-=dt)<0){if(u.rest===w.n){g.sam[1].n=0;trommel(.5,1.36,0);g.gold=Math.max(g.gold,9)}g.stell(1,w.a);u.rest--;u.t=.12}
    const q=g.sam[0],da=q.a>=0?q.n:0;if(q.a>=0&&q.hand&&da<w.ziel)q.bis=g.t+K.WARTE;
    if(u.rest<w.n)sag(da>=w.ziel?'<b>Los!</b> Sie stürmen von selbst.':da?`Tippe noch <b>${w.ziel-da}-mal</b>.`:`<b>${N[w.mit]}</b> ${w.mit===2?'schlägt':'schlagen'} ${N[w.a]}. Tippe <b>${w.ziel}-mal</b> auf den Knopf.`,B,R);
    if(g.gold<3&&da<w.ziel)g.gold=6;
    if(g.sam[0].a<0&&g.U.filter(q=>!q.s&&q.a===w.mit&&!q.sam).length>1){u.ph=1;u.w=0;for(const q of feind)q.sam=0}}
   else{u.w+=dt;if(u.w>.5)sag(w.gut,B,R);if(!feind.length&&u.w>2.6){u.k++;u.ph=0;u.t=.7;if(u.k<3){u.rest=WELLE[u.k].n;g.gold=K.VOLL}else g.gold=K.VOLL}}}
  else if(u.k===3){const p=g.plaetze[0];if(p.u&&!p.u.tot){u.k=4;u.w=0;g.gold=Math.max(g.gold,9);return}if(g.gold<5)g.gold=9;sag(P.menue()>=0?'Der <b>Pfeilturm</b> schießt schnell. Das <b>Katapult</b> trifft viele auf einmal.':'Tippe auf den <b>Hammer</b> und bau einen Turm.')}
  else if(u.k===4){u.w+=dt;const p=g.plaetze[0];if(g.gold<5)g.gold=9;if(u.w>.8)sag('Der <b>grüne Pfeil</b> macht deinen Turm stärker. Tippe darauf.');if(p.u&&p.u.lv>1){u.k=5;u.w=0;g.burg[0].hp=g.burg[0].max=30;g.burg[1].hp=g.burg[1].max=8;g.ki.t=g.t+2;g.gold=K.VOLL}}
  else if(u.k===5){u.w+=dt;sag(u.w<6?'Das ist alles. Jetzt stürm die <b>rote Burg</b>!':'')}}};
// ---------- Spickzettel: dieselben Regeln auf einen Blick ----------
function zettel(){const L=[[P.bild(0,0,1,1),'Speere schlagen Reiter'],[P.bild(1,0,1,1),'Reiter schlagen Bogen'],[P.bild(2,0,1,1),'Bogen schlägt Speere'],[P.bildT(0,1),'Hammer antippen, Turm bauen'],[P.bildT(0,3),'Grüner Pfeil baut ihn aus']];$('zk').innerHTML=L.map(([b,t])=>`<div><img alt="" src="${b}"><p>${t}</p></div>`).join('')}
return{auf,zeig,lehre,zettel,get KRIST(){return krist()},huepf:i=>{sprung[i]=1}}}})();
