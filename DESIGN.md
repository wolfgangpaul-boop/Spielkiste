# Gestaltungsregeln der Spielkiste

Für wen: Familie, vor allem Spielerinnen um die 70. Alles muss **auf einen Blick lesbar** und **ohne Rätseln bedienbar** sein, auf kleinem iPhone genauso wie am PC. Der Look ist **edel und ruhig**: warme Nacht, gemalte Bilder, Papierfenster, feine Goldkanten. Keine Bonbonfarben, kein Durcheinander.

Jede Änderung wird gegen diese Regeln geprüft. Wer eine Regel bricht, schreibt im Code dazu, warum.

---

## 1. Schrift: eine Familie für alles

- **Eine einzige Schrift: Literata** (Buchschrift für Bildschirme, frei unter SIL Open Font License, Wolfgangs Wahl vom 17.12.2026). Variable Schrift mit optischer Größe: kleine Texte werden automatisch kräftiger, große feiner. Selbst mitgeliefert in `fonts/literata.woff2` (110 KB), nicht von Google geladen: schneller, offline, kein Datenabfluss.
- Der Name im Code ist neutral: **`Spielschrift`**. CSS: `var(--font)` (alte Namen `--disp`, `--num` zeigen darauf). Canvas: `ctx.font='700 20px Spielschrift,serif'`. Ein Schriftwechsel ist damit eine Zeile in `common.css`.
- Gilt für Startseite, Fenster, Knöpfe, Leisten **und** für Text, den Spiele auf die Leinwand (Canvas) zeichnen. `sound.js` lädt die Schrift früh und löst danach ein `resize` aus, damit Spiele ihre Leinwand mit der richtigen Schrift neu zeichnen.
- Erlaubte Ausnahme: echte Anzeige-Technik im Spiel selbst, z. B. die Punktmatrix-Anzeige im Flipper. Sie ist ein gezeichnetes Bauteil, keine Schrift.
- **Gewichte** (nur diese vier):
  | Gewicht | Wofür |
  |---|---|
  | 500 | Fließtext ab 18 px auf hellem Grund |
  | 600 | Fließtext und Hinweise auf dunklem Grund oder über Bildern, Untertitel |
  | 700 | Knöpfe, Namen, Punkte |
  | 800 | nur Überschriften und große Zahlen (Level, Punkte im Kopf) |
- Ziffern für Punkte, Züge, Zeiten immer **gleich breit** (`font-variant-numeric: tabular-nums`), damit Zahlen beim Hochzählen nicht springen.
- Keine VERSALIEN für ganze Sätze. Kleine Versal-Zeilen mit Sperrung (z. B. „LOS GEHT'S“) nur als Überzeile, höchstens drei Wörter.
- Zeilenlänge für Erklärtexte höchstens ca. 40 Zeichen auf dem Handy, 60 am PC. Zeilenabstand 1,35 bis 1,5.

## 2. Größen: was ist lesbar?

| Element | Mindestgröße | Normal |
|---|---|---|
| Fließtext, Erklärungen, Anleitungen | 17 px | 18–19 px |
| Nebentext (Untertitel, Hinweis unter einer Liste) | 15 px | 16 px |
| Knopfbeschriftung | 17 px | 18–21 px |
| Beschriftung unter Symbolknöpfen (z. B. „Tipp“, „Neu“) | 14 px, Gewicht 700 (auf sehr kleinen Handys ≤ 360 px: 13 px, lange Wörter mit Trennstelle `&shy;`) | 15 px |
| Überschrift im Fenster | 26 px | 30–38 px |
| Spieltitel im Startbild | 38 px | bis 76 px |

- **Unter 14 px gibt es keinen lesbaren Text.** Alles darunter ist Verzierung und darf keine Information tragen.
- Text muss bei 200 % Systemvergrößerung noch passen (umbrechen statt abschneiden). Namen dürfen mit „…“ gekürzt werden, Anweisungen nie.

## 3. Kontrast: die harte Regel

Grundlage ist WCAG 2.2. Wir legen die Latte höher, weil ältere Augen mehr Kontrast brauchen.

| Was | Mindestens (WCAG AA) | Unser Ziel |
|---|---|---|
| Normaler Text (unter 24 px, bzw. unter 19 px fett) | 4,5 : 1 | **7 : 1** |
| Großer Text (ab 24 px, oder ab 19 px fett) | 3 : 1 | 4,5 : 1 |
| Symbole, Knopfränder, Auswahlringe, Fortschrittsbalken | 3 : 1 | 4,5 : 1 |
| Ausgegraute (gesperrte) Knöpfe | keine Pflicht | Beschriftung bleibt erkennbar |

Feste Regeln, die daraus folgen:

1. **Dunkel auf hell oder hell auf dunkel, nie dunkel auf dunkel oder hell auf hell.** Gilt auch für Symbole (z. B. kein hellblaues Lautsprechersymbol auf cremefarbenem Knopf).
2. **Fenster sind immer helles Papier mit dunkler Tinte**, auch im Dunkelmodus von Windows, macOS, iOS. In Fenstern kein `light-dark()`, keine Systemfarben; das Fenster setzt `color-scheme: light`.
3. **Leisten und Text über der Spielszene sind hell** (Lichtschrift `#fff4de` oder Weiß) mit leichtem Schatten.
4. **Text über gemalten Bildern** steht nie direkt auf dem Bild, sondern auf einer ruhigen Platte (halbdurchsichtig dunkel oder Papier) oder bekommt einen deutlichen Schatten. Geprüft wird gegen die **hellste** Stelle des Bildes hinter dem Text.
5. **Information nie nur über Farbe.** Die Auswahl in einer Liste wird zusätzlich durch Rahmen, Größe oder Haken gezeigt, nicht nur gelb gefärbt.
6. Halbdurchsichtige Schrift (`opacity` unter 0,85) nur für Verzierung.

## 4. Farben (Bausteine)

| Name | Wert | Einsatz | Kontrast |
|---|---|---|---|
| Nacht | `#140f28` | Grund der Startseite | Weiß 18,6 : 1 |
| Papier | `#fffaf0` / Verlauf `#fffdf8 → #f5ecda` | Fenster, Listenzeilen | – |
| Tinte | `#3e2a16` | Haupttext auf Papier | 13 : 1 |
| Tinte Überschrift | `#4a2c12` | Fenstertitel | 10,8 : 1 |
| Tinte leise | `#6b5038` | Nebentext auf Papier | 7,1 : 1 |
| Bernstein | `#7a4e0c` | Punkte/Level auf Papier | 6,9 : 1 |
| Goldring | `#a8701a` | Auswahlring, eigene Zeile | 4 : 1 (Bauteil) |
| Goldknopf | Verlauf `#fbe39a → #ecba55 → #dc9f37`, Schrift `#4a2a08` | Hauptknopf | 7,2 : 1 |
| Papierknopf | Verlauf `#fdf8ee → #efe4cd`, Schrift `#5a3a1a` | Nebenknopf im Fenster | 8,1 : 1 |
| Lichtschrift | `#fff4de` | Text auf dunklen Leisten und Holz | ≥ 9 : 1 |
| Gold hell | `#f0cf84` | Überzeilen auf Nacht | 12,4 : 1 |

Jedes Spiel darf eigene Weltfarben für Bild und Holz haben. Text- und Knopffarben kommen aus dieser Tabelle.

## 5. Knöpfe

- **Größe:** mindestens 52 × 52 px Tippfläche (Apple verlangt 44), Hauptknopf 60 px hoch. Zwischen zwei Knöpfen mindestens 8 px Luft.
- **Ein Hauptknopf pro Ansicht**, der größte und kräftigste. Auf der Startseite ist er Gold, in jedem Spiel aus dem Material des Spiels (Abschnitt 5b). Alles andere ist Nebenknopf (Material des Spiels bzw. Papier). Wenn zwei Knöpfe gleich wichtig aussehen, weiß niemand, wohin.
- **Beschriftung mit Wort.** Ein Symbol allein nur bei allgemein bekannten Zeichen (Ton, Pause) und dann mit `aria-label`. Unter Symbolknöpfen in der Fußleiste steht das Wort.
- **Rückmeldung beim Tippen:** Knopf sinkt 2 px ein (`translateY(2px)`) oder schrumpft auf 96 %. Gesperrte Knöpfe: 40 % Deckkraft, nicht unsichtbar.
- **Symbole sind gezeichnet** (CSS/Canvas oder gemalte Bilder im gleichen Stil), **keine Emojis** und keine Schriftzeichen als Symbol (kein „‹“, „★“ als Knopfbild).
- **Zurück-Knopf:** immer oben links (am PC oben in der Seitenleiste), gleicher Aufbau in allen Spielen: `<button class="btn"><i class="ar"></i>Zurück</button>`. Am PC gezeichneter Pfeil (runde Enden, keine Münze) plus Wort, beides mittig im Knopf, **am Handy (unter 700 px) nur der Pfeil** auf einem 52 × 52-Knopf, damit Titel und Spielstand ganz in die Leiste passen. Das regelt `common.css` automatisch.
- **Der Name des Spiels steht nur auf dem Startbildschirm, nie im Level.** Im Kopf stehen Level und darunter Welt oder Motiv, genau in der Mitte.
- **Zurück geht in zwei Schritten:** aus dem Level, von der Levelkarte und aus dem Freien Spiel immer zum Startbildschirm des Spiels, erst von dort zur Spielkiste. „Weiterspielen“ führt genau ins angefangene Level zurück. Deshalb gibt es im Level keinen zusätzlichen Knopf „Menü“; steht rechts kein anderer Knopf, hält `<span class="gegen">` den Titel mittig. Gilt genauso für Wischgeste und Zurück-Taste. Jedes Spiel meldet sich dafür mit `Zurueck.an({tiefe, schritt})` (sound.js) an, `GameStart` macht das von selbst. Kein eigenes `history.pushState` im Spiel.
- **Text bleibt im Feld.** Kein Text darf aus einem Knopf, einer Kachel oder einer Leiste herausragen oder abgeschnitten werden. Wenn der Platz nicht reicht: erst Symbol statt Wort (wie beim Zurück-Knopf), dann sauber umbrechen (Trennstelle), nie mit „…“ kürzen. Ausnahme: frei gewählte Spielernamen dürfen mit „…“ enden.

## 5a. Leichte Menüs: wenig Kästen

- **Das gemalte Bild trägt das Menü.** Dinge (Boote, Häuser, Vorschaubilder) stehen frei, ohne Rahmen und ohne Kartenfläche.
- Eine gefüllte Fläche bekommen nur: der eine Hauptknopf, die gerade gewählte Antwort und ein Preis, der jetzt bezahlt werden kann.
- Trennung durch Abstand oder eine feine Linie, nicht durch Kästen. Reiter: Wort mit kurzem Goldstrich.
- Tippfläche bleibt groß (mindestens 44 px, Knöpfe 52 px), auch wenn keine Fläche zu sehen ist.

## 5b. Jedes Spiel ist für sich stimmig

Zurück, Ton, Menü, Pfeile und Leisten kommen aus der Welt des jeweiligen Spiels: gleiches Material, gleiches Licht, gleiche Form wie Spielbrett und Spielteile. **Überall gleich bleiben nur Platz und Bedeutung.** Ein Knopf, der in jedem Spiel gleich aussieht, wirkt in jedem fremd.

- Vorbild ist immer ein Teil, das im Spiel schon zu sehen ist: Zahlenschatz Steinplatte, Wortschatz Samt mit Goldrand, Origami helles Faserpapier mit umgeknickter Ecke (Hauptknopf rotes Musterpapier), Sudoku Täfelchen im Honigholzrahmen, Farbröhrchen Laborgläser mit Farbe, Steinschlag Ziegel der Mauer in der Farbe der Welt, Bilderpuzzle grünes Tuch mit Holzrand, Malen nach Zahlen Malpapier, Wortgarten Schild mit Blattrand, Kugelwirbel schwarzer Lack ohne Rand (3D-Tische: rote Lackknöpfe im Goldring auf genieteter Lacktafel, aus den Werkstoffen des Tischs gerendert), Pfeilwege Ahornholz, Minigolf gemähter Rasen mit heller Kante (Hauptknopf mit rot-weißer Bande), Golf lackiertes Holz wie der Schlägerkopf, Perlenpfad das Material der Rinne im jeweiligen Gebiet, Laternenfest Papierlaternen, Murmelbahn Ahornscheiben im Messingring, Igelschleuder glatte, ruhige Holzknöpfe mit dicker Unterkante im Braun der Schleuder, Hauptknopf in hellem Honigholz, Blockregen farbige Spielsteine.
- Pfeil, Wort und Ton-Symbol haben dieselbe Tinte. Kontrast wie in Abschnitt 3 (Ziel 7 : 1), gemessen gegen das gemalte Material.
- **Nicht nur die Farbe:** Auch Form, Bewegung und Klang gehören zum Spiel. Form: Puzzleteil mit Nase, Blüte und Blatt, Holzpfeil, loses Malpapier, runder Taster. Beim Drücken klappert Stahl, wiegt sich die Blüte, klickt das Puzzleteil; der Klang passt zum Material. Bewegung höchstens eine halbe Sekunde, bei `prefers-reduced-motion` keine. Beides steht je Spiel in `KNOPF`, `MAT` und `WEG` in `sound.js`. Der allgemeine Tipp-Klang entfällt dann von selbst. Knöpfe klopfen, knacken, rascheln oder ploppen in zwei bis drei wechselnden Arten; kein heller, langer Pling-Ton (nichts über 1500 Hz länger als 30 ms, Papier und Laub ausgenommen).
- Auch der Kopf der Levelkarte trägt die Farbe des Spiels. Fenster bleiben helles Papier, bekommen aber die Kante des Spiels.
- **Weg der Levelkarte:** überall dieselbe Form aus `bahn()` in `levelmap.js`: gleich große, runde Schwünge, gleiche Abstände zwischen den Leveln, gleiche Breite. Am Handy vier, am PC acht Level je Schwung. Nie Punkte von Hand setzen.
- **Auch der große Knopf gehört zum Spiel** (Weiterspielen, Weiter, Los geht's): grüner Pfeil, roter Schläger, Perle in der Rinne, Pinselstrich, Goldbarren, rote Laterne und so weiter. Werte `--p-*`, `--w`, `--t` je `html[data-spiel=SPIEL]` am Ende von `common.css`.
- **Technik:** `sound.js` setzt `html[data-skin=SPIEL]`, die Werte (`--k-face`, `--k-ink`, `--k-border`, `--k-sh`, `--lm-bar`, `--lm-ink` …) stehen gesammelt in `common.css`. Gemalte Flächen liegen als `border-image` über dem Knopf, `--k-grund` darunter. Neues Spiel: Namen in die Liste in `sound.js` eintragen und einen Block in `common.css` anlegen, keine Knopffarben aus einem anderen Spiel kopieren.

### 5c. Aus einem Guss: Bedienung gehört zum Spielfeld

Ein neuer Anstrich reicht nicht. Kopf, Fuß, Knöpfe und Startbild sind **Teile des Spielfelds**, aus denselben Bildern, mit gleichem Licht und gleicher Kante. Probe: Bildschirmfoto ansehen und fragen, ob der Knopf auch als Spielteil durchginge. Liegt er nur über dem Bild, stimmt es noch nicht.

- **Kopf und Fuß** haben eine Aufgabe im Spiel. Steinschlag: Die Kopfleiste ist die oberste Reihe der Mauer, an ihr prallt die Kugel ab. Perlenpfad: Durch Kopf und Fuß läuft dieselbe Rinne wie im Feld, die Knöpfe sind Perlen darin. Seit der 3D-Fassung (`games/perlen-welt.js`) stehen Leisten, Startknopf und Mulden als echte Rinnen in derselben Welt; die Seite legt nur Schrift und Knopfperlen darauf. Hohe Dinge am Rand dürfen nie eine Bahn verdecken (`hoch()`).
- **Knopf oder Anzeige** erkennt man am Relief: Erhaben und hell kann man drücken, eingelassen und dunkel zeigt nur etwas an.
- **Startbild** malt das Spiel selbst (`GameStart.open({szene(canvas, el)})`), mit der Welt des aktuellen Levels als `bg`. Der Name des Spiels steckt in den Spielteilen (Buchstaben auf Steinen, auf Perlen), der Startknopf ist das wichtigste Teil des Spiels. Kein App-Symbol, kein Schriftzug darüber.
- **Startbilder** der Spiele stehen gesammelt in `titel.js` (`szene:Titel.sudoku`): Der Name wird aus den Teilen des Spiels gebaut und kommt so herein, wie sich die Teile im Spiel bewegen. Kein App-Symbol. Neues Spiel: eigene Szene dort ergänzen.
- **Ruhe geht vor:** Der Name muss auf einen Blick lesbar sein: große Buchstaben, eine Farbe, eine ruhige Fläche dahinter, höchstens drei bis vier Spielteile als Beiwerk. Keine Fotos hinter Buchstaben, keine Buchstaben auf gemusterten oder bunt gemischten Teilen.
- **Welten** färben alles mit: Steinschlag über `data-welt`, Perlenpfad über `data-mat`.
- Muster: `games/steine.html`, `games/perlen.html` und der letzte Block in `common.css`.
- Startseiten mit Liste (Bilderpuzzle, Malen nach Zahlen, Blockregen): Name als Streifen aus Spielteilen über `Titel.puzzle/malen/bloecke`, der Grund ist Tisch oder Spielfeld.
- Leisten im laufenden Spiel: Pfeilwege sind Bretter wie das Spielbrett, Blockregen Stücke des Felds in der Farbe der Welt (`--feld`, `--holz`), Wortgarten kleine Blütenkränze, Igelschleuder glatte Holzknöpfe, die Levelnummer steht frei am Himmel. Keine dunklen Streifen über dem Bild.
- Hinweise (`.co-tip`, `#toast`, `#tip`) tragen das Material des Spiels, nicht überall Weiß.

## 5d. Anleitung zum Nachschlagen

- Spiele mit eigenen Regeln oder besonderen Teilen haben auf dem Startbildschirm oben rechts den Knopf **„So geht’s“** (`GameStart.open({hilfe})`, Blatt in `hilfe.js`), im Material des Spiels wie der Zurück-Knopf. Im Level gibt es ihn nicht.
- Dahinter stehen kleine, bewegte Bilder aus den **echten Teilen des Spiels**, darunter je ein kurzer Satz. Was sich im Bild löst, rechnet der Spielkern aus, damit die Anleitung nie etwas anderes zeigt als das Spiel. Zuerst die Regeln, dann die besonderen Teile mit Namen.
- Zurück führt immer zum Startbildschirm. Muster: Zahlenschatz.

## 6. Fenster (Ergebnis, Pause, Bestenliste, Anleitung)

- Helles Papier, Ecken 26 px, Innenabstand 22–28 px, Breite höchstens 460 px, mittig. Hintergrund dahinter abgedunkelt.
- Aufbau von oben nach unten: **Überschrift → kurzer Satz → Inhalt → Knöpfe**. Höchstens zwei Knöpfe nebeneinander; der Hauptknopf steht oben und ist aus dem Material des Spiels.
- Jedes Fenster hat einen klaren Ausgang („Schließen“, „Weiter“), unten, gut erreichbar mit dem Daumen.
- Nach einem Sieg geht es direkt weiter: „Weiter“ ist der Hauptknopf, „Nochmal“ steht darunter. Kein Knopf zur Bestenliste im Ergebnisfenster, sie liegt auf der Startseite.
- Fenster blenden sanft ein (≈ 0,3 s), springen nicht.

## 7. Abstände und Raster

- Raster aus 4er-Schritten: **4, 8, 12, 16, 24, 32 px.** Keine krummen Werte wie 13 px Abstand.
- Gleiches bekommt gleiche Abstände (alle Listenzeilen gleich, alle Kacheln gleich).
- Unten mindestens 16 px plus `env(safe-area-inset-bottom)` Abstand, damit nichts mit der Wischleiste von iPhone und Android kollidiert.
- Spielfelder starten ganz sichtbar, nichts liegt unter Leisten verborgen.
- Am PC wird die Breite genutzt (Spielfläche größer, Leisten breiter), aber Text bleibt in lesbaren Spalten und Fenster bleiben schmal.

## 8. Bewegung und Ton

- Bewegungen ruhig: 150–350 ms, weiche Kurven. Nichts blinkt dauernd außer „Tippe zum Starten“.
- `prefers-reduced-motion` abschalten respektieren.
- Oft wiederholte Geräusche variieren leicht und sind angenehm leise.

### Zeigen, wo man tippen soll

- **Kein weißer Punkt, kein Ring, kein Kreis über dem Spiel oder am Boden**, auch nicht für Auswahl, Ziel, Fortschritt oder Treffer. Das gemeinte Element macht sich selbst bemerkbar: Es hüpft, schwillt an oder wechselt kurz die Farbe.
- Ziehen und Wischen macht das Spiel selbst vor: Der Igel spannt die Schleuder, der Werfer zielt, der Schläger fährt hin und her (`Coach.zeigt(id)`).
- Das Element bleibt an seinem Platz, wächst höchstens um 7 %, überdeckt keine Nachbarn und gibt nach drei kurzen Runden Ruhe. Bewegung immer an das vorhandene `transform` anhängen (`composite:'add'`), nie `scale` oder `translate` als eigene Eigenschaft.
- `Coach.run` erledigt das mit `Wink` (sound.js) von allein. Mit `el` nennt man das Element, bei einer Liste hüpfen sie nacheinander. Wer eigene Bewegungen zeichnet, setzt `data-eigenwink` am html-Element.
- Treffer und Einsammeln leuchten weich auf (`Schein` in sound.js), ohne gezeichnete Linie.
- Solange ein Fenster, die Karte oder das Startbild offen ist, ist kein Hinweis zu sehen.

## 8a. Wischen: nichts Ungewolltes, nichts verschwindet

Am iPhone führt ein Wisch vom unteren Rand nach oben immer aus der App. Das kann eine Webseite **nicht** abschalten. Sie kann aber dafür sorgen, dass es selten passiert und nichts kostet:

1. **`lib/wischschutz.js` einbinden.** Er hält die Seite fest (kein Mitziehen, kein Neuladen durch Ziehen). Listen mit `overflow-y:auto` rollen weiter.
2. **Unten ein ruhiger Streifen.** Fußleisten und Blätter bekommen `padding-bottom:var(--wischrand)`. Wischflächen beim `pointerdown` mit `Wischschutz.amRand(e.clientY)` prüfen und dort nichts tun.
3. **Nie weit wischen müssen.** Ein Wisch schwingt nach, und jedes Ziel ist auch durch Antippen erreichbar.
4. **Wischen schiebt, Tippen handelt.** Dieselbe Bewegung darf nie einmal schieben und einmal etwas auslösen. Was Gold kostet, braucht einen eigenen Knopf mit Preis.
5. **Weiter, wo man war.** Spielstand beim Verlassen sichern (`visibilitychange`, `pagehide`), dazu Bildstelle und offenes Blatt. Wer innerhalb einer Viertelstunde zurückkommt, landet ohne Startbild an derselben Stelle. Vorlage: `hier` in `games/bergwerk.js`.

## 9. Wann ist Design gut? (Prüfliste vor jedem Live-Stellen)

Eine Ansicht ist gut, wenn alle Punkte mit Ja beantwortet sind:

1. **Fünf-Sekunden-Probe:** Weiß man nach fünf Sekunden, was das ist und wohin man tippen soll?
2. **Lesen ohne Brille:** Ist jeder Text ≥ Mindestgröße und ≥ Zielkontrast (Abschnitt 2 und 3)? Auch im Dunkelmodus?
3. **Eine Schrift:** Kommt nur die eine Familie vor, in höchstens zwei Gewichten pro Ansicht plus Überschrift?
4. **Ein Hauptknopf:** Gibt es genau einen großen Knopf (oder keinen), und ist er aus der Welt des Spiels?
5. **Ruhe:** Höchstens drei Farben für Text pro Ansicht, Abstände aus dem Raster, nichts klebt am Rand.
6. **Stimmig:** Zurück oben links mit gezeichnetem Pfeil, Fenster als Papier. Sehen Knöpfe, Pfeile, Ton-Symbol und Leisten aus, als gehörten sie zu genau diesem Spiel (Abschnitt 5b)?
7. **Alle Geräte:** angeschaut auf kleinem iPhone (320 × 568), großem iPhone (430 × 932) und PC (1366 × 820), dazu Windows-Dunkelmodus.
8. **Überlauf-Prüfung:** automatischer Test, der jeden sichtbaren Text gegen seinen Knopf/Kasten und den Bildschirmrand misst (Skript in den Projektdateien `spielkiste/plan/design-tests/ovf.js`), auf allen vier Größen ohne Befund.
9. **Nahaufnahme:** Screenshot in doppelter Auflösung angeschaut, keine abgeschnittenen Buchstaben, keine Überlappungen.
10. **Saubere Bahnen und Bauteile:** Jede Bahn, Rinne, Schiene und jedes Bauteil ist überall sauber: keine ausgefransten oder abstehenden Bildstücke, keine harten Schnittkanten, keine Lücken. Ecken und Spitzen sind ordentlich verbunden (Perlenpfad: gemaltes rundes Verbindungsstück), Enden laufen sauber in Loch, Höhle oder Tunnel aus. Vor dem Live-Stellen werden alle Karten/Pfade eines Spiels gesichtet, dazu Nahaufnahmen aller Ecken, Spitzen, Enden und Übergänge in doppelter Auflösung.

## 10. Kontrast schnell prüfen

```
python3 - <<'PY'
def L(h):
  r,g,b=[int(h.lstrip('#')[i:i+2],16)/255 for i in (0,2,4)]
  f=lambda c:c/12.92 if c<=.03928 else ((c+.055)/1.055)**2.4
  return .2126*f(r)+.7152*f(g)+.0722*f(b)
a,b='3e2a16','fffaf0'; x,y=sorted([L(a),L(b)]); print(round((y+.05)/(x+.05),1))
PY
```
