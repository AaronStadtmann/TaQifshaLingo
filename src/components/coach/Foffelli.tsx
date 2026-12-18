import { useEffect, useId, useRef, useState, type ReactNode, type RefObject } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ART, sparklePath } from '@/components/illustrations/palette';

/**
 * Coach Foffelli: die Katze aus dem TaqifshaLingo-Logo.
 * Weinrot (var(--brand)) mit weißer Blesse über Stirn und Nase, weißem Latz und weißen Pfoten,
 * spitzen Ohren mit rosa Innenseite. Sitzt leicht seitlich: Kopf zum Betrachter, Körper nach rechts.
 *
 * - Farben über Tokens. Im Dark Mode bekommt die Silhouette einen hellen Rand, damit das dunklere
 *   Weinrot auf dunklem Grund lesbar bleibt.
 * - Unter 44 px fallen feine Details weg (Schnurrhaare, Bäckchen, Funkeln).
 * - Ab 48 px eine ruhige Leerlauf-Bewegung (Blinzeln, Schwanz, Winken, Atmen), nur ohne
 *   „Bewegung reduzieren“ und nur, solange Foffelli im sichtbaren Bereich ist.
 */
export type FoffelliMood = 'happy' | 'thinking' | 'sad' | 'cheer' | 'sleep' | 'wave';

export function Foffelli({ mood = 'happy', size = 64, className }: { mood?: FoffelliMood; size?: number; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const reduce = useReducedMotion();
  const wantsMotion = !reduce && size >= 48;
  const visible = useVisible(ref, wantsMotion);
  return (
    <svg ref={ref} viewBox="0 0 100 100" width={size} height={size} className={className} role="img" aria-label="Coach Foffelli">
      <FoffelliArt mood={mood} detail={size >= 44} animated={wantsMotion && visible} />
    </svg>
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
  thinking: { armL: 'chin', armR: 'down', eyes: 'open', look: [1.6, -2], mouth: 'wry', tilt: 6, drop: 0, ears: 0 },
  sad: { armL: 'down', armR: 'down', eyes: 'open', look: [0, 1.3], mouth: 'frown', tilt: -3, drop: 2, ears: 17, sadLids: true },
  cheer: { armL: 'up', armR: 'up', eyes: 'arc', look: [0, 0], mouth: 'open', tilt: 0, drop: -1, ears: -4, blush: true },
  sleep: { armL: 'down', armR: 'down', eyes: 'closed', look: [0, 0], mouth: 'tiny', tilt: 0, drop: 0, ears: 12 },
  wave: { armL: 'down', armR: 'wave', eyes: 'open', look: [0, 0.4], mouth: 'open', tilt: -4, drop: 0, ears: 0, blush: true },
};

/* Formen (viewBox 0 0 100 100) */
const HEAD = 'M40 16 C54.5 16 64.5 24.5 65.3 36.5 C66 46.5 61 55 52 58.4 C47 60.3 33 60.3 28 58.4 C19 55 14 46.5 14.7 36.5 C15.5 24.5 25.5 16 40 16 Z';
/** Wangenbüschel links und rechts (verlängern die Silhouette, die Schnurrhaare liegen darauf) */
const CHEEKS = 'M15.6 43 L10.8 47.4 L16.6 49.6 Z M64.4 43 L69.2 47.4 L63.4 49.6 Z';
const EAR_L = 'M17 32 L18.6 7.4 Q19.2 4.4 21.8 6 L37.5 18.6 Z';
const EAR_R = 'M63 32 L61.4 7.4 Q60.8 4.4 58.2 6 L42.5 18.6 Z';
const EAR_L_IN = 'M21.6 25.5 L22 11.8 L31.4 19.6 Z';
const EAR_R_IN = 'M58.4 25.5 L58 11.8 L48.6 19.6 Z';
const BLAZE =
  'M38.2 16.4 Q40 15.6 41.8 16.4 L44.9 37 C50.6 39 56.2 43.6 56.2 49.6 C56.2 55.6 49.6 59.4 40 59.4 C30.4 59.4 23.8 55.6 23.8 49.6 C23.8 43.6 29.4 39 35.1 37 Z';

/* sitzend */
const BODY = 'M27 55 C20.5 65 20.5 81 22.5 91 Q23.5 95.6 29 95.6 L79 95.6 C87.5 95.6 90.8 88.4 89.6 80.4 C88 69 77.5 59.2 61 57 Z';
const HAUNCH = 'M52.6 95.4 C50.8 81.4 57.6 69 70 68.4 C81.4 67.8 88 76.6 87.2 86.4 C86.6 92.4 82.6 95.6 76.8 95.6 Z';
const HAUNCH_LINE = 'M53.2 93.4 C51.8 81.8 58 70 70 69.2';
const BIB = 'M30 57.5 C34.4 62.4 45.6 62.4 50 57.5 C52.4 66.5 49 76.5 40 82.5 C31 76.5 27.6 66.5 30 57.5 Z';
const TAIL = 'M83 92.8 C91.6 92.6 94.8 84 92.6 73.4';

/* eingerollt (sleep): Kopf liegt auf den Pfoten, Körper als Laib dahinter, Schwanz vorn herum */
const SLEEP_HEAD = 'translate(3.6 30) scale(0.9) rotate(-5 40 60)';
const SLEEP_BODY = 'M21 96 C16.5 84 26 71 45 66.5 C63 62.5 85 66 92.6 79.6 C96.8 87.6 93.6 96 85 96 Z';
const SLEEP_HAUNCH_LINE = 'M71 95 C67 85.6 72 76.6 83 75.6';
const SLEEP_TAIL = 'M90.6 90.4 C86.6 96.2 70 96.6 57 95';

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
    L: { d: 'M31 90.6 C27.8 81.6 28.6 69.4 34.6 61.6', paw: [35.6, 60] },
    R: { d: 'M49 90.6 C52.2 81.6 51.4 69.4 45.4 61.6', paw: [44.4, 60] },
  },
};

const EYE_L: [number, number] = [29, 34.6];
const EYE_R: [number, number] = [51, 34.6];

export function FoffelliArt({ mood, detail = true, animated = false }: { mood: FoffelliMood; detail?: boolean; animated?: boolean }) {
  const p = POSES[mood];
  const sleeping = mood === 'sleep';
  const legLDown = p.armL === 'down';
  const legRDown = p.armR === 'down';
  const headTransform = sleeping ? SLEEP_HEAD : `rotate(${p.tilt} 40 60) translate(0 ${p.drop})`;
  const body = sleeping ? SLEEP_BODY : BODY;
  const tail = sleeping ? SLEEP_TAIL : TAIL;
  const furId = `foffelli-fur-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const earL = `rotate(${-p.ears} 34 21)`;
  const earR = `rotate(${p.ears} 46 21)`;

  const head = (
    <g transform={headTransform}>
      <Ear d={EAR_L} inner={EAR_L_IN} transform={earL} />
      <Ear d={EAR_R} inner={EAR_R_IN} transform={earR} />
      <path d={HEAD} style={{ fill: BRAND }} />
      {detail && <path d={CHEEKS} style={{ fill: BRAND }} />}
      <path d={BLAZE} fill={WHITE} />
      {p.blush && detail && (
        <g fill={ART.rose} opacity={0.55}>
          <ellipse cx={21} cy={44} rx={3.2} ry={1.9} />
          <ellipse cx={59} cy={44} rx={3.2} ry={1.9} />
        </g>
      )}
      <FaceEyes p={p} animated={animated} />
      {/* Nase und Mund */}
      <path d="M36.8 43.4 Q40 42.5 43.2 43.4 Q42.8 45.6 40 46.9 Q37.2 45.6 36.8 43.4 Z" fill={ART.rose} />
      <Mouth kind={p.mouth} />
      {detail && (
        <g stroke={WHITE} strokeWidth={1.1} strokeOpacity={0.9} fill="none">
          <path d="M23.2 46.8 L12.6 46.4 M23.4 50 L15.4 51.6" />
          <path d="M56.8 46.8 L67.4 46.4 M56.6 50 L64.6 51.6" />
        </g>
      )}
    </g>
  );

  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <defs>
        {/* Fell-Fläche: Konturen über dem Fell (angehobene Pfoten, Schwanz) nur dort zeichnen */}
        <clipPath id={furId}>
          <path d={body} />
          <path d={HEAD} transform={headTransform} />
        </clipPath>
      </defs>

      {/* Bodenschatten */}
      <ellipse cx={sleeping ? 57 : 56} cy={96.8} rx={sleeping ? 37 : 35} ry={2.3} style={{ fill: DEEP }} opacity={0.16} />

      {/* Rand der ganzen Silhouette (nur Dark Mode sichtbar), hinter allen Flächen */}
      <g fill="none" className={RIM_CLASS} strokeWidth={RIM}>
        <path d={tail} strokeWidth={6.6 + RIM} />
        <path d={body} />
        <g transform={headTransform}>
          <path d={HEAD} />
          {detail && <path d={CHEEKS} />}
          <path d={EAR_L} transform={earL} />
          <path d={EAR_R} transform={earR} />
        </g>
        {!legLDown && <path d={ARMS[p.armL as Exclude<Arm, 'down'>].L.d} strokeWidth={10 + RIM} />}
        {!legRDown && <path d={ARMS[p.armR as Exclude<Arm, 'down'>].R.d} strokeWidth={10 + RIM} />}
      </g>

      {sleeping ? (
        <Breathe on={animated}>
          <path d={body} style={{ fill: BRAND }} />
          <path d={SLEEP_HAUNCH_LINE} fill="none" style={{ stroke: DEEP }} strokeWidth={1.6} strokeOpacity={0.5} />
          {/* Vorderpfoten unter dem Kinn */}
          <ellipse cx={30.6} cy={88.4} rx={6} ry={3.4} fill={WHITE} />
          <ellipse cx={44.6} cy={89.4} rx={6} ry={3.4} fill={WHITE} />
          {head}
          {/* Schwanz vorn um den Körper gelegt */}
          <path d={tail} fill="none" style={{ stroke: DEEP }} strokeWidth={8.2} strokeOpacity={0.6} clipPath={`url(#${furId})`} />
          <path d={tail} fill="none" style={{ stroke: BRAND }} strokeWidth={6.6} />
        </Breathe>
      ) : (
        <>
          {/* Schwanz (hinter dem Körper) */}
          <Sway on={animated}>
            <path d={tail} fill="none" style={{ stroke: BRAND }} strokeWidth={6.6} />
          </Sway>
          {/* Körper: Fläche, Oberschenkel, Pfoten, Latz */}
          <path d={body} style={{ fill: BRAND }} />
          <path d={HAUNCH} style={{ fill: BRAND }} />
          <path d={HAUNCH_LINE} fill="none" style={{ stroke: DEEP }} strokeWidth={1.6} strokeOpacity={0.5} />
          <ellipse cx={61} cy={93.2} rx={6.4} ry={3.4} fill={WHITE} />
          <path d={BIB} fill={WHITE} />
          {legLDown && <ellipse cx={31} cy={92.6} rx={6.4} ry={3.6} fill={WHITE} />}
          {legRDown && <ellipse cx={47} cy={92.6} rx={6.4} ry={3.6} fill={WHITE} />}
          {legLDown && legRDown && <path d="M39 85 V91.5" style={{ stroke: DEEP }} strokeWidth={1.5} strokeOpacity={0.45} />}
          {head}
          {/* angehobene Vorderpfoten (vor dem Kopf) */}
          {!legLDown && <RaisedArm arm={ARMS[p.armL as Exclude<Arm, 'down'>].L} clip={furId} detail={detail} />}
          {!legRDown && (
            <Waving on={animated && p.armR === 'wave'}>
              <RaisedArm arm={ARMS[p.armR as Exclude<Arm, 'down'>].R} clip={furId} detail={detail} />
            </Waving>
          )}
        </>
      )}

      {/* Extras */}
      {sleeping && <Zzz animated={animated} detail={detail} />}
      {mood === 'thinking' && detail && (
        <g style={{ fill: INK }} opacity={0.6}>
          <circle cx={73} cy={23} r={1.5} />
          <circle cx={79.4} cy={15.4} r={2.1} />
          <circle cx={87.4} cy={7} r={2.9} />
        </g>
      )}
      {mood === 'cheer' && detail && (
        <g fill={ART.gold}>
          <path d={sparklePath(86, 20, 6)} />
          <path d={sparklePath(91.5, 33, 3.2)} />
        </g>
      )}
    </g>
  );
}

function Ear({ d, inner, transform }: { d: string; inner: string; transform: string }) {
  return (
    <g transform={transform}>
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
      <g fill="none" stroke={WHITE} strokeWidth={2.6}>
        <path d={`M${EYE_L[0] - 4.6} ${EYE_L[1] + 0.4} Q${EYE_L[0]} ${EYE_L[1] + 4.4} ${EYE_L[0] + 4.6} ${EYE_L[1] + 0.4}`} />
        <path d={`M${EYE_R[0] - 4.6} ${EYE_R[1] + 0.4} Q${EYE_R[0]} ${EYE_R[1] + 4.4} ${EYE_R[0] + 4.6} ${EYE_R[1] + 0.4}`} />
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
        <g style={{ fill: BRAND }}>
          {/* Lider: außen tiefer, innen höher = mitfühlender Blick */}
          <path d={`M${EYE_L[0] - 6.5} ${EYE_L[1] - 7} H${EYE_L[0] + 6.5} V${EYE_L[1] - 4.6} L${EYE_L[0] - 6.5} ${EYE_L[1] - 0.6} Z`} />
          <path d={`M${EYE_R[0] - 6.5} ${EYE_R[1] - 7} H${EYE_R[0] + 6.5} V${EYE_R[1] - 0.6} L${EYE_R[0] - 6.5} ${EYE_R[1] - 4.6} Z`} />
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
      <path d={arm.d} fill="none" style={{ stroke: DEEP }} strokeWidth={12} strokeOpacity={0.75} clipPath={`url(#${clip})`} />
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
    <g fill="none" style={{ stroke: INK }} strokeWidth={detail ? 2.2 : 3.2}>
      {detail ? <path d="M67 41 H73 L67 47.4 H73" /> : <path d="M66 36 H75 L66 45 H75" />}
      {detail && <path d="M77.6 28.4 H81.8 L77.6 33 H81.8" strokeWidth={1.8} />}
    </g>
  );
  if (!animated) return z;
  return (
    <motion.g animate={{ opacity: [0.5, 1, 0.5], y: [0, -2.5, 0] }} transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}>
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

function Breathe({ on, children }: { on: boolean; children: ReactNode }) {
  if (!on) return <g>{children}</g>;
  return (
    <motion.g
      style={{ originX: 0.5, originY: 1 }}
      animate={{ scaleY: [1, 1.025, 1] }}
      transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
    >
      {children}
    </motion.g>
  );
}
