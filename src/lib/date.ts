/** Datumshilfen. Immer lokale Zeit (nicht UTC), damit der Streak um Mitternacht vor Ort wechselt. */

export function dayKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseDayKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(key: string, n: number): string {
  const d = parseDayKey(key);
  d.setDate(d.getDate() + n);
  return dayKey(d);
}

/** Ganze Tage zwischen zwei Tagesschlüsseln (b - a) */
export function daysBetween(a: string, b: string): number {
  return Math.round((parseDayKey(b).getTime() - parseDayKey(a).getTime()) / 86_400_000);
}

/** Montag der Woche als Schlüssel, z. B. für die Wochen-Herausforderung */
export function weekKey(d: Date = new Date()): string {
  const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const dow = (copy.getDay() + 6) % 7; // Montag = 0
  copy.setDate(copy.getDate() - dow);
  return dayKey(copy);
}

/** Die letzten n Tage (ältester zuerst), inklusive heute */
export function lastDays(n: number, today = dayKey()): string[] {
  return Array.from({ length: n }, (_, i) => addDays(today, i - n + 1));
}

const WEEKDAY_SHORT = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
export function weekdayShort(key: string): string {
  return WEEKDAY_SHORT[parseDayKey(key).getDay()];
}
