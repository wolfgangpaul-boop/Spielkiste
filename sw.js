// Offline-Speicher: alle Dateien der Spielkiste werden beim ersten Besuch gemerkt.
const V='spielkiste-v2';
const FILES=['./','index.html','common.css','sound.js','config.js','manifest.json','icon-180.png','icon-192.png','icon-512.png','art-kiste.webp',
 ...['pfeile','farben','flipper','steine','bloecke','perlen'].flatMap(g=>['games/'+g+'.html','art/'+g+'.webp','music/'+g+'.m4a']),
 ...['tap','pop','whoosh','bump','pour','cork','win','lose','bounce','brick','flip','bumper','ding','launch'].map(n=>'sfx/'+n+'.mp3')];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(FILES.map(f=>c.add(f).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.hostname==='firestore.googleapis.com')return;
 // Erst aus dem Netz (damit Neues sofort ankommt), sonst aus dem Speicher
 e.respondWith(fetch(e.request).then(r=>{if(r.ok&&(u.origin===location.origin||u.hostname.includes('gstatic')||u.hostname.includes('googleapis'))){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
