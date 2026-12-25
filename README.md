# Sudokublick

**[sudokublick.ch](https://sudokublick.ch)** · [Direkt spielen](https://sudokublick.ch/app/)

Schlichtes Sudoku fürs iPhone. Ohne Werbung, ohne Konto, ohne Tracking.

Sudokublick ist eine Web-App: in Safari öffnen, auf den Home-Bildschirm legen, fertig. Nach dem ersten Start läuft sie auch ohne Internet.

## Funktionen

- 2000 Sudokus in vier Stufen: Leicht, Mittel, Schwer, Experte
- Jedes Sudoku hat genau eine Lösung und ist ohne Raten lösbar
- Falsche Zahlen werden sofort rot, ohne Fehlerlimit
- Notizen von Hand oder alle auf einmal, sie räumen sich beim Setzen selbst auf und lassen sich ausblenden
- Gleiche Zahlen sowie Zeile, Spalte und Block werden hervorgehoben
- Ein angefangenes Sudoku pro Stufe, automatisch gespeichert
- Zeit (ausblendbar) und schlichte Statistik
- Heller und dunkler Modus (automatisch oder fest gewählt), Hoch- und Querformat

## Auf dem iPhone installieren

1. Die App in Safari öffnen (iOS 16.4 oder neuer).
2. Auf «Teilen» tippen.
3. «Zum Home-Bildschirm» wählen.

## So sind die Stufen eingeteilt

Entscheidend ist die schwierigste Technik, die ein Sudoku verlangt, nicht die Anzahl der Vorgaben.

| Stufe | Nötige Techniken | Vorgaben |
|---|---|---|
| Leicht | Einzige mögliche Position im Block | 36–40 |
| Mittel | zusätzlich einzige Position in Zeile/Spalte oder einzige mögliche Zahl im Feld | 29–33 |
| Schwer | zusätzlich Block-Reihen-Verweise, Paare, Dreiergruppen | 24–29 |
| Experte | zusätzlich X-Wing, Swordfish, XY-Wing, XYZ-Wing, Vierergruppen | 22–29 |

## Datenschutz

Spielstände, Einstellungen und Statistik liegen nur auf dem eigenen Gerät. Die App lädt nichts von fremden Servern.

## Technik

HTML, CSS und JavaScript ohne Bibliotheken und ohne Build-Schritt. Die Rätsel erzeugt `werkzeuge/raetsel-erzeugen.mjs` (Node.js).

## Lizenz

© 2026 Pascal Baumgartner. Lizenz: [AGPL-3.0](https://www.gnu.org/licenses/agpl-3.0.html).
