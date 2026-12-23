// Pfotenpark: kleine Geschichten, die von selbst passieren. Morgens geht das Tor auf, abends gehen alle heim,
// bei Regen kommen Schirme und Enten, Tiere besuchen sich, eins büxt aus, eine Schulklasse kommt, jemand malt.
(function(){
'use strict';
const T=THREE,{F}=PM,{wegX,ort,winkel,weich,wegAb,wasserAb,glatt,R,L,HEIM}=ParkWelt,PI=Math.PI,sin=Math.sin,cos=Math.cos,ab=Math.abs;
const wahl=l=>l[Math.random()*l.length|0],hoch=z=>ab(z+240)<48?15*(1-((z+240)/48)**2)+5:0;
const ZAHM=['fuchs','otter','rotpanda','affe','pinguin','panda','reh','flamingo'];
const schirm=b=>{b.dreh([[0,11],[3,10.6],[8,8],[11.6,4],[13,0],[12.2,.2],[7.6,6.4],[0,9]],0xffffff,0,0,0,{n:10,v:.1})};
const stiel=b=>{b.stab([3.4,-28,6],[0,10,0],.55,0x6b4532,{n:5});b.kugel(1,0x6b4532,0,11.6,0,{n:6})};
const blatt=q=>b=>{for(let i=0;i<4;i++)b.box(8,32-ab(i-1.5)*3,3.4,F.holzh,-q*(6+i*8.6),3,0,{r:1.2});for(const y of[8,25])b.box(34,4,3,F.holz,-q*19,y,2,{r:1})};
const pfuetze=b=>{for(const[x,z,r,s]of[[0,0,15,.62],[14,4,10,.7],[-13,3,9,.7],[5,-7,9,.6],[-5,8,8,.7]])b.kugel(r,0x7fc4e4,x,.1,z,{n:18,sy:.035,sz:s,v:0});for(const[x,z,r]of[[-4,-1,6],[11,4,3.4]])b.kugel(r,0xc4ecf8,x,.5,z,{n:12,sy:.03,sz:.45,v:0,fein:1})};
const staffelei=b=>{for(const q of[-1,1])b.stab([q*8,0,3],[q*2,38,-2],1,F.holz,{n:6});b.stab([0,0,-11],[0,37,-3],1,F.holzd,{n:6});b.box(21,2,4,F.holz,0,11.4,1.6,{r:.6});b.box(23,25,1.4,F.creme,0,13.2,.4,{r:.5,v:0})};
const palette=b=>{b.kugel(4.6,F.holzh,0,0,0,{n:12,sy:.16,sz:.8,v:0});[F.rot,F.gelb,F.blau,F.gruen].forEach((c,i)=>b.kugel(1.1,c,-2.4+i*1.7,.8,i%2?1.2:-1,{n:6,sy:.6,v:0}))};
const muetze=b=>{b.kugel(8.9,F.gelb,0,31.6,-1.2,{n:16,sy:.86,v:.1});b.zyl(6.4,6.2,.9,F.gelb,0,31.2,4.4,{n:14,sz:.8,v:.1})};
const barett=b=>{b.kugel(8.4,F.rot,1.4,35.4,-1.4,{n:13,sy:.36,v:.1,rz:-.16});b.kugel(1.1,F.rot,1.8,38.6,-1.4,{n:6})};
const fahne=b=>{b.stab([0,0,0],[0,30,0],.6,F.holzd,{n:5});b.kegel(5,11,F.orange,5,24,0,{n:4,rz:-PI/2,sz:.12,v:0})};
class Alltag{constructor(w){this.w=w;w.alltag=this;this.warte=R(22,36);this.tor=1.15;this.nass=0;this.da=1;this.ev=null;this.letzt='';const n=26;
  const inst=(fn,far)=>{const b=new PM.Bau();fn(b);const m=new T.InstancedMesh(PM.geos(b,2).g,PM.MAT,n);m.frustumCulled=false;m.castShadow=true;if(far){for(let i=0;i<n;i++)m.setColorAt(i,new T.Color([0xe2483d,0xffc93c,0x3f8fd6,0xf0568f,0x5bb04a,0xf58a33,0x9a6fd8,0x35b5a6][i%8]))}m.visible=false;w.sz.add(m);return m};this.sch=[inst(schirm,1),inst(stiel)]}
 get uhr(){const l=this.w.leben;return l?l.uhr/ParkLeben.TAGLANG%1:.3}
 // ---- Tageslauf: Tor und Feierabend ----
 tageslauf(dt){const w=this.w,u=this.uhr,l=w.leben,fest=l&&(l.feier||l.zeitZiel!=null);w.heim=!fest&&u>.78&&u<.985;const zu=!fest&&u>.88&&u<.975;this.da=weich(this.da,!fest&&u>.85&&u<.99?0:1,1.4,dt);
  const G=w.geb[0],t=G&&G.teile[0],hat=t&&t.fertig&&!(w.bauend&&w.bauend.a===0&&w.bauend.k===0);
  if(hat){if(this.torG!==t.g){this.torG=t.g;this.fl=[-1,1].map(q=>{const m=PM.netz(blatt(q));m.position.set(q*35,0,0);t.g.add(m);return m});this.tor=zu?0:1.15}
   if(zu!==this.war){if(this.war!=null){this.an&&this.an(zu?'abend':'morgen');if(w.gebiet===0&&w.alma&&w.alma.z!=null){this.almaZ=w.alma.ziel;w.alma.hin(ort(0,0)[1]-26);this.almaT=9}}this.war=zu}
   if(this.almaT>0){this.almaT-=dt;if(this.almaT<=0&&w.alma)w.alma.hin(this.almaZ)}
   this.tor=weich(this.tor,zu?0:1.15,1.1,dt);this.fl.forEach((m,i)=>m.rotation.y=(i?-1:1)*this.tor)}}
 // Hinaus durchs Tor, am Morgen wieder herein. true = der Besucher ist versorgt
 heimweg(p,i,dt){const w=this.w,U=w.leute;if(w.heim){if(!p.heim){p.heim=1;p.halt=0;p.tz=null}if(p.weg0==null)p.weg0=1;if(p.weg0<=0)return true;p.arme=null;p.hopp=p.kipp=p.geh=0;const v=p.v;p.v=v*1.7;
    if(p.g){if(U.lauf(p,wegX(p.g.t.oz+42)+p.s,p.g.t.oz+42,dt))p.g=null}else{p.z+=p.v*dt;p.ph+=p.v*dt*.42;p.geh=1;p.x=weich(p.x,wegX(p.z)+p.s,3,dt);p.zry=0}
    p.v=v;if(p.z>300||this.uhr>.89)p.weg0=Math.max(0,p.weg0-dt*1.2);p.ry+=winkel(p.zry-p.ry)*(1-Math.exp(-6*dt));p.y=w.bruecke&&ab(p.x-wegX(p.z))<20?hoch(p.z):0;return true}
  if(p.heim){p.heim=0;p.g=null;p.tz=null;p.m=0;p.halt=0;if(p.weg0<=0){p.z=w.gebiet===0?290+i*13:Math.max(U.bis,Math.min(320,w.z+R(-420,380)));p.x=wegX(p.z)+p.s}p.warte=0}
  if(p.weg0!=null&&p.weg0<1)p.weg0=Math.min(1,p.weg0+dt*1.2);return false}
 // Was Besucher nebenbei tun: Schirm halten, Platz machen, hinschauen
 gast(p,dt){const e=this.ev;if(this.nass>.25&&!p.re)p.arme=[p.arme?p.arme[0]:.3,1.05];if(!this.w.leben||!this.w.leben.moment)p.weg=weich(p.weg||0,e&&e.platz!=null&&ab(p.z-e.platz)<80?(p.s<0?-22:22):0,3,dt);
  if(e&&e.blick&&p.m!==1&&p.m!==3&&p.halt<=0){const d=Math.hypot(e.blick.x-p.x,e.blick.z-p.z);if(d<90){p.halt=.5;p.blick=Math.atan2(e.blick.x-p.x,e.blick.z-p.z)}}}
 schirme(dt){const w=this.w,l=w.leute.l,o=ParkWelt.Teile.o,an=this.nass>.02;for(const m of this.sch)m.visible=an;if(!an)return;const n=Math.min(26,l.length);for(let i=0;i<n;i++){const p=l[i],s=p.gr*glatt(.1,.9,this.nass*1.7-(i%7)*.1)*(p.weg0==null?1:p.weg0),c=cos(p.ry),q=sin(p.ry),X=2.2*p.gr,Z=1.5*p.gr;o.position.set(p.x+X*c+Z*q,p.y+(p.hopp||0)+37*p.gr,p.z+Z*c-X*q);o.rotation.set(.06,p.ry,-.05+sin(p.ph)*.03,'YXZ');o.scale.setScalar(Math.max(.001,s));o.updateMatrix();for(const m of this.sch)m.setMatrixAt(i,o.matrix)}for(const m of this.sch){m.count=n;m.instanceMatrix.needsUpdate=true}}
 // ---- Ereignisse ----
 // Weg eines Tieres: durch die Öffnung im Zaun, den Weg entlang
 raus(t,h){const s=Math.sign(h.ox);return[[h.ox-s*62,h.oz+42],[wegX(h.oz+44),h.oz+44]]}
 entlang(a,b){const l=[],n=Math.ceil(ab(b-a)/34);for(let i=1;i<=n;i++){const z=a+(b-a)*i/n;l.push([wegX(z),z])}return l}
 schick(t,pf,an,ruhig){t.pfad=pf.slice(1);[t.zx,t.zz]=pf[0];t.zust='rein';t.t=0;t.dau=99;t.ruhig=ruhig;t.an=()=>{t.an=null;t.ruhig=0;an()}}
 heimat(t){return{cx:t.cx,cz:t.cz,rx:t.rx,rz:t.rz,ox:t.ox,oz:t.oz,k:t.k}}
 frei(a){return this.w.tiere.filter(t=>!t.baby&&t.a===a&&!['rein','freu'].includes(t.zust)&&!this.w.tiere.some(b=>b.baby&&b.id===t.id))}
 arten(){const w=this.w,a=w.gebiet,l=[],T0=this.frei(a),g=w.stand.gebaut[a]||[];if(a!==4)l.push('regen');if(w.tiere.filter(t=>!t.baby&&t.a===a).length>1&&T0.length)l.push('besuch');if(T0.some(t=>ZAHM.includes(t.id))&&w.personal&&w.personal.l.some(o=>o.art==='pfleger'&&!o.p.re))l.push('buex');if(g.length>2&&w.tiere.some(t=>t.a===a))l.push('klasse');return l.filter(x=>x!==this.letzt)}
 start(art){const w=this.w,a=w.gebiet;this.ende();art=art||wahl(this.arten());if(!art)return null;const e=this['e_'+art](a);if(!e)return null;this.ev=Object.assign(e,{art,t:0,a});this.letzt=art;this.an&&this.an(art,e.tier&&e.tier.id);return this.ev}
 ende(){const e=this.ev;this.ev=null;if(e&&e.weg)e.weg()}
 e_regen(a){const w=this.w,S=new ParkLeben.Szene(w.leben,a,-1),z0=w.z+30;let P=null;for(let i=0;i<60&&!P;i++){const z=z0+R(-110,90),x=wegX(z)+(Math.random()<.5?-1:1)*R(44,60);if(wasserAb(x,z)<26)continue;let nah=0;for(let k=0;k<6;k++){const[X,Z]=ort(a,k);if(Math.hypot((X-x)/92,(Z-z)/84)<1)nah=1}if(!nah)P=[x,z]}
  let m=null,E=null;if(P){m=S.dazu(pfuetze);m.position.set(P[0]-S.x,0,P[1]-S.z);m.scale.setScalar(.001);E=[S.schar(ParkLeben.ente(0x9b6b43,1.05),1),S.schar(ParkLeben.ente(0xffd84a,.72),4)]}const D=34;
  return{weg:()=>{S.weg();if(!w.leben.moment)w.leben.regen=0},f:(dt,t)=>{const r=glatt(0,3,t)*(1-glatt(D-6,D-1,t));w.leben.regen=r;w.leben.schauer(r,dt);
    if(P){const g=glatt(2,9,t)*(1-glatt(D,D+5,t));m.scale.setScalar(Math.max(.001,g*1.25));const X=P[0]-S.x,Z=P[1]-S.z,o=glatt(5,6.5,t)*(1-glatt(D+1,D+3,t));for(let i=0;i<5;i++){const a=i*1.257+t*.35*(i%2?1:-1),q=i?14+i*1.6:4,h=ab(sin(t*(i?6.4:4.6)+i*1.3)),s=i?E[1]:E[0];s.set(i?i-1:0,X+cos(a)*q,h*(i?7:4),Z+sin(a)*q*.6,-a+(i%2?0:PI),o,-.1*h,sin(t*7+i)*.1);if(o>.6&&h<.12&&Math.random()<dt*16)for(let k=0;k<3;k++)S.tropfen({x:X+cos(a)*q,y:2,z:Z+sin(a)*q*.6,vy:R(26,46),vx:R(-20,20),vz:R(-12,12),g:120,d:.6,s0:R(.6,1),s1:.2,c:0xdff8ff})}}return t<D+5}}}
 e_besuch(a){const w=this.w,A=this.frei(a);if(!A.length)return null;const t=wahl(A),f=w.tiere.find(q=>!q.baby&&q.a===a&&q!==t);if(!f)return null;const h=this.heimat(t),g=this.heimat(f),s=-Math.sign(f.ox),e={tier:t,blick:t,ph:0,folge:t};let q=0;
  const heim=()=>{Object.assign(t,h);t.ruhig=0;t.an=null;t.x=h.cx;t.z=h.cz;t.zust='steh';t.t=0};
  this.schick(t,[...this.raus(t,h),...this.entlang(h.oz+44,f.oz+44),...this.raus(t,g).slice(0,1),[g.cx+s*g.rx*.45,g.cz+g.rz*.35]],()=>{Object.assign(t,{ox:g.ox,oz:g.oz,k:g.k,cx:g.cx,cz:g.cz,rx:g.rx*.8,rz:g.rz*.8});e.ph=1;q=0;if(f.zust!=='rein')f.freu()},1);
  e.f=dt=>{if(!w.tiere.includes(t)||!w.tiere.includes(f))return false;q+=dt;if(e.ph===1){e.sp=(e.sp||0)-dt;if(e.sp<0&&q>3){e.sp=R(5,8);const o=Math.random();if(o<.4){f.freu();t.freu()}else{t.geh(f.x+R(-22,22),f.z+R(8,20));f.geh(t.x+R(-18,18),t.z+R(-6,12))}}if(q>30){e.ph=2;Object.assign(t,h);this.schick(t,[...this.raus(t,g),...this.entlang(g.oz+44,h.oz+44),...this.raus(t,h).slice(0,1),[h.cx,h.cz]],()=>{e.ph=3},1);if(f.zust!=='rein')f.herz(5)}}return e.ph<3};
  e.weg=()=>{if(e.ph<3)heim()};return e}
 e_buex(a){const w=this.w,A=this.frei(a).filter(t=>ZAHM.includes(t.id)),o=w.personal&&w.personal.l.find(o=>o.art==='pfleger');if(!A.length||!o)return null;const t=wahl(A),h=this.heimat(t),z1=Math.max(w.grenze[1]-40,Math.min(200,h.oz+44+(h.oz>-a*L?-1:1)*R(150,190))),e={tier:t,blick:t,folge:t,ph:0};if(ab(z1+240)<50)return null;
  if(ab(o.p.z-h.oz)>240){o.p.z=h.oz+130;o.p.x=wegX(o.p.z);o.p.weg0=0}o.m='jagd';o.tier=t;o.ruft=1;
  const zurueck=()=>{e.ph=2;o.ruft=0;this.schick(t,[...this.entlang(z1,h.oz+44),...this.raus(t,h).slice(0,1),[h.cx,h.cz]],()=>{e.ph=3},1)};
  this.schick(t,[...this.raus(t,h),...this.entlang(h.oz+44,z1)],()=>{e.ph=1;e.q=0},0);t.hetz=1;
  e.f=dt=>{if(!w.tiere.includes(t))return false;if(e.ph===1){e.q+=dt;const d=Math.hypot(o.p.x-t.x,o.p.z-t.z);if(t.zust!=='freu'&&t.zust!=='friss'){t.zust='sitz';t.t=0;t.dau=99;t.zry=Math.atan2(o.p.x-t.x,o.p.z-t.z)}if(d<44&&!e.satt&&e.q>1.5){e.satt=e.q;t.zust='friss';t.t=0;t.dau=2.2}if(e.satt&&e.q>e.satt+2.1||e.q>16){t.hetz=0;t.herz(5);zurueck()}}return e.ph<3};
  e.weg=()=>{t.hetz=0;t.ruhig=0;if(o.m==='jagd')o.m='neu';if(e.ph<3){Object.assign(t,h);t.an=null;t.x=h.cx;t.z=h.cz;t.zust='steh';t.t=0}};return e}
 e_klasse(a){const w=this.w,S=new ParkLeben.Szene(w.leben,a,-1),n=8,ti=w.tiere.filter(t=>!t.baby&&t.a===a),t0=wahl(ti);if(!t0)return null;const c=S.schar(muetze,n),fa=S.dazu(fahne),le=S.mensch({kl:0x35b5a6,hr:0x8b6a4a,gr:1.06}),K=Array.from({length:n},(_,i)=>S.mensch({gr:R(.66,.74)})),halt=t0.oz+30;let kopf=Math.min(300,w.z+330),ruhe=0;const v=27,e={tier:t0,platz:kopf,folge:{x:0,z:kopf}};
  const setz=(p,x,z,o,dt,schau)=>{p.x=x;p.z=z;p.y=w.bruecke&&ab(x-wegX(z))<20?hoch(z):0;p.weg0=o;if(schau)p.ry+=winkel(schau-p.ry)*Math.min(1,dt*5);else p.ry+=winkel(PI-p.ry)*Math.min(1,dt*5)};
  e.weg=()=>S.weg();e.f=(dt,t)=>{const da=kopf<=halt&&ruhe<11;if(da)ruhe+=dt;else kopf-=v*dt;const z9=halt-330,o=z=>glatt(-1,20,Math.min(300,w.z+330)-z+16)*glatt(z9-10,z9+20,z);e.platz=kopf+45;e.folge.z=kopf+40;const bl=p=>Math.atan2(t0.x-p.x,t0.z-p.z);
   setz(le,wegX(kopf)+4,kopf,o(kopf),dt,da?bl(le):0);le.geh=da?0:1;le.ph+=dt*11;le.arme=[.3,2.5];const s=le.gr*le.weg0,C=cos(le.ry),Q=sin(le.ry);fa.position.set(le.x+(6.4*C+3*Q)*s-S.x,le.y+18*s,le.z+(3*C-6.4*Q)*s-S.z);fa.rotation.y=le.ry;fa.scale.setScalar(Math.max(.001,s));
   K.forEach((p,i)=>{const z=kopf+20+(i>>1)*15,x=wegX(z)+(i%2?8:-8),h=da&&(i*7+Math.floor(t*.8))%3?ab(sin(t*7+i))*6:0;setz(p,x,z,o(z),dt,da?bl(p):0);p.geh=da?0:1;p.ph+=dt*13;p.hopp=h;p.arme=da?(i%3===0?[.3,1.6+sin(t*5+i)*.15]:h?[2.7+sin(t*13+i)*.3,2.7-sin(t*13+i)*.3]:[.3,.3]):null;const q=p.gr*p.weg0;c.set(i,p.x-S.x,p.y+h+(p.geh?ab(sin(p.ph))*1.1:0),p.z-S.z,p.ry,Math.max(.001,q))});
   if(da&&ruhe>4&&!e.gr){e.gr=1;if(!['rein','freu'].includes(t0.zust))t0.kunst()}return kopf>z9-90};return e}
 // Jemand sitzt den Tag über an der Staffelei und malt ein Tier
 maler(dt){const w=this.w,a=w.gebiet,u=this.uhr;let m=this.mal;if(m&&(!w.tiere.includes(m.t)||ab(m.z-w.z)>760||u>.8&&!w.leben.feier||u<.03)){m.S.weg();m.bild.material.map&&m.bild.material.map.dispose();m.bild.material.dispose();this.mal=m=null}
  if(!m){if(u<.05||u>.55||(this.mt=(this.mt||0)-dt)>0)return;this.mt=4;if((w.stand.gebaut[a]||[]).length<4)return;const l=w.tiere.filter(t=>!t.baby&&t.a===a);if(!l.length)return;const t=wahl(l),s=-Math.sign(t.ox);let P=null;for(let i=0;i<40&&!P;i++){const b=R(.75,1.5),x=t.ox+s*cos(b)*R(86,96),z=t.oz+sin(b)*R(84,94);if(wegAb(x,z)>16&&wasserAb(x,z)>16&&ab(z+a*L)<280&&!(w.stand.gebaut[a]||[]).some(k=>{const[X,Z]=ort(a,k);return k!==t.k&&Math.hypot(X-x,Z-z)<76}))P=[x,z]}if(!P)return;
   const S=new ParkLeben.Szene(w.leben,a,-1),X=P[0]-S.x,Z=P[1]-S.z,g=S.dazu(staffelei),pa=S.dazu(palette),b=S.dazu(barett),p=S.mensch({kl:0xf3e6cf,hr:0x5a3825,gr:1.02});g.position.set(X,0,Z-15);g.rotation.y=.16;const im=new Image(),tex=new T.CanvasTexture(im);tex.colorSpace=T.SRGBColorSpace;im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=256;const k=Math.min(236/im.width,236/im.height);c.getContext('2d').drawImage(im,128-im.width*k/2,246-im.height*k,im.width*k,im.height*k);tex.image=c;tex.needsUpdate=true};im.src='../art/pfoten/3s-'+t.id+'.webp';const bild=new T.Mesh(new T.PlaneGeometry(19,19),new T.MeshBasicMaterial({map:tex,transparent:true,opacity:0}));bild.position.set(0,25.6,1.6);g.add(bild);
   m=this.mal={t,S,p,pa,b,bild,g,z:P[1],q:0};S.hin(p,X-13,0,Z+8,2.6);this.an&&this.an('maler',t.id)}
  m.q+=dt;const p=m.p,S=m.S,n=m.q%9,mi=n>6.4;p.ry+=winkel((mi?Math.atan2(m.t.x-p.x,m.t.z-p.z):2.45)-p.ry)*Math.min(1,dt*4);p.arme=[.95,mi?.6:1.5+sin(m.q*5)*.16];p.kipp=mi?sin(m.q)*.03:0;m.bild.material.opacity=glatt(4,75,m.q);const s=p.gr,c=cos(p.ry),q=sin(p.ry);m.b.position.set(p.x-S.x,0,p.z-S.z);m.b.rotation.y=p.ry;m.b.scale.setScalar(s);m.pa.position.set(p.x-S.x+(-6*c+7*q)*s,16*s,p.z-S.z+(7*c+6*q)*s);m.pa.rotation.set(.3,p.ry,0);if(m.q>78&&!m.fertig){m.fertig=1;for(let i=0;i<5;i++)S.herz({x:p.x-S.x+R(-7,7),y:44,z:p.z-S.z,vy:R(20,32),t:-i*.12,d:1.3,s0:R(.6,.9),auf:1})}}
 bild(dt){const w=this.w,l=w.leben;if(!l||!w.stand)return;this.tageslauf(dt);this.nass=weich(this.nass,l.regen>.12&&w.gebiet!==4?1:0,2.2,dt);this.maler(dt);
  const e=this.ev;if(e){e.t+=dt;if(l.moment||l.feier||w.bauend){this.ende()}else{l.warte=Math.max(l.warte,6);if(!e.f(dt,e.t)){e.weg&&e.weg();this.ev=null;this.warte=R(38,70)}}}
  else if(!l.moment&&!l.feier&&!w.bauend&&!l.still&&this.uhr<.7&&this.uhr>.02&&(w.stand.gebaut[w.gebiet]||[]).length){this.warte-=dt;if(this.warte<0){if(!this.start())this.warte=15}}}}
window.ParkAlltag=Alltag;
})();
