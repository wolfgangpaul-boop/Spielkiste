// Goblin-Bergwerk: Regeln, ohne Bild und Ton. Läuft im Browser (BergKern) und in Node (Rechenspieler).
// Der Trupp gräbt einen Stollen zu einer Erzader. Die Ader bleibt für immer: Dort arbeiten Goblins, ein Träger bringt das Erz nach oben,
// erst oben wird es zu Gold. Das läuft auch ohne Zutun und während man weg ist. Jedes gegrabene Feld kostet Gold, je Schicht immer mehr,
// darum räumt niemand den Berg leer. Tiefer geht es nur in zwei Schritten: Spitzhacke und Bohrer. Unten liegt der Drache, danach ist Schluss mit Tiefe.
(function(root){
'use strict';
const W=9,H=36,schicht=r=>r<9?0:r<20?1:r<31?2:3; // Lehm, Stein, Kristallgestein, Drachenhöhle; zugleich das nötige Werkzeug
// w: Gold je Sekunde und Goblin, p: Preis des zweiten Goblins
const ERZ=[{n:'Kupfer',w:.6,p:10},{n:'Smaragd',w:1.7,p:32},{n:'Amethyst',w:6,p:150},{n:'Rubin',w:20,p:700}];
// Karten je Berg: . Fels, o Höhle, k s a r Erzader, T Dynamit, G verschütteter Goblin, L Lavaquelle, # unzerstörbar
const KARTEN=[['....o....','....o....','.k....k..','.........','.........','..s...G.k','.........','.........','s.T....s.',
'.........','.........','.a....k..','.........','.........','.s...oooa','.........','.........','a.G...T.s',
'.........','.........','.........','.........','.r....a.a','.........','.........','aooo..G.r','.........',
'.........','r.a...T.r','.........','.........','.ooooooo.','ooooooooo','ooooooooo','ooooooooo','#########'],
['....o....','....o....','..k...s..','.........','.........','k.T..G..k','.........','.........','.s.....s.',
'.........','.........','..a..oook','.........','.........','a....G..s','.........','.........','.s.T..a..',
'.........','.........','.........','.........','r.....a..','.........','.........','..a..oo.r','.........',
'.........','ar...T..r','.........','.........','.ooooooo.','ooooooooo','ooooooooo','ooooooooo','#########'],
['....o....','....o....','k.....k..','.........','.........','..s..L..s','.........','.........','.k.G...s.',
'.........','.........','aooo...s.','.........','.........','..L...a..','.........','.........','.a.....ka',
'.........','.........','.........','.........','L.r...a..','.........','.........','.a...G..r','.........',
'.........','r..a..L.r','.........','.........','.ooooooo.','ooooooooo','ooooooooo','ooooooooo','#########'],
['....o....','....o....','..k...k..','.........','.........','.s...o..k','.........','.........','k..G..s..','.........','.........','..aooo..s','.........','.........','s....T..a','.........','.........','a..G...a.','.........','.........','.........','.........','.r..T..a.','.........','.........','aooo...r.','.........','.........','r..a..G.r','.........','.........','.ooooooo.','ooooooooo','ooooooooo','ooooooooo','#########'],
['....o....','....o....','k....k...','.........','.........','..s..T..k','.........','.........','.k.ooo.s.','.........','.........','a...G..s.','.........','.........','.s...Taoo','.........','.........','..a...G.a','.........','.........','.........','.........','r....ooa.','.........','.........','.a...T..r','.........','.........','ar....G.r','.........','.........','.ooooooo.','ooooooooo','ooooooooo','ooooooooo','#########'],
['....o....','....o....','.k...k...','.........','.........','s..ooo..k','.........','.........','..k..T..s','.........','.........','.sooo..a.','.........','.........','..a..G..s','.........','.........','k....T.a.','.........','.........','.........','.........','..r.ooo.a','.........','.........','.a....G.r','.........','.........','r.a..T..r','.........','.........','.ooooooo.','ooooooooo','ooooooooo','ooooooooo','#########']];
// Berge: je drei bilden eine Gegend. Nach dem sechsten geht es von vorn los, nur größer.
// Eigene Regel: 1 Adern ohne Vorarbeiter frieren zu, 2 Lavaquellen heizen, 3 Funde bringen Erz, 4 jeder zehnte Tipp zählt zehnfach, 5 bei Gewitter zählt Tippen dreifach
const BERGE=[{n:'Kupferberg',erz:['Kupfer','Smaragd','Amethyst','Rubin'],satz:'3 gleiche Adern: ×2'},{n:'Frostberg',erz:['Eisen','Silber','Saphir','Diamant'],satz:'Adern frieren zu. Antippen taut sie auf.'},{n:'Glutberg',erz:['Schwefel','Obsidian','Feueropal','Drachenauge'],satz:'Jede Lavaquelle: +25 % Gold'},
 {n:'Pilzberg',erz:['Bernstein','Türkis','Rosenquarz','Mondstein'],satz:'Leuchtpilze antippen: viel Erz'},{n:'Kristallberg',erz:['Zinn','Citrin','Granat','Regenbogenstein'],satz:'Jeder 10. Tipp: ×10'},{n:'Sturmberg',erz:['Bronze','Kobalt','Blitzstein','Sternsplitter'],satz:'Bei Gewitter: Tippen ×3'}],GEGENDEN=['Tannental','Zauberwald'];
const artVon=b=>b%6,bergname=b=>BERGE[b%6].n+(b>5?' '+((b/6|0)+1):''),gegend=g=>GEGENDEN[g%2]+(g>1?' '+((g>>1)+1):'');
// Forschung: bleibt für immer, bezahlt mit Runen. Je Ast von oben nach unten
// Jeder Eintrag: Name und Wirkung als Zahl, mehr steht im Spiel nicht
const FORSCH={g:['Graben',['Graben','−25 %'],['Dynamit','+80 %'],['Tippen','+2'],['Funde','×2'],['Spitzhacke','sofort'],['Ausbau','−15 %'],['Tippen','+5'],['Bohrer','sofort'],['Tippen','+3']],
 m:['Goblins',['Hacken','+25 %'],['Je Ader','+1'],['Vorarbeiter','−50 %'],['Hacken','+50 %'],['Ohne dich','×2'],['Je Ader','+1'],['Hacken','+75 %'],['Anfeuern','×3'],['Hacken','+50 %']],
 o:['Gold',['Lager','×2'],['Erz','+30 %'],['2 gleiche','×2'],['Gold','×1,5'],['Drache','×4'],['Gold','×2'],['Schmelze','−50 %'],['Gold','×3'],['Gold','×1,5']]},RUNEN=[2,3,4,5,6,8,10,12],REIHEN=9;
const hat=(S,k)=>S.D.f[k]?1:0;
// Die neunte Reihe hat kein Ende: jede Stufe kostet drei Runen mehr
const stufen=(S,k)=>+S.D.f[k]||0,runenpreis=(S,k)=>+k[1]===REIHEN?14+4*stufen(S,k):RUNEN[k[1]-1];
const kannForsche=(S,k)=>(+k[1]===REIHEN||!hat(S,k))&&(k[1]==='1'||!!hat(S,k[0]+(k[1]-1)));
function forsche(S,k){const p=runenpreis(S,k);if(!kannForsche(S,k)||S.D.runen<p)return false;S.D.runen-=p;S.D.f[k]=stufen(S,k)+1;return true}
// Alte Stände: Die Forschung hatte vier Reihen in anderer Folge. Alles Erforschte bleibt und rückt an seinen neuen Platz
function forschNeu(D){if(D.fv)return;const a=D.f,f={},n=k=>{f[k]=1};D.fv=2;if(a.g1)n('g1');if(a.g2)n('g2');if(a.g3){n('g3');n('g4')}if(a.g4)n('g5');for(const k of['m1','m2','m3','m4','o1','o2','o3'])if(a[k])n(k);if(a.o4){n('o4');n('o5')}D.f=f}
// Eine ganz erschlossene Etage bringt eine Rune, der Drache fünf
function runen(S,zu){const A=[];for(const e of ETAGEN)if(!S.r[e]&&getragen(S,e)&&!fehlt(S,e)&&adern(S,e).length&&!adern(S,e).some(m=>zu&&zu.has(m.i))){S.r[e]=1;S.D.runen++;A.push(e)}if(S.ende&&!S.r.d){S.r.d=1;S.D.runen+=5;A.push('d')}return A}
// Umbau alter Etagen: Die Adern geben auf, ihre Goblins ziehen tiefer, die Etage stärkt den ganzen Berg
const UMBAU={pilz:['Pilzfarm','Hacken +15 %'],bett:['Schlafhöhle','Je Ader +1'],werk:['Werkstatt','Preise −15 %']},UM=[900,24000];
const zaehl=(S,a)=>Object.values(S.um).filter(x=>x===a).length,umbar=(S,e)=>!!S.vor[e]&&!S.um[e]&&schicht(e)<S.hacke,umpreis=(S,e)=>rund(UM[Math.min(1,schicht(e))]*C(S));
function baueUm(S,e,a){const p=umpreis(S,e);if(!umbar(S,e)||S.gold<p||!UMBAU[a])return false;S.gold-=p;let n=0;S.minen=S.minen.filter(m=>(m.i/W|0)!==e||(n+=m.l,false));S.um[e]=a;for(const m of [...S.minen].sort((x,y)=>ERZ[y.t].w-ERZ[x.t].w))while(n&&m.l<platz(S)){m.l++;n--}return true}
const nachUmbau=(S,e,a)=>{const T=JSON.parse(JSON.stringify(S));T.gold=1e18;baueUm(T,e,a);return einkommen(T)};
// Angeboten wird immer nur ein Umbau: die oberste fertige Etage, zuerst als Pilzfarm. Erst wenn darunter schon eine Etage fertig ist, und nur, wenn er sich gleich lohnt
function umbauRat(S){const e=ETAGEN.find(e=>umbar(S,e));if(e==null||!ETAGEN.some(x=>schicht(x)>schicht(e)&&S.r[x]))return null;const a=['pilz','bett','werk'][Object.keys(S.um).length%3],dann=nachUmbau(S,e,a);return dann>einkommen(S)?{e,a,p:umpreis(S,e),dann}:null}
// Was gräbt der Trupp als Nächstes? Die billigste erreichbare Ader, Lavaquelle oder der verschüttete Goblin, ganz unten der Drache
function naechstes(S){let b=null;const L=Object.keys(S.d).filter(i=>S.d[i]!=='T').map(Number);if(!S.ende)L.push(31*W+SCHACHT);for(const i of L){const w=hin(S,i,60);if(!w||w.length<2)continue;const p=rechne(S,w).kosten;if(!b||p<b.p||p===b.p&&w.length<b.weg.length)b={ziel:i,weg:w,p}}return b}
// Alle Minen hängen an einem Dorf. Dem Dorf gehören Gold, Loren, Schmelze, Forschung und Drachen, sie gelten in jeder Mine.
// S ist immer die Mine, in der man zuletzt war. Die anderen ruhen in D.alt und verdienen weiter. D.max ist der höchste offene Berg
const GEMEIN=['gold','lore','schmelze','gesamt','zeit','da'];
function wechsle(S,b){const D=S.D;if(b===D.berg||b>D.max)return S;const alt={...S};delete alt.D;for(const k of GEMEIN)delete alt[k];for(const m of alt.minen)m.kalt=0;D.alt[D.berg]=alt;D.berg=b;const N=D.alt[b]?{...D.alt[b],D}:neu(D);delete D.alt[b];for(const k of GEMEIN)N[k]=S[k];return N}
const ruhend=(S,b)=>{const m=S.D.alt[b];return m?{...m,D:{...S.D,berg:+b},lore:S.lore,schmelze:S.schmelze}:null};
// Verdienst einer Mine, aller ruhenden Minen und des ganzen Dorfs
const verdienst=(S,b)=>{if(b===S.D.berg)return einkommen(S);const m=ruhend(S,b);return m?einkommen(m):0};
const nebenher=S=>Object.keys(S.D.alt).reduce((g,b)=>g+verdienst(S,+b),0),gesamt=S=>einkommen(S)+nebenher(S);
// Ordnung im Berg: ein gerader Hauptschacht mit der Leiter, davon gehen Stollen nur auf festen Etagen nach links und rechts ab
const SCHACHT=4,ETAGEN=[2,5,8,11,14,17,22,25,28],bahn=i=>i%W===SCHACHT||ETAGEN.includes(i/W|0);
const NACH=[[0,1],[-1,0],[1,0],[0,-1]],PREIS={hacke:[350,24000]},FELD=[3,40,1500],MAX=5,KRAFT=1.6;
const idx=(c,r)=>r*W+c,drin=(c,r)=>c>=0&&c<W&&r>=0&&r<H;
const dauer=()=>({h:{},rang:1,fv:2,runen:0,f:{},berg:0,drachen:0,max:0,alt:{}});
const neu=D=>{D=D||dauer();const f=[],d={};KARTEN[artVon(D.berg)].forEach((z,r)=>[...z].forEach((b,c)=>{f.push(b==='o'?1:0);if('ksarTGL'.includes(b))d[r*W+c]=b}));
 return{v:3,D,f,d,minen:[],gold:0,hacke:D.f.g8?2:D.f.g5?1:0,lore:0,schmelze:0,gebaut:[0,0,0,0],zuege:0,tief:1,gesamt:0,zeit:0,ende:0,da:0,vor:{},um:{},r:{},erz:{},aus:{},wahl:{},quellen:[]}};
// Stände von vor den Ausbauten: Was schon tiefer gegraben oder fertig gefördert ist, gilt als ausgebaut, die laufende Etage anteilig
const ALT=[30,110,240,480,850,1400,2100,3000,4200];
function offen(S,b){if(S.aus)return;S.aus={};const z=S.erz||{};ETAGEN.forEach((e,n)=>{const q=(z[e]||0)/(ALT[n]*Math.min(2.5,1+.4*b)+Math.min(3,b)*60);S.aus[e]=S.ende||S.tief>e||q>=1?AUS12[n]:Math.floor(q*AUS12[n])});S.erz={}}
const alles=S=>{S.aus={};S.wahl={};ETAGEN.forEach((e,n)=>{for(let j=0;j<AUSN[n];j++)setze(S,n,j%2)});return S};
// Fassung 12 und 13 hatten 76 kleine Ausbauten und bis zu acht schwächere Goblins je Ader: umrechnen auf die neue Teilung
const AUS12=[3,5,6,7,8,10,11,12,14];
function wahlNeu(S){if(S.wahl)return;const a=S.aus||{};S.aus={};S.wahl={};S.erz={};ETAGEN.forEach((e,n)=>{const z=Math.min(AUSN[n],Math.floor((a[e]||0)/AUS12[n]*AUSN[n]+1e-6));for(let j=0;j<z;j++)setze(S,n,j%2)});for(const m of S.minen)m.l=Math.max(1,Math.round(m.l/KRAFT));S.topf={}}
// Loren und Schmelze hatten je drei große Stufen, jetzt sind es doppelt so viele halbe. Was das Dorf mit diesem Einkommen längst hätte, steht schon da
function dorfNeu(S){const D=S.D;if(D.h)return;D.h={};S.lore*=2;S.schmelze*=2;const e=gesamt(S)*25;for(let n=0;n<400;n++){const z=dorfZiel(S);if(!z||z.p>e)break;hoch(S,z.k)}D.rang=rang(S)}
// Ältere Stände der dritten Fassung ergänzen
const ergaenze=S=>{S.D=S.D||dauer();for(const k of['vor','um','r'])S[k]=S[k]||{};S.quellen=S.quellen||[];forschNeu(S.D);offen(S,S.D.berg);for(const b in S.D.alt||{})offen(S.D.alt[b],+b);
 // Vor dem Dorf blieb beim Umzug alles zurück: Die verlassenen Minen kommen fertig wieder, das Gold wird auf die neuen Preise umgerechnet
 if(!S.D.alt){const D=S.D,b=D.berg;D.alt={};D.max=b+(S.ende?1:0);D.drachen=b+(S.ende?1:0);S.gold*=C(S)/(Math.pow(12,Math.min(2,b))*Math.pow(5,Math.max(0,b-2)));if(b){S.lore=3;S.schmelze+=3*b}for(let i=0;i<b;i++)D.alt[i]=fertig(D,i)}wahlNeu(S);for(const b in S.D.alt)wahlNeu(S.D.alt[b]);dorfNeu(S);return S};
// Eine ganz erschlossene Mine mit Drache
function fertig(D,b){const S=neu({...D,berg:b,alt:{}});S.gold=1e300;S.hacke=2;alles(S);for(let n=0;n<60&&!S.ende;n++)grab(S,naechstes(S).weg);S.minen.forEach(m=>m.l=3);for(const e of ETAGEN)if(!fehlt(S,e)&&adern(S,e).length)S.r[e]=S.vor[e]=1;S.r.d=1;delete S.D;for(const k of GEMEIN)delete S[k];return S}
// Jeder Berg rechnet in größeren Zahlen: Preise mal PB, Erz mal EB. So hilft das Gold der alten Minen am Anfang, schenkt den neuen Berg aber nicht her
const PB=2500,EB=700,C=S=>Math.pow(PB,S.D.berg),rund=x=>{const p=Math.pow(10,Math.max(0,Math.floor(Math.log10(x||1))-1));return Math.round(x/p)*p},billig=S=>Math.pow(.85,zaehl(S,'werk')),platz=S=>MAX+hat(S,'m2')+hat(S,'m6')+zaehl(S,'bett')+stufeVon(S,'huette');
// Tiefer geht es nur Etage für Etage. Jede Etage wird in kleinen Schritten ausgebaut, bezahlt mit dem Erz, das dort gehackt wird. Altes Gold hilft dabei nicht.
// Erz kommt von den Goblins und von jedem Tipp auf den großen Knopf. Jeder Ausbau steht danach im Stollen und wirkt im ganzen Berg
// w: t = Tippen, h = Hacken, g = Gold. Ist genug Erz da, stehen zwei verschiedene zur Wahl
const AUSBAU=[{k:'licht',n:'Laternen',w:'t'},{k:'fass',n:'Bierfass',w:'h'},{k:'kiste',n:'Goldkiste',w:'g'},{k:'stein',n:'Schleifstein',w:'t'},{k:'trommel',n:'Trommel',w:'h'},{k:'winde',n:'Winde',w:'g'},{k:'fahne',n:'Fahne',w:'t'}];
const PAAR=['th','hg','gt'],JE={t:3,h:.25,g:.25},AUSN=[2,3,3,3,3,4,4,4,4],VORN=AUSN.map((_,n)=>AUSN.slice(0,n).reduce((a,b)=>a+b,0)),WAS=Object.fromEntries(AUSBAU.map(a=>[a.k,a]));
const ausbau=(S,e,j)=>WAS[(S.wahl[e]||[])[j]]||AUSBAU[0],stand=(S,e)=>S.aus[e]||0,getragen=(S,e)=>!!S.um[e]||stand(S,e)>=AUSN[ETAGEN.indexOf(e)];
const zahlAus=(S,w)=>{let n=0;for(const e in S.wahl)for(const k of S.wahl[e])if(WAS[k].w===w)n++;return n};
// Die beiden Angebote für den nächsten Ausbau einer Etage. Jede Art zeigt reihum ein anderes Stück
const angebot=(S,n,j)=>[...PAAR[(VORN[n]+j)%3]].map(w=>{const L=AUSBAU.filter(a=>a.w===w);return L[zahlAus(S,w)%L.length]});
const setze=(S,n,i)=>{const e=ETAGEN[n],a=angebot(S,n,stand(S,e))[i||0];(S.wahl[e]=S.wahl[e]||[]).push(a.k);S.aus[e]=stand(S,e)+1;return a};
// So stünde die Mine nach dieser Wahl da
const probe=(S,i)=>{const q=sperre(S),T={...S,aus:{...S.aus},wahl:{...S.wahl,[q.e]:[...(S.wahl[q.e]||[])]}};setze(T,q.n,i);return T};
const hackt=S=>(1+.25*hat(S,'m1')+.5*hat(S,'m4')+.75*hat(S,'m7')+.5*stufen(S,'m9')+JE.h*zahlAus(S,'h'))*(1+.15*zaehl(S,'pilz'))*(1+.08*stufeVon(S,'bier')),froh=S=>2+hat(S,'m8');
const erzpreis=(S,n,j)=>Math.round(KOST[0]*Math.pow(KOST[1],VORN[n]+j)*Math.min(1,.35+.2*(VORN[n]+j))*(1+KOST[2]*Math.min(3,S.D.berg))*Math.pow(1.22,Math.max(0,S.D.berg-3))*(hat(S,'g6')?.85:1));
const KOST=[270,1.195,.8];
const brocken=(S,m,h)=>m.l*KRAFT*(h||hackt(S))*(m.kalt>=1?.5:1);
const riegel=(S,r)=>{let k=-1;while(k<ETAGEN.length-1&&ETAGEN[k+1]<r)k++;return k<0?null:ETAGEN[k]};
// Die Etage, an der gerade ausgebaut wird: nächster Ausbau, Erz im Lager, Preis und Tempo
function sperre(S){if(S.ende)return null;const n=ETAGEN.findIndex(e=>!getragen(S,e));if(n<0)return null;const e=ETAGEN[n],j=stand(S,e),h=hackt(S);return{e,n,j,von:AUSN[n],a:angebot(S,n,j),hat:S.erz[e]||0,soll:erzpreis(S,n,j),v:adern(S,e).reduce((x,m)=>x+brocken(S,m,h)*(m.froh>0?froh(S):1),0)}}
// Im Lager der Etage liegt höchstens Erz für zwei Ausbauten
const lagere=(S,q,x)=>{S.erz[q.e]=Math.min(Math.max(q.hat,q.soll*2),q.hat+x)};
const tippErz=S=>2+JE.t*zahlAus(S,'t')+stufeVon(S,'schmied')+2*hat(S,'g3')+5*hat(S,'g7')+3*stufen(S,'g9'),tippGold=S=>Math.max(.5,gesamt(S)*.04*(1+tippErz(S)*.05));
// mal: Verstärkung durch die Regel des Bergs
function tippe(S,mal){const q=sperre(S);if(!q||!q.v)return 0;const x=tippErz(S)*(mal||1);lagere(S,q,x);return x}
function baue(S,i){const q=sperre(S);if(!q||!q.v||q.hat<q.soll)return null;S.erz[q.e]=q.hat-q.soll;q.neu=setze(S,q.n,i);return q}
const kannst=(S,i)=>{const r=i/W|0;if(r>=H-1)return false;if(S.f[i])return true;if(!bahn(i)||schicht(r)>S.hacke)return false;const e=riegel(S,r);return e==null||getragen(S,e)};
// Drei Adern gleicher Sorte in Betrieb: alle davon doppelt, ab fünf dreifach
const mal=(n,S)=>n<(S&&hat(S,'o3')?2:3)?1:n<5?2:3,sorte=(S,t)=>S.minen.reduce((n,m)=>n+(m.t===t),0);
const faktor=S=>(1+S.schmelze*.25)*(1+.06*S.lore)*(S.D.drachen?1+.1*stufeVon(S,'hort'):1)*(S.ende?hat(S,'o5')?4:3:1)*(1+(S.D.drachen-(S.ende?1:0))*(hat(S,'o5')?1.5:1))*(hat(S,'o2')?1.3:1)*(hat(S,'o4')?1.5:1)*(hat(S,'o6')?2:1)*(hat(S,'o8')?3:1)*Math.pow(1.5,stufen(S,'o9'))*(1+JE.g*zahlAus(S,'g'))*(1+.25*S.quellen.length);
const feldpreis=(S,q,n)=>S.minen.length?FELD[Math.min(2,q)]*Math.pow(1.055,S.gebaut[q]+n)*C(S)*(hat(S,'g1')?.75:1)*billig(S):0; // bis zur ersten Ader gräbt der Trupp umsonst
function sprengung(S,i){const c=i%W,r=i/W|0,L=[],w=hat(S,'g2')?W:2;for(let x=-w;x<=w;x++)if(drin(c+x,r))L.push(idx(c+x,r));return L} // Dynamit reißt die Etage auf, nie Decke oder Boden
// Was kostet und bringt dieser Weg? Dynamit sprengt umsonst
function rechne(S,weg){const auf=new Set(),holen=new Set(),E=[],n=[0,0,0,0];let kosten=0;
 const nimm=(i,e)=>{const d=S.d[i];if(!d||holen.has(i))return;holen.add(i);const t='ksar'.indexOf(d);if(t>=0)e.push({i,ader:1,t});else if(d==='G')e.push({i,goblin:1});else if(d==='L')e.push({i,lava:1});else{const L=sprengung(S,i);e.push({i,bumm:L});for(const j of L){if(!S.f[j])auf.add(j);nimm(j,e)}}};
 for(const i of weg){const e=[];if(!S.f[i]&&!auf.has(i)){const q=schicht(i/W|0);kosten+=feldpreis(S,q,n[q]++);auf.add(i)}nimm(i,e);E.push(e)}
 return{kosten:Math.ceil(kosten-1e-6),felder:n,E,auf:[...auf],holen:[...holen]}}
function verbunden(S){const A=new Set([4]),q=[4];while(q.length){const i=q.pop();for(const[x,y]of NACH){const c=i%W+x,r=(i/W|0)+y,j=idx(c,r);if(drin(c,r)&&S.f[j]&&!A.has(j)){A.add(j);q.push(j)}}}return A}
// Kürzester Weg vom Netz zum Feld, höchstens max neue Felder
function hin(S,ziel,max){if(!kannst(S,ziel))return null;const D=new Map(),vor=new Map(),F=[[...verbunden(S)]];for(const i of F[0])D.set(i,0);
 for(let k=0;k<=max;k++){const akt=F[k]||[];for(let q=0;q<akt.length;q++){const i=akt[q];if(D.get(i)!==k)continue;if(i===ziel){const w=[i];let j=i;while(vor.has(j)){j=vor.get(j);w.unshift(j)}return w}
   for(const[x,y]of NACH){const c=i%W+x,r=(i/W|0)+y,j=idx(c,r);if(!drin(c,r)||!kannst(S,j))continue;const n=k+(S.f[j]?0:1);if(D.has(j)&&D.get(j)<=n)continue;D.set(j,n);vor.set(j,i);(F[n]=F[n]||[]).push(j)}}}return null}
// Weg durch offene Stollen
function laufe(f,a,b){if(a===b)return[a];const vor=new Map([[a,-1]]),q=[a];for(let k=0;k<q.length;k++){const i=q[k];for(const[x,y]of NACH){const c=i%W+x,r=(i/W|0)+y,j=idx(c,r);if(!drin(c,r)||vor.has(j)||!f[j]&&j!==b)continue;vor.set(j,i);if(j===b){const w=[j];let p=i;while(p>=0){w.unshift(p);p=vor.get(p)}return w}q.push(j)}}return null}
// Wege der Träger: von jeder Ader durch die Stollen zum Schacht. Neu rechnen, sobald gegraben wurde
function wege(S){for(const m of S.minen){const w=laufe(S.f,m.i,4);if(w)m.w=w}}
const tempo=S=>1.15*(1+Math.min(12,S.lore)*.2),PACK=15; // Felder je Sekunde; ein Träger schafft höchstens, was in 15 Sekunden abgebaut wird
const abbau=(S,m)=>ERZ[m.t].w*Math.pow(EB,S.D.berg)*m.l*KRAFT*mal(sorte(S,m.t),S)*faktor(S)*hackt(S)*(m.kalt>=1?.5:1);
const runde=(S,m)=>2*(m.w?m.w.length:9)/tempo(S)+.6;
const einkommen=S=>S.minen.reduce((g,m)=>g+abbau(S,m)*Math.min(1,PACK/runde(S,m)),0);
function grab(S,weg){const R=rechne(S,weg);if(!R.auf.length&&!R.holen.length||R.kosten>S.gold)return null;S.gold-=R.kosten;for(let q=0;q<4;q++)S.gebaut[q]+=R.felder[q];for(const i of R.auf)S.f[i]=1;for(const i of weg)S.f[i]=1;
 let frei=0;for(const i of R.holen){const t='ksar'.indexOf(S.d[i]);if(t>=0)S.minen.push({i,t,l:1,p:0,x:0,last:0,froh:0});if(S.d[i]==='G')frei++;if(S.d[i]==='L')S.quellen.push(i);delete S.d[i]}
 while(frei-->0){const m=S.minen.filter(m=>m.l<platz(S)).sort((a,b)=>ERZ[b.t].w-ERZ[a.t].w)[0];if(m)m.l++}
 S.zuege++;wege(S);for(const i of verbunden(S))S.tief=Math.max(S.tief,i/W|0);R.drache=!S.ende&&S.tief>=31;if(R.drache){S.ende=1;S.D.drachen++;S.D.max=Math.max(S.D.max,S.D.berg+1)}return R}
// Eine Zeitspanne Betrieb. x läuft 0 (Ader) bis 1 (oben) mit Last und bis 2 leer zurück. zu: Adern, die im Bild noch nicht erreicht sind
function betrieb(S,dt,zu){const A=[];S.zeit+=dt;const qe=sperre(S);if(qe&&qe.v){const L=zu?adern(S,qe.e).filter(m=>zu.has(m.i)):[];lagere(S,qe,Math.max(0,qe.v-L.reduce((x,m)=>x+brocken(S,m),0))*dt)}for(const m of S.minen){if(zu&&zu.has(m.i))continue;m.froh=Math.max(0,m.froh-dt);if(artVon(S.D.berg)===1)m.kalt=S.vor[m.i/W|0]?0:Math.min(1,(m.kalt||0)+dt/50);else m.kalt=0;const a=abbau(S,m)*(m.froh>0?froh(S):1);m.p=Math.min(a*PACK*1.5,m.p+a*dt);const v=tempo(S)/(m.w?m.w.length:9);
  if(m.x===0){if(m.p>=a*1.2){m.last=Math.min(m.p,a*PACK);m.p-=m.last;m.x=1e-6}}else{const alt=m.x;m.x+=v*dt;if(alt<1&&m.x>=1){S.gold+=m.last;S.gesamt+=m.last;A.push({m,g:m.last});m.last=0}if(m.x>=2)m.x=0}}return A}
const gprei=(S,m)=>rund(ERZ[m.t].p*C(S)*Math.pow(2.8,m.l-1)),goblinpreis=(S,m)=>m.l>=platz(S)?null:gprei(S,m);
function stelleEin(S,m){const p=goblinpreis(S,m);if(p==null||S.gold<p)return false;S.gold-=p;m.l++;m.kalt=0;return true}
// Vorarbeiter: Ist eine Etage ganz erschlossen, holt er dort nach und nach selbst Goblins dazu. Er rührt das Gold des Spielers nie an, sein Topf füllt sich im Takt der Etage
const VOR=[90,2500,40000],adern=(S,e)=>S.minen.filter(m=>(m.i/W|0)===e),fehlt=(S,e)=>{let n=0;for(let c=0;c<W;c++)if('ksar'.includes(S.d[e*W+c]||'-'))n++;return n};
const vorpreis=(S,e)=>S.vor[e]||fehlt(S,e)||!adern(S,e).length?null:rund(VOR[Math.min(2,schicht(e))]*C(S)*(hat(S,'m3')?.5:1));
function stelleVor(S,e){const p=vorpreis(S,e);if(p==null||S.gold<p)return false;S.gold-=p;S.vor[e]=1;return true}
function vorarbeit(S,dt){const A=[];S.topf=S.topf||{};for(const e of ETAGEN){if(!S.vor[e])continue;const L=adern(S,e),m=L.filter(m=>m.l<platz(S)).sort((a,b)=>gprei(S,a)/ERZ[a.t].w-gprei(S,b)/ERZ[b.t].w)[0];if(!m){S.topf[e]=0;continue}
 const p=gprei(S,m);S.topf[e]=Math.min(p,(S.topf[e]||0)+L.reduce((s,m)=>s+abbau(S,m),0)*(dt||1));if(S.topf[e]>=p){S.topf[e]=0;m.l++;m.kalt=0;A.push(m)}}return A}
const leute=S=>{const q={graben:4+S.hacke,hacken:S.minen.reduce((n,m)=>n+m.l,0),tragen:S.minen.length,wachen:Object.keys(S.vor).length};q.alle=q.graben+q.hacken+q.tragen+q.wachen;return q};
// Das Dorf: Sieben Häuser, jedes lässt sich ohne Ende ausbauen. Mit jeder Stufe wächst das Dorf, mit jedem Rang kommen ein neues Haus oder neuer Schmuck und zwei Runen dazu
// b: erster Preis, g: Preis je Stufe, r: ab welchem Rang. Rund fünf Stufen kosten so viel mehr wie ein Berg weiter
const HAUS={lore:{n:'Loren',b:150,g:4.6,r:1},schmelze:{n:'Schmelze',b:400,g:4.6,r:1},bier:{n:'Bierhalle',b:4000,g:4.6,r:2},schmied:{n:'Schmiede',b:30000,g:4.6,r:3},huette:{n:'Goblinhütten',b:4e5,g:900,r:4},schatz:{n:'Schatzkammer',b:1.5e6,g:4.6,r:5},hort:{n:'Drachenhort',b:1e7,g:4.6,r:6}};
const RANG=[0,6,13,20,30,42,56,72,90],RNAME=['Lagerplatz','Weiler','Kleines Dorf','Dorf','Großes Dorf','Marktflecken','Goblinstadt','Große Stadt','Goldene Stadt'];
const stufeVon=(S,k)=>k==='lore'||k==='schmelze'?S[k]:S.D.h&&S.D.h[k]||0,hoch=(S,k)=>{if(k==='lore'||k==='schmelze')S[k]++;else S.D.h[k]=stufeVon(S,k)+1};
const groesse=S=>Object.keys(HAUS).reduce((n,k)=>n+stufeVon(S,k),0),schwelle=r=>r<=RANG.length?RANG[r-1]:RANG[RANG.length-1]+20*(r-RANG.length),rang=S=>{const n=groesse(S);let r=1;while(schwelle(r+1)<=n)r++;return r};
const rname=r=>RNAME[Math.min(r,RNAME.length)-1]+(r>RNAME.length?' '+(r-RNAME.length+1):'');
const steht=(S,k)=>rang(S)>=HAUS[k].r&&(k!=='hort'||S.D.drachen>0);
// Das billigste Haus ist an der Reihe
const dorfZiel=S=>Object.keys(HAUS).filter(k=>steht(S,k)).map(k=>({k,p:preis(S,k)})).sort((a,b)=>a.p-b.p)[0];
const danach=(S,w)=>{const T={...S,D:{...S.D,h:{...S.D.h}}};hoch(T,w);return T};
const preis=(S,w)=>{if(HAUS[w])return rund(HAUS[w].b*Math.pow(HAUS[w].g,stufeVon(S,w))*(w==='schmelze'&&hat(S,'o7')?.5:1));const p=PREIS[w][S[w]];return p==null?null:rund(p*C(S)*billig(S))};
// Gibt beim Aufstieg des Dorfs den neuen Rang zurück
function kaufe(S,w){const p=preis(S,w);if(p==null||S.gold<p||HAUS[w]&&!steht(S,w))return false;S.gold-=p;if(!HAUS[w]){S[w]++;return true}hoch(S,w);const r=rang(S);if(r>S.D.rang){S.D.runen+=2*(r-S.D.rang);S.D.rang=r;return{rang:r}}return true}
const fund=S=>Math.max(4,Math.round(gesamt(S)*10*(1+.25*stufeVon(S,'schatz'))));
// Während man weg war: ein Viertel des Betriebs, bis das Lager voll ist (vier Minuten Einkommen). So bleibt der nächste Schritt ein Schritt
const weg=(S,sek)=>sek<60?0:Math.floor(gesamt(S)*Math.min(sek*.25,240*(1+hat(S,'o1'))*(1+hat(S,'m5'))*(1+.25*stufeVon(S,'schatz'))));
// Gehackt wird auch, während man weg ist: halb so schnell, bis das Lager der Etage voll ist
function schaffe(S,sek){const q=sek<60?null:sperre(S);if(q)lagere(S,q,q.v*sek*.5*(1+hat(S,'m5')))}
// Spielstand der zweiten Fassung (kreuz und quer) mitnehmen: gleiche Adern, gleiche Goblins, neue Ordnung
function umzug(a){const S=alles(neu());for(const k of['hacke','lore','schmelze'])S[k]=a[k]||0;let g=a.gold||0;const L=[...a.minen].sort((x,y)=>x.i-y.i),l=[];S.gold=1e15;
 for(const m of L){const w=Object.keys(S.d).filter(i=>S.d[i]==='ksar'[m.t]).map(i=>hin(S,+i,60)).filter(Boolean).sort((x,y)=>x.length-y.length)[0];if(w){grab(S,w);l.push([w[w.length-1],m.l])}else{const n=S.minen.find(q=>q.t===m.t&&!l.some(e=>e[0]===q.i));if(n)l.push([n.i,m.l]);else g+=ERZ[m.t].p*3}}
 if(a.ende){const w=hin(S,31*W+SCHACHT,60);if(w)grab(S,w)}for(const[i,n]of l){const m=S.minen.find(m=>m.i===i);if(m)m.l=Math.max(m.l,n)}
 for(const k of['zuege','gesamt','zeit','da'])S[k]=a[k]||0;delete S.aus;delete S.wahl;delete S.D.h;offen(S,0);S.ende=a.ende||0;S.gold=g;return S}
const K={KRAFT,HAUS,stufeVon,groesse,schwelle,rang,rname,steht,dorfZiel,angebot,probe,setze,gegend,AUSBAU,AUSN,ausbau,stand,tippErz,tippGold,tippe,baue,hackt,froh,REIHEN,stufen,runenpreis,kannForsche,getragen,sperre,brocken,alles,schaffe,EB,PB,BERGE,artVon,bergname,FORSCH,RUNEN,hat,forsche,runen,UMBAU,umbar,umpreis,baueUm,nachUmbau,umbauRat,naechstes,wechsle,verdienst,nebenher,gesamt,zaehl,ergaenze,platz,dauer,VOR,adern,fehlt,vorpreis,stelleVor,vorarbeit,leute,danach,SCHACHT,ETAGEN,bahn,umzug,W,H,ERZ,PREIS,MAX,NACH,schicht,neu,idx,drin,kannst,mal,sorte,faktor,sprengung,rechne,verbunden,hin,laufe,wege,tempo,abbau,einkommen,grab,betrieb,goblinpreis,stelleEin,preis,kaufe,fund,weg};
if(typeof module!=='undefined')module.exports=K;else root.BergKern=K;
})(typeof window!=='undefined'?window:globalThis);
