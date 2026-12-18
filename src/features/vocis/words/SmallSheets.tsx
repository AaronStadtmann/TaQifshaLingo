import { useState } from 'react';
import { FileSpreadsheet, Printer, Trash2 } from 'lucide-react';
import { Sheet } from '@/components/ui/Sheet';
import { Button } from '@/components/ui/Button';
import { useApp } from '@/state/store';
import type { TableWord } from '../lib/search';
import { CopyBox } from '../parts/CopyBox';

/** Bestätigung vor dem Löschen eines eigenen Worts */
export function ConfirmDeleteSheet({
  word,
  onClose,
  onDeleted,
}: {
  word: TableWord | undefined;
  onClose: () => void;
  onDeleted: (w: TableWord) => void;
}) {
  const [last, setLast] = useState(word);
  if (word && word !== last) setLast(word);
  const w = word ?? last;
  const remove = () => {
    if (!w) return;
    deleteCustomWord(w.id);
    onDeleted(w);
  };
  return (
    <Sheet
      open={!!word}
      onClose={onClose}
      title="Wort löschen?"
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose}>
            Behalten
          </Button>
          <Button variant="danger" onClick={remove}>
            <Trash2 size={18} aria-hidden />
            Endgültig löschen
          </Button>
        </div>
      }
    >
      {w && (
        <p className="pt-1 text-[15px] leading-relaxed text-ink-2">
          „<span className="font-bold text-ink">{w.de}</span>“ (<span lang="sq">{w.gj}</span>) wird von diesem Gerät
          gelöscht, auch aus deinen Karteikarten. Das lässt sich nicht rückgängig machen.
        </p>
      )}
    </Sheet>
  );
}

/**
 * Eigenes Wort löschen, samt Karteikarte und Statistik
 * (sonst bliebe eine fällige Karte ohne Wort in der Wiederholung hängen).
 */
export function deleteCustomWord(id: string) {
  useApp.getState().removeCustomWord(id);
  useApp.setState((s) => {
    if (!(id in s.srs) && !(id in s.wordStats)) return {};
    const srs = { ...s.srs };
    const wordStats = { ...s.wordStats };
    delete srs[id];
    delete wordStats[id];
    return { srs, wordStats };
  });
}

/** Wenn Herunterladen gesperrt ist (z. B. in einer Vorschau): CSV zum Kopieren */
export function ExportFallbackSheet({
  data,
  onClose,
}: {
  data: { name: string; csv: string; count: number } | undefined;
  onClose: () => void;
}) {
  const [last, setLast] = useState(data);
  if (data && data !== last) setLast(data);
  const d = data ?? last;
  return (
    <Sheet open={!!data} onClose={onClose} title="CSV kopieren" wide>
      {d && (
        <div className="flex flex-col gap-4 pt-1">
          <p className="text-[15px] leading-relaxed text-ink-2">
            Herunterladen ist hier gesperrt. Kopier den Text und füge ihn in Numbers oder Excel ein, oder sichere
            ihn als Datei „{d.name}“. {d.count === 1 ? '1 Wort' : `${d.count} Wörter`}, getrennt mit Semikolon.
          </p>
          <CopyBox label="Tabelle als CSV" text={d.csv.replace(/^\uFEFF/, '')} rows={10} />
        </div>
      )}
    </Sheet>
  );
}

/** Drucken klappt in eingebetteten Vorschauen oft nicht: Hinweis und Ausweg */
export function PrintHintSheet({
  open,
  onClose,
  onPrintAnyway,
  onExport,
}: {
  open: boolean;
  onClose: () => void;
  onPrintAnyway: () => void;
  onExport: () => void;
}) {
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Drucken in der Vorschau"
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onExport}>
            <FileSpreadsheet size={18} aria-hidden />
            Lieber CSV exportieren
          </Button>
          <Button onClick={onPrintAnyway}>
            <Printer size={18} aria-hidden />
            Trotzdem drucken
          </Button>
        </div>
      }
    >
      <p className="pt-1 text-[15px] leading-relaxed text-ink-2">
        TaqifshaLingo läuft gerade in einer Vorschau. Dort ist Drucken oft gesperrt. Öffne die App direkt in Safari
        oder vom Home-Bildschirm, dann kannst du die Tabelle drucken oder als PDF sichern.
      </p>
    </Sheet>
  );
}
