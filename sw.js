// Offline-Speicher: alle Dateien der Spielkiste werden beim ersten Besuch gemerkt.
const V='spielkiste-v59';
const FILES=['./','index.html','common.css','sound.js','levelmap.js','config.js','manifest.json','icon-180.png','icon-192.png','icon-512.png','art-kiste.webp','art/weihnacht-kopf.webp',
 ...['pfeile','farben','flipper','steine','bloecke','perlen','puzzle','murmeln','laternen'].flatMap(g=>['games/'+g+'.html','art/'+g+'.webp','music/'+g+'.m4a']),'music/pfeile-2.m4a','music/farben-2.m4a','music/puzzle-2.m4a',
 ...['tap','pop','whoosh','bump','pour','cork','win','lose','bounce','brick','flip','bumper','ding','launch'].map(n=>'sfx/'+n+'.mp3'),
 'sfx/bloecke/brick.mp3','sfx/bloecke/bump.mp3','sfx/bloecke/cork.mp3','sfx/bloecke/ding.mp3','sfx/bloecke/flip.mp3','sfx/bloecke/lose.mp3','sfx/bloecke/pop.mp3','sfx/bloecke/tap.mp3','sfx/bloecke/win.mp3','sfx/farben/bump.mp3','sfx/farben/cork.mp3','sfx/farben/ding.mp3','sfx/farben/pop.mp3','sfx/farben/pour.mp3','sfx/farben/tap.mp3','sfx/farben/whoosh.mp3','sfx/farben/win.mp3','sfx/flipper/bounce.mp3','sfx/flipper/brick.mp3','sfx/flipper/bumper.mp3','sfx/flipper/cork.mp3','sfx/flipper/ding.mp3','sfx/flipper/flip.mp3','sfx/flipper/launch.mp3','sfx/flipper/lose.mp3','sfx/flipper/tap.mp3','sfx/flipper/whoosh.mp3','sfx/flipper/win.mp3','sfx/perlen/bounce.mp3','sfx/perlen/bump.mp3','sfx/perlen/bumper.mp3','sfx/perlen/cork.mp3','sfx/perlen/ding.mp3','sfx/perlen/flip.mp3','sfx/perlen/lose.mp3','sfx/perlen/pop.mp3','sfx/perlen/tap.mp3','sfx/perlen/whoosh.mp3','sfx/perlen/win.mp3','sfx/pfeile/bump.mp3','sfx/pfeile/ding.mp3','sfx/pfeile/pop.mp3','sfx/pfeile/tap.mp3','sfx/pfeile/whoosh.mp3','sfx/pfeile/win.mp3','sfx/steine/bounce.mp3','sfx/steine/brick.mp3','sfx/steine/bump.mp3','sfx/steine/cork.mp3','sfx/steine/ding.mp3','sfx/steine/launch.mp3','sfx/steine/lose.mp3','sfx/steine/pop.mp3','sfx/steine/tap.mp3','sfx/steine/win.mp3',
 ...['flip','bounce','ding','brick','pour','win','lose'].map(n=>'sfx/murmeln/'+n+'.mp3'),...['pop','bump','win','lose'].map(n=>'sfx/laternen/'+n+'.mp3'),
 // Flipper-Technik und Tische (fehlende Dateien werden beim Installieren einfach übersprungen)
 ...['core','rules','dmd','draw','main','t-kirsch','t-meer','t-wueste','t-vulkan','t-rummel'].map(n=>'games/rummel/'+n+'.js'),
 ...['kirsch','meer','wueste','vulkan','rummel'].flatMap(t=>['assets/flipper/'+t+'-boden.webp','assets/flipper/'+t+'-vorschau.webp','assets/flipper/'+t+'.webp','music/'+t+'-main.m4a','music/'+t+'-mode.m4a','music/'+t+'-multi.m4a']),
 // Gemalte Einzelbilder je Tisch
 ...Object.entries({kirsch:'baum bluete kirsche topf haus beet',meer:'krake qualle muschel koralle truhe strudel',wueste:'lok waggon fels turm bahnhof oase',vulkan:'drache glut brocken see krater',rummel:'karussell bumper gondel zelt tuch rad'}).flatMap(([t,l])=>l.split(' ').map(n=>'assets/flipper/'+t+'-'+n+'.webp')),
 ...['flipper','schleuder','knopf','ziel','pfosten','einfahrt'].map(n=>'assets/flipper/teil-'+n+'.webp'),
 ...['rot','gleis','wasser','wasser-tuerkis','sand','lava','rohr','rohr-lila'].map(n=>'assets/flipper/bahn-'+n+'.webp'),
 'art/farben/labor.webp','art/murmeln/brett.webp',...[0,1,2,3,4,5,6,7].map(k=>'art/murmeln/b'+k+'.webp'),...['bahn','trichter','becher','weiche','knoten','klammer','hebel','scheibe','scheibe0'].map(n=>'art/murmeln/'+n+'.webp'),...[0,1,2,3,4,5,6,7].map(k=>'art/murmeln/m'+k+'.webp'),...[1,2,3,4,5,6].flatMap(k=>['art/puzzle/welt'+k+'.webp','art/murmeln/welt'+k+'.webp','art/laternen/welt'+k+'.webp']),...[0,1,2,3,4,5].map(k=>'art/laternen/lan'+k+'.webp')];
// Zusätzlich alle Bilder aus assets/flipper/ über die GitHub-Liste des öffentlichen Repos, damit neue Bilder nicht einzeln eingetragen werden müssen.
const listFlipper=()=>fetch('https://api.github.com/repos/wolfgangpaul-boop/Spielkiste/contents/assets/flipper').then(r=>r.ok?r.json():[]).then(a=>a.filter(f=>/\.webp$/.test(f.name)).map(f=>'assets/flipper/'+f.name)).catch(()=>[]);
self.addEventListener('install',e=>{e.waitUntil(Promise.all([caches.open(V),listFlipper()]).then(([c,extra])=>Promise.all([...new Set([...FILES,...extra])].map(f=>c.add(f).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.hostname.endsWith('supabase.co'))return;
 // Erst aus dem Netz (damit Neues sofort ankommt), sonst aus dem Speicher
 e.respondWith(fetch(e.request).then(r=>{if(r.ok&&(u.origin===location.origin||u.hostname.includes('gstatic')||u.hostname.includes('googleapis'))){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
