// Pfotenpark: Früchte zu Dreierreihen tauschen, mit den Herzen einen Tierpark aufbauen.
// Regeln und Level stehen in park-kern.js, hier sind Bild, Ton, Park und Fenster.
(()=>{
'use strict';
const FXP=ParkFX,$=id=>document.getElementById(id),A='../art/pfoten/',K=ParkKern,ruhig=matchMedia('(prefers-reduced-motion: reduce)').matches;
const KEY='spielkiste.park.'+(localStorage.getItem('spielkiste.profile')||'').replace(/"/g,'');
let save={level:1,max:1,stars:{},daily:{},herz:0,bau:{},t:{},team:[],f:{}};
try{const s=JSON.parse(localStorage.getItem(KEY));if(s)save={...save,...s}}catch(e){}
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}if(parent!==window)parent.postMessage({t:'spielkiste:save',game:'park',save,score:save.max-1},'*')};

// ---------- Gebiete, Bauschritte, Tiere ----------
// Bauschritt: [Name, x, y (Anteil am Bild), Herzen, einziehendes Tier]
const GEB=[
 {name:'Waldtor',den:'das Waldtor',b:[['Eingangstor',.50,.85,1],['Fuchsgehege',.80,.47,2,'fuchs'],['Blumenbeet',.27,.67,2],['Brücke',.51,.20,3],['Rehlichtung',.17,.32,3,'reh'],['Pavillon',.81,.22,4]]},
 {name:'Seerosenteich',den:'den Seerosenteich',b:[['Springbrunnen',.24,.74,3],['Otterteich',.75,.57,3,'otter'],['Marktstand',.81,.82,3],['Flamingo-Lagune',.23,.42,4,'flamingo'],['Bootshaus',.83,.29,4],['Aussichtsturm',.42,.20,5]]},
 {name:'Bambusgarten',den:'den Bambusgarten',b:[['Bambustor',.57,.82,4],['Kletterbaum',.22,.35,4,'rotpanda'],['Steingarten',.17,.74,4],['Pandagehege',.80,.54,5,'panda'],['Teehaus',.83,.28,5],['Koi-Teich',.49,.17,6]]},
 {name:'Savanne',den:'die Savanne',b:[['Safari-Hütte',.78,.79,5],['Elefantenanlage',.75,.57,5,'elefant'],['Geländewagen',.27,.73,5],['Löwenfelsen',.20,.37,6,'loewe'],['Holzdeck',.83,.33,6],['Affenbrotbaum',.50,.17,7]]},
 {name:'Winterland',den:'das Winterland',b:[['Kakaostand',.79,.80,6],['Pinguinanlage',.80,.52,6,'pinguin'],['Eislaufbahn',.26,.70,6],['Eisbärgehege',.20,.38,7,'eisbaer'],['Blockhütte',.83,.24,7],['Tannenbaum',.50,.17,8]]},
 {name:'Dschungel',den:'den Dschungel',b:[['Saftbar',.80,.81,7],['Affenwald',.25,.36,7,'affe'],['Glashaus',.22,.70,7],['Tigergehege',.80,.51,8,'tiger'],['Tempel',.83,.25,8],['Wasserfall',.42,.17,9]]}];
// f = Frucht, die das Tier sammelt · art = Kraft ab Stufe 1 / ab Stufe 5 · x,y = Standplatz (Füße), g = Breite im Bild
const TIER={
 fuchs:{n:'Fuchs',der:'Der Fuchs',f:1,art:['reihe','reihen'],t:['räumt eine ganze Reihe','räumt drei Reihen auf einmal'],x:.70,y:.60,g:.2},
 reh:{n:'Reh',der:'Das Reh',f:3,art:['hummeln','schwarm'],t:['ruft vier Hummeln','ruft sieben Hummeln'],x:.33,y:.46,g:.2},
 otter:{n:'Otter',der:'Der Otter',f:4,art:['kreis','grosskreis'],t:['macht einen großen Platsch','macht einen riesigen Platsch'],x:.62,y:.655,g:.17},
 flamingo:{n:'Flamingo',der:'Der Flamingo',f:0,art:['spalte','spalten'],t:['räumt eine ganze Spalte','räumt drei Spalten auf einmal'],x:.27,y:.46,g:.15},
 rotpanda:{n:'Roter Panda',der:'Der Rote Panda',f:2,art:['raketen','raketen6'],t:['legt vier Raketen aufs Feld','legt sechs Raketen aufs Feld'],x:.28,y:.50,g:.19},
 panda:{n:'Panda',der:'Der Panda',f:3,art:['schwarm','schwarm'],t:['ruft sieben Hummeln','ruft sieben Hummeln'],x:.69,y:.66,g:.21},
 elefant:{n:'Elefant',der:'Der Elefant',f:5,art:['reihen','reihen'],t:['räumt drei Reihen auf einmal','räumt drei Reihen auf einmal'],x:.64,y:.68,g:.29},
 loewe:{n:'Löwe',der:'Der Löwe',f:2,art:['farbe','farbe'],t:['holt alle Früchte einer Sorte','holt alle Früchte einer Sorte'],x:.33,y:.51,g:.22},
 pinguin:{n:'Pinguin',der:'Der Pinguin',f:4,art:['spalten','spalten'],t:['räumt drei Spalten auf einmal','räumt drei Spalten auf einmal'],x:.63,y:.61,g:.15},
 eisbaer:{n:'Eisbär',der:'Der Eisbär',f:5,art:['grosskreis','grosskreis'],t:['räumt einen riesigen Kreis','räumt einen riesigen Kreis'],x:.33,y:.49,g:.22},
 affe:{n:'Affe',der:'Der Affe',f:0,art:['bomben','bomben5'],t:['legt drei Knallkugeln aufs Feld','legt fünf Knallkugeln aufs Feld'],x:.31,y:.52,g:.18},
 tiger:{n:'Tiger',der:'Der Tiger',f:1,art:['kreuz','kreuz'],t:['räumt drei Reihen und drei Spalten','räumt drei Reihen und drei Spalten'],x:.65,y:.64,g:.22}};
const silben=n=>n.replace(/(teich|garten|wald|land|tor)$/,'\u00ad$1');
const FRUCHT=['Erdbeeren','Karotten','Sternfrüchte','Kleeblätter','Heidelbeeren','Trauben'];
const IDS=Object.keys(TIER),da=id=>!!save.t[id],stufe=id=>save.t[id]?save.t[id].l:0,brauch=l=>l*2,ladung=l=>Math.max(15,26-l),kraft=id=>stufe(id)>=5?1:0;
const plaetze=()=>{const n=IDS.filter(da).length;return n>=8?3:n>=4?2:n?1:0};
const gebaut=a=>save.bau[a]||[],fertig=a=>gebaut(a).length>=GEB[a].b.length,offen=a=>a===0||fertig(a-1),alles=()=>fertig(GEB.length-1);
const jetzt=()=>{for(let a=0;a<GEB.length;a++)if(!fertig(a))return a;return GEB.length-1};
const naechste=a=>GEB[a].b.map((_,i)=>i).filter(i=>!gebaut(a).includes(i)).slice(0,2);
const billig=()=>alles()?1e9:Math.min(...naechste(jetzt()).map(i=>GEB[jetzt()].b[i][3]));
function team(){save.team=(save.team||[]).filter(da);const fehlt=IDS.filter(i=>da(i)&&!save.team.includes(i)).reverse();while(save.team.length<plaetze()&&fehlt.length)save.team.push(fehlt.shift());save.team=save.team.slice(0,plaetze());return save.team}

// ---------- Alma ----------
// Hinweise: gleiche Aufrufe wie beim gemeinsamen Coach, aber Alma sagt sie einmal und die Blase geht von allein wieder weg.
save.alma=save.alma||{};
const Coach=(()=>{let an=null,uhr0=0;const alt=window.Coach;const C={seen:k=>!!save.alma[k]||alt.seen(k),active:()=>!!an,stop(){clearTimeout(uhr0);an=null;Alma.still()},
 run(k,st){if(C.seen(k)||!st.length)return;save.alma[k]=1;store();an=st[0].id;Alma.sag(st[0].text,{hoch:st[0].id==='helf'});clearTimeout(uhr0);uhr0=setTimeout(()=>an=null,14000)},
 did(id){if(an===id){clearTimeout(uhr0);an=null;Alma.still()}}};return C})();
const einmal=(k,t,o)=>{if(save.alma[k])return false;save.alma[k]=1;store();Alma.sag(t,o);return true};

// ---------- Töne ----------
const TON=[0,2,4,7,9,12,14,16,19,21,24],glocke=n=>Sound.play('ding',{rate:.7*Math.pow(2,TON[Math.min(n,TON.length-1)]/12)}),plopp=(n=0)=>Sound.play('pop',{rate:.85*Math.pow(2,TON[Math.min(n,TON.length-1)]/12)});

// ---------- Bilder ----------
const IMG={},hol=n=>{if(IMG[n])return IMG[n];const i=new Image();i.src=A+n+'.webp';return IMG[n]=i};
['f0','f1','f2','f3','f4','f5','rakete','kugel','hummel','zauber','laub','ranke','kiste','schloss','stein','honig','knospe','eis','eichel','margerite','holz'].forEach(hol);
const ZB={laub:'laub',ranke:'ranke',kiste:'kiste',nuss:'eichel',honig:'honig',knospe:'knospe',stein:'stein',eis:'eis'},zielBild=k=>k[0]==='f'?k:ZB[k];

// Bild fliegt im Bogen über den Bildschirm (Herzen, Futter)
function flieg(bild,von,nach,gr,verz,dauer,fn){const i=new Image();i.src=A+bild+'.webp';i.className='fx';i.style.width=i.style.height=gr+'px';i.style.opacity=0;document.body.append(i);
 const mx=(von.x+nach.x)/2+(Math.random()-.5)*90,my=Math.min(von.y,nach.y)-40-Math.random()*70,f=(x,y,s,o)=>({transform:`translate(${x-gr/2}px,${y-gr/2}px) scale(${s})`,opacity:o});
 const kf=[];for(let k=0;k<=10;k++){const t=k/10,u=1-t;kf.push(f(u*u*von.x+2*u*t*mx+t*t*nach.x,u*u*von.y+2*u*t*my+t*t*nach.y,k<2?.6+k*.35:k>8?.75:1.05,1))}
 const a=i.animate(kf,{duration:ruhig?1:dauer,delay:ruhig?0:verz,easing:'ease-in',fill:'backwards'});a.onfinish=()=>{i.remove();fn&&fn()}}
const mitte=e=>{const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}};
const zeigHerz=()=>{$('hz').textContent=save.herz};
const huepf=e=>{e.classList.remove('hopp');void e.offsetWidth;e.classList.add('hopp')};

// ==================== PARK ====================
let ansicht='park',gebiet=0,baut=null,welt=null;
const WELTB=a=>'land'+(a+1);
// Ohne 3D (kein WebGL) bleibt der Park ein gemaltes Bild mit denselben Knöpfen
const FLACH={stand:null,flach:true,vz:0,setze(s){this.stand=s;this.bild()},bild(){$('fern').style.backgroundImage=`url(${A}park${gebiet+1}${fertig(gebiet)?'':'v'}.webp)`},zuGebiet(a){gebiet=a;this.bild()},blick(){},platz(a,k){const b=GEB[a].b[k];return{x:b[1]*innerWidth,y:b[2]*innerHeight,da:true}},baue(a,k,fn){setTimeout(fn,ruhig?1:500)},einzug(id,fn){setTimeout(fn,1)},wolkenWeg(fn){setTimeout(fn,1)},zurueck(){},get gebiet(){return gebiet}};
function weltStand(){return{gebaut:GEB.map((_,a)=>gebaut(a).slice()),tiere:save.t,offen:jetzt()}}
let wraf=0,wvor=0,traege=0,bilder=0;
// Beim Fest bleiben die Wolken vor dem nächsten Gebiet noch stehen
function weltStand0(a){const s=weltStand();s.offen=a;return s}
let Schau=null;
function starteWelt(){if(!/flach/.test(location.search))try{welt=new ParkWelt($('welt'));new Alma.Figur(welt);new ParkPersonal(welt);new ParkAlltag(welt);if(/Android/i.test(navigator.userAgent))welt.stufe=1}catch(e){console.warn(e);welt=null}
 if(!welt){welt=FLACH;$('welt').hidden=true}else $('welt').addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(wraf);if(Schau)Schau.schluss();welt=FLACH;Schau=null;$('welt').hidden=true;baut=null;if(ansicht==='park')zeigPark()})}
function masse(){if(!welt||welt.flach)return;const k=$('park').getBoundingClientRect();if(!k.height)return;welt.o1=k.top;welt.o2=innerHeight-k.bottom;welt.groesse(innerWidth,innerHeight,welt.o1,welt.o2);schilderHin()}
const verdeckt=()=>document.hidden||ansicht!=='park'||!$('tiere').hidden||!$('album').hidden||!!document.querySelector('.lm,.hilfe');
function weltTakt(t){wraf=requestAnimationFrame(weltTakt);if(welt.flach||verdeckt()){wvor=0;return}if(wvor&&t-wvor<13)return;const roh=wvor?t-wvor:16;wvor=t;welt.bild(Math.min(.05,roh/1000));if(Schau)Schau.bild(Math.min(.05,roh/1000));if(!$('welt').classList.contains('da'))$('welt').classList.add('da');
 // Zu langsam: eine Stufe gröber zeichnen
 bilder++;if(bilder>30&&roh<200){traege=traege*.96+roh*.04;if(bilder>110&&traege>25&&welt.stufe<3){welt.guete(welt.stufe+1);document.body.parentNode.classList.toggle('grob',welt.stufe>1);bilder=0;traege=16}}
 if(welt.gebiet!==gebiet){gebiet=welt.gebiet;titel()}schilderHin();nameTakt()}
// Schilder an den Bauplätzen, sie wandern mit der Kamera mit
let schild=[];
function schilder(){const M=$('schilder');M.textContent='';schild=[];if(baut)return;const a=jetzt(),g=GEB[a];
 if(!alles())naechste(a).forEach(k=>{const[n,,,p]=g.b[k],b=document.createElement('button');b.className='platz'+(save.herz>=p?' geht':'');b.dataset.k=k;b.setAttribute('aria-label',n+' bauen, '+p+' Herzen');b.innerHTML=`<span>${n}</span><i><img class="hm" src="${A}bauen.webp" alt="">${p}<img class="hz" src="${A}herz.webp" alt=""></i>`;b.onclick=()=>baue(a,k,b);M.append(b);schild.push({b,a,k,w:b.offsetWidth})});
 if(a<GEB.length-1&&!welt.flach){const z=document.createElement('button');z.className='zut';z.setAttribute('aria-label',GEB[a+1].name+', noch geschlossen');z.innerHTML='<img src="'+A+'schloss.webp" alt="">';z.onclick=()=>{Sound.play('bump');Alma.sag('Dahinter liegt '+GEB[a+1].den.replace(/^den /,'der ')+'. Erst machen wir '+g.den+' fertig.')};M.append(z);schild.push({b:z,zu:-a*600-300-185,w:z.offsetWidth,h:z.offsetHeight})}schilderHin()}
function schilderHin(){const W=innerWidth;let vor=null;for(const s of [...schild].reverse()){const p=s.zu?welt.schirm(0,60,s.zu):welt.platz(s.a,s.k),h=s.w/2+8,tief=$('park').clientHeight-146+(welt.o1||0);if(!s.zu&&!welt.flach){if(p.y>tief+90)p.da=false;p.y=Math.min(p.y,tief);if(vor!=null&&Math.abs(p.y-vor)<84)p.y=vor+(p.y<vor-20||vor+84>tief?-84:84);vor=p.y}s.b.style.visibility=p.da&&p.y-(welt.o1||0)>(s.zu?s.h/2+48:84)?'':'hidden';s.b.style.left=Math.max(h,Math.min(W-h,p.x))+'px';s.b.style.top=p.y-(welt.o1||0)+'px'}}
function titel(){if(ansicht!=='park')return;const f=gebaut(gebiet).length,n=GEB[gebiet].b.length;$('t1').textContent=GEB[gebiet].name;$('t2').textContent=!offen(gebiet)?'Noch geschlossen':f>=n?'Fertig':f+' von '+n+' gebaut'}
// Antippen: Tiere und Menschen antworten mit einer kleinen Vorstellung. Neben dem Tier liegt sein Futter, ein Tipp darauf füttert es.
let namTier=null,namBis=0,besuch=false,plauschNr=Math.random()*10|0;
function antippen(x,y){const T=welt.antippen(x,y);if(!T)return null;if(T.art==='alma'){plopp(4);almaRedet()}else if(T.art==='tier'){const g=T.t.gr*(T.t.baby?.6:1);plopp(g>1?1:4);setTimeout(()=>glocke(4),160)}else if(T.art==='mensch'){plopp(5);setTimeout(()=>plopp(7),130)}else plopp(8);return T}
function futterHin(t){if(t.baby)t=welt.tiere.find(q=>q.id===t.id&&!q.baby)||t;if(save.herz<1)return;namTier=t;namBis=performance.now()+5000;const b=$('tname');b.setAttribute('aria-label',TIER[t.id].n+' füttern, 1 Herz');b.querySelector('.fu').src=A+'f'+TIER[t.id].f+'.webp';b.hidden=false;nameTakt();einmal('futter',Alma.TEXT.futter)}
function futterWeg(){namTier=null;$('tname').hidden=true;if(besuch){besuch=false;if(!welt.flach&&!baut&&!(Schau&&Schau.modus))welt.zurueck()}}
function nameTakt(){if(!namTier)return;const b=$('tname'),t=namTier;if(performance.now()>namBis||baut||Schau&&Schau.modus||!t.W.visible||!welt.tiere.includes(t)){futterWeg();return}const p=welt.schirm(t.x,t.hoehe()+26,t.z),h=b.offsetWidth/2+8;b.style.left=Math.max(h,Math.min(innerWidth-h,p.x))+'px';b.style.top=Math.max(120,p.y-(welt.o1||0)-34)+'px';b.style.visibility=p.da?'':'hidden'}
// Das Tier wächst mit jeder Portion ein Stück; ist es groß genug, bekommt es Nachwuchs
$('tname').onclick=()=>{const t=namTier;if(!t||baut||save.herz<1)return;const id=t.id,s=save.t[id];save.herz--;s.p++;let auf=0;if(s.p>=brauch(s.l)){s.p=0;s.l++;auf=1}store();zeigHerz();namBis=performance.now()+5000;huepf($('tname'));
 const m=welt.schirm(t.x+Math.sin(t.ry)*14,t.hoehe()*.6,t.z);flieg('f'+TIER[id].f,mitte($('tname')),m,44,0,420,()=>{plopp(Math.min(9,s.p+2));if(ansicht!=='park'||baut)return;t.friss();
  setTimeout(()=>{if(ansicht!=='park'||baut)return;welt.stand.tiere=save.t;welt.bauePflichten();t.freu();if(auf){t.funkeln();glocke(8);setTimeout(()=>glocke(10),140);if(s.l===5){Sound.play('win');Alma.sag(Alma.TEXT.baby)}else einmal('gross',TIER[id].der+' wird richtig kräftig. Das merkst du auch im Level.')}},ruhig?1:900)});
 if(save.herz<1)setTimeout(()=>{if(namTier===t)futterWeg()},700)};
// Was Alma sagt, wenn man sie antippt: abwechselnd der nächste Bau und eine Kleinigkeit
function almaRedet(){const a=jetzt(),T=Alma.TEXT;plauschNr++;if(!alles()&&plauschNr%2){const k=naechste(a)[0],[n,,,p]=GEB[a].b[k],f=p-save.herz;Alma.sag(f<=0?T.vor[a][k]:'Als Nächstes: '+n+'. '+(f===1?'Ein Herz fehlt':f+' Herzen fehlen')+' uns noch.');return}
 const nacht=welt.leben&&welt.leben.nacht>.6,l=nacht?T.nacht:T.plausch;Alma.sag(l[(plauschNr>>1)%l.length])}
// Wischen, Loslassen mit Schwung, Mausrad, zwei Finger für die Lupe, Tippen auf Tiere und Besucher
{const P=$('park'),F=new Map();let sp=0,weg=0,knopf=false,nurS=null,zeit0=0,v=0,vt=0;const frei=()=>!baut&&!welt.flach;
 P.addEventListener('pointerdown',e=>{if(!frei())return;if(!F.size&&Schau&&!e.target.closest('button')&&Schau.runter(e)){nurS=e.pointerId;try{P.setPointerCapture(e.pointerId)}catch(_){}return}if(nurS!=null)return;F.set(e.pointerId,{x:e.clientX,y:e.clientY});weg=F.size>1?99:0;knopf=!!e.target.closest('button');v=0;welt.vz=0;zeit0=vt=performance.now();if(F.size===2){const[a,b]=[...F.values()];sp=Math.hypot(a.x-b.x,a.y-b.y)}});
 P.addEventListener('pointermove',e=>{if(nurS===e.pointerId){Schau.zieht(e);return}const f=F.get(e.pointerId);if(!f||!frei())return;const dx=e.clientX-f.x,dy=e.clientY-f.y;f.x=e.clientX;f.y=e.clientY;weg+=Math.hypot(dx,dy);if(F.size===2){const[a,b]=[...F.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(sp>20&&d>20)welt.lupe(sp/d);sp=d;return}if(weg<8)return;if(!P.hasPointerCapture(e.pointerId))try{P.setPointerCapture(e.pointerId)}catch(_){}welt.zieh(dx,dy);const t=performance.now(),dt=Math.max(4,t-vt)/1000;vt=t;v=v*.6-dy*welt.proPx*welt.zoom*1.28/dt*.4});
 const hoch=e=>{if(nurS===e.pointerId){nurS=null;Schau.hoch(e);return}if(!F.delete(e.pointerId)||!frei())return;if(F.size)return;const t=performance.now();if(weg>=8){if(t-vt<70)welt.vz=Math.max(-1500,Math.min(1500,v));return}if(knopf||e.type==='pointercancel'||t-zeit0>600)return;if(Schau&&Schau.modus){Schau.hoch(e);return}const T=antippen(e.clientX,e.clientY);if(T){if(T.art==='tier')futterHin(T.t);else if(namTier)futterWeg()}else if(welt.bauwerk(e.clientX,e.clientY)){Sound.play('bounce');plopp(6)}};
 P.addEventListener('pointerup',hoch);P.addEventListener('pointercancel',hoch);
 // Mit der Maus zeigt der Zeiger, wer reagiert
 let mz=0;P.addEventListener('mousemove',e=>{const t=performance.now();if(t-mz<90||!frei()||F.size||nurS!=null)return;mz=t;$('welt').style.cursor=!e.target.closest('button')&&welt.unter(e.clientX,e.clientY)?'pointer':''});
 P.addEventListener('wheel',e=>{if(!frei()||Schau&&/^(schau|lauf)$/.test(Schau.modus))return;e.preventDefault();if(e.ctrlKey)welt.lupe(e.deltaY>0?1.06:.94);else{welt.auto=1;welt.zz=Math.max(welt.grenze[1],Math.min(welt.grenze[0],welt.zz+e.deltaY*.7))}},{passive:false});
 addEventListener('keydown',e=>{if(ansicht!=='park'||!frei()||Schau&&Schau.modus||document.querySelector('.overlay:not([hidden])'))return;const d=e.key==='ArrowUp'?-120:e.key==='ArrowDown'?120:0;if(d){welt.auto=1;welt.zz=Math.max(welt.grenze[1],Math.min(welt.grenze[0],welt.zz+d))}})}
// Hintergrund für Level und Tierliste: eine Lichtung aus dem Gebiet, zu dem der Level gehört
const quer=()=>innerWidth>innerHeight?'q':'h',lichtung=a=>`url(${A}wiese-${quer()}${a+1}.webp)`;
const levelGebiet=n=>istLevel(n)?((n-1)/20|0)%6:jetzt();
function hintergrund(){$('fern').style.backgroundImage=lichtung(levelGebiet(level))}

function baue(a,k,knopf){if(baut||gebaut(a).includes(k))return;const[n,x,y,preis,id]=GEB[a].b[k];
 if(save.herz<preis){Sound.play('bump');huepf($('herz'));Alma.sag(preis-save.herz===1?'Dafür fehlt uns noch ein Herz.':'Dafür fehlen uns noch '+(preis-save.herz)+' Herzen.');return}
 Coach.stop();$('guck').hidden=true;futterWeg();if(welt.leben)welt.leben.ende();baut={a,k};const ziel=mitte(knopf);save.herz-=preis;save.bau[a]=[...gebaut(a),k];if(id&&!save.t[id])save.t[id]={l:1,p:0};team();store();zeigHerz();
 const n0=Math.min(preis,8);for(let i=0;i<n0;i++)flieg('herz',mitte($('herz')),ziel,34,i*90,430,()=>plopp(i));
 schild.forEach(s=>{s.b.style.transition='opacity .25s';s.b.style.opacity=0;s.b.style.pointerEvents='none'});document.body.classList.add('bauzeit');
 setTimeout(()=>{if(!baut||ansicht!=='park')return;Sound.play('whoosh');welt.baue(a,k,()=>{if(!baut)return;Sound.play('bounce');fertigGebaut(a,k,id)},(i,m)=>{glocke(Math.round(i/m*8));if(i%2===0)Sound.play('brick',{rate:.8+i/m*.5})})},ruhig?0:n0*90+300)}
function fertigGebaut(a,k,id){const rest=()=>{if(!baut)return;if(!fertig(a))baut=null;document.body.classList.remove('bauzeit');if(fertig(a))setTimeout(()=>ansicht==='park'&&gebietFertig(a),welt.flach?1:2600);else{welt.setze(weltStand());welt.zurueck();if(!welt.flach)welt.zz=bauBlick();almaHin();schilder()}titel();knoepfe()};
 const spruch=()=>{if(welt.alma)welt.alma.freu();const l=[Alma.TEXT.da[a][k]];if(id&&!save.alma.helfer){save.alma.helfer=1;store();l.push(helferSatz(id))}Alma.sag(l)};
 if(id)welt.einzug(id,()=>{if(!baut)return;spruch();setTimeout(rest,welt.flach?1:1500)});else{spruch();setTimeout(rest,welt.flach?1:650)}}
// „räumt eine ganze Reihe“ wird zu „räumt er eine ganze Reihe“
const helferSatz=id=>{const T=TIER[id],w=T.t[kraft(id)].split(' ');return'Nimm '+(T.der.startsWith('Das')?'es':'ihn')+' mit ins Level. Sammelst du '+FRUCHT[T.f]+', '+w[0]+(T.der.startsWith('Das')?' es ':' er ')+w.slice(1).join(' ')+'.'};
function gebietFertig(a){baut={a,k:-1};save.herz+=3;store();const von={x:innerWidth/2,y:innerHeight*.45};for(let i=0;i<3;i++)flieg('herz',von,mitte($('herz')),46,i*170,620,()=>{$('hz').textContent=save.herz-2+i;huepf($('herz'));glocke(3+i*2)});Sound.play('win');Alma.sag(Alma.TEXT.fertig[a]);if(welt.alma)welt.alma.freu();
 const dann=()=>{baut=null;welt.setze(weltStand());welt.zuGebiet(jetzt());almaHin();schilder();titel();knoepfe();Alma.sag(a+1<GEB.length?Alma.TEXT.neu[a+1]:Alma.TEXT.ende)};
 const weiter=()=>{if(ansicht!=='park')return;document.body.classList.remove('bauzeit','festlich');if(a+1<GEB.length&&!welt.flach){welt.zneig=0;welt.zzoom=1;welt.zz=-a*600-150;setTimeout(()=>{Sound.play('whoosh');welt.wolkenWeg(dann)},500)}else dann()};if(welt.leben){welt.setze(weltStand0(a));welt.zuGebiet(a);welt.zz=-a*600-20;welt.zzoom=.8;welt.zneig=.08;document.body.classList.add('bauzeit','festlich');welt.leben.fest(a,()=>{welt.zneig=0;welt.leben.zeitZiel=1.14;weiter()})}else setTimeout(weiter,welt.flach&&ruhig?1:900)}
// Alma wartet am nächsten Bauplatz
function almaHin(sofort){if(!welt.alma)return;const a=jetzt();welt.alma.hin(alles()?-5*600-20:ParkWelt.ort(a,naechste(a)[0])[1]+52,sofort)}
let hinwT=0;function hinweis(t,an){let h=$('hinw');if(!h){h=document.createElement('div');h.id='hinw';h.className='co-tip';document.body.append(h);h.style.cssText='position:fixed;z-index:41;left:50%;transform:translateX(-50%);max-width:calc(100vw - 28px);background:#fffaf0;color:#4a2a10;border-radius:20px;padding:12px 18px;font:700 18px/1.3 var(--disp);text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.35);pointer-events:none'}
 h.textContent=t;h.hidden=false;h.style.bottom=innerHeight-an.getBoundingClientRect().top+14+'px';clearTimeout(hinwT);hinwT=setTimeout(()=>h.hidden=true,2600)}
function knoepfe(){$('los').textContent=ruhend?'Weiterspielen':'Level '+save.max;$('los').classList.toggle('lang',!!ruhend);const d=save.daily[heute()]||0;$('wtag').classList.toggle('done',!!d);$('wtiere').hidden=!IDS.some(da);if(Schau)Schau.knoepfe();else $('zuschau').hidden=$('schmuck').hidden=true}
// Kamera so, dass der nächste Bauplatz gut zu sehen ist
function bauBlick(){const a=jetzt();if(alles())return welt.zz;const z=ParkWelt.ort(a,naechste(a)[0])[1];return Math.max(welt.grenze[1],Math.min(welt.grenze[0],-a*600+(z+a*600)*.55))}
// Wer ein Level verlässt, spielt es später genau dort weiter (Knopf „Weiterspielen“ im Park)
let ruhend=null;function ruhen(){if(ansicht==='spiel'&&S&&!ende&&!S.gewonnen&&S.zuege>0)ruhend={n:level,L,S,bonus,dazu,v:slots.map(s=>[s.id,s.v])}}
function zeigPark(){ruhen();if(Schau)Schau.schluss();ansicht='park';lauf++;S=null;document.body.className='impark';$('park').hidden=$('pfuss').hidden=false;$('spiel').hidden=$('sfuss').hidden=true;$('herz').hidden=false;$('win').hidden=$('aus').hidden=true;Coach.stop();zeigHerz();knoepfe();baut=null;document.body.classList.remove('bauzeit');masse();if(!welt.flach)welt.abbruch();welt.setze(weltStand());gebiet=jetzt();welt.zuGebiet(gebiet,true);if(!welt.flach)welt.z=welt.zz=bauBlick();bilder=0;almaHin(true);schilder();titel();ersteTipps()}
function ersteTipps(){if(ansicht!=='park')return;const T=Alma.TEXT,a=jetzt();$('los').classList.toggle('lockt',save.max===1);
 if(!save.alma.hallo){einmal('hallo',save.max===1?T.hallo:T.spaeter);return}if(alles()||billig()>save.herz)return;const k=naechste(a).find(k=>save.herz>=GEB[a].b[k][3]);
 setTimeout(()=>{if(!verdeckt()&&!document.querySelector(".overlay:not([hidden])")&&!baut&&!Alma.spricht&&!(Schau&&Schau.modus))einmal('v'+a+k,!a&&!k?T.hammer:T.vor[a][k])},700)}

// ---------- Tiere ----------
// Jedes Tier in seinem Gehege. Wer noch fehlt, lugt aus der Wildnis hervor; wer im Level hilft, hat seine Frucht dabei
const heim=(id,v)=>A+'heim-'+id+'-'+v+'.webp';let zwinkT=0;
function zeigTiere(){const L=$('tliste'),Tm=team();L.textContent='';
 for(const id of IDS){const b=document.createElement('button'),T=TIER[id],d=da(id),v=d?'h':'w';b.innerHTML=`<img src="${heim(id,v)}" alt="" decoding="async"><img class="blinz" src="${heim(id,v+'b')}" alt="" decoding="async">`;
  if(d){const n=document.createElement('b');n.textContent=T.n;b.append(n);if(Tm.includes(id)){const f=document.createElement('img');f.className='frucht';f.src=A+'f'+T.f+'.webp';f.alt='hilft im Level';b.append(f)}b.onclick=()=>{Sound.play('tap');zeigTier(id)}}
  else{b.className='fern';b.setAttribute('aria-label','Noch versteckt');b.onclick=()=>{Sound.play('tap');zwinker(b);if(!ruhig)b.animate([{transform:'none'},{transform:'translateX(-4px) rotate(-1.2deg)'},{transform:'translateX(4px) rotate(1.2deg)'},{transform:'translateX(-2px) rotate(-.5deg)'},{transform:'none'}],{duration:380,easing:'ease-out'})}}L.append(b)}
 $('tzahl').textContent=IDS.filter(da).length+' von '+IDS.length;$('tiere').hidden=false;clearTimeout(zwinkT);if(!ruhig)zwinkT=setTimeout(zwinkern,900)}
// Ab und zu blinzelt eines
function zwinker(b){b.classList.add('zu');setTimeout(()=>b.classList.remove('zu'),150)}
function zwinkern(){if($('tiere').hidden)return;const l=$('tliste').children;zwinker(l[Math.random()*l.length|0]);zwinkT=setTimeout(zwinkern,350+Math.random()*900)}
let tierAn=null;
function zeigTier(id){tierAn=id;const o=$('tier'),T=TIER[id],s=save.t[id],im=save.team.includes(id);o.querySelector('.gr').src=heim(id,'h');o.querySelector('h2').textContent=T.n;o.querySelector('.st').textContent=im?'Im Team':'';
 o.querySelector('p').textContent=T.t[kraft(id)][0].toUpperCase()+T.t[kraft(id)].slice(1)+', sobald du '+ladung(s.l)+' '+FRUCHT[T.f]+' gesammelt hast.';
 $('tfut').textContent='Besuchen';$('tfut').hidden=welt.flach;$('tteam').hidden=im||IDS.filter(da).length<=plaetze();o.hidden=false}
$('tfut').onclick=()=>{const id=tierAn;Sound.play('tap');$('tier').hidden=$('tiere').hidden=true;if(ansicht!=='park'||baut)return;welt.fahr(...ParkWelt.HEIM[id].slice(0,2),.55);besuch=true;schilder();setTimeout(()=>{const t=welt.tiere.find(q=>q.id===id&&!q.baby);if(t&&besuch&&!baut){t.antipp();if(save.herz>0)futterHin(t);else setTimeout(futterWeg,3500)}},ruhig?300:1300)};
$('tteam').onclick=()=>{Sound.play('tap');const t=save.team;if(t.length>=plaetze())t.shift();t.push(tierAn);store();zeigTier(tierAn);if(!$('tiere').hidden)zeigTiere()};
$('tback').onclick=()=>{Sound.play('tap');$('tier').hidden=true;if(!$('tiere').hidden)zeigTiere();knoepfe();if(ansicht==='park'&&!baut){welt.setze(weltStand());schilder()}};
$('tzu').onclick=()=>{Sound.play('tap');$('tiere').hidden=true};

// ==================== DREIERREIHEN ====================
const FREI=1e7,TAG=2e7,heute=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)},istLevel=n=>n<FREI,istTag=n=>n>=TAG;
const cv=$('cv'),g=cv.getContext('2d');let W=0,H=0,dpr=1,C=40,X0=0,Y0=0,brett=null;
let level=1,L=null,S=null,lauf=0,uhr=0,tempo=1,busy=false,ende=false,puffer=null,wahl=-1,still=0,tip=null,dazu=false,bonus=0;
let V=new Map(),VB=[],VL=[],VR=[],teile=[],fluege=[],strahlen=[],plan=[],zs={},wackel=0,stupser=0,knaller=[],hitze=0,funkelT=0,slots=[],farbTopf={},ketteN=0;
const warte=s=>new Promise(r=>plan.push({t:uhr+s,fn:r})),nach=(s,fn)=>plan.push({t:uhr+s,fn});
const PX=i=>X0+(i%S.w+.5)*C,PY=i=>Y0+((i/S.w|0)+.5)*C;
function masseS(){const M=$('spiel');W=M.clientWidth;H=M.clientHeight;if(!W||!S)return;dpr=Perf.dpr(2.5);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
 const pc=matchMedia('(min-width:900px) and (min-aspect-ratio:5/4)').matches,oben=$('ziele').offsetTop+$('ziele').offsetHeight+(pc?20:24),h=H-oben-18;C=Math.floor(Math.min((pc?Math.min(W-30,innerWidth-444):W-30)/S.w,h/S.h,pc?124:innerWidth>900&&innerHeight>860?108:84));X0=Math.round((W-C*S.w)/2);Y0=Math.round(oben+(h-C*S.h)*.42);
 // Spielbrett einmal zeichnen: heller Holzrand, dunkle weiche Felder
 brett=document.createElement('canvas');brett.width=cv.width;brett.height=cv.height;const b=brett.getContext('2d');b.scale(dpr,dpr);
 const form=(r,rr)=>{b.beginPath();for(let i=0;i<S.n;i++)if(S.da[i])b.roundRect(X0+i%S.w*C-r,Y0+(i/S.w|0)*C-r,C+2*r,C+2*r,rr);for(let i=0;i<S.n;i++)if(S.da[i]){const x=X0+i%S.w*C,y=Y0+(i/S.w|0)*C;if(i%S.w<S.w-1&&S.da[i+1])b.rect(x+C/2,y-r,C,C+2*r);if(i+S.w<S.n&&S.da[i+S.w])b.rect(x-r,y+C/2,C+2*r,C)}b.fill()};
 // Beet im Park: Holzrahmen mit Kontur, die Felder in der Wegfarbe des Gebiets
 const[f1,f2,f3]=[['#f6e2b6','#edd29b','#cfa968'],['#f7e8c6','#eed9a9','#cdb07a'],['#f3e8d4','#e6d6bb','#bfa988'],['#f8dca8','#eec684','#c99250'],['#eaf4fb','#d3e4ef','#93b0c6'],['#f0d9b0','#e2c391','#b8905a']][levelGebiet(level)];
 b.fillStyle='rgba(30,40,10,.28)';b.save();b.translate(3,9);form(11,15);b.restore();b.fillStyle='#4a2c1c';form(12,16);b.save();b.translate(0,3);b.fillStyle='#9a6238';form(9,13);b.restore();b.fillStyle='#e6b97c';form(9,13);b.save();b.translate(0,1.5);b.fillStyle='#d39a5c';form(6.5,11);b.restore();b.fillStyle='#4a2c1c';form(4,8);b.fillStyle=f3;form(1.5,6);
 for(let i=0;i<S.n;i++)if(S.da[i]){const x=X0+i%S.w*C,y=Y0+(i/S.w|0)*C,d=(i%S.w+(i/S.w|0))%2;b.fillStyle=d?f1:f2;b.beginPath();b.roundRect(x+1,y+1,C-2,C-2,C*.16);b.fill();b.fillStyle='rgba(255,255,255,.4)';b.beginPath();b.roundRect(x+1,y+1,C-2,C*.2,[C*.16,C*.16,0,0]);b.fill();b.fillStyle=d?f1:f2;b.beginPath();b.roundRect(x+1,y+3,C-2,C*.25,[C*.16,C*.16,0,0]);b.fill()}
 // Lücken mitten im Feld bekommen einen Holzblock; Lücken am Rand bleiben offen
 const aussen=new Set(),q=[];const rein=(x,y)=>{const i=y*S.w+x;if(x>=0&&y>=0&&x<S.w&&y<S.h&&!S.da[i]&&!aussen.has(i)){aussen.add(i);q.push([x,y])}};
 for(let x=0;x<S.w;x++){rein(x,0);rein(x,S.h-1)}for(let y=0;y<S.h;y++){rein(0,y);rein(S.w-1,y)}while(q.length){const[x,y]=q.pop();rein(x+1,y);rein(x-1,y);rein(x,y+1);rein(x,y-1)}
 const holz=IMG.holz;for(let i=0;i<S.n;i++)if(!S.da[i]&&!aussen.has(i)){const x=X0+i%S.w*C,y=Y0+(i/S.w|0)*C;b.fillStyle=f3;b.fillRect(x-1,y-1,C+2,C+2);if(holz.naturalWidth)b.drawImage(holz,x,y,C,C);else holz.onload=masseS}}

function lade(n,o={}){const R=ruhend&&ruhend.n===n?ruhend:null;ruhend=null;lauf++;plan=[];teile=[];fluege=[];strahlen=[];V=new Map();level=n;busy=false;ende=false;puffer=null;wahl=-1;tip=null;still=0;tempo=1;hilft=false;dazu=false;wackel=0;ketteN=0;stupser=0;knaller=[];hitze=0;fokus=null;locke=-1;FXP.leer();
 L=R?R.L:istTag(n)?K.frisch(500000+n-TAG,{},.75):istLevel(n)?K.level(n):K.frisch(n,o.wahl||frei(),[.96,.8,.55][(save.fp||{}).sch??1]);
 bonus=R?R.bonus:istLevel(n)&&(save.f[n]||0)>=2?Math.min(8,((save.f[n]||0)-1)*2):0;S=R?R.S:new K.Spiel({...L,zuege:L.zuege+bonus},K.rngVon(Date.now()%1e9+n));zs={...S.ziel};if(R)dazu=R.dazu;
 for(let i=0;i<S.n;i++)if(S.p[i]){const p=S.p[i];V.set(p.id,{id:p.id,c:p.c,k:p.k,x:i%S.w,y:i/S.w|0,s:1,a:1,rein:uhr+.1+(S.h-(i/S.w|0))*.045+(i%S.w)*.02})}
 VB=S.bl.map(b=>b&&{...b,max:b.hp,z:0});VL=S.laub.slice();VR=S.ranke.slice();
 ansicht='spiel';document.body.className='imspiel';$('park').hidden=$('pfuss').hidden=true;$('spiel').hidden=$('sfuss').hidden=false;$('herz').hidden=true;$('win').hidden=$('aus').hidden=true;Coach.stop();
 $('t1').textContent=istTag(n)?'Tagesrätsel':istLevel(n)?'Level '+n:'Freies Spiel';$('t2').textContent=L.schwer===2?'Schweres Level':L.schwer?'Kniffliges Level':istLevel(n)&&n>FESTE?'Großer Park':istLevel(n)?GEB[(n-1)/20|0].name:'';
 zieleBauen();helferBauen();if(R)for(const[id,v]of R.v){const s=slots.find(q=>q.id===id);if(s){s.v=Math.min(v,s.need);ladeSlot(s,0)}}hintergrund();if(istLevel(n)){save.level=n;store()}masseS();starte();
 nach(.9,()=>{const t=lauf;tippsImLevel(t)})}
const FESTE=120;
function zieleBauen(){$('zl').textContent='';for(const k in S.ziel){const d=document.createElement('div');d.className='zi';d.dataset.k=k;d.innerHTML=`<img src="${A+zielBild(k)}.webp" alt=""><span></span>`;$('zl').append(d)}zeigZiele();zeigZuege()}
function zeigZiele(k){for(const d of $('zl').children)if(!k||d.dataset.k===k){const s=d.querySelector('span'),v=zs[d.dataset.k],ok=v<=0;if(ok){if(!s.firstChild||s.firstChild.nodeType===3)s.innerHTML='<i class="ic ic-check"></i>'}else s.textContent=v;if(k&&!d.classList.contains('hopp'))huepf(d)}}
const sterne=()=>dazu?1:S.zuege>=L.rest3?3:S.zuege>=L.rest2?2:1;
function zeigZuege(v){const n=v===undefined?S.zuege:v;$('zug').firstChild.textContent=n;$('zug').classList.toggle('knapp',n<=5&&!ende);if(v===undefined){const s=sterne();[...$('zst').children].forEach((e,i)=>e.classList.toggle('weg',i>=s))}}
function helferBauen(){const H0=$('hilf');H0.textContent='';farbTopf={};slots=team().map(id=>{const T=TIER[id];return{id,c:T.f}});const frei=L.farben.filter(c=>!slots.some(s=>s.c===c));
 for(const s of slots){if(!L.farben.includes(s.c))s.c=frei.length?frei.shift():L.farben[0];s.need=ladung(stufe(s.id));s.v=Math.min(.5,stufe(s.id)*.05)*s.need;const b=document.createElement('button');b.className='hf';b.setAttribute('aria-label',TIER[s.id].n);b.innerHTML=`<span><img src="${heim(s.id,'h')}" alt=""></span><em style="background-image:url(${A}f${s.c}.webp)"></em>`;b.onclick=()=>helfe(s);s.e=b;H0.append(b);ladeSlot(s,0)}}
function ladeSlot(s,n){const vor=s.v>=s.need;s.v=Math.min(s.need,s.v+n);s.e.style.setProperty('--v',100*s.v/s.need);const voll=s.v>=s.need;s.e.classList.toggle('voll',voll);if(voll&&!vor){glocke(7);nach(.4,()=>{if(!ende&&!busy&&S&&!S.gewonnen)Coach.run('park-helfer',[{id:'helf',at:()=>mitte(s.e),text:TIER[s.id].der+' will helfen. Tippe '+(TIER[s.id].der.startsWith('Das')?'es':TIER[s.id].der.startsWith('Die')?'sie':'ihn')+' an.'}])})}}
async function helfe(s){Coach.did('helf');if(ende)return;if(s.v<s.need){Sound.play('bump');hinweis('Sammle noch '+Math.ceil(s.need-s.v)+' '+FRUCHT[s.c]+'.',s.e);return}if(busy||!S)return;
 busy=true;still=0;tip=null;wahl=-1;const t=lauf;s.v=0;ladeSlot(s,0);const sp=$('sprung');sp.src=A+'3s-'+s.id+'.webp';sp.classList.remove('an');void sp.offsetWidth;sp.classList.add('an');Sound.play('whoosh');await warte(.42);if(t!==lauf)return;
 hilft=true;await spiele(S.helfer(TIER[s.id].art[kraft(s.id)]),t);hilft=false;if(t===lauf)pruefe(t)}

// ---------- Ereignisse zeigen ----------
const TK=.074,ZT=1.4,FF=['#e8372f','#f58a24','#ffd23c','#4fb03a','#4a6fd8','#8a4bc4'],LOB=['Prima!','Super!','Großartig!','Fantastisch!','Unglaublich!'];
function ruf(t){const e=$('ruf');e.textContent=t;e.classList.remove('an');void e.offsetWidth;e.classList.add('an')}
function funken(x,y,c,n,v=1,sz=1){if(teile.length>260)n>>=2;for(let i=0;i<n;i++){const w=Math.random()*6.3,q=(60+Math.random()*170)*v;teile.push({x,y,vx:Math.cos(w)*q,vy:Math.sin(w)*q-50,t:0,d:.35+Math.random()*.35,s:(1.6+Math.random()*3)*sz,c})}}
const zielPos=k=>{const d=[...$('zl').children].find(e=>e.dataset.k===k);if(!d)return null;const r=d.firstChild.getBoundingClientRect(),c=cv.getBoundingClientRect();return{x:r.left-c.left+r.width/2,y:r.top-c.top+r.height/2}};
function zumZiel(k,x,y,bild,gr){const z=zielPos(k);if(!z)return;fluege.push({b:bild,x0:x,y0:y,x1:z.x,y1:z.y,t0:uhr,d:.42+Math.random()*.16,g:gr,fn:()=>{if(zs[k]>0){zs[k]--;zeigZiele(k);if(!zs[k])glocke(5)}}})}
function plopSt(v,k){if(!v||v.weg)return;v.weg=uhr;const x=X0+(v.x+.5)*C,y=Y0+(v.y+.5)*C;if(v.k==='n'){const f='f'+v.c,kn=knaller.slice().reverse().find(q=>uhr-q.t<.85&&(q.quer==='h'?Math.abs(y-q.y)<C*.6:q.quer==='v'?Math.abs(x-q.x)<C*.6:Math.hypot(x-q.x,y-q.y)<q.r));
  if(zs[f]>0&&farbTopf[f]!==0){zumZiel(f,x,y,f,C*.8);FXP.platz(null);funken(x,y,FF[v.c],5)}else if(kn&&Math.random()<.6)FXP.schleuder(IMG[f],x,y,kn,C,.9);else FXP.platz(IMG[f],FF[v.c],x,y,C,1+Math.min(.5,ketteN*.08));v.weg=-9;if(!hilft)for(const s of slots)if(s.c===v.c)ladeSlot(s,1)}else FXP.glitzer(x,y,C,7,1.2)}
async function spiele(evs,t){for(const e of evs){if(t!==lauf)return;
  if(e.t==='weg'){const kette=e.kette||1;ketteN=kette;hitze=Math.min(1,Math.max(hitze,(kette-1)*.18+(e.steine.length>9?.3:0)));if(kette>2)stupser=Math.min(1,.25+kette*.08);const tv=new Map(V);
   const VOR=e.fx.length?0:.12,nv=new Map();for(const n of e.neu)for(const i of n.aus)nv.set(i,n.i);
   for(const s of e.steine){const v=tv.get(s.id);if(!v)continue;if(nv.has(s.i)&&nv.get(s.i)!==undefined){const zi=nv.get(s.i);v.zu={x:zi%S.w,y:zi/S.w|0,t0:uhr,x0:v.x,y0:v.y,d:.19};nach(.2,()=>{plopSt(v);v.weg=-9})}else if(VOR){v.prall=uhr;nach(VOR+s.t*ZT,()=>plopSt(v))}else nach(s.t*ZT,()=>plopSt(v))}
   if(VOR&&e.steine.length){let mx=0,my=0;const N=e.steine.length;for(const s of e.steine){mx+=PX(s.i)/N;my+=PY(s.i)/N}nach(VOR,()=>{FXP.welle(mx,my,C*(1.1+N*.22),.5);FXP.druck(mx,my,C*(.07+N*.014+kette*.012),C);ruck(1.5+N*.35+kette*1.1,.12+N*.03+kette*.05);FXP.wumms(Math.min(.7,.12+N*.035+kette*.06))})}
   for(const n of e.neu)nach(.21,()=>{V.set(n.id,{id:n.id,c:-1,k:n.k,x:n.i%S.w,y:n.i/S.w|0,s:1,a:1,geb:uhr});const nx=PX(n.i),ny=PY(n.i);FXP.glitzer(nx,ny,C,9,1.3);FXP.welle(nx,ny,C*1.15,.35);FXP.blitz(nx,ny,C*2);Sound.play('cork')});
   for(const b of e.block)nach(VOR+b.t*ZT,()=>{const v=VB[b.i];if(!v)return;v.hp=b.hp;v.z=uhr;const x=PX(b.i),y=PY(b.i);FXP.splitter(b.a,x,y,C,b.hp?.6:1.3);if(b.hp<=0)FXP.druck(x,y,C*.09,C);Sound.play({stein:'bounce',kiste:'brick',eis:'flip'}[b.a]||'pop');if(b.hp<=0){VB[b.i]=null;if(b.a!=='honig'&&zs[b.a]>0)zumZiel(b.a,x,y,ZB[b.a],C*.8)}});
   for(const l of e.laub)nach(VOR+l.t*ZT,()=>{VL[l.i]=l.rest;FXP.splitter('laub',PX(l.i),PY(l.i),C,.8);if(!l.rest&&zs.laub>0)zumZiel('laub',PX(l.i),PY(l.i),'laub',C*.6)});
   for(const r of e.ranke)nach(VOR+r.t*ZT,()=>{VR[r.i]=false;FXP.splitter('ranke',PX(r.i),PY(r.i),C);Sound.play('pop',{rate:.7});if(zs.ranke>0)zumZiel('ranke',PX(r.i),PY(r.i),'ranke',C*.8)});
   for(const f of e.fx)nach(f.t*ZT,()=>effekt(f));
   if(e.steine.length){plopp(Math.min(9,kette-1+(e.steine.length>5?2:0)));if(kette>1)glocke(kette-1)}
   if(kette===3||kette===5||kette===7||kette>=9&&kette%2)ruf(LOB[Math.min(4,(kette-3)/2|0)]);else if(e.steine.length>=16)ruf(LOB[Math.min(4,1+(e.steine.length-16)/8|0)]);
   await warte(VOR+Math.max(e.dauer,0)*ZT+(e.neu.length?.32:.24))}
  else if(e.t==='fall'){for(const b of e.bew){let v=V.get(b.id);if(!v){v={id:b.id,c:b.c,k:b.k,s:1,a:0,neu:1};V.set(b.id,v)}v.x=b.weg[0][0];v.y=b.weg[0][1];v.bahn=b.weg;v.b0=uhr}
   for(const r of e.raus)nach(r.tick*TK,()=>{const v=V.get(r.id);if(!v)return;V.delete(r.id);glocke(4);if(zs.nuss>0)zumZiel('nuss',PX(r.i),PY(r.i),'eichel',C*.85)});
   nach(e.ticks*TK,()=>Sound.play('tap',{rate:.8}));await warte(e.ticks*TK+.09)}
  else if(e.t==='honig'){V.delete(e.id);VB[e.j]={t:'honig',hp:1,max:1,z:uhr,geb:uhr};zs.honig=e.ziel.honig;zeigZiele('honig');Sound.play('pop',{rate:.6});await warte(.2)}
  else if(e.t==='mischen'){ruf('Neu gemischt');Sound.play('whoosh');for(const s of e.steine){const v=V.get(s.id);if(!v)continue;v.c=s.c;v.zu={x:s.i%S.w,y:s.i/S.w|0,t0:uhr,x0:v.x,y0:v.y,d:.4}}await warte(.45);for(const s of e.steine){const v=V.get(s.id);if(v){v.x=s.i%S.w;v.y=s.i/S.w|0;v.zu=null}}}
  else if(e.t==='wird'){for(const z of e.z)nach(z.t,()=>{const v=V.get(z.id);if(!v)return;v.k=z.k;v.c=-1;v.geb=uhr;plopp(z.t*8|0);funken(PX(z.i),PY(z.i),'#fff3b0',9);if(ende)zeigZuege(Math.max(0,--feuerRest))});await warte(e.z.length?e.z[e.z.length-1].t+.32:0)}
 }
 if(t!==lauf)return;for(const[id,v]of V)if(v.weg)V.delete(id)}
const ZUEND=.3;let feuerRest=0,hilft=false; // was ein Tier abräumt, lädt kein anderes Tier auf
const ruck=(w,st=0)=>{wackel=Math.min(26,Math.max(wackel,w));stupser=Math.max(stupser,st)};
// Aufladen vor dem Knall: Das Brett wird ringsum dunkler, die Früchte neigen sich zum besonderen Teil und Licht fließt hinein. Danach geht es ohne Zeitlupe los.
let fokus=null;const ladeAuf=async(vs,d,k=1)=>{const x=vs.reduce((a,v)=>a+X0+(v.x+.5)*C,0)/vs.length,y=vs.reduce((a,v)=>a+Y0+(v.y+.5)*C,0)/vs.length;for(const v of vs){v.zuend=uhr;v.zd=d}if(!ruhig){fokus={x,y,t0:uhr,d,k};FXP.sammle(x,y,C,d,k);nach(d*.35,()=>FXP.sammle(x,y,C,d*.6,k))}Sound.play('whoosh',{rate:k>1?1.1:1.35});await warte(d)};
const fokusW=()=>{if(!fokus)return 0;const t=(uhr-fokus.t0)/fokus.d;if(t<1)return t*t*(3-2*t);const n=1-(uhr-fokus.t0-fokus.d)/.3;if(n<=0){fokus=null;return 0}return n*n};
function effekt(f){const x=PX(f.i),y=PY(f.i);knaller=knaller.filter(q=>uhr-q.t<.95);
 if(f.k==='h'||f.k==='v'){strahlen.push({k:f.k,x,y,t0:uhr,d:.62});for(const s of[-1,1])fluege.push({rak:1,k:f.k,s,x0:x,y0:y,t0:uhr,d:.55*ZT+.1});knaller.push({x,y,t:uhr,quer:f.k});FXP.knall(x,y,C,.85);FXP.hell(.12);Sound.play('launch',{rate:1.1});FXP.wumms(.6);ruck(11,.8);FXP.nachglanz(x,y,C,8,f.k);for(let q=1;q<Math.max(S.w,S.h);q++)nach(q*.055*ZT,()=>{for(const s of[-1,1]){const X=x+(f.k==='h'?s*q*C:0),Y=y+(f.k==='v'?s*q*C:0);if(X>X0&&Y>Y0&&X<X0+S.w*C&&Y<Y0+S.h*C){FXP.blitz(X,Y,C*1.7);FXP.nachglanz(X,Y,C,2,f.k)}}})}
 else if(f.k==='b'){const k=f.r>2?2:f.r>1?1.35:1;knaller.push({x,y,t:uhr,r:(f.r+.8)*C});FXP.knall(x,y,C,k);if(k>1)nach(.12,()=>{for(let i=0;i<4;i++){const w=i*1.57+.6;FXP.knall(x+Math.cos(w)*C*f.r*.6,y+Math.sin(w)*C*f.r*.6,C,.6)}});Sound.play('bumper',{rate:k>1?.62:.82});FXP.hell(.14+k*.09);FXP.wumms(.75+k*.25);nach(.13,()=>FXP.welle(x,y,C*(2.6+k*1.6),.6));FXP.nachglanz(x,y,C*(.8+k*.5),12+k*8|0);ruck(12+k*5,1+k*.4)}
 else if(f.k==='l'){if(f.j===undefined)return;const b=f.mit?{h:'rakete',v:'rakete',b:'kugel',r:'zauber'}[f.mit]:null;fluege.push({b:'hummel',mit:b,x0:x,y0:y,x1:PX(f.j),y1:PY(f.j),t0:uhr,d:.55*ZT,g:C*.9,biene:1})}
 else if(f.k==='r'){strahlen.push({k:'r',x,y,t0:uhr,d:1.15,z:f.z.map(i=>[PX(i),PY(i)]),c:FF[f.c]||'#fff'});const Q=new Set(f.z);for(const v of V.values())if(!v.weg&&Q.has(Math.round(v.y)*S.w+Math.round(v.x)))v.beb=uhr;FXP.blitz(x,y,C*4);FXP.glitzer(x,y,C,14,2);ruck(9,1.1);FXP.hell(.2);FXP.nachglanz(x,y,C,14);f.z.forEach((i,n)=>nach(n*.03+.14,()=>{FXP.blitz(PX(i),PY(i),C*1.9);FXP.nachglanz(PX(i),PY(i),C*.7,2)}));FXP.wumms(.7);Sound.play('launch',{rate:.75});glocke(6)}
 else if(f.k==='wird'){for(const v of V.values())if(!v.weg&&Math.round(v.x)===f.i%S.w&&Math.round(v.y)===(f.i/S.w|0)){v.k=f.wird;v.c=-1;v.geb=uhr}FXP.glitzer(x,y,C,5);plopp(4)}
 else if(f.k==='alles'){const R=Math.max(S.w,S.h);knaller.push({x,y,t:uhr+.5,r:R*C*2});FXP.knall(x,y,C,2.4);for(const q of[.16,.4,.66])nach(q,()=>{FXP.welle(x,y,R*C*1.1,.7);FXP.druck(x,y,C*.4,C);for(let i=0;i<3;i++){const n=Math.random()*S.n|0;if(S.da[n])FXP.knall(PX(n),PY(n),C,.7)}});FXP.hell(.42);FXP.wumms(1.4);nach(.3,()=>FXP.wumms(1));nach(.2,()=>FXP.nachglanz(X0+C*S.w/2,Y0+C*S.h*.4,C*S.w*.42,60));ruck(26,2);Sound.play('bumper',{rate:.5});Sound.play('win')}}

// ---------- Züge ----------
async function zug(a,b){if(!S||ende)return;if(busy){puffer=[a,b];return}const t=lauf;still=0;tip=null;wahl=-1;
 if(a!==b){if(!S.nb(a,b)||!S.frei(a)||!S.frei(b)){Sound.play('bump');const i=!S.frei(a)?a:b;if(VB[i])VB[i].z=uhr;return}
  const va=V.get(S.p[a].id),vb=V.get(S.p[b].id);busy=true;const ok=S.darf(a,b),A1={x:b%S.w,y:b/S.w|0},B1={x:a%S.w,y:a/S.w|0};va.zu={...A1,t0:uhr,x0:va.x,y0:va.y,oben:1};vb.zu={...B1,t0:uhr,x0:vb.x,y0:vb.y};Sound.play('whoosh',{rate:1.5});await warte(.17);if(t!==lauf)return;
  if(!ok){va.zu={...B1,t0:uhr,x0:A1.x,y0:A1.y,oben:1};vb.zu={...A1,t0:uhr,x0:B1.x,y0:B1.y};Sound.play('bump');await warte(.17);if(t!==lauf)return;Object.assign(va,B1,{zu:null});Object.assign(vb,A1,{zu:null});busy=false;return}
  Object.assign(va,A1,{zu:null});Object.assign(vb,B1,{zu:null})}
 else if(!S.frei(a)||'ne'.includes(S.p[a].k))return;
 busy=true;{const A=S.p[a],B=S.p[b],be=q=>q&&'hvblr'.includes(q.k),vs=a===b?[V.get(A.id)]:be(A)&&be(B)?[V.get(A.id),V.get(B.id)]:be(A)&&A.k==='r'?[V.get(A.id)]:be(B)&&B.k==='r'?[V.get(B.id)]:[];if(vs.length&&vs.every(Boolean)){await ladeAuf(vs,vs.length>1?.42:ZUEND,vs.length>1?1.6:1);if(t!==lauf)return}}const ev=S.zug(a,b);if(!ev){busy=false;return}locke=-1;Coach.did('zug');zeigZuege();await spiele(ev,t);if(t===lauf)pruefe(t)}
function pruefe(t){zeigZuege();if(S.gewonnen){sieg(t);return}for(const k in S.ziel)if(!fluege.some(f=>f.fn))zs[k]=S.ziel[k];if(S.zuege<=0){busy=true;nach(.5,()=>verloren());return}
 busy=false;if(puffer){const p=puffer;puffer=null;if(S.frei(p[0])&&S.frei(p[1])&&(p[0]===p[1]?!'ne'.includes(S.p[p[0]].k):S.darf(p[0],p[1]))){zug(p[0],p[1]);return}}neueSteine()}
async function sieg(t){Coach.stop();ende=true;busy=true;const st=sterne();$('zug').classList.remove('knapp');await warte(.45);if(t!==lauf)return;for(const k in zs)zs[k]=0;zeigZiele();ruf('Geschafft!');Sound.play('ding');await warte(.8);if(t!==lauf)return;
 for(let r=0;r<2&&(S.zuege>0||!r);r++){const n=Math.min(S.zuege,14);feuerRest=S.zuege;const ev=S.feuerwerk(n);S.zuege=0;await spiele(ev,t);if(t!==lauf)return}
 await warte(.35);if(t!==lauf)return;gewonnen(st)}
function gewonnen(st){let plus=0,neu=false;if(istTag(level)){plus=Math.max(0,st-(save.daily[heute()]||0));save.daily={[heute()]:Math.max(st,save.daily[heute()]||0)}}
 else if(istLevel(level)){const vor=save.stars[level]||0;neu=!vor;plus=Math.max(0,st-vor);save.stars[level]=Math.max(vor,st);delete save.f[level];if(level>=save.max)save.max=level+1;save.level=save.max}
 save.herz+=plus;offeneHerzen=plus;store();Etappe.sieg(istTag(level));[...$('win').querySelectorAll('.stars i')].forEach((e,i)=>e.classList.toggle('on',i<st));$('wint').textContent=st===3?'Großartig!':st===2?'Prima!':'Geschafft!';
 if(istLevel(level))Etappe.show({box:$('win'),worlds:welten(),level,stars:n=>save.stars[n]||0,first:neu});else Etappe.hide($('win'));$('win').hidden=false;Sound.play('win')}
let offeneHerzen=0;
function verloren(){if(ende)return;Coach.stop();ende=true;if(istLevel(level)&&!dazu){save.f[level]=(save.f[level]||0)+1;store()}const r=$('aus').querySelector('.rest');r.textContent='';let sum=0;for(const k in S.ziel)if(S.ziel[k]>0){sum+=S.ziel[k];const d=document.createElement('div');d.className='zi';d.innerHTML=`<img src="${A+zielBild(k)}.webp" alt=""><span>${S.ziel[k]}</span>`;r.append(d)}
 $('aust').textContent=sum<=8?'Knapp vorbei!':'Das fehlt noch';$('amehr').hidden=dazu;$('anoch').classList.toggle('big',dazu);$('aus').hidden=false;Sound.play('lose')}
$('amehr').onclick=()=>{Sound.play('tap');$('aus').hidden=true;dazu=true;ende=false;busy=false;S.zuege+=5;zeigZuege();huepf($('zug'))};
$('anoch').onclick=()=>{Sound.play('tap');lade(level)};$('apark').onclick=()=>{Sound.play('tap');zeigPark()};
$('wnext').onclick=()=>{Sound.play('tap');$('win').hidden=true;const kann=save.herz>=billig()||alles()&&save.herz>=10,park=kann||!istLevel(level);
 if(!istLevel(level)&&!istTag(level)){oeffneFrei();return}
 if(!park){lade(save.max);return}
 const n=offeneHerzen;offeneHerzen=0;save.herz-=n;zeigPark();save.herz+=n;let k=0;const von={x:innerWidth/2,y:innerHeight*.45};for(let i=0;i<n;i++)flieg('herz',von,mitte($('herz')),46,150+i*170,620,()=>{k++;$('hz').textContent=save.herz-n+k;huepf($('herz'));glocke(i*2);if(k===n){schilder();ersteTipps()}})};

// ---------- Kurze Anleitungen ----------
let locke=-1; // dieses Feld macht beim Hinweis selbst auf sich aufmerksam
const lockt=i=>i===locke&&!busy&&Coach.active()?Math.max(0,Math.sin(uhr*4.4)):0;
const HILFE={laub:'Räum Früchte weg, die auf dem Laub liegen. Dann fliegt es davon.',kiste:'Räum Früchte direkt neben der Kiste weg, dann geht sie auf.',nuss:'Bring die Eicheln ganz nach unten.',ranke:'Räum die Früchte unter den Ranken weg, dann sind sie frei.',kiste2:'Diese Kiste hat ein Schloss. Sie braucht zwei Treffer.',honig:'Honig breitet sich aus, wenn du ihn in Ruhe lässt.',knospe:'Drei Treffer neben der Knospe, dann schwärmen Hummeln aus.',stein:'Ein Stein braucht drei Treffer.',eis:'Räum Früchte direkt neben dem Eis weg, dann schmilzt es.'};
const inFenster=i=>{const r=cv.getBoundingClientRect();return{x:r.left+PX(i),y:r.top+PY(i)}};
function tippsImLevel(t){if(t!==lauf||!S)return;
 if(level===1&&!Coach.seen('park-zug')){const z=K.besterZug(S)||[0,1];tip=z;Coach.run('park-zug',[{id:'zug',tip:'foot',at:()=>S?inFenster(z[0]):null,move:[(z[1]%S.w-z[0]%S.w)*C,((z[1]/S.w|0)-(z[0]/S.w|0))*C],text:'Tausche zwei Früchte. Drei gleiche in einer Reihe verschwinden.'}]);return}
 const a=Object.keys(S.ziel).find(k=>HILFE[k]&&!Coach.seen('park-'+k)),k=VB.some(b=>b&&b.t==='kiste'&&b.hp>1)&&Coach.seen('park-kiste')&&!Coach.seen('park-kiste2')?'kiste2':a;if(!k)return;
 let i=-1;for(let j=0;j<S.n;j++)if(k==='laub'?VL[j]:k==='ranke'?VR[j]:k==='nuss'?S.p[j]&&S.p[j].k==='e':VB[j]&&VB[j].t===(k==='kiste2'?'kiste':k)&&(k!=='kiste2'||VB[j].hp>1)){i=j;break}
 locke=i;Coach.run('park-'+k,[{id:'zug',tip:'foot',at:()=>i>=0&&S?inFenster(i):null,text:HILFE[k]}])}
const STEIN={h:'Eine Rakete! Tippe sie an, dann räumt sie die ganze Reihe.',b:'Eine Knallkugel! Tippe sie an, dann macht sie rundherum Platz.',l:'Eine Hummel! Tippe sie an, dann fliegt sie dorthin, wo du sie brauchst.',r:'Eine Zauberkugel! Tausche sie mit einer Frucht, dann verschwinden alle davon.'};
function neueSteine(){if(Coach.active())return;for(let i=0;i<S.n;i++){const p=S.p[i];if(!p||p.k==='n'||p.k==='e'||S.ranke[i])continue;const k=p.k==='v'?'h':p.k;if(Coach.seen('park-s'+k))continue;locke=i;Coach.run('park-s'+k,[{id:'zug',tip:'foot',at:()=>S?inFenster(i):null,text:p.k==='v'?STEIN.h.replace('Reihe','Spalte'):STEIN[k]}]);return}}

// ---------- Zeichnen ----------
function bild(n,x,y,s,rot=0,sx=1,sy=1,al=1){const i=IMG[n]||hol(n);if(!i.complete||!i.naturalWidth||al<=0)return;g.globalAlpha=al;if(rot||sx!==1||sy!==1){g.save();g.translate(x,y);if(rot)g.rotate(rot);g.scale(sx,sy);g.drawImage(i,-s/2,-s/2,s,s);g.restore()}else g.drawImage(i,x-s/2,y-s/2,s,s);g.globalAlpha=1}
const BK={h:'rakete',v:'rakete',b:'kugel',l:'hummel',r:'zauber',e:'eichel'};
function stein(v){let x=v.x,y=v.y,sx=1,sy=1,s=1,al=v.a,rot=0;
 if(v.rein){const t=(uhr-v.rein)/.32;if(t<0)return;if(t<1){y-=(1-t)*(1-t)*2.2;al=Math.min(1,t*2.5)}else{v.rein=0;v.land=uhr}}
 if(v.bahn){const tk=(uhr-v.b0)/TK,b=v.bahn,e=b[b.length-1];if(tk>=e[2]){x=v.x=e[0];y=v.y=e[1];v.bahn=null;v.a=al=1;v.land=uhr-(tk-e[2])*TK}else{let k=0;while(k<b.length-2&&tk>=b[k+1][2])k++;const p=b[k],q=b[k+1],u=Math.max(0,Math.min(1,(tk-p[2])/(q[2]-p[2]||1)));x=p[0]+(q[0]-p[0])*u;y=p[1]+(q[1]-p[1])*u;if(v.neu)al=tk<b[0][2]?0:Math.min(1,(tk-b[0][2])*1.4)}}
 else if(v.neu&&v.a===1)v.neu=0;
 if(v.zu){const t=Math.min(1,(uhr-v.zu.t0)/(v.zu.d||.17)),u=t*t*(3-2*t);x=v.zu.x0+(v.zu.x-v.zu.x0)*u;y=v.zu.y0+(v.zu.y-v.zu.y0)*u;if(v.zu.oben)s=1+.14*Math.sin(u*Math.PI)}
 if(v.weg){const t=(uhr-v.weg)/.16;if(t>=1)return;s*=t<.35?1+t*.6:1.21*(1-(t-.35)/.65);al*=1-t*.4}
 if(v.land){const t=(uhr-v.land)/.34;if(t<1){const q=Math.sin(t*Math.PI*1.6)*.2*(1-t);sx=1+q;sy=1-q;y+=q*.45}else v.land=0}
 if(v.geb){const t=(uhr-v.geb)/.3;if(t<1)s*=t<.5?.3+t*1.9:1.25-(t-.5)*.5;else v.geb=0}
 const i=Math.round(v.y)*S.w+Math.round(v.x);if(i===wahl&&!v.zu)s*=1.1+Math.sin(uhr*7)*.04;const lo=v.bahn?0:lockt(i);if(lo){s*=1+lo*.2;rot+=Math.sin(uhr*17)*.09*lo}
 if(tip&&!busy&&(tip[0]===i||tip[1]===i)&&!v.bahn){const o=tip[0]===i?tip[1]:tip[0],q=Math.max(0,Math.sin(uhr*3.6))*(Coach.active()?.34:.15);if(o===i)s*=1+q;else{x+=(o%S.w-i%S.w)*q;y+=((o/S.w|0)-(i/S.w|0))*q}}
 let X=X0+(x+.5)*C,Y=Y0+(y+.5)*C;if(!ruhig){const[dx,dy]=FXP.schub(X,Y);X+=dx;Y+=dy}
 if(fw&&!v.zuend&&!v.bahn){const dx=fokus.x-X,dy=fokus.y-Y,d=Math.hypot(dx,dy)||1,q=uhr<fokus.t0+fokus.d?fw*C*.2*fokus.k*Math.exp(-d/(C*1.9)):0;X+=dx/d*q;Y+=dy/d*q}
 if(v.zuend){const t=Math.min(1,(uhr-v.zuend)/(v.zd||ZUEND));s*=t<.35?1-t*.5:.825+(t-.35)*.95;X+=Math.sin(uhr*95)*C*.06*t;Y+=Math.cos(uhr*83)*C*.04*t;const d=C*(1.4+t*1.5);g.globalCompositeOperation='lighter';g.globalAlpha=t*.9;g.drawImage(schein(),X-d/2,Y-d/2,d,d);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
 if(v.prall){const t=Math.min(1,(uhr-v.prall)/.12);s*=1+Math.sin(t*Math.PI*.5)*.2}
 if(v.beb){const t=Math.min(1,(uhr-v.beb)/.25);X+=Math.sin(uhr*80+v.id)*C*.05*t;Y+=Math.cos(uhr*71+v.id)*C*.04*t;s*=1+t*.16}
 if(v.kippel){const t=(uhr-v.kippel)/.7;if(t<1)rot=Math.sin(t*18)*.16*(1-t);else v.kippel=0}
 if(v.k==='n')bild('f'+v.c,X,Y,C*.86*s,rot,sx,sy,al);
 else{const pu=v.k==='e'?1:1+Math.sin(uhr*3.4+v.id)*.035;if(v.k!=='e'){g.globalAlpha=al*.55;g.globalCompositeOperation='lighter';g.drawImage(schein(),X-C*.72,Y-C*.72,C*1.44,C*1.44);g.globalCompositeOperation='source-over';g.globalAlpha=1}
  if(!ruhig&&Math.random()<(v.k==='b'?.16:v.k==='r'?.1:v.k==='l'?0:.09)){const w=v.k==='v'?[0,.42]:v.k==='h'?[-.42,0]:v.k==='b'?[.2,-.36]:[Math.random()-.5,Math.random()-.5];if(v.k==='r')FXP.schein(X+w[0]*C,Y+w[1]*C,C*.6);else FXP.glut(X+w[0]*C,Y+w[1]*C,C*.42)}bild(BK[v.k],X,Y+(v.k==='l'?Math.sin(uhr*5+v.id)*C*.03:0),C*.96*s*pu,v.k==='v'?-Math.PI/2:v.k==='r'?uhr*.5:rot,sx,sy,al)}}
let fw=0,dk=null;function dunkel(){if(dk)return dk;dk=document.createElement('canvas');dk.width=dk.height=256;const x=dk.getContext('2d'),r=x.createRadialGradient(128,128,8,128,128,128);r.addColorStop(0,'rgba(38,20,46,0)');r.addColorStop(.3,'rgba(38,20,46,.75)');r.addColorStop(.6,'rgba(38,20,46,1)');x.fillStyle=r;x.fillRect(0,0,256,256);return dk}
let sch=null;function schein(){if(sch)return sch;sch=document.createElement('canvas');sch.width=sch.height=96;const x=sch.getContext('2d'),r=x.createRadialGradient(48,48,8,48,48,48);r.addColorStop(0,'rgba(255,240,170,.9)');r.addColorStop(1,'rgba(255,210,90,0)');x.fillStyle=r;x.fillRect(0,0,96,96);return sch}
function zeichne(){g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);g.save();if(!ruhig){if(wackel>.2){const mx=X0+C*S.w/2,my=Y0+C*S.h/2;g.translate(mx+Math.sin(uhr*61)*wackel*.55,my+Math.cos(uhr*53)*wackel*.6);g.rotate(Math.sin(uhr*47)*wackel*.0011);g.translate(-mx,-my)}if(stupser>.01){const z=1+stupser*.05,mx=X0+C*S.w/2,my=Y0+C*S.h/2;g.translate(mx,my);g.scale(z,z);g.translate(-mx,-my)}}
 if(hitze>.03){const i=schein(),b=C*S.w*1.75,h=C*S.h*1.6;g.globalAlpha=hitze*.8;g.drawImage(i,X0+C*S.w/2-b/2,Y0+C*S.h/2-h/2,b,h);g.globalAlpha=1}
 g.drawImage(brett,0,0,W,H);
 for(let i=0;i<S.n;i++)if(VL[i]){const x=PX(i),y=PY(i);bild('laub',x,y,C*(1+lockt(i)*.16),0,1,1,.74);if(VL[i]>1)bild('laub',x,y,C*1.05,Math.PI/2)}
 fw=fokusW();const spaet=[];for(const v of V.values()){if(v.zu&&v.zu.oben||v.k!=='n'){spaet.push(v);continue}stein(v)}if(fw){const i=dunkel(),q=C*S.w*2.6;g.save();g.beginPath();g.rect(X0-C*.12,Y0-C*.12,C*(S.w+.24),C*(S.h+.24));g.clip();g.globalAlpha=fw*.5;g.drawImage(i,fokus.x-q/2,fokus.y-q/2,q,q);g.restore()}for(const v of spaet)stein(v);
 for(let i=0;i<S.n;i++){const x=PX(i),y=PY(i);const lo=lockt(i);if(VR[i])bild('ranke',x,y,C*(1.04+lo*.14));const b=VB[i];if(!b)continue;const t=(uhr-b.z)/.3,q=b.z&&t<1?Math.sin(t*Math.PI*3)*(1-t):0;let s=C*(b.t==='eis'||b.t==='kiste'?.95:1);if(b.geb&&uhr-b.geb<.25)s*=(uhr-b.geb)/.25;
  s*=1+lo*.16;if(b.t==='knospe')s*=.82+.09*(3-b.hp);if(b.t==='stein')s*=.8+.066*b.hp;bild(b.t,x+q*C*.06,y,s,q*.09,b.t==='honig'?1+Math.sin(uhr*2+i)*.02:1);
  if(b.t==='kiste'&&b.hp>1)bild('schloss',x+q*C*.06,y,C*.56,q*.2);
  if(b.t==='stein'&&b.hp<3){g.strokeStyle='rgba(30,28,24,.8)';g.lineWidth=C*.045;g.lineJoin='round';g.beginPath();g.moveTo(x-C*.04,y-C*.34);g.lineTo(x+C*.05,y-C*.12);g.lineTo(x-C*.07,y+C*.05);g.lineTo(x+C*.03,y+C*.3);if(b.hp<2){g.moveTo(x-C*.07,y+C*.05);g.lineTo(x-C*.32,y+C*.12);g.moveTo(x+C*.05,y-C*.12);g.lineTo(x+C*.33,y-C*.05)}g.stroke()}}
 g.globalCompositeOperation='lighter';
 for(let k=strahlen.length-1;k>=0;k--){const s=strahlen[k],t=(uhr-s.t0)/s.d;if(t>=1){strahlen.splice(k,1);continue}const al=t<.15?t/.15:1-(t-.15)/.85;
  if(s.k==='h'||s.k==='v'){const len=C*S.w*1.1*Math.min(1,t*3),b=C*.42*(1-t*.6);g.save();g.translate(s.x,s.y);if(s.k==='v')g.rotate(Math.PI/2);const q=g.createLinearGradient(0,-b,0,b);q.addColorStop(0,'rgba(255,190,60,0)');q.addColorStop(.35,`rgba(255,205,90,${al*.7})`);q.addColorStop(.5,`rgba(255,255,235,${al})`);q.addColorStop(.65,`rgba(255,205,90,${al*.7})`);q.addColorStop(1,'rgba(255,190,60,0)');g.fillStyle=q;g.fillRect(-len,-b,2*len,2*b);g.restore()}
  else if(s.k==='x'){const r=s.r*(1-(1-t)*(1-t)),q=g.createRadialGradient(s.x,s.y,r*.2,s.x,s.y,r);q.addColorStop(0,`rgba(255,240,190,${al*.5})`);q.addColorStop(.8,`rgba(255,190,80,${al*.55})`);q.addColorStop(.93,`rgba(255,250,225,${al*.95})`);q.addColorStop(1,'rgba(255,190,80,0)');g.fillStyle=q;g.beginPath();g.arc(s.x,s.y,r,0,7);g.fill()}
  else if(s.k==='r'){g.lineCap='round';s.z.forEach(([x,y],n)=>{const u=Math.max(0,Math.min(1,(uhr-s.t0-n*.03)/.16));if(!u)return;const zk=[];for(let q=1;q<=5;q++){const t=q/5*u,w=q<5?(Math.sin(uhr*47+n*3+q*2.1)+Math.sin(uhr*31+q*4.7+n))*C*.13:0;zk.push([s.x+(x-s.x)*t+w,s.y+(y-s.y)*t-w])}for(const[w,c]of[[C*.16,`rgba(255,215,110,${al*.4})`],[C*.05,`rgba(255,255,240,${al})`]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(s.x,s.y);for(const[a,b]of zk)g.lineTo(a,b);g.stroke()}})}}
 g.globalCompositeOperation='source-over';
 for(const p of teile){g.globalAlpha=1-p.t/p.d;g.fillStyle=p.c;g.beginPath();g.arc(p.x,p.y,p.s*(1-p.t/p.d*.5),0,7);g.fill()}g.globalAlpha=1;
 for(let k=fluege.length-1;k>=0;k--){const f=fluege[k],t=(uhr-f.t0)/f.d;if(t>=1){fluege.splice(k,1);if(f.fn)f.fn();continue}if(t<0)continue;
  if(f.rak){const e=(uhr-f.t0)/(.055*ZT)*C,X=f.x0+(f.k==='h'?f.s*e:0),Y=f.y0+(f.k==='v'?f.s*e:0),w=f.k==='h'?(f.s>0?0:Math.PI):f.s*Math.PI/2;if(X<-C||Y<-C||X>W+C||Y>H+C)continue;const q=FXP.bilder().schweif;g.save();g.translate(X,Y);g.rotate(w);g.globalCompositeOperation='lighter';g.drawImage(q,-C*2.9,-C*.45,C*2.8,C*.9);g.restore();bild('rakete',X,Y,C*1.05,w);if(Math.random()<.7)FXP.qualm(X,Y,C);FXP.glut(X-Math.cos(w)*C*.4,Y-Math.sin(w)*C*.4,C*.8);continue}
  const u=f.biene?t*t*(3-2*t):t*t*(2.2-1.2*t),x=f.x0+(f.x1-f.x0)*u+(f.biene?Math.sin(t*9)*C*.35*(1-t):0),y=f.y0+(f.y1-f.y0)*u-Math.sin(t*Math.PI)*C*(f.biene?1.3:.5);if(f.mit)bild(f.mit,x,y+C*.4,C*.7);bild(f.b,x,y,f.g*(f.biene?1.15:1-t*.35),f.biene?0:t*.6,f.biene&&f.x1>f.x0?-1:1);if(Math.random()<(f.biene?.6:.35))FXP.schein(x,y,C*(f.biene?.55:.4))}
 FXP.zeichne(g);g.restore()}
let raf=0,last=0;
function takt(t){raf=0;if(ansicht!=='spiel'||!S)return;if(document.hidden||window.LevelMap&&LevelMap.isOpen){last=0;raf=requestAnimationFrame(takt);return}
 const echt=last?(t-last)/1000:0,roh=Math.min(.05,echt)*tempo;last=t;const dt=roh;FXP.schritt(dt,echt);stupser*=Math.pow(.0008,roh);hitze*=Math.pow(busy?.6:.12,roh);uhr+=dt;for(let r=0;r<4;r++){const f=plan.filter(p=>p.t<=uhr);if(!f.length)break;plan=plan.filter(p=>p.t>uhr);f.sort((a,b)=>a.t-b.t).forEach(p=>p.fn())}
 if(!S||ansicht!=='spiel')return;for(let i=teile.length-1;i>=0;i--){const p=teile[i];p.t+=dt;if(p.t>=p.d){teile.splice(i,1);continue}p.vy+=420*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}wackel*=Math.pow(.008,dt);
 if(!busy&&!ende&&!ruhig&&(funkelT-=dt)<0){funkelT=.5+Math.random()*.9;const A=[...V.values()],v=A[Math.random()*A.length|0];if(v&&!v.zu&&!v.bahn){if(Math.random()<.5)v.kippel=uhr;else FXP.schein(X0+(v.x+.62)*C,Y0+(v.y+.3)*C,C*.8)}}
 if(!busy&&!ende&&!Coach.active()){still+=dt;if(still>5&&!tip)tip=K.besterZug(S)}
 zeichne();raf=requestAnimationFrame(takt)}
const starte=()=>{last=0;if(!raf)raf=requestAnimationFrame(takt)};

// ---------- Eingabe ----------
let zieh=null;const feld=e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left-X0)/C,y=(e.clientY-r.top-Y0)/C;if(!S||x<-.3||y<-.3||x>=S.w+.3||y>=S.h+.3)return-1;const i=Math.max(0,Math.min(S.h-1,y|0))*S.w+Math.max(0,Math.min(S.w-1,x|0));return S.da[i]?i:-1};
cv.addEventListener('pointerdown',e=>{if(ende){tempo=5;return}if(zieh)return;const i=feld(e);if(i<0){wahl=-1;return}zieh={i,x:e.clientX,y:e.clientY,id:e.pointerId};try{cv.setPointerCapture(e.pointerId)}catch(_){}still=0;tip=null});
cv.addEventListener('pointermove',e=>{if(!zieh||e.pointerId!==zieh.id)return;const dx=e.clientX-zieh.x,dy=e.clientY-zieh.y;if(Math.max(Math.abs(dx),Math.abs(dy))<Math.max(10,C*.32))return;const i=zieh.i,x=i%S.w,y=i/S.w|0,q=Math.abs(dx)>Math.abs(dy),nx=x+(q?Math.sign(dx):0),ny=y+(q?0:Math.sign(dy));zieh=null;wahl=-1;if(nx<0||ny<0||nx>=S.w||ny>=S.h||!S.da[ny*S.w+nx])return;zug(i,ny*S.w+nx)});
cv.addEventListener('pointerup',e=>{if(!zieh||e.pointerId!==zieh.id)return;const i=zieh.i;zieh=null;if(!S||ende)return;if(wahl>=0&&wahl!==i&&S.nb(wahl,i)){const w=wahl;wahl=-1;zug(w,i);return}
 if(S.frei(i)&&!'ne'.includes(S.p[i].k)){zug(i,i);return}if(busy)return;if(S.bl[i]||!S.frei(i)){if(VB[i])VB[i].z=uhr;wahl=-1;return}wahl=wahl===i?-1:i;Sound.play('tap')});
cv.addEventListener('pointercancel',()=>{zieh=null});

// ---------- Wege ----------
const welten=()=>[...GEB.map((w,k)=>({name:w.name,from:k*20+1,to:k*20+20,color:['#4f7a34','#2f7f86','#5f8a3a','#b5782e','#4a78a8','#2f7a4a'][k],bg:A+'land'+(k+1)+'.webp'})),{name:'Großer Park',from:FESTE+1,to:1e9,color:'#4f7a34',bgs:[1,2,3,4,5,6].map(k=>A+'land'+k+'.webp')}];
function karte(){LevelMap.open({title:'Levelkarte',worlds:welten(),stars:n=>save.stars[n]||0,max:save.max,current:save.max,totalStars:FESTE*3,special:n=>n<=FESTE&&n%10===0?{kind:'boss'}:null,onPick:n=>lade(n),onBack:()=>{if(ansicht==='park')zeigPark()},onClose:()=>{}})}
const THEMEN=['','laub','kiste','nuss','ranke','honig','knospe','stein','eis'];
function frei(){const f=save.fp||{};return{thema:THEMEN[f.ziel||0],rein:1,w:[6,7,8][f.gr??1],h:[7,8,9][f.gr??1],farben:[4,5,6][f.fa??1]}}
function oeffneFrei(){FreePlay.open({map:karte,title:'Freies Spiel',intro:'Stell dir dein Level selbst zusammen.',value:save.fp,groups:[
 {id:'ziel',label:'Aufgabe',choices:[['Früchte','f0'],['Laub','laub'],['Kisten','kiste'],['Eicheln','eichel'],['Ranken','ranke'],['Honig','honig'],['Knospen','knospe'],['Steine','stein'],['Eis','eis']].map(([t],v)=>({v,t})),def:0},
 {id:'fa',label:'Früchtesorten',choices:[{v:0,t:'Vier'},{v:1,t:'Fünf'},{v:2,t:'Sechs'}],def:1},{id:'gr',label:'Spielfeld',choices:[{v:0,t:'Klein'},{v:1,t:'Mittel'},{v:2,t:'Groß'}],def:1},{id:'sch',label:'Schwierigkeit',choices:[{v:0,t:'Leicht'},{v:1,t:'Mittel'},{v:2,t:'Schwer'}],def:1}],
 onStart:v=>{save.fp=v;Sound.play('tap');lade(FREI+1+(Math.random()*9e6|0))},onClose:()=>zeigPark()})}
$('los').onclick=()=>{if(baut)return;Sound.play('tap');Coach.did('los');lade(ruhend?ruhend.n:save.max)};
$('wkarte').onclick=()=>{Sound.play('tap');karte()};$('wtiere').onclick=()=>{Sound.play('tap');zeigTiere()};$('wtag').onclick=()=>{Sound.play('tap');lade(TAG+heute())};$('wfrei').onclick=()=>{Sound.play('tap');oeffneFrei()};
$('back').onclick=()=>{if(ansicht==='spiel'){Sound.play('tap');zeigPark();return}store();if(parent!==window)parent.postMessage('spielkiste:home','*');else location.href='../index.html'};
Zurueck.an({tiefe:()=>Hilfe.isOpen||ansicht==='spiel'||LevelMap.isOpen||!$('tiere').hidden||!$('schau').hidden?2:1,schritt:()=>{const b=[...document.querySelectorAll('.lm:not(.lm-out) .lm-back,.hilfe:not(.gs-out) .lm-back')].pop();(b||(!$('tier').hidden?$('tback'):!$('tiere').hidden?$('tzu'):!$('schau').hidden?$('sback'):$('back'))).click()}});
Sound.button($('snd'));Sound.song({bpm:84,mel:[72,0,76,79,0,76,74,0,71,0,74,77,0,74,72,0,69,0,72,76,0,72,71,0,67,71,74,0,72,0,0,0],bass:[48,55,43,50,45,52,43,48]});
// Anleitung zum Nachschlagen: kurze Aufnahmen aus dem echten Spiel
const NACHLESEN=(()=>{const f=(n,t,film)=>({n,t,film:'../art/hilfe/park-'+film+'.webp'});return[
 f('Tauschen','Tausche zwei Früchte. Drei gleiche in einer Reihe verschwinden.','tausch'),
 f('Aufgabe','Oben steht, was du sammeln sollst und wie viele Züge du noch hast.','ziel'),
 f('Tiere helfen','Sammle die Frucht, die dein Tier mag. Ist der Balken voll, tipp es an.','helfer2'),
 f('Fünf Züge dazu','Reichen die Züge nicht, bekommst du einmal im Level fünf neue.','zuege'),
 f('Herzen','Bleiben Züge übrig, gibt es mehr Sterne. Jeder neue Stern bringt ein Herz.','herzen'),
 {ueber:'Dein Park'},
 f('Bauen','Tipp auf einen Hammer. Deine Herzen bezahlen, was dort gebaut wird.','bauen'),
 f('Füttern','Tipp ein Tier im Park an und gib ihm sein Futter. Dann hilft es dir schneller.','futter'),
 f('Tierteam','Unter „Tiere“ suchst du aus, wer dir im Level hilft. Später haben bis zu drei Tiere Platz.','team'),
 f('Antippen','Tiere und Besucher freuen sich, wenn du sie antippst.','tippen'),
 f('Zuschauen','Lehn dich zurück und schau zu. Manchmal passiert etwas Besonderes.','schau2'),
 f('Fotoalbum','Jeder besondere Moment kommt als Foto ins Album und bringt dir ein Herz.','album'),
 f('Spazieren','Halte den Finger auf den Weg, dann läufst du dorthin.','spazieren'),
 f('Schmücken','Stell Bänke, Laternen und Blumen auf. Für jedes Bauwerk bekommst du drei Stücke.','schmuck'),
 {ueber:'Besondere Steine'},
 f('Rakete','Vier in einer Reihe. Tipp sie an, dann räumt sie eine ganze Reihe oder Spalte.','rakete'),
 f('Hummel','Vier im Viereck. Tipp sie an, dann fliegt sie dorthin, wo du sie brauchst.','hummel'),
 f('Knallkugel','Fünf über Eck. Tipp sie an, dann macht sie rundherum Platz.','kugel'),
 f('Zauberkugel','Fünf in einer Reihe. Tausche sie mit einer Frucht, dann verschwinden alle davon.','zauber'),
 f('Zwei zusammen','Tausche zwei besondere Steine miteinander, dann kracht es richtig.','doppelt'),
 {ueber:'Was im Weg liegt'},
 f('Kiste','Räum Früchte direkt daneben weg, dann geht sie auf. Mit Schloss braucht sie zwei Treffer.','kiste'),
 f('Eis','Räum Früchte direkt daneben weg, dann schmilzt es.','eis'),
 f('Stein','Er braucht drei Treffer.','stein'),
 f('Knospe','Nach drei Treffern schwärmen Hummeln aus.','knospe'),
 f('Laub','Räum die Früchte weg, die darauf liegen.','laub'),
 f('Ranken','Sie halten Früchte fest, bis du sie darunter wegräumst.','ranke'),
 f('Eicheln','Bring sie ganz nach unten.','nuss'),
 f('Honig','Er breitet sich aus, wenn du ihn in Ruhe lässt.','honig')]})();
$('philfe').onclick=()=>{if(baut)return;Sound.play('tap');futterWeg();Hilfe.open({bg:lichtung(levelGebiet(save.max)).slice(4,-1),hoch:1.093,teile:NACHLESEN})};
let rz=0;addEventListener('resize',()=>{cancelAnimationFrame(rz);rz=requestAnimationFrame(()=>{if(ansicht==='park')masse();else masseS()})});
addEventListener('visibilitychange',()=>{last=0});
gebiet=jetzt();starteWelt();
if(!welt.flach&&welt.leben){Schau=ParkSchau({$,A,still:()=>Coach.stop(),antippen,GEB,save,store,welt:()=>welt,hinweis,herz:()=>{zeigHerz();huepf($('herz'))},ruhe:()=>!baut&&ansicht==='park'&&!document.querySelector('.overlay:not([hidden]),.co-tip:not([hidden]):not(#hinw)')&&!Alma.spricht,zurueck:()=>{schilder();titel();knoepfe()}});Schau.anbinden();if(welt.alltag)welt.alltag.an=art=>{const T=Alma.TEXT.alltag[art];if(T&&!save.alma['a-'+art]&&save.alma.hallo&&!baut&&ansicht==='park'&&!Schau.modus&&!verdeckt()&&!Alma.spricht&&!document.querySelector('.overlay:not([hidden])'))einmal('a-'+art,T)}}
zeigPark();wraf=requestAnimationFrame(weltTakt);
if(location.hash==='#test')window.__park={lade,V:()=>V,zeigPark,zeigTier,zeigTiere,get S(){return S},get L(){return L},get busy(){return busy},get ende(){return ende},save,store,zug,helfe,get C(){return C},slots:()=>slots,ladeSlot,K,tempo:v=>tempo=v,baue,get welt(){return welt},get Schau(){return Schau},get baut(){return baut},GEB,inFenster};
})();
