# Konten mit Supabase einrichten

mori kann Konten anbieten. Wer sich anmeldet, hat seinen Fortschritt auf allen Geräten. Solange in `scripts/account-config.js` nichts eingetragen ist, gibt es keine Konten. Die Seite funktioniert dann wie bisher nur im Browser.

## So funktioniert es

- **Anmeldung:** Man gibt die E-Mail-Adresse ein und bekommt einen Login-Link. Ein Passwort gibt es nicht.
- **Rückkehr:** Der Link führt auf die Seite zurück, von der aus man sich angemeldet hat. Die Schlüssel stehen dann in der Adresse hinter `#`. `scripts/account.js` liest sie aus und entfernt sie sofort wieder aus der Adresse.
- **Speichern:** Die Spielstände liegen in der Tabelle `saves`. Eine Zeile entspricht einem Eintrag aus dem localStorage.
- **Abgleich:** Nach dem Laden einer Seite gleicht mori Browser und Datenbank ab. Danach lädt es alle 30 Sekunden und beim Verlassen der Seite hoch, was sich geändert hat.
- **Zugriff:** Jede Person sieht nur ihre eigenen Zeilen. Dafür sorgen die Zugriffsregeln (Row Level Security) in `docs/supabase.sql`.

## Einrichten (einmalig)

1. **Projekt anlegen:** Auf https://supabase.com ein Konto anlegen und ein Projekt erstellen. Als Region **Frankfurt (eu-central-1)** wählen, damit die Daten in der EU liegen.
2. **Tabelle anlegen:** Im Projekt unter **SQL Editor → New query** den Inhalt von `docs/supabase.sql` einfügen und **Run** drücken.
3. **Erlaubte Adressen eintragen:** Unter **Authentication → URL Configuration**:
   - **Site URL:** `https://ashwite.github.io/brainly/pages/sudoku.html`
   - **Redirect URLs:** `https://ashwite.github.io/brainly/**` und zum Testen `http://127.0.0.1:4173/**`
4. **Zugangsdaten eintragen:** Unter **Project Settings → API** die **Project URL** und den **anon/publishable key** in `scripts/account-config.js` eintragen. Den **service_role/secret key** niemals eintragen. Er umgeht alle Zugriffsregeln.
5. **Vertrag prüfen:** Der Auftragsverarbeitungsvertrag (Data Processing Addendum, DPA) unter https://supabase.com/legal/dpa ist laut seinem ersten Absatz Teil der Nutzungsbedingungen (https://supabase.com/terms). Er gilt also automatisch, sobald man den Bedingungen beim Anlegen des Kontos zustimmt. Eine eigene Unterschrift braucht es nicht. Ich lese ihn trotzdem einmal und lege mir eine PDF-Kopie mit Datum ab, als Nachweis.
6. **Datenschutzerklärung ergänzen:** Den Entwurf unten in `pages/datenschutz.html` übernehmen und die alten Sätze anpassen, nach denen keine Daten das Gerät verlassen.

## Entwurf für die Datenschutzerklärung

Der Entwurf ersetzt keine Rechtsberatung. Bitte vor dem Einschalten prüfen.

> **Konto (freiwillig)**
> Du kannst mori ohne Konto nutzen. Wenn du ein Konto anlegst, verarbeite ich deine E-Mail-Adresse, um dir Login-Links zu schicken, und speichere deinen Fortschritt (Spielstände, XP und Spracheinstellung), damit er auf allen deinen Geräten gleich ist. Rechtsgrundlage ist die Erfüllung des Nutzungsverhältnisses, das du mit dem Anlegen des Kontos eingehst (Art. 6 Abs. 1 lit. b DSGVO). Für die Datenbank und den Versand der Login-Links nutze ich Supabase (Supabase Pte. Ltd., 65 Chulia Street #38-02/03, OCBC Centre, Singapur 049513), mit Servern in Frankfurt am Main. Für Übermittlungen außerhalb der EU gelten die Standardvertragsklauseln der EU-Kommission, die Teil des Vertrags sind. Mit Supabase habe ich einen Vertrag zur Auftragsverarbeitung geschlossen (Art. 28 DSGVO). Damit du angemeldet bleibst, speichert mori einen Anmeldeschlüssel in deinem Browser (localStorage). Du kannst dein Konto jederzeit unter „Konto“ löschen. Dabei werden deine E-Mail-Adresse und alle gespeicherten Spielstände entfernt.
