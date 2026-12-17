import { useId, useRef, type ReactNode } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { ART, sparklePath } from '@/components/illustrations/palette';

/**
 * Coach Foffelli: die Katze aus dem TaqifshaLingo-Logo.
 * Weinrot (var(--brand)) mit weißer Blesse über Stirn und Nase, weißem Latz und weißen Pfoten,
 * spitzen Ohren mit rosa Innenseite. Sitzt leicht seitlich: Kopf zum Betrachter, Körper nach rechts.
 *
 * - Farben über Tokens (Dark Mode: heller Rand um die Silhouette, damit sie auf dunklem Grund lesbar bleibt).
 * - Unter 44 px fallen feine Details weg (Schnurrhaare, Funkeln).
 * - Ab 48 px eine ruhige Leerlauf-Bewegung (Blinzeln, Schwanz, Winken), nur ohne „Bewegung reduzieren“
 *   und nur, solange Foffelli sichtbar ist.
 */
export type FoffelliMood = 'happy' | 'thinking' | 'sad' | 'cheer' | 'sleep' | 'wave';

export function Foffelli({ mood = 'happy', size = 64, className }: { mood?: FoffelliMood; size?: number; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const reduce = useReducedMotion();
  const inView = useInView(ref);
  const animated = !reduce && size >= 48 && inView;
  return (
    <svg ref={ref} viewBox="0 0 100 100" width={size} height={size} className={className} role="img" aria-label="Coach Foffelli">
      <FoffelliArt mood={mood} detail={size >= 44} animated={animated} />
    </svg>
  );
}

/* ------------------------------------------------------------------------------------------------ */

const BRAND = 'var(--brand)';
const DEEP = 'var(--brand-deep)';
const INK = 'var(--brand-ink)';
const WHITE = '#FFFFFF';
/** Rand um die Silhouette: im Light Mode unsichtbar, im Dark Mode helles Rosé */
const RIM_CLASS = 'stroke-transparent dark:stroke-brand-ink/70';
const RIM = 3.6;

type Arm = 'down' | 'up' | 'chin' | 'wave';
type Eyes = 'open' | 'arc' | 'closed';
type Mouth = 'smile' | 'open' | 'frown' | 'wry' | 'tiny';

interface Pose {
  /** linke (vom Betrachter aus) und rechte Vorderpfote */
  armL: Arm;
  armR: Arm;
  eyes: Eyes;
  /** Blickrichtung der Pupillen */
  look: [number, number];
  mouth: Mouth;
  /** Kopfneigung in Grad (um den Hals) und Absenken */
  tilt: number;
  drop: number;
  /** Ohren nach außen drehen (hängende Ohren) */
  ears: number;
  /** hochgezogene, traurige Lider */
  sadLids?: boolean;
  blush?: boolean;
}

const POSES: Record<FoffelliMood, Pose> = {
  happy: { armL: 'down', armR: 'down', eyes: 'open', look: [0, 0.4], mouth: 'smile', tilt: 0, drop: 0, ears: 0, blush: true },
  thinking: { armL: 'chin', armR: 'down', eyes: 'open', look: [1.5, -1.9], mouth: 'wry', tilt: 6, drop: 0, ears: 0 },
  sad: { armL: 'down', armR: 'down', eyes: 'open', look: [0, 1.3], mouth: 'frown', tilt: -3, drop: 2, ears: 24, sadLids: true },
  cheer: { armL: 'up', armR: 'up', eyes: 'arc', look: [0, 0], mouth: 'open', tilt: 0, drop: -1, ears: -4, blush: true },
  sleep: { armL: 'down', armR: 'down', eyes: 'closed', look: [0, 0], mouth: 'tiny', tilt: 8, drop: 2, ears: 10 },
  wave: { armL: 'down', armR: 'wave', eyes: 'open', look: [0, 0.4], mouth: 'open', tilt: -4, drop: 0, ears: 0, blush: true },
};

/* Formen (viewBox 0 0 100 100) */
const HEAD = 'M40 16 C54.5 16 64.5 24.5 65.3 36.5 C66 46.5 61 55 52 58.4 C47 60.3 33 60.3 28 58.4 C19 55 14 46.5 14.7 36.5 C15.5 24.5 25.5 16 40 16 Z';
const EAR_L = 'M17 32 L18.6 7.4 Q19.2 4.4 21.8 6 L37.5 18.6 Z';
const EAR_R = 'M63 32 L61.4 7.4 Q60.8 4.4 58.2 6 L42.5 18.6 Z';
const EAR_L_IN = 'M21.6 25.5 L22 11.8 L31.4 19.6 Z';
const EAR_R_IN = 'M58.4 25.5 L58 11.8 L48.6 19.6 Z';
const BLAZE =
  'M38.2 16.4 Q40 15.6 41.8 16.4 L44.9 37 C50.6 39 56.2 43.6 56.2 49.6 C56.2 55.6 49.6 59.4 40 59.4 C30.4 59.4 23.8 55.6 23.8 49.6 C23.8 43.6 29.4 39 35.1 37 Z';
const BODY = 'M27 55 C20.5 65 20.5 81 22.5 91 Q23.5 95.6 29 95.6 L84 95.6 C93 95.6 96.2 87.5 94.8 79 C93 67.5 81 58.5 62 57 Z';
const HAUNCH = 'M55 95.4 C53 80 60.5 67.6 74 67 C86.5 66.4 93.6 76 92.6 86.5 C92 92.5 87.5 95.6 81 95.6 Z';
const HAUNCH_LINE = 'M55.6 93.5 C54 80.5 61 68.6 74 67.8';
const BIB = 'M30 57.5 C34.4 62.4 45.6 62.4 50 57.5 C52.4 66.5 49 76.5 40 82.5 C31 76.5 27.6 66.5 30 57.5 Z';
const TAIL = 'M89 91 C98.5 89.6 100.6 76 95.6 65';

/** Pfadverlauf der angehobenen Vorderbeine (als dicker Strich gezeichnet) und Lage der Pfote */
const ARMS: Record<Exclude<Arm, 'down'>, { L: { d: string; paw: [number, number] }; R: { d: string; paw: [number, number] } }> = {
  up: {
    L: { d: 'M31 71 C23 64 15.5 56 11 43.5', paw: [10.2, 41] },
    R: { d: 'M49 71 C57 64 64.5 56 69 43.5', paw: [69.8, 41] },
  },
  wave: {
    L: { d: 'M32 70 C23 65 16 56 12.6 42', paw: [11.8, 39.6] },
    R: { d: 'M48 70 C57 65 64 56 67.4 42', paw: [68.2, 39.6] },
  },
  chin: {
    L: { d: 'M26.5 84 C22.6 75.5 24.6 67 31.6 62.6', paw: [33.4, 61.4] },
    R: { d: 'M53.5 84 C57.4 75.5 55.4 67 48.4 62.6', paw: [46.6, 61.4] },
  },
};

const EYE_L: [number, number] = [29, 34.6];
const EYE_R: [number, number] = [51, 34.6];

export function FoffelliArt({ mood, detail = true, animated = false }: { mood: FoffelliMood; detail?: boolean; animated?: boolean }) {
  const p = POSES[mood];
  const legLDown = p.armL === 'down';
  const legRDown = p.armR === 'down';
  const headTransform = `rotate(${p.tilt} 40 60) translate(0 ${p.drop})`;
  const furId = `foffelli-fur-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {/* Fell-Fläche: Konturen der angehobenen Pfoten werden nur dort gezeichnet, wo sie vor dem Fell liegen */}
      <defs>
        <clipPath id={furId}>
          <path d={BODY} />
          <path d={HEAD} transform={headTransform} />
        </clipPath>
      </defs>
      {/* Schwanz (hinter dem Körper) */}
      <Sway on={animated && mood !== 'sleep'}>
        <path d={TAIL} fill="none" className={RIM_CLASS} strokeWidth={7.4 + RIM} />
        <path d={TAIL} fill="none" style={{ stroke: BRAND }} strokeWidth={7.4} />
      </Sway>

      {/* Körper: Rand, Fläche, Oberschenkel, Pfoten, Latz */}
      <g fill="none" className={RIM_CLASS} strokeWidth={RIM}>
        <path d={BODY} />
      </g>
      <path d={BODY} style={{ fill: BRAND }} />
      <path d={HAUNCH} style={{ fill: BRAND }} />
      <path d={HAUNCH_LINE} fill="none" style={{ stroke: DEEP }} strokeWidth={1.6} strokeOpacity={0.55} />
      <ellipse cx={63} cy={93.2} rx={6.6} ry={3.4} fill={WHITE} />
      <path d={BIB} fill={WHITE} />
      {legLDown && <ellipse cx={31} cy={92.6} rx={6.4} ry={3.6} fill={WHITE} />}
      {legRDown && <ellipse cx={47} cy={92.6} rx={6.4} ry={3.6} fill={WHITE} />}
      {legLDown && legRDown && <path d="M39 85 V91.5" style={{ stroke: DEEP }} strokeWidth={1.5} strokeOpacity={0.5} />}

      {/* Kopf mit Ohren und Gesicht */}
      <g transform={headTransform}>
        <path d={HEAD} fill="none" className={RIM_CLASS} strokeWidth={RIM} />
        <Ear d={EAR_L} inner={EAR_L_IN} rotate={-p.ears} origin="24 28" />
        <Ear d={EAR_R} inner={EAR_R_IN} rotate={p.ears} origin="56 28" />
        <path d={HEAD} style={{ fill: BRAND }} />
        {detail && <path d="M15.4 44 L11.6 47.6 L16.8 49.4 Z M64.6 44 L68.4 47.6 L63.2 49.4 Z" style={{ fill: BRAND }} />}
        <path d={BLAZE} fill={WHITE} />
        {p.blush && detail && (
          <g fill={ART.rose} opacity={0.5}>
            <ellipse cx={21} cy={44} rx={3.2} ry={1.9} />
            <ellipse cx={59} cy={44} rx={3.2} ry={1.9} />
          </g>
        )}
        <FaceEyes p={p} animated={animated} />
        {/* Nase und Mund */}
        <path d="M36.8 43.4 Q40 42.5 43.2 43.4 Q42.8 45.6 40 46.9 Q37.2 45.6 36.8 43.4 Z" fill={ART.rose} />
        <Mouth kind={p.mouth} />
        {detail && (
          <g stroke={WHITE} strokeWidth={1.1} strokeOpacity={0.85} fill="none">
            <path d="M23.4 47.4 L13.8 45.6 M23.6 50.8 L14.6 52.4" />
            <path d="M56.6 47.4 L66.2 45.6 M56.4 50.8 L65.4 52.4" />
          </g>
        )}
      </g>

      {/* angehobene Vorderpfoten (vor dem Kopf) */}
      {!legLDown && <RaisedArm arm={ARMS[p.armL as Exclude<Arm, 'down'>].L} clip={furId} detail={detail} />}
      {!legRDown && (
        <Waving on={animated && p.armR === 'wave'}>
          <RaisedArm arm={ARMS[p.armR as Exclude<Arm, 'down'>].R} clip={furId} detail={detail} />
        </Waving>
      )}

      {/* Extras */}
      {mood === 'sleep' && <Zzz animated={animated} detail={detail} />}
      {mood === 'cheer' && detail && (
        <g fill={ART.gold}>
          <path d={sparklePath(86, 20, 6)} />
          <path d={sparklePath(91, 33, 3.2)} />
        </g>
      )}
    </g>
  );
}

function Ear({ d, inner, rotate, origin }: { d: string; inner: string; rotate: number; origin: string }) {
  return (
    <g transform={rotate ? `rotate(${rotate} ${origin})` : undefined}>
      <path d={d} fill="none" className={RIM_CLASS} strokeWidth={RIM} />
      <path d={d} style={{ fill: BRAND }} />
      <path d={inner} fill={ART.rose} stroke={ART.rose} strokeWidth={1.6} />
    </g>
  );
}

function FaceEyes({ p, animated }: { p: Pose; animated: boolean }) {
  if (p.eyes === 'arc') {
    return (
      <g fill="none" stroke={WHITE} strokeWidth={2.6}>
        <path d={`M${EYE_L[0] - 4.6} ${EYE_L[1] + 2} Q${EYE_L[0]} ${EYE_L[1] - 4.4} ${EYE_L[0] + 4.6} ${EYE_L[1] + 2}`} />
        <path d={`M${EYE_R[0] - 4.6} ${EYE_R[1] + 2} Q${EYE_R[0]} ${EYE_R[1] - 4.4} ${EYE_R[0] + 4.6} ${EYE_R[1] + 2}`} />
      </g>
    );
  }
  if (p.eyes === 'closed') {
    return (
      <g fill="none" stroke={WHITE} strokeWidth={2.4}>
        <path d={`M${EYE_L[0] - 4.4} ${EYE_L[1] + 0.6} Q${EYE_L[0]} ${EYE_L[1] + 4.2} ${EYE_L[0] + 4.4} ${EYE_L[1] + 0.6}`} />
        <path d={`M${EYE_R[0] - 4.4} ${EYE_R[1] + 0.6} Q${EYE_R[0]} ${EYE_R[1] + 4.2} ${EYE_R[0] + 4.4} ${EYE_R[1] + 0.6}`} />
      </g>
    );
  }
  const [lx, ly] = p.look;
  const eye = ([cx, cy]: [number, number]) => (
    <g>
      <ellipse cx={cx} cy={cy} rx={5.3} ry={5.9} fill={WHITE} />
      <ellipse cx={cx + lx} cy={cy + ly} rx={3.4} ry={4.2} style={{ fill: DEEP }} />
      <circle cx={cx + lx + 1.3} cy={cy + ly - 1.7} r={1.25} fill={WHITE} />
    </g>
  );
  return (
    <>
      <Blink on={animated}>
        {eye(EYE_L)}
        {eye(EYE_R)}
      </Blink>
      {p.sadLids && (
        <g style={{ fill: BRAND, stroke: DEEP }} strokeWidth={1.2}>
          {/* Lider: außen tiefer, innen höher = mitfühlender Blick */}
          <path d={`M${EYE_L[0] - 6.5} ${EYE_L[1] - 7} H${EYE_L[0] + 6.5} V${EYE_L[1] - 4.6} L${EYE_L[0] - 6.5} ${EYE_L[1] - 0.6} Z`} strokeWidth={0} />
          <path d={`M${EYE_R[0] - 6.5} ${EYE_R[1] - 7} H${EYE_R[0] + 6.5} V${EYE_R[1] - 0.6} L${EYE_R[0] - 6.5} ${EYE_R[1] - 4.6} Z`} strokeWidth={0} />
        </g>
      )}
    </>
  );
}

function Mouth({ kind }: { kind: Mouth }) {
  const s = { stroke: DEEP };
  switch (kind) {
    case 'smile':
      return <path d="M40 46.9 V48.7 M35.6 48.2 Q37.8 51.6 40 48.7 Q42.2 51.6 44.4 48.2" fill="none" style={s} strokeWidth={1.6} />;
    case 'open':
      return (
        <g>
          <path d="M40 46.9 V48.4" fill="none" style={s} strokeWidth={1.6} />
          <path d="M35.4 48.4 Q40 50.2 44.6 48.4 Q43.8 55.4 40 55.4 Q36.2 55.4 35.4 48.4 Z" style={{ fill: DEEP, stroke: DEEP }} strokeWidth={1} />
          <path d="M37.4 53.4 Q40 51.4 42.6 53.4 Q41.8 55 40 55 Q38.2 55 37.4 53.4 Z" fill={ART.rose} />
        </g>
      );
    case 'frown':
      return <path d="M40 46.9 V48.6 M36 52 Q40 48.6 44 52" fill="none" style={s} strokeWidth={1.6} />;
    case 'wry':
      return <path d="M40 46.9 V48.8 M36.6 50 Q40.2 51.8 43.8 49.2" fill="none" style={s} strokeWidth={1.6} />;
    case 'tiny':
      return <path d="M40 46.9 V48.4 M37.8 49.6 Q40 51 42.2 49.6" fill="none" style={s} strokeWidth={1.5} />;
  }
}

function RaisedArm({ arm, clip, detail }: { arm: { d: string; paw: [number, number] }; clip: string; detail: boolean }) {
  const [px, py] = arm.paw;
  return (
    <g>
      <path d={arm.d} fill="none" className={RIM_CLASS} strokeWidth={10 + RIM} />
      <path d={arm.d} fill="none" style={{ stroke: DEEP }} strokeWidth={12} clipPath={`url(#${clip})`} />
      <path d={arm.d} fill="none" style={{ stroke: BRAND }} strokeWidth={10} />
      {/* Pfote mit rosa Ballen */}
      <circle cx={px} cy={py} r={5.7} fill={WHITE} style={{ stroke: DEEP }} strokeWidth={1.1} />
      {detail && (
        <g fill={ART.rose}>
          <ellipse cx={px} cy={py + 1.3} rx={2.2} ry={1.7} />
          <circle cx={px - 2.6} cy={py - 1.9} r={0.95} />
          <circle cx={px} cy={py - 3} r={0.95} />
          <circle cx={px + 2.6} cy={py - 1.9} r={0.95} />
        </g>
      )}
    </g>
  );
}

function Zzz({ animated, detail }: { animated: boolean; detail: boolean }) {
  const z = (
    <g fill="none" style={{ stroke: INK }} strokeWidth={detail ? 2.4 : 3.4}>
      <path d="M74 22 H82.5 L74 31 H82.5" />
      {detail && <path d="M86.5 8 H92 L86.5 14 H92" strokeWidth={2} />}
    </g>
  );
  if (!animated) return z;
  return (
    <motion.g animate={{ opacity: [0.55, 1, 0.55], y: [0, -2.5, 0] }} transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}>
      {z}
    </motion.g>
  );
}

/* Leerlauf-Bewegungen: nur, wenn `on` true ist (sonst statische Gruppe) */
function Blink({ on, children }: { on: boolean; children: ReactNode }) {
  if (!on) return <g>{children}</g>;
  return (
    <motion.g
      animate={{ scaleY: [1, 1, 0.1, 1] }}
      transition={{ duration: 5.2, times: [0, 0.94, 0.97, 1], repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
    >
      {children}
    </motion.g>
  );
}

function Sway({ on, children }: { on: boolean; children: ReactNode }) {
  if (!on) return <g>{children}</g>;
  return (
    <motion.g
      style={{ originX: 0.1, originY: 1 }}
      animate={{ rotate: [0, 9, 0, 0] }}
      transition={{ duration: 3.4, times: [0, 0.18, 0.4, 1], repeat: Infinity, ease: 'easeInOut' }}
    >
      {children}
    </motion.g>
  );
}

function Waving({ on, children }: { on: boolean; children: ReactNode }) {
  if (!on) return <g>{children}</g>;
  return (
    <motion.g
      style={{ originX: 0.05, originY: 1 }}
      animate={{ rotate: [0, 12, -4, 12, 0, 0] }}
      transition={{ duration: 2.6, times: [0, 0.14, 0.3, 0.46, 0.62, 1], repeat: Infinity, ease: 'easeInOut' }}
    >
      {children}
    </motion.g>
  );
}
