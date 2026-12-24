// Kräuterhexe: die Stube, ein aufgeschnittenes Hexenhaus mit zwei Etagen. Jeder Platz hat ein Möbel in drei Ausführungen.
(function(){
'use strict';
const T=THREE,H=HexeModelle,W=HexeWelt,PI=Math.PI,B=58,E2=72,TI=30,HOLZ=0x8a5a3a,HOLZD=0x5e3b2c,HOLZH=0xb98052;
const PL={teppich:{x:2,y:0,z:8,s:.95},ofen:{x:-32,y:0,z:-20,s:.95},uhr:{x:6,y:0,z:-22,s:.95},bild:{x:33,y:33,z:-28.4,s:.95},pflanze:{x:46,y:0,z:-14,s:1},sessel:{x:-10,y:0,z:8,s:1,d:.45},kugel:{x:26,y:0,z:8,s:.95},lampe:{x:2,y:68,z:4,s:.9},
 bett:{x:-22,y:E2,z:0,s:.88,d:PI/2},regal:{x:17,y:E2,z:-20,s:.76},korb:{x:39,y:E2,z:8,s:.8},tapete:{x:22,y:108,z:-20,s:1}};
const sz=new T.Scene();sz.background=new T.Color(0x2a2150);const cam=new T.PerspectiveCamera(20,1,60,1600);
const hemi=new T.HemisphereLight(0xfff0dc,0xb08a80,1.9),so=new T.DirectionalLight(0xffe6c0,1.7);so.position.set(-90,230,260);so.castShadow=true;so.shadow.mapSize.set(1024,1024);so.shadow.bias=-.001;so.shadow.normalBias=.8;{const c=so.shadow.camera;c.left=-90;c.right=90;c.top=110;c.bottom=-90;c.near=60;c.far=560}so.target.position.set(0,70,0);sz.add(hemi,so,so.target);
// Tapete: Muster auf Leinwand
const TAP=[['#e6cfa6','#d8bd8e'],['#8a5a9c','#a878ba'],['#3f7a58','#5f9c74'],['#2f3f7a','#ffd96a']];
function muster(v){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),[a,b]=TAP[v];g.fillStyle=a;g.fillRect(0,0,256,256);g.fillStyle=g.strokeStyle=b;for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=i*64+(j&1)*32+16,y=j*64+32;if(v===0){if((i*3+j)%4===0){g.lineWidth=3;g.globalAlpha=.7;g.beginPath();g.moveTo(x-16,y);g.lineTo(x-3,y+8);g.lineTo(x+5,y-3);g.lineTo(x+20,y+6);g.stroke()}}else if(v===1){g.beginPath();g.arc(x,y,11,0,7);g.arc(x+6,y-3,10,0,7,true);g.fill('evenodd')}else if(v===2){for(let q=0;q<3;q++){g.beginPath();g.moveTo(x,y-24+q*9);g.lineTo(x+7+q*4,y-8+q*9);g.lineTo(x-7-q*4,y-8+q*9);g.fill()}}else{g.beginPath();for(let q=0;q<10;q++){const w=q/10*6.283-1.57,r=q%2?4:10;g.lineTo(x+Math.cos(w)*r,y+Math.sin(w)*r)}g.fill()}}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=1000;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const wand=new T.MeshLambertMaterial({map:muster(0)});{const s=new T.Shape();s.moveTo(-B,0);s.lineTo(B,0);s.lineTo(B,E2+10);s.lineTo(0,E2+88);s.lineTo(-B,E2+10);const g=new T.ShapeGeometry(s),uv=g.attributes.uv,p=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)/52,p.getY(i)/52);const m=new T.Mesh(g,wand);m.position.z=-TI;m.receiveShadow=true;sz.add(m);
 for(const q of[-1,1]){const w=new T.PlaneGeometry(TI*2,E2+10),u=w.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*1.15,u.getY(i)*1.58);const n=new T.Mesh(w,wand);n.rotation.y=-q*PI/2;n.position.set(q*B,(E2+10)/2,0);n.receiveShadow=true;sz.add(n)}}
const teil=(n,f,o)=>{const g=H.netz('st'+n,f,{empf:1,...o});sz.add(g);return g};
teil('haus',b=>{// Böden aus Dielen, Balken, Dach
 for(const y of[0,E2])for(let i=0;i<12;i++)b.box(9.5,y?4:6,TI*2+2,i%2?0xa87248:0xb98052,-B+5+i*9.65,y?y-4:-6,0,{r:.5,v:.05});
 b.box(B*2+6,6,4,HOLZD,0,E2-6,TI+1,{r:1});b.box(B*2+10,7,6,HOLZD,0,-7,TI+2,{r:1.4});for(const q of[-1,1]){b.box(5,E2+12,5,HOLZD,q*(B+1),-2,TI,{r:1});b.box(4,E2+8,4,HOLZD,q*(B-1),0,-TI+2,{r:.8});
  const l=Math.hypot(B+8,85);b.box(l+6,6,TI*2+14,0x7a4ab8,q*(B+4)/2,E2+46,0,{rz:-q*Math.atan2(80,B+2),r:1.6,v:.1});for(let i=0;i<8;i++){const k=(i+.5)/8;b.kugel(6.6,i%2?0x7a4ab8:0x5f3896,q*(B+6)*(1-k),E2+9+k*82,TI+6,{n:9,sy:.8,sz:.6,v:.1})}}
 b.stab([0,E2+88,TI+2],[10,E2+102,TI-4],5,0x5f3896,{r1:.8});b.box(8,5,TI*2+14,0x5f3896,0,E2+86,0,{r:1.4});
 // Rundfenster oben, Pilze am Fuß
 b.ring(8.4,1.6,HOLZD,-6,E2+56,-TI+1,{rx:0,n:22});b.zyl(8,8,1,0x9fd4f4,-6,E2+55.5,-TI+.4,{rx:PI/2,n:22,v:0});b.box(1,16,1.4,HOLZD,-6,E2+48,-TI+1.2,{r:0,v:0});b.box(16,1,1.4,HOLZD,-6,E2+55.5,-TI+1.2,{r:0,v:0});
 for(const[x,z,s]of[[-70,30,1.6],[-78,22,1],[70,28,1.3]])H.pilzchen(b,x,-9,z,s);b.zyl(150,150,6,0x3f7a4a,0,-15,10,{n:40,sz:.6,v:0})},{schw:4,kontur:1});
teil('leiter',b=>{for(const x of[-3.6,3.6])b.stab([x,0,3],[x,E2+8,-3],1,HOLZH);for(let i=1;i<9;i++)b.stab([-3.6,i*8.4,3-i*.6],[3.6,i*8.4,3-i*.6],.8,HOLZH)}).position.set(49,0,20);
const warm=new T.Mesh(new T.PlaneGeometry(90,90),new T.MeshBasicMaterial({map:W.scheine[0].material.map,color:0xff9a3c,transparent:true,opacity:.0,blending:T.AdditiveBlending,depthWrite:false}));warm.position.set(-32,14,-4);warm.renderOrder=9;sz.add(warm);
const lampS=warm.clone();lampS.material=warm.material.clone();lampS.material.color.set(0xffd06a);lampS.position.set(2,46,16);sz.add(lampS);
// Die Hexe und die Katze sind auch da
const hexe=new T.Group();for(const[k,y]of[['leib',4],['kopf',17.4],['hut',27.4]]){const g=H.netz('hx'+k,H.HEXE[k],{schw:2.4});g.position.y=y;hexe.add(g)}hexe.position.set(10,0,21);hexe.rotation.y=-.2;hexe.scale.setScalar(.95);sz.add(hexe);
const moebel={},geist={};let zeit=0,jubel=0,neu=null;
const modell=(k,v)=>H.netz('mo'+k+v,H.MOEBEL[k](v),{empf:1,schw:2.6});
const grauM=new T.MeshBasicMaterial({color:0x2a1b44,transparent:true,opacity:.20,depthWrite:false});
function stelle(s){for(const k in PL){const p=PL[k];if(k==='tapete'){const v=s.stube.tapete==null?0:s.stube.tapete+1;if(wand.userData.v!==v){wand.userData.v=v;wand.map=muster(v);wand.needsUpdate=true}continue}
  const v=s.stube[k],m=moebel[k];if(!m||m.v!==v){if(m)sz.remove(m.g);let g;if(v==null){g=new T.Mesh(H.hol('mo'+k+0,H.MOEBEL[k](0),2.6).g,grauM)}else g=modell(k,v);g.position.set(p.x,p.y,p.z);g.rotation.y=p.d||0;g.scale.setScalar(p.s);sz.add(g);moebel[k]={g,v,t:v!=null&&m?0:9}}}
 warm.material.opacity=s.stube.ofen!=null?.5:0;lampS.material.opacity=s.stube.lampe!=null?.5:0;hexe.position.x=s.stube.sessel!=null?10:0}
function vorschau(k,v,s){const alt=s.stube[k];s.stube[k]=v;stelle(s);if(alt==null)delete s.stube[k];else s.stube[k]=alt}
let CW=1,CH=1;const V=new T.Vector3();
function kamera(w,h,unten){CW=w;CH=h;const a=w/h,f=Math.tan(cam.fov*PI/360),frei=1-unten-.13,H0=178,W0=140,d=Math.max(W0/2/(f*a),H0/2/f/frei);cam.aspect=a;const vis=2*d*f,mit=76-vis*(unten-.13)/2;cam.position.set(0,mit+d*Math.sin(.13),d*Math.cos(.13));cam.lookAt(0,mit,0);cam.far=d*2;cam.near=d*.4;cam.updateProjectionMatrix();cam.updateMatrixWorld()}
const ort=k=>{const p=PL[k];V.set(p.x,p.y+(k==='lampe'?-22:k==='teppich'?4:k==='bild'?14:k==='tapete'?0:k==='uhr'?46:18*p.s),p.z+(k==='teppich'?18:4)).project(cam);return[(V.x+1)/2*CW,(1-V.y)/2*CH]};
function update(dt){zeit+=dt;for(const k in moebel){const m=moebel[k];if(m.t<1){m.t+=dt*1.6;const q=Math.min(1,m.t),e=1+Math.sin(q*PI*2.5)*.22*(1-q);m.g.scale.set(PL[k].s*(2-e),PL[k].s*e*Math.min(1,q*5),PL[k].s*(2-e))}}
 if(moebel.lampe)moebel.lampe.g.rotation.z=Math.sin(zeit*1.1)*.05;if(jubel>0){jubel-=dt;hexe.position.y=Math.abs(Math.sin(jubel*8))*9;hexe.rotation.y=-.2+jubel*6}else{hexe.position.y=Math.abs(Math.sin(zeit*1.6))*1;hexe.rotation.y=-.2+Math.sin(zeit*.6)*.25}
 warm.scale.setScalar(1+.05*Math.sin(zeit*9))}
window.HexeStube={sz,cam,PL,stelle,vorschau,kamera,ort,update,modell,jubel(){jubel=1.2},zeichne(){W.ren.shadowMap.needsUpdate=true;W.ren.render(sz,cam)}};
})();
