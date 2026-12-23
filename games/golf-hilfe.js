// Anleitung zum Nachschlagen (Knopf „So geht’s“ auf dem Startbild). Die Bilder sind kurze Aufnahmen aus dem Spiel.
// Zielen und Schlagen geht mit Finger und Maus verschieden, deshalb zeigt jedes Gerät nur seine eigene Bedienung.
(()=>{const MAUS=matchMedia('(hover:hover) and (pointer:fine)').matches;
const art=document.documentElement.dataset.art,f=(n,t,film)=>({n,t,film:`../art/hilfe/${art==='mini'?'minigolf':'golf'}-${film}.webp`});
const mini=()=>[...(MAUS?[
 f('Zielen','Zeig mit der Maus auf dein Ziel. Die Linie dreht sich mit.','m-zielen'),
 f('Stärke','Halte die Maustaste gedrückt und zieh zurück. Je weiter du ziehst, desto stärker wird der Schlag.','m-kraft'),
 f('Schlagen','Lass die Maustaste los, dann rollt der Ball.','m-schlag'),
 f('Doch nicht','Schieb die Maus wieder ganz nach vorn und lass los. Dann zählt kein Schlag.','m-zurueck'),
 f('Umsehen','Zieh mit der rechten Maustaste, um die Bahn zu drehen.','m-drehen')]:[
 f('Zielen','Leg den Finger auf die Bahn und zieh ihn zurück. Der Ball rollt genau in die andere Richtung.','f-zielen'),
 f('Stärke','Je weiter du ziehst, desto länger wird die Linie und desto stärker der Schlag.','f-kraft'),
 f('Schlagen','Lass los, dann rollt der Ball.','f-schlag'),
 f('Doch nicht','Schieb den Finger dorthin zurück, wo du angefangen hast, und lass los. Dann zählt kein Schlag.','f-zurueck'),
 f('Umsehen','Zieh mit zwei Fingern, um die Bahn zu drehen.','f-drehen')]),
 f('Überblick','Der Knopf zeigt dir die ganze Bahn.',MAUS?'m-ueberblick':'ueberblick'),
 f('Sterne','Drei Sterne gibt es, wenn du weniger Schläge brauchst als Par. Bei Par sind es zwei, sonst einer.','sterne'),
 {ueber:'Besondere Bahnen'},
 f('Glocke','Triff die Glocke, dann geht das Tor auf.','glocke'),
 f('Frosch','Er schluckt den Ball und spuckt ihn über den Teich.','frosch'),
 f('Kanone','Roll den Ball hinein, sie schießt ihn hinüber.','kanone'),
 f('Ameisen','Sie schubsen den Ball weg. Ziel durch die Lücke oder auf die rote Königin, sie bringt ihn ins Loch.','ameisen')];
const golf=()=>{const g=MAUS?'m-':'f-';return[
 f('Weite',MAUS?'Zeig auf dein Ziel, halte die Maustaste und zieh zurück. Das Fähnchen zeigt, wie weit der Ball fliegt.':'Leg den Finger auf den Platz und zieh ihn zurück. Das Fähnchen zeigt, wie weit der Ball fliegt.',g+'weite'),
 f('Richtung',(MAUS?'Schieb die Maus':'Schieb den Finger')+' beim Ziehen zur Seite, dann dreht sich die Linie. Wenn du langsam ziehst, zielst du genauer.',g+'richtung'),
 f('Schlagen',(MAUS?'Lass die Maustaste los':'Lass los')+', dann fliegt der Ball.',g+'schlag'),
 f('Doch nicht',MAUS?'Schieb die Maus wieder ganz nach vorn und lass los. Dann zählt kein Schlag.':'Schieb den Finger dorthin zurück, wo du angefangen hast, und lass los. Dann zählt kein Schlag.',g+'zurueck'),
 {ueber:'Auf dem Platz'},
 f('Schläger','Der passende liegt schon bereit. Mit den Pfeilen wechselst du ihn. Die Zahl zeigt, wie weit er reicht.','schlaeger'),
 f('Überblick','Das kleine Bild zeigt dir den ganzen Platz von oben.','ueberblick'),
 f('Wind','Der Pfeil zeigt, wohin der Wind den Ball drückt. Ziel ein wenig in die andere Richtung.','wind'),
 f('Auf dem Grün','Hier rollt der Ball nur noch. Bergauf brauchst du mehr Kraft, bergab weniger.','putten'),
 f('Sterne','Drei Sterne gibt es, wenn du weniger Schläge brauchst als Par. Bei Par sind es zwei, sonst einer.','sterne')]};
const TEILE={mini,golf},teile=TEILE[art],ab=document.getElementById('hab');if(!teile||!ab)return;
const b=document.createElement('button');b.type='button';b.className='btn gs-hilfe';b.id='hhilfe';b.textContent='So geht’s';
b.onclick=()=>{Sound.play('tap');Hilfe.open({bg:'../art/golf/karte/'+(art==='mini'?'m1':'k1')+'.webp',hoch:1.04,teile:teile()})};ab.before(b)})();
