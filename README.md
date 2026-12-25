# Spielkiste

Kleine Spiele in einer Web-App: Pfeilwege, Farbröhrchen, Kugelwirbel (Flipper), Steinschlag, Blockregen, Perlenpfad, Bilderpuzzle, Malen nach Zahlen, Murmelbahn, Laternenfest, Sudoku, Igelschleuder, Bienenhof, Wortgarten, Leuchtturmhafen, Happs, Minigolf, Golf, Pfotenpark, Schachmeister und Origami.

Auf dem iPhone in Safari öffnen, dann **Teilen → Zum Home-Bildschirm**. Danach startet die Spielkiste wie eine eigene App im Vollbild und funktioniert auch offline.

Bilder mit ChatGPT, Klänge und Musik mit ElevenLabs erzeugt.

## Gemeinsame Levelkarte (`levelmap.js`)

Alle Spiele mit Leveln nutzen dieselbe Karte, damit sie gleich aussehen. Einbinden mit `<script src="../levelmap.js"></script>` nach `sound.js`; das Aussehen steht in `common.css` (Abschnitt „Gemeinsame Levelkarte“).

```js
LevelMap.open({
  title: 'Levelkarte',                 // optional
  worlds: [                            // Welten in Reihenfolge; letzte Welt darf offen sein (to: 1e9)
    {name: 'Erste Schritte', from: 1, to: 12, color: '#2fa38f', bg: '../art/pfeile/welt1.webp'},
    {name: 'Bonus', from: 37, to: 1e9, color: '#9a5ad6'}
  ],
  stars: n => save.stars[n] || 0,      // 0–3 Sterne je Level
  max: save.max,                       // höchstes freigeschaltetes Level
  current: level,                      // aktuelles Level (groß, mit Spielfigur)
  totalStars: 108,                     // optional: Gesamtzahl für „★ 29 / 108“
  unlocked: n => n <= save.max,        // optional, Standard: n <= max
  special: n => n % 12 === 0 ? {kind: 'end'} : null, // optional: 'boss' | 'key' | 'end', badge:'♛', img:'…', label:'Boss'
  daily: {title: 'Tagesrätsel', text: 'Heute noch offen', done: false, onClick: () => startDaily()}, // optional
  celebrate: {level: 14, stars: 3},    // optional: nach einem Sieg öffnen → Sterne fliegen ein, Level 15 springt auf
  onPick: n => load(n),                // Antippen eines offenen Levels (Karte schließt sich selbst)
  onClose: () => {}                    // optional
});
LevelMap.close(); LevelMap.isOpen;
```

Regeln: Welt-Hintergrund `bg` als gemaltes Bild (hochkant, ca. 800×1600, webp) liefern; ohne Bild wird die Weltfarbe gezeigt. Die Karte ist Vollbild, startet am aktuellen Level, zeigt „Zu mir“, wenn man weit weg scrollt, und passt auf iPhone SE.

## Startbildschirm je Spiel (`GameStart` in `levelmap.js`)

Jedes Spiel mit Leveln öffnet zuerst seinen Startbildschirm mit drei getrennten Wegen: **Weiterspielen** (aktuelles Level), **Levelkarte**, **Freies Spiel** (Pfeilwege und Sudoku zusätzlich **Tagesrätsel**). Er ist das Menü des Spiels: Der Knopf „Menü“ im Spiel und Zurück in der Levelkarte führen hierher. Zurück im Spiel und auf dem Startbildschirm führt mit einem Tipp zur Spielkiste. Kein „Tippe zum Starten“ mehr.

```js
GameStart.open({
  title: 'Farbröhrchen', icon: '../art/farben.webp',
  label: () => ({t: 'Weiterspielen', sub: 'Level ' + level}),
  play: () => {started = true; intro(level)},   // erster Start
  resume: () => {},                              // optional: Weiterspielen danach (z. B. nach Sieg nächstes Level)
  begin: () => {started = true},                 // optional: vor Levelkarte/Freiem Spiel
  map: () => openMap(), free: () => openFree(),
  daily: () => ({text: 'Heute noch offen', done: false, onClick: () => go(td)}) // optional
});
```

Bilderpuzzle und Malen nach Zahlen haben ihre eigene Startseite (`#home`), Blockregen die Spielarten-Liste, Kugelwirbel die Tischauswahl.

## Schachmeister (`games/schach.html`)
`schach.js` malt und steuert, `schach-kern.js` rechnet Rätsel und eigene Aufgaben, `schach-spiel.js` kennt die Regeln aller Partien und ist zugleich der Computergegner (läuft als Worker). `schach-daten.js` = Rätsel der Levelkarte und Klassiker, `schach-mehr.js` = großer Vorrat, wird erst bei Bedarf geladen. Was schon dran war, merkt sich das Spiel je Profil unter `spielkiste.schach.<profil>.gesehen`. Unter `meister` in `schach-daten.js` stehen 64 Stellungen, die man gegen König Konrad gewinnen (`s`) oder halten (`h`) muss; je Welt ist Level 15 davon eine, alle zusammen liegen im Startbild unter „Meisterprobe“, neben Rätselsturm, Ohne Fehler und Blind. Die Rätsel stammen aus der freien Lichess-Sammlung (CC0), Figuren, Bretter, Klänge und Code sind eigene Arbeit.

## Turmsturz (`games/turmsturz.html`)
`turmsturz-kern.js` baut die Türme und rechnet Wurf, Bruch und Einsturz (Rapier, läuft auch in Node), `turmsturz-welt.js` zeigt alles in 3D und nutzt Landschaft und Werkstoffe der Igelschleuder mit, `turmsturz-tipp.js` sucht als Worker den Tipp und schaut voraus, ob ein Wurf alle Fahnen abräumt (dann Zeitlupe), `turmsturz-daten.js` kommt vom Rechenspieler: je Level [Zahl der Fahnen, Würfe für drei Sterne, guter erster Wurf x, h, Bauzahl]. Ändert sich an Bau, Bruch oder Geschossen etwas, müssen alle Level neu durchgerechnet werden. `#test` an der Adresse öffnet die Testhaken. Musik vorerst von der Igelschleuder.

## Origami (`games/origami.html`)
`origami-kern.js` rechnet das Falten (Papier als Lagen aus Vielecken), `origami-figuren.js` kennt die 24 Figuren Schritt für Schritt, `origami-schnitt.js` erzeugt die Lochmuster (falten, stanzen, auffalten) aus einer Zahl, `origami-papier.js` zeigt das Papier in 3D und malt die Muster, `origami-daten.js` = Formen der Levelkarte und Vorrat, `origami.js` = Ablauf und Menüs. Gärten und Bretter sind in Blender gerendert, Papier und Klänge sind gerechnet, alles eigene Arbeit. Die zwei Musikstücke kommen aus Gemini.

## Weltkonzern (`games/weltkonzern.html`, Beta, nirgends verlinkt)
Der Anfang: ein Limostand vor der Schule, dann Freibad, Supermarkt mit Rad und Bahnhof. Danach die Stadt mit Fabrik, Lieferwagen, Kino, Riesenrad, Hotel, Stadion und sechs Forschungen (`FORSCHUNG`). `weltkonzern-dorf-kern.js` rechnet (Schritte und Preise in `SCHRITTE`), `weltkonzern-dorf-bild.js` zeichnet, `weltkonzern-dorf.js` steuert Ablauf, Bedienung und Klänge.

Hinter der Stadtgrenze geht es in sechs Kreisen weiter hinaus: Umland, Land, Nachbarn, Kontinent, Erde, Mond, danach mit der nächsten Firma von vorn. `weltkonzern-erde-kern.js` rechnet (Kreise und Preise in `KREIS`, was wann dazukommt in `NEUES`), `weltkonzern-erde-bild.js` zeichnet Kugel, Karten und Fahrzeuge, `weltkonzern-erde.js` steuert Schilder, Leiste und Blätter. Der Heimatort ist frei wählbar, ein eigener Standort wird nur auf Wunsch abgefragt und bleibt auf dem Gerät. Zum Prüfen startet `weltkonzern.html#umland`, `#land`, `#nachbarn`, `#kontinent`, `#erde` oder `#mond` einen Probestand, der nie gespeichert wird.

„So geht's“ (Knopf auf dem Startbild) zeigt kurze Aufnahmen aus dem Spiel, `art/hilfe/welt-*.webp`.

Orte in `art/weltkonzern/staedte.txt`: [GeoNames](https://www.geonames.org/), Lizenz [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), ausgewählt und gekürzt, deutsche Namen teils aus Natural Earth (gemeinfrei).

Die erste Fassung mit sechs Stufen bis zur Weltkugel ruht in `games/weltkonzern-stufen.html`: `weltkonzern-kern.js` rechnet die sechs Stufen (Straße, Stadt, Umland, dann dreimal Weltkugel), `weltkonzern-welt.js` zeichnet Straße bis Umland, `weltkonzern-kugel.js` die Erde, `weltkonzern.js` steuert Ablauf und Bedienung. Ein selbst gewählter Standort wird nur auf dem Gerät gespeichert. Karten in `art/weltkonzern/`: Land, Flüsse, Grenzen und Orte aus Natural Earth (gemeinfrei), Relief aus den Terrain Tiles auf AWS (Mapzen; Daten u. a. von USGS (SRTM, GMTED2010), NOAA (ETOPO1) und EU-DEM, erstellt mit Mitteln der Europäischen Union/Copernicus). Klänge und Musik sind von Limoburg geliehen.

## Goblin-Bergwerk (`games/bergwerk.html`, Probe, nirgends verlinkt)
Der Finger malt einen Stollen zu einer Erzader, der Goblintrupp gräbt ihn. Die Ader bleibt und wird zum dauerhaften Betrieb: Goblins hacken, ein Träger bringt das Erz nach oben, auch ohne Zutun. Gegraben wird nur im Hauptschacht (Spalte `SCHACHT`) und auf festen `ETAGEN`, damit Leitern passen und sich nichts kreuzt. Graben kostet Gold, tiefer geht es nur mit Spitzhacke und Bohrer. `bergwerk-kern.js` enthält Karte, Regeln und Preise ohne Bild, `bergwerk-welt.js` baut den aufgeschnittenen Berg, die Goblins und das Dorf (Häuser aus `hafen3d-modelle.js`), `bergwerk.js` steuert Ablauf und Bedienung. Musik und Geräusche sind geliehen.


## Zwei Burgen (`games/armeen.html`, Probe, nirgends verlinkt)
Halten sammelt Soldaten, Loslassen schickt sie los: Speer schlägt Reiter, Reiter schlägt Bogen, Bogen schlägt Speer. Truppen kosten Gold, passend besiegte Gegner bringen welches zurück. Fünf Karten wechseln sich ab (`KARTEN` im Kern: Wegpunkte, Bauplätze, gegnerische Türme, Landschaft aus `WELT` in `armeen.js`). Der Kern rechnet entlang des Wegs, `weg(karte).ort` macht daraus die Stelle auf der Karte. Auf Bauplätzen neben dem Weg entstehen Pfeilturm oder Katapult mit drei Stufen (`TURM`). Läuft immer quer: Hochkant dreht sich die ganze Seite. `armeen-kern.js` rechnet (Werte in `W`, Schlachten in `SCHLACHT`, läuft auch in Node), `armeen-modelle.js` baut die Figuren, `armeen.js` zeigt und steuert. Musik und Geräusche sind von der Igelschleuder geliehen.

## Inselkontor (`games/inselkontor.html`, Probe, nirgends verlinkt)
Aufbauspiel mit drei Inseln: Holz, Fisch, Brot, Stoff und Wein, die Häuser steigen auf, wenn ihre Wünsche erfüllt sind. `inselkontor-kern.js` rechnet (Inselkarten in `INSELN`, Gebäude und Preise in `BAU`, Stufen in `STUFE`, läuft auch in Node), `inselkontor-modelle.js` baut Häuser, Waren und Schiff, `inselkontor-welt.js` zeichnet, `inselkontor.js` steuert die Bedienung. Unten das Pult: ein Satz, was dran ist, darüber hinaus die Warenkette dazu (`kette`, `engpass`, `dran` im Kern) und je Ware, ob sie für alle Häuser reicht. Gebäude zieht man aus dem Pult auf die Insel (Vorschau `geist` in der Welt, grüne oder rote Fläche), Antippen setzt eine Vorschau mit Knopf „Bauen“. Auf der Karte schiebt ein Finger, zwei zoomen. `#test` öffnet Testhaken und speichert nichts. Musik ist von Limoburg geliehen, Geräusche kommen aus mehreren Spielen.

## Schatzwache (`games/schatzwache.html`, Probe, nirgends verlinkt)
Tower Defense mit festem Weg, orientiert an Bloons TD: Türme stehen frei neben dem Weg (`frei`, `einrasten`), acht Turmarten mit je drei Ausbauwegen zu vier Stufen. Zwei Wege lassen sich beginnen, nur einer geht über Stufe 2 hinaus (`sperre`); Stufe 3 und 4 brauchen Übung dieser Turmart (`ERF`, `lehre`). Zwanzig Wellen Goblins, am Ende ein Häuptling. Jede Welle bringt Erfahrung: Ein neuer Rang gibt einen Punkt für die Forschung, daraus kommen neue Türme (`TURMPUNKTE`) und Verbesserungen (`FORSCHUNG`). Vier Karten (`KARTEN`: Ecken der Wege, Hindernisse, Härte) mit eigener Landschaft (`LAND` in der Welt); jeder Ausbau verändert den Turm sichtbar (`ZIER` in den Modellen). Das alles bleibt über die Partien im Speicher (`v:2`). Wer die Truhe erreicht, rennt mit der Beute denselben Weg zurück und lässt sich noch erwischen. `schatzwache-kern.js` rechnet (Karten in `KARTEN`, Türme in `TURM`, Wellen in `WELLE`, Schwierigkeit in `ST`, läuft auch in Node), `schatzwache-modelle.js` baut Türme und Goblins mit dem Baukasten aus `hafen3d-modelle.js`, `schatzwache-welt.js` zeichnet, `schatzwache.js` steuert. `#test` öffnet Testhaken und speichert nichts. Musik und Geräusche sind geliehen (Liste oben in `schatzwache.js`).
