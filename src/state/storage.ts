/**
 * Speicher auf dem Gerät.
 * Hauptspeicher ist IndexedDB (über Dexie). Zusätzlich wird in localStorage gespiegelt.
 * Geht beides nicht (z. B. in einer eingebetteten Vorschau), bleibt alles im Arbeitsspeicher
 * und die App funktioniert trotzdem, nur ohne Speichern.
 */
import Dexie, { type Table } from 'dexie';
import type { StateStorage } from 'zustand/middleware';

interface KvRow {
  key: string;
  value: string;
}

class KvDb extends Dexie {
  kv!: Table<KvRow, string>;
  constructor() {
    super('taqifshalingo');
    this.version(1).stores({ kv: 'key' });
  }
}

let db: KvDb | null | undefined;
function getDb(): KvDb | null {
  if (db !== undefined) return db;
  try {
    db = typeof indexedDB === 'undefined' ? null : new KvDb();
  } catch {
    db = null;
  }
  return db;
}

function local(): Storage | null {
  try {
    const s = window.localStorage;
    s.setItem('__tq', '1');
    s.removeItem('__tq');
    return s;
  } catch {
    return null;
  }
}

const memory = new Map<string, string>();

/** Welcher Speicher funktioniert gerade? (für die Anzeige im Profil) */
export let storageMode: 'indexeddb' | 'localstorage' | 'memory' = 'memory';

export const appStorage: StateStorage = {
  async getItem(name) {
    const d = getDb();
    if (d) {
      try {
        const row = await d.kv.get(name);
        if (row) {
          storageMode = 'indexeddb';
          return row.value;
        }
      } catch {
        /* weiter mit localStorage */
      }
    }
    const l = local();
    if (l) {
      const v = l.getItem(name);
      if (v != null) {
        storageMode = 'localstorage';
        return v;
      }
    }
    return memory.get(name) ?? null;
  },
  async setItem(name, value) {
    memory.set(name, value);
    let saved = false;
    const d = getDb();
    if (d) {
      try {
        await d.kv.put({ key: name, value });
        storageMode = 'indexeddb';
        saved = true;
      } catch {
        /* weiter */
      }
    }
    const l = local();
    if (l) {
      try {
        l.setItem(name, value);
        if (!saved) storageMode = 'localstorage';
      } catch {
        /* voll oder gesperrt */
      }
    }
  },
  async removeItem(name) {
    memory.delete(name);
    try {
      await getDb()?.kv.delete(name);
    } catch {
      /* egal */
    }
    try {
      local()?.removeItem(name);
    } catch {
      /* egal */
    }
  },
};

/** Kleine synchrone Werte (z. B. Theme vor dem ersten Zeichnen) */
export function setLocal(key: string, value: string) {
  try {
    local()?.setItem(key, value);
  } catch {
    /* egal */
  }
}
