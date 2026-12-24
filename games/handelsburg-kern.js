// Handelsburg: Regeln der Handelskette. Reines Rechnen ohne Bild, damit der Rechenspieler dieselben Regeln nutzt.
// Wenige große Betriebe, zwischen ihnen Karren. Jeder Betrieb hat ein Ausgangslager; ist es voll, stockt er.
(()=>{
const WARE={zitrone:'Zitronen',saft:'Saft',flasche:'Flaschen',zucker:'Zucker',eis:'Eis',limo:'Limonade'};
// takt: Stück je Sekunde auf Stufe 1, braucht: Waren je Stück, ab: Land, in dem der Betrieb dazukommt
const BETRIEB={
 hain:{name:'Zitronenhain',gibt:'zitrone',braucht:[],takt:.8,preis:0,ab:1,wozu:'Hier wachsen die Zitronen.'},
 presse:{name:'Presse',gibt:'saft',braucht:['zitrone'],takt:.7,preis:60,ab:1,wozu:'Macht aus Zitronen Saft.'},
 glas:{name:'Glashütte',gibt:'flasche',braucht:[],takt:.7,preis:260,ab:1,wozu:'Bläst die Flaschen für die Abfüllung.'},
 abfuell:{name:'Abfüllung',gibt:'limo',braucht:['saft','flasche'],takt:.6,preis:520,ab:1,wozu:'Füllt den Saft in Flaschen.'},
 zucker:{name:'Zuckermühle',gibt:'zucker',braucht:[],takt:.6,preis:9000,basis:1500,ab:2,wozu:'Süße Limonade bringt mehr Geld.'},
 eis:{name:'Eishaus',gibt:'eis',braucht:[],takt:.55,preis:60000,basis:5000,ab:3,wozu:'Kalte Limonade bringt noch mehr Geld.'},
 markt:{name:'Markt',gibt:null,braucht:['limo'],takt:.8,preis:0,ab:1,wozu:'Hier verkaufst du, was deine Betriebe herstellen.'},
 wache:{name:'Wache',gibt:null,braucht:[],takt:0,preis:400,ab:1,wozu:'Vertreibt die Schläger des Kohlenbarons.'}};
const REIHE=Object.keys(BETRIEB);
// Was der Bahnhof verkauft, richtet sich danach, wie weit die Kette schon reicht
const PREIS={zitrone:2,saft:7,limo:26};
const ZUSATZ={zucker:2.4,eis:2.6};// Zutat in der Abfüllung vervielfacht den Preis
// Nach dem goldenen Rathaus: neue Stadt gründen. Man fängt klein an, aber jede Flasche bringt das Dreifache, und die Sorten bleiben.
const STADT=['Handelsburg','Neuhafen','Birkenfeld','Goldtal','Lindenfurt','Rosenbrück','Silbersee','Kronstein'];
const stadtName=s=>{const i=(s.stadt||1)-1;return STADT[i%STADT.length]+(i>=STADT.length?' '+(Math.floor(i/STADT.length)+1):'')};
function neueStadt(s){if(!s.fertig)return null;const n=neu();for(const k of['sorten','st_','tips','reisen','verdient'])if(s[k]!==undefined)n[k]=s[k];n.geliefert=s.geliefert;n.stadt=(s.stadt||1)+1;n.gesamt=(s.gesamt||0)+s.zeit;return n}
const LAND=['','Limonadenstand','Kontor','Handelshaus','Rathaus','Goldenes Rathaus'];
const RATHAUS=[0,0,6000,190000,3500000,15000000];// Preis der nächsten Stufe
const LW_=[1,1,1.9,3,5.5,11],landwert=n=>LW_[Math.min(5,n)];
const WELLEN=5;// Angriffe je Land, der letzte ist Kralls Aufseher
const neu=()=>({v:3,geld:20,land:1,b:{hain:{s:1,l:0},markt:{s:1,l:0}},w:{},ein:{},welle:0,sieg:0,zeit:0,verdient:0,kaputt:null,auftrag:null,auftragAb:90,getan:{},pech:0,sorten:['klassisch'],doppelt:0,geliefert:0,runde:0,tips:{}});
const stufe=(s,k)=>s.b[k]?s.b[k].s:0;
const meilen=n=>Math.pow(2,Math.floor(n/10));// alle zehn Stufen doppelt so schnell
const takt=(s,k,n=stufe(s,k))=>n?BETRIEB[k].takt*(1+.22*(n-1))*meilen(n):0;
const lager=(s,k,n=stufe(s,k))=>Math.round(12+takt(s,k,n)*14);
// je Stufe des Rathauses kosten Ausbauten mehr, damit die Einnahmen nicht davonlaufen
const TEUER=[1,1.15,3,5.6,8.4,15];
const ausbau=(s,k)=>Math.round((k==='wache'?Math.sqrt(TEUER[s.land]):TEUER[s.land])*(BETRIEB[k].basis||BETRIEB[k].preis||30)*(k==='wache'?.4:.6)*Math.pow(k==='wache'?1.2:1.225,stufe(s,k)-1));
const wagenPreis=(s,k)=>Math.round(TEUER[s.land]*(BETRIEB[k].basis||BETRIEB[k].preis||30)*.7*Math.pow(1.75,(s.w[k]||1)-1));
// Wohin die Ware eines Betriebs fährt. Fehlt der nächste Betrieb noch, geht sie gleich zum Bahnhof.
function ziel(s,k){
 if(k==='hain')return s.b.presse?'presse':'markt';
 if(k==='presse')return s.b.abfuell?'abfuell':'markt';
 if(k==='abfuell')return'markt';
 if(k==='glas'||k==='zucker'||k==='eis')return s.b.abfuell?'abfuell':null;
 return null}
const braucht=(s,k)=>k==='markt'?[]:k==='abfuell'?[...BETRIEB.abfuell.braucht,...(s.b.zucker?['zucker']:[]),...(s.b.eis?['eis']:[])]:BETRIEB[k].braucht;
const stueck=(s,w)=>PREIS[w]*(w==='limo'?(s.b.zucker?ZUSATZ.zucker:1)*(s.b.eis?ZUSATZ.eis:1):1)*landwert(s.land)*(1+.05*s.sieg)*(1+.04*(s.sorten.length-1+sterne(s)))*(s.doppelt>0?2:1)*Math.pow(3,(s.stadt||1)-1);
const fuhre=(s,k)=>(s.w[k]||1)*takt(s,k,1)*1.6*meilen(stufe(s,k))*(1+.1*(stufe(s,k)-1));// Stück je Sekunde, die die Karren schaffen
// Eingangslager je Betrieb und Ware
const ein=(s,k,w)=>(s.ein[k+'.'+w]||0);
const einMax=(s,k)=>Math.round(16+takt(s,k)*18);
const verkauft=s=>s.b.abfuell?'limo':s.b.presse?'saft':'zitrone';
/* Ein Schritt. Meldet Verkäufe und Fuhren an f, damit das Bild Zahlen und Karren zeigen kann. */
function schritt(s,dt,f){
 s.zeit+=dt;if(s.reise&&s.reise.rest>0)s.reise.rest-=dt;if(s.doppelt>0)s.doppelt-=dt;const st={};
 for(const k of REIHE){const b=s.b[k];if(!b||k==='markt'||k==='wache')continue;
  if(s.kaputt===k){st[k]='kaputt';continue}
  const max=lager(s,k);let n=takt(s,k)*dt,grund='';
  if(b.l>=max-.01){st[k]='voll';b.steht=(b.steht||0)+dt;continue}
  for(const w of braucht(s,k)){const v=ein(s,k,w);if(v<n){n=v;grund=w}}
  n=Math.min(n,max-b.l);for(const w of braucht(s,k))s.ein[k+'.'+w]-=n;b.l+=n;st[k]=grund?'wartet:'+grund:'laeuft'}
 for(const k of REIHE){const b=s.b[k],z=b&&ziel(s,k);if(!z)continue;
  const w=BETRIEB[k].gibt;let n=Math.min(b.l,fuhre(s,k)*dt);
  if(z!=='markt')n=Math.min(n,Math.max(0,einMax(s,z)-ein(s,z,w)));
  if(n<=0)continue;b.l-=n;abliefern(s,k,z,w,n,f)}
 const H=REIHE.filter(k=>s.b[k]&&k!=='wache'&&k!=='markt'),je=einkommen(s)/(s.doppelt>0?2:1)*.6/H.length;for(const k of H){const b=s.b[k];if(st[k]!=='kaputt')b.m=Math.min(je*35,(b.m||0)+je*dt)}
 // Markt: verkauft, was auf dem Bahnsteig steht
 const B=s.b.markt,w=verkauft(s);if(s.kaputt==='markt')st.markt='kaputt';else{const v=ein(s,'markt',w),m=takt(s,'markt')*1.6*dt,n=Math.min(v,m);if(n>0){s.ein['markt.'+w]=v-n;kasse(s,n*stueck(s,w),f)}st.markt=v>einMax(s,'markt')*.98?'voll':'laeuft'}
 if(s.auftragAb>0&&s.b.abfuell){s.auftragAb-=dt;if(s.auftragAb<=0&&!s.auftrag){const n=Math.max(12,Math.round(takt(s,'abfuell')*70/6)*6);s.auftrag={n,hat:0,lohn:Math.round(n*stueck(s,'limo')*.9),an:false}}}
 s.st=st;return st}
function abliefern(s,k,z,w,n,f){const q=z+'.'+w;const max=z==='markt'?einMax(s,z):1e99;let v=ein(s,z,w)+n;if(v>max){s.b[k].l+=v-max;v=max}s.ein[q]=v;f&&f('fuhre',k,z,n)}
function kasse(s,g,f){s.geld+=g;s.verdient+=g;f&&f('geld',g);if(s.auftrag&&s.auftrag.an){s.auftrag.hat+=g/stueck(s,'limo');if(s.auftrag.hat>=s.auftrag.n){s.geld+=s.auftrag.lohn;f&&f('auftrag',s.auftrag.lohn);s.auftrag=null;s.auftragAb=45;s.geliefert++}}}
const blase=(s,k)=>{const b=s.b[k];if(!b||!b.m)return 0;const H=REIHE.filter(q=>s.b[q]&&q!=='wache'&&q!=='markt').length;return b.m/(einkommen(s)/(s.doppelt>0?2:1)*.6/H*35||1)};// Füllstand 0 bis 1
function sammle(s,k){const b=s.b[k],g=Math.floor(b&&b.m||0);if(g<1)return 0;b.m=0;s.geld+=g;s.verdient+=g;return g}
// Antippen: schiebt an. Ein voller Betrieb schickt sofort alles los, ein anderer arbeitet einen Moment vor.
function antippen(s,k,f){const b=s.b[k];if(!b||k==='wache')return 0;
 if(s.kaputt===k){s.kaputt=null;return'repariert'}
 if(k==='markt'){const w=verkauft(s),n=Math.min(ein(s,'markt',w),takt(s,k)*3);if(n>0){s.ein['markt.'+w]-=n;kasse(s,n*stueck(s,w),f)}return n}
 const z=ziel(s,k),w=BETRIEB[k].gibt;let n=b.l;if(z&&z!=='markt')n=Math.min(n,Math.max(0,einMax(s,z)*1.5-ein(s,z,w)));if(z&&n>=1){b.l-=n;abliefern(s,k,z,w,n,f);return n}
 return 0}
// Wo es klemmt: der Betrieb, der die Kette am stärksten bremst, und was dagegen hilft
function engpass(s){if(s.kaputt)return{k:s.kaputt,art:'kaputt'};
 const L=REIHE.filter(k=>s.b[k]&&k!=='wache').map(k=>({k,t:k==='markt'?takt(s,k)*1.6:takt(s,k),f:k==='markt'||!ziel(s,k)?1e99:fuhre(s,k)}));
 let m=null;for(const q of L)for(const[a,v]of[['ausbau',q.t],['wagen',q.f]])if(!m||v<m.v)m={k:q.k,art:a,v};return m}
const durchsatz=s=>{const m=engpass(s);return m.v||0};
const einkommen=s=>durchsatz(s)*stueck(s,verkauft(s));
function kaufe(s,k,art){const neuB=!s.b[k],p=neuB?BETRIEB[k].preis:art==='wagen'?wagenPreis(s,k):ausbau(s,k);if(s.geld<p||(neuB&&BETRIEB[k].ab>s.land))return false;s.geld-=p;if(neuB)s.b[k]={s:1,l:0};else if(art==='wagen')s.w[k]=(s.w[k]||1)+1;else s.b[k].s++;return true}
/* Angriff: Kralls Leute laufen die Straße entlang auf einen Betrieb zu. Du setzt Leute ein und wirfst Zitronen. */
const zielVon=s=>{const L=REIHE.filter(k=>s.b[k]&&k!=='wache');return L[(s.welle*3+s.land)%L.length]};
function angriff(s){const g=(s.land-1+s.runde)*WELLEN+s.welle,boss=s.welle===WELLEN-1,n=Math.min(14,3+Math.floor(g*.6)),leben=44*Math.pow(1.232,Math.min(g,24))*Math.pow(1.15,Math.max(0,g-24))*(1+.12*Math.min(g,8))*Math.pow(.82,s.pech);
 const L=[];for(let i=0;i<n;i++)L.push({x:-i*.055-.02*(i%2),l:leben,m:leben,v:.030});if(boss)L.push({x:-n*.055-.1,l:leben*6,m:leben*6,v:.020,boss:1});
 return{ziel:zielVon(s),boss,L,leute:3+Math.floor(stufe(s,'wache')/3),mein:[],zitrone:0,schuss:0,t:0,haus:100,aus:null}}
const kraft=s=>6*(1+.2*(stufe(s,'wache')-1))*Math.pow(1.35,Math.floor(stufe(s,'wache')/5))*(stufe(s,'wache')?1:.4);
function kampf(s,K,dt,f){if(K.aus)return K.aus;K.t+=dt;K.zitrone=Math.max(0,K.zitrone-dt);K.schuss-=dt;
 const vorn=K.L.filter(q=>q.l>0).sort((a,b)=>b.x-a.x);
 if(K.schuss<=0&&s.b.wache){const z=vorn.find(q=>q.x>.12&&q.x<.95);if(z){z.l-=kraft(s);K.schuss=.55;f&&f('schuss',z)}}
 for(const m of K.mein){if(m.l<=0)continue;const g=vorn.find(q=>q.l>0&&Math.abs(q.x-m.x)<.05);if(g){g.l-=kraft(s)*1.1*dt;m.l-=dt*(g.boss?22:9);g.halt=1}}
 for(const q of vorn){if(q.l<=0)continue;if(q.halt){q.halt=0;continue}if(q.x<1)q.x+=q.v*dt*(1+.02*s.land);else{K.haus-=dt*(q.boss?9:3.2)}}
 if(K.haus<=0)return K.aus='verloren';if(!K.L.some(q=>q.l>0))return K.aus='gewonnen'}
const setze=(K,x)=>{if(K.leute<1)return false;K.leute--;K.mein.push({x,l:100});return true};
const wirf=(s,K,x,f)=>{if(K.zitrone>0)return false;K.zitrone=3.2;let n=0;for(const q of K.L)if(q.l>0&&Math.abs(q.x-x)<.075){q.l-=kraft(s)*2.2;n++}f&&f('wurf',x,n);return true};
function ende(s,K){if(K.aus==='gewonnen'){s.pech=Math.max(0,s.pech-1);const g=Math.round(Math.max(60,einkommen(s)*45));s.geld+=g;s.welle++;s.sieg++;let neuSorte=null;if(K.boss)neuSorte=sorteDazu(s);if(s.welle>=WELLEN){if(s.land<5)s.reif=1;else{s.welle=0;s.runde++;if(!s.fertig){s.fertig=1;s.eben=1}}}return{g,sorte:neuSorte}}s.pech++;s.kaputt=K.ziel;return{g:0}}
const SORTEN=[['klassisch','Klassisch','#ffd91f'],['minze','Minze','#58cf8a'],['himbeer','Himbeere','#ee4a78'],['holunder','Holunder','#e9efb0'],['ingwer','Ingwer','#e0a23a'],['kirsch','Kirsche','#c2203c'],['orange','Orange','#ff8a1f'],['lavendel','Lavendel','#a987e6'],['waldmeister','Waldmeister','#3fae3a'],['rose','Rose','#ff9fc0'],['blaubeer','Blaubeere','#4a63d8'],['gold','Goldene Zitrone','#ffbf1a']];
const sorteDazu=s=>{const q=SORTEN.find(x=>!s.sorten.includes(x[0]));if(!q){s.st_=s.st_||{};const L=[...SORTEN].sort((a,b)=>(s.st_[a[0]]||0)-(s.st_[b[0]]||0)),w=L[0];s.st_[w[0]]=(s.st_[w[0]]||0)+1;return[w[0],w[1],w[2],s.st_[w[0]]]}s.sorten.push(q[0]);return q};const sterne=s=>Object.values(s.st_||{}).reduce((a,b)=>a+b,0);
const rathaus=s=>{const p=RATHAUS[s.land+1];if(!s.reif||s.geld<p)return false;s.geld-=p;s.land++;s.welle=0;s.reif=0;return true};
// Ertrag, solange niemand spielt: halbe Einnahmen, höchstens acht Stunden
const weg=(s,sek)=>{const g=Math.floor(einkommen(s)*.5*Math.min(sek,8*3600));if(s.reise)s.reise.rest-=sek;s.geld+=g;s.verdient+=g;for(const k of REIHE)if(s.b[k]&&k!=='wache'&&k!=='markt')s.b[k].m=einkommen(s)*20/6;return g};
// Was als Nächstes am meisten hilft: der große grüne Knopf und der Rechenspieler fragen beide hier
function naechster(s){const z=zielJetzt(s),e=engpass(s),K=(k,art)=>({k,art,p:art==='bau'?BETRIEB[k].preis:art==='rathaus'?RATHAUS[s.land+1]:art==='wagen'?wagenPreis(s,k):ausbau(s,k)});
 if(e.art==='kaputt')return{k:e.k,art:'kaputt',p:0};const q=K(e.k,e.art);
 if(z.k==='rathaus'){const h=K('rathaus','rathaus');return s.geld<h.p&&q.p<h.p*.2?q:h}
 if(z.k!=='kette'&&z.k!=='angriff'&&!s.b[z.k]){const b=K(z.k,'bau');return s.geld<b.p&&s.b.presse&&q.p<b.p*.25?q:b}
 if(z.k==='wache'){const w=K('wache','ausbau');return q.p<w.p*1.5&&q.p<einkommen(s)*40?q:w}
 return q}
const tu=(s,n)=>n.art==='rathaus'?rathaus(s):n.art==='kaputt'?!!antippen(s,n.k):kaufe(s,n.k,n.art);
// Handelsreisen: Wagen ziehen mit Ware los und kommen mit Gewinn zurück, auch wenn niemand spielt
const REISEN=[{n:'Nachbardorf',t:120,l:40,wo:'ins Nachbardorf',s:0},{n:'Hafenstadt',t:900,l:300,wo:'in die Hafenstadt',s:1},{n:'Ferne Inseln',t:7200,l:2400,wo:'zu den fernen Inseln',s:3}];
const reiseLohn=(s,i)=>Math.ceil(einkommen(s)/(s.doppelt>0?2:1)*REISEN[i].l/5)*5;
const reiseLos=(s,i)=>{if(s.reise||!s.b.abfuell||s.land<2)return false;s.reise={i,rest:REISEN[i].t};return true};
const reiseDa=s=>!!(s.reise&&s.reise.rest<=0);
function reiseHeim(s){if(!reiseDa(s))return null;const i=s.reise.i,g=reiseLohn(s,i),L=[];s.reise=null;s.geld+=g;s.verdient+=g;s.reisen=(s.reisen||0)+1;for(let j=0;j<REISEN[i].s;j++)L.push(sorteDazu(s));return{g,L}}
/* Immer genau ein Ziel mit Fortschritt und Friedas Satz dazu */
const ZIELE=[
 ['Bau die Presse',s=>s.b.presse?1:s.geld/60,'Zitronen allein bringen wenig. Mit einer Presse verkaufen wir Saft.','presse'],
 ['Bau die Glashütte',s=>s.b.glas?1:s.geld/260,'Saft im Eimer hält nicht lange. Wir brauchen Flaschen.','glas'],
 ['Bau die Abfüllung',s=>s.b.abfuell?1:s.geld/520,'Jetzt kommt alles zusammen: Saft in die Flasche, Flasche auf den Markt.','abfuell'],
 ['Bau die Wache',s=>s.b.wache?1:s.geld/400,'Der Kohlenbaron Krall verliert Kunden an uns. Er schickt bestimmt bald seine Schläger.','wache']];
function zielJetzt(s){if(s.reif)return{t:'Bau das '+LAND[s.land+1].replace('Goldenes','goldene'),teil:Math.min(1,s.geld/RATHAUS[s.land+1]),frieda:'Kralls Aufseher ist weg. Jetzt haben wir uns ein größeres Haus verdient.',k:'rathaus'};
 for(const[t,f,frieda,k]of ZIELE)if(!s.b[k])return{t,teil:Math.min(1,f(s)),frieda,k};
 for(const k of['zucker','eis'])if(!s.b[k]&&BETRIEB[k].ab<=s.land)return{t:'Bau '+(k==='zucker'?'die ':'das ')+BETRIEB[k].name,teil:Math.min(1,s.geld/BETRIEB[k].preis),frieda:BETRIEB[k].wozu,k};
 const ist=Math.floor(durchsatz(s)*60+.01),ks=ketteSoll(s);if(ist<ks)return{t:'Liefere '+ks+' Kisten in der Minute',teil:ist/ks,ist,soll:ks,frieda:'Schau, wo es klemmt. Dort hilft ein Ausbau am meisten.',k:'kette'};
 const soll=wacheSoll(s);if(stufe(s,'wache')<soll)return{t:'Wache auf Stufe '+soll,teil:stufe(s,'wache')/soll,frieda:'Kralls Leute haben es auf '+BETRIEB[zielVon(s)].name+' abgesehen. Mach die Wache stärker.',k:'wache'};
 return{t:'Vertreib Kralls Schläger',teil:s.welle/WELLEN,frieda:s.welle===WELLEN-1?'Diesmal kommt Kralls Aufseher selbst. Danach haben wir lange Ruhe.':'Unsere Wache ist stark genug. Fang an, wenn du bereit bist.',k:'angriff'}}
// Vor jedem Angriff soll die Kette ein Stück schneller laufen: Kisten je Minute
const ketteSoll=s=>{const g=(s.land-1+s.runde)*WELLEN+s.welle;return Math.round(36*Math.pow(1.155,g)/2)*2};
const wacheSoll=s=>1+Math.round(((s.land-1+s.runde)*WELLEN+s.welle)*2);
window.LK={stadtName,neueStadt,naechster,tu,REISEN,reiseLohn,reiseLos,reiseDa,reiseHeim,sterne,SORTEN,RATHAUS,blase,sammle,sorteDazu,rathaus,weg,kasse,WARE,BETRIEB,REIHE,LAND,WELLEN,neu,stufe,takt,lager,ausbau,wagenPreis,ziel,braucht,stueck,fuhre,ein,einMax,verkauft,schritt,antippen,engpass,durchsatz,einkommen,kaufe,angriff,kampf,kraft,setze,wirf,ende,zielJetzt,zielVon,wacheSoll,ketteSoll};
})();
