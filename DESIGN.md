# DESIGN.md – TaqifshaLingo Design-System

Ausgangspunkt ist Aarons Entwurf (Lernpfad mit Etappen-Banner, Tagesziel-Karte, fünf Reiter unten).
Alle Tokens stehen in `src/index.css`. Nie Hex-Farben in Komponenten schreiben, immer die Tailwind-Klassen der Tokens.

## Farben (Light / Dark über `data-theme`)

| Token | Klasse | Bedeutung |
|---|---|---|
| bg | `bg-bg` | warmes Weiß #FBF9FA / #120D10 |
| surface, surface-2, surface-3 | `bg-surface` … | Karten, leise Flächen, Spuren |
| line, line-strong | `border-line` | feine Ränder |
| ink, ink-2, ink-3 | `text-ink` … | Text: Überschriften, Fließtext, leise |
| brand (+deep, soft, soft-ink, ink) | `bg-brand` | Weinrot der Marke: Banner, Hauptknopf, aktiver Reiter (soft) |
| gj (+ink, soft) | `text-gj-ink` | **nur** Gjakova/Gegisch-Sprache |
| st (+ink, soft) | `text-st-ink` | **nur** Standard und Tosk (Tosk zusätzlich kursiv) |
| gold (+ink, soft) | `bg-gold-soft text-gold-ink` | XP, Kronen, Abzeichen |
| ok (+ink, soft) | | richtig (nur Feedback) |
| hint (+ink, soft) | | „Richtig im Standard, in Gjakova sagt man …“ |
| err (+soft) | | falsch (Feedback), bewusst weinrot statt Sprach-Rot |
| flame, frost | | Streak-Flamme, Frostschutz |

Regeln:
- Blau und Rot tauchen **nur** auf, wo es um Sprache geht. Immer zusätzlich das Etikett GJ / ST / TO (`<DialectTag>`), wegen Farbschwäche.
- Weinrot (Marke) ist dunkler als Sprach-Rot, damit man sie nicht verwechselt.
- Keine Verläufe außer im Etappen-Banner (weinrot → tief). Keine Lila-Töne.

## Typografie

- Plus Jakarta Sans Variable (eingebaut, offline).
- Seitentitel 34px (mobil) / 52px, extrabold, tracking -0.03em, line-height 1.05.
- Albanisches Wort in Aufgaben 28–36px extrabold in Dialektfarbe.
- Fließtext 15–17px, ink-2. Labels in normaler Schreibung (keine Versalien außer kleinen Etiketten wie „ETAPPE 01“, „START“).

## Formen und Abstände

- Karten: `<Card>` = 16px Radius, 1px `border-line`, Schatten nur im Light Mode.
- Knöpfe: `<Button>` mit 3px „Unterkante“ (taktil wie in Lern-Apps), Höhe 44/56px. Hauptaktion unten, volle Breite, `size="lg"`.
- Pillen: `<Pill>` für XP, Status, „START“.
- Pfad-Knoten: 80px Kreise mit 6px Unterkante, Linien-Icon (Lucide, 1.9 Strich).
- Abstände in 4er-Schritten; Seitenrand 16px mobil, 24px Desktop; Inhalt max. 1200px.

## Bewegung

- Motion (`motion/react`), kurz und weich: unter 300 ms, Federn mit hoher Dämpfung.
- `prefers-reduced-motion` respektieren (`useReducedMotion`), CSS-Animationen sind global abgeschaltet.
- Nie mitten in einer Aufgabe ablenken.

## Komponenten (src/components)

`Button`, `Card`, `Pill`, `ProgressBar`, `ProgressRing`, `Segmented`, `Sheet` (Dialog statt alert/confirm),
`PageHeader`, `EmptyState`, `Rich` (**fett**), `DialectTag`, `WordForms` (drei Formen, Tosk per Antippen),
`FormsInline`, `TopicIcon`, `DialectSwitch`, `Foffelli` (Coach-Figur), `CoachBubble`, `StageIllustration`.

## Layout

- Kopfzeile: Logo + Name links, rechts Dialekt-Schalter (GJ blau | ST rot | TO rot), Streak-Flamme, XP-Pille (gold).
- Unten fünf Reiter: Lernpfad, Karteikarten, Spiele, Vocis, Profil. Aktiv: rosa Pille (`bg-brand-soft`).
- Lernpfad Desktop: Pfad links, Seitenleiste rechts (Tagesziel, Wiederholung). iPhone: Seitenleiste als zwei kompakte Karten über dem Pfad.
- Vollbild-Ansichten (Lektion, Wiederholung, Spiel, Lesen): oben Fortschritt + X, unten große Hauptaktion.

## Barrierefreiheit

- Kontrast WCAG AA (4.5:1 Text). Prüfen mit `npx -y impeccable@latest detect http://localhost:PORT/#/route`.
- Ziele mindestens 44px, sichtbarer Fokus (blauer Ring), `aria-label` für Icon-Knöpfe, `lang="sq"` an albanischem Text.
