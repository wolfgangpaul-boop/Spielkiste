// Happs: Regeln und Physik. Keine Oberfläche, läuft auch in Node (Rechenspieler).
// Weltmaß: Happs beginnt mit Radius 0,75. x nach rechts, y nach oben, z zum Spieler hin.
(function(root){
'use strict';
const HM=root.HappsModelle,D=HM.D,HALB=HM.HALB,PI=Math.PI;
const klemm=(v,a,b)=>v<a?a:v>b?b:v;
const wuerfel=s=>{s=(s*2654435761>>>0)||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}};
const mische=(a,R)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=R()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

// Radius von Happs je Größe. Ein Ding der Klasse k passt, sobald RAD[Größe] deutlich über HALB[k] liegt
const RAD=[.75,.98,1.32,1.86,2.7,4.05,5.2],PASST=[1,2,3,4,5,6,7,7]; // PASST[Größe] = größte Klasse, die hineingeht
const MASSE=[0,1,2,4,9,20,46,140];

// ---------- Welten ----------
const WELTEN=[
 {id:'tisch',name:'Frühstückstisch',dinge:['zucker','beere','keks','ei','muffin','donut','tasse','apfel','marmelade','toast','milch','honig','teekanne'],boss:'torte'},
 {id:'winter',name:'Winterdorf',dinge:['kugelr','sternkeks','stange','geschenk','lebkuchen','pinguin','schneemann','schlitten','tanne','laterne','lebhaus'],boss:'christbaum',eis:1,neu:'Hier ist es glatt. Happs rutscht ein Stück weiter.'},
 {id:'spiel',name:'Spielzimmer',dinge:['klotz','murmel','ente','kegel','kreisel','auto','ball','rakete','teddy','lok','schaukel'],boss:'puppenhaus',turm:1,neu:'Hier stehen hohe Türme. Fahr unten hinein, dann stürzen sie um.'},
 {id:'garten',name:'Bauerngarten',dinge:['pilz','karotte','kohl','blume','huhn','kuerbis','giess','schaf','heu','korb','apfelbaum'],boss:'traktor',neu:'Hühner und Schafe laufen vor Happs davon.'},
 {id:'strand',name:'Am Strand',dinge:['muschel','seestern','eis','eimer','krabbe','kokos','melone','burg','liege','schirm','palme','boot'],boss:'leuchtturm',igel:1,neu:'Seeigel piksen und kosten fünf Sekunden. Fahr um sie herum.'},
 {id:'stadt',name:'Kleine Stadt',dinge:['huetchen','zeitung','hydrant','kasten','roller','bank','ampel','taxi','baum','bus','haus'],boss:'rathaus',strasse:1,neu:'Hier fahren Autos. Sie passen erst hinein, wenn Happs groß ist.'},
 {id:'all',name:'Im Weltall',dinge:['sternchen','brocken','kristall','helm','alien','satellit','ufo','kapsel','rover','planet','raketeg'],boss:'station',schwer:.34,neu:'Hier ist alles ganz leicht und schwebt.'}];
const JE=12,MAIN=WELTEN.length*JE;

// ---------- Muster ----------
const herz=(n,s)=>{const o=[];for(let i=0;i<n;i++){const a=i/n*PI*2;o.push([16*Math.sin(a)**3*s,-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*s])}return o};
// liefert Plätze [x, Lage, z] um 0,0. m = Maße des Dings
function muster(art,n,m,R){const a=m.form==='box'?Math.max(m.hx,m.hz)*2.1:m.r*2.16,h=m.hy*2,o=[];
 if(art==='haufen'){const w=[];const k=Math.ceil(Math.sqrt(n))+2;for(let i=-k;i<=k;i++)for(let j=-k;j<=k;j++)w.push([(i+(j&1)*.5)*a,0,j*a*.87]);w.sort((p,q)=>p[0]**2+p[2]**2-q[0]**2-q[2]**2);return w.slice(0,n)}
 if(art==='raster'){const s=Math.ceil(Math.sqrt(n));for(let i=0;i<n;i++)o.push([(i%s-(s-1)/2)*a*1.04,0,((i/s|0)-(s-1)/2)*a*1.04]);return o}
 if(art==='ring'){const r=Math.max(a,n*a/(PI*2));for(let i=0;i<n;i++){const b=i/n*PI*2;o.push([Math.cos(b)*r,0,Math.sin(b)*r,-b+PI/2])}return o}
 if(art==='reihe'){const z=n>7?2:1;for(let i=0;i<n;i++)o.push([((i/z|0)-(n/z-1)/2)*a*1.06,0,(i%z-(z-1)/2)*a*1.1]);return o}
 if(art==='herz'){const s=n*a/92;return herz(n,s).map(p=>[p[0],0,p[1]])}
 if(art==='spirale'){let b=1.2;for(let i=0;i<n;i++){const r=a*.36*b;o.push([Math.cos(b)*r,0,Math.sin(b)*r]);b+=a*1.08/Math.max(a*.7,r)}return o}
 if(art==='pyramide'){let s=2;while(s*(s+1)*(2*s+1)/6<n)s++;let y=0;for(let k=s;k>0&&o.length<n;k--,y++)for(let i=0;i<k*k&&o.length<n;i++)o.push([(i%k-(k-1)/2)*a,y,((i/k|0)-(k-1)/2)*a]);return o}
 if(art==='turm'){const s=n>=16?2:1,q=s*s;for(let i=0;i<n;i++)o.push([((i%q)%s-(s-1)/2)*a,i/q|0,(((i%q)/s|0)-(s-1)/2)*a]);return o}
 if(art==='mauer'){const w=Math.max(3,Math.ceil(n/4));for(let i=0;i<n;i++){const y=i/w|0;o.push([(i%w-(w-1)/2+(y&1?.5:0))*a,y,0])}return o}
 if(art==='kreisturm'){const w=Math.max(6,Math.ceil(n/4)),r=w*a/(PI*2)*1.03;for(let i=0;i<n;i++){const y=i/w|0,b=(i%w+(y&1?.5:0))/w*PI*2;o.push([Math.cos(b)*r,y,Math.sin(b)*r,-b+PI/2])}return o}
 return muster('haufen',n,m,R)}

// ---------- Level ----------
// Arten: liste = bestimmte Dinge sammeln, boss = groß werden und das Riesending holen, putz = fast alles, wett = mehr als Krümel
const artVon=n=>{const i=(n-1)%JE+1;return i===12?'boss':i===4&&n>4||i===10?'putz':i===7?'wett':'liste'};
const FREI=1e7,istFrei=n=>n>=FREI;
const ZEITEN='101323282437002829293217332329224035002744294829161825122225002834252828262630273228003431273622213727323228003630333628332826292628003635243718281922313852004026453231283035393736003533393929383037373336003738485027393126313334003031364120452922402833004036383119363027302535002629423920313034283731002630434128363447342821002928303019284233243127003732292924313356454045004248404034293125303527003642343629252933282930003039423739374029293530003535323722343443283536002933284327383127323626003123424027222624282326003535243445333440293641003638373129282629302928003637284226312622363032003732343628353136353438003236405223302438303938002834273636283637373332003638284026402521313122003324273627443140313645004236533742312824232727003035293125292329374337003825293622';
function level(n,frei){const R=wuerfel(n*7919+13);R();R();
 const ist=istFrei(n),w0=ist?(frei&&frei.welt!=null&&frei.welt>=0?frei.welt:R()*WELTEN.length|0):Math.floor((n-1)/JE)%WELTEN.length,runde=ist?1:Math.floor((n-1)/MAIN),W=WELTEN[w0];
 const art=ist?(frei&&frei.art||'liste'):artVon(n),i=ist?6+(R()*6|0):(n-1)%JE+1,welle=ist?1:n;
 // Ab der zweiten Runde mischt sich eine andere Welt dazu, mitsamt ihrer Eigenheit
 let W2=null;if(runde>0&&(ist?R()<.35:true)){W2=WELTEN[(w0+1+(R()*(WELTEN.length-1)|0))%WELTEN.length]}
 const pool=W.dinge.slice();if(W2)for(const d of mische(W2.dinge,R).slice(0,5))if(!pool.includes(d))pool.push(d);
 // Größe des Levels: die ersten sind klein und schnell vorbei
 const g=ist?({klein:.3,mittel:.62,gross:1})[frei&&frei.gr]||.62:n<=3?[.12,.24,.36][n-1]:klemm(.34+Math.min(n,60)*.007+(i/JE)*.24,0,1)+klemm((n-24)/96,0,1)*.6;
 let hk=n===1?3:n<=3?4:n<=6?5:6;if(art==='putz')hk=Math.min(hk,5);
 const ax=(n===1?5.6:n===2?6.6:8.2)+g*6.6-(art==='putz'?1.6:0),az=ax*1.4;
 const nachK=k=>pool.filter(d=>D[d].k===k);
 const L={n,w:w0,welt:W,art,ax,az,dinge:[],ziele:[],eis:W.eis||(W2&&W2.eis&&R()<.4?1:0),schwer:W.schwer||1,neu:i===1&&!ist&&runde===0?W.neu:null,name:W.name,saat:n};
 const belegt=[],frei0=(x,z,r)=>belegt.every(b=>Math.hypot(b[0]-x,b[1]-z)>b[2]+r);
 const sx=0,sz=az*.62;belegt.push([sx,sz,1.7]);if(art==='wett')belegt.push([0,-az*.62,1.7]);
 // Straßen in der Stadt: ein Rundweg, auf dem die Autos fahren
 if(W.strasse){L.strasse={x:ax*.5,z:az*.52,b:1.25}}
 const aufStr=(x,z,r)=>{const s=L.strasse;if(!s)return false;const q=s.b+r*.8;return(Math.abs(Math.abs(x)-s.x)<q&&Math.abs(z)<s.z+q)||(Math.abs(Math.abs(z)-s.z)<q&&Math.abs(x)<s.x+q)};
 // Hohes steht nie zwischen Kamera und Startplatz, sonst sieht man Happs am Anfang nicht
 const verdeckt=(x,z,m,r)=>m.hy>.6&&z>sz-.5&&z-sz<2+m.hy*3+r&&Math.abs(x-sx)<r+1.6;
 const lege=(id,x,y,z,ry)=>L.dinge.push({id,x,y,z,ry});
 function gruppe(id,cnt,art2,wo){const m=HM.bau(id),P=muster(art2,cnt,m,R);let r=0;for(const p of P)r=Math.max(r,Math.hypot(p[0],p[2]));r+=m.r+.12;
  const dreh=['raster','reihe','mauer','turm','pyramide'].includes(art2)?(R()<.5?0:PI/2):R()*6.28,blick=m.form==='box'&&!D[id].stapel?(R()-.5)*.9:0;
  for(let v=0;v<70;v++){const rx=Math.max(.2,ax-r-.15),rz=Math.max(.2,az-r-.15);let x=(R()*2-1)*rx,z=(R()*2-1)*rz;if(wo){const q=1-v/70;x=wo[0]*q+x*(1-q);z=wo[1]*q+z*(1-q);if(Math.abs(x)>rx||Math.abs(z)>rz)continue}
   if(!frei0(x,z,r)||aufStr(x,z,r)||verdeckt(x,z,m,r))continue;belegt.push([x,z,r]);const c=Math.cos(dreh),s=Math.sin(dreh);
   for(const p of P)lege(id,x+p[0]*c-p[2]*s,m.hy+p[1]*m.hy*2.002,z+p[0]*s+p[2]*c,(p[3]!=null?p[3]:blick)-dreh);return P.length}return cnt>4?gruppe(id,cnt>>1,'haufen'):0}
 // Riesending in der Mitte
 if(art==='boss'){const m=HM.bau(W.boss);belegt.push([0,-az*.2,m.r+.5]);lege(W.boss,0,m.hy,-az*.2,0);L.boss=W.boss}
 // Die ersten beiden Level beginnen mit Häppchen direkt vor der Nase
 if(n<=2)[['beere','keks'],['ei','beere','zucker']][n-1].forEach((id,j)=>{gruppe(id,n===1?14:10,'haufen',[(j-(n===1?.5:1))*3.4,sz-3.4-(j&1)*.6])});
 // Große Dinge zuerst, dann füllen die kleinen den Platz
 const MU=['haufen','haufen','raster','ring','reihe','herz','spirale'],ST=['pyramide','mauer','kreisturm','turm'];
 const kl=n<=2?.5:1,soll=[0,(120+g*70)*kl,(60+g*50)*kl,(26+g*36)*kl,(11+g*20)*kl,hk>4?5+g*11:0,hk>5?3+g*6:0];
 if(L.schwer<1||W.turm)soll[1]*=1.1;
 for(let k=6;k>0;k--){let da=0;const arten=mische(nachK(k),R),v=Math.max(1,Math.min(arten.length,k<4?3:2));if(!arten.length)continue;
  for(let t=0;t<44&&da<soll[k];t++){const id=arten[t%v],d=D[id],m=HM.bau(id),rest=soll[k]-da;let cnt=k>=6?1:k===5?1+(R()*2|0):k===4?1+(R()*4|0):k===3?3+(R()*5|0):k===2?6+(R()*8|0):9+(R()*15|0),mu=k>4?(cnt>1?'reihe':'haufen'):MU[R()*MU.length|0];
   if(d.fahr&&L.strasse){L.dinge.push({id,fahr:1,x:0,y:m.hy,z:0,ry:0});da++;if(t>4)break;continue}
   if(d.lauf){cnt=Math.min(cnt,4);mu='haufen'}
   else if(d.stapel&&R()<(W.turm?.8:.5)){mu=ST[R()*ST.length|0];if(mu==='turm')cnt=m.hy>.2?5+(R()*3|0):12;else cnt=Math.max(cnt,mu==='pyramide'?14:12);if(k>2)cnt=Math.min(cnt,14)}
   else if(cnt<6&&mu!=='reihe')mu=cnt<4?'reihe':'haufen';if(mu==='herz')cnt=Math.max(cnt,12);
   da+=gruppe(id,cnt,mu)}}
 // Autos gleichmäßig auf den Rundweg
 if(L.strasse){const A=L.dinge.filter(d=>d.fahr),u=4*(L.strasse.x+L.strasse.z);A.forEach((d,j)=>{d.s=u*j/A.length;const p=weg(L.strasse,d.s);d.x=p[0];d.z=p[1];d.ry=p[2]})}
 // Besondere Funde
 const gabe=(id,c)=>{for(let j=0;j<c;j++)gruppe(id,1,'haufen')};
 if(n>=3)gabe('uhr',art==='wett'||frei&&frei.zeit===0?0:1);if(n>=5&&R()<.75||n===5)gabe('magnet',1);if(n>=8&&R()<.6||n===8)gabe('trank',1);if(n>=2)gruppe('muenze',n===2?6:4+(R()*5|0),R()<.5?'reihe':'turm');
 if(W.igel||(W2&&W2.igel))gabe('seeigel',3+Math.round(g*4));
 // Aufgabe
 const zahl={};for(const d of L.dinge)zahl[d.id]=(zahl[d.id]||0)+1;L.zahl=zahl;L.zahlIgel=zahl.seeigel||0; const gut=Object.keys(zahl).filter(d=>!D[d].gabe&&d!==W.boss);
 if(art==='liste'){const nk=n<=2?2:n<7?3:n<20||ist?3+(R()<.45):4;const jeK={};for(const d of gut)(jeK[D[d].k]=jeK[D[d].k]||[]).push(d);
  const ks=Object.keys(jeK).map(Number).sort((a,b)=>a-b),top=ks[ks.length-1],wahl=[];
  // je ein Ziel aus den größeren Klassen und mindestens eins aus den kleinen: man muss erst wachsen
  for(const k of(n===1?[1,2]:n===2?[2,3]:[...mische(ks.filter(k=>k<=3&&k>1),R).slice(0,nk-1),...(top>3?[Math.max(4,top-(R()*2|0))]:[]),...mische(ks,R)])){if(wahl.length>=nk)break;const c=(jeK[k]||[]).filter(d=>!wahl.includes(d)&&!(D[d].fahr&&n<65));if(c.length)wahl.push(c[R()*c.length|0])}
  wahl.sort((a,b)=>D[a].k-D[b].k);for(const d of wahl){const a=zahl[d],q=n<=2?.75:D[d].k>=5?.75:.86;L.ziele.push({id:d,n:Math.max(1,Math.min(D[d].k===1?40:D[d].k===2?28:16,Math.round(a*q)))})}}
 if(art==='boss')L.ziele.push({id:W.boss,n:1});
 // Wie viel man fressen muss, bis Happs wächst: ein fester Anteil dessen, was gerade hineinpasst
 const mk=[0,0,0,0,0,0,0,0];for(const d of L.dinge)if(!D[d.id].gabe)mk[D[d.id].k]+=MASSE[D[d.id].k];
 L.stufen=[];let sum=0,alt=0;for(let s=0;s<6;s++){sum=0;for(let k=1;k<=PASST[s];k++)sum+=mk[k];const an=[.3,.4,.47,.52,.56,.6][s];alt=Math.max(alt+4,Math.round(sum*an*(n<4?.55:1)));
  // Happs wird höchstens so groß, dass das Feld neben ihm noch wirkt; nur für das Riesending wächst er immer ganz aus
  if(art!=='boss'&&RAD[s+1]>ax*.37)break;L.stufen.push(alt)}
 L.summe=mk.reduce((a,b)=>a+b,0);L.stueck=L.dinge.filter(d=>!D[d.id].gabe).length;
 if(art==='putz')L.quote=n<30?.88:.92;
 L.zeit=n===1?60:n===2?70:art==='wett'?60+Math.round(g*20):art==='putz'?55+Math.round(g*50):art==='boss'?62+Math.round(g*48):50+Math.round(g*46);
 // Die Uhr richtet sich nach dem Level: ZEITEN hält, wie lange ein langsamer Rechenspieler braucht (par.js).
 // Der Zuschlag schrumpft über die ersten Welten; nach jedem Riesending ist kurz Luft, davor wird es eng.
 if(!ist&&art!=='wett'&&n>2){const p=+ZEITEN.substr(n*2-2,2)||({putz:37,boss:32})[art]||40,f=(1.9-.6*klemm((n-3)/60,0,1))*(i===1?1.12:i===6||i>=10?.9:1);L.zeit=Math.max(28,Math.round(Math.max(p,24)*f)+(n<12?6:0)+(L.zahlIgel?12:0))}
 if(ist&&frei&&frei.zeit===0&&art!=='wett')L.zeit=0;
 L.sx=sx;L.sz=sz;return L}
// Die Uhr lernt mit: Wer viel Zeit übrig hat, bekommt nach und nach weniger, wer verliert, bekommt mehr. k = Faktor, rest = übriger Anteil der Zeit
const koennen=(k,sieg,rest)=>klemm((k||1)*(sieg?1-.32*(rest-.28):1.15),.5,1.6);
// Punkt auf dem Rundweg (Rechteck) nach s Metern: x, z, Blickrichtung
function weg(S,s){const a=S.x*2,b=S.z*2,u=2*(a+b);s=((s%u)+u)%u;if(s<a)return[-S.x+s,-S.z,PI/2];s-=a;if(s<b)return[S.x,-S.z+s,0];s-=b;if(s<a)return[S.x-s,S.z,-PI/2];s-=a;return[-S.x,S.z-s,PI]}

// ---------- Werkstatt: dauerhaft stärker ----------
const UP={groesse:{name:'Größer',max:25},zeit:{name:'Mehr Zeit',max:25},sog:{name:'Mehr Sog',max:25}};
const preis=(id,s)=>Math.round((id==='groesse'?60:45)*Math.pow(1.2,s)/5)*5;
const wert={groesse:s=>1+s*.022,zeit:s=>s*.8,sog:s=>.3+s*.085,talerJe:n=>1+Math.min(3,n*.025)};

// ---------- Physik ----------
const N_RING=16,BODEN=1,RINGB=[2,4],DING=8,WAND=16,TIEF=9;
const grp=(m,f)=>(m<<16|f)>>>0;
class Spiel{
 constructor(L,o){o=o||{};if(o.k&&L.zeit&&L.art!=='wett'&&!istFrei(L.n)&&L.n>3)L.zeit=Math.max(22,Math.round(L.zeit*o.k));const RA=root.RAPIER;this.L=L;this.up=Object.assign({groesse:0,zeit:0,sog:0},o.up);this.t=0;this.rest=L.zeit?L.zeit+(L.art==='wett'?0:wert.zeit(this.up.zeit)):0;this.zeit0=this.rest;this.ev=[];this.R=wuerfel(L.n+77);this.ende=null;
  this.G=34*L.schwer;const w=this.w=new RA.World({x:0,y:-this.G,z:0});w.timestep=1/60;w.numSolverIterations=3;
  const B=(hx,hy,hz,x,y,z,m,f)=>w.createCollider(RA.ColliderDesc.cuboid(hx,hy,hz).setTranslation(x,y,z).setFriction(.7).setCollisionGroups(grp(m,f)));
  B(80,1,80,0,-1,0,BODEN,DING);for(const[x,z,hx,hz]of[[L.ax+1,0,1,60],[-L.ax-1,0,1,60],[0,L.az+1,60,1],[0,-L.az-1,60,1]])B(hx,9,hz,x,8,z,WAND,DING);
  // Löcher: 0 = Happs, 1 = Krümel (nur beim Wettfressen)
  const s=wert.groesse(this.up.groesse);this.H=[this.loch(L.sx,L.sz,s,0)];if(L.art==='wett')this.H.push(this.loch(0,-L.az*.62,L.n<12?.93:1+Math.min(.5,L.n*.004),1));
  this.D=[];this.nach=new Map();
  L.dinge.forEach((d,i)=>this.setze(d,i));this.da=L.stueck;this.weg=0;
  this.ziel=L.ziele.map(z=>({id:z.id,n:z.n,rest:z.n}));this.punkte=[0,0];this.taler=0;this.kombo=0;this.komboT=0;this.maxKombo=0;this.sogT=0;this.rieseT=0;
  w.step();for(const d of this.D)d.b.sleep();this.lies(true)}
 loch(x,z,s,i){const RA=root.RAPIER,h={i,x,z,vx:0,vz:0,g:0,xp:0,s,R:RAD[0]*s,Rz:RAD[0]*s,ring:[],tx:null,denk:0};
  for(let k=0;k<N_RING;k++){const a=k/N_RING*PI*2,q={w:Math.sin(-a/2),x:0,y:Math.sin(-a/2),z:0};q.w=Math.cos(a/2);
   h.ring.push({c:Math.cos(a),s:Math.sin(a),k:this.w.createCollider(RA.ColliderDesc.cuboid(TIEF/2,1,TIEF).setRotation(q).setFriction(.45).setCollisionGroups(grp(RINGB[i],DING)))})}
  this.ringe(h);return h}
 ringe(h){for(const r of h.ring)r.k.setTranslation({x:h.x+r.c*(h.R+TIEF/2),y:-1,z:h.z+r.s*(h.R+TIEF/2)})}
 setze(d,i){const RA=root.RAPIER,m=HM.bau(d.id),k=D[d.id].k,a=(d.ry||0)/2;
  const b=this.w.createRigidBody(RA.RigidBodyDesc.dynamic().setTranslation(d.x,d.y+.002,d.z).setRotation({x:0,y:Math.sin(a),z:0,w:Math.cos(a)}).setLinearDamping(.25).setAngularDamping(.9));
  const f=m.form==='box'?RA.ColliderDesc.cuboid(m.hx,m.hy,m.hz):m.form==='kugel'&&Math.abs(m.hy/m.hx-1)<.35?RA.ColliderDesc.ball(m.hy):RA.ColliderDesc.roundCylinder(Math.max(.01,m.hy-.03),m.hx-.03,.03);
  const c=this.w.createCollider(f.setDensity(k>4?.5:1).setFriction(m.form==='kugel'?.9:.6).setRestitution(.12).setCollisionGroups(grp(DING,BODEN|WAND|DING)),b);
  const o={i,id:d.id,k,m,b,c,x:d.x,y:d.y,z:d.z,q:[0,Math.sin(a),0,Math.cos(a)],zone:-1,weg:0,lauf:D[d.id].lauf||0,fahr:d.fahr?D[d.id].fahr:0,s:d.s||0,zt:0,wx:0,wz:0,neu:1,boden:d.y,gabe:D[d.id].gabe||null};
  if(m.form==='kugel')b.setAngularDamping(1.6);this.D.push(o);this.nach.set(b.handle,o)}
 // Lage der bewegten Körper übernehmen
 lies(alle){const f=b=>{const o=this.nach.get(b.handle);if(!o)return;const p=b.translation(),q=b.rotation();o.x=p.x;o.y=p.y;o.z=p.z;o.q[0]=q.x;o.q[1]=q.y;o.q[2]=q.z;o.q[3]=q.w;o.neu=1};
  if(alle)this.w.forEachRigidBody(f);else this.w.forEachActiveRigidBody(f)}
 passt(h,o){return h.R>o.m.r*1.06}
 // ex, ez = Richtung des Fingers (Länge 0 bis 1)
 schritt(ex,ez,dt){if(this.ende)return;dt=dt||1/60;this.w.timestep=dt;const L=this.L;this.t+=dt;
  if(this.rest>0&&L.zeit){this.rest-=dt;if(this.rest<=0){this.rest=0;return this.schluss()}}
  if(this.sogT>0)this.sogT-=dt;if(this.rieseT>0){this.rieseT-=dt;if(this.rieseT<=0)this.mass(this.H[0])}
  if(this.kombo&&(this.komboT-=dt)<=0)this.kombo=0;
  for(const h of this.H){let x=ex,z=ez;if(h.i){[x,z]=this.kruemel(h,dt)}
   const v=(3.7+h.R*1.05)*(h.i?(this.punkte[1]>this.punkte[0]+8?.24:.46+Math.min(.24,(L.n<1e6?L.n:40)*.002)):1),tr=L.eis?1-Math.exp(-dt*2.6):1-Math.exp(-dt*14);h.vx+=(x*v-h.vx)*tr;h.vz+=(z*v-h.vz)*tr;
   h.x+=h.vx*dt;h.z+=h.vz*dt;const gx=Math.max(0,L.ax-h.R*.55),gz=Math.max(0,L.az-h.R*.55);if(Math.abs(h.x)>gx){h.x=klemm(h.x,-gx,gx);h.vx*=-.2}if(Math.abs(h.z)>gz){h.z=klemm(h.z,-gz,gz);h.vz*=-.2}
   h.R+=(h.Rz-h.R)*(1-Math.exp(-dt*7));this.ringe(h)}
  if(this.H[1])this.rempeln();
  const zug=[this.sogT>0?5.5:wert.sog(this.up.sog),.3];
  for(const o of this.D){if(o.weg)continue;if(o.ess!=null){this.faellt(o,dt);continue}
   // nächstes Loch
   let h=this.H[0],d=Math.hypot(o.x-h.x,o.z-h.z);if(this.H[1]){const e=Math.hypot(o.x-this.H[1].x,o.z-this.H[1].z);if(e-this.H[1].R<d-h.R){h=this.H[1];d=e}}
   const r=o.m.r,zone=d-r<h.R+.55?h.i:-1;
   if(zone!==o.zone){o.zone=zone;o.c.setCollisionGroups(grp(DING,WAND|DING|(zone<0?BODEN:RINGB[zone])));o.b.wakeUp()}
   const passt=h.R>r*1.06;
   // Klemmen sich mehrere Dinge rund um das Loch gegenseitig fest, geben sie einander nach einer halben Sekunde frei
   if(passt&&zone>=0&&d>=h.R*.92&&d<h.R+r*.7&&o.y<o.m.hy+.22&&!o.fahr&&o.gabe!=='aua'){o.eng=(o.eng||0)+dt;if(o.eng>.5&&o.eng-dt<=.5)o.c.setCollisionGroups(grp(DING,WAND|RINGB[zone]))}else if(o.eng){if(o.eng>.5&&zone>=0&&d>=h.R)o.c.setCollisionGroups(grp(DING,WAND|DING|RINGB[zone]));o.eng=0}
   if(zone>=0&&d<h.R+.08){if(o.b.isSleeping())o.b.wakeUp();
    if(passt&&d<h.R){const k=d>.05?1/d:0,a=3*d/h.R*dt;
     // Verkeilt sich etwas über dem Loch, rutscht es nach einem Augenblick trotzdem hinein
     if(d<h.R*.92&&o.y<o.m.hy+.22){o.hakt=(o.hakt||0)+dt;if(o.hakt>.2+r*.12)o.c.setCollisionGroups(grp(DING,0))}else o.hakt=0;
     const lv=o.b.linvel();o.b.setLinvel({x:lv.x-(o.x-h.x)*k*a,y:lv.y-this.G*.7*dt,z:lv.z-(o.z-h.z)*k*a},true)}
    // sobald ein Ding deutlich eingesunken ist, gehört es Happs
    if(d<h.R*1.02&&o.y<Math.min(o.m.hy*.62,o.m.hy-.16)-(passt?0:.25)&&(o.y+Math.min(o.m.hy,o.m.r)*.5<o.m.hy)){this.schluck(o,h);continue}}
   else if(passt&&d-r*.5<h.R+zug[h.i]&&o.y<o.m.hy*1.6+.2&&!(o.gabe==='aua')){const k=1/d,a=(this.sogT>0&&!h.i?26:11)*dt;const lv=o.b.linvel(),q=o.m.form==='kugel'?1:1.5;if(Math.hypot(lv.x,lv.z)<5)o.b.setLinvel({x:lv.x-(o.x-h.x)*k*a*q,y:lv.y+(lv.y<.1?.22:0),z:lv.z-(o.z-h.z)*k*a*q},true)}
   if(o.y<-14){this.schluck(o,h);o.weg=1;this.w.removeRigidBody(o.b);continue}
   if(o.fahr&&zone<0)this.fahre(o,dt);else if(o.lauf&&(zone<0||d>h.R+.2))this.laufe(o,h,d,dt)}
  this.w.step();this.lies();
  if(!this.ende)this.pruef()}
 fahre(o,dt){if(o.raus)return;const S=this.L.strasse;o.s+=o.fahr*dt;const p=weg(S,o.s+.6),dx=p[0]-o.x,dz=p[1]-o.z,d=Math.hypot(dx,dz);if(d>2.4||o.y>o.boden+.8){o.raus=1;return}
  const lv=o.b.linvel(),v=o.fahr/Math.max(.3,d);o.b.setLinvel({x:lv.x+(dx*v-lv.x)*.25,y:lv.y,z:lv.z+(dz*v-lv.z)*.25},true);this.schau(o,Math.atan2(dx,dz),.16)}
 schau(o,w,k){const q=o.q,a=2*Math.atan2(q[1],q[3]);let e=w-a;e=((e+PI)%(2*PI)+2*PI)%(2*PI)-PI;const up=1-2*(q[0]*q[0]+q[2]*q[2]);if(up<.7){const av=o.b.angvel();o.b.setAngvel({x:av.x*.9-q[0]*q[3]*5,y:av.y,z:av.z*.9-q[2]*q[3]*5},true);return false}
  o.b.setAngvel({x:-q[0]*8,y:klemm(e*k*60,-7,7),z:-q[2]*8},true);return true}
 laufe(o,h,d,dt){const nah=h.i===0&&d<h.R+3.2;if(o.y>o.boden+.5)return;o.zt-=dt;
  if(nah){const k=1/Math.max(.1,d);o.wx=(o.x-h.x)*k;o.wz=(o.z-h.z)*k;const L=this.L;if(Math.abs(o.x)>L.ax-1.2)o.wx=-Math.sign(o.x)*.3,o.wz=Math.sign(o.wz)||1;if(Math.abs(o.z)>L.az-1.2)o.wz=-Math.sign(o.z)*.3,o.wx=Math.sign(o.wx)||1;o.zt=.5}
  else if(o.zt<=0){o.zt=1+this.R()*2.4;if(this.R()<.5){o.wx=o.wz=0}else{const a=this.R()*6.28;o.wx=Math.cos(a)*.4;o.wz=Math.sin(a)*.4;if(Math.abs(o.x)>this.L.ax-1.5)o.wx=-Math.sign(o.x)*.4;if(Math.abs(o.z)>this.L.az-1.5)o.wz=-Math.sign(o.z)*.4}}
  if(!o.wx&&!o.wz)return;if(this.schau(o,Math.atan2(o.wx,o.wz),.12)){const lv=o.b.linvel(),v=Math.min(o.lauf,(3.7+h.R*1.05)*.55)*(nah?1:.6),hop=lv.y<.05&&o.y<o.boden+.03?1.5*Math.sqrt(this.L.schwer):0;o.b.setLinvel({x:lv.x+(o.wx*v-lv.x)*.2,y:lv.y+hop,z:lv.z+(o.wz*v-lv.z)*.2},true)}}
 // verschluckt: fällt frei in Happs hinein und wandert mit ihm mit
 faellt(o,dt){const h=this.H[o.ess],lv=o.b.linvel();const e=1-Math.exp(-dt*6);o.b.setLinvel({x:h.vx+(h.x-o.x)*4.5,y:Math.min(lv.y,-4)-this.G*.3*dt,z:h.vz+(h.z-o.z)*4.5},true);
  if(o.y<-3.2-o.m.hy*1.5){o.weg=1;this.w.removeRigidBody(o.b);this.nach.delete(o.b.handle);o.neu=1}}
 mass(h){let s=RAD[Math.min(h.g,RAD.length-1)]*h.s;if(!h.i&&this.rieseT>0)s*=1.45;h.Rz=s}
 schluck(o,h){o.ess=h.i;o.c.setCollisionGroups(grp(DING,0));o.neu=1;const L=this.L,p=MASSE[o.k];
  if(o.gabe){if(h.i)return;if(o.gabe==='zeit'&&L.zeit)this.rest+=10;if(o.gabe==='magnet')this.sogT=8;if(o.gabe==='riese'){this.rieseT=8;this.mass(h)}if(o.gabe==='gold')this.taler+=Math.round(8*wert.talerJe(L.n));if(o.gabe==='aua'){this.kombo=0;if(L.zeit)this.rest=Math.max(.5,this.rest-5)}this.ev.push({t:'gabe',o,was:o.gabe});return}
  this.weg++;this.punkte[h.i]+=p;
  if(!h.i){this.kombo++;this.komboT=1.3;this.maxKombo=Math.max(this.maxKombo,this.kombo);this.taler+=[0,.35,.6,1.1,2.2,4.5,9,40][o.k]*wert.talerJe(L.n)}
  let ziel=-1;if(!h.i)for(let i=0;i<this.ziel.length;i++)if(this.ziel[i].id===o.id&&this.ziel[i].rest>0){this.ziel[i].rest--;ziel=i}
  this.ev.push({t:'happs',o,h:h.i,ziel,kombo:this.kombo});
  h.xp+=p*(h.i?.7:1+Math.min(.5,this.kombo*.01));while(h.g<L.stufen.length&&h.xp>=L.stufen[h.g]){h.g++;this.mass(h);this.ev.push({t:'wachs',h:h.i,g:h.g})}}
 // Fortschritt bis zur nächsten Größe (0 bis 1)
 anteil(h){const S=this.L.stufen;if(h.g>=S.length)return 1;const a=h.g?S[h.g-1]:0;return klemm((h.xp-a)/(S[h.g]-a),0,1)}
 pruef(){const L=this.L;
  // Beim Wettfressen ist Schluss, sobald nichts mehr da ist
  if(L.art==='wett'){if(!this.D.some(o=>!o.weg&&o.ess==null&&!o.gabe))this.schluss();return}
  if(L.art==='putz'?this.weg>=Math.ceil(L.stueck*L.quote):this.ziel.every(z=>z.rest<=0))this.fertig('sieg')}
 schluss(){if(this.L.art==='wett')this.fertig(this.punkte[0]>=this.punkte[1]?'sieg':'aus');else this.fertig('aus')}
 fertig(w){this.ende=w;this.ev.push({t:w})}
 weiter(s){this.ende=null;this.rest=s}
 sterne(){const L=this.L;if(L.art==='wett'){const q=this.punkte[0]/Math.max(1,this.punkte[1]);return q>1.6?3:q>1.25?2:1}if(!L.zeit)return 3;const q=this.rest/this.zeit0;return q>=.3?3:q>=.12?2:1}
 // Krümel sucht sich das lohnendste Häufchen, das hineinpasst
 kruemel(h,dt){h.denk-=dt;if(!h.tx||h.denk<=0||h.tx.ess!=null){h.denk=1.3+this.R();h.tx=this.suche(h,o=>MASSE[o.k]*(o.zone===0?.3:1))}
  if(!h.tx)return[0,0];const x=h.tx.x-h.x,z=h.tx.z-h.z,d=Math.hypot(x,z);return d<.1?[0,0]:[x/d,z/d]}
 suche(h,wertF){let best=null,bw=0;for(const o of this.D){if(o.weg||o.ess!=null||o.gabe||!this.passt(h,o))continue;const d=Math.hypot(o.x-h.x,o.z-h.z),w=wertF(o)/(d+1.2);if(w>bw){bw=w;best=o}}return best}
 // Treffen sich beide, schubst der Größere den Kleineren weg
 rempeln(){const[a,b]=this.H,dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)||.01,m=a.R+b.R+.35;if(d>=m)return;const k=(m-d)/d,q=a.R>=b.R?.85:.2;b.x+=dx*k*q;b.z+=dz*k*q;a.x-=dx*k*(1-q);a.z-=dz*k*(1-q);if(!this.remp||this.t-this.remp>.8)this.ev.push({t:'rempel'});this.remp=this.t;this.ringe(a);this.ringe(b)}
 ab(){if(this.w){this.w.free();this.w=null}}
}
root.HappsKern={koennen,WELTEN,JE,MAIN,RAD,HALB,MASSE,level,Spiel,UP,preis,wert,artVon,FREI,istFrei,weg,wuerfel};
if(typeof module!=='undefined'&&module.exports)module.exports=root.HappsKern;
})(typeof window!=='undefined'?window:globalThis);
