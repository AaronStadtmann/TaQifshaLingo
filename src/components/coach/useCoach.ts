import { useApp } from '@/state/store';

export type CoachMoment = 'new' | 'error' | 'end' | 'tip';

/** Darf Foffelli in diesem Moment sprechen? (Einstellung: aus · nur bei Fehlern · immer) */
export function useCoach() {
  const level = useApp((s) => s.settings.coach);
  const setSettings = useApp((s) => s.setSettings);
  return {
    level,
    enabled: level !== 'off',
    shouldSpeak: (m: CoachMoment) => (level === 'always' ? true : level === 'errors' ? m === 'error' : false),
    toggle: () => setSettings({ coach: level === 'off' ? 'always' : 'off' }),
    setLevel: (l: 'off' | 'errors' | 'always') => setSettings({ coach: l }),
  };
}
