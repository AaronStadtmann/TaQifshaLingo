import { useEffect } from 'react';
import { useApp } from '@/state/store';
import { setLocal } from '@/state/storage';

/** Setzt data-theme auf <html> (hell / dunkel / wie das System) */
export function useThemeEffect() {
  const theme = useApp((s) => s.settings.theme);
  useEffect(() => {
    setLocal('taqifshalingo-theme', theme);
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && mq.matches);
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
      document.querySelector('meta[name="theme-color"]:not([media])')?.setAttribute('content', dark ? '#120D10' : '#FBF9FA');
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme]);
}
