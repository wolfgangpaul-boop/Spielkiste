// Limoburg: Regeln der Handelskette. Reines Rechnen ohne Bild, damit der Rechenspieler dieselben Regeln nutzt.
// Wenige große Betriebe, zwischen ihnen Karren. Jeder Betrieb hat ein Ausgangslager; ist es voll, stockt er.
(()=>{
const WARE={zitrone:'Zitronen',saft:'Saft',flasche:'Flaschen',zucker:'Zucker',eis:'Eis',limo:'Limonade'};
// takt: Stück je Sekunde auf Stufe 1, braucht: Waren je Stück, ab: Land, in dem der Betrieb dazukommt
const BETRIEB={
 hain:{name:'Plantage',gibt:'zitrone',braucht:[],takt:.8,preis:0,basis:30,ab:1,wozu:'Hier wachsen die Zitronen.'},
 presse:{name:'Presse',gibt:'saft',braucht:['zitrone'],takt:.7,preis:40,basis:60,ab:1,wozu:'Macht aus Zitronen Saft.'},
 glas:{name:'Glashütte',gibt:'flasche',braucht:[],takt:.7,preis:150,ab:1,wozu:'Bläst die Flaschen für die Abfüllung.'},
 abfuell:{name:'Abfüllung',gibt:'limo',braucht:['saft','flasche'],takt:.6,preis:320,ab:1,wozu:'Füllt den Saft in Flaschen.'},
 zucker:{name:'Zuckermühle',gibt:'zucker',braucht:[],takt:.6,preis:9000,basis:1500,ab:2,wozu:'Süße Limonade bringt mehr Geld.'},
 eis:{name:'Eishaus',gibt:'eis',braucht:[],takt:.55,preis:60000,basis:5000,ab:3,wozu:'Kalte Limonade bringt noch mehr Geld.'},
 markt:{name:'Markt',gibt:null,braucht:['limo'],takt:.5,preis:0,ab:1,wozu:'Hier verkaufst du, was deine Betriebe herstellen.'},
 tor:{name:'Stadttor',gibt:null,braucht:[],takt:.5,preis:0,ab:1,wozu:'Ein schöneres Tor lockt mehr Kunden in die Stadt.'}};
/* Karls Erfindungen. Eine neue braucht hier eine Zeile und in limoburg-welt.js ein Modell mit Platz.
   f: Preis in Sekunden Einkommen, t: Bauzeit in Sekunden, ab: gewonnene Markttage, wirkt: Betriebe, die doppelt so schnell werden */
const ERFINDUNG=[
 {k:'kanone',r:0,n:'Zitronenkanone',w:'Plantage doppelt so schnell',wirkt:['hain']},
 {k:'zeppelin',r:0,n:'Limo-Zeppelin',w:'Jeder Kunde kauft doppelt so viel',wirkt:['tor']},
 {k:'wolke',r:0,n:'Zuckerwolke',w:'Zuckermühle doppelt so schnell',wirkt:['zucker'],haus:'zucker'},
 {k:'yeti',r:0,n:'Eis-Yeti',w:'Eishaus doppelt so schnell',wirkt:['eis'],haus:'eis'},
 {k:'fluester',r:0,n:'Zitronenflüsterer',w:'Plantage noch einmal doppelt so schnell',wirkt:['hain']},
 {k:'orgel',r:1,n:'Blubberorgel',w:'Jede Flasche bringt 30 % mehr',preis:1.3},
 {k:'vulkan',r:1,n:'Limonadenvulkan',w:'Jede Flasche bringt 50 % mehr',preis:1.5,ab:7},
 {k:'laser',r:1,n:'Hydro-Laser-Umwandler',w:'Jede Flasche bringt doppelt so viel',preis:2,ab:14},
 {k:'rad',r:2,n:'Hamsterpresse',w:'Presse doppelt so schnell',wirkt:['presse']},
 {k:'geist',r:2,n:'Flaschengeist',w:'Glashütte doppelt so schnell',wirkt:['glas']},
 {k:'krake',r:2,n:'Abfüllkrake',w:'Abfüllung doppelt so schnell',wirkt:['abfuell']},
 {k:'robo',r:2,n:'Kellner-Roboter',w:'Markt doppelt so schnell',wirkt:['markt']}];
// Drei Richtungen. Man wählt, welche als Nächstes weitergeht, je Richtung der Reihe nach
const RICHTUNG=['Menge','Qualität','Maschinen'];
// Die wievielte Forschung ab wie vielen Markttagen, ihr Preis in Sekunden Einkommen und ihre Dauer
const F_AB=[1,2,3,4,6,7,9,10,12,14,16,18],F_PREIS=[45,70,100,130,150,170,190,210,230,250,270,300],F_ZEIT=[25,45,60,75,85,95,105,115,125,140,155,175];
const preisE_=s=>ERFINDUNG.reduce((m,e)=>e.preis&&hatE(s,e.k)?m*e.preis:m,1);
const hatE=(s,k)=>!!(s.erf&&s.erf[k]);
const REIHE=Object.keys(BETRIEB);
// Was der Bahnhof verkauft, richtet sich danach, wie weit die Kette schon reicht
const PREIS={zitrone:2,saft:9,limo:26};
const ZUSATZ={zucker:2.4,eis:2.6};// Zutat in der Abfüllung vervielfacht den Preis
// Nach dem goldenen Rathaus: neue Stadt gründen. Man fängt klein an, aber jede Flasche bringt das Dreifache, und die Sorten bleiben.
const STADT=['Limoburg','Neuhafen','Birkenfeld','Goldtal','Lindenfurt','Rosenbrück','Silbersee','Kronstein'];
const stadtName=s=>{const i=(s.stadt||1)-1;return STADT[i%STADT.length]+(i>=STADT.length?' '+(Math.floor(i/STADT.length)+1):'')};
function neueStadt(s){if(!s.fertig)return null;const n=neu();for(const k of['sorten','st_','tips','reisen','verdient','stars'])if(s[k]!==undefined)n[k]=s[k];n.geliefert=s.geliefert;n.stadt=(s.stadt||1)+1;n.gesamt=(s.gesamt||0)+s.zeit;geschafft(n);return n}
const LAND=['','Limonadenstand','Kontor','Handelshaus','Rathaus','Goldenes Rathaus'];
const RATHAUS=[0,0,6000,190000,2500000,14000000];// Preis der nächsten Stufe
const LW_=[1,1,1.9,3,5.5,11],landwert=n=>LW_[Math.min(5,n)];
const WELLEN=[0,3,3,4,5,6],wellen=s=>WELLEN[Math.min(5,s.land)];// Markttage je Stufe
/* Drei Produkte, die Presse macht immer nur eines: s.fokus. s.wunsch ist, was die Leute gerade am liebsten mögen.
   Wer das Passende anbietet, bekommt mehr dafür. Eine neue Ware braucht hier eine Zeile und in limoburg.js ein Bild. */
const PRODUKT=[{k:'limo',n:'Limo',f:'#ffd21f'},{k:'ingwer',n:'Ingwer',f:'#f08a24'},{k:'sirup',n:'Sirup',f:'#dd2f5c'}];
const PASST=1.6,SONST=.8,GERN=.75;// Preis bei Treffer, Preis sonst, Anteil der Kunden mit dem beliebtesten Wunsch
const wahl=s=>!!s.b.presse&&s.wahl;// ab wann es die Auswahl gibt
const malP=s=>wahl(s)?(p=>p*PASST+(1-p)*SONST)(s.fokus===s.wunsch?GERN:(1-GERN)/2):1;
const wunschP=s=>!wahl(s)?0:Math.random()<GERN?s.wunsch:(s.wunsch+1+(Math.random()*2|0))%3;
function mode(s,dt,f){if(!s.b.presse||s.tag)return;s.modeT-=dt;if(s.modeT>0)return;const erst=!s.wahl;s.wahl=1;s.modeT=50+Math.random()*30;s.wunsch=(s.wunsch+1+(erst?0:Math.random()*2|0))%3;for(const q of s.kd||[])if(q.ph==='hin')q.w=wunschP(s);f&&f('mode',s.wunsch,erst)}
function stelleUm(s,i){if(s.fokus===i||!wahl(s))return false;s.fokus=i;return true}
// Eine Zitrone von Hand und eine goldene bringen einen kleinen Teil des Einkommens
const tippWert=s=>Math.max(1,einkommen(s)*.06),goldWert=s=>Math.max(10,einkommen(s)*4);
function geschafft(s){s.b.presse=s.b.presse||{s:1,l:0};s.geld=Math.max(s.geld,60);return s}
// Darf dieser Betrieb schon gebaut werden? Neues kommt eines nach dem anderen.
const NACH={presse:'hain',glas:'presse',abfuell:'glas',eis:'zucker'};
const frei=(s,k)=>!s.b[k]&&BETRIEB[k].ab<=s.land&&(!NACH[k]||!!s.b[NACH[k]]);
const neu=()=>({v:6,geld:0,land:1,fokus:0,wunsch:0,modeT:14,wahl:0,b:{hain:{s:1,l:0},markt:{s:1,l:0},tor:{s:1,l:0}},w:{},ein:{},welle:0,sieg:0,zeit:0,verdient:0,kaputt:null,auftrag:null,auftragAb:90,getan:{},pech:0,sorten:['klassisch'],doppelt:0,geliefert:0,runde:0,tips:{}});
const stufe=(s,k)=>s.b[k]?s.b[k].s:0;
const meilen=n=>Math.pow(2,Math.floor(n/10));// alle zehn Stufen doppelt so schnell
const mehrE=(s,k)=>ERFINDUNG.reduce((m,e)=>e.wirkt&&e.wirkt.includes(k)&&hatE(s,e.k)?m*2:m,1);
const takt=(s,k,n=stufe(s,k))=>n?mehrE(s,k)*BETRIEB[k].takt*(1+.22*(n-1))*meilen(n):0;
const lager=(s,k,n=stufe(s,k))=>Math.round(12+takt(s,k,n)*14);
// je Stufe des Rathauses kosten Ausbauten mehr, damit die Einnahmen nicht davonlaufen
const TEUER=[1,1.15,3,16,45,65];
// ab dem Handelshaus rücken die Grundpreise zusammen, sonst wartet man nur noch auf den teuersten Betrieb
const NAH=[0,0,0,.5,.7,.85],grundP=(s,k)=>{const b=BETRIEB[k].basis||BETRIEB[k].preis||30,a=NAH[s.land];return Math.pow(b,1-a)*Math.pow(1500,a)};
const ausbau=(s,k)=>Math.round(TEUER[s.land]*grundP(s,k)*.6*Math.pow(k==='tor'?1.2:1.225,stufe(s,k)-1));
const wagenPreis=(s,k)=>Math.round(TEUER[s.land]*grundP(s,k)*.7*Math.pow(1.75,(s.w[k]||1)-1));
// Wohin die Ware eines Betriebs fährt. Fehlt der nächste Betrieb noch, geht sie gleich zum Bahnhof.
function ziel(s,k){
 if(k==='hain')return s.b.presse?'presse':'markt';
 if(k==='presse')return s.b.abfuell?'abfuell':'markt';
 if(k==='abfuell')return'markt';
 if(k==='glas'||k==='zucker'||k==='eis')return s.b.abfuell?'abfuell':null;
 return null}
const braucht=(s,k)=>k==='markt'?[]:k==='abfuell'?[...BETRIEB.abfuell.braucht,...(s.b.zucker?['zucker']:[]),...(s.b.eis?['eis']:[])]:BETRIEB[k].braucht;
const stueck=(s,w)=>PREIS[w]*(w==='limo'?(s.b.zucker?ZUSATZ.zucker:1)*(s.b.eis?ZUSATZ.eis:1):1)*landwert(s.land)*(1+.05*s.sieg)*(1+.04*(s.sorten.length-1+sterne(s)))*(s.doppelt>0?2:1)*preisE_(s)*Math.pow(3,(s.stadt||1)-1);
const fuhre=(s,k)=>(s.w[k]||1)*takt(s,k,1)*1.6*meilen(stufe(s,k))*(1+.1*(stufe(s,k)-1));// Stück je Sekunde, die die Karren schaffen
// Eingangslager je Betrieb und Ware
const ein=(s,k,w)=>(s.ein[k+'.'+w]||0);
const einMax=(s,k)=>Math.round(16+takt(s,k)*18);
const verkauft=s=>s.b.abfuell?'limo':s.b.presse?'saft':'zitrone';
/* Ein Schritt. Meldet Verkäufe und Fuhren an f, damit das Bild Zahlen und Karren zeigen kann. */
function schritt(s,dt,f){
 s.zeit+=dt;if(s.bau){s.bau.rest-=dt;if(s.bau.rest<=0&&!s.tag){const k=s.bau.k;s.bau=null;(s.erf=s.erf||{})[k]=1;f&&f('erfunden',k)}}if(s.reise&&s.reise.rest>0)s.reise.rest-=dt;if(s.doppelt>0)s.doppelt-=dt;const st={};
 for(const k of REIHE){const b=s.b[k];if(!b||k==='markt'||k==='tor')continue;
  if(s.kaputt===k){st[k]='kaputt';continue}
  const max=lager(s,k);let n=takt(s,k)*dt,grund='';
  if(b.l>=max-.01){st[k]='voll';b.steht=(b.steht||0)+dt;continue}
  for(const w of braucht(s,k)){const v=ein(s,k,w);if(v<n){n=v;grund=w}}
  n=Math.min(n,max-b.l);for(const w of braucht(s,k))s.ein[k+'.'+w]-=n;b.l+=n;st[k]=grund?'wartet:'+grund:'laeuft'}
 for(const k of REIHE){const b=s.b[k],z=b&&ziel(s,k);if(!z)continue;
  const w=BETRIEB[k].gibt;let n=Math.min(b.l,fuhre(s,k)*dt);
  if(z!=='markt')n=Math.min(n,Math.max(0,einMax(s,z)-ein(s,z,w)));
  if(n<=0)continue;b.l-=n;abliefern(s,k,z,w,n,f)}
 mode(s,dt,f);kunden(s,dt,f,st);
 if(s.auftragAb>0&&s.b.abfuell){s.auftragAb-=dt;if(s.auftragAb<=0&&!s.auftrag){const n=Math.max(12,Math.round(takt(s,'abfuell')*70/6)*6);s.auftrag={n,hat:0,lohn:Math.round(n*stueck(s,'limo')*.9),an:false}}}
 s.st=st;return st}
function abliefern(s,k,z,w,n,f){const q=z+'.'+w;const max=z==='markt'?einMax(s,z):1e99;let v=ein(s,z,w)+n;if(v>max){s.b[k].l+=v-max;v=max}s.ein[q]=v;f&&f('fuhre',k,z,n)}
/* ---------- Kunden: jeder kommt durchs Tor, stellt sich an, kauft und geht mit seiner Ware ---------- */
const HIN=9,PLATZ=4;// Sekunden vom Tor bis zum Stand, Plätze je Schlange
const staende=(s,n=stufe(s,'markt'))=>1+(n>=3)+(n>=6)+(n>=10)+(n>=15);
const nachfrage=s=>takt(s,'tor')*1.6;// Stück je Sekunde, die alle Kunden zusammen wollen
const strom=s=>(s.tag?1.5:Math.min(1.1,.4+.05*s.land+.012*stufe(s,'tor')));// Kunden je Sekunde
const warten=(s,i)=>s.kd.filter(q=>q.st===i&&(q.ph==='wart'||q.ph==='hin'));
let nr=0;
function kunden(s,dt,f,st){const frisch=!s.kd&&!s.bedient,K=s.kd||(s.kd=[]),w=verkauft(s),key='markt.'+w,S=staende(s),R=strom(s);
 s.neuK=(s.neuK||0)-dt;if(s.neuK<=0&&K.length<44){s.neuK+=1/R*(.7+Math.random()*.6);if(s.neuK<0)s.neuK=0;let b=0,bn=99;for(let i=0;i<S;i++){const n=warten(s,i).length;if(n<bn){bn=n;b=i}}
  if(bn<(s.tag?9:PLATZ))K.push({id:++nr,m:Math.random()*8|0,st:b,w:wunschP(s),ph:'hin',t:0,d:Math.random()*.3,n:nachfrage(s)/strom({...s,tag:0}),so:s.sorten[Math.random()*s.sorten.length|0]})}
 const v=takt(s,'markt')*1.6/S;let leer=0;
 if(frisch)for(let i=0;i<3;i++)K.unshift({id:-1-i,m:[0,3,5][i],st:0,w:0,ph:'wart',t:0,d:0,n:nachfrage(s)/strom(s),so:s.sorten[0]});
 for(let i=0;i<S;i++){const q=K.find(q=>q.st===i&&q.ph==='wart');if(!q)continue;q.d+=dt*(s.tag?(.25+.08*S)*s.tag.gut/S:v/q.n);if(q.d>=1){if(!verkaufe(s,q,1,f)){q.d=1;leer++}}}
 for(let i=K.length;i--;){const q=K[i];q.t+=dt;if(q.ph==='hin'&&q.t>=(s.tag?HIN*.6:HIN)){q.ph='wart';q.t=0}else if(q.ph==='weg'&&q.t>HIN)K.splice(i,1)}
 s.leer=leer?Math.min(3,(s.leer||0)+dt):Math.max(0,(s.leer||0)-dt*3);st.markt=s.leer>1?'leer':'laeuft';s.schlange=S?K.filter(q=>q.ph==='wart').length/S:0}
function verkaufe(s,q,mal,f){const key='markt.'+verkauft(s);let n=s.tag?Math.min(q.n,durchsatz(s)*1.1):q.n;if(!s.tag){const da=s.ein[key]||0;if(da<n*(mal>1?.35:1))return false;n=Math.min(n,da);s.ein[key]-=n}const passt=wahl(s)&&q.w===s.fokus,g=n*stueck(s,verkauft(s))*mal*(wahl(s)?passt?PASST:SONST:1);q.gut=passt;q.f=s.fokus;kasse(s,g,f);q.ph='weg';q.t=0;q.hat=1;s.bedient=(s.bedient||0)+1;if(s.tag)s.tag.du++;f&&f('verkauf',q,g);return true}
// Antippen bedient sofort und bringt ein Viertel Trinkgeld.
function bediene(s,q,f){if(q.ph==='wart')return verkaufe(s,q,1.25,f)?'verkauft':'leer';return null}
function kasse(s,g,f){s.geld+=g;s.verdient+=g;f&&f('geld',g);if(s.auftrag&&s.auftrag.an){s.auftrag.hat+=g/stueck(s,'limo');if(s.auftrag.hat>=s.auftrag.n){s.geld+=s.auftrag.lohn;f&&f('auftrag',s.auftrag.lohn);s.auftrag=null;s.auftragAb=45;s.geliefert++}}}
// Antippen: schiebt an. Ein voller Betrieb schickt sofort alles los, ein anderer arbeitet einen Moment vor.
function antippen(s,k,f){const b=s.b[k];if(!b||k==='tor')return 0;
 if(s.kaputt===k){s.kaputt=null;return'repariert'}
 if(k==='markt')return 0;
 const z=ziel(s,k),w=BETRIEB[k].gibt;let n=b.l;if(z&&z!=='markt')n=Math.min(n,Math.max(0,einMax(s,z)*1.5-ein(s,z,w)));if(z&&n>=1){b.l-=n;abliefern(s,k,z,w,n,f);return n}
 return 0}
// Wo es klemmt: der Betrieb, der die Kette am stärksten bremst, und was dagegen hilft
function engpass(s){if(s.kaputt)return{k:s.kaputt,art:'kaputt'};
 const L=REIHE.filter(k=>s.b[k]&&(k==='markt'||k==='tor'||ziel(s,k))).map(k=>({k,t:k==='markt'||k==='tor'?takt(s,k)*1.6:takt(s,k),f:k==='markt'||!ziel(s,k)?1e99:fuhre(s,k)}));
 let m=null;for(const q of L)for(const[a,v]of[['ausbau',q.t],['wagen',q.f]])if(!m||v<m.v)m={k:q.k,art:a,v};return m}
// Lohnt der Ausbau gerade? Nur Betriebe, die nicht ohnehin weit voraus sind, bekommen ihr Zeichen in der Stadt
const lohnt=(s,k)=>{const e=engpass(s);if(e.k===k)return true;if(k!=='markt'&&k!=='tor'&&!ziel(s,k))return false;return takt(s,k)*(k==='markt'||k==='tor'?1.6:1)<e.v*(s.b.abfuell?1.5:1.25)};
const durchsatz=s=>{const m=engpass(s);return m.v||0};
const einkommen=s=>durchsatz(s)*stueck(s,verkauft(s))*malP(s);
const zahlE=s=>ERFINDUNG.filter(e=>hatE(s,e.k)).length;
const preisE=(s,e)=>{const i=zahlE(s),w=e.k+i,n=Math.max(300,einkommen({...s,doppelt:0,fokus:s.wunsch})*F_PREIS[Math.min(11,i)]),z=Math.pow(10,Math.max(1,Math.floor(Math.log10(n))-1));s.pE=s.pE||{};return s.pE[w]||(s.pE[w]=Math.ceil(n/z)*z)};
// Je Richtung das Nächste: tage sagt, wie viele Markttage noch fehlen, haus, welches Gebäude noch fehlt
function wahlE(s){const sieg=s.stadt>1?99:s.sieg,ab=F_AB[Math.min(11,zahlE(s))];return RICHTUNG.map((n,r)=>{const L=ERFINDUNG.filter(e=>e.r===r),e=L.find(e=>!hatE(s,e.k)&&!(s.bau&&s.bau.k===e.k)&&!(e.haus&&!s.b[e.haus]&&L.some(q=>q!==e&&!hatE(s,q.k)&&!q.haus)))||null,tage=e?Math.max(0,Math.max(ab,e.ab||0)-sieg):0,haus=e&&e.haus&&!s.b[e.haus]?e.haus:'';return{r,n,L,e,tage,haus,ok:!!e&&!tage&&!haus&&!s.bau}})}
const kannE=s=>{const L=wahlE(s).filter(q=>q.ok).map(q=>q.e);return L.length?L.reduce((a,b)=>preisE(s,b)<preisE(s,a)?b:a):null};
function erfinde(s,k){const q=wahlE(s).find(q=>q.ok&&q.e.k===k);if(!q)return false;const p=preisE(s,q.e);if(s.geld<p)return false;s.geld-=p;const t=F_ZEIT[Math.min(11,zahlE(s))];s.bau={k,rest:t,t};return true}
function kaufe(s,k,art){const neuB=!s.b[k],p=neuB?BETRIEB[k].preis:art==='wagen'?wagenPreis(s,k):ausbau(s,k);if(s.geld<p||(neuB&&BETRIEB[k].ab>s.land))return false;s.geld-=p;if(neuB)s.b[k]={s:1,l:0};else if(art==='wagen')s.w[k]=(s.w[k]||1)+1;else s.b[k].s++;return true}
/* Markttag: vierzig Sekunden Andrang. Geschafft ist er, wenn genug Kunden bedient sind. */
const gang=s=>WELLEN.slice(0,s.land).reduce((a,b)=>a+b,0)+s.runde*WELLEN[5]+s.welle;
function markttag(s){const g=gang(s),gut=Math.max(.6,Math.min(1.25,durchsatz(s)*60/ketteSoll(s)));s.tag={t:0,T:40,du:0,gut,soll:Math.round(((.25+.08*staende(s))*40+11+Math.min(14,g)*.35)*(g?1:.8)*Math.pow(.85,s.pech)),aus:null};s.kd=(s.kd||[]).filter(q=>q.ph!=='weg');s.neuK=0;return s.tag}
function tagTakt(s,dt){const T=s.tag;if(!T||T.aus)return T&&T.aus;T.t+=dt;if(T.t>=T.T)T.aus=T.du>=Math.floor(T.soll)?'gewonnen':'verloren';return T.aus}
function tagEnde(s){const T=s.tag;s.tag=null;if(T.aus!=='gewonnen'){s.pech++;return{g:0}}s.pech=0;const letzter=s.welle>=wellen(s)-1,g=Math.round(Math.max(60,einkommen(s)*(letzter?90:45)));s.geld+=g;s.verdient+=g;s.welle++;s.sieg++;const sorte=letzter?sorteDazu(s):null;if(s.welle>=wellen(s)){if(s.land<5)s.reif=1;else{s.welle=0;s.runde++;if(!s.fertig){s.fertig=1;s.eben=1}}}return{g,sorte,letzter}}
const SORTEN=[['klassisch','Klassisch','#ffd91f'],['minze','Minze','#58cf8a'],['himbeer','Himbeere','#ee4a78'],['holunder','Holunder','#e9efb0'],['ingwer','Ingwer','#e0a23a'],['kirsch','Kirsche','#c2203c'],['orange','Orange','#ff8a1f'],['lavendel','Lavendel','#a987e6'],['waldmeister','Waldmeister','#3fae3a'],['rose','Rose','#ff9fc0'],['blaubeer','Blaubeere','#4a63d8'],['gold','Goldene Zitrone','#ffbf1a']];
const sorteDazu=s=>{const q=SORTEN.find(x=>!s.sorten.includes(x[0]));if(!q){s.st_=s.st_||{};const L=[...SORTEN].sort((a,b)=>(s.st_[a[0]]||0)-(s.st_[b[0]]||0)),w=L[0];s.st_[w[0]]=(s.st_[w[0]]||0)+1;return[w[0],w[1],w[2],s.st_[w[0]]]}s.sorten.push(q[0]);return q};const sterne=s=>Object.values(s.st_||{}).reduce((a,b)=>a+b,0);
const rathaus=s=>{const p=RATHAUS[s.land+1];if(!s.reif||s.geld<p)return false;s.geld-=p;s.land++;s.welle=0;s.reif=0;return true};
// Ertrag, solange niemand spielt: halbe Einnahmen, höchstens acht Stunden
const weg=(s,sek)=>{const g=Math.floor(einkommen(s)*.5*Math.min(sek,8*3600));if(s.reise)s.reise.rest-=sek;if(s.bau)s.bau.rest-=sek;s.geld+=g;s.verdient+=g;return g};
// Was als Nächstes am meisten hilft: der große grüne Knopf und der Rechenspieler fragen beide hier
function naechster(s){const z=zielJetzt(s),e=engpass(s),K=(k,art)=>({k,art,p:art==='bau'?BETRIEB[k].preis:art==='rathaus'?RATHAUS[s.land+1]:art==='wagen'?wagenPreis(s,k):ausbau(s,k)});
 if(e.art==='kaputt')return{k:e.k,art:'kaputt',p:0};const q=K(e.k,e.art);
 if(z.k==='rathaus'){const h=K('rathaus','rathaus');return s.geld<h.p&&q.p<h.p*.2?q:h}
 if(z.k!=='kette'&&z.k!=='tag'&&!s.b[z.k]){const b=K(z.k,'bau');return s.geld<b.p&&s.b.presse&&q.p<b.p*.25?q:b}
 return q}
const tu=(s,n)=>n.art==='rathaus'?rathaus(s):n.art==='kaputt'?!!antippen(s,n.k):kaufe(s,n.k,n.art);
// Handelsreisen: Wagen ziehen mit Ware los und kommen mit Gewinn zurück, auch wenn niemand spielt
const REISEN=[{n:'Nachbardorf',t:120,l:40,wo:'ins Nachbardorf',s:0},{n:'Hafenstadt',t:900,l:300,wo:'in die Hafenstadt',s:1},{n:'Ferne Inseln',t:7200,l:2400,wo:'zu den fernen Inseln',s:3}];
const reiseLohn=(s,i)=>Math.ceil(einkommen(s)/(s.doppelt>0?2:1)*REISEN[i].l/5)*5;
const reiseLos=(s,i)=>{if(s.reise||!s.b.abfuell||s.land<2)return false;s.reise={i,rest:REISEN[i].t};return true};
const reiseDa=s=>!!(s.reise&&s.reise.rest<=0);
function reiseHeim(s){if(!reiseDa(s))return null;const i=s.reise.i,g=reiseLohn(s,i),L=[];s.reise=null;s.geld+=g;s.verdient+=g;s.reisen=(s.reisen||0)+1;for(let j=0;j<REISEN[i].s;j++)L.push(sorteDazu(s));return{g,L}}
/* Immer genau ein Ziel mit Fortschritt */
const ZIELE=[
 ['Bau die Presse',s=>s.geld/BETRIEB.presse.preis,'presse'],
 ['Bau die Glashütte',s=>s.b.glas?1:s.geld/150,'glas'],
 ['Bau die Abfüllung',s=>s.b.abfuell?1:s.geld/320,'abfuell']];
function zielJetzt(s){if(s.reif)return{t:'Bau das '+LAND[s.land+1].replace('Goldenes','goldene'),teil:Math.min(1,s.geld/RATHAUS[s.land+1]),k:'rathaus'};
 for(const[t,f,k]of ZIELE)if(!s.b[k])return{t,teil:Math.min(1,f(s)),k};
 for(const k of['zucker','eis'])if(!s.b[k]&&BETRIEB[k].ab<=s.land)return{t:'Bau '+(k==='zucker'?'die ':'das ')+BETRIEB[k].name,teil:Math.min(1,s.geld/BETRIEB[k].preis),k};
 const ist=Math.floor(durchsatz(s)*60+.01),ks=ketteSoll(s);if(ist<ks)return{t:'Verkaufe '+ks+' Flaschen je Minute',teil:ist/ks,ist,soll:ks,k:'kette'};
 return{t:'Mach einen Markttag',teil:s.welle/wellen(s),k:'tag'}}
// Vor jedem Markttag soll die Kette ein Stück schneller laufen: Flaschen je Minute
const ketteSoll=s=>{const g=gang(s);return Math.round(40*Math.pow(1.29,g)*Math.pow(1.05,Math.max(0,g-6))/2)*2};
window.LK={PRODUKT,wahl,stelleUm,tippWert,goldWert,geschafft,frei,gang,lohnt,ERFINDUNG,hatE,RICHTUNG,wahlE,zahlE,preisE,kannE,erfinde,HIN,PLATZ,staende,nachfrage,strom,bediene,markttag,tagTakt,tagEnde,stadtName,neueStadt,naechster,tu,REISEN,reiseLohn,reiseLos,reiseDa,reiseHeim,sterne,SORTEN,RATHAUS,sorteDazu,rathaus,weg,kasse,WARE,BETRIEB,REIHE,LAND,WELLEN,wellen,neu,stufe,takt,lager,ausbau,wagenPreis,ziel,braucht,stueck,fuhre,ein,einMax,verkauft,schritt,antippen,engpass,durchsatz,einkommen,kaufe,zielJetzt,ketteSoll};
})();
