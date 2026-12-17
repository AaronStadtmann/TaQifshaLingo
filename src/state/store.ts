/**
 * Zentraler App-Zustand (Zustand + persist).
 * Alles, was der Lernfortschritt ist, liegt hier und wird auf dem Gerät gespeichert.
 * Bei Updates der App bleibt der Fortschritt erhalten (Schlüssel und Felder nie umbenennen,
 * sondern über `migrate` umwandeln).
 */
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { DialectKey, Word } from '@/content/schema';
import { appStorage } from './storage';
import { dayKey, addDays, daysBetween, weekKey } from '@/lib/date';
import { newCard, review as srsReview, type Grade, type StoredCard } from './srs';
import { evaluateBadges } from './badges';

export const LESSONS_PER_UNIT = 5;
export const XP_PER_LESSON = 10;
export const XP_PERFECT_BONUS = 5;
export const FREEZE_COST = 100;
export const MAX_FREEZES = 2;

export type ThemeSetting = 'light' | 'dark' | 'system';
export type CoachLevel = 'off' | 'errors' | 'always';
export type AnswerMode = 'tiles' | 'mixed' | 'typing';

export interface Settings {
  theme: ThemeSetting;
  coach: CoachLevel;
  /** Welche Form wird abgefragt? */
  dialect: DialectKey;
  /** Tosk-Form immer zeigen oder nur auf Antippen */
  showTosk: 'always' | 'tap';
  /** Tagesziel in XP */
  dailyGoal: 10 | 20 | 50;
  /** Antworten aus Kacheln wählen, tippen oder gemischt */
  answerMode: AnswerMode;
  onboardingDone: boolean;
  /** Uhrzeit für die Erinnerung (nur Anzeige / Anleitung) */
  reminderTime: string;
}

export interface UnitProgress {
  /** wie viele der 5 Lektionen geschafft (0–5) */
  lessonsDone: number;
  /** Krone = Abschlusstest bestanden */
  crowned: boolean;
  /** per Einstufungstest übersprungen */
  skipped?: boolean;
  /** beste Genauigkeit im Abschlusstest (0–1) */
  bestAccuracy?: number;
  lastPlayed?: string;
}

export interface WordStat {
  seen: number;
  correct: number;
  wrong: number;
  lastSeen?: string;
  lastWrong?: string;
}

export interface DayLog {
  xp: number;
  lessons: number;
  answers: number;
  correct: number;
}

export interface StreakState {
  current: number;
  best: number;
  /** letzter Tag, an dem das Tagesziel erreicht wurde */
  lastGoalDay?: string;
  /** verfügbare Frostschutz-Tage */
  freezes: number;
  /** Tage, die ein Frostschutz gerettet hat */
  frozenDays: string[];
}

export type CustomWord = Word & { topicId: string; createdAt: string };

export interface WeeklyState {
  week: string;
  /** Fortschritt pro Herausforderungs-ID */
  progress: Record<string, number>;
  done: string[];
}

export interface Toast {
  id: number;
  kind: 'xp' | 'badge' | 'streak' | 'info';
  title: string;
  text?: string;
}

export interface AppState {
  settings: Settings;
  units: Record<string, UnitProgress>;
  wordStats: Record<string, WordStat>;
  srs: Record<string, StoredCard>;
  days: Record<string, DayLog>;
  streak: StreakState;
  xpTotal: number;
  xpSpent: number;
  badges: Record<string, string>;
  customWords: CustomWord[];
  gameBests: Record<string, number>;
  gamesPlayed: Record<string, number>;
  weekly: WeeklyState;
  readCards: string[];
  firstUse?: string;
  /** zuletzt gesehene App-Version (für „Was ist neu“) */
  lastSeenVersion?: string;

  /** nicht gespeichert: */
  hydrated: boolean;
  toasts: Toast[];

  // Einstellungen
  setSettings: (patch: Partial<Settings>) => void;

  // Lernen
  addXp: (amount: number, source?: string) => void;
  completeLesson: (topicId: string, lessonIndex: number, result: { total: number; mistakes: number; accuracy: number }) => number;
  skipToUnit: (topicIds: string[]) => void;
  recordAnswer: (wordId: string | undefined, correct: boolean) => void;
  introduceWords: (wordIds: string[]) => void;
  reviewCard: (wordId: string, grade: Grade) => void;
  markRead: (cardId: string) => void;

  // Streak
  checkStreak: () => void;
  buyFreeze: () => boolean;

  // Eigene Wörter
  addCustomWord: (w: Omit<CustomWord, 'createdAt'>) => void;
  updateCustomWord: (id: string, patch: Partial<CustomWord>) => void;
  removeCustomWord: (id: string) => void;

  // Spiele
  finishGame: (gameId: string, score: number, xp: number) => { newBest: boolean };
  addWeeklyProgress: (challengeId: string, amount: number, target: number) => void;

  // Abzeichen, Hinweise
  awardBadge: (id: string) => void;
  pushToast: (t: Omit<Toast, 'id'>) => void;
  dismissToast: (id: number) => void;

  // Sicherung
  exportBackup: () => string;
  importBackup: (json: string) => { ok: boolean; message: string };
  resetProgress: () => void;
  setLastSeenVersion: (v: string) => void;
}

export const defaultSettings: Settings = {
  theme: 'system',
  coach: 'always',
  dialect: 'gj',
  showTosk: 'tap',
  dailyGoal: 20,
  answerMode: 'mixed',
  onboardingDone: false,
  reminderTime: '19:00',
};

const emptyProgress = () => ({
  units: {} as Record<string, UnitProgress>,
  wordStats: {} as Record<string, WordStat>,
  srs: {} as Record<string, StoredCard>,
  days: {} as Record<string, DayLog>,
  streak: { current: 0, best: 0, freezes: 0, frozenDays: [] } as StreakState,
  xpTotal: 0,
  xpSpent: 0,
  badges: {} as Record<string, string>,
  customWords: [] as CustomWord[],
  gameBests: {} as Record<string, number>,
  gamesPlayed: {} as Record<string, number>,
  weekly: { week: weekKey(), progress: {}, done: [] } as WeeklyState,
  readCards: [] as string[],
});

const emptyDay = (): DayLog => ({ xp: 0, lessons: 0, answers: 0, correct: 0 });

let toastId = 1;

export const useApp = create<AppState>()(
  persist(
    (set, get) => {
      /** Nach jeder Änderung am Fortschritt: Abzeichen prüfen */
      const afterProgress = () => {
        const s = get();
        const fresh = evaluateBadges(s).filter((id) => !s.badges[id]);
        fresh.forEach((id) => get().awardBadge(id));
      };

      /** Streak aktualisieren, wenn heute das Ziel erreicht wurde */
      const updateStreakForToday = () => {
        const s = get();
        const today = dayKey();
        const log = s.days[today];
        if (!log || log.xp < s.settings.dailyGoal) return;
        if (s.streak.lastGoalDay === today) return;
        const last = s.streak.lastGoalDay;
        let current = 1;
        let freezes = s.streak.freezes;
        const frozenDays = [...s.streak.frozenDays];
        if (last) {
          const gap = daysBetween(last, today);
          if (gap === 1) current = s.streak.current + 1;
          else if (gap > 1 && gap - 1 <= freezes) {
            // verpasste Tage mit Frostschutz retten
            for (let i = 1; i < gap; i++) frozenDays.push(addDays(last, i));
            freezes -= gap - 1;
            current = s.streak.current + 1;
          }
        }
        set({
          streak: { current, best: Math.max(s.streak.best, current), lastGoalDay: today, freezes, frozenDays },
        });
        get().pushToast({
          kind: 'streak',
          title: current === 1 ? 'Tagesziel geschafft!' : `${current} Tage am Stück!`,
          text: current === 1 ? 'Deine Serie beginnt heute.' : 'Deine Flamme brennt weiter.',
        });
      };

      return {
        settings: defaultSettings,
        ...emptyProgress(),
        hydrated: false,
        toasts: [],

        setSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),

        addXp: (amount) => {
          if (amount <= 0) return;
          const today = dayKey();
          set((s) => {
            const d = s.days[today] ?? emptyDay();
            return {
              xpTotal: s.xpTotal + amount,
              days: { ...s.days, [today]: { ...d, xp: d.xp + amount } },
              firstUse: s.firstUse ?? today,
            };
          });
          updateStreakForToday();
          afterProgress();
        },

        completeLesson: (topicId, lessonIndex, result) => {
          const today = dayKey();
          const perfect = result.mistakes === 0;
          const xp = XP_PER_LESSON + (perfect ? XP_PERFECT_BONUS : 0);
          set((s) => {
            const u = s.units[topicId] ?? { lessonsDone: 0, crowned: false };
            const isFinal = lessonIndex === LESSONS_PER_UNIT - 1;
            const passed = !isFinal || result.accuracy >= 0.7;
            const lessonsDone = passed ? Math.max(u.lessonsDone, lessonIndex + 1) : u.lessonsDone;
            const d = s.days[today] ?? emptyDay();
            return {
              units: {
                ...s.units,
                [topicId]: {
                  ...u,
                  lessonsDone,
                  crowned: u.crowned || (isFinal && passed),
                  bestAccuracy: isFinal ? Math.max(u.bestAccuracy ?? 0, result.accuracy) : u.bestAccuracy,
                  lastPlayed: today,
                },
              },
              days: { ...s.days, [today]: { ...d, lessons: d.lessons + 1 } },
            };
          });
          get().addXp(xp, 'lesson');
          return xp;
        },

        skipToUnit: (topicIds) =>
          set((s) => {
            const units = { ...s.units };
            for (const id of topicIds) {
              const u = units[id] ?? { lessonsDone: 0, crowned: false };
              units[id] = { ...u, lessonsDone: LESSONS_PER_UNIT, crowned: true, skipped: true };
            }
            return { units };
          }),

        recordAnswer: (wordId, correct) => {
          const today = dayKey();
          set((s) => {
            const d = s.days[today] ?? emptyDay();
            const days = {
              ...s.days,
              [today]: { ...d, answers: d.answers + 1, correct: d.correct + (correct ? 1 : 0) },
            };
            if (!wordId) return { days };
            const w = s.wordStats[wordId] ?? { seen: 0, correct: 0, wrong: 0 };
            const now = new Date().toISOString();
            return {
              days,
              wordStats: {
                ...s.wordStats,
                [wordId]: {
                  seen: w.seen + 1,
                  correct: w.correct + (correct ? 1 : 0),
                  wrong: w.wrong + (correct ? 0 : 1),
                  lastSeen: now,
                  lastWrong: correct ? w.lastWrong : now,
                },
              },
            };
          });
        },

        introduceWords: (wordIds) =>
          set((s) => {
            const srs = { ...s.srs };
            let changed = false;
            for (const id of wordIds) {
              if (!srs[id]) {
                srs[id] = newCard();
                changed = true;
              }
            }
            return changed ? { srs } : {};
          }),

        reviewCard: (wordId, grade) => {
          set((s) => {
            const card = s.srs[wordId] ?? newCard();
            return { srs: { ...s.srs, [wordId]: srsReview(card, grade) } };
          });
          get().recordAnswer(wordId, grade >= 3);
          afterProgress();
        },

        markRead: (cardId) =>
          set((s) => (s.readCards.includes(cardId) ? {} : { readCards: [...s.readCards, cardId] })),

        checkStreak: () => {
          const s = get();
          const today = dayKey();
          // wöchentliche Herausforderung zurücksetzen
          if (s.weekly.week !== weekKey()) set({ weekly: { week: weekKey(), progress: {}, done: [] } });
          const last = s.streak.lastGoalDay;
          if (!last || s.streak.current === 0) return;
          const gap = daysBetween(last, today);
          if (gap <= 1) return;
          const missed = gap - 1;
          if (missed <= s.streak.freezes) {
            // Frostschutz deckt die verpassten Tage; der Streak bleibt stehen, bis heute das Ziel erreicht ist
            return;
          }
          set({ streak: { ...s.streak, current: 0 } });
        },

        buyFreeze: () => {
          const s = get();
          const available = s.xpTotal - s.xpSpent;
          if (available < FREEZE_COST || s.streak.freezes >= MAX_FREEZES) return false;
          set({ xpSpent: s.xpSpent + FREEZE_COST, streak: { ...s.streak, freezes: s.streak.freezes + 1 } });
          return true;
        },

        addCustomWord: (w) => {
          set((s) => ({ customWords: [...s.customWords, { ...w, createdAt: new Date().toISOString() }] }));
          afterProgress();
        },
        updateCustomWord: (id, patch) =>
          set((s) => ({ customWords: s.customWords.map((w) => (w.id === id ? { ...w, ...patch } : w)) })),
        removeCustomWord: (id) => set((s) => ({ customWords: s.customWords.filter((w) => w.id !== id) })),

        finishGame: (gameId, score, xp) => {
          const s = get();
          const prev = s.gameBests[gameId] ?? 0;
          const newBest = score > prev;
          set({
            gameBests: newBest ? { ...s.gameBests, [gameId]: score } : s.gameBests,
            gamesPlayed: { ...s.gamesPlayed, [gameId]: (s.gamesPlayed[gameId] ?? 0) + 1 },
          });
          if (xp > 0) get().addXp(xp, `game:${gameId}`);
          else afterProgress();
          return { newBest };
        },

        addWeeklyProgress: (challengeId, amount, target) => {
          const s = get();
          const weekly = s.weekly.week === weekKey() ? s.weekly : { week: weekKey(), progress: {}, done: [] };
          const value = (weekly.progress[challengeId] ?? 0) + amount;
          const done = weekly.done.includes(challengeId) || value < target ? weekly.done : [...weekly.done, challengeId];
          set({ weekly: { ...weekly, progress: { ...weekly.progress, [challengeId]: value }, done } });
          if (done !== weekly.done) {
            get().pushToast({ kind: 'badge', title: 'Wochen-Herausforderung geschafft!', text: '+30 XP' });
            get().addXp(30, 'weekly');
          }
        },

        awardBadge: (id) => {
          if (get().badges[id]) return;
          set((s) => ({ badges: { ...s.badges, [id]: new Date().toISOString() } }));
          import('./badges').then(({ BADGES }) => {
            const b = BADGES.find((x) => x.id === id);
            if (b) get().pushToast({ kind: 'badge', title: `Abzeichen: ${b.title}`, text: b.description });
          });
        },

        pushToast: (t) => {
          const id = toastId++;
          set((s) => ({ toasts: [...s.toasts.slice(-2), { ...t, id }] }));
          setTimeout(() => get().dismissToast(id), 4200);
        },
        dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

        exportBackup: () => {
          const s = get();
          const data = {
            app: 'TaqifshaLingo',
            format: 1,
            exportedAt: new Date().toISOString(),
            state: pickPersisted(s),
          };
          return JSON.stringify(data, null, 2);
        },

        importBackup: (json) => {
          try {
            const data = JSON.parse(json);
            if (data?.app !== 'TaqifshaLingo' || !data.state) {
              return { ok: false, message: 'Das ist keine TaqifshaLingo-Sicherung.' };
            }
            const base = emptyProgress();
            const st = data.state as Partial<AppState>;
            set({
              ...base,
              ...st,
              settings: { ...defaultSettings, ...(st.settings ?? {}) },
              streak: { ...base.streak, ...(st.streak ?? {}) },
            });
            return { ok: true, message: 'Sicherung geladen. Dein Fortschritt ist wieder da.' };
          } catch {
            return { ok: false, message: 'Die Datei konnte nicht gelesen werden.' };
          }
        },

        resetProgress: () => set({ ...emptyProgress(), settings: { ...get().settings } }),

        setLastSeenVersion: (v) => set({ lastSeenVersion: v }),
      };
    },
    {
      name: 'taqifshalingo-v1',
      version: 1,
      storage: createJSONStorage(() => appStorage),
      partialize: (s) => pickPersisted(s),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<AppState>;
        return {
          ...current,
          ...p,
          settings: { ...defaultSettings, ...(p.settings ?? {}) },
          streak: { ...current.streak, ...(p.streak ?? {}) },
          weekly: { ...current.weekly, ...(p.weekly ?? {}) },
        };
      },
      onRehydrateStorage: () => (state) => {
        useApp.setState({ hydrated: true });
        state?.checkStreak();
      },
    },
  ),
);

function pickPersisted(s: AppState) {
  return {
    settings: s.settings,
    units: s.units,
    wordStats: s.wordStats,
    srs: s.srs,
    days: s.days,
    streak: s.streak,
    xpTotal: s.xpTotal,
    xpSpent: s.xpSpent,
    badges: s.badges,
    customWords: s.customWords,
    gameBests: s.gameBests,
    gamesPlayed: s.gamesPlayed,
    weekly: s.weekly,
    readCards: s.readCards,
    firstUse: s.firstUse,
    lastSeenVersion: s.lastSeenVersion,
  };
}

/** Falls der Speicher nie antwortet: nach kurzer Zeit trotzdem starten */
if (typeof window !== 'undefined') {
  setTimeout(() => {
    if (!useApp.getState().hydrated) useApp.setState({ hydrated: true });
  }, 1500);
}
