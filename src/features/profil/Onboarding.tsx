/**
 * Willkommen beim ersten Start: Foffelli, Form, Tagesziel, Coach, Home-Bildschirm + Erinnerung.
 * Sichtbar, solange settings.onboardingDone false ist. Jede Wahl gilt sofort (setSettings),
 * „Überspringen“ oder Esc behält die Voreinstellungen.
 * Liegt außerhalb des Routers (App.tsx), deshalb keine Router-Hooks.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  Bell,
  Check,
  Laptop,
  MessageCircleHeart,
  Monitor,
  Share,
  Smartphone,
  SquarePlus,
  Timer,
  WifiOff,
  type LucideIcon,
} from 'lucide-react';
import type { DialectKey } from '@/content/schema';
import { useApp, type Settings } from '@/state/store';
import { Foffelli } from '@/components/coach/Foffelli';
import { CoachBubble } from '@/components/coach/CoachBubble';
import { DialectTag, dialectText } from '@/components/DialectTag';
import { Button } from '@/components/ui/Button';
import { Pill } from '@/components/ui/Pill';
import { cn } from '@/lib/cn';
import { Notice } from './parts';
import { currentPlatform, isInstalled, type Platform } from './install';

const STEPS = ['hallo', 'form', 'ziel', 'coach', 'app'] as const;
const LAST = STEPS.length - 1;

export function Onboarding() {
  const setSettings = useApp((s) => s.setSettings);
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const root = useRef<HTMLDivElement>(null);

  const finish = () => setSettings({ onboardingDone: true });
  const finishRef = useRef(finish);
  finishRef.current = finish;

  const go = (n: number) => {
    setDir(n > step ? 1 : -1);
    setStep(Math.max(0, Math.min(LAST, n)));
  };

  // Esc = überspringen, Tab bleibt im Willkommen, Seite dahinter scrollt nicht mit
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        finishRef.current();
      } else if (e.key === 'Tab') {
        trapFocus(e, root.current);
      }
    };
    document.addEventListener('keydown', onKey);
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = 'hidden';
    const prevFocus = document.activeElement as HTMLElement | null;
    return () => {
      document.removeEventListener('keydown', onKey);
      html.style.overflow = prevOverflow;
      prevFocus?.focus?.({ preventScroll: true });
    };
  }, []);

  const offset = reduce ? 0 : 28;
  const variants = {
    enter: (d: number) => ({ opacity: 0, x: d * offset }),
    center: { opacity: 1, x: 0 },
    exit: (d: number) => ({ opacity: 0, x: d * -offset }),
  };

  return (
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label="Willkommen bei TaqifshaLingo"
      className="fixed inset-0 z-[70] flex flex-col bg-bg pb-safe pt-safe"
    >
      <div className="mx-auto flex h-16 w-full max-w-[600px] shrink-0 items-center justify-between gap-4 px-4 sm:h-20 sm:px-6">
        <Dots step={step} />
        {step < LAST && (
          <Button variant="ghost" className="-mr-3" onClick={finish}>
            Überspringen
          </Button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto flex min-h-full w-full max-w-[600px] flex-col justify-center px-4 py-4 sm:px-6 sm:py-8">
          <AnimatePresence mode="wait" custom={dir} initial={false}>
            <motion.div
              key={step}
              custom={dir}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              {step === 0 && <StepHello />}
              {step === 1 && <StepForm />}
              {step === 2 && <StepGoal />}
              {step === 3 && <StepCoach />}
              {step === 4 && <StepApp />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-[600px] shrink-0 gap-3 px-4 pb-4 pt-3 sm:px-6 sm:pb-10">
        {step > 0 && (
          <Button variant="secondary" size="lg" className="px-5" onClick={() => go(step - 1)}>
            <ArrowLeft size={19} aria-hidden />
            Zurück
          </Button>
        )}
        <Button size="lg" block onClick={() => (step === LAST ? finish() : go(step + 1))}>
          {step === 0 ? 'Einrichten' : step === LAST ? 'Los geht’s' : 'Weiter'}
        </Button>
      </div>
    </div>
  );
}

function Dots({ step }: { step: number }) {
  return (
    <div className="flex items-center gap-1.5" aria-hidden>
      {STEPS.map((s, i) => (
        <span
          key={s}
          className={cn(
            'h-2 rounded-full transition-[width,background-color] duration-200',
            i === step ? 'w-7 bg-brand' : i < step ? 'w-2 bg-brand-soft-ink/45' : 'w-2 bg-line-strong',
          )}
        />
      ))}
    </div>
  );
}

/** Tab und Shift+Tab bleiben im Dialog */
function trapFocus(e: KeyboardEvent, root: HTMLElement | null) {
  if (!root) return;
  const items = Array.from(
    root.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), textarea, select, summary, [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((el) => el.getClientRects().length > 0 && !(el instanceof HTMLInputElement && el.type === 'radio' && !el.checked));
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  const active = document.activeElement;
  if (e.shiftKey && (active === first || !root.contains(active))) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && (active === last || !root.contains(active))) {
    e.preventDefault();
    first.focus();
  }
}

/** Überschrift eines Schritts: bekommt beim Erscheinen den Fokus, damit Bildschirmleser den neuen Schritt vorlesen */
function StepTitle({ index, children, lang }: { index: number; children: ReactNode; lang?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  return (
    <h2
      ref={ref}
      tabIndex={-1}
      className="text-[30px] font-extrabold leading-[1.08] tracking-[-0.03em] text-ink outline-none sm:text-[40px]"
    >
      <span className="sr-only">
        Schritt {index + 1} von {STEPS.length}:{' '}
      </span>
      <span lang={lang}>{children}</span>
    </h2>
  );
}

function Lead({ children }: { children: ReactNode }) {
  return <p className="mt-3 max-w-[52ch] text-[16px] leading-relaxed text-ink-2 sm:text-[17px]">{children}</p>;
}

/* ---------- 1. Hallo ---------- */

const PROMISES: { icon: LucideIcon; text: string }[] = [
  { icon: Timer, text: 'Lektionen von 3 bis 5 Minuten, passend für jede Pause.' },
  { icon: MessageCircleHeart, text: 'Fehler kosten nichts. Ich erkläre dir, was gemeint war.' },
  { icon: WifiOff, text: 'Ohne Konto und auch offline. Alles bleibt auf deinem Gerät.' },
];

function StepHello() {
  return (
    <div>
      <Foffelli mood="wave" size={112} className="-ml-2 mb-4 sm:size-[136px]" />
      <StepTitle index={0} lang="sq">
        Mirë se vjen!
      </StepTitle>
      <p className="mt-2 text-[18px] font-bold text-ink sm:text-[20px]">Willkommen! Ich bin Foffelli, dein Coach.</p>
      <Lead>
        Mit mir lernst du Albanisch, wie man es in Gjakova spricht, und siehst zu jedem Wort auch die Standard- und die
        Tosk-Form.
      </Lead>
      <ul className="mt-6 flex flex-col gap-3">
        {PROMISES.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-center gap-3 text-[15px] text-ink-2">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-surface-2 text-ink-2">
              <Icon size={20} strokeWidth={1.9} aria-hidden />
            </span>
            {text}
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-ink-3">Vier kurze Fragen, dann geht’s los.</p>
    </div>
  );
}

/* ---------- Auswahl-Karten ---------- */

const TONE = {
  gj: { card: 'border-gj bg-gj-soft', mark: 'bg-gj' },
  st: { card: 'border-st bg-st-soft', mark: 'bg-st' },
  brand: { card: 'border-brand-soft-ink bg-brand-soft', mark: 'bg-brand-soft-ink' },
} as const;

function OptionCard({
  name,
  value,
  checked,
  onChange,
  tone = 'brand',
  children,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  tone?: keyof typeof TONE;
  children: ReactNode;
}) {
  return (
    <label
      className={cn(
        'flex min-h-16 cursor-pointer items-center gap-4 rounded-[var(--radius-card)] border-2 px-4 py-3.5 transition-colors duration-150',
        'has-[:focus-visible]:outline has-[:focus-visible]:outline-[2.5px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gj',
        checked ? TONE[tone].card : 'border-line bg-surface hover:border-line-strong',
      )}
    >
      <input type="radio" className="sr-only" name={name} value={value} checked={checked} onChange={onChange} />
      <div className="min-w-0 flex-1">{children}</div>
      <span
        aria-hidden
        className={cn(
          'grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 transition-colors duration-150',
          checked ? cn('border-transparent text-bg', TONE[tone].mark) : 'border-line-strong',
        )}
      >
        {checked && <Check size={14} strokeWidth={3.2} />}
      </span>
    </label>
  );
}

function OptionList({ labelledBy, children }: { labelledBy: string; children: ReactNode }) {
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="mt-6 flex flex-col gap-3">
      {children}
    </div>
  );
}

/* ---------- 2. Form ---------- */

const FORMS: { d: DialectKey; name: string; text: string; example: string }[] = [
  { d: 'gj', name: 'Gjakova', text: 'Gegisch, wie man in Gjakova und im ganzen Kosovo spricht.', example: 'Qysh je?' },
  { d: 'st', name: 'Standard', text: 'Die Schriftsprache aus Schule, Zeitung und Ämtern.', example: 'Si je?' },
  { d: 'to', name: 'Tosk', text: 'So spricht man im Süden Albaniens.', example: 'Si je, mor?' },
];

function StepForm() {
  const dialect = useApp((s) => s.settings.dialect);
  const set = useApp((s) => s.setSettings);
  return (
    <div>
      <div id="onb-form">
        <StepTitle index={1}>Welche Form möchtest du lernen?</StepTitle>
      </div>
      <Lead>
        In dieser Form frage ich dich ab. Die anderen beiden siehst du immer klein darunter, und oben kannst du jederzeit
        umschalten.
      </Lead>
      <p className="mt-5 text-sm font-semibold text-ink-2">Dreimal „Wie geht’s?“:</p>
      <OptionList labelledBy="onb-form">
        {FORMS.map((f) => (
          <OptionCard
            key={f.d}
            name="onb-dialect"
            value={f.d}
            checked={dialect === f.d}
            onChange={() => set({ dialect: f.d })}
            tone={f.d === 'gj' ? 'gj' : 'st'}
          >
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <DialectTag d={f.d} solid={dialect === f.d} />
              <span className={cn('text-[17px] font-extrabold text-ink', f.d === 'to' && 'italic')}>{f.name}</span>
              {f.d === 'gj' && <Pill tone="gj">Empfohlen</Pill>}
            </div>
            <p className="mt-1 text-[14.5px] leading-snug text-ink-2">{f.text}</p>
            <p lang="sq" className={cn('mt-1.5 text-[22px] font-extrabold leading-tight', dialectText(f.d))}>
              {f.example}
            </p>
          </OptionCard>
        ))}
      </OptionList>
    </div>
  );
}

/* ---------- 3. Tagesziel ---------- */

const GOALS: { value: Settings['dailyGoal']; label: string; text: string }[] = [
  { value: 10, label: 'Locker', text: 'etwa 1 Lektion, rund 5 Minuten am Tag' },
  { value: 20, label: 'Normal', text: 'etwa 2 Lektionen, rund 10 Minuten am Tag' },
  { value: 50, label: 'Ehrgeizig', text: 'etwa 5 Lektionen, rund 20 Minuten am Tag' },
];

function StepGoal() {
  const goal = useApp((s) => s.settings.dailyGoal);
  const set = useApp((s) => s.setSettings);
  return (
    <div>
      <div id="onb-ziel">
        <StepTitle index={2}>Wie viel möchtest du am Tag üben?</StepTitle>
      </div>
      <Lead>
        Dein Tagesziel in Punkten (XP). Eine Lektion bringt 10 XP. Die Flamme zählt die Tage am Stück, an denen du dein
        Ziel schaffst.
      </Lead>
      <OptionList labelledBy="onb-ziel">
        {GOALS.map((g) => (
          <OptionCard
            key={g.value}
            name="onb-goal"
            value={String(g.value)}
            checked={goal === g.value}
            onChange={() => set({ dailyGoal: g.value })}
          >
            <div className="flex items-center gap-2.5">
              <span className="text-[17px] font-extrabold text-ink">{g.label}</span>
              <Pill tone="gold">{g.value} XP</Pill>
            </div>
            <p className="mt-0.5 text-[14.5px] text-ink-2">{g.text}</p>
          </OptionCard>
        ))}
      </OptionList>
      <p className="mt-4 text-sm text-ink-3">Du kannst das Ziel jederzeit im Profil ändern.</p>
    </div>
  );
}

/* ---------- 4. Coach ---------- */

const COACH: { value: Settings['coach']; label: string; text: string }[] = [
  { value: 'always', label: 'Immer', text: 'Bei neuen Wörtern, nach Fehlern und am Ende einer Lektion.' },
  { value: 'errors', label: 'Nur bei Fehlern', text: 'Ich melde mich nur, wenn etwas schiefging.' },
  { value: 'off', label: 'Aus', text: 'Ich halte mich raus. Im Profil kannst du mich wieder einschalten.' },
];

const COACH_PREVIEW: Record<Settings['coach'], { mood: 'happy' | 'thinking' | 'sleep'; text: string }> = {
  always: { mood: 'happy', text: '**Ani** (okay) sagt man im Kosovo ständig. In Tirana versteht man es, sagt es aber nicht.' },
  errors: { mood: 'thinking', text: 'Fast! **Si** ist Standard. In Gjakova fragt man **qysh** (wie).' },
  off: { mood: 'sleep', text: 'Alles klar, ich bin still.' },
};

function StepCoach() {
  const coach = useApp((s) => s.settings.coach);
  const set = useApp((s) => s.setSettings);
  const preview = COACH_PREVIEW[coach];
  return (
    <div>
      <div id="onb-coach">
        <StepTitle index={3}>Wann soll ich dir helfen?</StepTitle>
      </div>
      <Lead>
        Ich erkläre dir, wo und wie man ein Wort benutzt: unter Freunden, mit Älteren, im Amt. Nie mitten in einer
        Aufgabe.
      </Lead>
      <OptionList labelledBy="onb-coach">
        {COACH.map((c) => (
          <OptionCard key={c.value} name="onb-coach" value={c.value} checked={coach === c.value} onChange={() => set({ coach: c.value })}>
            <span className="text-[17px] font-extrabold text-ink">{c.label}</span>
            <p className="mt-0.5 text-[14.5px] leading-snug text-ink-2">{c.text}</p>
          </OptionCard>
        ))}
      </OptionList>
      <div className="mt-6 min-h-[84px]" aria-live="polite">
        <p className="sr-only">Beispiel:</p>
        <CoachBubble key={coach} text={preview.text} mood={preview.mood} title="So klinge ich" />
      </div>
    </div>
  );
}

/* ---------- 5. Home-Bildschirm + Erinnerung ---------- */

const INSTALL: Record<Exclude<Platform, 'other'>, { title: string; icon: LucideIcon; steps: ReactNode[] }> = {
  ios: {
    title: 'iPhone oder iPad (Safari)',
    icon: Smartphone,
    steps: [
      <>
        Tippe unten auf <Key icon={Share}>Teilen</Key>.
      </>,
      <>
        Wähle <Key icon={SquarePlus}>Zum Home-Bildschirm</Key> und tippe auf „Hinzufügen“.
      </>,
    ],
  },
  mac: {
    title: 'Mac (Safari)',
    icon: Laptop,
    steps: [
      <>
        Öffne oben das Menü <Key>Ablage</Key>.
      </>,
      <>
        Wähle <Key>Zum Dock hinzufügen</Key> und klicke auf „Hinzufügen“.
      </>,
    ],
  },
  windows: {
    title: 'Windows (Edge oder Chrome)',
    icon: Monitor,
    steps: [
      <>
        Klicke in der Adressleiste oder im Menü auf <Key>App installieren</Key>.
      </>,
      <>Bestätige mit „Installieren“.</>,
    ],
  },
};

function Key({ icon: Icon, children }: { icon?: LucideIcon; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-line-strong bg-surface px-1.5 py-px font-bold text-ink">
      {Icon && <Icon size={14} strokeWidth={2.2} aria-hidden />}
      {children}
    </span>
  );
}

function InstallCard({ p, open }: { p: Exclude<Platform, 'other'>; open?: boolean }) {
  const { title, icon: Icon, steps } = INSTALL[p];
  return (
    <div className={cn('rounded-[var(--radius-card)] border border-line bg-surface p-4', !open && 'bg-transparent')}>
      <h3 className="flex items-center gap-2 text-[15px] font-bold text-ink">
        <Icon size={18} aria-hidden className="text-ink-3" />
        {title}
      </h3>
      <ol className="mt-2.5 flex flex-col gap-2 text-[14.5px] leading-relaxed text-ink-2">
        {steps.map((s, i) => (
          <li key={i} className="flex gap-2.5">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-surface-2 text-[12px] font-extrabold text-ink-2 tabular">
              {i + 1}
            </span>
            <span className="min-w-0">{s}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function StepApp() {
  const time = useApp((s) => s.settings.reminderTime);
  const set = useApp((s) => s.setSettings);
  const [platform] = useState(currentPlatform);
  const [installed] = useState(isInstalled);
  const all: Exclude<Platform, 'other'>[] = ['ios', 'mac', 'windows'];
  const mine = platform === 'other' ? null : platform;
  const others = all.filter((p) => p !== mine);

  return (
    <div>
      <StepTitle index={4}>Hol mich auf den Home-Bildschirm</StepTitle>
      <Lead>Dann startet TaqifshaLingo wie eine echte App: ohne Browserleiste, mit einem Tipp und auch offline.</Lead>

      <div className="mt-6 flex flex-col gap-3">
        {installed ? (
          <Notice tone="ok" title="Läuft schon als App">
            Du hast TaqifshaLingo schon installiert. Hier ist nichts mehr zu tun.
          </Notice>
        ) : mine ? (
          <>
            <InstallCard p={mine} open />
            <details className="group rounded-[var(--radius-card)] border border-line">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 py-2.5 text-[15px] font-bold text-ink-2 hover:text-ink [&::-webkit-details-marker]:hidden">
                Andere Geräte
                <span aria-hidden className="text-ink-3 transition-transform group-open:rotate-45">
                  <SquarePlus size={18} />
                </span>
              </summary>
              <div className="flex flex-col gap-1 px-0 pb-1">
                {others.map((p) => (
                  <InstallCard key={p} p={p} />
                ))}
              </div>
            </details>
          </>
        ) : (
          all.map((p) => <InstallCard key={p} p={p} open />)
        )}
      </div>

      <div className="mt-6 rounded-[var(--radius-card)] border border-line bg-surface p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label htmlFor="onb-erinnerung" className="flex items-center gap-2 text-[15px] font-bold text-ink">
            <Bell size={18} aria-hidden className="text-ink-3" />
            Tägliche Erinnerung um
          </label>
          <input
            id="onb-erinnerung"
            type="time"
            value={time}
            onChange={(e) => e.target.value && set({ reminderTime: e.target.value })}
            aria-describedby="onb-erinnerung-hinweis"
            className="h-11 rounded-xl border border-line-strong bg-surface px-3 text-base font-bold text-ink tabular"
          />
        </div>
        <p id="onb-erinnerung-hinweis" className="mt-2 text-sm leading-snug text-ink-2">
          Echte Push-Nachrichten gehen ohne Server nicht. Die iPhone-App „Erinnerungen“ kann dich aber jeden Tag daran
          erinnern. Wie das geht, steht im Profil unter Einstellungen.
        </p>
      </div>
    </div>
  );
}
