// Kugelwirbel – Bauteile, die sich die 3D-Tische teilen: Inseln, Steine, Gras, Augen, Seitenziele, Drehschild, Rückwand, Treibendes
(()=>{
const RP=globalThis.RP,B=RP.b3;if(!B)return;
const{T,std,col,index,rohr,dreh,at,mix,cl,sst,rein,netz,licht,M,scene,farbe}=B,S=RP.S,TB=RP.T,PI=Math.PI,TAU=PI*2,hyp=Math.hypot;
let sa=11;const rnd=()=>(sa=sa*16807%2147483647)/2147483647;const K=B.teile={rnd};
B.hebe=0;K.auf=(y,f)=>{const z=B.hebe;B.hebe=y;f();B.hebe=z};
// flache Kunststoffplatte in Höhe h
K.insel=(P,h,c)=>{const s=new T.Shape();P.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));s.lineTo(P[0][0],P[0][1]);const g=new T.ExtrudeGeometry(s,{depth:2.4,bevelEnabled:true,bevelSize:1,bevelThickness:1,bevelSegments:3});g.applyMatrix4(new T.Matrix4().makeRotationX(PI/2));g.translate(0,h+2.4,0);rein(M.lack,g,c)};
K.wangen=(TBP,h,c)=>{for(const s of[0,1]){const m=x=>s?376-x:x;K.insel(TBP.map(p=>[m(p[0]),p[1]]),h,c)}};
K.stein=(x,z,r,c='#8a8f86',flach=.62)=>{const g=new T.IcosahedronGeometry(r,2),p=g.attributes.position,w=rnd()*9;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),k=1+.13*Math.sin(X/r*3+w)+.1*Math.sin(Z/r*4+w*2)+.08*Math.sin(Y/r*5);p.setXYZ(i,X*k,Y*k*flach,Z*k)}g.computeVertexNormals();rein(M.matt,at(g,x,B.hebe+r*.3,z),(q,X,Y,Z,n)=>q.set(c).multiplyScalar(.62+.5*Math.max(0,n)))};
K.gras=(x,z,h,c1='#1f6a34',c2='#7ed05a',n=6,breit=8)=>{for(let k=0;k<n;k++){const P=[],w=rnd()*6,a=rnd()*TAU,ox=(rnd()-.5)*breit,oz=(rnd()-.5)*breit*.8,l=h*(.65+rnd()*.5),y0=B.hebe;for(let i=0;i<=6;i++){const u=i/6;P.push([x+ox+Math.cos(a)*u*u*h*.45,y0+l*u,z+oz+Math.sin(a)*u*u*h*.3])}rein(M.matt,rohr(P,u=>1.5*(1-u*.92),5),(q,X,y)=>q.set(c1).lerp(col(c2),sst(0,h,y-y0)))}};
K.blume=(x,z,h,c,m='#ffd23f',r=4.2,n=6)=>{const y=B.hebe;rein(M.matt,rohr([[x,y,z],[x+.8,y+h*.6,z],[x,y+h,z]],.8,5),'#2f8a3e');for(let i=0;i<n;i++){const a=i/n*TAU,g=new T.SphereGeometry(r*.52,8,6);g.scale(1.25,.5,.85);rein(M.matt,at(g,x+Math.cos(a)*r*.75,y+h,z+Math.sin(a)*r*.75,0,-a,.25),c)}rein(M.matt,at(new T.SphereGeometry(r*.42,8,6),x,y+h+r*.16,z),m)};
K.busch=(x,z,r,c1,c2,n=9)=>{for(let i=0;i<n;i++){const a=i*2.4,d=r*.62*Math.sqrt(i/n),q=r*(.62-.2*i/n),g=new T.SphereGeometry(q,14,10),p=g.attributes.position;for(let k=0;k<p.count;k++){const X=p.getX(k),Y=p.getY(k),Z=p.getZ(k),f=1+.09*Math.sin(X*1.7+a)+.09*Math.sin(Z*1.9+Y);p.setXYZ(k,X*f,Y*f,Z*f)}g.computeVertexNormals();const y=B.hebe+r*.55+(1-i/n)*r*.35;rein(M.matt,at(g,x+Math.cos(a)*d,y,z+Math.sin(a)*d*.8),(k,X,Y,Z,ny)=>k.set(c1).lerp(col(c2),cl(ny*.7+.35,0,1)))}};
// Gummiring eines Schlagpilzes, auf dem jeder Tisch sein eigenes Ding wachsen lässt
K.pilzfuss=(g,r)=>netz(dreh([[r+5,0],[r+5,2],[r+3.6,3.4],[r-1,3.4],[r-3,2.4]],36),M.chrom,{in:g});
// Auge mit Iris, Glanzpunkt und zwei Lidern; blick(dx,dy,zu)
const irisT={};function iris(c){if(irisT[c])return irisT[c];const s=B.schild(64,64,()=>{},4),g=s.g;g.fillStyle='#fffdf8';g.fillRect(0,0,64,64);const r=(R,f)=>{g.fillStyle=f;g.beginPath();g.ellipse(16,32,R*.5,R,0,0,TAU);g.fill()},q=g.createRadialGradient(16,37,1,16,32,14),a=col(c);q.addColorStop(0,'#'+a.clone().lerp(col('#ffffff'),.45).getHexString());q.addColorStop(.55,c);q.addColorStop(1,'#'+a.clone().multiplyScalar(.35).getHexString());r(16.5,'#2a1a18');r(15,q);r(9.5,'#120a10');s.t.needsUpdate=true;return irisT[c]=s.t}
K.auge=(r,c,lid,inn)=>{const g=new T.Group(),au=netz(new T.SphereGeometry(r,26,20),std({map:iris(c),roughness:.05,envMapIntensity:1.4}),{in:g,wirf:false}),gl=netz(new T.SphereGeometry(r*.2,10,8),new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}),{in:g,wirf:false});gl.position.set(-r*.3,r*.42,r*.86);
 const lo=netz(new T.SphereGeometry(r*1.08,26,12,0,TAU,0,PI*.5),lid,{in:g,wirf:false}),lu=netz(new T.SphereGeometry(r*1.07,26,12,0,TAU,PI*.5,PI*.5),lid,{in:g,wirf:false});inn.add(g);
 g.userData.blick=(dx,dy,zu,auf=-.7)=>{gl.visible=zu<.55;au.rotation.set(-dy*.42,dx*.5,0);lo.rotation.x=mix(auf,.5,zu);lu.rotation.x=mix(.8,.36,zu)};g.userData.blick(0,0,0);return g};
// Seitenziele: mal(g,mat) baut das Ding, mat leuchtet, wenn es getroffen ist
const ziele=[];K.ziele=(mal,an)=>{for(const t of TB.shoot){const g=new T.Group(),dx=188-t.x,nx=Math.sign(dx),nn=t.s,tx=nn.bx-nn.ax,tz=nn.by-nn.ay,l=hyp(tx,tz);let ax=-tz/l,az=tx/l;if(ax*nx<0){ax=-ax;az=-az}g.position.set(t.x+ax*3,13,t.y+az*3);g.rotation.y=Math.atan2(ax,az);const m=mal(g);scene.add(g);ziele.push({g,m,t,an,e:0})}};
K.zieleBild=(dt,G)=>{for(const z of ziele){const on=G.shoot[z.t.i];z.e=mix(z.e,on?1:0,Math.min(1,dt*10));z.m.emissiveIntensity=z.e*1.1;if(on)licht(z.an,z.g.position.x,14,z.g.position.z,24,.5)}};
let sch;K.drehschild=(x,z,mal)=>{sch=new T.Group();mal(sch);sch.position.set(x,19,z);scene.add(sch);rein(M.chrom,rohr([[x-17,2,z],[x-17,19,z],[x,19,z],[x+17,19,z],[x+17,2,z]],1.1,6))};K.schildBild=G=>{if(sch)sch.rotation.x=G.spinA||0};
// ---------- Bauteile der Zwischenebenen ----------
// Drahtbahn entlang einer Linie [x,y,z]
K.draht=(L,w=8,m=M.gold)=>{if(window.__ohneDraht)return;for(const k of[-w,w]){const z=B.zug(L,[[k,2.2],[k,2.21]]).attributes.position,Q=[];for(let i=0;i<z.count;i+=2)Q.push([z.getX(i),z.getY(i),z.getZ(i)]);rein(m,rohr(Q,1.6,8))}
 const n=L.length-1;for(let i=5;i<n;i+=6){const a=L[i-1],b=L[i+1],l=hyp(b[0]-a[0],b[2]-a[2])||1,tx=(b[0]-a[0])/l,tz=(b[2]-a[2])/l,c=[];for(let j=0;j<=8;j++){const q=PI+PI*j/8;c.push([L[i][0]+tz*w*Math.cos(q),L[i][1]+2.2+4*Math.sin(q),L[i][2]-tx*w*Math.cos(q)])}rein(m,rohr(c,1,6))}};
// Weiche von der Rampe hinauf, mit Laterne: leuchtet sie, führt die Rampe nach oben
let tor,torP;K.weiche=(x,z,bis=1,ab=.1)=>{const r=TB.ramps.A,n=40;K.draht(Array.from({length:n+1},(_,i)=>{const s=(ab+(bis-ab)*i/n)*r.alt.len,q=RP.at(r.alt,s);return[q[0],B.hoeheAlt(r,s),q[1]]}));
 tor=netz(new T.SphereGeometry(4.6,18,14),std({color:0xffd98a,emissive:0xffa030,emissiveIntensity:0,roughness:.2}),{wirf:false});tor.position.set(x,64,z);torP=[x,z];rein(M.gold,at(new T.CylinderGeometry(1.2,1.2,36,8),x-4,44,z+2))};
K.weicheBild=G=>{const auf=G.ob.offen&&!G.mb,t=B.uhr;tor.material.emissiveIntensity=auf?1.3+Math.sin(t*6):.05;if(auf)licht('#ffb040',torP[0],66,torP[1],30,.5+.25*Math.sin(t*6))};
// Bahn von der Klappe hinunter zum Ziel, gezeichnet von u0 bis u1
K.rinne=(u0,u1,m)=>{const L=TB.lukeFall,n=44;K.draht(Array.from({length:n+1},(_,i)=>{const s=(u0+(u1-u0)*i/n)*L.len,q=RP.at(L,s);return[q[0],RP.hoehe(L,s),q[1]]}),8,m)};
// Klappe im Boden: goldener Ring mit zwei Flügeln, grünes Licht, wenn sie offen ist
let kla;K.klappe=(h,m)=>{const LO=TB.oben.loch;rein(M.gold,at(new T.TorusGeometry(LO.r+1.5,1.7,10,40).rotateX(PI/2),LO.x,h+.8,LO.y));m.side=T.DoubleSide;kla={k:0,h,LO,f:[-1,1].map(k=>{const a=new T.Group(),f=new T.Shape();for(let i=0;i<=16;i++){const w=-PI/2+PI*i/16,x=LO.r*Math.cos(w)-LO.r,y=LO.r*Math.sin(w);i?f.lineTo(x,y):f.moveTo(x,y)}
 const d=netz(new T.ShapeGeometry(f),m,{in:a});d.rotation.x=-PI/2;if(k<0)d.rotation.z=PI;a.position.set(LO.x+k*LO.r,h+1.2,LO.y);scene.add(a);return{a,k}})}};
K.klappeBild=(dt,G,da)=>{const o=G.ob.luk||kla.kurz>0,{LO,h}=kla;kla.kurz=Math.max(0,(kla.kurz||0)-dt);kla.k=mix(kla.k,o?1:0,Math.min(1,dt*6));kla.f.forEach(q=>q.a.rotation.z=q.k*1.45*kla.k);if(o){licht('#7ee081',LO.x,h+2,LO.y,44,.55+.35*Math.sin(B.uhr*9),true);if(da)B.strahl('#7ee081',LO.x,h+40,LO.y,90,1.4)}};
K.klappeAuf=t=>{kla.kurz=t;kla.k=.8};
K.obenDa=()=>S.balls.some(b=>b.ob||b.st==='ride'&&b.alt);
// Auffahrt: Die Glasrampe läuft ohne Bruch weiter bis auf die Ebene. Unten an der Einfahrt steht ein Tor mit dem Namen, dazu Lampen, solange der Weg frei ist
// o: name, bis (Anteil der Strecke aus Glas), tor [x,z,halbe Breite,Höhe] an der Ebene, holz (Werkstoff), schild [Grund, Schrift]
let AF;K.auffahrt=o=>{const r=TB.ramps.A,A=r.alt,n=26,L=Array.from({length:n+1},(_,i)=>{const s=i/n*A.len*o.bis,q=RP.at(A,s);return[q[0],RP.hoehe(A,s),q[1]]}),f=B.TH.rampe.A,w=13,wh=11,la=std({color:0xffe0a0,emissive:0xffa030,emissiveIntensity:1.2,roughness:.2}),lampen=[];
 const bogen=(x,z,b,h0,h1,qu)=>{for(const s of[-1,1])netz(new T.CylinderGeometry(2.4,3,h1-h0,12),o.holz).position.set(x+(qu?0:s*b),(h0+h1)/2,z+(qu?s*b:0));const q=netz(new T.RoundedBoxGeometry(2*b+12,5,6,2,1.4),o.holz);q.position.set(x,h1+2,z);if(qu)q.rotation.y=PI/2;for(const s of[-1,1]){const X=x+(qu?0:s*b),Z=z+(qu?s*b:0);netz(new T.SphereGeometry(3.4,14,10),la,{wirf:false}).position.set(X,h1+7,Z);lampen.push([X,h1+7,Z])}};
 const gl=B.glas(f,.62,{side:T.DoubleSide,rand:.5,envMapIntensity:.9,emissive:col(f),emissiveIntensity:.45});
 // Außen bleibt die Wand am Anfang offen: Dort zweigt im Multiball die Bahn nach unten ab
 const a=B.zug(L,[[w,0],[w,1]]).attributes.position.getX(6)<L[3][0]?1:-1,L1=L.slice(o.offen||11);rein(gl,B.zug(L,[[a*w*.6,1],[a*w*.3,.3],[-a*w*.3,.3],[-a*w*.72,1.2],[-a*w,4],[-a*w,wh+2]]));rein(gl,B.zug(L1,[[a*w,wh+2],[a*w,4],[a*w*.6,1]]));
 for(const k of[-1,1]){const z=B.zug(k===a?L1:L,[[k*w,wh+2.6],[k*w,wh+2.61]]).attributes.position,Q=[];for(let i=0;i<z.count;i+=2)Q.push([z.getX(i),z.getY(i),z.getZ(i)]);rein(M.kante,rohr(Q,1.7,8),f)}
 if(o.tor)bogen(o.tor[0],o.tor[1],o.tor[2],TB.oben.h,TB.oben.h+o.tor[3],!o.tor[4]);bogen(r.mx,r.my-4,21,0,34,false);
 const W=o.breit||52,sd=B.schild(W,15,(g,w,H)=>{g.fillStyle=o.schild[0];g.fillRect(0,0,w,H);g.strokeStyle=o.schild[1];g.lineWidth=1.6;g.strokeRect(1.4,1.4,w-2.8,H-2.8);g.font='900 10.5px Spielschrift,serif';g.fillStyle=o.schild[1];g.textAlign='center';g.textBaseline='middle';g.fillText(o.name,w/2,H/2+.6)},8),q=netz(new T.PlaneGeometry(W,15),std({map:sd.t,roughness:.5,emissiveMap:sd.t,emissive:0xffffff,emissiveIntensity:.35}),{wirf:false});q.position.set(r.mx,42,r.my+1);q.rotation.x=-.75;AF={la,lampen}};
// Lichtwege: hinauf über die linke Rampe bis zur Ebene, zurück über T.oben.weg und die Rampe des Rückwegs. weg = [x,z] des Ablaufs der Ebene
let AUF,AB;K.wege=(weg,m)=>{const O=TB.oben,a=TB.ramps.A,r=TB.ramps[O.gleis],W=RP.mkPath3([[weg[0],weg[1],O.h-2],...O.weg]),L=[];for(let i=0;i<=30;i++){const s=i/30*W.len,q=RP.at(W,s);L.push([q[0],RP.hoehe(W,s),q[1]])}K.draht(L.slice(0,24),8,m);
 AUF=[];for(let i=0;i<9;i++){const s=6+i/8*(a.divAt-10),q=RP.at(a.path,s);AUF.push([q[0],B.hoehe.A(s)+3,q[1]])}const n=Math.max(5,Math.round(a.alt.len/26));for(let i=1;i<n;i++){const s=i/n*a.alt.len,q=RP.at(a.alt,s);AUF.push([q[0],RP.hoehe(a.alt,s)+3,q[1]])}
 AB=L.filter((_,i)=>i%4===0);for(let i=0;i<12;i++){const s=mix(r.crest,r.path.len-4,i/11),q=RP.at(r.path,s);AB.push([q[0],B.hoehe[O.gleis](s)+3,q[1]])}};
const lauf=(L,c,t,k)=>L.forEach((p,i)=>{const w=((t-i/L.length)%1+1)%1,e=Math.pow(1-w,3);licht(c,p[0],p[1],p[2],19,k*(.18+1.1*e),true)});
// c1 Einladung, c2 Rückweg; am Flipper, zu dem die Kugel zurückkommt, geht ein Scheinwerfer an
K.wegeBild=(G,c1,c2)=>{const t=B.uhr,da=K.obenDa(),heim=S.balls.some(b=>b.heim||b.fall&&b.path!==TB.lukeFall),frei=G.ob.offen&&!G.mb&&!da;AF.la.emissiveIntensity=frei?1.2+.7*Math.sin(t*5):.15;if(frei)for(const[x,y,z]of AF.lampen)licht('#ffb040',x,y,z,24,.45+.25*Math.sin(t*5));
 if(frei&&!heim&&!S.balls.some(b=>b.st==='held'||b.path===TB.lukeFall)&&(G.state==='play'||G.state==='plunge'))lauf(AUF,c1,t*.9,.75);
 if(heim){lauf(AB,c2,t*1.4,.9);B.strahl(c2,TB.oben.gleis==='B'?240:136,46,690,95,2.2+.8*Math.sin(t*10))}};
// Während oben gespielt wird, tritt der untere Tisch zurück; die ersten Male steht unten, welcher Flipper dran ist
K.obenRuhe=(c,oben,zurueck)=>{const s0=B.stimmung;B.stimmung=G=>S.balls.length===1&&S.balls[0].ob&&!G.tilt?[c,.45,.3]:s0(G);B.wink=G=>(G.ob.wie||0)>4?'':S.balls.some(b=>b.ob)?oben:S.balls.some(b=>b.heim)?zurueck:''};
K.dunkelOben=()=>S.balls.length===1&&S.balls[0].ob?.62:0;
// Boden einer Ebene: bemalte, durchscheinende Platte mit Loch
K.deck=(um,h,mal,em,ei=.12)=>{const LO=TB.oben.loch,xs=um.map(p=>p[0]),zs=um.map(p=>p[1]),x0=Math.min(...xs),z0=Math.min(...zs),w=Math.max(...xs)-x0,d=Math.max(...zs)-z0,s=new T.Shape();um.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));s.lineTo(um[0][0],um[0][1]);{const l=new T.Shape();for(let i=0;i<=28;i++){const a=-i/28*TAU,x=LO.x+LO.r*Math.cos(a),y=LO.y+LO.r*Math.sin(a);i?l.lineTo(x,y):l.moveTo(x,y)}s.holes.push(l)}
 const g=new T.ShapeGeometry(s),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getY(i);u.setXY(i,(x-x0)/w,1-(z-z0)/d);p.setXYZ(i,x,h,z)}for(let I=g.index,i=0;i<I.count;i+=3){const a=I.getX(i);I.setX(i,I.getX(i+1));I.setX(i+1,a)}g.computeVertexNormals();
 const t=B.schild(w,d,(q,W,H)=>{q.save();q.translate(-x0,-z0);mal(q,x0,z0,w,d);q.restore()},4),m=std({map:t.t,transparent:true,roughness:.4,depthWrite:false,side:T.DoubleSide,emissiveMap:t.t,emissive:em,emissiveIntensity:ei});B.belicht(m,.5,160);netz(g,m,{wirf:false}).renderOrder=2;return m};
// Rückwand mit Bild und Namen
// Treibendes (Blütenblätter, Funken, Sand): fällt oder steigt über den Tisch
K.treiben=(geo,mat,n,o)=>{const q=new T.InstancedMesh(geo,mat,n);q.frustumCulled=false;q.renderOrder=7;scene.add(q);const L=Array.from({length:n},()=>({x:10+rnd()*360,z:rnd()*RP.HT,y:rnd()*(o.hoch||140),p:rnd()*TAU,v:.6+rnd()*.8,s:.7+rnd()*.6})),m=new T.Matrix4(),e=new T.Euler(),k=new T.Quaternion(),v=new T.Vector3(),sv=new T.Vector3();
 return dt=>{L.forEach((b,i)=>{b.y+=dt*o.vy*b.v;b.p+=dt*1.7*b.v;b.x+=dt*(o.vx||0);const H=o.hoch||140;if(b.y<0||b.y>H||b.x>390){b.y=o.vy<0?H:0;b.x=10+(b.x*7+31)%360;b.z=(b.z*3+173)%RP.HT}const s=b.s*Math.min(1,b.y/10,(H-b.y)/14);e.set(b.p,b.p*.7,b.p*.4);m.compose(v.set(b.x+Math.sin(b.p)*9,b.y+2,b.z+Math.cos(b.p*.8)*6),k.setFromEuler(e),sv.setScalar(Math.max(.01,s)));q.setMatrixAt(i,m)});q.instanceMatrix.needsUpdate=true}};
// Spielplan-Grundlage: Pfeile, Aufträge, Faktoren, Namen der Schüsse
K.druck=(g,o)=>{const D=RP.druck,HT=RP.HT;g.save();g.globalCompositeOperation='screen';for(const[,x,y,,f]of B.PFEILE){const q=g.createLinearGradient(x,y,188+(x-188)*.25,640);q.addColorStop(0,f+'30');q.addColorStop(.75,f+'00');g.fillStyle=q;g.beginPath();g.moveTo(x-13,y+8);g.lineTo(x+13,y+8);g.lineTo(188+(x-188)*.25+3,650);g.lineTo(188+(x-188)*.25-3,650);g.fill()}g.restore();
 for(const[,x,y,rot,f]of B.PFEILE)D.insert(g,'arrow',x,y,f,false,{rot,s:.8});B.PERLEN.forEach(([x,y],i)=>{D.insert(g,'dot',x,y,D.P.rideCols[i],false,{r:14});g.globalAlpha=.75;D.icon(g,i,x,y,'#fff');g.globalAlpha=1});
 for(let i=2;i<=6;i++){D.insert(g,'dot',148+(i-2)*20,B.XZ,D.C.gold,false,{r:7.5});D.label(g,i+'x',148+(i-2)*20,B.XZ+.5,{size:8,col:'#ffe9b8',lw:2,sp:0})}
 D.insert(g,'dot',188,HT-134,'#7ee081',false,{r:11});for(const x of[26,350])D.insert(g,'dot',x,HT-208,D.C.red,false,{r:8});TB.lanes.forEach(l=>D.insert(g,'dot',l.x,l.y+26,D.C.gold,false,{r:7}));
 for(const[t,x,y,s]of o.namen)D.label(g,t,x,y,{size:s,col:'#fff3d2',stroke:o.rand,lw:3});g.fillStyle=o.gasse;g.fillRect(368,150,30,HT)};
// Lampen der Schüsse: gleiche Sprache auf allen Tischen
const blink=(f,p=0)=>((B.uhr*f+p)%1)<.5;K.blink=blink;
K.lit=(k,i)=>{const G=RP.G,m=G.mode&&RP.MODES[G.mode.i].id;if(k!=='shot')return RP.druck.lit(k,i);if(G.target===i)return blink(5)?1:.15;
 if(i==='zelt')return G.mb?(blink(3,.5)?1:.2):G.lose||G.zelt&&!G.mode?(blink(1.6)?1:.2):.12;
 if(i==='bank')return G.lock||G.sup?(blink(4)?1:.1):m==='riesenrad'?(blink(2)?1:.3):G.mb?0:.55;
 if(i==='A'||i==='B'){if(G.mb)return G.jk&&G.jk[i]?.15:blink(3,i==='A'?0:.5)?1:.2;if(S.time<G.inT[i==='A'?1:0])return 1;if(m==='achterbahn')return blink(2)?1:.3}
 if(m==='karussell'&&(i==='wheel'||i==='orbR'||i==='orbL'))return blink(2)?1:.3;return G.state==='plunge'?.25+.75*Math.pow(.5+.5*Math.sin(B.uhr*3-B.PFEILE.findIndex(p=>p[0]===i)*.8),4):.42};
// nächste Kugel zu einem Punkt
K.ziel=(x,z)=>{let b=null,d=1e9;for(const q of S.balls)if(q.st!=='lost'){const e=hyp(q.x-x,q.y-z);if(e<d){d=e;b=q}}return b||{x:188,y:900}};
})();
