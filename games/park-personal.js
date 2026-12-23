// Pfotenpark: die Leute, die hier arbeiten. Jonas füttert der Reihe nach, einer fegt den Weg, eine gießt die Blumen.
// Am Tor steht außerdem ein Ballonverkäufer. Sie arbeiten immer in dem Teil des Parks, den man gerade sieht.
(function(){
'use strict';
const T=THREE,{F}=PM,{wegX,ort,winkel,weich,wegAb,wasserAb,R,L}=ParkWelt,PI=Math.PI,GRUEN=0x4e8a4a;
const FRUCHT=[0xe8372f,0xf58a24,0xffd23c,0x4fb03a,0x4a6fd8,0x8a4bc4],SORTE={fuchs:1,reh:3,otter:4,flamingo:0,rotpanda:2,panda:3,elefant:5,loewe:2,pinguin:4,eisbaer:5,affe:0,tiger:1};
const kappe=c=>b=>{b.kugel(8.9,c,0,31.6,-1.2,{n:16,sy:.86,v:.1});b.zyl(6.4,6.2,.9,c,0,31.2,4.4,{n:14,sz:.8,v:.1})};
const karre=b=>{b.box(13,6.4,15,0x4f9a8c,0,6,2,{r:2.4});b.box(10.6,1,12.6,0x3a2a20,0,12,2,{r:.6,v:0});b.ring(3.8,1.3,0x3b3438,0,4.4,12.4,{rx:0,ry:PI/2,n:14,m:6});for(const q of[-1,1]){b.stab([q*5.2,8.4,-4],[q*5.4,13.6,-15],.9,F.holz,{n:6});b.stab([q*5,6,-4],[q*5.4,0,-6],.9,F.holzd,{n:5})}for(const[x,z,c]of[[-3,-1,1],[2.6,-2,0],[0,3,3],[-3.4,5,5],[3.4,4.6,2],[0,0,4]])b.kugel(c===4?2.7:2.9,FRUCHT[c],x,c===4?15:12.8,z,{n:9,v:.1})};
const besen=b=>{b.stab([0,0,0],[0,27,0],.75,F.holzd,{n:7});b.box(7,2,2.6,F.holz,0,-1,0,{r:.6});b.kegel(4.4,6.5,F.stroh,0,-6.4,0,{n:9,sz:.55,v:.3})};
const kanne=b=>{b.zyl(3.6,3.2,6.4,0x3f8fd6,0,0,0,{n:12});b.stab([0,2,3],[0,7.4,9],.9,0x3f8fd6,{n:7});b.zyl(1,1.9,1.4,0x9ed7f5,0,7,9.4,{n:9,rx:.8});b.ring(3,.5,0x2f6fb0,0,6.6,-1,{rx:0,ry:PI/2,n:12,m:5})};
const traube=b=>{[[0,0,F.rot],[-7,-5,F.gelb],[7,-4,F.blau],[-3,-9,F.gruen],[4,7,F.pink],[-5,8,F.orange]].forEach(([x,y,c],i)=>{b.kugel(6,c,x,58+y,(i%3-1)*5,{n:14,sy:1.14,v:.12});b.stab([x,52+y,(i%3-1)*5],[0,17,0],.25,0xfffaf0,{n:4,fein:1})})};
class Personal{constructor(w){this.w=w;w.personal=this;this.l=[];this.wurf=[];this.kugel=FRUCHT.map(c=>{const m=PM.netz(b=>b.kugel(2.3,c,0,0,0,{n:9,v:.12}));m.visible=false;return m})}
 neu(art,kl,hr,muetze,ding,gr){const w=this.w,p=w.leute.statist({kl,hr,gr:gr||1.06,v:24,z:9999,weg0:0}),k=new T.Group(),d=ding?PM.netz(ding):null;if(muetze)k.add(PM.netz(kappe(muetze)));w.sz.add(k);if(d)w.sz.add(d);const o={art,p,k,d,m:'neu',t:0,pfad:[],n:0};this.l.push(o);return o}
 // Wer schon eingestellt ist, hängt davon ab, was steht
 stelle(){const w=this.w,g=w.stand.gebaut||[],hat=(a,k)=>(g[a]||[]).includes(k),da=a=>this.l.some(o=>o.art===a);if(hat(0,0)){if(!da('ballon')){const o=this.neu('ballon',0xc94f7c,0x5a3825,0,traube,1.02);o.p.x=wegX(150)+38;o.p.z=150;o.p.weg0=1;o.p.ry=-.35}if(!da('feger'))this.neu('feger',GRUEN,0x2f2428,GRUEN,besen)}if(w.tiere.length&&!da('pfleger'))this.neu('pfleger',GRUEN,0xb5532a,GRUEN,karre);if(hat(0,2)&&!da('giesser'))this.neu('giesser',GRUEN,0xe0ae52,F.gelb,kanne,.98)}
 geh(o,x,z){const p=o.p,q=[],am=Math.abs(p.x-wegX(p.z))<16;if(!am)q.push([wegX(o.ab||p.z),o.ab||p.z]);q.push([null,z]);q.push([x,z]);o.pfad=q;o.ab=z;o.m='geh'}
 lauf(o,dt){const p=o.p,q=o.pfad[0];if(!q)return true;if(q[0]==null){const dz=q[1]-p.z;if(Math.abs(dz)<2){o.pfad.shift();return false}const s=Math.sign(dz)*Math.min(Math.abs(dz),p.v*dt);p.z+=s;p.x=weich(p.x,wegX(p.z)+7,4,dt);p.ph+=Math.abs(s)*.42;p.geh=1;p.zry=dz>0?0:PI;return false}
  const dx=q[0]-p.x,dz=q[1]-p.z,d=Math.hypot(dx,dz);if(d<2.5){o.pfad.shift();return!o.pfad.length}const s=Math.min(d,p.v*dt);p.x+=dx/d*s;p.z+=dz/d*s;p.ph+=s*.42;p.geh=1;p.zry=Math.atan2(dx,dz);return false}
 // Nächste Aufgabe
 plan(o){const w=this.w,a=w.gebiet,g=(w.stand.gebaut||[])[a]||[];o.n++;
  if(o.art==='pfleger'){let l=w.tiere.filter(t=>!t.baby&&t.a===a);if(!l.length)l=w.tiere.filter(t=>!t.baby&&Math.abs(t.oz-w.z)<620);if(!l.length){o.m='warte';o.t=3;return}l.sort((x,y)=>y.oz-x.oz);o.tier=l[o.n%l.length];const s=-Math.sign(o.tier.ox);this.geh(o,o.tier.ox+s*66,o.tier.oz+46);return}
  if(o.art==='feger'){this.geh(o,null,Math.max(w.grenze[1]-40,Math.min(300,-a*L+R(-250,230))));o.pfad.pop();return}
  // Gießen: das Blumenbeet oder Blumen am Wegrand
  if(a===0&&g.includes(2)&&o.n%2){const[x,z]=ort(0,2);o.ziel=[x,z];this.geh(o,x+54,z+40);return}
  for(let i=0;i<30;i++){const z=Math.max(w.grenze[1]-40,Math.min(300,-a*L+R(-240,230))),s=Math.random()<.5?-1:1,x=wegX(z)+s*R(26,34);if(wegAb(x,z)<8||wasserAb(x,z)<8)continue;let nah=0;for(let k=0;k<6;k++){const[X,Z]=ort(a,k);if(Math.hypot(X-x,Z-z)<62)nah=1}if(nah)continue;o.ziel=[x+s*15,z+4];this.geh(o,x,z);return}o.m='warte';o.t=2}
 // Hinter einem ausgebüxten Tier her
 jagd(o,dt){const p=o.p,t=o.tier,d=Math.hypot(t.x-p.x,t.z-p.z);if(d>32){const Z=Math.abs(t.z-p.z)>44?p.z+Math.sign(t.z-p.z)*24:t.z,X=Math.abs(t.z-p.z)>44?wegX(Z)+6:t.x,q=Math.hypot(X-p.x,Z-p.z)||1,v=(o.ruft?52:34)*dt;p.x+=(X-p.x)/q*v;p.z+=(Z-p.z)/q*v;p.ph+=v*.42;p.geh=1;p.zry=Math.atan2(X-p.x,Z-p.z);p.arme=o.ruft?[2.5+Math.sin(p.ph)*.4,2.5-Math.sin(p.ph)*.4]:null}else{p.zry=Math.atan2(t.x-p.x,t.z-p.z);p.arme=o.ruft?[.4,1.45]:null}}
 arbeit(o,dt){const w=this.w,p=o.p;o.t-=dt;
  if(o.art==='pfleger'){const t=o.tier;if(!w.tiere.includes(t)){o.m='neu';return}p.zry=Math.atan2(t.x-p.x,t.z-p.z);const u=(o.t%1.25)/1.25;p.arme=[.35,u>.6?.4+(1-u)*5:2.4*u/.6];if(!o.ruf){o.ruf=1;if(!['rein','freu'].includes(t.zust)){const s=-Math.sign(t.ox);t.geh(t.cx+s*t.rx*.62,t.cz+t.rz*.5)}}
   if(u<.6&&o.u>=.6){const m=this.kugel[SORTE[t.id]].clone();m.visible=true;w.sz.add(m);this.wurf.push({m,t:0,a:[p.x,24,p.z],b:[t.x+Math.sin(t.ry)*13+R(-5,5),2,t.z+Math.cos(t.ry)*13+R(-4,4)]})}o.u=u;
   if(o.t<2.6&&!o.satt&&t.zust!=='rein'){o.satt=1;t.friss()}if(o.t<.5&&o.satt===1){o.satt=2;t.herz(4)}}
  else if(o.art==='feger'){p.zry=o.dreh;const s=Math.sin(o.t*4.2);p.arme=[1.15+s*.25,1.35-s*.2];p.kipp=s*.05;if(s*o.u<0)for(let i=0;i<4;i++)w.luft.neu({x:p.x+Math.sin(p.ry)*13+R(-4,4),y:R(2,5),z:p.z+Math.cos(p.ry)*13+R(-4,4),vy:R(4,14),vx:R(-14,14),d:R(.7,1.2),s0:R(.8,1.2),s1:.4,vr:R(-3,3),c:[0xd98a3a,0xc9602c,0xe2b95a][i%3]});o.u=s}
  else{p.zry=Math.atan2(o.ziel[0]-p.x,o.ziel[1]-p.z);p.arme=[.5,1.2];if(Math.random()<dt*34)w.tropfen.neu({x:p.x+Math.sin(p.ry)*20+R(-2.5,2.5),y:16,z:p.z+Math.cos(p.ry)*20+R(-2.5,2.5),vx:Math.sin(p.ry)*9,vz:Math.cos(p.ry)*9,vy:4,g:100,d:.55,s0:R(.5,.8),s1:.4,c:0x9fe4f2});if(o.t<.4&&!o.satt){o.satt=1;for(let i=0;i<6;i++)w.sterne.neu({x:o.ziel[0]+R(-9,9),y:R(4,9),z:o.ziel[1]+R(-7,7),vy:R(14,28),d:.9,s0:R(.5,.9),s1:.1,vr:3,c:[0xffe27a,0xff9fc0,0xffffff][i%3]})}}
  if(o.t<=0)o.m='neu'}
 bild(dt){const w=this.w;if(!w.stand)return;this.takt=(this.takt||0)-dt;if(this.takt<0){this.takt=1;this.stelle()}
  for(const o of this.l){const p=o.p;p.geh=0;p.kipp=0;if(!p.re)p.arme=null;
   if(o.art==='ballon'){p.weg0=w.heim?Math.max(0,p.weg0-dt*.5):Math.min(1,p.weg0+dt*2);p.arme=[.4,1.5];p.zry=-.35+Math.sin(PM.zeit.value*.3)*.3}
   else{if(o.m!=='jagd'&&Math.abs(p.z-w.z)>640){const z=Math.max(w.grenze[1]-40,Math.min(300,w.z+(o.art==='feger'?120:o.art==='pfleger'?60:-160)));p.z=z;p.x=wegX(z)+7;p.weg0=0;o.ab=null;o.pfad=[];o.m='neu'}p.weg0=w.heim?Math.max(0,p.weg0-dt*.5*(o.m==='tu'?0:1)):Math.min(1,p.weg0+dt*2);
    if(p.re){}else if(o.m==='neu')this.plan(o);else if(o.m==='geh'){if(this.lauf(o,dt)){o.m='tu';o.t=o.art==='pfleger'?6.5:o.art==='feger'?R(4,7):4.5;o.ruf=o.satt=0;o.u=0;o.dreh=R(-1,1)}else p.arme=o.art==='pfleger'?[.62,.62]:[Math.sin(p.ph)*.5,o.art==='feger'?1.1:.35]}else if(o.m==='jagd')this.jagd(o,dt);else if(o.m==='tu')this.arbeit(o,dt);else if((o.t-=dt)<0)o.m='neu'}
   p.ry+=winkel((p.zry||0)-p.ry)*(1-Math.exp(-6*dt));p.y=w.bruecke&&Math.abs(p.z+240)<48&&Math.abs(p.x-wegX(p.z))<20?15*(1-((p.z+240)/48)**2)+5:0;
   const s=p.gr*Math.max(.001,p.weg0),e=p.re?1:0,h=p.y+Math.abs(Math.sin(p.ph)*p.geh)*1.1,c=Math.cos(p.ry),n=Math.sin(p.ry);o.k.visible=!e;o.k.position.set(p.x,h,p.z);o.k.rotation.set(0,p.ry,p.kipp||0);o.k.scale.setScalar(s);
   if(o.d){const tu=o.m==='tu',P=o.art==='feger'?[tu?1.5:7,tu?6:7.5,tu?9:3]:o.art==='pfleger'?(tu||o.m==='jagd'?[-17,0,1]:[0,0,17]):o.art==='giesser'?[tu?5.5:8,tu?11:5.5,tu?9:1]:[6.5,0,3];o.d.visible=o.m!=='jagd';o.d.position.set(p.x+(P[0]*c+P[2]*n)*s,h+P[1]*s,p.z+(P[2]*c-P[0]*n)*s);o.d.rotation.set(o.art==='feger'?(tu?.35:-.15):o.art==='giesser'&&tu?.55:0,p.ry+(o.art==='feger'&&tu?Math.sin(o.t*4.2)*.5:0),o.art==='feger'&&tu?Math.sin(o.t*4.2)*.3:o.art==='ballon'?Math.sin(PM.zeit.value*1.1)*.05:0,'YXZ');o.d.scale.setScalar(s)}}
  for(let i=this.wurf.length-1;i>=0;i--){const q=this.wurf[i];q.t+=dt/.75;if(q.t>2.6){w.sz.remove(q.m);this.wurf.splice(i,1);continue}const u=Math.min(1,q.t);q.m.position.set(q.a[0]+(q.b[0]-q.a[0])*u,q.a[1]+(q.b[1]-q.a[1])*u+Math.sin(u*PI)*22,q.a[2]+(q.b[2]-q.a[2])*u);if(q.t>2)q.m.scale.setScalar(Math.max(.01,1-(q.t-2)/.6))}}}
window.ParkPersonal=Personal;
})();
