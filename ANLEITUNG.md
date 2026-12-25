# Anleitung für den Betrieb

Für mich selbst. Besucher lesen README.md.

## 1. Zuerst die Domain

Spielstände und Statistik hängen an der Webadresse. Wechselt die App später von `…github.io` auf `sudokublick.ch`, beginnt die Statistik bei null. Darum die Domain einrichten, bevor du richtig losspielst.

`sudokublick.ch` bei Infomaniak suchen und, falls frei, registrieren.

## 2. Repository auf GitHub

1. Neues öffentliches Repository **sudokublick** anlegen. Die App verlinkt unter «Quellcode» auf `github.com/pascal-baumgartner-ch/sudokublick`.
2. ZIP entpacken und den **Inhalt** des Ordners `sudokublick` hochladen. `index.html`, `website.css` und die Ordner `app` und `bilder` müssen zuoberst liegen.
3. Lizenz: Die Datei `LICENSE` aus dem Scanblick-Repository kopieren (gleiche Lizenz, AGPL-3.0).
4. **Settings → Pages**: «Deploy from a branch», Branch `main`, Ordner `/ (root)`, speichern.

Zum Testen ohne Domain: `https://pascal-baumgartner-ch.github.io/sudokublick/`

## 3. Domain verbinden

DNS bei Infomaniak, wie bei scanblick.ch:

| Typ | Name | Ziel |
|---|---|---|
| A | (leer) | 185.199.108.153 |
| A | (leer) | 185.199.109.153 |
| A | (leer) | 185.199.110.153 |
| A | (leer) | 185.199.111.153 |
| CNAME | www | pascal-baumgartner-ch.github.io |

Vorhandene A- und AAAA-Einträge ohne Namen vorher löschen. Danach in **Settings → Pages** unter «Custom domain» `sudokublick.ch` eintragen und, sobald möglich, «Enforce HTTPS» einschalten.

Danach liegt die Website unter `sudokublick.ch` und das Spiel unter `sudokublick.ch/app/`.

GitHub legt dabei eine Datei `CNAME` im Repository an. Diese nicht löschen.

## 4. Auf dem iPhone

`sudokublick.ch/app/` in Safari öffnen → Teilen → «Zum Home-Bildschirm». Einmal mit Internet starten, danach geht es offline.

Wird das Symbol vom Home-Bildschirm gelöscht, sind auch Spielstände und Statistik weg.

## 5. Etwas ändern

1. Dateien ändern und hochladen.
2. Die Versionsnummer an **zwei** Stellen erhöhen: `VERSION` in `app/app.js` und `CACHE` in `app/sw.js`. Ohne neue Nummer in `sw.js` bleibt die alte Version auf dem iPhone.
3. App auf dem iPhone ganz schliessen und zweimal öffnen: Beim ersten Mal lädt sie die neue Version, beim zweiten zeigt sie sie.

**Nur die Website geändert** (`index.html`, `website.css`, `bilder`)? Dann braucht es keine neue Versionsnummer.

Die Bilder auf der Website sind Screenshots der App. Sieht die App nach einer Änderung anders aus, die Bilder im Ordner `bilder` unter gleichem Namen ersetzen.

## Aufbau

| Datei | Inhalt |
|---|---|
| `index.html` | Website, alle Texte |
| `website.css` | Aussehen der Website, Farben zuoberst |
| `bilder/` | Screenshots hell und dunkel, `vorschau.png` erscheint beim Teilen des Links |
| `app/index.html` | Aufbau der App, Texte der Anleitung |
| `app/style.css` | Farben (zuoberst), Grössen, Hell/Dunkel |
| `app/app.js` | Spiel, Zeit, Statistik, Speicher |
| `app/raetsel.js` | Die 2000 Rätsel |
| `app/sw.js` | Offline-Betrieb |
| `werkzeuge/` | Rätsel-Generator und Icon-Vorlage, für den Betrieb nicht nötig |
