// Spielkiste aufs Handy legen: erkennt Handy und Browser und zeigt nur die Schritte, die dort wirklich passen.
// Android: Der Browser bietet das Ablegen selbst an (beforeinstallprompt), dann genügt ein Tipp.
// iPhone/iPad: Apple erlaubt keinen Knopf dafür, darum gezeichnete Schritte. Wo „Teilen“ sitzt, hängt von der Safari-Fassung ab:
//   Safari 27 Menü links in der Adressleiste, Safari 26 drei Punkte rechts unten, davor das Teilen-Zeichen unten in der Mitte (iPad: oben rechts).
// Links aus Instagram, Facebook usw. öffnen sich oft in einem eingebauten Browser, der nichts ablegen kann: von dort geht es zuerst in Safari oder Chrome.
//
// Spielstand auf dem iPhone: Die abgelegte Spielkiste hat dort einen eigenen Speicher, getrennt von Safari. Solange die Anleitung offen ist,
// steht deshalb das Profil in der Adresse (?ich=…, die 3D-Spielstände gepackt hinter #m=…). Safari legt genau diese Adresse ab, und beim ersten
// Öffnen vom Home-Bildschirm wird der Stand übernommen. Im Browser selbst gilt ?ich nie: Wer so einen Link geschickt bekommt, spielt nicht als jemand anderes.
var Ablage=(()=>{
 const ua=navigator.userAgent,q=new URLSearchParams(location.search);
 const iPad=/iPad/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),ios=iPad||/iPhone|iPod/.test(ua),android=/Android/.test(ua)||(/X11; Linux/.test(ua)&&navigator.maxTouchPoints>1&&matchMedia('(pointer:coarse)').matches); // große Android-Tablets melden sich wie ein PC
 const geraet=iPad?'iPad':ios?'iPhone':/Android/.test(ua)&&/Mobile/.test(ua)&&Math.min(screen.width,screen.height)<600?'Handy':'Tablet';
 const abgelegt=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
 const v=+(ua.match(/Version\/(\d+)/)||[])[1]||0;
 function browser(){
  if(/Instagram|FBAN|FBAV|FB_IAB|IABMV|Barcelona|Viber|WhatsApp|musical_ly|BytedanceWebview|TikTok|Snapchat|Pinterest|LinkedInApp|GSA\/|Line\//.test(ua))return'innen';
  if(ios){if(/CriOS/.test(ua))return'chrome';if(/FxiOS|EdgiOS|OPT\/|OPiOS|DuckDuckGo|Ddg\/|Brave/.test(ua))return'andere';return v?'safari':'innen'}
  if(/; wv\)/.test(ua))return'innen';
  return/SamsungBrowser/.test(ua)?'samsung':/Firefox/.test(ua)?'firefox':'chrome'}
 const wo=browser();
 // Ohne Manifest legt das iPhone die Adresse ab, die gerade oben steht (mit Profil). Name, Symbol und Vollbild kommen aus den apple-Angaben im Kopf.
 if(ios)document.querySelectorAll('link[rel=manifest]').forEach(l=>l.remove());

 // ---------- Profil mitnehmen ----------
 const SPIELE=['hafen3d','bienen3d','handelsburg']; // Nur diese Stände liegen allein auf dem Gerät, alles andere steht schon beim Profil im Netz
 const roh=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
 const b64=u=>{let s='';for(const b of u)s+=String.fromCharCode(b);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
 const strom=async(u,S)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(S)).arrayBuffer());
 async function packe(id){
  const o={};for(const g of SPIELE){const s=roh(`spielkiste.${g}.${id}`);if(s)o[g]=s}
  if(!Object.keys(o).length||!window.CompressionStream)return'';
  try{return b64(await strom(new TextEncoder().encode(JSON.stringify(o)),new CompressionStream('deflate-raw')))}catch(e){return''}}
 async function entpacke(t){
  try{const s=atob(t.replace(/-/g,'+').replace(/_/g,'/'));return JSON.parse(new TextDecoder().decode(await strom(Uint8Array.from(s,c=>c.charCodeAt(0)),new DecompressionStream('deflate-raw'))))}catch(e){return{}}}
 const umzug=q.has('um'),darf=abgelegt||umzug;
 let ich=darf&&!roh('spielkiste.profile')&&/^[\w-]{1,40}$/.test(q.get('ich')||'')?q.get('ich'):null;
 const pack=ich?q.get('m')||(location.hash.match(/[#&]m=([\w-]+)/)||[])[1]||'':'';
 // Adresse aufräumen. Vom Home-Bildschirm aus beginnt es immer auf der Startseite, auch wenn mitten im Spiel abgelegt wurde.
 const nav=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];
 if(q.has('ich')||umzug||/[#&]m=/.test(location.hash))history.replaceState(null,'',location.pathname);
 else if(ios&&abgelegt&&location.hash&&(!nav||nav.type==='navigate'))history.replaceState(null,'',location.pathname);

 // ---------- Anleitung ----------
 const svg=(p,f)=>`<svg viewBox="0 0 24 24" fill="${f?'currentColor':'none'}" ${f?'':'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'} aria-hidden="true">${p}</svg>`;
 const I={teilen:svg('<path d="M12 15V3M8 6.5 12 2.8l4 3.7M8.5 10H6v11h12V10h-2.5"/>'),
  punkte:svg('<circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/>',1),
  hoch:svg('<circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/>',1),
  striche:svg('<path d="M4 6.5h16M4 12h16M4 17.5h16"/>'),seite:svg('<rect x="4" y="3.5" width="16" height="10" rx="2.5"/><path d="M5 17.5h14M5 21h9"/>'),
  plus:svg('<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M12 8v8M8 12h8"/>'),zurueck:svg('<path d="m14.5 5-7 7 7 7"/>'),
  tabs:svg('<rect x="3.5" y="8" width="12.5" height="12.5" rx="3"/><path d="M8 4.5h9A3.5 3.5 0 0 1 20.5 8v8"/>'),pfeil:svg('<path d="M12 4v15M6 13l6 6 6-6"/>'),handy:svg('<rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M12 7.5v6.5M9 11.3l3 3 3-3"/>')};
 // Nachgezeichnete Browserleiste: Die gesuchte Taste ist golden, der Rest blass
 const leiste=(...t)=>`<span class="ab-l" aria-hidden="true">${t.map(x=>x==='adr'?'<i class="adr"><u>Spielkiste</u></i>':x[0]==='!'?`<i class="da">${I[x.slice(1)]}</i>`:`<i>${I[x]}</i>`).join('')}</span>`;
 const adr=(vor,nach)=>`<span class="ab-l" aria-hidden="true"><i class="adr">${vor?`<b class="da">${I[vor]}</b>`:''}<u>Spielkiste</u>${nach?`<b class="da">${I[nach]}</b>`:''}</i></span>`;
 const zeile=(t,i)=>`<span class="ab-z">${i?I[i]:''}<span>${t}</span></span>`;
 // Ein Schritt: kurzer Satz, das Gesuchte darin nachgezeichnet wie auf dem Handy; bild = Browserleiste, klein = Ausweg, falls es anders aussieht
 const schritt=(text,bild='',klein='')=>(n=>`<li><b>${n}</b><div><p${bild?' class="lang"':''}>${text}</p>${bild}${klein?`<small>${klein}</small>`:''}</div></li>`);
 function schritte(){
  if(ios){
   const ende=[schritt('Wähle '+zeile('Zum Home-Bildschirm','plus'),'',v>=26||wo!=='safari'?'Nicht da? Erst „Mehr anzeigen“.':'Schieb die Liste etwas nach oben.'),schritt('Oben rechts auf '+zeile('Hinzufügen'))];
   const menue=schritt('Tippe auf '+zeile('Teilen','teilen')),schon=`Siehst du ${I.teilen}, tippe gleich darauf.`;
   if(wo==='chrome')return[schritt('Tippe rechts in der Adressleiste auf das Teilen-Zeichen.',adr('','teilen')),...ende];
   if(wo==='andere')return[schritt('Tippe im Browser auf das Teilen-Zeichen.',leiste('!teilen'),'Du findest es in der Leiste oder im Menü.'),...ende];
   if(iPad)return[schritt('Tippe oben rechts auf das Teilen-Zeichen.',leiste('adr','!teilen')),...ende];
   if(v>=27)return[schritt('Tippe links in der Adressleiste auf das Menü.',adr('striche'),schon),menue,...ende];
   if(v===26)return[schritt('Tippe unten rechts auf die drei Punkte.',leiste('zurueck','adr','!punkte'),schon),menue,...ende];
   return[schritt('Tippe unten in der Mitte auf das Teilen-Zeichen.',leiste('zurueck','!teilen','tabs')),...ende]}
  if(wo==='samsung')return[schritt('Tippe unten rechts auf die drei Striche.',leiste('zurueck','tabs','!striche')),schritt('Wähle '+zeile('Seite hinzufügen zu','plus')),schritt('Tippe auf '+zeile('Startbildschirm')),schritt('Zum Schluss auf '+zeile('Hinzufügen'))];
  return[schritt(wo==='firefox'?'Tippe neben der Adresse auf die drei Punkte.':'Tippe oben rechts auf die drei Punkte.',leiste('adr','!hoch')),schritt('Wähle '+zeile('Zum Startbildschirm hinzufügen','handy'),'','Manchmal heißt es auch „App installieren“.'),schritt('Tippe auf '+zeile('Hinzufügen'),'','Oder auf „Installieren“.')]}

 let angebot=null,host={me:()=>null,sichern(){}},el=null,offen=false,fertig=false,adresse='';
 const ZAHL='spielkiste.ablage',mal=()=>+roh(ZAHL)||0;
 const sauber=()=>location.origin+location.pathname;
 function bau(){
  if(el)return;el=document.createElement('div');el.className='overlay';el.id='ablage';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','abtitel');
  document.body.appendChild(el);
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(e.target===el||b&&b.id==='abzu')return zu();if(!b)return;if(b.id==='abjetzt')frage();if(b.id==='abraus')raus();if(b.id==='abkopie')kopie(b)})}
 function male(hilfe){
  bau();const bild='<img src="icon2-192.png" alt="">',titel=t=>`<h2 id="abtitel">${t}</h2>`,zuK=t=>`<button class="btn" id="abzu">${t}</button>`,mitte=h=>`<div class="ab-mitte">${bild}${h}</div>`;
  let h;
  if(fertig)h=mitte(`${titel('Geschafft!')}<p>Die Spielkiste liegt jetzt auf deinem ${geraet}.</p>${zuK('Fertig')}`);
  else if(wo==='innen'){const b=ios?'Safari':'Chrome';h=mitte(`${titel(`Erst in ${b} öffnen`)}<p>In ${b} geht es gleich weiter.</p><button class="btn big" id="abraus">In ${b} öffnen</button>${hilfe?`<p class="ab-hilfe">Es öffnet sich nichts? Kopiere den Link und füge ihn in ${b} oben in die Adresszeile ein.</p><button class="btn" id="abkopie">Link kopieren</button>`:''}${zuK('Schließen')}`)}
  else if(angebot)h=mitte(`${titel(`Als App aufs ${geraet}`)}<p>Dann öffnest du die Spielkiste mit einem Tipp.</p><button class="btn big" id="abjetzt">Jetzt ablegen</button>${zuK('Schließen')}`);
  else h=`<div class="ab-kopf">${bild}<div>${titel(`Als App aufs ${geraet}`)}</div></div><ol class="ab-s">${schritte().map((x,i)=>x(i+1)).join('')}</ol><div class="ab-fuss">${zuK('Schließen')}</div>`;
  el.innerHTML=`<div class="box">${h}</div>`}
 async function frage(){
  const a=angebot;if(!a){auf();return}
  angebot=null;try{await a.prompt();const w=await a.userChoice;if(w&&w.outcome==='accepted'){fertig=true;host.neu();if(offen)male();return}}catch(e){}
  if(offen)zu()}
 const mitProfil=(m,um)=>{const id=host.me(),p=[];if(id)p.push('ich='+encodeURIComponent(id));if(um)p.push('um=1');if(id&&m&&um)p.push('m='+m);return location.pathname+(p.length?'?'+p.join('&'):'')+(id&&m&&!um?'#m='+m:'')};
 let gepackt='';
 async function auf(){
  try{localStorage.setItem(ZAHL,mal()+1)}catch(e){}
  offen=true;male();el.hidden=false;(el.querySelector('.ab-s')||el.querySelector('.box')).scrollTop=0;
  const id=host.me();if(!ios&&wo!=='innen'||!id)return;
  host.sichern();if(ios&&wo!=='innen'){adresse=location.href;history.replaceState(null,'',mitProfil(''))}
  gepackt=await packe(id);
  if(offen&&ios&&wo!=='innen'&&gepackt)history.replaceState(null,'',mitProfil(gepackt))}
 function zu(){offen=false;el.hidden=true;if(adresse){history.replaceState(null,'',adresse);adresse=''}host.neu()}
 // Aus einem eingebauten Browser hinaus: iPhone über x-safari-https, Android über intent. Hilft das nicht, gibt es den Link zum Kopieren.
 function raus(){
  const w=mitProfil(gepackt.length<5000?gepackt:'',true);
  setTimeout(()=>{if(!document.hidden&&offen)male(true)},2000);
  location.href=ios?'x-safari-'+location.origin+w:`intent://${location.host}${w}#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;package=com.android.chrome;end`}
 async function kopie(b){
  let ok=false;try{await navigator.clipboard.writeText(sauber());ok=true}catch(e){const t=document.createElement('textarea');t.value=sauber();t.style.cssText='position:fixed;opacity:0';document.body.appendChild(t);t.select();try{ok=document.execCommand('copy')}catch(e){}t.remove()}
  b.textContent=ok?'Link ist kopiert':sauber()}
 addEventListener('beforeinstallprompt',e=>{if(!android)return;e.preventDefault();angebot=e;fertig=false;if(offen&&wo!=='innen')male();host.neu&&host.neu()});
 addEventListener('appinstalled',()=>{angebot=null;fertig=true;if(offen)male();host.neu&&host.neu()});
 return{
  // Profil, das vom Browser mitkommt; die Startseite wartet damit auf die gemeinsame Liste statt nach dem Namen zu fragen
  get kommt(){return ich},
  async nimm(){const id=ich;ich=null;if(!pack)return;const o=await entpacke(pack);for(const g of SPIELE)if(typeof o[g]==='string'&&!roh(`spielkiste.${g}.${id}`))try{localStorage.setItem(`spielkiste.${g}.${id}`,o[g])}catch(e){}},
  aufgeben(){ich=null},
  start(h){host=h;if(umzug&&!abgelegt)auf()},
  tipp(){angebot&&wo!=='innen'?frage():auf()},
  // Zeile auf der Startseite: oben, bis man die Anleitung zweimal gesehen hat, danach ganz unten. Auf dem PC und in der abgelegten Spielkiste gar nicht.
  zeile(oben){return abgelegt||fertig||!(ios||android)||(mal()<2)!==oben?'':`<button class="game ab-weg" id="ablegen"><img src="icon2-180.png" alt=""><span>Als App aufs ${geraet}<small>Öffnen mit einem Tipp</small></span><i class="ic ic-chev" aria-hidden="true"></i></button>`}}
})();
