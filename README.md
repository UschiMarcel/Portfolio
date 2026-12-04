# Portfolio Marcel Rittau

Statische Seite ohne Build-Schritt, ohne externe Schriften und ohne Tracking. Läuft auf jedem Hosting, z. B. GitHub Pages.

## Dateien

| Datei / Ordner | Zweck |
|---|---|
| `index.html` | Die Seite: Arbeiten, Agentur Kunden, Vibe Coded Tools, Über mich, Kontakt |
| `arbeiten.js` | Texte, Bilder und Videos der 9 Arbeiten (aus dem Adobe-Portfolio übernommen) |
| `bilder/` | Logo und Bilder der Arbeiten (max. 1.800 px breit) |
| `kunden.enc.js` | Verschlüsselte Kundenprojekte (Texte + Schlüssel für die Bilder), Passwort `rittau` |
| `kunden/*.bin` | Die Kundenbilder, jedes einzeln verschlüsselt |
| `kunden-verschluesseln.html` | Werkzeug zum Bearbeiten, Bilder hinzufügen, Passwort ändern. **Nicht hochladen.** |
| `downloads.enc.js` | Verschlüsselte Liste der Downloads (Loop Lab, Skripte), eigenes Passwort, getrennt vom Kundenbereich |
| `downloads/*.bin` | Die Download-Dateien, jede verschlüsselt |
| `downloads-verschluesseln.html` | Werkzeug zum Hinzufügen von Downloads und zum Passwortwechsel. **Nicht hochladen.** |
| `impressum.html`, `datenschutz.html` | Rechtliches. Im Datenschutz noch den Hosting-Anbieter eintragen |
| `tools/loop-lab.html` | Loop Lab, eingebettet unter „Hier ausprobieren“ und als Download |
| `tools/demos/` | Klickbare Demos der vier Photoshop-Skripte und des After-Effects-Skripts, mit Platzhaltern statt Kundenbildern. `demo.css` und `demo.js` gelten für alle Demos |

## Lokal ansehen

Die Kundenbilder laden nur über einen Webserver, nicht per Doppelklick. Im Ordner im Terminal:

    python3 -m http.server 8000

Dann http://localhost:8000 öffnen.

## Arbeiten ändern

- Kachel (Titel, Untertitel, Bereiche, Kontext): oben in `index.html` im Block `ARBEITEN`
- Detailseite (Texte, Bilder, Videos): `arbeiten.js`. Blöcke: `{"t":"text","p":["Absatz"]}`, `{"t":"img","src":"bilder/…"}`, `{"t":"embed","src":"https://…"}`
- Bildmodule wie im alten Portfolio: `{"t":"grid","rows":[[{"src":"bilder/…","w":49.7},{"src":"…","w":49.7}]]}`. `w` ist die Breite in Prozent, jede Zeile wird mittig gesetzt.
- Kunden-Kacheln zeigen ein Standbild mit 40 % Deckkraft und den Firmennamen. Beim Hovern läuft die Animation. Ein Logo kann pro Projekt im Feld `logo` hinterlegt werden.

## Kundenbereich

1. `kunden-verschluesseln.html` über den lokalen Webserver öffnen.
2. Bisheriges Passwort, „Entschlüsseln und laden“.
3. JSON bearbeiten. Neue Bilder über „Bilder wählen“ verschlüsseln, die ZIP in `kunden/` entpacken und die kopierten Einträge ins JSON setzen.
4. Passwort wählen, neue `kunden.enc.js` herunterladen und die alte ersetzen.

Beim Passwortwechsel bleiben die Bilder gültig. Ein kurzes Passwort wie `rittau` lässt sich durch Ausprobieren knacken, für heikle Arbeiten lieber ein längeres nehmen.

## Downloads für Tools

Herunterladen geht nur mit dem Download-Passwort. Ausprobieren und Demos sind frei.

1. `downloads-verschluesseln.html` über den lokalen Webserver öffnen.
2. Bisheriges Passwort, „Entschlüsseln und laden“. Die vorhandenen Downloads werden gelistet.
3. Bei einem Tool (z. B. `layer-name-editor`) die Datei wählen, z. B. die `.jsx`.
4. Passwort eintragen, ZIP herunterladen, `downloads.enc.js` ersetzen und die `.bin`-Dateien in `downloads/` legen.

Der Button heißt in `index.html` z. B. `{typ:"download",label:"Skript laden",key:"layer-name-editor"}`. Ist zum `key` noch keine Datei hinterlegt, steht dort „Download folgt“.

Loop Lab ist unter „Hier ausprobieren“ und „In neuem Tab öffnen“ frei erreichbar.

## Skript-Demos

Jedes Skript hat im Feld `demo` den Pfad zu seiner Demo, z. B. `demo:"tools/demos/layer-name-editor.html"`. Ein Klick auf den Namen oder „Demo ansehen“ öffnet sie. Sie läuft von selbst Schritt für Schritt durch (5 s pro Schritt, dann von vorn). Wer klickt, Pfeiltasten drückt oder einen Schritt wählt, übernimmt; ▶ startet die Automatik wieder. Es läuft immer nur eine Demo.

Die Photoshop-Oberfläche liegt in `demo.css` unter `.psx`, die After-Effects-Oberfläche (Demo Zeitversatz) unter `.aex`. Bei einem Skript für ein anderes Programm steht im Tool-Eintrag `programm`, z. B. `programm:"After Effects"`. Der Titel der Demo heißt dann „klickbare Simulation in After Effects“.
