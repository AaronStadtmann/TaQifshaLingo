# Inhalte schreiben und erweitern

Alle Lerninhalte von TaqifshaLingo liegen im Ordner `inhalte/`, getrennt vom Code.
Eine Datei pro Thema. Die App liest alle Dateien automatisch ein: Eine neue Datei
in `inhalte/niveau1/` oder `inhalte/niveau2/` erscheint nach dem nächsten Build in der App.
Damit ein neues Thema im Lernpfad auftaucht, trägst du seine `id` zusätzlich in
`inhalte/etappen.json` bei einer Etappe ein.

Prüfen: `pnpm validate` (alle Dateien) oder `pnpm validate inhalte/niveau1/04-cafe.json`.
Das Schema steht in `src/content/schema.ts`, Zusatzprüfungen in `src/content/quality.ts`.

## Die drei Formen

Jeder albanische Text steht dreimal da:

| Kürzel | Form | Farbe in der App |
|---|---|---|
| `gj` | **Gjakova / Gegisch**, wie man in Gjakova und im Kosovo spricht | Blau |
| `st` | **Standard-Albanisch** (gjuha standarde), korrekte Schriftsprache | Rot |
| `to` | **Tosk**, wie man im Süden Albaniens spricht | Rot, kursiv |

Alle drei Felder werden immer voll ausgeschrieben, auch wenn Standard und Tosk gleich sind
(dann steht zweimal derselbe Text). Kein `=` und keine Platzhalter.

### Schreibregeln für `gj` (Gjakova / Kosovo-Gegisch)

Gegisch hat keine feste Rechtschreibung. Wir folgen der verbreiteten Kosovo-Schreibweise
(wie in Chats, Liedtexten, Untertiteln), **ohne Zirkumflex** (kein â, ô, ê).

- **Infinitiv mit „me“**: me shku, me punue, me ardh, me pi, me hangër, me fol, me kqyr
- **Zukunft mit „kam me“**: kam me shku, ki me shku, ka me shku, kemi me shku, keni me shku, kanë me shku
- **Gerundium mit „tue“**: tue punue, tue shku (nicht „duke“)
- **Partizip auf -ue / kurz**: punue, harrue, mësue, ba (bërë), la (lënë), pa (parë), ardh (ardhur), kon (qenë)
- **Perfekt**: kam punue, kam kon, jam lodh
- **„një“ → „ni“**, **„është“ → „osht“** (in kurzen Fragen auch „o“: Qysh o? Ku o?), **„bën“ → „bon“**
- **Unbetontes End-ë fällt oft weg**, wo man es in Gjakova nicht spricht und es im Kosovo meist so geschrieben wird: shum, mir, buk, uj, djath, dhjet, nand, pes, gjasht. Präpositionen verkürzt: n'shpi, t'madhe, me t'mirë.
- **Typische Kosovo-Wörter**: qysh (si), çka (çfarë; Chat-Schreibung „qka“ als `alt`), tash / qitash (tani), qitu (këtu), kah (ku / nga, wohin), kurgjo (asgjë), kurkush (askush), shpi (shtëpi), nana (nëna), vlla (vëlla), çikë / çika (vajzë), fmijë (fëmijë), du (dua), don (do), na (ne), mramje (mbrëmje), ani (mirë, okay), bash (pikërisht / shumë), hajt, bre, bujrum, s'ka gajle, sahat, pazar
- **Lautung**: ue statt ua (grue, mue), -ni statt -ëri (Shqipni, pleqni). Das gegische n zwischen Vokalen (rana statt rëra) nur bei Wörtern, wo es im Kosovo wirklich üblich ist; sonst die gängige Form (z. B. „verë“).
- Wenn du bei einer Gjakova-Form unsicher bist: nimm die **verbreitete Kosovo-Form**, erfinde keine exotischen Dorfformen, und setz beim Wort `"tags": ["pruefen"]`. So kann ein Muttersprachler später gezielt drüberschauen.
- Gängige Alternativ-Schreibweisen (mit End-ë, Chat-Schreibung, Varianten) kommen in `alt.gj`, damit sie beim Tippen als richtig zählen.

### Schreibregeln für `st` (Standard)

Korrekte Standardsprache mit allen ë und ç, wie in Schulbuch und Zeitung: si, çfarë, tani,
këtu, asgjë, shtëpi, nëna, dua, do të shkoj, duke punuar, kam punuar, kam qenë, të punosh.

### Schreibregeln für `to` (Tosk, gesprochen im Süden)

Wo der gesprochene Süden vom Standard abweicht, steht die südliche Form, sonst dieselbe wie im Standard:
- Anrede mit **mor / moj**: Si je, mor? / Ç'bën, moj?
- **vete** statt shkoj: Ku vete? Vajta në treg.
- **Zukunft ohne „të“**: do shkoj, do vij
- Südliche Wörter, wo passend: **çupë** (Mädchen), **çun** (Junge), **kalama** (Kinder), **rrofsh** (danke, herzlich), **Sa bën?** (Was kostet das?), **llafe** (Gerede), kile (Kilo)
- End-ë wird gesprochen oft verschluckt, **geschrieben bleibt es** im `to`-Feld meist stehen (ësht → kann vorkommen, sparsam).
- Keine Lab- oder Çam-Extremformen (wie „di“ für „dy“) im Hauptfeld, höchstens im Coach-Text erwähnen.

## Aufbau einer Themendatei

Dateiname: `inhalte/niveau1/04-cafe.json` (zweistellige Reihenfolge + Themen-ID).

| Feld | Inhalt | Menge |
|---|---|---|
| `id` | Themen-ID, z. B. `cafe` | |
| `level` | 1 oder 2 | |
| `order` | Reihenfolge im Niveau | |
| `title` / `titleSq` | Titel Deutsch / Albanisch (Standard) | |
| `description` | ein Satz, was man lernt | |
| `icon` | ein Name aus `TopicIconSchema` | |
| `words` | Vokabeln | **30** (mindestens 25) |
| `sentences` | Beispielsätze für Satzbau-Übungen, 4 bis 9 Wörter | **10** |
| `cloze` | Lückentexte, je Form eigener Satz + Antwort + 2–3 Distraktoren | **10** |
| `dialog` | Alltagsdialog in Gjakova, mind. 3 Zeilen mit `"you": true` | **8–12 Zeilen** |
| `grammar` | Grammatikkarte (Leseansicht) mit Tabelle und Beispielen in drei Formen | 2–4 Abschnitte |
| `culture` | Kulturkarte | 2–3 Abschnitte |
| `reading` | nur Niveau 2: Lesetext + Verständnisfragen | 4–6 Absätze, 3–4 Fragen |
| `discussion` | nur Niveau 2: Diskussionsfragen in drei Formen | 4–5 |
| `proverbs` | Sprichwörter / Redewendungen (optional, bei Sprichwörtern und Redewendungen viele) | 0–20 |

### Wörter (`words`)

```json
{
  "id": "cafe-001",
  "de": "Kaffee",
  "gj": "kafe",
  "st": "kafe",
  "to": "kafe",
  "pos": "nomen",
  "gender": "f",
  "example": {
    "de": "Gehen wir einen Kaffee trinken?",
    "gj": "A po dalim për kafe?",
    "st": "A po dalim për kafe?",
    "to": "Do dalim për një kafe?"
  },
  "coach": "„A po dalim për kafe?“ ist im Kosovo die Standard-Verabredung, auch wenn am Ende alle Tee trinken.",
  "pron": "Betonung auf der letzten Silbe: ka-FE.",
  "culture": "Ein Kaffee mit Freunden dauert in Gjakova gern zwei Stunden.",
  "register": "neutral"
}
```

- `id`: `<themen-id>-001` bis `-030`, fortlaufend.
- `de`: deutsche Bedeutung, kurz. Bei Verben der deutsche Infinitiv („trinken“), die albanischen Felder dann in der Grundform: `gj` „me pi“, `st` „të pish“ (oder 1. Person „pi“, aber im ganzen Thema einheitlich, bevorzugt: gj „me pi“, st „të pish“, to „të pish“).
- Ausdrücke und ganze Phrasen sind ausdrücklich erwünscht (`pos: "ausdruck"`).
- `example`: kurzer, natürlicher Alltagssatz (4 bis 10 Wörter), in allen drei Formen.
- `coach`: Stimme von **Coach Foffelli**, einer freundlichen Französischen Bulldogge aus dem Basar von Gjakova. Deutsch, per du, 1 bis 3 kurze Sätze. Sagt, **wo und mit wem** man das Wort benutzt (unter Freunden, mit Älteren, im Amt, im Chat), ob es **Umgangssprache** ist, wie es **im Kosovo und in Albanien** ankommt, gern mit Eselsbrücke. Keine Emojis.
- `pron`: nur bei schwierigen Lauten (ë, q, gj, xh, zh, dh, th, ll, rr, y, Nasalvokale), mit deutschem Vergleich.
- `register`: locker, neutral oder formell.

### Sätze (`sentences`)

```json
{ "id": "cafe-s01", "de": "Ich möchte einen großen Macchiato.", "gj": "Du ni makiato t'madhe.", "st": "Dua një makiato të madhe.", "to": "Dua një makiato të madhe.", "note": "Im Kosovo bestellt man fast immer Makiato." }
```
Sie werden für Satzbau-Kacheln benutzt: Wörter durch Leerzeichen getrennt, 4 bis 9 Wörter, Satzzeichen hängen am Wort.

### Lückentexte (`cloze`)

```json
{
  "id": "cafe-c01",
  "de": "Morgen werde ich Kaffee trinken.",
  "gj": { "text": "Nesër kam ___ pi kafe.", "answer": "me", "distractors": ["të", "do"] },
  "st": { "text": "Nesër ___ të pi kafe.", "answer": "do", "distractors": ["kam", "me"] },
  "to": { "text": "Nesër ___ pi kafe.", "answer": "do", "distractors": ["kam", "me"] },
  "explanation": "Die Zukunft bildet man in Gjakova mit „kam me“ + Infinitiv, im Standard mit „do të“ + Konjunktiv, im Süden oft nur mit „do“."
}
```
- Genau **eine** Lücke `___` pro Satz. Die Antwort ist **ein** Wort (oder ein kurzes Wort mit Apostroph).
- Distraktoren: plausibel, gleiche Wortart, nicht die Antwort. Gern eine Form aus dem anderen Dialekt als Falle.
- `explanation`: ein bis zwei Sätze auf Deutsch, die die **Regel** erklären („Richtig ist …, weil …“).
- Mische Wortschatz- und Grammatik-Lücken.

### Dialog (`dialog`)

```json
{
  "title": "Im Café am Basar",
  "setting": "Du sitzt mit einer Freundin in einem Café in der Çarshia e Madhe. Der Kellner kommt.",
  "lines": [
    { "speaker": "Kamarieri", "de": "Was nehmt ihr?", "gj": "Çka po merrni?", "st": "Çfarë do të merrni?", "to": "Ç'do merrni?" },
    { "speaker": "Ti", "you": true, "de": "Einen Macchiato, bitte.", "gj": "Ni makiato, ju lutem.", "st": "Një makiato, ju lutem.", "to": "Një makiato, ju lutem." }
  ]
}
```
Die Zeilen mit `"you": true` werden abgefragt: Die App zeigt die Zeile davor und bietet die richtige Antwort plus andere Zeilen als Auswahl an.

### Grammatik- und Kulturkarte (`grammar`, `culture`)

```json
{
  "title": "Der Infinitiv mit „me“",
  "intro": "Nur das Gegische hat einen echten Infinitiv. Er besteht aus „me“ und dem kurzen Partizip.",
  "sections": [
    {
      "heading": "So bildest du ihn",
      "text": "**me** + Partizip: me shku, me punue, me pi.",
      "table": { "headers": ["Deutsch", "Gjakova", "Standard", "Tosk"], "rows": [["gehen", "me shku", "të shkosh", "të vesh"]] },
      "examples": [{ "de": "Ich will arbeiten.", "gj": "Du me punue.", "st": "Dua të punoj.", "to": "Dua të punoj." }],
      "tip": "Hörst du „me“ vor einem Verb, spricht jemand Gegisch."
    }
  ]
}
```
Tabellen mit Spalten Deutsch, Gjakova, Standard, Tosk bekommen in der App automatisch Blau und Rot.

### Niveau 2: Lesetext, Diskussion, Sprichwörter

```json
"reading": {
  "title": "Ein Sommer in Gjakova",
  "paragraphs": [{ "de": "…", "gj": "…", "st": "…", "to": "…" }],
  "questions": [{ "de": "Wann kommt die Familie nach Gjakova?", "options": ["Im Winter", "Im Sommer", "Zu Ostern"], "answer": 1 }]
},
"discussion": [{ "de": "Was bedeutet Gastfreundschaft für dich?", "gj": "Çka don me thanë mikpritja për ty?", "st": "Çfarë do të thotë mikpritja për ty?", "to": "Ç'do të thotë mikpritja për ty?" }],
"proverbs": [{ "id": "werte-p01", "gj": "Fjala e dhanun osht besë.", "st": "Fjala e dhënë është besë.", "to": "Fjala e dhënë është besë.", "literal": "Das gegebene Wort ist Besa.", "meaning": "Ein Versprechen hält man.", "german": "Ein Mann, ein Wort." }]
```

## Inhaltliche Leitlinien

- **Echt und alltagsnah**: Situationen aus Gjakova und dem Kosovo (Çarshia e Madhe, Café, Oda, Familie, Diaspora im Sommer, Hochzeiten, Bajram und Weihnachten), aber auch aus Albanien (Tirana, Süden) beim Tosk.
- **Fakten nur, wenn sicher**: keine erfundenen Jahreszahlen, Namen oder Statistiken. Lieber allgemein bleiben. Belegte Fakten stehen in `docs/recherche.md`.
- **Respektvoll**: Religionen, Politik und Geschichte neutral und sachlich, keine Wertungen über Länder oder Gruppen.
- **Deutsch**: einfache, klare Sätze, per du. Keine Emojis.
- **Wiederverwendung**: Wörter aus früheren Themen dürfen in Sätzen vorkommen, die neuen Wörter des Themas sollen aber im Mittelpunkt stehen.
- **Niveau 1**: kurze Sätze, Präsens, Perfekt, Zukunft; Grammatik Schritt für Schritt.
- **Niveau 2**: längere Sätze, alle Zeiten, Redewendungen, Meinungen, abstrakte Wörter.
