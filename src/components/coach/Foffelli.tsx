import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { motion, useReducedMotion, type TargetAndTransition, type Transition } from 'motion/react';
import { cn } from '@/lib/cn';
import bodyUrl from './art/body.webp';
import earLUrl from './art/ear-l.webp';
import earRUrl from './art/ear-r.webp';
import fullUrl from './art/full.webp';

/**
 * Coach Foffelli: die Französische Bulldogge aus dem Logo (Vorlage: docs/foffelli-vorlage.png).
 *
 * Das Bild ist in drei Ebenen geteilt (Körper, linkes und rechtes Ohr, siehe scripts/foffelli-art.py),
 * damit die Ohren wie bei einer echten Bulldogge zucken, sich aufstellen oder hängen können.
 * Augenlider und kleine Zeichen (Zzz, ?, Funkeln) liegen als einfache Formen darüber.
 *
 * - Unter 48 px oder mit „Bewegung reduzieren“: ruhiges Standbild.
 * - Bewegung nur, solange Foffelli im sichtbaren Bereich ist.
 */
export type FoffelliMood = 'happy' | 'thinking' | 'sad' | 'cheer' | 'sleep' | 'wave';

export function Foffelli({ mood = 'happy', size = 64, className }: { mood?: FoffelliMood; size?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const wantsMotion = !reduce && size >= 48;
  const visible = useVisible(ref, wantsMotion);
  const animated = wantsMotion && visible;
  // Anzeige-Klassen von außen (hidden, sm:block …) nicht mit inline-block überschreiben
  const display = /(^|\s)(hidden|block|inline-block|flex|grid)(\s|$)/.test(className ?? '') ? '' : 'inline-block';

  return (
    <span
      ref={ref}
      role="img"
      aria-label="Coach Foffelli"
      className={cn('relative shrink-0', display, ' select-none dark:[filter:drop-shadow(0_0_1.5px_rgba(255,236,242,0.55))]', className)}
      style={{ width: size, height: size }}
    >
      {size < 48 ? <StaticDog mood={mood} /> : <AnimatedDog mood={mood} animated={animated} size={size} />}
    </span>
  );
}

/** Kleine Größen (Logo, Pfad-Knopf): ein Bild, Stimmung nur über Neigung */
function StaticDog({ mood }: { mood: FoffelliMood }) {
  const tilt = mood === 'thinking' ? 6 : mood === 'sad' ? -5 : 0;
  return <img src={fullUrl} alt="" draggable={false} className="absolute inset-0 size-full" style={{ transform: `rotate(${tilt}deg)` }} />;
}

/* ------------------------------------------------------------------------------------------------ */

/** Drehpunkte der Ohren und Lage der Augen, in Prozent des Bildes */
const EAR_L_PIVOT = '35.5% 30.5%';
const EAR_R_PIVOT = '64.5% 30.5%';
const EYES = [
  { left: 36.4, top: 43.4 },
  { left: 63.3, top: 43.4 },
];
const FUR = '#3e3633';

interface Pose {
  /** ganze Figur */
  body: TargetAndTransition;
  bodyT: Transition;
  /** Ohren: Ruhewinkel (außen negativ links, positiv rechts = hängend) */
  earL: TargetAndTransition;
  earR: TargetAndTransition;
  earT: Transition;
  /** Lider: 0 offen, 1 zu */
  lids: 'blink' | 'closed' | 'half';
}

const loop = (duration: number, extra: Transition = {}): Transition => ({ duration, repeat: Infinity, ease: 'easeInOut', ...extra });

const POSES: Record<FoffelliMood, Pose> = {
  happy: {
    body: { y: ['0%', '-1.2%', '0%'], scaleY: [1, 1.012, 1] },
    bodyT: loop(3.2),
    // ein kurzes Ohrzucken alle paar Sekunden
    earL: { rotate: [0, 0, -9, 2, 0, 0] },
    earR: { rotate: [0, 0, 0, 0, 8, 0] },
    earT: loop(5.5, { times: [0, 0.5, 0.56, 0.62, 0.8, 0.88] }),
    lids: 'blink',
  },
  wave: {
    body: { rotate: [0, -5, 4, -3, 0, 0], y: ['0%', '-2%', '0%', '-1%', '0%', '0%'] },
    bodyT: loop(2.6, { times: [0, 0.15, 0.3, 0.45, 0.6, 1] }),
    earL: { rotate: [0, -12, 4, -8, 0, 0] },
    earR: { rotate: [0, 10, -4, 8, 0, 0] },
    earT: loop(2.6, { times: [0, 0.15, 0.3, 0.45, 0.6, 1] }),
    lids: 'blink',
  },
  cheer: {
    body: { y: ['0%', '-9%', '0%', '0%'], scaleY: [1, 1.04, 0.95, 1], scaleX: [1, 0.97, 1.04, 1] },
    bodyT: loop(1.1, { times: [0, 0.4, 0.75, 1] }),
    earL: { rotate: [0, 6, -10, 0] },
    earR: { rotate: [0, -6, 10, 0] },
    earT: loop(1.1, { times: [0, 0.4, 0.75, 1] }),
    lids: 'blink',
  },
  thinking: {
    body: { rotate: [7, 9, 7] },
    bodyT: loop(3.6),
    earL: { rotate: [0, 0, -6, 0, 0] },
    earR: { rotate: [10, 13, 10] },
    earT: loop(3.6),
    lids: 'blink',
  },
  sad: {
    body: { rotate: -4, y: '3%', scaleY: [0.985, 0.975, 0.985] },
    bodyT: loop(3.8),
    earL: { rotate: [-15, -17, -15] },
    earR: { rotate: [15, 17, 15] },
    earT: loop(3.8),
    lids: 'half',
  },
  sleep: {
    body: { y: '2%', scaleY: [0.98, 1.0, 0.98], rotate: -3 },
    bodyT: loop(4.2),
    earL: { rotate: [-10, -12, -10] },
    earR: { rotate: [10, 12, 10] },
    earT: loop(4.2),
    lids: 'closed',
  },
};

/** Standbild-Werte für jede Stimmung (erste Werte der Bewegung) */
function first(t: TargetAndTransition): TargetAndTransition {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(t)) out[k] = Array.isArray(v) ? v[0] : v;
  return out as TargetAndTransition;
}

const layer: CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%' };

function AnimatedDog({ mood, animated, size }: { mood: FoffelliMood; animated: boolean; size: number }) {
  const p = POSES[mood];
  const still = { duration: 0.35 };
  return (
    <>
      <motion.span style={{ ...layer, transformOrigin: '50% 95%' }} animate={animated ? p.body : first(p.body)} transition={animated ? p.bodyT : still}>
        <img src={bodyUrl} alt="" draggable={false} style={layer} />
        <motion.img
          src={earLUrl}
          alt=""
          draggable={false}
          style={{ ...layer, transformOrigin: EAR_L_PIVOT }}
          animate={animated ? p.earL : first(p.earL)}
          transition={animated ? p.earT : still}
        />
        <motion.img
          src={earRUrl}
          alt=""
          draggable={false}
          style={{ ...layer, transformOrigin: EAR_R_PIVOT }}
          animate={animated ? p.earR : first(p.earR)}
          transition={animated ? p.earT : still}
        />
        {EYES.map((e, i) => (
          <Lid key={i} left={e.left} top={e.top} mode={p.lids} animated={animated} />
        ))}
      </motion.span>
      {mood === 'sleep' && <Zzz animated={animated} size={size} />}
      {mood === 'thinking' && <Mark animated={animated} size={size} />}
      {mood === 'cheer' && <Sparkles animated={animated} />}
    </>
  );
}

/** Augenlid: Fellfarbe, schließt von oben; „zu“ mit Lidstrich */
function Lid({ left, top, mode, animated }: { left: number; top: number; mode: Pose['lids']; animated: boolean }) {
  const box: CSSProperties = {
    position: 'absolute',
    left: `${left}%`,
    top: `${top}%`,
    width: '8.8%',
    height: '8.2%',
    transform: 'translate(-50%, -50%)',
    borderRadius: '50%',
    overflow: 'hidden',
    pointerEvents: 'none',
  };
  if (mode === 'closed') {
    return (
      <span style={{ ...box, background: FUR }}>
        <svg viewBox="0 0 20 20" style={{ position: 'absolute', inset: 0 }}>
          <path d="M3 10.5 Q10 15.5 17 10.5" fill="none" stroke="#14100f" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </span>
    );
  }
  const half = mode === 'half';
  return (
    <span style={box}>
      <motion.span
        style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '100%', background: FUR, transformOrigin: '50% 0%', borderBottom: '1.5px solid #14100f' }}
        initial={{ scaleY: half ? 0.38 : 0 }}
        animate={
          animated
            ? { scaleY: half ? [0.38, 0.38, 1, 0.38] : [0, 0, 1, 0] }
            : { scaleY: half ? 0.38 : 0 }
        }
        transition={animated ? { duration: half ? 5 : 4.2, repeat: Infinity, times: [0, 0.92, 0.95, 1], ease: 'easeInOut' } : { duration: 0.2 }}
      />
    </span>
  );
}

function Zzz({ animated, size }: { animated: boolean; size: number }) {
  const fs = Math.max(11, size * 0.16);
  return (
    <span aria-hidden className="pointer-events-none absolute font-extrabold text-frost" style={{ right: '-4%', top: '2%', fontSize: fs, lineHeight: 1 }}>
      {['z', 'z', 'Z'].map((z, i) => (
        <motion.span
          key={i}
          className="absolute"
          style={{ right: i * fs * 0.45, top: -i * fs * 0.55, fontSize: fs * (0.7 + i * 0.2) }}
          initial={{ opacity: animated ? 0 : 1 }}
          animate={animated ? { opacity: [0, 1, 0], y: [4, -6, -12] } : { opacity: 1 }}
          transition={animated ? { duration: 3, repeat: Infinity, delay: i * 0.6, ease: 'easeOut' } : undefined}
        >
          {z}
        </motion.span>
      ))}
    </span>
  );
}

function Mark({ animated, size }: { animated: boolean; size: number }) {
  return (
    <motion.span
      aria-hidden
      className="pointer-events-none absolute grid place-items-center rounded-full bg-gold font-extrabold text-white shadow-sm"
      style={{ right: '-8%', top: '-4%', width: size * 0.22, height: size * 0.22, fontSize: size * 0.15 }}
      animate={animated ? { y: [0, -3, 0], rotate: [0, 8, 0] } : undefined}
      transition={animated ? loop(2.4) : undefined}
    >
      ?
    </motion.span>
  );
}

const SPARKS = [
  { left: '6%', top: '22%', s: 0.11, d: 0 },
  { left: '86%', top: '14%', s: 0.13, d: 0.35 },
  { left: '90%', top: '52%', s: 0.08, d: 0.7 },
  { left: '2%', top: '58%', s: 0.08, d: 0.5 },
];

function Sparkles({ animated }: { animated: boolean }) {
  return (
    <>
      {SPARKS.map((s, i) => (
        <motion.svg
          key={i}
          aria-hidden
          viewBox="0 0 20 20"
          className="pointer-events-none absolute text-gold"
          style={{ left: s.left, top: s.top, width: `${s.s * 100}%`, height: `${s.s * 100}%` }}
          initial={{ scale: animated ? 0 : 1 }}
          animate={animated ? { scale: [0, 1, 0], rotate: [0, 45, 90] } : { scale: 1 }}
          transition={animated ? { duration: 1.4, repeat: Infinity, delay: s.d } : undefined}
        >
          <path d="M10 0 L12.2 7.8 L20 10 L12.2 12.2 L10 20 L7.8 12.2 L0 10 L7.8 7.8 Z" fill="currentColor" />
        </motion.svg>
      ))}
    </>
  );
}

/** true, solange das Element im Viewport ist. Ohne IntersectionObserver (Tests, alte Browser): false. */
function useVisible(ref: RefObject<Element | null>, enabled: boolean) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el || typeof IntersectionObserver === 'undefined') {
      setVisible(false);
      return;
    }
    const io = new IntersectionObserver(([entry]) => setVisible(entry?.isIntersecting ?? false));
    io.observe(el);
    return () => io.disconnect();
  }, [ref, enabled]);
  return visible;
}
