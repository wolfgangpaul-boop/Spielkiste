// Goblin-Bergwerk: das Dorf. Ein eigener Ort von schräg oben: vorne die Häuser, dahinter die Berge mit ihren Mineneingängen.
// Das Dorf ist zugleich die Kartenauswahl. Was wo steht, sagen PLATZ und BERG, mehr muss man zum Umstellen nicht anfassen.
(function(){
'use strict';
window.BergDorf=function(q){
const{T,M,F,U,rand,flach,HAUS,drache,Viele,geo,hash,kl,sonne,goblin,lore}=q,PI=Math.PI,sz=new T.Scene(),cam=new T.PerspectiveCamera(26,1,1,160),NEIG=.74;
sz.background=new T.Color(0x9fb0a4);sz.add(sonne.clone(),new T.HemisphereLight(0xdfe4ff,0x8a7a50,1.45));
const PLATZ={taverne:[-2.75,1.7,.0185],schmelze:[2.85,2.0,.0180],runen:[2.75,-2.5,.0165]};
// Je Berg: Ort, Halbmesser, Höhe, Gestein von unten nach oben
const BERG=[{x:-2.8,z:-8.6,r:2.55,h:3.7,f:[0x7d8f45,0x9c6239,0xc07a45,0xd99a5c]},{x:2.9,z:-11.6,r:2.6,h:4.5,f:[0x7f93a4,0x9fb4c6,0xe6eef6,0xffffff]},{x:-2.3,z:-17.4,r:2.9,h:4.6,f:[0x51423f,0x6b4a46,0x8a4a38,0xff7a2a]}];
const tor=b=>[b.x,.45,b.z+b.r*.98],wege=BERG.map((b,i)=>[[b.x,b.z+b.r],i===1?[1.3,-6]:i===2?[.3,-12.6]:[-1.2,-4.8],...(i===2?[[.3,-7]]:[]),[0,-2.2],[0,.6]]);
// Schnee und Asche liegen nur rund um ihren Berg
const um=(i,x,z,n)=>Math.hypot(x-BERG[i].x,(z-BERG[i].z)*1.1)+(n-.5)*.9+Math.sin(x*1.7+z)*.35<BERG[i].r+1.1;
const abstand=(x,z)=>{let m=9;for(const L of[...wege,[[-4,1.2],[0,.6],[4,1.2]]])for(let i=1;i<L.length;i++){const[a,b]=L[i-1],[c,d]=L[i],t=kl(((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2),0,1);m=Math.min(m,Math.hypot(x-a-(c-a)*t,z-b-(d-b)*t))}return Math.min(m,Math.hypot(x,z-.6)-1.1)};
{const g=new T.PlaneGeometry(90,70,180,140);g.rotateX(-PI/2);g.translate(0,0,-20);const p=g.attributes.position,c=new Float32Array(p.count*3),A=new T.Color();for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),n=hash(Math.round(x*2),Math.round(z*2)),s=abstand(x,z)+(n-.5)*.35;A.set(s<.42?0xa67c4e:s<.56?0x6d5a34:um(1,x,z,n)?(n<.4?0xb9c6c2:0xcdd8d6):um(2,x,z,n)?(n<.4?0x6a5a48:0x786450):n<.3?0x6b7f36:n<.75?0x7d9440:0x87a046);c.set([A.r,A.g,A.b],i*3)}g.setAttribute('color',new T.BufferAttribute(c,3));sz.add(new T.Mesh(g,M.mat))}
// Berge: ein grob behauener Kegel, nach Höhe in Farbbänder geteilt
const berge=BERG.map((B,n)=>{const g0=new T.ConeGeometry(B.r/U,B.h/U,11,6),p=g0.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=(j)=>hash(Math.round(x)+j*17,Math.round(y)*3+Math.round(z)*7+n*99)-.5,o=kl(.5-y/(B.h/U),0,1);p.setXYZ(i,x*(1+k(1)*.34),y+k(2)*B.h/U*.11*(o<.98?1:0),z*(1+k(3)*.34))}
 const g=g0.toNonIndexed(),q_=g.attributes.position,L=B.f.map(()=>[]);for(let i=0;i<q_.count;i+=3){const h=((q_.getY(i)+q_.getY(i+1)+q_.getY(i+2))/3)/(B.h/U)+.5+(hash(i,n)-.5)*.10;const k=h<.17?0:h<.5?1:h<.78?2:3;for(let j=0;j<3;j++)L[k].push(q_.getX(i+j),q_.getY(i+j)+B.h/U/2,q_.getZ(i+j))}
 const b=new M.Bau();L.forEach((P,k)=>{if(!P.length)return;const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(P,3));e.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));e.computeVertexNormals();b.add(e,B.f[k],0,0,0,{v:n===2&&k===3?0:.25})});
 // Eingang mit Balken, Laterne und Schienen
 const z=B.r/U*.86;b.box(74,66,40,F.steind,0,0,z-14,{r:8});b.box(46,50,10,0x120a12,0,0,z+3,{r:2});for(const s of[-1,1])b.box(9,58,12,F.holzd,s*27,0,z+6,{r:1.5,rz:s*.05});b.box(76,11,14,F.holz,0,56,z+6,{r:1.5,rz:.03});b.box(7,10,7,0xffc94a,19,38,z+13,{glut:1,r:1});for(const s of[-1,1])b.box(3,2.5,46,0x4d5260,s*9,1,z+30);for(let i=0;i<4;i++)b.box(30,2,6,F.holzd,0,0,z+14+i*11);
 for(let i=0;i<7;i++){const a=.5+i*.95+hash(i,n);if(Math.abs(Math.sin(a/1)-0)<0)continue;const x=Math.cos(a)*B.r/U*1.02,y=Math.sin(a)*B.r/U*.9;if(y>0&&Math.abs(x)<60)continue;b.add(flach(new T.DodecahedronGeometry(12+hash(i,n+4)*12)),B.f[1],x,5,y,{v:.3})}
 const m=rand(b.fertig());m.scale.setScalar(U);m.position.set(B.x,-.02,B.z);sz.add(m);return m});
// Beiwerk: Bäume, Zäune, Feuerstelle
{const b=new M.Bau();for(const[x,z,s]of[[-5.3,-4.6,1.7],[5.2,-5.2,1.6],[-5.2,3.6,1.6],[5.6,4.6,1.7],[-6.4,-.6,1.8],[6.3,-.4,1.7],[.4,-8.6,1.3],[5.9,-8.4,1.6],[-6.6,-7.4,1.7],[-7.8,3,1.8],[8.2,2.4,1.8],[9.6,-4,1.7],[-9.8,-4,1.8],[-11,1.5,1.9],[11.4,.5,1.8]])M.baum(b,x/U,z/U,s);for(let i=0;i<12;i++)M.busch(b,(-6+i*1.1)/U,(6.9+hash(i,5)*1.2)/U,7+hash(i,7)*4,i%4?0:F.gold);
 for(const s of[-1,1])for(let i=0;i<4;i++)b.box(5,24+hash(i,9)*8,4,F.holzh,s*(1.7+i*.5)/U,0,6.6/U,{r:1,rz:(hash(i,8)-.5)*.3});for(const s of[-1,1])b.box(100,5,3,F.holz,s*2.45/U,13,6.6/U+3,{r:1});
 for(let i=0;i<7;i++){const a=i*.9;b.box(11,9,10,F.steind,Math.cos(a)*22,0,.6/U+Math.sin(a)*22,{r:3,ry:a})}for(let i=0;i<3;i++)b.zyl(4,4,34,F.holzd,Math.cos(i*2.1)*9,2,.6/U+Math.sin(i*2.1)*9,{n:6,rz:Math.cos(i*2.1)*.7,rx:-Math.sin(i*2.1)*.7});M.kiste(b,-1.5/U,2.9/U,22);M.fass(b,1.45/U,2.8/U,1.2);
 const g=rand(b.fertig());g.scale.setScalar(U);sz.add(g)}
const haeuser={},cache={};
function haus(id,l,huepf){l=Math.min(3,l);const[x,z,s]=PLATZ[id];if(haeuser[id])sz.remove(haeuser[id].g);const g=cache[id+l]||(cache[id+l]=rand(HAUS[id](l)));g.position.set(x,.02,z);g.scale.setScalar(s);g.rotation.y=-x*.07;sz.add(g);haeuser[id]={g,s,l,t:huepf?0:9}}
// Bezwungene Drachen: der erste liegt mitten im Dorf, der zweite vorn, mehr werden nicht gezeigt
const zahme=[[-2.75,-2.4],[.15,4.55]].map(([x,z],i)=>{const d=drache.clone();const k=d.children[2];k.position.y=76;k.rotation.z=0;k.children[3].visible=false;d.scale.setScalar(.0098);d.position.set(x,.1,z);d.visible=false;sz.add(d);return d});
const wolke=new Viele((()=>{const g=new T.IcosahedronGeometry(1,2);M.kante(g);return g})(),110,{in:sz,mat:new T.MeshToonMaterial({color:0xffffff,gradientMap:M.stufen,emissive:0x2a2622}),kont:q.KONT2}),karre=new Viele(geo(lore),8,{in:sz}),klumpen=new Viele(geo((()=>{const b=new M.Bau();for(const[x,y,r]of[[-8,24,8],[5,25,9],[12,23,6]])b.add(flach(new T.IcosahedronGeometry(r)),0xffcf3d,x,y,0,{ry:x});return b})()),8,{in:sz});
const nebel=[0,0,0],schwaden=[];let zeit=0,tief=0,bw=1,bh=1,dist=40,rt=0;const V=new T.Vector3();
function groesse(w,h){bw=w;bh=h;cam.aspect=w/h;cam.updateProjectionMatrix();const t=Math.tan(cam.fov*PI/360);dist=Math.max(11/2/(t*cam.aspect),19/2/t)}
const schirm=(x,y,z)=>{V.set(x,y,z).project(cam);return[(V.x+1)/2*bw,(1-V.y)/2*bh]};
// B: {offen:[1|0 je Berg], foerdert:[1|0], drachen, leute, blatt:0|1, jubel, schmelze}
function bild(dt,B){zeit+=dt;tief+=((B.blatt?1:0)-tief)*Math.min(1,dt*7);const z0=-6.35+tief*(bw<bh?12.5:9.5);cam.position.set(0,Math.sin(NEIG)*dist,z0+Math.cos(NEIG)*dist);cam.lookAt(0,0,z0);cam.updateMatrixWorld();
 for(const k in haeuser){const h=haeuser[k];if(h.t<.6){h.t+=dt;const a=Math.min(1,h.t/.6);h.g.scale.set(h.s*(1+Math.sin(a*PI*2)*.12*(1-a)),h.s*(a<.4?.55+a*1.5:1+Math.sin((a-.4)*8)*.13*(1-a)),h.s)}}
 zahme.forEach((d,i)=>{d.visible=i<B.drachen;if(d.visible){d.children[2].rotation.z=Math.sin(zeit*.8+i*2)*.08;d.children[0].scale.y=1+Math.sin(zeit*1.3+i)*.018}});
 // Träger bringen aus jeder laufenden Mine das Erz ins Dorf
 karre.leer();klumpen.leer();wege.forEach((L,n)=>{if(!B.foerdert[n])return;let g=0;const l=L.slice(1).map((p,i)=>{const e=Math.hypot(p[0]-L[i][0],p[1]-L[i][1]);g+=e;return e});for(let j=0;j<2;j++){let u=(zeit*1.35/g+j*.5+n*.23)%2,hin=u<1;u=(hin?u:2-u)*g;let i=0;while(i<l.length-1&&u>l[i])u-=l[i++];const a=L[i],b=L[i+1],t=Math.min(1,u/l[i]),x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,d=Math.sign(b[0]-a[0]||1)*(hin?1:-1);
  goblin({x:x-d*.34,y:.03,z:z,dreh:d*.8,gang:zeit*11+j*2+n,geht:true,schlag:null,nr:n*3+j,zeug:B.zeug,s:1.05});karre.an(x+d*.34,.03,z+.05,U*1.1,0,0,0);if(hin)klumpen.an(x+d*.34,.03,z+.05,U*1.1)}});karre.fertig();klumpen.fertig();
 // Der Rest sitzt ums Feuer oder schlendert
 const N=Math.min(8,3+(B.leute/14|0));for(let j=0;j<N;j++){const rund=j<4,a=rund?j*1.57+.6:j*1.9+zeit*.13,r=rund?1.05:2;goblin({x:Math.cos(a)*r*(rund?1.05:.72),y:.03,z:(rund?.7:1.2)+Math.sin(a)*r*(rund?.95:1.45),dreh:kl(-Math.cos(a)*1.1,-1,1),gang:zeit*(rund?2.6+j*.3:7)+j,geht:!rund,schlag:null,nr:j+1,zeug:j%3===0?B.zeug:0,jubel:B.jubel>0||rund&&Math.sin(zeit*.6+j*1.7)>.9,s:1.08})}
 // Rauch, Feuer, Nebel
 if((rt-=dt)<0){rt=.42;schwaden.push({x:(hash(zeit*50|0,1)-.5)*.2,y:.4,z:.6,s:.2,t:0,f:0xffa52a});if(B.schmelze)schwaden.push({x:PLATZ.schmelze[0],y:1.3+Math.min(3,B.schmelze)*.42,z:PLATZ.schmelze[1],s:.26,t:0,f:0x9a8f8a});schwaden.push({x:BERG[2].x,y:BERG[2].h-.3,z:BERG[2].z,s:.5,t:0,f:B.offen[2]?0xc06a4a:0x8a8a94})}
 wolke.leer();for(let i=schwaden.length-1;i>=0;i--){const p=schwaden[i];p.t+=dt;if(p.t>2){schwaden.splice(i,1);continue}const a=p.t/2;wolke.an(p.x+a*.4,p.y+a*1.3,p.z,p.s*(.5+a)*(a>.6?(1-a)*2.5:1),0,a*2,0,p.f===0xffa52a&&a>.4?0x8a7f78:p.f)}
 for(let n=0;n<3;n++){nebel[n]+=((B.offen[n]?0:1)-nebel[n])*Math.min(1,dt*1.3);if(nebel[n]<.07)continue;const b=BERG[n];for(let i=0;i<24;i++){const a=hash(i,n+20)*PI*2,e=.25+hash(i,n+21)*.95,h=hash(i,n+22),s=(.75+hash(i,n+23)*.75)*nebel[n],weit=1+(1-nebel[n])*1.6;wolke.an(b.x+(Math.cos(a)*b.r*e*(1.15-h*.6)+Math.sin(zeit*.25+i)*.2)*weit,.35+h*b.h*.88,b.z+b.r*(.55+Math.abs(Math.sin(a))*.6)*(1.1-h*.75),s,0,i,0,i%3?0xaeb8c4:0x93a0b0)}}wolke.fertig()}
return{sz,cam,bild,haus,schirm,groesse,PLATZ,BERG,tor,nebel,haeuser}};
})();
