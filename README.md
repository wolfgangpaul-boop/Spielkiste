# Spielkiste

Kleine Spiele in einer Web-App: Pfeilwege, Farbröhrchen, Kugelwirbel (Flipper), Steinschlag, Blockregen, Perlenpfad, Bilderpuzzle, Malen nach Zahlen, Murmelbahn, Laternenfest, Sudoku, Igelschleuder, Bienenhof, Wortgarten, Leuchtturmhafen, Happs, Minigolf, Golf, Pfotenpark, Schachmeister, Origami, Zwei Burgen und Schatzwache.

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

## Goblin-Bergwerk (`games/bergwerk.html`, Probe, nirgends verlinkt)
Wischen schiebt immer nur. Der Knopf unten ist immer der nächste Schritt (`weiter`): billigstes Ziel graben (`naechstes`), Werkzeug kaufen oder zurück ins Dorf. Eine Ader antippen wählt ein anderes Ziel. Wirkungen stehen als Zahl da, nicht als Satz. Die Ader bleibt und wird zum dauerhaften Betrieb: Goblins hacken, ein Träger bringt das Erz nach oben, auch ohne Zutun. Gegraben wird nur im Hauptschacht (Spalte `SCHACHT`) und auf festen `ETAGEN`, damit Leitern passen und sich nichts kreuzt. Graben kostet Gold, tiefer geht es nur mit Spitzhacke und Bohrer. Das Dorf (`bergwerk-dorf.js`, eigene Szene, `insDorf`/`betrete`; Boden ist ein gemaltes Bild, Hütten in `HAUS`, Wege in `PFADE`, Gleise in `GLEIS`, die Arbeiten der Goblins in `arbeit` und `loren`) ist zugleich die Kartenauswahl: Berge antippen führt hinein, der nächste liegt im Nebel, bis der Drache geschafft ist. Gold, Loren, Schmelze, Forschung und Drachen gehören dem Dorf (`GEMEIN`, `D`), Spitzhacke und Bohrer jeder Mine. Verlassene Minen ruhen in `D.alt` und verdienen weiter (`nebenher`); `ergaenze` zieht Stände aus der Zeit vor dem Dorf um. Preise steigen je Berg um `PB`, Erz um `EB`. Ein anderer Berg lädt die Seite neu, weil sein Gestein beim Start gebaut wird. Überblick und Vorarbeiter stehen im Blatt der Goblins (`leuteBlatt`); ein Vorarbeiter stellt auf seiner fertigen Etage selbst Goblins ein. Alte Etagen lassen sich umbauen (`UMBAU`, angeboten wird immer nur einer, `umbauRat`), fertige Etagen und der Drache bringen Runen für die dauerhafte Forschung (`FORSCH`), nach dem Drachen öffnet sich der nächste Berg (`BERGE`, `KARTEN`). `bergwerk-kern.js` enthält Karte, Regeln und Preise ohne Bild, `bergwerk-welt.js` baut den aufgeschnittenen Berg, die Goblins und die Schmiede über der Mine (Vorlage aus `hafen3d-modelle.js`), `bergwerk.js` steuert Ablauf und Bedienung. Musik und Geräusche sind geliehen.

Fassung 10: Reicht das Gold nicht, merkt der große Knopf den Schritt vor (`auftrag`, `merke`), zeigt die Restzeit, und der Trupp wartet am Einstieg. Vorarbeiter zahlen aus dem Topf ihrer Etage (`S.topf`), nie aus dem Gold des Spielers. Im Dorf reagiert alles aufs Antippen (`stups`). Fassung 11: Tiefer geht es erst, wenn eine Etage genug Erz gefördert hat (`SOLL`, `S.erz`, `sperre` im Kern, Brett `#riegel` im Schacht), auch während man weg ist (`schaffe`). Es läuft immer nur eine Grabung, das Tempo je Schicht steht in `tempo`.

## Zwei Burgen (`games/armeen.html`)
Jeder Tipp stellt einen Soldaten auf, kurz nach dem letzten Tipp stürmt der Trupp (`tippe`, `WARTE`; Halten sammelt fortlaufend): Speer schlägt Reiter, Reiter schlägt Bogen, Bogen schlägt Speer. Truppen kosten Gold, passend besiegte Gegner bringen welches zurück. Fünf Welten (`WELTEN`) mit je drei Karten, die größer werden (`lieb` = Lieblingstruppe des Gegners, `KARTEN` im Kern: Wegpunkte, Größe `gr`, gegnerische Türme; Bauplätze sucht `plaetze` selbst, Landschaft aus `WELT` in `armeen.js`). Der Gegner baut während der Schlacht eigene Türme (`S.bau`). Der Kern rechnet entlang des Wegs, `weg(karte).ort` macht daraus die Stelle auf der Karte. Vor der Schlacht wählt man die Karte (Bilder in `art/armeen/`, bei geänderten Karten neu aufnehmen); Siege bringen Juwelen (`lohn`), mit denen man im Lager Truppen, Türme, Schatz und Burg bis Stufe 10 verbessert (`KOSTEN`; `wirkung` liefert die angezeigten Prozente aus denselben Formeln, `rat` den hilfreichsten Ausbau). Ohne Ausbau ist etwa ab Karte 7 Schluss. Je Karte gibt es drei Sterne (`sterne`: Sieg, Burg heil, unter der Zeit). Nach Karte 15 beginnt der endlose Feldzug: `neueKarte` mischt zu jeder Nummer immer dieselbe Karte, jede fünfte ist eine Festung. Spielstand je Profil (`spielkiste.armeen.<profil>`), der Stand aus der Probezeit wird einmal übernommen. Beim ersten Start erklärt eine Übung zum Mitmachen, wer wen schlägt und wie man Türme baut (beides in `armeen-lager.js`). Wer die Seite verlässt, findet die Schlacht 15 Minuten lang genauso wieder (`sichern`, `zurueckgekehrt`). Auf Bauplätzen neben dem Weg entstehen Pfeilturm oder Katapult mit drei Stufen (`TURM`). Läuft immer quer: Am hochkant gehaltenen Handy dreht sich die ganze Seite, am PC nie. `armeen-kern.js` rechnet (Werte in `W`, Schlachten in `SCHLACHT`, läuft auch in Node), `armeen-modelle.js` baut die Figuren, `armeen.js` zeigt und steuert. Musik und Geräusche sind von der Igelschleuder geliehen.

## Inselkontor (`games/inselkontor.html`, Probe, nirgends verlinkt)
Eigenes Aufbauspiel mit drei Inseln: Holz, Fisch, Brot, Stoff und Wein. Das große Ziel ist der zerstörte Leuchtturm im Hafen (`TURM`): Jeder der vier Abschnitte braucht Leute und schaltet die nächste Hausgröße frei (`STUFE`, `bereit`). Durch das Spiel führen Aufträge (`AUF` im Kern: „was|wofür“ mit Bild und Zahl, bewusst ohne sprechende Figuren). Gebaut wird frei auf jedem Punkt der Insel (`darf`, `rast` rückt an die nächste freie Stelle, `vorschlag` für alle, die nur tippen); Wege, Felder und Rodung leitet `ordne` daraus ab. `strassen` schließt jedes Haus an den nächsten Punkt des Straßennetzes an und dreht die Tür dorthin (`b.d`), `GASSE` hält Abstand zwischen Häusern frei. Betriebe arbeiten durch, ein eigener Träger (`b.tr`) bringt die Ware im Schritt (`TEMPO`) mit einem Handkarren weg (`faehrt` in der Welt). Dazu kommen reine Spaziergänger (`bummelt` in der Welt). Das Baumenü ist nach Bedarf geordnet: Haus, Holz und je Ware ein Thema (`themen`), das die ganze Produktionskette von links nach rechts zeigt (`kacheln`, `kette`); der Balken am Thema zeigt, wie viele Häuser versorgt sind. Ein Tipp auf den goldenen Pfeil baut sofort aus. Die Übersicht hat die Seiten Leute und Lager, gemessen in `fluss`; eine neue Ware braucht Einträge in `WAREN`, `AUSW`, `GRUPPE` und `PLATZ`. Langes Drücken nimmt ein Gebäude in die Hand (`haltAn`). `pruefe` passt alte Spielstände an. Beete, Linden und Brunnen machen Häuser in der Nähe spendabler (`NETT`). `inselkontor-kern.js` rechnet (Inselkarten in `INSELN`, Preise in `BAU`, läuft auch in Node), `inselkontor-modelle.js` baut Häuser, Turm, Leute und Schiff, `inselkontor-welt.js` zeichnet und zeigt die Arbeit (`faellt`, `fischt`), `inselkontor.js` steuert die Bedienung. Gebäude zieht man aus dem Pult auf die Insel, am Bildrand wandert die Karte mit; Antippen setzt eine Vorschau mit Knopf „Bauen“. Spielstand `v:3`. `#test` öffnet Testhaken und speichert nichts. Musik ist von Limoburg geliehen, Geräusche kommen aus mehreren Spielen. Leute entstehen in `person` (Welt) aus Einzelteilen (`LEUTE` bei den Modellen), acht feste Typen in `TYP`. Holzfäller suchen in `suchBaum` einen Baum mit freiem Zugang, `stehtFrei` hält Kronen von Häusern und Wegen fern. Wer binnen einer Viertelstunde zurückkommt, macht an derselben Stelle weiter (`hier`).

## Schatzwache (`games/schatzwache.html`)
Tower Defense mit festem Weg, orientiert an Bloons TD: Türme stehen frei neben dem Weg (`frei`, `einrasten`), acht Turmarten mit je drei Ausbauwegen zu vier Stufen. Zwei Wege lassen sich beginnen, nur einer geht über Stufe 2 hinaus (`sperre`); Stufe 3 und 4 brauchen Übung dieser Turmart (`ERF`, `lehre`). Zwanzig Wellen Goblins, am Ende ein Häuptling. Jede Welle bringt Erfahrung: Ein neuer Rang gibt einen Punkt für die Forschung, daraus kommen neue Türme (`TURMPUNKTE`) und Verbesserungen (`FORSCHUNG`). Acht Karten (`KARTEN`: Ecken der Wege, Hindernisse, Härte, eigenes `ziel` und Zusatzaufgabe `auf`; Sterne sind Bits) mit eigener Landschaft (`LAND` in der Welt); jeder Ausbau verändert den Turm sichtbar (`ZIER` in den Modellen). Startbild ist das Schatzdorf (`schatzwache-dorf.js`, eigene Szene): Vier Häuser sind die vier Zweige der Forschung und wachsen mit ihr, der Goldhaufen folgt der Erfahrung, am Tor stehen die freien Türme im besten bisherigen Ausbau (`zier`). Das alles bleibt über die Partien im Speicher (`v:2`). Wer die Truhe erreicht, rennt mit der Beute denselben Weg zurück und lässt sich noch erwischen. `schatzwache-kern.js` rechnet (Karten in `KARTEN`, Türme in `TURM`, Wellen in `WELLE`, Schwierigkeit in `ST`, läuft auch in Node), `schatzwache-modelle.js` baut Türme und Goblins mit dem Baukasten aus `hafen3d-modelle.js`, `schatzwache-welt.js` zeichnet, `schatzwache.js` steuert. `#test` öffnet Testhaken und speichert nichts. Musik und Geräusche sind geliehen (Liste oben in `schatzwache.js`).

Das fünfte Haus ist die Akademie: Der Almanach (`ALM`, Texte in `WESEN`) zählt erwischte Goblins, jede Seite bringt 5 % mehr Schaden gegen diese Art. Vor dem Dorf laufen ständig Goblins an und fallen den eigenen Türmen zum Opfer (`angriff` in `schatzwache-dorf.js`), rein zum Zuschauen; Kleinigkeiten wie Goldkarren, Hühner und Busch stehen in `kleines`. Klang je Turm in `SCHUSS`: bewusst zwischen 150 und 900 Hz satt, weil Handylautsprecher tiefere Töne nicht wiedergeben. Jeder soundsovielte Schuss ist ein Volltreffer (`KRACH`). Wer rauswischt, steht binnen einer Viertelstunde wieder an derselben Stelle (`merkeOrt`, `hier`). Die Kartenwahl hat feste Höhe, damit beim Blättern nichts springt.

Herzen (`S.N - S.weg`) gehen erst verloren, wenn ein Goblin mit Beute die Höhle erreicht. Fällt er vorher, bleibt der Sack liegen (`S.L`), bis ihn der nächste aufhebt oder die Welle vorbei ist (`verliert`, `hebt`, `heim`). Karten werden nacheinander frei (`offenK`), jede bringt höchstens einen neuen Gegner (`neu`, davor ersetzt `STATT` ihn durch Bekannte), der sich beim ersten Auftritt vorstellt (`WAS`, `vorstellen`). Getarnte Goblins erkennt nur ein Turm mit `sicht`, Ballons treffen Kanone, Mörser und Eis nicht (`BODEN`). Stufe 4 ist die Ultimate-Stufe mit aufladbarer Kraft (`ULT`, `ultra`). Spielstand je Profil (`spielkiste.schatzwache.<profil>`), der Stand aus der Probezeit wird einmal übernommen (`nimmStand`); die Bestenliste zählt Sterne. Drei Schwierigkeitsgrade (`GRAD`), Schwer bringt eine Krone. Das Dorf liegt in einem ovalen Ring, die eigenen Türme stehen darin. Leisten und Knöpfe sind helles Papier, keine Holzoptik. Zum Testen: `#test` (alle Gegner bekannt) oder `#testneu`.
