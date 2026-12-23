// Offline-Speicher der Spielkiste.
// Schlank: beim Installieren wird nur die Startseite gemerkt (wenige hundert KB). Spiele, Bilder und Musik
// werden erst gemerkt, wenn man sie wirklich benutzt. So bremst ein neuer Stand den Browser nicht mehr aus
// (früher lud jede neue Version über 40 MB auf einmal neu).
const V='spielkiste-v197';
const MEDIA='spielkiste-media'; // Bilder, Musik, Geräusche: bleiben über Versionen hinweg erhalten
const SHELL=['./','index.html','common.css','fonts/literata.woff2','sound.js','hochkant.js','levelmap.js','titel.js','rang.js','ablegen.js','config.js','manifest.json','icon2-180.png','icon2-192.png','art-kiste.webp','art/weihnacht-kopf.webp',
 ...['pfeile','farben','flipper','steine','bloecke','perlen','puzzle','murmeln','laternen'].map(g=>'art/kachel/'+g+'.webp')];
const isMedia=u=>/\.(webp|png|jpe?g|m4a|mp3|ogg|woff2?)$/i.test(u.pathname);

self.addEventListener('install',e=>{
 e.waitUntil(caches.open(V).then(c=>Promise.all(SHELL.map(f=>c.add(new Request(f,{cache:'no-cache'})).catch(()=>{})))));
 self.skipWaiting();
});
self.addEventListener('activate',e=>{
 e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!==MEDIA).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||r.headers.has('range'))return;
 const own=u.origin===location.origin,font=u.hostname.endsWith('gstatic.com')||u.hostname.endsWith('googleapis.com');
 if(!own&&!font)return;
 if(isMedia(u)){
  // Bilder/Musik: sofort aus dem Speicher, im Hintergrund auffrischen (neue Bilder kommen beim nächsten Besuch).
  // Ein neues ?v= holt das Bild sofort neu. Nur ohne Netz zählt auch eine Kopie mit anderem ?v=
  e.respondWith(caches.open(MEDIA).then(c=>c.match(r).then(hit=>{
   const net=fetch(r).then(res=>{if(res.status===200)c.put(r,res.clone()).catch(()=>{});return res});
   if(hit){e.waitUntil(net.catch(()=>{}));return hit}
   return net.catch(()=>caches.match(r,{ignoreSearch:true}));
  })));
  return;
 }
 // Seiten und Code: immer den neuesten Stand holen (am Server nachfragen, statt alte Browserkopien zu nehmen), offline aus dem Speicher
 // Seiten auch beim Navigieren (Spiel im iframe) am Server nachfragen: GitHub Pages erlaubt sonst 10 Minuten alte Browserkopien
 e.respondWith((r.mode==='navigate'?fetch(r.url,{cache:'no-cache',credentials:'same-origin',redirect:'follow'}):fetch(new Request(r,{cache:'no-cache'}))).then(res=>{
  if(res.status===200&&own){const c=res.clone();caches.open(V).then(x=>x.put(r,c)).catch(()=>{})}
  return res;
 }).catch(()=>caches.match(r,{ignoreSearch:true})));
});
