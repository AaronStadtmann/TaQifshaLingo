# TaqifshaLingo

Mit dieser App lernst du Albanisch so, wie man es in Gjakova spricht. Jedes Wort gibt es in drei Formen:
Gjakova (Gegisch, blau), Standard und Tosk (beide rot). Du bekommst einen Lernpfad mit 29 Themen,
Lektionen, Karteikarten, Spiele, eine Wörtertabelle (Vocis) und den Coach Foffelli.
Die App funktioniert ohne Internet und läuft auf iPhone, Mac und Windows.

## Sofort ausprobieren

Öffne den Ordner `dist-offline` und doppelklicke auf `index.html`. Die App startet im Browser,
ganz ohne Installation. Dein Lernfortschritt wird im Browser auf diesem Gerät gespeichert.

## Auf dem Windows-Laptop einrichten

Das brauchst du einmalig:

1. Node.js 22 LTS von nodejs.org installieren.
2. Ein Terminal öffnen und eingeben: `npm i -g pnpm`
3. Git für Windows installieren (git-scm.com).
4. VS Code installieren und die Erweiterung „Claude Code“ hinzufügen.

Dann im Projektordner im Terminal:

```
pnpm install     (einmal, lädt alle Bausteine)
pnpm dev         (startet die App zum Ausprobieren, Adresse steht im Terminal)
pnpm build       (baut die fertige App in den Ordner dist)
```

## Aufs iPhone bringen

Die fertige App wird bei GitHub abgelegt und von Cloudflare Pages ins Internet gestellt. Danach öffnest du
die Adresse in Safari, tippst auf „Teilen“ und wählst „Zum Home-Bildschirm“. Ab dann ist sie wie eine
normale App da und läuft auch offline. Die Einrichtung machen wir zusammen Schritt für Schritt, wenn es so weit ist.

## Inhalte erweitern

- Neue Wörter und Themen: Anleitung in `docs/INHALTE.md`.
- Viele Wörter auf einmal aus einer Tabelle: `docs/WOERTER-IMPORT.md`.
- Einzelne Wörter direkt in der App: Vocis, dann „Wort hinzufügen“.

## Versionen und Sicherungskopien

- `pnpm version:snapshot` sichert den aktuellen Stand: ein Git-Tag und eine ZIP-Datei im Ordner `versionen/`.
- Mach das vor jeder größeren Änderung. So kommst du immer zu einem früheren Stand zurück.
- In der App findest du die Liste unter Profil, dann Versionen. Dort gibt es auch die Sicherung deines Lernfortschritts.
- Was sich in jeder Version geändert hat, steht in `CHANGELOG.md`.

## Befehlsübersicht

| Befehl | Was er macht |
| --- | --- |
| `pnpm install` | Bausteine laden (einmalig) |
| `pnpm dev` | App zum Ausprobieren starten |
| `pnpm build` | Fertige App bauen (Ordner `dist`) |
| `pnpm build:offline` | Einzelne Datei bauen (`dist-offline/index.html`) |
| `pnpm validate` | Inhalte auf Fehler prüfen |
| `pnpm csv:import` | Wörter aus einer Tabelle einlesen |
| `pnpm version:snapshot` | Sicherungskopie des Projekts anlegen |
| `pnpm test` | Automatische Tests |
| `pnpm typecheck` | Code auf Fehler prüfen |
| `pnpm lint` | Code-Stil prüfen |

## Ordnerübersicht

| Ordner | Inhalt |
| --- | --- |
| `src/` | Der Programmcode der App |
| `inhalte/` | Alle Wörter, Sätze und Texte (je Thema eine Datei) |
| `docs/` | Anleitungen und Hintergrund |
| `public/` | Bilder und App-Symbole |
| `scripts/` | Kleine Hilfsprogramme (Import, Sicherung, Prüfung) |
| `versionen/` | Sicherungskopien als ZIP |
| `dist/`, `dist-offline/` | Fertig gebaute App |
| `tests/`, `e2e/` | Automatische Tests |

## Wichtiger Hinweis zum Gegischen

Die gegischen Formen sind sorgfältig recherchiert, sollten aber von einem Muttersprachler aus Gjakova
geprüft werden. Wörter, bei denen das noch aussteht, tragen in den Inhaltsdateien den Tag „pruefen“.
Schau dir diese Wörter mit einem Muttersprachler an, bevor du sie dir fest einprägst.

Technische Details für Entwickler: `docs/ARCHITEKTUR.md`.
