import { useEffect, useState } from 'react';

/** Aktuelle Zeit, die sich jede Minute erneuert (damit „fällig“ und „in 5 Min.“ stimmen, wenn die Seite offen bleibt) */
export function useNow(intervalMs = 60_000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(t);
  }, [intervalMs]);
  return now;
}
