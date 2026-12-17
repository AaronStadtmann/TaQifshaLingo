# Architektur von TaqifshaLingo

Web-App (PWA) mit React 19, TypeScript, Vite 7, Tailwind CSS 4. Läuft offline auf iPhone, Mac und Windows.

## Ordner

```
inhalte/                 Lerninhalte (JSON), getrennt vom Code → docs/INHALTE.md
  etappen.json           Etappen des Lernpfads und welche Themen dazugehören
  niveau1/*.json         11 Themen Niveau 1
  niveau2/*.json         18 Themen Niveau 2
  extras/verben.json     Verbtabelle (alle Zeiten, drei Formen)
  extras/aussprache.json Aussprache-Tabelle
src/
  content/               Schema (Zod), Laden der Inhalte, Qualitätsprüfung
  state/                 Zustand (Zustand-Store), Speicher (Dexie/IndexedDB), Wiederholungsplan (ts-fsrs), Abzeichen, Selektoren
  lib/                   Antwortprüfung (Dialekt-Erkennung, Tippfehler), Text, Datum, Zufall, Download
  components/            gemeinsame Bausteine (ui/, layout/, coach/, illustrations/)
  features/
    lernpfad/            Reiter Lernpfad (Etappen-Banner, Pfad, Tagesziel)
    lektion/             Lektion im Vollbild: Übungsgenerator + 7 Übungsarten + Feedback
    karteikarten/        Reiter Karteikarten + Wiederholung (FSRS)
    lesen/               Grammatik-, Kultur- und Lesetext-Karten
    spiele/              Reiter Spiele + 6 Spiele + Wochen-Herausforderung
    vocis/               Reiter Vocis: Tabellen, Suche, Filter, eigene Wörter, Export
    profil/              Reiter Profil: Statistik, Abzeichen, Einstellungen, Versionen, Sicherung, Onboarding
scripts/                 validate-content, csv-import, snapshot (Versionskopie), shot (Bildschirmfoto)
docs/                    Plan, Recherche, Inhalts-Anleitung, diese Datei
versionen/               ZIP-Kopien jeder Version (nicht im Git, liegen zusätzlich im Projektordner)
```

## Wichtige Regeln

- **Farben nur über Tokens** (DESIGN.md). Blau = Gjakova, Rot = Standard/Tosk, immer mit GJ/ST/TO-Etikett.
- **Inhalte nie im Code**: alles kommt aus `@/content` (`topics`, `orderedTopics`, `stages`, `allWords`, `getTopic`, `getWord`, `allProverbs`, `verbTable`, `pronunciation`).
- **Fortschritt nur über den Store** `useApp` (src/state/store.ts). Neue Felder nur hinzufügen, nie umbenennen (sonst geht gespeicherter Fortschritt verloren).
- **Keine alert/confirm/prompt**: In Vorschauen gesperrt. Stattdessen `<Sheet>`.
- **Downloads**: `downloadText()` gibt false zurück, wenn gesperrt; dann `copyText()` anbieten.
- **Hash-Routing** (`createHashRouter`), damit die App auch als Einzeldatei läuft.
- **Bewegung reduzieren** respektieren (`useReducedMotion` aus motion/react).

## Store-API (Auszug)

```ts
const dialect = useApp((s) => s.settings.dialect);          // 'gj' | 'st' | 'to'
useApp.getState().completeLesson(topicId, lessonIndex, { total, mistakes, accuracy }); // gibt XP zurück
useApp.getState().recordAnswer(wordId, correct);
useApp.getState().introduceWords(wordIds);                   // legt Karteikarten an
useApp.getState().reviewCard(wordId, Rating.Good);           // FSRS
useApp.getState().addXp(n);                                  // Tagesziel + Streak + Abzeichen
useApp.getState().finishGame(gameId, score, xp);             // Bestwert
useApp.getState().addWeeklyProgress(id, amount, target);
useApp.getState().markRead(`${topicId}:grammatik`);
useApp.getState().skipToUnit(topicIds);                       // Einstufungstest bestanden
```

Selektoren: `useUnitStatuses()`, `nextLessonIndex()`, `useAllWords()`, `dueWordIds()`, `useDueCount()`,
`oftenWrongIds()`, `useToday()`, `useStats()`, `availableXp()`.

## Prüfen

```
pnpm validate     # Inhalte
pnpm typecheck    # TypeScript
pnpm test         # Vitest
pnpm build        # alles + Build (dist/)
pnpm build:offline  # eine einzige HTML-Datei (dist-offline/index.html)
pnpm shot "http://localhost:5173/#/vocis" bild.png --mobile --dark
npx -y impeccable@latest detect "http://localhost:5173/#/vocis"   # Design-Prüfung
```
