// Beiwerk für die Hafenstadt: kleine Dinge, die erzählen, wer hier lebt und arbeitet. Nichts davon ist antippbar.
// Alles, was gerade steht, ist ein einziges Netz, damit es auf dem Handy kaum etwas kostet.
(function(){
'use strict';
const T=THREE,C=ProbeCore,M=Modelle,F=M.F,PI=Math.PI;
const stamm=(b,x,y,z,l,r,ry)=>{b.add(new T.CylinderGeometry(r,r,l,8),F.holz,x,y,z,{rz:PI/2,ry:ry||0,v:.1});for(const q of[-1,1])b.add(new T.CylinderGeometry(r*.72,r*.72,1,8),F.holzh,x+q*(l/2)*Math.cos(ry||0),y,z-q*(l/2)*Math.sin(ry||0),{rz:PI/2,ry:ry||0,v:0})};
const stein=(b,x,z,r,c)=>b.add(new T.IcosahedronGeometry(r,1),c||F.stein,x,r*.35,z,{sy:.68,ry:x});
const gras=(b,x,z,h)=>{if(F.schnee){for(let i=0;i<5;i++)b.add(new T.ConeGeometry(1.5,h*(.75+.12*(i%3)),4),i%2?0xcdb184:0xb39768,x+(i-2)*2.6,h*.4,z+(i%2)*3,{rz:(2-i)*.16,v:.3});return}for(let i=0;i<5;i++)b.add(new T.ConeGeometry(1.7,h*(.75+.12*(i%3)),4),i%2?F.laub:F.laubd,x+(i-2)*2.6,h*.4,z+(i%2)*3,{rz:(2-i)*.16,v:.3})};
const bluete=(b,x,z,c)=>{if(F.schnee){b.kugel(7,F.laub,x,1,z,{sx:1.7,sy:.5,n:9,v:.2});return}for(const[u,v]of[[0,0],[6,3],[-5,5],[2,8]]){b.zyl(.7,.7,7,F.laubd,x+u,0,z+v,{n:4});b.kugel(2.3,c,x+u,8,z+v,{n:6,v:0})}};
const zaun=(b,x,z,l,ry)=>{const c=Math.cos(ry||0),s=Math.sin(ry||0),n=Math.round(l/17);for(let i=0;i<=n;i++){const u=(i/n-.5)*l;b.box(3,15,3,F.holzh,x+u*c,-1,z-u*s,{r:.5,ry:(ry||0),rz:(i%3-1)*.05})}for(const y of[5,11])b.box(l,2,1.6,F.holz,x,y,z,{r:.4,ry:ry||0})};
const latten=(b,x,z,l,ry)=>{const c=Math.cos(ry||0),s=Math.sin(ry||0),n=Math.round(l/6);for(let i=0;i<=n;i++){const u=(i/n-.5)*l;b.box(3.4,10+(i%2)*1.6,1.6,F.weiss,x+u*c,0,z-u*s,{r:.4,ry:ry||0})}b.box(l,1.6,1.2,F.weiss,x,5,z-.6,{r:.3,ry:ry||0})};
const schaf=(b,x,z,ry,s)=>{const c=Math.cos(ry),q=Math.sin(ry),P=(u,v)=>[x+(u*c+v*q)*s,z+(-u*q+v*c)*s];for(const[u,v]of[[-6,-3.6],[-6,3.6],[6,-3.6],[6,3.6]]){const p=P(u,v);b.zyl(1.3*s,1.3*s,7*s,F.dunkel,p[0],0,p[1],{n:5})}
 for(const[u,v,y,r]of[[0,0,12,8.6],[-6,1,12,6.8],[6,-1,12.6,6.8],[0,0,16,6.6]]){const p=P(u,v);b.kugel(r*s,0xfff8ea,p[0],y*s,p[1],{n:9,v:.18})}{const p=P(13,0);b.kugel(4.3*s,F.dunkel,p[0],13*s,p[1],{n:8,sx:1.15,ry});const o=P(11,0);b.kugel(3.6*s,0xfff8ea,o[0],16.6*s,o[1],{n:7})}};
const netz=(b,x,z,l,ry)=>{const c=Math.cos(ry||0),s=Math.sin(ry||0);for(const q of[-1,1])for(const v of[-5,5])b.add(new T.CylinderGeometry(1.4,1.7,34,6),F.holzd,x+q*l/2*c+v*.6*s,14,z-q*l/2*s+v*.6,{rx:v>0?-.3:.3,ry:ry||0});b.add(new T.CylinderGeometry(1.4,1.4,l+8,6),F.holzh,x,28,z,{rz:PI/2,ry:ry||0});
 // Netz als grobe Maschen aus dünnen Schnüren mit Korken
 for(let i=0;i<=6;i++){const u=(i/6-.5)*(l-6);b.box(1,21+3*Math.sin(i),1,F.blau,x+u*c,5,z-u*s,{r:0,rz:.12,ry:ry||0});b.box(1,20,1,F.blau,x+u*c,6,z-u*s,{r:0,rz:-.32,ry:ry||0})}for(const y of[11,19])b.box(l-4,1,1,F.blau,x,y,z,{r:0,ry:ry||0});for(let i=0;i<4;i++)b.kugel(2.6,i%2?F.rot:F.gold,x+(i/3-.5)*(l-8)*c,5,z-(i/3-.5)*(l-8)*s+2,{n:7})};
const korb=(b,x,z,ry)=>{b.box(15,1.6,11,F.holz,x,0,z,{r:.3,ry});for(const u of[-6.5,0,6.5])b.add(new T.TorusGeometry(5.6,.9,5,9,PI),F.holzh,x+u*Math.cos(ry),1,z-u*Math.sin(ry),{ry:ry+PI/2});for(const a of[.4,1.2,1.95,2.7])b.box(15,.9,.9,F.holzd,x+Math.cos(a)*5.6*Math.sin(ry),1+Math.sin(a)*5.6,z+Math.cos(a)*5.6*Math.cos(ry),{r:0,ry})};
const boje=(b,x,z,c)=>{b.kugel(5.4,c,x,4.6,z,{n:10});b.add(new T.CylinderGeometry(5.5,5.5,2.4,10),F.weiss,x,4.8,z,{v:0});b.zyl(1,1,5,F.dunkel,x,9,z,{n:5})};
const kahn=(b,x,z,ry,c)=>{// umgedrehtes Boot auf dem Strand
 const g=new T.SphereGeometry(1,16,8,0,2*PI,0,PI/2);b.add(g,c,x,2,z,{sx:32,sy:13,sz:13,ry,v:.25});b.add(new T.CylinderGeometry(1,1,2.6,18),F.weiss,x,2.6,z,{sx:33,sz:14,ry,v:0});b.box(58,2.2,2.6,F.holzd,x,13.4,z,{r:.5,ry});for(const u of[-14,14])b.add(new T.CylinderGeometry(2.6,2.6,26,7),F.holzh,x+u*Math.cos(ry),1.6,z-u*Math.sin(ry),{rx:PI/2,ry})};
const seil=(b,x,z,r)=>{for(const[y,q]of[[1.4,1],[3.8,.94],[6,.86]])b.add(new T.TorusGeometry(r*q,1.5,6,14),F.reet,x,y,z,{rx:PI/2})};
const sack=(b,x,z,s,y)=>{b.kugel(7*s,F.reet,x,(y||0)+6*s,z,{n:9,sy:1.05,v:.25});b.zyl(2.2*s,3.4*s,4*s,F.reet,x,(y||0)+12*s,z,{n:7})};
const beet=(b,x,z,w,d)=>{b.box(w,3.4,d,F.erde,x,-.4,z,{r:1.4});if(F.schnee)return;const n=Math.round(w/11);for(let i=0;i<n;i++)for(let j=0;j<2;j++){const u=x+(i+.5-n/2)*w/n,v=z+(j-.5)*d*.46;if((i+j)%3===0){b.kugel(3.9,0x8fd06a,u,5,v,{n:7,v:.35});b.kugel(2.2,0xb9e58c,u,7.6,v,{n:6})}else if((i+j)%3===1){b.kugel(3.4,0xf08a3c,u,4.6,v,{n:8,sy:.8});b.zyl(.8,.6,2.4,F.laubd,u,7,v,{n:5})}else for(const q of[-1.6,0,1.6])b.add(new T.ConeGeometry(1.4,8,4),F.laub,u+q,6,v,{rz:-q*.16})}};
const leine=(b,x,z,l,ry)=>{const c=Math.cos(ry||0),s=Math.sin(ry||0);for(const q of[-1,1]){b.zyl(1.6,1.4,31,F.holzd,x+q*l/2*c,0,z-q*l/2*s,{n:6});b.box(1.6,1.6,11,F.holzd,x+q*l/2*c,28,z-q*l/2*s,{r:.3,ry:ry||0})}b.box(l,.8,.8,F.weiss,x,28.6,z,{r:0,ry:ry||0});const W=[[F.weiss,12,14],[F.rot,8,10],[F.blau,9,13],[F.gold,8,9]];let u=-l/2+5;for(const[f,w,h]of W){if(u+w>l/2-2)break;b.box(w,h,1.3,f,x+(u+w/2)*c,28-h,z-(u+w/2)*s,{r:.4,ry:ry||0,rx:.06});u+=w+3}};
const wagen=(b,x,z,ry)=>{const g=(u,v)=>[x+u*Math.cos(ry)+v*Math.sin(ry),z-u*Math.sin(ry)+v*Math.cos(ry)];b.box(30,3,18,F.holzh,x,9,z,{r:.6,ry});for(const v of[-9,9]){const p=g(0,v);b.box(30,7,1.8,F.holz,p[0],11,p[1],{r:.4,ry});const r=g(-2,v*1.25);b.add(new T.TorusGeometry(7.2,1.5,6,14),F.holzd,r[0],8,r[1],{ry});b.add(new T.CylinderGeometry(1.8,1.8,2,7),F.dunkel,r[0],8,r[1],{rx:PI/2,ry});for(const v2 of[0,1])b.box(v2?1.4:13,v2?13:1.4,1.2,F.holzd,r[0],v2?1.5:7.3,r[1],{r:0,ry})}for(const v of[-6,6]){const p=g(24,v);b.box(20,1.8,1.8,F.holz,p[0],8,p[1],{r:.4,ry,rz:-.18})}const p=g(-6,0),q=g(6,1);sack(b,p[0],p[1],.95,11);sack(b,q[0],q[1],.8,11)};
const trocken=(b,x,z,l,ry)=>{const c=Math.cos(ry||0),s=Math.sin(ry||0);for(const q of[-1,1])b.zyl(1.7,1.5,31,F.holzd,x+q*l/2*c,0,z-q*l/2*s,{n:6});for(const[y,o]of[[28,0],[16,3]]){b.box(l+4,1.8,1.8,F.holzh,x,y,z,{r:.4,ry:ry||0});const n=Math.floor(l/8);for(let i=0;i<n;i++){const u=(i+.5-n/2)*8;b.kugel(2.5,(i+o)%3?F.fisch:F.thun,x+u*c,y-5,z-u*s+.6,{n:7,sy:2,sz:.7});b.add(new T.ConeGeometry(2.5,4,4),(i+o)%3?F.fisch:F.thun,x+u*c,y-11,z-u*s+.6,{sz:.4})}}};
const klotz=(b,x,z)=>{b.zyl(8,7.4,10,F.holz,x,0,z,{n:11});b.add(new T.CylinderGeometry(6.6,6.6,1,11),F.holzh,x,10.2,z,{v:0});b.add(new T.CylinderGeometry(1.1,1.3,20,6),F.holzh,x+5,18,z,{rz:-.75});b.box(7,6,1.8,F.steind,x-1.4,9.6,z,{r:.4,rz:-.75})};
const scheite=(b,x,z,n,ry)=>{let i=0;for(let j=0;j<3;j++)for(let k=0;k<n-j;k++,i++)b.add(new T.CylinderGeometry(3.4,3.4,15,7),i%3?F.holz:F.holzd,x+(k-(n-j-1)/2)*7*Math.cos(ry||0),3.4+j*5.8,z-(k-(n-j-1)/2)*7*Math.sin(ry||0),{rx:PI/2,ry:ry||0,v:.12})};
const kuebel=(b,x,z,c)=>{b.zyl(5.6,7.4,8,F.ziegel,x,0,z,{n:11});b.kugel(6.6,F.nadel||F.laub,x,10.5,z,{n:9,sy:.75,v:.3});for(let i=0;i<5;i++)b.kugel(2,c,x+Math.cos(i*1.3)*4.6,13+(i%2)*1.6,z+Math.sin(i*1.3)*4+1.4,{n:6,v:0})};
const anker=(b,x,z,ry)=>{const c=Math.cos(ry),s=Math.sin(ry);b.box(3.4,30,3.4,F.dunkel,x,3,z,{r:1,ry,rz:.22});b.add(new T.TorusGeometry(11,2,6,14,PI),F.dunkel,x+3*c,14,z-3*s,{ry,rz:PI+.22});b.box(17,2.8,2.8,F.dunkel,x-4*c,25,z+4*s,{r:.8,ry,rz:.22});b.add(new T.TorusGeometry(3.4,1.1,5,10),F.dunkel,x-6.5*c,36,z+6.5*s,{ry})};
const brunnen=(b,x,z)=>{b.add(new T.CylinderGeometry(15,16,13,14),F.stein,x,6,z,{v:.25});b.add(new T.TorusGeometry(14.4,2.4,6,16),F.steind,x,13,z,{rx:PI/2});b.add(new T.CylinderGeometry(12,12,1,14),0x3fa9cf,x,12,z,{v:0});for(const q of[-1,1])b.box(3,30,3,F.holzd,x+q*13,10,z,{r:.5});b.add(new T.CylinderGeometry(1.4,1.4,28,6),F.holzh,x,31,z,{rz:PI/2});for(const q of[-1,1])b.box(34,2.6,14,F.rot,x,39,z+q*5.4,{r:.8,rx:q*.62});b.zyl(3.4,4,6,F.holzh,x+3,17,z,{n:9});b.box(.8,9,.8,F.reet,x+3,23,z,{r:0})};
const heu=(b,x,z,ry)=>{b.add(new T.CylinderGeometry(10,10,17,13),0xe9c361,x,9.6,z,{rx:PI/2,ry,v:.22});for(const q of[-1,1])b.add(new T.TorusGeometry(6,.8,5,12),0xcfa347,x+q*8.7*Math.sin(ry),9.6,z+q*8.7*Math.cos(ry),{ry})};
const scheuche=(b,x,z)=>{b.zyl(1.6,1.6,34,F.holzd,x,0,z,{n:6});b.box(30,2.4,2.4,F.holzd,x,22,z,{r:.5,rz:.06});b.box(17,15,5,F.blau,x,12,z,{r:1.4});b.kugel(5.6,F.reet,x,33,z,{n:9});b.add(new T.CylinderGeometry(9,9,1.4,12),F.reet,x,37,z,{rz:.1});b.add(new T.ConeGeometry(5.6,8,10),F.reet,x,41,z,{rz:.1})};
// Freie Natur auf Plätzen, die noch nicht dran sind: jede Stelle sieht anders aus
const WILD=[
 b=>{M.baum(b,-38,-16,1.15);M.busch(b,-8,-20,13);stamm(b,26,4,8,44,5,.35);gras(b,52,20,12);gras(b,0,22,10);M.busch(b,50,-14,11,F.weiss)},
 b=>{gras(b,-46,8,15);gras(b,-30,-4,17);gras(b,-14,10,13);stein(b,14,-8,15);stein(b,31,2,9,F.steind);stein(b,20,12,6);bluete(b,46,10,F.gold);bluete(b,-58,-14,F.weiss);M.busch(b,52,-20,14,F.rosa)},
 b=>{M.busch(b,-30,0,13)},
 b=>{M.baum(b,-46,-10,.95);M.baum(b,-20,-26,1.3);M.baum(b,8,-12,1.05);M.busch(b,34,0,14,F.rosa);gras(b,56,14,12);bluete(b,-14,16,F.weiss);stein(b,58,-10,8)},
 b=>{schaf(b,-32,-6,.4,1.15);schaf(b,14,14,2.7,1);schaf(b,34,-20,-.5,1.08);M.busch(b,-62,-16,12);gras(b,60,8,11);bluete(b,-8,-20,F.weiss);bluete(b,-50,22,F.gold)},
 b=>{b.zyl(9,7,13,F.holz,-34,0,6,{n:10});b.add(new T.CylinderGeometry(6,6,1,10),F.holzh,-34,13,6);bluete(b,-12,10,F.rosa);M.busch(b,16,-16,16);M.busch(b,40,-6,12,F.rosa);gras(b,60,14,12);gras(b,-56,-8,14);stein(b,10,18,7)},
 b=>{M.baum(b,24,-20,1.4);M.busch(b,-6,-14,12,F.lila);stein(b,-40,0,13,F.steind);stein(b,-54,10,8);gras(b,-26,14,13);bluete(b,48,12,F.gold);gras(b,62,-6,12)},
 b=>{M.baum(b,-30,-18,1);M.baum(b,42,-8,1.2);gras(b,-4,8,14);gras(b,10,-6,16);bluete(b,-44,16,F.rosa);stamm(b,8,4,24,34,4.4,-.25)}];
// Neben jedem Haus steht, womit dort gearbeitet wird. Ausgebaute Häuser haben mehr herumstehen
const NEBEN={
 saege:(b,l)=>{klotz(b,-8,10);scheite(b,8,-14,l>1?4:3);if(l>2)stamm(b,2,4,30,40,4.6,.1)},
 markt:(b,l)=>{netz(b,0,-10,40,.12);M.kiste(b,-12,14,11,0,.3);if(l>1)M.fass(b,12,14,.85);if(l>2)korb(b,2,30,.2)},
 wohn:(b,l)=>{if(l<2){beet(b,0,2,38,24);latten(b,0,18,44,0)}else{leine(b,0,-14,42,.1);beet(b,0,10,38,20);latten(b,0,24,44,0);if(l>2)kuebel(b,-20,36,F.rosa)}},
 lager:(b,l)=>{wagen(b,-2,4,.5);if(l>1){M.fass(b,18,-18,.95);M.fass(b,4,-22,.95)}if(l>2)sack(b,-22,22,1)},
 werft:(b,l)=>{for(let i=0;i<4;i++)b.box(46-i*4,3,8,i%2?F.holz:F.holzh,-2+i,i*3,-12+i,{r:.5,ry:.06*i});anker(b,2,12,.3);if(l>1)seil(b,-20,16,7);if(l>2)boje(b,20,22,F.rot)},
 stein:()=>{},
 raeu:(b,l)=>{trocken(b,0,-6,40,.08);scheite(b,-4,16,l>1?4:3,.1);if(l>2)M.fass(b,22,18,.85)}};
// Platz für das Beiwerk je Bauplatz, neben dem Haus und nie auf einem Weg
const ORTE=[[104,1552],[327,1536],[783,1536],[992,1566],[116,1716],[342,1704],[800,1712],[1012,1744]];
// Vorn an den Ecken sind Wald und Steinbruch, dort rücken die Sachen zur Seite
ORTE[4]=null;ORTE[5]=[374,1778];ORTE[6]=[776,1782];ORTE[7]=null;
function stadt(s){const b=new M.Bau(),X=Welt.X,Z=Welt.Z,su=C.summe(s),kai=Welt.MAUER(s),an=(x,y,f,k)=>{const n=b.l.length;f(b);k=k||1.38;for(const g of b.l.slice(n)){g.scale(k,k,k);g.translate(X(x),12,Z(y))}};
 s.plots.forEach((p,i)=>{if(!p||!ORTE[i])return;if(p.eig&&p.l<2)an(...ORTE[i],b=>{netz(b,0,-8,36,-.1);korb(b,-10,14,.4);boje(b,12,14,F.rot);boje(b,20,4,F.gold)});else an(...ORTE[i],b=>NEBEN[p.id](b,p.l))});
 // Am Wasser: erst Strandgut, später Arbeitsgerät am Kai
 if(!kai){an(884,1400,b=>kahn(b,0,0,.24,F.blau));an(300,1402,b=>{stamm(b,0,3,0,36,3.6,.2);stein(b,28,6,6)});an(700,1408,b=>{korb(b,-10,0,.3);korb(b,8,4,-.2);seil(b,28,2,6)});an(120,1412,b=>{gras(b,0,0,13);gras(b,14,6,10);stein(b,-16,2,7)})}
 else{an(330,1406,b=>netz(b,0,0,46,.05));an(420,1408,b=>{korb(b,-9,0,.3);korb(b,9,3,-.25);korb(b,0,1,.1)});an(742,1406,b=>{M.kiste(b,-10,0,14,0,.2);M.kiste(b,7,3,11,0,-.3);M.fass(b,22,-1,.9)});an(866,1408,b=>{seil(b,-14,0,7);boje(b,4,2,F.rot);boje(b,16,-3,F.gold);boje(b,13,9,F.weiss)});if(su<9)an(230,1410,b=>kahn(b,0,0,-.12,F.gruen))}
 if(su>5){an(512,1548,b=>{b.box(24,3,8,F.holzh,0,7,0,{r:.8});b.box(24,7,2,F.holzh,0,12,-4,{r:.8});for(const q of[-9,9])b.box(2.6,8,7,F.dunkel,q,0,0,{r:.5})});an(604,1548,b=>kuebel(b,0,0,F.rosa))}
 if(su>8){an(508,1632,b=>kuebel(b,0,0,F.gold));an(606,1634,b=>kuebel(b,0,0,F.weiss))}
 if(su>16)an(334,1634,b=>brunnen(b,0,0));
 return M.schneien(b,22).fertig()}
// Der Fels, in dem die Steinhauer arbeiten: abgetreppte Bänke, davor Schutt. Die Brocken selbst zeichnet hafen3d.html, weil sie weniger werden
function fels(b){const X=Welt.X,Z=Welt.Z,A=[F.bruch,F.bruchd,F.bruch,F.bruchd];let i=0;
 // unten breiter als oben, mit Gras auf den Kuppen und einer angeschnittenen hellen Wand zur Arbeitsseite
 const turm=(x,y,r,h,n,gr)=>{const c=A[i++%4];b.add(new T.CylinderGeometry(.74,1,1,n),c,X(x),10+h/2,Z(y),{sx:r,sy:h,sz:r*.92,ry:i*1.1,v:.42});b.add(new T.CylinderGeometry(.6,.76,1,n),gr?F.laub:F.bruchh,X(x),10+h+(gr?4:5),Z(y),{sx:r,sy:gr?9:11,sz:r*.92,ry:i*1.1,v:.2})};
 for(const q of[[1000,1652,40,52,8],[1048,1656,46,84,9,1],[1102,1672,44,66,8,1],[1012,1692,34,40,7],[1060,1704,46,68,9,1],[1110,1722,38,48,8],[1016,1738,33,30,7],[1064,1752,40,46,8,1],[1020,1776,26,20,7]])turm(...q);
 for(const[x,y]of C.FELS){for(const[u,v,g]of[[24,9,4.5],[-19,14,3.4],[9,17,3]])b.add(new T.IcosahedronGeometry(g,0),A[i++%4],X(x+u),12.5,Z(y)+v,{sy:.8,ry:x+u})}
 const n=b.l.length;M.busch(b,0,0,14,F.lila);for(const g of b.l.slice(n))g.translate(X(1048),100,Z(1656));const m=b.l.length;M.busch(b,0,0,13);gras(b,20,8,12);for(const g of b.l.slice(m))g.translate(X(968),12,Z(1790))}
// Rund um die Stadt: Zäune, Weide, Felder und Obstbäume, von Anfang an
function umland(){const b=new M.Bau(),X=Welt.X,Z=Welt.Z,an=(x,y,f)=>{const n=b.l.length;f(b);for(const g of b.l.slice(n)){g.scale(1.15,1.15,1.15);g.translate(X(x),12,Z(y))}};
 an(40,1476,b=>{M.busch(b,0,0,16,F.rosa);gras(b,22,12,12)});an(1072,1470,b=>{M.busch(b,0,0,14,F.lila);M.baum(b,18,-26,1.1)});
 an(330,1488,b=>{M.baum(b,0,0,.95);M.busch(b,-15,14,7,F.rosa);gras(b,16,14,9)});an(778,1482,b=>{M.baum(b,0,0,.86);bluete(b,-16,16,F.weiss);M.busch(b,16,12,7)});
 an(745,1826,b=>{zaun(b,0,0,130,-.06);bluete(b,-30,-10,F.rosa);M.busch(b,56,-8,14,F.rosa)});an(420,1836,b=>M.busch(b,0,0,15,F.lila));fels(b);
 // links ein Acker mit Vogelscheuche, dahinter Obstbäume
 an(-110,1700,b=>{for(let j=0;j<5;j++){b.box(150,3,10,F.erde,0,-1,-52+j*26,{r:1.2});if(!F.schnee)for(let i=0;i<11;i++){const u=-66+i*13.2;j%2?b.kugel(4.6,0x8fd06a,u,4.6,-52+j*26,{n:7,v:.35}):b.add(new T.ConeGeometry(3,13,5),0xe3bd55,u,7.5,-52+j*26,{rz:(i%3-1)*.1,v:.3})}}scheuche(b,8,-14);zaun(b,0,76,164,0);zaun(b,-88,0,146,PI/2)});
 for(const[x,y]of[[-60,1500],[-130,1486],[-200,1505],[-95,1545],[-172,1552]])an(x,y,b=>{M.baum(b,0,0,.95);if(!F.schnee)for(let i=0;i<5;i++)b.kugel(2.6,F.rot,Math.cos(i*1.7)*15,28+(i*7)%16,Math.sin(i*1.7)*10+10,{n:6,v:0})});
 // rechts eine Weide mit Schafen und Heu
 an(1230,1716,b=>{schaf(b,-44,-20,.5,1.2);schaf(b,-4,16,2.6,1.1);schaf(b,30,-34,-.3,1.2);schaf(b,48,22,3.4,1);heu(b,-30,48,.5);heu(b,70,-46,1.2);zaun(b,0,86,190,0);zaun(b,-96,24,120,PI/2);zaun(b,0,-86,190,0)});
 for(const[x,y,q]of[[1150,1500,1.2],[1215,1470,1],[1290,1520,1.3],[1130,1580,.9]])an(x,y,b=>M.baum(b,0,0,q));
 return M.schneien(b,20).fertig()}
window.Beiwerk={wild:i=>{const b=new M.Bau();if(i===7){gras(b,-30,6,13);stein(b,-6,4,11);stein(b,14,12,7);M.busch(b,34,-6,13,F.weiss);bluete(b,-10,24,F.gold)}else if(i===4)gras(b,0,0,10);else WILD[i](b);return b.fertig()},stadt,umland};
})();
