// Bienenhof in 3D: Regeln ohne Bild und Ton. Läuft im Browser (BienenCore) und in Node (Rechenspieler).
// Ein ruhiges Aufbauspiel mit einem Handgriff: Zwei gleiche Beete zusammengeschoben ergeben die nächste, schönere Blume,
// zwei gleiche Bienenstöcke einen größeren. Die Bienen sammeln von allein, volle Stöcke verkaufen ihren Honig selbst.
// Wer einen vollen Stock antippt, bekommt das Doppelte. Nichts kann falsch sein, nichts geht verloren.
(function(root){
'use strict';
// ---------- Das Land: fünf Gebiete, jedes mit eigenen Dingen zum Zusammenschieben ----------
// ding = die Reihe der Beete, je zwei gleiche ergeben das nächste. GEBAUT = so viele Gebiete sind spielbar
const GEBIETE=[
 {id:'imkerei',a:'Die',n:'Imkerei',ding:{klee:'Klee',raps:'Raps',heide:'Heide',korn:'Kornblume',lav:'Lavendel',krokus:'Krokus',mohn:'Mohn',apfel:'Apfelbaum',sonne:'Sonnenblume',stern:'Sternblume'}},
 {id:'wald',a:'Der',n:'Wald',ding:{moos:'Moos',farn:'Farn',erdbeer:'Walderdbeere',pilz:'Fliegenpilz',glocke:'Glockenblume',heidel:'Heidelbeere',finger:'Fingerhut',birke:'Birke',tanne:'Tanne',eiche:'Goldeiche',leucht:'Leuchtpilz',zauber:'Zauberbaum'}},
 {id:'hof',a:'Der',n:'Bauernhof',ding:{salat:'Salat',moehre:'Möhren',weizen:'Weizen',tomate:'Tomaten',kohl:'Rotkohl',mais:'Mais',melone:'Melonen',birne:'Birnbaum',kirsche:'Kirschbaum',riese:'Riesenkürbis',bunt:'Buntmais',goldapfel:'Goldapfel'}},
 {id:'wein',a:'Der',n:'Weinberg',ding:{thymian:'Thymian',ringel:'Ringelblume',rose:'Rose',arti:'Artischocke',feige:'Feigenbaum',olive:'Olivenbaum',zitrone:'Zitronenbaum',weiss:'Weiße Trauben',blau:'Blaue Trauben',goldt:'Goldtrauben',granat:'Granatapfel',blauregen:'Blauregen'}},
 {id:'alm',a:'Die',n:'Bergalm',ding:{zahn:'Löwenzahn',enzian:'Enzian',alpen:'Alpenrose',distel:'Silberdistel',glocken:'Schneeglöckchen',preisel:'Preiselbeere',edel:'Edelweiß',laerche:'Lärche',zirbe:'Zirbe',kristall:'Kristallblume',eisrose:'Eisrose',polar:'Polarstern'}}],GEBAUT=5;
// Je Gebiet acht Bienenstöcke, jeder mit eigenem Namen und eigener Form, alle etwa gleich groß
const STOCKN=[['Strohkorb','Holzkiste','Bunter Kasten','Bienenhäuschen','Doppelhaus','Blütenpavillon','Bienenturm','Honigschloss'],
 ['Baumstumpf','Moosstamm','Pilzhaus','Zapfenhaus','Eichelhaus','Eulenbaum','Baumhaus','Goldpilz'],
 ['Strohballen','Strohhaus','Rote Scheune','Bauwagen','Kürbishaus','Taubenhaus','Silo','Windmühle'],
 ['Tonkrug','Weinfass','Fasshaus','Korbflasche','Doppelfass','Traubenhaus','Rankenturm','Goldkelch'],
 ['Milchkanne','Holzbottich','Almhütte','Käserad','Kuhglocke','Schneehaus','Glockenturm','Gipfelschloss']];
// Ab dem zweiten Tal wachsen in jedem Gebiet am Ende der Reihe zwei Pflanzen, die es nur in diesem Tal gibt
const TALP={bluete:{kirschb:'Kirschblüte',pfingst:'Pfingstrose'},herbst:{ahorn:'Ahorn',laterne:'Lampionblume'},winter:{christ:'Christrose',frost:'Frostblume'},mond:{mondb:'Mondblume',nacht:'Nachtkerze'},abend:{feuer:'Feuerlilie',flamme:'Flammenbaum'}};
const dinge=(tal,g)=>Object.assign({},GEBIETE[g].ding,tal>1?TALP[talArt(tal).id]:null);
// So viele Beete hat das Gebiet, das gerade offen liegt
let STUFEN=10;
// ---------- Der Honigbaum: je Gebiet drei Äste, die für immer und überall gelten. c = Preis im Maß des Gebiets ----------
const BAUM=[
 {id:'flink',g:0,c:900,n:'Flinke Bienen',t:'Die Gläser füllen sich viel schneller.'},
 {id:'saat',g:0,c:9000,n:'Zwei auf einmal',t:'Du bekommst zwei Beete zum Preis von einem.'},
 {id:'rosa',g:0,c:70000,n:'Rosa hilft',t:'Rosa leert volle Gläser für dich. Es gibt immer doppelt Taler.'},
 {id:'holz',g:1,c:1500,n:'Eichenstöcke',t:'Alle Stöcke bringen doppelt so viele Taler.'},
 {id:'gold',g:1,c:12000,n:'Goldene Biene',t:'Ab und zu fliegt sie vorbei. Tipp sie an, dann regnet es Taler.'},
 {id:'ordnung',g:1,c:90000,n:'Rosa räumt auf',t:'Rosa schiebt gleiche Beete für dich zusammen.'},
 {id:'wind',g:2,c:1500,n:'Rückenwind',t:'Der Wind bringt viel öfter ein Beet vorbei.'},
 {id:'markt',g:2,c:15000,n:'Marktstand',t:'Alle Stöcke bringen doppelt so viele Taler.'},
 {id:'nacht',g:2,c:90000,n:'Lange Nächte',t:'Deine Bienen arbeiten acht Stunden weiter, wenn du weg bist.'},
 {id:'keller',g:3,c:1500,n:'Honigwein',t:'Alle Stöcke bringen doppelt so viele Taler.'},
 {id:'duenger',g:3,c:15000,n:'Fette Erde',t:'Neue Beete sind gleich eine Stufe weiter.'},
 {id:'schwarm',g:3,c:90000,n:'Goldener Schwarm',t:'Die goldene Biene kommt doppelt so oft.'},
 {id:'flink2',g:4,c:1500,n:'Bergluft',t:'Die Gläser füllen sich noch schneller.'},
 {id:'gipfel',g:4,c:15000,n:'Gipfelhonig',t:'Alle Stöcke bringen doppelt so viele Taler.'},
 {id:'quelle',g:4,c:90000,n:'Bergquelle',t:'Neue Beete sind noch eine Stufe weiter.'}];
// ---------- Die Täler: jedes hat seine Stimmung, und ab dem zweiten wartet dort ein Tier, das für immer mitkommt und von allein hilft ----------
const TALE=[{id:'sommer',n:'Sommertal'},
 {id:'bluete',n:'Blütental',tier:'hummel',w:'Hummel',a:'die Hummel',t:'Sie lässt kleine Beete von allein wachsen.'},
 {id:'herbst',n:'Herbsttal',tier:'igel',w:'Igel',a:'der Igel',t:'Neues Land kostet mit ihm nur die Hälfte.'},
 {id:'winter',n:'Wintertal',tier:'hase',w:'Schneehase',a:'der Schneehase',t:'Er bringt Geschenke, die deine Bienen kurz viel schneller machen.'},
 {id:'mond',n:'Mondtal',tier:'eule',w:'Eule',a:'die Eule',t:'Bist du weg, verdienst du mit ihr doppelt so viel.'},
 {id:'abend',n:'Abendtal',tier:'fuchs',w:'Fuchs',a:'der Fuchs',t:'Mit ihm bringt jedes fünfte Glas fünfmal so viel.'}];
const talArt=t=>TALE[(t-1)%TALE.length],// Wie viel ein Tier schon kann: 0 noch nicht da, 1 dabei, und mit jeder weiteren Runde durch seine Jahreszeit eins mehr
 hilft=(s,tier)=>{const i=TALE.findIndex(a=>a.tier===tier);return i>0&&s.tal>i?1+Math.floor((s.tal-1-i)/TALE.length):0};
// ---------- Das große Bauwerk: ab dem zweiten Tal entsteht in jedem Tal eines, in zehn Etappen, zwei je Gebiet. Erst wenn es steht, geht es weiter ----------
const WUNDER={sommer:{n:'Honigbrunnen',a:'der',e:['Steinplatz','Becken','Säule','Schale','Honigkrone','Laternen','Blumenbeete','Bänke','Bienenstatuen','Goldene Biene']},
 bluete:{n:'Rosenschloss',a:'das',e:['Schlossplatz','Saal','Linker Turm','Rechter Turm','Rosentor','Hoher Turm','Rosengarten','Kirschbäume','Fahnen','Goldene Rose']},
 herbst:{n:'Große Mühle',a:'die',e:['Fundament','Mahlstube','Mühlenturm','Haube','Flügel','Kornspeicher','Wasserrad','Kürbisgarten','Ahornbäume','Goldener Wetterhahn']},
 winter:{n:'Eispalast',a:'der',e:['Eisfläche','Eingangshalle','Linker Turm','Rechter Turm','Eistreppe','Hoher Turm','Eiskristalle','Schneetannen','Lichter','Goldener Schneestern']},
 mond:{n:'Sternwarte',a:'die',e:['Hügel','Rundbau','Treppe','Turm','Kuppel','Fernrohr','Mondgarten','Laternen','Kleine Kuppeln','Goldener Mond']},
 abend:{n:'Ballonhafen',a:'der',e:['Festplatz','Turm','Landesteg','Korb','Großer Ballon','Marktzelte','Wimpel','Zweiter Ballon','Feuerschalen','Goldene Sonne']}};
const ETAPPEN=10,hatW=s=>s.tal>1&&s.alt!==s.tal,wunder=s=>WUNDER[talArt(s.tal).id];
const hat=(s,id)=>!!(s.baum&&s.baum[id]);
// Alle je verdienten Taler (life) zählen für die Bestenliste. Ausgeben, Neuanfang und ein neues Tal ändern daran nichts
const gib=(s,n)=>{s.t+=n;s.life=(s.life||0)+n};
// So viel ist in einem Gebiet alles wert: Einnahmen und Preise wachsen gemeinsam, spätere Gebiete dauern länger
const MASS=[1,2e4,4e8,8e12,1.6e17],ZEIT=[1,150,1500,8000,40000];
// weit 0 bis 1: Der Anfang eines Gebiets geht flott, erst sein Ende dauert
// Das erste Tal bleibt flott und dauert gut eine Stunde. Danach dehnt sich jedes Gebiet zu seinem Ende hin, damit die sechs Täler zusammen gut einen Monat bei einer Stunde am Tag tragen (Zehnerpotenzen je Tal und Gebiet, abgestimmt mit plan/bienen-tests/schieben/dehnen.js)
const DEHN=[[1.6,1.6,1.6,1.6,1.6],[4.81,4.81,4.81,4.81,4.81],[4.88,4.88,4.88,4.88,4.88],[6.94,6.94,6.94,6.94,6.94],[7.81,7.81,7.81,7.81,7.81],[8.19,8.19,8.19,8.19,8.19],[7.38,7.38,7.38,7.38,7.38],[7.88,7.88,7.88,7.88,7.88]],dehn=(s,g)=>s.alt===s.tal?0:DEHN[Math.min(s.tal,DEHN.length)-1][g];
const mass=(s,weit,g=s.g)=>MASS[g]*Math.pow(ZEIT[g],weit)*Math.pow(3.4,Math.min(s.tal,8)-1)*Math.pow(4.4,Math.max(0,s.tal-8))*Math.pow(10,dehn(s,g)*Math.pow(weit,s.tal<2&&!g?1:.3));// Die ersten Minuten bleiben so flott wie immer, erst gegen Ende der Imkerei wird gestreckt
// ---------- Schmetterlinge: Ab und zu landet einer auf einem Beet. Angetippt kommt er in die Sammlung. Je Gebiet drei häufige, zwei seltene und ein goldener ----------
const FALTER=[['zitronen','Zitronenfalter'],['weissling','Kohlweißling'],['fuchsf','Kleiner Fuchs'],['pfau','Tagpfauenauge'],['admiral','Admiral'],['sonnenf','Sonnenfalter'],
 ['brett','Waldbrettspiel'],['cfalter','C-Falter'],['kaiser','Kaisermantel'],['trauer','Trauermantel'],['schiller','Schillerfalter'],['laubgold','Laubgoldfalter'],
 ['distelf','Distelfalter'],['schach','Schachbrett'],['blaeuling','Bläuling'],['schwalbe','Schwalbenschwanz'],['feuerf','Feuerfalter'],['kornf','Korngoldfalter'],
 ['aurora','Aurorafalter'],['ochsen','Ochsenauge'],['landk','Landkärtchen'],['segel','Segelfalter'],['schwaermer','Weinschwärmer'],['traubenf','Traubengoldfalter'],
 ['mohren','Mohrenfalter'],['gelbling','Alpengelbling'],['silberb','Silberbläuling'],['apollo','Apollofalter'],['eisv','Eisvogel'],['gipfelf','Gipfelgoldfalter']].map(([id,n],i)=>({id,n,g:Math.floor(i/6),r:[0,0,0,1,1,2][i%6]}));
const falterDa=s=>FALTER.filter(f=>s.falt&&s.falt[f.id]).length,falterSatz=(s,g)=>FALTER.every(f=>f.g!==g||s.falt&&s.falt[f.id]),falterBonus=s=>1+falterDa(s)*.02+[0,1,2,3,4].filter(g=>falterSatz(s,g)).length*.1;
// Welcher kommt: Seltene sind selten, noch unbekannte etwas häufiger. sel = nur seltene oder goldene (aus dem Korb)
function falterWahl(s,R=Math.random,sel){const L=FALTER.filter(f=>f.g===s.g&&(!sel||f.r)).map(f=>[f,[10,2.6,.7][f.r]*(s.falt[f.id]?1:2.4)]);let x=R()*L.reduce((a,q)=>a+q[1],0);for(const[f,w]of L)if((x-=w)<=0)return f;return L[0][0]}
function fangen(s,f){const neu=!s.falt[f.id];s.falt[f.id]=(s.falt[f.id]||0)+1;const t=Math.max(5,Math.round(jeSek(s)*[15,40,120][f.r]*(neu?2:1)));gib(s,t);return{f,neu,t,satz:neu&&falterSatz(s,f.g)}}
// ---------- Neues kommt einzeln: Korb, Honigbaum, Falter und Rosas Wünsche tauchen der Reihe nach auf, dazwischen liegt mindestens eine Minute ----------
const NEUES=[['korb',s=>s.schub>2],['baum',s=>s.t>=preisA(s,BAUM[0])||s.baum.flink],['falter',s=>s.schub>11],['wunsch',s=>s.best>4||s.auf>1]],PAUSE=60;
function neues(s,w,dt){s.sp=(s.sp||0)+dt;if(s.da.t!=null&&s.sp-s.da.t<PAUSE)return;const n=NEUES.find(([k,f])=>!s.da[k]&&f(s));if(n){s.da[n[0]]=1;s.da.t=s.sp;if(n[0]==='falter')w.fal=90}}
// ---------- Der Überraschungskorb: Jedes Zusammenschieben legt etwas hinein. Voll wartet er, bis man ihn öffnet, höchstens drei auf Vorrat ----------
const korbZ=s=>[4,9,14,18,20][s.kz]||24,KORB=[['regen',34],['taler',20],['blume',20],['turbo',14],['falter',12]];
function korbPlus(s,n=1){if(s.kr>=3||!s.da.korb)return;if((s.kn+=n)>=korbZ(s)){s.kn=0;s.kr++;s.kz++}}
function korbAuf(s,w,R=Math.random){if(!s.kr)return null;s.kr--;const F=frei(s),kann={regen:F.length>=4,taler:1,blume:F.length>0&&s.best>3,turbo:1,falter:s.tips&&s.schub>14};
 const L=KORB.filter(([k])=>kann[k]&&k!==s.kl);let x=R()*L.reduce((a,q)=>a+q[1],0),art=L[0][0];if(s.ko||!kann.regen)for(const[k,g]of L)if((x-=g)<=0){art=k;break}s.ko=(s.ko||0)+1;s.kl=art;
 const o={art};if(art==='regen'){o.L=[];for(let n=Math.min(10,F.length);n--;){const i=nah(s,K.stock);if(i==null)break;s.feld[i]={b:saat(s)};o.L.push(i)}}
 else if(art==='blume'){const i=nah(s,K.stock);s.feld[i]={b:Math.max(saat(s),s.best-1)};o.i=i}
 else if(art==='taler'){o.t=Math.max(20,Math.round((jeSek(s)+neben(s))*60));gib(s,o.t)}
 else if(art==='turbo')w.turbo=Math.max(w.turbo,25);else Object.assign(o,fangen(s,falterWahl(s,R,1)));return o}
// ---------- Rosas Wünsche: kleine Ziele nebenbei. Man schiebt sowieso zusammen, irgendwann ist der Wunsch erfüllt ----------
function wunsch(s){if(!s.da.wunsch||s.auf<2&&s.tal<2&&s.best<5)return null;const a=saat(s);if(!s.bitte||s.bitte.l<=a){const k=1+(s.schub+(s.bitten||0)*5)%3,l=Math.min(STUFEN,s.best,a+k);if(l<=a)return s.bitte=null;s.bitte={l,n:0,z:[8,5,3][l-a-1]}}return s.bitte}
const wunschWert=s=>Math.max(60,Math.round(jeSek(s)*75));
// ---------- Goldwaben: Wer neu anfängt, bekommt sie für alles Land, das offen war. Sie fließen in Ausbaupfade, die immer weitergehen. Baum, Album und Bauwerk bleiben ----------
const PFADE=[{id:'honig',n:'Süßer Honig',t:'Alle Stöcke bringen für immer zusätzliche Taler.',w:l=>'×'+Math.pow(1.1,l).toLocaleString('de-DE',{maximumFractionDigits:l<9?2:l<24?1:0}),c:1,q:1.185},
 {id:'land',n:'Günstiges Land',t:'Land und Bauwerke kosten für immer weniger.',w:l=>'−'+Math.round(100-100*Math.pow(.94,l))+' %',c:1,q:1.205},
 {id:'saat',n:'Frühe Blüte',t:'In jedem Gebiet beginnst du gleich mit schöneren Blumen.',w:l=>'Stufe '+(1+l),c:3,q:2.6,max:6},
 {id:'nacht',n:'Fleißige Nacht',t:'Deine Bienen verdienen für dich, auch wenn du weg bist.',w:l=>'+'+l*10+' %',c:1,q:1.225}];
const pfad=(s,id)=>s.pf[id]||0,preisP=(s,p)=>p.max&&pfad(s,p.id)>=p.max?null:Math.ceil(p.c*Math.pow(p.q,pfad(s,p.id)));
function kaufP(s,id){const p=PFADE.find(p=>p.id===id),c=p&&preisP(s,p);if(c==null||s.wa<c)return false;s.wa-=c;s.pf[id]=pfad(s,id)+1;return true}
// Je weiter das Land offen war, desto schneller wächst der Ertrag. Früh neu anfangen lohnt sich also nie auf Dauer
const weit=s=>{const h=s.g===s.auf-1?s:s.hoefe[s.auf-1];return s.auf-1+((h?h.land:1)-1)/(STUECK.length-1)},waben=s=>s.auf<3?0:Math.floor(1.6*Math.pow(2,weit(s)-1)*Math.pow(1.7,s.tal-1));
const anfang=s=>{const l=pfad(s,'saat'),h=hof();if(l){h.best=1+l;for(const f of h.feld)if(f&&f.b)f.b=Math.max(1,l)}return h};
// Ab dem dritten Tal ist ein Neuanfang der schnellere Weg, sobald die Waben spürbar helfen. Darauf weist das Spiel hin, frei wählen darf man ihn ab dem Bauernhof
const lohnt=s=>s.tal>2&&!reif(s)&&waben(s)>=Math.max(8,s.wg*.2);
function neuAnfang(s){const n=waben(s);if(!n)return 0;s.wa+=n;s.wg+=n;s.neu=(s.neu||0)+1;s.t=0;s.auf=1;s.hoefe=[];s.g=0;s.bitte=null;ort(s.tal,0);s.ei=s.eit=0;Object.assign(s,anfang(s));return n}
// ---------- Das Album: jedes Mal, wenn etwas durch Zusammenschieben entsteht, zählt es. Dafür gibt es bis zu fünf Sterne, die für immer helfen ----------
const STERNE=[1,8,30,100,300],sterne=(s,k)=>{const n=s.album[k]||0;return STERNE.filter(z=>n>=z).length},alleSterne=s=>Object.keys(s.album).reduce((g,k)=>g+sterne(s,k),0);
const STOCKB=['stock','klotz','kate','fass','alm'];
// ---------- Das Tal: Reihen mit abwechselnd sechs und fünf Feldern ----------
const B=150,H=130,REIHEN=9,FELD=[];for(let r=0;r<REIHEN;r++)for(let c=0;c<6-r%2;c++)FELD.push({r,c,x:(c-2.5+r%2*.5)*B,y:(r-4)*H});
const N=FELD.length,NB=FELD.map(a=>FELD.map((b,i)=>i).filter(i=>{const d=Math.hypot(a.x-FELD[i].x,a.y-FELD[i].y);return d>1&&d<B*1.1}));
// Danach rückt jedes Feld ein wenig aus der Reihe, damit das Tal gewachsen aussieht
FELD.forEach((f,i)=>{f.x+=Math.sin(i*12.7)*11;f.y+=Math.sin(i*7.3+2)*9});
// Karte aus einer Zahl: Bach von links nach rechts, alte Bäume, Felsen. art: '' frei, bach, baum, fels
function karte(nr){let q=nr*7919+13;const R=()=>(q=q*16807%2147483647)/2147483647;R();R();
 for(let versuch=0;versuch<400;versuch++){const art=FELD.map(()=>'');const r0=nr===1?3:2+Math.floor(R()*4);let i=FELD.findIndex(f=>f.c===0&&f.r===r0);const lauf=[i];
  for(;;){art[i]='bach';const W=NB[i].filter(j=>FELD[j].x>FELD[i].x&&!art[j]&&FELD[j].r>0&&FELD[j].r<REIHEN-1);if(!W.length)break;const g=W.filter(j=>FELD[j].r===FELD[i].r);i=g.length&&R()<.45?g[0]:W[Math.floor(R()*W.length)];lauf.push(i)}
  if(FELD[i].x<300||lauf.some((a,k)=>lauf.some((b,l)=>l>k+1&&NB[a].includes(b))))continue;
  const frei=f=>f.filter(j=>!art[j]&&!NB[j].some(k=>art[k]==='bach'));let ok=1;
  for(let k=0;k<3;k++){const W=frei(FELD.map((_,j)=>j)).filter(j=>FELD.every((f,l)=>art[l]!=='baum'||Math.hypot(f.x-FELD[j].x,f.y-FELD[j].y)>B*2.4)&&(k!==0||FELD[j].r>4)&&(k!==1||FELD[j].r<4));if(!W.length){ok=0;break}art[W[Math.floor(R()*W.length)]]='baum'}if(!ok)continue;
  for(let k=0;k<1+(nr>1)+(nr>3);k++){const W=frei(FELD.map((_,j)=>j)).filter(j=>!NB[j].some(l=>art[l]));if(W.length)art[W[Math.floor(R()*W.length)]]='fels'}
  const boden=FELD.map((_,j)=>art[j]?'':NB[j].some(k=>art[k]==='bach')?'bach':NB[j].some(k=>art[k]==='baum')?'wald':'sonne');
  // Der erste Stock steht dort, wo rundherum alle drei Böden liegen
  let best=-1,bw=0;FELD.forEach((f,j)=>{if(art[j]||NB[j].length<6||NB[j].some(k=>art[k]&&art[k]!=='baum')||f.r<4)return;const z={};for(const k of NB[j])if(boden[k])z[boden[k]]=(z[boden[k]]||0)+1;const w=Math.min(z.bach||0,z.wald||0,z.sonne||0)*9+(z.sonne||0);if((z.bach||0)>=1&&(z.wald||0)>=1&&(z.sonne||0)>=1&&w>bw){bw=w;best=j}});
  if(best<0)continue;const offen=FELD.map(()=>0);offen[best]=1;let n=1;for(const j of NB[best])if(boden[j]){offen[j]=1;n++}
  for(const j of FELD.map((_,j)=>j).filter(j=>boden[j]&&!offen[j]&&NB[j].some(k=>offen[k]&&k!==best)).sort((a,b)=>Math.abs(FELD[a].x-FELD[best].x)+FELD[a].y*-.2-Math.abs(FELD[b].x-FELD[best].x)+FELD[b].y*.2))if(n<11){offen[j]=1;n++}
  return{nr,art,boden,lauf,stock:best,offen}}
 return karte(nr+1000)}
let K,STUECK;
// Das Tal wächst Stück für Stück: je vier Felder, vom ersten Stock aus nach außen. Immer neun Stücke, das letzte nimmt den Rest
function stuecke(){const st=FELD[K.stock],frei=FELD.map((_,i)=>i).filter(i=>!K.art[i]).sort((a,b)=>Math.hypot(FELD[a].x-st.x,(FELD[a].y-st.y)*1.1)-Math.hypot(FELD[b].x-st.x,(FELD[b].y-st.y)*1.1)),o=[frei.slice(0,9)];for(let i=9;i<frei.length;i+=4)o.length<9?o.push(frei.slice(i,i+4)):o[8].push(...frei.slice(i,i+4));return o}
const ort=(tal,g)=>{STUFEN=Object.keys(dinge(tal,g)).length;K=karte(((tal-1)*5+g)%8+1);STUECK=stuecke()};ort(1,0);
// Ab dem zweiten Gebiet sind die letzten Stücke und das Tor günstiger, sonst wartet man dort lange, ohne dass etwas Neues kommt
const LAND=[0,60,350,1500,5000,14000,35000,80000,180000],TOR=600000;
// ---------- Spielstand: feld[i] ist 0 (zugewachsen), 1 (frei), {b:Stufe} Beet oder {s:Stufe} Bienenstock ----------
// Das besuchte Gebiet liegt offen im Stand, die anderen warten in hoefe und verdienen mit ihrer letzten Leistung (r) weiter
const HF=['feld','land','nb','ns','best','bs'];
function hof(){const feld=FELD.map(()=>0);STUECK[0].forEach(i=>feld[i]=1);feld[K.stock]={s:1};let L=STUECK[0].filter(i=>i!==K.stock&&FELD[i].y>=FELD[K.stock].y);if(L.length<2)L=STUECK[0].filter(i=>i!==K.stock);feld[L[0]]={b:1};feld[L[1]]={b:1};return{feld,land:1,nb:0,ns:0,best:1,bs:1}}
function fresh(){ort(1,0);return Object.assign({v:6,t:0,tal:1,g:0,auf:1,hoefe:[],baum:{},gold:{},album:{},wu:0,wa:0,wg:0,pf:{},krone:0,falt:{},da:{},sp:0,kn:0,kr:0,kz:0},hof(),{schub:0,wind:0,ei:0,eit:0,tips:{},at:Date.now()})}
// Ältere Stände behalten alles. Früher gab es fünf Stöcke statt acht, darum rückt jeder an die Stelle, an der er gleich viel wert ist
const NEU8=[0,1,3,4,6,8];
function laden(o){if(!o||!o.feld||![3,4,5,6].includes(o.v))return fresh();const s=Object.assign(fresh(),o);if(o.v===3){s.auf=o.gebiet?2:1;delete s.gebiet}
 if(o.v<5){s.v=5;for(const h of[s,...s.hoefe])if(h){h.feld=h.feld.map(f=>f&&f.s?{s:NEU8[f.s]||8}:f);h.bs=NEU8[h.bs]||8;h.ns=Math.round(h.ns*Math.log(1.9)/Math.log(SP))}}
 // Das Album beginnt mit allem, was schon einmal gewachsen ist. Wer mitten in einem späteren Tal steht, spielt es im alten Tempo zu Ende
 if(o.v<6){s.v=6;if(s.tal>1)s.alt=s.tal;for(let g=0;g<GEBIETE.length;g++){const h=g===s.g?s:s.hoefe[g],P=Object.keys(GEBIETE[g].ding),b=s.tal>1?P.length:h?h.best:0,n=h?h.bs:s.tal>1?4:0;P.slice(0,b).forEach(k=>s.album[k]=1);for(let l=1;l<=n;l++)s.album[STOCKB[g]+l]=1}}ort(s.tal,s.g);if(s.lb==null&&s.tal>1)s.lb=bonus(s);
 if(!o.da&&s.schub>20)s.da={korb:1,baum:1,falter:1,wunsch:1};
 // Wer sein erstes Tal schon vor dem Überraschungskorb begonnen hat, spielt es zu den alten Preisen zu Ende
 if(o.kn==null&&s.tal<2&&s.schub>20)s.alt=1;return nachtragen(s)}
function reise(s,g){if(g===s.g||g>=s.auf||g>=GEBIETE.length)return false;const h={r:jeSek(s)};for(const k of HF)h[k]=s[k];s.hoefe[s.g]=h;s.g=g;s.bitte=null;ort(s.tal,g);const n=s.hoefe[g]||anfang(s);for(const k of HF)s[k]=n[k];s.hoefe[g]=null;s.ei=s.eit=0;return true}
// Ist auf der Bergalm alles frei, führt der Weg in ein neues Tal
const voll=s=>s.g===GEBIETE.length-1&&s.land>=STUECK.length,reif=s=>voll(s)&&(!hatW(s)||s.wu>=ETAPPEN);
// Ein neues Tal: Land und Taler beginnen neu, der Baum bleibt, und jede Krone verdreifacht für immer alle Einnahmen
function neuesTal(s){if(!reif(s)||s.t<preisL(s))return false;const wb=waben(s);s.wa+=wb;s.wg+=wb;s.krone++;s.tal++;s.wu=0;s.bitte=null;delete s.alt;s.t=0;s.auf=1;s.hoefe=[];s.g=0;ort(s.tal,0);s.ei=s.eit=0;Object.assign(s,anfang(s));return true}
// Höchstens acht Stöcke, sonst stünde das Land irgendwann voller Stöcke, die niemand mehr zusammenschieben kann
const SMAX=8,SP=1.3,STOECKE=8,takt=s=>7*(hat(s,'flink')?.6:1)*(hat(s,'flink2')?.7:1);// Sekunden, bis ein Glas voll ist
const wertB=l=>.3*Math.pow(2.2,l-1),wertS=l=>Math.pow(1.6,l-1);
const liste=(s,k)=>s.feld.map((f,i)=>f&&f[k]?i:-1).filter(i=>i>=0);
const bluete=s=>s.feld.reduce((g,f)=>g+(f&&f.b?wertB(f.b):0),0),kraft=s=>s.feld.reduce((g,f)=>g+(f&&f.s?wertS(f.s):0),0);
const bonus=s=>['holz','markt','keller','gipfel'].reduce((g,k)=>g*(hat(s,k)?2:1),1)*Math.pow(3,s.krone)*Math.pow(1.1,pfad(s,'honig'))*(1+alleSterne(s)*.03)*falterBonus(s)*(1+s.wu*.1)*(1+Object.keys(s.gold).length*.25)*7/takt(s);
const jeSek=s=>bluete(s)*Math.pow(kraft(s),.6)*bonus(s)*MASS[s.g];
const neben=s=>s.hoefe.reduce((g,h)=>g+(h?h.r:0),0);
// Was ein volles Glas bringt
const glas=(s,i)=>jeSek(s)*takt(s)*wertS(s.feld[i].s)/kraft(s);
const frei=s=>s.feld.map((f,i)=>f===1?i:-1).filter(i=>i>=0);
// Das gekaufte Beet wächst mit, damit man nie hundertmal Klee schieben muss
const saat=s=>Math.min(STUFEN-2,Math.max(1,s.best-4)+(s.best>2?(hat(s,'duenger')?1:0)+(hat(s,'quelle')?1:0):0));
// Auch gekaufte Stöcke wachsen mit
const saatS=s=>Math.max(1,s.bs-2);
const rabatt=s=>Math.pow(.94,pfad(s,'land'));
const preisB=s=>Math.round(4*Math.pow(2.15,Math.max(1,s.best-4)-1)*Math.pow(1.045,s.nb)*mass(s,(s.best-1)/(STUFEN-1))),preisS=s=>Math.round(50*Math.pow(SP,s.ns)*mass(s,Math.min(1,s.ns/34))),preisL=s=>s.land<STUECK.length?LAND[s.land]*rabatt(s)*(hilft(s,'igel')?.5/hilft(s,'igel'):1)*(s.g&&s.land>6?.3:1)*mass(s,s.land/9):s.g===GEBIETE.length-1&&hatW(s)?s.wu>=ETAPPEN?0:null:s.auf===s.g+1?TOR*(s.g?.1:1)*rabatt(s)*mass(s,1):null;
// Stände von früher kennen life noch nicht: Taler in der Hand und alles, was sicher schon bezahlt ist, zusammenrechnen. Für frühere Täler zählen Land und Tore
function nachtragen(s){if(s.life!=null)return s;let g=s.t;const alt=s.alt||0,X=STUECK.length;
 for(let t=1;t<=s.tal;t++){const jetzt=t===s.tal,q={tal:t,alt:t<=Math.max(1,alt)?t:0};for(let k=0;k<(jetzt?s.auf:GEBIETE.length);k++){const h=jetzt?(k===s.g?s:s.hoefe[k])||{land:1,nb:0,ns:0,best:1}:{land:X,nb:0,ns:0,best:1},m=w=>mass(q,Math.min(1,w),k);
  for(let l=1;l<h.land;l++)g+=LAND[l]*(k&&l>6?.3:1)*m(l/9);if(!jetzt||k<s.auf-1)g+=TOR*(k?.1:1)*m(1);
  for(let n=0;n<h.ns;n++)g+=50*Math.pow(SP,n)*m(n/34);
  for(let n=0;n<h.nb;n++){const b=1+(h.best-1)*n/h.nb;g+=4*Math.pow(2.15,Math.max(1,b-4)-1)*Math.pow(1.045,n)*m((b-1)/11)}}}
 for(let w=0;w<s.wu;w++)g+=[6000,45000][w%2]*mass(s,[.45,.9][w%2],w>>1);
 for(const a of BAUM)if(hat(s,a.id))g+=preisA(s,a);
 s.life=s.schub||s.tal>1||s.auf>1?Math.round(g):s.t;return s}
const nah=(s,i)=>frei(s).sort((a,b)=>Math.hypot(FELD[a].x-FELD[i].x,FELD[a].y-FELD[i].y)-Math.hypot(FELD[b].x-FELD[i].x,FELD[b].y-FELD[i].y))[0];
function kaufB(s){const c=preisB(s),o=[];if(!frei(s).length||s.t<c)return o;s.t-=c;s.nb++;for(let k=hat(s,'saat')?2:1;k--;){const i=nah(s,K.stock);if(i!=null){s.feld[i]={b:saat(s)};o.push(i)}}return o}
function kaufS(s){const i=nah(s,K.stock),c=preisS(s);if(i==null||s.t<c||liste(s,'s').length>=STOECKE)return-1;s.t-=c;s.ns++;s.feld[i]={s:saatS(s)};return i}
// Das nächste Stück Land, zuletzt das Tor zum nächsten Gebiet
function kaufL(s){const c=preisL(s);if(c==null||s.t<c||voll(s))return null;s.t-=c;if(s.land>=STUECK.length){s.auf++;return[]}const L=STUECK[s.land++];for(const i of L)s.feld[i]=1;return L}
const preisA=(s,a)=>Math.round(a.c*MASS[a.g]*Math.pow(ZEIT[a.g],[.4,.7,.95][BAUM.filter(b=>b.g===a.g).indexOf(a)]));
function kaufA(s,id){const a=BAUM.find(a=>a.id===id);if(!a||hat(s,id)||a.g>=s.auf||s.t<preisA(s,a))return false;s.t-=preisA(s,a);s.baum[id]=1;return true}
// Die nächste Etappe des Bauwerks. Zwei gehören zu jedem Gebiet, das schon offen ist
const preisW=s=>{const g=s.wu>>1;return!hatW(s)||s.wu>=ETAPPEN||g>=s.auf?null:Math.round([6000,45000][s.wu%2]*rabatt(s)*mass(s,[.45,.9][s.wu%2],g))};
function kaufW(s){const c=preisW(s);if(c==null||s.t<c)return false;s.t-=c;s.wu++;return true}
// Goldene Äste: ab dem zweiten Tal lassen sich je Tal drei weitere Äste vergolden, bis nach dem sechsten Tal der ganze Baum golden ist
const goldBar=(s,a)=>hat(s,a.id)&&!s.gold[a.id]&&s.alt!==s.tal&&s.tal>a.g+1&&s.auf>[1,2,4][BAUM.filter(b=>b.g===a.g).indexOf(a)];
const preisG=(s,a)=>{const i=BAUM.filter(b=>b.g===a.g).indexOf(a);return Math.round(60000*mass(s,.8,[1,2,4][i]))};
function vergolde(s,id){const a=BAUM.find(a=>a.id===id);if(!a||!goldBar(s,a)||s.t<preisG(s,a))return false;s.t-=preisG(s,a);s.gold[id]=1;return true}
const gleich=(a,b)=>!!(a&&b&&(a.b&&a.b===b.b&&a.b<STUFEN||a.s&&a.s===b.s&&a.s<SMAX));
// a auf b schieben: Gleiches verschmilzt, auf ein freies Feld zieht es um, sonst tauschen beide den Platz
function schieb(s,a,b){const f=s.feld,x=f[a],y=f[b];if(a===b||!x||x===1||!y)return null;if(gleich(x,y)){f[a]=1;const k=x.b?'b':'s';f[b]={[k]:x[k]+1};// Glücksblüte: ab und zu springt ein Beet gleich zwei Stufen weiter, aber nie über das hinaus, was man schon kennt
 const gl=k==='b'&&s.schub>9&&f[b].b<s.best&&Math.random()<.07?1:0;f[b][k]+=gl;const neu=k==='b'?f[b].b>s.best:f[b].s>s.bs;if(k==='b')s.best=Math.max(s.best,f[b].b);else s.bs=Math.max(s.bs,f[b].s);s.schub++;const id=k==='b'?Object.keys(dinge(s.tal,s.g))[f[b].b-1]:STOCKB[s.g]+f[b].s,st0=sterne(s,id);s.album[id]=(s.album[id]||0)+1;if(f[b][k]===2){const e=k==='b'?Object.keys(dinge(s.tal,s.g))[0]:STOCKB[s.g]+1;s.album[e]=(s.album[e]||0)+1}const st=sterne(s,id);
 // Bringt der Laden schon schönere Blumen, blühen die alten Beete mit auf. So bleibt nie eine Blume ohne Zwilling zurück
 const mit=[];if(neu)f.forEach((q,i)=>{if(q&&q.b<saat(s)){f[i]={b:saat(s)};mit.push(i)}else if(q&&q.s<saatS(s)){f[i]={s:saatS(s)};mit.push(i)}});let dank=0;const w=k==='b'?wunsch(s):null;if(w&&w.l===f[b].b&&++w.n>=w.z){dank=wunschWert(s);gib(s,dank);s.bitten=(s.bitten||0)+1;s.bitte=null;korbPlus(s,5)}korbPlus(s);return{art:'neu',gl,dank,k,l:f[b][k],erst:neu,mit,id,stern:st>st0?st:0}}f[b]=x;f[a]=y;return{art:'zug'}}
// Liegt neben einem frisch verschmolzenen Beet schon das gleiche, springt es von allein hinein. Je länger die Kette, desto mehr Taler
const kette=(s,i)=>s.feld[i]&&s.feld[i].b?NB[i].find(j=>gleich(s.feld[j],s.feld[i]))??-1:-1,ketteWert=(s,n)=>Math.max(1,Math.round(jeSek(s)*2*n*n));
// Der nächste Zwilling zu Feld i, sonst irgendein Paar
const zwilling=(s,i)=>s.feld.map((f,j)=>j!==i&&gleich(f,s.feld[i])?j:-1).filter(j=>j>=0).sort((a,b)=>Math.hypot(FELD[a].x-FELD[i].x,FELD[a].y-FELD[i].y)-Math.hypot(FELD[b].x-FELD[i].x,FELD[b].y-FELD[i].y))[0]??-1;
function paar(s){for(let i=0;i<N;i++)if(s.feld[i]&&s.feld[i]!==1){const j=zwilling(s,i);if(j>=0)return[i,j]}return null}
// ---------- Laufendes Spiel: voll[i] 0 bis 1, danach wartet der Stock kurz und verkauft selbst. Zeigt Rosa gerade das erste volle Glas (w.lern), wartet er länger ----------
const WARTE=5,welt=()=>({voll:{},ev:[],ord:0,fern:0,gold:40,hum:0,has:35,fal:55,falter:null,gesch:0,turbo:0,glas:0,hand:0,han:20});
function tick(s,w,dt){const n=takt(s),wart=(hat(s,'rosa')?.8:WARTE)+(w.lern?14:0);if(w.turbo>0)w.turbo-=dt;const tf=w.turbo>0?4:1;for(const i of liste(s,'s')){const v=(w.voll[i]||0)+dt/n*tf;w.voll[i]=v;if(v>=1+wart/n)verkauf(s,w,i,hat(s,'rosa')?2:0)}
 // Die Hummel hebt alle 20 Sekunden das kleinste Beet, das keinen Zwilling hat, um eine Stufe
 if(hilft(s,'hummel')&&(w.hum+=dt)>20/hilft(s,'hummel')){w.hum=0;const i=liste(s,'b').filter(i=>s.feld[i].b<s.best&&zwilling(s,i)<0).sort((a,b)=>s.feld[a].b-s.feld[b].b)[0];if(i!=null){s.feld[i]={b:s.feld[i].b+1};w.ev.push({e:'hummel',i})}}
 // Der Schneehase legt ein Geschenk ab, das nächste erst, wenn es ausgepackt ist
 if(hilft(s,'hase')&&!w.gesch&&(w.has+=dt)>60/hilft(s,'hase')){w.has=0;w.gesch=1}
 // Wald: eine Regenwolke zieht auf. Bauernhof: der Traktor steht bereit. Beides wartet, bis man es antippt
 if((s.g===1||s.g===2)&&!w.hand&&(w.han+=dt)>HANDZEIT){w.han=0;w.hand=1}
 // Der Wind trägt ab und zu ein geschenktes Beet herbei, solange Platz ist
 if((s.wind+=dt)>(hat(s,'wind')?6:14)){s.wind=0;const i=nah(s,K.stock);if(i!=null&&frei(s).length>1){s.feld[i]={b:saat(s)};w.ev.push({e:'wind',i})}}
 if(hat(s,'ordnung')&&(w.ord+=dt)>5){w.ord=0;const p=paar(s);if(p)w.ev.push({e:'ordnung',p})}
 if(hat(s,'gold')&&(w.gold-=dt)<0){w.gold=hat(s,'schwarm')?45:90;w.ev.push({e:'gold'})}
 neues(s,w,dt);
 // Ein Schmetterling kommt vorbei und bleibt eine Weile sitzen. Der nächste kommt bestimmt
 if(w.falter){if((w.falter.t-=dt)<0){w.falter=null;w.fal=0}}else if(s.da.falter&&(w.fal+=dt)>95){w.fal=0;w.falter={f:falterWahl(s),t:26}}
 // Auf dem Hof findet sich ab und zu etwas zum Antippen, nie mehr als FUND.n auf einmal
 const fu=FUND[s.g];if(fu&&s.ei<fu.n&&(s.eit+=dt)>fu.t){s.eit=0;s.ei++;w.ev.push({e:'ei'})}
 // Die anderen Gebiete schicken alle 20 Sekunden ihren Wagen
 if((w.fern+=dt)>20){w.fern=0;const t=Math.round(neben(s)*20);if(t){gib(s,t);w.ev.push({e:'fern',t})}}}
function verkauf(s,w,i,hand){if((w.voll[i]||0)<1)return 0;w.voll[i]=0;const fu=hilft(s,'fuchs')&&++w.glas%5===0,t=Math.max(1,Math.round(glas(s,i)*(hand?2:1)*(fu?5*hilft(s,'fuchs'):1)));gib(s,t);w.ev.push({e:'honig',i,t,hand,fu});return t}
const HANDZEIT=45;
// Regen: alle Beete der kleinsten Sorte wachsen eine Stufe, höchstens vier. Gibt es nur eine Sorte, regnet es Taler
function regnen(s,w){if(!w.hand)return null;w.hand=0;w.han=0;const B=liste(s,'b'),k=Math.min(...B.map(i=>s.feld[i].b)),L=k<s.best?B.filter(i=>s.feld[i].b===k).slice(0,4):[];for(const i of L)s.feld[i]={b:k+1};let t=0;if(!L.length){t=Math.max(1,Math.round(jeSek(s)*15));gib(s,t)}return{L,t}}
// Der Traktor fährt am Feld entlang und nimmt von jedem Beet die Ernte mit. Alle Beete zusammen bringen n Sekunden Einnahmen
function losfahren(w){if(!w.hand)return false;w.hand=0;w.han=0;return true}
function ernten(s,i){const b=s.feld[i]&&s.feld[i].b,t=b?Math.max(1,Math.round(jeSek(s)*20*wertB(b)/bluete(s))):0;gib(s,t);return t}
function auspacken(w){if(!w.gesch)return false;w.gesch=0;w.has=0;w.turbo=20;return true}
// Bauernhof: Eier der Hühner. Weinberg: ein Bottich voller Trauben. Bergalm: wollige Schafe. n = höchstens, t = Sekunden, w = Wert in Sekunden Einnahmen
const FUND=[null,null,{n:3,t:30,w:12},{n:1,t:75,w:36},{n:3,t:30,w:12}],eiWert=s=>Math.max(1,Math.round(jeSek(s)*FUND[s.g].w));
const TRITTE=6;function eiNehmen(s){if(!s.ei)return 0;let t=eiWert(s);if(s.g===3){s.tritt=(s.tritt||0)+1;if(s.tritt<TRITTE)t=Math.max(1,Math.round(t/TRITTE/2));else{s.tritt=0;s.ei--;t=Math.round(t*.6)}}else s.ei--;gib(s,t);return t}
const goldWert=s=>Math.round((jeSek(s)+neben(s))*40);
// Während man weg ist, läuft der Honig weiter: höchstens vier Stunden, mit langen Nächten acht
function weg(s,sek){const t=sek<30?0:Math.round((jeSek(s)+neben(s))*(.5+.5*hilft(s,'eule'))*(1+.1*pfad(s,'nacht'))*Math.min(sek,hat(s,'nacht')?28800:14400));gib(s,t);const fu=FUND[s.g];if(fu)s.ei=Math.min(fu.n,s.ei+Math.floor(sek/fu.t));return t}
// Sterne für den gemeinsamen Rang auf der Startseite: je Pflanze und Stock höchstens drei, wie bei einem Level. Das bloße Entdecken zählt noch nicht, sonst liefe der Bienenhof den Levelspielen davon
const rangSterne=s=>{const o={};for(const k in s.album){const n=Math.min(3,sterne(s,k)-1);if(n>0)o[k]=n}return o};
const api={FALTER,falterDa,falterSatz,falterWahl,fangen,korbZ,korbAuf,gib,rangSterne,bonus,PFADE,pfad,preisP,kaufP,waben,neuAnfang,lohnt,weit,wunsch,wunschWert,DEHN,dinge,TALP,WUNDER,ETAPPEN,hatW,wunder,preisW,kaufW,goldBar,preisG,vergolde,STERNE,sterne,alleSterne,voll,kette,ketteWert,regnen,losfahren,ernten,TALE,talArt,hilft,auspacken,FUND,reif,eiWert,eiNehmen,GEBIETE,GEBAUT,get STUFEN(){return STUFEN},STOCKN,saatS,BAUM,B,H,FELD,N,SMAX,STOECKE,get K(){return K},get STUECK(){return STUECK},ort,takt,fresh,laden,reise,neuesTal,hat,liste,jeSek,neben,glas,frei,saat,preisB,preisS,preisL,preisA,kaufB,kaufS,kaufL,kaufA,gleich,schieb,zwilling,paar,welt,tick,verkauf,goldWert,weg};
if(typeof module!=='undefined')module.exports=api;else root.BienenCore=api;
})(this);
