import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Stoppuhr für Spiele: zählt nur, solange `running` true ist und der Tab sichtbar ist.
 * Räumt ihren Takt beim Pausieren und beim Verlassen der Seite auf.
 */
export function useStopwatch(running: boolean, tickMs = 100): number {
  const [elapsed, setElapsed] = useState(0);
  const acc = useRef(0);

  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    const step = () => {
      const now = performance.now();
      if (document.visibilityState === 'visible') acc.current += now - last;
      last = now;
    };
    const id = window.setInterval(() => {
      step();
      setElapsed(acc.current);
    }, tickMs);
    return () => {
      window.clearInterval(id);
      step();
    };
  }, [running, tickMs]);

  return elapsed;
}

/**
 * Countdown mit Zeitbonus. `onEnd` wird genau einmal aufgerufen, wenn die Zeit abgelaufen ist.
 */
export function useCountdown(totalMs: number, running: boolean, onEnd: () => void) {
  const elapsed = useStopwatch(running);
  const [bonus, setBonus] = useState(0);
  const remaining = Math.max(0, totalMs + bonus - elapsed);
  const ended = useRef(false);
  const endRef = useRef(onEnd);
  useEffect(() => {
    endRef.current = onEnd;
  });

  useEffect(() => {
    if (remaining <= 0 && !ended.current) {
      ended.current = true;
      endRef.current();
    }
  }, [remaining]);

  const addTime = useCallback((ms: number) => setBonus((b) => b + ms), []);
  return {
    remaining,
    elapsed,
    /** Anteil der verbleibenden Zeit an der Startzeit (für den Zeitbalken, höchstens 1) */
    fraction: Math.min(1, remaining / totalMs),
    addTime,
    ended: remaining <= 0,
  };
}

/** setTimeout, der beim Verlassen der Seite automatisch aufgeräumt wird */
export function useLater() {
  const ids = useRef(new Set<number>());
  useEffect(() => {
    const set = ids.current;
    return () => {
      set.forEach((id) => window.clearTimeout(id));
      set.clear();
    };
  }, []);
  return useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      ids.current.delete(id);
      fn();
    }, ms);
    ids.current.add(id);
    return id;
  }, []);
}

/** Tastatur-Kürzel, solange `enabled` true ist. Ignoriert Tasten mit Strg/Cmd/Alt und Eingaben in Feldern. */
export function useKeys(enabled: boolean, handler: (e: KeyboardEvent) => void) {
  const ref = useRef(handler);
  useEffect(() => {
    ref.current = handler;
  });
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      ref.current(e);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enabled]);
}
