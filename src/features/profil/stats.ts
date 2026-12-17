/**
 * Reine Hilfsfunktionen fürs Profil (testbar ohne Oberfläche).
 */
import type { DayLog } from '@/state/store';
import { dayKey, lastDays, parseDayKey, weekdayShort } from '@/lib/date';

export interface WeekBar {
  key: string;
  /** Wochentag kurz, z. B. "Mo" */
  label: string;
  xp: number;
  /** Höhe 0–1 relativ zur Skala */
  ratio: number;
  reached: boolean;
  today: boolean;
  /** an diesem Tag hat ein Frostschutz die Serie gerettet */
  frozen: boolean;
}

export interface WeekChart {
  bars: WeekBar[];
  /** Obergrenze der Skala (mindestens das Tagesziel) */
  max: number;
  /** Lage der Ziel-Linie, 0–1 */
  goalRatio: number;
  total: number;
  daysReached: number;
}

/** Daten für „Letzte 7 Tage“: XP pro Tag, ältester Tag zuerst, heute zuletzt */
export function weekChart(
  days: Record<string, DayLog>,
  goal: number,
  frozenDays: string[] = [],
  today: string = dayKey(),
  n = 7,
): WeekChart {
  const keys = lastDays(n, today);
  const values = keys.map((k) => Math.max(0, days[k]?.xp ?? 0));
  const max = Math.max(goal, ...values, 1);
  const frozen = new Set(frozenDays);
  const bars = keys.map((key, i) => ({
    key,
    label: weekdayShort(key),
    xp: values[i],
    ratio: values[i] / max,
    reached: goal > 0 && values[i] >= goal,
    today: key === today,
    frozen: frozen.has(key),
  }));
  return {
    bars,
    max,
    goalRatio: goal / max,
    total: values.reduce((a, b) => a + b, 0),
    daysReached: bars.filter((b) => b.reached).length,
  };
}

/** Dateiname der Sicherung: taqifshalingo-sicherung-JJJJ-MM-TT.json (lokales Datum) */
export function backupFileName(d: Date = new Date()): string {
  return `taqifshalingo-sicherung-${dayKey(d)}.json`;
}

/** Bestätigungswort fürs Zurücksetzen („löschen“), tolerant bei Groß/Klein, Leerzeichen und fehlendem ö */
export function isDeleteConfirmation(input: string): boolean {
  const v = input.trim().toLowerCase().normalize('NFC');
  return v === 'löschen' || v === 'loeschen';
}

/** Was der Frostschutz-Knopf gerade kann */
export function freezeStatus(available: number, owned: number, cost: number, maxOwned: number) {
  if (owned >= maxOwned) return { canBuy: false, reason: `Du hast schon ${owned} von ${maxOwned}. Mehr geht nicht.` };
  if (available < cost) {
    return { canBuy: false, reason: `Dir fehlen noch ${cost - available} XP. Verfügbar: ${Math.max(0, available)} XP.` };
  }
  return { canBuy: true, reason: `Verfügbar: ${available} XP.` };
}

/** „17. Dezember 2026“ aus einem Tagesschlüssel */
export function formatLongDate(key: string): string {
  return new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', year: 'numeric' }).format(parseDayKey(key));
}

/** „17.12.2026“ aus ISO-Zeit oder Tagesschlüssel */
export function formatShortDate(isoOrKey: string): string {
  const d = /^\d{4}-\d{2}-\d{2}$/.test(isoOrKey) ? parseDayKey(isoOrKey) : new Date(isoOrKey);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(d);
}

export function formatNumber(n: number): string {
  return n.toLocaleString('de-DE');
}
