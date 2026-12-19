# Coach Foffelli

Foffelli ist der Coach von TaqifshaLingo: eine Französische Bulldogge (schwarz mit lohfarbenen Abzeichen, weißer
Brustfleck, große Fledermausohren). Er begleitet Aaron beim Lernen, ohne zu nerven. Freundlich, nie kindisch.

## Aussehen und Dateien
- Vorlage: `docs/foffelli-vorlage.png` (von Aaron).
- `scripts/foffelli-art.py` teilt die Vorlage in drei Ebenen (`src/components/coach/art/body.webp`, `ear-l.webp`,
  `ear-r.webp`) plus `full.webp` für kleine Größen. Neue Vorlage: Datei ersetzen und
  `python3 scripts/foffelli-art.py docs/foffelli-vorlage.png src/components/coach/art` ausführen.
- `scripts/foffelli-icons.py` erzeugt App-Symbole und favicon aus derselben Vorlage.
- Komponente: `src/components/coach/Foffelli.tsx`, Props `mood` und `size`.
- Dark Mode: heller, weicher Rand um die Silhouette, damit das schwarze Fell auf dunklem Grund lesbar bleibt.

## Stimmungen und Bewegungen
| mood | Bewegung | Einsatz |
|---|---|---|
| happy | atmet ruhig, blinzelt, zuckt ab und zu mit einem Ohr | Standard, neue Wörter |
| wave | wackelt mit dem Kopf, Ohren flattern | Begrüßung, Onboarding |
| cheer | hüpft mit Stauchen, Ohren wippen, Funkeln | Lektionsende, Rekord |
| thinking | Kopf schief, ein Ohr geknickt, Fragezeichen | Hinweis, Erklärung |
| sad | Kopf gesenkt, Ohren hängen seitlich, Lider halb zu | nach Fehlern, verlorene Serie |
| sleep | Augen zu, langsames Atmen, „Zz“ steigt auf | leere Zustände, Pause |

Bewegung erst ab 48 px, ohne „Bewegung reduzieren“ und nur solange Foffelli sichtbar ist. Darunter ein Standbild.

## Wann er spricht
- Bei neuen Wörtern (kurze Einführung, Merkhilfe).
- Nach Fehlern (aufmunternd, mit der richtigen Antwort, nie Vorwurf).
- Am Lektionsende (Zusammenfassung, Lob, was als Nächstes kommt).
- Nie mitten in der Aufgabe: Während Aaron antwortet, bleibt der Bildschirm frei von Sprechblasen.

## Weitere Grafiken
- `src/components/illustrations/StageIllustration.tsx`: zehn Banner-Motive für die Etappen (Oda, Kafe, Basar,
  Uhrturm, Brücke, Berge, Qeleshe, Filigran, Buch, Platz).
- `src/components/Logo.tsx`: Foffelli im rosa Quadrat plus Schriftzug.
- `public/icons/bulldogge-*`: favicon und PNG-Symbole (neuer Dateiname, wenn sich das Symbol ändert, damit Browser es neu laden), erzeugt mit `python3 scripts/foffelli-icons.py`.
