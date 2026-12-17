# Eigene Wörter aus einer Tabelle

Du kannst viele Wörter auf einmal in Excel oder Numbers sammeln und dann in die App bringen.
Es gibt zwei Wege.

## Die Vorlage

Nimm die Datei `docs/vorlage-woerter.csv` (oder in der App: Vocis → Importieren → „Vorlage kopieren“).
Jede Zeile ist ein Wort:

| Spalte | Pflicht? | Beispiel |
|---|---|---|
| Deutsch | ja | Wie geht es dir? |
| Gjakova | ja | Qysh je? |
| Standard | ja | Si je? |
| Tosk | ja (auch wenn gleich wie Standard) | Si je, mor? |
| Wortart | nein (sonst „Ausdruck“) | Nomen, Verb, Adjektiv, Ausdruck … |
| Thema | nein | Begrüßung |
| Beispiel_Deutsch, Beispiel_Gjakova, Beispiel_Standard, Beispiel_Tosk | nein, aber dann alle vier | Hallo, wie geht es dir? |
| Notiz | nein | Im Kosovo sagt man fast immer „qysh“. |

Tipps:
- Schreib jede Form voll aus, auch wenn Standard und Tosk gleich sind. Kein „=“ und kein „-“.
- ë und ç dürfen drin sein. Beim Speichern in Excel „CSV UTF-8“ wählen, in Numbers „Exportieren → CSV“.
- Semikolon oder Komma als Trennzeichen: beides klappt.

## Weg 1: in der App (schnell, nur auf diesem Gerät)

1. Vocis öffnen, oben „Importieren“ antippen.
2. Datei wählen oder den Text aus der Tabelle einfügen.
3. Die Vorschau zeigt jede Zeile: grün geht, rot hat einen Fehler (mit Erklärung).
4. „Übernehmen“: Die Wörter stehen sofort in Vocis, in den Karteikarten und in den Spielen.

Die Wörter bleiben auf diesem Gerät. Zum Sichern oder Weitergeben: in Vocis den Filter
„Eigene Wörter“ setzen und „CSV exportieren“. Diese Datei hat dieselben Spalten wie die Vorlage.

## Weg 2: fest in die App einbauen (für alle Geräte)

Schick die CSV-Datei an Claude und schreib dazu, zu welchem Thema die Wörter gehören.
Claude führt dann aus:

```
pnpm csv:import meine-woerter.csv essen
```

Das Skript prüft jede Zeile. Hat eine Zeile einen Fehler, ändert es nichts und sagt, welche Zeile
was braucht. Sonst legt es eine Sicherungskopie an (`….json.bak`), hängt die Wörter an das Thema an,
nummeriert sie weiter (z. B. `essen-031`) und prüft danach die ganze Datei. Wörter, die es im Thema
schon gibt, werden übersprungen. Die neuen Wörter sind mit „import“ markiert, damit später noch
Coach-Notizen dazukommen.
