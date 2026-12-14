# mori

Drei Minispiele für zwischendurch. Löse ein Sudoku, kläre einen Kriminalfall oder finde einen Weg von einem Wort zum nächsten. In allen drei Spielen sammelst du XP für dasselbe Level.

## So geht’s los

Öffne die Seite im Browser. Du landest zuerst bei [Sudoku](pages/sudoku.html), der Startseite. Mit **<** und **>** oben in der Kopfzeile blätterst du durch die Spiele: Sudoku, [Mudoku](pages/mudoku.html) und [Wodoku](pages/wodoku.html). Die Schwierigkeit steigt in jedem Spiel separat. Nach fünf verschiedenen gelösten Rätseln startet die mittlere Stufe, nach zehn die höchste. Bereits begonnene Rätsel kannst du zu Ende spielen.

Zum lokalen Start brauchst du Node.js mit npm und Python 3. Führe im Projektordner diesen Befehl aus.

```sh
npm run dev
```

Lass das Terminal geöffnet und ruf [mori im Browser](http://localhost:4173/) auf.

## Sudoku

Fülle die freien Felder mit den Zahlen 1 bis 9. Jede Zahl darf in jeder Zeile, jeder Spalte und jedem 3×3-Block nur einmal vorkommen.

Wähle ein freies Feld und tippe auf eine Zahl unter dem Raster oder drücke sie auf der Tastatur. Mit der Rücktaste, der Entf-Taste oder einem zweiten Tipp auf das Feld löschst du deine Eingabe. Die Glühbirne zeigt dir eine falsche Eingabe oder mögliche Zahlen für ein freies Feld. Nach einem gelösten Sudoku beginnt ein neues Rätsel auf deiner aktuellen Stufe.

## Mudoku

Lies die Fallakte und klicke auf die Raumquadrate **A**, **B**, **C** und **D**, um jeweils eine Person auszuwählen. Der gewählte Name erscheint im Quadrat. Die Hinweise beziehen sich auf die Reihenfolge **A → B → C → D**. „Direkt links“ bedeutet direkt davor. Wähle dann die Person aus, die am Tatort war. Bei manchen Fällen musst du zusätzlich die falsche Aussage angeben.

Falsche Zuordnungen werden wellig unterstrichen. Mit dem Haken **✓** prüfst du deine Eingaben. Der Reset-Pfeil **↺** leert die Auswahl. Sobald alle Antworten stimmen, erscheint die Auflösung. Nach fünf Sekunden öffnet sich der nächste ungelöste Fall deiner aktuellen Stufe, sofern einer verfügbar ist.

## Wodoku

Erreiche das Zielwort, indem du pro Zug genau einen Buchstaben austauschst. Jeder Zug muss ein gültiges Wort aus der Wortliste ergeben. Du kannst keine Buchstaben hinzufügen, entfernen oder umstellen und darfst ein Wort nur einmal pro Runde verwenden.

Mit **✓** oder Enter prüfst du das eingegebene Wort. Mit **↺** daneben startest du das aktuelle Rätsel neu. Drei Sekunden nach der Lösung öffnet sich das nächste ungelöste Rätsel deiner aktuellen Stufe, sofern eines verfügbar ist.

## Level

Auf jeder Seite steht unter der Kopfzeile eine kleine Zeile mit deinem Level, deinen Gesamt-XP und deinem Rang, zum Beispiel **LEVEL 7 · 6.400 XP · GOLD**. Eine feine Linie ganz oben am Bildschirmrand zeigt, wie weit du bis zum nächsten Level bist.

| Abschluss | Belohnung |
| --- | --- |
| Richtig gelöst mit Hilfestellung, etwa mit der Glühbirne in Sudoku | 50 XP |
| Richtig gelöst ohne Hilfestellung | 100 XP |

Jedes Rätsel bringt einmal XP. Du startest auf Level 1 und steigst alle **1.000 XP** ein Level auf.

Nach einem gelösten Rätsel erscheint kurz in der Bildschirmmitte **„Super!“**. Wenn du angemeldet bist, steht dort dein Benutzername, zum Beispiel **„Super Anni!“**.

## Automatische Spielstände

Dein Level-Fortschritt bleibt direkt im Browser gespeichert. Sudoku speichert Eingaben sofort. Mudoku und Wodoku sichern ihren Rätselstand alle 15 Sekunden und beim Verlassen der Seite.

## Konten

Im Startbereich der Spielseiten steht der Knopf **Anmelden**. Ein Konto ist freiwillig. Dort meldest du dich mit einem Login-Link per E-Mail an, ein Passwort gibt es nicht. Danach ist dein Fortschritt auf allen Geräten gleich: mori gleicht ihn beim Öffnen einer Seite, alle 30 Sekunden und beim Verlassen der Seite mit der Datenbank ab. Unter **Mein Konto** kannst du dich auch abmelden oder dein Konto mit allen gespeicherten Spielständen löschen.

Ohne Konto bleibt alles nur in deinem Browser. Die Datenbank läuft bei Supabase mit Servern in Frankfurt. Wie ich sie eingerichtet habe, steht in [docs/konten.md](docs/konten.md), die Tabelle und ihre Zugriffsregeln in [docs/supabase.sql](docs/supabase.sql).

## Sprache und Hilfe

Zwischen Deutsch und Englisch wechselst du im Fenster, das sich über **Anmelden** im Startbereich öffnet. Dafür musst du nicht angemeldet sein. Die Sprache gilt für alle Seiten.

Die Anleitungen zu allen Spielen findest du über **Anleitung** im Startbereich auf der Seite [Hilfe](pages/hilfe.html). [Impressum](pages/impressum.html) und [Datenschutz](pages/datenschutz.html) stehen klein ganz oben rechts auf der Seite.

## Ansicht

Ganz oben rechts, neben Impressum und Datenschutz, stehen drei Knöpfe. **+** und **−** machen die Schrift größer oder kleiner, der **Punkt** wechselt reihum zwischen drei Designs. Seine Farbe zeigt, welches an ist: bunt ist Ghibli (Standard, mit Bildern), weiß ist hell (schwarz auf weiß) und schwarz ist dunkel (weiß auf schwarz). Hell und dunkel zeigen außer im Startbereich kein Hintergrundbild, keine Kartenbilder und kein Glas. Die Wahl merkt sich der Browser. Das macht `scripts/view-settings.js`. Es läuft schon im `<head>`, damit beim Laden nicht kurz das falsche Design aufblitzt.

## Hintergrund des Tages

Hinter den Rätseln liegt jeden Tag ein anderes Bild aus einem Studio-Ghibli-Film. Die 47 Bilder in `assets/hintergruende/` laufen in einer gemischten Reihenfolge durch: Erst wenn jedes einmal dran war, beginnt eine neue, anders gemischte Runde. Um Mitternacht wechselt das Bild. Das macht `scripts/wallpaper.js`, die Quellen stehen in [docs/quellen.md](docs/quellen.md).

## Quellcode lesen

Ich beginne in `scripts/site-shell.js`, dort entstehen Kopfzeile, Level-Zeile und die Links zu Impressum und Datenschutz für alle Seiten. Die einzelnen Seiten liegen in `pages/`. HTML legt fest, welche Überschriften, Bilder und Felder auf der Seite vorkommen. Ein Element mit einer `id` hat eine eindeutige Kennung. Darüber können CSS und JavaScript es wiederfinden.

- In `styles/style.css` ändere ich Farben, Schriftgrößen und Abstände. Ein Abschnitt mit `@media` enthält Regeln für bestimmte Bildschirmbreiten oder Browsereinstellungen.
- In `scripts/site-shell.js` finde ich die gemeinsame Kopfzeile. `navigation.js` wechselt die Sprache. `text.js` enthält die Texte in beiden Sprachen.
- In `scripts/app.js` finde ich die Regeln für Sudoku und Mudoku. Die Falltexte stehen in `cases.js`. Die Wortpaare und Spielregeln für Wodoku stehen in `wodoku.js`.
- In `scripts/levels.js` zähle ich gelöste Rätsel und XP. `save.js` speichert Mudoku und Wodoku im Browser. `account.js` kümmert sich um Anmeldung und Abgleich mit der Datenbank. `characters.js` zeigt den kurzen Glückwunsch. Die Anleitungen stehen in `pages/hilfe.html`.
- In `package.json` lege ich fest, welcher Befehl hinter `npm run dev` steckt. Die Datei nutzt JSON, ein Textformat für Daten, das keine Kommentare erlaubt.

JavaScript reagiert auf Ereignisse wie einen Klick. `localStorage` ist der Speicher des Browsers für Daten, die beim nächsten Öffnen wieder verfügbar sein sollen.
