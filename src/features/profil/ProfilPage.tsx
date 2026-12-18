/**
 * Reiter Profil: Kopf, Statistik mit Serie, Abzeichen, Einstellungen, Sicherung, Versionen, Inhalte, Über, Zurücksetzen.
 * /profil/:section springt zu einem Abschnitt (einstellungen | abzeichen | versionen | sicherung | …).
 * iPhone: eine Spalte mit Sprungleiste oben. Desktop: Sprungleiste links (mitlaufend), Inhalt rechts.
 */
import { useEffect, useState, type MouseEvent } from 'react';
import { Link, useParams } from 'react-router';
import { useReducedMotion } from 'motion/react';
import {
  Award,
  ChartColumn,
  HardDrive,
  History,
  Info,
  Library,
  SlidersHorizontal,
  TriangleAlert,
  type LucideIcon,
} from 'lucide-react';
import { useApp } from '@/state/store';
import { Foffelli } from '@/components/coach/Foffelli';
import { DialectTag, dialectText } from '@/components/DialectTag';
import { DIALECT_LABEL } from '@/content';
import { cn } from '@/lib/cn';
import { StatsSection } from './StatsSection';
import { BadgesSection } from './BadgesSection';
import { SettingsSection } from './SettingsSection';
import { BackupSection } from './BackupSection';
import { VersionsSection } from './VersionsSection';
import { AboutSection, ContentSection, DangerZone } from './MoreSections';
import { formatLongDate } from './stats';
import { resolveSection, type SectionId } from './sections';

const NAV: { id: SectionId; label: string; icon: LucideIcon }[] = [
  { id: 'statistik', label: 'Statistik', icon: ChartColumn },
  { id: 'abzeichen', label: 'Abzeichen', icon: Award },
  { id: 'einstellungen', label: 'Einstellungen', icon: SlidersHorizontal },
  { id: 'sicherung', label: 'Sicherung', icon: HardDrive },
  { id: 'versionen', label: 'Versionen', icon: History },
  { id: 'inhalte', label: 'Inhalte', icon: Library },
  { id: 'ueber', label: 'Über die App', icon: Info },
  { id: 'gefahrenzone', label: 'Zurücksetzen', icon: TriangleAlert },
];

const NAV_IDS = NAV.map((n) => n.id);

function scrollToSection(id: string, smooth: boolean) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  document.getElementById(`${id}-titel`)?.focus({ preventScroll: true });
}

/** Welcher Abschnitt ist gerade oben im Bild? (für die Markierung in der Sprungleiste) */
function useActiveSection(ids: SectionId[]): SectionId {
  const [active, setActive] = useState<SectionId>(ids[0]);
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const els = ids.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    const visible = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) visible.set(e.target.id, e.isIntersecting);
        const first = ids.find((id) => visible.get(id));
        if (first) setActive(first);
      },
      { rootMargin: '-20% 0px -70% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids]);
  return active;
}

export function ProfilPage() {
  const { section } = useParams();
  const reduce = useReducedMotion();
  const active = useActiveSection(NAV_IDS);

  // Direkt zu einem Abschnitt springen (nachdem der App-Rahmen nach oben gescrollt hat)
  useEffect(() => {
    const id = resolveSection(section);
    if (!id) return;
    const t = window.setTimeout(() => scrollToSection(id, false), 60);
    return () => window.clearTimeout(t);
  }, [section]);

  const jump = (e: MouseEvent, id: string) => {
    e.preventDefault();
    scrollToSection(id, !reduce);
  };

  return (
    <div>
      <ProfileHeader />
      <div className="lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10">
        <nav aria-label="Abschnitte im Profil" className="-mx-4 mb-8 sm:mx-0 lg:mb-0">
          <ul className="scrollbar-none flex gap-2 overflow-x-auto px-4 pb-1 sm:flex-wrap sm:px-0 lg:sticky lg:top-[calc(env(safe-area-inset-top)+96px)] lg:flex-col lg:gap-0.5 lg:overflow-visible">
            {NAV.map(({ id, label, icon: Icon }) => {
              const current = active === id;
              return (
                <li key={id} className="shrink-0">
                  <Link
                    to={`/profil/${id}`}
                    onClick={(e) => jump(e, id)}
                    aria-current={current ? 'location' : undefined}
                    className={cn(
                      'flex h-11 items-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-bold transition-colors duration-150 lg:rounded-xl lg:px-3',
                      'border border-line bg-surface text-ink-2 hover:text-ink lg:border-transparent',
                      current
                        ? 'lg:bg-brand-soft lg:text-brand-soft-ink'
                        : 'lg:bg-transparent lg:hover:bg-surface-2',
                      id === 'gefahrenzone' && 'lg:mt-3',
                    )}
                  >
                    <Icon size={17} strokeWidth={2} aria-hidden className="hidden shrink-0 lg:block" />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex min-w-0 flex-col gap-12 sm:gap-14">
          <StatsSection />
          <BadgesSection />
          <SettingsSection />
          <BackupSection />
          <VersionsSection />
          <ContentSection />
          <AboutSection />
          <DangerZone />
        </div>
      </div>
    </div>
  );
}

/** Kopf: Foffelli, „Dein Profil“, dabei seit, abgefragte Form */
function ProfileHeader() {
  const firstUse = useApp((s) => s.firstUse);
  const dialect = useApp((s) => s.settings.dialect);
  return (
    <header className="mb-8 flex items-center gap-4 sm:mb-10 sm:gap-6">
      <span className="grid h-[76px] w-[76px] shrink-0 place-items-center rounded-[22px] bg-brand-soft sm:h-[104px] sm:w-[104px] sm:rounded-[28px]">
        <Foffelli mood="happy" size={60} className="sm:hidden" />
        <Foffelli mood="happy" size={84} className="hidden sm:block" />
      </span>
      <div className="min-w-0">
        <h1 className="text-[34px] font-extrabold leading-[1.05] tracking-[-0.03em] text-ink sm:text-[52px]">Dein Profil</h1>
        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] text-ink-2 sm:text-[17px]">
          <span>{firstUse ? `Dabei seit ${formatLongDate(firstUse)}` : 'Neu dabei'}</span>
          <span aria-hidden className="text-line-strong">
            ·
          </span>
          <span className="inline-flex items-center gap-1.5">
            Du lernst
            <DialectTag d={dialect} />
            <span className={cn('font-bold', dialectText(dialect))}>{DIALECT_LABEL[dialect]}</span>
          </span>
        </p>
      </div>
    </header>
  );
}
