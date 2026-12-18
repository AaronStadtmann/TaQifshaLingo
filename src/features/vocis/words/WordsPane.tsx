import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { getCoreRowModel, getSortedRowModel, useReactTable } from '@tanstack/react-table';
import { Columns3, Download, FileUp, Plus, Printer } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { LEVEL_NAMES } from '@/content';
import type { PartOfSpeech } from '@/content/schema';
import { downloadText, isEmbedded } from '@/lib/download';
import { toCsv } from '../lib/csv';
import { POS_LABEL, POS_ORDER } from '../lib/labels';
import { activeFilterCount, filterRows, type TableWord } from '../lib/search';
import { MenuItem, SelectChip, ToggleChip, ToolButton } from '../parts/Chip';
import { Popover } from '../parts/Popover';
import { SearchField } from '../parts/SearchField';
import { useVocisUi } from '../state';
import { COLUMN_LABEL, SORT_OPTIONS, makeColumns, sortValue, type ColumnId } from './columns';
import { ConfirmDeleteSheet, ExportFallbackSheet, PrintHintSheet } from './SmallSheets';
import { CorrectionSheet } from './CorrectionSheet';
import { ImportSheet } from './ImportSheet';
import { WordFormSheet } from './WordFormSheet';
import { WordSheet } from './WordSheet';
import { WordsList } from './WordsList';
import { WordsTable } from './WordsTable';
import { useVocisData } from './useVocisData';

const PAGE = 60;
const TOGGLEABLE: ColumnId[] = ['gj', 'st', 'to', 'pos', 'topic', 'learn'];

/** Bereich „Wörter“: Suche, Filter, Tabelle bzw. Karten-Liste, Wortkarte, Hinzufügen, Export, Import */
export function WordsPane({
  topicId,
  onTopicChange,
  adding,
  setAdding,
}: {
  topicId: string;
  onTopicChange: (id: string) => void;
  adding: boolean;
  setAdding: (v: boolean) => void;
}) {
  const { rows, learnState, oftenWrong, topicList } = useVocisData();
  const { query, filters, sorting, columns, setQuery, setFilters, resetFilters, setSorting, setColumns } = useVocisUi();
  const dq = useDeferredValue(query);

  const [limit, setLimit] = useState(PAGE);
  const [openId, setOpenId] = useState<string>();
  const [correcting, setCorrecting] = useState<TableWord>();
  const [editing, setEditing] = useState<TableWord>();
  const [deleting, setDeleting] = useState<TableWord>();
  const [importing, setImporting] = useState(false);
  const [exportFallback, setExportFallback] = useState<{ name: string; csv: string; count: number }>();
  const [printHint, setPrintHint] = useState(false);

  const all = useMemo(
    () => filterRows(rows, dq, { ...filters, topicId }, { learnState, oftenWrong }),
    [rows, dq, filters, topicId, learnState, oftenWrong],
  );
  // bei neuer Suche/Filterung wieder von oben anfangen
  const sig = `${dq}|${JSON.stringify(filters)}|${topicId}|${all.length}`;
  const [lastSig, setLastSig] = useState(sig);
  if (sig !== lastSig) {
    setLastSig(sig);
    setLimit(PAGE);
  }

  const cols = useMemo(() => makeColumns(learnState), [learnState]);
  const table = useReactTable({
    data: all,
    columns: cols,
    state: { sorting, columnVisibility: columns },
    onSortingChange: (u) => setSorting(typeof u === 'function' ? u(sorting) : u),
    onColumnVisibilityChange: (u) => setColumns(typeof u === 'function' ? u(columns) : u),
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    enableSortingRemoval: true,
  });
  const sorted = table.getRowModel().rows;
  const shown = sorted.slice(0, limit);
  const grouped = !sorting.length && !dq.trim() && !topicId;
  const groupCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of all) m.set(r.word.topicId, (m.get(r.word.topicId) ?? 0) + 1);
    return m;
  }, [all]);

  const vis = (id: ColumnId) => columns[id] !== false;
  const visible = { gj: vis('gj'), st: vis('st'), to: vis('to'), learn: vis('learn') };

  const open = useMemo(() => rows.find((r) => r.word.id === openId), [rows, openId]);
  const openWord = open?.word;
  const filterCount = activeFilterCount({ ...filters, topicId });
  const hasCustom = rows.some((r) => r.word.custom);

  // Drucken: erst alle Zeilen einblenden, dann den Dialog öffnen
  const [printNow, setPrintNow] = useState(false);
  useEffect(() => {
    if (!printNow) return;
    const t = setTimeout(() => {
      setPrintNow(false);
      window.print();
    }, 80);
    return () => clearTimeout(t);
  }, [printNow]);
  const print = () => {
    if (isEmbedded()) setPrintHint(true);
    else setPrintNow(true);
  };

  const exportCsv = () => {
    const data = sorted.map((r) => ({
      de: r.original.word.de,
      gj: r.original.word.gj,
      st: r.original.word.st,
      to: r.original.word.to,
      pos: r.original.word.pos,
      topic: r.original.topicTitle,
    }));
    const csv = toCsv(data);
    const name = 'vocis-woerter.csv';
    if (!downloadText(name, csv, 'text/csv')) setExportFallback({ name, csv, count: data.length });
  };

  const rowsToRender = printNow ? sorted : shown;
  const countText = all.length === 1 ? '1 Wort' : `${all.length} Wörter`;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 print:hidden">
        <SearchField
          value={query}
          onChange={setQuery}
          label="Wörter suchen"
          placeholder="Deutsch oder Albanisch suchen"
        />
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
          <SelectChip
            label="Niveau"
            active={!!filters.level}
            value={filters.level}
            onChange={(e) => setFilters({ level: Number(e.target.value) as 0 | 1 | 2 })}
          >
            <option value={0}>Alle Niveaus</option>
            <option value={1}>{LEVEL_NAMES[1]}</option>
            <option value={2}>{LEVEL_NAMES[2]}</option>
          </SelectChip>
          <SelectChip label="Thema" active={!!topicId} value={topicId} onChange={(e) => onTopicChange(e.target.value)} className="max-w-[16rem]">
            <option value="">Alle Themen</option>
            {topicList.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
            {hasCustom && <option value="eigene">Eigene Wörter</option>}
          </SelectChip>
          <SelectChip
            label="Wortart"
            active={!!filters.pos}
            value={filters.pos}
            onChange={(e) => setFilters({ pos: e.target.value as PartOfSpeech | '' })}
          >
            <option value="">Alle Wortarten</option>
            {POS_ORDER.map((p) => (
              <option key={p} value={p}>
                {POS_LABEL[p]}
              </option>
            ))}
          </SelectChip>
          <ToggleChip pressed={filters.notLearned} onToggle={() => setFilters({ notLearned: !filters.notLearned })}>
            Noch nicht gelernt
          </ToggleChip>
          <ToggleChip pressed={filters.oftenWrong} onToggle={() => setFilters({ oftenWrong: !filters.oftenWrong })}>
            Oft falsch
          </ToggleChip>
          <ToggleChip pressed={filters.custom} onToggle={() => setFilters({ custom: !filters.custom })}>
            Eigene Wörter
          </ToggleChip>
        </div>
        <div className="flex items-center gap-2 sm:flex-wrap">
          <p className="mr-auto flex items-center text-[15px] font-bold text-ink tabular" aria-live="polite">
            {countText}
            {(filterCount > 0 || dq.trim()) && (
              <button
                type="button"
                onClick={() => {
                  resetFilters();
                  onTopicChange('');
                }}
                className="ml-3 inline-flex min-h-11 items-center whitespace-nowrap text-sm font-bold text-ink-2 underline decoration-line-strong underline-offset-4 hover:text-ink"
              >
                Filter zurücksetzen
              </button>
            )}
          </p>
          <SelectChip
            label="Sortieren"
            className="md:hidden"
            active={sorting.length > 0}
            value={sortValue(sorting)}
            onChange={(e) => setSorting(SORT_OPTIONS.find((o) => o.value === e.target.value)?.sorting ?? [])}
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </SelectChip>
          <Popover
            label="Spalten"
            button={({ toggle, open: _o, ...p }) => (
              <ToolButton {...p} onClick={toggle} aria-haspopup="true" className="max-sm:w-11 max-sm:justify-center max-sm:px-0">
                <Columns3 size={18} aria-hidden />
                <span className="max-sm:sr-only">Spalten</span>
              </ToolButton>
            )}
          >
            <fieldset className="flex flex-col">
              <legend className="px-3 pb-1 pt-1 text-[13px] font-extrabold text-ink-2">Spalten anzeigen</legend>
              {TOGGLEABLE.map((id) => (
                <label key={id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 text-[15px] font-semibold text-ink hover:bg-surface-2">
                  <input
                    type="checkbox"
                    className="h-5 w-5 accent-[var(--brand)]"
                    checked={vis(id)}
                    onChange={(e) => setColumns({ ...columns, [id]: e.target.checked })}
                  />
                  {COLUMN_LABEL[id]}
                </label>
              ))}
            </fieldset>
          </Popover>
          <Popover
            label="Weitere Aktionen"
            button={({ toggle, open: _o, ...p }) => (
              <ToolButton {...p} onClick={toggle} aria-haspopup="true" className="max-sm:w-11 max-sm:justify-center max-sm:px-0">
                <Download size={18} aria-hidden />
                <span className="max-sm:sr-only">Export</span>
              </ToolButton>
            )}
          >
            <MenuItem onClick={exportCsv} disabled={!all.length}>
              <Download size={18} aria-hidden />
              Tabelle als CSV
            </MenuItem>
            <MenuItem onClick={print} disabled={!all.length}>
              <Printer size={18} aria-hidden />
              Drucken
            </MenuItem>
            <MenuItem onClick={() => setImporting(true)}>
              <FileUp size={18} aria-hidden />
              Wörter importieren
            </MenuItem>
          </Popover>
        </div>
      </div>

      <div id="vocis-print">
        {all.length === 0 ? (
          <div className="rounded-[var(--radius-card)] border border-line bg-surface shadow-[var(--shadow-card)]">
            <EmptyState
              title={rows.length === 0 ? 'Noch keine Wörter' : 'Keine Treffer'}
              text={
                rows.length === 0
                  ? 'Sobald Inhalte da sind, stehen alle Wörter hier. Du kannst auch eigene Wörter hinzufügen.'
                  : 'Probier einen anderen Suchbegriff oder nimm einen Filter heraus. Fehlt das Wort ganz? Dann füg es selbst hinzu.'
              }
              action={
                <Button variant="secondary" onClick={() => setAdding(true)}>
                  <Plus size={18} aria-hidden />
                  Wort hinzufügen
                </Button>
              }
            />
          </div>
        ) : (
          <>
            <WordsList
              rows={rowsToRender}
              grouped={grouped}
              groupCounts={groupCounts}
              learnState={learnState}
              onOpen={setOpenId}
              visible={visible}
              className="md:hidden print:hidden"
            />
            <WordsTable
              table={table}
              rows={rowsToRender}
              grouped={grouped}
              groupCounts={groupCounts}
              learnState={learnState}
              onOpen={setOpenId}
              className="hidden md:block print:block"
            />
            {!printNow && sorted.length > limit && (
              <div className="mt-5 flex flex-col items-center gap-2 print:hidden">
                <p className="text-sm text-ink-2 tabular">
                  {limit} von {sorted.length} angezeigt
                </p>
                <Button variant="secondary" onClick={() => setLimit((l) => l + PAGE)}>
                  Mehr anzeigen
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      <WordSheet
        word={openWord}
        topicTitle={open?.topicTitle ?? ''}
        onClose={() => setOpenId(undefined)}
        onCorrect={() => setCorrecting(openWord)}
        onEdit={() => setEditing(openWord)}
        onDelete={() => setDeleting(openWord)}
      />
      <CorrectionSheet word={correcting} topicTitle={open?.topicTitle ?? ''} onClose={() => setCorrecting(undefined)} />
      <WordFormSheet
        open={adding || !!editing}
        onClose={() => {
          setAdding(false);
          setEditing(undefined);
        }}
        topics={topicList}
        editing={editing}
        defaultTopicId={topicId || undefined}
        initial={!editing && dq.trim() && all.length === 0 ? { de: dq.trim() } : undefined}
      />
      <ConfirmDeleteSheet
        word={deleting}
        onClose={() => setDeleting(undefined)}
        onDeleted={() => {
          setDeleting(undefined);
          setOpenId(undefined);
        }}
      />
      <ImportSheet open={importing} onClose={() => setImporting(false)} topics={topicList} />
      <ExportFallbackSheet data={exportFallback} onClose={() => setExportFallback(undefined)} />
      <PrintHintSheet
        open={printHint}
        onClose={() => setPrintHint(false)}
        onPrintAnyway={() => {
          setPrintHint(false);
          setPrintNow(true);
        }}
        onExport={() => {
          setPrintHint(false);
          exportCsv();
        }}
      />
    </div>
  );
}
