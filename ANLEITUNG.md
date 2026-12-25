# Anleitung für den Betrieb

Für mich selbst. Besucher lesen README.md.

## 1. Zuerst die Domain

Spielstände und Statistik hängen an der Webadresse. Wechselt die App später von `…github.io` auf `sudokublick.ch`, beginnt die Statistik bei null. Darum die Domain einrichten, bevor du richtig losspielst.

`sudokublick.ch` bei Infomaniak suchen und, falls frei, registrieren.

## 2. Repository auf GitHub

1. Neues öffentliches Repository **sudokublick** anlegen. Die App verlinkt unter «Quellcode» auf `github.com/pascal-baumgartner-ch/sudokublick`.
2. ZIP entpacken und den **Inhalt** des Ordners `sudokublick` hochladen. `index.html` und der Ordner `app` müssen zuoberst liegen.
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

GitHub legt dabei eine Datei `CNAME` im Repository an. Diese nicht löschen.

## 4. Auf dem iPhone

`sudokublick.ch/app/` in Safari öffnen → Teilen → «Zum Home-Bildschirm». Einmal mit Internet starten, danach geht es offline.

Wird das Symbol vom Home-Bildschirm gelöscht, sind auch Spielstände und Statistik weg.

## 5. Etwas ändern

1. Dateien ändern und hochladen.
2. Die Versionsnummer an **zwei** Stellen erhöhen: `VERSION` in `app/app.js` und `CACHE` in `app/sw.js`. Ohne neue Nummer in `sw.js` bleibt die alte Version auf dem iPhone.
3. App auf dem iPhone ganz schliessen und zweimal öffnen: Beim ersten Mal lädt sie die neue Version, beim zweiten zeigt sie sie.

## Aufbau

| Datei | Inhalt |
|---|---|
| `index.html` | Leitet zur App weiter. Hier kommt später die Website hin |
| `app/index.html` | Aufbau der App, Texte der Anleitung |
| `app/style.css` | Farben (zuoberst), Grössen, Hell/Dunkel |
| `app/app.js` | Spiel, Zeit, Statistik, Speicher |
| `app/raetsel.js` | Die 2000 Rätsel |
| `app/sw.js` | Offline-Betrieb |
| `werkzeuge/` | Rätsel-Generator und Icon-Vorlage, für den Betrieb nicht nötig |
