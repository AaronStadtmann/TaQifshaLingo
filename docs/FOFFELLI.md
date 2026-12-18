# Coach Foffelli

Foffelli ist der Coach von TaqifshaLingo: eine kompakte, ruhige Katze aus dem Logo. Er begleitet Aaron beim Lernen,
ohne zu nerven. Er ist freundlich und klein, nie kindisch.

## Aussehen
- Fell in Weinrot (`--brand`), weiße Blesse über Stirn und Nase, weißer Latz und weiße Pfoten.
- Spitze Ohren mit rosa Innenseite, kurze Beine, kleiner Schwanz, Schnurrhaare (erst ab 44 px).
- Sitzt leicht seitlich: Kopf zum Betrachter, Körper nach rechts.
- Dark Mode: das Weinrot ist dunkler (`#7A2540`), deshalb bekommt die Silhouette einen hellen Rand (`--brand-ink`).
- Komponente: `src/components/coach/Foffelli.tsx`, Props `mood` und `size` (lesbar von 32 bis 160 px und mehr).

## Stimmungen
| mood | Ausdruck | Einsatz |
|---|---|---|
| happy | lächelt | Standard, neue Wörter, Begrüßung |
| thinking | Pfote am Kinn, Blick nach oben | Hinweis, Eselsbrücke, Erklärung |
| sad | hängende Ohren, mitfühlend | nach Fehlern, verlorene Serie |
| cheer | Augen-Bögen, Pfoten hoch, Funkeln | Lektionsende, Meilenstein, neuer Rekord |
| sleep | eingerollt, Augen zu, „z“ | leere Zustände, Pause, Offline-Hinweis |
| wave | winkt | Begrüßung, Onboarding, Wiedersehen |

Ab 48 px und ohne „Bewegung reduzieren“ gibt es eine ruhige Leerlauf-Bewegung (Blinzeln, Schwanz, Winken, Atmen),
nur solange Foffelli im sichtbaren Bereich ist.

## Wann er spricht
- Bei neuen Wörtern (kurze Einführung, Merkhilfe).
- Nach Fehlern (aufmunternd, mit der richtigen Antwort, nie Vorwurf).
- Am Lektionsende (Zusammenfassung, Lob, was als Nächstes kommt).
- Nie mitten in der Aufgabe: Während Aaron antwortet, bleibt der Bildschirm frei von Sprechblasen.

## Weitere Grafiken
- `src/components/illustrations/StageIllustration.tsx`: zehn Banner-Motive für die Etappen (Oda, Kafe, Basar,
  Uhrturm, Brücke, Berge, Qeleshe, Filigran, Buch, Platz).
- `src/components/Logo.tsx`: Foffelli im rosa Quadrat plus Schriftzug.
- `public/icons/*`: favicon.svg und PNG-Symbole, erzeugt mit `npx tsx scripts/render-icons.ts`.
