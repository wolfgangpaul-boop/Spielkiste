// Zwei Burgen, Basislager und Übung. Im Lager forscht man mit Kristallen aus gewonnenen Schlachten; die Übung erklärt am Anfang, wer wen schlägt.
// P sind die Werkzeuge aus armeen.js (Bilder, Klang, Speicher).
(function(){
'use strict';
const T=THREE,A=ArmeenModelle,K=ArmeenKern,{teil,legen,kugel,zyl,kiste,kegel,Schar,TEAM}=A,PI=Math.PI,$=i=>document.getElementById(i);
const KRIST='<svg class="kr" viewBox="0 0 24 24"><path d="M7 3H17L22 9.500L12 22L2 9.500Z" fill="#4fc3f0" stroke="#2a1826" stroke-width="2.2" stroke-linejoin="round"/><path d="M7 3L9 9.500H15L17 3Z" fill="#c9f1ff"/><path d="M9 9.500L12 21L15 9.500Z" fill="#8fdcf8"/></svg>';
const truhe=()=>legen([teil(kiste(2.6,1.2,1.7),0x9b5a2c,[0,.6,0]),teil(zyl(.85,.85,2.6,12),0xb06a36,[0,1.2,0],[0,0,PI/2]),...[-.95,.95].flatMap(x=>[teil(kiste(.26,1.26,1.78),0xffc743,[x,.62,0]),teil(zyl(.89,.89,.26,12),0xffc743,[x,1.2,0],[0,0,PI/2])]),teil(kiste(.5,.6,.2),0xffe894,[0,1.15,.86]),teil(kugel(.34),0xffd34a,[-1.5,.3,1]),teil(kugel(.3),0xffc02e,[1.4,.28,1.1]),teil(kugel(.3),0xffd34a,[.2,.28,1.4])]);
const burg=lv=>{const L=[],h=1.6+lv*.22,t=TEAM[0];L.push(teil(kiste(3.4,h,1.2),0xe9d9b6,[0,h/2,0]),teil(kiste(1,1.25,1.3),0x6b4227,[0,.62,.02]));for(let i=-1;i<2;i++)L.push(teil(kiste(.6,.45,1.25),0xf3e6c8,[i*1.1,h+.2,0]));for(const s of[-1,1])L.push(teil(zyl(.85,.95,h+1.1,10),0xdcc79c,[s*2,(h+1.1)/2,0]),teil(kegel(1.12,1.5,10),t.f,[s*2,h+1.8,0]));if(lv>2)L.push(teil(zyl(1,1.1,h+2.6,10),0xe9d9b6,[0,(h+2.6)/2,-1.3]),teil(kegel(1.3,1.8,10),t.f,[0,h+3.4,-1.3]));if(lv>3)for(const s of[-1,1])L.push(teil(kugel(.26),0xffc743,[s*2,h+2.6,0]));return legen(L)};
const zelt=f=>legen([teil(kegel(2.6,3.2,8),f,[0,1.9,0]),teil(zyl(2.62,2.5,.5,8),0xfff1d2,[0,.35,0]),teil(kegel(.95,2,4),0x33242c,[0,.9,1.75],[-.5,0,0]),teil(zyl(.08,.08,1.4,6),0x9b6330,[0,3.9,0]),teil(kiste(.9,.5,.06),0xffd34a,[.5,4.3,0])]);

window.ArmeenLager=P=>{const{s,store,ton,trommel}=P;
// ---------- Bild vom Lager ----------
let sz=null,cam,FG=[],feuer,sprung=[0,0,0,0,0,0],stand='',turmS=null,burgM=null;const M=new T.Matrix4(),V=new T.Vector3(),Q=new T.Quaternion(),E=new T.Euler(),S=new T.Vector3();
function bauen(){sz=new T.Scene();sz.background=new T.Color(0x9ad4f2);sz.fog=new T.Fog(0x9ad4f2,55,120);cam=new T.PerspectiveCamera(30,1,1,200);const l=new T.DirectionalLight(0xfff0cf,2.3);l.position.set(-14,26,16);l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.normalBias=.05;l.shadow.bias=-.0015;Object.assign(l.shadow.camera,{left:-26,right:26,top:20,bottom:-20,near:4,far:70});sz.add(l,new T.HemisphereLight(0xe4efff,0x93a27a,1.55));
 const flach=(r,f,x,z,y,k=1)=>{const m=new T.Mesh(new T.CircleGeometry(r,26).rotateX(-PI/2).scale(1,1,k),new T.MeshLambertMaterial({color:f}));m.position.set(x,y,z);m.receiveShadow=true;sz.add(m)};flach(140,0x7cc04a,0,0,0);flach(17,0x5f9c38,0,1,.01,.62);flach(16.5,0xd9b272,0,1,.02,.62);for(const[x,z,r]of[[-8,3,2],[5,-3,2.6],[10,4,1.6],[-3,6,1.8]])flach(r,0xcda362,x,z,.03,.7);
 const stell=(g,L)=>{const q=new Schar(sz,g,L.length);for(const[x,z,k,r]of L){M.compose(V.set(x,0,z),Q.setFromEuler(E.set(0,r||0,0)),S.setScalar(k));q.setz(M)}q.fertig()};
 stell(zelt(TEAM[0].f),[[-13,-6,1.15,.35],[12.5,-6.5,1.2,-.35]]);stell(zelt(0xf0dcae),[[-7.5,-9,1,.1]]);stell(P.baum(),[...Array(26)].map((_,i)=>[-34+i*2.7+Math.sin(i*7)*1.2,-15-Math.abs(Math.sin(i*3.7))*7,1+Math.abs(Math.sin(i*5))*.45,i]));stell(P.tanne(),[...Array(22)].map((_,i)=>[-33+i*3.1+Math.cos(i*5)*1.3,-19-Math.abs(Math.cos(i*2.3))*9,1.1+Math.abs(Math.sin(i*9))*.5,i]));
 stell(legen([0,1,2,3].map(i=>teil(kiste(1.9,.3,.32),0x7a4a26,[0,.2,0],[0,i*PI/4,0]))),[[0,2.5,1.1]]);feuer=new Schar(sz,legen([teil(kegel(.62,1.9,7),0xff8a1a,[0,1.1,0]),teil(kegel(.4,1.3,7),0xffe05a,[.05,.95,.25])]),1);stell(truhe(),[[8.2,1.8,.95,-.4]]);
 FG=[[-10,2.5,1],[-3.800,-2.200,1.1],[4,-1.5,-1]]}
function malen(){const f=[...s.lv,...s.fo],k=f.join();if(stand===k)return;stand=k;FG.forEach((F,a)=>{if(F.s)F.s.weg();F.s=new Schar(sz,A.figur(a,0,f[a]),5,{fig:1})});for(const q of[turmS,burgM])if(q)q.weg();turmS=new Schar(sz,A.turm(0,0,A.vis(f[3])),1,{fig:1});burgM=new Schar(sz,burg(f[5]),1)}
function zeig(dt,zt,cw,ch){for(let i=0;i<6;i++)sprung[i]=Math.max(0,sprung[i]-dt*1.6);const hopp=(i,j=0)=>Math.abs(Math.sin(sprung[i]*PI*2+j))*1.5*Math.min(1,sprung[i]*3);
 FG.forEach((F,a)=>{const n=a===1?3:5;for(let i=0;i<n;i++){const x=F[0]+(i-(n-1)/2)*(a===1?2.9:1.7),z=F[1]+(i%2)*1.1,ph=zt*1.9+i*1.300+a,h=(zt*.35+i*.21+a*.4)%1,hi=h<.06?Math.sin(h/.06*PI):0;M.compose(V.set(x,Math.abs(Math.sin(ph))*.07+hopp(a,i*.7),z),Q.setFromEuler(E.set(0,-PI/2+F[2]*.5+(i-2)*.08,0)),S.setScalar(1.35));F.s.setz(M,ph,.06,hi,a===2?1:hi)}F.s.fertig()});
 M.compose(V.set(14.5,hopp(3),2.5),Q.identity(),S.setScalar(1));turmS.setz(M,0,0,0,1);turmS.fertig();M.compose(V.set(3,hopp(5),-9),Q.identity(),S.setScalar(1.7));burgM.setz(M);burgM.fertig();const k=1+Math.sin(zt*13)*.09;M.compose(V.set(0,0,2.5),Q.setFromEuler(E.set(0,zt*2,0)),S.set(1.2/k,1.2*k,1.2/k));feuer.setz(M);feuer.fertig();
 // Das Lager liegt über den Forschungskarten, darum blickt die Kamera etwas tiefer
 const a=cw/ch,d=a<1.1?58/a*.95:Math.max(34,64/a);cam.aspect=a;sz.fog.near=d+24;sz.fog.far=d+95;cam.position.set(-3,d*.42,d);cam.lookAt(0,a<1.1?0:-d*.07,0);cam.updateProjectionMatrix();return[sz,cam]}

// ---------- Forschungskarten ----------
const ART=[['Speere','stärker'],['Reiter','stärker'],['Bogen','stärker'],['Türme','stärker'],['Schatz','mehr Gold'],['Burg','hält länger']],wert=i=>i<3?s.lv[i]:s.fo[i-3];
const bild=(i,l)=>i<3?P.bild(i,0,l,0):i===3?P.bildT(0,A.vis(l)):i===4?P.bildG('truhe',truhe,1.05,11,-.45):P.bildG('burg'+l,()=>burg(l),2.3,17,-.3);
function karten(){$('krs').innerHTML=KRIST+`<b>${s.kr}</b>`;$('fk').replaceChildren(...ART.map(([n,w],i)=>{const l=wert(i),voll=l>4,p=K.KOSTEN[l-1],b=document.createElement('button');b.className='fo'+(voll?' voll':s.kr<p?' arm':'');b.innerHTML=`<img alt="" src="${bild(i,l)}"><b>${n}</b><small>${w}</small><span class="st">${[1,2,3,4,5].map(j=>`<i class="${j<=l?'da':''}"></i>`).join('')}</span><em>${voll?'Voll':KRIST+p}</em>`;b.setAttribute('aria-label',`${n}, ${w}, Stufe ${l} von 5${voll?'':`, kostet ${p} Kristalle`}`);
 b.onclick=()=>{if(voll)return;if(s.kr<p){b.classList.remove('nein');void b.offsetWidth;b.classList.add('nein');ton('nein',.5);return}s.kr-=p;i<3?s.lv[i]++:s.fo[i-3]++;store();sprung[i]=1;ton('hieb',.7,.9);ton('muenze',.35,1,0,.1);trommel(.5,1.6,0,.06);malen();karten();$('fk').children[i].classList.add('neu')};return b}))}
function auf(){if(!sz)bauen();malen();karten()}

// ---------- Übung: drei Angriffe zum Kontern, dann Turm bauen und ausbauen, dann die Burg ----------
const N=['Speere','Reiter','Bogen'],WELLE=[{a:1,n:4,mit:0,ziel:5,ruf:'Reiter greifen an!',gut:'Die langen Speere halten Pferde auf.'},{a:2,n:5,mit:1,ziel:3,ruf:'Bogenschützen!',gut:'Pferde sind schneller als Pfeile.'},{a:0,n:6,mit:2,ziel:5,ruf:'Jetzt kommen Speere!',gut:'Pfeile treffen, bevor der Speer da ist.'}];
let u=null;
const sag=(t,l,r)=>{const b=$('sag'),k=t+l+r;if(b.k===k)return;b.k=k;b.hidden=!t;if(!t)return;b.innerHTML=(l?`<img alt="" src="${l}">`:'')+`<p>${t}</p>`+(r?`<img class="r" alt="" src="${r}">`:'');b.classList.remove('an');void b.offsetWidth;b.classList.add('an')};
const lehre={
 an(){u={k:0,ph:0,t:.6,rest:WELLE[0].n,w:0};const g=P.g();g.ki.t=1e9;g.S={...g.S,bau:0};g.burg.forEach(b=>b.hp=b.max=999);g.gold=K.VOLL;$('sag').k='';$('skip').hidden=false},
 aus(){u=null;$('sag').hidden=true;$('skip').hidden=true},
 get an_(){return!!u},get schritt(){return u?u.k:-1},
 darf:a=>!u||u.k>4||u.k<3&&u.ph===0&&a===WELLE[u.k].mit,darfBau:()=>!u||u.k>2,
 hopp:()=>!u||u.k>4?null:u.k<3?(u.ph===0&&P.g().sam[0].a<0&&u.rest<1?WELLE[u.k].mit:-1):-1,
 tick(dt){if(!u)return;$('sag').classList.toggle('unten',u.k===3||u.k===4);$('skip').hidden=u.k>2;const g=P.g(),feind=g.U.filter(q=>q.s&&q.a<3);
  if(u.k<3){const w=WELLE[u.k],B=P.bild(w.mit,0,1,0),R=P.bild(w.a,1,1,0);
   if(u.ph===0){if(u.rest>0&&(u.t-=dt)<0){if(u.rest===w.n){g.sam[1].n=0;trommel(.5,1.36,0);g.gold=Math.max(g.gold,9)}g.stell(1,w.a);u.rest--;u.t=.12}
    if(u.rest<w.n)sag(g.sam[0].a>=0&&g.sam[0].n>=w.ziel?'<b>Loslassen</b>, dann stürmen sie!':`${w.ruf} <b>${N[w.mit]}</b> ${w.mit===2?'schlägt':'schlagen'} ${N[w.a]}. Halte den Knopf.`,B,R);
    if(g.gold<1&&g.sam[0].n<2)g.gold=6;
    if(g.sam[0].a<0&&g.U.filter(q=>!q.s&&q.a===w.mit&&!q.sam).length>1){u.ph=1;u.w=0;for(const q of feind)q.sam=0}}
   else{u.w+=dt;if(u.w>.5)sag(w.gut,B,R);if(!feind.length&&u.w>2.6){u.k++;u.ph=0;u.t=.7;if(u.k<3){u.rest=WELLE[u.k].n;g.gold=K.VOLL}else g.gold=K.VOLL}}}
  else if(u.k===3){const p=g.plaetze[0];if(p.u&&!p.u.tot){u.k=4;u.w=0;g.gold=Math.max(g.gold,9);return}if(g.gold<5)g.gold=9;sag(P.menue()>=0?'Der <b>Pfeilturm</b> schießt schnell. Das <b>Katapult</b> trifft viele auf einmal.':'Tippe auf den <b>Hammer</b> und bau einen Turm.')}
  else if(u.k===4){u.w+=dt;const p=g.plaetze[0];if(g.gold<5)g.gold=9;if(u.w>.8)sag('Der <b>grüne Pfeil</b> macht deinen Turm stärker. Tippe darauf.');if(p.u&&p.u.lv>1){u.k=5;u.w=0;g.burg[0].hp=g.burg[0].max=30;g.burg[1].hp=g.burg[1].max=8;g.ki.t=g.t+2;g.gold=K.VOLL}}
  else if(u.k===5){u.w+=dt;sag(u.w<6?'Das ist alles. Jetzt stürm die <b>rote Burg</b>!':'')}}};
// ---------- Spickzettel: dieselben Regeln auf einen Blick ----------
function zettel(){const L=[[P.bild(0,0,1,1),'Speere schlagen Reiter'],[P.bild(1,0,1,1),'Reiter schlagen Bogen'],[P.bild(2,0,1,1),'Bogen schlägt Speere'],[P.bildT(0,1),'Hammer antippen, Turm bauen'],[P.bildT(0,3),'Grüner Pfeil baut ihn aus']];$('zk').innerHTML=L.map(([b,t])=>`<div><img alt="" src="${b}"><p>${t}</p></div>`).join('')}
return{auf,zeig,lehre,zettel,KRIST}}})();
